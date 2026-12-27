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
    function nuong(src, flip = false) {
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
            d[n] = r; d[n + 1] = e; d[n + 2] = b;
        }
        g.putImageData(img, 0, 0);
        return out;
    }

    /* ---------- bóng đổ ---------- */
    const sun = () => (typeof ThienQuang !== 'undefined' && ThienQuang.active ? ThienQuang.shadow() : null);
    function bong(g, rec, x, y, scale, key) {
        const S = sun();
        if (!S || !rec?.canvas || rec.blank) return;
        const ink = ActionSprites.tinted(rec.canvas, '#0a0e22', rec.key || key);
        if (!ink) return;
        g.save();
        g.globalAlpha *= S.a;
        g.translate(x, y - 1);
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

    return { nuong, bong, vat, buoc };
})();
if (typeof window !== 'undefined') window.AnhSang = AnhSang;
