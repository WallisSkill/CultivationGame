/* ===========================================================
   ĐẠO LỘ — SÁT ĐẠO, Hồi I.
   Kẻ săn thưởng ở Hắc Phong Trại. Đoạn Nha giữ Bảng Đen; Yến Nhi là con của người ngươi giết nhầm;
   Tô Thanh Dao là người đuổi bắt. Xương sống: ai trả tiền cho Bảng Đen.
=========================================================== */
Object.assign(NPCS, {
    sat_doan: { name: 'Đoạn Nha', title: 'Người giữ Bảng Đen, từng là đao phủ', look: NPC_LOOK('m', 5, '#4a4a4a', '#3a2a2a', { beard: true, weapon: 'axe', weaponColor: '#8c8c96' }) },
    sat_yen: { name: 'Yến Nhi', title: 'Đứa trẻ theo sau lưng ngươi với một con dao', look: NPC_LOOK('f', 3, '#1b1b22', '#6b3a3a', { weapon: 'sword', weaponColor: '#c9c9d6', eyes: '#3a2a1a' }) }
});

Object.assign(WAY_STORY.sat, {
    mc0_2: {
        title: 'Giá Của Một Cái Đầu',
        steps: [DL.talk('mac', 'thanh_thuy', 'mac|Túi bạc trên xác hắn, ngươi giữ lại à?', 'me|Hắn giết người thì được trả tiền. Con giết hắn thì sao không được?', 'mac|Được chứ. Chỉ có điều tiền nào cũng có người trả. Lấy tiền thì nên nhìn mặt người trả.', 'narr|Dưới đáy túi có một thẻ sắt đen: "Bảng Đen, Hắc Phong Trại."')]
    },
    m02: {
        title: 'Bảng Đen', needsSide: [],
        steps: [
            DL.talk('sat_doan', 'hac_phong', 'sat_doan|Trại chủ chết rồi, trại này giờ vô chủ. Ngươi là đứa giết hắn? Nhỏ quá.', 'me|Bảng Đen là gì?', 'sat_doan|Ai muốn ai chết thì ghi tên lên, để tiền xuống. Ta giữ bảng, không giữ lương tâm. Muốn nhận việc thì dọn bọn thổ phỉ còn lại trong trại ta xem.'),
            DL.hunt('hac_phong', 'Thổ Phỉ', 3, 'sat_doan|Gọn. Ngươi giết mà không cười, cũng không nôn. Loại đó sống được lâu.', 'sat_doan|Nhớ cho kỹ: mỗi cái mạng để lại một sợi sát khí. Luyện được nó thì là tu vi. Không luyện được thì nó luyện ngươi.'),
            DL.task('way_refine', 'Mở bảng Đạo lộ, luyện hóa sát khí một lần', () => openWay(), null, 'narr|Sợi khí đỏ chui vào kinh mạch, nóng rát rồi nguội dần. Trong thoáng chốc, ngươi nghe được câu cuối cùng của kẻ đã chết.')
        ]
    },
    mc1_0: {
        title: 'Cái Giường Của Trại Chủ',
        steps: [DL.talk('sat_doan', 'hac_phong', 'sat_doan|Phòng trại chủ cho ngươi. Trúc Cơ rồi, bọn dưới không dám ý kiến.', 'me|Lão không sợ ta giết lão lấy cái bảng à?', 'sat_doan|Ta chặt đầu cho quan phủ bốn mươi năm. Ai chết dưới tay ta cũng có án. Ngươi giết ta thì không có án, ngươi sẽ mất ngủ. Ta nhìn mắt là biết.')]
    },
    mc1_1: {
        title: 'Phiếu Đầu Tiên',
        steps: [
            DL.talk('sat_doan', 'hac_phong', 'sat_doan|Phiếu số một: thợ săn họ Yến ở Vạn Mộc Lâm. Bảo là hắn bán người cho yêu thú. Có tiền đặt trước.', 'me|Ai đặt?', 'sat_doan|Bảng Đen không hỏi. Trên đường dọn luôn mấy con Mộc Yêu, có người trả thêm.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3, 'narr|Người thợ săn không chạy. Ông ta đứng chắn trước cửa nhà, tay cầm con dao cùn, và chỉ nói: "Đừng để con bé thấy."', 'narr|Xong việc ngươi mới thấy trong sân có một cái ná trẻ con, và một đôi mắt sau khe cửa.')
        ]
    },
    mc1_2: {
        title: 'Cái Bóng Sau Lưng',
        steps: [
            DL.talk('sat_yen', 'hac_phong', 'narr|Ba ngày liền có người theo sau ngươi, giẫm gãy cành khô, ho, hắt hơi. Đến ngày thứ tư ngươi dừng lại.', 'sat_yen|Ta theo ngươi để giết ngươi. Bao giờ ta đủ lớn thì ta giết.', 'me|Cha ngươi có bán người cho yêu thú không?', 'sat_yen|Cha ta dắt người lạc ra khỏi rừng! Ai nói với ngươi như thế?!'),
            DL.choice('sat_yen', 'hac_phong', 'Con bé cầm con dao cùn của cha, tay run, mắt không chớp.', [
                ['Đưa cho nó con dao sắc hơn', 'sat_yen_blade', ['me|Dao đó cùn rồi. Lấy cái này. Muốn giết ta thì phải tập.', 'sat_yen|...Ngươi dạy ta à?', 'me|Ta nợ ngươi một mạng. Bao giờ đủ sức thì tới lấy.']],
                ['Đưa nó hết số bạc của phiếu', 'sat_yen_gold', ['sat_yen|Ta không lấy tiền này!', 'narr|Nó ném túi bạc xuống suối, rồi vẫn đi theo sau ngươi, cách đúng hai mươi bước.'], { reward: { hours: 1 } }]
            ])
        ]
    },
    m03: {
        title: 'Người Của Thanh Vân',
        steps: [
            DL.talk('sat_doan', 'hac_phong', 'sat_doan|Phiếu to: Thanh Lân Yêu Vương. Người đặt là một tiểu tỷ nội môn Thanh Vân, đặt bằng tiền riêng. Sư đệ cô ta bị cắn.', 'me|Lần này ta sẽ hỏi trước.', 'sat_doan|Hỏi rồi. Con rắn này thì đúng là đáng chết.'),
            DL.hunt('vu_moc_lam', 'Thanh Lân Mãng', 3),
            DL.boss('thanh_lan', 'to_dao|Ngươi là người nhận phiếu? Tiền đây. Còn cái này thì không phải tiền.', 'narr|Mũi kiếm của nàng dừng trước cổ ngươi.', 'to_dao|Thợ săn họ Yến từng cứu ta trong khu rừng này. Ngươi giết ông ấy. Ta đã tìm ngươi hai tháng.', 'me|Phiếu ghi ông ta bán người.', 'to_dao|Vậy thì tìm kẻ ghi phiếu. Lần sau gặp, nếu ngươi chưa tìm ra, ta sẽ không hạ kiếm.'),
            DL.boss('lang_phong_1', 'lang_phong|Sư tỷ tha ngươi, ta thì không. Nhưng... kiếm khá. Không ai dạy mà được thế này?', 'me|Kẻ địch dạy.', 'lang_phong|Hay. Tông môn dạy ta mười năm phải biết dừng. Ngươi thì chẳng ai bắt dừng cả.', 'narr|Hắn nhìn đường sát khí quanh tay ngươi, và trong mắt hắn là sự thèm muốn.')
        ]
    },
    mc2_0: {
        title: 'Kẻ Trả Tiền Mặt',
        steps: [DL.talk('sat_doan', 'hac_phong', 'sat_doan|Ngươi hỏi ai đặt phiếu họ Yến. Bốn mươi năm ta chưa phá lệ.', 'me|Vậy hôm nay phá đi.', 'sat_doan|...Người đặt mặc áo đen, tay có mùi thuốc. Hắn đặt mười hai phiếu rồi, toàn những người hay đi lại ở Tử Vong Cốc. Ta cứ tưởng là thù riêng.')]
    },
    mc2_1: {
        title: 'Mười Hai Phiếu',
        steps: [
            DL.go('tu_vong_coc', 'narr|Cốc này không có chim. Dưới đất có dấu xe chở nặng, đi vào thì sâu, đi ra thì nông.'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3, 'narr|Thi Khôi mặc áo đệ tử Thanh Vân. Những người bị ghi phiếu đều từng nhìn thấy chuyện này: thợ săn, người hái thuốc, một gã say rượu.', 'sat_yen|Cha ta cũng thấy. Ông kể ở nhà, rồi ba hôm sau ngươi tới.', 'me|Phải.', 'sat_yen|Vậy ta có tới hai người phải giết. Ngươi để sau.')
        ]
    },
    mc2_2: {
        title: 'Hai Mươi Bước',
        steps: [DL.talk('to_dao', 'thanh_van', 'to_dao|Một kẻ bị truy nã đi thẳng vào cổng Thanh Vân. Ngươi gan thật, hay là mệt rồi?', 'me|Kẻ ghi phiếu mặc áo đen, tay mùi thuốc, là người của tông ngươi.', 'to_dao|Hắc Bào Trưởng Lão... Ta nghi ông ta đã ba năm, mà không ai dám làm chứng.', 'me|Mười hai người làm chứng đều chết cả rồi. Ta giết một.', 'to_dao|Ngươi nói câu đó bằng giọng ấy, ta không biết nên thu kiếm hay không.')]
    },
    m04: {
        title: 'Đòi Lại Tiền Đặt',
        steps: [
            DL.gather('hac_phong', 2, 'Ghi một phiếu mới lên Bảng Đen', 'sat_doan|Người bị ghi: Hắc Bào Trưởng Lão. Người đặt: ...là ngươi à? Tự đặt tự nhận, Bảng Đen chưa có lệ này.', 'sat_yen|Ta góp nữa. Hai đồng.', 'sat_doan|Hai đồng hai người đặt. Được, đủ lệ.', 'narr|Hắc Bào biết tin trước cả khi mực khô. Đêm đó đàn sói của hắn kéo tới vây trại.'),
            DL.hunt('hac_phong', 'Hắc Lang', 3, 'narr|Con sói cuối cùng ngã xuống. Ngoài cổng trại, có người áo đen vỗ tay ba tiếng, rất chậm.'),
            DL.boss('phan_do', 'phan_do_say|Con dao ta mua... quay lại cắt tay ta... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...', 'sat_yen|Người thứ nhất.', 'narr|Nó xóa cái tên trên bảng bằng tay áo, rồi quay lại nhìn ngươi rất lâu.', 'to_dao|Chưởng môn nhờ ta chuyển lời: tông môn nợ ngươi. Ta thì chưa quyết ngươi nợ ai.')
        ]
    },
    mc3_0: {
        title: 'Tiếng Người Trong Máu',
        steps: [
            DL.talk('sat_doan', 'hac_phong', 'sat_doan|Ngươi nói mớ. Đêm nào cũng nói bằng giọng của người khác.', 'me|Mỗi sợi sát khí có một câu. Giờ có hơn trăm câu.', 'sat_doan|Ta chặt đầu bốn mươi năm, mỗi năm đốt một nén hương. Ngươi không đốt hương thì phải trả bằng cách khác.'),
            DL.task('way_refine', 'Luyện hóa sát khí, lần này nghe hết từng câu', () => openWay(), null, 'narr|Câu lặp lại nhiều nhất là "Đừng để con bé thấy."')
        ]
    },
    mc3_1: {
        title: 'Trống Gọi Hồn', needsSide: [],
        steps: [
            DL.talk('to_dao', 'co_lac', 'to_dao|Ta không tới bắt ngươi. Ta tới thuê. Âm hồn ở đây đông quá, còn tông môn thì đang bận tang.', 'me|Giá?', 'to_dao|Ta quên chuyện ở rừng được một tháng.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4, 'narr|Âm hồn lao vào ngươi rồi chững lại. Chúng nhận ra trong người ngươi có đồng loại.', 'to_dao|Trống khắc dấu Ma Uyên. Kẻ mang nó tới đây mặc áo Thanh Vân. Lại là người của ta.')
        ]
    },
    mc3_2: {
        title: 'Khách Hàng Đẹp Trai',
        steps: [DL.talk('thuong_hoi', 'van_long', 'thuong_hoi|Lưu huỳnh gấp ba tháng này, khách là Lăng Phong ở Thanh Vân. Ta bán tin này cho ngươi vì hắn trả chậm.', 'thuong_hoi|Hắn còn hỏi ta một chuyện lạ: "Sát khí thì mua ở đâu?"')]
    },
    m05: {
        title: 'Lửa Không Biết Sợ',
        steps: [
            DL.go('xich_diem', 'narr|Phiếu trên Bảng Đen: Địa Hỏa Ma Vương, đã giết ba mươi phu than. Người đặt là vợ của họ, gom từng đồng.'),
            DL.hunt('xich_diem', 'Hỏa Ma', 4, 'sat_yen|Lần này ta đứng cách mười bước được không? Hai mươi bước nóng quá.'),
            DL.boss('hoa_ma_vuong', 'mac|Lão quét lá đi ngang thôi. Tiền phiếu này ngươi trả lại cho mấy bà góa hả?', 'me|Con nhìn mặt người trả tiền rồi.', 'mac|Ừ. Nhìn rồi thì khó lấy. Cầm lấy ngọn lửa này.')
        ]
    },
    mc4_0: {
        title: 'Mười Bước',
        steps: [DL.talk('sat_yen', 'hac_phong', 'sat_yen|Ta mười ba tuổi rồi. Đoạn Nha bảo dao của ta đã qua được cổ người thường.', 'me|Còn ta?', 'sat_yen|Ngươi vẫn còn xa lắm. Mà ngươi đừng chết trước đấy. Người khác giết ngươi thì ta tính với ai?', 'narr|Nó để lại trên bàn một bát cháo, không độc. Ngươi đã thử.')]
    },
    mc4_1: {
        title: 'Con Hạc Và Bức Thư',
        steps: [
            DL.go('bang_phong', 'narr|Phiếu lạ nhất từ trước tới nay: "Tìm một con hạc." Ký tên bằng dấu triện chưởng môn Thanh Vân.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4, 'narr|Trong bụng Tuyết Yêu còn nửa bức thư: "...nếu ta chết, hãy..."')
        ]
    },
    mc4_2: {
        title: 'Một Đồng',
        steps: [DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Bảng Đen nhận mọi phiếu, đúng không? Ta có một đồng.', 'me|Một đồng thì mua được ai?', 'chuong_mon|Có một kẻ cầm sổ. Hắn ghi tên những người phi thăng, và không ai trong số họ về. Ta không biết tên hắn, không biết hắn ở đâu. Chỉ biết ở trên đó.', 'me|Phiếu này không ai nhận đâu.', 'chuong_mon|Ta biết. Nên ta mới tìm kẻ không biết sợ. Cứ cầm lấy đồng tiền. Ta không vội.')]
    },
    m06: {
        title: 'Hai Lời Mời',
        steps: [
            DL.talk('lang_phong', 'hac_phong', 'lang_phong|Ta tới mời ngươi. Đêm nay Thanh Vân đổi chủ. Ngươi giết cho người ta trả tiền, sao không giết cho sướng tay một lần?', 'me|Ngươi giết ai?', 'lang_phong|Tất cả những kẻ từng bảo ta "đợi đi".'),
            DL.choice('lang_phong', 'hac_phong', 'Lăng Phong chìa tay. Quanh cổ tay hắn, ma khí đang bắt chước sát khí của ngươi, bắt chước rất vụng.', [
                ['Từ chối thẳng', 'sat_refuse', ['me|Ngươi muốn có sát khí mà chưa từng nghe nó nói gì. Về đi.', 'lang_phong|...Vậy gặp nhau ở quảng trường.']],
                ['Giả vờ nhận lời, đi cùng hắn vào trong', 'sat_trap', ['lang_phong|Biết ngay mà! Chúng ta cùng một loại.', 'sat_yen|(Rất khẽ) Ngươi mà đi thật thì đêm nay ta giết ngươi luôn.'], { rep: { ma_tu: 2 } }]
            ]),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Đứng chắn trước chín mươi bảy đệ tử Thanh Vân', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } }, 'to_dao|Kẻ ta truy nã hai năm đang đứng quay lưng về phía ta. Ngươi có biết ta đâm được không?', 'me|Biết.', 'to_dao|...Bên trái để ta.'),
            DL.boss('lang_phong_2', 'lang_phong|Vì sao tay ngươi đầy máu mà ngươi vẫn... vẫn còn là người...', 'to_dao|Hắn chạy về Ma Uyên rồi. Chưởng môn... đã tọa hóa.', 'chuong_mon|(Lời để lại) Đồng tiền đó... không cần trả lại đâu.')
        ]
    },
    mc5_0: {
        title: 'Lệnh Truy Nã Bị Gỡ',
        steps: [DL.talk('to_dao', 'thanh_van', 'to_dao|Ta làm chưởng môn rồi. Việc đầu tiên ta làm là gỡ lệnh truy nã ngươi.', 'me|Người họ Yến thì sao?', 'to_dao|Cái đó không phải của ta để tha. Ngươi biết là của ai mà.', 'to_dao|Các tông khác vẫn truy ngươi. Mùi trên người ngươi nặng lắm, ta che không nổi.')]
    },
    mc5_1: {
        title: 'Phiếu Của Biển',
        steps: [
            DL.go('long_cung', 'narr|Long Cung treo thưởng đầu Dạ Xoa phản loạn. Lão rùa đọc luật, nộp đủ năm cái đầu mới trả tiền.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5, 'narr|Tên Dạ Xoa cuối cùng hỏi: "Ngươi có biết bọn ta phản vì chuyện gì không?" Ngươi hạ đao xuống mà nghe.', 'narr|Từ hôm đó Bảng Đen có luật mới, do ngươi viết bằng tay: "Phiếu phải ghi lý do. Lý do sai, người đặt trả thay."')
        ]
    },
    mc5_2: {
        title: 'Đêm Không Ngủ',
        steps: [DL.talk('sat_yen', 'hac_phong', 'sat_yen|Ngươi lại không ngủ. Đứng lên. Tập với ta.', 'me|Nửa đêm?', 'sat_yen|Mệt thì mới ngủ được. Hồi cha ta mới chết, ta cũng làm thế. Tập với cái bóng của ngươi trên vách.', 'narr|Năm bước. Từ khi nào nó chỉ còn đứng cách ngươi có năm bước?')]
    },
    m07: {
        title: 'Sát Khí Đóng Băng',
        steps: [
            DL.go('bang_phong', 'han_bang|Dừng ở đó. Ngươi mang một trăm mấy chục người chết vào cốc của ta, họ làm tuyết bẩn hết rồi.', 'me|Ta không hợp thể được. Cứ hợp là họ gào lên.', 'han_bang|Vì ngươi luyện họ như luyện củi. Giết con rồng ngoài kia đi, rồi ngồi xuống xin lỗi từng người một.'),
            DL.boss('tuyet_long'),
            DL.gather('bang_phong', 6, 'Ngồi trong băng, gọi tên từng người', 'han_bang|Bảy ngày, một trăm bốn mươi hai cái tên. Có người ngươi không biết tên thì tả mặt. Đủ rồi.', 'narr|Sát khí vẫn ở đó, nhưng im. Lần đầu tiên nó giống một bầy đi cùng, không phải một bầy bám theo.')
        ]
    },
    mc6_0: {
        title: 'Con Số Của Hàn Băng',
        steps: [DL.talk('han_bang', 'bang_phong', 'han_bang|Ngươi đếm người chết giỏi hơn ai hết. Đếm giúp ta: ba mươi hai đệ tử phi thăng, số thư nhận được là không.', 'me|Có người trả ta một đồng để tìm kẻ ghi sổ đó.', 'han_bang|Vậy ta góp thêm một đồng.')]
    },
    mc6_1: {
        title: 'Quân Tiên Phong Của Vực',
        steps: [
            DL.talk('to_dao', 'ma_uyen', 'to_dao|Các tông phái người chặn miệng vực. Không ai chịu đứng cạnh ngươi.', 'me|Ngươi thì sao?', 'to_dao|Ta đang đứng đây còn gì.'),
            DL.hunt('ma_uyen', 'Cốt Tướng', 5, 'narr|Cốt Tướng cuối cùng quỳ một gối trước ngươi, như chào một vị tướng. Áo giáp nó khắc: "Xuống đây còn hơn lên trên."')
        ]
    },
    mc6_2: {
        title: 'Hai Đồng Mười Bảy',
        steps: [DL.talk('sat_doan', 'hac_phong', 'sat_doan|Tin ngươi nhận phiếu "kẻ cầm sổ" lan khắp nơi. Mười bảy nhà có người phi thăng tới góp mỗi nhà một đồng.', 'sat_doan|Cộng với chưởng môn, với tiên tử là mười chín đồng. Phiếu rẻ nhất mà đông người đặt nhất đời ta.', 'narr|Ngươi xâu mười chín đồng tiền thành một chuỗi, đeo vào cổ tay cầm đao.')]
    },
    m08: {
        title: 'Lời Mời Của Ma Quân',
        steps: [
            DL.go('ma_uyen', 'ma_quan|Ta để ngỏ cửa vực đợi ngươi. Sát khí thuần như thế, ngồi ghế của ta vừa lắm.', 'me|Có người đặt phiếu ông không?', 'ma_quan|Cả Phàm Giới. Nhưng ta hỏi lại: có ai đặt phiếu kẻ bắt người lên mỏ chưa?'),
            DL.hunt('ma_uyen', 'Vực Ma', 5),
            DL.boss('ma_quan', 'ma_quan|Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta... À, chuỗi tiền kia. Còn chỗ cho một đồng nữa không?', 'narr|Trong tay hắn có một đồng tiền rất cũ. Đồng thứ hai mươi.', 'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?')
        ]
    },
    mc7_0: {
        title: 'Người Giữ Đài',
        steps: [DL.talk('dai_su', 'phi_thang', 'dai_su|Sát khí nặng vậy mà cũng đòi lên trời? Sấm sẽ đánh ngươi gấp rưỡi người thường.', 'me|Đại sư giữ đài ba trăm năm, có thấy ai xuống chưa?', 'dai_su|...Chưa một ai.', 'me|Đại sư có muốn góp một đồng không?')]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        steps: [DL.hunt('phi_thang', 'Lôi Thú', 5, 'dai_su|Đồng của ta đây. Đồng thứ hai mốt. Ngươi nên bớt giết đi trước ngày độ kiếp, để sát khí nguội xuống.')]
    },
    mc7_2: {
        title: 'Lời Của Kẻ Đã Chết',
        steps: [DL.talk('sat_doan', 'hac_phong', 'sat_doan|Ta già rồi, cất dao thôi. Bảng Đen ta để lại cho Yến Nhi.', 'me|Nó mới mười tám.', 'sat_doan|Ta bắt đầu năm mười sáu. Nhưng nó xóa hết bảng cũ rồi. Bây giờ người ta ghi lên đó tên trẻ lạc, trâu mất, và nhà nào cần người lợp mái.')]
    },
    m09: {
        title: 'Kiếp Đánh Người Có Án',
        steps: [
            DL.gather('van_long', 8, 'Mua đan độ kiếp bằng tiền sạch', 'thuong_hoi|Lần đầu thấy ngươi trả tiền mà không dính gì trên đó. Ta bớt cho một phần.'),
            DL.go('phi_thang', 'narr|Lôi vân đỏ như máu. Trong từng tiếng sấm có tiếng của từng người ngươi đã gọi tên.'),
            DL.boss('thien_kiep', 'mac|Sống à? Tốt. Trời đánh ngươi hết sổ rồi, còn lại là sổ của người.')
        ]
    },
    mc8_0: {
        title: 'Không Bước',
        steps: [
            DL.choice('sat_yen', 'hac_phong', 'Yến Nhi đứng ngay trước mặt ngươi, không còn bước nào ở giữa. Con dao ngươi cho năm xưa nằm trên cổ ngươi. "Hôm nay ta đủ sức rồi."', [
                ['Đứng yên', 'sat_debt_paid', ['narr|Lưỡi dao đi một đường rất mỏng. Một lọn tóc rơi xuống.', 'sat_yen|Cha ta lấy lại từng này. Phần còn lại, ngươi mang lên trời mà trả cho những người khác.']],
                ['Hỏi: "Con có chắc không?"', 'sat_debt_kept', ['sat_yen|Không! Mười năm rồi, ngày nào ta cũng chắc, sao hôm nay lại không!', 'narr|Nó khóc. Con dao rơi xuống. Ngươi nhặt lên, chùi sạch, trả lại vào tay nó.']]
            ])
        ]
    },
    mc8_1: {
        title: 'Chia Của',
        steps: [DL.gather('van_long', 4, 'Gửi tiền cho những nhà trong một trăm bốn mươi hai cái tên', 'thuong_hoi|Một trăm bốn mươi hai nhà, không nhà nào ghi người gửi. Có nhà ném tiền ra đường. Có nhà nhặt.')]
    },
    mc8_2: {
        title: 'Mộ Người Thợ Săn',
        steps: [DL.go('vu_moc_lam', 'narr|Ngôi mộ sạch cỏ. Ai đó vẫn dắt người lạc ra khỏi rừng: những dải vải đỏ buộc trên cây, buộc thấp, vừa tầm tay một đứa bé năm xưa.', 'narr|Ngươi buộc thêm một dải nữa, rồi ngồi đó tới tối.')]
    },
    m10: {
        title: 'Phiếu Cuối Ở Phàm Giới',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Đồng thứ hai mươi hai đây. Của Thanh Vân.', 'me|Ngươi thật sự tin ta tìm ra kẻ cầm sổ à?', 'to_dao|Ta đuổi theo ngươi mười năm. Ta biết ngươi đã nhận phiếu thì đi tới đâu.'),
            DL.go('phi_thang', 'narr|Cột sáng xuyên qua mây. Người ta kể đó là lần đầu có kẻ phi thăng mà tay còn cầm một chuỗi tiền đồng, như đi đòi nợ.')
        ]
    }
});
