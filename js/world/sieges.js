/* ===========================================================
   SỰ KIỆN TRÊN BẢN ĐỒ — thủ thành, chiếm cứ điểm, công thành, hộ tống, trụ vững,
   góc khuất, tà tu, giải cứu, khám phá, giải đố. Chạy ngay trong field (js/action/events.js).
   Bước nhiệm vụ: { defend: { loc, waves, label } }, { capture: { loc, points, label } }, { siege: { loc, label } },
   { escort: { loc, npc, label } }, { survive: { loc, seconds } }, { hidden: { loc, label, clue } },
   { evil: { loc, bands, label } }, { rescue: { loc, npc, label } }, { explore: { loc, n, label, lore } },
   { puzzle: { loc, mode: runes|orbs|lanterns|riddle, label, ... } }
=========================================================== */
const FIELD_EVENT_KINDS = ['defend', 'capture', 'siege', 'escort', 'survive', 'hidden', 'evil', 'rescue', 'explore', 'puzzle'];
const FIELD_EVENT_COMBAT = ['defend', 'capture', 'siege', 'escort', 'survive', 'hidden', 'evil', 'rescue'];
const FIELD_PUZZLE_MODES = ['runes', 'orbs', 'lanterns', 'riddle'];
const FIELD_EVENT_NAMES = {
    defend: 'Thủ thành', capture: 'Chiếm cứ điểm', siege: 'Công thành', escort: 'Hộ tống', survive: 'Trụ vững',
    hidden: 'Góc khuất', evil: 'Truy diệt tà tu', rescue: 'Giải cứu', explore: 'Khám phá', puzzle: 'Giải đố'
};

function fieldEventOf(step) {
    if (!step) return null;
    const kind = FIELD_EVENT_KINDS.find(k => step[k]);
    return kind ? { kind, ...step[kind] } : null;
}

function fieldEventLabel(ev) {
    if (ev.label) return ev.label;
    if (ev.kind === 'survive') return `Trụ vững ${ev.seconds} giây`;
    return FIELD_EVENT_NAMES[ev.kind];
}

Object.assign(NPCS, {
    de_tu_ngu: { name: 'Tiểu Hổ', title: 'Đệ tử ngoại môn Thanh Vân', look: NPC_LOOK('m', 2, '#2b1b12', '#7a8a96') },
    ngu_ong: { name: 'Lão Ngư Đông Hải', title: 'Người chở muối thuê', look: NPC_LOOK('m', 5, '#d9d4c5', '#4a5a6a', { beard: true }) },
    tieu_duoc: { name: 'A Liên', title: 'Cô bé hái thuốc', look: NPC_LOOK('f', 3, '#2b1b12', '#7f9d6a') },
    tien_no_be: { name: 'Số Bảy Trăm', title: 'Tiên nô nhỏ tuổi', look: NPC_LOOK('m', 2, '#55524a', '#55524a') },
    hon_tre: { name: 'Tiểu Hồn Đăng', title: 'Hồn trẻ chưa qua cầu', look: NPC_LOOK('f', 4, '#c9d6e6', '#9fb2c8', { aura: '#9fd4f0' }) }
});

