/* ===========================================================
   ĐỊA HÌNH — núi nhiều tầng có đường mòn lên đỉnh, cao nguyên vách đá có thang dây và bậc đá,
   khe vực có cầu xích, suối có đá kê chân, sườn đá vụn đi chậm, cửa hang dẫn vào hầm ngục.
   Khu hầm ngục là mê cung phòng và hành lang lát đá, tối, có đèn lồng và bẫy.
   Mọi thứ tính theo tọa độ thế giới, sinh cố định theo khu vực.
=========================================================== */
const TERRAIN_BAND = 60;
/* Vách cao bao nhiêu điểm: núi, cao nguyên; bậc thềm trong của núi thấp hơn để còn lối đi vòng */
const TERRAIN_FACE = { mountain: 250, plateau: 210, inner: 0.15 };
const TERRAIN_GAP_W = 78;
const TERRAIN_RAVINE_W = 84;
const TERRAIN_BRIDGE_HALF = 48;
const TERRAIN_STREAM_W = 74;
const TERRAIN_EDGE = 340;
const TERRAIN_SLOW = { climb: 0.55, stream: 0.55, scree: 0.7 };
const TERRAIN_COUNTS = {
    wild: { mtn: 1, plat: 2, rav: 1, str: 1, scree: 3 },
    gate: { mtn: 1, plat: 1, rav: 0, str: 1, scree: 2 },
    sect: { mtn: 0, plat: 1, rav: 0, str: 1, scree: 1 },
    town: { mtn: 0, plat: 0, rav: 0, str: 1, scree: 0 }
};
const TERRAIN_TRAP_CYCLE = 2.6;
const TERRAIN_TRAP_ON = 0.8;
const TERRAIN_TRAP_R = 28;
const TERRAIN_TRAP_DMG = 0.05;
const TERRAIN_CORRIDOR_W = 150;
const TERRAIN_TAU = Math.PI * 2;

/* ---------- Tranh vẽ tay 2.5D nhìn chéo từ trên (base SDXL, assets/map): texture lặp liền mạch và sprite cảnh vật nền trong.
   Tải lười lần đầu cần; ảnh chưa về thì các hàm vẽ quay về nét vẽ thủ tục ---------- */
const MAP_ART_DIR = 'assets/map/';
const MAP_ART_TILES = ['grass', 'dirt', 'snow', 'snowpath', 'ice', 'ash', 'water', 'flag', 'cliff', 'cliffgrey'];
/* Loại cảnh vật -> tên ảnh và số biến thể. Tên loại cũ (pine, taihu...) giữ nguyên vì là khóa của bản vẽ thủ tục dự phòng */
const MAP_ART_SPRITES = {
    pine: ['tree', 3], bamboo: ['bamboo', 2], plum: ['blossom', 1], willow: ['willow', 2], spirittree: ['spirittree', 1], deadtree: ['deadtree', 1], snowpine: ['snowpine', 2], icetree: ['icetree', 1],
    fern: ['fern', 2], shrub: ['shrub', 4], log: ['log', 2], taihu: ['crag', 2], stones: ['crag', 2], crag: ['crag', 2], basalt: ['basalt', 2], sandrock: ['sandrock', 2], snowrock: ['snowrock', 2], crystal: ['crystal', 1],
    house: ['house', 3], gate: ['gate', 1], dais: ['dais', 1], table: ['table', 1], pot: ['pot', 1], lantern: ['lantern', 1], fence: ['fence', 1], sign: ['sign', 1],
    icefall: ['icefall', 1], ding: ['ding', 1], icespire: ['icespire', 1], waterfall: ['waterfall', 2], cave: ['cave', 2]
};
const MapArt = {
    img: {},
    pats: new Map(),
    /* Tải từng ảnh khi nơi đang đứng cần tới; kèm phiên bản game để trình duyệt không dùng lại ảnh cũ cùng tên */
    need(n) {
        let im = this.img[n];
        if (im || typeof Image === 'undefined') return im;
        const ver = document.body?.dataset?.gameVersion || '';
        im = this.img[n] = new Image(); im.decoding = 'async'; loadImageAgain(im, `${MAP_ART_DIR}${n}.webp${ver ? `?v=${ver}` : ''}`);
        return im;
    },
    get(n) {
        const im = this.need(n);
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    },
    /* Đã tải xong, kể cả lỗi: dùng cho ảnh có cũng được, không có cũng được */
    settled(n) { return !!this.need(n)?.complete; },
    /* Tên mọi biến thể ảnh của một loại vật */
    names(kind) {
        const e = MAP_ART_SPRITES[kind];
        return e ? Array.from({ length: e[1] }, (_, i) => `${e[0]}${i + 1}`) : [];
    },
    sprite(kind, v) {
        const e = MAP_ART_SPRITES[kind];
        return e ? this.get(`${e[0]}${(v % e[1]) + 1}`) : null;
    },
    /* Mẫu lặp giữ nguyên độ phân giải ảnh gốc, một ô trải ra `world` đơn vị bản đồ (nét ở mọi mức phóng) */
    tile(g, n, world, tint = null) {
        const key = `tile|${n}|${world}|${tint}`;
        let p = this.pats.get(key);
        if (p) return p;
        const im = this.get(n);
        if (!im) return null;
        let src = im;
        if (tint) {
            src = document.createElement('canvas'); src.width = im.naturalWidth; src.height = im.naturalHeight;
            const cg = src.getContext('2d'); cg.drawImage(im, 0, 0); cg.globalCompositeOperation = 'multiply'; cg.fillStyle = tint; cg.fillRect(0, 0, src.width, src.height);
        }
        p = g.createPattern(src, 'repeat');
        p.setTransform(new DOMMatrix().scale(world / im.naturalWidth));
        this.pats.set(key, p);
        return p;
    },
    /* Như tile nhưng đổi sắc theo độ sáng: ramp là dãy màu từ tối tới sáng. Trình duyệt chặn đọc điểm ảnh thì dùng ảnh gốc */
    graded(g, n, world, ramp, contrast = 1) {
        const job = this.gradeJob(g, n, world, ramp, contrast);
        if (!job || job.done) return job && job.done;
        while (!job.step(1e9)) { /* làm trọn một lần */ }
        return job.done;
    },
    /* Việc nhuộm một mẫu nền, chia được thành nhiều khung hình (step nhận số ms cho phép). done: mẫu đã xong */
    jobs: new Map(),
    gradeJob(g, n, world, ramp, contrast = 1) {
        const key = `ramp|${n}|${world}|${ramp.join()}|${contrast}`, have = this.pats.get(key);
        if (have) { have.at = performance.now(); return { done: have }; }
        if (this.jobs.has(key)) return this.jobs.get(key);
        const im = this.get(n);
        if (!im) return null;
        const S = Math.min(typeof sceneryQuality === 'function' && sceneryQuality().light ? 512 : 1024, im.naturalWidth), draw = (q, w) => { const c = document.createElement('canvas'); c.width = c.height = w; const cg = c.getContext('2d', { willReadFrequently: true }); cg.imageSmoothingQuality = 'high'; cg.drawImage(im, 0, 0, w, w); return cg; };
        let cg = null, lut = null, y = 0; const R = 48;
        const job = { done: null, step: ms => {
            const from = performance.now();
            if (!cg) { cg = draw(im, S); if (ms < 1e6) return false; }
            if (!lut) try {
                const a = draw(im, 192).getImageData(0, 0, 192, 192).data, hist = new Uint32Array(256);
                for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 128) hist[(a[i] * 77 + a[i + 1] * 151 + a[i + 2] * 28) >> 8]++;
                const tot = hist.reduce((x, v) => x + v, 0); let lo = 0, hi = 255, q = 0;
                while (lo < 254 && (q += hist[lo]) < tot * 0.012) lo++;
                q = 0; while (hi > lo + 8 && (q += hist[hi]) < tot * 0.012) hi--;
                const cols = ramp.map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))); lut = new Uint8Array(768);
                for (let v = 0; v < 256; v++) { const t = (0.5 + (Math.max(0, Math.min(1, (v - lo) / (hi - lo))) - 0.5) * contrast) * (cols.length - 1), k = Math.min(cols.length - 2, Math.floor(t)), f = t - k; for (let c = 0; c < 3; c++) lut[v * 3 + c] = Math.round(cols[k][c] + (cols[k + 1][c] - cols[k][c]) * f); }
            } catch (e) { y = S; /* mở bằng file:// */ }
            while (y < S) {
                const d = cg.getImageData(0, y, S, Math.min(R, S - y)), a = d.data;
                for (let i = 0; i < a.length; i += 4) { const v = ((a[i] * 77 + a[i + 1] * 151 + a[i + 2] * 28) >> 8) * 3; a[i] = lut[v]; a[i + 1] = lut[v + 1]; a[i + 2] = lut[v + 2]; }
                cg.putImageData(d, 0, y); y += R; if (performance.now() - from > ms) return false;
            }
            const out = document.createElement('canvas'); out.width = out.height = S; out.getContext('2d').drawImage(cg.canvas, 0, 0);
            const p = g.createPattern(out, 'repeat'); p.setTransform(new DOMMatrix().scale(world / S)); p.at = performance.now(); this.pats.set(key, p); this.jobs.delete(key); job.done = p; return true;
        } };
        this.jobs.set(key, job);
        return job;
    },
    /* Mẫu lặp đã nhuộm (multiply) theo màu; scale = cỡ ô so với ảnh gốc 512 */
    pattern(g, n, tint = null, amount = 1, scale = 1) {
        const key = `${n}|${tint}|${amount}|${scale}`;
        let p = this.pats.get(key);
        if (p) return p;
        const im = this.get(n);
        if (!im) return null;
        const c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * scale); c.height = Math.round(im.naturalHeight * scale);
        const cg = c.getContext('2d');
        cg.drawImage(im, 0, 0, c.width, c.height);
        if (tint) { cg.globalCompositeOperation = 'multiply'; cg.globalAlpha = amount; cg.fillStyle = tint; cg.fillRect(0, 0, c.width, c.height); }
        p = g.createPattern(c, 'repeat');
        if (this.pats.size > 40) this.pats.clear();
        this.pats.set(key, p);
        return p;
    }
};

function terrainRand(seed) {
    let v = (seed >>> 0) % 2147483647 || 1;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

function terrainHash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}

