/* ===========================================================
   PHÁP QUANG — lớp hào quang chung cho mọi chiêu thức, gắn ngoài ActionFx (sau skillfx.js), không đổi sát thương hay tầm đánh.
   - Pháp trận dưới chân lúc ra chiêu: hai tầng xoay ngược nhau, chữ của hành, bậc chiêu càng cao trận càng lớn và nhiều nét.
   - Dải sáng theo sau mọi vật bay; chớp sao và vết ấn của hành in trên đất chỗ trúng (nứt lửa, băng hoa, dây leo, khe đất, lôi văn).
   - Mỗi cú nổ, mỗi vật bay là một ngọn đèn thật và một gợn khúc xạ (ThienQuang).
   - Chiêu bậc cao: trời đất tối đi một nhịp, pháp tướng khổng lồ hiện sau lưng người ra chiêu.
   Mức đồ họa Thấp: chỉ còn pháp trận.
=========================================================== */
const PHAP_QUANG = { sigilMs: 950, markMs: 2300, starMs: 260, trail: 13, marks: 26, sigils: 14, bigTier: 3 };
const PHAP_QUANG_EL = {
    kim: { c: '#ffd25a', hot: '#fff6d2', ch: '金', star: 8 }, moc: { c: '#3cf09c', hot: '#dcffe6', ch: '木', star: 6 }, thuy: { c: '#4ab8ff', hot: '#dcf4ff', ch: '水', star: 6 },
    hoa: { c: '#ff7a26', hot: '#ffe6b0', ch: '火', star: 5 }, tho: { c: '#e8a850', hot: '#fff0cc', ch: '土', star: 4 }, hon: { c: '#c06cff', hot: '#f4deff', ch: '道', star: 9 }
};

