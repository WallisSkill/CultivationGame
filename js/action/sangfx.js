/* ===========================================================
   HÌNH CỦA TUYỆT KỸ TỰ SÁNG — huy hiệu và nhịp mở của từng chiêu đang mang.
   Hai hồi: mỗi chiêu một nhịp nhanh, rồi màn riêng của lối đánh (tuyetfx.js) từ bầu trời tới cách kết.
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
    /* Dời cả màn, hình lướt theo chứ không nhảy */
    function move(play, x, y) { const b = play.seal; if (b) { b.toX = x; b.toY = y; } }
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
            if (!q && b.toX != null && layer === 'ground') { const k = 0.16; b.x += (b.toX - b.x) * k; b.y += (b.toY - b.y) * k; }
            if (!q) return TuyetFx.draw(layer, g, play, b, b.hitAt ? t : -1, clock, level() !== 'thap');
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
        try { draw(g, 'over'); plays.forEach(q => badges(g, q)); } catch (err) { console.warn(err); }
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
    return { begin, beat, seal, move, land, ground, icon, color, warm, forms: TuyetFx.man, playing: () => plays.length };
})();
