/* ===========================================================
   THẾ GIỚI MỞ: mỗi cõi là một dải đất liền, nơi có tên chỉ là mốc trên đó.
   - Tọa độ cõi = tọa độ Thiên Hạ Đồ x OW.K. Mọi hệ cũ (điểm chức năng, ổ quái, linh mạch, vòng an toàn, sự kiện) vẫn tính
     theo tọa độ riêng của state.location; gốc tọa độ đó đặt trên đất cõi (place.x0, place.y0).
   - state.location luôn là nơi có tên gần nhất mà người chơi vào được. Đi qua đường giữa hai nơi thì đổi khung (rebase):
     mọi vật đang có được dời theo, không màn chờ. Đường giữa luôn ở xa cả hai nơi nên không nhìn thấy gì đổi.
   - Sông, dãy núi, rừng, đầm chạy theo ranh giới tự nhiên giữa các vùng; đường mòn chỉ để dẫn hướng.
   File này: hình thế của cõi, va chạm, tìm đường, đổi khung. Vẽ: openground.js. Cây đá, quái, kỳ ẩn: openwild.js. Bản đồ: openmap.js.
=========================================================== */
/* K, bề rộng sông, tốc độ bay... theo từng cõi: openrealms.js */
const OW = { get K() { return owRealm().K; }, SNAP: 1536, CHUNK: 1536, GRID: 384, NAV: 256, HASH: 512, HYST: 250, STEP: 34, SAVE_MS: 4000 };

/* Không truyền gì: người chơi có đang đứng trên đất mở không (trong gian động phủ thì không). Truyền một nơi: nơi đó có thuộc cõi mở không */
function owOn(loc = null) {
    if (!loc) { if (sceneState.room) return false; loc = currentLocation(); }
    return !!loc && !loc.seatOnly && !!OW_REALMS[loc.world];
}

function owHash(x, y, s = 0) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
}
/* Nhiễu trơn 0..1 */
function owNoise(x, y, s = 0) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const p = owHash(i, j, s), q = owHash(i + 1, j, s), r = owHash(i, j + 1, s), t = owHash(i + 1, j + 1, s);
    return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b;
}
function owMeasure(L) {
    L.cum = [0];
    for (let i = 1; i < L.pts.length; i++) L.cum.push(L.cum[i - 1] + Math.hypot(L.pts[i][0] - L.pts[i - 1][0], L.pts[i][1] - L.pts[i - 1][1]));
    L.len = L.cum[L.cum.length - 1];
    return L;
}

/* ---------- hình thế một cõi: dựng một lần, cố định theo hạt giống ---------- */
class OpenLand {
    constructor(id) {
        const tier = WORLD_TIERS.find(w => w.id === id);
        const K = (this.R = owRealm(id)).K;
        this.id = id; this.seed = hashText(`open:${id}`) % 100000;
        this.W = (tier.mapW || MAP_W) * K; this.H = (tier.mapH || MAP_H) * K;
        this.places = Object.values(LOCATIONS).filter(l => l.world === id && !l.seatOnly).map((loc, i) => {
            const [w, h] = sceneSizeFor(loc), snap = v => Math.round(v / OW.SNAP) * OW.SNAP;
            const x0 = snap(loc.x * K - w / 2), y0 = snap(loc.y * K - h / 2);
            return { i, id: loc.id, loc, w, h, x0, y0, x1: x0 + w, y1: y0 + h, cx: x0 + w / 2, cy: y0 + h / 2, exits: [], biome: sceneryBiome(loc.id) };
        });
        this.rects = Float64Array.from(this.places.flatMap(p => [p.x0, p.y0, p.x1, p.y1]));
        this.byId = Object.fromEntries(this.places.map(p => [p.id, p]));
        this.at = { a: 0, b: 0, da: 0, db: 0 };
        this.rivers = []; this.trails = []; this.ridges = []; this.lakes = []; this.bridges = []; this.blocks = new Map();
        this.belts = [];
        this.hash = { river: new Map(), trail: new Map() };
        /* Tường trời quanh Lăng Tiêu (tuthienmon.js): dựng trước để sông, đường, núi, kỳ ẩn đều biết mà tránh */
        this.rao = raoDung(this);
        this.border(); this.layRoads(); this.layRidges(); this.navGrid();
    }

