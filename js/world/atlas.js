/* ===========================================================
   BẢN ĐỒ THẾ GIỚI — 7 cõi, mỗi cõi một đồ thị địa điểm.
   x/y theo khung 1000×560. links: tên địa điểm nối đường bộ.
   qi: nồng độ linh khí, nhân tốc độ bế quan tại chỗ.
   services: shop (cửa hàng), forge (lò rèn), board (bảng treo thưởng).
   forgeGrade: bậc lò rèn trong FORGE_GRADES, nơi trọng điểm bậc cao hơn.
=========================================================== */
const E = (name, kind) => ({ name, kind });

const LOCATIONS = {
    /* ---- Phàm Giới ---- */
    thanh_thuy: { world: 'pham', name: 'Thanh Thủy Thôn', icon: '🏡', x: 120, y: 430, type: 'town', qi: 0.9, minR: 0, maxR: 1, links: ['hac_phong', 'thanh_van'], services: ['shop'], desc: 'Làng nhỏ ven suối, chỉ có ruộng và một lão già quét lá.', enemies: [E('Sói Đói', 'beast')] },
    hac_phong: { world: 'pham', name: 'Hắc Phong Trại', icon: '🏴', x: 90, y: 230, type: 'wild', qi: 0.9, minR: 0, maxR: 1, maxS: 1, links: ['thanh_thuy', 'vu_moc_lam'], desc: 'Sơn trại của bọn thổ phỉ tu tà pháp.', enemies: [E('Thổ Phỉ', 'human'), E('Hắc Lang', 'beast')] },
    thanh_van: { world: 'pham', name: 'Thanh Vân Tông', icon: '⛩️', x: 330, y: 330, type: 'sect', qi: 1.25, minR: 0, maxR: 2, links: ['thanh_thuy', 'van_long', 'vu_moc_lam'], services: ['shop', 'forge', 'board'], desc: 'Đại tông chính đạo. Động phủ đệ tử có linh khí dày đặc.', enemies: [E('Khôi Lỗi Thí Luyện', 'golem')] },
    vu_moc_lam: { world: 'pham', name: 'Vạn Mộc Lâm', icon: '🌲', x: 300, y: 120, type: 'wild', qi: 1.05, minR: 1, maxR: 3, links: ['hac_phong', 'thanh_van', 'xich_diem'], desc: 'Rừng nguyên sinh đầy yêu thú và linh thảo.', enemies: [E('Thanh Lân Mãng', 'dragon'), E('Mộc Yêu', 'golem'), E('Yêu Lang', 'beast')] },
    van_long: { world: 'pham', forgeGrade: 1, name: 'Vân Long Thành', icon: '🏯', x: 540, y: 390, type: 'town', qi: 1.0, minR: 1, maxR: 5, links: ['thanh_van', 'xich_diem', 'bang_phong'], services: ['shop', 'forge', 'board'], desc: 'Thành lớn nhất phàm giới, chợ pháp bảo ngày đêm tấp nập.', enemies: [E('Tán Tu Lang Thang', 'human')] },
    xich_diem: { world: 'pham', forgeGrade: 2, name: 'Xích Diệm Sơn', icon: '🌋', x: 590, y: 150, type: 'wild', qi: 1.1, minR: 3, maxR: 6, links: ['vu_moc_lam', 'van_long', 'ma_uyen'], services: ['forge'], desc: 'Núi lửa ngàn năm, địa hỏa cuồn cuộn.', enemies: [E('Hỏa Ma', 'demon'), E('Dung Nham Cự Nhân', 'golem')] },
    bang_phong: { world: 'pham', name: 'Băng Phong Cốc', icon: '🏔️', x: 760, y: 470, type: 'wild', qi: 1.15, minR: 4, maxR: 7, links: ['van_long', 'phi_thang'], desc: 'Thung lũng băng tuyết, nơi ẩn cư của Hàn Băng Tiên Tử.', enemies: [E('Băng Hồn', 'spirit'), E('Tuyết Yêu', 'beast')] },
    ma_uyen: { world: 'pham', name: 'Vô Tận Ma Uyên', icon: '🕳️', x: 800, y: 120, type: 'dungeon', qi: 1.2, minR: 6, maxR: 8, links: ['xich_diem', 'phi_thang'], desc: 'Vực sâu thông xuống ma giới, ma khí xé rách thần hồn.', enemies: [E('Vực Ma', 'demon'), E('Cốt Tướng', 'spirit')] },
    phi_thang: { world: 'pham', forgeGrade: 1, name: 'Phi Thăng Đài', icon: '🌠', x: 920, y: 300, type: 'gate', qi: 1.3, minR: 7, maxR: 8, links: ['bang_phong', 'ma_uyen'], gate: { to: 'phi_thang_tri', minutes: 360, flag: 'world_tien' }, services: ['shop', 'forge'], desc: 'Đài đá cổ dẫn lên Tiên Giới. Lôi vân chưa từng tan.', enemies: [E('Lôi Thú', 'beast')] },

    /* ---- Tiên Giới ---- */
    phi_thang_tri: { world: 'tien', name: 'Phi Thăng Trì', icon: '💧', x: 90, y: 300, type: 'gate', qi: 1.1, minR: 9, maxR: 10, links: ['tien_khoang', 'van_tien'], gate: { to: 'phi_thang', minutes: 360 }, desc: 'Nơi tiếp nhận kẻ phi thăng — hoặc nơi kiểm kê họ.', enemies: [E('Giám Binh Thiên Đình', 'human')] },
    tien_khoang: { world: 'tien', restCell: 'Hốc đá của tiên nô', name: 'Vô Quang Tiên Khoáng', icon: '⛏️', x: 240, y: 120, type: 'dungeon', qi: 1.0, minR: 9, maxR: 11, links: ['phi_thang_tri', 'thien_ha'], desc: 'Hầm mỏ nơi tiên nô đào linh tủy đến chết.', enemies: [E('Đốc Công Tiên Khoáng', 'human'), E('Khoáng Thi', 'spirit')] },
    van_tien: { world: 'tien', forgeGrade: 1, name: 'Vạn Tiên Thành', icon: '🏛️', x: 330, y: 400, type: 'town', qi: 1.2, minR: 9, maxR: 12, links: ['phi_thang_tri', 'dao_tri', 'thien_ha'], services: ['shop', 'forge', 'board'], desc: 'Thành của tán tiên, nơi tin tức và pháp bảo chảy về.', enemies: [E('Tiên Đạo Tặc', 'human')] },
    thien_ha: { world: 'tien', name: 'Thiên Hà Tinh Hải', icon: '🌌', x: 520, y: 170, type: 'wild', qi: 1.25, minR: 10, maxR: 13, links: ['tien_khoang', 'van_tien', 'tay_thien_mon', 'bac_thien_mon'], desc: 'Dải ngân hà chảy ngang bầu trời tiên giới.', enemies: [E('Tinh Giao', 'dragon'), E('Tinh Hồn', 'spirit')] },
    dao_tri: { world: 'tien', forgeGrade: 1, name: 'Dao Trì', icon: '🪷', x: 590, y: 440, type: 'sect', qi: 1.35, minR: 11, maxR: 18, links: ['van_tien', 'nam_thien_mon'], services: ['forge'], desc: 'Ao tiên của Dao Trì Thánh Mẫu, linh khí ngưng thành sương.', enemies: [E('Dao Trì Hộ Vệ', 'human')] },
    nam_thien_mon: { world: 'tien', name: 'Nam Thiên Môn', icon: '🚪', x: 750, y: 402, type: 'town', qi: 1.2, minR: 13, maxR: 18, links: ['dao_tri', 'u_minh', 'lang_tieu', 'dong_thien_mon'], services: ['shop', 'board'], size: [6000, 3800], desc: 'Đô thành phương Nam của Viêm Đế: mái đỏ, chợ thuốc, bếp lửa không tắt. Thập vạn thiên binh giữ cổng.', enemies: [E('Thiên Binh', 'human'), E('Cự Linh Thần', 'golem')] },
    lang_tieu: { world: 'tien', name: 'Lăng Tiêu Bảo Điện', icon: '👑', x: 750, y: 316, type: 'gate', qi: 1.4, minR: 14, maxR: 18, links: ['nam_thien_mon', 'dong_thien_mon', 'tay_thien_mon', 'bac_thien_mon'], gate: { to: 'tu_tieu', minutes: 480, flag: 'world_thanh' }, desc: 'Ngai vàng của Tiên Đế giữa vòng tường trời, bốn thành canh bốn phía. Phía sau là lối lên Thánh Giới.', enemies: [E('Kim Giáp Tiên Tướng', 'human')] },
    da_bao: { world: 'tien', forgeGrade: 1, name: 'Đa Bảo Thị', icon: '🏮', x: 965, y: 262, type: 'town', qi: 1.2, minR: 18, maxR: 18, links: ['dong_thien_mon', 'phu_tang'], services: ['shop', 'forge', 'board'], desc: 'Chợ đêm của Đa Bảo Đạo Nhân sát Lăng Tiêu Điện, nơi duy nhất bán đồ cấp Thánh.', enemies: [E('Thánh Giới Đạo Tặc', 'human')] },

    /* ---- Giáo phái của Lục Thánh dưới Tiên Giới ---- */
    nhan_giao: { world: 'tien', name: 'Nhân Giáo Thủ Dương Sơn', icon: '☯️', x: 1090, y: 400, type: 'sect', qi: 1.3, minR: 14, maxR: 18, links: ['dong_thien_mon', 'xien_giao'], desc: 'Biệt viện Nhân Giáo của Thái Thanh Thánh Nhân dưới Tiên Giới.', enemies: [E('Nhân Giáo Hộ Sơn Khôi', 'golem')] },
    xien_giao: { world: 'tien', name: 'Xiển Giáo Côn Luân Sơn', icon: '🏔️', x: 1190, y: 500, type: 'sect', qi: 1.3, minR: 14, maxR: 18, links: ['nhan_giao', 'kim_bang', 'tay_giao'], desc: 'Biệt viện Xiển Giáo, chép lại thiên mệnh do Ngọc Hư truyền xuống.', enemies: [E('Xiển Giáo Môn Nhân', 'human')] },
    tiet_giao: { world: 'tien', name: 'Tiệt Giáo Kim Ngao Đảo', icon: '⚔️', x: 1420, y: 310, type: 'sect', qi: 1.3, minR: 14, maxR: 18, links: ['phu_tang', 'kim_bang'], desc: 'Đảo của Tiệt Giáo, hữu giáo vô loại, ai đến cũng phải rút kiếm.', enemies: [E('Tiệt Giáo Ngoại Môn', 'human')] },
    oa_giao: { world: 'tien', name: 'Nữ Oa Miếu', icon: '🐍', x: 1420, y: 650, type: 'sect', qi: 1.3, minR: 14, maxR: 18, links: ['kim_bang', 'yeu_hoang_dien'], desc: 'Miếu thờ Nữ Oa Nương Nương giữa rừng tượng đất.', enemies: [E('Tượng Đất Giữ Miếu', 'golem')] },
    tay_giao: { world: 'tien', name: 'Tây Phương Giáo Tu Di Sơn', icon: '🪔', x: 1100, y: 560, type: 'sect', qi: 1.3, minR: 14, maxR: 18, links: ['xien_giao', 'hoa_long_tri'], desc: 'Đạo tràng của Tây Phương giáo, chuông sớm vọng tới tận Đông Thiên Môn.', enemies: [E('Tu Di Hộ Pháp', 'human')] },

    /* ---- Thánh Giới ---- */
    tu_tieu: { world: 'thanh', name: 'Tử Tiêu Cung', icon: '🟣', x: 500, y: 90, type: 'gate', qi: 1.3, minR: 19, maxR: 22, links: ['bat_canh', 'ngoc_hu', 'thanh_thi'], gate: { to: 'lang_tieu', minutes: 480 }, desc: 'Nơi Đạo Tổ từng giảng đạo, Lục Thánh nghị sự.', enemies: [E('Tử Tiêu Đồng Ảnh', 'spirit')] },
    bat_canh: { world: 'thanh', forgeGrade: 2, name: 'Bát Cảnh Cung', icon: '☯️', x: 180, y: 180, type: 'sect', qi: 1.35, minR: 19, maxR: 22, links: ['tu_tieu', 'thanh_thi'], services: ['forge'], desc: 'Đạo tràng của Thái Thanh Thánh Nhân.', enemies: [E('Hoàng Cân Lực Sĩ', 'golem')] },
    ngoc_hu: { world: 'thanh', name: 'Ngọc Hư Cung', icon: '🏔️', x: 820, y: 180, type: 'sect', qi: 1.35, minR: 19, maxR: 22, links: ['tu_tieu', 'bich_du'], desc: 'Xiển giáo tổ đình của Nguyên Thủy Thiên Tôn.', enemies: [E('Ngọc Hư Kiếm Ảnh', 'spirit')] },
    thanh_thi: { world: 'thanh', forgeGrade: 1, name: 'Tử Tiêu Thị', icon: '🏮', x: 420, y: 300, type: 'town', qi: 1.2, minR: 19, maxR: 22, links: ['tu_tieu', 'bat_canh', 'bich_du', 'oa_hoang'], services: ['shop', 'forge', 'board'], desc: 'Khu chợ không người. Lục Thánh để đan dược trên sạp, ai lấy thì tự bỏ linh thạch lên cân; binh giáp để trong kho, đợi người cao hơn.', enemies: [E('Tán Đồ Tàn Niệm', 'spirit')] },
    bich_du: { world: 'thanh', name: 'Bích Du Cung', icon: '⚔️', x: 730, y: 380, type: 'sect', qi: 1.35, minR: 20, maxR: 22, links: ['ngoc_hu', 'thanh_thi', 'cuc_lac'], desc: 'Đảo kiếm của Thông Thiên Giáo Chủ. Ngày xưa vạn tiên tới chầu, giờ chỉ còn bóng kiếm.', enemies: [E('Tiệt Giáo Kiếm Ảnh', 'spirit'), E('Tru Tiên Kiếm Linh', 'spirit')] },
    oa_hoang: { world: 'thanh', name: 'Oa Hoàng Cung', icon: '🐍', x: 180, y: 430, type: 'sect', qi: 1.35, minR: 20, maxR: 22, links: ['thanh_thi', 'cuc_lac'], desc: 'Cung điện của Nữ Oa Nương Nương giữa biển mây.', enemies: [E('Xà Vệ Oa Hoàng', 'dragon')] },
    cuc_lac: { world: 'thanh', name: 'Tây Phương Cực Lạc', icon: '🪔', x: 480, y: 480, type: 'gate', qi: 1.4, minR: 21, maxR: 22, links: ['oa_hoang', 'bich_du'], gate: { to: 'van_gioi', minutes: 720, flag: 'world_thien' }, desc: 'Đạo tràng của Chuẩn Đề. Dưới đài sen là khe nứt ra ngoài Thiên Đạo.', enemies: [E('Kim Cương Hộ Pháp', 'golem')] },

    /* ---- Thiên Ma Ngoại Vực: ngoài mép thế giới, nơi các cảnh giới Thiên tu tới cực của Đạo ---- */
    van_gioi: { world: 'thien', name: 'Vạn Giới Phế Tích', icon: '🪨', x: 110, y: 280, type: 'gate', qi: 1.2, minR: 23, maxR: 25, links: ['vo_cuong', 'luan_hoi'], gate: { to: 'cuc_lac', minutes: 720 }, desc: 'Xác các thế giới bị Thiên Đạo thu hoạch trôi lơ lửng.', enemies: [E('Tàn Hồn Vạn Giới', 'spirit'), E('Thiên Đạo Khôi Lỗi', 'golem'), E('Ngoại Vực Thiên Ma', 'chaos')] },
    vo_cuong: { world: 'thien', forgeGrade: 1, name: 'Vô Cương Khách Trạm', icon: '🛖', x: 340, y: 130, type: 'town', qi: 1.2, minR: 23, maxR: 28, links: ['van_gioi', 'khai_thien'], services: ['shop', 'forge', 'board'], desc: 'Quán trọ của những kẻ đã trốn khỏi Thiên Đạo.', enemies: [E('Cực Đạo Tán Tu', 'human')] },
    luan_hoi: { world: 'thien', name: 'Luân Hồi Hải', icon: '🌊', x: 370, y: 440, type: 'wild', qi: 1.3, minR: 24, maxR: 27, links: ['van_gioi', 'khai_thien', 'than_dinh'], desc: 'Biển chứa mọi kiếp người đã qua, kể cả kiếp của ngươi.', enemies: [E('Luân Hồi Sứ', 'spirit'), E('Nghiệp Long', 'dragon')] },
    khai_thien: { world: 'thien', forgeGrade: 2, name: 'Khai Thiên Hoang Nguyên', icon: '🪐', x: 630, y: 200, type: 'wild', qi: 1.4, minR: 25, maxR: 28, links: ['vo_cuong', 'luan_hoi', 'than_dinh'], services: ['forge'], desc: 'Vùng trống nơi ngươi có thể tự khai một phương thiên địa.', enemies: [E('Hư Không Thú', 'beast'), E('Quy Tắc Thể', 'chaos')] },
    than_dinh: { world: 'thien', name: 'Thiên Đạo Thần Đình', icon: '⚖️', x: 900, y: 320, type: 'gate', qi: 1.5, minR: 27, maxR: 28, links: ['luan_hoi', 'khai_thien'], gate: { to: 'bo_hondon', minutes: 960, flag: 'world_hondon' }, desc: 'Trung khu vận hành Thiên Đạo, nơi Đạo Tổ tọa trấn.', enemies: [E('Thiên Phạt Sứ', 'golem'), E('Đạo Vệ', 'human')] },

    /* ---- Hỗn Độn Hải ---- */
    bo_hondon: { world: 'hondon', name: 'Bờ Hỗn Độn', icon: '🌫️', x: 120, y: 300, type: 'gate', qi: 1.3, minR: 29, maxR: 29, links: ['dao_gia_am', 'ma_than_mo'], gate: { to: 'than_dinh', minutes: 960 }, desc: 'Nơi mọi quy tắc tan ra, thời gian không còn thẳng.', enemies: [E('Hỗn Độn Sinh Linh', 'chaos')] },
    dao_gia_am: { world: 'hondon', forgeGrade: 1, name: 'Đạo Giả Am', icon: '🛕', x: 430, y: 130, type: 'town', qi: 1.5, minR: 29, maxR: 29, links: ['bo_hondon', 'hai_tam'], services: ['shop', 'forge', 'board'], desc: 'Am cỏ của các Hỗn Độn Đạo Giả, mỗi người là một vũ trụ.', enemies: [E('Đạo Giả Thí Luyện Khôi', 'golem')] },
    ma_than_mo: { world: 'hondon', forgeGrade: 2, name: 'Ma Thần Mộ', icon: '⚰️', x: 470, y: 440, type: 'dungeon', qi: 1.4, minR: 29, maxR: 29, links: ['bo_hondon', 'hai_tam'], services: ['forge'], desc: 'Nghĩa địa của Tam Thiên Ma Thần sinh trước khai thiên.', enemies: [E('Ma Thần Tàn Hài', 'demon'), E('Hỗn Độn Cự Long', 'dragon')] },
    hai_tam: { world: 'hondon', name: 'Hỗn Độn Hải Tâm', icon: '🌀', x: 860, y: 280, type: 'gate', qi: 1.6, minR: 29, maxR: 29, links: ['dao_gia_am', 'ma_than_mo'], gate: { to: 'tu_khi', minutes: 1440, flag: 'world_hongmong' }, desc: 'Mắt bão của hỗn độn, lối vào Hồng Mông.', enemies: [E('Hải Tâm Ma Thần', 'chaos')] },

    /* ---- Hồng Mông ---- */
    tu_khi: { world: 'hongmong', name: 'Tử Khí Thiên Nguyên', icon: '🌸', x: 150, y: 320, type: 'gate', qi: 1.5, minR: 30, maxR: 30, links: ['co_thu'], gate: { to: 'hai_tam', minutes: 1440 }, desc: 'Đồng cỏ của Hồng Mông Tử Khí, thứ tạo ra Đạo.', enemies: [E('Tử Khí Linh', 'spirit')] },
    co_thu: { world: 'hongmong', forgeGrade: 2, name: 'Hồng Mông Cổ Thụ', icon: '🌳', x: 500, y: 220, type: 'town', qi: 1.7, minR: 30, maxR: 30, links: ['tu_khi', 'chua_te'], services: ['shop', 'forge', 'board'], desc: 'Cây mẹ của vạn đại đạo, tán lá là các chuỗi vũ trụ.', enemies: [E('Cổ Thụ Hộ Linh', 'golem')] },
    chua_te: { world: 'hongmong', name: 'Chúa Tể Tọa', icon: '🪑', x: 860, y: 320, type: 'gate', qi: 1.8, minR: 30, maxR: 30, links: ['co_thu'], gate: { to: 'truong_ha', minutes: 2160, flag: 'world_chungnguyen' }, desc: 'Chiếc ngai trống đặt trên vực thẳm cuối cùng. Chưa từng có ai ngồi.', enemies: [E('Chúa Tể Thân Vệ', 'chaos')] },

    /* ---- Hư Vô Giới: không có đường nối, chỉ vào được bằng cách thắng Đại Kết Cục ---- */
    hu_vo_cung: { world: 'huvo', seat: 'Hư Vô Tọa', seatOnly: true, name: 'Hư Vô Cung', icon: '🌌', x: 500, y: 280, type: 'dungeon', qi: 3.0, minR: 32, maxR: 32, links: [], desc: 'Chỗ ở của Hư Vô Chi Chủ và các đệ tử, mỗi người một ghế.', enemies: [] },
    /* ---- Chung Nguyên ---- */
    truong_ha: { world: 'chungnguyen', forgeGrade: 2, name: 'Trường Hà Tận Cùng', icon: '🌅', x: 220, y: 300, type: 'gate', qi: 1.8, minR: 31, maxR: 31, links: ['chung_dai'], gate: { to: 'chua_te', minutes: 2160 }, services: ['shop', 'forge'], desc: 'Nơi dòng thời gian đổ xuống hư vô.', enemies: [E('Dư Ảnh Của Ngươi', 'spirit')] },
    chung_dai: { world: 'chungnguyen', seat: 'Chung Nguyên Tọa', name: 'Chung Nguyên Đài', icon: '⚪', x: 780, y: 300, type: 'dungeon', qi: 2.0, minR: 31, maxR: 31, links: ['truong_ha'], desc: 'Điểm kết của mọi đạo. Một chiếc ghế trống, cạnh ghế dựng một cây chổi.', enemies: [E('Chung Yên Chi Ảnh', 'chaos')] }
};

