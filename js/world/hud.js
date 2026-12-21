/* ===========================
    HUD LUÔN HIỆN: trạng thái góc trái, theo dõi nhiệm vụ bên phải, ô chat và dòng nhật ký mờ dần, phím tắt
=========================== */
const HUD_TICK_MS = 500;
const HUD_BAR_MS = 120;
const HUD_FEED_MAX = 5;
const HUD_QUEST_MAX = 4;
const HUD_FIELD_RETRY_MS = 2000;
const HUD_KEYS = { c: 'hero', b: 'bag', i: 'bag', j: 'quest', k: 'skills', m: 'map', n: 'loc', l: 'log', p: 'sect', o: 'friends' };
const HUD = { fieldLoc: null, fieldTry: 0, questCollapsed: false };

function hudEscape(text) {
    return String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function hudSetHtml(el, html) {
    if (el && el.__hudHtml !== html) {
        el.__hudHtml = html;
        el.innerHTML = html;
    }
}

function hudStarted() {
    const screen = document.getElementById('start-screen');
    return !screen || screen.dataset.closed === '1' || screen.style.display === 'none';
}

function hudArenaRunning() {
    return typeof ActionArena !== 'undefined' && !!ActionArena.running;
}

function hudTravelOpen() {
    return typeof actionTravel !== 'undefined' && !!actionTravel.open;
}

function hudTyping(target) {
    return !!target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
}

function hudNumber(n) {
    return typeof formatNumber === 'function' ? formatNumber(n || 0) : Math.floor(n || 0).toLocaleString();
}

/* ---------- trạng thái góc trái: khung gỗ chạm, chân dung, cấp, ba thanh Tu vi / Sinh lực (kèm hộ thuẫn) / Linh lực ---------- */
function hudPortrait() {
    if (typeof playerAvatarSvg !== 'function') return '<b>像</b>';
    const key = typeof playerLook === 'function' ? JSON.stringify(playerLook()) : '';
    if (HUD.portraitKey !== key) {
        HUD.portraitKey = key;
        try { HUD.portrait = playerAvatarSvg(true); } catch (e) { HUD.portrait = '<b>像</b>'; }
    }
    return HUD.portrait;
}

function hudLevel() {
    const per = typeof STAGES !== 'undefined' ? STAGES.length : 10;
    return (state.realmIndex || 0) * per + (state.realmStage || 0) + 1;
}

function hudStatusHTML() {
    const realm = typeof REALMS !== 'undefined' ? REALMS[state.realmIndex] : '';
    const stage = typeof STAGES !== 'undefined' ? STAGES[state.realmStage] : '';
    return `<div class="hs-portrait">${hudPortrait()}</div>
        <div class="hs-main">
            <div class="hs-top"><span class="hs-name">${hudEscape(state.name || 'Vô Danh Tu Sĩ')}</span><span class="hs-lv">Cấp ${hudLevel()}</span></div>
            <div class="hs-realm">${hudEscape(realm)} <span>${hudEscape(stage)}</span><i class="hs-gold"><b>靈</b> ${hudNumber(state.gold)}</i></div>
            <div class="hs-bar hs-xp"><i class="hs-fill"></i><em></em></div>
            <div class="hs-bar hs-hp"><i class="hs-trail"></i><i class="hs-fill"></i><s class="hs-shield"></s><em></em></div>
            <div class="hs-bar hs-qi"><i class="hs-fill"></i><em></em></div>
        </div>`;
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
    const xpFrac = need > 0 ? (state.xp || 0) / need : 0;
    hudBarSet(root.querySelector('.hs-xp'), xpFrac, `Tu vi ${Math.floor(Math.max(0, Math.min(1, xpFrac)) * 100)}%`, `Tu vi ${hudNumber(state.xp)} / ${hudNumber(need)}`);
    const v = hudVitals();
    const m = Math.max(1, v.maxHp);
    const hpFrac = Math.max(0, Math.min(1, v.hp / m));
    const hpBar = root.querySelector('.hs-hp');
    hudBarSet(hpBar, hpFrac, `${hudNumber(Math.ceil(v.hp))} / ${hudNumber(m)}${v.shield > 0 ? `  🛡 ${hudNumber(Math.ceil(v.shield))}` : ''}`, 'Sinh lực');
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

/* Nút menu: nếu có ảnh biểu tượng vẽ tay trong assets/ui thì dùng, không thì giữ chữ Hán làm dự phòng */
function hudMenuIcons() {
    document.querySelectorAll('#sideTabs button[data-win]').forEach(btn => {
        if (!btn.querySelector('.hm-label')) {
            const label = document.createElement('b');
            label.className = 'hm-label';
            label.textContent = (btn.title || '').replace(/\s*\(.*\)\s*$/, '');
            btn.appendChild(label);
        }
        const img = new Image();
        img.onload = () => {
            btn.style.setProperty('--hud-icon', `url("${img.src}")`);
            btn.classList.add('has-icon');
        };
        img.src = `assets/ui/icon_${btn.dataset.win}.webp`;
    });
}

/* ---------- theo dõi nhiệm vụ ---------- */
function hudQuestHTML() {
    const list = (state.questActive || []).filter(rt => typeof QUEST_INDEX !== 'undefined' && QUEST_INDEX[rt.id]);
    list.sort((a, b) => (b.id[0] === 'm') - (a.id[0] === 'm'));
    const rows = list.slice(0, HUD_QUEST_MAX).map(rt => {
        const q = QUEST_INDEX[rt.id];
        const step = typeof questStepText === 'function' ? questStepText(rt) : '';
        return `<button class="hq-row ${rt.id[0] === 'm' ? 'main' : ''}" data-quest="${hudEscape(rt.id)}" title="Bấm để làm bước này">
            <b>${q.title}</b><span>${step}</span></button>`;
    });
    const more = list.length > HUD_QUEST_MAX ? `<div class="hq-more">+${list.length - HUD_QUEST_MAX} nhiệm vụ khác (J)</div>` : '';
    const rumors = typeof questRumorLines === 'function' ? questRumorLines(2).map(text => `<div class="hq-more">🌑 ${hudEscape(text)}</div>`).join('') : '';
    return `<div class="hq-head"><button class="hq-title" data-act="open" title="Mở bảng nhiệm vụ (J)">任 Nhiệm vụ</button><button class="hq-fold" data-act="fold" aria-label="Thu gọn">${HUD.questCollapsed ? '▸' : '▾'}</button></div>
        <div class="hq-list">${rows.join('') || '<div class="hq-empty">Chưa có nhiệm vụ.</div>'}${more}${rumors}</div>`;
}

function hudQuestClick(event) {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.act === 'open') { toggleGameWindow('quest'); return; }
    if (btn.dataset.act === 'fold') {
        HUD.questCollapsed = !HUD.questCollapsed;
        document.getElementById('hudQuest').classList.toggle('collapsed', HUD.questCollapsed);
        hudRender();
        return;
    }
    if (btn.dataset.quest && typeof questAction === 'function') questAction(btn.dataset.quest);
}

/* ---------- dòng nhật ký mờ dần trên ô chat ---------- */
function hudFeedAdd(node) {
    const feed = document.getElementById('hudFeed');
    if (!feed || node.nodeType !== 1) return;
    const line = node.cloneNode(true);
    line.removeAttribute('id');
    line.className = 'hud-line';
    const first = line.firstChild;
    if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^★\s*[^—]*—\s*/, '');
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
    hudSetHtml(document.getElementById('hudQuest'), hudQuestHTML());
    hudBars();
}

function hudTick() {
    if (document.hidden) return;
    hudRender();
    hudEnsureField();
    hudPlaceField();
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
    document.getElementById('hudChatInput')?.addEventListener('keydown', hudChatKey);
    document.getElementById('hudInteract')?.addEventListener('click', () => { if (typeof sceneInteract === 'function') sceneInteract(); });
    window.addEventListener('keydown', hudKeydown, true);
    hudWatchLog();
    hudMenuIcons();
    hudTick();
    setInterval(hudTick, HUD_TICK_MS);
    setInterval(() => { if (!document.hidden) hudBars(); }, HUD_BAR_MS);
})();

if (typeof window !== 'undefined') Object.assign(window, { hudRender, hudKeydown });
