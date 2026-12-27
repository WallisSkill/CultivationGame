/* Tông môn: luyện võ, quét sân, linh điền, giảng đạo, phàm nhân bái nhập, cao nhân bế trẻ về (dùng NhipSong ở nhipsong.js)
   Phần 1: vật của sân (vẽ nét vào SCENERY_PAINT, bề ngang 100, gốc giữa chân). Phần 2: tính cách và lời nói từng môn phái.
   Phần 3: chia khu và cắt cử người. Mỗi khu tự tìm chỗ bằng N.area, thiếu chỗ thì bỏ khu ít quan trọng. */

/* ---------- 1. vật của sân ---------- */
(() => {
    const INK = SCENERY_INK, P = sceneryPoly, TAU = Math.PI * 2, { line, post, glow, path, rock } = SCENERY_PEN;
    const box = (g, x, y, w, h, c, lw = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,240,206,.24)'; g.fillRect(x, y, w, Math.min(h * 0.3, 2.4)); g.strokeStyle = INK; g.lineWidth = lw; g.strokeRect(x, y, w, h); };
    const oval = (g, x, y, a, b, c, lw = 1) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = c; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
    /* Nét chữ triện giả, không phải chữ thật */
    const rune = (g, x, y, s, c, r) => { g.strokeStyle = c; g.lineWidth = s * 0.2; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y - s); g.moveTo(x, y - s * 1.3); g.lineTo(x, y + s); if (r() < 0.6) { g.moveTo(x - s * 0.8, y); g.lineTo(x + s * 0.8, y); } g.moveTo(x - s, y + s * 0.4); g.quadraticCurveTo(x - s * 0.7, y + s * 1.1, x, y + s); g.quadraticCurveTo(x + s, y + s, x + s, y + s * 0.3); g.stroke(); };
    Object.assign(SCENERY_PAINT, {
        /* Trắc Linh Thạch: khối ngọc thô dựng trên đài bát giác, giữa thân có chỗ đặt tay */
        tl_da: { ratio: 1.62, brush: 0.3, draw(g, r) {
            P(g, [[-46, 0], [-50, -8], [-38, -17], [38, -17], [50, -8], [46, 0]], '#8f8a80', 1.7); P(g, [[-50, -8], [-38, -17], [38, -17], [50, -8], [38, -4], [-38, -4]], '#c2bba9', 1); for (let i = -4; i < 5; i++) line(g, [[i * 9, -4], [i * 9.6, -0.6]], 'rgba(50,42,36,.45)', 0.7);
            P(g, [[-32, -11], [-35, -21], [-27, -29], [27, -29], [35, -21], [32, -11]], '#a49c8b', 1.5); P(g, [[-35, -21], [-27, -29], [27, -29], [35, -21], [27, -17], [-27, -17]], '#d9d1bc', 1); for (let i = -3; i < 4; i++) rune(g, i * 8.4, -13.6, 1.9, '#6d5a30', r);
            const body = [[-19, -26], [-27, -58], [-25, -96], [-14, -130], [-2, -152], [9, -148], [20, -122], [27, -88], [25, -52], [18, -26]], d = g.createLinearGradient(-26, -150, 26, -30); d.addColorStop(0, '#f6fbf6'); d.addColorStop(0.4, '#cbd9d6'); d.addColorStop(0.75, '#9db1b8'); d.addColorStop(1, '#74878f'); P(g, body, d, 1.9);
            g.save(); path(g, body); g.clip(); g.fillStyle = 'rgba(255,255,255,.5)'; path(g, [[-27, -58], [-25, -96], [-14, -130], [-2, -152], [-7, -112], [-12, -70], [-9, -26], [-19, -26]]); g.fill(); g.fillStyle = 'rgba(46,62,78,.28)'; path(g, [[9, -148], [13, -106], [10, -66], [14, -26], [30, -26], [30, -150]]); g.fill();
            for (const l of [[[-2, -152], [-7, -112], [-12, -70], [-9, -26]], [[9, -148], [13, -106], [10, -66], [14, -26]], [[-25, -96], [-7, -112], [13, -106], [27, -88]], [[-12, -70], [10, -66]]]) line(g, l, 'rgba(58,78,88,.5)', 0.8); for (let i = 0; i < 16; i++) oval(g, (r() - 0.5) * 44, -34 - r() * 108, 0.6 + r() * 1.2, 0.5 + r(), 'rgba(255,255,255,.6)', 0); g.restore();
            for (let i = 0; i < 4; i++) rune(g, 1.6, -132 + i * 15.4, 3.4, '#5a7680', r); oval(g, 0, -60, 10.6, 12, '#6f5a2c', 1.2); oval(g, 0, -60, 8.8, 10, '#e2bd62', 0.7); oval(g, 0, -60, 7.2, 8.4, '#33444e', 0.8);
            g.fillStyle = '#a9c6cc'; g.beginPath(); g.ellipse(0, -57.6, 3.2, 3.4, 0, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) { g.save(); g.translate(-2.5 + i * 1.7, -60); g.rotate((i - 1.5) * 0.13); g.fillRect(-0.62, -5 + (i % 3 ? 0 : 1), 1.24, 5.6); g.restore(); } g.save(); g.translate(3.2, -58); g.rotate(0.9); g.fillRect(-0.6, -3.6, 1.2, 3.8); g.restore();
            P(g, [[-22, -30], [22, -30], [23.4, -37], [-23.4, -37]], '#c89a3e', 1.2); for (let i = -2; i < 3; i++) oval(g, i * 8.6, -33.5, 1.8, 1.8, i % 2 ? '#4f9a8a' : '#b8452f', 0.7);
            for (const [x, h, w] of [[-30, 22, 5], [-37, 13, 4], [31, 25, 5.4], [38, 14, 4]]) P(g, [[x - w, -15], [x - w * 0.8, -15 - h * 0.7], [x, -15 - h], [x + w * 0.8, -15 - h * 0.66], [x + w, -15]], '#bfe0e4', 1.1);
        } },
        /* Bàn khảo hạch: khăn phủ, sổ mở, bút treo, khay thẻ bài */
        tl_ban: { ratio: 0.6, brush: 0.3, draw(g, r) {
            for (const x of [-42, 42]) box(g, x - 3, -25, 6, 25, '#6b3a22', 1.2); P(g, [[-47, -29], [47, -29], [46, -5], [30, -8], [15, -5], [0, -8], [-15, -5], [-30, -8], [-46, -5]], '#355e86', 1.5); for (let i = 0; i < 9; i++) line(g, [[-42 + i * 10.4, -28], [-42 + i * 10.6, -8]], 'rgba(12,24,44,.34)', 1.2); line(g, [[-46.4, -8], [-30, -11], [-15, -8], [0, -11], [15, -8], [30, -11], [46.4, -8]], '#e2c078', 1.4);
            oval(g, 0, -19, 6.4, 6.4, '#e2c078', 1); g.fillStyle = '#26333c'; g.beginPath(); g.arc(0, -19, 5, Math.PI / 2, Math.PI * 1.5); g.arc(0, -21.5, 2.5, -Math.PI / 2, Math.PI / 2); g.arc(0, -16.5, 2.5, -Math.PI / 2, Math.PI / 2, true); g.fill();
            P(g, [[-50, -29], [-45, -39], [45, -39], [50, -29]], '#8d5430', 1.5); line(g, [[-44, -37.4], [44, -37.4]], 'rgba(255,222,170,.5)', 1); P(g, [[-16, -31], [-13, -37.6], [0, -36.4], [13, -37.6], [16, -31], [0, -30]], '#f4ead0', 1); line(g, [[0, -36.4], [0, -30]], INK, 0.8); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) line(g, [[s * 3, -35.4 + i * 1.3], [s * (11 + (i * 5) % 3), -36 + i * 1.4]], 'rgba(40,30,24,.65)', 0.6);
            line(g, [[-40, -36], [-40, -54], [-24, -54], [-24, -36]], INK, 2.8); line(g, [[-40, -36], [-40, -54], [-24, -54], [-24, -36]], '#a8703c', 1.6); for (let i = 0; i < 3; i++) { line(g, [[-36.5 + i * 4.4, -54], [-36.5 + i * 4.4, -44]], '#caa15a', 1.4); P(g, [[-37.6 + i * 4.4, -44], [-35.4 + i * 4.4, -44], [-36.5 + i * 4.4, -39.6]], '#2a2226', 0.5); }
            box(g, 22, -38, 20, 5, '#6b3a22', 1); for (let i = 0; i < 5; i++) { box(g, 24 + i * 3.5, -43, 2.8, 6, i % 2 ? '#9fd8c4' : '#cfe9df', 0.7); line(g, [[25.4 + i * 3.5, -37], [25.4 + i * 3.5, -34.4]], '#c0392b', 0.8); }
        } },
        /* Giá binh khí */
        tl_gia: { ratio: 1.02, brush: 0.3, draw(g) {
            for (const [x, c, k] of [[-34, '#8a5a30', 0], [-20, '#5c3a22', 1], [-7, '#8a3a2c', 2], [7, '#5c3a22', 1], [20, '#8a5a30', 0], [34, '#3e3a44', 2]]) {
                line(g, [[x, -6], [x, -80]], INK, 4.2); line(g, [[x, -6], [x, -80]], c, 2.5); g.save(); g.translate(x, -80);
                if (k === 0) { P(g, [[-4, 0], [0, -17], [4, 0], [0, 4]], '#dfe8ec', 1.2); line(g, [[0, -14], [0, 2]], 'rgba(60,80,90,.6)', 0.7); P(g, [[-3.6, 3], [3.6, 3], [4.6, 10], [0, 8], [-4.6, 10]], '#c0392b', 0.8); } else if (k === 1) { P(g, [[-2, 3], [-3.6, -16], [0, -20], [6.4, -12], [5, 3]], '#cfdade', 1.2); oval(g, 0, 4, 4, 1.8, '#d8ae52', 0.8); } else { P(g, [[-2.6, 2], [-2.6, -15], [0, -20], [2.6, -15], [2.6, 2]], '#e6eef2', 1.1); P(g, [[3, -3], [12, -9], [12, 3], [3, 0]], '#cfdade', 1); } g.restore();
            }
            for (const y of [-26, -56]) box(g, -46, y, 92, 6.4, '#7e4a2c', 1.3); for (const x of [-46, 46]) { post(g, x, 0, 6, 66, '#8e3a2c'); oval(g, x, -68, 4, 4, '#e2bd62', 1); } for (const x of [-46, 46]) P(g, [[x - 9, 0], [x - 5, -6], [x + 5, -6], [x + 9, 0]], '#5a3322', 1.2);
        } },
        /* Mộc nhân: cột gỗ, ba tay, một chân */
        tl_moc: { ratio: 2.02, brush: 0.4, draw(g, r) {
            P(g, [[-40, 0], [-30, -14], [30, -14], [40, 0]], '#6a5238', 2.4); const w = '#b0824c'; for (const [x0, y0, x1, y1] of [[-10, -128, -44, -140], [10, -124, 46, -138], [0, -96, 44, -96], [6, -56, 36, -34]]) { line(g, [[x0, y0], [x1, y1]], INK, 15); line(g, [[x0, y0], [x1, y1]], '#8d6236', 10.4); line(g, [[x0, y0 - 2], [x1, y1 - 2]], 'rgba(255,222,170,.42)', 3); }
            box(g, -18, -160, 36, 150, w, 2.8); g.fillStyle = 'rgba(40,22,10,.3)'; g.fillRect(4, -160, 14, 150); for (let i = 0; i < 9; i++) line(g, [[-15 + r() * 28, -154 + r() * 60], [-15 + r() * 28, -80 + r() * 60]], 'rgba(70,40,18,.4)', 1.2); for (const y of [-150, -112, -74]) { line(g, [[-18, y], [18, y]], INK, 8); line(g, [[-18, y], [18, y]], '#d8c08c', 4.6); }
            oval(g, 0, -178, 17, 18, '#c49a62', 2.6); line(g, [[-8, -182], [-3, -181]], INK, 2.4); line(g, [[4, -181], [9, -182]], INK, 2.4); line(g, [[-5, -170], [5, -170]], INK, 2); line(g, [[-17, -188], [17, -188]], '#b8402f', 6);
        } },
        /* Sân đất nện viền đá, giữa có vòng lưỡng nghi (trải nền) */
        tl_san: { ratio: 0.5, brush: 0.12, draw(g, r) {
            P(g, [[-50, -2], [-48, -48], [48, -48], [50, -2]], '#8f8877', 0.7); for (let i = 0; i < 24; i++) { line(g, [[-48 + i * 4.05, -48], [-49.6 + i * 4.18, -2]], 'rgba(50,42,34,.32)', 0.25); } P(g, [[-46.6, -5], [-45, -45.4], [45, -45.4], [46.6, -5]], '#c9b083', 0.6);
            for (let i = 0; i < 150; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,92,52,.2)' : 'rgba(255,240,200,.24)'; g.beginPath(); g.ellipse((r() - 0.5) * 88, -7 - r() * 36, 0.5 + r() * 1.8, 0.2 + r() * 0.6, 0, 0, TAU); g.fill(); }
            g.save(); g.translate(0, -25); g.scale(1, 0.5); g.strokeStyle = 'rgba(96,66,36,.5)'; for (const R of [25, 23.4, 11]) { g.lineWidth = R === 25 ? 0.9 : 0.4; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); } g.fillStyle = 'rgba(96,66,36,.3)'; g.beginPath(); g.arc(0, 0, 10, Math.PI / 2, Math.PI * 1.5); g.arc(0, -5, 5, -Math.PI / 2, Math.PI / 2); g.arc(0, 5, 5, -Math.PI / 2, Math.PI / 2, true); g.fill();
            for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(96,66,36,.46)'; if ((i * 3 + k) % 2) g.fillRect(-3, -20.6 + k * 2.4, 6, 1.1); else { g.fillRect(-3, -20.6 + k * 2.4, 2.4, 1.1); g.fillRect(0.6, -20.6 + k * 2.4, 2.4, 1.1); } } g.restore(); } g.restore();
        } },
        /* Bục giảng: sàn gỗ thấp trải thảm */
        tl_buc: { ratio: 0.5, brush: 0.2, draw(g) {
            P(g, [[-50, 0], [-50, -8], [50, -8], [50, 0]], '#6b3a22', 1.2); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(226,192,120,.8)'; g.fillRect(-46 + i * 12, -5.6, 7, 2.6); } P(g, [[-50, -8], [-43, -46], [43, -46], [50, -8]], '#a86c3e', 1.2); for (let i = 1; i < 10; i++) line(g, [[-50 + i * 10, -8], [-43 + i * 8.6, -46]], 'rgba(60,30,12,.5)', 0.5);
            P(g, [[-33, -12], [-29, -42], [29, -42], [33, -12]], '#8c2f26', 1); P(g, [[-30, -14.4], [-26.6, -39.6], [26.6, -39.6], [30, -14.4]], '#a84432', 0.6); g.strokeStyle = '#e2c078'; g.lineWidth = 0.8; g.stroke(); oval(g, 0, -26, 14, 6.4, '#e6cb8c', 0.9); oval(g, 0, -27.4, 12, 5, '#c79a4e', 0.6);
        } },
        /* Luống linh điền: rãnh đất và mầm linh thảo phát sáng (trải nền) */
        tl_ruong: { ratio: 0.5, brush: 0.12, draw(g, r) {
            P(g, [[-50, -1], [-47, -48], [47, -48], [50, -1]], '#6e5a3c', 0.8); for (let k = 0; k < 5; k++) { const y = -42 + k * 9, w = 45 + k * 0.7; P(g, [[-w, y + 5.4], [-w, y], [w, y], [w, y + 5.4]], '#7a4e2e', 0.45); g.fillStyle = 'rgba(255,214,160,.2)'; g.fillRect(-w, y, w * 2, 1.3); g.fillStyle = 'rgba(28,14,8,.42)'; g.fillRect(-w, y + 5.4, w * 2, 2.2);
                for (let i = 0; i < 13; i++) { const x = -w + 4 + i * (w * 2 - 8) / 12 + (r() - 0.5) * 1.4, h = 3.4 + r() * 2.6, c = ['#6fae4a', '#4f9460', '#8cc05a'][(i + k) % 3]; for (const a of [-0.7, 0, 0.7]) { line(g, [[x, y + 2.6], [x + a * h * 0.8, y + 2.6 - h * (1 - Math.abs(a) * 0.3)]], 'rgba(24,40,18,.8)', 1.15); line(g, [[x, y + 2.6], [x + a * h * 0.8, y + 2.6 - h * (1 - Math.abs(a) * 0.3)]], c, 0.72); } if ((i + k * 2) % 4 === 0) { glow(g, x, y + 1.6 - h, 3, '180,240,255', 0.8); oval(g, x, y + 1.8 - h, 0.9, 0.9, ['#e8c6ff', '#fff0a8', '#bff2ff'][k % 3], 0.25); } } }
        } },
        /* Lò đan ba chân, bụng rồng */
        tl_lo: { ratio: 1.36, brush: 0.4, draw(g) {
            P(g, [[-48, 0], [-42, -8], [42, -8], [48, 0]], '#8f8877', 1.6); for (const s of [-1, 1]) P(g, [[s * 30, -4], [s * 22, -4], [s * 20, -38], [s * 32, -40]], '#7c5a26', 1.6); P(g, [[-5, -3], [5, -3], [6, -30], [-6, -30]], '#694a1e', 1.4); const d = g.createLinearGradient(-40, 0, 40, 0); d.addColorStop(0, '#e6bf66'); d.addColorStop(0.36, '#b9883a'); d.addColorStop(1, '#5f4119');
            g.beginPath(); g.moveTo(-36, -74); g.quadraticCurveTo(-46, -34, -18, -26); g.lineTo(18, -26); g.quadraticCurveTo(46, -34, 36, -74); g.closePath(); g.fillStyle = d; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#2a140c'; g.beginPath(); g.ellipse(0, -46, 15, 12, 0, 0, TAU); g.fill(); g.stroke(); glow(g, 0, -43, 17, '255,140,50', 0.95); for (let i = -2; i < 3; i++) line(g, [[i * 5, -56], [i * 5, -36]], '#6b4a1e', 1.8);
            box(g, -40, -80, 80, 7, '#cf9f45', 1.5); for (let i = 0; i < 9; i++) oval(g, -34 + i * 8.5, -76.4, 1.5, 1.5, '#7a3a26', 0.5); g.beginPath(); g.moveTo(-33, -80); g.quadraticCurveTo(-28, -104, 0, -106); g.quadraticCurveTo(28, -104, 33, -80); g.closePath(); g.fillStyle = d; g.fill(); g.lineWidth = 1.8; g.stroke(); for (const x of [-18, 0, 18]) oval(g, x, -90, 3.6, 4.4, '#3a2210', 1); oval(g, 0, -112, 7, 6, '#e2bd62', 1.5); oval(g, 0, -121, 3.8, 4.4, '#c8452f', 1.2);
            for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(s * 42, -68, 8, 0, TAU); g.stroke(); g.strokeStyle = '#d8ae52'; g.lineWidth = 3.4; g.stroke(); }
        } },
        /* Lò rèn gạch và đe sắt */
        tl_ren: { ratio: 0.84, brush: 0.3, draw(g, r) {
            P(g, [[-48, 0], [-46, -34], [-32, -46], [-30, -78], [-14, -78], [-12, -46], [2, -34], [4, 0]], '#94604a', 1.7); g.save(); path(g, [[-48, 0], [-46, -34], [-32, -46], [-30, -78], [-14, -78], [-12, -46], [2, -34], [4, 0]]); g.clip(); for (let k = 0; k < 13; k++) for (let i = -7; i < 3; i++) { g.fillStyle = `rgba(48,20,14,${0.08 + r() * 0.2})`; g.fillRect(i * 9 + (k % 2) * 4.5, -78 + k * 6, 8.2, 5.2); } g.restore(); box(g, -33, -82, 22, 6, '#6d6258', 1.3);
            g.fillStyle = '#1e100c'; g.beginPath(); g.moveTo(-38, -4); g.lineTo(-38, -18); g.arc(-22, -18, 16, Math.PI, 0); g.lineTo(-6, -4); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); glow(g, -22, -12, 22, '255,130,40', 1); for (let i = 0; i < 12; i++) oval(g, -34 + r() * 24, -5 - r() * 7, 2.4, 1.8, ['#ff9a3a', '#ffd46a', '#c8401e'][i % 3], 0.5);
            P(g, [[18, 0], [20, -12], [38, -12], [40, 0]], '#6a4a30', 1.4); P(g, [[12, -24], [8, -28], [16, -31], [46, -31], [46, -24], [35, -20], [35, -12], [23, -12], [23, -20]], '#5f6772', 1.6); line(g, [[15, -29.6], [45, -29.6]], '#b9c4ce', 1.6); line(g, [[20, -33], [36, -33]], '#ff8a3a', 3); line(g, [[22, -33.6], [34, -33.6]], '#ffe6a0', 1.2);
        } },
        /* Bàn cờ đá và hai đôn */
        tl_co: { ratio: 0.52, brush: 0.3, draw(g, r) {
            for (const x of [-39, 39]) { P(g, [[x - 9, 0], [x - 10.6, -9], [x - 8, -18], [x + 8, -18], [x + 10.6, -9], [x + 9, 0]], '#a39a88', 1.4); oval(g, x, -18, 9, 3.2, '#cfc6b2', 1.1); } P(g, [[-10, 0], [-7, -18], [7, -18], [10, 0]], '#8f8674', 1.5); P(g, [[-26, -18], [-28, -23], [28, -23], [26, -18]], '#8a5a30', 1.3); P(g, [[-28, -23], [-22, -40], [22, -40], [28, -23]], '#dcb56c', 1.5);
            for (let i = 1; i < 8; i++) { line(g, [[-28 + i * 7, -23], [-22 + i * 5.5, -40]], 'rgba(70,40,16,.7)', 0.45); const y = -23 - i * 2.1; line(g, [[-28 + i * 0.75, y], [28 - i * 0.75, y]], 'rgba(70,40,16,.7)', 0.45); } for (let i = 0; i < 19; i++) oval(g, -18 + r() * 36, -26 - r() * 11.4, 1.8, 1.15, i % 2 ? '#f6f2e6' : '#22202a', 0.45);
        } },
        tl_cui: { ratio: 0.56, brush: 0.4, draw(g) { for (let k = 0; k < 4; k++) for (let i = 0; i < 6 - k; i++) { const x = -40 + k * 7.6 + i * 15.4, y = -8 - k * 12.4; oval(g, x, y, 7.6, 7.2, '#7a5230', 1.4); oval(g, x, y, 5.8, 5.4, '#d8b078', 0.7); oval(g, x, y, 3.2, 3, '#c0925a', 0.5); } } },
        tl_vai: { ratio: 0.78, brush: 0.4, draw(g) { for (const [x, s] of [[-22, 1], [22, 0.86]]) { g.save(); g.translate(x, 0); g.scale(s, s); g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(-34, -30, -20, -56); g.lineTo(20, -56); g.quadraticCurveTo(34, -30, 17, 0); g.closePath(); g.fillStyle = '#6b4a3a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,226,190,.3)'; g.beginPath(); g.ellipse(-14, -32, 5, 16, 0.1, 0, TAU); g.fill(); oval(g, 0, -57, 22, 7, '#8a6450', 1.7); oval(g, 0, -56.4, 17, 4.6, '#4fa2c0', 1.2); g.restore(); } } },
        /* Chuông đồng treo giá */
        tl_chuong: { ratio: 1.14, brush: 0.4, draw(g) {
            for (const x of [-40, 40]) { P(g, [[x - 9, 0], [x - 6, -8], [x + 6, -8], [x + 9, 0]], '#8f8877', 1.4); post(g, x, -7, 7, 84, '#8e3a2c'); } box(g, -48, -96, 96, 8, '#7e4a2c', 1.6); box(g, -44, -84, 88, 5, '#7e4a2c', 1.2); for (const s of [-1, 1]) P(g, [[s * 48, -98], [s * 56, -104], [s * 48, -88]], '#e2bd62', 1); SCENERY_PEN.roof(g, 46, -96, 14, 30); const d = g.createLinearGradient(-22, 0, 22, 0); d.addColorStop(0, '#dcbb6a'); d.addColorStop(0.4, '#a9803a'); d.addColorStop(1, '#5c4320');
            g.beginPath(); g.moveTo(-24, -24); g.quadraticCurveTo(-19, -32, -19, -52); g.quadraticCurveTo(-18, -74, 0, -76); g.quadraticCurveTo(18, -74, 19, -52); g.quadraticCurveTo(19, -32, 24, -24); g.closePath(); g.fillStyle = d; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); for (const y of [-33, -52]) line(g, [[-20, y], [20, y]], 'rgba(60,38,12,.7)', 1.4); for (let i = 0; i < 6; i++) oval(g, -14 + (i % 3) * 14, -60 - (i > 2 ? 7 : 0), 1.8, 1.8, '#f0d890', 0.7); oval(g, 0, -42, 5, 5, '#f0d890', 0.9);
        } },
        /* Huyết trì: bờ đá đen, máu sánh (trải nền) */
        tl_huyet: { ratio: 0.52, brush: 0.14, draw(g, r) {
            oval(g, 0, -26, 49, 24, '#2c2026', 1.2); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = Math.cos(a) * 45, y = -26 + Math.sin(a) * 21.4, s = 3 + r() * 2.6; P(g, [[x - s, y + 2], [x - s * 0.8, y - s * 0.7], [x + s * 0.3, y - s], [x + s, y - 0.4], [x + s * 0.7, y + 2.4]], ['#4a3a42', '#5c4a50', '#3a2c34'][i % 3], 0.6); } oval(g, 0, -25.4, 40, 17.6, '#5a0c12', 0.8); oval(g, 0, -24, 37, 15, '#8c141a', 0); oval(g, -6, -28, 24, 8, '#b8262a', 0); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(255,150,130,.4)'; g.lineWidth = 0.4; g.beginPath(); g.ellipse((r() - 0.5) * 52, -26 + (r() - 0.5) * 17, 3 + r() * 6, 1 + r() * 1.6, 0, 0.2, 2.6); g.stroke(); }
        } },
        /* Cọc xích ma giáo */
        tl_coc: { ratio: 1.9, brush: 0.4, draw(g, r) { rock(g, r, [[-26, 0], [-20, -60], [-16, -140], [-6, -176], [8, -172], [17, -136], [21, -58], [27, 0]], '#54464e', 'rgba(14,8,14,.5)', 2.4); for (const y of [-116, -96, -58]) for (let i = -2; i < 3; i++) { g.save(); g.translate(i * 9, y + Math.abs(i) * -2); g.rotate(i % 2 ? 0.9 : -0.5); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 6.4, 3.8, 0, 0, TAU); g.stroke(); g.strokeStyle = '#8d97a6'; g.lineWidth = 2.6; g.stroke(); g.restore(); } g.fillStyle = 'rgba(150,20,24,.75)'; path(g, [[-12, -150], [-4, -152], [-2, -118], [-6, -92], [-9, -120]]); g.fill(); } },
        /* Đồ đằng yêu tộc: ba mặt thú chồng nhau */
        tl_dodang: { ratio: 1.94, brush: 0.4, draw(g, r) {
            P(g, [[-36, 0], [-28, -14], [28, -14], [36, 0]], '#6d6656', 2); [['#8a5a34', '#e2b04a'], ['#5f7a4a', '#f0e2b0'], ['#8a3f30', '#ffd46a']].forEach(([c, e], i) => { const y = -14 - i * 52; P(g, [[-24, y], [-27, y - 24], [-23, y - 50], [23, y - 50], [27, y - 24], [24, y]], c, 2.2); for (const s of [-1, 1]) { P(g, [[s * 24, y - 46], [s * (42 - i * 3), y - 62 + i * 4], [s * 26, y - 30]], c, 1.8); oval(g, s * 10.4, y - 31, 6.4, 5.4, '#1c1418', 1.2); oval(g, s * 10.4, y - 31, 3.8, 4, e, 0.8); oval(g, s * 10.4, y - 31, 1.2, 3.2, '#1c1418', 0); line(g, [[s * 3, y - 42], [s * 18, y - 40]], INK, 2.6); } P(g, [[-4, y - 24], [4, y - 24], [0, y - 18]], '#241a18', 1); P(g, [[-15, y - 13], [15, y - 13], [11, y - 4], [-11, y - 4]], '#2a1216', 1.4); for (let k = 0; k < 5; k++) P(g, [[-13 + k * 5.4, y - 13], [-8.4 + k * 5.4, y - 13], [-10.7 + k * 5.4, y - 7]], '#f4ead0', 0.7); });
            P(g, [[-24, -170], [-10, -188], [0, -180], [10, -188], [24, -170]], '#d8a83e', 2);
        } }
    });
})();

