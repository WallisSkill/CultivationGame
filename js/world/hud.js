/* ===========================
    HUD LUÔN HIỆN: trạng thái góc trái, theo dõi nhiệm vụ bên phải, ô chat và dòng nhật ký mờ dần, phím tắt
=========================== */
const HUD_TICK_MS = 500;
const HUD_BAR_MS = 120;
const HUD_XP_GAP_MS = 450;
const HUD_FEED_MAX = 4;
const HUD_QUEST_MAX = 5;
const HUD_ART_DIR = 'assets/chars/art/';
const HUD_FIELD_RETRY_MS = 2000;
const HUD_KEYS = { c: 'hero', b: 'bag', i: 'bag', j: 'quest', k: 'skills', m: 'map', n: 'loc', l: 'log', p: 'sect', o: 'friends' };
const HUD = { fieldLoc: null, fieldTry: 0, questCollapsed: true, art: null };

function hudEscape(text) {
    return String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function hudSetHtml(el, html) {
    if (el && el.__hudHtml !== html) {
        el.__hudHtml = html;
        el.innerHTML = html;
    }
}

/* Biểu tượng cỡ nhỏ đặt cạnh chữ */
function hudIco(name) {
    return typeof UiIcons !== 'undefined' ? UiIcons.svg(name, 'hud-ico') : '';
}

function hudStarted() {
    const screen = document.getElementById('start-screen');
    return !screen || screen.dataset.closed === '1' || screen.style.display === 'none';
}

function hudArenaRunning() {
    return typeof ActionArena !== 'undefined' && !!ActionArena.running;
}

function hudTravelOpen() {
    return (typeof actionTravel !== 'undefined' && !!actionTravel.open) || OpenMap.isOpen;
}

function hudTyping(target) {
    return !!target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
}

function hudNumber(n) {
    return typeof formatNumber === 'function' ? formatNumber(n || 0) : Math.floor(n || 0).toLocaleString();
}

/* ---------- trạng thái góc trái: chân dung trong vòng đồng, cấp, ba thanh Sinh lực (kèm hộ thuẫn) / Linh lực / Tu vi ---------- */

/* Tranh lớn theo hệ tu và giới tính (assets/chars/art); hệ chưa có tranh thì trả về null */
function hudArt(look, path = state.daoPath) {
    if (!HUD.art) {
        HUD.art = {};
        fetch(`${HUD_ART_DIR}manifest.json?v=${document.body.dataset.gameVersion || ''}`).then(r => (r.ok ? r.json() : {})).then(d => { HUD.art = d; HUD.portraitKey = null; }).catch(() => { });
    }
    const id = `${path || ''}_${(look || (typeof playerLook === 'function' ? playerLook() : null))?.body === 'f' ? 'f' : 'm'}`;
    const def = HUD.art[id];
    return def ? { ...def, src: `${HUD_ART_DIR}${def.img}?v=${document.body.dataset.gameVersion || ''}` } : null;
}

/* Cắt một ô [x, y, rộng, cao] của tranh lớn cho vừa khung chứa */
function hudArtCrop(def, [x, y, w, h = w], cls = '') {
    return `<img class="${cls}" src="${def.src}" alt="" draggable="false" style="position:absolute;max-width:none;width:${(def.w / w * 100).toFixed(2)}%;left:${(-x / w * 100).toFixed(2)}%;top:${(-y / h * 100).toFixed(2)}%">`;
}

/* Chưa có tranh lớn: lấy đầu và vai của nhân vật pixel đang mặc đồ hiện tại */
function hudPixelPortrait(look) {
    if (typeof ActionPainter === 'undefined') return '';
    const c = document.createElement('canvas');
    c.width = c.height = 176;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const pose = { state: 'idle', facing: Math.PI / 2, t: 0, scale: 4, force: true, rim: '' };
    const f = ActionPainter.draw(g, look, 88, 14 + ActionPainter.frame(look, pose).height * pose.scale, pose);
    HUD.portraitSettled = !!f?.pixel && UiFigure.drawn(c);
    return `<img class="px" src="${c.toDataURL()}" alt="" draggable="false">`;
}

/* Tranh phái chỉ đúng khi đang mặc y phục của phái và chưa tự chọn nét mặt */
function hudArtWorn(look = playerLook()) {
    const path = state.daoPath || state.startPath;
    return !lookCustomised() && look?.sprite === `${path}_${look.body === 'f' ? 'f' : 'm'}`;
}

function hudPortrait() {
    const look = typeof playerLook === 'function' ? playerLook() : null;
    /* Đang nhập vai nhân vật có chân dung riêng thì khung hiện mặt người đó */
    const role = look?.portrait && { src: `assets/chars/bust/${look.portrait}.webp?v=${document.body.dataset.gameVersion || ''}`, w: 120, h: 140, face: [10, 4, 100] };
    const def = role || (look && hudArtWorn(look) ? hudArt(look) : null);
    const now = performance.now();
    const key = def ? def.src : JSON.stringify(look);
    if (HUD.portraitKey !== key || (!def && !HUD.portraitSettled && now - (HUD.portraitAt || 0) > 2000)) {
        HUD.portraitKey = key;
        HUD.portraitAt = now;
        try { HUD.portrait = def ? hudArtCrop(def, [def.face[0], def.face[1], def.face[2]]) : hudPixelPortrait(look); } catch (err) { HUD.portrait = UiIcons.svg('hero'); }
    }
    return HUD.portrait;
}

/* Đạo danh và cảnh giới hiện đủ chữ: dài quá khung thì thu nhỏ chữ, đo lại khi khung đổi cỡ */
function hudFitText(root) {
    root?.querySelectorAll('.hs-name, .hs-rank').forEach(el => {
        if (!el.clientWidth || el.dataset.w === String(el.clientWidth)) return;
        el.style.fontSize = '';
        if (el.scrollWidth > el.clientWidth) el.style.fontSize = `${Math.max(9.4, Math.floor(parseFloat(getComputedStyle(el).fontSize) * el.clientWidth / el.scrollWidth * 9.7) / 10)}px`;
        el.dataset.w = el.clientWidth;
    });
}

/* Bốn đoạn quanh ảnh, theo chiều kim đồng hồ từ đỉnh: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Đại Viên Mãn. Tới đâu sáng tới đó, đủ bốn thì cả vòng đổi sang ngọc. Từ Thánh Nhân thì xem ringRim (avatar.js) */
function hudStageRing() {
    const lit = state.pham ? 0 : (state.realmStage || 0) + 1, r = 58.5, gap = 0.15;
    const at = a => `${(70 + r * Math.sin(a)).toFixed(2)} ${(70 - r * Math.cos(a)).toFixed(2)}`;
    /* Từ Thánh Nhân trở lên: một viền vàng liền dày dần, có hạt từ Trung Kỳ, khớp với vòng sau lưng */
    const rim = state.pham ? null : ringRim(state.realmIndex || 0, lit - 1);
    if (rim) return `<svg class="hs-stage" viewBox="0 0 140 140" aria-hidden="true"><circle class="on" cx="70" cy="70" r="${r}" fill="none" stroke-width="${(1.4 + rim.w * 1.3).toFixed(1)}"/>${Array.from({ length: rim.n }, (_, i) => `<circle cx="${(70 + r * Math.sin(Math.PI * 2 * i / rim.n)).toFixed(2)}" cy="${(70 - r * Math.cos(Math.PI * 2 * i / rim.n)).toFixed(2)}" r="3.4" fill="${RING_RIM.shine}" stroke="${RING_RIM.edge}"/>`).join('')}</svg>`;
    return `<svg class="hs-stage ${lit >= 4 ? 'full' : ''}" viewBox="0 0 140 140" aria-hidden="true">${[0, 1, 2, 3].map(i => `<path class="${i < lit ? 'on' : ''}" d="M${at(Math.PI / 2 * i + gap)}A${r} ${r} 0 0 1 ${at(Math.PI / 2 * (i + 1) - gap)}"/>`).join('')}</svg>`;
}

function hudStatusHTML() {
    const realm = typeof REALMS !== 'undefined' ? REALMS[state.realmIndex] : '';
    const stage = typeof STAGES !== 'undefined' ? STAGES[state.realmStage] : '';
    return `<div class="hs-plate"></div>
        <div class="hs-main">
            <div class="hs-top"><span class="hs-name">${hudEscape(state.name || 'Vô Danh Tu Sĩ')}</span></div>
            <div class="hs-rank">${state.pham ? `<b>${phamWord()}</b><span>${phamRealmText()}</span>` : `<b>${hudEscape(realm)}</b><span>${hudEscape(stage).replace(/^Đại /, '<i>Đại </i>')}</span>`}</div>
            <div class="ui-bar hs-hp"><i class="hs-trail"></i><i class="hs-fill"></i><s class="hs-shield"></s><em></em></div>
            <div class="ui-bar qi hs-qi"><i class="hs-fill"></i><em></em></div>
            <div class="ui-bar xp hs-xp"><i class="hs-fill"></i></div>
        </div>
        <div class="hs-dans"></div>
        <div class="hs-ring"><div class="hs-portrait">${hudPortrait()}</div>${hudStageRing()}</div>`;
}

/* Số sinh lực / linh lực lấy từ nhân vật trên cánh đồng (hoặc sàn đấu); không có thì dùng trạng thái đã lưu */
function hudVitals() {
    const live = (typeof ActionArena !== 'undefined' && ActionArena.running && ActionArena.player)
        || (typeof ActionField !== 'undefined' && typeof actionFieldActive === 'function' && actionFieldActive() && ActionField.player) || null;
    if (live) return { hp: live.hp, maxHp: live.maxHp, qi: live.qi, qiMax: live.qiMax, shield: Math.max(0, live.shield || 0) };
    const maxHp = state.totalMaxHp || state.maxHp || state.hp || 1;
    return { hp: state.hp ?? maxHp, maxHp, qi: null, qiMax: null, shield: 0 };
}

function hudBarSet(bar, frac, text, title) {
    if (!bar) return;
    const fill = bar.querySelector('.hs-fill');
    const pct = `${(Math.max(0, Math.min(1, frac)) * 100).toFixed(1)}%`;
    if (fill && fill.style.width !== pct) fill.style.width = pct;
    const em = bar.querySelector('em');
    if (em && em.textContent !== text) em.textContent = text;
    if (title && bar.title !== title) bar.title = title;
}

/* Cập nhật nhanh độ dài thanh (không dựng lại HTML); giáp vẽ nối sau phần máu, tràn thì lùi từ mép phải vào */
function hudBars() {
    const root = document.getElementById('hudStatus');
    if (!root || typeof state === 'undefined' || !state) return;
    const need = typeof getNeed === 'function' ? getNeed() : 0;
    document.body.classList.toggle('pham', !!state.pham);
    const xpFrac = state.pham ? phamDuyen() / PHAM_DUYEN : need > 0 ? (state.xp || 0) / need : 0;
    const xpFill = root.querySelector('.hs-xp .hs-fill');
    if (xpFill && !state.pham && typeof rootBarPaint === 'function') rootBarPaint(xpFill, Math.min(1, xpFrac));
    hudBarSet(root.querySelector('.hs-xp'), xpFrac, `Tu vi ${Math.floor(Math.max(0, Math.min(1, xpFrac)) * 100)}%`, `Tu vi ${hudNumber(state.xp)} / ${hudNumber(need)}`);
    hudSetHtml(root.querySelector('.hs-dans'), danHudHTML());
    const v = hudVitals();
    const m = Math.max(1, v.maxHp);
    const hpFrac = Math.max(0, Math.min(1, v.hp / m));
    const hpBar = root.querySelector('.hs-hp');
    hudBarSet(hpBar, hpFrac, `${hudNumber(Math.ceil(v.hp))} / ${hudNumber(m)}${v.shield > 0 ? ` · Giáp ${hudNumber(Math.ceil(v.shield))}` : ''}`, 'Sinh lực');
    if (hpBar) {
        const trail = hpBar.querySelector('.hs-trail');
        if (trail) {
            HUD.trail = HUD.trail == null || hpFrac > HUD.trail ? hpFrac : HUD.trail + (hpFrac - HUD.trail) * 0.12;
            trail.style.width = `${(HUD.trail * 100).toFixed(1)}%`;
        }
        const sh = hpBar.querySelector('.hs-shield');
        if (sh) {
            const sw = Math.min(1, v.shield / m);
            const sx = Math.max(0, Math.min(1 - sw, hpFrac));
            sh.style.display = sw > 0 ? 'block' : 'none';
            sh.style.left = `${(sx * 100).toFixed(1)}%`;
            sh.style.width = `${(sw * 100).toFixed(1)}%`;
        }
    }
    const qiFrac = v.qiMax ? v.qi / v.qiMax : 1;
    hudBarSet(root.querySelector('.hs-qi'), qiFrac, v.qiMax ? `${hudNumber(Math.floor(v.qi))} / ${hudNumber(v.qiMax)}` : 'Linh lực', 'Linh lực');
}

/* ---------- tài nguyên dưới thanh trạng thái: linh thạch, nguyên liệu, linh ngọc, đan tu vi ---------- */
const HUD_RES_SHOW_MS = 1800;

function hudCount(test) {
    return (state.inventory || []).reduce((n, it) => n + (it && test(it) ? it.count || 1 : 0), 0);
}

/* Số ngắn cho vừa ô nhỏ: 923K, 1.2M */
function hudShort(n) {
    if (n < 10000) return Math.floor(n).toLocaleString();
    if (n < 1e6) return `${(n / 1e3).toFixed(n < 1e5 ? 1 : 0)}K`;
    return formatNumber(n).replace(/(\.\d)\d(?=[MBTe])/, '$1');
}

function hudResList() {
    const world = currentLocation().world;
    return [
        { id: 'gold', icon: 'pouch', name: 'Linh thạch', n: state.gold || 0 },
        { id: 'mat', icon: ItemIcons.matKey(world), name: MATERIAL_NAMES[world] || 'Nguyên liệu', n: state.mats?.[world] || 0, key: world },
        { id: 'gem', icon: 'gem', name: 'Linh ngọc', n: hudCount(it => it.type === 'gem') },
        { id: 'xp', icon: 'xp_ngoclinh', name: 'Đan tu vi', n: hudCount(it => it.type === 'xp') }
    ];
}

/* Tăng thì hiện số vừa nhận một lúc; đổi Giới (loại nguyên liệu khác) thì không tính là tăng */
function hudRes() {
    const el = document.getElementById('hudRes');
    if (!el) return;
    /* Lúc nạp bản lưu thì số nhảy từ 0 lên, không phải vừa nhận được */
    const list = hudResList(), now = performance.now(), old = (hudStarted() && HUD.res) || {};
    HUD.res = {};
    list.forEach(r => {
        const was = old[r.id], same = was && was.key === r.key;
        const up = same && r.n > was.n ? r.n - was.n + (was.until > now ? was.up : 0) : same && was.until > now ? was.up : 0;
        HUD.res[r.id] = { n: r.n, key: r.key, up, until: same && r.n > was.n ? now + HUD_RES_SHOW_MS : same ? was.until || 0 : 0 };
    });
    hudSetHtml(el, list.map(r => {
        const up = HUD.res[r.id].up;
        return `<span class="hr-chip ${r.id}${up ? ' up' : ''}" title="${hudEscape(r.name)}: ${formatNumber(r.n)}">${ItemIcons.html(r.icon, 22)}<b>${hudShort(r.n)}</b>${up ? `<i>+${hudShort(up)}</i>` : ''}</span>`;
    }).join(''));
}

/* Bảng đầy đủ: mọi nguyên liệu của các Giới đã tới, ngọc, đan, mảnh linh căn */
function openResources() {
    const row = (icon, name, n, note = '') => `<div class="hr-row">${ItemIcons.html(icon, 32)}<div><b>${hudEscape(name)}</b>${note ? `<span>${hudEscape(note)}</span>` : ''}</div><em>${formatNumber(n)}</em></div>`;
    const group = (title, rows) => rows.length ? `<h4>${title}</h4><div class="hr-grid">${rows.join('')}</div>` : '';
    const stack = types => {
        const by = new Map();
        (state.inventory || []).forEach(it => { if (!it || !types.includes(it.type)) return; const old = by.get(it.name); if (old) old.n += it.count || 1; else by.set(it.name, { it, n: it.count || 1 }); });
        return [...by.values()].sort((a, b) => (b.it.tier || 0) - (a.it.tier || 0) || b.n - a.n);
    };
    const mats = WORLD_TIERS.filter(w => MATERIAL_NAMES[w.id] && (state.mats?.[w.id] || worldUnlocked(w.id))).map(w => row(ItemIcons.matKey(w.id), MATERIAL_NAMES[w.id], state.mats?.[w.id] || 0, `Rèn đồ ở ${w.name}`));
    openWorldModal('resModal', 'Tài nguyên', `<div class="hr-all">
        ${group('Linh thạch và nguyên liệu', [row('pouch', 'Linh thạch', state.gold || 0), ...mats])}
        ${group('Linh ngọc', stack(['gem']).map(({ it, n }) => row(it, it.name, n)))}
        ${group('Đan dược', stack(['xp', 'dan', 'consumable', 'heal', 'power', 'defense', 'life', 'luck', 'phys_pill', 'phys_stone']).map(({ it, n }) => row(it, it.name, n)))}
        ${group('Linh căn', stack(['root', 'root_frag']).map(({ it, n }) => row(it, it.name, n)))}
        <div class="loc-actions"><button onclick="document.getElementById('resModal').style.display='none';openGameWindow('bag')">Mở túi đồ</button></div></div>`);
}

/* Nút menu: icon SVG, nhãn dưới nút; nút "Thêm" mở các mục ít dùng */
const HUD_MENU_ICON = { hero: 'hero', bag: 'bag', skills: 'skill', quest: 'quest', map: 'map', loc: 'zone', sect: 'sect', friends: 'friend', log: 'log', system: 'system' };

function hudMenu() {
    document.querySelectorAll('#sideTabs button[data-win]').forEach(btn => {
        btn.innerHTML = `${UiIcons.svg(HUD_MENU_ICON[btn.dataset.win])}<b class="hm-label">${(btn.title || '').replace(/\s*\(.*\)\s*$/, '')}</b>`;
        btn.addEventListener('click', () => hudMoreOpen(false));
    });
    const more = document.getElementById('hudMore');
    if (!more) return;
    more.insertAdjacentHTML('afterbegin', UiIcons.svg('more'));
    more.addEventListener('click', () => hudMoreOpen(!document.getElementById('sideTabs').classList.contains('more')));
    window.addEventListener('pointerdown', ev => { if (!ev.target.closest?.('#sideTabs')) hudMoreOpen(false); });
}

function hudMoreOpen(on) {
    document.getElementById('sideTabs')?.classList.toggle('more', on);
    document.getElementById('hudMore')?.setAttribute('aria-expanded', String(on));
}

/* Vòng gương của bản đồ nhỏ (điểm ảnh CSS) để canvas vẽ bản đồ vào đúng lòng vòng */
function hudMiniRing() {
    const el = document.getElementById('hudMini');
    if (!el || !el.offsetWidth) return null;
    const now = performance.now();
    if (!HUD.mini || now - HUD.miniAt > 400) {
        const r = el.getBoundingClientRect();
        HUD.miniAt = now;
        HUD.mini = { cx: r.left + r.width / 2, cy: r.top + r.width / 2, r: r.width * 0.405 };
    }
    return HUD.mini;
}

/* ---------- theo dõi nhiệm vụ ---------- */
function hudQuestHTML() {
    const list = ChiDuong.list();
    const rows = list.slice(0, HUD_QUEST_MAX).map(rt => {
        const q = QUEST_INDEX[rt.id];
        const step = typeof questStepText === 'function' ? questStepText(rt) : '';
        return `<button class="hq-row ${rt.id[0] === 'm' ? 'main' : ''}" data-quest="${hudEscape(rt.id)}" title="Bấm để làm bước này">
            <b>${q.title}</b><span>${step}</span></button>`;
    });
    const rumors = typeof questRumorLines === 'function' ? questRumorLines(2).map(text => `<div class="hq-more">${hudEscape(text)}</div>`).join('') : '';
    const hidden = list.length - 1;
    const fold = hidden > 0 || rumors ? `<button class="hq-fold" data-act="fold" aria-expanded="${!HUD.questCollapsed}">${HUD.questCollapsed ? (hidden > 0 ? `và ${hidden} việc khác` : 'Tin đồn') : 'Thu gọn'}</button>` : '';
    /* Điện thoại: khi thu gọn chỉ còn một dòng, chạm vào thì mở */
    if (HUD.questCollapsed && document.body.classList.contains('phone') && list.length) {
        const rt = list[0], step = typeof questStep === 'function' ? questStep(rt) : null, need = step?.hunt?.n || (step?.task && step.n) || 0;
        return `<button class="hq-one" data-act="fold" aria-expanded="false">${hudIco('quest')}<b>${QUEST_INDEX[rt.id].title}</b>${need > 1 ? `<span>${rt.n || 0}/${need}</span>` : ''}</button>`;
    }
    const head = document.body.classList.contains('phone') && !HUD.questCollapsed ? `<div class="hq-head"><b>Nhiệm vụ</b><button class="hq-title" data-act="open">Xem hết</button><button class="hq-x" data-act="fold" aria-label="Đóng danh sách nhiệm vụ">${UiIcons.svg('close')}</button></div>` : '';
    return `${head}<div class="hq-list">${(HUD.questCollapsed ? rows.slice(0, 1) : rows).join('') || '<div class="hq-empty">Chưa có nhiệm vụ.</div>'}${HUD.questCollapsed ? '' : rumors}</div>
        ${head ? '' : `<div class="hq-foot">${fold}<button class="hq-title" data-act="open" title="Mở bảng nhiệm vụ (J)">Xem hết</button></div>`}`;
}

function hudQuestClick(event) {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.act === 'open') { hudQuestFold(); toggleGameWindow('quest'); return; }
    if (btn.dataset.act === 'fold') {
        HUD.questCollapsed = !HUD.questCollapsed;
        hudRender();
        return;
    }
    if (btn.dataset.quest && typeof questAction === 'function') { hudQuestFold(); questAction(btn.dataset.quest); }
}