    rectDist(p, x, y) { return Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.y0 - y, 0, y - p.y1)); }

    /* Vùng của điểm: a nơi gần nhất, b nơi kế; mép vùng uốn theo nhiễu nên không thẳng băng */
    region(x, y) {
        /* Chạy hàng trăm nghìn lần lúc dựng cõi: so bình phương khoảng cách trên mảng số, chỉ khai căn ở cuối */
        const B = this.rects, n = B.length, R = this.at; let da = 1e18;
        for (let i = 0; i < n; i += 4) { const dx = x < B[i] ? B[i] - x : x > B[i + 2] ? x - B[i + 2] : 0, dy = y < B[i + 1] ? B[i + 1] - y : y > B[i + 3] ? y - B[i + 3] : 0, d = dx * dx + dy * dy; if (d < da) da = d; }
        const k = Math.min(1, Math.sqrt(da) / 1500), s = this.seed;
        const X = x + ((owNoise(x / 4600, y / 4600, s) - 0.5) * 2100 + (owNoise(x / 1250, y / 1250, s + 1) - 0.5) * 520) * k;
        const Y = y + ((owNoise(x / 4600, y / 4600, s + 2) - 0.5) * 2100 + (owNoise(x / 1250, y / 1250, s + 3) - 0.5) * 520) * k;
        let a = R.a, b = R.b, db = 1e18; da = 1e18;
        for (let i = 0; i < n; i += 4) {
            const dx = X < B[i] ? B[i] - X : X > B[i + 2] ? X - B[i + 2] : 0, dy = Y < B[i + 1] ? B[i + 1] - Y : Y > B[i + 3] ? Y - B[i + 3] : 0, d = dx * dx + dy * dy;
            if (d < da) { db = da; b = a; da = d; a = i >> 2; } else if (d < db) { db = d; b = i >> 2; }
        }
        R.a = a; R.b = b; R.da = Math.sqrt(da); R.db = Math.min(1e9, Math.sqrt(db));
        return R;
    }

    /* Khoảng vào bờ: âm là đã ra biển */
    shoreAt(side, t) { return 420 + owNoise(t / 1500, side * 7.7, this.seed + 9) * 620 + owNoise(t / 310, side * 3.3, this.seed + 10) * 150; }
    rim(x, y) { return Math.min(x - this.shoreAt(0, y), this.W - x - this.shoreAt(1, y), y - this.shoreAt(2, x), this.H - y - this.shoreAt(3, x)); }

    put(map, x, y, pad, item) {
        const S = OW.HASH;
        for (let i = Math.floor((x - pad) / S); i <= Math.floor((x + pad) / S); i++) for (let j = Math.floor((y - pad) / S); j <= Math.floor((y + pad) / S); j++) {
            const k = i * 4096 + j; let c = map.get(k); if (!c) map.set(k, c = []);
            const last = c[c.length - 1];
            /* Các đoạn liền nhau của một dòng gộp thành khúc [đầu, cuối] */
            if (last && last.L === item.L && item.i <= last.i1 + 1) last.i1 = Math.max(last.i1, item.i); else c.push({ L: item.L, i0: item.i, i1: item.i });
        }
    }
    index(kind, L) { L.pts.forEach((p, i) => this.put(this.hash[kind], p[0], p[1], 300, { L, i })); }

    /* Đoạn gần nhất của sông hoặc đường, đúng trong tầm 300 */
    near(kind, x, y) {
        const c = this.hash[kind].get(Math.floor(x / OW.HASH) * 4096 + Math.floor(y / OW.HASH));
        if (!c) return null;
        let best = null, bd = 1e9;
        for (const r of c) for (let i = Math.max(1, r.i0); i <= r.i1; i++) {
            const a = r.L.pts[i - 1], b = r.L.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
            if (d < bd) { bd = d; best = { L: r.L, i }; }
        }
        if (best) best.d = bd;
        return best;
    }

    /* Ranh giới giữa hai vùng thành đường gấp khúc trơn; mỗi ranh giới là sông, dãy núi, dải rừng hoặc đầm */
    border() {
        const G = OW.GRID, nx = Math.floor(this.W / G) + 1, ny = Math.floor(this.H / G) + 1, lab = new Uint8Array(nx * ny), pairs = new Map(), W = nx + 2;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) lab[j * nx + i] = this.region(i * G, j * G).a;
        const add = (a, b, u, v) => { const k = a < b ? a * 256 + b : b * 256 + a; let m = pairs.get(k); if (!m) pairs.set(k, m = new Map()); for (const [p, q] of [[u, v], [v, u]]) { const l = m.get(p); if (l) l.push(q); else m.set(p, [q]); } };
        const id = (i, j) => (j + 1) * W + i + 1;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const a = lab[j * nx + i];
            if (i + 1 < nx && lab[j * nx + i + 1] !== a) add(a, lab[j * nx + i + 1], id(i, j - 1), id(i, j));
            if (j + 1 < ny && lab[(j + 1) * nx + i] !== a) add(a, lab[(j + 1) * nx + i], id(i - 1, j), id(i, j));
        }
        const at = v => [(v % W - 0.5) * G, (Math.floor(v / W) - 0.5) * G], ends = new Map(), rivers = [];
        [...pairs.entries()].sort((a, b) => a[0] - b[0]).forEach(([k, m]) => {
            const a = this.places[k >> 8], b = this.places[k & 255], h = owHash(k, 1, this.seed), hard = B => !!(B.snowy || B.lava || B.bare);
            const type = this.R.belt(h, hard(a.biome) || hard(b.biome));
            while (m.size) {
                /* Bắt đầu từ đầu mút, hết đầu mút thì là vòng kín */
                let v = [...m.keys()].find(q => m.get(q).length === 1) ?? m.keys().next().value; const chain = [v];
                for (;;) { const l = m.get(v); if (!l || !l.length) { m.delete(v); break; } const w = l.pop(), back = m.get(w); if (!l.length) m.delete(v); back.splice(back.indexOf(v), 1); if (!back.length) m.delete(w); chain.push(w); v = w; }
                if (chain.length < 5) continue;
                let P = chain.map(at);
                for (let n = 0; n < 6; n++) P = P.map((p, i) => (i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4] : p));
                /* Uốn khúc: lệch theo nhiễu dọc dòng, hai đầu giữ nguyên để các nhánh gặp nhau đúng chỗ */
                let pts = scenerySmooth(P, false, OW.STEP); const nm = sceneryNormals(pts), last = pts.length - 1;
                pts = pts.map((p, i) => { const e = Math.min(1, i / 26, (last - i) / 26), o = e * ((owNoise(i / 19, k * 3.7, this.seed + 6) - 0.5) * 620 + (owNoise(i / 7, k * 1.9, this.seed + 7) - 0.5) * 90); return [p[0] + nm[i][0] * o, p[1] + nm[i][1] * o]; });
                for (let n = 0; n < 22; n++) pts = pts.map((p, i) => (i && i < last ? [(pts[i - 1][0] + p[0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + p[1] * 2 + pts[i + 1][1]) / 4] : p));
                const line = { type, pts, a, b, ends: [chain[0], chain[chain.length - 1]], key: k };
                if (type === 'river') { rivers.push(line); line.ends.forEach(e => ends.set(e, (ends.get(e) || 0) + 1)); } else this.belts.push(line);
            }
        });
        rivers.forEach(L => {
            /* Cắt phần ra ngoài bờ biển; đầu sông cụt giữa đất liền thành hồ */
            let a = 0, b = L.pts.length - 1;
            while (a < b && this.rim(...L.pts[a]) < -260) a++;
            while (b > a && this.rim(...L.pts[b]) < -260) b--;
            if (b - a < 24) return;
            const cutA = a > 0, cutB = b < L.pts.length - 1;
            L.pts = L.pts.slice(a, b + 1); L.w = this.R.riverW * (0.86 + owHash(L.key, 5, this.seed) * 0.4); L.bridges = []; L.s = (L.key % 97) / 7; owMeasure(L);
            [[cutA, L.ends[0], L.pts[0]], [cutB, L.ends[1], L.pts[L.pts.length - 1]]].forEach(([cut, e, p]) => { if (!cut && ends.get(e) === 1 && this.rim(...p) > 700) this.lakes.push({ t: 'lake', x: p[0], y: p[1], rx: 470 + owHash(e, 2, 7) * 150, ry: 260 + owHash(e, 3, 7) * 70, s: e % 9 }); });
            this.rivers.push(L); this.index('river', L);
        });
        /* Hai đầu sông cụt sát nhau thì chung một hồ lớn, không thành hai hồ chồng mép */
        for (let i = 0; i < this.lakes.length; i++) for (let j = i + 1; j < this.lakes.length; j++) {
            const a = this.lakes[i], b = this.lakes[j]; if (Math.hypot(a.x - b.x, a.y - b.y) > 1250) continue;
            Object.assign(a, { rx: Math.max(a.rx, b.rx) + Math.abs(a.x - b.x) * 0.5 + 60, ry: Math.max(a.ry, b.ry) + Math.abs(a.y - b.y) * 0.5 + 40, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); this.lakes.splice(j--, 1);
        }
        this.lakes.forEach(l => { l.box = [l.x - l.rx - 130, l.y - l.ry - 110, l.x + l.rx + 130, l.y + l.ry + 130]; });
    }

    /* A* trên lưới thô. from/to: danh sách [ô, giá]; cost(i): 0 là chặn */
    search(from, to, cost, near) {
        const C = this.nc, R = this.nr, best = this.gScore || (this.gScore = new Float32Array(C * R)), prev = this.gPrev || (this.gPrev = new Int32Array(C * R));
        best.fill(1e9); const goals = new Map(to), nx = near[0], ny = near[1], nr = near[2], h = i => { const x = i % C - nx, y = Math.floor(i / C) - ny; return Math.max(0, Math.sqrt(x * x + y * y) * 0.5 - nr); };
        /* Đống nhỏ nhất trên hai mảng số song song: HF giá, HI ô */
        const HF = this.hF || (this.hF = []), HI = this.hI || (this.hI = []); let size = 0;
        const push = (i, f) => { let k = size++; while (k) { const p = (k - 1) >> 1; if (HF[p] <= f) break; HF[k] = HF[p]; HI[k] = HI[p]; k = p; } HF[k] = f; HI[k] = i; };
        const drop = () => { const f = HF[--size], i = HI[size]; if (!size) return; let k = 0; for (;;) { let m = k, v = f; const l = k * 2 + 1, r = l + 1; if (l < size && HF[l] < v) { m = l; v = HF[l]; } if (r < size && HF[r] < v) m = r; if (m === k) break; HF[k] = HF[m]; HI[k] = HI[m]; k = m; } HF[k] = f; HI[k] = i; };
        from.forEach(([i, c]) => { if (i >= 0 && c < best[i]) { best[i] = c; prev[i] = -1; push(i, c + h(i)); } });
        let end = -1, endCost = 1e9;
        while (size) {
            const f = HF[0], i = HI[0], g = best[i]; drop();
            if (f >= endCost) break;
            if (f > g + h(i) + 1e-3) continue;
            if (goals.has(i) && g + goals.get(i) < endCost) { end = i; endCost = g + goals.get(i); }
            const x = i % C, y = Math.floor(i / C);
            for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
                if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= C || Y >= R) continue;
                const n = Y * C + X, c = cost(n); if (!c || (dx && dy && (!cost(y * C + X) || !cost(Y * C + x)))) continue;
                const t = g + c * (dx && dy ? 1.414 : 1); if (t < best[n] - 1e-3) { best[n] = t; prev[n] = i; push(n, t + h(n)); }
            }
        }
        if (end < 0) return null;
        const out = []; for (let i = end; i >= 0; i = prev[i]) out.push(i); return out.reverse();
    }

    cellOf(x, y) { const i = Math.floor(x / OW.NAV), j = Math.floor(y / OW.NAV); return i < 0 || j < 0 || i >= this.nc || j >= this.nr ? -1 : j * this.nc + i; }
    cellAt(c) { return [(c % this.nc + 0.5) * OW.NAV, (Math.floor(c / this.nc) + 0.5) * OW.NAV]; }

    /* Đường mòn theo các lối nối trên Thiên Hạ Đồ: vòng tránh nơi khác, ít qua sông, chỗ qua sông có cầu */
    layRoads() {
        const N = OW.NAV, C = this.nc = Math.ceil(this.W / N), R = this.nr = Math.ceil(this.H / N), base = new Float32Array(C * R), wet = new Uint8Array(C * R), S = this.seed;
        /* Khoảng vào bờ chỉ phụ thuộc hàng hoặc cột: tính sẵn mỗi hàng, mỗi cột một lần */
        const B = this.rects, mid = k => (k + 0.5) * N, shore = (n, a, b) => Array.from({ length: n }, (_, k) => [this.shoreAt(a, mid(k)), this.shoreAt(b, mid(k))]), row = shore(R, 0, 1), col = shore(C, 2, 3);
        for (let j = 0, i = 0; j < R; j++) for (let c = 0; c < C; c++, i++) {
            const x = mid(c), y = mid(j); let d = 1e18;
            for (let q = 0; q < B.length && d >= 4e4; q += 4) { const dx = x < B[q] ? B[q] - x : x > B[q + 2] ? x - B[q + 2] : 0, dy = y < B[q + 1] ? B[q + 1] - y : y > B[q + 3] ? y - B[q + 3] : 0, e = dx * dx + dy * dy; if (e < d) d = e; }
            const rim = Math.min(x - row[j][0], this.W - x - row[j][1], y - col[c][0], this.H - y - col[c][1]);
            base[i] = d < 4e4 || rim < 420 || raoGan(this, x, y, 210) || this.lakes.some(l => Math.hypot((x - l.x) / (l.rx + 260), (y - l.y) / (l.ry + 260)) < 1) ? 0 : 0.8 + owNoise(x / 1900, y / 1900, S + 5) * 1.5;
        }
        this.rivers.forEach(L => L.pts.forEach(p => { const c = this.cellOf(p[0], p[1]); if (c >= 0) wet[c] = 1; }));
        this.wet = wet; this.base = base;
        const road = new Uint8Array(C * R), open = new Uint8Array(C * R), cost = i => (base[i] ? (wet[i] && !open[i] ? 9 : road[i] ? 0.5 : base[i]) : 0);
        /* Vành ô sát ngoài một nơi; hầm ngục chỉ có cửa phía nam */
        const ring = p => {
            const out = [], push = (x, y, nx, ny) => { const c = this.cellOf(x + nx * 330, y + ny * 330); if (c >= 0 && base[c]) out.push({ c, x, y, nx, ny, e: p.exits.find(e => Math.hypot(e.x - x, e.y - y) < 60) }); };
            const m = 700; p.exits.forEach(e => push(e.x, e.y, e.nx, e.ny));
            if (p.loc.type === 'dungeon') { push(p.cx, p.y1, 0, 1); return out; }
            /* Lăng Tiêu và bốn thành: đường cõi nối thẳng vào cửa thành */
            if (raoNoi(p.loc)) { raoCua(p.loc).forEach(q => push(p.x0 + q.x, p.y0 + q.y, q.nx, q.ny)); return out; }
            for (let x = p.x0 + m; x <= p.x1 - m; x += 200) { push(x, p.y0, 0, -1); push(x, p.y1, 0, 1); }
            for (let y = p.y0 + m; y <= p.y1 - m; y += 200) { push(p.x0, y, -1, 0); push(p.x1, y, 1, 0); }
            return out;
        };
        /* Điểm của đường có trước theo ô: đường sau đi chung ô thì đi đúng vệt cũ, không thành hai vệt song song */
        const trod = new Map(), links = [], seen = new Set();
        this.places.forEach(p => p.loc.links.forEach(id => { const q = this.byId[id], k = [p.id, id].sort().join('|'); if (q && !seen.has(k)) { seen.add(k); links.push([p, q, this.rectDist(p, q.cx, q.cy)]); } }));
        links.sort((a, b) => a[2] - b[2]).forEach(([p, q], n) => {
            const A = ring(p), B = ring(q), price = e => (e.e ? 0 : 3.4), key = l => l.map(e => [e.c, price(e)]).sort((x, y) => y[1] - x[1]);
            const path = this.search(key(A), key(B), cost, [q.cx / N, q.cy / N, Math.max(q.w, q.h) / N * 0.5]);
            if (!path) return;
            const exit = (P, l, c) => { const e = l.filter(o => o.c === c).sort((x, y) => price(x) - price(y))[0]; let k = P.exits.find(o => Math.hypot(o.x - e.x, o.y - e.y) < 60); if (!k) P.exits.push(k = { x: e.x, y: e.y, nx: e.nx, ny: e.ny }); return k; };
            const a = exit(p, A, path[0]), b = exit(q, B, path[path.length - 1]), cells = path.map(c => this.cellAt(c));
            let P = [[a.x - a.nx * 90, a.y - a.ny * 90], [a.x + a.nx * 190, a.y + a.ny * 190]];
            for (let i = 1, free = 2; i < cells.length - 1; i++) {
                const old = trod.get(path[i]); if (old) { const l = P[P.length - 1]; if (Math.hypot(l[0] - old[0], l[1] - old[1]) > 150) P.push(old); free = 0; continue; }
                if (++free % 3 === 0 && !trod.get(path[i + 1])) P.push([cells[i][0] + (owHash(i, n, S) - 0.5) * 190, cells[i][1] + (owHash(n, i, S) - 0.5) * 190]);
            }
            P.push([b.x + b.nx * 190, b.y + b.ny * 190], [b.x - b.nx * 90, b.y - b.ny * 90]);
            const L = { pts: scenerySmooth(P, false, OW.STEP), w: 92, s: n * 1.7 + 1, a: p, b: q };
            this.cross(L, open); owMeasure(L); this.trails.push(L); this.index('trail', L);
            path.forEach(c => { road[c] = 1; }); L.pts.forEach(o => { const c = this.cellOf(o[0], o[1]); if (c < 0) return; road[c] = 1; const m = this.cellAt(c), q = trod.get(c); if (!q || Math.hypot(q[0] - m[0], q[1] - m[1]) > Math.hypot(o[0] - m[0], o[1] - m[1])) trod.set(c, o); });
        });
        this.road = road;
        /* Chỗ cạn: cứ một quãng sông có một bãi đá lội qua, không phải đi vòng tìm cầu */
        this.rivers.forEach(L => {
            for (let s = 900; s < L.len - 500; s += 260) {
                if (L.bridges.some(b => Math.abs(b.s - s) < 1500)) continue;
                const p = terrainAlong(L, s); if (this.rim(p.x, p.y) < 200 || raoGan(this, p.x, p.y, 330)) continue;
                const b = { x: p.x, y: p.y, a: p.a, s, half: 62, ford: true, L }; L.bridges.push(b); this.bridges.push(b);
            }
        });
    }

    /* Chỗ đường cắt sông: nắn đường qua vuông góc và bắc cầu; gần cầu có sẵn thì dùng chung */
    cross(L, open) {
        for (let guard = 0; guard < 12; guard++) {
            let hit = null;
            for (let i = 0; i < L.pts.length && !hit; i++) {
                const n = this.near('river', L.pts[i][0], L.pts[i][1]);
                if (n && n.d < 40 && !(L.done || []).some(b => Math.hypot(b.x - L.pts[i][0], b.y - L.pts[i][1]) < 330)) hit = { i, R: n.L, s: n.L.cum[n.i] };
            }
            if (!hit) return;
            let b = hit.R.bridges.find(o => Math.abs(o.s - hit.s) < 800);
            if (!b) { const s = Math.max(260, Math.min(hit.R.len - 260, hit.s)), p = terrainAlong(hit.R, s); b = { x: p.x, y: p.y, a: p.a, s, half: 50, L: hit.R }; hit.R.bridges.push(b); this.bridges.push(b); }
            const nx = -Math.sin(b.a), ny = Math.cos(b.a), far = 420 + Math.abs(b.s - hit.s) * 0.6;
            let i0 = hit.i, i1 = hit.i; while (i0 > 1 && Math.hypot(L.pts[i0][0] - b.x, L.pts[i0][1] - b.y) < far) i0--; while (i1 < L.pts.length - 2 && Math.hypot(L.pts[i1][0] - b.x, L.pts[i1][1] - b.y) < far) i1++;
            const side = Math.sign((L.pts[i0][0] - b.x) * nx + (L.pts[i0][1] - b.y) * ny) || 1, thin = (a, z) => L.pts.slice(a, z).filter((p, k, l) => k % 9 === 0 || k === l.length - 1);
            const span = hit.R.w / 2 + 120, mid = [[b.x + nx * side * span, b.y + ny * side * span], [b.x, b.y], [b.x - nx * side * span, b.y - ny * side * span]];
            L.pts = scenerySmooth([...thin(0, i0 + 1), ...mid, ...thin(i1, L.pts.length)], false, OW.STEP);
            (L.done = L.done || []).push(b);
            const c = this.cellOf(b.x, b.y); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (open[c + dx + dy * this.nc] !== undefined) open[c + dx + dy * this.nc] = 1;
        }
    }

    /* Dãy núi: nhiều khúc vách so le, giữa các khúc là đèo */
    layRidges() {
        const S = this.seed, C = OW.CHUNK;
        const ok = (x, y, pad) => this.rim(x, y) > 260 && !raoGan(this, x, y, 210 + pad) && this.places.every(p => this.rectDist(p, x, y) > 330 + pad) && !(this.near('trail', x, y)?.d < 170 + pad) && !(this.near('river', x, y)?.d < 190 + pad) && !this.lakes.some(l => Math.hypot((x - l.x) / (l.rx + 200), (y - l.y) / (l.ry + 200)) < 1);
        this.belts.forEach((B, n) => {
            owMeasure(B); if (B.type !== 'ridge') return;
            for (let row = 0; row < 2; row++) for (let s = 200 + row * 520, k = 0; s < B.len - 300; k++) {
                const len = 460 + owHash(k, n * 2 + row, S) * 620, gap = 330 + owHash(k, n * 2 + row, S + 1) * 260, off = (row ? 1 : -1) * (150 + owHash(k, n, S + 2) * 190), w = 104 + owHash(k, n, S + 3) * 46, raw = [];
                for (let t = 0; t <= len; t += 90) { const p = terrainAlong(B, Math.min(B.len, s + t)), o = off + (owHash(k * 31 + t, n, S + 4) - 0.5) * 130; raw.push([p.x - Math.sin(p.a) * o, p.y + Math.cos(p.a) * o]); }
                s += len + gap;
                let run = []; const runs = [];
                scenerySmooth(raw, false, 24).forEach(p => { if (ok(p[0], p[1], w / 2)) run.push(p); else { if (run.length > 11) runs.push(run); run = []; } }); if (run.length > 11) runs.push(run);
                runs.forEach(pts => {
                    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), f = { t: 'ridge', x: pts[0][0], y: pts[0][1], pts, w, s: owHash(k, row, n) * 9, box: [Math.min(...xs) - w - 90, Math.min(...ys) - w - 90, Math.max(...xs) + w + 90, Math.max(...ys) + w + 90] };
                    this.ridges.push(f);
                    pts.forEach((p, i) => { if (i % 2) return; for (const [dy, r] of [[0, w / 2 - 4], [42, w / 2 - 10]]) { const y = p[1] + dy, key = Math.floor(p[0] / C) * 4096 + Math.floor(y / C); let l = this.blocks.get(key); if (!l) this.blocks.set(key, l = []); l.push([p[0], y, r]); } });
                });
            }
        });
        /* Vật phẳng của cả cõi, chia theo mảnh */
        this.flats = new Map();
        [...this.rao.map(q => q.f), ...this.ridges, ...this.bridges.filter(b => !b.ford).map(b => ({ t: 'bridge', x: b.x, y: b.y, a: b.a, len: b.L.w + 70, half: b.half, s: 1, box: [b.x - b.L.w - 70, b.y - b.L.w - 70, b.x + b.L.w + 70, b.y + b.L.w + 70] }))].forEach(f => {
            for (let i = Math.floor(f.box[0] / C); i <= Math.floor(f.box[2] / C); i++) for (let j = Math.floor(f.box[1] / C); j <= Math.floor(f.box[3] / C); j++) { const k = i * 4096 + j; let l = this.flats.get(k); if (!l) this.flats.set(k, l = []); l.push(f); }
        });
    }

    /* Lưới tìm đường xa: ô có nước chặn, ô quanh cầu mở; đường mòn rẻ hơn */
    navGrid() {
        const n = this.nc * this.nr, nav = this.nav = new Float32Array(n), N = OW.NAV;
        for (let i = 0; i < n; i++) nav[i] = this.wet[i] || !this.base[i] ? 0 : this.road[i] ? 0.5 : 1;
        this.blocks.forEach(l => l.forEach(b => { const c = this.cellOf(b[0], b[1]); if (c >= 0) { const m = this.cellAt(c); if (Math.hypot(m[0] - b[0], m[1] - b[1]) < 90) nav[c] = 0; } }));
        /* Bốn thành có đường xuyên qua: tìm đường xa được phép đi xuyên trong thành, trừ dải tường */
        this.places.filter(p => TTM[p.id]).forEach(p => { for (let y = p.y0 - N; y <= p.y1 + N; y += N) for (let x = p.x0 - N; x <= p.x1 + N; x += N) { const c = this.cellOf(x, y); if (c < 0) continue; const m = this.cellAt(c); if (!nav[c] && this.rectDist(p, m[0], m[1]) < 210 && !raoGan(this, m[0], m[1], 170)) nav[c] = 1.6; } });
        this.span = new Map();
        this.bridges.forEach(b => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const c = this.cellOf(b.x + dx * N, b.y + dy * N); if (c >= 0) { nav[c] = b.ford ? 1.4 : 0.6; this.span.set(c, b); } } });
    }

    /* Vật chặn của hình thế: biển, sông ngoài chỗ cầu, hồ */
    solid(x, y, pad = 0) {
        if (this.rim(x, y) < pad + 24 || raoCham(this, x, y, pad)) return true;
        const n = this.near('river', x, y);
        if (n && n.d < n.L.w / 2 - 10 + pad && !this.onSpan(n.L, x, y, pad)) return true;
        return this.lakes.some(l => Math.abs(x - l.x) < l.rx + 60 && Math.hypot((x - l.x) / (l.rx - 14 + pad), (y - l.y) / (l.ry - 14 + pad)) < 1);
    }
    onSpan(L, x, y, pad = 0) { return L.bridges.some(b => Math.abs((x - b.x) * Math.cos(b.a) + (y - b.y) * Math.sin(b.a)) < b.half - pad * 0.45 && Math.abs((y - b.y) * Math.cos(b.a) - (x - b.x) * Math.sin(b.a)) < L.w); }
    wading(x, y) { const n = this.near('river', x, y); return !!n && n.d < n.L.w / 2 - 6 && n.L.bridges.some(b => b.ford && Math.hypot(b.x - x, b.y - y) < L_REACH(n.L)); }
}
function L_REACH(L) { return L.w / 2 + 70; }

