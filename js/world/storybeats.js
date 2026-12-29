/* ===========================================================
   NHIỆM VỤ THEO NHỊP CÓ NGƯỜI ĐI CÙNG — 5 truyện thí điểm (định dạng ở questchain.js).
   Mỗi truyện: ai nhờ, vì sao, đi đâu; gặp chuyện trên đường; một lựa chọn; kết có hậu quả.
=========================================================== */
Object.assign(NPCS, {
    tieu_nguu: { name: 'Tiểu Ngưu', title: 'Cháu Thủy Bà', look: NPC_LOOK('m', 4, '#2a2a2a', '#8c6a3a', { eyes: '#3a2a1a' }) },
    duong_tieu_hoa: { name: 'Đường Tiểu Hỏa', title: 'Thợ đốt lò Đan Các Vân Long', look: NPC_LOOK('m', 6, '#5a2a1a', '#a8522a', { weapon: 'orb', weaponColor: '#ff9a4c' }) },
    lam_tieu_vu: { name: 'Lâm Tiểu Vũ', title: 'Ngoại môn đệ tử Thanh Vân', look: NPC_LOOK('f', 2, '#1b1b22', '#3e5a52', { weapon: 'sword', weaponColor: '#9fd3ff', eyes: '#2a5fa8' }) }
});

Object.assign(NPC_VOICES, {
    tieu_nguu: {
        up: ['Ca ca lợi hại thật! Lớn lên ta cũng muốn bay được như ca ca.'],
        even: ['Ta với ca ca ngang nhau á? Không tin. Bà bảo ta chỉ giỏi trèo cây.'],
        down: ['Ca ca bây giờ cao lắm rồi... còn nhớ đường về làng không?'],
        area: 'Suối này mùa hè có cá to bằng bắp tay. Bà không cho ta xuống sâu, nhưng ta biết chỗ.'
    },
    duong_tieu_hoa: {
        up: ['Lửa của ngươi còn non. Đừng chê đan rẻ, đan rẻ cũng cứu mạng.'],
        even: ['Ngang tay rồi. Lần sau ta đốt lò, ngươi đứng canh lửa nhé.'],
        down: ['{me} rồi à? Đan Các giờ phải pha đan cho ngươi bằng lửa tốt nhất.'],
        area: 'Vân Long ồn ào, nhưng lò Đan Các thì yên. Lửa chỉ nghe lời người kiên nhẫn.'
    },
    lam_tieu_vu: {
        up: ['Sư huynh đừng cười, kiếm của ta còn run tay lắm.'],
        even: ['Ta đuổi kịp sư huynh rồi! Mẹ mà biết chắc vui lắm.'],
        down: ['Sư huynh đã tới {me}... ta chỉ mong được đứng sau lưng sư huynh thêm vài năm.'],
        area: 'Thanh Vân sáng nào cũng có sương. Hồi mới lên núi, ta tưởng mình đang đứng trên mây.'
    }
});

