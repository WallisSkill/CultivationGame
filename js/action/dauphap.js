/* ===========================================================
   ĐẤU PHÁP (bản thử, mặc định TẮT) — lối đánh tu tiên thời gian thực trên bản đồ thật.
   Thần thức khóa mục tiêu, pháp khí tự bay, hộ thể linh quang, độn thuật, phá chiêu khắc hệ, vận khí, ấn ngũ hành.

   File này không sửa lối đánh cũ: khi bật thì gắn các hàm trong HOOKS lên ActionField, khi tắt thì gỡ ra và
   trả lại đúng hàm cũ. ActionArena (boss nhiệm vụ, PvP) luôn dùng lối đánh cũ.
   Cơ chế riêng của mười hai hệ tu nằm trong dauphap_phai.js (DAU_PHAP_SECTS), file này gọi chúng qua sectOf().
   Mọi trạng thái mới nằm trong e.dp của từng nhân vật (dữ liệu thuần) để sau này gửi qua mạng được.
=========================================================== */
const DAU_PHAP = {
    /* Thần thức: tầm khóa (điểm bản đồ) lớn dần theo đại cảnh giới */
    lock: { base: 460, perRealm: 12, max: 760, pick: 130 },
    /* Hộ thể: độ dày tính theo sinh lực tối đa, gánh thay một phần sát thương (absorb). Quái thường không có.
       Gánh hết thì trận boss dài gấp bốn lần, nên chỉ gánh một phần */
    ward: { player: 0.3, 'Tinh anh': 0.2, 'Thống lĩnh': 0.2, Boss: 0.05, absorb: 0.6, regenDelayMs: 4000, regen: 0.2 },
    /* Lộ sơ hở: boss chỉ choáng nửa đầu, nửa sau vừa chịu đòn đau vừa đánh trả. bossHit: đòn thường của boss nặng hơn lối cũ */
    open: { foeMs: 2500, bossStun: 1300, bossHit: 1.5, playerMs: 1500, foeTaken: 1.6, playerTaken: 1.25, staggerMs: 350 },
    /* Dựng hộ thể (chạm) */
    raise: { qi: 0.12, gain: 0.5, cdMs: 2500, guardMs: 600, guardMul: 0.35 },
    /* Độn thuật */
    dun: { qi: 0.08, dist: 230, ms: 200, safeMs: 280, cdMs: 900 },
    /* Vận khí (giữ) */
    van: { holdMs: 200, qi: 0.18, ward: 0.1, taken: 1.5, breakAt: 0.02 },
    /* Linh lực: chiêu thường giữ giá cũ, chỉ thứ mạnh tốn theo phần trăm bể */
    qi: { share: 0.04, ult: 0.25, link: 0.12 },
    /* Ấn hệ */
    mark: { ms: 6000, max: 3, stackDmg: 0.08, gapMs: 700, burst: 1.1, burstR: 130, khacWard: 2, khacBreak: 0.15, khacHit: 0.6 },
    /* Chiêu tụ của tinh anh và boss */
    cast: { firstMs: 2600, everyMs: 7000, ms: 2400, lockMs: 900, power: 4.5, r: 120, breakWard: 0.35, staggerMs: 900 },
    /* Pháp tu: niệm chú ba bậc */
    chant: { stepMs: 600, power: [1, 1.9, 3.2], qi: [0, 0.04, 0.1], reach: 0.25, move: 0.55, breakAt: 0.05 },
    /* Kiếm tu: kiếm ý */
    kiemY: { hits: 3, max: 9, fadeMs: 7000, fadeEveryMs: 1200, follow: 0.16, finale: 0.42 },
    basic: { out: 1500, back: 1900 },
    /* Cận chiến: ở gần thì chém hoặc đánh chưởng theo chuỗi */
    melee: { reach: 62, ward: 1.6, rushMax: 340, rushSpeed: 1500, rushPower: 1.5, rushWard: 2, clashMs: 4000, clashPush: 95 },
    /* Không chiến: hai tầng đất và trời. Bay hao linh lực, vỡ hộ thể thì rơi */
    air: { lift: 58, qi: 0.06, move: 1.25, follow: 1800, bossMs: 6000, bossEvery: 14000, diveMax: 340, divePower: 2.6, diveWard: 2.5 }
};

