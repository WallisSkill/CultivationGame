/* ===========================================================
   ĐẠI THẦN THÔNG — tám phép siêu việt, mỗi phép đổi luật của trận đấu chứ không chỉ gây sát thương.
   Một ô riêng (phím V), hồi chiêu theo giờ thật và không mất khi đổi bản đồ.
   Từ Đại Thánh Cảnh trở lên thì không phải chờ hồi: đủ linh lực là ra, chỉ đợi phép đang mở chạy xong.
   Chạy được trên ActionField lẫn ActionArena: hai bên gọi cast / step / ground / air / save.
   Tỷ thí với người thật thì cấm, vì máy bên kia không dựng lại được các phép này.
   state.thanThong = { on: id đang dùng, cd: { id: mốc hồi xong (ms) }, seen: số phép đã báo lĩnh ngộ }
=========================================================== */
const THAN_THONG = [
    { id: 'suc_dia', realm: 4, glyph: '空', cd: 14, qi: 0.12, color: '176,140,255', name: 'Súc Địa Thành Thốn',
        desc: 'Xé không gian bước tới chỗ đang ngắm, xuyên qua mọi vật cản. Hai vết nứt nổ tung, chém kẻ đứng gần.' },
    { id: 'nguyen_than', realm: 5, glyph: '神', cd: 75, qi: 0.25, dur: 8, color: '130,224,255', name: 'Nguyên Thần Xuất Khiếu',
        desc: 'Hồn rời xác 8 giây, tự săn từng kẻ địch bất kể khoảng cách. Thân xác có linh quang che chở, sát thương nhận vào giảm 35%.' },
    { id: 'phap_thien', realm: 7, glyph: '法', cd: 90, qi: 0.3, dur: 12, color: '255,214,110', name: 'Pháp Thiên Tượng Địa',
        desc: 'Hiện pháp tướng cao ngất 12 giây: công lực +35%, sát thương nhận vào giảm 30%, mỗi bước giẫm chấn động cả vùng.' },
    { id: 'dinh_than', realm: 10, glyph: '定', cd: 60, qi: 0.25, dur: 3.5, color: '214,232,255', name: 'Định Thân Thuật',
        desc: 'Thời gian quanh người ngừng 3,5 giây. Đạn địch dừng giữa không rồi quay đầu; mọi vết thương gây ra lúc đó dội lại thêm 40%. Boss chỉ khựng một phần.' },
    { id: 'tu_ly', realm: 13, glyph: '袖', cd: 70, qi: 0.3, dur: 2.6, color: '150,236,190', name: 'Tụ Lý Càn Khôn',
        desc: 'Mở tay áo thu hết quái quanh người vào trong, rồi hất ra chỗ đang ngắm: ngã choáng và chịu một đòn nặng. Boss không thu được nhưng bị luồng hút xé thương.' },
    { id: 'dao_vuc', realm: 19, glyph: '域', cd: 100, qi: 0.35, dur: 12, color: '255,236,180', name: 'Đạo Vực',
        desc: 'Mở lĩnh vực rộng khắp vùng trong 12 giây theo đạo của mình; trong vực, luật do ngươi đặt.' },
    { id: 'nhan_qua', realm: 22, glyph: '因', cd: 90, qi: 0.3, color: '255,150,170', name: 'Nhân Quả Nghịch Chuyển',
        desc: 'Lật lại nhân quả năm giây vừa qua: lấy về 70% máu đã mất và trả hết vết thương ấy cho kẻ địch quanh người.' },
    { id: 'luc_dao', realm: 25, glyph: '輪', cd: 240, qi: 0.4, color: '255,190,96', name: 'Lục Đạo Luân Hồi',
        desc: 'Sáu vòng luân hồi nghiền nát bốn phía. Nếu đang mang phép này mà ngã xuống lúc đã hồi chiêu, tự luân hồi trở lại với nửa máu.' }
];

/* Đại Thánh Cảnh */
const KHONG_HOI_REALM = 21;

/* Luật trong Đạo Vực theo hệ tu; số tính cho mỗi nhịp nửa giây */
const DAO_VUC_RULE = {
    kiem: { name: 'Vạn Kiếm Vực', glyph: '劍', dmg: 0.5, text: 'kiếm khí từ hư không chém xuống liên miên' },
    phat: { name: 'Tịnh Thổ Phật Vực', glyph: '佛', dmg: 0.2, heal: 0.012, guard: 0.3, text: 'thân được che chở, thương thế tự lành' },
    dan: { name: 'Sinh Cơ Đan Vực', glyph: '丹', dmg: 0.2, heal: 0.018, qi: 0.02, text: 'sinh cơ và linh lực dâng không dứt' },
    phap: { name: 'Vạn Pháp Vực', glyph: '法', dmg: 0.35, qi: 0.04, text: 'linh lực tuôn về như suối' },
    ma: { name: 'Huyết Ngục Ma Vực', glyph: '魔', dmg: 0.35, leech: 0.25, text: 'mọi vết thương của địch hóa thành máu của ngươi' },
    the: { name: 'Bất Hoại Thể Vực', glyph: '體', dmg: 0.25, heal: 0.006, guard: 0.4, text: 'thân bất hoại, địch đánh vào như đánh vào núi' },
    tran: { name: 'Thiên La Trận Vực', glyph: '陣', dmg: 0.3, slow: 0.6, text: 'địch bước vào là sa lưới' },
    yeu: { name: 'Vạn Thú Vực', glyph: '獸', dmg: 0.25, buff: 0.35, text: 'huyết mạch sôi trào, công lực tăng vọt' },
    doc: { name: 'Vạn Độc Vực', glyph: '毒', dmg: 0.3, weak: 0.3, text: 'độc ngấm vào cốt, địch chịu thêm sát thương' },
    long: { name: 'Long Uyên Vực', glyph: '龍', dmg: 0.35, pull: 90, text: 'vực nước cuốn địch vào giữa' },
    cam: { name: 'Phần Thiên Vũ Vực', glyph: '羽', dmg: 0.3, refund: 0.06, text: 'lông lửa rợp trời, chiêu hồi nhanh hơn' },
    ho: { name: 'Thanh Khâu Mộng Vực', glyph: '狐', dmg: 0.28, slow: 0.35, charm: 0.12, text: 'địch lạc trong mộng, thỉnh thoảng đứng ngây' }
};

