# Thế giới mở

Cõi nào có mục trong `OW_REALMS` (khai bằng `owDefine`) thì cõi đó mở. Phàm Giới khai ở `openwild.js`, mỗi cõi khác một tệp `js/world/openrealm_*.js`.

## Tọa độ
- Tọa độ cõi = tọa độ Thiên Hạ Đồ × `OW.K` (mỗi cõi một tỉ lệ; Phàm Giới × 96 = 120.000 × 71.040).
- Mọi hệ cũ vẫn tính theo tọa độ riêng của `state.location` (khung). `OpenLand.byId[id].x0/y0` là gốc của khung trên đất cõi.
- `state.location` là nơi có tên gần nhất vào được. Qua đường giữa hai nơi thì `OpenWorld.rebase` dời mọi vật sang khung mới; cảnh mới được dựng sẵn từng chặng (`prepare`).
- `OpenWorld.inside` mới là nơi đã thật sự bước vào; nhiệm vụ "đi tới" dùng `OpenWorld.reached(id)`.

## Tệp
- `openrealms.js`: sổ phong thổ từng cõi (`owDefine`), vực, cầu, chỗ cạn dùng chung, kỳ ẩn khai thêm (`owSpot`).
- `openworld.js`: hình thế (vùng, sông, núi, đường mòn, biển), va chạm, tìm đường, đổi khung, kết giới.
- `openwild.js`: mảnh đất 1536 sinh theo hạt giống: cây đá, lãnh địa quái, thú vương, 13 loại kỳ ẩn, hang động.
- `openground.js`: nướng mặt đất theo ô 512, chia nhiều khung hình.
- `openmap.js`: tranh toàn cõi, sương mù, bản đồ nhỏ, mốc đường.

## Lưu
`state.ow` chỗ đứng, `state.owFog` sương mù (khoảng 2 KB), `state.owFound` kỳ ẩn (1 đã thấy, 2 đã mở), `state.veinWild` đang ngồi linh mạch hoang.

## Mở thêm một cõi
Viết `openrealm_<id>.js` gọi `owDefine(id, {...})`, thêm thẻ script sau `openmap.js`. Các mục:
- `K`, `riverW`, `belt(h, hard)`: tỉ lệ, bề rộng sông, loại ranh giới giữa hai vùng. Khe hở giữa hai nơi nên trên 3.000.
- `gulf`: ranh giới là khoảng hụt có vách (mây, tinh không) thay cho nước; `waterRamp`: dải màu nước riêng.
- `bridge`, `ford`, `road` (đèn, mặt đường), `peak`, `extra` (vật rải thêm, `hover` là vật lơ lửng), `ghosts`, `air`.
- `fauna`, `names`, `steles`, `hermits`, `spots` (trọng số kỳ ẩn), `king` (tên gọi thú vương).
- `owSpot(loại, chữ trên bản đồ, {...})`: `tale` là chuyện kể có lựa chọn (việc nhận ghi ở `owTaleDo`), `guide` là linh vật dẫn đường, `art` dựng hình.

## Động phủ trên đất mở
- Cửa động lưu theo tọa độ riêng của nơi gần nhất lúc đặt (`state.phuCua[nơi]`), nên có thể âm hoặc vượt khổ nơi đó. `phuNearDoors()` đổi cửa của các nơi lân cận về khung đang đứng.
- Gian trong (`sceneState.room`) thì `owOn()` là false; hang và bí cảnh là `OpenWorld.pocket`. Hai thứ không bao giờ cùng lúc.
- Khóa cửa và phá khóa: `js/world/dongphu_khoa.js`.