/* Điện thoại: danh sách nhiệm vụ là một bảng nổi, làm việc khác thì tự đóng. Trả về true nếu vừa đóng */
function hudQuestFold() {
    if (HUD.questCollapsed || !document.body.classList.contains('phone')) return false;
    HUD.questCollapsed = true;
    hudRender();
    return true;
}

/* ---------- dòng nhật ký mờ dần trên ô chat ---------- */
function hudFeedAdd(node) {
    const feed = document.getElementById('hudFeed');
    if (!feed || node.nodeType !== 1) return;
    const line = node.cloneNode(true);
    line.removeAttribute('id');
    line.className = 'hud-line';
    /* Bỏ dấu sao, giờ và icon đầu dòng cho gọn */
    line.querySelectorAll('.ui-em').forEach(x => x.remove());
    line.normalize();
    const first = line.firstChild;
    if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace(/^[★\s]*\d+:\d+[^—]*—\s*/, '');
    line.addEventListener('animationend', () => line.remove());
    feed.appendChild(line);
    while (feed.childElementCount > HUD_FEED_MAX) feed.firstElementChild.remove();
}

function hudWatchLog() {
    const logEl = document.getElementById('log');
    if (!logEl || typeof MutationObserver === 'undefined') return;
    new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(hudFeedAdd))).observe(logEl, { childList: true });
}

