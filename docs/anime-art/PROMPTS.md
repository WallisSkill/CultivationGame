# Bộ prompt vẽ chân dung anime (quốc mạn)

Dùng cho Midjourney, NovelAI, Stable Diffusion, ChatGPT tạo ảnh… Prompt viết bằng tiếng Anh vì các AI vẽ ảnh hiểu tiếng Anh tốt nhất.

## Cách dùng

1. Mỗi prompt bên dưới = **PHONG CÁCH CHUNG** + **phần riêng** của nhân vật. Luôn dán phong cách chung ở đầu để mọi ảnh cùng một nét vẽ.
2. Tạo vài lần, chọn ảnh đẹp nhất. Nếu công cụ có "giữ phong cách" (Midjourney `--sref`, `--cref`; NovelAI "vibe transfer"), lấy ảnh đẹp đầu tiên làm mẫu cho các ảnh sau.
3. Lưu PNG, đặt **đúng tên file** ghi ở mỗi mục, bỏ vào `assets/portraits/`.
4. Chạy lệnh dưới đây rồi tải lại game. Ảnh sẽ hiện ở bảng nhân vật (C) và khung hội thoại; ai chưa có ảnh vẫn dùng hình cũ.

```powershell
node scripts/buildPortraits.js
```

### Thông số ảnh

- Tỉ lệ **3:4 dọc** (ví dụ 768×1024), chân dung **bán thân từ ngực trở lên**, mặt hơi nghiêng ¾.
- Nền **trong suốt** hoặc **một màu giấy kem trơn** `#efe6d2` (không vẽ cảnh).
- PNG, dưới 1 MB mỗi ảnh là đủ.

### PHONG CÁCH CHUNG (dán ở đầu mọi prompt)

```
Chinese donghua anime style, xianxia cultivation fantasy, bust portrait from chest up, three-quarter view, clean sharp lineart, cel shading with soft gradient highlights, large detailed expressive eyes with bright highlights, delicate face, flowing silky hair strands, layered hanfu robes with fine gold embroidery, subtle rim light, plain cream paper background, high detail, masterpiece
```

Midjourney thêm ở cuối: `--ar 3:4 --niji 6 --style raw`

### Prompt phủ định (Stable Diffusion / NovelAI)

```
lowres, blurry, extra fingers, deformed hands, bad anatomy, cropped head, text, watermark, signature, logo, western clothing, modern clothing, armor plates, photorealistic, 3d render, busy background, multiple people
```

---

## 1. Nhân vật chính theo đạo lộ

Tên file: `player_<đạo>_<m|f>.png` (m = nam, f = nữ). Nếu bạn chỉ làm một bản cho mỗi đạo, game dùng bản nam cho cả nữ và ngược lại.

| Đạo | File nam | File nữ | Phần riêng của prompt |
|---|---|---|---|
| Kiếm tu | `player_kiem_m.png` | `player_kiem_f.png` | `young sword cultivator, long black hair with a high topknot and small gold crown, red hair ribbon, navy blue long robe split at the sides, white inner collar, gold trim, slender jian sword held upright, calm determined gaze, blue eyes` |
| Phật tu | `player_phat_m.png` | `player_phat_f.png` | `young buddhist monk cultivator, shaved head (male) or short hair with veil (female), saffron and crimson kasaya draped over one shoulder, prayer beads, golden staff with rings, serene gentle eyes, faint golden halo` |
| Đan tu | `player_dan_m.png` | `player_dan_f.png` | `young alchemist cultivator, long hair loosely tied with a jade hairpin, flowing pale green and white robe, small bronze pill furnace or gourd at the waist, faint green herbal glow, kind eyes` |
| Pháp tu | `player_phap_m.png` | `player_phap_f.png` | `young spell cultivator, long flowing hair with silver hairpin, wide-sleeved deep blue and white robe, floating talisman papers and water spirit runes around, glowing blue eyes` |
| Ma tu | `player_ma_m.png` | `player_ma_f.png` | `young demonic cultivator, long dark hair with crimson streak, black and dark red robe with fur collar and jagged hem, red eyes, faint blood-red mist, confident smirk` |
| Thể tu | `player_the_m.png` | `player_the_f.png` | `young body cultivator, muscular build, sleeveless short martial tunic, headband, wrapped forearms, earthy brown and gold colors, fierce eyes` |
| Trận tu | `player_tran_m.png` | `player_tran_f.png` | `young formation master, long hair in a neat bun, scholarly ochre and white robe, glowing golden array circle and trigram symbols floating behind, holding a compass disc, sharp clever eyes` |
| Thú tu | `player_yeu_m.png` | `player_yeu_f.png` | `young beast clan cultivator, tiger ears, wild long hair, fur-trimmed tribal robe, amber slit eyes, fangs, claw marks` |
| Xà tu | `player_doc_m.png` | `player_doc_f.png` | `young serpent clan cultivator, sleek green-black hair, emerald scales on cheek, poison green robe, golden slit pupils, small snake coiled on shoulder` |
| Long tu | `player_long_m.png` | `player_long_f.png` | `young dragon clan cultivator, small dragon horns, long teal hair, blue and silver robe with dragon scale patterns, glowing cyan eyes, water swirling` |
| Cầm tu | `player_cam_m.png` | `player_cam_f.png` | `young bird clan cultivator, feathered hair ornaments, crimson and gold robe, feather mantle, holding a bow, sharp golden eyes` |
| Hồ tu | `player_ho_m.png` | `player_ho_f.png` | `young fox clan cultivator, fox ears, long silver hair, alluring smile, pink and white layered robe, fox tail visible, violet eyes` |