function terrainNoise(m, a) {
    return 1 + 0.12 * Math.sin(3 * a + m.s) + 0.07 * Math.sin(5 * a + m.s * 2.3) + 0.04 * Math.sin(9 * a + m.s * 0.7);
}

function terrainAngleDiff(a, b) {
    return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function terrainRingR(m, ring, a) {
    return m.R * ring.f * terrainNoise(m, a);
}

/* ---------- sinh địa hình ---------- */
function terrainBuild(loc, spots) {
    const T = { massifs: [], ravines: [], streams: [], scree: [], caves: [], dungeon: null };
    if (!loc || loc.seatOnly || typeof scenePlaza !== 'function') return T;
    const rand = terrainRand(terrainHash(loc.id) + 101);
    const plaza = scenePlaza(loc), boss = sceneBossSpot(loc);
    if (loc.type === 'dungeon') { T.dungeon = terrainDungeon(loc, spots, plaza, boss, rand); return T; }
    const counts = TERRAIN_COUNTS[loc.type] || TERRAIN_COUNTS.wild;
    const placed = []; let dangVach = false;
    const clear = (x, y, R) => {
        const ex = (x - plaza.cx) / (plaza.rx * 1.1 + R + 260), ey = (y - plaza.cy) / (plaza.ry * 1.1 + R + 260);
        if (ex * ex + ey * ey < 1) return false;
        if (Math.hypot(x - boss.x, y - boss.y) < R + 420) return false;
        /* Khu có tường: núi đứng hẳn ngoài; suối, khe thì xét từng điểm sau khi vạch xong */
        if (thanhNe(loc, x, y, dangVach ? 100 : R + 130) || raoTrong(loc, x, y, dangVach ? 700 : R + 130) || raoLoi(loc, x, y, dangVach ? 160 : R + 110)) return false;
        if (Math.hypot(x - plaza.entry.x, y - plaza.entry.y) < R + 300) return false;
        if (spots.some(s => Math.hypot(s.x - x, s.y - y) < R + 200)) return false;
        return placed.every(p => Math.hypot(p.x - x, p.y - y) > R + p.R + 180);
    };
    const place = R => {
        for (let i = 0; i < 70; i++) {
            const x = TERRAIN_EDGE + R * 0.5 + rand() * (SCENE_W - 2 * TERRAIN_EDGE - R);
            const y = TERRAIN_EDGE + R * 0.5 + rand() * (SCENE_H - 2 * TERRAIN_EDGE - R);
            if (clear(x, y, R)) { placed.push({ x, y, R }); return { x, y }; }
        }
        return null;
    };
    for (let i = 0; i < counts.mtn; i++) {
        const R = 640 + rand() * 260, at = place(R * 1.08 + TERRAIN_FACE.mountain * 0.6);
        if (!at) continue;
        /* Lối leo luôn ở mặt vách phía nam, mặt duy nhất nhìn thấy: chọn bên gần quảng trường hơn */
        const side = plaza.cx >= at.x ? -1 : 1;
        T.massifs.push(terrainAccess({ kind: 'mountain', x: at.x, y: at.y - TERRAIN_FACE.mountain * 0.3, R, s: rand() * 10, rings: [
            { f: 1, face: TERRAIN_FACE.mountain, gaps: [{ a: Math.PI / 2 + side * (0.3 + rand() * 0.16), kind: 'stairs' }] },
            { f: 0.68, face: R * TERRAIN_FACE.inner, gaps: [{ a: Math.PI / 2 - side * (0.36 + rand() * 0.2), kind: 'ladder' }] },
            { f: 0.4, face: R * TERRAIN_FACE.inner * 0.9, gaps: [{ a: Math.PI / 2 + side * (0.2 + rand() * 0.25), kind: 'stairs' }] }
        ] }));
    }
    for (let i = 0; i < counts.plat; i++) {
        const R = 320 + rand() * 190, at = place(R * 1.1 + TERRAIN_FACE.plateau * 0.6);
        if (!at) continue;
        const side = plaza.cx >= at.x ? -1 : 1;
        T.massifs.push(terrainAccess({ kind: 'plateau', x: at.x, y: at.y - TERRAIN_FACE.plateau * 0.3, R, s: rand() * 10, rings: [
            { f: 1, face: TERRAIN_FACE.plateau, gaps: [{ a: Math.PI / 2 + side * (0.3 + rand() * 0.15), kind: 'ladder' }, { a: Math.PI / 2 - side * (0.42 + rand() * 0.2), kind: 'stairs' }] }
        ] }));
    }
    const vach = (R, len, wobble) => { for (let t = 0; ; t++) { dangVach = true; const n = placed.length, L = terrainLine(rand, place, R, len, wobble); dangVach = false; if (!thanhKhu(loc) || t > 9 || !L || !L.pts.some(p => thanhNe(loc, p[0], p[1], 170))) return L && t > 9 && L.pts.some(p => thanhNe(loc, p[0], p[1], 170)) ? null : L; placed.length = n; } };
    for (let i = 0; i < counts.rav; i++) {
        const line = vach(1100, 2000 + rand() * 700, 160);
        if (line) T.ravines.push({ ...line, bridges: [0.3, 0.72].map(t => t * line.len) });
    }
    for (let i = 0; i < counts.str; i++) {
        const line = vach(1300, 2600 + rand() * 900, 220);
        if (line) T.streams.push({ ...line, stones: [0.22, 0.55, 0.85].map(t => t * line.len) });
    }
    for (let i = 0; i < counts.scree; i++) {
        const R = 170 + rand() * 120, at = place(R);
        if (at) T.scree.push({ x: at.x, y: at.y, R, s: rand() * 1000 });
    }
    const dungeonLink = (loc.links || []).find(id => LOCATIONS[id]?.type === 'dungeon');
    const host = T.massifs.find(m => m.kind === 'mountain') || T.massifs[0];
    if (dungeonLink && host) {
        /* Cửa hang ở chân vách, giữa hai lối lên */
        const ring = host.rings[0], a = Math.PI / 2 - Math.sign(ring.gaps[0].a - Math.PI / 2) * 0.12;
        const rr = terrainRingR(host, ring, a) - TERRAIN_BAND * 0.2;
        T.caves.push({ x: host.x + Math.cos(a) * rr, y: host.y + Math.sin(a) * rr + ring.face + 30, a, host, target: dungeonLink });
    }
    return T;
}

/* Chốt chỗ đặt thang: x là trục thang, top là mép vách, foot là chân vách */
function terrainAccess(m) {
    m.rings.forEach(ring => ring.gaps.forEach(g => {
        const rr = terrainRingR(m, ring, g.a) - TERRAIN_BAND * 0.2;
        g.x = m.x + Math.cos(g.a) * rr;
        g.top = m.y + Math.sin(g.a) * rr;
        g.foot = g.top + ring.face;
    }));
    return m;
}

/* Đường cong dài (khe vực, suối) đi qua một vùng trống, lắc theo hình sin */
function terrainLine(rand, place, R, len, wobble) {
    const at = place(R);
    if (!at) return null;
    const ang = rand() * Math.PI, n = 28, pts = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n - 0.5, off = Math.sin(t * 6 + rand() * 0.2) * wobble;
        pts.push([at.x + Math.cos(ang) * t * len - Math.sin(ang) * off, at.y + Math.sin(ang) * t * len + Math.cos(ang) * off]);
    }
    const inside = pts.filter(p => p[0] > TERRAIN_EDGE && p[1] > TERRAIN_EDGE && p[0] < SCENE_W - TERRAIN_EDGE && p[1] < SCENE_H - TERRAIN_EDGE);
    if (inside.length < 8) return null;
    const cum = [0];
    for (let i = 1; i < inside.length; i++) cum.push(cum[i - 1] + Math.hypot(inside[i][0] - inside[i - 1][0], inside[i][1] - inside[i - 1][1]));
    return { pts: inside, cum, len: cum[cum.length - 1], x: at.x, y: at.y, R };
}

/* Điểm gần nhất trên đường cong: khoảng cách và vị trí dọc đường */
function terrainLineNear(L, x, y) {
    let best = 1e9, s = 0;
    for (let i = 1; i < L.pts.length; i++) {
        const [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i];
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
        const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
        if (d < best) { best = d; s = L.cum[i - 1] + Math.sqrt(l2) * t; }
    }
    return { d: best, s };
}

