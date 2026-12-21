# Tuyến truyện Thể Chất — "Nguyên Thể"

Code: `js/world/physiquearc.js` (NPC, quái, boss, móc nối) và `js/world/physiquequests.js` (14 nhiệm vụ nhịp).
Mọi nhiệm vụ dùng định dạng nhịp `{ talk | goto | fight | choice | arrive }` của `questchain.js`, có người đi cùng (`companion.js`).

## Mạch chính

Thuở khai thiên, **Nguyên Thể**, thân xác đầu tiên mang Hỗn Độn, vỡ ra. Mảnh lớn thành ba Thánh thể (Hoang Cổ, Tiên Thiên Đạo, Cửu U Ma).
Mảnh vừa thành Linh thể (Thuần Dương, Thái Âm, Lôi Linh, Kiếm Cốt, Bất Diệt Huyết). Bụi vụn thành Dị thể ngũ hành.
Phần đất sét còn lại, không mang mảnh nào, là Phàm thể. Vì không thiên về đâu, chỉ Phàm thể mới "hoàn" được Hỗn Độn.

**Khương Vô Tướng** sinh ra là Phàm thể. Hắn từng là Trảm Thánh Sứ của Thiên Đình, chuyên giết Thánh thể theo **Trảm Thánh Lệnh**.
Hắn biết được bí mật trên, bỏ Thiên Đình và lập **Đoạt Thể Minh**. Minh hút huyết của người mang thể chất lạ, ghép lên thân hắn, để ráp lại Nguyên Thể bằng vũ lực.
Ở phàm giới, **Huyết Luyện Tông** là tay chân của Minh: bắt người, luyện "Thể Huyết Đan".

Người chơi đi từ phàm giới lên Hỗn Độn, lần ngược chuỗi đó. Ai săn thể chất, vì sao săn, và ai đứng sau. Cuối cùng là con đường ẩn tới Hỗn Độn thể.

## Các hồi và nhiệm vụ

Gắn với cảnh giới (`needs`) và mốc trưởng thành.

| Hồi | Thể chất | Cảnh giới | Nhiệm vụ | Nơi |
|---|---|---|---|---|
| 0. Đá Thử Thể | Thức tỉnh | Trúc Cơ | pt0_1 Đá Thử Thể Nứt → `awakenPhysique('story')` | Vân Long → Cổ Lạc Trấn |
| I. Huyết Đỉnh | Dị thể | Nguyên Anh–Hóa Thần | pt1_1 Thiếu Niên Liệt Diễm · pt1_2 Huyết Đỉnh Tử Vong Cốc | Vân Long, Xích Diệm, Tử Vong Cốc |
| I'. Tiểu Thành | thử thách 1 | Hợp Thể | pt1_3 Ngũ Hành Luyện Thể Trận (thử thách Tiểu Thành) | Băng Phong Cốc |
| II. Nhật Nguyệt | Linh thể | Hợp Thể–Đại Thừa | pt2_1 Thái Âm Cầu Cứu · pt2_2 Lôi Ngục Long Cung · pt2_3 Nhật Nguyệt Đồng Huy | Băng Phong, Long Cung, Ma Uyên |
| III. Trảm Thánh | Thánh thể | Huyền Tiên–Kim Tiên | pt3_1 Hoang Cổ Di Cốt · pt3_2 Trảm Thánh Ty · pt3_3 Cửu U Ma Thể (thử thách Đại Thành) | Thập Vạn Đại Sơn, Tây Thiên Môn, Vong Xuyên |
| IV. Vạn Thể Huyết Trì | Viên Mãn | Thánh Nhân–Đại Thánh | pt4_1 Tổng Đàn Đoạt Thể Minh · pt4_2 Thái Cổ Thánh Ảnh (thử thách Viên Mãn) | Lôi Trạch, Linh Sơn |
| V. Hỗn Độn (ẩn) | Hỗn Độn | Hỗn Độn Đạo Giả | pt5_1 Ba Tiếng Vang Nguyên Thể · pt5_2 Vô Tướng → `grantChaosPhysique()` | Đạo Giả Am, Thái Sơ Thủy, Ma Thần Mộ, Hải Tâm |

Tuyến nối nhau bằng `after`. pt5_1 là nhiệm vụ ẩn: chỉ hiện lời đồn.

