/* ===========================================================
   ĐẠO LỘ — lời kể dùng chung: thư từ, việc tới cửa, tin đồn, giảng đạo, giọng người quen theo từng đường.
   Nạp sau cùng: file này khởi động đạo lộ.
=========================================================== */
const WAY_FIRST_WORDS = {
    sat: 'Ngươi có linh căn. Trên núi có người dạy đạo, mà nhìn mắt ngươi thì chắc không định lên đó. Vậy nhìn cho kỹ kẻ vừa ngã đi. Có người trả tiền cho chuyện này đấy.',
    tan: 'Ngươi có linh căn. Người ta thường lên núi bái sư. Còn ngươi thì cứ nhìn mãi ra đường cái.',
    khai: 'Ngươi có linh căn. Lên núi xin học thì tùy họ nhận hay không. Mà ta thấy ngươi giống người đi dạy hơn người đi xin.'
};

/* ---------- Tông môn ---------- */
const WAY_LECTURES = [
    DL_SAY(['narr|Trưởng lão giảng: "Khí đi như nước, gặp đá thì vòng." Cả giảng đường gật gù. Một người hỏi: "Gặp đập thì sao ạ?"']),
    DL_SAY(['narr|Hôm nay giảng về hơi thở. Buồn ngủ tới mức cả lớp thở đều răm rắp. Trưởng lão bảo thế là đạt.']),
    DL_SAY(['narr|Giảng đường chật, ngươi đứng ngoài cửa sổ nghe. Câu hay nhất trong buổi lại do một đứa ngoại môn hỏi dại.']),
    DL_SAY(['narr|Trưởng lão vẽ một vòng tròn, hỏi đâu là chỗ bắt đầu. Ngươi bảo chỗ người đặt bút. Ông cho ngươi về sớm.'])
];

/* ---------- Ẩn tu ---------- */
const WAY_TEACH_LINES = [
    DL_SAY(['an_dong|Sư huynh ơi, sao thở ra lại khó hơn hít vào?', 'me|Vì hít vào là lấy, thở ra là trả.', 'an_que|Câu này áp dụng cho cả tiền gạo nữa đấy, Tiểu Đông.']),
    DL_SAY(['narr|Ngươi giảng về chữ "Tĩnh". Hạc Câm đứng yên một canh giờ. Mạnh Tiểu Đông yên được nửa khắc.']),
    DL_SAY(['an_que|Tiên trưởng nói khí tụ ở đan điền, mà tôi thấy nó tụ ở đầu gối.', 'me|...Bà nói đúng. Của bà thì nó tụ ở đó.', 'narr|Đêm ấy ngươi thử dẫn khí qua đầu gối, và thông được chỗ vướng ba tháng nay.'])
];
/* Kẻ chưa gặp mà đã nghe tên: [nhiệm vụ xong thì nghe, boss] */
const WAY_HEARD = [['mc1_0', 'hac_trai_chu'], ['mc3_2', 'phan_do'], ['m11', 'doc_cong'], ['m13', 'cu_linh'], ['m15', 'nam_mon']];

