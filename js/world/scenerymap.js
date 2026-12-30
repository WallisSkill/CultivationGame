/* ===========================================================
   SCENERYMAP: Thiên Hạ Đồ và nền đấu trường, vẽ từ cùng bộ ảnh nền, đạo cụ và quần xã với bản đồ đi lại (scenery.js).
   Ảnh chưa tải xong thì trả null, nơi gọi dùng bản vẽ cũ.
=========================================================== */
/* Hầm và nơi không có cổng, điện riêng: [loại, bề ngang] */
const MOC_RIENG = { tien_khoang: ['cave', 66], ma_than_mo: ['skull', 70], hu_nhan: ['portal', 70], vo_chung_lau: ['pagoda', 58], dao_thai: ['orb', 54], chung_dai: ['dais', 84] };
const SceneryMap = {
    worlds: new Map(),

    /* Vật mốc của một địa danh trên Thiên Hạ Đồ: [loại, biến thể, bề ngang, bộ lọc] */
    landmark(loc) {
        const B = sceneryBiome(loc.id), F = SCENERY_FOCAL[loc.id] || B.focal;
        /* Cùng một hình với công trình lớn nhất sẽ thấy khi tới nơi (thanhluy.js): cổng trời, đại điện, cổng thành, sơn trại */
        const own = MOC_RIENG[loc.id], K = thanhKhu(loc), cong = CONG_HAM[loc.id] || CONG_HOANG[loc.id], keep = k => (['gate', 'citygate', 'house', 'hall', 'pagoda'].includes(k) ? B.buildF || '' : '');
        if (TTM[loc.id]) return [LUY[TTM[loc.id].kieu].cong[0], 0, 74, ''];
        if (own) return [own[0], 0, own[1], own[0] === 'cave' ? B.rockF || '' : keep(own[0])];
        if (K?.dien) return [K.dien[0], 0, K.cung ? 104 : 88, ''];
        if (cong) return [cong[0], 0, 96, (CONG_HAM[loc.id] && cong[2]) || ''];
        if (K && !K.vo) { const c = LUY[K.kieu].cong[0]; return [c, 0, 88, keep(c)]; }
        if (loc.type === 'dungeon') return ['cave', 0, 66, B.rockF || ''];
        if (loc.type === 'gate' && !SCENERY_FOCAL[loc.id]) return ['gate', 0, 78, B.buildF || ''];
        return [F.kind, F.v || 0, { spirittree: 74, willow: 72, plum: 66, deadtree: 66, icefall: 62, icespire: 58, sword: 30, ribs: 76, pillar: 32, stele: 44, orb: 48, lotusbig: 72 }[F.kind] || 66, F.f ?? sceneryFilter(F.kind, B)];
    },

    drawLandmark(g, loc, x, y, zoom, open) {
        const [kind, v, w, f] = this.landmark(loc), dpr = Math.min(2, window.devicePixelRatio || 1), im = sceneryScaled(kind, v, w, Math.round(zoom * dpr * 8) / 8, false, open ? f : `${f} grayscale(.85) brightness(.62)`);
        if (!im) return false;
        const W = w * zoom, H = W * im.height / im.width;
        sceneryShadow(g, x + W * 0.08, y + 5 * zoom, W * 1.5, W * 0.5, 0.6);
        g.drawImage(im, x - W / 2, y + 9 * zoom - H, W, H);
        return H - 9 * zoom;
    },

    /* Dãy núi nhỏ: sườn sáng, sườn khuất, sống núi và chóp */
    peak(g, x, y, w, h, B, r) {
        sceneryShadow(g, x + w * 0.1, y, w * 1.5, w * 0.34, 0.5);
        const L = [[x - w / 2, y]], R = [[x + w / 2, y]], top = [x + (r() - 0.5) * w * 0.16, y - h], n = 7;
        for (let i = 1; i < n; i++) { const t = i / n; L.push([x - w / 2 * (1 - t) + (top[0] - x) * t + (i % 2 ? 0.035 : -0.035) * w + (r() - 0.5) * w * 0.05, y - h * Math.pow(t, 1.22)]); R.push([x + w / 2 * (1 - t) + (top[0] - x) * t + (i % 2 ? 0.035 : -0.035) * w + (r() - 0.5) * w * 0.05, y - h * Math.pow(t, 1.22)]); }
        const body = [...L, top, ...R.slice().reverse()], ridge = [top, [top[0] + w * 0.05, y - h * 0.74], [top[0] - w * 0.02, y - h * 0.58], [top[0] + w * 0.07, y - h * 0.36], [top[0] - w * 0.01, y - h * 0.2], [top[0] + w * 0.08, y]];
        const poly = (pts, fill) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = fill; g.fill(); };
        g.lineJoin = 'round'; poly(body, B.rock[0]); poly([...L, ...ridge], B.rock[1]); poly([...R, ...ridge], B.rock[2]);
        g.strokeStyle = `rgba(${B.ink},.45)`; g.lineWidth = 0.8;
        for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, t = 0.12 + r() * 0.66, px = top[0] + s * w * 0.42 * (1 - t) * r(), py = y - h * t; g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * w * 0.07, py + h * 0.2); g.stroke(); }
        const cap = [top, [top[0] - w * 0.1, y - h * 0.76], [top[0] - w * 0.045, y - h * 0.7], [top[0] + w * 0.01, y - h * 0.78], [top[0] + w * 0.06, y - h * 0.69], [top[0] + w * 0.11, y - h * 0.77]];
        poly(cap, B.snowy ? '#fbfdff' : B.lava ? '#ff9a3c' : B.cap);
        g.beginPath(); body.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 1.5; g.stroke();
    },

    world(id) {
        const done = this.worlds.get(id);
        if (done) return done;
        const tier = WORLD_TIERS.find(w => w.id === id), W = tier.mapW || MAP_W, H = tier.mapH || MAP_H, locs = Object.values(LOCATIONS).filter(l => l.world === id);
        const base = SCENERY_BIOMES[SCENERY_WORLD_BIOME[id]] || SCENERY_BASE, all = [...new Set([base, ...locs.map(l => sceneryBiome(l.id))])];
        if (typeof MapArt === 'undefined' || typeof Path2D === 'undefined' || !all.map(B => SceneryGround.ready(B)).every(Boolean) || ![...new Set(all.flatMap(B => B.wildKinds.map(k => k[0])))].flatMap(k => MapArt.names(k)).map(n => MapArt.settled(n)).every(Boolean)) return null;
        const S = sceneryQuality().map, c = document.createElement('canvas'); c.width = Math.ceil(W * S); c.height = Math.ceil(H * S);
        const g = c.getContext('2d'); g.scale(S, S); g.lineJoin = g.lineCap = 'round';
        const seed = hashText(id) + 31, r = sceneryRand(seed), roads = [], seen = new Set();
        locs.forEach(a => a.links.forEach(b => { const k = [a.id, b].sort().join('|'), B = LOCATIONS[b]; if (B && B.world === id && !seen.has(k)) { seen.add(k); roads.push([a, B]); } }));
        const straight = (a, b) => { const n = Math.max(3, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 9)), pts = []; for (let i = 0; i <= n; i++) pts.push([a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n]); return pts; };
        /* Biển của giới, gợn sóng */
        g.fillStyle = sceneryTile(g, base, 'water', 360); g.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) sceneryShadow(g, r() * W, r() * H, 300 + r() * 400, 160 + r() * 200, 0.3, i % 2 ? base.ink : '255,255,255');
        g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 1;
        for (let i = 0; i < W * H / 3400; i++) { const x = r() * W, y = r() * H, l = 5 + r() * 8; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x - l / 2, y - 3, x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); }
        /* Đất liền: hợp của các vùng quanh địa danh và dải đường, nên bờ biển uốn tự nhiên */
        const land = [...locs.map((l, i) => sceneryBlob(l.x, l.y, 96 + (i * 37 % 34), 78 + (i * 23 % 26), i * 1.7 + 1, 0.16, 48)), ...roads.map(([a, b], i) => sceneryRibbon(straight(a, b), 104, 12, i))];
        for (const [w, col] of [[34, 'rgba(255,255,255,.14)'], [21, 'rgba(255,255,255,.2)'], [12, 'rgba(255,255,255,.5)'], [7, `rgba(${base.ink},.9)`]]) { g.strokeStyle = col; g.lineWidth = w; land.forEach(p => g.stroke(p)); }
        g.save(); g.translate(0, 5); g.fillStyle = base.rock[2]; land.forEach(p => g.fill(p)); g.strokeStyle = `rgba(${base.ink},.9)`; g.lineWidth = 1.6; land.forEach(p => g.stroke(p)); g.restore();
        g.fillStyle = sceneryTile(g, base, 'ground', 330); land.forEach(p => g.fill(p));
        /* Mỗi địa danh trải nền quần xã của mình, mép tan dần */
        const mask = document.createElement('canvas'); mask.width = c.width; mask.height = c.height; const mg = mask.getContext('2d'); mg.scale(S, S); land.forEach(p => mg.fill(p));
        const over = document.createElement('canvas'); over.width = c.width; over.height = c.height; const og = over.getContext('2d');
        const patch = document.createElement('canvas'); patch.width = patch.height = Math.round(330 * S); const pg = patch.getContext('2d');
        locs.forEach(l => {
            const B = sceneryBiome(l.id); if (B === base) return;
            pg.setTransform(S, 0, 0, S, 0, 0); pg.globalCompositeOperation = 'source-over'; pg.clearRect(0, 0, 330, 330); pg.translate(165 - l.x, 165 - l.y); pg.fillStyle = sceneryTile(pg, B, 'ground', 330); pg.fillRect(l.x - 165, l.y - 165, 330, 330);
            pg.setTransform(S, 0, 0, S, 0, 0); pg.globalCompositeOperation = 'destination-in'; const d = pg.createRadialGradient(165, 165, 66, 165, 165, 160); d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(1, 'rgba(0,0,0,0)'); pg.fillStyle = d; pg.fillRect(0, 0, 330, 330);
            og.drawImage(patch, Math.round((l.x - 165) * S), Math.round((l.y - 165) * S));
        });
        og.globalCompositeOperation = 'destination-in'; og.drawImage(mask, 0, 0); g.drawImage(over, 0, 0, W, H);
        g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) { const l = locs[i % locs.length]; sceneryShadow(g, l.x + (r() - 0.5) * 220, l.y + (r() - 0.5) * 180, 150 + r() * 160, 90 + r() * 90, 0.18, i % 2 ? sceneryBiome(l.id).light : sceneryBiome(l.id).dark); } g.restore();
        /* Đường đất nối các nơi */
        const soil = roads.map(([a, b], i) => sceneryRibbon(straight(a, b), 11, 2.2, i * 1.3));
        g.strokeStyle = `rgba(${base.ink},.85)`; g.lineWidth = 2.6; soil.forEach(p => g.stroke(p)); g.fillStyle = sceneryTile(g, base, 'road', 200); soil.forEach(p => g.fill(p));
        g.setLineDash([7, 6]); g.strokeStyle = `rgba(${base.ink},.24)`; g.lineWidth = 1.4; roads.forEach(([a, b]) => { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }); g.setLineDash([]);
        /* Núi, rừng, đá trên đất liền; chừa địa danh và đường */
        const inLand = (x, y) => locs.some(l => ((l.x - x) / 84) ** 2 + ((l.y - y) / 68) ** 2 < 1) || roads.some(([a, b]) => travelSegDist(x, y, a, b) < 44);
        const clear = (x, y, p) => locs.every(l => Math.abs(l.x - x) > 46 + p || l.y - y > 66 + p || y - l.y > 48 + p) && roads.every(([a, b]) => travelSegDist(x, y, a, b) > 9 + p * 0.6);
        const items = [];
        for (let i = 0; i < W * H / 260; i++) {
            const x = r() * W, y = r() * H, q = r(), near = locs.reduce((m, l) => { const d = Math.hypot(l.x - x, l.y - y); return d < m[0] ? [d, l] : m; }, [1e9, locs[0]])[1], B = sceneryBiome(near.id), big = q < 0.16, pad = big ? 20 : 8;
            if (!inLand(x, y) || !clear(x, y, pad) || items.some(m => Math.hypot(m.x - x, (m.y - y) * 1.5) < (m.big || big ? 30 : 13))) continue;
            items.push({ x, y, B, big, k: r(), s: r() });
        }
        items.sort((a, b) => a.y - b.y).forEach(m => {
            if (m.big) {
                /* Cụm núi: đỉnh phụ phía sau, đỉnh chính, rồi đồi thấp phía trước */
                const w = 32 + m.s * 22, f = m.k > 0.5 ? 1 : -1;
                this.peak(g, m.x - f * w * 0.52, m.y - 4, w * 0.8, w * (0.62 + m.k * 0.2), m.B, r); this.peak(g, m.x + f * w * 0.56, m.y - 2, w * 0.7, w * 0.5, m.B, r);
                this.peak(g, m.x, m.y, w, w * (0.86 + m.k * 0.3), m.B, r); this.peak(g, m.x + f * w * 0.3, m.y + 4, w * 0.56, w * 0.32, m.B, r); return;
            }
            const kind = m.B.wildKinds.find(k => 0.42 + m.k * 0.58 <= k[1])[0], tall = ['pine', 'willow', 'plum', 'bamboo', 'deadtree', 'snowpine', 'icetree'].includes(kind), w = tall ? 21 + m.s * 10 : 13 + m.s * 8, im = sceneryScaled(kind, Math.floor(m.s * 5), Math.round(w), S, m.k > 0.7, sceneryFilter(kind, m.B));
            if (!im) return;
            const h = w * im.height / im.width; sceneryShadow(g, m.x + w * 0.1, m.y, w * 1.4, w * 0.5, 0.5); g.drawImage(im, m.x - w / 2, m.y - h + 1, w, h);
        });
        /* Mây viền, la bàn, bảng tên giới */
        for (let i = 0; i < 46; i++) { const side = i % 4, t = r(), x = side < 2 ? t * W : side === 2 ? r() * 40 - 10 : W - r() * 40 + 10, y = side === 0 ? r() * 26 - 8 : side === 1 ? H - r() * 26 + 8 : t * H, w = 90 + r() * 130; sceneryShadow(g, x, y, w * 1.4, w * 0.5, 0.75, base.air.mist || '255,252,240'); }
        this.compass(g, 58, H - 62, 32); this.plate(g, tier.name, W - 104, H - 34);
        const out = { canvas: c, W, H, scale: S };
        /* Giữ hai giới gần nhất, mỗi tấm vài chục MB */
        while (this.worlds.size >= 2) this.worlds.delete(this.worlds.keys().next().value);
        this.worlds.set(id, out);
        return out;
    },

    compass(g, x, y, R) {
        g.save(); g.translate(x, y); g.fillStyle = 'rgba(38,22,12,.82)'; g.beginPath(); g.arc(0, 0, R, 0, SCENERY_TAU); g.fill(); g.strokeStyle = '#d9b25a'; g.lineWidth = 2; g.stroke(); g.lineWidth = 0.8; g.beginPath(); g.arc(0, 0, R - 5, 0, SCENERY_TAU); g.stroke();
        for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * SCENERY_TAU / 8); const l = i % 2 ? R * 0.42 : R * 0.72; for (const [s, c] of [[-1, '#f6dc94'], [1, '#9c7430']]) { g.beginPath(); g.moveTo(0, -l); g.lineTo(s * 4.4, -4.4); g.lineTo(0, 0); g.closePath(); g.fillStyle = c; g.fill(); } g.restore(); }
        g.fillStyle = '#f6dc94'; g.font = "bold 9px 'Noto Serif SC',serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; [['北', 0, -1], ['東', 1, 0], ['南', 0, 1], ['西', -1, 0]].forEach(([t, a, b]) => { g.lineWidth = 2.6; g.strokeStyle = 'rgba(30,16,8,.95)'; g.strokeText(t, a * (R - 8), b * (R - 8)); g.fillText(t, a * (R - 8), b * (R - 8)); }); g.restore();
    },

    plate(g, text, x, y) {
        g.font = "bold 17px 'Noto Serif',serif"; const w = g.measureText(text).width + 44, h = 32, box = (p, r) => { g.beginPath(); g.moveTo(x - w / 2 - p + r, y - h / 2 - p); g.arcTo(x + w / 2 + p, y - h / 2 - p, x + w / 2 + p, y + h / 2 + p, r); g.arcTo(x + w / 2 + p, y + h / 2 + p, x - w / 2 - p, y + h / 2 + p, r); g.arcTo(x - w / 2 - p, y + h / 2 + p, x - w / 2 - p, y - h / 2 - p, r); g.arcTo(x - w / 2 - p, y - h / 2 - p, x + w / 2 + p, y - h / 2 - p, r); g.closePath(); };
        box(0, 8); const d = g.createLinearGradient(0, y - 16, 0, y + 16); d.addColorStop(0, '#5b351b'); d.addColorStop(1, '#2c180b'); g.fillStyle = d; g.fill(); g.strokeStyle = '#1d0f06'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#d9b25a'; g.lineWidth = 1.8; g.stroke(); box(-5, 5); g.strokeStyle = 'rgba(217,178,90,.45)'; g.lineWidth = 0.9; g.stroke();
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f8dfa0'; g.fillText(text, x, y + 1);
    },

    arenaReady(locId) {
        const B = sceneryBiome(locId), kinds = ['shrub', 'crag', 'lantern', ...B.wildKinds.map(k => k[0])];
        return [SceneryGround.ready(B), ...[...new Set(kinds)].flatMap(k => MapArt.names(k)).map(n => MapArt.settled(n))].every(Boolean);
    },

    /* Nền đấu trường không camera: khoảng sân của chính nơi giao chiến, cảnh vật dồn ra rìa. Vẽ một lần cho mỗi cỡ */
    arena(W, H, locId, scale = sceneryQuality().light ? 1 : 1.9) {
        const B = sceneryBiome(locId), loc = LOCATIONS[locId] || {};
        if (typeof MapArt === 'undefined' || typeof Path2D === 'undefined' || !this.arenaReady(locId)) return null;
        const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        const g = c.getContext('2d', { alpha: false }); g.scale(scale, scale);
        const A = Object.create(SceneryGround), S = SCENERY_CELL, dark = loc.type === 'dungeon', paved = !dark && loc.type !== 'wild' && loc.type !== 'gate';
        const kinds = [...new Set(B.wildKinds.map(k => k[0]))], r = sceneryRand(hashText(locId || 'arena') + 9);
        Object.assign(A, { layout: { biome: B, flats: [], roads: [], solids: [], wild: true, dungeon: dark, dark: sceneryDark(B) }, seed: hashText(locId || 'arena'), id: locId, res: scale, roads: [], court: null, busy: new Set(), arenaMode: true });
        A.fakeD = { rects: [{ x: -80, y: 74, w: W + 160, h: H + 80 }], faces: Array.from({ length: Math.ceil(W / 24) + 1 }, (_, i) => ({ x: i * 24, y: 74, w: 24 })), props: [], lanterns: [0.08, 0.3, 0.7, 0.92].map(k => ({ x: W * k, y: 150 })), bossRoom: { x: 0, y: 0, w: W, h: H - 30 }, hall: { x: -9e3, y: -9e3, w: 1, h: 1 } };
        const rx = W * 0.41, ry = H * 0.36, ex = W / 2, ey = H * 0.54;
        for (let i = 0; i < W; i += 12) for (let j = 0; j < H; j += 12) if (((i - ex) / rx) ** 2 + ((j - ey) / ry) ** 2 < 1.08) A.busy.add(Math.floor(i / SCENERY_BUSY) * 4096 + Math.floor(j / SCENERY_BUSY));
        A.blobs = [{ box: [0, 0, W, H], path: sceneryBlob(ex, ey, rx, ry, 2.2, 0.08) }];
        for (let i = 0; i * S < W; i++) for (let j = 0; j * S < H; j++) { g.save(); g.beginPath(); g.rect(i * S, j * S, S + 0.5, S + 0.5); g.clip(); A.paint(g, i, j); g.restore(); }
        if (!dark) {
            if (paved) A.disc(g, ex, ey, rx * 0.72, ry * 0.76, B, A.seed);
            const rocks = kinds.filter(k => ['crag', 'basalt', 'sandrock', 'snowrock', 'crystal'].includes(k)), trees = kinds.filter(k => !['log', 'fern', 'shrub', ...rocks].includes(k)), out = [];
            const n = 40; for (let i = 0; i < n; i++) { const a = i / n * SCENERY_TAU + r() * 0.1, k = 1.2 + r() * 0.32, x = ex + Math.cos(a) * rx * k, y = ey + Math.sin(a) * ry * k + 24, q = r(), up = Math.sin(a) < -0.2, kind = up && q < 0.62 && trees.length ? trees[Math.floor(r() * trees.length)] : q < 0.6 ? rocks[Math.floor(r() * rocks.length)] || 'crag' : 'shrub'; out.push([kind, x, y, up && q < 0.62 ? 150 + r() * 70 : kind === 'shrub' ? 70 + r() * 40 : 84 + r() * 60, Math.floor(r() * 5), r() < 0.5]); }
            out.sort((a, b) => a[2] - b[2]).forEach(([kind, x, y, w, v, flip]) => { const im = sceneryScaled(kind, v, Math.round(w), scale, flip, sceneryFilter(kind, B)); if (!im) return; const h = w * im.height / im.width; sceneryShadow(g, x + w * 0.08, y - 4, w * 1.35, w * 0.4, 0.55); g.drawImage(im, x - w / 2, y - h, w, h); });
        }
        const d = g.createRadialGradient(W * 0.46, H * 0.44, H * 0.42, W / 2, H / 2, W * 0.66); d.addColorStop(0, `rgba(${B.air.shade},0)`); d.addColorStop(1, `rgba(${B.air.shade},.5)`); g.fillStyle = d; g.fillRect(0, 0, W, H);
        return c;
    }
};
