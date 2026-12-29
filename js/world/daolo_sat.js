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
        steps: [DL.talk('mac', 'thanh_thuy',
                
                'mac|Kẻ trả tiền cho chuyện hôm ấy đánh rơi túi bạc. Con giữ lại à?',
                'me|Hại người thì được trả tiền. Con hạ kẻ hại người thì sao không được?',
                'mac|Được chứ. Chỉ có điều tiền nào cũng có người trả. Lấy tiền thì nên nhìn mặt người trả.',
                'narr|Dưới đáy túi có một thẻ sắt đen: "Bảng Đen, Hắc Phong Trại."',
                'me|Thẻ này ai phát hả lão?',
                'mac|Lão quét lá chứ không phát thẻ. Nhưng ở trại ấy có một ông già giữ bảng. Con tới đó thì nhớ lời lão: nhìn mặt.',
                'me|Nhìn rồi thì sao ạ?',
                'mac|Rồi con khắc biết. Lão có phải thầy con đâu.',
                'narr|Ngươi cất cái thẻ vào ngực áo. Tới tối nó vẫn lạnh.')]
    },
    m02: {
        title: 'Bảng Đen', needsSide: [],
        steps: [
            DL.talk('sat_doan', 'hac_phong',
                'narr|Một ông già ngồi mài dao cạnh tấm ván đen, trên ván ghim kín giấy. Ông không ngẩng lên.',
                'sat_doan|Trại chủ chết rồi, trại này giờ vô chủ. Ngươi là đứa giết hắn? Nhỏ quá.',
                'me|Bảng Đen là gì?',
                'sat_doan|Ai muốn ai chết thì ghi tên lên, để tiền xuống. Ta giữ bảng, không giữ lương tâm. Muốn nhận việc thì dọn bọn thổ phỉ còn lại trong trại ta xem.',
                'me|Cái thẻ này ở trên người hắn.',
                'sat_doan|Có người đặt tiền thuê hắn xuống chỗ ngươi. Ai đặt thì ta không nói.',
                'me|Vì sao?',
                'sat_doan|Vì sẽ có ngày kẻ khác tới hỏi ta ai đặt phiếu ngươi.'),
            DL.hunt('hac_phong', 'Thổ Phỉ', 3,
                'narr|Tên thổ phỉ đầu tiên có nốt ruồi ở tai, môi nứt nẻ. Hắn hỏi xin ngụm nước, rồi mới rút dao.',
                'sat_doan|Gọn. Ngươi giết mà không cười, cũng không nôn. Loại đó sống được lâu.',
                'sat_doan|Nhớ cho kỹ: mỗi cái mạng để lại một sợi sát khí. Luyện được nó thì là tu vi. Không luyện được thì nó luyện ngươi.',
                'me|Luyện thế nào?'),
            DL.task('way_refine', 'Mở bảng Đạo lộ, luyện hóa sát khí một lần', () => openWay(), null,
                'narr|Sợi khí đỏ chui vào kinh mạch, nóng rát rồi nguội dần. Trong thoáng chốc, ngươi nghe được câu cuối cùng của kẻ đã chết.',
                'me|Hắn... vẫn đang xin nước.',
                'sat_doan|Thì nhớ lấy. Nhớ được thì nó đỡ ồn.',
                'narr|Đêm ấy ngươi để một bát nước cạnh cửa. Sáng ra bát vẫn đầy.')
        ]
    },
    mc1_0: {
        title: 'Cái Giường Của Trại Chủ',
        steps: [DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Phòng trại chủ cho ngươi. Trúc Cơ rồi, bọn dưới không đứa nào dám hé răng.',
                'me|Lão không sợ ta giết lão lấy cái bảng à?',
                'sat_doan|Ta chặt đầu cho quan phủ bốn mươi năm. Ai chết dưới tay ta cũng có án. Ngươi giết ta thì không có án, ngươi sẽ mất ngủ. Ta nhìn mắt là biết.',
                'me|Mắt ta làm sao?',
                'sat_doan|Kẻ giết quen thì mắt khô. Mắt ngươi còn ướt. Mà cũng sắp khô rồi.',
                'narr|Gầm giường có cái rương rỗng và một chiếc giày trẻ con. Hỏi cả trại, không ai nhớ của ai.',
                'me|Trên bảng còn mấy phiếu?',
                'sat_doan|Mười chín. Phiếu nào cũng có tiền, không phiếu nào có lý do. Khách không ghi, ta không hỏi.',
                'me|Ghi thêm một dòng thì mất gì?',
                'sat_doan|Mất khách.')]
    },
    mc1_1: {
        title: 'Phiếu Đầu Tiên',
        steps: [
            DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Phiếu số một: thợ săn họ Yến ở Vạn Mộc Lâm. Bảo là hắn bán người cho yêu thú. Có tiền đặt trước.',
                'me|Ai đặt?',
                'sat_doan|Bảng Đen không hỏi. Trên đường dọn luôn mấy con Mộc Yêu, có người trả thêm.',
                'me|Ông ta có nhà cửa gì không?',
                'sat_doan|Có. Đừng hỏi nữa. Hỏi thêm thì khó làm.',
                'narr|Túi bạc đặt trước thêu một đám mây đen. Ngươi thấy quen mắt, nhưng túi thì nặng.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3,
                'narr|Người thợ săn không chạy. Ông ta đứng chắn trước cửa nhà, tay cầm con dao cùn, và chỉ nói: "Đừng để con bé thấy."',
                'narr|Đao đã ra khỏi vỏ. Sau này ngươi nhớ mãi rằng lúc ấy mình có nghe thấy, mà tay không dừng.',
                'narr|Xong việc ngươi mới thấy trong sân có một cái ná trẻ con, và một đôi mắt sau khe cửa.',
                'narr|Sợi sát khí lần này không nóng. Nó lặng lẽ, nặng, và chỉ nói đúng một câu ấy.')
        ]
    },
    mc1_2: {
        title: 'Cái Bóng Sau Lưng',
        steps: [
            DL.talk('sat_yen', 'hac_phong',
                'narr|Ba ngày liền có người theo sau ngươi, giẫm gãy cành khô, ho, hắt hơi. Đến ngày thứ tư ngươi dừng lại.',
                'sat_yen|Ta theo ngươi để giết ngươi. Bao giờ ta đủ lớn thì ta giết.',
                'me|Cha ngươi có bán người cho yêu thú không?',
                'sat_yen|Cha ta dắt người lạc ra khỏi rừng! Ai nói với ngươi như thế?!',
                'me|Phiếu ghi thế.',
                'sat_yen|Phiếu là cái gì?',
                'me|Là tờ giấy để người ta trả tiền mà khỏi phải nói thẳng mặt ai.',
                'sat_yen|Vậy ai viết?',
                'narr|Ngươi không biết. Đó là lần đầu tiên câu ấy làm ngươi khó chịu.'),
            DL.choice('sat_yen', 'hac_phong', 'Con bé cầm con dao cùn của cha, tay run, mắt không chớp.', [
                ['Đưa cho nó con dao sắc hơn', 'sat_yen_blade', ['me|Dao đó cùn rồi. Lấy cái này. Muốn giết ta thì phải tập.', 'sat_yen|...Ngươi dạy ta à?', 'me|Ta nợ ngươi một mạng. Bao giờ đủ sức thì tới lấy.', 'narr|Nó giấu con dao cùn của cha vào ngực áo, rồi cầm con dao mới bằng cả hai tay.']],
                ['Đưa nó hết số bạc của phiếu', 'sat_yen_gold', ['sat_yen|Ta không lấy tiền này!', 'narr|Nó ném túi bạc xuống suối, rồi vẫn đi theo sau ngươi, cách đúng hai mươi bước.'], { reward: { hours: 1 } }]
            ])
        ]
    },
    m03: {
        title: 'Người Của Thanh Vân',
        steps: [
            DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Phiếu to: Thanh Lân Yêu Vương. Người đặt là một cô nương nội môn Thanh Vân, đặt bằng tiền riêng. Sư đệ cô ta bị cắn.',
                'me|Lần này ta sẽ hỏi trước.',
                'sat_doan|Hỏi rồi. Con rắn này thì đúng là đáng chết.',
                'sat_yen|Cha ta đuổi rắn hộ cả làng, có lấy của ai đồng nào đâu.',
                'me|Ngươi đi theo làm gì?',
                'sat_yen|Đi xem con rắn có làm hộ ta không.'),
            DL.hunt('vu_moc_lam', 'Thanh Lân Mãng', 3, 'narr|Lũ mãng con nằm khắp lối mòn, đuôi vắt lên những dải vải đỏ buộc trên cây. Ai đó từng đánh dấu đường cho người lạc.', 'sat_yen|Đừng có chém đứt mấy dải vải ấy.'),
            DL.boss('thanh_lan',
                'to_dao|Ngươi là người nhận phiếu? Tiền đây. Còn cái này thì không phải tiền.',
                'narr|Mũi kiếm của nàng dừng trước cổ ngươi.',
                'to_dao|Thợ săn họ Yến từng cứu ta trong khu rừng này. Ngươi giết ông ấy. Ta đã tìm ngươi hai tháng.',
                'me|Phiếu ghi ông ta bán người.',
                'to_dao|Vậy thì tìm kẻ ghi phiếu. Lần sau gặp, nếu ngươi chưa tìm ra, ta sẽ không hạ kiếm.',
                'narr|Nàng tra kiếm. Đi ngang bụi cây chỗ Yến Nhi nấp, nàng đặt xuống một gói bánh, không quay đầu.'),
            DL.boss('lang_phong_1',
                'lang_phong|Sư tỷ tha ngươi, ta thì không. Nhưng... kiếm khá. Không ai dạy mà được thế này?',
                'me|Kẻ địch dạy.',
                'lang_phong|Hay. Tông môn dạy ta mười năm phải biết dừng. Ngươi thì chẳng ai bắt dừng cả.',
                'lang_phong|Có hôm nào ta chán chuyện "biết dừng", ta sẽ tới hỏi ngươi.',
                'narr|Hắn nhìn đường sát khí quanh tay ngươi, và trong mắt hắn là sự thèm muốn.')
        ]
    },
    mc2_0: {
        title: 'Người Đặt Phiếu',
        steps: [DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Ngươi hỏi ai đặt phiếu họ Yến. Bốn mươi năm ta chưa phá lệ.',
                'me|Vậy hôm nay phá đi.',
                'sat_doan|(Mài thêm một lượt dao) Phá lệ rồi thì ta chỉ còn là lão già giữ tấm ván.',
                'me|Ta giết một người không đáng chết. Còn lão cầm tiền của kẻ nói dối.',
                'sat_doan|...Người đặt mặc áo đen, tay có mùi thuốc. Hắn đặt mười hai phiếu rồi, toàn những người hay đi lại ở Tử Vong Cốc. Ta cứ tưởng là thù riêng.',
                'me|Thù riêng với mười hai người à?',
                'sat_doan|Ừ. Ta có đếm, mà ta không nghĩ. Đếm thì dễ hơn.',
                'narr|Lão lật mặt sau tấm bảng. Mười hai vết gạch, thẳng hàng như nhau.',
                'me|Tử Vong Cốc đi lối nào?',
                'sat_doan|Qua Vạn Mộc Lâm, cứ chỗ nào hết tiếng chim thì rẽ.')]
    },
    mc2_1: {
        title: 'Mười Hai Phiếu',
        steps: [
            DL.go('tu_vong_coc',
                'narr|Cốc này không có chim. Dưới đất có dấu xe chở nặng, đi vào thì sâu, đi ra thì nông.',
                'sat_yen|Xe chở gì mà lún sâu thế?',
                'me|Chở người.',
                'sat_yen|Sao lúc ra lại nhẹ?',
                'narr|Ngươi không đáp. Nó vẫn đi cách hai mươi bước, nhưng bước mau hơn, sợ bị bỏ lại.'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3,
                'narr|Thi Khôi mặc áo đệ tử Thanh Vân. Những người bị ghi phiếu đều từng nhìn thấy chuyện này: thợ săn, người hái thuốc, một gã say rượu.',
                'me|Thẻ tên con nào cũng bị cạo, đóng đè một dấu đen.',
                'sat_yen|Cha ta cũng thấy. Ông kể ở nhà, rồi ba hôm sau ngươi tới.',
                'me|Phải.',
                'sat_yen|Vậy ta có tới hai người phải giết. Ngươi để sau.',
                'narr|Nó nhặt trong cỏ một cái điếu tre, phủi sạch, cất vào ngực áo. Gã say rượu ấy hay cho nó kẹo.')
        ]
    },
    mc2_2: {
        title: 'Kẻ Bị Truy Nã Gõ Cổng',
        steps: [DL.talk('to_dao', 'thanh_van',
                'to_dao|Một kẻ bị truy nã đi thẳng vào cổng Thanh Vân. Ngươi gan thật, hay là mệt rồi?',
                'me|Kẻ ghi phiếu mặc áo đen, tay mùi thuốc, là người của tông ngươi.',
                'to_dao|Hắc Bào Trưởng Lão... Ta nghi ông ta đã ba năm, mà không ai dám làm chứng.',
                'me|Mười hai người làm chứng đều chết cả rồi. Ta giết một.',
                'to_dao|Ngươi nói câu đó bằng giọng ấy, ta không biết nên thu kiếm hay không.',
                'me|Cứ chĩa đấy. Quanh đây có ai nghe không?',
                'to_dao|Cả cổng đang nghe. Nên ta phải nói to là sẽ chém ngươi.',
                'to_dao|(Nhỏ giọng) Dưới hầm đan có tiếng người. Ta là đệ tử, không có lệnh thì không được xuống.',
                'me|Ta thì không ai ra lệnh được.',
                'to_dao|Ừ. Vì thế ta mới nghe ngươi nói tới giờ này.',
                'narr|Lúc ngươi ra khỏi cổng, nàng vung kiếm chém đứt một vạt áo ngươi, cho đủ lệ bộ.')]
    },
    m04: {
        title: 'Đòi Lại Tiền Đặt',
        steps: [
            DL.gather('hac_phong', 2, 'Ghi một phiếu mới lên Bảng Đen',
                'sat_doan|Người bị ghi: Hắc Bào Trưởng Lão. Người đặt: ...là ngươi à? Tự đặt tự nhận, Bảng Đen chưa có lệ này.',
                'sat_yen|Ta góp nữa. Hai đồng.',
                'sat_doan|Hai đồng hai người đặt. Được, đủ lệ.',
                'me|Ghi cả lý do nữa.',
                'sat_doan|Bảng này có bao giờ...',
                'me|Lý do: mười hai người đã nhìn thấy xe của hắn.',
                'narr|Lão chấm mực, viết rất chậm. Bốn mươi năm nay lão mới phải viết một dòng dài như thế.',
                'narr|Hắc Bào biết tin trước cả khi mực khô. Đêm đó đàn sói của hắn kéo tới vây trại.'),
            DL.hunt('hac_phong', 'Hắc Lang', 3, 'sat_yen|Con đầu đàn để ta! ...Thôi, ngươi làm đi.', 'narr|Con sói cuối cùng ngã xuống. Ngoài cổng trại, có người áo đen vỗ tay ba tiếng, rất chậm.'),
            DL.boss('phan_do',
                'phan_do_say|Con dao ta mua... quay lại cắt tay ta... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...',
                'sat_yen|Người thứ nhất.',
                'narr|Nó xóa cái tên trên bảng bằng tay áo, rồi quay lại nhìn ngươi rất lâu.',
                'me|Người thứ hai đang đứng ngay đây.',
                'sat_yen|Ta biết. Cứ để đấy. Ta chưa đủ cao.',
                'to_dao|Dưới hầm còn mười một người thở được. Họ hỏi ai đặt phiếu, ta bảo có hai người góp, hết hai đồng.',
                'to_dao|Chưởng môn nhờ ta chuyển lời: tông môn nợ ngươi. Ta thì chưa quyết ngươi nợ ai.')
        ]
    },
    mc3_0: {
        title: 'Tiếng Người Trong Máu',
        steps: [
            DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Ngươi nói mớ. Đêm nào cũng nói bằng giọng của người khác.',
                'me|Mỗi sợi sát khí có một câu. Giờ có hơn trăm câu.',
                'sat_doan|Ta chặt đầu bốn mươi năm, mỗi năm đốt một nén hương. Ngươi không đốt hương thì phải trả bằng cách khác.',
                'me|Ta nói những gì?',
                'sat_doan|Nhiều nhất là xin nước. Mấy hôm nay con Yến để bát nước cạnh cửa ngươi đấy.',
                'me|Nó mong ta chết cơ mà.',
                'sat_doan|Nó bảo chết khát thì không tính.'),
            DL.task('way_refine', 'Luyện hóa sát khí, lần này nghe hết từng câu', () => openWay(), null, 'narr|Câu lặp lại nhiều nhất là "Đừng để con bé thấy."', 'narr|Luyện tới sợi ấy, ngươi dừng tay. Nó không chịu thành tu vi, chỉ nằm yên một chỗ, ngay dưới xương ức.', 'me|Vậy cứ ở đấy.')
        ]
    },
    mc3_1: {
        title: 'Trống Gọi Hồn', needsSide: [],
        steps: [
            DL.talk('to_dao', 'co_lac', 'to_dao|Ta không tới bắt ngươi. Ta tới thuê. Âm hồn ở đây đông quá, còn tông môn thì đang bận tang.', 'me|Giá?', 'to_dao|Ta quên chuyện ở rừng được một tháng.', 'sat_yen|(Từ xa) Ta thì không quên đâu đấy!', 'to_dao|Ta biết. Ta chỉ nói phần của ta.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4,
                'narr|Âm hồn lao vào ngươi rồi chững lại. Chúng nhận ra trong người ngươi có đồng loại.',
                'to_dao|Chúng thì thầm gì với ngươi thế?',
                'me|Hỏi chỗ ấy còn rộng không.',
                'to_dao|...Ngươi bảo sao?',
                'me|Bảo chật rồi, đừng vào.',
                'to_dao|Trống khắc dấu Ma Uyên. Kẻ mang nó tới đây mặc áo Thanh Vân. Lại là người của ta.')
        ]
    },
    mc3_2: {
        title: 'Vị Khách Đẹp Trai',
        steps: [DL.talk('thuong_hoi', 'van_long',
                'thuong_hoi|Lưu huỳnh gấp ba tháng này, khách là Lăng Phong ở Thanh Vân. Ta bán tin này cho ngươi vì hắn trả chậm.',
                'me|Hắn mua để làm gì?',
                'thuong_hoi|Không nói. Chở lên Xích Diệm, đổ xuống miệng núi. Từ dạo ấy ngọn núi cứ ho suốt.',
                'thuong_hoi|Hắn còn hỏi ta một chuyện lạ: "Sát khí thì mua ở đâu?"',
                'me|Ông trả lời sao?',
                'thuong_hoi|Ta bảo thứ ấy không ai bán, phải tự làm lấy. Hắn gật gù như vừa được chỉ đường.',
                'narr|Ngươi nhớ ánh mắt hắn nhìn tay mình hôm ở Vạn Mộc Lâm.',
                'me|Núi ho thì ai chịu?',
                'thuong_hoi|Phu than. Ba mươi người rồi. Vợ họ đang hỏi đường tới trại ngươi đấy.',
                'sat_yen|Họ hỏi ta. Ta chỉ đường rồi.')]
    },
    m05: {
        title: 'Lửa Không Biết Sợ',
        steps: [
            DL.go('xich_diem',
                'narr|Phiếu trên Bảng Đen: Địa Hỏa Ma Vương, đã giết ba mươi phu than. Người đặt là vợ của họ, gom từng đồng.',
                'sat_yen|Họ đứng ngoài trại từ sáng mà không dám vào. Có bà dắt theo ba đứa.',
                'me|Phiếu có lý do không?',
                'sat_yen|Có. Ta viết hộ. Ba mươi dòng.',
                'narr|Ngươi đi qua chỗ họ đứng, nhìn từng người một.'),
            DL.hunt('xich_diem', 'Hỏa Ma', 4, 'sat_yen|Lần này ta đứng cách mười bước được không? Hai mươi bước nóng quá.', 'me|Đứng gần ta mà mát là vì có người chết đấy.', 'sat_yen|Mát là được.', 'narr|Nó đứng cách ngươi mười bước, tóc cháy sém một lọn, không lùi.'),
            DL.boss('hoa_ma_vuong',
                'narr|Địa Hỏa Ma Vương tắt ngấm. Trong đống tro lăn ra ba mươi cái đèn đi than, cái nào cũng khắc tên.',
                'mac|Lão quét lá đi ngang thôi. Tiền phiếu này con trả lại cho mấy bà góa hả?',
                'me|Con nhìn mặt người trả tiền rồi.',
                'mac|Ừ. Nhìn rồi thì khó lấy. Cầm lấy ngọn lửa này.',
                'narr|Ba mươi cái đèn, ngươi đưa tận tay từng nhà. Một bà nhét cho ngươi củ khoai, không cho từ chối.',
                'me|Lão ăn không?',
                'mac|Để cho con bé. Nó đứng xa thế mà ngửi thấy rồi kia kìa.')
        ]
    },
    mc4_0: {
        title: 'Mười Bước',
        steps: [DL.talk('sat_yen', 'hac_phong',
                'sat_yen|Ta mười ba tuổi rồi. Đoạn Nha bảo dao của ta đã qua được cổ người thường.',
                'me|Còn ta?',
                'sat_yen|Ngươi vẫn còn xa lắm. Mà ngươi đừng chết trước đấy. Người khác giết ngươi thì ta tính với ai?',
                'me|Có ai đang định giết ta à?',
                'sat_yen|Sáu người đặt phiếu ngươi. Ta xé rồi.',
                'me|Xé phiếu là trái lệ.',
                'sat_yen|Mỗi phiếu có hai đồng. Rẻ quá, ta thấy bực.',
                'narr|Nó để lại trên bàn một bát cháo, không độc. Ngươi đã thử.',
                'sat_doan|Nó hỏi ta nấu cháo thì bao nhiêu muối. Ta bảo một nắm. Nó hỏi nắm tay của ai.',
                'narr|Nó đứng ngoài cửa sổ nhìn ngươi ăn hết bát, rồi bỏ đi, giẫm gãy đúng một cành khô.')]
    },
    mc4_1: {
        title: 'Con Hạc Và Bức Thư',
        steps: [
            DL.go('bang_phong',
                'narr|Phiếu lạ nhất từ trước tới nay: "Tìm một con hạc." Ký tên bằng dấu triện chưởng môn Thanh Vân.',
                'sat_yen|Việc này phải là cha ta làm mới đúng. Cha ta tìm gì cũng ra.',
                'me|Vậy ngươi dẫn đường đi.',
                'sat_yen|...Ta đi trước ngươi à?',
                'narr|Lần đầu tiên nó đi trước. Cứ mười bước nó lại ngoái lại, xem ngươi còn theo không.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4,
                'narr|Trên tuyết có một vệt lông trắng, được một quãng thì hết. Con hạc không còn nữa.',
                'narr|Trong bụng Tuyết Yêu còn nửa bức thư: "...nếu ta chết, hãy..."',
                'sat_yen|Hãy làm sao?',
                'me|Rách mất rồi.',
                'sat_yen|Nó giữ thư tới cùng đấy. Chôn nó đi.',
                'narr|Hai người đắp tuyết lên một nắm lông. Nó buộc vào đó một mẩu vải đỏ.')
        ]
    },
    mc4_2: {
        title: 'Một Đồng',
        steps: [DL.talk('chuong_mon', 'thanh_van',
                'chuong_mon|Con hạc nằm lại đó rồi à. Ta đoán thế. Nó theo ta sáu mươi năm.',
                'me|Thư ấy gửi cho ai?',
                'chuong_mon|Một bà bạn già ở trong cốc. Thôi, chuyện khác.',
                'chuong_mon|Bảng Đen nhận mọi phiếu, đúng không? Ta có một đồng.',
                'me|Một đồng thì mua được ai?',
                'chuong_mon|Có một kẻ cầm sổ. Hắn ghi tên những người phi thăng, và không ai trong số họ về. Ta không biết tên hắn, không biết hắn ở đâu. Chỉ biết ở trên đó.',
                'me|Phiếu này không ai nhận đâu.',
                'chuong_mon|Ta biết. Nên ta mới tìm kẻ không biết sợ. Cứ cầm lấy đồng tiền. Ta không vội.',
                'narr|Đồng tiền cũ, mòn nhẵn, còn ấm hơi tay. Ngươi không có túi nào đựng riêng một đồng, đành buộc vào cổ tay.',
                'chuong_mon|Buộc thế thì khó quên lắm đấy.')]
    },
    m06: {
        title: 'Hai Lời Mời',
        steps: [
            DL.talk('lang_phong', 'hac_phong',
                'lang_phong|Ta tới mời ngươi. Đêm nay Thanh Vân đổi chủ. Ngươi giết cho người ta trả tiền, sao không giết cho sướng tay một lần?',
                'me|Ngươi giết ai?',
                'lang_phong|Tất cả những kẻ từng bảo ta "đợi đi".',
                'me|Trong số đó có sư tỷ ngươi.',
                'lang_phong|Có. Có cả lão già đêm nào cũng để đèn đợi ta về. Ta ghét ngọn đèn ấy nhất.',
                'narr|Ngoài cổng trại, ma binh đứng kín con đường, không một tiếng động.'),
            DL.choice('lang_phong', 'hac_phong', 'Lăng Phong chìa tay. Quanh cổ tay hắn, ma khí đang bắt chước sát khí của ngươi, bắt chước rất vụng.', [
                ['Từ chối thẳng', 'sat_refuse', ['me|Ngươi muốn có sát khí mà chưa từng nghe nó nói gì. Về đi.', 'lang_phong|...Vậy gặp nhau ở quảng trường.', 'sat_yen|Đi thật à? Người ta có trả tiền đâu.', 'me|Trả rồi. Một đồng.']],
                ['Giả vờ nhận lời, đi cùng hắn vào trong', 'sat_trap', ['lang_phong|Biết ngay mà! Chúng ta cùng một loại.', 'sat_yen|(Rất khẽ) Ngươi mà đi thật thì đêm nay ta giết ngươi luôn.', 'me|Vậy thì đi sau ta hai mươi bước, cho chắc tay.', 'sat_yen|Mười.'], { rep: { ma_tu: 2 } }]
            ]),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Đứng chắn trước chín mươi bảy đệ tử Thanh Vân', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } },
                'to_dao|Kẻ ta truy nã bốn năm nay đang đứng quay lưng về phía ta. Ngươi có biết ta đâm được không?',
                'me|Biết.',
                'to_dao|...Bên trái để ta.',
                'sat_yen|Bên phải của ta! Đừng có nhìn, ta làm được!',
                'narr|Một đệ tử nhỏ hỏi người bên cạnh: áo đen kia là phe nào? Không ai trả lời được.'),
            DL.boss('lang_phong_2',
                'lang_phong|Vì sao tay ngươi đầy máu mà ngươi vẫn... vẫn còn là người...',
                'to_dao|Hắn chạy về Ma Uyên rồi. Chưởng môn... đã tọa hóa.',
                'chuong_mon|(Lời để lại) Đồng tiền đó... không cần trả lại đâu.',
                'me|Có cần người canh cửa không?',
                'to_dao|...Cần. Nhưng đứng ngoài thôi. Trong này là chỗ của người nhà.',
                'narr|Ngươi đứng ngoài cửa điện tới sáng. Yến Nhi ngủ gục cạnh cột, tay vẫn nắm con dao.')
        ]
    },
    mc5_0: {
        title: 'Lệnh Truy Nã Bị Gỡ',
        steps: [DL.talk('to_dao', 'thanh_van',
                'to_dao|Ta làm chưởng môn rồi. Việc đầu tiên ta làm là gỡ lệnh truy nã ngươi.',
                'me|Người họ Yến thì sao?',
                'to_dao|Cái đó không phải của ta để tha. Ngươi biết là của ai mà.',
                'me|Biết. Nó đang ngồi trên mái nhà cô đấy.',
                'to_dao|Ta cũng biết. Nó ăn hết đĩa mứt của ta rồi.',
                'to_dao|Các tông khác vẫn truy ngươi. Mùi trên người ngươi nặng lắm, ta che không nổi.',
                'me|Che làm gì. Ai tới thì ta tiếp.',
                'to_dao|Ta sợ đúng chỗ ấy. Mỗi kẻ tới là ngươi lại thêm một cái tên.',
                'narr|Nàng đưa ngươi tờ lệnh truy nã vừa bóc, mép còn dính hồ. Hình vẽ lông mày xếch ngược, trông rất hung.',
                'me|Ai vẽ mà xấu thế?',
                'to_dao|Ta. Hồi ấy ta đang giận.')]
    },
    mc5_1: {
        title: 'Phiếu Của Biển',
        steps: [
            DL.go('long_cung',
                'narr|Long Cung treo thưởng đầu Dạ Xoa phản loạn. Lão rùa đọc luật, nộp đủ năm cái đầu mới trả tiền.',
                'sat_yen|Đọc cả buổi mà chỉ có mỗi câu "chém đi" thôi à?',
                'narr|Lão rùa vuốt râu, bảo điều bốn mươi hai cấm hỏi lý do.',
                'me|Phải cấm thì chắc là có.',
                'sat_yen|Thế có điều nào cấm nghe không?',
                'narr|Lão rùa lật sách hồi lâu. Không có điều nào cấm nghe.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5,
                'narr|Tên Dạ Xoa cuối cùng hỏi: "Ngươi có biết bọn ta phản vì chuyện gì không?" Ngươi hạ đao xuống mà nghe.',
                'narr|Lương nợ ba năm, con cái phải đem cầm cho kho muối. Kể xong hắn hỏi ngươi còn chém nữa không.',
                'me|Để cái mũ giáp lại rồi đi đi. Lão rùa đếm mũ cũng thế.',
                'narr|Từ hôm đó Bảng Đen có luật mới, do ngươi viết bằng tay: "Phiếu phải ghi lý do. Lý do sai, người đặt trả thay."')
        ]
    },
    mc5_2: {
        title: 'Đêm Không Ngủ',
        steps: [DL.talk('sat_yen', 'hac_phong',
                'sat_yen|Ngươi lại không ngủ. Đứng lên. Tập với ta.',
                'me|Nửa đêm?',
                'sat_yen|Mệt thì mới ngủ được. Hồi cha ta mới chết, ta cũng làm thế. Tập với cái bóng của ngươi trên vách.',
                'me|Còn giờ thì ngươi ngủ được à?',
                'sat_yen|Nghe ngươi nói mớ ở vách bên thì ta ngủ. Đêm nào ngươi im ta lại phải dậy xem.',
                'me|Đêm nay họ gào.',
                'sat_yen|Kệ họ. Chân trái kìa! Ngươi lúc nào cũng hở chân trái!',
                'narr|Tới gà gáy thì nó thắng được một chiêu. Hai người ngồi thở, không ai nhắc tới chữ nhường.',
                'narr|Năm bước. Từ khi nào nó chỉ còn đứng cách ngươi có năm bước?',
                'sat_yen|Đồng tiền ấy đừng tháo ra nhé. Nghe nó kêu là ta biết ngươi ở đâu.')]
    },
    m07: {
        title: 'Sát Khí Đóng Băng',
        steps: [
            DL.go('bang_phong',
                'han_bang|Dừng ở đó. Ta là Hàn Băng, cốc này của ta. Ngươi mang một trăm mấy chục người chết vào đây, họ làm tuyết bẩn hết rồi.',
                'me|Ta không hợp thể được. Cứ hợp là họ gào lên.',
                'han_bang|Vì ngươi luyện họ như luyện củi. Giết con rồng ngoài kia đi, rồi ngồi xuống xin lỗi từng người một.',
                'me|Xin lỗi thì họ có về được đâu.',
                'han_bang|Không. Nhưng họ sẽ biết ngươi đã thôi gọi họ bằng một con số.',
                'narr|Nàng nhìn đồng tiền ở cổ tay ngươi, nhận ra nó, và không hỏi.'),
            DL.boss('tuyet_long', 'me|Trên cổ nó có vòng. Tiên tử nuôi nó à?', 'han_bang|Nuôi từ lúc nó bằng con mèo. Rồi nó lớn, và quên mất ai cho nó ăn.', 'han_bang|Phải có người làm việc này. Ta chần chừ ba trăm năm rồi.'),
            DL.gather('bang_phong', 6, 'Ngồi trong băng, gọi tên từng người',
                'narr|Người thứ nhất ngươi không biết tên. Ngươi tả: nốt ruồi ở tai, môi nứt, hay khát.',
                'sat_yen|(Ngoài cửa hang) Tới cha ta chưa?',
                'narr|Người thứ hai mươi ba. Ngươi gọi đủ họ tên ông. Bên ngoài nó đứng dậy, nghe cho hết, rồi lại ngồi xuống.',
                'han_bang|Bảy ngày, một trăm bốn mươi hai cái tên. Có người ngươi không biết tên thì tả mặt. Đủ rồi.',
                'narr|Sát khí vẫn ở đó, nhưng im. Lần đầu tiên nó giống một bầy đi cùng, không phải một bầy bám theo.',
                'han_bang|Về đi. Lần sau tới thì mang ít người thôi.')
        ]
    },
    mc6_0: {
        title: 'Con Số Của Hàn Băng',
        steps: [DL.talk('han_bang', 'bang_phong',
                'han_bang|Ngươi đếm người chết giỏi hơn ai hết. Đếm giúp ta: ba mươi hai đệ tử phi thăng, số thư nhận được là không.',
                'me|Có người trả ta một đồng để tìm kẻ ghi sổ đó.',
                'han_bang|Vậy ta góp thêm một đồng.',
                'me|Người cuối cùng đi từ bao giờ?',
                'han_bang|Năm trăm năm trước. Nó hứa tới nơi sẽ thả xuống cho ta một bông tuyết làm tin. Ta thì sống ở chỗ ngày nào cũng có tuyết.',
                'me|...Tiên tử có nhận ra bông nào không?',
                'han_bang|Mấy năm đầu bông nào ta cũng nhìn. Giờ tuyết rơi thì ta đóng cửa.',
                'narr|Đồng tiền của nàng lạnh buốt. Buộc cạnh đồng kia, hai đồng chạm nhau, kêu một tiếng.',
                'me|Phiếu phải có lý do.',
                'han_bang|Ghi là: ta muốn biết nên khóc hay nên mắng.')]
    },
    mc6_1: {
        title: 'Quân Tiên Phong Của Vực',
        steps: [
            DL.talk('to_dao', 'ma_uyen',
                'to_dao|Các tông phái người chặn miệng vực. Không ai chịu đứng cạnh ngươi.',
                'me|Ngươi thì sao?',
                'to_dao|Ta đang đứng đây còn gì.',
                'sat_yen|Ta cũng đứng đây mà.',
                'narr|Cách đó trăm bước, ba trăm người chính đạo đứng túm lại, kiếm chĩa xuống vực, mắt thì nhìn ngươi.'),
            DL.hunt('ma_uyen', 'Cốt Tướng', 5, 'narr|Cốt Tướng cuối cùng quỳ một gối trước ngươi, như chào một vị tướng. Áo giáp nó khắc: "Xuống đây còn hơn lên trên."', 'me|Nghe như lời rủ.', 'to_dao|Rủ ai?', 'me|Rủ kẻ sắp phi thăng.', 'sat_yen|Trên kia có cái gì mà xuống dưới này còn hơn?')
        ]
    },
    mc6_2: {
        title: 'Hai Đồng Mười Bảy',
        steps: [DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Tin ngươi nhận phiếu "kẻ cầm sổ" lan khắp nơi. Mười bảy nhà có người phi thăng tới góp mỗi nhà một đồng.',
                'sat_doan|Cộng với chưởng môn, với tiên tử là mười chín đồng. Phiếu rẻ nhất mà đông người đặt nhất đời ta.',
                'narr|Ngươi xâu mười chín đồng tiền thành một chuỗi, đeo vào cổ tay cầm đao.',
                'me|Ai góp sau cùng?',
                'sat_doan|Bà cụ bán nước ngoài chợ. Con trai bà lên đó trăm năm rồi. Bà nhờ ta ghi: hỏi nó có lạnh không.',
                'me|Lão có góp không?',
                'sat_doan|Giữ bảng thì không được đặt. Nhưng sợi dây xâu tiền là của vợ ta đấy.',
                'sat_yen|Ta không góp. Ngươi còn chưa trả xong phiếu của ta.',
                'me|Xếp hàng à?',
                'sat_yen|Ừ. Ta đứng đầu.')]
    },
    m08: {
        title: 'Lời Mời Của Ma Quân',
        steps: [
            DL.go('ma_uyen',
                'narr|Cửa vực không có lính canh. Chỉ có hai cái ghế đá kê đối diện nhau, một cái phủ đầy bụi.',
                'ma_quan|Ta để ngỏ cửa vực đợi ngươi. Sát khí thuần như thế, ngồi ghế của ta vừa lắm.',
                'me|Có người đặt phiếu ông không?',
                'ma_quan|Cả Phàm Giới. Nhưng ta hỏi lại: có ai đặt phiếu kẻ bắt người lên mỏ chưa?',
                'me|Chưa. Vì chưa ai biết tên hắn.',
                'ma_quan|Ta cũng không biết. Ta chỉ biết đào một cái hố, ai rơi xuống thì hắn không với tới.',
                'me|Lăng Phong cũng rơi xuống đấy.',
                'ma_quan|Nó nhảy. Nhảy thì ta đỡ sao kịp.'),
            DL.hunt('ma_uyen', 'Vực Ma', 5, 'narr|Vực Ma tràn lên từ dưới chân, con nào cũng còn mang áo của một tông môn nào đó.', 'ma_quan|Đừng đụng vào đứa nhỏ! Đánh thằng đeo tiền ấy!'),
            DL.boss('ma_quan',
                'ma_quan|Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta... À, chuỗi tiền kia. Còn chỗ cho một đồng nữa không?',
                'me|Phiếu phải có lý do.',
                'ma_quan|Ghi là: vì hắn mà ta phải thành thế này.',
                'narr|Trong tay hắn có một đồng tiền rất cũ. Đồng thứ hai mươi.',
                'sat_yen|Buộc vào đi. Ta giữ đầu dây cho.',
                'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?',
                'me|Vì câu cuối của hắn, ta chưa cãi được.')
        ]
    },
    mc7_0: {
        title: 'Người Giữ Đài',
        steps: [DL.talk('dai_su', 'phi_thang',
                'dai_su|Sát khí nặng vậy mà cũng đòi lên trời? Sấm sẽ đánh ngươi gấp rưỡi người thường.',
                'me|Đại sư giữ đài ba trăm năm, có thấy ai xuống chưa?',
                'dai_su|...Chưa một ai.',
                'me|Đại sư có muốn góp một đồng không?',
                'dai_su|Ta giữ đài cho người ta lên. Góp vào chuỗi ấy thì khác nào nhận là ba trăm năm nay ta tiễn nhầm.',
                'me|Đại sư cứ nghĩ đi. Ta còn phải tập chịu sét.',
                'dai_su|Đừng đứng gần cột đá. Đừng đeo sắt. Đừng... Ngươi có nghe không đấy?',
                'sat_yen|Hắn có nghe ai bao giờ. Đại sư nói với ta đây này.',
                'narr|Nó lấy than ghi từng điều lên vạt áo. Tới điều thứ chín thì hết vạt.',
                'dai_su|Con bé này là gì của ngươi?',
                'me|Chủ nợ.')]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        steps: [DL.hunt('phi_thang', 'Lôi Thú', 5,
                'narr|Lôi Thú trên đài to bằng cái nhà. Sét chạy dọc sống đao, và trăm mấy giọng nói trong người ngươi cùng kêu lên.',
                'me|Im. Để ta chịu.',
                'narr|Lần đầu tiên họ nghe lời.',
                'sat_yen|Điều thứ hai: không đeo sắt! Chuỗi tiền kìa!',
                'me|Tiền đồng chứ có phải sắt đâu.',
                'dai_su|Đồng còn tệ hơn!',
                'narr|Con thú cuối cùng cụp đuôi chạy, lông cháy khét. Đại sư nhìn chuỗi tiền còn nguyên, rồi thò tay vào ống tay áo.',
                'dai_su|Đồng của ta đây. Đồng thứ hai mốt. Lý do cứ ghi: lần nào ta cũng chúc họ "đi mạnh khỏe".',
                'me|Cảm ơn đại sư.',
                'dai_su|Bớt giết đi trước ngày độ kiếp, để sát khí nguội xuống. Con bé, ghi điều ấy vào!',
                'sat_yen|Hết vạt áo rồi! Ta ghi lên tay áo hắn vậy.')]
    },
    mc7_2: {
        title: 'Bảng Đen Đổi Chủ',
        steps: [DL.talk('sat_doan', 'hac_phong',
                'sat_doan|Ta già rồi, cất dao thôi. Bảng Đen ta để lại cho Yến Nhi.',
                'me|Nó mới mười tám.',
                'sat_doan|Ta bắt đầu năm mười sáu. Nhưng nó xóa hết bảng cũ rồi. Bây giờ người ta ghi lên đó tên trẻ lạc, trâu mất, và nhà nào cần người lợp mái.',
                'me|Lão chịu thế à?',
                'sat_doan|Tuần trước có người đặt tìm con trâu tên Mít. Cả trại đi tìm. Bốn mươi năm cầm rìu, ta chưa bao giờ được ai ôm chầm lấy như hôm ấy.',
                'sat_yen|Trâu nó ôm đấy chứ. Người thì cảm ơn thôi.',
                'me|Còn phiếu nào tiền to không?',
                'sat_yen|Có. Lợp mái đình. Ngươi cao, ngươi trèo.',
                'narr|Đoạn Nha treo cây rìu lên vách, lưỡi quay vào trong, rồi thắp nén hương của năm nay.',
                'sat_doan|Nó trả lương ta nửa cái bánh mỗi ngày. Bốn mươi năm ăn lộc quan phủ, chưa bữa nào ngon thế.')]
    },
    m09: {
        title: 'Kiếp Đánh Người Có Án',
        steps: [
            DL.gather('van_long', 8, 'Mua đan độ kiếp bằng tiền sạch',
                'thuong_hoi|Lần đầu thấy ngươi trả tiền mà không dính gì trên đó. Ta bớt cho một phần.',
                'me|Tiền lợp mái với tìm trâu.',
                'thuong_hoi|Ba tháng mà được từng này thôi à? Giá của ngươi ngày trước...',
                'me|Ta biết giá ngày trước.',
                'narr|Lão chủ hiệu gói đan xong, bỏ thêm một gói gừng, bảo sét đánh xong hay lạnh bụng.'),
            DL.go('phi_thang',
                'narr|Lôi vân đỏ như máu. Trong từng tiếng sấm có tiếng của từng người ngươi đã gọi tên.',
                'sat_yen|Điều thứ nhất: đừng đứng gần cột đá.',
                'me|Cả cái đài này là cột đá.',
                'sat_yen|...Thì ngươi cứ nhớ thế. Đại sư bắt ta đứng xa. Không phải ta sợ đâu.',
                'narr|Dưới bậc đài có người tới xem. Có người tới mong ngươi chết. Có hai bà góa ở Xích Diệm mang theo khoai.'),
            DL.boss('thien_kiep',
                'narr|Sét gọi từng cái tên. Ngươi đáp hộ từng người. Tới tầng thứ chín thì hết tên, sét khựng lại giữa trời một nhịp, rồi mới đánh.',
                'mac|Sống à? Tốt. Trời đánh con hết sổ rồi, còn lại là sổ của người.',
                'me|Sổ ấy dài lắm lão ạ.',
                'mac|Thì trả dần. Sân này lão quét có hôm nào xong đâu.',
                'sat_yen|Ngươi còn sống! ...Ừ, thì phải thế chứ. Ta có nói là lo đâu.')
        ]
    },
    mc8_0: {
        title: 'Không Bước',
        intro: DL.say(
            'narr|Sáng ấy không có tiếng cành khô gãy. Ngươi ngoái lại, hai mươi bước, mười bước, năm bước. Không thấy ai.',
            'sat_doan|Nó dậy từ canh tư mài dao. Ta hỏi mài làm gì, nó bảo hôm nay đúng ngày.',
            'me|Ngày gì?',
            'sat_doan|Giỗ cha nó. Ra đi. Nó đợi ngoài cổng trại.'),
        steps: [
            DL.choice('sat_yen', 'hac_phong', 'Yến Nhi đứng ngay trước mặt ngươi, không còn bước nào ở giữa. Con dao năm xưa nằm trên cổ ngươi. "Hôm nay ta đủ sức rồi."', [
                ['Đứng yên', 'sat_debt_paid', ['narr|Lưỡi dao đi một đường rất mỏng. Một lọn tóc rơi xuống.', 'sat_yen|Cha ta lấy lại từng này. Phần còn lại, ngươi mang lên trời mà trả cho những người khác.', 'me|Những người ấy đông lắm.', 'sat_yen|Thì sống cho lâu vào.']],
                ['Hỏi: "Ngươi có chắc không?"', 'sat_debt_kept', [
                'sat_yen|Không! Mười năm rồi, ngày nào ta cũng chắc, sao hôm nay lại không!',
                'narr|Nó khóc. Con dao rơi xuống. Ngươi nhặt lên, chùi sạch, trả lại vào tay nó.',
                'sat_yen|Cha ta bảo đừng để ta thấy. Ta thấy rồi. Ta thấy cả ngươi mười năm nay nữa.',
                'me|Vậy cứ giữ dao. Món nợ còn đó.']]
            ])
        ],
        outro: DL.say('narr|Hai người đi về trại. Nó không đi trước, cũng không đi sau.', 'sat_yen|Đói rồi. Hôm nay ngươi nấu.')
    },
    mc8_1: {
        title: 'Chia Của',
        steps: [DL.gather('van_long', 4, 'Gửi tiền cho những nhà trong một trăm bốn mươi hai cái tên',
                'sat_yen|Nhà thứ chín mươi tư dọn đi rồi, ta hỏi được chỗ mới. Nhà thứ bốn mươi không còn ai, gửi cho người trông mộ.',
                'me|Ngươi hỏi ra hết à?',
                'sat_yen|Ta dắt người lạc mà. Nhà lạc thì cũng thế.',
                'thuong_hoi|Một trăm bốn mươi hai nhà, không nhà nào ghi người gửi. Có nhà ném tiền ra đường. Có nhà nhặt.',
                'me|Mấy nhà ném?',
                'thuong_hoi|Bảy. Có bà nhặt lên, phủi sạch, rồi ném lại lần nữa cho trúng mặt người đưa.',
                'me|Năm nào cũng đưa. Bà ấy muốn ném mấy lần thì ném.',
                'narr|Có một nhà gửi trả một chiếc giày trẻ con. Ngươi lấy chiếc ở gầm giường trại chủ ra đặt cạnh. Vừa đủ đôi.',
                'sat_yen|Nhà ấy ở đâu?',
                'me|Không ghi. Chỉ biết ở gần Tử Vong Cốc. Mai ta tự đi hỏi.')]
    },
    mc8_2: {
        title: 'Mộ Người Thợ Săn',
        steps: [DL.go('vu_moc_lam',
                'narr|Ngôi mộ sạch cỏ. Ai đó vẫn dắt người lạc ra khỏi rừng: những dải vải đỏ buộc trên cây, buộc thấp, vừa tầm tay một đứa bé năm xưa.',
                'sat_yen|Ta buộc đấy, từ hồi mười một tuổi. Giờ với cao được rồi mà vẫn buộc thấp.',
                'me|Vì sao?',
                'sat_yen|Người lạc hay là trẻ con.',
                'narr|Ngươi buộc thêm một dải nữa, rồi ngồi đó tới tối.',
                'me|(Với nấm mộ) Con bé có thấy. Ta xin lỗi.',
                'narr|Sợi sát khí dưới xương ức khẽ động, rồi nằm yên.',
                'sat_yen|Cha ta nói gì thế?',
                'me|Vẫn câu ấy.',
                'sat_yen|...Có một câu mà dặn mãi.')]
    },
    m10: {
        title: 'Phiếu Cuối Ở Phàm Giới',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Đồng thứ hai mươi hai đây. Của Thanh Vân.',
                'me|Ngươi thật sự tin ta tìm ra kẻ cầm sổ à?',
                'to_dao|Ta đuổi theo ngươi mười năm. Ta biết ngươi đã nhận phiếu thì đi tới đâu.',
                'me|Lý do?',
                'to_dao|Ba ngàn bốn trăm hai mươi mốt người trong sổ phi thăng Thanh Vân. Sau tên nào sư phụ ta cũng vẽ một dấu hỏi.',
                'me|Dài đấy.',
                'to_dao|Luật phải ghi lý do là của ngươi mà.',
                'narr|Nàng tự tay buộc đồng tiền vào dây, thắt hai nút. Ngón tay nàng dính mực, không dính máu.'),
            DL.go('phi_thang',
                'sat_yen|Điều thứ mười: lên đó đừng hỏi thẳng. Điều mười một: đừng đánh người đầu tiên gặp.',
                'me|Ta nhớ rồi.',
                'sat_yen|Ngươi chẳng nhớ đâu. Rồi ta cũng lên. Ngươi cứ đi trước hai mươi bước đi.',
                'dai_su|Đi mạnh... Thôi, ta không chúc nữa.',
                'narr|Ngươi đếm đủ hai mươi bước tới giữa đài rồi ngoái lại. Nó giơ con dao cùn của cha lên vẫy.',
                'narr|Cột sáng xuyên qua mây. Người ta kể đó là lần đầu có kẻ phi thăng mà tay còn cầm một chuỗi tiền đồng, như đi đòi nợ.')
        ]
    }
});