/* ---- Đạo tràng các hệ tu: bái nhập, học truyền thừa, săn quái cùng hệ ---- */
const DAO_SITES = {
    kiem_trung: { world: 'pham', services: ['shop'], path: 'kiem', name: 'Kiếm Trủng', icon: '🗡️', x: 470, y: 250, qi: 1.1, minR: 0, maxR: 2, links: ['thanh_van', 'xich_diem'], desc: 'Mộ kiếm ngàn đời, kiếm hồn chưa tan.', enemies: [E('Kiếm Hồn', 'spirit'), E('Kiếm Nô', 'human')] },
    thiet_cot: { world: 'pham', services: ['shop'], path: 'the', name: 'Thiết Cốt Môn', icon: '💪', x: 230, y: 500, qi: 1.05, minR: 0, maxR: 2, links: ['thanh_thuy', 'van_long'], desc: 'Môn phái luyện thể dưới chân mỏ quặng.', enemies: [E('Thiết Cốt Thủ', 'human'), E('Quặng Khôi', 'golem')] },
    huyet_sat: { world: 'pham', services: ['shop'], path: 'ma', name: 'Huyết Sát Giáo', icon: '🩸', x: 700, y: 260, qi: 1.1, minR: 0, maxR: 2, links: ['xich_diem', 'ma_uyen', 'kiem_trung'], desc: 'Ma giáo nuôi người như gia súc.', enemies: [E('Huyết Nô Vệ', 'human'), E('Huyết Ma', 'demon')] },
    huyen_phap: { world: 'pham', services: ['shop'], path: 'phap', name: 'Huyền Pháp Các', icon: '🔮', x: 640, y: 510, qi: 1.15, minR: 0, maxR: 2, links: ['van_long', 'bang_phong', 'thiet_cot'], desc: 'Học phủ pháp tu dành cho con nhà thế gia.', enemies: [E('Thí Pháp Khôi Lỗi', 'golem'), E('Pháp Linh', 'spirit')] },
    van_thu: { world: 'pham', services: ['shop'], path: 'yeu', name: 'Vạn Thú Sơn', icon: '🐾', x: 150, y: 90, qi: 1.05, minR: 0, maxR: 2, links: ['hac_phong', 'vu_moc_lam'], desc: 'Núi của yêu thú, kẻ hiểu tiếng thú mới sống sót.', enemies: [E('Hổ Yêu', 'beast'), E('Yêu Lang', 'beast')] },

    tru_tien: { world: 'tien', path: 'kiem', name: 'Tru Tiên Đài', icon: '🗡️', x: 410, y: 280, qi: 1.25, minR: 9, maxR: 18, links: ['van_tien', 'thien_ha'], desc: 'Đài chém tiên, kiếm khí nghìn năm chưa tắt.', enemies: [E('Tiên Kiếm Linh', 'spirit')] },
    bat_hoang: { world: 'tien', path: 'the', name: 'Bát Hoang Đấu Trường', icon: '💪', x: 130, y: 470, qi: 1.2, minR: 9, maxR: 18, links: ['phi_thang_tri', 'van_tien'], desc: 'Tiên nô thoát xích luyện thân bằng đòn của nhau.', enemies: [E('Đấu Nô', 'human'), E('Tiên Cương Khôi', 'golem')] },
    hoa_qua: { world: 'pham', name: 'Hoa Quả Sơn', icon: '🐒', x: 1120, y: 470, type: 'wild', qi: 1.15, minR: 10, maxR: 18, links: ['long_cung', 'ngu_hanh'], desc: 'Núi đầy đào và khỉ ở Đông Thắng Thần Châu, sau thác nước là Thủy Liêm Động. Hòn đá nứt năm xưa vẫn nằm trên đỉnh.', enemies: [E('Hầu Yêu', 'beast'), E('Hỗn Thế Ma Vương', 'demon')] },
    ngu_hanh: { world: 'pham', name: 'Ngũ Hành Sơn', icon: '⛰️', x: 1130, y: 250, type: 'wild', qi: 1.2, minR: 12, maxR: 18, links: ['phi_thang', 'hoa_qua'], desc: 'Năm ngọn núi như năm ngón tay, lá bùa trên đỉnh đã bị gỡ.', enemies: [E('Sơn Thần Áp Trận', 'golem')] },
    ngu_trang: { world: 'pham', name: 'Ngũ Trang Quán', icon: '🍑', x: 560, y: 650, type: 'sect', qi: 1.25, minR: 11, maxR: 18, links: ['huyen_phap', 'co_lac', 'luu_sa', 'ban_co_dien'], desc: 'Đạo quán của Trấn Nguyên Tử trên Vạn Thọ Sơn, giữa sân là cây Nhân Sâm ba ngàn năm mới ra hoa.', enemies: [E('Địa Mạch Linh', 'spirit'), E('Đạo Đồng Thủ Quán', 'human')] },
    ban_co_dien: { world: 'pham', name: 'Bàn Cổ Điện', icon: '🗿', x: 860, y: 650, type: 'sect', qi: 1.25, minR: 12, maxR: 18, links: ['bang_phong', 'ngu_trang'], desc: 'Điện thờ cuối cùng của Vu tộc trên đại địa, tượng Bàn Cổ cao tới tận mây.', enemies: [E('Vu Binh', 'human'), E('Ôn Thần', 'demon')] },
    luu_sa: { world: 'pham', name: 'Lưu Sa Hà', icon: '🏜️', x: 320, y: 650, type: 'wild', qi: 1.15, minR: 14, maxR: 18, links: ['thiet_cot', 'ngu_trang'], desc: 'Tám trăm dặm cát chảy, lông ngỗng thả xuống cũng chìm.', enemies: [E('Lưu Sa Thủy Quái', 'dragon')] },
    yeu_dinh: { world: 'tien', name: 'Yêu Đình Cố Đô', icon: '☀️', x: 1430, y: 120, type: 'wild', qi: 1.3, minR: 14, maxR: 18, links: ['bac_minh', 'tiet_giao'], desc: 'Nền đá ba mươi ba tầng trời của Yêu Đình sau Vu Yêu đại chiến. Đêm nào cũng nghe tiếng chuông.', enemies: [E('Yêu Đình Tàn Binh', 'demon'), E('Kim Ô Hỏa Linh', 'spirit')] },

    /* ---- Âm Giới: giới riêng dưới Tiên Giới, vào qua Quỷ Môn Quan ---- */
    quy_mon: { world: 'am', name: 'Quỷ Môn Quan', icon: '🚪', x: 750, y: 70, type: 'gate', qi: 1.2, minR: 11, maxR: 18, links: ['hoang_tuyen', 'manh_ba'], desc: 'Cổng vào Âm Giới, nối lên U Minh Ngục. Người sống qua được cổng này rất ít.', enemies: [E('Quỷ Môn Thủ Vệ', 'human'), E('Âm Phong', 'spirit')], gate: { to: 'u_minh', minutes: 240 } },
    hoang_tuyen: { world: 'am', name: 'Hoàng Tuyền Lộ', icon: '🛤️', x: 560, y: 170, type: 'wild', qi: 1.2, minR: 11, maxR: 18, links: ['quy_mon', 'bi_ngan', 'vong_xuyen'], desc: 'Con đường vàng úa dẫn hồn mới chết đi xuống. Không ai đi ngược chiều.', enemies: [E('Âm Hồn Lạc Lối', 'spirit'), E('Âm Phong', 'spirit')] },
    bi_ngan: { world: 'am', name: 'Bỉ Ngạn Hoa Hải', icon: '🌺', x: 330, y: 140, type: 'wild', qi: 1.2, minR: 11, maxR: 18, links: ['hoang_tuyen', 'phong_do'], desc: 'Biển hoa đỏ nở mà không có lá. Hồn đi qua sẽ nhớ lại một chuyện cũ.', enemies: [E('Bỉ Ngạn Hoa Yêu', 'spirit')] },
    vong_xuyen: { world: 'am', name: 'Vong Xuyên Hà', icon: '🌊', x: 520, y: 330, type: 'wild', qi: 1.2, minR: 11, maxR: 18, links: ['hoang_tuyen', 'nai_ha', 'phong_do'], desc: 'Sông quên, nước đục màu máu cũ. Ai rơi xuống phải chờ ngàn năm mới đầu thai.', enemies: [E('Vong Xuyên Thủy Quỷ', 'demon'), E('Âm Hồn Lạc Lối', 'spirit')] },
    nai_ha: { world: 'am', name: 'Cầu Nại Hà', icon: '🌉', x: 760, y: 380, type: 'wild', qi: 1.2, minR: 11, maxR: 18, links: ['vong_xuyen', 'manh_ba', 'vong_huong', 'am_gioi'], desc: 'Cây cầu đá hẹp bắc qua Vong Xuyên. Người thiện đi giữa cầu, kẻ ác đi mép cầu.', enemies: [E('Quỷ Sai Nại Hà', 'human'), E('Âm Hồn Lạc Lối', 'spirit')] },
    manh_ba: { world: 'am', name: 'Mạnh Bà Đình', icon: '🍵', x: 930, y: 220, type: 'town', qi: 1.2, minR: 11, maxR: 18, links: ['quy_mon', 'nai_ha', 'thap_dien'], desc: 'Quán canh đầu cầu. Uống một chén thì quên sạch một đời.', enemies: [E('Ngạ Quỷ', 'demon')], services: ['shop'] },
    vong_huong: { world: 'am', name: 'Vọng Hương Đài', icon: '🏯', x: 880, y: 520, type: 'wild', qi: 1.2, minR: 12, maxR: 18, links: ['nai_ha', 'am_gioi'], desc: 'Đài cao nơi hồn mới chết nhìn về quê lần cuối.', enemies: [E('Oan Hồn', 'spirit')] },
    phong_do: { world: 'am', forgeGrade: 2, name: 'Phong Đô Quỷ Thành', icon: '🏚️', x: 290, y: 430, type: 'town', qi: 1.2, minR: 11, maxR: 18, links: ['bi_ngan', 'vong_xuyen', 'cuu_u', 'huyet_hai'], desc: 'Thành của quỷ, có chợ, có quán, có cả kẻ đòi nợ. Tiền ở đây là vàng mã. Thần lò Phong Đô rèn bằng lửa nghiệp.', enemies: [E('Ác Quỷ Phong Đô', 'demon')], services: ['shop', 'forge'] },
    am_gioi: { world: 'am', name: 'Lục Đạo Luân Hồi', icon: '🕯️', x: 1060, y: 600, type: 'sect', qi: 1.2, minR: 11, maxR: 18, links: ['nai_ha', 'vong_huong', 'thuy_van', 'dia_nguc'], desc: 'Bình Tâm Điện ở đáy Âm Giới, sáu cánh cửa luân hồi quay không ngừng. Hậu Thổ Nương Nương ngồi ở giữa.', enemies: [E('Âm Hồn Lạc Lối', 'spirit'), E('Quỷ Sai Nại Hà', 'human')] },
    thap_dien: { world: 'am', name: 'Thập Điện Diêm La', icon: '⚖️', x: 1110, y: 300, type: 'sect', qi: 1.2, minR: 13, maxR: 18, links: ['manh_ba', 'sinh_tu', 'dia_nguc'], desc: 'Mười điện xử án, mỗi điện một vị Diêm Vương. Án ở đây không có kháng cáo.', enemies: [E('Ngưu Đầu Mã Diện', 'beast'), E('Phán Quan Âm Ty', 'human')] },
    sinh_tu: { world: 'am', name: 'Sinh Tử Bộ Các', icon: '📜', x: 1300, y: 160, type: 'wild', qi: 1.2, minR: 14, maxR: 18, links: ['thap_dien'], desc: 'Lầu cất sổ sinh tử. Có một trang bị xé, chỗ ghi tên cả họ nhà khỉ.', enemies: [E('Sổ Linh', 'spirit')] },
    dia_nguc: { world: 'am', name: 'Thập Bát Tầng Địa Ngục', icon: '🔥', x: 1260, y: 470, type: 'dungeon', qi: 1.2, minR: 15, maxR: 18, links: ['thap_dien', 'am_gioi', 'vo_gian'], desc: 'Mười tám tầng, tầng dưới nặng hơn tầng trên. Tiếng kêu ở đây không bao giờ dừng.', enemies: [E('Ngục Tốt Địa Ngục', 'human'), E('Tội Hồn', 'spirit')] },
    thuy_van: { world: 'am', name: 'Thúy Vân Cung', icon: '🪷', x: 1230, y: 690, type: 'sect', qi: 1.2, minR: 13, maxR: 18, links: ['am_gioi', 'vo_gian'], desc: 'Cung của Địa Tạng Vương. Đế Thính nằm trước cửa, nghe được lòng người.', enemies: [E('Đế Thính Ảo Ảnh', 'beast')] },
    vo_gian: { world: 'am', name: 'Vô Gián Địa Ngục', icon: '⛓️', x: 1410, y: 600, type: 'dungeon', qi: 1.2, minR: 17, maxR: 18, links: ['dia_nguc', 'thuy_van'], desc: 'Ngục không có khoảng nghỉ, tầng sâu nhất của Âm Giới.', enemies: [E('Vô Gián Tội Hồn', 'demon')] },
    huyet_hai: { world: 'am', name: 'Huyết Hải', icon: '🩸', x: 470, y: 620, type: 'wild', qi: 1.2, minR: 15, maxR: 18, links: ['phong_do', 'tu_la', 'minh_ha'], desc: 'Biển máu không đáy, gom hết ô uế của Tam Giới. Minh Hà Lão Tổ sinh ra từ đây.', enemies: [E('Huyết Hải Trùng', 'beast'), E('A Tu La Chiến Sĩ', 'human')] },
    tu_la: { world: 'am', name: 'A Tu La Thành', icon: '🏰', x: 260, y: 720, type: 'town', qi: 1.2, minR: 16, maxR: 18, links: ['huyet_hai', 'cuu_u'], desc: 'Thành của A Tu La, nam xấu nữ đẹp, đời nào cũng đòi đánh lên trời.', enemies: [E('A Tu La Chiến Sĩ', 'human')] },
    minh_ha: { world: 'am', name: 'Minh Hà Cung', icon: '🌑', x: 700, y: 760, type: 'sect', qi: 1.2, minR: 17, maxR: 18, links: ['huyet_hai'], desc: 'Cung điện giữa Huyết Hải, nơi Minh Hà Lão Tổ cầm hai thanh kiếm Nguyên Đồ, A Tỳ.', enemies: [E('Nghiệp Hỏa Hồng Liên', 'spirit')] },
    cuu_u: { world: 'am', name: 'Cửu U Địa Phủ', icon: '🧊', x: 110, y: 590, type: 'wild', qi: 1.2, minR: 16, maxR: 18, links: ['phong_do', 'tu_la'], desc: 'Chín tầng lạnh tận xương, hồn ở đây quên cả tên mình.', enemies: [E('Cửu U Hàn Hồn', 'spirit')] },

    u_minh: { world: 'tien', path: 'ma', name: 'U Minh Ngục', icon: '🩸', x: 770, y: 480, qi: 1.25, minR: 11, maxR: 18, links: ['dao_tri', 'nam_thien_mon'], gate: { to: 'quy_mon', minutes: 240, flag: 'world_am' }, desc: 'Ngục tối Thiên Đình giam những tiên nhân nhập ma. Sâu dưới đáy ngục là Quỷ Môn Quan.', enemies: [E('Đọa Tiên', 'demon')] },
    thai_ho: { world: 'tien', path: 'phap', name: 'Thái Hư Thư Các', icon: '🔮', x: 710, y: 90, qi: 1.3, minR: 10, maxR: 18, links: ['thien_ha', 'bac_thien_mon'], desc: 'Kho pháp quyết của Thiên Đình, cửa khép hờ.', enemies: [E('Thư Linh', 'spirit')] },
    yeu_ha: { world: 'tien', path: 'yeu', name: 'Yêu Hà', icon: '🐾', x: 90, y: 110, qi: 1.2, minR: 9, maxR: 18, links: ['tien_khoang', 'phi_thang_tri'], desc: 'Con sông của yêu tiên không chịu cúi đầu.', enemies: [E('Yêu Tiên', 'beast'), E('Hà Giao', 'dragon')] },

    thanh_the: { world: 'thanh', path: 'the', name: 'Bất Hoại Phong', icon: '💪', x: 310, y: 80, qi: 1.3, minR: 19, maxR: 22, links: ['tu_tieu', 'bat_canh'], desc: 'Ngọn núi do một Thánh thể tọa hóa mà thành.', enemies: [E('Thánh Thể Tàn Khu', 'golem')] },
    thanh_ma: { world: 'thanh', path: 'ma', name: 'Vô Gián Hải', icon: '🩸', x: 640, y: 250, qi: 1.3, minR: 19, maxR: 22, links: ['thanh_thi', 'ngoc_hu'], desc: 'Biển máu của Tu La, Thánh Nhân cũng tránh xa.', enemies: [E('Huyết Hải Ma Ảnh', 'demon')] },
    van_yeu: { world: 'thanh', path: 'yeu', name: 'Vạn Yêu Quốc', icon: '🐾', x: 310, y: 470, qi: 1.3, minR: 20, maxR: 22, links: ['oa_hoang', 'cuc_lac'], desc: 'Vương quốc yêu tộc ngày xưa, giờ chỉ còn thú canh đồn dưới bóng Nữ Oa.', enemies: [E('Yêu Thánh Vệ', 'beast')] },

    thien_kiem: { world: 'thien', path: 'kiem', name: 'Đoạn Thiên Nhai', icon: '🗡️', x: 600, y: 60, qi: 1.35, minR: 23, maxR: 28, links: ['vo_cuong', 'khai_thien'], desc: 'Vết chém của một kiếm tu đã cắt cả Thiên Đạo.', enemies: [E('Đoạn Thiên Kiếm Ý', 'spirit')] },
    bat_diet: { world: 'thien', path: 'the', name: 'Bất Diệt Sơn', icon: '💪', x: 630, y: 470, qi: 1.35, minR: 24, maxR: 28, links: ['luan_hoi', 'than_dinh'], desc: 'Xác một vị thần chưa chịu chết.', enemies: [E('Bất Diệt Tàn Thể', 'golem')] },
    ma_vuc: { world: 'thien', path: 'ma', name: 'Vô Thiên Ma Vực', icon: '🩸', x: 130, y: 470, qi: 1.35, minR: 23, maxR: 28, links: ['van_gioi', 'luan_hoi'], desc: 'Nơi ma tu các vũ trụ tụ về.', enemies: [E('Vô Thiên Ma', 'demon')] },
    phap_gioi: { world: 'thien', path: 'phap', name: 'Pháp Tắc Hải', icon: '🔮', x: 830, y: 120, qi: 1.4, minR: 25, maxR: 28, links: ['khai_thien', 'than_dinh'], desc: 'Biển quy tắc rò ra từ cỗ máy Thiên Đạo.', enemies: [E('Pháp Tắc Linh', 'spirit')] },
    yeu_tinh: { world: 'thien', path: 'yeu', name: 'Thôn Tinh Sào', icon: '🐾', x: 140, y: 90, qi: 1.35, minR: 23, maxR: 28, links: ['van_gioi', 'vo_cuong'], desc: 'Tổ của loài yêu thú ăn sao.', enemies: [E('Thôn Tinh Thú', 'beast')] },

    hon_kiem: { world: 'hondon', path: 'kiem', name: 'Khai Hỗn Kiếm Bích', icon: '🗡️', x: 680, y: 100, qi: 1.5, minR: 29, maxR: 29, links: ['dao_gia_am', 'hai_tam'], desc: 'Vách đá còn in nhát kiếm từ trước khai thiên.', enemies: [E('Hỗn Độn Kiếm Linh', 'spirit')] },
    hon_the: { world: 'hondon', path: 'the', name: 'Thái Sơ Cốt Nguyên', icon: '💪', x: 700, y: 460, qi: 1.5, minR: 29, maxR: 29, links: ['ma_than_mo', 'hai_tam'], desc: 'Đồng hài cốt của sinh linh lớn hơn tinh hệ.', enemies: [E('Thái Sơ Cốt Thú', 'golem')] },
    hon_yeu: { world: 'hondon', path: 'yeu', name: 'Hỗn Độn Thú Uyên', icon: '🐾', x: 240, y: 490, qi: 1.45, minR: 29, maxR: 29, links: ['bo_hondon', 'ma_than_mo'], desc: 'Vực của Hỗn Độn Hung Thú.', enemies: [E('Hỗn Độn Hung Thú', 'beast')] },

    hm_kiem: { world: 'hongmong', path: 'kiem', name: 'Sơ Kiếm Nguyên', icon: '🗡️', x: 330, y: 110, qi: 1.65, minR: 30, maxR: 30, links: ['tu_khi', 'co_thu'], desc: 'Nơi ý niệm về "chém" lần đầu xuất hiện.', enemies: [E('Sơ Kiếm Ý', 'spirit')] },
    hm_ma: { world: 'hongmong', path: 'ma', name: 'Sơ Ác Uyên', icon: '🩸', x: 330, y: 480, qi: 1.65, minR: 30, maxR: 30, links: ['tu_khi', 'co_thu'], desc: 'Giọt ác đầu tiên của vạn vật rơi ở đây.', enemies: [E('Sơ Ác Thể', 'demon')] },
    hm_the: { world: 'hongmong', path: 'the', name: 'Sơ Thể Đỉnh', icon: '💪', x: 680, y: 110, qi: 1.7, minR: 30, maxR: 30, links: ['co_thu', 'chua_te'], desc: 'Hình hài đầu tiên được nặn từ Tử Khí.', enemies: [E('Sơ Thể Khôi', 'golem')] },
    hm_phap: { world: 'hongmong', path: 'phap', name: 'Sơ Pháp Đình', icon: '🔮', x: 680, y: 480, qi: 1.7, minR: 30, maxR: 30, links: ['co_thu', 'chua_te'], desc: 'Nơi quy tắc đầu tiên được viết ra.', enemies: [E('Sơ Pháp Linh', 'spirit')] },

    van_dao_bi: { world: 'chungnguyen', name: 'Vạn Đạo Bi', icon: '🪦', x: 500, y: 110, type: 'wild', qi: 1.9, minR: 31, maxR: 31, links: ['truong_ha', 'chung_dai'], desc: 'Bia khắc tên mọi con đường từng tồn tại.', enemies: [E('Đạo Bi Linh', 'spirit')] },
    quy_khu: { world: 'chungnguyen', name: 'Quy Khư', icon: '🕳️', x: 500, y: 480, type: 'wild', qi: 1.9, minR: 31, maxR: 31, links: ['truong_ha', 'chung_dai'], desc: 'Nơi mọi thứ bị lãng quên trôi về.', enemies: [E('Quy Khư Ảnh', 'chaos')] }
};

