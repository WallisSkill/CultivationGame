/* ===========================================================
   MẶT ĐẤT VÙNG HOANG: nướng từng ô 512 như scenery.js nhưng theo tọa độ cả cõi, nên đổi khung tọa độ không phải vẽ lại.
   - Mỗi ô: nền các quần xã trộn dần theo ranh giới vùng, đường mòn, nước (sông, hồ, biển gộp một hình), vách, cầu, cỏ hoa.
   - Ô dính nơi có tên: vẽ cảnh của nơi đó rồi tan dần mép vào đất hoang.
   - Trong hang động, bí cảnh: vẽ bằng bộ vẽ hầm ngục.
=========================================================== */
function sceneryPeakOf(B) { return Object.keys(SCENERY_BIOMES).find(k => SCENERY_BIOMES[k] === B) || 'meadow'; }

(() => {
    const { rock, roof, post, glow, line } = SCENERY_PEN, P = sceneryPoly, INK = SCENERY_INK;
    /* Núi cao nhiều ngọn, mỗi quần xã một màu đá và lớp phủ */
    Object.entries(SCENERY_BIOMES).forEach(([name, B]) => {
        SCENERY_PAINT[`peak_${name}`] = { ratio: 0.98, draw(g, r) {
            const dark = 'rgba(34,32,40,.46)', one = (x, w, h, tone, by = -4) => {
                g.save(); g.translate(0, by);
                const j = () => (r() - 0.5) * w * 0.09, pts = [[x - w * 0.62, 0], [x - w * 0.53 + j(), -h * 0.2], [x - w * 0.42 + j(), -h * 0.42], [x - w * 0.36 + j(), -h * 0.6], [x - w * 0.2 + j(), -h * 0.82], [x - w * 0.05 + j(), -h], [x + w * 0.09 + j(), -h * 0.93], [x + w * 0.2 + j(), -h * 0.75], [x + w * 0.36 + j(), -h * 0.54], [x + w * 0.45 + j(), -h * 0.3], [x + w * 0.62, 0]];
                rock(g, r, pts, B.rock[tone], dark, 0.75);
                const snow = B.snowy, cap = snow ? ['#ffffff', '#e4eef6'] : B.lava ? ['#ff8a34', '#7a3420'] : [B.cap, `rgb(${B.tuft[0]})`, `rgb(${B.tuft[1]})`];
                if (snow || B.lava) { P(g, [pts[3], pts[4], pts[5], pts[6], pts[7], [x + w * 0.1, -h * 0.68], [x, -h * 0.8], [x - w * 0.12, -h * 0.64], [x - w * 0.2, -h * 0.72]], cap[0], 0.5); }
                /* Nét cun dọc sườn: sáng bên trái, tối bên phải, rồi rêu cỏ bám theo gờ */
                g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
                for (let i = 0; i < 46; i++) { const u = (r() - 0.5) * 1.1, t = r() * 0.86, px = x + u * w * (1 - t * 0.72), py = -h * t, l = 3 + r() * 9; g.strokeStyle = u < 0 ? `rgba(255,250,230,${0.12 + r() * 0.2})` : `rgba(24,20,34,${0.14 + r() * 0.24})`; g.lineWidth = 0.35 + r() * 0.5; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + u * 3, py + l * 0.5, px + u * 5 + (r() - 0.5) * 2, py + l); g.stroke(); }
                if (!snow && !B.lava) for (let i = 0; i < 64; i++) { const t = Math.pow(r(), 1.5) * 0.8, u = (r() - 0.6) * 0.95, px = x + u * w * (1 - t * 0.8), py = -h * t; g.fillStyle = cap[i % 3]; g.globalAlpha = 0.35 + r() * 0.4; for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse(px + q * 0.9, py + q * 0.7, 0.4 + r() * 0.75, 0.3 + r() * 0.45, 0.5, 0, SCENERY_TAU); g.fill(); } }
                g.restore(); g.globalAlpha = 1; g.restore();
            };
            one(-27, 32, 54 + r() * 10, 2, -9); one(27, 34, 60 + r() * 10, 2, -8); one(-9, 38, 84 + r() * 8, 0, -7); one(15, 32, 66 + r() * 8, 0, -5.5); one(-34, 22, 28 + r() * 6, 1, -5); one(34, 24, 32 + r() * 6, 1, -4.5); one(3, 28, 34 + r() * 8, 1, -3.6);
            /* Chân núi: tảng đá lăn và bụi cây che đường chân, không để vết cắt ngang */
            const foot = []; for (let i = 0; i < 30; i++) { const u = (i / 29 - 0.5) * 2; foot.push([u * 46, -2.6 - (1 - u * u) * -1.6 + (r() - 0.5) * 2.4 - Math.abs(u) * 4, r()]); }
            foot.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => {
                if (k < 0.42 || B.bare || B.lava) { const s = 1.6 + r() * 3.2; rock(g, r, [[x - s, y], [x - s * 0.8, y - s * 0.7], [x - s * 0.1, y - s * 1.05], [x + s * 0.75, y - s * 0.6], [x + s, y]], B.rock[Math.floor(r() * 3)], dark, 0.5); return; }
                const s = 2 + r() * 2.6, col = B.snowy ? ['#9fb4bf', '#dbe8ef', '#ffffff'] : [`rgb(${B.bush[0]})`, `rgb(${B.bush[1]})`, `rgb(${B.bush[2]})`]; g.fillStyle = `rgba(${B.ink},.75)`; g.beginPath(); g.ellipse(x, y - s * 0.55, s + 0.5, s * 0.78 + 0.5, 0, 0, SCENERY_TAU); g.fill();
                for (let q = 0; q < 16; q++) { g.fillStyle = col[q < 6 ? 0 : q < 12 ? 1 : 2]; const a = r() * SCENERY_TAU, d = Math.sqrt(r()) * (1 - q * 0.02); g.beginPath(); g.ellipse(x + Math.cos(a) * s * d * 0.9 - q * 0.03 * s, y - s * 0.55 + Math.sin(a) * s * 0.62 * d - q * 0.025 * s, s * 0.26, s * 0.2, 0, 0, SCENERY_TAU); g.fill(); }
            });
            const m = g.createLinearGradient(0, -14, 0, 2); m.addColorStop(0, 'rgba(255,255,255,0)'); m.addColorStop(1, `rgba(${B.air.mist || '236,238,226'},.34)`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = m; g.fillRect(-50, -14, 100, 18); g.globalCompositeOperation = 'source-over';
        } };
    });
    const chest = open => ({ ratio: 0.86, draw(g) {
        glow(g, 0, -34, 46, '255,206,110', open ? 0.25 : 0.5);
        P(g, [[-40, 0], [-42, -30], [42, -30], [40, 0]], '#8a4a26', 2); for (const x of [-40, -13, 9, 34]) { g.fillStyle = '#c99a3e'; g.fillRect(x, -31, 6, 31); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(x, -31, 6, 31); }
        line(g, [[-40, -15], [40, -15]], 'rgba(40,18,8,.7)', 1.2);
        if (open) { P(g, [[-42, -30], [-38, -66], [38, -66], [42, -30]], '#5a2c16', 2); P(g, [[-36, -33], [-33, -60], [33, -60], [36, -33]], '#2a140c', 1); g.fillStyle = '#f0c860'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-28 + i * 7, -31, 5, 3.4, 0, 0, SCENERY_TAU); g.fill(); } }
        else { P(g, [[-43, -29], [-41, -46], [-30, -58], [30, -58], [41, -46], [43, -29]], '#a45c2e', 2); for (const x of [-26, 20]) P(g, [[x, -29], [x + 1, -58], [x + 7, -58], [x + 7, -29]], '#d9ac4a', 1.2); P(g, [[-8, -24], [-8, -38], [8, -38], [8, -24]], '#e8c468', 1.6); g.fillStyle = '#3a2010'; g.beginPath(); g.arc(0, -32, 2.6, 0, SCENERY_TAU); g.fill(); }
    } });
    Object.assign(SCENERY_PAINT, {
        owchest: chest(false), owchest2: chest(true),
        owherb: { ratio: 1.16, draw(g) {
            glow(g, 0, -56, 48, '150,255,190', 0.75); P(g, [[-30, 0], [-24, -9], [24, -9], [30, 0]], '#6e5436', 1.4);
            for (const [a, l, c] of [[-2.7, 38, '#3f8f5a'], [-0.44, 38, '#3f8f5a'], [-2.3, 50, '#58b070'], [-0.84, 50, '#58b070'], [-1.9, 58, '#7fd08c'], [-1.24, 58, '#7fd08c']]) { const x = Math.cos(a) * l, y = -10 + Math.sin(a) * l; g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(x * 0.3 - y * 0.16, y * 0.7, x, y); g.quadraticCurveTo(x * 0.7 + y * 0.1, y * 0.36, 0, -8); g.fill(); g.stroke(); line(g, [[0, -10], [x * 0.82, y * 0.86]], 'rgba(230,255,220,.6)', 0.8); }
            line(g, [[0, -8], [0, -82]], INK, 3.4); line(g, [[0, -8], [0, -82]], '#9fe0a0', 1.8); for (const [x, y, q] of [[0, -88, 8], [-9, -78, 6], [9, -78, 6], [-4, -98, 5.4], [6, -97, 5]]) { g.fillStyle = '#ff6a58'; g.strokeStyle = INK; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, q, 0, SCENERY_TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,220,.9)'; g.beginPath(); g.arc(x - q * 0.3, y - q * 0.35, q * 0.26, 0, SCENERY_TAU); g.fill(); }
        } },
        owshrine: { ratio: 1.02, draw(g) {
            P(g, [[-44, 0], [-41, -10], [41, -10], [44, 0]], '#a59a86', 1.6); g.fillStyle = '#c9bda2'; g.fillRect(-30, -50, 60, 40); g.strokeStyle = INK; g.lineWidth = 1.4; g.strokeRect(-30, -50, 60, 40); g.fillStyle = '#2a1712'; g.fillRect(-15, -42, 30, 32); glow(g, 0, -24, 22, '255,190,90', 0.9);
            g.fillStyle = '#d8b46a'; g.beginPath(); g.ellipse(0, -16, 7, 8, 0, 0, SCENERY_TAU); g.fill(); g.beginPath(); g.arc(0, -27, 5, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); for (const x of [-27, 27]) post(g, x, -10, 5, 42, '#93402e'); roof(g, 42, -49, 30, 26, '#7a5638', '#4c3320');
            g.fillStyle = '#8d8474'; g.fillRect(-9, -6, 18, 8); g.strokeRect(-9, -6, 18, 8); for (const x of [-4, 0, 4]) line(g, [[x, -6], [x, -13]], '#d95a3a', 1);
        } }
    });
})();