/* ---------- hầm ngục: sảnh vào, phòng boss, các phòng giữa, hành lang chữ L ---------- */
function terrainDungeon(loc, spots, plaza, boss, rand) {
    const text = `${loc.name} ${loc.desc || ''}`.toLowerCase();
    const theme = /mộ|lăng|thi|hài/.test(text) ? 'tomb' : /khoáng|mỏ/.test(text) ? 'mine' : /thiên môn|điện|cung|thiên binh/.test(text) ? 'palace' : /ma|uyên|vực|hỏa|diệm/.test(text) ? 'abyss' : 'cave';
    let x0 = plaza.cx - plaza.rx * 1.05, x1 = plaza.cx + plaza.rx * 1.05, y0 = plaza.cy - plaza.ry * 1.05, y1 = Math.max(plaza.cy + plaza.ry * 1.05, plaza.entry.y + 120);
    const clampR = r => ({ x: Math.max(60, r.x), y: Math.max(60, r.y), w: Math.min(SCENE_W - 60, r.x + r.w) - Math.max(60, r.x), h: Math.min(SCENE_H - 60, r.y + r.h) - Math.max(60, r.y) });
    const hall = clampR({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    const bossRoom = clampR({ x: boss.x - 420, y: boss.y - 300, w: 840, h: 560 });
    const rooms = [];
    /* Điểm đặt sẵn nằm ngoài sảnh (NPC lạc, chỗ ẩn) có gian nhỏ riêng */
    const inRect = (r, p, m = 0) => p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m;
    spots.forEach(p => {
        if (inRect(hall, p, -100) || inRect(bossRoom, p, -100) || rooms.some(r => inRect(r, p, -90))) return;
        rooms.push(clampR({ x: p.x - 200, y: p.y - 190, w: 400, h: 330 }));
    });
    const cols = 4, rows = 2, top = 240, bottom = Math.min(hall.y, bossRoom.y + bossRoom.h + 900) - 160;
    const cw = (SCENE_W - 480) / cols, ch = Math.max(700, (bottom - top) / rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const w = cw * (0.5 + rand() * 0.25), h = Math.min(ch * (0.55 + rand() * 0.25), 900);
        const room = { x: 240 + c * cw + rand() * (cw - w), y: top + r * ch + rand() * Math.max(0, ch - h), w, h };
        const hit = (a, b) => a.x < b.x + b.w + 120 && b.x < a.x + a.w + 120 && a.y < b.y + b.h + 120 && b.y < a.y + a.h + 120;
        if (hit(room, bossRoom) || hit(room, hall) || rooms.some(q => hit(room, q)) || room.y + room.h > SCENE_H - 200) continue;
        rooms.push(room);
    }
    const all = [hall, bossRoom, ...rooms];
    const center = r => [r.x + r.w / 2, r.y + r.h / 2];
    const corridors = [];
    const link = (a, b) => {
        const [ax, ay] = center(a), [bx, by] = center(b), hw = TERRAIN_CORRIDOR_W / 2;
        corridors.push({ x: Math.min(ax, bx) - hw, y: ay - hw, w: Math.abs(bx - ax) + hw * 2, h: hw * 2 });
        corridors.push({ x: bx - hw, y: Math.min(ay, by) - hw, w: hw * 2, h: Math.abs(by - ay) + hw * 2 });
    };
    const joined = [hall], left = [bossRoom, ...rooms];
    while (left.length) {
        let bi = 0, bj = 0, bd = 1e12;
        left.forEach((r, i) => joined.forEach((q, j) => { const [ax, ay] = center(r), [bx, by] = center(q), d = Math.hypot(ax - bx, ay - by); if (d < bd) { bd = d; bi = i; bj = j; } }));
        link(joined[bj], left[bi]);
        joined.push(left.splice(bi, 1)[0]);
    }
    /* Thế giới mở: cửa hầm thông thẳng ra đất ngoài ở mép nam */
    if (owOn(loc)) corridors.push({ x: plaza.cx - 110, y: hall.y + hall.h - 60, w: 220, h: SCENE_H - hall.y - hall.h + 260 });
    const rects = [...all, ...corridors];
    const lanterns = [], traps = [], props = [];
    all.forEach((r, i) => {
        for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) lanterns.push({ x: r.x + 70 + fx * (r.w - 140), y: r.y + 80 + fy * (r.h - 150) });
        if (r === hall || r === bossRoom) return;
        traps.push({ x: r.x + r.w * (0.3 + rand() * 0.4), y: r.y + r.h * (0.35 + rand() * 0.3), kind: 'fire', phase: rand() * TERRAIN_TRAP_CYCLE });
        const n = 2 + Math.floor(rand() * 3);
        for (let k = 0; k < n; k++) props.push({ x: r.x + 90 + rand() * (r.w - 180), y: r.y + 110 + rand() * (r.h - 200), kind: theme, s: rand() });
    });
    corridors.forEach(c => {
        const long = c.w > c.h, L = long ? c.w : c.h;
        if (L < 500) return;
        traps.push({ x: c.x + (long ? c.w * (0.35 + rand() * 0.3) : c.w / 2), y: c.y + (long ? c.h / 2 : c.h * (0.35 + rand() * 0.3)), kind: 'spikes', phase: rand() * TERRAIN_TRAP_CYCLE });
        for (let t = 400; t < L - 200; t += 620) lanterns.push({ x: c.x + (long ? t : c.w / 2 - 50), y: c.y + (long ? 24 : t) });
    });
    const D = { theme, rects, rooms: all, hall, bossRoom, corridors, lanterns, traps, props, faces: [] };
    rects.forEach(r => {
        for (let x = r.x; x < r.x + r.w; x += 24) if (!terrainDungeonIn(D, x + 12, r.y - 14, 0)) D.faces.push({ x, y: r.y, w: Math.min(24, r.x + r.w - x) });
    });
    return D;
}

function terrainDungeonIn(D, x, y, pad) {
    return D.rects.some(r => x > r.x + pad && x < r.x + r.w - pad && y > r.y + pad && y < r.y + r.h - pad);
}

/* ---------- va chạm và tốc độ ---------- */
function terrainActive() {
    if (OpenWorld.painting) return null;
    if (OpenWorld.pocket) return OpenWorld.pocket.T;
    return typeof sceneState !== 'undefined' && sceneState.terrain && sceneState.terrain.locId === sceneState.locId ? sceneState.terrain : null;
}

function terrainMassifAt(m, x, y, pad) {
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy);
    if (d > m.R * 1.25 + TERRAIN_BAND + m.rings[0].face + pad) return null;
    const a = Math.atan2(dy, dx);
    for (const ring of m.rings) {
        /* Vách phía nam hiện cả mặt đá: dải chặn phủ hết mặt vách đó, chỉ chừa cột thang */
        const face = Math.max(0, Math.sin(a)) * ring.face;
        const rr = terrainRingR(m, ring, a) - TERRAIN_BAND * 0.2 + face * 0.5;
        if (Math.abs(d - rr) >= TERRAIN_BAND / 2 + face * 0.5 + pad) continue;
        const gap = ring.gaps.find(g => Math.abs(x - g.x) < TERRAIN_GAP_W / 2 - pad * 0.4 && y > g.top - TERRAIN_BAND * 1.4 && y < g.foot + TERRAIN_BAND * 1.4);
        return gap ? { climb: gap.kind } : { solid: true };
    }
    return null;
}

/* Chỗ phải để trống cho lối đi: cửa bậc thang, thang dây và các bậc thềm hẹp của núi */
function terrainKeepClear(x, y, r = 0) {
    const T = terrainActive();
    /* Bãi Luyện Phi Hành (phihanh.js) */
    if (T?.bay && Math.hypot(x - T.bay.x, (y - T.bay.y) / 0.62) < T.bay.r + 30 + r) return true;
    if (!T || T.dungeon) return false;
    return T.massifs.some(m => {
        const d = Math.hypot(x - m.x, y - m.y);
        if (d > m.R * 1.4 + 200 + m.rings[0].face) return false;
        if (m.kind === 'mountain' && d < m.R * 1.12 + r) return true;
        return m.rings.some(ring => ring.gaps.some(g => Math.abs(x - g.x) < 96 + r && y > g.top - 130 - r && y < g.foot + 150 + r));
    }) || T.ravines.some(L => L.bridges.some(q => { const p = terrainAlong(L, q); return Math.hypot(p.x - x, p.y - y) < 130 + r; }));
}

function terrainSolid(x, y, pad = 0) { return terrainSolidIn(terrainActive(), x, y, pad); }

function terrainSolidIn(T, x, y, pad = 0) {
    if (!T) return false;
    if (T.dungeon) return !terrainDungeonIn(T.dungeon, x, y, pad);
    for (const m of T.massifs) { const h = terrainMassifAt(m, x, y, pad); if (h && h.solid) return true; }
    for (const L of T.ravines) {
        if (Math.hypot(x - L.x, y - L.y) > L.len) continue;
        const n = terrainLineNear(L, x, y);
        if (n.d < TERRAIN_RAVINE_W / 2 + pad && !L.bridges.some(s => Math.abs(n.s - s) < TERRAIN_BRIDGE_HALF - pad * 0.5)) return true;
    }
    return false;
}

function terrainSpeed(x, y) {
    if (owOn() && OpenWorld.outside(x, y)) return OpenWorld.speed(x, y);
    const T = terrainActive();
    if (!T || T.dungeon) return null;
    for (const m of T.massifs) { const h = terrainMassifAt(m, x, y, 0); if (h && h.climb) return { mul: TERRAIN_SLOW.climb, climb: h.climb }; }
    for (const L of T.streams) {
        if (Math.hypot(x - L.x, y - L.y) > L.len) continue;
        const n = terrainLineNear(L, x, y);
        if (n.d < TERRAIN_STREAM_W / 2 && !L.stones.some(s => Math.abs(n.s - s) < 40)) return { mul: TERRAIN_SLOW.stream, climb: null, wade: true };
    }
    for (const z of T.scree) if (Math.hypot((x - z.x) / z.R, (y - z.y) / (z.R * 0.6)) < 1) return { mul: TERRAIN_SLOW.scree, climb: null };
    return null;
}

/* Bẫy hầm ngục: chông và phun lửa bật tắt theo nhịp, dẫm lúc bật thì mất máu (không chết vì bẫy) */
function terrainTrapOn(trap, now) {
    return ((now / 1000 + trap.phase) % TERRAIN_TRAP_CYCLE) < TERRAIN_TRAP_ON;
}

function terrainTick(F, p, now) {
    const T = terrainActive();
    if (!T || !T.dungeon || p.flying || p.state === 'dead') return;
    if (now < (p.trapAt || 0) + 900 || now < (p.invulnUntil || 0) || now < (p.dodgeUntil || 0)) return;
    const trap = T.dungeon.traps.find(t => terrainTrapOn(t, now) && Math.hypot(t.x - p.x, t.y - p.y) < TERRAIN_TRAP_R + (p.r || 16) * 0.5);
    if (!trap) return;
    const dmg = Math.max(1, Math.round((p.maxHp || 100) * TERRAIN_TRAP_DMG));
    p.hp = Math.max(1, p.hp - dmg);
    p.trapAt = now;
    F.ctx?.fx?.number?.(p.x, p.y - (p.r || 16) - 14, `-${dmg}`, 'damage');
    if (!F.trapSaid || now - F.trapSaid > 6000) { F.trapSaid = now; F.say?.(trap.kind === 'fire' ? 'Trúng lửa phun từ khe đá!' : ruotOf() ? 'Dẫm phải trận cấm!' : 'Dẫm phải bẫy chông!'); }
}

/* ---------- vẽ ---------- */
const TERRAIN_INK = 'rgba(58,40,26,.9)';