/* ---- Vùng đất thêm của từng Giới, nối vào đồ thị như đạo tràng ---- */
const REGION_SITES = {
    co_lac: { world: 'pham', name: 'Cổ Lạc Trấn', icon: '🏮', x: 430, y: 450, type: 'wild', qi: 1.0, minR: 1, maxR: 4, links: ['thanh_van', 'van_long'], desc: 'Trấn cổ bỏ hoang mất nửa, ban đêm vẫn có đèn.', enemies: [E('Âm Hồn Trấn Cổ', 'spirit'), E('Đạo Phỉ Cổ Lạc', 'human')] },
    tu_vong_coc: { world: 'pham', name: 'Tử Vong Cốc', icon: '💀', x: 450, y: 90, type: 'wild', qi: 1.1, minR: 2, maxR: 5, links: ['vu_moc_lam', 'xich_diem'], desc: 'Khe núi không chim nào bay qua.', enemies: [E('Độc Hạt Vương', 'beast'), E('Thi Khôi', 'golem')] },
    long_cung: { world: 'pham', name: 'Đông Hải Long Cung', icon: '🐉', x: 925, y: 470, type: 'dungeon', qi: 1.25, minR: 5, maxR: 8, links: ['bang_phong', 'phi_thang'], desc: 'Cung điện chìm dưới biển đông.', enemies: [E('Dạ Xoa Tuần Hải', 'human'), E('Giao Long', 'dragon')] },

    dong_thien_mon: { world: 'tien', name: 'Đông Thiên Môn', icon: '🌅', x: 866, y: 316, type: 'town', qi: 1.2, minR: 13, maxR: 18, links: ['lang_tieu', 'da_bao', 'phu_tang', 'nhan_giao', 'nam_thien_mon'], services: ['shop', 'board'], size: [6000, 3980], san: 920, desc: 'Đô thành phương Đông của Thanh Đế: sông xanh, cầu gỗ, cây mọc trên mái. Mặt trời tiên giới mọc lên từ đây.', enemies: [E('Kim Ô Vệ', 'beast'), E('Thiên Binh Đông Môn', 'human')] },
    tay_thien_mon: { world: 'tien', name: 'Tây Thiên Môn', icon: '🌇', x: 634, y: 316, type: 'town', qi: 1.15, minR: 10, maxR: 13, links: ['tien_khoang', 'tru_tien', 'thien_ha', 'lang_tieu'], services: ['shop', 'board'], size: [6000, 3800], desc: 'Đô thành phương Tây của Bạch Đế: đá trắng, lò rèn, tiếng búa cả ngày. Đường áp giải tiên nô chạy xuyên qua thành.', enemies: [E('Bạch Hổ Vệ', 'beast'), E('Thiên Binh Tây Môn', 'human')] },
    bac_thien_mon: { world: 'tien', name: 'Bắc Thiên Môn', icon: '❄️', x: 750, y: 230, type: 'town', qi: 1.25, minR: 12, maxR: 18, links: ['thien_ha', 'thai_ho', 'bac_minh', 'lang_tieu'], services: ['shop', 'board'], size: [6000, 4200], san: 1240, vao: 620, desc: 'Đô thành phương Bắc của Hắc Đế: tuyết phủ, hồ băng sâu không thấy đáy, gió lạnh thổi từ ngoài vũ trụ.', enemies: [E('Huyền Vũ Vệ', 'golem'), E('Thiên Binh Bắc Môn', 'human')] },
    hac_thi: { world: 'tien', name: 'Hắc Thị', icon: '🕯️', x: 430, y: 590, type: 'town', qi: 1.0, minR: 9, maxR: 18, links: ['van_tien', 'thap_van_son'], blackMarket: true, desc: 'Chợ Đen của Tiên Giới, chỉ họp khi đèn âm thắp lên.', enemies: [E('Kẻ Cướp Hắc Thị', 'human')] },
    yeu_quan: { world: 'tien', name: 'Vạn Yêu Quan', icon: '🏯', x: 130, y: 640, type: 'dungeon', qi: 1.15, minR: 9, maxR: 11, links: ['bat_hoang', 'thap_van_son'], desc: 'Cửa quan chia đất người và đất yêu.', enemies: [E('Yêu Binh Thủ Quan', 'beast'), E('Lang Tướng', 'beast')] },
    thap_van_son: { world: 'tien', name: 'Thập Vạn Đại Sơn', icon: '⛰️', x: 300, y: 720, type: 'wild', qi: 1.2, minR: 9, maxR: 12, links: ['yeu_quan', 'yeu_do'], desc: 'Mười vạn ngọn núi, mỗi ngọn có một chủ.', enemies: [E('Sơn Quân', 'beast'), E('Thụ Yêu', 'spirit')] },
    yeu_do: { world: 'tien', forgeGrade: 1, name: 'Vạn Yêu Đô', icon: '🐯', x: 560, y: 650, type: 'town', qi: 1.25, minR: 10, maxR: 13, links: ['thap_van_son', 'thanh_khau', 'dao_tri'], services: ['shop', 'forge'], desc: 'Kinh đô của yêu tộc, người lạ đi lại phải cúi đầu.', enemies: [E('Yêu Đô Cấm Vệ', 'human')] },
    thanh_khau: { world: 'tien', name: 'Thanh Khâu Hồ Quốc', icon: '🦊', x: 800, y: 730, type: 'wild', qi: 1.3, minR: 11, maxR: 14, links: ['yeu_do', 'hoa_long_tri'], desc: 'Nước của hồ tộc chín đuôi, đường đi đổi theo tiếng cười.', enemies: [E('Hồ Mị', 'spirit'), E('Cửu Vĩ Vệ', 'beast')] },
    hoa_long_tri: { world: 'tien', name: 'Hóa Long Trì', icon: '🐲', x: 1030, y: 640, type: 'wild', qi: 1.35, minR: 12, maxR: 14, links: ['thanh_khau', 'u_minh', 'yeu_hoang_dien', 'tay_giao'], desc: 'Ao nước nơi giao mãng lột xác thành rồng.', enemies: [E('Bán Long', 'dragon'), E('Mãng Tướng', 'beast')] },
    yeu_hoang_dien: { world: 'tien', name: 'Yêu Hoàng Điện', icon: '👑', x: 1260, y: 710, type: 'dungeon', qi: 1.45, minR: 14, maxR: 18, links: ['hoa_long_tri', 'kim_bang', 'oa_giao'], desc: 'Nơi ngự của Yêu Hoàng, kẻ ngang hàng Thiên Đế.', enemies: [E('Yêu Thánh Cận Vệ', 'beast'), E('Yêu Hoàng Hộ Long', 'dragon')] },
    kim_bang: { world: 'tien', forgeGrade: 2, name: 'Kim Bằng Nhai', icon: '🦅', x: 1340, y: 500, type: 'wild', qi: 1.35, minR: 13, maxR: 18, links: ['yeu_hoang_dien', 'phu_tang', 'xien_giao', 'tiet_giao', 'oa_giao'], services: ['forge'], desc: 'Vách đá của tộc Kim Sí Đại Bằng, trên vách có Thần lò nhóm bằng lông vàng.', enemies: [E('Kim Sí Bằng', 'beast')] },
    phu_tang: { world: 'tien', name: 'Phù Tang Thụ', icon: '🌳', x: 1250, y: 310, type: 'wild', qi: 1.4, minR: 13, maxR: 18, links: ['dong_thien_mon', 'kim_bang', 'bac_minh', 'da_bao', 'tiet_giao'], desc: 'Cây thần nơi mười con Kim Ô đậu.', enemies: [E('Kim Ô Non', 'beast'), E('Phù Tang Mộc Linh', 'spirit')] },
    bac_minh: { world: 'tien', name: 'Bắc Minh Hải', icon: '🐋', x: 985, y: 130, type: 'wild', qi: 1.3, minR: 13, maxR: 18, links: ['bac_thien_mon', 'phu_tang'], desc: 'Biển đen phương bắc, Côn Bằng ngủ dưới đáy.', enemies: [E('Côn Ngư', 'beast'), E('Bắc Minh Giao', 'dragon')] },
    quang_han: { world: 'tien', name: 'Quảng Hàn Cung', icon: '🌙', x: 460, y: 490, type: 'wild', qi: 1.3, minR: 11, maxR: 14, links: ['van_tien', 'dao_tri'], desc: 'Cung trăng lạnh, một cây quế chặt mãi không đổ.', enemies: [E('Ngọc Thố Tinh', 'beast'), E('Nguyệt Hồn', 'spirit')] },

    linh_son: { world: 'thanh', name: 'Linh Sơn', icon: '🗻', x: 880, y: 470, type: 'wild', qi: 1.4, minR: 21, maxR: 22, links: ['bich_du'], desc: 'Núi thiêng tiếng chuông không dứt. Tiếp Dẫn Đạo Nhân ngồi đây trông ruộng Tây Phương.', enemies: [E('Hộ Pháp Kim Cương', 'golem'), E('Tượng La Hán Sa Đọa', 'golem')] },
    loi_trach: { world: 'thanh', name: 'Lôi Trạch', icon: '⚡', x: 640, y: 110, type: 'wild', qi: 1.3, minR: 19, maxR: 21, links: ['tu_tieu', 'ngoc_hu'], desc: 'Đầm lầy nơi sấm sét đẻ trứng.', enemies: [E('Lôi Bằng', 'beast'), E('Lôi Trạch Linh', 'spirit')] },

    tinh_mo: { world: 'thien', name: 'Tinh Thần Mộ', icon: '🌠', x: 500, y: 300, type: 'wild', qi: 1.3, minR: 24, maxR: 27, links: ['vo_cuong', 'luan_hoi'], desc: 'Nghĩa địa của những ngôi sao đã tắt.', enemies: [E('Tinh Hài', 'golem'), E('Tử Tinh Linh', 'spirit')] },
    hu_nhan: { world: 'thien', name: 'Hư Không Chi Nhãn', icon: '👁️', x: 800, y: 440, type: 'dungeon', qi: 1.45, minR: 26, maxR: 28, links: ['bat_diet', 'than_dinh'], desc: 'Một con mắt mở ra giữa hư không.', enemies: [E('Hư Không Ma Đồng', 'chaos'), E('Thiên Đạo Thám Tử', 'human')] },

    thai_so_thuy: { world: 'hondon', name: 'Thái Sơ Thủy', icon: '💧', x: 280, y: 270, type: 'wild', qi: 1.45, minR: 29, maxR: 29, links: ['bo_hondon', 'dao_gia_am'], desc: 'Giọt nước có trước mọi đại dương.', enemies: [E('Thái Sơ Thủy Linh', 'spirit')] },
    vo_chung_lau: { world: 'hondon', name: 'Vô Chung Lâu', icon: '🗼', x: 640, y: 290, type: 'dungeon', qi: 1.5, minR: 29, maxR: 29, links: ['ma_than_mo', 'hai_tam'], desc: 'Tòa tháp không có tầng cuối.', enemies: [E('Lâu Chủ Tàn Ảnh', 'human'), E('Hỗn Độn Khôi', 'golem')] },

    so_hoa: { world: 'hongmong', name: 'Sơ Hỏa Đài', icon: '🔥', x: 510, y: 400, type: 'wild', qi: 1.7, minR: 30, maxR: 30, links: ['co_thu', 'hm_ma'], desc: 'Ngọn lửa đầu tiên chưa từng tắt.', enemies: [E('Sơ Hỏa Linh', 'spirit')] },
    dao_thai: { world: 'hongmong', name: 'Đạo Thai', icon: '🥚', x: 870, y: 130, type: 'dungeon', qi: 1.8, minR: 30, maxR: 30, links: ['chua_te', 'hm_the'], desc: 'Bào thai của một Đại Đạo chưa ra đời.', enemies: [E('Đạo Thai Hộ Vệ', 'chaos')] },

    ky_uc_ho: { world: 'chungnguyen', name: 'Ký Ức Hồ', icon: '🪞', x: 360, y: 170, type: 'wild', qi: 1.9, minR: 31, maxR: 31, links: ['truong_ha', 'van_dao_bi'], desc: 'Mặt hồ chỉ soi những gì đã mất.', enemies: [E('Ký Ức Chi Ảnh', 'spirit')] },
    tan_lo: { world: 'chungnguyen', name: 'Tận Lộ', icon: '🛤️', x: 650, y: 420, type: 'wild', qi: 1.95, minR: 31, maxR: 31, links: ['chung_dai', 'quy_khu'], desc: 'Con đường hết chỗ để đi tiếp.', enemies: [E('Tận Lộ Hành Giả', 'human')] }
};

