/* ===========================================================
   LINH KHÍ — tranh binh khí, trận pháp và vệt sáng dùng chung cho mọi chiêu (tuyệt kỹ R, phi kiếm, kiếm ý).
   Vẽ một lần vào canvas rồi dán lại, nên trong trận chỉ còn là dán ảnh. Mọi món nằm ngang, mũi quay về bên phải.
   Lối vẽ: thân mảnh, chuyển sắc theo khối, viền là chính màu hệ sẫm lại, quanh thân có quầng sáng. Không viền mực dày.
=========================================================== */
const LinhKhi = (() => {
    const TAU = Math.PI * 2, W = 460, H = 256, TIP = 420;
    const HE = {
        'Kim': { hot: '#ffffff', body: '#ffe6a6', deep: '#a8752c', ink: '#5a3a14', glow: '#ffd36b' },
        'Mộc': { hot: '#f2fff4', body: '#8af2b4', deep: '#1f8a62', ink: '#0c4a38', glow: '#4ff0a4' },
        'Thủy': { hot: '#f4fcff', body: '#98dcff', deep: '#2f6fc4', ink: '#143a74', glow: '#58bcff' },
        'Hỏa': { hot: '#fff6d6', body: '#ffb566', deep: '#d0481f', ink: '#6e1c10', glow: '#ff8236' },
        'Thổ': { hot: '#fff8e0', body: '#ecc988', deep: '#94602c', ink: '#4c2d12', glow: '#f0b457' }
    };
    const GOLD = ['#fff2c0', '#e6b04a', '#8a5518'];
    /* Kiếm hệ Kim: lưỡi bạc, quầng vàng */
    const BAC = { hot: '#ffffff', body: '#e4eefa', deep: '#7f97b8', ink: '#34455f', glow: '#ffe28c' };
    const he = el => HE[el] || HE.Kim;
    const store = new Map();
    function make(key, w, h, paint) {
        let c = store.get(key);
        if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); if (store.size > 160) store.clear(); store.set(key, c); }
        return c;
    }
    const lin = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => q.addColorStop(i / (stops.length - 1), s)); return q; };
    const rad = (g, x, y, r, ...stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach((s, i) => q.addColorStop(i / (stops.length - 1), s)); return q; };
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
    const shape = (g, fill, ink, w = 2) => { g.fillStyle = fill; g.fill(); if (ink) { g.strokeStyle = ink; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } };
    const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };

    /* Mỗi món vẽ trong khung 0..420 theo chiều dài, trục giữa y = 0 */
    const MON = {
        kiem(g, C) {
            /* Lưỡi: hai mặt vát, sống giữa, mũi thon */
            const top = [[112, 0], [112, -10], [366, -8.5], [398, -5], [420, 0]], low = top.map(([x, y]) => [x, -y]);
            poly(g, [...top, ...low.slice().reverse()]); shape(g, C.body, C.ink, 2.4);
            poly(g, top); g.fillStyle = lin(g, 0, -10, 0, 0, '#ffffff', C.hot, C.body); g.fill();
            poly(g, low); g.fillStyle = lin(g, 0, 0, 0, 10, C.body, C.deep); g.fill();
            g.fillStyle = lin(g, 112, 0, 400, 0, rgba(C.glow, 0.95), '#ffffff', rgba('#ffffff', 0.9)); g.fillRect(118, -1.3, 268, 2.6);
            for (let i = 0; i < 6; i++) { const x = 140 + i * 24; g.strokeStyle = rgba(C.glow, 0.95); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, -5); g.lineTo(x + 6, 0); g.lineTo(x, 5); g.stroke(); }
            /* Đốc kiếm hình mây */
            g.beginPath(); g.moveTo(118, 0); g.bezierCurveTo(120, -14, 110, -30, 92, -34); g.bezierCurveTo(98, -24, 90, -20, 86, -12); g.lineTo(84, 0); g.lineTo(86, 12); g.bezierCurveTo(90, 20, 98, 24, 92, 34); g.bezierCurveTo(110, 30, 120, 14, 118, 0); g.closePath();
            shape(g, lin(g, 0, -34, 0, 34, ...GOLD), '#5a3410', 2.2);
            disc(g, 101, 0, 6.4); shape(g, rad(g, 99, -2, 7, '#ffffff', C.glow, C.deep), '#5a3410', 1.6);
            /* Chuôi quấn dây, đốc tròn, tua ngắn */
            poly(g, [[86, -5.5], [26, -5], [26, 5], [86, 5.5]]); shape(g, lin(g, 0, -6, 0, 6, '#3f7f8c', '#1d4a58', '#0e2a34'), '#0a1c24', 2);
            g.strokeStyle = 'rgba(240,214,140,.85)'; g.lineWidth = 1.8; for (let x = 32; x < 84; x += 9) { g.beginPath(); g.moveTo(x, -5); g.lineTo(x + 5, 5); g.stroke(); }
            disc(g, 20, 0, 8.4); shape(g, rad(g, 17, -3, 9, ...GOLD), '#5a3410', 2);
            g.beginPath(); g.moveTo(13, 1); g.quadraticCurveTo(2, 4, 0, 18); g.lineTo(5, 17); g.lineTo(8, 22); g.quadraticCurveTo(12, 10, 17, 6); g.closePath(); shape(g, lin(g, 0, 0, 0, 22, '#e8503c', '#8f1d18'), '#4a0d0a', 1.2);
        },
        hoa(g, C) {
            const f = (k, x) => { g.beginPath(); g.moveTo(TIP - x, 0); g.bezierCurveTo(330 - x, -26 * k, 260, -74 * k, 170, -58 * k); g.bezierCurveTo(120, -50 * k, 96, -70 * k, 20 + x, -46 * k); g.bezierCurveTo(74, -26 * k, 34 + x, -10 * k, 54 + x, 4 * k); g.bezierCurveTo(16 + x, 14 * k, 46, 40 * k, 34 + x, 52 * k); g.bezierCurveTo(110, 60 * k, 240, 72 * k, TIP - x, 0); g.closePath(); };
            f(1, 0); g.fillStyle = lin(g, 0, 0, TIP, 0, rgba(C.deep, 0), rgba(C.deep, 0.8), C.deep, C.body); g.fill();
            f(0.72, 14); g.fillStyle = lin(g, 0, 0, TIP, 0, rgba(C.glow, 0), rgba(C.glow, 0.9), C.body, C.hot); g.fill();
            f(0.4, 40); g.fillStyle = lin(g, 40, 0, TIP, 0, rgba('#ffffff', 0), C.hot, '#ffffff'); g.fill();
        },
        loi(g, C) {
            const z = [[420, 4], [286, -30], [300, -6], [176, -46], [196, -14], [10, -34], [150, 14], [132, -4], [262, 36], [244, 8]];
            poly(g, z); shape(g, lin(g, 0, 0, TIP, 0, rgba(C.deep, 0.2), C.deep, C.body, C.hot), rgba(C.ink, 0.7), 2);
            g.save(); g.translate(66, 0); g.scale(0.8, 0.42); poly(g, z); g.fillStyle = lin(g, 0, 0, TIP, 0, rgba('#ffffff', 0), '#ffffff', '#ffffff'); g.fill(); g.restore();
        },
        bang(g, C) {
            poly(g, [[420, 0], [300, -30], [96, -22], [30, 0], [96, 22], [300, 30]]); shape(g, C.body, C.ink, 2.2);
            poly(g, [[420, 0], [300, -30], [96, -22], [30, 0], [280, -6]]); g.fillStyle = lin(g, 0, -30, 0, 0, '#ffffff', C.hot, C.body); g.fill();
            poly(g, [[420, 0], [300, 30], [96, 22], [30, 0], [280, 6]]); g.fillStyle = lin(g, 0, 0, 0, 30, C.body, C.deep); g.fill();
            poly(g, [[420, 0], [280, -6], [30, 0], [280, 6]]); g.fillStyle = rgba('#ffffff', 0.75); g.fill();
            for (const [x, y, a, s] of [[110, -24, -0.6, 1], [92, 26, 0.6, 0.9], [176, -28, -0.42, 0.7], [160, 30, 0.42, 0.75]]) { g.save(); g.translate(x, y); g.rotate(Math.PI + a); g.scale(s, s); poly(g, [[58, 0], [10, -9], [-8, 0], [10, 9]]); shape(g, lin(g, 0, -9, 0, 9, '#ffffff', C.body, C.deep), C.ink, 1.8); g.restore(); }
        },
        moc(g, C) {
            g.beginPath(); g.moveTo(20, 0); g.bezierCurveTo(120, -74, 290, -62, 420, 0); g.bezierCurveTo(290, 62, 120, 74, 20, 0); g.closePath(); shape(g, lin(g, 0, -56, 0, 56, C.hot, C.body, C.deep), C.ink, 2.2);
            g.strokeStyle = rgba(C.hot, 0.95); g.lineWidth = 4; g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(200, -6, 408, 0); g.stroke();
            g.lineWidth = 2; for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const x = 80 + i * 48; g.beginPath(); g.moveTo(x, -2); g.quadraticCurveTo(x + 26, k * 14, x + 50, k * (38 - Math.abs(i - 2) * 6)); g.stroke(); }
        },
        tho(g, C) {
            const o = [[420, 6], [330, -40], [220, -58], [96, -50], [20, -10], [40, 38], [150, 60], [280, 52], [360, 34]];
            poly(g, o); shape(g, C.body, C.ink, 2.6);
            poly(g, [[420, 6], [330, -40], [220, -58], [96, -50], [170, -20], [310, -10]]); g.fillStyle = lin(g, 0, -58, 0, -8, '#ffffff', C.hot, C.body); g.fill();
            poly(g, [[420, 6], [310, -10], [250, 20], [280, 52], [360, 34]]); g.fillStyle = C.deep; g.fill();
            poly(g, [[170, -20], [310, -10], [250, 20], [280, 52], [150, 60], [120, 16]]); g.fillStyle = lin(g, 0, -20, 0, 60, C.body, C.deep); g.fill();
            g.strokeStyle = rgba(C.glow, 0.95); g.lineWidth = 3; g.beginPath(); g.moveTo(60, 4); g.lineTo(120, 16); g.lineTo(170, -20); g.lineTo(310, -10); g.lineTo(250, 20); g.lineTo(280, 48); g.stroke();
        },
        ma(g, C) {
            /* Liềm trăng máu */
            g.beginPath(); g.moveTo(420, 26); g.bezierCurveTo(370, -66, 240, -92, 110, -52); g.bezierCurveTo(230, -54, 320, -26, 340, 26); g.bezierCurveTo(360, 8, 392, 6, 420, 26); g.closePath(); shape(g, lin(g, 100, -60, 420, 20, C.ink, C.deep, C.body, C.hot), C.ink, 2.2);
            g.strokeStyle = rgba('#ffffff', 0.9); g.lineWidth = 2.6; g.beginPath(); g.moveTo(412, 18); g.bezierCurveTo(366, -58, 250, -82, 126, -54); g.stroke();
            g.save(); g.translate(150, -40); g.rotate(0.24); poly(g, [[20, -6], [-150, -5], [-150, 5], [20, 6]]); shape(g, lin(g, 0, -6, 0, 6, '#6a4a5a', '#2e1a26'), '#160a12', 2); disc(g, 8, 0, 10); shape(g, rad(g, 5, -3, 11, ...GOLD), '#5a3410', 2); g.restore();
        },
        phat(g, C) {
            const petal = (len, w, col) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -w, len * 0.72, -w * 0.9, len, 0); g.bezierCurveTo(len * 0.72, w * 0.9, len * 0.3, w, 0, 0); g.closePath(); shape(g, col, rgba(C.ink, 0.8), 2); };
            g.translate(30, 0);
            for (const a of [-0.3, 0.3]) { g.save(); g.rotate(a); petal(290, 38, lin(g, 0, 0, 300, 0, C.deep, C.body, C.hot)); g.restore(); }
            petal(390, 42, lin(g, 0, 0, 390, 0, C.deep, C.body, '#ffffff'));
            g.strokeStyle = rgba('#ffffff', 0.85); g.lineWidth = 2.4; g.beginPath(); g.moveTo(40, 0); g.lineTo(360, 0); g.stroke();
            disc(g, 8, 0, 24); shape(g, rad(g, 2, -8, 26, ...GOLD), '#5a3410', 2.2);
        },
        long(g, C) {
            /* Vuốt rồng: ba móng cong, cổ tay phủ vảy */
            for (const [y, a, s] of [[-34, -0.16, 0.84], [34, 0.2, 0.84], [0, 0, 1]]) { g.save(); g.translate(96, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(110, -52, 240, -34, 322, 16); g.bezierCurveTo(230, -4, 130, 2, 0, 22); g.closePath(); shape(g, lin(g, 0, 0, 322, 0, C.deep, C.body, '#ffffff'), C.ink, 2.4); g.restore(); }
            disc(g, 84, 0, 44); shape(g, rad(g, 70, -16, 56, C.body, C.deep, C.ink), C.ink, 2.4);
            g.strokeStyle = rgba(C.glow, 0.9); g.lineWidth = 2.4; for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) { g.beginPath(); g.arc(56 + i * 24, j * 24 + (i % 2) * 12 - 4, 11, -0.4, Math.PI + 0.4); g.stroke(); }
        },
        /* ---------- binh khí của các vai nhập vai ---------- */
        bong(g) {
            poly(g, [[372, -8.5], [48, -8.5], [48, 8.5], [372, 8.5]]); shape(g, lin(g, 0, -9, 0, 9, '#8a7f8a', '#3a333e', '#141018'), '#0c090f', 2.2);
            g.fillStyle = 'rgba(255,226,150,.55)'; for (let x = 70; x < 356; x += 24) g.fillRect(x, -5, 10, 2.4);
            for (const [a, b] of [[0, 62], [358, 420]]) { poly(g, [[b, -11], [a, -11], [a, 11], [b, 11]]); shape(g, lin(g, 0, -11, 0, 11, '#fff6cf', '#f0bc4a', '#93590f'), '#5a3408', 2.4); g.fillStyle = 'rgba(120,70,10,.75)'; for (const q of [14, 30, 46]) g.fillRect(a + q, -11, 4, 22); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(a + 4, -8, 54, 2.4); }
        },
        riu(g, C) {
            poly(g, [[336, -8], [6, -9], [6, 9], [336, 8]]); shape(g, lin(g, 0, -9, 0, 9, '#c79a62', '#7a4f28', '#3a220e'), '#22130a', 2.4);
            g.beginPath(); g.moveTo(262, -10); g.bezierCurveTo(268, -52, 300, -84, 340, -92); g.bezierCurveTo(424, -46, 424, 46, 340, 92); g.bezierCurveTo(300, 84, 268, 52, 262, 10); g.closePath(); shape(g, lin(g, 262, 0, 410, 0, C.ink, C.deep, C.body, C.hot), C.ink, 2.6);
            g.beginPath(); g.moveTo(340, -92); g.bezierCurveTo(424, -46, 424, 46, 340, 92); g.bezierCurveTo(396, 42, 396, -42, 340, -92); g.closePath(); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill();
            disc(g, 300, 0, 17); shape(g, rad(g, 295, -6, 19, ...GOLD), '#5a3410', 2.2); for (const x of [40, 120, 200]) { g.fillStyle = GOLD[1]; g.fillRect(x, -10, 9, 20); }
        },
        ho_lo(g, C) {
            for (const [x, r] of [[110, 78], [250, 52]]) { disc(g, x, 0, r); shape(g, rad(g, x - r * 0.3, -r * 0.38, r * 1.25, C.hot, C.body, C.deep, C.ink), C.ink, 2.6); }
            poly(g, [[420, -20], [296, -15], [296, 15], [420, 20]]); shape(g, lin(g, 0, -20, 0, 20, ...GOLD), '#5a3410', 2.4);
            poly(g, [[204, -30], [184, -30], [184, 30], [204, 30]]); shape(g, lin(g, 0, -30, 0, 30, ...GOLD), '#5a3410', 2);
            g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(82, -34, 24, 13, -0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(236, -24, 14, 8, -0.5, 0, TAU); g.fill();
        },
        phat_tran(g, C) {
            for (let i = 0; i < 15; i++) { const a = (i - 7) * 0.062, len = 300 - Math.abs(i - 7) * 12; g.save(); g.translate(120, 0); g.rotate(a); g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(len * 0.6, -12, len, 0); g.quadraticCurveTo(len * 0.6, 12, 0, 5); g.closePath(); g.fillStyle = lin(g, 0, 0, len, 0, C.deep, i % 2 ? C.body : '#ffffff', '#ffffff'); g.fill(); g.restore(); }
            poly(g, [[118, -7], [4, -6], [4, 6], [118, 7]]); shape(g, lin(g, 0, -7, 0, 7, '#d8a262', '#86531f', '#40240c'), '#241206', 2.2); disc(g, 118, 0, 14); shape(g, rad(g, 113, -5, 15, ...GOLD), '#5a3410', 2);
        },
        roi(g, C) {
            for (let i = 0; i < 9; i++) { const x = 74 + i * 38, h = 15 - i * 1.1; poly(g, [[x + 38, -h + 1], [x, -h], [x, h], [x + 38, h - 1]]); shape(g, lin(g, 0, -h, 0, h, '#ffe9b8', '#c08a48', '#5e3816'), '#33200c', 2); g.fillStyle = i % 2 ? C.glow : GOLD[1]; g.fillRect(x, -h, 6, h * 2); }
            poly(g, [[74, -9], [6, -8], [6, 8], [74, 9]]); shape(g, lin(g, 0, -9, 0, 9, '#8a3a2a', '#4a1812'), '#240a07', 2);
        },
        thuong(g) {
            poly(g, [[262, -5.5], [2, -5.5], [2, 5.5], [262, 5.5]]); shape(g, lin(g, 0, -6, 0, 6, '#f08a6a', '#a8321f', '#4c120c'), '#2a0906', 2.2);
            g.beginPath(); g.moveTo(400, 0); g.bezierCurveTo(330, -58, 270, -66, 196, -46); g.bezierCurveTo(238, -34, 206, -18, 176, -14); g.lineTo(176, 14); g.bezierCurveTo(206, 18, 238, 34, 196, 46); g.bezierCurveTo(270, 66, 330, 58, 400, 0); g.closePath(); g.fillStyle = lin(g, 176, 0, 400, 0, 'rgba(208,60,24,.25)', '#ff7a2a', '#ffd873'); g.fill();
            poly(g, [[420, 0], [330, -17], [262, -6], [262, 6], [330, 17]]); shape(g, lin(g, 0, -17, 0, 17, '#ffffff', '#ffe6b0', '#d8893a'), '#6e2a10', 2.2); disc(g, 256, 0, 12); shape(g, rad(g, 252, -4, 13, ...GOLD), '#5a3410', 2);
        },
        dao3(g, C) {
            poly(g, [[250, -6], [2, -6], [2, 6], [250, 6]]); shape(g, lin(g, 0, -6, 0, 6, '#b9c4d8', '#5c6880', '#252c3c'), '#12161f', 2.2);
            poly(g, [[420, 0], [356, -14], [372, -46], [316, -40], [250, -22], [250, 22], [316, 40], [372, 46], [356, 14]]); shape(g, lin(g, 0, -46, 0, 46, '#ffffff', C.body, C.deep), C.ink, 2.4);
            g.strokeStyle = rgba('#ffffff', 0.95); g.lineWidth = 2.6; g.beginPath(); g.moveTo(262, 0); g.lineTo(410, 0); g.stroke(); poly(g, [[256, -28], [238, -22], [238, 22], [256, 28]]); shape(g, lin(g, 0, -28, 0, 28, ...GOLD), '#5a3410', 2.2);
        }
    };

    /* cỡ: 'to' cho món khổng lồ, 'vua' cho một món đứng riêng, 'nho' cho cả trận */
    const CO = { to: 1, vua: 0.5, nho: 0.26 };
    function mon(set, el, size = 'nho') {
        const k = CO[size] || CO.nho, id = MON[set] ? set : 'kiem', C = id === 'kiem' && he(el) === HE.Kim ? BAC : he(el);
        return make(`m|${id}|${el}|${size}`, Math.ceil(W * k), Math.ceil(H * k), g => {
            const raw = document.createElement('canvas'); raw.width = Math.ceil(W * k); raw.height = Math.ceil(H * k);
            const q = raw.getContext('2d'); q.scale(k, k); q.translate(20, H / 2); q.save(); MON[id](q, C); q.restore();
            /* Quầng sáng: bóng màu hệ quanh hình, rồi hình thật đè lên */
            g.save(); g.shadowColor = C.glow; g.shadowBlur = 26 * k; g.drawImage(raw, 0, 0); g.shadowBlur = 11 * k; g.drawImage(raw, 0, 0); g.restore(); g.drawImage(raw, 0, 0);
        });
    }
    /* Vẽ một món dài len, mũi ở đúng (x, y) */
    function ve(g, set, el, x, y, ang, len, alpha = 1, wide = 1) {
        if (len < 2 || alpha <= 0.01) return;
        const c = mon(set, el, len > 210 ? 'to' : len > 96 ? 'vua' : 'nho'), k = len / TIP, w = W * k, h = H * k * wide * (set === 'kiem' && len < 150 ? 1.55 : 1), was = g.globalAlpha;
        g.save(); g.globalAlpha = was * alpha; g.translate(x, y); g.rotate(ang); g.drawImage(c, -(TIP + 20) * k, -h / 2, w, h); g.restore();
    }

    /* Vệt sáng kéo sau, đầu sáng ở bên phải */
    const vet = el => make(`v|${el}`, 256, 32, g => {
        const C = he(el);
        for (const [h, a, c] of [[15, 0.45, C.glow], [7, 0.8, C.body], [2.4, 1, '#ffffff']]) { g.beginPath(); g.moveTo(0, 16); g.quadraticCurveTo(190, 16 - h, 256, 16); g.quadraticCurveTo(190, 16 + h, 0, 16); g.fillStyle = lin(g, 0, 0, 256, 0, rgba(c, 0), rgba(c, a * 0.5), rgba(c, a)); g.fill(); }
    });
    function veVet(g, el, x, y, ang, len, wide, alpha = 1) {
        if (alpha <= 0.01 || len < 2) return;
        const was = g.globalAlpha, op = g.globalCompositeOperation;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = was * alpha; g.translate(x, y); g.rotate(ang); g.drawImage(vet(el), -len, -wide / 2, len, wide); g.restore(); g.globalCompositeOperation = op;
    }

    /* Trận pháp trên đất: ba vành, tám quẻ, sao bảy cánh, nét sáng. Vẽ tròn, chỗ dùng tự ép dẹt */
    const tran = el => make(`t|${el}`, 512, 512, g => {
        const C = he(el), R = 236;
        g.translate(256, 256);
        g.fillStyle = rad(g, 0, 0, R, rgba(C.ink, 0.62), rgba(C.ink, 0.5), rgba(C.ink, 0.34), rgba(C.ink, 0)); disc(g, 0, 0, R); g.fill();
        g.shadowColor = C.glow; g.shadowBlur = 12; g.lineCap = 'round';
        const ring = (r, w, a, c = C.body) => { g.strokeStyle = rgba(c, a); g.lineWidth = w; disc(g, 0, 0, r); g.stroke(); };
        ring(228, 5, 1, C.hot); ring(214, 2, 0.8); ring(166, 3, 0.95, C.hot); ring(156, 1.5, 0.7); ring(62, 3, 0.95, C.hot);
        for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); for (let j = 0; j < 3; j++) { const x = 176 + j * 12, solid = (i >> j) & 1; g.strokeStyle = rgba(C.hot, 0.95); g.lineWidth = 6; (solid ? [[-22, 22]] : [[-22, -5], [5, 22]]).forEach(([a, b]) => { g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); }); } g.restore(); }
        g.strokeStyle = rgba(C.body, 0.95); g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 * TAU / 7 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 156, Math.sin(a) * 156); } g.stroke();
        for (let i = 0; i < 7; i++) { const a = i * TAU / 7 - Math.PI / 2; disc(g, Math.cos(a) * 156, Math.sin(a) * 156, 8); g.fillStyle = C.hot; g.fill(); }
        g.beginPath(); g.arc(0, 0, 44, 0, Math.PI); g.arc(-22, 0, 22, Math.PI, TAU); g.arc(22, 0, 22, Math.PI, 0, true); g.fillStyle = rgba(C.hot, 0.9); g.fill();
    });
    function veTran(g, el, x, y, r, flat, turn, alpha = 1) {
        if (alpha <= 0.01 || r < 3) return;
        const was = g.globalAlpha;
        g.save(); g.globalAlpha = was * alpha; g.translate(x, y); g.scale(1, flat); g.rotate(turn); const s = r * 256 / 228; g.drawImage(tran(el), -s, -s, s * 2, s * 2); g.restore();
    }

    /* Quầng tròn mềm, sao bốn cánh, lưỡi trăng quét */
    const quang = el => make(`q|${el}`, 128, 128, g => { const C = he(el); g.fillStyle = rad(g, 64, 64, 64, '#ffffff', rgba(C.body, 0.75), rgba(C.glow, 0.28), rgba(C.glow, 0)); g.fillRect(0, 0, 128, 128); });
    const sao = el => make(`s|${el}`, 256, 256, g => {
        const C = he(el); g.translate(128, 128); g.shadowColor = C.glow; g.shadowBlur = 14;
        for (const [n, long, w, a, turn] of [[8, 88, 9, 0.6, TAU / 16], [4, 124, 13, 1, 0]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n + turn); poly(g, [[0, -w], [long, 0], [0, w]]); g.fillStyle = lin(g, 0, 0, long, 0, rgba('#ffffff', a), rgba(C.body, a * 0.8), rgba(C.glow, 0)); g.fill(); g.restore(); }
        g.fillStyle = rad(g, 0, 0, 46, '#ffffff', rgba(C.body, 0.8), rgba(C.glow, 0)); disc(g, 0, 0, 46); g.fill();
    });
    const trang = el => make(`l|${el}`, 256, 256, g => {
        const C = he(el); g.translate(128, 128); g.shadowColor = C.glow; g.shadowBlur = 10;
        const m = (R, thick, span) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = -span + 2 * span * i / 28; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } for (let i = 28; i >= 0; i--) { const a = -span + 2 * span * i / 28, r = R - thick * Math.cos(a / span * Math.PI / 2); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
        m(112, 58, 1.35); g.fillStyle = rad(g, 0, 0, 114, rgba(C.deep, 0), rgba(C.deep, 0), rgba(C.deep, 0.2), rgba(C.body, 0.85)); g.fill();
        m(114, 22, 1.3); g.fillStyle = rad(g, 0, 0, 116, rgba(C.body, 0.4), rgba(C.body, 0.6), C.body, '#ffffff'); g.fill();
        m(116, 7, 1.22); g.fillStyle = '#ffffff'; g.fill();
    });
    function veSang(g, img, x, y, w, h, ang = 0, alpha = 1, light = true) {
        if (alpha <= 0.01 || w < 1) return;
        const was = g.globalAlpha;
        g.save(); if (light) g.globalCompositeOperation = 'lighter'; g.globalAlpha = was * Math.min(1, alpha); g.translate(x, y); if (ang) g.rotate(ang); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
    }
    return { he, mon, ve, veVet, veTran, warmTran: el => { tran(el); vet(el); }, quang, sao, trang, veSang, rgba, has: set => !!MON[set] };
})();
if (typeof window !== 'undefined') window.LinhKhi = LinhKhi;