const WAY_LETTERS = {
    m06: { from: 'Tô Thanh Dao', title: 'Từ dưới núi, cách có ba trăm bậc', text: ['Ta biết là đi bộ lên còn nhanh hơn viết thư, nhưng đệ dặn đừng ai làm ồn.', 'Hôm nay bọn nhỏ lấy than vẽ đệ lên tường: một người cao ba trượng, mắt phun lửa, chân đi dép cỏ. Ta không cho lau.', 'Cơm để ngoài cửa.'] },
    m07: { from: 'Hàn Băng Tiên Tử', title: 'Hỏi thăm con rồng', text: ['Ngươi giết con rồng của ta, ta không tiếc. Ta chỉ tiếc nó là kẻ duy nhất trong cốc còn ấm.', 'Nếu có ngày nào ngươi đứng dậy đi xa, xin đi ngang chỗ ta một lần.'] },
    m08: { from: 'Thương Hội Vân Long', title: 'Kính gửi quý khách Ngọc Giản', text: ['Ngoài này đồn Ma Quân đã chết ở một ngọn núi có vườn sâm. Giá sâm tăng gấp chín.', 'Quý khách có cần chúng tôi nói với thiên hạ là vườn sâm đó ở chỗ khác không?'] },
    m11: { from: 'Bạch Lão Đầu', title: 'Nhờ người biết chữ viết hộ', text: ['Con ơi, từ hôm con đánh chết đốc công, bọn chúng không dám đếm người ban đêm nữa.', 'Lão nghe nói con tìm được chỗ ngồi yên. Tốt. Ở dưới này ngồi yên một khắc là bị roi.'] },
    m12: { from: 'Vân Nguyệt', title: 'Gửi kẻ ngồi sau vách', text: ['Tờ giấy sửa kế hoạch tháng trước cứu mười bốn người. Ta không hỏi ngươi là ai.', 'Nhưng nếu ngươi là người ta đang nghĩ tới, thì ghế trong Minh vẫn để trống một cái. Không ngồi cũng được, miễn đừng dọn đi.'] },
    m13: { from: 'Vân Nguyệt', title: 'Trời nứt', text: ['Đường kiếm ấy rơi từ một cõi cao hơn cõi này xuống, chỉ là một sợi lạc. Nó trúng vườn sâm nhà ngươi, và ngươi bảo Thánh Nhân dọn đi.', 'Bên này vách, đêm nay không ai ngủ được. Ta gõ ba tiếng mà ngươi không thưa, chắc ngủ rồi. Sao ngươi ngủ được nhỉ?'] },
    m14: { from: 'Dao Trì Thánh Mẫu', title: 'Về một bản khế ước', text: ['Hạo Thiên ký với kẻ không ở Tiên Giới. Ta đã đọc tên bên kia ba lần, mỗi lần đọc xong là quên.', 'Ngươi giỏi nhớ. Lần sau ta mang tới, ngươi đọc hộ ta.'] },
    m15: { from: 'Bạch Lão Đầu', title: 'Mỏ tắt đèn rồi', text: ['Ba ngàn năm, lần đầu lão thấy bóng tối mà không sợ.', 'Lão ra ngoài đứng một lúc. Trời rộng quá, lão chóng mặt, phải ngồi xuống. Lão ngồi kiểu của con đấy.'] },
    m16: { from: 'Mạnh Tiểu Đông', title: 'Viết ở trại Nam Thiên, đêm sau trận', text: ['Sư huynh về rồi mà ta ở lại đây đếm người. Ba ngàn người đi, hai ngàn chín trăm tám mươi mốt người về. Ta thuộc tên mười chín người kia rồi.', 'Người ta hỏi ta thuộc cánh quân nào. Ta bảo cánh quân trông núi.', 'Ta có để phần cơm cho Trầm Ngư. Nguội rồi.'] },
    m17: { from: 'Vân Nguyệt', title: 'Ngai trống', text: ['Hắn chết rồi. Bọn ta đứng quanh cái ngai cả buổi, không ai chịu ngồi.', 'Ngươi về trước nên không biết: sáng ra vẫn có người tới lạy cái ngai trống. Ta bảo họ lạy nhầm rồi, con hạc còn chê cơ mà.'] },
    m19: { from: 'Đồng tử Bát Cảnh Cung', title: 'Mách lẻo', text: ['Từ hôm ngồi ở nhà ngươi về, sáng nào lão gia nhà ta cũng đứng dậy, ra cửa ngó xuống mây rất lâu, rồi hỏi ta dưới đó có gì. Ta có biết đâu!', 'Tám vạn năm người chưa ra khỏi cửa. Ngươi dạy người trò gì thế? Lò nguội hai hôm rồi. Ta còn một chuyện nữa, để gặp ta mới nói.'] },
    m20: { from: 'Quảng Thành Tử', title: 'Thỉnh giáo cách ngồi', text: ['Sư phụ ta dạo này chép thiên mệnh cứ chừa ra một dòng trắng giữa hai mục. Ta hỏi, người bảo run tay. Cả đời tay người chưa run bao giờ.', 'Người vừa ở chỗ ngươi về. Ngươi không muốn nói thì thôi. Nhưng cho ta hỏi riêng một câu: ngồi lâu thế, chân có tê không?'] },
    m22: { from: 'Thông Thiên', title: 'Uống rượu không?', text: ['Đánh nhau ngay sân nhà ngươi mà xong trận ta lại quên uống. Về tới đảo mới nhớ ra. Chán chết.', 'Ta gửi hũ rượu theo thư. Hạc của ngươi uống mất nửa dọc đường rồi, đừng trách ta.'] },
    m23: { from: 'Tô Thanh Dao', title: 'Thư này đi mất chín năm', text: ['Đệ còn ngồi không? Vườn sâm giờ rộng bằng cả ngọn núi. Bọn nhỏ không biết đệ là ai nữa, chúng gọi chỗ đó là "chỗ đừng làm ồn".', 'Ta già rồi mà vẫn nấu mặn. Uống nhiều nước vào.'] },
    m24: { from: 'Vô Danh Lữ Khách', title: 'Để dưới đáy bát', text: ['Ta thấy nhiều người mạnh hơn ngươi. Họ đi qua quán ta rồi không quay lại.', 'Ngươi thì ngồi ở bàn trong góc, cách ta mười bước. Ta viết thư vì nói ra thì ngượng: từ hồi có ngươi, quán đỡ vắng.'] },
    m27: { from: 'Hoang Công', title: 'Xin mảnh trời cũ', text: ['Ta tưởng ngươi nói đùa, ai ngờ khai đúng bằng năm cái chiếu thật. Ta cả đời khai hoang, chưa thấy ai tiết kiệm thế.', 'Khi nào thay chiếu thì cho ta xin cái cũ.'] },
    mc27_2: { from: 'Thám tử của Thiên Đạo', title: 'Không ký tên', text: ['Trong sổ ta vẫn ghi chỗ ngươi là "Vực". Nhưng sắp có đợt kiểm sổ.', 'Nếu phải ra khỏi cửa thì ra trước rằm. Hôm ấy ta trực, ta sẽ nhìn sang hướng khác.'] },
    m29: { from: 'Quế Nương', title: 'Sâm chín rồi', text: ['Tiên trưởng đánh nhau với Đạo Tổ, tôi ở nhà nhổ cỏ. Mỗi người một việc.', 'Lúc trời rung tôi có hơi lo. Rồi tôi nghĩ, tiên trưởng mà thua thì ai ăn chỗ sâm này. Thế là hết lo.'] }
};