const ThanThong = (() => {
    const C = {
        blink: { range: 640, r: 135, dmg: 2.4, safeMs: 350 }, soul: { speed: 560, every: 600, dmg: 0.75, guard: 0.35, seek: 900 },
        giant: { every: 1200, r: 205, dmg: 1, buff: 0.35, guard: 0.3, grow: TamVoc.NGOAI_LE.phapThien, ghost: 3.7 }, stop: { r: 620, echo: 0.4, boss: 0.4 },
        sleeve: { r: 440, throwR: 320, dmg: 3.6, boss: 4, stun: 1.1 }, domain: { r: 680, every: 500 },
        karma: { ms: 5000, back: 0.7, mult: 20, min: 2, max: 10, r: 420 }, wheel: { r: 460, dmg: 8, hp: 0.5, safeMs: 2500 }
    };
    const TAU = Math.PI * 2, SLEEVE_IN = 700;
    const byId = Object.fromEntries(THAN_THONG.map(t => [t.id, t]));
    const el = p => p.elements?.[0] || state.root?.elements?.[0] || 'Kim';
    const clamp01 = v => Math.max(0, Math.min(1, v));
    /* A: sàn đang chạy; act: phép đang kéo dài; fx: hình thoáng qua; hist: máu đã mất gần đây */
    let rt = { A: null, loc: null, act: [], fx: [], hist: [], lastHp: null };

    const store = () => (state.thanThong = state.thanThong || { on: null, cd: {}, seen: 0 });
    const open = id => (state.realmIndex || 0) >= byId[id].realm;
    const current = () => { const vai = typeof vaiThan === 'function' && vaiThan(byId); if (vai) return vai; const s = store(); return s.on && byId[s.on] && open(s.on) ? byId[s.on] : null; };
    const leftOf = id => Math.max(0, ((store().cd[id] || 0) - Date.now()) / 1000);
    const running = id => rt.act.find(a => a.id === id);
    /* Đại Thánh Cảnh trở lên: phím V không cần hồi. Đang nhập vai người khác thì theo sức của vai đó.
       Lần tự sống lại của Lục Đạo (save) vẫn phải chờ đủ hồi, không thì đánh mãi không ngã */
    const khongHoi = () => (state.realmIndex || 0) >= KHONG_HOI_REALM && !(typeof vaiNow === 'function' && vaiNow());
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const isBoss = e => !!(e.boss || e.worldBoss || e.tier === 'Boss');
    const around = (A, at, r) => A.livingFoes().filter(f => !f.ttHide && dist(f, at) <= r + f.r);

    function hit(A, t, mult, opts = {}) {
        const p = A.player;
        const power = p.atk * actionGradeScale(p.realmIndex || 0) * mult;
        return A.dealDamage(p, t, power, { flat: true, aoe: true, noDodge: true, source: 'skill', element: el(p), ...opts });
    }

    const show = (kind, x, y, ms, extra = {}) => rt.fx.push({ kind, x, y, at: rt.A.now, ms, ...extra });

    /* ---------- vòng đời ---------- */
    function release(e, x, y) {
        e.ttHide = false;
        e.ttShrink = 1;
        if (x != null) { e.x = x; e.y = y; if (e.marker) { e.marker.x = x; e.marker.y = y; } }
    }

    function clear() {
        rt.act.forEach(a => (a.held || []).forEach(h => release(h.e, h.x, h.y)));
        if (rt.A?.player) rt.A.player.ttGuard = 0;
        rt.act = [];
        rt.fx = [];
        rt.hist = [];
        rt.lastHp = null;
    }

    function bind(A) {
        const loc = `${A.locId}`;
        if (rt.A === A && rt.loc === loc) return;
        clear();
        rt.A = A;
        rt.loc = loc;
    }

    /* Lên tới cảnh giới của phép nào thì báo lĩnh ngộ phép đó */
    function learn() {
        const s = store(), known = THAN_THONG.filter(t => open(t.id));
        if (known.length <= s.seen) { if (!s.on && known.length) s.on = known[known.length - 1].id; return; }
        known.slice(s.seen).forEach(t => log(`🌌 Lĩnh ngộ Đại Thần Thông: ${t.name}. ${t.desc}`));
        const last = known[known.length - 1];
        showToast(`Lĩnh ngộ Đại Thần Thông: ${last.name}`, 'good');
        s.seen = known.length;
        if (!s.on) s.on = last.id;
    }

    /* ---------- thi triển ---------- */
    const CAST = {
        suc_dia(A, p, now) {
            const aim = A.input.aim, a = Math.atan2(aim.y - p.y, aim.x - p.x), want = Math.min(C.blink.range, Math.hypot(aim.x - p.x, aim.y - p.y));
            /* Gập không gian thì xuyên được vật, nhưng điểm hiện ra phải là chỗ trống nối với lối đi, và không lọt qua kết giới hay cửa giam */
            const to = want > 60 ? VaDap.free(A, p, { x: p.x + Math.cos(a) * want, y: p.y + Math.sin(a) * want }, null, p) : null;
            if (!to || dist(to, p) < 50 || dist(to, p) > C.blink.range + 160) { A.say('Không gian phía trước bị khóa'); return false; }
            const from = { x: p.x, y: p.y };
            [from, to].forEach((at, i) => {
                show('rift', at.x, at.y, 900, { a, wait: i * 80 });
                around(A, at, C.blink.r).forEach(t => hit(A, t, C.blink.dmg, { knockback: 30 }));
            });
            Object.assign(p, { x: to.x, y: to.y, px: to.x, py: to.y, vdEase: null, nav: null, dash: null, vx: 0, vy: 0, facing: a, invulnUntil: Math.max(p.invulnUntil || 0, now + C.blink.safeMs) });
            A.syncPos?.();
        },
        nguyen_than(A, p) { return { x: p.x, y: p.y - 6, facing: p.facing, nextHit: 0, trail: [] }; },
        phap_thien(A, p, now) {
            A.ctx.addStatus(p, { kind: 'buffAtk', id: 'tt_giant', duration: byId.phap_thien.dur, value: C.giant.buff });
            show('burst', p.x, p.y, 900, { r: 260 });
            return { next: now + 500 };
        },
        dinh_than(A, p, now) {
            const t = byId.dinh_than;
            const held = around(A, p, C.stop.r).map(e => ({ e, hp: e.hp, until: now + t.dur * 1000 * (isBoss(e) ? C.stop.boss : 1) }));
            const shots = A.projectiles.filter(o => !o.dead && o.side === 'foe').map(o => { const s = { o, vx: o.vx, vy: o.vy }; o.vx = o.vy = 0; return s; });
            A.areas.forEach(a => { if (a.side === 'foe') a.dead = true; });
            show('clock', p.x, p.y, t.dur * 1000, { r: C.stop.r });
            return { frozen: held, shots, x: p.x, y: p.y };
        },
        tu_ly(A, p) {
            const near = around(A, p, C.sleeve.r);
            if (!near.length) { A.say('Quanh đây không có gì để thu'); return false; }
            near.filter(isBoss).forEach(t => hit(A, t, C.sleeve.boss));
            const held = near.filter(e => !isBoss(e) && !e.remote && e.state !== 'dead').map(e => ({ e, x: e.x, y: e.y, fx: e.x, fy: e.y }));
            return { held, thrown: false };
        },
        dao_vuc(A, p, now) {
            const rule = DAO_VUC_RULE[state.daoPath] || DAO_VUC_RULE.phap;
            A.say(`${rule.name}: ${rule.text}`);
            if (rule.buff) A.ctx.addStatus(p, { kind: 'buffAtk', id: 'tt_domain', duration: byId.dao_vuc.dur, value: rule.buff });
            return { x: p.x, y: p.y, rule, next: now + 350, tick: 0 };
        },
        nhan_qua(A, p) {
            const lost = rt.hist.reduce((sum, h) => sum + h.lost, 0);
            const near = around(A, p, C.karma.r);
            if (lost < p.maxHp * 0.02) { A.say('Năm giây qua chưa kết nhân quả nào để lật'); return false; }
            A.heal(p, lost * C.karma.back);
            const mult = Math.max(C.karma.min, Math.min(C.karma.max, lost / p.maxHp * C.karma.mult));
            near.forEach(t => { show('thread', p.x, p.y - 34, 700, { tx: t.x, ty: t.y - 24 }); hit(A, t, mult); });
            show('clock', p.x, p.y, 900, { r: C.karma.r, back: true });
            rt.hist = [];
        },
        luc_dao(A, p) { wheel(A, p); }
    };

    function wheel(A, p) {
        show('wheel', p.x, p.y, 1900, { r: C.wheel.r });
        around(A, p, C.wheel.r).forEach(t => hit(A, t, C.wheel.dmg, { knockback: 60 }));
        A.ctx.fx.shake?.(9);
    }

    const waitOf = t => Math.round(t.cd * (1 - thienPhu().art));
    const spend = t => { store().cd[t.id] = Date.now() + waitOf(t) * 1000; };

    function cast(A) {
        bind(A);
        const p = A.player, t = current();
        if (!t) { A.say(`${REALMS[THAN_THONG[0].realm]} mới lĩnh ngộ được Đại Thần Thông`); return false; }
        if (A.foes.some(f => f.remote && !f.kiep)) { A.say('Tỷ thí cấm dùng Đại Thần Thông'); return false; }
        const free = khongHoi(), left = free ? 0 : leftOf(t.id), cost = p.qiMax * t.qi;
        if (running(t.id)) { A.say(`${t.name} đang mở`); return false; }
        if (left > 0) { A.say(`${t.name} còn ${Math.ceil(left)} giây`); return false; }
        if (p.qi < cost) { A.say('Không đủ linh lực'); return false; }
        const made = CAST[t.id](A, p, A.now);
        if (made === false) return false;
        p.qi -= cost;
        if (!free) spend(t);
        HopThong.used(A, 'V', t.id);
        if (made) rt.act.push({ id: t.id, at: A.now, until: A.now + t.dur * 1000, ...made });
        if (t.id !== 'suc_dia') A.setAction(p, 'cast', 420, 'buff');
        show('name', p.x, p.y, 1500, { text: t.name, color: t.color });
        A.ctx.fx.shake?.(5);
        return true;
    }

    /* Cưỡng ép (kinhmach.js): bỏ hồi chiêu, không ra được thì trả lại như cũ */
    function force(A) {
        const id = current()?.id, cd = store().cd, was = cd[id];
        cd[id] = 0;
        if (cast(A)) return true;
        cd[id] = was;
        return false;
    }

    /* Đang mang Lục Đạo mà ngã xuống: luân hồi trở lại */
    function save(A, p) {
        const t = current();
        if (!t || t.id !== 'luc_dao' || leftOf(t.id) > 0 || A.foes.some(f => f.remote && !f.kiep)) return false;
        bind(A);
        spend(t);
        p.hp = Math.max(1, Math.floor(p.maxHp * C.wheel.hp));
        p.invulnUntil = Math.max(p.invulnUntil || 0, A.now + C.wheel.safeMs);
        show('name', p.x, p.y, 1800, { text: 'Lục Đạo Luân Hồi, trở lại!', color: t.color });
        wheel(A, p);
        log('🌌 Ngươi ngã xuống, sáu cõi quay một vòng, rồi ngươi đứng dậy.');
        return true;
    }

    /* ---------- mỗi nhịp ---------- */
    const STEP = {
        nguyen_than(a, A, p, now, dt) {
            const S = C.soul;
            a.target = a.target && a.target.state !== 'dead' && !a.target.ttHide && dist(a.target, a) < S.seek ? a.target
                : around(A, a, S.seek).sort((x, y) => dist(x, a) - dist(y, a))[0] || null;
            const goal = a.target ? { x: a.target.x, y: a.target.y + 4 } : { x: p.x + 46, y: p.y - 8 };
            const d = Math.hypot(goal.x - a.x, goal.y - a.y), stop = a.target ? a.target.r + 26 : 4;
            a.moving = d > stop;
            if (d > 2) a.facing = Math.atan2(goal.y - a.y, goal.x - a.x);
            if (a.moving) { const go = Math.min(d - stop, S.speed * dt); a.x += Math.cos(a.facing) * go; a.y += Math.sin(a.facing) * go; }
            else if (a.target && now >= a.nextHit) {
                a.nextHit = now + S.every;
                a.swing = now;
                hit(A, a.target, S.dmg);
                show('slash', a.target.x, a.target.y - 22, 260, { a: a.facing + (Math.random() - 0.5) });
            }
            a.trail.push({ x: a.x, y: a.y });
            if (a.trail.length > 12) a.trail.shift();
        },
        phap_thien(a, A, p, now) {
            if (now < a.next) return;
            a.next = now + C.giant.every;
            const x = p.x, y = p.y;
            show('stomp', x, y, 620, { r: C.giant.r });
            around(A, p, C.giant.r).forEach(t => hit(A, t, C.giant.dmg, { knockback: 22 }));
            A.ctx.fx.shake?.(4);
        },
        dinh_than(a, A, p, now) {
            a.frozen.forEach(h => {
                if (h.e.state === 'dead' || now >= h.until) return;
                h.e.stunUntil = Math.max(h.e.stunUntil || 0, now + 60);
                h.e.vx = h.e.vy = 0;
            });
        },
        tu_ly(a, A, p, now) {
            const t = now - a.at;
            a.held.forEach(h => {
                const e = h.e;
                if (e.state === 'dead' || a.thrown) return;
                const k = clamp01(t / SLEEVE_IN);
                e.stunUntil = Math.max(e.stunUntil || 0, now + 80);
                e.x = h.fx + (p.x - h.fx) * k * k;
                e.y = h.fy + (p.y - 20 - h.fy) * k * k;
                e.ttShrink = 1 - k * 0.85;
                if (k >= 1) e.ttHide = true;
            });
            if (a.thrown || t < byId.tu_ly.dur * 1000 - 500) return;
            a.thrown = true;
            const aim = A.input.aim, ang = Math.atan2(aim.y - p.y, aim.x - p.x), d = Math.min(C.sleeve.throwR, Math.max(120, Math.hypot(aim.x - p.x, aim.y - p.y)));
            const cx = p.x + Math.cos(ang) * d, cy = p.y + Math.sin(ang) * d;
            a.held.forEach((h, i) => {
                const spin = i / a.held.length * TAU, x = cx + Math.cos(spin) * 46, y = cy + Math.sin(spin) * 32;
                const bad = VaDap.solid(A, h.e, x, y), at = VaDap.free(A, h.e, { x, y }, null, p) || h;
                h.e.ttShrink = 1;
                h.e.vdEase = null;
                release(h.e, at.x, at.y);
                if (h.e.state === 'dead') return;
                h.e.stunUntil = A.now + C.sleeve.stun * 1000;
                const dealt = hit(A, h.e, C.sleeve.dmg);
                /* Quăng thẳng vào đá, tường: đập mạnh hết cỡ */
                if (bad && dealt > 0) { const w = Math.atan2(y - at.y, x - at.x); VaDap.shove(A, h.e, w, 90, { by: p, dealt }); }
            });
            show('burst', cx, cy, 700, { r: 150 });
            A.ctx.fx.shake?.(7);
        },
        dao_vuc(a, A, p, now, dt) {
            const R = a.rule, inside = around(A, a, C.domain.r);
            if (R.pull) inside.forEach(t => {
                const d = dist(t, a);
                if (isBoss(t) || d < 60) return;
                VaDap.travel(A, t, (a.x - t.x) / d * R.pull * dt, (a.y - t.y) / d * R.pull * dt);
            });
            if (now < a.next) return;
            a.next = now + C.domain.every;
            a.tick++;
            let dealt = 0;
            inside.forEach(t => {
                dealt += hit(A, t, R.dmg) || 0;
                if (t.state === 'dead') return;
                if (R.slow) A.ctx.addStatus(t, { kind: 'slow', id: 'tt_domain', duration: 0.8, value: R.slow * (isBoss(t) ? 0.5 : 1) });
                if (R.weak) A.ctx.addStatus(t, { kind: 'vulnerable', id: 'tt_domain', duration: 0.8, value: R.weak });
                if (R.charm && !isBoss(t) && Math.random() < R.charm) A.ctx.addStatus(t, { kind: 'stun', duration: 0.8 });
                if (a.tick % 2) show('slash', t.x, t.y - 24, 260, { a: Math.random() * TAU, color: a.color });
            });
            if (dist(p, a) > C.domain.r) return;
            if (R.heal) A.heal(p, p.maxHp * R.heal, true);
            if (R.leech && dealt > 0) A.heal(p, Math.min(p.maxHp * 0.04, dealt * R.leech), true);
            if (R.qi) p.qi = Math.min(p.qiMax, p.qi + p.qiMax * R.qi);
            if (R.refund) A.refundCooldowns(p, R.refund);
        }
    };

    const DONE = {
        dinh_than(a, A) {
            a.shots.forEach(s => {
                if (s.o.dead) return;
                Object.assign(s.o, { side: 'player', owner: A.player, vx: -s.vx * 1.3, vy: -s.vy * 1.3, angle: Math.atan2(-s.vy, -s.vx), traveled: 0, hit: new Set() });
            });
            a.frozen.forEach(h => {
                const lost = h.hp - h.e.hp;
                if (h.e.state === 'dead' || lost <= 0) return;
                show('burst', h.e.x, h.e.y, 500, { r: 70 });
                A.applyRaw(h.e, lost * C.stop.echo, 'crit');
            });
            A.ctx.fx.shake?.(5);
        },
        tu_ly(a) { a.held.forEach(h => { h.e.ttShrink = 1; if (h.e.ttHide) release(h.e, h.x, h.y); }); }
    };

    function step(A, now, dt) {
        const p = A.player;
        if (!p || !state.root) return;
        bind(A);
        if (A.stepCount == null || A.stepCount % 30 === 0) learn();
        if (p.state === 'dead') { if (rt.act.length || rt.fx.length) clear(); return; }
        if (rt.lastHp != null && p.hp < rt.lastHp) rt.hist.push({ at: now, lost: rt.lastHp - p.hp });
        rt.lastHp = p.hp;
        if (rt.hist.length) rt.hist = rt.hist.filter(h => now - h.at < C.karma.ms);
        for (const a of rt.act) {
            try { STEP[a.id]?.(a, A, p, now, dt); } catch (err) { console.warn(err); a.until = 0; }
        }
        const ended = rt.act.filter(a => now >= a.until);
        if (ended.length) {
            rt.act = rt.act.filter(a => now < a.until);
            ended.forEach(a => DONE[a.id]?.(a, A));
        }
        const domain = running('dao_vuc');
        p.ttGuard = Math.max(running('phap_thien') ? C.giant.guard : 0, running('nguyen_than') ? C.soul.guard : 0,
            domain?.rule.guard && dist(p, domain) <= C.domain.r ? domain.rule.guard : 0);
        rt.fx = rt.fx.filter(f => now - f.at < f.ms + (f.wait || 0));
    }

    /* ---------- vẽ ---------- */
    const rgba = (c, a) => `rgba(${c},${Math.max(0, a).toFixed(3)})`;

    function circle(g, x, y, r, w, color, flat = 0.62) {
        g.strokeStyle = color;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(x, y, r, r * flat, 0, 0, TAU);
        g.stroke();
    }

    function glyph(g, ch, x, y, size, color, flat = 1, turn = 0) {
        g.save();
        g.translate(x, y);
        g.scale(1, flat);
        if (turn) g.rotate(turn);
        g.font = `bold ${size}px 'Noto Serif TC','Noto Serif SC','SimSun',serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = color;
        g.fillText(ch, 0, 0);
        g.restore();
    }

    /* Vòng trận dẹt trên đất: hai nét, vạch chia và chữ chạy quanh */
    function seal(g, x, y, r, color, a, now, chars, speed = 9000) {
        circle(g, x, y, r, 3, rgba(color, a));
        circle(g, x, y, r * 0.9, 1.2, rgba('255,255,255', a * 0.8));
        circle(g, x, y, r * 0.62, 1.6, rgba(color, a * 0.8));
        const n = 12;
        for (let i = 0; i < n; i++) {
            const t = i / n * TAU + now / speed, px = x + Math.cos(t) * r * 0.76, py = y + Math.sin(t) * r * 0.76 * 0.62;
            glyph(g, chars[i % chars.length], px, py, r * 0.11, rgba('255,250,230', a), 0.7);
        }
    }

    const EFFECT = {
        rift(g, f, k) {
            const open = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * (1 - Math.max(0, k - 0.5) * 2), w = 26 * open, h = 92;
            g.translate(f.x, f.y - 42);
            g.rotate(0.12);
            fieldBlot(g, 0, 0, 90, 90, '170,120,255', 0.5 * (1 - k));
            g.beginPath();
            g.moveTo(0, -h); g.quadraticCurveTo(w * 1.5, -8, 0, h); g.quadraticCurveTo(-w * 1.5, 8, 0, -h);
            g.fillStyle = 'rgba(12,4,34,.95)';
            g.fill();
            g.strokeStyle = 'rgba(214,190,255,.95)';
            g.lineWidth = 3;
            g.stroke();
            g.strokeStyle = 'rgba(255,255,255,.9)';
            g.lineWidth = 1.5;
            for (let i = 0; i < 6; i++) {
                const a = i * 1.05 + 0.4, r0 = 26 + k * 40, r1 = r0 + 46 * (1 - k);
                g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
            }
        },
        burst(g, f, k) {
            fieldBlot(g, f.x, f.y - 10, f.r * (0.5 + k), f.r * (0.5 + k) * 0.7, '255,226,150', 0.7 * (1 - k));
            circle(g, f.x, f.y, f.r * (0.2 + k), 8 * (1 - k) + 1, rgba('255,244,210', 1 - k));
        },
        stomp(g, f, k) {
            circle(g, f.x, f.y, f.r * (0.25 + k * 0.8), 12 * (1 - k) + 1, rgba('255,214,110', 0.9 * (1 - k)));
            circle(g, f.x, f.y, f.r * (0.1 + k * 0.6), 5 * (1 - k) + 1, rgba('255,255,240', 1 - k));
            g.strokeStyle = rgba('60,34,14', 0.8 * (1 - k));
            g.lineWidth = 3;
            for (let i = 0; i < 9; i++) {
                const a = i * 0.7 + f.x, r = f.r * (0.35 + (i % 3) * 0.14);
                g.beginPath(); g.moveTo(f.x + Math.cos(a) * 24, f.y + Math.sin(a) * 15);
                g.lineTo(f.x + Math.cos(a + 0.12) * r * 0.6, f.y + Math.sin(a + 0.12) * r * 0.37);
                g.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.62); g.stroke();
            }
        },
        /* Mặt đồng hồ thời gian; back: quay ngược cho Nhân Quả */
        clock(g, f, k, now) {
            const grow = Math.min(1, k * (f.back ? 1.6 : 9)), a = (f.back ? 1 - k : Math.min(1, (1 - k) * 5)) * 0.85, r = f.r * grow;
            const color = f.back ? '255,150,170' : '200,224,255';
            g.fillStyle = rgba(color, a * 0.13);
            g.beginPath(); g.ellipse(f.x, f.y, r, r * 0.62, 0, 0, TAU); g.fill();
            seal(g, f.x, f.y, r, color, a, f.back ? -now * 6 : f.at, '子丑寅卯辰巳午未申酉戌亥', 9000);
            g.lineCap = 'round';
            [[0.5, f.back ? -k * 14 : 0.9], [0.34, f.back ? -k * 4 : 2.6]].forEach(([len, t], i) => {
                g.strokeStyle = rgba('255,255,255', a);
                g.lineWidth = 5 - i * 1.5;
                g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(t) * r * len, f.y + Math.sin(t) * r * len * 0.62); g.stroke();
            });
        },
        thread(g, f, k) {
            const mx = (f.x + f.tx) / 2, my = (f.y + f.ty) / 2 - 70;
            [[7, '255,60,90', 0.35], [2, '255,190,200', 1]].forEach(([w, c, a]) => {
                g.strokeStyle = rgba(c, a * (1 - k));
                g.lineWidth = w;
                g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo(mx, my, f.tx, f.ty); g.stroke();
            });
            fieldBlot(g, f.tx, f.ty, 34, 34, '255,90,120', 0.8 * (1 - k));
        },
        wheel(g, f, k, now) {
            const COLORS = ['255,214,110', '120,214,255', '255,150,90', '150,236,150', '196,150,255', '255,110,120'], CH = '天人修畜鬼獄';
            const out = Math.min(1, k * 2.2), a = Math.min(1, (1 - k) * 2.4);
            fieldBlot(g, f.x, f.y, f.r, f.r * 0.66, '255,226,160', 0.4 * a);
            circle(g, f.x, f.y, f.r * out, 6, rgba('255,240,200', a));
            COLORS.forEach((c, i) => {
                const t = i / 6 * TAU + k * 2.6, x = f.x + Math.cos(t) * f.r * 0.6 * out, y = f.y + Math.sin(t) * f.r * 0.38 * out - 30, r = 52;
                fieldBlot(g, x, y, r * 1.5, r * 1.5, c, 0.5 * a);
                [r, r * 0.72].forEach((q, j) => { g.strokeStyle = rgba(j ? '255,255,255' : c, a); g.lineWidth = j ? 1.6 : 5; g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); });
                for (let s = 0; s < 8; s++) {
                    const q = s / 8 * TAU + now / 300;
                    g.strokeStyle = rgba(c, a); g.lineWidth = 3;
                    g.beginPath(); g.moveTo(x + Math.cos(q) * r * 0.74, y + Math.sin(q) * r * 0.74); g.lineTo(x + Math.cos(q) * r * 0.98, y + Math.sin(q) * r * 0.98); g.stroke();
                }
                glyph(g, CH[i], x, y, 42, rgba('255,255,255', a));
            });
        },
        slash(g, f, k) {
            g.translate(f.x, f.y);
            g.rotate(f.a);
            g.globalAlpha = 1 - k;
            g.fillStyle = `rgb(${f.color || '190,240,255'})`;
            g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(0, -15 * (1 - k), 58, 0); g.quadraticCurveTo(0, 5, -58, 0); g.fill();
            g.fillStyle = '#fff';
            g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(0, -7 * (1 - k), 46, 0); g.quadraticCurveTo(0, 1, -46, 0); g.fill();
        },
        name(g, f, k) {
            const p = rt.A.player, y = p.y - 168 - k * 16, a = Math.min(1, (1 - k) * 3);
            g.font = "bold 30px 'Lora','Noto Serif',serif";
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.lineJoin = 'round';
            g.strokeStyle = rgba('24,12,6', a * 0.9);
            g.lineWidth = 7;
            g.strokeText(f.text, p.x, y);
            g.fillStyle = rgba(f.color, a);
            g.fillText(f.text, p.x, y);
        }
    };
    const LOW = ['stomp', 'clock', 'burst'];

    function effects(g, now, low) {
        rt.fx.forEach(f => {
            if (LOW.includes(f.kind) !== low) return;
            const k = (now - f.at - (f.wait || 0)) / f.ms;
            if (k < 0 || k >= 1) return;
            g.save();
            EFFECT[f.kind](g, f, k, now);
            g.restore();
        });
    }

    function drawDomain(g, a, now) {
        const age = now - a.at, k = Math.min(1, age / 500), fade = Math.min(1, (a.until - now) / 600), r = C.domain.r * (1 - (1 - k) ** 3);
        const color = LINH_QUANG_EL[DAO_PATHS[state.daoPath]?.hanh] || '255,236,180';
        a.color = color;
        g.save();
        g.fillStyle = rgba('10,8,26', 0.42 * fade);
        g.beginPath(); g.ellipse(a.x, a.y, r, r * 0.62, 0, 0, TAU); g.fill();
        fieldBlot(g, a.x, a.y, r, r * 0.62, color, 0.24 * fade);
        seal(g, a.x, a.y, r, color, 0.95 * fade, now, '乾坎艮震巽離坤兌');
        glyph(g, a.rule.glyph, a.x, a.y, r * 0.62, rgba(color, (0.3 + 0.1 * Math.sin(now / 400)) * fade), 0.62);
        for (let i = 0; i < 44; i++) {
            const t = (now / 2300 + i * 0.618) % 1, q = i * 2.4, d = r * (0.25 + (i % 7) / 9);
            const x = a.x + Math.cos(q) * d, y = a.y + Math.sin(q) * d * 0.62 - t * 80;
            g.fillStyle = rgba(i % 3 ? color : '255,255,255', Math.sin(t * Math.PI) * 0.9 * fade);
            g.fillRect(x - 1.5, y - 7, 3, 14);
        }
        g.restore();
    }

    /* Bóng người phóng lớn hoặc hồn phách: vẽ hình nhân vật ra khung riêng rồi nhuộm màu */
    const ghost = { c: null, g: null };
    function drawGhost(g, x, y, pose, scale, color, alpha, wash) {
        if (typeof ActionPainter === 'undefined') return;
        if (!ghost.c) { ghost.c = document.createElement('canvas'); ghost.c.width = 480; ghost.c.height = 420; ghost.g = ghost.c.getContext('2d'); }
        const q = ghost.g;
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.globalCompositeOperation = 'source-over';
        q.globalAlpha = 1;
        q.clearRect(0, 0, 480, 420);
        q.imageSmoothingEnabled = false;
        ActionPainter.draw(q, playerLook(), 240, 380, { ...pose, scale: 2, force: true, rim: '' });
        q.globalCompositeOperation = 'source-atop';
        const grad = q.createLinearGradient(0, 180, 0, 390);
        grad.addColorStop(0, rgba('255,255,255', wash));
        grad.addColorStop(1, rgba(color, wash));
        q.fillStyle = grad;
        q.fillRect(0, 0, 480, 420);
        /* Khung riêng vẽ 2 điểm cho một điểm tranh; k đưa về đúng cỡ người ngoài đồng */
        const k = scale * TamVoc.k / 2, w = 480 * k, h = 420 * k;
        g.save();
        g.globalAlpha = alpha;
        g.imageSmoothingEnabled = false;
        g.shadowColor = `rgb(${color})`;
        g.shadowBlur = 18;
        g.drawImage(ghost.c, x - w / 2, y - 380 * k, w, h);
        g.restore();
    }

    function ground(A, g, now) {
        if (rt.A !== A) return;
        const domain = running('dao_vuc');
        if (domain) drawDomain(g, domain, now);
        effects(g, now, true);
        const stop = running('dinh_than');
        if (stop) stop.frozen.forEach(h => { if (h.e.state !== 'dead' && now < h.until) circle(g, h.e.x, h.e.y, h.e.r * 1.7, 2.5, 'rgba(214,232,255,.9)'); });
    }

    /* Vẽ người chơi: pháp tướng đứng sau, thân cũng lớn lên */
    function self(A, g, now, paint) {
        const giant = rt.A === A && running('phap_thien'), p = A.player;
        if (!giant) { paint(); return; }
        const k = clamp01((now - giant.at) / 500) * clamp01((giant.until - now) / 500), ease = 1 - (1 - k) ** 3;
        const pose = { state: p.state === 'idle' ? 'idle' : p.state, castType: p.castType, facing: p.facing, t: now / 1000 };
        fieldBlot(g, p.x, p.y - 140, 260 * ease, 300 * ease, '255,206,96', 0.34 * ease);
        drawGhost(g, p.x, p.y + 10, pose, 1 + (C.giant.ghost - 1) * ease, '255,190,60', 0.78 * ease, 0.58);
        const s = 1 + (C.giant.grow - 1) * ease;
        g.save();
        g.translate(p.x, p.y);
        g.scale(s, s);
        g.translate(-p.x, -p.y);
        paint();
        g.restore();
    }

    /* Quái đang bị thu vào tay áo thì nhỏ dần rồi khuất */
    function foe(g, e, paint) {
        if (e.ttHide) return;
        const s = e.ttShrink == null ? 1 : e.ttShrink;
        if (s >= 1) { paint(); return; }
        g.save();
        g.translate(e.x, e.y);
        g.rotate((1 - s) * 5);
        g.scale(s, s);
        g.translate(-e.x, -e.y);
        paint();
        g.restore();
    }

    function drawSleeve(g, a, p, now) {
        const t = now - a.at, k = clamp01(t / 260) * (a.thrown ? clamp01((a.until - now) / 400) : 1), x = p.x, y = p.y - 46, R = C.sleeve.r * 0.9;
        g.save();
        g.lineCap = 'round';
        if (!a.thrown) for (let arm = 0; arm < 6; arm++) {
            g.strokeStyle = rgba(arm % 2 ? '255,255,255' : '150,236,190', 0.5 * k);
            g.lineWidth = arm % 2 ? 2 : 6;
            g.beginPath();
            for (let i = 0; i <= 26; i++) {
                const r = R * (i / 26) ** 1.4, q = arm / 6 * TAU + i * 0.13 - now / 260, px = x + Math.cos(q) * r, py = y + 30 * (i / 26) + Math.sin(q) * r * 0.6;
                i ? g.lineTo(px, py) : g.moveTo(px, py);
            }
            g.stroke();
        }
        fieldBlot(g, x, y, 80, 80, '170,255,210', 0.65 * k);
        /* Miệng tay áo: vành vải sáng quanh một khoảng trời sao */
        g.translate(x, y);
        g.rotate(-0.25);
        g.fillStyle = rgba('8,16,38', 0.96 * k);
        g.beginPath(); g.ellipse(0, 0, 44 * k, 27 * k, 0, 0, TAU); g.fill();
        g.strokeStyle = rgba('214,255,232', k); g.lineWidth = 7; g.stroke();
        g.strokeStyle = rgba('240,204,110', k); g.lineWidth = 2; g.stroke();
        g.fillStyle = '#fff';
        for (let i = 0; i < 12; i++) { const q = i * 2.4 + now / 700, r = 6 + (i * 7) % 28; g.globalAlpha = k; g.fillRect(Math.cos(q) * r, Math.sin(q) * r * 0.55, 2, 2); }
        g.restore();
    }

    function air(A, g, now) {
        if (rt.A !== A) return;
        const p = A.player, soul = running('nguyen_than'), sleeve = running('tu_ly'), stop = running('dinh_than');
        if (soul) {
            const k = clamp01((now - soul.at) / 350) * clamp01((soul.until - now) / 400);
            g.save();
            g.strokeStyle = rgba('150,228,255', 0.45 * k);
            g.lineWidth = 2;
            g.setLineDash([7, 8]);
            g.lineDashOffset = -now / 30;
            g.beginPath(); g.moveTo(p.x, p.y - 40); g.quadraticCurveTo((p.x + soul.x) / 2, Math.min(p.y, soul.y) - 120, soul.x, soul.y - 40); g.stroke();
            g.restore();
            soul.trail.forEach((q, i) => fieldBlot(g, q.x, q.y - 30, 24, 34, '130,224,255', i / soul.trail.length * 0.12 * k));
            const swing = now - (soul.swing || -1e9) < 320;
            drawGhost(g, soul.x, soul.y - 6 + Math.sin(now / 260) * 4, { state: swing ? 'attack' : soul.moving ? 'run' : 'idle', facing: soul.facing, t: swing ? (now - soul.swing) / 1000 : now / 1000 }, 1.15, '90,206,255', 0.82 * k, 0.6);
        }
        if (stop) stop.shots.forEach(s => { if (!s.o.dead) circle(g, s.o.x, s.o.y, 18, 2, 'rgba(214,232,255,.95)', 1); });
        if (sleeve) drawSleeve(g, sleeve, p, now);
        effects(g, now, false);
    }

    /* ---------- giao diện ---------- */
    function hud(A) {
        const t = current();
        if (!t) return null;
        const left = khongHoi() ? 0 : leftOf(t.id);
        return { id: t.id, name: t.name, glyph: t.glyph, color: t.color, left, total: waitOf(t), poor: A.player.qi < A.player.qiMax * t.qi, on: !!running(t.id), pvp: A.foes.some(f => f.remote && !f.kiep) };
    }

    function equip(id) {
        if (!byId[id] || !open(id)) return false;
        if (rt.act.length) { showToast('Đang thi triển thần thông, chưa đổi được.', 'warn'); return false; }
        if (typeof ActionArena !== 'undefined' && ActionArena.running) { showToast('Đang giao chiến, chưa đổi được.', 'warn'); return false; }
        if (typeof ActionField !== 'undefined' && ActionField.running && ActionField.anyEngaged()) { showToast('Đang giao chiến, chưa đổi được.', 'warn'); return false; }
        store().on = id;
        return true;
    }

    function rowsHTML() {
        const on = current()?.id;
        const shown = THAN_THONG.filter(t => open(t.id) || !realmUnknown(t.realm)), more = shown.length < THAN_THONG.length;
        return shown.map(t => {
            const ok = open(t.id), rule = t.id === 'dao_vuc' && DAO_VUC_RULE[state.daoPath];
            return `<div class="tt-row${ok ? '' : ' locked'}${on === t.id ? ' on' : ''}"><span class="tt-seal" style="--tt:${t.color}">${t.glyph}</span>
                <div><b>${t.name}</b><p>${t.desc}${rule ? ` Của ngươi là ${rule.name}: ${rule.text}.` : ''}</p>
                ${ok ? HopThong.rowHTML(t.id) : ''}
                <small>${ok ? `${khongHoi() ? 'Không cần hồi' : `Hồi ${waitOf(t)} giây`} · tốn ${Math.round(t.qi * 100)}% linh lực` : `Lĩnh ngộ ở ${REALMS[t.realm]}`}</small></div>
                ${ok ? `<button class="ask-btn" ${on === t.id ? 'disabled' : `onclick="ThanThong.equip('${t.id}');renderActionSkillsModal()"`}>${on === t.id ? 'Đang dùng' : 'Chọn'}</button>` : ''}</div>`;
        }).join('') + (open(THAN_THONG[0].id) && !khongHoi() && !realmUnknown(KHONG_HOI_REALM) ? `<p class="small">Lên ${REALMS[KHONG_HOI_REALM]} thì thi triển thần thông không cần chờ hồi.</p>` : '') + (more ? '<p class="small">Còn những phép mà phàm giới chưa ai từng thấy. Thành tiên rồi mới biết.</p>' : '');
    }

    /* Chiêu hợp với tuyệt kỹ (hopthong.js) vẽ cùng lớp với thần thông */
    const groundAll = (A, g, now) => { ground(A, g, now); HopThong.draw(A, g, now, true); };
    const airAll = (A, g, now) => { air(A, g, now); HopThong.draw(A, g, now, false); };

    return { list: THAN_THONG, cast, force, cost: () => current()?.qi || 0, step, save, ground: groundAll, air: airAll, bong: drawGhost, xung: (text, color) => { const p = rt.A?.player; if (!p) return; rt.fx = rt.fx.filter(f => f.kind !== 'name'); show('name', p.x, p.y, 1700, { text, color }); }, self, foe, hud, equip, rowsHTML, clear, busy: () => rt.act.map(a => a.id) };
})();
