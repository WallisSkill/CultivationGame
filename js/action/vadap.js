/* ===========================================================
   VA ĐẬP — không ai kẹt trong vật, và văng trúng vật cứng thì đau thêm.
   Phần đi lại:
   - travel(A, e, dx, dy): dời một người theo bước nhỏ, tới mép vật thì dừng hoặc trượt theo mép, không nhảy qua vách mỏng.
     Mọi đường dời chỗ (đi, né, lướt, hất, hút, chen nhau) đều qua đây.
   - free(A, e, at): chỗ trống gần nhất nối được với lối đi. put(A, e, at): đặt người vào đó (đáp đất, dịch thân).
   - settle(A): cuối mỗi bước, ai lỡ nằm trong vật (vật mới mọc lên, chỗ tới bị chắn) thì được đặt ra ngoài;
     hình vẽ trượt dần về chỗ mới nên máy quay không giật.
   Phần va đập: strike() gọi sau mỗi bước bị hất. Lực = quãng hất × độ thẳng góc với mặt vật; sát thương theo đòn gây hất.
   Tắt khi đang độ kiếp và khi PvP trực tiếp (hai máy tự giữ máu của mình nên không khớp được).
   A là sàn đang chạy: ActionField (bản đồ) hoặc ActionArena (sân boss, chỉ có mép sân).
=========================================================== */
const VA_DAP = {
    step: 7,                                /* bước quét, nhỏ hơn nửa thân người mỏng nhất */
    net: { r: 620, cell: 26, cells: 90, easeMs: 200, easeMax: 280 },
    min: 22, full: 130,                     /* lực tối thiểu mới tính là va, lực đủ mạnh nhất */
    lo: 0.25, hi: 0.6,                      /* phần sát thương của đòn gây hất cộng thêm */
    cos: 0.45,                              /* sượt qua mép thì không tính */
    gapMs: { 'Thường': 650, 'Tinh anh': 1500, 'Thống lĩnh': 2200, Boss: 4000 },
    stopMs: { 'Thường': 300, 'Tinh anh': 200, 'Thống lĩnh': 140 },
    cap: { 'Thường': 0.2, 'Tinh anh': 0.1, 'Thống lĩnh': 0.06, Boss: 0.01 },
    boss: 0.4, ram: 1.4, body: 0.55,
    me: { mul: 0.35, cap: 0.03 },           /* người chơi và đồng đội: nhẹ, không bao giờ chết vì va */
    crash: { 'Thường': 0.03, 'Tinh anh': 0.02, 'Thống lĩnh': 0.012, Boss: 0.006, stopMs: 420 },
    shock: { r: 105, share: 0.25, gapMs: 1200 },
    mat: { stone: 1, crystal: 1.1, wood: 0.9, tree: 0.8, rune: 0.85 }
};

