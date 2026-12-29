/* ===========================================================
   TUYẾN THỂ CHẤT "NGUYÊN THỂ" — nhiệm vụ nhịp (định dạng ở questchain.js).
   NPC, quái, boss, cờ phys:* và act ở physiquearc.js. Thiết kế: docs/physique-storyline.md.
   Nhiệm vụ nối nhau bằng after; lời mở của nhiệm vụ tự nhận là thư / truyền âm (người gửi không có mặt).
=========================================================== */
const PHYS_ARC_QUESTS = [
    /* ================= HỒI 0 — ĐÁ THỬ THỂ ================= */
    {
        id: 'pt0_1', loc: 'van_long', npc: 'thiet_lao', title: 'Đá Thử Thể Nứt', needs: [1, 0], reward: { hours: 8, goldRefs: 12 },
        companion: { npc: 'a_thach', path: 'the', bye: 'Ta về nện thép với ông. Có chuyện thì gọi ta.' },
        premise: 'Ba đứa trẻ ở Vân Long mất tích trong một tháng, đứa nào cũng từng đặt tay lên Đá Thử Thể của Thiết Lão Cốt. Hôm qua viên đá nứt.',
        intro: [['thiet_lao', 'Đứng lại. Ngươi là tu sĩ? Giúp lão một việc.'], ['thiet_lao', 'Ba đứa trẻ đặt tay lên đá của lão, đá sáng, rồi chúng biến mất. Đứa cuối là Tiểu Linh, con bé bán rau đầu ngõ.'], ['thiet_lao', 'Có kẻ đứng xem đá sáng cho ai. Lão già rồi, chạy không nổi. Cháu lão, A Thạch, biết chỗ bọn chúng hay tụ.']],
        beats: [
            { talk: 'thiet_lao', loc: 'van_long', why: 'Thiết Lão giữ Đá Thử Thể ở chợ Vân Long', sum: 'Thiết Lão nhờ ngươi tìm ba đứa trẻ mất tích.', say: [['thiet_lao', 'Đá chỉ sáng với người mang thể chất lạ. Kẻ bắt trẻ biết điều đó. Nghĩa là có kẻ hiểu thể chất hơn cả lão.'], ['thiet_lao', 'Áp tay lên đá đi. Lão muốn biết ngươi là gì trước khi cho cháu lão đi cùng.'], ['narr', 'Ngươi đặt tay lên đá. Vết nứt rung khẽ.']], sayIf: [{ flag: 'phys:awake', say: [['narr', 'Đá Thử Thể sáng rực dưới tay ngươi.'], ['thiet_lao', '{theRecog} Hừ. Vậy ngươi càng phải cẩn thận. Kẻ bắt trẻ cũng sẽ thích ngươi.']] }, { flag: 'phys:hidden', say: [['narr', 'Đá Thử Thể khẽ rung, không sáng, như có thứ gì trong ngươi đang ngủ.'], ['thiet_lao', 'Lạ thật. Có cái gì đó ngủ say trong máu ngươi. Mong là nó đừng tỉnh dậy vào lúc tệ nhất.']] }, { flag: 'phys:pham', say: [['narr', 'Đá Thử Thể im lìm.'], ['thiet_lao', 'Phàm thể. Giống lão. Tốt, bọn kia sẽ không thèm nhìn ngươi lần hai. Đi đi, A Thạch dẫn đường.']] }] },
            { goto: 'co_lac', join: true, why: 'A Thạch thấy người lạ dắt trẻ về phía Cổ Lạc Trấn', lead: 'Chúng về Cổ Lạc Trấn, trấn hoang phía tây nam.', here: 'Trấn này bỏ hoang mà khói bếp vẫn bốc. Chúng ở đây.', sum: 'Hai người lần tới Cổ Lạc Trấn bỏ hoang.', say: [['a_thach', 'Đạo phỉ canh đầu trấn. Chúng không biết gì đâu, chỉ được thuê canh cửa.']] },
            { fight: { hunt: { loc: 'co_lac', name: 'Đạo Phỉ Cổ Lạc', n: 3 } }, why: 'Đạo phỉ được thuê canh đầu trấn', lead: 'Chúng tới rồi! Ta chặn trước, ngươi đánh sau!', sum: 'Dẹp đám đạo phỉ canh cửa trấn.', say: [['narr', 'Tên đạo phỉ cuối cùng khai: chúng được người áo đỏ thuê canh cửa, trả bằng đan. Bọn áo đỏ nhốt trẻ con trong miếu đổ cuối trấn.'], ['a_thach', 'Áo đỏ... Ông từng kể về một tông môn mặc áo đỏ, hút máu người luyện đan. Huyết Luyện Tông.']] },
            { fight: { rescue: { loc: 'co_lac', npc: 'tieu_linh', label: 'Phá miếu đổ, cứu Tiểu Linh khỏi Huyết Nô', foes: [PT_FOE('Huyết Nô'), PT_FOE('Huyết Khẩu Lang')], start: [['a_thach', 'Tiểu Linh trong đó! Chúng trói con bé bên cái vạc!']] } }, cmp: 'follow', why: 'Tiểu Linh bị trói trong miếu đổ', sum: 'Cứu được Tiểu Linh, hai đứa trẻ kia đã bị đưa đi trước.', say: [['tieu_linh', 'Chúng... chúng rạch tay ta, hứng máu vào bình. Hai bạn kia bị đưa đi hôm qua rồi. Chúng bảo máu bọn ta "đã đủ chín".'], ['narr', 'Ngoài miếu, tiếng sói tru. Kẻ cầm đầu đã về.']] },
            { fight: { boss: 'pt_huyet_khau' }, act: 'awaken', why: 'Kẻ cầm đầu Huyết Luyện quay về miếu', lead: 'Nó to quá... Ngươi đánh, ta che cho Tiểu Linh!', sum: 'Huyết Khẩu Lang Đầu ngã giữa sân miếu.', say: [['narr', 'Trong tay áo kẻ cầm đầu có một lá thư bằng da: "Hàng Mộc Linh giao về Huyết Đỉnh, Tử Vong Cốc. Hàng Dị thể ưu tiên. Vô Tướng đại nhân cần đủ ngũ hành."']], sayIf: [{ flag: 'phys:hidden', say: [['narr', 'Một nhát vuốt sượt qua tim ngươi. Giữa ranh giới sinh tử, thứ trong máu ngươi mở mắt.'], ['narr', 'Trong tay áo kẻ cầm đầu có một lá thư bằng da: "Hàng Mộc Linh giao về Huyết Đỉnh, Tử Vong Cốc. Vô Tướng đại nhân cần đủ ngũ hành."']] }] },
            {
                choice: {
                    prompt: 'Tiểu Linh không còn cha mẹ. A Thạch hỏi: "Gửi con bé lên Thanh Vân Tông, ở đó có trận pháp che chở? Hay để ông ta nuôi, ông nói không ai dám động vào sân nhà ông?"',
                    options: [
                        { text: 'Gửi Tiểu Linh lên Thanh Vân Tông', flag: 'pt0_1_thanhvan', rep: { thanh_van: 2 }, say: [['a_thach', 'Được. Tông môn lớn, chắc an toàn hơn.']] },
                        { text: 'Để Thiết Lão nuôi Tiểu Linh', flag: 'pt0_1_keep', say: [['a_thach', 'Ông sẽ cằn nhằn ba ngày, rồi nấu cháo cho con bé suốt ba năm.']] }
                    ]
                },
                loc: 'co_lac', short: 'Tiểu Linh về đâu', why: 'Tiểu Linh không còn ai thân', sum: 'Quyết định nơi ở cho Tiểu Linh.'
            },
            { arrive: 'van_long', why: 'Đưa Tiểu Linh và lá thư về cho Thiết Lão', lead: 'Về thôi. Ông chắc đang đi đi lại lại trước sạp đá.', sum: 'Về tới Vân Long, giao lá thư cho Thiết Lão.', say: [['thiet_lao', 'Huyết Đỉnh... Vô Tướng... Lão tưởng cái tên đó chỉ có trong chuyện kể. Ngươi về tu luyện đi. Lão cần thời gian dò Tử Vong Cốc.']], sayIf: [{ flag: 'pt0_1_thanhvan', say: [['thiet_lao', 'Gửi lên Thanh Vân à? Ừ, cũng được. Mong là trong tông không có ai đọc được thư kiểu này.'], ['thiet_lao', 'Huyết Đỉnh... Vô Tướng... Lão cần thời gian dò Tử Vong Cốc. Ngươi về tu luyện đi.']] }] }
        ],
        outroIf: [{ flag: 'pt0_1_lost', outro: [['narr', 'A Thạch tự lết về Vân Long sau ngươi một ngày. Thiết Lão băng bó cho cháu, không nói một lời với ngươi.']] }]
    },

    /* ================= HỒI I — HUYẾT ĐỈNH (Dị thể) ================= */
    {
        id: 'pt1_1', after: 'pt0_1', loc: 'van_long', npc: 'thac_bat_liet', title: 'Thiếu Niên Liệt Diễm', needs: [3, 0], reward: { hours: 14, goldRefs: 16 },
        companion: { npc: 'thac_bat_liet', path: 'the', bye: 'Lần sau gặp, ta sẽ không thua nữa.' },
        premise: 'Thác Bạt Liệt, thiếu chủ mang Liệt Diễm thể, nghe tin ngươi phá ổ Huyết Luyện ở Cổ Lạc. Huyết Luyện đang hút địa hỏa Xích Diệm Sơn, thứ nuôi lửa trong máu nhà hắn.',
        intro: [['narr', 'Truyền âm phù của Thiết Lão sáng lên: "Có thằng nhóc tóc đỏ lùng sục chợ hỏi tên ngươi. Thác Bạt gia. Về Vân Long một chuyến."']],
        beats: [
            { talk: 'thac_bat_liet', loc: 'van_long', why: 'Thác Bạt Liệt đợi ngươi ở chợ Vân Long', sum: 'Thác Bạt Liệt thách đấu, muốn xem ngươi có xứng đi cùng.', say: [['thac_bat_liet', 'Ngươi là kẻ phá miếu ở Cổ Lạc? Nhìn không giống lắm.'], ['thac_bat_liet', 'Huyết Luyện đang hút địa hỏa Xích Diệm. Lửa trong máu nhà ta sống nhờ mạch đó. Ta cần một người đi cùng, nhưng không cần kẻ yếu. Đấu một trận.']], sayIf: [{ flag: 'phys:awake', say: [['thac_bat_liet', '{theRecog} Ha, thú vị. Vậy càng phải đấu.']] }] },
            { fight: { boss: 'pt_thac_bat_1' }, why: 'Thác Bạt Liệt chỉ đi cùng người thắng được mình', sum: 'Đấu tay đôi với Thác Bạt Liệt giữa chợ.', say: [['thac_bat_liet', 'Hừ... được. Ngươi đi cùng ta. Đừng tưởng ta phục.']] },
            { goto: 'xich_diem', join: true, why: 'Huyết Luyện hút địa hỏa ở Xích Diệm Sơn', lead: 'Ra cổng bắc, lên sườn núi đỏ. Ta đi trước.', here: 'Lửa ở đây yếu đi rồi. Chúng hút từ khe chính.', sum: 'Hai người lên Xích Diệm Sơn.', say: [['thac_bat_liet', 'Hỏa Ma bị hút mất lửa nên phát điên, cắn cả người. Dọn chúng rồi mới xuống được khe.']] },
            { fight: { hunt: { loc: 'xich_diem', name: 'Hỏa Ma', n: 3 } }, why: 'Hỏa Ma phát điên chặn đường xuống khe', lead: 'Đốt hết! À... lửa của chúng còn nóng hơn ta.', sum: 'Dẹp đám Hỏa Ma phát điên.' },
            { fight: { defend: { loc: 'xich_diem', waves: 4, label: 'Giữ mạch địa hỏa khỏi Huyết Đỉnh Hỏa Nô', structure: 'pillar', foes: [PT_FOE('Huyết Đỉnh Hỏa Nô'), PT_FOE('Huyết Nô')], start: [['thac_bat_liet', 'Chúng cắm ống máu vào mạch lửa! Giữ cột đá kia, đừng để chúng cắm thêm!']] } }, cmp: 'guard', why: 'Huyết Luyện cắm ống hút vào mạch lửa', sum: 'Giữ được mạch địa hỏa, ống hút bị nhổ sạch.', say: [['thac_bat_liet', 'Lửa về rồi... ta nghe được nó trong máu.'], ['narr', 'Trên ống hút có khắc dấu một cái vạc đỏ, và chữ "Tử Vong Cốc".']] },
            {
                choice: {
                    prompt: 'Người của Thác Bạt gia tới nơi, hỏi ai cứu mạch lửa. Thác Bạt Liệt liếc ngươi, mặt đỏ hơn lửa: hắn cần công này để được cha thừa nhận.',
                    options: [
                        { text: 'Nhường công cho Thác Bạt Liệt', flag: 'pt1_1_yield', say: [['thac_bat_liet', '...Ta nợ ngươi. Thác Bạt gia không quên nợ.']] },
                        { text: 'Nói thật: ngươi giữ mạch lửa', flag: 'pt1_1_claim', say: [['thac_bat_liet', 'Được lắm. Nhớ đấy. Lần sau ta sẽ không cần ai cứu.']] }
                    ]
                },
                loc: 'xich_diem', short: 'công cứu mạch lửa thuộc về ai', why: 'Người Thác Bạt gia hỏi công', sum: 'Người Thác Bạt gia tới hỏi công.'
            },
            { arrive: 'van_long', cmp: 'leave', leaveLine: 'Ta về nhà. Dấu vạc đỏ thì báo cho lão già bán đá đi.', why: 'Báo dấu vạc đỏ cho Thiết Lão', sum: 'Mang dấu vạc đỏ về cho Thiết Lão.', say: [['thiet_lao', 'Vạc đỏ. Huyết Đỉnh. Lão dò ra rồi: chúng đặt lò trong Tử Vong Cốc. Đợi ngươi mạnh thêm chút nữa, ta đi.']] }
        ],
        outroIf: [{ flag: 'pt1_1_lost', outro: [['narr', 'Thác Bạt Liệt về nhà muộn, áo cháy sém. Hắn kể với cha rằng tự mình giữ mạch lửa. Không ai hỏi ngươi.']] }]
    },
    {
        id: 'pt1_2', after: 'pt1_1', loc: 'van_long', npc: 'thiet_lao', title: 'Huyết Đỉnh Tử Vong Cốc', needs: [4, 0], reward: { hours: 18, goldRefs: 20, lb: true },
        companion: { npc: 'a_thach', path: 'the', bye: 'Ông ơi, ta về rồi. Lần này ta không run nữa.' },
        premise: 'Thiết Lão dò ra lò Huyết Đỉnh trong Tử Vong Cốc: nơi Huyết Luyện Tông luyện máu người mang thể chất lạ thành Thể Huyết Đan, gửi cho "Vô Tướng đại nhân".',
        intro: [['narr', 'Truyền âm phù của Thiết Lão: "Lò Huyết Đỉnh ở Tử Vong Cốc. Hai đứa trẻ mất tích còn ở đó. Lão đợi ở sạp."']],
        flagIntro: [{ flag: 'pt0_1_thanhvan', intro: [['narr', 'Truyền âm phù của Thiết Lão, chữ run run: "Tiểu Linh bị bắt khỏi Thanh Vân đêm qua. Có kẻ trong tông mở trận cho chúng. Lò ở Tử Vong Cốc. Lão đợi ở sạp."']] }],
        beats: [
            { talk: 'thiet_lao', loc: 'van_long', why: 'Thiết Lão đợi ở sạp đá Vân Long', sum: 'Thiết Lão giao A Thạch đi cùng ngươi vào Tử Vong Cốc.', say: [['thiet_lao', 'Huyết Đỉnh hút máu, nhưng thứ chúng thật sự lấy là thể chất. Mất máu thì còn hồi được, mất thể chất là mất cả đời.'], ['thiet_lao', 'A Thạch đi với ngươi. Nó là Hậu Thổ thể, nghe được đất rung. Lò lớn như thế, đất không giấu được.']], sayIf: [{ flag: 'pt0_1_thanhvan', say: [['thiet_lao', 'Lão đã nói rồi... tông lớn thì người cũng lắm. Kẻ mở trận cho chúng còn ở Thanh Vân. Chuyện đó để sau. Cứu con bé trước.'], ['thiet_lao', 'A Thạch đi với ngươi. Nó nghe được đất rung, lò lớn như thế không giấu được.']] }] },
            { goto: 'tu_vong_coc', join: true, why: 'Lò Huyết Đỉnh đặt trong Tử Vong Cốc', lead: 'Tử Vong Cốc ở tây bắc, qua Xích Diệm Sơn.', here: 'Nghe không? Đất đập thình thịch. Lò ở dưới chân ta.', sum: 'Hai người vào Tử Vong Cốc.' },
            { fight: { survive: { loc: 'tu_vong_coc', seconds: 50, label: 'Trụ qua bầy Thể Huyết Trùng khi A Thạch dò đất', foes: [PT_FOE('Thể Huyết Trùng'), PT_FOE('Huyết Khẩu Lang')] } }, cmp: 'guard', why: 'A Thạch cần thời gian nghe đất tìm cửa lò', lead: 'Để ta áp tai xuống đất. Ngươi canh cho ta!', sum: 'A Thạch tìm ra cửa hầm lò.', say: [['a_thach', 'Ở dưới gốc cây chết kia. Đất rỗng, nóng, và... có tiếng trẻ con.']] },
            { fight: { defend: { loc: 'tu_vong_coc', waves: 4, label: 'Giữ cửa hầm trước Huyết Đỉnh Khôi', structure: 'gate', foes: [PT_FOE('Huyết Đỉnh Khôi'), PT_FOE('Huyết Nô')] } }, cmp: 'follow', why: 'Khôi lỗi máu kéo tới đòi lại cửa hầm', lead: 'Ta cạy lối xuống. Đừng để chúng lấp cửa hầm!', sum: 'Giữ được cửa hầm, lối xuống lò đã mở.' },
            { fight: { boss: 'pt_cuu_xich_ha' }, why: 'Đường chủ Cừu Xích Hà đứng trước Huyết Đỉnh', lead: 'Hắn mặc giáp bằng da người... Ta giữ trẻ con, ngươi lên!', sum: 'Cừu Xích Hà ngã cạnh Huyết Đỉnh.', say: [['cuu_xich_ha', 'Ngươi tưởng phá một cái lò là xong? Đoạt Thể Minh có trăm cái lò... Vô Tướng đại nhân đang ráp lại Nguyên Thể... các ngươi chỉ là gạch đá...'], ['narr', 'Cừu Xích Hà tắt thở. Da thịt hắn nứt ra như đá: Kim Cương thể của ai đó, ghép lên người hắn.']] },
            {
                choice: {
                    prompt: 'Huyết Đỉnh còn sôi, trong vạc là máu và thể chất của mười mấy người. A Thạch hét: "Đập vỡ nó ngay! Huyết Luyện kéo tới bây giờ đó!" Nhưng nếu đổ ngược trận, máu có thể trở về chủ.',
                    options: [
                        { text: 'Đập vỡ Huyết Đỉnh ngay', flag: 'pt1_2_smash', say: [['narr', 'Vạc vỡ. Máu tràn xuống đất, bốc hơi đỏ rồi tan. Những thể chất trong đó tan theo, không bao giờ trở về.']] },
                        { text: 'Đổi ngược trận, trả máu cho chủ', flag: 'pt1_2_return', say: [['narr', 'Ngươi đặt tay lên vạc, đảo chiều trận văn. Máu chảy ngược về từng người, chậm như mật. Ngoài cửa hầm, tiếng bước chân rầm rập.'], ['a_thach', 'Chúng tới rồi! Ta giữ cửa, ngươi giữ vạc!']] }
                    ]
                },
                loc: 'tu_vong_coc', short: 'đập vạc hay trả máu', why: 'Huyết Đỉnh còn giữ thể chất của các nạn nhân', sum: 'Đứng trước Huyết Đỉnh còn sôi.'
            },
            { arrive: 'van_long', why: 'Đưa bọn trẻ về Vân Long', lead: 'Về thôi. Đi chậm, bọn nhỏ yếu lắm.', sum: 'Bọn trẻ về tới Vân Long.', say: [['thiet_lao', 'Đoạt Thể Minh. Nguyên Thể. Lão nghe sư phụ kể hồi còn để chỏm: thuở khai thiên có một thân xác mang Hỗn Độn, vỡ ra thành mọi thể chất trên đời.'], ['thiet_lao', 'Kẻ nào muốn ráp nó lại thì phải giết cả thiên hạ. Ngươi tu tiếp đi. Thân ngươi cần cứng hơn trước đã.']], sayIf: [{ flag: 'pt1_2_return', say: [['tieu_linh', 'Ta... ta nghe cây cỏ nói chuyện lại rồi. Cảm ơn ca ca.'], ['thiet_lao', 'Trả máu về chủ. Khó hơn đập vạc gấp mười. Lão không nhìn nhầm ngươi.'], ['thiet_lao', 'Đoạt Thể Minh. Nguyên Thể. Thuở khai thiên có một thân xác mang Hỗn Độn, vỡ ra thành mọi thể chất trên đời. Kẻ nào muốn ráp nó lại thì phải giết cả thiên hạ.']] }, { flag: 'pt1_2_smash', say: [['tieu_linh', 'Ca ca... ta không nghe cây cỏ nói gì nữa. Im lặng quá.'], ['thiet_lao', 'Sống là được rồi. Thể chất mất thì thôi, người còn là còn.'], ['thiet_lao', 'Đoạt Thể Minh. Nguyên Thể. Thuở khai thiên có một thân xác mang Hỗn Độn, vỡ ra thành mọi thể chất trên đời. Kẻ nào muốn ráp nó lại thì phải giết cả thiên hạ.']] }] }
        ],
        outroIf: [{ flag: 'pt1_2_lost', outro: [['narr', 'A Thạch được bọn trẻ dìu về. Cậu bé gãy hai xương sườn, nhưng vẫn cười: "Đất giữ ta lại, không cho ta ngã."']] }]
    },
    {
        id: 'pt1_3', after: 'pt1_2', loc: 'van_long', npc: 'thiet_lao', title: 'Ngũ Hành Luyện Thể Trận', needs: [6, 0], reward: { hours: 20, goldRefs: 20, treasure: true },
        companion: { npc: 'a_thach', path: 'the', bye: 'Ta ở lại sân ông. Lần sau ta cũng vào trận này.' },
        premise: 'Muốn thể chất lên Tiểu Thành, thân phải chịu được ngũ hành cùng lúc. Thiết Lão biết một trận luyện thể cổ chôn dưới băng ở Băng Phong Cốc.',
        intro: [['narr', 'Truyền âm phù của Thiết Lão: "Hợp Thể rồi à? Thân ngươi đủ cứng để vào trận cổ. Ghé sạp, lão chỉ đường."']],
        beats: [
            { talk: 'thiet_lao', loc: 'van_long', why: 'Thiết Lão biết chỗ trận luyện thể cổ', sum: 'Thiết Lão kể về Ngũ Hành Luyện Thể Trận dưới băng.', say: [['thiet_lao', 'Trận này do người xưa dựng để rèn Dị thể. Ngũ hành thay nhau đánh vào thân. Thể chất nào chịu được thì lên một bậc.']], sayIf: [{ flag: 'phys:pham', say: [['thiet_lao', 'Ngươi là Phàm thể, trận không cho ngươi lên bậc nào cả. Nhưng ngũ hành nện vào thân phàm thì thân phàm cứng hơn. Lão đã vào trận này ba lần.']] }, { flag: 'phys:awake', say: [['thiet_lao', '{the} của ngươi đang ở ngưỡng. Vào trận, chịu đủ ngũ hành, ra là Tiểu Thành.']] }] },
            { goto: 'bang_phong', join: true, why: 'Trận chôn dưới băng ở Băng Phong Cốc', lead: 'Rẽ đông nam. Trận nằm dưới tảng băng hình bàn tay.', here: 'Tảng băng hình bàn tay! Ngay đây.', sum: 'Tìm thấy tảng băng hình bàn tay.' },
            { fight: { explore: { loc: 'bang_phong', n: 3, label: 'Đánh thức năm trụ trận dưới băng', lore: ['Trụ Kim: "Cứng mà không gãy."', 'Trụ Thủy và Mộc: "Mềm mà không tan, mọc mà không loạn."', 'Trụ Hỏa và Thổ: "Cháy mà không tàn, nặng mà không sụp."'] } }, why: 'Năm trụ trận cần được đánh thức', lead: 'Ta tìm trụ bên trái, ngươi tìm bên phải.', sum: 'Năm trụ trận tỉnh dậy.' },
            { fight: { survive: { loc: 'bang_phong', seconds: 60, label: 'Chịu Ngũ Hành Luyện Thể Trận', foes: [PT_FOE('Ngũ Hành Thể Linh')] } }, act: 'trial1', cmp: 'wait', why: 'Thân phải chịu đủ ngũ hành', lead: 'Ta đứng ngoài trận. Ngươi... đừng chết.', sum: 'Chịu đủ ngũ hành mà không ngã.', say: [['a_thach', 'Ngươi ra rồi! Da ngươi bốc khói mà vẫn cười...']], sayIf: [{ flag: 'phys:awake', say: [['narr', 'Ngũ hành rút đi. Trong cốt tủy, {the} rung lên như chuông được đúc lại.'], ['a_thach', 'Ngươi ra rồi! Mắt ngươi sáng như đá của ông lúc nứt.']] }] },
            { arrive: 'van_long', why: 'Về báo Thiết Lão', lead: 'Về thôi, ông chắc nấu cháo rồi.', sum: 'Về Vân Long báo Thiết Lão.', say: [['thiet_lao', 'Tốt. Giờ ngươi cứng hơn đám Huyết Luyện rồi. Nhưng Đoạt Thể Minh không chỉ có Huyết Luyện.'], ['thiet_lao', 'Có một cô gái áo trắng tới hỏi thăm ngươi, toàn thân lạnh như băng. Lão bảo nàng đợi ở Băng Phong Cốc. Lão già rồi, chỉ dẫn ngươi tới đây thôi.']] }
        ]
    },

    /* ================= HỒI II — NHẬT NGUYỆT (Linh thể) ================= */
    {
        id: 'pt2_1', after: 'pt1_3', loc: 'bang_phong', npc: 'nhiep_suong', title: 'Thái Âm Cầu Cứu', needs: [6, 1], reward: { hours: 22, goldRefs: 22 },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta đợi tin Long Cung. Đừng để Diệu đợi lâu.' },
        premise: 'Nhiếp Sương mang Thái Âm thể. Anh song sinh của nàng, Nhiếp Diệu, mang Thuần Dương thể, bị Đoạt Thể Minh bắt. Nàng trốn vào Băng Phong Cốc, nơi hàn khí che được hơi người.',
        intro: [['narr', 'Thiết Lão đã nói: cô gái áo trắng đợi ngươi ở Băng Phong Cốc.']],
        beats: [
            { talk: 'nhiep_suong', loc: 'bang_phong', why: 'Nhiếp Sương trốn trong Băng Phong Cốc', sum: 'Nhiếp Sương kể anh nàng bị Đoạt Thể Minh bắt.', say: [['nhiep_suong', 'Ngươi là người đập lò Huyết Đỉnh? Thiết Lão bảo ngươi đáng tin.'], ['nhiep_suong', 'Anh ta là Thuần Dương, ta là Thái Âm. Bọn Đoạt Thể Minh muốn cả hai, vì âm dương hợp lại là một mảnh lớn của Nguyên Thể. Chúng bắt Diệu rồi. Ta trốn được.'], ['nhiep_suong', 'Truy binh lần theo hàn khí của ta tới tận đây. Đánh lui chúng, ta mới đi được.']] },
            { fight: { defend: { loc: 'bang_phong', waves: 4, label: 'Đẩy lui Đoạt Thể Truy Binh khỏi hang băng', structure: 'gate', foes: [PT_FOE('Đoạt Thể Truy Binh'), PT_FOE('Hàn Thi Thể Nô')], start: [['nhiep_suong', 'Chúng tới! Giữ miệng hang, ta không để chúng chạm vào ngươi!']] } }, join: true, cmp: 'guard', why: 'Truy binh Đoạt Thể Minh vây hang băng', sum: 'Đẩy lui đợt truy binh đầu.' },
            { fight: { boss: 'pt_han_thi_su' }, why: 'Kẻ chỉ huy truy binh lộ mặt', lead: 'Hàn Thi Thể Sứ! Ả điều khiển cả xác người!', sum: 'Hàn Thi Thể Sứ tan thành băng vụn.', say: [['narr', 'Trong lớp băng vỡ có một tấm lệnh bài: "Thuần Dương giữ ở Lôi Ngục, Đông Hải. Đợi Thể Sứ Hoa đến lấy."'], ['nhiep_suong', 'Lôi Ngục... dưới Long Cung. Chúng giữ Diệu ở đó.']], sayIf: [{ flag: 'phys:t2', say: [['nhiep_suong', '{theRecog} Ngươi cũng là Linh thể sao... Vậy chúng cũng sẽ đến tìm ngươi.'], ['narr', 'Trong lớp băng vỡ có một tấm lệnh bài: "Thuần Dương giữ ở Lôi Ngục, Đông Hải. Đợi Thể Sứ Hoa đến lấy."']] }] },
            { arrive: 'van_long', why: 'Chuẩn bị đi Long Cung ở Vân Long', lead: 'Qua Vân Long đã. Ta cần đồ chống lôi để xuống biển.', sum: 'Hai người về Vân Long chuẩn bị.', say: [['thiet_lao', 'Thái Âm thể? Lạnh thật. Lôi Ngục ở dưới Long Cung, lôi văn chạy khắp tường. Đi thì mang theo cái này: đá cách lôi, lão rèn cả đêm.']] }
        ],
        outroIf: [{ flag: 'pt2_1_lost', outro: [['narr', 'Nhiếp Sương tự đông băng vết thương, lê về Vân Long một mình. Nàng vẫn đợi ngươi ở đó, không trách.']] }]
    },
    {
        id: 'pt2_2', after: 'pt2_1', loc: 'van_long', npc: 'nhiep_suong', title: 'Lôi Ngục Long Cung', needs: [7, 0], reward: { hours: 26, goldRefs: 24 },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta đi trước. Ma Uyên, phải không? Ta sẽ đợi ở cửa vực.' },
        premise: 'Lôi Ngục dưới Đông Hải Long Cung là nhà giam Đoạt Thể Minh thuê của Long tộc, chuyên giữ người mang thể chất lạ. Nhiếp Diệu bị nhốt ở đó.',
        intro: [['narr', 'Nhiếp Sương nhắn: "Ta đã ở Vân Long. Độ Kiếp rồi thì xuống Lôi Ngục được. Ta đợi."']],
        beats: [
            { talk: 'nhiep_suong', loc: 'van_long', why: 'Nhiếp Sương đợi ở Vân Long', sum: 'Nhiếp Sương sẵn sàng xuống Lôi Ngục.', say: [['nhiep_suong', 'Long tộc cho Đoạt Thể Minh thuê ngục, đổi lấy Thể Huyết Đan. Ở đây không ai sạch tay cả. Đi thôi.']] },
            { goto: 'long_cung', join: true, why: 'Lôi Ngục nằm dưới Đông Hải Long Cung', lead: 'Đông Hải ở phía đông Vân Long. Lặn theo ta.', here: 'Nghe tiếng sấm dưới nước không? Lôi Ngục ở ngay dưới.', sum: 'Hai người lặn xuống Long Cung.' },
            { fight: { hunt: { loc: 'long_cung', name: 'Giao Long', n: 3 } }, why: 'Giao Long tuần cổng ngục', lead: 'Giao Long tuần cổng! Đóng băng mang cá của chúng!', sum: 'Mở đường qua đám Giao Long tuần cổng.' },
            { fight: { survive: { loc: 'long_cung', seconds: 55, label: 'Vượt hành lang Lôi Văn', foes: [PT_FOE('Lôi Văn Giao'), PT_FOE('Ngục Tốt Đoạt Thể')] } }, why: 'Hành lang lôi văn dẫn vào ngục', lead: 'Lôi văn chạy theo nhịp. Nhảy khi nó tắt!', sum: 'Vượt hành lang lôi văn.', say: [['narr', 'Cuối hành lang có hai phòng giam. Phòng bên trái: một thiếu niên toàn thân lôi văn, gào xin cứu. Phòng bên phải trống, cửa còn ấm. Diệu vừa bị đưa đi.']] },
            {
                choice: {
                    prompt: 'Thiếu niên Lôi Linh thể sắp bị lôi văn hút cạn. Nhiếp Sương nhìn về hành lang Diệu vừa bị kéo đi: "Nếu chậm một khắc, chúng lên tới bờ là mất dấu."',
                    options: [
                        { text: 'Cứu thiếu niên Lôi Linh trước', flag: 'pt2_2_free', say: [['nhiep_suong', '...Ngươi nói đúng. Diệu mà ở đây cũng sẽ chọn vậy.'], ['narr', 'Thiếu niên được cởi trói. Nó run run chỉ hướng: "Chúng đưa người kia về Ma Uyên. Thể Sứ Hoa đợi ở đó."']] },
                        { text: 'Đuổi theo Nhiếp Diệu', flag: 'pt2_2_chase', say: [['nhiep_suong', 'Xin lỗi... đợi ta về.'], ['narr', 'Hai người đuổi kịp đoàn áp giải ở cửa biển, cướp lại được nửa đường, nhưng ngục chủ đã chắn trước mặt.']] }
                    ]
                },
                loc: 'long_cung', short: 'cứu tù Lôi Linh hay đuổi theo Diệu', why: 'Hai người cần cứu, chỉ kịp một', sum: 'Phải chọn giữa hai người cần cứu.'
            },
            { fight: { boss: 'pt_loi_nguc_chu' }, cmp: 'follow', why: 'Lôi Ngục Ngục Chủ chặn đường ra', lead: 'Ngục Chủ! Lõi của nó ở ngực, ta chặn tay, ngươi đánh!', sum: 'Lôi Ngục Ngục Chủ vỡ tan.', say: [['narr', 'Ngục Chủ vỡ. Trong lõi khôi có một tấm truyền ảnh, giọng một người đàn ông trầm như đá: "Đưa Thuần Dương tới Ma Uyên. Ta muốn tự tay xem."']], sayIf: [{ flag: 'pt2_2_chase', say: [['nhiep_dieu', 'Sương! Ta biết muội sẽ tới... Nhưng chúng đã ép ta uống thứ gì đó. Ta... không đi nổi.'], ['narr', 'Ngục Chủ vỡ. Trong lõi khôi có một tấm truyền ảnh: "Nếu mất Thuần Dương thì bắt Thái Âm. Đưa tới Ma Uyên."']] }] },
            { arrive: 'van_long', why: 'Đưa người được cứu về Vân Long', lead: 'Ra khỏi biển đã. Ta không muốn nghe tiếng sấm nữa.', sum: 'Về tới Vân Long.', say: [['thiet_lao', 'Ma Uyên... Cửa vực đó ăn người. Nếu kẻ đứng sau tự tới, ngươi cần mạnh hơn nữa.']] }
        ],
        outroIf: [{ flag: 'pt2_2_lost', outro: [['narr', 'Nhiếp Sương ngoi lên bờ một mình, tóc đóng băng. Nàng gửi lại một dòng: "Ta sẽ đợi ở cửa Ma Uyên."']] }]
    },
    {
        id: 'pt2_3', after: 'pt2_2', loc: 'van_long', npc: 'nhiep_suong', title: 'Nhật Nguyệt Đồng Huy', needs: [8, 0], reward: { hours: 30, goldRefs: 28, lb: true },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta đưa Diệu về nhà. Lên Tiên Giới rồi, nhớ tìm ta.' },
        premise: 'Thể Sứ Hoa Bất Tà của Đoạt Thể Minh đợi ở cửa Ma Uyên để hút Thuần Dương của Nhiếp Diệu. Kẻ đứng sau có thể sẽ tự tới xem.',
        intro: [['narr', 'Nhiếp Sương nhắn: "Đại Thừa rồi thì tới Vân Long. Lần này ta không trốn nữa."']],
        flagIntro: [{ flag: 'pt2_2_chase', intro: [['narr', 'Nhiếp Sương nhắn: "Diệu đang yếu dần, độc trong máu anh ấy là thứ chỉ Hoa Bất Tà giải được. Hắn ở Ma Uyên. Đại Thừa rồi thì tới Vân Long."']] }],
        beats: [
            { talk: 'nhiep_suong', loc: 'van_long', why: 'Nhiếp Sương đợi ở Vân Long', sum: 'Nhiếp Sương sẵn sàng xuống Ma Uyên.', say: [['nhiep_suong', 'Hoa Bất Tà là Thể Sứ, kẻ ghép Lôi Linh lên thân mình. Hắn cầm đầu mọi cuộc săn ở phàm giới.']], sayIf: [{ flag: 'pt2_2_chase', say: [['nhiep_dieu', 'Ta nghe hết rồi. Để ta đi cùng... dù chỉ đứng được nửa trận.'], ['nhiep_suong', 'Không được. Huynh ở lại với Thiết Lão. Chuyện này để ta và người này.']] }] },
            { goto: 'ma_uyen', join: true, why: 'Hoa Bất Tà đợi ở cửa Ma Uyên', lead: 'Qua Xích Diệm Sơn rồi đi về phía đông. Gió nóng là tới.', here: 'Ma khí dày quá. Hàn khí của ta không che nổi nữa.', sum: 'Hai người xuống cửa Ma Uyên.' },
            { fight: { defend: { loc: 'ma_uyen', waves: 5, label: 'Giữ cọc phá trận giữa bầy Âm Dương Huyết Sát', structure: 'pillar', foes: [PT_FOE('Âm Dương Huyết Sát'), PT_FOE('Đoạt Thể Truy Binh')], start: [['nhiep_suong', 'Tế đàn âm dương! Ta cắm cọc băng phá trận, ngươi giữ cọc cho ta!']] } }, cmp: 'guard', why: 'Huyết Sát canh tế đàn âm dương', sum: 'Cọc băng đứng vững, trận quanh tế đàn vỡ.' },
            { fight: { boss: 'pt_hoa_bat_ta_1' }, why: 'Hoa Bất Tà ra mặt', lead: 'Hoa Bất Tà! Lôi văn trên tay hắn là đồ cướp được!', sum: 'Hoa Bất Tà bị đánh lui, độn vào ma khí.', say: [['hoa_bat_ta', 'Thú vị. Lần sau gặp, ta sẽ ghép thêm thứ khác lên tay.'], ['narr', 'Hoa Bất Tà tan vào ma khí. Ở chỗ hắn đứng, một bóng người cao lớn hiện lên, huyễn ảnh truyền từ xa.'], ['khuong_vo_tuong', 'Ngươi là kẻ phá lò của ta. Ta là Khương Vô Tướng.'], ['khuong_vo_tuong', 'Ngươi nghĩ ta là ác nhân? Mọi thể chất đều là mảnh vỡ của một thân xác. Ta chỉ đang nhặt lại mảnh vỡ. Hẹn gặp ở trên kia.']], sayIf: [{ flag: 'phys:pham', say: [['hoa_bat_ta', 'Hừ, lần sau.'], ['narr', 'Hoa Bất Tà tan vào ma khí. Một huyễn ảnh cao lớn hiện lên nơi hắn đứng.'], ['khuong_vo_tuong', 'Phàm thể. Giống ta. Thú vị thật.'], ['khuong_vo_tuong', 'Ta là Khương Vô Tướng. Kẻ không có mảnh nào mới hiểu được giá của mảnh vỡ. Hẹn gặp ở trên kia.']] }] },
            { arrive: 'van_long', why: 'Đưa tin về Vân Long', lead: 'Về thôi. Ta muốn nhìn mặt trời.', sum: 'Về Vân Long.', say: [['nhiep_suong', 'Khương Vô Tướng... Ta sẽ nhớ cái tên đó.']], sayIf: [{ flag: 'pt2_2_chase', say: [['nhiep_dieu', 'Thuốc giải trong túi Hoa Bất Tà... muội lấy được thật. Ta lại thấy ấm rồi.'], ['nhiep_suong', 'Nhật nguyệt lại đủ đôi. Ta nợ ngươi cả đời.']] }, { flag: 'pt2_2_free', say: [['nhiep_dieu', 'Ta còn sống... nhưng một nửa Thuần Dương đã bị hút đi. Mặt trời trong ta chỉ còn le lói.'], ['nhiep_suong', 'Còn người là còn. Nửa kia, ta sẽ đòi lại từ tay Khương Vô Tướng.']] }] }
        ],
        outroIf: [{ flag: 'pt2_3_lost', outro: [['narr', 'Nhiếp Sương bị thương nặng ở cửa vực. Thiết Lão phải lên tận Ma Uyên cõng nàng về.']] }]
    },

    /* ================= HỒI III — TRẢM THÁNH (Thánh thể, Tiên Giới) ================= */
    {
        id: 'pt3_1', after: 'pt2_3', loc: 'thap_van_son', npc: 'thac_bat_liet', title: 'Hoang Cổ Di Cốt', needs: [13, 0], reward: { hours: 34, goldRefs: 30 },
        companion: { npc: 'thac_bat_liet', path: 'the', bye: 'Ta đi tìm thêm xương. Xong thì ta tìm ngươi.' },
        premise: 'Thác Bạt Liệt phi thăng trước ngươi. Ở Thập Vạn Đại Sơn, hắn tìm thấy một bộ xương khổng lồ còn sót tàn hồn: Cơ Hoang, Hoang Cổ Thánh thể cuối cùng.',
        intro: [['narr', 'Một lá truyền âm phù cháy xém rơi xuống trước mặt ngươi: "Ta ở Thập Vạn Đại Sơn. Tìm thấy thứ ngươi nên xem. — Thác Bạt Liệt."']],
        beats: [
            { talk: 'thac_bat_liet', loc: 'thap_van_son', why: 'Thác Bạt Liệt đợi ở Thập Vạn Đại Sơn', sum: 'Thác Bạt Liệt dẫn ngươi tới bộ xương khổng lồ.', say: [['thac_bat_liet', 'Một bộ xương to bằng ngọn núi, nằm dưới thung lũng. Thú núi canh nó như canh tổ.']], sayIf: [{ flag: 'pt1_1_yield', say: [['thac_bat_liet', 'Thác Bạt gia không quên nợ. Ta tìm thấy thứ này, và người đầu tiên ta nghĩ tới là ngươi.'], ['thac_bat_liet', 'Một bộ xương to bằng ngọn núi. Thú núi canh nó như canh tổ.']] }, { flag: 'pt1_1_claim', say: [['thac_bat_liet', 'Đừng hiểu lầm. Ta gọi ngươi vì một mình ta không dọn nổi đám thú. Chưa phải vì ta tha thứ.'], ['thac_bat_liet', 'Một bộ xương to bằng ngọn núi. Thú núi canh nó.']] }] },
            { fight: { hunt: { loc: 'thap_van_son', name: 'Sơn Quân', n: 3 } }, join: true, why: 'Sơn Quân canh lối vào thung lũng', lead: 'Sơn Quân! Đốt lông chúng đi!', sum: 'Dọn Sơn Quân canh thung lũng.' },
            { fight: { survive: { loc: 'thap_van_son', seconds: 60, label: 'Trụ vững trước Cốt Hoang Thú thức giấc', foes: [PT_FOE('Cốt Hoang Thú'), PT_FOE('Di Cốt Thủ Hộ')] } }, cmpIf: [{ flag: 'pt1_1_claim', cmp: 'leave' }], leaveLine: 'Thú xương nhiều quá. Ta đi đường vòng, ngươi tự lo đi!', why: 'Thú làm từ xương cổ thức dậy khi người lạ tới gần', sum: 'Trụ qua đám thú xương.', say: [['narr', 'Từ bộ xương khổng lồ, một giọng già nua vang lên như sấm xa.'], ['co_hoang', 'Trăm vạn năm. Cuối cùng có kẻ sống bước vào đây.']] },
            { fight: { boss: 'pt_hoang_cot_thu' }, why: 'Thú xương lớn nhất canh tàn hồn', lead: 'Ta vòng ra sau lưng nó rồi! Ngươi giữ mặt trước!', sum: 'Hoang Cổ Cốt Thú sụp xuống thành đống xương.', say: [['co_hoang', 'Đủ rồi. Lại đây, ta kể cho nghe.'], ['co_hoang', 'Ta là Cơ Hoang, Hoang Cổ Thánh thể. Thời của ta có ba Thánh thể: Hoang Cổ, Tiên Thiên Đạo, Cửu U Ma. Ba mảnh lớn nhất của Nguyên Thể.'], ['co_hoang', 'Thiên Đình sợ chúng ta. Một Thánh thể Viên Mãn đủ lật một cõi trời. Nên chúng lập Trảm Thánh Ty, ban Trảm Thánh Lệnh: thấy Thánh thể thì giết.'], ['co_hoang', 'Kẻ giết ta là Trảm Thánh Sứ giỏi nhất của chúng. Một Phàm thể. Tên hắn là Khương Vô Tướng.']], sayIf: [{ flag: 'phys:t3', say: [['co_hoang', '{theRecog} Ngươi cũng là một mảnh lớn... Thiên Đình mà biết, Trảm Thánh Lệnh sẽ rơi xuống đầu ngươi.'], ['co_hoang', 'Ta là Cơ Hoang. Kẻ giết ta là Trảm Thánh Sứ giỏi nhất của Thiên Đình, một Phàm thể. Tên hắn là Khương Vô Tướng.'], ['co_hoang', 'Hắn giết Thánh thể cho trời, rồi nhận ra mình đang giết những mảnh hắn cần. Hắn bỏ trời mà đi, lập Đoạt Thể Minh.']] }] },
            { arrive: 'thap_van_son', why: 'Ở lại nghe Cơ Hoang dặn', sum: 'Cơ Hoang dặn ngươi tìm hồ sơ Trảm Thánh Ty.', say: [['co_hoang', 'Hồ sơ Trảm Thánh Ty cất ở Tây Thiên Môn. Trong đó có tên mọi Thánh thể còn sống. Khương Vô Tướng cũng muốn cuốn sổ ấy.'], ['co_hoang', 'Ta chỉ là tàn hồn, không rời xương được. Đi đi. Đừng để cuốn sổ rơi vào tay hắn.']] }
        ],
        outroIf: [{ flag: 'pt3_1_lost', outro: [['narr', 'Thác Bạt Liệt bò ra khỏi thung lũng xương, lửa trên tóc tắt ngấm. Hắn không gửi truyền âm phù nào nữa.']] }]
    },
    {
        id: 'pt3_2', after: 'pt3_1', loc: 'thap_van_son', npc: 'co_hoang', title: 'Hồ Sơ Trảm Thánh Ty', needs: [13, 1], reward: { hours: 38, goldRefs: 32, treasure: true },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta đi báo cho những người có tên trong sổ. Ngươi lo phần còn lại.' },
        premise: 'Hồ sơ Trảm Thánh Ty ở Tây Thiên Môn ghi tên mọi Thánh thể còn sống. Khương Vô Tướng cũng đang săn cuốn sổ đó.',
        intro: [['narr', 'Lời Cơ Hoang còn vang: hồ sơ Trảm Thánh Ty ở Tây Thiên Môn. Ở Vạn Tiên Thành, có một cô gái áo trắng hỏi thăm ngươi.']],
        beats: [
            { talk: 'nhiep_suong', loc: 'van_tien', why: 'Nhiếp Sương phi thăng, đợi ở Vạn Tiên Thành', sum: 'Nhiếp Sương gặp lại ngươi ở Tiên Giới.', say: [['nhiep_suong', 'Ta phi thăng tháng trước. Nghe nói ngươi đi tìm sổ Trảm Thánh Ty? Diệu bảo ta đi cùng ngươi, coi như trả nợ.']], sayIf: [{ flag: 'pt2_2_free', say: [['nhiep_suong', 'Ta phi thăng một mình. Diệu còn nửa Thuần Dương, không qua nổi Thiên Kiếp. Tên kẻ cầm nửa kia chắc có trong sổ.'], ['nhiep_suong', 'Ta đi cùng ngươi.']] }] },
            { goto: 'tay_thien_mon', join: true, why: 'Trảm Thánh Ty cất hồ sơ ở Tây Thiên Môn', lead: 'Tây Thiên Môn có lối đổ rác cũ. Thiên binh không canh.', here: 'Lối đổ rác... Thiên Đình cũng có rác à?', sum: 'Lẻn vào Tây Thiên Môn.' },
            { fight: { puzzle: { loc: 'tay_thien_mon', mode: 'riddle', label: 'Mở khóa thánh văn của kho hồ sơ', q: 'Khóa hỏi: "Thánh nhân bị giết bởi ai?"', options: ['Bởi trời', 'Bởi lệnh', 'Bởi người cầm lệnh'], answer: 2 } }, why: 'Kho hồ sơ khóa bằng thánh văn', lead: 'Khóa biết nói... Câu trả lời chắc không phải chữ "trời".', sum: 'Mở được khóa thánh văn.' },
            { fight: { defend: { loc: 'tay_thien_mon', waves: 4, label: 'Giữ kho hồ sơ khi Trảm Thánh Vệ ập tới', structure: 'gate', name: 'Cửa kho hồ sơ', foes: [PT_FOE('Trảm Thánh Vệ'), PT_FOE('Thánh Văn Khóa Linh')] } }, cmp: 'guard', why: 'Trảm Thánh Vệ phát hiện kẻ đột nhập', lead: 'Ta giữ cửa! Ngươi lấy sổ!', sum: 'Lấy được cuốn sổ giữa vòng vây Trảm Thánh Vệ.' },
            { fight: { boss: 'pt_tram_thanh_pho' }, why: 'Phó Sứ Trảm Thánh Ty chặn đường ra', sum: 'Phó Sứ Trảm Thánh Ty quỳ xuống.', say: [['tram_thanh_pho', 'Ngươi tưởng chúng ta muốn giết Thánh thể sao? Lệnh trên ban xuống!'], ['tram_thanh_pho', 'Mà... ngươi đọc trang cuối đi. Khương Vô Tướng chưa bao giờ rời Thiên Đình. Hắn mua chuộc nửa Trảm Thánh Ty. Chúng ta bắt Thánh thể, nhưng không giết. Chúng ta bán cho hắn.'], ['nhiep_suong', 'Trời và ma... cùng một giuộc.']] },
            { arrive: 'van_tien', why: 'Mang sổ ra khỏi Thiên Đình', lead: 'Về Vạn Tiên Thành. Đông người thì chúng không dám ra tay.', sum: 'Mang được sổ Trảm Thánh Ty về Vạn Tiên Thành.', say: [['nhiep_suong', 'Trong sổ có một cái tên được gạch đỏ ba lần: Dạ Minh, Cửu U Ma thể, đang trốn ở Vong Xuyên. Cả trời lẫn Minh đều săn hắn.'], ['nhiep_suong', 'Nếu Khương Vô Tướng lấy được Ma thể, hắn chỉ còn thiếu hai Thánh thể nữa.']] }
        ],
        outroIf: [{ flag: 'pt3_2_lost', outro: [['narr', 'Nhiếp Sương mang theo nửa cuốn sổ chạy thoát, nửa kia rơi lại Tây Thiên Môn. Nàng chỉ kịp chép được một cái tên: Dạ Minh.']] }]
    },
    {
        id: 'pt3_3', after: 'pt3_2', loc: 'van_tien', npc: 'nhiep_suong', title: 'Cửu U Ma Thể', needs: [14, 0], reward: { hours: 44, goldRefs: 36, lb: true },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta về báo Diệu. Ngươi vừa làm một việc mà cả trời không dám làm.' },
        premise: 'Dạ Minh mang Cửu U Ma thể, bị cả Trảm Thánh Ty lẫn Đoạt Thể Minh săn. Hắn trốn ở Vong Xuyên Hà, nơi âm khí che được ma khí. Ma thể của hắn đang mất kiểm soát.',
        intro: [['narr', 'Nhiếp Sương nhắn: "Kim Tiên rồi thì tới Vạn Tiên Thành. Ta tìm ra đường xuống Vong Xuyên."']],
        beats: [
            { talk: 'nhiep_suong', loc: 'van_tien', why: 'Nhiếp Sương tìm ra đường xuống Âm giới', sum: 'Nhiếp Sương chỉ đường xuống Vong Xuyên.', say: [['nhiep_suong', 'Qua Quỷ Môn Quan, men theo Hoàng Tuyền là tới Vong Xuyên. Nghe nói nước sông ở đó đen như mực, vì Ma thể của hắn rỉ ra.']] },
            { goto: 'vong_xuyen', join: true, why: 'Dạ Minh trốn ở Vong Xuyên Hà', lead: 'Xuống Âm Giới. Đừng ngoái lại, sẽ quên đường về.', here: 'Nước đen thật... và lạnh hơn cả ta.', sum: 'Hai người xuống tới Vong Xuyên Hà.' },
            { fight: { hunt: { loc: 'vong_xuyen', name: 'Vong Xuyên Thủy Quỷ', n: 4 } }, why: 'Thủy quỷ hóa điên vì ma khí rỉ ra', lead: 'Thủy quỷ uống phải ma khí, điên hết rồi!', sum: 'Dẹp đám thủy quỷ hóa điên.', say: [['da_minh', 'Đừng lại gần. Ta không giữ được nó lâu nữa.'], ['narr', 'Một thanh niên áo đen ngồi giữa sông, nửa người chìm trong nước đen. Sau lưng hắn, một cái bóng cao gấp ba đang đứng dậy.']] },
            { fight: { boss: 'pt_cuu_u_vuong' }, act: 'trial2', cmp: 'guard', why: 'Cái bóng của Ma thể thoát khỏi Dạ Minh', lead: 'Ta giữ Dạ Minh! Ngươi đánh cái bóng!', sum: 'Cửu U Ma Ảnh Vương tan, trở về làm bóng của Dạ Minh.', say: [['da_minh', 'Nó... im rồi. Lần đầu tiên sau trăm năm.']], sayIf: [{ flag: 'phys:awake', say: [['narr', 'Ma ảnh tan vào thân ngươi một khắc rồi rút đi. {the} của ngươi đã nếm qua Cửu U mà không gãy.'], ['da_minh', 'Ngươi chịu được Cửu U... Ngươi là ai vậy?']] }] },
            {
                choice: {
                    prompt: 'Dạ Minh ngồi thở dốc. "Trời muốn giết ta. Minh muốn ăn ta. Còn ngươi muốn gì?" Trong túi ngươi có lệnh bài Trảm Thánh Ty, giao hắn là được thưởng lớn.',
                    options: [
                        { text: 'Kết bạn, mời hắn đi cùng', flag: 'pt3_3_ally', say: [['da_minh', 'Đi cùng... ngươi biết ta là gì mà vẫn nói vậy. Được. Ta nợ ngươi một cái bóng.']] },
                        { text: 'Tha cho hắn, để hắn tự đi', flag: 'pt3_3_spare', say: [['da_minh', 'Ngươi không giết ta, cũng không giữ ta. Lạ thật. Ta sẽ nhớ.']] },
                        { text: 'Giao hắn cho Trảm Thánh Ty', flag: 'pt3_3_hand', rep: { thien_dinh: 3 }, reward: { goldRefs: 40 }, say: [['da_minh', '...Ta biết mà. Ai cũng như nhau.'], ['nhiep_suong', 'Ngươi vừa đọc trang cuối của sổ đó mà... Trảm Thánh Ty bán Thánh thể cho Khương Vô Tướng.']] }
                    ]
                },
                loc: 'vong_xuyen', short: 'số phận Dạ Minh', why: 'Dạ Minh bị cả trời lẫn ma săn', sum: 'Quyết định số phận Dạ Minh.'
            },
            { arrive: 'van_tien', why: 'Rời Âm giới', lead: 'Về thôi. Âm khí làm ta buồn ngủ.', sum: 'Về lại Vạn Tiên Thành.', say: [['nhiep_suong', 'Ta sẽ báo Thác Bạt Liệt. Đoạt Thể Minh đang dồn quân về Thánh Giới, nghe đâu ở Lôi Trạch. Khi nào ngươi tới đó, chúng ta cùng đi.']], sayIf: [{ flag: 'pt3_3_hand', say: [['nhiep_suong', 'Ba ngày sau Trảm Thánh Ty báo Dạ Minh "chết trong ngục". Không ai thấy xác.'], ['nhiep_suong', 'Đoạt Thể Minh dồn quân về Lôi Trạch, ở Thánh Giới. Khi nào ngươi tới đó, ta đi cùng.']] }] }
        ],
        outroIf: [{ flag: 'pt3_3_lost', outro: [['narr', 'Nhiếp Sương lạc giữa Vong Xuyên ba ngày, quên mất tên mình. Khi tỉnh lại, nàng chỉ nhớ một điều: ngươi đã đi trước.']] }]
    },

    /* ================= HỒI IV — VẠN THỂ HUYẾT TRÌ (Viên Mãn, Thánh Giới) ================= */
    {
        id: 'pt4_1', after: 'pt3_3', loc: 'thanh_thi', npc: 'nhiep_suong', title: 'Vạn Thể Huyết Trì', needs: [20, 0], reward: { hours: 60, goldRefs: 44, treasure: true },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta tới Linh Sơn trước. Ngươi nghỉ một chút rồi theo.' },
        premise: 'Tổng đàn Đoạt Thể Minh ở Lôi Trạch, Thánh Giới: Vạn Thể Huyết Trì, ao máu chứa thể chất của vạn người. Hoa Bất Tà canh ao.',
        intro: [['narr', 'Nhiếp Sương nhắn: "Ta ở Tử Tiêu Thị. Tổng đàn Minh ở Lôi Trạch. Lần này đánh tận gốc."']],
        beats: [
            { talk: 'nhiep_suong', loc: 'thanh_thi', why: 'Nhiếp Sương đợi ở Tử Tiêu Thị', sum: 'Nhiếp Sương sẵn sàng đánh vào tổng đàn.', say: [['nhiep_suong', 'Vạn Thể Huyết Trì. Mọi lò Huyết Đỉnh đều đổ về đó. Nửa Thuần Dương của Diệu chắc cũng ở đó.']] },
            { goto: 'loi_trach', join: true, why: 'Tổng đàn Đoạt Thể Minh ở Lôi Trạch', lead: 'Lôi Trạch ở phía đông Tử Tiêu Cung. Sấm che được tiếng chân.', here: 'Mùi máu... át cả mùi sấm.', sum: 'Hai người tới Lôi Trạch.', say: [['narr', 'Trên gò đá trước tổng đàn có một người áo đen đứng sẵn.']], sayIf: [{ flag: 'pt3_3_ally', say: [['da_minh', 'Đi chậm thế. Ta dọn sẵn một nửa đường rồi.'], ['nhiep_suong', 'Dạ Minh! Ngươi tới thật.'], ['da_minh', 'Ta nợ một cái bóng. Trả bằng một trận.']] }, { flag: 'pt3_3_spare', say: [['da_minh', 'Ta không tới vì ngươi. Ta tới vì chúng giết mẹ ta. Đừng cản đường.']] }, { flag: 'pt3_3_hand', say: [['narr', 'Gò đá trống trơn. Chỉ có một vệt nước đen, như ai đó từng ngồi đây rất lâu.']] }] },
            { fight: { hunt: { loc: 'loi_trach', name: 'Lôi Bằng', n: 3 } }, why: 'Lôi Bằng bị Minh thuần làm lính canh', lead: 'Lôi Bằng canh trời! Hạ chúng trước khi chúng báo động!', sum: 'Hạ đám Lôi Bằng canh trời.' },
            { fight: { defend: { loc: 'loi_trach', waves: 6, label: 'Giữ cọc phá cửa giữa bầy Huyết Trì Ma Linh', structure: 'pillar', foes: [PT_FOE('Huyết Trì Ma Linh'), PT_FOE('Ghép Thể Khôi')] } }, cmp: 'guard', why: 'Ma Linh trồi lên từ ao máu', sum: 'Giữ vững trước sóng Ma Linh, cửa tổng đàn vỡ.' },
            { fight: { boss: 'pt_ghep_khoi' }, why: 'Khôi ghép vạn thể canh ao máu', lead: 'Cái khôi đó... ghép từ người! Đánh vào chỗ nối!', sum: 'Vạn Thể Ghép Khôi đổ sụp.', say: [['narr', 'Khôi đổ. Từ những chỗ nối, từng luồng sáng nhỏ bay ra: thể chất của những người đã chết.']], sayIf: [{ flag: 'pt3_3_hand', say: [['narr', 'Khôi đổ. Giữa ngực nó có một lõi đen đặc, lạnh như nước Vong Xuyên: Cửu U Ma thể của Dạ Minh. Trảm Thánh Ty đã bán hắn.'], ['nhiep_suong', '...Ngươi biết rồi đấy.']] }] },
            { fight: { boss: 'pt_hoa_bat_ta_2' }, why: 'Hoa Bất Tà đứng giữa ao máu', lead: 'Hoa Bất Tà! Lần này đừng để hắn chạy!', sum: 'Hoa Bất Tà ngã xuống ao máu của chính mình.', say: [['hoa_bat_ta', 'Ngươi... phá ao... Ma Tôn sẽ... chỉ còn cách tự tay...'], ['narr', 'Ao máu cạn dần, những luồng sáng bay về muôn phương tìm chủ.']], sayIf: [{ flag: 'pt2_2_free', say: [['hoa_bat_ta', 'Ngươi... phá ao... Ma Tôn sẽ... tự tay...'], ['narr', 'Một luồng sáng vàng như nắng bay ra khỏi ao, lao về phía hạ giới.'], ['nhiep_suong', 'Nửa Thuần Dương... Diệu! Nó về với anh ấy rồi!']] }] },
            { arrive: 'thanh_thi', why: 'Rút về Tử Tiêu Thị', lead: 'Đi! Thánh Giới sắp biết chuyện này rồi.', sum: 'Rút về Tử Tiêu Thị an toàn.', say: [['nhiep_suong', 'Thác Bạt Liệt nhắn: ở Linh Sơn có một thánh ảnh cổ, thứ rèn thân xác tới cùng. Muốn đứng ngang Khương Vô Tướng, thân ngươi phải tới Viên Mãn.']] }
        ],
        outroIf: [{ flag: 'pt4_1_lost', outro: [['narr', 'Nhiếp Sương lê về Tử Tiêu Thị, một tay còn nắm chặt bình máu lấy từ ao. Nàng không nói gì, chỉ đưa bình cho ngươi.']] }]
    },
    {
        id: 'pt4_2', after: 'pt4_1', loc: 'thanh_thi', npc: 'thac_bat_liet', title: 'Thái Cổ Thánh Ảnh', needs: [22, 0], reward: { hours: 70, goldRefs: 50, lb: true },
        companion: { npc: 'thac_bat_liet', path: 'the', bye: 'Ta ở lại canh Linh Sơn. Ngươi đi đi, bọn ta sẽ theo sau.' },
        premise: 'Ở Linh Sơn có Thái Cổ Thánh Ảnh, bóng của Nguyên Thể in lên đá thuở khai thiên. Ai đánh ngang tay với nó thì thể chất lên Viên Mãn. Khương Vô Tướng cũng biết chỗ này.',
        intro: [['narr', 'Thác Bạt Liệt nhắn: "Ta ở Tử Tiêu Thị. Linh Sơn, thánh ảnh. Ngươi đi, ta đi."']],
        beats: [
            { talk: 'thac_bat_liet', loc: 'thanh_thi', why: 'Thác Bạt Liệt đợi ở Tử Tiêu Thị', sum: 'Thác Bạt Liệt dẫn đường tới Linh Sơn.', say: [['thac_bat_liet', 'Liệt Diễm của ta tới Đại Thành rồi, mà vẫn không đỡ nổi một đòn của thánh ảnh. Ngươi thử đi.']], sayIf: [{ flag: 'pt1_1_claim', say: [['thac_bat_liet', 'Hồi ở Xích Diệm ngươi nói thật, ta giận cả năm. Giờ nghĩ lại, nếu ngươi nhường, ta đã không bao giờ tự luyện tới đây.'], ['thac_bat_liet', 'Thánh ảnh ở Linh Sơn. Ngươi thử đi.']] }] },
            { goto: 'linh_son', join: true, why: 'Thánh ảnh ở Linh Sơn', lead: 'Qua Bích Du Cung là tới Linh Sơn. Ta đi trước.', here: 'Nhìn vách đá kia. Cái bóng trên đó vừa cử động.', sum: 'Hai người tới Linh Sơn.' },
            { fight: { hunt: { loc: 'linh_son', name: 'La Hán Sa Đọa', n: 3 } }, why: 'La Hán sa đọa bị Minh mua chuộc canh núi', lead: 'Đầu trọc mà mặc áo máu. Người của Minh!', sum: 'Dẹp đám La Hán sa đọa.' },
            { fight: { boss: 'pt_thanh_anh' }, act: 'trial3', cmp: 'wait', why: 'Đánh ngang tay với bóng của Nguyên Thể', lead: 'Ta đứng ngoài. Đây là trận của ngươi.', sum: 'Thái Cổ Thánh Ảnh cúi đầu, tan vào vách đá.', say: [['thac_bat_liet', 'Ngươi... đỡ được nó!']], sayIf: [{ flag: 'phys:awake', say: [['narr', 'Thánh ảnh tan vào thân ngươi như về nhà. {the} chạm tới đỉnh.'], ['thac_bat_liet', 'Ngươi đỡ được nó... Viên Mãn rồi sao?']] }, { flag: 'phys:pham', say: [['narr', 'Thánh ảnh dừng tay, nhìn ngươi rất lâu, như nhìn một tảng đất sét chưa nặn.'], ['thac_bat_liet', 'Nó không đánh nữa... Nó cúi đầu với ngươi?']] }] },
            { fight: { boss: 'pt_vo_tuong_1' }, cmp: 'guard', why: 'Khương Vô Tướng tự tới Linh Sơn', lead: 'Hắn tới rồi! Ta giữ lưng cho ngươi!', sum: 'Khương Vô Tướng đánh ngươi ngã, rồi bỏ đi.', say: [['khuong_vo_tuong', 'Ngươi phá lò của ta, cạn ao của ta, giờ lấy cả thánh ảnh của ta.'], ['khuong_vo_tuong', 'Ta sinh ra là Phàm thể. Đi khắp Tam Giới, ghép vạn thể chất lên người, mà vẫn thiếu. Nguyên Thể không chịu nhận ta.'], ['khuong_vo_tuong', 'Ở Hỗn Độn Hải Tâm có mảnh cuối: lõi của Nguyên Thể. Ta sẽ tới đó trước. Ngươi muốn cản thì tới Hỗn Độn mà tìm.']], sayIf: [{ flag: 'phys:pham', say: [['khuong_vo_tuong', 'Thánh ảnh cúi đầu với ngươi... với một Phàm thể? Không thể nào.'], ['khuong_vo_tuong', 'Ta ghép vạn thể chất mà nó không thèm nhìn. Còn ngươi trống trơn mà nó cúi đầu...'], ['khuong_vo_tuong', 'Ở Hỗn Độn Hải Tâm có lõi của Nguyên Thể. Ta sẽ lấy nó trước. Tới Hỗn Độn mà tìm ta.']] }] },
            { arrive: 'thanh_thi', why: 'Lui về Tử Tiêu Thị', lead: 'Đi thôi. Hắn mạnh quá... nhưng ngươi còn đứng được.', sum: 'Lui về Tử Tiêu Thị.', say: [['thac_bat_liet', 'Hỗn Độn... cõi đó còn trên cả Thiên Giới. Ngươi lên tới đó thì nhớ gọi bọn ta. Thác Bạt gia không để bạn đi một mình.']] }
        ],
        outroIf: [{ flag: 'pt4_2_lost', outro: [['narr', 'Thác Bạt Liệt được tăng nhân Linh Sơn khiêng xuống núi. Ngọn lửa trên tóc hắn tắt hẳn, ba năm sau mới cháy lại.']] }]
    },

    /* ================= HỒI V — HỖN ĐỘN (ẩn) ================= */
    {
        id: 'pt5_1', after: 'pt4_2', hidden: true, loc: 'dao_gia_am', npc: 'dao_gia_vo_danh', title: 'Ba Tiếng Vang Nguyên Thể', needs: [29, 0], reward: { hours: 120, goldRefs: 60, treasure: true },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Ta đợi ở bờ Hỗn Độn. Lần cuối này, ta đi cùng tới cùng.' },
        premise: 'Đạo Giả Vô Danh canh am bên bờ Hỗn Độn. Ông biết cách "hoàn" Nguyên Thể mà không cần cướp của ai: nghe đủ ba tiếng vang của nó.',
        intro: [['dao_gia_vo_danh', 'Ngươi đi theo lời đồn tới đây. Lời đồn đó do ta thả ra.'], ['dao_gia_vo_danh', 'Khương Vô Tướng đã qua am ta ba ngày trước. Hắn muốn lấy lõi Nguyên Thể bằng vũ lực. Còn ngươi... ta muốn xem ngươi có cách khác không.']],
        beats: [
            { talk: 'dao_gia_vo_danh', loc: 'dao_gia_am', why: 'Đạo Giả Vô Danh canh am bên bờ Hỗn Độn', sum: 'Đạo Giả kể cách hoàn Nguyên Thể.', say: [['dao_gia_vo_danh', 'Nguyên Thể không ráp lại được. Mảnh vỡ ghép vào nhau chỉ thành Khương Vô Tướng: một đống xác vá víu.'], ['dao_gia_vo_danh', 'Nhưng Nguyên Thể để lại ba tiếng vang: ở Thái Sơ Thủy, nơi nó sinh ra; ở Ma Thần Mộ, nơi nó ngã; ở Vô Chung Lâu, nơi nó nhớ. Nghe đủ ba tiếng vang, thân ngươi sẽ biết Hỗn Độn là gì.']], sayIf: [{ flag: 'phys:pham', say: [['dao_gia_vo_danh', 'Phàm thể. Đất sét chưa nặn. Ngươi chính là thứ Khương Vô Tướng ghét nhất: hắn cũng từng như ngươi, nhưng hắn chọn đi cướp.'], ['dao_gia_vo_danh', 'Nguyên Thể để lại ba tiếng vang: ở Thái Sơ Thủy, ở Ma Thần Mộ, ở Vô Chung Lâu. Nghe đủ ba, thân ngươi sẽ biết Hỗn Độn là gì.']] }, { flag: 'phys:awake', say: [['dao_gia_vo_danh', '{theRecog} Một mảnh vỡ tự tìm về. Muốn hoàn Nguyên Thể, ngươi phải chịu buông nó ra khi tới lúc.'], ['dao_gia_vo_danh', 'Ba tiếng vang: ở Thái Sơ Thủy, ở Ma Thần Mộ, ở Vô Chung Lâu. Nghe đủ ba, thân ngươi sẽ biết Hỗn Độn là gì.']] }] },
            { talk: 'nhiep_suong', loc: 'bo_hondon', why: 'Nhiếp Sương lên tới bờ Hỗn Độn tìm ngươi', sum: 'Nhiếp Sương tới bờ Hỗn Độn.', say: [['nhiep_suong', 'Ta lên được tới đây rồi. Thác Bạt Liệt còn kẹt ở Thiên Giới. Diệu bảo: "Đi cùng tới cùng."']] },
            { fight: { survive: { loc: 'thai_so_thuy', seconds: 70, label: 'Nghe tiếng vang thứ nhất: nơi Nguyên Thể sinh ra', foes: [PT_FOE('Nguyên Thể Tàn Vang'), PT_FOE('Hỗn Độn Thể Thú')] } }, join: true, why: 'Tiếng vang đầu ở Thái Sơ Thủy', lead: 'Nước này... đang nhớ lại thứ gì đó.', sum: 'Nghe được tiếng vang thứ nhất: một tiếng khóc chào đời.' },
            { fight: { survive: { loc: 'ma_than_mo', seconds: 60, label: 'Nghe tiếng vang thứ hai giữa đám hài cốt Ma Thần thức giấc', foes: [{ name: 'Ma Thần Tàn Hài', kind: 'demon' }, PT_FOE('Hỗn Độn Thể Thú')] } }, why: 'Tiếng vang thứ hai ở Ma Thần Mộ', lead: 'Xương Ma Thần còn biết cử động... cẩn thận!', sum: 'Nghe được tiếng vang thứ hai: tiếng một thân xác vỡ ra.' },
            { fight: { explore: { loc: 'vo_chung_lau', n: 3, label: 'Tìm tiếng vang thứ ba trong Vô Chung Lâu', lore: ['Tầng một: tranh vẽ một người khổng lồ đứng giữa hư không, không mặt.', 'Tầng hai: tranh vẽ người khổng lồ vỡ thành vạn mảnh, mảnh lớn thành Thánh, mảnh nhỏ thành người.', 'Tầng ba: tranh vẽ một người bình thường ôm lấy một mảnh vỡ, rồi buông tay.'] } }, why: 'Tiếng vang thứ ba ở Vô Chung Lâu', lead: 'Lầu này không có tầng cuối. Đi theo tranh.', sum: 'Nghe được tiếng vang thứ ba: tiếng buông tay.' },
            { arrive: 'dao_gia_am', why: 'Báo lại với Đạo Giả', lead: 'Về am. Ta muốn hỏi ông ấy bức tranh cuối nghĩa là gì.', sum: 'Về am Đạo Giả.', say: [['dao_gia_vo_danh', 'Ngươi nghe đủ rồi. Sinh ra, vỡ ra, buông ra. Nguyên Thể không phải thứ để lấy, mà là thứ để trả.'], ['dao_gia_vo_danh', 'Khương Vô Tướng đang ở Hỗn Độn Hải Tâm, ôm lấy lõi. Hắn không buông được. Đi đi.']] }
        ],
        outroIf: [{ flag: 'pt5_1_lost', outro: [['narr', 'Nhiếp Sương được Đạo Giả nhặt về từ Thái Sơ Thủy, toàn thân đóng băng. Nàng vẫn nắm kiếm, chỉ về phía Hải Tâm.']] }]
    },
    {
        id: 'pt5_2', after: 'pt5_1', loc: 'dao_gia_am', npc: 'dao_gia_vo_danh', title: 'Vô Tướng', needs: [29, 1], reward: { hours: 180, goldRefs: 90, lb: true },
        companion: { npc: 'nhiep_suong', path: 'kiem', bye: 'Xong rồi. Ta về hạ giới, kể cho Diệu nghe. Ngươi... đi đâu thì nhớ về.' },
        premise: 'Khương Vô Tướng ôm lõi Nguyên Thể ở Hỗn Độn Hải Tâm, định nuốt nó. Trận cuối của tuyến Thể Chất.',
        intro: [['narr', 'Lời Đạo Giả còn vang: Khương Vô Tướng đang ở Hỗn Độn Hải Tâm. Nhiếp Sương đợi ngươi ở am.']],
        beats: [
            { talk: 'nhiep_suong', loc: 'dao_gia_am', why: 'Nhiếp Sương đợi ở am Đạo Giả', sum: 'Nhiếp Sương sẵn sàng đi trận cuối.', say: [['nhiep_suong', 'Từ Cổ Lạc Trấn tới đây, ngươi đi xa thật. Thiết Lão mà biết chắc cười cả tháng.']], sayIf: [{ flag: 'pt3_3_ally', say: [['nhiep_suong', 'Dạ Minh gửi lời: "Ta giữ bờ Hỗn Độn. Không con ma nào lọt qua sau lưng các ngươi."'], ['nhiep_suong', 'Từ Cổ Lạc Trấn tới đây, ngươi đi xa thật.']] }] },
            { goto: 'hai_tam', join: true, why: 'Khương Vô Tướng ở Hỗn Độn Hải Tâm', lead: 'Tới Hải Tâm. Bám theo hàn khí của ta, đừng lạc.', here: 'Hắn ở kia... lõi trong tay hắn đang đập như tim.', sum: 'Hai người tới Hỗn Độn Hải Tâm.' },
            { fight: { defend: { loc: 'hai_tam', waves: 6, label: 'Chặn sóng Nguyên Thể Tàn Vang trào ra từ lõi', structure: 'pillar', foes: [PT_FOE('Nguyên Thể Tàn Vang'), PT_FOE('Ghép Thể Khôi')], start: [['khuong_vo_tuong', 'Tới rồi à. Xem đi: mảnh vỡ nhận ra nhau, mà không nhận ta.']] } }, cmp: 'guard', why: 'Lõi Nguyên Thể chống lại kẻ cướp nó, sóng tàn vang trào ra', sum: 'Chặn được sóng tàn vang.' },
            { fight: { boss: 'pt_vo_tuong' }, why: 'Trận cuối với Khương Vô Tướng', lead: 'Lần này hắn không bỏ đi được nữa. Đi!', sum: 'Khương Vô Tướng ngã. Vạn thể chất trên người hắn bong ra từng mảnh.', say: [['khuong_vo_tuong', 'Vạn thể chất... mà vẫn thua một kẻ...'], ['khuong_vo_tuong', 'Ta chỉ muốn... một lần... được là cái gì đó.'], ['narr', 'Lõi Nguyên Thể rơi khỏi tay hắn, lơ lửng trước mặt ngươi, đập chậm và đều như hơi thở.']] },
            {
                choice: {
                    prompt: 'Lõi Nguyên Thể lơ lửng trước mặt. Nó nhận ngươi. Nhiếp Sương khẽ nói: "Ngươi lấy nó thì thành Hỗn Độn. Ngươi buông nó thì mọi thể chất từng bị cướp, ở khắp muôn cõi, sẽ về với chủ của nó."',
                    options: [
                        { text: 'Hoàn Nguyên: nhận Hỗn Độn chi thể', flag: 'pt5_2_chaos', act: 'chaos', say: [['narr', 'Ngươi đặt tay lên lõi. Không có tiếng sấm, không có ánh sáng. Chỉ có một cảm giác rất cũ, như về nhà sau trăm vạn năm.'], ['nhiep_suong', 'Ngươi... không còn giống ai nữa. Nhưng vẫn là ngươi.']] },
                        { text: 'Buông tay: trả mọi mảnh vỡ về chủ', flag: 'pt5_2_release', act: 'release', say: [['narr', 'Ngươi buông tay. Lõi vỡ thành vạn tia sáng, bay về muôn cõi: một tia về Vân Long, một tia về hạ giới, một tia về Vong Xuyên.'], ['nhiep_suong', 'Bức tranh tầng ba... là ngươi.']] }
                    ]
                },
                loc: 'hai_tam', short: 'nhận hay buông lõi Nguyên Thể', why: 'Lõi Nguyên Thể nhận ngươi làm chủ', sum: 'Lõi Nguyên Thể chờ ngươi quyết định.'
            },
            { arrive: 'dao_gia_am', why: 'Về am Đạo Giả kết thúc', lead: 'Về thôi. Lần này thật sự xong rồi.', sum: 'Tuyến Nguyên Thể khép lại.', say: [['dao_gia_vo_danh', 'Ngươi đã chọn. Lão không phán đúng sai.']], sayIf: [{ flag: 'pt5_2_chaos', say: [['dao_gia_vo_danh', 'Hỗn Độn chi thể. Trăm vạn năm mới có lại. Nhớ: ngươi không cướp nó, nó chọn ngươi. Đừng để mình thành Khương Vô Tướng thứ hai.'], ['narr', 'Xa dưới hạ giới, ở chợ Vân Long, Đá Thử Thể của Thiết Lão vỡ làm đôi. Lão nhặt nửa mảnh lên, cười khà khà.']] }, { flag: 'pt5_2_release', say: [['dao_gia_vo_danh', 'Buông tay. Thứ khó nhất trên đời. Nguyên Thể sẽ nhớ ngươi.'], ['narr', 'Xa dưới hạ giới, ở chợ Vân Long, Tiểu Linh chợt ngẩng đầu: cỏ cây khắp thành đang hát. Thiết Lão đặt búa xuống, nhìn lên trời rất lâu.']] }] }
        ],
        outroIf: [{ flag: 'pt5_2_lost', outro: [['narr', 'Nhiếp Sương được Đạo Giả vớt ra khỏi Hải Tâm. Nàng bảo: "Đừng hỏi ta trận đó thế nào. Hỏi ngươi ấy."']] }]
    }
];

/* Đăng ký: thêm vào SIDE_QUESTS, đặt người giao việc, biên dịch nhịp (questchain đã nạp trước) */
PHYS_ARC_QUESTS.forEach(def => {
    def.physArc = true;
    def.crossWorld = true; /* người cảnh giới cao vẫn xuống lại được để bắt đầu tuyến */
    def.loreFree = true;
    const old = SIDE_QUESTS.findIndex(q => q.id === def.id);
    if (old >= 0) SIDE_QUESTS.splice(old, 1, def);
    else SIDE_QUESTS.push(def);
    QUEST_INDEX[def.id] = def;
    if (typeof registerArcNpc === 'function') registerArcNpc(def.npc, def.loc);
    else if (LOCATION_NPCS[def.loc] && !LOCATION_NPCS[def.loc].includes(def.npc)) LOCATION_NPCS[def.loc].unshift(def.npc);
    if (typeof compileBeatQuest === 'function') compileBeatQuest(def);
});
