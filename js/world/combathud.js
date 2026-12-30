/* ===========================
    BẢNG ĐIỀU KHIỂN TRẬN: thanh chiêu, thể lực, nút né / đỡ / tuyệt kỹ, cần ảo, thanh boss và thông báo.
    Dùng chung cho cánh đồng (ActionField) và sàn đấu (ActionArena); mỗi khung hình chúng gọi sync().
    Máy tính: một thanh ở giữa dưới. Màn cảm ứng: cần bên trái, nút xếp vòng cung quanh nút đánh bên phải.
=========================== */
const CombatHud = (() => {
    const HINT_MS = 9000;
    const HINT_KEY = 'tt_hint_seen';
    const HINT_TIMES = 4;
    const ICON_EVERY_MS = 500;
    const STICK_R = 54;
    const PHONE_VIEW = 560;
    const TAP_MS = 230;
    const TAP_MOVE = 12;
    const RARITY_SLOT = ['pham', 'linh', 'bao', 'tien', 'than', 'than'];
    const hudState = { host: null, at: 0, iconsAt: 0, slotSig: [], els: null, last: new Map() };

    const esc = text => String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const fmt = n => (typeof actionFmt === 'function' ? actionFmt(n) : String(Math.round(n)));

    /* Chỉ chạm vào DOM khi giá trị thật sự đổi */
    function put(el, prop, value) {
        let rec = hudState.last.get(el);
        if (!rec) hudState.last.set(el, rec = {});
        if (rec[prop] === value) return;
        rec[prop] = value;
        if (prop === 'text') el.textContent = value;
        else if (prop === 'html') el.innerHTML = value;
        else if (prop === 'hidden') el.hidden = value;
        else if (prop[0] === '.') el.classList.toggle(prop.slice(1), value);
        else el.style.setProperty(prop, value);
    }

    const slotHtml = (i, key) => `<button type="button" class="ch-slot ch-s${i}" data-act="${i === 'r' ? 'relic' : `skill:${i - 1}`}" aria-label="${i === 'r' ? 'Tuyệt kỹ' : `Chiêu ${i}`}"><span class="ch-art"></span><i class="ch-cd"></i><b class="ch-n"></b><kbd>${key}</kbd></button>`;
    const roundHtml = (cls, act, icon, label, key) => `<button type="button" class="ch-round ${cls}" data-act="${act}" aria-label="${label}">${UiIcons.svg(icon)}<i class="ch-cd"></i>${key ? `<kbd>${key}</kbd>` : ''}<b class="ch-lb">${label}</b></button>`;

    function build() {
        const root = document.createElement('div');
        root.id = 'combatHud';
        root.hidden = true;
        root.innerHTML = `
            <div class="ch-top">
                <div class="ch-boss" hidden><b></b><div class="ui-bar"><u></u><i></i><s></s><span></span></div></div>
                <button type="button" class="ch-event" data-act="goal" hidden><b></b><span></span><em></em><div><i></i></div></button>
                <div class="ch-info" hidden></div>
            </div>
            <div class="ch-vit" hidden>
                <div class="ui-bar"><u class="trail"></u><i></i><s></s><span></span></div>
                <div class="ui-bar qi"><i></i><span></span></div>
            </div>
            <div class="ch-note"><div class="ch-msg" role="status"></div><div class="ch-hint"></div><button type="button" class="ch-prompt" data-act="interact" hidden></button></div>
            <div class="ch-stick" aria-hidden="true"><i></i></div>
            <div class="ch-bar">
                <div class="ch-st ui-bar st"><i></i></div>
                ${roundHtml('ch-dodge', 'dodge', 'dodge', 'Né', 'Shift')}${roundHtml('ch-parry', 'parry', 'parry', 'Đỡ', 'F')}
                ${[1, 2, 3, 4, 5].map(i => slotHtml(i, i)).join('')}
                <div class="ch-pas">${[0, 1, 2, 3].map(i => `<button type="button" class="ch-p" data-act="passive:${i}"></button>`).join('')}</div>
                ${slotHtml('r', 'R')}
                <button type="button" class="ch-slot ch-tt" data-act="thanthong" aria-label="Đại Thần Thông" hidden><span class="ch-art"></span><i class="ch-cd"></i><b class="ch-n"></b><kbd>V</kbd></button>
                ${roundHtml('ch-attack', 'attack', 'attack', 'Đánh', '')}
            </div>
            ${roundHtml('ch-fly', 'fly', 'fly', 'Phi kiếm', 'Q')}${roundHtml('ch-auto', 'auto', 'auto', 'Tự đánh', '')}
            <div class="ch-fps" hidden></div>`;
        document.body.appendChild(root);
        const q = s => root.querySelector(s);
        hudState.els = {
            root, boss: q('.ch-boss'), event: q('.ch-event'), info: q('.ch-info'), vit: q('.ch-vit'), msg: q('.ch-msg'), hint: q('.ch-hint'), prompt: q('.ch-prompt'),
            stick: q('.ch-stick'), knob: q('.ch-stick i'), st: q('.ch-st i'), slots: [1, 2, 3, 4, 5].map(i => q(`.ch-s${i}`)), relic: q('.ch-sr'), tt: q('.ch-tt'),
            pas: [...root.querySelectorAll('.ch-p')], dodge: q('.ch-dodge'), parry: q('.ch-parry'), fly: q('.ch-fly'), auto: q('.ch-auto'), fps: q('.ch-fps')
        };
        root.addEventListener('pointerdown', onDown);
        root.addEventListener('pointerup', onUp);
        root.addEventListener('pointercancel', onUp);
        root.addEventListener('contextmenu', ev => ev.preventDefault());
        root.addEventListener('click', onKeyClick);
        fitScale();
    }

    /* --k: cỡ HUD theo màn hình; --c: cỡ nút cảm ứng (điện thoại nhỏ vẫn từ 44 px, máy tính bảng to hơn) */
    function fitScale() {
        const w = window.innerWidth, h = window.innerHeight;
        const c = Math.max(0.88, Math.min(1.3, Math.min(w, h) / 390));
        const k = Math.max(0.82, Math.min(1.12, h / 980, w / 1290));
        document.body.classList.toggle('phone', Math.min(w, h) < PHONE_VIEW);
        document.documentElement.style.setProperty('--k', k.toFixed(3));
        document.documentElement.style.setProperty('--c', c.toFixed(3));
    }

    /* ---------- bấm nút: mỗi ngón tay một pointerId nên vừa đi vừa đánh được ---------- */
    function onDown(ev) {
        const btn = ev.target.closest('[data-act]');
        const A = hudState.host;
        if (!btn || !A || !A.input || ev.button > 0) return;
        ev.preventDefault();
        try { btn.setPointerCapture(ev.pointerId); } catch (err) { }
        A.input.touch = ev.pointerType !== 'mouse';
        btn.classList.add('down');
        const act = btn.dataset.act;
        if (act === 'attack') { A.input.attackId = ev.pointerId; A.input.attackHeld = true; }
        else if (act.startsWith('skill:') || act === 'relic') A.pushSlotAction(act, ev.pointerId);
        else if (act === 'dodge' || act === 'parry' || act === 'thanthong') A.input.queue.push(act);
        else tapAction(act, A);
    }

    function onUp(ev) {
        ev.target.closest('[data-act]')?.classList.remove('down');
        if (hudState.host?.input) hudState.host.onPointerUp(ev);
    }

    /* Bấm bằng bàn phím hoặc trình đọc màn hình (không có pointer) */
    function onKeyClick(ev) {
        const btn = ev.target.closest('[data-act]');
        const A = hudState.host;
        if (!btn || !A || ev.detail !== 0) return;
        const act = btn.dataset.act;
        if (act.startsWith('skill:')) A.input.queue.push(act.replace('skill:', 'skilldown:'), act.replace('skill:', 'skillup:'));
        else if (['relic', 'dodge', 'parry', 'thanthong'].includes(act)) A.input.queue.push(act);
        else tapAction(act, A);
    }

    function tapAction(act, A) {
        if (act === 'interact') A.interact?.();
        else if (act === 'fly') A.toggleFlight?.();
        else if (act === 'goal') { if (typeof ActionField !== 'undefined' && A === ActionField) FieldEvents.go(); }
        else if (act.startsWith('passive:')) { if (ActionSkills.togglePassive(Number(act.slice(8)))) hudState.iconsAt = 0; }
        else if (act === 'auto') {
            state.autoHunt = !state.autoHunt;
            A.say?.(state.autoHunt ? 'Tự đánh: BẬT, tự ra đòn với quái trong tầm' : 'Tự đánh: TẮT');
        }
    }

    /* ---------- cần ảo: hiện ngay dưới ngón tay, kéo quá tầm thì đế đi theo ---------- */
    function stickStart(A, ev) {
        A.input.stickId = ev.pointerId;
        A.input.stick = { x: 0, y: 0 };
        hudState.stick = { x: ev.clientX, y: ev.clientY };
        hudState.els?.stick.classList.add('held');
    }

    function stickMove(A, ev) {
        const s = hudState.stick;
        if (!s) return;
        const R = STICK_R * (parseFloat(document.documentElement.style.getPropertyValue('--c')) || 1);
        let dx = ev.clientX - s.x, dy = ev.clientY - s.y;
        const len = Math.hypot(dx, dy);
        if (len > R) { s.x += dx * (1 - R / len); s.y += dy * (1 - R / len); dx *= R / len; dy *= R / len; }
        const k = Math.hypot(dx, dy) / R;
        A.input.stick = k < 0.14 ? { x: 0, y: 0 } : { x: dx / R, y: dy / R };
    }

    function stickEnd() {
        hudState.stick = null;
        hudState.els?.stick.classList.remove('held');
    }

    function drawStick(A) {
        const { stick, knob } = hudState.els, s = hudState.stick, v = A.input.stick || { x: 0, y: 0 };
        put(stick, 'left', s ? `${s.x.toFixed(0)}px` : '');
        put(stick, 'top', s ? `${s.y.toFixed(0)}px` : '');
        put(knob, 'transform', `translate(${(v.x * 62).toFixed(0)}%, ${(v.y * 62).toFixed(0)}%)`);
    }

    /* Chạm nhanh rồi nhấc (không kéo): cánh đồng dùng để chọn mục tiêu hoặc đi tới */
    function tapStart(ev) { hudState.tap = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, at: performance.now() }; }
    function tapEnd(ev) {
        const t = hudState.tap;
        if (!t || t.id !== ev.pointerId) return false;
        hudState.tap = null;
        return ev.type === 'pointerup' && performance.now() - t.at < TAP_MS && Math.hypot(ev.clientX - t.x, ev.clientY - t.y) < TAP_MOVE;
    }

    /* ---------- vẽ lại ---------- */
    function cooldown(el, left, total) {
        const frac = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
        put(el, '--cd', `${(frac * 100).toFixed(0)}%`);
        put(el, '.cooling', frac > 0);
        return frac;
    }

    function drawSlot(el, s, extra, refresh) {
        const def = s && !s.locked ? s.def : null;
        const locked = !s || !!s.locked;
        if (refresh) {
            const url = def && typeof ActionIcons !== 'undefined' ? ActionIcons.dataUrl(def, 128) : '';
            const sig = `${locked}|${def?.id || ''}|${s?.rarity ?? ''}|${url.length}|${url.slice(-40)}`;
            const art = el.querySelector('.ch-art');
            if (art.__sig !== sig) {
                art.__sig = sig;
                art.innerHTML = locked ? UiIcons.svg('lock') : url ? `<img src="${url}" alt="" draggable="false">` : '';
                el.style.backgroundImage = `url(assets/ui/kit/slot_${def ? RARITY_SLOT[s.rarity ?? 0] || 'linh' : 'trong'}.svg)`;
                el.title = def ? `${s.name}${s.label ? ` (${s.label})` : ''}` : locked ? 'Chưa mở ô này' : 'Ô trống';
                el.classList.toggle('empty', !def);
            }
        }
        if (!s) return;
        const total = s.cdTotal || 0, left = s.cdLeft || 0;
        const frac = cooldown(el, left, total);
        const secs = total > 60 ? left / 1000 : left;
        put(el.querySelector('.ch-n'), 'text', frac > 0 ? (secs >= 1 ? String(Math.ceil(secs)) : secs.toFixed(1)) : extra.badge || '');
        put(el, '.poor', !!def && (extra.qi || 0) > extra.have);
        put(el, '.charging', !!extra.charging);
        put(el, '--ch', `${((extra.charge || 0) * 100).toFixed(0)}%`);
    }

    function drawBoss(A) {
        const { boss } = hudState.els;
        const b = typeof A.focusFoe === 'function' ? A.focusFoe() : A.pvp ? A.foes[0] : A.foes.find(f => f.boss && f.state !== 'dead') || A.foes.find(f => f.boss);
        put(boss, 'hidden', !b);
        if (!b) return;
        const t = A.easeTrack('boss', b, Math.max(0, b.hp)), max = Math.max(1, b.maxHp);
        put(boss.firstElementChild, 'text', typeof unitRealmText === 'function' ? `${b.name} · ${unitRealmText(b)}` : b.name);
        const [trail, fill, sh, text] = boss.lastElementChild.children;
        const shield = Math.max(0, b.shield || 0), sw = Math.min(1, shield / max);
        put(sh, 'left', `${(Math.max(0, Math.min(1 - sw, t.shown / max)) * 100).toFixed(1)}%`);
        put(sh, 'width', `${(sw * 100).toFixed(1)}%`);
        put(trail, 'width', `${(Math.max(0, Math.min(1, t.trail / max)) * 100).toFixed(1)}%`);
        put(fill, 'width', `${(Math.max(0, Math.min(1, t.shown / max)) * 100).toFixed(1)}%`);
        put(text, 'text', `${fmt(Math.ceil(Math.max(0, b.hp)))} / ${fmt(b.maxHp)}${shield > 0 ? ` · Giáp ${fmt(Math.ceil(shield))}` : ''}`);
    }

    function drawEvent(A) {
        const { event } = hudState.els, e = A.hudEvent;
        A.hudEvent = null;
        put(event, 'hidden', !e);
        if (!e) return;
        put(event.children[0], 'text', e.title || '');
        put(event.children[1], 'text', e.line || '');
        put(event.children[2], 'text', e.go || e.note || '');
        put(event, '.go', !!e.go);
        put(event.querySelector('i'), 'width', `${(Math.max(0, Math.min(1, e.frac || 0)) * 100).toFixed(0)}%`);
    }

    /* Sàn đấu che khung chân dung nên tự vẽ sinh lực và linh lực */
    function drawVitals(A, field) {
        const { vit } = hudState.els, p = A.player;
        put(vit, 'hidden', field);
        if (field) return;
        const e = A.easeBars(p), pct = (v, m) => `${(Math.max(0, Math.min(1, v / Math.max(1, m))) * 100).toFixed(1)}%`;
        const [trail, fill, sh, text] = vit.children[0].children, [qi, qiText] = vit.children[1].children;
        const shield = Math.max(0, p.shield || 0), sw = Math.min(1, shield / Math.max(1, p.maxHp));
        put(trail, 'width', pct(e.trail, p.maxHp));
        put(fill, 'width', pct(e.hp, p.maxHp));
        put(sh, 'left', `${(Math.max(0, Math.min(1 - sw, e.hp / Math.max(1, p.maxHp))) * 100).toFixed(1)}%`);
        put(sh, 'width', `${(sw * 100).toFixed(1)}%`);
        put(text, 'text', `${fmt(Math.ceil(p.hp))} / ${fmt(p.maxHp)}${shield > 0 ? ` · Giáp ${fmt(Math.ceil(shield))}` : ''}`);
        put(qi, 'width', pct(e.qi, p.qiMax));
        put(qiText, 'text', `${fmt(Math.floor(p.qi))} / ${fmt(p.qiMax)}`);
    }

    /* Dòng hướng dẫn điều khiển chỉ hiện vài lần đầu */
    function spendHint() {
        try {
            const seen = Number(localStorage.getItem(HINT_KEY)) || 0;
            if (seen < HINT_TIMES) localStorage.setItem(HINT_KEY, String(seen + 1));
            return HINT_TIMES - seen;
        } catch (err) { return 1; }
    }

    function sync(A, now) {
        if (!hudState.els) build();
        const E = hudState.els, p = A.player, real = performance.now();
        const field = typeof ActionField !== 'undefined' && A === ActionField;
        if (hudState.host !== A) { hudState.host = A; hudState.iconsAt = 0; hudState.shownAt = real; hudState.hintLeft = spendHint(); if (hudState.hintLeft > 0 && document.body.classList.contains('phone') && typeof hudNotice === 'function') A.hintText().split(' · ').forEach(hudNotice); E.root.classList.toggle('arena', !field); }
        hudState.at = real;
        put(E.root, 'hidden', false);
        if (!p) return;
        if (typeof GameQuality !== 'undefined') {
            GameQuality.frame(real);
            const show = GameQuality.showFps();
            put(E.fps, 'hidden', !show);
            if (show) put(E.fps, 'text', `${GameQuality.fps} FPS · ${GameQuality.label[GameQuality.level()]}`);
        }
        drawBoss(A);
        drawEvent(A);
        drawVitals(A, field);
        /* Hoạt động đang chạy đã có ở khung góc trái */
        const note = field ? (state.activity ? '' : A.statusNote()) : `${A.pvp ? 'Tỷ thí' : `Địch còn ${A.livingFoes().length} / ${A.foes.length}`} · ${Math.floor((now - A.startAt) / 60000)}:${String(Math.floor((now - A.startAt) / 1000) % 60).padStart(2, '0')}`;
        put(E.info, 'hidden', !note);
        put(E.info, 'text', note || '');
        put(E.msg, 'text', A.msg && now < A.msg.until ? A.msg.text : '');
        put(E.hint, 'text', !document.body.classList.contains('phone') && hudState.hintLeft > 0 && real - hudState.shownAt < HINT_MS ? A.hintText() : '');
        const near = field ? A.near : null;
        put(E.prompt, 'hidden', !near);
        if (near) put(E.prompt, 'html', `<kbd>E</kbd>${esc(near.label)}`);

        put(E.st, 'width', `${(Math.max(0, Math.min(1, A.easeTrack('st', p, p.stamina).shown / Math.max(1, p.staminaMax))) * 100).toFixed(1)}%`);
        cooldown(E.dodge, (p.cooldowns.dodge || 0) - now, ACTION_DODGE_CD);
        cooldown(E.parry, (p.cooldowns.parry || 0) - now, ACTION_PARRY_CD);
        const refresh = real - hudState.iconsAt > ICON_EVERY_MS;
        if (refresh) hudState.iconsAt = real;
        const hud = A.hudData();
        E.slots.forEach((el, i) => {
            const s = hud.active[i];
            const qi = s?.qi ?? (typeof ActionSkills !== 'undefined' && typeof ActionSkills.qiCost === 'function' ? ActionSkills.qiCost(i) : 0) ?? 0;
            const charging = !!(p.charge && p.charge.slot === i);
            drawSlot(el, s, { qi: actionQiNeed(p, qi), have: p.qi, charging: charging || p.channelSlot === i, charge: charging ? p.chargeK : 0 }, refresh);
        });
        const raw = A.relicData(), r = raw && !raw.empty ? raw : null;
        /* Chưa đủ chiêu để tự sáng: ô R vẫn hiện, ghi mới có mấy chiêu trên số cần */
        const lack = !r && raw?.lack && !raw.lack.ok ? raw.lack : null;
        drawSlot(E.relic, r ? { ...r, locked: false, rarity: 4 } : { locked: false }, { qi: 0, have: 1, badge: lack ? `${lack.have}/${lack.need}` : r && r.charges != null ? `${r.charges}/${r.maxCharges ?? r.charges}` : '' }, refresh);
        put(E.relic, '.off', !(r && r.usable));
        put(E.relic, '.lack', !!lack);
        if (refresh) {
            const tip = lack ? lack.why : r ? `${r.name}${r.def?.desc ? `. ${r.def.desc}` : ''}` : 'Tuyệt kỹ';
            if (E.relic.title !== tip) { E.relic.title = tip; E.relic.setAttribute('aria-label', tip); }
        }
        const tt = typeof ThanThong !== 'undefined' ? ThanThong.hud(A) : null, noi = HopThong.waiting();
        put(E.relic, '.hop', noi.R);
        put(E.tt, '.hop', noi.V);
        put(E.tt, 'hidden', !tt);
        if (tt) {
            put(E.tt.firstElementChild, 'html', `<span class="tt-seal" style="--tt:${tt.color}">${tt.glyph}</span>`);
            put(E.tt.querySelector('.ch-n'), 'text', cooldown(E.tt, tt.left, tt.total) > 0 ? String(Math.ceil(tt.left)) : '');
            put(E.tt, '.poor', tt.poor);
            put(E.tt, '.off', tt.pvp);
            put(E.tt, '.charging', tt.on);
            E.tt.title = `${tt.name} (V)`;
        }
        if (refresh) E.pas.forEach((el, i) => {
            const s = hud.passive[i], url = s && !s.locked && s.def && typeof ActionIcons !== 'undefined' ? ActionIcons.dataUrl(s.def, 64) : '';
            put(el, 'html', url ? `<img src="${url}" alt="" draggable="false">` : s ? UiIcons.svg('lock') : '');
            const off = !!url && ActionSkills.passiveOff(i);
            put(el, '.empty', !url);
            put(el, '.off', off);
            el.title = url ? `${s.name}: ${off ? 'đang tắt, bấm để bật' : 'đang bật, bấm để tắt'}` : 'Tâm pháp chưa mở';
            el.setAttribute('aria-pressed', String(!!url && !off));
        });
        const fly = field && typeof A.flightMode === 'function' && !!A.flightMode();
        put(E.fly, 'hidden', !fly);
        put(E.fly, '.on', !!p.flying);
        put(E.fly.querySelector('.ch-lb'), 'text', p.flying ? 'Đang bay' : A.flightMode?.()?.hud || 'Phi kiếm');
        put(E.auto, 'hidden', !field);
        put(E.auto, '.on', !!state.autoHunt);
        drawStick(A);
    }

    /* Không còn sàn hay cánh đồng nào vẽ thì ẩn */
    function idle() {
        if (hudState.els && performance.now() - hudState.at > 700) { put(hudState.els.root, 'hidden', true); hudState.host = null; stickEnd(); }
    }

    /* Cửa sổ quá nhỏ cho thanh chiêu máy tính thì cũng dùng cụm nút của điện thoại */
    function setTouch(on) {
        on = on || Math.min(window.innerWidth, window.innerHeight) < PHONE_VIEW;
        if (document.body.classList.contains('touch') === on) return;
        document.body.classList.toggle('touch', on);
        fitScale();
        if (hudState.els) hudState.shownAt = performance.now();
    }

    if (typeof document !== 'undefined' && typeof window !== 'undefined') {
        const coarse = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : { matches: false };
        const refit = () => { setTouch(coarse.matches); fitScale(); };
        refit();
        coarse.addEventListener?.('change', refit);
        window.addEventListener('resize', refit);
        /* Máy vừa có chuột vừa cảm ứng: theo thứ người chơi vừa dùng */
        window.addEventListener('pointerdown', ev => setTouch(ev.pointerType === 'touch' || (ev.pointerType === 'pen' && document.body.classList.contains('touch'))), true);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden || !hudState.host?.input) return;
            hudState.host.releaseInputs?.();
            hudState.host.input.stickId = null;
            hudState.host.input.stick = { x: 0, y: 0 };
            stickEnd();
        });
        setInterval(idle, 500);
    }

    return { sync, idle, stickStart, stickMove, stickEnd, tapStart, tapEnd };
})();

if (typeof window !== 'undefined') window.CombatHud = CombatHud;
