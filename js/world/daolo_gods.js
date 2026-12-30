/* ===========================================================
   THẦN MINH — người đời dưới cụm Thiên Cảnh (cảnh giới 22 tới 28) coi kẻ ở đó là các vị thần.
   Ba lớp, cho cả năm đường:
   1. WAY_GODS: lời gieo vào nhiệm vụ chính, từ lời lão quét lá tới lúc gặp "thần" thật ở Ngoại Vực.
      Khóa 'mã.bước' thêm vào cuối bước; 'mã.bước+n' chen sau n lời đầu.
   2. Nhiệm vụ dl_than_<đường>: chính ngươi bị người đời coi là thần.
   3. GOD_TALK: người đời không quen nói về thần khi ngươi còn thấp, và nói với ngươi khi ngươi đã thành thần.
   Tên hiện ra khớp core.js: dưới Đại Thánh là Thần Minh, Đại Thánh là Đại Đạo Chí Thượng, viên mãn mới là Thiên Cảnh.
=========================================================== */
const WAY_GODS = {
    mon: {
        'mc0_2.0+4': ['me|Lão ơi, trên trời có thần thật không?', 'mac|Có người ở xa. Ở xa quá thì người ta gọi là thần.'],
        'mc7_0.0': ['me|Bàn thờ dưới chân đài thờ ai vậy?', 'dai_su|Thờ các vị thần. Người ta bảo ai qua hết chín tầng trời thì được các ngài đón. Ta thắp hương ba trăm năm, chưa thấy ngài nào ghé.'],
        'mc9_2.1': ['dan_tien_khoang|Đêm nào hầm này cũng cầu thần. Cầu Thiên Đình thì bị roi, cầu Thần Minh thì chẳng ai cấm. Chắc vì các ngài có nghe đâu.'],
        'm17.0+3': ['tien_de|Ta từng thề trước Thần Minh là sẽ đóng cửa mỏ. Rồi có kẻ tới, bảo nó thay mặt các ngài. Ta quỳ xuống trước khi kịp hỏi tên.'],
        'm20.0': ['nguyen_thuy|Ta vẫn tưởng bản gốc ấy là lời Thần Minh. Thánh Nhân cũng phải có ai để cúi đầu chứ.'],
        'm21.1+5': ['me|Người dưới kia thề với các vị thần. Có phải họ không?', 'thai_thanh|Phải. Dưới kia gọi là thần, chúng ta gọi là Chí Thượng. Hai cái tên của cùng một sự không biết.'],
        'm22.2+5': ['me|Vậy các vị thần người ta thờ...', 'thai_thanh|Là những kẻ tu tới đó. Có kẻ từng là thợ rèn, có kẻ từng chăn trâu. Ta cũng thắp hương cho họ mười vạn năm. Giờ nghĩ lại vẫn thấy ngượng.'],
        'mc22_2.0+10': ['to_dao|À, đệ tử mới lập bàn thờ đệ ở sau điện. Bảo là đệ thành thần rồi. Ta dẹp hai lần, chúng dựng lại ba lần.'],
        'mc23_0.0+4': ['narr|Bàn bên có một ông lão đang cãi nhau vì thiếu nửa bát rượu. Ngươi nhận ra gương mặt ấy: pho tượng giữa chính điện Thanh Vân, người ta vẫn lạy trước mỗi kỳ thi.', 'me|...Đó là Thần Minh?', 'ly_khach|Đó là lão Trương. Nợ ta bảy trăm năm tiền rượu.', 'me|Cả đời ta lạy ông ấy.', 'ly_khach|Lạy thì lạy, có mất gì đâu. Ông ấy tu, ngươi tu, ông ấy đi trước. Thần là thế, hết rồi.'],
        'mc25_2.1+7': ['me|Dưới quê ta người ta cầu lão phù hộ cho kiếm khỏi gãy.', 'kiem_to|Ta nghe thấy chứ. Mỗi lần nghe là một lần ta mất ngủ. Ta có giữ được thanh nào đâu.'],
        'm29.0+5': ['me|Người dưới kia bảo trên các vị thần còn có ngài.', 'dao_to|Họ cầu ta, ta thì chẳng biết cầu ai. Cho nên ta mới đếm.'],
        'm38.1+3': ['me|Hồi nhỏ con hỏi lão trên trời có thần không.', 'mac|Lão bảo có người ở xa. Giờ con đi hết chỗ xa ấy rồi, có gặp thần không?', 'me|Toàn gặp người.']
    },
    an: {
        'mc0_2.0': ['mac|Người ta thường xin gặp thần. Con thì xin gặp chỗ không có ai.', 'me|Có thần thật hả lão?', 'mac|Có người ở xa. Họ cũng chỉ xin yên như con thôi, mà có được đâu.'],
        'mc5_0.0': ['to_dao|Có bà cụ thắp hương ngay cổng, bảo núi này có thần ngủ. Ta giải thích mãi, bà gật, rồi thắp thêm một nén.'],
        'mc9_1.0': ['tien_lai|Tối nào lão cũng cầu Thần Minh. Các ngài ở cao lắm, chắc đang ngồi yên như con vậy.', 'narr|Lão nói thật lòng. Ngươi thì nghĩ: nếu các ngài ngồi yên được, thì các ngài có nghe thấy roi không?'],
        'mc12_1.0': ['dao_tri_mau|Ta cầu Thần Minh ba trăm năm. Các ngài im lặng. Ta bèn cho im lặng là cao quý, và học theo.'],
        'm17.0+3': ['tien_de|Kẻ đặt ta xuống nói nó thay mặt Thần Minh. Ta tin, vì thần thì phải như thế: không thấy mặt, không trả lời.'],
        'm20.0+1': ['nguyen_thuy|Ta từng nghĩ thần để trống chỗ ấy là để thử lòng tin của ta.'],
        'm21.1': ['me|Dưới kia gọi họ là thần.', 'thai_thanh|Ừ. Người ta cầu, họ ngồi yên. Người ta khóc, họ ngồi yên. Lâu ngày người ta kết luận: ngồi yên được thế thì chắc là thần.', 'narr|Ngươi thấy lạnh sống lưng. Ngươi biết rõ cách ngồi ấy.'],
        'm22.2+1': ['thai_thanh|Các vị thần cũng chỉ là người tu tới Thiên Cảnh, ngồi xuống, và nghe thấy hết. Ta hỏi một vị sao không giúp. Ông ấy bảo: "Giúp một người thì vạn người kia gọi to hơn."'],
        'mc22_2.0': ['to_dao|Dưới chân núi có miếu thờ đệ rồi. Tượng to lắm, mắt trợn. Ta đi ngang còn không nhận ra.'],
        'mc23_0.0+1': ['narr|Quanh ngươi có chừng chục người, mỗi người một bàn trong góc, ai cũng quay mặt vào tường. Ngươi nhận ra vài người: tượng của họ đứng trong mọi ngôi miếu dưới kia.', 'me|Các vị thần?', 'ly_khach|Khách quen. Ngồi đây cho khỏi phải nghe người ta cầu. Tiếng cầu lên tới đây vẫn rõ, nên họ gọi rượu.', 'me|Họ nghe thấy hết à?', 'ly_khach|Hết. Đấy, thần đấy. Cũng là người tu tới nơi, rồi chọn cái góc.'],
        'mc23_2.0+2': ['me|Ở quê con có miếu thờ lão.', 'thai_so|Ta biết. Có bà cụ cầu cho cháu khỏi bệnh, bốn mươi năm trước. Ta ngồi yên. Đứa bé mất rồi. Ngươi hỏi thần nhớ gì, thần nhớ mỗi chuyện đó.'],
        'm29.0+3': ['dao_to|Người ta cầu thần, thần không đáp, thế là họ cầu người trên cả thần. Tới ta là hết chỗ chuyển. Ta nhận đủ, ghi sổ, và không biết phải làm gì.'],
        'm38.1+3': ['me|Lão từng bảo thần là người ở xa.', 'mac|Ừ. Lúc ấy lão xa nhất. Người ta cầu lão nhiều nhất. Thế nên lão mới dọn về gần.']
    },
    sat: {
        'mc0_2.0+3': ['me|Người bị giết có lên trời kể tội với thần không lão?', 'mac|Kể chứ. Chỉ có điều thần ở xa, nghe được câu cuối cùng thì chuyện xong lâu rồi.'],
        'mc2_0.0': ['sat_doan|Trước khi chém, ta hay bảo người ta khấn thần. Họ khấn, ta đợi. Bốn mươi năm chưa lần nào có ai xuống can.'],
        'mc9_1.0': ['tien_lai|Dưới này ai cũng thề có Thần Minh chứng giám. Đốc công cũng thề. Đánh xong là thề.'],
        'm17.0': ['tien_de|Kẻ kia bảo nó thay mặt Thần Minh ban cho ta quyền giết. Giết mà có thần cho phép thì nhẹ tay hẳn. Ngươi có thử chưa?', 'me|Chưa. Tay ta vẫn nặng.'],
        'm20.0': ['nguyen_thuy|Ta đã đinh ninh phần viết thêm là ý thần. Thần bảo giết thì ta chép là giết.'],
        'm21.1': ['me|Dưới kia gọi họ là thần, thề trước mặt họ rồi mới chém nhau.', 'thai_thanh|Họ biết. Có kẻ thích thế. Có kẻ bịt tai.'],
        'm22.2+1': ['me|Các vị thần là những kẻ ở đó?', 'thai_thanh|Ừ. Người tu tới Thiên Cảnh. Phần lớn đi lên bằng cách giẫm lên người khác, y như câu luật kia dặn. Rồi người bị giẫm lập miếu thờ họ.'],
        'mc22_2.0+1': ['to_dao|À, còn chuyện này. Người ta bắt đầu dọa trẻ con bằng tên ngươi. Hung thần áo đen. Có nơi lập miếu, cúng bằng dao.'],
        'mc23_0.0': ['narr|Trên tường treo đầy đao kiếm. Dưới mỗi thanh có một người ngồi uống rượu. Ngươi nhận ra ba vị chiến thần mà lính Tiên Giới vẫn xăm lên lưng.', 'me|Thần chiến tranh?', 'ly_khach|Ba thằng đồ tể nghỉ việc. Đứa giữa hôm qua khóc vì có người dưới kia khấn xin giết được hàng xóm.', 'me|Vậy là cũng chỉ như ta.', 'ly_khach|Thần là kẻ giết xong rồi đi lên xa quá, không ai bắt đền được nữa.'],
        'mc23_2.0': ['ly_khach|Người dưới ấy thờ kẻ gặt mình. Tượng nào cũng cầm liềm, mà họ bảo đó là biểu tượng của mùa màng.'],
        'mc25_2.1': ['me|Người ta thờ các ông.', 'kiem_to|Thờ vì sợ. Ngươi rồi cũng thế. Có miếu của ngươi rồi đấy, ta thấy khói từ hôm kia.'],
        'm29.0+3': ['dao_to|Họ còn khấn: "Thần ơi, xin cho kẻ kia chết trước con." Mỗi ngày ba vạn câu. Ta ghi hết.'],
        'm38.1+3': ['me|Bảng Đen, Sát Bộ, rồi cả các vị thần, đều từ một câu này mà ra.', 'mac|Người ta cần có ai cho phép. Không thấy ai thì dựng lên một ông thần. Ông thần ấy lúc đầu mặt giống con.']
    },
    tan: {
        'mc0_2.0+2': ['me|Người ta bảo cuối đường là chỗ các vị thần ở. Con có đi tới đó được không?', 'mac|Được. Tới nơi thì gõ cửa, xem ai ra mở.'],
        'mc7_0.0': ['dai_su|Trên bản đồ của các chùa, chỗ này vẽ mây, đề chữ "Thần Cư". Vẽ mây là cách lịch sự để nói chưa ai tới.', 'narr|Ngươi gạch chữ "Thần Cư", ghi: "Chưa biết. Có mây."'],
        'mc9_1.0': ['tien_lai|Tầng chín có bàn thờ Thần Minh nữa đấy. Không có tầng thì lấy đâu ra bàn thờ, hả con?'],
        'm17.0+1': ['tien_de|Nó bảo Thần Minh muốn thử xem bán một nơi thì có ai kêu không. Ta đợi thần nổi giận. Thần không nổi giận. Thế là ta ký tiếp.'],
        'm20.0+1': ['nguyen_thuy|Ta từng lật qua một trang trống mà không hỏi, vì ta tin thần không bao giờ viết thiếu.'],
        'm21.1': ['me|Trên bản đồ người ta đề chỗ ấy là nơi thần ở.', 'thai_thanh|Vẽ nhà cho họ đi, đừng vẽ mây nữa. Có kẻ còn chưa sửa mái.'],
        'm22.2+1': ['me|Vậy "Thần Cư" là đây.', 'thai_thanh|Thiên Cảnh. Người tu tới đó thì ở đó, như người ta lên phố thì ở phố. Người dưới nhìn lên thấy đèn, gọi là thần.'],
        'mc22_2.0+4': ['to_dao|Mà này, lái buôn bây giờ trước khi đi xa đều cúng một con lừa giấy. Bảo là cúng thần đường. Ta nghi là ngươi.'],
        'mc23_0.0+3': ['narr|Ngươi giở bản đồ, tìm chữ "Thần Cư" đã gạch từ hồi ở Phàm Giới. Đúng chỗ này. Có một cái quán, bảy cái bàn, một chuồng gà.', 'me|Đây là nơi thần ở à?', 'ly_khach|Ừ. Ông thần mưa ở sau bếp, rửa bát trừ nợ. Bà thần đất thì đang cãi nhau với con gà.', 'me|Họ là người.', 'ly_khach|Từng đi bộ như ngươi. Đi xa quá, người ở nhà không thấy nữa, nên kể thành thần.', 'narr|Ngươi vẽ cái chuồng gà vào bản đồ. Vẽ rất kỹ.'],
        'mc23_1.1': ['ly_khach|Hồi trước có một vụ, người ta thờ một vị thần tên là Đường. Ta cứ tưởng tên người, hóa ra chỉ là con đường ra chợ.'],
        'mc25_2.1+1': ['me|Tượng lão ở quê con không có râu.', 'kiem_to|Hồi đó ta chưa có râu. Người tạc nó là em ta. Nó mất lâu rồi, chỉ còn cái tượng.'],
        'm29.0+1': ['dao_to|Có những thế giới, thần của họ bị tẩy cùng với họ. Ta giữ lại mấy bài khấn. Không biết khấn ai thì cứ khấn con đường, bài nào cũng dặn thế.'],
        'm38.1+1': ['me|Lão bảo con tới nơi thần ở thì gõ cửa, xem ai ra mở.', 'mac|Ai mở?', 'me|Có một chỗ không ai mở. Trên cửa treo cái chổi.', 'mac|(Cười) Ừ. Hôm ấy lão đi vắng.']
    },
    khai: {
        'mc0_2.0+3': ['me|Hay là con cầu thần chỉ cho?', 'mac|Thần cũng phải học mới thành. Ngươi thử nghĩ xem ai dạy thần.'],
        'mc4_0.0': ['khai_nguu|Sư phụ, tụi nhỏ hỏi thần có phải đi học không. Con bảo để con hỏi sư phụ.', 'me|Con nghĩ sao?', 'khai_nguu|Con nghĩ là có. Chứ không thì ai dạy họ viết sớ?'],
        'mc9_1.0': ['tien_lai|Trên tường có dán lời dạy của Thần Minh: "Ngoan thì được cứu." Lão học thuộc rồi. Ba ngàn năm, vẫn ngoan.'],
        'm17.0+1': ['tien_de|Nó nói chữ ấy là chữ của thần, phàm nhân không đọc được. Ta gật. Cả triều cũng gật. Không ai dám bảo là mình không hiểu.'],
        'm20.0': ['nguyen_thuy|...Ta đã không hỏi, vì đó là lời thần.', 'me|Ở trường tôi, lời thầy còn hỏi được.'],
        'm21.1': ['me|Người dưới kia gọi họ là thần, và không ai dám hỏi họ câu nào.', 'thai_thanh|Họ cũng mong có người hỏi lắm đấy. Ta nghe nói thế.'],
        'm22.2': ['me|Vậy các vị thần chỉ là những người đã tu tới Thiên Cảnh?', 'thai_thanh|Phải. Có kẻ học lực trung bình. Ngươi về mà kể cho học trò.'],
        'mc22_2.0': ['to_dao|Ở Cổ Lạc Trấn giờ có tượng ngươi. Trước tượng để hòm công đức. Bà Tần Thư tính sổ hòm ấy, mặt đen như nhọ nồi.'],
        'mc23_0.0+3': ['narr|Bàn bên có một vị râu bạc đang tập viết, nét run run. Ngươi nhận ra ông: Văn Thần, sĩ tử khắp Tiên Giới khấn trước mỗi kỳ thi.', 'me|Ngài là Văn Thần mà...', 'ly_khach|Suỵt. Ông ấy mù chữ. Tu tới đây bằng nghề đập đá. Người ta phong nhầm, ông ấy ngượng, mới đi học lén.', 'me|Thần mà cũng phải học à?', 'ly_khach|Thần là người học xong một môn rồi được người khác tưởng là biết hết.', 'narr|Ngươi kéo ghế sang, cầm tay ông sửa một nét. Ông đỏ mặt cảm ơn.'],
        'mc25_2.1': ['me|Người ta khắc lời ông lên đá, gọi là thần huấn.', 'kiem_to|Câu nào?', 'me|"Kiếm gãy thì thôi."', 'kiem_to|Hôm đó ta đang cáu!'],
        'm29.0+0': ['dao_to|Ta từng nghe người ta dạy con: thần thấy hết, thần chấm điểm hết. Ta nghe mà thương đứa bé. Ta chỉ có một mình, chấm sao xuể.'],
        'm38.1+5': ['me|Lão từng hỏi con ai dạy thần.', 'mac|Con nghĩ ra chưa?', 'me|Mấy đứa hay cãi.']
    }
};

