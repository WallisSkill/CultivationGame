/* ===========================================================
   ĐẠO LỘ — BẾ QUAN ẨN TU, Hồi I.
   Người trông núi sau của Thanh Vân: ngồi yên, để thiên hạ tự tìm tới. Mọi việc ngoài đời có người đi thay.
   Người trông núi đời trước, Cố Trường Miên, hóa đá trong động và để lại chữ trên vách.
=========================================================== */
/* Viết gọn: 'ai|lời' */
const DL_SAY = lines => lines.map(l => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; });
const DL = {
    talk: (npc, loc, ...say) => ({ talk: npc, loc, say: DL_SAY(say) }),
    go: (loc, ...say) => ({ go: loc, say: DL_SAY(say) }),
    hunt: (loc, name, n, ...say) => ({ hunt: { loc, name, n }, say: DL_SAY(say) }),
    boss: (boss, ...say) => ({ boss, say: DL_SAY(say) }),
    gather: (loc, hours, label, ...say) => ({ gather: { loc, hours, label }, say: DL_SAY(say) }),
    event: (ev, ...say) => ({ ...ev, say: DL_SAY(say) }),
    task: (task, label, act, check, ...say) => ({ task, label, act, check, say: DL_SAY(say) }),
    choice: (npc, loc, prompt, options) => ({ ...(npc ? { talk: npc } : {}), loc, choice: { prompt, options: options.map(([text, flag, say, extra]) => ({ text, flag, say: DL_SAY(say), ...(extra || {}) })) } }),
    say: (...lines) => DL_SAY(lines)
};

Object.assign(NPCS, {
    an_dong: { name: 'Mạnh Tiểu Đông', title: 'Đệ tử trốn việc, chạy nhanh nhất Thanh Vân', look: NPC_LOOK('m', 4, '#2a1a12', '#5a7a5a', { eyes: '#3a2a1a' }) },
    an_que: { name: 'Quế Nương', title: 'Người trồng thuốc trên núi sau', look: NPC_LOOK('f', 1, '#3a2a22', '#7a5a4a', { weapon: 'staff', weaponColor: '#7f9d6a' }) },
    an_hac: { name: 'Hạc Câm', title: 'Con hạc không bao giờ kêu', look: NPC_LOOK('f', 2, '#f4f4f4', '#e8ecf2', { eyes: '#a8342a', aura: '#dfe8ff' }) },
    an_co: { name: 'Cố Trường Miên', title: 'Người trông núi đời trước, tàn niệm trong vách đá', look: NPC_LOOK('m', 0, '#b8b4a8', '#6b675c', { beard: true, aura: '#c9c4b0' }) }
});
const WAY_AN_FOLK = ['an_dong', 'an_que', 'an_hac'];

const AN_SIT = tier => () => state.location === wayHome() && waySitTier() >= tier;

