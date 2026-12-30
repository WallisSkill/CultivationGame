/* ===========================================================
   ÁNH SÁNG TRÊN HÌNH NGƯỜI VÀ VẬT
   - nuong(): nướng khối sáng tối vào một khung pixel (một lần, rồi nằm trong bộ nhớ khung): nắng từ trái, mép đón nắng có viền sáng,
     mép khuất ngả lam, thân dưới trầm hơn; nét viền phía nắng nhạt theo màu áo thay vì đen đều một vòng.
   - bong(): bóng đổ đúng dáng đang đứng, dài ngắn theo giờ trong ngày (ThienQuang). vat(): bóng của cây, đá, nhà.
   - buoc: mỗi bước chân để lại dấu linh quang; từ Nguyên Anh trở lên thì nở sen (bộ bộ sinh liên).
=========================================================== */
const ANH_SANG = { inner: [255, 243, 212], cool: [38, 52, 104], stepGap: 74, stepMs: 2100, stepMax: 70, lotusFrom: 3 };
const ANH_SANG_VAT = new Set(['pine', 'bamboo', 'plum', 'willow', 'snowpine', 'spirittree', 'deadtree', 'maple', 'crag', 'taihu', 'stones', 'snowrock', 'basalt', 'sandrock', 'stele', 'pillar', 'ribs', 'icespire', 'sword', 'lantern', 'banner', 'ding', 'hall', 'house', 'gate', 'pagoda', 'paifang', 'tower', 'pavilion', 'turret', 'stall', 'moongate', 'cactus', 'palm', 'coral', 'log']);