/* Lời thêm khi người chơi đang liễm tức (js/world/veil.js) */
const WAY_VEILED = {
    an: {
        'mc10_2.0': ['an_khuyet|Khoan. Thước đo khí của ta chỉ vào ngươi rồi quay đi chỗ khác. Ngươi còn giấu cả tu vi?! Vậy là HAI ô!'],
        'm18.0': ['thong_thien|Đi họp mà còn che cái vòng sau lưng. Ở đây ai chẳng nhìn thấu, nhóc. Mà thôi, che đi, trông đỡ chói.'],
        'mc23_0.0': ['ly_khach|Liễm tức làm gì cho mệt. Cả quán này toàn thần giả làm khách ăn cơm.']
    },
    sat: { 'mc19_2.0': ['thong_thien|Giấu sát khí khéo đấy. Nhưng cái ghế ngươi ngồi nó run.'] },
    tan: { 'mc22_2.0': ['to_dao|Giọng ngươi vẫn thế. Người ta đồn ngươi thành cái gì ghê lắm, ta nghe thì vẫn là người bán thuốc giải độc.'] },
    khai: { 'mc22_2.0': ['to_dao|Nghe nói ngươi đi dự giờ mà giấu tu vi, bị học trò lớp nhỏ bắt đứng góc? Đại Ngưu cười suốt ba ngày.'] },
    mon: { 'mc22_2.0': ['to_dao|Giấu tu vi thì giấu, đừng giấu ta. Ta nghe hơi thở là biết đệ lại thức đêm.'] }
};
wrapStoryGlobal('storyFlagSet', original => name => (name === 'way:veil' ? typeof veilActive === 'function' && !!veilActive() : original(name)));

