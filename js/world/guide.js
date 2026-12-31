/* ===========================================================
   HƯỚNG DẪN — giải thích chỉ số và luật chơi cho người mới
=========================================================== */
const GUIDE_SECTIONS = [
    {
        title: '📊 Chỉ số nhân vật',
        items: [
            ['Cảnh giới', 'Mỗi đại cảnh giới có 4 tiểu kỳ: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Đại Viên Mãn. Đây là thứ quyết định sức mạnh nhiều nhất.'],
            ['Tu vi', 'Đầy thanh này thì lên tiểu kỳ tiếp theo. Bế quan trong động phủ là nguồn chính; đánh quái, nhiệm vụ và đan dược chỉ thêm một phần. Nhiệm vụ phụ cho tu vi theo cảnh giới của nhiệm vụ đó, để dành cũng không được nhiều hơn.'],
            ['Bình cảnh', 'Tu vi đầy nhưng chưa đủ điều kiện đột phá. Dòng cảnh báo ở thẻ Tu vi cho biết phải làm gì.'],
            ['Nhìn vòng đoán tu vi', 'Số vòng sau lưng cho biết đại cảnh giới. Tiểu kỳ xem ở số hạt ngọc trên vòng ngoài cùng: Sơ Kỳ không có, Trung Kỳ 4 hạt, Hậu Kỳ 8, Đại Viên Mãn 12. Lên đại cảnh giới thì một vòng mới mở ra bên ngoài. Cảnh giới nào cũng xem như vậy, trừ người đang giấu tu vi. Viền quanh ảnh của ngươi ở góc trái cũng có hạt ngọc như thế.'],
            ['Độ kiếp', 'Lên đại cảnh giới mới không tự xảy ra. Tu vi viên mãn rồi thì phải tới đúng nơi (Trúc Cơ tùy đạo lộ, Tán Tiên ở Phi Thăng Đài...), bấm Độ kiếp và ngồi chịu đủ số phút thật: lôi kiếp, chân hỏa, tuyết, sao rơi tùy cảnh giới. Sét cân theo sức người chịu, cả kiếp trừ ít nhất 60% máu tối đa, hồi máu chỉ giành lại được 30% phần đã mất nên phải vào kiếp lúc máu đầy. Lúc chịu kiếp không làm gì khác được, đứng dậy thì phải chịu lại từ đầu. Chịu đủ thì đột phá chắc chắn thành công.'],
            ['Phá kiếp', 'Người chơi khác cùng chỗ thấy ngươi độ kiếp và đánh được ngươi: bị đánh còn 40% máu là đứt kiếp, phải chịu lại từ đầu và tổn 20% căn cơ; sét một mình thì không tính. Mỗi người đứng trong vòng kiếp làm sét nặng thêm 25% (tối đa 200%) và cũng ăn sét. Muốn phá kiếp người khác: chạm vào họ rồi chọn Phá kiếp, hoặc cứ ra đòn. Đồng đội không đánh nhau được; trong động phủ thì theo quyền tỷ thí của chủ nhân.'],
            ['HP', 'Máu của ngươi, về 0 là thua trận. Số trong ngoặc là phần trang bị cộng thêm.'],
            ['Sức mạnh', 'Sát thương gốc, pháp bảo đánh càng mạnh khi chỉ số này càng cao.'],
            ['Phòng thủ', 'Giảm sát thương phải nhận.'],
            ['Bản thể / Trang bị', 'Tỉ lệ sức mạnh đến từ bản thân và từ đồ. Số trước là bản thể, số sau là trang bị.'],
            ['Linh căn', 'Các hệ ngũ hành và phẩm chất của ngươi. Phẩm càng cao chỉ số gốc càng lớn.'],
            ['Căn cơ', 'Mặc định 100%. Cấm vật ở Chợ Đen làm tổn căn cơ vĩnh viễn, giảm mọi chỉ số bản thể theo đúng phần trăm đó; Bổ Căn Đan hồi lại một ít. Dưới 50% thì không dùng thêm cấm vật được.'],
            ['Chủng tộc', 'Chọn khi tạo nhân vật, không đổi được. Nhân tộc tu vi nhanh hơn 10%, có 7 hệ tu. Yêu tộc HP +10%, phòng thủ +5%, có 5 hệ tu, bắt đầu ở Vạn Thú Sơn.'],
            ['Hệ tu', 'Mỗi hệ thuộc một hành. Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim: đánh hệ bị khắc +25%, đánh hệ khắc mình -20%. Đổi hệ ở điểm Truyền thừa của đúng chủng tộc. Bờ Hỗn Độn, Tử Khí Thiên Nguyên và Trường Hà Tận Cùng dạy mọi hệ của chủng tộc ngươi.'],
            ['Đồng đội sinh khắc', 'Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim, Kim sinh Thủy, Thủy sinh Mộc. Đội có người sinh cho ngươi: sức mạnh +10%. Đội có người khắc ngươi: phòng thủ -5%. Đủ cả 5 hành: sức mạnh và HP +15%. Hộ pháp và đệ tử mang hệ ngẫu nhiên cùng chủng tộc.'],
            ['Tuổi thọ', 'Hết tuổi thọ là chết. Cảnh giới càng cao tuổi trôi càng nhanh, đột phá giúp thọ nguyên tăng thêm. Lúc đi đường tuổi trôi rất chậm, đi xa cũng không tốn mấy năm. Vắng mặt không làm chết vì già, tuổi dừng ở 90% thọ nguyên.'],
            ['Linh thạch', 'Tiền để mua đồ, rèn đúc và mua ở Chợ Đen.'],
            ['Chi tiết chỉ số', 'Nút ở cuối hàng chỉ số, xem đầy đủ các nguồn cộng thêm.']
        ]
    },
    {
        title: '⚔️ Tương quan trong trận',
        items: [
            ['Chênh đại cảnh giới', 'Mỗi cảnh giới cao hơn được +35% sát thương. Mỗi cảnh giới thấp hơn bị -35%, thấp nhất còn 20%. Chỉ số gốc của cảnh trên cũng lớn hơn nhiều, nên vượt cảnh rất khó thắng.'],
            ['Khắc chế cảnh giới', 'Hơn từ một đại cảnh giới trở lên: kẻ dưới chỉ còn tối đa 1% né tránh và 1% chí mạng, hút máu còn 1%; kẻ trên tăng né tránh, chí mạng, sát thương chí mạng và hút máu theo khoảng cách. Mỗi bậc chênh còn nhân đôi sát thương, cả khi đấu với người chơi. Ở Hư Vô Chí Đạo, mỗi tiểu cảnh giới tính bằng 3 đại cảnh giới.'],
            ['Chênh tiểu kỳ', 'Chỉ tính khi cùng đại cảnh giới: mỗi tiểu kỳ chênh 15% sát thương.'],
            ['Khác Giới', 'Đánh kẻ ở Giới cao hơn bị giảm mạnh sát thương, đánh kẻ ở Giới thấp hơn được tăng thêm.'],
            ['Ngũ hành', 'Khắc được +20%, bị khắc -20%: Kim khắc Mộc, Mộc khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim, Thổ khắc Mộc. Dưới Kim Đan chưa dùng được ngũ hành.'],
            ['Hiệu ứng chiêu thức', 'Thiêu đốt, đóng băng, choáng, hồi máu, hộ thuẫn, đỡ đòn và tăng lực đều chịu áp chế cảnh giới như sát thương. Đánh kẻ cảnh giới cao hơn thì khống chế ngắn và khó trúng hơn, hồi máu và hộ thuẫn yếu đi.'],
            ['Hết giờ trận', 'Sau 240 giây mà địch chưa chết thì tính là thua.'],
            ['Chọn cấp săn', 'Bấm nút Chọn cấp săn ở thông tin khu vực để chỉ gặp quái trong khoảng cảnh giới của nơi đó, và chọn số kẻ địch tối thiểu mỗi lần gặp (1 đến 3, áp dụng mọi nơi).'],
            ['Bậc quái', 'Thường, Tinh anh, Thống lĩnh, Boss: bậc càng cao càng khỏe và thưởng càng nhiều.'],
            ['Thưởng khi hạ quái', 'Quái cao hơn mình bao nhiêu tiểu cảnh giới thì thưởng nhân thêm 1,4 lần cho mỗi bậc (một đại cảnh giới khoảng gấp 4). Tu vi tăng theo hệ số này nhưng mỗi trận không quá 1,5% tu vi của cảnh giới hiện tại. Linh thạch, nguyên liệu và tỉ lệ rơi trang bị cũng tăng, tối đa gấp 10. Quái thấp hơn mình từ hai đại cảnh giới chỉ cho một phần tư tu vi.']
        ]
    },
    {
        title: '🧘 Tu luyện và trang bị',
        items: [
            ['Đại Thần Thông', 'Từ Hóa Thần trở đi mỗi vài cảnh giới lĩnh ngộ một phép. Chọn phép mang theo trong bảng Kỹ năng, bấm V (hoặc ô chữ vàng trên điện thoại) để thi triển. Từ Đại Thánh Cảnh trở lên thì không phải chờ hồi chiêu, đủ linh lực là ra tiếp được.'],
            ['Chiêu thức tự do', 'Từ Đại Thánh trở lên, mỗi cảnh giới cởi thêm một thứ. Đại Thánh: V không cần hồi. Chuẩn Thiên: V không tốn linh lực. Diệt Thiên: R không cần hồi. Khai Thiên: R không tốn linh lực. Toàn Thiên: chiêu 1 đến 5 hồi nhanh gấp đôi. Cực Thiên: chiêu 1 đến 5 tốn nửa linh lực. Nghịch Thiên: chiêu 1 đến 5 không cần hồi. Sáng Thế: không chiêu nào tốn linh lực. Tỷ thí với người thật hay đang nhập vai thì vẫn theo luật thường.'],
            ['Đạo lộ', 'Hướng phát triển chọn lúc tạo nhân vật: Tông Môn, Ẩn Tu, Sát Đạo, Tán Tu, Khai Tông. Mỗi đường kể truyện khác nhau và có cách tăng tu vi riêng, xem ở nút Đạo lộ cạnh chỗ Bế quan hoặc trong sổ Nhiệm vụ. Phần tu vi riêng có hạn cho mỗi tiểu kỳ. Muốn đổi đường thì gặp Lão Mặc ở vài mốc truyện, và phải trả giá.'],
            ['Khả năng cảnh giới', 'Mỗi đại cảnh giới mở một khả năng giữ mãi về sau: Kim Đan tự dựng hộ thuẫn lúc nguy, Nguyên Anh ngã xuống còn đứng dậy được... Xem trong cửa sổ Nhân vật.'],
            ['Động phủ', 'Bế quan phải có chỗ. Tìm linh mạch của một nơi (dấu thoi trên bản đồ nhỏ) rồi khai mở động phủ ở đó: linh mạch phẩm càng cao, động phủ bậc càng lớn thì tu vi càng nhanh, kể cả khi tắt game. Linh khí mỗi Giới một tầm, Giới trên đậm gấp mười Giới dưới: Trung phẩm ở Thánh Giới vượt xa Tiên phẩm ở Tiên Giới. Đã lên Giới cao mà quay về Giới thấp bế quan thì linh khí loãng, tu vi chậm hẳn. Mỗi Giới giữ được một động phủ. Chưa có thì dùng tĩnh thất của tông môn hoặc thuê ở thành trấn, nhưng chậm hơn.'],
            ['Đan tu vi', 'Đan và ngọc giản ghi "bằng N phút bế quan". Uống lúc đang bế quan thì nhân thêm theo linh khí, linh mạch và động phủ của chỗ đang ngồi; đứng uống thì chỉ được đúng N phút. Uống bao nhiêu cũng được; tới bình cảnh thì dừng, đan còn lại giữ nguyên trong túi chờ đột phá xong.'],
            ['Tối ưu trận', 'Nút ở đầu bảng Kỹ năng và trong túi đồ: chọn bộ pháp bảo mạnh nhất cho ô 1 đến 5 và ô R, rồi bán món yếu lấy linh thạch và nguyên liệu. Xem trước rồi mới bán, chạm vào món nào thì giữ món đó.'],
            ['Tài khoản', 'Đăng nhập Google thì nhân vật tự lưu lên tài khoản, đổi máy vẫn chơi tiếp. Ai đang chơi trên máy thì bấm Liên kết Google trong bảng Hệ thống, nhân vật giữ nguyên.'],
            ['Thoại tổ đội', 'Vào chung phòng tổ đội là có nút Thoại dưới thanh máu. Bấm để nghe, bấm mic để nói. Chỉ người trong tổ đội nghe được nhau, rời phòng là tắt.'],
            ['Tài nguyên', 'Linh thạch, nguyên liệu, linh ngọc và đan tu vi hiện ngay dưới thanh máu. Chạm vào để xem đủ từng loại.'],
            ['Điều khiển trận', (touchUI()
                ? 'Kéo cần bên trái để đi, chạm quái để chọn mục tiêu, các nút bên phải để đánh, né, đỡ và thi triển chiêu. '
                : 'WASD đi, chuột ngắm, chuột phải đánh thường, Shift lộn tránh, F đỡ gạt, phím 1-5 thi triển chiêu. ') + 'Né và đỡ tốn thể lực, chiêu tốn linh lực; cả hai tự hồi. Tốc độ quyết định nhịp ra đòn của cả hai bên.'],
            ['Trận Pháp Bảo là thanh kỹ năng', 'Pháp bảo đặt lên trận chính là kỹ năng. Ô 1 đến 5 là năm loại chiêu, mỗi ô chỉ nhận đúng loại: 1 Võ kỹ (cận chiến, kiếm chưởng), 2 Linh kỹ (pháp đạn tầm xa), 3 Thân pháp (lướt, độn), 4 Pháp thuật (khống chế vùng), 5 Thần thông (triệu hồi, hộ thể, hồi phục). Bốn ô tâm pháp ◇ theo tier (◇1 Căn cơ, ◇2 Hộ thể, ◇3 Sát phạt, ◇4 Áo nghĩa), mỗi ô chỉ nhận tâm pháp đúng tier; tâm pháp tự lĩnh ngộ theo hệ tu, linh căn và phẩm linh căn, nhiệm vụ chính, phụ thưởng tâm pháp thay thế, còn Chung Nguyên Chí Lực đặt được mọi ô. Các ô ◇ mở dần theo cảnh giới (Luyện Khí, rồi các mốc sau) hoặc sớm hơn nhờ Đạo Tổ, phần thưởng ô trận, Thiên Ma Cốt, Hư Vô Tọa. Sắp trận trong bảng Kỹ năng' + (touchUI() ? '' : ' (phím K)') + ' hoặc bấm pháp bảo trong túi.'],
            ['Độ hiếm và dải cảnh giới', 'Mỗi pháp bảo có độ hiếm: Thường, Hiếm, Quý, Sử thi, Huyền thoại, Thần thánh. Hiếm hơn thì mạnh hơn, nhiều đạn hơn, rộng hơn, thêm hiệu ứng và mang thêm ngũ hành. Mỗi chiêu được luyện cho một dải cảnh giới; vượt quá đỉnh dải bao nhiêu đại cảnh giới thì sát thương giảm 15% mỗi cảnh giới, thấp nhất còn 35%, bảng Kỹ năng ghi Lỗi thời bằng chữ đỏ. Rơi đồ, cửa hàng, Truyền thừa đều ra chiêu của dải hiện tại, độ hiếm theo vận may.'],
            ['Liên kết và liên kích', 'Các chiêu đang dùng cùng bộ (Kiếm Đạo, Hỏa Diễm, Lôi Đình, Băng Phách, Mộc Linh, Thổ Giáp, Ma Đạo, Phật Quang, Long Uy), cùng hệ ngũ hành hay cùng hệ phái thì được thưởng ở mốc 2, 3, 4 món; mỗi cặp hệ tương sinh thêm một chút sát thương. Phát chiêu A rồi chiêu B trong 2,5 giây đúng cặp thì thành liên kích, ví dụ băng rồi lôi thành Băng Lôi Phá. Hai chiêu liên kết có thể ghép thành hợp chiêu: ' + (touchUI() ? 'chạm giữ một trong hai nút chiêu' : 'giữ Alt rồi bấm một trong hai phím') + ' để phát Song Kỹ, mạnh hơn nhiều nhưng tốn gấp rưỡi linh lực và cả hai vào hồi.'],
            ['Ngũ hành khắc chế giữa chiêu', 'Chiêu hai phe chạm nhau thì xét ngũ hành: bên khắc được nhiều hơn còn lại với lực giảm, bên kia bị triệt tiêu; khắc ngang nhau hoặc cùng hệ thì cả hai tan; hệ tương sinh thì chiêu này bị hút vào và tiếp sức cho chiêu sau của bên nhận. Chiêu đủ ngũ hành và tuyệt kỹ của Boss chỉ bị làm yếu. Chiêu vùng lớn có thể giải trừ vùng cảnh báo của địch khi khắc hệ.'],
            ['Tuyệt kỹ tự sáng', 'Ô R là chiêu của riêng ngươi, sinh ra từ đúng bộ chiêu đang trang bị: có từ 3 chiêu khác loại là dùng được. Game phân tích cả bộ: lối đánh, binh khí, hệ chủ và sở trường nào nhiều phiếu nhất thì chốt thành tuyệt kỹ đó, bảng Kỹ năng ghi rõ vì sao. Mỗi chiêu mở một nhịp nhanh, rồi tới màn riêng của lối đánh: có mười hai màn khác hẳn nhau, từ kiếm vũ, vòi rồng, phương ấn, sen nở cho tới rồng thật, ngân hà và chín mặt trời. Đổi hay nâng chiêu nào thì chốt lại. Đấu với người thật thì lực giảm bớt. Trong bảng Kỹ năng ngươi đặt tên cho nó. Pháp bảo Tuyệt kỹ và Thánh bảo làm hạch tâm, góp phiếu nặng nhất và cho đòn kết mạnh hơn; Thánh bảo chỉ thức tỉnh khi đối đầu Boss, có số lần mỗi trận và hồi đủ mỗi trận, không bao giờ mất.'],
            ['Tâm pháp hồi linh lực', 'Hệ tu nào cũng lĩnh ngộ được bốn quyển, mỗi ô ◇ một quyển, tự đặt trong bảng Kỹ năng. ◇1 Tụ Linh Tâm Quyết: vài giây lại hồi một phần bình. ◇2 Hải Nạp Tâm Pháp: bị đánh càng đau hồi càng nhiều. ◇3 Đoạt Linh Ma Công: hạ địch thì hồi, đánh trùm thì hồi theo nhịp. ◇4 Chu Thiên Đại Tuần Hoàn: linh lực dưới một phần tư thì dâng lại nửa bình.'],
            ['Linh lực và cưỡng ép', 'Bình linh lực lớn theo cảnh giới thì giá chiêu cũng lớn theo: chiêu thường tốn chừng 4 đến 8 phần trăm bình, đánh liền tay là cạn. Chiêu còn đang hồi mà giữ ' + (touchUI() ? 'nút' : 'phím') + ' 0,7 giây thì cưỡng ép ra ngay: tốn gấp ba linh lực, tuyệt kỹ mất 60% bình, thần thông gấp hơn hai lần. Đổi lại kinh mạch bị tổn, linh lực hồi rất chậm; đứng chờ hay uống đan đều không lành, phải ngồi bế quan, mỗi phút lành một phần.'],
            ['May mắn', 'Lấy từ chỉ số phụ của đồ, thư tăng vận và kỳ ngộ. Mọi thứ dùng xác suất đều nghe theo nó: phẩm Thần, phẩm Tiên và rèn vượt ở lò, đồ rơi, độ hiếm công pháp, linh ngọc, bảo rương, Đá Thử Thể, kỳ ngộ, đột phá. Trong trận, kể cả tỷ thí, hai bên so vận khí: ai may mắn hơn thì chí mạng, né tránh, choáng của mình tăng và ép xác suất của địch xuống. May mắn tăng chậm dần nên không bao giờ chắc trúng. Xem số cụ thể ở bảng chỉ số của nhân vật, mục May mắn.'],
            ['Hợp Thông', 'Đại Thần Thông (V) và tuyệt kỹ (R) ra nối nhau trong 6 giây thì hòa làm một chiêu: thần thông đổi luật của chính tuyệt kỹ, nhân ra ba nơi, phóng to, ngừng thời gian giữa chừng, tua ngược, cuốn lại thành một điểm hay đầu thai qua sáu kiếp. V rồi R rơi vào chỗ địch, đủ lực; R rồi V mở quanh mình, nhẹ hơn nhưng được hộ thuẫn. Đổi bộ chiêu hay đổi thần thông là ra chiêu hợp khác. Nút nào sáng viền tím là đang chờ nối.'],
            ['Ngày đêm', 'Một ngày trong game dài 24 phút thật, chia mười hai canh giờ, ghi dưới tên khu vực; ai chơi cũng cùng một canh giờ. Đêm về thì vòng linh quang, lồng đèn và chiêu thức soi sáng quanh mình. Máy yếu thì vào Hệ thống chọn đồ họa Thấp để tắt lớp ánh sáng.'],
            ['Khu vực quái', 'Mỗi nơi có quái đi lại thành bầy. Chạm vào là vào trận, các con cùng cấp hoặc yếu hơn ở gần sẽ nhập bầy. Quái nhiệm vụ có dấu đỏ, boss cốt truyện đứng sẵn khi tới bước đó.'],
            ['Di chuyển', 'Nút Lên đường mở Thiên Hạ Đồ để tự đi giữa các nơi: đi bộ, từ Trúc Cơ ngự kiếm, từ Tán Tiên tự bay. Đủ cảnh giới tự dịch chuyển (Kim Đan ở Phàm Giới, Chân Tiên ở Tiên Giới...) thì đứng đâu cũng được: mở Bản đồ, chọn nơi, bấm Dịch chuyển. Chưa đủ thì ra Đài Dịch Chuyển, trả linh thạch theo quãng đường.'],
            ['Thành thạo pháp bảo', 'Pháp bảo không nâng cấp bằng linh thạch. Mới nhận thì thành thạo thấp; hạ quái khi đang bày trên trận mới tăng. Thành thạo 100% gây gấp đôi chỉ số so với lúc mới nhận, hồi chiêu cũng nhanh hơn. Giai càng cao càng cần nhiều quái.'],
            ['Nâng phẩm pháp bảo', 'Chỉ nâng được khi thành thạo đủ 100%. Mỗi lần lên phẩm, thành thạo giảm 75% (còn 25%), phải dùng tiếp trên trận mới nâng được lần sau. Hợp nhất cho ngươi tự chọn vật liệu; pháp bảo đang ở trên trận không bị lấy làm vật liệu.'],
            ['Linh ngọc', 'Hai viên cùng loại cùng bậc hợp thành một viên bậc trên. Lên Tiên Cảnh mở Tiên Phẩm, Tiên Đế mở Đế Phẩm, Thánh Nhân mở Thánh Phẩm, Đại Thánh mở Đại Thánh Phẩm. Lực Ngọc tăng uy lực chiêu, Tốc Ngọc giảm hồi chiêu, Hấp Ngọc thêm hút máu, Hộ Ngọc ngưng hộ thuẫn mỗi lần ra chiêu. Nút Tối ưu ngọc tháo hết ngọc, hợp nhất phần thừa, khảm viên tốt nhất vào pháp bảo trên trận và bán viên dư.'],
            ['Rèn đồ', 'Lò rèn chỉ rèn tới cảnh giới của nơi đó. Thần lò rèn được mọi cấp trong Giới của nó, vượt cấp tối đa tới cảnh giới đầu của Giới sau, và có 8% ra phẩm Thần.'],
            ['Dung hợp linh căn', 'Dùng một linh căn cùng phẩm chất nhưng khác hệ thì hệ đó được thêm vào linh căn đang có, ví dụ Mộc Trung Phẩm dùng Hỏa Trung Phẩm thành Mộc Hỏa Trung Phẩm. Linh căn khác phẩm thì thay hẳn linh căn cũ. Mảnh linh căn rơi đúng phẩm chất của ngươi, 3 mảnh cùng hệ hợp thành một linh căn.'],
            ['Tiến giai linh căn', 'Đủ cả Kim, Mộc, Thủy, Hỏa, Thổ thì có nút Tiến giai ở ô Linh căn: ngũ hành quy về hệ gốc, lên một phẩm, ví dụ gốc Mộc thành Mộc Thượng Phẩm. Không bấm thì vẫn giữ linh căn ngũ hành.'],
            ['Hồng Mông Tử Khí', 'Đủ 6 món đồ cấp Thánh chính là đủ phần Hồng Mông Tử Khí. Chuẩn Thánh phải thu đủ rồi mới lên được Thánh Nhân.'],
            ['Cảnh giới mốc', 'Tán Tiên, Thánh Nhân, Chuẩn Thiên, Hỗn Độn Đạo Giả, Hồng Mông Chúa Tể và Chung Nguyên Chí Cao đều đòi mặc đủ 6 món đồ từ cấp đó trở lên, đồ vượt cấp và đồ thất truyền cũng tính. Ở cảnh giới ngay trước mốc có ba nhiệm vụ phụ nối nhau cấp đủ bộ, mở ở Sơ Kỳ, Hậu Kỳ và Đại Viên Mãn, cửa hàng ở Phi Thăng Đài, Đa Bảo Thị, Tử Tiêu Thị, Vô Cương Khách Trạm bán lại. Đồ Hồng Mông phải có mảnh rèn từ nhiệm vụ của các Đạo Giả rồi tự rèn, đồ Chung Nguyên tự rèn thẳng.'],
            ['Đồ cấp Thiên', 'Tử Tiêu Thị bán từ Đại Thánh. Phải mặc đủ 6 món mới vào được Chuẩn Thiên, từ đó mở ra các cảnh giới Thiên.'],
            ['Lệnh ở Tiên Giới', 'Lên Thánh Nhân thì sổ công ở Tiên Giới đóng lại, không còn nhận lệnh ở đó nữa.'],
            ['Đồ cấp Thánh', 'Chỉ Đa Bảo Thị ở Tiên Giới bán, cạnh Lăng Tiêu Điện, mở từ Chuẩn Thánh và mặc được ngay. Phải mặc đủ 6 món mua ở đây mới đột phá lên Thánh Nhân và vào Thánh Giới. Đồ vượt cấp hay thất truyền không tính. Cửa hàng Thánh Giới không bán trang bị.'],
            ['Chỉ định thuộc tính', 'Ở Thần lò, đồ từ Địa Tiên trở lên có thể chọn tối đa 3 loại chỉ số phụ, mỗi loại cộng 50% linh thạch; giá trị vẫn ngẫu nhiên. Lò rèn và Danh lò ra ngẫu nhiên.'],
            ['Nhiệm vụ tiểu cảnh giới', 'Mỗi tiểu kỳ có 3 việc riêng, phải tới nói chuyện với người trong vùng mới nhận được, xong việc quay lại báo. Qua tiểu kỳ thì việc chưa nhận sẽ mất. Cốt truyện chính cũng chia theo từng tiểu kỳ.'],
            ['Nói chuyện với NPC', 'Mỗi nơi đều có người để hỏi chuyện, nơi có lò thì có cả thợ rèn. Nhiệm vụ phụ phải nhận và báo lại với đúng người, đi tới nơi thôi chưa đủ. Dấu ❗ là người đó có việc cho ngươi.'],
            ['Nhiệm vụ ẩn', 'Chỉ NPC của nơi đó kể, và chỉ khi ngươi đang ở đúng một cảnh giới; qua cảnh giới đó là mất. Thưởng một món đồ phẩm Thần cao hơn 2 cảnh giới. Thần lò cũng có việc riêng, thưởng tương tự.'],
            ['Chính tuyến và phụ tuyến', 'Một số nhiệm vụ phụ chỉ có sau nhiệm vụ chính nhất định. Một số nhiệm vụ chính phải chờ nhiệm vụ phụ; thẻ nhiệm vụ sẽ ghi cần gặp ai.'],
            ['Xem chi tiết nhiệm vụ', (touchUI() ? 'Chạm' : 'Bấm') + ' vào thẻ nhiệm vụ để đọc vì sao có nhiệm vụ đó và diễn biến đã qua.']
        ]
    },
    {
        title: '🌌 Các Giới và danh vọng',
        items: [
            ['Phi thăng', 'Đủ cảnh giới sẽ được đưa lên Giới mới. Đã lên thì không được xuống, trừ hai cách dưới đây.'],
            ['Thiên Hạ Bảng', 'Tổng điểm của ngươi ở mọi nơi trong một Giới. Đứng đầu bảng được tự do xuống Giới thấp hơn. Từ Hỗn Độn Đạo Giả trở lên thì đi đâu cũng được, không cần xét bảng. Hỗn Độn Hải không có quái, điểm bảng ở đó kiếm bằng luận đạo với các Đạo Giả. Từ Hỗn Độn Đạo Giả trở lên tự rèn đồ ở nút Rèn đồ cạnh Thiên Hạ Đồ, không tốn linh thạch, chỉ tốn nguyên liệu của Giới mình, tự tăng theo thời gian và nhận thêm khi xong nhiệm vụ. Đan dược đổi bằng elo thắng luận đạo ở nút Đổi đan, từ Hồng Mông Chúa Tể trở lên thì đan dược và rèn đồ không tốn gì. Tự rèn ở Chung Nguyên Chí Cao có thể ra đồ phẩm Thần. Từ Hồng Mông Chúa Tể trở lên không còn giới hạn tuổi thọ. Chọn ngồi xuống Chung Nguyên Đài sẽ mở trận cuối: mười lần đấu với các Đạo Giả, lần cuối là tất cả chúng sinh, rồi Đại Kết Cục: dung hợp vạn giới, đánh từng món trang bị và pháp bảo tách khỏi ngươi để đổi lấy đồ thần cấp Hư Vô và Chung Nguyên Chí Cao Chi Lực, cuối cùng đấu với chính cái tên của ngươi cùng tất cả những món ấy, rồi đấu với Hư Vô Chi Chủ đương nhiệm nếu đã có người giữ ngôi, người đó giữ nguyên chỉ số lúc thắng, thắng thì trở thành Hư Vô Chi Chủ và bước vào Hư Vô Chí Đạo. Người đầu tiên thắng là Hư Vô Chi Chủ. Người sau đánh phân thân 20% thực lực của Chủ (không quá 60% chỉ số của chính ngươi). Thua phân thân chỉ cần đánh lại phân thân, được 5 lần; thua đủ 5 lần thành Hư Vô Đạo Giả Sơ Kỳ. Thắng phân thân rồi thắng lần lượt các đệ tử. Thua một đệ tử hoặc đầu hàng giữa chừng thành Sơ Kỳ; thắng hết mà đầu hàng được Hậu Kỳ; khiêu chiến Chủ là PvP thật khi Chủ online, chỉ 1 lần, thua thì Hậu Kỳ, thắng thì thay ngôi. Đạo Giả không tu lên được nữa. Mỗi tiểu cảnh giới ở đây bằng một đại cảnh giới. Bậc trên giao việc cho bậc dưới và gieo cơ duyên thành nhiệm vụ ẩn ở Giới dưới. Thắng xong ngươi dọn về Hư Vô Cung ở Hư Vô Giới, một mình một Giới và không xuống được nữa. Hư Vô Tọa là chỗ bế quan duy nhất ở đó, tu vi đầy thì trận pháp thêm một ô. Chung Nguyên Đài có Chung Nguyên Tọa để bế quan nhưng không luyện ra trận pháp. Hỗn Độn Hải không có cửa hàng, lò rèn hay người lạ, chỉ có sáu Đạo Giả. Hồng Mông và Chung Nguyên không có ai, bảng chỉ có mình ngươi. Từ Hỗn Độn Đạo Giả trở lên không còn hộ pháp, kể cả top Thiên Kiêu.'],
            ['Tinh Không Thạch', 'Mua ở Chợ Đen. Mỗi viên đưa xuống Giới liền dưới 30 phút giờ thật, hết giờ bị kéo về.'],
            ['Địa Chí', 'Bản đồ chỉ hiện lò rèn, Chợ Đen và dịch vụ của nơi đã tới hoặc đã dò la. Chuỗi Dò La mỗi Giới do nhiều người ở nhiều nơi kể: tin lò thường nghe gần cổng Giới, tin lò càng lớn càng phải đi xa, tin Thần lò ở nơi xa nhất. Thần lò không nằm trên đường chính thì phải dò la ra trước mới được thợ ở đó nhận việc. Xem ở nút Địa Chí trên bản đồ.'],
            ['Chợ Đen', 'Hàng đổi mỗi giờ thật, mỗi món mua được một lần. Đấu giá: ra giá xong đối thủ sẽ trả cao hơn tới khi vượt hạn mức của họ, thắng mới mất tiền.'],
            ['Thiên Kiêu Bảng', 'Xếp hạng theo từng nơi, điểm có từ việc diệt quái ở nơi đó.'],
            ['Chỉ số phụ', 'Đồ từ Địa Tiên trở lên có thêm dòng ngẫu nhiên: chí mạng, sát thương chí mạng, né tránh, hút máu, may mắn. Phẩm càng cao càng nhiều dòng. Cùng một loại, đồ cảnh giới cao hơn hoặc phẩm cao hơn luôn có giá trị cao hơn, kể cả khi ra thấp nhất. Xem tổng ở Chi tiết chỉ số. Chí mạng, né tránh và hút máu từ đồ có tác dụng trong trận thường, chưa áp dụng cho Đấu trường xếp hạng.'],
            ['Tiên vị và quân vị', 'Từ Tiên Giới phải báo danh và làm lệnh để lập công, thiếu bậc thì không đột phá tiếp được. Ban đầu là tiên vị ở Thiên Đình Điện. Phá Nam Thiên Môn xong thì sổ công chuyển sang Tán Tiên Minh, gọi là quân vị; Tiên Đế ngã thì sổ về Tân Thiên Đình. Đất yêu (Yêu Hà, Vạn Yêu Quan, Vạn Yêu Đô, Yêu Hoàng Điện) có Yêu Đình Lệnh, Âm Giới có Địa Phủ Lệnh: đứng ở đâu nhận lệnh ở đó, mỗi sổ ghi công riêng, đủ bậc ở một sổ là được đột phá. Công cũ luôn giữ nguyên. Bậc cao nhất ứng với cảnh giới Tiên Đế.'],
            ['Công Đức Lệnh', 'Lên Thánh Giới, gặp Nguyên Thủy Thiên Tôn ở Ngọc Hư Cung nhận lệnh. Mỗi lệnh xuống Tiên Giới diệt quái, cho tu vi và công đức. Lên Chí Thánh cần 100, Đại Thánh 250, Chuẩn Thiên 450 công đức. Xem số công đức trong Chi tiết chỉ số.'],
            ['Ngoại Vực Lệnh', 'Tới Thiên Ma Ngoại Vực, gặp Lữ Khách Vô Cương ở Vô Cương Khách Trạm nhận lệnh. Chém yêu ma ngay tại Ngoại Vực để tích Chiến Tích Ngoại Vực. Mỗi bước lên từ Diệt Thiên tới Hỗn Độn Đạo Giả đều cần đủ chiến tích, xem trong Chi tiết chỉ số.'],
            ['Hỗn Độn Lệnh', 'Lên Hỗn Độn Đạo Giả, gặp Đệ Cửu Hỗn Độn ở Ma Thần Mộ. Ông giao lệnh xuống Ngoại Vực; xong đủ 5 lệnh mới vượt được Đạo Giả. Xong lệnh cuối ở dưới sẽ tự về Ma Thần Mộ.'],
            ['Nguyên liệu từ lệnh', 'Mỗi lệnh Công Đức, Ngoại Vực, Hỗn Độn xong đều cho nguyên liệu rèn của Giới nhận lệnh: Thánh Ngân, Cực Đạo Vẫn Thiết, Hỗn Độn Thạch. Lệnh càng khó, cảnh giới càng cao thì càng nhiều.'],
            ['Làm lệnh ở Tiên Giới', 'Nhận cùng lúc tối đa 5 lệnh. Bên giao lệnh không treo thưởng người của mình: Thiên Đình không cho săn thiên binh, Tán Tiên Minh không cho săn đồng minh yêu tộc, Yêu Đình không cho săn yêu tộc, Địa Phủ không cho săn quỷ sai. Mỗi lệnh ghi rõ tên và cảnh giới quái; săn ở đúng nơi đó sẽ gặp đúng quái ấy, không theo Chọn cấp săn, và chỉ quái đúng cảnh giới mới được tính. Quái cảnh giới càng cao thì lệnh càng khó và công lao càng lớn; cảnh giới cao nhất của Giới là Tử Lệnh. Từ Huyền Tiên, ở đâu cũng mở được sổ để nhận lệnh của Giới đang đứng.']
        ]
    }
];