/* Việc tới cửa: từ cảnh giới from tới to; need là một trong các cờ, textIf đổi lời theo chuyện cũ */
const WAY_KARMA = [
    {
        id: 'tieu_phu', from: 1, to: 6, title: 'Bác tiều phu lạc đường',
        text: 'Một bác tiều phu ngồi thụp trước cửa đá, chân sưng tím. Sau lưng bác, trong sương, có hai đốm mắt xanh đang đợi.',
        options: [
            { text: 'Ra tay đuổi con yêu lang', flag: 'nq_phu_save', fight: { name: 'Yêu Lang Đói', kind: 'beast' }, say: DL_SAY(['me|Bác ngồi yên đấy.']) },
            { text: 'Giúp ngầm: thả Hạc Câm dẫn bác xuống núi', flag: 'nq_phu_hint', worth: 1, say: DL_SAY(['narr|Bác tiều phu đi theo con hạc trắng, về tới làng thì kể rằng gặp thần núi.']) },
            { text: 'Làm ngơ', flag: 'nq_phu_none', worth: 1.4, say: DL_SAY(['narr|Ngươi nhắm mắt. Rất lâu sau mới nghe tiếng bước chân tập tễnh xa dần. Không biết là chân ai.']) }
        ]
    },
    {
        id: 'tieu_phu_2', from: 4, to: 8, title: 'Con trai bác tiều phu', need: ['nq_phu_save', 'nq_phu_hint', 'nq_phu_none'],
        text: 'Một thanh niên lạy trước cửa động, đặt xuống bó củi khô. "Cha con dặn mỗi năm phải mang lên một bó."',
        textIf: [{ flag: 'nq_phu_none', text: 'Một thanh niên đứng trước cửa động, tay cầm cây rìu cũ. "Đêm đó cha con ngồi ngay đây. Con chỉ muốn hỏi: trong này có người không?"' }],
        options: [
            { text: 'Mở cửa, mời vào sưởi', flag: 'nq_son_in', worth: 1, say: DL_SAY(['narr|Hắn nhìn quanh động, nhìn tảng đá hình người, rồi nói rất khẽ: "Ở đây ấm nhỉ."']) },
            { text: 'Để một túi bạc ngoài cửa', flag: 'nq_son_gold', gold: -4, worth: 1.6, say: DL_SAY(['narr|Sáng hôm sau túi bạc vẫn còn đó. Bên cạnh có thêm một bó củi.']) },
            { text: 'Không trả lời', flag: 'nq_son_none', worth: 1.2, say: DL_SAY(['narr|Hắn gật đầu như thể đã nghe rõ, rồi đi.']) }
        ]
    },
    {
        id: 'nu_kiem', from: 3, to: 8, title: 'Nữ kiếm khách bị truy sát',
        text: 'Máu nhỏ thành vệt tới tận cửa đá. Một cô gái chống kiếm: "Cho ta trốn một đêm. Bọn chúng sẽ tới hỏi, tiền bối cứ nói không thấy."',
        options: [
            { text: 'Cho vào, tự mình ra tiếp truy binh', flag: 'nq_kiem_save', fight: { name: 'Truy Binh Hắc Y', path: 'ma' }, say: DL_SAY(['me|Ta không thấy ai cả. Các ngươi cũng nên không thấy ta.']) },
            { text: 'Chỉ cho cô lối mòn sau núi', flag: 'nq_kiem_path', worth: 1, say: DL_SAY(['narr|Mạnh Tiểu Đông dẫn cô đi, dúi vào tay cô phần cơm của mình, không hỏi tên. Lối ấy chỉ kẻ hay trốn việc mới biết.']) },
            { text: 'Đóng cửa. Nhân quả này lớn quá', flag: 'nq_kiem_none', worth: 1.5, say: DL_SAY(['narr|Sáng ra trước cửa có một thanh kiếm gãy. Cô ấy để lại, hay làm rơi, ngươi không biết.']) }
        ]
    },
    {
        id: 'nu_kiem_2', from: 9, to: 16, title: 'Khách áo trắng quay lại', need: ['nq_kiem_save', 'nq_kiem_path'],
        text: 'Nữ tiên áo trắng đứng ngoài cửa, đeo thanh kiếm ngươi từng thấy một lần. "Năm đó tiền bối không hỏi tên ta. Hôm nay ta tới để nói."',
        options: [
            { text: 'Mời trà, nghe tên', flag: 'nq_kiem_name', worth: 1.4, say: DL_SAY(['narr|Cô tên Bạch Nhược Vi, giờ coi giữ một cửa ải của Tán Tiên Minh. Từ hôm ấy, truy binh Thiên Đình không bao giờ đi ngang núi này nữa.']) },
            { text: 'Bảo cô cứ giữ lấy cái tên', flag: 'nq_kiem_noname', worth: 1.6, say: DL_SAY(['narr|Cô cười, cúi chào thật thấp. Ngoài cửa đá từ đó có thêm một vết kiếm rất mảnh, kẻ xấu thấy là tự vòng đường khác.']) }
        ]
    },
    {
        id: 'dau_gia', from: 6, to: 12, title: 'Người chào hàng của nhà đấu giá',
        text: 'Một gã béo thở hồng hộc: "Tiền bối, đêm nay có Hồng Mông tàn phiến! Kẻ tranh nhau đông lắm. Chỉ cần tiền bối tới ngồi một lát, hàng tự rớt giá."',
        options: [
            { text: 'Đi thì phiền lắm. Không', flag: 'nq_gia_no', worth: 1.6, say: DL_SAY(['narr|Hôm sau Mạnh Tiểu Đông kể nhà đấu giá nổ, chết ba người, chưa ai rõ vì sao. Ngươi uống thêm một chén trà.']) },
            { text: 'Gửi cái dép cỏ của mình tới ngồi thay', flag: 'nq_gia_shoe', gold: 8, worth: 0.8, say: DL_SAY(['narr|Chiếc dép được đặt trên ghế thượng khách. Không ai dám ra giá. Gã béo gửi về nửa tiền lời, và trả lại chiếc dép đã được đánh bóng.']) }
        ]
    },
    {
        id: 'de_tu_tron', from: 10, to: 15, title: 'Thiên binh gửi con',
        text: 'Một thiên binh già dắt theo đứa bé: "Ngày mai tôi ra trận phía bên kia. Bên nào thắng thì nó cũng mồ côi. Người ta bảo chỗ này không thuộc bên nào."',
        options: [
            { text: 'Nhận đứa bé', flag: 'nq_be_keep', gold: -2, worth: 1, say: DL_SAY(['an_que|Bé này ăn khỏe. Tốt.', 'narr|Nó không khóc. Nó hỏi hạc có tên không, rồi tự đặt cho mình việc cho hạc ăn.']) },
            { text: 'Nhận cả hai', flag: 'nq_be_both', worth: 1.4, say: DL_SAY(['me|Bác biết sửa mái không?', 'narr|Ông lính già bật khóc, rồi đi tìm thang.']) },
            { text: 'Từ chối', flag: 'nq_be_none', worth: 1.6, say: DL_SAY(['narr|Ông cúi chào, dắt con đi. Hạc Câm nhìn ngươi tới tối, bỏ cả cơm.']) }
        ]
    },
    {
        id: 'de_tu_tron_2', from: 18, to: 26, title: 'Người giữ cửa mới', need: ['nq_be_keep', 'nq_be_both'],
        text: 'Đứa bé năm nào giờ cao hơn ngươi một cái đầu. "Thầy, con muốn đứng ngoài cửa. Để thầy khỏi phải mở mắt."',
        options: [
            { text: 'Cho nó đứng ngoài cửa', flag: 'nq_gate_yes', worth: 1.6, say: DL_SAY(['narr|Từ đó khách tới cửa được hỏi ba câu. Chín phần mười trả lời xong câu thứ hai thì tự về.']) },
            { text: 'Bảo nó đi xem thiên hạ đã', flag: 'nq_gate_go', worth: 1.2, say: DL_SAY(['narr|Nó đi. Mỗi năm có một viên đá từ một nơi xa lạ gửi về, xếp dần thành bậc thềm mới.']) }
        ]
    },
    {
        id: 'ke_thu', from: 13, to: 20, title: 'Kẻ tới đòi luận đạo',
        text: '"Người ta nói ngươi là đệ nhất dưới Thánh Nhân. Ta không tin." Kẻ lạ cắm kiếm xuống trước cửa, ngồi xuống đợi. Đã ngồi ba năm.',
        options: [
            { text: 'Ra đánh một trận cho hắn về', flag: 'nq_dau_fight', fight: { name: 'Kiếm Cuồng Vô Danh', path: 'kiem' }, say: DL_SAY(['me|Đánh nhanh nhé, ta đang dở giấc.']) },
            { text: 'Ngồi thi với hắn', flag: 'nq_dau_sit', worth: 1.6, say: DL_SAY(['narr|Bảy năm nữa trôi qua. Hắn đứng dậy trước, mặt tái đi: "Ta thua." Rồi xin ở lại quét sân.']) }
        ]
    },
    {
        id: 'thien_ma', from: 21, to: 28, title: 'Thứ gõ cửa sổ',
        text: 'Có thứ gì nhỏ bằng nắm tay, đen như mực, bám ở khung cửa sổ, run cầm cập. Không giống loài nào ngươi từng thấy. Nó nói bằng thứ tiếng chắp vá: "Đói. Không ăn người. Cho chỗ. Ấm."',
        options: [
            { text: 'Cho nó vào ngủ cạnh lò', flag: 'nq_ma_in', worth: 1.4, say: DL_SAY(['an_dong|Sư huynh cho cả nó vào?!', 'narr|Nó ăn hết tâm ma vụn trong động rồi cuộn tròn ngủ. Từ đó ngươi ngồi êm hơn hẳn.']) },
            { text: 'Diệt nó', flag: 'nq_ma_kill', worth: 1, say: DL_SAY(['narr|Nó tan ngay, không kêu. Trên khung cửa còn một vệt nhỏ, lau mãi không sạch.']) },
            { text: 'Mở cửa sổ khác cho nó bay đi', flag: 'nq_ma_out', worth: 1.2, say: DL_SAY(['narr|Nó quay đầu nhìn ba lần. Về sau, mỗi khi có bầy đen kịt kéo tới, bao giờ cũng có một đàn nhỏ bay vòng qua vườn sâm.']) }
        ]
    },
    {
        id: 'chinh_minh', from: 27, to: 31, title: 'Người gõ cửa mang mặt ngươi',
        text: 'Kẻ đứng ngoài giống hệt ngươi, chỉ khác là gót giày đã mòn. "Ta là ngươi, nếu năm đó ngươi không xin trông núi. Ta chỉ muốn ngồi nhờ một lát."',
        options: [
            { text: 'Nhường chỗ ngồi', flag: 'nq_me_seat', worth: 1.6, say: DL_SAY(['narr|Hắn ngồi xuống, thở ra một hơi dài. Lúc ngươi quay lại thì chỗ ngồi trống, còn ấm.']) },
            { text: 'Đổi giày, đi dạo một vòng', flag: 'nq_me_walk', worth: 1.2, say: DL_SAY(['narr|Ngươi đi một vòng quanh núi bằng đôi giày mòn. Hóa ra phía sau núi có một con suối, trước giờ chưa ai nói với ngươi.']) }
        ]
    }
];

