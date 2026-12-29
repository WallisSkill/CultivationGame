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
        steps: [DL.talk('mac', 'thanh_thuy',
                'mac|Lên Thanh Vân rồi, con muốn làm gì? Kiếm khách, trưởng lão, hay anh hùng?',
                'me|Anh hùng thì phải làm những gì hả lão?',
                'mac|Dậy sớm. Ai gọi cũng phải ra.',
                'me|Vậy thôi ạ. Có chỗ nào ngồi yên mà không ai gọi không?',
                'narr|Lão Mặc ngừng chổi. Đó là lần đầu ngươi thấy lão cười.',
                'mac|Có. Sau núi Thanh Vân có cái động, bốn trăm năm nay chỉ có một người trông. Hình như hắn vừa thôi trông rồi.',
                'me|Trông cái gì ạ?',
                'mac|Trông núi. Núi có chạy đi đâu đâu, nên việc ấy chẳng ai tranh.',
                'narr|Lão quét nốt chỗ lá trước mặt, rồi quét luôn chỗ đã sạch bên cạnh.')]
    },
    m02: {
        title: 'Núi Sau Không Người', needsSide: [],
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Đệ tử mới à? Ai cũng xin vào Kiếm Đường, Đan Phòng. Đệ xin đi đâu?',
                'me|Trông núi sau.',
                'to_dao|Trông... núi sau? Ở đó không có sư phụ, không có đan, không có ai để khoe kiếm.',
                'me|Vậy là đúng chỗ rồi.',
                'to_dao|Phải qua được khôi lỗi thí luyện trước đã. Qua rồi thì muốn trông đá ta cũng mặc đệ.',
                'me|Trông đá thì có lương không, sư tỷ?',
                'to_dao|Ba cân gạo một tháng. Người trông trước chưa xuống lấy lần nào.'),
            DL.hunt('thanh_van', 'Khôi Lỗi Thí Luyện', 3,
                'lang_phong|Đánh được như thế mà xin đi trông núi? {taunt}',
                'me|Sư huynh nói phải.',
                'lang_phong|...Ngươi không giận à?',
                'me|Giận thì mất nửa canh giờ tu luyện.',
                'narr|Có ông lão chống gậy đứng xem ở góc sân từ lúc nào. Cả sân cúi đầu: chưởng môn.',
                'chuong_mon|Người trông núi trước tên Cố Trường Miên. Con thấy gì trong động thì để yên đó. Đừng dời.',
                'me|Để yên tới bao giờ ạ?',
                'chuong_mon|Tới khi nào nó nhờ con dời.'),
            DL.task('way_sat', 'Ngồi bế quan ở Thanh Vân tới bậc tích lũy đầu tiên', () => toggleMeditate(), AN_SIT(1),
                'narr|Cửa đá khép lại. Tiếng người, tiếng kiếm, tiếng chuông xa dần rồi tắt hẳn.',
                'narr|Trong động có một tảng đá hình người ngồi xếp bằng. Trên vách sau lưng nó khắc một dòng chữ: "Ngày thứ nhất. Yên thật."',
                'me|...Chào tiền bối.',
                'narr|Tảng đá không đáp. Ngươi lấy thế làm hài lòng.')
        ]
    },
    mc1_0: {
        title: 'Hộp Cơm Thứ Nhất',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Đệ sống bằng gì vậy? Ba tháng rồi nhà bếp không thấy ai xuống lấy cơm.',
                'me|Đệ quên.',
                'to_dao|Ta còn tưởng phải mang cuốc lên đây.',
                'to_dao|Quên ăn! Từ nay ta mang lên. Không phải vì đệ, ta chỉ không muốn trên núi có thêm một tảng đá nữa.',
                'me|Sư tỷ quen người trông trước à?',
                'to_dao|Hồi nhỏ ta hay lên đây trốn học. Kể tội trưởng lão cho tảng đá nghe cả buổi, nó không mách ai.',
                'narr|Nàng đặt hộp cơm xuống, liếc nhìn tảng đá hình người, rồi đi rất nhanh.'),
            DL.talk('an_hac', 'thanh_van',
                'narr|Hôm sau hộp cơm vơi mất một nửa. Một con hạc trắng đứng cạnh, mỏ dính hạt cơm, nhìn ngươi không hề áy náy.',
                'me|Mày là hạc của ai?',
                'narr|Con hạc há mỏ. Không có tiếng nào phát ra. Nó câm.',
                'me|Câm thì tốt. Ta cũng ít nói.',
                'narr|Nó ăn nốt nửa hộp còn lại, coi như hai bên đã thỏa thuận xong.',
                'narr|Từ hôm đó cơm mang lên có hai phần. Hạc Câm bay được rất xa, và rất vui lòng đưa thư nếu có cơm.')
        ],
        outro: DL.say('narr|Có người trên núi rồi, ngươi có thể sai họ làm thay những bước "đi tới", "săn", "hái" của nhiệm vụ. Bấm vào nhiệm vụ ở xa để chọn người đi.')
    },
    mc1_1: {
        title: 'Kẻ Trốn Lên Núi',
        steps: [
            DL.talk('an_dong', 'thanh_van',
                'an_dong|Suỵt! Sư huynh đừng nói ta ở đây. Quản sự bắt ta gánh nước ba năm rồi, ta chạy đấy.',
                'me|Chạy được bao xa?',
                'an_dong|Từ bếp lên đây hết nửa nén hương. Không ai đuổi kịp ta cả!',
                'me|Vạn Mộc Lâm đang có Mộc Yêu giữ mất vạt linh thảo của Đan Phòng. Ngươi chạy tới đó mất bao lâu?',
                'an_dong|...Sư huynh, ta trốn việc chứ không trốn đời.',
                'me|Ta không ra khỏi cửa. Ngươi cầm ngọc giản đi, ta đánh qua nó.',
                'an_dong|Đánh qua... Sư huynh lười tới mức ấy cơ à?'),
            DL.hunt('vu_moc_lam', 'Mộc Yêu', 3,
                'an_dong|Ta chạy, chúng đuổi, ngọc giản của sư huynh phóng kiếm. Hóa ra ta làm mồi giỏi thật!',
                'me|Linh thảo để phần Đan Phòng. Ngươi muốn ở lại đây thì ở.',
                'an_dong|Có phải gánh nước không?',
                'me|Suối ngay cửa động.',
                'an_dong|Vậy ta ở!',
                'narr|Hắn dọn lên núi với một cái bọc và một đôi giày mòn vẹt gót. Đôi còn mới thì hắn cất đi, bảo để dành lúc chạy thật.')
        ]
    },
    mc1_2: {
        title: 'Bóng Trong Thần Thức',
        steps: [
            DL.talk('an_co', 'thanh_van',
                'narr|Ngày thứ chín mươi, ngươi lau rêu trên vách, đọc được thêm một dòng: "Ngày thứ bảy trăm. Không có ai để đánh, ta bèn nhớ lại mà đánh."',
                'an_co|(Giọng nói phát ra từ trong đá) Kẻ mới à. Ngồi được bao lâu rồi?',
                'me|Tiền bối còn sống?',
                'an_co|Ngươi ngồi trước mặt ta ba tháng, ngáy hai đêm, giờ mới hỏi.',
                'an_co|Sống thì không, chết thì chưa xong. Nhắm mắt lại. Ai từng đánh ngươi đau nhất, gọi hắn ra.',
                'me|Con chó giữ cổng, hồi ta sáu tuổi.',
                'an_co|...Gọi nó ra. Không ai cười đâu. Ở đây có mỗi ta.'),
            DL.task('way_shadow', 'Mở bảng Đạo lộ, thắng một bóng trong thần thức', () => openWay(), null,
                'an_co|Được. Thua một trận trong đầu không mất miếng thịt nào. Ta ngồi đây bốn trăm năm, thắng hết người trong thiên hạ mà chưa bước ra cửa.',
                'me|Vậy sao tiền bối thành đá?',
                'an_co|Câu đó để ngươi ngồi thêm trăm năm nữa hẵng hỏi.',
                'me|Trăm năm nữa ta còn ở đây sao?',
                'an_co|Hồi mới vào ta cũng không nghĩ tới chuyện ấy.')
        ]
    },
    m03: {
        title: 'Con Rắn Chạy Lên Núi',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Thanh Lân Yêu Vương cắn ba sư đệ ở Vạn Mộc Lâm. Ta dẫn người vây nó, nó phá vòng chạy thoát.',
                'me|Chạy về hướng nào?',
                'to_dao|Về phía... đệ này, sao hạc của đệ đứng trên nóc động nhìn xuống dốc chằm chằm thế?',
                'narr|Hạc Câm không quay lại. Lông cổ nó dựng đứng, mỏ còn dính một hạt cơm.',
                'me|Sư tỷ đứng vào sau tảng đá đi. Giữ hộ đệ hộp cơm.'),
            DL.boss('thanh_lan', 'to_dao|Đệ... giết nó ngay trước cửa động. Bằng tay không cầm hộp cơm.', 'me|Nó làm đổ canh.', 'to_dao|Ba mươi người chúng ta vây nó hai ngày!', 'narr|Đuôi con rắn quật vỡ một góc bậc đá. Trong động có tiếng ai thở ra rất khẽ, nghe như nhẹ cả người.'),
            DL.choice('to_dao', 'thanh_van', 'Tô Thanh Dao nhìn xác rắn, rồi nhìn ngươi: "Chuyện này báo lên thì đệ được vào nội môn ngay hôm nay. Ta nên nói gì với trưởng lão?"', [
                ['Nói là sư tỷ giết', 'an_hide', ['to_dao|Đệ nhường công cho ta?', 'me|Đệ nhường việc cho sư tỷ. Nội môn ngày nào cũng họp.', 'to_dao|...Ta sẽ mang cơm có thịt.']],
                ['Nói thật, nhưng ta không vào nội môn', 'an_seen', ['to_dao|Trưởng lão sẽ không hiểu nổi đâu.', 'me|Sư tỷ hiểu là được.', 'to_dao|Ta cũng không hiểu. Nhưng ta sẽ nói y như vậy.'], { rep: { thanh_van: 3 } }]
            ]),
            DL.talk('lang_phong', 'thanh_van',
                'lang_phong|Có người nói rắn chết trên núi sau. Ta tới xem kẻ trông núi giấu cái gì.',
                'me|Giấu một tảng đá và một con hạc.',
                'lang_phong|Cả nội môn hỏi nhau ai giết. Kẻ bảo sư tỷ, kẻ bảo núi sập. Không ai nhớ ra trên này có người.',
                'me|Vậy là tốt rồi.',
                'lang_phong|Rút kiếm. Ta ghét kẻ giỏi mà giả vờ không giỏi hơn cả kẻ kém.'),
            DL.boss('lang_phong_1',
                'lang_phong|Ngươi... ngồi trong động mà kiếm nhanh hơn ta?',
                'me|Sư huynh về đi. Chuyện hôm nay chỉ có con hạc thấy, mà nó câm.',
                'lang_phong|Ngươi không định kể với ai thật à?',
                'me|Kể thì phải xuống núi.',
                'narr|Lăng Phong xuống núi không ngoái lại. Hắn im suốt con đường, và đó không phải là điềm lành.')
        ]
    },
    mc2_0: {
        title: 'Kim Đan Trong Bóng Tối',
        steps: [
            DL.talk('chuong_mon', 'thanh_van',
                'chuong_mon|Cả tông môn thấy ánh Kim Đan từ núi sau, ai cũng tưởng cháy rừng. Con định giấu tới bao giờ?',
                'me|Tới khi không ai hỏi nữa ạ.',
                'chuong_mon|Cố Trường Miên cũng nói y câu đó. Con biết vì sao hắn ngồi tới hóa đá không?',
                'me|Tiền bối bảo con ngồi thêm rồi hẵng hỏi.',
                'chuong_mon|Hắn còn nói chuyện được sao...',
                'me|Nói ít thôi ạ. Phần nhiều là mắng.',
                'chuong_mon|Ba mươi năm nay rằm nào ta cũng lên ngồi ngoài cửa, chưa được hắn mắng cho câu nào. Con sướng đấy.'),
            DL.task('way_sat', 'Ngồi tới bậc tích lũy thứ ba (+36%)', () => toggleMeditate(), AN_SIT(3),
                'narr|Rêu bong khỏi vách, lộ thêm một dòng: "Ngày thứ chín ngàn. Bạn ta phi thăng. Hắn hứa sẽ viết thư về."',
                'narr|Nét khắc ở dòng này sâu hơn hẳn mấy dòng kia. Người cầm dao hôm ấy đang vui.',
                'me|Rồi thư có về không, tiền bối?',
                'an_co|Ngồi đi. Câu ấy chưa tới lượt.')
        ]
    },
    mc2_1: {
        title: 'Tấm Thẻ Bị Cạo Tên',
        steps: [
            DL.talk('an_dong', 'thanh_van',
                'an_dong|Sư huynh ơi, thằng Tam Thiên ngủ cạnh giường cũ của ta biến mất rồi. Nó bảo xuống Tử Vong Cốc hái thuốc.',
                'me|Có lệnh không?',
                'an_dong|Ta hỏi khắp rồi, không ai ra lệnh đó cả. Sư huynh, ta... ta đi tìm nó nhé? Sư huynh cho mượn ngọc giản?',
                'me|Cầm lấy. Thấy gì lạ thì chạy trước, nhìn sau.',
                'an_dong|Chạy trước thì ta giỏi. Nhìn sau thì... để ta tập.'),
            DL.hunt('tu_vong_coc', 'Thi Khôi', 3,
                'an_dong|Con Thi Khôi này đeo thẻ của tông mình. Tên bị cạo, đóng đè lên một dấu đen. Sư huynh... cái áo này là áo Tam Thiên.',
                'me|Nhìn mặt đi. Là người hay chỉ là cái áo?',
                'an_dong|Mặt lạ hoắc. Có kẻ lột áo nó mặc cho xác. Vậy là nó còn... có thể còn, phải không sư huynh?',
                'me|Mang thẻ về. Đừng để ai thấy.',
                'narr|Đêm đó Mạnh Tiểu Đông ngồi ngoài cửa động tới sáng. Lần đầu tiên hắn không chạy đi đâu cả.')
        ]
    },
    mc2_2: {
        title: 'Hộp Cơm Có Giấy',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'narr|Dưới đáy hộp cơm hôm nay có một mảnh giấy gấp tư: "Mười hai người mất tích. Có kẻ đọc thư của ta. Từ nay ta viết trong hộp cơm."',
                'narr|Sư tỷ đứng ngoài cửa động, nói rất to về chuyện thời tiết.',
                'me|Cơm hôm nay mặn quá, sư tỷ.',
                'to_dao|Mặn thì uống nhiều nước vào. Nước ở giếng phía TÂY ấy.',
                'me|Giếng ấy có sâu không?',
                'to_dao|Sâu. Hôm qua ta thả gàu, lúc kéo lên nghe như có người ho.',
                'narr|Phía tây giếng là hầm đan của Hắc Bào Trưởng Lão.'),
            DL.gather('thanh_van', 1, 'Thả thần niệm men theo mạch nước xuống hầm đan', 'narr|Dưới hầm có mười một nhịp thở rất yếu, và một nhịp thở rất đều. Kẻ thở đều kia chợt ngẩng đầu, nhìn thẳng về phía ngươi.', 'me|Tiền bối, hắn thấy ta rồi.', 'an_co|Ta ngồi bốn trăm năm chưa ai thấy. Ngươi ngồi có mấy năm đã có khách. Quét cái sân đi.')
        ]
    },
    m04: {
        title: 'Khách Đêm Áo Đen',
        steps: [
            DL.gather('thanh_van', 2, 'Tắt đèn, ngồi đợi kẻ nhìn thấy mình',
                'narr|Canh ba. Hạc Câm rúc đầu vào cánh. Có bước chân trên bậc đá mà cỏ không hề rạp xuống.',
                'phan_do_say|Ta tra sổ ba lần mới nhớ ra tông này còn một kẻ trông núi. Thần niệm khá lắm. Ngươi nghe được những gì?',
                'me|Nghe thấy mười một người còn sống.',
                'phan_do_say|Đứa thứ mười hai không chịu nổi lò, ta cho ra cốc đứng gác rồi.',
                'me|Mặc áo của Tam Thiên.',
                'phan_do_say|Xác để trần trông khó coi. Ta là người ưa sạch sẽ.',
                'phan_do_say|Vậy thì tiếc quá. Căn cốt ngươi tốt hơn cả mười một đứa đó.'),
            DL.boss('phan_do',
                'phan_do_say|Kẻ trông núi... sao có thể... Ma Uyên sắp mở rồi, Thanh Vân chỉ là bữa ăn đầu tiên...',
                'to_dao|Ta mang kiếm chạy lên, tới nơi thì xong rồi. Đệ còn đang quét sân!',
                'me|Máu dính vào đá khó rửa lắm.',
                'to_dao|Mười một người dưới hầm đều sống. Có một người tên Tam Thiên, cứ đòi gặp Mạnh Tiểu Đông.',
                'narr|Mạnh Tiểu Đông nghe tới đó thì chạy xuống núi. Hắn quên cả xỏ giày, và vẫn không ai đuổi kịp.'),
            DL.talk('chuong_mon', 'thanh_van',
                'chuong_mon|Hai mươi năm, rằm nào ta cũng uống trà với hắn. Ta nghi mà không hỏi.',
                'me|Sao sư phụ không hỏi ạ?',
                'chuong_mon|Sợ hắn trả lời thật.',
                'chuong_mon|Bên ngoài ta sẽ nói Hắc Bào luyện đan nổ lò mà chết. Con có muốn tên mình được ghi vào sổ công không?',
                'me|Ghi tên cái lò ạ.',
                'narr|Chưởng môn cười thành tiếng. Các trưởng lão bảo đã ba mươi năm không ai nghe ông cười.')
        ]
    },
    mc3_0: {
        title: 'Câu Hỏi Của Tảng Đá',
        steps: [
            DL.talk('an_co', 'thanh_van',
                'an_co|Nguyên Anh rồi à. Nhanh hơn ta. Giờ thì hỏi được một câu.',
                'me|Vì sao tiền bối không phi thăng?',
                'an_co|Bạn ta hứa viết thư. Trăm năm không có thư nào. Ta bèn đếm người lên, rồi đếm người về. Đếm bốn trăm năm.',
                'me|Người về là bao nhiêu?',
                'an_co|Ngươi giỏi toán không? Bắt đầu từ số không.',
                'me|Không một ai ạ?',
                'narr|Tảng đá im hơi lâu.',
                'an_co|Ngoài kia đêm nào cũng có gió. Nghe lâu thì đếm nhầm cả gió. Thôi, đi ngồi đi.'),
            DL.task('way_shadow', 'Thắng thêm một bóng trong thần thức', () => openWay(), null, 'an_co|Ngươi mạnh lên vì muốn sống lâu, ta cũng vậy. Khác nhau ở chỗ: ngươi cho người khác vào động.', 'me|Cho vào thì chật lắm.', 'an_co|Ừ. Bốn trăm năm không ai làm đổ canh lên chân ta. Hôm qua đổ hai lần.')
        ]
    },
    mc3_1: {
        title: 'Tiếng Trống Vọng Lên Núi', needsSide: [],
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Dân Cổ Lạc kêu cứu. Đêm nào cũng có tiếng trống, sáng ra thiếu người. Tông môn đang lo tang cho Hắc Bào Trưởng Lão, không ai chịu đi.',
                'me|Đám tang có to không?',
                'to_dao|To. Sư phụ đọc điếu văn, khen cái lò nổ rất đúng lúc.',
                'me|Để Tiểu Đông đi. Hắn chạy nhanh hơn trống.',
                'an_dong|Sao lại ta? Ta vừa mới cởi giày!'),
            DL.hunt('co_lac', 'Âm Hồn Trấn Cổ', 4,
                'an_dong|Cái trống nào cũng có con ma ngồi gõ. Ta chạy vòng quanh, chúng gõ đuổi theo, loạn hết cả nhịp!',
                'an_dong|Trên mặt trống có dấu của Ma Uyên. Dân ở đây bảo có một anh tu sĩ trẻ, đẹp trai, đem trống tới tặng đình làng.',
                'me|Áo gì?',
                'an_dong|Áo... nội môn Thanh Vân, sư huynh ạ.',
                'me|Về đi. Chuyện này đừng kể ở sân tập.')
        ]
    },
    mc3_2: {
        title: 'Mùi Lưu Huỳnh',
        steps: [
            DL.talk('an_hac', 'thanh_van',
                'narr|Hạc Câm về muộn ba ngày, lông ám khói. Nó nhả xuống chân ngươi một mẩu lệnh bài cháy dở và một nhúm lưu huỳnh.',
                'me|Vân Long Thành? Ai mua lưu huỳnh bằng lệnh bài của tông mình?',
                'narr|Hạc Câm đi một vòng quanh động, ngẩng cổ thật cao, dáng rất kiêu. Ngươi nhận ra ngay dáng đi ấy của ai.',
                'an_dong|Lăng Phong sư huynh! Giống như đúc, chỉ thiếu thanh kiếm!',
                'narr|Hạc Câm gật đầu một cái, rồi chìa cổ đòi cơm.'),
            DL.gather('van_long', 1, 'Nhờ người hỏi sổ hàng của Thương Hội',
                'thuong_hoi|Lưu huỳnh gấp ba tháng này, đều chở lên núi Thanh Vân cả. Đổ xuống giếng cạn phía sau núi, khách dặn thế.',
                'me|Khách tên gì?',
                'thuong_hoi|Không để tên. Trẻ, đẹp mã, trả bạc không thèm đếm. Bên ta gọi thế là khách quý.',
                'narr|Giếng cạn phía sau núi. Ngươi đặt tay xuống nền động. Đá ấm.',
                'me|Tiểu Đông, từ mai đừng gánh nước giếng ấy nữa.')
        ]
    },
    m05: {
        title: 'Lửa Dưới Chỗ Ngồi',
        steps: [
            DL.talk('an_que', 'thanh_van',
                'an_que|Tiên trưởng có phải người trông núi không? Tôi là Quế Nương, trồng thuốc dưới chân núi. Ba hôm nay rễ sâm của tôi chín ngay trong đất.',
                'an_que|Củ nào cũng bở, ngọt lắm. Tôi ăn ba củ rồi mới thấy sợ.',
                'me|Từ đêm nay đừng ngủ dưới chân núi nữa. Lên đây.',
                'an_que|Trên này cũng nóng mà tiên trưởng?',
                'me|Trên này có ta.',
                'narr|Bà nhìn ngươi một lúc, rồi quay xuống. Lúc trở lên bà vác hai sọt cây giống và một cái niêu, không hỏi thêm câu nào.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 4, label: 'Giữ cửa động khi địa hỏa trồi lên', structure: 'pillar', foes: [{ name: 'Hỏa Ma', kind: 'demon' }] } }, 'an_que|Chúng chui từ giếng lên! Tôi hắt nước sâm vào mà chúng còn uống!', 'narr|Lưu huỳnh đổ xuống giếng suốt ba tháng đã dẫn địa hỏa Xích Diệm chảy tới tận đây.', 'an_dong|Thẩm hắt con bên trái! Bên trái! Trời ơi, thẩm hắt trúng ta rồi!'),
            DL.boss('hoa_ma_vuong',
                'narr|Địa Hỏa Ma Vương tắt ngấm ngay trước ngưỡng cửa. Trong đống tro còn một đốm lửa đỏ, đập như tim.',
                'mac|Lão quét lá đi ngang thôi. Người ta phải leo núi lửa mới kiếm được ngọn này, con thì ngồi nhà nó tự tới. Số tốt.',
                'me|Lão Mặc? Lão vào núi sau bằng đường nào?',
                'mac|Đường có lá. Cầm lấy lửa mà luyện đồ, đừng để nguội.',
                'narr|Lúc ngươi ngẩng lên, sân đã quét xong, còn người thì không thấy đâu.',
                'an_co|Lão ấy đi ngang trước mặt ta mà ta không nghe tiếng chân. Ai vậy?',
                'me|Một ông lão quét lá.',
                'an_co|Ừ. Còn ta là một tảng đá.')
        ]
    },
    mc4_0: {
        title: 'Người Trồng Thuốc',
        steps: [
            DL.talk('an_que', 'thanh_van',
                'an_que|Vườn dưới kia cháy hết rồi. Tiên trưởng cho tôi cuốc mảnh đất sau động nhé? Tôi trả tiền thuê bằng cháo.',
                'me|Trong động có tảng đá, đừng cuốc trúng.',
                'an_que|Tôi lau cho ông ấy rồi. Ông ấy bảo cảm ơn.',
                'an_co|Bà này được. Đừng đuổi.',
                'an_que|Tiên trưởng đi chân đất à? Mai tôi bện cho đôi dép cỏ.',
                'me|Ta có đi đâu đâu.',
                'an_que|Không đi thì để cạnh cửa, cho ra dáng nhà có người.'),
            DL.task('way_teach', 'Giảng đạo một buổi cho người trên núi (bảng Đạo lộ)', () => openWay(), null,
                'an_dong|Sư huynh giảng hay hơn trưởng lão! Trưởng lão giảng là ta ngủ.',
                'narr|Hạc Câm đứng một chân suốt buổi, mắt không chớp. Có lẽ nó hiểu nhiều hơn cả hai người kia.',
                'an_que|Tôi hiểu được mỗi đoạn thở ra. Đoạn ấy hay.',
                'an_dong|Thẩm hơn ta rồi. Ta còn đang ở đoạn ngồi xuống.')
        ]
    },
    mc4_1: {
        title: 'Hạc Không Về',
        steps: [
            DL.talk('an_que', 'thanh_van',
                'an_que|Hạc đi Băng Phong Cốc đưa thư cho chưởng môn, năm hôm rồi. Nó tham ăn thế mà bỏ năm bữa cơm.',
                'me|Sao chưởng môn không sai đệ tử?',
                'an_que|Ông ấy bảo việc riêng, không nên phiền đệ tử. Nên phiền hạc.',
                'me|Quế Nương biết đường tới đó không?',
                'an_que|Hồi trẻ tôi hái tuyết liên ở đấy. Tôi biết chỗ nào tuyết không sập.',
                'an_dong|Ta đi cùng thẩm! Ta chưa thấy tuyết sập bao giờ!',
                'an_que|Vậy cậu đi sau tôi, bước đúng vào vết chân tôi.'),
            DL.hunt('bang_phong', 'Tuyết Yêu', 4,
                'an_que|Thấy nó rồi! Gãy cánh, mà mỏ vẫn cắn chặt nửa bức thư, gỡ thế nào cũng không nhả.',
                'narr|Nửa bức thư viết: "...nếu ta chết, xin tiên tử nhận giúp hai đứa trẻ. Một đứa hay lo, một đứa hay ngồi..."',
                'me|Một đứa hay ngồi...',
                'an_que|Cả núi này có mấy đứa hay ngồi đâu, tiên trưởng.')
        ]
    },
    mc4_2: {
        title: 'Chén Trà Của Chưởng Môn',
        steps: [
            DL.talk('chuong_mon', 'thanh_van',
                'narr|Chưởng môn leo lên núi sau một mình, chống gậy, tới nơi thở không ra hơi.',
                'chuong_mon|Con đọc thư rồi à? Đứa hay lo là Thanh Dao. Đứa kia thì con biết.',
                'me|Sư phụ viết như viết di chúc.',
                'chuong_mon|Già rồi, viết gì cũng ra như thế.',
                'me|Sư phụ có thể ở lại đây. Trong động này không ai vào được.',
                'chuong_mon|Ta mà trốn thì chín mươi bảy đứa dưới kia trốn vào đâu? Uống trà đi, nguội rồi.',
                'me|Lăng Phong sư huynh dạo này...',
                'chuong_mon|Ta biết. Ta dạy nó mười sáu năm. Đêm nào ta cũng để đèn cho nó.',
                'narr|Ông nhìn đôi dép cỏ còn mới nguyên cạnh cửa, không hỏi.'),
            DL.choice('chuong_mon', 'thanh_van', 'Chưởng môn đặt chén xuống: "Nếu có ngày dưới núi cháy, con cứ ngồi yên cũng được. Ta không trách. Cố Trường Miên năm đó cũng ngồi yên."', [
                ['Con sẽ xuống', 'an_vow', ['chuong_mon|...Vậy thì tấm biển ở cổng núi sau, ta cho người gỡ xuống được rồi.', 'an_co|(Rất khẽ) Năm đó giá mà ta cũng nói câu ấy.', 'narr|Ông úp chén xuống, chống gậy ra về. Đi được mấy bậc thì quên cả chống gậy.']],
                ['Con không hứa được', 'an_doubt', ['chuong_mon|Thật thà là tốt. Kẻ hứa nhanh thường chạy cũng nhanh.', 'an_co|(Rất khẽ) Ta cũng từng trả lời như vậy. Rồi ta nghe tiếng họ suốt bốn trăm năm.', 'narr|Ông vỗ vai ngươi một cái, nhẹ như phủi bụi, rồi lần từng bậc xuống núi.']]
            ])
        ]
    },
    m06: {
        title: 'Xuất Quan',
        intro: DL.say('narr|Đêm không trăng. Hạc Câm, con hạc cả đời không kêu một tiếng, bỗng ngửa cổ kêu xé trời.', 'narr|Dưới núi, lửa đã bắt lên mái chính điện.'),
        steps: [
            DL.talk('an_co', 'thanh_van',
                'an_co|Nghe thấy không? Bốn trăm năm trước cũng thế này. Ta ngồi yên. Sáng ra họ chết hết, còn ta thì không bao giờ đứng lên được nữa.',
                'an_co|Đêm ấy ta tự bảo mình: chắc là gió.',
                'an_co|Đó là lý do ta thành đá. Không phải vì ngồi lâu. Vì không đứng dậy.',
                'me|Tiền bối trông nhà giúp ta.',
                'narr|Ngươi xỏ chân vào đôi dép cỏ. Quế Nương đứng bên cạnh, tay nắm cán cuốc. Quai dép bà đã bện chắc gấp đôi từ lúc nào.',
                'narr|Ngươi đẩy cửa đá. Bụi bốn trăm năm rơi xuống vai.'),
            DL.talk('lang_phong', 'thanh_van',
                'narr|Đám ma binh trên bậc đá dừng lại. Một kẻ áo vải cũ, chân đi dép cỏ, đi từ núi sau xuống. Mỗi bước chân, một bậc lửa tắt.',
                'lang_phong|Kẻ trông núi! Ta đã bảo mọi người mà, không ai chịu tin. Ngươi giấu sức suốt ngần ấy năm!',
                'me|Không giấu. Tại không ai hỏi.',
                'lang_phong|Thiên tài như ta sao phải đợi ngàn năm? Ma Quân cho ta thứ tông môn không dám cho!',
                'me|Đêm nào sư phụ cũng để đèn cho ngươi.',
                'lang_phong|...Im đi! Ngươi thì biết gì, ngươi có bao giờ phải đợi ai gọi tới tên mình đâu!',
                'me|Ngươi đợi được. Ngươi chỉ không chịu ngồi.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Một mình giữ sơn môn', structure: 'gate', foes: [{ name: 'Ma Binh', kind: 'demon' }, { name: 'Phản Đồ Thanh Vân', kind: 'human' }] } }, 'to_dao|Mọi người lùi ra sau lưng đệ ấy! Lùi hết lại!', 'narr|Chín mươi bảy đệ tử nhìn tấm lưng áo vải. Nhiều người trong số họ từng cười khi nghe nói tông môn có một kẻ trông đá.', 'an_dong|Sư huynh ta đấy! Ta gánh nước cho huynh ấy đấy!'),
            DL.boss('lang_phong_2',
                'lang_phong|Vì sao... ngươi ngồi yên mà vẫn... đi xa hơn ta...',
                'to_dao|Hắn chạy về Ma Uyên rồi! Đệ ơi, sư phụ... sư phụ ở trong điện.',
                'chuong_mon|Con xuống thật à. Tốt. Thanh Vân giao lại cho hai đứa. Một đứa lo, một đứa ngồi. Đừng để lửa tắt.',
                'me|Con xuống muộn rồi.',
                'chuong_mon|Ta pha hai chén trà để trên bàn. Nguội rồi... con uống hộ ta.',
                'narr|Từ đêm đó, trong Phàm Giới có một lời dặn truyền miệng: đi qua Thanh Vân thì chớ làm ồn, người trông núi đang ngủ.')
        ]
    },
    mc5_0: {
        title: 'Người Ta Leo Lên Hỏi',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Dưới cổng có bốn mươi người xin bái sư, ba tông môn gửi lễ, một nhà đem kiệu tới đòi gả con gái.',
                'me|Sư tỷ nói đệ chết rồi được không?',
                'to_dao|Ta nói đệ bế quan ba trăm năm. Họ ngồi xuống đợi luôn.',
                'to_dao|Trước ta nấu cho một người, giờ thành bốn mươi mốt. Đệ tính sao?',
                'me|Ai muốn ở lại thì gánh nước.',
                'an_dong|Bốn mươi người gánh! Vậy là ta được lên chức rồi!'),
            DL.choice('to_dao', 'thanh_van', '"Các trưởng lão muốn đệ làm chưởng môn," Tô Thanh Dao nói, mắt nhìn hộp cơm. "Ta không ép."', [
                ['Sư tỷ làm chưởng môn. Ta trông núi', 'an_dao_lead', ['to_dao|Ta biết ngay mà. Được. Nhưng đệ phải ăn hết cơm, đó là lệnh chưởng môn đầu tiên.', 'me|Có chưởng môn nào lại đi nấu cơm không?', 'to_dao|Có, nếu sư đệ của chưởng môn hay quên ăn.'], { rep: { thanh_van: 5 } }],
                ['Ta treo tên, sư tỷ làm việc', 'an_name_lead', ['to_dao|Tức là ta làm việc, còn đệ nghe chửi thay ta? Thế cũng công bằng.', 'me|Sư tỷ mắng lại họ được không?', 'to_dao|Được. Ta viết sẵn ba bài rồi, đệ chỉ việc ký.'], { reward: { goldRefs: 20 } }]
            ])
        ]
    },
    mc5_1: {
        title: 'Long Cung Bán Muối',
        steps: [
            DL.talk('an_que', 'thanh_van',
                'an_que|Kho dưới núi chỉ còn đủ gạo mười ngày. Long Cung treo thưởng đầu Dạ Xoa phản loạn, tiên trưởng thấy sao?',
                'me|Đêm ấy cháy mất những gì?',
                'an_que|Kho gạo, vườn thuốc, chín mươi cái chăn. Người thì còn, nên gạo mới hết nhanh.',
                'me|Tiểu Đông làm mồi, Hạc đưa đường, Quế Nương giữ tiền.',
                'an_que|Còn tiên trưởng?',
                'me|Ta nhắm mắt.'),
            DL.hunt('long_cung', 'Dạ Xoa Tuần Hải', 5,
                'an_dong|Lão rùa Long Cung cứ hỏi vị nào ra tay, sao chỉ thấy kiếm khí bay ra từ một miếng ngọc. Ta bảo sư huynh ta đang bận ngủ.',
                'narr|Tiền đủ nuôi tông môn một năm. Quế Nương đếm lại ba lần, rồi trích ra mua cho Hạc Câm một cái chuông.',
                'an_que|Nó câm, về tới cửa không gọi được ai. Đeo chuông thì mình còn biết mà mở.',
                'narr|Hạc Câm đi đi lại lại cả buổi chiều, chỉ để cho kêu.',
                'me|...Bây giờ thì khỏi ngủ.')
        ]
    },
    mc5_2: {
        title: 'Tảng Đá Nói Mơ',
        steps: [
            DL.talk('an_co', 'thanh_van',
                'an_co|Từ đêm đó ta mơ lại. Bốn trăm năm không mơ, giờ mơ thấy mình đứng dậy.',
                'me|Đứng dậy rồi tiền bối làm gì?',
                'an_co|Đi xuống. Muộn rồi mà vẫn đi. Này, trên vách sau tủ thuốc của bà Quế còn một dòng ta chưa cho ngươi đọc.',
                'me|Sao giờ tiền bối mới nói?',
                'an_co|Ngươi hỏi ta đếm được mấy người về, ta bảo là không. Ta nói dối. Nói thật thì phải kể hôm ấy ta đã làm gì.',
                'narr|Quế Nương dịch tủ thuốc ra. Dòng chữ nằm rất thấp, nét run, khắc bằng một bàn tay đã gần cứng.',
                'narr|"Ngày thứ mười bốn vạn. Có một mảnh hồn trôi từ trên trời xuống. Là bạn ta. Nó chỉ nói được một chữ: MỎ."',
                'me|Tiền bối có hỏi lại không?',
                'an_co|Không. Nó tan ngay ngoài cửa. Ta tự bảo mình nghe nhầm gió.',
                'me|Mỏ gì ở trên trời được?',
                'an_co|Hồi ấy ta mà đứng dậy đi hỏi, thì giờ ngươi đâu phải hỏi ta.')
        ]
    },
    m07: {
        title: 'Con Rồng Đi Tìm Chỗ Ngủ',
        steps: [
            DL.talk('han_bang', 'thanh_van',
                'han_bang|Ta là Hàn Băng ở Băng Phong Cốc. Ta nhận được nửa bức thư của lão bạn già, muộn mất một năm.',
                'an_que|Nửa kia ở đây, tiên tử. Con hạc giữ kỹ lắm.',
                'narr|Nàng ghép hai mảnh giấy trên bàn đá. Chỗ rách khít nhau, chỉ hụt một góc bằng đúng cái mỏ hạc.',
                'han_bang|Ngươi ngồi yên, nhưng lòng ngươi thì không. Mỗi đêm ngươi vẫn đâm Lăng Phong một nhát, phải không?',
                'me|...Tiên tử thấy được cả trong thần thức của ta?',
                'han_bang|Con rồng của ta cũng ngửi thấy. Nó thích hơi nóng của kẻ mang thù. Nó đang bay tới đây.'),
            DL.boss('tuyet_long', 'me|Nó chỉ đi tìm chỗ ấm thôi mà.', 'han_bang|Ngươi thắng mà không giận. Tốt hơn ta tưởng.', 'narr|Tuyết phủ kín núi sau. Quế Nương vội lấy rơm đắp cho luống sâm.', 'an_que|Vảy nó rụng lạnh cóng cả vườn. Tôi nhặt được hai rổ, để dành ướp cá.'),
            DL.gather('thanh_van', 6, 'Ngồi yên trong tuyết, thôi không đâm nữa',
                'han_bang|Nhắm mắt lại. Hắn tới thì cứ để hắn đứng đó.',
                'narr|Lăng Phong trong thần thức đứng chờ nhát kiếm. Chờ mãi, rồi hắn cũng ngồi xuống.',
                'han_bang|Đêm nay không có nhát nào. Đủ để hợp thể rồi.',
                'han_bang|Đệ tử ta phi thăng năm trăm năm, chưa một chữ gửi về. Ngươi ở đây đếm người lên người xuống, có thấy nó không?',
                'me|Ở đây con số xuống vẫn là một. Và người đó chỉ nói được một chữ.',
                'han_bang|...Chữ gì?')
        ]
    },
    mc6_0: {
        title: 'Cách Nghe Một Chữ',
        steps: [
            DL.talk('han_bang', 'thanh_van',
                'han_bang|Mỏ? Trên Tiên Giới thì đào cái gì?',
                'an_co|Đào người, ta nghĩ vậy. Bạn ta về chỉ còn hai bàn tay, chai như phu mỏ.',
                'narr|Hàn Băng nhìn xuống tay mình rất lâu, như đếm xem đủ mười ngón không.',
                'han_bang|Vậy mà các đời chưởng môn vẫn tiễn đệ tử lên đài, còn đốt pháo.',
                'me|Có người biết. Trong sổ tông môn, sau mỗi cái tên phi thăng sư phụ đều vẽ một dấu hỏi.',
                'to_dao|Ta cũng thấy mấy dấu hỏi ấy. Ta cứ tưởng sư phụ không nhớ mặt họ.',
                'han_bang|Mười năm trước ông ấy viết hỏi ta. Ta trả lời đúng ba chữ: "Đừng nghĩ nhiều."',
                'me|Bây giờ thì sao ạ?',
                'han_bang|Bây giờ ta nghĩ nhiều. Ta về lục lại đồ đệ tử ta để lại, có gì sẽ gửi theo hạc.',
                'an_que|Gửi nhẹ thôi tiên tử nhé, cánh nó mới lành.')
        ]
    },
    mc6_1: {
        title: 'Vực Đi Tìm Núi',
        steps: [
            DL.talk('an_dong', 'thanh_van',
                'an_dong|Sư huynh! Cốt Tướng ở Ma Uyên kéo quân. Ta chạy trước chúng nửa ngày đường. Chúng không đánh thành nào cả, chúng đi thẳng tới đây!',
                'me|Bọn chúng hỏi gì dọc đường?',
                'an_dong|Hỏi "kẻ trông núi ở đâu".',
                'me|Hỏi có lễ phép không?',
                'an_dong|...Có. Chúng gõ cửa từng nhà! Thế mới sợ chứ!',
                'an_que|Để tôi che sâm trước đã. Lễ phép thì lễ phép, chân chúng to lắm.'),
            DL.event({ defend: { loc: 'thanh_van', waves: 5, label: 'Chặn quân Ma Uyên trên bậc đá', structure: 'gate', foes: [{ name: 'Cốt Tướng', kind: 'spirit' }, { name: 'Vực Ma', kind: 'demon' }] } },
                'narr|Áo giáp của Cốt Tướng khắc cùng một dòng chữ: "Xuống đây còn hơn lên trên."',
                'an_co|Câu này... là nét chữ của người trông núi trước cả ta.',
                'me|Trước tiền bối còn có người nữa?',
                'an_co|Ta cứ tưởng mình là người đầu tiên. Nhưng hôm nhận động, cái ghế đá đã mòn sẵn.',
                'an_dong|Vậy chúng nó tới... đòi nhà à?')
        ]
    },
    mc6_2: {
        title: 'Dòng Họ Trông Núi',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Ta tìm thấy mấy trang sổ bị xé. Đệ đoán xem ai xé?',
                'me|Người trông núi.',
                'to_dao|Đệ đoán nhanh thế thì mất cả hay.',
                'to_dao|Đời thứ nhất xé rồi bỏ đi, xuống Ma Uyên. Đời thứ hai ngồi tới hóa đá. Đệ là đời thứ ba.',
                'an_co|Đời thứ hai. Bốn trăm năm ta cứ đinh ninh là mình mở hàng.',
                'me|Vậy đời thứ nhất là...',
                'to_dao|Mực nhòe mất nửa. Ta phải hơ trên lửa nến mới hiện ra.',
                'to_dao|Trong sổ ghi tên hắn là Cửu U. Bây giờ người ta gọi hắn là Ma Quân.',
                'to_dao|Trang cuối hắn còn dặn: "Ghế ta để lại. Ai ngồi thì giữ hộ."',
                'me|Vậy là quân của hắn lên trước để xem ghế còn không.',
                'to_dao|Còn chủ ghế?',
                'me|Chắc đang trên đường.')
        ]
    },
    m08: {
        title: 'Ma Quân Lên Núi Uống Trà',
        steps: [
            DL.talk('ma_quan', 'thanh_van',
                'narr|Không có quân, không có trống trận. Một người áo đen gõ cửa đá ba tiếng, đúng nhịp mà chỉ người trông núi mới biết.',
                'ma_quan|Cái ghế đá này ta đẽo. Bà già kia trồng sâm trúng chỗ ta chôn rượu rồi.',
                'an_que|Rượu ông chôn chỗ nào thì chỉ, tôi cuốc cho khéo. Trà đây.',
                'narr|Ma Quân của cả Phàm Giới đỡ chén trà bằng hai tay, như người đi xa mới về tới nhà.',
                'me|Tiền bối là người trông núi đời thứ nhất.',
                'ma_quan|Ta nhìn lên, thấy cái mỏ. Ta bèn đi xuống, mở một cái vực, kéo người xuống trước khi họ kịp bay lên. Họ gọi ta là ma.',
                'an_co|Sư huynh đi mà không để lại cho ta một câu.',
                'ma_quan|Ta để lại cái ghế. Ngươi ngồi một mạch bốn trăm năm, còn trách ai.',
                'me|Mười hai đệ tử Thanh Vân cũng là tiền bối cứu à?',
                'ma_quan|...Cứu nhiều quá thì quên cách đếm. Lấy kiếm đi. Trông núi đời nào cũng chỉ truyền cho kẻ thắng.'),
            DL.boss('ma_quan',
                'ma_quan|Hay lắm. Ngồi yên mà không hóa đá, đứng dậy mà không hóa ma. Ngươi nghĩ phi thăng là gì? Hãy lên xem... rồi nhớ lời ta...',
                'narr|Hắn lùi lại, ngồi xuống cái ghế đá, đúng vào chỗ mòn, rồi không đứng lên nữa.',
                'an_co|Sư huynh... ngủ đi.',
                'to_dao|Hắn chết rồi. Vậy mà sao ta thấy lạnh hơn lúc trước?',
                'me|Tại vì hắn nói thật.',
                'an_que|Tôi chôn ông ấy cạnh luống sâm nhé? Chỗ ấy ông ấy quen.')
        ]
    },
    mc7_0: {
        title: 'Ba Đời Trông Núi',
        steps: [
            DL.talk('an_co', 'thanh_van',
                'an_co|Đời thứ nhất chống lại bằng cách kéo người ta xuống. Ta thì nhắm mắt. Còn ngươi định làm gì với cái mỏ đó?',
                'me|Đời thứ nhất có cứu được ai không?',
                'an_co|Có. Người được cứu gọi hắn là ma.',
                'me|Còn tiền bối?',
                'an_co|Ta không cứu ai. Họ gọi ta là cao nhân.',
                'me|Ta chưa biết. Ta chỉ biết nếu ta không lên, vẫn sẽ có người khác lên thay.',
                'an_co|Kẻ ghét ra khỏi nhà nhất Phàm Giới lại nói câu đó. Bà Quế ơi, hâm rượu của sư huynh ta lên!',
                'an_que|Rượu ấy nằm dưới luống sâm, củ đang tuổi lớn, chưa đào được. Uống tạm trà.',
                'an_dong|Khoan, sư huynh nói "lên" là lên trời ấy hả? Ta... ta đi gánh nước đã.',
                'narr|Đêm ấy hắn gánh đầy cả ba chum, rồi gánh tới cái chậu.')
        ]
    },
    mc7_1: {
        title: 'Sấm Non', needsSide: [],
        steps: [
            DL.talk('an_que', 'thanh_van',
                'an_que|Kiếp lôi thì phải tập trước, như chủng đậu cho trẻ con vậy. Tôi nghe nói lõi Lôi Thú ở Phi Thăng Đài mài ra uống được.',
                'me|Uống vào thì sao?',
                'an_que|Dựng tóc. Có người dưới xóm uống thử, ba hôm sau tóc vẫn đứng.',
                'an_dong|Ta chạy nhanh hơn trống rồi, chứ nhanh hơn sét thì chưa thử.',
                'me|Thì thử.'),
            DL.hunt('phi_thang', 'Lôi Thú', 5,
                'dai_su|Từ ngày giữ đài ta mới thấy có người gửi hạc tới săn sấm. Tiên hữu nhà ngươi sao không tự đi?',
                'narr|Hạc Câm há mỏ. Đại sư đợi rất lâu mới hiểu ra là nó câm.',
                'dai_su|Thôi được, con hạc này ta tin. Về bảo tiên hữu nhà ngươi: kiếp lôi không kiêng người ngồi đâu.',
                'narr|Mạnh Tiểu Đông về tới cửa động, tóc dựng ngược, mắt sáng rỡ. Hắn khoe chạy thắng được một con.',
                'me|Năm con cơ mà?')
        ]
    },
    mc7_2: {
        title: 'Hũ Rượu Dưới Luống Sâm',
        steps: [
            DL.gather('thanh_van', 1, 'Đào hũ rượu của Ma Quân dưới luống sâm',
                'narr|Hết mùa, Quế Nương mới cho cuốc. Dưới luống sâm có một hũ sành, miệng trát kín bằng sáp.',
                'narr|Trong hũ không có rượu. Có một xấp thư chưa từng gửi, đề tên từng người bạn đã phi thăng của Cửu U.',
                'an_que|Mười bốn phong. Phong nào cũng dán kỹ, mà không phong nào đề nơi nhận.',
                'an_co|Hắn biết họ ở đâu. Hắn chỉ không biết ai còn sống để mà đọc.',
                'me|Đọc được không, tiền bối?',
                'an_co|Đọc to lên. Viết thư mà không ai đọc thì phí giấy.',
                'narr|Ngươi đọc tới khuya. Toàn chuyện vặt: mái động dột, ghế đẽo xong ngồi hơi vẹo, hôm nay có con hạc non rơi vào sân.',
                'narr|Lá cuối cùng mực còn mới, viết ngay trước hôm hắn lên gõ cửa: "Người trông núi đời thứ ba: xin lỗi về cái vực. Lúc đó ta chỉ nghĩ ra được có cách ấy."',
                'narr|Hạc Câm rúc đầu vào cánh rất lâu.',
                'me|Mười bốn phong này để ta giữ. Lên đó biết đâu có chỗ mà đưa.')
        ]
    },
    m09: {
        title: 'Kiếp Rơi Trên Mái Động',
        steps: [
            DL.gather('thanh_van', 8, 'Cùng cả núi chuẩn bị độ kiếp',
                'an_dong|Ta che mái! Quế Nương che sâm! Hạc... hạc che ta!',
                'me|Xuống núi hết đi.',
                'an_que|Tiên trưởng xuất quan vì chúng tôi, chúng tôi ngồi xem sét vì tiên trưởng. Có gì lạ đâu.',
                'an_co|Ta thì có muốn chạy cũng không chạy được. Cứ coi như ta tự nguyện.',
                'to_dao|Dưới bậc kia có chín mươi bảy đứa, đứa nào cũng bảo chỉ đi ngang qua. Ta cũng đi ngang qua.',
                'narr|Lôi vân kéo tới che kín trời. Thay vì Phi Thăng Đài, chín tầng kiếp đổ xuống một ngọn núi có vườn sâm.',
                'me|Đông thế này thì sét biết đánh ai.'),
            DL.boss('thien_kiep',
                'narr|Tầng thứ nhất đánh mái. Tầng thứ năm đánh vào vai ngươi. Tới tầng thứ chín Hạc Câm dang cánh ra, và ngươi kéo nó về sau lưng mình.',
                'mac|Sống à? Tốt. Mái động thủng rồi, để lão quét mảnh vụn cho.',
                'an_que|Quét thì quét, đừng quét mất luống sâm của tôi.',
                'an_dong|Hạc che ta thật! Ta nói đùa thôi mà!',
                'narr|Tảng đá hình người nứt một đường dài. Bên trong rỗng, và ấm.',
                'me|Tiền bối?',
                'an_co|Không sao. Thoáng hơn.')
        ]
    },
    mc8_0: {
        title: 'Người Trông Núi Đời Thứ Hai',
        steps: [
            DL.talk('an_co', 'thanh_van',
                'an_co|Đá nứt rồi, tàn niệm này chẳng ở được bao lâu nữa. Ta nói nốt một câu.',
                'an_que|Tôi trát lại được mà. Bùn trộn rơm, bếp nhà tôi toàn trát thế.',
                'an_co|Bùn ấy bà để đắp bếp. Vết này cứ để nứt.',
                'an_co|Ta sợ nên ta ngồi. Ngươi ngồi mà không sợ. Vậy thì ngươi đứng dậy được, ở bất cứ đâu.',
                'me|Tiền bối còn muốn gì không?',
                'an_co|Mở cửa ra. Ta muốn nghe tiếng ồn.',
                'an_dong|Ồn thì để ta! Ta gọi cả sân lên đây hò!',
                'an_co|Ngươi cứ gánh nước như mọi ngày. Hai cái thùng va vào nhau, thế là đủ rồi.',
                'narr|Cửa đá mở hết cỡ. Nắng vào được tới chân vách, chỗ bốn trăm năm nay chưa có nắng.',
                'narr|Tiếng đệ tử tập kiếm vọng lên núi. Tảng đá không nói gì nữa.')
        ]
    },
    mc8_1: {
        title: 'Người Trông Núi Đời Thứ Tư',
        steps: [
            DL.choice('to_dao', 'thanh_van', '"Đệ đi rồi thì ai trông núi?" Tô Thanh Dao hỏi. Mạnh Tiểu Đông, Quế Nương và Hạc Câm cùng đứng thẳng người lên.', [
                ['Mạnh Tiểu Đông', 'an_heir_dong', [
                'an_dong|Ta á? Ta chạy nhanh nhất tông mà bắt ta ngồi?',
                'me|Vì ngươi biết khi nào phải chạy xuống.',
                'an_dong|...Ừ. Ta sẽ chạy xuống trước khi có ai kịp gọi.',
                'me|Đêm nào nghe có tiếng gì giống gió thì ra xem.',
                'an_dong|Lỡ là gió thật thì sao?',
                'me|Thì coi như đi dạo.']],
                ['Quế Nương', 'an_heir_que', [
                'an_que|Tôi chỉ là người trồng sâm.',
                'me|Ngồi yên, đợi đúng mùa, biết lúc nào phải cứu cây. Trông núi cũng chỉ có vậy.',
                'an_que|Vậy mỗi mùa tôi để phần tiên trưởng một củ.',
                'an_dong|Thế ta làm gì?',
                'an_que|Cậu gánh nước. Sâm nào trông mà chẳng cần nước.',
                'me|Đêm nào nghe có tiếng gì giống gió thì bà ra xem giúp ta.']]
            ]),
            DL.gather('van_long', 4, 'Nhờ người mua đan đủ mười năm cho Thanh Vân',
                'an_que|Tiên trưởng mua đủ mười năm, tức là định đi lâu hơn mười năm.',
                'me|Mua dư cho chắc.',
                'thuong_hoi|Trả trước mười năm? Vị khách quý này của ta giàu mà chẳng thấy mặt bao giờ. Trong sổ ta ghi tên khách là "Ngọc giản".',
                'thuong_hoi|Con hạc tới lấy hàng còn mặc cả. Nó chẳng nói gì, chỉ đứng nhìn. Ta đành bớt một thành.')
        ]
    },
    mc8_2: {
        title: 'Thăm Mộ Chưởng Môn',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'narr|Ngươi rót trà ra hai chén, một chén đổ xuống gốc tùng. Trà nóng. Lần này không để nguội.',
                'to_dao|Sư phụ thích trà đặc. Người bảo trà nhạt thì thà uống nước mưa.',
                'me|Đêm ấy người pha hai chén. Đệ uống cả hai.',
                'to_dao|Đệ có sợ không?',
                'me|Sợ chứ. Trên đó chắc không có chỗ nào yên.',
                'to_dao|Thế thì tìm một chỗ mà ngồi, rồi bắt cả trời phải đi nhẹ chân.',
                'to_dao|Ta chép lại cuốn sổ rồi. Ba ngàn bốn trăm hai mươi mốt cái tên, tên nào ta cũng chừa lề thật rộng.',
                'me|Chừa làm gì?',
                'to_dao|Để ghi câu trả lời. Đệ gửi về chữ nào, ta ghi chữ ấy.',
                'narr|Có tiếng gì thổi qua ngọn tùng. Cả hai cùng nín thở nghe, cho chắc đó là gió.')
        ]
    },
    m10: {
        title: 'Khóa Cửa Động',
        steps: [
            DL.talk('to_dao', 'thanh_van',
                'to_dao|Hộp cơm cuối. Ta nấu hơi mặn.',
                'me|Mặn thì uống nhiều nước.',
                'to_dao|Câu ấy là của ta mà.',
                'narr|Dưới đáy hộp có một tờ giấy gấp tư: "Lên đó nhớ viết thư. Viết thật. Đừng để ta phải vẽ dấu hỏi."',
                'an_dong|Sư huynh, ta chạy theo tới chân đài nhé? Tới chân đài thôi!',
                'an_que|Dép mới đây, đôi kia mòn rồi. Còn đây là túi hạt giống, lỡ trên đó có đất.',
                'me|Ta đi một lát thôi mà.',
                'an_que|Đi một lát cũng phải có dép.',
                'narr|Ngươi khóa cửa động, treo chìa lên cổ Hạc Câm. Trên vách, dưới dòng chữ của hai đời trước, ngươi khắc thêm: "Ngày thứ mấy không nhớ. Đi một lát rồi về."',
                'narr|Hạc Câm lắc cổ thử. Chuông kêu, chìa khóa kêu theo.'),
            { ...DL.go('phi_thang',
                'narr|Ngươi đi bộ tới Phi Thăng Đài, rất chậm. Từ hôm lên núi tới giờ, đây là lần ngươi đi xa nhất.',
                'dai_su|À, vị tiên hữu ngọc giản. Ta cứ tưởng ngươi cũng là một con hạc.',
                'me|Đại sư đã thấy ai từ trên đó xuống chưa?',
                'dai_su|Ba trăm năm, chưa một ai. Lão chưởng môn nhà ngươi năm nào cũng lên hỏi ta đúng câu ấy.',
                'narr|Cột sáng xuyên qua mây. Người Phàm Giới kể lại: đêm ấy cả ngọn núi sau Thanh Vân thắp đèn, và một con hạc câm kêu mãi tới sáng.'), self: true }
        ]
    }
});