['thanh_ma', 'ma_vuc', 'ma_than_mo', 'hm_ma', 'quy_khu'].forEach(id => { (DAO_SITES[id] || REGION_SITES[id] || LOCATIONS[id]).blackMarket = true; });

Object.entries({ ...DAO_SITES, ...REGION_SITES }).forEach(([id, site]) => {
    LOCATIONS[id] = { type: 'sect', ...site };
});
Object.entries({ ...DAO_SITES, ...REGION_SITES }).forEach(([id, site]) => {
    site.links.filter(other => !LOCATIONS[other].links.includes(id)).forEach(other => LOCATIONS[other].links.push(id));
});
Object.entries({ bich_du: 'kiem', bat_canh: 'phap', ma_than_mo: 'ma', dao_gia_am: 'phap', co_thu: 'yeu', thanh_thuy: 'phat', thanh_van: 'tran', van_long: 'dan', hac_phong: 'ho', vu_moc_lam: 'doc', bang_phong: 'long', xich_diem: 'cam', van_tien: 'tran', dao_tri: 'dan', quang_han: 'phat', cuc_lac: 'phat', thanh_khau: 'ho', thap_van_son: 'doc', hoa_long_tri: 'long', kim_bang: 'cam', ngoc_hu: 'tran', da_bao: 'dan', oa_hoang: 'doc', tu_tieu: 'long', loi_trach: 'cam', linh_son: 'ho', vo_cuong: 'dan', khai_thien: 'tran', luan_hoi: 'phat', tinh_mo: 'doc', than_dinh: 'long', hu_nhan: 'ho', van_gioi: 'cam' }).forEach(([id, path]) => { LOCATIONS[id].path = path; });

