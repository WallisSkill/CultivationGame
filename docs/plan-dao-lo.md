# Đạo lộ: chọn hướng phát triển, rồi hướng đó quyết định cốt truyện

## Yêu cầu của người dùng (nguyên văn)
- "và chọn cả hướng phát triển nữa, ẩn tu, gia nhập tông môn, chém giết ...v.v / chọn xong r mới quyết hương sddi cốt truyện / sửa hết mọi thứ hợp lý"
- "gia nhập tông môn r ẩn tu luyện kh ra ngoài giang hồ giống hàn tuyệt nữa đọc cốt truyện hàn tuyệt mà sắp xêp thêm cốt truyện và cách nâng cao tu vi"

Hàn Tuyệt là nhân vật chính của "顶级气运，悄悄修炼千年" (Nhậm Ngã Tiếu). Chỉ mượn **tinh thần**: vào tông môn, đóng cửa tu
hàng nghìn năm, tránh nhân quả, để thiên hạ tự tìm tới cửa. Không chép tên người, tên pháp bảo, tên môn phái, lời thoại
hay tình tiết của truyện. Mọi tên trong tài liệu này là tên riêng của game.

## Hiện trạng cần sửa
Mọi xuất thân đều bị kéo về Thanh Vân Tông, truyện chính mặc định người chơi là đệ tử Thanh Vân. Nút "Nhập tông" ở các
tông khác chỉ đổi `state.sect`, không đổi truyện. Người muốn ẩn tu hay chém giết vẫn đọc đúng một mạch truyện.

## Năm đạo lộ
Lưu ở `state.way` (id) và `state.wayAt` (đại cảnh giới lúc chọn).

| id | Tên | Sống thế nào | Tu vi tăng nhờ | Cái giá |
|---|---|---|---|---|
| `mon` | Tông Môn Chính Lộ | đệ tử Thanh Vân, tuyến truyện hiện có | công trạng sư môn, giảng đường, đồng môn | bị phái, bị so bì, phải nhận lệnh |
| `an` | Bế Quan Ẩn Tu | vào Thanh Vân làm đệ tử trông núi sau rồi đóng cửa, không ra giang hồ | bế quan liên tục, diễn luyện trong thần thức, thư từ, kẻ tìm tới cửa | ra khỏi núi là mất tích lũy bế quan; ít linh thạch, ít danh vọng |
| `sat` | Sát Đạo | không môn phái, lấy chiến dưỡng chiến | sát khí tích từ kẻ bị hạ, luyện hóa thành tu vi | sát khí cao thì chính đạo truy sát, độ kiếp nặng hơn |
| `tan` | Tán Tu Lãng Khách | đi khắp nơi, chợ đen, di tích, tin đồn | kỳ ngộ, khám phá địa danh mới, linh mạch các vùng | không ai chống lưng, giá mua bán lên xuống |
| `khai` | Khai Tông Lập Phái | tự dựng sơn môn (nối với `js/social/playersect.js`) | đệ tử, khí vận sơn môn, giảng đạo | tốn tài nguyên, sơn môn bị đánh |

Mỗi đạo lộ phải khác nhau ở **việc làm hằng ngày**, không chỉ khác lời thoại. Tổng tốc độ tu vi giữa các đường nên ngang
nhau (chênh không quá 15% với người chơi chăm); đường nào cũng có lúc mạnh lúc yếu.

### Bế Quan Ẩn Tu, viết kỹ nhất
Vòng chơi: ngồi trong động phủ sau núi, thế giới tự chuyển động và tìm đến mình. Mọi thứ cần để đột phá làm được tại chỗ.
- **Tích lũy bế quan:** ngồi liên tục (cả lúc tắt game) thì hệ số tu vi tăng dần theo bậc, trần +60%; rời núi thì tụt.
  Cộng với linh mạch (`linhMachMult()` trong `js/world/linhmach.js`), không nhân chồng quá mức.
- **Diễn luyện trong thần thức:** đấu với bóng của kẻ đã gặp hoặc đã nghe tên. Thua không mất gì, thắng lần đầu mỗi kẻ
  được cảm ngộ (tu vi). Dùng trận đấu sẵn có, không viết hệ chiến đấu mới.
- **Ngọc giản truyền tin:** người quen gửi thư về chuyện ngoài đời (ai bị vây, ai đột phá, ai phản bội). Mỗi thư kể tiếp
  cốt truyện chính qua mắt người khác, nên người ẩn tu vẫn hiểu trọn truyện.
- **Lựa chọn nhân quả:** thỉnh thoảng có việc tới cửa với hai hoặc ba cách: ra tay, giúp ngầm, làm ngơ. Mỗi cách có thưởng
  và hậu quả riêng, ghi thành cờ và quay lại ở hồi sau.
- **Người ở lại trên núi:** vài đệ tử và linh thú tự tìm tới. Mình giảng đạo cho họ, họ xuống núi làm thay các bước
  "đi tới", "săn", "hái" của nhiệm vụ chính rồi mang chuyện về kể.
