/* ===========================================================
   ĐẠO LỘ — TÁN TU LÃNG KHÁCH, Hồi I.
   Đi buôn với Kim Bất Hoán và một con lừa; A Bản câm lặng vẽ bản đồ. Tô Thanh Dao là khách quen.
   Xương sống: tấm bản đồ có một ô trống ở Phi Thăng Đài, vì chưa ai từ đó trở về mà kể lại.
=========================================================== */
Object.assign(NPCS, {
    tan_kim: { name: 'Kim Bất Hoán', title: 'Lái buôn với một con lừa tên Trưởng Lão', look: NPC_LOOK('m', 4, '#3a2a1a', '#b5832e', { beard: true, weapon: 'fan', weaponColor: '#ffd479' }) },
    tan_ban: { name: 'A Bản', title: 'Đứa trẻ vẽ bản đồ bằng than', look: NPC_LOOK('f', 4, '#2a2a2a', '#5a6b7a', { weapon: 'staff', weaponColor: '#3a3a3a', eyes: '#2a5fa8' }) }
});

Object.assign(WAY_STORY.tan, {
    mc0_2: {
        title: 'Đường Nào Cũng Được',
        steps: [DL.talk('mac', 'thanh_thuy', 'mac|Ngươi định đi đâu?', 'me|Con chưa biết. Đi rồi biết.', 'mac|Kẻ hỏi đường thì tới nơi, kẻ không hỏi thì tới nhiều nơi. Có lão lái buôn đang mắc xe lừa ở ngoài kia, ra đẩy hộ một tay.')]
    },
    m02: {
        title: 'Con Lừa Tên Trưởng Lão', needsSide: [],
        steps: [
            DL.talk('tan_kim', 'hac_phong', 'tan_kim|Đẩy! Đẩy nữa! Trưởng Lão, ngươi có đi không thì bảo! ...Ơ, chào tiểu ca. Trưởng Lão là tên con lừa. Lần nào ta mắng nó ngoài chợ, đệ tử tông môn cũng nhìn ta trừng trừng.', 'me|Xe này chở gì mà nặng thế?', 'tan_kim|Chở nợ. Thổ phỉ Hắc Phong giữ mất nửa xe hàng của ta. Lấy về được thì chia đôi.'),
            DL.hunt('hac_phong', 'Thổ Phỉ', 3, 'tan_kim|Chia đôi: ngươi bốn, ta sáu. Phần lẻ là của Trưởng Lão.', 'me|Thế là ba phần rồi.', 'tan_kim|Ngươi biết tính! Đi với ta đi. Ta đang thiếu người biết tính mà không biết cãi.'),
            DL.task('way_place', 'Lên đường, đặt chân tới một vùng khác', () => setWorldView('map'), null, 'narr|Đất lạ dưới chân có một nhịp khác. Ngươi đứng im nghe, và kinh mạch tự tìm lấy nhịp ấy. Hóa ra đi cũng là tu.')
        ]
    },
    mc1_0: {
        title: 'Đứa Trẻ Vẽ Bằng Than',
        steps: [DL.talk('tan_ban', 'van_long', 'narr|Ở góc chợ Vân Long có đứa bé ngồi vẽ bằng than lên nền đá. Ngươi nhận ra con suối, cái cầu gãy, cả hòn đá ngươi vấp hôm qua.', 'me|Em đi hết những chỗ này rồi à?', 'narr|Nó lắc đầu, chỉ vào tai: nó nghe người đi chợ kể rồi vẽ lại. Nó chưa ra khỏi thành bao giờ.', 'tan_kim|Bản đồ này mà bán... khoan, đừng nhìn ta như thế. Ta định nói là cho nó lên xe.')]
    },
    mc1_1: {
        title: 'Hàng Của Khách Quen',
        steps: [
            DL.talk('to_dao', 'vu_moc_lam', 'to_dao|Các ngươi là người bán linh thảo? Tông ta trả giá gấp rưỡi, với điều kiện không hỏi vì sao cần nhiều thuốc giải độc thế.', 'tan_kim|Khách không cho hỏi là khách quý!', 'to_dao|Trong này có Mộc Yêu. Ta trả thêm phần đó.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3, 'to_dao|Hàng tốt. Tháng sau ta lại tới. Mà đứa bé kia đang vẽ... kho thuốc của tông ta à?', 'narr|A Bản lật úp tờ giấy lại, huýt sáo.')
        ]
    },
    mc1_2: {
        title: 'Tin Đồn Đầu Tiên',
        steps: [
            DL.task('way_rumor', 'Tới thành, mở bảng Đạo lộ, mua một tin đồn', () => openWay(), null, 'tan_kim|Mười tin thì bốn tin là bẫy. Khôn thì mua tin rẻ, khôn nữa thì xem mắt người bán.', 'me|Mắt người bán tin này thế nào?', 'tan_kim|Hắn đeo băng bịt cả hai mắt. Ta chịu.')
        ]
    },
    m03: {
        title: 'Xe Hàng Bị Rắn Nuốt',
        steps: [
            DL.talk('tan_kim', 'van_long', 'tan_kim|Trời ơi là trời! Thanh Lân Yêu Vương nuốt nguyên xe thuốc của khách quen! Nuốt cả bánh xe!', 'me|Trưởng Lão đâu?', 'tan_kim|Nó đá con rắn một cái rồi chạy về trước. Nó khôn hơn cả ta với ngươi.'),
            DL.hunt('vu_moc_lam', 'Thanh Lân Mãng', 3),
            DL.boss('thanh_lan', 'to_dao|Ta dẫn mười người đi giết nó, tới nơi thấy khách quen của mình đang mổ bụng rắn tìm... bánh xe?', 'tan_kim|Thuốc còn nguyên bình! Hàng nhà ta gói kỹ lắm!'),
            DL.go('thanh_van', 'lang_phong|Bọn bán dạo mà giết được Yêu Vương? Chắc là nó đau bụng sẵn. Lên đài, ta thử.', 'me|Thắng thì được gì?', 'lang_phong|...Được cái gì là sao?'),
            DL.boss('lang_phong_1', 'lang_phong|Kiếm pháp của ngươi chẳng ra môn phái nào cả!', 'me|Mỗi chợ học một chiêu.', 'chuong_mon|Thú vị. Tiểu hữu, lần sau tới giao thuốc thì ghé uống trà. Ta thích nghe chuyện đường xa.')
        ]
    },
    mc2_0: {
        title: 'Chén Trà Đường Xa',
        steps: [DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Kể ta nghe đi, tiểu hữu đã tới những đâu?', 'narr|Ngươi kể tới khuya. A Bản trải bản đồ ra bàn. Chưởng môn nhìn rất lâu vào góc trên bên phải, nơi giấy còn trắng.', 'chuong_mon|Phi Thăng Đài. Vì sao chỗ này trống?', 'me|Vì chưa ai lên đó mà quay về kể.', 'chuong_mon|...Ta cũng có một cuốn sổ trống đúng chỗ ấy.')]
    },
    mc2_1: {
        title: 'Kẻ Mua Bản Đồ',
        steps: [
            DL.talk('tan_kim', 'van_long', 'tan_kim|Có khách áo đen mua bản đồ các mạch linh khí, trả giá gấp hai mươi. Ta bán rồi. Bán xong mới thấy hắn khoanh đỏ mười hai chỗ có người ở.', 'me|Lấy lại đi.', 'tan_kim|Bán rồi mà lấy lại thì thất tín... Thôi được, thất tín một lần. Hắn đi về phía Tử Vong Cốc.'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3, 'narr|Những chỗ khoanh đỏ đều đã thành bãi trống. Thi Khôi đeo thẻ đệ tử bị cạo tên.', 'narr|A Bản xé đôi bản đồ gốc, lần đầu tiên nó khóc thành tiếng.')
        ]
    },
    mc2_2: {
        title: 'Bản Đồ Vẽ Sai',
        steps: [DL.talk('tan_ban', 'van_long', 'narr|A Bản đưa ngươi một tấm bản đồ mới, đẹp hơn mọi tấm trước. Ngươi nhìn kỹ: suối chảy ngược, đường cụt vẽ thành đường thông.', 'me|Em vẽ sai à?', 'narr|Nó gật, cười không thấy mặt trời đâu. Mạch linh khí to nhất, nó vẽ ngay dưới một vách đá sập.', 'tan_kim|Bán tấm này cho lão áo đen! Lần này ta lấy giá gấp bốn mươi!')]
    },
    m04: {
        title: 'Khách Hàng Khó Tính',
        steps: [
            DL.gather('van_long', 2, 'Ngồi ở quán trà đợi Hắc Bào quay lại đòi tiền', 'tan_kim|Khách bị đá đè mất một chân áo, chắc sắp tới khiếu nại rồi.', 'narr|Cả quán trà đứng dậy bỏ đi. Một người áo đen ngồi xuống bàn ngươi.'),
            DL.boss('phan_do', 'phan_do_say|Vì một... tấm bản đồ... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...', 'tan_kim|Quý khách ơi, hàng đã bán miễn trả lại.', 'to_dao|Các ngươi có biết vừa giết ai không? Tông ta truy ông ta ba năm trời!', 'me|Khách quen có muốn mua cái áo không?')
        ]
    },
    mc3_0: {
        title: 'Nhà Có Bánh Xe',
        steps: [
            DL.talk('tan_kim', 'van_long', 'tan_kim|Chưởng môn Thanh Vân mời ngươi làm khách khanh, lương tháng hẳn hoi. Ngươi nghĩ sao?', 'me|Có phải ngủ một chỗ không?', 'tan_kim|Có.', 'me|Vậy thôi.', 'tan_kim|Ta từ chối giúp ngươi rồi! Mà vẫn lấy hộp trà.'),
            DL.task('way_vein', 'Ngồi thử một linh mạch chưa từng ngồi ở cảnh giới này', () => openWay(), null, 'narr|Mỗi linh mạch có một vị. Chỗ này có vị sắt, chỗ kia có vị mưa. Người ngồi yên cả đời chỉ biết được một vị.')
        ]
    },
    mc3_1: {
        title: 'Trấn Có Trống', needsSide: [],
        steps: [
            DL.go('co_lac', 'narr|Trên bản đồ của A Bản, Cổ Lạc Trấn có vẽ một cái trống. Nó nghe người ta kể, tiếng trống ấy không phải do tay người đánh.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4, 'to_dao|Lại là các ngươi. Sao chỗ nào có chuyện cũng gặp?', 'tan_kim|Chỗ có chuyện mới có giá!', 'to_dao|Dấu Ma Uyên trên mặt trống... Bán cho ta tin này đi: ai mang trống tới đây?', 'narr|A Bản vẽ một khuôn mặt. Rất đẹp trai. Tô Thanh Dao nhìn, rồi gấp tờ giấy lại, không nói gì.')
        ]
    },
    mc3_2: {
        title: 'Đơn Hàng Lưu Huỳnh',
        steps: [DL.talk('thuong_hoi', 'van_long', 'thuong_hoi|Lăng Phong ở Thanh Vân mua lưu huỳnh gấp ba tháng nay. Hắn cần người dẫn đường lên khe lửa Xích Diệm, trả hậu lắm.', 'tan_kim|Đường đó có ai đi về đâu?', 'thuong_hoi|Vậy nên mới trả hậu.')]
    },
    m05: {
        title: 'Khe Lửa Không Có Trên Bản Đồ',
        companion: { npc: 'tan_kim', path: 'phap', bye: 'Ta về trước đếm tiền. Trưởng Lão nhớ ngươi lắm đấy, nó đá ta ba cái rồi.' },
        premise: 'Bản đồ Xích Diệm Sơn chỉ vẽ tới lưng chừng núi. Muốn hóa Thần cần địa hỏa, muốn có địa hỏa phải đi tiếp phần chưa ai vẽ.',
        beats: [
            { talk: 'tan_kim', loc: 'van_long', why: 'Kim Bất Hoán đã buộc xong xe', sum: 'Kim Bất Hoán nhất định đòi đi cùng lên khe lửa.', say: DL.say('tan_kim|Ta đi cùng. Không phải vì lo cho ngươi, mà vì ngươi còn nợ ta ba lạng.', 'me|Ông nợ tôi mười hai lạng.', 'tan_kim|Thì càng phải đi, ngươi chết là ta mất chỗ để nợ.') },
            { goto: 'xich_diem', join: true, why: 'Khe lửa ở phần chưa vẽ của Xích Diệm Sơn', lead: 'Đi thôi! Trưởng Lão ở nhà, nó sợ nóng.', here: 'Từ đây trở đi giấy trắng. Bước cẩn thận.', sum: 'Hai người đi vào phần trắng của bản đồ.' },
            { fight: { hunt: { loc: 'xich_diem', name: 'Hỏa Ma', n: 4 } }, why: 'Hỏa Ma chặn lối xuống khe', lead: 'Bọn này không mua hàng đâu, đánh đi!', sum: 'Dẹp Hỏa Ma, thấy khe lửa.' },
            { fight: { boss: 'hoa_ma_vuong' }, cmp: 'leave', why: 'Địa Hỏa Ma Vương nằm giữa khe', sum: 'Địa Hỏa Ma Vương ngã. Bản đồ thêm được một ô.', say: DL.say('mac|Lão quét lá đi ngang thôi. Chà, có người vẽ tới tận đây rồi cơ à. Cầm lấy ngọn lửa, đường sau tối lắm.', 'me|Lão Mặc, lão đã đi tới đâu rồi?', 'mac|Tới hết. Nên lão mới đi quét lá.') }
        ]
    },
    mc4_0: {
        title: 'Bốn Người Một Xe',
        steps: [DL.talk('tan_ban', 'van_long', 'narr|A Bản đưa ngươi cục than. Trên bản đồ, chỗ nào ba người từng ngủ lại nó đều vẽ một ngôi nhà bé xíu. Có bốn mươi mốt ngôi nhà.', 'me|Em vẽ thiếu Trưởng Lão kìa.', 'narr|Nó lườm ngươi, chỉ vào cái chuồng cạnh mỗi ngôi nhà.')]
    },
    mc4_1: {
        title: 'Con Hạc Lạc Đường',
        steps: [
            DL.go('bang_phong', 'narr|Dân đi tuyết kể có con hạc đưa thư rơi ở Băng Phong Cốc. Người ta bảo chỉ có dân đi đường mới biết lối vào mùa này.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4, 'narr|Trong bụng Tuyết Yêu có nửa bức thư của chưởng môn Thanh Vân: "...nếu ta chết, hãy..."', 'tan_kim|Thư từ thì không bán được. Mang trả người ta thôi.')
        ]
    },
    mc4_2: {
        title: 'Món Nợ Chén Trà',
        steps: [DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Tiểu hữu đọc rồi à? Ta tính nhờ tiên tử Băng Phong trông giúp mấy đứa trẻ.', 'me|Lão tiên sinh đi với chúng tôi đi. Trên xe còn chỗ.', 'chuong_mon|(Cười) Ta cũng muốn lắm. Cả đời ta chưa ra khỏi vùng này quá ba trăm dặm. Hôm nào có tin về ô trống kia, tới kể cho ta nghe nhé.')]
    },
    m06: {
        title: 'Lửa Ở Chỗ Uống Trà',
        steps: [
            DL.talk('lang_phong', 'thanh_van', 'narr|Các ngươi tới giao thuốc như mọi tháng. Bậc đá sơn môn đỏ máu. Lăng Phong đứng giữa quảng trường.', 'lang_phong|Bọn bán dạo thì đi đi, ta không giết khách.', 'tan_kim|(Rất khẽ) Hắn bảo đi được kìa...', 'me|Ta còn nợ ông cụ trong kia một câu chuyện.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Lật xe hàng làm lũy, giữ cổng Thanh Vân', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } }, 'tan_kim|Xe của ta! Hàng của ta! ...Thôi kệ, ném hết đi! Trúng thằng nào tính tiền thằng đó!', 'to_dao|Khách quen, ngươi có thể đi từ đầu cơ mà.', 'me|Đi rồi tháng sau bán thuốc cho ai?'),
            DL.boss('lang_phong_2', 'to_dao|Hắn chạy về Ma Uyên rồi. Chưởng môn... đã tọa hóa.', 'chuong_mon|Tiểu hữu tới rồi à. Tiếc quá, ô trống ấy... tiểu hữu đi xem hộ ta.')
        ]
    },
    mc5_0: {
        title: 'Chỗ Ngồi Trên Xe',
        steps: [DL.talk('to_dao', 'thanh_van', 'to_dao|Ta phải làm chưởng môn. Ta hai mươi tuổi, có chín mươi bảy đứa để nuôi và một cái kho cháy.', 'tan_kim|Bán chịu! Ghi sổ! Lãi... thôi khỏi lãi.', 'to_dao|Lão Kim mà nói câu đó thì chắc trời sắp sập thật.')]
    },
    mc5_1: {
        title: 'Muối Đổi Lấy Mái Nhà',
        steps: [
            DL.go('long_cung', 'narr|Long Cung cần người dẹp Dạ Xoa, trả bằng muối. Muối chở về Thanh Vân đổi được gỗ, gỗ lợp được chín cái mái.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5, 'narr|A Bản vẽ đáy biển. Kim Bất Hoán say sóng, thề từ nay chỉ bán hàng trên cạn.')
        ]
    },
    mc5_2: {
        title: 'Đêm Đốt Lửa Bên Đường',
        steps: [DL.talk('tan_kim', 'van_long', 'tan_kim|Hồi trẻ ta có thằng em. Nó phi thăng. Nó hứa lên đó tìm chỗ bán được giá rồi nhắn ta.', 'me|Nó nhắn chưa?', 'tan_kim|Ba mươi năm rồi. Ta đi khắp nơi bán hàng, thật ra là để ai có tin gì về trên đó thì ta nghe được đầu tiên.', 'narr|A Bản lặng lẽ vẽ thêm một người bên cạnh ô trống.')]
    },
    m07: {
        title: 'Mùa Đông Không Đi Được',
        steps: [
            DL.go('bang_phong', 'han_bang|Bốn mươi năm mới có xe lừa vào cốc của ta. Các ngươi lạc đường?', 'me|Không lạc. Bản đồ còn thiếu chỗ này.', 'han_bang|Thân ngươi đi khắp nơi mà hồn chưa theo kịp, nên mới không hợp thể được. Giết con rồng kia đi, rồi ngồi yên bảy ngày cho hồn về đủ.'),
            DL.boss('tuyet_long'),
            DL.gather('bang_phong', 6, 'Ngồi yên bảy ngày đợi hồn theo kịp', 'narr|Ngày thứ nhất hồn từ Vân Long về. Ngày thứ ba từ Đông Hải. Ngày thứ bảy, cả đứa trẻ năm xưa đẩy xe lừa cũng về tới nơi.', 'han_bang|Đủ rồi. Mang giúp ta cái tên này: đệ tử ta, phi thăng năm trăm năm trước. Ngươi đi nhiều, biết đâu gặp.')
        ]
    },
    mc6_0: {
        title: 'Danh Sách Gửi Tìm',
        steps: [DL.talk('tan_ban', 'van_long', 'narr|Mặt sau tấm bản đồ đã kín tên người: em trai lão Kim, đệ tử của tiên tử, bạn của chưởng môn. Ai ở chợ nghe chuyện cũng tới xin ghi thêm một dòng.', 'me|Bao nhiêu rồi?', 'narr|A Bản giơ ngón tay, rồi giơ thêm, rồi thôi không đếm nữa.')]
    },
    mc6_1: {
        title: 'Đường Vòng Qua Vực',
        steps: [
            DL.talk('to_dao', 'ma_uyen', 'to_dao|Ta cần một lối tắt để chặn Cốt Tướng ngay miệng vực. Bản đồ của các ngươi có không?', 'me|Có. Chỗ này vẽ hồi trốn nợ.'),
            DL.hunt('ma_uyen', 'Cốt Tướng', 5, 'narr|Áo giáp Cốt Tướng khắc cùng một dòng: "Xuống đây còn hơn lên trên." A Bản chép lại câu ấy vào ô trống, kèm một dấu hỏi.')
        ]
    },
    mc6_2: {
        title: 'Hai Tờ Giấy Trắng',
        steps: [DL.talk('to_dao', 'thanh_van', 'to_dao|Đây là mấy trang sổ phi thăng bị xé. Sau mỗi cái tên sư phụ đều vẽ một dấu hỏi.', 'narr|Ngươi đặt bản đồ cạnh cuốn sổ. Hai tờ giấy trống đúng một chỗ, mà do hai người chưa từng bàn với nhau.')]
    },
    m08: {
        title: 'Hỏi Đường Ma Quân',
        steps: [
            DL.go('ma_uyen', 'ma_quan|Cả thiên hạ xuống đây để giết ta. Ngươi xuống đây để... hỏi đường?', 'me|Trên kia có gì? Bản đồ của ta trống một ô.', 'ma_quan|Ha! Ba ngàn năm, câu hỏi đúng đầu tiên. Thắng ta rồi ta nói.'),
            DL.hunt('ma_uyen', 'Vực Ma', 5),
            DL.boss('ma_quan', 'ma_quan|Vẽ một cái hố vào đó. Sâu. Đông người. Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta...', 'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?', 'narr|A Bản cầm cục than, nhìn ô trống, rồi đặt than xuống. Nó không muốn vẽ thứ chưa ai thấy tận mắt.')
        ]
    },
    mc7_0: {
        title: 'Mép Tờ Giấy',
        steps: [DL.talk('dai_su', 'phi_thang', 'dai_su|Ngươi tới xem đài mà không định lên?', 'me|Ta tới xem mép giấy của mình.', 'dai_su|Giữ đài ba trăm năm, ai tới cũng nhìn lên. Ngươi là người đầu tiên hỏi đường xuống.')]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        steps: [DL.hunt('phi_thang', 'Lôi Thú', 5, 'tan_kim|Hạch sấm bán được giá... Ừ thì giữ lại cho ngươi độ kiếp. Ta chỉ nói là bán được giá thôi mà.')]
    },
    mc7_2: {
        title: 'Phiên Chợ Cuối Năm',
        steps: [DL.talk('tan_kim', 'van_long', 'tan_kim|Ngươi sắp đi thật rồi. Ta tính sổ: ngươi nợ ta ba lạng, ta nợ ngươi mười hai. Ta... ta không trả đâu.', 'me|Vì sao?', 'tan_kim|Trả hết rồi thì ngươi lấy cớ gì mà về?')]
    },
    m09: {
        title: 'Kiếp Đuổi Theo Xe Lừa',
        steps: [
            DL.gather('van_long', 8, 'Đổi hàng cả đời lấy đan độ kiếp', 'thuong_hoi|Lão Kim bán cả xe để mua đan cho ngươi, còn dặn ta đừng nói. Ta nhận tiền của lão rồi, nên giờ ta nói.'),
            DL.go('phi_thang', 'narr|Lôi vân kéo từ khắp bốn phương, mỗi đám mây từ một vùng ngươi đã đi qua.'),
            DL.boss('thien_kiep', 'mac|Sống à? Tốt. Vậy lên đi. Nhớ vẽ cho kỹ, lão muốn xem người ta thấy gì ở trên đó.')
        ]
    },
    mc8_0: {
        title: 'Không Còn Chỗ Lạ',
        steps: [DL.go('thanh_thuy', 'narr|Phàm Giới không còn chỗ nào ngươi chưa tới. Ngươi về lại nơi đầu tiên từng đẩy chiếc xe lừa.', 'narr|Vết bánh xe đã thành con đường. Có đứa bé đang đẩy hộ một ông lão lái buôn khác.')]
    },
    mc8_1: {
        title: 'Gia Tài Trên Lưng Lừa',
        steps: [
            DL.gather('van_long', 4, 'Mua lại chiếc xe cho lão Kim', 'thuong_hoi|Xe cũ, giá mới. Đùa thôi, lấy đi. Lão ấy đứng nhìn nó ngoài cửa ba ngày rồi.'),
            DL.choice('tan_ban', 'van_long', 'A Bản đặt trước mặt ngươi hai tấm bản đồ giống hệt nhau. Nó chỉ cho giữ một.', [
                ['Mang theo bản gốc', 'tan_map_take', ['narr|Bản có dấu chân lừa, có vết trà của chưởng môn. A Bản gật đầu: đi xa thì phải mang cái cũ.']],
                ['Để bản gốc lại, mang bản chép', 'tan_map_leave', ['narr|A Bản ôm bản gốc, viết chữ đầu tiên trong đời nó, rất xấu, ở góc giấy: "VỀ".']]
            ])
        ]
    },
    mc8_2: {
        title: 'Kể Chuyện Cho Người Dưới Mộ',
        steps: [DL.go('thanh_van', 'narr|Ngươi ngồi trước mộ chưởng môn, rót trà, kể chuyện biển, chuyện tuyết, chuyện con lừa. Kể tới ô trống thì ngừng.', 'to_dao|Lần sau tới kể nốt nhé.')]
    },
    m10: {
        title: 'Bước Vào Ô Trống',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Khách quen, đây là danh sách của Thanh Vân: một trăm lẻ ba cái tên. Gặp ai thì nhắn là ở nhà còn đợi.', 'tan_kim|Thằng em ta tên Kim Bất Tử. Tên xấu nhỉ. Nó mập, hay cười, bán gì cũng lỗ.'),
            DL.go('phi_thang', 'narr|Cột sáng xuyên qua mây. Dưới chân đài, một đứa trẻ câm giơ cao cục than, và một con lừa tên Trưởng Lão kêu to nhất đám.')
        ]
    }
});