## 2. Nhóm NPC (dùng chung cho mọi NPC cùng loại)

Tên file: `group_<nhóm>_<m|f>.png`. Một ảnh cho cả nhóm. Làm bản nam trước; bản nữ không có thì game dùng bản nam.

| Nhóm | File | Phần riêng của prompt |
|---|---|---|
| Trưởng lão, chưởng môn | `group_court_m.png` | `elderly sect master, long white hair and long white beard, tall gold crown, rich blue court robe with embroidered clouds, horsetail whisk, wise calm eyes` |
| Nho sinh, thầy thuốc, chưởng quỹ | `group_scholar_m.png` / `group_scholar_f.png` | `scholarly cultivator, neat hair with jade hairpin, light wide-sleeved robe, folding fan, gentle smile` |
| Sư tỷ, tiên tử | `group_dancer_f.png` | `elegant female cultivator, long black hair with hairpins and tassels, light gauze layered robe with floating ribbons, sword at the hip, graceful` |
| Đệ tử | `group_martial_m.png` / `group_martial_f.png` | `young sect disciple, hair in a ponytail, practical short martial robe with sash, wrist guards, sword on back, earnest expression` |
| Đạo sĩ áo dài | `group_dao_m.png` / `group_dao_f.png` | `taoist cultivator, hair in a topknot with wooden pin, long plain grey-blue robe, calm` |
| Tướng, thủ vệ | `group_armor_m.png` | `celestial general, ornate lamellar armor with gold trim, red cape, helmet plume, spear, stern` |
| Thợ rèn | `group_brawler_m.png` | `burly blacksmith, bare muscular arms, leather apron, headband, soot on face, holding a forging hammer, friendly grin` |
| Tăng nhân | `group_phat_m.png` | `buddhist monk, shaved head, red and gold kasaya, prayer beads, khakkhara staff, compassionate` |
| Dân làng | `group_peasant_m.png` / `group_peasant_f.png` | `humble villager, conical straw hat, simple short linen tunic with rolled sleeves, kind weathered face` |
| Ma đầu | `group_ma_m.png` | `demonic lord, long crimson hair, black and red robe with spikes and fur collar, glowing red eyes, menacing` |
| Hồn ma | `group_wraith_m.png` / `group_wraith_f.png` | `ghostly spirit, translucent pale skin, tattered white gauze robe fading into mist, long loose hair, sad hollow eyes` |
| Vu tộc | `group_tribal_m.png` | `ancient shaman warrior, tribal tattoos, fur and hide garments, bone necklace, wild hair` |

## 3. NPC chính trong cốt truyện

Tên file: `npc_<mã>.png`. Ảnh riêng sẽ được ưu tiên hơn ảnh nhóm.