- **Kẻ tìm tới cửa:** boss mở khóa đột phá tới tận núi đánh. Người chơi vẫn phải tự thắng boss.
- **Xuất quan:** mỗi hồi một lần có biến cố buộc phải ra khỏi núi. Lúc đó cả thiên hạ mới biết người trông núi mạnh cỡ nào.
  Đây là cao trào của đường này, phải dàn cảnh thật đã.

## Rẽ nhánh cốt truyện
Người dùng chốt: "Tách riêng luôn". Từ Hồi I tới Hồi VII, bốn đường ngoài Tông Môn có truyện chính riêng cho **từng** nhiệm vụ chính.

**Giữ nguyên cho mọi đường** (hệ thống khác dựa vào): id, `needs`, `unlock`, `needsSide`, phần thưởng, cờ, thứ tự; ba thời kỳ công đức đổi sau m16
và m17; số trận boss mốc và độ khó. Boss được đổi tên và lý do bằng bản sao cùng cảnh giới, cùng hệ số (`WAY_FOES`).

**Sự thật chung** mà đường nào cũng phải đi tới: người phi thăng bị bắt đào linh tủy; Tiên Đế chỉ là con rối gỗ của Hạo Thiên; Lục Thánh bị Thiên Ma
che mắt; vũ trụ này là vụ gặt thứ ba ngàn, Thần Đình giữ sổ, Đạo Tổ bị đặt ở đó để đếm; tử khí mọc ở Hồng Mông; Lão Mặc chính là mình của kiếp trước,
ngồi lên ghế rồi thấy cô đơn nên quay về quét lá.

### Thần Minh, mạch chung của cả năm đường (`js/world/daolo_gods.js`)
Người đời dưới cụm Thiên Cảnh (cảnh giới 22 tới 28) gọi kẻ ở đó là các vị thần. Tên hiện ra khớp `core.js`: Thần Minh, rồi Đại Đạo Chí Thượng, rồi Thiên Cảnh.
- **Gieo:** lão quét lá ở Phàm Giới ("có người ở xa, ở xa quá thì người ta gọi là thần"), tiên nô cầu thần, Tiên Đế bị kẻ xưng thay mặt thần sai khiến.
- **Vỡ:** Thái Thanh nói tên thật lúc Đại Thánh viên mãn; tới quán ở Ngoại Vực thì thấy các vị thần rửa bát, nợ rượu, học chữ.
- **Tới lượt mình:** nhiệm vụ `dl_than_<đường>` ở cảnh 22. Tông Môn bị đệ tử lạy thay vì tập kiếm; Ẩn Tu liễm tức xuống quét miếu thờ mình;
  Sát Đạo thành hung thần, người ta trói trẻ con đem cúng; Tán Tu thành Thần Đường cạnh con lừa giấy; Khai Tông thấy học trò thôi hỏi vì lời thần thì không sai.
- **Khép:** câu trả lời của lão quét lá ở Chung Nguyên.

Mỗi hồi phải có mở đầu bằng lời, cảnh giao tranh trên bản đồ (hoặc từ sáu trận mốc trở lên) và lời khép; `simulateBalance.js` kiểm cho cả năm đường.

### Bế Quan Ẩn Tu: "Ô Trống"
Câu hỏi: **đứng ngoài có phải cũng là một lựa chọn?** Đối thủ: Đỗ Bất Khuyết, sổ quan không chịu nổi một ô để trống.
Đi cùng: Mạnh Tiểu Đông, Quế Nương, Hạc Câm, và Trầm Ngư, đệ tử về sau thành thù.
- II: sổ kiểm kê không ghi được tên người ngồi yên, để lại một ô trống. Tiểu Đông thành tướng của Tán Tiên Minh, Trầm Ngư theo Thiên Đình vì cho rằng
  thầy ngồi yên nên làng cô chết. Hai đệ tử gặp nhau hai bên Nam Thiên Môn. Cao trào: thầy phải ra đứng giữa.
- III: ghế thứ bảy bỏ trống thành chỗ sáu vị Thánh nhìn vào. Tấm màn không che được chỗ không ai ghi. Cao trào: cả Thánh Giới đánh nhau quanh ngọn núi.
- IV: Đỗ Bất Khuyết nay giữ sổ cho Thần Đình: chỉ cần thầy ghi một cái tên vào ô, vụ gặt sẽ dừng. Cao trào: đốt sổ hay ký tên.
- V: sáu Đạo Giả là sáu cách đứng ngoài đi tới cùng. VI: một ngọn núi không ai leo. VII: cái ghế trông coi hết thảy.
- Trả lời: đứng ngoài là một lựa chọn, nên phải nhận lấy cái giá của nó như mọi lựa chọn khác.