function hudChatKey(event) {
    if (event.key === 'Enter') {
        const input = event.currentTarget;
        if (input.value.trim() && typeof sendSay === 'function') sendSay(input.value);
        input.value = '';
        input.blur();
        event.preventDefault();
    } else if (event.key === 'Escape') {
        event.currentTarget.blur();
        event.stopPropagation();
    }
}

/* Điện thoại: dòng nhật ký nằm gọn ngay dưới ô nhiệm vụ, không che nhân vật */
function hudPlaceFeed() {
    const feed = document.getElementById('hudFeed'), chat = document.getElementById('hudChat'), left = document.querySelector('.hud-top-left');
    if (!feed || !chat || !left) return;
    const home = document.body.classList.contains('phone') ? left : chat;
    if (feed.parentNode === home) return;
    if (home === chat) chat.prepend(feed); else home.append(feed);
}

/* Một dòng nhắc ngắn hiện chung chỗ với nhật ký rồi mờ dần */
function hudNotice(text) {
    const line = document.createElement('div');
    line.textContent = text;
    hudFeedAdd(line);
}

/* Hệ thống: chọn mức đồ họa và bật số khung hình */
function hudQualityRow() {
    const row = document.getElementById('qualityRow');
    if (!row || typeof GameQuality === 'undefined') return;
    const render = () => {
        const chips = Object.entries(GameQuality.label).map(([id, label]) => `<button type="button" class="filter-chip ${GameQuality.choice === id ? 'active' : ''}" data-q="${id}" aria-pressed="${GameQuality.choice === id}">${id === 'auto' ? `${label} (${GameQuality.label[GameQuality.level()]})` : label}</button>`).join('');
        row.innerHTML = `<b>Đồ họa</b><div>${chips}</div><label><input type="checkbox" ${GameQuality.showFps() ? 'checked' : ''}> Hiện số khung hình mỗi giây</label>`;
    };
    row.addEventListener('click', ev => { const q = ev.target.closest('[data-q]')?.dataset.q; if (q) { GameQuality.set(q); render(); } });
    row.addEventListener('change', ev => GameQuality.setShowFps(ev.target.checked));
    render();
}