**Các mốc trưởng thành.** Thắng trận cuối của pt1_3, pt3_3 và pt4_2 thì được tính đã vượt thử thách (`state.physique.trial`).
Người chơi vẫn bấm lên mốc trong bảng nhân vật như thường. Phàm thể không có mốc, nên nhận thêm tu vi thay vào.

**Thể chất trong lời thoại.** Có các cờ động `phys:pham`, `phys:hidden`, `phys:awake`, `phys:t2`, `phys:t3` và `phys:chaos` dùng trong `sayIf`.
Token `{the}` cho tên thể chất, `{theRecog}` lấy từ `physiqueRecognizeLine()`.

### Lựa chọn và hậu quả chính

- **pt0_1.** Gửi Tiểu Linh (Mộc Linh Dị thể) cho Thanh Vân, hoặc để lại với Thiết Lão.
  Nếu gửi lên Thanh Vân, sang pt1_2 nàng bị Huyết Luyện bắt lại ngay trong sơn môn, và lộ ra có nội gián.
- **pt1_1.** Nhường công cho Thác Bạt Liệt thì hắn nợ ngươi, và giúp suốt pt3_1. Tranh công thì hắn bỏ ngươi lại một mình giữa đợt thú xương ở pt3_1, chỉ quay lại khi boss ra.
- **pt1_2.** Đập Huyết Đỉnh ngay, hoặc trả huyết cho nạn nhân. Đập thì Tiểu Linh mất Mộc Linh thể. Trả huyết thì nàng giữ được.
- **pt2_2.** Cứu tù Lôi Linh trước, hoặc đuổi theo Nhiếp Diệu.
  Đuổi theo thì Diệu được cứu kịp. Cứu tù trước thì Diệu bị hút mất một nửa Thuần Dương.
- **pt3_3.** Tha Dạ Minh, giao cho Thiên Đình, hoặc kết bạn.
  Kết bạn thì Dạ Minh đi cùng ở pt4_1. Giao nộp thì Dạ Minh thành Ma Ảnh ở pt4_1.
- **pt5_2.** Hoàn Nguyên thì nhận Hỗn Độn thể. Trả lại thì mọi thể chất bị cướp về chủ: nhận phần thưởng lớn và kết khác.

## NPC mới

| Mã | Tên | Vai | Thể chất |
|---|---|---|---|
| thiet_lao | Thiết Lão Cốt | Thầy luyện thể, giữ Đá Thử Thể ở Vân Long | Phàm thể (luyện tới thép) |
| a_thach | A Thạch | Cháu Thiết Lão, **đồng hành** hồi 0–I | Hậu Thổ thể |
| tieu_linh | Tiểu Linh | Bé gái bị bắt ở Cổ Lạc | Mộc Linh thể |
| thac_bat_liet | Thác Bạt Liệt | **Đối thủ**, sau thành **đồng hành** (pt1_1, pt3_1) | Liệt Diễm thể |
| cuu_xich_ha | Cừu Xích Hà | Đường chủ Huyết Đỉnh, Huyết Luyện Tông (boss) | ghép Kim Cương |
| nhiep_suong | Nhiếp Sương | **Đồng hành** hồi II, kết | Thái Âm thể |
| nhiep_dieu | Nhiếp Diệu | Anh song sinh bị bắt | Thuần Dương thể |
| hoa_bat_ta | Hoa Bất Tà | Thể Sứ của Đoạt Thể Minh (boss II, IV) | ghép Lôi Linh + Thái Âm giả |
| co_hoang | Cơ Hoang (tàn hồn) | Thầy hồi III, Hoang Cổ Thánh thể cuối cùng | Hoang Cổ Thánh thể |
| da_minh | Dạ Minh | Thánh thể bị cả trời lẫn Minh săn, **đồng hành** IV | Cửu U Ma thể |
| tram_thanh_pho | Phó Sứ Trảm Thánh Ty | Quan Thiên Đình giữ Trảm Thánh Lệnh (boss) | — |
| dao_gia_vo_danh | Đạo Giả Vô Danh | Người chỉ đường tới Hỗn Độn | — |
| khuong_vo_tuong | Khương Vô Tướng | **Kẻ chủ mưu**, Vạn Thể Ma Tôn | Phàm thể ghép vạn thể |