const OW_CELL = 512;
const WildGround = Object.assign(Object.create(SceneryGround), {
    arenaMode: true, cells: new Map(), court: null, roads: [], blobs: [], busy: new Set(),

    /* Gom mọi thứ quanh ô để vẽ */
    gather(L, ci, cj) {
        const S = OW_CELL, X = ci * S, Y = cj * S, pad = 300, runs = kind => {
            const out = new Map(), H = OW.HASH;
            for (let i = Math.floor((X - pad) / H); i <= Math.floor((X + S + pad) / H); i++) for (let j = Math.floor((Y - pad) / H); j <= Math.floor((Y + S + pad) / H); j++) for (const r of L.hash[kind].get(i * 4096 + j) || []) { const o = out.get(r.L); if (o) { o[0] = Math.min(o[0], r.i0); o[1] = Math.max(o[1], r.i1); } else out.set(r.L, [r.i0, r.i1]); }
            return [...out].map(([l, [a, b]]) => { l.nm = l.nm || sceneryNormals(l.pts); return { L: l, a: Math.max(0, a - 3), b: Math.min(l.pts.length - 1, b + 3) }; });
        };
        this.busy.clear();
        const mark = (x, y, rx, ry = rx) => { if (x + rx < X - 190 || x - rx > X + S + 190 || y + ry < Y - 190 || y - ry > Y + S + 190) return; for (let i = Math.floor((x - rx) / SCENERY_BUSY); i <= Math.floor((x + rx) / SCENERY_BUSY); i++) for (let j = Math.floor((y - ry) / SCENERY_BUSY); j <= Math.floor((y + ry) / SCENERY_BUSY); j++) { const dx = ((i + 0.5) * SCENERY_BUSY - x) / rx, dy = ((j + 0.5) * SCENERY_BUSY - y) / ry; if (dx * dx + dy * dy <= 1.1) this.busy.add(i * 4096 + j); } };
        const far = [-1e9, -1e9, 1e9, 1e9];
        this.roads = runs('trail').map(q => { const pts = q.L.pts.slice(q.a, q.b + 1), nm = q.L.nm.slice(q.a, q.b + 1); pts.forEach(p => mark(p[0], p[1], q.L.w / 2 + 6)); return { pts, nm, w: q.L.w, stone: false, box: far, cum: q.L.cum[q.a], soil: this.ribbon(q, q.L.w, 9, q.L.s) }; });
        this.water = { runs: runs('river'), lakes: L.lakes.filter(l => l.box[0] < X + S + pad && l.box[2] > X - pad && l.box[1] < Y + S + pad && l.box[3] > Y - pad), sea: [0, 1, 2, 3].filter(k => L.rim(X + S / 2, Y + S / 2) < 1100 && [X, L.W - X - S, Y, L.H - Y - S][k] < 1500) };
        this.water.runs.forEach(q => { for (let i = q.a; i <= q.b; i++) mark(q.L.pts[i][0], q.L.pts[i][1], q.L.w / 2 + 34); });
        this.water.lakes.forEach(l => mark(l.x, l.y, l.rx + 34, l.ry + 34));
        const flats = [], seen = new Set(), add = f => { if (!seen.has(f)) { seen.add(f); flats.push(f); } }, C = OW.CHUNK;
        if (this.water.runs.length || this.water.lakes.length || this.water.sea.length) flats.push({ t: 'owwater', x: X, y: Y, s: 1, box: far });
        this.blobs = [];
        for (let i = Math.floor((X - pad) / C); i <= Math.floor((X + S + pad) / C); i++) for (let j = Math.floor((Y - pad) / C); j <= Math.floor((Y + S + pad) / C); j++) {
            (L.flats.get(i * 4096 + j) || []).forEach(add);
            OpenWild.chunk(i, j).flats.forEach(f => {
                if (f.t === 'clear') { if (seen.has(f)) return; seen.add(f); mark(f.x, f.y, f.rx, f.ry); this.blobs.push({ box: [f.x - f.rx * 1.2, f.y - f.ry * 1.2, f.x + f.rx * 1.2, f.y + f.ry * 1.2], path: sceneryBlob(f.x, f.y, f.rx, f.ry, f.s) }); return; }
                if (f.t === 'pond') mark(f.x, f.y, f.rx + 26, f.ry + 26); if (f.t === 'ruin') mark(f.x, f.y, f.rx + 20, f.ry + 20); add(f);
            });
        }
        flats.forEach(f => { if (f.t === 'ridge') f.pts.forEach(p => { mark(p[0], p[1], f.w / 2 + 12); mark(p[0], p[1] + 60, f.w / 2 + 8); }); });
        this.land = L; this.flatsNow = flats;
    },

    isBusy(x, y) { return this.busy.has(Math.floor(x / SCENERY_BUSY) * 4096 + Math.floor(y / SCENERY_BUSY)) || (this.water.sea.length > 0 && this.land.rim(x, y) < 46); },

    /* Dải theo chỉ số điểm của cả đường nên ô kề nhau khớp mép */
    ribbon(q, w, rough, seed) {
        const p = new Path2D(), { L, a, b } = q, side = (i, s) => { const k = s > 0 ? w / 2 + rough * (Math.sin(i * 0.9 + seed) * 0.5 + Math.sin(i * 2.3 + seed * 1.7) * 0.5) : -(w / 2 + rough * (Math.sin(i * 1.1 + seed * 2.1) * 0.5 + Math.sin(i * 2.7 + seed) * 0.5)); return [L.pts[i][0] + L.nm[i][0] * k, L.pts[i][1] + L.nm[i][1] * k]; };
        for (let i = a; i <= b; i++) { const o = side(i, 1); if (i === a) p.moveTo(o[0], o[1]); else p.lineTo(o[0], o[1]); }
        for (let i = b; i >= a; i--) { const o = side(i, -1); p.lineTo(o[0], o[1]); }
        p.closePath(); return p;
    },

    ruts(g, roads, B) {
        roads.forEach(r => [[-0.2, 5, 0.13], [0.17, 4, 0.12], [0.02, 3, 0.07]].forEach(([k, w, a]) => {
            g.strokeStyle = `rgba(${B.ink},${a})`; g.lineWidth = w; g.setLineDash([46, 26, 18, 40]); g.lineDashOffset = r.cum;
            g.beginPath(); r.pts.forEach((p, i) => { const o = r.w * k; (i ? g.lineTo : g.moveTo).call(g, p[0] + r.nm[i][0] * o, p[1] + r.nm[i][1] * o); }); g.stroke();
        }));
        g.setLineDash([]); g.lineDashOffset = 0;
        const mark = this.land.R.road?.mark; if (mark) roads.forEach(r => mark(g, r, B));
    },
    /* Cỏ hoa vẽ ở lượt sau để một ô chia được ra nhiều khung hình */
    scatter(g, ci, cj, B, X, Y) { if (this.later) this.later.push([ci, cj, B, X, Y]); else SceneryGround.scatter.call(this, g, ci, cj, B, X, Y); },
    fringe(g, roads, B, X, Y) { roads.forEach(q => SceneryGround.fringe.call(this, g, [q], B, X, Y)); },

    site(g, f, B, r, hit) {
        if (f.t === 'owwater') { this.waters(g, B); return; }
        if (f.t === 'bridge' && this.land.R.bridge) { owBridge(g, f, B, this.land.R.bridge); return; }
        SceneryGround.site.call(this, g, f, B, r, hit);
    },

    lakeWater(g, l, B) { const L = this.land; if (l.home == null) l.home = L.region(l.x, l.y).a; return owWater(g, L.places[l.home].biome) || owWater(g, B); },

    seaPath(k, grow) {
        const L = this.land, S = OW_CELL, { x: X, y: Y } = this.flatsNow[0], p = new Path2D(), horiz = k > 1, a = (horiz ? X : Y) - 260, b = a + S + 520; let first = true;
        for (let t = Math.floor(a / 40) * 40; t <= b; t += 40) { const d = L.shoreAt(k, t) + grow + 6 * Math.sin(t / 37), o = k === 0 ? [d, t] : k === 1 ? [L.W - d, t] : k === 2 ? [t, d] : [t, L.H - d]; if (first) p.moveTo(o[0], o[1]); else p.lineTo(o[0], o[1]); first = false; }
        const out = 9000; if (k === 0) { p.lineTo(-out, b); p.lineTo(-out, a); } else if (k === 1) { p.lineTo(L.W + out, b); p.lineTo(L.W + out, a); } else if (k === 2) { p.lineTo(b, -out); p.lineTo(a, -out); } else { p.lineTo(b, L.H + out); p.lineTo(a, L.H + out); }
        p.closePath(); return p;
    },

    /* Nước: mọi hình gộp làm một, viền ngoài kẻ trước rồi tô đè nên cửa sông không có nét cắt ngang */
    waters(g, B) {
        const W = this.water, shapes = (grow, rough) => [...W.runs.map(q => this.ribbon(q, q.L.w + grow * 2, rough, q.L.s)), ...W.lakes.map(l => sceneryBlob(l.x, l.y, l.rx + grow, l.ry + grow * 0.9, l.s, 0.07, 56)), ...W.sea.map(k => this.seaPath(k, grow))];
        const R = this.land.R, fords = () => W.runs.forEach(q => q.L.bridges.forEach(b => { if (b.ford) owFord(this, g, b, q.L.w, B, R.ford); }));
        if (R.gulf) { const o = this.flatsNow[0]; owGulf(this, g, shapes, B, R, o.x, o.y, OW_CELL, this.land.seed); fords(); return; }
        const shore = shapes(20, 9), water = shapes(0, 7), all = new Path2D(); g.lineJoin = 'round';
        g.strokeStyle = `rgba(${B.ink},.4)`; g.lineWidth = 5; shore.forEach(p => g.stroke(p)); g.fillStyle = sceneryTile(g, B, 'road'); shore.forEach(p => g.fill(p));
        g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 6.4; water.forEach(p => g.stroke(p)); g.fillStyle = owWater(g, B); water.forEach(p => { g.fill(p); all.addPath(p); });
        /* Khúc sông đã nằm trong hồ hoặc biển thì thôi kẻ bờ */
        const drown = p => this.land.rim(p[0], p[1]) < 6 || W.lakes.some(l => Math.hypot((p[0] - l.x) / l.rx, (p[1] - l.y) / l.ry) < 0.99);
        const foam = B.lava ? '255,236,150' : '244,253,251', edge = B === SCENERY_BASE ? '18,58,66' : B.ink;
        W.runs.forEach(q => {
            const off = (o, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.lineDashOffset = q.L.cum[q.a]; g.beginPath(); let on = false; for (let i = q.a; i <= q.b; i++) { const p = q.L.pts[i], n = q.L.nm[i], x = p[0] + n[0] * o, y = p[1] + n[1] * o; if (drown([x, y])) { on = false; continue; } (on ? g.lineTo : g.moveTo).call(g, x, y); on = true; } g.stroke(); }, w = q.L.w;
            g.save(); g.clip(this.ribbon(q, w, 7, q.L.s)); g.lineCap = 'butt';
            for (const s of [-1, 1]) { off(s * (w / 2 - 2), `rgba(${edge},.36)`, 26, []); off(s * (w / 2 - 12), `rgba(${foam},.8)`, 2.4, [80, 12, 40, 18]); off(s * (w / 2 - 22), `rgba(${foam},.4)`, 1.4, [30, 34, 14, 50]); }
            off(w * 0.1, `rgba(${foam},.3)`, 1.4, [46, 70]); off(-w * 0.16, `rgba(${foam},.26)`, 1.4, [34, 90]); g.restore(); g.setLineDash([]); g.lineDashOffset = 0;
        });
        /* Hồ và biển: bọt men bờ, rồi rửa lại chỗ sông đổ vào */
        const still = water.slice(W.runs.length);
        if (still.length) {
            g.save(); const c = new Path2D(); still.forEach(p => c.addPath(p)); g.clip(c);
            /* Mỗi hồ một màu nước, theo vùng ở giữa hồ, dù bờ hồ nằm vắt qua hai vùng */
            W.lakes.forEach((l, i) => { g.fillStyle = this.lakeWater(g, l, B); g.fill(water[W.runs.length + i]); });
            for (const [w, col] of [[60, `rgba(${foam},.10)`], [30, `rgba(${foam},.16)`], [9, `rgba(${foam},.55)`]]) { g.strokeStyle = col; g.lineWidth = w; still.forEach(p => g.stroke(p)); }
            g.restore(); g.save(); g.clip(all); g.fillStyle = owWater(g, B); g.globalAlpha = 0.85;
            W.runs.forEach(q => { for (const e of [q.a, q.b]) if (e === 0 || e === q.L.pts.length - 1) {
                const p = q.L.pts[e], lake = W.lakes.find(l => Math.hypot((p[0] - l.x) / l.rx, (p[1] - l.y) / l.ry) < 1), step = e ? -1 : 1; g.fillStyle = g.strokeStyle = lake ? this.lakeWater(g, lake, B) : owWater(g, B);
                g.globalAlpha = 0.9; g.beginPath(); g.ellipse(p[0], p[1], q.L.w * 0.9, q.L.w * 0.9, 0, 0, SCENERY_TAU); g.fill(); if (!lake) continue;
                /* Màu nước hồ loang dần ngược dòng */
                let out = e; while (q.L.pts[out + step] && Math.hypot((q.L.pts[out][0] - lake.x) / lake.rx, (q.L.pts[out][1] - lake.y) / lake.ry) < 1.02) out += step;
                g.lineWidth = q.L.w + 16; g.lineCap = 'butt'; const seg = (a, b, al) => { g.globalAlpha = al; g.beginPath(); for (let i = a; i !== b + step && q.L.pts[i]; i += step) (i === a ? g.moveTo : g.lineTo).call(g, q.L.pts[i][0], q.L.pts[i][1]); g.stroke(); };
                seg(e, out, 1); for (let k = 0; k < 14; k++) seg(out + step * k, out + step * (k + 1), 1 - (k + 0.5) / 14);
            } }); g.restore(); g.globalAlpha = 1;
        }
        /* Bãi đá lội */
        W.runs.forEach(q => q.L.bridges.forEach(b => {
            if (!b.ford || R.ford !== 'slab') return; const nx = -Math.sin(b.a), ny = Math.cos(b.a), w = q.L.w, r = sceneryRand(b.x + b.y);
            g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = 0.5; g.fillStyle = sceneryTile(g, B, 'road'); g.fill(sceneryBlob(0, 0, b.half + 16, w / 2 + 14, 2, 0.12)); g.restore(); g.globalAlpha = 1;
            for (let o = -w / 2 - 14; o <= w / 2 + 14; o += 27) for (const s of [-1, 0, 1]) this.slab(g, b.x + nx * o + Math.cos(b.a) * s * 36 + (r() - 0.5) * 12, b.y + ny * o + Math.sin(b.a) * s * 36 + (r() - 0.5) * 8, 15 + r() * 6, 9 + r() * 4, r);
        }));
        if (R.ford !== 'slab') fords();
        /* Đá và bụi men bờ */
        const put = [];
        W.runs.forEach(q => { for (let i = q.a; i <= q.b; i++) for (const s of [-1, 1]) {
            const k = owHash(i, s, q.L.key); if (k < 0.42) continue; const p = q.L.pts[i], n = q.L.nm[i], o = s * (q.L.w / 2 + 11 + owHash(i, s, 3) * 13), x = p[0] + n[0] * o, y = p[1] + n[1] * o + 8;
            if (drown([x, y - 8]) || q.L.bridges.some(b => Math.hypot(b.x - p[0], b.y - p[1]) < 92) || W.runs.some(t => t !== q && this.land.near('river', x, y)?.d < t.L.w / 2)) continue; put.push([x, y, 12 + owHash(i, s, 4) * 30, k > 0.86, i * 7 + s]);
        } });
        /* Bờ hồ và bờ biển */
        const wet = (x, y) => this.land.near('river', x, y)?.d < 96;
        W.lakes.forEach(l => { for (let i = 0; i < 64; i++) { const a = i / 64 * SCENERY_TAU, k = owHash(i, l.s, 8), x = l.x + Math.cos(a) * (l.rx * 1.02 + 16), y = l.y + Math.sin(a) * (l.ry * 1.02 + 13) + 8; if (k > 0.34 && !wet(x, y)) put.push([x, y, 16 + owHash(i, l.s, 9) * 34, k > 0.88, i * 5 + 1]); } });
        W.sea.forEach(k => { const o = this.flatsNow[0], h = k > 1; for (let t = Math.floor((h ? o.x : o.y) / 46 - 3) * 46, e = (h ? o.x : o.y) + OW_CELL + 140; t < e; t += 46) { const q = owHash(t, k, 12); if (q < 0.5) continue; const d = this.land.shoreAt(k, t) + 18 + owHash(t, k, 13) * 26, x = k === 0 ? d : k === 1 ? this.land.W - d : t, y = k === 2 ? d : k === 3 ? this.land.H - d : t; if (!wet(x, y)) put.push([x, y, 12 + owHash(t, k, 14) * 36, q > 0.92, t & 255]); } });
        put.sort((a, b) => a[1] - b[1]).forEach(p => (p[3] ? this.bush(g, p[0], p[1], 40, B, sceneryRand(p[4])) : this.rock(g, p[0], p[1], p[2], B, sceneryRand(p[4]))));
    }
});