['hoa_qua', 'ngu_hanh', 'ngu_trang', 'ban_co_dien', 'yeu_dinh', 'luu_sa', 'quy_mon', 'hoang_tuyen', 'bi_ngan', 'vong_xuyen', 'nai_ha', 'manh_ba', 'vong_huong', 'phong_do', 'am_gioi', 'thap_dien', 'sinh_tu', 'dia_nguc', 'thuy_van', 'vo_gian', 'huyet_hai', 'tu_la', 'minh_ha', 'cuu_u'].forEach(id => {
    LOCATIONS[id].links.filter(other => !LOCATIONS[other].links.includes(id)).forEach(other => LOCATIONS[other].links.push(id));
});

['bo_hondon', 'tu_khi', 'truong_ha'].forEach(id => { LOCATIONS[id].hallAll = true; });

Object.keys(LOCATIONS).forEach(id => { LOCATIONS[id].id = id; });

/* Thánh Giới: ngoài Lục Thánh không ai thành Thánh, quái và boss dừng ở Chuẩn Thánh; cõi tự sáng tạo không có sinh linh */
const SAINT_ENEMY_MAX = 18;
Object.values(LOCATIONS).forEach(loc => {
    if (loc.world === 'thanh') loc.enemyMax = SAINT_ENEMY_MAX;
    if (NO_MONSTER_WORLDS.includes(loc.world)) loc.enemies = [];
    if (NO_MONSTER_WORLDS.includes(loc.world)) {
        loc.services = [];
        delete loc.forgeGrade;
        delete loc.blackMarket;
        if (loc.type === 'sect') loc.type = 'wild';
    }
});

