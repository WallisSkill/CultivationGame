# Thế giới mở

Đang bật cho Phàm Giới (`OPEN_WORLDS` trong `js/world/openworld.js`).

## Tọa độ
- Tọa độ cõi = tọa độ Thiên Hạ Đồ × 96 (Phàm Giới 120.000 × 71.040).
- Mọi hệ cũ vẫn tính theo tọa độ riêng của `state.location` (khung). `OpenLand.byId[id].x0/y0` là gốc của khung trên đất cõi.
- `state.location` là nơi có tên gần nhất vào được. Qua đường giữa hai nơi thì `OpenWorld.rebase` dời mọi vật sang khung mới; cảnh mới được dựng sẵn từng chặng (`prepare`).
- `OpenWorld.inside` mới là nơi đã thật sự bước vào; nhiệm vụ "đi tới" dùng `OpenWorld.reached(id)`.

## Tệp
- `openworld.js`: hình thế (vùng, sông, núi, đường mòn, biển), va chạm, tìm đường, đổi khung, kết giới.
- `openwild.js`: mảnh đất 1536 sinh theo hạt giống: cây đá, lãnh địa quái, thú vương, 13 loại kỳ ẩn, hang động.
- `openground.js`: nướng mặt đất theo ô 512, chia nhiều khung hình.
- `openmap.js`: tranh toàn cõi, sương mù, bản đồ nhỏ, mốc đường.

## Lưu
`state.ow` chỗ đứng, `state.owFog` sương mù (khoảng 2 KB), `state.owFound` kỳ ẩn (1 đã thấy, 2 đã mở), `state.veinWild` đang ngồi linh mạch hoang.

## Mở thêm một cõi
Thêm id cõi vào `OPEN_WORLDS`, thêm loài vào `OW_FAUNA` và tên vùng vào `OW_NAMES` cho quần xã còn thiếu, rồi kiểm khoảng cách giữa các nơi (khe hở nên trên 3.000).

## Động phủ trên đất mở
- Cửa động lưu theo tọa độ riêng của nơi gần nhất lúc đặt (`state.phuCua[nơi]`), nên có thể âm hoặc vượt khổ nơi đó. `phuNearDoors()` đổi cửa của các nơi lân cận về khung đang đứng.
- Gian trong (`sceneState.room`) thì `owOn()` là false; hang và bí cảnh là `OpenWorld.pocket`. Hai thứ không bao giờ cùng lúc.
- Khóa cửa và phá khóa: `js/world/dongphu_khoa.js`.