const DauPhap = (() => {
    const C = DAU_PHAP;
    const KEY = 'tt_dau_phap';
    const EL = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
    const COLOR = { 'Kim': '#ffe08a', 'Mộc': '#83df7c', 'Thủy': '#6fc8ff', 'Hỏa': '#ff7d4f', 'Thổ': '#dba85c' };
    /* Vòng sinh, vòng khắc theo ngũ hành cổ điển */
    const SINH = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const KHAC = { 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy' };
    const counterOf = el => EL.find(x => KHAC[x] === el);
    const CAST_FX = { 'Kim': ['thunder_cloud', 'sword'], 'Mộc': ['wood_vine', 'vine'], 'Thủy': ['frost_nova', 'ice'], 'Hỏa': ['flame_pillar', 'fire'], 'Thổ': ['earth_spike', 'earth'] };
    const TAU = Math.PI * 2;

    /* Bảng khắc cũ của game (ELEMENT_MATRIX) lệch vòng ngũ hành cổ điển. Trong lối đánh mới, mỗi phép tính sát thương
       mượn tạm vòng cổ điển rồi trả lại ngay, nên lối đánh cũ vẫn dùng bảng của nó */
    const WHEEL = Object.fromEntries(EL.map(a => [a, Object.fromEntries(EL.map(b => [b, a === b ? 0 : KHAC[a] === b ? 20 : KHAC[b] === a ? -20 : SINH[a] === b ? -10 : 10]))]));
    let wheelDepth = 0, wheelOld = null;
    function onWheel(fn) {
        if (typeof ELEMENT_MATRIX === 'undefined') return fn();
        if (!wheelDepth++) { wheelOld = {}; EL.forEach(a => { wheelOld[a] = ELEMENT_MATRIX[a]; ELEMENT_MATRIX[a] = WHEEL[a]; }); }
        try { return fn(); } finally { if (!--wheelDepth) EL.forEach(a => { ELEMENT_MATRIX[a] = wheelOld[a]; }); }
    }

    let live = null;      /* { F, base, own } khi đang gắn */
    let hit = null;       /* đòn đang tính, để applyRaw biết hệ số phá hộ thể */
    let trial = null;     /* trận thử đang đánh */
    let arts = [];        /* pháp khí đang bay */
    let trails = [];      /* vệt độn thuật */
    let watch = null;

    const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch (err) { return false; } };
    let enabled = read();

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const B = (name, F, args = []) => live.base[name].apply(F, args);
    const SECTS = DAU_PHAP_SECTS;
    const pathOf = p => (SECTS[p?.path] ? p.path : null);
    const sectOf = p => SECTS[p?.path] || SECTS.kiem;
    /* Sức đánh thường, tầm, nhịp lao vào của phái lúc này (Thú tu hóa hình, Cầm tu trên không thì khác) */
    const basicOf = p => { const S = sectOf(p); return { ...S.basic, ...(S.now?.(p, p.dp) || {}) }; };
    const rangeOf = p => basicOf(p).range + (p.realmIndex || 0) * 6;
    const isPhap = p => pathOf(p) === 'phap';
    const airOf = e => !!e?.dp?.air;
    const liftOf = e => e?.dp?.lift || 0;
    const alive = e => !!e && e.state !== 'dead' && e.hp > 0;
    const lockRange = p => Math.min(C.lock.max, C.lock.base + (p.realmIndex || 0) * C.lock.perRealm);
    const note = (F, e, text, kind = 'parry', up = 34) => raise(e, () => F.ctx.fx.number?.(e.x, e.y - e.r - up, text, kind));

    /* ---------- trạng thái trên nhân vật ---------- */
    function initPlayer(p) {
        if (!p.dp) p.dp = { ward: 0, wardMax: 0, openUntil: 0, guardUntil: 0, raiseAt: 0, hitAt: 0, van: false, swords: 0, hits: 0, gainAt: 0, fadeAt: 0, dunUntil: 0, casts: {}, castNo: 0, air: false, lift: 0, airAt: 0, landAt: 0, rush: null, chains: 0, clashAt: 0, fresh: true };
        const max = Math.round(p.maxHp * C.ward.player);
        if (p.dp.wardMax !== max) {
            p.dp.ward = p.dp.fresh ? max : Math.min(max, p.dp.ward / Math.max(1, p.dp.wardMax) * max);
            p.dp.wardMax = max;
            p.dp.fresh = false;
        }
        if (p.dp.ready !== p.id) { p.dp.ready = p.id; p.ranged = true; }
        if (p.dp.sect !== p.path) { p.dp.sect = p.path; sectOf(p).init?.(p.dp, p); }
        return p.dp;
    }

    function initFoe(e) {
        if (e.dp) return e.dp;
        const max = e.structure ? 0 : Math.round(e.maxHp * (C.ward[e.boss ? 'Boss' : e.tier] || 0));
        e.dp = { ward: max, wardMax: max, openUntil: 0, hitAt: 0, down: false, mark: null, seen: {}, cast: null, next: 0, phase: 0, air: false, lift: 0, selfAir: 0, nextAir: 0 };
        return e.dp;
    }

    /* Chỉ thứ mạnh mới tốn theo phần trăm bể linh lực */
    function pay(F, share, label) {
        const p = F.player, need = Math.ceil(p.qiMax * share);
        if (p.qi < need) { F.say(`${label} cần ${Math.round(share * 100)}% linh lực`); return false; }
        p.qi -= need;
        return true;
    }

    /* Số và vệt trúng đòn của người đang bay hiện ở đúng độ cao của họ */
    let fxUp = 0;
    function raise(target, fn) { const was = fxUp; fxUp = liftOf(target); try { return fn(); } finally { fxUp = was; } }
    function liftFx(ctx) {
        if (!ctx || ctx.fx.__dp) return ctx;
        const base = ctx.fx, fx = Object.create(base);
        fx.__dp = base;
        fx.number = (x, y, v, k) => base.number(x, y - fxUp, v, k);
        fx.spawn = (kind, x, y, o) => base.spawn(kind, x, kind === 'hit' || kind === 'splash' ? y - fxUp : y, o);
        ctx.fx = fx;
        return ctx;
    }

    /* ---------- hai tầng đất và trời ---------- */
    let ghost = false;    /* đang dời một người trên không: đá, cây, nước không chặn */

    function fly(F, e, on) {
        const d = e.dp;
        if (!d || d.air === on) return;
        d.air = on;
        d[on ? 'airAt' : 'landAt'] = F.now;
        if (e === F.player) { e.flying = on; e.flyState = on ? (B('flightMode', F) || FIELD_FLY.sword).state : null; }
        F.ctx.fx.spawn?.(on ? 'takeoff' : 'landing', e.x, e.y);
        if (on || !F.blocked(e.x, e.y, e.r)) return;
        /* Hạ xuống giữa đá hay cây thì dạt ra chỗ trống gần nhất */
        for (let q = 20; q <= 400; q += 20) for (let i = 0; i < 12; i++) {
            const x = e.x + Math.cos(i * TAU / 12) * q, y = e.y + Math.sin(i * TAU / 12) * q;
            if (!F.blocked(x, y, e.r)) { e.x = x; e.y = y; return; }
        }
    }

    /* ---------- cận chiến ---------- */
    const contact = (p, t) => p.r + t.r + C.melee.reach;

    /* Lao vào sát mục tiêu rồi ra một đòn mở đầu */
    function rush(F, t, o = {}) {
        const p = F.player, now = F.now, a = actionAngle(p, t), run = Math.max(0, actionDist(p, t) - p.r - t.r - 18), ms = clamp(run / C.melee.rushSpeed * 1000, 40, 300);
        p.dash = { vx: Math.cos(a) * run / ms * 1000, vy: Math.sin(a) * run / ms * 1000, until: now + ms };
        p.facing = a;
        p.dp.rush = { t, at: now + ms, power: o.power || C.melee.rushPower, ward: o.ward || C.melee.rushWard, dive: !!o.dive };
        p.cooldowns.basic = now + ms + 260;
        F.setAction(p, 'attack', ms + 160);
        trails.push({ at: now, x: p.x, y: p.y - liftOf(p), ang: a, who: p, kind: pathOf(p) || 'kiem', el: sectOf(p).element || p.elements?.[0] || 'Thủy', pts: [{ x: p.x, y: p.y - liftOf(p) }], rush: true });
    }

    /* Bổ nhào: Cầm tu bay càng lâu thì lao xuống càng nặng */
    function dive(F, t) { rush(F, t, { dive: true, ...(sectOf(F.player).dive?.(F, F.player, F.player.dp) || { power: C.air.divePower, ward: C.air.diveWard }) }); }

    function endRush(F) {
        const p = F.player, q = p.dp.rush, t = q.t;
        p.dp.rush = null;
        if (q.dive) fly(F, p, false);
        if (!alive(t) || !alive(p) || actionDist(p, t) > contact(p, t) + 60 || airOf(p) !== airOf(t)) return;
        slash(F, t, q.power, 2, q.ward);
        F.ctx.fx.shake?.(q.dive ? 7 : 4);
        note(F, t, q.dive ? 'Bổ nhào!' : 'Đột kích!', 'crit', 52);
        if (q.dive) F.ctx.fx.spawn?.('explosion', t.x, t.y, { element: p.elements?.[0], radius: 80, shake: 6 });
        p.combo = 0;
    }

    /* Hai đòn chạm nhau: tóe lửa, cả hai bật ra, rồi lại mở bằng đánh xa */
    function clash(F, t) {
        const p = F.player, now = F.now, a = actionAngle(p, t);
        if (t.anim?.name !== 'windup' || !t.brain?.queue.length || t.dp?.cast || now - p.dp.clashAt < C.melee.clashMs) return false;
        p.dp.clashAt = now;
        t.brain.queue = [];
        t.brain.until = now + 520;
        t.lockUntil = 0;
        F.cancelVisuals(t);
        for (const [e, dir, k] of [[p, a + Math.PI, 1], [t, a, t.boss ? 0.4 : 0.8]]) AS_RT.pushes.push({ e, vx: Math.cos(dir) * C.melee.clashPush * k / 0.16, vy: Math.sin(dir) * C.melee.clashPush * k / 0.16, t: 0.16 });
        F.ctx.fx.spawn?.('parry', (p.x + t.x) / 2, (p.y + t.y) / 2 - liftOf(p), { element: 'Kim' });
        F.ctx.fx.shake?.(6);
        note(F, t, 'Giao phong!', 'crit', 52);
        p.cooldowns.basic = now + 320;
        p.combo = -1;
        return true;
    }

    function slash(F, target, power, k, ward) {
        const p = F.player, S = sectOf(p), el = S.element || p.elements?.[0] || 'Kim', a = actionAngle(p, target);
        p.ranged = false;
        p.comboStep = k;
        p.facing = a;
        /* Phái không cầm binh khí thì dùng dáng đẩy chưởng của bộ thế thi pháp */
        F.setAction(p, S.pose ? 'cast' : 'attack', k === 2 ? 340 : 280);
        if (S.pose) { p.castPose = S.pose[k % S.pose.length]; p.anim.pose = p.castPose; }
        const x = p.x + Math.cos(a) * 34, y = p.y + Math.sin(a) * 34 - liftOf(p);
        if (S.slash) F.ctx.fx.spawn?.('slash', x, y, { angle: a, radius: k === 2 ? 66 : 50, element: el });
        else F.ctx.fx.spawn?.('explosion', x + Math.cos(a) * 14, y - 22, { element: el, radius: k === 2 ? 40 : 24, shake: k === 2 ? 3 : 0 });
        for (const t of F.livingFoes()) {
            if (airOf(t) !== airOf(p) || (t.idleWander && t !== target) || !actionInCone(p, a, contact(p, t) - t.r, ACTION_COMBO.arc[k], t)) continue;
            F.dealDamage(p, t, ACTION_BALANCE.basicPower * power, { basic: true, melee: true, element: el, finisher: k === 2, knockback: ACTION_COMBO.knockback[k] * 0.5, dpWard: ward });
        }
        S.strike?.(F, p, p.dp, target, k);
    }

    /* ---------- thần thức khóa mục tiêu ---------- */
    function lockOf(F) {
        const f = F.input?.lock;
        return alive(f) && F.foes.includes(f) ? f : null;
    }

    function updateLock(F) {
        const p = F.player, r = lockRange(p), cur = lockOf(F);
        if (cur && actionDist(p, cur) <= r * 1.15) return cur;
        F.input.lock = actionNearest(p, F.livingFoes().filter(f => !f.idleWander && !f.structure && actionDist(p, f) <= r)) || null;
        return F.input.lock;
    }

    /* Ra đòn khi chưa khóa ai: ưu tiên con ở gần con trỏ, không thì con gần nhất */
    function acquire(F) {
        const cur = updateLock(F);
        if (cur) return cur;
        const p = F.player, r = lockRange(p), aim = F.input.aim;
        const list = F.livingFoes().filter(f => actionDist(p, f) <= r);
        const mouse = F.mouse && !F.input.touch ? list.filter(f => Math.hypot(f.x - aim.x, f.y - 24 - aim.y) < C.lock.pick) : [];
        F.input.lock = actionNearest(mouse.length ? aim : p, mouse.length ? mouse : list) || null;
        return F.input.lock;
    }

    function snapAim(F) {
        const f = lockOf(F);
        if (!f) return;
        F.input.aim.x = f.x;
        F.input.aim.y = f.y;
    }

    /* ---------- hộ thể, lộ sơ hở ---------- */
    function breakWard(F, e) {
        const d = e.dp, now = F.now, mine = e === F.player;
        d.ward = 0;
        d.down = true;
        d.openUntil = now + (mine ? C.open.playerMs : C.open.foeMs);
        d.hitAt = now;
        if (d.cast) endCast(F, e);
        if (d.air) { fly(F, e, false); d.selfAir = 0; if (mine) F.say('Hộ thể vỡ, rơi khỏi phi kiếm'); }
        F.stagger(e, mine ? C.open.staggerMs : e.boss ? C.open.bossStun : C.open.foeMs);
        F.ctx.fx.spawn?.('parry', e.x, e.y);
        F.ctx.fx.spawn?.('explosion', e.x, e.y - e.r, { element: 'Thủy', radius: 34 + e.r, shake: 6 });
        note(F, e, mine ? 'Hộ thể vỡ!' : 'Vỡ hộ thể!', mine ? 'hurt' : 'crit', 46);
        if (mine && now - d.landAt > 1) F.say('Hộ thể vỡ: độn ra xa rồi vận khí');
    }

    function drainWard(F, e, amount) {
        const d = e.dp;
        if (!(d?.ward > 0)) return;
        d.ward = Math.max(0, d.ward - amount);
        d.hitAt = F.now;
        if (d.ward <= 0) breakWard(F, e);
    }

    /* ---------- ấn hệ và phản ứng ngũ hành ---------- */
    /* Mỗi lần ra chiêu chỉ đặt ấn một lần lên mỗi mục tiêu; vết cháy, vùng còn đọng và tâm pháp tự phát không đặt ấn */
    function noteCast(F, def) { if (def) F.player.dp.casts[def.id] = { no: ++F.player.dp.castNo, at: F.now }; }

    function planMark(target, el, now) {
        const m = target.dp?.mark;
        if (!m || now > m.until) return { kind: 'new' };
        if (m.el === el) return { kind: 'same', n: m.n };
        if (now - (m.reactAt || 0) < C.mark.gapMs) return { kind: 'wait' };
        if (SINH[m.el] === el) return { kind: 'sinh', from: m.el };
        if (KHAC[el] === m.el) return { kind: 'khac', from: m.el };
        return { kind: 'new' };
    }

    function applyMark(F, target, el, r, quiet) {
        const p = F.player, now = F.now, d = target.dp;
        if (!d || r.kind === 'wait') return;
        const old = d.mark;
        const n = r.kind === 'same' ? Math.min(C.mark.max, r.n + 1) : 1;
        d.mark = { el, n, until: now + C.mark.ms, reactAt: r.kind === 'sinh' || r.kind === 'khac' ? now : old?.reactAt || 0 };
        const flat = p.atk * (typeof actionGradeScale === 'function' ? actionGradeScale(p.realmIndex || 0) : 1);
        const extra = { flat: true, element: el, dpReact: true, noCrit: true };
        if (r.kind === 'sinh') {
            note(F, target, `${r.from} sinh ${el}`, 'crit', 40);
            F.ctx.fx.spawn?.('explosion', target.x, target.y, { element: el, radius: C.mark.burstR, shake: 4 });
            for (const t of F.livingFoes()) {
                if (t !== target && !actionBodyHit(t, target.x, target.y, C.mark.burstR)) continue;
                F.dealDamage(p, t, flat * C.mark.burst, { ...extra, aoe: true });
                if (t !== target && alive(t) && t.dp && !t.dp.mark) t.dp.mark = { el, n: 1, until: now + C.mark.ms, reactAt: now };
            }
        } else if (r.kind === 'khac') {
            if (!quiet) note(F, target, `${el} khắc ${r.from}`, 'crit', 40);
            F.ctx.fx.spawn?.('parry', target.x, target.y, { element: el });
            if (d.ward > 0) drainWard(F, target, d.wardMax * C.mark.khacBreak);
            else F.dealDamage(p, target, flat * C.mark.khacHit, extra);
        }
    }

    /* ---------- tinh anh, boss tụ chiêu lộ hệ ---------- */
    /* Địch nhắm vào ai: thường là người chơi, Hồ tu thì có thể là ảo ảnh */
    const baitOf = (F, e) => sectOf(F.player).bait?.(F, F.player, F.player.dp, e) || F.player;

    function startCast(F, e) {
        const d = e.dp, now = F.now, t = baitOf(F, e), el = e.elements?.[0] || 'Hỏa', ms = C.cast.ms;
        const c = d.cast = { el, at: now, until: now + ms, x: t.x, y: t.y, r: C.cast.r + e.r * 0.5, area: null };
        d.next = now + C.cast.everyMs;
        e.facing = actionAngle(e, t);
        F.setAction(e, 'cast', ms);
        F.ctx.fx.spawn?.('cast', e.x, e.y, { element: el, radius: 60 });
        /* Vòng tròn bám theo mục tiêu, tới lúc khóa điểm rơi thì đứng lại để người chơi né */
        actionSchedule(e, ms - C.cast.lockMs, () => {
            if (d.cast !== c) return;
            const goal = alive(baitOf(F, e)) ? baitOf(F, e) : c;
            c.x = goal.x; c.y = goal.y;
            c.area = F.ctx.spawnArea({ owner: e, x: c.x, y: c.y, radius: c.r, delay: C.cast.lockMs / 1000, duration: 0.45, power: C.cast.power, telegraph: true, fx: actionFxId(...CAST_FX[el]), element: el });
            c.area.clashed = true;
            c.area.dpHeavy = true;
        }, now);
        actionSchedule(e, ms + 60, () => { if (d.cast === c) d.cast = null; }, now);
        e.brain.until = now + ms + 350;
    }

    function endCast(F, e) {
        const c = e.dp?.cast;
        if (!c) return;
        if (c.area) { c.area.dead = true; c.area.dispelled = true; }
        e.dp.cast = null;
    }

    function breakCast(F, e, el) {
        const from = e.dp.cast.el;
        endCast(F, e);
        F.ctx.fx.spawn?.('parry', e.x, e.y - e.r, { element: el, elements: [el, from], clash: 'khac' });
        F.ctx.fx.shake?.(6);
        note(F, e, 'Phá chiêu!', 'crit', 58);
        if (trial) trial.breaks++;
        F.stagger(e, C.cast.staggerMs);
        drainWard(F, e, e.dp.wardMax * C.cast.breakWard);
    }

    const PHASES = ['Hỏa', 'Thổ', 'Thủy'];
    function bossPhase(F, e) {
        const d = e.dp, ph = e.hp > e.maxHp * 0.66 ? 0 : e.hp > e.maxHp * 0.33 ? 1 : 2;
        if (ph <= d.phase) return;
        d.phase = ph;
        endCast(F, e);
        const el = PHASES[(PHASES.indexOf(e.elements?.[0]) + 1) % PHASES.length];
        e.elements = [el];
        Object.assign(d, { ward: d.wardMax, down: false, openUntil: 0, mark: null, next: F.now + 1800 });
        F.ctx.fx.spawn?.('levelup', e.x, e.y, { element: el });
        F.ctx.fx.shake?.(8);
        F.say(`${e.name} đổi sang hệ ${el}: dùng ${counterOf(el)} để phá chiêu`);
    }

    /* Tinh anh và boss đuổi theo lên trời; boss từ đoạn hai còn tự bay lên rồi bổ xuống */
    function foeAir(F, e, d, now) {
        const pd = F.player.dp, calm = !d.down && !d.cast && !actionBusy(e, now) && now >= e.staggerUntil;
        if (!d.air && calm) {
            if (pd.air && now - pd.airAt > (sectOf(F.player).airFollow || C.air.follow)) { d.selfAir = 0; fly(F, e, true); }
            else if (e.boss && d.phase > 0 && !pd.air && now > d.nextAir) { d.selfAir = now + C.air.bossMs; d.nextAir = now + C.air.bossEvery; fly(F, e, true); F.say(`${e.name} bay lên: bay theo, hoặc đánh xa cho vỡ hộ thể`); }
        } else if (d.air && calm && !pd.air && (d.selfAir ? now > d.selfAir : now - pd.landAt > 700)) fly(F, e, false);
    }

    function tickFoes(F, now, dt) {
        for (const e of F.foes) {
            if (e.state === 'dead') continue;
            const d = initFoe(e);
            if (d.mark && now > d.mark.until) d.mark = null;
            if (!d.wardMax) continue;
            if (e.idleWander) { d.air = false; if (d.ward < d.wardMax || d.cast) { endCast(F, e); Object.assign(d, { ward: d.wardMax, down: false, openUntil: 0, mark: null, next: 0, phase: 0 }); } continue; }
            if (d.down) { if (now >= d.openUntil) { d.down = false; d.ward = d.wardMax; F.ctx.fx.spawn?.('shield', e.x, e.y, { follow: e }); } }
            else if (d.ward < d.wardMax && now - d.hitAt > C.ward.regenDelayMs) d.ward = Math.min(d.wardMax, d.ward + d.wardMax * C.ward.regen * dt);
            if (e.boss) bossPhase(F, e);
            foeAir(F, e, d, now);
            if (!e.brain) continue;
            /* Chỉ giữ một chiêu có báo hệ, không tung chiêu lặt vặt khác để người chơi đọc được */
            e.brain.nextSkill = Infinity;
            if (!d.next) d.next = now + C.cast.firstMs;
            if (d.cast) { if (!d.cast.area) { const t = baitOf(F, e); d.cast.x = t.x; d.cast.y = t.y; } continue; }
            const free = now >= e.staggerUntil && now >= e.stunUntil && !e.dash && !actionBusy(e, now);
            if (free && now >= d.next && alive(F.player) && actionDist(e, F.player) < 620) startCast(F, e);
        }
    }

    /* ---------- pháp khí bay ---------- */
    function throwArt(F, target, power, o = {}) {
        const p = F.player, a0 = target ? actionAngle(p, target) : Math.atan2(F.input.aim.y - p.y, F.input.aim.x - p.x);
        const side = o.side ?? (Math.random() < 0.5 ? 1 : -1);
        const x = o.x ?? p.x + Math.cos(a0) * p.r, y = o.y ?? p.y - 26 - liftOf(p);
        arts.push({
            x, y, ang: a0 + side * (o.curve ?? 0.45), target, power, element: o.element || sectOf(p).element || p.elements?.[0] || 'Kim', art: o.art || sectOf(p).art, big: !!o.big, follow: !!o.follow, knockback: o.knockback || 0,
            phase: 'out', at: F.now + (o.delay || 0), t: 0, hit: new Set(), pts: [], range: o.range || 460, fx: p.x + Math.cos(a0) * (o.range || 460), fy: p.y - 26 + Math.sin(a0) * (o.range || 460)
        });
        if (arts.length > 40) arts.splice(0, arts.length - 40);
    }

    function turnTo(a, x, y, rate) {
        let d = Math.atan2(y - a.y, x - a.x) - a.ang;
        while (d > Math.PI) d -= TAU;
        while (d < -Math.PI) d += TAU;
        a.ang += clamp(d, -rate, rate);
    }

    function tickArts(F, now, dt) {
        const p = F.player;
        for (const a of arts) {
            if (now < a.at) continue;
            a.t += dt;
            const out = a.phase === 'out';
            const tgt = alive(a.target) ? a.target : null;
            if (out) turnTo(a, tgt ? tgt.x : a.fx, tgt ? tgt.y - 26 - liftOf(tgt) : a.fy, (10 + a.t * 60) * dt);
            else turnTo(a, p.x, p.y - 26 - liftOf(p), (14 + a.t * 60) * dt);
            const v = (out ? C.basic.out : C.basic.back) * dt;
            a.x += Math.cos(a.ang) * v;
            a.y += Math.sin(a.ang) * v;
            a.pts.push({ x: a.x, y: a.y });
            if (a.pts.length > 7) a.pts.shift();
            if (out) {
                for (const t of F.livingFoes()) {
                    if (a.hit.has(t.id) || (t.idleWander && t !== a.target) || !actionBodyHit(t, a.x, a.y + liftOf(t), a.big ? 20 : 10)) continue;
                    a.hit.add(t.id);
                    F.dealDamage(p, t, a.power, { basic: true, element: a.element, finisher: a.big, knockback: a.knockback, dpFollow: a.follow });
                    if (t === a.target) { a.phase = 'back'; a.t = 0; break; }
                }
                if (a.phase === 'out' && (a.t > 0.9 || (!tgt && Math.hypot(a.x - a.fx, a.y - a.fy) < 40))) { a.phase = 'back'; a.t = 0; }
            } else if (Math.hypot(a.x - p.x, a.y - p.y + 26 + liftOf(p)) < 34 || a.t > 1.2) a.dead = true;
        }
        arts = arts.filter(a => !a.dead);
    }

    function gainKiemY(F, opts) {
        const p = F.player, d = p.dp, now = F.now;
        if (p.path !== 'kiem' || opts.dpFollow || opts.dpReact || opts.chained || opts.dot || now - d.gainAt < 90) return;
        d.gainAt = now;
        d.fadeAt = now + C.kiemY.fadeMs;
        if (d.swords >= C.kiemY.max) return;
        if (++d.hits < C.kiemY.hits) return;
        d.hits = 0;
        d.swords++;
        F.ctx.fx.spawn?.('muzzle', p.x, p.y - 60, { element: 'Kim' });
        if (d.swords === C.kiemY.max) note(F, p, 'Kiếm ý viên mãn', 'crit', 50);
    }

    /* ---------- chiêu ---------- */
    function slotDef(i) {
        if (trial) return trial.kit[i] || null;
        try { return ActionSkills.slotSkill(i) || null; } catch (err) { return null; }
    }

    const cdLeft = (p, def) => Math.max(0, ((p.cooldowns || {})[asCdKey(def.id)] || 0) - AS_RT.clock);

    function ready(F, def) {
        const p = F.player;
        if (!def || cdLeft(p, def) > 0 || !asCanAct(p, F.ctx)) return false;
        if (p.qi < def.qi && !sectOf(p).blood?.(F, p, p.dp, false)) { F.say('Không đủ linh lực'); return false; }
        return true;
    }

    /* Bậc niệm chú: chiêu mạnh hơn và lan rộng hơn */
    function tierDef(def, tier) {
        if (tier <= 1) return def;
        const params = { ...(def.params || {}) };
        ACTION_CHARGE_REACH_KEYS.forEach(k => { if (typeof params[k] === 'number') params[k] *= 1 + C.chant.reach * (tier - 1); });
        return { ...def, power: def.power * C.chant.power[tier - 1], params, chargeK: tier / 3 };
    }

    function castSkill(F, base, tier = 1, item = null, share = 0) {
        const p = F.player, target = acquire(F);
        if (target) snapAim(F);
        if (!asCanAct(p, F.ctx) || cdLeft(p, base) > 0) return false;
        while (tier > 1 && p.qi < base.qi + p.qiMax * C.chant.qi[tier - 1]) tier--;
        /* Ma tu hết linh lực thì trả bằng máu */
        const S = sectOf(p), blood = p.qi < base.qi && !!S.blood?.(F, p, p.dp, false);
        if (p.qi < base.qi && !blood) { F.say('Không đủ linh lực'); return false; }
        const def = { ...tierDef(base, tier) };
        if (blood) def.power *= S.bloodPower;
        /* Mục tiêu đã nằm trong thần thức thì chiêu phải tới nơi */
        const dist = target ? actionDist(p, target) : 0;
        if (target && typeof def.params?.range === 'number' && def.params.range < dist + 70) def.params = { ...def.params, range: dist + 70 };
        const aim = { x: F.input.aim.x, y: F.input.aim.y };
        if (!asCastDef(p, def, aim, F.ctx, Math.floor(Math.random() * 1e9))) return false;
        noteCast(F, def);
        if (blood) S.blood(F, p, p.dp, true);
        S.cast?.(F, p, p.dp, def, target);
        p.qi = Math.max(0, p.qi - base.qi - p.qiMax * (C.chant.qi[tier - 1] + share));
        asGuard(F.ctx, p, def);
        if (item && !trial && typeof lbGainMasteryItem === 'function' && F.livingFoes().length) lbGainMasteryItem(item, ACTION_MASTERY_PER_CAST);
        if (p.lockState !== 'cast' || F.now >= p.lockUntil) F.setAction(p, 'cast', 320, def.type || null);
        p.facing = Math.atan2(aim.y - p.y, aim.x - p.x);
        return true;
    }

    function chantTier(p, now) { return p.charge ? Math.min(3, 1 + Math.floor((now - p.charge.start) / C.chant.stepMs)) : 0; }

    function dropChant(F, text) {
        const p = F.player;
        if (!p.charge) return;
        const def = p.charge.def;
        Object.assign(p, { charge: null, castHold: null, chargeK: 0, lockUntil: 0 });
        if (!text) return;
        const cd = asCooldownOf(p, def) * 0.5, k = asCdKey(def.id);
        p.cooldowns[k] = AS_RT.clock + cd;
        p.cooldowns[k + ':total'] = cd;
        note(F, p, text, 'hurt', 46);
        if (trial) trial.lost++;
    }

    function stopVan(F, forget = true) {
        const p = F.player;
        if (forget && F.input) F.input.dpHold = null;
        if (!p?.dp?.van) return;
        p.dp.van = false;
        p.lockUntil = 0;
    }

    /* ---------- nút hộ thể: chạm để dựng, giữ để vận khí ---------- */
    function holdDown(F) { if (F.input && !F.input.dpHold) F.input.dpHold = { at: F.now }; }
    function holdUp(F) {
        const h = F.input?.dpHold;
        if (!h) return;
        const tap = F.now - h.at < C.van.holdMs && !F.player?.dp?.van;
        stopVan(F);
        if (tap) F.input.queue.push('parry');
    }

    /* ===========================================================
       Các hàm thay cho hàm cùng tên của ActionField khi Đấu Pháp đang bật
    =========================================================== */
    const HOOKS = {
        fieldStep(now, dt) {
            const p = this.player;
            initPlayer(p);
            if (trial) { AS_RT.passives = []; this.calmAt = now; }
            if (alive(p)) sectOf(p).step?.(this, p, p.dp, now, dt);
            tickFoes(this, now, dt);
            if (alive(p)) updateLock(this);
            B('fieldStep', this, [now, dt]);
            if (!live) return;
            tickArts(this, now, dt);
            for (const e of [this.player, ...this.foes]) if (e.dp) e.dp.lift += ((e.dp.air && e.state !== 'dead' ? C.air.lift : 0) - e.dp.lift) * Math.min(1, dt * 9);
            if (this.player.dp?.rush && now >= this.player.dp.rush.at) endRush(this);
            const d = this.player.dp;
            if (d && d.swords > 0 && now > d.fadeAt) { d.swords--; d.fadeAt = now + C.kiemY.fadeEveryMs; }
            trails = trails.filter(t => now - t.at < 420);
            if (trial) trialStep(this, now);
        },

        playerStep(now, dt) {
            const p = this.player, d = initPlayer(p), h = this.input.dpHold;
            const canAct = now >= p.staggerUntil && now >= p.stunUntil;
            const want = !!h && now - h.at >= C.van.holdMs && canAct && !p.dash && !p.charge && now >= d.openUntil && alive(p) && !p.flying && !d.air;
            /* Vài phái dùng nút giữ cho cơ chế riêng thay vì vận khí */
            const own = !!h && now - h.at >= C.van.holdMs && canAct && !p.dash && alive(p) && !!sectOf(p).hold?.(this, p, d, now, dt, h);
            const van = want && !own;
            if (van && !d.van) this.ctx.fx.spawn?.('cast', p.x, p.y, { element: p.elements?.[0], radius: 44 });
            d.van = van;
            if (d.van) { p.lockState = 'cast'; p.castType = 'meditate'; p.lockUntil = now + 60; sceneState.tx = sceneState.ty = null; }
            if (this.input.attackHeld && !d.van) acquire(this);
            const act = this.input.attackHeld || this.input.queue.some(a => a.startsWith('skill') || a === 'relic');
            /* Đang bay đi đường mà ra đòn thì thành không chiến; hết trận thì trở lại bay đi đường */
            if (p.flying && !d.air && act && this.canFight()) { d.air = true; d.airAt = now; }
            const idle = !trial && !act && !this.anyEngaged() && now - this.calmAt > 1500;
            if (d.air && idle) { d.air = false; d.landAt = now; p.flying = true; }
            if (d.air) p.flying = false;
            B('playerStep', this, [now, dt]);
            if (d.air) { p.flying = true; p.flyState = p.flyState || 'fly_sword'; }
            if (d.van) { p.vx = 0; p.vy = 0; }
        },

        updateAim() { B('updateAim', this); snapAim(this); },
        autoAimPoint(p) { B('autoAimPoint', this, [p]); snapAim(this); },
        hitStop() { },

        /* Độn thuật: hóa kiếm quang hoặc linh vụ, lướt một đoạn không trúng đòn */
        playerDodge(now, mx, my) {
            const p = this.player;
            if (now < (p.cooldowns.dodge || 0) || !pay(this, C.dun.qi, 'Độn thuật')) return;
            stopVan(this);
            dropChant(this);
            const foe = lockOf(this);
            const angle = Math.hypot(mx, my) > 0.1 ? Math.atan2(my, mx) : foe ? actionAngle(foe, p) : p.facing;
            const into = foe && Math.hypot(mx, my) > 0.1 && airOf(foe) === airOf(p) && actionAngleDiff(angle, actionAngle(p, foe)) < 0.6 && actionDist(p, foe) > contact(p, foe) && actionDist(p, foe) < C.melee.rushMax;
            if (sectOf(p).dodge?.(this, p, p.dp, now, angle, foe)) return;
            const v = C.dun.dist / C.dun.ms * 1000;
            p.dash = { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, until: now + C.dun.ms, dodge: true };
            Object.assign(p, { lockUntil: 0, lockState: null, combo: -1, dodgeUntil: now + C.dun.safeMs, state: 'dodge', anim: { name: 'dodge', t: 0 } });
            p.cooldowns.dodge = now + C.dun.cdMs;
            /* Độn về phía địch là lao vào đánh, không phải né */
            if (into) { rush(this, foe); p.dodgeUntil = now + C.dun.safeMs; return; }
            p.dp.dunUntil = now + C.dun.ms;
            p.dp.dunAng = angle;
            trails.push({ at: now, x: p.x, y: p.y - liftOf(p), ang: angle, who: p, kind: pathOf(p) || 'kiem', el: sectOf(p).element || p.elements?.[0] || 'Thủy', pts: [{ x: p.x, y: p.y - liftOf(p) }] });
            this.ctx.fx.spawn?.('dodge', p.x, p.y, { angle, color: COLOR[p.elements?.[0]] });
        },

        /* Chạm nút hộ thể: ngưng lại linh quang, chớp mắt đầu gần như không sợ đòn */
        playerParry(now) {
            const p = this.player, d = p.dp;
            if (now < (p.cooldowns.parry || 0)) return;
            if (sectOf(p).tap?.(this, p, d, now)) return;
            if (now < d.openUntil) return this.say('Hộ thể vừa vỡ, chưa ngưng lại được');
            if (!pay(this, C.raise.qi, 'Dựng hộ thể')) return;
            dropChant(this);
            p.cooldowns.parry = now + C.raise.cdMs;
            d.ward = Math.min(d.wardMax, d.ward + d.wardMax * C.raise.gain);
            d.down = false;
            d.guardUntil = now + C.raise.guardMs;
            Object.assign(p, { state: 'parry', anim: { name: 'parry', t: 0 }, parryUntil: 0 });
            this.ctx.fx.spawn?.('shield', p.x, p.y, { follow: p });
            note(this, p, 'Hộ thể', 'shield');
        },

        /* Đòn thường xen kẽ xa và gần: ở xa pháp khí rời tay bay ra, cuối chuỗi thì lao vào, ở sát thì chém hoặc đánh chưởng.
           Kéo cần (hoặc giữ phím) ra xa địch thì không tự lao vào */
        playerBasic(now) {
            const p = this.player, d = p.dp, path = pathOf(p) || 'kiem', b = ACTION_BALANCE, S = sectOf(p), K = basicOf(p);
            const target = acquire(this);
            const interval = b.basicIntervalMs / p.speed.rate * (K.pace || 1);
            p.combo = now - (p.comboAt || -1e9) < interval + ACTION_COMBO_WINDOW_MS ? ((p.combo ?? -1) + 1) % 3 : 0;
            p.comboAt = now;
            p.cooldowns.basic = now + interval * ACTION_COMBO.recover[p.combo];
            if (target) snapAim(this);
            p.facing = Math.atan2(this.input.aim.y - p.y, this.input.aim.x - p.x);
            p.aimFaceUntil = now + interval;
            p.comboStep = p.combo;
            if (target && airOf(target) === airOf(p)) {
                const dist = actionDist(p, target), M = C.melee, back = Math.hypot(p.vx, p.vy) > 40 && Math.cos(Math.atan2(p.vy, p.vx) - actionAngle(p, target)) < -0.2;
                if (dist <= contact(p, target)) {
                    d.chains = 0;
                    if (clash(this, target)) return;
                    slash(this, target, K.melee * ACTION_COMBO.power[p.combo], p.combo, M.ward * (K.wardMul || 1));
                    if (path === 'kiem' && d.swords) this.kiemYStrike(target, now);
                    return;
                }
                if (++d.chains > K.every && !back && dist < (K.rushMax || M.rushMax) && !target.dp?.cast?.area) { d.chains = 0; rush(this, target); return; }
            }
            p.ranged = true;
            this.setAction(p, 'attack', 200);
            const big = p.combo === 2, range = rangeOf(p);
            const near = target && actionDist(p, target) <= range + 60 ? target : null;
            const power = b.basicPower * K.power;
            if (S.shot?.(this, p, d, near, power * ACTION_COMBO.power[p.combo], p.combo, range)) return;
            throwArt(this, near, power * ACTION_COMBO.power[p.combo], { big, range, knockback: ACTION_COMBO.knockback[p.combo] * 0.6, side: p.combo % 2 ? 1 : -1 });
            if (path === 'kiem' && d.swords && near) this.kiemYStrike(near, now);
        },

        kiemYStrike(near, now) {
            const p = this.player, d = p.dp, b = ACTION_BALANCE, range = SECTS.kiem.basic.range + 200;
            /* Kiếm ý: thường thì vài thanh đánh kèm, địch lộ sơ hở thì cả kiếm trận cùng lao xuống */
            const all = now < (near.dp?.openUntil || 0), n = all ? d.swords : Math.ceil(d.swords / 3);
            for (let i = 0; i < n; i++) {
                const at = swordSpot(p, i, d.swords, now);
                throwArt(this, near, b.basicPower * (all ? C.kiemY.finale : C.kiemY.follow), { x: at.x, y: at.y, delay: 50 + i * (all ? 55 : 40), curve: 0.9, side: i % 2 ? 1 : -1, range, follow: true, big: all, element: 'Kim' });
            }
            if (!all) return;
            note(this, p, 'Vạn kiếm tề phát', 'crit', 54);
            d.swords = 0;
            d.hits = 0;
        },

        autoAttack(now) { this.player.ranged = true; return B('autoAttack', this, [now]); },

        /* Nút phi kiếm trong trận: bay lên, hoặc từ trên bổ nhào xuống mục tiêu đang khóa */
        toggleFlight() {
            const p = this.player, d = p?.dp;
            if (!d || !alive(p) || !(d.air || trial || this.anyEngaged())) return B('toggleFlight', this);
            if (!this.flightMode()) { this.say('Trúc Cơ mới ngự kiếm phi hành được'); return; }
            if (this.now < p.staggerUntil || this.now < d.openUntil || p.dash) return;
            stopVan(this);
            if (!d.air) {
                if (!sectOf(p).airFree && p.qi < p.qiMax * 0.15) { this.say('Ngự kiếm cần 15% linh lực'); return; }
                fly(this, p, true);
                return;
            }
            const t = lockOf(this);
            if (t && !airOf(t) && actionDist(p, t) < C.air.diveMax) { dropChant(this); dive(this, t); }
            else fly(this, p, false);
        },
        flightMode() { return B('flightMode', this) || (trial || sectOf(this.player).airFree ? FIELD_FLY.sword : null); },
        blocked(x, y, r) { return ghost ? x < r || y < r || x > this.W - r || y > this.H - r : B('blocked', this, [x, y, r]); },
        moveEntity(e, now, dt) { ghost = airOf(e); try { return B('moveEntity', this, [e, now, dt]); } finally { ghost = false; } },
        barTop(e) { return B('barTop', this, [e]) - liftOf(e); },

        /* Kiếm tu bấm là ra chiêu; Pháp tu giữ phím để niệm chú lên bậc rồi thả */
        skillAction(action, now) {
            const [kind, n] = action.split(':'), i = Number(n), p = this.player;
            const def = slotDef(i), item = trial ? null : asItemOfDef(def);
            if (kind === 'skillup') {
                if (!p.charge || p.charge.slot !== i) return;
                const c = p.charge, tier = chantTier(p, now);
                dropChant(this);
                castSkill(this, c.def, tier, item);
                return;
            }
            if (!def || p.charge) return;
            stopVan(this);
            if (!ready(this, def)) return;
            if (!isPhap(p)) { castSkill(this, def, 1, item); return; }
            acquire(this);
            p.charge = { slot: i, start: now, def, fxAt: 0, tier: 1 };
            Object.assign(p, { castHold: 'charge', chargeK: 0, castType: def.type || null });
        },

        playerLink(i) {
            const p = this.player;
            if (trial) return;
            if (p.qi < p.qiMax * C.qi.link) { this.say(`Hợp chiêu cần ${Math.round(C.qi.link * 100)}% linh lực`); return; }
            stopVan(this);
            acquire(this);
            snapAim(this);
            const before = p.qi;
            B('playerLink', this, [i]);
            if (p.qi < before) { noteCast(this, this.castedDef('def')); p.qi = Math.max(0, p.qi - p.qiMax * C.qi.link); }
        },

        playerRelic() {
            const p = this.player;
            stopVan(this);
            if (p.qi < p.qiMax * C.qi.ult) { this.say(`Đại chiêu cần ${Math.round(C.qi.ult * 100)}% linh lực`); return false; }
            acquire(this);
            snapAim(this);
            if (trial) return castSkill(this, trial.ult, 1, null, C.qi.ult);
            const ok = B('playerRelic', this);
            if (ok) { noteCast(this, this.castedDef('def')); p.qi = Math.max(0, p.qi - p.qiMax * C.qi.ult); }
            return ok;
        },

        updateHold(now) {
            const p = this.player, c = p.charge;
            if (!c) return B('updateHold', this, [now]);
            if (p.state === 'dead' || now < p.staggerUntil || now < p.stunUntil) return dropChant(this, 'Đứt chú');
            const tier = chantTier(p, now), el = c.def.element || p.elements?.[0];
            p.chargeK = clamp((now - c.start) / (C.chant.stepMs * 2), 0, 1);
            p.castHold = 'charge';
            p.lockState = 'cast';
            p.lockUntil = now + 40;
            if (now - c.fxAt > ACTION_HOLD_FX_MS) {
                c.fxAt = now;
                this.ctx.fx.spawn?.('cast', p.x + Math.cos(p.facing) * p.r * 0.9, p.y - p.r * 0.8, { element: el, radius: 8 + 6 * tier });
            }
            if (tier === c.tier) return;
            c.tier = tier;
            this.ctx.fx.spawn?.('explosion', p.x, p.y - p.r, { element: el, radius: 18 + 8 * tier, shake: tier });
            note(this, p, tier === 3 ? 'Chú thành: bậc 3' : `Bậc ${tier}`, tier === 3 ? 'crit' : 'parry', 48);
        },

        holding(p) { return !!(p.dp?.van || p.charge) || B('holding', this, [p]); },
        holdMoveMul(p) { return p.dp?.van ? 0 : (p.charge ? C.chant.move : airOf(p) ? C.air.move : 1) * (basicOf(p).move || 1); },
        cancelHold(text) { if (this.player?.charge) dropChant(this, text ? 'Đứt chú' : ''); return B('cancelHold', this, [text]); },

        /* ---------- sát thương ---------- */
        dealDamage(source, target, power, opts = {}) {
            const p = this.player, now = this.now;
            if (!source || !target || target.state === 'dead' || !(power > 0)) return 0;
            const d = target.dp, el = opts.element, was = hit;
            let mul = 1, plan = null;
            /* Khác tầng: đứng dưới đất thì đòn tay không với tới người đang bay. Quái đang bay đánh xuống là bổ nhào nên đáp đất luôn */
            if (opts.melee && airOf(source) !== airOf(target)) {
                if (!airOf(source)) {
                    /* Cầm tu bay thấp để rỉa nên quái dưới đất vẫn quệt trúng, nhưng nhẹ */
                    if (target === p && sectOf(p).lowFly) mul *= sectOf(p).lowFly;
                    else { note(this, target, 'Không với tới', 'miss', 20); return 0; }
                }
                else if (source !== p) { source.dp.selfAir = 0; fly(this, source, false); }
            }
            const h = { target, ward: opts.dpWard || 1, heavy: !!opts.dpHeavy };
            if (d && now < d.openUntil) mul *= target === p ? C.open.playerTaken : C.open.foeTaken;
            if (target === p && source.boss && !opts.dot) mul *= C.open.bossHit;
            if (target === p && d) {
                if (d.van) mul *= C.van.taken;
                if (now < d.guardUntil) mul *= C.raise.guardMul;
                mul *= sectOf(p).guard?.(this, p, d, now, source) ?? 1;
            }
            if (source === p) mul *= sectOf(p).out?.(this, p, p.dp, target, opts) ?? 1;
            const c = source === p && d && !opts.dot && !opts.dpReact && COLOR[el] ? p.dp?.casts[opts.skill] : null;
            if (c && d.seen[opts.skill] !== c.no) {
                d.seen[opts.skill] = c.no;
                plan = planMark(target, el, now);
                if (plan.kind === 'same') mul *= 1 + C.mark.stackDmg * plan.n;
                if (plan.kind === 'khac') h.ward = C.mark.khacWard;
            }
            hit = h;
            let dealt = 0;
            try { dealt = raise(target, () => onWheel(() => B('dealDamage', this, [source, target, power * mul, opts]))); } finally { hit = was; }
            if (!(dealt > 0) || source !== p || !live) return dealt;
            /* Chiêu phá phải tung ra sau khi địch bắt đầu tụ, không tính vùng đặt sẵn */
            const broke = !!c && alive(target) && !!d.cast && c.at >= d.cast.at - 300 && asOpts(opts).some(x => KHAC[x] === d.cast.el);
            if (broke) breakCast(this, target, el);
            if (plan) applyMark(this, target, el, plan, broke);
            gainKiemY(this, opts);
            if (!opts.dpReact && !opts.dot) sectOf(p).hit?.(this, p, p.dp, target, dealt, opts);
            return dealt;
        },
        resolveClashes(now) { onWheel(() => B('resolveClashes', this, [now])); },

        /* Hộ thể đỡ trước sinh lực */
        applyRaw(target, amount, kind = null) {
            if (target?.decoy) { sectOf(this.player).popDecoy?.(this, this.player, this.player.dp, target); return 1; }
            /* Phật tu đỡ thay một phần đòn của đồng đội đứng gần */
            const cover = target && target.side === 'ally' && kind !== 'dot' ? sectOf(this.player).cover?.(this, this.player, target) || 0 : 0;
            if (cover > 0) { this.applyRaw(this.player, amount * cover); amount *= 1 - cover; }
            return raise(target, () => this.wardRaw(target, amount, kind));
        },

        wardRaw(target, amount, kind) {
            const d = target?.dp, now = this.now, p = this.player;
            if (!d || target.state === 'dead' || !(amount > 0)) return B('applyRaw', this, [target, amount, kind]);
            const raw = amount;
            let took = 0;
            if (target === p && kind !== 'dot') {
                if (p.charge && raw >= p.maxHp * C.chant.breakAt) dropChant(this, 'Đứt chú');
                if (d.van && raw >= p.maxHp * C.van.breakAt) { stopVan(this); this.say('Bị đánh trúng, vận khí gián đoạn'); }
            }
            if (d.ward > 0) {
                const m = hit && hit.target === target ? hit.ward : 1;
                took = Math.min(amount * C.ward.absorb, d.ward / m);
                amount -= took;
                d.hitAt = now;
                target.hitAt = now;
                /* Phần lọt qua đã có số riêng; chỉ hiện số xanh khi hộ thể đỡ trọn */
                if (amount < 1) this.ctx.fx.number?.(target.x, target.y - target.r - 14, Math.round(took), 'shield');
                d.ward = Math.max(0, d.ward - took * m);
                if (d.ward < 1) breakWard(this, target);
                if (target === p) this.ctx.fx.shake?.(2);
            } else if (target === p) d.hitAt = now;
            if (target === p && kind !== 'dot') sectOf(p).taken?.(this, p, d, raw, took);
            if (trial && target === p) {
                trial.taken += raw;
                if (amount >= target.hp + Math.max(0, target.shield || 0)) { this.kill(target); return took + amount; }
            }
            return took + (amount >= 1 ? B('applyRaw', this, [target, amount, kind]) : 0);
        },

        stagger(e, ms) {
            if (e === this.player && this.now >= e.dp.openUntil && sectOf(e).steady?.(e, e.dp, this.now)) return;
            if (e?.dp?.cast) endCast(this, e);
            if (e === this.player) stopVan(this);
            return B('stagger', this, [e, ms]);
        },

        /* Không còn thể lực. Hộ thể hiện ngay trên thanh máu (xem phần Giáp ở cuối file) */
        regenResources(now, dt) {
            const p = this.player, d = p.dp;
            if (p.state === 'dead' || !d) return;
            const base = Math.max(ACTION_QI_REGEN, p.qiMax * C.qi.share) * (1 + (p.qiRegen || 0));
            p.qi = Math.min(p.qiMax, p.qi + (base + (d.van ? p.qiMax * C.van.qi : 0) - (d.air && !sectOf(p).airFree ? p.qiMax * C.air.qi : 0) + p.qiMax * (sectOf(p).qi?.(this, p, d, now) || 0)) * dt);
            if (d.air && p.qi <= 1 && !sectOf(p).airFree) { p.qi = 0; fly(this, p, false); this.say('Cạn linh lực, phải hạ xuống'); }
            if (now > d.openUntil) {
                if (d.van) d.ward = Math.min(d.wardMax, d.ward + d.wardMax * C.van.ward * dt);
                if (now - d.hitAt > C.ward.regenDelayMs) d.ward = Math.min(d.wardMax, d.ward + d.wardMax * C.ward.regen * dt);
            }
            p.qi = Math.max(0, p.qi);
            p.stamina = p.staminaMax;
        },

        /* Chiêu bay về mục tiêu đang khóa */
        spawnProjectile(o) {
            const r = B('spawnProjectile', this, [o]);
            r.dpT = null;
            if (r.owner === this.player && r.skill && !r.orbit) { r.dpT = lockOf(this); r.dpTurn = Math.max(6, r.homing || 0); if (r.dpT) r.homing = 0; }
            return r;
        },

        updateProjectiles(now, dt) {
            for (const p of this.projectiles) {
                if (p.dead || !p.dpT || p.owner !== this.player) continue;
                if (!alive(p.dpT)) { p.dpT = null; continue; }
                let d = actionAngle(p, { x: p.dpT.x, y: p.dpT.y - 20 }) - p.angle;
                while (d > Math.PI) d -= TAU;
                while (d < -Math.PI) d += TAU;
                if (Math.abs(d) > 2.2 && p.hit.has(p.dpT.id)) { p.dpT = null; continue; }
                p.angle += clamp(d, -p.dpTurn * dt, p.dpTurn * dt);
                p.vx = Math.cos(p.angle) * p.speed;
                p.vy = Math.sin(p.angle) * p.speed;
            }
            B('updateProjectiles', this, [now, dt]);
        },

        replacePlayer(next) {
            const old = this.player?.dp;
            B('replacePlayer', this, [next]);
            if (old) next.dp = old;
            initPlayer(next);
        },

        /* ---------- điều khiển ---------- */
        onKeyDown(ev) {
            if (ev.code !== 'KeyF') return B('onKeyDown', this, [ev]);
            if (!this.running || !this.input || actionIsTyping(ev.target) || ev.ctrlKey || ev.metaKey || ev.altKey || this.isPaused()) return;
            if (!ev.repeat) holdDown(this);
        },
        onKeyUp(ev) { if (ev.code === 'KeyF') holdUp(this); return B('onKeyUp', this, [ev]); },
        releaseInputs() { if (this.input) this.input.dpHold = null; return B('releaseInputs', this); },
        onPointerDown(ev) {
            B('onPointerDown', this, [ev]);
            if (ev.pointerType !== 'mouse' || !this.input?.attackHeld || !this.mouse) return;
            const f = this.foeAt({ x: this.cam.x + this.mouse.x / this.scale, y: this.cam.y + this.mouse.y / this.scale });
            if (f) this.input.lock = f;
        },
        /* Pháp tu giữ nút là niệm chú, nên không dùng chạm giữ để hợp chiêu */
        pushSlotAction(slot, pointerId) {
            if (!slot.startsWith('skill:') || !(isPhap(this.player) || trial)) return B('pushSlotAction', this, [slot, pointerId]);
            this.pressSlot(Number(slot.slice(6)), `ptr${pointerId}`);
        },

        /* ---------- vẽ ---------- */
        drawEnt(g, e, now) {
            const lift = liftOf(e), me = e === this.player;
            if (!e.dp || (!me && lift < 1)) return B('drawEnt', this, [g, e, now]);
            if (lift >= 1) {
                /* Bóng ở lại mặt đất để biết vị trí thật */
                g.save(); g.fillStyle = 'rgba(12,8,4,.42)'; g.beginPath(); g.ellipse(e.x, e.y, e.r * 1.15, e.r * 0.45, 0, 0, TAU); g.fill();
                g.strokeStyle = me ? 'rgba(191,227,247,.8)' : 'rgba(255,150,110,.8)'; g.lineWidth = 2; g.stroke(); g.restore();
            }
            if (me && now < e.dp.dunUntil) return;
            if (me) drawSwords(g, e, now);
            const body = me && sectOf(e).body?.(g, this, e, e.dp, now);
            g.save();
            g.translate(0, -lift);
            if (lift > 8 && !(me && String(e.state).startsWith('fly'))) {
                if (me) drawSword(g, e.x, e.y + 5, Math.cos(e.facing) < 0 ? Math.PI : 0, 84, COLOR.Kim);
                else for (const q of [-1, 0, 1]) { g.globalAlpha = 0.5; drawOrb(g, e.x + q * e.r * 0.8, e.y + 4, e.r * 0.75, COLOR[e.elements?.[0]] || '#ffffff'); g.globalAlpha = 1; }
            }
            B('drawEnt', this, [g, body || e, now]);
            g.restore();
        },
        drawGround(g, now) { B('drawGround', this, [g, now]); if (this.player?.dp) sectOf(this.player).ground?.(g, this, this.player, this.player.dp, now); },
        makeCtx() { return liftFx(B('makeCtx', this)); },
        /* Người đang bay ở trên mọi cây, đá, mái nhà */
        collectUnits(now) {
            const units = B('collectUnits', this, [now]);
            for (const e of [this.player, ...this.foes]) if (liftOf(e) > 12) units.forEach(u => { if (u.y === e.y) u.y += 1e5; });
            return units;
        },
        drawHoldBars(g, list, now) { drawWorld(this, g, now); },
        drawHud(g, now) { B('drawHud', this, [g, now]); syncHud(this, now); },
        hintText() {
            return this.input.touch ? 'Chạm quái để khóa · Nút khiên: chạm dựng hộ thể, giữ để vận khí'
                : 'WASD đi · Giữ chuột đánh · Shift độn, hướng vào địch là lao tới · Q bay, bổ nhào · F hộ thể, giữ F vận khí · 1-5 chiêu · R đại chiêu';
        },

        /* ---------- trận thử: không đụng tới quái thật, đồ rơi, người khác, file lưu ---------- */
        livingFriends() { const more = sectOf(this.player).friends?.(this.player.dp); return more?.length ? [...B('livingFriends', this), ...more] : B('livingFriends', this); },
        livingFoes() { return trial ? (alive(trial.foe) ? [trial.foe] : []) : B('livingFoes', this); },
        opponentsOf(e) { return trial ? (e.side === 'foe' ? this.livingFriends().filter(q => q.side !== 'ally' || q.decoy) : e === this.player ? this.livingFoes() : []) : B('opponentsOf', this, [e]); },
        canFight() { return trial ? alive(this.player) : B('canFight', this); },
        bossNear(r) { return trial ? null : B('bossNear', this, r == null ? [] : [r]); },
        checkLoot() { if (!trial) B('checkLoot', this); },
        nearestTarget() { return trial ? null : B('nearestTarget', this); },
        interact() { if (!trial) B('interact', this); },
        relicData() {
            if (!trial) return B('relicData', this);
            const d = trial.ult, p = this.player, left = cdLeft(p, d);
            return { def: d, name: d.name, icon: d.icon, label: 'Đại chiêu', charges: null, cdLeft: left, cdTotal: p.cooldowns[asCdKey(d.id) + ':total'] || d.cooldown, usable: left <= 0 && p.qi >= p.qiMax * C.qi.ult, empty: false };
        },
        hudData() {
            if (!trial) return B('hudData', this);
            const p = this.player;
            return { passive: [], active: trial.kit.map((d, i) => ({ key: String(i + 1), def: d, name: d.name, icon: d.icon, label: d.element, rarity: 2, locked: false, qi: d.qi, cdLeft: cdLeft(p, d), cdTotal: p.cooldowns[asCdKey(d.id) + ':total'] || d.cooldown })) };
        },
        kill(e) {
            if (!trial || (e !== trial.foe && e !== this.player)) return B('kill', this, [e]);
            if (e.state === 'dead') return;
            ActionArena.kill.call(this, e);
            endSoon(this, e === trial.foe ? 'win' : 'lose');
        },
        checkEnd(now) { if (!trial) B('checkEnd', this, [now]); },
        syncFromScene() { if (trial) this.syncedHp = state.hp; B('syncFromScene', this); },
        afterStep(now, dt) {
            if (!trial) return B('afterStep', this, [now, dt]);
            const hp = state.hp;
            B('afterStep', this, [now, dt]);
            state.hp = this.syncedHp = hp;
        },
        statSig() { return trial ? this.sig : B('statSig', this); },
        resume() {
            if (!trial) return B('resume', this);
            this.wasPaused = false;
            this.now = Math.max(this.now, actionNow());
            this.last = actionNow();
            this.acc = 0;
        },
        enter(locId) { if (trial) stopTrial(this, true); arts = []; trails = []; return B('enter', this, [locId]); },
        close() { if (trial) stopTrial(this, true); arts = []; trails = []; return B('close', this); }
    };

    const asOpts = o => (Array.isArray(o.elements) && o.elements.length ? o.elements : [o.element]);

    /* ===========================================================
       Vẽ
    =========================================================== */
    const sprites = new Map();
    /* Hình pháp khí vẽ sẵn một lần, mỗi khung chỉ còn dán ảnh nên điện thoại vẫn nhẹ */
    function sprite(kind, color) {
        const key = kind + color;
        let c = sprites.get(key);
        if (c) return c;
        c = document.createElement('canvas');
        const g = c.getContext('2d');
        if (kind === 'sword') {
            c.width = 192; c.height = 60;
            g.translate(0, 30);
            g.shadowColor = color; g.shadowBlur = 16;
            g.fillStyle = color;
            g.beginPath(); g.moveTo(182, 0); g.lineTo(160, -8); g.lineTo(58, -8); g.lineTo(58, 8); g.lineTo(160, 8); g.closePath(); g.fill();
            g.shadowBlur = 0;
            const lg = g.createLinearGradient(0, -8, 0, 8);
            lg.addColorStop(0, '#fffdf2'); lg.addColorStop(0.48, '#fff4cf'); lg.addColorStop(0.52, color); lg.addColorStop(1, '#8a6a34');
            g.fillStyle = lg;
            g.beginPath(); g.moveTo(180, 0); g.lineTo(159, -6); g.lineTo(58, -6); g.lineTo(58, 6); g.lineTo(159, 6); g.closePath(); g.fill();
            g.fillStyle = '#7a4a1c'; g.fillRect(18, -4, 34, 8);
            g.fillStyle = '#f2cf7a'; g.fillRect(50, -13, 9, 26); g.fillRect(12, -6, 8, 12);
        } else {
            c.width = c.height = 96;
            const rg = g.createRadialGradient(48, 48, 2, 48, 48, 46);
            rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.22, '#ffffff'); rg.addColorStop(0.42, color); rg.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = rg; g.fillRect(0, 0, 96, 96);
        }
        sprites.set(key, c);
        return c;
    }

    function drawSword(g, x, y, ang, len, color) {
        const s = sprite('sword', color), h = len * s.height / s.width;
        g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(s, -len / 2, -h / 2, len, h); g.restore();
    }

    function drawOrb(g, x, y, r, color) { g.drawImage(sprite('orb', color), x - r, y - r, r * 2, r * 2); }

    /* Hình đòn đánh xa của từng phái, mũi quay về bên phải */
    const SHAPES = {
        palm(g, c) { g.fillStyle = c; actionRoundRect(g, 26, 26, 34, 44, 12); g.fill(); [28, 38, 49, 60].forEach((y, i) => { actionRoundRect(g, 52, y, [24, 32, 31, 23][i], 9, 4); g.fill(); }); actionRoundRect(g, 34, 16, 22, 11, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(44, 48, 9, 0, TAU); g.fill(); },
        fist(g, c) { g.strokeStyle = c; [34, 24, 14].forEach((r, i) => { g.lineWidth = 7 - i * 2; g.globalAlpha = 0.5 + i * 0.25; g.beginPath(); g.arc(44, 48, r, -1.1, 1.1); g.stroke(); }); g.globalAlpha = 1; },
        moon(g, c) { g.fillStyle = c; g.beginPath(); g.arc(40, 48, 36, -1.25, 1.25); g.quadraticCurveTo(64, 48, 40 + Math.cos(1.25) * 36, 48 - Math.sin(1.25) * 36); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; g.beginPath(); g.arc(40, 48, 35, -1.1, 1.1); g.stroke(); },
        talisman(g, c) { g.fillStyle = '#f6d873'; g.fillRect(16, 34, 64, 28); g.strokeStyle = '#a82a1c'; g.lineWidth = 3; g.strokeRect(19, 37, 58, 22); g.beginPath(); g.moveTo(28, 48); g.lineTo(68, 48); g.moveTo(38, 41); g.lineTo(38, 55); g.moveTo(52, 41); g.lineTo(60, 55); g.stroke(); g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(14, 32, 68, 32); },
        needle(g, c) { g.strokeStyle = c; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(10, 48); g.bezierCurveTo(26, 30, 40, 66, 60, 48); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(88, 48); g.lineTo(58, 38); g.lineTo(58, 58); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(68, 45, 2.5, 0, TAU); g.fill(); },
        claw(g, c) { g.strokeStyle = c; g.lineCap = 'round'; [-20, 0, 20].forEach((y, i) => { g.lineWidth = i === 1 ? 9 : 7; g.beginPath(); g.moveTo(16, 48 + y * 1.3); g.quadraticCurveTo(52, 38 + y, 82, 48 + y * 0.6); g.stroke(); }); },
        feather(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(90, 48); g.quadraticCurveTo(52, 24, 18, 44); g.lineTo(26, 48); g.lineTo(18, 53); g.quadraticCurveTo(52, 70, 90, 48); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(6, 48); g.lineTo(84, 48); g.stroke(); },
        flame(g, c) { const h = g.createLinearGradient(8, 0, 88, 0); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(0.5, c); h.addColorStop(1, '#ffffff'); g.fillStyle = h; g.beginPath(); g.moveTo(8, 48); g.quadraticCurveTo(44, 18, 74, 30); g.arc(72, 48, 18, -1.3, 1.3); g.quadraticCurveTo(44, 78, 8, 48); g.fill(); },
        pill(g, c) { g.fillStyle = c; g.beginPath(); g.arc(48, 48, 24, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(40, 38, 8, 0, TAU); g.fill(); g.strokeStyle = '#2a180c'; g.lineWidth = 3; g.beginPath(); g.arc(48, 48, 25, 0, TAU); g.stroke(); }
    };
    function drawArt(g, kind, x, y, ang, size, color) {
        if (kind === 'sword') return drawSword(g, x, y, ang, size * 1.45, color);
        if (!SHAPES[kind]) return drawOrb(g, x, y, size * 0.42, color);
        const key = kind + '@' + color;
        let c = sprites.get(key);
        if (!c) {
            c = document.createElement('canvas');
            c.width = c.height = 96;
            const q = c.getContext('2d');
            q.shadowColor = color; q.shadowBlur = 9;
            SHAPES[kind](q, color);
            sprites.set(key, c);
        }
        g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(c, -size / 2, -size / 2, size, size); g.restore();
    }

    function swordSpot(p, i, n, now) {
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * Math.min(0.42, 2.6 / Math.max(1, n));
        const r = 54 + Math.sin(now / 420 + i * 0.9) * 3;
        return { x: p.x + Math.cos(a) * r, y: p.y - 34 - liftOf(p) + Math.sin(a) * r, ang: a };
    }

    /* Kiếm ý: các thanh kiếm xòe như cánh quạt sau lưng, đếm được bằng mắt */
    function drawSwords(g, p, now) {
        const n = p.dp.swords;
        for (let i = 0; i < n; i++) { const s = swordSpot(p, i, n, now); drawSword(g, s.x, s.y, s.ang, 46, COLOR.Kim); }
    }

    function strokeTrail(g, pts, color, w) {
        if (pts.length < 2) return;
        g.strokeStyle = color;
        g.lineCap = 'round';
        for (let i = 1; i < pts.length; i++) {
            g.globalAlpha = i / pts.length * 0.6;
            g.lineWidth = w * i / pts.length;
            g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke();
        }
        g.globalAlpha = 1;
    }

    function pill(g, F, x, y, text, color, frac = null) {
        const size = Math.max(12, 13 / (F.scale || 1));
        g.font = `700 ${size}px ${FIELD_FONT}`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const w = g.measureText(text).width + 18, h = size + 9;
        actionRoundRect(g, x - w / 2, y - h / 2, w, h, 5);
        g.fillStyle = 'rgba(24,13,6,.88)'; g.fill();
        if (frac != null) { g.save(); g.clip(); g.fillStyle = color; g.globalAlpha = 0.45; g.fillRect(x - w / 2, y - h / 2, w * clamp(frac, 0, 1), h); g.restore(); }
        g.strokeStyle = color; g.lineWidth = 1.6; g.stroke();
        g.fillStyle = '#fff6df'; g.fillText(text, x, y + 0.5);
        g.textBaseline = 'alphabetic';
        return h;
    }

    function drawLock(g, F, e, now) {
        const p = F.player, r = e.r + 14, far = actionDist(p, e) > rangeOf(p) + 60;
        g.save();
        g.translate(e.x, e.y + e.r * 0.4);
        g.scale(1, 0.5);
        g.rotate(now / 900);
        g.strokeStyle = far ? 'rgba(200,190,170,.75)' : 'rgba(255,214,120,.95)';
        g.lineWidth = 4;
        for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, r, i * TAU / 4 + 0.25, i * TAU / 4 + 1.32); g.stroke(); }
        g.restore();
    }

    /* Vầng hộ thể: càng mỏng càng nhạt, gần vỡ thì rạn */
    function drawBubble(g, e, now, color) {
        const d = e.dp, k = d.ward / Math.max(1, d.wardMax);
        if (k <= 0) return;
        const h = (ActionFx.headHeight?.(e) ?? e.r * 3.6), rx = h * 0.42, ry = h * 0.56, cy = e.y - h * 0.46 - liftOf(e);
        const flash = now - d.hitAt < 140 ? 0.45 : 0, guard = now < (d.guardUntil || 0) ? 0.35 : 0;
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = color; g.fillStyle = color;
        g.globalAlpha = 0.05 + flash * 0.3 + guard * 0.4;
        g.beginPath(); g.ellipse(e.x, cy, rx, ry, 0, 0, TAU); g.fill();
        g.globalAlpha = 0.2 + 0.35 * k + flash + guard;
        g.lineWidth = 1.5 + k * 1.5;
        g.stroke();
        if (k < 0.45) {
            g.globalAlpha = 0.8;
            g.lineWidth = 1.4;
            for (let i = 0; i < 4; i++) {
                const a = e.id * 1.7 + i * 1.6, x0 = e.x + Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry;
                g.beginPath(); g.moveTo(x0, y0);
                g.lineTo(x0 - Math.cos(a + 0.5) * rx * 0.3, y0 - Math.sin(a + 0.5) * ry * 0.3);
                g.lineTo(x0 - Math.cos(a - 0.2) * rx * 0.55, y0 - Math.sin(a - 0.2) * ry * 0.5);
                g.stroke();
            }
        }
        g.restore();
    }

    function drawFoe(g, F, e, now) {
        const d = e.dp, top = F.barTop(e);
        const named = e.boss || (e.tier && e.tier !== 'Thường');
        if (d.wardMax && !e.idleWander) {
            drawBubble(g, e, now, COLOR[e.elements?.[0]] || '#bfe3f7');
        }
        let y = top - (named ? 32 : 24 + 13 / (F.scale || 1));
        if (d.cast) {
            const c = d.cast;
            if (!c.area) {
                g.save();
                g.beginPath(); g.ellipse(c.x, c.y, c.r, c.r * 0.85, 0, 0, TAU);
                g.fillStyle = COLOR[c.el]; g.globalAlpha = 0.16; g.fill();
                g.globalAlpha = 0.7; g.strokeStyle = 'rgba(24,13,6,.9)'; g.lineWidth = 6; g.stroke();
                g.globalAlpha = 1; g.strokeStyle = COLOR[c.el]; g.lineWidth = 3; g.setLineDash([14, 9]); g.lineDashOffset = -now / 25; g.stroke();
                g.restore();
            }
            g.save(); g.globalCompositeOperation = 'lighter';
            drawOrb(g, e.x, top - 4 - e.r * 0.2, 16 + 26 * (now - c.at) / C.cast.ms + Math.sin(now / 60) * 2, COLOR[c.el]);
            g.restore();
            y -= pill(g, F, e.x, y, `Tụ chiêu ${c.el} · ${counterOf(c.el)} phá`, COLOR[c.el], (now - c.at) / C.cast.ms) + 4;
        } else if (now < d.openUntil) y -= pill(g, F, e.x, y, 'LỘ SƠ HỞ', '#ffb347', (d.openUntil - now) / C.open.foeMs) + 4;
        const own = sectOf(F.player).foeTag?.(e, d, now);
        if (own) y -= pill(g, F, e.x, y, own.text, own.color, own.frac) + 4;
        if (d.mark) pill(g, F, e.x, y, `Ấn ${d.mark.el}${d.mark.n > 1 ? ` ×${d.mark.n}` : ''}`, COLOR[d.mark.el], (d.mark.until - now) / C.mark.ms);
    }

    function drawPlayer(g, F, p, now) {
        const d = p.dp;
        drawBubble(g, p, now, '#bfe3f7');
        if (d.van) {
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 10; i++) {
                const k = ((now / 900 + i / 10) % 1), a = i * 2.4 + now / 1400, r = (1 - k) * 90;
                g.globalAlpha = k * 0.9;
                drawOrb(g, p.x + Math.cos(a) * r, p.y - 30 + Math.sin(a) * r * 0.7, 5 + 3 * k, '#7fd8ff');
            }
            g.restore();
            pill(g, F, p.x, p.y + p.r + 16, 'Vận khí', '#7fd8ff', p.qi / p.qiMax);
        } else if (p.charge) {
            /* Ba nấc niệm chú dưới chân */
            const tier = chantTier(p, now), el = p.charge.def.element, t = (now - p.charge.start) / C.chant.stepMs, w = 26, y = p.y + p.r + 8;
            for (let i = 0; i < 3; i++) {
                const x = p.x + (i - 1) * (w + 4) - w / 2;
                g.fillStyle = 'rgba(24,13,6,.85)'; g.fillRect(x - 1, y - 1, w + 2, 9);
                g.fillStyle = COLOR[el] || '#ffe08a';
                g.fillRect(x, y, w * (i === 0 ? 1 : clamp(t - (i - 1), 0, 1)), 7);
            }
            pill(g, F, p.x, y + 22, `Niệm ${el} · bậc ${tier}`, COLOR[el] || '#ffe08a');
        } else {
            const q = sectOf(p).gauge?.(p, d, now);
            if (q) pill(g, F, p.x, p.y + p.r + 16, q.text, q.color, q.frac);
        }
        sectOf(p).over?.(g, F, p, d, now);
    }

    function drawWorld(F, g, now) {
        const p = F.player, lock = lockOf(F);
        if (!p?.dp) return;
        if (lock) drawLock(g, F, lock, now);
        for (const e of F.foes) if (alive(e) && e.dp && !e.structure && F.inView(e.x, e.y) && (!trial || e === trial.foe)) drawFoe(g, F, e, now);
        if (alive(p)) drawPlayer(g, F, p, now);
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const t of trails) {
            const on = t.who === p && (now < p.dp.dunUntil || (t.rush && p.dp.rush)) && t === trails[trails.length - 1];
            if (on) t.pts.push({ x: p.x, y: p.y - liftOf(p) });
            const k = 1 - (now - t.at) / 420, c = SECTS[t.kind]?.art?.color || COLOR[t.el];
            const end = t.pts[t.pts.length - 1];
            g.globalAlpha = Math.max(0, k);
            g.strokeStyle = c; g.lineCap = 'round';
            for (const [w, a] of [[26, 0.22], [11, 0.5], [4, 1]]) { g.lineWidth = w * k; g.globalAlpha = Math.max(0, k) * a; g.beginPath(); g.moveTo(t.x, t.y - 26); g.lineTo(end.x, end.y - 26); g.stroke(); }
            g.globalAlpha = 1;
            if (!on || t.rush) continue;
            if (t.kind === 'kiem') drawSword(g, p.x, p.y - 26 - liftOf(p), t.ang, 96, COLOR.Kim);
            else { drawOrb(g, p.x, p.y - 26 - liftOf(p), 44, c); drawOrb(g, p.x - Math.cos(t.ang) * 26, p.y - 26 - liftOf(p) - Math.sin(t.ang) * 26, 30, c); }
        }
        for (const a of arts) {
            if (now < a.at) continue;
            const c = a.art?.color || COLOR[a.element] || COLOR.Thủy;
            strokeTrail(g, a.pts, c, a.big ? 13 : 8);
        }
        g.restore();
        for (const a of arts) {
            if (now < a.at) continue;
            const c = a.art?.color || COLOR[a.element] || COLOR.Thủy;
            drawArt(g, a.art?.shape, a.x, a.y, a.ang, (a.follow && !a.big ? 30 : a.big ? 56 : 41) * (a.art?.size || 1), c);
        }
    }

    /* ===========================================================
       HUD: nhãn hệ trên ô chiêu, thanh hộ thể của boss, bảng trận thử
    =========================================================== */
    const hud = { root: null, at: 0, tags: [], saved: [] };
    const CSS = `
.dp-tag { position: absolute; right: -4px; bottom: -6px; z-index: 2; padding: 1px 6px; font: 700 12px/1.35 var(--f-body); color: #1f1008; background: var(--dp, #e3bf6a); border: 1.5px solid #1f1008; border-radius: 6px; pointer-events: none; white-space: nowrap; }
.dp-tag.sinh, .dp-tag.khac, .dp-tag.pha { color: #fff6df; background: #2f7a4a; }
.dp-tag.khac { background: #a8381f; }
.dp-tag.pha { background: #c8281a; box-shadow: 0 0 0 2px #ffe08a, 0 0 14px 4px rgba(255, 190, 80, .9); animation: dpPulse .45s infinite alternate; }
@keyframes dpPulse { to { transform: scale(1.16); } }
.dau-phap .ch-st { display: none; }
.dp-trial .ch-pas, .dp-trial .ch-hint { display: none !important; }
.dau-phap .ch-parry.on { border-color: #bfeaff; box-shadow: 0 0 0 2px var(--w950), 0 0 16px 4px rgba(127, 216, 255, .8); }
#dpTrial { position: fixed; z-index: 32; left: 50%; bottom: calc(176px * var(--k) + var(--sb)); transform: translateX(-50%); box-sizing: border-box; max-width: min(560px, calc(100vw - 24px)); padding: 7px 12px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 12px; font: 600 15px/1.35 var(--f-body); color: var(--tx); background: rgba(20, 11, 5, .86); border: 1px solid rgba(227, 191, 106, .6); border-radius: 6px; text-align: center; }
#dpTrial b { font: 700 16px/1.2 var(--f-head); color: var(--g300); }
#dpTrial span { flex: 1 1 200px; }
#dpTrial button, .dp-row button { width: auto; min-height: 44px; margin: 0; padding: 0 16px; font: 600 15px var(--f-body); }
#dpTrial.done { bottom: 50%; transform: translate(-50%, 50%); padding: 18px 22px; }
#dpTrial.done span { flex-basis: 100%; }
#dpTrial.done b { flex-basis: 100%; font-size: 24px; }
.touch #dpTrial:not(.done) { left: calc(166px * var(--c) + 50px + var(--sl)); right: calc(262px * var(--c) + var(--sr)); bottom: calc(8px + var(--sb)); width: auto; max-width: none; transform: none; padding: 4px 8px; font-size: 13px; gap: 4px 8px; }
.touch #dpTrial:not(.done) b { display: none; }
.touch #dpTrial:not(.done) span { flex-basis: 100px; }
@media (orientation: portrait) { .touch #dpTrial:not(.done) { left: 8px; right: 8px; bottom: calc(272px * var(--c) + var(--sb)); } }
.dp-row .on { border-color: #fff3c9; box-shadow: 0 0 0 2px rgba(255, 214, 120, .65); }
.dp-row p { margin: 0; font-size: 14px; }`;

    function putText(el, text) { if (el && el.textContent !== text) el.textContent = text; }

    function mountHud(on) {
        document.body.classList.toggle('dau-phap', on);
        const root = document.getElementById('combatHud');
        if (!root) return;
        hud.root = on ? root : null;
        hud.tags.forEach(t => t.remove());
        hud.tags = [];
        const names = { '.ch-dodge': 'Độn thuật', '.ch-parry': `${sectOf(ActionField.player).tapName || 'Hộ thể'}, giữ để ${sectOf(ActionField.player).holdName || 'vận khí'}` };
        for (const [sel, label] of Object.entries(names)) {
            const el = root.querySelector(sel);
            if (!el) continue;
            if (!el.dataset.dpOld) el.dataset.dpOld = el.getAttribute('aria-label') || '';
            el.setAttribute('aria-label', on ? label : el.dataset.dpOld);
            putText(el.querySelector('.ch-lb'), on ? label : el.dataset.dpOld);
            if (on) el.title = label; else { el.removeAttribute('title'); delete el.dataset.dpOld; el.classList.remove('on'); }
        }
        if (!on) return;
        hud.tags = [1, 2, 3, 4, 5].map(i => { const t = document.createElement('em'); t.className = 'dp-tag'; t.hidden = true; root.querySelector(`.ch-s${i}`).append(t); return t; });
        const btn = root.querySelector('.ch-parry');
        if (btn.__dp) return;
        /* Nút khiên: chạm và giữ là hai việc khác nhau nên tự nghe ngón tay; lúc tắt Đấu Pháp thì để nguyên cho CombatHud */
        btn.__dp = true;
        btn.addEventListener('pointerdown', ev => {
            if (!live || ev.button > 0) return;
            ev.preventDefault(); ev.stopPropagation();
            try { btn.setPointerCapture(ev.pointerId); } catch (err) { }
            live.F.input.touch = ev.pointerType !== 'mouse';
            btn.classList.add('down');
            holdDown(live.F);
        });
        const up = ev => { if (!live) return; ev.stopPropagation(); btn.classList.remove('down'); holdUp(live.F); };
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointercancel', up);
    }

    /* Mỗi ô ghi hệ của chiêu; khi hợp thời thì đổi thành Phá, Sinh, Khắc */
    function syncHud(F, now) {
        const root = document.getElementById('combatHud');
        if (!root) return;
        if (hud.root !== root || !hud.tags.length || hud.path !== F.player?.path) { hud.path = F.player?.path; mountHud(true); }
        const p = F.player, d = p?.dp, foe = lockOf(F), fd = foe?.dp;
        if (!d) return;
        root.querySelector('.ch-parry').classList.toggle('on', d.van);
        if (now - hud.at < 90 && now >= hud.at) return;
        hud.at = now;
        const cast = root.querySelector('.ch-dodge');
        cast.classList.toggle('poor', p.qi < p.qiMax * C.dun.qi);
        hud.tags.forEach((t, i) => {
            const el = slotDef(i)?.element;
            t.hidden = !el;
            if (!el) return;
            const mode = fd?.cast && KHAC[el] === fd.cast.el ? 'pha' : fd?.mark && SINH[fd.mark.el] === el ? 'sinh' : fd?.mark && KHAC[el] === fd.mark.el ? 'khac' : '';
            const cls = `dp-tag ${mode}`;
            if (t.className !== cls) t.className = cls;
            putText(t, mode === 'pha' ? 'Phá!' : mode === 'sinh' ? 'Sinh' : mode === 'khac' ? 'Khắc' : el);
            t.style.setProperty('--dp', COLOR[el]);
        });
        if (trial && !trial.over) putText(document.querySelector('#dpTrial span'), coach(F, p, foe, now));
    }

    /* Một dòng nhắc theo tình thế, chỉ có trong trận thử */
    function coach(F, p, foe, now) {
        const touch = F.input.touch, d = foe?.dp, slot = el => trial.kit.findIndex(k => k.element === el) + 1, at = el => (touch ? `chiêu ${el}` : `chiêu ${el} (phím ${slot(el)})`);
        if (d?.cast) { const c = counterOf(d.cast.el); return `Địch tụ chiêu ${d.cast.el}: tung ${at(c)} để phá, hoặc độn ra khỏi vòng`; }
        if (d?.air && !p.dp.air) return `Địch đang bay: ${touch ? 'chạm nút phi kiếm' : 'nhấn Q'} bay theo, hoặc đánh xa cho vỡ hộ thể`;
        if (p.dp.air && foe && !d.air && actionDist(p, foe) < C.air.diveMax) return `Đang ở trên cao: ${touch ? 'chạm nút phi kiếm' : 'nhấn Q'} để bổ nhào`;
        if (d && now < d.openUntil) return pathOf(p) === 'kiem' && p.dp.swords ? 'Địch lộ sơ hở: đánh thường để thả hết kiếm ý, rồi dồn chiêu' : 'Địch lộ sơ hở: dồn chiêu mạnh nhất';
        const own = sectOf(p).tip?.(F, p, p.dp, foe, now, touch);
        if (own) return own;
        if (p.qi < p.qiMax * 0.25) return `Sắp cạn linh lực: lùi ra rồi giữ ${touch ? 'nút khiên' : 'F'} để vận khí`;
        if (d?.mark) return `Ấn ${d.mark.el}: ${at(SINH[d.mark.el])} nổ lan, ${at(counterOf(d.mark.el))} ${d.wardMax ? 'phá hộ thể' : 'đánh đau hơn'}`;
        return sectOf(p).how(touch);
    }

    /* ===========================================================
       Trận thử
    =========================================================== */
    const FOES = {
        thuong: { label: 'Quái thường', name: 'Yêu Lang', kind: 'beast', tier: 'Thường', el: 'Mộc' },
        tinhanh: { label: 'Tinh anh', name: 'Thanh Lân Mãng', kind: 'beast', tier: 'Tinh anh', el: 'Mộc' },
        boss: { label: 'Boss', name: 'Xích Diệm Hổ Vương', kind: 'beast', tier: 'Boss', el: 'Hỏa' }
    };

    /* Chiêu mượn cho trận thử: đúng mẫu chiêu của game, lực ngang mốc cân bằng của cảnh giới người chơi. Không bỏ vào túi */
    function kitDef(id, kind) {
        const realm = state.realmIndex || 0, item = makeLinhBao(id, maxLinhBaoGradeForRealm(realm), 1, 1);
        item.affixes = [];
        item.uid = `dp_${id}`;
        const def = actionLbSkill(item, kind, realm) || actionLbSkill(item, 'active', realm);
        return { ...def, scale: actionGradeScale(realm), power: def.power / (def.falloff || 1), rarity: 2, uid: null };
    }

    function freeSpot(F, p, dist) {
        for (const a of [0, Math.PI, 0.6, -0.6, Math.PI - 0.6, Math.PI + 0.6, Math.PI / 2, -Math.PI / 2]) {
            const x = p.x + Math.cos(a) * dist, y = p.y + Math.sin(a) * dist * 0.8;
            if (!F.blocked(x, y, 34)) return { x, y };
        }
        return { x: p.x + 90, y: p.y };
    }

    function trialBlock() {
        const F = typeof ActionField !== 'undefined' ? ActionField : null;
        if (!F?.running || F.isPaused() || !F.player) return 'Hãy ra bản đồ trước rồi thử';
        if (F.deadAt || F.player.state === 'dead') return 'Đang trọng thương, chờ hồi lại đã';
        if (state.autoTrain) return 'Đang bế quan, hãy đứng dậy trước';
        if (state.activity || window._battleActive) return 'Đang bận việc khác, chưa thử được';
        if (typeof FieldEvents !== 'undefined' && FieldEvents.active) return 'Đang có sự kiện trên bản đồ, xong rồi hãy thử';
        if (typeof trialActive === 'function' && trialActive()) return 'Đang độ kiếp, chưa thử được';
        return '';
    }

    function startTrial(foeKey, path) {
        const F = ActionField, why = trial ? '' : trialBlock(), spec = FOES[foeKey];
        if (why) { showToast(why, 'warn'); return false; }
        if (!spec || !SECTS[path]) return false;
        if (trial) stopTrial(F);
        mount(F);
        F.disengageAll();
        F.cancelHold();
        const old = F.player;
        trial = { foeKey, path, spec, old, x: old.x, y: old.y, kit: SECTS[path].kit.slots.map(id => kitDef(id, 'active')), ult: kitDef(SECTS[path].kit.ult, 'ult'), startAt: F.now, over: null, taken: 0, breaks: 0, lost: 0 };
        trial.ult.qi = 0;
        const c = actionPlayerCombatant();
        c.path = path;
        c.dmgType = pathRole(path).dmg;
        /* Mặc bộ tranh của phái đang thử để thấy đúng người */
        c.viewLook = { ...c.viewLook, sprite: `${path}_${c.viewLook?.body === 'f' ? 'f' : 'm'}` };
        const p = actionPlayerEntity(c);
        Object.assign(p, { x: old.x, y: old.y, hp: p.maxHp, facing: 0 });
        F.player = F.ctx.player = p;
        initPlayer(p);
        const unit = buildEnemy({ name: spec.name, kind: spec.kind, tier: spec.tier, realmIndex: state.realmIndex || 0, realmStage: state.realmStage || 0, elements: [spec.el], rootRank: state.root?.rank || 0 });
        const e = actionFoeEntity(unit, lbBuildEnemyCombatant(unit));
        Object.assign(e, freeSpot(F, p, foeKey === 'boss' ? 320 : 270), { enemy: unit, idleWander: false, brain: actionNewBrain(), facing: Math.PI });
        initFoe(e);
        trial.foe = e;
        F.foes.push(e);
        F.projectiles = [];
        F.areas = [];
        arts = [];
        F.input.lock = e;
        F.input.queue = [];
        ActionSkills.reset(p);
        trialPanel();
        F.say(`Thử Đấu Pháp: ${spec.label}, ${SECTS[path].name}`);
        return true;
    }

    function endSoon(F, result) {
        if (!trial || trial.over) return;
        trial.over = result;
        trial.endAt = F.now + 1100;
        trial.secs = (F.now - trial.startAt) / 1000;
        F.input.attackHeld = false;
        if (result === 'win') F.player.invulnUntil = Infinity;
    }

    function trialStep(F, now) {
        if (state.location !== F.locId) { stopTrial(F, true); return; }
        if (trial.over && !trial.shown && now >= trial.endAt) { trial.shown = true; trialPanel(); }
    }

    /* Trả lại đúng nhân vật cũ, đúng chỗ cũ */
    function stopTrial(F, quiet = false) {
        const t = trial;
        if (!t) return;
        trial = null;
        F.foes = F.foes.filter(e => e !== t.foe);
        F.player = t.old;
        if (F.ctx) F.ctx.player = t.old;
        Object.assign(t.old, { x: t.x, y: t.y, px: t.x, py: t.y, vx: 0, vy: 0, dash: null });
        F.projectiles = [];
        F.areas = [];
        arts = [];
        trails = [];
        if (F.input) Object.assign(F.input, { lock: null, dpHold: null, attackHeld: false, queue: [] });
        sceneState.tx = sceneState.ty = null;
        F.syncPos();
        F.syncedHp = state.hp;
        F.camReady = false;
        ActionSkills.reset(t.old);
        document.getElementById('dpTrial')?.remove();
        document.body.classList.remove('dp-trial');
        if (!quiet) F.say('Đã thoát trận thử');
        setTimeout(refresh, 0);
    }

    function trialPanel() {
        let el = document.getElementById('dpTrial');
        if (!el) {
            el = document.createElement('div');
            el.id = 'dpTrial';
            el.setAttribute('role', 'status');
            el.addEventListener('click', ev => {
                const act = ev.target.closest('[data-dp]')?.dataset.dp;
                if (!act || !trial) return;
                if (act === 'quit') stopTrial(ActionField);
                else if (act === 'again') startTrial(trial.foeKey, trial.path);
                else startTrial(act, trial.path);
            });
            document.body.append(el);
        }
        const t = trial, done = !!t.shown;
        document.body.classList.add('dp-trial');
        el.classList.toggle('done', done);
        if (!done) { el.innerHTML = `<b>${SECTS[t.path].name} · ${t.spec.label}</b><span></span><button type="button" class="ui-btn" data-dp="quit">Thoát</button>`; return; }
        const next = { thuong: 'tinhanh', tinhanh: 'boss' }[t.foeKey];
        el.innerHTML = `<b>${t.over === 'win' ? 'Đắc thắng' : 'Bại trận'}</b><span>${SECTS[t.path].name} đấu ${t.spec.label.toLowerCase()}: ${t.secs.toFixed(1)} giây${t.foeKey === 'thuong' ? '' : ` · phá chiêu ${t.breaks} lần`}${t.path === 'phap' ? ` · đứt chú ${t.lost} lần` : ''}</span>
            <button type="button" class="ui-btn" data-dp="again">Đánh lại</button>${next && t.over === 'win' ? `<button type="button" class="ui-btn" data-dp="${next}">Thử ${FOES[next].label.toLowerCase()}</button>` : ''}<button type="button" class="ui-btn" data-dp="quit">Thoát</button>`;
    }

    /* ===========================================================
       Gắn, gỡ, công tắc
    =========================================================== */
    function mount(F) {
        if (live) return;
        live = { F, base: {}, own: {} };
        for (const name of Object.keys(HOOKS)) {
            live.base[name] = F[name];
            live.own[name] = Object.prototype.hasOwnProperty.call(F, name);
            F[name] = HOOKS[name];
        }
        liftFx(F.ctx);
        if (F.player) { F.cancelHold(); initPlayer(F.player); }
        mountHud(true);
    }

    function unmount() {
        if (!live || trial) return;
        const { F, base, own } = live;
        if (F.player?.charge) dropChant(F);
        if (F.player?.dp?.air) fly(F, F.player, false);
        for (const name of Object.keys(HOOKS)) {
            if (own[name]) F[name] = base[name];
            else delete F[name];
        }
        if (F.ctx?.fx.__dp) F.ctx.fx = F.ctx.fx.__dp;
        live = null;
        arts = [];
        trails = [];
        mountHud(false);
        F.foes?.forEach(e => { if (e.dp?.cast) endCast(F, e); delete e.dp; if (e.brain && e.brain.nextSkill === Infinity) e.brain.nextSkill = 0; });
        if (F.input) F.input.dpHold = null;
        if (F.running && F.player && F.player.state !== 'dead') { F.replacePlayer(F.buildPlayer()); F.player.stamina = F.player.staminaMax; }
    }

    /* Bật khi công tắc bật; trận thử thì luôn bật */
    function refresh() {
        const F = typeof ActionField !== 'undefined' ? ActionField : null;
        if (!F) return;
        const want = !!trial || (enabled && F.running && !!F.player && !!SECTS[state?.daoPath]);
        if (want && !live) mount(F);
        else if (!want && live) unmount();
    }

    function setWatch() {
        if (enabled && !watch) watch = setInterval(refresh, 700);
        if (!enabled && watch) { clearInterval(watch); watch = null; }
    }

    function setEnabled(on) {
        enabled = !!on;
        try { if (enabled) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (err) { }
        setWatch();
        refresh();
    }

    /* Mục trong cửa sổ Hệ thống */
    function buildRow() {
        const row = document.getElementById('dauPhapRow');
        if (!row) return;
        if (!document.getElementById('dauPhapCss')) { const st = document.createElement('style'); st.id = 'dauPhapCss'; st.textContent = CSS; document.head.append(st); }
        let path = null;
        const render = () => {
            path = path || (SECTS[state?.daoPath] ? state.daoPath : 'kiem');
            row.innerHTML = `<b>Đấu Pháp (bản thử)</b>
                <label><input type="checkbox" ${enabled ? 'checked' : ''}> Dùng Đấu Pháp khi đi săn</label>
                <div>${Object.keys(SECTS).map(k => `<button type="button" class="filter-chip ${k === path ? 'active' : ''}" data-path="${k}" aria-pressed="${k === path}">${SECTS[k].name}</button>`).join('')}</div>
                <div>${Object.entries(FOES).map(([k, f]) => `<button type="button" class="ui-btn" data-foe="${k}">Thử: ${f.label}</button>`).join('')}</div>
                <p>${SECTS[path].about}</p>
                <p>Trận thử diễn ra ngay chỗ đang đứng, hệ nào cũng thử được, không có thưởng và không đổi file lưu.</p>`;
        };
        row.classList.add('dp-row');
        row.addEventListener('change', ev => setEnabled(ev.target.checked));
        row.addEventListener('click', ev => {
            const k = ev.target.closest('[data-path]')?.dataset.path, foe = ev.target.closest('[data-foe]')?.dataset.foe;
            if (k) { path = k; render(); }
            if (foe && startTrial(foe, path) && typeof closeGameWindow === 'function') closeGameWindow('system');
        });
        /* Mở cửa sổ Hệ thống thì chọn sẵn hệ của nhân vật (lúc dựng bảng file lưu chưa tải xong) */
        const win = row.closest('.ink-win');
        if (win) new MutationObserver(() => { if (win.classList.contains('open') && !win.__dpOpen) { path = null; render(); } win.__dpOpen = win.classList.contains('open'); }).observe(win, { attributeFilter: ['class'] });
        render();
    }

    if (typeof document !== 'undefined' && typeof window !== 'undefined') { buildRow(); setWatch(); }

    /* Đồ nghề cho dauphap_phai.js */
    const grade = p => p.atk * (typeof actionGradeScale === 'function' ? actionGradeScale(p.realmIndex || 0) : 1);
    const api = {
        C, EL, COLOR, SINH, KHAC, TAU, clamp, alive, airOf, liftOf, note, pay, fly, rush, dive, slash, throwArt, lockOf, acquire, drainWard, contact, stopVan, dropChant, drawArt, drawOrb, drawSword, pill, trails: () => trails,
        /* Đòn riêng của phái: power tính theo công nhân giai pháp bảo, không đặt ấn, không nối phản ứng */
        blow(F, t, power, o = {}) { return F.dealDamage(F.player, t, grade(F.player) * power, { flat: true, dpReact: true, element: sectOf(F.player).element || F.player.elements?.[0], ...o }); },
        blast(F, x, y, r, power, o = {}) {
            F.ctx.fx.spawn?.('explosion', x, y, { element: o.element || sectOf(F.player).element || F.player.elements?.[0], radius: r, shake: o.shake ?? 4 });
            const got = F.livingFoes().filter(t => actionBodyHit(t, x, y, r));
            got.forEach(t => api.blow(F, t, power, { aoe: true, ...o }));
            return got;
        },
        ward(F, share) { const d = F.player.dp; if (F.now < d.openUntil) return; d.ward = Math.min(d.wardMax, d.ward + d.wardMax * share); d.down = false; },
        push(e, ang, dist, s = 0.18) { AS_RT.pushes.push({ e, vx: Math.cos(ang) * dist / s, vy: Math.sin(ang) * dist / s, t: s }); }
    };

    return {
        config: C, api, setEnabled, startTrial, stopTrial: () => stopTrial(ActionField), hooks: Object.keys(HOOKS),
        get enabled() { return enabled; }, get mounted() { return !!live; }, get trial() { return trial; }, get arts() { return arts; }
    };
})();