/* Chen lời vào bước đã có; nhân bản bước để không đụng truyện gốc */
function wayWeaveGods() {
    Object.entries(WAY_GODS[wayId()] || {}).forEach(([key, extra]) => {
        const [, id, at, , after] = key.match(/^(\w+)\.(\d+)(\+(\d+))?$/);
        const q = QUEST_INDEX[id], step = q?.steps?.[at];
        if (!step?.say) return;
        const say = step.say.slice();
        say.splice(after ? Number(after) : say.length, 0, ...DL_SAY(extra));
        q.steps = q.steps.map((s, i) => (i === Number(at) ? { ...s, say } : s));
    });
    Object.entries(WAY_VEILED[wayId()] || {}).forEach(([key, extra]) => {
        const [id, at] = key.split('.'), q = QUEST_INDEX[id], step = q?.steps?.[at];
        if (!step?.say) return;
        const sayIf = [...(step.sayIf || []), { flag: 'way:veil', say: [...step.say, ...DL_SAY(extra)] }];
        q.steps = q.steps.map((s, i) => (i === Number(at) ? { ...s, sayIf } : s));
    });
    if (typeof GOD_LINES !== 'undefined') GOD_LINES.splice(0, GOD_LINES.length, ...GOD_TALK[wayId()].after);
}