function terrainPoly(g, m, ring, off, dy = 0) {
    g.beginPath();
    for (let i = 0; i <= 96; i++) {
        const a = i / 96 * TERRAIN_TAU, r = terrainRingR(m, ring, a) + off;
        const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r + dy;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.closePath();
}

function terrainInView(F, x, y, R) {
    return x + R > F.cam.x && x - R < F.cam.x + F.viewWorldW && y + R > F.cam.y && y - R < F.cam.y + F.viewWorldH;
}

/* Đá vách theo quần xã: nơi có cỏ dùng đá phủ rêu, nơi tuyết, tro, cát dùng đá xám nhuộm sắc */
function terrainCliff(g, locId, scale) {
    const B = sceneryBiome(locId);
    if (B === SCENERY_BASE) return MapArt.tile(g, 'cliff', 512 * scale, '#e2dac8');
    return MapArt.graded(g, 'cliffgrey', 512 * scale, [`#${B.ink.split(',').map(v => Math.min(255, +v + 14).toString(16).padStart(2, '0')).join('')}`, B.rock[2], B.rock[0], B.rock[1]]);
}

/* Khối vách: quét mép trên thẳng xuống chân, gộp thành một hình để hai bên sườn không bị thóp */
function terrainWall(m, ring, off, from, to) {
    const p = new Path2D(), n = Math.max(1, Math.ceil((to - from) / 26));
    for (let k = 0; k <= n; k++) {
        const dy = from + (to - from) * k / n;
        for (let i = 0; i <= 72; i++) {
            const a = i / 72 * TERRAIN_TAU, r = terrainRingR(m, ring, a) + off, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r + dy;
            if (i) p.lineTo(x, y); else p.moveTo(x, y);
        }
        p.closePath();
    }
    return p;
}

/* Mép vách phía nam tại góc a */
function terrainEdge(m, ring, a) {
    const r = terrainRingR(m, ring, a) - TERRAIN_BAND * 0.2;
    return { x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r };
}

function terrainDrawFace(F, g, m, ring, k) {
    const off = -TERRAIN_BAND * 0.2, H = ring.face, R = m.R * ring.f, low = m.y + R + H;
    /* Bóng núi đổ xuống đất, lệch về bên phải: vách càng cao bóng càng dài */
    g.save();
    g.translate(H * 0.3, H * 0.16);
    const wall = terrainWall(m, ring, off, 0, H);
    g.fillStyle = 'rgba(14,12,20,.2)'; g.fill(wall);
    g.translate(-H * 0.14, -H * 0.05);
    g.fillStyle = 'rgba(14,12,20,.2)'; g.fill(wall);
    g.restore();
    const base = g.createLinearGradient(0, m.y, 0, low);
    base.addColorStop(0, '#6b6252'); base.addColorStop(1, '#2a2620');
    g.fillStyle = base; g.fill(wall);
    const cliff = terrainCliff(g, F.locId, 0.62);
    if (cliff) { g.fillStyle = cliff; g.fill(wall); g.fillStyle = 'rgba(255,236,204,.13)'; g.fill(wall); }
    g.save();
    g.clip(wall);
    /* Sáng từ trái, tối dần sang phải; sát mép trên tối vì đá nhô, giữa sáng, chân vách chìm trong bóng */
    const side = g.createLinearGradient(m.x - R, 0, m.x + R, 0);
    side.addColorStop(0, 'rgba(255,240,205,.2)'); side.addColorStop(0.4, 'rgba(255,240,205,.04)'); side.addColorStop(0.7, 'rgba(16,12,18,.18)'); side.addColorStop(1, 'rgba(16,12,18,.32)');
    g.fillStyle = side; g.fillRect(m.x - R * 1.4, m.y - R * 1.4, R * 2.8, R * 2.8 + H);
    const col = Math.max(18, H * 0.11), n = Math.max(10, Math.round(R * Math.PI / col));
    for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI, e = terrainEdge(m, ring, a), w = R * Math.PI / n * Math.max(0.25, Math.sin(a)), v = Math.abs(Math.sin(i * 3.3 + m.s)), u = Math.abs(Math.sin(i * 1.7 + m.s * 2));
        /* Trụ đá: mặt sáng bên trái, khe tối bên phải, chạy suốt chiều cao */
        const h = H * (0.72 + 0.28 * v);
        g.fillStyle = `rgba(255,242,212,${0.05 + 0.1 * u})`;
        g.beginPath(); g.moveTo(e.x - w * 0.3, e.y + 10); g.lineTo(e.x + w * 0.12, e.y + 16); g.lineTo(e.x + w * 0.02, e.y + h * 0.9); g.lineTo(e.x - w * 0.36, e.y + h * 0.78); g.closePath(); g.fill();
        /* Khe nứt: thưa, dài ngắn khác nhau, gãy khúc, toè nhánh; không kẻ đều như hàng rào */
        if (Math.sin(i * 12.9 + m.s * 7) > 0.05) {
            const y0 = e.y + 4 + H * 0.35 * Math.abs(Math.sin(i * 5.1)), len = H * (0.2 + 0.42 * v), k1 = (u - 0.5) * w * 0.7, k2 = (v - 0.5) * w * 0.9;
            g.lineCap = 'round';
            g.strokeStyle = `rgba(14,10,10,${(0.2 + 0.24 * v).toFixed(2)})`; g.lineWidth = 1.2 + u * 1.8;
            g.beginPath(); g.moveTo(e.x + w * 0.35, y0); g.lineTo(e.x + w * 0.35 + k1, y0 + len * 0.34); g.lineTo(e.x + w * 0.3 + k2, y0 + len * 0.66); g.lineTo(e.x + w * 0.4 + k1 * 0.6, y0 + len); g.stroke();
            g.lineWidth = 1;
            g.beginPath(); g.moveTo(e.x + w * 0.35 + k1, y0 + len * 0.34); g.lineTo(e.x + w * 0.35 + k1 + w * 0.3, y0 + len * 0.5); g.stroke();
        }
        /* Gờ đá ngang và chỗ rêu bám trên gờ */
        for (const q of [0.3, 0.56, 0.8]) {
            if ((i * 7 + q * 100 | 0) % 3 === 0) continue;
            const y = e.y + H * (q + 0.06 * Math.sin(i * 2.7 + q * 9)), lw = w * (0.7 + 0.5 * u);
            g.fillStyle = 'rgba(12,9,10,.34)'; g.beginPath(); g.ellipse(e.x, y + 5, lw * 0.62, 5, 0, 0, TERRAIN_TAU); g.fill();
            g.fillStyle = 'rgba(236,224,194,.26)'; g.beginPath(); g.moveTo(e.x - lw * 0.55, y); g.lineTo(e.x + lw * 0.45, y - 3); g.lineTo(e.x + lw * 0.55, y + 3); g.lineTo(e.x - lw * 0.5, y + 5); g.closePath(); g.fill();
            if ((i + (q * 10 | 0)) % 4 === 0) {
                for (let t = 0; t < 9; t++) {
                    const bx = e.x - lw * 0.42 + t * lw * 0.1, bh = 7 + (t * 5 + i) % 7;
                    g.strokeStyle = t % 2 ? '#7f9e55' : '#5f7f42'; g.lineWidth = 2.2;
                    g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + 1, y - bh * 0.6, bx + (t % 3 - 1) * 4, y - bh); g.stroke();
                }
            }
        }
    }
    const under = g.createLinearGradient(0, m.y + R * 0.6, 0, low);
    under.addColorStop(0, 'rgba(10,8,14,0)'); under.addColorStop(1, 'rgba(10,8,14,.34)');
    g.fillStyle = under; g.fillRect(m.x - R * 1.4, m.y, R * 2.8, R * 1.4 + H);
    /* Bóng của gờ trên cùng hắt xuống vách */
    g.strokeStyle = 'rgba(10,8,12,.34)'; g.lineWidth = 22; terrainPoly(g, m, ring, off, 9); g.stroke();
    /* Mây vắt ngang lưng vách: chỉ núi lớn mới có */
    if (k === 0 && m.kind === 'mountain' && typeof fieldBlot === 'function') for (let i = 0; i < 9; i++) {
        const e = terrainEdge(m, ring, Math.PI * (0.12 + i * 0.095));
        if (ring.gaps.some(gp => Math.abs(gp.x - e.x) < 120)) continue;
        for (let t = 0; t < 4; t++) fieldBlot(g, e.x + (t - 1.5) * 58, e.y + H * (0.6 + 0.07 * Math.sin(i * 2.3 + t)), 92, 24 + t % 2 * 8, '240,244,248', 0.2);
    }
    g.restore();
    g.strokeStyle = TERRAIN_INK; g.lineWidth = 2.6; terrainPoly(g, m, ring, off, H); g.save();
    /* Chỉ viền phần chân vách lộ ra dưới mép trên */
    const outside = new Path2D(); outside.rect(m.x - R * 2, m.y - R * 2, R * 4, R * 4 + H * 2); outside.addPath(terrainWall(m, ring, off, 0, H * 0.96));
    g.clip(outside, 'evenodd'); g.stroke(); g.restore();
    /* Đá lở quanh chân vách */
    for (let i = 0; i < Math.round(R / 15); i++) {
        const a = Math.PI * (0.05 + 0.9 * ((i * 0.618) % 1)), e = terrainEdge(m, ring, a);
        if (ring.gaps.some(gp => Math.abs(gp.x - e.x) < 78)) continue;
        const w = 9 + (i * 7 % 13), x = e.x, y = e.y + H + 2 + (i % 3) * 5;
        g.fillStyle = 'rgba(12,10,14,.3)'; g.beginPath(); g.ellipse(x + 4, y + 4, w * 1.3, w * 0.5, 0, 0, TERRAIN_TAU); g.fill();
        g.fillStyle = ['#8b8474', '#746d5f', '#9b9382'][i % 3]; g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x - w, y + 3); g.lineTo(x - w * 0.6, y - w * 0.7); g.lineTo(x + w * 0.2, y - w); g.lineTo(x + w, y - w * 0.2); g.lineTo(x + w * 0.9, y + 4); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,245,220,.25)'; g.beginPath(); g.moveTo(x - w * 0.6, y - w * 0.7); g.lineTo(x + w * 0.2, y - w); g.lineTo(x, y - w * 0.4); g.closePath(); g.fill();
    }
}