| NPC | File | Phần riêng của prompt |
|---|---|---|
| Tô Thanh Dao, sư tỷ Thanh Vân | `npc_to_dao.png` | `beautiful young woman, long straight black hair with a jade hairpin, green eyes, green and white layered robe, slender jade-green glowing sword, gentle but strong` |
| Lăng Phong, thiên kiêu Thanh Vân | `npc_lang_phong.png` | `proud handsome young swordsman, dark blue hair in a high ponytail, white robe with blue trim, glowing sky-blue sword, arrogant smile` |
| Vân Hạc Chân Nhân, chưởng môn | `npc_chuong_mon.png` | `kindly old sect leader, white hair and long beard, gold guan crown, sky blue robe with crane embroidery` |
| Thủy Bà, trưởng thôn | `npc_thuy_ba.png` | `old village headwoman, grey hair in a bun, brown simple robe, warm wrinkled smile` |
| Lão Mặc, kẻ quét lá | `npc_mac.png` | `old leaf sweeper hiding great power, grey hair and beard, worn grey robe, bamboo broom staff, half-closed knowing eyes` |
| Hàn Băng Tiên Tử | `npc_han_bang.png` | `ice fairy, long white hair, pale skin, ice blue eyes, pale blue gauze robe, snowflakes and frost aura, cold aloof beauty` |
| Cửu U Ma Quân | `npc_ma_quan.png` | `demon emperor, long dark crimson hair, black robe, red eyes, crimson spear, red demonic aura` |
| Hắc Bào Trưởng Lão, kẻ phản đồ | `npc_phan_do_say.png` | `treacherous elder, silver hair, black robe, cold sneer, red sinister aura` |
| Vân Nguyệt, thủ lĩnh Tán Tiên | `npc_van_nguyet.png` | `free immortal leader, long purple hair, violet robe, purple eyes, feather fan, mysterious smile` |
| Dao Trì Thánh Mẫu | `npc_dao_tri_mau.png` | `celestial queen mother, black hair in an elaborate updo with phoenix crown, white and pale blue imperial robe, pink aura, regal` |
| Hạo Thiên Tiên Đế | `npc_tien_de.png` | `heavenly emperor, black hair and beard, golden imperial dragon robe, gold crown, golden sword, majestic golden aura` |
| Đa Bảo Đạo Nhân | `npc_da_bao.png` | `jovial treasure-collecting taoist, bald, golden robe, holding a glowing golden orb, many treasures hanging` |
| Thái Thanh Thánh Nhân | `npc_thai_thanh.png` | `supreme sage, white hair and long beard, plain white robe, golden halo, fan, gourd at the waist, transcendent calm` |
| Nguyên Thủy Thiên Tôn | `npc_nguyen_thuy.png` | `supreme sage, black hair and beard, cream robe, golden halo, golden banner staff, solemn` |
| Thông Thiên Giáo Chủ | `npc_thong_thien.png` | `sword sage, black hair, dark robe, red halo, four floating swords behind, fierce` |
| Nữ Oa Nương Nương | `npc_nu_oa.png` | `creator goddess, long black hair, green robe, emerald halo, serpent lower body, holding a glowing green orb, motherly` |

Muốn thêm NPC khác: tên file là `npc_` + mã NPC trong code (ví dụ `npc_lang_phong`). Nhờ tôi tra mã nếu cần.

---

## 4. Nhân vật di chuyển trên bản đồ (hình toàn thân)

AI vẽ ảnh rất giỏi một ảnh đẹp, nhưng **rất kém khi vẽ nhiều khung động tác giống hệt nhau** (đi, chém…): mỗi khung mặt, áo, kiếm lại lệch một chút nên ghép lại sẽ giật. Vì vậy làm theo 2 mức:

### Mức 1 (nên làm trước): một hình toàn thân đứng, game tự làm chuyển động

Mỗi nhân vật chỉ cần **một ảnh toàn thân**. Game sẽ tự cho nhún bước, nghiêng người, lật trái phải, vạt áo, hiệu ứng chém bằng code.

Tên file: giống chân dung nhưng thêm `_full`, ví dụ `player_kiem_m_full.png`, `npc_to_dao_full.png`, `group_peasant_m_full.png`.

Yêu cầu ảnh:
- **Toàn thân từ đầu tới chân**, đứng thẳng, **nhìn nghiêng ¾ sang phải**, hai chân chạm đất, không bị cắt chân.
- **Nền trong suốt** (nếu công cụ không cho, dùng nền trắng trơn rồi xóa nền bằng remove.bg hoặc Photoshop).
- Tỉ lệ dọc **1:2** (ví dụ 512×1024).

Thay đoạn đầu của PHONG CÁCH CHUNG bằng đoạn này, giữ nguyên phần riêng của nhân vật ở mục 1–3:

```
Chinese donghua anime style, xianxia cultivation fantasy, full body character standing, head to toe visible, feet on the ground, three-quarter view facing right, neutral standing pose, game character sprite, clean sharp lineart, cel shading, flowing robes and hair, transparent background, no shadow on ground, centered, high detail
```

Midjourney thêm: `--ar 1:2 --niji 6 --style raw`

### Mức 2 (tùy chọn, khó hơn): bảng khung đi bộ

Chỉ nên thử khi đã có hình toàn thân ưng ý. Gửi kèm hình đó làm ảnh mẫu (ChatGPT: đính kèm ảnh; Midjourney: `--cref`), rồi dùng:

```
sprite sheet of the same character from the reference image, 4 frames walking cycle in a single horizontal row, three-quarter view facing right, identical outfit hair and colors in every frame, evenly spaced, same size, full body, transparent background, game animation frames
```

Tên file: `player_kiem_m_walk.png` (4 khung nằm ngang, cùng kích thước). Nếu các khung lệch nhau quá, bỏ qua mức 2; mức 1 đã đủ đẹp.
