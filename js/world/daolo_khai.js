/* ===========================================================
   ĐẠO LỘ — KHAI TÔNG LẬP PHÁI, Hồi I.
   Dựng sơn môn trên Cổ Lạc Trấn hoang. Đại Ngưu là đồ đệ đầu tiên, Tần Thư giữ sổ gạo.
   Thanh Vân là láng giềng; Tô Thanh Dao từ người đi đòi đất thành chưởng môn nhà bên.
   Tên tông môn do người chơi đặt, trong lời kể gọi là {sect}.
=========================================================== */
Object.assign(NPCS, {
    khai_nguu: { name: 'Đại Ngưu', title: 'Đồ đệ đầu tiên, sức bằng trâu', look: NPC_LOOK('m', 5, '#2a1a12', '#8c6a3a', { weapon: 'staff', weaponColor: '#8c7a5a' }) },
    khai_tan: { name: 'Tần Thư', title: 'Người giữ sổ gạo của tông môn', look: NPC_LOOK('f', 1, '#1b1b22', '#55606b', { weapon: 'fan', weaponColor: '#e8e4d8' }) }
});

Object.assign(WAY_STORY.khai, {
    mc0_2: {
        title: 'Lấy Đâu Ra Thầy',
        steps: [DL.talk('mac', 'thanh_thuy', 'mac|Muốn tu thì tìm thầy. Muốn tìm thầy thì phải lên núi xin.', 'me|Thế những người lên xin mà không được nhận thì sao?', 'mac|Thì về cày ruộng.', 'me|Nếu có chỗ nào nhận cả những người đó thì hay nhỉ.', 'mac|Hay chứ. Chỉ có điều chỗ đó chưa có. Ngươi nhìn quanh làm gì, ta quét lá chứ không xây nhà.')]
    },
    m02: {
        title: 'Người Bị Trả Về', needsSide: [],
        steps: [
            DL.talk('khai_nguu', 'thanh_van', 'narr|Dưới cổng Thanh Vân có một thanh niên to như con trâu ngồi khóc. Hắn vừa bị trả về lần thứ bảy.', 'khai_nguu|Họ bảo linh căn ta tệ. Ta gánh nước cho họ bảy năm rồi, họ bảo gánh tiếp cũng được, mà tu thì không.', 'me|Ngươi muốn học không? Ta biết được chừng nào thì dạy chừng ấy.', 'khai_nguu|Tông môn của tiên trưởng ở đâu?', 'me|Chưa có.', 'khai_nguu|...Vậy ta gánh đồ giúp tiên trưởng nhé!'),
            DL.hunt('hac_phong', 'Thổ Phỉ', 3, 'khai_nguu|Sư phụ! Trong trại chúng có hai xe gỗ, một cái chuông nứt! Mình dựng tông môn được rồi!', 'me|Đừng gọi sư phụ. Ta mới hơn ngươi có ba tháng tu.', 'khai_nguu|Vâng, thưa sư phụ.'),
            DL.talk('khai_nguu', 'thanh_van', 'lang_phong|Lại là thằng gánh nước. Đi theo ai thế này? {taunt}', 'khai_nguu|Sư phụ ta đấy!', 'to_dao|Này, ngươi định dựng tông môn thật à? Cách đây nửa ngày đường có một trấn hoang tên Cổ Lạc, có giếng, có tường. Ma ở đó dễ nói chuyện hơn trưởng lão nhà ta nhiều.')
        ]
    },
    mc1_0: {
        title: 'Treo Biển Cổ Lạc Trấn',
        steps: [
            DL.go('co_lac', 'khai_nguu|Sư phụ, nhà nào cũng mất mái. Mà nhà nào cũng còn bếp!'),
            DL.hunt('co_lac', 'Đạo Phỉ Cổ Lạc', 3, 'narr|Đám đạo phỉ chiếm giếng bỏ chạy, để lại nồi cháo còn nóng. Đó là bữa cơm khai tông.'),
            DL.task('way_found', 'Treo biển, đặt tên tông môn ở Cổ Lạc Trấn', () => wayFoundOpen(), () => !!state.ownSect, 'khai_nguu|{sect}! Để ta khắc biển! ...Sư phụ, chữ đó viết thế nào ạ?')
        ]
    },
    mc1_1: {
        title: 'Người Giữ Sổ Gạo',
        steps: [
            DL.talk('khai_tan', 'co_lac', 'khai_tan|Ta là Tần Thư, từng coi sổ cho một tông môn đã phá sản. Ta tới xin việc. Trước hết cho xem sổ.', 'me|Chưa có sổ.', 'khai_tan|Gạo còn mấy đấu?', 'khai_nguu|Ăn hết rồi ạ.', 'khai_tan|...Ta nhận việc. Nơi này cần ta hơn ta cần nó.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3, 'khai_tan|Linh thảo bán được chín lạng, gỗ Mộc Yêu lợp được hai mái. Từ nay tông môn này có sổ. Trang đầu: "Nợ: không. Của: hai mái, một chuông nứt, một đồ đệ ăn khỏe."')
        ]
    },
    mc1_2: {
        title: 'Buổi Giảng Đầu Tiên',
        steps: [
            DL.talk('khai_nguu', 'co_lac', 'khai_nguu|Sư phụ, trẻ con trong vùng nghe có người dạy không lấy tiền, tới mười một đứa rồi. Chúng ngồi hết ghế, ta ngồi đất.'),
            DL.task('way_preach', 'Mở bảng Đạo lộ, giảng đạo một buổi', () => openWay(), null, 'khai_nguu|Sư phụ giảng chỗ "khí đi chậm thì tới xa" ta hiểu ngay. Giống gánh nước!', 'narr|Ngươi giảng câu ấy đã ba lần mà chưa từng hiểu nó giống gánh nước. Đêm đó kinh mạch ngươi thông thêm một khúc.')
        ]
    },
    m03: {
        title: 'Láng Giềng Đòi Đất',
        steps: [
            DL.talk('to_dao', 'co_lac', 'to_dao|Ta được phái tới nói rằng Cổ Lạc Trấn thuộc địa giới Thanh Vân. Trên giấy tờ là vậy.', 'khai_tan|Giấy đó đóng dấu từ hai trăm năm trước, đã thu thuế lần nào chưa? Chưa? Vậy thì hết hạn.', 'to_dao|(Nhỏ giọng) Cãi hay lắm. Để ta về bảo họ là cãi không lại. Mà này, ở Vạn Mộc Lâm có con Yêu Vương đang tràn về phía các ngươi đấy.'),
            DL.hunt('vu_moc_lam', 'Thanh Lân Mãng', 3),
            DL.boss('thanh_lan', 'khai_nguu|Sư phụ giết được Yêu Vương! Da nó lợp được cả giảng đường!', 'khai_tan|Bốn mươi hai tấm. Còn thừa ba tấm làm áo mưa.'),
            DL.talk('lang_phong', 'co_lac', 'lang_phong|Một cái trấn ma mà cũng dám treo biển ngang hàng Thanh Vân. Hôm nay ta tới gỡ biển.', 'khai_nguu|Biển đó ta khắc ba ngày!'),
            DL.boss('lang_phong_1', 'lang_phong|Ngươi... một kẻ dạy đám bị trả về...', 'me|Bọn họ bị trả về, chứ không bị hỏng.', 'chuong_mon|(Thư gửi tới) "Láng giềng thân mến: biển treo hơi lệch sang trái. Có dịp mời qua uống trà."')
        ]
    },
    mc2_0: {
        title: 'Trà Láng Giềng',
        steps: [DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Chưởng môn trẻ, đồ đệ ngươi đông chưa?', 'me|Mười chín. Không đứa nào linh căn trên trung phẩm.', 'chuong_mon|Ta có ba trăm đứa thượng phẩm, mà mỗi năm mất vài đứa không rõ lý do. Buổi tối nhớ đếm đầu người. Đếm to lên cho chúng nghe.')]
    },
    mc2_1: {
        title: 'Đếm Thiếu Một',
        steps: [
            DL.talk('khai_tan', 'co_lac', 'khai_tan|Hai mươi ba, hai mươi bốn... Thiếu một. Con bé Cỏ, chín tuổi. Có người áo đen hứa cho nó linh đan.', 'khai_nguu|Vết chân đi về Tử Vong Cốc! Sư phụ, ta mang đòn gánh theo!'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3, 'narr|Con bé Cỏ ngồi trong một cái lồng tre, hát để không sợ. Cạnh lồng là bốn cái lồng rỗng, mỗi lồng có một thẻ đệ tử Thanh Vân bị cạo tên.', 'khai_nguu|Về nhà thôi, Cỏ. Hôm nay có cháo thịt.')
        ]
    },
    mc2_2: {
        title: 'Hai Chưởng Môn Tương Lai',
        steps: [DL.talk('to_dao', 'co_lac', 'to_dao|Bốn cái thẻ này là sư đệ sư muội ta. Tông môn bảo họ xuống núi hái thuốc.', 'me|Nhà ta đếm đầu người mỗi tối. Nhà cô đếm sao?', 'to_dao|Nhà ta đếm bằng sổ. Sổ do Hắc Bào Trưởng Lão giữ.')]
    },
    m04: {
        title: 'Kẻ Mua Trẻ Con',
        companion: { npc: 'khai_nguu', path: 'the', bye: 'Ta về đóng lại cửa. Đêm nay ta ngủ ngang ngưỡng cửa.' },
        premise: 'Hắc Bào Trưởng Lão mất một đứa trẻ, và hắn biết nó đang ở Cổ Lạc Trấn. Dưới giếng trấn còn có một mạch linh khí hắn tìm từ lâu.',
        beats: [
            { talk: 'khai_nguu', loc: 'co_lac', why: 'Đêm nay Hắc Bào sẽ tới', sum: 'Đại Ngưu lùa hết trẻ con xuống hầm rượu.', say: DL.say('khai_nguu|Trẻ con xuống hầm hết rồi, Tần Thư kể chuyện cho chúng nghe. Ta đứng đây với sư phụ.', 'me|Sợ không?', 'khai_nguu|Sợ. Mà chân ta to, đứng rồi thì khó chạy.') },
            { fight: { defend: { loc: 'co_lac', waves: 4, label: 'Giữ cửa hầm có lũ trẻ', structure: 'gate', foes: [{ name: 'Thi Khôi', kind: 'golem' }, { name: 'Đạo Phỉ Cổ Lạc', kind: 'human' }] } }, join: true, why: 'Thi Khôi tràn qua tường trấn', lead: 'Cửa hầm sau lưng ta! Không con nào qua được đâu!', sum: 'Cửa hầm còn nguyên.' },
            { fight: { boss: 'phan_do' }, cmp: 'guard', why: 'Hắc Bào Trưởng Lão tự tới', lead: 'Sư phụ đánh đi! Ta đứng đây!', sum: 'Hắc Bào Trưởng Lão ngã bên miệng giếng.', say: DL.say('phan_do_say|Chỉ vì... một đám phế linh căn... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...', 'khai_tan|Hai mươi tư. Đủ cả.') },
            { talk: 'to_dao', loc: 'co_lac', cmp: 'leave', why: 'Thanh Vân tới nhận người', sum: 'Thanh Vân và tông môn của ngươi thành đồng minh.', say: DL.say('to_dao|Mười một người dưới hầm đan đều sống. Bốn đứa không muốn về Thanh Vân nữa. Chúng hỏi xin ở lại đây.', 'khai_tan|Thêm bốn miệng ăn. ...Thêm bốn đôi tay. Ghi sổ.') }
        ]
    },
    mc3_0: {
        title: 'Mái Thứ Mười Hai',
        steps: [
            DL.talk('khai_tan', 'co_lac', 'khai_tan|Nguyên Anh rồi thì phải ra dáng chưởng môn. Người ta đồn {sect} có vị tiên trưởng ngày nào cũng tự rửa bát.', 'me|Hôm đó tới phiên ta mà.', 'khai_tan|Ta biết. Nhờ lời đồn ấy mà hôm nay có thêm sáu người xin nhập môn.'),
            DL.task('way_preach', 'Giảng đạo cho lớp mới', () => openWay(), null, 'khai_nguu|Bài này để ta giảng phụ cho mấy đứa nhỏ nhé sư phụ? Ta hiểu theo kiểu gánh nước, chúng nó thích lắm.')
        ]
    },
    mc3_1: {
        title: 'Tiếng Trống Trong Trấn Mình', needsSide: [],
        steps: [
            DL.talk('to_dao', 'co_lac', 'to_dao|Dân quanh đây nói đêm nào cũng nghe trống. Tiếng trống phát ra từ trấn các ngươi.', 'khai_nguu|Bọn ta có mỗi cái chuông nứt thôi mà!', 'narr|Dưới nền miếu cũ có một mặt trống da, ai đó vừa chôn chưa lâu.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4, 'narr|Âm hồn là dân trấn cũ. Chúng không đánh vào nhà nào có trẻ con ngủ.', 'khai_tan|Người chôn trống là vị công tử tháng trước xin vào xem giảng đường, ăn mặc rất đẹp. Ta có ghi tên khách: Lăng Phong.')
        ]
    },
    mc3_2: {
        title: 'Sổ Của Thương Hội',
        steps: [DL.talk('thuong_hoi', 'van_long', 'thuong_hoi|{sect} hỏi mua chịu ba mươi bao gạo à? Được, đổi lấy tin: ai đặt lưu huỳnh gấp ba tháng nay thì ngươi đi mà hỏi láng giềng nhà ngươi ấy. Người đẹp trai nhất.', 'khai_tan|Gạo này ghi vào mục "nợ tử tế".')]
    },
    m05: {
        title: 'Lò Lửa Cho Mùa Đông',
        steps: [
            DL.talk('khai_tan', 'co_lac', 'khai_tan|Mùa đông tới, bốn mươi hai người, củi đủ chín ngày. Sư phụ hóa Thần cần địa hỏa, bọn ta cần lò sưởi. Đi một chuyến được cả hai.'),
            DL.hunt('xich_diem', 'Hỏa Ma', 4, 'khai_nguu|Ta gánh được hai thùng lửa! Nóng tí thôi!'),
            DL.boss('hoa_ma_vuong', 'mac|Lão quét lá đi ngang thôi. Người ta lấy lửa này luyện thần binh, ngươi lấy về nấu cháo?', 'me|Nấu cháo trước, luyện sau.', 'mac|Được. Lửa này lão quen lâu rồi, chưa thấy ai cho nó việc tử tế như thế.')
        ]
    },
    mc4_0: {
        title: 'Bài Thơ Trên Giảng Đường',
        steps: [DL.talk('khai_nguu', 'co_lac', 'narr|Giảng đường lợp da rắn đã xong. Trên cột có hàng chữ xiêu vẹo, mỗi đứa trẻ viết một chữ: "Ở đây không ai bị trả về."', 'khai_nguu|Chữ "về" là của ta. Ta tập hai năm đấy.')]
    },
    mc4_1: {
        title: 'Hạc Của Nhà Bên',
        steps: [
            DL.talk('to_dao', 'co_lac', 'to_dao|Hạc đưa thư của sư phụ ta không về. Ta không rời núi được, trong tông có kẻ đang rình. Nhà bên giúp ta một lần được không?', 'khai_nguu|Hàng xóm mà! Đi thôi sư phụ!'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4, 'narr|Nửa bức thư trong bụng Tuyết Yêu: "...nếu ta chết, hãy gửi bọn trẻ sang nhà bên..."', 'khai_tan|Ta đã bảo rồi, nên lợp thêm mái.')
        ]
    },
    mc4_2: {
        title: 'Gửi Con Nhà Hàng Xóm',
        steps: [DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Đọc rồi à? Ngươi có nhận không?', 'me|Bao nhiêu đứa?', 'chuong_mon|Còn lại bao nhiêu thì bấy nhiêu.', 'me|Nhà tôi còn chỗ. Lão tiên sinh cũng sang luôn đi.', 'chuong_mon|Thuyền trưởng thì xuống sau cùng. Ngươi cũng là chưởng môn, ngươi hiểu mà.')]
    },
    m06: {
        title: 'Đêm Cả Tông Đi Cứu Láng Giềng',
        steps: [
            DL.talk('khai_nguu', 'co_lac', 'khai_nguu|Sư phụ, Thanh Vân cháy!', 'khai_tan|Chúng ta năm mươi mốt người, chỉ có chín người biết đánh nhau. Đi là lỗ nặng.', 'khai_tan|...Ta đã cho gánh nước lên xe hết rồi. Đi thôi.'),
            DL.talk('lang_phong', 'thanh_van', 'lang_phong|Lũ phế linh căn này kéo tới làm gì? Dập lửa à?', 'khai_nguu|Ừ!', 'lang_phong|Thiên tài như ta sao phải đợi ngàn năm? Ma Quân cho ta thứ tông môn không dám cho!'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Giữ lối cho người Thanh Vân rút ra', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } }, 'narr|Bảy người từng bị cổng này trả về đứng thành hàng, chuyền tay nhau từng thùng nước.', 'to_dao|Các ngươi... không cần phải...', 'khai_nguu|Bảy năm ta gánh nước cho chỗ này. Ta thuộc đường!'),
            DL.boss('lang_phong_2', 'to_dao|Hắn chạy về Ma Uyên rồi. Sư phụ... sư phụ đi rồi.', 'chuong_mon|(Lời để lại) Láng giềng... cái biển nhà ngươi... giờ thẳng rồi đấy.')
        ]
    },
    mc5_0: {
        title: 'Hai Nhà Một Bếp',
        steps: [
            DL.choice('to_dao', 'co_lac', 'Chín mươi bảy đệ tử Thanh Vân ngủ chật trong giảng đường da rắn. Tô Thanh Dao đứng ngoài sân: "Có người khuyên ta nhập Thanh Vân vào tông của ngươi. Ngươi nghĩ sao?"', [
                ['Giúp dựng lại Thanh Vân', 'khai_two', ['me|Nhà cô thì phải ở chỗ cũ. Nhà tôi cho mượn tay.', 'to_dao|...Ta sẽ nhớ câu này suốt đời.', 'khai_tan|Ghi sổ: cho mượn bốn mươi đôi tay, không lãi.'], { rep: { thanh_van: 10 } }],
                ['Mở cổng, ai muốn ở lại thì ở', 'khai_one', ['to_dao|Ba mươi hai đứa chọn ở lại. Ta không giận. Ở đây ấm thật mà.', 'khai_tan|Ba mươi hai miệng ăn. Ta... ta đi lợp mái.'], { reward: { goldRefs: 10 } }]
            ])
        ]
    },
    mc5_1: {
        title: 'Long Cung Bán Muối',
        steps: [
            DL.talk('khai_tan', 'co_lac', 'khai_tan|Nuôi hai nhà thì phải kiếm tiền lớn. Long Cung treo thưởng Dạ Xoa phản loạn, trả bằng muối.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5, 'narr|Muối đổi gạo, gạo đổi gỗ. Cỏ, giờ đã mười ba tuổi, cầm sổ đi theo, mặc cả với cả rùa.')
        ]
    },
    mc5_2: {
        title: 'Cái Ghế Của Chưởng Môn',
        steps: [DL.talk('to_dao', 'thanh_van', 'to_dao|Ngươi ngồi ghế chưởng môn thế nào mà không sợ? Ta ngồi lên là nghe tiếng sư phụ ho.', 'me|Nhà tôi không có ghế. Tôi ngồi bậc cửa.', 'narr|Hôm sau Tô Thanh Dao chẻ cái ghế gỗ trầm làm củi. Cả Thanh Vân uống trà nóng suốt ba ngày.')]
    },
    m07: {
        title: 'Người Thầy Phải Nguội',
        steps: [
            DL.go('bang_phong', 'han_bang|Ngươi mang theo năm chục mối lo mà đòi hợp thể? Thân ngươi nứt ra năm chục mảnh mất.', 'me|Không bỏ được mối nào cả.', 'han_bang|Ta không bảo bỏ. Ta bảo đặt xuống bảy ngày. Đồ đệ ngươi không chết đói trong bảy ngày đâu. Giết con rồng rồi ngồi xuống.'),
            DL.boss('tuyet_long'),
            DL.gather('bang_phong', 6, 'Đặt hết mối lo xuống, bảy ngày', 'narr|Ngày thứ bảy ngươi hớt hải chạy về. Mái không dột, gạo không hết, Đại Ngưu đang giảng bài. Không ai nhận ra ngươi vừa vắng nhà.', 'narr|Ngươi vừa vui vừa buồn. Hợp thể thành.')
        ]
    },
    mc6_0: {
        title: 'Đệ Tử Của Người Khác',
        steps: [DL.talk('han_bang', 'bang_phong', 'han_bang|Ta từng có ba mươi hai đệ tử. Ta dạy họ cách bay lên, quên dạy họ hỏi bay đi đâu.', 'me|Có ai về không?', 'han_bang|Không. Ngươi dạy cho kỹ câu hỏi ấy vào.')]
    },
    mc6_1: {
        title: 'Lớp Học Ở Miệng Vực',
        steps: [
            DL.talk('to_dao', 'ma_uyen', 'to_dao|Cốt Tướng ở vực kéo lên. Bên ngươi cử được mấy người?', 'khai_nguu|Chín mươi ạ. Ai cũng đòi đi.'),
            DL.hunt('ma_uyen', 'Cốt Tướng', 5, 'narr|Trên giáp Cốt Tướng khắc: "Xuống đây còn hơn lên trên." Cỏ chép lại, tối hôm đó đem hỏi giữa lớp: "Trên đó có gì hả sư phụ?"', 'me|Ta không biết. Để ta đi xem rồi về dạy các con.')
        ]
    },
    mc6_2: {
        title: 'Cuốn Sổ Của Hai Nhà',
        steps: [DL.talk('to_dao', 'thanh_van', 'to_dao|Sổ phi thăng của Thanh Vân, sau mỗi cái tên là một dấu hỏi.', 'khai_tan|Để ta sang giúp kiểm sổ. Một trăm lẻ ba người đi, không ai báo tin về. Làm ăn mà vậy là mất trắng rồi.', 'to_dao|Bao nhiêu năm, chỉ có bà kế toán nhà bên dám gọi đúng tên chuyện này.')]
    },
    m08: {
        title: 'Ma Quân Nhận Học Trò',
        steps: [
            DL.go('ma_uyen', 'ma_quan|Ngươi nhận những kẻ bị trả về. Ta cũng thế. Quân của ta toàn là người mà tông môn các ngươi vứt đi.', 'me|Vậy sao ông bắt trẻ con nhà tôi?', 'ma_quan|Để chúng khỏi bay lên. Ở dưới này làm ma, còn hơn lên đó làm thứ không có tên.'),
            DL.hunt('ma_uyen', 'Vực Ma', 5),
            DL.boss('ma_quan', 'ma_quan|Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta... Bọn dưới này... ngươi có nhận không?', 'khai_tan|Bao nhiêu người?', 'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?')
        ]
    },
    mc7_0: {
        title: 'Đài Chỉ Có Đường Lên',
        steps: [DL.talk('dai_su', 'phi_thang', 'dai_su|Chưởng môn mà bỏ đồ đệ phi thăng à?', 'me|Sau này thể nào cũng có đứa đi. Tôi đi trước xem đường có an toàn không.', 'dai_su|Ba trăm năm, lần đầu có thầy đi dò đường cho trò. Mọi lần đều ngược lại.')]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        steps: [DL.hunt('phi_thang', 'Lôi Thú', 5, 'khai_nguu|Hạch sấm này gắn lên mái giảng đường được không sư phụ? Để tụi nhỏ tập quen, sau này đứa nào độ kiếp cũng đỡ sợ.')]
    },
    mc7_2: {
        title: 'Chưởng Môn Đời Thứ Hai',
        steps: [
            DL.choice('khai_tan', 'co_lac', '"Người đi rồi thì ai giữ {sect}?" Tần Thư hỏi, bút đã chấm mực sẵn.', [
                ['Đại Ngưu', 'khai_heir_nguu', ['khai_nguu|Ta... ta mới học tới chữ "chưởng" thôi mà!', 'me|Ngươi là người đầu tiên bị trả về mà vẫn không giận ai. Đủ rồi.']],
                ['Tần Thư', 'khai_heir_tan', ['khai_tan|Ta biết ngay. Vì ta là người duy nhất biết còn bao nhiêu gạo.', 'khai_nguu|Vậy ta làm gì?', 'khai_tan|Ngươi ăn ít thôi.']]
            ])
        ]
    },
    m09: {
        title: 'Kiếp Có Người Che Ô',
        steps: [
            DL.gather('van_long', 8, 'Cả tông góp tiền mua đan độ kiếp', 'thuong_hoi|Một trăm hai mươi túi tiền, túi nào cũng bé. Có túi đựng hai cái cúc áo. Ta nhận cả cúc áo.'),
            DL.go('phi_thang', 'narr|Lôi vân kéo kín trời. Dưới chân đài, hai tông môn đứng chung một hàng, ai cũng mang ô. Ô thì che được gì đâu.'),
            DL.boss('thien_kiep', 'mac|Sống à? Tốt. Dưới kia chúng nó la ghê quá, lão quét lá cũng không yên.')
        ]
    },
    mc8_0: {
        title: 'Không Còn Ai Cần Hỏi',
        steps: [DL.talk('khai_nguu', 'co_lac', 'khai_nguu|Sư phụ ơi, hôm nay cả ngày không đứa nào cần hỏi sư phụ. Con sợ sư phụ buồn nên lên hỏi đại một câu.', 'me|Câu gì?', 'khai_nguu|...Sư phụ ăn cơm chưa?')]
    },
    mc8_1: {
        title: 'Mười Năm Gạo',
        steps: [DL.gather('van_long', 4, 'Trả trước mười năm tiền gạo cho hai nhà', 'thuong_hoi|Cô bé Cỏ đứng tên mặc cả. Ta làm ăn sáu mươi năm, hôm nay mới bị lỗ.')]
    },
    mc8_2: {
        title: 'Hai Chén Trà Trước Mộ',
        steps: [DL.talk('to_dao', 'thanh_van', 'narr|Ngươi và Tô Thanh Dao ngồi trước mộ lão chưởng môn, mỗi người một chén.', 'to_dao|Biển nhà ngươi lại lệch rồi. Sư phụ mà còn thì thể nào cũng gửi thư.', 'me|Cứ để lệch. Để lại có người gửi thư.')]
    },
    m10: {
        title: 'Thầy Đi Dò Đường',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Ta trông hai nhà cho. Trên đó... nhớ viết thư về. Thư thật, đừng để ai phải vẽ dấu hỏi.', 'khai_nguu|Sư phụ, con mang theo cái này: đất ở sân nhà mình. Lên đó mà không có nhà thì rải ra, coi như có.'),
            DL.go('phi_thang', 'narr|Cột sáng xuyên qua mây. Một trăm hai mươi giọng cùng đếm to số thứ tự như mọi tối. Đếm xong thì dừng lại, đợi một tiếng trả lời từ trên cao.')
        ]
    }
});