function terrainDrawMassif(F, g, m, now) {
    const tops = ['#bcb196', '#cbc1a6', '#d9d0b8'];
    m.rings.forEach((ring, k) => {
        const top = tops[Math.min(k, tops.length - 1)];
        terrainDrawFace(F, g, m, ring, k);
        terrainPoly(g, m, ring, -TERRAIN_BAND * 0.2, 0);
        const grad = g.createRadialGradient(m.x - m.R * ring.f * 0.3, m.y - m.R * ring.f * 0.4, 10, m.x, m.y, m.R * ring.f * 1.1);
        grad.addColorStop(0, top); grad.addColorStop(1, '#9a9076');
        g.fillStyle = grad; g.fill();
        g.save(); g.clip();
        const moss = sceneryTile(g, sceneryBiome(F.locId), 'ground');
        if (moss) { g.fillStyle = moss; g.fill(); }
        if (typeof fieldBlot === 'function') for (let i = 0; i < 7; i++) {
            const a = i * 2.1 + m.s, r = m.R * ring.f * (0.3 + (i % 3) * 0.2);
            fieldBlot(g, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, 120, 60, '78,104,70', 0.16);
        }
        g.strokeStyle = 'rgba(70,60,44,.28)'; g.lineWidth = 34; g.stroke();
        /* Mép vách bắt sáng cho thấy rõ chỗ đất hụt xuống */
        g.strokeStyle = 'rgba(255,248,222,.5)'; g.lineWidth = 7; terrainPoly(g, m, ring, -TERRAIN_BAND * 0.2 - 5, -2); g.stroke();
        if (k) { g.fillStyle = `rgba(255,252,240,${0.07 * k})`; g.fillRect(m.x - m.R * 1.4, m.y - m.R * 1.4, m.R * 2.8, m.R * 2.8); }
        g.restore();
        terrainPoly(g, m, ring, -TERRAIN_BAND * 0.2, 0);
        g.strokeStyle = TERRAIN_INK; g.lineWidth = 2.8; g.stroke();
        g.strokeStyle = 'rgba(26,22,18,.3)'; g.lineWidth = 1.2;
        for (let i = 0; i < 36; i++) {
            const a = i * 2.39 + m.s, r = terrainRingR(m, ring, a) * (0.86 - (i % 4) * 0.04) - TERRAIN_BAND * 0.2;
            if (k + 1 < m.rings.length && r < terrainRingR(m, m.rings[k + 1], a) + TERRAIN_BAND) continue;
            const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y + 6); g.moveTo(x + 4, y - 3); g.lineTo(x + 12, y + 3); g.stroke();
        }
        ring.gaps.forEach(gap => terrainDrawAccess(g, m, ring, gap));
        if (k === 0) terrainDrawWaterfall(g, m, ring);
    });
    if (m.kind === 'mountain') {
        const inner = m.rings[m.rings.length - 1];
        terrainPoly(g, m, { f: inner.f * 0.45 }, 0);
        g.fillStyle = 'rgba(244,238,222,.32)'; g.fill();
        g.strokeStyle = 'rgba(255,250,232,.4)'; g.lineWidth = 5; g.stroke();
        terrainShrine(g, m.x, m.y + 12);
        for (let k = 0; k + 1 < m.rings.length; k++) {
            const a0 = m.rings[k].gaps[0].a, a1 = m.rings[k + 1].gaps[0].a;
            const r0 = terrainRingR(m, m.rings[k], a0) - TERRAIN_BAND * 0.7, r1 = terrainRingR(m, m.rings[k + 1], a1) + TERRAIN_BAND * 0.7;
            const mid = a0 + terrainAngleDiff(a1, a0) / 2, rm = (r0 + r1) / 2;
            g.strokeStyle = 'rgba(232,220,192,.55)'; g.lineWidth = 16; g.lineCap = 'round';
            g.beginPath(); g.moveTo(m.x + Math.cos(a0) * r0, m.y + Math.sin(a0) * r0);
            g.quadraticCurveTo(m.x + Math.cos(mid) * rm * 1.08, m.y + Math.sin(mid) * rm * 1.08, m.x + Math.cos(a1) * r1, m.y + Math.sin(a1) * r1); g.stroke();
            g.strokeStyle = 'rgba(26,22,18,.4)'; g.lineWidth = 1.2; g.setLineDash([6, 8]); g.stroke(); g.setLineDash([]);
        }
    }
}

/* Thác nước vẽ sẵn đổ xuống mặt vách phía nam, tránh các lối lên; không có ảnh thì bỏ qua */
function terrainDrawWaterfall(g, m, ring) {
    const art = MapArt.sprite('waterfall', Math.floor(m.s * 3));
    if (!art) return;
    let a = Math.PI / 2 + (m.s % 1 - 0.5) * 1.2;
    for (let i = 0; i < 6 && ring.gaps.some(gp => Math.abs(terrainAngleDiff(gp.a, a)) < 0.55); i++) a += 0.35;
    if (ring.gaps.some(gp => Math.abs(terrainAngleDiff(gp.a, a)) < 0.55)) return;
    const rr = terrainRingR(m, ring, a) - TERRAIN_BAND * 0.2;
    const x = m.x + Math.cos(a) * rr, y = m.y + Math.sin(a) * rr;
    const w = 150, h = ring.face + 46;
    g.drawImage(art, x - w / 2, y + ring.face + 26 - h, w, h);
}

/* Cọc gỗ treo đèn ở đầu và chân lối leo: nhìn từ xa đã biết chỗ lên núi */
function terrainPost(g, x, y, h, lamp) {
    g.fillStyle = 'rgba(12,10,14,.32)'; g.beginPath(); g.ellipse(x + 5, y + 2, 12, 5, 0, 0, TERRAIN_TAU); g.fill();
    const w = g.createLinearGradient(x - 5, 0, x + 5, 0); w.addColorStop(0, '#a87a48'); w.addColorStop(0.5, '#7c5530'); w.addColorStop(1, '#4c321c');
    g.fillStyle = w; g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.6;
    g.beginPath(); g.rect(x - 5, y - h, 10, h); g.fill(); g.stroke();
    g.fillStyle = '#c0432e'; g.fillRect(x - 6, y - h * 0.62, 12, 6); g.strokeRect(x - 6, y - h * 0.62, 12, 6);
    g.fillStyle = '#5c3f24'; g.beginPath(); g.moveTo(x - 9, y - h); g.lineTo(x, y - h - 8); g.lineTo(x + 9, y - h); g.closePath(); g.fill(); g.stroke();
    if (!lamp) return;
    const lx = x + lamp * 13, ly = y - h + 6;
    g.strokeStyle = '#4c321c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, ly - 4); g.lineTo(lx, ly - 4); g.lineTo(lx, ly + 2); g.stroke();
    if (typeof fieldBlot === 'function') fieldBlot(g, lx, ly + 10, 34, 34, '255,196,96', 0.42);
    g.fillStyle = '#ffcf6a'; g.strokeStyle = '#7a2a1a'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(lx, ly + 10, 7, 9, 0, 0, TERRAIN_TAU); g.fill(); g.stroke();
    g.fillStyle = '#7a2a1a'; g.fillRect(lx - 4, ly, 8, 3); g.fillRect(lx - 4, ly + 17, 8, 3);
}

function terrainDrawAccess(g, m, ring, gap) {
    const H = ring.face, x = gap.x, y = gap.top, up = 26;
    g.save();
    g.translate(x, y);
    if (gap.kind === 'ladder') {
        /* Thang gỗ dựa vách: chân choãi ra, càng lên càng thu lại; hai dây chằng xuống từ cọc trên đỉnh */
        const top = 17, foot = 25, at = (s, t) => s * (top + (foot - top) * t), Y = t => -up + (H + up + 10) * t;
        g.strokeStyle = 'rgba(10,8,12,.42)'; g.lineWidth = 9; g.lineCap = 'round';
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(at(s, 0.1) + 13, Y(0.1) + 6); g.lineTo(at(s, 1) + 9, Y(1) + 2); g.stroke(); }
        const n = Math.round((H + up) / 17);
        for (let i = 1; i < n; i++) {
            const t = i / n, yy = Y(t), a = at(-1, t), b = at(1, t);
            g.strokeStyle = 'rgba(10,8,12,.4)'; g.lineWidth = 6; g.beginPath(); g.moveTo(a + 10, yy + 7); g.lineTo(b + 10, yy + 7); g.stroke();
            g.strokeStyle = '#3f2815'; g.lineWidth = 8; g.beginPath(); g.moveTo(a - 5, yy); g.lineTo(b + 5, yy); g.stroke();
            g.strokeStyle = i % 2 ? '#c08f55' : '#ad7d47'; g.lineWidth = 5; g.beginPath(); g.moveTo(a - 5, yy); g.lineTo(b + 5, yy); g.stroke();
            g.strokeStyle = 'rgba(255,232,186,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a - 4, yy - 1.6); g.lineTo(b + 4, yy - 1.6); g.stroke();
        }
        for (const s of [-1, 1]) {
            const line = (c, w, dx) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(at(s, 0) + dx, Y(0)); g.lineTo(at(s, 1) + dx, Y(1)); g.stroke(); };
            line('#3a2412', 11, 0); line('#94663a', 7.6, 0); line('#d3a468', 2.4, -2);
            /* Dây thừng quấn chỗ nối bậc thang với thân thang */
            for (let i = 2; i < n; i += 3) { const t = i / n; g.strokeStyle = '#e4cf9a'; g.lineWidth = 2; for (const o of [-3, 0, 3]) { g.beginPath(); g.moveTo(at(s, t) - 6, Y(t) + o - 1.5); g.lineTo(at(s, t) + 6, Y(t) + o + 1.5); g.stroke(); } }
        }
        g.lineCap = 'butt';
        for (const s of [-1, 1]) {
            terrainPost(g, s * 40, -8, 40, 0);
            g.strokeStyle = '#d8c18a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(s * 40, -36); g.quadraticCurveTo(s * 30, -14, at(s, 0.04), Y(0.04)); g.stroke();
        }
    } else {
        /* Bậc đá xẻ vào vách: mặt bậc sáng, thành bậc tối, lan can đá hai bên; chân rộng hơn đỉnh */
        const span = H + up + 14, n = Math.round(span / 13), W = t => 32 + 9 * t, Y = t => -up + span * t;
        g.fillStyle = 'rgba(10,8,12,.4)';
        g.beginPath(); g.moveTo(-W(0) - 8, Y(0)); g.lineTo(W(0) + 20, Y(0) + 8); g.lineTo(W(1) + 22, Y(1) + 8); g.lineTo(-W(1) - 8, Y(1)); g.closePath(); g.fill();
        for (let i = 0; i < n; i++) {
            const t = i / n, t2 = (i + 1) / n, w = W(t), w2 = W(t2), y0 = Y(t), h = span / n;
            g.fillStyle = i % 3 ? '#cfc5aa' : '#c2b79b';
            g.beginPath(); g.moveTo(-w, y0); g.lineTo(w, y0); g.lineTo(w2, y0 + h * 0.56); g.lineTo(-w2, y0 + h * 0.56); g.closePath(); g.fill();
            g.fillStyle = i % 2 ? '#6e6553' : '#79705d'; g.fillRect(-w2, y0 + h * 0.56, w2 * 2, h * 0.44 + 0.6);
            g.fillStyle = 'rgba(255,250,228,.6)'; g.fillRect(-w2, y0 + h * 0.5, w2 * 2, 1.4);
            g.fillStyle = 'rgba(18,14,12,.55)'; g.fillRect(-w2, y0 + h - 0.8, w2 * 2, 1.6);
            if (i % 4 === 1) { g.fillStyle = 'rgba(40,34,28,.4)'; g.fillRect(-w2 * 0.3 + (i * 13 % 30), y0 + 1, 1.4, h * 0.5); }
            if (i % 5 === 2) { g.fillStyle = 'rgba(96,126,70,.6)'; g.beginPath(); g.ellipse((i % 2 ? 1 : -1) * w2 * 0.8, y0 + h * 0.6, 7, 3, 0, 0, TERRAIN_TAU); g.fill(); }
        }
        for (const s of [-1, 1]) {
            g.strokeStyle = TERRAIN_INK; g.lineWidth = 15; g.beginPath(); g.moveTo(s * (W(0) + 5), Y(0) - 2); g.lineTo(s * (W(1) + 5), Y(1) + 2); g.stroke();
            g.strokeStyle = s < 0 ? '#b5ab92' : '#958c76'; g.lineWidth = 11.4; g.stroke();
            g.strokeStyle = 'rgba(255,248,222,.45)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(s * (W(0) + 5) - 3, Y(0)); g.lineTo(s * (W(1) + 5) - 3, Y(1)); g.stroke();
            const posts = Math.max(2, Math.round(H / 62));
            for (let i = 1; i < posts; i++) {
                const t = i / posts, px = s * (W(t) + 5), py = Y(t);
                g.fillStyle = '#c9bfa4'; g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.6;
                g.beginPath(); g.rect(px - 7, py - 20, 14, 24); g.fill(); g.stroke();
                g.beginPath(); g.moveTo(px - 9, py - 20); g.lineTo(px, py - 29); g.lineTo(px + 9, py - 20); g.closePath(); g.fillStyle = '#ddd4bb'; g.fill(); g.stroke();
            }
        }
        for (const s of [-1, 1]) terrainPost(g, s * (W(0) + 14), -14, 44, 0);
    }
    for (const s of [-1, 1]) terrainPost(g, s * (gap.kind === 'ladder' ? 46 : 60), H + 22, 54, s);
    g.restore();
}