/* ---------- Sát đạo ---------- */
const WAY_HUNTERS = ['Chính Đạo Truy Sát Sứ', 'Người Đòi Nợ Máu', 'Kiếm Khách Thay Trời', 'Trừ Ma Vệ'];

/* ---------- Tán tu ---------- */
const WAY_ROAD_LINES = ['Nước ở đây ngọt hơn chỗ trước một chút.', 'Có bà cụ chỉ đường sai, nhờ vậy ngươi thấy được một ngôi miếu cũ.', 'Người ở đây chào nhau bằng cách hỏi đã ăn chưa.', 'Dấu bánh xe cũ dẫn ngươi tới một chỗ nghỉ chân có sẵn củi khô.', 'Ngươi ngủ một đêm dưới gốc cây, dậy thấy sương đọng thành hình chữ.', 'Bọn trẻ con ở đây có một bài đồng dao, câu cuối nghe giống khẩu quyết.'];
const WAY_RUMORS = [
    { text: 'Có người thấy ánh sáng tím dưới giếng cạn ở {loc}.', good: 'Dưới giếng có một bộ xương ngồi ngay ngắn, trong lòng ôm túi linh thạch và một mẩu giấy: "Ai xuống được tới đây thì xứng."', trap: 'Dưới giếng chỉ có một ngọn đèn tím và một kẻ đang cười.' },
    { text: 'Đêm rằm, đá ở {loc} biết hát.', good: 'Đá hát thật. Gió lùa qua một khe hẹp, sau khe là động phủ bỏ không của ai đó rất sạch sẽ.', trap: 'Đá không hát. Kẻ nấp sau đá thì có, để dụ người tới gần.' },
    { text: 'Một lái buôn chôn của ở {loc} rồi quên mất chỗ.', good: 'Ngươi đào đúng chỗ đất mềm. Trong hũ có linh thạch, và một tờ giấy ghi địa chỉ nhà lái buôn. Ngươi gửi về cho nhà ấy một nửa.', trap: 'Đất mềm vì vừa có người đào hố. Hố ấy đào cho ngươi.' },
    { text: 'Ở {loc} có cây ra quả giữa mùa đông.', good: 'Dưới gốc cây, linh khí ấm như hơi thở. Ngươi ngồi xuống một lát mà hiểu ra một câu nghe từ nhiều năm trước.', trap: 'Quả bằng sáp. Người treo quả vẫn đang ở trên cây.' }
];