/* Chưa thành tiên thì sổ không chép chuyện của các tầng trên: bỏ câu nào nhắc tới, mục nào hết câu thì bỏ cả mục */
const GUIDE_ABOVE = /Thánh|Thiên Cảnh|(?:Chuẩn|Diệt|cấp|giới) Thiên(?! Phẩm)|Hỗn Độn|Hồng Mông|Chung Nguyên|Hư Vô|Tiên Giới|Tiên Cảnh|Ngoại Vực|Tiên Đế|Thiên Đình/;
function guideItems(items) {
    if (tienKnown()) return items;
    return items.filter(([name]) => !GUIDE_ABOVE.test(name)).map(([name, text]) => [name, text.split(/(?<=\.)\s+/).filter(line => !GUIDE_ABOVE.test(line)).join(' ')]).filter(([, text]) => text);
}

/* Cảnh giới hiện dần theo Giới đã tới; nhiệm vụ ẩn chỉ hiện tên sau khi làm xong */
function guideRealmSection() {
    const items = REALM_TIERS.flatMap(world => {
        if (!worldUnlocked(world.id)) return [['🔒 ???', 'Chưa tới Giới này.']];
        return Array.from({ length: world.to - world.from + 1 }, (_, i) => world.from + i).map(realm => {
            const quests = HIDDEN_QUESTS.filter(q => q.realmOnly === realm);
            const done = quests.filter(q => state.questDone.includes(q.id)).map(q => `✔ ${q.title}`);
            const locked = quests.length - done.length;
            return [`${realm + 1}. ${REALMS[realm]}`, [world.name, ...done, locked ? `🔒 ${locked} nhiệm vụ ẩn chưa mở` : ''].filter(Boolean).join(' · ')];
        });
    });
    return { title: '🗻 Cảnh giới và nhiệm vụ ẩn', items };
}

function openGuide() {
    const body = [...GUIDE_SECTIONS.map(s => ({ ...s, items: guideItems(s.items) })), guideRealmSection()].map((section, i) => `<details class="guide-section" ${i === 0 ? 'open' : ''}>
        <summary>${section.title}</summary>
        ${section.items.map(([name, text]) => `<div class="guide-row"><b>${name}</b><span>${text}</span></div>`).join('')}
    </details>`).join('');
    openWorldModal('guideModal', '❓ Hướng dẫn', body);
}

if (typeof window !== 'undefined') Object.assign(window, { openGuide });