const PhapQuang = (() => {
    const TAU = Math.PI * 2, cache = new Map();
    let sigils = [], marks = [], stars = [], giants = [], trails = new Map(), clockNow = 0;
    const up = e => (e && ActionFx.liftOf ? ActionFx.liftOf(e) : 0);
    const low = () => typeof GameQuality !== 'undefined' && GameQuality.level() === 'thap';
    const tq = () => (typeof ThienQuang !== 'undefined' && ThienQuang.active ? ThienQuang : null);
    const KEY = { Kim: 'kim', 'Mộc': 'moc', 'Thủy': 'thuy', 'Hỏa': 'hoa', 'Thổ': 'tho', 'Hỗn Nguyên': 'hon' };
    const elOf = v => { const e = Array.isArray(v) ? (v.length > 2 ? 'Hỗn Nguyên' : v[0]) : v; return KEY[e] || KEY[ActionFx.elementOf(e)] || 'kim'; };
    const make = (key, size, paint) => {
        let c = cache.get(key);
        if (!c) { c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.translate(size / 2, size / 2); g.lineCap = g.lineJoin = 'round'; paint(g, size / 2); cache.set(key, c); }
        return c;
    };
    const rnd = seed => { let s = seed * 7919 + 17; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

    /* ---------- hình nướng sẵn ---------- */
    const ring = (g, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
    const TRIGRAM = ['111', '110', '101', '100', '011', '010', '001', '000'];
    function sigilOuter(el, rich) {
        const E = PHAP_QUANG_EL[el];
        return make(`so|${el}|${rich}`, 512, (g, R) => {
            g.shadowColor = E.c; g.shadowBlur = 14;
            ring(g, R * 0.93, 4, E.hot); ring(g, R * 0.86, 1.6, E.c); ring(g, R * 0.7, 2.4, E.c);
            for (let i = 0; i < 72; i++) { g.save(); g.rotate(i * TAU / 72); g.strokeStyle = E.c; g.lineWidth = i % 6 ? 1.2 : 3; g.beginPath(); g.moveTo(0, -R * 0.86); g.lineTo(0, -R * (i % 6 ? 0.835 : 0.8)); g.stroke(); g.restore(); }
            /* Bát quái chạy quanh vành, xen chữ của hành */
            for (let i = 0; i < 8; i++) {
                g.save(); g.rotate(i * TAU / 8); g.translate(0, -R * 0.78); g.fillStyle = E.hot;
                TRIGRAM[i].split('').forEach((b, k) => { const y = -9 + k * 9; if (b === '1') g.fillRect(-17, y, 34, 4.6); else { g.fillRect(-17, y, 14, 4.6); g.fillRect(3, y, 14, 4.6); } });
                g.restore();
                if (!rich) continue;
                g.save(); g.rotate((i + 0.5) * TAU / 8); g.translate(0, -R * 0.78); g.fillStyle = E.c; g.font = '700 30px "Noto Serif SC","Songti SC","SimSun",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('天地玄黃宇宙洪荒'[i], 0, 0); g.restore();
            }
        });
    }
    function sigilInner(el, rich) {
        const E = PHAP_QUANG_EL[el];
        return make(`si|${el}|${rich}`, 384, (g, R) => {
            g.shadowColor = E.c; g.shadowBlur = 12;
            const halo = g.createRadialGradient(0, 0, 0, 0, 0, R); halo.addColorStop(0, `${E.c}88`); halo.addColorStop(0.6, `${E.c}22`); halo.addColorStop(1, `${E.c}00`);
            g.fillStyle = halo; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
            ring(g, R * 0.92, 2.4, E.hot); ring(g, R * 0.42, 2, E.c);
            const n = E.star, skip = n > 6 ? 3 : n > 4 ? 2 : 1;
            [0, rich ? 0.5 : 0].forEach((turn, k) => {
                if (k && !rich) return;
                g.strokeStyle = k ? E.c : E.hot; g.lineWidth = k ? 1.6 : 2.6; g.beginPath();
                for (let s = 0; s < (n % skip ? 1 : skip); s++) for (let i = 0; i <= n; i++) { const a = ((i * skip + s) / n + turn / n) * TAU - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); }
                g.stroke();
            });
            g.fillStyle = E.hot; g.font = `700 ${Math.round(R * 0.56)}px "Noto Serif SC","Songti SC","SimSun",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(E.ch, 0, R * 0.03);
        });
    }
    const under = () => make('under', 128, (g, R) => { const d = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R); d.addColorStop(0, 'rgba(8,8,22,.9)'); d.addColorStop(0.72, 'rgba(8,8,22,.7)'); d.addColorStop(1, 'rgba(8,8,22,0)'); g.fillStyle = d; g.fillRect(-R, -R, R * 2, R * 2); });
    /* Chớp sao: nhiều tia dài ngắn khác nhau, nét như ánh gươm */
    function starArt(el) {
        const E = PHAP_QUANG_EL[el];
        return make(`st|${el}`, 256, (g, R) => {
            const r = rnd(el.length * 31 + el.charCodeAt(0)), core = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.5);
            core.addColorStop(0, `${E.hot}ee`); core.addColorStop(0.22, `${E.c}bb`); core.addColorStop(1, `${E.c}00`);
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 18; i++) {
                const len = R * (i % 3 ? 0.35 + r() * 0.35 : 0.75 + r() * 0.24), w = i % 3 ? 3 : 6;
                g.save(); g.rotate(i * TAU / 18 + (r() - 0.5) * 0.2);
                const p = g.createLinearGradient(0, 0, 0, -len); p.addColorStop(0, E.hot); p.addColorStop(0.35, `${E.c}ee`); p.addColorStop(1, `${E.c}00`);
                g.fillStyle = p; g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, -len); g.lineTo(w, 0); g.fill(); g.restore();
            }
            g.fillStyle = core; g.beginPath(); g.arc(0, 0, R * 0.5, 0, TAU); g.fill();
        });
    }
    /* Vết ấn trên đất, mỗi hành một kiểu; bốn dáng để không lặp */
    function crack(g, r, x, y, a, len, w, split) {
        g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
        const n = 5; let px = x, py = y;
        for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * len / n; py += Math.sin(a) * len / n; g.lineTo(px, py); if (split && r() < 0.5) { g.stroke(); crack(g, r, px, py, a + (r() < 0.5 ? 0.8 : -0.8), len * 0.42, w * 0.55, false); g.lineWidth = w; g.beginPath(); g.moveTo(px, py); } }
        g.stroke();
    }
    function markArt(el, v) {
        const E = PHAP_QUANG_EL[el];
        return make(`mk|${el}|${v}`, 256, (g, R) => {
            const r = rnd(v * 97 + el.charCodeAt(0) * 3 + 5), burn = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.8);
            burn.addColorStop(0, `${E.c}66`); burn.addColorStop(0.5, `${E.c}22`); burn.addColorStop(1, `${E.c}00`);
            g.fillStyle = burn; g.beginPath(); g.arc(0, 0, R * 0.8, 0, TAU); g.fill();
            g.shadowColor = E.c; g.shadowBlur = 10; g.strokeStyle = E.hot;
            if (el === 'thuy') {
                /* Băng hoa sáu cánh */
                for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6 + v * 0.3); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R * 0.78); g.stroke(); g.lineWidth = 2; for (let k = 1; k < 5; k++) { const y = -R * 0.16 * k - 6, w = R * (0.26 - k * 0.04); g.beginPath(); g.moveTo(-w, y - w * 0.7); g.lineTo(0, y); g.lineTo(w, y - w * 0.7); g.stroke(); } g.restore(); }
            } else if (el === 'moc') {
                for (let i = 0; i < 7; i++) {
                    const a = i * TAU / 7 + r() * 0.5, len = R * (0.5 + r() * 0.3), bend = (r() - 0.5) * 1.6, mx = Math.cos(a + bend) * len * 0.6, my = Math.sin(a + bend) * len * 0.6, ex = Math.cos(a) * len, ey = Math.sin(a) * len;
                    g.strokeStyle = E.c; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
                    g.fillStyle = E.hot; for (const [q, s] of [[0.55, 9], [0.8, 7], [1, 11]]) { const x = (1 - q) * (1 - q) * 0 + 2 * (1 - q) * q * mx + q * q * ex, y = 2 * (1 - q) * q * my + q * q * ey; g.save(); g.translate(x, y); g.rotate(a + r() * 2); g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.7, 0, 0, s); g.quadraticCurveTo(-s * 0.7, 0, 0, -s); g.fill(); g.restore(); }
                }
            } else if (el === 'kim') {
                /* Kiếm ngân: các vệt chém đan nhau */
                for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6 + r() * 0.3, len = R * (0.55 + r() * 0.35); g.save(); g.rotate(a); g.fillStyle = i % 2 ? E.c : E.hot; g.beginPath(); g.moveTo(-len, 0); g.quadraticCurveTo(0, -5, len, 0); g.quadraticCurveTo(0, 5, -len, 0); g.fill(); g.restore(); }
            } else if (el === 'hon') {
                for (let i = 0; i < 3; i++) { g.lineWidth = 3 - i * 0.6; g.strokeStyle = i ? E.c : E.hot; g.beginPath(); for (let t = 0; t < 40; t++) { const a = t * 0.24 + i * TAU / 3, q = R * 0.02 * t; g[t ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); }
            } else {
                const n = el === 'hoa' ? 9 : 7;
                for (let i = 0; i < n; i++) crack(g, r, 0, 0, i * TAU / n + r() * 0.4, R * (0.55 + r() * 0.3), el === 'hoa' ? 3.4 : 5, true);
            }
        });
    }

    /* ---------- ghi nhận ---------- */
    const light = (x, y, el, r, k, ms) => tq()?.spark(x, y, PHAP_QUANG_EL[el].c, r, k, ms);
    function impact(x, y, radius, el, soft = false) {
        const now = clockNow, R = Math.max(18, radius || 40);
        light(x, y - 16, el, 130 + R * 2.1, soft ? 0.7 : 1.15, soft ? 260 : 520);
        if (low()) return;
        const near = stars.filter(s => Math.hypot(s.x - x, s.y - y) < 40).length;
        if (near < 2) stars.push({ x, y: y - 14, r: Math.min(150, 30 + R * 0.95), el, at: now, turn: (x * 13 + y * 7) % 6 });
        if (stars.length > 24) stars.shift();
        if (soft || R < 34 || marks.some(m => now - m.at < 500 && Math.hypot(m.x - x, m.y - y) < R * 0.6)) return;
        marks.push({ x, y, r: Math.min(190, R * 1.05), el, at: now, v: Math.floor(Math.abs(x * 3 + y)) % 4, turn: (x + y) % 6 });
        if (marks.length > PHAP_QUANG.marks) marks.shift();
        if (R >= 56) tq()?.shock(x, y - 10, Math.min(0.55, R / 260), Math.min(0.8, 0.22 + R / 260), 560);
    }
    function cue(c, def) {
        const el = elOf(def.elements || def.element), tier = def.tier || 0, foe = c.side === 'foe', big = tier >= PHAP_QUANG.bigTier;
        sigils.push({ c, x: c.x, y: c.y - up(c), el, r: 58 + tier * 13 + (big ? 26 : 0), at: clockNow, ms: PHAP_QUANG.sigilMs + tier * 110, rich: tier > 1, foe });
        if (sigils.length > PHAP_QUANG.sigils) sigils.shift();
        light(c.x, c.y - 30 - up(c), el, 230 + tier * 45, 0.6 + tier * 0.06, 620 + tier * 90);
        if (low() || !big) return;
        tq()?.hush(foe ? 0.35 : 0.62, 1150 + tier * 90);
        tq()?.shock(c.x, c.y - 30, 0.5, 0.9, 800);
        giants.push({ c, el, at: clockNow, ms: 1250 + tier * 80, k: 3.1 + tier * 0.22 });
        if (giants.length > 3) giants.shift();
    }

    /* ---------- vẽ ---------- */
    const flat = (g, art, x, y, r, turn, squash = 0.56) => { g.save(); g.translate(x, y); g.scale(1, squash); g.rotate(turn); g.drawImage(art, -r, -r, r * 2, r * 2); g.restore(); };
    function ground(g, now) {
        clockNow = now;
        marks = marks.filter(m => now - m.at < PHAP_QUANG.markMs);
        sigils = sigils.filter(s => now - s.at < s.ms);
        if (!marks.length && !sigils.length) return;
        g.save();
        g.imageSmoothingEnabled = true;
        marks.forEach(m => {
            const k = (now - m.at) / PHAP_QUANG.markMs, r = m.r * (0.6 + 0.4 * Math.min(1, k * 14));
            /* Vết cháy sẫm ở dưới, nét sáng nguội dần ở trên */
            g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.34 * (1 - k); g.fillStyle = '#0c0a12';
            g.beginPath(); g.ellipse(m.x, m.y, r * 0.72, r * 0.4, 0, 0, TAU); g.fill();
            g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.pow(1 - k, 1.6);
            flat(g, markArt(m.el, m.v), m.x, m.y, r, m.turn);
        });
        sigils.forEach(s => {
            if (s.c && s.c.state !== 'dead' && Math.hypot(s.c.x - s.x, s.c.y - s.y) < 170) { s.x = s.c.x; s.y = s.c.y - up(s.c); }
            const k = (now - s.at) / s.ms, open = 1 - Math.pow(1 - Math.min(1, k * 4.2), 3), a = Math.min(1, (1 - k) * 2.6) * (s.foe ? 0.5 : 0.9), r = s.r * (0.3 + 0.7 * open) * (1 + k * 0.06);
            /* Lót một lớp tối để màu của hành nổi cả trên nền đá sáng */
            g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.62; flat(g, under(), s.x, s.y, r * 1.08, 0);
            g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.82;
            flat(g, sigilOuter(s.el, s.rich), s.x, s.y, r, now / 900);
            flat(g, sigilInner(s.el, s.rich), s.x, s.y, r * 0.66, -now / 620);
            /* Hạt sáng bốc thẳng từ vành trận */
            if (low()) return;
            g.fillStyle = PHAP_QUANG_EL[s.el].hot;
            for (let i = 0; i < 10; i++) { const q = (k * 1.7 + i * 0.137) % 1, an = i * 2.399 + s.at; g.globalAlpha = a * (1 - q) * 0.8; g.fillRect(s.x + Math.cos(an) * r * 0.86 - 1, s.y + Math.sin(an) * r * 0.48 - q * 74 - 9, 2, 5 + 9 * (1 - q)); }
        });
        g.restore();
    }
    /* Pháp tướng: bóng khổng lồ của chính người ra chiêu, nhạt và sáng, đứng sau lưng */
    function giant(g, now) {
        giants = giants.filter(q => now - q.at < q.ms && q.c && q.c.state !== 'dead');
        if (!giants.length || typeof ActionSprites === 'undefined') return;
        g.save();
        giants.forEach(q => {
            const E = PHAP_QUANG_EL[q.el], k = (now - q.at) / q.ms, a = Math.sin(Math.PI * Math.min(1, k * 1.05)), fig = ActionSprites.figureOf(q.c, now);
            const rec = fig && ActionSprites.frameFor(fig, { state: 'idle', t: now / 1000, facing: Math.PI / 2 });
            if (!rec?.canvas || rec.blank) return;
            const s = q.k * (0.86 + 0.14 * Math.min(1, k * 5)), x = q.c.x, y = q.c.y - up(q.c) + 16 + (1 - a) * 22, w = rec.fw * s, h = rec.fh * s;
            g.globalCompositeOperation = 'lighter';
            const back = g.createRadialGradient(x, y - rec.height * s * 0.6, 0, x, y - rec.height * s * 0.6, rec.height * s * 0.75);
            back.addColorStop(0, `${E.c}5a`); back.addColorStop(1, `${E.c}00`);
            g.globalAlpha = a * 0.6; g.fillStyle = back; g.fillRect(x - w, y - h * 1.2, w * 2, h * 1.4);
            g.imageSmoothingEnabled = true;
            g.globalCompositeOperation = 'source-over';
            g.globalAlpha = a * 0.46; g.drawImage(ActionSprites.tinted(rec.canvas, E.c, rec.key), x - rec.ax * s, y - rec.ay * s, w, h);
            g.imageSmoothingEnabled = false;
            g.globalAlpha = a * 0.5; g.drawImage(rec.canvas, x - rec.ax * s, y - rec.ay * s, w, h);
            g.globalCompositeOperation = 'lighter';
            g.globalAlpha = a * 0.4; g.drawImage(ActionSprites.tinted(rec.canvas, E.hot, rec.key), x - rec.ax * s, y - rec.ay * s, w, h);
        });
        g.restore();
    }
    function trail(g, p, now) {
        if (low()) return;
        let t = trails.get(p);
        if (!t) { t = { pts: [], el: elOf(p.elements || p.element || p.skill?.element) }; trails.set(p, t); }
        t.at = now;
        const last = t.pts[t.pts.length - 1];
        if (!last || Math.hypot(p.x - last[0], p.y - last[1]) > 7) { t.pts.push([p.x, p.y]); if (t.pts.length > PHAP_QUANG.trail) t.pts.shift(); }
        const n = t.pts.length;
        if (n < 3) return;
        const E = PHAP_QUANG_EL[t.el], wide = Math.max(4, Math.min(20, (p.r || p.radius || 12) * 0.8));
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const [w, c, a] of [[1.9, E.c, 0.2], [1, E.c, 0.5], [0.36, E.hot, 0.9]]) {
            g.globalAlpha = a; g.fillStyle = c; g.beginPath();
            const side = [];
            for (let i = 0; i < n; i++) {
                const [x, y] = t.pts[i], [ax, ay] = t.pts[Math.max(0, i - 1)], [bx, by] = t.pts[Math.min(n - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, q = wide * w * 0.5 * Math.pow(i / (n - 1), 1.3), nx = -(by - ay) / l * q, ny = (bx - ax) / l * q;
                g[i ? 'lineTo' : 'moveTo'](x + nx, y + ny); side.push([x - nx, y - ny]);
            }
            side.reverse().forEach(([x, y]) => g.lineTo(x, y));
            g.fill();
        }
        g.restore();
    }
    function over(g, now) {
        stars = stars.filter(s => now - s.at < PHAP_QUANG.starMs);
        if (trails.size) trails.forEach((t, p) => { if (now - t.at > 90) trails.delete(p); });
        if (!stars.length) return;
        g.save();
        g.globalCompositeOperation = 'lighter';
        stars.forEach(s => { const k = (now - s.at) / PHAP_QUANG.starMs, r = s.r * (0.45 + 0.75 * Math.sqrt(Math.max(0, k))); g.globalAlpha = Math.pow(Math.max(0, 1 - k), 1.4); g.save(); g.translate(s.x, s.y); g.rotate(s.turn + k * 0.25); g.drawImage(starArt(s.el), -r, -r, r * 2, r * 2); g.restore(); });
        g.restore();
    }

    /* ---------- gắn vào ActionFx ---------- */
    function install() {
        const F = typeof ActionFx !== 'undefined' && ActionFx;
        if (!F || F.__phapQuang) return;
        F.__phapQuang = true;
        const { spawn, impact: hit, castCue, drawGround, drawProjectile, drawEffects, reset } = F;
        let inside = false;
        const once = (note, run) => { if (inside) return run(); inside = true; try { note(); } catch (err) { console.warn(err); } try { return run(); } finally { inside = false; } };
        F.spawn = function (kind, x, y, opts = {}) {
            return once(() => {
                const el = elOf(opts.elements || opts.element);
                if (kind === 'explosion') impact(x, y, opts.radius || 50, el);
                else if (kind === 'impact') impact(x, y, opts.radius || 26, el, !opts.radius);
                else if (kind === 'crit' || (kind === 'hit' && opts.crit)) impact(x, y, 44, el, true);
                else if (kind === 'hit') light(x, y - 16, el, 120, 0.4, 200);
                else if (kind === 'sword_burst') impact(x, y, 96, 'kim');
                else if (kind === 'chain' || kind === 'lightning_chain') (opts.points || [{ x: opts.x2 ?? x, y: opts.y2 ?? y }]).slice(0, 6).forEach(q => impact(q.x, q.y, 30, el, true));
                else if (kind === 'beam') { light(x, y, el, 200, 0.8, 200); light(opts.x2 ?? x, opts.y2 ?? y, el, 200, 0.8, 200); }
                else if (kind === 'levelup' || kind === 'level_up') { light(x, y - 40, 'kim', 420, 1.1, 1200); sigils.push({ x, y, el: 'kim', r: 96, at: clockNow, ms: 1500, rich: true }); }
                else if (kind === 'heal') light(x, y - 20, 'moc', 170, 0.45, 420);
            }, () => {
                /* Nhát chém của người đang bay phải ở ngang người, không nằm dưới đất */
                const p = kind === 'slash' && typeof ActionField !== 'undefined' && ActionField.player, h = p && !p.dp && Math.hypot(p.x - x, p.y - y) < 70 ? up(p) : 0;
                return h ? spawn.call(F, kind, x, y - h, opts) : spawn.apply(F, arguments);
            });
        };
        F.impact = function (fx, x, y, opts = {}) { return once(() => impact(x, y, opts.radius || 28, elOf(opts.elements || opts.element), !opts.radius), () => hit.apply(F, arguments)); };
        F.castCue = function (c, def) { if (c && def) cue(c, def); return castCue?.apply(F, arguments); };
        F.drawGround = function (g, now) { ground(g, now); const out = drawGround.apply(F, arguments); giant(g, now); return out; };
        F.drawProjectile = function (g, p, now) {
            /* Chiêu phóng từ trên không: rời tay ở độ cao của người rồi chúi dần xuống đích */
            const h = p.owner && !p.owner.dp ? up(p.owner) : 0, k = h > 4 ? Math.max(0, 1 - (p.traveled || 0) / 260) : 0;
            if (k) { g.save(); g.translate(0, -h * k); }
            trail(g, p, now);
            const out = drawProjectile.apply(F, arguments);
            if (k) g.restore();
            return out;
        };
        F.drawEffects = function (g, now) { const out = drawEffects.apply(F, arguments); over(g, now); return out; };
        F.reset = function () { sigils = []; marks = []; stars = []; giants = []; trails.clear(); return reset?.apply(F, arguments); };
    }
    install();
    return { ground, cue, impact, sigil: el => ({ outer: sigilOuter(el, true), inner: sigilInner(el, true) }) };
})();
if (typeof window !== 'undefined') window.PhapQuang = PhapQuang;
