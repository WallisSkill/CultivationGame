/* ===========================================================
   KINH MẠCH — cưỡng ép thi triển và cái giá của nó.
   Chiêu còn đang hồi mà GIỮ nút (hoặc phím) 0,7 giây thì ép kinh mạch cho ra ngay: tốn linh lực gấp mấy lần,
   và kinh mạch bị tổn. Tổn càng nặng linh lực hồi càng chậm, đứng chơi hay uống gì cũng không lành:
   phải ngồi bế quan, mỗi phút lành một phần. Đóng game lúc đang bế quan thì thời gian vẫn tính.
   state.kinhMach = { ton: 0..10, ngoi: ms đã ngồi cho phần đang lành, sat: mốc ngồi gần nhất, qi: phần linh lực còn, nhac: số lần đã nhắc }
=========================================================== */
const KINH_MACH = {
    holdMs: 700, max: 10, seatMs: 60000,
    /* Hồi linh lực còn: tổn 1 → 25%, 2 → 12%, 3 → 6%, 4 → 3%, từ 5 trở lên → 1,5% */
    base: 0.5, drop: 0.5, floor: 0.015,
    skill: { mult: 3, min: 0.15, ton: 1 }, relic: { share: 0.6, ton: 2 }, thanthong: { mult: 2.2, max: 0.9, ton: 3 }
};