/* ---------- Khai tông ---------- */
const WAY_RAIDERS = ['Hắc Phong Tàn Đảng', 'Phái Láng Giềng Ghen Tị', 'Kẻ Đòi Thu Thuế Đất', 'Bầy Cướp Trường Sinh Đan'];
const WAY_PREACH = [
    DL_SAY(['khai_nguu|Sư phụ, "vô vi" là không làm gì ạ?', 'me|Là làm xong rồi thì thôi nghĩ về nó.', 'khai_nguu|Giống rửa bát!']),
    DL_SAY(['narr|Bài hôm nay là "Khí". Cả lớp nín thở để cảm nhận khí, có ba đứa ngất. Từ mai bài này học ngoài sân.']),
    DL_SAY(['khai_co|Thầy ơi, thầy nói câu này hôm qua khác hôm nay.', 'narr|Ngươi dừng lại nghĩ. Con bé đúng. Hôm nay ngươi hiểu khác hôm qua.']),
    DL_SAY(['khai_tan|Buổi giảng này hết hai cây nến, nửa cân lạc. Ghi vào mục "đáng".'])
];

/* ---------- Giọng người quen theo từng đường ---------- */
const WAY_VOICES = {
    an: {
        to_dao: { up: ['{me} rồi mà vẫn quên ăn. Hộp cơm hôm qua còn nguyên kìa.'], even: ['Ta tập kiếm mười năm, đệ ngồi mười năm, giờ ngang nhau. Ta không tức. Ta chỉ hơi muốn đổ canh vào đầu đệ.'], down: ['{me}. Người ta hỏi ta đệ mạnh cỡ nào. Ta bảo: mạnh tới mức phải nhắc đi ăn cơm.'], area: 'Trên núi sau yên thật. Ta mang cơm lên, có hôm ngồi lại một lúc, quên cả việc dưới kia.' },
        lang_phong: { up: ['Trông núi? Trông cho kỹ. Đá mà mất một viên là ta hỏi tội.'], even: ['Ngươi ngồi yên mà đuổi kịp ta. Điều đó làm ta mất ngủ.'], down: ['Ngươi giấu sức. Cả tông này chỉ có mình ta thấy, và không ai tin ta.'], area: 'Núi sau không có gì cả. Vậy mà ngươi ở đó làm gì mãi?' },
        chuong_mon: { up: ['Con cứ ngồi. Tông môn nào cũng cần có một chỗ yên.'], even: ['Ngang ta rồi à. Vậy ta già thật rồi, còn con thì ngồi giỏi thật.'], down: ['Có con trên núi, đêm nào ta cũng ngủ được một giấc.'], area: 'Người trông núi đời nào cũng hỏi ta một câu: ngoài kia có chuyện gì không? Riêng con thì không hỏi.' }
    },
    sat: {
        to_dao: { up: ['Đừng tưởng ta quên lệnh truy nã. Ta chỉ đang nghỉ chân thôi.'], even: ['Ngang nhau rồi. Lần này nếu ta rút kiếm, ta không biết ai sẽ ngã.'], down: ['{me}. Ta hết đuổi nổi ngươi rồi. May là ngươi cũng đã hết chạy.'], area: 'Chỗ này ta từng lần theo dấu ngươi suốt ba ngày. Ngươi có biết không? ...Biết mà vẫn đi chậm lại à?' },
        lang_phong: { up: ['Không ai cấm ngươi điều gì cả. Cảm giác đó thế nào?'], even: ['Ta với ngươi giống nhau. Chỉ là ta mặc áo đẹp hơn.'], down: ['Ngươi mạnh lên bằng máu mà vẫn ngủ được. Dạy ta đi.'], area: 'Thanh Vân này chỗ nào cũng có luật. Ngươi thở trong đây có thấy chật không?' },
        chuong_mon: { up: ['Tay ngươi dính máu, mắt ngươi thì chưa. Giữ lấy đôi mắt ấy.'], even: ['Ta không mời ngươi vào cửa, cũng không đuổi ngươi ra. Ngồi bậc thềm nói chuyện nhé.'], down: ['Thiên hạ sợ ngươi. Ta thì chỉ thấy thương.'], area: 'Ngọn núi này đón khách, không hỏi khách từ đâu tới. Chỉ mong khách để đao ngoài cổng.' }
    },
    tan: {
        to_dao: { up: ['Khách quen đấy à? Tháng này có thuốc giải độc không, giá cũ nhé.'], even: ['Đi bán dạo mà tu ngang ta. Thôi, lần sau bớt cho ta một phần.'], down: ['{me} mà vẫn đẩy xe lừa. Ngươi đúng là người kỳ lạ nhất ta từng mua hàng.'], area: 'Ngươi đi nhiều, kể ta nghe xem chỗ nào có biển. Ta chưa thấy biển bao giờ.' },
        lang_phong: { up: ['Người bán hàng đi cửa sau.'], even: ['Ngươi học kiếm ở chợ? Đừng nói câu đó ở nơi đông người, ta xấu hổ thay kiếm.'], down: ['Đi khắp nơi mà mạnh thế... Vậy ta ngồi trong cái lồng này để làm gì?'], area: 'Ngoài kia rộng lắm phải không? ...Thôi, đừng kể.' },
        chuong_mon: { up: ['Tiểu hữu tới rồi à? Ngồi đi, trà mới. Lần trước kể tới đoạn con lừa rồi.'], even: ['Chân tiểu hữu đi xa hơn cả sách của ta.'], down: ['Ta mà trẻ lại, ta cũng mua một con lừa.'], area: 'Nhà cửa thì ở yên một chỗ, còn chuyện thì phải có người mang tới. Cảm ơn tiểu hữu.' }
    },
    khai: {
        to_dao: { up: ['Láng giềng! Bên nhà ngươi hôm nay lại có đứa trèo tường sang ăn trộm mận.'], even: ['Hai nhà ngang nhau rồi. Hôm nào mở đại hội tỷ thí, đứa nào thua thì rửa bát cho cả hai.'], down: ['{me}. Chưởng môn nhà bên mạnh thế này, ta ngủ ngon hẳn.'], area: 'Địa giới hai nhà ở con suối kia. Trẻ con hai bên thì chẳng đứa nào biết con suối đó là địa giới.' },
        lang_phong: { up: ['Trường học cho phế linh căn. Ý hay đấy, có chỗ mà vứt.'], even: ['Ngươi dạy bọn chúng, chúng tiến bộ. Ta không hiểu. Phế thì phải là phế chứ.'], down: ['Nếu hồi nhỏ ta gặp ngươi trước... Thôi, câu đó vô nghĩa.'], area: 'Cổng này trả về bao nhiêu đứa mỗi năm, ngươi biết không? Ta thì có đếm.' },
        chuong_mon: { up: ['Láng giềng trẻ, biển nhà ngươi vẫn lệch. Ta nhìn từ đây còn thấy.'], even: ['Ngang nhau rồi thì gọi nhau là đạo hữu. Đạo hữu nhớ đếm đầu người buổi tối nhé.'], down: ['Có một nhà như nhà ngươi ở bên cạnh, ta yên tâm mà già.'], area: 'Ta dựng tông môn này trên một ngọn núi đẹp. Ngươi thì dựng trên một cái giếng. Hình như ngươi đúng hơn.' }
    }
};

