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
        intro: DL.say(
            'narr|Chuyện đêm trước chưa ai kịp dọn. Lão quét lá vẫn quét, thứ gì rơi xuống cũng gom chung vào một đống.'),
        steps: [DL.talk('mac', 'thanh_thuy',
            'mac|Ngươi định đi đâu?',
            'me|Con chưa biết. Đi rồi biết.',
            'mac|Giày buộc xong từ lúc nào thế kia? Sốt ruột à?',
            'me|Con sợ nghĩ thêm một lát thì lại không dám đi nữa.',
            'mac|Ừ. Lão từng thấy có người ngồi vẽ đường suốt ba mươi năm, vẽ đẹp lắm. Chết ngay trên ngưỡng cửa nhà mình.',
            'me|Vậy con cứ đi, tới đâu thì nhớ tới đó?',
            'mac|Nhớ thì hay quên. Kiếm ai biết ghi mà đi cùng.',
            'mac|Kẻ hỏi đường thì tới nơi, kẻ không hỏi thì tới nhiều nơi. Có lão lái buôn mắc xe dưới dốc Hắc Phong, đứng mắng con lừa từ sáng. Ra đẩy hộ một tay.')],
        outro: DL.say(
            'narr|Tiếng người mắng lừa vọng từ chân dốc Hắc Phong lên tới tận sân. Con lừa kêu lại, giọng to hơn.')
    },
    m02: {
        title: 'Con Lừa Tên Trưởng Lão', needsSide: [],
        intro: DL.say(
            'narr|Dưới dốc Hắc Phong, một chiếc xe hai bánh nằm nghiêng. Một ông béo đang đẩy đằng sau, một con lừa đang ngồi đằng trước.'),
        steps: [
            DL.talk('tan_kim', 'hac_phong',
            'tan_kim|Đẩy! Đẩy nữa! Trưởng Lão, ngươi có đi không thì bảo! ...Ơ, chào tiểu ca. Trưởng Lão là tên con lừa. Lần nào ta mắng nó ngoài chợ, đệ tử tông môn cũng nhìn ta trừng trừng.',
            'narr|Con lừa quay lại nhìn ngươi, ngáp, rồi đứng dậy kéo xe đi ba bước cho có.',
            'me|Xe này chở gì mà nặng thế?',
            'tan_kim|Chở nợ. Thổ phỉ Hắc Phong giữ mất nửa xe hàng của ta. Lấy về được thì chia đôi.',
            'tan_kim|Ta là Kim Bất Hoán. Bất Hoán nghĩa là không đổi, mà ta bán gì cũng cho đổi. Cha mẹ đặt tên thật khổ.',
            'me|Sao ông không vào đòi lại hàng?',
            'tan_kim|Ta vào rồi! Chúng bảo ta để lại nốt cái áo. Ngươi có gậy, ngươi vào trước đi, ta đứng sau ta... ta đếm hàng.'),
            DL.hunt('hac_phong', 'Thổ Phỉ', 3,
            'tan_kim|Chia đôi: ngươi bốn, ta sáu. Phần lẻ là của Trưởng Lão.',
            'narr|Trong trại không còn trại chủ, bọn còn lại đang chia nhau mấy bao muối. Kim Bất Hoán đếm hàng thật, đếm rất to.',
            'me|Thế là ba phần rồi.',
            'tan_kim|Ngươi biết tính! Đi với ta đi. Ta đang thiếu người biết tính mà không biết cãi.',
            'me|Ông định đi đâu?',
            'tan_kim|Chỗ nào có người thiếu cái gì đó thì ta tới. Tức là chỗ nào cũng được.',
            'narr|Trong đống hàng có cái bàn tính bé tí, thiếu ba hạt. Lão nhét vội vào ngực áo khi thấy ngươi nhìn.'),
            DL.task('way_place', 'Lên đường, đặt chân tới một vùng khác', () => setWorldView('map'), null,
            'narr|Đất lạ dưới chân có một nhịp khác. Ngươi đứng im nghe, và kinh mạch tự tìm lấy nhịp ấy. Hóa ra đi cũng là tu.',
            'tan_kim|Đứng ngẩn ra đó làm gì? Chỗ này không mua không bán được đâu.',
            'me|Chỗ này thở khác chỗ kia, ông có thấy không?',
            'tan_kim|Ta thấy cái bụng ta kêu khác. Đi, tới Vân Long ăn mì. Trưởng Lão cũng ăn mì.')
        ]
    },
    mc1_0: {
        title: 'Đứa Trẻ Vẽ Bằng Than',
        steps: [DL.talk('tan_ban', 'van_long',
            'narr|Ở góc chợ Vân Long có đứa bé ngồi vẽ bằng than lên nền đá. Ngươi nhận ra con suối, cái cầu gãy, cả hòn đá ngươi vấp hôm qua.',
            'narr|Có người giẫm lên một góc hình. Nó không ngẩng lên, đợi người ta đi qua, rồi vẽ lại đúng vệt vừa mất.',
            'me|Em đi hết những chỗ này rồi à?',
            'narr|Nó lắc đầu, chỉ vào tai: nó nghe người đi chợ kể rồi vẽ lại. Nó chưa ra khỏi thành bao giờ.',
            'me|Nghe kể mà vẽ được tới từng hòn đá?',
            'narr|Nó nhìn giày ngươi, thấy mũi giày rách, rồi chấm thêm một chấm cạnh hòn đá. Chấm đó là ngươi, đang ngã.',
            'tan_kim|Tên nó là A Bản. Cả chợ không ai biết nó con nhà ai. Cho bánh thì ăn, hỏi thì cười.',
            'tan_kim|Bản đồ này mà bán... khoan, đừng nhìn ta như thế. Ta định nói là cho nó lên xe.',
            'me|Lên xe thì nó ngồi đâu?',
            'tan_kim|Ngồi trên bao gạo. Trưởng Lão kéo được nó, chứ kéo thêm lương tâm của ta thì chịu.')],
        outro: DL.say(
            'narr|Đứa bé phủi than trên váy, nhặt mẩu bánh ăn dở, rồi trèo lên bao gạo như đã hẹn từ trước. Con lừa không phản đối.')
    },
    mc1_1: {
        title: 'Hàng Của Khách Quen',
        intro: DL.say(
            'tan_kim|Vạn Mộc Lâm có nấm giải độc, hái về bán ở Vân Long lãi gấp ba. Nhớ kỹ: nấm đẹp thì chớ có hái.'),
        steps: [
            DL.talk('to_dao', 'vu_moc_lam',
            'narr|Giữa rừng có một cô nương áo xanh ngồi xổm, bới từng gốc cây. Bên cạnh là cái giỏ gần như không có gì.',
            'to_dao|Các ngươi là người bán linh thảo? Tông ta trả giá gấp rưỡi, với điều kiện không hỏi vì sao cần nhiều thuốc giải độc thế.',
            'tan_kim|Khách không cho hỏi là khách quý!',
            'me|Nhiều thế này thì nhà cô nương phải có mấy chục người trúng độc.',
            'to_dao|Ta vừa bảo là không hỏi.',
            'narr|Nàng nói nhẹ thôi, nhưng ngón tay đang đếm nấm thì đếm nhầm, phải đếm lại từ đầu.',
            'to_dao|Trong này có Mộc Yêu. Ta trả thêm phần đó.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3,
            'to_dao|Hàng tốt. Tháng sau ta lại tới. Mà đứa bé kia đang vẽ... kho thuốc của tông ta à?',
            'tan_kim|Tiểu thư cho xin cái tên để ghi sổ. Khách không tên thì lần sau ta tính giá khách lạ.',
            'to_dao|Tô Thanh Dao. Đừng ghi. Có hỏi thì cứ bảo bán cho một bà già.',
            'narr|A Bản lật úp tờ giấy lại, huýt sáo.',
            'me|Khách này trả tiền mà cứ như đi ăn trộm.')
        ]
    },
    mc1_2: {
        title: 'Tin Đồn Đầu Tiên',
        intro: DL.say(
            'narr|Chợ Vân Long lúc tắt đèn mới đông. Người bán tin đồn ngồi thành một dãy dưới chân tường, trước mặt không bày gì cả.',
            'tan_kim|Ngươi đứng gần đây cho ta mượn cái mặt hiền. Họ thấy mặt ta là nói thách.'),
        steps: [
            DL.task('way_rumor', 'Tới thành, mở bảng Đạo lộ, mua một tin đồn', () => openWay(), null,
            'tan_kim|Mười tin thì bốn tin là bẫy. Khôn thì mua tin rẻ, khôn nữa thì xem mắt người bán.',
            'me|Mắt người bán tin này thế nào?',
            'tan_kim|Hắn đeo băng bịt cả hai mắt. Ta chịu.',
            'me|Thế ông vẫn trả tiền à?',
            'tan_kim|Trả chứ. Hắn bịt mắt mà biết ta béo, thì chắc là có tài thật.',
            'narr|A Bản ngồi vẽ từng người bán tin. Vẽ tới người bịt mắt, nó vẽ đôi mắt đang mở, nhìn sang quầy thuốc của Tô Thanh Dao.',
            'me|Em bảo hắn không mù?',
            'narr|Nó gật. Lúc ngươi quay lại thì chỗ ngồi ấy đã trống. Trên đất còn một sợi vải đen, thêu mây.',
            'tan_kim|...Đám mây này ta từng thấy rồi. Trên túi bạc của bọn Hắc Phong. Thôi, mai mình bán thuốc sớm rồi đi.')
        ]
    },
    m03: {
        title: 'Xe Hàng Bị Rắn Nuốt',
        steps: [
            DL.talk('tan_kim', 'van_long',
            'tan_kim|Trời ơi là trời! Thanh Lân Yêu Vương nuốt nguyên xe thuốc của khách quen! Nuốt cả bánh xe!',
            'me|Trưởng Lão đâu?',
            'tan_kim|Nó đá con rắn một cái rồi chạy về trước. Nó khôn hơn cả ta với ngươi.',
            'to_dao|Trong xe là thuốc của bốn mươi người đang nằm liệt. Bốn mươi cái giường, ta đếm mỗi sáng.',
            'me|Cô nương trả tiền rồi mà. Để bọn ta lấy lại.',
            'tan_kim|(Kéo tay áo ngươi) Đó là Yêu Vương! Vương! Ngươi có biết chữ ấy đắt cỡ nào không?',
            'me|Lúc nãy ông còn khóc cái bánh xe.',
            'tan_kim|...Bánh xe ấy bằng gỗ táo.'),
            DL.hunt('vu_moc_lam', 'Thanh Lân Mãng', 3,
            'narr|A Bản nhặt vảy rắn rơi dọc đường, đặt lên bản đồ từng cái một. Mười hai cái vảy xếp thành một đường thẳng tới hang.',
            'tan_kim|Con bé này mà lớn lên đi đòi nợ thì ta hết đường trốn.'),
            DL.boss('thanh_lan',
            'to_dao|Ta dẫn mười người đi giết nó, tới nơi thấy khách quen của mình đang mổ bụng rắn tìm... bánh xe?',
            'narr|Bánh xe nguyên vẹn, chỉ hơi nhớt. Trong bụng rắn còn có một thẻ đệ tử Thanh Vân, chữ trên thẻ bị cạo tới trơ gỗ.',
            'to_dao|(Cầm lấy cái thẻ, nắm chặt) Cái này ta giữ. Các ngươi coi như chưa thấy.',
            'tan_kim|Thuốc còn nguyên bình! Hàng nhà ta gói kỹ lắm! Đi, giao tận cổng Thanh Vân!'),
            DL.go('thanh_van',
            'narr|Quảng trường Thanh Vân rộng tới mức Trưởng Lão đứng lại ngắm. Bình thuốc được khiêng vào hết, không ai mời các ngươi ngồi.',
            'lang_phong|Bọn bán dạo mà giết được Yêu Vương? Chắc là nó đau bụng sẵn. Lên đài, ta thử.',
            'to_dao|Lăng Phong sư huynh, họ là khách.',
            'lang_phong|Khách thì ở quầy. Yêu Vương thì ta đã xin đi giết từ tháng trước, chưởng môn không cho.',
            'me|Thắng thì được gì?',
            'lang_phong|...Được cái gì là sao?'),
            DL.boss('lang_phong_1',
            'lang_phong|Kiếm pháp của ngươi chẳng ra môn phái nào cả!',
            'me|Mỗi chợ học một chiêu.',
            'lang_phong|(Nhặt kiếm lên, nhìn vết mẻ rất lâu) Mười năm ta tập một bài. Ngươi đi chợ.',
            'tan_kim|Thắng rồi! Có ai mua kiếm mẻ không? ...Thôi, ta hỏi vậy thôi.',
            'chuong_mon|Thú vị. Tiểu hữu, lần sau tới giao thuốc thì ghé uống trà. Ta thích nghe chuyện đường xa.')
        ],
        outro: DL.say(
            'narr|Xuống núi, A Bản vẽ Thanh Vân: đủ cổng, đủ bậc, đủ cây tùng. Ở góc sân nó vẽ một người đứng một mình, cầm thanh kiếm mẻ.')
    },
    mc2_0: {
        title: 'Chén Trà Đường Xa',
        intro: DL.say(
            'tan_kim|Trà của chưởng môn thì uống. Hỏi chuyện làm ăn thì để ta. Hỏi chuyện đường sá thì để ngươi. Hỏi giá thì cả hai cùng ho.'),
        steps: [DL.talk('chuong_mon', 'thanh_van',
            'chuong_mon|Kể ta nghe đi, tiểu hữu đã tới những đâu?',
            'narr|Lão chưởng môn tự rót trà. Chén nào cũng mẻ, chén mẻ nhiều nhất lão giữ cho mình.',
            'me|Mười chín nơi. Chỗ xa nhất là một cái giếng ở Vạn Mộc Lâm, thả đá xuống không nghe tiếng.',
            'chuong_mon|Cả đời ta chỉ nghe kể về cái giếng ấy. Ngươi thả mấy hòn?',
            'me|Bốn. Hòn thứ tư thì có tiếng ai bảo thôi.',
            'narr|Ngươi kể tới khuya. A Bản trải bản đồ ra bàn. Chưởng môn nhìn rất lâu vào góc trên bên phải, nơi giấy còn trắng.',
            'chuong_mon|Phi Thăng Đài. Vì sao chỗ này trống?',
            'me|Vì chưa ai lên đó mà quay về kể.',
            'chuong_mon|Tông ta năm nào cũng có người đi lên cái đài đó. Trống đánh, hoa tung. Rồi hết.',
            'chuong_mon|...Ta cũng có một cuốn sổ trống đúng chỗ ấy.',
            'narr|A Bản chấm ngón tay vào nước trà, vẽ một dấu hỏi lên mặt bàn. Lão nhìn nó, rồi lấy tay áo lau đi thật nhanh.')],
        outro: DL.say(
            'chuong_mon|Lần sau mang theo bản đồ nữa nhé. Còn cái góc ấy... đừng cho người lạ xem.')
    },
    mc2_1: {
        title: 'Kẻ Mua Bản Đồ',
        steps: [
            DL.talk('tan_kim', 'van_long',
            'tan_kim|Có khách áo đen mua bản đồ các mạch linh khí, trả giá gấp hai mươi. Ta bán rồi. Bán xong mới thấy hắn khoanh đỏ mười hai chỗ có người ở.',
            'me|Mười hai chỗ là những chỗ nào?',
            'narr|Lão mở tấm chép ra. Trong mười hai vòng đỏ có Trúc Khê, có làng của bà bán bánh, có cả quê ngươi.',
            'tan_kim|Ta tưởng hắn mua để đào giếng. Người ta mua bản đồ thì để làm gì, hả? Để đi, để đào giếng!',
            'me|Lấy lại đi.',
            'tan_kim|Bán rồi mà lấy lại thì thất tín... Thôi được, thất tín một lần. Hắn đi về phía Tử Vong Cốc.',
            'me|Ông biết là không kịp cả mười hai chỗ, phải không?',
            'tan_kim|...Ta biết tính mà.'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3,
            'narr|Những chỗ khoanh đỏ đều đã thành bãi trống. Thi Khôi đeo thẻ đệ tử bị cạo tên.',
            'tan_kim|Hai mươi lần giá. Ta còn mua cho Trưởng Lão cái chuông mới.',
            'narr|Lão tháo cái chuông trên cổ con lừa, ném xuống cốc. Mãi không nghe tiếng rơi.',
            'narr|A Bản xé hết những tấm chép còn lại trên xe, chỉ chừa bản gốc. Lần đầu tiên ngươi thấy nó khóc, không một tiếng động.',
            'me|Bản gốc giữ lại. Từ nay ai mua thì phải nói mua để làm gì.',
            'tan_kim|Rồi hắn nói dối thì sao?',
            'me|Thì mình vẽ dối.')
        ]
    },
    mc2_2: {
        title: 'Bản Đồ Vẽ Sai',
        steps: [DL.talk('tan_ban', 'van_long',
            'narr|A Bản đưa ngươi một tấm bản đồ mới, đẹp hơn mọi tấm trước. Ngươi nhìn kỹ: suối chảy ngược, đường cụt vẽ thành đường thông.',
            'me|Em vẽ sai à?',
            'narr|Nó gật, cười không thấy mặt trời đâu. Mạch linh khí to nhất, nó vẽ ngay dưới một vách đá sập.',
            'me|Người ta đi theo tấm này thì tới đâu?',
            'narr|A Bản lần ngón tay theo con đường: qua cầu, qua rừng, tới vách đá. Rồi nó làm bộ một hòn đá rơi, kèm bộ mặt rất ngây thơ.',
            'tan_kim|Bán tấm này cho lão áo đen! Lần này ta lấy giá gấp bốn mươi!',
            'me|Nhà nào nằm trong vòng đỏ thì sao?',
            'narr|Nó lật mặt sau. Mười hai cái làng, nó vẽ đúng, vẽ rất nhỏ, và ghi bằng dấu riêng mà chỉ ba người trên xe đọc được.',
            'tan_kim|Nó bảo mình đi báo từng làng. Mười hai làng. Không ai trả công. ...Ta buộc xe đây.')],
        outro: DL.say(
            'narr|Bảy làng nghe lời dọn đi. Ba làng không tin. Hai làng thì tới nơi đã không còn ai để báo.')
    },
    m04: {
        title: 'Khách Hàng Khó Tính',
        intro: DL.say(
            'narr|Tin về trước người: có vách đá sập ở phía bắc Tử Vong Cốc, đè lên một đoàn áo đen đang đào.'),
        steps: [
            DL.gather('van_long', 2, 'Ngồi ở quán trà đợi Hắc Bào quay lại đòi tiền',
            'tan_kim|Khách bị đá đè mất một chân áo, chắc sắp tới khiếu nại rồi.',
            'me|Ông chọn cái quán này vì nó có hai cửa sau, đúng không?',
            'tan_kim|Vì trà ngon! ...Ừ, hai cửa sau.',
            'narr|A Bản ngồi cạnh cửa sổ, vẽ quán trà. Trong hình, nó vẽ thêm một ghế có người ngồi. Ghế ấy lúc này còn trống.',
            'narr|Cả quán trà đứng dậy bỏ đi. Một người áo đen ngồi xuống bàn ngươi.',
            'tan_kim|(Đẩy bát trà sang, tay run mà miệng vẫn cười) Quý khách dùng trà. Khách quen thì ta không tính tiền nước.'),
            DL.boss('phan_do',
            'phan_do_say|Vì một... tấm bản đồ... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...',
            'tan_kim|Quý khách ơi, hàng đã bán miễn trả lại.',
            'to_dao|Các ngươi có biết vừa giết ai không? Hắc Bào Trưởng Lão của tông ta! Ta tìm nội gián ba năm trời, hóa ra ngày nào cũng chào ông ta!',
            'narr|Mặt nạ rơi ra, bên dưới là một gương mặt già hiền hậu, kiểu gương mặt vẫn phát thuốc cho trẻ con.',
            'to_dao|Sổ đệ tử mất tích là do ông ta giữ. Sáng nào ta cũng tới hỏi, sáng nào ông ta cũng an ủi ta.',
            'me|Khách quen có muốn mua cái áo không?',
            'to_dao|...Bao nhiêu?',
            'tan_kim|Cho không. Lần này cho không.')
        ],
        outro: DL.say(
            'narr|Nàng gấp chiếc áo đen thật vuông vắn, mang về Thanh Vân. Trong tay áo có tấm bản đồ sai, vòng đỏ thứ mười ba khoanh ngay quanh sân tông môn.')
    },
    mc3_0: {
        title: 'Nhà Có Bánh Xe',
        steps: [
            DL.talk('tan_kim', 'van_long',
            'tan_kim|Chưởng môn Thanh Vân mời ngươi làm khách khanh, lương tháng hẳn hoi. Ngươi nghĩ sao?',
            'me|Khách khanh thì làm gì?',
            'tan_kim|Ngồi. Uống trà. Có việc thì đứng dậy, xong lại ngồi. Lương bằng ta bán bốn chuyến muối.',
            'me|Có phải ngủ một chỗ không?',
            'tan_kim|Có.',
            'me|Vậy thôi.',
            'tan_kim|Ta từ chối giúp ngươi rồi! Mà vẫn lấy hộp trà.',
            'narr|Trong hộp trà có mảnh giấy của lão chưởng môn: "Ta biết ngươi sẽ không nhận. Trà thì cứ uống."'),
            DL.task('way_vein', 'Ngồi thử một linh mạch chưa từng ngồi ở cảnh giới này', () => openWay(), null,
            'narr|Mỗi linh mạch có một vị. Chỗ này có vị sắt, chỗ kia có vị mưa. Người ngồi yên cả đời chỉ biết được một vị.',
            'tan_kim|Ngươi ngồi nếm đất còn lâu hơn ta nếm rượu. Vị gì?',
            'me|Vị sắt. Mà nhạt hơn lần trước, cứ như có ai pha thêm nước.',
            'narr|A Bản ghi lại: một giọt nước nhỏ cạnh ngọn núi, mũi tên chỉ lên. Nó đã vẽ mũi tên như thế ở bảy nơi rồi.',
            'tan_kim|Mũi tên nào cũng chỉ lên. Trên ấy có cái gì mà khát thế không biết.')
        ]
    },
    mc3_1: {
        title: 'Trấn Có Trống', needsSide: [],
        intro: DL.say(
            'tan_kim|Cổ Lạc Trấn có đèn mà không có người. Đèn không người thì ai mua dầu? Ta phải tới hỏi cho ra.'),
        steps: [
            DL.go('co_lac',
            'narr|Trên bản đồ của A Bản, Cổ Lạc Trấn có vẽ một cái trống. Nó nghe người ta kể, tiếng trống ấy không phải do tay người đánh.',
            'narr|Trấn không một bóng người mà bếp nhà nào cũng còn ấm. Tiếng trống đi vòng quanh giếng, chậm, đều, như người đi tìm thứ đánh rơi.',
            'tan_kim|Ta không sợ ma. Ma không trả giá. Ta chỉ... ta đứng cạnh Trưởng Lão cho nó đỡ sợ.',
            'me|Trống nghe như gọi ai về ăn cơm.',
            'narr|A Bản gật mạnh. Nó gõ theo hai nhịp lên thành xe, và tiếng trống ngoài kia khựng lại, đợi.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4,
            'to_dao|Lại là các ngươi. Sao chỗ nào có chuyện cũng gặp?',
            'tan_kim|Chỗ có chuyện mới có giá!',
            'to_dao|Dấu Ma Uyên trên mặt trống... Bán cho ta tin này đi: ai mang trống tới đây?',
            'me|Có người giao tới đây ban đêm. Xe ngựa đóng móng bạc, vết còn mới.',
            'narr|A Bản vẽ một khuôn mặt. Rất đẹp trai. Tô Thanh Dao nhìn, rồi gấp tờ giấy lại, không nói gì.',
            'to_dao|Cho ta tờ này.',
            'tan_kim|Tờ này ba lạng. ...Thôi, cầm đi. Mặt cô nương trông như vừa mất ba trăm lạng rồi.')
        ]
    },
    mc3_2: {
        title: 'Đơn Hàng Lưu Huỳnh',
        steps: [DL.talk('thuong_hoi', 'van_long',
            'narr|Kim Nương ngồi sau quầy, một tay gảy bàn tính, một tay đuổi mèo. Bà không ngẩng lên mà biết ngay ai vào.',
            'thuong_hoi|Lăng Phong ở Thanh Vân mua lưu huỳnh gấp ba tháng nay. Hắn cần người dẫn đường lên khe lửa Xích Diệm, trả hậu lắm.',
            'me|Hắn định luyện gì mà cần nhiều lưu huỳnh thế?',
            'thuong_hoi|Ta bán lưu huỳnh, không bán câu hỏi. Có điều hắn trả bằng bạc đúc mới. Bạc mới thì không ai biết của ai.',
            'tan_kim|Đường đó có ai đi về đâu?',
            'thuong_hoi|Vậy nên mới trả hậu.',
            'narr|A Bản mở bản đồ Xích Diệm. Nửa dưới đủ từng lối mòn. Từ lưng chừng núi trở lên thì trắng.',
            'tan_kim|Việc này bỏ. Người đẹp trai mà mua lưu huỳnh thì không có kết cục tốt.',
            'me|Bỏ việc của hắn. Còn cái khe lửa thì ta vẫn phải đi, muốn hóa Thần phải có địa hỏa.',
            'tan_kim|Thế là đi không công? Đi vào núi lửa, không công?!',
            'thuong_hoi|Mang hộ ta ít tro về. Tro khe lửa bón hoa tốt. Đấy, có công rồi.')]
    },
    m05: {
        title: 'Khe Lửa Không Có Trên Bản Đồ',
        companion: { npc: 'tan_kim', path: 'phap', bye: 'Ta về trước đếm tiền. Trưởng Lão nhớ ngươi lắm đấy, nó đá ta ba cái rồi.' },
        premise: 'Bản đồ Xích Diệm Sơn chỉ vẽ tới lưng chừng núi. Muốn hóa Thần cần địa hỏa, muốn có địa hỏa phải đi tiếp phần chưa ai vẽ.',
        intro: DL.say(
            'narr|Đêm trước hôm đi, Kim Bất Hoán vá lại ba cái túi nước. Lão bảo để bán. Cả ba túi đều khắc tên ngươi.'),
        beats: [
            { talk: 'tan_kim', loc: 'van_long', why: 'Kim Bất Hoán đã buộc xong xe', sum: 'Kim Bất Hoán nhất định đòi đi cùng lên khe lửa.', say: DL.say(
            'tan_kim|Ta đi cùng. Không phải vì lo cho ngươi, mà vì ngươi còn nợ ta ba lạng.',
            'me|Ông nợ tôi mười hai lạng.',
            'tan_kim|Thì càng phải đi, ngươi chết là ta mất chỗ để nợ.',
            'me|A Bản đâu?',
            'tan_kim|Ta gửi nó ở quán mì, trả trước bảy ngày. Nó đưa ta cái này, bảo đi tới đâu thì chấm tới đó.',
            'narr|Một mẩu than, buộc chỉ đỏ vào cổ tay ngươi. Chỉ cũng nhuộm bằng than, nên thật ra là chỉ đen.') },
            { goto: 'xich_diem', join: true, why: 'Khe lửa ở phần chưa vẽ của Xích Diệm Sơn', lead: 'Đi thôi! Trưởng Lão ở nhà, nó sợ nóng.', here: 'Từ đây trở đi giấy trắng. Bước cẩn thận.', sum: 'Hai người đi vào phần trắng của bản đồ.', say: DL.say(
            'narr|Quá lưng chừng núi, lối mòn đứt ngang. Đá dưới chân bắt đầu ấm, rồi nóng, rồi kêu lách tách.',
            'tan_kim|Trên bản đồ của bọn thám hiểm, chỗ này ghi: "Từ đây trở đi không nên."',
            'me|Không nên gì?',
            'tan_kim|Giấy cháy mất đoạn sau rồi.',
            'narr|Ngươi chấm một chấm than vào vùng trắng. Kim Bất Hoán nhìn cái chấm ấy, tự nhiên thôi than vãn.') },
            { fight: { hunt: { loc: 'xich_diem', name: 'Hỏa Ma', n: 4 } }, why: 'Hỏa Ma chặn lối xuống khe', lead: 'Bọn này không mua hàng đâu, đánh đi!', sum: 'Dẹp Hỏa Ma, thấy khe lửa.', say: DL.say(
            'tan_kim|Con thứ ba nó hỏi mua gì! Ta nghe rõ ràng! ...À không, nó kêu trước khi cắn.',
            'narr|Khe lửa mở ra ngay dưới chân, đỏ tới tận đáy. Gió trong khe thổi ngược lên, mang theo cả tro.') },
            { fight: { boss: 'hoa_ma_vuong' }, cmp: 'leave', why: 'Địa Hỏa Ma Vương nằm giữa khe', sum: 'Địa Hỏa Ma Vương ngã. Bản đồ thêm được một ô.', say: DL.say(
            'tan_kim|Chết rồi à? Chết thật chưa? Đã trả tiền đâu mà chết... à, nó chết. Nó chết thì được.',
            'mac|Lão quét lá đi ngang thôi. Chà, có người vẽ tới tận đây rồi cơ à. Cầm lấy ngọn lửa, đường sau tối lắm.',
            'me|Lão Mặc, lão đã đi tới đâu rồi?',
            'mac|Tới hết. Nên lão mới đi quét lá.',
            'mac|Còn ông béo kia, về đi. Đường này của nó. Ông có đường của ông, đợi ba mươi năm rồi còn gì.',
            'tan_kim|...Sao lão biết?') }
        ],
        outro: DL.say(
            'narr|Ngọn lửa nằm yên trong lòng bàn tay, ngoan như con chim. Trên đường xuống, lần đầu tiên Kim Bất Hoán không nói một câu nào.')
    },
    mc4_0: {
        title: 'Bốn Người Một Xe',
        steps: [DL.talk('tan_ban', 'van_long',
            'narr|Xe đỗ dưới gốc cây ngoài Vân Long, mưa rả rích trên bạt. Kim Bất Hoán ngáy. Trưởng Lão ngáy to hơn.',
            'narr|A Bản đưa ngươi cục than. Trên bản đồ, chỗ nào ba người từng ngủ lại nó đều vẽ một ngôi nhà bé xíu. Có bốn mươi mốt ngôi nhà.',
            'me|Chỗ này là đêm mưa đá ở Tử Vong Cốc. Chỗ này mình ngủ nhờ chuồng gà.',
            'narr|Nó gật, chỉ thêm một ngôi: mái có khói. Đêm ấy ngươi nấu cháo khê, cả ba vẫn ăn hết.',
            'me|Em vẽ thiếu Trưởng Lão kìa.',
            'narr|Nó lườm ngươi, chỉ vào cái chuồng cạnh mỗi ngôi nhà.',
            'me|Còn ngôi này? Đứng một mình, không có xe.',
            'narr|Ngôi thứ bốn mươi hai nằm hẳn ngoài mép bản đồ, nét khác hẳn: mái cong, có cái gì như con cá treo trên cửa.',
            'me|Mình ngủ ở đó bao giờ đâu.',
            'narr|A Bản nhìn ngôi nhà ấy như cũng mới thấy lần đầu. Rồi nó nhún vai, bôi đi. Hôm sau nó lại vẽ, đúng chỗ cũ.')],
        outro: DL.say(
            'tan_kim|(Mắt vẫn nhắm) Bốn mươi mốt đêm mà ta chưa lấy của ai đồng tiền trọ nào. Lỗ... lỗ nặng...')
    },
    mc4_1: {
        title: 'Con Hạc Lạc Đường',
        steps: [
            DL.go('bang_phong',
            'narr|Dân đi tuyết kể có con hạc đưa thư rơi ở Băng Phong Cốc. Người ta bảo chỉ có dân đi đường mới biết lối vào mùa này.',
            'tan_kim|Tuyết ngập trục xe rồi. Trưởng Lão đứng lại là có lý do, nó mà đứng thì ta không bao giờ cãi.',
            'narr|Trước mõm con lừa có một chiếc lông hạc cắm nghiêng trong tuyết. Đầu lông dính máu, máu còn chưa đông hẳn.',
            'me|Hạc của Thanh Vân. Đưa thư thì phải bay cao, sao lại rơi ở đây?',
            'narr|A Bản nằm rạp xuống, áp tai vào băng, rồi chỉ một khe núi. Nó nghe thấy gì đó đang nhai.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4,
            'narr|Trong bụng Tuyết Yêu có nửa bức thư của chưởng môn Thanh Vân: "...nếu ta chết, hãy..."',
            'me|"Hãy" gì nữa? Nửa kia đâu?',
            'tan_kim|Nửa kia chắc nó tiêu hóa rồi. Đừng nhìn ta, ta không mổ thêm lần nữa đâu.',
            'narr|Con hạc còn sống, gãy một cánh. A Bản bẻ cục than làm đôi, dùng vải vẽ buộc nẹp cho nó.',
            'tan_kim|Thư từ thì không bán được. Mang trả người ta thôi.')
        ]
    },
    mc4_2: {
        title: 'Món Nợ Chén Trà',
        steps: [DL.talk('chuong_mon', 'thanh_van',
            'narr|Lão chưởng môn đọc nửa bức thư của chính mình, đọc rất lâu, như thể xem người khác viết gì.',
            'chuong_mon|Tiểu hữu đọc rồi à? Ta tính nhờ tiên tử Băng Phong trông giúp mấy đứa trẻ.',
            'me|"Nếu ta chết" là sao? Lão tiên sinh bệnh à?',
            'chuong_mon|Già thì phải viết sẵn mấy lá như thế. Cũng như người đi xa thì buộc sẵn dây hành lý.',
            'me|Ai bắn con hạc?',
            'chuong_mon|(Đậy ấm trà) Cung của nhà ta. Mũi tên của nhà ta. Cho nên ta mới phải viết ra ngoài.',
            'me|Lão tiên sinh đi với chúng tôi đi. Trên xe còn chỗ.',
            'chuong_mon|(Cười) Ta cũng muốn lắm. Cả đời ta chưa ra khỏi vùng này quá ba trăm dặm. Hôm nào có tin về ô trống kia, tới kể cho ta nghe nhé.',
            'tan_kim|Lão tiên sinh mà lên xe thì ta miễn tiền chỗ! ...Thật đấy. Ta vừa nói thật.',
            'narr|A Bản đặt con hạc băng cánh lên đầu gối lão. Lão gật đầu với nó, như hai người lớn chào nhau.')]
    },
    m06: {
        title: 'Lửa Ở Chỗ Uống Trà',
        intro: DL.say(
            'tan_kim|Lạ nhỉ. Dưới chân núi không có đứa nhỏ nào ra xin kẹo Trưởng Lão.'),
        steps: [
            { tinh: 'kiếm đen như mực', cho: [0, 40], ...DL.talk('lang_phong', 'thanh_van',
            'narr|Các ngươi tới giao thuốc như mọi tháng. Bậc đá sơn môn đỏ máu. Lăng Phong đứng giữa quảng trường.',
            'narr|Thanh kiếm trong tay hắn vẫn mẻ đúng chỗ ngươi từng làm mẻ. Chỉ có màu kiếm là khác, đen như ngâm mực.',
            'lang_phong|Bọn bán dạo thì đi đi, ta không giết khách.',
            'tan_kim|(Rất khẽ) Hắn bảo đi được kìa...',
            'me|Ta còn nợ ông cụ trong kia một câu chuyện.',
            'lang_phong|Chuyện! Lão ta thích nghe chuyện của một thằng đẩy xe, mà mười năm ta tập kiếm trước cửa lão không mở lấy một lần.',
            'me|Ông ấy có mở. Lần nào ta tới, trên bệ cửa cũng có hai chén trà.',
            'narr|Hắn ngừng một nhịp. Rồi hắn giơ tay, và cổng sau lưng ngươi bắt đầu rung.') },
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Lật xe hàng làm lũy, giữ cổng Thanh Vân', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } },
            'tan_kim|Xe của ta! Hàng của ta! ...Thôi kệ, ném hết đi! Trúng thằng nào tính tiền thằng đó!',
            'to_dao|Khách quen, ngươi có thể đi từ đầu cơ mà.',
            'me|Đi rồi tháng sau bán thuốc cho ai?',
            'narr|A Bản ngồi trong thùng muối rỗng, vẽ lối ra sau bếp cho đám đệ tử nhỏ. Ba mươi đứa bò theo nét than ấy mà thoát.'),
            DL.boss('lang_phong_2',
            'to_dao|Hắn chạy về Ma Uyên rồi. Chưởng môn... đã tọa hóa.',
            'narr|Trong phòng trà, ấm còn âm ấm. Hai chén đã rót. Một chén mẻ nhiều, một chén mẻ ít.',
            'chuong_mon|(Lời để lại) Nhắn tiểu hữu bán thuốc: tiếc quá, ô trống ấy... tiểu hữu đi xem hộ ta.',
            'to_dao|Người nói tới đó thì hỏi ta trà nguội chưa. Ta bảo chưa.',
            'tan_kim|(Bỏ mũ, không biết để tay vào đâu) Ông cụ còn nợ ta một hộp trà... không, ta nợ ông cụ. Ta nợ.')
        ],
        outro: DL.say(
            'narr|Ngươi rót đầy chén mẻ ít, ngồi kể cho căn phòng trống nghe nốt chuyện cái giếng ở Vạn Mộc Lâm.')
    },
    mc5_0: {
        title: 'Chỗ Ngồi Trên Xe',
        steps: [DL.talk('to_dao', 'thanh_van',
            'narr|Người ta khiêng gỗ cháy qua sân. Tô Thanh Dao ngồi trên bậc chính điện, áo chưởng môn khoác ngoài áo dính muội, rộng thùng thình.',
            'to_dao|Ta phải làm chưởng môn. Ta hai mươi tuổi, có chín mươi bảy đứa để nuôi và một cái kho cháy.',
            'me|Cô nương đã ăn gì chưa?',
            'to_dao|Ta vừa phân cháo cho chín mươi bảy đứa. ...Chưa.',
            'tan_kim|Bán chịu! Ghi sổ! Lãi... thôi khỏi lãi.',
            'to_dao|Lão Kim mà nói câu đó thì chắc trời sắp sập thật.',
            'tan_kim|Thì sập rồi còn gì! Cô nhìn cái mái kia kìa!',
            'to_dao|Các ngươi còn chỗ trên xe không? (Cười) Hỏi chơi thôi. Ta mà lên xe thì chín mươi bảy đứa chạy theo sau.',
            'narr|A Bản kéo tay áo nàng, đưa một tờ giấy: Thanh Vân đủ cả mái, đủ cả người, cây tùng còn xanh. Dưới gốc tùng nó vẽ thêm một nấm đất nhỏ.',
            'to_dao|Vẽ đúng rồi. Người bảo muốn nằm ở đó, cho gần chỗ đánh cờ.')]
    },
    mc5_1: {
        title: 'Muối Đổi Lấy Mái Nhà',
        steps: [
            DL.go('long_cung',
            'narr|Đường xuống Long Cung là một cầu thang san hô. Trưởng Lão nhìn nước, nhìn chủ, rồi ngồi phịch xuống bãi cát.',
            'narr|Long Cung cần người dẹp Dạ Xoa, trả bằng muối. Muối chở về Thanh Vân đổi được gỗ, gỗ lợp được chín cái mái.',
            'tan_kim|Nó không xuống thì ai kéo muối? ...Ta. Hiểu rồi. Ta kéo.',
            'me|Sao Long Cung không tự dẹp Dạ Xoa của mình?',
            'tan_kim|Vì Dạ Xoa đòi lương. Ba trăm năm chưa trả. Ta nghe xong còn muốn đứng về phía Dạ Xoa.',
            'narr|Lính tôm đếm muối rất kỹ, nhưng khi nghe nói gỗ này lợp nhà cho trẻ con thì làm rơi thêm một bao.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5,
            'narr|A Bản vẽ đáy biển. Kim Bất Hoán say sóng, thề từ nay chỉ bán hàng trên cạn.',
            'me|Con Dạ Xoa cuối bảo nước biển mỗi năm rút một gang. Nó đánh vì chỗ ở bị cạn.',
            'tan_kim|Suối cạn, biển cũng cạn. Nước trên đời nó đi đâu hết rồi?',
            'narr|A Bản thêm một mũi tên vào đáy biển. Cũng chỉ lên.')
        ],
        outro: DL.say(
            'to_dao|(Nhận gỗ, đếm hai lần) Chín mái. Ta bảo bọn nhỏ tối nay ngủ trong nhà. Chúng không quen, cứ hỏi trời đâu.')
    },
    mc5_2: {
        title: 'Đêm Đốt Lửa Bên Đường',
        steps: [DL.talk('tan_kim', 'van_long',
            'narr|Lửa cháy bên đường ngoài Vân Long. Kim Bất Hoán lấy trong ngực áo ra cái bàn tính bé tí thiếu ba hạt.',
            'tan_kim|Hồi trẻ ta có thằng em. Nó phi thăng. Nó hứa lên đó tìm chỗ bán được giá rồi nhắn ta.',
            'tan_kim|Cái này của nó. Nó tính lúc nào cũng ra thiếu, vì cứ bớt cho người ta mà không nói.',
            'me|Nó nhắn chưa?',
            'tan_kim|Ba mươi năm rồi. Ta đi khắp nơi bán hàng, thật ra là để ai có tin gì về trên đó thì ta nghe được đầu tiên.',
            'me|Nên ông không bao giờ bán chuyến nào quá một tháng ở một chỗ.',
            'tan_kim|Nhỡ có người từ trên ấy về, họ đi đường nào thì ta biết sao được. Thì ta đi hết các đường.',
            'me|Tên cậu ấy là gì?',
            'tan_kim|Kim Bất Tử. Đừng cười. Cha ta sợ nó chết sớm.',
            'narr|A Bản lặng lẽ vẽ thêm một người bên cạnh ô trống.',
            'tan_kim|(Nhìn tờ giấy, hỉ mũi) Nó béo hơn thế. Thêm cái bụng vào. ...Ừ. Đúng rồi đấy.')]
    },
    m07: {
        title: 'Mùa Đông Không Đi Được',
        intro: DL.say(
            'tan_kim|Nghe nói trong cốc có bà tiên giết người chỉ vì gõ cửa. Mình đừng gõ. Mình đứng ngoài ho.'),
        steps: [
            DL.go('bang_phong',
            'han_bang|Bốn mươi năm mới có xe lừa vào cốc của ta. Các ngươi lạc đường?',
            'me|Không lạc. Lần trước mới vẽ tới cửa cốc.',
            'han_bang|(Nhìn tấm bản đồ A Bản chìa ra) ...Vẽ thiếu cây mai. Trước cửa ta có cây mai, chết bốn trăm năm rồi, nhưng vẫn là cây mai.',
            'narr|A Bản vẽ ngay cây mai, vẽ cả hoa. Hàn Băng nhìn tờ giấy lâu hơn mức cần để kiểm xem đúng hay sai.',
            'han_bang|Thân ngươi đi khắp nơi mà hồn chưa theo kịp, nên mới không hợp thể được. Giết con rồng kia đi, rồi ngồi yên bảy ngày cho hồn về đủ.',
            'me|Hồn ta đi lạc ở đâu được?',
            'han_bang|Ở mọi chỗ ngươi ngủ một đêm rồi bỏ đi. Bốn mươi mấy chỗ, ta đếm trên bản đồ của ngươi đấy.'),
            DL.boss('tuyet_long',
            'narr|Con rồng tuyết ngã xuống, cả cốc im bặt. Im tới mức nghe được tiếng Kim Bất Hoán run hai hàm răng ở ngoài cửa.',
            'han_bang|Nó trấn chỗ này trước cả ta. Cứ đến mùa là phá một lối, định bay lên. Ta chặn nó bốn trăm năm.',
            'me|Sao bà không cho nó lên?',
            'han_bang|Vì ta từng cho một người lên rồi.'),
            DL.gather('bang_phong', 6, 'Ngồi yên bảy ngày đợi hồn theo kịp',
            'narr|Ngày thứ nhất hồn từ Vân Long về. Ngày thứ ba từ Đông Hải. Ngày thứ bảy, cả đứa trẻ năm xưa đẩy xe lừa cũng về tới nơi.',
            'tan_kim|Bảy ngày! Cháo ta nấu đổ đi bảy nồi! Ngươi về thì báo một tiếng chứ!',
            'han_bang|Đủ rồi. Mang giúp ta cái tên này: đệ tử ta, phi thăng năm trăm năm trước. Ngươi đi nhiều, biết đâu gặp.',
            'me|Tên người ấy là gì? Để A Bản ghi vào mặt sau bản đồ.',
            'han_bang|(Viết bằng ngón tay lên tuyết, xóa, rồi viết lại nhỏ hơn) Đọc xong thì quên cách viết đi. Nhớ người là được.')
        ],
        outro: DL.say(
            'narr|Ra khỏi cốc, ngươi thấy mọi con đường cùng một lúc: đường đã đi, đường đang đi. Chỉ có góc trên bên phải là vẫn trống.')
    },
    mc6_0: {
        title: 'Danh Sách Gửi Tìm',
        steps: [DL.talk('tan_ban', 'van_long',
            'narr|Quầy chợ Vân Long hôm nay không bán gì mà vẫn xếp hàng dài. Tiệm mì bên cạnh bán hết từ sáng.',
            'narr|Mặt sau tấm bản đồ đã kín tên người: em trai lão Kim, đệ tử của tiên tử, bạn của chưởng môn. Ai ở chợ nghe chuyện cũng tới xin ghi thêm một dòng.',
            'narr|Một bà cụ đưa ra cái cúc áo, bảo ghi tên con trai bà. Bà không biết chữ, nên bà tả: hay huýt sáo, sợ sấm.',
            'narr|A Bản không ghi tên. Nó vẽ một cậu thanh niên bịt tai, môi chúm lại. Bà cụ bật khóc, gật lấy gật để.',
            'me|Bao nhiêu rồi?',
            'narr|A Bản giơ ngón tay, rồi giơ thêm, rồi thôi không đếm nữa.',
            'tan_kim|Ta định thu mỗi người một đồng. Người đầu tiên đưa ta quả trứng luộc còn nóng. Thế là hỏng cả việc làm ăn.',
            'me|Tất cả những người này đều đi lên từ cùng một cái đài?',
            'tan_kim|Cùng một cái đài, cùng một hồi trống. Ta bán hàng cả đời, chưa thấy ngả đường nào chỉ có người đi mà không có người về.')],
        outro: DL.say(
            'narr|Tối đó ngươi lật ngửa tấm bản đồ. Mặt trước trống đúng một ô. Mặt sau thì đã hết chỗ viết.')
    },
    mc6_1: {
        title: 'Đường Vòng Qua Vực',
        steps: [
            DL.talk('to_dao', 'ma_uyen',
            'narr|Miệng Ma Uyên không có tiếng chim. Tô Thanh Dao đứng đó với hai mươi đệ tử, đứa lớn nhất chưa quá mười bảy.',
            'to_dao|Ta cần một lối tắt để chặn Cốt Tướng ngay miệng vực. Bản đồ của các ngươi có không?',
            'me|Có. Chỗ này vẽ hồi trốn nợ.',
            'to_dao|Trốn nợ mà xuống tận Ma Uyên?',
            'tan_kim|Chủ nợ hôm ấy khỏe lắm.',
            'to_dao|(Cúi xem bản đồ) Lối này ra sau lưng chúng. Ta dẫn bọn nhỏ chặn trước, ngươi đi sau. Đừng chết, ta còn nợ tiền thuốc tháng này.'),
            DL.hunt('ma_uyen', 'Cốt Tướng', 5,
            'narr|Áo giáp Cốt Tướng khắc cùng một dòng: "Xuống đây còn hơn lên trên." A Bản chép lại câu ấy vào ô trống, kèm một dấu hỏi.',
            'me|Cốt Tướng ngày xưa là người. Ai xuống đây mà phải tự khắc câu đó lên ngực mình?',
            'to_dao|Người muốn nhắc mình đừng đổi ý.',
            'narr|Trong đống xương có một cái còi trẻ con. Tô Thanh Dao nhặt lên, định thổi, rồi thôi, bỏ vào tay áo.')
        ]
    },
    mc6_2: {
        title: 'Hai Tờ Giấy Trắng',
        steps: [DL.talk('to_dao', 'thanh_van',
            'to_dao|Ta dọn phòng sư phụ. Dưới đáy hộp cờ có cái này. Người giấu cả ta.',
            'to_dao|Đây là mấy trang sổ phi thăng bị xé. Sau mỗi cái tên sư phụ đều vẽ một dấu hỏi.',
            'me|Người biết. Người biết từ lâu rồi.',
            'to_dao|Biết mà năm nào cũng vẫn đứng dưới đài tung hoa. Ta giận người ba ngày. Rồi ta nghĩ, nói ra thì ai tin?',
            'narr|Ngươi đặt bản đồ cạnh cuốn sổ. Hai tờ giấy trống đúng một chỗ, mà do hai người chưa từng bàn với nhau.',
            'tan_kim|Một ông già ngồi yên một chỗ với một đứa trẻ câm. Mà lại vẽ ra cùng một cái lỗ.',
            'narr|A Bản đặt ngón tay lên chỗ trống trên bản đồ, tay kia lên chỗ trống trong sổ. Nó nhìn ngươi, đợi.',
            'me|Dưới Ma Uyên có kẻ khắc chữ bảo đừng lên. Hắn phải biết cái gì đó.',
            'to_dao|Ma Quân? Ngươi định xuống hỏi thăm hắn à? ...Trời ạ, ngươi định thế thật.')],
        outro: DL.say(
            'to_dao|Ta đi cùng tới miệng vực. Không phải để cản. Để nếu ngươi không lên thì còn có người biết ngươi xuống đó làm gì.')
    },
    m08: {
        title: 'Hỏi Đường Ma Quân',
        intro: DL.say(
            'tan_kim|Ta ở trên này giữ xe. Đừng nhìn ta như thế. Có người giữ xe thì ngươi mới phải quay lên.'),
        steps: [
            DL.go('ma_uyen',
            'narr|Vực không tối như người ta kể. Linh khí đọng dưới đáy, xanh lờ lờ, nặng như nước. Giữa vũng sáng có một người ngồi.',
            'ma_quan|Cả thiên hạ xuống đây để giết ta. Ngươi xuống đây để... hỏi đường?',
            'me|Trên kia có gì? Bản đồ của ta trống một ô.',
            'ma_quan|Ha! Ba ngàn năm, câu hỏi đúng đầu tiên. Thắng ta rồi ta nói.',
            'me|Người ta kể ông ăn thịt trẻ con.',
            'ma_quan|Người ta kể trên trời có hoa rụng quanh năm. Ngươi tin câu nào thì cứ tin.',
            'narr|Hắn nhìn mẩu than buộc ở cổ tay ngươi, và trong thoáng chốc trông không giống ma, chỉ giống một người mất ngủ.'),
            DL.hunt('ma_uyen', 'Vực Ma', 5,
            'ma_quan|Giẫm nhẹ thôi! Chỗ linh khí ấy ta nhặt từng hạt ba ngàn năm mới được chừng này.',
            'narr|Sương từ xác Vực Ma không bay lên mà chìm xuống. Đây là nơi đầu tiên mũi tên của A Bản phải quay đầu.'),
            DL.boss('ma_quan',
            'ma_quan|Vẽ một cái hố vào đó. Sâu. Đông người. Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta...',
            'me|Ông đã thấy tận mắt à?',
            'ma_quan|Ta chỉ thấy... xích. Treo sẵn... Ta quay đầu chạy... Có thế thôi mà chúng gọi ta là ma...',
            'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?',
            'narr|A Bản cầm cục than, nhìn ô trống, rồi đặt than xuống. Nó không muốn vẽ thứ chưa ai thấy tận mắt.',
            'to_dao|Nó làm đúng đấy. Vẽ theo lời một ma đầu thì còn gì là bản đồ.')
        ],
        outro: DL.say(
            'narr|Mạch nước ở miệng vực đục đi. Phần linh khí hắn giữ lại rời đáy, bốc lên, chảy ngược như mọi nơi khác.',
            'me|Hình như bọn ta vừa rút mất cái nút chậu.')
    },
    mc7_0: {
        title: 'Mép Tờ Giấy',
        intro: DL.say(
            'tan_kim|Dân quanh đài bán hoa tung lễ, hai đồng một rổ. Ta hỏi có ai bán hoa đón người về không. Họ nhìn ta như nhìn thằng điên.'),
        steps: [DL.talk('dai_su', 'phi_thang',
            'dai_su|Ngươi tới xem đài mà không định lên?',
            'me|Ta tới xem mép giấy của mình.',
            'narr|Đài không có lan can. Mặt đá mòn thành hai vệt chân, lõm sâu, mũi chân nào cũng hướng về một phía.',
            'dai_su|Giữ đài ba trăm năm, ai tới cũng nhìn lên. Ngươi là người đầu tiên hỏi đường xuống.',
            'me|Vậy có đường xuống không?',
            'dai_su|Có. Phía sau. Rêu phủ kín ba trăm năm, ta còn phải tìm một lúc.',
            'me|Người lên có ai ngoái lại không?',
            'dai_su|Có một ông béo. Ngoái lại dặn ta, có ai lùa lừa tới thì bảo cứ giữ gìn sức khỏe. Ta đợi ba mươi năm rồi, chẳng thấy lừa.')]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        intro: DL.say(
            'tan_kim|Ông giữ đài bảo nó dặn ta giữ gìn sức khỏe. Ba mươi năm! Sao không ai nói với ta sớm?! ...Thôi, làm việc đi.'),
        steps: [DL.hunt('phi_thang', 'Lôi Thú', 5,
            'narr|Sét trên núi này còn non, đánh xuống nghe như pháo ẩm. Lông Lôi Thú dựng đứng, Trưởng Lão cũng dựng đứng.',
            'tan_kim|Hạch sấm bán được giá... Ừ thì giữ lại cho ngươi độ kiếp. Ta chỉ nói là bán được giá thôi mà.',
            'me|Ông buồn à?',
            'tan_kim|Ta béo, buồn nó không ngấm. Nhặt nốt viên kia đi.',
            'narr|A Bản cầm viên hạch sấm soi vào bóng mình. Trong ánh chớp, bóng của nó trên đá hình như không phải trẻ con năm tuổi. Rồi tắt.',
            'me|Em vừa thấy gì không?',
            'narr|Nó lắc đầu, hơi nhanh quá.',
            'tan_kim|Tay ngươi cháy xém rồi kìa. Độ kiếp thật thì cháy từ đâu tới đâu? Ta hỏi để... để chuẩn bị thuốc bán.')],
        outro: DL.say(
            'narr|Đêm ấy ngươi nghe lão tính sổ một mình. Lão tính đi tính lại một khoản, khoản nào cũng ghi tên ngươi.')
    },
    mc7_2: {
        title: 'Phiên Chợ Cuối Năm',
        steps: [DL.talk('tan_kim', 'van_long',
            'narr|Chợ cuối năm đỏ rực đèn. Kim Bất Hoán không dựng quầy. Lão trải sổ ra giữa lối đi, ai qua cũng phải tránh.',
            'tan_kim|Ngươi sắp đi thật rồi. Ta tính sổ: ngươi nợ ta ba lạng, ta nợ ngươi mười hai. Ta... ta không trả đâu.',
            'me|Vì sao?',
            'tan_kim|Trả hết rồi thì ngươi lấy cớ gì mà về?',
            'me|Mười hai trừ ba còn chín lạng. Ông mang tiếng quỵt chín lạng, có đáng không?',
            'tan_kim|Chín lạng mua được một cái cớ. Rẻ nhất đời ta đấy.',
            'narr|A Bản kéo hai người đứng sát nhau, vẽ. Vẽ xong nó vẽ thêm mình vào giữa, và Trưởng Lão thò đầu vào từ mép giấy.',
            'me|Ba mươi năm nữa ta về, ông vẫn còn mở quầy chứ?',
            'tan_kim|Ta mà nghỉ thì ai nợ ngươi. Ăn mì đi, nguội rồi. Bát này... bát này ngươi trả.')],
        outro: DL.say(
            'narr|Ngươi trả tiền ba bát mì. Lão mở sổ, ghi thêm một dòng vào cột mình nợ, rồi thổi mãi cho mực khô.')
    },
    m09: {
        title: 'Kiếp Đuổi Theo Xe Lừa',
        intro: DL.say(
            'narr|Sáng hôm sau, chỗ buộc xe trống trơn. Trưởng Lão đứng một mình bên cột, cổ quấn tấm bạt cũ, mặt rất cáu.'),
        steps: [
            DL.gather('van_long', 8, 'Đổi hàng cả đời lấy đan độ kiếp',
            'thuong_hoi|Lão Kim bán cả xe để mua đan cho ngươi, còn dặn ta đừng nói. Ta nhận tiền của lão rồi, nên giờ ta nói.',
            'me|Bà bán đan cho lão giá bao nhiêu?',
            'thuong_hoi|Đúng bằng giá cái xe, không hơn một đồng. Lão trả giá ba canh giờ. Trả giá để xe được đắt lên, chứ không phải để đan rẻ đi.',
            'me|Lão bảo với tôi là xe đem đi đóng lại trục.',
            'thuong_hoi|Thì ngươi cứ tin thế đi. Có những câu nói dối người ta phải bán cả gia tài mới nói được.'),
            DL.go('phi_thang',
            'narr|Lôi vân kéo từ khắp bốn phương, mỗi đám mây từ một vùng ngươi đã đi qua.',
            'narr|Mây Vân Long mùi mì. Mây Đông Hải mặn. Mây Băng Phong rắc tuyết xuống vai ngươi. Mây Thanh Vân thì có mùi trà.',
            'to_dao|(Đứng dưới chân đài, ngẩng lên) Khách quen! Tháng sau nhớ giao thuốc!',
            'tan_kim|(Hét) Đánh nó đi! Đánh cho nó lỗ vốn đi!',
            'narr|A Bản không hét được. Nó giơ cao tấm bản đồ, chỗ ô trống, cho ngươi nhìn thấy mà nhớ.'),
            DL.boss('thien_kiep',
            'narr|Đạo sét cuối cùng rơi đúng chỗ mẩu than ở cổ tay. Than cháy sáng lên, vẽ một nét trắng từ đất tới trời.',
            'mac|Sống à? Tốt. Vậy lên đi. Nhớ vẽ cho kỹ, lão muốn xem người ta thấy gì ở trên đó.',
            'me|Lão muốn biết thật, hay lão biết rồi?',
            'mac|Biết thì biết của lão. Lão đang hỏi mắt của ngươi.')
        ],
        outro: DL.say(
            'narr|Sáng ra, mây tan về đủ bốn phương. Dưới đài có một ông béo ngủ ngồi, tay ôm cổ con lừa, bên cạnh là nồi cháo đã nguội.')
    },
    mc8_0: {
        title: 'Không Còn Chỗ Lạ',
        steps: [DL.go('thanh_thuy',
            'narr|Phàm Giới không còn chỗ nào ngươi chưa tới. Ngươi về lại chỗ mình đã bắt đầu đi.',
            'narr|Vết bánh xe đã thành con đường. Có đứa bé đang đẩy hộ một ông lão lái buôn khác.',
            'me|Ông lão ấy có biết đường không?',
            'narr|Đứa bé chìa ra một mảnh giấy nhàu. Bản đồ của A Bản, bản chép thứ bao nhiêu không rõ, góc nào cũng thủng vì gấp.',
            'narr|"Mua ở chợ đấy," nó khoe. "Có cả chỗ nào có chó dữ." Nó không hỏi ngươi là ai.',
            'mac|Đi hết rồi à?',
            'me|Hết phàm giới. Còn một ô.',
            'mac|Hồi ngươi đi, chỗ này chỉ có một lối mòn. Giờ rộng thế này, sáng nào lão cũng phải quét thêm nửa canh giờ. Tại ngươi cả đấy.',
            'me|Lão có giận không?',
            'mac|Giận chứ. Mai kia ngươi lên trên ấy, nhớ xem người ta có quét đường không.')]
    },
    mc8_1: {
        title: 'Gia Tài Trên Lưng Lừa',
        intro: DL.say(
            'narr|Kim Bất Hoán dạo này đi bộ, vai khoác hai tay nải. Lão bảo đi bộ tốt cho gan.'),
        steps: [
            DL.gather('van_long', 4, 'Mua lại chiếc xe cho lão Kim',
            'thuong_hoi|Xe cũ, giá mới. Đùa thôi, lấy đi. Lão ấy đứng nhìn nó ngoài cửa ba ngày rồi.',
            'me|Lão có vào hỏi giá không?',
            'thuong_hoi|Có, hỏi hộ người khác. Hỏi xong lau cái bánh bên trái, bảo ta là người bán cũ quên lau.',
            'narr|Ngươi dắt xe ra. Kim Bất Hoán đứng ngây, rồi đi vòng quanh xe ba lượt, gõ từng nan gỗ như thầy thuốc bắt mạch.',
            'narr|Trưởng Lão tự chui đầu vào càng xe, không đợi ai gọi.',
            'tan_kim|Ngươi mua hớ rồi! Đáng lẽ bớt được hai lạng nữa! ...Trục này kêu. Để ta tra dầu. Các ngươi đừng nhìn ta.'),
            DL.choice('tan_ban', 'van_long', 'A Bản đặt trước mặt ngươi hai tấm bản đồ giống hệt nhau. Nó chỉ cho giữ một.', [
                ['Mang theo bản gốc', 'tan_map_take', [
            'narr|Bản có dấu chân lừa, có vết trà của chưởng môn. A Bản gật đầu: đi xa thì phải mang cái cũ.',
            'me|Lỡ mưa ướt mất bản này thì sao?',
            'narr|Nó vẽ thêm một ngôi nhà bé xíu ngay sát mép ô trống, để ngươi biết phải bước ra từ đâu.']],
                ['Để bản gốc lại, mang bản chép', 'tan_map_leave', [
            'narr|A Bản ôm bản gốc, viết chữ đầu tiên trong đời nó, rất xấu, ở góc giấy: "VỀ".',
            'me|Ừ. Chỗ này là để về. Chỗ kia mới là để đi.',
            'narr|Ngươi cất bản chép vào ngực áo. Nét than còn mới, chưa ngôi nhà nào có khói.']]
            ])
        ]
    },
    mc8_2: {
        title: 'Kể Chuyện Cho Người Dưới Mộ',
        steps: [DL.go('thanh_van',
            'narr|Cây tùng đã mọc lại nhánh cháy. Dưới gốc có một bàn cờ đá, quân đang đánh dở, không ai dám dọn.',
            'narr|Ngươi ngồi trước mộ chưởng môn, rót trà, kể chuyện biển, chuyện tuyết, chuyện con lừa. Kể tới ô trống thì ngừng.',
            'to_dao|Kể đi chứ. Người mà đang nghe tới đoạn hay thì mắng cả ta đấy.',
            'me|Chưa có đoạn sau.',
            'to_dao|Vậy ngươi định lên đó bịa cho người một đoạn à?',
            'me|Ta định đi xem. Người nhờ mà.',
            'narr|Nàng nhặt một quân cờ trắng, đi hộ sư phụ một nước. Nước rất dở. Nàng để nguyên.',
            'to_dao|Lần sau tới kể nốt nhé.',
            'me|Lần sau ta kể cả chuyện người ta đón mình thế nào.')],
        outro: DL.say(
            'to_dao|Ô trống thì của sư phụ. Còn ta, vẽ cho ta cái biển. Chưởng môn gì mà hai mươi mấy năm chưa thấy biển, nói ra người ta cười.')
    },
    m10: {
        title: 'Bước Vào Ô Trống',
        intro: DL.say(
            'narr|Hôm ấy chợ Vân Long đóng cửa nửa ngày. Không ai bảo ai, người ta tự đi về phía Phi Thăng Đài, tay không, chẳng ai mang hoa.'),
        steps: [
            DL.talk('to_dao', 'thanh_van',
            'to_dao|Khách quen, đây là những người sư phụ ta từng tiễn lên đài: một trăm lẻ ba cái tên. Gặp ai thì nhắn là ở nhà còn đợi.',
            'tan_kim|Thằng em ta tên Kim Bất Tử. Tên xấu nhỉ. Nó mập, hay cười, bán gì cũng lỗ.',
            'tan_kim|Gặp nó thì đừng bảo ta khóc. Bảo ta béo lên, làm ăn được, đang tính mua con lừa thứ hai.',
            'narr|Trưởng Lão đá lão một cái vào ống chân.',
            'to_dao|Ngươi là người đầu tiên lên đài mà mang theo danh sách những người phải tìm. Mọi người khác chỉ mang kiếm.',
            'me|Ta sẽ về kể. Kể cả nếu chuyện dở.',
            'to_dao|Dở cũng kể. Chỗ ta thiếu gì trà.'),
            DL.go('phi_thang',
            'narr|A Bản dúi vào tay ngươi một túi than, buộc miệng rất kỹ, rồi lùi vào đám đông. Lát sau nhìn lại thì không thấy nó đâu.',
            'narr|Ông thợ giữ đài đã quét sạch rêu trên lối xuống phía sau. Ông không nói gì, chỉ đặt cây chổi dựa ở đó.',
            'narr|Cột sáng xuyên qua mây. Dưới chân đài, một đứa trẻ câm giơ cao cục than, và một con lừa tên Trưởng Lão kêu to nhất đám.',
            'dai_su|Đứng vào giữa. Có gì muốn mang về thì nhớ cầm cho chắc. Có gì muốn quay về thì nhớ kỹ mặt đất.',
            'tan_kim|(Hét, giọng lạc đi) Chín lạng! Nhớ chưa! Ta còn thiếu ngươi chín lạng!',
            'narr|Đất nhỏ dần thành tấm bản đồ: đủ suối, đủ núi, đủ bốn mươi mốt ngôi nhà bé xíu. Rồi ngươi đi qua mép giấy.')
        ],
        outro: DL.say(
            'me|Đừng ngoái lại. Ngoái lại thì phải kể cho họ nghe là mình sợ.',
            'narr|Trong ánh sáng trắng, có cái gì đó nắm lấy vạt áo ngươi. Một bàn tay nhỏ, dính than.')
    }
});