const KinhMach = (() => {
    const K = KINH_MACH;
    const held = new Map();
    let rt = { p: null, last: 0, shown: null };

    const store = () => (state.kinhMach = state.kinhMach || { ton: 0, ngoi: 0, sat: 0, qi: null, nhac: 0 });
    const ton = () => state.kinhMach?.ton || 0;
    const regen = (n = ton()) => (n > 0 ? Math.max(K.floor, K.base * K.drop ** n) : 1);
    const inRole = () => typeof vaiNow === 'function' && !!vaiNow();
    const leftMs = () => { const s = store(); return Math.max(0, s.ton * K.seatMs - s.ngoi); };
    const clockText = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

    /* ---------- ép chiêu ---------- */
    function skillOf(act) {
        if (act === 'relic') return ActionSkills.ultSkill?.() || null;
        return act.startsWith('skill:') ? ActionSkills.slotSkill?.(Number(act.slice(6))) || null : null;
    }

    /* Còn bao nhiêu giây nữa mới hồi */
    function leftOf(A, act) {
        if (act === 'thanthong') return ThanThong.hud(A)?.left || 0;
        const def = skillOf(act);
        return def ? Math.max(0, (A.player.cooldowns?.[asCdKey(def.id)] || 0) - AS_RT.clock) : 0;
    }

    function costOf(A, act) {
        const p = A.player;
        if (act === 'relic') return p.qiMax * K.relic.share;
        if (act === 'thanthong') return p.qiMax * Math.min(K.thanthong.max, ThanThong.cost() * K.thanthong.mult);
        return Math.max(p.qiMax * K.skill.min, actionQiNeed(p, skillOf(act).qi) * K.skill.mult);
    }

    const kindOf = act => (act === 'relic' ? K.relic : act === 'thanthong' ? K.thanthong : K.skill);

    function why(A, act) {
        if (state.pham) return 'Người phàm chưa có kinh mạch để ép';
        if (typeof trialActive === 'function' && trialActive()) return 'Đang độ kiếp, ép nữa là nổ tan kinh mạch';
        if (inRole()) return 'Đang nhập vai người khác, không ép được';
        if (A.foes.some(f => f.remote && !f.kiep)) return 'Tỷ thí cấm cưỡng ép thi triển';
        if (act !== 'thanthong' && !skillOf(act)) return 'Ô này chưa có chiêu';
        if (act === 'thanthong' && !ThanThong.hud(A)) return 'Chưa lĩnh ngộ Đại Thần Thông';
        if (act === 'thanthong' && ThanThong.busy().includes(ThanThong.hud(A).id)) return 'Thần thông này còn đang mở';
        if (ton() + kindOf(act).ton > K.max) return 'Kinh mạch đã tới hạn, ép nữa là đứt. Đi bế quan chữa trước đã';
        const cost = costOf(A, act);
        if (A.player.qi < cost) return `Cưỡng ép cần ${Math.round(cost / A.player.qiMax * 100)}% linh lực`;
        return '';
    }

    /* Bỏ hồi chiêu rồi cho chiêu đi đúng đường thường ngày; không ra được thì trả lại hồi chiêu như cũ */
    function release(A, act) {
        const p = A.player;
        if (act === 'thanthong') return ThanThong.force(A);
        const key = asCdKey(skillOf(act).id), was = p.cooldowns[key];
        p.cooldowns[key] = 0;
        if (act === 'relic') A.playerRelic();
        else {
            const i = act.slice(6);
            A.skillAction(`skilldown:${i}`, A.now);
            if (p.charge) A.skillAction(`skillup:${i}`, A.now);
            if (p.channelSlot === Number(i)) return true;
        }
        if (p.cooldowns[key] > AS_RT.clock) return true;
        p.cooldowns[key] = was;
        return false;
    }

    function force(A, act) {
        const no = why(A, act), p = A.player;
        if (no) { A.say(no); return false; }
        if (!asCanAct(p, A.ctx) || (typeof A.readyToFight === 'function' && !A.readyToFight(A.canFight()))) return false;
        const cost = costOf(A, act), before = p.qi, s = store(), add = kindOf(act).ton;
        if (!release(A, act)) return false;
        p.qi = Math.max(0, before - cost);
        rt.last = p.qi;
        if (!s.ton) log('🩸 Kinh mạch rạn: linh lực hồi rất chậm. Chỉ bế quan mới lành, mỗi phút lành một phần.');
        s.ton = Math.min(K.max, s.ton + add);
        s.ngoi = 0;
        A.ctx.fx.spawn?.('explosion', p.x, p.y - p.r, { element: 'Hỏa', radius: 60, shake: 5 });
        A.ctx.fx.number?.(p.x, p.y - 74, 'Cưỡng ép!', 'crit');
        A.say(`Kinh mạch tổn ${s.ton}/${K.max}: linh lực hồi còn ${Math.round(regen() * 100)}%, bế quan ${clockText(leftMs())} mới lành`);
        return true;
    }

    /* ---------- nghe giữ phím, giữ nút ---------- */
    const KEYS = { KeyR: 'relic', KeyV: 'thanthong' };
    const actOfKey = code => KEYS[code] || (/^(Digit|Numpad)[1-5]$/.test(code) ? `skill:${Number(code.slice(-1)) - 1}` : null);
    const press = (src, act) => { if (!held.has(src)) held.set(src, { act, at: performance.now(), wait: null, fired: false }); };
    if (typeof window !== 'undefined') {
        window.addEventListener('keydown', ev => {
            if (ev.repeat || ev.altKey || ev.ctrlKey || ev.metaKey || (typeof actionIsTyping === 'function' && actionIsTyping(ev.target))) return;
            const act = actOfKey(ev.code);
            if (act) press(ev.code, act);
        }, true);
        window.addEventListener('keyup', ev => held.delete(ev.code), true);
        window.addEventListener('blur', () => held.clear());
        window.addEventListener('pointerdown', ev => {
            const act = ev.target.closest?.('#combatHud .ch-slot[data-act]')?.dataset.act;
            if (act) press(`p${ev.pointerId}`, act);
        }, true);
        ['pointerup', 'pointercancel'].forEach(k => window.addEventListener(k, ev => held.delete(`p${ev.pointerId}`), true));
    }

    const buttonOf = act => document.querySelector(`#combatHud .ch-slot[data-act="${act}"]`);

    function watch(A) {
        let show = null;
        const now = performance.now();
        held.forEach(h => {
            if (h.fired) return;
            /* Chỉ tính khi vừa bấm mà chiêu đang hồi: giữ để tụ lực hay niệm chú không bị hiểu nhầm */
            if (h.wait == null) {
                h.wait = leftOf(A, h.act) > 0.15;
                const s = store();
                if (h.wait && s.nhac < 3 && !why(A, h.act)) { s.nhac++; A.say('Chiêu đang hồi: giữ nút để cưỡng ép, đổi lại kinh mạch bị tổn'); }
            }
            if (!h.wait || leftOf(A, h.act) <= 0) return;
            const k = (now - h.at) / K.holdMs;
            if (k < 1) { if (k > 0.2) show = { act: h.act, k }; return; }
            h.fired = true;
            force(A, h.act);
        });
        if (rt.shown && rt.shown !== show?.act) buttonOf(rt.shown)?.classList.remove('ep');
        rt.shown = show?.act || null;
        if (show) { const b = buttonOf(show.act); if (b) { b.classList.add('ep'); b.style.setProperty('--ep', `${Math.round(show.k * 100)}%`); } }
    }

    /* ---------- mỗi nhịp ---------- */
    function heal(s) {
        if (!s.ton || !state.autoTrain) { s.sat = 0; return; }
        const t = Date.now();
        if (s.sat) s.ngoi += Math.max(0, t - s.sat);
        s.sat = t;
        while (s.ton > 0 && s.ngoi >= K.seatMs) { s.ngoi -= K.seatMs; s.ton--; }
        if (s.ton) return;
        s.ngoi = 0;
        log('💠 Kinh mạch lành hẳn, linh lực lại chảy như cũ.');
        showToast('Kinh mạch đã lành', 'good');
    }

    /* Mọi nguồn hồi linh lực đều đi qua kinh mạch đã rạn, nên hãm ở một chỗ này là đủ */
    function throttle(p, s) {
        if (inRole()) { rt.p = null; return; }
        if (rt.p !== p) {
            /* Đổi bản đồ hay dựng lại nhân vật không làm linh lực đầy lại */
            if (s.ton && s.qi != null) p.qi = Math.min(p.qi, s.qi * p.qiMax);
            rt.p = p;
        } else if (s.ton && p.qi > rt.last) p.qi = rt.last + (p.qi - rt.last) * regen(s.ton);
        rt.last = p.qi;
        s.qi = s.ton ? p.qi / Math.max(1, p.qiMax) : null;
    }

    function step(A) {
        const p = A.player;
        if (!p || !state.root || typeof p.qi !== 'number') return;
        const s = store();
        heal(s);
        throttle(p, s);
        if (held.size || rt.shown) watch(A);
    }

    function hudHTML() {
        const n = ton();
        if (!n) return '';
        const text = state.autoTrain ? `Kinh mạch lành sau ${clockText(leftMs())}` : `Kinh mạch tổn ${n}/${K.max}`;
        return `<span class="hs-dan mach" title="Linh lực hồi còn ${Math.round(regen() * 100)}%. Ngồi bế quan ${clockText(leftMs())} thì lành hẳn.">${text}</span>`;
    }

    return { step, force, regen, ton, hudHTML, leftMs };
})();