### Sát Đạo: "Người Viết Bảng"
Câu hỏi: **hạ xong người cuối cùng thì còn lại ai?** Kẻ săn suốt đời: Tạ Vô Cừu, anh của người thứ nhất trong một trăm bốn mươi hai cái tên. Đi cùng: Yến Nhi.
- II: sát khí của mình chảy theo cùng đường ống với linh tủy. Bảng Đen ở phàm giới chỉ là bản chép của Sát Bộ Lăng Tiêu. Cao trào: phá cổng để đòi xem bản gốc.
- III: bản gốc trên Thánh Giới viết bằng thứ mực mà Thánh Nhân không đọc được. Cao trào: đánh cả người mình không có phiếu.
- IV: vụ gặt cần chiến tranh, và mình là lưỡi liềm tốt nhất. Cao trào: Tạ Vô Cừu chết thay mình.
- V: những kẻ đã giết hết đối thủ ngồi quanh một cái biển. VI: không còn ai. VII: nét chữ trên tấm bảng đầu tiên là nét chữ của chính mình ở một kiếp trước.
- Trả lời: còn lại kẻ viết ra cái bảng, và kẻ ấy là mình.

### Tán Tu Lãng Khách: "Nơi Bị Xóa"
Câu hỏi: **ai có quyền xóa một thế giới?** Đối thủ: Mặc Vô Tích, Tẩy Đồ Sứ, người cầm bút tẩy. Đi cùng: Kim Bất Hoán, A Bản.
- II: trên mọi bản đồ có một vòng tròn trống. A Bản vẽ được nơi ấy dù chưa ai kể: Nam Kha, quê của nó. Cao trào: vẽ lại một con đường ngay giữa Nam Thiên Môn.
- III: Thánh Nhân cũng quên. Mỗi vị nhớ một mảnh Nam Kha mà tưởng là mơ. Cao trào: ráp sáu giấc mơ.
- IV: hai ngàn chín trăm chín mươi chín thế giới đã gặt đều bị xóa cho khỏi ai khóc. Cao trào: giành cây bút tẩy.
- V: Hỗn Độn là giấy đã tẩy. VI: vẽ lại Nam Kha thì được, mà người trong tranh có phải người cũ không. VII: tấm bản đồ gấp lại thành chiếc lá.
- Trả lời: không ai có quyền xóa, kể cả người vẽ.

### Khai Tông Lập Phái: "Đạo Của Ai"
Câu hỏi: **đạo của mình hay đạo của họ?** Đối thủ: Lục Viễn, học trò giỏi nhất, kẻ phản. Đi cùng: Cỏ, Đại Ngưu vọng lên từ dưới, Tần Thư.
- II: mở lớp trong mỏ. Lục Viễn nộp danh sách học trò cho Thiên Đình để đổi lấy sự yên ổn. Cao trào: thầy trò đánh nhau ở Nam Thiên Môn.
- III: sáu giáo phái đòi trường quy phục một nhà. Cao trào: cả sáu nhà cùng tới, và trường phải tự nói đạo của mình là gì.
- IV: Thiên Đạo cũng là một người thầy, dạy đúng một chữ "ngoan". Lục Viễn dựng trường của hắn ở đó. Cao trào: học trò tự chọn thầy.
- V: Đạo Giả không có thầy, không có trò. VI: một ngôi trường không có ai. VII: trao ghế cho Cỏ, người sẽ sửa gần hết những gì mình dạy.
- Trả lời: là đạo của họ, từ lúc họ biết cãi lại.

- **Đổi đường:** chỉ ở vài mốc truyện, phải làm một nhiệm vụ và trả giá. Không đổi bằng nút trong menu.
- `ENDINGS` có thêm lời kết theo từng đường.

## Nơi chọn
- Người chơi mới: thêm bước **Đạo lộ** vào `js/world/creator.js`, sau Ngoại hình và trước khi khai mở linh căn. Mỗi đường một thẻ: tên,
  một câu sống thế nào, tu vi tăng nhờ gì, cái giá. Đọc được trên khung 390x844.
- Save cũ: không ép. Đang ở Thanh Vân thì mặc định `mon`; có tông riêng thì `khai`; lần vào game sau hiện một lần chọn, giữ nguyên tiến độ.

## Sửa cho hợp lý
Rà mọi chỗ mặc định người chơi là đệ tử Thanh Vân: `storyline.js`, `storychapters.js`, `storylore*.js`, `storybeats.js`, `storyarcs.js`,
`guides.js`, `guide.js`, `tienvi.js`, `renown.js`, lệnh sư môn, nút "Nhập tông", bảng nhiệm vụ, cách NPC xưng hô.
Người đi Sát Đạo không được gọi là "đệ tử ngoan"; người Ẩn Tu không nhận lệnh đi săn tận cõi khác.

## Ranh giới
- Không sửa `js/action/*`: phiên quản lý đang viết Đại Thần Thông ở đó, phiên Đấu Pháp có nhánh riêng. Cần móc vào trận đánh thì
  bọc hàm từ `js/world` như `wrapStoryGlobal` hoặc nhắn phiên quản lý.
- File mới nên là `js/world/daolo.js` (luật) và `js/world/daolo_*.js` (truyện từng đường).