/* ---------- Người đời: trước và sau khi ngươi thành thần ---------- */
const GOD_RUMOURS = [
    'Mẹ ta dặn: qua ngã ba thì khấn Thần Minh một câu. Khấn rồi, đỡ sợ hẳn.',
    'Trên trời có các vị thần, vòng vàng sau lưng sáng hơn mặt trời. Ông nội ta bảo ông cố ta kể thế.',
    'Năm nay hạn. Người ta bảo thần giận. Thần giận thì cũng nên nói là giận chuyện gì chứ.',
    'Ta thề có Thần Minh chứng giám, ta không lấy con gà nhà bên. Thần có hỏi thì ta cũng nói y vậy.',
    'Thánh Nhân thì còn có người từng gặp. Thần thì chưa ai gặp, nên mới linh.',
    'Con ta hỏi thần có ăn cơm không. Ta bảo có, thế là hôm nào nó cũng để phần một thìa.'
];
const GOD_TALK = {
    mon: { after: ['Ngài là vị thần của Thanh Vân! Đệ tử nhà ta học ở đó, nó bảo ngài từng bị phạt quét sân.', 'Thần... thần tới {loc}! Xin ngài nói một câu, để ta về khắc lên cửa.', 'Hôm qua ta mới thắp hương cho ngài. Ngài tới nhanh thế? Ta còn chưa nghĩ ra điều ước.', 'Ngài hiền hơn trên tượng nhiều. Trên tượng ngài trợn mắt.'] },
    an: { after: ['Suỵt! Thần đang ngủ! ...Ơ, ngài thức rồi ạ? Ta đi nhẹ thôi, ta đi nhẹ thôi.', 'Người ta bảo ai làm ồn trước mặt ngài thì mất tiếng ba ngày. Ta nói khẽ thế này được chưa ạ?', 'Ở {loc} có miếu thờ ngài. Trong miếu cấm nói chuyện. Trẻ con ghét chỗ đó lắm.', 'Ngài xuống núi rồi! Vậy là sắp có chuyện lớn. Để ta về cất quần áo.'] },
    sat: { after: ['Hung... hung thần! Nhà ta không có gì đâu! Còn mỗi con gà, ngài lấy đi!', 'Đừng gọi tên ngài ấy, gọi là ngài ấy tới. ...Ta đã gọi đâu?!', 'Ta cúng dao cho ngài đủ cả năm rồi. Dao tốt. Xin ngài đi ngang qua thôi.', 'Con ta hư, ta dọa có ngài. Giờ ngài đứng đây, nó hỏi ngài có ăn kẹo không.'] },
    tan: { after: ['Thần đường! Ngài đi ngang thì đường khô ráo ba tháng, ai cũng bảo thế!', 'Ta cúng ngài con lừa giấy hôm trước. Ngài nhận được chưa? Tai nó dán hơi lệch.', 'Ngài vẽ hộ ta đường về nhà với. Ta biết đường, nhưng có ngài vẽ thì linh hơn.', 'Người ta bảo gặp ngài ở ngã ba là điềm lành. Ở {loc} có hẳn hai cái ngã ba đấy ạ.'] },
    khai: { after: ['Thầy... thần... thầy thần! Con nhà ta khấn ngài mà vẫn thi trượt. Nó bảo tại nó quên học.', 'Lời ngài dạy ta thuộc hết. Hiểu thì chưa. Ngài đừng hỏi bài ta nhé.', 'Ở {loc} người ta in lời ngài lên bánh. Ăn vào cho sáng dạ.', 'Ngài là vị thần duy nhất ta biết mà hỏi thì có trả lời. Mấy vị kia im thin thít.'] }
};