function terrainShrine(g, x, y) {
    g.save(); g.translate(x, y);
    g.fillStyle = '#8f8a7c'; g.fillRect(-34, -4, 68, 8);
    g.fillStyle = '#b8402e'; g.fillRect(-24, -30, 6, 26); g.fillRect(18, -30, 6, 26);
    g.fillStyle = '#efe9dc'; g.fillRect(-18, -28, 36, 24);
    g.beginPath(); g.moveTo(-44, -28); g.quadraticCurveTo(0, -60, 44, -28); g.quadraticCurveTo(0, -40, -44, -28);
    g.fillStyle = '#2e2a2e'; g.fill(); g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.moveTo(-44, -28); g.quadraticCurveTo(-52, -30, -54, -38); g.moveTo(44, -28); g.quadraticCurveTo(52, -30, 54, -38); g.stroke();
    g.restore();
}

function terrainStrokeLine(g, L, width, color) {
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); L.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
}

function terrainAlong(L, s) {
    for (let i = 1; i < L.pts.length; i++) if (L.cum[i] >= s) {
        const t = (s - L.cum[i - 1]) / (L.cum[i] - L.cum[i - 1] || 1), [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i];
        return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, a: Math.atan2(by - ay, bx - ax) };
    }
    const p = L.pts[L.pts.length - 1];
    return { x: p[0], y: p[1], a: 0 };
}

function terrainDrawRavine(g, L, now) {
    terrainStrokeLine(g, L, TERRAIN_RAVINE_W + 14, 'rgba(60,54,44,.9)');
    const lip = terrainCliff(g, sceneState.locId, 0.4);
    if (lip) {
        /* Vách khe đá lộ ra hai bên, tối dần xuống đáy; mép trên hắt sáng */
        terrainStrokeLine(g, L, TERRAIN_RAVINE_W + 12, lip);
        for (const [w, a] of [[0.98, 0.25], [0.8, 0.32], [0.62, 0.42], [0.44, 0.6]]) terrainStrokeLine(g, L, TERRAIN_RAVINE_W * w, `rgba(24,20,24,${a})`);
    } else terrainStrokeLine(g, L, TERRAIN_RAVINE_W, '#14110f');
    terrainStrokeLine(g, L, TERRAIN_RAVINE_W * 0.5, `rgba(200,206,200,${0.1 + 0.04 * Math.sin(now / 900)})`);
    g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.2;
    for (let s = 20; s < L.len; s += 34) {
        const p = terrainAlong(L, s), nx = -Math.sin(p.a), ny = Math.cos(p.a);
        for (const side of [-1, 1]) {
            const ex = p.x + nx * side * (TERRAIN_RAVINE_W / 2 + 6), ey = p.y + ny * side * (TERRAIN_RAVINE_W / 2 + 6);
            g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - nx * side * 10 + Math.cos(p.a) * 4, ey - ny * side * 10 + Math.sin(p.a) * 4); g.stroke();
        }
    }
    L.bridges.forEach(s => {
        const p = terrainAlong(L, s);
        g.save(); g.translate(p.x, p.y); g.rotate(p.a);
        const span = TERRAIN_RAVINE_W + 36, half = TERRAIN_BRIDGE_HALF - 10;
        /* Cầu đá vòm: mặt lát đá phiến vẽ sẵn, lan can đá hai bên, mố cầu tròn; ảnh chưa tải thì vẽ cầu ván */
        const slab = sceneryTile(g, sceneryBiome(sceneState.locId), 'flag', 320);
        if (slab) {
            g.fillStyle = 'rgba(30,24,18,.35)'; g.fillRect(-half - 10, -span / 2 + 8, half * 2 + 20, span);
            g.fillStyle = '#8f8674'; g.fillRect(-half, -span / 2 - 4, half * 2, span + 8);
            g.fillStyle = slab; g.fillRect(-half, -span / 2 - 4, half * 2, span + 8);
            g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(-half, -span / 2 - 4, half * 2, span * 0.35);
            for (const s2 of [-1, 1]) {
                g.fillStyle = '#a9a294'; g.fillRect(s2 * (half + 4) - 5, -span / 2 - 8, 10, span + 16);
                g.strokeStyle = 'rgba(60,48,36,.7)'; g.lineWidth = 1.5; g.strokeRect(s2 * (half + 4) - 5, -span / 2 - 8, 10, span + 16);
                for (const e of [-1, 1]) {
                    g.beginPath(); g.arc(s2 * (half + 4), e * (span / 2 + 8), 8, 0, TERRAIN_TAU);
                    g.fillStyle = '#bdb6a6'; g.fill(); g.stroke();
                }
            }
            g.restore(); return;
        }
        for (let k = -span / 2; k < span / 2; k += 9) {
            g.fillStyle = k % 18 ? '#7a5a3a' : '#6a4c30';
            g.fillRect(-half, k, half * 2, 7);
        }
        g.strokeStyle = '#3a3430'; g.lineWidth = 2; g.setLineDash([3, 3]);
        for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(s2 * (half + 3), -span / 2 - 6); g.lineTo(s2 * (half + 3), span / 2 + 6); g.stroke(); }
        g.setLineDash([]);
        g.fillStyle = '#2a2622';
        for (const s2 of [-1, 1]) for (const e of [-1, 1]) { g.beginPath(); g.arc(s2 * (half + 3), e * (span / 2 + 6), 4, 0, TERRAIN_TAU); g.fill(); }
        g.restore();
    });
}

/* Gợn nước trôi theo dòng, chỉ vẽ đoạn trong tầm nhìn */
function terrainStreamFlow(g, L, now, F = null) {
    g.strokeStyle = 'rgba(236,250,246,.6)'; g.lineWidth = 1.6; g.lineCap = 'round';
    const flow = (now / 40) % 60;
    for (let s = flow; s < L.len; s += 60) {
        const p = terrainAlong(L, s);
        if (F && !terrainInView(F, p.x, p.y, 60)) continue;
        const nx = -Math.sin(p.a), ny = Math.cos(p.a), off = Math.sin(Math.round((s - flow) / 60) * 2.4) * TERRAIN_STREAM_W * 0.28, w = 13;
        const x = p.x + nx * off, y = p.y + ny * off;
        g.beginPath(); g.moveTo(x - Math.cos(p.a) * w, y - Math.sin(p.a) * w);
        g.quadraticCurveTo(x + nx * 5, y + ny * 5, x + Math.cos(p.a) * w, y + Math.sin(p.a) * w); g.stroke();
    }
}

function terrainLineNear2(L, X, Y, S, pad) {
    for (let s = 0; s <= L.len; s += 90) { const p = terrainAlong(L, s); if (p.x > X - pad && p.x < X + S + pad && p.y > Y - pad && p.y < Y + S + pad) return true; }
    return false;
}