if (typeof window !== 'undefined') Object.assign(window, { DauPhap, DAU_PHAP });

/* ===========================================================
   GIÁP TRÊN THANH MÁU — chỉ là phần hiển thị, dùng cho cả hai lối đánh: hộ thể và hộ thuẫn vẽ nối ngay trên thanh máu
   của người chơi (góc trái), của quái trên đầu và của thanh boss. Nối từ ngoài vào nên không sửa hud.js, fx.js, combathud.js
=========================================================== */
(() => {
    if (typeof document === 'undefined') return;
    const ARMOR = '#ffd97a';
    const armorOf = e => Math.max(0, e?.shield || 0) + Math.max(0, e?.dp?.ward || 0);
    const fmt = n => (typeof actionFmt === 'function' ? actionFmt(n) : String(Math.round(n)));
    const st = document.createElement('style');
    st.textContent = `
.ch-boss .ui-bar > em.giap { place-items: center end; padding-right: 8px; font-size: 12px; color: #fff; }
.phone .ch-boss .ui-bar > em.giap { font-size: 11px; padding-right: 5px; }
.phone .ch-boss .ui-bar.has-giap > span { place-items: center start; padding-left: 7px; }`;
    document.head.append(st);

    /* Thanh góc trái: hud.js đã biết vẽ hộ thuẫn, chỉ cần báo thêm phần hộ thể */
    if (typeof hudVitals === 'function') {
        const base = hudVitals;
        window.hudVitals = function () {
            const v = base();
            const p = (typeof ActionArena !== 'undefined' && ActionArena.running && ActionArena.player) || (typeof ActionField !== 'undefined' && ActionField.running && ActionField.player) || null;
            if (p?.dp?.ward > 0) v.shield += p.dp.ward;
            return v;
        };
    }

    /* Thanh boss */
    if (typeof CombatHud !== 'undefined') {
        const sync = CombatHud.sync;
        let strip = null, label = null, sig = '';
        CombatHud.sync = function (A, now) {
            sync.call(this, A, now);
            const bar = document.querySelector('#combatHud .ch-boss > .ui-bar');
            if (!bar) return;
            if (!strip || strip.parentNode !== bar) {
                strip = document.createElement('s');
                label = document.createElement('em');
                label.className = 'giap';
                bar.append(strip, label);
                sig = '';
            }
            const b = typeof A.focusFoe === 'function' ? A.focusFoe() : A.pvp ? A.foes[0] : A.foes.find(f => f.boss && f.state !== 'dead') || A.foes.find(f => f.boss);
            const a = b && b.state !== 'dead' ? armorOf(b) : 0, max = Math.max(1, b?.maxHp || 1), w = Math.min(1, a / max), x = Math.max(0, Math.min(1 - w, (b?.hp || 0) / max));
            const next = `${(x * 100).toFixed(1)}|${(w * 100).toFixed(1)}|${a >= 1 ? `Giáp ${fmt(a)}` : ''}`;
            if (next === sig) return;
            sig = next;
            strip.style.left = `${(x * 100).toFixed(1)}%`;
            strip.style.width = `${(w * 100).toFixed(1)}%`;
            label.textContent = next.split('|')[2];
            bar.classList.toggle('has-giap', a >= 1);
        };
    }

    /* Thanh nhỏ trên đầu quái: bắt đúng chỗ fx.js vừa vẽ thanh máu rồi đè phần giáp lên */
    if (typeof ActionFx !== 'undefined') {
        const draw = ActionFx.drawEntity;
        ActionFx.drawEntity = function (g, e, now) {
            const a = e && e.state !== 'dead' && (e.side !== 'player' || e.showBar) ? armorOf(e) : 0;
            if (a < 1) return draw.apply(this, arguments);
            const boss = !!(e.boss || e.isBoss || e.bossId || e.tier === 'Boss'), scale = Math.max(0.75, Math.min(2.4, (e.r || 16) / 16)) * (boss ? 1.15 : 1), w = (boss ? 64 : 42) * Math.min(1.4, scale);
            const own = Object.prototype.hasOwnProperty.call(g, 'fillRect'), fill = g.fillRect;
            let at = null;
            g.fillRect = function (x, y, ww, hh) { if (!at && Math.abs(ww - w - 2) < 0.01 && hh <= 7) at = { x: x + 1, y: y + 1, h: hh - 2 }; return fill.apply(this, arguments); };
            try { draw.apply(this, arguments); } finally { if (own) g.fillRect = fill; else delete g.fillRect; }
            if (!at) return;
            const max = Math.max(1, e.maxHp || 1), k = Math.min(1, a / max), x = at.x + w * Math.max(0, Math.min(1 - k, e.hp / max));
            g.fillStyle = 'rgba(30,16,6,.9)'; g.fillRect(x - 1, at.y - 1, w * k + 2, at.h + 2);
            g.fillStyle = ARMOR; g.fillRect(x, at.y, w * k, at.h);
            g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, at.y, w * k, 1);
        };
    }
})();