/* Người dân không có giọng riêng: thỉnh thoảng nhắc tới thần, chừng nào người nghe còn chưa biết thần là ai */
wrapStoryGlobal('npcAreaLine', original => (key, loc) => {
    const realm = state.realmIndex || 0;
    if (realm >= THIEN_GOD_FROM - 1 || NPC_VOICES[key] || (NPCS[key]?.daoRealm ?? 0) >= THIEN_GOD_FROM || (NPC_SEED(key) + realm) % 3) return original(key, loc);
    return GOD_RUMOURS[(NPC_SEED(key) + realm) % GOD_RUMOURS.length];
});
const THIEN_GOD_FROM = 22;

/* ---------- Khi chính ngươi bị coi là thần ---------- */
Object.assign(NPCS, {
    god_ba: { name: 'Bà Cụ Hương', title: 'Người thắp nén hương đầu tiên', look: NPC_LOOK('f', 1, '#d8d4cc', '#8a6a4a', { weapon: 'staff', weaponColor: '#8c7a5a' }) },
    god_be: { name: 'Thằng Bé Mồ Côi', title: 'Đứa trẻ ở chợ Vân Long', look: NPC_LOOK('m', 4, '#2a1a12', '#c9b98f', {}) },
    god_tu: { name: 'Ông Từ Giữ Đền', title: 'Tự nhận là người hiểu ý thần nhất', look: NPC_LOOK('m', 0, '#1b1b22', '#a8342a', { beard: true, crown: 'guan', weapon: 'staff', weaponColor: '#ffd479' }) }
});
Object.assign(NPC_VOICES, {
    god_ba: { up: ['Con ăn gì chưa? Lộc của thần đây, còn nóng.'], even: ['Con ngang thần rồi đấy. Ngồi xuống ăn đi.'], down: ['Mắt bà kém, nhìn con cứ sáng sáng. Chắc tại nắng.'], area: 'Miếu này gió lùa. Thần chắc quen lạnh rồi, chứ bà thì chưa.' },
    god_be: { up: ['Chú có bánh không?'], even: ['Chú có bánh không ạ?'], down: ['Chú là hung thần thật à? Vậy chú có bánh không?'], area: 'Chỗ này chơi trốn tìm được. Người lớn thì không cho.' },
    god_tu: { up: ['Muốn gặp thần thì qua ta trước.'], even: ['Ngươi cũng làm nghề này à?'], down: ['Thần linh thiêng lắm! ...Ngài nhìn ta làm gì?'], area: 'Đất thiêng! Giày dép để ngoài, tiền để trong.' }
});

const dlGodQuest = (way, title, npc, loc, reward, rows) => ({
    id: `dl_than_${way}`, way, ways: [way], loc, npc, title, needs: [22, 0], crossWorld: true, fixedHome: true,
    steps: rows.map(dlStep).map(s => (way === 'an' ? { ...s, self: true } : s)), reward
});
const dlVeilStep = (label, ...say) => ({ task: 'way_veil', label, act: () => openVeil(), check: () => !!veilActive(), say: DL_SAY(say) });