const OpenGround = {
    cells: new Map(), res: 1,

    canvas(n, size) { const w = this[`w${n}`] = this[`w${n}`] || document.createElement('canvas'); if (w.width !== size) w.width = w.height = size; const g = w.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return [w, g]; },
    clear() { this.cells.clear(); this.fresh = 40; },

    /* Mặt nạ mờ dần: f(x, y) trả 0..1, lấy mẫu thưa rồi kéo giãn; mép ô kề nhau khớp vì lấy theo tọa độ cõi */
    mask(X, Y, f) {
        const N = 10, S = OW_CELL, q = S / 8, c = this.m = this.m || Object.assign(document.createElement('canvas'), { width: N, height: N }), g = c.getContext('2d'), d = g.createImageData(N, N);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d.data[(j * N + i) * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, f(X + (i - 0.5) * q, Y + (j - 0.5) * q))));
        g.putImageData(d, 0, 0); return c;
    },

    ready(B) { return SceneryGround.ready(B) && ['shrub1', 'shrub2', 'shrub3', 'shrub4'].map(n => MapArt.settled(n)).every(Boolean); },

    wildSet(L, place) { WildGround.layout = { biome: place.biome, flats: WildGround.flatsNow, solids: [], wild: true }; WildGround.id = place.id; WildGround.seed = L.seed; WildGround.res = this.res; },

    /* Nướng một ô theo từng chặng; mỗi lần yield là nhường khung hình. Kết quả ở canvas của công việc */
    *stages(ci, cj, job) {
        const S = OW_CELL, size = Math.round(S * this.res), k = size / S, X = ci * S, Y = cj * S, K = OpenWorld.pocket, P = OpenWorld.here(), [out, g] = this.canvas(job.n, size), W = WildGround;
        if (K) {
            const x = X - P.x0, y = Y - P.y0; W.layout = { biome: K.biome, dark: K.dark, flats: [], dungeon: true }; W.fakeD = K.T.dungeon; W.id = K.spot.base; W.seed = 7; W.res = this.res;
            g.setTransform(k, 0, 0, k, -x * k, -y * k); W.paintDungeon(g, x, y, S, K.biome); W.fakeD = null; job.out = out; return;
        }
        const L = OpenWorld.land(), inset = Math.min(X - P.x0, Y - P.y0, P.x1 - X - S, P.y1 - Y - S), touch = X < P.x1 + 110 && X + S > P.x0 - 110 && Y < P.y1 + 110 && Y + S > P.y0 - 110, clipped = (c, fn, ox = X, oy = Y) => { c.setTransform(k, 0, 0, k, -ox * k, -oy * k); c.save(); c.beginPath(); c.rect(ox, oy, S, S); c.clip(); fn(); c.restore(); };
        const layer = function* (c, place) {
            const later = []; W.gather(L, ci, cj); this.wildSet(L, place); W.later = later; try { clipped(c, () => W.paint(c, ci, cj)); } finally { W.later = null; }
            for (let i = 0; i < later.length; i += 3) { yield; W.gather(L, ci, cj); this.wildSet(L, place); clipped(c, () => later.slice(i, i + 3).forEach(a => SceneryGround.scatter.call(W, c, ...a))); }
        }.bind(this);
        if (inset < 130) {
            /* Các quần xã có mặt trong ô */
            const at = (x, y) => { const r = L.region(x, y), t = (r.db - r.da) / 2, w = t < 340 ? 0.5 - t / 680 : 0; return [r.a, r.b, w]; }, set = new Map();
            for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const [a, b, w] = at(X + i * S / 4, Y + j * S / 4); for (const n of w > 0 ? [a, b] : [a]) { const p = L.places[n], o = set.get(p.biome); if (!o || p.i < o.i) set.set(p.biome, p); } }
            const list = [...set.values()].sort((a, b) => a.i - b.i), use = list.filter(p => this.ready(p.biome)); job.stale = use.length < list.length; if (!use.length) use.push(P);
            yield* layer(g, use[0]);
            for (let n = 1; n < use.length; n++) {
                yield; const [c2, g2] = this.canvas(job.n + 1, size), kinds = use.slice(0, n + 1).map(p => p.biome); yield* layer(g2, use[n]);
                g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'destination-in'; g2.imageSmoothingQuality = 'high';
                g2.drawImage(this.mask(X, Y, (x, y) => { const [a, b, w] = at(x, y), A = L.places[a].biome, B = L.places[b].biome, mine = (A === use[n].biome ? 1 - w : 0) + (B === use[n].biome ? w : 0), all = (kinds.includes(A) ? 1 - w : 0) + (kinds.includes(B) ? w : 0); return all > 0 ? mine / all : 0; }), -size / 8, -size / 8, size * 10 / 8, size * 10 / 8);
                g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c2, 0, 0);
            }
        }
        if (touch) {
            if (inset < 130) yield;
            const x = X - P.x0, y = Y - P.y0, whole = inset >= 130, [c2, g2] = whole ? [out, g] : this.canvas(job.n + 1, size);
            OpenWorld.painting = false; SceneryGround.res = this.res; clipped(g2, () => SceneryGround.paint(g2, ci - P.x0 / S, cj - P.y0 / S), x, y);
            if (!whole) {
                g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'destination-in'; g2.imageSmoothingQuality = 'high'; const hard = P.loc.type === 'dungeon' ? 50 : 150;
                g2.drawImage(this.mask(X, Y, (a, b) => (Math.min(a - P.x0, P.x1 - a, b - P.y0, P.y1 - b) + 20 + (owNoise(a / 130, b / 130, 5) - 0.5) * 150) / hard), -size / 8, -size / 8, size * 10 / 8, size * 10 / 8);
                g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c2, 0, 0);
            }
        }
        job.out = out;
    },
    /* Chạy tiếp một công việc trong ms cho phép; xong thì cất vào bộ nhớ ô */
    advance(job, ms) {
        const from = performance.now(); OpenWorld.painting = true;
        try { do { OpenWorld.painting = true; if (job.it.next().done) { this.keep(job); return true; } } while (performance.now() - from < ms); } finally { OpenWorld.painting = false; }
        return false;
    },
    start(ci, cj, n) { const job = { key: ci * 65536 + cj, ci, cj, n, sig: `${this.sig}|${state.location}|${this.res}`, stale: false }; job.it = this.stages(ci, cj, job); return job; },
    keep(job) {
        const src = job.out; let c = null; this.cells.delete(job.key);
        while (this.cells.size >= (this.room || 24)) { const old = this.cells.keys().next().value; c = this.cells.get(old); this.cells.delete(old); }
        if (!c || c.width !== src.width) { c = document.createElement('canvas'); c.width = c.height = src.width; }
        c.getContext('2d', { alpha: false }).drawImage(src, 0, 0); c.stale = job.stale; c.at = performance.now(); this.cells.set(job.key, c); return c;
    },

    cell(ci, cj) {
        const key = ci * 65536 + cj, c = this.cells.get(key);
        if (c && !(c.stale && c.at + 900 < performance.now())) { this.cells.delete(key); this.cells.set(key, c); return c; }
        /* Ô đang nướng dở ở nền thì làm nốt, không vẽ lại từ đầu */
        const job = this.job?.key === key ? this.job : this.start(ci, cj, 0); if (job === this.job) this.job = null;
        this.advance(job, 1e9); return this.cells.get(key);
    },

    /* Nhuộm sẵn nền của các quần xã gần đây, từng chút một; bỏ mẫu lâu không dùng */
    warm(L, x, y, g, ms) {
        if (!this.warmList || performance.now() - this.warmAt > 1500) {
            this.warmAt = performance.now(); const near = L.places.map(p => [L.rectDist(p, x, y), p]).sort((a, b) => a[0] - b[0]).slice(0, 4);
            this.warmList = [...new Set(near.map(q => q[1].biome))].flatMap(B => [['ground', 768], ['road', 768], ['water', 768]].map(([slot, w]) => [B, slot, w]));
            if (MapArt.pats.size > 22) [...MapArt.pats].filter(([, p]) => p.at && performance.now() - p.at > 45000).sort((a, b) => a[1].at - b[1].at).slice(0, MapArt.pats.size - 18).forEach(([q]) => MapArt.pats.delete(q));
            sceneryBeat++;
        }
        for (const [B, slot, w] of this.warmList) { const own = slot === 'water' && owRealm().waterRamp, ramp = own || B[`${slot}Ramp`]; if (!ramp || slot === 'water' && owRealm().gulf) continue; const j = MapArt.gradeJob(g, own ? 'water' : B[slot], w, ramp, { road: 0.5, ground: 0.82 }[slot] || 1); if (j && !j.done) { j.step(ms); return true; } }
        return false;
    },

    /* Trả false khi ảnh nền chưa về: cánh đồng dùng nét vẽ cũ */
    draw(F, g) {
        const L = OpenWorld.land(), P = OpenWorld.here(), layout = sceneState.decor?.layout;
        if (!this.asked) { this.asked = true; [...new Set(L.places.map(p => p.biome))].forEach(B => { SceneryGround.ready(B); B.wildKinds.forEach(q => MapArt.names(q[0]).forEach(n => MapArt.need(n))); }); ['cave', 'lantern', 'house', 'table', 'pot'].forEach(q => MapArt.names(q).forEach(n => MapArt.need(n))); }
        if (!layout || ![this.ready(P.biome), SceneryGround.placeReady(layout)].every(Boolean)) return false;
        const before = SceneryGround.key; if (!SceneryGround.begin(F)) return false;
        const S = OW_CELL, Q = sceneryQuality(), res = Math.min(2.5, Math.max(0.5, Math.ceil((F.scaleNow || 1) * 4 - 0.2) / 4)), sig = `${OpenWorld.locked().map(p => p.id).join()}|${!!OpenWorld.pocket}`;
        if (res !== this.res || sig !== this.sig || L !== this.land) { this.res = res; this.sig = sig; this.land = L; this.job = null; this.clear(); }
        /* Cảnh của nơi đang đứng vừa đổi (lộ đường ra ổ quái...): bỏ các ô thuộc nơi đó */
        if (before !== SceneryGround.key && before) [...this.cells.keys()].forEach(q => { const i = Math.round(q / 65536), j = q - i * 65536; if (i * S < P.x1 + 110 && i * S + S > P.x0 - 110 && j * S < P.y1 + 110 && j * S + S > P.y0 - 110) this.cells.delete(q); });
        const cx = F.cam.x + P.x0, cy = F.cam.y + P.y0, x0 = Math.floor((cx - 4) / S), y0 = Math.floor((cy - 4) / S), x1 = Math.floor((cx + F.viewWorldW + 4) / S), y1 = Math.floor((cy + F.viewWorldH + 4) / S);
        this.room = Math.max((x1 - x0 + 3) * (y1 - y0 + 3) + 2, Math.floor(Q.mb * 1048576 / (4 * (S * res) ** 2)));
        const from = performance.now(), budget = this.fresh > 0 ? 1e9 : Q.light ? 9 : 12, has = (i, j) => { const c = this.cells.get(i * 65536 + j); return !!c && !(c.stale && c.at + 900 < from); };
        this.fresh = Math.max(0, (this.fresh || 0) - 1); let late = 0;
        for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
            const x = i * S - P.x0, y = j * S - P.y0;
            if (!has(i, j) && performance.now() - from > budget) { late++; g.fillStyle = OpenWorld.pocket ? '#14110f' : L.places[L.region(i * S + S / 2, j * S + S / 2).a].biome.mini.ground; g.fillRect(x, y, S + 1, S + 1); continue; }
            g.drawImage(this.cell(i, j), x, y, S + 0.6, S + 0.6);
        }
        this.late = late;
        /* Nướng trước ô viền, ưu tiên phía đang đi tới */
        const calm = performance.now() - from < budget * 0.35, slice = Q.light ? 4 : 5;
        if (this.job && this.job.sig !== `${sig}|${state.location}|${res}`) this.job = null;
        if (calm && this.job) { if (this.advance(this.job, slice)) this.job = null; }
        else if (calm && !this.warm(L, cx + F.viewWorldW / 2, cy + F.viewWorldH / 2, g, slice) || calm && F.player.flying) {
            const vx = Math.sign(Math.round(F.player.vx / 60)), vy = Math.sign(Math.round(F.player.vy / 60)); let best = null, bs = -1e9;
            for (let i = x0 - 1; i <= x1 + 1; i++) for (let j = y0 - 1; j <= y1 + 1; j++) { if (has(i, j)) continue; const s = (i < x0 ? -vx : i > x1 ? vx : 0) + (j < y0 ? -vy : j > y1 ? vy : 0); if (s > bs) { bs = s; best = [i, j]; } }
            if (best) this.job = this.start(best[0], best[1], 2);
        }
        return true;
    },

    /* Sông trôi trong tầm nhìn */
    flow(F, g, now) {
        const L = OpenWorld.land(), P = OpenWorld.here(), seen = new Set(), H = OW.HASH, x = F.cam.x + P.x0, y = F.cam.y + P.y0;
        if (!sceneryQuality().ripple || OpenWorld.pocket) return;
        const U = L.R.gulf; g.strokeStyle = 'rgba(236,250,246,.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
        for (let i = Math.floor(x / H); i <= Math.floor((x + F.viewWorldW) / H); i++) for (let j = Math.floor(y / H); j <= Math.floor((y + F.viewWorldH) / H); j++) for (const r of L.hash.river.get(i * 4096 + j) || []) for (let n = r.i0; n < r.i1; n++) {
            const k = r.L.key * 5000 + n; if (n % 2 || seen.has(k)) continue; seen.add(k); const a = r.L.pts[n], b = r.L.pts[Math.min(r.L.pts.length - 1, n + 2)], t = (now / 1500 + n * 0.37) % 1, off = Math.sin(n * 2.4) * r.L.w * 0.32, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, px = a[0] + dx * t - dy / d * off - P.x0, py = a[1] + dy * t + dx / d * off - P.y0;
            if (U) { if (n % 6) continue; const s = (now / 9000 + n * 0.37) % 1, w = 190 + (n * 37) % 120; g.globalAlpha = U.drift * Math.sin(s * Math.PI); g.drawImage(SceneryAir.puff(U.mist), a[0] - P.x0 + dx / d * (s - 0.5) * 320 - w / 2, a[1] - P.y0 + 16 + dy / d * (s - 0.5) * 320 - w * 0.2, w, w * 0.4); continue; }
            g.globalAlpha = Math.sin(t * Math.PI); g.beginPath(); g.moveTo(px - dx / d * 13, py - dy / d * 13); g.quadraticCurveTo(px - dy / d * 5, py + dx / d * 5, px + dx / d * 13, py + dy / d * 13); g.stroke();
        }
        g.globalAlpha = 1;
    },

    sky(R, B) { if (!R.air) return B.air; const m = R.sky = R.sky || new Map(); if (!m.has(B)) m.set(B, { ...B.air, ...R.air }); return m.get(B); },

    /* Ánh sáng, hạt bay theo quần xã đang đứng, đổi dần khi sang vùng khác */
    air(F) {
        if (OpenWorld.pocket) return OpenWorld.pocket.biome.air;
        const L = OpenWorld.land(), [X, Y] = OpenWorld.world(F.player.x, F.player.y), inside = !OpenWorld.outside(F.player.x, F.player.y), want = inside ? SceneryGround.layout.biome.air : this.sky(L.R, L.places[L.region(X, Y).a].biome), now = performance.now();
        if (!this.airTo) { this.airTo = this.airFrom = want; this.airAt = -1e9; }
        if (want !== this.airTo) { this.airFrom = this.airMix || this.airTo; this.airTo = want; this.airAt = now; }
        const t = Math.min(1, (now - this.airAt) / 2600); if (t >= 1) return (this.airMix = this.airTo);
        const step = Math.floor(t * 16) / 16; if (this.airMix?.step === step && this.airMix.to === want) return this.airMix;
        const A = this.airFrom, B = this.airTo, n = (a, b) => a + (b - a) * step, c = (a, b) => { const p = String(a || b).split(',').map(Number), q = String(b || a).split(',').map(Number); return p.map((v, i) => Math.round(n(v, q[i]))).join(','); }, late = step > 0.5 ? B : A;
        return (this.airMix = { ...late, step, to: want, sun: c(A.sun, B.sun), sunA: n(A.sunA, B.sunA), shade: c(A.shade, B.shade), shadeA: n(A.shadeA, B.shadeA), n: Math.round(late.n * Math.abs(step - 0.5) * 2) });
    },

    /* Kết giới: màn sáng quanh nơi chưa vào được, bên trong mù đặc */
    barrier(F, g, now) {
        const P = OpenWorld.here(); if (OpenWorld.pocket) return;
        OpenWorld.locked().forEach(p => {
            const x0 = p.x0 - P.x0 - 110, y0 = p.y0 - P.y0 - 110, x1 = p.x1 - P.x0 + 110, y1 = p.y1 - P.y0 + 110, c = F.cam, R = 260;
            if (x1 < c.x - 60 || x0 > c.x + F.viewWorldW + 60 || y1 < c.y - 60 || y0 > c.y + F.viewWorldH + 60) return;
            const story = (state.realmIndex || 0) >= p.loc.minR, rgb = story ? '150,206,255' : '255,196,104', deep = story ? '26,40,66' : '58,34,26', box = (d, r) => { g.beginPath(); g.roundRect(x0 + d, y0 + d, x1 - x0 - d * 2, y1 - y0 - d * 2, Math.max(10, r)); };
            g.save(); const steps = sceneryQuality().light ? 10 : 24; g.fillStyle = `rgba(${deep},${(1 - Math.pow(0.1, 1 / steps)).toFixed(3)})`; for (let i = 0; i < steps; i++) { box(i * 340 / steps, R - i * 230 / steps); g.fill(); }
            const m = SceneryAir.puff(story ? '206,226,250' : '244,214,170'); for (let i = 0; i < 16; i++) { const a = ((i * 0.618 + now / 90000) % 1), b = (i * 0.755) % 1, x = c.x + a * F.viewWorldW, y = c.y + b * F.viewWorldH; if (x > x0 + 130 && x < x1 - 130 && y > y0 + 90 && y < y1 - 90) { g.globalAlpha = 0.22; g.drawImage(m, x - 260, y - 120, 520, 240); } }
            g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; const beat = 0.6 + 0.4 * Math.sin(now / 700);
            for (const [d, w, a] of [[0, 30, 0.12], [0, 12, 0.24], [0, 3.4, 0.95], [22, 1.6, 0.6]]) { box(d, R - d); g.strokeStyle = `rgba(${rgb},${a * (0.7 + beat * 0.3)})`; g.lineWidth = w; g.stroke(); }
            /* Phù văn chạy dọc màn sáng và cột sáng bốc lên */
            const run = (ax, ay, bx, by) => { const len = Math.hypot(bx - ax, by - ay), n = Math.floor(len / 92); for (let i = 0; i <= n; i++) { const t = ((i + (now / 9000) % 1) / n) % 1, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (!F.inView(x, y, 60)) continue; const h = 60 + 34 * Math.sin(i * 2.1 + now / 600), d = g.createLinearGradient(0, y - h, 0, y); d.addColorStop(0, `rgba(${rgb},0)`); d.addColorStop(1, `rgba(${rgb},.42)`); g.fillStyle = d; g.fillRect(x - 13, y - h, 26, h); g.fillStyle = `rgba(${rgb},.95)`; g.font = "bold 20px 'Noto Serif',serif"; g.textAlign = 'center'; g.fillText('封禁天地玄黃'[i % 6], x, y - 12); } };
            run(x0 + R, y0, x1 - R, y0); run(x0 + R, y1, x1 - R, y1); run(x0, y0 + R, x0, y1 - R); run(x1, y0 + R, x1, y1 - R); g.restore();
            const pl = F.player, nx = Math.max(x0, Math.min(x1, pl.x)), ny = Math.max(y0, Math.min(y1, pl.y)); if (Math.hypot(nx - pl.x, ny - pl.y) < 620) { F.label(g, OpenWorld.lockReason(p.loc), nx, ny - 74, '#e8dcc4', 13); F.label(g, `Kết giới ${p.loc.name}`, nx, ny - 98, story ? '#cfe6ff' : '#ffe0a0', 17, true); }
        });
    }
};
SceneryGround.dropPocket = () => OpenGround.clear();

if (typeof window !== 'undefined') Object.assign(window, { OpenGround, WildGround });