/* Phần đứng yên của địa hình, nướng vào ô đất của SceneryGround */
function terrainBake(g, X, Y, S, locId) {
    const T = terrainActive();
    if (!T || T.dungeon) return;
    const F = { cam: { x: X, y: Y }, viewWorldW: S, viewWorldH: S, locId };
    T.scree.forEach(z => { if (terrainInView(F, z.x, z.y, z.R + 20)) terrainDrawScree(g, z); });
    T.streams.forEach(L => { if (terrainLineNear2(L, X, Y, S, 150)) terrainDrawStream(g, L, 0, true); });
    T.ravines.forEach(L => { if (terrainLineNear2(L, X, Y, S, 170)) terrainDrawRavine(g, L, 0); });
    T.massifs.forEach(m => { if (terrainInView(F, m.x, m.y, m.R * 1.3 + m.rings[0].face)) terrainDrawMassif(F, g, m, 0); });
    T.caves.forEach(c => { if (terrainInView(F, c.x, c.y, 200)) terrainDrawCave(g, c); });
}

function terrainDrawStream(g, L, now, baked = false) {
    if (baked) SceneryGround.banks(g, L);
    else terrainStrokeLine(g, L, TERRAIN_STREAM_W + 10, 'rgba(70,64,52,.35)');
    terrainStrokeLine(g, L, TERRAIN_STREAM_W, 'rgba(150,176,170,.62)');
    const water = sceneryTile(g, sceneryBiome(sceneState.locId), 'water');
    if (water) { g.globalAlpha = 0.85; terrainStrokeLine(g, L, TERRAIN_STREAM_W - 6, water); g.globalAlpha = 1; }
    terrainStrokeLine(g, L, TERRAIN_STREAM_W * 0.4, 'rgba(206,222,214,.35)');
    if (!baked) terrainStreamFlow(g, L, now);
    L.stones.forEach(s => {
        const p = terrainAlong(L, s), nx = -Math.sin(p.a), ny = Math.cos(p.a);
        for (const k of [-1, 0, 1]) {
            const x = p.x + nx * k * 22 + Math.cos(p.a) * k * 6, y = p.y + ny * k * 22 + Math.sin(p.a) * k * 6;
            g.beginPath(); g.ellipse(x, y, 15, 10, p.a, 0, TERRAIN_TAU);
            g.fillStyle = '#bdb6a2'; g.fill(); g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.4; g.stroke();
            g.beginPath(); g.ellipse(x - 3, y - 3, 7, 4, p.a, 0, TERRAIN_TAU); g.fillStyle = 'rgba(240,234,220,.4)'; g.fill();
        }
    });
}

function terrainDrawScree(g, z) {
    if (typeof fieldBlot === 'function') fieldBlot(g, z.x, z.y, z.R * 1.05, z.R * 0.62, '70,62,50', 0.32);
    const rand = terrainRand(Math.floor(z.s) + 7), rock = sceneryBiome(sceneState.locId).rock;
    for (let i = 0; i < 70; i++) {
        const a = rand() * TERRAIN_TAU, r = Math.sqrt(rand());
        const x = z.x + Math.cos(a) * r * z.R, y = z.y + Math.sin(a) * r * z.R * 0.6, s = 2 + rand() * 5;
        g.beginPath(); g.ellipse(x, y, s, s * 0.7, rand() * 3, 0, TERRAIN_TAU);
        g.fillStyle = rock[rand() < 0.5 ? 0 : 2]; g.fill();
        g.strokeStyle = 'rgba(26,22,18,.55)'; g.lineWidth = 0.8; g.stroke();
    }
}

function terrainDrawCave(g, c) {
    const x = c.x, y = c.y - 34;
    /* Cửa hang vẽ sẵn: chân ảnh đặt ở chân vách */
    const art = MapArt.sprite('cave', Math.floor(c.host.s * 7));
    if (art) { const w = 150, h = w * art.naturalHeight / art.naturalWidth; g.drawImage(art, x - w / 2, y + 30 - h, w, h); return; }
    g.save(); g.translate(x, y);
    g.beginPath(); g.moveTo(-30, 22); g.quadraticCurveTo(-32, -26, 0, -30); g.quadraticCurveTo(32, -26, 30, 22); g.closePath();
    g.fillStyle = '#0c0a08'; g.fill();
    g.strokeStyle = '#5f574a'; g.lineWidth = 7; g.stroke();
    g.strokeStyle = TERRAIN_INK; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(232,140,60,.25)'; g.beginPath(); g.ellipse(0, 14, 16, 6, 0, 0, TERRAIN_TAU); g.fill();
    g.restore();
}

function terrainDrawGround(F, g, now) {
    const T = terrainActive();
    if (!T) return;
    if (T.dungeon) {
        if (!F.groundBaked) { terrainDrawDungeon(F, g, T.dungeon, now); return; }
        T.dungeon.traps.forEach(t => { if (terrainInView(F, t.x, t.y, 90)) terrainDrawTrap(g, t, now); });
        return;
    }
    if (F.groundBaked) { T.streams.forEach(L => terrainStreamFlow(g, L, now, F)); return; }
    T.scree.forEach(z => { if (terrainInView(F, z.x, z.y, z.R + 20)) terrainDrawScree(g, z); });
    T.streams.forEach(L => { if (terrainInView(F, L.x, L.y, L.len)) terrainDrawStream(g, L, now); });
    T.ravines.forEach(L => { if (terrainInView(F, L.x, L.y, L.len)) terrainDrawRavine(g, L, now); });
    T.massifs.forEach(m => { if (terrainInView(F, m.x, m.y, m.R * 1.3 + m.rings[0].face)) terrainDrawMassif(F, g, m, now); });
    T.caves.forEach(c => { if (terrainInView(F, c.x, c.y, 80)) terrainDrawCave(g, c); });
}

/* ---------- vẽ hầm ngục ---------- */
const TERRAIN_DUNGEON_LOOK = {
    cave: { rock: '#1c1916', floor: '#4a443a', line: 'rgba(20,16,12,.35)', accent: '#c9a24a' },
    abyss: { rock: '#1a1110', floor: '#43332c', line: 'rgba(20,10,8,.4)', accent: '#e8603a' },
    mine: { rock: '#191a1c', floor: '#45443e', line: 'rgba(16,16,18,.38)', accent: '#7fd4ff' },
    tomb: { rock: '#151614', floor: '#3e403a', line: 'rgba(12,14,12,.4)', accent: '#9fd3a0' },
    palace: { rock: '#1d1b20', floor: '#5a5650', line: 'rgba(30,26,34,.35)', accent: '#ffd479' }
};

function terrainDrawDungeon(F, g, D, now) {
    const look = TERRAIN_DUNGEON_LOOK[D.theme] || TERRAIN_DUNGEON_LOOK.cave;
    const vx = F.cam.x - 40, vy = F.cam.y - 40, vw = F.viewWorldW + 80, vh = F.viewWorldH + 80;
    g.fillStyle = look.rock; g.fillRect(vx, vy, vw, vh);
    const seed = Math.floor(vx / 200) * 31 + Math.floor(vy / 200) * 17;
    g.strokeStyle = 'rgba(255,240,220,.04)'; g.lineWidth = 2;
    for (let gx = Math.floor(vx / 200) * 200; gx < vx + vw; gx += 200) for (let gy = Math.floor(vy / 200) * 200; gy < vy + vh; gy += 200) {
        const h = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453 % 1;
        g.beginPath(); g.moveTo(gx + h * 120, gy + 40); g.lineTo(gx + h * 120 + 40, gy + 70 + h * 30); g.lineTo(gx + h * 120 + 70, gy + 60); g.stroke();
        if (D.theme === 'abyss' && Math.abs(h) > 0.6) {
            g.strokeStyle = `rgba(232,96,58,${0.25 + 0.15 * Math.sin(now / 500 + gx)})`; g.lineWidth = 2.4;
            g.beginPath(); g.moveTo(gx + 30, gy + 120); g.lineTo(gx + 70, gy + 100); g.lineTo(gx + 90, gy + 140); g.lineTo(gx + 140, gy + 130); g.stroke();
            g.strokeStyle = 'rgba(255,240,220,.04)'; g.lineWidth = 2;
        }
    }
    void seed;
    const vis = r => r.x < vx + vw && r.x + r.w > vx && r.y < vy + vh && r.y + r.h > vy;
    const floor = null;
    D.rects.forEach(r => { if (vis(r)) { g.fillStyle = floor || look.floor; g.fillRect(r.x, r.y, r.w, r.h); } });
    g.strokeStyle = floor ? look.line.replace(/[\d.]+\)$/, '.16)') : look.line; g.lineWidth = 1.2;
    D.rects.forEach(r => {
        if (!vis(r)) return;
        g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
        const x0 = Math.max(r.x, vx), x1 = Math.min(r.x + r.w, vx + vw), y0 = Math.max(r.y, vy), y1 = Math.min(r.y + r.h, vy + vh);
        g.beginPath();
        for (let y = Math.floor(y0 / 60) * 60; y < y1; y += 60) { g.moveTo(x0, y); g.lineTo(x1, y); }
        for (let y = Math.floor(y0 / 60) * 60; y < y1; y += 60) for (let x = Math.floor(x0 / 90) * 90 + ((y / 60) % 2 ? 45 : 0); x < x1; x += 90) { g.moveTo(x, y); g.lineTo(x, y + 60); }
        g.stroke();
        g.restore();
    });
    D.faces.forEach(f => {
        if (f.x > vx + vw || f.x + f.w < vx || f.y < vy - 60 || f.y > vy + vh) return;
        g.fillStyle = '#2c2822'; g.fillRect(f.x, f.y, f.w, 34);
        g.fillStyle = 'rgba(255,240,220,.06)'; g.fillRect(f.x, f.y + 28, f.w, 6);
        g.strokeStyle = 'rgba(10,8,6,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(f.x + f.w, f.y); g.lineTo(f.x + f.w, f.y + 34); g.stroke();
    });
    const br = D.bossRoom;
    if (vis(br)) {
        g.strokeStyle = 'rgba(184,64,46,.55)'; g.lineWidth = 3; g.setLineDash([14, 10]);
        g.strokeRect(br.x + 30, br.y + 50, br.w - 60, br.h - 80); g.setLineDash([]);
        const cx = br.x + br.w / 2, cy = br.y + br.h / 2;
        g.strokeStyle = 'rgba(201,162,74,.35)'; g.lineWidth = 2;
        for (const rr of [90, 140]) { g.beginPath(); g.ellipse(cx, cy, rr, rr * 0.6, 0, 0, TERRAIN_TAU); g.stroke(); }
    }
    D.props.forEach(p => { if (p.x > vx && p.x < vx + vw && p.y > vy && p.y < vy + vh) terrainDungeonProp(g, p, look, now); });
    D.traps.forEach(t => { if (t.x > vx && t.x < vx + vw && t.y > vy && t.y < vy + vh) terrainDrawTrap(g, t, now); });
    D.lanterns.forEach(l => { if (l.x > vx && l.x < vx + vw && l.y > vy && l.y < vy + vh) terrainLantern(g, l, look, now); });
}

