/* ===========================================================
   HÌNH CỦA TUYỆT KỸ TỰ SÁNG — binh khí phát sáng của chính các chiêu đang mang, trận pháp nét sáng, vệt kiếm quang.
   Ba hồi: lên trận (mỗi chiêu một nhịp, xong thì cả đội binh khí của nó dàn sau lưng) → trút theo lối đánh (POUR) → đòn kết (KET).
   Tranh lấy từ LinhKhi. ground: dưới chân nhân vật · over: trên cùng. Luật và sát thương ở sangchieu.js.
=========================================================== */
const SangFx = (() => {
    const TAU = Math.PI * 2, SQ = 0.58, HOLD = 460, K = LinhKhi;
    const TEXT = { 'Kim': '#fff3cc', 'Mộc': '#b8ffd0', 'Thủy': '#bfe8ff', 'Hỏa': '#ffd0a8', 'Thổ': '#ffe6b0' };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
    const out = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3), back = k => { k = clamp(k, 0, 1) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
    const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
    const lift = e => (typeof ActionFx !== 'undefined' && ActionFx.liftOf && e ? ActionFx.liftOf(e) || 0 : 0);
    const level = () => (typeof GameQuality !== 'undefined' ? GameQuality.level() : 'cao');
    const troop = () => ({ thap: 6, vua: 9 }[level()] || 13);
    let plays = [], clock = 0, grounded = -1, boost = 1;
    const icons = new WeakMap();

    /* Màu cho bảng Kỹ năng */
    const color = el => { const C = K.he(el); return { body: C.body, edge: C.glow, hot: C.hot, deep: C.deep }; };

    /* Huy hiệu chiêu: tranh chiêu trong vành vàng mảnh, quầng màu hệ */
    function badge(q) {
        const key = q._skin || q, memo = icons.get(key);
        if (memo && performance.now() - memo.at < 4000) return memo.c;
        const c = document.createElement('canvas'), g = c.getContext('2d'), C = K.he(q.element);
        c.width = c.height = 112; g.translate(56, 56);
        g.shadowColor = C.glow; g.shadowBlur = 12; g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, 41, 0, TAU); g.fill(); g.shadowBlur = 0;
        g.save(); g.beginPath(); g.arc(0, 0, 39, 0, TAU); g.clip(); try { g.drawImage(ActionIcons.forSkill(q, 64), -46, -46, 92, 92); } catch (err) { } g.restore();
        g.strokeStyle = '#ffe9b0'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.stroke(); g.strokeStyle = C.deep; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 43, 0, TAU); g.stroke();
        icons.set(key, { c, at: performance.now() });
        return c;
    }
    const stamp = (g, q, x, y, d) => g.drawImage(badge(q), x - d / 2, y - d / 2, d, d);

    /* ---------- ghi nhịp ---------- */
    function begin(c, def, sec) {
        if (typeof ThienQuang !== 'undefined' && ThienQuang.active && c.side !== 'foe') ThienQuang.hush(0.55, sec * 1000 + 300);
        const play = { c, def, all: def.core ? [...def.parts, def.core] : def.parts, at: clock, beats: [], seal: null, sec };
        plays.push(play);
        if (plays.length > 4) plays.shift();
        return play;
    }
    function beat(play, i, b) { play.beats[i] = Object.assign({ i, at: clock, hitAt: 0 }, b); }
    function seal(play, b) { play.seal = Object.assign({ at: clock, hitAt: 0 }, b); }
    function land(play, i) {
        const b = i < 0 ? play.seal : play.beats[i], q = i < 0 ? play.def.lead : play.def.parts[i];
        if (!b) return;
        b.hitAt = clock;
        if (typeof ThienQuang !== 'undefined' && ThienQuang.active) {
            ThienQuang.spark(b.x, b.y - 20, K.he(q.element).glow, i < 0 ? 620 : 240, i < 0 ? 1.4 : 0.75, i < 0 ? 700 : 320);
            if (i < 0) ThienQuang.shock(b.x, b.y - 10, 0.6, 1.1, 800);
        }
    }

    /* Đốm sáng bay ra rồi tắt */
    function sparks(g, el, x, y, r, t, n, up = 40) {
        const img = K.quang(el);
        for (let i = 0; i < n; i++) { const k = clamp(t / (0.35 + rnd(i, 3) * 0.35), 0, 1); if (k >= 1) continue; const a = rnd(i, 1) * TAU, d = r * (0.3 + rnd(i, 2)) * out(k), s = (10 + rnd(i, 5) * 12) * (1 - k); K.veSang(g, img, x + Math.cos(a) * d, y + Math.sin(a) * d * SQ - up * k * (1 + rnd(i, 7)), s, s, 0, 1 - k); }
    }
    /* Vành chấn động */
    function ring(g, el, x, y, r, a, w = 5) {
        if (a <= 0.02) return;
        const C = K.he(el); g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = w * a + 1;
        g.strokeStyle = K.rgba(C.glow, a * 0.75); g.beginPath(); g.ellipse(x, y, r, r * SQ, 0, 0, TAU); g.stroke();
        g.lineWidth = Math.max(1, w * a * 0.4); g.strokeStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y, r, r * SQ, 0, 0, TAU); g.stroke(); g.restore();
    }
    /* Cột sáng từ trời */
    function pillar(g, el, x, y, w, h, a) {
        if (a <= 0.02) return;
        const C = K.he(el); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a;
        for (const [k, c, al] of [[1, C.glow, 0.45], [0.5, C.body, 0.6], [0.2, '#ffffff', 0.95]]) {
            const q = g.createLinearGradient(x - w * k, 0, x + w * k, 0); q.addColorStop(0, K.rgba(c, 0)); q.addColorStop(0.5, K.rgba(c, al)); q.addColorStop(1, K.rgba(c, 0));
            g.fillStyle = q; g.beginPath(); g.moveTo(x - w * k * 0.7, y - h); g.lineTo(x + w * k * 0.7, y - h); g.lineTo(x + w * k, y); g.ellipse(x, y, w * k, w * k * 0.34, 0, 0, Math.PI); g.closePath(); g.fill();
        }
        g.restore();
    }
    const item = (g, q, x, y, a, len, al = 1, wide = 1) => K.ve(g, q.set, q.element, x, y, a, len, al, wide);

    /* ---------- năm loại nhịp ---------- */
    const DRAW = {
        /* Sen sáng nở quanh mình */
        thong: {
            ground(g, b, u, t, q) {
                const p = b.follow || b, k = t < 0 ? out(u) : 1 - out((t - 0.3) / 0.25), y = p.y - lift(b.follow);
                K.veTran(g, q.element, p.x, y, b.r * (0.5 + 0.5 * out(u * 1.4)), SQ, clock / 1400, k);
            },
            over(g, b, u, t, q) {
                const p = b.follow || b, y = p.y - lift(b.follow), k = t < 0 ? 0.4 * out(u) : t < 0.26 ? 0.4 + 0.6 * back(t / 0.16) : 1, al = t < 0 ? out(u * 2) : 1 - out((t - 0.26) / 0.24);
                if (al <= 0.02) return;
                for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = (i + r * 0.5) * TAU / 9 + 0.2, d = b.r * (r ? 0.62 : 1) * k; K.ve(g, 'phat', q.element, p.x + Math.cos(a) * d, y + Math.sin(a) * d * SQ - (r ? 26 : 8) * k, Math.atan2(Math.sin(a) * SQ - (r ? 0.5 : 0.2), Math.cos(a)), b.r * (r ? 0.5 : 0.62) * k, al * 0.9); }
                if (t >= 0) { sparks(g, q.element, p.x, y, b.r, t, 12, 70); ring(g, q.element, p.x, y, b.r * (0.4 + out(t / 0.35)), 1 - t / 0.4); }
            }
        },
        /* Phân ảnh kéo vệt sáng */
        than: {
            ground() { },
            over(g, b, u, t, q, play) {
                const a = Math.atan2(b.y - b.sy, b.x - b.sx), k = t >= 0 ? 1 : out(u * 1.2), al = clamp((0.34 - Math.max(0, t)) / 0.16, 0, 1), y0 = lift(play.c), len = Math.hypot(b.x - b.sx, b.y - b.sy) * k;
                if (al <= 0) return;
                const hx = lerp(b.sx, b.x, k), hy = lerp(b.sy, b.y, k) - y0 - 26;
                for (const [d, w] of [[-11, 22], [0, 40], [11, 22]]) K.veVet(g, q.element, hx - Math.sin(a) * d, hy + Math.cos(a) * d, a, len + 60, w, al);
                const fig = typeof ActionSprites !== 'undefined' && ActionSprites.figureOf(play.c, clock), rec = fig && (ActionSprites.frameFor(fig, { state: 'dodge', t: 0.1, facing: a }) || ActionSprites.frameFor(fig, { state: 'walk', t: 0.1, facing: a }));
                if (rec?.canvas && !rec.blank) for (let j = 0; j < 4; j++) {
                    const p = k - (3 - j) * 0.16; if (p <= 0) continue;
                    const x = lerp(b.sx, b.x, p), y = lerp(b.sy, b.y, p) - y0;
                    g.save(); g.globalAlpha *= al * (0.25 + j * 0.2); ActionSprites.drawFrame(g, { ...rec, pixel: 0 }, x, y, { scale: 1.06 }); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.7; ActionSprites.drawFrame(g, { ...rec, pixel: 0 }, x, y, { scale: 1.06, canvas: ActionSprites.tinted(rec.canvas, K.he(q.element).glow, rec.key) }); g.restore();
                }
                if (t >= 0) { const s = b.r * 4.4 * out(t / 0.14); K.veSang(g, K.sao(q.element), b.x, b.y - 26 - y0, s, s, 0.4, 1 - t / 0.3); }
            }
        },
        /* Trận nhỏ hiện ra, binh khí của chiêu mọc lên thành vòng */
        phap: {
            ground(g, b, u, t, q) { const k = t < 0 ? out(u * 1.6) : 1 - out((t - 0.4) / 0.24); K.veTran(g, q.element, b.x, b.y, b.r * (0.6 + 0.4 * out(u * 1.6)), SQ, -clock / 900, k); },
            over(g, b, u, t, q) {
                if (t < 0) return;
                const n = 8, list = Array.from({ length: n }, (_, i) => { const a = i * TAU / n + 0.2; return [Math.cos(a) * b.r * 0.66, Math.sin(a) * b.r * 0.66 * SQ, 0.72, i * 0.012]; }); list.push([0, 2, 1.12, 0.05]);
                pillar(g, q.element, b.x, b.y, b.r * 0.55, 300, (1 - out((t - 0.05) / 0.3)) * 0.8);
                list.sort((p, r) => p[1] - r[1]).forEach(([x, y, s, wait]) => { const k = back((t - wait) / 0.15), al = 1 - out((t - 0.34) / 0.2), len = b.r * 0.95 * s; if (k > 0.02) item(g, q, b.x + x, b.y + y + 10 - len * k, -Math.PI / 2, len, al); });
                sparks(g, q.element, b.x, b.y, b.r, t, 14, 90); ring(g, q.element, b.x, b.y, b.r * (0.5 + 0.7 * out(t / 0.35)), 1 - t / 0.45);
            }
        },
        /* Binh khí bay tới kéo vệt, nổ thành sao */
        linh: {
            ground(g, b, u, t, q) { K.veTran(g, q.element, b.x, b.y, b.r * 0.9, SQ, clock / 700, t < 0 ? u : 1 - out(t / 0.3)); },
            over(g, b, u, t, q, play) {
                if (t < 0) {
                    const a0 = Math.atan2(b.y - 26 - (b.sy - 34 - lift(play.c)), b.x - b.sx);
                    for (let j = -2; j <= 2; j++) { const k = clamp(u * 1.15 - Math.abs(j) * 0.07, 0, 1), side = Math.sin(k * Math.PI) * j * 34, x = lerp(b.sx, b.x, k * k) - Math.sin(a0) * side, y = lerp(b.sy - 34 - lift(play.c), b.y - 26, k * k) + Math.cos(a0) * side; K.veVet(g, q.element, x, y, a0, 130 * boost, 20 * boost, k ? 0.9 : 0); item(g, q, x, y, a0, (j ? 62 : 92) * boost); }
                    return;
                }
                const s = b.r * 3.2 * back(t / 0.14), al = 1 - out((t - 0.12) / 0.26);
                K.veSang(g, K.sao(q.element), b.x, b.y - 26, s, s, t * 1.4, al * 0.85); K.veSang(g, K.quang(q.element), b.x, b.y - 26, s * 0.6, s * 0.6, 0, al * 0.45);
                ring(g, q.element, b.x, b.y, b.r * (0.4 + out(t / 0.3)), 1 - t / 0.36); sparks(g, q.element, b.x, b.y - 20, b.r * 1.2, t, 14);
            }
        },
        /* Trăng khuyết quét ngang, hai lớp */
        vo: {
            ground(g, b, u, t, q) { ring(g, q.element, b.x, b.y, b.r * (t < 0 ? 1.2 - 0.3 * u : 0.9 + 0.5 * out(t / 0.3)), t < 0 ? 0.6 * u : 1 - t / 0.35); },
            over(g, b, u, t, q) {
                if (t < -0.06) return;
                const base = Math.atan2(b.y - b.sy, b.x - b.sx), side = Math.cos(base) < 0 ? -1 : 1, k = out((t + 0.06) / 0.22), al = 1 - out((t - 0.16) / 0.22), x = b.x - Math.cos(base) * b.r * 0.35, y = b.y - 26;
                for (const [lag, s, w] of [[0.7, 0.84, 0.35], [0.35, 0.94, 0.6], [0, 1.06, 1]]) K.veSang(g, K.trang(q.element), x, y, b.r * 2.6 * s, b.r * 2.6 * s * 0.86, base + side * (lerp(-1.5, 0.35, k) - lag), al * w);
                if (t >= 0) { sparks(g, q.element, b.x, b.y - 20, b.r, t, 12); item(g, q, x + Math.cos(base + side * lerp(-1.5, 0.35, k)) * b.r * 1.05, y + Math.sin(base + side * lerp(-1.5, 0.35, k)) * b.r * 0.9, base + side * lerp(-1.5, 0.35, k), b.r * 0.9, al); }
            }
        }
    };

    /* ---------- cả trận binh khí ---------- */
    /* Chỗ đứng sau lưng: mỗi chiêu một vành quạt */
    function rank(play, i, j, n) {
        const c = play.c, a = lerp(-Math.PI + 0.1, -0.1, (j + (i % 2) * 0.5 + 0.25) / n), R = 92 + i * 33;
        return [c.x + Math.cos(a) * R * 1.14, c.y - lift(c) - 34 + Math.sin(a) * R * 0.88, a];
    }
    const SIZE = 72;
    function troops(g, play) {
        const n = troop(), s = play.seal;
        for (let i = play.all.length - 1; i >= 0; i--) {
            const b = play.beats[i], q = play.all[i], from = b ? b.at + b.ms : i >= play.def.parts.length ? play.at + (0.22 + play.def.parts.length * 0.3) * 1000 : 1e18;
            if (clock < from || (s && clock - s.at > s.wait + 60)) continue;
            for (let j = 0; j < n; j++) {
                const age = (clock - from) / 1000 - j * 0.02, k = back(age / 0.24);
                if (k <= 0.03) continue;
                const [x, y, a] = rank(play, i, j, n), up = Math.sin(clock / 260 + j * 0.8 + i) * 3, len = SIZE * boost;
                item(g, q, x + Math.cos(a) * (len * 0.5 + up) * k, y + Math.sin(a) * (len * 0.5 + up) * k, a, len * k);
            }
        }
    }

    /* Từng lối trút. Trả [x, y, góc, dài, đã cắm, nằm sau]; chưa tới lượt thì đứng ở chỗ cũ hoặc bay vút lên */
    const wait = (play, i, j, n, s, up) => { const [x, y, a] = rank(play, i, j, n), len = SIZE; if (!up) return [x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a, len]; const k = clamp(s / 0.18, 0, 1); return k >= 1 ? null : [x + Math.cos(a) * len * 0.5, y - k * k * 520, lerp(a, -Math.PI / 2, Math.min(1, k * 2)), len]; };
    const POUR = {
        mua(play, b, i, j, n, s, T) {
            const t0 = (rnd(i, j) * 0.62 + i * 0.05) * T, u = (s - t0) / 0.24, a = rnd(j, i + 7) * TAU, d = Math.sqrt(rnd(i + 3, j + 1)), ex = b.x + Math.cos(a) * d * b.r * 0.96, ey = b.y + Math.sin(a) * d * b.r * 0.96 * SQ;
            if (u < 0) return wait(play, i, j, n, s, true);
            const v = clamp(u, 0, 1), tilt = Math.PI / 2 - (Math.sign(b.x - play.c.x) || 1) * 0.3;
            return [ex - Math.cos(tilt) * 560 * (1 - v), ey - Math.sin(tilt) * 560 * (1 - v), tilt, 82, v >= 1];
        },
        xoay(play, b, i, j, n, s, T) {
            const u = clamp(s / T, 0, 1), into = out(s / 0.22), a = (j + i / play.all.length) / n * TAU + s * (5.4 - i * 0.45) * (1 + u), R = b.r * lerp(1.1 - i * 0.14, 0.2, u * u * u), [x0, y0] = rank(play, i, j, n);
            return [lerp(x0, b.x + Math.cos(a) * R, into), lerp(y0, b.y - 20 - i * 15 + Math.sin(a) * R * SQ, into), Math.atan2(Math.cos(a) * SQ, -Math.sin(a)) + 0.25, 72, false, Math.sin(a) < 0];
        },
        giang(play, b, i, j, n, s, T) {
            const m = play.all.length, t0 = i / m * (T - 0.3), u = (s - t0 - rnd(i, j) * 0.12) / 0.24, a = i / m * TAU - Math.PI / 2, d = rnd(j, i) * TAU, q = b.r * 0.3 * Math.sqrt(rnd(i, j + 5));
            if (u < 0) return wait(play, i, j, n, s, true);
            return [b.x + Math.cos(a) * b.r * 0.68 + Math.cos(d) * q, b.y + (Math.sin(a) * b.r * 0.68 + Math.sin(d) * q) * SQ - 520 * (1 - clamp(u, 0, 1)), Math.PI / 2 + (rnd(i, j) - 0.5) * 0.4, 64, u >= 1];
        },
        tram(play, b, i, j, n, s, T) {
            const m = play.all.length, t0 = 0.1 + i / m * (T - 0.36), u = (s - t0) / 0.3, a = i / m * Math.PI + 0.3, w = (j / (n - 1) - 0.5) * 1.5, side = i % 2 ? -1 : 1, L = b.r * 1.5, k = clamp(u, 0, 1), d = side * lerp(-L, L, k) - side * Math.abs(w) * 90;
            if (u < 0) return wait(play, i, j, n, s);
            return u >= 1 ? null : [b.x + Math.cos(a) * d - Math.sin(a) * w * 70, b.y - 26 + (Math.sin(a) * d + Math.cos(a) * w * 70) * 0.8, Math.atan2(Math.sin(a) * 0.8 * side, Math.cos(a) * side), 78];
        },
        tuong(play, b, i, j, n, s, T) {
            const [x0, y0, ra] = rank(play, i, j, n), t0 = (j / n * 0.6 + i * 0.05) * T, u = (s - t0) / 0.22, hx = play.c.x + Math.cos(ra) * (150 + i * 34), hy = play.c.y - lift(play.c) - 170 + Math.sin(ra) * (130 + i * 26), k = out(s / 0.18);
            const a = rnd(j, i + 7) * TAU, d = Math.sqrt(rnd(i + 3, j + 1)), ex = b.x + Math.cos(a) * d * b.r * 0.9, ey = b.y + Math.sin(a) * d * b.r * 0.9 * SQ, to = Math.atan2(ey - hy, ex - hx), v = clamp(u, 0, 1);
            return u < 0 ? [lerp(x0, hx, k), lerp(y0, hy, k), lerp(ra, to > Math.PI / 2 && ra < 0 ? to - TAU : to, k * 0.9), 64] : [lerp(hx, ex, v * v), lerp(hy, ey, v * v), to, 78, v >= 1];
        },
        /* Đài sen: từng lớp binh khí bung ra từ tâm rồi khép lại đâm vào giữa */
        sen(play, b, i, j, n, s, T) {
            const m = play.all.length, t0 = i / m * T * 0.35, u = (s - t0) / 0.26, a = (j + i * 0.5) / n * TAU + i * 0.2, fold = out((s - T * 0.72) / (T * 0.28));
            if (u < 0) return wait(play, i, j, n, s);
            const R = b.r * (0.42 + 0.62 * i / m) * out(u) * (1 - fold * 0.75), y = b.y + Math.sin(a) * R * SQ - 18 - (m - i) * 12 * (1 - fold), open = Math.atan2(Math.sin(a) * SQ - 0.55, Math.cos(a)), shut = Math.atan2(-Math.sin(a) * SQ, -Math.cos(a));
            let turn = shut - open; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU;
            return [b.x + Math.cos(a) * R, y, open + turn * fold, 78, false, Math.sin(a) < 0];
        },
        /* Rồng binh khí: nối đuôi nhau lượn xoắn ốc rồi lao xuống tâm */
        long(play, b, i, j, n, s, T) {
            const all = play.all.length * n, idx = j * play.all.length + i, at = q => { const a = q * TAU * 1.5 + 2.4, R = b.r * lerp(1.35, 0.06, q * q); return [b.x + Math.cos(a) * R, b.y - 40 + Math.sin(a) * R * SQ - 150 * Math.sin(Math.min(1, q) * Math.PI) - Math.sin(q * 16) * 12]; };
            const q = s / T * 1.45 - idx / all * 0.62;
            if (q < 0) return wait(play, i, j, n, s);
            if (q > 1) return null;
            const [x, y] = at(q), [x2, y2] = at(q + 0.012);
            return [x, y, Math.atan2(y2 - y, x2 - x), 70 * (1 - 0.35 * idx / all), false, false];
        },
        /* Tường vây: mọc lên thành vòng, mũi chĩa vào trong, khép dần */
        vong(play, b, i, j, n, s, T) {
            const m = play.all.length, t0 = i / m * T * 0.4, u = (s - t0) / 0.2, a = (j + i / m) / n * TAU, R = b.r * lerp(1.18, 0.3, out((s - T * 0.45) / (T * 0.55)) * (0.55 + 0.45 * i / m));
            if (u < 0) return wait(play, i, j, n, s);
            const tip = R - 60, x = b.x + Math.cos(a) * tip, y = b.y + Math.sin(a) * tip * SQ - 26 - (i % 3) * 16;
            return [lerp(b.x + Math.cos(a) * R, x, out(u)), lerp(b.y + Math.sin(a) * R * SQ + 60, y, out(u)), Math.atan2(-Math.sin(a) * SQ + 0.12, -Math.cos(a)), 74 * out(u), false, Math.sin(a) < 0];
        },
        /* Sông sao: cuộn từ sau lưng người ra chiêu tràn qua cả vùng */
        ha(play, b, i, j, n, s, T) {
            const dir = Math.atan2(b.y - play.c.y, b.x - play.c.x), L = b.r * 3, q = s / T * 1.5 - rnd(i, j) * 0.5, w = ((j + i / play.all.length) / n - 0.5) * b.r * 1.7 + Math.sin(q * 9 + i) * 20;
            if (q < 0) return wait(play, i, j, n, s);
            if (q > 1) return null;
            const d = (q - 0.5) * L, bend = Math.cos(q * 9 + i) * 0.28;
            return [b.x + Math.cos(dir) * d - Math.sin(dir) * w, b.y - 26 + (Math.sin(dir) * d + Math.cos(dir) * w) * 0.72, Math.atan2(Math.sin(dir) * 0.72, Math.cos(dir)) + bend, 80];
        },
        /* Sao năm cánh: chạy dọc các cạnh, cuối cùng dồn hết vào tâm */
        tinh(play, b, i, j, n, s, T) {
            const P = k => { const a = k * TAU / 5 - Math.PI / 2; return [b.x + Math.cos(a) * b.r * 1.05, b.y - 24 + Math.sin(a) * b.r * 1.05 * SQ]; }, into = out(s / 0.2), e = j % 5, q = (s / T * 2.1 + j / n * 3 + i / play.all.length) % 1, [ax, ay] = P(e * 2), [bx, by] = P(e * 2 + 2), [x0, y0, ra] = rank(play, i, j, n), end = out((s - T * 0.76) / (T * 0.24));
            const x = lerp(ax, bx, q), y = lerp(ay, by, q), a = Math.atan2(by - ay, bx - ax), c = Math.atan2(b.y - 20 - y, b.x - x);
            return into < 1 ? [lerp(x0, x, into), lerp(y0, y, into), a, 70] : [lerp(x, b.x, end), lerp(y, b.y - 20, end), end > 0.02 ? c : a, 74];
        },
        /* Triều dâng: từng hàng trồi từ đất, dồn từ gần ra xa */
        trieu(play, b, i, j, n, s, T) {
            const dir = Math.atan2(b.y - play.c.y, b.x - play.c.x), rows = play.all.length, t0 = i / rows * T * 0.82, u = (s - t0) / 0.2, d = ((i + 0.5) / rows - 0.5) * b.r * 1.9, half = Math.sqrt(Math.max(0, 1 - Math.pow(d / b.r, 2))) * b.r, w = ((j + 0.5) / n - 0.5) * 2 * half;
            if (u < 0) return wait(play, i, j, n, s);
            const x = b.x + Math.cos(dir) * d - Math.sin(dir) * w, y = b.y + (Math.sin(dir) * d + Math.cos(dir) * w) * SQ, len = 84, k = back(u), low = out((u - 2.6) / 2);
            return [x, y + 12 - len * k * (1 - low), -Math.PI / 2 + Math.cos(dir) * 0.2, len * clamp(k, 0.02, 1), true];
        },
        /* Mặt trời lặn: kết thành quả cầu trên cao rồi rơi cùng đòn kết */
        lac(play, b, i, j, n, s, T) {
            const m = play.all.length, k = (i * n + j + 0.5) / (m * n), into = out(s / (T * 0.55) - k * 0.4), ph = Math.acos(1 - 2 * k), th = k * 90 + s * 3, R = b.r * 0.62, [x0, y0, ra] = rank(play, i, j, n), drop = clamp((s - T) / SANG_FALL, 0, 1), cy = b.y - 300 + 260 * drop * drop;
            const X = Math.sin(ph) * Math.cos(th), Y = Math.cos(ph), Z = Math.sin(ph) * Math.sin(th);
            return [lerp(x0, b.x + X * (R + 40), into), lerp(y0, cy + Y * (R + 40), into), into < 0.6 ? ra : Math.atan2(Y, X || 0.01), 62 * (0.8 + 0.2 * Z), false, Z < 0];
        }
    };
    const phases = (b, t) => ({ s: (clock - b.at - b.wait) / 1000, T: (b.pour - b.wait) / 1000, fall: clamp((clock - b.at - b.pour) / Math.max(1, b.ms - b.pour), 0, 1), hit: t >= 0 });

    function sealGround(g, play, b, u, t) {
        if (b.form === 'tuong') giant(g, play, b, t);
        const q = play.def.lead, open = out((clock - b.at) / 320), fade = t < 0 ? 1 : 1 - out((t - 0.5) / 0.3);
        if (fade <= 0.02) return;
        K.veTran(g, q.element, b.x, b.y, b.r * 1.08 * open, SQ, clock / 1300, fade);
        /* Vành ngoài chia theo hệ từng chiêu, quay ngược: cũng là ranh giới vùng đánh */
        const all = play.all, m = all.length;
        g.save(); g.translate(b.x, b.y); g.scale(1, SQ); g.rotate(-clock / 1000); g.globalCompositeOperation = 'lighter'; g.lineWidth = 7; g.lineCap = 'round';
        all.forEach((p, i) => { const C = K.he(p.element), a = i * TAU / m; g.strokeStyle = K.rgba(C.glow, 0.85 * fade); g.beginPath(); g.arc(0, 0, b.r * 1.16 * open, a + 0.07, a + TAU / m - 0.07); g.stroke(); });
        g.restore();
        (play.def.gems || []).forEach((p, i, l) => { const a = (i + 0.5) / l.length * TAU + clock / 1600, x = b.x + Math.cos(a) * b.r * 1.16, y = b.y + Math.sin(a) * b.r * 1.16 * SQ - 16, s = 46 * open; K.veSang(g, K.quang(p.element), x, y, s, s, 0, fade); K.veSang(g, K.sao(p.element), x, y, s * 1.3, s * 1.3, clock / 900, fade * 0.8); });
        if (t >= 0) { K.veSang(g, K.quang(q.element), b.x, b.y, b.r * 2.8, b.r * 2.8 * SQ, 0, (1 - out(t / 0.35)) * 0.5); ring(g, q.element, b.x, b.y, b.r * (0.4 + 1.1 * out(t / 0.4)), 1 - t / 0.5, 12); ring(g, q.element, b.x, b.y, b.r * (0.2 + 0.9 * out((t - 0.08) / 0.4)), t > 0.08 ? 1 - (t - 0.08) / 0.5 : 0, 7); }
    }
    /* Pháp tướng: chính nhân vật phóng to đứng sau lưng, thân sáng trong suốt */
    function giant(g, play, b, t) {
        if (typeof ActionSprites === 'undefined') return;
        const c = play.c, s = (clock - b.at) / 1000, al = clamp(s / 0.2, 0, 1) * (t < 0 ? 1 : 1 - out((t - 0.25) / 0.3)), fig = al > 0.02 && ActionSprites.figureOf(c, clock);
        const rec = fig && ActionSprites.frameFor(fig, { state: 'cast', castPose: 'sky_point', t: 0.2, facing: Math.atan2(b.y - c.y, b.x - c.x) });
        if (!rec?.canvas || rec.blank) return;
        const C = K.he(play.def.lead.element), k = 4.6 * (0.8 + 0.2 * back(s / 0.25)), x = c.x, y = c.y - lift(c) + 26, base = { ...rec, pixel: 0 }, glow = ActionSprites.tinted(rec.canvas, C.glow, rec.key);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= al * 0.3;
        for (const [ox, oy] of [[-9, 0], [9, 0], [0, -9], [0, 6]]) ActionSprites.drawFrame(g, base, x + ox, y + oy, { scale: k, canvas: glow });
        g.restore(); g.save(); g.globalAlpha *= al * 0.72; ActionSprites.drawFrame(g, base, x, y, { scale: k }); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.4; ActionSprites.drawFrame(g, base, x, y, { scale: k, canvas: glow }); g.restore();
    }

    /* Đòn kết: [x mũi, y mũi, góc, dài, độ hiện] cho từng món khổng lồ. f: 0..1 lúc giáng, t: giây sau khi trúng */
    const KET = {
        roi: (b, f, t) => [[b.x, b.y + 26 - (t < 0 ? 760 * (1 - f * f) : 0), Math.PI / 2, 420, 1]],
        doi: (b, f, t) => [-1, 1].map(k => { const a = Math.PI / 2 + k * 0.62, d = t < 0 ? 760 * (1 - f * f) : 0; return [b.x + k * -34 - Math.cos(a) * d, b.y + 22 - Math.sin(a) * d, a, 390, 1]; }),
        tam: (b, f, t) => [[-0.62, 0.3, 0], [0.62, 0.3, 0.16], [0, -0.1, 0.34]].map(([x, y, w], i) => { const k = clamp((f - w) / 0.6, 0, 1); return [b.x + x * b.r, b.y + y * b.r * SQ + 20 - (t < 0 ? 720 * (1 - k * k) : 0), Math.PI / 2, i === 2 ? 420 : 300, k > 0 || t >= 0 ? 1 : 0]; }),
        troi: (b, f, t) => { const k = t < 0 ? 0.35 * f : 0.35 + 0.65 * back(t / 0.14); return [[b.x, b.y + 30 - 400 * k, -Math.PI / 2, 430, f > 0.1 || t >= 0 ? 1 : 0]]; },
        xuyen: (b, f, t, play) => { const dir = Math.atan2(b.y - play.c.y, b.x - play.c.x), k = t < 0 ? f * f * 0.82 : 0.82 + 0.5 * out(t / 0.4), d = lerp(-560, 330, k); return [[b.x + Math.cos(dir) * d, b.y - 30 + Math.sin(dir) * d * 0.8, Math.atan2(Math.sin(dir) * 0.8, Math.cos(dir)), 430, 1]]; }
    };
    function sealOver(g, play, b, u, t) {
        const { s, T, fall, hit } = phases(b, t), n = troop(), all = play.all, m = all.length, form = POUR[b.form] ? b.form : 'giang', lead = play.def.lead, blow = hit ? out(t / 0.3) : 0, low = [], air = [];
        /* Chém xuyên: mỗi chiêu một nhát sáng xẻ ngang */
        if (form === 'tram' && !hit) all.forEach((q, i) => { const k = (s - 0.16 - i / m * (T - 0.36)) / 0.4, a = i / m * Math.PI + 0.3, len = b.r * 3 * out(k * 3); if (k > 0 && k < 1) { g.save(); g.translate(b.x, b.y - 26); g.scale(1, 0.8); K.veVet(g, q.element, Math.cos(a) * len / 2, Math.sin(a) * len / 2, a, len, 74 * (1 - k), 1); K.veVet(g, q.element, -Math.cos(a) * len / 2, -Math.sin(a) * len / 2, a + Math.PI, len, 74 * (1 - k), 0.8); g.restore(); } });
        if (s > -0.05 && blow < 0.97) for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const q = POUR[form](play, b, i, j, n, Math.max(0, s), T); if (q) (q[4] || q[5] ? low : air).push([q, i, j]); }
        low.sort((p, q) => p[0][1] - q[0][1]);
        const light = level() !== 'thap', one = ([q, i, j]) => {
            const d = blow * (120 + rnd(i, j) * 180), a = Math.atan2((q[1] - b.y) / SQ, q[0] - b.x), x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d * SQ - Math.sin(blow * Math.PI) * 60, turn = q[2] + blow * 2.4 * (j % 2 ? 1 : -1);
            if (light && !q[4] && !hit) K.veVet(g, all[i].element, x - Math.cos(q[2]) * q[3] * 0.3 * boost, y - Math.sin(q[2]) * q[3] * 0.3 * boost, q[2], q[3] * 1.7 * boost, 15 * boost, 0.75);
            item(g, all[i], x, y, turn, q[3] * boost, 1 - blow);
        };
        low.forEach(one);
        if (form === 'giang' && !blow) all.forEach((q, i) => { const v = clamp((s - i / m * (T - 0.3)) / 0.22, 0, 1), a = i / m * TAU - Math.PI / 2; if (s > i / m * (T - 0.3)) item(g, q, b.x + Math.cos(a) * b.r * 0.68, b.y + Math.sin(a) * b.r * 0.68 * SQ + 14 - 560 * (1 - v * v), Math.PI / 2, 200); });
        air.forEach(one);
        if (hit) { pillar(g, lead.element, b.x, b.y + 10, b.r * 0.42 * (1 + t), 900, (1 - out((t - 0.06) / 0.36)) * 0.7); const k = b.r * 3.4 * back(t / 0.14); K.veSang(g, K.sao(lead.element), b.x, b.y - 14, k, k * 0.72, 0.2 + t * 0.5, (1 - out((t - 0.06) / 0.28)) * 0.75); }
        /* Món khổng lồ: rơi có vệt, trúng rồi tan thành ánh sáng */
        const end = hit ? out((t - 0.4) / 0.36) : 0;
        if ((fall > 0 || hit) && end < 0.98) (KET[b.ket] || KET.roi)(b, fall, hit ? t : -1, play).forEach(([x, y, a, len, al]) => {
            if (!al) return;
            if (!hit) K.veVet(g, lead.element, x, y, a, len * 2, 150, 0.9);
            item(g, lead, x, y, a, len, (1 - end) * al, 1.15);
            if (hit) { g.save(); g.globalCompositeOperation = 'lighter'; item(g, lead, x, y, a, len, (1 - end) * (0.8 - Math.min(0.6, t)), 1.15); g.restore(); }
        });
        if (hit) { sparks(g, lead.element, b.x, b.y - 10, b.r * 1.3, t, light ? 34 : 14, 150); all.forEach((q, i) => sparks(g, q.element, b.x + Math.cos(i * 2) * b.r * 0.4, b.y + Math.sin(i * 2) * b.r * 0.2, b.r, t - 0.05, 7, 120)); }
    }

    /* Huy hiệu chờ trên đầu; tới nhịp nào thì huy hiệu đó bay vào chỗ đánh, hiện tên chiêu */
    function badges(g, play) {
        const n = play.all.length, c = play.c, age = (clock - play.at) / 1000, top = c.y - lift(c) - (c.r || 18) * 2.2, wide = 96 * boost;
        play.all.forEach((q, i) => {
            const b = play.beats[i], last = i >= play.def.parts.length, a = n === 1 ? -Math.PI / 2 : lerp(-2.7, -0.44, i / (n - 1)), hx = c.x + Math.cos(a) * wide, hy = top + Math.sin(a) * wide * 0.72, d = 36 * boost;
            if (last && play.seal) return;
            if (!last && b) {
                const u = clamp((clock - b.at) / b.ms, 0, 1), t = b.hitAt ? (clock - b.hitAt) / 1000 : -1, self = !!b.follow, sx = self ? 0 : b.x < c.x ? -1 : 1, tx = self ? c.x : b.x, ty = self ? top - wide * 0.72 - 58 * boost : b.y - 92 * boost - (i % 2) * 34 * boost;
                if (t > 0.42) return;
                const al = t < 0 ? 1 : 1 - out((t - 0.28) / 0.14), x = lerp(hx, tx + sx * 30 * boost, u * u), y = lerp(hy, ty, u * u);
                g.save(); g.globalAlpha *= al; stamp(g, q, x, y, d * lerp(1, 1.2, u));
                if (t >= 0) { g.font = `700 ${Math.round(18 * boost)}px ${ACTION_TEXT_FONT}`; g.textAlign = !sx ? 'center' : sx > 0 ? 'left' : 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const nx = x + sx * 28 * boost, ny = sx ? y : y - 34 * boost; g.lineWidth = 4 * boost; g.strokeStyle = 'rgba(18,14,24,.85)'; g.strokeText(q.name, nx, ny); g.fillStyle = TEXT[q.element] || '#ffffff'; g.fillText(q.name, nx, ny); }
                g.restore();
                return;
            }
            const k = back((age - i * 0.05) / 0.16);
            if (k > 0.03 && c.state !== 'dead') stamp(g, q, hx, hy + Math.sin(clock / 300 + i) * 2, d * k);
        });
    }

    const each = run => plays.forEach(play => { play.beats.forEach(b => { if (b) run(play, b, play.def.parts[b.i]); }); if (play.seal) run(play, play.seal, null); });
    const phase = b => ({ u: clamp((clock - b.at) / b.ms, 0, 1), t: b.hitAt ? (clock - b.hitAt) / 1000 : (clock - b.at - b.ms) / 1000 - 1e-3 });
    /* Chưa chạm đất thì t âm; vùng bị giải trừ thì không có hitAt, tự tắt */
    const alive = (b, ph) => (b.hitAt ? ph.t < 0.95 : clock - b.at < b.ms + HOLD / 4);
    function draw(g, layer) {
        each((play, b, q) => {
            const ph = phase(b);
            if (!alive(b, ph)) return;
            const t = b.hitAt ? ph.t : Math.min(-1e-3, ph.t);
            if (!q) return (layer === 'ground' ? sealGround : sealOver)(g, play, b, ph.u, t);
            DRAW[q.cat][layer](g, b, ph.u, t, q, play);
        });
    }
    function ground(g, now) {
        clock = now; grounded = now;
        plays = plays.filter(q => clock >= q.at && clock - q.at < (q.sec + 2) * 1000);
        if (!plays.length) return;
        g.save(); try { draw(g, 'ground'); } catch (err) { console.warn(err); } g.restore();
    }
    function over(g, now) {
        if (grounded !== now) clock = now;
        if (!plays.length) return;
        const T = g.getTransform(), dpr = typeof GameQuality !== 'undefined' ? GameQuality.dpr() : window.devicePixelRatio || 1, css = Math.hypot(T.a, T.b) / dpr;
        boost = css > 0 && css < 0.8 ? Math.min(1.5, 0.8 / css) : 1;
        g.save();
        try { plays.forEach(q => troops(g, q)); draw(g, 'over'); plays.forEach(q => badges(g, q)); } catch (err) { console.warn(err); }
        g.restore();
    }

    /* Dựng sẵn tranh của bộ chiêu lúc máy rảnh, để lần bấm R đầu tiên không khựng */
    function warm(def) {
        if (typeof requestIdleCallback !== 'function') return;
        const jobs = [() => K.mon(def.lead.set, def.lead.element, 'to'), ...[...new Set([def.lead, ...def.parts, ...(def.core ? [def.core] : [])].map(q => q.element))].flatMap(el => [() => K.quang(el), () => K.sao(el), () => K.trang(el), () => K.warmTran(el)]),
            ...def.parts.concat(def.core || []).flatMap(q => [() => K.mon(q.set, q.element, 'nho'), () => K.mon(q.set, q.element, 'vua')]), () => K.mon('phat', def.lead.element, 'vua')];
        const run = idle => { while (jobs.length && idle.timeRemaining() > 4) jobs.shift()(); if (jobs.length) requestIdleCallback(run); };
        requestIdleCallback(run);
    }

    /* Biểu tượng ô R: binh khí chủ trên trận pháp, vành chia theo hệ từng chiêu */
    function icon(def, size) {
        const c = document.createElement('canvas'), g = c.getContext('2d'), all = def.core ? [...def.parts, def.core] : def.parts, n = all.length, lead = def.lead, C = K.he(lead.element);
        c.width = c.height = size; g.scale(size / 100, size / 100);
        const bg = g.createRadialGradient(50, 50, 4, 50, 50, 70); bg.addColorStop(0, C.deep); bg.addColorStop(0.6, C.ink); bg.addColorStop(1, '#120b10'); g.fillStyle = bg; g.fillRect(0, 0, 100, 100);
        K.veTran(g, lead.element, 50, 50, 43, 1, 0.3, 0.75);
        g.lineWidth = 5; g.lineCap = 'round'; all.forEach((q, i) => { const a = i * TAU / n - Math.PI / 2; g.strokeStyle = K.he(q.element).glow; g.beginPath(); g.arc(50, 50, 43, a + 0.09, a + TAU / n - 0.09); g.stroke(); });
        const seen = [...new Map(all.map(q => [q.set + q.element, q])).values()].filter(q => q.set !== lead.set).slice(0, 2);
        seen.forEach((q, i) => K.ve(g, q.set, q.element, 50 + (i ? -26 : 26), 22, i ? -2.2 : -0.94, 62, 0.9));
        K.ve(g, lead.set, lead.element, 50, 6, -Math.PI / 2, 88);
        g.strokeStyle = '#f2d68a'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 97, 97);
        return c;
    }

    if (typeof ActionFx !== 'undefined') {
        const { drawGround, drawEffects, reset } = ActionFx;
        ActionFx.drawGround = function (g, now) { const r = drawGround.apply(ActionFx, arguments); ground(g, now); return r; };
        ActionFx.drawEffects = function (g, now) { const r = drawEffects.apply(ActionFx, arguments); over(g, now); return r; };
        ActionFx.reset = function () { plays = []; return reset.apply(ActionFx, arguments); };
    }
    return { begin, beat, seal, land, ground, icon, color, warm, forms: Object.keys(POUR), kets: Object.keys(KET), playing: () => plays.length };
})();