/* Tiên địa dưới Phàm Giới: chưa thành tiên thì chỉ thấy sương mù và kết giới, không biết bên trong là đâu.
   Tên thật hiện ra khi xong nhiệm vụ Phi Thăng. Che bằng getter nên bản đồ, kết giới, sổ sách đều theo */
const TIEN_DIA = {
    hoa_qua: { name: 'Cấm Địa Cực Đông', desc: 'Dân chài ngoài khơi bảo đêm nào cũng nghe tiếng khỉ hú trong mây. Ai chèo vào tìm cũng thấy mình quay về đúng bến cũ.' },
    ngu_hanh: { name: 'Cấm Địa Đông Bắc', desc: 'Sương dày không tan, thấp thoáng năm cái bóng dựng đứng. Có người nói đó là núi, có người nói đó là ngón tay.' },
    ngu_trang: { name: 'Cấm Địa Phía Nam', desc: 'Gió từ trong sương thổi ra thơm mùi quả chín. Đi mãi về phía mùi thơm thì chỉ gặp lại dấu chân của chính mình.' },
    ban_co_dien: { name: 'Cấm Địa Đông Nam', desc: 'Đất ở đây thỉnh thoảng nảy lên một nhịp, như có tim đập bên dưới. Không ai ở lại đủ lâu để đếm.' },
    luu_sa: { name: 'Cấm Địa Tây Nam', desc: 'Nghe như có sông chảy, mà cả vùng không có lấy một giọt nước. Chim bay ngang cũng vòng đường khác.' }
};

