/* ===========================================================
   TUYẾN "SỔ KIẾP" — chuyện của những người chịu sét và những người bị sét của kẻ khác đánh trúng.
   Tự chọn: không làm vẫn đột phá bình thường. Định dạng nhịp ở questchain.js, luật chỗ ngồi ở dokiep.js.
   Lời thoại nhìn vào cách ngươi từng độ kiếp: kiep_pha (mặc nhà người ta sập), kiep_ganh (gánh sét thay), kiep_sua (đã dựng lại).
   dk1–dk5 ở Phàm Giới nối nhau; dk6 mở thẳng ở Yêu Hà cho người đã phi thăng, dk7–dk9 nối tiếp.
=========================================================== */
Object.assign(NPCS, {
    moc_loi: { name: 'Mộc Lôi Ông', title: 'Người chép Sổ Kiếp', look: NPC_LOOK('m', 0, '#d8d4cc', '#4a4238', { beard: true, weapon: 'staff', weaponColor: '#6b5a44', eyes: '#c9c9d6' }) },
    tieu_dien: { name: 'Tiểu Điện', title: 'Đứa trẻ sót lại ở Trúc Khê', look: NPC_LOOK('f', 2, '#2a2a3a', '#4f6d9a', { weapon: 'staff', weaponColor: '#8fd3ff', eyes: '#3a6aa8' }) },
    han_truc: { name: 'Hàn Trúc Sinh', title: 'Ẩn sĩ Băng Phong Cốc', look: NPC_LOOK('m', 3, '#8a8f98', '#5f7480', { beard: true, weapon: 'sword', weaponColor: '#bfe9ff' }) },
    thoi_loi: { name: 'Thôi Lôi', title: 'Điểm bạ Lôi Phủ', look: NPC_LOOK('m', 5, '#1b1b22', '#3a4f86', { crown: 'guan', weapon: 'fan', weaponColor: '#c9b27a' }) }
});

Object.assign(NPC_VOICES, {
    moc_loi: {
        up: ['Chưa tới lượt ngươi đâu. Tới lượt thì tóc gáy tự biết.'],
        even: ['Ngươi với lão ngang nhau. Khác là lão rớt rồi.'],
        down: ['{me} à... Tên ngươi lão chưa chép. Mong là khỏi phải chép.'],
        area: 'Chỗ nào có cây cháy một nửa thì chỗ đó từng có người ngồi. Lão đi tìm mấy cái cây đó.'
    },
    tieu_dien: {
        up: ['Ta không sợ sét. Ta sợ người gọi sét.'],
        even: ['Ngang nhau rồi đó. Lúc ngươi độ kiếp nhớ gọi ta, ta biết đứng chỗ nào.'],
        down: ['Ngươi lên tới {me} mà vẫn ngoái lại nhìn xem có ai đứng gần không. Ta thấy hết.'],
        area: 'Trước khi mưa, tay ta tê. Ông bảo đó là quà. Ta thì chưa thấy nó giống quà.'
    },
    han_truc: {
        up: ['Ngồi xuống chỗ nào thì nhìn quanh chỗ đó trước.'],
        even: ['Đạo hữu cũng từng qua kiếp. Vậy khỏi nói nhiều.'],
        down: ['{me}... Lúc ta ở bậc đó, ta đã không nhìn quanh.'],
        area: 'Ở đây không có ai. Ta chọn chỗ này vì vậy.'
    },
    thoi_loi: {
        up: ['Tên gì, bậc nào, ngồi đâu? Trả lời cho gọn, sau lưng còn người.'],
        even: ['Đồng cấp thì cũng phải lấy số.'],
        down: ['Bẩm {me}, sổ của ngài ở ngăn riêng. Không cần xếp hàng.'],
        area: 'Lôi Phủ giữ sổ chứ không giữ sét. Nhiều người nhầm chỗ đó, bọn ta cũng ít khi đính chính.'
    }
});

const KIEP_FOE = (name, kind = 'spirit') => ({ name, kind });