/* Điện thoại: ô chat là một nút tròn, bấm thì mở ra và nằm ngay trên bàn phím ảo */
function hudChatBox() {
    const box = document.getElementById('hudChat'), input = document.getElementById('hudChatInput'), btn = document.getElementById('hudChatBtn');
    if (!box || !input || !btn) return;
    btn.insertAdjacentHTML('afterbegin', UiIcons.svg('chat'));
    if (touchUI()) input.placeholder = 'Nói với mọi người tại đây';
    const open = on => {
        box.classList.toggle('open', on);
        btn.setAttribute('aria-expanded', String(on));
        if (on) input.focus(); else input.blur();
    };
    btn.addEventListener('click', () => open(!box.classList.contains('open')));
    document.getElementById('hudChatSend')?.addEventListener('click', () => { if (input.value.trim() && typeof sendSay === 'function') sendSay(input.value); input.value = ''; open(false); });
    input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) open(false); }, 150));
    const vv = window.visualViewport;
    if (!vv) return;
    const lift = () => document.documentElement.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`);
    vv.addEventListener('resize', lift);
    vv.addEventListener('scroll', lift);
}

/* ---------- cánh đồng: mở khi đang ở cảnh bên trong, đổi nơi thì mở lại ---------- */
function hudEnsureField() {
    if (typeof actionFieldOpen !== 'function' || !hudStarted() || hudArenaRunning() || hudTravelOpen()) return;
    if (typeof sceneState !== 'undefined' && sceneState.view !== 'scene') return;
    const active = typeof actionFieldActive === 'function' && actionFieldActive();
    if (active && HUD.fieldLoc === state.location) return;
    if (active && typeof actionFieldLocation === 'function' && actionFieldLocation() === state.location) { HUD.fieldLoc = state.location; return; }
    const now = Date.now();
    if (!active && HUD.fieldLoc === state.location && now - HUD.fieldTry < HUD_FIELD_RETRY_MS) return;
    HUD.fieldLoc = state.location;
    HUD.fieldTry = now;
    actionFieldOpen(state.location);
}

function hudPlaceField() {
    const active = typeof actionFieldActive === 'function' && actionFieldActive();
    const canvas = active && typeof actionFieldCanvas === 'function' ? actionFieldCanvas() : null;
    const own = !!canvas && canvas.id !== 'sceneCanvas';
    document.body.classList.toggle('field-on', active && (own || !canvas));
    const host = document.getElementById('gameField');
    if (own && host && canvas.parentNode !== host) host.appendChild(canvas);
}

function hudRender() {
    if (typeof state === 'undefined' || !state) return;
    hudSetHtml(document.getElementById('hudStatus'), hudStatusHTML());
    hudFitText(document.getElementById('hudStatus'));
    hudRes();
    const quest = document.getElementById('hudQuest');
    if (quest) {
        const at = quest.querySelector('.hq-list')?.scrollTop || 0;
        hudSetHtml(quest, hudQuestHTML());
        quest.classList.toggle('open', !HUD.questCollapsed);
        const list = at && quest.querySelector('.hq-list');
        if (list && list.scrollTop !== at) list.scrollTop = at;
    }
    hudBars();
}

/* ---------- cánh đồng: tên khu vực, số tu vi bay lên ---------- */
function hudField() {
    return typeof ActionField !== 'undefined' && typeof actionFieldActive === 'function' && actionFieldActive() ? ActionField : null;
}

/* Chữ trên bảng tên khu vực và trạng thái chung của lớp HUD */
function hudFieldWidgets() {
    const name = (typeof LOCATIONS !== 'undefined' && LOCATIONS[state.location]?.name) || '';
    const zone = document.getElementById('hudZone');
    const shown = OpenWorld.zoneName && OpenWorld.wild() ? OpenWorld.zoneName : name;
    if (zone && zone.textContent !== shown) zone.textContent = shown;
    const gio = typeof ThienQuang !== 'undefined' && ThienQuang.active ? `giờ ${ThienQuang.canhGio()}` : '';
    if (zone && zone.dataset.gio !== gio) zone.dataset.gio = gio;
    document.body.classList.toggle('pre-start', !hudStarted());
    hudPlaceFeed();
}

/* Tu vi tăng khi đang trên cánh đồng thì nổi chữ "+N tu vi" trên đầu nhân vật (gộp các lần tăng sát nhau) */
function hudXpFloat() {
    const xp = state.xp || 0;
    const last = HUD.lastXp;
    HUD.lastXp = xp;
    const F = hudField();
    if (last == null || !F || !F.player || xp <= last) { if (xp < (last ?? 0)) HUD.xpPending = 0; return; }
    HUD.xpPending = (HUD.xpPending || 0) + (xp - last);
    const now = performance.now();
    if (now - (HUD.xpAt || 0) < HUD_XP_GAP_MS) return;
    HUD.xpAt = now;
    const gain = HUD.xpPending;
    HUD.xpPending = 0;
    if (typeof ActionFx !== 'undefined' && typeof ActionFx.number === 'function') ActionFx.number(F.player.x, F.player.y - 96, `+${hudNumber(Math.round(gain))} tu vi`, 'exp');
}

function hudTick() {
    if (document.hidden) return;
    hudRender();
    hudEnsureField();
    hudPlaceField();
    hudFieldWidgets();
    syncMapWindow();
    syncWindowButtons();
}

/* ---------- phím tắt ---------- */
function hudKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || hudArenaRunning() || !hudStarted()) return;
    const typing = hudTyping(event.target);
    if (event.key === 'Escape') {
        if (typing) return;
        if (closeTopLayer(!hudTravelOpen())) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        if (!hudTravelOpen()) toggleGameWindow('system');
        return;
    }
    if (typing || hudTravelOpen() || event.repeat) return;
    if (event.key === 'Enter') {
        if (event.target.closest?.('button, a, [role="button"], [tabindex]:not(canvas)')) return;
        const input = document.getElementById('hudChatInput');
        if (input && !document.getElementById('dialogueLayer')?.classList.contains('open')) { input.focus(); event.preventDefault(); }
        return;
    }
    const win = HUD_KEYS[event.key.toLowerCase()];
    if (!win) return;
    event.preventDefault();
    toggleGameWindow(win);
}

(function initHud() {
    const status = document.getElementById('hudStatus');
    if (status) {
        status.addEventListener('click', () => toggleGameWindow('hero'));
        status.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleGameWindow('hero'); } });
    }
    document.getElementById('hudQuest')?.addEventListener('click', hudQuestClick);
    document.getElementById('hudRes')?.addEventListener('click', openResources);
    window.addEventListener('pointerdown', ev => { if (!ev.target.closest?.('#hudQuest')) hudQuestFold(); }, true);
    document.getElementById('hudChatInput')?.addEventListener('keydown', hudChatKey);
    window.addEventListener('keydown', hudKeydown, true);
    hudWatchLog();
    UiIcons.fill();
    hudMenu();
    hudChatBox();
    hudQualityRow();
    hudTick();
    setInterval(hudTick, HUD_TICK_MS);
    setInterval(() => { if (!document.hidden) { hudBars(); hudXpFloat(); } }, HUD_BAR_MS);
})();

if (typeof window !== 'undefined') Object.assign(window, { hudRender, hudKeydown, hudNotice });