Object.assign(NPC_VOICES, {
    an_dong: { up: ['Sư huynh ơi, hôm nay ta chạy xuống bếp chỉ mất nửa nén hương!'], even: ['Ta mà ngồi yên được như sư huynh thì chắc trời sập.'], down: ['{me}! Người ta hỏi sư huynh ta mạnh cỡ nào, ta bảo... ta chạy trước rồi nói sau.'], area: 'Chỗ này ta chạy qua ba lần rồi. Có lối tắt sau bụi cây kia, đừng nói ai biết.' },
    an_que: { up: ['Tiên trưởng ngồi thì ngồi, nhớ xê ra cho tôi tưới luống bên trái.'], even: ['Tôi không biết tu tới đâu. Tôi chỉ biết sâm năm nay to hơn năm ngoái.'], down: ['{me}, nghe oai ghê. Tiên trưởng ăn cháo không?'], area: 'Đất chỗ nào cũng trồng được, miễn là có người chịu ở lại mà đợi.' },
    an_hac: { up: ['(Hạc Câm nghiêng đầu nhìn hộp cơm.)'], even: ['(Hạc Câm đứng một chân, rồi đổi chân kia.)'], down: ['(Hạc Câm há mỏ. Không có tiếng nào, mà ngươi vẫn hiểu.)'], area: '(Hạc Câm bay một vòng rồi đáp xuống, như bảo: xem xong rồi, không có gì.)' },
    an_co: { up: ['Ngồi thẳng lưng. Ta gù từ năm thứ hai trăm.'], even: ['Ngang ta rồi. Đừng ngồi thêm nữa mà thành ta.'], down: ['Ngươi đi xa hơn ta. Từ một chỗ ngồi giống nhau.'], area: 'Bốn trăm năm ta chỉ nhìn đúng một vách đá. Nó có hai trăm mười ba vết nứt.' },
    sat_doan: { up: ['Còn non. Rút đao mà vai vẫn nhấc lên.'], even: ['Ngang ta rồi. Vậy từ nay ta ngủ quay mặt vào tường.'], down: ['{me}. May mà ta đứng phía sau cái bảng, không đứng trên nó.'], area: 'Nơi này ai cũng từng làm gì đó. Đừng hỏi, họ cũng sẽ không hỏi ngươi.' },
    sat_yen: { up: ['Đừng có chết. Ngươi còn nợ ta.'], even: ['Ngang nhau rồi. Ta chưa ra tay, đừng tưởng là ta quên.'], down: ['Ngươi lại mạnh lên. Thế thì bao giờ ta mới đuổi kịp?'], area: 'Cha ta dạy: vào rừng thì buộc vải lên cây, thấp thôi, để đứa bé nhất cũng thấy.' },
    tan_kim: { up: ['Đẩy xe đi, nói chuyện sau!'], even: ['Ngươi tu ngang ta rồi. Mà ta có tu đâu nhỉ?'], down: ['{me}! Ta quen người này đấy! Ai mua gì không, giá người quen của {me}!'], area: 'Chợ này nước uống đắt, chuyện thì rẻ. Mua chuyện đi.' },
    tan_ban: { up: ['(A Bản vẽ hình ngươi, chân đi đôi giày thủng.)'], even: ['(A Bản vẽ hai người cao bằng nhau, rồi tự vẽ thêm cho mình cái mũ.)'], down: ['(A Bản vẽ ngươi to bằng ngọn núi, trên vai có một con lừa.)'], area: '(A Bản dí ngón tay than lên bản đồ, đúng chỗ các ngươi đang đứng.)' },
    khai_nguu: { up: ['Sư phụ! Con gánh xong nước rồi, giờ học gì ạ?'], even: ['Con ngang sư phụ? Không thể nào, chắc con đếm nhầm.'], down: ['Sư phụ là {me}! Con kể với cả trấn rồi. Hai lần.'], area: 'Nhà mình tường còn hơi nứt, để mai con trát. Hôm qua con cũng nói là mai.' },
    khai_tan: { up: ['Chưởng môn, chỗ này cần chữ ký. Và chỗ này. Và ba mươi lạng.'], even: ['Tu vi ngang nhau, mà nợ của tông môn thì vẫn hơn cả hai ta.'], down: ['{me}. Danh tiếng này quy ra gạo được khoảng bốn trăm bao.'], area: 'Mái dột ba chỗ, giếng sâu mười hai trượng, trẻ con bốn mươi sáu đứa. Đủ cả.' },
    khai_co: { up: ['Một, hai, ba... sư phụ là số không trăm lẻ một ạ.'], even: ['Con ngang sư phụ rồi! Con đi rửa bát trước đã, rồi con mừng.'], down: ['Sư phụ đi xa quá, con đếm to thì sư phụ có nghe không?'], area: 'Con mới đếm chỗ này: bảy cái cây, hai cái ghế, không có cái lồng nào. Chỗ tốt!' },
    mon_nghiem: { up: ['Tiểu sư đệ, chào sư huynh theo đúng môn quy. ...Ba trăm năm rồi ta mới được nói câu đó.'], even: ['Ngang nhau rồi. Môn quy ghi: vẫn phải gọi ta là sư huynh.'], down: ['{me}. Thanh Vân mà biết, chắc gác chuông gõ ba ngày.'], area: 'Chỗ này không giống Thanh Vân chút nào. Mà ta cứ đi tìm xem có chỗ nào giống.' }
});

