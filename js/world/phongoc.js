/* ===========================================================
   PHÒNG ỐC — gian trong nhà vào được ở những nơi có tên: đại điện, tàng kinh các, trai đường, khách điếm, binh phòng, lán tiên nô...
   Dùng lại khung gian của động phủ (PhuTrong trong dongphu_trong.js): sceneState.room có thêm hall = { kieu, ten, sty }, own = false.
   Đây không phải nhà của ai: không gửi gì cho mạng, không có Bày trí, Khách, tỷ thí; bế quan thì phải ra ngoài theo luật tĩnh thất, động phủ cũ.
   - PO_NOI: nơi nào có gian nào. Cửa gắn vào nhà vẽ sẵn trong bố cục (sceneState.decor.layout.solids); thiếu nhà thì dựng thêm một căn, hầm thì trổ cửa vào vách.
   - PO_STYLE: màu theo chính phái, Phật, ma, yêu, âm, thiên, dân gian, lán nô. PO_GIAN: kích thước, đồ đạc của từng kiểu gian.
   - Người trong gian: maker của NhipSong, chỉ chạy khi N.room.hall. Chỗ đứng dùng tọa độ gian (x từ giữa phòng, y từ chân vách bắc).
=========================================================== */
const PO_STYLE = {
    chinh: { cot: ['#5c1f17', '#9a3526', '#d0704c'], kim: ['#8a5f1f', '#cf9f45', '#f7dd92'], nem: ['#7d231d', '#c2483a'], tham: ['#7d231d', '#a83c2b'], vien: '#e2b85c', da: ['#7f7566', '#b8ad96', '#ded4bc'], vach: ['#b79a6c', '#dcc59a'], chan: ['#3c2015', '#6d3e22'], xa: ['#2f5f5a', '#4f8f86', '#d9b25a'], nen: { plank: ['#5b3820', '#7b4f2d', '#93633a'] }, lua: '255,190,100', ngoai: '#120c0e' },
    phat: { cot: ['#6a3412', '#b06a28', '#e6b05a'], kim: ['#94651c', '#dca83c', '#fbe7a0'], nem: ['#8a5210', '#dda63a'], tham: ['#86420f', '#bf7424'], vien: '#f4d67e', da: ['#8a7a5c', '#c8b48c', '#ecdfbc'], vach: ['#c49a52', '#e8cb88'], chan: ['#4a2a12', '#7e4c20'], xa: ['#7a2f1e', '#b0503a', '#f0cc6a'], nen: { slab: ['#b89c70', '#c8ad80', '#d6be94'], line: '#7c6440' }, lua: '255,206,120', ngoai: '#140e08' },
    ma: { cot: ['#120d13', '#2b2029', '#5d4450'], kim: ['#4a1418', '#a3262c', '#ee6a50'], nem: ['#3a0a10', '#8a1a24'], tham: ['#27090e', '#5a121b'], vien: '#c23a34', da: ['#1d181f', '#3b333d', '#65596a'], vach: ['#2b2128', '#45343f'], chan: ['#150f14', '#2b1f28'], xa: ['#3a0c12', '#6e1a22', '#d8503e'], nen: { slab: ['#2c262f', '#352e38', '#403844'], line: '#120e14' }, lua: '255,84,60', kinh: ['#a8402e', '#5a1a1c'], ngoai: '#0a070b' },
    yeu: { cot: ['#33241a', '#61472d', '#97764b'], kim: ['#4a5a1c', '#8fa544', '#dcea94'], nem: ['#5a4026', '#a07a48'], tham: ['#3a4422', '#66763a'], vien: '#cdb96e', da: ['#4c4638', '#817861', '#b1a786'], vach: ['#5a4a32', '#7d6a48'], chan: ['#2a1f15', '#4a3824'], xa: ['#33421f', '#5c7034', '#c4d274'], nen: { tile: 'dirt', ramp: ['#3f3524', '#6b5b3e', '#94805a'], world: 620 }, lua: '196,232,112', ngoai: '#0d0c08' },
    am: { cot: ['#0e171c', '#24363f', '#527480'], kim: ['#2f5a5c', '#6fb0aa', '#cdeee4'], nem: ['#14242c', '#33545f'], tham: ['#121c28', '#28384c'], vien: '#7fb8b0', da: ['#2a363b', '#4c5d62', '#7f9497'], vach: ['#2a3a40', '#435860'], chan: ['#10191e', '#22333a'], xa: ['#16323a', '#2d5c62', '#96d8c8'], nen: { slab: ['#36454a', '#3f5056', '#4a5d63'], line: '#1a2429' }, lua: '110,230,200', kinh: ['#7fc4bc', '#33606a'], ngoai: '#070b0d' },
    thien: { cot: ['#8a7650', '#d8cca8', '#f6f0dc'], kim: ['#9a6f22', '#e2b452', '#fff0b4'], nem: ['#23427c', '#5a88cc'], tham: ['#1f3c74', '#3f69ae'], vien: '#f4d684', da: ['#7e8c98', '#b4c2c8', '#e2eaea'], vach: ['#93a8b8', '#b9cbd2'], chan: ['#6c7f92', '#a3b6c4'], xa: ['#24508a', '#4f86c4', '#f4d070'], nen: { slab: ['#8fa3aa', '#9bafb4', '#a8babd'], line: '#66797f' }, lua: '255,232,170', ngoai: '#10141f' },
    dan: { cot: ['#4a2f1a', '#7e5633', '#b98a58'], kim: ['#7a5a2a', '#b98c48', '#ecd296'], nem: ['#5a3a56', '#8a5a80'], tham: ['#6a4a2a', '#94683a'], vien: '#d9b87a', da: ['#6e675a', '#a09784', '#ccc3ac'], vach: ['#c2ad86', '#e4d4ae'], chan: ['#432817', '#6f482a'], xa: ['#5a3a22', '#7e5633', '#c79c5c'], nen: { plank: ['#6a4a2c', '#866038', '#9c7448'] }, lua: '255,190,100', ngoai: '#130e0a' },
    no: { cot: ['#2c241c', '#4d4032', '#75654f'], kim: ['#4a4034', '#776a54', '#a4957a'], nem: ['#3c342a', '#5e5344'], tham: ['#3c342a', '#5a4f40'], vien: '#8a7a5e', da: ['#38332d', '#5c554b', '#837a6c'], vach: ['#4d4335', '#6b5f4b'], chan: ['#29221b', '#40362b'], xa: ['#2c241c', '#4d4032', '#75654f'], nen: { tile: 'dirt', ramp: ['#30271f', '#54473a', '#776754'], world: 620 }, lua: '255,160,80', ngoai: '#0b0908', tho: true },
    /* Bốn thành của bốn vị Đế: gỗ xanh, lửa đỏ, bạch kim, huyền băng */
    moc: { cot: ['#4a2c18', '#86552e', '#bb8450'], kim: ['#8a6f22', '#d8bc58', '#f8ecae'], nem: ['#1f5a34', '#4c9a5c'], tham: ['#1f5a34', '#37804a'], vien: '#ead27c', da: ['#7c8f6c', '#b4c79c', '#e2ecce'], vach: ['#b9c496', '#e2e8c4'], chan: ['#4a2c18', '#77502e'], xa: ['#24603a', '#46905a', '#f4b4c6'], nen: { plank: ['#7e5c38', '#987248', '#ae8656'] }, kinh: ['#fdf3d2', '#c8e6a8'], lua: '255,226,150', ngoai: '#0c140c' },
    hoa: { cot: ['#5e120e', '#b02a1c', '#e8604a'], kim: ['#94601a', '#eab444', '#fff0a8'], nem: ['#8a1a10', '#e0502c'], tham: ['#8a1a10', '#c43420'], vien: '#ffd25e', da: ['#8a6448', '#c89c70', '#f2d8ae'], vach: ['#d2985e', '#f2cc92'], chan: ['#4a120e', '#7e2418'], xa: ['#7a1a12', '#c23a24', '#ffd25e'], nen: { slab: ['#6a4236', '#784c3e', '#5e3a30'], line: '#331a14' }, kinh: ['#fff0b8', '#ffb45a'], lua: '255,150,60', ngoai: '#160906' },
    kim: { cot: ['#7c828e', '#ccd0d8', '#fbfbfd'], kim: ['#94681c', '#e2ac3a', '#fff0b0'], nem: ['#23283a', '#4c5670'], tham: ['#1d2232', '#343c54'], vien: '#ecbe50', da: ['#8b8f98', '#c6cad2', '#f6f6f4'], vach: ['#c4c8d0', '#eceef0'], chan: ['#3a4254', '#626c82'], xa: ['#2e364a', '#56617c', '#ecbe50'], nen: { slab: ['#a9aeb8', '#b8bdc6', '#9da3ae'], line: '#6c727e' }, kinh: ['#fffdf0', '#e8dcb8'], lua: '255,236,180', ngoai: '#0e1016' },
    thuy: { cot: ['#101c34', '#28446e', '#6fa4d6'], kim: ['#3c6c94', '#96cbee', '#f0faff'], nem: ['#142c54', '#3c74b4'], tham: ['#16305a', '#2c5c96'], vien: '#bfe4fa', da: ['#3a4c6c', '#6a84aa', '#b0cce6'], vach: ['#3a5276', '#5c7aa2'], chan: ['#0e182c', '#22365a'], xa: ['#142444', '#2f568a', '#d8f0ff'], nen: { slab: ['#2c466c', '#34517a', '#263e60'], line: '#101c30' }, kinh: ['#f2fbff', '#8cc4ec'], lua: '170,220,255', ngoai: '#060a14' }
};
const PO_BON = ['moc', 'hoa', 'kim', 'thuy'];
/* Người trong gian của bốn thành nói và mặc như người Thiên Đình */
const poNguoiSty = s => (PO_BON.includes(s) ? 'thien' : s);

/* Nơi nào có gian nào: [kiểu, tên biển]. Tông môn không ghi ở đây thì theo phái */
const PO_TONG = {
    chinh: [['dai_dien', 'Đại Điện'], ['kinh_cac', 'Tàng Kinh Các'], ['trai_duong', 'Trai Đường'], ['dan_phong', 'Đan Phòng'], ['de_tu', 'Đệ Tử Phòng']],
    thien: [['dai_dien', 'Chính Điện'], ['kinh_cac', 'Tàng Kinh Các'], ['trai_duong', 'Trai Đường'], ['dan_phong', 'Đan Phòng'], ['de_tu', 'Môn Đồ Phòng']],
    phat: [['dai_dien', 'Đại Hùng Bảo Điện'], ['kinh_cac', 'Tàng Kinh Lâu'], ['trai_duong', 'Trai Đường'], ['dan_phong', 'Dược Sư Phòng'], ['de_tu', 'Tăng Phòng']],
    ma: [['dai_dien', 'Ma Điện'], ['kinh_cac', 'Ma Kinh Động'], ['trai_duong', 'Thực Đường'], ['dan_phong', 'Độc Đan Phòng'], ['de_tu', 'Ma Chúng Phòng']],
    yeu: [['dai_dien', 'Yêu Điện'], ['kinh_cac', 'Cốt Thư Động'], ['trai_duong', 'Yến Đường'], ['dan_phong', 'Thảo Dược Động'], ['de_tu', 'Yêu Sào']]
};
const PO_PHO = [['khach_diem', 'Khách Điếm'], ['tuu_lau', 'Tửu Lâu'], ['duoc_pho', 'Dược Phố'], ['tiem_ren', 'Tiệm Rèn']];
const PO_BINH = [['binh_phong', 'Binh Phòng']];
const PO_PHAI = {
    tay_giao: 'phat', thuy_van: 'phat', u_minh: 'ma', minh_ha: 'ma', huyet_sat: 'ma', thanh_ma: 'ma', ma_vuc: 'ma', van_thu: 'yeu', yeu_ha: 'yeu', van_yeu: 'yeu', yeu_tinh: 'yeu', ban_co_dien: 'yeu', am_gioi: 'am', thap_dien: 'am',
    dao_tri: 'thien', bat_canh: 'thien', ngoc_hu: 'thien', bich_du: 'thien', oa_hoang: 'thien', phap_gioi: 'thien', thai_ho: 'thien', yeu_do: 'yeu', phong_do: 'am', manh_ba: 'am', tu_la: 'ma', hac_thi: 'dan', sinh_tu: 'am',
    lang_tieu: 'thien', than_dinh: 'thien', tu_tieu: 'thien', cuc_lac: 'phat', nam_thien_mon: 'hoa', dong_thien_mon: 'moc', tay_thien_mon: 'kim', bac_thien_mon: 'thuy', tien_khoang: 'no'
};
const PO_NOI = {
    thanh_thuy: [['tuu_lau', 'Quán Nước Đầu Làng'], ['duoc_pho', 'Nhà Thuốc Làng'], ['tiem_ren', 'Lò Rèn Làng']],
    van_long: [['khach_diem', 'Vân Long Khách Điếm'], ['tuu_lau', 'Túy Long Lâu'], ['duoc_pho', 'Bách Thảo Đường'], ['tiem_ren', 'Tiệm Rèn Vân Long']],
    van_tien: [['khach_diem', 'Tán Tiên Khách Điếm'], ['tuu_lau', 'Vọng Hương Tửu Lâu'], ['duoc_pho', 'Linh Dược Phố'], ['tiem_ren', 'Tiệm Rèn Vạn Tiên']],
    da_bao: [['khach_diem', 'Khách Điếm Đa Bảo'], ['tuu_lau', 'Tửu Lâu Chợ Đêm'], ['duoc_pho', 'Đa Bảo Dược Phố'], ['tiem_ren', 'Tiệm Rèn Đa Bảo']],
    vo_cuong: [['khach_diem', 'Vô Cương Khách Trạm'], ['tuu_lau', 'Quán Rượu Không Trời'], ['duoc_pho', 'Dược Phố'], ['tiem_ren', 'Tiệm Rèn Thạch Bà']],
    hac_thi: [['khach_diem', 'Quán Trọ Không Tên'], ['tuu_lau', 'Tửu Lâu Đèn Âm'], ['duoc_pho', 'Tiệm Thuốc Hỏi Ít'], ['tiem_ren', 'Lò Nấu Đồ Gian']],
    yeu_do: [['khach_diem', 'Hang Trọ Yêu Đô'], ['tuu_lau', 'Tửu Quán Bách Thú'], ['duoc_pho', 'Tiệm Thảo Dược'], ['tiem_ren', 'Lò Rèn Yêu Đô']],
    phong_do: [['phan_quan', 'Điện Phán Quan'], ['khach_diem', 'Quán Trọ Hoàng Tuyền'], ['tuu_lau', 'Tửu Lâu Vàng Mã'], ['duoc_pho', 'Tiệm Hương Nến'], ['tiem_ren', 'Lò Rèn Lửa Nghiệp']],
    manh_ba: [['tuu_lau', 'Quán Canh Mạnh Bà'], ['khach_diem', 'Nhà Chờ Qua Cầu']],
    tu_la: [['tuu_lau', 'Tửu Trường Tu La'], ['binh_phong', 'Võ Khố Tu La'], ['khach_diem', 'Doanh Trọ']],
    dao_gia_am: [['khach_diem', 'Nhà Khách Trong Am']], co_thu: [['khach_diem', 'Quán Trọ Rễ Cây'], ['duoc_pho', 'Nhà Thuốc Dưới Tán']],
    am_gioi: [['dai_dien', 'Bình Tâm Điện'], ['kinh_cac', 'Án Quyển Lâu'], ['de_tu', 'Quỷ Sai Phòng']],
    thap_dien: [['phan_quan', 'Điện Phán Quan'], ['kinh_cac', 'Án Quyển Lâu'], ['de_tu', 'Quỷ Sai Phòng']],
    sinh_tu: [['kinh_cac', 'Kho Sổ Sinh Tử'], ['phan_quan', 'Phòng Đối Án']],
    lang_tieu: [['dien_chau', 'Điện Chầu Lăng Tiêu'], ...PO_BINH], than_dinh: [['dien_chau', 'Thần Đình Chính Điện']], tu_tieu: [['dai_dien', 'Tử Tiêu Điện']], cuc_lac: [['dai_dien', 'Cực Lạc Bảo Điện']],
    nam_thien_mon: [['de_dien', 'Viêm Đế Điện'], ['tuu_lau', 'Chu Tước Tửu Lầu'], ['duoc_pho', 'Bách Thảo Dược Phố'], ['dan_phong', 'Xích Diễm Đan Phòng'], ['tiem_ren', 'Binh Khí Phường'], ['khach_diem', 'Nam Môn Khách Điếm'], ...PO_BINH],
    dong_thien_mon: [['de_dien', 'Thanh Đế Điện'], ['tuu_lau', 'Triêu Dương Tửu Lầu'], ['dan_phong', 'Thanh Mộc Đan Phòng'], ['tiem_ren', 'Binh Khí Phường'], ['khach_diem', 'Đông Môn Khách Điếm'], ...PO_BINH],
    tay_thien_mon: [['de_dien', 'Bạch Đế Điện'], ['tiem_ren', 'Bạch Hổ Binh Khí Phường'], ['tuu_lau', 'Thu Phong Tửu Lầu'], ['dan_phong', 'Kim Tinh Đan Phòng'], ['khach_diem', 'Tây Môn Khách Điếm'], ...PO_BINH],
    bac_thien_mon: [['de_dien', 'Hắc Đế Điện'], ['tuu_lau', 'Noãn Tuyết Tửu Lầu'], ['dan_phong', 'Huyền Băng Đan Phòng'], ['tiem_ren', 'Binh Khí Phường'], ['khach_diem', 'Bắc Môn Khách Điếm'], ...PO_BINH],
    tien_khoang: [['lan_no', 'Lán Tiên Nô'], ['binh_phong', 'Trại Giám Binh']],
    ban_co_dien: [['dai_dien', 'Vu Điện'], ['kinh_cac', 'Động Khắc Đá'], ['trai_duong', 'Bếp Lửa Vu Tộc'], ['de_tu', 'Nhà Dài']],
    thai_ho: [['kinh_cac', 'Thái Hư Thư Các'], ['dai_dien', 'Chính Điện'], ['trai_duong', 'Trai Đường'], ['de_tu', 'Môn Đồ Phòng']],
    thiet_cot: [['dai_dien', 'Diễn Võ Điện'], ['kinh_cac', 'Quyền Phổ Các'], ['trai_duong', 'Nhà Ăn Thiết Cốt'], ['dan_phong', 'Phòng Thuốc Ngâm'], ['de_tu', 'Đệ Tử Phòng']],
    kiem_trung: [['dai_dien', 'Kiếm Điện'], ['kinh_cac', 'Kiếm Phổ Các'], ['trai_duong', 'Trai Đường'], ['de_tu', 'Đệ Tử Phòng']],
    dao_tri: [['dai_dien', 'Dao Trì Điện'], ['kinh_cac', 'Tàng Kinh Các'], ['trai_duong', 'Bếp Bàn Đào'], ['dan_phong', 'Đan Phòng'], ['de_tu', 'Tiên Nga Phòng']]
};
/* Chủ điện ngồi trong điện của mình: nơi -> [nhân vật, kiểu gian, chỗ ngồi, độ cao chỗ ngồi]. Ngoài sân không còn người đó;
   muốn gặp thì vào cửa điện, mũi tên và chữ của nhiệm vụ cũng chỉ vào cửa rồi mới tới người */
const PO_CHU_DIEN = {
    lang_tieu: ['tien_de', 'dien_chau', [0, 186], 74], than_dinh: ['dao_to', 'dien_chau', [0, 186], 74], tu_tieu: ['tien_de', 'dai_dien', [-150, 640], 8], cuc_lac: ['chuan_de', 'dai_dien', [0, 214], 7],
    nam_thien_mon: ['viem_de', 'de_dien', [0, 186], 74], dong_thien_mon: ['thanh_de', 'de_dien', [0, 186], 74], tay_thien_mon: ['bach_de', 'de_dien', [0, 186], 74], bac_thien_mon: ['hac_de', 'de_dien', [0, 186], 74],
    dao_tri: ['dao_tri_mau', 'dai_dien'], ngoc_hu: ['nguyen_thuy', 'dai_dien'], bat_canh: ['thai_thanh', 'dai_dien'], bich_du: ['thong_thien', 'dai_dien'], oa_hoang: ['nu_oa', 'dai_dien'], ma_vuc: ['la_hau', 'dai_dien'], minh_ha: ['minh_ha_to', 'dai_dien'],
    am_gioi: ['hau_tho', 'dai_dien'], thuy_van: ['dia_tang', 'dai_dien', [0, 214], 7], thap_dien: ['diem_vuong', 'phan_quan', [0, 160], 46], sinh_tu: ['phan_quan', 'phan_quan', [0, 160], 46]
};
const poChu = (locId, key) => { const c = PO_CHU_DIEN[locId]; return c && (!key || c[0] === key) ? c : null; };
const poStyle = loc => PO_PHAI[loc.id] || (loc.type === 'town' ? 'dan' : loc.path === 'phat' ? 'phat' : 'chinh');
const poList = loc => PO_NOI[loc?.id] || (loc?.type === 'sect' ? PO_TONG[poStyle(loc)] || PO_TONG.chinh : loc?.type === 'town' ? PO_PHO : []);

/* Màu bộ đồ lớn của điện chầu (bệ ngai, ngai, thảm, cột, phướn, biển): Lăng Tiêu và bốn thành */
const PO_LON = {
    thien: { cot: ['#c23a2a', '#e86a48', '#8a1f1a'], be: [['#5f8496', '#6f95a6', '#81a6b5'], ['#4a6c7c', '#587e8f', '#688e9e']], go: ['#f2f7f6', '#9fb3be'], bac: ['#f7faf8', '#a9bcc6'], loi: ['#1f4f94', '#163a70'], binh: ['#23539c', '#142e5e'], chau: '#e0503c', dem: ['#d8402e', '#7a1614'], ngoi: ['#e8583c', '#94201a'], chan: '#93a8b4', tham: ['#8a1a1c', '#c23028', '#7a1416'], o: '#1f4f94', phuon: ['#24559e', '#153466', '#a02a20'], bien: ['#1f3f8c', '#101f4c'], dai: 1092 },
    moc: { cot: ['#86552e', '#bb8450', '#4a2c18'], be: [['#8fae74', '#a2be86', '#b6ce9a'], ['#6f8f58', '#80a068', '#92b07a']], go: ['#f6faea', '#a8bc8c'], bac: ['#fafcf0', '#b4c69a'], loi: ['#e08aa2', '#b85a78'], binh: ['#2f7a46', '#16432a'], chau: '#f08aa8', dem: ['#e88aa4', '#a84866'], ngoi: ['#f0a0b4', '#b85a78'], chan: '#a8bc8c', tham: ['#1c5230', '#2f7a46', '#143c22'], o: '#2f7a46', phuon: ['#37804a', '#1a4a2a', '#e07a98'], bien: ['#1f5a34', '#0e2e1a'], ten: '青帝殿', dai: 850 },
    hoa: { cot: ['#b02a1c', '#ea5a3a', '#6a120c'], be: [['#c08a4a', '#d09c5a', '#e0b06e'], ['#9a6a34', '#ac7a40', '#be8c4e']], go: ['#fdf0d2', '#c89a62'], bac: ['#fff4dc', '#d2a86e'], loi: ['#e8622a', '#a8280f'], binh: ['#a82414', '#4e0c08'], chau: '#ffd25e', dem: ['#ff9a3a', '#b8400f'], ngoi: ['#ffae4a', '#c84c14'], chan: '#c89a62', tham: ['#9a1810', '#d43a1e', '#7a100a'], o: '#b02a1c', phuon: ['#c83a20', '#7a140c', '#ff9a3a'], bien: ['#8a1a10', '#46080a'], ten: '炎帝殿', dai: 850 },
    kim: { cot: ['#dde0e6', '#ffffff', '#949aa6'], be: [['#4c566e', '#5c6780', '#6e7992'], ['#363e54', '#434c64', '#525c76']], go: ['#ffffff', '#b2b8c2'], bac: ['#ffffff', '#bcc2cc'], loi: ['#e2ac3a', '#a87418'], binh: ['#3a4258', '#1a1e2c'], chau: '#ffffff', dem: ['#f6f6f4', '#a8aeba'], ngoi: ['#ffffff', '#b4bac4'], chan: '#a8aeba', tham: ['#1a1e2c', '#30384e', '#12151f'], o: '#2a3146', phuon: ['#f4f4f2', '#c2c6ce', '#23283a'], bien: ['#2e364a', '#141824'], ten: '白帝殿', dai: 850 },
    thuy: { cot: ['#1c3258', '#4a7cb4', '#0c162a'], be: [['#7eaed2', '#94c0e0', '#aed2ec'], ['#5a8cb4', '#6e9ec4', '#84b0d4']], go: ['#f0faff', '#8cb8d8'], bac: ['#f6fcff', '#9cc4e0'], loi: ['#1c3a68', '#0c1c38'], binh: ['#16294c', '#070e1e'], chau: '#dff4ff', dem: ['#9cd4f6', '#3c74ac'], ngoi: ['#c4e8fc', '#5a98cc'], chan: '#8cb8d8', tham: ['#5c98c8', '#a4d2f0', '#3a72a6'], o: '#a4d2f0', phuon: ['#1c3a68', '#0a1830', '#8cd0f8'], bien: ['#142848', '#060c1a'], ten: '黑帝殿', dai: 850 }
};

