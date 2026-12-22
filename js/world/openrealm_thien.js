/* ===========================================================
   THIÊN MA NGOẠI VỰC: xác của vạn giới trôi giữa tinh không. Ranh giới vùng là vực sao, nối bằng phiến đá buộc xích;
   mảnh thế giới vỡ lơ lửng, tháp tinh thể gãy, sao băng cắm xuống đất.
   Kỳ ẩn: tinh linh dẫn lối, khe nứt nhìn sang giới khác, xác giới thuyền, tiếng vọng của giới đã chết.
=========================================================== */
(() => {
    const { rock, roof, post, glow, line } = SCENERY_PEN, P = sceneryPoly, INK = SCENERY_INK;
    const shard = (g, x, y, w, h, lean, c = ['#5a4ac0', '#a594ff', '#e6dcff']) => { const t = [x + lean, y - h]; P(g, [[x - w * 0.5, y], [x - w * 0.42, y - h * 0.62], t, [x + w * 0.5, y - h * 0.5], [x + w * 0.44, y]], c[0], 1.3); P(g, [[x - w * 0.42, y - h * 0.62], t, [x - w * 0.02, y - h * 0.5], [x - w * 0.08, y], [x - w * 0.5, y]], c[1], 0.8); P(g, [[x - w * 0.42, y - h * 0.62], t, [x - w * 0.16, y - h * 0.6]], c[2], 0.5); };
    Object.assign(SCENERY_PAINT, {
        /* Núi vỡ: chân đá đen, các khối phía trên tách ra lơ lửng, lõi tím sáng */
        peak_thien: { ratio: 1.24, draw(g, r) {
            glow(g, 2, -52, 46, '160,120,255', 0.6); rock(g, r, [[-46, 0], [-40, -16], [-28, -26], [-22, -40], [-8, -44], [8, -36], [22, -42], [32, -24], [44, -12], [48, 0]], '#4a4676', 'rgba(8,6,28,.55)', 1.2); shard(g, -10, -36, 11, 34, -4); shard(g, 8, -32, 9, 26, 5);
            const chunk = (x, y, s, t) => rock(g, r, [[x - s, y - s * 0.3], [x - s * 0.7, y - s], [x + s * 0.2, y - s * 1.2], [x + s, y - s * 0.6], [x + s * 0.7, y + s * 0.2], [x - s * 0.1, y + s * 0.6], [x - s * 0.7, y + s * 0.3]], t, 'rgba(8,6,28,.5)', 1.1); chunk(-20, -62, 12, '#6b669c'); chunk(18, -70, 13, '#7a75ae'); chunk(-3, -92, 14, '#8a85c0'); chunk(-28, -88, 6, '#6b669c'); chunk(30, -96, 6, '#8a85c0'); chunk(6, -114, 6, '#a29ddb');
            for (const [a, b] of [[[-16, -44], [-18, -56]], [[12, -44], [16, -60]], [[0, -72], [-2, -82]]]) { line(g, [a, b], 'rgba(200,170,255,.9)', 1.2); } for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#e8dcff' : '#a594ff'; g.fillRect(-34 + r() * 68, -118 + r() * 80, 1.6, 1.6); } shard(g, -36, 0, 8, 18, -3); shard(g, 37, 0, 7, 15, 3); owFoot(g, r, 96, ['#4a4676', '#6b669c', '#2a2650', '#7d74c0']);
        } },
        /* Mảnh thế giới: còn sót lại nhà, cây của giới đã vỡ */
        owfrag: { ratio: 1.02, draw(g, r) {
            rock(g, r, [[-45, -46], [-38, -34], [-22, -30], [-16, -12], [-4, -2], [2, -16], [14, -8], [22, -26], [36, -30], [46, -46]], '#5b568c', 'rgba(8,6,28,.55)', 1.3); const k = Math.floor(r() * 3), top = ['#4f8a52', '#d2ad6a', '#dfe8f2'][k]; g.fillStyle = INK; g.beginPath(); g.ellipse(0, -47, 46.6, 9.4, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = top; g.beginPath(); g.ellipse(0, -48, 45, 8, 0, 0, SCENERY_TAU); g.fill();
            g.fillStyle = '#c9b48c'; g.fillRect(-24, -66, 22, 17); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(-24, -66, 22, 17); g.fillStyle = '#ffd88a'; g.fillRect(-17, -61, 7, 8); g.strokeRect(-17, -61, 7, 8); P(g, [[-29, -65], [-22, -80], [-6, -79], [-10, -72], [-1, -66]], '#7a4234', 1.3); P(g, [[4, -48], [6, -76], [11, -84], [14, -70], [20, -74], [21, -48]], '#8d8894', 1.4); line(g, [[31, -48], [32, -66]], INK, 3); line(g, [[31, -48], [32, -66]], '#6e4c34', 1.6); g.fillStyle = ['#3f7a48', '#a8863c', '#f4f8ff'][k]; g.beginPath(); g.ellipse(32, -70, 9, 8, 0, 0, SCENERY_TAU); g.fill(); g.lineWidth = 1.2; g.stroke();
            for (let i = 0; i < 6; i++) { const x = -40 + i * 15, y = -8 - r() * 16; P(g, [[x, y], [x + 3, y - 4], [x + 6, y - 1], [x + 3, y + 3]], '#6b669c', 0.8); }
        } },
        /* Sao băng cắm đất, còn đỏ lửa */
        owmeteor: { ratio: 0.78, draw(g, r) { glow(g, 0, -28, 48, '255,140,90', 0.6); g.fillStyle = 'rgba(10,8,28,.7)'; g.beginPath(); g.ellipse(0, -7, 46, 11, 0, 0, SCENERY_TAU); g.fill(); rock(g, r, [[-26, -8], [-30, -30], [-14, -52], [8, -58], [26, -44], [30, -22], [20, -6]], '#4b3f58', 'rgba(10,6,20,.55)', 1.6); for (const l of [[[-22, -20], [-10, -30], [-12, -44]], [[0, -10], [6, -28], [18, -36], [16, -50]], [[-10, -30], [6, -28]]]) { line(g, l, '#ff7a3a', 3); line(g, l, '#ffe2a0', 1.2); } for (let i = 0; i < 8; i++) { const a = i / 8 * SCENERY_TAU, x = Math.cos(a) * 40, y = -7 + Math.sin(a) * 9; P(g, [[x - 5, y + 2], [x - 2, y - 5], [x + 4, y - 3], [x + 5, y + 2]], '#5d5a90', 1); } } },
        owlamp_thien: { ratio: 1.9, draw(g) { glow(g, 0, -120, 56, '170,130,255', 0.9); P(g, [[-24, 0], [-14, -22], [14, -20], [22, 0]], '#3d3968', 3); shard(g, 0, -62, 26, 96, 4); line(g, [[-20, -40], [0, -56], [22, -44]], '#cbb8ff', 2); for (const [x, y] of [[-24, -96], [26, -110], [18, -60]]) shard(g, x, y, 8, 16, 1); } },
        /* Tinh linh: ngôi sao nhỏ có đuôi */
        owstarling: { ratio: 1, draw(g) { glow(g, 0, -50, 50, '200,190,255', 0.9); for (let i = 3; i > 0; i--) { g.globalAlpha = 0.22 * (4 - i); g.fillStyle = '#b9a4ff'; g.beginPath(); g.arc(-i * 11, -44 + i * 6, 9 - i * 1.6, 0, SCENERY_TAU); g.fill(); } g.globalAlpha = 1; const s = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 12 : 28; s.push([6 + Math.cos(a) * R, -50 + Math.sin(a) * R]); } P(g, s, '#fff0b0', 2.2); g.fillStyle = '#3a2f6a'; for (const x of [1, 11]) { g.beginPath(); g.ellipse(x, -51, 2.2, 3.4, 0, 0, SCENERY_TAU); g.fill(); } } },
        /* Khe nứt giữa hai giới */
        owrift: { ratio: 1.2, draw(g, r) { glow(g, 0, -62, 58, '190,120,255', 0.8); const L = [[-3, 0], [-14, -20], [-8, -38], [-20, -58], [-10, -80], [-12, -98], [2, -116]], R = [[12, -96], [8, -78], [18, -60], [10, -40], [15, -20], [4, 0]]; P(g, [...L, ...R], '#f2dcff', 3); g.save(); g.beginPath(); [...L, ...R].forEach((p, i) => (i ? g.lineTo(p[0] * 0.8, p[1] * 0.97 - 1) : g.moveTo(p[0] * 0.8, p[1] * 0.97 - 1))); g.closePath(); g.clip(); const d = g.createLinearGradient(0, -116, 0, 0); d.addColorStop(0, '#8fd0ff'); d.addColorStop(0.55, '#ffe0b0'); d.addColorStop(0.56, '#5c9a5a'); d.addColorStop(1, '#2f6a4a'); g.fillStyle = d; g.fillRect(-30, -120, 60, 124); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(-2, -76, 6, 0, SCENERY_TAU); g.fill(); P(g, [[-22, -50], [-8, -66], [4, -52], [14, -62], [24, -50]], '#7aa0a8', 0); g.restore(); for (const [x, y, s] of [[-32, -30, 5], [30, -44, 6], [-28, -90, 4], [26, -98, 5]]) P(g, [[x - s, y], [x, y - s * 1.3], [x + s, y - s * 0.2], [x + s * 0.2, y + s]], ['#6b669c', '#8a85c0'][Math.floor(r() * 2)], 1.2); } },
        /* Xác giới thuyền */
        owwreck: { ratio: 0.8, draw(g, r) { P(g, [[-48, -30], [-40, -6], [-10, 0], [28, -4], [46, -20], [30, -22], [8, -16], [-22, -20]], '#4a3a4c', 2); P(g, [[-48, -30], [-22, -20], [8, -16], [4, -26], [-10, -30], [-28, -36]], '#7a5a58', 1.6); for (let i = 0; i < 6; i++) { const x = -30 + i * 12; line(g, [[x, -4 - (i % 2)], [x - 4, -34 - (i % 3) * 7]], INK, 4); line(g, [[x, -4 - (i % 2)], [x - 4, -34 - (i % 3) * 7]], '#8c6a5c', 2.2); } line(g, [[2, -18], [14, -76]], INK, 5); line(g, [[2, -18], [14, -76]], '#8c6a5c', 3); P(g, [[13, -74], [40, -60], [34, -50], [38, -40], [22, -44], [8, -40]], 'rgba(120,104,190,.9)', 1.5); glow(g, -30, -24, 14, '255,200,120', 0.8); g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(-30, -24, 3, 0, SCENERY_TAU); g.fill(); void r; } },
        /* Vỏ ốc tiếng vọng: tinh thể tròn, giữa có làn sóng */
        owecho: { ratio: 1, draw(g) { glow(g, 0, -52, 50, '130,200,255', 0.7); P(g, [[-24, 0], [-16, -14], [16, -14], [24, 0]], '#3d3968', 2); const d = g.createRadialGradient(-8, -62, 3, 0, -52, 32); d.addColorStop(0, '#ffffff'); d.addColorStop(0.4, '#a8d8ff'); d.addColorStop(1, '#4a4ab0'); g.fillStyle = d; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(0, -48, 32, 0, SCENERY_TAU); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { g.lineWidth = 1.6 - i * 0.3; g.beginPath(); for (let x = -24; x <= 24; x += 2) { const y = -58 + i * 7 + Math.sin(x * 0.5 + i) * (5 - Math.abs(x) * 0.18); if (x === -24) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } } }
    });
    owSpot('starling', '星', { name: 'Tinh linh', r: 130, rgb: '210,200,255', verb: 'Đi theo tinh linh', guide: { kind: 'owstarling', w: 56, lift: 38, start: 'Ngôi sao nhỏ nhảy lên một cái, bay đi rồi ngoảnh lại', lost: 'Tinh linh tắt sáng, chắc nó tưởng ngươi bỏ cuộc', end: 'Tinh linh đáp xuống chỗ ngôi sao mẹ của nó rơi. Ở đó còn ấm' }, art({ s, x, y, flat, put, B }) { flat('clear', 110, 56, 12); put('owmeteor', x - 118, y - 20, 24, 90, { B, f: '', foot: 6 }); s.act = [x, y + 40]; } });
    owSpot('rift', '裂', { name: 'Khe nứt', r: 170, rgb: '210,150,255', verb: 'Nhìn qua khe nứt', art({ s, x, y, flat, put, both, B }) { flat('ruin', 180, 96, 10); put('owrift', x, y, 34, 150, { B, f: '', foot: 10 }); both(q => put('crystal', x + q * 140, y + 10, 18, 80, { B, foot: 6 })); s.act = [x, y + 58]; }, tale: [
        ['Khe Nứt Thấy Đồng Lúa', 'Bên kia khe là buổi chiều của một giới nào đó. Lúa chín, có người đang gọi trâu. Ở đây thì chỉ có sao chết.', [['Thò tay sang', 'Tay ngươi chạm vào nắng. Rụt lại, trong lòng bàn tay có mấy hạt lúa, mỗi hạt đầy sinh khí.', 'heal gain:mid'], ['Vá khe lại', 'Khe khép dần. Trước khi đóng hẳn, người bên kia ngoái lại, gật đầu. Giới của họ sẽ yên.', 'gain:big']], 'Chỗ khe nứt giờ là một vết sẹo mờ trong không khí.'],
        ['Khe Nứt Thấy Chính Mình', 'Bên kia khe cũng có một người đang nhìn sang. Cùng khuôn mặt, khác vết sẹo.', [['Hỏi: "Ngươi sống thế nào?"', '"Cũng tạm," người kia đáp. "Ta chọn khác ngươi một lần. Đừng tiếc, bên này cũng mưa."', 'gain:big'], ['Đổi cho nhau một món đồ', 'Hai bàn tay cùng đưa ra một lúc. Món đồ bên kia nặng hơn một chút.', 'item']], 'Khe nứt trống, hình như người kia đi ngủ rồi.'],
        ['Khe Nứt Đang Thở', 'Khe phập phồng như có gì chèn phía sau. Mùi sắt lạnh tràn ra.', [['Rút kiếm, chờ nó chui ra', 'Một cánh tay đen bám lấy mép khe, rồi cả thân hình lọt sang!', 'fight:Ngoại_Vực_Thiên_Ma/demon item'], ['Lấy đá chèn lại', 'Chèn xong thì khe im. Quanh đấy còn vết tay của nhiều người từng chèn trước ngươi, họ khắc lại cả đường đi.', 'hint:3 gain:small']], 'Đá chèn vẫn chắc.']
    ] });
    owSpot('wreck', '船', { name: 'Xác giới thuyền', r: 190, rgb: '255,200,130', verb: 'Lục xác giới thuyền', art({ s, x, y, flat, put, B }) { flat('clear', 210, 104, 10); put('owwreck', x, y, 66, 260, { B, f: '', foot: 16 }); put('chest', x + 170, y + 26, 16, 60, { B, foot: 6 }); s.act = [x, y + 72]; }, tale: [
        ['Giới Thuyền Quy Hương', 'Nhật ký thuyền trưởng: "Ngày 40.211, vẫn chưa thấy nhà. Thủy thủ hỏi nhà còn không. Ta bảo còn. Ta nói dối đã ba vạn ngày."', [['Đốt đèn đuôi thuyền lên', 'Đèn sáng. Nếu còn chiếc thuyền nào lạc, họ sẽ thấy. Lòng ngươi cũng sáng theo.', 'gain:big'], ['Tìm hải đồ trong khoang', 'Hải đồ rách nhưng vùng này vẫn đọc được.', 'hint:3 mat:3']], 'Đèn đuôi thuyền vẫn cháy.'],
        ['Giới Thuyền Chở Hạt Giống', 'Khoang thuyền đầy hũ sành, mỗi hũ một loại hạt, nhãn ghi tên giới cũ. Không còn ai để gieo.', [['Gieo một nắm xuống đất này', 'Đất chết mà hạt vẫn nảy mầm, bé bằng móng tay. Ngươi đứng nhìn tới lúc quên cả thời gian.', 'gain:big'], ['Mang theo vài hũ', 'Trong hũ hạt có lẫn linh dược và một viên ngọc giữ ẩm.', 'gem mat:4']], 'Cạnh mạn thuyền có vài chồi xanh.']
    ] });
    owSpot('echo', '響', { name: 'Tiếng vọng', r: 150, rgb: '150,210,255', verb: 'Áp tai nghe tiếng vọng', art({ s, x, y, flat, put, both, B }) { flat('clear', 150, 78, 12); put('owecho', x, y, 34, 110, { B, f: '', foot: 10 }); both(q => put('owlamp_thien', x + q * 120, y + 20, 9, 60, { B, f: '', foot: 5 })); s.act = [x, y + 56]; }, tale: [
        ['Tiếng Chợ Sáng', 'Áp tai vào thì nghe tiếng chợ: gà, vịt, người mặc cả. Cả một giới đã mất, chỉ còn lại buổi chợ này.', [['Nghe cho hết phiên chợ', 'Chợ tan, có tiếng bà hàng xôi chào: "Mai lại ra nhé." Ngươi vô thức đáp: "Vâng."', 'gain:big'], ['Trả giá thử một món', 'Ngươi nói vào quả cầu một cái giá. Bên trong im một lúc, rồi rơi ra đúng món ấy.', 'pay:6 item']], 'Chợ lại bắt đầu từ đầu, vẫn con gà ấy gáy trước.'],
        ['Tiếng Hát Ru', 'Chỉ có một câu hát, lặp lại. Đến chữ cuối thì vấp, như người hát ngủ quên.', [['Hát nốt chữ cuối', 'Tiếng hát dừng. Rồi có tiếng thở đều, rất nhẹ. Cả ngươi cũng được ngủ một giấc ngon trong chớp mắt.', 'heal gain:mid'], ['Ghi lại điệu hát', 'Điệu hát hóa ra là khẩu quyết dưỡng thần, truyền từ mẹ sang con.', 'gain:big']], 'Tiếng thở đều đều.']
    ] });
    owDefine('thien', {
        riverW: 270, fallback: 'void', king: 'Ma Tôn', trees: 0.8, peakRate: 0.07, ford: 'shard', kingRate: 0.1, spotRate: 0.5,
        belt: (h, hard) => (h < (hard ? 0.56 : 0.68) ? 'river' : h < 0.86 ? 'ridge' : h < 0.94 ? 'forest' : 'marsh'),
        gulf: { drop: 70, rim: '170,130,255', mist: '130,96,220', drift: 0.34, map: '#17123c', puffs: ['60,40,130', '20,14,60', '110,60,160', '30,60,130'], cliff: ['#262148', '#3a3468'], deep: (g, X, Y, S) => { owDeep(g, X, Y, S, '#0a0822', ['58,36,130', '14,10,44', '120,50,140', '24,56,130', '80,50,170'], 43, 9, ['#ffffff', '#cbbcff', '#ffe6b0', '#9fdcff']); owDeepBits(g, X, Y, S, 79, [['owfrag', 1, 72, 170, 0.55]]); } },
        bridge: { style: 'shard', deck: ['#6b669c', '#5b568c', '#7a75ae'], rail: '#cbb8ff', glow: '150,110,255' },
        road: { lamp: 'owlamp_thien', every: 28, w: 54 },
        peak: (B, r) => (B === SCENERY_BIOMES.sand || r() < 0.18 ? null : 'peak_thien'),
        extra: [['owfrag', 3, 220, 400, 0, { hover: 160, p: 0.55 }], ['owmeteor', 3, 110, 190, 36, { p: 0.5 }], ['crystal', 6, 60, 130, 18, { p: 0.6 }]],
        air: { bits: 'mote', n: 50, colors: ['#ffffff', '#c8b8ff', '#9fdcff'], shade: '6,4,26', shadeA: 0.4 },
        fauna: { void: [['Hư Không Trùng', 'beast'], ['Thiên Ma Lạc Đàn', 'demon'], ['Tinh Hài Khôi', 'golem']], sand: [['Hoang Cổ Hạt', 'beast'], ['Giới Tặc', 'human']], wither: [['Tàn Thể Vô Danh', 'golem'], ['Phế Giới Du Hồn', 'spirit']], blood: [['Vô Diện Ma', 'demon'], ['Phệ Huyết Trùng', 'beast']], sea: [['Pháp Tắc Kình', 'dragon'], ['Tinh Hải Giao', 'dragon']] },
        spots: { starling: 11, rift: 11, wreck: 9, echo: 9, grotto: 9, cave: 7, tomb: 6, herb: 7, chest: 8, hermit: 7, stele: 9, vein: 7, tower: 6, array: 8, ruins: 9 },
        names: {
            head: ['Toái Tinh', 'Vẫn Lạc', 'Phá Giới', 'Vô Quang', 'Tịch Diệt', 'Phệ Hồn', 'Lưu Đày', 'Hắc Nhật', 'Đoạn Giới', 'Quy Tịch', 'Tàn Tinh', 'Vạn Kiếp', 'Vô Thanh', 'Hoang Tinh', 'Tuyệt Địa', 'Hư Quang', 'Ma Ảnh', 'Cô Tinh', 'Lạc Giới', 'Di Thiên'],
            void: ['Tinh Nguyên', 'Hư Vực', 'Tinh Khư', 'Phế Châu', 'Ma Nguyên'], sand: ['Tinh Sa Mạc', 'Hoang Nguyên'], wither: ['Tàn Nguyên', 'Cốt Địa'], blood: ['Ma Thổ', 'Huyết Khư'], sea: ['Pháp Hải Ngạn', 'Triều Tinh Than']
        },
        steles: [
            ['Bia Giới Thứ Nhất', 'Giới của ta tên là Thanh Bình. Nó vỡ vào một buổi sáng đẹp trời. Ai đọc được chữ này, xin nhớ hộ: nó có mười bảy loại hoa vàng.'],
            ['Bia Kẻ Phá Giới', 'Ta đập vỡ trời để xem bên ngoài có gì. Bên ngoài là những người khác cũng vừa đập vỡ trời của họ.'],
            ['Bia Ma Đầu', 'Họ gọi ta là ma vì ta không quỳ. Về sau có người quỳ trước ta. Lúc ấy ta mới thành ma.'],
            ['Bia Người Gác Đêm', 'Ngoại vực không có ngày nên phiên gác này chưa hết. Nếu ngươi thấy ta ngủ, xin gọi.'],
            ['Bia Thống Kê', 'Giới đã đếm: chín nghìn. Giới còn sáng: ba trăm mười hai. Lúc khắc xong chữ này: ba trăm mười một.'],
            ['Bia Thư Tình', 'Nàng ở giới bên cạnh. Ánh đèn của nàng đi tám trăm năm mới tới đây. Ta đã trả lời, xin nàng đợi thêm tám trăm năm.'],
            ['Bia Trọng Lượng', 'Ở đây đá nổi, lông chìm. Đừng tin mắt, đừng tin tay. Hãy tin người đi cùng.'],
            ['Bia Thiên Đạo', 'Thiên Đạo không ác. Nó chỉ chưa từng bị đói.'],
            ['Bia Lối Về', 'Lối về nằm sau lưng ngươi. Ai tới đây cũng biết điều đó, và ai cũng đi tiếp.']
        ],
        hermits: [
            ['Người Nhặt Sao', 'Sao rơi ta nhặt, lau sạch, treo lại. Mười ngôi thì chín ngôi tắt. Ngôi thứ mười bõ công lắm.'],
            ['Thiên Ma Ăn Chay', 'Ma thì ma, ta vẫn thích đậu phụ. Khó kiếm nhất là nước tương.'],
            ['Thuyền Trưởng Mất Thuyền', 'Thuyền ta trôi đâu đó quanh đây. Thấy cái nào có hình con mèo ở mũi thì gọi ta một tiếng.'],
            ['Lão Đếm Giới', 'Ba trăm linh chín. À không, vừa tắt thêm một. Ba trăm linh tám. Ngươi từ giới nào tới? Để ta xem còn không.'],
            ['Kiếm Khách Vô Cương', 'Kiếm của ta chém được hư không, nhưng gọt lê thì vụng.'],
            ['Thợ Vá Trời', 'Trời thủng thì vá bằng gì? Bằng thời gian. Mà ta thì sắp hết chỉ.'],
            ['Đứa Trẻ Giới Khác', 'Giới của cháu bay mất rồi. Cháu giữ được hòn đá này. Chú cầm thử đi, nó vẫn ấm.'],
            ['Tán Tu Cực Đạo', 'Đi tới tận cùng rồi mới biết tận cùng có quán trọ. Rượu nhạt, chủ quán vui tính.']
        ]
    });
})();