const VaDap = (() => {
    const C = VA_DAP, TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const inArena = A => A === ActionArena;
    const tierOf = e => (asIsBoss(e) || e.worldBoss ? 'Boss' : C.gapMs[e.tier] ? e.tier : 'Thường');
    const alive = e => !!e && e.state !== 'dead' && e.hp > 0;
    const low = () => (typeof GameQuality !== 'undefined' ? { thap: 0, vua: 1, cao: 2 }[GameQuality.level()] ?? 2 : 2);
    const api = { off: false, dem: { lan: 0, dmg: 0, day: 0 } };

    /* ===========================================================
       Đi lại
    =========================================================== */
    /* Đang ở trên cao: vượt được đá, cây, nhà; kết giới, cửa giam, tường thành và biển thì không */
    const roofed = () => !!(sceneState.room || OpenWorld.pocket || currentLocation()?.type === 'dungeon');
    function aloft(A, e) {
        return (!!e.dp?.air && !roofed()) || (e === A.player && !!e.flying && !inArena(A) && OpenWorld.highAir(e.x, e.y));
    }

    function solid(A, e, x, y) {
        if (!A.blocked) return false;
        return aloft(A, e) ? A.hardWall(x, y, e.r, true) : A.blocked(x, y, e.r);
    }

    function limits(A, e) {
        const x0 = (A.minX || 0) + e.r + ACTION_EDGE, y0 = (A.minY || 0) + e.r + A.top;
        return { x0, y0, x1: Math.max(x0, (A.maxX || A.W) - e.r - ACTION_EDGE), y1: Math.max(y0, (A.maxY || A.H) - e.r - ACTION_EDGE) };
    }

    /* Hướng mặt vật tại chỗ chạm: cộng các hướng quanh đó còn trống */
    function normalAt(A, e, x, y) {
        let nx = 0, ny = 0;
        for (let i = 0; i < 12; i++) {
            const a = i / 12 * TAU, cx = Math.cos(a), cy = Math.sin(a);
            if (!solid(A, e, x + cx * 11, y + cy * 11)) { nx += cx; ny += cy; }
        }
        const d = Math.hypot(nx, ny);
        return d > 0.01 ? { x: nx / d, y: ny / d } : null;
    }

    const TURNS = [0.35, 0.7, 1.05];
    /* Dời e một quãng. slip: trượt vòng theo mép (lướt, bị hất); không thì trượt theo từng trục như đi bộ.
       Trả { hit } khi trượt vòng mà có chạm: cos là độ thẳng góc, left là phần đường chưa đi hết, edge là mép sân */
    function travel(A, e, dx, dy, slip = false) {
        const L = limits(A, e), want = Math.hypot(dx, dy);
        let x = e.x, y = e.y, hit = null;
        if (!(want > 0.001) || solid(A, e, x, y)) {
            /* Đang nằm trong vật: đứng yên, cuối bước settle sẽ đặt ra ngoài */
            if (!A.blocked) { e.x = clamp(x, L.x0, L.x1); e.y = clamp(y, L.y0, L.y1); }
            return { hit: null };
        }
        const n = Math.max(1, Math.ceil(want / C.step)), sx = dx / n, sy = dy / n, ux = dx / want, uy = dy / want;
        let side = 1;
        for (let i = 0; i < n; i++) {
            const X = clamp(x + sx, L.x0, L.x1), Y = clamp(y + sy, L.y0, L.y1);
            const ex = Math.abs(X - x - sx) > 0.01, ey = Math.abs(Y - y - sy) > 0.01;
            const stop = solid(A, e, X, Y);
            if (slip && (stop || ex || ey) && !hit) {
                const nor = stop ? normalAt(A, e, x, y) : { x: ex ? -Math.sign(sx) : 0, y: ey ? -Math.sign(sy) : 0 };
                const cos = nor ? clamp(-(ux * nor.x + uy * nor.y) / Math.max(1, Math.hypot(nor.x, nor.y)), 0, 1) : 1;
                hit = { x: X + ux * e.r * 0.6, y: Y + uy * e.r * 0.6, at: { x, y }, ux, uy, cos, left: 1 - i / n, edge: !stop, ang: Math.atan2(uy, ux) };
            }
            if (!stop) { x = X; y = Y; continue; }
            if (!slip) {
                if (!solid(A, e, X, y)) x = X;
                else if (!solid(A, e, x, Y)) y = Y;
                else break;
                continue;
            }
            let went = false;
            for (const t of TURNS) {
                for (const s of [side, -side]) {
                    const c = Math.cos(t), k = Math.sin(t) * s, qx = clamp(x + (sx * c - sy * k) * c, L.x0, L.x1), qy = clamp(y + (sy * c + sx * k) * c, L.y0, L.y1);
                    if (solid(A, e, qx, qy)) continue;
                    x = qx; y = qy; side = s; went = true;
                    break;
                }
                if (went) break;
            }
            if (!went) break;
        }
        e.x = x;
        e.y = y;
        return { hit };
    }

    /* Đi thẳng từ a tới b có vướng gì không */
    function clear(A, e, a, b) {
        const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 14);
        for (let i = 1; i < n; i++) if (solid(A, e, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
        return true;
    }

    /* Chỗ này nối được với lối đi: ô tới được từ cửa vào, hoặc loang ra đủ rộng */
    function roomy(A, e, x, y) {
        if (sceneState.room) return true;
        if (!OpenWorld.pocket && !OpenWorld.outside(x, y)) { const cells = OpenWorld.openCells(); if (cells.n >= 50 && cells.at(x, y)) return true; }
        const G = C.net.cell, seen = new Set([0]), q = [[0, 0]];
        for (let k = 0; k < q.length && q.length < C.net.cells; k++) {
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const i = q[k][0] + a, j = q[k][1] + b, id = i * 1000 + j;
                if (seen.has(id)) continue;
                seen.add(id);
                if (!A.blocked(x + i * G, y + j * G, e.r)) q.push([i, j]);
            }
        }
        return q.length >= C.net.cells;
    }

    /* Không được đặt ai qua cửa giam hay sang bên kia tường thành */
    function allowed(e, from, x, y) {
        if (OpenWorld.pocket || sceneState.room) return true;
        /* Quái ngoài kia vẫn ở ngoài; người của ta và quái trong mỏ thì không ai ra được */
        if (OpenWorld.outside(x, y) && tienNoHeld() === state.location && (e.side !== 'foe' || (from && !OpenWorld.outside(from.x, from.y)))) return false;
        const w = typeof FieldEvents !== 'undefined' && FieldEvents.active?.wall;
        return !(w && from && (from.y - w.y) * (y - w.y) < 0);
    }

    /* Chỗ trống tốt nhất quanh at. from: chỗ đứng hợp lệ gần đây, ưu tiên về đúng phía đó.
       origin: người thi triển (dịch thân, quăng người), chỉ dùng để xét cửa giam và tường thành */
    function free(A, e, at, from = null, origin = null) {
        const L = limits(A, e);
        if (!A.blocked) return { x: clamp(at.x, L.x0, L.x1), y: clamp(at.y, L.y0, L.y1) };
        const known = new Map();
        let best = null;
        for (let i = 0; i < 1700; i++) {
            const d = 15 * Math.sqrt(i), a = i * 2.39996;
            if (d > C.net.r || (best && d > best.score)) break;
            const x = at.x + Math.cos(a) * d, y = at.y + Math.sin(a) * d;
            if (x < L.x0 || y < L.y0 || x > L.x1 || y > L.y1 || solid(A, e, x, y) || !allowed(e, from || origin || at, x, y)) continue;
            const key = Math.floor(x / 40) * 65536 + Math.floor(y / 40);
            let ok = known.get(key);
            if (ok == null) known.set(key, ok = roomy(A, e, x, y));
            if (!ok) continue;
            const score = d + (from ? Math.hypot(x - from.x, y - from.y) * 0.3 + (clear(A, e, from, { x, y }) ? 0 : 90) : 0);
            if (!best || score < best.score) best = { x, y, score };
        }
        return best && { x: best.x, y: best.y };
    }

    /* Đặt e vào chỗ trống gần at. Hình vẽ trượt dần tới đó */
    function put(A, e, at, o = {}) {
        const x0 = e.x, y0 = e.y;
        const fits = !solid(A, e, at.x, at.y) && allowed(e, o.from || null, at.x, at.y);
        const to = fits ? at : free(A, e, at, o.from);
        if (!to) return false;
        const d = Math.hypot(to.x - x0, to.y - y0);
        e.x = e.px = to.x;
        e.y = e.py = to.y;
        e.nav = null;
        if (!o.snap && d > 3 && d < C.net.easeMax) e.vdEase = { x: x0 - to.x, y: y0 - to.y, at: A.now };
        if (e.marker) { e.marker.x = to.x; e.marker.y = to.y; }
        if (e === A.player) A.syncPos?.();
        return true;
    }

    /* Phần lệch của hình vẽ sau khi được đặt ra ngoài, tắt dần */
    function ease(e, now) {
        const q = e.vdEase, k = 1 - (now - q.at) / C.net.easeMs;
        if (!(k > 0) || k > 1.5) { e.vdEase = null; return; }
        const s = Math.min(1, k) ** 2 * (3 - 2 * Math.min(1, k));
        e.x += q.x * s;
        e.y += q.y * s;
    }

    /* Ai không cần xét: đang diễn, đang bay theo, công trình, người ngồi thiền đúng chỗ ngồi */
    function exempt(A, e) {
        if (!alive(e) || e.remote || e.kiep || e.structure || e.decoy || e.ttHide || e.ttShrink < 1) return true;
        if (e !== A.player) return !!e.flying;
        return !!(state.autoTrain || state.activity || trialActive());
    }

    function settle(A) {
        const tick = A.vdTick = (A.vdTick || 0) + 1;
        for (const e of [A.player, ...A.allies, ...A.foes]) {
            if (!e || exempt(A, e)) continue;
            /* Quái đang rong chơi đi bằng travel nên không tự vào vật được: chỉ xem lại thưa thưa */
            if (e.idleWander && e.vdOk?.loc === A.locId && (tick + e.id) % 12) continue;
            if (!A.blocked) {
                const L = limits(A, e);
                e.x = clamp(e.x, L.x0, L.x1);
                e.y = clamp(e.y, L.y0, L.y1);
                continue;
            }
            if (!solid(A, e, e.x, e.y) && allowed(e, null, e.x, e.y)) {
                const q = e.vdOk = e.vdOk || {};
                q.x = e.x; q.y = e.y; q.loc = A.locId; q.room = sceneState.room;
                e.vdFail = 0;
                continue;
            }
            if (e.vdFail && tick < e.vdFail) continue;
            const q = e.vdOk, from = q && q.loc === A.locId && q.room === sceneState.room && Math.hypot(q.x - e.x, q.y - e.y) < 900 && !solid(A, e, q.x, q.y) && allowed(e, null, q.x, q.y) ? { x: q.x, y: q.y } : null;
            e.vx = e.vy = 0;
            e.dash = null;
            api.dem.day++;
            if (put(A, e, { x: e.x, y: e.y }, { from }) || (from && put(A, e, from))) continue;
            /* Quanh đó đặc kín: người chơi về ô đi được gần nhất, kẻ khác đợi lát nữa thử lại */
            if (!OpenWorld.pocket && !sceneState.room) {
                const near = OpenWorld.openCells().near(e.x, e.y, (x, y) => !A.blocked(x, y, e.r));
                if (near && put(A, e, near, { snap: true })) { if (e === A.player) A.camReady = false; continue; }
            }
            e.vdFail = tick + 60;
        }
    }

    /* ===========================================================
       Chạm vào cái gì
    =========================================================== */
    const TREE = /pine|bamboo|plum|willow|tree|fern|shrub|lotus|herb|bloom|biglily/, CRYSTAL = /crystal|jade|ice|shard|orb|star|frag|spire|peak_void|egg/;
    const WOOD = /house|hall|pagoda|pavilion|stall|fence|cart|boat|paifang|table|log|banner|phu_|well|barrel|board|stump|wheel|wreck|door/;

    /* Vật rải ngẫu nhiên không ghi loại: hỏi đúng hàm chọn hình của field.js */
    const kindOf = d => d.kind || fieldDecorKind(d.k, d.wild, sceneryBiome(state.location));
    function matOf(d) {
        const kind = kindOf(d);
        return TREE.test(kind) ? 'tree' : CRYSTAL.test(kind) ? 'crystal' : WOOD.test(kind) ? 'wood' : 'stone';
    }

    /* Vật vẽ được gần chỗ chạm nhất. Khối chặn vô hình của nhà, cổng thì tìm chính tòa nhà đó */
    function decorAt(x, y, r) {
        let near = null, nd = r + 16, big = null, bd = Infinity;
        const look = d => {
            if (Math.abs(d.x - x) > 420 || Math.abs(d.y - y) > 420) return;
            const q = d.r ? Math.hypot(d.x - x, d.y - y) - d.r : Infinity;
            if (q < nd) { nd = q; near = d; }
            if (d.kind !== 'block' && d.w > 90 && Math.abs(d.x - x) < d.w * 0.62 && y > d.y - d.w * 0.5 && y < d.y + (d.foot || 0) + 60) { const s = Math.hypot(d.x - x, d.y - y) / d.w; if (s < bd) { bd = s; big = d; } }
        };
        (sceneState.decor || []).forEach(look);
        if (owOn() && !OpenWorld.pocket) OpenWild.chunks.forEach(K => K.items.forEach(look));
        return near && near.kind !== 'block' ? near : big || near;
    }

    /* { mat, d }: chất liệu và vật; mat null là nước, vực, mép bản đồ: dừng lại thôi, không có gì để đập vào */
    function what(A, e, hit) {
        if (inArena(A)) return { mat: 'rune' };
        const x = hit.x, y = hit.y, r = e.r;
        if (sceneState.room) return { mat: 'wood' };
        if (typeof FieldEvents !== 'undefined' && FieldEvents.wallHit(x, y, r)) return { mat: 'stone' };
        if (OpenWorld.pocket) return { mat: 'stone' };
        const out = OpenWorld.outside(x, y);
        if (out && owOn()) {
            if (OpenWorld.barrier(x, y, r) || tienNoWall(x, y)) return { mat: 'rune' };
            const [X, Y] = OpenWorld.world(x, y);
            if (OpenWorld.land().solid(X, Y, r)) return { mat: null, wet: true };
        } else if (hit.edge || out) return { mat: null };
        const d = decorAt(x, y, r);
        if (d) return { mat: matOf(d), d: d.kind === 'block' ? null : d };
        const T = terrainActive();
        if (T && !T.dungeon && T.ravines.some(L => Math.hypot(x - L.x, y - L.y) < L.len + 40 && terrainLineNear(L, x, y).d < TERRAIN_RAVINE_W / 2 + r)) return { mat: null };
        return { mat: 'stone' };
    }

    /* ===========================================================
       Va đập
    =========================================================== */
    const quiet = A => api.off || !!trialActive() || (A.foes || []).some(f => f.remote);
    const fixed = e => !e || e.structure || e.remote || e.kiep || e.noKnock || e.decoy;

    /* Hất e đi một quãng. dealt: sát thương của đòn gây hất; ram: bị húc bởi một cú lướt */
    function shove(A, e, ang, dist, o = {}) {
        if (!alive(e) || fixed(e) || !(dist > 0)) return;
        const t = o.t || 0.12;
        AS_RT.pushes.push({ e, vx: Math.cos(ang) * dist / t, vy: Math.sin(ang) * dist / t, t, vd: { by: o.by || null, dealt: o.dealt || 0, dist, t, ram: !!o.ram } });
    }

    /* Cú lướt húc trúng người: đẩy họ đi tiếp theo hướng lướt */
    function ram(A, by, e, ang, dealt = 0, dist = 74) {
        if (quiet(A) || !alive(e) || asIsBoss(e) || aloft(A, by) !== aloft(A, e)) return;
        shove(A, e, ang, dist * (e.tier === 'Thống lĩnh' ? 0.6 : 1), { by, dealt, ram: true });
    }

    const ratio = force => C.lo + (C.hi - C.lo) * clamp((force - C.min) / (C.full - C.min), 0, 1);

    /* Trừ máu vì va. Người chơi và đồng đội mất rất ít và luôn còn ít nhất 1 */
    function hurt(A, e, amount, by) {
        if (!alive(e) || !(amount >= 1)) return 0;
        const now = A.now;
        if (e.side !== 'foe') {
            if (now < e.invulnUntil || now < e.dodgeUntil) return 0;
            amount = Math.min(amount * C.me.mul, e.maxHp * C.me.cap, e.hp - 1);
            return amount >= 1 ? A.applyRaw(e, amount, 'vadap') : 0;
        }
        const got = A.applyRaw(e, Math.min(amount, e.maxHp * C.cap[tierOf(e)]), 'vadap');
        api.dem.lan++;
        api.dem.dmg += got;
        if (by === A.player && e.idleWander && e.state !== 'dead') e.hitAt = now;
        return got;
    }

    function reel(A, e, ms) {
        if (!alive(e) || e.side !== 'foe' || asIsBoss(e) || !(ms > 0) || e.dp?.cast) return;
        A.stagger(e, ms);
    }

    /* Đã nghỉ đủ từ lần va trước chưa */
    function ready(A, e, gap = C.gapMs[tierOf(e)]) {
        if (A.now < (e.vdNext || 0)) return false;
        e.vdNext = A.now + gap;
        return true;
    }

    /* Gọi sau mỗi bước bị hất. Trả true là cú hất dừng ở đây */
    function strike(A, m, r) {
        const v = m.vd, e = m.e, dirx = m.vx, diry = m.vy, sp = Math.hypot(dirx, diry) || 1;
        if (quiet(A)) return !!r.hit && r.hit.cos > 0.8;
        /* Đâm vào người khác cùng phe */
        const mates = e.side === 'foe' ? A.foes : [A.player, ...A.allies];
        if (!v.seen) v.seen = new Set(mates.filter(q => q !== e && Math.hypot(q.x - e.x, q.y - e.y) < q.r + e.r + 2).map(q => q.id));
        if (v.dist >= C.min && e.side === 'foe') {
            for (const q of mates) {
                if (q === e || !alive(q) || q.idleWander && !q.marker || fixed(q) || v.seen.has(q.id) || aloft(A, q) !== aloft(A, e)) continue;
                const dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy) || 1;
                if (d > (q.r + e.r) * 0.95 || (dx * dirx + dy * diry) / d / sp < 0.5) continue;
                v.seen.add(q.id);
                clashBodies(A, e, q, v, Math.atan2(diry, dirx), m.t / v.t);
                return true;
            }
        }
        if (!r.hit) return false;
        const force = v.dist * (0.45 + 0.55 * clamp(m.t / v.t, 0, 1)) * r.hit.cos * (v.ram ? 1.25 : 1);
        if (r.hit.cos < C.cos) return false;
        if (force >= C.min) slam(A, e, r.hit, force, v);
        return true;
    }

    function slam(A, e, hit, force, v) {
        const w = what(A, e, hit);
        if (!w.mat) { if (w.wet) splash(A, hit); return; }
        const k = clamp((force - C.min) / (C.full - C.min), 0, 1);
        if (!ready(A, e)) return;
        impactFx(A, e, hit, w, 0.35 + 0.65 * k, v.by === A.player || e === A.player);
        const mul = ratio(force) * C.mat[w.mat] * (v.ram ? C.ram : 1) * (asIsBoss(e) ? C.boss : 1);
        if (v.dealt > 0) hurt(A, e, v.dealt * mul, v.by);
        /* Húc bằng thân mình, chưa có đòn nào để lấy mốc: tính như một phần đòn thường */
        else if (v.by && v.ram && e.side === 'foe') { const got = A.dealDamage(v.by, e, ACTION_BALANCE.basicPower * mul, { basic: true, noCrit: true, noDodge: true, chained: true, kind: 'vadap', element: 'Thổ' }); if (got > 0) { api.dem.lan++; api.dem.dmg += got; } }
        reel(A, e, C.stopMs[tierOf(e)] * (0.7 + 0.6 * k));
    }

    /* Văng trúng nhau: cả hai cùng chịu, kẻ bị đâm lùi thêm nửa quãng */
    function clashBodies(A, e, q, v, ang, left) {
        const force = v.dist * (0.45 + 0.55 * clamp(left, 0, 1)), mul = ratio(force) * C.body;
        const x = (e.x + q.x) / 2, y = (e.y + q.y) / 2, a = ready(A, e), b = ready(A, q);
        if (force < C.min || (!a && !b)) return;
        const fx = A.ctx.fx;
        fx.spawn?.('ring', x, y - 14, { radius: 34, color: '#fff0cc', duration: 0.24, width: 3 });
        fx.spawn?.('dust', x, y, { color: '#b9ad98' });
        if (a) { hurt(A, e, v.dealt * mul * (asIsBoss(e) ? C.boss : 1), v.by); reel(A, e, C.stopMs[tierOf(e)] * 0.7); }
        if (b) { hurt(A, q, v.dealt * mul * (asIsBoss(q) ? C.boss : 1), v.by); reel(A, q, C.stopMs[tierOf(q)] * 0.7); }
        if (b && !asIsBoss(q)) shove(A, q, ang, v.dist * 0.35, { by: v.by, dealt: 0, t: 0.1 });
    }

    /* Địch tự lao đầu vào vật: dụ nó húc đá là một cách đánh */
    function crash(A, e, hit) {
        if (quiet(A) || hit.cos < 0.6 || hit.left < 0.05) return false;
        const w = what(A, e, hit), tier = tierOf(e);
        if (!w.mat) return false;
        if (!ready(A, e, Math.max(1200, C.gapMs[tier]))) return true;
        impactFx(A, e, hit, w, asIsBoss(e) ? 1 : 0.7, true);
        if (hurt(A, e, e.maxHp * C.crash[tier], null) >= 0) reel(A, e, C.crash.stopMs);
        if (e.brain && asIsBoss(e)) e.brain.until = Math.max(e.brain.until || 0, A.now + 500);
        return true;
    }

    /* Né hoặc lướt của phe ta chạm vật: chỉ bụi và rung, không mất máu */
    function graze(A, e, dash, hit) {
        if (dash.vdTouch || hit.cos < 0.6 || quiet(A)) return;
        dash.vdTouch = true;
        const w = what(A, e, hit);
        if (w.mat) impactFx(A, e, hit, w, 0.12, false);
        else if (w.wet) splash(A, hit);
    }

    /* Chiêu lướt lao thẳng vào vật cứng: chấn động dội ra quanh chỗ húc. Trả về vòng chấn động, hoặc null */
    function shock(A, c, hit) {
        if (quiet(A) || hit.cos < 0.55 || A.now < (c.vdShock || 0)) return null;
        const w = what(A, c, hit);
        if (!w.mat) return null;
        c.vdShock = A.now + C.shock.gapMs;
        impactFx(A, c, hit, w, 0.85, c === A.player);
        A.ctx.fx.spawn?.('ring', hit.at.x, hit.at.y, { radius: C.shock.r, color: LOOK[w.mat].ring, duration: 0.36, width: 5, flat: true });
        return { x: hit.at.x, y: hit.at.y, r: C.shock.r, share: C.shock.share };
    }

    /* Người chơi né xuyên qua đám địch: húc nhẹ kẻ đứng trước mặt */
    function dashThrough(A, p) {
        const d = p.dash, ang = Math.atan2(d.vy, d.vx);
        d.vdHit = d.vdHit || new Set();
        for (const t of A.livingFoes()) {
            if (d.vdHit.has(t.id) || Math.hypot(t.x - p.x, t.y - p.y) > t.r + p.r + 6 || Math.abs(actionAngleDiff(ang, actionAngle(p, t))) > 1) continue;
            d.vdHit.add(t.id);
            if (!t.idleWander) ram(A, p, t, ang, 0, 48);
        }
    }

    /* ===========================================================
       Hình: bụi, mảnh vỡ, vết nứt, vật rung
    =========================================================== */
    /* kinds: SHARD 3, STAR 5, LEAF 6, DROP 7, SMOKE 9 của bể hạt trong ActionFx */
    const LOOK = {
        stone: { c: ['#9b9486', '#75705f', '#c3bba6'], dust: '#c2b69c', ring: '#efe2c2', crack: 'rgba(28,22,16,' },
        wood: { c: ['#96643a', '#6f4a2a', '#c8955c'], dust: '#c0a680', ring: '#f0d8a8', crack: 'rgba(38,22,10,' },
        tree: { c: ['#7d5a38', '#a57b4c'], dust: '#b7ab86', ring: '#e4efc0', crack: 'rgba(38,26,12,' },
        crystal: { c: ['#c4e8ff', '#8cc4f4', '#ffffff'], dust: '#cfe6f6', ring: '#d6f0ff', crack: 'rgba(40,70,120,' },
        rune: { c: ['#ffe6a0', '#ffcf6a', '#fff6d8'], dust: '#d8cba4', ring: '#ffe6a0', crack: 'rgba(120,80,20,' }
    };
    const LEAF = [[/plum|bloom/, ['#f3b7c8', '#e98fa8', '#fbe0e6']], [/snow|ice/, ['#f2f8fb', '#d6e6ee']], [/willow|bamboo/, ['#a9c878', '#7fa656', '#cfe09a']], [/dead/, ['#8d7a58', '#a8946c']]];
    const leafOf = d => (LEAF.find(q => q[0].test(d ? kindOf(d) : '')) || [0, ['#7ea36a', '#5d8654', '#a8bf7c']])[1];
    const marks = [], chunks = [];

    function impactFx(A, e, hit, w, k, mine) {
        const fx = A.ctx.fx, L = LOOK[w.mat], Q = low(), now = A.now, d = w.d;
        const back = hit.ang + Math.PI, x = hit.x, y = hit.y - 4, up = Math.min(30, e.r * 1.1);
        const n = v => Math.round(v * (0.5 + 0.5 * k) * [0.35, 0.7, 1][Q]);
        fx.spawn?.('ring', x, y - up * 0.6, { from: 5, radius: 24 + 34 * k, color: L.ring, duration: 0.26, width: 1.6 + 2 * k });
        if (typeof ActionFx !== 'undefined') {
            const B = ActionFx.burst;
            B(x, y, n(9), { colors: [L.dust], kinds: [9], speed: 90 + 110 * k, life: 0.8, size: 8 + 6 * k, grow: 24, drag: 3, up: -18, angle: back, spread: 2.8, alpha: 1.5 });
            /* Bụi quét sát đất ra hai bên chân vật */
            if (Q && k > 0.3) for (const s of [-1, 1]) B(hit.at.x, hit.at.y + 6, n(5), { colors: [L.dust], kinds: [9], speed: 150 + 90 * k, life: 0.55, size: 6, grow: 26, drag: 4, angle: hit.ang + s * 1.5, spread: 0.7, alpha: 1.2 });
            B(x, y - up, n(10), { colors: L.c, kinds: [3], speed: 150 + 130 * k, life: 0.6, size: 2.6 + 1.6 * k, grav: 460, drag: 1.4, up: -90, angle: back, spread: 2 });
            /* Lá rụng từ tán cây, không phải từ chỗ chạm ở gốc */
            if (w.mat === 'tree') {
                const wide = d ? d.w || d.r * 4.4 : 90, high = Math.min(190, wide * 0.8);
                for (const [ox, oy] of [[-0.24, 0.72], [0.2, 0.86], [0, 1]]) B((d ? d.x : x) + ox * wide, (d ? d.y : y) - high * oy, n(12), { colors: leafOf(d), kinds: [6], speed: 46, life: 2, size: 4, grav: 52, drag: 1.5, jitter: wide * 0.42, up: 14 });
            }
            if (w.mat === 'crystal' || w.mat === 'rune') B(x, y - up, n(12), { colors: L.c, kinds: [5], speed: 170, life: 0.5, size: 2, drag: 3, angle: back, spread: 2.4 });
        }
        if (mine) { fx.shake?.(1.5 + 3.5 * k); if (k > 0.5 && inArena(A) === false) A.hitStop(34); }
        else if (k > 0.3) fx.shake?.(1 + 1.4 * k);
        if (d) { d.vdAt = now; d.vdAmp = k * (w.mat === 'tree' ? 1.5 : w.mat === 'wood' ? 0.7 : 1); d.vdDir = Math.cos(hit.ang) >= 0 ? 1 : -1; }
        if (k < 0.3) return;
        const seed = Math.random() * 1000, loc = A.locId;
        if (marks.length > 14) marks.shift();
        /* Vết nứt dưới chân vật, và trên thân vật khi người đập vào từ phía trước mặt */
        marks.push({ x: hit.at.x + hit.ux * e.r * 0.8, y: hit.at.y + hit.uy * e.r * 0.5 + 4, r: 20 + 30 * k, ang: back, seed, at: now, ms: 3400, loc, mat: w.mat, web: web(seed, w.mat === 'rune' ? 9 : 7) });
        if (d && w.mat !== 'tree' && hit.at.y > d.y - 8) d.vdScar = { x: clamp(x - d.x, -d.r * 0.7, d.r * 0.7), y: Math.min(0, y - d.y) - up * 0.8, r: 9 + 13 * k, at: now, web: web(seed + 9, 6), mat: w.mat };
        if (w.mat === 'rune') return;
        for (let i = 0, m = Math.round((4 + 8 * k) * [0.4, 0.75, 1][Q]); i < m && chunks.length < 48; i++) {
            const a = back + (Math.random() - 0.5) * 2.2, v = 80 + Math.random() * 190 * (0.5 + k), s = 3 + Math.random() * (w.mat === 'wood' || w.mat === 'tree' ? 3 : 4.4) * (0.6 + 0.6 * k);
            const long = w.mat === 'wood' || w.mat === 'tree' ? 2.4 : 1, side = 5 + (i & 1);
            chunks.push({ x, y: hit.at.y + 6, z: up * (0.5 + Math.random()), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 110 + Math.random() * 190, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 16, s, c: L.c[i % L.c.length], at: now, ms: 1300 + Math.random() * 700, loc, pts: Array.from({ length: side }, (_, j) => { const q = j / side * TAU, rr = 0.72 + Math.random() * 0.4; return [Math.cos(q) * rr * long, Math.sin(q) * rr]; }) });
        }
    }

    function splash(A, hit) {
        if (typeof ActionFx === 'undefined' || !low()) return;
        ActionFx.burst(hit.x, hit.y, 9, { colors: ['#bfe3f2', '#eaf7fc'], kinds: [7], speed: 120, life: 0.5, size: 2.6, grav: 420, up: -120 });
    }

    /* Mạng nứt: các nhánh gãy khúc tỏa ra, có nhánh con; tính sẵn một lần */
    function web(seed, n) {
        const h = i => { const s = Math.sin((seed + i) * 127.1) * 43758.5453; return s - Math.floor(s); };
        const out = [];
        for (let i = 0; i < n; i++) {
            let a = i / n * TAU + (h(i) - 0.5) * 0.7, x = 0, y = 0;
            const len = 0.55 + h(i + 20) * 0.45, pts = [[0, 0]];
            for (let s = 0; s < 4; s++) { a += (h(i * 7 + s + 40) - 0.5) * 0.9; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; pts.push([x, y]); }
            out.push(pts);
            if (h(i + 70) > 0.45) { const p = pts[2], b = a + (h(i + 90) > 0.5 ? 0.8 : -0.8); out.push([p, [p[0] + Math.cos(b) * 0.24, p[1] + Math.sin(b) * 0.24]]); }
        }
        return out;
    }

    function drawWeb(g, lines, r, grow, ink, lit, alpha, w) {
        const trace = off => {
            g.beginPath();
            for (const pts of lines) {
                g.moveTo(pts[0][0] * r * grow + off, pts[0][1] * r * grow + off);
                for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] * r * grow + off, pts[i][1] * r * grow + off);
            }
        };
        g.lineCap = g.lineJoin = 'round';
        g.strokeStyle = lit; g.lineWidth = w * 0.7; trace(1.2); g.globalAlpha = alpha * 0.5; g.stroke();
        g.strokeStyle = ink; g.lineWidth = w; trace(0); g.globalAlpha = alpha; g.stroke();
    }

    const fadeOf = (q, now) => { const k = (now - q.at) / q.ms; return k < 0 || k >= 1 ? 0 : k > 0.55 ? (1 - k) / 0.45 : 1; };

    /* Vết nứt trên mặt đất, vẽ dưới chân mọi người */
    function ground(A, g, now) {
        for (let i = marks.length - 1; i >= 0; i--) {
            const q = marks[i], a = q.loc === A.locId ? fadeOf(q, now) : 0;
            if (!a) { marks.splice(i, 1); continue; }
            const grow = Math.min(1, 0.35 + (now - q.at) / 130), rune = q.mat === 'rune';
            g.save();
            g.translate(q.x, q.y);
            g.scale(1, 0.55);
            if (!rune) { g.globalAlpha = a * 0.3; g.fillStyle = '#1c1610'; g.beginPath(); g.ellipse(0, 0, q.r * 0.6 * grow, q.r * 0.52 * grow, 0, 0, TAU); g.fill(); }
            else g.globalCompositeOperation = 'lighter';
            drawWeb(g, q.web, q.r, grow, rune ? '#ffd87a' : LOOK[q.mat].crack + '.9)', rune ? '#fff4cc' : 'rgba(240,226,196,.7)', a * 0.85, rune ? 1.6 : 2.2);
            g.restore();
        }
    }

    /* Mảnh vỡ văng theo đường cong, nảy một hai lần rồi nằm lại, mờ dần */
    let airAt = 0;
    function air(A, g, now) {
        const dt = clamp((now - airAt) / 1000, 0, 0.05);
        airAt = now;
        for (let i = chunks.length - 1; i >= 0; i--) {
            const q = chunks[i], a = q.loc === A.locId ? fadeOf(q, now) : 0;
            if (!a) { chunks.splice(i, 1); continue; }
            q.vz -= 620 * dt;
            q.z += q.vz * dt;
            if (q.z <= 0) { q.z = 0; q.vz = q.vz < -70 ? -q.vz * 0.36 : 0; q.vx *= 0.5; q.vy *= 0.5; q.vr *= 0.4; }
            q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
            g.globalAlpha = a * 0.35;
            g.fillStyle = '#0d0a06';
            g.beginPath(); g.ellipse(q.x, q.y, q.s * 1.1, q.s * 0.45, 0, 0, TAU); g.fill();
            g.globalAlpha = a;
            g.save();
            g.translate(q.x, q.y - q.z - q.s * 0.5);
            g.rotate(q.rot);
            g.beginPath();
            q.pts.forEach((p, j) => (j ? g.lineTo(p[0] * q.s, p[1] * q.s) : g.moveTo(p[0] * q.s, p[1] * q.s)));
            g.closePath();
            g.fillStyle = q.c; g.fill();
            g.strokeStyle = 'rgba(24,18,12,.85)'; g.lineWidth = 1.1; g.stroke();
            g.fillStyle = 'rgba(255,248,226,.32)';
            g.beginPath(); g.ellipse(-q.s * 0.2, -q.s * 0.3, q.s * 0.42, q.s * 0.24, 0, 0, TAU); g.fill();
            g.restore();
        }
        g.globalAlpha = 1;
    }

    /* Vật vừa bị đập: rung quanh chân. Gọi draw trong lúc nghiêng rồi vẽ vết nứt lên thân */
    function decor(g, d, now, draw) {
        const t = now - d.vdAt, base = d.y + (d.w ? d.foot || 0 : 0) + d.r * 0.4;
        if (t >= 0 && t < 460) {
            const k = d.vdAmp * Math.exp(-t / 130), s = Math.sin(t / 21) * k;
            g.save();
            g.translate(d.x + d.vdDir * Math.cos(t / 21) * k * 2.6, base);
            g.transform(1, 0, -s * d.vdDir * (3.2 / Math.max(60, d.w || d.r * 3)), 1, 0, 0);
            g.translate(-d.x, -base);
            draw();
            g.restore();
        } else draw();
        const q = d.vdScar;
        if (!q) { if (t > 460) d.vdAt = null; return; }
        q.ms = 3200;
        const a = fadeOf(q, now);
        if (!a) { d.vdScar = d.vdAt = null; return; }
        g.save();
        g.translate(d.x + q.x, d.y + q.y);
        drawWeb(g, q.web, q.r, Math.min(1, 0.4 + (now - q.at) / 90), LOOK[q.mat].crack + '.92)', q.mat === 'crystal' ? '#ffffff' : 'rgba(255,244,216,.75)', a * 0.9 * (d.fade ?? 1), 1.8);
        g.restore();
    }

    return Object.assign(api, {
        config: C, aloft, solid, travel, clear, free, put, ease, settle, what, shove, ram, strike, crash, graze, shock, dashThrough, slam, quiet, ground, air, decor,
        reset() { marks.length = chunks.length = 0; }
    });
})();

if (typeof window !== 'undefined') window.VaDap = VaDap;
