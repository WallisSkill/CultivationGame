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
- **Khung chung:** các mốc `unlock` đột phá, boss chính, người và sự thật lớn của bảy hồi giữ nguyên cho mọi đường, để không phải
  viết năm game. Mỗi hồi đổi **lý do có mặt, cách vào việc, người đi cùng, phe thân và thù, cái kết**.
- **Hồi I viết riêng nhiều nhất** cho từng đường: mở đầu, người dẫn đường, chỗ ở, nhiệm vụ mỗi cảnh giới. Từ Hồi II trở đi mỗi đường
  có ít nhất một nhiệm vụ riêng cho mỗi đại cảnh giới có nhiệm vụ chính, cộng lời thoại đổi theo đường.
- Tô Thanh Dao, Lăng Phong, chưởng môn, lão quét lá có mặt ở mọi đường, với quan hệ khác nhau (sư tỷ, người đưa cơm lên núi sau,
  kẻ truy bắt, khách quen, chưởng môn phái láng giềng).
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
