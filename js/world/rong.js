/* ===========================================================
   RỒNG — rồng phương Đông cho cảnh độ kiếp (hoả long, lôi long).
   Thân là ống tròn 3D: nướng sẵn dải da có vảy, bụng, sáng tối cho từng góc lăn rồi ghép lát mỏng dọc xương sống,
   nên khi rồng quành lại thấy lưng, thấy bụng đúng hướng. Đầu, sừng, chân vẽ tay một lần rồi giữ lại; bờm, râu, hàm, chân cử động thật.
   Đường bay là hình số tám nghiêng trong không gian quanh người: lao từ mắt bão xuống, lượn, và bay về trời khi kiếp dứt.
   Dùng: Rong.make(kiểu, cấu hình) → con rồng; .step(now, dt) mỗi khung; .draw(g, p, front) vẽ nửa sau hoặc nửa trước người.
=========================================================== */
const RONG_MAU = {
    hoa: { ink: '#2b0407', dark: '#6b0d12', base: '#c1271b', light: '#ff7b3c', edge: '#ffd077', belly: '#ffe3ad', bellyD: '#a9562a', mane: ['#fff3b0', '#ff9c2c', '#c3200e'], horn: ['#fff4d6', '#d39a4c', '#6b3516'], eye: '#fff48a', mouth: '#5a0610', glow: '#ff7626' },
    kim: { ink: '#2c1203', dark: '#7a3a08', base: '#d58a1c', light: '#ffcf5a', edge: '#fff3bd', belly: '#fff1cc', bellyD: '#b0702c', mane: ['#ffffff', '#ffd24a', '#d8480e'], horn: ['#ffffff', '#e8b768', '#7a4418'], eye: '#ff5a2a', mouth: '#5a1206', glow: '#ffa93a' },
    loi: { ink: '#080b26', dark: '#14235c', base: '#2c56bd', light: '#74b2ff', edge: '#dcf1ff', belly: '#e9efff', bellyD: '#6a7cc0', mane: ['#ffffff', '#a4d2ff', '#4460dc'], horn: ['#ffffff', '#c3cdee', '#525f9c'], eye: '#ffe96a', mouth: '#4a0c38', glow: '#86b6ff' }
};
const Rong = (() => {
    const TAU = Math.PI * 2, ROLLS = 20, SH = 88, SP = 176, OV = 40, art = new Map();
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, lerp = (a, b, k) => a + (b - a) * k;
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const low = () => typeof GameQuality !== 'undefined' && GameQuality.level() === 'thap';
    const sheet = (key, w, h, paint) => { let c = art.get(key); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), c); art.set(key, c); } return c; };

    /* ---------- da: một dải cho mỗi góc lăn; ngang là dọc thân (lặp mỗi hai bề rộng), dọc là nửa vòng thân nhìn thấy ---------- */
    function skin(kind, roll) {
        return sheet(`skin|${kind}|${roll}`, SP + OV, SH, (g, c) => {
            const M = RONG_MAU[kind], [ink, dark, base, light, edge, belly, bellyD] = [M.ink, M.dark, M.base, M.light, M.edge, M.belly, M.bellyD].map(rgb), im = g.createImageData(c.width, SH), d = im.data, psi = roll / ROLLS * TAU;
            const D = 0.125, R = 0.148, C = 0.2;
            for (let py = 0; py < SH; py++) {
                const y = (py + 0.5) / SH * 2 - 1, th = Math.asin(y), nz = Math.cos(th);
                let a = psi + th; a = Math.atan2(Math.sin(a), Math.cos(a));
                const b = Math.abs(a), up = Math.cos(a) * 0.5 + 0.5, cover = clamp((1 - Math.abs(y)) * SH * 0.5);
                for (let px = 0; px < c.width; px++) {
                    const u = px / SH; let col, lit = 0;
                    if (b > 2.12) {
                        /* Giáp bụng: từng tấm úp lên nhau */
                        const bend = u + (b - Math.PI) * (b - Math.PI) * 0.09, q = (bend / 0.25) % 1, side = smooth((b - 2.12) / 0.3);
                        col = belly.map((v, i) => lerp(bellyD[i], v, smooth(q * 1.5) * 0.85 * side + 0.15)); lit = q > 0.86 ? 0.25 : 0; if (q < 0.1 || b < 2.2) col = ink.map((v, i) => lerp(v, bellyD[i], b < 2.2 ? 0.2 : 0.45));
                    } else {
                        /* Vảy cá lợp: hàng phía đầu đè hàng phía đuôi */
                        const arc = b * 0.5; let hit = null, i0 = Math.floor((u - R) / D);
                        for (let i = i0; i <= i0 + 3 && !hit; i++) { const cu = i * D, shift = (i & 1) * C / 2, j = Math.round((arc - shift) / C), dy = arc - shift - j * C, du = u - cu, r = Math.hypot(du * 0.94, dy * 1.08); if (r < R) hit = [r / R, du / R, rnd(((i % 16) + 16) % 16 * 7 + j * 3)]; }
                        const [r, du, v] = hit || [1, 0, 0.5], tone = 0.12 + 0.55 * smooth(du * 0.5 + 0.55) + 0.18 * v;
                        col = base.map((n, i) => lerp(dark[i], n, tone * 1.5)); if (r > 0.6) col = col.map((n, i) => lerp(n, light[i], smooth((r - 0.6) / 0.24) * 0.62));
                        if (r > 0.83) col = col.map((n, i) => lerp(n, edge[i], 0.62 * smooth(up * 1.35)));
                        if (r > 0.94) col = ink.map((n, i) => lerp(n, dark[i], 0.35));
                        if (b < 0.2) col = col.map((n, i) => lerp(n, dark[i], 0.45));
                    }
                    /* Sáng từ trên lưng, tối dần về bụng, viền mực ở mép */
                    const glow = ((b > 2.12 ? 0.95 : 0.55) + 0.68 * up) * (0.36 + 0.78 * Math.pow(nz, 0.7)) + lit * 0.2, spec = Math.pow(Math.max(0, Math.cos(b - 0.75)), 16) * 0.3 * nz, rim = smooth((Math.abs(y) - 0.72) / 0.14) * smooth(up * 2 - 0.7) * 0.4, k = (py * c.width + px) * 4, line = smooth((Math.abs(y) - 0.9) / 0.05);
                    for (let i = 0; i < 3; i++) { let v = col[i] * glow; v = lerp(v, edge[i], spec); v = lerp(v, light[i], rim); d[k + i] = lerp(v, ink[i], line); }
                    d[k + 3] = 255 * cover;
                }
            }
            g.putImageData(im, 0, 0);
        });
    }
    /* Một lọn bờm hình ngọn lửa: gốc bên trái, ngọn cong bên phải */
    const lock = (kind, v) => sheet(`lock|${kind}|${v}`, 200, 84, g => {
        const M = RONG_MAU[kind], q = g.createLinearGradient(0, 0, 196, 0); q.addColorStop(0, M.mane[2]); q.addColorStop(0.45, M.mane[1]); q.addColorStop(1, M.mane[0]);
        const b = [6, 16, 26][v], d = `M6 42C40 ${20 - b * 0.3} 78 ${22 - b * 0.4} 112 ${42 - b * 0.2}C140 ${58 + b * 0.2} 166 ${56} 194 ${34 - b * 0.5}C178 ${66} 146 ${80} 108 ${72}C70 ${66} 36 68 6 50Z`;
        g.lineJoin = 'round'; g.fillStyle = q; g.strokeStyle = M.ink; g.lineWidth = 4.5; g.stroke(new Path2D(d)); g.fill(new Path2D(d));
        g.save(); g.clip(new Path2D(d)); g.globalAlpha = 0.5; g.strokeStyle = M.mane[2]; g.lineWidth = 4; g.stroke(new Path2D(`M8 52C44 44 78 46 108 60C136 70 160 66 186 46`)); g.globalAlpha = 0.75; g.strokeStyle = M.mane[0]; g.lineWidth = 3; g.stroke(new Path2D(`M20 42C50 30 84 32 114 50C140 64 166 58 190 40`)); g.restore();
    });

    /* ---------- đầu: nhìn nghiêng, mõm về bên phải. Gốc (0,0) ở giữa sọ, khớp hàm (12,30); vẽ to 2,4 lần ---------- */
    const HX = 170, HY = 200, HS = 2.4;
    const pen = (g, M) => (d, fill, w = 2.6, line = M.ink) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (w) { g.strokeStyle = line; g.lineWidth = w; g.stroke(p); } return p; };
    const grad = (g, x1, y1, x2, y2, ...c) => { const q = g.createLinearGradient(x1, y1, x2, y2); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
    const head = kind => sheet(`head|${kind}`, 350 * HS, 300 * HS, g => {
        const M = RONG_MAU[kind], P = pen(g, M); g.scale(HS, HS); g.translate(HX, HY); g.lineJoin = g.lineCap = 'round';
        const horn = (dx, dy, s, dim) => {
            g.save(); g.translate(dx, dy); g.scale(s, s); const q = grad(g, 0, 0, -110, -120, M.horn[2], M.horn[1], M.horn[0]);
            const d = 'M-2 -46C-18 -62 -30 -78 -34 -100C-38 -84 -34 -72 -30 -64C-46 -78 -66 -92 -96 -98C-112 -102 -124 -112 -132 -128C-132 -108 -122 -94 -108 -88C-122 -84 -134 -84 -148 -90C-134 -74 -112 -72 -92 -78C-70 -74 -50 -60 -38 -46C-30 -38 -22 -34 -14 -32Z';
            P(d, q, 4); g.save(); g.clip(new Path2D(d)); P('M-10 -40C-34 -62 -62 -82 -96 -90M-30 -62C-34 -76 -36 -88 -35 -98', null, 3, 'rgba(255,255,255,.55)'); for (let i = 0; i < 6; i++) P(`M${-22 - i * 9} ${-36 - i * 6}Q${-26 - i * 9} ${-46 - i * 7} ${-20 - i * 9} ${-56 - i * 7}`, null, 1.5, M.horn[2]); if (dim) { g.fillStyle = M.ink; g.globalAlpha = 0.42; g.fillRect(-160, -140, 170, 130); } g.restore(); g.restore();
        };
        horn(26, -4, 0.86, true);
        /* Sọ, mõm, má */
        P('M-12 48C-30 62 -50 70 -76 72C-62 62 -52 52 -46 42C-62 46 -80 46 -100 38C-82 34 -66 26 -56 16C-72 14 -86 6 -98 -6C-80 -4 -62 -8 -46 -16L0 0Z', grad(g, -10, 0, -100, 0, M.dark, M.base, M.light), 3.4); P('M-30 34C-44 42 -56 42 -72 40M-40 10C-54 12 -66 8 -78 2M-24 48C-36 56 -46 62 -58 65', null, 2, M.edge);
        const face = 'M-50 -22C-40 -50 -16 -66 14 -64C34 -63 48 -55 56 -43C66 -33 78 -31 91 -34C96 -52 120 -60 138 -50C154 -42 164 -22 158 -3C156 9 148 16 138 15C128 12 122 12 116 18C108 24 98 24 90 17C80 11 70 13 60 20C46 29 30 28 16 34C8 46 -6 52 -22 46C-42 38 -52 12 -50 -22Z';
        P(face, grad(g, 10, -62, 20, 60, M.light, M.base, M.dark), 4.4);
        g.save(); g.clip(new Path2D(face));
        /* Sống mũi sáng, vảy má, nếp mõm */
        P('M-50 -30C-20 -60 24 -60 48 -42C66 -30 82 -28 94 -34C104 -54 140 -56 156 -20C140 -40 116 -38 106 -20C84 -12 62 -18 44 -28C16 -42 -20 -40 -50 -30Z', M.light, 0); g.globalAlpha = 0.75; P('M-40 -40C-10 -58 26 -56 48 -42C64 -32 82 -29 98 -33', null, 5, M.edge); g.globalAlpha = 1;
        for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const x = -52 + i * 15 + (r & 1) * 7, y = -14 + r * 13; P(`M${x} ${y - 7}Q${x + 13} ${y - 6} ${x + 13} ${y + 1}Q${x + 13} ${y + 8} ${x} ${y + 8}`, null, 1.8, r < 2 ? M.edge : M.light); }
        P('M70 -14Q76 -4 72 6M82 -14Q88 -4 84 8M95 -12Q100 -2 97 10M107 -8Q111 1 109 10', null, 2.4, M.dark); P('M73 -15Q79 -5 75 5M85 -15Q91 -5 87 7M98 -13Q103 -3 100 9', null, 1.2, M.edge);
        P('M16 34C34 26 50 26 64 16C78 8 92 14 100 20C112 22 118 10 132 12L160 10L150 -2C134 4 118 0 108 8C96 12 84 2 66 8C48 18 30 18 12 26Z', M.dark, 0);
        P('M14 32C34 24 48 25 62 17C78 9 90 14 98 20C112 24 118 10 134 13C146 15 154 8 156 0', null, 2.6, M.edge); g.restore();
        /* Lỗ mũi */
        P('M120 -28C130 -38 148 -30 148 -15C142 -9 130 -10 124 -17Z', M.dark, 2.6); P('M128 -23C134 -28 143 -24 143 -16C138 -13 131 -15 128 -23Z', M.ink, 0); P('M117 -26C122 -42 146 -42 153 -20', null, 2.6, M.edge);
        /* Răng trên: nanh lớn phía trước */
        g.shadowColor = M.ink; for (const [x, y, w, h] of [[134, 13, 9, 25], [118, 14, 6, 12], [104, 21, 7, 15], [92, 16, 6, 11], [80, 12, 6, 11], [68, 15, 6, 11], [54, 22, 5, 9], [42, 26, 5, 8]]) P(`M${x - w / 2} ${y - 2}Q${x - w * 0.1} ${y + h * 0.6} ${x - w * 0.55} ${y + h}Q${x + w * 0.6} ${y + h * 0.5} ${x + w / 2} ${y - 2}Z`, grad(g, 0, y, 0, y + h, '#e8d3a8', '#ffffff'), 1.7);
        /* Hốc mắt, mắt sáng, mày lửa */
        P('M10 -20C20 -34 44 -34 58 -20C46 -8 24 -6 10 -20Z', M.ink, 0); const e = g.createRadialGradient(36, -21, 1, 36, -21, 15); e.addColorStop(0, '#ffffff'); e.addColorStop(0.45, M.eye); e.addColorStop(1, '#c84a10'); P('M17 -20C26 -29 42 -29 52 -20C42 -12 26 -11 17 -20Z', e, 1.6); P('M36 -28Q41 -20 37 -12Q32 -20 36 -28Z', '#12030a', 0);
        P('M0 -24C14 -44 44 -46 74 -14C64 -19 56 -19 50 -17C34 -30 16 -32 0 -24Z', grad(g, 0, -44, 60, -16, M.base, M.light), 2.6);
        P('M68 -20C54 -46 30 -56 4 -56C-10 -56 -24 -64 -32 -78C-32 -60 -24 -50 -12 -46C-26 -46 -38 -50 -48 -60C-42 -40 -24 -32 -2 -35C10 -37 20 -40 30 -40C46 -38 58 -30 68 -20Z', grad(g, 66, 0, -40, 0, M.mane[2], M.mane[1], M.mane[0]), 2.8);
        /* Tai */
        P('M-34 -22C-52 -40 -76 -46 -100 -40C-86 -30 -82 -22 -70 -14C-58 -6 -44 -8 -34 -22Z', grad(g, -34, 0, -100, 0, M.base, M.light), 3); P('M-42 -22C-56 -34 -72 -38 -86 -36C-74 -28 -68 -18 -56 -15Z', M.mane[2], 0);
        horn(-10, -4, 1.02, false);
    });
    const jaw = kind => sheet(`jaw|${kind}`, 350 * HS, 300 * HS, g => {
        const M = RONG_MAU[kind], P = pen(g, M); g.scale(HS, HS); g.translate(HX, HY); g.lineJoin = g.lineCap = 'round';
        /* Lòng miệng và lưỡi nằm sau hàm răng */
        P('M-6 20C30 14 80 10 122 22L118 40C90 52 40 56 6 50Z', M.mouth, 0); P('M20 44C48 28 76 34 96 34C112 34 120 26 132 20C130 34 122 44 104 46C78 50 50 52 26 54Z', grad(g, 20, 0, 130, 0, '#7a1030', '#ff6a78'), 2.2);
        for (const [x, y, w, h] of [[118, 44, 8, 22], [104, 47, 6, 11], [92, 49, 6, 10], [80, 50, 6, 10], [68, 51, 5, 9], [56, 51, 5, 8]]) P(`M${x - w / 2} ${y + 2}Q${x} ${y - h * 0.5} ${x - w * 0.3} ${y - h}Q${x + w * 0.7} ${y - h * 0.4} ${x + w / 2} ${y + 2}Z`, '#fff6e0', 1.7);
        const d = 'M-28 34C-8 40 6 46 26 49C54 54 84 53 104 45C114 40 124 38 130 44C134 54 126 66 110 70C80 80 40 80 8 70C-14 64 -28 52 -28 34Z';
        P(d, grad(g, 0, 40, 0, 80, M.base, M.dark), 4); g.save(); g.clip(new Path2D(d)); P('M-20 40C10 52 60 60 104 50C116 46 124 42 130 46', null, 5, M.light); P('M-10 66C30 84 80 82 124 62L120 90L-10 90Z', M.belly, 0); for (let i = 0; i < 8; i++) P(`M${6 + i * 14} 68Q${10 + i * 14} 76 ${8 + i * 14} 86`, null, 2, M.bellyD); g.restore();
    });
    /* ---------- chân: đùi rồi cẳng có bàn vuốt ---------- */
    const thigh = kind => sheet(`thigh|${kind}`, 220, 160, g => {
        const M = RONG_MAU[kind], P = pen(g, M); g.scale(2, 2); g.translate(26, 34); g.lineJoin = g.lineCap = 'round';
        const d = 'M-14 -18C4 -26 28 -18 46 -8C60 -2 68 4 70 12C62 20 48 18 36 18C16 22 -8 20 -18 8Z'; P(d, grad(g, 0, -20, 0, 22, M.light, M.base, M.dark), 3.2); g.save(); g.clip(new Path2D(d)); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const x = -16 + i * 12 + (r & 1) * 6, y = -14 + r * 10; P(`M${x} ${y - 6}Q${x + 10} ${y - 5} ${x + 10} ${y + 1}Q${x + 10} ${y + 6} ${x} ${y + 6}`, null, 1.5, r < 2 ? M.edge : M.light); } g.restore();
    });
    const claw = kind => sheet(`claw|${kind}`, 260, 200, g => {
        const M = RONG_MAU[kind], P = pen(g, M); g.scale(2, 2); g.translate(20, 40); g.lineJoin = g.lineCap = 'round';
        const nail = d => P(d, grad(g, 60, 0, 104, 0, M.horn[1], M.horn[0]), 2);
        /* Ngón cái phía sau */
        P('M48 6C40 14 34 18 32 26C38 30 46 26 54 16Z', M.base, 2.6); nail('M34 22C26 26 24 36 30 44C32 36 38 32 42 27Z');
        for (const [dx, dy, r] of [[2, -8, -0.42], [6, 0, 0], [2, 8, 0.42]]) { g.save(); g.translate(50 + dx, dy); g.rotate(r); P('M-6 -7C6 -12 18 -11 28 -5C32 0 30 5 24 6C14 6 4 8 -6 8Z', grad(g, 0, -10, 0, 8, M.light, M.base), 2.6); P('M4 -8Q7 -1 4 6M12 -9Q15 -2 12 5', null, 1.4, M.dark); nail('M23 -6C36 -9 46 0 47 15C41 6 33 5 25 5Z'); g.restore(); }
        const d = 'M-12 -10C6 -14 28 -13 50 -12C62 -10 64 8 54 13C34 14 8 14 -10 12Z'; P(d, grad(g, 0, -14, 0, 14, M.light, M.base, M.dark), 3); g.save(); g.clip(new Path2D(d)); for (let i = 0; i < 6; i++) P(`M${-6 + i * 10} -12Q${2 + i * 10} -2 ${-6 + i * 10} 6`, null, 1.7, M.edge); P('M-12 11C8 8 34 8 56 9L56 18L-12 18Z', M.belly, 0); g.restore();
    });
    const puff = c => sheet(`puff|${c}`, 96, 96, g => { const [r, q, b] = rgb(c), d = g.createRadialGradient(48, 48, 0, 48, 48, 48); d.addColorStop(0, `rgba(${r},${q},${b},.9)`); d.addColorStop(0.4, `rgba(${r},${q},${b},.35)`); d.addColorStop(1, `rgba(${r},${q},${b},0)`); g.fillStyle = d; g.fillRect(0, 0, 96, 96); });

    /* Lọn bờm quanh đầu: [x, y, góc, dài, lớp] (góc 180° là thẳng ra sau) */
    const MANE = [[-30, -40, 206, 92, 0], [-44, -26, 194, 112, 0], [-50, -6, 182, 122, 0], [-48, 14, 170, 116, 0], [-40, 34, 157, 104, 0], [-24, 50, 143, 86, 0], [-6, 56, 128, 66, 0], [-34, -16, 188, 84, 1], [-36, 6, 174, 88, 1], [-28, 28, 158, 78, 1], [-10, 44, 140, 58, 1]];
    const BEARD = [[84, 74, 118, 44], [68, 78, 128, 56], [50, 78, 138, 62], [30, 74, 146, 60]];

    function make(kind, cfg = {}) {
        const O = { size: 1, len: 820, speed: 0.92, phase: 0, reach: 1, ...cfg }, M = RONG_MAU[kind], me = { kind, gone: false };
        let s = O.start ?? -3.4, T = 0, leave = null, roar = 0, roarAt = -9, face = 1, pts = [], breath = [];
        /* Đường bay: số tám nghiêng quanh người. s < 0: còn xoáy từ mắt bão xuống. y tính lên trời, z về phía người xem */
        const track = q => {
            const a = q + O.phase, R = O.reach * (246 + 24 * Math.sin(q * 0.43)), in_ = Math.max(0, -q), out = leave === null ? 0 : Math.max(0, q - leave), far = 1 / (1 + 0.22 * in_ + 0.12 * out);
            return [R * far * Math.sin(a), (0.45 + 0.55 * O.size) * (168 + 46 * Math.sin(2 * a) + 60 * Math.cos(a) + 14 * Math.sin(q * 0.61)) + 74 * in_ + 26 * Math.pow(in_, 1.6) + 70 * Math.pow(out, 1.8), R * 0.66 * far * Math.cos(a)];
        };
        me.roar = () => { if (T - roarAt > 1.6) roarAt = T; };
        Object.defineProperty(me, 'head', { get: () => pts[0] });
        me.leave = () => { if (leave === null) leave = s; };
        me.step = dt => {
            dt = Math.min(0.05, dt); T += dt; s += dt * O.speed * (1 + 0.3 * Math.sin(T * 0.9) + (leave !== null ? 0.9 : 0) + 0.7 * smooth(-s / 2));
            const r = T - roarAt; roar = r < 0.25 ? smooth(r / 0.25) : r < 1 ? 1 : 1 - smooth((r - 1) / 0.4);
            if (leave !== null && s - leave > 6.5) me.gone = true;
            /* Lấy mẫu dày rồi chia đều theo độ dài thật, để thân không co giãn */
            const L = O.len * O.size, n = Math.round(L / (low() ? 13 : 9.5)), raw = [], ds = 0.05; let q = s, prev = track(q), run = 0, want = 0; pts = [];
            for (let i = 0; i < 400 && pts.length <= n; i++) { const next = track(q - ds), step = Math.hypot(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]); while (run + step >= want && pts.length <= n) { const k = (want - run) / step; pts.push(prev.map((v, j) => lerp(v, next[j], k))); want += L / n; } run += step; prev = next; q -= ds; }
            /* Sóng thân: truyền từ cổ về đuôi, biên độ lớn dần; đây là thứ làm rồng "bơi" chứ không trượt trên ray */
            const N = pts.length - 1, base = pts.map(v => v.slice());
            pts = base.map((v, i) => { const u = i / N, A = O.size * 27 * smooth(u * 2.6) * (0.75 + 0.5 * u), w = u * 15.5 - T * 3.3, a = base[Math.max(0, i - 1)], b = base[Math.min(N, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) + 14; return [v[0] - dy / l * A * Math.sin(w), v[1] + dx / l * A * Math.sin(w), v[2] + A * 0.9 * Math.cos(w)]; });
            for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], v = pts[i], t = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], l = Math.hypot(...t) || 1; v.t = t.map(x => x / l); }
            let P = null;
            for (let i = 0; i <= N; i++) {
                const v = pts[i], [tx, ty, tz] = v.t, u = i / N, dep = 1 + v[2] / 900;
                /* Lưng hướng lên; góc lăn = hướng nhìn so với lưng, tính quanh trục thân. Người xem cao hơn chừng 24° */
                /* Đoạn thân dựng đứng không có 'trên' rõ ràng: giữ theo lát trước để vảy không nhảy mảng */
                const c0 = P ? P[0] * tx + P[1] * ty + P[2] * tz : 0, by = [-ty * tx, 1 - ty * ty, -ty * tz].map((x, j) => x * 0.2 + (P ? (P[j] - c0 * [tx, ty, tz][j]) * 0.8 : 0)), bl = Math.hypot(...by) || 1, B = P = by.map(x => x / bl), S = [ty * B[2] - tz * B[1], tz * B[0] - tx * B[2], tx * B[1] - ty * B[0]], ce = 0.914, se = 0.407;
                v.psi = Math.atan2(S[1] * se + S[2] * ce, B[1] * se + B[2] * ce);
                v.X = v[0]; v.Y = -v[1] + v[2] * 0.36; v.w = O.size * dep * 43 * (u < 0.13 ? 0.7 + 0.3 * smooth(u / 0.13) : Math.pow(1 - (u - 0.13) / 0.87, 0.62) * 0.97 + 0.03);
            }
            for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)]; pts[i].ang = Math.atan2(a.Y - b.Y, a.X - b.X); pts[i].u = i / N; }
            let run2 = 0; for (let i = 0; i <= N; i++) { pts[i].s = run2; if (i < N) run2 += (L / N) / Math.max(3, pts[i].w); }
            const yaw = pts[2] ? pts[2].t[0] : 1; face += (clamp(yaw * 2.4, -1, 1) - face) * Math.min(1, dt * 9);
        };

        const locks = (g, x, y, ang, len, v, wid = 0.42) => { const c = lock(kind, v % 3); g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(c, -len * 0.05, -len * wid / 2, len, len * wid); g.restore(); };
        function fin(g, v, i) {
            /* Bờm lưng: đứng ở mép khi nhìn nghiêng, nằm giữa thân khi nhìn từ trên */
            const off = -Math.sin(v.psi) * v.w * 0.46, up = Math.cos(v.psi), side = Math.sin(v.psi) > 0 ? -1 : 1, h = v.w * (1.22 - 0.2 * v.u) * (0.84 + 0.26 * (i % 2));
            g.save(); g.translate(v.X, v.Y); g.rotate(v.ang); g.translate(0, off); g.rotate(Math.PI - side * (0.62 * Math.abs(Math.sin(v.psi)) + 0.13 * Math.sin(T * 5 - v.u * 26))); g.scale(1, side); g.globalAlpha *= clamp(0.55 + up); g.drawImage(lock(kind, i % 3), -h * 0.12, -h * 0.26, h * 1.36, h * 0.66); g.restore();
        }
        function leg(g, v, k, near) {
            /* Bốn chân: hai trước hai sau; chèo so le, bàn vuốt trễ nhịp nên trông như đang bấu vào mây */
            const f = Math.cos(v.ang) >= 0 ? 1 : -1, z = v.w / 43 * 0.74, ph = T * 2.5 + k * 1.9 + (near ? 0 : 2.4);
            g.save(); g.translate(v.X, v.Y); g.rotate(f > 0 ? v.ang : v.ang - Math.PI); g.scale(f * z, z); g.translate(near ? 0 : 12, near ? 12 : 8); if (!near) g.filter = 'none';
            const a = (k % 2 ? 1.95 : 0.95) + 0.3 * Math.sin(ph); g.rotate(a); g.scale(0.92, 0.92);
            const T1 = thigh(kind), C1 = claw(kind); 
            g.save(); g.translate(58, 6); g.rotate((k % 2 ? -1.25 : -0.95) + 0.34 * Math.sin(ph - 0.9)); locks(g, 0, 8, Math.PI - 0.35 + 0.16 * Math.sin(ph * 1.7), 52, k, 0.5); locks(g, 2, 2, Math.PI + 0.12 + 0.16 * Math.sin(ph * 1.7 + 1), 60, k + 1, 0.46); g.drawImage(C1, -20, -40, 130, 100); g.restore();
            g.drawImage(T1, -26, -34, 110, 80); g.restore();
        }
        function skull(g) {
            const a = pts[0], b = pts[Math.min(5, pts.length - 1)], dx = a.X - b.X, dy = a.Y - b.Y, f = face < 0 ? -1 : 1, z = a.w / 30 * 0.6, turn = clamp(0.5 + 0.5 * Math.abs(face), 0.62, 1), pitch = clamp(Math.atan2(dy, Math.abs(dx) + 22), -0.75, 0.75) * 0.8 + 0.07 * Math.sin(T * 2.1) - roar * 0.16;
            const mx = HX, my = HY, open = 0.1 + 0.05 * Math.sin(T * 2.7) + roar * 0.42;
            g.save(); g.translate(a.X, a.Y); g.scale(f, 1); g.rotate(pitch); g.scale(z * turn, z); g.translate(22, 4);
            const sway = i => 0.13 * Math.sin(T * 4.2 - i * 0.8) + 0.06 * Math.sin(T * 7 + i) + roar * 0.07 * Math.sin(T * 38 + i);
            MANE.forEach(([x, y, d, l, top], i) => { if (!top) locks(g, x, y, d * Math.PI / 180 + sway(i), l * 1.12, i, 0.4); });
            /* Râu xa */
            const whisker = (x, y, l, k, dim) => { g.beginPath(); g.moveTo(x, y); const A = Math.sin(T * 2.6 + k), B = Math.sin(T * 2.6 + k - 1.1), C = Math.sin(T * 2.6 + k - 2.2); g.bezierCurveTo(x + 34, y - 26 + A * 10, x + 6, y - 64 * dim + B * 16, x - l * 0.45, y - 34 * dim + B * 20); g.bezierCurveTo(x - l * 0.7, y - 14 * dim + C * 22, x - l * 0.85, y + 16 * dim + C * 26, x - l, y - 6 + C * 34); };
            const line = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); };
            whisker(142, -4, 200, 2, 0.8); line(6.5, M.ink); line(3.4, M.mane[1]);
            g.save(); g.translate(8, 32); g.rotate(open); g.translate(-8, -32); BEARD.forEach(([x, y, d, l], i) => locks(g, x, y, d * Math.PI / 180 + sway(i + 4) * 1.3, l, i, 0.4)); g.drawImage(jaw(kind), -mx, -my, 350, 300); g.restore();
            g.drawImage(head(kind), -mx, -my, 350, 300);
            MANE.forEach(([x, y, d, l, top], i) => { if (top) locks(g, x, y, d * Math.PI / 180 + sway(i), l, i, 0.42); });
            whisker(148, 4, 250, 0, 1.15); line(7.5, M.ink); line(4.4, M.mane[1]); line(1.6, M.mane[0]);
            /* Mắt rực */
            g.globalCompositeOperation = 'lighter'; const e = 34 + 46 * roar; g.globalAlpha *= 0.55 + 0.45 * roar; g.drawImage(puff(M.eye), 36 - e / 2, -20 - e / 2, e, e);
            g.restore();
        }
        /* p: chỗ người đứng. ceil: độ cao đáy mây, thân lên quá đó thì mờ vào mây */
        me.draw = (g, p, front, alpha = 1, ceil = 372) => {
            const N = pts.length - 1; if (N < 8 || alpha < 0.02) return;
            const fade = v => alpha * clamp((ceil + 60 - v[1]) / 90), quick = low();
            g.save(); g.translate(p.x, p.y); g.imageSmoothingEnabled = true; g.lineJoin = 'round';
            /* Hào quang mềm sau thân */
            g.globalCompositeOperation = 'lighter'; for (let i = 0; i <= N; i += quick ? 12 : 5) { const v = pts[i]; if (v[2] > 0 !== front) continue; const r = v.w * 2.5; g.globalAlpha = 0.13 * fade(v); g.drawImage(puff(M.glow), v.X - r, v.Y - r, r * 2, r * 2); }
            g.globalCompositeOperation = 'source-over';
            const at = [Math.round(N * 0.26), Math.round(N * 0.3), Math.round(N * 0.6), Math.round(N * 0.645)], order = []; for (let i = N; i >= 0; i--) if (pts[i < 9 ? 0 : i][2] > 0 === front) order.push(i); const deep = i => i < 9 ? pts[0][2] + 22 : pts[i][2]; order.sort((a, b) => deep(a) - deep(b) || b - a);
            const step = quick ? 4 : 2, L = O.len * O.size / N;
            for (const i of order) {
                const v = pts[i], a = fade(v); if (a < 0.02) continue; g.globalAlpha = a; if (!i) { skull(g); continue; }
                const k = at.indexOf(i), edge = Math.cos(v.psi) < 0.35;
                if (k >= 0 && k % 2) leg(g, v, k, false);
                if (i > 2 && i % step === 0 && i < N - 3 && edge) fin(g, v, i / step);
                if (i === N - 1) for (let j = -2; j <= 2; j++) locks(g, v.X, v.Y, v.ang + Math.PI + j * 0.27 + 0.2 * Math.sin(T * 4 + j), O.size * (92 - Math.abs(j) * 14), j + 2, 0.4);
                const roll = ((Math.round(v.psi / TAU * ROLLS) % ROLLS) + ROLLS) % ROLLS, wide = Math.min(OV + 20, L / v.w * SH * 1.7), sx = (v.s % 2) * SH;
                g.save(); g.translate(v.X, v.Y); g.rotate(v.ang + Math.PI); g.scale(1, -1); g.drawImage(skin(kind, roll), Math.min(sx, SP + OV - wide), 0, wide, SH, -L * 0.85, -v.w / 2, L * 1.7, v.w); g.restore();
                if (i > 2 && i % step === 0 && i < N - 3 && !edge) fin(g, v, i / step);
                if (k >= 0 && !(k % 2)) leg(g, v, k, true);
            }
            /* Chớp chạy dọc thân (lôi long) hoặc tàn lửa bong ra (hoả long) */
            g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
            if (kind === 'loi') for (let j = 0; j < (quick ? 1 : 1 + 5 * roar); j++) { const f = Math.floor(T * 11 + j * 0.37), i0 = Math.floor(rnd(f + j * 31) * (N - 22)) + 4, m = 9 + Math.floor(rnd(f * 3 + j) * 10); if (pts[i0][2] > 0 !== front) continue; g.beginPath(); for (let i = 0; i <= m; i++) { const v = pts[Math.min(N, i0 + i)], o = (rnd(f * 7 + i * 3 + j) - 0.5) * v.w * 0.95; g[i ? 'lineTo' : 'moveTo'](v.X - Math.sin(v.ang) * o, v.Y + Math.cos(v.ang) * o); } const a = fade(pts[i0]); g.globalAlpha = a * 0.35; g.strokeStyle = M.glow; g.lineWidth = 6; g.stroke(); g.globalAlpha = a * 0.95; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.stroke(); }
            else for (let j = 0; j < (quick ? 8 : 34); j++) { const c = 0.8 + rnd(j) * 0.9, q = (T / c + rnd(j * 3)) % 1, v = pts[Math.floor(rnd(j * 7 + Math.floor(T / c + rnd(j * 3))) * N)]; if (v[2] > 0 !== front) continue; const r = (5 + 9 * rnd(j * 5)) * O.size * (1 - q); g.globalAlpha = fade(v) * (1 - q); g.drawImage(puff(j % 3 ? M.mane[1] : M.mane[0]), v.X + Math.sin(q * 6 + j) * 9 - r, v.Y - q * 52 - r, r * 2, r * 2); }
            g.restore();
        };
        me.step(0.016);
        return me;
    }
    /* Vẽ sẵn mỗi khung một mảnh trước khi rồng ra, khỏi khựng lúc nó lao xuống. Xong hết thì trả về true */
    const parts = kind => [...Array.from({ length: ROLLS }, (_, i) => [`skin|${kind}|${i}`, () => skin(kind, i)]), [`head|${kind}`, () => head(kind)], [`jaw|${kind}`, () => jaw(kind)], [`thigh|${kind}`, () => { thigh(kind); claw(kind); }], [`lock|${kind}|2`, () => { lock(kind, 0); lock(kind, 1); lock(kind, 2); }]];
    const warm = kind => { const p = parts(kind).find(([k]) => !art.has(k)); if (p) p[1](); return !p; };
    return { make, warm, art: { head, jaw, thigh, claw, lock, skin } };
})();
if (typeof window !== 'undefined') window.Rong = Rong;