/* ---------- nét vẽ đồ đạc ---------- */
/* Thêm vào danh mục của động phủ nhưng ẩn khỏi mọi chỗ liệt kê (cửa hàng, kho, rơi đồ): chỉ gian công cộng dùng tới */
function poItem(k, e, art) {
    if (art) { PHU_ART[k] = art; const [w, h, draw] = art; SCENERY_PAINT[`phu_${k}`] = { ratio: h / w, brush: e.flat ? 0 : 0.07, draw(g, r) { g.scale(100 / w, 100 / w); draw(g, r); } }; }
    Object.defineProperty(PHU_DO, k, { value: { name: k, nhom: 'cong', ...e }, enumerable: false });
}
(() => {
    const TAU = SCENERY_TAU, R = phuRect, P = phuPoly, F = phuFill, INK = SCENERY_INK;
    const ell = (g, x, y, a, b, fill, w = 1.6) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = fill; g.fill(); if (w) phuInk(g, w); };
    const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
    const rod = (g, pts, c, w) => { line(g, pts, INK, w + 2); line(g, pts, c, w); };
    const jar = (g, x, y, s, c = ['#c9a06a', '#8a5a34', '#5a3620'], tag = '') => { g.beginPath(); g.moveTo(x - s * 0.42, y - s * 1.5); g.quadraticCurveTo(x - s * 1.1, y - s * 1.1, x - s * 0.62, y); g.lineTo(x + s * 0.62, y); g.quadraticCurveTo(x + s * 1.1, y - s * 1.1, x + s * 0.42, y - s * 1.5); g.closePath(); g.fillStyle = F(g, x - s, 0, x + s, 0, ...c); g.fill(); phuInk(g, 1.5); R(g, x - s * 0.5, y - s * 1.72, s, s * 0.3, '#b8382c', 1.2); if (tag) { g.save(); g.translate(x, y - s * 0.72); g.rotate(Math.PI / 4); R(g, -s * 0.34, -s * 0.34, s * 0.68, s * 0.68, '#c23a2c', 1); g.restore(); g.fillStyle = '#ffe9b0'; g.font = `bold ${s * 0.58}px 'Noto Serif TC','SimSun',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tag, x, y - s * 0.7); } };
    const bowl = (g, x, y, s, food) => { ell(g, x, y - s * 0.7, s, s * 0.4, food || '#f7f4e8', 1.1); g.beginPath(); g.moveTo(x - s, y - s * 0.7); g.quadraticCurveTo(x - s * 0.7, y + s * 0.2, x - s * 0.4, y + s * 0.2); g.lineTo(x + s * 0.4, y + s * 0.2); g.quadraticCurveTo(x + s * 0.7, y + s * 0.2, x + s, y - s * 0.7); g.quadraticCurveTo(x, y - s * 0.1, x - s, y - s * 0.7); g.fillStyle = '#dfe9ea'; g.fill(); phuInk(g, 1.1); };
    const legs = (g, xs, y, h, w, c) => xs.forEach(x => R(g, x - w / 2, y, w, h, F(g, x - w / 2, 0, x + w / 2, 0, c[2], c[1], c[0]), 1.7));
    const skull = (g, x, y, s, c = '#e6ddc6') => { g.beginPath(); g.moveTo(x - s * 0.5, y); g.lineTo(x - s * 0.55, y - s * 0.4); g.quadraticCurveTo(x - s * 1.1, y - s * 0.6, x - s * 0.8, y - s * 1.3); g.quadraticCurveTo(x, y - s * 2, x + s * 0.8, y - s * 1.3); g.quadraticCurveTo(x + s * 1.1, y - s * 0.6, x + s * 0.55, y - s * 0.4); g.lineTo(x + s * 0.5, y); g.closePath(); g.fillStyle = c; g.fill(); phuInk(g, 1.4); g.fillStyle = '#1b1216'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * s * 0.38, y - s * 0.84, s * 0.24, s * 0.28, 0, 0, TAU); g.fill(); } line(g, [[x - s * 0.2, y - s * 0.02], [x - s * 0.2, y - s * 0.26]], '#1b1216', 1); line(g, [[x + s * 0.2, y - s * 0.02], [x + s * 0.2, y - s * 0.26]], '#1b1216', 1); };
    const lotus = (g, x, y, w, h, c, n = 7) => { for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const t = (i + (q ? 0.5 : 0)) / (n - (q ? 0 : 1)) * 2 - 1; if (Math.abs(t) > 1) continue; const X = x + t * w * 0.44, W = w / n * 0.72; g.beginPath(); g.moveTo(X - W, y - h * (q ? 0 : 0.36)); g.quadraticCurveTo(X - W * 0.9, y - h * (q ? 0.6 : 1), X, y - h * (q ? 0.7 : 1.12)); g.quadraticCurveTo(X + W * 0.9, y - h * (q ? 0.6 : 1), X + W, y - h * (q ? 0 : 0.36)); g.closePath(); g.fillStyle = F(g, 0, y - h, 0, y, c[2], c[1], c[0]); g.fill(); phuInk(g, 1.4); } };
    const han = (g, text, x, y, size, color) => { g.fillStyle = color; g.font = `bold ${size}px 'Noto Serif TC','Noto Serif SC','SimSun',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
    const wood = PHU_WOOD.dark, pale = PHU_WOOD.pale;
    const block = (e, w, h, fn) => [e, [w, h, fn]];
    const reg = (k, w, d, W, H, fn, e = {}) => { const [a, b] = block({ w, d, ...e }, W, H, fn); poItem(k, a, b); };

    /* ---- hoa văn riêng của bốn vị Đế ---- */
    const canh = (g, x, y, l, w, a, c, lw = 1.4) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * 0.5, 0, -l); g.quadraticCurveTo(-w, -l * 0.5, 0, 0); g.closePath(); g.fillStyle = c; g.fill(); if (lw) phuInk(g, lw); g.restore(); };
    const hoaDao = (g, x, y, q, c = '#f6a8bf') => { for (let i = 0; i < 5; i++) canh(g, x, y, q, q * 0.52, i / 5 * TAU, c, q > 8 ? 1 : 0.7); ell(g, x, y, q * 0.24, q * 0.24, '#ffe28a', 0.6); };
    const kiem = (g, x, y, l, w, a, c = ['#ffffff', '#aebaca']) => { g.save(); g.translate(x, y); g.rotate(a); P(g, [[-w, 0], [-w, -l * 0.86], [0, -l], [w, -l * 0.86], [w, 0]], F(g, -w, 0, w, 0, ...c), 1.6); line(g, [[0, -2], [0, -l * 0.86]], 'rgba(60,72,96,.6)', 1.2); g.restore(); };
    const bang = (g, x, y, w, h, n = 0) => { P(g, [[x - w, y], [x - w * 0.8 + n, y - h * 0.7], [x + n * 1.4, y - h], [x + w * 0.8 + n, y - h * 0.62], [x + w, y]], F(g, x - w, y - h, x + w, y, '#f4fcff', '#8cc8ee', '#4a8cc4'), 1.9); P(g, [[x + n * 1.4, y - h], [x + w * 0.8 + n, y - h * 0.62], [x + w, y], [x + w * 0.2, y]], 'rgba(20,60,120,.32)', 0); line(g, [[x + n * 1.4, y - h + 5], [x - w * 0.2, y - 3]], 'rgba(255,255,255,.85)', 1.6); };
    const DE_COT = {
        moc(g) { for (const o of [0, 1]) { const p = []; for (let y = -50; y >= -306; y -= 8) p.push([Math.sin(y / 34 + o * Math.PI) * 21, y]); line(g, p, INK, 6); line(g, p, o ? '#4f9a50' : '#3a7e40', 3.8); } for (let i = 0; i < 17; i++) { const y = -56 - i * 15, x = Math.sin(y / 34 + (i % 2) * Math.PI) * 21; canh(g, x, y, 13, 6, (i % 2 ? 1 : -1) * 1.1, i % 3 ? '#7cc466' : '#a8dc86', 1); if (i % 3 === 0) hoaDao(g, x, y - 4, 8); } },
        hoa(g, K) { for (let j = 0; j < 4; j++) for (const x of [-12, 1, 13]) { const y = -46 - j * 66 - (x === 1 ? 12 : 0); canh(g, x, y, 56, 10, x * 0.012, K[1], 1.5); canh(g, x, y - 4, 34, 5.5, x * 0.012, '#fff0a8', 0); } },
        kim(g, K) { for (const y of [-112, -186, -260]) { R(g, -25, y, 50, 9, F(g, -25, 0, 25, 0, K[1], K[2], K[0]), 1.7); } for (const y of [-52, -122, -196]) kiem(g, 0, y, 52, 5.4, 0, ['#e8bc50', '#a87418']); kiem(g, 0, -268, 40, 5, 0, ['#e8bc50', '#a87418']); },
        thuy(g) { for (let j = 0; j < 8; j++) { const y = -60 - j * 32; g.strokeStyle = j % 2 ? '#8cd0f8' : '#dff4ff'; g.lineWidth = 3; g.beginPath(); for (const x of [-23, -8, 7]) { g.moveTo(x, y); g.quadraticCurveTo(x + 7.5, y - 14, x + 15, y); } g.stroke(); } for (const [x, h] of [[-20, 40], [-8, 58], [6, 48], [19, 34]]) bang(g, x, -34, 6.4, h); }
    };
    /* Huy hiệu sau lưng ngai, tâm (0, -214) */
    const quang = (g, c) => { const d = g.createRadialGradient(0, -214, 8, 0, -214, 96); d.addColorStop(0, `rgba(${c},.75)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(-96, -310, 192, 192); };
    const DE_HUY = {
        moc(g) { quang(g, '214,255,170'); for (let i = 0; i < 12; i++) canh(g, 0, -214, 70, 13, i / 12 * TAU, i % 2 ? '#5fae58' : '#9ad67a', 1.8); for (let i = 0; i < 8; i++) canh(g, 0, -214, 46, 16, (i + 0.5) / 8 * TAU, i % 2 ? '#ffd2de' : '#f59ab4', 1.8); ell(g, 0, -214, 13, 13, '#ffe28a', 2); },
        hoa(g) { quang(g, '255,170,70'); for (let i = 0; i < 14; i++) canh(g, 0, -214, i % 2 ? 62 : 80, 12, i / 14 * TAU, i % 2 ? '#ffb43a' : '#ee4a20', 1.8); ell(g, 0, -214, 34, 34, F(g, -24, -240, 24, -188, '#fff6c4', '#ffae34'), 2.6); canh(g, 0, -196, 38, 14, 0, '#e8401c', 1.6); canh(g, 0, -197, 22, 7, 0, '#ffe07a', 0); },
        kim(g, K) { quang(g, '255,250,225'); for (let i = 0; i < 12; i++) kiem(g, 0, -214, i % 2 ? 62 : 82, 6, i / 12 * TAU); ell(g, 0, -214, 30, 30, F(g, -20, -236, 20, -192, K[2], K[1], K[0]), 2.6); ell(g, 0, -214, 20, 20, '#ffffff', 1.8); ell(g, 7, -219, 15, 15, K[1], 0); },
        thuy(g) { quang(g, '170,225,255'); for (const [w, c] of [[9, INK], [5, '#e8f8ff']]) for (let i = 0; i < 6; i++) { g.save(); g.translate(0, -214); g.rotate(i / 6 * TAU); line(g, [[0, 0], [0, -76]], c, w); for (const [y, l] of [[-34, 15], [-54, 13]]) line(g, [[-l, y - l], [0, y], [l, y - l]], c, w * 0.86); g.restore(); } ell(g, 0, -214, 15, 15, F(g, -10, -226, 10, -202, '#ffffff', '#6fb8ea'), 2.4); }
    };
    const DE_LINH = {
        moc(g, r) {
            for (const [a, c, d, e, w] of [[0, -44, -10, -110, 17], [-10, -106, 8, -168, 13], [-6, -110, -50, -160, 9], [2, -130, 48, -180, 9], [8, -160, -10, -226, 8]]) { line(g, [[a, c], [(a + d) / 2 + 5, (c + e) / 2], [d, e]], INK, w + 3); line(g, [[a, c], [(a + d) / 2 + 5, (c + e) / 2], [d, e]], '#7a4a28', w); }
            for (const [x, y, q] of [[-52, -170, 34], [50, -186, 36], [-12, -236, 40], [10, -186, 34], [-30, -206, 30], [36, -224, 30]]) { ell(g, x, y, q, q * 0.72, '#d8708e', 2); ell(g, x - 3, y - 4, q * 0.88, q * 0.58, '#f294ae', 0); } for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()); hoaDao(g, Math.cos(a) * d * 74, -202 + Math.sin(a) * d * 56, 6 + r() * 4, i % 3 ? '#ffc4d4' : '#fff0f4'); }
            P(g, [[-50, -52], [50, -52], [38, 0], [-38, 0]], F(g, -46, 0, 46, 0, '#c8e8c0', '#6cb07a', '#38744c'), 2.6); R(g, -56, -62, 112, 13, F(g, 0, -62, 0, -49, '#e8f8dc', '#7cbc88'), 2.4); phuFret(g, -34, -38, 68, 15, '#f4e49a', 2);
        },
        hoa(g, r) {
            const c = ['#fff0a8', '#d8962c', '#6a3a10'], glow = g.createRadialGradient(0, -170, 6, 0, -170, 94); glow.addColorStop(0, 'rgba(255,190,80,.85)'); glow.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = glow; g.fillRect(-95, -290, 190, 200);
            for (const [x, h, w] of [[-34, 96, 26], [34, 104, 26], [-14, 142, 32], [16, 136, 32], [0, 172, 38]]) canh(g, x, -108, h, w, x * 0.006, F(g, 0, -108 - h, 0, -108, '#ff7a22', '#e0300f'), 2); for (const [x, h, w] of [[-22, 74, 18], [22, 80, 18], [0, 116, 26]]) canh(g, x, -106, h, w, 0, '#ffb43a', 0); canh(g, 0, -106, 70, 16, 0, '#fff6c4', 0);
            for (const x of [-44, 0, 44]) P(g, [[x - 9, -40], [x + 9, -40], [x + 6, 0], [x - 6, 0]], F(g, x - 9, 0, x + 9, 0, ...c), 2.2); g.beginPath(); g.moveTo(-68, -104); g.quadraticCurveTo(-74, -34, 0, -28); g.quadraticCurveTo(74, -34, 68, -104); g.closePath(); g.fillStyle = F(g, -68, 0, 68, 0, ...c); g.fill(); phuInk(g, 2.8); phuFret(g, -54, -92, 108, 18, '#7a1a0c', 2.4); phuCloud(g, 0, -54, 15, '#7a1a0c', 3); R(g, -76, -116, 152, 14, F(g, -76, 0, 76, 0, ...c), 2.6); for (const q of [-1, 1]) R(g, q * 62 - 7, -142, 14, 28, F(g, 0, -142, 0, -114, c[0], c[1]), 2.2); void r;
        },
        kim(g) {
            const glow = g.createRadialGradient(0, -170, 6, 0, -170, 92); glow.addColorStop(0, 'rgba(255,250,225,.7)'); glow.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = glow; g.fillRect(-94, -280, 188, 220);
            P(g, [[-15, -30], [-17, -196], [17, -196], [15, -30]], F(g, -17, 0, 17, 0, '#ffffff', '#d4dce6', '#8c98aa'), 2.8); P(g, [[-4, -34], [-4, -194], [4, -194], [4, -34]], '#6c7a90', 1.2); for (const y of [-70, -110, -150]) phuCloud(g, 0, y, 7, '#e8bc50', 2.4);
            P(g, [[-52, -196], [-40, -214], [0, -206], [40, -214], [52, -196], [18, -192], [-18, -192]], F(g, 0, -214, 0, -192, '#fff0b0', '#c08a24'), 2.6); ell(g, 0, -202, 8, 8, '#d83a28', 1.8); R(g, -7, -262, 14, 52, F(g, -7, 0, 7, 0, '#4c5670', '#23283a'), 2.2); for (let i = 0; i < 5; i++) line(g, [[-7, -218 - i * 9], [7, -223 - i * 9]], '#e8bc50', 2); ell(g, 0, -270, 12, 12, F(g, -8, -280, 8, -260, '#fff0b0', '#c08a24'), 2.4);
            P(g, [[-62, 0], [-54, -24], [-26, -46], [-8, -38], [14, -50], [40, -34], [60, -18], [64, 0]], F(g, 0, -50, 0, 0, '#f6f6f4', '#969ca8'), 2.6); line(g, [[-26, -46], [-18, -20], [-34, 0]], 'rgba(50,56,72,.6)', 1.8); line(g, [[14, -50], [24, -22], [16, 0]], 'rgba(50,56,72,.6)', 1.8);
        },
        thuy(g) {
            const glow = g.createRadialGradient(0, -120, 6, 0, -120, 94); glow.addColorStop(0, 'rgba(170,225,255,.7)'); glow.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = glow; g.fillRect(-94, -260, 188, 250);
            for (const [x, w, h, n] of [[-44, 17, 130, -10], [42, 18, 150, 9], [-20, 20, 206, -5], [22, 21, 226, 5], [0, 25, 278, 0], [-62, 13, 78, -10], [62, 13, 88, 10], [-30, 14, 92, -4], [32, 15, 104, 4], [6, 16, 120, 0]]) bang(g, x, -16, w, h, n); P(g, [[-78, 0], [-68, -20], [68, -20], [78, 0]], F(g, 0, -20, 0, 0, '#3c5c8c', '#142440'), 2.4); phuFret(g, -60, -16, 120, 11, '#a4dcfa', 1.7);
        }
    };

    /* ---- theo phái ---- */
    Object.entries(PO_STYLE).forEach(([s, S]) => {
        const C = S.cot, K = S.kim, D = S.da;
        /* Ngai chưởng môn: bệ, tay vịn, lưng cao; đỉnh lưng tùy phái */
        reg(`po_ngai_${s}`, 124, 50, 168, 206, (g, r) => {
            if (s === 'phat') { ell(g, 0, -120, 70, 72, F(g, -60, -190, 60, -60, K[2], K[1], K[0]), 2.6); ell(g, 0, -120, 56, 58, F(g, -40, -170, 40, -70, S.nem[1], S.nem[0]), 1.8); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ell(g, Math.cos(a) * 63, -120 + Math.sin(a) * 65, 3, 3, K[2], 0.8); } }
            else {
                if (s === 'ma') for (const q of [-1, 1]) for (const [x, h, o] of [[52, 176, 20], [34, 196, 10]]) P(g, [[q * (x - 9), -120], [q * (x + 9), -120], [q * (x + o), -h]], F(g, 0, -h, 0, -120, K[2], C[2], C[0]), 2);
                if (s === 'yeu') for (const q of [-1, 1]) { rod(g, [[q * 36, -140], [q * 52, -170], [q * 44, -200]], '#d9c49a', 6); rod(g, [[q * 52, -170], [q * 72, -182]], '#d9c49a', 4.6); rod(g, [[q * 46, -156], [q * 68, -156]], '#d9c49a', 4); }
                if (s === 'thien') { ell(g, 0, -158, 40, 40, F(g, -30, -198, 30, -118, K[2], K[1]), 2.2); for (let i = 0; i < 16; i++) { const a = Math.PI + i / 15 * Math.PI; line(g, [[Math.cos(a) * 42, -158 + Math.sin(a) * 42], [Math.cos(a) * 48, -158 + Math.sin(a) * 48]], K[1], 3); } }
                g.beginPath(); g.moveTo(-54, -50); g.lineTo(-58, -132); g.quadraticCurveTo(-52, -152, -30, -150); g.quadraticCurveTo(-18, -178, 0, -180); g.quadraticCurveTo(18, -178, 30, -150); g.quadraticCurveTo(52, -152, 58, -132); g.lineTo(54, -50); g.closePath(); g.fillStyle = F(g, -56, 0, 56, 0, C[2], C[1], C[0]); g.fill(); phuInk(g, 2.6); g.strokeStyle = K[1]; g.lineWidth = 3; g.stroke(); phuInk(g, 0.8);
                P(g, [[-40, -60], [-42, -126], [-24, -138], [24, -138], [42, -126], [40, -60]], F(g, -40, -138, 40, -60, S.nem[1], S.nem[0]), 1.8); g.strokeStyle = K[2]; g.lineWidth = 1.6; g.strokeRect(-33, -128, 66, 62);
                if (s === 'ma') skull(g, 0, -146, 15); else if (s === 'am') { ell(g, 0, -156, 13, 9, '#0c1418', 1.6); ell(g, 0, -156, 6, 8, `rgb(${S.lua})`, 1); } else { phuCloud(g, 0, -156, 11, K[2], 2.4); }
                phuCloud(g, 0, -96, 14, K[2], 2.4); phuCloud(g, -14, -80, 8, K[1], 1.7); phuCloud(g, 16, -112, 8, K[1], 1.7);
            }
            if (s === 'phat') lotus(g, 0, -2, 156, 46, K);
            else { R(g, -62, -46, 124, 34, F(g, 0, -46, 0, -12, C[1], C[0]), 2.4); phuFret(g, -54, -38, 108, 12, K[1], 1.8); P(g, [[-70, 0], [-64, -14], [64, -14], [70, 0]], F(g, 0, -14, 0, 0, D[2], D[1]), 2.2); }
            P(g, [[-60, -46], [60, -46], [50, -66], [-50, -66]], F(g, -50, -66, 50, -46, S.nem[1], S.nem[0]), 2); g.fillStyle = 'rgba(255,240,206,.24)'; g.fillRect(-52, -65, 104, 4);
            if (s !== 'phat') for (const q of [-1, 1]) { P(g, [[q * 50, -50], [q * 66, -44], [q * 68, -84], [q * 54, -90]], F(g, q * 50, 0, q * 68, 0, C[2], C[1]), 2); ell(g, q * 62, -90, 10, 9, F(g, q * 62 - 8, -98, q * 62 + 8, -82, K[2], K[1], K[0]), 1.8); }
            void r;
        });
        /* Ghế bành trưởng lão nhìn từ cạnh, mặt quay sang phải */
        reg(`po_ghe_${s}`, 54, 38, 70, 112, g => {
            for (const x of [-24, 20]) R(g, x - 3, -34, 7, 34, F(g, x - 3, 0, x + 4, 0, C[2], C[0]), 1.7); R(g, -26, -12, 48, 5, C[1], 1.5);
            P(g, [[-28, -34], [26, -34], [22, -52], [-24, -52]], F(g, -26, -52, 26, -34, S.nem[1], S.nem[0]), 1.9); R(g, -28, -36, 55, 8, F(g, 0, -36, 0, -28, C[2], C[1]), 1.7);
            P(g, [[-32, -34], [-24, -34], [-24, -100], [-31, -108], [-36, -100]], F(g, -34, 0, -24, 0, C[2], C[1], C[0]), 2.1); P(g, [[-24, -52], [-20, -54], [-20, -98], [-24, -100]], S.nem[1], 1.4); ell(g, -30, -106, 5, 4, K[1], 1.4); rod(g, [[-26, -72], [6, -70], [18, -64], [18, -50]], C[2], 4.4);
        });
        /* Cột sơn: vân mây cuốn quanh, chân đá */
        reg(`po_cot_${s}`, 30, 24, 54, 252, (g, r) => {
            R(g, -12, -240, 24, 228, F(g, -12, 0, 12, 0, C[1], C[2], C[1], C[0]), 2.2); g.save(); g.beginPath(); g.rect(-12, -240, 24, 228); g.clip();
            if (S.tho) phuGrain(g, r, -12, -240, 24, 228, 20); else for (let i = 0; i < 8; i++) { const y = -28 - i * 27; line(g, [[-14, y], [14, y - 17]], K[0], 6.4); line(g, [[-14, y], [14, y - 17]], K[1], 3.4); phuCloud(g, 0, y - 20, 5, K[2], 1.4); } g.restore();
            for (const y of [-20, -232]) { R(g, -15, y, 30, 8, F(g, -15, 0, 15, 0, K[1], K[2], K[0]), 1.7); }
            P(g, [[-26, -240], [26, -240], [17, -228], [-17, -228]], S.xa[1], 1.8); P(g, [[-21, 0], [-18, -14], [18, -14], [21, 0]], F(g, -20, 0, 20, 0, D[2], D[1], D[0]), 2); ell(g, 0, -13, 17, 4, D[2], 1.4);
        });
        reg(`po_bac_${s}`, 560, 214, 568, 250, (g, r) => {
            /* Bệ cao: mặt trên lát đá, ba bậc phía trước, gờ sáng */
            P(g, [[-280, -40], [280, -40], [268, -244], [-268, -244]], F(g, 0, -244, 0, -40, D[0], D[1]), 2.8); g.save(); phuPath(g, [[-280, -40], [280, -40], [268, -244], [-268, -244]]); g.clip(); for (let j = 0; j < 5; j++) { line(g, [[-290, -244 + j * 42], [290, -244 + j * 42]], 'rgba(20,14,18,.3)', 1.4); for (let i = -6; i < 7; i++) line(g, [[i * 52 + (j % 2) * 26, -244 + j * 42], [i * 52 + (j % 2) * 26, -202 + j * 42]], 'rgba(20,14,18,.24)', 1.3); } g.restore();
            R(g, -280, -40, 560, 34, F(g, 0, -40, 0, -6, D[1], D[0]), 2.6); phuFret(g, -268, -33, 150, 16, S.vien, 1.9); phuFret(g, 118, -33, 150, 16, S.vien, 1.9); g.fillStyle = 'rgba(255,255,246,.4)'; g.fillRect(-279, -39, 558, 3);
            for (let i = 0; i < 4; i++) { const w = 188 + i * 12, y = -42 + i * 10; R(g, -w / 2, y, w, 11, F(g, 0, y, 0, y + 11, D[1], D[0]), 1.9); } void r;
        }, { flat: true });
        reg(`po_thamdai_${s}`, 150, 470, 156, 476, (g, r) => {
            phuRug(g, r, 146, 466, S.tham, S.vien); for (const y of [-90, -376]) { g.save(); g.translate(0, y); g.scale(1, 0.62); for (const [n, l, col] of [[10, 26, S.vien], [6, 15, S.tham[0]]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -l * 0.6, 0, -l); g.quadraticCurveTo(-8, -l * 0.6, 0, 0); g.fillStyle = col; g.fill(); g.restore(); } g.restore(); }
        }, { flat: true });
        /* Phướn treo vách */
        reg(`po_phuong_${s}`, 52, 10, 58, 156, g => {
            R(g, -28, -152, 56, 6, F(g, 0, -152, 0, -146, K[2], K[0]), 1.6); P(g, [[-22, -146], [22, -146], [22, -24], [0, -6], [-22, -24]], F(g, -22, 0, 22, 0, S.tham[1], S.tham[0]), 2); g.strokeStyle = S.vien; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-17, -141); g.lineTo(17, -141); g.lineTo(17, -27); g.lineTo(0, -13); g.lineTo(-17, -27); g.closePath(); g.stroke();
            if (s === 'ma') skull(g, 0, -78, 12, '#d8a090'); else if (s === 'phat') { g.save(); g.translate(0, -86); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -10, 0, -17); g.quadraticCurveTo(-6, -10, 0, 0); g.fillStyle = S.vien; g.fill(); } g.restore(); } else { ell(g, 0, -88, 13, 13, S.vien, 1.4); ell(g, 0, -88, 9, 9, S.tham[0], 1); }
            phuCloud(g, 0, -120, 8, S.vien, 1.8); phuCloud(g, 0, -48, 8, S.vien, 1.8);
        }, { wall: 20 });
        /* Đèn đứng: chân đồng, bát lửa màu của phái */
        reg(`po_den_${s}`, 40, 22, 58, 132, g => {
            P(g, [[-19, 0], [-12, -8], [12, -8], [19, 0]], C[1], 2); R(g, -3.6, -86, 7.2, 78, F(g, -4, 0, 4, 0, C[2], C[0]), 1.8); ell(g, 0, -48, 7, 4, K[1], 1.4); if (s === 'ma') skull(g, 0, -70, 9);
            P(g, [[-20, -98], [20, -98], [12, -84], [-12, -84]], F(g, -20, 0, 20, 0, K[2], K[1], K[0]), 2); const d = g.createRadialGradient(0, -106, 0, 0, -106, 26); d.addColorStop(0, `rgba(${S.lua},.95)`); d.addColorStop(1, `rgba(${S.lua},0)`); g.fillStyle = d; g.fillRect(-30, -134, 60, 56);
            for (const [x, h] of [[-8, 16], [7, 18], [0, 28]]) { g.beginPath(); g.moveTo(x, -98 - h); g.quadraticCurveTo(x + 9, -106, x, -97); g.quadraticCurveTo(x - 9, -106, x, -98 - h); g.fillStyle = x ? `rgba(${S.lua},.9)` : '#fffbe0'; g.fill(); }
        }, { lit: S.lua });
        reg(`po_cuaso_${s}`, 104, 10, 112, 100, g => {
            R(g, -52, -96, 104, 92, F(g, 0, -96, 0, -4, C[1], C[0]), 2.6); const d = F(g, 0, -88, 0, -12, ...(S.kinh || ['#fff6d4', '#f4d9a0'])); R(g, -44, -88, 88, 76, d, 1.8);
            g.strokeStyle = C[1]; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(-44 + i * 17.6, -88); g.lineTo(-44 + i * 17.6, -12); g.stroke(); } for (const y of [-70, -30]) { g.beginPath(); g.moveTo(-44, y); g.lineTo(44, y); g.stroke(); } if (!S.tho) { ell(g, 0, -50, 17, 17, S.kinh?.[0] || '#fff6d4', 2.6); g.strokeStyle = C[1]; g.lineWidth = 3; g.stroke(); phuCloud(g, 0, -48, 7, C[1], 2.4); } R(g, -56, -8, 112, 6, F(g, 0, -8, 0, -2, C[2], C[1]), 1.7);
        }, { wall: 58 });
        const Q = PO_LON[s]; if (!Q) return; const rieng = s !== 'thien';
        /* ---- điện chầu lớn ---- */
        const mayVang = (g, x, y, q, c = K[2], w = 2.6) => { phuCloud(g, x, y, q, INK, w + 2.4); phuCloud(g, x, y, q, c, w); };
        /* Cột rồng: thân sơn đỏ ôm rồng vàng nổi, chân bạch ngọc, đầu đấu củng */
        reg(`po_cotrong_${s}`, 60, 40, 104, 352, g => {
            const D2 = Q.cot; R(g, -23, -320, 46, 294, F(g, -23, 0, 23, 0, D2[0], D2[1], D2[0], D2[2]), 2.8);
            if (rieng) DE_COT[s](g, K); else { sceneryRongCuon(g, 23, -58, -286, 4); sceneryRongDau(g, 2, -284, 1); }
            for (const y of [-44, -324]) R(g, -28, y, 56, 12, F(g, -28, 0, 28, 0, K[1], K[2], K[0]), 2.2); P(g, [[-50, -324], [50, -324], [30, -312], [-30, -312]], S.xa[1], 2.2); P(g, [[-46, 0], [-38, -20], [38, -20], [46, 0]], F(g, -40, 0, 40, 0, '#f4f8f6', '#cfdde0', '#8fa3ae'), 2.6); P(g, [[-36, -20], [-30, -34], [30, -34], [36, -20]], '#e6eef0', 2.2);
        });
        /* Bệ ngai ba bậc chạy ngang điện */
        reg(`po_bacchau_${s}`, 1180, 400, 1200, 420, (g, r) => {
            for (let i = 0; i < 3; i++) { const w = 590 - i * 62, y = -i * 54; P(g, [[-w, y - 34], [w, y - 34], [w - 22, -404], [-w + 22, -404]], F(g, 0, -404, 0, y, Q.be[0][i], Q.be[1][i]), 2.8); R(g, -w, y - 34, w * 2, 32, F(g, 0, y - 34, 0, y - 2, ...Q.go), 2.6); phuFret(g, -w + 14, y - 27, w - 190, 16, K[1], 2.2); phuFret(g, 176, y - 27, w - 190, 16, K[1], 2.2); g.fillStyle = 'rgba(255,255,250,.6)'; g.fillRect(-w + 2, y - 33, w * 2 - 4, 3); for (let k = 0; k <= 10; k++) { const x = -w + 12 + k * (w * 2 - 24) / 10; if (Math.abs(x) < 170) continue; R(g, x - 5, y - 62, 10, 30, Q.go[0], 1.8); ell(g, x, y - 64, 7, 7, K[1], 1.7); } }
            for (let i = 0; i < 9; i++) { const w = 268 + i * 9, y = -144 + i * 16; R(g, -w / 2, y, w, 17, F(g, 0, y, 0, y + 17, ...Q.bac), 2); } P(g, [[-52, 2], [52, 2], [44, -146], [-44, -146]], F(g, 0, -146, 0, 2, ...Q.loi), 2.4); for (let i = 0; i < 4; i++) mayVang(g, 0, -122 + i * 33, 11); void r;
        }, { flat: true });
        /* Ngai rồng: bình phong vàng năm cánh, mặt trời sau lưng, tay vịn đầu rồng */
        reg(`po_ngairong_${s}`, 250, 56, 430, 366, g => {
            for (const [x, h, w] of [[-160, 214, 84], [160, 214, 84], [-86, 252, 78], [86, 252, 78], [0, 292, 104]]) { R(g, x - w / 2, -h, w, h - 16, F(g, x - w / 2, 0, x + w / 2, 0, K[1], K[2], K[0]), 2.8); R(g, x - w / 2 + 9, -h + 14, w - 18, h - 56, F(g, 0, -h, 0, -20, ...Q.binh), 2); for (let i = 0; i < 3; i++) mayVang(g, x, -h + 46 + i * 44, 11); P(g, [[x - w / 2 - 6, -h], [x + w / 2 + 6, -h], [x + w * 0.24, -h - 20], [x - w * 0.24, -h - 20]], F(g, 0, -h - 20, 0, -h, K[2], K[1]), 2.4); ell(g, x, -h - 25, 7, 8, Q.chau, 1.8); }
            if (rieng) DE_HUY[s](g, K); else { const d = g.createRadialGradient(0, -214, 8, 0, -214, 92); d.addColorStop(0, 'rgba(255,240,180,.7)'); d.addColorStop(0.5, 'rgba(255,206,100,.32)'); d.addColorStop(1, 'rgba(255,196,80,0)'); g.fillStyle = d; g.fillRect(-92, -306, 184, 184); ell(g, 0, -214, 42, 42, F(g, -30, -244, 30, -180, '#fff6cc', '#f0b840'), 2.6); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; line(g, [[Math.cos(a) * 46, -214 + Math.sin(a) * 46], [Math.cos(a) * (i % 2 ? 56 : 66), -214 + Math.sin(a) * (i % 2 ? 56 : 66)]], K[2], 3); } }
            g.beginPath(); g.moveTo(-62, -58); g.lineTo(-68, -150); g.quadraticCurveTo(-44, -186, 0, -190); g.quadraticCurveTo(44, -186, 68, -150); g.lineTo(62, -58); g.closePath(); g.fillStyle = F(g, -66, -190, 66, -58, K[2], K[1], K[0]); g.fill(); phuInk(g, 2.8); P(g, [[-48, -62], [-52, -142], [-28, -166], [28, -166], [52, -142], [48, -62]], F(g, -50, -160, 50, -62, ...Q.dem), 2.2); mayVang(g, 0, -122, 17);
            R(g, -76, -56, 152, 40, F(g, 0, -56, 0, -16, K[2], K[0]), 2.6); phuFret(g, -64, -46, 128, 17, Q.dem[1], 2.2); P(g, [[-88, 0], [-80, -17], [80, -17], [88, 0]], F(g, 0, -17, 0, 0, Q.go[0], Q.chan), 2.4); P(g, [[-72, -56], [72, -56], [62, -80], [-62, -80]], F(g, 0, -80, 0, -56, ...Q.ngoi), 2.2);
            for (const q of [-1, 1]) { P(g, [[q * 60, -60], [q * 82, -52], [q * 86, -104], [q * 66, -112]], F(g, q * 60, 0, q * 86, 0, K[1], K[0]), 2.4); P(g, [[q * 62, -108], [q * 84, -128], [q * 106, -122], [q * 100, -106], [q * 108, -98], [q * 84, -94]], F(g, 0, -128, 0, -94, '#ffe9a2', '#d99a2c'), 2.2); ell(g, q * 92, -114, 3, 3, '#a02018', 0); rod(g, [[q * 78, -126], [q * 70, -142]], '#f0b840', 3); }
        });
        const DAI = Q.dai; reg(`po_thamchau_${s}`, 236, DAI - 2, 242, DAI + 4, g => {
            R(g, -118, -DAI, 236, DAI - 4, F(g, -118, 0, 118, 0, Q.tham[0], Q.tham[1], Q.tham[0]), 2.8); for (const [x, c, w] of [[-104, K[1], 7], [97, K[1], 7], [-90, K[2], 2.4], [88, K[2], 2.4]]) { g.fillStyle = c; g.fillRect(x, 4 - DAI, w, DAI - 12); } for (let i = 0; i < Math.floor((DAI - 14) / 154); i++) { const y = -82 - i * 154; ell(g, 0, y, 56, 38, Q.tham[2], 2); g.strokeStyle = K[1]; g.lineWidth = 4; g.beginPath(); g.ellipse(0, y, 50, 33, 0, 0, TAU); g.stroke(); mayVang(g, 0, y - 4, 17, K[2], 3.4); mayVang(g, 0, y + 77, 9, K[1], 2.4); }
        }, { flat: true });
        reg(`po_vitri_${s}`, 66, 40, 72, 46, g => { P(g, [[-33, -3], [33, -3], [29, -42], [-29, -42]], Q.o, 1.8); g.strokeStyle = K[2]; g.lineWidth = 2; g.strokeRect(-25, -38, 50, 31); mayVang(g, 0, -20, 6, K[2], 1.8); }, { flat: true });
        reg(`po_phuonglon_${s}`, 104, 10, 112, 292, g => { R(g, -54, -288, 108, 10, F(g, 0, -288, 0, -278, K[2], K[0]), 2); P(g, [[-44, -278], [44, -278], [44, -40], [0, -8], [-44, -40]], F(g, -44, 0, 44, 0, Q.phuon[0], Q.phuon[1]), 2.6); g.strokeStyle = K[2]; g.lineWidth = 3; g.beginPath(); g.moveTo(-35, -270); g.lineTo(35, -270); g.lineTo(35, -46); g.lineTo(0, -20); g.lineTo(-35, -46); g.closePath(); g.stroke(); ell(g, 0, -188, 24, 24, K[1], 2.2); ell(g, 0, -188, 17, 17, Q.phuon[2], 1.6); for (const y of [-240, -130, -86]) mayVang(g, 0, y, 13); }, { wall: 18 });
        reg(`po_cuasolon_${s}`, 176, 10, 188, 232, g => { R(g, -88, -226, 176, 218, F(g, 0, -226, 0, -8, C[1], C[0]), 3); R(g, -76, -214, 152, 194, F(g, 0, -214, 0, -20, ...(S.kinh || ['#fff6d4', '#f4d9a0'])), 2); g.strokeStyle = C[1]; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-76 + i * 25.3, -214); g.lineTo(-76 + i * 25.3, -20); g.stroke(); } for (const y of [-180, -58]) { g.beginPath(); g.moveTo(-76, y); g.lineTo(76, y); g.stroke(); } ell(g, 0, -118, 34, 34, S.kinh?.[0] || '#fff6d4', 3); mayVang(g, 0, -114, 13, C[1], 3); R(g, -94, -12, 188, 9, F(g, 0, -12, 0, -3, C[2], C[1]), 2); }, { wall: 66 });
        reg(`po_bienlon_${s}`, 330, 10, 344, 100, g => { R(g, -165, -96, 330, 88, F(g, 0, -96, 0, -8, '#f6cf62', '#8a5f1f'), 3); R(g, -153, -85, 306, 66, F(g, 0, -85, 0, -19, ...Q.bien), 2.2); phuFret(g, -148, -82, 296, 6, 'rgba(246,207,98,.75)', 1.4); [...(rieng ? Q.ten : sceneState.locId === 'than_dinh' ? '天道殿' : '凌霄殿')].forEach((c, i) => han(g, c, (i - 1) * 86, -50, 52, '#ffe9a2')); }, { wall: 226 });
        /* Vật trấn điện đặt hai bên ngai: cây đào, vạc lửa, thần kiếm, băng tinh */
        if (rieng) reg(`po_linh_${s}`, 104, 52, 190, 300, (g, r) => DE_LINH[s](g, r), s === 'hoa' ? { lit: '255,150,60' } : s === 'thuy' ? { lit: '150,215,255' } : {});
    });

    /* Hoành phi: ba chữ theo kiểu gian */
    Object.entries({ dai_dien: '大殿', dien_chau: '朝天殿', kinh_cac: '藏經閣', trai_duong: '齋堂', dan_phong: '丹房', de_tu: '弟子房', khach_diem: '客棧', tuu_lau: '酒樓', duoc_pho: '藥鋪', tiem_ren: '鐵鋪', binh_phong: '兵房', phan_quan: '明鏡高懸' }).forEach(([k, t]) => reg(`po_bien_${k}`, 176, 10, 184, 58, g => {
        R(g, -88, -54, 176, 50, F(g, 0, -54, 0, -4, '#e2b85c', '#8a5f1f'), 2.4); R(g, -81, -48, 162, 38, F(g, 0, -48, 0, -10, '#26213f', '#15121f'), 1.8); phuFret(g, -78, -46, 156, 4, 'rgba(226,184,92,.6)', 1); const n = t.length, s = n > 3 ? 27 : 30; [...t].forEach((c, i) => han(g, c, (i - (n - 1) / 2) * (n > 3 ? 36 : 44), -28, s, '#f6dc8e'));
    }, { wall: 118 }));

    /* ---- đồ dùng chung ---- */
    reg('po_luhuong', 96, 44, 132, 142, g => {
        const m = ['#e6cf88', '#9a7030', '#463014']; for (const s of [-1, 0, 1]) P(g, [[s * 34 - 8, -40], [s * 34 + 8, -40], [s * 40 + 6, 0], [s * 40 - 6, 0]], F(g, s * 34 - 8, 0, s * 34 + 8, 0, m[0], m[1], m[2]), 2);
        g.beginPath(); g.moveTo(-50, -82); g.quadraticCurveTo(-60, -34, 0, -28); g.quadraticCurveTo(60, -34, 50, -82); g.closePath(); g.fillStyle = F(g, -50, 0, 50, 0, m[0], m[1], m[2]); g.fill(); phuInk(g, 2.6); phuFret(g, -42, -74, 84, 14, 'rgba(52,32,10,.85)', 2); phuCloud(g, 0, -44, 12, m[0], 2.4);
        for (const s of [-1, 1]) { P(g, [[s * 46, -86], [s * 58, -86], [s * 62, -116], [s * 50, -116]], F(g, 0, -116, 0, -86, m[0], m[1]), 2); } R(g, -56, -92, 112, 11, F(g, -56, 0, 56, 0, m[0], m[1], m[2]), 2.2); ell(g, 0, -92, 48, 8, '#6d6052', 1.6);
        for (const [x, h] of [[-20, 30], [-7, 38], [6, 34], [19, 28]]) { line(g, [[x, -92], [x * 1.06, -92 - h]], '#8a2f22', 2.4); ell(g, x * 1.06, -93 - h, 2.6, 2.6, '#ffb060', 0); }
    }, { smoke: true });
    reg('po_ke', 196, 30, 208, 176, (g, r) => {
        const c = wood, cols = ['#7d2f28', '#2f5d6b', '#8a6a2c', '#44613a', '#4a3a66', '#a8794a', '#354a63']; R(g, -98, -166, 196, 162, F(g, -98, 0, 98, 0, '#3a2014', '#26150e'), 2.4);
        [-132, -98, -64, -30, -5].forEach((y, k) => { let x = -90; while (x < 84) { if (r() < 0.12) { for (let i = 0; i < 5; i++) phuScroll(g, x + 12 + (i % 3) * 8 - (i > 2 ? -4 : 0), y - 4 - Math.floor(i / 3) * 6, 14, 0, i % 2 ? '#e7d6aa' : '#d9c7a4'); x += 38; continue; } const w = 6 + r() * 5, h = 17 + r() * 8; if (r() < 0.9) phuBook(g, x, y, w, h, cols[Math.floor(r() * 7)]); x += w + 0.6; } R(g, -98, y, 196, 6, F(g, 0, y, 0, y + 6, c[2], c[1]), 1.7); void k; });
        for (const x of [-98, 0, 98]) R(g, x - 4.5, -170, 9, 170, F(g, x - 4, 0, x + 4, 0, c[2], c[0]), 2); P(g, [[-104, -168], [104, -168], [98, -176], [-98, -176]], c[2], 2); phuFret(g, -90, -165, 180, 7, '#cf9f45', 1.3);
    });
    reg('po_thang', 40, 18, 56, 168, g => { for (const s of [-1, 1]) rod(g, [[s * 20, 0], [s * 12, -164]], pale[1], 6); for (let i = 1; i < 8; i++) { const k = 20 - i * 1.05; rod(g, [[-k, -i * 20], [k, -i * 20]], pale[2], 4.4); } });
    reg('po_tuthuoc', 176, 32, 188, 178, (g, r) => {
        const c = PHU_WOOD.red; R(g, -88, -152, 176, 150, F(g, -88, 0, 88, 0, c[1], c[0]), 2.6); for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { const x = -83 + i * 20.9, y = -146 + j * 23.4; R(g, x, y, 19, 21, F(g, x, y, x + 19, y + 21, c[2], c[1]), 1.3); R(g, x + 4, y + 3, 11, 7, '#efe2bf', 0.7); line(g, [[x + 6, y + 6.5], [x + 13, y + 6.5]], '#4a3324', 1); ell(g, x + 9.5, y + 15, 2.4, 2.4, '#d9ad58', 0.9); }
        P(g, [[-94, -150], [94, -150], [88, -160], [-88, -160]], c[2], 2); [[-70, 9], [-44, 7], [-20, 9], [12, 8], [38, 9], [66, 8]].forEach(([x, s], i) => (i % 2 ? jar(g, x, -157, s, ['#ffffff', '#c9dade', '#7f9aa6']) : jar(g, x, -157, s))); void r;
    });
    poItem('po_lo', { art: 'ding', aw: 206, w: 150, d: 62, lit: '255,150,70', smoke: true });
    reg('po_bep', 244, 56, 256, 138, (g, r) => {
        /* Bếp lò đất nung: hai chảo gang, xửng hấp, củi */
        R(g, -122, -62, 244, 60, F(g, 0, -62, 0, 0, '#b08360', '#7a5440'), 2.6); for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) { g.strokeStyle = 'rgba(60,34,22,.4)'; g.lineWidth = 1.1; g.strokeRect(-122 + i * 24 - (j % 2) * 12, -62 + j * 15, 24, 15); }
        P(g, [[-126, -60], [126, -60], [116, -90], [-116, -90]], F(g, 0, -90, 0, -60, '#cfa884', '#b58c68'), 2.2);
        for (const x of [-74, 6]) { ell(g, x, -76, 34, 12, '#2a262a', 2.2); ell(g, x, -78, 27, 8, x < 0 ? '#efe9d6' : '#c98a3c', 1.2); for (let i = 0; i < 9; i++) ell(g, x + (r() - 0.5) * 40, -78 + (r() - 0.5) * 8, 3, 1.8, x < 0 ? '#ffffff' : ['#7f9f3a', '#e8b04a', '#b8502e'][i % 3], 0); g.beginPath(); g.moveTo(x - 17, -2); g.lineTo(x - 17, -24); g.arc(x, -24, 17, Math.PI, 0); g.lineTo(x + 17, -2); g.closePath(); g.fillStyle = '#2a120c'; g.fill(); phuInk(g, 2.2); phuFlame(g, x - 6, -11, 8); phuFlame(g, x + 6, -13, 9); }
        for (let i = 0; i < 3; i++) { R(g, 62, -104 - i * 15, 50, 15, F(g, 62, 0, 112, 0, '#e2c48a', '#a98550'), 1.8); line(g, [[62, -97 - i * 15], [112, -97 - i * 15]], 'rgba(80,50,20,.6)', 1.3); } ell(g, 87, -134, 25, 6, '#ead39c', 1.6); for (const [x, y] of [[74, -6], [90, -7], [106, -6], [82, -16], [98, -16]]) { ell(g, x, y, 8, 7, '#8a5a34', 1.6); ell(g, x, y, 4.4, 3.8, '#c99a68', 0.8); }
    }, { lit: '255,150,70', smoke: true });
    reg('po_bancat', 164, 40, 176, 96, (g, r) => {
        legs(g, [-68, 68], -40, 40, 11, pale); phuSlab(g, r, -46, 164, 36, 9, pale); R(g, -58, -66, 46, 13, F(g, 0, -66, 0, -53, '#e2c48a', '#b08a54'), 1.6); for (let i = 0; i < 5; i++) ell(g, -50 + i * 8, -67, 5, 3.4, ['#dfe9b0', '#8fb04a'][i % 2], 1); P(g, [[-6, -58], [14, -62], [16, -56], [-4, -52]], '#c9d4da', 1.4); R(g, 14, -61, 12, 5, wood[1], 1.2);
        for (let i = 0; i < 3; i++) { ell(g, 40 + i * 13, -60 - (i % 2) * 5, 8, 7, ['#d8452e', '#8f4a8a', '#7f9f3a'][i], 1.4); } bowl(g, 70, -66, 9, '#f2d99a');
    });
    for (const [k, chu] of [['po_gao', '米'], ['po_than', '炭'], ['po_baothuoc', '藥']]) reg(k, 104, 34, 116, 84, g => { for (const [x, y, s] of [[-32, 0, 27], [22, 0, 26], [-6, -28, 25]]) { g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x - s * 1.1, y - s * 1.1, x - s * 0.3, y - s * 1.3); g.lineTo(x + s * 0.3, y - s * 1.3); g.quadraticCurveTo(x + s * 1.1, y - s * 1.1, x + s, y); g.closePath(); g.fillStyle = F(g, x - s, y - s, x + s, y, '#e6d2a2', '#b39464'); g.fill(); phuInk(g, 2); line(g, [[x - 7, y - s * 1.2], [x + 7, y - s * 1.2]], '#8a2f22', 3); han(g, chu, x, y - s * 0.55, 15, 'rgba(80,40,20,.75)'); } });
    reg('po_bandai', 250, 40, 262, 82, (g, r) => {
        legs(g, [-108, 0, 108], -34, 34, 12, wood); R(g, -112, -16, 224, 5, wood[1], 1.5); phuSlab(g, r, -40, 250, 36, 9, wood); for (let i = 0; i < 5; i++) { const x = -96 + i * 48; bowl(g, x, -48, 9, ['#fdfaf0', '#f7f0d8'][i % 2]); line(g, [[x + 11, -48], [x + 20, -57]], '#6d3e22', 1.8); } for (const x of [-72, 24, 74]) { ell(g, x, -65, 14, 5.4, '#eef2ea', 1.4); for (let i = 0; i < 5; i++) ell(g, x - 7 + i * 3.6, -67 - (i % 2) * 2, 3.2, 2.2, ['#7f9f3a', '#d88a3a', '#c4502e'][(i + Math.round(x)) % 3 & 3] || '#7f9f3a', 0.6); }
    });
    reg('po_ghedai', 226, 16, 234, 32, (g, r) => { legs(g, [-98, 98], -14, 14, 9, wood); phuSlab(g, r, -18, 226, 13, 6, wood); });
    reg('po_banvuong', 98, 40, 110, 84, (g, r) => {
        legs(g, [-38, 38], -34, 34, 10, wood); phuSlab(g, r, -40, 98, 36, 9, wood); jar(g, -22, -52, 9, ['#ffffff', '#c9dade', '#7f9aa6']); bowl(g, 4, -50, 7, '#f3e3b0'); ell(g, 26, -62, 13, 5, '#eef2ea', 1.4); for (let i = 0; i < 4; i++) ell(g, 20 + i * 4, -64, 3.2, 2.4, ['#c4502e', '#e0a040'][i % 2], 0.6); bowl(g, 30, -46, 6, '#f3e3b0');
    });
    for (const [k, chu] of [['po_quay', '酒'], ['po_quaythuoc', '藥'], ['po_quayren', '']]) reg(k, 236, 38, 250, 108, (g, r) => {
        const c = PHU_WOOD.red; R(g, -118, -54, 236, 52, F(g, 0, -54, 0, 0, c[1], c[0]), 2.6); for (let i = 0; i < 4; i++) { R(g, -110 + i * 56, -46, 48, 36, F(g, 0, -46, 0, -10, c[2], c[1]), 1.7); phuCloud(g, -86 + i * 56, -26, 8, '#d9ad58', 1.7); } phuSlab(g, r, -60, 244, 32, 8, c);
        R(g, -98, -84, 48, 15, wood[1], 1.7); for (let i = 0; i < 7; i++) { line(g, [[-93 + i * 6.4, -83], [-93 + i * 6.4, -70]], '#c9a26a', 1); ell(g, -93 + i * 6.4, -80 + (i % 3) * 3, 2.4, 1.7, '#241a1c', 0.4); ell(g, -93 + i * 6.4, -73, 2.4, 1.7, '#241a1c', 0.4); } P(g, [[-34, -66], [0, -66], [-3, -84], [-31, -84]], '#f4ead0', 1.3); for (let i = 0; i < 4; i++) line(g, [[-27 + i * 7, -81], [-27 + i * 7, -70]], 'rgba(40,32,28,.7)', 1.2); if (chu) { jar(g, 40, -70, 13, undefined, chu); jar(g, 68, -70, 11); jar(g, 92, -70, 13, undefined, chu); } else { P(g, [[26, -74], [84, -78], [86, -73], [28, -69]], F(g, 26, 0, 86, 0, '#eef6fa', '#8fa3b0'), 1.4); R(g, 82, -80, 5, 11, '#cf9f45', 1.1); R(g, 87, -78, 16, 6, '#6d1f18', 1.1); for (let i = 0; i < 4; i++) ell(g, 10 + i * 3, -68 - i * 2.4, 5, 2.6, '#cf9f45', 1); }
    });
    reg('po_keruou', 196, 30, 208, 164, (g, r) => { const c = wood; R(g, -98, -152, 196, 150, F(g, -98, 0, 98, 0, '#3a2014', '#24130c'), 2.4); [-106, -58, -8].forEach((y, k) => { for (let i = 0; i < 6; i++) jar(g, -78 + i * 31, y, 11.5 + r() * 2, k % 2 ? ['#d8c0a0', '#a07850', '#5c3a22'] : undefined, (i + k) % 2 ? '酒' : ''); R(g, -98, y, 196, 7, F(g, 0, y, 0, y + 7, c[2], c[1]), 1.7); }); for (const x of [-98, 98]) R(g, x - 5, -156, 10, 156, F(g, x - 5, 0, x + 5, 0, c[2], c[0]), 2); P(g, [[-105, -154], [105, -154], [98, -163], [-98, -163]], c[2], 2); });
    reg('po_cauthang', 150, 90, 166, 190, g => {
        const c = PHU_WOOD.red; P(g, [[-74, 0], [74, 0], [74, -180], [40, -180], [-74, -22]], F(g, -74, 0, 74, 0, '#4a2a1a', '#2a170f'), 2.4); for (let i = 0; i < 9; i++) { const x = -74 + i * 13, y = -i * 18.6; P(g, [[x, y - 14], [x + 46, y - 14], [x + 40, y - 24], [x - 2, y - 24]], F(g, 0, y - 24, 0, y - 14, pale[2], pale[1]), 1.6); R(g, x, y - 14, 46, 10, wood[1], 1.5); } for (let i = 0; i < 5; i++) R(g, -34 + i * 25, -52 - i * 34, 6, 38, c[1], 1.6); rod(g, [[-34, -50], [72, -198 + 14]], c[2], 7); ell(g, -31, -90, 7, 7, '#cf9f45', 1.7);
    });
    reg('po_loren', 178, 56, 196, 186, (g, r) => {
        /* Lò rèn: ống khói, miệng lửa lớn, bễ thụt bên phải */
        P(g, [[-60, -118], [16, -118], [2, -184], [-46, -184]], F(g, -60, 0, 16, 0, '#8d7a6c', '#4d423e'), 2.4); P(g, [[-88, 0], [-80, -118], [36, -118], [44, 0]], F(g, -88, 0, 44, 0, '#a58a76', '#74604f', '#4a3c34'), 2.8); g.save(); phuPath(g, [[-88, 0], [-80, -118], [36, -118], [44, 0]]); g.clip(); for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(36,24,20,.45)'; g.lineWidth = 1.2; g.strokeRect(-92 + i * 26 - (j % 2) * 13, -118 + j * 15, 26, 15); } g.restore();
        g.beginPath(); g.moveTo(-56, -10); g.lineTo(-56, -52); g.arc(-22, -52, 34, Math.PI, 0); g.lineTo(12, -10); g.closePath(); g.fillStyle = F(g, 0, -86, 0, -10, '#ffdf8a', '#ff8a2c', '#8a2410'); g.fill(); phuInk(g, 3); for (const x of [-42, -24, -6]) phuFlame(g, x, -26 - (r() * 12), 13); R(g, -64, -14, 84, 9, '#3a3034', 2);
        R(g, 48, -46, 46, 44, F(g, 48, 0, 94, 0, pale[2], pale[1]), 2.2); phuGrain(g, r, 48, -46, 46, 44, 6); rod(g, [[94, -26], [104, -26]], wood[1], 5); R(g, 40, -22, 12, 9, '#56504e', 1.6); for (let i = 0; i < 9; i++) ell(g, 54 + (i % 5) * 8, -50 - Math.floor(i / 5) * 6, 6, 4.4, '#26222a', 1);
    }, { lit: '255,130,50', smoke: true });
    reg('po_de', 60, 24, 74, 56, g => { P(g, [[-19, 0], [-16, -26], [16, -26], [19, 0]], F(g, -18, 0, 18, 0, '#a67a48', '#6d4a2a'), 2); line(g, [[-17, -8], [17, -8]], '#4a4a52', 3); P(g, [[-14, -26], [14, -26], [10, -34], [-10, -34]], '#4f5560', 1.8); P(g, [[-34, -46], [-14, -50], [24, -50], [24, -36], [-12, -34]], F(g, 0, -50, 0, -34, '#b9c4cc', '#59626e'), 2.2); g.fillStyle = '#ff9a3a'; g.fillRect(-6, -53, 22, 4); });
    reg('po_mang', 110, 32, 122, 50, g => { P(g, [[-55, 0], [-52, -30], [52, -30], [55, 0]], F(g, 0, -30, 0, 0, '#8d8272', '#5e564c'), 2.2); P(g, [[-52, -30], [52, -30], [46, -44], [-46, -44]], '#a49d8e', 2); P(g, [[-45, -32], [45, -32], [41, -41], [-41, -41]], F(g, -40, 0, 40, 0, '#4d8ea6', '#9fd6e2', '#3c7590'), 1.5); });
    reg('po_giakhi', 176, 28, 190, 172, g => {
        const c = PHU_WOOD.black; for (const s of [-1, 1]) { R(g, s * 82 - 5, -120, 10, 118, F(g, s * 82 - 5, 0, s * 82 + 5, 0, c[2], c[0]), 2); P(g, [[s * 82 - 15, 0], [s * 82 - 9, -10], [s * 82 + 9, -10], [s * 82 + 15, 0]], c[1], 2); }
        [[-64, 0], [-40, 1], [-16, 2], [10, 0], [36, 3], [62, 1]].forEach(([x, k]) => { rod(g, [[x, -6], [x, -138]], k % 2 ? '#8a3524' : '#a67a48', 3.6); if (k === 0) P(g, [[x - 5, -138], [x + 5, -138], [x, -168]], F(g, x - 5, 0, x + 5, 0, '#eef6fa', '#7f95a4'), 1.6); else if (k === 1) { P(g, [[x - 2, -136], [x + 16, -146], [x + 13, -164], [x + 1, -168]], F(g, x, 0, x + 14, 0, '#eef6fa', '#7f95a4'), 1.6); } else if (k === 2) { P(g, [[x - 3, -136], [x + 3, -136], [x, -168]], '#dfe9ee', 1.4); for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(x + s * 8, -148, 8, s > 0 ? Math.PI * 0.6 : Math.PI * 0.4, s > 0 ? Math.PI * 1.9 : -Math.PI * 0.9, s < 0); g.stroke(); g.strokeStyle = '#c4d2da'; g.lineWidth = 2.6; g.stroke(); } } else { ell(g, x, -148, 9, 14, F(g, x - 9, 0, x + 9, 0, '#f7dd92', '#8a5f1f'), 1.8); } line(g, [[x - 4, -132], [x + 4, -132], [x, -122]], '#b8382c', 3.4); });
        for (const y of [-96, -34]) R(g, -86, y, 172, 9, F(g, 0, y, 0, y + 9, c[2], c[1]), 2); for (const x of [-44, 40]) { ell(g, x, -54, 21, 23, F(g, x - 18, -74, x + 18, -34, '#c9553c', '#6d1f18'), 2.2); ell(g, x, -54, 14, 15, '#cf9f45', 1.5); ell(g, x, -54, 6, 6.4, '#6d1f18', 1.3); }
    });
    reg('po_giuongtang', 176, 58, 190, 172, (g, r) => {
        const c = pale, deck = (y, col) => { P(g, [[-84, y], [84, y], [78, y - 34], [-78, y - 34]], F(g, 0, y - 34, 0, y, '#e8dcb8', '#c2ad7c'), 1.9); P(g, [[-30, y - 2], [82, y - 2], [77, y - 32], [-28, y - 32]], F(g, 0, y - 32, 0, y, col[1], col[0]), 1.7); ell(g, -58, y - 17, 17, 9, '#f4ecd4', 1.5); R(g, -88, y, 176, 11, F(g, 0, y, 0, y + 11, c[2], c[1]), 2); };
        for (const s of [-1, 1]) R(g, s * 84 - 4, -164, 8, 130, c[1], 1.8); deck(-104, ['#3a5a80', '#6a8fb8']); g.fillStyle = 'rgba(20,12,14,.35)'; g.fillRect(-80, -92, 160, 26); deck(-24, ['#6a3a34', '#a0604e']); for (const s of [-1, 1]) R(g, s * 88 - 5, -140, 10, 140, F(g, s * 88 - 5, 0, s * 88 + 5, 0, c[2], c[1], c[0]), 2.1); for (let i = 0; i < 4; i++) R(g, 58, -92 + i * 18, 26, 5, c[2], 1.4); void r;
    });
    reg('po_sap', 306, 72, 318, 108, (g, r) => {
        /* Sập dài ba chỗ nằm: chiếu, chăn gấp, gối */
        P(g, [[-153, -28], [153, -28], [146, -88], [-146, -88]], F(g, 0, -88, 0, -28, '#e6d6a4', '#bb9c5e'), 2.4); R(g, -148, -104, 296, 17, F(g, 0, -104, 0, -87, wood[2], wood[0]), 2.2); phuFret(g, -140, -100, 280, 8, '#cf9f45', 1.4);
        for (let i = 0; i < 3; i++) { const x = -100 + i * 100; line(g, [[x - 50, -28], [x - 48, -87]], 'rgba(90,60,24,.7)', 1.8); ell(g, x - 34, -62, 11, 15, '#f4ecd4', 1.6); P(g, [[x + 14, -32], [x + 46, -32], [x + 44, -82], [x + 14, -82]], F(g, x + 14, 0, x + 46, 0, ['#5f8a8c', '#8a6a9a', '#a0604e'][i], ['#3a5e64', '#5c4470', '#6a3a34'][i]), 1.7); for (let k = 0; k < 3; k++) line(g, [[x + 14, -44 - k * 13], [x + 45, -44 - k * 13]], 'rgba(255,240,210,.35)', 1.4); }
        R(g, -154, -28, 308, 27, F(g, 0, -28, 0, 0, wood[1], wood[0]), 2.4); phuGrain(g, r, -154, -28, 308, 27, 8); g.fillStyle = 'rgba(255,240,200,.3)'; g.fillRect(-153, -27, 306, 2.4); for (const x of [-100, 0, 100]) { ell(g, x - 8, 1 - 3, 8, 3, '#2a2a34', 1.2); ell(g, x + 8, 1 - 3, 8, 3, '#2a2a34', 1.2); }
    });
    reg('po_saban', 214, 66, 226, 104, (g, r) => {
        legs(g, [-90, 90], -36, 36, 14, wood); P(g, [[-107, -42], [107, -42], [98, -94], [-98, -94]], F(g, 0, -94, 0, -42, '#cdb27a', '#a88a54'), 2.4); g.save(); phuPath(g, [[-104, -44], [104, -44], [96, -92], [-96, -92]]); g.clip(); g.strokeStyle = '#4d8ea6'; g.lineWidth = 7; g.beginPath(); g.moveTo(-104, -62); g.bezierCurveTo(-40, -84, 10, -46, 104, -72); g.stroke(); for (let i = 0; i < 9; i++) { const x = -84 + r() * 168, y = -50 - r() * 34, s = 8 + r() * 9; P(g, [[x - s, y], [x, y - s * 1.3], [x + s, y]], ['#7f8a5a', '#8d8272', '#6d7a4c'][i % 3], 1.3); } g.restore();
        for (const [x, y, c] of [[-60, -58, '#c23a2c'], [-20, -76, '#c23a2c'], [34, -56, '#2f5d96'], [64, -78, '#c23a2c'], [6, -52, '#2f5d96']]) { line(g, [[x, y], [x, y - 22]], '#3a2116', 1.8); P(g, [[x, y - 22], [x + 13, y - 18], [x, y - 13]], c, 1.1); } R(g, -108, -42, 216, 11, F(g, 0, -42, 0, -31, wood[2], wood[1]), 2.2);
    });
    reg('po_anphan', 236, 46, 250, 128, (g, r) => {
        const c = PHU_WOOD.black; P(g, [[-112, 0], [-108, -58], [108, -58], [112, 0]], F(g, 0, -58, 0, 0, '#8a2a26', '#4a1218'), 2.4); for (let i = -4; i < 5; i++) line(g, [[i * 24, -57], [i * 25, -2]], 'rgba(20,4,8,.35)', 2); ell(g, 0, -30, 20, 20, '#d9ad58', 1.8); ell(g, 0, -30, 14, 14, '#4a1218', 1.2); phuCloud(g, 0, -27, 8, '#d9ad58', 2); phuFret(g, -104, -12, 208, 8, '#d9ad58', 1.4); phuSlab(g, r, -64, 236, 36, 8, c);
        P(g, [[-34, -70], [32, -70], [27, -94], [-29, -94]], '#f4ead0', 1.5); line(g, [[-1, -70], [-1, -94]], '#8a7a5a', 1.4); for (let i = 0; i < 7; i++) line(g, [[-26 + i * 9 - (i > 2 ? -3 : 0), -90], [-27 + i * 9 - (i > 2 ? -3 : 0), -75]], 'rgba(40,20,20,.75)', 1.5); R(g, 58, -96, 22, 24, '#6d1f18', 1.7); for (let i = 0; i < 5; i++) R(g, 59 + i * 4, -116 + (i % 2) * 3, 3, 22, i % 2 ? '#e2b85c' : '#c23a2c', 0.8); R(g, -84, -84, 22, 13, '#cf9f45', 1.6); ell(g, -73, -88, 7, 5, '#f7dd92', 1.3); for (const s of [-1, 1]) { line(g, [[94 + s * 4, -72], [94 + s * 7, -108]], '#3a2116', 2.6); } R(g, 88, -80, 14, 12, '#dfe9ea', 1.3);
    });
    reg('po_tuongphat', 190, 60, 204, 262, g => {
        const m = ['#8a5c18', '#dcab42', '#fff0b0']; for (let i = 0; i < 2; i++) ell(g, 0, -178, 78 - i * 14, 82 - i * 14, i ? '#a33a24' : F(g, -70, -250, 70, -110, m[2], m[1], m[0]), 2.4); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ell(g, Math.cos(a) * 71, -178 + Math.sin(a) * 75, 3.4, 3.4, m[2], 0.9); }
        P(g, [[-92, 0], [-84, -20], [84, -20], [92, 0]], F(g, 0, -20, 0, 0, '#ecdfbc', '#9a8a68'), 2.4); lotus(g, 0, -18, 184, 48, m, 8);
        g.beginPath(); g.moveTo(-74, -64); g.quadraticCurveTo(-80, -88, -40, -92); g.quadraticCurveTo(-48, -128, -34, -146); g.quadraticCurveTo(0, -166, 34, -146); g.quadraticCurveTo(48, -128, 40, -92); g.quadraticCurveTo(80, -88, 74, -64); g.quadraticCurveTo(0, -46, -74, -64); g.closePath(); g.fillStyle = F(g, -60, -150, 60, -56, m[2], m[1], m[0]); g.fill(); phuInk(g, 2.4);
        g.strokeStyle = 'rgba(110,64,16,.8)'; g.lineWidth = 2; for (const k of [0, 9, 18]) { g.beginPath(); g.moveTo(-30, -142 + k); g.quadraticCurveTo(6, -110 + k, 34, -92 + k * 0.6); g.stroke(); } g.beginPath(); g.moveTo(-60, -74); g.quadraticCurveTo(0, -58, 60, -74); g.stroke(); ell(g, 0, -86, 20, 8, m[1], 1.8); ell(g, 0, -90, 9, 5, m[2], 1.4);
        ell(g, 0, -184, 25, 29, F(g, -20, -212, 20, -160, m[2], m[1]), 2.2); g.beginPath(); g.arc(0, -192, 26, Math.PI, 0); g.quadraticCurveTo(14, -200, 0, -199); g.quadraticCurveTo(-14, -200, -26, -192); g.fillStyle = '#3a4a78'; g.fill(); phuInk(g, 1.8); ell(g, 0, -219, 10, 8, '#3a4a78', 1.7); for (const s of [-1, 1]) { ell(g, s * 26, -178, 4, 12, m[1], 1.5); g.strokeStyle = '#5a3410'; g.lineWidth = 1.8; g.beginPath(); g.arc(s * 9, -186, 6, 0.3, 2.84); g.stroke(); } ell(g, 0, -194, 2.4, 2.4, '#c23a2c', 0); g.strokeStyle = '#8a3a1c'; g.beginPath(); g.arc(0, -174, 7, 0.4, 2.74); g.stroke();
    }, { lit: '255,214,130' });
    reg('po_gianphoi', 142, 34, 154, 130, (g, r) => { for (const s of [-1, 1]) { rod(g, [[s * 66, 0], [s * 58, -124]], pale[1], 6); } [-98, -64, -30].forEach((y, k) => { ell(g, 0, y, 62, 14, F(g, 0, y - 14, 0, y + 14, '#e6cf98', '#b8934e'), 2); ell(g, 0, y - 2, 53, 9, '#caa866', 1); for (let i = 0; i < 22; i++) { const a = r() * TAU, q = Math.sqrt(r()); ell(g, Math.cos(a) * 46 * q, y - 3 + Math.sin(a) * 6 * q, 4, 2.2, [['#7f9f3a', '#5c7f3a'], ['#c4502e', '#e08a4a'], ['#e8d49a', '#a88a54']][k][i % 2], 0.6); } }); });
    reg('po_vachngay', 150, 10, 158, 92, (g, r) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = -70 + i * 24, y = -84 + j * 21; if (j === 3 && i > 3) break; for (let k = 0; k < 4; k++) line(g, [[x + k * 4, y + r() * 2], [x + k * 4 + r() * 2 - 1, y + 14 + r() * 2]], 'rgba(232,220,190,.88)', 1.9); line(g, [[x - 3, y + 12], [x + 16, y + 3]], 'rgba(232,220,190,.88)', 1.9); } }, { wall: 42 });
    reg('po_chieurach', 134, 60, 146, 70, (g, r) => { P(g, [[-68, -4], [-40, -1], [-34, -5], [30, -2], [66, -6], [61, -40], [64, -58], [20, -62], [14, -57], [-60, -61], [-58, -30]], F(g, -66, -60, 66, 0, '#a58c5c', '#75603c'), 1.9); for (let i = 0; i < 18; i++) line(g, [[-62, -6 - i * 3], [60, -7 - i * 3]], i % 2 ? 'rgba(60,40,18,.34)' : 'rgba(255,240,200,.2)', 1.2); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, y = -8 - r() * 48; line(g, [[s * 62, y], [s * (68 + r() * 6), y + (r() - 0.5) * 8]], '#a58c5c', 1.6); } P(g, [[14, -12], [58, -10], [54, -44], [18, -46]], 'rgba(82,72,66,.95)', 1.5); P(g, [[24, -20], [36, -19], [35, -30], [25, -31]], '#6d5a48', 1); }, { flat: true });
    reg('po_chau', 44, 22, 56, 40, g => { P(g, [[-24, -26], [24, -26], [16, 0], [-16, 0]], F(g, -24, 0, 24, 0, '#a07a5a', '#5e402c'), 2); ell(g, 0, -26, 25, 7, '#8a6448', 1.8); ell(g, 0, -26, 19, 4.6, '#3c6478', 1.2); line(g, [[8, -22], [4, -12], [9, -4]], INK, 1.5); });
    reg('po_bepnho', 60, 28, 78, 78, g => { for (const [x, a] of [[-18, 0.3], [18, -0.3], [0, 0]]) { g.save(); g.translate(x, -4); g.rotate(a); R(g, -15, -4, 30, 8, '#6d4a2a', 1.6); g.restore(); } phuFlame(g, -6, -16, 10); phuFlame(g, 7, -17, 11); for (const s of [-1, 1]) rod(g, [[s * 32, 0], [s * 26, -58]], '#57432f', 4); rod(g, [[-30, -56], [30, -56]], '#57432f', 4); P(g, [[-16, -48], [16, -48], [12, -30], [-12, -30]], F(g, -16, 0, 16, 0, '#5a5a62', '#26262c'), 1.9); ell(g, 0, -48, 16, 4.4, '#8a7a58', 1.4); }, { lit: '255,150,70', smoke: true });

    /* ---- mặt tiền dựng thêm khi nơi đó thiếu nhà ---- */
    const { roof, post, lattice, steps, glow } = SCENERY_PEN, SP = sceneryPoly, SL = SCENERY_PEN.line;
    Object.assign(SCENERY_PAINT, {
        /* Căn nhà một gian mái cong, cửa mở sáng đèn */
        po_nha: { ratio: 0.86, draw(g) {
            SP(g, [[-46, 0], [-44, -9], [44, -9], [46, 0]], '#aca18a', 1.4); g.fillStyle = '#d6cbb0'; g.fillRect(-45, -11, 90, 3); g.strokeStyle = INK; g.lineWidth = 0.8; g.strokeRect(-45, -11, 90, 3); g.fillStyle = '#5a3322'; g.fillRect(-38, -45, 76, 34);
            for (const s of [-1, 1]) for (const x of [16, 27.4]) lattice(g, s * x - (s < 0 ? 10 : 0), -38, 10, 24, true); g.fillStyle = '#1e120e'; g.fillRect(-12.4, -40, 24.8, 29); glow(g, 0, -24, 22, '255,196,110', 0.85); for (const s of [-1, 1]) { SP(g, [[s * 12.4, -40], [s * 17.6, -37], [s * 17.6, -10], [s * 12.4, -11]], '#8a3524', 0.9); g.fillStyle = '#e2bd62'; g.beginPath(); g.arc(s * 15, -24, 1.1, 0, TAU); g.fill(); }
            for (const x of [-38, -13.5, 13.5, 38]) post(g, x, -11, 3, 34, '#8e3a2c'); g.fillStyle = '#7e4a2c'; g.fillRect(-41, -47, 82, 5); g.strokeStyle = INK; g.strokeRect(-41, -47, 82, 5); for (let i = 0; i < 20; i++) { g.fillStyle = ['#c69a48', '#4f7a6a'][i % 2]; g.fillRect(-40 + i * 4, -45.8, 2.4, 2.6); } roof(g, 43, -45, 30, 24); for (const s of [-1, 1]) { g.fillStyle = '#c93a2a'; g.beginPath(); g.ellipse(s * 21, -35, 2.8, 3.6, 0, 0, TAU); g.fill(); g.lineWidth = 0.7; g.stroke(); glow(g, s * 21, -35, 9, '255,190,90', 0.6); } steps(g, 0, 1, 27, 4, 11);
        } },
        /* Cửa trại dựa vách: khung gỗ thô, liếp, xích */
        po_cualan: { ratio: 0.92, draw(g, r) {
            for (let i = 0; i < 11; i++) { const a = Math.PI + i / 10 * Math.PI, x = Math.cos(a) * 41, y = -34 + Math.sin(a) * 47; SP(g, [[x - 9, y + 8], [x - 7, y - 7], [x + 4, y - 10], [x + 10, y + 1], [x + 6, y + 10]], ['#5e564c', '#736a5c', '#4c453d'][i % 3], 1.4); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (38 + r() * 6), y = -2 - i * 10; SP(g, [[x - 10, y], [x - 8, y - 11], [x + 5, y - 12], [x + 10, y - 3], [x + 7, y + 1]], ['#5e564c', '#6b6255'][i % 2], 1.3); }
            SP(g, [[-29, 0], [-29, -62], [29, -62], [29, 0]], '#120d0c', 1.5); glow(g, 0, -22, 26, '255,160,80', 0.75); for (const s of [-1, 1]) post(g, s * 29, 0, 7, 68, '#5a452f'); g.save(); g.translate(0, -66); g.rotate(-0.03); g.fillStyle = '#6b5238'; g.fillRect(-38, -5, 76, 9); g.strokeStyle = INK; g.lineWidth = 1.4; g.strokeRect(-38, -5, 76, 9); g.restore();
            SP(g, [[-25, -2], [-25, -58], [-10, -55], [-10, 0]], '#8a744c', 1.2); for (let i = 0; i < 6; i++) SL(g, [[-25, -8 - i * 9], [-10, -6 - i * 9]], 'rgba(50,34,18,.7)', 1); SL(g, [[-22, -57], [-22, -2]], '#4a3826', 1.4); SL(g, [[14, -60], [15, -44], [13, -30]], INK, 2.6); SL(g, [[14, -60], [15, -44], [13, -30]], '#8d97a6', 1.3); g.fillStyle = '#8d97a6'; g.beginPath(); g.arc(13, -27, 3.4, 0, TAU); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = '#8d97a6'; g.lineWidth = 1.2; g.stroke();
        } },
        /* Cửa đá Thiên Đình khảm vào vách: trụ ngọc, hai cánh vàng */
        po_cuabinh: { ratio: 1.02, draw(g) {
            SP(g, [[-48, 0], [-46, -78], [-30, -94], [30, -94], [46, -78], [48, 0]], '#b9c4c6', 1.6); for (let j = 0; j < 7; j++) SL(g, [[-47, -10 - j * 12], [47, -10 - j * 12]], 'rgba(60,74,84,.3)', 0.8); SP(g, [[-26, 0], [-26, -50], [-18, -64], [0, -70], [18, -64], [26, -50], [26, 0]], '#101420', 1.6); glow(g, 0, -24, 28, '255,232,170', 0.8);
            for (const s of [-1, 1]) { SP(g, [[s * 26, 0], [s * 26, -50], [s * 14, -46], [s * 14, 3]], '#d2a040', 1.2); for (let k = 0; k < 3; k++) for (let i = 0; i < 2; i++) { g.fillStyle = '#fff0b4'; g.beginPath(); g.arc(s * (17 + i * 5), -10 - k * 13, 1.3, 0, TAU); g.fill(); } post(g, s * 35, 0, 9, 72, '#e6ecea'); for (const y of [-6, -36, -66]) { g.fillStyle = '#d2a040'; g.fillRect(s * 35 - 5.6, y - 3, 11.2, 4); g.strokeStyle = INK; g.lineWidth = 0.8; g.strokeRect(s * 35 - 5.6, y - 3, 11.2, 4); } }
            SP(g, [[-52, -76], [52, -76], [44, -90], [-44, -90]], '#3f6ab0', 1.5); roof(g, 44, -88, 11, 30, '#4f7ab4', '#27477c'); steps(g, 0, 1.4, 58, 3, 7);
        } }
    });
})();

/* ---------- từng kiểu gian: khổ phòng và đồ đạc ----------
   items(S, s): [món, x, y, xoay]; @ ở cuối tên thay bằng phái. y là giữa chỗ chiếm trên nền; món treo vách để y = 0 */
Object.assign(PHU_ROOM, {
    dien: { w: 1180, h: 780, r: 14, wall: 196 }, kinh: { w: 1080, h: 690, r: 14, wall: 184 }, trai: { w: 1060, h: 680, r: 14, wall: 170 }, dan: { w: 940, h: 620, r: 14, wall: 176 }, ngu: { w: 1040, h: 620, r: 14, wall: 170 },
    quan: { w: 1000, h: 650, r: 14, wall: 176 }, tiem: { w: 860, h: 570, r: 14, wall: 176 }, bao: { w: 1900, h: 1480, r: 14, wall: 340 }, de: { w: 1560, h: 1240, r: 14, wall: 330 }, lan: { w: 840, h: 560, r: 14, wall: 132 }
});
const poMirror = l => l.flatMap(([k, x, y, r = 0]) => [[k, -x, y, r], [k, x, y, r ? r : 0]]);
const poHall = (S, s) => [['po_bac_@', 0, 146], ['po_thamdai_@', 0, 504], ['po_bien_dai_dien', 0, 0], ...poMirror([['po_phuong_@', 150, 0], ['po_cuaso_@', 292, 0], ['po_phuong_@', 402, 0], ['po_cuaso_@', 500, 0], ['po_den_@', 236, 176], ['po_cot_@', 330, 286], ['po_cot_@', 330, 640], ['po_den_@', 548, 84]]),
    ...[330, 424, 518].flatMap(y => [[`po_ghe_@`, -232, y, 0], [`po_ghe_@`, 232, y, 2]])];
const PO_GIAN = {
    dai_dien: { room: 'dien', items: (S, s) => [...poHall(S, s), ...(s === 'phat' ? [['po_tuongphat', 0, 104], ['bodoan', 0, 214]] : [['po_ngai_@', 0, 128]]), ['po_luhuong', 0, 330], ['anthu', -440, 226], ...(s === 'ma' ? [['po_giakhi', 446, 78]] : s === 'yeu' ? [['truc', -540, 700], ['duong_xi', 540, 700], ['gia_son', 450, 130]] : [['tienhac', -196, 130], ['tienhac', 196, 130, 2], ['binhphong', 446, 80]]), ...(s === 'ma' ? [] : [['bonsai', 530, 560], ['bonsai', -530, 560], ['binhhoa', 446, 240]])] },
    /* Điện chầu: rộng gấp bốn đại điện thường, bốn hàng cột rồng, thảm dài, chỗ đứng của bá quan, bệ ngai ba bậc */
    dien_chau: { room: 'bao', items: () => [['po_bacchau_@', 0, 230], ['po_thamchau_@', 0, 930], ['po_bienlon_@', 0, 0], ['po_ngairong_@', 0, 142], ['tienhac', -300, 200], ['tienhac', 300, 200, 2],
        ...poMirror([['po_phuonglon_@', 270, 0], ['po_cuasolon_@', 440, 0], ['po_phuonglon_@', 612, 0], ['po_cuasolon_@', 782, 0], ['po_den_@', 190, 250], ['po_den_@', 440, 250], ...[520, 830, 1140].flatMap(y => [['po_cotrong_@', 390, y], ['po_cotrong_@', 700, y]]), ['po_luhuong', 250, 470], ['po_den_@', 545, 670], ['po_den_@', 545, 980], ['po_den_@', 545, 1290], ['bonsai', 880, 1400], ['bonsai', 880, 480],
            ...[600, 690, 780, 870, 960, 1050].flatMap(y => [['po_vitri_@', 196, y], ['po_vitri_@', 290, y]])]), ['anthu', -800, 330], ['cocam', 800, 330]] },
    /* Điện của bốn vị Đế: cùng bệ ngai lớn, hai chái mỗi nơi một việc: vườn xuân, bếp và quầy thuốc, xưởng kiếm, thư phòng bên hồ băng */
    de_dien: { room: 'de', items: (S, s) => [['po_bacchau_@', 0, 230], ['po_thamchau_@', 0, 806], ['po_bienlon_@', 0, 0], ['po_ngairong_@', 0, 142],
        ...poMirror([['po_phuonglon_@', 270, 0], ['po_cuasolon_@', 440, 0], ['po_phuonglon_@', 620, 0], ['po_linh_@', 400, 218], ['po_den_@', 190, 250], ...[540, 830, 1120].map(y => ['po_cotrong_@', 390, y]), ['po_den_@', 330, 690], ['po_den_@', 330, 980]]), ...[600, 700, 880, 980].flatMap(y => [['po_ghe_@', -222, y, 0], ['po_ghe_@', 222, y, 2]]),
        ...{
            moc: [['anthu', -620, 330], ['binhhoa', -734, 330], ['dao_hoa', -600, 560], ['truc', -730, 640], ['banco', -590, 800], ['bonsai', -730, 900], ['dao_hoa', -640, 1080], ['ao_sen', 610, 520], ['truc', 730, 340], ['tu_dang', 640, 800], ['duong_xi', 730, 900], ['cocam', 600, 1000], ['dao_hoa', 700, 1130], ['duong_xi', -520, 1160], ['duong_xi', 520, 1160]],
            hoa: [['po_bep', -620, 340], ['po_bancat', -640, 480], ['po_gao', -736, 560], ['chum', -520, 470], ['po_ghedai', -610, 696], ['po_bandai', -610, 740], ['chum', -740, 860], ['chum', -690, 868], ['dan_lo', -620, 1070], ['po_tuthuoc', 640, 330], ['po_quaythuoc', 600, 500], ['po_gianphoi', 690, 660], ['dan_lo', 600, 820], ['po_baothuoc', 720, 900], ['dan_lo', 620, 1070]],
            kim: [['po_giakhi', -660, 330], ['giakiem', -520, 330], ['po_giakhi', -690, 530], ['po_saban', -610, 730], ['giakiem', -690, 900], ['co_kiem', -600, 1070], ['po_loren', 640, 350], ['po_de', 540, 500], ['po_mang', 690, 520], ['po_giakhi', 680, 680], ['giakiem', 660, 830], ['po_than', 560, 740], ['co_kiem', 600, 1070]],
            thuy: [['guong', -530, 330], ['binhphong', -670, 330], ['ao_sen', -610, 560], ['tinh_thach', -700, 740], ['cocam', -600, 880], ['toa_bang', -640, 1090], ['po_ke', 640, 330], ['anthu', 600, 500], ['bodoan', 600, 456], ['po_ke', 660, 660], ['banco', 590, 820], ['tinh_thach', 710, 900], ['toa_bang', 640, 1090]]
        }[s] || []] },
    phan_quan: { room: 'dien', items: (S, s) => [['po_bac_@', 0, 146], ['po_thamdai_@', 0, 504], ['po_bien_phan_quan', 0, 0], ['po_anphan', 0, 180], ...poMirror([['po_phuong_@', 150, 0], ['po_cuaso_@', 292, 0], ['po_phuong_@', 402, 0], ['po_den_@', 236, 176], ['po_cot_@', 330, 286], ['po_cot_@', 330, 640], ['po_ke', 460, 40], ['po_den_@', 552, 330]]), ['anthu', -452, 240], ['po_giakhi', 470, 250]] },
    kinh_cac: { room: 'kinh', items: () => [['po_bien_kinh_cac', 0, 0], ...poMirror([['po_ke', 416, 32], ['po_ke', 212, 32], ['po_ke', 392, 226], ['po_ke', 392, 404], ['po_cot_@', 262, 270], ['po_cot_@', 262, 590], ['po_den_@', 506, 560], ['po_phuong_@', 104, 0]]), ['thamtron', 0, 250], ['anthu', 0, 156], ['po_den_@', -96, 156], ['po_thang', 300, 66], ['anthu', -130, 372], ['anthu', 130, 372], ['anthu', -130, 520], ['anthu', 130, 520], ['bodoan', -130, 334], ['bodoan', 130, 334], ['bodoan', -130, 482], ['bodoan', 130, 482], ['ruong', -410, 590], ['binhhoa', 410, 590]] },
    trai_duong: { room: 'trai', items: () => [['po_bien_trai_duong', 60, 0], ['po_cuaso_@', -60, 0], ['po_cuaso_@', 220, 0], ['po_cuaso_@', 380, 0], ['po_bep', -374, 66], ['po_bancat', -150, 104], ['po_gao', 440, 50], ['chum', 350, 44], ['chum', 306, 48], ['po_gianphoi', 210, 44], ['po_mang', -470, 210], ...poMirror([['po_bandai', 232, 338], ['po_bandai', 232, 506], ['po_ghedai', 232, 304], ['po_ghedai', 232, 472], ['po_cot_@', 440, 270], ['po_cot_@', 440, 560], ['po_den_@', 66, 262]])] },
    dan_phong: { room: 'dan', items: () => [['po_bien_dan_phong', 0, 0], ...poMirror([['po_tuthuoc', 330, 34], ['po_phuong_@', 128, 0], ['po_cuaso_@', 206, 0], ['po_cot_@', 246, 190], ['po_cot_@', 246, 500]]), ['thamtron', 0, 330], ['po_lo', 0, 262], ['dan_lo', -330, 470], ['dan_lo', 330, 470], ['po_bancat', -360, 210], ['po_gianphoi', 360, 206], ['luhuong', -90, 60], ['luhuong', 90, 60], ['chum', 420, 330], ['chum', 424, 380], ['po_baothuoc', -400, 350], ['po_den_@', -140, 500], ['po_den_@', 140, 500]] },
    de_tu: { room: 'ngu', items: () => [['po_bien_de_tu', 0, 0], ['po_sap', -322, 98], ['po_sap', 322, 98], ['po_sap', -322, 330], ['po_sap', 322, 330], ...poMirror([['po_cuaso_@', 180, 0], ['po_cuaso_@', 440, 0], ['po_cot_@', 136, 214], ['po_cot_@', 136, 520]]), ['giakiem', 0, 42], ['po_banvuong', 0, 252], ['ruong', -440, 470], ['ruong', -340, 470], ['ruong', 440, 470], ['po_den_@', 466, 560], ['po_den_@', -466, 560], ['chum', 330, 474], ['po_chau', 284, 480], ['tham', 0, 420]] },
    khach_diem: { room: 'quan', items: () => [['po_bien_khach_diem', -170, 0], ['po_quay', -330, 122], ['po_keruou', -330, 26], ['po_cauthang', 408, 70], ['po_cuaso_@', 10, 0], ['po_cuaso_@', 160, 0], ['tranh', 270, 0], ['po_banvuong', -60, 240], ['po_banvuong', 170, 240], ['po_banvuong', -300, 410], ['po_banvuong', -60, 440], ['po_banvuong', 190, 440], ['po_banvuong', 390, 350], ...poMirror([['po_cot_@', 432, 246], ['po_cot_@', 432, 520], ['dentreo', 90, 0]]), ['truc', 420, 590], ['bonsai', -430, 590], ['po_den_@', -176, 130], ['po_den_@', 300, 130]] },
    tuu_lau: { room: 'quan', items: () => [['po_bien_tuu_lau', 0, 0], ['po_keruou', -372, 26], ['po_keruou', 372, 26], ['po_quay', -350, 124], ['tham', 200, 180], ['cocam', 200, 128], ['binhphong', 176, 42], ['po_cuaso_@', -176, 0], ['chum', 330, 100], ['chum', 380, 104], ['chum', 430, 100], ['po_banvuong', -110, 250], ['po_banvuong', -320, 330], ['po_banvuong', -170, 460], ['po_banvuong', 150, 400], ['po_banvuong', 360, 320], ['po_banvuong', 350, 500], ...poMirror([['po_cot_@', 446, 232], ['po_cot_@', 446, 520], ['po_den_@', 60, 120]]), ['truc', -430, 590]] },
    duoc_pho: { room: 'tiem', items: () => [['po_bien_duoc_pho', 0, 0], ['po_tuthuoc', -230, 32], ['po_tuthuoc', 230, 32], ['chieu', -90, 424], ['po_quaythuoc', 0, 176], ['po_gianphoi', -346, 214], ['po_gianphoi', 350, 214], ['anthu', 230, 372], ['bodoan', 230, 330], ['po_bancat', -240, 380], ['po_baothuoc', -340, 500], ['luhuong', 104, 60], ['chum', 380, 320], ['po_cuaso_@', 360, 0], ['po_cuaso_@', -360, 0], ...poMirror([['po_den_@', 154, 178], ['po_cot_@', 392, 440]]), ['bonsai', 350, 510], ['duong_xi', -386, 80]] },
    tiem_ren: { room: 'tiem', items: () => [['po_bien_tiem_ren', 120, 0], ['po_loren', -226, 70], ['po_giakhi', 128, 40], ['giakiem', 320, 44], ['po_de', -120, 218], ['po_de', 130, 290], ['po_mang', -330, 232], ['po_cuaso_@', 0, 0], ['po_quayren', 260, 440], ['ruong', -340, 420], ['po_than', -350, 500], ['chum', 392, 240], ['chieu', -170, 470], ...poMirror([['po_cot_@', 392, 140], ['po_cot_@', 392, 380]])] },
    binh_phong: { room: 'quan', items: () => [['po_bien_binh_phong', 0, 0], ['po_giakhi', -96, 40], ['po_giakhi', 96, 40], ['po_giuongtang', -390, 128], ['po_giuongtang', 390, 128], ['po_giuongtang', -390, 306], ['po_giuongtang', 390, 306], ['po_giuongtang', -390, 484], ['po_giuongtang', 390, 484], ['po_saban', 0, 296], ...poMirror([['po_phuong_@', 236, 0], ['po_cot_@', 236, 200], ['po_cot_@', 236, 470], ['po_den_@', 156, 226], ['ruong', 220, 560]]), ['po_banvuong', -120, 470], ['po_banvuong', 130, 470]] },
    lan_no: { room: 'lan', items: () => [['po_vachngay', -220, 0], ['po_vachngay', 40, 0], ['po_vachngay', 262, 0], ['po_chieurach', -310, 106], ['po_chieurach', -150, 100], ['po_chieurach', 130, 104], ['po_chieurach', 296, 98], ['po_chieurach', -320, 236], ['po_chieurach', 312, 232], ['po_chieurach', -310, 366], ['po_chieurach', 308, 362], ['po_bepnho', 0, 250], ['po_chau', 96, 268], ['chum', -20, 60], ['po_cot_@', -196, 300], ['po_cot_@', 196, 300], ['po_chau', -240, 480], ['po_chau', 350, 470], ['chum', -366, 500]] }
};

/* Nền điện chầu: đá sẫm mài bóng cho thảm đỏ, ngai vàng và cột rồng nổi lên */
const PO_NEN_CHAU = { lang_tieu: { slab: ['#4f7280', '#5a7e8c', '#466775'], line: '#22363f' }, than_dinh: { slab: ['#3f3a66', '#494474', '#363159'], line: '#17142b' },
    nam_thien_mon: { slab: ['#4e2a22', '#5a3228', '#44241d'], line: '#1e0d0a' }, dong_thien_mon: { plank: ['#8a6a42', '#a27e50', '#b8925e'] }, tay_thien_mon: { slab: ['#c4c8d0', '#d2d6dc', '#b8bdc6'], line: '#868c98' }, bac_thien_mon: { slab: ['#1c3050', '#22395e', '#172944'], line: '#0a1424' } };

const PhongOc = {
    cache: null,

    /* ---------- cửa ngoài sân ---------- */
    /* Mỗi gian một cửa, gắn vào nhà hợp với nó nhất; nhà đã có người nhận thì tới căn gần sân kế tiếp */
    WANT: { dai_dien: ['hall'], dien_chau: ['hall'], de_dien: ['hall'], phan_quan: ['hall'], kinh_cac: ['pagoda', 'hall', 'pavilion'], trai_duong: ['house', 'hall'], dan_phong: ['house', 'pagoda'], de_tu: ['house'], binh_phong: ['house'], lan_no: [] },
    doors() {
        const S = sceneState, L = S.decor?.layout, loc = currentLocation();
        if (S.room || OpenWorld.pocket || !L?.solids || S.locId !== loc.id) return [];
        if (this.cache?.key === S.decor && this.cache.grid === S.decorGrid) return this.cache.list;
        const P = scenePlaza(loc), taken = new Set(), list = [];
        poList(loc).forEach(([kind, name]) => {
            const own = L.solids.find(d => d.phong === kind), near = k => L.solids.filter(d => d.kind === k && !d.phong && !taken.has(d)).sort((a, b) => Math.hypot(a.x - P.cx, a.y - P.cy) - Math.hypot(b.x - P.cx, b.y - P.cy));
            const d = own || (this.WANT[kind] || ['house']).flatMap(near).find(q => this.step(q));
            if (!d) return;
            taken.add(d);
            const at = this.step(d), h = d.w * sceneryRatio(d.kind);
            if (at) list.push({ kind, name, x: at.x, y: at.y, out: at.out, d, w: d.w, h, base: d.y + d.foot + d.r * 0.4 });
        });
        this.cache = { key: S.decor, grid: S.decorGrid, list };
        return list;
    },
    /* Chỗ đứng trước cửa: ngay dưới chân nhà, đi được */
    step(d) {
        const y0 = d.y + d.foot + d.r * 0.4 + 14;
        /* Nhà sát kè đá thì trước cửa chỉ có một lối hẹp: vẫn nhận, miễn đứng được */
        for (const wide of [30, 0]) for (let k = wide ? 0 : -2; k < 7; k++) for (const dx of [0, -16, 16, -32, 32]) { const x = d.x + dx, y = y0 + k * 11; if (!sceneDecorHit(x, y, 13) && !(wide && sceneDecorHit(x, y + wide, 13)) && this.open(x, y)) return { x: Math.round(x), y: Math.round(y), out: Math.round(sceneDecorHit(x, y + 18, 13) ? y : y + 18) }; }
        return null;
    },
    /* Đi bộ tới được từ sân không: hỏi lưới ô trống của thế giới mở */
    open(x, y) {
        const c = owOn() && OpenWorld.openCells ? OpenWorld.openCells() : null; if (!c || c.n < 50) return true;
        for (const [i, j] of [[0, 0], [0, 20], [24, 0], [-24, 0], [0, -14]]) if (c.at(x + i, y + j)) return true;
        /* Lưới thưa bỏ sót lối hẹp giữa nhà và kè đá: hỏi lại bằng đường đi thật */
        const e = scenePlaza().entry, q = OpenWorld.innerPath(e.x, e.y, x, y, 14), z = q.pts?.[q.pts.length - 1]; return !!q.ok && !!z && Math.hypot(z[0] - x, z[1] - y) < 40;
    },

    /* Nơi thiếu nhà thì dựng thêm. Chạy trong sceneDecor nên không được nhờ tới sceneState.decor */
    build(loc, out, spots) {
        const L = out.layout, want = poList(loc); if (!L?.solids || !want.length) return;
        const P = scenePlaza(loc), boss = sceneBossSpot(loc), used = new Set(), lack = [];
        const cave = loc.type === 'dungeon', idx = sceneDecorIndex(out), hit = (x, y, p) => { if (typeof terrainSolid === 'function' && terrainSolid(x, y, p)) return true; const l = idx.get(Math.floor(x / SCENE_DECOR_CELL) * 4096 + Math.floor(y / SCENE_DECOR_CELL)); return !!l && l.some(d => Math.hypot(d.x - x, d.y - y) < d.r + p); };
        /* Loang từ lối vào: biết chỗ nào đi bộ tới được */
        const G = cave ? 30 : 44, C = Math.ceil(SCENE_W / G), V = Math.ceil(SCENE_H / G), seen = new Uint8Array(C * V), q = [], push = (i, j) => { const k = j * C + i; if (i < 0 || j < 0 || i >= C || j >= V || seen[k]) return; seen[k] = hit((i + 0.5) * G, (j + 0.5) * G, 14) ? 2 : 1; if (seen[k] === 1) q.push(k); };
        for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) push(Math.floor(P.entry.x / G) + i, Math.floor(P.entry.y / G) + j);
        for (let n = 0; n < q.length; n++) { const i = q[n] % C, j = Math.floor(q[n] / C); push(i + 1, j); push(i - 1, j); push(i, j + 1); push(i, j - 1); }
        const walk = (x, y) => seen[Math.floor(y / G) * C + Math.floor(x / G)] === 1;
        /* Nhà bị kè đá áp sát trước mặt thì coi như không có cửa */
        const fit = d => { const y = d.y + d.foot + d.r * 0.4 + 14; if (d.kind === 'hall' || d.kind === 'pagoda') return [0, -16, 16, -32, 32].some(x => !hit(d.x + x, y, 13)); for (let k = 0; k < 6; k++) for (const x of [d.x, d.x - 16, d.x + 16]) if (!hit(x, y + k * 11, 13) && !hit(x, y + k * 11 + 30, 13) && (walk(x, y + k * 11) || walk(x, y + k * 11 + 30))) return true; return false; };
        want.forEach(([kind]) => { if (L.solids.some(o => o.phong === kind)) return; const d = (this.WANT[kind] || ['house']).flatMap(k => L.solids.filter(o => o.kind === k && !used.has(o))).find(fit); if (d) used.add(d); else lack.push(kind); });
        const hole = (x, y, r) => typeof terrainSolid === 'function' && terrainSolid(x, y, r);
        /* Cửa động phủ của người chơi đã mở ở đây thì không dựng nhà đè lên */
        const nha = typeof phuDoors === 'function' && dongPhuAt(loc.id) ? phuDoors()[loc.id] : null;
        const far = (x, y, r) => !(nha && Math.hypot(nha.x - x, nha.y - y) < 330) && spots.every(s => Math.hypot(s.x - x, s.y - y) > r + 60) && Math.hypot(boss.x - x, boss.y - y) > 420 && Math.hypot(P.entry.x - x, P.entry.y - y) > 210;
        for (const kind of lack) {
            const w = cave ? 176 : 238, free = [];
            for (let i = 0; i < 2600 && free.length < 1; i++) {
                const a = i * 2.39996, D = (cave ? 120 : 420) + 26 * Math.sqrt(i) * (cave ? 1.6 : 1), x = P.cx + Math.cos(a) * D, y = P.cy + Math.sin(a) * D * 0.72; if (x < 260 || y < 300 || x > SCENE_W - 260 || y > SCENE_H - 240 || !far(x, y, 130) || !walk(x, y + (cave ? 60 : 96))) continue;
                /* Hầm: chân cửa trên nền, lưng cửa tựa vách bắc. Ngoài trời: cả nền nhà và lối trước cửa đều trống */
                if (cave) { if ([-70, 0, 70].some(d => hole(x + d, y + 26, 12) || hole(x + d, y + 90, 12)) || [-46, 0, 46].some(d => !hole(x + d, y - 46, 0))) continue; if (out.some(d => d.r && Math.hypot(d.x - x, d.y - y) < d.r + 110)) continue; }
                else if ([-120, -60, 0, 60, 120].some(d => [-70, 0, 60, 130].some(e => hole(x + d, y + e, 24))) || (typeof terrainKeepClear === 'function' && terrainKeepClear(x, y, 110)) || out.some(d => d.r && Math.hypot(d.x - x, (d.y - y) * 1.15) < d.r + 150) || L.roads.some(r => r.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < r.w / 2 + 96)) || L.flats.some(f => (f.t === 'river' || f.t === 'ridge' ? f.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < f.w / 2 + 150) : f.t !== 'bush' && f.t !== 'clear' && f.t !== 'rock' && Math.abs(f.x - x) < (f.rx || f.w || 90) + 150 && Math.abs((f.y1 ? Math.max(f.y0, Math.min(f.y1, y)) : f.y) - y) < (f.ry || 60) + 130))) continue;
                free.push([x, y]);
            }
            if (!free.length) continue;
            const [x, y] = free[0], S = poStyle(loc), d = { x, y, r: cave ? 0 : 60, k: 0, kind: !cave ? 'po_nha' : S === 'thien' ? 'po_cuabinh' : 'po_cualan', w, v: 0, foot: cave ? 6 : 30, f: cave ? '' : { ma: 'saturate(1.25) brightness(.58) hue-rotate(-24deg)', am: 'saturate(.5) brightness(.66) hue-rotate(120deg)', yeu: 'hue-rotate(28deg) saturate(.8) brightness(.86)', thien: 'hue-rotate(170deg) saturate(.6) brightness(1.18)' }[S] || '', layout: true, phong: kind };
            out.push(d); L.solids.push(d);
            const block = (bx, by, r) => { const b = { x: bx, y: by, r, k: 0, kind: 'block', layout: true }; out.push(b); L.solids.push(b); };
            if (cave) { block(x - 56, y - 14, 26); block(x + 56, y - 14, 26); } else for (const s of [-1, 1]) block(x + s * 68, y + 4, 46);
            /* Cây rải sẵn đứng chắn trước cửa thì dọn đi */
            for (let i = out.length - 1; i >= 0; i--) { const o = out[i]; if (!o.layout && o.y > y && o.y < y + 260 && Math.abs(o.x - x) < 130) out.splice(i, 1); }
        }
    },

    /* ---------- vào, ra ---------- */
    make(kind, name, loc, door) {
        const G = PO_GIAN[kind], s = poStyle(loc), S = PO_STYLE[s];
        const items = G.items(S, s).map(([k, x, y, r = 0]) => ({ k: k.endsWith('@') ? k.slice(0, -1) + s : k, x, y, r }));
        const room = PhuTrong.frame({ own: false, id: `phong:${loc.id}:${kind}`, name, loc: loc.id, grade: G.room, near: 0, realm: 0, nen: 'go', vach: 'go', items, pvp: false, pvpAt: 0, mates: new Map(), door: { x: door.x, y: door.y }, hall: { kieu: kind, ten: name, sty: s } });
        room.path = (x0, y0, x1, y1) => this.path(room, x0, y0, x1, y1);
        return room;
    },
    /* hen: vào điện là để gặp người này, vào xong thì đi thẳng tới */
    enter(door, hen = null) {
        if (sceneState.room || OpenWorld.pocket || !PO_GIAN[door.kind] || !PhuTrong.canMove()) return;
        if (state.autoTrain) standUp();
        /* Lưu lại chỗ trước cửa: tắt game trong gian thì mở lại đứng ở đây */
        sceneState.x = door.x; sceneState.y = door.out; if (typeof OpenWorld.save === 'function') OpenWorld.save();
        const loc = currentLocation(), room = this.make(door.kind, door.name, loc, { x: door.x, y: door.out });
        sceneState.room = room;
        PhuTrong.place(0, room.R.h - 46);
        PhuTrong.swap(door.name);
        if (hen) setTimeout(() => { if (sceneState.room === room) ActionField.goTalk(hen); }, 420);
    },
    /* Chủ điện có đang ở trong điện không. Đang có bước khiêu chiến người đó thì đã ra sân, ngai trống */
    chu(loc, key = null) {
        const c = poChu(loc?.id, key); if (!c || npcGone(c[0], loc.id)) return null;
        if (!npcNeededHere(c[0], loc.id) && (state.questActive || []).some(rt => { const st = questStep(rt); return st?.boss && BOSSES[st.boss]?.npc === c[0]; })) return null;
        return c;
    },
    /* Ngoài sân: người này đang ở sau cửa nào. Dựng cảnh xong mà không có cửa thì trả null, người đó đứng ngoài như cũ */
    cuaCua(key, loc = currentLocation()) {
        const c = this.chu(loc, key); if (!c || sceneState.room) return null;
        return this.doors().find(d => d.kind === c[1]) || null;
    },
    trongDien(key, loc) { if (!this.chu(loc, key)) return false; return sceneState.locId !== loc.id || !sceneState.decorGrid || !sceneState.decor?.layout || !!this.cuaCua(key, loc); },
    leave() {
        const room = sceneState.room; if (!room?.hall) return;
        if (state.autoTrain) standUp();
        sceneState.room = null; sceneState.locId = null;
        enterScene();
        sceneState.x = room.door.x; sceneState.y = room.door.y;
        PhuTrong.swap(currentLocation().name);
        if (typeof OpenWorld.save === 'function') OpenWorld.save();
    },

    /* ---------- tìm đường quanh đồ đạc: lưới 20 trên nền phòng ---------- */
    path(room, x0, y0, x1, y1) {
        const C = 20, R = room.R, W = Math.ceil(R.w / C), H = Math.ceil((R.h + 84) / C);
        const G = room.nav ||= Uint8Array.from({ length: W * H }, (_, i) => (PhuTrong.solidAt(room, (i % W + 0.5) * C - R.w / 2, (Math.floor(i / W) + 0.5) * C, 9) ? 0 : 1));
        const cell = (x, y) => [Math.max(0, Math.min(W - 1, Math.floor((x - room.cx + R.w / 2) / C))), Math.max(0, Math.min(H - 1, Math.floor((y - room.fy) / C)))];
        const near = ([a, b]) => { if (G[b * W + a]) return b * W + a; for (let d = 1; d < 9; d++) { let best = -1, bd = 1e9; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) { const x = a + i, y = b + j, k = y * W + x, q = i * i + j * j * 1.4; if (x >= 0 && y >= 0 && x < W && y < H && G[k] && q < bd) { bd = q; best = k; } } if (best >= 0) return best; } return -1; };
        const s = near(cell(x0, y0)), t = near(cell(x1, y1)), pos = k => [room.cx - R.w / 2 + (k % W + 0.5) * C, room.fy + (Math.floor(k / W) + 0.5) * C];
        if (s < 0 || t < 0 || s === t) return [[x1, y1]];
        const from = new Int32Array(W * H).fill(-1), cost = new Float32Array(W * H).fill(1e9), open = [[0, s]], tx = t % W, ty = Math.floor(t / W); cost[s] = 0; from[s] = s;
        while (open.length) {
            let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i; const [, k] = open.splice(m, 1)[0]; if (k === t) break;
            const kx = k % W, ky = Math.floor(k / W); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = kx + i, y = ky + j, q = y * W + x; if (!i && !j || x < 0 || y < 0 || x >= W || y >= H || !G[q] || (i && j && !(G[ky * W + x] && G[y * W + kx]))) continue; const c = cost[k] + (i && j ? 1.42 : 1); if (c < cost[q]) { cost[q] = c; from[q] = k; open.push([c + Math.hypot(x - tx, y - ty), q]); } }
        }
        if (from[t] < 0) return [[x1, y1]];
        const all = []; for (let k = t; k !== s; k = from[k]) all.unshift(k);
        /* Bỏ bớt điểm giữa khi đi thẳng được */
        const see = (a, b) => { const [ax, ay] = pos(a), [bx, by] = pos(b), n = Math.ceil(Math.hypot(bx - ax, by - ay) / 9); for (let i = 1; i < n; i++) { const [cx, cy] = cell(ax + (bx - ax) * i / n, ay + (by - ay) * i / n); if (!G[cy * W + cx]) return false; } return true; };
        const pts = []; let at = s, i = 0; while (i < all.length) { let j = all.length - 1; while (j > i && !see(at, all[j])) j--; at = all[j]; pts.push(pos(at)); i = j + 1; }
        pts.push([x1, y1]); return pts;
    },

    /* ---------- vẽ gian ---------- */
    paint(G, g, X, Y, S0) {
        const room = sceneState.room, S = PO_STYLE[room.hall.sty], R = room.R, N = ['dien_chau', 'de_dien'].includes(room.hall.kieu) ? PO_NEN_CHAU[room.loc] || PO_NEN_CHAU.lang_tieu : S.nen, hw = R.w / 2, H = R.wall, W = 26, C = S.cot;
        const tile = (name, world, ramp, back) => (MapArt.get(name) ? MapArt.graded(g, name, world, ramp) : null) || back, x0 = X - room.cx, y0 = Y - room.fy;
        g.lineJoin = g.lineCap = 'round'; g.fillStyle = S.ngoai; g.fillRect(X, Y, S0, S0);
        g.save(); g.translate(room.cx, room.fy);
        /* Bóng nhà loang ra ngoài, tường ba phía cắt ngang nhìn thấy mặt trên */
        for (const [p, a] of [[90, 0.05], [60, 0.07], [34, 0.1]]) { g.fillStyle = `rgba(${S.lua},${a * 0.5})`; g.fillRect(-hw - p, -H - p * 0.6, R.w + p * 2, R.h + H + p * 1.6); }
        const top = (x, y, w, h) => { phuRect(g, x, y, w, h, phuFill(g, x, y, x + (w > h ? 0 : w), y + (w > h ? h : 0), S.chan[1], S.chan[0]), 2.6); g.fillStyle = 'rgba(255,240,208,.14)'; g.fillRect(x + 2, y + 2, w > h ? w - 4 : 3, w > h ? 3 : h - 4); };
        const dw = PHU_STAGE.doorW + 6;
        this.paintWall(g, room, S, tile);
        for (const s of [-1, 1]) { top(s < 0 ? -hw - W : hw, -H - 8, W, R.h + H + W + 8); top(s < 0 ? -hw - W : dw, R.h, hw + W - dw, W); }
        g.save(); g.beginPath(); g.rect(-hw, 0, R.w, R.h); g.clip();
        if (N.tile) { g.fillStyle = tile(N.tile, N.world, N.ramp, N.ramp[1]); g.fillRect(-hw, 0, R.w, R.h); } else { g.fillStyle = N.line || '#5a3820'; g.fillRect(-hw, 0, R.w, R.h); if (N.plank) PhuTrong.paintPlanks(g, N, R, x0, y0, S0); if (N.slab) PhuTrong.paintSlabs(g, N, R, x0, y0, S0); }
        const r = sceneryRand(hashText(room.id) % 9973); for (let i = 0; i < 12; i++) sceneryShadow(g, (r() - 0.5) * R.w, r() * R.h, 260 + r() * 260, 120 + r() * 130, 0.16, i % 2 ? '255,236,196' : '22,14,22');
        if (S.tho) for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * R.w, y = r() * R.h, s = 3 + r() * 7; phuPoly(g, [[x - s, y], [x - s * 0.5, y - s * 0.7], [x + s * 0.6, y - s * 0.6], [x + s, y]], ['#5e564c', '#7a6f60'][i % 2], 1.1); }
        const shade = (a, b, c, d, w, h, from) => { const q = g.createLinearGradient(a, b, c, d); q.addColorStop(0, from); q.addColorStop(1, 'rgba(10,6,14,0)'); g.fillStyle = q; g.fillRect(Math.min(a, c) - (a === c ? hw : 0), Math.min(b, d) - (b === d ? 0 : 0), w, h); };
        shade(0, 0, 0, 70, R.w, 70, 'rgba(10,6,14,.6)'); shade(-hw, 0, -hw + 54, 0, 54, R.h, 'rgba(10,6,14,.42)'); shade(hw, 0, hw - 54, 0, 54, R.h, 'rgba(10,6,14,.42)');
        g.restore(); g.save(); g.translate(-room.cx, -room.fy); sceneState.decor.layout.flats.forEach(f => { if (f.t === 'pond' && f.x + f.rx + 90 > X && f.x - f.rx - 90 < X + S0 && f.y + f.ry + 90 > Y && f.y - f.ry - 90 < Y + S0) SceneryGround.pond(g, f, SCENERY_BASE, sceneryRand(f.s * 997)); }); g.restore();
        g.strokeStyle = SCENERY_INK; g.lineWidth = 3; g.strokeRect(-hw, 0, R.w, R.h);
        this.paintDoor(g, room, S, dw, W);
        g.restore();
        sceneState.decor.layout.items.filter(o => PHU_DO[o.k].flat).sort((a, b) => phuItemBox(b).w - phuItemBox(a).w).forEach(o => PhuTrong.paintFlat(g, room, o, G.res));
        void C;
    },

    /* Vách bắc: chân vách ốp gỗ, ô vữa giữa các cột, xà ngang vẽ màu và đấu củng */
    paintWall(g, room, S, tile) {
        const R = room.R, H = R.wall, hw = R.w / 2, C = S.cot, K = S.kim, r = sceneryRand(hashText(room.id) % 7919), n = Math.round(R.w / 172), bay = R.w / n;
        phuRect(g, -hw, -H, R.w, H, phuFill(g, 0, -H, 0, 0, S.vach[0], S.vach[1], S.vach[0]), 0);
        if (S.tho) { for (let x = -hw, i = 0; x < hw; x += 17, i++) { g.fillStyle = [S.vach[0], S.vach[1], '#5f5342'][Math.floor(r() * 3)]; g.fillRect(x, -H + r() * 12, 16.4, H); g.strokeStyle = 'rgba(20,12,8,.7)'; g.lineWidth = 1.3; g.strokeRect(x, -H + r() * 12, 16.4, H); phuGrain(g, r, x, -H, 16.4, H, 4); } for (const y of [-H * 0.72, -H * 0.24]) phuRect(g, -hw, y, R.w, 9, S.chan[1], 1.8); for (let i = 0; i < 12; i++) { const x = -hw + r() * R.w, y = -H * r(); g.fillStyle = 'rgba(8,5,6,.8)'; g.fillRect(x, y, 3 + r() * 4, 14 + r() * 22); } }
        else {
            for (let i = 0; i < 40; i++) sceneryShadow(g, (r() - 0.5) * R.w, -H * r(), 90 + r() * 120, 30 + r() * 40, 0.1, i % 2 ? '255,246,220' : '40,26,20');
            for (let i = 0; i < n; i++) { const x = -hw + i * bay; phuRect(g, x + 10, -44, bay - 20, 40, phuFill(g, 0, -44, 0, -4, S.chan[1], S.chan[0]), 2); phuRect(g, x + 20, -37, bay - 40, 26, S.chan[0], 1.4); phuFret(g, x + 26, -31, bay - 52, 14, S.vien, 1.5); g.strokeStyle = S.chan[1]; g.lineWidth = 3; g.strokeRect(x + 14, -H + 42, bay - 28, H - 92); g.strokeStyle = 'rgba(30,16,10,.35)'; g.lineWidth = 1; g.strokeRect(x + 18, -H + 46, bay - 36, H - 100); }
            phuRect(g, -hw, -H, R.w, 34, phuFill(g, 0, -H, 0, -H + 34, S.xa[0], S.xa[1]), 2.4); for (let x = -hw + 6; x < hw - 10; x += 32) { phuCloud(g, x + 16, -H + 20, 8, S.xa[2], 1.8); } g.fillStyle = K[1]; g.fillRect(-hw, -H + 34, R.w, 4); g.fillRect(-hw, -H + 1, R.w, 3); g.strokeStyle = SCENERY_INK; g.lineWidth = 1.4; g.strokeRect(-hw, -H + 34, R.w, 4);
        }
        const sh = g.createLinearGradient(0, -H, 0, 0); sh.addColorStop(0, 'rgba(8,5,14,.5)'); sh.addColorStop(0.4, 'rgba(8,5,14,.04)'); sh.addColorStop(1, 'rgba(8,5,14,.3)'); g.fillStyle = sh; g.fillRect(-hw, -H, R.w, H);
        for (let i = 0; i <= n; i++) { const x = Math.max(-hw + 9, Math.min(hw - 9, -hw + i * bay)); phuRect(g, x - 9, -H + 34, 18, H - 34, phuFill(g, x - 9, 0, x + 9, 0, C[1], C[2], C[0]), 2.2); if (!S.tho) { phuPoly(g, [[x - 22, -H + 34], [x + 22, -H + 34], [x + 9, -H + 52], [x - 9, -H + 52]], S.xa[1], 1.7); phuRect(g, x - 10, -H + 52, 20, 6, K[1], 1.4); } phuRect(g, x - 13, -11, 26, 13, phuFill(g, 0, -11, 0, 2, S.da[2], S.da[0]), 1.9); }
        g.strokeStyle = SCENERY_INK; g.lineWidth = 3.2; g.strokeRect(-hw, -H, R.w, H); void tile;
    },

    /* Cửa nam: ngưỡng, bậc ra sân, hai trụ */
    paintDoor(g, room, S, dw, W) {
        const y = room.R.h, L = PHU_STAGE.doorL + 34, D = S.da; phuPoly(g, [[-dw, y - 4], [dw, y - 4], [dw + 16, y + L], [-dw - 16, y + L]], phuFill(g, 0, y, 0, y + L, D[0], D[1]), 2.4);
        for (let i = 0; i < 5; i++) phuRect(g, -dw - 3 - i * 3, y + 10 + i * 21, dw * 2 + 6 + i * 6, 16, phuFill(g, 0, y + 10 + i * 21, 0, y + 26 + i * 21, D[1], D[0]), 1.7);
        const d = g.createLinearGradient(0, y, 0, y + L + 8); d.addColorStop(0, 'rgba(255,246,214,0)'); d.addColorStop(1, 'rgba(255,248,222,.42)'); g.fillStyle = d; g.beginPath(); g.moveTo(-dw, y); g.lineTo(dw, y); g.lineTo(dw + 16, y + L); g.lineTo(-dw - 16, y + L); g.closePath(); g.fill();
        for (const s of [-1, 1]) { phuRect(g, s * (dw + 7) - 9, y - 6, 18, W + 20, phuFill(g, s * (dw + 7) - 9, 0, s * (dw + 7) + 9, 0, S.cot[1], S.cot[2], S.cot[0]), 2.3); phuRect(g, s * (dw + 7) - 12, y + W + 6, 24, 9, S.kim[1], 1.6); } phuRect(g, -dw, y - 5, dw * 2, 9, phuFill(g, 0, y - 5, 0, y + 4, S.cot[2], S.cot[1]), 2);
    },

    paintMini(g) {
        const room = sceneState.room, S = PO_STYLE[room.hall.sty], R = room.R; g.fillStyle = S.ngoai; g.fillRect(0, 0, room.W, room.H); g.save(); g.translate(room.cx, room.fy);
        g.fillStyle = (S.nen.ramp || S.nen.plank || S.nen.slab)[1]; g.fillRect(-R.w / 2, 0, R.w, R.h); g.strokeStyle = S.cot[1]; g.lineWidth = 26; g.strokeRect(-R.w / 2, 0, R.w, R.h); g.fillStyle = '#e9d9a4'; g.fillRect(-PHU_STAGE.doorW, R.h - 14, PHU_STAGE.doorW * 2, 84);
        room.items.forEach(o => { const b = phuItemBox(o), e = PHU_DO[o.k]; g.fillStyle = e.flat ? S.tham[1] : '#4e3420'; g.globalAlpha = e.flat ? 0.7 : 1; if (!e.wall) g.fillRect(o.x - b.w / 2, o.y - b.d / 2, b.w, b.d); }); g.globalAlpha = 1; g.restore();
    },

    /* Lớp động trong gian: nắng xiên qua cửa sổ ban ngày, đêm thì tối bớt; chỗ làm được việc có dấu nhỏ */
    units(F, units, now) {
        const room = sceneState.room, h = ThienQuang.hour(), day = Math.max(0, Math.min(1, Math.min(h - 5, 19 - h) / 1.6)), S = PO_STYLE[room.hall.sty], Q = sceneryQuality();
        units.push({ y: 9e5, draw: g => {
            if (day > 0.02 && !Q.light && !['am', 'ma'].includes(room.hall.sty)) { g.save(); g.globalCompositeOperation = 'lighter'; const lean = (12.5 - h) * 16; room.items.forEach(o => { if (!o.k.startsWith('po_cuaso')) return; const x = room.cx + o.x, y = room.fy - 62, d = g.createLinearGradient(0, y, 0, y + 330); d.addColorStop(0, `rgba(255,232,170,${0.11 * day})`); d.addColorStop(1, 'rgba(255,232,170,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(x - 40, y - 36); g.lineTo(x + 40, y - 36); g.lineTo(x + 78 + lean, y + 330); g.lineTo(x - 62 + lean, y + 330); g.closePath(); g.fill(); }); g.restore(); }
            if (day < 0.6) { g.fillStyle = `rgba(12,12,38,${(0.6 - day) * 0.42})`; g.fillRect(room.cx - room.W / 2, room.fy - room.R.wall - 80, room.W, room.R.h + room.R.wall + 240); }
        } });
        const p = F.player, near = F.near?.spot;
        sceneState.spots.forEach(s => { if (!s.viec || Math.hypot(p.x - s.x, p.y - s.y) > 250) return; units.push({ y: 1e6 + 2, draw: g => { const on = near === s, y = s.y - (s.cao || 78) - Math.sin(now / 420 + s.x) * 3; if (on) { g.strokeStyle = '#f2e2b0'; g.lineWidth = 2; g.beginPath(); g.ellipse(s.x, s.y + 2, 26, 9, 0, 0, SCENERY_TAU); g.stroke(); } g.globalAlpha = on ? 1 : 0.78; F.label(g, s.label, s.x, y, on ? '#ffe9a8' : '#e8dcc4', on ? 13 : 12, on); g.globalAlpha = 1; } }); });
        void S;
    },

    /* Biển tên treo trên mái hiên và quầng sáng trước cửa */
    doorUnits(F, units, now) {
        const me = F.player; if (!me) return;
        this.doors().forEach(d => {
            if (!F.inView(d.x, d.y, 340)) return;
            const far = Math.hypot(me.x - d.x, me.y - d.y), near = F.near?.phong === d;
            units.push({ y: d.d.y + (d.d.foot || 0) * 0.4 + 1, draw: g => {
                fieldBlot(g, d.x, d.y - 2, 46, 20, '255,214,140', (near ? 0.55 : 0.3) + 0.06 * Math.sin(now / 600 + d.x));
                const lon = !!d.d.dien, size = lon ? 15 + d.w / 120 : 15, dx = d.d.x, y = lon ? d.base - d.w * (/thiendan/.test(d.d.kind) ? 0.4 : 0.325) : d.base - Math.min(d.h * 0.5, 128); g.font = `bold ${size}px 'Noto Serif', 'Times New Roman', serif`; const w = g.measureText(d.name).width + 26, h = lon ? size + 13 : 26;
                g.globalAlpha = d.d.fade ?? 1; g.fillStyle = 'rgba(12,8,8,.4)'; g.fillRect(dx - w / 2 + 3, y - h / 2 + 4, w, h); g.fillStyle = '#d9ad58'; g.strokeStyle = SCENERY_INK; g.lineWidth = 2; g.fillRect(dx - w / 2, y - h / 2, w, h); g.strokeRect(dx - w / 2, y - h / 2, w, h); g.fillStyle = '#2a1712'; g.fillRect(dx - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6); g.fillStyle = '#f6dc8e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.name, dx, y + 1); g.textBaseline = 'alphabetic'; g.globalAlpha = 1;
            } });
            const chu = this.chu(currentLocation()); if (chu && chu[1] === d.kind && npcOffers(chu[0]).length + npcReports(chu[0]).length) units.push({ y: 1e6, draw: g => F.label(g, '!', d.x, d.y - 96, '#ffd040', 30, true) });
            if (near || far < 120) units.push({ y: 1e6, draw: g => { g.strokeStyle = '#f2e2b0'; g.lineWidth = 2; g.beginPath(); g.ellipse(d.x, d.y + 2, 30, 11, 0, 0, SCENERY_TAU); g.stroke(); F.label(g, `Vào ${d.name}`, d.x, d.y + 26, '#ffe9a8', 13, true); } });
        });
    }
};

/* ---------- sách, sổ, vạch đọc được trong gian ---------- */
const PO_SACH = {
    thanh_van: [['Sơn Môn Tạp Ký, quyển ba', 'Đời chưởng môn thứ bảy định lát lại bậc đá trước điện. Thợ đo xong báo thiếu một bậc. Ông cho đếm lại, vẫn thiếu. Hỏi ra mới biết bậc ấy đã được một đệ tử cõng về quê làm bia mộ cho mẹ. Chưởng môn nghe xong bảo: cứ để thiếu. Từ đó ai lên núi cũng hụt chân một lần, và nhớ.'], ['Sổ phạt ngoại môn', 'Mạnh Tiểu Đông, trốn quét sân, phạt gánh nước ba ngày. Mạnh Tiểu Đông, trốn gánh nước, phạt chép kinh. Mạnh Tiểu Đông, chép kinh bằng chân. Từ trang này trở đi người ghi sổ thôi không ghi lý do nữa.'], ['Ghi chép về hạc', 'Hạc trên núi vốn kêu mỗi sáng. Có một con chưa kêu bao giờ. Sư thúc nuôi hạc bảo nó không câm, nó chỉ đang đợi có người đáng để gọi.']],
    kiem_trung: [['Danh sách kiếm không chủ', 'Kiếm thứ một ngàn không trăm lẻ hai: lưỡi mẻ, chuôi còn hơi ấm. Người giữ mộ ghi thêm bên lề: đã ba trăm năm mà chuôi vẫn ấm, đừng ai rút.'], ['Lời người giữ mộ', 'Kiếm gãy thì chôn mũi quay về hướng đông. Người gãy thì ngồi dậy. Ở đây chôn nhầm một lần rồi, đừng để có lần thứ hai.']],
    thiet_cot: [['Quyền phổ chép tay', 'Thức thứ nhất: đứng. Thức thứ hai: vẫn đứng. Thức thứ ba bị vết máu che mất, học trò đời sau hiểu là đứng tiếp. Môn chủ xem xong khen hiểu đúng.'], ['Sổ gãy xương', 'Mỗi trang một người, mỗi vạch một cái xương. Trang của môn chủ đã kín, phải dán thêm giấy. Dưới cùng có dòng chữ nhỏ: tay phải gãy lần thứ chín, vẫn nâng được mẹ già lên lưng.']],
    huyet_sat: [['Sổ nhập người', 'Cột đầu ghi cân nặng, cột hai ghi nhóm máu, cột ba để tên. Cột ba phần lớn bỏ trống. Có một trang ai đó đã lén điền đủ tên bằng than, nét chữ trẻ con.'], ['Huyết kinh, bản chép thiếu', 'Uống máu người thì mạnh lên một thước, tim lùi lại một thước. Chỗ này bị xé. Mép giấy còn dính nửa câu: lùi mãi thì phía sau là vực.']],
    huyen_phap: [['Phép tính lửa', 'Muốn đốt một nén hương cần ba phân linh lực. Muốn đốt một thành cần một phân, và một người không nghĩ gì.'], ['Học phí các năm', 'Năm nay thu ba nghìn linh thạch, nhận mười một người. Năm trước thu ba trăm, nhận mười một người. Bên lề có nét chữ khác hỏi: vậy những đứa còn lại đi đâu?']],
    van_thu: [['Tiếng thú nhập môn', 'Hổ gầm hai tiếng ngắn là đói. Một tiếng dài là buồn. Không gầm là đang ở sau lưng ngươi, xin đừng đọc tiếp.'], ['Bệnh án của một con gấu', 'Gấu già đau răng, cắn hỏng chín cây cột. Bách Thú Bà nhổ răng cho nó, bị tát bay qua núi. Hôm sau nó mang mật ong tới đặt trước cửa, đứng chờ tới trưa.']],
    tru_tien: [['Sổ người lên đài', 'Người ta tưởng chém tiên thì tiên rơi xuống. Không phải. Tiên bị chém thì nhẹ đi, còn người cầm kiếm nặng thêm. Bậc đá trên đài lõm là vì vậy.'], ['Kiếm khí ký', 'Nghìn năm rồi luồng kiếm khí ấy vẫn chưa tắt. Có đêm gió đổi chiều, nó tự quay về phía nam, như nhớ ra còn một nhát chưa chém.']],
    bat_hoang: [['Luật đấu trường', 'Điều một: không đánh người đã ngã. Điều hai: không giúp người đã ngã. Điều hai có vết dao gạch chéo, bên cạnh khắc: ai viết điều này ra đây đánh với ta. Ký tên Thiết Ngưu.'], ['Vòng xích số không', 'Tiên nô thoát xích đem xích tới nộp, nấu lại thành sàn đấu. Vì thế đánh ở đây nghe tiếng sàn rất lạ, giống như có nhiều người cùng thở ra.']],
    dao_tri: [['Sổ hái đào', 'Ba nghìn năm một lứa. Lứa trước thiếu chín quả, đổ cho khỉ. Lứa trước nữa cũng thiếu chín quả, khi ấy khỉ chưa sinh ra.'], ['Lời dặn tiên nga', 'Rót rượu cho Tinh Quân thì rót bảy phần. Rót cho người say thì rót nước. Rót cho người khóc thì đừng rót, ngồi xuống bên cạnh.']],
    nhan_giao: [['Thủ Dương vấn đáp', 'Hỏi: đại đạo ở đâu? Đáp: trong gánh nước sáng nay. Hỏi: ta gánh rồi, không thấy. Đáp: vậy là ngươi gánh nước, chưa gánh ngươi.'], ['Ghi chép về lửa lò', 'Lò tắt một lần, năm ấy nhân gian lạnh hơn ba phần. Từ đó người coi lò thay ca không nói lời từ biệt, sợ lửa nghe được mà buồn.']],
    xien_giao: [['Bản chép thiên mệnh, quyển phụ', 'Chép thiên mệnh thì không được sai một nét. Có đệ tử chép sai tên một người phàm, đáng lẽ chết năm hai mươi thành ra sống tới chín mươi. Người chép bị phạt quỳ, quỳ mà cười.'], ['Phong Thần dư lục', 'Bảng có ba trăm sáu mươi lăm chỗ. Chỗ thứ ba trăm sáu mươi sáu là khoảng giấy trắng cuối trang, thỉnh thoảng có người tới nhìn rồi thở dài.']],
    tiet_giao: [['Danh sách môn đồ', 'Rùa một, đá hai, mây ba, một chiếc giày rách đã thành tinh. Giáo chủ không hỏi gốc gác, chỉ hỏi: ngươi có muốn học không? Tất cả đều đáp có, riêng chiếc giày đáp hai lần.'], ['Kiếm trận khuyết', 'Bốn thanh kiếm giữ bốn cửa, trận chưa từng có ai phá một mình. Chép tới đây người viết thêm: vậy phá cùng bạn thì sao? Trang sau trống.']],
    oa_giao: [['Nặn đất ký', 'Lúc đầu nặn từng người, tay chân đều đặn. Về sau mỏi, lấy dây quất bùn mà thành. Người sinh ra từ vết quất hay hỏi vì sao mình lệch. Tượng trong miếu chỉ nghiêng đầu nhìn, như xin lỗi.'], ['Sổ cầu con', 'Hàng đầu xin con trai. Hàng hai xin con gái. Hàng ba viết: con về là được, hình gì cũng được.']],
    tay_giao: [['Chuông sớm', 'Chuông gõ một trăm lẻ tám tiếng. Tiếng cuối dành cho người gõ. Có chú tiểu quên gõ tiếng ấy, cả ngày thấy thiếu, tới tối mới hiểu là thiếu mình.'], ['Vấn đáp dưới cây', 'Hỏi: buông xuống thì tay cầm gì? Đáp: cầm tay người khác.']],
    bat_canh: [['Lò Bát Quái nhật ký', 'Ngày thứ bốn mươi chín mở lò, trong lò không có đan, có một con khỉ. Từ đó trước khi mở lò phải gõ cửa ba tiếng.'], ['Vô vi chú giải', 'Người chú giải viết được bốn chữ rồi ngủ. Thánh Nhân xem, khen là bản chú giải hay nhất.']],
    ngoc_hu: [['Ngọc Hư giới luật', 'Mười hai điều đầu nói về phép tắc. Điều mười ba bị gạch: đệ tử không được thương hại kẻ ngoài thiên mệnh. Nét gạch rất cũ, cùng màu mực với chữ ký của người viết ra nó.'], ['Sổ tuyết trên bậc', 'Côn Luân tuyết dày bốn thước. Có dấu gối quỳ sâu xuống tận đá, ba nghìn năm tuyết vẫn không lấp được.']],
    bich_du: [['Vạn tiên lai triều', 'Ngày đông nhất có một vạn hai nghìn khách, thiếu ghế, giáo chủ ngồi bậc cửa. Ai cũng tưởng ông là người giữ giày.'], ['Lời ghi sau trận', 'Danh sách người không về dài hơn cuốn sách này. Người chép đóng thêm một cuốn trắng, để dưới cùng, phòng khi còn ai về.']],
    oa_hoang: [['Vá trời ký', 'Đá năm màu dùng hết ba vạn sáu nghìn năm trăm viên, thừa một. Viên thừa lăn xuống nhân gian, sau này gây ra không ít chuyện.'], ['Thư gửi muôn loài', 'Các con cãi nhau vì ai được nặn trước. Mẹ quên mất rồi. Mẹ chỉ nhớ hôm ấy trời đẹp.']],
    ngu_trang: [['Sổ nhân sâm', 'Ba nghìn năm ra hoa, ba nghìn năm kết quả, ba nghìn năm mới chín. Quả rụng chạm đất là mất. Có một dòng chữ vội: quả thứ hai mươi ba chạm đất, ta nghe nó cười.'], ['Lễ trời đất', 'Trong quán chỉ thờ hai chữ Thiên Địa. Đạo đồng hỏi sao không thờ ai khác. Quán chủ đáp: những vị khác là bạn ta cả.']],
    ban_co_dien: [['Vết khắc trên đá', 'Hình một người giơ rìu. Hình trời và đất. Hình người nằm xuống. Bên dưới, ai đó khắc sau rất lâu: người ấy có mỏi không?'], ['Bài hát của Vu tộc', 'Không có chữ, chỉ có vạch dài vạch ngắn. Gõ theo thì thành nhịp tim. Người trông điện dặn đừng gõ quá chín nhịp, tượng sẽ mở mắt.']],
    thuy_van: [['Lời nguyện', 'Địa ngục chưa trống thì chưa thành Phật. Có quỷ con hỏi: vậy bọn con đi hết thì ngài mới được về ạ? Rồi cả đám rủ nhau sống tử tế được ba ngày.'], ['Sổ của Đế Thính', 'Nghe được tám trăm dặm lòng người. Trang nào cũng ghi: người này nói dối. Chỉ một trang ghi: người này nói dối cho mẹ yên lòng, không tính.']],
    am_gioi: [['Sáu cánh cửa', 'Cửa thứ nhất nhiều người chen nhất. Cửa thứ sáu vắng nhất nhưng có vết tay bấu trên khung. Nương Nương cho bào nhẵn khung cửa, hôm sau lại có vết mới.'], ['Ghi chép đáy luân hồi', 'Bánh xe quay không tiếng động. Người mới nghe thấy tiếng, hỏi ra là tiếng tên mình đang được gọi ở một nơi nào đó.']],
    thap_dien: [['Án số chín vạn chín', 'Bị cáo: ăn trộm một cái bánh. Lời khai: con đói. Phán: giam ba ngày. Bên lề, nét chữ của ngục tốt: đã đưa cơm sáu lần, tự bỏ tiền.'], ['Mười điện nội quy', 'Không kháng cáo. Không xin xỏ. Không khóc quá nửa canh giờ. Điều ba được sửa thành: khóc xong thì xếp hàng lại.']],
    sinh_tu: [['Quyển bị xé', 'Có một trang bị xé, chỗ ghi tên cả họ nhà khỉ. Mép giấy còn dấu răng. Người giữ sổ ngày nào cũng dán lại, ngày nào cũng rơi.'], ['Trang của một người làm vườn', 'Sinh giờ Mão, chết giờ Dậu, tám mươi hai tuổi. Phần công tội ghi đúng một dòng: trồng nhiều cây mà không ngồi được dưới bóng cây nào.'], ['Trang trắng', 'Có tên nhưng không có ngày chết. Tên bị nhòe, càng nhìn càng giống tên người đang đọc.']],
    minh_ha: [['Huyết Hải chí', 'Huyết Hải không cạn thì lão tổ không chết. Người chép thêm: biển vốn không đỏ, đỏ dần từ trận đầu tiên.'], ['Song kiếm phổ', 'Nguyên Đồ và A Tỳ giết người không dính nhân quả. Lão tổ dùng xong vẫn lau rất kỹ. Có thứ không dính mà vẫn thấy bẩn.']],
    u_minh: [['Sổ ngục', 'Phòng ba: nhập ma vì giết người. Phòng bảy: nhập ma vì không giết được ai. Phòng mười một: không rõ lý do, tự vào.'], ['Chữ khắc dưới chiếu', 'Ngày thứ chín nghìn. Hôm nay lính canh cười với ta. Mai ta sẽ thử cười lại, mong là còn nhớ cách.']],
    thai_ho: [['Pháp quyết số không', 'Cuốn đầu tiên trong kho không có chữ. Thư linh bảo nó có, chỉ là nó thẹn. Phải ngồi với nó một lúc.'], ['Sổ mượn sách', 'Cỏ mượn một cuốn tranh, hẹn ba ngày trả. Ba trăm năm sau trả, bên trong kẹp thêm một bông hoa khô và lời xin lỗi dài bốn trang.'], ['Kiểm kê thiên thư', 'Thiên Đình có quyết dạy hô gió, quyết dạy dời núi, chín trăm quyển dạy quỳ cho đúng. Không có quyển nào dạy đứng lên.']],
    yeu_ha: [['Bến sông ký', 'Yêu tiên không chịu cúi đầu nên cầu ở đây làm rất cao, để ai đi qua cũng khỏi phải khom. Thợ cầu là một con rùa lùn.'], ['Nợ của nước', 'Nước Yêu Hà cuốn người ra khỏi mỏ, không lấy tiền đò. Ai muốn trả thì tới bến kéo lên một người khác.']],
    thanh_the: [['Bất Hoại kinh', 'Thân này mài được, đập được, nung được. Vị Thánh thể tọa hóa trên núi để lại một câu: đau thì cứ kêu, kêu không làm xương mềm đi.'], ['Chuyện đá mọc', 'Núi này cao thêm mỗi năm một tấc. Đệ tử bảo đó là vị ấy đang ngồi thẳng lưng lại.']],
    thanh_ma: [['Vô Gián ghi chép', 'Đáy biển không có ánh sáng nên cá ở đây nhắm mắt mà bơi. Ma tu xuống thử, mở mắt, thấy chính mình đang nhìn lên.'], ['Lời ma chủ cũ', 'Người ta sợ ma vì ma nói thật những điều người ta nghĩ.']],
    van_yeu: [['Vạn yêu phả hệ', 'Dòng họ dài nhất là nhà thỏ, chín nghìn trang. Dòng họ ngắn nhất một dòng: phượng, một con, đang đợi.'], ['Luật rừng sửa lại', 'Trước: mạnh ăn yếu. Nay: mạnh ăn sau. Chữ sau được đóng triện của Nữ Oa.']],
    thien_kiem: [['Một nhát', 'Kiếm tu ấy luyện một nhát chín vạn năm. Chém xong hỏi: trúng chưa? Trời không đáp được nữa.'], ['Vách đá Đoạn Thiên', 'Đứng ở mép nhát chém, ném hòn sỏi xuống, sỏi rơi sang ngày hôm qua. Đệ tử ở đây vì thế không ai dám nợ nhau.']],
    bat_diet: [['Nhịp tim của núi', 'Trăm năm một nhịp. Người trong núi lấy đó làm lịch. Năm ngoái nó đập hai nhịp, cả núi thức trắng, không ai nói vì sao mình vui.'], ['Người tị nạn ghi', 'Chúng ta ở nhờ trong lồng ngực một vị thần. Trẻ con được dặn đi nhẹ, sợ ngài nhột.']],
    ma_vuc: [['Vực không trời', 'Ở đây ngẩng đầu không thấy gì nên người ta quen nhìn nhau. Thành ra ma tu Vô Thiên nhớ mặt nhau kỹ hơn bất cứ chính phái nào.'], ['Khế ước với ma', 'Bên bán: linh hồn. Bên mua: sức mạnh. Dòng nhỏ dưới cùng: hàng đã bán, thỉnh thoảng được về thăm.']],
    phap_gioi: [['Quy tắc nhặt được', 'Sáng nay sóng đánh dạt vào một quy tắc: vật ném lên phải rơi xuống. Đem phơi khô, đóng vào sách. Chiều cả phòng lơ lửng, phải vội thả lại xuống biển.'], ['Thống kê rò rỉ', 'Cỗ máy trên trời rò mỗi năm một nhiều. Người ghi chép không lo máy hỏng, chỉ lo có người biết nó hỏng mà không nói.']],
    yeu_tinh: [['Thực đơn của tổ', 'Sao non thì giòn, sao già thì nặng bụng. Có con thú con không nỡ ăn ngôi sao của mình, nuôi trong hốc đá, đêm đêm hai đứa cùng sáng.'], ['Đếm sao', 'Hôm qua ba nghìn không trăm mười. Hôm nay ba nghìn không trăm lẻ chín. Cả tổ nhìn con út, con út nhìn lên trần.']]
};
const PO_SACH_CHUNG = {
    chinh: [['Nhập môn dẫn khí', 'Hít vào nhớ mình đang sống. Thở ra nhớ người khác cũng vậy. Phần còn lại của sách là hình vẽ.'], ['Giới luật giản lược', 'Không ỷ mạnh. Không bỏ bạn. Không ngủ gật trong Tàng Kinh Các. Điều thứ ba có vết nước dãi.'], ['Chú giải của người vô danh', 'Trang nào cũng có lời ghi bên lề rất hay. Tới trang cuối người ấy viết: ta hiểu hết rồi, chỉ là không làm được. Bạn làm giúp nhé.']],
    thien: [['Vân du tạp lục', 'Bay lâu quên mất đường đất. Có vị chân nhân xuống núi mua muối, đứng trước quán mà không biết đẩy cửa.'], ['Luận trường sinh', 'Sống lâu là việc của thân. Sống đủ là việc của người khác nhớ tới ngươi.']],
    phat: [['Kệ quét sân', 'Quét lá thì lá lại rơi. Quét lòng thì lòng lại bụi. Vẫn quét, vì sáng nào cũng có người đi qua.'], ['Tích con cá gỗ', 'Mõ hình cá vì cá không nhắm mắt. Chú tiểu gõ mõ hỏi: vậy nó có mỏi không? Sư ông đáp: có, nên con gõ khẽ thôi.']],
    ma: [['Tâm ma tự thuật', 'Ta ở trong ngươi, ăn những gì ngươi giấu. Nếu ngươi kể hết ra, ta đói.'], ['Độc phương giải', 'Bảy vị trộn lại thì chết, tách riêng ra thì là bữa cơm. Người chép ghi thêm: ma tu với người thường cũng vậy.']],
    yeu: [['Hóa hình ký', 'Lần đầu có tay, việc đầu tiên là gãi lưng. Lần đầu có miệng nói được, việc đầu tiên là gọi mẹ.'], ['Vết cào trên vách', 'Không phải chữ. Bên cạnh có người dịch: hôm nay trời mưa, chúng ta không săn, nằm chồng lên nhau.']],
    am: [['Sổ người quên nhận tên', 'Có hồn tới mà không nhớ tên mình. Quỷ sai đành ghi theo thứ họ nhắc nhiều nhất: Cơm Chiều, Thằng Út, Cây Khế.'], ['Mẹo qua cầu', 'Đừng nhìn xuống nước. Nếu lỡ nhìn thì đừng gọi. Nếu lỡ gọi thì hãy nói cho hết câu.']]
};
const PO_VACH_NO = [
    'Vạch đếm ngày kín cả vách. Cứ bốn vạch thì có một vạch chéo. Có đoạn vạch rất đều, có đoạn run, có đoạn nét chữ đổi hẳn, vì người đếm trước không còn nữa và người sau đếm tiếp.',
    'Dưới lớp vạch cũ có một hàng tên khắc bằng móng tay. Đếm được hơn trăm. Tên cuối còn mới, bụi đá chưa kịp rơi hết.',
    'Góc vách có hình một ngôi nhà, một cái cây, hai người lớn, một đứa bé. Người vẽ đã sửa lại mái nhà nhiều lần, chắc sợ quên.',
    'Ai đó khắc: hôm nay được thêm nửa cái bánh. Ngay dưới, chữ khác: nửa cái bánh đó là của ta, ta cho, đừng tìm.'
];
const PO_AN = [
    'Hồ sơ trên cùng: một người giết vua để cứu làng. Phần công dày bằng phần tội. Phán quan đã cân bảy lần, cân lần nào cũng gãy đòn.',
    'Hồ sơ này chỉ có một câu hỏi: người ấy đã xin lỗi chưa? Bên dưới đóng dấu: rồi, nhưng nói rất nhỏ.',
    'Một chồng án treo. Lý do: người bị kiện vẫn đang sống, và vẫn đang sửa.',
    'Án của một con chó. Tội: cắn người. Lý do: người ấy đánh chủ nó. Phán: cho đầu thai trước hạn, chọn nhà có sân rộng.'
];
const PO_TIN = {
    dan: ['Nghe nói ngoài thành có người ngủ dưới gốc cây ba trăm năm chưa dậy.', 'Đêm qua có sao rơi phía bắc, sáng ra ai tới nhặt cũng về tay không.', 'Đừng mua linh thạch nứt. Nứt ở giữa là đồ thật, nứt ở mép là đồ trộm.', 'Lái buôn có con lừa tên Trưởng Lão. Con lừa ấy trả giá còn giỏi hơn chủ.', 'Muốn hỏi đường xuống mỏ thì đừng hỏi người mặc giáp.'],
    am: ['Canh ở đầu cầu hôm nay loãng, có người uống xong vẫn nhớ nửa đời.', 'Vàng mã năm nay mất giá, một xấp không mua nổi cây nến.', 'Có hồn xếp hàng ba trăm năm, tới lượt thì nhường cho đứa bé đứng sau.'],
    yeu: ['Rắn bên sông lột da xong lại đi tìm chủ cũ mà trả.', 'Đêm trăng tròn đừng khen đuôi của ai. Khen là phải cưới.', 'Người qua đây mà không cúi đầu thì đừng ngạc nhiên nếu được mời rượu.'],
    ma: ['Kẻ thua đêm qua sáng nay vẫn tới uống. Thua ở đây không mất mặt, trốn mới mất.', 'Rượu này pha máu? Không, pha lá phong. Máu đắt lắm.', 'Trên trời lại phái người xuống dò. Người ấy đang ngồi bàn trong góc, ai cũng biết, chỉ mình hắn không biết.'],
    thien: ['Bệ hạ hôm nay chưa lên triều, bách quan cứ đứng đợi, mỏi thì đổi chân.']
};

/* ---------- việc làm được trong gian ---------- */
/* Ghế đẩu hai bên bàn vuông, đi kèm bàn cho khỏi phải xếp tay */
poItem('po_don', { w: 30, d: 18 }, [38, 36, g => { phuRect(g, -14, -24, 28, 24, phuFill(g, -14, 0, 14, 0, '#8d5730', '#4a2817'), 1.8); for (const y of [-18, -7]) { g.strokeStyle = '#cf9f45'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-14, y); g.lineTo(14, y); g.stroke(); } g.beginPath(); g.ellipse(0, -25, 16, 6, 0, 0, SCENERY_TAU); g.fillStyle = '#b8402f'; g.fill(); phuInk(g, 1.7); }]);

Object.assign(PhongOc, {
    memo() { const m = (state.phongOc = state.phongOc || {}); m.doc = m.doc || {}; return m; },
    today() { return Math.floor(Date.now() / 1440000); },
    modal(title, body, btns = '') { openWorldModal('phongOcModal', title, `<div style="line-height:1.65;max-width:56ch">${body}</div>${btns ? `<div class="loc-actions">${btns}</div>` : ''}`); },
    books(loc) { return [...(PO_SACH[loc.id] || []), ...(PO_SACH_CHUNG[poStyle(loc)] || PO_SACH_CHUNG.chinh)]; },

    /* Mỗi lần mở một cuốn chưa đọc; đọc hết giá sách của một nơi thì được thưởng chút linh thạch, một lần */
    read() {
        const room = sceneState.room; if (room?.hall.kieu !== 'kinh_cac') return;
        const loc = currentLocation(), all = this.books(loc), M = this.memo(), done = (M.doc[loc.id] = M.doc[loc.id] || []), rest = all.map((_, i) => i).filter(i => !done.includes(i));
        const i = rest.length ? rest[0] : (this.again = ((this.again ?? -1) + 1) % all.length), [title, text] = all[i];
        let gift = '';
        if (rest.length) { done.push(i); if (rest.length === 1) { const gold = Math.max(1, phuCost(0.3)); state.gold = (state.gold || 0) + gold; gift = `<p class="small">Đã đọc hết giá sách. Người giữ các gật đầu, dúi cho ngươi ${formatNumber(gold)} linh thạch tiền dầu đèn.</p>`; log(`📖 Đọc hết sách ở ${room.name}, ${loc.name}: +${formatNumber(gold)} linh thạch.`); } saveProgress(true); renderAll(); }
        this.modal(title, `<p>${text}</p>${gift}<p class="small">Đã đọc ${done.length}/${all.length} cuốn ở đây.</p>`, `<button onclick="PhongOc.read()">Lấy cuốn khác</button>`);
    },
    note(title, list) { const k = title; this.turn = this.turn || {}; const i = (this.turn[k] = ((this.turn[k] ?? -1) + 1) % list.length); this.modal(title, `<p>${list[i]}</p>`, list.length > 1 ? `<button onclick="PhongOc.more()">Xem tiếp</button>` : ''); this.more = () => this.note(title, list); },

    /* Một ngày trong game ăn được một bữa: hồi chút khí huyết */
    eat(what, talk) {
        const M = this.memo(), day = this.today(), h = ThienQuang.hour(), meal = PO_BUA(h), max = Math.max(1, state.totalMaxHp || 1);
        if (M.an === day) { showToast('Vừa ăn rồi, bụng còn no. Mai lại tới.', 'info'); return; }
        M.an = day; const got = Math.min(Math.round(max * (meal ? 0.25 : 0.12)), Math.max(0, Math.ceil(max - (state.hp || 0))));
        PhaKiep.setHp((state.hp || 0) + got);
        const text = `${what}${meal ? ' nóng hổi' : ''}. ${talk}`; showSceneBubble(null, meal ? 'Ngon thật.' : 'Nguội rồi mà vẫn ngon.'); log(`🍚 ${text}${got ? ` Hồi ${formatNumber(got)} khí huyết.` : ''}`); showToast(got ? `Ăn một bữa, hồi ${formatNumber(got)} khí huyết` : 'Ăn một bữa, no bụng ấm lòng', 'good');
        saveProgress(true); renderAll();
    },

    /* Bế quan: nơi đông người không ngồi được. Có tĩnh thất hoặc động phủ ở đây thì bước ra rồi theo luật cũ */
    sit() {
        if (tinhThatHere() || dongPhuAt()) { this.leave(); toggleMeditate(tinhThatHere() ? 'meditate' : null); return; }
        showToast('Chỗ này người qua lại, không bế quan được. Cần tĩnh thất hoặc động phủ.', 'warn'); openDongPhu();
    },
    async rent() {
        if (tinhThatHere() || !await showConfirm(`Thuê một gian tĩnh thất ${TINH_THAT.hours} giờ, giá ${formatNumber(phuCost(TINH_THAT.refs))} linh thạch?`, { confirmText: 'Thuê', cancelText: 'Thôi' })) return;
        if (sceneState.room?.hall) rentTinhThat();
        PhuTrong.refresh(false);
    },

    /* Điểm bấm trong gian; dịch vụ nào nơi đó không có thì không hiện */
    spots(room) {
        const loc = currentLocation(), k = room.hall.kieu, s = poNguoiSty(room.hall.sty), out = [], at = (x, y) => ({ x: room.cx + x, y: room.fy + y });
        const add = (id, label, x, y, action, on = true, cao) => { if (on) out.push({ id: `phong_${id}`, icon: '📜', label, bare: true, viec: true, cao, ...at(x, y), action }); };
        const R = room.R; out.push({ id: 'exit', icon: '🚪', label: 'Ra ngoài', bare: true, ...at(0, R.h + 40), action: () => this.leave() });
        const chu = this.chu(loc);
        /* Người ngồi trên bệ cao với tay không tới: điểm bấm ở chân bệ cũng là nói chuyện với người đó */
        if (chu && chu[1] === k) { const [x, y] = chu[2] || [0, 146]; out.push({ npc: chu[0], label: NPCS[chu[0]].name, action: () => openNpcTalk(chu[0]), mark: npcOffers(chu[0]).length + npcReports(chu[0]).length > 0, ngoi: chu[3] ?? 44, ...at(x, y - SCENE_NPC_FOOT) }); }
        if (k === 'dai_dien' || k === 'dien_chau') {
            const lon = k === 'dien_chau';
            add('nhap', `Bái nhập ${loc.name}`, 150, 270, () => { joinSect(loc.id); PhuTrong.refresh(false); }, loc.type === 'sect' && state.sect !== loc.id && !state.ownSect);
            add('chau', courtOpenHere() ? courtWord('hall') : '', lon ? -330 : -150, lon ? 520 : 270, () => openCourt(), courtOpenHere());
        }
        if (k === 'kinh_cac') {
            [[-212, 84], [212, 84], [-392, 292], [392, 292]].forEach(([x, y], i) => add(`doc${i}`, s === 'am' ? 'Lật sổ' : 'Đọc sách', x, y, () => this.read(), true, 96));
            add('truyen', 'Truyền thừa', 100, 214, () => openDaoHall(), daoPathOpen(loc.path)); add('cac_he', 'Truyền thừa các hệ', 100, 214, () => openAllHall(), !!loc.hallAll && !daoPathOpen(loc.path));
        }
        if (k === 'trai_duong') { const [mon, noi] = { phat: ['Một bát cháo chay', 'Vị nhạt, ăn xong thấy lòng cũng nhẹ.'], ma: ['Một đĩa thịt nướng cháy cạnh', 'Không ai nói thịt gì, ngươi cũng không hỏi.'], yeu: ['Cá nướng lá sen', 'Con mèo tinh bên cạnh nhìn theo từng miếng.'], thien: ['Một bát canh linh chi', 'Uống xong thở ra cũng thơm.'] }[s] || ['Một bát cơm với canh rau núi', 'Đầu bếp gõ muôi, bảo ăn hết đừng bỏ.']; for (const x of [-60, 60]) add(`an${x}`, 'Ngồi xuống ăn', x, 340, () => this.eat(mon, noi)); add('xin', 'Xin một bát', -374, 122, () => this.eat(mon, noi), true, 120); }
        if (k === 'dan_phong') { add('thuoc', 'Mua đan dược', 330, 78, () => openServiceShop(), hasService('shop'), 110); add('doi', 'Đổi đan', -330, 78, () => openPillExchange(), selfForging(), 110); }
        if (k === 'de_tu') add('that', 'Về tĩnh thất', 0, 88, () => this.sit(), tinhThatHere() === 'sect');
        if (k === 'khach_diem') { add('thue', tinhThatHere() ? 'Lên phòng bế quan' : 'Thuê tĩnh thất', 330, 160, () => (tinhThatHere() ? this.sit() : this.rent()), true, 110); add('bang', 'Bảng treo thưởng', 160, 40, () => openBountyBoard(), hasService('board') && !state.bounty, 96); add('tin', 'Hỏi chuyện chưởng quỹ', -330, 176, () => this.rumor('chuquay'), true, 96); }
        if (k === 'tuu_lau') { const canh = loc.id === 'manh_ba'; add('uong', canh ? 'Xin một bát, không phải canh quên' : 'Gọi một bữa', -350, 178, () => this.eat(canh ? 'Một bát trà gừng' : 'Đĩa thịt bò, chén rượu', canh ? 'Người bưng ra dặn: cái này uống vào vẫn nhớ, yên tâm.' : 'Bàn bên nâng chén mời, dù không quen.'), true, 100); add('nghe', 'Nghe ngóng', 20, 330, () => this.rumor('khach')); }
        if (k === 'duoc_pho') add('mua', 'Mua thuốc', 0, 226, () => openServiceShop(), hasService('shop'), 96);
        if (k === 'tiem_ren') { add('ren', forgeGradeOf(loc).name, -40, 260, () => openForge(), hasService('forge')); add('khi', 'Xem binh khí', 260, 380, () => openServiceShop(), !!TTM[loc.id] && hasService('shop'), 96); }
        if (k === 'binh_phong' && loc.id !== 'tien_khoang') add('saban', 'Xem sa bàn', 0, 352, () => (owOn(loc) ? OpenMap.open() : setWorldView('map')), true, 100);
        if (k === 'lan_no') add('vach', 'Xem vạch trên vách', 40, 44, () => this.note('Vách lán', PO_VACH_NO), true, 70);
        if (k === 'phan_quan') add('an', 'Xem hồ sơ án', -452, 292, () => this.note('Hồ sơ án', PO_AN), true, 92);
        return out;
    },
    rumor(role) { const s = poNguoiSty(sceneState.room.hall.sty), list = PO_TIN[s] || PO_TIN.dan, p = sceneState, who = NhipSong.near(p.x, p.y, 520, a => a.vai === role)[0] || NhipSong.near(p.x, p.y, 520, a => a.noi)[0]; this.tin = ((this.tin ?? Math.floor(Math.random() * 9)) + 1) % list.length; if (who) NhipSong.say(who, list[this.tin], true); else showToast(list[this.tin], 'info'); },

    /* Nói chuyện với người trong gian: ai có câu (noi) thì bấm được */
    candidates(F, out) {
        if (!sceneState.room) { this.doors().forEach(d => out.push({ x: d.x, y: d.y, label: `Vào ${d.name}`, run: () => setTimeout(() => this.enter(d)), phong: d })); return; }
        if (!sceneState.room.hall) return;
        NhipSong.actors.forEach(a => { if (a.noi && !a.hide && a.pose !== 'lie') out.push({ x: a.x, y: a.y, label: `Hỏi chuyện ${a.name}`, run: () => this.talk(a) }); else if (a.noi && !a.hide) out.push({ x: a.x, y: a.y, label: `${a.name} đang ngủ`, run: () => NhipSong.say(a, NhipSong.pick(['Khò...', 'Ưm... để ta ngủ thêm chút.', 'Suỵt.']), true) }); });
    },
    talk(a) { const l = a.noi, i = (a.cau = ((a.cau ?? Math.floor(Math.random() * l.length)) + 1) % l.length); if (!a.moving && a.pose === 'idle') a.face = Math.atan2(sceneState.y - a.y, sceneState.x - a.x); NhipSong.say(a, l[i], true); }
});
const PO_BUA = h => (h >= 6 && h < 7.6) || (h >= 11 && h < 13) || (h >= 17.4 && h < 19.2);

/* ---------- nối vào động phủ, cảnh, điểm bấm ---------- */
(() => {
    const inHall = () => !!sceneState.room?.hall, wrap = (o, k, fn) => { const own = o[k]; o[k] = function (...a) { return fn.call(this, own.bind(this), ...a); }; };
    /* Gian công cộng không có chủ nhà: mọi phần khách, tỷ thí, tin mạng đều coi như không ở nhà ai */
    wrap(PhuTrong, 'guest', own => (inHall() ? null : own()));
    wrap(PhuTrong, 'leave', (own, why) => (inHall() ? PhongOc.leave() : own(why)));
    wrap(PhuTrong, 'spots', own => (inHall() ? PhongOc.spots(sceneState.room) : own()));
    wrap(PhuTrong, 'paint', (own, ...a) => (inHall() ? PhongOc.paint(...a) : own(...a)));
    wrap(PhuTrong, 'paintMini', (own, g) => (inHall() ? PhongOc.paintMini(g) : own(g)));
    wrap(PhuTrong, 'build', (own, quiet) => { own(quiet); if (inHall()) { const air = sceneState.decor.layout.biome.air; air.n = 14; air.mist = null; sceneState.room.nav = null; } });
    wrap(PhuTrong, 'units', (own, F, units, now) => { own(F, units, now); if (inHall()) PhongOc.units(F, units, now); });
    wrap(PhuTrong, 'bar', (own, force) => {
        if (!inHall()) return own(force);
        let el = document.getElementById('phuBar'); const key = `hall|${sceneState.room.id}`; if (!force && el?.dataset.key === key) return;
        if (!el) { el = document.createElement('div'); el.id = 'phuBar'; document.body.appendChild(el); }
        document.body.classList.add('phu-in'); el.dataset.key = key;
        el.innerHTML = `<div class="phu-acts" role="toolbar" aria-label="${sceneState.room.name}"><button type="button" class="ui-btn" onclick="PhuTrong.leave()">Ra ngoài</button></div>`;
    });
    wrap(PhuKhach, 'say', (own, text) => { if (!inHall()) return own(text); const clean = String(text || '').trim().slice(0, SAY_MAX_LENGTH); if (!clean) return; showSceneBubble(null, clean); log(`💬 ${sectEscape(state.name)}: ${sectEscape(clean)}`); });
    const look = phuPublicLook; phuPublicLook = l => { const out = look(l); if (inHall()) delete out.o; return out; };

    const sit = toggleMeditate; toggleMeditate = window.toggleMeditate = (at = null, wild = null) => (inHall() && !state.autoTrain ? PhongOc.sit() : sit(at, wild));
    const trial = startTrial; startTrial = window.startTrial = (...a) => { if (inHall() && pendingTrial()) PhongOc.leave(); return trial(...a); };
    const bar = activityBarHTML; activityBarHTML = (...a) => { const t = bar(...a); return inHall() ? t.replace('ngồi chỗ nào trong động phủ này cũng bế quan được', `đang ở ${sceneState.room.name}`) : t; };
    window.addEventListener('DOMContentLoaded', () => { const quest = window.questAction; window.questAction = id => { if (inHall()) { const rt = (state.questActive || []).find(x => x.id === id); const st = rt && questStep(rt); if (st && !(st.talk && st.loc === state.location && ActionField.npcTarget(st.talk))) PhongOc.leave(); } return quest(id); }; });

    /* Chủ điện ngồi trong nhà: tìm người thì ra cửa điện; tới cửa thì vào, vào rồi mới nói chuyện */
    wrap(ActionField, 'npcTarget', (own, key) => { const t = own(key); if (t || inHall()) return t; const d = PhongOc.cuaCua(key); return d ? { x: d.x, y: d.y, label: `${NPCS[key].name} trong ${d.name}`, phong: d, run: () => setTimeout(() => PhongOc.enter(d, key)) } : null; });
    wrap(ActionField, 'nearNpc', (own, key) => (ActionField.npcTarget(key)?.phong ? false : own(key)));
    const text = questStepText; questStepText = window.questStepText = rt => { const t = text(rt), st = questStep(rt), c = st?.talk && poChu(st.loc, st.talk); return c && !t.includes('trong ') ? t.replace(`tại ${LOCATIONS[st.loc].name}`, `tại ${LOCATIONS[st.loc].name}, trong ${(poList(LOCATIONS[st.loc]).find(q => q[0] === c[1]) || [])[1] || 'điện'}`) : t; };
    /* Thách đấu, luận đạo với người đang ngồi trong điện: ra sân rồi mới đánh */
    const boss = spawnBoss; spawnBoss = window.spawnBoss = (...a) => { if (inHall()) PhongOc.leave(); return boss(...a); };
    /* Ngồi trên ngai, trên bồ đoàn */
    const habit = NhipSong.habit; NhipSong.habit = (spot, e, near, now) => {
        if (spot.ngoi == null) return habit?.(spot, e, near, now);
        const m = (PhongOc.ma = PhongOc.ma?.key === spot.npc ? PhongOc.ma : { key: spot.npc, memo: {}, seed: 2.4, scale: 1.06, moving: false, step: {}, unit: { look: NPCS[spot.npc].look, name: NPCS[spot.npc].name, side: 'player', realmIndex: NPCS[spot.npc].look?.ringRealm ?? null, ref: { look: NPCS[spot.npc].look, name: NPCS[spot.npc].name, realmIndex: NPCS[spot.npc].look?.ringRealm ?? 0, realmStage: 1 } } });
        return g => NhipSong.units.art.draw(g, Object.assign(m, { x: e.x, y: e.y, face: Math.PI / 2, pose: 'sit', step: { rest: spot.ngoi }, ring: NPCS[spot.npc].look?.ringRealm ?? null }), now);
    };

    const decor = sceneDecor; sceneDecor = window.sceneDecor = (locId, spots) => { const out = decor(locId, spots); try { if (LOCATIONS[locId] && !LOCATIONS[locId].seatOnly) PhongOc.build(LOCATIONS[locId], out, spots); } catch (err) { console.warn('PhongOc', err); } return out; };
    wrap(ActionField, 'candidates', own => { const out = own(); PhongOc.candidates(ActionField, out); return out; });
    wrap(ActionField, 'collectUnits', (own, now) => { const out = own(now); if (!sceneState.room && !OpenWorld.pocket) PhongOc.doorUnits(ActionField, out, now); return out; });
    const make = PhongOc.make; PhongOc.make = function (...a) { const room = make.apply(this, a); room.items.filter(o => o.k === 'po_banvuong').forEach(o => { for (const s of [-1, 1]) room.items.push({ k: 'po_don', x: o.x + s * 70, y: o.y + 3, r: 0 }); }); return room; };
    window.PhongOc = PhongOc;
})();

/* ---------- người trong gian: ai cũng có việc, đổi theo giờ ---------- */
const PO_XUNG = {
    chinh: { chu: 'Chưởng môn', thay: 'Đại trưởng lão', lao: ['Trưởng lão Chấp Pháp', 'Trưởng lão Truyền Công', 'Trưởng lão Ngoại Sự', 'Trưởng lão Khố Phòng', 'Trưởng lão Giới Luật', 'Trưởng lão Dược Viên'], de: 'Đệ tử', bep: 'Đầu bếp' },
    thien: { chu: 'Điện chủ', thay: 'Đại đệ tử chấp sự', lao: ['Chân nhân Chấp Kiếm', 'Chân nhân Quản Thư', 'Chân nhân Thủ Lô', 'Chân nhân Tiếp Khách', 'Chân nhân Giữ Chuông', 'Chân nhân Trông Mây'], de: 'Môn đồ', bep: 'Tiên trù' },
    phat: { chu: 'Phương trượng', thay: 'Thủ tọa thay mặt', lao: ['Thủ tọa Đạt Ma Đường', 'Thủ tọa Giới Luật Viện', 'Thủ tọa La Hán Đường', 'Thủ tọa Bát Nhã Đường', 'Tri khách tăng', 'Duy na'], de: 'Tăng nhân', bep: 'Hỏa đầu tăng' },
    ma: { chu: 'Ma chủ', thay: 'Phó giáo chủ', lao: ['Tả hộ pháp', 'Hữu hộ pháp', 'Huyết đường chủ', 'Hình đường chủ', 'Độc đường chủ', 'Ám đường chủ'], de: 'Ma chúng', bep: 'Đồ tể' },
    yeu: { chu: 'Yêu vương', thay: 'Nhị đương gia', lao: ['Hổ tướng', 'Hồ trưởng lão', 'Quy thừa tướng', 'Ưng sứ', 'Lang tướng', 'Xà bà'], de: 'Tiểu yêu', bep: 'Gấu đầu bếp' },
    am: { chu: 'Điện chủ', thay: 'Phán quan chấp sự', lao: ['Phán quan Thưởng Thiện', 'Phán quan Phạt Ác', 'Phán quan Tra Sát', 'Câu hồn sứ', 'Nhật du thần', 'Dạ du thần'], de: 'Quỷ sai', bep: 'Quỷ bếp' }
};
const PO_CHU = /chưởng môn|chưởng giáo|môn chủ|các chủ|giáo chủ|^chủ |tổ vu|địa tiên chi tổ|phật\b|điện thứ nhất|thánh nhân|mẹ của|thủ lĩnh đấu|chúa tể tiên|người giữ thiên đạo|đại đệ tử xiển|tổ a tu la|trông coi vạn thú|giữ mộ|bồ tát|người giữ nữ oa|đại đạo chí thượng/i;
const PO_AO = { kiem: '#8fb0cf', the: '#a86a44', phap: '#7f76c4', tran: '#5f9aa8', dan: '#7fa46a', phat: '#d8952c', ma: '#4a2030', yeu: '#7a6238', doc: '#5c8a5a', long: '#4a7ab0', cam: '#b07a3a', ho: '#c07a90' };
const PO_CAU = {
    tau: { chinh: ['Bẩm, sổ linh thạch tháng này đã khớp.', 'Bẩm, ngoại môn nhận thêm mười hai người.', 'Dưới chân núi có thôn xin thỉnh người trừ yêu.', 'Bẩm, trận hộ sơn phía bắc cần thay ba lá cờ.'], thien: ['Bẩm, biển mây phía đông đã yên.', 'Bẩm, có khách từ hạ giới lên bái sơn.', 'Bẩm, lò đan hôm nay ra chín viên.'], phat: ['Bạch thầy, thôn dưới xin một thời kinh cầu mưa.', 'Bạch thầy, gạo trong kho còn đủ nửa tháng.', 'Bạch thầy, chú tiểu nhặt được con chim non.'], ma: ['Bẩm, đám nằm vùng đã gửi tin về.', 'Bẩm, có hai kẻ định trốn, tự quay lại vì đói.', 'Bẩm, chính đạo lại dán cáo thị treo thưởng chúng ta.'], yeu: ['Bẩm, bọn thợ săn đã rút khỏi bìa rừng.', 'Bẩm, nhà gấu với nhà ong lại cãi nhau.', 'Bẩm, năm nay quả rừng được mùa.'], am: ['Bẩm, hôm nay có ba nghìn hồn qua cửa.', 'Bẩm, một hồn đòi quay về khóa cửa bếp.', 'Bẩm, sổ thiếu một tên.'] },
    dap: { chinh: ['Được. Ghi vào sổ.', 'Cử hai người đi, về trước giờ Dậu.', 'Chuyện nhỏ, nhưng đừng để lâu.'], thien: ['Ừ, mời khách dùng trà.', 'Thuận theo tự nhiên.', 'Biết rồi, ngươi lui nghỉ đi.'], phat: ['Thiện tai. Mai ta đi cùng.', 'Chia một nửa cho thôn dưới.', 'Làm cho nó cái tổ.'], ma: ['Hừ. Cho chúng ăn rồi đánh sau.', 'Treo thưởng bao nhiêu? Ít vậy à?', 'Cứ để yên, xem chúng làm gì.'], yeu: ['Tốt. Tối nay ăn mừng.', 'Bảo cả hai nhà tới gặp ta, mang theo mật.', 'Để dành phần cho bọn nhỏ.'], am: ['Tra lại. Người chết không được nhầm.', 'Cho nó về nửa nén hương.', 'Cho qua.'] },
    chu: { chinh: ['Ngươi có việc gì cứ nói, trong điện này không có câu hỏi nào ngu.', 'Ngồi trên này mỏi lưng lắm, đừng ham.', 'Tu hành là việc cả đời, ăn cơm là việc mỗi ngày. Đừng bỏ việc nào.'], thien: ['Mây hôm nay đẹp. Ngươi tới đúng lúc.', 'Hỏi đạo à? Uống chén trà đã.'], phat: ['Thí chủ từ xa tới, chân có mỏi không?', 'Phật ở trên kia, ta chỉ là người quét bụi cho ngài.'], ma: ['Gan không nhỏ, dám đi thẳng vào đây.', 'Ghế này ngồi lên là không xuống được. Muốn thử không?'], yeu: ['Người à? Lâu rồi mới có người vào bằng cửa chính.', 'Đừng nhìn sừng của ta mãi thế.'], am: ['Người sống tới sớm quá. Về đi, lúc khác ta cho gọi.', 'Tên ngươi ta có thấy, nhưng ở trang rất xa.'] },
    lao: { chinh: ['Đang nghị sự, nói khẽ thôi.', 'Hồi ta bằng tuổi ngươi, bậc đá này còn mới.', 'Cái ghế này ngồi ba trăm năm rồi, vẫn thấy cứng.'], thien: ['Trời hôm nay ít sao, chắc sắp có khách.', 'Ta giữ việc này chín nghìn năm, chưa từng tới trễ.'], phat: ['A Di Đà Phật.', 'Thí chủ có tâm, cửa chùa lúc nào cũng mở.'], ma: ['Nhìn gì? Chưa thấy hộ pháp ngồi họp bao giờ à?', 'Họp hành chán ngấy. Thà đi đánh nhau.'], yeu: ['Ta ngồi yên thế này là giỏi lắm rồi đấy.', 'Bảo lũ nhỏ đừng cắn chân bàn nữa.'], am: ['Còn bốn vạn án chưa xử, đừng làm ta mất đếm.', 'Ngươi có mùi của người còn nhiều việc.'] },
    quet: ['Quét từ cửa vào, bụi không cãi lại được.', 'Mai lại bẩn, mai lại quét.', 'Coi chừng ướt chân.'], gac: ['Đứng gác đây, có gì cứ gọi.', 'Đêm nay yên. Ta thích đêm yên.', 'Vào thì nhẹ chân, có người đang ngủ.'],
    doc: ['Suỵt.', 'Đoạn này đọc ba lần rồi vẫn chưa hiểu.', 'Đừng lấy cuốn bìa xanh, ta đang đọc dở.', 'Sách hay quá, quên cả giờ cơm.'], thu: ['Mượn thì được, gấp góc trang thì không.', 'Sách ở đây không cho lửa lại gần, kể cả lửa giận.', 'Ngươi rửa tay chưa?'],
    dan: ['Lửa này phải ba phần văn, bảy phần võ.', 'Mẻ trước nổ mất cái mái. Đứng xa ra một chút.', 'Ngửi thấy mùi khét thì chạy, đừng hỏi.'], bep: ['Cơm sắp chín rồi, đừng mở vung!', 'Ai lấy cái muôi của ta?', 'Ăn hết bát thì bát mới nhẹ.'], an: ['Ăn đi kẻo nguội.', 'Hôm nay được thêm quả trứng.', 'Cho ta xin thêm bát nữa.', 'Đừng nhìn, đùi gà này có chủ rồi.'],
    ngu: ['Đừng mách sư huynh.', 'Đang tu công phu nằm.', 'Mai dậy sớm, mai nhất định dậy sớm.'], gap: ['Chăn của ai thì người ấy gấp, vậy mà ngày nào cũng ta gấp.', 'Trong rương có đôi giày chưa ai nhận.']
};

/* Người trong điện của bốn vị Đế: tho [tên, dáng, nam nữ, màu áo, câu nói, việc: [x, y, dáng làm, hướng, đồ cầm]] */
const PO_DE_NGUOI = {
    dong_thien_mon: { mau: ['#3f8a4e', '#d8708e', '#8a9a4a'], giap: '#4a8a5a', ve: 'Thanh Mộc Vệ', quan: ['Tư Xuân Tiên Quan', 'Tư Hoa Tiên Nữ', 'Câu Mang Phó Sứ'], thi: ['Đế quân đang nghe mầm cây nảy. Nói khẽ thôi.', 'Đừng dẫm lên rễ, nó đau thì cả điện rụng hoa.'],
        noi: ['Năm nay hoa nở sớm ba ngày, phải ghi sổ.', 'Mặt trời lên từ cửa này trước mọi cửa khác.', 'Hạt giống gửi xuống hạ giới, mười hạt sống sáu.'], tau: ['Bẩm Đế quân, vườn phía nam đã nảy mầm.', 'Bẩm Đế quân, hạ giới xin thêm một trận mưa xuân.', 'Bẩm Đế quân, Kim Ô mọc đúng giờ.'],
        tho: [['Người tưới vườn điện', 'out_hoang', 'f', '#5f9a4a', ['Tưới gốc, đừng tưới lá.', 'Cây này lớn tuổi hơn cả ta lẫn ngươi.'], [[-540, 610, 'work', 'left'], [-660, 700, 'work', 'left'], [-560, 1100, 'work', 'left']]], ['Tiên nga cắt cành', 'out_tien', 'f', '#e8a0b4', ['Cành này cắm ở bình phía đông.', 'Hoa rụng thì gom lại ủ trà.'], [[-690, 380, 'work', 'up'], [540, 860, 'work', 'right'], [560, 640, 'idle', 'up']]], ['Cầm sư', 'out_scholar', 'm', '#7a9a5a', ['Khúc này đàn cho cây nghe. Người nghe ké cũng được.'], [[600, 966, 'sit', 'down']]]] },
    nam_thien_mon: { mau: ['#c23a22', '#e8a03a', '#7a1c14'], giap: '#c2452a', ve: 'Xích Diễm Vệ', quan: ['Tư Hỏa Tiên Quan', 'Thượng Thiện Tiên Quan', 'Dược Tịch Tiên Quan'], thi: ['Đế quân đang nếm thuốc. Đợi ngài nuốt đã.', 'Vào điện này không ai được để bụng đói.'],
        noi: ['Lửa trong vạc cháy từ lúc dựng cổng tới giờ.', 'Một trăm vị thuốc, Đế quân đều đã nếm qua.', 'Nóng thì cởi áo ngoài, không ai bắt lỗi đâu.'], tau: ['Bẩm Đế quân, chợ thuốc hôm nay thiếu hoàng liên.', 'Bẩm Đế quân, cháo cho lính gác đã chia xong.', 'Bẩm Đế quân, lò phía tây tắt một khắc, đã nhóm lại.'],
        tho: [['Bếp trưởng Nam Môn', 'out_peasant', 'm', '#d8703a', ['Lửa lớn, tay nhanh, đừng nói chuyện!', 'Nếm đi. Cay mới tỉnh.'], [[-620, 410, 'work', 'up'], [-640, 540, 'work', 'up'], [-520, 740, 'idle', 'left', 'khay']]], ['Phụ bếp', 'out_peasant', 'f', '#e8a86a', ['Rau rửa ba nước rồi đấy.', 'Bát này của lính gác cửa tây.'], [[-560, 530, 'work', 'left'], [-660, 800, 'idle', 'up', 'khay']]], ['Dược sư', 'dan', 'f', '#a8402c', ['Vị này đắng, nhưng đắng mới chữa được.', 'Cân đủ chưa? Thừa một phân cũng là độc.'], [[640, 400, 'work', 'up'], [600, 446, 'work', 'down'], [600, 890, 'work', 'up']]]] },
    tay_thien_mon: { mau: ['#8a93a6', '#d8a43a', '#4c5670'], giap: '#c8ccd6', ve: 'Bạch Hổ Vệ', quan: ['Tư Binh Tiên Quan', 'Chưởng Hình Tiên Quan', 'Áp Giải Tịch Quan'], thi: ['Kiếm để trong vỏ. Đế quân ghét tiếng kiếm rút ra mà không dùng.', 'Có gì nói thẳng, ngài không nghe vòng.'],
        noi: ['Sổ áp giải có mấy trang bị xé. Chưa ai nhận.', 'Mùa thu là mùa thu quân, cũng là mùa trả nợ.', 'Kiếm rèn ở đây chưa có thanh nào bị trả lại.'], tau: ['Bẩm Đế quân, xưởng phía đông giao đủ ba trăm giáo.', 'Bẩm Đế quân, xe từ mỏ tới trễ một ngày.', 'Bẩm Đế quân, có người xin xem lại án cũ.'],
        tho: [['Thợ kiếm trong điện', 'job_ren_m', 'm', '#6a6f7e', ['Nghe tiếng là biết lưỡi thẳng hay cong.', 'Lửa trắng rồi, tránh ra!'], [[500, 540, 'work', 'right'], [640, 430, 'work', 'up']]], ['Người mài kiếm', 'out_martial', 'f', '#c8ccd6', ['Mài thêm trăm lượt nữa.', 'Lưỡi sắc quá thì dễ mẻ. Người cũng vậy.'], [[-690, 580, 'work', 'up'], [-690, 950, 'work', 'up'], [660, 880, 'work', 'up']]], ['Tham quân', 'out_armor', 'm', '#8a93a6', ['Cờ trắng là ta, cờ đen là chỗ chưa biết.'], [[-610, 800, 'idle', 'up', 'cuon'], [-490, 730, 'idle', 'left']]]] },
    bac_thien_mon: { mau: ['#2f568a', '#8cc4ec', '#1c2f50'], giap: '#3c5c8c', ve: 'Huyền Vũ Vệ', quan: ['Tư Thủy Tiên Quan', 'Quan Tinh Tiên Quan', 'Chưởng Băng Tiên Quan'], thi: ['Đế quân nhắm mắt không phải là ngủ. Cứ nói.', 'Lạnh thì ra gần đèn. Đèn xanh vẫn ấm.'],
        noi: ['Ngoài cổng kia là bóng tối, ta canh nó chứ không canh ai.', 'Hồ trong điện chưa đóng băng bao giờ. Không ai hiểu vì sao.', 'Sổ sao phải chép tay, mực đông thì hà hơi vào.'], tau: ['Bẩm Đế quân, băng ngoài tường dày thêm hai tấc.', 'Bẩm Đế quân, sao phía bắc mờ đi một khắc.', 'Bẩm Đế quân, củi cho lính gác đã đủ mùa đông.'],
        tho: [['Người chép sổ sao', 'out_scholar', 'f', '#5a7aa8', ['Đêm qua có một ngôi rơi. Ta ghi chỗ nó rơi.', 'Đừng thở mạnh, mực còn ướt.'], [[600, 456, 'sit', 'down', 'cuon'], [640, 390, 'work', 'up'], [660, 720, 'work', 'up']]], ['Người giữ hồ', 'out_moc', 'm', '#3c6c94', ['Nước này sâu hơn điện này cao.', 'Cá ở dưới đó già lắm rồi.'], [[-610, 670, 'idle', 'up'], [-470, 560, 'work', 'left']]], ['Cầm sư', 'out_tien', 'f', '#a4d2f0', ['Đàn chậm thôi, nhanh thì đứt dây.'], [[-600, 846, 'sit', 'down']]]] }
};
const PO_NGUOI = {
    /* Đại điện: buổi sớm và buổi chiều nghị sự, trưa vắng, đêm có người gác và giữ hương */
    dai_dien(K) {
        const { A, at, DI, RA, h: H } = K, T = K.T, trieu = h => K.in(h, 7, 11.4) || K.in(h, 13.4, 17.6), phat = K.sty === 'phat';
        const chu = A({ name: K.chuVang ? T.thay : T.chu, ring: K.ring(4), look: K.chu, vai: 'chu', noi: [...K.cau('chu'), ...(K.chuVang ? [`${K.chuVang} đang ở ngoài sân, ta ngồi thay nghe tấu.`] : [])], home: at(0, 146), when: h => (!K.trong && (trieu(h) || K.in(h, 6.4, 7)) ? 'x' : 'di'), plan: { x: [{ go: at(0, phat ? 214 : 146) }, { do: 'sit', s: 60, rest: phat ? 7 : 44, face: H.down }], di: DI } });
        K.elders.forEach((name, i) => A({ name, ring: K.ring(3), look: K.lao(i), noi: K.cau('lao'), when: h => (trieu(h) && (i < 4 || (i < 5 && h < 12)) ? 'x' : i === 5 && K.in(h, 19, 7) ? 'truc' : 'di'), plan: { x: [{ go: at((i % 2 ? 1 : -1) * 232, 339 + Math.floor(i / 2) * 94) }, { do: 'sit', s: 50, rest: 32, face: i % 2 ? H.left : H.right, say: K.cau('lao'), p: 0.2 }], truc: [{ go: at(232, 339) }, { do: 'sit', s: 30, rest: 32, face: H.left, carry: 'cuon' }, { go: at(90, 300), carry: 'den' }, { do: 'idle', s: 4, face: H.up, carry: 'den' }], di: DI } }));
        K.them(`${T.de} lau điện`, K.de(8), ['Lau cột xong thì trời sáng, lau bậc xong thì có người giẫm lên.', 'Đêm vắng, tiếng giẻ lau cũng vang.'], 20, 5.4, [{ go: at(-300, 300) }, { do: 'work', s: 7, per: 0.9, face: H.left }, { go: at(-196, 180) }, { do: 'work', s: 6, per: 0.9, face: H.up }, { go: at(300, 310) }, { do: 'work', s: 7, per: 0.9, face: H.right }]);
        const Q = K.N.queue(i => [...at(0, 480 + i * 52), H.up], 3.4);
        for (let i = 0; i < K.many(2); i++) A({ name: `${T.de} dâng sổ`, ring: K.ring(0), look: K.de(i), noi: ['Đợi tới lượt mình tấu, tim đập như trống.', 'Sổ này ta chép lại ba lần mới dám mang vào.'], when: h => (trieu(h) ? 'x' : 'di'), plan: { x: () => [{ go: RA, v: 1.1 }, { do: 'hide', s: 3 + i * 5 }, { go: at(0, 690), carry: 'cuon' }, { q: Q, carry: 'cuon' }, { go: at(i ? 34 : -34, 404), carry: 'cuon', v: 0.7 }, { do: 'bow', s: 3.4, fix: 1, face: H.up, say: PO_CAU.tau[K.k] || PO_CAU.tau.chinh, p: 1 }, { fn: () => NhipSong.say(chu, NhipSong.pick(PO_CAU.dap[K.k] || PO_CAU.dap.chinh), true), do: 'idle', s: 2.4, face: H.up }, { go: at(-392, 262), carry: 'cuon' }, { do: 'work', s: 1.6, per: 1.6, face: H.up }, { go: at(-392, 700) }], di: DI } });
        A({ name: 'Người chép sổ', ring: K.ring(0), look: K.L('out_scholar', 'f', K.ao), noi: ['Ta chép không kịp thở, họ nói không kịp nghĩ.', 'Lời nào vào sổ rồi thì không nuốt lại được.'], when: h => (trieu(h) ? 'x' : 'di'), plan: { x: [{ go: at(-440, 214) }, { do: 'sit', s: 30, rest: 26, face: H.right, carry: 'cuon' }], di: DI } });
        K.quet([[-160, 640], [160, 560], [-430, 420], [430, 380], [100, 260]], h => K.in(h, 5, 7) || K.in(h, 11.4, 13.4) || K.in(h, 17.6, 20));
        A({ name: phat ? 'Hương đăng' : `${T.de} giữ hương`, ring: K.ring(1), look: K.de(4), noi: ['Hương không được tắt. Đời trước tắt một lần, cả núi mất ngủ.', 'Khói bay thẳng là trời yên.'], home: at(-70, 356), when: () => 'x', plan: { x: [{ go: at(-74, 352) }, { do: 'raise', s: 4, face: H.right }, { go: at(-210, 214), carry: 'den' }, { do: 'work', s: 2, per: 1, face: H.right }, { go: at(210, 214), carry: 'den' }, { do: 'work', s: 2, per: 1, face: H.left }, { go: at(82, 352) }, { do: 'bow', s: 5, face: H.up }, { go: at(-500, 600) }, { do: 'sit', s: 16, face: H.right }] } });
        K.gac([[118, 726]], [[-430, 640], [-430, 300], [0, 400], [430, 300], [430, 640], [0, 690]]);
    },

    /* Điện chầu lớn: bốn hàng bá quan đứng đúng ô thảm, tấu lần lượt, chiều có đàn múa. Ngai trống thì đọc sổ cho cả điện nghe */
    dien_chau(K) {
        const { A, at, DI, RA, h: H } = K, trieu = h => K.in(h, 5.5, 11) || K.in(h, 13, 17.4), chu = PhongOc.chu(K.N.loc), ten = ['Tư Lục Tinh Quân', 'Hộ Tào Tinh Quân', 'Thiên Lôi Phó Sứ', 'Tư Vũ Tiên Quan', 'Chưởng Tịch Tiên Quan', 'Tuần Thiên Ngự Sử', 'Thái Âm Tinh Quân', 'Ngũ Cốc Tinh Quân'], mau = ['#3f69ae', '#a83c4a', '#3f8a78', '#8a5aa8', '#b8862c', '#4a7a9a'];
        A({ name: 'Nội thị chấp nghi', ring: K.ring(2), look: K.L('out_court', 'm', '#6a5aa8', '#e8e4dc'), noi: chu ? ['Quỳ sai một nhịp là phải quỳ lại từ đầu, ta thương ngươi nên nhắc.', 'Bệ hạ đang nghe tấu. Muốn thưa gì thì bước tới chân bệ.'] : ['Ngai để trống. Ai có việc cứ nói.', 'Lau ngai vẫn phải lau, dù không còn ai ngồi.'], home: at(-150, 452), when: h => (trieu(h) ? 'x' : 'di'), plan: { x: [{ go: at(-150, 452) }, { do: 'idle', s: 9, face: H.down, say: ['Có việc thì tấu, không việc thì đứng thẳng.', 'Bá quan, chỉnh mũ!'], p: 0.6, carry: 'cuon' }, { go: at(150, 452), carry: 'cuon' }, { do: 'raise', s: 2, face: H.down }, { do: 'idle', s: 6, face: H.down, carry: 'cuon' }], di: DI } });
        const tau = chu ? ['Muôn tâu, hạ giới ba năm được mùa.', 'Muôn tâu, sổ thọ tháng này khớp đủ.', 'Muôn tâu, thiên hà tràn bờ hai thước.'] : ['Khoản thứ nhất: linh tủy, trả về dân.', 'Xin đọc to để người ngoài cửa cũng nghe.', 'Khoản này trước ghi là hao hụt. Nay ghi lại cho đúng.'];
        for (let i = 0; i < K.many(16); i++) { const q = i % 2 ? 1 : -1, x = q * (i % 4 < 2 ? 196 : 290), y = 600 + Math.floor(i / 4) * 90 + (i > 11 ? 90 : 0); A({ name: ten[i % 8], ring: K.ring(2), look: K.L('out_court', i % 3 === 2 ? 'f' : 'm', mau[i % 6], i % 2 ? '#1b1b22' : '#cfd2d8'), noi: ['Đứng chầu ba nghìn năm, chân ta đã thành cột.', 'Hạ giới thế nào? Sổ của ta ghi là thái bình, nhưng ai cũng ghi thế.', 'Đừng nói to, tai vách mạch mây.'], home: at(x, y), when: h => (trieu(h) ? 'x' : 'di'), plan: { x: () => [{ go: at(x, y) }, { do: 'idle', s: 16 + i * 5, face: H.up }, ...(i % 4 < 2 ? [{ go: at(q * 40, 560), carry: 'cuon', v: 0.7 }, { do: 'bow', s: 3, fix: 1, face: H.up }, { do: 'idle', s: 4, face: H.up, carry: 'cuon', say: tau, p: 1 }, { do: 'bow', s: 2, fix: 1, face: H.up }] : [{ do: 'bow', s: 2.4, face: H.up }])], di: DI } }); }
        A({ name: 'Tiên nhạc cầm sư', ring: K.ring(1), look: K.L('out_tien', 'f', '#c8a0d0'), noi: ['Khúc này đàn cho người ngồi trên, nhưng người đứng dưới mới nghe.'], when: h => (K.in(h, 17.4, 22) ? 'x' : 'di'), plan: { x: [{ go: at(800, 390) }, { do: 'sit', s: 40, face: H.left }], di: DI } });
        for (let i = 0; i < K.many(5); i++) A({ name: 'Tiên nga', ring: K.ring(1), look: K.L('out_dancer', 'f', ['#e8a0b4', '#a0c8e8', '#e8d090'][i % 3]), noi: ['Múa xong lại quét hoa, hoa cũng do chúng ta rắc.'], when: h => (K.in(h, 17.4, 21) ? 'x' : 'di'), plan: { x: () => [0, 1, 2, 3].flatMap(k => { const a = (k / 4 + i / 5) * 6.283; return [{ go: at(Math.cos(a) * 190, 780 + Math.sin(a) * 120) }, { do: 'raise', s: 1.6, fix: 1, sync: 1, face: H.down }]; }), di: DI } });
        for (const q of [-1, 1]) { A({ name: 'Kim giáp vệ', ring: K.ring(2), look: K.L('foe_kim_giap', 'm', '#d2a040'), noi: ['Điện chầu trọng địa. Tay đừng đặt lên chuôi kiếm.', 'Đổi ca rồi mới được ngáp.'], home: at(q * 470, 480), when: h => (K.in(h, 6, 18) === (q < 0) ? 'gac' : 'tuan'), plan: { gac: [{ go: at(q * 470, 480) }, { do: 'idle', s: 14, face: H.down }, { go: at(q * 470, 900) }, { do: 'idle', s: 10, face: H.down }], tuan: [{ go: at(q * 800, 640) }, { go: at(q * 800, 1360), carry: 'den' }, { do: 'idle', s: 6, face: H.up }, { go: at(q * 160, 1400), carry: 'den' }, { do: 'idle', s: 8, face: H.up }, { go: at(q * 545, 1080), carry: 'den' }] } });
            for (const y of [670, 980, 1300]) if (!K.N.light || y === 670) A({ name: 'Điện tiền vệ', ring: K.ring(1), look: K.L('foe_thien_binh', 'm', '#5a80b8'), noi: ['Đứng cạnh cột rồng thì không được dựa.', 'Thảm chỉ có bá quan mới được giẫm. Ngươi thì... thôi, đi đi.'], home: at(q * 470, y), when: () => 'x', plan: { x: [{ go: at(q * 470, y) }, { do: 'idle', s: 30, face: q < 0 ? H.right : H.left }] } }); }
        K.quet([[-620, 900], [620, 760], [0, 1200], [-160, 480], [540, 1340]], h => K.in(h, 11, 13) || K.in(h, 21, 24));
        K.them('Tiên quan trực chiếu', K.L('out_court', 'f', '#4a7a9a'), ['Chiếu ban đêm toàn là chiếu gấp. Gấp mà ba ngày chưa ai đọc.'], 21, 5.5, [{ go: at(-800, 318) }, { do: 'sit', s: 26, rest: 26, face: H.down, carry: 'cuon' }, { go: at(-150, 480), carry: 'cuon' }, { do: 'bow', s: 3, face: H.up }], { ring: K.ring(1) });
        A({ name: 'Tiên quan chép biên niên', ring: K.ring(1), look: K.L('out_scholar', 'm', '#7a92b0'), noi: ['Ta ghi việc có thật. Phần khen thì có người khác lo.'], home: at(-800, 318), when: h => (K.in(h, 5.5, 20) ? 'x' : 'di'), plan: { x: [{ go: at(-800, 318) }, { do: 'sit', s: 40, rest: 26, face: H.down, carry: 'cuon' }], di: DI } }); void RA;
    },

    /* Điện của bốn vị Đế: sáng chiều có thuộc quan ngồi nghe việc, chái hai bên có thợ của phương ấy làm cả ngày */
    de_dien(K) {
        const { A, at, DI, h: H, L } = K, q = PO_DE_NGUOI[K.N.loc.id], trieu = h => K.in(h, 6, 11.2) || K.in(h, 13.2, 17.6), chu = NPCS[PhongOc.chu(K.N.loc)?.[0]]; if (!q) return;
        A({ name: 'Nội thị giữ điện', ring: K.ring(1), look: L('out_court', 'm', q.mau[0], '#e8e4dc'), noi: chu ? q.thi : ['Đế quân vừa ra sân. Ngồi ghế đợi một lát.'], home: at(-160, 480), when: h => (K.in(h, 5.5, 21) ? 'x' : 'di'), plan: { x: [{ go: at(-160, 480) }, { do: 'idle', s: 11, face: H.down, carry: 'cuon', say: q.thi, p: 0.3 }, { go: at(160, 480), carry: 'cuon' }, { do: 'idle', s: 9, face: H.down, carry: 'cuon' }], di: DI } });
        for (let i = 0; i < K.many(6); i++) { const d = i % 2 ? 1 : -1, y = [600, 700, 880][i >> 1] + 9; A({ name: q.quan[i % q.quan.length], ring: K.ring(1), look: L('out_court', i % 3 === 2 ? 'f' : 'm', q.mau[i % 3], i % 2 ? '#1b1b22' : '#cfd2d8'), noi: q.noi, home: at(d * 222, y), when: h => (trieu(h) ? 'x' : 'di'), plan: { x: () => [{ go: at(d * 222, y) }, { do: 'sit', s: 24 + i * 6, rest: 32, face: d < 0 ? H.right : H.left, say: q.noi, p: 0.25 }, { go: at(d * 46, 540 + (i >> 1) * 58), carry: 'cuon', v: 0.7 }, { do: 'bow', s: 3, fix: 1, face: H.up }, { do: 'idle', s: 5, face: H.up, carry: 'cuon', say: q.tau, p: 1 }, { do: 'bow', s: 2, fix: 1, face: H.up }], di: DI } }); }
        for (const d of [-1, 1]) for (const y of [470, 1160]) if (!K.N.light || y === 470) A({ name: q.ve, ring: K.ring(1), look: L('foe_thien_binh', 'm', q.giap), noi: ['Đế quân ở trong. Vào thì cứ đi giữa thảm.', 'Đứng thẳng quen rồi, ngồi lại mỏi.'], home: at(d * (y === 470 ? 300 : 170), y), when: () => 'x', plan: { x: [{ go: at(d * (y === 470 ? 300 : 170), y) }, { do: 'idle', s: 30, face: H.down }] } });
        q.tho.forEach(([name, spr, b, c, tho, viec]) => A({ name, ring: K.ring(0), look: L(spr, b, c, K.N.pick(['#1b1b22', '#8a8a90', '#2a1c16'])), noi: tho, home: at(...viec[0].slice(0, 2)), when: h => (K.in(h, 6, 20) ? 'x' : 'di'), plan: { x: viec.flatMap(([x, y, d, f, vat]) => [{ go: at(x, y), carry: vat || null }, { do: d, s: d === 'sit' ? 22 : 10, per: 1.4, rest: d === 'sit' ? 7 : undefined, face: H[f], say: tho, p: 0.25, ...(name === 'Thợ kiếm trong điện' && d === 'work' ? { fx: 'forge' } : {}) }]), di: DI } }));
        K.quet([[-480, 760], [470, 940], [0, 1100], [480, 420]], h => K.in(h, 11.2, 13.2) || K.in(h, 20, 23));
    },

    /* Điện phán quan: xử án suốt ngày đêm, hồn xếp hàng */
    phan_quan(K) {
        const { A, at, RA, h: H } = K, judge = d => ({ name: d ? 'Phán Quan ca ngày' : 'Phán Quan ca đêm', ring: K.ring(3), look: K.L('out_court', 'm', d ? '#8a2a30' : '#2f4a6a', d ? '#1b1b22' : '#cfd2d8', '#e2b85c'), vai: 'chu', noi: ['Người sống không được ngồi hàng này.', 'Công là công, tội là tội. Khó nhất là phần ở giữa.', 'Án của ngươi à? Chưa mở. Cứ sống tiếp đi.'], when: h => (!K.trong && K.in(h, 6, 18) === d ? 'x' : 'di'), plan: { x: [{ go: at(0, 160) }, { do: 'sit', s: 50, rest: 46, face: H.down }], di: K.DI } });
        const ngay = A(judge(true)), dem = A(judge(false)), quan = () => (ngay.key === 'x' ? ngay : dem);
        const hon = [['Hồn lão nông', 'm', '#c8d4d8'], ['Hồn thư sinh', 'm', '#b4c8d4'], ['Hồn thiếu phụ', 'f', '#d4c8d4'], ['Hồn tướng quân', 'm', '#b8c4b8']], Q = K.N.queue(i => [...at(0, 470 + i * 54), H.up], 3);
        hon.slice(0, K.many(4)).forEach(([name, b, c], i) => A({ name, look: K.L('out_wraith', b, c, '#4a5860'), alpha: 0.72, noi: ['Ta quên tắt bếp. Cho ta về một lát thôi.', 'Hỏi gì ta cũng khai, chỉ xin đừng hỏi tới con ta.', 'Hóa ra chết rồi vẫn phải xếp hàng.'], home: at(0, 500 + i * 54), when: () => 'x', plan: { x: () => [{ go: RA }, { do: 'hide', s: 2 + i * 3 }, { go: at(0, 720), v: 0.7 }, { q: Q }, { go: at((i - 1.5) * 44, 330), v: 0.6 }, { do: 'bow', s: 5, fix: 1, face: H.up, p: 1, say: ['Tiểu nhân cả đời chỉ trộm một con gà.', 'Xin tra lại, ta chết nhầm giờ.', 'Ta nhận. Ta chỉ xin gặp mẹ.', 'Ta giết giặc, có tính là giết người không?'] }, { fn: () => NhipSong.say(quan(), NhipSong.pick(['Tra sổ. Công bảy, tội ba. Cho qua.', 'Khai lại từ đầu, chậm thôi.', 'Cho gặp. Nửa nén hương.', 'Giam ba tháng, nhớ cho ăn đủ bữa.', 'Người tiếp theo.']), true), do: 'idle', s: 2.6, face: H.up }, { go: at(410, 380), v: 0.7 }, { go: at(410, 716), v: 0.7 }] } }));
        for (const s of [-1, 1]) A({ name: s < 0 ? 'Ngưu Đầu' : 'Mã Diện', ring: K.ring(2), look: K.L('foe_nguc_tot', 'm', '#5a3a34'), noi: ['Uy... vũ...', 'Đứng xa vạch ra. Gậy này không có mắt.', 'Bọn ta hét to vậy thôi chứ ai mà nỡ đánh.'], home: at(s * 196, 340), when: () => 'x', plan: { x: [{ go: at(s * 196, 340) }, { do: 'idle', s: 9, face: s < 0 ? H.right : H.left }, { do: 'work', s: 2.6, per: 1.3, sync: 1, face: s < 0 ? H.right : H.left, say: 'Uy... vũ...', p: 0.5 }, { go: at(s * 196, 470) }, { do: 'idle', s: 7, face: s < 0 ? H.right : H.left }] } });
        A({ name: 'Lục sự tra sổ', ring: K.ring(1), look: K.L('out_scholar', 'f', '#4a6a72'), noi: ['Tên trùng nhau nhiều lắm, riêng họ Trần đã ba kệ.', 'Đừng thổi vào giấy, tên bay mất là có người sống thêm.'], home: at(-452, 228), when: () => 'x', plan: { x: [{ go: at(-452, 228) }, { do: 'sit', s: 16, rest: 26, face: H.right, carry: 'cuon' }, { go: at(-452, 92) }, { do: 'work', s: 4, per: 1.8, face: H.up }, { go: at(-170, 250), carry: 'cuon' }, { do: 'idle', s: 2, face: H.right, carry: 'cuon' }] } });
        A({ name: 'Quỷ sai áp giải', ring: K.ring(1), look: K.L('foe_quy_sai', 'm', '#3a4a58'), noi: ['Dẫn hồn đi, dẫn hồn về, chân ta cũng sắp thành khói.'], home: at(80, 660), when: () => 'x', plan: { x: [{ go: at(86, 690) }, { do: 'idle', s: 6, face: H.left }, { go: at(86, 520) }, { do: 'idle', s: 5, face: H.left, say: ['Đi sát vào.', 'Đừng khóc nữa, sàn trơn.'], p: 0.5 }, { go: at(430, 470), carry: 'den' }, { do: 'idle', s: 4, face: H.down }] } });
    },

    kinh_cac(K) {
        const { A, at, DI, h: H } = K, am = K.sty === 'am';
        A({ name: am ? 'Quan giữ sổ' : K.sty === 'phat' ? 'Tạng chủ' : 'Trưởng lão giữ các', ring: K.ring(3), look: K.lao(1), vai: 'thu', noi: PO_CAU.thu, home: at(0, 144), when: h => (K.in(h, 5, 22) || am ? 'x' : 'ngu'), plan: { x: [{ go: at(0, 144) }, { do: 'sit', s: 30, rest: 26, face: H.down, carry: 'cuon', say: PO_CAU.thu, p: 0.25 }, { go: at(-212, 86) }, { do: 'work', s: 5, per: 2, face: H.up, carry: 'sach' }, { go: at(-392, 290), carry: 'sach' }, { do: 'work', s: 4, per: 2, face: H.up }], ngu: [{ go: at(0, 144) }, { do: 'sit', s: 60, rest: 26, face: H.down }] } });
        [[-130, 360], [130, 360], [-130, 508], [130, 508]].forEach(([x, y], i) => A({ name: `${K.T.de} đọc sách`, ring: K.ring(0), look: K.de(i), noi: PO_CAU.doc, home: at(x, y), when: h => (i < K.many(4) && (K.in(h, 7.6, 11) || K.in(h, 13, 17.4) || (i % 3 === 0 && K.in(h, 19, 24)) || (i === 1 && h < 4)) ? 'x' : 'di'), plan: { x: () => [{ go: at(x, y) }, { do: 'sit', s: 26 + i * 7, rest: 26, face: H.down, carry: 'sach', say: PO_CAU.doc, p: 0.2 }, { go: at((x < 0 ? -1 : 1) * 392, i < 2 ? 292 : 470), carry: 'sach' }, { do: 'work', s: 3, per: 1.6, face: H.up, carry: 'sach' }], di: DI } }));
        K.them('Người chép sách đêm', K.L('out_scholar', 'm', '#7a8a9a', '#8a8a90'), ['Chép tay chậm, nhưng chữ nào ta cũng gặp mặt.', 'Dầu còn nửa đĩa, còn chép được nửa quyển.'], 20, 5, [{ go: at(130, 360) }, { do: 'sit', s: 34, rest: 26, face: H.down, carry: 'cuon' }, { go: at(212, 88), carry: 'sach' }, { do: 'work', s: 3, per: 1.6, face: H.up }]);
        A({ name: am ? 'Quỷ sai khuân sổ' : `${K.T.de} xếp sách`, ring: K.ring(0), look: K.de(5), noi: ['Cao quá, với không tới, đành xếp thấp.', 'Trả sách mà để ngược gáy là bị ta nhớ mặt.'], home: at(210, 90), when: h => (K.in(h, 6, 20) ? 'x' : 'di'), plan: { x: [{ go: at(212, 88), carry: 'sach' }, { do: 'work', s: 5, per: 1.6, face: H.up, carry: 'sach' }, { go: at(410, 88), carry: 'sach' }, { do: 'work', s: 4, per: 1.6, face: H.up }, { go: at(392, 470) }, { do: 'work', s: 4, per: 1.6, face: H.up }, { go: at(-410, 540) }, { do: 'work', s: 3, per: 1.4, face: H.down }, { go: at(-392, 292), carry: 'sach' }, { do: 'work', s: 4, per: 1.6, face: H.up }], di: DI } });
        K.quet([[0, 440], [-250, 420], [250, 430], [0, 600], [-420, 330]], h => K.in(h, 5, 7.6) || K.in(h, 11, 13) || K.in(h, 17.4, 19)); K.gac([], [[-470, 500], [0, 440], [470, 500], [300, 330], [0, 610], [-300, 330]]);
    },

    trai_duong(K) {
        const { A, at, DI, h: H } = K, T = K.T, bep = (name, look, noi, steps, when) => A({ name, ring: K.ring(0), look, noi, home: steps[0].go, when: when || (h => (K.in(h, 4.6, 20) ? 'x' : 'di')), plan: { x: steps, di: DI } });
        bep(T.bep, K.L(K.sty === 'yeu' ? 'out_tribal' : 'out_peasant', 'm', '#b87a4a'), PO_CAU.bep, [{ go: at(-440, 118) }, { do: 'work', s: 7, per: 0.9, face: H.up, say: PO_CAU.bep, p: 0.35 }, { go: at(-360, 118) }, { do: 'work', s: 7, per: 0.9, face: H.up }, { go: at(-150, 142) }, { do: 'work', s: 6, per: 0.55, face: H.up }]);
        bep('Phụ bếp', K.de(1), ['Thái hành cay mắt chứ ta không khóc.', 'Hôm nay ba trăm bát, tay ta sắp thành muôi.'], [{ go: at(-120, 142) }, { do: 'work', s: 9, per: 0.6, face: H.up }, { go: at(210, 86) }, { do: 'work', s: 3, per: 1.2, face: H.up }, { go: at(400, 96) }, { do: 'work', s: 2, per: 1.2, face: H.up }, { go: at(-280, 122), carry: 'bao' }, { do: 'work', s: 3, per: 1, face: H.up }]);
        A({ name: `${T.de} gánh nước`, ring: K.ring(0), look: K.de(2), noi: ['Hai trăm bậc thang, hai thùng nước. Đó là công phu.', 'Đổ mất nửa thùng dọc đường, đừng nói với ai.'], when: h => (K.in(h, 5, 18.6) ? 'x' : 'di'), plan: { x: [{ go: K.RA }, { do: 'hide', s: 7 }, { go: at(-400, 590), carry: 'ganhnuoc' }, { go: at(-470, 252), carry: 'ganhnuoc', v: 0.8 }, { do: 'work', s: 3, per: 1.4, fx: 'splash', face: H.up }, { go: at(-430, 600) }], di: DI } });
        /* Giờ cơm ngồi kín bàn, ngoài giờ còn một người ăn muộn */
        const cho = []; for (const y of [338, 506]) for (const x of [-232, 232]) for (const d of [-74, 0, 74]) cho.push([x + d, y - 28]);
        const thu = [1, 10, 4, 7, 3, 8, 0, 11, 5, 6, 2, 9];
        for (let i = 0; i < K.many(9); i++) { const [x, y] = cho[thu[i]]; A({ name: i % 4 === 3 ? K.elders[i % 6] : `${T.de} ăn cơm`, ring: K.ring(i % 4 === 3 ? 3 : 0), look: i % 4 === 3 ? K.lao(i) : K.de(i), noi: PO_CAU.an, home: at(x, y), when: h => (PO_BUA(h) || (i === 0 && K.in(h, 13, 14.4)) || (i === 1 && K.in(h, 21, 23)) ? 'an' : 'di'), plan: { an: a => [...(a.fresh ? [{ go: at(-300 + i * 20, 160 + (i % 3) * 16) }, { do: 'idle', s: 1.6, face: H.up }] : []), { go: at(x, y), carry: a.fresh ? 'bat' : null }, { do: 'sit', s: 40, rest: 12, face: H.down, carry: 'bat', say: PO_CAU.an, p: 0.3 }], di: DI } }); }
        A({ name: `${T.de} rửa bát`, ring: K.ring(0), look: K.de(6), noi: ['Phạt rửa bát ba ngày. Đáng lắm.', 'Bát nào liếm sạch ta quý người ấy.'], when: h => (K.in(h, 7.4, 10) || K.in(h, 12.6, 15.4) || K.in(h, 18.8, 21) ? 'x' : 'di'), plan: { x: [{ go: at(-470, 254) }, { do: 'work', s: 9, per: 0.8, fx: 'splash', face: H.up }, { go: at(-232, 412), carry: 'khay' }, { do: 'work', s: 2, per: 1, face: H.up }, { go: at(232, 412), carry: 'khay' }, { do: 'work', s: 2, per: 1, face: H.up }], di: DI } });
        K.quet([[0, 420], [-430, 440], [430, 400], [0, 600]], h => K.in(h, 9.6, 11) || K.in(h, 15, 17) || K.in(h, 20, 21.6)); K.gac([], [[0, 420], [-450, 560], [0, 600], [450, 560], [340, 120]]);
        K.them('Người nhào bột', K.L('out_peasant', 'f', '#b89a7a'), ['Bánh sáng mai nhào từ nửa đêm, ai ăn cũng tưởng tự nó có.', 'Nhào khẽ thôi, bột cũng cần ngủ.'], 21, 5, [{ go: at(-150, 142) }, { do: 'work', s: 12, per: 0.8, face: H.up }, { go: at(400, 96) }, { do: 'work', s: 2, per: 1.2, face: H.up }, { go: at(-280, 122), carry: 'bao' }, { do: 'idle', s: 2, face: H.up }]);
        A({ name: 'Người giữ lửa bếp', look: K.L('out_peasant', 'm', '#8a6a4a', '#b8b8b8'), noi: ['Lửa bếp không được tắt qua đêm, tắt là sáng mai cả núi nhịn.', 'Ăn khuya à? Còn miếng cháy đáy nồi.'], when: h => (K.in(h, 20, 4.6) ? 'x' : 'di'), plan: { x: [{ go: at(-250, 140) }, { do: 'sit', s: 24, face: H.left }, { go: at(-440, 118) }, { do: 'work', s: 4, per: 1.6, face: H.up }], di: DI } });
    },

    dan_phong(K) {
        const { A, at, DI, h: H } = K, phu = K.sty === 'phat' ? 'Dược tăng' : 'Đan đồng', su = K.sty === 'ma' ? 'Độc sư' : K.sty === 'yeu' ? 'Thảo yêu bà' : K.sty === 'phat' ? 'Dược sư' : 'Đan sư';
        A({ name: su, ring: K.ring(3), look: K.lao(2), vai: 'dan', noi: PO_CAU.dan, home: at(0, 330), when: h => (K.in(h, 6, 21) ? 'x' : 'di'), plan: { x: [{ go: at(0, 332) }, { do: 'raise', s: 9, face: H.up, fx: 'qi', say: PO_CAU.dan, p: 0.4 }, { go: at(-126, 270) }, { do: 'idle', s: 3, face: H.right }, { go: at(-330, 88) }, { do: 'work', s: 4, per: 1.6, face: H.up }, { go: at(126, 270), carry: 'khay' }, { do: 'work', s: 2, per: 1.4, face: H.left }], di: DI } });
        for (const s of [-1, 1]) A({ name: `${phu} quạt lửa`, ring: K.ring(0), scale: 0.82, look: K.de(s < 0 ? 0 : 3), noi: ['Quạt nhanh thì khét, quạt chậm thì nguội, quạt vừa thì mỏi tay.', 'Lò bên kia lúc nào cũng cháy đẹp hơn, chẳng hiểu sao.'], home: at(s * 262, 494), when: h => (K.in(h, 6, 11.2) || K.in(h, 13, 18) ? 'x' : 'di'), plan: { x: [{ go: at(s * 256, 494) }, { do: 'work', s: 14, per: 0.8, face: s < 0 ? H.left : H.right }, { do: 'idle', s: 2, face: s < 0 ? H.left : H.right }, { go: at(s * 330, 540) }, { do: 'work', s: 5, per: 1, face: H.up }], di: DI } });
        A({ name: `${phu} nhặt thuốc`, ring: K.ring(0), look: K.de(1), noi: ['Lá này chữa ho, lá này gây ho. Khác nhau mỗi cái cuống.', 'Ai lấy mất ba lạng linh chi của ta?'], home: at(-360, 176), when: h => (K.in(h, 7, 18) ? 'x' : 'di'), plan: { x: [{ go: at(-360, 250) }, { do: 'work', s: 11, per: 0.9, face: H.up }, { go: at(330, 88), carry: 'khay' }, { do: 'work', s: 5, per: 1.4, face: H.up }, { go: at(360, 246), carry: 'khay' }, { do: 'work', s: 6, per: 1.2, face: H.up }], di: DI } });
        A({ name: `${phu} gùi thuốc`, ring: K.ring(0), look: K.de(2), noi: ['Hái từ lúc sương chưa tan đấy, nhẹ tay.'], when: h => (K.in(h, 7, 17) ? 'x' : 'di'), plan: { x: [{ go: K.RA }, { do: 'hide', s: 10 }, { go: at(180, 560), carry: 'sot' }, { go: at(340, 250), carry: 'sot' }, { do: 'work', s: 4, per: 1.2, face: H.up }, { go: at(190, 560) }], di: DI } });
        K.them(`${phu} ngủ gật`, K.de(7), ['Ta không ngủ, ta đang nghe lửa.', 'Hả? Lò nổ à? Chưa à? Tốt.'], 20, 6, [{ go: at(150, 330) }, { do: 'sit', s: 60, face: H.left }]);
        K.them(`${phu} nghiền thuốc`, K.de(8), ['Nghiền tới khi thổi bay được mới thôi.', 'Trăng lên giờ này là vị thuốc ngấm nhất.'], 18, 4, [{ go: at(-360, 250) }, { do: 'work', s: 14, per: 0.7, face: H.up }, { go: at(-330, 88), carry: 'khay' }, { do: 'work', s: 4, per: 1.4, face: H.up }]);
        A({ name: `${phu} canh lò`, ring: K.ring(0), look: K.de(5), noi: ['Đêm nào cũng một mình với cái lò. Quen rồi, nó cũng biết ngáy.', 'Lửa xanh là tốt. Lửa tím thì gọi sư phụ.'], home: at(-100, 330), when: h => (K.in(h, 18, 6) ? 'x' : 'di'), plan: { x: [{ go: at(-104, 330) }, { do: 'sit', s: 20, face: H.right }, { do: 'work', s: 4, per: 1.1, face: H.right }, { go: at(300, 510), carry: 'den' }, { do: 'idle', s: 3, face: H.right, carry: 'den' }, { go: at(-280, 520), carry: 'den' }], di: DI } });
        K.quet([[0, 450], [-240, 340], [240, 350], [0, 550]], h => K.in(h, 5, 7) || K.in(h, 11.2, 13) || K.in(h, 18, 19.6));
    },

    de_tu(K) {
        const { A, at, DI, h: H } = K, T = K.T, cho = []; for (const y of [98, 330]) for (const x of [-322, 322]) for (const d of [-100, 0, 100]) cho.push([x + d + 56, y + 17]);
        const thu = [0, 4, 8, 9, 2, 5, 6, 11], ngu = h => K.in(h, 21, 5);
        for (let i = 0; i < K.many(8); i++) { const [x, y] = cho[thu[i]]; A({ name: i === 0 ? 'Đại sư huynh' : `${T.de} ${['', 'mới nhập môn', 'nội môn', 'trực đêm', 'hay ngủ', 'chăm chỉ', 'hay mơ', 'út'][i]}`, ring: K.ring(i ? 0 : 1), look: K.de(i), scale: i === 7 ? 0.8 : 1, noi: i === 4 ? PO_CAU.ngu : ['Giường bên cạnh ngáy như sấm.', 'Mai tới phiên ta quét sân rồi.', 'Nhà ta ở xa, đêm nào cũng nhớ.', 'Sư huynh bảo chịu khó mười năm sẽ khác.'], home: at(x, y),
            when: h => ((i === 3 ? K.in(h, 7, 14) : ngu(h) || (i === 4 && K.in(h, 9, 16))) ? 'ngu' : i < 3 && K.in(h, 17, 21) ? 'toi' : i === 6 && K.in(h, 11.6, 14) ? 'ngu' : i === 5 && K.in(h, 13, 17) ? 'tu' : i === 2 && K.in(h, 5, 7) ? 'gap' : 'di'),
            plan: { ngu: [{ go: at(x, y) }, { do: 'lie', s: 90, rest: 34, chan: ['#5f8a8c', '#8a6a9a', '#a0604e', '#5a7a4a'][i % 4] }], toi: [{ go: at([-60, 60, 0][i], [262, 262, 318][i]) }, { do: 'sit', s: 22, face: [H.right, H.left, H.up][i], say: ['Kể tiếp đi, rồi con hồ ly ấy ra sao?', 'Ta thua ván này là rửa chân cho cả phòng.', 'Mai thi rồi mà vẫn ngồi đây.'], p: 0.5 }], tu: [{ go: at(0, 420) }, { do: 'sit', s: 40, face: H.down, fx: 'qi' }], gap: [{ go: at(-322, 176) }, { do: 'work', s: 5, per: 1.2, face: H.up }, { go: at(322, 176) }, { do: 'work', s: 5, per: 1.2, face: H.up }, { go: at(322, 402) }, { do: 'work', s: 4, per: 1.2, face: H.up }], di: DI } }); }
        A({ name: `${T.de} trực phòng`, ring: K.ring(0), look: K.de(9), noi: PO_CAU.gap, home: at(-420, 510), when: h => (K.in(h, 6, 19) ? 'x' : 'di'), plan: { x: [{ go: at(-322, 176) }, { do: 'work', s: 5, per: 1.3, face: H.up, say: PO_CAU.gap, p: 0.3 }, { go: at(-400, 516), carry: 'bao' }, { do: 'work', s: 3, per: 1.4, face: H.up }, { go: at(300, 524) }, { do: 'work', s: 7, per: 0.9, fx: 'splash', face: H.up }, { go: at(322, 402), carry: 'bao' }, { do: 'work', s: 4, per: 1.3, face: H.up }], di: DI } });
        K.them(`${T.de} vá áo`, K.de(11), ['Áo rách thì vá. Vá nhiều thành áo mới.', 'Kim đâm vào tay còn đau hơn trúng kiếm.'], 14, 21, [{ go: at(150, 372) }, { do: 'sit', s: 30, face: H.left }]);
        A({ name: `${T.de} mài kiếm`, ring: K.ring(0), look: K.de(10), noi: ['Kiếm cùn thì mài. Người cùn thì đọc sách.', 'Thanh này của sư tổ, ta chỉ được lau.'], when: h => (K.in(h, 7, 11) || K.in(h, 14, 17.4) ? 'x' : 'di'), plan: { x: [{ go: at(-40, 90) }, { do: 'work', s: 8, per: 0.7, face: H.up }, { go: at(90, 180) }, { do: 'sit', s: 9, face: H.down }], di: DI } });
        K.quet([[0, 380], [-180, 420], [180, 430], [0, 540]], h => K.in(h, 6, 8) || K.in(h, 16, 18)); A({ name: 'Sư huynh tuần phòng', ring: K.ring(1), look: K.de(0), noi: ['Ngủ đi, còn thức là mai gánh nước.', 'Đếm đủ người rồi mới dám đi nằm.'], when: h => (ngu(h) ? 'x' : 'di'), plan: { x: [{ go: at(0, 470), carry: 'den' }, { do: 'idle', s: 5, face: H.up, carry: 'den' }, { go: at(-170, 250), carry: 'den' }, { do: 'idle', s: 4, face: H.left, carry: 'den' }, { go: at(170, 250), carry: 'den' }, { do: 'idle', s: 4, face: H.right, carry: 'den' }, { go: K.RA }, { do: 'hide', s: 12 }], di: DI } });
    },

    khach_diem(K) {
        const { A, at, DI, h: H } = K, am = K.sty === 'am';
        A({ name: 'Chưởng quỹ', look: K.dan(0, 'm', '#7a4a6a', 'out_court'), vai: 'chuquay', noi: ['Khách quan nghỉ chân hay ở lâu? Trả trước rẻ hơn.', 'Phòng số chín thì không cho thuê, đừng hỏi vì sao.', 'Phòng tĩnh thất trên lầu, đóng cửa là không nghe tiếng chợ.'], home: at(-330, 74), when: h => (K.in(h, 5, 23) ? 'x' : 'ngu'), plan: { x: [{ go: at(-360, 74) }, { do: 'work', s: 9, per: 0.6, face: H.down }, { go: at(-280, 74) }, { do: 'idle', s: 7, face: H.down, say: ['Mời vào, mời vào.', 'Bàn trong góc còn trống đấy.'], p: 0.5 }], ngu: [{ go: at(-360, 74) }, { do: 'sit', s: 60, face: H.down }] } });
        const ban = [[-60, 240], [170, 240], [-300, 410], [-60, 440], [190, 440], [390, 350]];
        for (let i = 0; i < 2; i++) A({ name: 'Tiểu nhị', look: K.dan(i + 1, i ? 'f' : 'm', i ? '#6a8a9a' : '#9a7a4a', 'out_peasant'), noi: ['Có ngay, có ngay!', 'Khách quan cẩn thận, trà nóng.', 'Ta chạy một ngày bằng người khác đi ba thành.'], when: h => (K.in(h, 6 + i, 22 + i) ? 'x' : 'di'), plan: { x: () => { const [x, y] = ban[Math.floor(Math.random() * 6)], [u, v] = ban[Math.floor(Math.random() * 6)]; return [{ go: at(-210 + i * 24, 172) }, { do: 'idle', s: 1.6, face: H.left }, { go: at(x, y + 48), carry: 'khay', v: 1.4 }, { do: 'work', s: 1.6, per: 1.6, face: H.up, say: ['Của khách quan đây!', 'Mời dùng.'], p: 0.5 }, { go: at(u, v + 48), v: 1.3 }, { do: 'work', s: 3, per: 0.8, face: H.up }]; }, di: DI } });
        K.them(am ? 'Hồn chờ sáng' : 'Khách không ngủ được', am ? K.L('out_wraith', 'm', '#a8b8c8') : K.dan(3, 'm', '#5a6a7a', 'out_martial'), ['Phòng bên cứ có tiếng bước chân, mà phòng bên không có ai.', 'Đường còn xa, nằm xuống là nghĩ tới nhà.'], 22, 6, [{ go: at(-130, 247) }, { do: 'sit', s: 40, rest: 22, face: H.right, carry: 'bat' }], am ? { alpha: 0.75 } : {});
        K.them('Người gác đêm', K.dan(5, 'm', '#4a4a5a', 'out_peasant'), ['Canh ba rồi, khách quan chưa nghỉ à?', 'Cửa đã cài, chó đã thả.'], 21, 6, [{ go: at(0, 580), carry: 'den' }, { do: 'idle', s: 5, face: H.up, carry: 'den' }, { go: at(280, 200), carry: 'den' }, { do: 'idle', s: 4, face: H.right, carry: 'den' }, { go: at(-380, 330), carry: 'den' }]);
        const khach = [['Lái buôn', 'm', '#8a6a3a', 'out_scholar'], ['Kiếm khách', 'm', '#4a5a72', 'out_martial'], ['Nữ hiệp', 'f', '#a84a5a', 'out_martial'], ['Thư sinh lỡ đường', 'm', '#9ab0c0', 'out_scholar'], ['Lão đạo sĩ', 'm', '#6a7a5a', 'out_dao'], ['Bà cụ thăm con', 'f', '#7a6a72', 'out_peasant']];
        khach.slice(0, K.many(6)).forEach(([name, b, c, o], i) => { const [bx, by] = ban[i], s = i % 2 ? 1 : -1, muon = i % 3 === 1; A({ name: am ? `Hồn ${name.toLowerCase()}` : name, alpha: am ? 0.75 : 1, look: am ? K.L('out_wraith', b, c) : K.dan(i, b, c, o), noi: PO_TIN[K.sty] || PO_TIN.dan, vai: 'khach', home: at(bx + s * 70, by + 7), when: h => (K.in(h, 6 + i * 0.3, 9) || K.in(h, 11, 13.6 + i * 0.2) || K.in(h, 17 + i * 0.3, muon ? 25 % 24 : 21.5) ? 'x' : 'di'), plan: { x: [{ go: at(bx + s * 70, by + 7) }, { do: 'sit', s: 24, rest: 22, face: s < 0 ? H.right : H.left, carry: i % 2 ? 'bat' : null, say: PO_TIN[K.sty] || PO_TIN.dan, p: 0.25 }], di: i % 2 ? DI : [{ go: at(330, 140) }, { do: 'hide', s: 40 }] } }); });
        K.quet([[60, 340], [-190, 330], [280, 440], [0, 560]], h => K.in(h, 9, 11) || K.in(h, 14, 17) || K.in(h, 23, 6));
    },

    tuu_lau(K) {
        const { A, at, DI, h: H } = K, am = K.sty === 'am', mb = K.N.loc.id === 'manh_ba';
        A({ name: mb ? 'Người múc canh' : 'Chủ quán', look: K.dan(1, 'f', '#a8505a', 'out_court'), vai: 'chuquay', noi: mb ? ['Uống hết thì quên hết. Uống nửa bát thì quên phần đau.', 'Không ép. Ai chưa muốn quên thì ngồi đợi.'] : ['Rượu ủ mười năm, uống một chén nói thật ba câu.', 'Say thì ngủ ở góc kia, đừng ngủ trên bàn.'], home: at(-350, 76), when: h => (K.in(h, 6, 2) ? 'x' : 'di'), plan: { x: [{ go: at(-380, 76) }, { do: 'work', s: 6, per: 1, face: H.down }, { go: at(-300, 76) }, { do: 'work', s: 5, per: 1.4, face: H.up }, { do: 'idle', s: 4, face: H.down, say: mb ? 'Người tiếp theo, cầm bát cho chắc.' : 'Khách tới, rót rượu!', p: 0.4 }], di: DI } });
        A({ name: 'Cầm nương', look: K.L('out_tien', 'f', am ? '#8ab0b8' : '#d0a0b8'), noi: ['Khúc này tên là Cố Hương. Ai nghe cũng bảo giống làng mình.', 'Đàn đứt một dây, còn sáu dây vẫn kể được chuyện.'], home: at(200, 110), when: h => (K.in(h, 11, 14) || K.in(h, 17, 24) ? 'x' : 'di'), plan: { x: [{ go: at(200, 112) }, { do: 'sit', s: 40, face: H.down }], di: DI } });
        A({ name: 'Người kể chuyện', look: K.dan(4, 'm', '#5a6a8a', 'out_scholar'), noi: ['Muốn biết sau ra sao, chờ hồi sau sẽ rõ.', 'Chuyện thật kể không ai tin, nên ta phải thêm con rồng.'], home: at(110, 210), when: h => (K.in(h, 14, 17) || K.in(h, 8, 11) ? 'x' : 'di'), plan: { x: [{ go: at(120, 214) }, { do: 'idle', s: 7, face: H.down, p: 1, say: ['Lại nói vị kiếm khách ấy, một mình đứng trước vạn quân...', 'Bấy giờ trời đang trong, bỗng có tiếng chuông!', 'Con hồ ly quay đầu lại, hỏi đúng một câu.'] }, { do: 'raise', s: 2, face: H.down }, { go: at(250, 214) }, { do: 'work', s: 3, per: 1, face: H.down }], di: DI } });
        const ban = [[-110, 250], [-320, 330], [-170, 460], [150, 400], [360, 320], [350, 500]], ten = ['Tửu khách', 'Thợ săn', 'Hiệp khách say', 'Lái đò', 'Tán tu', 'Phu khuân vác', 'Thương nhân'];
        for (let i = 0; i < K.many(7); i++) { const [bx, by] = ban[i % 6], s = i % 2 ? 1 : -1, S = i === 6 ? 1 : s, say = i === 2; A({ name: am ? `Hồn ${ten[i].toLowerCase()}` : ten[i], alpha: am ? 0.75 : 1, look: am ? K.L('out_wraith', i % 3 ? 'm' : 'f', '#b0c0c8') : K.dan(i, i === 4 ? 'f' : 'm', ['#8a5a3a', '#5a6a42', '#7a4a5a', '#4a6a7a', '#6a5a8a', '#9a7a4a', '#a88a4a'][i], ['out_martial', 'out_tribal', 'out_brawler', 'out_peasant', 'out_dao', 'job_ren', 'out_scholar'][i]), vai: 'khach', noi: PO_TIN[K.sty] || PO_TIN.dan, home: at(bx + S * 70, by + 7), when: h => (K.in(h, 11, 13.5) || K.in(h, 17 + i * 0.25, 23.4) ? 'x' : i < 3 && K.in(h, 8, 17) ? 'x' : say && K.in(h, 23.4, 6) ? 'say' : 'di'), plan: { x: () => [{ go: at(bx + S * 70, by + 7) }, { do: 'sit', s: 18 + i * 3, rest: 22, face: S < 0 ? H.right : H.left, carry: 'bat', say: PO_TIN[K.sty] || PO_TIN.dan, p: 0.3 }, ...(i % 3 === 0 ? [{ go: at(-270, 172) }, { do: 'raise', s: 1.4, face: H.up, say: ['Thêm một vò nữa!', 'Ghi sổ nhé!'], p: 0.7 }] : [])], say: [{ go: at(-330, 540) }, { do: 'lie', s: 80 }], di: DI } }); }
        K.them('Người dọn quán', K.dan(6, 'f', '#7a6a5a', 'out_peasant'), ['Say mà không vỡ chén là khách quý.', 'Đêm nào cũng nhặt được một chiếc giày.'], 23.4, 8, [{ go: at(-110, 298) }, { do: 'work', s: 5, per: 1, face: H.up }, { go: at(150, 448), carry: 'khay' }, { do: 'work', s: 5, per: 1, face: H.up }, { go: at(350, 548) }, { do: 'work', s: 5, per: 1, face: H.up }]);
        K.them(am ? 'Hồn ngồi lại' : 'Người đợi bạn', am ? K.L('out_wraith', 'm', '#98a8b8') : K.dan(8, 'm', '#5a5a6a', 'out_dao'), ['Hẹn nhau ở đây, nó trễ mười hai năm rồi.', 'Ta gọi hai chén. Chén kia đừng dọn.'], 23, 9, [{ go: at(80, 407) }, { do: 'sit', s: 50, rest: 22, face: H.right, carry: 'bat' }], am ? { alpha: 0.75 } : {});
        A({ name: 'Tiểu nhị', look: K.dan(2, 'm', '#9a7a4a', 'out_peasant'), noi: ['Bàn ba một đĩa thịt bò, bàn năm một cái tát.', 'Có ngay!'], when: h => (K.in(h, 7, 24) ? 'x' : 'di'), plan: { x: () => { const [x, y] = ban[Math.floor(Math.random() * 6)]; return [{ go: at(-240, 176) }, { do: 'idle', s: 1.4, face: H.left }, { go: at(x, y + 48), carry: 'khay', v: 1.4 }, { do: 'work', s: 1.6, per: 1.6, face: H.up, say: 'Rượu tới!', p: 0.4 }]; }, di: DI } });
        K.quet([[0, 330], [-220, 400], [250, 450], [0, 560]], h => K.in(h, 6, 8) || K.in(h, 0, 2));
    },

    duoc_pho(K) {
        const { A, at, DI, RA, h: H } = K;
        A({ name: 'Chủ tiệm thuốc', look: K.dan(5, 'm', '#5a7a5a', 'out_scholar'), vai: 'chuquay', noi: ['Thuốc tốt không đắng, là người bệnh bảo thế để ta vui.', 'Mua linh dược thì xem mùi, đừng xem lời ta nói.', 'Đứt tay hay đứt ruột? Hai giá khác nhau.'], home: at(0, 128), when: h => (K.in(h, 6, 20) ? 'x' : 'di'), plan: { x: [{ go: at(-40, 128) }, { do: 'work', s: 7, per: 1.1, face: H.down }, { go: at(-230, 86) }, { do: 'work', s: 5, per: 1.4, face: H.up }, { go: at(50, 128), carry: 'khay' }, { do: 'idle', s: 5, face: H.down, say: ['Lạng này cân dư đấy.', 'Sắc ba bát còn một bát.'], p: 0.5 }], di: DI } });
        const Q = K.N.queue(i => [...at([150, 104, 60, 60][i] ?? 60, [386, 420, 466, 516][i] ?? 530), i ? H.right : H.right], 7, () => NhipSong.say(lang, NhipSong.pick(['Lè lưỡi ra xem nào.', 'Mạch này là mạch của người thức khuya.', 'Không sao. Về ngủ một giấc.', 'Bớt giận, giận là một vị thuốc độc.']), true));
        const lang = A({ name: 'Thầy lang', look: K.dan(0, 'm', '#8a7a5a', 'out_dao', '#e0dcd4'), noi: ['Bệnh ở thân thì ta chữa. Bệnh ở lòng thì ngồi xuống kể.', 'Đưa tay đây. Ngươi tu hành quá sức rồi, nghỉ đi.'], home: at(230, 360), when: h => (K.in(h, 7, 18) ? 'x' : 'di'), plan: { x: [{ go: at(230, 360) }, { do: 'sit', s: 40, rest: 26, face: H.left }], di: DI } });
        [['Bà cụ đau lưng', 'f', '#8a7a82', '#d8d4cc'], ['Thợ săn bị cắn', 'm', '#6a5a3a'], ['Mẹ bế con sốt', 'f', '#b07a6a', '#1b1b22', 'job_be'], ['Tán tu ho khan', 'm', '#5a7a8a']].slice(0, K.many(4)).forEach(([name, b, c, hair, o], i) => A({ name, look: K.dan(i + 3, b, c, o || 'out_peasant', hair), noi: ['Đợi từ sáng, thầy xem kỹ lắm.', 'Uống ba thang rồi, đỡ được hai phần.', 'Nghe nói thầy lang này từng chữa cho cả yêu quái.'], when: h => (K.in(h, 7.2, 17.6) ? 'x' : 'di'), plan: { x: () => [{ go: RA }, { do: 'hide', s: 2 + i * 7 }, { go: at(0, 520) }, { q: Q }, { go: at(20, 236) }, { do: 'idle', s: 3, face: H.up }, { go: at(0, 520), carry: 'bao' }], di: DI } }));
        A({ name: 'Dược đồng', scale: 0.8, look: K.dan(2, 'm', '#7fa46a', 'out_peasant'), noi: ['Giã thuốc từ sáng, tay ta tự giã một mình được rồi.', 'Đừng sờ! Lá đó ngứa ba ngày.'], home: at(-240, 420), when: h => (K.in(h, 6, 19) ? 'x' : 'di'), plan: { x: [{ go: at(-240, 424) }, { do: 'work', s: 11, per: 0.6, face: H.up }, { go: at(-346, 256), carry: 'khay' }, { do: 'work', s: 5, per: 1.2, face: H.up }, { go: at(300, 256), carry: 'khay' }, { do: 'work', s: 5, per: 1.2, face: H.up }], di: DI } });
        A({ name: 'Người trông tiệm', look: K.dan(6, 'f', '#6a7a8a', 'out_peasant'), noi: ['Đêm có người gõ cửa là phải mở. Bệnh không chọn giờ.'], home: at(0, 128), when: h => (K.in(h, 19, 6.4) ? 'x' : 'di'), plan: { x: [{ go: at(0, 128) }, { do: 'idle', s: 24, face: H.down }, { go: at(-230, 86), carry: 'den' }, { do: 'work', s: 4, per: 1.4, face: H.up }, { go: at(230, 86), carry: 'den' }, { do: 'work', s: 4, per: 1.4, face: H.up }], di: DI } });
        K.them('Người bệnh nằm lại', K.dan(9, 'm', '#8a8a7a', 'out_scholar'), ['Thầy bảo qua đêm nay là đỡ.', 'Mùi thuốc ở đây dễ ngủ thật.'], 19, 6.6, [{ go: at(-38, 434) }, { do: 'lie', s: 80, chan: '#6a7a6a' }]);
        K.them('Người sắc thuốc', K.dan(10, 'f', '#8a6a5a', 'out_peasant'), ['Ba bát còn một bát, rời mắt là cháy.', 'Khói này xông mũi tốt lắm.'], 18, 5, [{ go: at(104, 96) }, { do: 'work', s: 9, per: 1.3, face: H.up }, { go: at(-20, 380), carry: 'bat' }, { do: 'idle', s: 4, face: H.left }]);
        A({ name: 'Người thái thuốc', look: K.dan(7, 'm', '#7a6a52', 'out_peasant'), noi: ['Thái mỏng thì ngấm, thái dày thì phí.'], when: h => (K.in(h, 19, 23) ? 'x' : 'di'), plan: { x: [{ go: at(-240, 424) }, { do: 'work', s: 14, per: 0.7, face: H.up }], di: DI } }); K.quet([[0, 330], [-120, 460], [160, 500]], h => K.in(h, 5, 7) || K.in(h, 18, 20) || K.in(h, 23, 1));
    },

    tiem_ren(K) {
        const { A, at, DI, h: H } = K, lam = h => K.in(h, 6.5, 11.4) || K.in(h, 13, 19), chinh = K.N.loc.world !== 'pham';
        A({ name: 'Thợ rèn cả', ring: chinh ? K.ring(1) : undefined, look: K.L('job_ren', 'm', '#7a4a30'), vai: 'chuquay', noi: ['Sắt không biết nói dối. Gõ sai một búa là nó kêu lên ngay.', 'Đồ rẻ có, đồ tốt có, đồ vừa rẻ vừa tốt thì sang tiệm khác.', 'Đứng xa ra, tia lửa không nhận người quen.'], home: at(-168, 236), when: h => (lam(h) ? 'x' : 'di'), plan: { x: [{ go: at(-166, 238) }, { do: 'work', s: 11, per: 0.95, fx: 'forge', face: H.right }, { go: at(-256, 134) }, { do: 'work', s: 3, per: 1.4, face: H.up }, { go: at(-282, 268) }, { do: 'work', s: 3, per: 1.6, fx: 'splash', face: H.left }], di: DI } });
        A({ name: 'Thợ bạn', look: K.L('job_ren', 'm', '#5a5a68'), noi: ['Hai búa thay nhau, lệch nhịp là vỡ đe.', 'Trưa nay ăn gì nhỉ?'], home: at(84, 308), when: h => (lam(h) ? 'x' : 'di'), plan: { x: [{ go: at(84, 310) }, { do: 'work', s: 13, per: 1.1, fx: 'forge', face: H.right }, { go: at(120, 92) }, { do: 'work', s: 4, per: 1.4, face: H.up }], di: DI } });
        A({ name: 'Học việc kéo bễ', scale: 0.84, look: K.dan(2, 'm', '#8a6a4a', 'out_peasant'), noi: ['Kéo một vạn lần thì được cầm búa. Ta mới kéo chín nghìn.', 'Nóng muốn chảy ra luôn.'], home: at(-104, 124), when: h => (lam(h) ? 'x' : 'ngu'), plan: { x: [{ go: at(-108, 126) }, { do: 'work', s: 16, per: 0.8, face: H.left }, { go: at(-330, 540), carry: 'bao' }, { do: 'idle', s: 1.6, face: H.up }, { go: at(-108, 126), carry: 'bao' }], ngu: [{ go: at(-138, 478) }, { do: 'lie', s: 80 }] } });
        A({ name: 'Khách chờ lấy kiếm', look: K.dan(1, 'm', '#4a5a72', 'out_martial'), noi: ['Hẹn hôm qua, nay lại hẹn mai. Nhưng kiếm ông ấy rèn thì đáng đợi.', 'Ta nghe tiếng búa là đoán được lưỡi mấy tấc.'], when: h => (K.in(h, 9, 11) || K.in(h, 14, 18) ? 'x' : 'di'), plan: { x: [{ go: at(250, 488) }, { do: 'idle', s: 9, face: H.up }, { go: at(128, 92) }, { do: 'idle', s: 7, face: H.up }, { go: at(40, 370) }, { do: 'idle', s: 6, face: H.up }], di: DI } });
        A({ name: 'Bà chủ tiệm rèn', look: K.dan(3, 'f', '#9a5a4a', 'out_peasant'), noi: ['Trả tiền ở đây. Ông ấy gõ giỏi chứ đếm thì kém.', 'Dao thái rau cũng nhận, đừng ngại.'], home: at(260, 392), when: h => (K.in(h, 7, 20) ? 'x' : 'di'), plan: { x: [{ go: at(230, 392) }, { do: 'work', s: 7, per: 0.7, face: H.down }, { go: at(300, 90) }, { do: 'work', s: 4, per: 1.2, face: H.up }, { go: at(300, 392) }, { do: 'idle', s: 5, face: H.down }], di: DI } });
        K.them('Thợ mài đêm', K.L('job_ren', 'm', '#6a5a72'), ['Mài ban đêm mới nghe được tiếng thép.', 'Sáng mai khách tới lấy rồi, còn ba thanh.'], 20, 4, [{ go: at(-330, 268) }, { do: 'work', s: 9, per: 1.4, fx: 'splash', face: H.up }, { go: at(320, 92) }, { do: 'idle', s: 4, face: H.up }]);
        A({ name: 'Người giữ lò', look: K.dan(4, 'm', '#6a5a4a', 'out_peasant', '#b8b8b8'), noi: ['Lò nguội hẳn thì mất nửa ngày mới nóng lại, nên phải có kẻ mất ngủ.'], when: h => (K.in(h, 19, 6.5) ? 'x' : 'di'), plan: { x: [{ go: at(-226, 140) }, { do: 'work', s: 4, per: 1.6, face: H.up }, { go: at(-60, 160) }, { do: 'sit', s: 22, face: H.left }, { go: at(128, 92), carry: 'den' }, { do: 'idle', s: 4, face: H.up, carry: 'den' }], di: DI } }); K.quet([[0, 400], [-180, 340], [60, 500]], h => K.in(h, 11.4, 13) || K.in(h, 19, 21));
    },

    /* Binh phòng: ba ca thay nhau, lúc nào cũng có người ngủ, người lau giáp, người bàn sa bàn */
    binh_phong(K) {
        const { A, at, DI, h: H } = K, mo = K.N.loc.id === 'tien_khoang', tl = K.sty === 'ma', ten = mo ? 'Giám binh' : tl ? 'Tu La binh' : 'Thiên binh', linh = tl ? 'foe_a_tu_la' : 'foe_thien_binh', ao = mo ? '#6a5a4a' : '#5a80b8';
        const giuong = [[-390, 128], [390, 128], [-390, 306], [390, 306], [-390, 484], [390, 484]], ca = (h, i) => (Math.floor(h / 8) + i) % 3;
        A({ name: mo ? 'Đốc công' : tl ? 'Tu La tướng' : 'Thiên tướng', ring: K.ring(3), look: K.L(tl ? linh : 'foe_kim_giap', 'm', '#d2a040'), vai: 'chu', noi: mo ? ['Khoán hôm nay chưa đủ, đừng có đứng đây.', 'Ai cho ngươi vào trại?'] : ['Giặc chưa thấy, nhưng gió đổi mùi rồi.', 'Sa bàn này đúng tới từng gò đất. Chỉ có lòng quân là không nặn được.'], home: at(0, 258), when: h => (K.in(h, 5, 22) ? 'x' : 'di'), plan: { x: [{ go: at(-20, 256) }, { do: 'idle', s: 8, face: H.down, say: mo ? ['Ca sau xuống sớm nửa canh.', 'Đếm lại xiềng.'] : ['Cánh trái lùi về gò này.', 'Đổi hiệu lệnh đêm nay.'], p: 0.5 }, { do: 'work', s: 3, per: 1.4, face: H.down }, { go: at(-96, 92) }, { do: 'idle', s: 4, face: H.up }, { go: at(150, 360) }, { do: 'idle', s: 4, face: H.left }], di: DI } });
        for (let i = 0; i < K.many(9); i++) { const [bx, by] = giuong[i % 6], tren = i >= 6, lau = [[-96, 92], [96, 92], [-120, 524], [130, 524], [-200, 300], [200, 300]][i % 6]; A({ name: ten, ring: K.ring(i % 3 === 0 ? 1 : 0), look: K.L(linh, 'm', ao), noi: mo ? ['Bọn nô ấy có đứa còn hát được. Lạ thật.', 'Ta cũng muốn về nhà chứ bộ.', 'Đừng nói với đốc công là ta cho nó nước.'] : ['Gác cổng trời oai thật, chỉ có điều gió lạnh.', 'Ca đêm được thêm bát canh.', 'Đánh nhau thì không sợ, sợ nhất là điểm danh.'], home: at(bx + 32, by + 14),
            when: h => (ca(h, i) === 0 ? 'ngu' : ca(h, i) === 1 ? 'di' : 'truc'), plan: { ngu: [{ go: at(bx + 32, by + 14) }, { do: 'lie', s: 90, rest: tren ? 106 : 26, chan: tren ? '#5a80a8' : '#94584a' }], truc: () => [{ go: at(lau[0], lau[1]) }, { do: 'work', s: 7 + i, per: i % 6 < 2 ? 1.1 : 0.8, face: i % 6 > 3 ? (i % 2 ? H.left : H.right) : H.up }, ...(i % 3 === 0 ? [{ go: at(i % 2 ? 130 : -130, 340) }, { do: 'idle', s: 6, face: i % 2 ? H.left : H.right }] : [{ go: at((i % 2 ? 1 : -1) * 190, 477) }, { do: 'sit', s: 10, rest: 0, face: i % 2 ? H.left : H.right, carry: 'bat' }])], di: DI } }); }
        K.quet([[0, 420], [-230, 520], [240, 420], [0, 600]], h => K.in(h, 9, 11) || K.in(h, 16, 18), mo ? 'Tiên nô quét trại' : null, mo ? K.L('job_quet', 'f', '#7d7468', '#33291f', '#4a433c', '#5a4a3a') : null);
    },

    /* Lán tiên nô: ba ca, ca nghỉ nằm trên chiếu rách; có người đếm ngày, người giữ lửa, người chăm kẻ ốm */
    lan_no(K) {
        const { A, at, DI, h: H } = K, no = (b, i) => K.L('job_mo', b, ['#7d7468', '#6d6a62', '#857866'][i % 3], ['#33291f', '#8a8a86', '#241c18'][i % 3], '#4a433c', '#5a4a3a', { skin: '#d8a47c' });
        const chieu = [[-310, 106], [-150, 100], [130, 104], [296, 98], [-320, 236], [312, 232], [-310, 366], [308, 362]], ca = (h, i) => (Math.floor(h / 8) + i) % 3;
        const noi = [['Tên à? Lâu rồi không ai gọi, để ta nhớ xem.', 'Ngủ được là lãi.'], ['Đừng uống nước ở vách phía đông, đắng.', 'Ca đêm lạnh, mượn ngươi cái chiếu nhé.'], ['Con ta chắc lớn rồi. Chắc cao hơn ta rồi.'], ['Nói khẽ thôi, bên ngoài có giáp sắt.', 'Một ngày nào đó cửa sẽ mở từ phía trong.']];
        chieu.slice(0, K.many(8)).forEach(([x, y], i) => A({ name: `Số ${[305, 118, 77, 261, 340, 92, 188, 214][i]}`, look: no(i % 3 === 1 ? 'f' : 'm', i), chain: 1, pace: 0.8, noi: noi[i % 4], home: at(x + 58, y + 4), when: h => (ca(h, i) === 0 || (ca(h, i) === 2 && h % 8 > 4) ? 'ngu' : ca(h, i) === 1 ? 'di' : 'nghi'),
            plan: { ngu: [{ go: at(x + 58, y + 4) }, { do: 'lie', s: 100, chan: '#5b5048' }], nghi: () => [{ go: at([-54, 58, -74, 78, -40, 46, 0, 90][i], [262, 262, 300, 306, 330, 330, 340, 350][i]) }, { do: 'sit', s: 16 + i * 2, face: H.up, carry: i % 2 ? 'bat' : null, say: ['Lửa ấm thật.', 'Phần của ta chia cho thằng nhỏ đi.', 'Hôm nay sập một đoạn, may mà kịp chạy.'], p: 0.3 }, { go: at(x + 58, y + 4) }, { do: 'sit', s: 8, face: H.down }], di: DI } }));
        A({ name: 'Người đếm ngày', look: no('m', 1), chain: 1, pace: 0.7, noi: ['Hôm nay là vạch thứ mười một nghìn không trăm lẻ sáu. Ta đếm hộ cả người đã đi.', 'Vạch chéo là ngày có người mới tới. Vạch dài là ngày có người không về.'], home: at(40, 40), when: () => 'x', plan: { x: [{ go: at(50, 38) }, { do: 'work', s: 5, per: 2.2, face: H.up }, { do: 'idle', s: 6, face: H.up }, { go: at(-200, 38) }, { do: 'idle', s: 8, face: H.up, say: 'Chỗ này là năm có tuyết rơi trong hầm.', p: 0.3 }, { go: at(-30, 300) }, { do: 'sit', s: 14, face: H.up }] } });
        A({ name: 'Người giữ bếp lửa', look: no('f', 0), chain: 1, noi: ['Cháo loãng, nhưng ai cũng có phần.', 'Củi này là gỗ chống hầm gãy, đừng nói ra.'], home: at(-60, 236), when: () => 'x', plan: { x: [{ go: at(-58, 240) }, { do: 'work', s: 8, per: 1.5, face: H.right }, { go: at(70, 250), carry: 'bat' }, { do: 'work', s: 2, per: 1, face: H.right }, { go: at(264, 260), carry: 'bat' }, { do: 'bow', s: 5, face: H.right, say: 'Uống một ngụm đi, còn nóng.', p: 0.6 }] } });
        A({ name: 'Giám binh canh lán', ring: 9, look: K.L('foe_thien_binh', 'm', '#5a80b8'), noi: ['Ngủ đi. Còn ồn là cắt nước.', 'Ta không thấy gì hết. Hiểu chưa?'], when: h => (h % 8 < 1.4 || h % 8 > 6.8 ? 'x' : 'di'), plan: { x: [{ go: at(90, 500) }, { do: 'idle', s: 5, face: H.up, say: ['Tới ca! Dậy hết!', 'Điểm số!'], p: 0.8 }, { go: at(-110, 440) }, { do: 'idle', s: 4, face: H.up }], di: DI } });
    }
};

NhipSong.makers.push(N => {
    const room = N.room, hall = room?.hall; if (!hall || !PO_NGUOI[hall.kieu]) return;
    const loc = N.loc, sty = poNguoiSty(hall.sty), k = PO_XUNG[sty] ? sty : 'chinh', T = PO_XUNG[k], R = room.R, at = (x, y) => [room.cx + x, room.fy + y], RA = at(0, R.h + 58), DI = [{ go: RA, v: 1.15 }, { do: 'hide', s: 40 }], L = N.look, ao = PO_AO[loc.path] || { thien: '#9ab6cc', yeu: '#7a6238', ma: '#4a2030', am: '#4a6a72', phat: '#d8952c' }[sty] || '#8fa8c0';
    /* Màu áo cùng tông nhưng mỗi người lệch một chút */
    const lech = (c, i) => `#${[1, 3, 5].map((q, j) => Math.max(20, Math.min(245, parseInt(c.slice(q, q + 2), 16) + ((i * 37 + j * 13) % 5 - 2) * 11)).toString(16).padStart(2, '0')).join('')}`, toc = i => ['#1b1b22', '#2a1c16', '#22202c', '#3a2a20'][i % 4];
    const npc = (LOCATION_NPCS[loc.id] || []).filter(q => !(typeof npcGone === 'function' && npcGone(q, loc.id))).map(q => NPCS[q]).find(q => q && PO_CHU.test(q.title || ''));
    /* Người mang binh khí mà lau bàn, xếp sách thì lúi húi tay không, không rút kiếm ra */
    const tayKhong = o => { if (/^(job_|out_peasant|foe_nguc_tot)/.test(o.look.sprite)) return o.plan; const doi = l => l.map(q => (q.do === 'work' ? { ...q, do: 'tend' } : q)); return Object.fromEntries(Object.entries(o.plan).map(([q, l]) => [q, typeof l === 'function' ? a => doi(l(a)) : doi(l)])); };
    const K = {
        N, T, sty, k, at, RA, DI, ao, L, in: N.within, many: N.many, A: o => N.actor({ home: RA, ...o, plan: tayKhong(o) }), h: { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }, chuVang: poChu(loc.id) ? '' : npc?.name || '', trong: !!poChu(loc.id) || loc.id === 'tu_tieu', elders: T.lao,
        ring: n => Math.min(31, Math.max(0, (loc.minR || 0) + n)), cau: q => PO_CAU[q][k] || PO_CAU[q].chinh,
        de: i => { const b = i % 3 === 1 ? 'f' : 'm'; return sty === 'phat' ? L('out_phat', b, lech('#c8862c', i), '#2a2420') : sty === 'ma' ? L('out_ma', b, lech(ao, i), toc(i), '#c23a34') : sty === 'yeu' ? L('out_tribal', b, lech(ao, i), ['#5a3a20', '#c8a068', '#2a2420', '#8a4a2a'][i % 4]) : sty === 'am' ? (i % 2 ? L('foe_quy_sai', 'm', '#3a4a58') : L('out_wraith', b, lech('#5a7a82', i), '#2a3a42')) : L(i % 4 === 2 ? 'out_martial' : 'out_dao', b, lech(ao, i), toc(i)); },
        lao: i => { const b = i % 3 === 2 ? 'f' : 'm', bac = ['#dcdcd8', '#8a8a90', '#c8c4bc', '#1b1b22'][i % 4]; return sty === 'phat' ? L('out_kasaya', b, lech('#b8542c', i), '#d8d4cc') : sty === 'ma' ? L(i % 2 ? 'out_ma' : 'out_armor', b, lech('#5a1c28', i), bac, '#c23a34') : sty === 'yeu' ? L('out_tribal', b, lech('#8a5a2c', i), bac, '#d8c070') : sty === 'am' ? L('out_court', b, lech('#34505a', i), bac, '#9fd8c8') : L(sty === 'thien' ? 'out_tien' : 'out_court', b, lech(ao, i + 2), bac, '#e2c878'); },
        dan: (i, b, c, o = 'out_peasant', hair) => (sty === 'yeu' ? L('out_tribal', b, c, hair || toc(i)) : sty === 'ma' ? L(o === 'job_ren' ? o : i % 2 ? 'foe_a_tu_la' : 'out_ma', b, c, hair || toc(i)) : NhipSong.khach(L(o, b, c, hair || toc(i)))),
        /* Người chỉ có mặt trong khoảng giờ a..b */
        them: (name, look, noi, a, b, steps, more = {}) => K.A({ name, look, noi, home: steps[0].go, when: h => (N.within(h, a, b) ? 'x' : 'di'), plan: { x: steps, di: DI }, ...more }),
        quet: (pts, when, name, look) => K.A({ name: name || (loc.type === 'sect' ? `${T.de} quét dọn` : 'Người quét dọn'), look: look || L('job_quet', N.pick(['m', 'f']), lech(ao, 3)), noi: PO_CAU.quet, home: at(...pts[0]), when: h => (when(h) ? 'x' : 'di'), plan: { x: pts.flatMap(([x, y], i) => [{ go: at(x, y) }, { do: 'work', s: 6, per: 1.4, fx: 'dust', face: i % 2 ? K.h.left : K.h.right, say: PO_CAU.quet, p: 0.15 }]), di: DI } }),
        /* Người gác cửa ban ngày, đêm xách đèn đi tuần */
        gac: (day, round) => { const look = i => (sty === 'thien' ? L('foe_thien_binh', 'm', '#5a80b8') : sty === 'am' ? L('foe_quy_sai', 'm', '#3a4a58') : K.de(i + 6)); day.forEach(([x, y], i) => K.A({ name: `${T.de} gác cửa`, ring: K.ring(1), look: look(i), noi: PO_CAU.gac, home: at(x, y), when: h => (N.within(h, 6, 20) ? 'x' : 'di'), plan: { x: [{ go: at(x, y) }, { do: 'idle', s: 14, face: K.h.up }, { go: at(x * 2.2, y - 40) }, { do: 'idle', s: 4, face: x < 0 ? K.h.right : K.h.left }], di: DI } })); K.A({ name: `${T.de} tuần đêm`, ring: K.ring(1), look: look(1), noi: PO_CAU.gac, home: at(...round[0]), when: h => (N.within(h, 20, 6) ? 'x' : 'di'), plan: { x: round.flatMap(([x, y], i) => [{ go: at(x, y), carry: 'den', v: 0.8 }, ...(i % 2 ? [{ do: 'idle', s: 4, face: K.h.up, carry: 'den' }] : [])]), di: DI } }); }
    };
    K.chu = sty === 'phat' ? L('out_kasaya', 'm', '#c23a2c', '#e8e4dc', '#f4d67e') : sty === 'ma' ? L('out_ma', 'm', '#7a1420', '#dcdce4', '#e8604c') : sty === 'yeu' ? L('out_tribal', 'm', '#8a4a1c', '#d8a040', '#f0d880') : sty === 'am' ? L('out_court', 'm', '#1c3a44', '#1b1b22', '#9fd8c8') : L(sty === 'thien' ? 'out_tien' : 'out_court', 'm', sty === 'thien' ? '#dfe8f0' : ao, '#e8e8ea', '#f0cf7c');
    PO_NGUOI[hall.kieu](K);
});

/* Cổng, điện, tháp là ảnh lớn, thu lần đầu mất vài chục ms: vừa vào nơi mới thì mỗi khung thu sẵn một cái, đi tới nơi không khựng */
(() => {
    let decor = null, scale = 0, cho = [];
    const own = ActionField.collectUnits;
    ActionField.collectUnits = function (now) {
        const D = sceneState.decor, s = this.scaleNow || 1;
        if (D !== decor || s !== scale) { decor = D; scale = s; const co = new Set(), P = this.player; cho = (D || []).filter(d => d.w > 150 && d.kind !== 'block' && !MapArt.names(d.kind).length && !co.has(`${d.kind}|${d.w}|${d.f}`) && co.add(`${d.kind}|${d.w}|${d.f}`)); if (P) cho.sort((a, b) => Math.hypot(b.x - P.x, b.y - P.y) - Math.hypot(a.x - P.x, a.y - P.y)); }
        const d = cho.pop(); if (d) sceneryScaled(d.kind, d.v ?? Math.floor((d.k || 0) * 40), d.w, s, d.flip, d.f ?? sceneryFilter(d.kind, sceneryBiome(this.locId)));
        return own.call(this, now);
    };
})();