const FIELD_EVENT_QUESTS = [
    /* ----- Phàm Giới ----- */
    {
        id: 'sg_thu_trieu', loc: 'thanh_thuy', npc: 'thuy_ba', title: 'Thú Triều Đêm Trăng Tròn', needs: [1, 1], reward: { hours: 4, goldRefs: 8 },
        intro: [['thuy_ba', 'Trăng tròn năm nào sói núi cũng xuống. Năm nay chúng xuống cả bầy lớn, hàng rào làng không chịu nổi đâu.'], ['me', 'Bà cứ đóng cửa. Cổng làng để ta giữ.']],
        steps: [{ defend: { loc: 'thanh_thuy', waves: 4, label: 'Giữ cổng làng Thanh Thủy', structure: 'gate', start: [['thuy_ba', 'Chúng tới rồi! Đừng để cổng gãy, sau cổng là nhà trẻ con ngủ.']] }, say: [['thuy_ba', 'Trời sáng rồi. Cổng còn đứng, người còn đủ. Già này nợ ngươi một nồi cháo.']] }]
    },
    {
        id: 'sg_hac_phong', loc: 'hac_phong', npc: 'narr', title: 'Phá Hắc Phong Trại', needs: [1, 0], reward: { hours: 5, goldRefs: 10, gear: ['weapon', 1] },
        intro: [['dan_hac_phong', 'Trại phỉ trên đỉnh có cổng gỗ, ba chòi canh bắn tên và một tên trại chủ mới lên thay kẻ cũ. Dân dưới núi góp được mười hai tráng đinh, cần một người dẫn đầu.']],
        steps: [{ siege: { loc: 'hac_phong', label: 'Công phá Hắc Phong Trại', towers: 3, points: 2, foes: [{ name: 'Thổ Phỉ', kind: 'human' }, { name: 'Hắc Lang', kind: 'beast' }] }, say: [['narr', 'Lá cờ đen trên trại bị kéo xuống. Tráng đinh dưới núi nhìn nhau cười, lần đầu tiên thấy mình không cần cúi đầu.']] }]
    },
    {
        id: 'sg_huyet_chien', loc: 'thiet_cot', npc: 'thiet_su', title: 'Tông Chiến Huyết Sát', needs: [2, 0], reward: { hours: 5, goldRefs: 12 },
        intro: [['thiet_su', 'Huyết Sát Giáo bắt đệ tử ta luyện huyết nô. Ba trạm gác ngoài sơn môn của chúng là mắt và tai. Chiếm cả ba, chúng sẽ phải ngồi vào bàn.']],
        steps: [{ capture: { loc: 'huyet_sat', points: 3, label: 'Chiếm ba trạm gác Huyết Sát' }, say: [['narr', 'Trạm gác cuối vừa đổi cờ thì Thiết Sư dẫn đệ tử Thiết Cốt lên tới.'], ['thiet_su', 'Huyết Sát gửi thư xin thả người. Thiết Cốt Môn không thích viết thư, nhưng lần này ta đọc.']] }]
    },
    {
        id: 'sg_kiem_trung', loc: 'kiem_trung', npc: 'kiem_lao', title: 'Năm Tấm Bia Kiếm', needs: [1, 2], reward: { hours: 4, goldRefs: 8, lb: 1 },
        intro: [['kiem_lao', 'Năm tấm bia trong trủng giữ một thanh kiếm cũ. Thứ tự đánh thức bia ta chỉ nói một lần: trời cao trước, đất dày sau, người đứng giữa, rồi mới đến kiếm, và kiếm phải theo tâm.']],
        steps: [{ puzzle: { loc: 'kiem_trung', mode: 'runes', label: 'Đánh thức năm tấm bia kiếm', order: ['Thiên', 'Địa', 'Nhân', 'Kiếm', 'Tâm'], clue: 'Trời cao trước, đất dày sau, người đứng giữa, rồi kiếm, kiếm theo tâm.' }, say: [['kiem_lao', 'Bia cuối cùng sáng lên vì ngươi chạm vào nó bằng lòng, không phải bằng tay. Thanh kiếm trong rương là của ngươi.']] }]
    },
    {
        id: 'sg_van_long_thu', loc: 'van_long', npc: 'thuong_hoi', title: 'Thủ Thành Vân Long', needs: [3, 1], reward: { hours: 6, goldRefs: 14 },
        intro: [['thuong_hoi', 'Bọn tán tu thất thế kéo về đòi chia kho bạc của thương hội. Thành chủ đi vắng, thủ vệ thì nhận tiền của cả hai bên. Ta chỉ còn tin được ngươi.']],
        steps: [{ defend: { loc: 'van_long', waves: 5, label: 'Giữ cổng kho Vân Long', structure: 'gate', foes: [{ name: 'Tán Tu Lang Thang', kind: 'human' }, { name: 'Tà Tu Huyết Ảnh', kind: 'human' }] }, say: [['thuong_hoi', 'Sổ sách không mất một trang. Thương hội ghi tên ngươi vào mục "không bao giờ tính lãi".']] }]
    },
    {
        id: 'sg_ta_tu_co_lac', loc: 'co_lac', npc: 'narr', title: 'Bóng Tà Trên Đường Cổ Lạc', needs: [2, 1], reward: { hours: 5, goldRefs: 10 },
        intro: [['dan_co_lac', 'Mấy tháng nay khách qua đường Cổ Lạc cứ mất tích từng tốp. Người ta thấy những kẻ áo xám đeo chuông bạc đi thành bầy, không bao giờ đi một mình.']],
        steps: [{ evil: { loc: 'co_lac', bands: 2, label: 'Truy diệt bầy tà tu chuông bạc' }, say: [['narr', 'Những chiếc chuông bạc rơi xuống bùn, không còn kêu nữa. Trong túi tên cầm đầu có một danh sách khách qua đường, nét mực còn ướt.']] }]
    },
    {
        id: 'sg_dia_hoa', loc: 'xich_diem', npc: 'hoa_cong', title: 'Địa Hỏa Phun Trào', needs: [4, 0], reward: { hours: 6, goldRefs: 14, gear: ['armor', 2] },
        intro: [['hoa_cong', 'Mạch hỏa dưới núi sắp vỡ. Khi nó vỡ, mọi thứ sống trong lửa đều bò lên mặt đất. Ta cần một người đứng giữa miệng núi đủ lâu để ta đóng ấn.']],
        steps: [{ survive: { loc: 'xich_diem', seconds: 90, label: 'Trụ giữa miệng núi chờ đóng ấn' }, say: [['hoa_cong', 'Ấn đóng rồi. Áo ngươi cháy sém mà người không sao. Cái áo ta rèn thay cho nó đây.']] }]
    },
    {
        id: 'sg_thuyen_muoi', loc: 'long_cung', npc: 'narr', title: 'Thuyền Muối Qua Long Cung', needs: [5, 2], reward: { hours: 7, goldRefs: 16 },
        intro: [['dan_long_cung', 'Lão Ngư chở muối thuê cho làng chài đã ba mươi năm. Từ khi Dạ Xoa làm phản, lão phải đi bộ dọc bờ vì không thuyền nào dám ra khơi.']],
        steps: [{ escort: { loc: 'long_cung', npc: 'ngu_ong', label: 'Đưa Lão Ngư qua bờ Long Cung', start: [['ngu_ong', 'Già rồi, đi chậm. Ngươi đừng đi trước quá, ta lạc đường mất.']] }, say: [['ngu_ong', 'Muối tới làng rồi. Ở chỗ ta, ai mang muối đến thì được ngồi đầu mâm.']] }]
    },
    {
        id: 'sg_bang_that', loc: 'bang_phong', npc: 'han_bang', title: 'Băng Thất Bị Quên', needs: [5, 0], reward: { hours: 6, goldRefs: 12, treasure: true },
        intro: [['han_bang', 'Sư phụ ta để lại một băng thất ở đâu đó trong cốc. Bản đồ chỉ ghi một câu: dưới gốc băng tùng gãy, nơi gió không thổi tới.'], ['me', 'Bà ở đây cả đời mà chưa tìm ra?'], ['han_bang', 'Ta biết gốc tùng nào. Ta chưa tìm. Hai việc đó khác nhau.'], ['me', 'Vậy sao hôm nay lại nhờ ta?'], ['han_bang', 'Vì ngươi là người lạ. Người lạ mở cửa thì không run tay. Ta không hỏi tên ngươi, ngươi cũng đừng hỏi ta vì sao.']],
        steps: [{ hidden: { loc: 'bang_phong', label: 'Tìm băng thất của sư phụ Hàn Băng', clue: 'Dưới gốc băng tùng gãy, nơi gió không thổi tới.' }, say: [['narr', 'Cửa băng mỏng như giấy. Bên trong có một chiếc giường nhỏ, một bếp lò nguội, một đôi giày vải đặt ngay ngắn cạnh tường.'], ['me', 'Giày trẻ con. Đế còn trắng, chưa ai xỏ lần nào.'], ['han_bang', 'Ngươi tìm thấy rồi à... Bà ấy vẫn để lại đồ cho đệ tử, dù ta không còn là đứa trẻ nữa.'], ['me', 'Trong giày có mảnh giấy: "Mùa đông năm sau chân nó dài thêm một đốt."'], ['han_bang', 'Năm đó ta chê giày cũ chật, giận bà ấy ba ngày. Rồi bà ấy vào núi, không về. Ta cứ tưởng tại ta.'], ['narr', 'Hàn Băng đặt đôi giày lên lòng bàn tay mà đo. Giày ngắn hơn bàn tay một đốt.'], ['me', 'Bà không xỏ được nữa rồi.'], ['han_bang', 'Không. Nhưng ta có chỗ để đặt nó. Đồ trong rương thì ngươi cầm đi, sư phụ ta chưa tiếc ai cái gì bao giờ.']] }]
    },
    {
        id: 'sg_co_be', loc: 'tu_vong_coc', npc: 'narr', title: 'Cô Bé Hái Thuốc', needs: [3, 0], reward: { hours: 5, goldRefs: 10 },
        intro: [['dan_tu_vong_coc', 'A Liên vào cốc hái thuốc cho mẹ từ sáng, tới giờ chưa về. Ở cửa cốc chỉ còn chiếc giỏ và dấu chân lôi đi.']],
        steps: [{ rescue: { loc: 'tu_vong_coc', npc: 'tieu_duoc', label: 'Lần theo dấu chân cứu A Liên' }, say: [['tieu_duoc', 'Thuốc của mẹ con vẫn còn trong giỏ. Con không đánh rơi cọng nào đâu.']] }]
    },
    {
        id: 'sg_ma_thanh', loc: 'ma_uyen', npc: 'to_dao', title: 'Ma Thành Dưới Vực', needs: [7, 1], reward: { hours: 10, goldRefs: 24, gear: ['helm', 2] },
        intro: [['to_dao', 'Dưới vực có cả một tòa thành, có cổng, có tháp, có tướng giữ. Thanh Vân gom được hai đội đệ tử. Lần này ta không để đệ xuống một mình.'], ['me', 'Ma Quân chết rồi, ai còn giữ thành?'], ['to_dao', 'Một tên tướng không chịu tin chủ mình đã chết. Đêm nào hắn cũng cho đánh trống đổi gác, dân miệng vực nghe trống thì không ai dám ngủ.'], ['me', 'Tỷ ở trên giữ tông môn thì hơn.'], ['to_dao', 'Ta giữ rồi. Lần nào giữ cũng là ngồi đợi người ta khiêng về. Đi thôi.']],
        steps: [{ siege: { loc: 'ma_uyen', label: 'Công phá Ma Thành dưới vực', towers: 3, points: 2, start: [['to_dao', 'Đội một theo ta bám cổng. Đội hai dọn chòi tháp. Đệ lo tên tướng đứng sau cùng.']] }, say: [['to_dao', 'Ma thành sập rồi. Đệ tử Thanh Vân không ai phải chôn ở đây. Lần này thì không.'], ['narr', 'Thanh Dao đếm người hai lần. Đếm xong lần thứ hai, nàng mới chịu ngồi xuống một tảng đá, tay vẫn nắm chuôi kiếm.'], ['me', 'Tỷ, trong chòi canh phía sau có một ngọn đèn còn ấm.'], ['to_dao', 'Tên tướng ngồi ở cổng trước suốt. Vậy ai thắp?'], ['narr', 'Dưới ngọn đèn có một cây cung gỗ nhỏ, loại cho trẻ lên mười tập. Dây mới thay, buộc theo kiểu Thanh Vân.'], ['to_dao', 'Kiểu buộc này ta chỉ dạy một người. Hắn kéo không nổi, nên ta bày cho hắn buộc chùng đi một chút.'], ['me', 'Có đuổi theo không?'], ['to_dao', 'Không. Để cây cung lại chỗ cũ. Châm thêm dầu cho đèn đi, rồi về.']] }]
    },
    {
        id: 'sg_to_thu', loc: 'van_thu', npc: 'thu_mau', title: 'Dấu Chân Tổ Thú', needs: [1, 0], reward: { hours: 3, goldRefs: 6 },
        intro: [['thu_mau', 'Con nào sinh ra ở Vạn Thú Sơn cũng phải đi qua bốn chỗ tổ thú từng nằm. Ngươi không phải yêu, nhưng ta muốn ngươi đi thử.']],
        steps: [{ explore: { loc: 'van_thu', n: 4, label: 'Tìm bốn chỗ nằm của tổ thú', lore: ['Một hõm đá lõm sâu như lòng bàn tay khổng lồ. Rêu mọc thành hình một vòng đuôi.', 'Vết móng cào trên vách núi, dài hơn ba thân người, vẫn còn ấm như vừa cào hôm qua.', 'Một cây cổ thụ bị cọ mòn trơn một bên. Lông vàng mắc trong vỏ cây, cứng như kim.', 'Mặt hồ phẳng lặng in bóng một con thú nằm, dù trên bờ chẳng có gì.'] }, say: [['thu_mau', 'Đi đủ bốn chỗ rồi à? Vậy từ nay yêu trong núi sẽ ngửi thấy mùi tổ thú trên người ngươi, và chúng sẽ nhường đường.']] }]
    },
    {
        id: 'sg_den_phap', loc: 'huyen_phap', npc: 'phap_lao', title: 'Năm Ngọn Đèn Huyền Pháp', needs: [2, 0], reward: { hours: 4, goldRefs: 8, lb: 1 },
        intro: [['phap_lao', 'Năm ngọn đèn quanh các phải thắp trong một hơi thở dài. Đèn đầu đã cháy thì đèn cuối phải cháy trước khi đèn đầu kịp nguội.']],
        steps: [{ puzzle: { loc: 'huyen_phap', mode: 'lanterns', n: 5, seconds: 45, label: 'Thắp năm ngọn đèn trước khi nguội' }, say: [['phap_lao', 'Năm đèn cùng sáng, cửa kho mở. Tay nhanh như thế đáng một món pháp bảo.']] }]
    },
    /* ----- Tiên Giới ----- */
    {
        id: 'sg_tran_ap', loc: 'van_tien', npc: 'van_nguyet', title: 'Đêm Trấn Áp Vạn Tiên', needs: [12, 1], reward: { hours: 6, goldRefs: 20, tam: 'tran_ap_phu_kinh', tamRarity: 2 },
        intro: [['van_nguyet', 'Thiên Đình gửi quân xuống trấn áp ngõ sau. Ở đó có cái giếng duy nhất tiên nô còn được uống. Chúng định lấp nó.'], ['me', 'Bắt người thì ta hiểu. Lấp giếng làm gì?'], ['van_nguyet', 'Kẻ trốn mỏ nào vào thành cũng tìm nước trước. Hết giếng này thì phải ra giếng lớn ngoài phố, mà ngoài phố có người soi cổ tay.'], ['van_nguyet', 'Ba trăm năm ta ngồi ăn mày cạnh nó, đếm được hơn bốn ngàn người tới uống ngụm đầu tiên. Đêm nay đừng để con số đó dừng lại.']],
        steps: [{ defend: { loc: 'van_tien', waves: 6, label: 'Giữ giếng ngõ sau Vạn Tiên', structure: 'pillar', foes: [{ name: 'Thiên Binh Trấn Áp', kind: 'human' }, { name: 'Tiên Đạo Tặc', kind: 'human' }] }, say: [['van_nguyet', 'Giếng còn, nước còn. Đêm nay trong ngõ không ai phải khát.'], ['narr', 'Cửa các nhà hé ra từng cái một. Người ta mang gàu, mang chậu, xếp hàng mà không ai nói tiếng nào.'], ['me', 'Thành giếng khắc gì mà dày đặc thế này?'], ['van_nguyet', 'Tên. Ai uống ngụm đầu tiên thì khắc lên đó, tên thật, không phải số. Nước làm mòn chữ, nên vài năm lại có người ra khắc lại.'], ['me', 'Tỷ có khắc không?'], ['van_nguyet', 'Ăn mày thì khắc tên gì. Ta khắc một cái bát. Kia, chỗ dưới cùng.'], ['narr', 'Dưới cùng có một cái bát nhỏ, nét rất cũ. Bên cạnh còn trống một chỗ, vừa đúng một cái tên.'], ['van_nguyet', 'Khắc đi. Còn cuốn phù kinh lấy được của tên thống lĩnh thì ngươi giữ. Học xem chúng đè người ta kiểu gì, sau này mới biết đường gỡ.']] }]
    },
    {
        id: 'sg_yeu_quan', loc: 'yeu_quan', npc: 'narr', title: 'Phá Vạn Yêu Quan', needs: [13, 1], reward: { hours: 8, goldRefs: 26, gear: ['boots', 3] },
        intro: [['dan_yeu_quan', 'Vạn Yêu Quan đóng cửa với tất cả. Bốn nhà yêu tộc chỉ chịu hội quân nếu có người phá được cổng mà không giết hết người giữ quan.']],
        steps: [{ siege: { loc: 'yeu_quan', label: 'Công phá Vạn Yêu Quan', towers: 3, points: 2 }, say: [['narr', 'Cờ trên Vạn Yêu Quan đổi màu. Những yêu binh còn sống hạ vũ khí và đứng sang hai bên đường.']] }]
    },
    {
        id: 'sg_bac_mon', loc: 'bac_thien_mon', npc: 'na_tra', title: 'Đoạt Trạm Bắc Thiên Môn', needs: [16, 1], reward: { hours: 8, goldRefs: 30 },
        intro: [['na_tra', 'Tàn binh bám ba trạm phong hỏa ngoài Bắc Môn. Trạm nào còn khói, Lăng Tiêu còn nghĩ mình chưa thua. Dập hết khói cho ta.']],
        steps: [{ capture: { loc: 'bac_thien_mon', points: 3, label: 'Chiếm ba trạm phong hỏa' }, say: [['na_tra', 'Khói tắt rồi. Đứng trên trạm nhìn xuống, ta mới thấy Tiên Giới nhỏ thế này.']] }]
    },
    {
        id: 'sg_tien_no_be', loc: 'tien_khoang', npc: 'tien_lai', title: 'Đứa Trẻ Dưới Mỏ', needs: [11, 1], reward: { hours: 5, goldRefs: 16 },
        intro: [['tien_lai', '(Không quay đầu, vẫn cuốc) Ai đứng ngoài khe đá đó thì đứng yên. Lão không nhìn. Lão nhìn là đốc công nhìn theo.'], ['narr', 'Ngươi nhận ra giọng Bạch Lão Đầu, định gọi, rồi thôi. Tiếng roi kéo lê trên đá ở ngay sau lưng lão.'], ['tien_lai', 'Số Bảy Trăm mới mười tuổi đã bị đóng dấu. Đốc công đổi ca vào giờ Dần, chỉ có khoảng đó để đưa nó ra cửa mỏ.'], ['tien_lai', 'Người dắt nó là ai, lão không hỏi. Biết tên thì lúc ăn đòn lỡ khai mất.'], ['tien_lai', 'Nó sợ tiếng roi. Nghe roi thì bảo nó đếm tới mười, lão dạy nó đếm rồi.']],
        steps: [{ escort: { loc: 'tien_khoang', npc: 'tien_no_be', label: 'Đưa Số Bảy Trăm ra cửa mỏ', start: [['tien_no_be', 'Con đi sau lưng ngài được không? Con sợ tiếng roi.']] }, say: [['tien_no_be', 'Ngoài này trời có màu. Con không biết trời có màu.'], ['me', 'Ở dưới đó ai kể cho ngươi nghe về trời?'], ['tien_no_be', 'Ông Bạch. Ông bảo trời cao như tầng chín mà không có nóc. Con tưởng ông nói dối cho con ngủ.'], ['narr', 'Nó giơ tay lên đo thử, kiễng cả chân, rồi bỏ tay xuống. Dấu ấn đen to gần bằng cổ tay nó.'], ['me', 'Ngươi tên gì? Tên thật ấy.'], ['tien_no_be', 'Con đẻ dưới mỏ, chỉ có số. Ông Bạch dặn ra ngoài thấy cái gì đẹp nhất thì lấy cái đó làm tên.'], ['narr', 'Nó ngước nhìn rất lâu, sợ chọn nhầm.'], ['tien_no_be', 'Vậy con tên Mây. Ngài có gặp ông Bạch thì nói giùm con: không có nóc thật.']] }]
    },
    {
        id: 'sg_ho_do', loc: 'thanh_khau', npc: 'ho_hau', title: 'Câu Đố Của Hồ Hậu', needs: [13, 2], reward: { hours: 5, goldRefs: 18, statBless: 0.01 },
        intro: [['ho_hau', 'Hồ tộc không giao kho cho kẻ chỉ biết đánh. Tấm bia giữa rừng hỏi một câu, đáp đúng thì kho mở.']],
        steps: [{ puzzle: { loc: 'thanh_khau', mode: 'riddle', label: 'Đáp câu đố trên bia Thanh Khâu', q: 'Thứ gì càng lấy đi nhiều, nó lại càng lớn?', options: ['Lòng tham', 'Cái hố', 'Bóng đêm'], answer: 1 }, say: [['ho_hau', 'Cái hố. Ngươi đáp đúng, nhưng ta thích câu "lòng tham" hơn. Kho là của ngươi.']] }]
    },
    {
        id: 'sg_nguyet_chau', loc: 'quang_han', npc: 'hang_nga', title: 'Nguyệt Châu Về Đài', needs: [12, 0], reward: { hours: 5, goldRefs: 16 },
        intro: [['hang_nga', 'Bốn viên nguyệt châu rơi khỏi đài khi cung này nứt. Không đặt lại thì hàn quang sẽ tắt dần, và ta sẽ quên mình là ai.']],
        steps: [{ puzzle: { loc: 'quang_han', mode: 'orbs', n: 4, label: 'Mang nguyệt châu về bốn đài' }, say: [['hang_nga', 'Ánh trăng trở lại rồi. Ta vẫn nhớ tên mình, và giờ ta nhớ cả tên ngươi.']] }]
    },
    {
        id: 'sg_huyet_y', loc: 'hac_thi', npc: 'hac_chu', title: 'Huyết Y Bang', needs: [11, 0], reward: { hours: 6, goldRefs: 22 },
        intro: [['hac_chu', 'Hắc Thị có luật: cướp thì được, giết khách thì không. Huyết Y Bang phạm luật ba lần rồi. Ta không nhúng tay, nhưng ta trả tiền.']],
        steps: [{ evil: { loc: 'hac_thi', bands: 3, label: 'Truy diệt ba toán Huyết Y Bang' }, say: [['hac_chu', 'Chợ yên rồi. Phần thưởng đúng như đã hứa, Hắc Thị chưa bao giờ quỵt nợ.']] }]
    },
    {
        id: 'sg_tinh_phu', loc: 'thien_ha', npc: 'bat_gioi', title: 'Tinh Phủ Chìm', needs: [11, 2], reward: { hours: 6, goldRefs: 20, treasure: true },
        intro: [['bat_gioi', 'Hồi lão Trư còn làm nguyên soái, có một tinh phủ chìm ở mép sông sao. Chỗ đó tối nhất cả Thiên Hà, sáng quá thì đi lạc.']],
        steps: [{ hidden: { loc: 'thien_ha', label: 'Tìm tinh phủ chìm ở mép Thiên Hà', clue: 'Chỗ tối nhất ở mép sông sao.' }, say: [['bat_gioi', 'Còn nguyên à? Vậy chắc chẳng ai nhớ ra nó ngoài lão. Tốt, của chìm thì để người biết lặn giữ.']] }]
    },
    {
        id: 'sg_yeu_dinh', loc: 'yeu_dinh', npc: 'thai_nhat', title: 'Tàn Tích Yêu Đình', needs: [14, 1], reward: { hours: 6, goldRefs: 22, intel: 'yeu_hoang_dien' },
        intro: [['thai_nhat', 'Yêu Đình có năm điện, giờ chỉ còn nền. Đi xem từng nền một. Ta muốn biết còn thứ gì người Thiên Đình chưa đốt.'], ['me', 'Ngài ở ngay đây, sao không tự đi?'], ['thai_nhat', 'Ta là tàn ảnh, buộc vào cái chuông này. Chuông vang tới đâu ta đi tới đó, mà nó nứt rồi, vang không quá ba mươi bước.'], ['me', 'Ngài muốn ta tìm thứ gì?'], ['thai_nhat', 'Không biết. Nhà cháy thì ai cũng quay lại bới tro. Có ai biết mình bới cái gì đâu.']],
        steps: [{ explore: { loc: 'yeu_dinh', n: 5, label: 'Tìm năm nền điện cũ', lore: ['Nền Chính Điện: bậc đá còn vết móng vuốt của các yêu thần đứng chầu.', 'Nền Hỏa Điện: tro còn nóng. Kim Ô nhỏ vẫn đến đây ngủ mỗi đêm.', 'Nền Thư Điện: một tấm thẻ ngọc khắc chữ yêu cổ, đọc là "Trời chưa từng là của ai".', 'Nền Võ Điện: giáo gãy cắm thành hàng, như binh lính vẫn đang đứng gác.', 'Nền Tẩm Điện: một chiếc nôi đá, bên trong có lông vũ vàng.'] }, say: [['me', 'Nền Tẩm Điện có một chiếc nôi đá. Trong nôi có lông vũ vàng.'], ['thai_nhat', 'Nôi của mười đứa nhà huynh ta. Đứa nào lớn thì nhường chỗ cho đứa sau. Thiên Đình đốt cả năm điện mà không đốt nổi một chiếc nôi.'], ['me', 'Lông này còn nóng.'], ['thai_nhat', 'Nóng? Lông Kim Ô rời thân một ngày là nguội.'], ['narr', 'Thái Nhất đưa tay ra rồi rụt lại. Tàn ảnh không cầm được gì. Ngươi đặt chiếc lông lên mặt chuông cho ông nhìn.'], ['me', 'Vậy là có người mới về thăm cái nôi cũ.'], ['thai_nhat', 'Nói nhỏ thôi. Đừng để huynh ta nghe, mừng hụt thì tàn ảnh cũng tan. Ngươi tìm giúp ta cho chắc đã.'], ['narr', 'Chiếc lông xoay nửa vòng trên mặt chuông rồi dừng, chỉ thẳng về phía Yêu Hoàng Điện.']] }]
    },
    /* ----- Âm Giới ----- */
    {
        id: 'sg_quy_mon', loc: 'quy_mon', npc: 'narr', title: 'Giữ Quỷ Môn Quan', needs: [12, 0], reward: { hours: 6, goldRefs: 20 },
        intro: [['dan_quy_mon', 'Đêm Vu Lan, âm phong thổi ngược. Những thứ không được phép lên dương gian sẽ xô vào cửa quan. Thủ vệ thiếu người, ngươi đứng cùng chúng ta chứ?']],
        steps: [{ defend: { loc: 'quy_mon', waves: 5, label: 'Giữ cửa Quỷ Môn Quan', structure: 'gate' }, say: [['narr', 'Gà gáy bên kia cửa quan. Âm phong lặng xuống. Những người giữ cửa ngồi bệt xuống đất, cười như vừa sống thêm một đời.']] }]
    },
    {
        id: 'sg_hon_tre', loc: 'manh_ba', npc: 'manh_ba', title: 'Hồn Trẻ Bị Bắt', needs: [12, 2], reward: { hours: 6, goldRefs: 20 },
        intro: [['manh_ba', 'Có đứa hồn nhỏ đang xếp hàng uống canh thì bị quỷ sai lôi đi. Chúng bán hồn trẻ cho kẻ luyện quỷ. Cầu Nại Hà còn in dấu chân.']],
        steps: [{ rescue: { loc: 'nai_ha', npc: 'hon_tre', label: 'Lần dấu chân cứu Tiểu Hồn Đăng', foes: [{ name: 'Quỷ Sai Nại Hà', kind: 'human' }, { name: 'Âm Hồn Lạc Lối', kind: 'spirit' }] }, say: [['narr', 'Ngươi bế Tiểu Hồn Đăng về quán canh của Mạnh Bà.'], ['manh_ba', 'Về rồi à. Con uống canh đi, uống xong sẽ không nhớ đêm nay nữa. Có những thứ nên quên.']] }]
    },
    {
        id: 'sg_tu_la', loc: 'tu_la', npc: 'narr', title: 'Huyết Chiến A Tu La Thành', needs: [17, 0], reward: { hours: 10, goldRefs: 40, gear: ['weapon', 3] },
        intro: [['dan_tu_la', 'A Tu La Thành chỉ phục kẻ mạnh. Muốn bọn họ nghe lệnh, phải vào thành bằng cổng chính và đánh ngã người đang ngồi ghế thành chủ.']],
        steps: [{ siege: { loc: 'tu_la', label: 'Công phá A Tu La Thành', towers: 3, points: 2 }, say: [['narr', 'Chiến sĩ A Tu La giơ binh khí chào ngươi. Ở đây, đó là lời thề trung thành duy nhất có giá trị.']] }]
    },
    {
        id: 'sg_am_trieu', loc: 'hoang_tuyen', npc: 'narr', title: 'Âm Triều Hoàng Tuyền', needs: [13, 0], reward: { hours: 6, goldRefs: 22 },
        intro: [['dan_hoang_tuyen', 'Mỗi trăm năm Hoàng Tuyền dâng triều. Ai đứng vững tới khi triều rút thì được nghe tên mình kiếp trước.'], ['me', 'Nghe để làm gì?'], ['dan_hoang_tuyen', 'Có kẻ nghe xong thì cười, có kẻ chạy đi tìm người cũ. Phần lớn thì xin ta cho quên. Ta có canh đâu mà cho, ta bán đèn.'], ['me', 'Bán đèn ở đây lâu thế, đã đứng thử lần nào chưa?'], ['dan_hoang_tuyen', 'Một lần. Hóa ra kiếp trước ta cũng bán đèn. Từ đó khỏi tò mò.']],
        steps: [{ survive: { loc: 'hoang_tuyen', seconds: 120, label: 'Đứng vững tới khi âm triều rút' }, say: [['narr', 'Triều rút. Một giọng nói thì thầm cái tên ngươi từng mang. Nó nghe quen, và ngươi không muốn nghe lần nữa.'], ['dan_hoang_tuyen', 'Sao? Kiếp trước làm quan, hay làm ăn mày?'], ['me', 'Nó gọi hai lần. Lần đầu là một cái tên. Lần sau thì không phải tên.'], ['dan_hoang_tuyen', 'Không phải tên thì là gì?'], ['me', 'Tiếng chổi quét. Ba nhát, nghỉ một nhát.'], ['dan_hoang_tuyen', 'Sáu trăm năm triều gọi ai cũng bằng tên. Ta chưa nghe nó gọi ai bằng tiếng chổi.'], ['narr', 'Trên bãi bùn triều vừa rút có một vệt sạch bong, dài bằng một nhát chổi. Quanh đó bùn vẫn còn nguyên.'], ['dan_hoang_tuyen', 'Cầm lấy ngọn đèn này, khỏi trả tiền. Người mà triều còn gọi không ra tên thì phải có cái gì soi đường về.']] }]
    },
    /* ----- Thánh Giới ----- */
    {
        id: 'sg_van_yeu', loc: 'van_yeu', npc: 'narr', title: 'Bốn Cứ Điểm Vạn Yêu Quốc', needs: [20, 2], reward: { hours: 8, goldRefs: 40, tam: 'van_yeu_huyet_mach', tamRarity: 3 },
        intro: [['dan_van_yeu', 'Yêu Thánh Vệ chia nước làm bốn đồn, mỗi đồn một tướng thủ. Ai giữ được cả bốn thì được nói chuyện với Yêu Thánh như người ngang hàng.']],
        steps: [{ capture: { loc: 'van_yeu', points: 4, label: 'Chiếm bốn đồn Vạn Yêu Quốc' }, say: [['narr', 'Bốn ngọn cờ đổi chủ. Ở đâu đó trong cung, Yêu Thánh đặt chén trà xuống và gọi người dọn thêm một ghế.']] }]
    },
    {
        id: 'sg_loi_bao', loc: 'loi_trach', npc: 'narr', title: 'Lôi Bạo Giữa Trạch', needs: [19, 2], reward: { hours: 8, goldRefs: 36 },
        intro: [['dan_loi_trach', 'Lôi Trạch sắp nổ cơn bão sét trăm năm một lần. Thánh nhân nào đứng giữa trạch qua hết cơn bão thì thân thể được tôi lại một lần.']],
        steps: [{ survive: { loc: 'loi_trach', seconds: 120, label: 'Đứng giữa trạch qua cơn lôi bạo' }, say: [['narr', 'Tia sét cuối cùng đi xuyên qua người ngươi mà không để lại vết cháy. Thân thể ngươi đã học được cách dẫn sét.']] }]
    },
    {
        id: 'sg_tu_de', loc: 'linh_son', npc: 'tiep_dan', title: 'Bốn Cột Diệu Đế', needs: [21, 1], reward: { hours: 8, goldRefs: 40, statBless: 0.01 },
        intro: [['tiep_dan', 'Bốn cột trên Linh Sơn phải gõ theo đúng con đường giải thoát. Thấy khổ, biết vì sao khổ, dứt khổ, rồi mới có đường. Gõ sai, kim cương sẽ thức.']],
        steps: [{ puzzle: { loc: 'linh_son', mode: 'runes', label: 'Gõ bốn cột theo đường giải thoát', order: ['Khổ', 'Tập', 'Diệt', 'Đạo'], clue: 'Thấy khổ, biết vì sao khổ, dứt khổ, rồi mới có đường.' }, say: [['tiep_dan', 'Đúng thứ tự, nhưng ngươi gõ nhanh quá. Người thật sự hiểu thì gõ chậm hơn. Thôi, cũng là một bước.']] }]
    },
    /* ----- Thiên Ma Ngoại Vực ----- */
    {
        id: 'sg_ma_vuc', loc: 'vo_cuong', npc: 'ly_khach', title: 'Ma Pháo Đài Vô Thiên', needs: [24, 0], reward: { hours: 12, goldRefs: 60, gear: ['armor', 3] },
        intro: [['ly_khach', 'Vô Thiên Ma dựng một pháo đài ở mép vực, chặn đường duy nhất khách ta đi qua. Quán ta sắp hết khách rồi. Ta góp mấy tay tán tu, ngươi dẫn họ đi.']],
        steps: [{ siege: { loc: 'ma_vuc', label: 'Công phá pháo đài Vô Thiên Ma', towers: 4, points: 3 }, say: [['narr', 'Lữ Khách xách đèn đi theo đám tán tu, tới chân pháo đài vừa sập.'], ['ly_khach', 'Đường thông rồi. Tối nay quán có khách, mà khách đầu tiên ăn miễn phí là ngươi.']] }]
    },
    {
        id: 'sg_hu_khong_trieu', loc: 'khai_thien', npc: 'hoang_cong', title: 'Hư Không Tràn Bờ', needs: [26, 0], reward: { hours: 12, goldRefs: 60 },
        intro: [['hoang_cong', 'Bờ Hoang Nguyên đang lở. Hư Không Thú sẽ tràn vào như nước. Đứng ở đây cho tới khi ta kịp đặt luật cho mảnh đất mới.']],
        steps: [{ survive: { loc: 'khai_thien', seconds: 150, label: 'Chặn Hư Không Thú tới khi luật thành' }, say: [['hoang_cong', 'Luật đã thành: "Đất này không nhận hư vô." Nghe ngô nghê, nhưng nó giữ được.']] }]
    },
    {
        id: 'sg_tinh_mo', loc: 'tinh_mo', npc: 'van_kiep', title: 'Bia Mộ Các Vì Sao', needs: [24, 2], reward: { hours: 10, goldRefs: 50, intel: 'hu_nhan' },
        intro: [['van_kiep', 'Mỗi vì sao chết ở đây đều có một tấm bia. Năm tấm cổ nhất ta chưa đọc được. Đi đọc giùm ta, mắt ta đã quá già với chữ của sao.'], ['me', 'Ai khắc bia cho sao?'], ['van_kiep', 'Tự chúng khắc. Sao tắt rồi vẫn còn dư một hơi nóng, vừa đủ viết một câu.'], ['me', 'Lão đọc giùm chúng bao lâu rồi?'], ['van_kiep', 'Từ hồi ta còn đọc được chữ của chính mình.']],
        steps: [{ explore: { loc: 'tinh_mo', n: 5, label: 'Đọc năm tấm bia sao cổ', lore: ['"Ta sáng ba vạn năm. Không ai nhìn lên."', '"Ta tắt để một hành tinh nhỏ có mùa đông."', '"Đừng thương ta. Ta đã thấy hết mọi thứ đáng thấy."', '"Ta là vì sao người ta ước. Ta chưa từng thực hiện điều ước nào."', 'Tấm bia cuối không có chữ, chỉ có một vết tay giống hệt tay ngươi.'] }, say: [['me', 'Bốn tấm có chữ. Tấm thứ năm chỉ có một vết tay. Ta đặt thử vào, vừa khít, khít cả chỗ chai ở ngón cái.'], ['van_kiep', 'Vết tay giống ngươi? Thế thì tấm bia ấy đợi ngươi đọc chứ không phải ta.'], ['me', 'Ta chưa từng tới đây.'], ['van_kiep', 'Bia không ghi ai từng tới, nó ghi ai từng dừng. Có điều kẻ này không tắt. Hắn chống tay đứng dậy rồi đi, nên chỉ để lại một vết tay.'], ['me', 'Đi đâu?'], ['van_kiep', 'Xuống. Lão quét mộ cuối dãy biết rõ hơn ta, nhưng hỏi thì lão chỉ quét.'], ['van_kiep', 'Muốn nhìn xa hơn thì tới Hư Không Chi Nhãn. Con mắt đó thấy cả những chỗ bia không ghi.']] }]
    },
    {
        id: 'sg_kiem_ta', loc: 'thien_kiem', npc: 'kiem_to', title: 'Kiếm Tà Đoạn Thiên', needs: [25, 1], reward: { hours: 10, goldRefs: 50 },
        intro: [['kiem_to', 'Có những kẻ học lỏm kiếm ý trên vách rồi đi chém người lấy đạo. Chúng gọi nhau là kiếm tu. Ta gọi chúng là tà.']],
        steps: [{ evil: { loc: 'thien_kiem', bands: 2, label: 'Diệt hai toán kiếm tà' }, say: [['kiem_to', 'Kiếm ý trên vách không dạy ai giết người. Kẻ học sai thì tự trả giá.']] }]
    },
    {
        id: 'sg_ma_dong', loc: 'hu_nhan', npc: 'duong_mi', title: 'Con Mắt Khép', needs: [26, 2], reward: { hours: 12, goldRefs: 60, treasure: true },
        intro: [['duong_mi', 'Hư Không Chi Nhãn có một mí mắt khép lại từ thượng cổ. Bên dưới mí ấy là thứ mà Thiên Đạo muốn không ai nhìn thấy.']],
        steps: [{ hidden: { loc: 'hu_nhan', label: 'Tìm chỗ mí mắt khép', clue: 'Nơi ánh nhìn của Hư Không không quét tới.' }, say: [['duong_mi', 'Ngươi nhìn thấy rồi. Từ giờ Thiên Đạo cũng sẽ nhìn ngươi lâu hơn một chút.']] }]
    }
];

