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
        intro: DL.say(
            'narr|Ba đứa trẻ mất nhà ngồi trên bậc giếng, nhìn ngươi tập thở. Ngươi hít thì chúng hít, ngươi ho thì chúng cũng ho.'),
        steps: [DL.talk('mac', 'thanh_thuy',
            'mac|Muốn tu thì tìm thầy. Muốn tìm thầy thì phải lên núi xin.',
            'me|Thế những người lên xin mà không được nhận thì sao?',
            'mac|Thì về cày ruộng.',
            'me|Nếu có chỗ nào nhận cả những người đó thì hay nhỉ.',
            'mac|Hay chứ. Chỉ có điều chỗ đó chưa có. Ngươi nhìn quanh làm gì, ta quét lá chứ không xây nhà.',
            'me|Lão biết chữ không?',
            'mac|Biết ít. Đủ để đọc cái gì viết trên lá. Sao?',
            'me|Con định dạy mấy đứa kia thở. Mà con cũng mới biết từ hôm kia.',
            'mac|Hôm kia thì đã hơn chúng hai hôm rồi. Trên đời khối người làm thầy mà chẳng hơn được chừng ấy.')],
        outro: DL.say(
            'narr|Đứa bé nhất hỏi vì sao phải hít bằng mũi. Ngươi há miệng định đáp, rồi nhận ra mình không biết.')
    },
    m02: {
        title: 'Người Bị Trả Về', needsSide: [],
        steps: [
            { tinh: 'đang khóc', ...DL.talk('khai_nguu', 'thanh_van',
            'narr|Dưới cổng Thanh Vân có một thanh niên to như con trâu ngồi khóc. Hắn vừa bị trả về lần thứ bảy.',
            'khai_nguu|Họ bảo linh căn ta tệ. Ta gánh nước cho họ bảy năm rồi, họ bảo gánh tiếp cũng được, mà tu thì không.',
            'narr|Đôi vai áo hắn mòn thủng hai lỗ tròn. Thùng nước vẫn để bên cạnh, đầy tới miệng, ngồi khóc mà không sánh giọt nào.',
            'me|Lần này họ bảo gì?',
            'khai_nguu|Bảo ta đừng đứng ở cổng nữa, khách trông thấy ngại.',
            'me|Ngươi muốn học không? Ta biết được chừng nào thì dạy chừng ấy.',
            'khai_nguu|Tông môn của tiên trưởng ở đâu?',
            'me|Chưa có.',
            'khai_nguu|...Vậy ta gánh đồ giúp tiên trưởng nhé!') },
            DL.hunt('hac_phong', 'Thổ Phỉ', 3,
            'khai_nguu|Sư phụ! Trong trại chúng có hai xe gỗ, một cái chuông nứt! Mình dựng tông môn được rồi!',
            'narr|Chuông nứt một đường từ miệng lên tới vai. Gõ thử thì nó kêu lệch, cứ như người đang hắng giọng.',
            'me|Đừng gọi sư phụ. Ta mới hơn ngươi có ba tháng tu.',
            'khai_nguu|Vâng, thưa sư phụ.'),
            DL.talk('khai_nguu', 'thanh_van',
            'lang_phong|Lại là thằng gánh nước. Đi theo ai thế này? {taunt}',
            'khai_nguu|Sư phụ ta đấy!',
            'me|Ngươi mắng hắn thì được. Hắn gánh nước cho ngươi uống bảy năm, chưa một lần đánh đổ.',
            'lang_phong|...Ta có hỏi nước ấy của ai đâu.',
            'to_dao|Này, ngươi định dựng tông môn thật à? Cách đây nửa ngày đường có một trấn hoang tên Cổ Lạc, có giếng, có tường. Ma ở đó dễ nói chuyện hơn trưởng lão nhà ta nhiều.',
            'me|Sao cô lại chỉ cho ta?',
            'to_dao|Sáu lần hắn bị trả về, có bốn lần là ta phải ra báo. Ta không muốn báo lần thứ tám.')
        ],
        outro: DL.say(
            'khai_nguu|Sư phụ ơi, "tông môn" thì viết mấy nét? Con hỏi trước để còn đẽo gỗ cho vừa.')
    },
    mc1_0: {
        title: 'Treo Biển Cổ Lạc Trấn',
        steps: [
            DL.go('co_lac',
            'narr|Cổ Lạc Trấn nằm giữa đồng cỏ lau, tường đổ một nửa, giếng còn nước. Gió đi qua những khung cửa không cánh, huýt sáo.',
            'khai_nguu|Sư phụ, nhà nào cũng mất mái. Mà nhà nào cũng còn bếp!',
            'me|Có bếp là ở được. Mái thì từ từ.',
            'khai_nguu|Nhà này còn cả cái ghế con! Nhà này còn vết khắc trên cột, đo xem đứa bé cao tới đâu! ...Nó cao tới đây này, sư phụ.',
            'narr|Hắn đặt tay lên vết khắc cao nhất rồi đứng im một lúc. Sau này không ai được dùng cái cột ấy làm củi.'),
            DL.hunt('co_lac', 'Đạo Phỉ Cổ Lạc', 3,
            'narr|Đám đạo phỉ chiếm giếng bỏ chạy, để lại nồi cháo còn nóng. Đó là bữa cơm khai tông.',
            'khai_nguu|Họ nấu dở tệ. Nhưng mà nóng. Sư phụ ăn đi, con ăn phần cháy.'),
            DL.task('way_found', 'Treo biển, đặt tên tông môn ở Cổ Lạc Trấn', () => wayFoundOpen(), () => !!state.ownSect,
            'khai_nguu|{sect}! Để con khắc biển! ...Sư phụ, chữ đó viết thế nào ạ?',
            'me|Ta cũng mới tra sách xong. Chữ này bên phải có thêm một chấm.',
            'khai_nguu|Con lỡ đục mất chỗ chấm rồi. ...Thôi, để con chấm dưới chân nó, coi như nó đánh rơi.',
            'narr|Biển treo lên, hơi lệch sang trái. Đại Ngưu lùi ra ngắm, lùi mãi, lùi tới lúc rơi xuống giếng.')
        ],
        outro: DL.say(
            'narr|Đêm ấy hai thầy trò ngủ dưới trời sao, vì chưa nhà nào có mái. Đại Ngưu ngáy. Chuông nứt để cạnh đầu, thỉnh thoảng tự kêu một tiếng.',
            'me|(Đếm nhỏ) Một. Hai. ...Đủ.')
    },
    mc1_1: {
        title: 'Người Giữ Sổ Gạo',
        intro: DL.say(
            'narr|Có tiếng gõ cửa. Trấn này làm gì còn cửa, nên người kia gõ vào cột, ba tiếng, cách nhau đều tăm tắp.'),
        steps: [
            DL.talk('khai_tan', 'co_lac',
            'khai_tan|Ta là Tần Thư, từng coi sổ cho một tông môn đã phá sản. Ta tới xin việc. Trước hết cho xem sổ.',
            'me|Chưa có sổ.',
            'khai_tan|Gạo còn mấy đấu?',
            'khai_nguu|Ăn hết rồi ạ.',
            'khai_tan|...Ta nhận việc. Nơi này cần ta hơn ta cần nó.',
            'narr|Nàng mở tay nải: một cây bút, một thỏi mực cụt, một cái bàn tính. Không có quần áo thay.',
            'me|Tông môn trước của cô vì sao phá sản?',
            'khai_tan|Họ có một trăm thanh linh kiếm và không ai chịu ghi rằng hết muối. Tới lúc ta ghi thì họ bảo ta làm mất khí thế.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3,
            'khai_tan|Linh thảo bán được chín lạng, gỗ Mộc Yêu lợp được hai mái. Từ nay tông môn này có sổ. Trang đầu: "Nợ: không. Của: hai mái, một chuông nứt, một đồ đệ ăn khỏe."',
            'khai_nguu|Con ăn có bốn bát thôi mà!',
            'khai_tan|Sáu. Ta có ghi.')
        ],
        outro: DL.say(
            'narr|Đêm ấy có người thắp đèn tới khuya bên cái bàn ọp ẹp. Trang đầu của cuốn sổ, nàng chép lại ba lần cho thẳng hàng.')
    },
    mc1_2: {
        title: 'Buổi Giảng Đầu Tiên',
        intro: DL.say(
            'khai_tan|Bao giờ giảng thì báo trước ta một canh giờ. Người nghe đạo thì hay đói.'),
        steps: [
            DL.talk('khai_nguu', 'co_lac',
            
            'khai_nguu|Sư phụ, trẻ con trong vùng nghe có người dạy không lấy tiền, tới mười một đứa rồi. Chúng ngồi hết ghế, con ngồi đất.',
            'me|Chúng nó biết chữ không?',
            'khai_nguu|Không ạ. Nhưng đứa nào cũng rửa tay rồi. Con bảo đi học thì phải rửa tay, thế là chúng rửa cả chân.',
            'narr|Mười một đôi mắt nhìn ngươi. Bài giảng soạn suốt đêm bỗng dài quá, khó quá, và toàn những chữ chính ngươi cũng chỉ hiểu lơ mơ.',
            'me|...Ai trong các em từng nhịn thở dưới nước? Kể ta nghe xem nào.',
            'narr|Mười một cánh tay giơ lên cùng lúc. Ngươi vo bài giảng soạn suốt đêm lại, nhét vào tay áo.'),
            DL.task('way_preach', 'Mở bảng Đạo lộ, giảng đạo một buổi', () => openWay(), null,
            'khai_nguu|Sư phụ giảng chỗ "khí đi chậm thì tới xa" con hiểu ngay. Giống gánh nước!',
            'narr|Ngươi giảng câu ấy đã ba lần mà chưa từng hiểu nó giống gánh nước. Đêm đó kinh mạch ngươi thông thêm một khúc.',
            'khai_tan|(Ngồi cuối lớp, không ngẩng lên) Mười một đứa, ăn mười chín bát. Một đứa hỏi mai có học nữa không. Ta trả lời là có. Lỡ lời rồi.')
        ],
        outro: DL.say(
            
            'khai_tan|Mười hai đứa. Hai mươi bát.',
            'narr|Ở quê, ba đứa trẻ vẫn ngồi trên bậc giếng tập thở. Đứa bé nhất tìm được tới Cổ Lạc sau hai ngày đi bộ, chân đất, đã rửa.')
    },
    m03: {
        title: 'Láng Giềng Đòi Đất',
        intro: DL.say(
            'khai_tan|Có ba việc xấu. Một, hết muối. Hai, mái đông lại dột. Ba, ngoài cổng có người áo xanh cầm công văn.'),
        steps: [
            DL.talk('to_dao', 'co_lac',
            'to_dao|Ta được phái tới nói rằng Cổ Lạc Trấn thuộc địa giới Thanh Vân. Trên giấy tờ là vậy.',
            'khai_tan|Giấy đó đóng dấu từ hai trăm năm trước, đã thu thuế lần nào chưa? Chưa? Vậy thì hết hạn.',
            'me|Trưởng lão nhà cô muốn trấn này để làm gì? Hai trăm năm nay bỏ hoang.',
            'to_dao|Họ không muốn trấn. Họ chỉ không muốn có ai treo biển. Hôm qua có người đếm: đã có sáu kẻ bị trả về đi thẳng sang bên này.',
            'to_dao|(Nhỏ giọng) Cãi hay lắm. Để ta về bảo họ là cãi không lại. Mà này, ở Vạn Mộc Lâm có con Yêu Vương đang tràn về phía các ngươi đấy.'),
            DL.hunt('vu_moc_lam', 'Thanh Lân Mãng', 3,
            'narr|Mãng xà trườn tới đâu, lau đổ rạp tới đấy. Đằng sau lưng ngươi là mười chín cái giường, kê sát nhau cho đỡ lạnh.',
            'khai_nguu|Sư phụ, bọn nhỏ hỏi rắn này ăn được không ạ. Con bảo để con hỏi.'),
            DL.boss('thanh_lan',
            'khai_nguu|Sư phụ giết được Yêu Vương! Da nó lợp được cả giảng đường!',
            'khai_tan|Bốn mươi hai tấm. Còn thừa ba tấm làm áo mưa.',
            'narr|Trong bụng nó có ba thẻ đệ tử Thanh Vân, tên trên thẻ đã bị cạo. Tô Thanh Dao cầm lên xem, không nói, bỏ cả ba vào tay áo.'),
            DL.talk('lang_phong', 'co_lac',
            'lang_phong|Một cái trấn ma mà cũng dám treo biển ngang hàng Thanh Vân. Hôm nay ta tới gỡ biển.',
            'khai_nguu|Biển đó ta khắc ba ngày!',
            'lang_phong|Ta tập kiếm từ năm bốn tuổi. Sáu tuổi thì cha ta mất, ta tập nốt bài rồi mới về chịu tang. Còn các ngươi thì cứ gõ cổng là được vào.',
            'me|Phải. Cứ gõ là được vào. Ngươi có muốn gõ không?',
            'lang_phong|...Rút kiếm!'),
            DL.boss('lang_phong_1',
            'lang_phong|Ngươi... một kẻ dạy đám bị trả về...',
            'me|Bọn họ bị trả về, chứ không bị hỏng.',
            'narr|Hắn nhìn lũ trẻ đứng sau lưng ngươi, đứa nào cũng cầm một cái gì đó: chổi, muôi, nửa viên gạch. Hắn tra kiếm vào vỏ, ba lần mới vừa.',
            'chuong_mon|(Thư gửi tới) "Láng giềng thân mến: biển treo hơi lệch sang trái. Có dịp mời qua uống trà."')
        ],
        outro: DL.say(
            
            'khai_nguu|Lệch thật. Để con kê lại! ...Sư phụ cười gì thế ạ?',
            'me|Cứ để lệch. Sang tuần ta sang uống trà, cho ông ấy có chuyện mà nói.',
            'narr|Sáng sau, có tấm da rắn được trải lên mái. Mưa rơi trên đó nghe như tiếng trống. Lũ trẻ nằm im nghe suốt buổi trưa.')
    },
    mc2_0: {
        title: 'Trà Láng Giềng',
        intro: DL.say(
            'narr|Từ chân núi lên cổng Thanh Vân có bao nhiêu bậc, Đại Ngưu vẫn nhớ từng bậc. Hắn không chịu lên cùng.'),
        steps: [DL.talk('chuong_mon', 'thanh_van',
            
            'narr|Trong phòng trà chỉ có hai cái ghế. Vân Hạc ngồi xuống bậc cửa, nhường ghế cho ngươi. Ngươi cũng ngồi xuống bậc cửa.',
            'chuong_mon|Chưởng môn trẻ, đồ đệ ngươi đông chưa?',
            'me|Mười chín. Không đứa nào linh căn trên trung phẩm.',
            'chuong_mon|Ta có ba trăm đứa thượng phẩm, mà mỗi năm mất vài đứa không rõ lý do. Buổi tối nhớ đếm đầu người. Đếm to lên cho chúng nghe.',
            'me|Mất là sao ạ?',
            'chuong_mon|Sổ ghi là đi hái thuốc. Sổ nhà ta viết chữ đẹp lắm. Người giữ sổ chép kinh ba mươi năm, chưa sai một nét.',
            'me|Lão tiên sinh nghi ông ta?',
            'chuong_mon|Ta đã uống trà với ông ta ba mươi năm. Già rồi, đổi người uống trà cùng khó lắm. (Đẩy hộp trà sang) Của nhà bên. Đừng nói với ai là ta nghi.',
            'khai_nguu|(Từ ngoài cổng gọi với vào, rất to) Sư phụ ơi! Đến giờ đếm chưa ạ?!')],
        outro: DL.say(
            
            'narr|Tối đó ngươi đứng giữa sân, đếm to lần đầu. "Mười chín!" có tiếng đáp từ trong bếp, miệng còn đầy cơm. Rồi cả lũ cười.',
            'khai_tan|Thiếu một người. Người quên đếm mình.')
    },
    mc2_1: {
        title: 'Đếm Thiếu Một',
        intro: DL.say(
            'narr|Bữa tối, bát xếp ngay ngắn trên bàn. Có một bát nguội mà không ai nhận.'),
        steps: [
            DL.talk('khai_tan', 'co_lac',
            
            'khai_tan|Hai mươi ba, hai mươi bốn... Thiếu một. Con bé Cỏ, chín tuổi. Có người áo đen hứa cho nó linh đan.',
            'me|Ai thấy nó sau cùng?',
            'khai_tan|Ta. Giờ Dậu nó tới hỏi ta một đấu gạo nuôi được mấy người mấy ngày. Ta bảo đừng hỏi vớ vẩn. ...Nó hỏi vì muốn bớt đi một miệng ăn.',
            'khai_nguu|Vết chân đi về Tử Vong Cốc! Sư phụ, con mang đòn gánh theo!',
            'me|Mang cả bánh nữa. Lúc tìm thấy thì nó đang đói.'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3,
            'narr|Con bé Cỏ ngồi trong một cái lồng tre, hát để không sợ. Cạnh lồng là bốn cái lồng rỗng, mỗi lồng có một thẻ đệ tử Thanh Vân bị cạo tên.',
            'narr|Bài hát ấy là bảng đếm số Tần Thư dạy, nó tự ghép vào điệu hát ru. Nó hát tới một ngàn không trăm lẻ hai.',
            'khai_nguu|Về nhà thôi, Cỏ. Hôm nay có cháo thịt.',
            'me|Từ giờ ai hỏi gì cũng không phải là vớ vẩn. Ghi vào bia, Tần Thư.',
            'khai_tan|Ta ghi rồi. Hòn đá đầu tiên, dòng đầu tiên. Ta khắc hơi sâu tay.')
        ],
        outro: DL.say(
            'khai_tan|(Múc cháo, đặt mạnh cái bát xuống bàn) Một đấu gạo nuôi được mười người một ngày. Hôm qua ta quên trả lời.',
            'narr|Cỏ ăn hết ba bát. Từ đêm đó, đứng giữa sân đếm to nhất là nó.')
    },
    mc2_2: {
        title: 'Hai Chưởng Môn Tương Lai',
        intro: DL.say(
            'narr|Bốn cái thẻ gỗ bị cạo tên nằm trên bàn bếp. Tần Thư đã lau sạch, xếp theo cỡ tay của chủ cũ.'),
        steps: [DL.talk('to_dao', 'co_lac',
            
            'to_dao|Bốn cái thẻ này là sư đệ sư muội ta. Tông môn bảo họ xuống núi hái thuốc.',
            'me|Nhà ta đếm đầu người mỗi tối. Nhà cô đếm sao?',
            'to_dao|Nhà ta đếm bằng sổ. Sổ do Hắc Bào Trưởng Lão giữ.',
            'me|Cô đã hỏi ông ta chưa?',
            'to_dao|Mỗi sáng. Ông ta rót nước cho ta, bảo chắc bọn trẻ ham chơi. Hôm qua thì ông ta hỏi lại: bên láng giềng có bao nhiêu đứa trẻ?',
            'narr|Cỏ đứng nép sau cửa bếp. Nghe tới giọng rót nước, nó làm rơi cái bát.',
            'khai_tan|Con bé nhận ra ai thì nó không nói được. Nhưng nó đang nhìn chằm chằm vào tay áo cô. Người ấy có tay áo thêu mây đen phải không?',
            'to_dao|...Mùi trầm nữa. Đúng không em? Mùi trầm.',
            'me|Cô ở lại ăn cơm đã. Mặt cô trắng bệch kìa.',
            'to_dao|Ta mà ngồi xuống thì không đứng dậy được nữa mất.')],
        outro: DL.say(
            'to_dao|Đêm nay ta canh hầm đan của ông ta. Nếu ông ta xuống núi thì các ngươi sẽ thấy đuốc xanh trên cổng nhà ta. Nhớ đếm cho đủ.')
    },
    m04: {
        title: 'Kẻ Mua Trẻ Con',
        companion: { npc: 'khai_nguu', path: 'the', bye: 'Con về đóng lại cửa. Đêm nay con ngủ ngang ngưỡng cửa.' },
        premise: 'Hắc Bào Trưởng Lão mất một đứa trẻ, và hắn biết nó đang ở Cổ Lạc Trấn. Dưới giếng trấn còn có một mạch linh khí hắn tìm từ lâu.',
        intro: DL.say(
            'narr|Quá canh hai. Trên cổng Thanh Vân xa tít có một đốm đuốc xanh vừa thắp lên.'),
        beats: [
            { talk: 'khai_nguu', loc: 'co_lac', why: 'Đêm nay Hắc Bào sẽ tới', sum: 'Đại Ngưu lùa hết trẻ con xuống hầm rượu.', say: DL.say(
            'khai_nguu|Trẻ con xuống hầm hết rồi, Tần Thư kể chuyện cho chúng nghe. Con đứng đây với sư phụ.',
            'me|Sợ không?',
            'khai_nguu|Sợ. Mà chân con to, đứng rồi thì khó chạy.',
            'narr|Hắn chặn cửa hầm bằng cả hai thùng nước. Nước đầy tới miệng, không sánh giọt nào. Tay hắn thì sánh.',
            'me|Ngươi biết đòn nào rồi?',
            'khai_nguu|Dạ, gánh, đỡ, đặt xuống. Sư phụ mới dạy tới đó.') },
            { fight: { defend: { loc: 'co_lac', waves: 4, label: 'Giữ cửa hầm có lũ trẻ', structure: 'gate', foes: [{ name: 'Thi Khôi', kind: 'golem' }, { name: 'Đạo Phỉ Cổ Lạc', kind: 'human' }] } }, join: true, why: 'Thi Khôi tràn qua tường trấn', lead: 'Cửa hầm sau lưng con! Không con nào qua được đâu!', sum: 'Cửa hầm còn nguyên.', say: DL.say(
            'narr|Trong hầm vọng lên tiếng Tần Thư kể chuyện, giọng đều đều: "...rồi con rồng ấy mở sổ ra xem, thấy mình còn nợ công chúa ba lạng." Không đứa nào khóc.',
            'khai_nguu|Đặt xuống! Đặt xuống! Nằm yên đấy cho ta!') },
            { fight: { boss: 'phan_do' }, cmp: 'guard', why: 'Hắc Bào Trưởng Lão tự tới', lead: 'Sư phụ đánh đi! Con đứng đây!', sum: 'Hắc Bào Trưởng Lão ngã bên miệng giếng.', say: DL.say(
            'phan_do_say|Chỉ vì... một đám phế linh căn... Ma Uyên sắp mở, Thanh Vân chỉ là bữa ăn đầu tiên...',
            'narr|Lão già hiền từ ngã vào thành giếng. Trong tay áo rơi ra một túi kẹo mạch nha, thứ kẹo vẫn phát cho trẻ con ngày rằm.',
            'khai_tan|Hai mươi tư. Đủ cả.',
            'me|Đếm lại lần nữa đi.',
            'khai_tan|Hai mươi tư. ...Ta đếm lần thứ tư rồi đấy.') },
            { talk: 'to_dao', loc: 'co_lac', cmp: 'leave', why: 'Thanh Vân tới nhận người', sum: 'Thanh Vân và tông môn của ngươi thành đồng minh.', say: DL.say(
            'to_dao|Ta xuống tới nơi thì cửa hầm đan khóa ngoài. Ta chém khóa, gãy cả kiếm.',
            'to_dao|Dưới hầm đan của Hắc Bào còn mười một đệ tử mất tích, sống cả. Bốn đứa không muốn về Thanh Vân nữa. Chúng hỏi xin ở lại đây.',
            'narr|Bốn đứa bé đứng ở cổng, không dám bước qua. Cỏ chạy ra, đếm to: hai mươi lăm, hai mươi sáu, hai mươi bảy, hai mươi tám. Rồi dắt vào.',
            'khai_tan|Thêm bốn miệng ăn. ...Thêm bốn đôi tay. Ghi sổ.') }
        ]
    },
    mc3_0: {
        title: 'Mái Thứ Mười Hai',
        steps: [
            DL.talk('khai_tan', 'co_lac',
            'khai_tan|Nguyên Anh rồi thì phải ra dáng chưởng môn. Người ta đồn {sect} có vị tiên trưởng ngày nào cũng tự rửa bát.',
            'me|Hôm đó tới phiên ta mà.',
            'khai_tan|Ta biết. Nhờ lời đồn ấy mà hôm nay có thêm sáu người xin nhập môn.',
            'narr|Sáu người ấy đang đứng ngoài sân, đứa nào cũng đã tự cầm sẵn cái bát của mình.',
            'khai_tan|Có một người linh căn thượng phẩm. Ta hỏi sao không lên Thanh Vân. Hắn bảo ở đó phải giỏi mới được ở lại, hắn thì muốn thử có hôm dở.',
            'me|Cho ở. Xếp phiên rửa bát.'),
            DL.task('way_preach', 'Giảng đạo cho lớp mới', () => openWay(), null,
            
            'khai_nguu|Bài này để con giảng phụ cho mấy đứa nhỏ nhé sư phụ? Con hiểu theo kiểu gánh nước, chúng nó thích lắm.',
            'narr|Giảng tới "vận khí qua vai", Đại Ngưu đặt đòn gánh lên vai một đứa trẻ. "Nặng bên nào thì thở bên ấy." Cả lớp ồ lên. Ngươi cũng suýt ồ lên.',
            'me|Câu đó ai dạy ngươi?',
            'khai_nguu|Dạ, hai thùng nước.')
        ],
        outro: DL.say(
            'narr|Sổ gạo hôm ấy có thêm một dòng do chính tay Đại Ngưu viết, sai ba chỗ: "Con đã giảng một bài."',
            'khai_tan|Ta không sửa. Trang này không phải để tính toán.')
    },
    mc3_1: {
        title: 'Tiếng Trống Trong Trấn Mình', needsSide: [],
        steps: [
            DL.talk('to_dao', 'co_lac',
            'to_dao|Dân quanh đây nói đêm nào cũng nghe trống. Tiếng trống phát ra từ trấn các ngươi.',
            'khai_nguu|Bọn ta có mỗi cái chuông nứt thôi mà!',
            'narr|Dưới nền miếu cũ có một mặt trống da, ai đó vừa chôn chưa lâu.',
            'narr|Cỏ áp tai lên mặt trống, rồi lùi ra. "Nó gọi ai ấy sư phụ ạ. Mà gọi bằng tên của người khác."',
            'me|Ai vào miếu này mà qua được mắt cô, Tần Thư?',
            'khai_tan|Không ai qua mắt ta cả. Chỉ có người ta cho qua. Đợi ta giở sổ.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4,
            
            'narr|Âm hồn là dân trấn cũ. Chúng không đánh vào nhà nào có trẻ con ngủ.',
            'khai_tan|Tháng trước Lăng Phong tới xin lỗi vụ cái biển, rồi đứng một mình trong miếu này nửa buổi. Ta có ghi sổ khách. Người như hắn mà biết xin lỗi, đáng lẽ ta phải ngờ.',
            'to_dao|Sư huynh ta mà xin lỗi? Từ bé tới giờ huynh ấy chưa... (Ngừng) Trống này da thú gì vậy?',
            'me|Không phải da thú. Đem chôn cho tử tế đi. Đừng cho lũ nhỏ biết.',
            'to_dao|Trống gọi mãi thì dân quanh đây sẽ tới đốt trấn nhà ngươi, khỏi cần ai động tay. ...Huynh ấy tính cả rồi.')
        ],
        outro: DL.say(
            'narr|Đại Ngưu đào cái huyệt nhỏ dưới gốc cây. Âm hồn dân trấn đứng quanh, bỏ nón. Từ đêm ấy trấn không còn nghe tiếng trống.')
    },
    mc3_2: {
        title: 'Sổ Của Thương Hội',
        intro: DL.say(
            'khai_tan|Gạo còn bảy ngày. Ta sẽ mặc cả. Chưởng môn đứng bên cạnh, làm mặt đói.'),
        steps: [DL.talk('thuong_hoi', 'van_long',
            
            'thuong_hoi|{sect} hỏi mua chịu ba mươi bao gạo à? Được, đổi lấy tin: ai đặt lưu huỳnh gấp ba tháng nay thì ngươi đi mà hỏi láng giềng nhà ngươi ấy. Người đẹp trai nhất.',
            'me|Người ấy mua lưu huỳnh làm gì?',
            'thuong_hoi|Lưu huỳnh trộn với máu yêu thì vẽ được trận gọi ma. Trộn với hạt tiêu thì đuổi được muỗi. Ta mong là hắn bị muỗi đốt.',
            'me|Sao bà nói với tôi?',
            'thuong_hoi|Vì hồi ta bảy tuổi, có người cho mẹ ta mua chịu mười bao gạo. Bà ấy trả hết trong hai mươi năm. Ta thì tính lãi, nhưng ta tính rẻ.',
            'khai_tan|Gạo này ghi vào mục "nợ tử tế".',
            'khai_tan|(Vừa ra khỏi cửa) Lúc nãy ta bảo chưởng môn làm mặt đói. Diễn khéo lắm.',
            'me|Ta đói thật.')],
        outro: DL.say(
            'khai_tan|Ta coi sổ hai mươi năm, nợ nào cũng nằm bên trái. Hôm nay phải kẻ thêm một cột. ...Trời, lệch cả trang.',
            'khai_tan|Còn một việc. Láng giềng đẹp trai nhất, đặt lưu huỳnh. Miếu nhà mình chưa có then cửa đâu nhé.')
    },
    m05: {
        title: 'Lò Lửa Cho Mùa Đông',
        steps: [
            DL.talk('khai_tan', 'co_lac',
            'khai_tan|Mùa đông tới, bốn mươi hai người, củi đủ chín ngày. Sư phụ hóa Thần cần địa hỏa, bọn ta cần lò sưởi. Đi một chuyến được cả hai.',
            'me|Củi chín ngày, còn mùa đông thì chín mươi. Cô để bọn trẻ ngủ chung à?',
            'khai_tan|Ngủ chung một phòng, đắp chung bảy cái chăn. Đứa nằm ngoài cùng mỗi đêm một phiên. Phiên hôm qua là Đại Ngưu, nó chiếm hết chỗ của ba đứa.',
            'khai_nguu|Tại con nằm ngoài cho gió khỏi vào!',
            'khai_tan|Ta biết. Nên ta mới không ghi lỗi.'),
            DL.hunt('xich_diem', 'Hỏa Ma', 4,
            
            'khai_nguu|Con gánh được hai thùng lửa! Nóng tí thôi!',
            'narr|Hắn gánh lửa y như gánh nước, bước rất êm, không rơi tàn nào. Hỏa Ma nhìn theo cũng quên cả đánh.',
            'khai_tan|(Lời dặn viết trong gói bánh) "Lửa thì mang về hai thùng. Người thì mang về đủ. Thiếu cái nào ta trừ lương cái đó."'),
            DL.boss('hoa_ma_vuong',
            'mac|Lão quét lá đi ngang thôi. Người ta lấy lửa này luyện thần binh, ngươi lấy về nấu cháo?',
            'me|Nấu cháo trước, luyện sau.',
            'mac|Được. Lửa này lão quen lâu rồi, chưa thấy ai cho nó việc tử tế như thế.',
            'me|Lão nấu cháo giỏi không?',
            'mac|Dở. Nhưng ta nhóm lửa thì khéo. Nhỏ lửa thôi, đảo cho đều tay. Dạy người cũng thế, mà chuyện này ta học muộn mất rồi.')
        ],
        outro: DL.say(
            'khai_tan|Địa hỏa ngàn năm, dùng để hong tất. Ta ghi vào mục nào bây giờ?',
            'narr|Lò sưởi đặt giữa giảng đường. Đêm đầu tiên, bốn mươi hai người ngủ mà không phải tranh nhau nằm giữa.')
    },
    mc4_0: {
        title: 'Bài Thơ Trên Giảng Đường',
        intro: DL.say(
            'khai_nguu|Sư phụ nhắm mắt vào đã! Bước lên bậc! Bậc nữa! ...Ối, thiếu một bậc. Sư phụ có đau không?'),
        steps: [DL.talk('khai_nguu', 'co_lac',
            'narr|Giảng đường lợp da rắn đã xong. Trên cột có hàng chữ xiêu vẹo, mỗi đứa trẻ viết một chữ: "Ở đây không ai bị trả về."',
            'narr|Chữ "trả" thiếu nét, chữ "ai" to gấp đôi các chữ khác. Tần Thư đã định đem sơn sửa lại, đứng dưới cột cả buổi chiều, rồi cất sơn đi.',
            'me|Ai nghĩ ra câu này?',
            'khai_nguu|Chữ "về" là của con. Con tập hai năm đấy.',
            'khai_nguu|Tám đứa cãi nhau xem viết gì. Có đứa đòi viết "Cấm nhổ nước miếng". Suýt nữa thì cả bọn chọn câu ấy.',
            'me|Hai năm một chữ. Có hôm nào muốn bỏ không?',
            'khai_nguu|Hôm nào cũng muốn ạ. Nhưng Cỏ nó bảo chữ ấy mà bỏ thì cả câu thành "Ở đây không ai bị trả". Nghe như quỵt nợ.')]
    },
    mc4_1: {
        title: 'Hạc Của Nhà Bên',
        steps: [
            DL.talk('to_dao', 'co_lac',
            
            'to_dao|Hạc đưa thư của sư phụ ta không về. Ta không rời núi được, trong tông có kẻ đang rình. Nhà bên giúp ta một lần được không?',
            'khai_nguu|Hàng xóm mà! Đi thôi sư phụ!',
            'to_dao|Kẻ rình là người ta biết từ bé. Ta không dám chắc. Ta sợ là ta chắc.',
            'khai_tan|Đi bao lâu? Mấy người? Ta gói bánh.',
            'me|Cô gói cho nhà bên nữa. Người ta canh cả đêm chắc cũng chưa ăn.',
            'narr|Nàng ngồi xuống ghế thấp của lũ trẻ, hai tay ôm bát nước nóng, và không uống.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4,
            'narr|Nửa bức thư trong bụng Tuyết Yêu: "...nếu ta chết, hãy gửi bọn trẻ sang nhà bên..."',
            'narr|Cánh hạc găm một mũi tên. Đại Ngưu rút tên, quấn cánh hạc bằng dải áo của mình, rồi bế nó cả đường về, đi rón rén.',
            'khai_tan|Ta đã bảo rồi, nên lợp thêm mái.',
            'me|Đứa nào bắn con hạc thì biết lão định gửi ai cho ai rồi.',
            'khai_nguu|Bên ấy có bao nhiêu đứa hả sư phụ? Để con đi đốn gỗ trước.')
        ],
        outro: DL.say(
            'narr|Tối đó hạc nằm cạnh lò lửa. Cỏ bón cho nó từng hạt gạo, đếm. Nó ăn đúng một trăm hạt rồi gục đầu ngủ.')
    },
    mc4_2: {
        title: 'Gửi Con Nhà Hàng Xóm',
        intro: DL.say(
            'narr|Con hạc băng cánh đi khập khiễng phía trước, dẫn đường. Tới cửa phòng trà nó quay lại nhìn, giục.'),
        steps: [DL.talk('chuong_mon', 'thanh_van',
            
            'chuong_mon|Đọc rồi à? Ngươi có nhận không?',
            'me|Bao nhiêu đứa?',
            'chuong_mon|Còn lại bao nhiêu thì bấy nhiêu.',
            'me|Kể cả đứa đã vào học ở đây rồi chê nhà tôi dột?',
            'chuong_mon|(Cười) Nhất là đứa đó.',
            'me|Nhà tôi còn chỗ. Lão tiên sinh cũng sang luôn đi.',
            'chuong_mon|Thuyền trưởng thì xuống sau cùng. Ngươi cũng là chưởng môn, ngươi hiểu mà.',
            'narr|Lão lấy trong hộp ra một miếng gỗ nhỏ vót nhọn, đặt vào tay ngươi. "Để kê cái biển," lão bảo. "Khi nào ngươi thấy cần."',
            'narr|Trên bàn cờ, quân trắng đang thua. Lão nhờ ngươi đi hộ một nước. Đi xong thì thua nhanh hơn, lão cười khà khà.')],
        outro: DL.say(
            'khai_nguu|(Đợi ngoài cổng, không chịu vào) Lão ấy nói gì hả sư phụ? Sao sư phụ cầm miếng gỗ mà đi như người mất của thế?')
    },
    m06: {
        title: 'Đêm Cả Tông Đi Cứu Láng Giềng',
        steps: [
            DL.talk('khai_nguu', 'co_lac',
            'khai_nguu|Sư phụ, Thanh Vân cháy!',
            'khai_tan|Chúng ta năm mươi mốt người, chỉ có chín người biết đánh nhau. Đi là lỗ nặng.',
            'narr|Ngoài sân, mấy chục người đã đứng thành hàng, không ai gọi. Kẻ cầm thùng, kẻ cầm chăn ướt. Cỏ đứng cuối, ôm hộp thuốc.',
            'me|Trẻ con ở nhà.',
            'khai_tan|Ta nói rồi. Chúng bảo: thầy dạy đếm đầu người, mà không đi thì đếm ai?',
            'khai_tan|...Ta đã cho gánh nước lên xe hết rồi. Đi thôi.'),
            DL.talk('lang_phong', 'thanh_van',
            'lang_phong|Lũ phế linh căn này kéo tới làm gì? Dập lửa à?',
            'khai_nguu|Ừ!',
            'narr|Lăng Phong nhìn hàng người gầy gò kéo qua cổng. Hắn nhận ra bảy người. Bảy lần, chính hắn đứng ở bậc cổng đó cười.',
            'lang_phong|Thiên tài như ta sao phải đợi ngàn năm? Ma Quân cho ta thứ tông môn không dám cho!',
            'me|Hôm ấy ta hỏi ngươi có muốn gõ cổng nhà ta không, ngươi rút kiếm. Giờ ta hỏi lại.',
            'lang_phong|...Muộn rồi. Thầy ta đang ở trong. Ông ấy cũng không mở cổng cho ta nữa.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Giữ lối cho người Thanh Vân rút ra', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } },
            'narr|Bảy người từng bị cổng này trả về đứng thành hàng, chuyền tay nhau từng thùng nước.',
            'to_dao|Các ngươi... không cần phải...',
            'khai_nguu|Bảy năm ta gánh nước cho chỗ này. Ta thuộc đường!'),
            DL.boss('lang_phong_2',
            'to_dao|Hắn chạy về Ma Uyên rồi. Sư phụ... sư phụ đi rồi.',
            'to_dao|Kiếm rơi khỏi tay sư huynh trước khi người ngã. Ta thấy. Ta không biết phải ghi thế nào vào sổ.',
            'chuong_mon|(Lời để lại) Láng giềng... cái biển nhà ngươi... giờ thẳng rồi đấy.',
            'khai_nguu|(Bỏ thùng xuống. Bảy năm, lần đầu tiên hắn làm đổ nước.)')
        ],
        outro: DL.say(
            'narr|Ngươi về nhà, đem miếng gỗ kê vào sau biển. Nó thẳng băng. Ngươi nhìn một lúc, rồi rút miếng gỗ ra, cất vào ngực áo.')
    },
    mc5_0: {
        title: 'Hai Nhà Một Bếp',
        intro: DL.say(
            
            'narr|Chín mươi bảy cộng năm mươi mốt. Tần Thư đếm chăn ba lần, rồi xé luôn rèm cửa phòng mình.',
            'khai_nguu|Có đứa Thanh Vân hỏi con ngủ ở đâu thì đúng quy củ. Con chỉ cái chỗ gần lò. Nó bảo chỗ ấy dành cho người giỏi. Con bảo ở đây dành cho người lạnh.',
            'narr|Chưa đứa nào khóc. Chúng ngồi ngay ngắn theo thứ bậc, đợi có người bảo cho phép.'),
        steps: [
            DL.choice('to_dao', 'co_lac', 'Chín mươi bảy đệ tử Thanh Vân ngủ chật trong giảng đường da rắn. Tô Thanh Dao đứng ngoài sân: "Có người khuyên ta nhập Thanh Vân vào tông của ngươi. Ngươi nghĩ sao?"', [
                ['Giúp dựng lại Thanh Vân', 'khai_two', [
            'me|Nhà cô thì phải ở chỗ cũ. Nhà tôi cho mượn tay.',
            'me|Hồi các vị trả người về, tôi giận lắm. Nhưng nơi ấy mà mất thì không còn chỗ nào để người ta bị trả về mà tìm sang đây.',
            'to_dao|...Ta sẽ nhớ câu này suốt đời.',
            'khai_tan|Ghi sổ: cho mượn bốn mươi đôi tay, không lãi.'], { rep: { thanh_van: 10 } }],
                ['Mở cổng, ai muốn ở lại thì ở', 'khai_one', [
            'to_dao|Ba mươi hai đứa chọn ở lại. Ta không giận. Ở đây ấm thật mà.',
            'to_dao|Có đứa hỏi ta: sang bên ấy thì con có còn là người Thanh Vân không? Ta bảo ta không biết, con về dạy lại ta nhé.',
            'khai_tan|Ba mươi hai miệng ăn. Ta... ta đi lợp mái.'], { reward: { goldRefs: 10 } }]
            ])
        ],
        outro: DL.say(
            'narr|Sáng hôm sau, hai cái chuông cùng gõ. Một cái ngân dài, một cái nứt, kêu lệch nhau nửa nhịp. Không ai bảo ai chỉnh.',
            'khai_tan|Một trăm bốn mươi tám người, một bữa sáng. Nồi nhà ta chỉ to có thế. Ăn làm ba lượt, đứa nào nhường được thì ăn sau.',
            'to_dao|Mai ta về nhặt gạch. Cho ta xin nắm tro lò của nhà ngươi, mang về nhóm bếp bên ấy.')
    },
    mc5_1: {
        title: 'Long Cung Bán Muối',
        steps: [
            DL.talk('khai_tan', 'co_lac',
            
            'khai_tan|Nuôi hai nhà thì phải kiếm tiền lớn. Long Cung treo thưởng Dạ Xoa phản loạn, trả bằng muối.',
            'khai_co|Con đi với! Tần Thư bảo ai biết đếm tới vạn thì được cầm sổ. Con đếm tới vạn ba rồi.',
            'me|Con có sợ không?',
            'khai_co|Sợ ạ. Mà ở nhà thì con đứng ngoài cổng đợi, cũng sợ, lại không có việc gì làm.',
            'khai_tan|Cho nó đi. Ta mặc cả thì người ta ghét. Nó mặc cả thì người ta thương, mà vẫn mất tiền.',
            'narr|Lính cua gác cổng Long Cung hỏi lệnh bài. Cỏ chìa ra thẻ đi chợ, chữ ký của Tần Thư. Lính cua đọc xong thì đứng nghiêm.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5,
            'narr|Muối đổi gạo, gạo đổi gỗ. Cỏ, giờ đã mười ba tuổi, cầm sổ đi theo, mặc cả với cả rùa.',
            'narr|Lão rùa thủ kho kêu trời, bù thêm hai bao cho nó thôi hỏi. Nó hỏi thêm một câu nữa: "Thế sao Dạ Xoa lại phản hả ông?"',
            'khai_co|Ông ấy bảo ba trăm năm chưa được trả lương. Con ghi vào rồi sư phụ ạ. Nhà mình đừng làm thế nhé.')
        ],
        outro: DL.say(
            'khai_tan|(Lật sổ, xem chữ ký tròn vo của Cỏ) Lãi mười một bao. ...Từ mai nó ngồi cạnh ta.',
            'narr|Tối ấy trên bàn tính sổ có hai ngọn đèn. Một ngọn thấp hơn, kê trên ba quyển sách cũ.')
    },
    mc5_2: {
        title: 'Cái Ghế Của Chưởng Môn',
        steps: [DL.talk('to_dao', 'thanh_van',
            
            'narr|Chính điện Thanh Vân đã có mái. Ở giữa là cái ghế chạm rồng, không ai ngồi, bốn đệ tử đứng canh cho nó khỏi trống.',
            'to_dao|Ngươi ngồi ghế chưởng môn thế nào mà không sợ? Ta ngồi lên là nghe tiếng sư phụ ho.',
            'me|Nhà tôi không có ghế. Tôi ngồi bậc cửa.',
            'to_dao|Ngồi bậc cửa thì ai nghe?',
            'me|Đứa nào đi qua cũng phải chào. Đứa nào có chuyện thì nó ngồi xuống luôn, khỏi phải xin yết kiến.',
            'to_dao|Sư phụ ta tiếp ngươi cũng ngồi bậc cửa đúng không? Ta cứ tưởng tại người đau lưng.',
            'me|Chẻ ra đun cũng tốt. Gỗ ấy cháy đượm lắm.',
            'narr|Hôm sau Tô Thanh Dao chẻ cái ghế gỗ trầm làm củi. Cả Thanh Vân uống trà nóng suốt ba ngày.')],
        outro: DL.say(
            'to_dao|Gỗ trầm mà đun trà thì thơm thật. Các trưởng lão khóc như mưa. Ta mời mỗi người một chén.',
            'me|Có ai uống không?',
            'to_dao|Uống hết. Uống xong mới khóc tiếp.')
    },
    m07: {
        title: 'Người Thầy Phải Nguội',
        intro: DL.say(
            'khai_tan|Người gầy đi sáu cân, đêm nào cũng dậy đếm đầu người hai lượt. Ta không nói chuyện tu hành, ta nói chuyện sổ sách: chưởng môn mà hỏng thì đắt lắm.'),
        steps: [
            DL.go('bang_phong',
            'han_bang|Ngươi mang theo năm chục mối lo mà đòi hợp thể? Thân ngươi nứt ra năm chục mảnh mất.',
            'me|Không bỏ được mối nào cả.',
            'han_bang|Ta không bảo bỏ. Ta bảo đặt xuống bảy ngày. Đồ đệ ngươi không chết đói trong bảy ngày đâu. Giết con rồng rồi ngồi xuống.',
            'me|Lỡ đêm thứ ba có đứa ốm thì sao?',
            'han_bang|Thì có người khác thức với nó. Hay ngươi nghĩ mình không dạy nổi ai việc đó?',
            'narr|Câu ấy lạnh hơn cả tuyết trong cốc.'),
            DL.boss('tuyet_long',
            'narr|Rồng tuyết ngã. Tay ngươi quen thói thò vào ngực áo, tìm cuốn sổ điểm danh. Hàn Băng đã cầm nó từ lúc nào.',
            'han_bang|Bảy ngày nữa trả. Ta giữ sổ kỹ lắm. Ta từng giữ một cuốn ba mươi hai tên.',
            'me|Giờ còn mấy tên?',
            'han_bang|Ngồi xuống đi.'),
            DL.gather('bang_phong', 6, 'Đặt hết mối lo xuống, bảy ngày',
            'narr|Ngày thứ bảy ngươi hớt hải chạy về. Mái không dột, gạo không hết, Đại Ngưu đang giảng bài. Không ai nhận ra ngươi vừa vắng nhà.',
            'narr|Ngươi vừa vui vừa buồn. Hợp thể thành.',
            'khai_co|Sư phụ về rồi à? Sư phụ đi đâu cơ? ...À! Bảy hôm nay đêm nào cũng đủ ạ! Mỗi đứa đếm một phiên!',
            'narr|Ngươi vào bếp, thấy phần cơm của mình vẫn được để trong lồng bàn. Bảy ngày, bảy lần hâm lại.')
        ]
    },
    mc6_0: {
        title: 'Đệ Tử Của Người Khác',
        steps: [DL.talk('han_bang', 'bang_phong',
            
            'narr|Ngươi quay lại Băng Phong Cốc lấy sổ. Hàn Băng trả sổ, bên trong kẹp một tờ giấy cũ: ba mươi hai cái tên, mực đã phai.',
            'han_bang|Ta từng có ba mươi hai đệ tử. Ta dạy họ cách bay lên, quên dạy họ hỏi bay đi đâu.',
            'me|Có ai về không?',
            'han_bang|Không. Ngươi dạy cho kỹ câu hỏi ấy vào.',
            'me|Hồi ấy có ai hỏi bà không?',
            'han_bang|Có một đứa. Nó hỏi: "Lên rồi thì có được về thăm sư phụ không ạ?" Ta bảo người tu hành đừng quyến luyến. Nó xin lỗi ta. Nó đi năm trăm năm rồi.',
            'me|Tôi cũng không biết trả lời. Tôi dạy chúng nó hỏi, mà hỏi tới đấy thì tôi tịt.',
            'han_bang|Vậy thì hơn ta. Ta biết trả lời, và ta trả lời sai.',
            'narr|Nàng tiễn ngươi ra tới tận cửa cốc. Xưa nay chưa ai được tiễn. Nàng đứng đó lâu tới mức tuyết phủ kín hai vai.')],
        outro: DL.say(
            'narr|Tối ấy ngươi thêm vào cuối bài giảng một câu bỏ lửng. Cả lớp đợi, rồi hiểu là ngươi không định nói tiếp.',
            'khai_nguu|Sư phụ quên bài ạ? ...À, không quên. Là chưa có.')
    },
    mc6_1: {
        title: 'Lớp Học Ở Miệng Vực',
        steps: [
            DL.talk('to_dao', 'ma_uyen',
            'to_dao|Cốt Tướng ở vực kéo lên. Bên ngươi cử được mấy người?',
            'khai_nguu|Chín mươi ạ. Ai cũng đòi đi.',
            'to_dao|Chín mươi người ra trận mà ai cũng xách theo hộp cơm?',
            'khai_nguu|Tần Thư bắt ạ. Bà ấy bảo đánh nhau lúc đói thì phí thuốc.',
            'me|Chia ba. Người cũ dắt người mới, không ai đứng một mình. Mất dấu nhau thì đếm to lên.',
            'narr|Giữa sương vực vang lên tiếng đếm, từ một tới chín mươi, rồi quay lại từ đầu. Cốt Tướng nghe thấy, ngơ ngác dừng cả bước.'),
            DL.hunt('ma_uyen', 'Cốt Tướng', 5,
            
            'narr|Trên giáp Cốt Tướng khắc: "Xuống đây còn hơn lên trên." Cỏ chép lại, tối hôm đó đem hỏi giữa lớp: "Trên đó có gì hả sư phụ?"',
            'me|Ta không biết. Để ta đi xem rồi về dạy các con.',
            'khai_co|Nếu trên đó tốt thì sao người này phải khắc vào ngực mình ạ? Con khắc cái gì vào người là vì con sợ quên.',
            'narr|Cả lớp im. Đại Ngưu gãi đầu, bảo cho con nợ câu này. Tần Thư ghi vào sổ: "Nợ: một câu hỏi."',
            'to_dao|Ta từng thề không hỏi câu ấy trước mặt đệ tử, sợ chúng nó hoảng. Hóa ra trẻ con hỏi thì cũng chẳng đứa nào hoảng.')
        ]
    },
    mc6_2: {
        title: 'Cuốn Sổ Của Hai Nhà',
        steps: [DL.talk('to_dao', 'thanh_van',
            
            'narr|Hai cuốn sổ đặt cạnh nhau trên bàn đá dưới gốc tùng. Cuốn của Thanh Vân bìa gấm. Cuốn của Tần Thư dính cháo.',
            'to_dao|Sổ phi thăng của Thanh Vân, sau mỗi cái tên là một dấu hỏi.',
            'khai_tan|Để ta sang giúp kiểm sổ. Riêng đời sư phụ cô đã tiễn một trăm lẻ ba người, không ai báo tin về. Làm ăn mà vậy là mất trắng rồi.',
            'me|Cô ghi hộ tôi một cột nữa: "đã hỏi".',
            'khai_tan|Hỏi ai?',
            'me|Hỏi người đi lên, trước khi đi. Hỏi họ có biết mình đi đâu không.',
            'to_dao|Bao nhiêu năm, chỉ có bà giữ sổ nhà bên dám gọi đúng tên chuyện này.',
            'to_dao|Mà ghi thêm tên này. Lăng Phong. Không phi thăng, nhưng cũng đi mà không ai biết về đâu. Đánh dấu hỏi giống mọi người.',
            'khai_tan|Dấu hỏi của hắn, ta kẻ to hơn một tí. Loại nợ này khó đòi.')],
        outro: DL.say(
            'narr|Hôm đó hai nhà ăn chung một nồi canh. Tần Thư với Tô Thanh Dao cãi nhau xem bên nào nợ bên nào bao nhiêu củ cải.',
            'to_dao|Ngươi định xuống Ma Uyên hỏi tên kia đúng không? Ta nhìn cái mặt ngươi là biết. Ta xuống cùng.')
    },
    m08: {
        title: 'Ma Quân Nhận Học Trò',
        intro: DL.say(
            'khai_nguu|Sư phụ xuống vực thì xuống. Con cho cả lớp học thuộc bài "đặt xuống" rồi. Ai lên trước thì người ấy nấu cơm.'),
        steps: [
            DL.go('ma_uyen',
            'ma_quan|Ngươi nhận những kẻ bị trả về. Ta cũng thế. Quân của ta toàn là người mà tông môn các ngươi vứt đi.',
            'me|Vậy sao ông bắt trẻ con nhà tôi?',
            'ma_quan|Để chúng khỏi bay lên. Ở dưới này làm ma, còn hơn lên đó làm thứ không có tên.',
            'narr|Quanh vực, đám ma binh ngồi bên những bếp lửa nhỏ, vá áo cho nhau. Có kẻ dạy kẻ khác viết tên. Hắn không cho ngươi nhìn lâu.',
            'me|Ông dạy họ những gì?',
            'ma_quan|Một câu thôi: đừng lên. Dạy có một câu mà ba ngàn năm vẫn có đứa không thuộc. Lăng Phong thì ngày nào cũng nhìn lên.'),
            DL.hunt('ma_uyen', 'Vực Ma', 5,
            'narr|Vực Ma đánh như người giữ nhà. Con nào ngã cũng ngoái lại nhìn mấy cái bếp lửa.',
            'me|Bếp nhà họ, đừng ai giẫm lên.'),
            DL.boss('ma_quan',
            'ma_quan|Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta... Bọn dưới này... ngươi có nhận không?',
            'me|Nhận. Ai gõ cổng thì được vào.',
            'khai_tan|Bao nhiêu người?',
            'narr|Một trăm lẻ sáu người. Tần Thư quay đi, tính nhẩm bằng ngón tay, tính xong thì xắn tay áo.',
            'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?')
        ],
        outro: DL.say(
            'narr|Linh khí dưới đáy vực bốc lên, bay ngược về trời như ở mọi nơi. Kẻ chặn dòng đã không còn. Đêm đó Cỏ đếm lâu hơn mọi đêm.')
    },
    mc7_0: {
        title: 'Đài Chỉ Có Đường Lên',
        intro: DL.say(
            'khai_co|Sư phụ xem đài thôi đúng không ạ? Xem thôi. Con đóng gói cơm một bữa, chứ không phải nhiều bữa.'),
        steps: [DL.talk('dai_su', 'phi_thang',
            
            'dai_su|Chưởng môn mà bỏ đồ đệ phi thăng à?',
            'me|Sau này thể nào cũng có đứa đi. Tôi đi trước xem đường có an toàn không.',
            'dai_su|Ba trăm năm, lần đầu có thầy đi dò đường cho trò. Mọi lần đều ngược lại.',
            'narr|Trên mặt đá có vết giày của những người đã đứng đợi cột sáng. Có vết rất nhỏ, chắc chưa tới mười lăm tuổi.',
            'me|Đứa nhỏ này đi một mình?',
            'dai_su|Một mình. Nó hỏi ta trên ấy có bánh đa không. Ta bảo chắc là có. Hai mươi năm nay ta cứ nghĩ mãi câu ấy.',
            'me|Lần sau ông cứ bảo ông không biết.',
            'dai_su|Người ta đi tới đây rồi, nghe "không biết" thì ai còn dám bước. ...Mà có khi thế lại phải.',
            'narr|Ngươi lấy phấn viết lên bậc cuối cùng của đài: "Nghĩ kỹ chưa?" Ông thợ già đứng nhìn, không xóa.')],
        outro: DL.say(
            'dai_su|Lúc ngươi đi, ta sẽ đếm hộ xuống. Nếu nghe thấy tiếng đáp thì ta gõ chuông.')
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        intro: DL.say(
            'khai_nguu|Con mang ba mươi đứa đi dự... à không, đi xem. Đứng xa thôi ạ. Xa bằng ba cái mái.'),
        steps: [DL.hunt('phi_thang', 'Lôi Thú', 5,
            'narr|Mỗi lần sét đánh xuống, ba mươi đứa trẻ cùng "ồ". Mỗi lần ngươi né được, chúng vỗ tay. Lôi Thú bối rối, đánh hụt.',
            'khai_nguu|Hạch sấm này gắn lên mái giảng đường được không sư phụ? Để tụi nhỏ tập quen, sau này đứa nào độ kiếp cũng đỡ sợ.',
            'me|Gắn thì gắn, buộc dây xuống giếng. Đứa nào sợ thì cho ngồi trong nhà nghe tiếng thôi.',
            'khai_co|Con hỏi hộ đứa bé kia: sét có đau không ạ?',
            'me|Đau.',
            'khai_co|(Quay lại, hét to) Thầy bảo đau!',
            'narr|Ba mươi đứa nhìn ngươi, mắt tròn xoe. Trước giờ chưa có người lớn nào nói với chúng là đau.',
            'khai_nguu|Thế mà thầy vẫn đứng dậy kìa. Đứa nào chép câu ấy đi. ...Khoan, câu ấy có viết ra được đâu nhỉ?')],
        outro: DL.say(
            'narr|Mái giảng đường từ đó thỉnh thoảng nổ lách tách. Lúc đầu cả trường chui gầm bàn. Tháng sau thì chỉ còn mỗi Tần Thư.')
    },
    mc7_2: {
        title: 'Chưởng Môn Đời Thứ Hai',
        intro: DL.say(
            'narr|Bàn ăn tối ấy kê giữa sân, dài bằng ba cái cửa ghép lại. Một trăm hai mươi người ngồi, chưa ai cầm đũa.',
            'khai_tan|Ăn đi rồi nói. Nói rồi thì chẳng ai ăn nổi.'),
        steps: [
            DL.choice('khai_tan', 'co_lac', '"Người đi rồi thì ai giữ {sect}?" Tần Thư hỏi, bút đã chấm mực sẵn.', [
                ['Đại Ngưu', 'khai_heir_nguu', [
            'khai_nguu|Con... con mới học tới chữ "chưởng" thôi mà!',
            'me|Ngươi là người đầu tiên bị trả về mà vẫn không giận ai. Đủ rồi.',
            'khai_tan|Ta không giận. Ta chuẩn bị sẵn giấy cho hắn điểm chỉ rồi.',
            'khai_nguu|Lỡ con dạy sai thì sao ạ?',
            'me|Thì có đứa sẽ cãi. Đứa nào cãi thì ngươi xới cho nó bát cơm trước.']],
                ['Tần Thư', 'khai_heir_tan', [
            'khai_tan|Ta biết ngay. Vì ta là người duy nhất biết còn bao nhiêu gạo.',
            'me|Và vì cô là người duy nhất từng khuyên ta đừng đi cứu láng giềng, rồi đi trước cả ta.',
            'khai_nguu|Vậy ta làm gì?',
            'khai_tan|Ngươi ăn ít thôi.']]
            ])
        ],
        outro: DL.say(
            
            'narr|Chùm chìa khóa có bảy cái, sáu cái không còn cửa để mở. Người nhận nó cầm rất chặt.',
            'khai_co|Vậy ai giữ việc đếm đầu người ạ? ...Con giữ nhé? Con không đánh rơi ai đâu.',
            'narr|Đêm đếm đầu người, lần đầu tiên không phải ngươi hô. Từ giữa sân có tiếng con bé vang lên, trong veo, và ngươi đáp như mọi người.')
    },
    m09: {
        title: 'Kiếp Có Người Che Ô',
        intro: DL.say(
            'khai_tan|Đan độ kiếp giá bằng ba năm gạo. Ta đã nói với cả nhà là không đủ tiền. Ta nói thế để đừng đứa nào biết. Thế mà.'),
        steps: [
            DL.gather('van_long', 8, 'Cả tông góp tiền mua đan độ kiếp',
            'thuong_hoi|Một trăm hai mươi túi tiền, túi nào cũng bé. Có túi đựng hai cái cúc áo. Ta nhận cả cúc áo.',
            'me|Cúc áo của ai?',
            'thuong_hoi|Đứa bé đi chân đất tìm tới cổng nhà ngươi hồi nào ấy. Giờ nó mặc áo hở ngực, bảo mát.',
            'me|Bà trả lại hộ tôi.',
            'thuong_hoi|Không. Ta khâu nó vào áo ta rồi. Cả đời làm ăn, cái này lãi nhất.'),
            DL.go('phi_thang',
            'narr|Lôi vân kéo kín trời. Dưới chân đài, hai tông môn đứng chung một hàng, ai cũng mang ô. Ô thì che được gì đâu.',
            'to_dao|Ta bảo mang ô thì chẳng ích gì. Đại Ngưu bảo cứ mang, để người trên kia thấy là dưới này có người đứng.',
            'khai_nguu|(Hét) Sư phụ! Gánh, đỡ, đặt xuống! Sét nặng thì đặt xuống ạ!',
            'me|(Hét lại) Nhớ rồi!',
            'khai_co|Một trăm hai mươi! Đủ cả! Sư phụ là số một trăm hai mốt! Sư phụ đáp đi!'),
            DL.boss('thien_kiep',
            'narr|Giữa hai đạo sét, ngươi hét "Có!". Từ dưới đất có tiếng vỗ tay rần rần, át cả sấm.',
            'mac|Sống à? Tốt. Dưới kia chúng nó la ghê quá, lão quét lá cũng không yên.',
            'me|Lão cũng mang ô cơ à?',
            'mac|(Giấu ra sau lưng) Đi ngang thôi. Tiện tay.')
        ],
        outro: DL.say(
            'narr|Mây tan. Hai tông môn đứng dưới một trăm hai mươi cái ô thủng lỗ chỗ vì tàn sét, cãi nhau xem ô nhà nào thủng nhiều hơn.')
    },
    mc8_0: {
        title: 'Không Còn Ai Cần Hỏi',
        intro: DL.say(
            'narr|Ngươi soạn sẵn ba bài, ngồi đợi trên bậc cửa từ sáng. Bóng nắng đi hết sân. Không đứa nào ghé.'),
        steps: [DL.talk('khai_nguu', 'co_lac',
            
            'khai_nguu|Sư phụ ơi, hôm nay cả ngày không đứa nào cần hỏi sư phụ. Con sợ sư phụ buồn nên lên hỏi đại một câu.',
            'me|Câu gì?',
            'khai_nguu|...Sư phụ ăn cơm chưa?',
            'me|Ăn rồi. Hôm nay lớp học gì?',
            'khai_nguu|Học chuyện hai người cãi nhau mà cả hai cùng đúng ạ. Bài do Cỏ nghĩ ra. Con ngồi nghe, không xen vào được câu nào.',
            'me|Ngươi có buồn không?',
            'khai_nguu|Con... con vui, mà chân tay thừa thãi. Sư phụ cũng thế ạ?',
            'narr|Hai thầy trò ngồi cạnh nhau, chân tay thừa thãi, nghe từ trong lớp vọng ra tiếng cãi nhau rất to.',
            'khai_nguu|Hồi trước con đứng ngoài cổng người ta, con thèm nhất là được nghe tiếng ồn ở trong. Giờ con ở trong rồi.')],
        outro: DL.say(
            'me|Đi. Hai ta đi gánh nước.')
    },
    mc8_1: {
        title: 'Mười Năm Gạo',
        intro: DL.say(
            'khai_tan|Người bảo người sẽ về. Ta tin. Nhưng sổ sách thì không được phép tin. Mười năm gạo, trả trước.'),
        steps: [DL.gather('van_long', 4, 'Trả trước mười năm tiền gạo cho hai nhà',
            'thuong_hoi|Cô bé Cỏ đứng tên mặc cả. Ta làm ăn sáu mươi năm, hôm nay mới bị lỗ.',
            'khai_co|Bác Kim Nương bảo giảm hai phần. Con bảo: bác ơi, thế mười năm nữa bác có còn ở đây không ạ? Bác ấy im một lúc rồi giảm bốn phần.',
            'thuong_hoi|Nó hỏi thật lòng, thế mới chết. Ta đang tính xem mười năm nữa ta bao nhiêu tuổi thì nó đã đếm xong bao gạo.',
            'me|Còn chỗ tiền thừa?',
            'khai_co|Con mua giấy. Để viết thư cho sư phụ. Mỗi ngày một tờ, mười năm thì ba ngàn sáu trăm năm mươi tờ, với hai tờ năm nhuận.',
            'narr|Cả quầy hàng im lặng. Kim Nương quay vào trong, lấy ra thêm hai tờ, loại tốt, không tính tiền.',
            'thuong_hoi|Năm nhuận thì phải ba tờ mới đủ. Con tính sai rồi. ...Cầm lấy đi.',
            'khai_co|Dạ. Con cố ý ạ.')],
        outro: DL.say(
            'narr|Trên đường về, Cỏ đi trước, vừa đi vừa đếm bao gạo. Tới bao cuối cùng thì nó đếm luôn cả ngươi.')
    },
    mc8_2: {
        title: 'Hai Chén Trà Trước Mộ',
        intro: DL.say(
            'narr|Dưới gốc tùng có cỏ non. Tô Thanh Dao mang ấm, ngươi mang ba cái chén, không ai nhắc trước mà vẫn khớp.'),
        steps: [DL.talk('to_dao', 'thanh_van',
            
            'narr|Ngươi và Tô Thanh Dao ngồi trước mộ lão chưởng môn, mỗi người một chén.',
            'narr|Bên mộ có một thanh kiếm cũ cắm xuống đất, lưỡi đã lau sạch. Không ai thấy người mang tới. Tô Thanh Dao không cho ai nhổ.',
            'to_dao|Biển nhà ngươi lại lệch rồi. Sư phụ mà còn thì thể nào cũng gửi thư.',
            'me|Cứ để lệch. Để lại có người gửi thư.',
            'to_dao|Chén nguội rồi. Ngươi đang nghĩ gì?',
            'me|Nếu trên ấy cũng có cổng, cũng có người đứng khóc thì tôi chưa biết phải làm gì.',
            'to_dao|Thì ngươi làm cái việc vẫn làm. Hỏi họ có muốn học không.',
            'to_dao|Còn nếu gặp ai trong sổ của sư phụ, đừng nói là ta trách. Nói là trà nhà vẫn còn.',
            'narr|Nàng rót thêm một chén, hắt xuống gốc cây. "Trà mới," nàng báo. "Hơi chát. Tại con pha."')],
        outro: DL.say(
            'narr|Chén của lão chưởng môn rót đầy, để giữa. Lúc hai người đứng dậy, có con hạc già đáp xuống, uống một ngụm.')
    },
    m10: {
        title: 'Thầy Đi Dò Đường',
        intro: DL.say(
            'narr|Hôm ấy lớp vẫn học. Ngươi dặn thế. Nhưng tới giờ Ngọ thì chuông nứt tự nhiên kêu, và không còn ai ngồi yên được.'),
        steps: [
            DL.talk('to_dao', 'thanh_van',
            'to_dao|Ta trông hai nhà cho. Trên đó... nhớ viết thư về. Thư thật, đừng để ai phải vẽ dấu hỏi.',
            'me|Nếu tôi viết là mọi chuyện đều tốt thì đừng tin.',
            'to_dao|Vậy viết gì thì ta tin?',
            'me|Viết là tôi nhớ nhà.',
            'khai_nguu|Sư phụ, con mang theo cái này: đất ở sân nhà mình. Lên đó mà không có nhà thì rải ra, coi như có.',
            'khai_tan|Đất sân nhà, bốn lạng, không tính tiền. (Dúi thêm cái gì đó) Bánh. Có hai cái. Đừng cho hết một lượt, người lúc nào cũng cho hết.'),
            DL.go('phi_thang',
            
            'narr|Cỏ không khóc. Nó đứng nghiêm, tay cầm sổ điểm danh, mắt mở thật to để nước khỏi rơi xuống giấy.',
            'khai_nguu|Sư phụ! Con đọc được cả câu trên cột rồi! Con đọc cho sư phụ nghe nhé! "Ở... đây... không ai... bị trả về!"',
            'dai_su|Đứng vào giữa. ...Ba trăm năm, lần đầu có người lên đài mà tay xách nắm đất.',
            'narr|Cột sáng xuyên qua mây. Một trăm hai mươi giọng cùng đếm to số thứ tự như mọi tối. Đếm xong thì dừng lại, đợi một tiếng trả lời từ trên cao.',
            'narr|Tô Thanh Dao giơ tay chỉnh lại cái ô rách của ai đó cho đứng thẳng, rồi giữ luôn ô ấy trong tay.',
            'narr|Bác lái đò, bà bán bánh, cả ông trưởng làng từng chê trường dột, ai cũng đứng dưới chân núi. Họ cũng đếm theo.',
            'me|(Trong cột sáng) Một trăm hai mốt!')
        ],
        outro: DL.say(
            'narr|Không ai biết tiếng ấy có xuống tới nơi không. Nhưng ở chân đài, ông thợ già giơ dùi lên, và gõ chuông.')
    }
});