const AnhSang = (() => {
    const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

    /* flip: khung sẽ bị lật khi vẽ, nên nắng phải nướng từ phía ngược lại */
    function nuong(src, flip = false, who = null) {
        const W = src.width, H = src.height, out = document.createElement('canvas');
        out.width = W; out.height = H;
        const g = out.getContext('2d', { willReadFrequently: true });
        g.drawImage(src, 0, 0);
        let img;
        try { img = g.getImageData(0, 0, W, H); } catch (err) { return src; }
        const d = img.data, o = new Uint8ClampedArray(d), L = flip ? 1 : -1, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && o[(y * W + x) * 4 + 3] > 110;
        let top = H, bot = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { if (y < top) top = y; if (y > bot) bot = y; }
        if (bot <= top) return src;
        /* who (người): tóc có dải bóng cong theo đầu, tà áo sáng dần xuống gấu (hoa văn gấu áo đã vẽ sẵn trong tranh) */
        const near = (r, e, b, c, d) => Math.abs(r - c[0]) + Math.abs(e - c[1]) + Math.abs(b - c[2]) < d, tall = bot - top;
        const hem = who ? top + tall * 0.6 : H, boot = who ? top + tall * 0.875 : H;
        const far = (x, y, dx, dy, max) => { let n = 1; while (n < max && on(x + dx * n, y + dy * n)) n++; return n; };
        for (let y = top; y <= bot; y++) for (let x = 0; x < W; x++) {
            if (!on(x, y)) continue;
            const n = (y * W + x) * 4;
            let r = o[n], b = o[n + 2], e = o[n + 1];
            const lum = r * 0.3 + e * 0.59 + b * 0.11, skin = r > 190 && e > 140 && b > 105 && r > e && e > b && r - b < 110 && r - b > 18, soft = skin ? 0.35 : 1;
            const lit = Math.min(far(x, y, L, -1, 5), far(x, y, L, 0, 5)), dark = Math.min(far(x, y, -L, 1, 6), far(x, y, -L, 0, 6)), edge = !on(x + 1, y) || !on(x - 1, y) || !on(x, y - 1) || !on(x, y + 1);
            const deep = clamp01((y - top) / (bot - top));
            if (edge && lum < 70) {
                /* Nét viền: phía nắng lấy màu áo bên trong, phía khuất giữ đậm và ngả lam */
                const m = ((y + 1 < H && on(x - L, y + 1) ? y + 1 : y) * W + (on(x - L, y) ? x - L : x)) * 4, sun = lit === 1 && !(on(x + L, y) && on(x, y - 1));
                const k = sun ? 0.46 : 0.12;
                r = r * (1 - k) + Math.min(255, o[m] * 1.12 + 14) * k; e = e * (1 - k) + Math.min(255, o[m + 1] * 1.08 + 10) * k; b = b * (1 - k) + Math.min(255, o[m + 2] * 1.02 + 6) * k;
            } else {
                /* Màu tươi hơn một chút rồi mới phủ sáng tối */
                const sat = skin ? 1.04 : 1.14;
                r = lum + (r - lum) * sat; e = lum + (e - lum) * sat; b = lum + (b - lum) * sat;
                const f = (skin ? 1 : 0.955) * (1.05 - 0.2 * Math.pow(deep, 1.6) * soft);
                r *= f; e *= f; b *= f;
                if (dark <= 4) { const k = [0, 0.3, 0.3, 0.2, 0.1][dark] * soft; r = r * (1 - k) + ANH_SANG.cool[0] * k * (0.5 + lum / 300); e = e * (1 - k) + ANH_SANG.cool[1] * k * (0.5 + lum / 300); b = b * (1 - k * 0.72) + ANH_SANG.cool[2] * k * (0.5 + lum / 300); }
                if (lit <= 3 && !(dark <= 2)) { const k = [0, 0.5, 0.42, 0.16][lit] * (lum < 60 ? 0.42 : 1) * (skin ? 0.6 : 1) * (1 - deep * 0.35), c = lum < 60 ? [138, 170, 226] : ANH_SANG.inner; r += (c[0] - r) * k; e += (c[1] - e) * k; b += (c[2] - b) * k; }
            }
            if (who && !edge) {
                const dyed = !skin && Math.max(o[n], o[n + 1], o[n + 2]) - Math.min(o[n], o[n + 1], o[n + 2]) > 26;
                if (y < who.hy + 13 && near(o[n], o[n + 1], o[n + 2], who.hair, 150) && !skin) {
                    const arc = who.hy - 6 + Math.pow((x - who.hx) / 11, 2) * 3.2, off = y - arc;
                    const k = off >= 0 && off < 1 ? ((x * 7 + 3) % 5 ? 0.6 : 0.25) : off >= 1 && off < 2 ? ((x * 3) % 4 ? 0.34 : 0.1) : off >= -1 && off < 0 ? 0.18 : 0;
                    r += (Math.min(255, o[n] * 1.5 + 92) - r) * k; e += (Math.min(255, o[n + 1] * 1.5 + 100) - e) * k; b += (Math.min(255, o[n + 2] * 1.5 + 128) - b) * k;
                } else if (y > hem && y < boot && (dyed || lum > 120)) {
                    const u = (y - hem) / (boot - hem), k = 0.13 * u;
                    r += (Math.min(255, o[n] * 1.22 + 46) - r) * k; e += (Math.min(255, o[n + 1] * 1.22 + 46) - e) * k; b += (Math.min(255, o[n + 2] * 1.22 + 58) - b) * k;
                }
            }
            d[n] = r; d[n + 1] = e; d[n + 2] = b;
        }
        g.putImageData(img, 0, 0);
        return out;
    }

    /* ---------- nắn dáng: bộ tranh người dùng chung một khung xương, ai béo hay vạm vỡ thì nắn từng hàng điểm ảnh ----------
       Thân nở quanh trục, tay dời ra theo, binh khí ở ngoài dời đều một đoạn nên cán vẫn thẳng */
    const DANG = {
        beo: { rows: [[34, 1], [40, 1.34], [47, 1.72], [55, 1.98], [63, 1.9], [72, 1.62], [80, 1.42], [92, 1.3]], half: 10.5, front: 1.24, back: 0.72, arm: 21 },
        duong: { rows: [[0, 1], [92, 1]], half: 11, front: 1, back: 1, arm: 21 },
        sa: { rows: [[33, 1.1], [38, 1.42], [46, 1.4], [54, 1.24], [66, 1.2], [92, 1.16]], half: 11, front: 1.06, back: 1, arm: 21 },
        luc: { rows: [[33, 1.1], [38, 1.5], [46, 1.46], [54, 1.26], [66, 1.22], [92, 1.2]], half: 11, front: 1.06, back: 1, arm: 21 }
    };
    function dang(src, kind, cx, oy, view, flip) {
        const K = DANG[kind], W = src.width, H = src.height, out = document.createElement('canvas');
        if (!K && !TamVoc.NGOAI_LE.THAN[kind]) return src;
        if (TamVoc.NGOAI_LE.THAN[kind]) return tre(src, kind, oy);
        out.width = W; out.height = H;
        const g = out.getContext('2d', { willReadFrequently: true }), a = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H), b = g.createImageData(W, H);
        const wide = y => { const q = y - oy, R = K.rows; if (q <= R[0][0]) return 1; for (let i = 1; i < R.length; i++) if (q <= R[i][0]) { const k = (q - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * k; } return R[R.length - 1][1]; };
        const most = Math.max(...K.rows.map(r => r[1])), side = view === 'side', held = kind === 'beo' || kind === 'sa', rake = held ? cao(a, W, H, cx, Math.round(oy + K.rows[0][0])) : null;
        for (let y = 0; y < H; y++) {
            const s = wide(y);
            for (let x = 0; x < W; x++) {
                const d = x - cx, dir = d < 0 ? -1 : 1, q = Math.abs(d), lean = side ? (dir > 0 ? K.front : K.back) : 1;
                /* Tranh nghiêng gốc nhìn sang phải: bụng dồn về trước */
                const w0 = K.half, w1 = w0 * (1 + (s - 1) * lean), S = w0 * (most - 1) * lean;
                const from = y - oy < K.rows[0][0] ? held ? (q <= 20 ? q : q <= 20 + 2 * S ? 20 + (q - 20) / 2 : q - S) : q > 16 + S ? q - S : q > 16 ? -1 : q : q <= w1 ? q * w0 / w1 : q <= K.arm + S ? w0 + (q - w1) * (K.arm - w0) / (K.arm + S - w1) : q - S;
                if (from < 0) continue;
                const sx = Math.round(cx + dir * from);
                if (sx < 0 || sx >= W) continue;
                const n = (y * W + x) * 4, m = (y * W + sx) * 4;
                b.data[n] = a.data[m]; b.data[n + 1] = a.data[m + 1]; b.data[n + 2] = a.data[m + 2]; b.data[n + 3] = a.data[m + 3];
            }
        }
        if (rake) {
            const S = Math.round(K.half * (most - 1) * (side ? (rake.dir > 0 ? K.front : K.back) : 1)) * rake.dir;
            for (const [x, y, n] of rake.dots) { const X = x + S; if (X < 0 || X >= W) continue; const m = (y * W + X) * 4; for (let i = 0; i < 3; i++) b.data[m + i] = n[i]; b.data[m + 3] = 255; }
        }
        if (kind === 'sa' || kind === 'duong') dau(b, W, H, cx, oy, view, kind);
        if (kind === 'beo' && view !== 'back') bung(b, W, H, Math.round(cx + (side ? 7 : 0)), Math.round(oy + 57), side ? 13 : 16, 13, a, cx, oy);
        g.putImageData(b, 0, 0);
        return out;
    }
    /* Trẻ con: đầu giữ nguyên, từ cổ xuống gót bỏ bớt hàng cho thân ngắn lại. Vẫn đúng lưới điểm ảnh, không thu nhỏ cả người */
    function tre(src, kind, oy) {
        const W = src.width, H = src.height, foot = 92, neck = Math.min(foot, 33 + oy), cut = TamVoc.lun(kind, oy, foot), out = document.createElement('canvas');
        out.width = W; out.height = H;
        if (!cut) return src;
        const g = out.getContext('2d', { willReadFrequently: true }), top = neck + cut, body = (foot - neck) / (foot - top);
        g.imageSmoothingEnabled = false;
        g.drawImage(src, 0, 0, W, neck, 0, cut, W, neck);
        for (let y = top; y < H; y++) g.drawImage(src, 0, y < foot ? neck + Math.floor((y - top) * body) : y, W, 1, 0, y, W, 1);
        return out;
    }
    /* Bồ cào chống thẳng của Bát Giới nằm khuất sau tai: nhấc cả đầu bồ cào ra khỏi tranh, nửa bị che soi gương từ nửa ngoài.
       Trả về các điểm để đặt lại sau khi nắn; đang vung thì không có cán đứng, trả về null */
    function cao(a, W, H, cx, neck) {
        const D = a.data, at = (x, y) => { const n = (y * W + x) * 4; return x >= 0 && x < W && D[n + 3] > 128 ? [D[n], D[n + 1], D[n + 2]] : null; };
        const wood = c => c && c[0] > c[1] + 22 && c[1] > c[2] + 8 && c[0] > 80 && c[0] < 140, tine = c => c && Math.min(...c) > 170 && c[2] >= c[0];
        let pole = null;
        for (let x = 4; x < W - 4 && pole == null; x++) if (Math.abs(x - cx) > 14 && [80, 83, 86].every(y => wood(at(x, y)) && wood(at(x + 1, y)))) pole = x;
        if (pole == null) return null;
        const dir = pole < cx ? -1 : 1, mid = pole + 0.5, out = i => Math.round(mid + dir * (i + 0.5)), into = i => Math.round(mid - dir * (i + 0.5));
        let top = -1, low = -1;
        for (let y = 4; y < 50; y++) if (tine(at(out(6), y)) || tine(at(out(4), y))) { if (top < 0) top = y; low = y; }
        const dots = [], wipe = [];
        /* Thiền trượng thì không bị khuất, nhấc nguyên đầu trượng */
        if (top < 0) for (let y = 0; y <= neck; y++) for (let x = pole - 9; x <= pole + 10; x++) { const c = Math.abs(x - cx) > 10 && at(x, y); if (c) { dots.push([x, y, c]); wipe.push([x, y]); } }
        else for (let y = top - 8; y <= low + 1; y++) for (let i = 0; i < 12; i++) {
            const c = at(out(i), y); if (!c) continue;
            dots.push([out(i), y, c], [into(i), y, c]); wipe.push([out(i), y]);
            const q = at(into(i), y); if (q && Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) < 60 || tine(q) || q && q[0] > q[2] + 100) wipe.push([into(i), y]);
        }
        for (let y = top < 0 ? neck + 1 : low + 2; y < H; y++) for (let x = pole - 1; x <= pole + 2; x++) { const c = at(x, y); if (c && (wood(c) || (x < pole || x > pole + 1) && Math.max(...c) < 75 && (wood(at(x + 1, y)) || wood(at(x - 1, y))))) { dots.push([x, y, c]); wipe.push([x, y]); } }
        for (const [x, y] of wipe) D[(y * W + x) * 4 + 3] = 0;
        return { dots, dir };
    }
    /* Sa Tăng: râu đỏ xồm, vòng đầu lâu. Đường Tăng: mũ Tỳ Lư năm cánh sen */
    function dau(b, W, H, cx, oy, view, kind) {
        const put = (x, y, c) => { x = Math.round(cx + x); y = Math.round(oy + y); if (x < 0 || y < 0 || x >= W || y >= H) return; const n = (y * W + x) * 4; b.data[n] = c[0]; b.data[n + 1] = c[1]; b.data[n + 2] = c[2]; b.data[n + 3] = 255; };
        const lean = view === 'side' ? 3 : 0;
        if (kind === 'duong') {
            const gold = [255, 206, 84], deep = [150, 84, 20], red = [206, 44, 40], pale = [255, 240, 184];
            for (let y = 0; y < 4; y++) for (let x = -10; x <= 10; x++) put(x, 15 + y, y === 0 || y === 3 ? deep : y === 1 ? pale : gold);
            for (let i = -2; i <= 2; i++) { const px = i * 4.4, tall = 10 - Math.abs(i) * 1.4; for (let y = 0; y < tall; y++) { const w = y < tall * 0.45 ? 2.2 : 2.2 * (1 - (y - tall * 0.45) / (tall * 0.55)); for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) put(px + x, 14 - y, Math.abs(x) >= w ? deep : y > 2 && y < tall * 0.7 && Math.abs(x) < 1 ? red : gold); } }
            if (view !== 'back') for (const s of [-1, 1]) for (let y = 0; y < 15; y++) put(s * 11 + (view === 'side' ? -4 : 0), 18 + y, y % 4 === 3 ? deep : red);
            return;
        }
        if (view !== 'back') {
            for (let y = 0; y < 12; y++) { const w = y < 4 ? 8 : 8 - (y - 4) * 0.9; for (let x = -Math.round(w); x <= Math.round(w); x++) { if (y < 3 && Math.abs(x) < 5) continue; put(lean + x, 28 + y, (x * 3 + y) % 4 === 0 ? [226, 96, 48] : Math.abs(x) >= w - 1 || y > 9 ? [92, 24, 16] : [176, 54, 28]); } }
        }
        for (let i = -4; i <= 4; i++) { const x = i * 3.1, y = 45 - Math.abs(i) * 1.5 + (view === 'back' ? -3 : 0); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) put(lean * 0.5 + x + u, y + v, v === 1 && u === 0 ? [70, 60, 50] : [236, 226, 200]); put(lean * 0.5 + x - 1, y, [50, 40, 36]); put(lean * 0.5 + x + 1, y, [50, 40, 36]); }
    }
    /* Bụng phệ để trần: một khối tròn có sáng tối, ngấn thịt và rốn, trùm lên thắt lưng */
    function bung(b, W, H, cx, cy, rx, ry, a, hx, oy) {
        /* Màu da: màu có nhiều nhất trên mặt, nên má hồng, răng nanh hay râu không làm bụng đổi màu */
        let skin = [240, 176, 168], best = 0; const seen = {};
        for (let y = Math.round(oy) + 12; y < oy + 34; y++) for (let x = Math.round(hx) - 9; x <= hx + 9; x++) {
            const n = (y * W + x) * 4, [r, e, l, o] = a.data.subarray(n, n + 4);
            if (o < 200 || r < 170 || r - l < 24 || r - l > 110 || e < l - 6) continue;
            const k = seen[r << 16 | e << 8 | l] = (seen[r << 16 | e << 8 | l] || 0) + 1;
            if (k > best) { best = k; skin = [r, e, l]; }
        }
        const put = (x, y, k, ink = 0) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const n = (y * W + x) * 4; skin.forEach((v, i) => { b.data[n + i] = Math.min(255, v * k * (1 - ink) + [70, 30, 40][i] * ink); }); b.data[n + 3] = 255; };
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
            const d = (x / rx) ** 2 + (y / ry) ** 2;
            if (d > 1) continue;
            if (d > 0.84 && y > -ry * 0.55) { put(cx + x, cy + y, 0.5, 0.45); continue; }
            const l = 1.06 - ((x + 4) / rx) * 0.12 - ((y + 4) / ry) * 0.15 - (d > 0.62 && y > 0 ? 0.1 : 0);
            put(cx + x, cy + y, (x + 6) ** 2 / 20 + (y + 6) ** 2 / 9 < 1 ? 1.16 : l);
        }
        put(cx, cy + 3, 0.5, 0.5); put(cx + 1, cy + 3, 0.5, 0.5); put(cx, cy + 4, 0.6, 0.35);
        for (let x = -7; x <= 7; x++) put(cx + x, cy + 8 + (Math.abs(x) < 4 ? 1 : 0), 0.8, 0.12);
        for (const s of [-1, 1]) for (let x = 2; x <= 7; x++) put(cx + s * x, cy - 8 + (x > 5 ? -1 : 0), 0.82, 0.15);
    }

    /* ---------- bóng đổ ---------- */
    const sun = () => (typeof ThienQuang !== 'undefined' && ThienQuang.active ? ThienQuang.shadow() : null);
    /* lift: người đang ở trên cao thì bóng rời chân, trượt xa theo hướng nắng */
    function bong(g, rec, x, y, scale, lift = 0) {
        const S = sun();
        if (!S || !rec?.canvas || rec.blank) return;
        const ink = ActionSprites.tinted(rec.canvas, '#0a0e22', rec.key);
        if (!ink) return;
        g.save();
        g.globalAlpha *= S.a * (1 - Math.min(0.45, lift / 200));
        g.translate(x + lift * S.kx, y - 1 + lift * (1 - S.ky));
        g.transform(1, 0, -S.kx, S.ky, 0, 0);
        if (rec.flip) g.scale(-1, 1);
        g.imageSmoothingEnabled = true;
        g.drawImage(ink, -rec.ax * scale, -rec.ay * scale, rec.fw * scale, rec.fh * scale);
        g.restore();
    }

    /* Bóng vật: hình đen thu nhỏ còn khoảng 1/3 nên tự mềm và nhẹ */
    const shapes = new WeakMap();
    function shape(art) {
        let c = shapes.get(art);
        if (c) return c;
        const k = Math.min(1, 150 / Math.max(art.width, art.height));
        c = document.createElement('canvas');
        c.width = Math.max(4, Math.round(art.width * k)); c.height = Math.max(4, Math.round(art.height * k));
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(art, 0, 0, c.width, c.height);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = '#0a1024';
        g.fillRect(0, 0, c.width, c.height);
        shapes.set(art, c);
        return c;
    }
    function vat(F, g) {
        const S = sun();
        if (!S || typeof sceneryScaled !== 'function') return;
        g.save();
        g.imageSmoothingEnabled = true;
        (sceneState.decor || []).forEach(d => {
            if (!d.w || !ANH_SANG_VAT.has(d.kind) || !F.inView(d.x, d.y, Math.max(260, d.w * 1.4))) return;
            const art = sceneryScaled(d.kind, d.v ?? Math.floor(d.k * 40), d.w, F.scaleNow || 1, d.flip, d.f ?? sceneryFilter(d.kind, sceneryBiome(F.locId)));
            if (!art) return;
            const h = d.w * art.height / art.width, y = d.y + d.foot + d.r * 0.4 - d.w * 0.04;
            g.globalAlpha = S.a * 0.86 * (d.fade ?? 1);
            g.save();
            g.translate(d.x, y);
            g.transform(1, 0, -S.kx, S.ky, 0, 0);
            g.drawImage(shape(art), -d.w / 2, -h, d.w, h);
            g.restore();
        });
        g.restore();
    }

    /* ---------- bộ bộ sinh liên ---------- */
    let marks = [];
    const last = new Map(), flowers = new Map();
    const TONE = { 'trắng': ['#ffe1ee', '#f083b4'], 'xanh biển': ['#bfe6ff', '#3fa4ff'], 'vàng': ['#fff2c0', '#ffb93c'], 'tím': ['#ecd4ff', '#a25cff'], 'đỏ sắc vàng': ['#ffe0b0', '#ff4a3c'], 'trắng sắc vàng': ['#ffffff', '#ffd76a'], 'đen sắc vàng trắng': ['#f4e6ff', '#7a4dff'] };
    function flower([pale, deep]) {
        let c = flowers.get(pale + deep);
        if (c) return c;
        const N = 192;
        c = document.createElement('canvas'); c.width = N; c.height = N;
        const g = c.getContext('2d');
        g.translate(N / 2, N / 2);
        const halo = g.createRadialGradient(0, 0, 0, 0, 0, N / 2);
        halo.addColorStop(0, `${deep}55`); halo.addColorStop(0.5, `${deep}1c`); halo.addColorStop(1, `${deep}00`);
        g.fillStyle = halo; g.fillRect(-N / 2, -N / 2, N, N);
        [[9, 80, 20, 0, 0.8], [8, 60, 18, 0.39, 0.88], [6, 38, 14, 0.1, 0.95]].forEach(([n, len, wide, turn, a]) => {
            for (let i = 0; i < n; i++) {
                g.save();
                g.rotate(i * Math.PI * 2 / n + turn);
                const p = g.createLinearGradient(0, 0, 0, -len);
                p.addColorStop(0, `${pale}e0`); p.addColorStop(0.5, pale); p.addColorStop(1, deep);
                g.globalAlpha = a; g.fillStyle = p; g.strokeStyle = `${deep}cc`; g.lineWidth = 1.6;
                g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(wide, -len * 0.4, wide * 0.7, -len * 0.82, 0, -len); g.bezierCurveTo(-wide * 0.7, -len * 0.82, -wide, -len * 0.4, 0, -6);
                g.fill(); g.stroke();
                g.restore();
            }
        });
        g.globalAlpha = 1;
        const core = g.createRadialGradient(0, 0, 0, 0, 0, 16);
        core.addColorStop(0, '#fff3b0'); core.addColorStop(0.6, '#ffd15a'); core.addColorStop(1, '#ffd15a00');
        g.fillStyle = core; g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
        flowers.set(pale + deep, c);
        return c;
    }
    function step(id, e, realm, now) {
        if (realm == null || e.state === 'dead' || e.flying || /^fly/.test(e.state || '')) { last.delete(id); return; }
        const was = last.get(id);
        if (!was) { last.set(id, { x: e.x, y: e.y, side: 1 }); return; }
        const gap = Math.hypot(e.x - was.x, e.y - was.y);
        if (gap > 240) { was.x = e.x; was.y = e.y; return; }
        if (gap < ANH_SANG.stepGap) return;
        const a = Math.atan2(e.y - was.y, e.x - was.x);
        was.side = -was.side; was.x = e.x; was.y = e.y;
        marks.push({ x: e.x + Math.cos(a + Math.PI / 2) * 7 * was.side, y: e.y + Math.sin(a + Math.PI / 2) * 4 * was.side, at: now, realm, tone: TONE[backRingStyle(realm).name] || TONE['trắng'], spin: a + was.side * 0.4 });
        if (marks.length > ANH_SANG.stepMax) marks.shift();
    }
    /* Đạp Không: mỗi nhịp chân ấn xuống khoảng không thì nở một bậc sen, đỡ người một nhịp rồi vỡ thành bụi sáng ở phía sau */
    const stairs = new WeakMap();
    function bac(g, e, y, beat, now) {
        let m = stairs.get(e);
        if (!m) stairs.set(e, m = { beat: -1, list: [] });
        const ring = e.look?.ringRealm ?? (typeof playerLook === 'function' ? playerLook().ringRealm : null), tone = TONE[backRingStyle(ring ?? 0).name] || TONE['trắng'];
        if (beat !== m.beat) {
            m.beat = beat; m.side = -(m.side || 1);
            m.list.push({ x: e.x + m.side * 3, y: y + 3, at: now, tone, turn: beat * 0.7 });
            if (m.list.length > 5) m.list.shift();
            if (e === ActionField?.player && typeof ThienQuang !== 'undefined' && ThienQuang.active) { ThienQuang.shock(e.x, y, 0.13, 0.22, 420); ThienQuang.spark(e.x, y, tone[1], 170, 0.5, 520); }
        }
        m.list = m.list.filter(q => now - q.at < 1900);
        m.list.forEach(q => {
            const k = (now - q.at) / 1900, open = 1 - Math.pow(1 - Math.min(1, k * 7), 3), gone = clamp01((k - 0.42) / 0.58), size = 34 * (0.4 + 0.6 * open) * (1 + gone * 0.35), sink = gone * gone * 16;
            g.save();
            g.translate(q.x, q.y + sink);
            /* Lòng bậc: đĩa sáng mỏng có mép, nhìn ra độ dày */
            g.globalCompositeOperation = 'lighter';
            g.globalAlpha = (1 - gone) * 0.5; g.fillStyle = q.tone[1]; g.beginPath(); g.ellipse(0, 4, size * 0.95, size * 0.4, 0, 0, Math.PI * 2); g.fill();
            g.globalAlpha = (1 - gone) * 0.9; g.strokeStyle = q.tone[0]; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, size * 0.98, size * 0.42, 0, 0, Math.PI * 2); g.stroke();
            g.globalCompositeOperation = 'source-over';
            g.globalAlpha = 1 - gone; g.save(); g.scale(1, 0.44); g.rotate(q.turn + k * 0.6); g.drawImage(flower(q.tone), -size, -size, size * 2, size * 2); g.restore();
            /* Bụi sáng rơi xuống từ mép bậc */
            g.fillStyle = q.tone[0];
            for (let i = 0; i < 9; i++) { const f = clamp01((k - 0.08 - i * 0.035) / 0.7); if (!f || f >= 1) continue; const a = i * 2.4 + q.turn; g.globalAlpha = (1 - f) * 0.9; g.fillRect(Math.cos(a) * size * 0.9, Math.sin(a) * size * 0.38 + f * 58, 2, 3 + 3 * (1 - f)); }
            g.restore();
        });
    }
    function buoc(F, g, now) {
        if (typeof GameQuality !== 'undefined' && GameQuality.level() === 'thap') { marks.length = 0; return; }
        const p = F.player, mine = typeof playerLook === 'function' && !state.pham ? playerLook().ringRealm : null;
        if (p) step('me', p, mine, now);
        F.peerEnts?.forEach((e, id) => { if (!String(id).startsWith('seat:')) step(id, e, e.look?.ringRealm ?? null, now); });
        marks = marks.filter(m => now - m.at < ANH_SANG.stepMs);
        if (!marks.length) return;
        g.save();
        marks.forEach(m => {
            if (!F.inView(m.x, m.y, 80)) return;
            const k = (now - m.at) / ANH_SANG.stepMs, open = 1 - Math.pow(1 - Math.min(1, k * 3.4), 3), fade = 1 - Math.pow(k, 2.2);
            if (m.realm < ANH_SANG.lotusFrom) {
                g.globalAlpha = fade * 0.6; g.strokeStyle = m.tone[0]; g.lineWidth = 1.6 * (1 - k) + 0.3;
                [1, 0.6].forEach(q => { g.beginPath(); g.ellipse(m.x, m.y, 22 * open * q + 2, 9 * open * q + 1, 0, 0, Math.PI * 2); g.stroke(); });
                return;
            }
            const size = (25 + Math.min(20, m.realm) * 1.3) * (0.35 + 0.65 * open) * (1 + k * 0.1);
            g.globalAlpha = fade * 0.92;
            g.save(); g.translate(m.x, m.y); g.scale(1, 0.56); g.rotate(m.spin + k * 0.5); g.drawImage(flower(m.tone), -size, -size, size * 2, size * 2); g.restore();
            /* Vài cánh rời bay lên khi sen tàn */
            for (let i = 0; i < 3; i++) {
                const q = clamp01((k - 0.25 - i * 0.08) / 0.7); if (!q || q >= 1) continue;
                const a = m.spin + i * 2.1;
                g.globalAlpha = (1 - q) * 0.9; g.fillStyle = m.tone[0];
                g.beginPath(); g.ellipse(m.x + Math.cos(a) * size * 0.5 + Math.sin(q * 5 + i) * 7, m.y - q * 46 - 4, 3.2 * (1 - q * 0.5), 1.5, a + q * 4, 0, Math.PI * 2); g.fill();
            }
        });
        g.restore();
    }

    return { nuong, dang, bac, bong, vat, buoc };
})();
if (typeof window !== 'undefined') window.AnhSang = AnhSang;