const WAY_GOD_QUESTS = [
    dlGodQuest('mon', 'Bàn Thờ Sau Điện', 'to_dao', 'thanh_van', { hours: 10, goldRefs: 10 }, [
        ['to_dao@thanh_van', 'to_dao|Về đúng lúc lắm! Đệ ra sau điện mà xem đệ tử của đệ làm trò gì.', 'narr|Một pho tượng cao ba trượng, mặt giống ngươi chừng ba phần. Dưới chân tượng, hai trăm đệ tử đang quỳ. Sân tập kiếm không một bóng người.', 'me|Họ cầu gì vậy?', 'to_dao|Cầu đột phá. Ba tháng nay không đứa nào vung kiếm. Chúng bảo thành tâm là đủ, thần nhà mình thì thể nào cũng thương.'],
        ['god_tu@thanh_van', 'god_tu|Đứng lại! Ai cho ngươi đứng thẳng trước tượng thần? Phải lạy chín lạy, cúng ba viên đan!', 'me|Ông là ai?', 'god_tu|Ta là người hiểu ý thần nhất ở đây. Đêm nào thần cũng báo mộng cho ta. Thần dặn: ai không cúng thì trượt.', 'to_dao|(Rất khẽ) Đệ có báo mộng cho ông ta không?', 'me|Đêm nào đệ cũng ngủ.'],
        ['e:defend:thanh_van:3:Giữ kho đan khỏi tay đám người buôn thần:Hộ Pháp Đền Giả/human,Tượng Đất Hóa Hình/golem:gate', 'god_tu|Ngươi dám đánh người của thần?! ...Khoan, cái mặt này... cái mặt trên tượng...', 'narr|Hai trăm đệ tử ngẩng lên nhìn tượng, nhìn ngươi, rồi lại nhìn tượng. Có tiếng ai đó thì thầm: "Thần thấp hơn ta tưởng."'],
        ['c:to_dao@thanh_van|"Giờ làm gì với pho tượng?" Tô Thanh Dao hỏi. Hai trăm đứa trẻ nín thở.', ['Hạ tượng xuống, đục thành bậc đá', 'god_mon_steps', 'narr|Chín bậc đá mới dẫn ra sân kiếm. Muốn tập thì phải bước lên mặt thần. Lúc đầu không đứa nào dám. Tô Thanh Dao bước trước, bước rất mạnh.'], ['Giữ tượng, khắc lên đế từng lần mình thất bại', 'god_mon_list', 'narr|Đế tượng khắc kín: ngã ở khôi lỗi thứ hai, ngất ở kiếp thứ nhất, bị phạt quét sân bốn mươi mốt lần. Đệ tử đọc xong đều chạy ra sân tập. "Thần còn ngã," chúng bảo nhau.']],
        ['to_dao@thanh_van', 'to_dao|Hồi nhỏ ta cũng lạy thần trước mỗi trận. Giờ thần đứng đây, còn nợ ta mười một bữa cơm.', 'me|Tỷ có thấy lạ không?', 'to_dao|Lạ gì. Đệ đi xa quá thì người ta mới gọi thế. Về gần thì vẫn là đệ. Rửa bát đi.', 'narr|Ngoài sân có tiếng kiếm gỗ va nhau, lộn xộn, sai cả nhịp. Nàng đứng nghe một lúc, rồi cười.']
    ]),
    { ...dlGodQuest('an', 'Ngôi Miếu Dưới Chân Núi', 'to_dao', 'thanh_van', { hours: 10, goldRefs: 4 }, [
        ['to_dao@thanh_van', 'to_dao|Đệ nghe thấy không? Trống đấy. Người ta lập miếu thờ thần ngủ dưới chân núi, rồi đánh trống suốt đêm để mời thần dậy.', 'me|Thần ngủ thì sao lại đánh trống?', 'to_dao|Ta cũng hỏi thế. Họ bảo không trống thì thần không biết là mình đang được thờ.', 'me|...Đệ muốn xuống xem. Mà đừng để ai nhận ra.']
    ]), steps: null },
    dlGodQuest('sat', 'Lễ Cúng Hung Thần', 'god_tu', 'van_long', { hours: 10, goldRefs: 10 }, [
        ['god_tu@van_long', 'narr|Ngươi đi ngang chợ Vân Long. Quầy bánh đóng sập cửa. Có người mẹ dọa con: "Nín ngay, Hung Thần tới kìa!" Đứa bé nín thật.', 'god_tu|Mau, mau, giờ lành sắp tới! Hung Thần áo đen đêm nay về lấy mạng. Phải nộp cho ngài một đứa trẻ thì cả thành mới yên!', 'me|Ngài ấy bảo thế à?', 'god_tu|Năm nào ngài chẳng bảo thế! Ngươi là ai mà hỏi?'],
        ['god_be@van_long#bị trói', 'narr|Trên đàn tế có một thằng bé bị trói, mặt lem nước mắt đã khô. Nó nhìn ngươi, nhìn cái vỏ đao, rồi hỏi rất lễ phép.', 'god_be|Chú là Hung Thần ạ? Chú làm nhanh được không? Cháu sợ đau.', 'narr|Từ rất lâu rồi mới có một câu nói làm ngươi phải ngồi xuống.', 'me|Ai trói cháu?', 'god_be|Bác kia. Bác bảo cháu không có cha mẹ, nên không ai tiếc.'],
        ['e:defend:van_long:3:Đứng trước đàn tế:Tư Tế Hung Thần/human,Tín Đồ Cuồng Sát/human:pillar', 'god_tu|Ngài... ngài là... Nhưng chúng con làm tất cả là vì ngài mà!', 'me|Ta có một trăm bốn mươi hai cái tên phải nhớ. Trong đó không có đứa trẻ nào được dâng cho ta. Ông muốn thêm tên ai vào?', 'narr|Lão quỳ sụp xuống. Từ sau lưng ngươi, Yến Nhi cắt dây trói bằng con dao cũ của cha mình.'],
        ['c:god_be@van_long|Thằng bé xoa cổ tay, nhìn ngôi miếu thờ ngươi, tượng cầm mười hai con dao. "Thế chú có phải thần không ạ?"', ['"Không. Chú là người từng làm sai."', 'god_sat_no', 'god_be|Thế thì chú giống người ta rồi. Thần mới đáng sợ.', 'narr|Người ta gỡ mười hai con dao khỏi tay tượng, đem ra chợ làm dao thái rau.'], ['"Phải. Và thần này cấm trói trẻ con."', 'god_sat_law', 'god_be|Thật ạ? Thế chú cấm cả bắt ăn mướp đắng được không?', 'narr|Từ đó khắp Phàm Giới có một điều cấm lạ của Hung Thần. Ai cũng sợ nên ai cũng theo. Mướp đắng thì không được duyệt.']],
        ['god_be@van_long', 'god_be|Cô kia bảo cháu về ở quầy dắt người lạc. Cô ấy hỏi cháu sợ gì nhất. Cháu bảo sợ tối. Cô ấy buộc cho cháu dải vải đỏ này.', 'me|Vải đó buộc thấp thôi. Để đứa bé hơn cháu cũng thấy.', 'god_be|Vâng. Chú có hay tới đó không?', 'me|Ngày nào chú cũng gánh nước ở đó.', 'god_be|(Cười toe) Thần mà gánh nước!']
    ]),
    dlGodQuest('tan', 'Thần Đường Và Con Lừa Giấy', 'god_ba', 'van_long', { hours: 10, goldRefs: 12 }, [
        ['god_ba@van_long', 'narr|Ở ngã ba ngoài thành Vân Long có một ngôi miếu bé bằng cái chuồng gà. Trong miếu là tượng một người đẩy xe, cạnh một con lừa to gấp đôi người.', 'god_ba|Cháu đi đường xa thì khấn Thần Đường một câu. Linh lắm. Con lừa còn linh hơn.', 'me|Bà gặp thần bao giờ chưa?', 'god_ba|Gặp rồi. Bốn mươi năm trước, có cậu thanh niên đẩy xe hộ bà qua cái dốc kia, không lấy tiền. Bà ngoái lại thì chẳng thấy đâu. Không phải thần thì là gì?'],
        ['god_tu@van_long', 'god_tu|Bùa Thần Đường đây! Mười linh thạch một lá! Mang theo thì khỏi cần bản đồ! Bản đồ là thứ của kẻ không có lòng tin!', 'me|Tháng này có ai lạc không?', 'god_tu|Có ba mươi hai người. Do lòng chưa thành!', 'narr|Ba mươi hai người. Ngươi ghi con số ấy vào mép bản đồ, tay hơi mạnh, gãy mất ngòi than.'],
        ['e:defend:van_long:3:Dẹp bọn bán bùa giữa ngã ba:Kẻ Bán Bùa/human,Bùa Giấy Hóa Quỷ/spirit:pillar', 'god_tu|Phá hàng của ta?! Ngươi có biết ta thỉnh bùa này từ đâu về không?', 'me|Từ hàng vàng mã sau chợ. Dấu của nhà hàng còn đóng ở góc kia.', 'narr|Đám đông cúi xuống lật lá bùa của mình lên xem. Có tiếng chửi. Rồi có người hỏi rất nhỏ: "Thế ba mươi hai người kia thì sao?"'],
        ['g:vu_moc_lam:2:Đi tìm ba mươi hai người lạc', 'narr|Rừng này ngươi đi từ hồi còn đẩy xe hộ Kim Bất Hoán. Gốc nào từng ngủ lại cũng vẫn còn vết than.', 'narr|Đủ ba mươi hai. Người cuối cùng ngồi trong hốc cây, tay nắm lá bùa đã nát. Ông hỏi thần đâu mà lâu thế. "Tôi đi bộ," ngươi đáp.'],
        ['c:god_ba@van_long|Bà cụ nhìn ngươi, nhìn pho tượng, rồi nhìn đôi giày thủng của ngươi. "Cậu... cậu có hay đẩy xe hộ người ta không?"', ['Đẩy xe hộ bà qua dốc lần nữa', 'god_tan_push', 'narr|Lên tới đỉnh dốc, bà không ngoái lại. "Lần này bà biết là người rồi," bà nói. "Đi nhé, cháu."'], ['Treo bản đồ thật vào miếu, thay cho bùa', 'god_tan_map', 'narr|Miếu Thần Đường từ đó là chỗ duy nhất người ta vào khấn rồi đứng lại xem đường. Khấn thì ngắn, xem thì lâu. Con lừa vẫn được cúng cỏ.']],
        ['god_ba@van_long', 'god_ba|Ba mươi hai người ấy về cả rồi, cháu ạ. Có ông mang trả lại bà lá bùa nát, xin đổi lấy bát nước.', 'me|Vậy bà còn thờ Thần Đường nữa không?', 'god_ba|Thờ chứ. Có thần hay không thì bà không biết. Nhưng cứ khấn xong là bà thấy có người từng qua đây rồi. Thế là hết sợ.', 'narr|Ngươi vẽ ngôi miếu vào bản đồ, bé xíu, cạnh mọi ngôi nhà bé xíu khác.']
    ]),
    dlGodQuest('khai', 'Lời Thầy Khắc Trên Đá', 'khai_tan', 'co_lac', { hours: 10, goldRefs: 10 }, [
        ['khai_tan@co_lac', 'khai_tan|Người về mà xem đi. Tháng trước hòm công đức thu bốn vạn, còn số học trò giơ tay phát biểu là không.', 'narr|Giữa sân trường có một bia đá khắc kín lời ngươi. Câu nào cũng thếp vàng. Có một câu ngươi nhớ là nói lúc bị sặc nước.', 'me|Câu "khoan, từ từ" cũng khắc à?', 'khai_tan|Câu đó họ bình giải mất bốn mươi trang.', 'khai_tan|Chúng thôi hỏi rồi. Lời thần thì hỏi làm gì? Đại Ngưu buồn tới mức ăn có năm bát.'],
        ['khai_nguu@co_lac', 'khai_nguu|Sư phụ, con giảng sai một chữ, cả lớp chép nguyên chữ sai. Con bảo sai rồi, chúng nó bảo: thầy Ngưu là đồ đệ của thần, không thể sai được.', 'khai_nguu|Con sợ quá sư phụ ạ. Hồi trước bị trả về bảy lần con còn không sợ bằng.', 'me|Ngươi có bảo chúng ngươi học chữ "về" mất hai năm không?', 'khai_nguu|Có ạ. Chúng chép luôn: "Muốn thành thần phải học một chữ hai năm." Giờ có đứa mới học tới nét thứ ba.'],
        ['e:defend:co_lac:3:Giữ cổng trường khỏi đoàn người tới tranh đất thánh:Tín Đồ Tranh Chỗ/human,Bia Đá Biết Đi/golem:gate', 'god_tu|Đất này là thánh địa! Trường học phải dời đi, lấy chỗ dựng đền!', 'khai_tan|Tiền thuê ba trăm năm, tính cả lãi, mời ông xem.'],
        ['c:khai_nguu@co_lac|Ngươi đứng trước bốn trăm học trò. Đứa nào cũng ngồi thẳng, bút sẵn, đợi chép lời thần.', ['Dạy một bài sai bét từ đầu tới cuối', 'god_khai_wrong', 'narr|"Lửa thì lạnh. Hai với hai là bảy. Nước chảy lên trời." Bốn trăm ngòi bút chép lia lịa. Tới câu thứ mười có một bàn tay run run giơ lên: "Thưa thầy... con nghĩ là không phải ạ."', 'khai_nguu|(Òa khóc) Có đứa cãi rồi! Sư phụ ơi, có đứa cãi rồi!'], ['Đập bia, phát mỗi đứa một mảnh để viết lại', 'god_khai_stone', 'narr|Mặt sau mảnh đá nào cũng trơn. "Các con viết câu của mình vào," ngươi nói. Chiều hôm ấy sân trường ồn như vỡ chợ. Tần Thư bịt tai, và cười.']],
        ['khai_nguu@co_lac', 'khai_nguu|Sư phụ ơi, hôm nay có mười một đứa giơ tay. Con trả lời được bốn, còn lại con chịu. Vui ơi là vui!', 'khai_nguu|À, có đứa hỏi con câu này, con để dành hỏi sư phụ. Sư phụ có phải thần không ạ?', 'me|Con nghĩ sao?', 'khai_nguu|Con nghĩ là không. Thần thì ai lại đi quên giờ cơm.', 'me|Đúng rồi. Mười điểm.']
    ])
];
/* Ẩn tu: giấu tu vi xuống xem miếu thờ chính mình */
WAY_GOD_QUESTS[1].steps = [
    dlStep(['to_dao@thanh_van', 'to_dao|Đệ nghe thấy không? Trống đấy. Người ta lập miếu thờ thần ngủ dưới chân núi, rồi đánh trống suốt đêm để mời thần dậy.', 'me|Thần ngủ thì sao lại đánh trống?', 'to_dao|Ta cũng hỏi thế. Họ bảo không trống thì thần không biết là mình đang được thờ.', 'me|...Để đệ xuống xem. Mà đừng để ai nhận ra.']),
    dlVeilStep('Liễm tức: giấu hoặc giả tu vi trước khi xuống núi', 'narr|Vòng sáng sau lưng ngươi tắt dần. Trong gương nước chỉ còn một người áo vải, tay cầm chổi. Hạc Câm nhìn ngươi, nghiêng đầu, như gặp lại một người quen cũ.', 'to_dao|Khá đấy. Trông y như hồi đệ mới xin đi trông núi. Có điều hồi đó đệ quét còn dối hơn.'),
    dlStep(['god_ba@thanh_van', 'narr|Miếu nhỏ, tượng to. Thần trong tượng mắt trợn, tay cầm chùy, chân đạp ba con quỷ. Có một bà cụ đang lau chân tượng.', 'god_ba|Cháu quét hộ bà góc kia với. Thần nhà mình khó tính lắm, thấy bụi là mất ngủ.', 'narr|Ngươi quét miếu thờ chính mình. Quét rất kỹ, vì đã được dặn.', 'me|Bà cầu thần chuyện gì?', 'god_ba|Bà có cầu gì đâu. Đêm Thanh Vân cháy năm ấy, chồng bà ở trong đó. Có người đi dép cỏ xuống, cõng ông ấy ra. Bà tới nói câu cảm ơn, mà nói mãi chưa xong.']),
    dlStep(['e:defend:thanh_van:3:Dẹp đám thầy cúng tranh nhau đánh trống:Thầy Cúng Giành Miếu/human,Trống Thành Tinh/golem:pillar', 'god_tu|Ngươi là đứa quét miếu mà dám ngắt trống của thần?! Thần mà thức dậy thì...', 'an_hac|(Hạc Câm đậu xuống vai ngươi. Cả đám nhìn con hạc, nhìn đôi dép cỏ, nhìn lên núi. Dùi trống rơi xuống đất.)', 'god_ba|(Rất bình thản) Cháu quét xong chưa? Vào ăn bát cháo.']),
    dlStep(['c:god_ba@thanh_van|Bà cụ xúc cháo, không ngẩng lên. "Người ta bảo thần nghe được hết mọi lời cầu. Thế thần có mệt không, cháu nhỉ?"', ['"Mệt ạ. Nhưng nghe được thì nên trả lời."', 'god_an_answer', 'god_ba|Ừ. Trả lời được một câu cũng quý.', 'narr|Từ đó trong miếu có một cái hộp gỗ. Ai bỏ thư vào thì mấy hôm sau có thư đáp, nét chữ ngay ngắn, thường chỉ vỏn vẹn: "Đã nghe. Để ta xem."'], ['"Bà cứ coi như thần đi vắng, tự làm lấy, có khi lại nhanh hơn."', 'god_an_away', 'god_ba|(Cười móm mém) Bà cũng nghĩ thế. Thần nhà bà hiểu chuyện thật.', 'narr|Trên cửa miếu treo một tấm biển mới: "Thần đi vắng. Giếng ở sau miếu, xẻng ở góc nhà." Miếu ấy hóa ra linh nhất vùng.']]),
    dlStep(['to_dao@thanh_van', 'to_dao|Thế nào, thần?', 'me|Tượng xấu quá. Đệ quét xong rồi.', 'to_dao|Đệ sợ người ta thờ mình đến thế à?', 'me|Đệ sợ mình quen. Ngồi trên cao, nghe người ta cầu, rồi thấy im lặng cũng tiện.', 'narr|Nàng đưa ngươi hộp cơm. Dưới đáy hộp có mảnh giấy gấp tư: "Cầu cho sư đệ nhớ ăn."'])
].map(s => ({ ...s, self: true }));