/* ---------- 2. tính cách từng môn phái ----------
   ten: chức danh; ao: [hình, áo, viền, đai] của đệ tử; lao: áo trưởng lão; bac: cảnh giới [đệ tử, giáo đầu, trưởng lão, cao nhân] so với mức của giới;
   loi: lời nói theo việc; nho: chuyện đứa bé cao nhân bế về ([hình, tên, lời...]; lời của khách ghi k|, của trưởng lão ghi t|). */
const TONG_KIEU = {
    chinh: {
        ten: { dt: 'Đệ tử', gac: 'Đệ tử gác cổng', tuan: 'Đệ tử tuần đêm', khao: 'Khảo Hạch Trưởng Lão', giang: 'Truyền Công Trưởng Lão', dau: 'Giáo đầu', dan: 'Đệ tử dẫn đường', ruong: 'Dược nông', quet: 'Đệ tử quét sân', lo: 'Luyện đan sư', dong: 'Đồng tử coi lửa', ren: 'Thợ rèn', cui: 'Đệ tử gánh củi', nuoc: 'Đệ tử gánh nước', doc: 'Đệ tử đọc sách', kinh: 'Đệ tử chép kinh', da: 'Trắc Linh Thạch' },
        ao: [['out_martial', '#6f9cc4', '#e6eef4', '#3f5f86'], ['out_dao', '#8fb0cc', '#e6eef4', '#3f5f86'], ['out_scholar', '#7fa6c6', '#eef2ea', '#c9a45a']], lao: ['npc_elder', '#4a78a8', '#e8d49a', '#8a6a3a'], khan: '',
        loi: {
            gac: ['Khách lên núi xin xuống ngựa.', 'Có lệnh bài thì đi cửa giữa.', 'Đứng thẳng lên, trưởng lão nhìn kìa.'], doi: ['Tới phiên ta rồi, về nghỉ đi.', 'Không có gì lạ. Giao lại cho đệ.'], tuan: ['Canh ba rồi. Tắt đèn đi ngủ.', 'Ai đó? À, con mèo.'],
            ho: ['Hây! Vung cho hết tay!', 'Chiêu thứ ba! Thả lỏng cổ tay!', 'Eo xoay trước, kiếm theo sau!', 'Làm lại! Chưa đều!'], tap: ['Tay ta tê cứng rồi...', 'Hôm qua ta mới thuộc nửa chiêu.', 'Đều nhịp, đều nhịp!'], xem: ['Đỡ khéo lắm!', 'Coi chừng bên trái!', 'Đánh từ sáng mà chưa phân thắng bại.'], dau: ['Đỡ này!', 'Lại nào!', 'Suýt nữa thì trúng.'],
            giang: ['Khí đi theo ý. Ý loạn thì khí tắc.', 'Đừng đếm hơi thở. Nghe nó.', 'Chậm không sao. Đứng lại mới đáng sợ.', 'Kẻ nào ngủ gật, ra quét chín ngàn bậc.'], nghe: ['Sư phụ, sao con ngồi mãi chẳng thấy gì?', 'Ta hiểu rồi! ...Không, lại quên rồi.'],
            ruong: ['Cây này ba mươi năm mới ra một lá.', 'Đất phải tơi, linh khí mới xuống được.', 'Sâu lại ăn mất hai gốc.'], quet: ['Quét xong lại rụng. Cũng là tu hành.', 'Lá hôm nay nhiều hơn hôm qua.'], lo: ['Lửa nhỏ lại. Nhỏ nữa!', 'Thành đan ngay lúc này, đừng thở mạnh.', 'Mẻ trước cháy khét ba lò.'], dong: ['Mỏi tay quá sư phụ ơi.', 'Con quạt từ giờ Mão rồi đó.'], ren: ['Thép tốt. Nghe tiếng là biết.', 'Kiếm gãy thì mang đây, đừng vứt.'], cui: ['Củi cho nhà bếp đây, tránh đường!', 'Bậc thứ mấy ngàn rồi nhỉ...'],
            doc: ['"Thượng thiện nhược thủy"... nghĩa là gì nhỉ?', 'Đọc tới đâu quên tới đó.'], kinh: ['Sai một chữ là chép lại cả quyển.', 'Mực lại khô rồi.'], co: ['Nước này lão nghĩ ba mươi năm.', 'Lão đi lại một nước được không?', 'Không. Hạ tử bất hoàn.'], com: ['Bữa nay có đậu phụ.', 'Cơm nguội mà ngon ghê.'], dem: ['Đêm yên thế này, khí mới chịu vào.'], chao: ['Chào sư huynh!', 'Sư huynh mới về ạ?'],
            quy: ['Con quỳ tới sáng cũng được. Xin cho con vào.', 'Con không lạnh. Con chờ được.'], dan: ['Theo ta. Đừng nhìn xuống vực.', 'Vào đây. Từ nay đây là nhà.'], dua: ['Nhớ ăn no nghe con!', 'Tết nhớ về nhà một lần nhé con!'], do: ['Không sao. Về nhà mẹ nấu cháo cho ăn.', 'Đá không sáng thì về trồng lúa, đói sao được.', 'Nín đi con. Đời đâu chỉ có một con đường.']
        },
        khao: { 0: ['Đá không sáng. Về đi con.', 'Không có linh căn. Người kế tiếp.'], 1: ['Đơn linh căn! Mau báo chưởng môn!', 'Đơn linh căn... Mười năm mới thấy một lần!'], 2: ['Song linh căn. Vào nội môn.', 'Song linh căn. Hiếm đấy.'], 3: ['Tam linh căn. Được, vào ngoại môn.'], 4: ['Tứ linh căn. Tu sẽ chậm, có chịu được không?'], 5: ['Ngũ linh căn, tạp quá. Làm tạp dịch, chịu không?'], ta: ['Người kế tiếp, đặt tay lên đá.', 'Đừng run. Đá không cắn đâu.'] },
        ung: ['Đa tạ tiên trưởng!', 'Con vào được rồi! Mẹ ơi, con vào được rồi!', 'Con xin quét sân cũng được ạ!'], buon: ['Lần thứ ba rồi... sang năm lại tới.', 'Ta biết mà. Người như ta...', 'Đi bộ hai tháng chỉ để nghe một câu.'],
        nho: [
            ['m', 'Túc Vân Chân Nhân', 'k|Nhặt ở miếu hoang. Cả làng còn mỗi nó khóc.', 't|Cha mẹ nó đâu?', 'k|Dịch bệnh. Người cuối cùng ủ nó trong đống rơm.', 't|Đã thử linh căn chưa?', 'k|Đơn Thủy. Tay nó chạm đâu, nước đọng tới đó.', 't|Bế vào trong. Đêm nay ta canh.'],
            ['f', 'Tịnh Hoa Chân Nhân', 'k|Thổ phỉ Hắc Phong đốt đoàn xe. Còn mỗi nó.', 't|Nó không khóc sao?', 'k|Khóc hết rồi. Giờ nó chỉ nắm chặt ngón tay ta.', 't|Linh căn thế nào?', 'k|Ngũ hành đủ cả. Tạp, tầm thường.', 't|Tầm thường cũng phải ăn cơm. Đưa đây.'],
            ['m', 'Hàn Tùng Chân Nhân', 'k|Trên Băng Phong Cốc, có con sói tuyết chết cóng.', 't|Sói thì liên quan gì?', 'k|Nó nằm khoanh lại. Trong lòng nó là đứa bé, còn ấm.', 't|...Linh căn gì?', 'k|Song linh căn, Kim với Thổ. Lì lắm, không rét.', 't|Đặt tên là Tuyết Sinh. Con sói thì chôn tử tế.'],
            ['f', 'Vân Y Chân Nhân', 'k|Có người để nó trên bậc đá thứ chín ngàn, rồi đi.', 't|Leo chín ngàn bậc chỉ để bỏ con?', 'k|Bậc nào cũng có dấu máu. Bà ấy leo bằng đầu gối.', 't|Người đâu?', 'k|Ta tìm rồi. Không kịp.', 't|Vậy thì từ nay nó có cả tông môn.']
        ]
    },
    phat: {
        ten: { dt: 'Tăng nhân', gac: 'Hộ sơn tăng', tuan: 'Tăng tuần đêm', khao: 'Tri Khách Tăng', giang: 'Thủ Tọa', dau: 'Võ tăng giáo đầu', dan: 'Sa di dẫn đường', ruong: 'Tăng làm vườn', quet: 'Sa di quét lá', lo: 'Dược tăng', dong: 'Tiểu sa di', ren: 'Thợ đúc chuông', cui: 'Tăng gánh củi', nuoc: 'Tăng gánh nước', doc: 'Tăng đọc kinh', kinh: 'Tăng chép kinh', da: 'Vấn Tâm Thạch' },
        ao: [['out_phat', '#d98a3a', '#f0d890', '#8a4a2a'], ['out_kasaya', '#d8a23e', '#f4e6b8', '#8a4a2a']], lao: ['out_kasaya', '#b8402f', '#f0d06a', '#d8a23e'], quy: 1,
        loi: {
            gac: ['A Di Đà Phật. Thí chủ xin mời.', 'Vào cửa này thì để đao kiếm ở ngoài.'], doi: ['Sư huynh nghỉ đi, tới lượt đệ.', 'Một đêm yên lành. A Di Đà Phật.'], tuan: ['Đèn dầu còn đầy. Tốt rồi.'], ho: ['Tâm bất động, quyền mới động!', 'La Hán quyền, thức thứ bảy!', 'Hô hấp! Đừng để giận vào nắm tay!'], tap: ['A Di Đà Phật... mỏi quá.', 'Đánh vào không khí mà vẫn thấy đau.'], xem: ['Thiện tai, thiện tai.', 'Sư huynh nhường rồi kìa.'], dau: ['Đắc tội!', 'Sư huynh xin chỉ giáo.'],
            giang: ['Khổ không phải để chịu. Khổ là để hiểu.', 'Buông xuống. Đừng hỏi buông vào đâu.', 'Một hạt cơm cũng là một kiếp người trồng.'], nghe: ['Nam mô...', 'Con hiểu rồi. Con lại hết hiểu rồi.'], ruong: ['Sâu cũng cần ăn. Trồng thêm một luống vậy.'], quet: ['Bụi ở sân dễ quét. Bụi trong lòng mới khó.'], lo: ['Thuốc này cho người khổ, không lấy tiền.'], ren: ['Chuông đúc bằng tiền lẻ của trăm nhà.'], cui: ['Củi khô thì nhẹ, lòng khô thì nặng.'], doc: ['Nhất thiết hữu vi pháp...'], kinh: ['Chép vạn chữ, sửa một ý.'], co: ['Thua ván này, sư đệ rửa bát.', 'Bần tăng không chấp. Nhưng bần tăng thắng.'], dem: ['Vô ngã... vô ngã...'], chao: ['A Di Đà Phật, thí chủ.'],
            quy: ['Con xin xuống tóc. Con không về nữa.'], dan: ['Mời đi lối này, chánh điện ở trong.'], dua: ['Con tu cho cha mẹ được yên nhé.'], do: ['Phật bảo về, thì mình về làm người tốt.'], chuong: ['Boong...']
        },
        khao: { 0: ['Lòng còn oán. Về trả xong rồi hãy tới.', 'Trần duyên chưa dứt. Thí chủ về đi.'], 1: ['Tâm sáng như gương! Thiện tai!'], 2: ['Còn hai niệm. Vào nghe kinh được.'], 3: ['Ba niệm chen nhau. Tập ngồi đã.'], 4: ['Lòng nhiều ngả lắm. Vào quét sân nhé?'], 5: ['Tạp niệm đủ năm màu. Cũng là người cả thôi.'], ta: ['Đặt tay lên, nghĩ tới điều mình sợ nhất.'] },
        ung: ['Đệ tử xin quy y.', 'A Di Đà Phật... nhẹ quá.'], buon: ['Ta biết ta còn hận.', 'Vậy ta về xin lỗi người ta trước.'],
        nho: [
            ['m', 'Đại Bi Tôn Giả', 'k|Nó nằm trong bè lá, trôi ngược dòng Thiên Hà.', 't|Trôi ngược?', 'k|Ừ. Nước đi xuôi, nó đi ngược, miệng còn cười.', 't|Căn cơ thế nào?', 'k|Đơn Mộc. Bè lá đâm chồi quanh nó.', 't|Thiện tai. Để nó ngủ dưới gốc bồ đề.'],
            ['f', 'Liên Tâm Bồ Tát', 'k|Hai bên đánh nhau ba ngày. Giữa trận có tiếng khóc.', 't|Rồi sao?', 'k|Cả hai bên cùng dừng tay đi tìm. Tìm thấy nó.', 't|Linh căn gì?', 'k|Ngũ hành tạp. Mà dừng được một trận chiến.', 't|Vậy là hơn khối người trong điện này rồi.'],
            ['m', 'Khổ Hạnh Tôn Giả', 'k|Mẹ nó là tiên nô. Giấu nó trong sọt quặng ba tháng.', 't|Mẹ nó đâu?', 'k|Vẫn ở dưới mỏ. Ta chỉ mang được một đứa ra.', 't|...Linh căn?', 'k|Song linh căn, Thổ với Hỏa.', 't|Thắp cho mẹ nó một ngọn đèn. Đừng để tắt.']
        ]
    },
    ma: {
        ten: { dt: 'Giáo chúng', gac: 'Huyết vệ', tuan: 'Tuần huyết sứ', khao: 'Thu Đồ Trưởng Lão', giang: 'Tế Huyết Trưởng Lão', dau: 'Sát thủ giáo đầu', dan: 'Chấp hình sứ', quet: 'Nô rửa sân', cui: 'Huyết nô', kinh: 'Kẻ chép ma công', doc: 'Giáo chúng', lo: 'Độc sư', dong: 'Nô coi lò', ren: 'Thợ đúc đao', da: 'Huyết Trì' },
        ao: [['out_ma', '#6e1a22', '#1c1418', '#b8262a'], ['out_assassin', '#3a2028', '#b8262a', '#1c1418'], ['foe_ta_tu', '#3a2a3a', '#a02a34', '#1c1418']], lao: ['out_ma', '#2a1018', '#d8a83e', '#b8262a'],
        loi: {
            gac: ['Có gan thì bước qua.', 'Vào được. Ra được hay không, tùy.', 'Máu ngươi thơm đấy.'], doi: ['Tới phiên ta. Cút đi ngủ.', 'Đêm qua hai đứa trốn. Bắt lại được một.'], tuan: ['Kẻ nào còn khóc thì bịt miệng lại.', 'Đếm lại nô. Thiếu một là các ngươi thế vào.'], ho: ['Chém! Không nhìn mặt, chỉ nhìn cổ!', 'Chậm một nhịp là chết!', 'Tay run thì chặt tay!'], tap: ['Giết... giết...', 'Đao này còn thèm máu.'], xem: ['Đánh chết thì phần cơm của nó là của ta.', 'Cược ba viên huyết đan!'], dau: ['Chết đi!', 'Chỉ có thế thôi à?'],
            giang: ['Trời cướp của ta, ta cướp lại của trời.', 'Mạnh là đúng. Không có điều thứ hai.', 'Huyết trì đêm nay còn đói.'], nghe: ['Huyết thần vô thượng!', 'Dâng máu!'], lo: ['Thêm một nhúm nữa là chết voi.'], ren: ['Đao tôi bằng máu mới bén.'], cui: ['Củi cho lò máu... đừng đánh...', 'Ta có tên. Ta tên là... là...', 'Lò tắt thì cả hầm bị đòn.'], quet: ['Vết này rửa mãi không ra.'], doc: ['Trang này viết bằng máu ai nhỉ?'], kinh: ['Chép sai thì mất một ngón.'], co: ['Quân này ta ăn. Cả người lẫn quân.'], dem: ['Huyết khí... vào đi...'], chao: ['Ngươi là ai? ...Thôi, đi đi.'],
            quy: ['Ta muốn mạnh. Giá nào cũng được.'], dan: ['Đi. Đừng quay đầu.'], dong: ['Con... con quạt đây ạ.'], com: ['Thịt gì đấy? Thôi, đừng nói.']
        },
        khao: { 0: ['Máu loãng. Xích lại, đem làm nô.', 'Vô dụng. Cho nó vào hầm củi.'], 1: ['Máu sôi thế kia! Dẫn thẳng lên giáo chủ!'], 2: ['Đặc đấy. Phát cho nó một thanh đao.'], 3: ['Dùng được. Sống qua ba đêm thì có tên.'], 4: ['Tạm. Cho ngủ cạnh chuồng thú.'], 5: ['Máu tạp. Nuôi thử, chết thì thôi.'], ta: ['Rạch tay, nhỏ máu xuống. Nhanh.', 'Sợ thì đừng tới đây. Tới rồi thì đừng sợ.'] },
        ung: ['Từ nay mạng này của giáo chủ!', 'Ta sẽ quay về giết sạch bọn chúng.'], buon: ['Khoan! Ta trả tiền! Thả ta ra!', 'Các ngươi bảo ai cũng được nhận mà!'],
        nho: [
            ['m', 'Huyết Ảnh Lão Quái', 'k|Nhà nó nợ giáo ta ba đời, gán đứa út trừ nợ.', 't|Bé thế này thì làm được gì?', 'k|Nó khóc một tiếng, đèn cả làng tắt hết.', 't|Âm hỏa... Đơn linh căn?', 'k|Đơn. Giáo chủ mà biết thì ta được thưởng.', 't|Nuôi cho lớn. Rồi để nó tự đòi món nợ ấy.'],
            ['f', 'Tuyệt Tình Ma Nữ', 'k|Ta tới giết cả nhà nó. Nó nhìn ta, rồi cười.', 't|Ngươi mềm lòng?', 'k|Tay ta không vung xuống được. Lần đầu tiên.', 't|Linh căn gì mà chế được ngươi?', 'k|Ngũ linh căn. Tầm thường. Nên ta mới sợ.', 't|...Giấu cho kỹ. Đừng để giáo chủ thấy.'],
            ['m', 'Thiên Sát Ma Quân', 'k|Bọn chính đạo bỏ nó ngoài cửa, chê mang sát tinh.', 't|Chúng vẫn tự xưng nhân nghĩa cơ mà.', 'k|Song linh căn, Kim Hỏa. Lớn lên cầm đao đẹp lắm.', 't|Tốt. Kể cho nó nghe mỗi đêm ai đã vứt nó.']
        ]
    },
    yeu: {
        ten: { dt: 'Yêu tộc', gac: 'Thú vệ', tuan: 'Dạ tuần yêu', khao: 'Lão Yêu Vu', giang: 'Đại Tế Tư', dau: 'Lang tướng', dan: 'Tiểu yêu dẫn đường', ruong: 'Yêu nông', quet: 'Tiểu yêu quét lá', lo: 'Vu y', dong: 'Tiểu yêu coi lửa', ren: 'Thợ mài nanh', cui: 'Tiểu yêu vác củi', nuoc: 'Tiểu yêu gánh nước', doc: 'Yêu tộc học chữ người', kinh: 'Yêu tộc tập viết', da: 'Huyết Mạch Thạch' },
        ao: [['out_tribal', '#8a5a34', '#e2b04a', '#5f7a4a'], ['out_brawler', '#7a5236', '#d8a23e', '#4a5a36'], ['foe_bandit', '#5f7048', '#c9a45a', '#6a3f2c']], lao: ['npc_elder', '#5f7a4a', '#d8b45a', '#6a3f2c'], thu: 1,
        loi: {
            gac: ['Hửm... có mùi người.', 'Đi thẳng. Đừng chạm vào con non.'], doi: ['Tới lượt ta. Đi săn đi.', 'Gió đêm nay có mùi sắt.'], tuan: ['Trăng sáng quá, muốn hú một tiếng.'], ho: ['Gầm lên! Từ bụng, không phải từ họng!', 'Vồ! Vồ nữa!', 'Đừng nghĩ, để máu nghĩ!'], tap: ['Gừ... gừ...', 'Đuôi ta cứ thò ra hoài.'], xem: ['Cắn nó! À, luật cấm cắn.', 'Thắng thì được ăn trước.'], dau: ['Gràoo!', 'Móng ta dài hơn!'],
            giang: ['Hóa hình thì dễ. Nhớ mình là gì mới khó.', 'Người sợ ta, vì ta không nói dối.'], nghe: ['Vậy có được ăn thịt không ạ?'], ruong: ['Người dạy trồng cái này. Ngon hơn cỏ thật.'], quet: ['Lông rụng còn nhiều hơn lá.'], lo: ['Đắng thì mới hết sán.'], ren: ['Nanh gãy đem đây, mài lại còn dùng được.'], cui: ['Nặng gì đâu, nửa cái cây thôi mà.'], doc: ['Chữ "nhân" này giống hai cái chân.'], kinh: ['Móng làm rách giấy nữa rồi.'], co: ['Luật cờ của người chán chết. Lật bàn nhé?'], dem: ['Trăng ơi, xuống đây...'], chao: ['Mùi quen. Bạn à?'], com: ['Phần này của ta!'],
            quy: ['Người đuổi con rồi. Xin đừng đuổi nữa.'], dan: ['Theo ta, giấu đuôi làm gì nữa.'], dua: ['Đi đi con, ở đây không ai ném đá con đâu.'], do: ['Không sao, về làm người cũng tốt con ạ.']
        },
        khao: { 0: ['Máu người thuần. Về với người đi.'], 1: ['Huyết mạch thuần một dòng! Tổ tiên tỉnh dậy rồi!'], 2: ['Hai dòng máu. Khỏe đấy.'], 3: ['Ba dòng. Vẫn là họ hàng.'], 4: ['Lai nhiều đời quá. Nhưng có đuôi là được.'], 5: ['Tạp tới mức ta không ngửi ra. Cứ ở lại đi.'], ta: ['Áp tay lên. Đá sẽ nhớ hộ tổ tiên ngươi.'] },
        ung: ['Con có nhà rồi!', 'Gràoo! ...Xin lỗi, con mừng quá.'], buon: ['Vậy cái tai này là sao chứ...'],
        nho: [
            ['m', 'Bạch Hổ Yêu Vương', 'k|Dân làng nhốt nó trong lồng gà. Vì nó có đuôi.', 't|Con lai à?', 'k|Mẹ là người. Bà ấy giữ cửa lồng tới lúc ngã.', 't|Huyết mạch gì?', 'k|Hồ tộc, mỏng thôi. Mà mắt sáng lắm.', 't|Vào đây con. Ở đây ai cũng có đuôi.'],
            ['f', 'Thanh Loan Yêu Hậu', 'k|Rơi từ tổ trên vách xuống. Chưa mọc lông cánh.', 't|Không phải trẻ con sao?', 'k|Vỡ vỏ thì thành trẻ con. Đơn Hỏa, bỏng tay ta.', 't|Giống Phượng lắm... giữ kín tin này.', 'k|Ta bay ba ngày, vòng bốn lần cho mất dấu.']
        ]
    },
    nguc: { ten: { dt: 'Ngục tốt', gac: 'Ngục tốt gác cửa', tuan: 'Ngục tốt tuần đêm', giang: 'Điển Ngục', kinh: 'Thư lại ghi án' } },
    kiem: {
        ten: { dt: 'Kiếm tu', gac: 'Kiếm tu gác cổng', giang: 'Kiếm Đường Trưởng Lão', dau: 'Kiếm đạo giáo đầu', ren: 'Đúc kiếm sư', da: 'Vấn Kiếm Thạch' }, ao: [['out_martial', '#c4ced8', '#5a6a7e', '#2e3a4c'], ['out_dao', '#aebccb', '#4a5a70', '#2e3a4c']], lao: ['out_hac', '#e6eaf0', '#5a6a7e', '#2e3a4c'],
        loi: { ho: ['Một kiếm! Chỉ một kiếm!', 'Rút nhanh, thu chậm!', 'Kiếm tới trước, người tới sau!'], tap: ['Vung đủ vạn lần mới được ăn cơm.', 'Kiếm ta hôm nay không vui.'], giang: ['Sắc thì phải có chỗ để cầm. Người cũng thế.', 'Kiếm gãy thì đúc lại. Kiếm tâm gãy thì thôi.'], ren: ['Nung, rèn, tôi, mài. Chết bốn lần mới sống.'], gac: ['Kiếm giữ trong vỏ. Đây là đất kiếm.'], dau: ['Xin một kiếm!', 'Kiếm hay!'], quet: ['Quét khẽ thôi, kiếm đang ngủ.'] }
    },
    the: {
        ten: { dt: 'Thể tu', gac: 'Hộ sơn lực sĩ', giang: 'Luyện Thể Trưởng Lão', dau: 'Quyền sư', ren: 'Thợ quặng', da: 'Trắc Lực Thạch' }, ao: [['out_brawler', '#9a6a44', '#e2c078', '#6a3f2c'], ['out_martial', '#a8764a', '#e8d4a4', '#6a3f2c'], ['out_tribal', '#8a5a34', '#d8b06a', '#5a3a22']], lao: ['out_brawler', '#7a3f2c', '#e2bd62', '#3a2a20'],
        loi: { ho: ['Đấm! Đau thì đấm mạnh hơn!', 'Hạ tấn! Gió thổi không được nghiêng!', 'Thêm hai trăm cái nữa!'], tap: ['Xương kêu rồi... tốt!', 'Tối qua ta ngủ đứng.'], giang: ['Đất gánh mọi thứ mà chưa từng than.', 'Đừng đếm mấy lần bị xô. Đếm mấy bước đã lùi.'], gac: ['Vào thì vào. Đừng dựa cột, cột yếu lắm.'], dau: ['Đấm vào đây này!', 'Ngứa quá!'], cui: ['Hai trăm cân. Khởi động thôi.'] }
    },
    phap: {
        ten: { dt: 'Pháp tu', gac: 'Đệ tử gác các', giang: 'Giảng Pháp Trưởng Lão', dau: 'Thuật pháp giáo tập', lo: 'Phù đan sư', da: 'Trắc Linh Thạch' }, ao: [['out_scholar', '#7a74b8', '#e8e2f4', '#c9a45a'], ['out_tien', '#8f88c8', '#efe8fa', '#5a4f8e'], ['out_dancer', '#9a92d0', '#f2ecfc', '#5a4f8e']], lao: ['out_scholar', '#4a3f86', '#e2c078', '#c9a45a'], phep: 1,
        loi: { ho: ['Niệm quyết! Ngón út thẳng ra!', 'Hỏa cầu, không phải hỏa hoạn!', 'Đồng thanh! Lệch một chữ là nổ!'], tap: ['Lông mày ta cháy mất rồi.', 'Khẩu quyết dài quá.'], giang: ['Lửa không có ý của nó. Nó mang ý người nhóm.', 'Hiểu quy tắc trước, rồi mới xin nó nhường.'], dau: ['Xem phù!', 'Thủy khắc Hỏa!'], doc: ['Quyển này cắn người thật đấy.'] }
    },
    dan: {
        ten: { dt: 'Đệ tử', gac: 'Đệ tử gác cổng', giang: 'Đan Đường Trưởng Lão', dau: 'Kiếm vũ giáo tập', da: 'Trắc Linh Thạch' }, ao: [['out_dancer', '#e6a8bc', '#fdf0f4', '#8a4a66'], ['out_tien', '#f0c8d4', '#fff4f0', '#c98a4a'], ['out_dao', '#d8a4b4', '#fdf0f4', '#8a4a66']], lao: ['out_court', '#a8567a', '#f0d890', '#d8a23e'], gai: 0.8,
        loi: { ho: ['Nhẹ thôi, như cánh sen chạm nước!', 'Kiếm vũ thức thứ tư, xoay!'], giang: ['Đan thành hay không, ở lúc biết dừng lửa.', 'Ngồi xuống bên ao, đừng vội.'], ruong: ['Sen này chỉ nở cho người không vội.'], quet: ['Hoa rụng cả đêm, đẹp mà mỏi lưng.'] }
    }
};
/* Riêng từng nơi: kiểu, rồi phần khác với kiểu đó */
const TONG_NOI = {
    thanh_van: ['chinh', {
        loi: {
            gac: ['Chín ngàn bậc cơ mà, mời nghỉ chân.', 'Sáng nào cũng sương, chẳng thấy ai lên.', 'Lão Mặc à? Không nhớ ai tên đó cả.'], ho: ['Thanh Vân kiếm quyết, thức thứ ba!', 'Thả lỏng cổ tay! Tô sư tỷ mà thấy thì chết!', 'Hây! Vung cho hết tay!', 'Làm lại! Khôi lỗi không biết nương tay đâu!'],
            tap: ['Ba ngàn hai trăm môn quy, ta thuộc mười hai.', 'Khôi lỗi thí luyện đánh đau thật.', 'Tô sư tỷ đi ngang kìa, vung mạnh lên!', 'Bao giờ mới được vào nội môn nhỉ?'], cui: ['Củi cho nhà bếp Thanh Vân, tránh đường!', 'Nghe nói muối tháng này lại thiếu một xe.'], ruong: ['Cung trưởng lão dặn đừng tưới lan quá tay.', 'Đất phải tơi, linh khí mới xuống được.'], quet: ['Chín ngàn bậc, mỗi ngày quét một ngàn.', 'Quét xong lại rụng. Cũng là tu hành.'], doc: ['Điều một trăm lẻ ba: cấm ngủ khi đọc môn quy.', 'Phòng sổ hôm nay lại khóa cửa.'], tuan: ['Canh ba rồi. Đừng đi một mình sau giờ Tý.', 'Hình như có đèn trên núi sau...'], dem: ['Kết Đan... chỉ một chút nữa thôi.'], giang: ['Thân thể chỉ là cái nền. Đừng xây nhà trên cát.', 'Khí đi theo ý. Ý loạn thì khí tắc.', 'Người Thanh Vân xưa giữ núi bằng ba thanh kiếm gãy.', 'Kẻ nào ngủ gật, ra quét chín ngàn bậc.']
        },
        /* Lời đổi theo chính truyện: [nhiệm vụ đã xong, lời thêm]; ! là khi chưa xong */
        truyen: [['!m04', 'tap', 'Đệ tử ngủ cạnh ta mất tích ba hôm nay rồi.'], ['!m04', 'tuan', 'Mười hai người mất tích rồi. Đi sát vào nhau.'], ['!m04', 'gac', 'Ra khỏi núi phải ghi sổ, dạo này hay mất người.'], ['m04', 'tap', 'Hắc Bào trưởng lão mà lại là phản đồ...'], ['!m06', 'nghe', 'Chưởng môn dạo này ho nhiều quá.'], ['!m06', 'xem', 'Lăng Phong sư huynh chỉ cần một chiêu thôi.'], ['m06', 'xem', 'Đừng nhắc tên Lăng Phong ở đây.'], ['m06', 'nghe', 'Chưởng môn mất rồi, lửa trong điện vẫn chưa tắt.'], ['m06', 'tap', 'Tô sư tỷ một mình lo cả trăm miệng ăn.'], ['m06', 'kinh', 'Chép lại sổ cũ, có trang bị xé mất rồi.']]
    }],
    ngoc_hu: ['chinh', { ao: [['out_tien', '#e8eef4', '#b8c8dc', '#c9a45a'], ['out_dao', '#d8e2ec', '#8fa4bc', '#c9a45a']], lao: ['npc_elder', '#d8dfe8', '#e2c078', '#4a6a8e'], loi: { gac: ['Côn Luân không tiếp kẻ không có căn cơ.'], giang: ['Thiên mệnh có số. Đừng cãi với số.', 'Xiển giáo thu người, trước xem căn, sau xem đức.'] } }],
    xien_giao: ['chinh', { ao: [['out_dao', '#dfe6ee', '#8fa4bc', '#6a86a8'], ['out_tien', '#eef2f6', '#a8bcd0', '#6a86a8']], lao: ['npc_elder', '#c8d4e2', '#e2c078', '#4a6a8e'], loi: { gac: ['Đây là biệt viện Xiển Giáo. Xin xưng danh.'], giang: ['Nguyên Thủy sư tổ dạy: thuận trời thì sống.', 'Đừng tranh với Tiệt Giáo. Họ đông, ta đúng.'] } }],
    nhan_giao: ['chinh', { ao: [['out_dao', '#e8e2d0', '#6a6458', '#3a3a44'], ['out_scholar', '#d8d0ba', '#6a6458', '#3a3a44']], lao: ['npc_elder', '#d8cfb8', '#3a3a44', '#6a6458'], loi: { giang: ['Vô vi không phải là không làm gì.', 'Thái Thanh sư tổ dạy ba câu, quên hai cũng được.'], tap: ['Chậm hơn nữa? Ta sắp ngủ rồi.'] } }],
    ngu_trang: ['chinh', { ten: { ruong: 'Đạo đồng coi vườn', dt: 'Đạo đồng' }, ao: [['out_moc', '#6f8f5a', '#e8e0b8', '#8a6a3a'], ['out_dao', '#8a9f72', '#e8e0b8', '#8a6a3a']], lao: ['npc_elder', '#5f7a4a', '#e2c078', '#8a6a3a'], loi: { ruong: ['Đủ ba mươi quả. Ta đếm rồi, đừng nhìn nữa.', 'Lại có kẻ trộm quả thì sư phụ lật núi mất.'], gac: ['Con khỉ kia mà tới nữa thì đóng cửa ngay!'], quet: ['Nhân Sâm quả rụng là chui xuống đất, quét làm gì.'] } }],
    ban_co_dien: ['the', { ten: { dt: 'Vu tộc', giang: 'Đại Vu', gac: 'Vu binh' }, ao: [['out_tribal', '#7a4a34', '#d8a83e', '#3a2a20'], ['out_brawler', '#8a5a3c', '#d8b06a', '#3a2a20']], loi: { giang: ['Phụ thần ngã xuống, lưng người thành núi.', 'Vu tộc không cầu trời. Trời là do cha ta dựng.'], gac: ['Đi nhẹ thôi. Phụ thần đang nằm.'] } }],
    bat_canh: ['dan', { gai: 0.3, ao: [['out_dao', '#cbb48a', '#fff0c8', '#7a4a2c'], ['out_scholar', '#d8c49a', '#fff4d8', '#7a4a2c']], lao: ['npc_elder', '#c9a45a', '#fff0c8', '#7a4a2c'], loi: { lo: ['Lò này của Thái Thanh Thánh Nhân. Tay phải sạch.', 'Cửu chuyển, thiếu một chuyển là thuốc độc.'], ho: ['Chậm. Chậm nữa. Chậm mới là nhanh!'] } }],
    dao_tri: ['dan', { ten: { dt: 'Tiên nga', gac: 'Dao Trì hộ vệ', khao: 'Chưởng Sự Dao Trì', dan: 'Tiên nga dẫn đường', quet: 'Tiên nga quét hoa', ruong: 'Tiên nga trồng sen' }, gai: 0.9, loi: { gac: ['Phẩm thấp thế này mà đòi gặp Thánh Mẫu?', 'Đi khẽ, sen đang ngủ.'], tap: ['Thánh Mẫu đứng bên ao từ sáng, đừng ồn.', 'Tay áo ta lại vướng rồi.'], giang: ['Ngồi xuống bên ao, đừng vội.', 'Sáu dòng rồi cũng chảy về một.'], nghe: ['Thánh Mẫu nhìn mặt ao, là nhìn ai vậy?'] },
        nho: [['f', 'Bích Hà Tiên Tử', 'k|Mẹ nó giấu nó trong sọt quặng Tiên Khoáng.', 't|Giám binh không thấy sao?', 'k|Thấy. Có một người quay mặt đi.', 't|Linh căn thế nào?', 'k|Đơn Thủy. Sen quanh ao nở hết rồi kìa.', 't|Thánh Mẫu sẽ muốn tự tay bế nó.'], ['f', 'Vân Thường Tiên Tử', 'k|Nó theo cột sáng phi thăng rơi lên. Mẹ nó tan rồi.', 't|Ôm con mà phi thăng?', 'k|Bà ấy chắn hết sét. Nó không xước một chỗ nào.', 't|...Linh căn?', 'k|Ngũ linh căn. Tạp. Nhưng nó sống.', 't|Vậy là quý rồi. Đưa nó vào chỗ ấm.'], ['m', 'Thanh Hư Tán Nhân', 'k|Tiên tử nhận giúp. Ta sống một mình, không biết ru.', 't|Nhặt được ở đâu?', 'k|Bên Thiên Hà. Có con cá chép đội nó lên bờ.', 't|Song linh căn, Thủy Mộc. Hợp nước Dao Trì.', 'k|Nó tên gì cũng được, đừng đặt là Cá.']] }],
    oa_giao: ['dan', { gai: 0.7, ten: { dt: 'Miếu chúc', giang: 'Đại Miếu Chúc' }, ao: [['out_dancer', '#c98a5a', '#f4e6c8', '#6a4a36'], ['out_moc', '#7a9460', '#f0e6c0', '#6a4a36']], loi: { giang: ['Người nặn bằng đất, nên người mới biết mềm.'], tap: ['Tượng đất kia vừa chớp mắt thì phải!'] } }],
    oa_hoang: ['dan', { gai: 0.8, ten: { dt: 'Thị nữ Oa Hoàng' }, ao: [['out_moc', '#5f9a7a', '#e8f0c8', '#c9a45a'], ['out_dancer', '#8fc4a8', '#f4f8e0', '#c9a45a']], loi: { giang: ['Vá trời xong, Nương Nương nghỉ có một ngày.'] } }],
    tay_giao: ['phat', { loi: { quet: ['Thôi thu hương hỏa rồi, sân vắng mà sạch hơn.', 'Bụi ở sân dễ quét. Bụi trong lòng mới khó.'], gac: ['A Di Đà Phật. Thí chủ xin mời.', 'Đừng đào đất ở đây. Dưới đó còn tro cũ.'] } }],
    kiem_trung: ['kiem', { loi: { gac: ['Ba ngàn thanh kiếm nằm đây. Đừng giẫm.'], quet: ['Quét khẽ thôi, kiếm đang ngủ.'], dem: ['Nghe kìa... kiếm đang gọi nhau.'] } }],
    tru_tien: ['kiem', { loi: { gac: ['Đài này chém tiên. Ngươi là tiên à?'], quet: ['Kiếm khí nghìn năm, quét mãi chưa hết.'] } }],
    thien_kiem: ['kiem', { loi: { giang: ['Vết chém ba vạn dặm. Người chém đã quên vì sao.'] } }],
    tiet_giao: ['kiem', { ao: [['out_martial', '#5f8aa8', '#e8d4a4', '#2e3a4c'], ['out_tribal', '#6a7a8a', '#d8b06a', '#2e3a4c'], ['out_dao', '#7a9ab4', '#e8d4a4', '#2e3a4c']], loi: { gac: ['Người hay yêu đều vào được. Rút kiếm ra đã.'], giang: ['Đạo có năm mươi, trời giữ bốn chín. Ta giành một.'] }, khao: { 0: ['Không sao, đá chê chứ giáo chủ không chê. Vào!'] }, nhanhet: 1 }],
    bich_du: ['kiem', { ao: [['out_martial', '#4a7a9a', '#e2c078', '#2e3a4c'], ['out_tien', '#a8c8dc', '#fff4d8', '#2e3a4c']], loi: { giang: ['Đạo có năm mươi, trời giữ bốn chín. Ta giành một.'], gac: ['Vạn tiên tới chầu, ngươi là người thứ mấy?'] }, nhanhet: 1 }],
    thiet_cot: ['the', { loi: { ren: ['Quặng dưới mỏ càng sâu càng cứng.'], gac: ['Vào thì vào. Đừng dựa cột, cột yếu lắm.'] } }],
    bat_hoang: ['the', { ten: { dt: 'Đấu nô thoát xích', giang: 'Lão đấu sĩ', gac: 'Kẻ canh đấu trường' }, loi: { giang: ['Xích đứt rồi, mà cổ chân ta vẫn nhớ nó.', 'Không ai ở đây có số. Gọi nhau bằng tên.'], gac: ['Ở đây không có chủ. Vào đi.'], xem: ['Đánh hay lắm, số bốn... à không, A Ngưu!'] } }],
    thanh_the: ['the', {}], bat_diet: ['the', { loi: { gac: ['Nhẹ chân. Vị thần này chưa chịu chết.'] } }],
    huyen_phap: ['phap', { loi: { gac: ['Con nhà thế gia nào? Thiếp mời đâu?'], tap: ['Cha ta quyên cả tòa lầu, sao ta vẫn phải tập?', 'Lông mày ta cháy mất rồi.'] } }],
    thai_ho: ['phap', { ten: { dt: 'Thư lại tiên', giang: 'Các Chủ Thái Hư', gac: 'Thiên binh giữ các' }, loi: { gac: ['Cửa khép hờ, chứ không phải mở.'], doc: ['Có kệ sách bị xóa tên. Ai xóa nhỉ?'] } }], phap_gioi: ['phap', {}],
    huyet_sat: ['ma', { truyen: [['!m06', 'tuan', 'Kẻ pha trà bên Thanh Vân lại gửi tin về.'], ['!m06', 'giang', 'Ma Uyên sắp mở. Khi ấy trời cũng phải đỏ.']] }],
    thanh_ma: ['ma', { ten: { dt: 'Tu La chúng', gac: 'A Tu La vệ', giang: 'Tu La Vương' }, ao: [['out_ma', '#8a1a22', '#2a1018', '#d8a83e'], ['foe_a_tu_la', '#6a2030', '#d8a83e', '#2a1018']], loi: { gac: ['Thánh Nhân cũng phải vòng đường khác.'] } }],
    ma_vuc: ['ma', { ten: { dt: 'Ma tu', gac: 'Vô Thiên vệ', giang: 'Vô Thiên Ma Tôn' }, loi: { giang: ['Vũ trụ của ta tắt rồi. Ta đi tắt của kẻ khác.'] } }],
    u_minh: ['nguc', {}],
    van_thu: ['yeu', { ten: { gac: 'Hổ vệ' }, loi: { gac: ['Hiểu tiếng thú thì sống. Không hiểu thì chạy.'] } }],
    yeu_ha: ['yeu', { loi: { gac: ['Sông này chưa cúi đầu trước ai bao giờ.'], giang: ['Thiên Đình gọi ta là yêu. Ta gọi họ là hàng xóm xấu.'] } }], van_yeu: ['yeu', { loi: { giang: ['Người với yêu, Nương Nương nặn cùng một nắm đất.'] } }], yeu_tinh: ['yeu', { loi: { com: ['Sao hôm nay hơi sống.'], giang: ['Nuốt một ngôi sao, phải trả lại một bầu trời.'] } }]
};
/* Chuyện đứa bé ở các giới trên, dùng khi môn phái không có chuyện riêng của mình */
const TONG_NHO_GIOI = {
    tien: [['f', 'Bích Hà Tiên Tử', 'k|Nó theo cột sáng phi thăng rơi lên. Mẹ nó tan rồi.', 't|Ôm con mà phi thăng?', 'k|Bà ấy chắn hết sét. Nó không xước một chỗ nào.', 't|Linh căn thế nào?', 'k|Ngũ linh căn. Tạp. Nhưng nó sống.', 't|Vậy là quý rồi. Bế vào trong.'], ['m', 'Thanh Hư Tán Nhân', 'k|Con của tiên nô, giấu trong sọt quặng ba tháng.', 't|Thiên Đình mà biết thì phiền.', 'k|Nên ta mới mang tới đây chứ không về nhà.', 't|Linh căn gì?', 'k|Đơn Kim. Xiềng chạm vào nó là gỉ.', 't|...Ghi vào sổ là nhặt ngoài cổng.']],
    thanh: [['m', 'Thái Ất Kim Tiên', 'k|Trong đóa sen đá Lôi Trạch, sét đánh mới nở.', 't|Trời sinh đất dưỡng?', 'k|Chưa mở mắt đã biết nghe đạo. Giảng sai là nó khóc.', 't|Linh căn?', 'k|Đơn Hỏa, sạch không một vệt.', 't|Vậy từ mai ta phải giảng cho cẩn thận.'], ['f', 'Linh Bảo Nữ Tiên', 'k|Dưới Thánh Thị có người đổi nó lấy một viên đan.', 't|Ai đổi?', 'k|Cha nó. Đổi xong thì ngồi khóc ngoài chợ.', 't|Ngươi trả lại đan chứ?', 'k|Ta cho ông ấy cả bình. Đứa bé thì không trả.', 't|Ngũ linh căn... Không sao. Vào đi.']],
    thien: [['m', 'Du Giới Chân Quân', 'k|Vũ trụ của nó vừa tắt. Ta tới muộn một nhịp thở.', 't|Còn lại mỗi nó?', 'k|Còn nó với một câu hát. Nó khóc theo đúng điệu ấy.', 't|Linh căn gì?', 'k|Có năm thứ, mà không thứ nào của giới này.', 't|Học thuộc câu hát đi. Lớn lên nó sẽ hỏi.']]
};