function terrainDungeonProp(g, p, look, now) {
    g.save(); g.translate(p.x, p.y);
    g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.6;
    if (p.kind === 'tomb') {
        g.fillStyle = '#3a2a22'; g.beginPath(); g.moveTo(-34, -14); g.lineTo(34, -18); g.lineTo(30, 14); g.lineTo(-30, 16); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#e8c24a'; g.fillRect(-6, -12, 10, 22);
        g.strokeStyle = '#b8402e'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -6); g.lineTo(3, -6); g.moveTo(0, -9); g.lineTo(0, 6); g.stroke();
    } else if (p.kind === 'mine') {
        for (let k = 0; k < 3; k++) {
            g.save(); g.rotate(-0.5 + k * 0.45);
            g.beginPath(); g.moveTo(0, 6); g.lineTo(-7, -14 - k * 4); g.lineTo(0, -26 - k * 6); g.lineTo(7, -14 - k * 4); g.closePath();
            g.fillStyle = `rgba(127,212,255,${0.55 + 0.2 * Math.sin(now / 600 + k + p.s * 9)})`; g.fill(); g.stroke();
            g.restore();
        }
    } else if (p.kind === 'palace') {
        g.fillStyle = '#8f8a7c'; g.fillRect(-16, -6, 32, 10);
        g.fillStyle = '#b8402e'; g.fillRect(-9, -70, 18, 66);
        g.strokeRect(-9, -70, 18, 66);
        g.fillStyle = '#c9a24a'; g.fillRect(-12, -74, 24, 6);
    } else if (p.kind === 'abyss') {
        g.fillStyle = '#2a1a16'; g.beginPath(); g.ellipse(0, 0, 26, 14, 0, 0, TERRAIN_TAU); g.fill(); g.stroke();
        g.fillStyle = `rgba(232,96,58,${0.5 + 0.25 * Math.sin(now / 400 + p.s * 7)})`; g.beginPath(); g.ellipse(0, 0, 16, 7, 0, 0, TERRAIN_TAU); g.fill();
    } else {
        g.fillStyle = '#6a6252'; g.beginPath(); g.moveTo(-20, 8); g.lineTo(-12, -16); g.lineTo(6, -20); g.lineTo(20, 4); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(201,162,74,.6)'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(4, -2); g.stroke();
    }
    g.restore();
}

function terrainDrawTrap(g, t, now) {
    const on = terrainTrapOn(t, now);
    g.save(); g.translate(t.x, t.y);
    const ruot = ruotOf();
    if (ruot && t.kind === 'spikes') {
        /* Sân lát ngọc: trận cấm khắc trên nền, sáng dần rồi kiếm khí vọt lên */
        const k = on ? 1 : 0.34 + 0.12 * Math.sin(now / 300 + t.phase * 5); g.scale(1, 0.56); g.strokeStyle = ruot.san[3]; g.lineJoin = 'round';
        for (const [w, a] of [[5, 0.22 * k], [1.8, 0.9 * k]]) { g.globalAlpha = a; g.lineWidth = w; for (const r of [31, 24]) { g.beginPath(); g.arc(0, 0, r, 0, TERRAIN_TAU); g.stroke(); } for (const o of [0, Math.PI]) { g.beginPath(); for (let i = 0; i < 4; i++) { const q = o + i * TERRAIN_TAU / 3 - Math.PI / 2 + now / 5200; g.lineTo(Math.cos(q) * 24, Math.sin(q) * 24); } g.stroke(); } }
        g.scale(1, 1 / 0.56); g.globalAlpha = 1;
        if (on) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const q = i * TERRAIN_TAU / 6 + 0.3, x = Math.cos(q) * 17, y = Math.sin(q) * 9; g.fillStyle = 'rgba(190,225,255,.85)'; g.beginPath(); g.moveTo(x - 3.4, y); g.lineTo(x, y - 34); g.lineTo(x + 3.4, y); g.closePath(); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    } else if (t.kind === 'spikes') {
        g.fillStyle = '#34302a'; g.fillRect(-26, -18, 52, 36);
        g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.6; g.strokeRect(-26, -18, 52, 36);
        for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
            const x = i * 10, y = j * 11;
            if (on) { g.fillStyle = '#c9c3b2'; g.beginPath(); g.moveTo(x - 3, y + 3); g.lineTo(x, y - 9); g.lineTo(x + 3, y + 3); g.closePath(); g.fill(); g.strokeStyle = 'rgba(184,64,46,.8)'; g.lineWidth = 0.8; g.stroke(); }
            else { g.fillStyle = '#14110f'; g.beginPath(); g.arc(x, y, 2, 0, TERRAIN_TAU); g.fill(); }
        }
    } else {
        g.fillStyle = '#2a2622'; g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, TERRAIN_TAU); g.fill();
        g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.6; g.stroke();
        const ph = ((now / 1000 + t.phase) % TERRAIN_TRAP_CYCLE) / TERRAIN_TRAP_ON;
        if (on) {
            const h = 50 + 30 * Math.sin(ph * Math.PI);
            g.globalCompositeOperation = 'lighter';
            for (let k = 0; k < 3; k++) {
                g.fillStyle = ['rgba(232,96,58,.55)', 'rgba(255,170,80,.5)', 'rgba(255,236,170,.6)'][k];
                const w = 18 - k * 5;
                g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.6 + Math.sin(now / 60 + k) * 4, -h * 0.6, 0, -h * (1 - k * 0.2)); g.quadraticCurveTo(w * 0.6, -h * 0.5, w, 0); g.closePath(); g.fill();
            }
            g.globalCompositeOperation = 'source-over';
        } else {
            g.fillStyle = 'rgba(232,96,58,.35)'; g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, TERRAIN_TAU); g.fill();
        }
    }
    g.restore();
}

function terrainLantern(g, l, look, now) {
    g.save(); g.translate(l.x, l.y);
    g.strokeStyle = '#2a2622'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke();
    const flick = 0.85 + 0.15 * Math.sin(now / 130 + l.x);
    g.globalCompositeOperation = 'lighter';
    const grad = g.createRadialGradient(0, -40, 2, 0, -40, 60);
    grad.addColorStop(0, `rgba(255,200,120,${0.35 * flick})`); grad.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(0, -40, 60, 0, TERRAIN_TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#b8402e'; g.beginPath(); g.ellipse(0, -42, 7, 9, 0, 0, TERRAIN_TAU); g.fill();
    g.strokeStyle = TERRAIN_INK; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = `rgba(255,220,150,${flick})`; g.beginPath(); g.ellipse(0, -42, 3, 4.5, 0, 0, TERRAIN_TAU); g.fill();
    g.restore();
    void look;
}

/* Bóng tối hầm ngục: phủ màn tối, khoét sáng quanh người chơi và đèn lồng (tọa độ màn hình) */
let terrainShade = null;
function terrainDrawLight(F, g, dpr, s) {
    const T = terrainActive();
    const toi = ruotOf()?.toi ?? 0.7;
    if (!T || !T.dungeon || !toi) return;
    const W = F.canvas.width, H = F.canvas.height;
    if (!terrainShade || terrainShade.width !== W || terrainShade.height !== H) { terrainShade = document.createElement('canvas'); terrainShade.width = W; terrainShade.height = H; }
    const sg = terrainShade.getContext('2d');
    sg.globalCompositeOperation = 'source-over';
    sg.clearRect(0, 0, W, H);
    /* Ra khỏi cửa hầm thì trời sáng dần */
    const deep = OpenWorld.pocket || !owOn() ? 1 : Math.max(0, Math.min(1, (F.H - F.player.y + 60) / 420, (F.player.y + 200) / 400, (F.player.x + 200) / 400, (F.W + 200 - F.player.x) / 400));
    if (deep <= 0) return;
    sg.fillStyle = `rgba(12,9,24,${toi * deep})`;
    sg.fillRect(0, 0, W, H);
    sg.globalCompositeOperation = 'destination-out';
    const k = dpr * s;
    const hole = (wx, wy, r, a) => {
        const x = (wx - F.cam.x) * k, y = (wy - F.cam.y) * k, R = r * k;
        if (x < -R || y < -R || x > W + R || y > H + R) return;
        const grad = sg.createRadialGradient(x, y, R * 0.15, x, y, R);
        grad.addColorStop(0, `rgba(0,0,0,${a})`); grad.addColorStop(1, 'rgba(0,0,0,0)');
        sg.fillStyle = grad; sg.beginPath(); sg.arc(x, y, R, 0, TERRAIN_TAU); sg.fill();
    };
    const p = F.player;
    hole(p.x, p.y - 20, 300, 1);
    T.dungeon.lanterns.forEach(l => hole(l.x, l.y - 40, 230, 0.85));
    T.dungeon.traps.forEach(t => { if (t.kind === 'fire' && terrainTrapOn(t, performance.now())) hole(t.x, t.y - 30, 150, 0.7); });
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(terrainShade, 0, 0);
    g.restore();
}

/* Cửa hang: đứng gần bấm E để vào hầm ngục nối với khu vực này */
function terrainCandidates(out) {
    const T = terrainActive();
    if (!T) return;
    T.caves.forEach(c => {
        const loc = LOCATIONS[c.target];
        if (loc) out.push({ x: c.x, y: c.y, label: `Vào ${loc.name}`, run: () => (typeof travelTo === 'function' ? travelTo(c.target) : null) });
    });
}

function terrainEnter(loc, spots) {
    const T = terrainBuild(loc, spots);
    T.locId = loc?.id;
    T.bay = typeof BayGround !== 'undefined' ? BayGround.locate(loc, spots, T) : null;
    return T;
}

if (typeof window !== 'undefined') Object.assign(window, { terrainEnter, terrainSolid, terrainSpeed, terrainTick, terrainDrawGround, terrainDrawLight, terrainCandidates });