## Quái mới (dựa trên kind có sẵn; hành vi = kind + path + hệ + kỹ năng riêng)

| Quái | kind/path | Kỹ năng | Hồi | Cần art mới? |
|---|---|---|---|---|
| Huyết Nô | human/ma | Xích Diễm Châu | 0 | — |
| Huyết Khẩu Lang | beast/yeu | Lưu Vân Bộ (lao) | 0 | — |
| Huyết Đỉnh Hỏa Nô | demon/ma | Xích Diễm Châu, Địa Thứ | I | — |
| Huyết Đỉnh Khôi | golem/the | Địa Thứ, Hậu Thổ Hộ Thân | I | **nên có** (khôi lỗi vạc máu) |
| Thể Huyết Trùng | beast/doc | Thanh Đằng Phược Địa | I | — |
| Ngũ Hành Thể Linh | spirit/phap, đủ 5 hệ | Hàn Băng Tiễn, Xích Diễm Châu, Địa Thứ | I' | — |
| Đoạt Thể Truy Binh | human/ma | Hàn Băng Tiễn, Lưu Vân Bộ | II | — |
| Hàn Thi Thể Nô | spirit/phap | Thương Lãng Quyển | II | — |
| Lôi Văn Giao | dragon/long | Lôi Quang Liên Tỏa | II | — |
| Ngục Tốt Đoạt Thể | human/the | Kim Cương Chấn Địa | II | — |
| Âm Dương Huyết Sát | demon/ma | Thương Lãng, Phượng Dực | II | — |
| Cốt Hoang Thú | beast/yeu | Kim Cương Chấn Địa | III | **nên có** (thú xương cổ) |
| Di Cốt Thủ Hộ | golem/the | Hộ Thể Kiếm Luân | III | — |
| Trảm Thánh Vệ | human/kiem | Hộ Thể Kiếm Luân, Phù Lục Trấn Tà | III | — |
| Thánh Văn Khóa Linh | spirit/tran | Phù Lục Trấn Tà, Huyền Minh Thủy Lao | III | — |
| Cửu U Ma Ảnh | demon/ma | Huyết Ảnh Phân Thân, Băng Phong | III | — |
| Ghép Thể Khôi | golem/the, nhiều hệ | Như Lai Thần Chưởng, Cửu Phẩm Kim Liên | IV | **nên có** (khôi ghép nhiều thân) |
| Huyết Trì Ma Linh | spirit/ma | Huyết Ảnh Phân Thân, Huyết Hải Phiên Đào | IV | — |
| Nguyên Thể Tàn Vang | chaos/ma | Thôn Thiên Ma Uyên, Đạo Hóa Vạn Vật | V | **nên có** (bóng người hỗn độn) |
| Hỗn Độn Thể Thú | beast/yeu | Chung Cực Nhất Kiếm (lao) | V | — |

Boss: Huyết Khẩu Lang Đầu, Thác Bạt Liệt, Cừu Xích Hà, Hàn Thi Thể Sứ, Lôi Ngục Ngục Chủ, Hoa Bất Tà (2 lần), Hoang Cổ Cốt Thú, Phó Sứ Trảm Thánh Ty, Cửu U Ma Ảnh Vương, Vạn Thể Ghép Khôi, Thái Cổ Thánh Ảnh, Khương Vô Tướng (2 lần: lần đầu thua theo kịch bản).
Boss **cần art riêng**: Khương Vô Tướng (thân ghép nhiều thể chất), Vạn Thể Ghép Khôi, Hoang Cổ Cốt Thú.

## Móc nối (hook nhỏ)

- `js/combat/enemy.js` `buildEnemy`: nếu tên khớp quái của tuyến thì lấy path/hệ/kỹ năng riêng (`physArcFoe`).
- `index.html`, `scripts/simulateBalance.js`: nạp 2 file mới sau `questchain.js`.
- Cả tuyến bật `crossWorld`: người cảnh giới cao vẫn xuống lại giới dưới được để bắt đầu.
- Hồi III cần cảnh Huyền Tiên trở lên, vì Thập Vạn Đại Sơn chỉ mở sau nhiệm vụ chính mc13_0.