const BEAT_QUESTS = {
    /* ----- Chính tuyến: Tô Thanh Dao dẫn đi dẹp Thanh Lân Yêu Vương ----- */
    m03: {
        companion: { npc: 'to_dao', bye: 'Ta về báo trưởng lão. Đệ lên đài đi, đừng để Lăng Phong cười.' },
        premise: 'Thanh Lân Yêu Vương ở Vạn Mộc Lâm cắn bị thương ba sư đệ đi hái thuốc. Tô Thanh Dao nhận lệnh dẹp nó.',
        intro: [['to_dao', 'Sư đệ, ba sư đệ đi hái thuốc ở Vạn Mộc Lâm bị Thanh Lân Yêu Vương cắn, một người còn chưa về.'], ['to_dao', 'Trưởng lão giao ta đi dẹp. Ta muốn đệ đi cùng. Lại quảng trường gặp ta.']],
        beats: [
            { talk: 'to_dao', loc: 'thanh_van', why: 'Sư tỷ đợi ở quảng trường Thanh Vân', sum: 'Tô Thanh Dao rủ ngươi đi dẹp Thanh Lân Yêu Vương.', say: [['to_dao', 'Rừng ở phía bắc sơn môn. Đi sát sau ta, đừng tách ra.']] },
            { goto: 'vu_moc_lam', join: true, why: 'Yêu Vương làm tổ trong Vạn Mộc Lâm', lead: 'Vạn Mộc Lâm ở phía bắc. Đi thôi.', here: 'Dấu vảy xanh trên vỏ cây... chúng ở gần đây.', sum: 'Hai người vào Vạn Mộc Lâm, thấy dấu vảy rắn trên vỏ cây.', say: [['to_dao', 'Bọn Thanh Lân Mãng gác quanh tổ. Dọn chúng trước, Yêu Vương sẽ tự lộ mặt.']] },
            { fight: { hunt: { loc: 'vu_moc_lam', name: 'Thanh Lân Mãng', n: 3 } }, why: 'Dọn đám rắn gác tổ', lead: 'Rắn gác tổ. Ta chặn bên trái!', sum: 'Hạ ba con Thanh Lân Mãng gác rừng.', say: [['narr', 'Sau bụi dương xỉ có tiếng rên. Một sư đệ nằm đó, bắp chân sưng tím vết răng.']] },
            {
                choice: {
                    prompt: 'Sư đệ bị rắn cắn, môi đã tím. Tô Thanh Dao nhìn ngươi: "Đưa đệ ấy ra bìa rừng thì lỡ dấu Yêu Vương. Đuổi ngay thì đệ ấy chưa chắc qua nổi đêm nay."',
                    options: [
                        { text: 'Đưa sư đệ ra bìa rừng trước', flag: 'm03_saved', rep: { thanh_van: 3 }, say: [['to_dao', 'Ta cõng, đệ mở đường. Yêu Vương chạy không thoát khỏi khu rừng này đâu.']] },
                        { text: 'Đuổi theo Yêu Vương ngay', flag: 'm03_chase', say: [['to_dao', 'Được. Ta dán một lá phù giữ mạch cho đệ ấy. Cầu trời phù cháy đủ lâu.']] }
                    ]
                },
                loc: 'vu_moc_lam', short: 'cứu sư đệ hay đuổi Yêu Vương', why: 'Một sư đệ bị cắn nằm giữa đường', sum: 'Gặp một sư đệ trúng độc giữa rừng.'
            },
            { fight: { boss: 'thanh_lan' }, why: 'Yêu Vương đã lộ mặt', lead: 'Nó tới rồi! Nhắm vào mắt!', sum: 'Thanh Lân Yêu Vương ngã xuống.', say: [['to_dao', 'Xong rồi. Giờ về sơn môn báo tin.']], sayIf: [{ flag: 'm03_saved', say: [['to_dao', 'Nó đánh hơi thấy chúng ta trước nên mới mò ra. Cũng tốt, đỡ phải tìm. Sư đệ kia còn sống, vậy là đáng.']] }, { flag: 'm03_chase', say: [['to_dao', 'Nhanh gọn. Giờ chạy về xem lá phù còn cháy không.']] }] },
            { goto: 'thanh_van', why: 'Về báo tin cho sơn môn', lead: 'Về thôi. Ta muốn xem sư đệ kia ra sao.', sum: 'Hai người trở về Thanh Vân.', say: [['lang_phong', 'Nghe nói các ngươi giết được một con rắn to? Công đầu thuộc về ta, hiểu chưa? Muốn vào nội môn thì lên đài.']], sayIf: [{ flag: 'm03_chase', say: [['narr', 'Sư đệ được người tìm thấy lúc rạng sáng, lá phù đã cháy hết. Đệ ấy sống, nhưng mất một bên chân.'], ['lang_phong', 'Giết rắn mà để đồng môn tàn phế. Công đầu thuộc về ta mới phải. Muốn vào nội môn thì lên đài.']] }] },
            { fight: { boss: 'lang_phong_1' }, cmp: 'leave', why: 'Lăng Phong thách đấu trên đài', sum: 'Ngươi đấu với Lăng Phong trên đài.', say: [['chuong_mon', 'Thắng thua không quan trọng. Kết Đan đi, ta muốn thấy Kim Đan của ngươi.']] }
        ],
        outroIf: [{ flag: 'm03_lost', outro: [['narr', 'Tô Thanh Dao lết về sơn môn sau ngươi một ngày, áo rách, tay còn nắm kiếm. Nàng không trách nửa lời. Mấy hôm sau mới lại mở miệng: "Lần sau, quay đầu nhìn một cái."']] }]
    },

    /* ----- Chính tuyến: Đường Tiểu Hỏa dẫn đường lên khe địa hỏa ----- */
    m05: {
        companion: { npc: 'duong_tieu_hoa', path: 'dan', bye: 'Đan Các nợ ngươi một lò lửa. Cần đan thì cứ tới tìm ta.' },
        premise: 'Muốn hóa Nguyên Anh cần địa hỏa của Xích Diệm Sơn. Chỉ thợ đốt lò của Đan Các Vân Long thuộc đường tới khe lửa.',
        intro: [['to_dao', 'Muốn hóa Nguyên Anh thành thần cần địa hỏa của Xích Diệm Sơn. Đừng tự mò lên núi lửa.'], ['to_dao', 'Tới Vân Long Thành, tìm Đường Tiểu Hỏa ở Đan Các. Hắn thuộc từng khe lửa trên núi.']],
        beats: [
            { goto: 'van_long', why: 'Tìm người dẫn đường ở Vân Long Thành', sum: 'Ngươi xuống Vân Long Thành tìm người dẫn đường.' },
            { talk: 'duong_tieu_hoa', loc: 'van_long', why: 'Đường Tiểu Hỏa thuộc đường lên khe lửa', sum: 'Đường Tiểu Hỏa nhận dẫn đường, đổi lấy một mẻ địa hỏa cho lò Đan Các.', say: [['duong_tieu_hoa', 'Lên khe lửa? Được. Ba tháng nay Hỏa Ma chiếm khe chính, lò Đan Các nguội như tro.'], ['duong_tieu_hoa', 'Ngươi dẹp chúng, ta lấy một mẻ lửa về cho lò. Đi thôi, đường ta thuộc.']] },
            { goto: 'xich_diem', join: true, why: 'Khe địa hỏa ở Xích Diệm Sơn, phía bắc thành', lead: 'Theo ta ra cổng bắc, qua sườn núi đỏ.', here: 'Đi theo vệt đá đỏ. Chỗ nào bốc khói thì đừng giẫm.', sum: 'Hai người lên tới Xích Diệm Sơn.', say: [['duong_tieu_hoa', 'Hỏa Ma canh khe lửa. Chúng lười, nhưng đông. Dọn bớt rồi hẵng xuống khe.']] },
            { fight: { hunt: { loc: 'xich_diem', name: 'Hỏa Ma', n: 4 } }, why: 'Hỏa Ma chiếm khe lửa', lead: 'Đây rồi! Đừng để chúng ôm lấy người!', sum: 'Dọn sạch Hỏa Ma quanh khe.', say: [['duong_tieu_hoa', 'Nghe không? Tiếng thở dưới khe... không phải tiếng núi. Thứ to nhất đang ở dưới đó.']] },
            { fight: { boss: 'hoa_ma_vuong' }, cmp: 'guard', why: 'Kẻ chiếm khe lửa đang ở dưới', lead: 'Ta giữ miệng khe, ngươi xuống đi!', sum: 'Địa Hỏa Ma Vương bị hạ, khe lửa sáng trở lại.', say: [['mac', 'Lão quét lá đi ngang thôi. Ngọn lửa này khá đấy, cầm lấy mà luyện đồ.'], ['duong_tieu_hoa', 'Lão già đó... vừa đi trên dung nham mà dép không cháy?']] },
            { arrive: 'van_long', why: 'Đưa Đường Tiểu Hỏa mang lửa về Đan Các', lead: 'Mẻ lửa này phải về lò trước khi nguội. Về Vân Long thôi!', sum: 'Lửa đã về tới lò Đan Các.', say: [['duong_tieu_hoa', 'Lò cháy lại rồi! Cả Đan Các nợ ngươi. Kẻ nào bán đan đắt cho ngươi, cứ báo tên ta.'], ['duong_tieu_hoa', 'À, có người ký sổ mua sạch lưu huỳnh quanh núi ba tháng nay. Chữ đẹp lắm, kiểu chữ Thanh Vân. Ngươi quen không?'], ['me', 'Có lẽ quen.'], ['duong_tieu_hoa', 'Nhìn mặt là biết quen rồi. Thôi, ta không hỏi nữa. Lửa vừa về, đừng để tay ngươi nguội.']] }
        ],
        outroIf: [{ flag: 'm05_lost', outro: [['narr', 'Người ta khiêng Đường Tiểu Hỏa từ chân núi lửa về, tay vẫn ôm bình lửa đã nguội. Từ đó Đan Các bán đan cho ngươi không bớt một đồng.']] }]
    },

    /* ----- Chính tuyến: cùng Tô Thanh Dao lần ra kẻ bắt đệ tử ----- */
    m04: {
        companion: { npc: 'to_dao', bye: 'Ta đi canh cửa hầm đan. Hắn mà chạy thì phải qua kiếm ta trước.' },
        premise: 'Mười hai đệ tử Thanh Vân mất tích trong ba năm. Tô Thanh Dao muốn cùng ngươi tra cho ra.',
        intro: [['to_dao', 'Ta đã xin được chìa khóa phòng sổ. Đệ đi với ta, đọc cho kỹ từng trang.']],
        beats: [
            { fight: { gather: { loc: 'thanh_van', hours: 2, label: 'Tra sổ đệ tử mất tích' } }, join: true, cmp: 'guard', why: 'Sổ đệ tử nằm trong phòng sổ Thanh Vân', lead: 'Ta canh cửa. Đệ đọc đi, nhanh lên.', sum: 'Sổ ghi mười hai đệ tử mất tích, ai cũng từng được Hắc Bào Trưởng Lão gọi lên.', say: [['to_dao', 'Mười hai đệ tử mất tích trong ba năm, đều bị gọi lên Hắc Bào Trưởng Lão.'], ['to_dao', 'Đêm họ mất cũng là đêm bọn cướp Hắc Phong xuống núi. Không thể trùng hợp mãi như vậy.']] },
            { goto: 'hac_phong', why: 'Bọn cướp Hắc Phong có thể biết người mất đi đâu', lead: 'Hắc Phong Trại ở phía bắc làng Thanh Thủy. Bắt sống một tên, ta có chuyện muốn hỏi.', here: 'Trại đổ nát mà vẫn có lửa. Còn người ở đây.', sum: 'Hai người lên Hắc Phong Trại tìm manh mối.' },
            { fight: { hunt: { loc: 'hac_phong', name: 'Thổ Phỉ', n: 3 } }, why: 'Bắt bọn thổ phỉ còn bám trại', lead: 'Đừng giết hết! Chừa một tên biết nói.', sum: 'Trên người thổ phỉ có viên đan đỏ của hầm đan Thanh Vân.', say: [['narr', 'Tên thổ phỉ cuối cùng run rẩy móc trong ngực ra một viên đan đỏ, viên đan chỉ hầm đan Thanh Vân mới luyện.'], ['to_dao', 'Đan của trưởng lão trong tay thổ phỉ. Hắc Bào trả công cho chúng bằng chính thuốc dụ đệ tử.']] },
            { arrive: 'thanh_van', why: 'Về đối chất với Hắc Bào Trưởng Lão', lead: 'Về núi. Lần này có tang vật rồi.', sum: 'Mang viên đan đỏ về núi.', say: [['to_dao', 'Hắn đang ở hầm đan. Đệ vào, ta chặn cửa sau.']] },
            { fight: { boss: 'phan_do' }, cmp: 'leave', why: 'Hắc Bào Trưởng Lão bị lộ', sum: 'Hắc Bào Trưởng Lão ngã xuống.', say: [['phan_do_say', 'Ngu xuẩn... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...'], ['chuong_mon', 'Từ hôm nay ngươi là chân truyền. Đừng hỏi ta vì sao sổ sách tông môn thiếu trang.']] }
        ],
        outroIf: [{ flag: 'm04_lost', outro: [['narr', 'Tô Thanh Dao tự lết về từ Hắc Phong Trại, vết thương còn rỉ máu. Nàng không trách, chỉ lặng lẽ khóa cửa phòng sổ lại.']] }]
    },

    /* ----- Chính tuyến: sư tỷ đưa tới Băng Phong Cốc chữa tâm báo thù ----- */
    m07: {
        companion: { npc: 'to_dao', bye: 'Ta giao đệ cho tiên tử. Thanh Vân còn trăm miệng ăn, ta phải về.' },
        premise: 'Từ đêm chưởng môn mất, ngươi chỉ nghĩ tới Lăng Phong. Tô Thanh Dao đưa ngươi tới Băng Phong Cốc tìm Hàn Băng Tiên Tử.',
        beats: [
            { goto: 'bang_phong', join: true, why: 'Hàn Băng Tiên Tử ở Băng Phong Cốc từng chữa bệnh tâm này', lead: 'Qua Vân Long rồi đi tiếp về phía đông, tới chỗ tuyết không tan.', here: 'Lạnh thật. Đệ thấy không, ở đây lửa giận cũng khó cháy.', sum: 'Sư tỷ đưa ngươi tới Băng Phong Cốc.', say: [['han_bang', 'Ngươi mang tâm báo thù, thân thể sẽ nứt trước khi hợp đạo. Giết con rồng ngoài kia, rồi ngồi yên trong băng bảy ngày.']] },
            { fight: { boss: 'tuyet_long' }, cmp: 'leave', why: 'Tiên tử muốn ngươi hạ Tuyết Long trước khi tĩnh tọa', sum: 'Hạ Vạn Niên Tuyết Long.' },
            { fight: { gather: { loc: 'bang_phong', hours: 6, label: 'Tĩnh tọa trong băng' } }, why: 'Bảy ngày trong băng để tâm nguội lại', sum: 'Tĩnh tọa bảy ngày trong băng.', say: [['han_bang', 'Hồn còn nóng, nhưng đủ dùng. Nhớ rằng: người ở trên kia cũng từng tĩnh tọa như thế này.']] }
        ]
    },

    /* ----- Chính tuyến: sư tỷ không chịu để ngươi xuống vực một mình ----- */
    m08: {
        companion: { npc: 'to_dao', bye: '' },
        premise: 'Mọi bí mật chưởng môn giấu đều dẫn về Vô Tận Ma Uyên. Ngươi muốn đi một mình, Tô Thanh Dao không chịu.',
        intro: [['to_dao', 'Lần trước đệ đi một mình, về tới nơi thì sư phụ đã nằm đó. Lần này ta đi. Đừng cãi.']],
        beats: [
            { goto: 'ma_uyen', join: true, why: 'Cửa vực ở sau Xích Diệm Sơn, phía bắc Phàm Giới', lead: 'Qua Xích Diệm Sơn rồi đi tiếp về phía đông. Gió nóng là tới cửa vực.', here: 'Ma khí dày quá... đệ thở chậm thôi.', sum: 'Hai người xuống tới cửa Vô Tận Ma Uyên.', say: [['ma_quan', 'Kẻ phi thăng sợ ta? Nực cười. Ta mới là kẻ duy nhất KHÔNG muốn lên trên đó.']] },
            { fight: { hunt: { loc: 'ma_uyen', name: 'Vực Ma', n: 5 } }, why: 'Vực Ma chặn đường xuống đáy vực', lead: 'Bọn Vực Ma tới! Lưng ta để đệ, lưng đệ để ta.', sum: 'Mở đường qua đám Vực Ma.' },
            { fight: { boss: 'ma_quan' }, cmp: 'guard', why: 'Cửu U Ma Quân đợi dưới đáy vực', lead: 'Ta giữ đường lui. Đệ xuống đi, ta ở ngay trên này.', sum: 'Cửu U Ma Quân ngã xuống.', say: [['ma_quan', 'Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta...'], ['to_dao', 'Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?']] },
            { arrive: 'thanh_van', why: 'Về Thanh Vân báo tin', lead: 'Đi thôi, đường lên dài lắm.', here: 'Về tới rồi. Lần đầu tiên từ khi sư phụ mất, ta muốn ngủ một giấc.', sum: 'Hai người trở về Thanh Vân.', say: [['to_dao', 'Ta báo với đệ tử là Ma Quân chết rồi. Chúng reo lên, rồi có đứa hỏi: vậy linh khí dưới vực giờ về đâu?'], ['me', 'Tỷ trả lời sao?'], ['to_dao', 'Ta bảo nó đi lợp mái. Còn đệ, nói thật đi. Tấm bia dưới đó, đệ đọc được bao nhiêu tên?'], ['me', 'Đủ để biết không tên nào là không bị gạch.']] }
        ],
        outroIf: [{ flag: 'm08_lost', outro: [['narr', 'Ba ngày sau, Tô Thanh Dao bò ra khỏi miệng vực, một mình. Từ đó trong Thanh Vân không ai nhắc tới Ma Uyên trước mặt nàng.']] }]
    },

    /* ----- Chính tuyến: sư tỷ tiễn tới chân Phi Thăng Đài ----- */
    m10: {
        companion: { npc: 'to_dao', bye: 'Đi đi. Ta đứng đây cho tới khi cột sáng tắt.' },
        premise: 'Đã đến lúc phi thăng. Tô Thanh Dao ở lại giữ Thanh Vân, nhưng muốn tiễn ngươi tới chân đài.',
        beats: [
            { talk: 'to_dao', loc: 'thanh_van', why: 'Từ biệt sư tỷ ở Thanh Vân', sum: 'Ngươi từ biệt Thanh Vân.', say: [['to_dao', 'Ta ở lại giữ Thanh Vân. Nhưng để ta tiễn đệ tới chân đài. Đi thôi.']] },
            { arrive: 'phi_thang', join: true, why: 'Phi Thăng Đài ở cực đông Phàm Giới, qua Băng Phong Cốc', lead: 'Đi đường Vân Long, qua Băng Phong Cốc. Ta muốn đi chậm một chút.', here: 'Tới rồi... đài cao hơn ta tưởng.', sum: 'Sư tỷ tiễn ngươi tới chân Phi Thăng Đài.', say: [['narr', 'Cột sáng từ Phi Thăng Đài xuyên qua mây. Phàm giới thu nhỏ dần dưới chân ngươi.']] }
        ]
    },

    /* ----- Tông môn: luyện kiếm cùng sư tỷ, và chữ khắc trên mặt dây ----- */
    s_khoi: {
        companion: { npc: 'to_dao', bye: 'Đệ đi đi. Ta ở lại sân này thêm một lúc.' },
        premise: 'Trưởng lão chỉnh khôi lỗi thí luyện mạnh hơn. Tô Thanh Dao muốn tự tay kèm ngươi.',
        loreFree: true,
        intro: [['to_dao', 'Khôi lỗi sân sau vừa được trưởng lão chỉnh mạnh hơn. Đệ đánh một mình sẽ ăn đòn. Ta đánh cùng, đệ nhìn chân ta mà học.']],
        beats: [
            { fight: { hunt: { loc: 'thanh_van', name: 'Khôi Lỗi Thí Luyện', n: 5 } }, join: true, why: 'Sư tỷ kèm ngươi đánh khôi lỗi', lead: 'Lùi nửa bước rồi mới chém. Đúng, như vậy!', sum: 'Ngươi và sư tỷ đập vỡ năm con khôi lỗi.', say: [['me', 'Khôi lỗi này đánh như người thật. Ai đúc ra?'], ['to_dao', 'Thạch Lão, theo thế kiếm của mấy sư huynh đã phi thăng. Con thứ ba là Lý sư huynh, hồi xưa cũng hay chém hụt bên trái như thế.'], ['me', 'Lý sư huynh có gửi thư về không?'], ['to_dao', 'Chưa ai gửi về cả. Trên đó bận, chắc vậy.'], ['to_dao', 'Khá hơn rồi. Khoan đã, ta có thứ này cho đệ.']] },
            {
                choice: {
                    prompt: 'Tô Thanh Dao chìa ra một mặt dây chuyền cũ: "Ta giữ từ hồi Trúc Cơ. Đệ cầm lấy." Mặt sau khắc một chữ Lăng.',
                    options: [
                        { text: 'Nhận lấy, không hỏi', flag: 's_khoi_took', say: [['to_dao', 'Đồ nằm trong rương thì chỉ biết nhớ chủ. Đeo lên người đệ, nó còn có việc để làm.'], ['to_dao', 'Đừng để mất, nó từng đỡ cho ta một kiếm.'], ['me', 'Đệ đeo trong áo.']] },
                        { text: 'Hỏi về chữ Lăng', flag: 's_khoi_ask', say: [['to_dao', 'Lăng Phong tặng ta năm hắn vào nội môn. Hồi đó hắn chưa như bây giờ.'], ['to_dao', 'Cầm đi. Ta không muốn nhìn nó mỗi sáng nữa.'], ['me', 'Vậy đệ giữ. Khi nào tỷ muốn nhìn thì cứ nói.']] }
                    ]
                },
                loc: 'thanh_van', short: 'nhận mặt dây của sư tỷ', why: 'Sư tỷ có thứ muốn trao', sum: 'Sư tỷ trao ngươi mặt dây khắc chữ Lăng.'
            }
        ]
    }
};