Object.assign(WAY_STORY.an, {
    mc0_2: {
        title: 'Chỗ Yên Nhất Thiên Hạ',
        steps: [DL.talk('mac', 'thanh_thuy', 'mac|Lên Thanh Vân rồi, ngươi muốn làm gì? Kiếm khách, trưởng lão, hay anh hùng?', 'me|Có chỗ nào ngồi yên mà không ai gọi không?', 'narr|Lão Mặc ngừng chổi. Đó là lần đầu ngươi thấy lão cười.', 'mac|Có. Sau núi Thanh Vân có cái động, bốn trăm năm nay chỉ có một người trông. Hình như hắn vừa thôi trông rồi.')]
    },
    m02: {
        title: 'Núi Sau Không Người', needsSide: [],
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Đệ tử mới à? Ai cũng xin vào Kiếm Đường, Đan Phòng. Đệ xin đi đâu?', 'me|Trông núi sau.', 'to_dao|Trông... núi sau? Ở đó không có sư phụ, không có đan, không có ai để khoe kiếm.', 'me|Vậy là đúng chỗ rồi.', 'to_dao|Phải qua được khôi lỗi thí luyện trước đã. Qua rồi thì muốn trông đá ta cũng mặc đệ.'),
            DL.hunt('thanh_van', 'Khôi Lỗi Thí Luyện', 3, 'lang_phong|Đánh được như thế mà xin đi trông núi? {taunt}', 'me|Sư huynh nói phải.', 'lang_phong|...Ngươi không giận à?', 'me|Giận thì mất nửa canh giờ tu luyện.', 'chuong_mon|Người trông núi trước tên Cố Trường Miên. Con thấy gì trong động thì để yên đó. Đừng dời.'),
            DL.task('way_sat', 'Ngồi bế quan ở Thanh Vân tới bậc tích lũy đầu tiên', () => toggleMeditate(), AN_SIT(1), 'narr|Cửa đá khép lại. Tiếng người, tiếng kiếm, tiếng chuông xa dần rồi tắt hẳn.', 'narr|Trong động có một tảng đá hình người ngồi xếp bằng. Trên vách sau lưng nó khắc một dòng chữ: "Ngày thứ nhất. Yên thật."')
        ]
    },
    mc1_0: {
        title: 'Hộp Cơm Thứ Nhất',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Đệ sống bằng gì vậy? Ba tháng rồi nhà bếp không thấy ai xuống lấy cơm.', 'me|Đệ quên.', 'to_dao|Quên ăn! Từ nay ta mang lên. Không phải vì đệ, ta chỉ không muốn trên núi có thêm một tảng đá nữa.', 'narr|Nàng đặt hộp cơm xuống, liếc nhìn tảng đá hình người, rồi đi rất nhanh.'),
            DL.talk('an_hac', 'thanh_van', 'narr|Hôm sau hộp cơm vơi mất một nửa. Một con hạc trắng đứng cạnh, mỏ dính hạt cơm, nhìn ngươi không hề áy náy.', 'me|Mày là hạc của ai?', 'narr|Con hạc há mỏ. Không có tiếng nào phát ra. Nó câm.', 'narr|Từ hôm đó cơm mang lên có hai phần. Hạc Câm bay được rất xa, và rất vui lòng đưa thư nếu có cơm.')
        ],
        outro: DL.say('narr|Có người trên núi rồi, ngươi có thể sai họ làm thay những bước "đi tới", "săn", "hái" của nhiệm vụ. Bấm vào nhiệm vụ ở xa để chọn người đi.')
    },
    mc1_1: {
        title: 'Kẻ Trốn Lên Núi',
        steps: [
            DL.talk('an_dong', 'thanh_van', 'an_dong|Suỵt! Sư huynh đừng nói ta ở đây. Quản sự bắt ta gánh nước ba năm rồi, ta chạy đấy.', 'me|Chạy được bao xa?', 'an_dong|Từ bếp lên đây hết nửa nén hương. Không ai đuổi kịp ta cả!', 'me|Vạn Mộc Lâm đang có Mộc Yêu giữ mất vạt linh thảo của Đan Phòng. Ngươi chạy tới đó mất bao lâu?', 'an_dong|...Sư huynh, ta trốn việc chứ không trốn đời.'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3, 'an_dong|Ta chạy, chúng đuổi, ngọc giản của sư huynh phóng kiếm. Hóa ra ta làm mồi giỏi thật!', 'me|Linh thảo để phần Đan Phòng. Ngươi muốn ở lại đây thì ở.', 'an_dong|Có phải gánh nước không?', 'me|Suối ngay cửa động.', 'an_dong|Vậy ta ở!')
        ]
    },
    mc1_2: {
        title: 'Bóng Trong Thần Thức',
        steps: [
            DL.talk('an_co', 'thanh_van', 'narr|Ngày thứ chín mươi, ngươi lau rêu trên vách, đọc được thêm một dòng: "Ngày thứ bảy trăm. Không có ai để đánh, ta bèn nhớ lại mà đánh."', 'an_co|(Giọng nói phát ra từ trong đá) Kẻ mới à. Ngồi được bao lâu rồi?', 'me|Tiền bối còn sống?', 'an_co|Sống thì không, chết thì chưa xong. Nhắm mắt lại. Ai từng đánh ngươi đau nhất, gọi hắn ra.'),
            DL.task('way_shadow', 'Mở bảng Đạo lộ, thắng một bóng trong thần thức', () => openWay(), null, 'an_co|Được. Thua một trận trong đầu không mất miếng thịt nào. Ta ngồi đây bốn trăm năm, thắng hết người trong thiên hạ mà chưa bước ra cửa.', 'me|Vậy sao tiền bối thành đá?', 'an_co|Câu đó để ngươi ngồi thêm trăm năm nữa hẵng hỏi.')
        ]
    },
    m03: {
        title: 'Con Rắn Chạy Lên Núi',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Thanh Lân Yêu Vương cắn ba sư đệ ở Vạn Mộc Lâm. Ta dẫn người vây nó, nó phá vòng chạy thoát.', 'me|Chạy về hướng nào?', 'to_dao|Về phía... đệ này, sao hạc của đệ đứng trên nóc động nhìn xuống dốc chằm chằm thế?'),
            DL.boss('thanh_lan', 'to_dao|Đệ... giết nó ngay trước cửa động. Bằng tay không cầm hộp cơm.', 'me|Nó làm đổ canh.', 'to_dao|Ba mươi người chúng ta vây nó hai ngày!'),
            DL.choice('to_dao', 'thanh_van', 'Tô Thanh Dao nhìn xác rắn, rồi nhìn ngươi: "Chuyện này báo lên thì đệ được vào nội môn ngay hôm nay. Ta nên nói gì với trưởng lão?"', [
                ['Nói là sư tỷ giết', 'an_hide', ['to_dao|Đệ nhường công cho ta?', 'me|Đệ nhường việc cho sư tỷ. Nội môn ngày nào cũng họp.', 'to_dao|...Ta sẽ mang cơm có thịt.']],
                ['Nói thật, nhưng ta không vào nội môn', 'an_seen', ['to_dao|Trưởng lão sẽ không hiểu nổi đâu.', 'me|Sư tỷ hiểu là được.', 'to_dao|Ta cũng không hiểu. Nhưng ta sẽ nói y như vậy.'], { rep: { thanh_van: 3 } }]
            ]),
            DL.talk('lang_phong', 'thanh_van', 'lang_phong|Có người nói rắn chết trên núi sau. Ta tới xem kẻ trông núi giấu cái gì.', 'me|Giấu một tảng đá và một con hạc.', 'lang_phong|Rút kiếm. Ta ghét kẻ giỏi mà giả vờ không giỏi hơn cả kẻ kém.'),
            DL.boss('lang_phong_1', 'lang_phong|Ngươi... ngồi trong động mà kiếm nhanh hơn ta?', 'me|Sư huynh về đi. Chuyện hôm nay chỉ có con hạc thấy, mà nó câm.', 'narr|Lăng Phong xuống núi không ngoái lại. Hắn im suốt con đường, và đó không phải là điềm lành.')
        ]
    },
    mc2_0: {
        title: 'Kim Đan Trong Bóng Tối',
        steps: [
            DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Cả tông môn thấy ánh Kim Đan từ núi sau, ai cũng tưởng cháy rừng. Con định giấu tới bao giờ?', 'me|Tới khi không ai hỏi nữa ạ.', 'chuong_mon|Cố Trường Miên cũng nói y câu đó. Con biết vì sao hắn ngồi tới hóa đá không?', 'me|Tiền bối bảo con ngồi thêm rồi hẵng hỏi.', 'chuong_mon|Hắn còn nói chuyện được sao...'),
            DL.task('way_sat', 'Ngồi tới bậc tích lũy thứ ba (+36%)', () => toggleMeditate(), AN_SIT(3), 'narr|Rêu bong khỏi vách, lộ thêm một dòng: "Ngày thứ chín ngàn. Bạn ta phi thăng. Hắn hứa sẽ viết thư về."')
        ]
    },
    mc2_1: {
        title: 'Tấm Thẻ Bị Cạo Tên',
        steps: [
            DL.talk('an_dong', 'thanh_van', 'an_dong|Sư huynh ơi, thằng Tam Thiên ngủ cạnh giường cũ của ta biến mất rồi. Nó bảo xuống Tử Vong Cốc hái thuốc.', 'me|Có lệnh không?', 'an_dong|Ta hỏi khắp rồi, không ai ra lệnh đó cả. Sư huynh, ta... ta đi tìm nó nhé? Sư huynh cho mượn ngọc giản?'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3, 'an_dong|Con Thi Khôi này đeo thẻ của tông mình. Tên bị cạo rồi. Sư huynh... cái áo này là áo Tam Thiên.', 'me|Mang thẻ về. Đừng để ai thấy.', 'narr|Đêm đó Mạnh Tiểu Đông ngồi ngoài cửa động tới sáng. Lần đầu tiên hắn không chạy đi đâu cả.')
        ]
    },
    mc2_2: {
        title: 'Hộp Cơm Có Giấy',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'narr|Dưới đáy hộp cơm hôm nay có một mảnh giấy gấp tư: "Mười hai người mất tích. Có kẻ đọc thư của ta. Từ nay ta viết trong hộp cơm."', 'me|Cơm hôm nay mặn quá, sư tỷ.', 'to_dao|Mặn thì uống nhiều nước vào. Nước ở giếng phía TÂY ấy.', 'narr|Phía tây giếng là hầm đan của Hắc Bào Trưởng Lão.'),
            DL.gather('thanh_van', 1, 'Thả thần niệm men theo mạch nước xuống hầm đan', 'narr|Dưới hầm có mười một nhịp thở rất yếu, và một nhịp thở rất đều. Kẻ thở đều kia chợt ngẩng đầu, nhìn thẳng về phía ngươi.')
        ]
    },
    m04: {
        title: 'Khách Đêm Áo Đen',
        steps: [
            DL.gather('thanh_van', 2, 'Tắt đèn, ngồi đợi kẻ nhìn thấy mình', 'narr|Canh ba. Hạc Câm rúc đầu vào cánh. Có bước chân trên bậc đá mà cỏ không hề rạp xuống.', 'phan_do_say|Ta tra sổ ba lần mới nhớ ra tông này còn một kẻ trông núi. Thần niệm khá lắm. Ngươi nghe được những gì?', 'me|Nghe thấy mười một người còn sống.', 'phan_do_say|Vậy thì tiếc quá. Căn cốt ngươi tốt hơn cả mười một đứa đó.'),
            DL.boss('phan_do', 'phan_do_say|Kẻ trông núi... sao có thể... Ma Uyên sắp mở rồi, Thanh Vân chỉ là bữa ăn đầu tiên...', 'to_dao|Ta mang kiếm chạy lên, tới nơi thì xong rồi. Đệ còn đang quét sân!', 'me|Máu dính vào đá khó rửa lắm.', 'to_dao|Mười một người dưới hầm đều sống. Có một người tên Tam Thiên, cứ đòi gặp Mạnh Tiểu Đông.'),
            DL.talk('chuong_mon', 'thanh_van', 'chuong_mon|Bên ngoài ta sẽ nói Hắc Bào luyện đan nổ lò mà chết. Con có muốn tên mình được ghi vào sổ công không?', 'me|Ghi tên cái lò ạ.', 'narr|Chưởng môn cười thành tiếng. Các trưởng lão bảo đã ba mươi năm không ai nghe ông cười.')
        ]
    },
    mc3_0: {
        title: 'Câu Hỏi Của Tảng Đá',
        steps: [
            DL.talk('an_co', 'thanh_van', 'an_co|Nguyên Anh rồi à. Nhanh hơn ta. Giờ thì hỏi được một câu.', 'me|Vì sao tiền bối không phi thăng?', 'an_co|Bạn ta hứa viết thư. Trăm năm không có thư nào. Ta bèn đếm người lên, rồi đếm người về. Đếm bốn trăm năm.', 'me|Người về là bao nhiêu?', 'an_co|Ngươi giỏi toán không? Bắt đầu từ số không.'),
            DL.task('way_shadow', 'Thắng thêm một bóng trong thần thức', () => openWay(), null, 'an_co|Ngươi mạnh lên vì muốn sống lâu, ta cũng vậy. Khác nhau ở chỗ: ngươi cho người khác vào động.')
        ]
    },
    mc3_1: {
        title: 'Tiếng Trống Vọng Lên Núi', needsSide: [],
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Dân Cổ Lạc kêu cứu. Đêm nào cũng có tiếng trống, sáng ra thiếu người. Tông môn đang lo tang lễ, không ai chịu đi.', 'me|Để Tiểu Đông đi. Hắn chạy nhanh hơn trống.'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4, 'an_dong|Trên mặt trống có dấu của Ma Uyên. Dân ở đây bảo có một anh tu sĩ trẻ, đẹp trai, đem trống tới tặng đình làng.', 'me|Áo gì?', 'an_dong|Áo... nội môn Thanh Vân, sư huynh ạ.')
        ]
    },
    mc3_2: {
        title: 'Mùi Lưu Huỳnh',
        steps: [
            DL.talk('an_hac', 'thanh_van', 'narr|Hạc Câm về muộn ba ngày, lông ám khói. Nó nhả xuống chân ngươi một mẩu lệnh bài cháy dở và một nhúm lưu huỳnh.', 'me|Vân Long Thành? Ai mua lưu huỳnh bằng lệnh bài của tông mình?', 'narr|Hạc Câm đi một vòng quanh động, ngẩng cổ thật cao, dáng rất kiêu. Ngươi nhận ra ngay dáng đi ấy của ai.'),
            DL.gather('van_long', 1, 'Nhờ người hỏi sổ hàng của Thương Hội', 'thuong_hoi|Lưu huỳnh gấp ba tháng này, đều chở lên núi Thanh Vân cả. Đổ xuống giếng cạn phía sau núi, khách dặn thế.', 'narr|Giếng cạn phía sau núi. Ngươi đặt tay xuống nền động. Đá ấm.')
        ]
    },
    m05: {
        title: 'Lửa Dưới Chỗ Ngồi',
        steps: [
            DL.talk('an_que', 'thanh_van', 'an_que|Tiên trưởng có phải người trông núi không? Tôi là Quế Nương, trồng thuốc dưới chân núi. Ba hôm nay rễ sâm của tôi chín ngay trong đất.', 'me|Từ đêm nay đừng ngủ dưới chân núi nữa. Lên đây.', 'an_que|Trên này cũng nóng mà tiên trưởng?', 'me|Trên này có ta.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 4, label: 'Giữ cửa động khi địa hỏa trồi lên', structure: 'pillar', foes: [{ name: 'Hỏa Ma', kind: 'demon' }] } }, 'an_que|Chúng chui từ giếng lên! Tôi hắt nước sâm vào mà chúng còn uống!', 'narr|Lưu huỳnh đổ xuống giếng suốt ba tháng đã dẫn địa hỏa Xích Diệm chảy tới tận đây.'),
            DL.boss('hoa_ma_vuong', 'mac|Lão quét lá đi ngang thôi. Người ta phải leo núi lửa mới kiếm được ngọn này, ngươi thì ngồi nhà nó tự tới. Số tốt.', 'me|Lão Mặc? Lão vào núi sau bằng đường nào?', 'mac|Đường có lá. Cầm lấy lửa mà luyện đồ, đừng để nguội.')
        ]
    },
    mc4_0: {
        title: 'Người Trồng Thuốc',
        steps: [
            DL.talk('an_que', 'thanh_van', 'an_que|Vườn dưới kia cháy hết rồi. Tiên trưởng cho tôi cuốc mảnh đất sau động nhé? Tôi trả tiền thuê bằng cháo.', 'me|Trong động có tảng đá, đừng cuốc trúng.', 'an_que|Tôi lau cho ông ấy rồi. Ông ấy bảo cảm ơn.', 'an_co|Bà này được. Đừng đuổi.'),
            DL.task('way_teach', 'Giảng đạo một buổi cho người trên núi (bảng Đạo lộ)', () => openWay(), null, 'an_dong|Sư huynh giảng hay hơn trưởng lão! Trưởng lão giảng là ta ngủ.', 'narr|Hạc Câm đứng một chân suốt buổi, mắt không chớp. Có lẽ nó hiểu nhiều hơn cả hai người kia.')
        ]
    },
    mc4_1: {
        title: 'Hạc Không Về',
        steps: [
            DL.talk('an_que', 'thanh_van', 'an_que|Hạc đi Băng Phong Cốc đưa thư cho chưởng môn, năm hôm rồi. Nó tham ăn thế mà bỏ năm bữa cơm.', 'me|Quế Nương biết đường tới đó không?', 'an_que|Hồi trẻ tôi hái tuyết liên ở đấy. Tôi biết chỗ nào tuyết không sập.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4, 'an_que|Thấy nó rồi! Gãy cánh, mà mỏ vẫn cắn chặt nửa bức thư, gỡ thế nào cũng không nhả.', 'narr|Nửa bức thư viết: "...nếu ta chết, xin tiên tử nhận giúp hai đứa trẻ. Một đứa hay lo, một đứa hay ngồi..."')
        ]
    },
    mc4_2: {
        title: 'Chén Trà Của Chưởng Môn',
        steps: [
            DL.talk('chuong_mon', 'thanh_van', 'narr|Chưởng môn leo lên núi sau một mình, chống gậy, tới nơi thở không ra hơi.', 'chuong_mon|Con đọc thư rồi à? Đứa hay lo là Thanh Dao. Đứa kia thì con biết.', 'me|Sư phụ có thể ở lại đây. Trong động này không ai vào được.', 'chuong_mon|Ta mà trốn thì chín mươi bảy đứa dưới kia trốn vào đâu? Uống trà đi, nguội rồi.'),
            DL.choice('chuong_mon', 'thanh_van', 'Chưởng môn đặt chén xuống: "Nếu có ngày dưới núi cháy, con cứ ngồi yên cũng được. Ta không trách. Cố Trường Miên năm đó cũng ngồi yên."', [
                ['Con sẽ xuống', 'an_vow', ['chuong_mon|...Vậy thì tấm biển ở cổng núi sau, ta cho người gỡ xuống được rồi.', 'an_co|(Rất khẽ) Năm đó giá mà ta cũng nói câu ấy.']],
                ['Con không hứa được', 'an_doubt', ['chuong_mon|Thật thà là tốt. Kẻ hứa nhanh thường chạy cũng nhanh.', 'an_co|(Rất khẽ) Ta cũng từng trả lời như vậy. Rồi ta nghe tiếng họ suốt bốn trăm năm.']]
            ])
        ]
    },
    m06: {
        title: 'Xuất Quan',
        intro: DL.say('narr|Đêm không trăng. Hạc Câm, con hạc cả đời không kêu một tiếng, bỗng ngửa cổ kêu xé trời.', 'narr|Dưới núi, lửa đã bắt lên mái chính điện.'),
        steps: [
            DL.talk('an_co', 'thanh_van', 'an_co|Nghe thấy không? Bốn trăm năm trước cũng thế này. Ta ngồi yên. Sáng ra họ chết hết, còn ta thì không bao giờ đứng lên được nữa.', 'an_co|Đó là lý do ta thành đá. Không phải vì ngồi lâu. Vì không đứng dậy.', 'me|Tiền bối trông nhà giúp ta.', 'narr|Ngươi đẩy cửa đá. Bụi bốn trăm năm rơi xuống vai.'),
            DL.talk('lang_phong', 'thanh_van', 'narr|Đám ma binh trên bậc đá dừng lại. Một kẻ áo vải cũ, chân đi dép cỏ, đi từ núi sau xuống. Mỗi bước chân, một bậc lửa tắt.', 'lang_phong|Kẻ trông núi! Ta đã bảo mọi người mà, không ai chịu tin. Ngươi giấu sức suốt ngần ấy năm!', 'me|Không giấu. Tại không ai hỏi.', 'lang_phong|Thiên tài như ta sao phải đợi ngàn năm? Ma Quân cho ta thứ tông môn không dám cho!', 'me|Ngươi đợi được. Ngươi chỉ không chịu ngồi.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Một mình giữ sơn môn', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } }, 'to_dao|Mọi người lùi ra sau lưng đệ ấy! Lùi hết lại!', 'narr|Chín mươi bảy đệ tử nhìn tấm lưng áo vải. Nhiều người trong số họ từng cười khi nghe nói tông môn có một kẻ trông đá.'),
            DL.boss('lang_phong_2', 'lang_phong|Vì sao... ngươi ngồi yên mà vẫn... đi xa hơn ta...', 'to_dao|Hắn chạy về Ma Uyên rồi! Đệ ơi, sư phụ... sư phụ ở trong điện.', 'chuong_mon|Con xuống thật à. Tốt. Thanh Vân giao lại cho hai đứa. Một đứa lo, một đứa ngồi. Đừng để lửa tắt.', 'narr|Từ đêm đó, trong Phàm Giới có một lời dặn truyền miệng: đi qua Thanh Vân thì chớ làm ồn, người trông núi đang ngủ.')
        ]
    },
    mc5_0: {
        title: 'Người Ta Leo Lên Hỏi',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Dưới cổng có bốn mươi người xin bái sư, ba tông môn gửi lễ, một nhà đem kiệu tới đòi gả con gái.', 'me|Sư tỷ nói đệ chết rồi được không?', 'to_dao|Ta nói đệ bế quan ba trăm năm. Họ ngồi xuống đợi luôn.'),
            DL.choice('to_dao', 'thanh_van', '"Các trưởng lão muốn đệ làm chưởng môn," Tô Thanh Dao nói, mắt nhìn hộp cơm. "Ta không ép."', [
                ['Sư tỷ làm chưởng môn. Ta trông núi', 'an_dao_lead', ['to_dao|Ta biết ngay mà. Được. Nhưng đệ phải ăn hết cơm, đó là lệnh chưởng môn đầu tiên.'], { rep: { thanh_van: 5 } }],
                ['Ta treo tên, sư tỷ làm việc', 'an_name_lead', ['to_dao|Tức là ta làm việc, còn đệ nghe chửi thay ta? Thế cũng công bằng.'], { reward: { goldRefs: 20 } }]
            ])
        ]
    },
    mc5_1: {
        title: 'Long Cung Bán Muối',
        steps: [
            DL.talk('an_que', 'thanh_van', 'an_que|Kho dưới núi chỉ còn đủ gạo mười ngày. Long Cung treo thưởng đầu Dạ Xoa phản loạn, tiên trưởng thấy sao?', 'me|Tiểu Đông làm mồi, Hạc đưa đường, Quế Nương giữ tiền.', 'an_que|Còn tiên trưởng?', 'me|Ta nhắm mắt.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5, 'an_dong|Lão rùa Long Cung cứ hỏi vị nào ra tay, sao chỉ thấy kiếm khí bay ra từ một miếng ngọc. Ta bảo sư huynh ta đang bận ngủ.', 'narr|Tiền đủ nuôi tông môn một năm. Quế Nương đếm lại ba lần, rồi trích ra mua cho Hạc Câm một cái chuông.')
        ]
    },
    mc5_2: {
        title: 'Tảng Đá Nói Mơ',
        steps: [
            DL.talk('an_co', 'thanh_van', 'an_co|Từ đêm đó ta mơ lại. Bốn trăm năm không mơ, giờ mơ thấy mình đứng dậy.', 'me|Đứng dậy rồi tiền bối làm gì?', 'an_co|Đi xuống. Muộn rồi mà vẫn đi. Này, trên vách sau tủ thuốc của bà Quế còn một dòng ta chưa cho ngươi đọc.', 'narr|"Ngày thứ mười bốn vạn. Có một mảnh hồn trôi từ trên trời xuống. Là bạn ta. Nó chỉ nói được một chữ: MỎ."')
        ]
    },
    m07: {
        title: 'Con Rồng Đi Tìm Chỗ Ngủ',
        steps: [
            DL.talk('han_bang', 'thanh_van', 'han_bang|Ta là Hàn Băng ở Băng Phong Cốc. Ta nhận được nửa bức thư của lão bạn già, muộn mất một năm.', 'han_bang|Ngươi ngồi yên, nhưng lòng ngươi thì không. Mỗi đêm ngươi vẫn đâm Lăng Phong một nhát, phải không?', 'me|...Tiên tử thấy được cả trong thần thức của ta?', 'han_bang|Con rồng của ta cũng ngửi thấy. Nó thích hơi nóng của kẻ mang thù. Nó đang bay tới đây.'),
            DL.boss('tuyet_long', 'han_bang|Ngươi thắng mà không giận. Tốt hơn ta tưởng.', 'narr|Tuyết phủ kín núi sau. Quế Nương vội lấy rơm đắp cho luống sâm.'),
            DL.gather('thanh_van', 6, 'Ngồi yên trong tuyết, thôi không đâm nữa', 'han_bang|Đêm nay không có nhát nào. Đủ để hợp thể rồi.', 'han_bang|Đệ tử ta phi thăng năm trăm năm, chưa một chữ gửi về. Ngươi ở đây đếm người lên người xuống, có thấy nó không?', 'me|Ở đây con số xuống vẫn là một. Và người đó chỉ nói được một chữ.')
        ]
    },
    mc6_0: {
        title: 'Cách Nghe Một Chữ',
        steps: [
            DL.talk('han_bang', 'thanh_van', 'han_bang|Mỏ? Trên Tiên Giới thì đào cái gì?', 'an_co|Đào người, ta nghĩ vậy. Bạn ta về chỉ còn hai bàn tay, chai như phu mỏ.', 'han_bang|Vậy mà các đời chưởng môn vẫn tiễn đệ tử lên đài, còn đốt pháo.', 'me|Có người biết. Trong sổ tông môn, sau mỗi cái tên phi thăng sư phụ đều vẽ một dấu hỏi.')
        ]
    },
    mc6_1: {
        title: 'Vực Đi Tìm Núi',
        steps: [
            DL.talk('an_dong', 'thanh_van', 'an_dong|Sư huynh! Cốt Tướng ở Ma Uyên kéo quân. Ta chạy trước chúng nửa ngày đường. Chúng không đánh thành nào cả, chúng đi thẳng tới đây!', 'me|Bọn chúng hỏi gì dọc đường?', 'an_dong|Hỏi "kẻ trông núi ở đâu".'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Chặn quân Ma Uyên trên bậc đá', structure: 'gate', foes: [{ name: 'Cốt Tướng', kind: 'spirit' }, { name: 'Vực Ma', kind: 'demon' }] } }, 'narr|Áo giáp của Cốt Tướng khắc cùng một dòng chữ: "Xuống đây còn hơn lên trên."', 'an_co|Câu này... là nét chữ của người trông núi trước cả ta.')
        ]
    },
    mc6_2: {
        title: 'Dòng Họ Trông Núi',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Ta tìm thấy mấy trang sổ bị xé. Đệ đoán xem ai xé?', 'me|Người trông núi.', 'to_dao|Đời thứ nhất xé rồi bỏ đi, xuống Ma Uyên. Đời thứ hai ngồi tới hóa đá. Đệ là đời thứ ba.', 'me|Vậy đời thứ nhất là...', 'to_dao|Trong sổ ghi tên hắn là Cửu U. Bây giờ người ta gọi hắn là Ma Quân.')
        ]
    },
    m08: {
        title: 'Ma Quân Lên Núi Uống Trà',
        steps: [
            DL.talk('ma_quan', 'thanh_van', 'narr|Không có quân, không có trống trận. Một người áo đen gõ cửa đá ba tiếng, đúng nhịp mà chỉ người trông núi mới biết.', 'ma_quan|Cái ghế đá này ta đẽo. Bà già kia trồng sâm trúng chỗ ta chôn rượu rồi.', 'me|Tiền bối là người trông núi đời thứ nhất.', 'ma_quan|Ta nhìn lên, thấy cái mỏ. Ta bèn đi xuống, mở một cái vực, kéo người xuống trước khi họ kịp bay lên. Họ gọi ta là ma.', 'me|Mười hai đệ tử Thanh Vân cũng là tiền bối cứu à?', 'ma_quan|...Cứu nhiều quá thì quên cách đếm. Lấy kiếm đi. Trông núi đời nào cũng chỉ truyền cho kẻ thắng.'),
            DL.boss('ma_quan', 'ma_quan|Hay lắm. Ngồi yên mà không hóa đá, đứng dậy mà không hóa ma. Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta...', 'an_co|Sư huynh... ngủ đi.', 'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?')
        ]
    },
    mc7_0: {
        title: 'Ba Đời Trông Núi',
        steps: [
            DL.talk('an_co', 'thanh_van', 'an_co|Đời thứ nhất chống lại bằng cách kéo người ta xuống. Ta thì nhắm mắt. Còn ngươi định làm gì với cái mỏ đó?', 'me|Ta chưa biết. Ta chỉ biết nếu ta không lên, vẫn sẽ có người khác lên thay.', 'an_co|Kẻ ghét ra khỏi nhà nhất Phàm Giới lại nói câu đó. Bà Quế ơi, hâm rượu của sư huynh ta lên!')
        ]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        steps: [
            DL.talk('an_que', 'thanh_van', 'an_que|Kiếp lôi thì phải tập trước, như tiêm thuốc cho trẻ con vậy. Tôi nghe nói lõi Lôi Thú ở Phi Thăng Đài mài ra làm thuốc được.'),
            DL.hunt('phi_thang', 'Lôi Thú', 5, 'dai_su|Từ ngày giữ đài ta mới thấy có người gửi hạc tới săn sấm. Tiên hữu nhà ngươi sao không tự đi?', 'narr|Hạc Câm há mỏ. Đại sư đợi rất lâu mới hiểu ra là nó câm.')
        ]
    },
    mc7_2: {
        title: 'Hũ Rượu Dưới Luống Sâm',
        steps: [
            DL.gather('thanh_van', 1, 'Đào hũ rượu của Ma Quân dưới luống sâm', 'narr|Trong hũ không có rượu. Có một xấp thư chưa từng gửi, đề tên từng người bạn đã phi thăng của Cửu U.', 'narr|Lá cuối cùng: "Nếu có người trông núi đời thứ ba đọc được: xin lỗi về cái vực. Lúc đó ta chỉ nghĩ ra được có cách ấy."')
        ]
    },
    m09: {
        title: 'Kiếp Rơi Trên Mái Động',
        steps: [
            DL.gather('thanh_van', 8, 'Cùng cả núi chuẩn bị độ kiếp', 'an_dong|Ta che mái! Quế Nương che sâm! Hạc... hạc che ta!', 'me|Xuống núi hết đi.', 'an_que|Tiên trưởng xuất quan vì chúng tôi, chúng tôi ngồi xem sét vì tiên trưởng. Có gì lạ đâu.', 'narr|Lôi vân kéo tới che kín trời. Thay vì Phi Thăng Đài, chín tầng kiếp đổ xuống một ngọn núi có vườn sâm.'),
            DL.boss('thien_kiep', 'mac|Sống à? Tốt. Mái động thủng rồi, để lão quét mảnh vụn cho.', 'narr|Tảng đá hình người nứt một đường dài. Bên trong rỗng, và ấm.')
        ]
    },
    mc8_0: {
        title: 'Người Trông Núi Đời Thứ Hai',
        steps: [
            DL.talk('an_co', 'thanh_van', 'an_co|Đá nứt rồi, tàn niệm này chẳng ở được bao lâu nữa. Ta nói nốt một câu.', 'an_co|Ta sợ nên ta ngồi. Ngươi ngồi mà không sợ. Vậy thì ngươi đứng dậy được, ở bất cứ đâu.', 'me|Tiền bối còn muốn gì không?', 'an_co|Mở cửa ra. Ta muốn nghe tiếng ồn.', 'narr|Tiếng đệ tử tập kiếm vọng lên núi. Tảng đá không nói gì nữa.')
        ]
    },
    mc8_1: {
        title: 'Người Trông Núi Đời Thứ Tư',
        steps: [
            DL.choice('to_dao', 'thanh_van', '"Đệ đi rồi thì ai trông núi?" Tô Thanh Dao hỏi. Mạnh Tiểu Đông, Quế Nương và Hạc Câm cùng đứng thẳng người lên.', [
                ['Mạnh Tiểu Đông', 'an_heir_dong', ['an_dong|Ta á? Ta chạy nhanh nhất tông mà bắt ta ngồi?', 'me|Vì ngươi biết khi nào phải chạy xuống.', 'an_dong|...Ừ. Ta sẽ chạy xuống trước khi có ai kịp gọi.']],
                ['Quế Nương', 'an_heir_que', ['an_que|Tôi chỉ là người trồng sâm.', 'me|Ngồi yên, đợi đúng mùa, biết lúc nào phải cứu cây. Trông núi cũng chỉ có vậy.', 'an_que|Vậy mỗi mùa tôi để phần tiên trưởng một củ.']]
            ]),
            DL.gather('van_long', 4, 'Nhờ người mua đan đủ mười năm cho Thanh Vân', 'thuong_hoi|Trả trước mười năm? Vị khách quý này của ta giàu mà chẳng thấy mặt bao giờ. Trong sổ ta ghi tên khách là "Ngọc giản".')
        ]
    },
    mc8_2: {
        title: 'Thăm Mộ Chưởng Môn',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'narr|Ngươi rót trà ra hai chén, một chén đổ xuống gốc tùng. Trà nóng. Lần này không để nguội.', 'to_dao|Đệ có sợ không?', 'me|Sợ chứ. Trên đó chắc không có chỗ nào yên.', 'to_dao|Thế thì tìm một chỗ mà ngồi, rồi bắt cả trời phải đi nhẹ chân.')
        ]
    },
    m10: {
        title: 'Khóa Cửa Động',
        steps: [
            DL.talk('to_dao', 'thanh_van', 'to_dao|Hộp cơm cuối. Ta nấu hơi mặn.', 'me|Mặn thì uống nhiều nước.', 'narr|Dưới đáy hộp có một tờ giấy gấp tư: "Lên đó nhớ viết thư. Viết thật. Đừng để ta phải vẽ dấu hỏi."', 'narr|Ngươi khóa cửa động, treo chìa lên cổ Hạc Câm. Trên vách, dưới dòng chữ của hai đời trước, ngươi khắc thêm: "Ngày thứ mấy không nhớ. Đi một lát rồi về."'),
            { ...DL.go('phi_thang', 'narr|Cột sáng xuyên qua mây. Người Phàm Giới kể lại: đêm ấy cả ngọn núi sau Thanh Vân thắp đèn, và một con hạc câm kêu mãi tới sáng.'), self: true }
        ]
    }
});