SIDE_QUESTS.push(...FIELD_EVENT_QUESTS);
FIELD_EVENT_QUESTS.forEach(q => { QUEST_INDEX[q.id] = q; });

/* Chèn vào hồi truyện chính nơi truyện đã có giao tranh, bắt cóc, tà tu, phế tích */
const FIELD_EVENT_MAIN_STEPS = [
    {
        quest: 'mc2_1', before: s => s.hunt?.name === 'Thi Khôi',
        step: { rescue: { loc: 'tu_vong_coc', npc: 'de_tu_ngu', label: 'Lần dấu chân cứu đệ tử mất tích', foes: [{ name: 'Thi Khôi', kind: 'golem' }, { name: 'Độc Hạt Vương', kind: 'beast' }] }, say: [['de_tu_ngu', 'Chúng không giết đệ... chúng đợi trời tối để đưa đệ tới chỗ một người mặc áo đen. Người đó có thẻ bài Thanh Vân.']] }
    },
    {
        quest: 'mc3_1', before: s => s.hunt?.name === 'Âm Hồn Trấn Cổ',
        step: { explore: { loc: 'co_lac', n: 3, label: 'Tìm những chiếc trống cổ của Cổ Lạc', lore: ['Chiếc trống thứ nhất nằm trong miếu hoang, mặt da đã thủng nhưng vẫn rung khi gió thổi.', 'Chiếc trống thứ hai treo trên cây đa, dây buộc mới tinh, ai đó vừa treo nó lên.', 'Chiếc trống thứ ba vùi dưới giếng cạn. Dùi trống cắm bên cạnh còn dính sáp nến đen.'] }, say: [['to_dao', 'Ba chiếc trống, ba chỗ, cùng một loại sáp nến. Có kẻ đang gọi âm hồn theo lịch.']] }
    },
    {
        quest: 'mc3_2', at: 1,
        step: { evil: { loc: 'van_long', bands: 1, label: 'Chặn toán tà tu buôn lưu huỳnh' }, say: [['narr', 'Trong xe lưu huỳnh có một lệnh bài Thanh Vân bị bẻ đôi. Nửa còn lại khắc chữ "Phong".']] }
    },
    {
        quest: 'm06', before: s => s.boss === 'lang_phong_2',
        step: { defend: { loc: 'thanh_van', waves: 4, label: 'Giữ sơn môn Thanh Vân', structure: 'gate', foes: [{ name: 'Ma Binh Vực Sâu', kind: 'demon' }, { name: 'Hắc Bào Đệ Tử', kind: 'human' }] }, say: [['to_dao', 'Cổng còn đứng! Lăng Phong lên đỉnh rồi, đệ đi đi, ở đây có ta.']] }
    },
    {
        quest: 'mc6_1', at: 'end',
        step: { defend: { loc: 'ma_uyen', waves: 4, label: 'Chặn quân tiên phong ở miệng vực', structure: 'pillar' }, say: [['to_dao', 'Cột trấn vực còn nguyên. Chúng sẽ phải đợi thêm trăm năm nữa.']] }
    },
    {
        quest: 'mc11_0', before: s => s.hunt?.name === 'Thư Linh',
        step: { puzzle: { loc: 'thai_ho', mode: 'runes', label: 'Mở kệ niêm phong tầng chín', order: ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu'], clue: 'Kệ sách theo thứ tự can, như sổ thuế của Thiên Đình.' }, say: [['narr', 'Kệ niêm phong trượt sang một bên. Tầng chín tối và lạnh, thư linh bắt đầu thức dậy.']] }
    },
    {
        quest: 'mc15_1', at: 1,
        step: { capture: { loc: 'dong_thien_mon', points: 3, label: 'Chiếm các trạm gác Đông Thiên Môn' }, say: [['van_nguyet', 'Ba trạm đã về tay ta. Tàn quân trong cổng giờ như cá trong chậu.']] }
    },
    {
        quest: 'm16', before: s => s.boss === 'nam_mon',
        step: { siege: { loc: 'nam_thien_mon', label: 'Công phá Nam Thiên Môn', towers: 4, points: 3, start: [['van_nguyet', 'Tiên nô bám cổng, Tán Tiên Minh lo tháp canh. Ngươi đi trước, cả Tiên Giới đang nhìn.']] }, say: [['tien_lai', 'Cổng thủng rồi! Lão già này còn sống để thấy cảnh này.']] }
    }
];

FIELD_EVENT_MAIN_STEPS.forEach(({ quest, before, at, step }) => {
    const q = QUEST_INDEX[quest];
    if (!q) return;
    const steps = q.steps;
    let i = before ? steps.findIndex(before) : at === 'end' ? steps.length : at;
    if (i < 0) i = steps.length;
    steps.splice(i, 0, step);
});
