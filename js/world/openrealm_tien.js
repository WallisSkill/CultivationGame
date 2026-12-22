/* ===========================================================
   TIÊN GIỚI: đất vỡ thành đảo lớn giữa biển mây. Ranh giới vùng là vực mây có vách đá, nối bằng cầu ngọc và bậc mây;
   núi cột có thác, đảo nhỏ trôi trên đầu, trụ đèn ngọc dọc đường. Kỳ ẩn: tiên hạc dẫn đường, giếng sao, tàn cục, chuông cổ.
=========================================================== */
(() => {
    const { rock, roof, post, glow, line } = SCENERY_PEN, P = sceneryPoly, INK = SCENERY_INK;
    const cloud = (g, x, y, s, r, a = 1) => {
        g.save(); g.globalAlpha = a; g.translate(x, y); const L = [[-1.5, 0, 0.62], [-0.75, -0.36, 0.78], [0.1, -0.62, 0.92], [0.9, -0.3, 0.74], [1.6, 0, 0.58], [0.2, -0.08, 0.9], [-0.7, 0.04, 0.7], [0.95, 0.06, 0.66]];
        g.fillStyle = 'rgba(70,120,150,.55)'; L.forEach(([a1, b, q]) => { g.beginPath(); g.ellipse(a1 * s, b * s, q * s + 1.1, q * s * 0.68 + 1.1, 0, 0, SCENERY_TAU); g.fill(); });
        L.forEach(([a1, b, q], i) => { const d = g.createRadialGradient(a1 * s - q * s * 0.3, b * s - q * s * 0.4, 0, a1 * s, b * s, q * s * 1.1); d.addColorStop(0, '#ffffff'); d.addColorStop(0.6, '#f0f8fb'); d.addColorStop(1, i % 2 ? '#c9e2ec' : '#dcedf3'); g.fillStyle = d; g.beginPath(); g.ellipse(a1 * s, b * s, q * s, q * s * 0.68, 0, 0, SCENERY_TAU); g.fill(); });
        g.strokeStyle = 'rgba(86,136,164,.6)'; g.lineWidth = Math.max(0.5, s * 0.09); for (const [a1, b, q, f] of [[-0.7, -0.1, 0.38, 1], [0.6, -0.12, 0.46, -1], [1.3, 0.1, 0.26, 1]]) { g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * 4.4, R = q * s * (1 - t / 6.2), x1 = a1 * s + Math.cos(t + 2.6) * R * f, y1 = b * s + Math.sin(t + 2.6) * R * 0.7; if (i) g.lineTo(x1, y1); else g.moveTo(x1, y1); } g.stroke(); }
        g.restore(); void r;
    };
    const pine = (g, x, y, s, f = 1) => { line(g, [[x, y], [x + f * s * 0.25, y - s * 0.5], [x + f * s * 0.7, y - s * 0.9]], INK, s * 0.17); line(g, [[x, y], [x + f * s * 0.25, y - s * 0.5], [x + f * s * 0.7, y - s * 0.9]], '#6d4c38', s * 0.09); for (const [a, b, q] of [[0.75, 0.95, 0.62], [0.25, 0.68, 0.46], [1.05, 0.7, 0.42]]) { g.fillStyle = '#214e4a'; g.beginPath(); g.ellipse(x + f * a * s, y - b * s, q * s, q * s * 0.36, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#5fa38a'; g.beginPath(); g.ellipse(x + f * a * s - q * s * 0.1, y - b * s - q * s * 0.1, q * s * 0.8, q * s * 0.22, 0, 0, SCENERY_TAU); g.fill(); } };
    const fall = (g, x, y0, y1, w) => { const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, 'rgba(255,255,255,.98)'); d.addColorStop(0.7, 'rgba(214,240,248,.9)'); d.addColorStop(1, 'rgba(255,255,255,.2)'); P(g, [[x - w * 0.4, y0], [x + w * 0.4, y0], [x + w * 0.62, y1], [x - w * 0.62, y1]], d, 0); for (let i = 0; i < 4; i++) line(g, [[x - w * 0.3 + i * w * 0.2, y0 + 1], [x - w * 0.42 + i * w * 0.28, y1 - 3]], 'rgba(110,170,200,.6)', 0.5); };
    Object.assign(SCENERY_PAINT, {
        /* Núi cột: ba trụ đá cao thấp, đỉnh bằng có tùng, thác đổ xuống mây */
        peak_tien: { ratio: 1.22, draw(g, r) {
            const col = (x, w, h, tone) => { const j = () => (r() - 0.5) * w * 0.12, pts = [[x - w * 0.5, 0], [x - w * 0.42 + j(), -h * 0.24], [x - w * 0.5 + j(), -h * 0.46], [x - w * 0.36 + j(), -h * 0.68], [x - w * 0.44, -h * 0.9], [x - w * 0.24, -h], [x + w * 0.2, -h * 0.98], [x + w * 0.42, -h * 0.88], [x + w * 0.32 + j(), -h * 0.64], [x + w * 0.46 + j(), -h * 0.4], [x + w * 0.38 + j(), -h * 0.2], [x + w * 0.52, 0]]; rock(g, r, pts, tone, 'rgba(38,62,84,.44)', 0.9);
                for (const [k, s] of [[0.98, 0.42], [0.66, 0.26], [0.42, 0.24]]) { const y = -h * k; g.fillStyle = 'rgba(28,66,62,.9)'; g.beginPath(); g.ellipse(x + (r() - 0.6) * w * 0.3, y, w * s, w * 0.12, 0, 0, SCENERY_TAU); g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = ['#4f9180', '#83c2a4', '#b9e0bc'][i % 3]; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * s * 1.7, y - 1 - r() * 2.4, w * 0.09, w * 0.05, 0, 0, SCENERY_TAU); g.fill(); } } };
            g.translate(0, -8); col(-26, 26, 58 + r() * 14, '#9db4bd'); col(29, 22, 44 + r() * 16, '#a9bcc2'); col(3, 36, 104 + r() * 12, '#c6d3d4'); fall(g, 7, -92, -6, 7); pine(g, -5, -106, 10, -1); pine(g, 8, -107, 8, 1); pine(g, -28, -62, 8, -1);
            for (const [x, y, s] of [[-30, -4, 9], [26, -3, 10], [0, 0, 11], [-14, -44, 5], [20, -62, 4.4]]) cloud(g, x, y, s, r, 0.96);
        } },
        /* Đảo nhỏ trôi: mặt cỏ, đình bát giác, chân đá nhọn, nước rơi vào hư không */
        owisle: { ratio: 1.06, draw(g, r) {
            const pts = [[-44, -52], [-34, -40], [-26, -24], [-13, -14], [-5, -1], [4, -9], [13, -22], [27, -30], [36, -43], [45, -52]]; rock(g, r, pts, '#b3c2c4', 'rgba(38,58,84,.5)', 1.3);
            g.fillStyle = INK; g.beginPath(); g.ellipse(0, -53, 46.4, 11.4, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#7fb89a'; g.beginPath(); g.ellipse(0, -53.6, 45, 10.2, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#c2e4bd'; g.beginPath(); g.ellipse(-6, -56, 32, 5.4, 0, 0, SCENERY_TAU); g.fill();
            fall(g, 24, -47, -4, 5); g.fillStyle = '#e9efe6'; g.fillRect(-15, -59, 30, 3.6); g.strokeStyle = INK; g.lineWidth = 0.9; g.strokeRect(-15, -59, 30, 3.6); for (const x of [-12, -4, 4, 12]) post(g, x, -59, 1.8, 15, '#b8483c'); roof(g, 17, -73, 14, 5, '#4e8f9a', '#2d5c6c'); pine(g, -30, -56, 13, -1); pine(g, 33, -56, 10, 1); cloud(g, -20, -30, 6, r, 0.9); cloud(g, 14, -12, 5, r, 0.85);
        } },
        owcloud: { ratio: 0.42, draw(g, r) { cloud(g, 0, -13, 21, r); } },
        /* Trụ đèn ngọc */
        owlamp_tien: { ratio: 2.1, draw(g) {
            glow(g, 0, -146, 48, '180,244,240', 0.8); P(g, [[-22, 0], [-17, -12], [17, -12], [22, 0]], '#c8d6d2', 3); post(g, 0, -12, 13, 104, '#e4efe8'); for (const y of [-40, -72]) { g.fillStyle = '#d9b25a'; g.fillRect(-8, y, 16, 5); g.strokeStyle = INK; g.lineWidth = 1.6; g.strokeRect(-8, y, 16, 5); }
            g.fillStyle = '#b8fff2'; g.fillRect(-18, -166, 36, 44); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(-18, -166, 36, 44); for (const x of [-6, 6]) line(g, [[x, -166], [x, -122]], '#5d9a96', 2); roof(g, 30, -162, 24, 8, '#5aa5a4', '#2f6a74'); g.fillStyle = '#e6c46a'; g.beginPath(); g.arc(0, -191, 6, 0, SCENERY_TAU); g.fill(); g.stroke();
        } },
        /* Tiên hạc đang bay */
        owcrane: { ratio: 0.86, draw(g) {
            const wing = (f, c) => { P(g, [[0, -38], [f * 14, -66], [f * 34, -80], [f * 48, -78], [f * 44, -66], [f * 40, -58], [f * 32, -50], [f * 22, -42], [f * 8, -32]], c, 1.6); P(g, [[f * 34, -80], [f * 48, -78], [f * 46, -70], [f * 38, -64]], '#2c3442', 0.8); for (let i = 0; i < 5; i++) line(g, [[f * (8 + i * 5), -38 - i * 3], [f * (18 + i * 6), -56 - i * 4]], 'rgba(90,120,140,.7)', 0.8); };
            wing(-1, '#e6eff2'); line(g, [[-14, -26], [-34, -10], [-42, -6]], INK, 2.2); line(g, [[-12, -24], [-30, -6], [-40, -2]], INK, 2.2); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 1.7; g.beginPath(); g.ellipse(0, -32, 20, 9.6, -0.22, 0, SCENERY_TAU); g.fill(); g.stroke(); P(g, [[-16, -30], [-30, -22], [-27, -30], [-15, -36]], '#2c3442', 1);
            line(g, [[15, -36], [26, -42], [31, -52], [37, -56]], INK, 7); line(g, [[15, -36], [26, -42], [31, -52], [37, -56]], '#ffffff', 4.4); g.fillStyle = '#d8342e'; g.beginPath(); g.arc(38, -58.6, 2.8, 0, SCENERY_TAU); g.fill(); P(g, [[40, -58], [49, -55], [40, -54.6]], '#3a4250', 0.8); g.fillStyle = INK; g.beginPath(); g.arc(39.4, -56.6, 0.9, 0, SCENERY_TAU); g.fill(); wing(1, '#ffffff');
        } },
        /* Giếng sao: miệng giếng ngọc chứa trời đêm */
        owstarwell: { ratio: 0.78, draw(g, r) {
            glow(g, 0, -34, 48, '140,190,255', 0.7); P(g, [[-42, -22], [-38, 0], [38, 0], [42, -22]], '#a7bcc0', 2); for (let i = 0; i < 7; i++) line(g, [[-38 + i * 12.6, -20], [-36 + i * 12, -1]], 'rgba(40,66,84,.6)', 1); g.fillStyle = '#e6efec'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -24, 43, 17, 0, 0, SCENERY_TAU); g.fill(); g.stroke();
            const d = g.createRadialGradient(0, -24, 2, 0, -24, 34); d.addColorStop(0, '#5a6fd8'); d.addColorStop(0.5, '#1c2262'); d.addColorStop(1, '#0a0d2c'); g.fillStyle = d; g.beginPath(); g.ellipse(0, -24, 34, 12, 0, 0, SCENERY_TAU); g.fill(); g.stroke(); for (let i = 0; i < 26; i++) { const a = r() * SCENERY_TAU, q = Math.sqrt(r()); g.fillStyle = ['#fff', '#bfe0ff', '#ffe9a8'][i % 3]; g.beginPath(); g.arc(Math.cos(a) * 31 * q, -24 + Math.sin(a) * 10.6 * q, 0.4 + r() * 1.1, 0, SCENERY_TAU); g.fill(); }
            for (const x of [-37, 37]) post(g, x, -20, 5, 40, '#dfe9e2'); line(g, [[-40, -60], [40, -60]], INK, 6); line(g, [[-40, -60], [40, -60]], '#d9b25a', 3.6); line(g, [[0, -58], [0, -34]], '#e9d9a0', 1.2); g.fillStyle = '#e6c46a'; g.beginPath(); g.arc(0, -33, 4, 0, SCENERY_TAU); g.fill(); g.lineWidth = 1.2; g.stroke();
        } },
        /* Bàn cờ tàn cục trên phiến ngọc */
        owboard: { ratio: 0.62, draw(g, r) {
            P(g, [[-44, -24], [-40, 0], [40, 0], [44, -24]], '#95aaa8', 2); P(g, [[-32, -44], [32, -44], [46, -22], [-46, -22]], '#ead9a6', 2); const at = (i, j) => [(-29 + i * 7.25) * (1 + j * 0.052), -42 + j * 2.3]; for (let i = 0; i <= 8; i++) { line(g, [at(i, 0), at(i, 8)], 'rgba(80,56,24,.8)', 0.5); line(g, [at(0, i), at(8, i)], 'rgba(80,56,24,.8)', 0.5); }
            for (let k = 0; k < 24; k++) { const [x, y] = at(Math.floor(r() * 9), Math.floor(r() * 9)); g.fillStyle = k % 2 ? '#fbfbf6' : '#20242c'; g.strokeStyle = INK; g.lineWidth = 0.6; g.beginPath(); g.ellipse(x, y, 3, 1.9, 0, 0, SCENERY_TAU); g.fill(); g.stroke(); } for (const x of [-47, 47]) { g.fillStyle = '#7d5a3c'; g.beginPath(); g.ellipse(x * 0.94, -6, 6, 6, 0, 0, SCENERY_TAU); g.fill(); g.lineWidth = 1.2; g.stroke(); }
        } },
        /* Chuông cổ treo giá */
        owbell: { ratio: 1.14, draw(g) {
            for (const x of [-38, 38]) { P(g, [[x - 8, 0], [x - 6, -8], [x + 6, -8], [x + 8, 0]], '#a9b9b8', 1.6); post(g, x, -8, 8, 78, '#a8443a'); } g.fillStyle = '#8a352e'; g.fillRect(-46, -88, 92, 8); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(-46, -88, 92, 8); roof(g, 50, -88, 22, 34, '#4e8f9a', '#2d5c6c'); line(g, [[0, -80], [0, -70]], INK, 3);
            const d = g.createLinearGradient(-24, 0, 24, 0); d.addColorStop(0, '#8d7434'); d.addColorStop(0.35, '#f0d788'); d.addColorStop(1, '#5d4a22'); g.fillStyle = d; g.beginPath(); g.moveTo(-13, -70); g.quadraticCurveTo(-21, -62, -21, -40); g.quadraticCurveTo(-21, -24, -28, -16); g.lineTo(28, -16); g.quadraticCurveTo(21, -24, 21, -40); g.quadraticCurveTo(21, -62, 13, -70); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); for (const y of [-58, -44, -27]) line(g, [[-20, y], [20, y]], 'rgba(70,48,14,.75)', 1.4); for (let i = 0; i < 12; i++) { g.fillStyle = '#6f5a26'; g.beginPath(); g.arc(-15 + (i % 6) * 6, -53 + Math.floor(i / 6) * 5, 1.5, 0, SCENERY_TAU); g.fill(); }
        } }
    });

    owSpot('crane', '鶴', { name: 'Tiên hạc lạc đàn', r: 130, rgb: '220,244,255', verb: 'Đi theo tiên hạc', guide: { kind: 'owcrane', w: 96, lift: 34, start: 'Tiên hạc nghiêng cánh, bay thấp chờ ngươi. Đi theo nó!', lost: 'Tiên hạc bay mất. Nó sẽ quay lại chỗ cũ', end: 'Tiên hạc đậu xuống, dưới chân nó là rương ngọc chôn hờ' }, art({ s, x, y, flat, put, B }) { flat('clear', 110, 56, 12); put('lotusbig', x - 104, y - 20, 14, 60, { B, f: '', foot: 6 }); s.act = [x, y + 40]; } });
    owSpot('starwell', '星', { name: 'Tinh Tỉnh', r: 170, rgb: '150,190,255', verb: 'Nhìn xuống Tinh Tỉnh', art({ s, x, y, flat, put, both, B }) { flat('clear', 170, 84, 16); put('owstarwell', x, y, 44, 150, { B, f: '', foot: 14 }); both(q => put('owlamp_tien', x + q * 130, y + 30, 9, 58, { B, f: '', foot: 5 })); s.act = [x, y + 62]; }, tale: [
        ['Tinh Tỉnh Soi Nhà', 'Đáy giếng không có nước. Nhìn lâu thì thấy một thôn nhỏ bên dòng suối, khói bếp lên thẳng. Có người ngửa mặt nhìn trời, đúng về phía ngươi.', [['Vẫy tay', 'Người dưới kia ngẩn ra, rồi cũng giơ tay. Chắc họ tưởng thấy sao băng. Ngực ngươi nhẹ đi một gánh.', 'gain:mid'], ['Thả một viên linh thạch xuống', 'Viên đá rơi thành vệt sáng. Lát sau đáy giếng nổi lên một chiếc diều giấy, buộc kèm món đồ cũ.', 'item']], 'Đáy giếng tối. Hình như dưới ấy đang là ban ngày.'],
        ['Tinh Tỉnh Đếm Sao', 'Thành giếng khắc chi chít vạch, mỗi vạch một ngôi sao đã tắt. Vạch cuối còn mới, bụi đá chưa rơi hết.', [['Khắc thêm tên ngôi sao vừa tắt', 'Ngươi không biết tên nó, đành khắc giờ khắc. Từ đáy giếng có luồng sáng thở ra, thấm vào kinh mạch.', 'gain:big'], ['Nhìn theo hướng nó rơi', 'Vệt sáng cuối cùng chỉ về mấy chỗ trên mặt đất.', 'hint:3']], 'Vạch khắc đêm trước vẫn còn đó, chưa thêm vạch nào.'],
        ['Tinh Tỉnh Không Đáy', 'Có người buộc dây thả đèn xuống giếng. Dây còn ở đây, ba trăm trượng, chưa chạm gì. Đèn vẫn sáng.', [['Kéo đèn lên', 'Đèn nặng hơn lúc thả. Bám dưới đáy đèn là một viên ngọc lạnh như băng.', 'gem'], ['Nối thêm dây', 'Ngươi nối thêm một đoạn rồi ngồi chờ. Không có gì xảy ra, chỉ là ngồi rất yên. Yên cũng là tu.', 'gain:mid']], 'Sợi dây vẫn căng.']
    ] });
    owSpot('board', '棋', { name: 'Tàn cục', r: 150, rgb: '255,232,170', verb: 'Xem tàn cục', art({ s, x, y, flat, put, both, B }) { flat('clear', 150, 78, 14); put('owboard', x, y, 38, 128, { B, f: '', foot: 12 }); both(q => put('pine', x + q * 150, y - 60, 24, 190, { B })); s.act = [x, y + 56]; }, tale: [
        ['Tàn Cục Ba Nghìn Năm', 'Quân trắng còn một hơi thở. Bên hộp cờ có mảnh giấy: "Ta đi pha trà, đừng động vào." Giấy đã ngả vàng.', [['Đi hộ bên trắng một nước', 'Quân vừa chạm bàn, cả thế cờ bỗng thông. Ngươi thấy khí trong người cũng tìm được đường ra.', 'gain:big'], ['Đợi người ấy về', 'Ngươi ngồi đợi hết một tuần trà. Không ai về, nhưng ấm trà bên cạnh bỗng ấm lại. Trong khay có quà cho người biết đợi.', 'mat:4']], 'Trên mảnh giấy có thêm một dòng: "Cảm ơn. Nước cờ hay."'],
        ['Tàn Cục Hai Bên Cùng Thua', 'Đen trắng đều hết đường, vậy mà không bên nào chịu xếp cờ. Bụi trên quân cờ dày bằng nhau.', [['Xóa bàn cờ', 'Tiếng quân rơi lanh canh. Hai luồng kiếm ý giữ nhau bấy lâu tan ra, một luồng chạy vào tay ngươi.', 'item'], ['Lau bụi, để nguyên', 'Lau xong mới thấy dưới lớp bụi là một tấm bản đồ khắc chìm.', 'hint:3']], 'Bàn cờ sạch bụi. Thế cờ vẫn chưa ai gỡ.'],
        ['Tàn Cục Của Trẻ Chăn Trâu', 'Quân cờ là sỏi trắng và hạt nhãn. Người bày ra nó chắc chưa biết luật, nhưng quân nào cũng đứng cạnh một quân khác.', [['Chơi theo luật của đứa trẻ', 'Không ăn quân, chỉ đứng cho đủ đôi. Đến hạt cuối cùng ngươi bật cười, bình cảnh lung lay một chút.', 'gain:mid'], ['Để lại một viên kẹo linh quả', 'Sáng mai sẽ có đứa vui. Trong hốc bàn, đứa trẻ cất kho báu của nó; ngươi được chia một phần.', 'gold']], 'Viên kẹo đã biến mất, thêm một hạt nhãn mới.']
    ] });
    owSpot('bell', '鐘', { name: 'Chuông cổ', r: 160, rgb: '255,220,140', verb: 'Xem chuông cổ', art({ s, x, y, flat, put, B }) { flat('ruin', 170, 92, 10); put('owbell', x, y, 46, 150, { B, f: '', foot: 12 }); s.act = [x, y + 58]; }, tale: [
        ['Chuông Điểm Danh', 'Chuông này ngày xưa đánh gọi tiên binh điểm danh. Thân chuông khắc bảy trăm cái tên, cái nào cũng là tên người thường: Tý, Sửu, Bờm, Gạo.', [['Đánh một tiếng', 'Tiếng chuông đi rất xa. Từ phía xa có một bóng giáp cũ quay lại, tưởng tới giờ điểm danh.', 'fight:Tiên_Binh_Quên_Về/human item'], ['Đọc hết bảy trăm cái tên', 'Đọc tới tên cuối thì trời đã ngả. Các ngài cũng từng là người ngồi gặt lúa. Ngươi thấy đường lên không cao như mình nghĩ.', 'gain:big']], 'Chuông còn ngân, đặt tay lên thân thấy rung khẽ.'],
        ['Chuông Câm', 'Chuông đẹp, không một vết nứt, nhưng đánh không kêu. Ai đó đã nhét đầy bông vào lòng chuông.', [['Rút bông ra', 'Trong bông có gói một món đồ. Thì ra người ta giấu của, không phải ghét tiếng chuông.', 'item'], ['Để yên cho nó ngủ', 'Dưới chân giá có tổ chim con. Ngươi hiểu vì sao chuông câm, rón rén bước lui.', 'gain:mid heal']], 'Tổ chim đã trống, chim con bay được rồi.']
    ] });

    owDefine('tien', {
        K: 108, riverW: 250, fallback: 'jade', king: 'Yêu Thánh', trees: 0.9, peakRate: 0.07, ford: 'cloud', kingRate: 0.08,
        belt: (h, hard) => (h < (hard ? 0.5 : 0.62) ? 'river' : h < 0.8 ? 'ridge' : h < 0.93 ? 'forest' : 'marsh'),
        gulf: { drop: 58, rim: '255,255,255', mist: '255,255,255', drift: 0.5, map: '#b9dbe8', puffs: ['255,255,255', '232,246,252', '150,196,222', '255,255,255', '255,240,226'], deep: (g, X, Y, S) => { owDeep(g, X, Y, S, '#9fcbe0', ['255,255,255', '104,164,202', '255,255,255', '238,248,252', '255,232,214', '176,214,234'], 41, 15); owDeepBits(g, X, Y, S, 77, [['owcloud', 7, 120, 330, 0.9]]); } },
        bridge: { style: 'jade', deck: ['#e9f2ea', '#d9e8e2', '#f4f8f0'], rail: '#cfe3da', knob: '#e6c46a', glow: '210,250,246' },
        road: { lamp: 'owlamp_tien', every: 26, w: 56, mark(g, r) { g.lineCap = 'round'; r.pts.forEach((p, i) => { if (i % 2) return; const q = owHash(Math.round(p[0]), Math.round(p[1]), 9), n = r.nm[i], a = Math.atan2(n[1], n[0]); g.save(); g.translate(p[0], p[1]); g.rotate(a); const w = r.w * 0.27; const c = (q - 0.5) * w * 0.9; for (const [a0, b0] of [[-w * 1.7, c - 3], [c + 3, w * 1.7]]) { g.fillStyle = 'rgba(46,72,78,.42)'; g.fillRect(a0 + 2, -25, b0 - a0, 57); g.fillStyle = (i / 2 | 0) % 3 ? '#dfe9e2' : '#cfdfdb'; g.fillRect(a0, -28, b0 - a0, 55); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(a0, -28, b0 - a0, 3); g.fillStyle = 'rgba(120,160,160,.25)'; g.fillRect(a0, 20, b0 - a0, 7); } g.restore(); }); } },
        peak: (B, r) => (B.snowy || B.lava || B === SCENERY_BIOMES.sand || r() < 0.22 ? null : 'peak_tien'),
        extra: [['owisle', 2, 250, 380, 0, { hover: 150, p: 0.55 }], ['owcloud', 7, 110, 210, 0, { p: 0.6 }], ['lotusbig', 2, 60, 90, 16, { p: 0.4 }]],
        air: { bits: 'petal', n: 34, mist: '255,255,255', cloud: '120,164,186' },
        fauna: {
            jade: [['Vân Lộc', 'beast'], ['Ngọc Tủy Quái', 'golem'], ['Tản Tiên Lạc Đạo', 'human']], holy: [['Kim Ô Vệ Binh', 'human'], ['Thánh Quang Linh', 'spirit']], peach: [['Đào Hoa Tiên Yêu', 'spirit'], ['Thất Thải Hồ', 'beast']], forest: [['Vân Báo', 'beast'], ['Cổ Đằng Tiên Mộc', 'golem'], ['Thanh Loan', 'beast']],
            wither: [['Yêu Đình Du Hồn', 'spirit'], ['Khô Giáp Tiên Tốt', 'human']], snow: [['Băng Loan', 'beast'], ['Hàn Nguyệt Tinh', 'spirit']], sand: [['Hoàng Kim Hạt', 'beast'], ['Đấu Nô Đào Tẩu', 'human']], swamp: [['Hà Mãng', 'dragon'], ['Trạch Tiên Yêu', 'demon']], nether: [['Đọa Tiên Tử Sĩ', 'demon'], ['Ám Khoáng Quái', 'golem']], void: [['Tinh Thú', 'beast'], ['Tinh Hà Giao', 'dragon']], sea: [['Vân Kình Con', 'dragon']], blood: [['Huyết Tiên', 'demon']], ash: [['Hỏa Loan', 'beast']]
        },
        spots: { crane: 11, starwell: 9, board: 8, bell: 7, grotto: 9, cave: 7, herb: 11, chest: 7, hermit: 8, stele: 9, vein: 7, spring: 6, tower: 6, array: 7, ruins: 7 },
        names: {
            head: ['Lưu Vân', 'Thái Thanh', 'Dao Quang', 'Tử Hà', 'Phi Loan', 'Bích Tiêu', 'Vân Hải', 'Thiên Tuyền', 'Ngọc Lộ', 'Tinh Lạc', 'Lăng Ba', 'Hạc Lệ', 'Kim Khuyết', 'Vô Trần', 'Cửu Tiêu', 'Minh Hà', 'Lạc Tinh', 'Thính Hạc', 'Phù Vân', 'Trích Tiên', 'Thanh Loan', 'Quỳnh Hoa', 'Huyền Phố'],
            jade: ['Châu', 'Vân Châu', 'Ngọc Nguyên', 'Tiên Pha', 'Linh Dã'], holy: ['Kim Nguyên', 'Dương Pha', 'Quang Dã'], peach: ['Đào Châu', 'Hoa Ổ', 'Hồng Lâm'], forest: ['Cổ Lâm', 'Vân Lâm', 'Yêu Lâm'], wither: ['Cựu Địa', 'Phế Nguyên', 'Tàn Châu'], snow: ['Hàn Châu', 'Ngân Nguyên', 'Băng Nhai'],
            sand: ['Sa Châu', 'Chiến Nguyên'], swamp: ['Vân Trạch', 'Hà Loan'], nether: ['Ám Châu', 'U Khâu'], void: ['Tinh Châu', 'Tinh Than'], sea: ['Hải Châu'], blood: ['Huyết Châu'], ash: ['Viêm Châu']
        },
        steles: [
            ['Bia Phi Thăng Thứ Nhất', 'Ta là người đầu tiên lên tới đây. Không có ai đón. Ta dựng tấm bia này để người thứ hai có chỗ dựa lưng.'],
            ['Bia Sổ Lương Tiên Binh', 'Tháng ba: nợ lương. Tháng tư: nợ lương. Tháng năm: trả bằng một hũ mây. Tháng sáu: mây bay mất, coi như chưa trả.'],
            ['Bia Người Đo Mây', 'Ta đo biển mây sáu nghìn năm, mỗi năm một số khác. Kết luận: mây không sai, thước không sai, ta cũng không sai.'],
            ['Bia Kẻ Nhớ Nhà', 'Rượu ở đây ngon hơn rượu làng. Ta uống ba trăm năm mới dám thừa nhận: ta thèm thứ rượu dở kia.'],
            ['Bia Luật Trời Bỏ Sót', 'Điều thứ ba nghìn lẻ một: tiên nhân không được khóc. Bên dưới có người ghi thêm: điều này chưa ai ký.'],
            ['Bia Ngọc Tượng', 'Tượng thờ ở hạ giới tạc ta cao chín thước, mặt vuông. Ta cao năm thước, mặt tròn. Thôi, cứ để họ tin.'],
            ['Bia Gãy Kiếm', 'Trận ấy ta thắng. Từ đó không còn ai đấu kiếm với ta. Ai đọc bia này mà biết kiếm, xin hãy thắng ta.'],
            ['Bia Trồng Đào', 'Đào Dao Trì ba nghìn năm một quả. Ta trồng cây này lúc còn trẻ, tới giờ vẫn chưa biết nó chua hay ngọt.'],
            ['Bia Bậc Thang', 'Ngươi đang đứng trên trời của người khác. Ngẩng lên xem, trên đầu ngươi cũng có đáy giày.'],
            ['Bia Chim Di', 'Chim bay qua đây mỗi năm bớt một con. Con cuối cùng vẫn giữ đội hình, chừa chỗ cho những con kia.'],
            ['Bia Thợ Xây Cầu', 'Cầu ngọc này ta xây một mình. Lúc nhát búa cuối cùng gõ xuống, bên kia có người reo. Hóa ra họ đợi lâu rồi.'],
            ['Bia Không Ngủ', 'Tiên không cần ngủ. Nhưng ta vẫn nằm xuống mỗi tối, để khỏi quên cách nằm mơ.']
        ],
        hermits: [
            ['Thu Vân Lão Tiên', 'Ta gom mây. Mây sáng mềm, mây chiều dai, mây trước mưa thì nặng tay. Ngươi thích loại nào thì bốc một nắm.'],
            ['Quản Kho Thiên Đình', 'Kho mất một cái chổi, ta bị phạt canh đảo này tới khi tìm ra. Đừng nhìn, cái chổi này là ta tự mua.'],
            ['Trích Tiên Say', 'Người ta bảo ta bị đày. Đày gì, ta xin mãi mới được. Ở trên kia uống rượu phải làm đơn.'],
            ['Dệt Ráng Tiên Cô', 'Ráng chiều hôm qua là ta dệt đấy, góc phải lỡ tay hơi đậm. Có ai dưới kia khen không?'],
            ['Hạc Đồng Tử', 'Ta giữ một trăm con hạc, đếm chỉ ra chín mươi chín. Đừng nói với sư phụ, nó đi chơi rồi sẽ về.'],
            ['Tán Tiên Vá Thuyền', 'Thuyền mây thủng thì vá bằng mây. Vá mãi, giờ không còn miếng ván nào của thuyền cũ. Vậy nó còn là thuyền của ta không?'],
            ['Lão Tiên Trồng Lúa', 'Cả Tiên Giới cười ta cấy lúa trên đảo ngọc. Tới bữa thì đảo ta đông khách nhất.'],
            ['Bàng Môn Tản Nhân', 'Đường chính đông quá, ta đi lối hẻm. Lối hẻm cũng tới, có khi tới trước, chỉ là không ai vỗ tay.'],
            ['Tiên Cô Giữ Đèn', 'Đèn ngọc dọc đường là ta thắp. Tắt một ngọn, người đi đêm chưa chắc biết, nhưng ta biết.'],
            ['Cựu Thiên Binh', 'Ngày trước ta gác cổng, thấy ai cũng hỏi "ngươi là ai". Về đây rảnh quá, thử tự hỏi mình một lần, tới giờ chưa đáp được.']
        ]
    });
})();