/* ---------- thế giới đang đứng ---------- */
const OpenWorld = {
    lands: new Map(), inside: null, route: null, pocket: null, zoneName: '', clock: 0,

    land(id = owView || currentLocation().world) {
        let L = this.lands.get(id);
        if (!L) this.lands.set(id, L = new OpenLand(id));
        return L;
    },
    here() { return this.land().byId[state.location]; },
    /* Điểm (tọa độ khung) nằm ngoài nơi có tên */
    outside(x, y) { return x < 0 || y < 0 || x > SCENE_W || y > SCENE_H; },
    world(x, y) { const P = this.here(); return [x + P.x0, y + P.y0]; },
    active() { return owOn() && typeof sceneState !== 'undefined' && sceneState.locId === state.location; },
    wild() { return this.active() && (this.pocket || this.outside(sceneState.x, sceneState.y)); },
    /* Trời cao: ngoài vùng hoang và dải rìa của một nơi, bay thì vượt được mọi vật. Vào sâu hơn thì bay thấp như cũ */
    highAir(x, y) { return this.active() && !this.pocket && (this.outside(x, y) || (currentLocation().type !== 'dungeon' && Math.min(x, y, SCENE_W - x, SCENE_H - y) < 620)); },
    placeOpen(id) { return id === state.location || (canEnterLocation(id) && (typeof huVoMayGo !== 'function' || huVoMayGo(id))); },

    /* Biên đi được theo tọa độ khung, cho lõi đấu trường và máy quay */
    bounds(F) {
        if (!owOn()) { F.minX = F.minY = 0; F.maxX = F.W; F.maxY = F.H; return; }
        const L = this.land(), P = this.here();
        F.minX = -P.x0; F.minY = -P.y0; F.maxX = L.W - P.x0; F.maxY = L.H - P.y0;
        if (this.pocket) F.maxY += OW.POCKET * 2;
    },

    hit(x, y, pad = 0) {
        if (this.pocket) return !terrainDungeonIn(this.pocket.T.dungeon, x, y, pad);
        const L = this.land(), P = this.here();
        if (phuNearDoors().some(d => Math.abs(d.x - x) < 140 && [-44, 44].some(o => Math.hypot(d.x + o - x, d.y - 26 - y) < 34 + pad))) return true;
        return L.solid(x + P.x0, y + P.y0, pad) || OpenWild.hit(x + P.x0, y + P.y0, pad);
    },

    /* Kết giới quanh nơi chưa vào được: trả nơi đang chắn */
    barrier(x, y, pad = 0) {
        if (this.pocket) return null;
        const L = this.land(), P = this.here(), X = x + P.x0, Y = y + P.y0;
        return this.locked().find(p => L.rectDist(p, X, Y) < 110 + pad) || null;
    },
    locked() {
        const now = performance.now();
        if (!this.lockAt || now - this.lockAt > 1000 || this.lockWorld !== currentLocation().world) { this.lockAt = now; this.lockWorld = currentLocation().world; this.lockList = this.land().places.filter(p => !this.placeOpen(p.id)); }
        return this.lockList;
    },
    lockReason(loc) {
        if (placeSealed(loc)) return 'sương mù dày đặc, phàm tu không nhìn thấu';
        if ((state.realmIndex || 0) < loc.minR) return `cần đạt ${REALMS[loc.minR]}`;
        return typeof storyAreaOpen === 'function' && !storyAreaOpen(loc.id) ? `mở sau nhiệm vụ "${QUEST_INDEX[STORY_AREA_UNLOCK[loc.id]].title}"` : 'chưa đến lúc vào';
    },

    speed(x, y) {
        if (this.pocket) return null;
        const [X, Y] = this.world(x, y);
        return this.land().wading(X, Y) ? { mul: 0.6, climb: null, wade: true } : null;
    },

    /* ---------- vào cảnh và đổi khung ---------- */
    /* Vị trí đã lưu còn hợp lệ thì trả tọa độ khung */
    savedSpot() {
        const o = state.ow, P = this.here();
        if (!o || o.w !== currentLocation().world || o.l !== state.location) return null;
        const x = o.x - P.x0, y = o.y - P.y0;
        return sceneBlocked(x, y) || this.barrier(x, y) ? null : { x, y };
    },
    save() {
        if (!this.active() || this.pocket) return;
        const [x, y] = this.world(sceneState.x, sceneState.y);
        state.ow = { w: currentLocation().world, l: state.location, x: Math.round(x), y: Math.round(y) };
    },

    nearest() {
        const L = this.land(), [X, Y] = this.world(sceneState.x, sceneState.y), cur = this.here();
        let best = cur, bd = L.rectDist(cur, X, Y) - OW.HYST;
        L.places.forEach(p => { const d = L.rectDist(p, X, Y); if (d < bd && p !== cur && !this.locked().includes(p)) { bd = d; best = p; } });
        return best;
    },

    /* Dựng sẵn cảnh của nơi sắp tới, mỗi lần một chặng, để lúc đổi khung không phải dựng dồn trong một khung hình */
    prepare(id) {
        const N = this.next, now = performance.now();
        if (!N || N.id !== id || now - N.at > 90000) { this.next = { id, step: 0, at: now, keep: {} }; return; }
        if (N.step > 3) return;
        const S = sceneState, keys = ['locId', 'spots', 'terrain', 'vein', 'decor', 'decorGrid'], old = Object.fromEntries(keys.map(k => [k, S[k]])), loc = state.location;
        state.location = id; Object.assign(S, { spots: [], terrain: null, vein: null, decor: [], decorGrid: null }, N.keep, { locId: id }); sceneApplySize(LOCATIONS[id]);
        try {
            if (N.step === 0) { refreshSceneSpots(); S.terrain = terrainEnter(LOCATIONS[id], S.spots.filter(q => q.id !== 'phu')); linhMachPlace(LOCATIONS[id]); refreshSceneSpots(); }
            else if (N.step === 1) { S.decor = sceneDecor(id, S.spots.filter(q => q.id !== 'phu')); S.decorGrid = sceneDecorIndex(S.decor); }
            else if (N.step === 2) this.openRoads(LOCATIONS[id]);
            else fieldLootPlace(id);
        } finally { N.keep = Object.fromEntries(keys.map(k => [k, S[k]])); N.step++; Object.assign(S, old); state.location = loc; sceneApplySize(LOCATIONS[loc]); }
    },
    ready(id) { return this.next?.id === id && this.next.step > 2 ? this.next.keep : null; },

    rebase(id) {
        const F = ActionField, A = this.here(), B = this.land().byId[id], dx = A.x0 - B.x0, dy = A.y0 - B.y0, S = sceneState;
        const move = o => { if (o && typeof o.x === 'number') { o.x += dx; o.y += dy; } return o; };
        const keep = { m: zoneState.monsters.filter(m => m.wild), z: (zoneState.zones || []).filter(z => z.wild), r: zoneState.respawns.filter(r => r.wild) };
        zoneState.monsters = zoneState.monsters.filter(m => !m.wild);
        const x = S.x + dx, y = S.y + dy, tx = S.tx == null ? null : S.tx + dx, ty = S.ty == null ? null : S.ty + dy;
        state.location = id;
        this.moving = { x, y };
        enterScene();
        this.moving = null;
        S.x = x; S.y = y; S.tx = tx; S.ty = ty;
        actionZonesReset();
        keep.z.forEach(move); keep.m.forEach(m => { move(m); m.tx += dx; m.ty += dy; });
        zoneState.zones.push(...keep.z); zoneState.monsters.push(...keep.m); zoneState.respawns.push(...keep.r);
        OpenWild.shift(dx, dy);
        if (this.route) this.route.pts.forEach(move);
        if (F.running) this.shiftField(F, id, dx, dy, move);
        if (typeof sendPresence === 'function') sendPresence();
        if (typeof F.queueRender === 'function' && F.running) F.queueRender();
    },

    shiftField(F, id, dx, dy, move) {
        const shift = e => { move(e); if (typeof e.px === 'number') { e.px += dx; e.py += dy; } e.nav = null; if (e.brain) e.brain.nav = null; };
        F.locId = id; F.W = SCENE_W; F.H = SCENE_H; if (F.ctx) { F.ctx.W = F.W; F.ctx.H = F.H; }
        this.bounds(F);
        F.foes = F.foes.filter(f => f.marker?.wild); F.foes.forEach(shift); if (F.ctx) F.ctx.allFoes = F.foes;
        shift(F.player); F.allies.forEach(shift); F.projectiles.forEach(move); F.areas.forEach(move); F.floats.forEach(move);
        move(F.cam); move(F.input.aim); move(F.arrive); F.sx = sceneState.x; F.sy = sceneState.y;
        F.loot = fieldLootPlace(id); F.seen = new Set(); F.npcEnts.clear(); F.bossEnts.clear(); F.peerEnts.clear();
        F.near = null; F.safeCache = null; F.minimapBg = null; F.paths = F.buildPaths();
        if (typeof SceneryGround !== 'undefined') SceneryGround.reset();
        if (typeof ActionFx !== 'undefined' && typeof ActionFx.shift === 'function') ActionFx.shift(dx, dy);
        else if (typeof ActionFx !== 'undefined' && typeof ActionFx.reset === 'function') ActionFx.reset();
        if (typeof FieldEvents !== 'undefined') FieldEvents.onEnter(F, id);
        if (typeof Companion !== 'undefined' && Companion.locId) Companion.locId = id;
        onlinePlayers?.forEach?.(p => { if (p.loc !== id) p.x = p.y = p.tx = p.ty = null; });
    },

    /* Đường từ các lối ra vào sân, tìm theo vật chặn thật nên luôn đi được */
    openRoads(loc) {
        const P = this.here(), layout = sceneState.decor.layout, plaza = scenePlaza(loc); if (loc.type === 'dungeon' || !layout) return;
        /* Đường đất nối vào đầu đường lát sẵn có gần nhất, không chạy song song bên cạnh nó */
        const paved = layout.roads.flatMap(r => [r.pts[0], r.pts[r.pts.length - 1]]);
        const lanes = P.exits.map(e => {
            const x = e.x - P.x0 - e.nx * 30, y = e.y - P.y0 - e.ny * 30, hubs = [[plaza.cx, plaza.cy + plaza.ry * 0.72], ...(layout.hubs || []), ...paved], h = hubs.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a));
            let q = null; for (const pad of [44, 30, 20]) { q = this.innerPath(x, y, h[0], h[1], pad); if (q.ok) break; } if (!q.ok) return null;
            const ctl = [[x + e.nx * 200, y + e.ny * 200], [x, y], ...q.pts.filter((p, i, l) => i % 4 === 2 && i < l.length - 2), h];
            return { pts: scenerySmooth(ctl, false, 18), w: 90, stone: false };
        }).filter(Boolean);
        if (!lanes.length) return;
        layout.roads.push(...lanes);
        const keep = sceneState.decor.filter(d => d.layout || !lanes.some(r => r.pts.some((p, i) => i % 2 === 0 && Math.hypot(p[0] - d.x, p[1] - d.y) < 52 + d.r))); keep.layout = layout;
        sceneState.decor = keep; sceneState.decorGrid = sceneDecorIndex(keep);
    },

    /* ---------- mỗi bước mô phỏng của bản đồ ---------- */
    step(F, now, dt) {
        if (!this.active()) return;
        const p = F.player;
        if (F.stepCount % 12 === 0 && !this.pocket && !(typeof FieldEvents !== 'undefined' && FieldEvents.active) && !this.held()) {
            const best = this.nearest();
            if (best.id !== state.location) this.rebase(best.id);
            else { const L = this.land(), [X, Y] = this.world(p.x, p.y), cur = this.here(), d = L.rectDist(cur, X, Y); if (d > 0) { let n = null, nd = d + 1700; L.places.forEach(q => { const e = L.rectDist(q, X, Y); if (q !== cur && e < nd && !this.locked().includes(q)) { nd = e; n = q; } }); if (n) this.prepare(n.id); } }
        }
        if (F.stepCount % 6 === 0) this.arrive();
        OpenWild.step(F, now, dt);
        if (F.stepCount % 30 === 0 && typeof OpenMap !== 'undefined') OpenMap.reveal();
        if (now - this.clock > OW.SAVE_MS) { this.clock = now; this.save(); }
        /* Đi sát kết giới: nói lý do một lần */
        if (F.stepCount % 10 === 0) {
            const b = this.barrier(p.x, p.y, 70);
            if (b && this.toldBarrier !== b.id) { this.toldBarrier = b.id; F.say(`Kết giới ${b.loc.name}: ${this.lockReason(b.loc)}`); }
            const rao = !b && p.flying && raoChanBay(p.x, p.y, p.r + 26);
            if (rao && this.toldBarrier !== 'rao') { this.toldBarrier = 'rao'; F.say('Tường trời có cấm chế, phi kiếm không vượt qua được. Đi qua một trong bốn Thiên Môn'); }
            if (!b && !rao) this.toldBarrier = null;
        }
    },

    /* Đang chờ chủ nhà trả lời thì chưa đổi khung: lời mời ghi theo nơi đặt cửa động */
    held() { if (PhuKhoa.breaking) return true; const w = PhuKhach.wait; return !!w && w.loc === state.location && Date.now() - w.at < PHU_ASK_MS * 2; },

    /* Bước vào nơi có tên thì mới tính là đã tới; ra vùng hoang thì hiện tên vùng */
    arrive() {
        const S = sceneState, pad = 140, inRect = !this.pocket && S.x > pad && S.y > pad && S.x < SCENE_W - pad && S.y < SCENE_H - pad;
        if (inRect && this.inside !== state.location) {
            const first = this.inside === null && !this.zoneName;
            this.inside = state.location; this.zoneName = '';
            if (first) return;
            const loc = currentLocation();
            this.banner(loc.name, loc.type === 'wild' || loc.type === 'dungeon' ? 'Hiểm địa' : loc.type === 'sect' ? 'Tông môn' : loc.type === 'gate' ? 'Cửa giới' : 'Thành trấn');
            log(`📍 Đã tới ${loc.name}.`);
            const view = window.setWorldView; void view;
            checkArrival();
        } else if (!inRect && (this.outside(S.x, S.y) || this.pocket)) {
            if (this.inside) this.inside = null;
            const name = this.pocket ? this.pocket.name : this.areaName();
            if (name !== this.zoneName) { this.zoneName = name; this.banner(name, this.pocket ? 'Kỳ ẩn' : 'Vùng hoang'); }
        }
    },
    reached(id) { return !owOn(LOCATIONS[id]) || !this.active() || this.inside === id || (this.inside === null && !this.zoneName); },

    /* Tên vùng hoang: theo nơi gần nhất và hướng, cố định */
    areaName(x = sceneState.x, y = sceneState.y) {
        const L = this.land(), [X, Y] = this.world(x, y), r = L.region(X, Y), p = L.places[r.a], dx = (X - p.cx) / p.w, dy = (Y - p.cy) / p.h;
        const q = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
        return this.nameOf(p, q);
    },
    nameOf(p, q) {
        const B = Object.keys(SCENERY_BIOMES).find(k => SCENERY_BIOMES[k] === p.biome) || 'meadow', R = owRealm(p.loc.world), N = R.names, T = N[B] || N[R.fallback], i = p.i * 4 + q;
        return `${N.head[(i * 7 + 3) % N.head.length]} ${T[(i * 5 + q) % T.length]}`;
    },

    banner(name, sub) {
        let el = document.getElementById('owBanner');
        if (!el) { el = document.createElement('div'); el.id = 'owBanner'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
        el.innerHTML = '<b></b><span></span>'; el.firstChild.textContent = name; el.lastChild.textContent = sub;
        el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    },

    /* ---------- tìm đường xa ---------- */
    /* Trong một nơi: A* trên lưới 60 theo vật chặn thật */
    innerPath(x0, y0, x1, y1, pad = 22) {
        /* Hầm ngục lối hẹp: lưới mịn hơn mới không bỏ sót khe */
        const G = currentLocation().type === 'dungeon' ? 30 : 60, C = Math.ceil(SCENE_W / G) + 2, R = Math.ceil(SCENE_H / G) + 2, seen = new Int32Array(C * R).fill(-2), cell = (x, y) => [Math.max(0, Math.min(C - 1, Math.floor(x / G) + 1)), Math.max(0, Math.min(R - 1, Math.floor(y / G) + 1))];
        const mid = (i, j) => [(i - 0.5) * G, (j - 0.5) * G], known = new Uint8Array(C * R), free = (i, j) => { const k = j * C + i; if (!known[k]) { const [x, y] = mid(i, j); known[k] = sceneDecorHit(Math.max(4, Math.min(SCENE_W - 4, x)), Math.max(4, Math.min(SCENE_H - 4, y)), pad) || FieldEvents.wallHit(x, y, pad) ? 2 : 1; } return known[k] === 1; };
        const s = cell(x0, y0), t = cell(x1, y1), g = new Float32Array(C * R).fill(1e9), heap = [], h = (i, j) => Math.hypot(i - t[0], j - t[1]);
        const push = (f, k) => { heap.push([f, k]); let a = heap.length - 1; while (a) { const p = (a - 1) >> 1; if (heap[p][0] <= heap[a][0]) break; [heap[p], heap[a]] = [heap[a], heap[p]]; a = p; } };
        const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let m = k; for (const c of [k * 2 + 1, k * 2 + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
        g[s[1] * C + s[0]] = 0; seen[s[1] * C + s[0]] = -1; push(h(...s), s[1] * C + s[0]);
        let best = s[1] * C + s[0], bh = h(...s);
        while (heap.length) {
            const [, k] = pop(), i = k % C, j = Math.floor(k / C), d = h(i, j);
            if (d < bh) { bh = d; best = k; } if (d < 1.1) break;
            for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
                if (!dx && !dy) continue; const X = i + dx, Y = j + dy, n = Y * C + X; if (X < 0 || Y < 0 || X >= C || Y >= R) continue;
                const c = g[k] + (dx && dy ? 1.414 : 1); if (c >= g[n] - 1e-3 || !free(X, Y) || (dx && dy && (!free(i, Y) || !free(X, j)))) continue;
                g[n] = c; seen[n] = k; push(c + h(X, Y), n);
            }
        }
        const out = []; for (let k = best; k >= 0; k = seen[k]) out.push(mid(k % C, Math.floor(k / C)));
        out.reverse(); if (bh < 1.6) out.push([x1, y1]);
        return { pts: out, ok: bh < 1.6 };
    },

    /* Những ô đi bộ tới được từ cửa vào nơi này. Mục tiêu nhiệm vụ và NPC chỉ được đặt trong đó.
       wall = true: tính cả tường thành đang dựng (không giữ lại kết quả) */
    openCells(wall = false) {
        const S = sceneState;
        if (!wall && this.cells?.grid === S.decorGrid && this.cells.terr === S.terrain) return this.cells;
        const G = currentLocation().type === 'dungeon' ? 30 : 60, C = Math.ceil(SCENE_W / G), R = Math.ceil(SCENE_H / G), ok = new Uint8Array(C * R), pad = 14;
        const free = (i, j) => { const x = (i + 0.5) * G, y = (j + 0.5) * G; return !sceneDecorHit(x, y, pad) && !(wall && FieldEvents.wallHit(x, y, pad)); };
        const from = scenePlaza().entry, q = [], si = Math.min(C - 1, Math.floor(from.x / G)), sj = Math.min(R - 1, Math.floor(from.y / G));
        const push = (i, j) => { const k = j * C + i; if (i < 0 || j < 0 || i >= C || j >= R || ok[k]) return; if (free(i, j)) { ok[k] = 1; q.push(k); } else ok[k] = 2; };
        for (let r = 0; r < 12 && !q.length; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) push(si + i, sj + j);
        for (let n = 0; n < q.length; n++) { const i = q[n] % C, j = Math.floor(q[n] / C); push(i + 1, j); push(i - 1, j); push(i, j + 1); push(i, j - 1); }
        const at = (x, y) => { const i = Math.floor(x / G), j = Math.floor(y / G); return i >= 0 && j >= 0 && i < C && j < R && ok[j * C + i] === 1; };
        const near = (x, y, test = null) => {
            let best = null, bd = Infinity;
            for (const k of q) { const X = (k % C + 0.5) * G, Y = (Math.floor(k / C) + 0.5) * G, d = Math.hypot(X - x, Y - y); if (d < bd && (!test || test(X, Y))) { bd = d; best = { x: X, y: Y }; } }
            return best;
        };
        const out = { grid: S.decorGrid, terr: S.terrain, at, near, n: q.length };
        if (!wall) this.cells = out;
        return out;
    },

    /* Đường từ người chơi tới đích (tọa độ khung) */
    plan(p, tx, ty) {
        const L = this.land(), P = this.here(), tr = (a, b) => [a + P.x0, b + P.y0], [X, Y] = tr(p.x, p.y), [TX, TY] = tr(tx, ty), inP = !this.outside(p.x, p.y), out = [];
        if (inP && !this.outside(tx, ty)) return this.innerPath(p.x, p.y, tx, ty).pts.filter((q, i, l) => i % 4 === 3 || i === l.length - 1).map(q => ({ x: q[0], y: q[1] }));
        const Q = L.places.find(q => L.rectDist(q, TX, TY) === 0), free = (x, y) => { let c = L.cellOf(x, y); for (let r = 0; r < 5; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const k = L.cellOf(x + i * OW.NAV, y + j * OW.NAV); if (k >= 0 && L.nav[k]) return k; } return c; };
        const gates = q => q.exits.map(e => ({ e, c: free(e.x + e.nx * 330, e.y + e.ny * 330) })), A = inP ? gates(P) : [{ c: free(X, Y) }], B = Q ? gates(Q) : [{ c: free(TX, TY) }];
        /* Đang ở trong một thành xuyên qua được thì phải ra bằng cửa của chính nó, không vòng ra rồi lại chui qua */
        let trong = null; const dong = this.locked().filter(q => TTM[q.id] && q !== P); if (dong.length) { trong = new Set(); const N = OW.NAV; dong.forEach(q => { for (let y = q.y0 - N / 2; y <= q.y0 + q.h + N / 2; y += N / 2) for (let x = q.x0 - N / 2; x <= q.x0 + q.w + N / 2; x += N / 2) { const c = L.cellOf(x, y); if (c >= 0) trong.add(c); } }); }
        if (inP && TTM[P.id]) { trong = trong || new Set(); const N = OW.NAV; for (let y = P.y0; y <= P.y1; y += N / 2) for (let x = P.x0; x <= P.x1; x += N / 2) { const c = L.cellOf(x, y); if (c >= 0) trong.add(c); } A.forEach(o => trong.delete(o.c)); }
        const path = L.search(A.map(o => [o.c, o.e ? Math.hypot(o.e.x - X, o.e.y - Y) / OW.NAV : 0]), B.map(o => [o.c, o.e ? Math.hypot(o.e.x - TX, o.e.y - TY) / OW.NAV : 0]), trong ? i => (trong.has(i) ? 0 : L.nav[i]) : i => L.nav[i], [TX / OW.NAV, TY / OW.NAV, Q ? Math.max(Q.w, Q.h) / OW.NAV * 0.6 : 2]);
        if (!path) return null;
        const first = A.find(o => o.c === path[0])?.e, last = B.find(o => o.c === path[path.length - 1])?.e;
        if (first) { this.innerPath(p.x, p.y, first.x - P.x0 - first.nx * 50, first.y - P.y0 - first.ny * 50).pts.filter((q, i, l) => i % 4 === 3 || i === l.length - 1).forEach(q => out.push([q[0] + P.x0, q[1] + P.y0])); out.push([first.x + first.nx * 190, first.y + first.ny * 190]); }
        let prev = null;
        for (let i = 0; i < path.length; i++) {
            const c = path[i], b = L.span.get(c), at = L.cellAt(c);
            if (!b) { prev = at; if (i % 2 === 0) out.push(at); continue; }
            /* Tới cầu: chỉ chèn hai đầu cầu khi hai phía khác nhau */
            let k = i; while (k + 1 < path.length && L.span.get(path[k + 1]) === b) k++;
            const n = [-Math.sin(b.a), Math.cos(b.a)], sideOf = q => Math.sign((q[0] - b.x) * n[0] + (q[1] - b.y) * n[1]) || 1, from = prev || out[out.length - 1] || [X, Y], to = path[k + 1] !== undefined ? L.cellAt(path[k + 1]) : last ? [last.x, last.y] : [TX, TY], s = sideOf(from);
            if (s !== sideOf(to)) { const w = b.L.w / 2 + 110; out.push([b.x + n[0] * s * w, b.y + n[1] * s * w], [b.x, b.y], [b.x - n[0] * s * w, b.y - n[1] * s * w]); }
            i = k; prev = null;
        }
        if (last) out.push([last.x + last.nx * 190, last.y + last.ny * 190], [last.x - last.nx * 170, last.y - last.ny * 170]); else out.push([TX, TY]);
        return out.map(q => ({ x: q[0] - P.x0, y: q[1] - P.y0 }));
    },

    /* Hướng đi của người chơi tới đích ở xa; null = để cách cũ lo */
    steer(F, p, tx, ty, now) {
        const far = Math.hypot(tx - p.x, ty - p.y);
        /* Đích của nhiệm vụ có thể nằm trên núi: dù gần vẫn tính đường vòng qua cầu thang, tới sát mới đi thẳng */
        const exact = this.exact && this.exact.x === tx && this.exact.y === ty && far > 120 && !this.pocket && !p.flying;
        if (!exact && (this.pocket || (far < 1000 && this.outside(p.x, p.y) === this.outside(tx, ty)))) { this.route = null; return actionNavDir(F, p, tx, ty, now, 8); }
        let R = this.route;
        if (!R || Math.hypot(R.tx - tx, R.ty - ty) > 60 && R.loc === state.location || R.redo) {
            const pts = this.plan(p, tx, ty);
            if (!pts || !pts.length) { sceneState.tx = sceneState.ty = null; this.route = null; F.say('Không thấy lối tới đó'); return null; }
            R = this.route = { pts, i: 0, tx, ty, loc: state.location, at: now, x: p.x, y: p.y, miss: R?.redo ? R.miss : 0, end: R?.end };
        }
        if (R.loc !== state.location) { R.loc = state.location; R.tx = tx; R.ty = ty; }
        /* Vừa bước vào một thành phải đi xuyên: tính lại đường theo phố thật trong thành */
        if (R.xuyen !== state.location && TTM[state.location] && !this.outside(p.x, p.y) && this.outside(tx, ty)) { const pts = this.plan(p, tx, ty); if (pts?.length) R = this.route = { ...R, pts, i: 0, at: now, x: p.x, y: p.y }; R.xuyen = state.location; }
        const reach = R.i === R.pts.length - 1 ? 80 : p.flying ? 260 : 120;
        while (R.i < R.pts.length - 1 && Math.hypot(R.pts[R.i].x - p.x, R.pts[R.i].y - p.y) < (p.flying ? 260 : 120)) R.i++;
        const q = R.pts[R.i];
        if (R.i === R.pts.length - 1 && Math.hypot(q.x - p.x, q.y - p.y) < reach) {
            /* Đi hết đường mà đích vẫn xa: tính tiếp chặng sau; lần thứ hai dừng cùng một chỗ là không còn lối */
            const e = R.end; if (e && Math.hypot(e.x - p.x - (e.loc === state.location ? 0 : 1e6), e.y - p.y) < 160) { sceneState.tx = sceneState.ty = null; this.route = null; F.say(far < 420 ? 'Đã tới gần nhất có thể' : 'Đường phía trước bị chặn'); return null; }
            R.end = { x: p.x, y: p.y, loc: state.location }; R.redo = true; R.miss = 0; return null;
        }
        /* Kẹt: bỏ qua một điểm, kẹt nhiều lần thì tính lại đường */
        if (now - R.at > 1600) {
            if (Math.hypot(p.x - R.x, p.y - R.y) < 50) { R.miss = (R.miss || 0) + 1; if (p.flying && R.miss > 1) F.land(); if (R.i < R.pts.length - 1 && R.miss % 3) R.i++; else R.redo = true; if (R.miss > 12) { sceneState.tx = sceneState.ty = null; this.route = null; F.say('Đường phía trước bị chặn'); return null; } }
            R.at = now; R.x = p.x; R.y = p.y;
        }
        if (p.flying && this.highAir(p.x, p.y)) { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; return { x: (q.x - p.x) / d, y: (q.y - p.y) / d }; }
        /* Đi rộng ra khỏi gốc cây, mép đá một chút cho khỏi vướng; chỗ hẹp quá mới lách sát */
        if ((R.miss || 0) % 2) return actionNavDir(F, p, q.x, q.y, now, 8) || { x: 0, y: 0 };
        const w = R.body = R.body || { r: 32 }; w.x = p.x; w.y = p.y;
        return actionNavDir(F, w, q.x, q.y, now, 8) || { x: 0, y: 0 };
    },

    /* Đặt mốc và tự đi tới một nơi có tên cùng cõi */
    goTo(id) {
        const L = this.land(), q = L.byId[id], P = this.here();
        if (!q) return false;
        if (!this.placeOpen(id)) { showToast(`${q.loc.name}: ${this.lockReason(q.loc)}.`, 'warn'); return false; }
        return this.goPoint(q.x0 + q.w / 2, q.y0 + noiVao(q.loc) - 180, q.loc.name, id) && !!P;
    },
    goPoint(X, Y, label, id = null) {
        const P = this.here();
        if (typeof standUp === 'function') standUp();
        if (this.pocket) { showToast('Hãy ra khỏi đây trước.', 'info'); return false; }
        this.mark = { x: X, y: Y, label, id, w: currentLocation().world }; this.route = null;
        sceneState.tx = X - P.x0; sceneState.ty = Y - P.y0;
        if (typeof setWorldView === 'function') setWorldView('scene');
        return true;
    },
    clearMark() { this.mark = null; this.route = null; sceneState.tx = sceneState.ty = null; }
};
OW.POCKET = 24000;

const OW_NAMES = {
    head: ['Thanh Phong', 'Lạc Nhật', 'Bạch Lộ', 'Hàn Yên', 'Thương Lang', 'Tịch Chiếu', 'Vân Trạch', 'Phi Hồng', 'Cô Nhạn', 'Trường Ca', 'Ngưng Bích', 'Lưu Quang', 'Đoạn Trường', 'Tỉnh Nguyệt', 'Thính Vũ', 'Quy Vân', 'Táng Tiên', 'Bất Quy', 'Cửu Khúc', 'Vọng Thiên', 'Huyền Nha', 'Ly Hồn', 'Kinh Trập', 'Bàn Long', 'Phục Hổ', 'Vô Danh', 'Dã Hạc', 'Khô Cốt', 'Tùng Đào'],
    meadow: ['Nguyên', 'Bình Nguyên', 'Pha', 'Thảo Nguyên', 'Dã', 'Cương'], forest: ['Lâm', 'Sâm Lâm', 'Cổ Lâm', 'Ổ', 'Lâm Hải'], peach: ['Hoa Lâm', 'Đào Pha', 'Ổ', 'Cốc'],
    wither: ['Hoang Nguyên', 'Khô Lâm', 'Cương', 'Cổ Đạo', 'Pha'], snow: ['Tuyết Nguyên', 'Băng Nguyên', 'Tuyết Lĩnh', 'Hàn Địa'], ash: ['Tiêu Thổ', 'Hỏa Nguyên', 'Xích Địa', 'Dung Cốc'], sand: ['Sa Mạc', 'Đại Mạc', 'Sa Khâu', 'Hoang Mạc'],
    swamp: ['Đại Trạch', 'Chiểu', 'Độc Trạch', 'Vụ Chiểu'], blood: ['Huyết Nguyên', 'Ma Thổ', 'Huyết Khâu', 'Táng Địa'], sea: ['Hải Ngạn', 'Triều Than', 'Hải Khẩu', 'Sa Châu'], jade: ['Tiên Nguyên', 'Ngọc Pha', 'Linh Dã', 'Vân Châu']
};

if (typeof window !== 'undefined') {
    Object.assign(window, { OpenWorld, OpenLand, owOn });
    owDefine('pham', { names: OW_NAMES });
    const style = document.createElement('style');
    style.textContent = `#owBanner{position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:40;pointer-events:none;text-align:center;opacity:0;padding:10px 54px 12px;
background:linear-gradient(90deg,rgba(24,14,8,0),rgba(24,14,8,.74) 22%,rgba(24,14,8,.74) 78%,rgba(24,14,8,0));border-image:linear-gradient(90deg,transparent,#d9b25a,transparent) 1;border-width:1px 0;border-style:solid}
#owBanner b{display:block;font:600 27px/1.25 Philosopher,'Noto Serif',serif;color:#f6e6bd;letter-spacing:.04em;text-shadow:0 2px 6px #000}#owBanner span{font:13px/1.4 'Be Vietnam Pro',sans-serif;color:#d7c296}
#owBanner.show{animation:owBanner 3.2s ease-out}@keyframes owBanner{0%{opacity:0;transform:translate(-50%,-10px)}12%,72%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
@media (max-width:640px){#owBanner{top:27%;padding:8px 34px 10px}#owBanner b{font-size:21px}}@media (prefers-reduced-motion:reduce){#owBanner.show{animation-name:owBannerStill}@keyframes owBannerStill{0%,80%{opacity:1}100%{opacity:0}}}`;
    document.head.appendChild(style);
}