/* ---------- Lời kết theo đường: [chữ trên nút, lời] ---------- */
const WAY_ENDINGS = {
    an: {
        ngoi: ['🪑 Ngồi xuống, trông hết thảy', ['Ngươi ngồi xuống. Không phải để được yên. Từ chỗ này nghe được mọi tiếng gọi, nên phải có người nghe.', 'Ngươi để đôi dép cỏ ngay cạnh ghế, mũi quay ra ngoài.']],
        pha: ['🔨 Đập chiếc ghế, để ai cũng phải tự nghe', ['Ghế vỡ. Không còn ai trông hộ ai nữa. Vạn giới lặng đi một nhịp, rồi ở khắp nơi, cửa bắt đầu mở.', 'Đỗ Bất Khuyết ghi vào trang cuối: một ô trống, có viền rất đẹp.', 'Từ đó, nghe tiếng khóc trong đêm, không ai còn nghĩ đó là gió.']],
        ve: ['⛰️ Về núi sau, cửa không khóa', ['Ngươi xỏ dép, đi bộ về. Tô Thanh Dao đứng ở lối lên núi, tóc đã bạc, tay cầm hộp cơm: "Đệ đi một lát mà lâu quá đấy."', 'Trầm Ngư đang trát lại vách động. Tiểu Đông gánh nước, tự nguyện, và vẫn kêu ca.', 'Trên vách, dưới dòng chữ của ba đời trông núi, có thêm một dòng: "Về rồi. Ồn thật."']]
    },
    sat: {
        ngoi: ['🪑 Ngồi xuống, sửa lại tấm bảng', ['Ngươi ngồi xuống, trước mặt là tờ giấy trắng. Ngươi không viết luật nào cả.', 'Ngươi viết tên. Người thứ nhất, người thứ hai. Có Tạ Vô Cừu ở dòng một trăm bốn mươi ba. Rồi ngươi viết tiếp tên những người còn sống.']],
        pha: ['🔨 Bẻ bút, đốt bảng', ['Cây bút tím gãy làm đôi. Tấm bảng đầu tiên cháy, và mọi bản chép của nó, ở mọi thế giới, cùng cháy theo.', 'Kẻ mạnh không còn chỗ nào để đi lên. Họ ngơ ngác một lúc, rồi có người hỏi hàng xóm có cần gánh nước hộ không.', 'Yến Nhi quét tro thành một đống nhỏ. "Xong thật chưa?" nó hỏi. "Xong rồi," ngươi đáp.']],
        ve: ['🎗️ Bỏ đao, về Vạn Mộc Lâm', ['Ngươi để lại thanh đao. Trong người chỉ còn đồng tiền của lão chưởng môn. Tô Thanh Dao xé tờ lệnh truy nã làm đôi: "Vào ăn cơm đi."', 'Bên bìa rừng có một cái giếng mới đào. Trên thành giếng khắc hai cái tên cùng họ Tạ.', 'Ngươi buộc một dải vải đỏ lên cành cây, thật thấp. Yến Nhi đi trước, cách ngươi không bước nào.']]
    },
    tan: {
        ngoi: ['🪑 Ngồi xuống, giữ cho không ai tẩy', ['Ngươi ngồi xuống và giấu hai tay sau lưng. Ai lên tới đây xin xóa thứ gì, ngươi đều hỏi: "Đã tới tận nơi xem chưa?"', 'Chưa ai đi xem về mà còn muốn xóa.']],
        pha: ['🔨 Xé tấm bản đồ gốc, thả các trang bay', ['Ba ngàn trang bay đi như diều. Không còn bản gốc nào để đối chiếu, nên không nơi nào còn là thừa.', 'Mặc Vô Tích đứng ở Thần Đình nhìn lên. Trên trời có một con diều hình cá, vẽ hơi vụng.', 'Từ đó mỗi thế giới tự vẽ lấy mình. Sai chính tả rất nhiều.']],
        ve: ['🫏 Dắt lừa về phía có chữ "VỀ"', ['Trưởng Lão biết đường. Đi mất ba năm, vì chỗ nào nó cũng dừng lại ăn cỏ.', 'Tô Thanh Dao đứng ở cổng Thanh Vân, tóc đã bạc: "Khách quen, tháng này tới muộn." Trên tường sau lưng nàng treo một bức vẽ biển.', 'A Bản chấm lên bản đồ một ngôi nhà bé xíu cuối cùng, rồi nói rất rõ: "Tới nơi rồi."']]
    },
    khai: {
        ngoi: ['🪑 Ngồi vào ghế học trò', ['Bên cạnh ghế thầy có kê một cái ghế thấp. Ngươi ngồi vào đó.', 'Ghế thầy để trống. Ai lên tới đây thì mời người ấy giảng, còn ngươi giơ tay hỏi.']],
        pha: ['🔨 Chẻ ghế thầy, lợp mái trường', ['Gỗ tốt, chẻ được bốn mươi hai tấm. Thừa ba tấm làm áo mưa.', 'Vạn giới không còn ai nói mà không bị cãi lại. Ồn không tả được. Đạo Tổ ngồi giữa đám đông, tay giơ cao nhất.', 'Tấm bảng "Vì sao?" được treo lên chỗ cũ của chiếc ghế.']],
        ve: ['🔔 Về Cổ Lạc Trấn, xin một chân quét sân', ['Cỏ ghi tên ngươi vào sổ: "Tạp dịch. Hay nói nhiều." Tô Thanh Dao đứng bên con suối giữa hai nhà, tóc đã bạc: "Láng giềng, biển nhà ngươi vẫn lệch."', 'Lục Viễn đứng lớp ở gian bên. Giảng ba câu lại dừng, đợi có tay giơ lên.', 'Tan học, ngươi quét sân, đếm đầu người theo thói quen. Đủ cả.']]
    }
};

