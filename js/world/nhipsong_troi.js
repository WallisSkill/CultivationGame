/* ===========================================================
   Thiên Đình, cửa giới, Âm Giới, hầm ngục: tiên binh trực gác, đổi ca, tuần tra; quỷ sai áp giải vong hồn (dùng NhipSong ở nhipsong.js)
   Ba khối dựng chung:
   - gac: hai đội thay nhau mỗi canh (2 giờ trong game). Đội mới xếp hàng ở trại, đi hai hàng dọc ra, chào, thế chỗ; đội cũ xếp hàng về trại nghỉ.
   - doan: một đoàn đi hàng dọc theo lối, hiện ra ở đầu này, khuất ở đầu kia (tiên nô, vong hồn, bá quan, đội tuần).
   - ban: bàn ghi sổ, xử án: người tới xếp hàng, tới lượt thì bị hỏi, rồi rẽ theo lối đã định.
   Tọa độ dx, dy tính từ tâm sân. Truyện: trước m16 Thiên Đình bắt người phi thăng; m16 nghĩa quân giữ Nam Thiên Môn; sau m17 xích được tháo.
=========================================================== */
(() => {
    const WALK = 66, NIGHT = [22, 5], S_ = Math.PI / 2, E_ = 0, W_ = Math.PI, N_ = -S_;
    const L = NhipSong.look, rnd = l => l[Math.floor(Math.random() * l.length)], gio = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const thoi = () => (typeof courtPhase === 'function' ? courtPhase() : 'court');
    const wait = (until, s = 40, o = {}) => ({ do: 'idle', s, fix: 1, until, ...o });
    const secs = () => performance.now() / 1000, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), turn = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

    /* ---------- người ---------- */
    const TB = (robe = '#5a80b8') => L('foe_thien_binh', 'm', robe, '#1b1b22', '#d8a93e'), KG = (robe = '#c8902e') => L('foe_kim_giap', 'm', robe, '#1b1b22', '#ffd479');
    const NQ = i => L(i % 3 === 1 ? 'out_martial' : 'out_armor', i % 4 === 3 ? 'f' : 'm', ['#7a5a40', '#5f6f58', '#6a4a44'][i % 3], '#1b1b22', '#c9a46a', '#a8322a');
    const QUAN = (i, robe) => L('out_court', i % 4 === 3 ? 'f' : 'm', robe || ['#7a2a34', '#4a3a7a', '#2f5a6a', '#3a5a3a'][i % 4], '#1b1b22', '#d8a93e');
    const NGA = i => L('out_dancer', 'f', ['#f0b8c8', '#c8d8f4', '#f2e2b0', '#cfe8d0'][i % 4], '#1b1b22', '#f4ead0');
    const HON = i => L(['out_wraith', 'out_peasant', 'out_wraith', 'out_scholar', 'out_wraith', 'out_dao'][i % 6], i % 2 ? 'f' : 'm', '#eef0f4', i % 3 ? '#2a2c34' : '#a8a8b0', '#d8dce4', '#c8ccd6', { skin: '#cfd6dc' });
    const SAI = () => L('foe_quy_sai', 'm', '#e8e8ee', '#1b1b22', '#a8322a'), NGUC = () => L('foe_nguc_tot', 'm', '#4a3a30', '#1b1b22', '#8a6a3a');
    const THANG = i => L(['out_dao', 'out_scholar', 'out_martial', 'out_tribal', 'out_moc', 'out_brawler', 'out_hac'][i % 7], i % 3 === 1 ? 'f' : 'm', ['#8a93a8', '#6d7f9a', '#8a7a60', '#7a5a44', '#5f7a5a', '#7d6a58', '#b8b8c0'][i % 7], '#1b1b22', '#b0a488', '#5a4a3a');

    /* ---------- đồ vật vẽ thêm ---------- */
    const P = sceneryPoly, { line, glow, post, rock } = SCENERY_PEN, INK = SCENERY_INK, oval = (g, x, y, a, b, c, w = 1.6) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, SCENERY_TAU); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); } };
    const book = (g, x, y, w, c) => { P(g, [[x - w, y], [x - w, y - 5], [x + w, y - 5], [x + w, y]], c, 1); g.fillStyle = '#f2e8cc'; g.fillRect(x - w + 1.5, y - 3.6, w * 2 - 3, 2); };
    Object.assign(SCENERY_PAINT, {
        /* Trống canh: trống da đỏ treo trên giá mây */
        troi_trong: { ratio: 1.06, draw(g) {
            for (const s of [-1, 1]) { P(g, [[s * 44, 0], [s * 40, -8], [s * 28, -8], [s * 24, 0]], '#8d8078', 1.8); post(g, s * 34, -8, 7, 78, '#8a352e'); } P(g, [[-46, -84], [46, -84], [40, -92], [-40, -92]], '#a8443a', 2); for (const s of [-1, 1]) P(g, [[s * 46, -84], [s * 50, -96], [s * 38, -92]], '#d8a93e', 1.4);
            const d = g.createLinearGradient(-32, 0, 32, 0); d.addColorStop(0, '#5c1712'); d.addColorStop(0.4, '#c8402e'); d.addColorStop(1, '#6a1c16'); oval(g, 0, -46, 33, 33, d, 2.2); oval(g, 0, -46, 25, 25, '#ecdcb4', 1.6); oval(g, 0, -46, 9, 9, '#c8a45a', 1.2);
            for (let i = 0; i < 18; i++) { const a = i / 18 * SCENERY_TAU; g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(Math.cos(a) * 29, -46 + Math.sin(a) * 29, 1.7, 0, SCENERY_TAU); g.fill(); }
        } },
        /* Giá giáo: thương, kích dựng nghiêng, khiên tròn */
        troi_gia: { ratio: 0.98, draw(g) {
            for (const [x, k, c] of [[-30, -5, '#c8d4dc'], [-14, -2, '#ffd98a'], [2, 2, '#c8d4dc'], [18, 4, '#ffd98a'], [34, 7, '#c8d4dc']]) { line(g, [[x, -2], [x + k, -78]], INK, 4.4); line(g, [[x, -2], [x + k, -78]], '#8a5a32', 2.6); P(g, [[x + k - 5, -76], [x + k, -95], [x + k + 5, -76]], c, 1.5); line(g, [[x + k - 5, -74], [x + k + 5, -74]], '#b8322a', 3); }
            for (const y of [-54, -16]) { line(g, [[-44, y], [46, y]], INK, 7); line(g, [[-44, y], [46, y]], '#7a4a2a', 4.6); } for (const x of [-42, 44]) post(g, x, 0, 6, 60, '#6d3e22'); oval(g, -26, -15, 15, 15, '#4f7096', 2); oval(g, -26, -15, 6, 6, '#e0b85a', 1.3);
        } },
        /* Lều lính */
        troi_leu: { ratio: 0.78, draw(g, r) {
            P(g, [[-46, 0], [-34, -40], [0, -70], [34, -40], [46, 0]], '#d9cdb0', 2.4); P(g, [[4, 0], [0, -70], [34, -40], [46, 0]], 'rgba(70,56,60,.34)', 0); P(g, [[-14, 0], [0, -44], [14, 0]], '#33282a', 1.8); P(g, [[-14, 0], [0, -44], [-20, -6]], '#efe4c8', 1.5);
            line(g, [[-34, -40], [0, -34], [34, -40]], '#4f7096', 4); line(g, [[-34, -36], [0, -30], [34, -36]], '#d8a93e', 1.6); line(g, [[0, -70], [0, -77]], INK, 3); for (const s of [-1, 1]) { line(g, [[s * 34, -40], [s * 49, 0]], 'rgba(60,44,30,.8)', 1.2); P(g, [[s * 47, 0], [s * 48, -5], [s * 50, 0]], '#6d3e22', 1); } sceneryRubble(g, r, 3, 1, 90);
        } },
        /* Bàn kiểm kê bằng ngọc mòn, chồng sổ, hộp dấu son */
        troi_kiemke: { ratio: 0.6, draw(g) {
            for (const s of [-1, 1]) P(g, [[s * 42, 0], [s * 38, -28], [s * 26, -28], [s * 28, 0]], '#7fa89e', 1.8); P(g, [[-30, -5], [-26, -26], [26, -26], [30, -5]], '#5f8a82', 1.6); P(g, [[-48, -28], [-42, -42], [42, -42], [48, -28], [48, -22], [-48, -22]], '#cfe6da', 2.2); P(g, [[-48, -28], [48, -28], [48, -22], [-48, -22]], '#8fbcae', 1.6); line(g, [[-20, -38], [-8, -32], [6, -36]], 'rgba(60,90,84,.5)', 1);
            for (let i = 0; i < 4; i++) book(g, -29 + (i % 2) * 1.6, -36 - i * 5, 10, ['#7a2a34', '#2f5a6a', '#8a6a3a', '#4a3a7a'][i]); P(g, [[-10, -30], [12, -30], [9, -40], [-7, -40]], '#f4ead0', 1.2); for (let i = 0; i < 4; i++) line(g, [[-4 + i * 4, -38], [-5 + i * 4.4, -32]], 'rgba(40,30,28,.8)', 0.9); line(g, [[3, -39], [4, -31]], '#c8322a', 1.4); P(g, [[24, -32], [34, -32], [34, -40], [24, -40]], '#7a1f18', 1.3); P(g, [[27, -40], [31, -40], [30.4, -50], [27.6, -50]], '#e0b85a', 1.2);
        } },
        /* Bàn xử của phán quan: gỗ đen, đầu trâu, thẻ lệnh */
        troi_an: { ratio: 0.68, draw(g) {
            P(g, [[-44, 0], [-42, -38], [42, -38], [44, 0]], '#2c2228', 2.2); P(g, [[-32, -4], [-30, -32], [30, -32], [32, -4]], '#5a1f22', 1.4); oval(g, 0, -18, 10, 9, '#c9a46a', 1.4); for (const s of [-1, 1]) line(g, [[s * 8, -24], [s * 16, -30], [s * 14, -23]], '#c9a46a', 2.4); for (const s of [-1, 1]) oval(g, s * 4, -19, 2, 2.2, '#231418', 0); P(g, [[-49, -36], [-44, -46], [44, -46], [49, -36]], '#443640', 2);
            book(g, -26, -42, 13, '#ece2c8'); P(g, [[14, -42], [30, -42], [28, -54], [16, -54]], '#6d3e22', 1.4); for (let i = 0; i < 4; i++) P(g, [[16 + i * 3.4, -53], [15 + i * 3.8, -66], [18 + i * 3.8, -66], [19 + i * 3.4, -53]], i % 2 ? '#c8322a' : '#e8cf9a', 0.9); glow(g, -42, -54, 13, '120,230,190', 0.7); P(g, [[-45, -46], [-42, -58], [-39, -46]], '#9ff0cc', 1);
        } },
        /* Xe tù: cũi gỗ bịt sắt */
        troi_xetu: { ratio: 0.82, draw(g) {
            P(g, [[-42, -20], [-42, -72], [42, -72], [42, -20]], 'rgba(20,14,16,.72)', 2); for (let i = 0; i <= 8; i++) { line(g, [[-42 + i * 10.5, -20], [-42 + i * 10.5, -72]], INK, 5); line(g, [[-42 + i * 10.5, -20], [-42 + i * 10.5, -72]], '#7a5638', 3.2); } for (const y of [-72, -46, -20]) { line(g, [[-46, y], [46, y]], INK, 7); line(g, [[-46, y], [46, y]], '#5b6274', 4.6); }
            for (const s of [-1, 1]) { oval(g, s * 25, -11, 11, 11, '#6d4a2c', 2.2); oval(g, s * 25, -11, 3, 3, '#c8a45a', 1.2); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; line(g, [[s * 25 - Math.cos(a) * 10, -11 - Math.sin(a) * 10], [s * 25 + Math.cos(a) * 10, -11 + Math.sin(a) * 10]], INK, 1.3); } } P(g, [[-9, -58], [9, -58], [9, -34], [-9, -34]], '#e8c868', 1.6); g.fillStyle = '#a8241e'; g.font = '700 15px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('囚', 0, -46);
        } },
        /* Cửa luân hồi: vòm đá, xoáy sáng; mỗi đạo một màu nhờ bộ lọc */
        troi_cua: { ratio: 1.24, draw(g, r) {
            glow(g, 0, -56, 50, '120,180,255', 0.6); P(g, [[-42, 0], [-42, -70], [-30, -98], [0, -114], [30, -98], [42, -70], [42, 0]], '#6d6880', 2.6); const d = g.createRadialGradient(0, -52, 2, 0, -52, 52); d.addColorStop(0, '#f4fbff'); d.addColorStop(0.35, '#7fb4ff'); d.addColorStop(1, '#101a48'); P(g, [[-27, 0], [-27, -64], [-18, -84], [0, -95], [18, -84], [27, -64], [27, 0]], d, 2);
            g.strokeStyle = 'rgba(240,250,255,.75)'; g.lineWidth = 1.7; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i < 30; i++) { const a = i * 0.24 + k * 2.1, R = i * 0.86; g.lineTo(Math.cos(a) * R * 0.92, -50 + Math.sin(a) * R * 1.4); } g.stroke(); } for (const s of [-1, 1]) { line(g, [[s * 36, -8], [s * 35, -64]], 'rgba(20,16,34,.5)', 1.6); oval(g, s * 35, -76, 3.4, 3.4, '#c9a46a', 1.2); } sceneryRubble(g, r, 5, 1, 90);
        } },
        /* Vạc dầu */
        troi_vac: { ratio: 0.86, draw(g, r) {
            for (const [x, h] of [[-22, 16], [-8, 22], [8, 20], [22, 15]]) { P(g, [[x - 8, 0], [x - 3, -h], [x + 2, -h * 0.6], [x + 8, 0]], '#ff7a1e', 0); P(g, [[x - 4, 0], [x, -h * 0.7], [x + 4, 0]], '#ffd23e', 0); } glow(g, 0, -10, 44, '255,120,40', 0.6); P(g, [[-42, -58], [-36, -28], [-18, -14], [18, -14], [36, -28], [42, -58]], '#3c3436', 2.4); P(g, [[-42, -58], [-36, -28], [-26, -20], [-30, -58]], 'rgba(255,220,190,.16)', 0); oval(g, 0, -59, 43, 11, '#54484a', 2.2); oval(g, 0, -59, 36, 8, '#c8641e', 1.4);
            for (let i = 0; i < 9; i++) oval(g, (r() - 0.5) * 58, -59 + (r() - 0.5) * 8, 2 + r() * 3, 1.6 + r() * 1.6, '#ffc060', 0.7); for (const s of [-1, 1]) { oval(g, s * 41, -44, 5, 7, 'rgba(0,0,0,0)', 2.4); P(g, [[s * 30, -18], [s * 34, 0], [s * 27, 0], [s * 22, -14]], '#2c2628', 1.8); }
        } },
        /* Mộc nhân tập giáo */
        troi_moc: { ratio: 1.3, draw(g) {
            post(g, 0, 0, 13, 92, '#9a6e40'); line(g, [[-40, -74], [40, -74]], INK, 11); line(g, [[-40, -74], [40, -74]], '#a87c4a', 7.6); line(g, [[-28, -44], [28, -48]], INK, 9); line(g, [[-28, -44], [28, -48]], '#8a5f36', 6); oval(g, 0, -106, 15, 17, '#d8b67a', 2.2); for (const y of [-112, -100]) line(g, [[-13, y], [13, y]], '#7a5428', 1.6); P(g, [[-16, -88], [16, -88], [13, -56], [-13, -56]], '#c8b088', 2); oval(g, 0, -72, 7, 7, '#b8322a', 1.2); P(g, [[-26, 0], [-16, -10], [16, -10], [26, 0]], '#7d746a', 2);
        } },
        /* Đá mài */
        troi_da: { ratio: 0.72, draw(g) { for (const s of [-1, 1]) P(g, [[s * 34, 0], [s * 24, -34], [s * 17, -34], [s * 24, 0]], '#7a5030', 1.8); oval(g, 0, -40, 28, 28, '#a9a59c', 2.4); oval(g, 0, -40, 21, 21, '#c4c0b4', 1); oval(g, 0, -40, 5, 5, '#5b4630', 1.6); line(g, [[0, -40], [18, -54], [30, -54]], INK, 5); line(g, [[0, -40], [18, -54], [30, -54]], '#8a6a3a', 3); P(g, [[-24, -4], [24, -4], [20, -13], [-20, -13]], '#6fb0cc', 1.6); } },
        /* Nghiệt kính đài: gương đồng soi tội */
        troi_kinh: { ratio: 1.3, draw(g, r) {
            rock(g, r, [[-36, 0], [-28, -20], [28, -20], [36, 0]], '#5d5668'); for (const s of [-1, 1]) P(g, [[s * 34, -20], [s * 40, -70], [s * 30, -104], [s * 26, -60], [s * 24, -20]], '#7a6034', 2); glow(g, 0, -68, 48, '120,230,200', 0.45); oval(g, 0, -68, 34, 40, '#a8843c', 2.4); const d = g.createLinearGradient(-26, -100, 26, -34); d.addColorStop(0, '#d8fff0'); d.addColorStop(0.5, '#4f9a90'); d.addColorStop(1, '#12302e'); oval(g, 0, -68, 27, 33, d, 1.6); P(g, [[-10, -98], [-2, -98], [-14, -42], [-20, -50]], 'rgba(255,255,255,.28)', 0); P(g, [[-13, -106], [0, -124], [13, -106]], '#c9a46a', 1.8);
        } }
    });
    /* Lửa trại: củi vẽ một lần, ngọn lửa động; quay thịt khi có người */
    const fire = (g, o, now) => {
        const t = now / 1000, x = o.x, y = o.y; sceneryShadow(g, x, y, 76, 24, 0.5); for (let i = 0; i < 7; i++) { const a = i / 7 * SCENERY_TAU; oval(g, x + Math.cos(a) * 25, y - 2 + Math.sin(a) * 9, 6, 4.4, '#8b8579', 1.3); } line(g, [[x - 17, y + 2], [x + 14, y - 8]], '#5a3822', 6); line(g, [[x + 17, y + 2], [x - 14, y - 8]], '#6d4628', 6); glow(g, x, y - 18, 86, '255,150,60', 0.42 + 0.06 * Math.sin(t * 9));
        for (const [w, h, c, k] of [[13, 40, o.blue ? '#2a8a7a' : '#d8401a', 0], [9.5, 30, o.blue ? '#5fe0c0' : '#ff8a24', 1.4], [5.5, 19, o.blue ? '#d8fff0' : '#ffe07a', 2.6]]) { const s = Math.sin(t * 7 + k) * 4, H = h * (0.88 + 0.12 * Math.sin(t * 11 + k)); g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y - 4); g.quadraticCurveTo(x - w * 1.1, y - H * 0.5, x + s, y - H); g.quadraticCurveTo(x + w * 1.1, y - H * 0.5, x + w, y - 4); g.fill(); }
        for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; g.fillStyle = `rgba(255,190,90,${0.9 * (1 - k)})`; g.fillRect(x + Math.sin(i * 9 + t) * 12, y - 26 - k * 46, 2.2, 2.2); }
        if (o.meat) { for (const s of [-1, 1]) line(g, [[x + s * 34, y + 3], [x + s * 32, y - 36], [x + s * 37, y - 42]], '#5a3822', 3.4); line(g, [[x - 38, y - 35], [x + 38, y - 35]], '#8a6a4a', 2.6); const q = Math.sin(t * 1.4) * 1.6; oval(g, x, y - 35, 15, 8 + q, '#a8562a', 1.8); g.fillStyle = 'rgba(255,214,150,.5)'; g.fillRect(x - 8, y - 40 - q * 0.5, 14, 2.2); }
    };

    /* ---------- bộ dựng ---------- */
    function kit(N) {
        const o0 = N.P, D = terrainActive()?.dungeon || null, H = D?.hall || null, spots = sceneState.spots.filter(s => !s.hidden), K = { N, D, H, cx: o0.cx, cy: o0.cy, vat: [] };
        const bad = (x, y, r) => (D && D.traps.some(t => Math.hypot(t.x - x, t.y - y) < r + 34)) || spots.some(s => (s.qx ? Math.abs(s.x - x) < r + QuanXa.width(s.qx) / 2 + 12 && y > s.y - 60 && y < s.y + r + 56 : Math.abs(s.x - x) < r + 42 && Math.abs(s.y - y) < r + 36)) || (r >= 14 && K.vat.some(v => Math.abs(v[0] - x) < v[2] + r + 14 && Math.abs(v[1] - y) < 34));
        K.at = (dx, dy, r = 10) => { for (let i = 0; i < 160; i++) { const a = i * 2.4, d = 12 * Math.sqrt(i), x = K.cx + dx + Math.cos(a) * d, y = K.cy + dy + Math.sin(a) * d * 0.7; if (N.free(x, y, 13) && !bad(x, y, r)) return [x, y]; } return N.spot(K.cx + dx, K.cy + dy); };
        K.xy = (dx, dy) => [K.cx + dx, K.cy + dy];
        /* Đường gấp khúc có đo dài: pos(d) là điểm cách đầu d, d âm thì kéo lùi ra sau */
        K.road = pts => {
            const p = pts.map(q => N.spot(K.cx + q[0], K.cy + q[1])), acc = [0]; for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
            const len = acc[acc.length - 1], pos = (d, off = 0) => { let i = 1; while (i < p.length - 1 && acc[i] < d) i++; const [ax, ay] = p[i - 1], [bx, by] = p[i], l = acc[i] - acc[i - 1] || 1, k = (d - acc[i - 1]) / l, ux = (bx - ax) / l, uy = (by - ay) / l; return [ax + (bx - ax) * k - uy * off, ay + (by - ay) * k + ux * off]; };
            /* Các bước đi từ d0 tới d1 (d1 < d0 thì đi ngược lại) */
            const go = (d0, d1, o = {}) => { const mid = acc.filter(a => (d1 > d0 ? a > d0 + 6 && a < d1 - 6 : a < d0 - 6 && a > d1 + 6)); if (d1 < d0) mid.reverse(); const { off = 0, ...rest } = o; return [...mid, d1].map(d => ({ go: pos(d, off), ...rest })); };
            const near = (x, y) => { let best = 0, m = 1e9; for (let d = 0; d <= len; d += 8) { const q = pos(d), e = Math.hypot(q[0] - x, q[1] - y); if (e < m) { m = e; best = d; } } return best; };
            return { len, pos, go, near };
        };
        /* Người: step.until xong sớm; tick riêng chạy sau */
        /* boot(a, h): việc đang dở lúc người chơi mới tới. Trước đó kế hoạch để trống, kẻo bộ máy chạy thử một bước làm lệch hàng chờ */
        K.man = o => {
            const own = o.tick, boot = o.boot, plan = boot ? Object.fromEntries(Object.entries(o.plan).map(([k, v]) => [k, a => (a.init ? (typeof v === 'function' ? v(a) : v) : [{ do: 'hide', s: 9, fix: 1 }])])) : o.plan;
            return N.actor({ ...o, plan, tick(a, dt, h) { if (boot && !a.init) { a.init = 1; boot(a, h); return; } if (a.step?.until && a.step.until(a)) a.left = 0; own?.(a, dt, h); if (o.dam) { const me = ActionField.player; if (a.name) a.ten = a.name; a.name = me && Math.hypot(me.x - a.x, me.y - a.y) < 70 ? a.ten : ''; } } });
        };
        /* Thú canh vẽ bằng bộ hình yêu quái */
        K.beast = (kind, o) => { const a = K.man({ look: null, ...o }); Object.assign(a.unit, { kind, side: 'npc' }); return a; };
        K.jump = (a, x, y, steps) => { a.x = x; a.y = y; a.steps = steps; a.i = -1; a.step = { do: 'idle', s: 0 }; a.left = 0; a.path = null; };
        K.fire = (dx, dy, o = {}) => { const [x, y] = K.at(dx, dy, 24); N.prop('troi_lua', x, y, 90, { draw: fire, ...o }); K.torch(x, y); return { x, y }; };
        K.put = (kind, dx, dy, w, o) => { const [x, y] = K.at(dx, dy, D ? Math.max(20, w * 0.36) : 20); K.vat.push([x, y, w * 0.5]); N.prop(kind, x, y, w, o); return { x, y }; };
        /* Hầm tối: thêm nguồn sáng thật ở chỗ có lửa */
        K.torch = (x, y) => { if (D && !D.lanterns.some(l => Math.hypot(l.x - x, l.y - y) < 60)) D.lanterns.push({ x, y: y + 6 }); };
        K.lamp = (dx, dy, w = 74) => { const [x, y] = K.at(dx, dy, 14); N.prop('brazier', x, y, w, { v: 0 }); K.torch(x, y); };
        return K;
    }

    /* Việc lúc nghỉ, đứng quanh một điểm lửa f. Trả về bước theo thứ tự i */
    function nghi(K, f, i, o = {}) {
        const { N } = K, R = [[-74, 10], [74, 6], [-150, -34], [-96, -34], [140, -40], [-44, 58], [48, 60], [-150, 60], [150, 50], [0, 92], [-215, 78], [210, 20]], [dx, dy] = R[i % R.length], xa = i >= 12 ? 1 : 0, me = N.spot(f.x + dx + xa * 34, f.y + dy + xa * 134), to = Math.atan2(-dy, -dx), S = o.say || {}, first = { go: me, v: 0.9 };
        const pair = (even) => { const [ex] = me, st = []; for (let k = 0; k < 4; k++) st.push(...(even ? [{ do: 'work', s: 2.2, per: 1.1, fix: 1, face: E_, say: S.danh, p: 0.12 }, { do: 'idle', s: 0.5, fix: 1, face: E_ }, { do: 'hit', s: 0.5, fix: 1, face: E_ }, { do: 'idle', s: 1, fix: 1, face: E_ }] : [{ do: 'idle', s: 1.2, fix: 1, face: W_ }, { do: 'hit', s: 0.5, fix: 1, face: W_ }, { do: 'work', s: 2.2, per: 1.1, fix: 1, face: W_, say: S.danh, p: 0.12 }, { do: 'idle', s: 0.3, fix: 1, face: W_ }])); return [first, ...st, { do: 'raise', s: 1.2, face: even ? E_ : W_ }, { do: 'sit', s: 12, say: S.met, p: 0.4 }]; };
        return [
            [first, { do: 'sit', s: 20, face: to, say: S.an, p: 0.5 }, { do: 'idle', s: 9, face: to, carry: 'bat' }],
            [first, { do: 'idle', s: 14, face: to, carry: 'bat', say: S.an, p: 0.4 }, { do: 'sit', s: 16, say: S.luong }],
            pair(true), pair(false),
            [first, { do: 'work', s: 16, per: 1.7, face: E_, fx: 'spark', say: S.mai, p: 0.4 }, { do: 'idle', s: 3, face: E_ }, { do: 'work', s: 12, per: 1.7, face: E_, fx: 'spark' }],
            [first, { do: 'sit', s: 46, fx: 'qi', face: S_ }],
            [first, { do: 'sit', s: 18, face: to, say: S.luong, p: 0.6 }, { do: 'idle', s: 7, face: to, carry: 'cuon', say: S.thu, p: 0.5 }],
            [first, { do: 'lie', s: 40 }, { do: 'sit', s: 9, say: S.met }],
            [first, { do: 'work', s: 9, per: 1.4, face: N_ }, { do: 'idle', s: 3 }, { do: 'sit', s: 15 }],
            [first, { do: 'sit', s: 24, face: to, say: S.an, p: 0.4 }, { do: 'idle', s: 6, carry: 'bat', face: to }],
            [first, { do: 'lie', s: 50 }], [first, { do: 'sit', s: 40, fx: 'qi' }]
        ][i % 12];
    }
    const ngu = (K, f, i) => { const c = i % 4, r = Math.floor(i / 4); return [{ go: K.N.spot(f.x - 170 + c * 96, f.y + 64 + r * 46), v: 0.8 }, i % 5 === 4 ? { do: 'sit', s: 60, fx: 'qi' } : { do: 'lie', s: 80 }]; };

    /* Trại nghỉ: lều, lửa, giá giáo, đá mài */
    function trai(K, dx, dy, o = {}) {
        const f = K.fire(dx, dy, { meat: o.meat, blue: o.blue }); if (o.leu !== 0) for (const x of o.leu || [-150, 40]) K.put('troi_leu', dx + x, dy - 96, 168, { v: 0, f: o.f || '' });
        K.put('troi_gia', dx + (o.gia?.[0] ?? -232), dy + (o.gia?.[1] ?? -16), 104, {}); K.put('troi_da', dx + 186, dy - 34, 46, {}); return f;
    }

    /* ---------- đổi gác ---------- */
    /* o: posts [[dx,dy,face]], road (từ trại ra chỗ gác), fire, look(i, đội), name, ring, say {gac, hoi, doi, an, luong...}, boss() người đi duyệt */
    function gac(K, o) {
        const { N } = K, R = K.road(o.road), n = o.posts.length, st = {}, inc = k => { const q = `${k}${N.canh()}`; st[q] = (st[q] || 0) + 1; }, got = (k, m) => (st[`${k}${N.canh()}`] || 0) >= m, S = o.say || {};
        const posts = o.posts.map(([dx, dy, f]) => { const [x, y] = K.at(dx, dy, 4), d = R.near(x, y), a = R.pos(d, 0), b = R.pos(d, 20); return { x, y, f, d, side: Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? 1 : -1, who: null, next: null }; });
        posts.slice().sort((a, b) => b.d - a.d).forEach((p, r) => { p.rank = Math.floor(r / 2); });
        const deep = Math.ceil(n / 2) * 46; K.posts = posts;
        for (let team = 0; team < 2; team++) posts.forEach((p, i) => {
            const off = p.side * 20, a = K.man({
                dam: 1,
                name: typeof o.name === 'function' ? o.name(i) : o.name || 'Thiên Binh', ring: o.ring ?? null, look: o.look(i, team), home: [p.x, p.y], team, post: p,
                when: h => (N.canh() % 2 === team ? 'truc' : N.within(h, ...NIGHT) ? 'ngu' : 'nghi'),
                plan: {
                    truc: a => {
                        if (!a.fresh && !p.who) p.who = a;
                        const stand = [{ go: [p.x, p.y] }, { fn: () => { p.who = a; p.next = null; } }];
                        if (p.who === a || !a.fresh) return [...stand, ...dung(a)];
                        const s0 = deep - p.rank * 46;
                        return [{ go: R.pos(s0, off), v: 1.5 }, { fn: () => inc('ra') }, wait(() => got('ra', n), 16, { face: a.face }), ...(i ? [] : [{ do: 'raise', s: 1, fix: 1, say: S.di || 'Đội đổi ca, đi!', p: 1 }]), ...R.go(s0, p.d, { off, v: 1.1 }), { do: 'idle', s: 0.2, fix: 1, face: () => turn(a, p) }, { fn: () => { p.next = a; } }, { do: 'raise', s: 1.5, fix: 1, face: () => turn(a, p), say: S.doi || 'Đến giờ đổi ca.', p: 0.35 }, wait(() => !p.who, 9, { face: () => turn(a, p) }), ...stand, { do: 'idle', s: 6, face: p.f }];
                    },
                    nghi: a => roi(a, () => o.rest?.(i, team) || nghi(K, o.fire, i, { say: S })), ngu: a => roi(a, () => (o.thuc && o.rest?.(i, team)) || ngu(K, o.fire, i))
                },
                tick(a) {
                    if (a.moving || a.pose === 'sit' || a.pose === 'lie' || p.who !== a) return; const me = ActionField.player, b = K.boss;
                    if (a.pose !== 'idle' && !a.ok) return; const by = me && far(me, a) < 120;
                    if (b && b !== a && !b.hide && far(b, a) < 84) { a.pose = 'raise'; a.ok = true; a.face = turn(a, b); } else { if (a.ok) { a.pose = 'idle'; a.ok = false; } if (a.step?.do === 'idle') a.face = by ? turn(a, me) : p.f; }
                    if (by && S.hoi && secs() > (K.hoi || 0) && Math.random() < 0.02) { K.hoi = secs() + 9; K.cau = (K.cau || 0) + 1; NhipSong.say(a, S.hoi[K.cau % S.hoi.length]); }
                }
            });
            /* Đứng gác: thỉnh thoảng có kẻ gà gật, thấy tướng tới thì vội đứng thẳng */
            function dung(a) { const lazy = o.lazy && Math.random() < o.lazy; return lazy ? [{ do: 'idle', s: 9, fix: 1, face: p.f }, { fn: () => { p.lazy = secs(); } }, { do: 'sit', s: 24, fix: 1, say: S.luoi, p: 0.7, until: () => K.boss && far(K.boss, a) < 190 }, { fn: () => { p.lazy = secs(); } }, { do: 'raise', s: 1.2, fix: 1, say: S.giat || 'Dạ! Tiểu tốt không ngủ!', p: 0.8 }] : [{ do: 'idle', s: 14, face: p.f, say: S.gac, p: 0.3 }, { do: 'idle', s: 8, face: p.f }]; }
            /* Hết ca: chờ người thay, chào, ra lối, đợi đủ đội rồi đi hàng dọc về */
            function roi(a, rest) {
                if (p.who !== a) return rest();
                return [wait(() => p.next, 70, { face: p.f }), { do: 'raise', s: 1.5, fix: 1, face: () => (p.next ? turn(a, p.next) : p.f) }, { go: R.pos(p.d, -off * 1.6), v: 0.8 }, { fn: () => { p.who = null; inc('ve'); } }, wait(() => got('ve', n), 9, { face: S_ }), ...R.go(p.d, 20, { off: -off * 1.2, v: 1 }), ...rest()];
            }
            return a;
        });
        return posts;
    }

    /* Tướng đi duyệt hàng: dừng trước vài vọng gác, kẻ gà gật bị mắng */
    function duyet(K, o) {
        const { N } = K, posts = K.posts, home = K.at(...o.desk), cur = {};
        const visit = p => [{ go: [p.x + Math.sign(K.cx - p.x) * 46, p.y + 14], v: 0.8 }, { do: 'idle', s: 3.2, fix: 1, face: () => turn(boss, p), say: () => (secs() - (p.lazy || -99) < 34 ? rnd(o.mang) : rnd(o.khen)), p: 0.85 }];
        const boss = K.man({ name: o.name, ring: o.ring ?? null, look: o.look, home, plan: { x: () => { const lazy = posts.filter(p => secs() - (p.lazy || -99) < 30), some = [...lazy, ...posts.filter(() => N.rand() < 0.6)].slice(0, 5).sort((a, b) => b.y - a.y); return [{ go: home }, { do: 'idle', s: 9, face: S_, carry: 'cuon', say: o.ban, p: 0.5 }, ...some.flatMap(visit), { do: 'idle', s: 1, fn: () => { cur.n = 0; } }]; } } });
        K.boss = boss; return boss;
    }

    /* Trống canh: đúng lúc sang canh thì đánh, sóng âm lan ra */
    function trong(K, dx, dy, o = {}) {
        const { N } = K, d = K.put('troi_trong', dx, dy, 112, {}), at = N.spot(d.x - 46, d.y + 16), st = { at: -99 };
        N.prop('troi_song', d.x, d.y - 40, 300, { up: 60, draw(g, p, now) { const t = now / 1000 - st.at; if (t < 0 || t > 7) return; g.save(); for (let i = 0; i < 6; i++) { const k = (t - i * 1.1) / 1.3; if (k < 0 || k > 1) continue; g.strokeStyle = `rgba(255,226,150,${0.7 * (1 - k)})`; g.lineWidth = 3.4 * (1 - k) + 0.6; g.beginPath(); g.ellipse(d.x, d.y - 40, 24 + k * 130, 18 + k * 84, 0, 0, SCENERY_TAU); g.stroke(); } g.restore(); } });
        const danh = a => [{ go: at, v: 1.3 }, { fn: () => { st.at = secs(); NhipSong.say(a, `Giờ ${gio[N.canh()]}! ${o.goi || 'Đổi ca!'}`, true); } }, { do: 'work', s: 6.6, per: 1.1, fix: 1, sync: true, face: E_ }];
        const cho = [{ go: at }, { do: 'idle', s: 16, face: E_ }, { do: 'work', s: 5, per: 2.2, face: E_, say: o.lau || 'Lau mặt trống, đêm nay sương nhiều.', p: 0.4 }, { do: 'sit', s: 22, face: S_ }];
        K.man({ name: o.name || 'Lính Trống', ring: o.ring ?? null, look: o.look || TB(), home: at, when: () => `c${N.canh()}`, plan: new Proxy({}, { get: () => a => (a.fresh ? danh(a) : cho) }) });
        return d;
    }

    /* Thao trường: một khối đứng thành ô, vung giáo cùng nhịp theo người hô */
    function thao(K, dx, dy, o) {
        const { N } = K, cols = o.cols || 3, n = o.n, [X, Y] = K.at(dx, dy, 60), day = h => o.gio.some(([a, b]) => N.within(h, a, b)), beat = () => Math.floor(secs() / 6) % 4;
        for (let i = 0; i < n; i++) {
            const me = N.spot(X + (i % cols - (cols - 1) / 2) * 74, Y + Math.floor(i / cols) * 58), f = o.fire;
            K.man({ name: o.name, ring: o.ring ?? null, look: o.look(i), home: me, when: h => (day(h) ? 'tap' : N.within(h, ...NIGHT) ? 'ngu' : 'nghi'), plan: { tap: [{ go: me }, { do: 'work', s: 60, per: 1.5, sync: true, face: E_ }], nghi: () => nghi(K, f, i + 12, { say: o.say || {} }), ngu: () => ngu(K, f, i + 12) }, tick(a) { if (a.key !== 'tap' || a.moving || a.step?.go) return; const b = beat(); a.pose = b === 3 ? 'idle' : b === 2 ? 'raise' : 'work'; a.face = E_; } });
        }
        const lead = N.spot(X + cols * 37 + 74, Y + 24); K.man({ name: o.thay, ring: o.ring2 ?? null, look: o.thayLook, home: lead, when: h => (day(h) ? 'tap' : 'nghi'), plan: { tap: [{ go: lead }, { do: 'raise', s: 3, face: W_, say: o.ho, p: 0.6 }, { do: 'idle', s: 7, face: W_ }, { go: N.spot(X, Y - 46), v: 0.7 }, { do: 'idle', s: 4, face: S_, say: o.sua, p: 0.5 }], nghi: [{ go: lead }, { do: 'idle', s: 8, carry: 'cuon', face: S_ }, { do: 'sit', s: 24, fx: 'qi' }] } });
    }

    /* ---------- đoàn đi hàng dọc: hiện ở đầu lối, khuất ở cuối lối ---------- */
    /* list: [{look, name, chain, alpha, ring, say, carry, off}], when(h) sai thì cả đoàn khuất. loop: đi vòng kín, không khuất */
    function doan(K, o) {
        const { N } = K, R = Array.isArray(o.road) ? K.road(o.road) : o.road, gap = o.gap || 48, v = o.v || 0.6, n = o.list.length, g = { turn: 0, done: 0 }, sp = WALK * v, total = R.len + n * gap, d0 = N.rand() * total, on = o.when || (() => true), xong = a => { a.on = false; a.lap++; if (++g.done >= n) { g.done = 0; g.turn++; } };
        const list = o.list.map((q, i) => {
            const run = (from, a) => [...(from <= 0 ? [{ do: 'hide', s: Math.max(0.05, -from / sp), fix: 1 }] : []), { fn: () => { a.on = true; } }, ...R.go(Math.max(0, from), R.len, { off: q.off || 0, v, carry: q.carry, say: q.say, p: q.p ?? 0.16 }), { fn: () => xong(a) }];
            const a = K.man({ dam: 1, v0: q.alpha ?? 1, home: R.pos(0), ...q, alpha: q.alpha ?? 1, plan: { di: a => { return [{ do: 'hide', s: 900, fix: 1, until: () => g.turn >= a.lap }, { fn: () => { [a.x, a.y] = R.pos(0); } }, { do: 'hide', s: 0.1 + (o.nghi || 3), fix: 1 }, ...run(-i * gap, a)]; }, an: [{ do: 'hide', s: 9 }] }, when: h => (on(h) || a?.on ? 'di' : 'an'),
                tick(a, dt, h) {
                    if (!a.on) return; const e = R.pos(R.len), s = R.pos(0), k = Math.min(1, Math.hypot(a.x - e[0], a.y - e[1]) / 70, 0.12 + Math.hypot(a.x - s[0], a.y - s[1]) / 60); a.alpha = a.v0 * Math.max(0.02, k);
                },
                boot(a, h) { a.lap = 0; if (!on(h)) return; const d = d0 - i * gap; if (d >= R.len) { xong(a); K.jump(a, ...R.pos(R.len), null); } else K.jump(a, ...R.pos(Math.max(0, d), q.off || 0), run(d, a)); }
            });
            return a;
        });
        return { list, R };
    }
    /* Đội tuần đi vòng kín theo người dẫn; đêm thì xách đèn */
    function tuan(K, pts, n, o) {
        const { N } = K, way = pts.map(p => K.at(p[0], p[1], 0)), v = o.v || 0.75, steps = way.flatMap((p, i) => [{ go: p, v }, ...(i % 3 === 2 ? [{ do: 'idle', s: 2.4, say: o.say, p: 0.6 }] : [])]), den = a => { a.carry = o.den !== 0 && N.within(NhipSong.hour(), 18, 5.5) ? 'den' : null; };
        const lead = K.man({ name: o.dan || o.name, ring: o.ring ?? null, look: o.lead || o.look(0), lead: 1, plan: { x: steps }, tick: den }), list = [lead];
        for (let i = 1; i < n; i++) list.push(N.actor({ name: o.name, ring: o.ring2 ?? o.ring ?? null, look: o.look(i), follow: lead, gap: i * 50, tick: i % 2 ? null : den })); return list;
    }
    /* Một người chạy việc giữa các điểm */
    const chay = (K, o) => K.man({ ...o, home: K.at(...o.pts[0]), plan: o.plan || { x: o.pts.flatMap((p, i) => [{ go: K.at(p[0], p[1], 0), v: o.v || 1.5, carry: i % 2 ? o.carry : o.carry2 ?? o.carry, say: o.say, p: 0.3 }, { do: 'idle', s: p[2] || 4, carry: o.carry, face: p[3] ?? S_, say: o.toi, p: 0.4 }]) } });

    /* ---------- bàn ghi sổ, bàn xử ---------- */
    /* o: vao (lối vào), q: [[dx,dy]...] chỗ đứng từ đầu hàng ra cuối, time, n, mk(i) -> {look...}, hoi(a) lúc tới lượt, ra: [{ road, w, say, chain }] , alpha */
    function ban(K, o) {
        const { N } = K, R = K.road(o.vao), slots = o.q.map(p => K.at(p[0], p[1], 0)), Q = N.queue(i => { const p = slots[Math.min(i, slots.length - 1)], b = i ? slots[Math.min(i, slots.length) - 1] : o.nhin; return [p[0], p[1] + Math.max(0, i - slots.length + 1) * 6, b ? Math.atan2(b[1] - p[1], b[0] - p[0]) : N_]; }, o.time || 6, a => o.xong?.(a)), outs = o.ra.map(r => ({ ...r, R: K.road(r.road) })), sum = outs.reduce((s, r) => s + r.w, 0);
        const list = [];
        for (let i = 0; i < o.n; i++) {
            const base = o.mk(i), full = base.alpha ?? 1, v = o.v || 0.6;
            const ra = () => { let k = Math.random() * sum; const r = outs.find(q => (k -= q.w) < 0) || outs[0]; return r; };
            const steps = (a, stage) => {
                const r = ra();
                return [...(stage < 1 ? [{ do: 'hide', s: 3 + Math.random() * (o.gian || 14) }, { fn: () => { [a.x, a.y] = R.pos(0); a.chain = base.chain; a.end = null; } }, ...R.go(0, R.len, { v, off: (i % 3 - 1) * 14, say: o.di, p: 0.12 })] : []), { q: Q }, { fn: () => { o.hoi?.(a, r); } }, { do: r.pose || 'idle', s: 1.8, fix: 1, face: N_, say: r.nghe, p: 0.7 }, { fn: () => { if (r.chain != null) a.chain = r.chain; a.end = r.R; } }, ...r.R.go(0, r.R.len, { v: r.v || v, say: r.say, p: 0.3 }), { fn: () => { a.end = null; r.toi?.(a); } }];
            };
            list.push(K.man({ dam: 1, home: slots[Math.min(i, slots.length - 1)], ...base, alpha: full, plan: { x: a => steps(a, 0) },
                tick(a) {
                    const [sx, sy] = R.pos(0); let k = a.end ? Math.hypot(a.x - a.end.pos(a.end.len)[0], a.y - a.end.pos(a.end.len)[1]) / 60 : Math.hypot(a.x - sx, a.y - sy) / 60 + (a.step?.go ? 0.05 : 0.6); a.alpha = full * Math.max(0.03, Math.min(1, k));
                },
                boot(a) { a.chain = base.chain; if (i < Math.min(slots.length, o.n - 2)) { Q.list.push(a); K.jump(a, slots[i][0], slots[i][1], steps(a, 1)); } else K.jump(a, ...R.pos(0), steps(a, 0)); }
            }));
        }
        return { Q, list };
    }

    /* ---------- lời ---------- */
    const LUONG = ['Ba trăm năm rồi chưa thấy bổng.', 'Kho nói tháng sau phát. Tháng nào?', 'Giáp rách tự vá, kho hết da.', 'Nợ lương ta còn dài hơn cây giáo.'];
    const SAY_CU = { gac: ['Chân tê rồi.', 'Còn nửa canh nữa.', 'Đứng thẳng lên, tướng quân tới đấy.', 'Lại một ngày nợ lương.'], hoi: ['Đứng lại! Lệnh bài đâu?', 'Đi thẳng, đừng ngó ngang.', 'Có việc thì vào, không thì lui.'], doi: ['Đổi ca!', 'Vọng này giao lại cho ta.', 'Về ăn đi, cháo còn nóng.'], luong: LUONG, an: ['Lại cháo loãng.', 'Trên điện ăn đào, ta ăn cháo.', 'Còn nóng, húp lẹ.'], thu: ['Thư nhà... bị rọc sẵn rồi.', 'Viết về nhà, biết có tới không.'], met: ['Lưng ta như gãy.', 'Để ta nằm một lát.'], mai: ['Mài mãi cũng chưa đâm ai.', 'Giáo cùn là ăn roi.'], danh: ['Đỡ này!', 'Hở sườn rồi!'], luoi: ['Ngồi một chút thôi...', 'Canh giùm ta với.'], giat: 'Dạ! Tiểu tốt không ngủ!' };
    const SAY_MOI = { gac: ['Đứng gác cho người mình, chân đỡ mỏi.', 'Bổng tháng này phát đủ thật.', 'Cổng mở, ai cũng qua được.'], hoi: ['Đạo hữu cứ đi, không cần lệnh bài.', 'Ngài về rồi! Mời vào.'], doi: ['Đổi ca, huynh về nghỉ đi.', 'Vọng này để ta.'], luong: ['Phát đủ ba trăm năm nợ. Ta đếm hai lần.', 'Vân cô nương đọc sổ to cả điện nghe.'], an: ['Hôm nay có thịt.', 'Ăn chung một nồi, ngon hơn hẳn.'], thu: ['Thư nhà, dấu niêm còn nguyên.', 'Mẹ ta bảo xuân này về.'], met: ['Chợp mắt một lát.'], mai: ['Mài để giữ cổng, không để chĩa vào dân.'], danh: ['Đỡ này!', 'Khá lắm!'], luoi: ['Ngồi một chút thôi...'], giat: 'Dạ, ta dậy rồi!' };
    const lat = moi => (moi ? SAY_MOI : SAY_CU);

    /* ===========================================================
       A. THIÊN ĐÌNH
    =========================================================== */
    /* Lính của bốn thành: gác cổng nam trong và ngoài, trại, thao trường, đội tuần, tướng đi duyệt. Dân phố, chợ, quán ở nhipsong_thanh.js.
       MON_CHO: chỗ trại và thao trường của từng thành, tọa độ từ tâm sân */
    const MON_CHO = { nam_thien_mon: [[-520, 330], [820, -130]], dong_thien_mon: [[-520, 300], [-900, -130]], tay_thien_mon: [[-560, -700], [690, -620]], bac_thien_mon: [[430, 600], [-330, -610]] };
    const MON = {
        nam_thien_mon: { robe: '#5a80b8', boss: 'Hoắc Thống Lĩnh', gac: 'Nam Môn', ban: ['Thập vạn quân, thiếu ba vạn đôi giày.', 'Cổng này ta giữ, ngai kia mặc họ.'] },
        dong_thien_mon: { robe: '#c86a3a', boss: 'Đông Môn Tiên Tướng', gac: 'Đông Môn', ban: ['Mặt trời mọc trễ một khắc, ai chịu?', 'Kim Ô chưa ăn thì đừng mở cổng.'] },
        tay_thien_mon: { robe: '#8a8f9e', boss: 'Tây Môn Tiên Tướng', gac: 'Tây Môn', ban: ['Sổ áp giải thiếu hai số. Đếm lại!', 'Chuyến sau đi trước giờ Dậu.'] },
        bac_thien_mon: { robe: '#4a6a94', boss: 'Bắc Môn Tiên Tướng', gac: 'Bắc Môn', ban: ['Gió ngoài kia lạnh hơn hôm qua.', 'Đốt thêm lửa, đừng để ai cóng.'] }
    };
    function thienMon(N) {
        const M = MON[N.loc.id]; if (!M || !N.P) return; N.quiet();
        const K = kit(N), id = N.loc.id, moi = id === 'nam_thien_mon' ? thoi() !== 'court' : thoi() === 'moi', say = { ...lat(moi) }, nq = moi && id === 'nam_thien_mon', q = N.light ? 3 : 5;
        if (id === 'bac_thien_mon') Object.assign(say, { gac: ['Lông mày ta đóng băng rồi.', 'Gió ngoài vũ trụ, thổi vào tận xương.', 'Dậm chân đi, đứng im là cóng.'], an: ['Canh gừng, uống lẹ kẻo đông.', 'Nóng! Nóng! Sống lại rồi.'] });
        if (id === 'tay_thien_mon' && !moi) Object.assign(say, { gac: ['Lại một đoàn xuống mỏ.', 'Đừng nhìn mặt họ. Nhìn số thôi.', 'Ta cũng từng phi thăng đấy.'] });
        const { y1, ben } = TTM[id], [T, B] = MON_CHO[id], look = (i, t) => (nq ? NQ(i + t) : TB(M.robe)), name = nq ? 'Nghĩa Quân' : 'Thiên Binh', ring = 10;
        for (const y of [y1 + 60, y1 - 150, -520]) for (const s of [-1, 1]) K.lamp(s * 196, y, 62);
        const f = trai(K, ...T, { meat: moi, f: nq ? 'sepia(.5) hue-rotate(-30deg)' : '' }), rows = [y1 + 58, y1 - 130, y1 - 230, y1 - 330, y1 - 430].slice(0, q);
        gac(K, { posts: rows.flatMap((y, i) => (i ? [[-96, y, E_], [96, y, W_]] : [[-140, y, S_], [140, y, S_]])), road: T[1] < 0 ? [[T[0] + 90, T[1] + 90], [0, -520], [0, ben], [0, y1 + 70]] : [[T[0] * 0.8, T[1] + 40], [0, Math.max(T[1] - 90, 180)], [0, y1 + 70]], fire: f, look, name, ring, say, lazy: moi ? 0.06 : 0.22 });
        duyet(K, { desk: [250, -170], name: nq ? 'Nghĩa Quân Đà Chủ' : M.boss, ring: 16, look: nq ? L('out_armor', 'm', '#8a2f2a', '#1b1b22', '#ffd479') : KG(), ban: nq ? ['Cổng này từ nay không khóa ban đêm.', 'Ai muốn về hạ giới thì để họ đi.'] : M.ban, mang: moi ? ['Buồn ngủ thì đổi ca, đừng gục ở đây.', 'Thức đêm cực lắm, ta biết.'] : ['Ngủ gật? Trừ thêm một tháng bổng!', 'Mắt để đâu? Để trên gối à?', 'Đứng thẳng! Ba mươi roi!'], khen: moi ? ['Vất vả rồi.', 'Tay có lạnh không?'] : ['Mũ lệch. Sửa.', 'Giáo để cao lên.', 'Hôm nay có ai qua không?', 'Ừ. Được.'] });
        trong(K, -300, -80, { look: look(1, 0), ring });
        const tap = N.light ? 4 : id === 'nam_thien_mon' ? 9 : 6;
        thao(K, ...B, { n: tap, cols: N.light ? 2 : 3, gio: [[6, 10], [14, 17]], fire: f, look: i => look(i, 1), name, ring, thay: nq ? 'Giáo Đầu' : 'Kim Giáp Giáo Đầu', ring2: 14, thayLook: nq ? NQ(1) : KG('#a86a2a'), ho: ['Đâm! Thu! Đâm!', 'Một nhịp thôi! Lại!', 'Giáo ra như một người!'], sua: ['Tay thấp quá.', 'Ngươi, chậm nửa nhịp.', 'Được. Giữ thế đó.'], say });
        tuan(K, [[-1180, ben], [-190, ben], [-190, -560], [190, -560], [190, ben], [1180, ben], [150, ben + 50], [-150, ben + 50]], N.light ? 3 : 5, { name, dan: nq ? 'Nghĩa Quân Tuần' : 'Tuần Môn Quan', ring, look: i => look(i, 0), lead: nq ? NQ(0) : KG('#8f7a4a'), say: moi ? ['Góc này yên.', 'Đi tiếp, đừng ồn, đội kia đang ngủ.'] : ['Góc này sạch.', 'Mắt mở to vào.', 'Đi tiếp. Giữ hàng.'] });
        chay(K, { name: nq ? 'Văn Thư' : 'Tiên Lại', ring: 11, look: QUAN(2, '#3a4a6a'), pts: [[300, -130, 5, N_], [T[0] + 100, T[1] - 30, 3], [0, -560, 5, N_], [-120, y1 - 90, 3]], carry: 'sach', say: moi ? ['Sổ mới đây, ai muốn xem cứ xem!'] : ['Nhường đường! Sổ gấp!', 'Trễ sổ là mất đầu!'], toi: ['Ký vào đây.', 'Đếm lại quân số giúp ta.'] });
        MON_RIENG[id]?.(K, { moi, say, look, name, ring, f });
    }
    const MON_RIENG = {
        /* Nam: xét lệnh bài kẻ qua cổng */
        nam_thien_mon(K, { moi }) {
            const { N } = K, d = K.put('troi_kiemke', -236, 612, 112, { v: 0, name: moi ? 'Bàn đón khách' : 'Bàn xét lệnh bài' });
            K.man({ name: moi ? 'Nghĩa Quân Ghi Sổ' : 'Thủ Môn Lại', ring: 12, look: QUAN(1), home: [d.x, d.y - 26], plan: { x: [{ go: [d.x, d.y - 26] }, { do: 'idle', s: 7, face: S_, carry: 'cuon', say: moi ? ['Tên gì cũng được, ghi cho biết đường đón.', 'Lên thăm người nhà? Vào đi.'] : ['Lệnh bài.', 'Dấu này mờ. Đợi.', 'Phí qua cổng: ba viên tiên ngọc.'], p: 0.6 }] } });
            ban(K, { n: N.light ? 4 : 6, vao: [[60, 724], [-40, 712], [-90, 704]], q: [[-236, 656], [-196, 684], [-148, 694], [-100, 700]], nhin: [d.x, d.y], time: 9, gian: 8, mk: i => ({ name: 'Tiên Nhân Qua Cổng', look: L(['out_tien', 'out_dao', 'out_hac', 'out_moc'][i % 4], i % 2 ? 'f' : 'm', ['#b8c8e0', '#8a93a8', '#e8e8ee', '#5f7a5a'][i % 4]), carry: null }), ra: [{ road: [[-236, 656], [-60, 612], [0, 440], [0, -100], [0, -430]], w: 3, say: moi ? ['Không phải nộp phí nữa à?'] : ['Phí lại tăng.', 'Nhanh, kẻo họ đổi ý.'] }, { road: [[-236, 656], [-60, 690], [60, 724]], w: moi ? 0 : 1, pose: 'hit', nghe: 'Dấu này là thật mà!', say: ['Về xin dấu lại, mất mười năm.'] }] });
        },
        /* Đông: đón mặt trời, nuôi Kim Ô */
        dong_thien_mon(K, { moi }) {
            const { N } = K, [x, y] = K.at(520, 380, 40); N.prop('spirittree', x + 90, y - 40, 170, { v: 0, f: 'sepia(.95) saturate(3) hue-rotate(-14deg) brightness(1.12)' }); K.torch(x + 90, y - 30);
            for (let i = 0; i < 2; i++) { const a = K.at(480 + i * 130, 400, 20); K.beast('bird', { name: 'Kim Ô non', scale: 0.62, home: a, plan: { x: [{ go: a, v: 0.8 }, { do: 'idle', s: 7, face: i ? W_ : E_ }, { go: K.at(420 + i * 190, 450 - i * 40, 20), v: 0.8 }, { do: 'work', s: 3, per: 1.4 }] } }); }
            K.man({ name: 'Người Nuôi Thần Điểu', ring: 12, look: L('out_hoang', 'f', '#d9801e', '#1b1b22', '#ffe07a'), home: [x, y], plan: { x: [{ go: N.spot(x - 30, y + 30) }, { do: 'work', s: 7, per: 1.7, fx: 'dust', face: E_, say: ['Ăn đi, sáng mai còn phải mọc.', 'Đừng mổ tay ta.', 'Con này tối qua lại trốn đi chơi.'], p: 0.6 }, { go: N.spot(x + 90, y + 40), carry: 'bao' }, { do: 'sit', s: 12, face: W_ }] } });
            /* Rạng đông: cả cổng quay về hướng đông chào mặt trời */
            K.man({ name: 'Tư Thần Quan', ring: 14, look: QUAN(3, '#c8742a'), home: K.at(560, -40), when: h => (N.within(h, 4.6, 6.6) ? 'moc' : 'x'), plan: { moc: [{ go: K.at(560, -40) }, { do: 'raise', s: 6, face: E_, say: ['Mặt trời mọc! Mở cửa Đông!', 'Kim Ô thứ ba, lượt của ngươi.'], p: 0.8 }, { do: 'bow', s: 5, face: E_ }], x: [{ go: K.at(560, -40) }, { do: 'idle', s: 10, carry: 'cuon', face: E_, say: ['Giờ mọc, giờ lặn, sai một khắc là tội.'], p: 0.3 }, { do: 'sit', s: 26, fx: 'qi' }] } });
        },
        /* Tây: đường áp giải tiên nô; sau m17 thì người mỏ đi ngược về */
        tay_thien_mon(K, { moi }) {
            const { N } = K, n = N.light ? 4 : 7, SO = ['Đi. Đừng ngoái lại.', 'Số 7.112, giữ hàng!'], KHO = ['Nước... cho xin ngụm nước.', 'Ta từng là chưởng môn một phái.', 'Dưới mỏ có trời không?', '...'];
            const no = i => ({ name: moi ? 'Người Mỏ Về' : `Số ${(7012 + i * 131).toLocaleString('vi-VN')}`, chain: !moi, look: L('job_mo', i % 3 === 1 ? 'f' : 'm', '#7d7468', '#33291f', '#4a433c', '#5a4a3a', { skin: '#d8a47c' }), say: moi ? ['Về nhà. Ta nhớ đường mà.', 'Trời... trời thật kìa.', 'Cổ tay nhẹ quá.'] : KHO, p: 0.22, carry: moi && i % 2 ? 'bao' : null }), gb = i => ({ name: moi ? 'Nghĩa Quân' : 'Giám Binh', ring: 11, look: moi ? NQ(i) : TB('#3f6f9e'), say: moi ? ['Từ từ thôi, không ai đuổi nữa.'] : SO, p: 0.3 });
            const ben = TTM.tay_thien_mon.ben, di = [[40, -560], [30, -300], [0, ben + 30], [-600, ben + 34], [-1300, ben + 30], [-1780, ben + 30]]; doan(K, { road: moi ? di.slice().reverse() : di, v: moi ? 0.62 : 0.5, gap: 54, nghi: 12, list: [gb(0), ...Array.from({ length: n }, (_, i) => no(i)), gb(1)] });
            K.put('troi_xetu', -560, -240, 150, { v: 0, name: moi ? 'Xe tù bỏ không' : 'Xe tù' }); const d = K.put('troi_kiemke', -1130, 30, 108, {});
            K.man({ name: moi ? 'Người Gỡ Sổ' : 'Áp Giải Lại', ring: 12, look: QUAN(0, '#4a4a5a'), home: [d.x, d.y - 26], plan: { x: [{ go: [d.x, d.y - 26] }, { do: 'idle', s: 8, face: E_, carry: 'cuon', say: moi ? ['Tên thật là gì? Ta ghi lại cho.', 'Gạch số, chép tên. Còn bốn vạn trang.'] : ['Đếm: bảy. Sổ ghi tám. Còn một đâu?', 'Chết dọc đường thì gạch.', 'Giao đủ số, ký vào.'], p: 0.6 }] } });
            K.beast('tiger', { name: 'Bạch Hổ canh cổng', scale: 0.7, home: K.at(-1220, -290), plan: { x: [{ go: K.at(-1220, -290), v: 0.6 }, { do: 'idle', s: 16, face: W_ }, { go: K.at(-1000, -250), v: 0.6 }, { do: 'idle', s: 9, face: E_ }] } });
        },
        /* Bắc: rét, quét tuyết, nấu canh gừng, đứng trông ra ngoài vũ trụ */
        bac_thien_mon(K, { f, ring, look, name }) {
            const { N } = K; K.fire(300, -640, {}); for (let i = 0; i < 2; i++) { const p = [[-330, -40], [120, 480], [560, -40], [-700, -30]].map(q => K.at(q[0] + i * 60, q[1] - i * 30)); K.man({ name: 'Lính Quét Tuyết', ring, look: L('job_quet', i ? 'f' : 'm', '#5a7a9c'), home: p[0], plan: { x: p.slice(i * 2, i * 2 + 2).flatMap(q => [{ go: q }, { do: 'work', s: 14, per: 1.5, fx: 'dust', face: i ? W_ : E_, say: ['Quét xong lại phủ.', 'Tuyết này từ ngoài trời bay vào.'], p: 0.3 }]) } }); }
            const c = K.put('ding', f.x - K.cx + 96, f.y - K.cy - 10, 74, { v: 0 }); K.man({ name: 'Hỏa Đầu Quân', ring: 11, look: L('out_peasant', 'm', '#8a5a3a'), home: [c.x - 40, c.y + 18], plan: { x: [{ go: N.spot(c.x - 40, c.y + 20) }, { do: 'work', s: 9, per: 1.8, face: E_, say: ['Canh gừng đây! Ai cóng thì tới!', 'Cho thêm gừng, bớt nước.'], p: 0.6 }, { go: K.at(130, 620), carry: 'khay' }, { do: 'idle', s: 3, carry: 'khay', say: 'Uống đi, còn nóng.', p: 0.7 }, { go: K.at(-130, 520), carry: 'khay' }, { do: 'idle', s: 3, carry: 'khay', say: 'Mỗi người một ngụm.', p: 0.6 }] } });
            for (let i = 0; i < 3; i++) { const a = i * 2.1, p = K.at(300 + Math.cos(a) * 72, -630 + Math.sin(a) * 40); K.man({ name, ring, look: look(i, 0), home: p, plan: { x: [{ go: p }, { do: 'idle', s: 9, face: a + Math.PI, say: ['Lại gần lửa, đừng cháy áo.', 'Ngoài kia có gì? Không có gì cả.'], p: 0.3 }, { do: 'raise', s: 3, face: a + Math.PI }, { do: 'sit', s: 14 }] } }); }
        }
    };
    NhipSong.makers.push(thienMon);

    /* Lăng Tiêu Bảo Điện: chầu giờ Mão, việc bút mực ban ngày, ca vũ buổi tối, đêm chỉ còn lính gác */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'lang_tieu' || !N.P) return; N.quiet();
        const K = kit(N), moi = thoi() === 'moi', say = lat(moi), T = [0, -1400], look = () => TB(moi ? '#5f7fa0' : '#5a80b8');
        const f = trai(K, 620, 190, { leu: [-110], meat: moi });
        /* Cổng chính ở y = 500, đại điện lùi tận y = -1450: gác hai bên cổng và hai bên chân thềm */
        gac(K, { posts: [[-130, 560, S_], [130, 560, S_], [-150, 400, E_], [150, 400, W_], ...(N.light ? [] : [[-150, -480, E_], [150, -480, W_]]), [-190, -1385, S_], [190, -1385, S_]], road: [[500, 250], [330, 250], [30, 270], [0, 420], [0, 620], [40, 420], [40, -400], [40, -640], [40, -1340]], fire: f, look, ring: 10, say, lazy: moi ? 0.04 : 0.16 });
        duyet(K, { desk: [190, 330], name: 'Kim Giáp Tiên Tướng', ring: 16, look: KG(), ban: moi ? ['Điện không có ngai, vẫn phải có người gác.'] : ['Trong điện yến tiệc, ngoài điện nhịn đói.', 'Ai đi ngang ngai phải cúi đầu.'], mang: ['Ngủ trước ngai rồng? Muốn mất đầu à?', 'Dậy! Kìa bá quan nhìn!'], khen: ['Giáp lau rồi đấy. Tốt.', 'Đứng xích ra nửa bước.', 'Đêm qua có động gì không?'] });
        trong(K, -660, 280, { look: look(), ring: 13, goi: 'Đổi ca!' });
        /* Bá quan: văn bên đông, võ bên tây */
        const VE = [[0, 660], [0, 420], [0, 60], [0, -400], [0, -640], [0, -1000], [0, -1180]], R = K.road(VE), n = N.light ? 6 : 12, desks = [[-236, -130], [-110, -180], [130, -160], [256, -120]].map(([x, y]) => K.put('phu_anthu', x, y, 112, { v: 0 })), tau = () => Math.floor(secs() / 9) % 5;
        for (let i = 0; i < n; i++) {
            const vo = i % 2, r = Math.floor(i / 2), p = K.at((vo ? -1 : 1) * (112 + (r % 2) * 62), T[1] + 80 + Math.floor(r / 2) * 62, 0), d = desks[i % desks.length], canh = i < desks.length;
            K.man({
                name: vo ? 'Võ Quan' : ['Tư Lục Quan', 'Hộ Bộ Tiên Quan', 'Lễ Bộ Tiên Quan', 'Ngự Sử'][r % 4], ring: 14 + i % 3, look: vo ? (r % 2 ? L('out_kim', 'm', '#a8322a', '#1b1b22', '#ffd479') : KG(['#c8902e', '#8a5a3a'][r % 2])) : QUAN(i / 2 | 0), home: p,
                when: h => (N.within(h, 4.6, 7) ? 'chau' : N.within(h, 7, 17.5) ? 'viec' : 've'),
                plan: {
                    chau: a => (a.fresh ? [{ fn: () => { [a.x, a.y] = R.pos(Math.max(0, 580 - i * 46)); } }, ...R.go(Math.max(0, 580 - i * 46), R.len, { v: 1.15, off: vo ? 18 : -18, say: moi ? ['Hôm nay đọc sổ thuế, đừng tới trễ.'] : ['Lát nữa đừng ai nhắc chuyện mỏ.', 'Mũ ta có lệch không?', 'Bệ hạ hôm nay vui hay giận?'], p: 0.14 }), { go: p }] : []).concat([{ go: p }, { do: 'idle', s: 40, fix: 1, face: N_ }]),
                    viec: () => {
                        if (canh) { const s = [d.x, d.y - 24]; return [{ go: s }, { do: 'sit', s: 24, face: S_, say: moi ? ['Khoản này trả lại Phi Thăng Trì.', 'Đọc to lên, cho người ngoài nghe.'] : ['Khoản này... ghi là hao hụt.', 'Gạch. Viết lại cho đẹp.', 'Số linh tủy không khớp. Kệ.'], p: 0.5 }, { do: 'idle', s: 7, carry: 'cuon', face: S_ }, { go: K.at(-60 + i * 40, -250), carry: 'sach' }, { do: 'idle', s: 4, carry: 'sach', face: S_ }]; }
                        const A = desks[(i + 1) % desks.length], B = desks[(i + 2) % desks.length], C = K.at(vo ? 500 : -420, vo ? 20 : -20); return [{ go: N.spot(A.x + 30, A.y + 30), v: vo ? 0.9 : 1.2, carry: vo ? null : 'sach', say: ['Tờ này cần dấu của ngài.', 'Xem giúp ta khoản này.'], p: 0.3 }, { do: 'idle', s: 5, face: N_, carry: vo ? null : 'sach' }, { go: C, carry: vo ? null : 'cuon' }, { do: 'idle', s: 8, face: vo ? W_ : E_, carry: 'cuon', say: vo ? ['Biên cương xin lương, họ bảo đợi.', 'Trăm vạn quân, một chữ ký.'] : ['Chép ba bản, giấu một bản.'], p: 0.4 }, { go: N.spot(B.x - 30, B.y + 30), carry: vo ? null : 'sach' }, { do: 'idle', s: 5, face: N_ }];
                    },
                    ve: a => (a.fresh ? [...R.go(R.near(a.x, a.y), 0, { v: 0.95, say: ['Tan rồi, về thôi.', 'Tới phủ ta uống chén rượu?'], p: 0.12 })] : []).concat([{ do: 'hide', s: 30 }])
                },
                tick(a) { if (a.key !== 'chau' || a.moving || a.step?.do !== 'idle') return; const k = tau(); a.pose = k === 0 ? 'bow' : k === 2 && r === 1 && !vo ? 'raise' : 'idle'; a.face = k === 0 ? N_ : i % 2 ? E_ : W_; if (Math.hypot(a.x - p[0], a.y - p[1]) < 8) a.face = k === 0 ? N_ : k === 2 ? turn(a, { x: K.cx + 112, y: K.cy + T[1] + 140 }) : N_; if (k === 2 && r === 1 && !vo && Math.random() < 0.02) NhipSong.say(a, moi ? ['Xin đọc to khoản linh tủy tháng này.', 'Bốn ngàn người mỏ đã về nhà.'] : ['Muôn tâu, mỏ Vô Quang xin thêm người.', 'Khởi tấu: hạ giới yên ổn, dâng đủ thuế.', 'Muôn tâu, lính Nam Môn đòi bổng.']); }
            });
        }
        const bac = K.at(70, T[1] + 14, 4); K.man({ name: moi ? 'Người Đọc Sổ' : 'Truyền Chỉ Quan', ring: 15, look: L('out_court', 'm', moi ? '#5a6a7a' : '#a8322a', '#c8c8d0', '#ffd479'), home: bac, when: h => (N.within(h, 4.8, 7) ? 'chau' : N.within(h, 7, 19) ? 'x' : 'dem'), plan: { chau: [{ go: bac, carry: 'cuon' }, { do: 'idle', s: 7, face: S_, carry: 'cuon', say: moi ? ['Khoản thứ nhất: linh tủy, trả về dân.', 'Ngai để trống. Ai có việc cứ nói.'] : ['Có việc thì tâu, không việc bãi triều!', 'Quỳ!', 'Bệ hạ nghe rồi. Người tiếp theo.'], p: 0.8 }, { do: 'raise', s: 2, face: S_ }], x: [{ go: bac }, { do: 'work', s: 9, per: 2, face: W_, say: ['Bậc ngọc này mỗi ngày lau ba lượt.'], p: 0.3 }, { go: K.at(-180, 250), carry: 'cuon' }, { do: 'idle', s: 6, carry: 'cuon', face: E_ }], dem: [{ do: 'hide', s: 20 }] } });
        /* Tiên nga bưng khay thành hàng */
        doan(K, { road: [[1000, -60], [420, -60], [330, 90], [60, 150], [0, -300], [0, -640], [0, -1300]], v: 0.72, gap: 58, nghi: 9, when: h => N.within(h, 6, 21), list: Array.from({ length: N.light ? 3 : 5 }, (_, i) => ({ name: 'Tiên Nga', ring: 11, look: NGA(i), carry: 'khay', say: moi ? ['Trà cho mọi người, không phải cho ngai.'] : ['Đi khẽ thôi.', 'Đào này đủ nuôi một thôn cả năm.', 'Đổ một giọt là đi đày.'], p: 0.1 })) });
        /* Ca vũ buổi tối ở sân sáng */
        const V = N.light ? 3 : 6; for (let i = 0; i < V; i++) { const a0 = i / V * SCENERY_TAU, c = [K.cx - 60, K.cy + 245]; K.man({ name: 'Vũ Cơ', ring: 11, look: NGA(i), home: c, when: h => (N.within(h, 18.5, 22) ? 'mua' : N.within(h, 9, 11) ? 'tap' : 'an'), plan: { mua: [{ do: 'raise', s: 99 }], tap: [{ do: 'raise', s: 99 }], an: a => [...(a.fresh ? [{ go: K.at(330, 90), v: 0.9 }, { go: K.at(20, -480), v: 0.9 }] : []), { do: 'hide', s: 20 }] }, tick(a, dt) { if (a.key === 'an') return; const t = secs() * 0.32, w = a0 + t, R0 = 78 + 26 * Math.sin(t * 2.1), x = c[0] + Math.cos(w) * R0 * 1.5, y = c[1] + Math.sin(w) * R0 * 0.62, d = Math.hypot(x - a.x, y - a.y), m = Math.min(1, dt * 5); if (d > 260) { a.x = x; a.y = y; } else { a.x += (x - a.x) * m; a.y += (y - a.y) * m; } a.face = Math.cos(w * 2) > 0 ? E_ : W_; a.pose = 'raise'; } }); }
        for (const [i, x] of [-250, 130].entries()) { const p = K.at(x, 320, 0); K.man({ name: 'Nhạc Công', ring: 11, look: L('out_scholar', i ? 'm' : 'f', '#7f6fa8'), home: p, when: h => (N.within(h, 18.5, 22) ? 'x' : 'an'), plan: { x: [{ go: p }, { do: 'sit', s: 40, face: N_, fx: 'qi' }], an: [{ do: 'hide', s: 20 }] } }); }
        tuan(K, [[700, -300], [620, -430], [620, -680], [600, -1180], [0, -1150], [-600, -1180], [-620, -680], [-620, -430], [-700, -300], [0, -330]], N.light ? 3 : 4, { name: 'Thiên Binh', dan: 'Tuần Điện Quan', ring: 10, look, lead: KG('#8f7a4a'), say: ['Quanh điện yên.', 'Bước đều, đừng khua giáp.'] });
    });

    /* Phi Thăng Trì: cột sáng đưa người lên cầu gỗ, giám binh xích lại, xếp hàng ghi sổ, đóng dấu nung, gom đủ thì áp giải đi. Sau m17: đón người, trả tên */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'phi_thang_tri' || !N.P) return; N.quiet();
        const K = kit(N), moi = thoi() === 'moi', say = lat(moi), gb = (i = 1, t = 0) => (moi ? NQ(i + t) : TB('#3f6f9e')), ten = moi ? 'Nghĩa Quân' : 'Giám Binh', S = { pier: null, beam: -99, pen: [], batch: 0, away: false }, pier = K.xy(-440, 326), light = N.light;
        const f = trai(K, 610, 470, { leu: [110], gia: [236, 60], meat: moi });
        gac(K, { posts: [[-150, 262, S_], [-150, 396, N_], [62, 250, W_], [62, 130, W_], ...(light ? [] : [[-150, -30, E_], [62, 10, W_]])], road: [[470, 500], [170, 520], [60, 440], [16, 330], [16, -30]], fire: f, look: gb, name: ten, ring: 11, lazy: moi ? 0.05 : 0.14, say: { ...say, hoi: moi ? ['Đạo hữu mới lên? Đi thẳng, có trà.'] : ['Xếp hàng! Không ai được chen.', 'Nhìn gì? Muốn đeo xích chung à?', 'Cúi đầu xuống!'], gac: moi ? ['Hồi trước chỗ này toàn tiếng khóc.', 'Hồ hôm nay trong ghê.'] : ['Hôm nay lên nhiều ghê.', 'Thư của chúng gom về bàn, đừng đọc.', 'Mỗi đứa một số, dễ nhớ hơn tên.'] } });
        duyet(K, { desk: [300, -250], name: moi ? 'Đà Chủ Đón Người' : 'Tổng Giám Binh', ring: 13, look: moi ? NQ(0) : KG('#a8742a'), ban: moi ? ['Ai chưa có chỗ ở thì về Vạn Tiên Thành.'] : ['Mỏ đòi thêm trăm người trước rằm.', 'Hôm nay thiếu hai số. Bắt bù.'], mang: moi ? ['Mệt thì đổi ca đi.'] : ['Ngủ? Hay muốn xuống mỏ ngủ cho lâu?', 'Lơ là là chúng chạy hết!'], khen: moi ? ['Nói năng nhẹ nhàng thôi, họ còn sợ.'] : ['Roi để đâu? Cầm lên.', 'Đứa nào ngẩng đầu thì ghi lại.', 'Hàng thẳng rồi. Giữ vậy.'] });
        /* Bàn kiểm kê, lò nung dấu, đống đồ tịch thu */
        const d = K.put('troi_kiemke', -70, -130, 132, { v: 0, name: moi ? 'Bàn trả tên' : 'Bàn kiểm kê' }), lo = K.put('brazier', 76, -150, 62, { v: 0 }), front = [d.x + 4, d.y + 46];
        const clerk = K.man({ name: moi ? 'Người Chép Tên' : 'Sổ Quan', ring: 12, look: L('out_court', 'm', '#2f3b5a', '#1b1b22', '#d8a93e', '#7a2a34'), home: [d.x, d.y - 26], plan: { x: [{ go: [d.x, d.y - 26] }, { do: 'idle', s: 3.5, face: S_, carry: 'cuon' }, { do: 'work', s: 2, per: 1.6, face: S_ }] } });
        const dau = K.man({ name: moi ? 'Bà Rót Trà' : 'Lính Đóng Dấu', ring: moi ? null : 11, look: moi ? L('npc_elder', 'f', '#8a9a7a', '#e8e8ee') : NGUC(), home: [lo.x + 4, lo.y + 30], plan: { x: [{ go: N.spot(lo.x + 40, lo.y + 22) }, { do: 'work', s: 5, per: 1.9, face: W_, fx: moi ? null : 'forge', carry: moi ? 'bat' : null }, { do: 'idle', s: 6, face: W_, carry: moi ? 'khay' : null }] } });
        const kho = K.put('phu_ruong', -250, -120, 78, { v: 0, name: moi ? 'Đồ trả lại chủ' : 'Đồ tịch thu' }); K.put('phu_giasach', -190, -206, 70, { v: 0 });
        K.man({ name: moi ? 'Người Trả Thư' : 'Tiên Lại', ring: 11, look: QUAN(2), home: [kho.x, kho.y + 30], plan: { x: [{ go: N.spot(kho.x - 6, kho.y + 34) }, { do: 'work', s: 6, per: 1.8, face: N_, say: moi ? ['Thư ba trăm năm trước. Còn người nhận không?', 'Kiếm của ai chuôi khắc chữ Lâm?'] : ['Kiếm tổ truyền? Ghi: sắt vụn.', 'Thư nhà. Đốt.', 'Cái nhẫn này... ta giữ hộ.'], p: 0.6 }, { go: N.spot(d.x - 78, d.y - 6), carry: 'bao' }, { do: 'idle', s: 3, face: E_, carry: 'sach' }] } });
        K.man({ name: ten, ring: 11, look: gb(), home: K.at(-20, 170), plan: { x: [{ go: K.at(22, 220, 0), v: 0.7 }, { do: moi ? 'idle' : 'work', s: 1.6, per: 1.6, fix: 1, face: W_, say: moi ? ['Không vội, ai cũng tới lượt.'] : ['Nhích lên!', 'Câm miệng, đứng thẳng!', 'Khóc cái gì? Chưa tới mỏ đâu.'], p: 0.7 }, { do: 'idle', s: 4, face: W_ }, { go: K.at(22, 40, 0), v: 0.7 }, { do: 'idle', s: 4, face: W_, say: moi ? ['Đói không? Bánh ở bàn kia.'] : ['Đếm số!', 'Đứa cuối hàng, đừng ngồi.'], p: 0.5 }] } });
        /* Lối ra đông, trận dịch chuyển ở cuối */
        const R = K.road([[110, -80], [560, -150], [900, -60], [1010, 10], [1090, 160], [1280, 320], [1440, 395]]), tran = R.pos(R.len), cap = light ? 3 : 5, slot = k => R.pos(18 + (cap - k) * 46), v = moi ? 0.7 : 0.55;
        N.prop('troi_tran', tran[0], tran[1], 190, { flat: 1, draw(g, o, now) { const t = now / 1000; g.save(); g.translate(o.x, o.y); g.scale(1, 0.46); for (const [r, w, k] of [[82, 4, 0.3], [62, 2, -0.5], [38, 2.6, 0.8]]) { g.strokeStyle = `rgba(150,214,255,${0.6 + 0.2 * Math.sin(t * 2 + r)})`; g.lineWidth = w; g.setLineDash([r * 0.5, r * 0.16]); g.lineDashOffset = t * 40 * k; g.beginPath(); g.arc(0, 0, r, 0, SCENERY_TAU); g.stroke(); } g.restore(); } });
        if (!moi) K.put('troi_xetu', 1330, 250, 150, { v: 0, name: 'Xe tù xuống mỏ' });
        /* Cột sáng phi thăng */
        N.prop('troi_cot', pier[0], pier[1], 700, { up: 30, draw(g, o, now) { const t = now / 1000 - S.beam; if (t < 0 || t > 3.4) return; const k = Math.min(1, t / 0.35) * Math.min(1, (3.4 - t) / 1.2), w = 34 + 8 * Math.sin(t * 12); g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(o.x - w, 0, o.x + w, 0); q.addColorStop(0, 'rgba(120,200,255,0)'); q.addColorStop(0.5, `rgba(226,246,255,${0.85 * k})`); q.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = q; g.fillRect(o.x - w, o.y - 620, w * 2, 622); glow(g, o.x, o.y - 10, 90, '190,232,255', 0.6 * k); g.restore(); } });
        /* Người mới lên */
        const line0 = Array.from({ length: 7 }, (_, i) => [-56 + i * 5, -78 + i * 47]), slots = line0.map((p, i) => (i ? K.at(p[0], p[1], 0) : front)), Q = N.queue(i => { const p = slots[Math.min(i, 6)], b = i ? slots[Math.min(i, 6) - 1] : [d.x, d.y]; return [p[0], p[1] + Math.max(0, i - 6) * 40, Math.atan2(b[1] - p[1], b[0] - p[0])]; }, 6.5, () => {}), count = light ? 8 : 16; let so = 7300 + Math.floor(N.rand() * 1600);
        const goi = i => (moi ? 'Người Mới Phi Thăng' : 'Kẻ Phi Thăng');
        for (let i = 0; i < count; i++) {
            const len = [{ do: 'hide', s: 2 + i * 1.5 }, { do: 'hide', s: 400, fix: 1, until: a => !S.pier && secs() - S.beam > 15 && Q.list.length < 6 }, { fn: a => { S.pier = a; S.beam = secs(); [a.x, a.y] = pier; a.chain = 0; a.name = goi(i); a.shown = secs(); } }, { do: 'raise', s: 2.6, fix: 1, face: E_ }, { do: 'idle', s: 2.2, fix: 1, face: E_, say: moi ? ['Đây là... Tiên Giới?', 'Thơm quá, mùi trà?'] : ['Đây là Tiên Giới?', 'Ta... phi thăng rồi!', 'Tiên nhạc đâu?', 'Các vị là tới đón ta?'], p: 0.9 }, wait(() => S.bat && !S.bat.moving, 7, { face: E_ }), ...(moi ? [] : [{ fn: a => { a.chain = 1; } }, { do: 'hit', s: 1.3, fix: 1, face: E_, say: ['Các ngươi làm gì vậy!', 'Linh lực của ta...!'], p: 0.6 }, { do: 'bow', s: 2, fix: 1, face: E_ }]), { go: K.xy(-190, 326), v: 0.6 }, { fn: () => { S.pier = null; } }, { go: K.at(-100, 326, 0), v: 0.6 }];
            const hoi = [{ q: Q }, { fn: a => { a.k = S.pen.length; a.lot = S.batch; a.toi = 0; S.pen.push(a); NhipSong.say(clerk, moi ? ['Tên thật của ngươi là gì?', 'Chữ này viết sao? Ta chép cho đúng.'] : ['Ở đây không ai cần tên.', 'Linh căn dùng được. Xuống mỏ.', 'Nghề cũ? Vô dụng. Xuống mỏ.']); if (!moi) a.name = `Số ${(++so).toLocaleString('vi-VN')}`; } }, { go: [lo.x - 34, lo.y + 26], v: 0.7 }, { do: moi ? 'idle' : 'hit', s: 1.8, fix: 1, face: E_, fx: null, carry: moi ? 'bat' : null, say: moi ? ['Đa tạ. Ấm quá.'] : ['Á!', '...!', 'Ta có tên. Ta tên là...'], p: 0.8 }];
            const cho = [{ go: a => slot(a.k), v: 0.7 }, { fn: a => { a.toi = 1; } }, { do: moi ? 'idle' : 'sit', s: 400, fix: 1, face: E_, until: a => S.batch !== a.lot, say: moi ? ['Vạn Tiên Thành xa không?'] : ['Ta tu ba ngàn năm để tới đây.', 'Đừng khóc. Để dành nước.', 'Sư phụ dặn lên trời thì nhớ gửi thư...'], p: 0.5 }];
            const di = [{ fn: a => { a.di = 1; } }, ...R.go(300, R.len, { v, say: moi ? ['Đi thôi, nghe nói có quán mì.'] : ['...', 'Đi đâu vậy?', 'Đi bảy ngày, chỉ có xuống.'], p: 0.1 }), { fn: a => { a.di = 0; } }];
            K.man({ dam: 1, name: goi(i), look: THANG(i), home: pier, plan: { x: () => [...len, ...hoi, ...cho, ...di] }, boot(a) { const m = Math.min(light ? 4 : 7, count - 3); if (i < m) { a.chain = moi ? 0 : 1; Q.list.push(a); K.jump(a, ...slots[i], [...hoi, ...cho, ...di]); } else if (i < m + 2) { a.chain = moi ? 0 : 1; a.k = i - m; a.lot = 0; a.toi = 1; S.pen.push(a); if (!moi) a.name = `Số ${(++so).toLocaleString('vi-VN')}`; K.jump(a, ...slot(a.k), [...cho, ...di]); } else K.jump(a, ...pier, null); }, tick(a) {
                a.alpha = a.di ? Math.min(1, Math.max(0.03, Math.hypot(a.x - tran[0], a.y - tran[1]) / 60)) : a.shown && secs() - a.shown < 1.4 ? Math.max(0.05, (secs() - a.shown) / 1.4) : 1;
            } });
        }
        /* Hai người ra tận cầu bắt (đón), hai người áp giải (dẫn đường) */
        for (const s of [0, 1]) { const w = K.at(-210 + s * 34, s ? 345 : 305, 0), b = K.xy(-396, s ? 344 : 310); const a = K.man({ name: ten, ring: 11, look: gb(s), home: w, plan: { x: [{ go: w, v: 0.9 }, { do: 'idle', s: 400, fix: 1, face: W_, until: () => S.pier && secs() - S.beam < 9, say: moi ? ['Sắp có người lên, thắp đèn đi.'] : ['Lại sắp có đứa nữa.', 'Hồ sáng lên là ra xích.'], p: 0.4 }, { do: 'idle', s: 1 + s * 0.4, fix: 1, face: W_ }, { go: b, v: 1.7 }, { do: moi ? 'raise' : 'work', s: 1.6, per: 1.6, fix: 1, face: W_, say: moi ? ['Chào mừng. Đừng sợ, không ai xích ngươi.'] : ['Lại thêm một kẻ phi thăng. Quỳ xuống!', 'Đưa tay ra!', 'Đón? Phải, đón ngươi đây.'], p: s ? 0.3 : 1 }, wait(() => !S.pier, 20, { face: W_ })] } }); if (!s) S.bat = a; }
        const ap = [0, 1].map(s => K.man({ name: ten, ring: 11, look: gb(s + 2), home: R.pos(s ? 4 : 18 + (cap + 1) * 46), boot: a => K.jump(a, ...R.pos(s ? 0 : 300), null), plan: { x: a => [{ go: R.pos(s ? 0 : 24 + (cap + 1) * 46, 0), v: 1.1 }, { fn: () => { a.san = 1; } }, { do: 'idle', s: 900, fix: 1, face: s ? E_ : W_, until: () => S.go === S.batch }, { fn: () => { a.san = 0; } }, ...(s ? [] : [{ do: 'raise', s: 0.8, fix: 1, say: moi ? 'Đủ người rồi, ta đi!' : 'Đủ số! Áp giải xuống Vô Quang Tiên Khoáng!', p: 1 }]), { fn: () => { if (!s) { S.pen = []; S.batch++; S.go = null; } } }, ...(s ? [wait(() => S.go !== S.batch, 3)] : []), ...R.go(s ? 0 : 24 + (cap + 1) * 46, R.len - 40, { v, say: moi ? ['Bên này là đường lên Vạn Tiên Thành.'] : ['Đi! Đừng ngoái lại.', 'Đứa nào ngã thì kéo dậy.'], p: 0.16 }), { do: 'idle', s: 3 + s * 2, face: S_, say: moi ? 'Trận này chỉ ấm một chút thôi.' : 'Vào trận. Từng đứa một.', p: 0.8 }, ...(s ? [] : [{ do: 'idle', s: cap * 1.3, fix: 1 }]), ...R.go(R.len - 40, 60, { v: 1.3 })] } }));
        K.man({ name: '', look: gb(), home: pier, plan: { x: [{ do: 'hide', s: 99 }] }, tick() { if (S.pen.length < cap) return; Q.t = Math.min(Q.t, 1); if (S.go == null && ap[0].san && ap[1].san && S.pen.every(a => a.toi)) S.go = S.batch; } });
    });

    /* Thần Đình: Đạo Vệ đứng như máy, đổi ca không lời; người chép thiên cơ không ngẩng đầu */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'than_dinh' || !N.P) return; N.quiet();
        const K = kit(N), look = () => L('foe_tram_thanh_ve', 'm', '#d8d0f0', '#e8e8f4', '#c9b46a'), [x, y] = K.at(560, 330), f = { x, y }, yen = ['...', 'Đúng giờ.', 'Không sai một nhịp.'];
        gac(K, { posts: [[-150, 400, E_], [150, 400, W_], [-130, 560, S_], [130, 560, S_], [-94, -120, E_], [94, -120, W_]], road: [[430, 330], [60, 330], [0, 400], [0, 600]], fire: f, look, name: 'Đạo Vệ', ring: 25, say: { di: 'Canh mới. Đi.', doi: yen, gac: yen, hoi: ['Tên ngươi đã có trong sổ.', 'Đi đúng vạch. Đừng chệch.'] }, thuc: 1, rest: i => [{ go: N.spot(x - 90 + (i % 3) * 90, y - 40 + Math.floor(i / 3) * 80) }, { do: 'sit', s: 60, fx: 'qi', face: S_ }] });
        for (let i = 0; i < (N.light ? 2 : 4); i++) { const d = K.put('phu_anthu', [-300, -160, 180, 310][i], -170, 108, { v: 0 }); K.man({ name: 'Thiên Cơ Lại', ring: 24, look: L('out_huvo', i % 2 ? 'f' : 'm', '#8f86b8', '#e8e8f4', '#d8d0f0'), home: [d.x, d.y - 24], plan: { x: [{ go: [d.x, d.y - 24] }, { do: 'sit', s: 30, face: S_, say: ['Mệnh này: hết. Dòng kế.', 'Một giới tắt. Gạch.', 'Chép. Đừng đọc.'], p: 0.5 }, { do: 'idle', s: 5, carry: 'cuon', face: S_ }, { go: K.at(-60 + i * 40, -60), carry: 'cuon' }, { do: 'raise', s: 4, face: S_, carry: 'cuon' }] } }); }
        tuan(K, [[0, -330], [420, -60], [330, 60], [330, 320], [-330, 330], [-560, 0], [-330, -330]], N.light ? 3 : 5, { name: 'Đạo Vệ', ring: 25, look, v: 0.8, den: 0, say: yen });
    });

    /* Tử Tiêu Cung: đạo đồng quét sân, bày bồ đoàn, nghe giảng lại bài cũ */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'tu_tieu' || !N.P) return; N.quiet();
        const K = kit(N), DD = i => L('out_dao', i % 2 ? 'f' : 'm', ['#8a78b8', '#a894c8', '#7a86b8'][i % 3], '#1b1b22', '#e8dcf4'), hoc = h => N.within(h, 6, 8.5) || N.within(h, 15, 17), n = N.light ? 4 : 6, [X, Y] = K.at(0, -215, 60);
        for (let i = 0; i < 6; i++) N.prop('phu_bodoan', X - 190 + i * 76, Y + (i % 2) * 34, 54, { flat: 1, v: 0 }); N.prop('phu_bodoan', X, Y - 96, 74, { flat: 1, v: 0 }); K.put('phu_luhuong', 110, -330, 44, { v: 0 });
        K.man({ name: 'Trưởng Đạo Đồng', ring: 21, look: L('npc_elder', 'm', '#b8a8d8', '#f0f0f4'), home: [X, Y - 100], when: h => (hoc(h) ? 'giang' : 'x'), plan: { giang: [{ go: [X, Y - 100] }, { do: 'sit', s: 12, face: S_, say: ['Đạo Tổ giảng ở đây ba lần. Ta chép ba lần.', 'Chỗ này Người dừng lại, không giảng tiếp.', 'Sáu chỗ ngồi. Ai cũng tưởng mình được chọn.'], p: 0.8 }], x: [{ go: K.at(-120, -60), carry: 'sach' }, { do: 'idle', s: 9, carry: 'sach', face: S_ }, { go: K.at(200, 230), carry: 'sach' }, { do: 'sit', s: 24, fx: 'qi' }] } });
        for (let i = 0; i < n; i++) { const m = [X - 190 + i * 76, Y + (i % 2) * 34], q = K.at([-420, 420, -160, 230, 60, -300][i], [240, -40, 520, 520, 260, -330][i]), viec = i % 3 === 0 ? [{ go: q }, { do: 'work', s: 16, per: 1.5, fx: 'dust', face: i % 2 ? W_ : E_, say: ['Hoa rụng cả vạn năm, quét không hết.', 'Quét khẽ, sư huynh đang nhập định.'], p: 0.3 }] : i % 3 === 1 ? [{ go: q, carry: 'ganhnuoc' }, { do: 'idle', s: 3 }, { go: K.at(q[0] - K.cx + 160, q[1] - K.cy + 60), carry: 'ganhnuoc' }, { do: 'work', s: 8, per: 2, fx: 'splash', face: E_ }] : [{ go: N.spot(m[0], m[1] + 26) }, { do: 'work', s: 5, per: 1.9, face: N_, say: ['Ghế của Thánh Nhân, phủi ba lượt.', 'Chỗ này trống từ ngày người đó đi.'], p: 0.4 }, { go: N.spot(X + 130, Y - 90) }, { do: 'raise', s: 3, face: W_ }]; K.man({ name: 'Đạo Đồng', ring: 19, look: i % 3 === 0 ? L('job_quet', i % 2 ? 'f' : 'm', '#8a78b8') : DD(i), home: q, when: h => (hoc(h) ? 'hoc' : N.within(h, 22, 4) ? 'dem' : 'viec'), plan: { hoc: [{ go: m }, { do: 'sit', s: 40, face: N_, fx: i % 2 ? 'qi' : null }], viec, dem: [{ go: m }, { do: 'sit', s: 80, fx: 'qi', face: S_ }] } }); }
        gac(K, { posts: [[-130, 560, S_], [130, 560, S_]], road: [[330, 330], [40, 340], [0, 400], [0, 600]], fire: { x: K.cx + 420, y: K.cy + 300 }, look: DD, name: 'Tử Tiêu Đạo Đồng', ring: 20, say: { hoi: ['Đạo hữu tới nghe giảng? Trễ mấy kỷ rồi.'], doi: ['Sư huynh nghỉ đi.'], gac: ['Giữ cửa cho một gian phòng trống.'], di: 'Tới phiên ta rồi.' }, thuc: 1, rest: i => [{ go: K.at(400 + i * 60, 290) }, { do: 'sit', s: 40, fx: 'qi' }, { do: 'idle', s: 8, carry: 'sach' }] });
    });

    /* Tây Phương Cực Lạc: tụng kinh, kinh hành quanh ao, tín đồ quỳ mãi không dậy */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'cuc_lac' || !N.P) return; N.quiet();
        const K = kit(N), TANG = i => L(i % 3 ? 'out_kasaya' : 'out_phat', i % 4 === 3 ? 'f' : 'm', i % 2 ? '#d8a040' : '#c8742a'), [X, Y] = K.at(-20, -215, 60), khoa = h => N.within(h, 4, 7) || N.within(h, 17, 19.5);
        const mo = K.put('owbell', 210, -330, 96, { v: 0 }); K.man({ name: 'Tăng Gõ Chuông', ring: 21, look: TANG(1), home: [mo.x - 46, mo.y + 16], plan: { x: [{ go: N.spot(mo.x - 48, mo.y + 18) }, { do: 'work', s: 6.6, per: 3.3, fix: 1, face: E_ }, { do: 'sit', s: 24, face: S_ }] } });
        for (let i = 0; i < (N.light ? 4 : 8); i++) { const p = N.spot(X - 150 + (i % 4) * 92, Y + Math.floor(i / 4) * 66); N.prop('phu_bodoan', p[0], p[1] + 5, 50, { flat: 1, v: 0 }); const w = K.at([-420, 380, -180, 160, 60, -60, 420, -520][i], [60, 0, 480, 300, 560, 110, -160, -60][i]); K.man({ name: 'Tăng Nhân', ring: 20, look: TANG(i), home: p, when: h => (khoa(h) ? 'kinh' : N.within(h, 21, 4) ? 'thien' : 'viec'), plan: { kinh: [{ go: p }, { do: 'sit', s: 26, face: N_, say: ['Nam mô...', 'Buông xuống. Buông hết xuống.'], p: 0.4 }, { do: 'bow', s: 5, face: N_ }], thien: [{ go: p }, { do: 'sit', s: 90, fx: i % 2 ? 'qi' : null, face: S_ }], viec: i % 2 ? [{ go: w }, { do: 'work', s: 14, per: 1.6, fx: 'dust', face: W_ }, { do: 'sit', s: 14 }] : [{ go: w, carry: 'ganhnuoc' }, { do: 'work', s: 7, per: 2, fx: 'splash', face: E_, say: ['Tưới sen. Sen uống gì, đừng hỏi.'], p: 0.3 }, { go: p, carry: 'ganhnuoc' }] } }); }
        for (let i = 0; i < (N.light ? 2 : 4); i++) { const p = K.at(-330 - (i % 2) * 58, 200 + Math.floor(i / 2) * 60); K.man({ name: 'Tín Đồ', look: L('out_peasant', i % 2 ? 'f' : 'm', '#b8a888'), home: p, plan: { x: [{ go: p }, { do: 'bow', s: 60, face: W_, say: ['Ta quên tên con ta rồi. Nhẹ quá.', 'Quỳ bao lâu rồi nhỉ...', 'Cho đi hết rồi. Còn gì nữa không?'], p: 0.35 }] } }); }
        doan(K, { road: [[0, 640], [-60, 430], [-40, 260], [-60, 60], [0, -60], [330, -60], [760, -200]], v: 0.42, gap: 62, nghi: 8, list: Array.from({ length: N.light ? 3 : 6 }, (_, i) => ({ name: 'Tăng Nhân', ring: 20, look: TANG(i + 1), say: ['A di đà Phật.'], p: 0.08 })) });
    });

    /* Phi Thăng Đài: kẻ ngồi đợi lôi kiếp, người nhà tiễn, thỉnh thoảng có người lên trời thật; ai dưới này cũng tưởng trên kia là cõi vui */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'phi_thang' || !N.P) return; N.quiet();
        const K = kit(N), S = { at: -99, i: 0 }, [X, Y] = K.at(0, -215, 60), T = 74;
        N.prop('troi_tran', X, Y, 190, { flat: 1, draw(g, o, now) { const t = now / 1000; g.save(); g.translate(o.x, o.y); g.scale(1, 0.46); g.strokeStyle = 'rgba(255,240,190,.75)'; for (const r of [88, 70, 34]) { g.lineWidth = r > 80 ? 4 : 2; g.setLineDash([r * 0.4, r * 0.12]); g.lineDashOffset = t * (r - 60); g.beginPath(); g.arc(0, 0, r, 0, SCENERY_TAU); g.stroke(); } g.restore(); } });
        N.prop('troi_cot', X, Y, 700, { up: 30, draw(g, o, now) { const t = now / 1000 - S.at; if (t < 0 || t > 6) return; const k = Math.min(1, t / 0.6) * Math.min(1, (6 - t) / 1.4), w = 46 + 8 * Math.sin(t * 10); g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(o.x - w, 0, o.x + w, 0); q.addColorStop(0, 'rgba(255,220,140,0)'); q.addColorStop(0.5, `rgba(255,248,214,${0.85 * k})`); q.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = q; g.fillRect(o.x - w, o.y - 760, w * 2, 764); glow(g, o.x, o.y - 10, 120, '255,236,170', 0.6 * k); g.restore(); } });
        const cho = [[-300, -60], [-200, -10], [230, -40]].map(p => K.at(...p)), n = N.light ? 3 : 4;
        for (let i = 0; i < n; i++) { const seat = i ? cho[i - 1] : null; K.man({ name: 'Người Chờ Phi Thăng', ring: 8, look: THANG(i), home: seat || [X, Y], boot: a => K.jump(a, ...(seat || cho[0]), null), tick(a) { if (a.up) { const t = secs() - S.at; a.lift = Math.max(0, t - 1.4) * 95; a.alpha = Math.max(0.03, 1 - Math.max(0, t - 2.6) / 2.6); } else { a.lift = 0; a.alpha = 1; } }, plan: { x: () => [{ go: cho[i % 3], v: 0.8 }, { do: 'sit', s: 400, fix: 1, fx: 'qi', until: () => S.i === i && secs() - S.at > T - 34, say: ['Chín trăm năm, chỉ đợi một ngày này.', 'Lên trên rồi, ta xin thuốc cho mẹ.'], p: 0.6 }, { go: [X, Y + 4], v: 0.7 }, { do: 'raise', s: 5, fix: 1, face: S_, say: ['Các vị ở lại. Ta đi trước!', 'Lên tới nơi ta sẽ gửi thư về!'], p: 1 }, { fn: a => { S.at = secs(); S.i = (i + 1) % n; a.up = 1; } }, { do: 'raise', s: 5.4, fix: 1, face: S_ }, { fn: a => { a.up = 0; [a.x, a.y] = K.xy(0, 640); } }, { do: 'hide', s: 30 }] } }); }
        for (let i = 0; i < (N.light ? 2 : 5); i++) { const p = K.at(-150 + i * 76, -70 + (i % 2) * 40), nho = i === 2; K.man({ name: ['Đệ Tử Tiễn Chân', 'Vợ Người Đi', 'Con Nhỏ', 'Đồng Môn', 'Sư Đệ'][i], scale: nho ? 0.68 : 1, look: L(i % 2 ? 'out_peasant' : 'out_dao', i % 2 ? 'f' : 'm', ['#8a93a8', '#a88a72', '#b86a4a', '#6d7f9a', '#7a8a6a'][i]), home: p, plan: { x: [{ go: p }, { do: 'idle', s: 12, face: N_, say: ['Trên đó chắc không ai phải khổ nữa.', 'Sao chưa ai gửi thư về nhỉ?', nho ? 'Cha lên trời làm tiên hả mẹ?' : 'Mang theo áo ấm chưa?'], p: 0.4 }, { do: 'sit', s: 12, face: N_ }] }, tick(a) { const t = secs() - S.at; if (!a.moving && t < 9 && t > 0.5) { a.pose = 'bow'; a.face = N_; a.was = 1; } else if (a.was) { a.was = 0; a.pose = a.step?.do || 'idle'; } } }); }
        const g0 = K.at(-430, 60); K.man({ name: 'Lão Giữ Đài', ring: 7, look: L('npc_elder', 'm', '#8a8272', '#e8e8ee'), home: g0, plan: { x: [{ go: g0 }, { do: 'sit', s: 20, say: ['Ta tiễn bốn trăm người. Không ai về kể lại.', 'Đợi thư thì đợi, đừng đếm ngày.'], p: 0.7 }, { go: K.at(-120, 260), carry: 'den' }, { do: 'work', s: 6, per: 2, face: E_ }, { go: K.at(150, 250) }, { do: 'work', s: 6, per: 2, face: W_ }] } });
        chay(K, { name: 'Người Bán Nhang', look: L('out_peasant', 'm', '#a87a4a'), pts: [[430, 60, 9], [120, 90, 6], [-260, 90, 6]], v: 0.7, carry: 'ganh', say: ['Nhang tiễn tiên đây! Ba đồng một thẻ!'], toi: ['Thắp cho người đi được bình an.'] });
    });

    /* Các cửa giới xa: người hợp chỗ, ít mà đúng. Nơi mô tả là không người thì chỉ dọn khách qua đường */
    const VANG = new Set(['chua_te', 'chung_dai', 'dao_thai']);
    const XA = {
        van_gioi(K) { /* Người sống sót bới xác thế giới cũ */
            const f = K.fire(-140, -170, {}), T = ['Đây là mái nhà ta. Chắc vậy.', 'Giới ta tắt lúc ta đang ngủ.', 'Nhặt được một cái chuông gió.']; [[-330, -60], [280, -120], [90, 230]].forEach((p, i) => { const q = K.at(...p); K.man({ name: 'Kẻ Sống Sót', ring: 23, look: L('out_tribal', i % 2 ? 'f' : 'm', ['#6a6478', '#7a6a5a', '#5a6a78'][i]), home: q, when: h => (K.N.within(h, 21, 5) ? 'dem' : 'x'), plan: { x: [{ go: q }, { do: 'work', s: 12, per: 1.8, fx: 'dust', face: i % 2 ? W_ : E_, say: T, p: 0.4 }, { go: K.N.spot(f.x + (i - 1) * 70, f.y + 34), carry: 'bao' }, { do: 'sit', s: 16, say: T, p: 0.4 }], dem: [{ go: K.N.spot(f.x + (i - 1) * 84, f.y + 36) }, i === 1 ? { do: 'sit', s: 60 } : { do: 'lie', s: 70 }] } }); });
        },
        bo_hondon(K) { /* Lão câu bờ hỗn độn và đứa học trò */
            const p = K.at(330, 100), q = K.at(250, 60); K.man({ name: 'Lão Câu Hỗn Độn', ring: 28, look: L('npc_elder', 'm', '#4f8a86', '#e8f4f0'), home: p, plan: { x: [{ go: p }, { do: 'sit', s: 50, face: E_, say: ['Thả câu hôm qua, hôm nay chưa rơi tới.', 'Cắn câu rồi. Là ngày mai.'], p: 0.6 }, { do: 'work', s: 2, per: 2, face: E_ }] } });
            K.man({ name: 'Tiểu Đồng', ring: 26, scale: 0.72, look: L('out_dao', 'm', '#7fc8bc'), home: q, plan: { x: [{ go: q }, { do: 'idle', s: 9, carry: 'sot', face: E_, say: ['Sư phụ, giỏ vẫn trống.', 'Con lớn lên hay nhỏ đi rồi?'], p: 0.5 }, { go: K.at(60, -160), carry: 'sot' }, { do: 'sit', s: 14, fx: 'qi' }] } });
        },
        hai_tam(K) { const p = K.at(240, 30); K.man({ name: 'Người Canh Mắt Bão', ring: 28, look: L('out_huvo', 'f', '#2f7a86', '#0e3a40', '#5fe6e6'), home: p, plan: { x: [{ go: p }, { do: 'sit', s: 40, fx: 'qi', face: W_, say: ['Bão vẫn quay. Tốt.', 'Nó dừng thì mới đáng sợ.'], p: 0.5 }, { go: K.at(130, -200) }, { do: 'raise', s: 6, face: S_ }] } }); },
        tu_khi(K) { [[-230, -170], [260, -60]].forEach((p, i) => { const q = K.at(...p); K.man({ name: 'Người Hái Tử Khí', ring: 29, look: L('out_dancer', i ? 'm' : 'f', i ? '#8a78c8' : '#c89ae0'), home: q, plan: { x: [{ go: q, carry: 'sot' }, { do: 'work', s: 11, per: 2.2, fx: 'qi', face: i ? W_ : E_, say: ['Hái một sợi, chừa mười sợi.', 'Đồng cỏ này nhớ mặt người hái.'], p: 0.4 }, { go: K.at(p[0] * 0.3, 140 + i * 60), carry: 'sot' }, { do: 'sit', s: 20, fx: 'qi' }] } }); }); },
        truong_ha(K) { /* Thả đèn xuống dòng thời gian */
            const p = K.at(-40, 90), q = K.at(120, 110); K.man({ name: 'Người Thả Đèn', ring: 30, look: L('out_hac', 'f', '#d8d8e4'), home: p, plan: { x: [{ go: K.at(-60, -180), carry: 'den' }, { do: 'idle', s: 6, carry: 'den', face: S_, say: ['Đèn này cho một người không ai còn nhớ.'], p: 0.6 }, { go: p, carry: 'den', v: 0.6 }, { do: 'bow', s: 7, face: S_ }, { do: 'sit', s: 16, face: S_ }] } });
            K.man({ name: 'Lão Lái Đò', ring: 30, look: L('out_peasant', 'm', '#7a7a88'), home: q, plan: { x: [{ go: q }, { do: 'sit', s: 34, face: S_, say: ['Xuôi thì đưa. Ngược thì không.', 'Khách cuối cùng là ai, ta quên rồi.'], p: 0.6 }, { do: 'work', s: 7, per: 2.2, face: S_ }] } });
        },
        hu_nhan(K) { const f = K.fire(-420, 330, { blue: 1 }); for (let i = 0; i < 3; i++) { const p = K.at(-170 + i * 170, 60); K.man({ name: 'Thiên Đạo Thám Tử', ring: 26, look: L('out_assassin', i % 2 ? 'f' : 'm', '#3a3a5a'), home: p, when: () => ((K.N.canh() + i) % 3 ? 'nhin' : 'nghi'), plan: { nhin: [{ go: p }, { do: 'idle', s: 14, face: N_, carry: 'sach', say: ['Nó chớp mắt lần nữa. Ghi.', 'Đừng nhìn thẳng quá ba nhịp thở.'], p: 0.4 }, { do: 'idle', s: 6, face: N_ }], nghi: [{ go: K.N.spot(f.x + 60, f.y + 30) }, { do: 'sit', s: 40, say: ['Nhắm mắt vẫn thấy nó.'], p: 0.5 }] } }); } },
        vo_chung_lau(K) { /* Leo mãi, tầng nào cũng là tầng một */
            const f = K.fire(-420, 330, {}), T = ['Tầng chín vạn... lại là chỗ này.', 'Lần này ta đánh dấu bậc thang.', 'Lên hay xuống cũng tới đây.']; for (let i = 0; i < 3; i++) { const q = K.N.spot(f.x - 70 + i * 70, f.y + 36); K.man({ name: 'Kẻ Leo Tháp', ring: 28, look: THANG(i + 1), home: q, plan: { x: [{ go: q }, { do: 'sit', s: 14 + i * 7, say: T, p: 0.6 }, { go: K.at(0, 200), v: 0.8 }, { go: K.at(0, -420), v: 0.7, carry: i ? null : 'den' }, { do: 'idle', s: 2, face: N_ }, { do: 'hide', s: 7 }, { fn: a => { [a.x, a.y] = K.at(0, 600); } }, { do: 'idle', s: 4, face: N_, say: T, p: 0.9 }] } }); }
        },
        ma_than_mo(K) { /* Người giữ mộ thắp đèn từng bia */
            const f = K.fire(-430, 330, { blue: 1 }), G = [[-500, 60], [-330, 200], [330, 100], [520, 60]].map(p => K.put('stele', p[0], p[1], 72, { v: p[0] > 0 ? 1 : 0 })); K.man({ name: 'Người Giữ Mộ', ring: 28, look: L('out_wraith', 'm', '#5a8a8a', '#c8e8e4'), home: [f.x, f.y], plan: { x: G.flatMap((g, i) => [{ go: K.N.spot(g.x, g.y + 34), carry: 'den', v: 0.7 }, { do: i % 2 ? 'bow' : 'work', s: 6, per: 2.1, face: N_, say: ['Ngài thứ hai ngàn chín. Ngủ yên.', 'Bia này không khắc tên, ta khắc bụi.'], p: 0.5 }]) } });
            for (let i = 0; i < 2; i++) { const p = K.N.spot(f.x + (i ? 66 : -66), f.y + 26); K.man({ name: 'Thợ Mộ', ring: 27, look: L('job_mo', 'm', '#5a6a6a'), home: p, plan: { x: [{ go: p }, { do: 'sit', s: 14 }, { go: K.at(-600 + i * 120, 420) }, { do: 'work', s: 14, per: 1.6, fx: 'dust', face: i ? W_ : E_, say: ['Đào cho người chưa chết. Đặt trước.', 'Đất ở đây tự lấp lại.'], p: 0.4 }] } }); }
        }
    };
    NhipSong.makers.push(N => { const id = N.loc.id; if (!N.P || N.loc.seatOnly) return; if (VANG.has(id)) { N.quiet(); return; } if (XA[id]) { N.quiet(); XA[id](kit(N)); } });

    /* ===========================================================
       B. ÂM GIỚI
    =========================================================== */
    const KEU = ['Ta chết oan! Cho ta gặp quan!', 'Con ta mới ba tuổi...', 'Có nhầm không? Ta còn khỏe mà.', 'Vàng mã của ta đâu?'], CAM = ['...', 'Lạnh quá.', 'Đi thôi.'], THUC = ['Đi, đừng ngoái lại.', 'Giữ hàng. Lạc là thành cô hồn.', 'Hồn số chín, bước lên.'];
    const hon = (i, o = {}) => ({ name: 'Vong Hồn', look: HON(i), alpha: 0.75, say: i % 3 === 1 ? KEU : i % 3 ? CAM : null, p: 0.14, ...o }), sai = (o = {}) => ({ name: 'Quỷ Sai', look: SAI(), say: THUC, p: 0.25, carry: 'den', ...o });
    const dat = (n, o) => [sai(), ...Array.from({ length: n }, (_, i) => hon(i, o)), sai({ carry: null })];
    const NGHI_AM = { gac: ['Người chết thì hết ca, ta thì chưa.', 'Hôm nay hồn xuống đông.', 'Đứng thẳng, Phán Quan đi ngang.'], hoi: ['Người sống? Đi nhầm đường rồi.', 'Hơi thở của ngươi ồn quá.'], doi: ['Đổi canh.', 'Vọng này lạnh, coi chừng.'], luong: ['Tháng này trả bằng vàng mã.', 'Trần gian đốt ít, ta đói theo.'], an: ['Nhang nguội rồi, ăn đỡ.', 'Cháo lú còn thừa đấy, đừng uống nhầm.'], thu: ['Có người còn nhớ ta. Ba nén nhang.'], met: ['Chết rồi vẫn mỏi lưng.'], mai: ['Mài xích cho sáng, hồn nhìn vào đỡ sợ.'], danh: ['Đỡ!'], luoi: ['Nhắm mắt một lát...'], giat: 'Có mặt!', di: 'Canh mới! Đi!' };
    const daiSai = i => (i % 4 === 3 ? NGUC() : SAI());
    const phan = (K, dx, dy, o = {}) => { const d = K.put('troi_an', dx, dy, o.w || 128, { v: 0, name: o.ban }), a = K.man({ name: o.name || 'Phán Quan', ring: 14, look: L('out_court', 'm', o.robe || '#2b1a28', '#1b1b22', '#c9a46a'), home: [d.x, d.y - 26], plan: { x: [{ go: [d.x, d.y - 26] }, { do: 'idle', s: 4, face: S_, carry: 'cuon' }, { do: 'work', s: 1.8, per: 1.8, face: S_ }] } }); return { d, a }; };

    /* Quỷ Môn Quan: hồn mới xuống xếp hàng khai tên, rồi theo đường tây ra Hoàng Tuyền; người chưa tới số bị đuổi về */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'quy_mon' || !N.P) return; N.quiet();
        const K = kit(N), { d, a } = phan(K, -40, -190, { ban: 'Bàn khai tên' }), f = trai(K, 370, 100, { leu: 0, blue: 1, gia: [-120, -96] }); K.lamp(-170, -170, 60); K.lamp(90, -190, 60);
        gac(K, { posts: [[-104, 470, E_], [104, 470, W_], [-104, 570, E_], [104, 570, W_], ...(N.light ? [] : [[-230, 60, E_], [30, 40, W_]])], road: [[250, 150], [-20, 130], [-110, 160], [-30, 330], [0, 420], [0, 600]], fire: f, look: daiSai, name: i => (i % 4 === 3 ? 'Quỷ Tốt' : 'Quỷ Môn Thủ Vệ'), say: NGHI_AM, lazy: 0.12 });
        ban(K, { n: N.light ? 7 : 12, vao: [[0, 640], [50, 440], [-70, 300]], q: [[-40, -140], [-62, -92], [-86, -46], [-104, 2], [-116, 50], [-124, 98], [-120, 148], [-104, 198]], nhin: [d.x, d.y], time: 8, gian: 18, di: KEU, mk: i => hon(i), hoi: (h, r) => NhipSong.say(a, r.goi), ra: [{ w: 8, road: [[-120, -110], [-420, -60], [-800, -50], [-1500, -50]], goi: ['Đủ sổ. Sang Hoàng Tuyền Lộ.', 'Bảy mươi hai tuổi, chết già. Đi.', 'Tên khớp. Người kế.'], say: CAM }, { w: 1, v: 1.5, pose: 'raise', nghe: 'Thật sao? Ta được về?', road: [[-20, -110], [120, 60], [60, 420], [0, 640]], goi: ['Bắt nhầm. Số ngươi còn bốn mươi năm.'], say: ['Mẹ ơi, con về đây!'] }] });
        doan(K, { road: [[-160, -640], [-60, -460], [-70, -300], [-420, -70], [-900, -50], [-1500, -50]], v: 0.5, gap: 50, nghi: 14, list: dat(N.light ? 3 : 6) });
        K.beast('oxhead', { name: 'Ngưu Đầu', home: K.at(150, -120), scale: 0.95, plan: { x: [{ go: K.at(150, -110), v: 0.7 }, { do: 'idle', s: 8, face: W_, say: ['Ai kêu oan thì ra một bên mà kêu.', 'Mã Diện đâu? Lại trốn uống trà.'], p: 0.5 }, { go: K.at(40, 150), v: 0.7 }, { do: 'idle', s: 6, face: W_, say: ['Hàng cho thẳng!'], p: 0.6 }] } });
    });

    /* Lục Đạo Luân Hồi: sáu cửa quanh bánh xe, từng hồn một bước vào, sáng lên rồi tan */
    const DAO = [['Thiên Đạo', 'hue-rotate(-170deg) saturate(.9) brightness(1.2)'], ['Nhân Đạo', ''], ['A Tu La Đạo', 'hue-rotate(130deg) saturate(1.3)'], ['Súc Sinh Đạo', 'hue-rotate(-90deg)'], ['Ngạ Quỷ Đạo', 'hue-rotate(60deg) brightness(.85)'], ['Địa Ngục Đạo', 'hue-rotate(150deg) brightness(.6) saturate(1.6)']];
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'am_gioi' || !N.P) return; N.quiet();
        const K = kit(N), S = DAO.map(() => -99), cua = DAO.map(([name, f], i) => { const a = Math.PI * [1.2, 1.32, 1.425, 1.575, 1.68, 1.8][i], p = N.spot(K.cx + Math.cos(a) * 345, K.cy + 40 + Math.sin(a) * 165); N.prop('troi_cua', p[0], p[1], 92, { v: 0, f, name }); N.prop('troi_loe', p[0], p[1], 200, { up: 2, draw(g, o, now) { const t = now / 1000 - S[i]; if (t < 0 || t > 1.6) return; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p[0], p[1] - 46, 90, '210,230,255', 0.85 * (1 - t / 1.6)); g.restore(); } }); return p; });
        const { d, a } = phan(K, -190, 110, { ban: 'Sổ đầu thai', name: 'Luân Hồi Sứ', robe: '#3a2a4a' }), rel = p => [p[0] - K.cx, p[1] - K.cy];
        ban(K, { n: N.light ? 7 : 12, vao: [[-120, 640], [-250, 560]], q: [[-190, 172], [-216, 216], [-238, 260], [-254, 304], [-266, 348], [-272, 392], [-272, 436], [-266, 480]], nhin: [d.x, d.y], time: 6.5, gian: 14, di: CAM, mk: i => hon(i, { say: null }), hoi: (h, r) => NhipSong.say(a, r.goi),
            ra: DAO.map(([name], i) => { const [x, y] = rel(cua[i]), s = x < 0 ? -1 : 1; return { w: [1, 5, 1, 3, 2, 1][i], pose: i === 5 ? 'hit' : i ? 'idle' : 'bow', road: s < 0 && i < 2 ? [[-190, 172], [-262, 110], [x * 0.92, y + 44], [x, y + 8]] : [[-190, 172], [-60, 146], [s * 90, 60], [x * 0.86, y + 36], [x, y + 8]], goi: [['Mười đời hiền. Lên Thiên Đạo.', 'Nói nhỏ nghe: trên đó không vui đâu.'], ['Nhân Đạo. Lần này nhớ sống cho mình.', 'Lại làm người. Khổ đấy, đi đi.'], ['Hiếu chiến. A Tu La Đạo.'], ['Súc Sinh Đạo. Làm trâu trả nợ.', 'Kiếp sau làm mèo. Sướng nhất rồi.'], ['Tham ăn của người. Ngạ Quỷ Đạo.'], ['Địa Ngục Đạo. Không cãi.']][i], say: [['Trên đó... có gì?'], ['Ta muốn gặp lại nàng.', 'Quên hết thật sao?'], ['Đánh nữa!'], ['Làm mèo cũng được.'], ['Đói...'], ['Tha cho ta!']][i], toi: () => { S[i] = secs(); } }; }) });
        const f = trai(K, -640, 260, { leu: 0, blue: 1 }); gac(K, { posts: [[-112, 330, E_], [112, 560, W_], [-250, -10, S_], [250, 0, S_], ...(N.light ? [] : [[-96, 600, E_], [300, -90, W_]])], road: [[-520, 330], [-260, 330], [-150, 210], [0, 160], [170, 90]], fire: f, look: daiSai, name: 'Quỷ Sai Luân Hồi', say: NGHI_AM });
        /* Kẻ chưa chịu đi, và nữ đệ tử của Hậu Thổ ngồi nghe */
        const p = K.at(-420, 420), q = K.at(-372, 424); K.man({ name: 'Hồn Không Chịu Đi', look: HON(1), alpha: 0.75, home: p, plan: { x: [{ go: p }, { do: 'sit', s: 20, face: E_, say: ['Cho ta đợi thêm. Ông ấy sắp xuống rồi.', 'Đã hẹn đi cùng mà.'], p: 0.7 }, { do: 'bow', s: 7 }] } });
        K.man({ name: 'Thị Nữ Bình Tâm Điện', ring: 14, look: L('out_moc', 'f', '#6a5238'), home: q, plan: { x: [{ go: q }, { do: 'sit', s: 24, face: W_, say: ['Nương Nương bảo cứ để bà ngồi.', 'Một trăm hai mươi năm rồi, bà ơi.'], p: 0.6 }, { go: K.at(-200, 0), carry: 'khay' }, { do: 'idle', s: 5, carry: 'khay', face: N_ }] } });
    });

    /* Thập Điện: hai bàn xử cùng mở, Ngưu Đầu Mã Diện kèm hai bên, lên đầu thai hay xuống ngục */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'thap_dien' || !N.P) return; N.quiet();
        const K = kit(N), toa = (s, robe, name) => {
            const { d, a } = phan(K, s * 250, -110, { ban: name, robe, w: 140 }), x = s * 250;
            ban(K, { n: N.light ? 5 : 9, vao: [[s * 1120, -60], [s * 1000, -60], [s * 740, 40]], q: [0, 1, 2, 3, 4, 5].map(i => [x + s * i * 58, i ? 44 : -40]), nhin: [d.x, d.y], time: 10, gian: 8, mk: i => hon(i, { chain: i % 4 === 2 }), di: KEU, hoi: (h, r) => NhipSong.say(a, r.goi), ra: [
                { w: 3, pose: 'bow', nghe: 'Tạ ơn đại nhân.', road: [[x, -40], [s * 110, 50], [s * 110, -130], [s * 40, -300], [0, -480], [0, -780]], goi: ['Có một lần cứu người. Cho đi đầu thai.', 'Tội nhẹ, công đủ bù. Qua.'], say: ['Kiếp sau ta sẽ khác.'] },
                { w: 3, pose: 'hit', nghe: 'Oan! Oan cho ta!', chain: 1, road: [[x, -40], [s * 130, 90], [0, 130], [0, 400], [0, 640]], goi: ['Giết ba mạng, chối cả ba. Xuống ngục.', 'Cân dối, thuốc giả. Tầng thứ tư.', 'Kháng cáo? Ở đây không có.'], say: ['Ta khai! Ta khai hết!', 'Ai làm chứng cho ta với!'] }] });
            K.beast('oxhead', { name: s < 0 ? 'Ngưu Đầu' : 'Ngưu Tướng', scale: 0.95, home: K.at(x - 110, -70), plan: { x: [{ go: K.at(x - 112, -66, 0), v: 0.6 }, { do: 'idle', s: 12, face: E_, say: ['Quỳ ngay ngắn.', 'Uy... vũ...'], p: 0.5 }] } });
            const m = K.at(x + 112, -66, 0); K.man({ name: 'Mã Diện', look: NGUC(), home: m, plan: { x: [{ go: m }, { do: 'idle', s: 9, face: W_, say: ['Uy... vũ...', 'Im lặng trước điện!'], p: 0.5 }, { do: 'raise', s: 2, face: W_ }] } });
        };
        toa(-1, '#5a1f22', 'Điện Tần Quảng'); toa(1, '#22304a', 'Điện Diêm La'); const g = K.put('troi_kinh', -6, -176, 104, { v: 0, name: 'Nghiệt Kính Đài' });
        K.man({ name: 'Người Lau Kính', look: HON(3), alpha: 0.8, home: [g.x + 50, g.y + 20], plan: { x: [{ go: N.spot(g.x + 52, g.y + 24) }, { do: 'work', s: 9, per: 2, face: W_, say: ['Soi ai cũng thấy mặt mình lúc xấu nhất.', 'Ta lau kính trả nợ, còn tám mươi năm.'], p: 0.5 }, { do: 'sit', s: 14 }] } });
        const f = trai(K, -380, 540, { leu: 0, blue: 1 }); gac(K, { posts: [[-88, 440, E_], [88, 440, W_], [-88, 560, E_], [88, 560, W_]], road: [[-270, 600], [-60, 620], [0, 600], [0, 420]], fire: f, look: daiSai, name: 'Âm Binh', say: NGHI_AM, lazy: 0.1 });
        chay(K, { name: 'Âm Ty Lại', ring: 12, look: QUAN(0, '#3a2a34'), pts: [[-160, -150, 4, W_], [160, -150, 4, E_], [0, -560, 5]], carry: 'sach', say: ['Sổ của Sinh Tử Các tới! Tránh ra!'], toi: ['Trang này bị xé, để ta hỏi lại.'] });
    });

    /* Địa ngục: ngục tốt gác sảnh đổi ca; vạc dầu, cối đá; Vô Gián thì không có khoảng nghỉ, tội hồn làm suốt */
    NhipSong.makers.push(N => {
        const id = N.loc.id; if (id !== 'dia_nguc' && id !== 'vo_gian' || !N.P) return; N.quiet();
        const K = kit(N), vg = id === 'vo_gian', f = trai(K, -560, 420, { leu: 0 }), TOI = vg ? ['Lại từ đầu.', 'Không có đêm. Không có nghỉ.', '...'] : ['Nóng! Nóng quá!', 'Ta nhận tội rồi mà!', 'Còn bao nhiêu năm nữa?'];
        gac(K, { posts: [[-100, 420, E_], [100, 420, W_], [-100, 250, E_], [100, 250, W_], ...(N.light ? [] : [[-100, 80, E_], [100, 80, W_]])], road: [[-440, 540], [-60, 540], [0, 480], [0, 40]], fire: f, look: i => (i % 3 === 2 ? SAI() : NGUC()), name: 'Ngục Tốt', say: { ...NGHI_AM, gac: ['Tầng dưới xin thêm củi.', 'Kêu mãi rồi ta cũng quen.', 'Ta từng ở trong đó. Mãn hạn thì gác.'], hoi: ['Người sống xuống đây làm gì?', 'Đừng chạm vào vạc.'] }, lazy: 0.12 });
        for (const y of [330, 160]) for (const s of [-1, 1]) K.lamp(s * 180, y, 62);
        const v = K.put('troi_vac', 420, 40, 150, { v: 0, name: 'Vạc dầu' }); K.torch(v.x, v.y); for (const [i, x] of [-14, 12].entries()) K.man({ name: 'Tội Hồn', look: HON(i), alpha: 0.75, home: [v.x + x, v.y - 58], plan: { x: [{ go: [v.x + x, v.y - 40], v: 0.5 }, { do: 'hit', s: 5, say: TOI, p: 0.5 }, { do: 'raise', s: 5, say: TOI, p: 0.3 }] } });
        K.beast('oxhead', { name: 'Ngưu Đầu', scale: 0.95, home: [v.x - 110, v.y + 8], plan: { x: [{ go: N.spot(v.x - 112, v.y + 10) }, { do: 'work', s: 7, per: 1.7, face: E_, say: ['Khuấy cho đều.', 'Thêm lửa!'], p: 0.5 }, { do: 'idle', s: 4, face: E_ }] } });
        /* Tội hồn đẩy đá thành vòng quanh, ngục tốt cầm roi */
        const C = K.at(-430, 60, 60), n = N.light ? 4 : 7; for (let i = 0; i < n; i++) K.man({ name: 'Tội Hồn', chain: 1, look: HON(i), alpha: 0.78, home: C, plan: { x: [{ do: 'idle', s: 99, say: TOI, p: 0.3, carry: 'bao' }] }, tick(a) { const w = secs() * (vg ? 0.24 : 0.17) + i / n * SCENERY_TAU, x = C[0] + Math.cos(w) * 150, y = C[1] + Math.sin(w) * 72; a.x = x; a.y = y; a.face = Math.atan2(Math.cos(w) * 72, -Math.sin(w) * 150); a.pose = 'walk'; if (Math.random() < 0.0007) NhipSong.say(a, TOI); } });
        K.man({ name: 'Ngục Tốt', look: NGUC(), home: C, plan: { x: [{ go: C }, { do: 'work', s: 3, per: 1.5, face: E_, say: ['Đi! Đi nữa!', 'Đá rơi thì vòng lại từ đầu.'], p: 0.5 }, { do: 'idle', s: 5, face: W_ }, { do: 'work', s: 3, per: 1.5, face: W_ }] } });
        doan(K, { road: [[0, 640], [0, 300], [0, 0], [0, -250], [0, -440]], v: 0.48, gap: 52, nghi: 16, list: [sai({ look: NGUC(), name: 'Ngục Tốt', carry: null }), ...Array.from({ length: N.light ? 3 : 5 }, (_, i) => hon(i, { chain: 1, say: vg ? CAM : [...KEU, 'Tầng mấy vậy? Tầng mấy?'] })), sai()] });
    });

    /* Cầu Nại Hà: một hàng hồn qua cầu, kẻ thiện đi giữa, kẻ ác bám mép; hai quỷ sai giữ hai đầu */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'nai_ha' || !N.P) return; N.quiet(); const K = kit(N), MEP = ['Có tay ai kéo chân ta!', 'Đừng... đừng kéo!', 'Trơn quá!'];
        doan(K, { road: [[-420, -800], [60, -640], [80, -440], [-90, -260], [-170, -70], [-90, 90], [-8, 170], [0, 300], [2, 420], [0, 640]], v: 0.45, gap: 56, nghi: 5, list: [sai(), ...Array.from({ length: N.light ? 5 : 11 }, (_, i) => hon(i, i % 4 === 2 ? { off: i % 8 === 2 ? 30 : -30, say: MEP, p: 0.4 } : { say: i % 3 ? CAM : ['Nước chảy ngược kìa.', 'Quê ta ở hướng nào?'] })), sai({ carry: null })] });
        for (const [x, y, f, t] of [[74, 130, W_, ['Đi giữa cầu. Đừng nhìn xuống.', 'Nợ ai thì cúi đầu mà qua.']], [-86, 440, E_, ['Qua rồi thì đi luôn.', 'Đừng quay lại, cầu không nhớ ngươi.']]]) { const p = K.at(x, y, 0); K.man({ name: 'Quỷ Sai Nại Hà', look: SAI(), home: p, plan: { x: [{ go: p }, { do: 'idle', s: 10, face: f, carry: 'den', say: t, p: 0.6 }, { do: 'raise', s: 2, face: f }] } }); }
        const p = K.at(260, 120); K.man({ name: 'Hồn Ngồi Bờ Sông', look: HON(4), alpha: 0.75, home: p, plan: { x: [{ go: p }, { do: 'sit', s: 40, face: S_, say: ['Ta đợi nàng ở đây. Chín mươi bảy năm.', 'Qua cầu là quên. Ta chưa muốn quên.'], p: 0.6 }, { do: 'idle', s: 8, face: S_ }] } });
        tuan(K, [[330, -60], [620, 20], [760, -260], [330, -330], [60, -230]], 2, { name: 'Quỷ Sai', look: SAI, say: ['Đếm lại. Thiếu một hồn.', 'Tìm dưới bến xem.'] });
    });

    /* Các vùng hoang của Âm Giới: mỗi nơi đúng một chuyện */
    const AM = {
        hoang_tuyen(K, N, thong) { doan(K, { road: thong, v: 0.5, gap: 50, nghi: 4, list: dat(N.light ? 4 : 8) }); doan(K, { road: thong.map(p => [p[0] + 40, p[1] + 30]), v: 0.42, gap: 54, nghi: 20, list: Array.from({ length: N.light ? 3 : 6 }, (_, i) => hon(i + 3)) }); const p = K.at(-190, -60); K.man({ name: 'Quỷ Sai Chỉ Đường', look: SAI(), home: p, plan: { x: [{ go: p }, { do: 'raise', s: 5, face: W_, carry: 'den', say: ['Một chiều thôi. Đi thẳng.', 'Không ai đi ngược đường này.'], p: 0.6 }, { do: 'idle', s: 8, carry: 'den' }] } }); },
        bi_ngan(K, N, thong) { const T = ['Hôm ấy trời cũng đỏ thế này.', 'Ta nhớ ra rồi... nàng mặc áo xanh.', 'Mùi cơm mẹ nấu.', 'Ta quên hôn con trước lúc đi.']; for (let i = 0; i < (N.light ? 4 : 8); i++) { const p = K.at(-420 + (i % 4) * 270, -240 + Math.floor(i / 4) * 400), q = K.at(-330 + (i % 4) * 270, -170 + Math.floor(i / 4) * 400); K.man({ ...hon(i), say: null, home: p, plan: { x: [{ go: p, v: 0.4 }, { do: i % 3 ? 'idle' : 'bow', s: 14, face: i % 2 ? E_ : W_, say: T, p: 0.5 }, { go: q, v: 0.4 }, { do: 'sit', s: 16, say: T, p: 0.4 }] } }); } doan(K, { road: thong, v: 0.5, gap: 50, nghi: 14, list: dat(N.light ? 3 : 5) }); },
        vong_xuyen(K, N) { const b = K.at(300, 176, 0), S = ['Một đồng vàng mã một chuyến.', 'Rơi xuống là ngàn năm. Ngồi yên.', 'Sông này không có bờ bên kia. Chỉ có bến.']; N.prop('owboat', K.cx + 346, K.cy + 276, 156, { v: 0 }); K.man({ name: 'Lão Đưa Đò', ring: 12, look: L('out_peasant', 'm', '#5a5a68'), home: b, plan: { x: [{ go: b }, { do: 'work', s: 9, per: 2.4, face: E_, fx: 'splash', say: S, p: 0.5 }, { do: 'sit', s: 12, face: W_, say: S, p: 0.4 }] } }); for (let i = 0; i < (N.light ? 3 : 6); i++) { const p = K.at(232 - i * 52, 158 - (i % 2) * 16, 0); K.man({ ...hon(i), say: null, home: p, plan: { x: [{ go: p }, { do: i % 3 === 1 ? 'sit' : 'idle', s: 16, face: E_, say: i % 2 ? KEU : ['Tới lượt ta chưa?', 'Dưới nước có mặt người.'], p: 0.35 }, { do: 'idle', s: 8, face: S_ }] } }); } tuan(K, [[-330, -60], [-60, -260], [330, -200], [420, 40], [-330, -30]], 2, { name: 'Quỷ Sai', look: SAI, say: ['Kẻ nào múc nước sông?', 'Tránh xa mép nước.'] }); },
        vong_huong(K, N) { const T = ['Kia là mái nhà ta. Đèn còn sáng.', 'Con ta khóc. Ta nghe mà không ôm được.', 'Họ cười kìa. Vậy là tốt rồi.', 'Giỗ đầu của ta. Có món ta thích.']; for (let i = 0; i < (N.light ? 4 : 7); i++) { const p = K.at(-250 + (i % 4) * 150, -190 + Math.floor(i / 4) * 90), e = K.at(-60 + i * 20, 420); K.man({ ...hon(i), say: null, home: p, plan: { x: [{ go: p, v: 0.5 }, { do: 'idle', s: 14, face: N_, say: T, p: 0.6 }, { do: i % 2 ? 'bow' : 'sit', s: 12, face: N_, say: T, p: 0.3 }, { go: e, v: 0.4 }, { do: 'idle', s: 5, face: N_ }] } }); } const g = K.at(260, -60); K.man({ name: 'Quỷ Sai Giữ Đài', look: SAI(), home: g, plan: { x: [{ go: g }, { do: 'idle', s: 14, face: W_, carry: 'den', say: ['Nhìn một lần thôi. Rồi đi.', 'Ta cũng từng đứng đó nhìn.'], p: 0.6 }] } }); },
        sinh_tu(K, N) { const B = [[-250, -120], [-90, -170], [200, -140]].map(p => K.put('phu_anthu', p[0], p[1], 112, { v: 0 })), G = [[-420, -60], [360, -230], [440, -40]].map(p => K.put('phu_giasach', p[0], p[1], 92, { v: 0 })), T = ['Sống tám mươi mốt. Gạch.', 'Trang bị xé... cả họ nhà khỉ!', 'Mực đỏ hết rồi. Hôm nay chết nhiều.']; B.forEach((d, i) => K.man({ name: 'Chưởng Bộ Lại', ring: 13, look: QUAN(i, '#33283a'), home: [d.x, d.y - 24], plan: { x: [{ go: [d.x, d.y - 24] }, { do: 'sit', s: 24, face: S_, say: T, p: 0.5 }, { do: 'idle', s: 6, carry: 'cuon', face: S_ }] } })); G.forEach((g, i) => { const d = B[i]; K.man({ name: 'Thư Lại', ring: 12, look: L('out_scholar', i % 2 ? 'f' : 'm', '#4a4258'), home: [g.x, g.y + 30], plan: { x: [{ go: N.spot(g.x, g.y + 32) }, { do: 'work', s: 6, per: 2.2, face: N_, say: ['Trang của họ khỉ... tìm khắp rồi.', 'Bụi cả vạn năm.'], p: 0.4 }, { go: N.spot(d.x + 40, d.y + 30), carry: 'sach', v: 1.2 }, { do: 'idle', s: 4, face: W_, carry: 'sach' }] } }); }); },
        huyet_hai(K, N) { const l = () => L('foe_a_tu_la', 'm', '#8a3a3a'); tuan(K, [[-420, -60], [-60, -300], [330, -260], [420, 40], [60, 60], [-200, 160]], N.light ? 3 : 5, { name: 'A Tu La Chiến Sĩ', look: l, den: 0, say: ['Đời này đánh lên trời, đời sau đánh tiếp.', 'Biển hôm nay sôi. Điềm lành.'] }); for (let i = 0; i < 4; i++) { const f = { x: K.cx + 160, y: K.cy - 130 }; K.man({ name: 'A Tu La', look: i % 2 ? L('out_ma', 'f', '#8a2030') : l(), home: [f.x, f.y], plan: { x: () => nghi(K, f, [2, 3, 5, 4][i], { say: { danh: ['Mạnh nữa!', 'Đánh như gãi ngứa!'], mai: ['Lưỡi này còn khát.'], met: ['Nghỉ một hơi, đánh tiếp.'] } }) } }); } },
        cuu_u(K, N) { for (let i = 0; i < (N.light ? 4 : 8); i++) { const p = K.at(-430 + (i % 4) * 260, -230 + Math.floor(i / 4) * 380); K.man({ ...hon(i), alpha: 0.6, say: null, home: p, look: { ...HON(i), robe: '#c8dcec' }, plan: { x: [{ go: p, v: 0.3 }, { do: ['idle', 'sit', 'bow'][i % 3], s: 50, face: i % 2 ? E_ : W_, say: ['Ta là... ta là...', 'Tên ta có mấy chữ?', '...'], p: 0.4 }, { go: K.at(p[0] - K.cx + 50, p[1] - K.cy + 20), v: 0.25 }] } }); } const w = [[-420, -160], [60, -250], [400, -180], [330, 130], [-200, 190]]; K.man({ name: 'Quỷ Sai Gọi Hồn', look: SAI(), home: K.at(...w[0]), plan: { x: w.flatMap(q => [{ go: K.at(...q), v: 0.7, carry: 'den' }, { do: 'raise', s: 4, carry: 'den', say: ['Lý Tam! Có ai là Lý Tam không?', 'Nhà ngươi vẫn cúng. Ngươi tên Vương Nhị.', 'Ai nhớ tên mình thì theo đèn!'], p: 0.8 }]) } }); }
    };
    NhipSong.makers.push(N => {
        const id = N.loc.id; if (!AM[id] || !N.P) return; N.quiet(); const K = kit(N), hubs = (sceneState.decor?.layout?.hubs || []).map(h => [h[0] - K.cx, h[1] - K.cy]).sort((a, b) => a[0] - b[0]), dau = hubs[hubs.length - 1] || [900, -60], cuoi = hubs[0] || [-900, -60];
        AM[id](K, N, [dau, [dau[0] * 0.4, dau[1] * 0.4 - 60], [0, -170], [cuoi[0] * 0.4, cuoi[1] * 0.4 - 60], cuoi]);
    });

    /* Thúy Vân Cung: Địa Tạng giảng cho hồn, Đế Thính nằm cửa. Minh Hà Cung: A Tu La luyện kiếm quanh lửa nghiệp */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'thuy_van' || !N.P) return; N.quiet(); const K = kit(N), [X, Y] = K.at(0, -190, 50), TANG = i => L('out_kasaya', i % 3 === 2 ? 'f' : 'm', '#a8804a'), khoa = h => N.within(h, 5, 8) || N.within(h, 18, 21);
        for (let i = 0; i < (N.light ? 5 : 9); i++) { const c = i < 3, p = c ? N.spot(X - 90 + i * 90, Y - 50) : N.spot(X - 150 + ((i - 3) % 3) * 150, Y + 50 + Math.floor((i - 3) / 3) * 60); const w = K.at([-330, 300, 120][i % 3], [90, 60, 460][i % 3]); K.man(c ? { name: 'Tăng Âm Ty', ring: 14, look: TANG(i), home: p, when: h => (khoa(h) ? 'k' : 'v'), plan: { k: [{ go: p }, { do: 'sit', s: 16, face: S_, fx: 'qi', say: ['Địa ngục chưa trống, thề chưa thành Phật.', 'Nghe xong thì nhẹ. Không nghe cũng không sao.'], p: 0.7 }], v: i === 1 ? [{ go: w, carry: 'ganhnuoc' }, { do: 'work', s: 7, per: 2, fx: 'splash', face: E_ }, { go: p }, { do: 'sit', s: 20 }] : [{ go: w }, { do: 'work', s: 14, per: 1.6, fx: 'dust', face: W_ }, { do: 'sit', s: 16, say: ['Tội của họ, ta chép lại từng người.'], p: 0.4 }] } } : { ...hon(i), say: null, home: p, plan: { x: [{ go: p, v: 0.5 }, { do: 'sit', s: 30, face: N_, say: ['Nghe câu này, lòng ta bớt nặng.', 'Ta giết một người. Chỉ một người.'], p: 0.35 }, { do: 'bow', s: 8, face: N_ }] } }); }
        const d = K.at(-112, 590); K.beast('tiger', { name: 'Đế Thính', scale: 0.8, home: d, plan: { x: [{ go: d, v: 0.5 }, { do: 'idle', s: 22, face: E_, say: ['(áp tai xuống đất, nhìn thẳng vào ngươi)', '(gừ khẽ: nó nghe thấy điều ngươi giấu)'], p: 0.5 }] } });
        doan(K, { road: [[0, 640], [0, 460], [0, 200], [-120, 100], [-330, -30], [-820, -160]], v: 0.5, gap: 52, nghi: 16, list: dat(N.light ? 2 : 4) });
    });
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'minh_ha' || !N.P) return; N.quiet(); const K = kit(N), l = i => (i % 3 === 2 ? L('out_ma', 'f', '#9a1f2c') : L('foe_a_tu_la', 'm', '#8a3a3a')), f = trai(K, -560, 60, { leu: 0 }), say = { gac: ['Huyết Hải không khô, ta không lui.', 'Lão Tổ đang mài kiếm. Đừng ồn.'], hoi: ['Muốn vào thì đánh thắng ta đã.', 'Mùi trời trên người ngươi. Khó ngửi.'], doi: ['Tới lượt ta khát máu.', 'Đổi!'], danh: ['Mạnh nữa!', 'Chết thì sống lại, sợ gì!'], an: ['Rượu máu, uống đi.'], luong: ['Lương? Đánh thắng thì tự lấy.'], mai: ['Lưỡi này còn khát.'], met: ['Một hơi thôi, rồi đánh tiếp.'], di: 'Đi!' };
        gac(K, { posts: [[-88, 560, E_], [88, 560, W_], [-190, 40, E_], [190, 40, W_], ...(N.light ? [] : [[-190, 120, E_], [190, 120, W_]])], road: [[-440, 70], [-200, 110], [0, 170], [0, 600]], fire: f, look: l, name: 'A Tu La Vệ', say });
        thao(K, 440, -40, { n: N.light ? 4 : 6, cols: 3, gio: [[5, 9], [13, 17], [21, 23]], fire: f, look: l, name: 'A Tu La', thay: 'A Tu La Tướng', ring2: 17, thayLook: L('foe_a_tu_la', 'm', '#5a1420', '#1b1b22', '#ffcf40'), ho: ['Chém trời! Lại!', 'Kiếm này để dành cho Lăng Tiêu!'], sua: ['Yếu. Làm lại trăm lần.', 'Giận lên!'], say });
        for (let i = 0; i < 2; i++) { const p = K.at(i ? 230 : -230, -70); K.man({ name: 'Huyết Nữ', ring: 15, look: L('out_ma', 'f', '#7a1424'), home: p, plan: { x: [{ go: p }, { do: 'raise', s: 12, face: i ? W_ : E_, fx: 'qi', say: ['Nghiệp hỏa cháy đều. Tốt.'], p: 0.3 }, { go: K.at(i ? 90 : -90, -330), carry: 'khay' }, { do: 'bow', s: 5, face: N_ }] } }); }
    });

    /* ===========================================================
       C. HẦM NGỤC KHÁC
    =========================================================== */
    /* Long Cung: thủy binh giữ thềm, Quy thừa tướng đếm cống, long nữ bưng ngọc */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'long_cung' || !N.P) return; N.quiet();
        const K = kit(N), l = i => (i % 3 === 2 ? L('foe_a_tu_la', 'm', '#2f7f8f', '#12343a', '#7fe0d0', '#1f4f5f', { skin: '#5fa8a8' }) : L('long', 'm', '#2f8a9a')), f = { x: 0, y: 0 }; [f.x, f.y] = K.at(-520, 380, 40); K.torch(f.x, f.y); K.put('troi_gia', -330, 300, 104, { f: 'hue-rotate(-40deg)' }); K.put('phu_ruong', -640, 250, 88, { v: 0, name: 'Cống phẩm' }); K.put('phu_ruong', -560, 236, 80, { v: 1 }); K.put('troi_da', f.x - K.cx + 186, f.y - K.cy - 34, 46, {});
        const say = { gac: ['Nước hôm nay xiết.', 'Có thuyền đánh cá phía trên, kệ họ.', 'Vảy ta khô rồi, bao giờ đổi ca?'], hoi: ['Người cạn? Nín thở giỏi đấy.', 'Bước trên thảm, đừng chạm cột.'], doi: ['Triều lên, đổi ca!', 'Vọng này để ta.'], an: ['Cua hấp! Khoan, đó là anh họ ta.', 'Rong biển nữa à?'], luong: ['Trả bằng ngọc trai, đẹp mà không ăn được.', 'Thủy triều rút, bổng cũng rút.'], thu: ['Thư nhét trong chai, trôi ba năm mới tới.'], mai: ['Đinh ba rỉ hết vì nước mặn.'], danh: ['Đỡ chiêu Phá Lãng!', 'Quẫy đuôi đi!'], met: ['Ngâm mình một lát.'], luoi: ['Sóng ru buồn ngủ ghê...'], giat: 'Dạ! Ta thổi bong bóng thôi!', di: 'Triều lên! Đi!' };
        for (const y of [420, 180, -60]) for (const s of [-1, 1]) { const [x, y0] = K.at(s * 172, y, 10); N.prop('crystal', x, y0, 62, { v: 0 }); K.torch(x, y0); }
        gac(K, { posts: [420, 290, 160, ...(N.light ? [] : [30])].flatMap(y => [[-98, y, E_], [98, y, W_]]), road: [[-420, 530], [-60, 530], [0, 480], [0, 0]], fire: f, look: l, name: i => (i % 3 === 2 ? 'Dạ Xoa' : 'Thủy Binh'), say, lazy: 0.18 });
        const q = K.at(-250, 60), T = ['San hô một xe, ngọc trai hai đấu. Đủ.', 'Lão bò tới đây mất nửa ngày.', 'Long Vương ngủ, nói khẽ thôi.']; const D0 = K.put('phu_anthu', -250, 90, 116, { v: 0 }); K.boss = K.man({ name: 'Quy Thừa Tướng', ring: 7, look: L('npc_elder', 'm', '#4a7a4a', '#d8e8d8', '#a8c878'), home: q, plan: { x: [{ go: [D0.x, D0.y - 24], v: 0.45 }, { do: 'idle', s: 14, carry: 'cuon', face: S_, say: T, p: 0.6 }, { go: K.at(-130, 200), v: 0.4 }, { do: 'idle', s: 5, say: ['Dạ Xoa, cái đuôi! Thu vào!', 'Đứng cho ra dáng Long Cung.'], p: 0.8 }, { go: K.at(-430, 200), v: 0.4 }, { do: 'work', s: 7, per: 2.6, face: N_, say: T, p: 0.4 }] } });
        doan(K, { road: [[640, 60], [420, 60], [170, 100], [0, 60], [0, -200], [0, -430]], v: 0.62, gap: 60, nghi: 10, when: h => N.within(h, 5, 22), list: Array.from({ length: N.light ? 2 : 4 }, (_, i) => ({ name: 'Long Nữ', look: L('out_dancer', 'f', ['#5fb8c8', '#8fd0c0'][i % 2], '#1f5f78', '#e8fff8'), carry: 'khay', say: ['Rót rượu chậm thôi, Ngài thích ngủ.', 'Nghe nói trên bờ có hoa anh đào.'], p: 0.12 })) });
        chay(K, { name: 'Cá Khiêng Hàng', look: L('out_peasant', 'm', '#4f8a96', '#1b3a44', '#8fd0c0', '#2f5a66', { skin: '#8fc0c0' }), pts: [[0, 600, 3], [-580, 300, 5, N_]], v: 0.8, carry: 'bao', carry2: null, say: ['Nặng quá, toàn là vàng tàu đắm.'], toi: ['Ký nhận giúp.'] });
        tuan(K, [[220, -330], [640, -120], [640, 240], [330, 200], [170, 520], [-200, 560], [-700, 540], [-700, 60], [-200, -60]], N.light ? 3 : 4, { name: 'Tuần Hải Binh', dan: 'Dạ Xoa Tuần Hải', look: l, lead: l(2), den: 0, v: 0.7, say: ['Dòng này sạch.', 'Có mùi người cạn.'] });
    });

    /* Vạn Yêu Quan: xét người qua cửa giữa hai đất; Yêu Hoàng Điện: cận vệ bốn tộc */
    NhipSong.makers.push(N => {
        const id = N.loc.id; if (id !== 'yeu_quan' && id !== 'yeu_hoang_dien' || !N.P) return; N.quiet();
        const K = kit(N), hd = id === 'yeu_hoang_dien', l = i => [L('yeu', i % 4 === 2 ? 'f' : 'm', '#5a3a2a'), L('foe_huyet_khau', 'm', '#4a4048'), hd ? L('out_kim', 'm', '#b5832e') : L('yeu', 'm', '#3a3a30'), hd ? L('long', 'm', '#4a7a5a') : L('out_tribal', 'm', '#6b3a2a')][i % 4], f = trai(K, -520, 340, { meat: 1, leu: hd ? 0 : undefined, f: 'sepia(.7) brightness(.85)' });
        const say = { gac: hd ? ['Yêu Hoàng đang ngủ. Vuốt thu vào.', 'Bốn tộc, một cửa. Đừng gây sự.'] : ['Bên kia là đất người. Nhạt mùi.', 'Hôm nay chưa ai dám nhổ nước bọt qua vạch.'], hoi: hd ? ['Ngửi thử... không phải thiên binh. Qua.', 'Trước ngai thì cúi đầu, đừng quỳ. Ngài ghét quỳ.'] : ['Đứng lại cho ta ngửi.', 'Người à? Đừng nói xấu cáo là được.'], doi: ['Đổi ca, đuôi ta tê rồi!', 'Về ăn đi, còn một đùi.'], an: ['Đùi này của ta!', 'Chín chưa? Kệ, ăn luôn.'], luong: ['Bổng trả bằng thịt, thế mới là bổng.', 'Trên trời nợ lương lính, ở đây thì không.'], thu: ['Thư của bầy. Ba con sói con mới đẻ!'], mai: ['Mài vuốt hay mài đao?'], danh: ['Gừ!', 'Cắn là phạm luật!'], met: ['Cuộn đuôi ngủ một lát.'], luoi: ['Nắng ấm quá...'], giat: 'Ta đang rình! Không phải ngủ!', di: 'Bầy trước nghỉ, bầy sau theo ta!' };
        for (const y of [420, 180, -60]) for (const s of [-1, 1]) K.lamp(s * 172, y, 64);
        gac(K, { posts: [410, 280, 150, ...(N.light ? [] : [20])].flatMap(y => [[-98, y, E_], [98, y, W_]]), road: [[-420, 530], [-60, 530], [0, 480], [0, 0]], fire: f, look: l, name: hd ? 'Yêu Thánh Cận Vệ' : 'Yêu Binh Thủ Quan', ring: hd ? 15 : 10, say, lazy: 0.16 });
        duyet(K, { desk: [250, -170], name: hd ? 'Cận Vệ Thống Lĩnh' : 'Lang Tướng', ring: hd ? 17 : 11, look: hd ? L('out_hoang', 'm', '#b5832e', '#5a2a0a') : L('foe_huyet_khau', 'm', '#6a2a2a'), ban: ['Gió đổi chiều. Thiên Đình lại rục rịch.', 'Đêm nay trăng tròn, trông bọn sói non.'], mang: ['Ngáy vang tới tận ngai!', 'Dậy, không ta giẫm đuôi!'], khen: ['Tai vểnh lên. Tốt.', 'Răng sạch đấy.', 'Có mùi gì lạ không?'] });
        trong(K, -300, -80, { look: l(1), ring: hd ? 14 : 10, name: 'Yêu Binh Đánh Trống', goi: 'Đổi bầy!', lau: 'Da trống này là của một con trâu tự nguyện.' });
        thao(K, 420, 90, { n: N.light ? 3 : 6, cols: 3, gio: [[6, 9], [16, 19]], fire: f, look: l, name: 'Yêu Binh', ring: hd ? 14 : 9, thay: 'Giáo Đầu', ring2: hd ? 16 : 11, thayLook: L('npc_thac_bat_liet', 'm', '#7a3a2a'), ho: ['Vồ! Lùi! Vồ!', 'Gầm lên cho ta nghe!'], sua: ['Đuôi đừng có vẫy.', 'Vuốt ra hẳn, đừng gãi.'], say });
        if (hd) doan(K, { road: [[640, -20], [420, 0], [160, 40], [0, 40], [0, -200], [0, -430]], v: 0.68, gap: 60, nghi: 12, when: h => N.within(h, 7, 23), list: Array.from({ length: N.light ? 2 : 4 }, (_, i) => ({ name: 'Hồ Nữ', ring: 13, look: L('ho', 'f', i % 2 ? '#e8a8c8' : '#f0f0f4'), carry: 'khay', say: ['Rượu này ba trăm năm. Đừng uống trộm nữa.', 'Yêu Hoàng khen ta. Ngài khen ai cũng vậy.'], p: 0.12 })) });
        else { const d = K.put('troi_kiemke', 250, 230, 110, { v: 0, f: 'sepia(.6) hue-rotate(-20deg)', name: 'Bàn qua cửa' }); const g = K.man({ name: 'Cáo Thu Thuế', ring: 10, look: L('yeu', 'f', '#7a4a2a'), home: [d.x, d.y - 26], plan: { x: [{ go: [d.x, d.y - 26] }, { do: 'idle', s: 6, face: S_, carry: 'cuon' }, { do: 'work', s: 2, per: 1.6, face: S_ }] } }); ban(K, { n: N.light ? 4 : 7, vao: [[0, 640], [60, 520], [250, 450]], q: [[250, 272], [252, 316], [256, 360], [262, 404]], nhin: [d.x, d.y], time: 8, mk: i => ({ name: i % 2 ? 'Thương Khách Yêu Tộc' : 'Khách Buôn Người', ring: 9, look: i % 2 ? L('yeu', 'f', '#8a6a4a') : L('out_peasant', i % 4 ? 'f' : 'm', '#8a7a60') }), hoi: (h, r) => NhipSong.say(g, r.goi), ra: [{ w: 4, road: [[250, 272], [60, 160], [0, 0], [0, -430]], goi: ['Thuế: hai con gà. Quay hay sống đều được.', 'Qua. Đừng lạc vào núi ban đêm.'], say: ['Thuế gà, còn rẻ hơn thuế trời.'] }, { w: 1, pose: 'hit', road: [[250, 272], [170, 440], [0, 640]], goi: ['Giấu bùa trừ yêu trong giày? Về!'], say: ['Ta quên lấy ra thôi mà!'] }] }); }
        tuan(K, [[-210, -300], [210, -330], [640, -20], [640, 300], [170, 520], [-200, 560], [-700, 540], [-700, 100], [-210, 90]], N.light ? 3 : 4, { name: 'Yêu Binh Tuần', ring: hd ? 14 : 10, look: l, say: ['Ngửi kỹ góc này.', 'Dấu chân lạ. À, của ta.'] });
    });

    /* Ma Uyên: trại người thám hiểm ở sảnh vào, chia phiên canh, quay thịt, băng bó, mài đao, vẽ bản đồ */
    NhipSong.makers.push(N => {
        if (N.loc.id !== 'ma_uyen' || !N.P) return; N.quiet();
        const K = kit(N), f = K.fire(-420, 330, { meat: 1 }), at = (x, y) => N.spot(f.x + x, f.y + y), dem = h => N.within(h, 21, 5), nguoi = (name, look, dx, dy, x, o = {}) => { const p = at(dx, dy), q = at(-190 + N.rand() * 380, 96); return K.man({ name, ring: o.ring ?? 7, look, home: p, when: h => (dem(h) && !o.thuc ? 'dem' : 'x'), plan: { x: [{ go: p }, ...x], dem: [{ go: q }, { do: 'lie', s: 80 }] } }); };
        K.put('troi_leu', -600, 220, 168, { v: 0, f: 'sepia(.5) brightness(.9)' }); K.put('troi_leu', -270, 210, 160, { v: 1, f: 'hue-rotate(60deg) saturate(.6)' }); K.put('troi_da', -218, 330, 46, {}); for (const [x, y] of [[-130, -40], [130, 200], [150, -80]]) K.lamp(x, y, 60);
        nguoi('Thợ Săn Ma', L('out_brawler', 'm', '#7a5a3a'), -66, 8, [{ do: 'work', s: 7, per: 2.2, face: E_, say: ['Đùi ma lang, dai nhưng ăn được.', 'Đợi lửa đỏ đều đã.'], p: 0.5 }, { do: 'sit', s: 12 }, { do: 'idle', s: 7, carry: 'bat', face: E_ }]);
        nguoi('Đao Khách', L('out_martial', 'm', '#4a5a6a'), 160, 6, [{ do: 'work', s: 14, per: 1.6, face: E_, fx: 'spark', say: ['Chém ba con Vực Ma, mẻ cả lưỡi.'], p: 0.5 }, { do: 'idle', s: 4 }]);
        const b = nguoi('Người Bị Thương', L('out_dao', 'm', '#8a8478'), -140, 52, [{ do: 'lie', s: 30 }, { do: 'sit', s: 14, say: ['Chân ta còn không?', 'Lần sau ta ở nhà trồng rau.'], p: 0.6 }], { ring: 6 });
        nguoi('Đan Sư', L('dan', 'f', '#6a9a7a'), -96, 58, [{ do: 'work', s: 6, per: 2.1, face: W_, say: ['Nằm yên, ma khí chưa ra hết.', 'Kêu được là còn sống.'], p: 0.6 }, { do: 'sit', s: 9, face: W_, fx: 'qi' }, { go: at(-40, 76) }, { do: 'work', s: 5, per: 1.9, face: N_ }], { thuc: 1 }); void b;
        nguoi('Người Vẽ Bản Đồ', L('out_scholar', 'f', '#6a7a9a'), 62, 50, [{ do: 'sit', s: 16, face: W_, say: ['Phòng này hôm qua chưa có.', 'Vực đổi lối theo giờ Tý.'], p: 0.6 }, { do: 'idle', s: 8, carry: 'cuon', face: W_ }]);
        /* Hai chốt nhìn vào lối vực, chia nhau ba người mỗi canh */
        for (let i = 0; i < 3; i++) { const g = K.at(i === 1 ? 86 : -86, -330, 0), nghiCho = at(20 + i * 50, 90); K.man({ name: 'Người Canh Vực', ring: 7, look: L(['out_armor', 'out_martial', 'out_tribal'][i], i === 1 ? 'f' : 'm', ['#6a5a4a', '#5a6a5a', '#7a4a3a'][i]), home: g, when: () => ((N.canh() + i) % 3 ? 'gac' : 'nghi'), plan: { gac: a => [{ go: K.at((N.canh() + i) % 3 === 1 ? -86 : 86, -330, 0), v: a.fresh ? 1.2 : 1, say: 'Để ta thay, về ăn đi.', p: a.fresh ? 1 : 0 }, { do: 'idle', s: 14, face: N_, say: ['Dưới kia có tiếng gọi tên ta.', 'Đừng trả lời nó.', 'Yên quá, không ổn.'], p: 0.4 }, { do: 'raise', s: 2, face: N_ }], nghi: [{ go: nghiCho }, { do: 'idle', s: 8, carry: 'bat', face: N_ }, { do: 'sit', s: 26, say: ['Hai canh nữa lại tới phiên.'], p: 0.4 }] } }); }
        chay(K, { name: 'Phu Gánh Đồ', look: L('out_peasant', 'm', '#8a7050'), pts: [[0, 600, 5], [-520, 420, 8]], v: 0.75, carry: 'ganh', say: ['Tiếp tế đây! Lương khô, thuốc cầm máu!'], toi: ['Chuyến sau tăng giá đấy.'] });
    });
})();
