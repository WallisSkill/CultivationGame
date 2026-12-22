/* ===========================================================
   ÂM GIỚI: đất liền tối, sông suối vàng (hoàng tuyền), cầu xương, đèn ma soi đường, vong hồn dật dờ.
   Núi là vuốt đá và xương khổng lồ, dải ranh giới rậm cây chết, bỉ ngạn mọc từng đám.
   Kỳ ẩn: ma trơi dẫn lối, người lái đò, quỷ thị, cây thư không gửi được.
=========================================================== */
(() => {
    const { rock, roof, post, glow, line } = SCENERY_PEN, P = sceneryPoly, INK = SCENERY_INK;
    const flame = (g, x, y, s, c = ['#2fd8c0', '#a8fff0', '#ffffff']) => { glow(g, x, y - s * 0.6, s * 2.6, '80,240,220', 0.55); c.forEach((col, i) => { const k = s * (1 - i * 0.3); g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - k * 0.7, y - k * 0.3, x - k * 0.42, y - k * 0.9, x + k * 0.08, y - k * 1.6); g.bezierCurveTo(x + k * 0.05, y - k * 1.05, x + k * 0.7, y - k * 0.7, x, y); g.fill(); }); };
    const skull = (g, x, y, s) => { g.fillStyle = '#d8cfb6'; g.strokeStyle = INK; g.lineWidth = Math.max(0.6, s * 0.12); g.beginPath(); g.arc(x, y - s, s, 0, SCENERY_TAU); g.fill(); g.stroke(); g.fillRect(x - s * 0.55, y - s * 0.4, s * 1.1, s * 0.6); g.strokeRect(x - s * 0.55, y - s * 0.4, s * 1.1, s * 0.6); g.fillStyle = '#1a1420'; for (const q of [-0.38, 0.38]) { g.beginPath(); g.arc(x + q * s, y - s * 0.9, s * 0.27, 0, SCENERY_TAU); g.fill(); } };
    Object.assign(SCENERY_PAINT, {
        /* Núi vuốt: các ngọn đá cong như móng, khe có lửa ma */
        peak_am: { ratio: 1.08, draw(g, r) {
            const claw = (x, w, h, lean, tone) => { const L = [], R = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n, c = x + lean * t * t * h * 0.5, q = w * 0.5 * Math.pow(1 - t, 0.72) * (1 + (r() - 0.5) * 0.24); L.push([c - q, -h * t]); R.push([c + q, -h * t]); } rock(g, r, [...L, ...R.reverse()], tone, 'rgba(14,8,26,.55)', 1); for (let i = 1; i < 6; i++) { const t = i / 6.5, c = x + lean * t * t * h * 0.5, q = w * 0.42 * Math.pow(1 - t, 0.72); g.strokeStyle = 'rgba(16,10,28,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(c - q, -h * t); g.quadraticCurveTo(c, -h * t + 4, c + q, -h * t - 1); g.stroke(); } };
            claw(-30, 26, 58 + r() * 12, 0.5, '#5c5470'); claw(32, 24, 50 + r() * 12, -0.55, '#554d68'); claw(-10, 34, 98 + r() * 6, 0.22, '#7b7190'); claw(16, 26, 74 + r() * 10, -0.34, '#6a617e'); claw(-44, 12, 24, 0.6, '#6a617e'); claw(45, 12, 22, -0.6, '#7b7190');
            owFoot(g, r, 98, ['#4a4260', '#665d7c', '#2c2438', '#6d5f86']); flame(g, 2, -3, 8); flame(g, -23, -2, 5); flame(g, 29, -2, 5); skull(g, -37, 0, 3.6); skull(g, 13, 1, 3); skull(g, 20, 0, 2.6);
        } },
        /* Lồng xương thú khổng lồ nửa chìm dưới đất */
        owribs: { ratio: 0.72, draw(g, r) {
            const bone = (pts, w) => { for (const [c, q] of [[INK, w + 2.2], ['#a79c86', w], ['#e2d8bd', w * 0.5]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke(); } };
            for (let i = 0; i < 6; i++) { const x = -36 + i * 13, h = 60 - Math.abs(i - 2) * 8; bone([[x + 10, -2], [x + 22, -h], [x - 4, -h * 0.98]], 3); } bone([[-46, -44], [-8, -70], [44, -38]], 5); for (let i = 0; i < 6; i++) { const x = -40 + i * 13, h = 62 - Math.abs(i - 2) * 8; bone([[x, 0], [x - 14, -h * 0.9], [x + 6, -h]], 4); } P(g, [[34, -10], [30, -26], [38, -36], [48, -30], [49, -12], [42, 0], [35, -2]], '#cfc4a8', 1.8); g.fillStyle = '#150f1c'; g.beginPath(); g.ellipse(40, -22, 3.4, 4.6, 0, 0, SCENERY_TAU); g.fill(); void r;
        } },
        /* Bụi bỉ ngạn */
        owbian: { ratio: 0.72, draw(g, r) {
            glow(g, 0, -34, 46, '255,50,60', 0.28); for (let i = 0; i < 13; i++) { const x = -40 + r() * 80, h = 26 + r() * 32, b = -r() * 7; line(g, [[x, b], [x + (r() - 0.5) * 5, b - h]], '#4c5c4e', 1.4); const y = b - h, s = 7 + r() * 4; for (const [c, w] of [['#4c0a18', 2.2], ['#e02c40', 1.3], ['#ff8a84', 0.5]]) { g.strokeStyle = c; g.lineWidth = w; for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 0.4, x + Math.cos(a) * s * 0.9, y + Math.sin(a) * s - 2); g.stroke(); } } }
        } },
        /* Đèn ma dọc đường */
        owlamp_am: { ratio: 2.1, draw(g) {
            line(g, [[-10, 0], [-14, -80], [-4, -160], [24, -176]], INK, 13); line(g, [[-10, 0], [-14, -80], [-4, -160], [24, -176]], '#5a4a58', 8); line(g, [[26, -174], [26, -150]], INK, 2.4); glow(g, 26, -118, 60, '90,240,220', 0.85); g.fillStyle = '#c8fff2'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(26, -120, 19, 25, 0, 0, SCENERY_TAU); g.fill(); g.stroke(); for (const x of [-9, 0, 9]) line(g, [[26 + x, -142], [26 + x * 1.3, -120], [26 + x, -98]], '#4b9a92', 2); g.fillStyle = '#3a2f3c'; g.fillRect(15, -149, 22, 7); g.fillRect(15, -98, 22, 7); P(g, [[-26, 0], [-18, -14], [2, -14], [8, 0]], '#4a4258', 3); skull(g, -10, -12, 7);
        } },
        /* Vong hồn: áo trắng mờ, không chân */
        owghost: { ratio: 1.5, draw(g, r) {
            const d = g.createLinearGradient(0, -140, 0, 0); d.addColorStop(0, 'rgba(232,244,255,.98)'); d.addColorStop(0.55, 'rgba(176,204,232,.8)'); d.addColorStop(1, 'rgba(140,170,214,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(-14, -104); g.quadraticCurveTo(-34, -70, -30, -8); g.quadraticCurveTo(-16, -22, -6, -4); g.quadraticCurveTo(6, -20, 16, -2); g.quadraticCurveTo(22, -18, 32, -10); g.quadraticCurveTo(34, -70, 14, -104); g.closePath(); g.fill();
            g.fillStyle = 'rgba(240,248,255,.96)'; g.beginPath(); g.ellipse(0, -116, 14, 17, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = 'rgba(30,30,56,.92)'; g.beginPath(); g.moveTo(-15, -112); g.quadraticCurveTo(-18, -138, 0, -137); g.quadraticCurveTo(18, -138, 15, -112); g.quadraticCurveTo(12, -128, 0, -127); g.quadraticCurveTo(-12, -128, -15, -112); g.fill(); if (r() > 0.4) { P(g, [[-16, -78], [-34, -66], [-32, -58], [-13, -66]], 'rgba(210,228,246,.8)', 0); P(g, [[16, -78], [34, -66], [32, -58], [13, -66]], 'rgba(210,228,246,.8)', 0); } g.fillStyle = 'rgba(40,40,72,.8)'; for (const x of [-5, 5]) { g.beginPath(); g.ellipse(x, -114, 1.8, 2.6, 0, 0, SCENERY_TAU); g.fill(); }
        } },
        owwisp: { ratio: 1.4, draw(g) { glow(g, 0, -60, 50, '90,240,220', 0.8); flame(g, 0, -20, 52); g.fillStyle = '#0f4a4a'; for (const x of [-9, 9]) { g.beginPath(); g.ellipse(x, -46, 4, 6, 0, 0, SCENERY_TAU); g.fill(); } } },
        /* Đò cạn có mui và đèn */
        owboat: { ratio: 0.72, draw(g) {
            P(g, [[-48, -26], [-34, -4], [30, -4], [48, -30], [38, -18], [-36, -16]], '#4c3530', 2); P(g, [[-48, -26], [-36, -17], [38, -19], [48, -30], [40, -12], [-38, -9]], '#7a5644', 1.6); g.strokeStyle = INK; g.fillStyle = '#6a5a4a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-20, -18); g.quadraticCurveTo(-18, -44, 0, -45); g.quadraticCurveTo(18, -44, 20, -19); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 6; i++) line(g, [[-15 + i * 6, -19], [-12 + i * 5, -41]], 'rgba(30,20,20,.55)', 0.9); g.fillStyle = '#1b131c'; g.beginPath(); g.ellipse(9, -20, 8, 13, 0, Math.PI, 0); g.fill();
            line(g, [[40, -22], [42, -62]], INK, 3.4); line(g, [[40, -22], [42, -62]], '#6d5040', 1.8); glow(g, 34, -52, 24, '90,240,220', 0.8); g.fillStyle = '#c8fff2'; g.beginPath(); g.ellipse(34, -52, 5, 6.6, 0, 0, SCENERY_TAU); g.fill(); g.lineWidth = 1.2; g.stroke(); line(g, [[-52 + 4, -2], [-20, -64]], INK, 3); line(g, [[-48, -2], [-20, -64]], '#8c6c50', 1.6);
        } },
        /* Sạp quỷ thị */
        owstall: { ratio: 0.98, draw(g) {
            for (const x of [-40, 40]) post(g, x, 0, 4, 64, '#4a3640'); g.fillStyle = '#5a3c3a'; g.fillRect(-44, -30, 88, 26); g.strokeStyle = INK; g.lineWidth = 1.8; g.strokeRect(-44, -30, 88, 26); for (let i = 0; i < 9; i++) line(g, [[-38 + i * 9.6, -29], [-38 + i * 9.6, -5]], 'rgba(20,8,14,.5)', 0.8);
            P(g, [[-50, -58], [-40, -82], [40, -82], [50, -58], [38, -62], [25, -57], [12, -62], [0, -57], [-12, -62], [-25, -57], [-38, -62]], '#6e2a4c', 2); for (let i = 0; i < 4; i++) P(g, [[-36 + i * 20, -81], [-28 + i * 20, -81], [-29 + i * 22, -60], [-41 + i * 22, -60]], '#a8527a', 0); skull(g, -28, -31, 6); flame(g, -4, -31, 7); g.fillStyle = '#3f8f86'; g.fillRect(8, -44, 9, 13); g.strokeRect(8, -44, 9, 13); g.fillStyle = '#c9a04a'; g.beginPath(); g.arc(30, -36, 6, 0, SCENERY_TAU); g.fill(); g.lineWidth = 1.2; g.stroke(); for (const x of [-46, 46]) { glow(g, x, -50, 16, '90,240,220', 0.7); g.fillStyle = '#c8fff2'; g.beginPath(); g.ellipse(x, -50, 4.4, 5.6, 0, 0, SCENERY_TAU); g.fill(); g.stroke(); }
        } },
        /* Cây thư: cây chết treo đầy thư giấy */
        owmailtree: { ratio: 1.16, draw(g, r) {
            const limb = (x, y, a, l, w) => { if (w < 1 || l < 5) { const p = [x + (r() - 0.5) * 4, y + 6 + r() * 7]; line(g, [[x, y], p], '#c23a3a', 0.6); g.save(); g.translate(p[0], p[1]); g.rotate((r() - 0.5) * 0.7); g.fillStyle = ['#f4ead0', '#e6d6b0', '#fbf6e6'][Math.floor(r() * 3)]; g.fillRect(-3.4, 0, 6.8, 9.4); g.strokeStyle = INK; g.lineWidth = 0.7; g.strokeRect(-3.4, 0, 6.8, 9.4); g.fillStyle = '#c23a3a'; g.fillRect(-1, 2, 2, 5); g.restore(); return; } const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; line(g, [[x, y], [(x + x1) / 2 + (r() - 0.5) * l * 0.2, (y + y1) / 2], [x1, y1]], INK, w + 1.8); line(g, [[x, y], [(x + x1) / 2, (y + y1) / 2], [x1, y1]], '#6b5a66', w); for (const q of [-1, 1]) limb(x1, y1, a + q * (0.35 + r() * 0.35), l * (0.66 + r() * 0.14), w * 0.6); };
            limb(0, 0, -Math.PI / 2, 34, 10); P(g, [[-14, 2], [-6, -12], [6, -12], [15, 2]], '#5a4a58', 1.6);
        } }
    });

    owSpot('wisp', '火', { name: 'Ma trơi', r: 130, rgb: '110,250,226', verb: 'Đi theo ma trơi', guide: { kind: 'owwisp', w: 54, lift: 26, alpha: 0.92, start: 'Đốm lửa giật mình, trôi đi mấy bước rồi dừng lại nhìn ngươi', lost: 'Đốm lửa lạc mất ngươi, lủi thủi quay về', end: 'Ma trơi tắt trên một nấm đất. Dưới đất là của nó giữ lúc còn sống' }, art({ s, x, y, flat, put, B }) { flat('clear', 110, 56, 12); for (const [a, b] of [[-96, -24], [92, -10]]) put('grave', x + a, y + b, 20, 70, { B, foot: 8 }); s.act = [x, y + 40]; } });
    owSpot('ferry', '渡', { name: 'Người lái đò', r: 180, rgb: '110,240,220', verb: 'Hỏi chuyện người lái đò', art({ s, x, y, flat, put, B }) { flat('clear', 180, 88, 12); put('owboat', x, y, 52, 210, { B, f: '', foot: 14 }); put('owlamp_am', x + 160, y + 20, 9, 60, { B, f: '', foot: 5 }); put('owbian', x - 168, y + 22, 0, 110, { B, f: '', foot: 6 }); s.act = [x, y + 62]; }, tale: [
        ['Đò Cạn', 'Con đò nằm trên đất khô. Người lái đò vẫn chống sào, mắt nhìn thẳng. "Lên đi," người ấy nói, "nước sắp về."', [['Trả tiền đò rồi lên ngồi', 'Không có nước, nhưng ngươi nghe tiếng mái chèo. Lúc mở mắt, đò vẫn ở chỗ cũ, còn vết thương trên người đã theo dòng trôi mất.', 'pay:4 gain:big heal'], ['Đẩy giúp con đò', 'Đò nhích được nửa thước. Người lái đò cười, lần đầu sau mấy trăm năm, rồi mở khoang lấy quà.', 'item']], 'Người lái đò gật đầu: "Khách quen. Lần sau ta không lấy tiền."'],
        ['Đò Một Khách', '"Đò chở được một người," người lái đò nói, "mà hôm nay hai người tới cùng lúc." Bên cạnh ngươi là một bà cụ ôm khăn gói.', [['Nhường bà cụ đi trước', 'Bà cụ dúi vào tay ngươi gói bánh cúng còn nóng. Ăn xong, ngươi thấy ấm từ bụng ấm ra.', 'gain:big'], ['Xin đi nhờ mạn đò', 'Người lái đò lắc đầu, nhưng chỉ cho ngươi mấy lối đi bộ mà quỷ sai không ghi trong sổ.', 'hint:3 gain:small']], 'Đò vừa cập lại bến. Trên ván còn hơi ấm.'],
        ['Đò Chở Đá', 'Khoang đò chất đầy đá. Mỗi hòn đá là một lời xin lỗi chưa kịp nói. Người lái đò bảo chuyến này nặng quá.', [['Nói ra một lời, bớt một hòn', 'Ngươi nói nhỏ, chỉ đủ mình nghe. Hòn đá trong khoang nứt ra, bên trong là ngọc.', 'gem gain:small'], ['Vác giúp mấy hòn lên bờ', 'Vác xong thì vai mỏi mà lòng nhẹ. Đá có quặng, người lái đò cho ngươi mang đi.', 'mat:5']], 'Khoang đò vơi quá nửa.']
    ] });
    owSpot('stall', '市', { name: 'Quỷ thị', r: 160, rgb: '255,140,190', verb: 'Ghé sạp quỷ thị', art({ s, x, y, flat, put, both, B }) { flat('clear', 170, 86, 12); put('owstall', x, y - 10, 50, 170, { B, f: '', foot: 12 }); both(q => put('pot', x + q * 128, y + 6, 12, 42, { B })); s.act = [x, y + 58]; }, tale: [
        ['Sạp Đồ Cũ', 'Người bán không có mặt, chỉ có cái nón. "Đồ người chết để lại, hàng thật cả. Người chết có nói dối bao giờ."', [['Mua một món, không mặc cả', 'Cái nón gật gù, gói hàng bằng giấy tiền.', 'pay:14 item'], ['Hỏi mua cái nón', 'Sạp im phăng phắc. Rồi có tiếng cười khúc khích, và một vốc ngọc lăn ra: "Tặng ngươi, vì câu hỏi ấy hay."', 'gem']], 'Trên sạp có tấm bảng: "Hết hàng. Chủ sạp đi đầu thai, mai về."'],
        ['Sạp Bán Ký Ức', 'Hũ nào cũng dán nhãn: "Mưa đầu mùa", "Lần đầu cầm kiếm", "Mẹ gọi về ăn cơm". Hũ cuối cùng đắt gấp mười.', [['Mua hũ "Lần đầu cầm kiếm"', 'Mở nắp ra, tay ngươi run như năm nào. Vụng về ấy chỉ cho ngươi chỗ sai đã theo ngươi nhiều năm.', 'pay:8 gain:big'], ['Đứng ngửi ké hũ "cơm nhà"', 'Chủ sạp giả vờ không thấy. Mắt ngươi cay một chút, người thì khỏe hẳn.', 'heal gain:small']], 'Hũ đắt nhất đã có người mua.'],
        ['Sạp Cân Hồn', 'Trên sạp có cái cân, một bên đặt lông chim. Chủ sạp chìa tay: "Đặt tay lên, ta đoán ngươi nợ ai."', [['Đặt tay lên cân', 'Cân lệch hẳn một bên. Một chủ nợ cũ chẳng biết của ai lao ra đòi ngươi!', 'fight:Oán_Quỷ_Đòi_Nợ/spirit gold'], ['Đặt lên đó ít linh thạch', '"Biết điều đấy," chủ sạp cất cân, mách ngươi mấy chỗ hay.', 'pay:4 hint:3']], 'Cái cân đang thăng bằng. Hiếm thấy.']
    ] });
    owSpot('mailtree', '信', { name: 'Cây thư', r: 160, rgb: '255,214,170', verb: 'Đọc thư trên cây', art({ s, x, y, flat, put, both, B }) { flat('clear', 150, 78, 12); put('owmailtree', x, y, 24, 230, { B, f: '', foot: 8 }); both(q => put('owbian', x + q * 136, y + 6, 0, 100, { B, f: '', foot: 6 })); s.act = [x, y + 48]; }, tale: [
        ['Cây Thư Không Gửi Được', 'Thư người chết viết cho người sống, không có đường gửi nên treo lên cây. Một lá vừa rơi xuống chân ngươi: "Con ơi, cái liềm mẹ để sau vại nước."', [['Nhớ lấy, hứa sẽ nhắn', 'Lá thư tự gấp lại, tan thành ánh sáng. Hứa với người chết là chuyện nặng, mà lưng ngươi lại thẳng hơn.', 'gain:big'], ['Treo lá thư lên cành cao hơn', 'Trên cành cao có vài lá thư kẹp sẵn quà cảm ơn từ ai đó đã nhận được tin.', 'gold mat:3']], 'Thêm mấy lá thư mới. Chữ viết của trẻ con.'],
        ['Cây Thư Trắng', 'Cả cây toàn giấy trắng. Dưới gốc có nghiên mực đã mài sẵn, bút còn ướt.', [['Viết cho một người đã khuất', 'Ngươi viết được ba chữ thì mực nhòe. Gió lấy tờ giấy đi. Đêm ấy, có lẽ có người sẽ mơ thấy ngươi.', 'gain:big'], ['Mài thêm mực cho người sau', 'Đáy nghiên lộ ra một món đồ, chắc của người mài mực trước để lại.', 'item']], 'Mực vẫn ướt.']
    ] });

    owDefine('am', {
        riverW: 190, fallback: 'nether', king: 'Quỷ Vương', trees: 1.25, peakRate: 0.055, ford: 'bone', ghosts: 0.34, kingRate: 0.09,
        belt: (h, hard) => (h < (hard ? 0.3 : 0.44) ? 'river' : h < 0.7 ? 'ridge' : h < 0.94 ? 'forest' : 'marsh'),
        waterRamp: ['#2a1c08', '#8f6a1e', '#e8c862'],
        bridge: { style: 'bone', deck: ['#8d8270', '#7c7264', '#9a8f7a'], rail: '#d8ceb0', glow: '110,240,220' },
        road: { lamp: 'owlamp_am', every: 21, w: 58 },
        peak: (B, r) => (B.snowy || B.lava || r() < 0.2 ? null : 'peak_am'),
        extra: [['owribs', 2, 230, 360, 60, { p: 0.4 }], ['owbian', 14, 70, 130, 0, { p: 0.75 }], ['grave', 5, 56, 80, 16, { p: 0.6 }], ['ribs', 2, 90, 150, 26, { p: 0.35 }]],
        air: { shade: '10,6,24', shadeA: 0.44, bits: 'firefly', n: 34, colors: ['#8af0e0', '#a8c8ff', '#e8d080'] },
        fauna: {
            nether: [['Du Hồn', 'spirit'], ['Quỷ Tốt', 'demon'], ['Âm Khuyển', 'beast']], wither: [['Khô Lâu Binh', 'golem'], ['Lạc Hồn', 'spirit'], ['Thực Thi Quạ', 'beast']], blood: [['Huyết Quỷ', 'demon'], ['Huyết Bức Vương', 'beast'], ['Trầm Luân Hồn', 'spirit']], snow: [['Hàn Thi', 'golem'], ['Băng Hồn', 'spirit']], ash: [['Hỏa Quỷ', 'demon'], ['Thiêu Thân Tội Hồn', 'spirit']]
        },
        spots: { wisp: 12, ferry: 10, stall: 8, mailtree: 9, tomb: 11, cave: 9, grotto: 6, chest: 7, hermit: 7, stele: 9, vein: 7, array: 6, tower: 5, herb: 6 },
        names: {
            head: ['Lạc Hồn', 'Cô Đăng', 'Hàn Yên', 'Vong Ưu', 'Đoạn Hồn', 'Dạ Khốc', 'Tàn Nguyệt', 'Vô Quy', 'Trầm Tịch', 'Thính Quỷ', 'Bạch Cốt', 'U Minh', 'Minh Đăng', 'Ly Biệt', 'Vãng Sinh', 'Tịch Dạ', 'Oan Tình', 'Cố Nhân', 'Hồi Vọng', 'Bất Hối', 'Tiền Kiếp', 'Vong Danh'],
            nether: ['Âm Nguyên', 'Quỷ Pha', 'U Dã', 'Hồn Lâm', 'Minh Địa'], wither: ['Cốt Nguyên', 'Khô Dã', 'Hoàng Thổ'], blood: ['Huyết Dã', 'Huyết Than', 'Tu La Địa'], snow: ['Hàn Ngục', 'Âm Tuyết Nguyên'], ash: ['Hỏa Ngục Biên', 'Tiêu Cốt Nguyên']
        },
        steles: [
            ['Bia Chờ Người', 'Hẹn nhau trăm năm. Ta tới sớm bốn mươi năm. Không sao, chỗ này mát, ngồi đợi cũng được.'],
            ['Bia Quỷ Sai Ghi Lỗi', 'Dắt nhầm hồn: ba lần. Dắt nhầm vì mềm lòng: ba lần. Diêm Vương phạt một, tha hai, dặn đừng để ai biết. Ta khắc ở đây cho kín.'],
            ['Bia Tên Bị Quên', 'Người chết hai lần. Lần thứ hai là khi không còn ai gọi tên. Xin đọc: Lý Tiểu Hoa, thợ gốm, hay hát lúc nung lò.'],
            ['Bia Chén Canh', 'Mạnh Bà nấu canh, mặn nhạt tùy hôm. Ai uống nhằm hôm mặn thì kiếp sau hay khóc vô cớ.'],
            ['Bia Kẻ Ác', 'Ta giết chín mươi chín người. Xuống đây đếm lại, người thứ một trăm là ta.'],
            ['Bia Không Có Ngày', 'Âm Giới không có mặt trời. Người ở đây tính ngày bằng số lần nhớ nhà. Hôm nay là ngày thứ mười hai nghìn.'],
            ['Bia Con Chó', 'Nó đi theo chủ qua Quỷ Môn. Quỷ sai đuổi ba lần, nó về lại ba lần. Lần thứ tư, quỷ sai nhường đường.'],
            ['Bia Tướng Quân', 'Trận cuối, ta và kẻ địch chết cùng một chỗ. Xuống đây mới biết hắn quê ở làng bên.'],
            ['Bia Dạy Đi Đêm', 'Đèn xanh là đường quỷ sai, đi được. Đèn trắng là đèn cúng, xin cúi đầu. Đèn đỏ thì đừng nhìn quá ba nhịp thở.'],
            ['Bia Hoa Không Lá', 'Hoa nở thì lá đã rụng, lá mọc thì hoa đã tàn. Người làm bia hỏi hoa có buồn không. Hoa bảo: ít ra còn chung một gốc.'],
            ['Bia Nợ Đời', 'Thiếu ông lái đò hai quan. Thiếu bà hàng cháo một bát. Thiếu cha một lời. Hai khoản đầu ta đã trả.']
        ],
        hermits: [
            ['Quỷ Sai Nghỉ Phép', 'Ba trăm năm mới được nghỉ một ngày, mà nghỉ rồi chẳng biết đi đâu. Ngồi đây xem đèn vậy.'],
            ['Bà Bà Nhặt Hồn', 'Hồn trẻ con hay lạc. Già đi nhặt từng đứa, phủi bụi, dắt về cầu. Ngươi có thấy đứa nào mặc yếm đỏ không?'],
            ['Thư Sinh Chép Sổ', 'Chép tới chữ "thọ" thì gãy bút. Ta mà chép sai một nét, có người trên kia sống thêm mười năm. Tay ta hôm nay hơi run.'],
            ['Lão Đốt Đèn', 'Dầu này nấu từ nước mắt cất ba lần. Lần đầu mặn, lần hai đắng, lần ba thì sáng.'],
            ['Tướng Quân Không Đầu', 'Đừng sợ. Ta nói bằng bụng. Đầu ta để ở quê, có người trông, thế là yên tâm.'],
            ['Cô Bé Đếm Hoa', 'Một bông, hai bông, ba bông. Đếm hết hoa ở đây thì mẹ sẽ tới. Mẹ dặn thế.'],
            ['Hòa Thượng Tụng Đêm', 'Bần tăng tụng kinh cho người chết. Có đêm người chết tụng lại cho bần tăng. Họ thuộc hơn.'],
            ['Người Bán Dầu', 'Quẩy gánh qua đây nhầm đường, thấy yên quá nên ở lại. Mãi sau mới biết mình đã chết. Dầu vẫn bán.'],
            ['Kiếm Khách Áo Trắng', 'Kẻ ta muốn báo thù vừa uống canh xong, giờ là đứa bé ba tuổi. Ta ngồi đây nghĩ xem có còn thù không.']
        ]
    });
})();