/* ---------- 3. dựng một tông môn ---------- */
function tongStyle(loc) {
    const [k, own] = TONG_NOI[loc.id] || [{ kiem: 'kiem', the: 'the', ma: 'ma', phap: 'phap', yeu: 'yeu' }[loc.path] || 'chinh', {}], goc = TONG_KIEU.chinh, base = TONG_KIEU[k], S = { ...goc, ...base, ...own, k };
    for (const f of ['ten', 'loi', 'khao']) S[f] = { ...goc[f], ...base[f], ...own[f] };
    S.nho = own.nho || (k !== 'chinh' && base.nho) || { tien: TONG_NHO_GIOI.tien, thanh: TONG_NHO_GIOI.thanh, thien: TONG_NHO_GIOI.thien}[loc.world] || goc.nho;
    const xong = id => (state.questDone || []).includes(id); (own.truyen || []).forEach(([q, key, t]) => { if (q[0] === '!' ? !xong(q.slice(1)) : xong(q)) S.loi[key] = [...(S.loi[key] || []), t]; });
    return S;
}

NhipSong.makers.push(N => {
    const loc = N.loc; if (N.room || loc.type !== 'sect' || loc.world === 'am') return;
    const S = tongStyle(loc), T = S.ten, P = N.P, { cx, cy } = P, R = Math.PI, pick = NhipSong.pick, rnd = (a, b) => a + Math.random() * (b - a), ma = S.k === 'ma', nguc = S.k === 'nguc';
    N.quiet();
    const bac = loc.world === 'pham' && (loc.minR || 0) < 9 ? [0, 3, 5, 8] : { pham: [9, 11, 14, 18], tien: [10, 12, 15, 18], thanh: [19, 20, 21, 22], thien: [23, 25, 27, 28] }[loc.world] || [31, 31, 31, 31];
    const noi = k => () => pick(S.loi[k] || ['...']), gan = (a, r = 620) => { const p = ActionField.player; return p && Math.hypot(p.x - a.x, p.y - a.y) < r; }, bao = (a, t) => { if (a && t && !a.hide && gan(a)) NhipSong.say(a, t, true); };
    const TOC = ['#1b1b22', '#2a1e16', '#22202c', '#3a2a20'], full = (s, b) => (s === 'npc_elder' ? `npc_elder_${b}` : s);
    const mac = (i, sex) => { const [s, robe, trim, sash] = S.ao[i % S.ao.length], b = sex || (N.rand() < (S.gai ?? 0.42) ? 'f' : 'm'); return N.look(full(s, b), b, robe, s === 'out_ma' ? '#d8d4e0' : TOC[i % 4], trim, sash); };
    const lao = (b = 'm') => N.look(full(S.lao[0], b), b, S.lao[1], '#e8e4da', S.lao[2], S.lao[3]), dan = (s, b, robe, i = 0) => N.look(s, b, robe, TOC[i % 4], '#d8c8a0', '#5a4a3a');
    const lich = (rows, khac = 'ngu') => (h, a) => { const t = (h + (a.lech || 0) + 24) % 24; for (const [x, y, k] of rows) if (N.within(t, x, y)) return k; return khac; };
    const dat = (x, y) => N.spot(x, y, 12);

    /* Nhà cửa và lối đi có sẵn của bố cục */
    const nha = sceneState.decor.filter(d => ['hall', 'house', 'pagoda', 'skull'].includes(d.kind) && Math.hypot(d.x - cx, d.y - cy) < 1500), cuaCua = d => dat(d.x, d.y + (d.foot || 0) + 22), dien = nha.filter(d => d.kind === 'hall').sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0] || nha[0];
    const cua = nha.length ? nha.map(cuaCua) : [dat(cx, cy - 420)], cuaDien = dien ? cuaCua(dien) : cua[0], gan1 = a => cua.reduce((p, c) => (Math.hypot(c[0] - a.x, c[1] - a.y) < Math.hypot(p[0] - a.x, p[1] - a.y) ? c : p));
    const cong = sceneState.decor.find(d => ['gate', 'paifang', 'citygate'].includes(d.kind) && Math.abs(d.x - cx) < 60), congY = (cong ? cong.y + (cong.foot || 0) : cy + 520), ngoai = (dx = 0) => [cx + dx, SCENE_H - 74];
    const veNha = a => [{ go: gan1(a) }, { do: 'hide', s: 900 }];
    const san = [[-600, 40], [-330, -330], [40, -390], [360, -330], [620, 60], [40, 300], [-420, 180], [420, 190]].map(([x, y]) => { for (let i = 0; i < 60; i++) { const w = i * 2.4, d = 22 * Math.sqrt(i), p = dat(cx + x + Math.cos(w) * d, cy + y + Math.sin(w) * d); if (!sceneState.spots.some(q => Math.abs(q.x - p[0]) < 84 && Math.abs(q.y - p[1]) < 74)) return p; } return dat(cx + x, cy + y); });

    /* Người. ngu: về phòng gần nhất rồi khuất */
    const nguoi = o => N.actor({ lech: (N.rand() - 0.5) * 0.24, home: cuaDien, ...o, plan: { ngu: veNha, ...o.plan } });
    const chao = a => { if (state.sect !== loc.id || a.hide || !gan(a, 120) || performance.now() < (a.chaoLai || 0)) return; a.chaoLai = performance.now() + 9e4; const nu = typeof playerLook === 'function' && playerLook().body === 'f'; bao(a, pick(S.loi.chao).replace(/ư huynh/g, nu ? 'ư tỷ' : 'ư huynh')); };

    /* ===== sơn môn: hai người gác, bốn canh đổi một lần ===== */
    const dem = h => N.within(h, 19, 5.4);
    [0, 1].forEach(ca => [-1, 1].forEach((s, i) => {
        const cho = dat(cx + s * 108, congY + 26);
        nguoi({ name: T.gac, ring: bac[0] + 1, look: nguc ? N.look('foe_nguc_tot', 'm', '#4a4a58') : mac(ca * 2 + i, i && S.gai ? 'f' : 'm'), pace: 1.35, when: h => (Math.floor(h / 4) % 2 === ca ? 'gac' : 'ngu'), plan: {
            gac: a => (a.fresh ? [{ go: dat(cho[0] + s * 46, cho[1] + 12) }, { do: 'raise', s: 1.6, fix: 1, face: s < 0 ? 0 : R, say: S.loi.doi[0], p: 1 }, { do: 'idle', s: 5, face: s < 0 ? 0 : R }] : [{ go: cho }, { do: 'idle', s: 9, face: R / 2, carry: dem(N.hour()) ? 'den' : null, say: noi('gac'), p: 0.4 }]),
            ngu: a => (a.fresh ? [{ do: 'idle', s: 8 + i * 2, face: R / 2 }, { do: 'raise', s: 1.6, face: s < 0 ? 0 : R, say: pick(S.loi.doi.slice(1)), p: 1 }, ...veNha(a)] : veNha(a))
        } });
    }));

    /* ===== chia khu: né bãi luyện bay, né cả phần cao của nhà, cổng và tán cây che khuất phía sau ===== */
    const che = [], than = (d, kw, kh) => { const w = d.w * kw, h = d.w * sceneryRatio(d.kind) * kh; che.push({ x: d.x, y: d.y + (d.foot || 0) - h / 2, w, h, cay: kw < 0.9 }); };
    sceneState.decor.forEach(d => { if (!d.w || Math.hypot(d.x - cx, d.y - cy) > 2100) return; if (['hall', 'house', 'pagoda', 'skull', 'pavilion', 'gate', 'paifang', 'icespire'].includes(d.kind)) than(d, 0.94, 0.92); else if (d.w >= 90) { than(d, 0.56, 0.74); che.push({ x: d.x, y: d.y - 8, w: 44, h: 30 }); } }); sceneState.spots.forEach(q => che.push({ x: q.x, y: q.y + 24, w: 130, h: 70, cay: 2 }));
    const bay = typeof BayGround !== 'undefined' && BayGround.at; if (bay) N.taken.push({ x: bay.x, y: bay.y, w: 700, h: 430 }); N.taken.push({ x: cx, y: cy - 20, w: 470, h: 330 }, { x: cx, y: cy + 380, w: 150, h: 560 }, { x: cx, y: cy - 480, w: 130, h: 420 });
    /* Thử lần lượt các điểm gần sân trước, hết chỗ mới ra xa; gan: thà để cây che bớt còn hơn ở xa cổng */
    const khu = (w, h, gan, ...diem) => {
        const thuMot = (x, y, k, reach, cay) => { const l = che.filter(c => cay > 1 || !c.cay || (cay && c.cay !== 2)), n0 = N.taken.length; N.taken.push(...l); const a = N.area(x, y, w * k, h * k, reach); N.taken.splice(n0, l.length); return a; };
        for (const [k, reach, cay] of [[1, 260, 2], [0.86, 330, 2], [0.86, 330, 1], ...(gan ? [[0.86, 300, 0]] : []), [1, 1000, 1], [0.86, 1300, 1], [0.8, 1500, 0], [0.7, 1500, 0]]) for (const [x, y] of reach < 900 ? diem : diem.slice(0, 1)) { const a = thuMot(cx + x, cy + y, k, reach, cay); if (a) return a; }
        return null;
    };
    const du = !nguc, side = dien && dien.x < cx ? 1 : -1;
    const B = du && khu(500, 176, 1, [-430, 370], [430, 370], [-520, 60], [520, 60], [-330, 560], [330, 560]), V = khu(480, 246, 1, [440, 330], [-440, 330], [800, 60], [-800, 60]), G = khu(440, 236, 0, [side * 720, -300], [-side * 720, -300], [0, -640], [side * 900, 0]);
    const RU = du && !ma && khu(420, 190, 0, [-930, 130], [930, 130], [-900, 480]), LO = du && khu(330, 150, 0, [900, 120], [-900, 120], [900, -260], [900, 480]), C = khu(260, 130, 0, [-side * 640, -330], [side * 640, -330], [-side * 860, -40]);
    const TOI = ma ? 'brightness(.62) saturate(1.2) hue-rotate(-18deg)' : '', phu = (k, x, y, w, o) => N.prop(k, x, y, w, { f: TOI, ...o });

    /* ===== tuần đêm / ban ngày gánh củi; ma giáo thì áp giải huyết nô ===== */
    const vong = i => san.map((p, k) => ({ go: san[(k + i) % san.length], carry: 'den', say: noi('tuan'), p: 0.22, v: 0.8 }));
    if (ma) {
        const cai = nguoi({ name: T.dan, ring: bac[0] + 2, lead: 1, look: N.look('foe_nguc_tot', 'm', '#3a1a22'), home: san[0], pace: 0.62, when: lich([[4, 21.5, 'ap']]), plan: { ap: () => { const l = [san[0], san[1], san[4], san[5]]; return l.flatMap(p => [{ go: p }, { do: 'raise', s: 2, say: ['Đi nhanh lên!', 'Đứa nào ngã thì kéo theo.'], p: 0.5 }]); } } });
        for (let i = 0; i < N.many(4); i++) nguoi({ name: T.cui, follow: cai, gap: 58 + i * 42, chain: 1, carry: i % 2 ? 'cui' : 'bao', look: N.look(i % 2 ? 'job_mo' : 'foe_huyet_no', i % 3 ? 'm' : 'f', '#6a4a44', '#33291f', '#4a2a2a', '#5a2a2a', { skin: '#d8b09c' }) });
        const tuan = nguoi({ name: T.tuan, ring: bac[0] + 2, lead: 1, look: mac(1), home: san[2], when: lich([[21, 5, 'tuan']]), plan: { tuan: () => vong(2) } }); nguoi({ name: T.tuan, ring: bac[0] + 1, follow: tuan, gap: 44, carry: 'den', look: mac(2) });
    } else {
        const tuan = nguoi({ name: T.tuan, ring: bac[0] + 1, lead: 1, look: nguc ? N.look('foe_nguc_tot', 'm', '#4a4a58') : mac(0), home: san[5], when: lich([[20.4, 5, 'tuan'], [6.2, 11, 'cui'], [13, 17, 'cui']]), plan: {
            tuan: () => vong(0), cui: () => (nguc ? vong(1).map(s => ({ ...s, carry: null })) : [{ go: ngoai(150) }, { do: 'idle', s: 3 }, { go: san[5], carry: 'cui', v: 0.72, say: noi('cui'), p: 0.5 }, { go: cua[cua.length - 1], carry: 'cui', v: 0.72 }, { do: 'idle', s: 2, say: noi('cui') }]) } });
        nguoi({ name: T.tuan, ring: bac[0], follow: tuan, gap: 48, look: nguc ? N.look('foe_nguc_tot', 'm', '#4a4a58') : mac(1), tick: a => { a.carry = tuan.carry; } });
    }

    /* ===== trưởng lão giảng đạo, cũng là người ra đón khách ===== */
    const KHACH = [8.2, 11.6, 14.6, 17.1], coKhach = h => KHACH.findIndex(t => N.within(h, t, t + 0.94)), bucY = G ? G.y - G.h / 2 + 96 : 0, tDon = dat(cuaDien[0] + 62, cuaDien[1] + 62), daoChoi = a => [{ go: pick(san), v: 0.7 }, { do: 'idle', s: 5, say: noi('giang'), p: 0.4 }, { go: cuaDien, v: 0.7 }, { do: 'hide', s: 34 }];
    const gioGiang = ma ? [[18, 23, 'giang']] : [[4.9, 7.1, 'giang'], [18.2, 20.4, 'giang']];
    const thay = nguoi({ name: T.giang, ring: bac[2], look: nguc ? N.look('foe_quy_sai', 'm', '#4a4a62') : lao('m'), lech: 0, when: (h, a) => (coKhach(h) >= 0 ? 'don' : lich([...(G ? gioGiang : []), ...(C && !ma ? [[20.6, 23.2, 'co']] : []), [7.1, 18.2, 'dao']])(h, a)), plan: {
        giang: () => [{ go: [G.x, bucY - 44] }, ...[0, 1, 2].map(() => ({ do: ma ? 'raise' : 'sit', s: 7, face: R / 2, say: noi('giang'), p: 0.8 }))], dao: daoChoi, don: () => [{ go: tDon, v: 1.3 }, { do: 'idle', s: 90, face: R }], co: () => [{ go: [C.x - 88, C.y + 32] }, { do: 'sit', s: 11, say: noi('co'), p: 0.4 }]
    } });

    /* ===== cao nhân bế trẻ về ===== */
    if (dien && !nguc) {
        const dap = dat(cuaDien[0] - 14, cuaDien[1] + 62), tu = dien.x < cx ? 1 : -1, ngay = Math.floor(Date.now() / 1440000), toi = i => a => {
            if (!a.fresh) return [{ do: 'hide', s: 90 }];
            const c = S.nho[(ngay * 4 + i + hashText(loc.id)) % S.nho.length], [b, ten, ...l] = c, k = N.look(`job_be_${b}`, b, ma ? '#4a1a26' : b === 'f' ? '#f6f4ec' : '#6f7f9e', b === 'f' ? '#2a2838' : '#e8e4da', ma ? '#b8262a' : '#d8b45a', S.ao[0][3]);
            Object.assign(a, { name: ten, look: k }); Object.assign(a.unit, { look: k, name: ten }); Object.assign(a.unit.ref, { look: k, name: ten });
            return [{ do: 'hide', s: 9, fix: 1 }, { fn: () => { a.x = dap[0] + tu * 1250; a.y = dap[1] - 330; a.lift = 300; } }, { go: dap, fly: 1, v: 5.4 }, { do: 'idle', s: 1.2, fix: 1, face: 0 }, ...l.map(t => ({ fn: () => bao(t[0] === 'k' ? a : thay, t.slice(2)), do: 'idle', s: 2.9 + t.length * 0.042, fix: 1, face: 0 })), { go: cuaDien, v: 0.6 }, { do: 'hide', s: 90 }];
        };
        N.actor({ name: S.nho[0][1], ring: bac[3], look: N.look('job_be_m', 'm', '#6f7f9e'), home: cuaDien, when: h => { const i = coKhach(h); return i < 0 ? 'x' : `v${i}`; }, plan: { x: [{ do: 'hide', s: 30 }], v0: toi(0), v1: toi(1), v2: toi(2), v3: toi(3) },
            tick: a => { if (a.step?.fly) a.lift = Math.min(300, Math.max(0, Math.hypot(dap[0] - a.x, dap[1] - a.y) - 20) * 0.46); else a.lift = 0; } });
    }

    /* ===== đệ tử: giảng đạo, luyện võ, ăn, việc riêng, đấu đôi ===== */
    const n = nguc ? 0 : N.many(12), cot = Math.ceil(n / 3), chuKy = 6.4, cap = [];
    const neo = (x, y) => (N.free(x, y, 8) ? [x, y] : dat(x, y)), choVo = i => neo(V.x - 172 + (i % cot) * (290 / Math.max(1, cot - 1)), V.y - 52 + Math.floor(i / cot) * 62), choXem = i => { const g = (i / Math.max(1, n - 4)) * R * 2 + 0.4; return dat(V.x + Math.cos(g) * V.w * 0.47, V.y + 6 + Math.sin(g) * V.h * 0.47); };
    const choNgoi = i => { const t = Math.ceil(n * 0.42), r = i < t ? 0 : 1, k = r ? i - t : i, m = r ? n - t : t, g = R * (0.1 + 0.8 * (m > 1 ? k / (m - 1) : 0.5)); return neo(G.x + Math.cos(g) * (r ? 205 : 128), bucY + 4 + Math.sin(g) * (r ? 118 : 64)); };
    /* Đều nhịp theo đồng hồ chung; đấu đôi thì hai bên lần lượt ra đòn, đỡ, rồi chạm đao */
    const nhip = a => {
        const s = a.step; if (!s || a.moving) return; const t = performance.now() / 1000;
        if (s.deu) { const q = t % 13; a.pose = q < 8.5 ? (S.phep ? 'raise' : 'work') : q < 10.6 ? 'raise' : 'idle'; a.per = 1.7; a.sync = true; a.fx = S.phep && q < 8.5 ? 'qi' : null; }
        if (s.cap) {
            const q = (t + s.cap.lech) % chuKy, b = s.ben, danh = q < 0.9 ? 0 : q >= 1.8 && q < 2.7 ? 1 : q >= 3.4 && q < 5.2 ? 2 : -1, dau = danh === 1 ? 1.8 : danh === 2 ? (q < 4.3 ? 3.4 : 4.3) : 0, k = (q - dau) / 0.9, ra = danh === b || danh === 2, P1 = ra ? 'work' : danh >= 0 && k > 0.38 && k < 0.72 ? 'hit' : 'idle', key = `${P1}${dau}`;
            if (key !== a.thu) { a.thu = key; a.seed = -t; } a.pose = P1; a.per = 0.9; a.sync = false; a.face = b ? R : 0; a.x = s.o[0] + (b ? -1 : 1) * (danh < 0 ? 0 : ra ? Math.sin(R * k) * 20 : -Math.sin(R * k) * 9); a.y = s.o[1];
        }
        chao(a);
    };
    const datCap = (c, b, i) => { const o = [V.x - 105 + c * 210 + (b ? 36 : -36), V.y + 8 + c * 18]; return [{ go: o }, { do: 'idle', s: 12, cap: cap[c], ben: b, o, say: noi('dau'), p: 0.4 }]; };
    if (V && n) for (const c of [0, 1]) { const x = V.x - 105 + c * 210, y = V.y + 8 + c * 18; cap[c] = { lech: c * 2.3 }; N.prop('', x, y, 60, { up: 40, draw: (g, o, now) => { const q = (now / 1000 + cap[c].lech) % chuKy, k = q >= 3.4 && q < 5.2 ? ((q - 3.4) % 0.9) / 0.9 : 0; if (k < 0.4 || k > 0.75 || !NhipSong.actors.some(a => a.step?.cap === cap[c] && !a.moving)) return; const f = 1 - (k - 0.4) / 0.35; SCENERY_PEN.glow(g, x, y - 34, 40 * f, '255,240,190', 0.9 * f); g.strokeStyle = `rgba(255,250,220,${f})`; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const w = i * 1.05 + c, r0 = 10 + (1 - f) * 20; g.beginPath(); g.moveTo(x + Math.cos(w) * r0, y - 34 + Math.sin(w) * r0); g.lineTo(x + Math.cos(w) * (r0 + 9), y - 34 + Math.sin(w) * (r0 + 9)); g.stroke(); } } }); }
    const gioDt = ma ? [[18, 23, 'giang'], [23, 2.5, 'vo'], [9, 13, 'vo'], [13, 14, 'com'], [14, 15.6, 'dauA'], [15.6, 17, 'dauB'], [17, 18, 'viec']] : [[5, 7, 'giang'], [7, 11, 'vo'], [11, 12.4, 'com'], [12.4, 14, 'viec'], [14, 15.6, 'dauA'], [15.6, 17, 'dauB'], [17, 18.3, 'viec'], [18.3, 20.3, 'giang'], [20.3, 23.6, 'toi']];
    for (let i = 0; i < n; i++) {
        const xem = V && n > 4 ? choXem(i) : san[i % 8], dau = f => () => { const j = (i - f + n) % n; return j < 4 && n >= 4 ? datCap(j >> 1, j & 1, i) : [{ go: xem }, { do: j % 3 ? 'idle' : 'sit', s: 7, face: Math.atan2(V.y - xem[1], V.x - xem[0]), say: noi('xem'), p: 0.4 }]; };
        const thien = () => [{ go: san[(i * 3) % 8] }, { do: 'sit', s: 30, fx: 'qi', say: noi('dem'), p: 0.3 }];
        const viec = () => [[{ go: pick(san), v: 0.55, carry: 'sach', say: noi('doc'), p: 0.4 }, { do: 'idle', s: 5, carry: 'sach', say: noi('doc'), p: 0.4 }], thien(), [{ go: pick(san) }, { do: 'idle', s: 1.5 }, { go: pick(cua), v: 0.8, carry: ma ? 'bao' : 'ganhnuoc' }, { do: 'idle', s: 2 }], [{ go: pick(san), v: 0.6, carry: 'cuon' }, { do: 'sit', s: 9, say: noi('doc'), p: 0.3 }]][i % 4];
        nguoi({ name: T.dt, nameR: 58, ring: bac[0] + (i % 5 === 0 ? 1 : 0), look: mac(i), tick: nhip, when: lich(gioDt), plan: {
            giang: () => (G ? [{ go: choNgoi(i) }, { do: ma ? 'bow' : 'sit', s: 14, face: -R / 2, say: noi('nghe'), p: 0.14 }] : thien()), vo: () => (V ? [{ go: choVo(i) }, { do: 'idle', s: 16, face: 0, deu: 1, say: noi('tap'), p: 0.22 }] : viec()),
            com: a => [...(a.fresh ? [{ go: cua[i % cua.length] }, { do: 'idle', s: 2 }] : []), { go: xem, carry: 'bat' }, { do: 'sit', s: 20, carry: 'bat', say: noi('com'), p: 0.3 }], viec, dauA: V ? dau(0) : viec, dauB: V ? dau(4) : viec, toi: a => (i % 4 === 1 ? thien() : veNha(a))
        } });
    }
    if (V && !nguc) {
        phu('tl_san', V.x, V.y + V.w * 0.245 + 4, V.w, { flat: 1 }); [-1, 1].forEach(s => phu(ma && s > 0 ? 'tl_coc' : 'tl_gia', V.x + s * 120, V.y - V.h * 0.42, ma && s > 0 ? 44 : 96)); [-0.7, 0.75].forEach(k => phu('tl_moc', V.x - V.w * 0.45, V.y + V.h * 0.36 * k, 46));
        if (n) nguoi({ name: T.dau, ring: bac[1], look: N.look(S.k === 'the' ? 'out_brawler_m' : S.phep ? 'out_scholar_m' : ma ? 'out_assassin_m' : 'out_martial_m', 'm', S.lao[1], '#2c2a30', S.lao[2], S.lao[3]), lech: 0, tick: a => { nhip(a); if (a.step?.ho && !a.moving) { const c = Math.floor(performance.now() / 6500); if (c !== a.nhipCu) { a.nhipCu = c; bao(a, noi('ho')()); } } }, when: lich(ma ? [[23, 2.5, 'vo'], [9, 13, 'vo'], [14, 17, 'dau']] : [[6.9, 11, 'vo'], [11, 12.4, 'dao'], [14, 17, 'dau'], [17, 20, 'dao']]), plan: {
            vo: [{ go: [V.x + 186, V.y + 8] }, { do: 'idle', s: 20, face: R, deu: 1, ho: 1 }], dau: [{ go: [V.x, V.y - 56] }, { do: 'idle', s: 6, face: R / 2, say: noi('ho'), p: 0.5 }], dao: daoChoi } });
    }
    if (G) {
        phu('tl_buc', G.x, bucY, 190, { flat: 1, name: '' });
        if (!nguc) for (let i = 0; i < n; i++) { const [x, y] = choNgoi(i); phu('phu_bodoan', x, y + 11, 48, { flat: 1 }); }
        if (ma) [-1, 1].forEach(s => { phu('tl_coc', G.x + s * 128, bucY - 20, 44, { f: '' }); }); else if (S.thu) [-1, 1].forEach(s => N.prop('tl_dodang', G.x + s * 134, bucY - 14, 56)); else if (!nguc) [-1, 1].forEach(s => N.prop('phu_luhuong', G.x + s * 112, bucY - 8, 34));
    }

    /* ===== Bái Nhập Đài ===== */
    if (B) baiNhap();
    function baiNhap() {
        const d = B.x < cx ? -1 : 1, dx = B.x + d * 84, dy = B.y + 34, banX = B.x + d * 206, da = { giu: null, den: 0, hien: null }, thoiHien = 6.6, gioThu = [[7, 11, 'thu'], [13, 16, 'thu']], thuDo = lich(gioThu, 'nghi');
        const Q = { list: [], t: 0, get time() { return da.giu && performance.now() < da.den ? 1e9 : 0.6; }, at: i => [dx - d * (94 + i * 60), dy + 18 + (i % 2) * 7, d > 0 ? 0 : R], done(a) { da.giu = a; da.den = performance.now() + 24000; } }, buong = a => { if (da.giu === a) da.giu = null; };
        if (ma) phu('tl_huyet', dx, dy + 44, 190, { flat: 1, f: '', name: '' }); else { N.prop('phu_tham', dx, dy + 44, 210, { flat: 1 }); N.prop('tl_da', dx, dy, 92, { name: T.da }); }
        phu('tl_ban', banX, B.y + 18, 118); [-1, 1].forEach(s => N.prop(ma ? 'brazier' : 'lantern', B.x + s * B.w * 0.47, B.y - 44, ma ? 56 : 46));
        N.prop('', dx, dy, 300, { up: 2, draw: (g, o, now) => tongDa(g, dx, dy, da.hien, now, ma, thoiHien) });

        const khao = nguoi({ name: T.khao, ring: bac[2], look: lao(ma || S.gai > 0.6 ? 'f' : 'm'), lech: 0, when: lich([...gioThu.map(([a, b]) => [a - 0.4, b, 'thu']), ...(C && !ma ? [[20.6, 23.2, 'co']] : []), [6, 18, 'dao']]), plan: { thu: [{ go: [banX, B.y - 8] }, { do: 'idle', s: 8, face: d > 0 ? R : 0 }], dao: daoChoi, co: () => [{ go: [C.x - 12, C.y + 32] }, { do: 'sit', s: 13, say: noi('co'), p: 0.4 }] } });
        /* Người dẫn: hễ có người đỗ thì đưa vào trong điện */
        const choDan = dat(dx + d * 46, dy + 52), dan1 = nguoi({ name: T.dan, ring: bac[0] + 1, lead: 1, look: ma ? N.look('foe_nguc_tot', 'm', '#3a1a22') : mac(1, 'f'), viec: null, when: (h, a) => (a.viec ? 'dan' : lich(gioThu)(h, a)), plan: { thu: [{ go: choDan }, { do: 'idle', s: 5, face: d > 0 ? R : 0 }], dan: a => (a.viec === 2 ? [{ fn: () => { a.viec = null; } }, { do: 'idle', s: 0.1 }] : [{ do: 'raise', s: 1.6, say: noi('dan'), p: 1 }, { go: cuaDien, v: 1.1 }, { fn: () => { a.viec = 2; } }, { do: 'idle', s: 1.5 }]) } });

        const TRAN = loc.world === 'pham' && !S.thu, HANH = Object.keys(NGO_COLORS), xepHang = [];
        const LOAI = ma ? [['Kẻ liều mạng', 'foe_bandit'], ['Sát thủ mất chủ', 'out_assassin'], ['Kẻ bị đuổi khỏi tông', 'out_martial'], ['Con nợ', 'out_peasant'], ['Kẻ tìm đường báo thù', 'out_brawler']]
            : S.thu ? [['Con lai', 'out_peasant', 1], ['Yêu non mới hóa hình', 'out_tribal', 1], ['Yêu lang thang', 'out_brawler'], ['Kẻ có tai thú', 'out_tribal'], ['Con lai', 'out_peasant', 1]]
                : TRAN ? [['Bé con', 'out_peasant', 1], ['Thư sinh thi trượt', 'out_scholar'], ['Nông phu', 'out_peasant'], ['Bé con', 'out_peasant', 1], ['Thôn nữ', 'out_peasant'], ['Người bán củi', 'out_brawler'], ['Lão nông sáu mươi tuổi', 'out_peasant']]
                    : [['Tán tu', 'out_dao'], ['Đứa nhỏ phi thăng theo mẹ', 'out_dao', 1], ['Tiên nô thoát mỏ', 'job_mo'], ['Kẻ phi thăng muộn', 'out_peasant'], ['Tiên đồng', 'out_tien', 1], ['Du hiệp', 'out_martial']];
        const TENBE = ['Tiểu Đậu', 'Cu Tí', 'A Man', 'Bé Na', 'Tiểu Mễ', 'Thạch Đầu', 'Bé Lúa', 'A Cẩu'], VAI = ['#a86a4a', '#7a8a5a', '#6a7a9a', '#a88a52', '#8a5a6a', '#5f7f7a'];
        const doi = (a, name, look, scale = 1) => { a.name = name; a.look = look; a.scale = scale; a.unit.look = a.unit.ref.look = look; a.unit.name = a.unit.ref.name = name; };
        const moi = a => { /* người mới tới xếp hàng */
            const [ten, s, be] = pick(LOAI), nu = /nữ/.test(ten) ? 'f' : /phu|sinh|lão|Lão/.test(ten) ? 'm' : Math.random() < 0.45 ? 'f' : 'm', kem = be && a.kem && (a.kem.viec === 'an');
            a.be = !!be; a.gia = /Lão/.test(ten); a.chain = 0; doi(a, be ? pick(TENBE) : ten, N.look(s, nu, pick(VAI), a.gia ? '#d8d4c8' : pick(TOC), '#d8c8a0', '#5a4a3a'), be ? 0.68 : 1); a.coNguoi = kem;
            if (kem) { const me = Math.random() < 0.6; doi(a.kem, me ? `Mẹ ${a.name}` : `Cha ${a.name}`, N.look('out_peasant', me ? 'f' : 'm', pick(VAI), pick(TOC))); a.kem.me = me; a.kem.follow = a; a.kem.x = a.x; a.kem.y = a.y; a.trail.length = 0; }
        };
        /* Đơn linh căn hiếm, ngũ linh căn nhiều, phần lớn người phàm không có gì */
        const quay = () => { const r = Math.random(), m = r < 0.4 ? 0 : r < 0.47 ? 1 : r < 0.57 ? 2 : r < 0.7 ? 3 : r < 0.84 ? 4 : 5; return [...HANH].sort(() => Math.random() - 0.5).slice(0, m); };
        const thu = a => {
            const els = a.ep || quay(), m = els.length, f = d > 0 ? 0 : R, len = m === 1 ? 4.2 : 3, do_ = m > 0 && (m < 5 || Math.random() < 0.6) || (!m && S.nhanhet), loiKhao = pick(S.khao[m]), ben = dat(dx - d * 66, dy + 74); a.ep = null;
            return [{ go: [dx - d * (ma ? 104 : 42), dy + 14], v: 0.7 }, { fn: () => bao(khao, pick(S.khao.ta)), do: 'idle', s: 1.5, fix: 1, face: f }, { fn: () => { da.hien = { els, t: performance.now(), m }; }, do: 'raise', s: 2, fix: 1, face: f }, { fn: () => { bao(khao, loiKhao); if (m === 1) [...Q.list.slice(0, 1), dan1].forEach(x => setTimeout(() => bao(x, pick(['Sáng quá!', 'Chỉ một màu thôi kìa!', 'Trời ơi, nhìn đá kìa!'])), 1900)); }, do: 'raise', s: len, fix: 1, face: f },
                ...(do_ ? [{ fn: () => bao(a, a.gia ? 'Sáu mươi năm... Cuối cùng nó cũng sáng.' : pick(S.ung)), do: 'bow', s: 3.6, fix: 1, face: f }, { go: ben, v: 0.8 }, { fn: () => { buong(a); if (a.coNguoi) { a.kem.follow = null; a.kem.viec = 've'; a.coNguoi = false; } if (!dan1.viec) dan1.viec = 1; }, do: 'idle', s: 2.4, fix: 1 }, { go: cuaDien, v: 1.05 }]
                    : ma ? [{ fn: () => { a.chain = 1; buong(a); bao(a, pick(S.buon)); if (!dan1.viec) dan1.viec = 1; }, do: 'hit', s: 1.6 }, { go: cua[cua.length - 1], v: 0.7 }]
                        : [{ go: ben, v: 0.6 }, { fn: () => { buong(a); if (!a.be) bao(a, a.gia ? 'Lão đi bốn mươi năm rồi, thôi thì về.' : pick(S.buon)); }, do: 'idle', s: a.be ? 0.6 : 3 }, ...(a.be ? [{ do: 'bow', s: 7, fx: 'khoc', say: ['Hu hu... con muốn bay cơ mà...', 'Con hứa ngoan mà... hu hu...'], p: 1 }, { fn: () => a.coNguoi && bao(a.kem, pick(S.loi.do)), do: 'idle', s: 3.4 }] : []), { go: ngoai(rnd(-40, 40)), v: 0.62 }]),
                { do: 'hide', s: 2 }, { fn: () => { [a.x, a.y] = ngoai(rnd(-46, 46)); a.trail.length = 0; } }];
        };
        for (let i = 0; i < N.many(ma ? 5 : 7); i++) {
            const o = ngoai((N.rand() - 0.5) * 90), a = N.actor({ name: '', nameR: 84, look: N.look('out_peasant', 'm', '#8a7a5a'), lead: 1, home: o, lech: 0.02 * i, when: (h, q) => thuDo(h, q), plan: {
                nghi: [{ go: () => ngoai() }, { do: 'hide', s: 900 }],
                thu: q => { if (q.fresh) q.buoc = 0; if (q.buoc) { q.buoc = 0; return thu(q); } q.buoc = 1; moi(q); const cho = q.daVao ? rnd(2, 16) : 0.1 + i * 0.7; q.daVao = 1; return [{ do: 'hide', s: cho }, { go: () => Q.at(Math.max(0, Q.list.length)), v: 0.85 }, { q: Q }]; }
            }, hold: k => (a.pose === 'raise' || a.step?.fx === 'khoc' ? 'idle' : null) });
            if (!ma && i < 4) a.kem = N.actor({ name: '', nameR: 84, look: a.look, home: o, gap: 40, follow: null, viec: 'an', when: (h, q) => q.viec, plan: { an: [{ do: 'hide', s: 20 }], ve: q => [{ do: 'raise', s: 3, say: noi('dua'), p: 1 }, { go: () => ngoai(30), v: 0.7 }, { do: 'hide', s: 1 }, { fn: () => { q.viec = 'an'; } }, { do: 'hide', s: 1 }] } });
            /* Hết giờ khảo hoặc đứa bé đã về thì người lớn cũng về theo */
            if (a.kem) a.tick = q => { if (q.kem.follow && q.step?.do === 'hide' && q.key === 'nghi') { q.kem.follow = null; q.kem.viec = 'an'; q.coNguoi = false; } };
            xepHang.push(a);
        }
        /* Người quỳ trước cổng suốt đêm, sáng ra được xếp vào hàng */
        const choQuy = dat(cx - 46, congY + 74);
        N.actor({ name: ma ? 'Kẻ xin nhập giáo' : 'Thiếu niên quỳ cổng', look: dan(ma ? 'out_brawler' : 'out_peasant', 'm', '#7a7a8a', 1), scale: ma ? 1 : 0.9, home: ngoai(), when: lich([[18, 6.9, 'quy'], [6.9, 7.8, 'vao']], 'nghi'), plan: { nghi: [{ do: 'hide', s: 60 }], quy: [{ go: choQuy }, { do: 'bow', s: 30, face: -R / 2, say: noi('quy'), p: 0.6 }], vao: a => (a.fresh ? [{ do: 'idle', s: 2.5, say: 'Trời sáng rồi... Cửa mở rồi!', p: 1 }, { go: ben0(), v: 0.6 }, { fn: () => bao(khao, ma ? 'Quỳ cả đêm? Được, có chí đấy.' : 'Quỳ cả đêm à? Vào ăn cháo đã.') }, { do: 'bow', s: 4 }, { go: cuaDien, v: 0.8 }, { do: 'hide', s: 90 }] : [{ do: 'hide', s: 60 }]) } });
        function ben0() { return dat(banX - d * 40, B.y + 62); }
        NhipSong.bai = { at: [dx, dy], da, Q, xepHang, khao };
    }

    /* ===== linh điền ===== */
    if (RU) {
        const k0 = RU.w / 420, y0 = RU.y + 78 * k0; N.prop('tl_ruong', RU.x - 38 * k0, y0, 320 * k0, { flat: 1, name: '' }); N.prop('tl_vai', RU.x + 176 * k0, RU.y + 20, 64);
        const gioR = lich([[5.4, 11.2, 'lam'], [13, 17.8, 'lam']]), o = (i, k) => [RU.x + (-168 + ((i * 3 + k) % 5) * 60) * k0, y0 - (32 + ((i + k) % 3) * 44) * k0];
        for (let i = 0; i < N.many(2); i++) nguoi({ name: T.ruong, look: dan('job_cuoc', i % 2 ? 'f' : 'm', ['#a08a62', '#8a9a72'][i % 2], i), when: gioR, plan: { lam: () => [0, 1, 2, 3].flatMap(k => [{ go: o(i * 2, k), v: 0.6 }, { do: 'work', s: 8, per: 1.55, face: k % 2 ? R : 0, fx: 'dust', say: noi('ruong'), p: 0.35 }]) } });
        nguoi({ name: T.nuoc, look: mac(2), ring: bac[0], when: gioR, plan: { lam: () => [0, 2, 4].flatMap(k => [{ go: [RU.x + 176 * k0, RU.y + 44] }, { do: 'bow', s: 2, face: -R / 2 }, { go: o(1, k), carry: 'ganhnuoc', v: 0.7 }, { do: 'raise', s: 3.4, face: 0, fx: 'splash', say: noi('ruong'), p: 0.2 }]) } });
    }
    /* ===== lò đan, lò rèn ===== */
    if (LO) {
        const lx = LO.x - 84, ly = LO.y + 36, rx = LO.x + 74; phu('tl_lo', lx, ly, 94, { f: '' }); phu('tl_ren', rx, ly, 128, { f: '' }); phu('tl_cui', LO.x + 6, LO.y - 34, 66);
        const chay = h => N.within(h, 5.8, 22), gioL = lich([[6, 11.4, 'lam'], [12.6, 21.6, 'lam']]);
        N.prop('', lx, ly, 120, { up: 1, show: chay, draw: (g, q, now) => tongKhoi(g, lx, ly - 116, now, N.light, ma ? '150,60,70' : '220,226,214', [[lx, ly - 43]]) }); N.prop('', rx, ly, 120, { up: 1, show: h => N.within(h, 6, 18), draw: (g, q, now) => tongKhoi(g, rx - 28, ly - 104, now, N.light, '96,92,96', [[rx - 28, ly - 18]]) });
        nguoi({ name: T.lo, ring: bac[1], look: lao(S.gai > 0.6 ? 'f' : 'm'), when: gioL, plan: { lam: [{ go: [lx - 66, ly + 6] }, { do: 'raise', s: 6, face: 0, fx: 'qi' }, { do: 'idle', s: 3, face: 0, say: noi('lo'), p: 0.7 }] } });
        nguoi({ name: T.dong, scale: 0.74, look: N.look('out_scholar', 'm', S.ao[0][1], '#1b1b22', S.ao[0][2], S.ao[0][3]), when: gioL, plan: { lam: [{ go: [lx + 58, ly + 10] }, { do: 'work', s: 12, per: 1.05, face: R, say: noi('dong'), p: 0.4 }] } });
        nguoi({ name: T.ren, look: N.look('job_ren_m', 'm', '#7a5638'), when: lich([[6.4, 11.4, 'lam'], [13, 17.8, 'lam']]), plan: { lam: [{ go: [rx + 80, ly + 5] }, { do: 'work', s: 10, per: 1.3, face: R, fx: 'forge', say: noi('ren'), p: 0.35 }, { do: 'idle', s: 1.6, face: R }] } });
    }
    /* ===== bàn cờ, án chép kinh ===== */
    if (C) {
        N.prop('tl_co', C.x - 50, C.y + 30, 98); phu('phu_anthu', C.x + 70, C.y + 28, 116);
        nguoi({ name: T.kinh, ring: bac[0], look: nguc ? N.look('out_court', 'm', '#3a3a52', '#1b1b22') : mac(3), when: lich([[7, 11, 'chep'], [13, 18, 'chep']]), plan: { chep: [{ go: [C.x + 70, C.y + 6] }, { do: 'sit', s: 12, say: noi('kinh'), p: 0.4 }] } });
    }
    /* ===== quét sân, chuông chùa, thú của yêu tộc ===== */
    if (!nguc) for (let i = 0; i < N.many(2); i++) nguoi({ name: T.quet, look: N.look('job_quet', i % 2 ? 'm' : 'f', ma ? '#5a3a40' : S.ao[0][1], TOC[i], S.ao[0][2], S.ao[0][3]), chain: ma ? 1 : 0, when: lich([[4.8, 8.6, 'quet'], [9.4, 11.6, 'quet'], [13.4, 18, 'quet']]), plan: { quet: () => [0, 1, 2, 3].flatMap(k => [{ go: san[(k * 2 + i * 5 + 2) % 8], v: 0.8 }, { do: 'work', s: 9, per: 1.45, face: k % 2 ? R : 0, fx: 'dust', say: noi('quet'), p: 0.35 }]) } });
    if (S.k === 'phat') {
        const p = N.area(cx + 330, cy + 250, 150, 110) || { x: san[7][0], y: san[7][1] }, cx1 = p.x, cy1 = p.y + 34; N.prop('tl_chuong', cx1, cy1, 118, { name: 'Đại Hồng Chung' });
        const su = nguoi({ name: 'Tăng thỉnh chuông', ring: bac[0], look: mac(1, 'm'), when: lich([[4.8, 6.2, 'chuong'], [11, 11.6, 'chuong'], [17.8, 19, 'chuong'], [7, 17.8, 'dao']]), plan: { chuong: [{ go: [cx1 - 58, cy1 + 8] }, { do: 'work', s: 12, per: 4, face: 0, say: ['Boong...', 'Một tiếng chuông, tan một phiền não.'], p: 0.6 }], dao: [{ go: san[2], v: 0.6 }, { do: 'sit', s: 24, say: noi('dem'), p: 0.3 }] } });
        N.prop('', cx1, cy1, 200, { up: 1, draw: (g, o, now) => { if (su.key !== 'chuong' || su.moving || su.pose !== 'work') return; const k = ((now / 1000 + su.seed) % 4) / 4; if (k < 0.25) return; const q = (k - 0.25) / 0.75; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const e = q - i * 0.13; if (e < 0) continue; g.strokeStyle = `rgba(255,232,160,${0.6 * (1 - e)})`; g.beginPath(); g.ellipse(cx1, cy1 - 52, 26 + e * 150, 18 + e * 92, 0, 0, R * 2); g.stroke(); } } });
    }
    if (S.thu) for (const [i, kind, ten] of [[0, 'wolf', 'Sói giữ núi'], [1, 'fox', 'Hồ ly con'], [2, 'tiger', 'Hổ già']].slice(0, N.many(3))) { const a = N.actor({ name: ten, look: null, home: san[i * 2], scale: i === 1 ? 0.8 : 1, plan: { x: () => [{ go: pick(san), v: 0.6 }, { do: 'idle', s: rnd(5, 12) }] } }); a.unit.kind = a.unit.ref.kind = kind; }

    /* ===== U Minh Ngục: tiên nhân nhập ma bị giam, điển ngục tra hỏi, thư lại ghi án ===== */
    if (nguc && G) {
        const TU = ['Ta từng là tinh quân. Giờ là số bảy mươi.', 'Ta không nhập ma. Ta chỉ nói thật.', 'Dưới đáy ngục có tiếng gõ cửa. Nghe không?', 'Bao nhiêu năm rồi? Trên đó còn trăng không?', 'Đừng hỏi tên. Ta quên rồi.'];
        S.loi.giang = ['Khai đi. Ai dạy ngươi câu ấy?', 'Ghi vào: vẫn không hối cải.', 'Ta cũng muốn tin ngươi. Nhưng sổ không cho.']; S.loi.gac = ['Vào thì có sổ. Ra thì không.', 'Đừng nói chuyện với phạm nhân.']; S.loi.tuan = ['Đếm lại. Vẫn đủ.', 'Dưới kia lại có tiếng gõ cửa.']; S.loi.kinh = ['Tên cũ gạch đi, chỉ ghi số.', 'Án này ai ký? Không có dấu.']; S.loi.doi = ['Tới phiên ta. Có đứa nào khóc không?', 'Không. Chúng quên cách khóc rồi.'];
        for (let i = 0; i < N.many(9); i++) { const g = R * (0.06 + 0.88 * i / 8), p = [G.x + Math.cos(g) * (i % 2 ? 200 : 132), bucY + 6 + Math.sin(g) * (i % 2 ? 116 : 66)]; phu('tl_coc', p[0], p[1] - 8, 26, { f: 'hue-rotate(60deg) saturate(.5)' }); N.actor({ name: `Phạm nhân số ${61 + i * 3}`, chain: 1, look: N.look(['out_wraith', 'job_mo', 'out_ma'][i % 3], i % 2 ? 'f' : 'm', '#8a8a98', '#c8c4d0', '#5a5a68', '#4a4a58'), home: p, plan: { x: [{ go: p }, { do: i % 3 ? 'sit' : 'bow', s: 12, say: TU, p: 0.3 }, { do: 'sit', s: 8, fx: i % 4 ? null : 'khoc' }] } }); }
    }
});