/* ---------- Khởi động ---------- */
(function wayBoot() {
    ['way_mind'].forEach(id => { BOSSES[id] = { npc: { name: 'Bóng Trong Thần Thức', look: NPC_LOOK('m', 0, '#8c8c96', '#55606b') }, realm: 0, stage: 0, scriptedLoss: true }; });
    WAY_QUESTS.push(...WAY_GOD_QUESTS);
    new Set([...Object.values(WAY_STORY).flatMap(Object.keys), ...[...Object.values(WAY_GODS), ...Object.values(WAY_VEILED)].flatMap(Object.keys).map(key => key.split('.')[0])]).forEach(wayStash);
    WAY_SECT_QUESTS.forEach(id => { if (QUEST_INDEX[id]) QUEST_INDEX[id].ways = ['mon', 'an']; });
    /* Việc riêng kể tiếp một chương chính thì đợi chương ấy xong */
    const later = { dl_an_11: 'mc11_0', dl_sat_12: 'mc12_1' };
    WAY_QUESTS.forEach(q => { const main = later[q.id] || (q.id.startsWith('dl_than_') ? 'mc22_2' : null); if (main) q.afterMain = main; });
    WAY_QUESTS.forEach(q => { SIDE_QUESTS.push(q); QUEST_INDEX[q.id] = q; });
    /* Ba lối kết giữ nguyên id; chữ và lời theo đường đang đi */
    ENDINGS.forEach(e => {
        const base = { text: e.text, lines: e.lines };
        ['text', 'lines'].forEach((key, i) => Object.defineProperty(e, key, { enumerable: true, get: () => WAY_ENDINGS[wayId()]?.[e.id]?.[i] || base[key] }));
    });

    /* Người của từng đường chỉ đứng ở nơi có việc; người nhà thì ở lại sau khi đã nhận mặt */
    const guest = wayGuest;
    Object.values(WAY_STORY).forEach(part => Object.values(part).forEach(q => [...(q.steps || []), ...(q.beats || [])].forEach(s => { if (s.talk && s.loc) guest(s.talk, s.loc); })));
    WAY_QUESTS.forEach(q => { guest(q.npc === 'narr' ? residentKey(q.loc) : q.npc, q.loc); q.steps.forEach(s => { if (s.talk) guest(s.talk, s.loc); }); });
    WAY_AN_FOLK.forEach(k => { WAY_GUESTS[k] ||= new Set(); });
    applyWayStory();
    if (typeof setInterval === 'function' && typeof document !== 'undefined') setInterval(() => { try { wayTick(); } catch (err) { console.warn(err); } }, 1000);
})();