/* ----- Hai truyện mới ----- */
const BEAT_NEW_QUESTS = [
    /* Làng: Tiểu Ngưu dẫn đường đi hái thuốc qua trại thổ phỉ cũ */
    {
        id: 's_thuoc', loc: 'thanh_thuy', npc: 'thuy_ba', title: 'Thảo Dược Cho Làng', needs: [1, 0], reward: { hours: 4, goldRefs: 8 },
        companion: { npc: 'tieu_nguu', bye: 'Ca ca lần sau về, ta chỉ chỗ bắt cá to nhất suối!' },
        loreFree: true,
        premise: 'Sau đêm lửa, nửa làng Thanh Thủy ho ra máu. Chỉ Thanh Tâm Thảo trong Vạn Mộc Lâm chữa được, và chỉ Tiểu Ngưu biết chỗ mọc.',
        intro: [['thuy_ba', 'Từ đêm lửa, nửa làng ho ra máu vì hít khói độc của Hắc Phong Trại.'], ['thuy_ba', 'Thằng cháu Tiểu Ngưu biết chỗ Thanh Tâm Thảo mọc trong Vạn Mộc Lâm. Nhưng nó mới mười hai tuổi. Con đi cùng nó giúp bà.']],
        beats: [
            { talk: 'tieu_nguu', loc: 'thanh_thuy', why: 'Tiểu Ngưu biết chỗ mọc thuốc', sum: 'Thủy Bà nhờ ngươi đưa Tiểu Ngưu đi hái Thanh Tâm Thảo.', say: [['tieu_nguu', 'Ca ca! Ta biết đường tắt qua Hắc Phong Trại. Bọn thổ phỉ chết hết rồi... chắc thế.'], ['me', '"Chắc thế" là sao?'], ['tieu_nguu', 'Là hôm qua ta thấy có khói. Khói ít lắm. Chắc ma nấu cơm.'], ['me', 'Có đường khác không?'], ['tieu_nguu', 'Có, mà xa gấp đôi. Nhà bên ho dữ lắm rồi, ca ca.']] },
            { goto: 'hac_phong', join: true, why: 'Đường tắt tới rừng đi qua trại cũ', lead: 'Qua trại cũ là tới rừng. Đi lối này!', here: 'Ơ... còn người. Ca ca, họ thấy chúng ta rồi!', sum: 'Đi tắt qua Hắc Phong Trại cũ.', say: [['narr', 'Trong trại đổ còn một toán thổ phỉ sót lại. Chúng rút đao, vây lại phía hai người.'], ['tieu_nguu', 'Ba, bốn... bảy người. Ca ca đánh được mấy người?']] },
            { fight: { survive: { loc: 'hac_phong', seconds: 25, label: 'Thổ phỉ sót lại phục kích', foes: [{ name: 'Thổ Phỉ', kind: 'human' }, { name: 'Hắc Lang', kind: 'beast' }] } }, why: 'Thổ phỉ sót lại chặn đường', lead: 'Ta... ta núp sau ca ca nhé!', sum: 'Đánh lui toán thổ phỉ sót lại.', say: [['tieu_nguu', 'Ta không sợ. Chỉ là chân ta tự run thôi. Rừng ở ngay phía đông bắc kia.'], ['me', 'Chân run mà tay ném đá trúng phết.']] },
            { goto: 'vu_moc_lam', why: 'Thanh Tâm Thảo mọc trong Vạn Mộc Lâm', lead: 'Thanh Tâm Thảo mọc chỗ có nắng xuyên qua tán lá.', here: 'Đây rồi! Lá có viền bạc. Ca ca canh giúp ta nhé.', sum: 'Tới Vạn Mộc Lâm, tìm được bãi Thanh Tâm Thảo.', say: [['narr', 'Nắng rơi xuống thành từng đốm. Đốm nào cũng có một nhúm lá viền bạc.'], ['tieu_nguu', 'Năm ngoái bà còn dẫn ta tới đây. Năm nay bà leo dốc không nổi nữa.']] },
            { fight: { gather: { loc: 'vu_moc_lam', hours: 2, label: 'Hái Thanh Tâm Thảo, canh cho Tiểu Ngưu' } }, cmp: 'guard', why: 'Tiểu Ngưu hái, ngươi canh', lead: 'Ta hái, ca ca đứng gần nhé.', sum: 'Hái đủ một gùi Thanh Tâm Thảo.', say: [['narr', 'Một con sóc đỏ ngồi trên cành nhìn xuống. Mỗi lần ngươi định nhổ cả rễ, nó lại kêu chíp một tiếng.'], ['tieu_nguu', 'Bà dặn chừa rễ cho năm sau. Ca ca nghe con sóc nói chưa?'], ['tieu_nguu', 'Đủ rồi! Một gùi đầy. Về thôi, bà đợi.']] },
            { arrive: 'thanh_thuy', talk: 'thuy_ba', why: 'Đưa Tiểu Ngưu và thuốc về làng', lead: 'Về làng! Ta đi trước, ca ca theo sau.', sum: 'Thuốc đã về tới làng.', say: [['thuy_ba', 'Thằng bé về rồi, thuốc cũng về rồi. Làng này còn có người nhớ tới. Cầm lấy, gói bánh và chút bạc của làng.'], ['me', 'Nó dẫn đường giỏi lắm bà.'], ['narr', 'Ngoài sân đình, Lão Mặc dừng chổi, nhìn gùi thảo dược một lúc rồi gật đầu, như người kiểm hàng.'], ['mac', 'Chừa rễ là được. Rừng nhớ ai nhổ, cũng nhớ ai chừa.']], sayIf: [{ flag: 's_thuoc_fell', say: [['thuy_ba', 'Nó bị thương à? Không sao, trẻ con mau lành. Con đã đưa nó về, bà chỉ cần thế.'], ['thuy_ba', 'Cầm lấy, gói bánh và chút bạc của làng.'], ['narr', 'Tiểu Ngưu giơ cánh tay băng kín đi khoe khắp xóm.'], ['mac', 'Vết thương thì lành. Rễ thì nhớ chừa là được.']] }] }
        ],
        outroIf: [{ flag: 's_thuoc_lost', outro: [['narr', 'Tiểu Ngưu tự lết về làng lúc nửa đêm, gùi thuốc vẫn đeo trên lưng. Thủy Bà nhận thuốc, cảm ơn ngươi, nhưng không nhìn vào mắt ngươi nữa.']] }]
    },
    /* Tông môn: đưa sư muội về thăm mẹ ở Vân Long */
    {
        id: 's_ve_nha', loc: 'thanh_van', npc: 'lam_tieu_vu', title: 'Sư Muội Về Nhà', needs: [1, 1], reward: { hours: 6, goldRefs: 10, gear: ['boots', 1] }, rep: { thanh_van: 2 },
        companion: { npc: 'lam_tieu_vu', bye: '' },
        premise: 'Mẹ Lâm Tiểu Vũ ở Vân Long Thành ốm nặng. Đường xuống thành có tán tu chặn đường thu phí.',
        intro: [['lam_tieu_vu', 'Sư huynh... thư nhà báo mẹ ta ốm nặng. Tông môn cho ta về ba ngày, nhưng đường xuống Vân Long có tán tu chặn thu phí.'], ['lam_tieu_vu', 'Ta không đủ tiền nộp, cũng không đủ sức đánh. Sư huynh đi cùng ta được không?']],
        beats: [
            { goto: 'van_long', join: true, why: 'Nhà Tiểu Vũ ở Vân Long Thành, phía đông sơn môn', lead: 'Theo đường lớn về phía đông. Ta đi nhanh được, sư huynh đừng lo.', here: 'Chính bọn đó! Chúng đứng chặn ở đầu chợ.', sum: 'Ngươi đưa Lâm Tiểu Vũ xuống Vân Long Thành.', say: [['lam_tieu_vu', 'Bọn tán tu đó chặn ngay đầu chợ. Đi vòng thì không kịp.'], ['me', 'Chúng đòi bao nhiêu?'], ['lam_tieu_vu', 'Bằng ba thang thuốc của mẹ ta.']] },
            { fight: { hunt: { loc: 'van_long', name: 'Tán Tu Lang Thang', n: 3 } }, why: 'Tán tu chặn đường đòi phí', lead: 'Ta không nộp nữa! Sư huynh, giúp ta!', sum: 'Dẹp đám tán tu chặn đường.', say: [['narr', 'Nhà Tiểu Vũ nằm cuối ngõ, mái dột, thuốc sắc đã cạn. Mẹ nàng nắm tay con gái, nói không ra hơi.'], ['lam_tieu_vu', 'Mẹ, con về rồi. Đây là sư huynh con. ... Dạ không, không phải như mẹ nghĩ đâu.']] },
            {
                choice: {
                    prompt: 'Tiểu Vũ đứng giữa cửa: "Mẹ cần người chăm. Nhưng nếu ở lại quá ba ngày, ta bị gạch tên khỏi tông môn." Nàng nhìn ngươi như chờ một lời.',
                    options: [
                        { text: 'Khuyên nàng ở lại với mẹ', flag: 's_ve_nha_stay', say: [['lam_tieu_vu', 'Ừ. Kiếm thì luyện lúc nào cũng được, mẹ thì chỉ có một. Sư huynh nói giúp ta với trưởng lão nhé.'], ['me', 'Trưởng lão để ta lo. Nàng lo nồi thuốc đi.'], ['lam_tieu_vu', 'Thanh kiếm này huynh mang về trả tông môn giúp ta... Khoan. Thôi, để ta giữ.']] },
                        { text: 'Để lại tiền thuốc, đưa nàng về tông', flag: 's_ve_nha_back', say: [['lam_tieu_vu', 'Tiền thuốc này... ta sẽ trả. Đợi ta Trúc Cơ, ta trả gấp đôi.'], ['me', 'Ta không vội.'], ['narr', 'Mẹ nàng ấn vào tay con gái một gói cơm nắm, rồi ấn cho ngươi một gói y hệt.']] }
                    ]
                },
                loc: 'van_long', short: 'Tiểu Vũ ở lại hay về tông', why: 'Mẹ nàng cần người chăm', sum: 'Gặp mẹ Tiểu Vũ đang ốm nặng.'
            },
            { arrive: 'thanh_van', cmpIf: [{ flag: 's_ve_nha_stay', cmp: 'leave' }], leaveLine: 'Ta ở lại đây. Sư huynh đi đường cẩn thận.', why: 'Báo lại với sơn môn', lead: 'Về sơn môn thôi.', sum: 'Trở về Thanh Vân.', say: [['lam_tieu_vu', 'Cảm ơn sư huynh đã đi cùng. Lần sau xuống chợ, ta mời bát mì.'], ['me', 'Hai bát. Ta ăn khỏe.']], sayIf: [{ flag: 's_ve_nha_stay', say: [['narr', 'Ngươi báo lại với trưởng lão. Ông ghi tên Lâm Tiểu Vũ vào sổ "về quê, chưa định ngày", rồi gạch đi chữ "chưa".'], ['me', 'Vậy là có ngày về.']] }] }
        ],
        outroIf: [{ flag: 's_ve_nha_lost', outro: [['narr', 'Lâm Tiểu Vũ về tới sơn môn muộn hai ngày, chân quấn vải. Tên nàng bị gạch khỏi sổ ngoại môn.']] }]
    }
];

/* Gắn nhịp vào nhiệm vụ có sẵn, thêm nhiệm vụ mới; questchain.js biên dịch thành bước */
Object.entries(BEAT_QUESTS).forEach(([id, def]) => {
    const q = QUEST_INDEX[id];
    if (!q) return;
    /* Giữ phần mở cảnh có sẵn (storyscenes.js), nối lời nhờ của nhịp vào sau */
    if (def.intro && q.intro) def.intro = [...q.intro, ...def.intro];
    Object.assign(q, def);
});
BEAT_NEW_QUESTS.forEach(def => {
    const old = SIDE_QUESTS.findIndex(q => q.id === def.id);
    if (old >= 0) SIDE_QUESTS.splice(old, 1, def);
    else SIDE_QUESTS.push(def);
    QUEST_INDEX[def.id] = def;
    if (typeof registerArcNpc === 'function') registerArcNpc(def.npc, def.loc);
    else if (LOCATION_NPCS[def.loc] && !LOCATION_NPCS[def.loc].includes(def.npc)) LOCATION_NPCS[def.loc].unshift(def.npc);
});