/* Khói và lửa của lò */
function tongKhoi(g, x, y, now, nhe, mau, lua) {
    for (const [X, Y] of lua) { const k = 0.7 + Math.sin(now / 90 + X) * 0.16 + Math.sin(now / 37) * 0.1; SCENERY_PEN.glow(g, X, Y, 34 * k, '255,150,60', 0.55); }
    if (nhe) return; for (let i = 0; i < 5; i++) { const k = (now / 3600 + i / 5) % 1; g.fillStyle = `rgba(${mau},${0.34 * Math.sin(k * Math.PI)})`; g.beginPath(); g.ellipse(x + Math.sin(k * 5 + i) * 9 + k * 16, y - k * 74, 6 + k * 15, 5 + k * 11, 0, 0, Math.PI * 2); g.fill(); }
}

/* Trắc Linh Thạch lúc có người đặt tay: một màu thì cột sáng dựng lên, nhiều màu thì chen nhau rồi đục đi, không có gì thì xám xịt.
   Ma giáo thì là huyết trì sôi lên hay nằm im */
function tongDa(g, x, y, H, now, ma, het) {
    const TAU = Math.PI * 2, t = H ? Math.max(0, performance.now() - H.t) / 1000 : 99, glow = SCENERY_PEN.glow, tho = 0.5 + 0.5 * Math.sin(now / 900);
    if (ma) {
        for (let i = 0; i < 6; i++) { const k = (now / 1700 + i * 0.37) % 1, X = x + Math.sin(i * 2.3) * 54, Y = y - 4 + Math.cos(i * 3.1) * 17; g.strokeStyle = `rgba(255,120,110,${0.6 * (1 - k)})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, 2 + k * 8, 1 + k * 4, 0, 0, TAU); g.stroke(); }
        glow(g, x, y - 6, 110, '200,30,34', 0.16 + 0.1 * tho); if (t > het) return; const m = H.m, a = Math.min(1, t * 1.6) * Math.min(1, (het - t) * 0.8), s = [0.05, 1, 0.72, 0.5, 0.34, 0.2][m];
        glow(g, x, y - 20, 70 + 130 * s, '255,40,40', 0.75 * a * s); for (let i = 0; i < 26 * s; i++) { const k = (now / 900 + i * 0.29) % 1, w = i * 2.4; g.fillStyle = `rgba(${i % 3 ? '216,30,36' : '255,130,110'},${a * (1 - k)})`; g.beginPath(); g.ellipse(x + Math.cos(w) * (54 - i), y - 4 + Math.sin(w) * 14 - Math.sin(k * Math.PI) * (40 + 80 * s), 2.6, 4, 0, 0, TAU); g.fill(); } return;
    }
    glow(g, x, y - 80, 46, '200,240,250', 0.12 + 0.12 * tho); if (t > het) return;
    const els = H.els, m = els.length, a = Math.min(1, t * 1.4) * Math.min(1, (het - t) * 0.8), than = [[-17.5, -24], [-25, -53], [-23, -88], [-13, -120], [-2, -140], [8, -136], [18, -112], [25, -81], [23, -48], [16.6, -24]], rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join();
    g.save(); g.translate(x, y);
    if (!m) { g.beginPath(); than.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); g.fillStyle = `rgba(70,72,80,${a * (0.5 + 0.1 * Math.sin(now / 80))})`; g.fill(); g.restore(); return; }
    const manh = [0, 1, 0.74, 0.56, 0.42, 0.3][m], mau = els.map(e => rgb(NGO_COLORS[e]));
    if (m === 1) { const c = mau[0], up = Math.min(1, Math.max(0, t - 0.5) * 1.5) * a, h = 520 * up, d = g.createLinearGradient(0, -110, 0, -110 - h); d.addColorStop(0, `rgba(${c},${0.85 * up})`); d.addColorStop(1, `rgba(${c},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = d; g.beginPath(); g.moveTo(-15, -110); g.lineTo(-34, -110 - h); g.lineTo(34, -110 - h); g.lineTo(15, -110); g.fill(); g.fillStyle = `rgba(255,255,255,${0.5 * up})`; g.fillRect(-4, -110 - h * 0.7, 8, h * 0.7); g.restore(); for (let i = 0; i < 3; i++) { const k = (t * 0.55 + i / 3) % 1; g.strokeStyle = `rgba(${c},${0.85 * (1 - k) * a})`; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -4, 40 + k * 190, 15 + k * 74, 0, 0, TAU); g.stroke(); } }
    mau.forEach((c, i) => glow(g, m > 1 ? Math.cos(i / m * TAU + t) * 18 : 0, -78 + (m > 1 ? Math.sin(i / m * TAU + t) * 16 : 0), 54 + 96 * manh, c, 0.8 * manh * a));
    g.beginPath(); than.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); g.clip(); const len = Math.min(1, t * 0.9) * 122;
    mau.forEach((c, i) => { const w = 52 / m; g.fillStyle = `rgba(${c},${(m > 3 ? 0.62 : 0.8) * a})`; g.beginPath(); g.moveTo(-26 + i * w, -22); for (let q = 0; q <= 8; q++) g.lineTo(-26 + i * w + Math.sin(q * 1.1 + t * 2.6 + i) * (m > 1 ? 5 : 0), -22 - len * q / 8); for (let q = 8; q >= 0; q--) g.lineTo(-26 + (i + 1) * w + Math.sin(q * 1.1 + t * 2.6 + i + 1) * (m > 1 ? 5 : 0), -22 - len * q / 8); g.fill(); });
    if (m > 3) { g.fillStyle = `rgba(96,92,96,${0.34 * a * Math.min(1, t / 2.5)})`; g.fillRect(-30, -145, 60, 125); } else { g.fillStyle = `rgba(255,255,255,${(m === 1 ? 0.5 : 0.26) * a * (0.7 + 0.3 * Math.sin(now / 160))})`; g.fillRect(-9, -145, 14, 125); }
    g.restore();
    if (m < 3) for (let i = 0; i < 14; i++) { const k = (t * 0.6 + i / 14) % 1, w = i * 2.4; g.fillStyle = `rgba(${mau[i % m]},${a * (1 - k)})`; g.beginPath(); g.arc(x + Math.cos(w) * (24 + k * 60), y - 60 - k * 130 + Math.sin(w) * 12, 2.4 * (1 - k) + 0.8, 0, TAU); g.fill(); }
}