const KIEP_QUESTS = [
    /* ================= PHÀM GIỚI ================= */
    {
        id: 'dk1', loc: 'thanh_thuy', npc: 'moc_loi', title: 'Cây Cháy Đầu Làng', needs: [0, 2], reward: { hours: 5, goldRefs: 8 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ông gọi rồi. Lần sau ta đi nhanh hơn ngươi cho coi.' },
        premise: 'Đầu làng Thanh Thủy có cây hòe cháy một nửa, nửa kia vẫn ra lá. Một ông lão mù ngồi dưới gốc, chép tên vào sổ.',
        intro: [['narr', 'Ông lão mù sờ lên vết cháy trên thân cây, rồi cúi xuống viết. Nét chữ thẳng tắp.'], ['moc_loi', 'Ai đó đứng che nắng của lão. Bước sang bên, hoặc ngồi xuống. Đứng thì mỏi.'], ['me', 'Lão nhân gia chép gì vậy?'], ['moc_loi', 'Tên người. Cây này cháy ba mươi năm trước. Lão mới tìm ra người ngồi dưới nó tên gì.']],
        beats: [
            { talk: 'moc_loi', loc: 'thanh_thuy', why: 'Ông lão mù ngồi dưới cây hòe cháy', sum: 'Mộc Lôi Ông chép tên những người chịu kiếp không qua.', say: [['moc_loi', 'Lên đủ bậc thì trời gọi tên. Người qua được thì cả thiên hạ biết. Người không qua thì còn mỗi cái cây.'], ['me', 'Vậy lão chép cho ai đọc?'], ['moc_loi', 'Cho cái cây. Nó đứng một mình lâu rồi.'], ['moc_loi', 'Con bé kia lại chạy đi đâu rồi. Nó ngửi thấy mùi sét là đi. Ngươi trẻ, chạy giùm lão một chuyến.']] },
            { fight: { hunt: { loc: 'thanh_thuy', name: 'Sói Đói', n: 3 } }, join: true, why: 'Tiểu Điện bị sói vây ngoài bìa làng', lead: 'Ta tự lo được! ...Con bên phải thì ngươi lo.', sum: 'Đuổi bầy sói, tìm được Tiểu Điện.', say: [['tieu_dien', 'Sói không cắn ta đâu. Lông nó dựng hết lên là nó lùi. Nhưng ba con thì hơi nhiều.'], ['narr', 'Tay con bé có vết sẹo hình cành cây, từ cổ tay lên tới vai. Chạm vào thì tê nhẹ.']] },
            { arrive: 'thanh_thuy', talk: 'moc_loi', why: 'Đưa Tiểu Điện về cho ông', lead: 'Về thôi. Đừng nói với ông là có ba con.', sum: 'Đưa Tiểu Điện về gốc hòe.', say: [['moc_loi', 'Ba con sói. Lão mù chứ không điếc.'], ['moc_loi', 'Ngươi rồi cũng tới ngày bị gọi tên. Lão dặn trước một câu: ngồi đâu trời cũng tìm ra. Mỗi kiếp có một chỗ đất chịu được nó, tới đúng chỗ thì nhẹ hơn. Không tới được thì tìm chỗ vắng.'], ['tieu_dien', 'Đừng ngồi giữa làng.'], ['narr', 'Con bé nói câu đó mà không nhìn ngươi.']] }
        ]
    },
    {
        id: 'dk2', after: 'dk1', loc: 'van_long', npc: 'moc_loi', title: 'Sổ Người Rớt Kiếp', needs: [2, 0], reward: { hours: 9, goldRefs: 12 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ta mang sổ về trước. Ông sốt ruột lắm mà không nói.' },
        premise: 'Mộc Lôi Ông nhờ tìm ba cái tên còn thiếu. Cả ba đều kết đan trượt ở Tử Vong Cốc trong một mùa đông.',
        intro: [['narr', 'Một tờ giấy gấp tư kẹp dưới chén trà của ngươi. Chữ thẳng tắp: "Lão ở chợ Vân Long. Có việc cần người sáng mắt."']],
        beats: [
            { talk: 'moc_loi', loc: 'van_long', why: 'Ông lão chờ ở chợ Vân Long', sum: 'Ba người trượt kiếp ở Tử Vong Cốc còn chưa có tên.', say: [['moc_loi', 'Ba người, cùng một tông, cùng một mùa đông. Trưởng lão của họ báo là "đi xa". Lão không thích hai chữ đó.'], ['me', 'Vậy họ đi đâu?'], ['moc_loi', 'Tử Vong Cốc. Chỗ không ai thèm tới, nên cũng chẳng ai hỏi.'], ['tieu_dien', 'Ta đi cùng. Chỗ nào từng có sét, tay ta biết.']] },
            { goto: 'tu_vong_coc', join: true, why: 'Tìm chỗ ba người đã ngồi', lead: 'Tay ta bắt đầu tê rồi. Gần thôi.', here: 'Ở đây. Đá chảy thành thủy tinh kìa.', sum: 'Tìm thấy ba vòng đá chảy trong cốc.', say: [['narr', 'Ba vòng tròn cháy đen nằm sát nhau, gần tới mức vòng này đè lên vòng kia.'], ['tieu_dien', 'Ai cho họ ngồi gần nhau vậy? Người này chịu sét thì người kia ăn theo. Càng đông càng nặng.']] },
            { fight: { hunt: { loc: 'tu_vong_coc', name: 'Thi Khôi', n: 5 } }, why: 'Thi khôi mò tới chỗ đất cháy', lead: 'Chúng mặc áo cùng một tông... cẩn thận!', sum: 'Dẹp thi khôi, nhặt được ba tấm thẻ tên.', say: [['narr', 'Trong ngực áo ba cái xác có ba tấm thẻ gỗ. Mặt sau cùng khắc một dòng: "Trưởng lão bảo ngồi chung cho đỡ tốn trận pháp."'], ['tieu_dien', 'Nét khắc run lắm. Khắc lúc trời đã có sấm rồi.']] },
            {
                choice: {
                    prompt: 'Tiểu Điện cầm ba tấm thẻ: "Tông họ vẫn còn đó. Đem trả thì họ biết ta biết. Chép vào sổ thôi thì họ vẫn dạy người sau ngồi chung."',
                    options: [
                        { text: 'Mang thẻ tới trước sơn môn họ, đọc tên lên', flag: 'dk_doc_ten', rep: { tan_tu: 4 }, say: [['tieu_dien', 'Ta đọc cho. Giọng ta to.'], ['me', 'Người ta đuổi thì sao?'], ['tieu_dien', 'Đuổi cũng đọc. Có ba cái tên thôi, đọc nhanh lắm.']] },
                        { text: 'Chép tên vào sổ, chôn thẻ tại đây', flag: 'dk_chon_the', say: [['tieu_dien', 'Ừ. Ít ra họ được nằm riêng ra.'], ['narr', 'Ba nấm đất cách nhau đúng mười bước. Con bé đo bằng chân, đo hai lần.'], ['tieu_dien', 'Giờ thì không ai phải chịu sét của ai nữa.']] }
                    ]
                },
                loc: 'tu_vong_coc', short: 'ba tấm thẻ tên', why: 'Ba cái tên đã tìm thấy', sum: 'Quyết định với ba tấm thẻ.'
            },
            { arrive: 'van_long', talk: 'moc_loi', why: 'Đọc ba cái tên cho ông chép', lead: 'Đi nào. Ta nhớ thuộc cả ba tên rồi.', sum: 'Ba cái tên đã vào sổ.', say: [['narr', 'Ông lão viết chậm. Viết xong thì thổi cho mực khô, rồi gấp sổ lại bằng cả hai tay.'], ['moc_loi', 'Người đứng trong vòng kiếp của kẻ khác thì sét nặng thêm cho cả hai. Ai cũng biết. Biết mà vẫn bảo người ta ngồi chung, vì trận pháp tốn tiền.'], ['me', 'Lão không giận à?'], ['moc_loi', 'Giận thì chữ xấu. Chép xong lão mới giận.']], sayIf: [{ flag: 'dk_doc_ten', say: [['narr', 'Ông lão viết chậm. Viết xong thì thổi cho mực khô, rồi gấp sổ lại bằng cả hai tay.'], ['tieu_dien', 'Hôm đó cả sơn môn ra nghe. Không ai cãi câu nào. Có một ông già cởi mũ xuống.'], ['moc_loi', 'Rồi ông già đó có đội mũ lại không?'], ['tieu_dien', 'Lúc con đi vẫn còn cầm trên tay.']] }] }
        ]
    },
    {
        id: 'dk3', after: 'dk2', loc: 'thanh_van', npc: 'moc_loi', title: 'Làng Không Còn Tên', needs: [4, 0], reward: { hours: 14, goldRefs: 16 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ta muốn ở một mình một lúc. Không sao đâu.' },
        premise: 'Trúc Khê từng là một làng nhỏ bên Vạn Mộc Lâm. Mười bốn năm trước có người ngồi độ kiếp giữa làng. Tiểu Điện là đứa duy nhất còn thở.',
        intro: [['narr', 'Lần này thư không có chữ, chỉ có một mẩu than gói trong lá tre.'], ['narr', 'Người đưa thư nói: ông lão chờ ở Thanh Vân, còn con bé thì không chịu nói gì từ hôm qua.']],
        beats: [
            { talk: 'moc_loi', loc: 'thanh_van', why: 'Ông lão tìm ra người đã đốt Trúc Khê', sum: 'Mộc Lôi Ông biết ai đã độ kiếp giữa làng Trúc Khê.', say: [['moc_loi', 'Mười bốn năm lão tìm cái tên này. Hôm qua lão chép được. Chép xong thì tay lão không viết tiếp được nữa.'], ['moc_loi', 'Con bé có quyền biết. Nhưng nó mới mười sáu. Ngươi đi với nó.'], ['me', 'Người đó là ai?'], ['moc_loi', 'Một người ai cũng kính. Kiếm giỏi, nói ít, chưa từng hại ai. Trừ hôm đó.']], sayIf: [{ flag: 'kiep_pha', say: [['moc_loi', 'Mười bốn năm lão tìm cái tên này. Hôm qua lão chép được, rồi tay lão không viết tiếp được nữa.'], ['moc_loi', 'Con bé có quyền biết. Nhưng nó mới mười sáu. Ngươi đi với nó.'], ['narr', 'Ông lão im một lúc.'], ['moc_loi', 'Lão nghe nói ngươi cũng từng ngồi giữa chỗ người ta ở. Vậy đi chuyến này càng phải.']] }, { flag: 'kiep_ganh', say: [['moc_loi', 'Mười bốn năm lão tìm cái tên này. Hôm qua lão chép được, rồi tay lão không viết tiếp được nữa.'], ['moc_loi', 'Con bé có quyền biết. Nhưng nó mới mười sáu. Ngươi đi với nó.'], ['moc_loi', 'Lão nghe nói có lần ngươi kéo sét về mình để giữ mái nhà người lạ. Lão ghi vào sổ khác. Cuốn đó mỏng lắm.'], ['me', 'Cuốn mỏng thì dễ giữ.']] }] },
            { goto: 'vu_moc_lam', join: true, why: 'Trúc Khê nằm ở bìa rừng', lead: 'Ta biết đường. Nhắm mắt cũng biết.', here: 'Chỗ này là giếng. Chỗ kia là nhà ta.', sum: 'Tới nền làng Trúc Khê, chỉ còn đất đen.', say: [['narr', 'Không còn nhà. Chỉ có một khoảng đất đen tròn vành vạnh, mười bốn năm cỏ chưa mọc lại.'], ['tieu_dien', 'Mẹ bảo hôm đó có người lạ xin ngồi nhờ một buổi. Mẹ còn mang nước ra cho người ta.']] },
            { fight: { survive: { loc: 'vu_moc_lam', seconds: 35, label: 'Tàn lôi dưới nền làng trỗi dậy', foes: [KIEP_FOE('Tàn Lôi Trúc Khê'), KIEP_FOE('Tro Ảnh')], start: [['tieu_dien', 'Tay ta... tê quá. Dưới đất còn cái gì đó chưa đi!']] } }, why: 'Sét cũ còn kẹt dưới nền làng', lead: 'Đừng đánh mạnh quá. Mấy cái bóng đó mặc áo người làng ta.', sum: 'Tàn lôi dưới nền làng tan hết.', say: [['narr', 'Tia cuối cùng chui vào vết sẹo trên tay con bé rồi tắt. Đất dưới chân nguội đi.'], ['tieu_dien', 'Lần này nó xin rồi mới vào. Hồi đó nó có xin đâu.']] },
            { talk: 'han_truc', loc: 'bang_phong', why: 'Người đốt làng đang ở ẩn trong Băng Phong Cốc', lead: 'Ông ta tên Hàn Trúc Sinh. Ta tập nói cái tên đó cả đêm rồi.', sum: 'Hàn Trúc Sinh nhận là mình.', say: [['han_truc', 'Ta biết sẽ có người tới. Ta ngồi đây mười bốn năm để chờ, và mỗi năm đều mong là năm sau.'], ['han_truc', 'Kiếp tới sớm hơn ta tính ba ngày. Ta nghĩ mình chịu được, sét sẽ không lan. Ta nghĩ sai. Ta sống, còn họ thì không.'], ['tieu_dien', 'Mẹ ta mang nước cho ông.'], ['han_truc', 'Ta còn giữ cái bát.']] },
            {
                choice: {
                    prompt: 'Hàn Trúc Sinh đặt kiếm xuống tuyết, đẩy chuôi về phía Tiểu Điện. Con bé không cầm. Nó quay sang nhìn ngươi.',
                    options: [
                        { text: '"Tên ông ta phải ghi vào sổ, đọc cho cả thiên hạ nghe."', flag: 'dk_han_to', rep: { tan_tu: 3 }, say: [['han_truc', 'Được. Ta tự đọc.'], ['tieu_dien', 'Ta không muốn ông chết. Ta muốn ai cũng biết.'], ['narr', 'Tuyết phủ dần lên lưỡi kiếm. Không ai cúi xuống nhặt.']] },
                        { text: '"Bắt ông ta về dựng lại Trúc Khê, từng căn một."', flag: 'dk_han_dung', say: [['tieu_dien', 'Hai mươi ba căn. Ta nhớ cửa nhà nào quay hướng nào.'], ['han_truc', 'Ta làm. Làm tới khi nào con bảo đủ.'], ['tieu_dien', 'Đào cái giếng trước. Thợ cũng phải uống nước.']] },
                        { text: 'Để Tiểu Điện tự quyết, không nói gì', flag: 'dk_han_tuy', say: [['narr', 'Con bé đứng rất lâu. Rồi nó cầm cái bát sứt lên, bỏ vào ngực áo, và quay lưng đi.'], ['tieu_dien', 'Ông cứ ngồi đây đi. Vậy là đủ lạnh rồi.'], ['han_truc', 'Cái bát đó... ngày nào ta cũng rửa.']] }
                    ]
                },
                loc: 'bang_phong', short: 'Hàn Trúc Sinh', why: 'Người đốt làng đặt kiếm xuống', sum: 'Chuyện Trúc Khê có một cái kết.'
            },
            { arrive: 'thanh_van', talk: 'moc_loi', why: 'Báo lại với ông lão', lead: 'Về đi. Ta đói.', sum: 'Tiểu Điện về lại bên ông.', say: [['moc_loi', 'Con bé ăn hai bát cơm. Vậy là ổn.'], ['me', 'Nó có khóc không?'], ['moc_loi', 'Có. Lúc gắp miếng cá. Khóc xong thì ăn tiếp.'], ['moc_loi', 'Ngươi hỏi sao lão mù à? Lão rớt kiếp Kim Đan ngay giữa chợ. Không ai chết. Lão gánh hết phần sét đó vào mắt. Đó là việc duy nhất đời này lão làm đúng.']] }
        ],
        outroIf: [{ flag: 'dk3_lost', outro: [['narr', 'Tiểu Điện tự đi hết quãng đường tuyết. Con bé về tới nơi thì ngủ hai ngày liền.']] }]
    },
    {
        id: 'dk4', after: 'dk3', loc: 'van_long', npc: 'tieu_dien', title: 'Kẻ Bán Đất Độ Kiếp', needs: [5, 2], reward: { hours: 16, goldRefs: 18 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ta đi gỡ mấy tấm biển còn lại.' },
        premise: 'Có người đóng cọc quanh Xích Diệm Sơn, treo biển "Đất lành chịu kiếp", thu linh thạch từng canh giờ.',
        intro: [['tieu_dien', 'Ngươi ra đây xem cái này. Họ bán chỗ ngồi. Bán theo canh giờ, có vé.']],
        beats: [
            { talk: 'tieu_dien', loc: 'van_long', why: 'Tiểu Điện xé được một tấm vé', sum: 'Có kẻ thu tiền người tới độ kiếp ở Xích Diệm Sơn.', say: [['tieu_dien', 'Vé hạng nhất ngồi gần miệng lửa, hạng ba ngồi ngoài rào. Ai không có tiền thì về làng mà ngồi. Họ nói vậy thật, ta nghe tận tai.'], ['tieu_dien', 'Về làng mà ngồi. Ngươi hiểu câu đó nghĩa là gì mà.']] },
            { goto: 'xich_diem', join: true, why: 'Tới xem hàng rào', lead: 'Đi. Ta mang theo búa.', here: 'Đông thật. Người ta xếp hàng để bị sét đánh.', sum: 'Một hàng người chờ mua vé dưới chân núi.', say: [['narr', 'Một thanh niên ôm bụng ngồi bên đường, mặt trắng bệch. Kiếp sắp tới mà túi rỗng.'], ['narr', 'Người gác rào nói: "Không vé thì xuống núi. Dưới đó có thôn, đất rộng."']] },
            { fight: { evil: { loc: 'xich_diem', bands: 3, label: 'Đuổi bọn gác rào Lôi Phiếu Hội', foes: [KIEP_FOE('Lôi Phiếu Hội Đồ', 'human'), KIEP_FOE('Hỏa Khôi Gác Rào', 'golem')] } }, why: 'Lôi Phiếu Hội giữ đất bằng gậy', lead: 'Đứa nào cầm vé thì ta tha. Đứa nào cầm gậy thì không!', sum: 'Rào đổ, bọn gác chạy hết.', say: [['narr', 'Rào vừa đổ, thanh niên kia lết được vào trong. Đạo lôi đầu tiên giáng xuống đúng chỗ đất trống.']] },
            { fight: { defend: { loc: 'xich_diem', waves: 3, label: 'Giữ chỗ cho người đang chịu kiếp', structure: 'pillar', foes: [KIEP_FOE('Lôi Phiếu Hội Đồ', 'human'), KIEP_FOE('Hỏa Ma Bị Sét Gọi', 'demon')], start: [['tieu_dien', 'Hắn đang chịu kiếp, không đứng dậy được đâu! Đừng cho ai lại gần, càng đông sét càng nặng!']] } }, cmp: 'guard', why: 'Có người đang độ kiếp, bọn kia quay lại phá', sum: 'Người thanh niên chịu xong kiếp.', say: [['narr', 'Người thanh niên đứng dậy, chân còn run, cúi đầu rất thấp. Rồi hắn đi nhặt cọc rào, chất thành đống củi.']] },
            {
                choice: {
                    prompt: 'Trong lều của Lôi Phiếu Hội có một rương linh thạch và cuốn sổ ghi tên người đã mua vé.',
                    options: [
                        { text: 'Chia linh thạch lại theo sổ', flag: 'dk_tra_ve', rep: { tan_tu: 6 }, say: [['tieu_dien', 'Bốn trăm mười hai người. Ta đọc, ngươi đếm.']] },
                        { text: 'Dùng tiền đó dựng nhà trọ miễn phí cho người chờ kiếp', flag: 'dk_nha_tro', rep: { tan_tu: 4 }, say: [['tieu_dien', 'Có mái che, có cháo, và xa làng mười dặm. Được đó.']] },
                        { text: 'Giữ lại, coi như công', flag: 'dk_giu_tien', reward: { goldRefs: 20 }, say: [['tieu_dien', '...Ừ. Ngươi đánh mà. Ta về trước.']] }
                    ]
                },
                loc: 'xich_diem', short: 'rương linh thạch', why: 'Tiền vé còn nguyên trong lều', sum: 'Rương linh thạch của Lôi Phiếu Hội có chỗ đi.'
            },
            { arrive: 'van_long', talk: 'moc_loi', why: 'Về kể cho ông lão', lead: 'Về thôi. Ông thích nghe đoạn rào đổ.', sum: 'Ông lão ghi thêm một dòng.', say: [['moc_loi', 'Đất tốt thì trời để đó cho ai cũng ngồi được. Có người đóng cọc quanh rồi gọi là của mình.'], ['moc_loi', 'Lão nghe kẻ đứng sau Lôi Phiếu Hội nhận lệnh từ trên kia. Trên kia là đâu thì ngươi rồi cũng tới.']] }
        ]
    },
    {
        id: 'dk5', after: 'dk4', loc: 'phi_thang', npc: 'moc_loi', title: 'Đêm Tiểu Điện Bị Gọi Tên', needs: [7, 2], reward: { hours: 20, goldRefs: 22 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Lần sau gặp ở trên kia. Ta nói thật đó.' },
        premise: 'Tay Tiểu Điện tê suốt ba ngày không dứt. Trời gọi tên con bé sớm hơn mọi người tính.',
        intro: [['narr', 'Chữ trong thư lần đầu tiên xiên xẹo: "Nó tới kiếp rồi. Lão không giữ được một mình."']],
        beats: [
            { talk: 'moc_loi', loc: 'phi_thang', why: 'Ông lão chờ dưới Phi Thăng Đài', sum: 'Tiểu Điện sắp chịu kiếp.', say: [['moc_loi', 'Lôi Thú quanh đài đánh hơi thấy rồi. Chúng ăn người đang chịu kiếp, vì lúc đó người ta không đánh trả được.'], ['tieu_dien', 'Ta chọn chỗ này vì quanh đây không có làng. Ta đi vòng quanh ba lần để chắc.'], ['me', 'Sợ không?'], ['tieu_dien', 'Sợ chứ. Tay ta run từ nãy giờ, ngươi tưởng ta lạnh à?']] },
            { fight: { hunt: { loc: 'phi_thang', name: 'Lôi Thú', n: 6 } }, why: 'Dọn Lôi Thú quanh đài trước khi sét tới', lead: 'Ông ngồi xa ra. Xa nữa. Ông, con nói thật.', sum: 'Quanh đài đã trống.', say: [['tieu_dien', 'Ngươi đừng đứng gần quá. Ngươi vào vòng thì sét nặng thêm. Ngươi biết rồi mà.'], ['me', 'Ta đứng ngoài này. Cần gì thì gọi.']] },
            { fight: { defend: { loc: 'phi_thang', waves: 5, label: 'Giữ đài cho Tiểu Điện chịu kiếp', structure: 'pillar', foes: [KIEP_FOE('Lôi Thú Đói', 'beast'), KIEP_FOE('Lôi Ảnh')], start: [['tieu_dien', 'Nó tới rồi. Mẹ ơi. ...Không sao, ta ngồi vững.']] } }, why: 'Lôi Thú tràn lên đài', sum: 'Năm đợt Lôi Thú không con nào lên được tới đỉnh đài.', say: [['narr', 'Đạo lôi cuối cùng to bằng cả ngôi nhà. Nó giáng xuống, rồi dừng lại cách đỉnh đầu con bé một gang tay, và rẽ thành trăm nhánh nhỏ chui vào vết sẹo.'], ['tieu_dien', 'Nó... quen ta.']] },
            { arrive: 'phi_thang', talk: 'moc_loi', cmp: 'leave', why: 'Ông lão vẫn ngồi chỗ cũ', sum: 'Tiểu Điện qua kiếp, ông lão gấp sổ.', say: [['narr', 'Ông lão cầm bút sẵn từ đầu đêm. Trời sáng, mực trên ngòi đã khô.'], ['moc_loi', 'Trang này để trống. Lão già rồi, lần đầu thấy một trang trống đẹp như vậy.'], ['narr', 'Tiểu Điện ngủ gục bên chân ông, tóc cháy sém một nhúm, tay còn nắm vạt áo ông.'], ['moc_loi', 'Nó sắp đi trước ngươi. Lên trên đó thấy ai đứng một mình dưới mưa thì gọi nó một tiếng.']] }
        ]
    },

    /* ================= TIÊN GIỚI TRỞ LÊN ================= */
    {
        id: 'dk6', loc: 'yeu_ha', npc: 'tieu_dien', title: 'Lôi Phủ Điểm Danh', needs: [10, 0], reward: { hours: 14, goldRefs: 16 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ta ở lại bến. Người mới lên hay lạc ở khúc này.' },
        premise: 'Ở Tiên Giới, kiếp cũng có sổ. Lôi Phủ điểm danh từng người sắp độ kiếp, ai không nộp lễ thì sét nặng gấp đôi.',
        intro: [['narr', 'Một nữ tu đứng một mình dưới mưa ở bến Yêu Hà. Vết sẹo hình cành cây chạy dọc cánh tay, sáng lên theo từng tiếng sấm.']],
        beats: [
            { talk: 'tieu_dien', loc: 'yeu_ha', why: 'Người đứng dưới mưa ở bến', sum: 'Tiểu Điện kể chuyện Lôi Phủ thu lễ.', say: [['tieu_dien', 'Ở đây người ta nộp lễ để được sét nhẹ. Ai không nộp, phần sét người khác bớt được dồn hết sang đầu mình. Sét có tăng có giảm gì đâu, chỉ là chuyển chỗ.'], ['me', 'Ai thu lễ?'], ['tieu_dien', 'Lôi Phủ. Có sổ, có số thứ tự, có cả hàng riêng cho người nộp nhiều.'], ['me', 'Vậy cô đứng đây làm gì?']], sayIf: [{ flag: 'done:dk5', say: [['tieu_dien', 'Ông bảo ngươi sẽ gọi ta một tiếng. Ngươi chưa gọi, ta nhìn thấy trước rồi. Tính là ta thắng.'], ['me', 'Đứng một mình dưới mưa thật này.'], ['tieu_dien', 'Ở đây ai nộp lễ cho Lôi Phủ thì sét nhẹ. Ai không nộp thì phần sét người khác bớt được dồn hết sang đầu mình.'], ['tieu_dien', 'Viên điểm bạ sắp đi ngang. Ta muốn xem cuốn sổ của họ dày cỡ nào.']] }, { flag: 'kiep_pha', say: [['tieu_dien', 'Bến này có người kể chuyện ngươi ngồi độ kiếp giữa nhà họ. Ta không hỏi. Ngươi tự biết ta sẽ nghĩ gì.'], ['me', '...Ta không cãi.'], ['tieu_dien', 'Ở đây ai nộp lễ cho Lôi Phủ thì sét nhẹ. Ai không nộp thì phần sét người khác bớt được dồn hết sang đầu mình.'], ['tieu_dien', 'Viên điểm bạ sắp đi ngang. Muốn làm việc gì cho đúng thì đứng lại đây với ta.']] }, { flag: 'kiep_sua', say: [['tieu_dien', 'Nghe nói ngươi quay lại lợp ngói cho người ta. Lệch cả hàng. Vậy mà họ kể mãi.'], ['me', 'Lệch có ba viên.'], ['tieu_dien', 'Ở đây ai nộp lễ cho Lôi Phủ thì sét nhẹ. Ai không nộp thì phần sét người khác bớt được dồn hết sang đầu mình.'], ['tieu_dien', 'Viên điểm bạ sắp đi ngang. Ta muốn xem cuốn sổ của họ dày cỡ nào.']] }] },
            { fight: { rescue: { loc: 'yeu_ha', npc: 'thoi_loi', label: 'Kéo viên điểm bạ ra khỏi đám người nổi giận', foes: [KIEP_FOE('Tán Tiên Bị Dồn Sét', 'human'), KIEP_FOE('Lôi Phủ Sai Dịch', 'human')], start: [['thoi_loi', 'Ta chỉ giữ sổ! Ta chỉ giữ sổ thôi!']] } }, join: true, why: 'Người bị dồn sét vây viên điểm bạ', lead: 'Đánh chết hắn thì mất luôn cuốn sổ. Kéo hắn ra đã!', sum: 'Cứu được Thôi Lôi cùng cuốn sổ điểm danh.', say: [['thoi_loi', 'Các người tưởng ta muốn à? Ta cũng từng bị dồn sét. Ta vào Lôi Phủ để khỏi bị lần hai.'], ['tieu_dien', 'Vậy trong sổ có tên ngươi không?']] },
            {
                choice: {
                    prompt: 'Thôi Lôi ôm chặt cuốn sổ: "Mất sổ thì ta chết. Nhưng trong này đủ bằng chứng ai nộp bao nhiêu, ai bị dồn bao nhiêu."',
                    options: [
                        { text: 'Chép lại một bản, trả hắn bản gốc', flag: 'dk_chep_so', say: [['thoi_loi', 'Chép nhanh lên. Giờ Tuất ta phải về nộp.'], ['tieu_dien', 'Ta học chép sổ từ nhỏ. Đưa đây.'], ['narr', 'Nàng chép nhanh, nét chữ thẳng tắp. Thôi Lôi nhìn một lúc rồi thôi giục.']] },
                        { text: 'Đốt sổ ngay tại bến cho mọi người thấy', flag: 'dk_dot_so', rep: { yeu_toc: 4, thien_dinh: -4 }, say: [['narr', 'Lửa bén vào mép giấy. Cả bến im phăng phắc, rồi có người bật khóc.'], ['thoi_loi', 'Vậy là hôm nay không ai có tên. Cũng... cũng tốt.'], ['tieu_dien', 'Mưa làm tro nhão hết rồi. Khỏi ai ghép lại được.']] }
                    ]
                },
                loc: 'yeu_ha', short: 'cuốn sổ điểm danh', why: 'Cuốn sổ nằm trong tay Thôi Lôi', sum: 'Cuốn sổ Lôi Phủ đã đổi chủ.'
            },
            { arrive: 'yeu_ha', talk: 'yeu_ha_chu', why: 'Nói với người giữ bến', sum: 'Bích Lân cho người trông chỗ đất chịu kiếp dưới đáy sông.', say: [['yeu_ha_chu', 'Đáy sông này nước chảy vòng, sét xuống tới nơi thì yếu đi phân nửa. Bến ta không thu vé. Ai tới lượt thì xuống.'], ['yeu_ha_chu', 'Chỉ có một điều: ngồi dưới sông, đừng ngồi trên bờ. Trên bờ có trẻ con.'], ['me', 'Có chỗ này sao họ vẫn đi nộp lễ?'], ['yeu_ha_chu', 'Bến ta xấu, chịu kiếp xong chẳng có ai đứng xem. Nhiều người thà nộp tiền để được khổ ở chỗ đông.']] }
        ]
    },
    {
        id: 'dk7', after: 'dk6', loc: 'lang_tieu', npc: 'thoi_loi', title: 'Sét Có Giá', needs: [15, 0], reward: { hours: 16, goldRefs: 18 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ta cầm bản sao đi trước. Đừng để ai theo.' },
        premise: 'Thôi Lôi gửi thư: phần sét bớt cho người nộp lễ không chỉ dồn cho kẻ nghèo. Phần lớn đổ thẳng xuống Phàm Giới.',
        intro: [['narr', 'Thư viết trên mặt sau tờ điểm danh: "Ta tính lại sổ ba trăm năm. Thiếu một khoản. Khoản đó rơi xuống dưới. Ngươi quen ai ở Trúc Khê không?"']],
        beats: [
            { talk: 'thoi_loi', loc: 'lang_tieu', why: 'Thôi Lôi hẹn sau điện Lăng Tiêu', sum: 'Lôi Phủ đổ sét thừa xuống Phàm Giới.', say: [['thoi_loi', 'Đúng năm con bé kia mất làng, có một vị nộp lễ lớn. Kiếp ở Trúc Khê vì vậy tới sớm ba ngày, nặng gấp bốn. Người ngồi đó tưởng mình tính sai.'], ['narr', 'Tiểu Điện đứng sau cột, nghe hết. Nàng không nói gì, chỉ siết cái bát sứt trong tay áo.'], ['me', 'Vị nào nộp?'], ['thoi_loi', 'Sổ chỉ ghi "quý khách". Lễ đủ lớn thì được giấu tên.']], sayIf: [{ flag: 'dk_han_to', say: [['thoi_loi', 'Đúng năm con bé kia mất làng, có một vị nộp lễ lớn. Kiếp ở Trúc Khê vì vậy tới sớm ba ngày, nặng gấp bốn. Người ngồi đó tưởng mình tính sai.'], ['narr', 'Tiểu Điện bước ra từ sau cột. Nàng nghe hết rồi.'], ['tieu_dien', 'Ta bắt ông ấy đọc tên mình trước thiên hạ. Ông ấy đọc mà không cãi.'], ['me', 'Giờ có hai cái tên phải đọc.']] }, { flag: 'dk_han_dung', say: [['thoi_loi', 'Đúng năm con bé kia mất làng, có một vị nộp lễ lớn. Kiếp ở Trúc Khê vì vậy tới sớm ba ngày, nặng gấp bốn. Người ngồi đó tưởng mình tính sai.'], ['narr', 'Tiểu Điện bước ra từ sau cột. Nàng nghe hết rồi.'], ['tieu_dien', 'Ông ấy đang lợp căn thứ mười chín. Ta sẽ nói cho ông ấy biết. Rồi ông ấy vẫn sẽ lợp tiếp.'], ['me', 'Căn thứ mười chín là nhà ai?'], ['tieu_dien', 'Nhà ta. Cửa quay ra giếng.']] }] },
            { fight: { hunt: { loc: 'lang_tieu', name: 'Kim Giáp Tiên Tướng', n: 5 } }, join: true, why: 'Lính gác phát hiện sổ bị mang ra', lead: 'Ta giữ cửa sau. Ngươi giữ ta.', sum: 'Thoát khỏi lính gác Lăng Tiêu.', say: [['thoi_loi', 'Ta không về Lôi Phủ được nữa rồi. Lạ thật, thấy nhẹ cả người.'], ['tieu_dien', 'Khoan mừng. Tên ngươi vừa lên đầu danh sách của họ rồi đấy.']] },
            {
                choice: {
                    prompt: 'Trong tay các ngươi là ba trăm năm sổ sét. Thôi Lôi hỏi đem nó đi đâu.',
                    options: [
                        { text: 'Dán khắp Tiên Giới cho ai cũng đọc được', flag: 'dk_dan_so', rep: { tan_tien: 6, thien_dinh: -6 }, say: [['thoi_loi', 'Dán ngay bến Phi Thăng Trì. Người mới lên đọc trước khi bị đóng dấu.'], ['tieu_dien', 'Để ta dán. Dán cao lên, cho họ xé mỏi tay.'], ['me', 'Ba trăm năm thì phải mấy bức tường mới đủ?']] },
                        { text: 'Gửi cho Huyền Môn xử theo luật', flag: 'dk_gui_huyen_mon', rep: { huyen_mon: 5 }, say: [['tieu_dien', 'Luật thì chậm. Nhưng chậm mà ghi lại được thì ta chờ được. Ta quen chờ sổ rồi.'], ['me', 'Lỡ họ ém đi thì sao?'], ['tieu_dien', 'Thì còn bản chép của ta. Nhà ta có nghề.']] }
                    ]
                },
                loc: 'lang_tieu', short: 'ba trăm năm sổ sét', why: 'Sổ đã ra khỏi Lôi Phủ', sum: 'Sổ sét của Lôi Phủ không còn là chuyện kín.'
            },
            { arrive: 'yeu_ha', why: 'Về bến Yêu Hà', lead: 'Về bến thôi. Trên này sấm nghe giả quá.', sum: 'Tiểu Điện về lại bến.', say: [['tieu_dien', 'Mười mấy năm ta ghét một người. Giờ phải ghét cả một cái phủ. Mệt hơn, mà cũng dễ thở hơn.'], ['me', 'Vậy còn ông ấy?'], ['tieu_dien', 'Vẫn ghét. Mà ghét nhẹ tay hơn.']] }
        ]
    },
    {
        id: 'dk8', after: 'dk7', loc: 'loi_trach', npc: 'tieu_dien', title: 'Nơi Sét Về Nghỉ', needs: [19, 2], reward: { hours: 18, goldRefs: 20 },
        companion: { npc: 'tieu_dien', path: 'phap', bye: 'Ta nghe thêm một lúc nữa rồi về.' },
        premise: 'Mọi đạo lôi đánh xong đều chảy về Lôi Trạch. Dưới đáy đầm có tiếng người.',
        intro: [['tieu_dien', 'Tay ta tê từ hôm qua, mà trời thì quang. Nó gọi từ dưới đầm. Đi với ta không?']],
        beats: [
            { goto: 'loi_trach', join: true, why: 'Tiếng gọi từ đáy Lôi Trạch', lead: 'Đừng chạm vào nước vội.', here: 'Nghe thấy không? Nhiều tiếng lắm.', sum: 'Lôi Trạch giữ lại tiếng của người đã chịu kiếp.', say: [['narr', 'Mỗi tia sét dưới đầm mang theo một câu nói dở. "Mẹ ơi." "Chờ ta." "Thêm một đạo nữa thôi."'], ['me', 'Toàn câu nói dở.'], ['tieu_dien', 'Đang nói thì sét tới mà.']] },
            { fight: { hunt: { loc: 'loi_trach', name: 'Lôi Trạch Linh', n: 5 } }, why: 'Linh thể trong đầm nuốt những tiếng nói đó', lead: 'Chúng ăn tiếng người! Đuổi chúng ra!', sum: 'Lôi Trạch Linh lùi xa, tiếng nói rõ hơn.', say: [['narr', 'Một tia sét nhỏ bò tới cạnh ngọc giản của Tiểu Điện. Tiếng của nó là tiếng một người đàn bà: "Uống nước đi cháu, trời sắp mưa rồi."'], ['tieu_dien', '...Mẹ.']] },
            { fight: { gather: { loc: 'loi_trach', hours: 6, label: 'Ngồi nghe và chép lại từng tiếng' } }, why: 'Chép tiếng của họ trước khi tắt', sum: 'Chép kín bốn cuốn sổ.', say: [['narr', 'Hai người chép tới khi hết giấy, rồi chép lên tay áo.'], ['tieu_dien', 'Câu này nghe không rõ. Ta ghi là "không rõ". Không rõ cũng phải ghi.']], sayIf: [{ flag: 'dk_doc_ten', say: [['narr', 'Có ba giọng trẻ nói cùng lúc, tranh nhau: "Có người đọc tên bọn ta kìa!"'], ['tieu_dien', 'Từng đứa một thôi! Ta viết không kịp!']] }] },
            { talk: 'tieu_dien', loc: 'loi_trach', why: 'Trời gần sáng', sum: 'Tiểu Điện biết sét là gì.', say: [['tieu_dien', 'Ông nói đúng. Sét không giết ai để cho vui. Nó cân người ta, rồi nó nhớ. Chỉ có người mới đem nó đi bán.'], ['me', 'Còn câu của mẹ nàng, nàng có chép không?'], ['tieu_dien', 'Có. Câu đó mẹ nói với người ngồi nhờ hôm ấy. Ta sẽ mang về cho ông ta nghe.'], ['tieu_dien', 'Lần sau ngươi chịu kiếp, thử nghe xem. Nó nói gì đó trước khi đánh.']] }
        ]
    },
    {
        id: 'dk9', after: 'dk8', loc: 'vo_cuong', npc: 'moc_loi', title: 'Trang Cuối', needs: [23, 1], reward: { hours: 22, goldRefs: 24, gear: ['amulet', 3] },
        premise: 'Mộc Lôi Ông đã ngồi ở Vô Cương Khách Trạm từ lúc nào, bên cạnh là cuốn sổ dày bằng nửa cánh cửa. Còn đúng một trang.',
        intro: [['moc_loi', 'Ngồi xuống. Đứng thì mỏi. Lần đầu gặp lão cũng nói vậy, nhớ không?'], ['me', 'Lão làm sao lên được tới đây?'], ['moc_loi', 'Đi bộ. Người chép sổ thì đi đâu cũng phải tới, chỉ là hơi lâu.']],
        beats: [
            { talk: 'moc_loi', loc: 'vo_cuong', why: 'Ông lão chờ ở khách trạm', sum: 'Cuốn Sổ Kiếp còn đúng một trang.', say: [['moc_loi', 'Lão sắp hết mực, cũng sắp hết ngày. Trang cuối này lão định ghi tên lão. Kiếp Kim Đan năm đó, tính ra lão vẫn chưa qua.'], ['moc_loi', 'Nhưng trước khi ghi, lão muốn ngồi lại một lần. Ở chỗ vắng. Ngươi giữ người khỏi tới gần giùm.'], ['me', 'Sao lão chọn Vạn Giới Phế Tích?'], ['moc_loi', 'Chỗ đó sập sẵn rồi. Có sập thêm cũng không ai mất nhà.']] },
            { fight: { survive: { loc: 'van_gioi', seconds: 50, label: 'Giữ quanh chỗ ông lão chịu lại kiếp cũ', foes: [KIEP_FOE('Tàn Hồn Bị Sét Gọi'), KIEP_FOE('Thiên Đạo Khôi Lỗi', 'golem')], start: [['moc_loi', 'Đạo thứ nhất. Ha. Vẫn y như xưa, đau chỗ cũ.']] } }, why: 'Ông lão ngồi xuống giữa Vạn Giới Phế Tích', sum: 'Ông lão chịu xong đạo lôi còn thiếu.', say: [['narr', 'Sét tắt. Ông lão ngồi yên một lúc, rồi quay mặt đúng về phía ngươi.'], ['moc_loi', 'À. Thì ra mặt ngươi như vậy. Lão đoán sai cái mũi.']], sayIf: [{ flag: 'kiep_ganh', say: [['moc_loi', 'Người từng gánh sét thay kẻ khác, mắt nhìn khác thật. Lão tưởng chỉ có mình lão.'], ['narr', 'Ông lão đang nhìn thẳng vào ngươi. Ông chớp mắt mấy lần, rồi cười: "Lão đoán sai cái mũi."']] }] },
            {
                choice: {
                    prompt: 'Ông lão đưa cuốn sổ và cây bút cho ngươi: "Trang cuối. Ngươi ghi gì thì ghi."',
                    options: [
                        { text: 'Ghi tên làng Trúc Khê, đủ hai mươi ba nhà', flag: 'dk_ghi_truc_khe', say: [['moc_loi', 'Họ đâu có độ kiếp. ...Mà phải. Họ cũng chịu sét. Lão chép cả đời mà quên mất.'], ['narr', 'Hai mươi ba nhà, vừa khít một trang. Ông lão dùng đôi mắt mới đọc lại từng dòng.'], ['moc_loi', 'Có ghi cả nhà giữ giếng. Được.']] },
                        { text: 'Để trống, đưa sổ cho Tiểu Điện', flag: 'dk_de_trong', say: [['moc_loi', 'Trang trống đẹp nhất. Con bé đó sẽ giữ cho nó trống lâu hơn lão.'], ['me', 'Nàng hứa rồi à?'], ['moc_loi', 'Không hứa. Nó bảo để xem đã. Nó nói vậy là chắc.']] },
                        { text: 'Ghi tên mình', flag: 'dk_ghi_minh', say: [['moc_loi', 'Ngươi còn sống sờ sờ. ...Ghi trước để nhớ à? Được. Ai cũng nên nhớ mình có thể rớt.'], ['narr', 'Ông lão lấy lại cây bút, chấm một chấm nhỏ sau tên ngươi.'], ['moc_loi', 'Chấm vậy nghĩa là chưa xong.']] }
                    ]
                },
                loc: 'van_gioi', short: 'trang cuối của Sổ Kiếp', why: 'Trang cuối còn trống', sum: 'Trang cuối đã có người quyết.'
            },
            { arrive: 'vo_cuong', why: 'Đưa ông lão về khách trạm', sum: 'Sổ Kiếp khép lại.', say: [['narr', 'Ông lão gọi một bát mì, nhìn nó rất lâu trước khi ăn. "Hành màu xanh thật," ông nói.'], ['moc_loi', 'Đi đi. Lần tới trời gọi tên ngươi, nhớ nhìn quanh trước khi ngồi xuống.']] }
        ]
    }
];

KIEP_QUESTS.forEach(def => {
    def.loreFree = true;
    if (/^dk[1-5]$/.test(def.id)) def.crossWorld = true; /* đã nhận rồi thì phi thăng xong vẫn xuống làm nốt được */
    const old = SIDE_QUESTS.findIndex(q => q.id === def.id);
    if (old >= 0) SIDE_QUESTS.splice(old, 1, def);
    else SIDE_QUESTS.push(def);
    QUEST_INDEX[def.id] = def;
    if (typeof registerArcNpc === 'function') registerArcNpc(def.npc, def.loc);
    else if (LOCATION_NPCS[def.loc] && !LOCATION_NPCS[def.loc].includes(def.npc)) LOCATION_NPCS[def.loc].unshift(def.npc);
    if (typeof compileBeatQuest === 'function') compileBeatQuest(def);
});