/* Tông Môn: cảnh giao tranh cho những hồi trước đây chỉ có đấu tay đôi. Chèn vào truyện gốc trước khi đạo lộ ghi nhớ bản gốc */
const MON_SCENES = [
    ['m23', 2, { defend: { loc: 'tu_tieu', waves: 6, label: 'Giữ Tử Tiêu Cung trong lúc màn rách', structure: 'pillar', foes: [{ name: 'Ngoại Vực Thiên Ma', kind: 'chaos' }, { name: 'Màn Che Hóa Hình', kind: 'spirit' }] } },
        ['thong_thien|Đứng sau lưng ta mà chém, nhóc! ...Khoan, sao ta lại đứng sau lưng ngươi rồi?', 'van_nguyet|(Dẫn đoàn tiên nô cũ xông vào, tay vẫn cầm cuốc) Thánh Nhân đánh nhau mà không gọi người dưới mỏ à?']],
    ['m28', 2, { defend: { loc: 'than_dinh', waves: 5, label: 'Giữ hành lang Thần Đình', structure: 'gate', foes: [{ name: 'Thiên Phạt Sứ', kind: 'golem' }, { name: 'Bánh Răng Đếm', kind: 'golem' }] } },
        ['narr|Mỗi bánh răng vỡ ra lại rơi xuống một cái tên. Ngươi vừa đánh vừa đọc to từng cái, như buổi điểm danh ở sân Thanh Vân.']],
    ['m31', 5, { survive: { loc: 'ma_than_mo', seconds: 60, label: 'Trụ lại giữa bầy Ma Thần vừa thức', foes: [{ name: 'Ma Thần Tỉnh Giấc', kind: 'demon' }, { name: 'Sương Hỗn Độn', kind: 'chaos' }] } },
        ['vo_danh|Ngươi đánh như người đang giữ cổng. Ở đây có cổng nào đâu?', 'me|Sau lưng ta là nhà.']]
];
MON_SCENES.forEach(([id, at, ev, say]) => QUEST_INDEX[id].steps.splice(at, 0, { ...ev, say: DL_SAY(say) }));

/* Hồi VI: cao trào trước chiếc ngai trống */
QUEST_INDEX.m36.steps.splice(1, 0, {
    survive: { loc: 'chua_te', seconds: 60, label: 'Đứng vững trước chiếc ngai trống', foes: [{ name: 'Bóng Kẻ Từng Ngồi', kind: 'human' }, { name: 'Cô Quạnh Hóa Hình', kind: 'spirit' }] },
    say: DL_SAY(['narr|Bóng nào cũng mang mặt ngươi, và bóng nào cũng bảo: "Ngồi xuống đi, mệt rồi." Bóng cuối cùng không nói gì. Nó chìa ra một bát cơm nguội, và tan đi trước khi ngươi kịp hỏi ai nấu.'])
});