function placeSealed(loc) {
    return !!loc && loc.id in TIEN_DIA && !tienKnown();
}

/* Nơi quyết định quái và của rơi ngoài hoang: tiên thú còn bị kết giới giữ bên trong, đất quanh đó theo nơi phàm gần nhất */
function wildBase(id) {
    const loc = LOCATIONS[id];
    if (!placeSealed(loc)) return loc;
    return Object.values(LOCATIONS).filter(l => l.world === loc.world && !(l.id in TIEN_DIA) && !l.seatOnly && (l.enemies || []).length)
        .reduce((best, l) => (Math.hypot(l.x - loc.x, l.y - loc.y) < Math.hypot(best.x - loc.x, best.y - loc.y) ? l : best));
}

/* Gắn sau khi mọi tệp đã nạp, để tên trong nhiệm vụ dựng sẵn vẫn là tên thật */
function sealTienDia() {
    Object.entries(TIEN_DIA).forEach(([id, mask]) => {
        const loc = LOCATIONS[id];
        Object.entries({ name: mask.name, desc: mask.desc, icon: '🌫️' }).forEach(([key, hidden]) => {
            const real = loc[key];
            Object.defineProperty(loc, key, { get: () => (placeSealed(loc) ? hidden : real), enumerable: true, configurable: true });
        });
    });
}
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sealTienDia);
    else sealTienDia();
}
