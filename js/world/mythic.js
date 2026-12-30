/* ===========================================================
   THẦN THOẠI DIỄN LẠI — bốn truyện lớn kể bằng cảnh diễn và nhập vai:
   Hỗn Độn Khai Mở, Tử Tiêu Giảng Đạo, Tiên Ma Đại Chiến, Phong Thần.
   - Bước { scene: 'id', loc? } chiếu một cảnh (js/action/cutscene.js) rồi tự xong.
   - Nhập vai: nhiệm vụ của một tuyến đang mở thì người chơi mang dáng, tên và chiêu của nhân vật đó.
   - Nạp sau sieges.js, trước storyscenes.js. Móc vào world.js, skills.js, field.js lúc DOMContentLoaded.
=========================================================== */
/* Hình của người thời nghe giảng, khi chưa ai thành Thánh. Màu là màu đã vẽ trong tranh assets/chars/npc_<tên>_xua.
   Sinh từ bộ vẽ D:\\AI\\out\\charkit_v7 (xua.py): sửa ở đó rồi xuất lại */
const NIEN_ART = {
    tiep_dan_xua: { sprite: 'npc_tiep_dan_xua', body: 'm', hairStyle: 0, hair: '#4a4038', robe: '#c49a56', trim: '#6a3a20', sash: '#7a2a1c', skin: '#d8b080', eyes: '#4a3426', beard: 1, outfit: 'dao', weapon: 'rootstaff', weaponColor: '#a8743a', cut: 'rag', head: 'coil', back: 'bundle' },
    chuan_de_xua: { sprite: 'npc_chuan_de_xua', body: 'm', hairStyle: 4, hair: '#26222c', robe: '#5f8a6a', trim: '#2f4a3a', sash: '#c8862a', skin: '#f0c496', eyes: '#4a3426', beard: 1, outfit: 'dao', weapon: 'bowl', weaponColor: '#e8dcc0', cut: 'rag', head: 'straw', back: 'bundle' },
    con_bang_xua: { sprite: 'npc_con_bang_xua', body: 'm', hairStyle: 0, hair: '#1c2436', robe: '#1f4f8a', trim: '#7ad0f0', sash: '#0f2038', skin: '#dfe6ee', eyes: '#2f9ad8', outfit: 'hac', weapon: null, cut: 'mantle', head: 'hornsone+coil', back: 'crane' },
    tran_nguyen_xua: { sprite: 'npc_tran_nguyen_xua', body: 'm', hairStyle: 4, hair: '#26222c', robe: '#4f8a3e', trim: '#e8c25a', sash: '#7a4a22', skin: '#f0c496', eyes: '#4a3426', beard: 1, outfit: 'scholar', weapon: 'hoe', weaponColor: '#aab4c2', cut: 'long', head: 'leafhat' },
    nhien_dang_xua: { sprite: 'npc_nhien_dang_xua', body: 'm', hairStyle: 4, hair: '#26222c', robe: '#3a3450', trim: '#e8a03a', sash: '#1c1828', skin: '#f0c496', eyes: '#4a3426', outfit: 'dao', weapon: 'lampstaff', weaponColor: '#ffb83a', cut: 'dao', head: 'gao' },
    hong_van_xua: { sprite: 'npc_hong_van_xua', body: 'm', hairStyle: 0, hair: '#e4603a', robe: '#e0382e', trim: '#ffc06a', sash: '#7a1420', skin: '#fac498', eyes: '#4a3426', beard: 1, outfit: 'court', weapon: 'whisk', weaponColor: '#fbfaf6', cut: 'court', head: 'coil' },
    khach_da: { sprite: 'npc_khach_da', body: 'm', hairStyle: 0, hair: '#a8acb0', robe: '#8f9298', trim: '#5a5e66', sash: '#4a4e56', skin: '#b4b6b4', eyes: '#4a3426', beard: 2, outfit: 'dao', weapon: null, cut: 'rag', head: 'grass+coil' },
};

Object.assign(NPCS, {
    khuong_tu_nha: { name: 'Khương Tử Nha', title: 'Đệ tử Ngọc Hư, người cầm Phong Thần Bảng', look: NPC_LOOK('m', 0, '#f0ece0', '#55606a', { beard: true, special: 'elder', weapon: 'rod', weaponColor: '#c9c9d6', props: ['whip'], sash: '#3a2a1e', trim: '#c9a35a' }) },
    than_cong_bao: { name: 'Thân Công Báo', title: 'Kẻ hay nói "đạo hữu xin dừng bước"', look: NPC_LOOK('m', 2, '#1b1b22', '#3a2a4a', { beard: 1, weapon: 'sword', weaponColor: '#8a6aa8', aura: '#6a4a8a' }) },
    hong_van: { name: 'Hồng Vân Đạo Nhân', title: 'Người nhường ghế ở Tử Tiêu', look: NPC_LOOK('m', 0, '#1b1b22', '#c23a3a', { beard: 1, weapon: 'whisk', weaponColor: '#ffe0e0', aura: '#ff8a8a', trim: '#ffd0c0' }) },
    khach_da: { name: 'Lão Đá', title: 'Khách ngủ gật ở Tử Tiêu Cung', look: { ...NPC_LOOK('m', 0, '#a8acb0', '#8f9298'), ...NIEN_ART.khach_da } },
    van_vuong: { name: 'Cơ Xương', title: 'Tây Bá Hầu', look: NPC_LOOK('m', 0, '#c9c9d6', '#6b3a2a', { beard: true, crown: 'guan', crownColor: '#ffd479' }) }
});

/* Hình tượng theo tranh cổ cho các vị khai sáng ở storyline.js */
Object.assign(NPCS.dao_to.look, { hair: '#f4f4f4', robe: '#6b5a8e', trim: '#d9c2ff', beard: true, special: 'elder', weapon: 'whisk', weaponColor: '#f4f4f4', props: ['purple'] });
Object.assign(NPCS.thai_thanh.look, { special: 'elder', props: ['gourd', 'bull'], weapon: 'fan', weaponColor: '#e8e4d8' });
Object.assign(NPCS.nguyen_thuy.look, { special: 'elder', weapon: 'banner', weaponColor: '#c9a046' });
Object.assign(NPCS.thong_thien.look, { props: ['swords4'] });
Object.assign(NPCS.nu_oa.look, { special: 'snake_tail', tail: '#3e7d5a' });
Object.assign(NPCS.chuan_de.look, { weapon: 'branch', weaponColor: '#ffd479', props: ['lotus'] });
Object.assign(NPCS.tiep_dan.look, { props: ['lotus', 'tears'], weapon: 'staff', weaponColor: '#ffd479' });

Object.assign(HH_VOICES, {
    khuong_tu_nha: { up: ['{me}? Ngồi xuống đây, cá chưa cắn câu thì chưa ai vội được.'], even: ['Ngang lão rồi. Cầm cần câu giúp lão một lúc.'], down: ['Ngươi vượt lão. Bảng của lão không còn chỗ cho tên ngươi đâu.'], area: { xien_giao: 'Côn Luân Sơn. Lão ở đây bốn mươi năm mà chưa học được phép bay nào ra hồn.', town: 'Lão chỉ là khách câu cá, ngồi đâu cũng được.' } },
    hong_van: { up: ['{me}, đạo hữu đi đường xa có mệt không?'], even: ['Ngang bần đạo. Ngồi đi, ghế này nhường cho ngươi.'], down: ['Ngươi vượt bần đạo rồi. Mây đỏ chỉ biết trôi theo gió thôi.'], area: 'Tử Tiêu Cung, nơi bần đạo từng có một chiếc bồ đoàn.' },
    than_cong_bao: { up: ['Đạo hữu {me}, xin dừng bước!'], even: ['Ngang ta à? Đổi phe với ta không?'], down: ['Ngươi vượt ta rồi. Thôi ta đi trông sông vậy.'], area: 'Chỗ nào có người đi qua là chỗ ta đứng mời.' },
    khach_da: { up: ['Khò... {me} à? Nói nhỏ thôi, người ta đang giảng.'], even: ['Ngang ta. Vậy mà ngươi không ngủ, giỏi thật.'], down: ['Ngươi vượt ta rồi. Tại ta ngủ sớm quá.'], area: 'Nam Thiên Môn nắng quá. Hồi trước ta nằm ở chỗ mát hơn, trong Tử Tiêu Cung ấy.' },
    van_vuong: { up: ['{me}, Tây Kỳ còn rộng cửa với người hiền.'], even: ['Ngang ta. Ngồi xuống bàn chuyện nước.'], down: ['Ngươi vượt ta. Ta chỉ biết kéo xe cho người tài.'], area: 'Tây Kỳ. Đất nhỏ, nhưng chưa từng đóng cổng với ai.' }
});
HH_HOMES.xien_giao = [...(HH_HOMES.xien_giao || []), 'khuong_tu_nha'];
HH_HOMES.bat_canh = HH_HOMES.bat_canh || [];
HH_HOMES.nam_thien_mon = [...(HH_HOMES.nam_thien_mon || []), 'khach_da'];
HH_RANKS.khach_da = [17, 0];

/* ---------- Niên biểu: ai là ai ở từng thời ----------
   [tên lúc đó, danh dưới tên, [cảnh giới, tiểu kỳ] hay null là chưa có vòng, hình riêng trong NIEN_ART nếu có]. Cảnh diễn ghi nien: '<thời>' là cả sân mang đúng danh và vòng của thời ấy.
   Trước lần giảng thứ hai chưa ai biết có bậc Chuẩn Thánh; rời lần giảng thứ ba, sáu vị ngồi ghế vẫn chưa ai thành Thánh. */
const NIEN = {
    khai_thien: { ban_co: ['Bàn Cổ', 'Người chưa ai kịp gọi tên', null] },
    tien_ma: {
        dao_to: ['Hồng Quân', 'Đạo nhân áo xám', [17, 3]], la_hau: ['La Hầu', 'Ma Tổ', [17, 3]],
        tran_nguyen: ['Trấn Nguyên Tử', 'Người giữ đất Vạn Thọ Sơn', [17, 1], 'tran_nguyen_xua'], nhien_dang: ['Nhiên Đăng', 'Đạo nhân thắp đèn', [17, 1], 'nhien_dang_xua']
    },
    giang_1: {
        dao_to: ['Hồng Quân', 'Vị Thánh đầu tiên', [19, 0]],
        thai_thanh: ['Thái Thanh', 'Anh cả Tam Thanh', [17, 3]], nguyen_thuy: ['Nguyên Thủy', 'Anh hai Tam Thanh', [17, 3]], thong_thien: ['Thông Thiên', 'Em út Tam Thanh', [17, 3]],
        nu_oa: ['Nữ Oa', 'Khách từ bờ sông', [17, 3]], hong_van: ['Hồng Vân', 'Khách áo đỏ', [17, 3], 'hong_van_xua'], con_bang: ['Côn Bằng', 'Khách từ Bắc Minh', [17, 2], 'con_bang_xua'],
        tiep_dan: ['Tiếp Dẫn', 'Khách tới muộn từ Tây Phương', [17, 3], 'tiep_dan_xua'], chuan_de: ['Chuẩn Đề', 'Khách tới muộn từ Tây Phương', [17, 2], 'chuan_de_xua'],
        tran_nguyen: ['Trấn Nguyên Tử', 'Chủ Ngũ Trang Quán', [17, 3], 'tran_nguyen_xua'], nhien_dang: ['Nhiên Đăng', 'Khách ngồi sau sáu ghế', [17, 2], 'nhien_dang_xua']
    },
    giang_3: {
        dao_to: ['Hồng Quân', 'Đạo Tổ', [19, 3]],
        thai_thanh: ['Thái Thanh', 'Đệ tử chân truyền thứ nhất', [18, 3]], nguyen_thuy: ['Nguyên Thủy', 'Đệ tử chân truyền thứ hai', [18, 3]], thong_thien: ['Thông Thiên', 'Đệ tử chân truyền thứ ba', [18, 3]],
        nu_oa: ['Nữ Oa', 'Nữ đệ tử của Đạo Tổ', [18, 3]], tiep_dan: ['Tiếp Dẫn', 'Đệ tử ký danh', [18, 3], 'tiep_dan_xua'], chuan_de: ['Chuẩn Đề', 'Đệ tử ký danh', [18, 3], 'chuan_de_xua'],
        hong_van: ['Hồng Vân', 'Khách ngồi dưới đất', [18, 1], 'hong_van_xua'], tran_nguyen: ['Trấn Nguyên Tử', 'Chủ Ngũ Trang Quán', [18, 1], 'tran_nguyen_xua'], nhien_dang: ['Nhiên Đăng', 'Khách ngồi sau sáu ghế', [18, 0], 'nhien_dang_xua'],
        con_bang: ['Côn Bằng', 'Kẻ mất ghế', [18, 2], 'con_bang_xua'], de_tuan: ['Đế Tuấn', 'Yêu Đế', [18, 2]], thai_nhat: ['Thái Nhất', 'Yêu Hoàng, chủ Hỗn Độn Chung', [18, 3]]
    },
    phong_than: {
        dao_to: ['Hồng Quân', 'Đạo Tổ', [19, 3]], nhien_dang: ['Nhiên Đăng', 'Phó giáo chủ Xiển Giáo', [18, 1], 'nhien_dang_xua'],
        khuong_tu_nha: ['Khương Tử Nha', 'Đệ tử Ngọc Hư xuống núi', [14, 0]], ly_tinh: ['Lý Tịnh', 'Tổng binh Trần Đường Quan', null]
    },
    tay_du: { kim_thien: ['Kim Thiền Tử', 'Hòa thượng đi lấy kinh', null], bat_gioi: ['Trư Bát Giới', 'Thiên Bồng bị đày', [14, 0]], sa_tang: ['Sa Ngộ Tĩnh', 'Quyển Liêm bị đày', [13, 3]], duong_tien: ['Dương Tiễn', 'Nhị Lang Quán Giang Khẩu', [14, 3]] }
};
/* Vào lần giảng thứ hai mọi người vẫn là Đại La: lên bậc ngay giữa cảnh */
NIEN.giang_2 = { ...NIEN.giang_1, dao_to: ['Hồng Quân', 'Vị Thánh đầu tiên', [19, 1]], con_bang: ['Côn Bằng', 'Kẻ mất ghế', [17, 3], 'con_bang_xua'], hong_van: ['Hồng Vân', 'Khách ngồi dưới đất', [17, 3], 'hong_van_xua'] };
/* Sau Phân Bảo Nham: Hồng Vân đeo quả bầu khô vừa nhặt được */
NIEN.tra_nguoi = { ...NIEN.giang_3, hong_van: ['Hồng Vân', 'Khách hẹn hai chén trà', [18, 1]] };

/* Người của một thời, dùng làm trùm: cùng hình, khác danh và bậc */
const nienBo = new Map();
/* Áo thời xưa mặc lên bộ hình của người đó; cùng một người thì luôn trả về cùng một bộ */
function nienLook(key, nien) {
    const base = NPCS[key]?.look, art = NIEN_ART[NIEN[nien]?.[key]?.[3]], id = `look|${key}|${nien}`;
    if (!base || !art) return base || null;
    let c = nienBo.get(id);
    if (!c || c.sprite !== base.sprite) nienBo.set(id, c = { sprite: base.sprite, look: { ...base, special: undefined, props: undefined, crown: undefined, portrait: undefined, back: undefined, beard: undefined, ...art } });
    return c.look;
}
function nienNguoi(key, nien, rest = {}) {
    const id = `${key}|${nien}|${rest.name || ''}`, base = nienLook(key, nien), [name, title, vong] = NIEN[nien][key];
    let c = nienBo.get(id);
    if (!c || c.sprite !== base.sprite) nienBo.set(id, c = { sprite: base.sprite, npc: { goc: key, name, title, look: { ...base, ringRealm: vong ? vong[0] : null, ringStage: vong ? vong[1] : null }, ...rest } });
    return c.npc;
}

Object.assign(BOSSES, {
    hdk_ma_ao: { kind: 'chaos', name: 'Hỗn Độn Ma Ảnh', realm: 12, stage: 3, board: 5, scale: 1.25, adds: { name: 'Ma Thần Tàn Niệm', kind: 'spirit', n: 2 } },
    ptn_than_cong_bao: { npc: 'than_cong_bao', realm: 14, stage: 2, board: 5, adds: { name: 'Hắc Hổ Tọa Kỵ', kind: 'beast', n: 1 } },
    ptn_vien_hong: { kind: 'beast', name: 'Viên Hồng Bạch Viên', realm: 15, stage: 2, board: 5, scale: 1.15, adds: { name: 'Mai Sơn Yêu Quái', kind: 'beast', n: 3 } },
    ttc_truy_sat: { kind: 'spirit', name: 'Kẻ Đòi Tử Khí', realm: 20, stage: 1, board: 6, adds: { name: 'Bóng Tham Lam', kind: 'spirit', n: 2 } },
    ttc_con_bang_ghe: { get npc() { return nienNguoi('con_bang', 'giang_1'); }, realm: 17, stage: 2, board: 6, path: 'cam', elements: ['Thủy'] },
    ttc_thi: { get npc() { return { name: 'Kẻ Ở Nhờ', look: typeof playerLook === 'function' ? playerLook() : NPC_LOOK('m', 0, '#1b1b22', '#55524a') }; }, realm: 17, stage: 1, board: 4, scale: 0.55 },
    ttc_yeu_binh: { kind: 'beast', name: 'Yêu Binh Yêu Đình', realm: 18, stage: 0 },
    ttc_yeu_dinh: { get npc() { return nienNguoi('thai_nhat', 'tra_nguoi'); }, realm: 18, stage: 3, board: 6, elements: ['Hỏa'], get adds() { return [{ npc: nienNguoi('de_tuan', 'tra_nguoi'), n: 1, str: 0.6, hp: 0.45 }, { name: 'Yêu Binh Yêu Đình', kind: 'beast', n: 2, hp: 0.2 }]; } },
    ttc_con_bang: { get npc() { return nienNguoi('con_bang', 'tra_nguoi'); }, realm: 18, stage: 3, scale: 1.25, board: 6, path: 'cam', elements: ['Thủy'], scriptedLoss: true, thua: '💫 Ngươi khuỵu một gối trong mây đỏ. Côn Bằng cũng rũ một cánh.', adds: { name: 'Yêu Binh Yêu Đình', kind: 'beast', n: 2, hp: 0.2 } },
    tmd_ma_to: { kind: 'demon', name: 'Ma Tổ Hư Ảnh', realm: 17, stage: 2, board: 5, scale: 1.3, adds: { name: 'Ma Binh Viễn Cổ', kind: 'demon', n: 3 } }
});

/* ---------- Nhập vai: dáng, tên và năm chiêu riêng thay cho phím 1-5 ---------- */
const MYTHIC_ROLES = {
    ngo_khong: {
        npc: 'ngo_khong', name: 'Tôn Ngộ Không', title: 'Mỹ Hầu Vương', quests: ['hh_wk_1', 'hh_wk_2', 'hh_wk_3', 'hh_wk_4', 'hh_wk_5'],
        skills: [
            { name: 'Như Ý Bổng Giáng', icon: '🦯', template: 'dia_thu', fx: 'golden_palm', params: { radius: 95, stun: 0.5, shake: 6 }, power: 1.9, cooldown: 2.8 },
            { name: 'Thất Thập Nhị Biến', icon: '🐒', template: 'huyet_anh', fx: 'spirit_butterfly', params: { shots: 2, duration: 7 }, cooldown: 13 },
            { name: 'Cân Đẩu Vân', icon: '☁️', template: 'luu_van_bo', fx: 'wind_blade', params: { distance: 340, width: 40 }, cooldown: 2.6 },
            { name: 'Hỏa Nhãn Kim Tinh', icon: '👁️', template: 'dai_nhat_kim_quang', fx: 'holy_beam', params: { width: 32 } },
            { name: 'Bổng Ảnh Thiên Quân', icon: '🌪️', template: 'cuu_thien_loi', fx: 'golden_palm', params: { strikes: 8 } }
        ]
    },
    ban_co: {
        npc: 'ban_co', name: 'Bàn Cổ', title: 'Người cầm rìu đầu tiên', quests: ['hdk_2'],
        skills: [
            { name: 'Khai Thiên Phủ', icon: '🪓', template: 'khai_thien_phu', fx: 'void_rift', power: 3.2, cooldown: 6 },
            { name: 'Đỉnh Thiên Lập Địa', icon: '⛰️', template: 'kim_cuong_chan', fx: 'earth_spike', params: { radius: 180 } },
            { name: 'Hỗn Độn Hồi Toàn', icon: '🌀', template: 'huyen_minh_lao', fx: 'chaos_vortex' },
            { name: 'Thân Cao Vạn Trượng', icon: '🗿', template: 'thanh_lien_kiem_ca', fx: 'buff_aura' },
            { name: 'Sơn Hà Thành Hình', icon: '☄️', template: 'cuu_thien_loi', fx: 'meteor', params: { strikeR: 70 } }
        ]
    },
    hong_van: {
        npc: 'hong_van', name: 'Hồng Vân Đạo Nhân', title: 'Mây đỏ ở Tử Tiêu', quests: ['ttc_2', 'ttc_2b', 'ttc_4'],
        skills: [
            { name: 'Hồng Vân Chưởng', icon: '✋', template: 'nhu_lai_chuong', fx: 'golden_palm' },
            { name: 'Cửu Cửu Tán Phách Hồ Lô', icon: '🏺', template: 'huyen_minh_lao', fx: 'vortex_pull' },
            { name: 'Mây Đỏ Tán Bộ', icon: '🌅', template: 'luu_van_bo', fx: 'spirit_butterfly' },
            { name: 'Nhường Một Bước', icon: '🪷', template: 'cuu_pham_kim_lien', fx: 'lotus_shield' },
            { name: 'Phất Trần Quét Mây', icon: '🪶', template: 'phuong_duc', fx: 'phoenix_wing' }
        ]
    },
    hong_quan: {
        npc: 'dao_to', name: 'Hồng Quân', title: 'Đạo nhân áo xám', quests: ['tmd_3'],
        skills: [
            { name: 'Tử Khí Đông Lai', icon: '🔮', template: 'tu_khi_dong_lai', fx: 'star_rain', power: 0.45, params: { duration: 6 } },
            { name: 'Tạo Hóa Chưởng', icon: '🖐️', template: 'nhu_lai_chuong', fx: 'golden_palm' },
            { name: 'Thiên Đạo Lôi Phạt', icon: '🌩️', template: 'cuu_thien_loi', fx: 'thunder_cloud' },
            { name: 'Phất Trần Ba Ngàn Sợi', icon: '🪶', template: 'van_kiem_trieu_tong', fx: 'flying_swords' },
            { name: 'Đạo Pháp Tự Nhiên', icon: '☯️', template: 'moc_linh_hoi_xuan', fx: 'heal_light' }
        ]
    },
    khuong_tu_nha: {
        npc: 'khuong_tu_nha', name: 'Khương Tử Nha', title: 'Thừa tướng Tây Kỳ', quests: ['ptn_1', 'ptn_6'],
        skills: [
            { name: 'Đả Thần Tiên', icon: '🎋', template: 'loi_quang', fx: 'lightning', params: { jumps: 4 } },
            { name: 'Hạnh Hoàng Kỳ', icon: '🚩', template: 'cuu_pham_kim_lien', fx: 'lotus_shield' },
            { name: 'Phong Thần Bảng', icon: '📜', template: 'tran_ta_phu', fx: 'talisman' },
            { name: 'Lưỡi Câu Thẳng', icon: '🎣', template: 'thuong_lang', fx: 'water_wave' },
            { name: 'Tứ Bất Tượng', icon: '🦌', template: 'luu_van_bo', fx: 'wind_blade', params: { distance: 280 } }
        ]
    },
    na_tra: {
        npc: 'na_tra', name: 'Na Tra', title: 'Tam thái tử Trần Đường Quan', quests: ['ptn_2'],
        skills: [
            { name: 'Hỏa Tiêm Thương', icon: '🔱', template: 'luu_van_bo', fx: 'fireball', params: { distance: 260, width: 36 } },
            { name: 'Càn Khôn Quyển', icon: '⭕', template: 'thuong_long', fx: 'golden_palm', power: 1.6, cooldown: 3.2 },
            { name: 'Hỗn Thiên Lăng', icon: '🎗️', template: 'huyen_minh_lao', fx: 'vortex_pull' },
            { name: 'Phong Hỏa Luân', icon: '🛞', template: 'liet_diem_phan_thien', fx: 'flame_pillar', power: 0.9 },
            { name: 'Tam Đầu Lục Tý', icon: '🔥', template: 'phuong_duc', fx: 'phoenix_wing', params: { count: 6 } }
        ]
    },
    duong_tien: {
        npc: 'duong_tien', name: 'Dương Tiễn', title: 'Nhị Lang Chân Quân', quests: ['ptn_3'],
        skills: [
            { name: 'Tam Tiêm Lưỡng Nhận Đao', icon: '🔱', template: 'luu_van_bo', fx: 'sword_qi', params: { width: 48 } },
            { name: 'Thiên Nhãn Thần Quang', icon: '👁️', template: 'dai_nhat_kim_quang', fx: 'holy_beam' },
            { name: 'Hao Thiên Khuyển', icon: '🐕', template: 'huyet_anh', fx: 'shadow_claw' },
            { name: 'Bát Cửu Huyền Công', icon: '🛡️', template: 'hau_tho_ho_than', fx: 'lotus_shield' },
            { name: 'Phách Sơn Cứu Mẫu', icon: '⛰️', template: 'dia_thu', fx: 'earth_spike', params: { radius: 110 } }
        ]
    }
};

/* ---------- Kịch bản cảnh diễn ---------- */
const MYTHIC_CROWD = [
    NPC_LOOK('m', 4, '#2b1b12', '#55524a', { beard: 1 }), NPC_LOOK('f', 1, '#1b1b22', '#3e7d5a'), NPC_LOOK('m', 2, '#c9c9d6', '#2a4f8f', { weapon: 'staff', weaponColor: '#8a7a55' }),
    NPC_LOOK('f', 3, '#55402a', '#8a5a9e', { race: 'yeu' }), NPC_LOOK('m', 5, '#1b1b22', '#8c6a3a'), NPC_LOOK('m', 0, '#f0e6c8', '#3f6f9e', { beard: true })
];

/* Tử Tiêu Cung: gian điện chung, sáu bồ đoàn, đám khách ngồi mờ hai bên, và máy quay lia theo người nói */
const TTC_DIEN = { stage: 'map', loc: 'tu_tieu', dien: 'dai_dien', neo: [0, 578], k: 0.667 };
const TTC_GHE = [-300, -180, -60, 60, 180, 300];
const ttcGhe = () => ({ ...Object.fromEntries(TTC_GHE.map((x, i) => [`ghe${i}`, { prop: 'phu_bodoan', w: 62, at: [x, 158], flat: true, z: -0.05 }])), buc: { prop: 'phu_bodoan', w: 104, at: [0, -28], flat: true, z: -0.05 } });
const ttcKhach = (spots, rest = {}) => Object.fromEntries(spots.map((at, i) => [`k${i}`, { look: MYTHIC_CROWD[i % MYTHIC_CROWD.length], plain: true, name: 'Khách', at, state: 'meditate', facing: 'up', ...rest }]));
/* Trang trí của cung mỗi buổi giảng: đèn dọc lối đi, khách ngồi trên mây ngoài thềm, trời một màu riêng */
const TTC_DEN = [[-420, -30], [420, -30], [-520, 40], [520, 40]];
const ttcDen = () => Object.fromEntries(TTC_DEN.map((at, i) => [`den${i}`, { prop: 'phu_den', w: 46, at }]));
const ttcKhung = (den, tren, n = 6) => [
    [0, 'phen', 'guests', { at: [0, 336], aisle: 130, rows: n, w: 1900, looks: MYTHIC_CROWD, dur: 600, hold: true }],
    ...TTC_DEN.map((at, i) => [0, 'phen', 'light', { at: [at[0], at[1] - 26], color: den, r: 90, dur: 600, hold: true }]),
    [0, 'phen', 'godray', { at: [0, -30], color: tren, w: 130, dur: 600, hold: true }]
];
const TTC_HAI_BEN = [[-470, 196], [-390, 236], [-230, 246], [-90, 250], [90, 252], [250, 246], [400, 240], [480, 196]];
const TTC_DONG_TU = { npc: 'dong_tu', canh: null, name: 'Đứa nhỏ giữ cửa', danh: 'Quét thềm Tử Tiêu', scale: 0.78 };
const noi = (who, text, x, y = 80) => [['>', 'cam', { x, y, dur: 0.7 }], ['+0.2', 'say', who, text]];
const ke = (text, x = 0, y = 80) => [['>', 'cam', { x, y, dur: 0.9 }], ['+0.1', 'narr', text]];
/* Chém thi: một cái bóng của chính mình đứng lên, bị chém, vòng sau lưng lên một bậc */
const chemThi = (id, color, t = '>') => [
    [t, 'pose', id, 'cast', { cast: 'sky_point', dur: 1.8 }], ['+0.1', 'fx', 'clones', { of: id, n: 1, r: 70, color, dur: 1.2 }], ['+0.9', 'wfx', 'sword_burst', { at: id, dx: 46, up: 30 }],
    ['+0.2', 'wfx', 'levelup', { at: id, color }], ['+0', 'phen', 'light', { at: id, color, r: 90, dur: 2.4 }], ['+0.1', 'canh', id, [18, 0]], ['+0.7', 'pose', id, 'meditate']
];

const MYTHIC_SCENES = {
    /* ----- Đời của Ngộ Không ----- */
    wk_tam_su: {
        title: 'Tầm Sư', seed: 51, nien: 'tay_du',
        phan: [
            {
                stage: 'map', loc: 'hoa_qua', neo: 'plaza', cam: { x: 20, y: -10, zoom: 1.15 },
                cast: {
                    me: { player: true, at: [-30, 6], facing: 'gia' },
                    gia: { npc: 'ngo_khong', name: 'Khỉ già', plain: true, at: [56, 0], scale: 0.86, facing: 'me' },
                    k1: { npc: 'ngo_khong', name: 'Khỉ con', plain: true, at: [-120, -30], scale: 0.62, facing: 'gia' }, k2: { npc: 'ngo_khong', name: 'Khỉ con', plain: true, at: [140, -40], scale: 0.6, facing: 'gia' },
                    k3: { npc: 'ngo_khong', name: 'Khỉ con', plain: true, at: [-96, 48], scale: 0.58, facing: 'gia' }, k4: { npc: 'ngo_khong', name: 'Khỉ con', plain: true, at: [168, 36], scale: 0.64, facing: 'gia' }
                },
                beats: [
                    [0, 'phen', 'petals', { dur: 60, hold: true, n: 40, color: '#f2a8bc' }],
                    [0.4, 'title', 'Tầm Sư', 'Mười năm vượt biển', 3],
                    ['+0.4', 'cam', { zoom: 1.5, dur: 2.6 }],
                    ['>', 'narr', 'Con khỉ già nhất đàn chết giữa mùa đào chín. Hôm sau ngươi đẵn thông làm bè.'],
                    ['+0.5', 'act', 'gia', 'sigh'],
                    ['+1.2', 'act', 'gia', 'fall'],
                    ['+0.7', 'act', 'k1', 'start'], ['+0.1', 'act', 'k2', 'start'], ['+0.1', 'act', 'k3', 'cry'], ['+0.1', 'act', 'k4', 'cry'],
                    ['+0.4', 'move', 'me', { by: [44, 4], dur: 0.7 }],
                    ['+0.8', 'act', 'me', 'kneel'],
                    ['>1.6', 'act', 'me', 'stand'],
                    ['+0.2', 'face', 'me', 'left'],
                    ['+0', 'cam', { x: -40, zoom: 1.8, dur: 1 }],
                    ['>', 'say', 'me', 'Phải có ai đó biết cách không chết chứ.'],
                    ['>', 'move', 'me', { by: [-250, 60], dur: 2.4 }],
                    ['+0', 'face', 'k1', 'me'], ['+0', 'face', 'k3', 'me'],
                    ['+1', 'fade', 1, 1]
                ]
            },
            {
                stage: 'map', loc: 'bac_minh', neo: 'plaza', tint: ['#0a1a30', 0.3], cam: { x: -60, y: 0, zoom: 1.3 },
                cast: { me: { player: true, at: [-170, 10], facing: 'right' } },
                beats: [
                    [0, 'phen', 'rain', { dur: 60, hold: true }],
                    [0.4, 'cam', { x: 40, zoom: 1.6, dur: 5 }],
                    ['+0', 'move', 'me', { to: [90, 0], dur: 5.4, ease: 'linear' }],
                    ['+0.2', 'narr', 'Mười năm trên biển và trên đường. Bè gãy hai lần, giày rách bốn đôi, gặp ai ngươi cũng hỏi một câu.'],
                    ['+1.4', 'fx', 'lightning', { from: [150, -330], to: [130, -20], color: '#bfe0ff', dur: 0.5 }],
                    ['+0', 'flash', '#dcecff', 0.4], ['+0', 'act', 'me', 'start'],
                    ['>1', 'fade', 1, 0.8]
                ]
            },
            {
                stage: 'map', loc: 'thai_ho', dien: 'dai_dien', neo: 'ngai', tint: ['#101838', 0.12], cam: { x: 0, y: -20, zoom: 1.3 },
                cast: {
                    su: { look: NPC_LOOK('m', 0, '#f4f0e6', '#6b6558', { beard: true, weapon: 'whisk', weaponColor: '#efe8da' }), name: 'Tổ sư Bồ Đề', at: [0, -70], facing: 'down' },
                    me: { player: true, at: [-6, 78], facing: 'up' },
                    d1: { look: NPC_LOOK('m', 4, '#1b1b22', '#8a8f9a'), plain: true, at: [-120, 40], state: 'sit', seat: 0 }, d2: { look: NPC_LOOK('f', 1, '#1b1b22', '#7f93a0'), plain: true, at: [118, 40], state: 'sit', seat: 0 },
                    d3: { look: NPC_LOOK('m', 2, '#2a2a33', '#90877a'), plain: true, at: [-150, 100], state: 'sit', seat: 0 }, d4: { look: NPC_LOOK('m', 1, '#3a2a1e', '#7a8a7a'), plain: true, at: [150, 100], state: 'sit', seat: 0 }
                },
                beats: [
                    [0.4, 'narr', 'Linh Đài Phương Thốn Sơn. Giữa buổi giảng, tổ sư gõ đầu ngươi ba cái, chắp tay sau lưng, đi vào đóng cửa giữa.'],
                    ['+0.8', 'move', 'su', { to: [22, 36], dur: 1.6 }],
                    ['+1.7', 'pose', 'su', 'gesture', { cast: 'fan_flick', dur: 0.5 }], ['+0.15', 'wfx', 'hit', { at: 'me', up: 60 }], ['+0', 'act', 'me', 'nod'],
                    ['+0.5', 'pose', 'su', 'gesture', { cast: 'fan_flick', dur: 0.5 }], ['+0.15', 'wfx', 'hit', { at: 'me', up: 60 }],
                    ['+0.5', 'pose', 'su', 'gesture', { cast: 'fan_flick', dur: 0.5 }], ['+0.15', 'wfx', 'hit', { at: 'me', up: 60 }],
                    ['+0.7', 'move', 'su', { to: [0, -120], dur: 1.8 }], ['+1.2', 'hide', 'su', { dur: 0.6 }],
                    ['>', 'say', 'me', 'Canh ba. Cửa sau.'],
                    ['+0.2', 'act', 'me', 'laugh'],
                    ['>', 'fade', 1, 0.7],
                    ['>', 'tint', '#050a20', 0.5, 0.1],
                    ['+0', 'hide', 'd1', { dur: 0.05 }], ['+0', 'hide', 'd2', { dur: 0.05 }], ['+0', 'hide', 'd3', { dur: 0.05 }], ['+0', 'hide', 'd4', { dur: 0.05 }],
                    ['+0', 'move', 'su', { to: [30, -20], dur: 0.05 }], ['+0', 'show', 'su', { dur: 0.05 }], ['+0', 'move', 'me', { to: [-40, 14], dur: 0.05 }],
                    ['+0', 'cam', { x: 0, y: -6, zoom: 1.75, dur: 0.05 }],
                    ['>', 'phen', 'light', { at: 'su', part: 'feet', color: '#ffc06a', r: 120, dur: 40 }],
                    ['+0', 'fade', 0, 0.9],
                    ['>', 'face', 'su', 'me'], ['+0', 'face', 'me', 'su'], ['+0', 'act', 'me', 'kneel'],
                    ['+0.3', 'say', 'su', 'Cả trăm đứa ngồi đó, chỉ có con khỉ hiểu. Ngồi dậy. Bảy mươi hai phép, ta đọc một lần.'],
                    ['>', 'act', 'me', 'stand'],
                    ['+0', 'pose', 'me', 'cast', { cast: 'seal', dur: 2.6 }],
                    ['+0.2', 'fx', 'clones', { of: 'me', n: 8, r: 150, color: '#ffe08a', dur: 2.8 }],
                    ['+0.4', 'wfx', 'levelup', { at: 'me' }],
                    ['+0.6', 'shake', 6, 0.6],
                    ['>', 'say', 'su', 'Sau này có gây họa, đừng khai ra ta. Con nhất định sẽ gây họa.'],
                    ['+0.4', 'act', 'me', 'laugh'],
                    ['>', 'act', 'me', 'bow'],
                    ['+0', 'say', 'me', 'Đệ tử nhớ rồi.'],
                    ['>', 'fade', 1, 1]
                ]
            }
        ]
    },
    wk_lo_bat_quai: {
        title: 'Lò Bát Quái', seed: 52, nien: 'tay_du',
        phan: [
            {
                stage: 'map', loc: 'bat_canh', dien: 'dan_phong', neo: [0, 330], tint: ['#3a0a04', 0.28], cam: { x: 0, y: -40, zoom: 1.4 },
                cast: {
                    lq: { npc: 'thai_thanh', name: 'Thái Thượng Lão Quân', at: [120, 34], state: 'sit', seat: 0 },
                    dt: { npc: 'dong_tu', at: [-110, 26], facing: 'right' },
                    me: { player: true, at: [0, 66], facing: 'down', hidden: true }
                },
                beats: [
                    [0, 'phen', 'embers', { dur: 60, hold: true, n: 90 }],
                    [0, 'phen', 'light', { at: [0, -30], color: '#ff7a2a', r: 170, dur: 60, hold: true }],
                    [0.4, 'title', 'Lò Bát Quái', 'Bốn mươi chín ngày', 3],
                    ['>', 'narr', 'Đao chém không đứt, sét đánh không cháy. Họ ném ngươi vào lò, đậy nắp, châm lửa thần.'],
                    ['+0.4', 'pose', 'dt', 'gesture', { cast: 'fan_flick', dur: 1.2 }], ['+1.4', 'pose', 'dt', 'gesture', { cast: 'fan_flick', dur: 1.2 }],
                    ['>', 'narr', 'Ngươi nép vào cung Tốn, chỗ có gió. Gió thổi khói vào mắt. Từ hôm đó mắt ngươi nhìn xuyên được mọi lớp da.'],
                    ['+0', 'cam', { y: -60, zoom: 1.75, dur: 2.4 }],
                    ['>', 'bubble', 'lq', 'Khò...', 1.6],
                    ['>', 'narr', 'Ngày thứ bốn mươi chín, nắp lò hé một khe.'],
                    ['+0.6', 'shake', 4, 1.2], ['+0', 'act', 'dt', 'start'],
                    ['>', 'shake', 15, 1.1], ['+0', 'flash', '#fff0c0', 0.6], ['+0', 'wfx', 'explosion', { at: [0, -20], radius: 130, color: '#ffb050' }], ['+0', 'wfx', 'flame_pillar', { at: [0, 0], radius: 90 }],
                    ['+0.05', 'show', 'me', { dur: 0.1 }], ['+0', 'pose', 'me', 'cast', { cast: 'leap_strike', dur: 0.9 }],
                    ['+0', 'move', 'dt', { by: [-90, 30], dur: 0.8, state: 'run' }], ['+0.3', 'act', 'dt', 'fall'],
                    ['+0.2', 'cam', { y: 20, zoom: 1.6, dur: 0.8 }],
                    ['>', 'say', 'me', 'Lão Quân! Lửa của lão luyện hỏng ta rồi. Giờ ta nhìn cái gì cũng ra chân tướng!'],
                    ['+0', 'face', 'me', 'lq'],
                    ['>', 'say', 'lq', 'Ừ. Đi khẽ thôi, còn mẻ đan bên kia.'],
                    ['>', 'pose', 'me', 'cast', { cast: 'whirlwind', dur: 0.8 }],
                    ['+0.3', 'move', 'me', { by: [0, 330], dur: 0.9, state: 'run' }],
                    ['+0.4', 'fade', 1, 0.6]
                ]
            },
            {
                stage: 'map', loc: 'lang_tieu', neo: 'plaza', cam: { x: 0, y: 0, zoom: 1.25 },
                cast: {
                    me: { player: true, at: [-150, 12], facing: 'right' },
                    ...Object.fromEntries([[-20, -30], [40, 26], [96, -36], [150, 18], [206, -10]].map((at, i) => [`b${i}`, { look: NPC_LOOK('m', 0, '#1b1b22', '#c9a24a', { weapon: 'spear', weaponColor: '#e8eef4', crown: 'guan', outfit: 'armor' }), name: 'Kim giáp thiên binh', plain: true, at, facing: 'me' }]))
                },
                beats: [
                    [0.4, 'narr', 'Ngươi đánh từ Đâu Suất Cung tới tận cửa Lăng Tiêu.'],
                    ['+0.6', 'strike', 'me', 'b0', { pose: 'whirlwind', fx: 'golden_palm', back: 60, toss: 40, fall: true, mag: 9 }],
                    ['+0.8', 'strike', 'me', 'b1', { pose: 'heavy_slash', fx: 'explosion', back: 70, toss: 50, fall: true, mag: 11 }],
                    ['+0.8', 'strike', 'me', 'b2', { pose: 'leap_strike', lift: 60, fx: 'golden_palm', back: 60, toss: 40, fall: true, mag: 11 }],
                    ['+0.9', 'act', 'b3', 'start'], ['+0.1', 'move', 'b3', { by: [150, -40], dur: 1, state: 'run' }], ['+0', 'move', 'b4', { by: [130, 20], dur: 1, state: 'run' }],
                    ['+0.2', 'cam', { x: 70, y: -10, zoom: 1.8, dur: 1 }],
                    ['>', 'pose', 'me', 'cast', { cast: 'sky_point', dur: 2 }], ['+0', 'wfx', 'levelup', { at: 'me', color: '#ffcf5a' }],
                    ['+0.2', 'say', 'me', 'Còn ai nữa không? Ra một lượt cho đỡ mất công!'],
                    ['>', 'narr', 'Đến lúc đó, họ mới cho người đi mời Phật Tổ.'],
                    ['+0.4', 'phen', 'godray', { at: 'me', part: 'feet', color: '#ffd479', w: 120, dur: 4 }], ['+0.2', 'face', 'me', 'up'],
                    ['>', 'fade', 1, 1]
                ]
            }
        ]
    },
    wk_nam_tram_nam: {
        title: 'Năm Trăm Năm', seed: 53, nien: 'tay_du',
        phan: [
            {
                stage: 'map', loc: 'khai_thien', neo: 'plaza', tint: ['#ffe0a0', 0.1], cam: { x: 40, y: -30, zoom: 1.05 },
                cast: {
                    me: { player: true, at: [-120, 26], facing: 'right' },
                    nl: { npc: 'nhu_lai', name: 'Như Lai', at: [140, -6], scale: 2.7, facing: 'left' },
                    cot: { prop: 'fingers', w: 270, at: [560, -120], hidden: true }
                },
                beats: [
                    [0, 'phen', 'light', { at: 'nl', color: '#ffd479', r: 190, dur: 60, hold: true }],
                    [0.4, 'title', 'Năm Ngón Tay', 'Mười vạn tám ngàn dặm', 3],
                    ['>', 'say', 'nl', 'Ngươi nhảy ra khỏi lòng bàn tay ta được thì ngôi trời là của ngươi.'],
                    ['>', 'say', 'me', 'Dễ!'], ['+0.1', 'act', 'me', 'laugh'],
                    ['>', 'pose', 'me', 'cast', { cast: 'leap_strike', dur: 0.4 }], ['+0.3', 'wfx', 'takeoff', { at: 'me' }], ['+0', 'fly', 'me', { by: [420, -260], lift: 60, dur: 0.7, ease: 'in', state: 'fly' }], ['+0.4', 'hide', 'me', { dur: 0.3 }],
                    ['>', 'show', 'cot', { dur: 0.05 }], ['+0', 'move', 'me', { to: [430, -80], dur: 0.05 }], ['+0', 'cam', { x: 530, y: -140, zoom: 1.5, dur: 1.1 }], ['+0', 'phen', 'cloud_sea', { dur: 6 }], ['+0.5', 'show', 'me', { dur: 0.2 }], ['+0', 'wfx', 'landing', { at: 'me' }],
                    ['+0.1', 'narr', 'Tận cùng trời đất có năm cây cột. Ngươi đề tên lên cột giữa cho chắc, rồi nhảy về khoe.'],
                    ['+0.4', 'move', 'me', { by: [110, 22], dur: 0.9, state: 'run' }], ['+1', 'face', 'me', 'up'], ['+0', 'pose', 'me', 'cast', { cast: 'finger', dur: 1.6 }], ['+0.5', 'wfx', 'ink_brush', { at: 'me', up: 90 }], ['+1.4', 'act', 'me', 'laugh'],
                    ['>', 'hide', 'me', { dur: 0.25 }], ['+0', 'wfx', 'takeoff', { at: 'me' }], ['+0.1', 'cam', { x: 40, y: -30, zoom: 1.3, dur: 0.9 }], ['+0', 'hide', 'cot', { dur: 0.8 }],
                    ['>', 'move', 'me', { to: [-130, 20], dur: 0.05 }], ['+0.1', 'show', 'me', { dur: 0.2 }], ['+0', 'wfx', 'landing', { at: 'me' }], ['+0', 'face', 'me', 'nl'],
                    ['>', 'say', 'nl', 'Con ngửi thử ngón tay giữa của ta xem.'],
                    ['+0.6', 'act', 'me', 'start'],
                    ['>', 'move', 'cot', { to: [-124, -470], dur: 0.05 }], ['+0', 'phen', 'giant_palm', { at: 'me', r: 300, dur: 2.2, color: '#ffd479' }], ['+0', 'tint', '#1a0e04', 0.45, 0.9],
                    ['+0.7', 'show', 'cot', { dur: 0.1 }], ['+0', 'move', 'cot', { to: [-124, 52], dur: 0.5, ease: 'in' }],
                    ['+0.5', 'shake', 18, 1.3], ['+0', 'flash', '#ffe8b0', 0.5], ['+0', 'act', 'me', 'fall'], ['+0', 'wfx', 'earth_spike', { at: 'me', radius: 120 }],
                    ['>', 'fade', 1, 0.7]
                ]
            },
            {
                stage: 'map', loc: 'ngu_hanh', neo: 'boss', cam: { x: 0, y: -6, zoom: 1.35 },
                cast: {
                    me: { player: true, at: [0, 0], facing: 'right' },
                    nui: { prop: 'fingers', w: 300, at: [128, 24] },
                    ong: { look: NPC_LOOK('m', 1, '#c9c9d6', '#7a6a4a', { hat: 'straw', beard: true }), name: 'Tiều phu', plain: true, at: [-310, 44], facing: 'right', hidden: true, carry: 'cui' },
                    con: { look: NPC_LOOK('m', 1, '#3a2a1e', '#6a7a4a', { hat: 'straw' }), name: 'Con ông tiều phu', plain: true, at: [-310, 44], facing: 'right', hidden: true, carry: 'cui' },
                    chau: { look: NPC_LOOK('m', 2, '#1b1b22', '#8a5a3a'), name: 'Cháu ông tiều phu', plain: true, at: [-310, 44], scale: 0.7, facing: 'right', hidden: true, carry: 'bat' },
                    tr: { npc: 'kim_thien', name: 'Hòa thượng gầy', at: [-320, 40], facing: 'right', z: 0.1, hidden: true }
                },
                beats: [
                    [0, 'act', 'me', 'fall', { dur: 0.05 }],
                    [0.05, 'act', 'me', 'fall'],
                    [0.3, 'narr', 'Đói thì ăn viên sắt, khát thì uống nước đồng. Năm thứ ba trăm, ngươi thôi chửi trời.'],
                    ['+0.2', 'phen', 'snow', { dur: 6 }], ['+0', 'tint', '#b8d0f0', 0.2, 1.4], ['+3.6', 'tint', '#fff0c0', 0.05, 1.2],
                    ['>', 'phen', 'petals', { dur: 8, n: 30, color: '#f2b8cc' }], ['+0', 'show', 'ong', { dur: 0.4 }], ['+0', 'move', 'ong', { to: [-104, 26], dur: 2.4 }],
                    ['>', 'say', 'ong', 'Lại là ta đây. Cơm nắm hôm nay có muối vừng.'],
                    ['+0.8', 'phen', 'item', { from: 'ong', to: 'me', shape: 'bowl', color: '#ffe6b0', dur: 2.4 }],
                    ['>', 'narr', 'Ông tiều phu kể chuyện làng dưới núi suốt bốn mươi năm. Rồi con trai ông tới thay. Rồi tới cháu ông.'],
                    ['+0.8', 'hide', 'ong', { dur: 0.7 }], ['+0.3', 'show', 'con', { dur: 0.4 }], ['+0', 'move', 'con', { to: [-108, 24], dur: 1.8 }],
                    ['+2.6', 'hide', 'con', { dur: 0.7 }], ['+0.3', 'show', 'chau', { dur: 0.4 }], ['+0', 'move', 'chau', { to: [-100, 28], dur: 1.8 }],
                    ['>1.2', 'hide', 'chau', { dur: 0.8 }],
                    ['+0.4', 'phen', 'rain', { dur: 8 }], ['+0', 'tint', '#060c20', 0.5, 1.4],
                    ['>', 'say', 'me', 'Hôm nay không có ai tới.'],
                    ['>', 'narr', 'Đêm ấy ngươi khóc lần đầu tiên. Nước mắt chảy vào kẽ đá, mùa sau mọc lên một bụi hoa dại.'],
                    ['+0', 'cam', { x: 0, y: 4, zoom: 1.95, dur: 3 }],
                    ['>', 'tint', '#fff0c0', 0.05, 1.6], ['+0', 'show', 'tr', { dur: 0.5 }], ['+0', 'move', 'tr', { to: [-104, 20], dur: 2.8 }], ['+0', 'cam', { x: -6, y: -20, zoom: 1.5, dur: 2.4 }],
                    ['>', 'say', 'tr', 'Bần tăng đi về phía tây. Trên núi có lá bùa, để bần tăng thử gỡ.'],
                    ['>', 'move', 'tr', { to: [70, -64], dur: 1.9 }], ['>', 'pose', 'tr', 'gesture', { cast: 'finger', dur: 1.2 }], ['+0.4', 'phen', 'light', { at: 'tr', part: 'top', color: '#ffd479', r: 70, dur: 2 }],
                    ['+0.9', 'shake', 14, 1.4], ['+0', 'flash', '#fff0c0', 0.6], ['+0', 'wfx', 'explosion', { at: 'me', radius: 150, color: '#ffd479' }], ['+0', 'wfx', 'earth_spike', { at: 'me', dx: 60, radius: 90 }], ['+0', 'hide', 'nui', { dur: 0.3 }],
                    ['+0.1', 'act', 'me', 'stand'], ['+0', 'pose', 'me', 'cast', { cast: 'sky_point', dur: 1.6 }],
                    ['+0.8', 'move', 'tr', { to: [-84, 16], dur: 1.6 }],
                    ['>', 'face', 'me', 'tr'], ['+0', 'say', 'me', 'Năm trăm năm. Ngươi là người đầu tiên leo lên tới đỉnh.'],
                    ['>', 'act', 'tr', 'bow'], ['>', 'fade', 1, 1]
                ]
            }
        ]
    },
    wk_tha_long: {
        title: 'Thả Sợi Lông', seed: 54, nien: 'tay_du', stage: 'map', loc: 'tay_giao', dien: 'dai_dien', neo: 'ngai', cam: { x: 0, y: -60, zoom: 1.2 },
        cast: {
            me: { player: true, at: [-52, 26], facing: 'kt' }, kt: { npc: 'kim_thien', at: [50, 20], facing: 'me' },
            bg: { npc: 'bat_gioi', at: [-140, 60], facing: 'kt' }, st: { npc: 'sa_tang', at: [136, 62], facing: 'kt' }
        },
        beats: [
            [0, 'phen', 'lotus', { at: [0, 60], r: 150, dur: 60, hold: true }], [0, 'phen', 'light', { at: [0, -120], color: '#ffd479', r: 200, dur: 60, hold: true }],
            [0.4, 'title', 'Linh Sơn', 'Cuối con đường', 3],
            ['+0.6', 'cam', { x: 0, y: -4, zoom: 1.6, dur: 2.4 }],
            ['>', 'say', 'kt', 'Tới nơi rồi. Con muốn thầy gọi con là gì? Hành Giả, Đại Thánh, hay Phật?'],
            ['>', 'say', 'me', 'Gọi Ngộ Không. Mấy cái tên kia đánh nhau mới có, tên này thầy đặt.'],
            ['+0.2', 'act', 'bg', 'laugh'], ['+0.6', 'act', 'st', 'nod'],
            ['>', 'narr', 'Ngươi đưa tay lên đầu. Vòng kim cô không còn. Không biết nó rơi mất từ lúc nào trên đường.'],
            ['+0.4', 'pose', 'me', 'gesture', { cast: 'sky_point', dur: 1.2 }],
            ['>', 'say', 'me', 'Thầy ơi, thầy niệm thử một câu xem.'],
            ['>', 'say', 'kt', 'Thầy quên mất câu ấy rồi.'], ['+0.2', 'act', 'kt', 'cry'],
            ['>', 'narr', 'Trong lòng bàn tay ngươi còn một sợi lông khỉ. Buông ra thì hết một đời.'],
            ['+0', 'cam', { x: -40, y: -10, zoom: 1.95, dur: 1.6 }],
            ['>', 'pose', 'me', 'cast', { cast: 'summon', dur: 2 }], ['+0.3', 'fx', 'orb', { from: 'me', to: [140, -330], color: '#ffe08a', dur: 2.6, r: 7, arc: 60 }],
            ['+0.6', 'wfx', 'levelup', { at: 'me', color: '#ffe08a' }], ['+0', 'cam', { x: 10, y: -110, zoom: 1.3, dur: 2.2 }],
            ['>', 'flash', '#fff6d8', 0.8], ['>', 'fade', 1, 1]
        ]
    },
    /* ----- Hỗn Độn Khai Mở ----- */
    hdk_hon_don: {
        title: 'Hỗn Độn', stage: 'chaos', seed: 11,
        cast: {
            bc: { npc: 'ban_co', name: 'Người trong trứng', at: [0, 70], scale: 2.4, facing: 'down', state: 'meditate', hidden: true },
            me: { player: true, at: [-340, 130], scale: 1.3, hidden: true, facing: 'right' }
        },
        beats: [
            [0, 'phen', 'chaos_vortex', { at: [0, -10], r: 400, dur: 34, spin: 0.3 }],
            [0.4, 'title', 'Hỗn Độn', 'Trước khi có trên và dưới', 4],
            ['>', 'narr', 'Không có trời, không có đất. Chỉ có một khối mờ đục tự cuộn vào lòng mình, chẳng biết đã cuộn bao lâu.'],
            ['>', 'phen', 'egg', { at: [0, 20], r: 170, dur: 11 }],
            ['+0.6', 'narr', 'Giữa khối ấy treo một cái trứng không vỏ. Bên trong, một người nằm co, đầu gối chạm cằm.'],
            ['>', 'show', 'bc', { dur: 2 }],
            ['+0.3', 'cam', { zoom: 1.35, y: -10, dur: 3 }],
            ['>', 'narr', 'Mười tám ngàn năm hắn lớn lên trong giấc ngủ, mỗi năm một tấc, như rễ cây chen vào đá.'],
            ['>', 'cam', { zoom: 1, x: -120, dur: 2 }],
            ['+0.2', 'show', 'me', { dur: 1 }],
            ['>', 'say', 'me', 'Đây là thứ máu Tổ Vu còn nhớ được sao?'],
            ['>', 'narr', 'Không ai đáp. Chỉ có một nhịp tim chậm đến mức giữa hai lần đập, người nghe đã quên lần trước.'],
            ['+0.4', 'shake', 4, 1.4],
            ['>', 'fade', 1, 1.2]
        ]
    },
    hdk_tinh_giac: {
        title: 'Tỉnh Giấc', stage: 'chaos', seed: 12,
        cast: {
            bc: { npc: 'ban_co', name: 'Bàn Cổ', at: [0, 120], scale: 2.2, facing: 'down', state: 'meditate' },
            m1: { creature: 'chaos', name: 'Hình thù không tên', at: [-430, 70], scale: 1.5, hidden: true, facing: 'right' },
            m2: { creature: 'demon', name: 'Bóng đặc quánh', at: [430, 60], scale: 1.5, hidden: true, facing: 'left' }
        },
        beats: [
            [0, 'phen', 'chaos_vortex', { at: [0, -20], r: 380, dur: 30, spin: 0.5 }],
            [0.3, 'title', 'Tỉnh Giấc', 'Mười tám ngàn năm đầu tiên', 3.5],
            ['>', 'narr', 'Một ngày người trong trứng mở mắt. Tối đến mức mở hay nhắm cũng chẳng khác gì.'],
            ['>', 'pose', 'bc', 'idle'],
            ['+0.2', 'bubble', 'bc', 'Chật quá.', 2.2],
            ['>', 'narr', 'Hắn duỗi tay. Trong lòng bàn tay đã có sẵn một cây rìu, nặng như thể nó mọc ra từ chính xương hắn.'],
            ['+0.5', 'pose', 'bc', 'cast', { cast: 'raise', dur: 2.5 }],
            ['+0.3', 'fx', 'burst', { at: 'bc', color: '#ffd479', dur: 1.4, n: 30 }],
            ['>', 'show', 'm1', { dur: 1 }],
            ['+0', 'show', 'm2', { dur: 1 }],
            ['+0.2', 'move', 'm1', { to: [-220, 100], dur: 2 }],
            ['+0', 'move', 'm2', { to: [220, 95], dur: 2 }],
            ['+0', 'narr', 'Những hình thù không tên trong hỗn độn quay lại nhìn. Chúng chưa từng thấy thứ gì có đường viền rõ như vậy.'],
            ['>', 'bubble', 'm1', 'Trả lại sự im lặng.', 2.4],
            ['>', 'say', 'bc', 'Sự im lặng của các ngươi đè lên ngực ta suốt mười tám ngàn năm rồi.'],
            ['>', 'pose', 'bc', 'attack', { dur: 0.6 }],
            ['+0.1', 'fx', 'slash', { at: 'm1', r: 90, color: '#ffd479', dur: 0.7 }],
            ['+0', 'fx', 'ring', { at: 'bc', r: 300, color: '#ffe9a0', dur: 1.2 }],
            ['+0', 'shake', 9, 0.9],
            ['+0.2', 'pose', 'm1', 'hit', { dur: 0.8 }],
            ['>', 'narr', 'Rìu chưa bổ trời. Nó mới chỉ vạch một đường, để hỗn độn biết có kẻ không chịu nằm yên.'],
            ['>', 'fade', 1, 1]
        ]
    },
    hdk_khai_thien: {
        title: 'Khai Thiên', stage: 'chaos', seed: 13,
        cast: { bc: { npc: 'ban_co', name: 'Bàn Cổ', at: [0, 130], scale: 2.4, facing: 'down', state: 'idle' } },
        beats: [
            [0, 'phen', 'chaos_vortex', { at: [0, -30], r: 460, dur: 9, spin: 1.1 }],
            [0.3, 'title', 'Khai Thiên', 'Một nhát rìu', 3.6],
            ['>', 'narr', 'Hắn đứng dậy. Không có chỗ để đứng, nên chỗ hắn đặt chân bắt đầu thành đất.'],
            ['>', 'pose', 'bc', 'cast', { cast: 'raise', dur: 2.6 }],
            ['+0', 'cam', { zoom: 0.85, y: -30, dur: 2.4 }],
            ['+0.3', 'narr', 'Rìu giơ lên. Hỗn độn co rúm như con thú đánh hơi được đòn sắp tới.', 2.6],
            ['>', 'pose', 'bc', 'attack', { dur: 0.8 }],
            ['+0.15', 'phen', 'axe_arc', { at: [0, -60], r: 480, dur: 2, front: true, color: '#fff3c4' }],
            ['+0.2', 'flash', '#ffffff', 0.7],
            ['+0', 'shake', 16, 1.8],
            ['+0.3', 'phen', 'sky_split', { y: -40, dur: 22, gap: 80, color: '#fff3c4', hold: true }],
            ['+0', 'phen', 'qi_split', { dur: 9 }],
            ['+0.6', 'narr', 'Cái nhẹ và trong bốc lên thành trời. Cái nặng và đục lắng xuống thành đất.'],
            ['>', 'say', 'bc', 'Đừng khép lại.'],
            ['>', 'pose', 'bc', 'cast', { cast: 'raise', dur: 9 }],
            ['+0', 'scale', 'bc', 3.3, 8],
            ['+0', 'cam', { zoom: 0.75, y: -80, dur: 8 }],
            ['+0.3', 'narr', 'Trời muốn sập về chỗ cũ, hắn lấy đầu đội lên. Mỗi ngày trời cao thêm một trượng, đất dày thêm một trượng, thân hắn dài thêm một trượng.'],
            ['>', 'narr', 'Cứ thế thêm mười tám ngàn năm, tới khi trời và đất quen với khoảng cách của nhau.'],
            ['+0.4', 'tint', '#fff3c4', 0.12, 2],
            ['>', 'fade', 1, 1.4, '#fff8e0']
        ]
    },
    hdk_hoa_than: {
        title: 'Thân Hóa Vạn Vật', stage: 'sky', seed: 14,
        cast: {
            bc: { npc: 'ban_co', name: 'Bàn Cổ', at: [0, 150], scale: 3, facing: 'down', state: 'idle' },
            me: { player: true, at: [-380, 150], scale: 1.2, facing: 'right' }
        },
        beats: [
            [0.3, 'title', 'Thân Hóa Vạn Vật', 'Người khai thiên nằm xuống', 3.6],
            ['>', 'narr', 'Trời đất đã đứng vững thì người đội trời cũng mỏi. Hắn nằm xuống, và không đứng dậy nữa.'],
            ['>', 'pose', 'bc', 'death', { dur: 60 }],
            ['+0.4', 'phen', 'cloud_sea', { dur: 26 }],
            ['+0', 'narr', 'Hơi thở cuối cùng thành gió và mây. Tiếng nói cuối cùng thành sấm.'],
            ['+0.6', 'fx', 'lightning', { from: [-200, -300], to: [-120, 60], color: '#cfe0ff', dur: 0.6 }],
            ['>', 'phen', 'sun_moon', { at: 'bc', part: 'top', dur: 22, hold: true }],
            ['+0.3', 'narr', 'Mắt trái bay lên làm mặt trời, mắt phải thành mặt trăng.'],
            ['>', 'phen', 'stars_fall', { color: '#dfe8ff', dur: 4, n: 34 }],
            ['+0.2', 'narr', 'Tóc và râu tản ra khắp vòm cao, thành những vì sao còn ấm.'],
            ['>', 'phen', 'rivers', { dur: 14, hold: true }],
            ['+0.2', 'narr', 'Máu chảy thành sông, gân mạch hóa đường đi.'],
            ['>', 'phen', 'mountains_rise', { dur: 11, hold: true }],
            ['+0.2', 'narr', 'Tứ chi dựng thành núi, da thịt trải thành ruộng đồng.'],
            ['>', 'hide', 'bc', { dur: 2 }],
            ['+0.4', 'fx', 'orb', { from: [0, 40], to: [-260, -230], color: '#ffe9a0', dur: 1.6, arc: 60 }],
            ['+0.2', 'fx', 'orb', { from: [0, 40], to: [0, -250], color: '#fff3c4', dur: 1.6 }],
            ['+0.2', 'fx', 'orb', { from: [0, 40], to: [260, -230], color: '#ff8a4c', dur: 1.6, arc: 60 }],
            ['+0', 'narr', 'Ba sợi ý nghĩ cuối cùng rời khỏi thân, mỗi sợi bay về một phương, không sợi nào ngoái lại.'],
            ['>', 'fx', 'burst', { at: [0, 120], color: '#c0342a', dur: 1.6, n: 12 }],
            ['+0', 'narr', 'Còn máu nóng nhất trong tim nhỏ xuống mười hai giọt. Mỗi giọt mở mắt thành một người.'],
            ['>', 'say', 'me', 'Thì ra cả thế giới này là một người đã nằm xuống.'],
            ['>', 'fade', 1, 1.2]
        ]
    },

    /* ----- Tử Tiêu Giảng Đạo: lần thứ nhất ----- */
    ttc_ba_ngan_khach: {
        title: 'Tử Tiêu Cung', seed: 21, nien: 'giang_1',
        phan: [
            {
                stage: 'map', loc: 'tu_tieu', neo: [3600, 2770], cam: { x: 0, y: -30, zoom: 1.3 },
                cast: {
                    dt: { ...TTC_DONG_TU, at: [0, -70], facing: 'down', carry: 'den' },
                    hv: { npc: 'hong_van', at: [-250, 60], facing: 'right', hidden: true }, tn: { npc: 'tran_nguyen', at: [-310, 66], facing: 'right', hidden: true },
                    th: { npc: 'thong_thien', at: [260, 40], facing: 'left', hidden: true }, nt: { npc: 'nguyen_thuy', at: [310, 30], facing: 'left', hidden: true }, tt: { npc: 'thai_thanh', at: [360, 44], facing: 'left', hidden: true },
                    cb: { npc: 'con_bang', at: [420, -260], facing: 'left', hidden: true },
                    ...ttcKhach([[-300, 10], [-360, 40], [-330, 90], [300, 90], [360, 70], [330, 120]], { state: 'idle', facing: 'up', hidden: true })
                },
                beats: [
                    [0, 'phen', 'cloud_sea', { dur: 60, hold: true }],
                    [0.4, 'title', 'Tử Tiêu Cung', 'Trước lần giảng đạo thứ nhất', 3.4],
                    ...ke('Trận Tiên Ma nguội rồi. Đạo nhân áo xám đi vào ba mươi ba tầng trời, ngồi xuống một mình, và thành vị Thánh đầu tiên.', 0, -40),
                    ...ke('Dưới kia cao nhất là Đại La Kim Tiên. Trên Đại La còn gì, chưa ai leo tới mà về kể.', 0, -20),
                    ...ke('Một sớm, có lời truyền khắp Hồng Hoang: Tử Tiêu Cung mở cửa giảng đạo, ai tới được thì nghe.', 0, -30),
                    ['+0.6', 'phen', 'light', { at: 'dt', color: '#c58bff', r: 120, dur: 5 }],
                    ...ke('Ba ngàn khách kéo tới. Có kẻ là quả núi biết đi, có kẻ là con sông vừa học nói.', 0, 0),
                    ...[0, 1, 2, 3, 4, 5].flatMap(i => [['+0.15', 'show', `k${i}`, { dur: 0.4 }], ['+0', 'move', `k${i}`, { by: [i < 3 ? 150 + i * 16 : -140 - i * 12, -56 - (i % 3) * 8], dur: 3.4 }]]),
                    ...noi('dt', 'Lão gia dặn: qua cửa thì bỏ giày, bỏ kiếm, bỏ cả chuyện ai hơn ai.', 0, -50),
                    ['>', 'show', 'th', { dur: 0.4 }], ['+0', 'show', 'nt', { dur: 0.4 }], ['+0', 'show', 'tt', { dur: 0.4 }], ['+0', 'move', 'th', { to: [96, -10], dur: 2 }], ['+0', 'move', 'nt', { to: [150, -26], dur: 2.1 }], ['+0', 'move', 'tt', { to: [196, -6], dur: 2.2 }],
                    ...noi('th', 'Bỏ kiếm thì được. Chuyện kia để ta nghĩ đã.', 70, -20), ['+0.3', 'act', 'th', 'laugh'],
                    ...noi('nt', 'Đi thẳng hàng vào.', 110, -20),
                    ['>', 'show', 'hv', { dur: 0.4 }], ['+0', 'show', 'tn', { dur: 0.4 }], ['+0', 'move', 'hv', { to: [-70, 8], dur: 1.7, state: 'run' }], ['+0', 'move', 'tn', { to: [-170, 20], dur: 2.4 }],
                    ...noi('tn', 'Đi chậm thôi. Cung có chạy mất đâu mà vội.', -110, 0),
                    ...noi('hv', 'Ta vào trước giữ chỗ cho ngươi!', -80, 0), ['+0.1', 'act', 'hv', 'laugh'], ['>', 'move', 'hv', { to: [-10, -64], dur: 1, state: 'run' }], ['+0.7', 'hide', 'hv', { dur: 0.4 }],
                    ['>', 'show', 'cb', { dur: 0.2 }], ['+0', 'fly', 'cb', { to: [60, -40], dur: 1.1, lift: 40, ease: 'in' }], ['+1', 'wfx', 'landing', { at: 'cb' }], ['+0', 'shake', 7, 0.5], ['+0', 'act', 'dt', 'start'],
                    ...noi('cb', 'Tránh ra. Ta bay từ Bắc Minh tới đây, dọc đường chưa nhắm mắt lần nào.', 40, -20),
                    ['>', 'fade', 1, 0.8]
                ]
            },
            {
                ...TTC_DIEN, tint: ['#7a3ad0', 0.12], cam: { x: 0, y: 60, zoom: 1.3 },
                cast: {
                    ...ttcGhe(), ...ttcDen(), ...ttcKhach(TTC_HAI_BEN),
                    hq: { npc: 'dao_to', at: [0, -40], scale: 1.9, facing: 'down', state: 'meditate', hidden: true },
                    tt: { npc: 'thai_thanh', at: [-420, 262], facing: 'up' }, nt: { npc: 'nguyen_thuy', at: [-350, 270], facing: 'up' }, th: { npc: 'thong_thien', at: [-290, 262], facing: 'up' },
                    no: { npc: 'nu_oa', at: [220, 262], facing: 'up' }, hv: { npc: 'hong_van', at: [40, 280], facing: 'up' }, cb: { npc: 'con_bang', at: [450, 262], facing: 'up' },
                    tn: { npc: 'tran_nguyen', at: [100, 296], facing: 'up' }, nd: { npc: 'nhien_dang', at: [-160, 206], facing: 'up', state: 'meditate' }
                },
                beats: [
                    ...ttcKhung('#ffd98a', '#fff0d0'), [0.3, 'narr', 'Trước bục giảng đặt sẵn sáu chiếc bồ đoàn. Không ai nói để làm gì, nhưng ba ngàn người đều đếm được là chỉ có sáu.'],
                    ['+0.8', 'fly', 'tt', { to: [-300, 152], dur: 1.8, lift: 40 }], ['+0.25', 'fly', 'nt', { to: [-180, 152], dur: 1.8, lift: 40 }], ['+0.25', 'fly', 'th', { to: [-60, 152], dur: 1.8, lift: 40 }], ['+0.25', 'fly', 'no', { to: [60, 152], dur: 1.8, lift: 30 }],
                    ['+0.3', 'fly', 'cb', { to: [300, 152], dur: 1.2, lift: 50, ease: 'in' }],
                    ...noi('th', 'Đại sư huynh, chiếc đầu là của huynh.', -180, 110), ['+0', 'face', 'th', 'left'],
                    ...noi('tt', 'Chiếc nào chẳng là bồ đoàn. Ngồi đi.', -240, 110),
                    ['>', 'pose', 'tt', 'meditate'], ['+0.1', 'pose', 'nt', 'meditate'], ['+0.1', 'pose', 'th', 'meditate'], ['+0.1', 'pose', 'no', 'meditate'], ['+0.1', 'pose', 'cb', 'meditate'],
                    ['>', 'move', 'hv', { to: [176, 172], dur: 1.6 }], ['+0', 'move', 'tn', { to: [230, 214], dur: 2 }],
                    ...noi('hv', 'Lão Trấn, còn đúng một chỗ. Ngươi ngồi đi, ta đứng cũng được.', 190, 130), ['+0', 'face', 'hv', 'tn'],
                    ...noi('tn', 'Ngươi chạy trước giữ chỗ thì ngươi ngồi. Ta trồng cây, đứng quen rồi.', 210, 130),
                    ['>', 'move', 'hv', { to: [180, 152], dur: 0.6 }], ['>', 'pose', 'hv', 'meditate'], ['+0', 'move', 'tn', { to: [330, 214], dur: 1.6 }],
                    ['>', 'cam', { x: 0, y: 40, dur: 1.2 }], ['+0.2', 'phen', 'pillar', { at: [0, -40], color: '#c58bff', dur: 3, w: 70 }], ['+0.6', 'show', 'hq', { dur: 1.8 }],
                    ...noi('hq', 'Ngồi đâu cũng được. Đạo không chia hàng ghế.', 0, 40),
                    ...ke('Nói vậy, nhưng ba ngàn cặp mắt vẫn nhìn vào sáu chiếc ghế.', 0, 100),
                    ['>', 'pose', 'hq', 'cast', { cast: 'raise', dur: 3 }],
                    ...ke('Đạo Tổ nhấc tay, sắp nói câu đầu tiên. Đúng lúc ấy, ngoài thềm có tiếng người khóc.', 0, 90),
                    ['+1.6', 'face', 'hv', 'down'], ['>', 'fade', 1, 1.2]
                ]
            }
        ]
    },
    ttc_bo_doan: {
        title: 'Sáu Bồ Đoàn', seed: 22, nien: 'giang_1', ...TTC_DIEN, tint: ['#7a3ad0', 0.12], cam: { x: 60, y: 70, zoom: 1.3 },
        cast: {
            ...ttcGhe(), ...ttcDen(), ...ttcKhach(TTC_HAI_BEN),
            hq: { npc: 'dao_to', at: [0, -40], scale: 1.9, facing: 'down', state: 'meditate' },
            tt: { npc: 'thai_thanh', at: [-300, 152], state: 'meditate', facing: 'up' }, nt: { npc: 'nguyen_thuy', at: [-180, 152], state: 'meditate', facing: 'up' }, th: { npc: 'thong_thien', at: [-60, 152], state: 'meditate', facing: 'up' },
            no: { npc: 'nu_oa', at: [60, 152], state: 'meditate', facing: 'up' }, me: { player: true, at: [180, 152], state: 'meditate', facing: 'up' }, cb: { npc: 'con_bang', at: [300, 152], state: 'meditate', facing: 'up' },
            td: { npc: 'tiep_dan', at: [20, 300], facing: 'up', hidden: true }, cd: { npc: 'chuan_de', at: [80, 306], facing: 'up', hidden: true }
        },
        beats: [
            ...ttcKhung('#ffd98a', '#fff0d0'), [0.3, 'title', 'Sáu Bồ Đoàn', 'Lần giảng đạo thứ nhất', 3.4],
            ...ke('Sáu bồ đoàn đều có chủ. Hai chiếc cuối là một người áo đỏ hay cười và một kẻ áo xanh thẫm bay từ Bắc Minh.', 160, 90),
            ['>', 'show', 'td', { dur: 0.6 }], ['+0', 'show', 'cd', { dur: 0.6 }], ['+0', 'move', 'td', { to: [400, 170], dur: 2.8 }], ['+0.2', 'move', 'cd', { to: [462, 178], dur: 2.8 }], ['+0', 'cam', { x: 340, y: 90, dur: 2.4 }],
            ...noi('td', 'Tây Phương đất cằn, người đói. Bần đạo đi bộ ba vạn năm mới tới, vẫn muộn.', 340, 90),
            ...ke('Tiếp Dẫn khóc không thành tiếng. Nước mắt rơi trên sàn tím, mọc lên hai búp sen nhỏ.', 340, 100),
            ['+0.3', 'act', 'td', 'cry'], ['+0.6', 'phen', 'lotus', { at: [372, 196], r: 42, color: '#ffd479', dur: 16 }], ['+0.7', 'phen', 'lotus', { at: [430, 204], r: 34, color: '#ffb0c8', dur: 15 }], ['+0.7', 'phen', 'lotus', { at: [330, 214], r: 26, color: '#ffd479', dur: 14 }], ['+0', 'phen', 'petals', { dur: 12, n: 24, color: '#ffd0dc' }],
            ...noi('cd', 'Sư huynh ta khóc thay cho cả Tây Phương. Chư vị đạo hữu, có ai thương xót?', 360, 90),
            ...ke('Cả cung lặng đi. Ai cũng nghe, không ai đứng dậy.', 0, 100),
            ['>', 'cam', { x: 280, y: 90, dur: 0.8 }], ['+0.3', 'bubble', 'cb', 'Khò...', 1.8],
            ...ke('Côn Bằng ngáy to hơn lúc nãy một chút.', 280, 90),
            ...ke('Ngươi đang ngồi trên chiếc bồ đoàn thứ năm. Lúc này ngươi là Hồng Vân, và đến lượt ngươi nghĩ.', 180, 90),
            ['>', 'fade', 1, 1]
        ]
    },
    ttc_giang_mot: {
        title: 'Lần Giảng Thứ Nhất', seed: 24, nien: 'giang_1', ...TTC_DIEN, tint: ['#7a3ad0', 0.12], cam: { x: 240, y: 80, zoom: 1.3 },
        cast: {
            ...ttcGhe(), ...ttcDen(), ...ttcKhach(TTC_HAI_BEN),
            hq: { npc: 'dao_to', at: [0, -40], scale: 1.9, facing: 'down', state: 'meditate' },
            tt: { npc: 'thai_thanh', at: [-300, 152], state: 'meditate', facing: 'up' }, nt: { npc: 'nguyen_thuy', at: [-180, 152], state: 'meditate', facing: 'up' }, th: { npc: 'thong_thien', at: [-60, 152], state: 'meditate', facing: 'up' },
            no: { npc: 'nu_oa', at: [60, 152], state: 'meditate', facing: 'up' }, td: { npc: 'tiep_dan', at: [180, 152], state: 'meditate', facing: 'up' }, cb: { npc: 'con_bang', at: [300, 152], state: 'meditate', facing: 'up' },
            cd: { npc: 'chuan_de', at: [396, 176], facing: 'left' }, me: { player: true, at: [130, 216], facing: 'up' }, tn: { npc: 'tran_nguyen', at: [200, 226], facing: 'left' }
        },
        beats: [
            ...ttcKhung('#ffd98a', '#fff0d0'), [0.4, 'narr', 'Tiếp Dẫn có chỗ rồi. Chuẩn Đề vẫn đứng, mắt còn ướt, nhìn sang chiếc ghế bên cạnh.'],
            ...noi('cd', 'Vị này cũng đi đường xa tới. Ngủ ngon quá, bần đạo không nỡ gọi.', 340, 90),
            ...noi('nt', 'Khoác lông đội vảy mà đòi ngồi ngang Tam Thanh, lại còn ngáy. Đứng lên đi cho gọn.', -140, 90),
            ...ke('Chuẩn Đề ghé xuống một góc ghế. Rồi hai góc. Côn Bằng mở mắt ra thì thấy mình đang ngồi dưới sàn, trước mặt ba ngàn người.', 300, 100),
            ['+0.8', 'move', 'cd', { to: [342, 154], dur: 1.2 }], ['+1.8', 'move', 'cd', { to: [304, 152], dur: 1.2 }], ['+0.1', 'move', 'cb', { to: [392, 208], dur: 0.9 }], ['+0.9', 'act', 'cb', 'fall', { dur: 0.6 }], ['+0', 'pose', 'cd', 'meditate'], ['+0', 'shake', 5, 0.4], ['+0.8', 'act', 'cb', 'stand'], ['+0', 'pose', 'cb', 'idle'],
            ...noi('cb', 'Đó là ghế của ta.', 340, 110), ['+0', 'face', 'cb', 'left'],
            ...ke('Trên bục, Hồng Quân thấy hết. Ông không nói gì.', 0, 40),
            ['>', 'cam', { x: 270, y: 120, dur: 0.8 }], ['+0', 'face', 'cb', 'me'], ['+0', 'face', 'me', 'cb'],
            ...noi('cb', 'Ngươi không đứng lên trước thì đâu ai dám đuổi ta.', 270, 120),
            ...noi('me', 'Đạo hữu, ta không nghĩ tới...', 200, 120), ['+0.1', 'act', 'me', 'bow'],
            ['>', 'face', 'cb', 'right'], ['+0', 'move', 'cb', { to: [470, 214], dur: 2 }],
            ...noi('hq', 'Đủ người rồi. Nghe đây.', 0, 40),
            ['>', 'pose', 'hq', 'cast', { cast: 'raise', dur: 9 }], ['+0', 'phen', 'formation', { at: [0, 30], r: 330, color: '#c58bff', dur: 14 }], ['+0', 'move', 'me', { to: [116, 214], dur: 0.8 }], ['+0.2', 'pose', 'me', 'meditate'], ['+0.1', 'pose', 'tn', 'meditate'],
            ...noi('hq', 'Bài thứ nhất: thế nào là Đại La. Là khi ngươi của hôm qua, hôm nay và ngày mai chịu ngồi chung một chỗ mà không cãi nhau.', 0, 40),
            ...ke('Đạo Tổ giảng ba ngàn năm. Khách nào ngủ gật hóa thành đá, khách nào thức trọn thì đứng vững ở Đại La.', 0, 110),
            ['+0.4', 'phen', 'stars_fall', { color: '#d9c2ff', dur: 5, n: 24 }],
            ...noi('th', 'Trên Đại La còn gì nữa không, lão sư?', -60, 90),
            ...noi('hq', 'Còn. Lần sau ta giảng. Ai nhớ được lời hôm nay thì quay lại.', 0, 40),
            ['>', 'fade', 1, 1.2]
        ]
    },

    /* ----- Lần thứ hai: chém tam thi ----- */
    ttc_giang_hai: {
        title: 'Chém Tam Thi', seed: 25, nien: 'giang_2',
        phan: [
            {
                ...TTC_DIEN, tint: ['#1c0c48', 0.34], cam: { x: 120, y: 90, zoom: 1.3 },
                cast: {
                    ...ttcGhe(), ...ttcDen(), ...ttcKhach([[-470, 196], [-400, 240], [-250, 250], [-110, 252], [420, 246], [490, 200]]),
                    hq: { npc: 'dao_to', at: [0, -40], scale: 1.9, facing: 'down', state: 'meditate' },
                    tt: { npc: 'thai_thanh', at: [-300, 152], state: 'meditate', facing: 'up' }, nt: { npc: 'nguyen_thuy', at: [-180, 152], state: 'meditate', facing: 'up' }, th: { npc: 'thong_thien', at: [-60, 152], state: 'meditate', facing: 'up' },
                    no: { npc: 'nu_oa', at: [60, 152], state: 'meditate', facing: 'up' }, td: { npc: 'tiep_dan', at: [180, 152], state: 'meditate', facing: 'up' }, cd: { npc: 'chuan_de', at: [300, 152], state: 'meditate', facing: 'up' },
                    me: { player: true, at: [150, 232], state: 'meditate', facing: 'right' }, tn: { npc: 'tran_nguyen', at: [226, 236], state: 'meditate', facing: 'left' }, cb: { npc: 'con_bang', at: [-490, 130], facing: 'right', state: 'meditate' },
                    bong: { npc: 'hong_van', name: '', mo: 0.75, at: [60, 236], facing: 'me', hidden: true }
                },
                beats: [
                    [0, 'phen', 'petals', { dur: 90, hold: true, n: 24, color: '#b48ae0' }],
                    ...ttcKhung('#b89aff', '#c8b0ff'), [0.3, 'title', 'Chém Tam Thi', 'Lần giảng đạo thứ hai', 3.4],
                    ...ke('Một vạn năm sau, cung mở lần nữa. Lần này không ai khóc. Sáu chiếc ghế có người ngồi từ lúc trời chưa sáng.', 0, 100),
                    ...ke('Ngươi tới đúng giờ nên hết chỗ. Ngươi trải vạt áo xuống sàn, ngồi cạnh Trấn Nguyên Tử, bổ một quả dưa.', 190, 130),
                    ['+1.4', 'phen', 'item', { from: 'me', to: 'tn', shape: 'bowl', color: '#e0584a', dur: 2.6 }],
                    ...noi('tn', 'Vào Tử Tiêu Cung nghe đạo mà mang theo dưa.', 200, 130),
                    ...noi('me', 'Ngồi dưới đất thì phải có gì ăn chứ. Hạt đừng vứt, ta đem về trồng trước sân nhà ngươi.', 180, 130), ['+0.1', 'act', 'me', 'laugh'],
                    ...noi('hq', 'Lần trước có người hỏi trên Đại La còn gì. Bậc ấy tên là Chuẩn Thánh.', 0, 40),
                    ...ke('Ba ngàn khách cùng nín thở. Từ lúc có trời, đây là lần đầu hai chữ ấy được nói ra.', 0, 110),
                    ['>', 'pose', 'hq', 'cast', { cast: 'raise', dur: 8 }], ['+0', 'phen', 'formation', { at: [0, 30], r: 330, color: '#e8d8ff', dur: 12 }],
                    ...noi('hq', 'Trong mỗi người có ba kẻ ở nhờ: kẻ thích làm ơn, kẻ thích hơn thua, và kẻ chỉ biết có mình. Chém được một kẻ thì bước lên bậc ấy.', 0, 40),
                    ...noi('hq', 'Kiếm thì ai cũng có. Khó là phải nhìn thẳng mặt kẻ mình sắp chém.', 0, 40),
                    ['>', 'cam', { x: -240, y: 100, dur: 0.9 }], ...chemThi('tt', '#e8f4ff'),
                    ...noi('tt', 'Nhẹ người thật.', -240, 100),
                    ['>', 'cam', { x: -110, y: 100, dur: 0.7 }], ...chemThi('nt', '#ffe9a0'), ...chemThi('th', '#ff9a7a', '+0'),
                    ['>', 'cam', { x: 170, y: 100, dur: 0.8 }], ...chemThi('no', '#7be4a3'), ...chemThi('td', '#ffd479', '+0'), ...chemThi('cd', '#ffd479', '+0'),
                    ...ke('Từng vòng sáng sau lưng đổi sang một bậc chưa ai có trước hôm nay. Nhiều người khác vung kiếm, chỉ chém trúng gió.', 0, 110),
                    ['>', 'cam', { x: -420, y: 100, dur: 1 }],
                    ...ke('Ở góc tối, cái bóng của Côn Bằng bảo hắn: thôi, bỏ qua chuyện cái ghế đi. Hắn chém đúng cái bóng ấy.', -420, 100),
                    ['+2.2', 'pose', 'cb', 'cast', { cast: 'heavy_slash', dur: 1 }], ['+0.4', 'wfx', 'shadow_claw', { at: 'cb', dx: 46, up: 34 }], ['+0', 'flash', '#3a2050', 0.4], ['+0.2', 'canh', 'cb', [18, 0]], ['+0', 'phen', 'light', { at: 'cb', color: '#5a8ac0', r: 90, dur: 3 }],
                    ...noi('me', 'Lão Trấn, kẻ ở nhờ trong ngươi là kẻ nào?', 180, 130),
                    ...noi('tn', 'Kẻ tiếc quả trên cây. Của ngươi?', 200, 130),
                    ...noi('me', 'Chưa thấy mặt.', 160, 130),
                    ['>', 'cam', { x: 100, y: 130, dur: 0.8 }], ['+0.1', 'show', 'bong', { dur: 1.4 }], ['+0', 'phen', 'light', { at: 'bong', color: '#ff8a7a', r: 80, dur: 6 }],
                    ...ke('Rồi có người ngồi xuống trước mặt ngươi. Cũng áo đỏ, cũng cười, và đang đợi ngươi nói một câu gì đó.', 100, 130),
                    ['>', 'fade', 1, 1]
                ]
            },
            {
                ...TTC_DIEN, tint: ['#1c0c48', 0.4], cam: { x: 20, y: 110, zoom: 1.3 },
                cast: {
                    ...ttcGhe(), ...ttcDen(), td: { npc: 'tiep_dan', at: [180, 152], state: 'meditate', facing: 'up', canh: [18, 0] },
                    me: { player: true, name: 'Hồng Vân Đạo Nhân', at: [-60, 222], facing: 'right', canh: [17, 3] }, bong: { npc: 'hong_van', name: 'Cái bóng áo đỏ', danh: 'Kẻ thích làm ơn', at: [90, 216], facing: 'me', plain: true },
                    tn: { npc: 'tran_nguyen', at: [-210, 230], facing: 'right', canh: [18, 0] }
                },
                beats: [
                    [0, 'phen', 'petals', { dur: 90, hold: true, n: 24, color: '#ff8a7a' }],
                    ...ttcKhung('#b89aff', '#c8b0ff', 3), [0.3, 'narr', 'Cái bóng áo đỏ nhìn lên hàng ghế trên. Trên chiếc thứ năm, có người khác đang ngồi.'], ['+0.6', 'face', 'bong', 'up'], ['+0', 'cam', { x: 120, y: 110, dur: 1.4 }],
                    ['>', 'face', 'bong', 'me'], ...noi('bong', 'Nhường rồi, đã có ai cảm ơn ngươi cho tử tế chưa?', 40, 120),
                    ...noi('me', 'Có. Ông ấy khóc.', 0, 120),
                    ...noi('bong', 'Khóc đâu phải cảm ơn. Ngươi vẫn đang đợi. Ta chính là cái phần đợi ấy.', 50, 120),
                    ...noi('me', 'Vậy thì xin lỗi. Ta lại phải đứng dậy lần nữa.', 0, 120), ['+0.2', 'act', 'me', 'bow'],
                    ['>', 'strike', 'me', 'bong', { pose: 'sword_dance', fx: 'phoenix_wing', back: 40, mag: 11 }], ['>0.1', 'act', 'bong', 'fall'],
                    ...ke('Cái bóng ngã xuống, nhẹ như một vạt áo. Trước khi tan, nó nói: "Không ai cảm ơn cũng được nhỉ."', 60, 120), ['+2.4', 'hide', 'bong', { dur: 1.8 }],
                    ['>', 'canh', 'me', [18, 0]], ['+0', 'wfx', 'levelup', { at: 'me', color: '#ff8a7a' }], ['+0', 'phen', 'light', { at: 'me', color: '#ffb0a0', r: 120, dur: 5 }], ['+0', 'flash', '#ffe0d8', 0.5], ['+0', 'cam', { x: -60, y: 110, dur: 0.9 }], ['+0.9', 'move', 'tn', { to: [-150, 226], dur: 1 }],
                    ['+1.6', 'say', 'tn', 'Lên được rồi. Ta với ngươi, chung một ngày.'],
                    ...noi('me', 'Vậy là sau này cãi nhau không ai lớn hơn ai.', -80, 120), ['+0.2', 'act', 'tn', 'laugh'],
                    ...noi('tn', 'Nghe hết lần ba thì ghé nhà ta. Cây ra quả rồi, trà ta tự phơi.', -100, 120),
                    ...noi('me', 'Pha sẵn hai chén nhé. Ta đi chậm.', -80, 120),
                    ...ke('Hồng Vân nhặt hai hạt dưa dưới sàn, lau sạch, bỏ vào tay áo.', -60, 120), ['+0.3', 'act', 'me', 'bow'], ['+0.6', 'phen', 'item', { at: 'me', shape: 'hat', color: '#ffe9b0', dur: 3.4 }],
                    ['>', 'fade', 1, 1]
                ]
            }
        ]
    },

    /* ----- Lần thứ ba: chia tử khí, Phân Bảo Nham, Đạo Tổ về hẳn ----- */
    ttc_tu_khi: {
        title: 'Hồng Mông Tử Khí', seed: 23, nien: 'giang_3',
        phan: [
            {
                ...TTC_DIEN, tint: ['#c06020', 0.16], cam: { x: 0, y: 70, zoom: 1.3 },
                cast: {
                    ...ttcGhe(), ...ttcDen(), ...ttcKhach([[-320, 250], [-220, 254], [-110, 256], [90, 256], [470, 200], [400, 250]]),
                    hq: { npc: 'dao_to', at: [0, -40], scale: 1.9, facing: 'down', state: 'meditate' },
                    tt: { npc: 'thai_thanh', at: [-300, 152], state: 'meditate', facing: 'up' }, nt: { npc: 'nguyen_thuy', at: [-180, 152], state: 'meditate', facing: 'up' }, th: { npc: 'thong_thien', at: [-60, 152], state: 'meditate', facing: 'up' },
                    no: { npc: 'nu_oa', at: [60, 152], state: 'meditate', facing: 'up' }, td: { npc: 'tiep_dan', at: [180, 152], state: 'meditate', facing: 'up' }, cd: { npc: 'chuan_de', at: [300, 152], state: 'meditate', facing: 'up' },
                    hv: { npc: 'hong_van', at: [180, 236], state: 'meditate', facing: 'up' }, tn: { npc: 'tran_nguyen', at: [256, 238], state: 'meditate', facing: 'up' },
                    nd: { npc: 'nhien_dang', at: [-20, 210], state: 'meditate', facing: 'up' },
                    cb: { npc: 'con_bang', at: [-420, 196], facing: 'right' }, dq: { npc: 'de_tuan', at: [-590, 176], facing: 'right' }, tq: { npc: 'thai_nhat', at: [-540, 226], facing: 'right' }
                },
                beats: [
                    ...ttcKhung('#ff9a4a', '#ffb878'), [0.3, 'title', 'Hồng Mông Tử Khí', 'Lần giảng đạo thứ ba', 3.6],
                    ...noi('hq', 'Hai lần trước ta dạy các ngươi leo. Lần này nói chỗ leo tới: Thánh.', 0, 40),
                    ...noi('hq', 'Thái Thanh, Nguyên Thủy, Thông Thiên, làm đệ tử chân truyền của ta. Nữ Oa cũng vậy. Tiếp Dẫn, Chuẩn Đề, ký danh.', 0, 40),
                    ['+1', 'act', 'tt', 'bow'], ['+0.3', 'act', 'nt', 'bow'], ['+0.3', 'act', 'th', 'bow'], ['+0.4', 'act', 'no', 'bow'],
                    ...noi('cd', 'Ký danh cũng là danh! Sư huynh, mình có thầy rồi.', 240, 90), ['+0.4', 'act', 'td', 'cry'],
                    ...ke('Đạo Tổ mở bàn tay. Trong đó có mấy luồng khí tím, mỏng như hơi thở người già lúc rạng sáng.', 0, 40),
                    ['+0.2', 'pose', 'hq', 'cast', { cast: 'raise', dur: 12 }], ['+0', 'phen', 'light', { at: 'hq', part: 'top', color: '#c58bff', r: 110, dur: 10 }],
                    ...noi('hq', 'Thứ này không làm các ngươi mạnh hơn. Nó chỉ cho các ngươi một chỗ ngồi trên trời mà không ai đuổi được.', 0, 40),
                    ['>', 'cam', { x: 0, y: 90, dur: 0.6 }], ['+0', 'phen', 'purple_qi', { at: 'hq', targets: ['tt', 'nt', 'th', 'no', 'td', 'cd'], dur: 6, stagger: 0.07 }],
                    ['+0.3', 'narr', 'Ông đếm thành tiếng: một, hai, ba, bốn, năm, sáu. Mỗi luồng tự tìm đúng một người.'], ...['tt', 'nt', 'th', 'no', 'td', 'cd'].map((id, i) => [i ? '+0.42' : '+1.4', 'phen', 'light', { at: id, color: '#c58bff', r: 74, dur: 5 }]),
                    ...ke('Rồi ông ngừng, nhìn xuống cuối hàng một lúc lâu. Trong lòng bàn tay vẫn còn một sợi.', 0, 40),
                    ['+1.2', 'phen', 'light', { at: 'hq', color: '#c58bff', r: 60, dur: 4 }],
                    ...noi('hq', 'Hồng Vân.', 0, 40), ['+0.5', 'act', 'hv', 'start'],
                    ...noi('hv', 'Ta à? Ta ngồi dưới đất mà.', 180, 130), ['+0', 'pose', 'hv', 'idle'],
                    ['>', 'fx', 'orb', { from: 'hq', to: 'hv', color: '#c58bff', dur: 1.6, arc: 60, r: 9 }], ['+0', 'cam', { x: 170, y: 120, dur: 1.4 }], ['+1.4', 'phen', 'light', { at: 'hv', color: '#c58bff', r: 80, dur: 5 }],
                    ...ke('Sợi thứ bảy chui vào tay áo đỏ. Đạo Tổ trao nó mà không đếm.', 180, 120),
                    ...noi('hq', 'Sáu sợi kia có ghế. Sợi này không có. Giữ được hay không là ở ngươi.', 0, 40),
                    ['>', 'cam', { x: -460, y: 100, dur: 1.2 }],
                    ...ke('Ba ngàn khách quay lại nhìn. Ở góc tối, có mấy người nhìn lâu hơn cả.', -460, 100),
                    ...noi('dq', 'Yêu tộc trăm vạn miệng ăn, không được sợi nào. Người ngồi đất lại có.', -480, 110),
                    ...noi('cb', 'Cái ghế ấy vốn là của ta.', -470, 100),
                    ['>', 'fade', 1, 0.9]
                ]
            },
            {
                stage: 'map', loc: 'tu_tieu', neo: 'boss', cam: { x: 0, y: -84, zoom: 1.3 },
                cast: {
                    vach: { prop: 'crag', w: 400, at: [0, -70] }, vach2: { prop: 'crag', v: 1, w: 250, at: [-190, -60], flip: true }, vach3: { prop: 'crag', v: 2, w: 240, at: [196, -62] },
                    tt: { npc: 'thai_thanh', at: [-230, 10], facing: 'right' }, nt: { npc: 'nguyen_thuy', at: [-170, 34], facing: 'up' }, th: { npc: 'thong_thien', at: [-90, 14], facing: 'up' }, no: { npc: 'nu_oa', at: [70, 26], facing: 'up' },
                    td: { npc: 'tiep_dan', at: [220, 30], facing: 'left' }, cd: { npc: 'chuan_de', at: [150, 14], facing: 'up' }, hv: { npc: 'hong_van', at: [-320, 90], facing: 'right', hidden: true }, tn: { npc: 'tran_nguyen', at: [-380, 96], facing: 'right', hidden: true }
                },
                beats: [
                    [0, 'phen', 'cloud_sea', { dur: 120, hold: true }], ...[['orb', '#ffd479', -196, -92], ['book', '#ffe9b0', -120, -176], ['sword', '#ffe0c8', -52, -196], ['orb', '#ff8a7a', 24, -206], ['scroll', '#f4f0e6', 92, -186], ['orb', '#7be4a3', 158, -150], ['sword', '#d8ecff', 196, -104], ['bundle', '#ffb0c8', -160, -132], ['orb', '#8ac8ff', 58, -146], ['book', '#c8b0ff', -14, -146]].map(([shape, color, x, y], i) => [0, 'phen', 'item', { at: [x, y], shape, color, dur: 200 + i * 3 }]), [0, 'phen', 'light', { at: [-60, -150], color: '#ffd479', r: 70, dur: 90, hold: true }], [0, 'phen', 'light', { at: [70, -170], color: '#8fe6d0', r: 70, dur: 90, hold: true }], [0, 'phen', 'light', { at: [150, -120], color: '#ff8a7a', r: 60, dur: 90, hold: true }],
                    [0.4, 'narr', 'Ngoài cung có một vách đá treo đầy bảo vật. Đạo Tổ bảo: "Hợp tay ai thì người nấy lấy."'],
                    ...ke('Thái Thanh lấy Thái Cực Đồ, bảo để lót ấm trà. Thông Thiên ôm về bốn thanh kiếm của kẻ đã thua ở Tu Di.', -120, -30),
                    ['+0.8', 'phen', 'item', { from: [-150, -140], to: 'tt', shape: 'scroll', color: '#f4f0e6', dur: 2.6 }], ['+1.6', 'phen', 'item', { from: [-40, -150], to: 'th', shape: 'sword', color: '#ff8a7a', dur: 2.6 }], ['+0', 'pose', 'th', 'gesture', { cast: 'sky_point', dur: 1.4 }],
                    ...ke('Chuẩn Đề lấy nhiều nhất, vừa lấy vừa khóc vì hết chỗ giắt.', 150, -30),
                    ['+0.3', 'phen', 'item', { from: [120, -150], to: 'cd', shape: 'orb', color: '#8fe6d0', dur: 2 }], ['+0.7', 'phen', 'item', { from: [170, -130], to: 'cd', shape: 'bundle', color: '#ffd479', dur: 2 }], ['+0.7', 'phen', 'item', { from: [90, -140], to: 'cd', shape: 'sword', color: '#ffe9a0', dur: 2 }], ['+0', 'act', 'cd', 'cry'],
                    ['>', 'show', 'hv', { dur: 0.4 }], ['+0', 'show', 'tn', { dur: 0.4 }], ['+0', 'move', 'hv', { to: [-20, 40], dur: 2.6 }], ['+0', 'move', 'tn', { to: [-90, 70], dur: 2.8 }], ['+0', 'cam', { x: -20, y: -20, dur: 2 }],
                    ...noi('hv', 'Còn cái gì nhẹ nhẹ không?', -20, -20),
                    ...ke('Trên vách chỉ còn một quả bầu khô. Hắn mừng lắm, vì về có cái đựng rượu.', -20, -20),
                    ['+0.4', 'phen', 'item', { from: [0, -130], to: 'hv', shape: 'bowl', color: '#e0584a', dur: 2.6 }], ['+1.4', 'act', 'hv', 'laugh'],
                    ...noi('tn', 'Ngươi giữ tử khí trong tay áo mà mừng vì quả bầu.', -50, -10), ['+0.2', 'act', 'tn', 'sigh'],
                    ...noi('hv', 'Tử khí có đựng được rượu đâu. Ngươi về trước pha trà đi, ta đi chậm, ngắm đường.', -40, -10),
                    ['>', 'fade', 1, 0.8]
                ]
            },
            {
                ...TTC_DIEN, tint: ['#200c40', 0.36], cam: { x: 0, y: 60, zoom: 1.3 },
                cast: {
                    ...ttcGhe(), ...ttcDen(),
                    hq: { npc: 'dao_to', at: [0, -40], scale: 1.9, facing: 'down' },
                    tt: { npc: 'thai_thanh', at: [-300, 152], facing: 'up' }, nt: { npc: 'nguyen_thuy', at: [-180, 152], facing: 'up' }, th: { npc: 'thong_thien', at: [-60, 152], facing: 'up' },
                    no: { npc: 'nu_oa', at: [60, 152], facing: 'up' }, td: { npc: 'tiep_dan', at: [180, 152], facing: 'up' }, cd: { npc: 'chuan_de', at: [300, 152], facing: 'up' }, nd: { npc: 'nhien_dang', at: [-120, 214], facing: 'up' },
                    dt: { ...TTC_DONG_TU, scale: 1.17, at: [-170, -10], facing: 'right', carry: 'den' }
                },
                beats: [
                    ...ttcKhung('#8a7ac0', '#d8c8ff', 2), [0.4, 'say', 'hq', 'Ta giảng xong rồi. Trên kia có cuốn sổ không ai giữ, lần này ta phải về hẳn.'],
                    ...noi('th', 'Sư tôn bao giờ quay lại?', -60, 90),
                    ...noi('hq', 'Ngẩng đầu lên là thấy ta. Đừng gọi, ta không trả lời được nữa đâu.', 0, 40),
                    ['>', 'phen', 'pillar', { at: 'hq', part: 'feet', color: '#e8d8ff', dur: 6, w: 90 }], ['+0.2', 'act', 'hq', 'float'],
                    ['+0.3', 'narr', 'Ông bước lên một bước, và không còn là một người nữa. Trời sáng hơn một chút. Chiếc bồ đoàn trên bục thì trống.'],
                    ['+2', 'hide', 'hq', { dur: 2.4 }], ['+0', 'flash', '#f0e4ff', 1], ['+0.4', 'phen', 'stars_fall', { color: '#e8d8ff', dur: 5, n: 26 }], ['+0', 'act', 'tt', 'bow'], ['+0.1', 'act', 'nt', 'bow'], ['+0.1', 'act', 'th', 'bow'], ['+0.1', 'act', 'no', 'bow'], ['+0.1', 'act', 'td', 'bow'], ['+0.1', 'act', 'cd', 'bow'],
                    ...ke('Sáu người rời cung vẫn chỉ là Chuẩn Thánh. Đường đã cầm trong tay, còn đi thì phải tự đi.', 0, 100),
                    ['+0.6', 'move', 'tt', { by: [-120, 150], dur: 3.4 }], ['+0.3', 'move', 'nt', { by: [-60, 160], dur: 3.4 }], ['+0.8', 'move', 'td', { by: [80, 160], dur: 3.4 }], ['+0.2', 'move', 'cd', { by: [90, 150], dur: 3.4 }],
                    ...ke('Nữ Oa về ngang một bờ sông, ngồi xuống nghịch đất. Bà thành Thánh trước tiên, nhờ đống đất ấy.', 60, 100),
                    ...noi('nd', 'Ta ngồi sau sáu bồ đoàn, thấy rõ cả. Từ hôm đó người ta thôi hỏi Hồng Vân là ai, chỉ hỏi hắn về đường nào.', -110, 110),
                    ['>', 'fade', 1, 1.2]
                ]
            }
        ]
    },

    /* ----- Đường về: Hồng Vân ngã ----- */
    ttc_hong_van_nga: {
        title: 'Trà Nguội', seed: 26, nien: 'tra_nguoi',
        phan: [
            {
                stage: 'map', loc: 'ngu_trang', neo: [2880, 4080], tint: ['#2a0a14', 0.34], cam: { x: 0, y: -32, zoom: 1.3 },
                cast: {
                    me: { player: true, name: 'Hồng Vân Đạo Nhân', at: [-20, 20], facing: 'right' },
                    cb: { npc: 'con_bang', at: [120, 6], facing: 'me' }, dq: { npc: 'de_tuan', at: [-170, -20], facing: 'me' }, tq: { npc: 'thai_nhat', at: [170, -56], facing: 'me' },
                    y0: { foe: 'ttc_yeu_binh', name: '', at: [-250, 40], scale: 0.8, facing: 'me' }, y1: { foe: 'ttc_yeu_binh', name: '', at: [250, 40], scale: 0.8, facing: 'me' }, y2: { foe: 'ttc_yeu_binh', name: '', at: [40, -110], scale: 0.7, facing: 'me' }, y3: { foe: 'ttc_yeu_binh', name: '', at: [-110, -110], scale: 0.7, facing: 'me' }
                },
                beats: [
                    [0, 'phen', 'embers', { dur: 90, hold: true, n: 40 }],
                    ...ke('Ngươi còn đứng được. Nhưng trên trời có một vạn yêu binh, còn cái chuông thì đang úp xuống lần nữa.', 0, -52),
                    ['+0.4', 'act', 'me', 'sigh'], ['+0.4', 'phen', 'bell', { at: [0, 66], r: 250, dur: 7 }], ['+3', 'shake', 13, 0.9],
                    ...noi('dq', 'Hồng Vân, đưa đây thì ngươi còn về kịp chén trà.', -90, -32),
                    ...noi('me', 'Ta đưa rồi đấy chứ. Nó không chịu đi, trách ai được.', -10, -22),
                    ...ke('Ngươi nhìn về phía quán. Trong sân có ánh đèn. Ngươi sửa lại tay áo cho ngay ngắn.', -20, -22), ['+0.8', 'face', 'me', 'left'],
                    ...noi('me', 'Các vị đứng lùi ra một chút. Ta sợ làm bẩn áo người khác.', -10, -22),
                    ...ke('Không ai lùi.', 0, -32),
                    ['>', 'act', 'me', 'float'], ['+0', 'phen', 'light', { at: 'me', color: '#ff5a4a', r: 170, dur: 5 }], ['+0', 'phen', 'petals', { dur: 12, n: 60, color: '#ff6a5a' }], ['+0.3', 'shake', 9, 1.6], ['+0.6', 'act', 'cb', 'start'],
                    ['+0.7', 'flash', '#ffd8d0', 1.1], ['+0', 'phen', 'red_cloud', { at: [-20, 0], r: 460, dur: 12 }], ['+0', 'shake', 20, 1.6], ['+0', 'wfx', 'explosion', { at: 'me', radius: 190, color: '#ff5a4a' }], ['+0.05', 'hide', 'me', { dur: 0.25 }], ['+0', 'tint', '#c02818', 0.42, 0.7],
                    ['+0.05', 'wfx', 'explosion', { at: 'cb', radius: 110 }], ['+0', 'move', 'cb', { by: [80, -16], dur: 0.7, ease: 'out', state: 'stagger' }], ['+0', 'move', 'dq', { by: [-90, 0], dur: 0.6, ease: 'out', state: 'stagger' }], ['+0', 'move', 'tq', { by: [80, -20], dur: 0.6, ease: 'out', state: 'stagger' }],
                    ...[0, 1, 2, 3].flatMap(i => [['+0.06', 'wfx', 'death', { at: `y${i}` }], ['+0', 'hide', `y${i}`, { dur: 0.5 }]]),
                    ...ke('Mây đỏ nở ra trên Vạn Thọ Sơn, như một buổi hoàng hôn tới sớm. Một vạn yêu binh tan trong đám mây ấy.', 0, -62),
                    ['>', 'fx', 'orb', { from: [-20, 0], to: [60, -330], color: '#c58bff', dur: 3, arc: 40, r: 8 }], ['+0', 'cam', { x: 0, y: -82, dur: 1.6 }], ['+0.2', 'pose', 'dq', 'cast', { cast: 'leap_strike', dur: 0.9 }],
                    ['+0.2', 'narr', 'Sợi tử khí bay ra. Đế Tuấn vồ hụt. Nó ngược lên trời, không ai đuổi kịp.'],
                    ['>', 'cam', { x: 150, y: -22, dur: 0.9 }], ['+0', 'act', 'cb', 'fall'],
                    ['+0.2', 'narr', 'Côn Bằng gãy một cánh, lê về Bắc Minh, chìm xuống đáy mà ngủ. Trong tay hắn không có gì cả.'],
                    ['>', 'fade', 1, 1]
                ]
            },
            {
                stage: 'map', loc: 'ngu_trang', neo: 'plaza', tint: ['#7a2010', 0.22], cam: { x: 0, y: -22, zoom: 1.3 },
                cast: {
                    cay: { prop: 'spirittree', w: 190, at: [90, -46] }, ban: { prop: 'nsban', w: 84, at: [-110, 20] },
                    tn: { npc: 'tran_nguyen', at: [-150, 12], facing: 'right' },
                    hv: { npc: 'hong_van', mo: 0.62, at: [190, -250], facing: 'left', hidden: true, loose: true },
                },
                beats: [
                    [0, 'phen', 'petals', { dur: 90, hold: true, n: 34, color: '#ff7a6a' }], [0, 'phen', 'item', { at: [-124, 8], shape: 'bowl', color: '#d8f0d0', dur: 60 }], [0, 'phen', 'item', { at: [-94, 8], shape: 'bowl', color: '#d8f0d0', dur: 60 }],
                    [0.4, 'narr', 'Trong sân đã bày hai chén trà. Trấn Nguyên Tử nghe tiếng nổ, chạy ra tới cổng thì trời đã đỏ xong.'],
                    ['+1.2', 'act', 'tn', 'start'], ['+0.5', 'move', 'tn', { to: [-30, 10], dur: 0.9, state: 'run' }], ['+0', 'face', 'tn', 'up'],
                    ['>', 'show', 'hv', { dur: 1.2 }], ['+0', 'move', 'hv', { to: [36, 26], dur: 2.8, ease: 'out', state: 'idle' }], ['+0', 'cam', { x: 20, y: -22, dur: 2 }], ['+2.4', 'act', 'hv', 'kneel'],
                    ['+0', 'narr', 'Một vạt mây đỏ trôi vào sân, rơi xuống cách gốc cây ba bước.'],
                    ...noi('tn', 'Hồng Vân!', 0, -16), ['+0.1', 'move', 'tn', { to: [-14, 26], dur: 0.5, state: 'run' }],
                    ...noi('hv', 'Ta tới trễ. Trà nguội rồi phải không?', 20, -12),
                    ...noi('tn', 'Để ta pha lại. Ngươi đợi ta pha lại.', 0, -12),
                    ...noi('hv', 'Nguội uống cũng được.', 20, -12), ['+0.2', 'act', 'hv', 'laugh'],
                    ['>', 'move', 'tn', { to: [-104, 26], dur: 1.1, state: 'run' }], ['+0', 'cam', { x: -40, y: -16, dur: 1 }], ['+0.6', 'hide', 'hv', { dur: 1.8 }], ['+0', 'phen', 'light', { at: [36, 26], color: '#ff8a7a', r: 70, dur: 4 }],
                    ['+0.4', 'phen', 'item', { at: 'tn', shape: 'bowl', color: '#d8f0d0', dur: 3 }], ['+0.8', 'move', 'tn', { to: [-10, 26], dur: 1.6 }],
                    ['+0.2', 'narr', 'Lúc ông bưng chén quay ra, dưới gốc cây chỉ còn một vạt áo đỏ, gấp rất gọn.'],
                    ['+0', 'phen', 'item', { at: [40, 26], shape: 'bundle', color: '#e0483a', dur: 30 }], ['+1.6', 'act', 'tn', 'kneel'],
                    ['>', 'cam', { x: 0, y: -32, dur: 2 }], ['+0', 'narr', 'Rất lâu về sau, có hai người mới thành tiên ngồi bên ao Dao Trì, thấy một sợi khói tím lạc đường rơi xuống nước.'],
                    ['>', 'fade', 1, 1.4]
                ]
            }
        ]
    },


    /* ----- Chén trà thứ hai: thời nay, ba vị tới nhà Trấn Nguyên ----- */
    ttc_chen_tra: {
        title: 'Chén Trà Thứ Hai', seed: 27, stage: 'map', loc: 'ngu_trang', neo: 'plaza', tint: ['#ffb060', 0.12], cam: { x: 0, y: 10, zoom: 1.3 },
        cast: {
            ban: { prop: 'nsban', w: 110, at: [-20, 34] },
            tn: { npc: 'tran_nguyen', at: [-120, 14], facing: 'right' }, me: { player: true, self: true, at: [10, 84], facing: 'up' },
            tt: { npc: 'thong_thien', at: [40, -260], facing: 'down', hidden: true }, no: { npc: 'nu_oa', at: [-260, 60], facing: 'right', hidden: true }, nt: { npc: 'nguyen_thuy', at: [260, 90], facing: 'left', hidden: true }, td: { npc: 'tiep_dan', at: [280, 20], facing: 'left', hidden: true }
        },
        beats: [
            [0, 'phen', 'petals', { dur: 120, hold: true, n: 34, color: '#ffb48a' }], [0, 'phen', 'item', { at: [-44, 16], shape: 'bowl', color: '#d8f0d0', dur: 100 }], [0, 'phen', 'item', { at: [-4, 16], shape: 'bowl', color: '#d8f0d0', dur: 100 }],
            [0.4, 'title', 'Chén Trà Thứ Hai', 'Ngũ Trang Quán, một chiều muộn', 3.2],
            ['>', 'narr', 'Trên bàn vẫn hai chén trà, như mọi buổi chiều. Trấn Nguyên Tử nghe tiếng kiếm hạ xuống ngoài cổng, không ngẩng lên.'],
            ['+1', 'show', 'tt', { dur: 0.2 }], ['+0', 'fly', 'tt', { to: [90, -24], dur: 1.2, lift: 30, ease: 'in' }], ['+1.1', 'wfx', 'landing', { at: 'tt' }],
            ...noi('tn', 'Đứng ngoài đó làm gì. Trà nguội rồi, càng để càng nguội.', -40, 10),
            ['>', 'move', 'tt', { to: [44, 10], dur: 1.1 }], ['+0.2', 'narr', 'Thông Thiên ngồi xuống, cầm chén lên, uống một hơi hết sạch.'], ['+1.6', 'pose', 'tt', 'meditate'],
            ...noi('tt', 'Đắng.', 10, 10),
            ...noi('tn', 'Ừ. Năm nào cũng đắng thế.', -40, 10),
            ['>', 'show', 'no', { dur: 0.5 }], ['+0', 'move', 'no', { to: [-170, 62], dur: 1.6 }], ['+0', 'cam', { x: -80, y: 20, dur: 1.2 }],
            ...noi('no', 'Mấy người ăn gì chưa? Ta mang cơm. Ba bát thôi, chia nhau mà ăn.', -80, 20), ['+0.4', 'phen', 'item', { from: 'no', to: [-60, 24], shape: 'bowl', color: '#ffe6b0', dur: 3 }],
            ['>', 'show', 'td', { dur: 0.5 }], ['+0', 'move', 'td', { to: [150, 0], dur: 1.8 }], ['+0', 'cam', { x: 90, y: 10, dur: 1.3 }], ['+1.6', 'act', 'td', 'cry'], ['+0.2', 'phen', 'lotus', { at: [150, 6], r: 34, color: '#ffd479', dur: 9 }],
            ['>', 'narr', 'Tiếp Dẫn đứng ở mép sân mà khóc. Chỗ nước mắt rơi xuống mọc lên một búp sen, rồi một búp nữa.'],
            ['>', 'show', 'nt', { dur: 0.5 }], ['+0', 'move', 'nt', { to: [190, 74], dur: 1.6 }], ['+0', 'cam', { x: 130, y: 30, dur: 1.2 }],
            ...noi('nt', 'Ta chỉ đi ngang qua.', 130, 30),
            ...noi('tn', 'Vạn Thọ Sơn có một con đường, mà là đường cụt. Ngồi đi.', 40, 20), ['+0.8', 'move', 'nt', { to: [126, 66], dur: 1.2 }],
            ...ke('Không ai nói câu xin lỗi nào. Họ ngồi uống trà nguội, ăn cơm nguội, cho tới khi trời đỏ lên phía sau núi.', 0, 10), ['+0.6', 'tint', '#e0482a', 0.26, 3], ['+0.4', 'phen', 'light', { at: [-4, 20], color: '#ff8a7a', r: 90, dur: 8 }],
            ...ke('Chén thứ hai còn đầy. Mặt trà lăn tăn một vòng nhỏ, như vừa có người thổi cho bớt nguội.', -10, 20),
            ['>', 'fade', 1, 1.4]
        ]
    },

    /* ----- Tiên Ma Đại Chiến ----- */
    tmd_ma_khoi: {
        title: 'Ma Khởi', stage: 'mountain', seed: 31,
        cast: {
            lh: { npc: 'la_hau', name: 'La Hầu', at: [260, -200], scale: 2, facing: 'down', hidden: true },
            tn: { npc: 'tran_nguyen', at: [-300, 150], facing: 'right' },
            nd: { npc: 'nhien_dang', at: [-410, 145], facing: 'right' }
        },
        beats: [
            [0.3, 'title', 'Tiên Ma Đại Chiến', 'Khi Tu Di Sơn còn xanh', 3.8],
            ['>', 'narr', 'Ngày ấy Tu Di Sơn là ngọn núi xanh nhất phương tây. Suối chảy ngược lên đỉnh, chim đậu trên mây.'],
            ['>', 'tint', '#3a0a12', 0.4, 3],
            ['+0', 'phen', 'dark_tide', { dur: 18, hold: true }],
            ['+0.5', 'narr', 'Rồi một buổi sớm, bóng núi đổ ngược lên trời.'],
            ['>', 'show', 'lh', { dur: 1.5 }],
            ['+0', 'fly', 'lh', { to: [220, 60], dur: 2.5, lift: 0, state: 'fly' }],
            ['+0.5', 'phen', 'chaos_vortex', { at: [220, -40], r: 260, color: '#a8342a', color2: '#3a0a12', dur: 14, spin: 0.9 }],
            ['>', 'say', 'lh', 'Thiên Đạo do kẻ khác viết. Ta muốn tự cầm bút.'],
            ['>', 'say', 'tn', 'Hắn tên La Hầu. Mọi ma đạo về sau đều mọc ra từ một câu ấy.'],
            ['+0.3', 'phen', 'blood_rain', { dur: 8 }],
            ['>', 'say', 'nd', 'Lão Trấn, ngươi giữ đất. Ta đi thắp đèn, còn đèn thì người dưới chân núi còn thấy đường mà chạy.'],
            ['>', 'narr', 'Ma khí tràn xuống chân núi. Cỏ cây không chết, chúng chỉ quên mất mình từng màu xanh.'],
            ['+0.2', 'shake', 6, 1.4],
            ['>', 'fade', 1, 1]
        ]
    },
    tmd_chien_truong: {
        title: 'Chiến Trường Tu Di', stage: 'battle', seed: 32,
        cast: {
            me: { player: true, name: 'Hồng Quân', at: [-420, 140], facing: 'right' },
            tn: { npc: 'tran_nguyen', at: [-300, 90], facing: 'right' },
            nd: { npc: 'nhien_dang', at: [-500, 70], facing: 'right' },
            lh: { npc: 'la_hau', name: 'La Hầu', at: [330, 40], scale: 2, facing: 'left' },
            d1: { creature: 'demon', name: 'Ma Binh', at: [120, 130], scale: 1.2, facing: 'left' },
            d2: { creature: 'demon', name: 'Ma Binh', at: [200, 160], scale: 1.2, facing: 'left' },
            d3: { creature: 'chaos', name: 'Ma Tướng', at: [80, 60], scale: 1.4, facing: 'left' }
        },
        beats: [
            [0.3, 'title', 'Chiến Trường Tu Di', 'Tiên tộc không có tướng', 3.4],
            ['>', 'narr', 'Người bước ra trước hàng là một đạo nhân áo xám. Khi ấy chưa ai gọi ông là Tổ.'],
            ['>', 'move', 'me', { to: [-200, 140], dur: 2 }],
            ['>', 'say', 'me', 'Ta không đánh vì Thiên Đạo. Ta đánh vì dưới chân núi còn người chưa kịp chạy.'],
            ['>', 'pose', 'tn', 'cast', { cast: 'thrust', dur: 1 }],
            ['+0.1', 'fx', 'swords', { from: 'tn', to: 'd1', color: '#cfe6ff', dur: 1.2, n: 9 }],
            ['+0.6', 'pose', 'd1', 'hit', { dur: 0.6 }],
            ['+0.2', 'pose', 'me', 'cast', { cast: 'beam', dur: 1.2 }],
            ['+0.2', 'fx', 'beam', { from: 'me', to: 'd3', color: '#c58bff', dur: 1, width: 16 }],
            ['+0.5', 'pose', 'd3', 'hit', { dur: 0.8 }],
            ['+0.2', 'fx', 'palm', { at: 'd2', color: '#ffd479', r: 80, dur: 1 }],
            ['+0', 'shake', 7, 0.6],
            ['>', 'say', 'lh', 'Đạo nhân không tên mà dám đứng trước ta. Được, ta nhớ mặt ngươi.'],
            ['>', 'phen', 'stars_fall', { color: '#ff9a3d', dur: 5, n: 30 }],
            ['+0.3', 'pose', 'lh', 'cast', { cast: 'rain', dur: 2 }],
            ['+0.5', 'fx', 'lightning', { from: 'lh', to: 'tn', color: '#ff4a4a', dur: 0.8 }],
            ['+0.2', 'pose', 'tn', 'hit', { dur: 0.6 }],
            ['+0.5', 'say', 'nd', 'Đèn của ta chỉ còn một ngọn. Đạo hữu áo xám, đi nhanh lên.'],
            ['>', 'phen', 'formation', { at: 'me', part: 'feet', r: 130, color: '#c58bff', dur: 3 }],
            ['+0.3', 'fly', 'me', { to: [60, 80], dur: 1.6, lift: 80 }],
            ['>', 'narr', 'Đạo nhân áo xám bay thẳng vào giữa ma trận. Từ đây, trận chiến là của ngươi.'],
            ['>', 'fade', 1, 1]
        ]
    },
    tmd_tu_di_vo: {
        title: 'Tu Di Gãy Đôi', stage: 'battle', seed: 33,
        cast: {
            me: { player: true, name: 'Hồng Quân', at: [-160, 140], facing: 'right' },
            lh: { npc: 'la_hau', name: 'La Hầu', at: [200, 100], scale: 2, facing: 'left' }
        },
        beats: [
            [0.3, 'narr', 'Trận cuối kéo dài ba ngàn năm, vẫn ngắn hơn một hơi thở của người khai thiên.'],
            ['>', 'pose', 'me', 'cast', { cast: 'beam', dur: 2 }],
            ['+0', 'pose', 'lh', 'cast', { cast: 'beam', dur: 2 }],
            ['+0.2', 'fx', 'beam', { from: 'me', to: [20, 40], color: '#c58bff', dur: 1.8, width: 18 }],
            ['+0', 'fx', 'beam', { from: 'lh', to: [20, 40], color: '#ff3b3b', dur: 1.8, width: 18 }],
            ['+0.8', 'fx', 'burst', { at: [20, 40], color: '#ffffff', dur: 1, n: 40 }],
            ['+0', 'flash', '#ffffff', 0.5],
            ['+0', 'shake', 12, 1],
            ['>', 'say', 'lh', 'Ngươi thắng nhờ có thứ gì đó đứng sau lưng. Ta thấy nó rồi, còn ngươi thì chưa.'],
            ['>', 'phen', 'pillar', { at: 'me', part: 'feet', color: '#fff3c4', dur: 4, w: 60 }],
            ['+0.4', 'narr', 'Một cột sáng từ đâu rơi xuống vai đạo nhân áo xám. Ông không gọi nó, nó cũng không hỏi ông.'],
            ['>', 'pose', 'me', 'cast', { cast: 'raise', dur: 2 }],
            ['+0.3', 'phen', 'giant_palm', { at: 'lh', color: '#e0c8ff', r: 200, dur: 2.4 }],
            ['+1.4', 'shake', 18, 1.6],
            ['+0', 'pose', 'lh', 'hit', { dur: 1.2 }],
            ['+1', 'hide', 'lh', { dur: 2 }],
            ['+0', 'phen', 'chaos_vortex', { at: 'lh', r: 160, color: '#3a0a12', dur: 3 }],
            ['>', 'narr', 'La Hầu tan vào ma khí. Không ai thấy xác, chỉ thấy bốn vệt chém trên đá còn bốc khói.'],
            ['>', 'shake', 10, 2],
            ['+0', 'narr', 'Tu Di Sơn gãy đôi. Linh mạch phương tây chảy cạn qua vết nứt, Tây Phương nghèo từ hôm ấy tới giờ.'],
            ['>', 'narr', 'Đạo nhân áo xám đứng trên đỉnh núi gãy rất lâu. Khi ông bước xuống, người ta đã bắt đầu gọi ông là Hồng Quân Đạo Tổ.'],
            ['>', 'fade', 1, 1.2]
        ]
    },

    /* ----- Phong Thần ----- */
    ptn_cau_ca: {
        title: 'Lưỡi Câu Thẳng', stage: 'river', seed: 41,
        cast: {
            me: { player: true, name: 'Khương Tử Nha', at: [-140, 140], facing: 'right', state: 'idle' },
            vv: { npc: 'van_vuong', at: [560, 145], facing: 'left', hidden: true }
        },
        beats: [
            [0.3, 'title', 'Phong Thần', 'Lưỡi câu thẳng trên sông Vị', 3.8],
            ['>', 'narr', 'Bảy mươi hai tuổi, bị thầy cho xuống núi vì "không có tiên duyên", một lão già ngồi câu bên sông Vị.'],
            ['>', 'narr', 'Lưỡi câu thẳng, không mồi, treo cách mặt nước ba tấc.'],
            ['>', 'bubble', 'me', 'Con nào muốn thì tự nhảy lên.', 2.6],
            ['>', 'show', 'vv', { dur: 0.6 }],
            ['+0', 'move', 'vv', { to: [140, 145], dur: 3 }],
            ['>', 'say', 'vv', 'Lão trượng câu kiểu ấy, một đời được mấy con?'],
            ['>', 'say', 'me', 'Ta không câu cá. Ta câu một ông vua chịu cúi xuống hỏi.'],
            ['>', 'narr', 'Tây Bá Hầu Cơ Xương xuống ngựa, tự tay kéo xe đưa lão về. Kéo tới bước thứ tám trăm thì dây đứt.'],
            ['>', 'say', 'me', 'Tám trăm bước, nhà Chu tám trăm năm. Đa tạ Hầu gia đã kéo.'],
            ['>', 'phen', 'golden_scroll', { at: [0, -130], w: 300, h: 90, title: 'Phong Thần Bảng', dur: 5 }],
            ['+0.4', 'narr', 'Trong tay áo lão có một cuộn bảng trống. Sư tôn dặn: kẻ nào chết trong cuộc chiến sắp tới, tên sẽ bay về đây.'],
            ['>', 'fade', 1, 1]
        ]
    },
    ptn_na_tra: {
        title: 'Na Tra Náo Hải', stage: 'sea', seed: 42,
        cast: {
            me: { player: true, name: 'Na Tra', at: [-220, 130], facing: 'right' },
            dr: { creature: 'dragon', name: 'Ngao Bính', at: [300, 90], scale: 1.6, hidden: true, facing: 'left' },
            ly: { npc: 'ly_tinh', at: [-460, 150], hidden: true, facing: 'right' }
        },
        beats: [
            [0.3, 'title', 'Na Tra Náo Hải', 'Trần Đường Quan, năm đứa trẻ lên bảy', 3.6],
            ['>', 'narr', 'Đứa trẻ bảy tuổi đem dải lụa đỏ xuống biển giặt. Nó vẫy một lần, Long Cung rung một lần.'],
            ['>', 'fx', 'sash', { from: 'me', to: [200, 190], dur: 1.2 }],
            ['+0.4', 'shake', 4, 0.8],
            ['+0.6', 'show', 'dr', { dur: 1 }],
            ['+0', 'fly', 'dr', { to: [220, 80], dur: 1.4, lift: 30, state: 'walk' }],
            ['>', 'bubble', 'dr', 'Đứa nào dám khuấy biển của phụ vương ta?', 2.6],
            ['>', 'say', 'me', 'Ta khuấy. Muốn ta thôi thì xin cho tử tế.'],
            ['>', 'pose', 'me', 'attack', { dur: 0.5 }],
            ['+0.1', 'fx', 'wheel', { from: 'me', to: 'dr', color: '#ff7a2a', dur: 0.9, r: 16, arc: 40 }],
            ['+0.8', 'fx', 'ring', { at: 'dr', r: 120, color: '#ffcf40', dur: 0.8 }],
            ['+0', 'pose', 'dr', 'hit', { dur: 1 }],
            ['+0.8', 'hide', 'dr', { dur: 1.2 }],
            ['>', 'narr', 'Tam thái tử Đông Hải không về nữa. Long Vương dâng nước ngập thành Trần Đường.'],
            ['+0', 'phen', 'rain', { dur: 9 }],
            ['>', 'show', 'ly', { dur: 0.8 }],
            ['+0', 'move', 'ly', { to: [-380, 150], dur: 1.2 }],
            ['>', 'say', 'ly', 'Con giết con nhà người ta. Giờ cả thành phải trả.'],
            ['>', 'say', 'me', 'Thì con trả. Thịt trả mẹ, xương trả cha. Từ nay con không nợ ai nữa.'],
            ['>', 'flash', '#ff6b3d', 0.6],
            ['+0.3', 'phen', 'lotus', { at: 'me', part: 'feet', r: 70, color: '#ff9aa8', dur: 5 }],
            ['+0.3', 'narr', 'Sư phụ Thái Ất gom ba đóa sen, nặn cho nó một thân thể không máu, không biết đau, chỉ biết lửa.'],
            ['>', 'fade', 1, 1]
        ]
    },
    ptn_mai_son: {
        title: 'Mắt Thứ Ba', stage: 'mountain', seed: 43,
        cast: {
            me: { player: true, name: 'Dương Tiễn', at: [-200, 140], facing: 'right' },
            vh: { creature: 'beast', name: 'Viên Hồng', at: [250, 130], scale: 1.8, facing: 'left', boss: true }
        },
        beats: [
            [0.3, 'title', 'Mắt Thứ Ba', 'Mai Sơn Thất Quái', 3.4],
            ['>', 'narr', 'Bảy con yêu ở Mai Sơn biến hóa giỏi tới mức đứng cạnh nhau cũng chẳng nhận ra anh em mình.'],
            ['>', 'bubble', 'vh', 'Nhị Lang, ngươi có bảy mươi ba phép, ta cũng có bảy mươi ba phép.', 3.2],
            ['>', 'say', 'me', 'Phép thì ngang nhau. Nhưng ta có thêm một con mắt.'],
            ['>', 'pose', 'me', 'cast', { cast: 'beam', dur: 2 }],
            ['+0.3', 'fx', 'beam', { from: 'me', to: 'vh', color: '#ffe9a0', dur: 1.8, width: 12 }],
            ['+0.5', 'narr', 'Thiên nhãn mở ra. Dưới ánh nhìn ấy, lớp lông trắng bong khỏi con vượn như vỏ cây khô, lộ ra một hòn đá biết thở.'],
            ['>', 'fx', 'clones', { of: 'me', n: 5, r: 130, color: '#dbe8f7', dur: 2.4 }],
            ['+0.6', 'fx', 'dash', { from: 'me', to: 'vh', color: '#ffffff', dur: 0.8 }],
            ['+0.6', 'pose', 'vh', 'hit', { dur: 1 }],
            ['+0', 'shake', 6, 0.6],
            ['+0.4', 'bubble', 'me', 'Hao Thiên, đừng cắn chết. Còn sáu con nữa.', 2.6],
            ['>', 'narr', 'Con vượn bỏ chạy về núi. Sáu anh em của nó đang đợi, và chúng cũng đã nghe về con mắt thứ ba.'],
            ['>', 'fade', 1, 1]
        ]
    },
    ptn_tru_tien: {
        title: 'Tru Tiên Kiếm Trận', stage: 'battle', seed: 44,
        cast: {
            th: { npc: 'thong_thien', name: 'Thông Thiên Giáo Chủ', at: [0, 40], scale: 1.9, facing: 'down', state: 'cast', cast: 'raise' },
            kz: { npc: 'khuong_tu_nha', at: [-430, 160], facing: 'right' },
            s1: { npc: 'thai_thanh', at: [-760, -60], facing: 'right', hidden: true },
            s2: { npc: 'nguyen_thuy', at: [760, -60], facing: 'left', hidden: true },
            s3: { npc: 'tiep_dan', at: [-760, 160], facing: 'right', hidden: true },
            s4: { npc: 'chuan_de', at: [760, 160], facing: 'left', hidden: true }
        },
        beats: [
            [0, 'tint', '#2a0a0a', 0.25, 1],
            [0.3, 'title', 'Tru Tiên Kiếm Trận', 'Giới Bài Quan', 3.6],
            ['+0.5', 'phen', 'sword_array', { at: [0, 120], r: 320, dur: 22 }],
            ['>', 'narr', 'Thông Thiên Giáo Chủ treo bốn thanh kiếm ở bốn cửa Giới Bài Quan. Kiếm không cần ai cầm.'],
            ['>', 'say', 'th', 'Tru, Lục, Hãm, Tuyệt. Không phải Thánh thì vào được mà không ra được.'],
            ['>', 'say', 'kz', 'Bần đạo không phải Thánh. Bần đạo chỉ là người cầm bảng, đứng ngoài ghi tên.'],
            ['>', 'narr', 'Rồi bốn vị Thánh tới bốn cửa. Mỗi người đỡ một thanh.'],
            ['+0.3', 'show', 's1', { dur: 0.5 }], ['+0', 'show', 's2', { dur: 0.5 }], ['+0', 'show', 's3', { dur: 0.5 }], ['+0', 'show', 's4', { dur: 0.5 }],
            ['+0', 'fly', 's1', { to: [-330, -20], dur: 2, lift: 30 }],
            ['+0', 'fly', 's2', { to: [330, -20], dur: 2, lift: 30 }],
            ['+0', 'fly', 's3', { to: [-330, 170], dur: 2, lift: 30 }],
            ['+0', 'fly', 's4', { to: [330, 170], dur: 2, lift: 30 }],
            ['>', 'pose', 's1', 'cast', { cast: 'beam', dur: 2.5 }], ['+0', 'pose', 's2', 'cast', { cast: 'beam', dur: 2.5 }], ['+0', 'pose', 's3', 'cast', { cast: 'beam', dur: 2.5 }], ['+0', 'pose', 's4', 'cast', { cast: 'beam', dur: 2.5 }],
            ['+0.2', 'fx', 'beam', { from: 's1', to: 'th', color: '#ffe9a0', dur: 2 }],
            ['+0', 'fx', 'beam', { from: 's2', to: 'th', color: '#fff3c4', dur: 2 }],
            ['+0', 'fx', 'beam', { from: 's3', to: 'th', color: '#ffd479', dur: 2 }],
            ['+0', 'fx', 'beam', { from: 's4', to: 'th', color: '#ffcf40', dur: 2 }],
            ['+1.6', 'flash', '#ffffff', 0.6],
            ['+0', 'shake', 14, 1.4],
            ['+0', 'pose', 'th', 'hit', { dur: 1 }],
            ['>', 'say', 'th', 'Bốn đánh một. Đạo của các người là như vậy sao?'],
            ['>', 'say', 's2', 'Là thiên mệnh, sư đệ. Ta chỉ chép lại.'],
            ['>', 'narr', 'Kiếm trận vỡ. Bốn thanh kiếm bay về tay chủ, nhưng từ hôm ấy kiếm linh của chúng không ngủ thêm ngày nào.'],
            ['>', 'fade', 1, 1]
        ]
    },
    ptn_van_tien: {
        title: 'Vạn Tiên Trận', stage: 'island', seed: 45,
        cast: {
            th: { npc: 'thong_thien', name: 'Thông Thiên Giáo Chủ', at: [0, 50], scale: 1.8, facing: 'down', state: 'cast', cast: 'raise' },
            kl: { npc: 'kim_linh', at: [-220, 140], facing: 'right' },
            c1: { look: MYTHIC_CROWD[3], name: 'Đệ tử Tiệt Giáo', at: [-340, 110], scale: 1.2, facing: 'right' },
            c2: { look: MYTHIC_CROWD[4], name: 'Đệ tử Tiệt Giáo', at: [300, 115], scale: 1.2, facing: 'left' },
            c3: { look: MYTHIC_CROWD[2], name: 'Đệ tử Tiệt Giáo', at: [180, 150], scale: 1.2, facing: 'left' },
            tt: { npc: 'thai_thanh', at: [-620, -40], facing: 'right', hidden: true },
            hq: { npc: 'dao_to', name: 'Hồng Quân', at: [0, -170], scale: 1.6, facing: 'down', hidden: true, z: 2 }
        },
        beats: [
            [0.3, 'title', 'Vạn Tiên Trận', 'Kim Ngao Đảo', 3.4],
            ['+0.4', 'phen', 'formation', { at: [0, 120], r: 360, color: '#ff8a4c', dur: 18 }],
            ['>', 'narr', 'Tiệt Giáo hữu giáo vô loại. Ngày bày Vạn Tiên Trận, cả chim muông cũng ngậm kiếm đứng vào hàng.'],
            ['>', 'say', 'kl', 'Sư tôn, đệ tử giữ cửa đông. Cửa đông có chết cũng không lùi một bước.'],
            ['>', 'show', 'tt', { dur: 0.6 }],
            ['+0', 'fly', 'tt', { to: [-380, -20], dur: 2, lift: 20 }],
            ['>', 'pose', 'tt', 'cast', { cast: 'sweep', dur: 2 }],
            ['+0.2', 'phen', 'stars_fall', { color: '#ffd479', dur: 5, n: 40 }],
            ['+0.5', 'pose', 'c1', 'death', { dur: 30 }], ['+0.4', 'pose', 'c3', 'death', { dur: 30 }],
            ['+0.6', 'narr', 'Vạn tiên ngã trong một ngày. Kim Linh Thánh Mẫu trúng một đòn giữa trán, còn Tam Tiêu thì đã chết từ trước, trong trận của chính mình.'],
            ['+0.5', 'pose', 'kl', 'death', { dur: 30 }],
            ['>', 'say', 'th', 'Đủ rồi! Ta không cần thắng. Ta chỉ cần đệ tử ta còn thở.'],
            ['>', 'show', 'hq', { dur: 2 }],
            ['+0', 'phen', 'pillar', { at: 'hq', part: 'feet', color: '#c58bff', dur: 5, w: 80, front: true }],
            ['+1', 'say', 'hq', 'Các con đánh nhau trên lưng chúng sinh đủ lâu rồi. Ai về nhà nấy.'],
            ['>', 'narr', 'Đạo Tổ không xuống. Chỉ có bóng ông hiện giữa trời một khắc, buông ba sợi dây tím trói ba đồ đệ đứng yên. Cuộc chiến dừng không vì ai thắng, mà vì thầy của họ đã mỏi.'],
            ['>', 'fade', 1, 1.2]
        ]
    },
    ptn_phong_than_bang: {
        title: 'Phong Thần Bảng', stage: 'sky', seed: 46,
        cast: { me: { player: true, name: 'Khương Tử Nha', at: [0, 160], facing: 'up' } },
        beats: [
            [0.3, 'title', 'Phong Thần Bảng', 'Phong Thần Đài', 3.6],
            ['+0', 'phen', 'cloud_sea', { dur: 40 }],
            ['>', 'narr', 'Chiến tranh xong. Trên Phong Thần Đài, cuộn bảng vàng tự mở giữa không trung.'],
            ['>', 'phen', 'golden_scroll', { at: [0, -110], w: 640, h: 210, title: 'Phong Thần Bảng', dur: 26, hold: true, names: ['Hoàng Phi Hổ', 'Văn Trọng', 'Triệu Công Minh', 'Vân Tiêu', 'Quỳnh Tiêu', 'Bích Tiêu', 'Kim Linh Thánh Mẫu', 'Bá Ấp Khảo', 'Thân Công Báo', 'Đặng Thiền Ngọc', 'Hoàng Thiên Hóa', 'Dư Hóa Long'] }],
            ['+0.5', 'phen', 'souls', { at: [0, -110], dur: 18, n: 40 }],
            ['+0.5', 'pose', 'me', 'cast', { cast: 'raise', dur: 6 }],
            ['+0.3', 'say', 'me', 'Ba trăm sáu mươi lăm vị thần. Người nào trong số họ cũng từng là kẻ thù của một ai đó.'],
            ['>', 'narr', 'Mỗi cái tên được đọc lên, một luồng hồn bay vào bảng rồi bước ra thành một vị thần nhậm chức trên Thiên Đình.'],
            ['>', 'say', 'me', 'Hoàng Phi Hổ, Đông Nhạc. Văn Trọng, Lôi Bộ. Triệu Công Minh, giữ tài lộc. Ba chị em họ Vân, coi việc sinh nở.'],
            ['>', 'say', 'me', 'Thân Công Báo... giữ đường sông Đông Hải. Ngươi cả đời bảo người khác dừng bước, giờ thì đứng yên đó mà trông nước.'],
            ['>', 'narr', 'Đọc tới dòng cuối, lão nhận ra trên bảng còn một ô trống. Tên lão không nằm ở đâu cả.'],
            ['>', 'fade', 1, 1.2]
        ]
    }
};
/* Các cảnh cũ đo theo khung 1000x560: diễn trên bản đồ thật của nơi hợp với chuyện, thu về đúng tỉ lệ người */
const MYTHIC_SETS = {
    hdk_hon_don: { nien: 'khai_thien', loc: 'bo_hondon' }, hdk_tinh_giac: { nien: 'khai_thien', loc: 'hai_tam' }, hdk_khai_thien: { nien: 'khai_thien', loc: 'bo_hondon' }, hdk_hoa_than: { nien: 'khai_thien', loc: 'khai_thien' },
    tmd_ma_khoi: { nien: 'tien_ma', loc: 'tay_giao', neo: 'boss' }, tmd_chien_truong: { nien: 'tien_ma', loc: 'tay_giao', neo: 'boss', thoi: 'embers' }, tmd_tu_di_vo: { nien: 'tien_ma', loc: 'tay_giao', neo: 'boss', thoi: 'embers' },
    ptn_cau_ca: { nien: 'phong_than', loc: 'thai_ho', thoi: 'petals' }, ptn_na_tra: { nien: 'phong_than', loc: 'bac_minh' }, ptn_mai_son: { nien: 'phong_than', loc: 'thap_van_son' }, ptn_tru_tien: { nien: 'phong_than', loc: 'tru_tien', neo: 'boss' }, ptn_van_tien: { nien: 'phong_than', loc: 'tiet_giao', neo: 'boss' }, ptn_phong_than_bang: { nien: 'phong_than', loc: 'lang_tieu', lech: [0, -150] }
};
Object.entries(MYTHIC_SETS).forEach(([id, set]) => {
    const s = MYTHIC_SCENES[id], { thoi, ...rest } = set;
    Object.assign(s, { stage: 'map', k: 0.667, neo: 'plaza', ...rest });
    if (thoi) s.beats.unshift([0, 'phen', thoi, { dur: 90, hold: true, n: thoi === 'petals' ? 30 : 60 }]);
});
if (typeof window !== 'undefined') window.CUTSCENES = Object.assign(window.CUTSCENES || {}, MYTHIC_SCENES);

/* ---------- Các tuyến nhiệm vụ ---------- */
const MYTHIC_HUNDON_QUESTS = [
    {
        id: 'hdk_1', loc: 'ban_co_dien', npc: 'de_giang', title: 'Khai Mở · Giấc Mộng Của Máu', needs: [12, 1], after: 'bc_mau',
        intro: [['de_giang', 'Máu ngươi đã nghe được nhịp đập của tượng. Giờ uống một giọt máu Tổ Vu, máu ấy sẽ cho ngươi thấy nó nhớ gì.'], ['me', 'Nó nhớ được tới đâu?'], ['de_giang', 'Tới lúc chưa có chữ "lúc". Đừng sợ, ngươi chỉ là kẻ đứng xem.']],
        steps: [
            { scene: 'hdk_hon_don', loc: 'ban_co_dien', say: [['de_giang', 'Mặt ngươi trắng bệch. Lần đầu ta thấy cảnh đó, ta khóc ba ngày, mà Tổ Vu không có nước mắt.']] },
            { hunt: { loc: 'ban_co_dien', name: 'Vu Binh', n: 3 }, say: [['de_giang', 'Vu Binh đánh ngươi vì ngươi mang mùi của giấc mộng ấy. Máu Bàn Cổ trong chúng nhận ra chính nó.'], ['hau_nghe', 'Lần sau ngươi sẽ không đứng xem nữa. Máu muốn ngươi làm người đó.']] }
        ],
        reward: { hours: 5, goldRefs: 22 }
    },
    {
        id: 'hdk_2', loc: 'ban_co_dien', npc: 'hau_nghe', title: 'Khai Mở · Người Cầm Rìu', needs: [12, 3], after: 'hdk_1',
        intro: [['hau_nghe', 'Lần này ngươi không xem. Ngươi là ông ấy, từ lúc mở mắt cho tới khi trời tách khỏi đất.'], ['me', 'Nếu ta làm sai thì sao?'], ['hau_nghe', 'Trời sẽ sập lên đầu ngươi trong mộng. Tỉnh dậy thì đau lưng ba ngày, không chết đâu.']],
        steps: [
            { scene: 'hdk_tinh_giac', loc: 'ban_co_dien' },
            { boss: 'hdk_ma_ao', say: [['narr', 'Hình thù không tên tan ra như mực gặp nước. Những cái bóng khác lùi lại, nhưng chưa bỏ đi.'], ['me', 'Chúng không ghét ta. Chúng chỉ muốn ta nằm xuống lại như cũ.'], ['narr', 'Cái bóng gần nhất dừng ngay ngoài tầm rìu. Nó không có mắt, mà ngươi biết nó đang nhớ mặt ngươi.']] },
            { survive: { loc: 'ban_co_dien', seconds: 60, label: 'Đội trời giữa hỗn độn', foes: [{ name: 'Hỗn Độn Trọc Khí', kind: 'chaos' }, { name: 'Ma Thần Tàn Niệm', kind: 'spirit' }] }, alt: { hunt: { loc: 'ban_co_dien', name: 'Ôn Thần', n: 4 } }, say: [['narr', 'Hai tay ngươi tê dại, nhưng vòm trời phía trên không rơi xuống thêm tấc nào.'], ['narr', 'Không có ai đổi ca. Ngươi gọi thử một tiếng, tiếng gọi rơi xuống, nằm im dưới chân, thành hòn đá đầu tiên.']] },
            { scene: 'hdk_khai_thien', loc: 'ban_co_dien', say: [['hau_nghe', 'Ngươi về rồi. Lưng còn thẳng chứ?'], ['me', 'Ta vừa đứng mười tám ngàn năm.'], ['hau_nghe', 'Có lúc nào ngươi muốn buông tay không?'], ['me', 'Có. Lúc trời đã đứng vững rồi. Hết việc để làm, tự nhiên thấy mỏi.'], ['hau_nghe', 'Ta bắn xong mũi thứ chín cũng y như vậy. Đứng giữa ruộng cháy mà chỉ muốn ngồi xuống.'], ['hau_nghe', 'Ngươi thì nằm hẳn một canh đi. Phần sau của giấc mộng buồn hơn, phải đủ sức mới xem nổi.']] }
        ],
        reward: { hours: 7, goldRefs: 30 }
    },
    {
        id: 'hdk_3', loc: 'ban_co_dien', npc: 'de_giang', title: 'Khai Mở · Thân Hóa Vạn Vật', needs: [13, 0], after: 'hdk_2',
        intro: [['de_giang', 'Phần cuối của giấc mộng là chỗ bọn ta sinh ra. Ta muốn ngươi xem để hiểu vì sao Vu tộc không bao giờ quỳ trước trời.'], ['me', 'Vì trời là thân thể tổ tiên các ngươi?'], ['de_giang', 'Vì trời là người đã nằm xuống cho bọn ta đứng.']],
        steps: [
            { scene: 'hdk_hoa_than', loc: 'ban_co_dien' },
            { loc: 'ban_co_dien', choice: { prompt: 'Giấc mộng tan dần. Ngươi giữ lại điều gì của người khai thiên?', options: [
                { text: 'Nhịp tim chậm của trời đất', flag: 'hdk_tim', reward: { hours: 2 }, say: [['de_giang', 'Ngươi giữ nhịp tim. Từ nay lúc ngồi thiền, ngươi sẽ nghe đất thở cùng mình.']] },
                { text: 'Sức nặng của cây rìu', flag: 'hdk_riu', reward: { goldRefs: 10 }, say: [['hau_nghe', 'Ngươi giữ sức nặng. Tay ngươi sẽ biết lúc nào nên bổ, lúc nào nên để yên.']] },
                { text: 'Câu nói "Đừng khép lại"', flag: 'hdk_loi', rep: { yeu_toc: -2 }, say: [['de_giang', 'Ngươi giữ lời nói. Lạ thật, xưa nay chưa ai chọn thứ không cầm được.']] }
            ] } },
            { go: 'ban_co_dien', say: [['de_giang', 'Mười hai giọt máu cuối cùng là mười hai anh em ta. Giờ ngươi biết vì sao bọn ta cãi nhau mãi: cùng một trái tim mà mười hai cái miệng.'], ['me', 'Cãi nhau chuyện gì?'], ['de_giang', 'Chuyện ai sinh trước. Rơi cùng một lúc, nhưng đứa nào cũng nhớ là mình chạm đất đầu tiên.'], ['me', 'Rốt cuộc là ai?'], ['de_giang', 'Ta. Ta nhanh nhất mà. Ta chạm đất rồi quay lại đỡ Hậu Thổ, nên tới giờ nàng vẫn cãi là nàng chưa hề rơi.'], ['narr', 'Đế Giang xòe tay ra. Giữa lòng bàn tay có một vết bỏng tròn, vừa bằng một giọt máu.'], ['hau_nghe', 'Đôi mắt ông ấy vẫn còn trên trời. Ai muốn tìm tiếp thì lên cung trăng mà hỏi.']] }
        ],
        reward: { hours: 8, goldRefs: 35, statBless: 0.01 }
    }
];

const MYTHIC_TUTIEU_QUESTS = [
    /* Đại La Kim Tiên: nghe đồn, rồi hai lần giảng đầu. Xong ttc_2b mới biết trên Đại La còn Chuẩn Thánh */
    {
        id: 'ttc_0', loc: 'nam_thien_mon', npc: 'khach_da', title: 'Tử Tiêu · Hòn Đá Biết Ngáy', needs: [17, 0], after: 'mc17_0',
        intro: [['narr', 'Trước Nam Thiên Môn có một tảng đá, thiên binh vẫn ngồi lên đó mà đánh cờ. Hôm nay ngươi đi ngang thì tảng đá ngáy một tiếng.'], ['khach_da', '...Giảng tới đâu rồi?'], ['me', 'Ai giảng?'], ['khach_da', 'Lão áo tím ấy. Ta mới chợp mắt có một lúc mà rêu đã mọc tới cổ.']],
        steps: [
            { gather: { loc: 'nam_thien_mon', hours: 1, label: 'Cạy rêu cho hòn đá biết ngáy' }, say: [['khach_da', 'Dễ chịu quá. Ta là khách của Tử Tiêu Cung, một trong ba ngàn. Nghe được đúng câu đầu thì ngủ.'], ['me', 'Câu đầu là gì?'], ['khach_da', '"Ngồi đâu cũng được." Vậy mà có sáu cái ghế là ai cũng giành. Ta ngồi dưới đất, mát, nên ngủ.'], ['khach_da', 'Có gã áo đỏ đang ngồi thì đứng lên nhường. Chắc đau lưng. Nghe đâu về sau gã mở quán trà, sống thọ lắm.'], ['me', 'Trên Đại La còn gì nữa không, lão có nghe được không?'], ['khach_da', 'Có người hỏi đúng câu ấy! Ta nghe được câu hỏi. Rồi ngủ mất câu trả lời.'], ['narr', 'Hòn đá tiếc tới mức nứt thêm một đường.'], ['khach_da', 'Có một gã ngồi ngay sau sáu cái ghế, lúc nào cũng ôm cái đèn. Đèn sáng thế thì ngủ sao được. Đi hỏi gã ấy.']] },
            { go: 'tay_giao', say: [['nhien_dang', 'Lão Đá còn ngáy à? Hôm ấy ai ngủ gật cũng hóa đá. Lão là hòn ngáy to nhất.'], ['me', 'Lão kể có sáu cái ghế, và một người áo đỏ nhường ghế vì đau lưng.'], ['nhien_dang', 'Sáu cái ghế thì đúng. Có người nhường thì đúng. Còn lại là lão nằm mơ.'], ['me', 'Người áo đỏ không mở quán trà sao?'], ['narr', 'Nhiên Đăng đưa tay vặn nhỏ ngọn đèn.'], ['nhien_dang', 'Có hai chén trà thật. Nhưng chuyện ấy ngươi nghe lúc này thì sớm quá.']] }
        ],
        reward: { hours: 2, goldRefs: 10 }
    },
    {
        id: 'ttc_1', loc: 'tay_giao', npc: 'nhien_dang', title: 'Tử Tiêu · Ba Ngàn Khách', needs: [17, 0], after: 'ttc_0',
        intro: [['nhien_dang', 'Đây là chỗ ta ngồi hôm ấy. Không phải một trong sáu cái kia, chỉ là tấm bồ đoàn ta mang từ nhà đi.'], ['me', 'Ngài giữ nó tới giờ?'], ['nhien_dang', 'Nó thuộc bài hơn ta. Ngồi xuống đi, nó nhớ tới đâu thì ngươi thấy tới đó.']],
        steps: [
            { scene: 'ttc_ba_ngan_khach', loc: 'tay_giao', say: [['narr', 'Tấm bồ đoàn dưới chân ngươi ấm lên, như vừa có người đứng dậy.']] },
            { go: 'tay_giao', say: [['me', 'Sáu người ngồi ghế hôm ấy đều đã là Thánh rồi sao?'], ['nhien_dang', 'Chưa ai cả. Hôm ấy ai cũng như ngươi bây giờ. Đại La, và tưởng thế là hết đường.'], ['me', 'Vậy họ tới làm gì?'], ['nhien_dang', 'Tới hỏi xem có phải hết đường thật không.'], ['me', 'Ai khóc ngoài thềm?'], ['nhien_dang', 'Hỏi Thải Vân ở Nữ Oa Miếu. Miếu ấy ngày nào cũng bày thừa một cái bát. Mang theo tấm bồ đoàn của ta mà đi.']] }
        ],
        reward: { hours: 4, goldRefs: 15 }
    },
    {
        id: 'ttc_2', loc: 'oa_giao', npc: 'thai_van', title: 'Tử Tiêu · Chiếc Bồ Đoàn Thứ Năm', needs: [17, 1], after: 'ttc_1',
        intro: [['thai_van', 'Cởi giày rồi hãy vào. Nhìn gì? Cái bát thứ ba ấy à, Nương Nương dặn bày từ hồi mới lập miếu.'], ['me', 'Bày cho ai?'], ['thai_van', 'Ta có hỏi. Nương Nương chỉ nói: cho người ngồi sát bên ta hồi đi học.'], ['thai_van', 'Ngươi ôm tấm bồ đoàn của Nhiên Đăng kìa. Đặt xuống trước ban thờ thử xem, chỗ cạnh cái bát ấy.']],
        steps: [
            { scene: 'ttc_bo_doan', loc: 'oa_giao' },
            { loc: 'oa_giao', choice: { prompt: 'Tiếp Dẫn khóc trước mặt. Ngươi, Hồng Vân, làm gì với chiếc bồ đoàn thứ năm?', options: [
                { text: 'Đứng dậy nhường ghế', flag: 'ttc_nhuong', rep: { huyen_mon: 4 }, say: [['narr', 'Ngươi đứng dậy. Mặt bồ đoàn còn ấm. Tiếp Dẫn ngồi xuống mà không dám ngồi hết chỗ.'], ['tiep_dan', 'Ân này Tây Phương nhớ đời đời. Bần đạo sẽ khóc cho đạo hữu mỗi ngày.']] },
                { text: 'Nhắm mắt ngồi yên nghe giảng', flag: 'ttc_giu', say: [['narr', 'Ngươi ngồi yên. Nhưng tay áo đỏ của Hồng Vân tự đứng dậy, như thân thể nhớ một việc mà người mượn nó không đổi được.'], ['tiep_dan', 'Đạo hữu không muốn mà vẫn nhường. Món nợ này bần đạo phải trả gấp đôi.']] }
            ] } },
            { scene: 'ttc_giang_mot', loc: 'oa_giao' },
            { boss: 'ttc_con_bang_ghe', loc: 'oa_giao', say: [['con_bang', 'Đánh ngươi thì ta cũng không lấy lại được cái ghế.'], ['narr', 'Cánh cửa cung hé ra. Đứa nhỏ giữ cửa ló đầu: "Lão gia bảo, ngoài thềm vẫn là trong cung. Cấm đánh nhau."'], ['con_bang', 'Được. Ra khỏi đây thì không còn là trong cung nữa. Hồng Vân, ta nhớ mặt ngươi.'], ['narr', 'Ngươi mở mắt. Áo đỏ đã biến mất. Thải Vân đang xới cơm vào ba cái bát.'], ['thai_van', 'Đánh thắng rồi à? Trong mộng thì ai chẳng thắng.'], ['me', 'Nếu hôm đó hắn không nhường thì sao?'], ['thai_van', 'Thì người khóc vẫn khóc, rồi cũng có kẻ khác áy náy mà đứng dậy. Nương Nương bảo hắn chỉ áy náy nhanh nhất thôi.'], ['me', 'Nương Nương ngồi sát bên. Lúc đó người làm gì?'], ['narr', 'Thải Vân ngừng tay, nhìn lên pho tượng. Tượng Nữ Oa hơi cúi đầu, một tay vuốt vạt áo.'], ['thai_van', 'Nương Nương bắt tạc đúng dáng ấy. Ta hỏi vì sao, người không nói.']] },
            { loc: 'oa_giao', choice: { prompt: 'Tấm bồ đoàn còn ấm. Trong ngươi có ba người cùng mở mắt: kẻ của hôm qua, kẻ của hôm nay, kẻ của ngày mai. Ngươi để ai nói trước?', options: [
                { text: 'Kẻ của hôm qua', flag: 'ttc_ngo_qua', reward: { hours: 1 }, say: [['narr', 'Hắn gọi một cái tên ngươi tưởng đã quên. Hai người kia ngồi im, nghe hết.'], ['narr', 'Ba người chịu ngồi chung một chỗ mà không cãi nhau. Thì ra Đại La chỉ có thế. Vậy mà vẫn thấy thiếu.'], ['thai_van', 'Thiếu thì đi hỏi tiếp. Quảng Thành Tử ở Côn Luân giữ bản chép của lần giảng sau.']] },
                { text: 'Kẻ của hôm nay', flag: 'ttc_ngo_nay', reward: { hours: 1 }, say: [['narr', 'Hắn hỏi hai người kia đã ăn gì chưa. Cả ba cùng bật cười.'], ['narr', 'Ba người chịu ngồi chung một chỗ mà không cãi nhau. Thì ra Đại La chỉ có thế. Vậy mà vẫn thấy thiếu.'], ['thai_van', 'Thiếu thì đi hỏi tiếp. Quảng Thành Tử ở Côn Luân giữ bản chép của lần giảng sau.']] },
                { text: 'Kẻ của ngày mai', flag: 'ttc_ngo_mai', reward: { hours: 1 }, say: [['narr', 'Hắn há miệng, rồi lại thôi: "Nói trước thì mất hay." Hai người kia mắng hắn một trận.'], ['narr', 'Ba người chịu ngồi chung một chỗ mà không cãi nhau. Thì ra Đại La chỉ có thế. Vậy mà vẫn thấy thiếu.'], ['thai_van', 'Thiếu thì đi hỏi tiếp. Quảng Thành Tử ở Côn Luân giữ bản chép của lần giảng sau.']] }
            ] } }
        ],
        reward: { hours: 5, goldRefs: 20 }
    },
    {
        id: 'ttc_2b', loc: 'xien_giao', npc: 'quang_thanh', title: 'Tử Tiêu · Nhát Kiếm Vào Chính Mình', needs: [17, 2], after: 'ttc_2',
        intro: [['quang_thanh', 'Ngươi hỏi trên Đại La còn gì? Ta không trả lời được. Không phải giấu, là nói không ra lời.'], ['me', 'Sách của sư phụ ngươi cũng không chép sao?'], ['quang_thanh', 'Có chép. Lần giảng thứ hai, đủ từng chữ. Nhưng ai chưa ngồi đó mà đọc thì chữ vừa vào mắt đã rơi khỏi đầu.'], ['me', 'Ta có tấm bồ đoàn từng ở đó.'], ['quang_thanh', 'Vậy đặt nó lên trang này. Chỗ của Hồng Vân: cuối hàng, dưới đất, cạnh Trấn Nguyên Tử.']],
        steps: [
            { scene: 'ttc_giang_hai', loc: 'xien_giao', say: [['narr', 'Ngươi mở mắt. Trong lòng ngươi, ba kẻ ở nhờ cũng vừa ngẩng đầu lên, vì biết mình đã bị nhìn thấy.']] },
            { loc: 'xien_giao', choice: { prompt: 'Muốn bước lên bậc ấy phải chém được một kẻ. Hôm nay ngươi nhìn thẳng vào mặt kẻ nào?', options: [
                { text: 'Kẻ thích làm ơn', flag: 'ttc_thi_on', say: [['narr', 'Nó cười hiền, tay ôm một xấp giấy ghi những người từng mang ơn ngươi. Nó thuộc không sót một ai.']] },
                { text: 'Kẻ thích hơn thua', flag: 'ttc_thi_thua', say: [['narr', 'Nó nhìn bàn chân ngươi trước, xem ngươi đứng cao hơn nó bao nhiêu.']] },
                { text: 'Kẻ chỉ biết có mình', flag: 'ttc_thi_minh', say: [['narr', 'Nó đang soi gương. Trong gương không có ai khác, kể cả những người đứng ngay sau lưng.']] }
            ] } },
            { boss: 'ttc_thi', loc: 'xien_giao', say: [['narr', 'Cái bóng ngã xuống. Nó chưa tan ngay, còn kịp phủi lại vai áo cho ngươi.'], ['narr', 'Vòng sáng sau lưng ngươi rung lên. Có một bậc đang chờ ở trên đó. Hôm qua nó còn chưa có tên.'], ['me', 'Chuẩn Thánh.'], ['narr', 'Ngươi nói ra được rồi. Lần này chữ không rơi nữa.']] },
            { go: 'xien_giao', say: [['quang_thanh', 'Đọc được rồi à? Vậy là ngươi hơn ngươi của sáng nay.'], ['me', 'Hôm ấy ba ngàn người nghe, mấy người bước lên được?'], ['quang_thanh', 'Sách chép: chưa tới hai mươi. Từ hôm đó mới có hai chữ Chuẩn Thánh.'], ['me', 'Trang chép lần giảng thứ nhất có một dòng bỏ trắng.'], ['narr', 'Quảng Thành Tử lật lại. Giữa trang có đúng một dòng không chữ, mép giấy hơi nhăn như từng bị ướt.'], ['quang_thanh', 'Sư phụ ta chép cả tiếng ho của khách, chưa từng bỏ dòng nào. Chuyện này lên tới nơi thì ngươi hỏi người, đừng hỏi ta.']] }
        ],
        reward: { hours: 6, goldRefs: 25 }
    },
    /* Chuẩn Thánh: lần giảng thứ ba. Xong ttc_3 mới biết đường qua cửa Thánh */
    {
        id: 'ttc_3', loc: 'tiet_giao', npc: 'kim_linh', title: 'Tử Tiêu · Hồng Mông Tử Khí', needs: [18, 1], after: 'ttc_2b',
        intro: [['kim_linh', 'Sư tôn ta hễ say là kể chuyện một tay áo đỏ. Kể tới lúc Đạo Tổ xòe tay ra thì người đập chén, bỏ đi ngủ.'], ['me', 'Chưa ai nghe được đoạn sau?'], ['kim_linh', 'Ba vạn năm, chưa ai. Ngươi có tấm bồ đoàn của Nhiên Đăng thì nghe giùm cả đảo này một lần.']],
        steps: [
            { gather: { loc: 'tiet_giao', hours: 1, label: 'Ngồi trên bồ đoàn cũ nghe dư âm lần giảng thứ ba' }, say: [['narr', 'Ngồi một lúc, ngươi nghe được tiếng ai đó đang đếm: một, hai, ba, bốn, năm, sáu... rồi ngừng.'], ['me', 'Đếm tới sáu thì thôi. Người đếm quên số bảy à?'], ['kim_linh', 'Ai cũng bảo tử khí chia cho sáu vị. Chưa nghe ai nói có số bảy.']] },
            { scene: 'ttc_tu_khi', loc: 'tiet_giao', say: [['narr', 'Ngươi mở mắt. Trong lòng bàn tay còn một sợi khói tím chưa tan, mỏng tới mức thở mạnh là đứt.']] },
            { loc: 'tiet_giao', choice: { prompt: 'Sợi khói tím trong ký ức lượn quanh tay ngươi. Nó không có ghế, cũng chưa phải của ngươi. Ngươi làm gì?', options: [
                { text: 'Mở tay, nó muốn đậu thì đậu', flag: 'ttc_khi_mo', reward: { hours: 1 }, say: [['narr', 'Nó đậu xuống đúng một nhịp thở rồi bay. Chỗ nó vừa đậu ấm mãi.']] },
                { text: 'Khép tay lại, giữ thử một lần', flag: 'ttc_khi_giu', reward: { hours: 1 }, say: [['narr', 'Tay vừa khép, nó đã ở ngoài kẽ ngón. Ngươi hiểu vì sao Đa Bảo dặn đừng nắm chặt.']] },
                { text: 'Hỏi nó đang đợi ai', flag: 'ttc_khi_hoi', reward: { hours: 1 }, say: [['narr', 'Nó lượn về phía cửa, nơi bóng áo đỏ vừa khuất, rồi ngập ngừng quay lại nhìn ngươi.']] }
            ] } },
            { go: 'tiet_giao', say: [['me', 'Có sợi thứ bảy. Đạo Tổ trao cho Hồng Vân, mà không đếm thành tiếng.'], ['narr', 'Kim Linh đứng lặng rất lâu. Ngoài kia sóng đánh vào chân đảo, đều như có người gõ cửa.'], ['kim_linh', 'Hóa ra sư tôn đập chén là vì vậy.'], ['me', 'Sáu vị rời cung hôm ấy vẫn chưa thành Thánh. Có tử khí rồi vẫn phải tự bước qua cửa.'], ['kim_linh', 'Vậy ngươi biết đường rồi. Gom đủ bụi tử khí của Đa Bảo sư huynh, còn bước chân thì không ai bán.'], ['me', 'Sau hôm đó, Hồng Vân về đâu?'], ['kim_linh', 'Về nhà bạn uống trà. Phần sau thì cả Tiên Giới này không ai dám kể. Thành Thánh rồi hãy hỏi.']] }
        ],
        reward: { hours: 6, goldRefs: 25 }
    },
    /* Thánh Nhân: thấy đủ đoạn đường về */
    {
        id: 'ttc_4', loc: 'bat_canh', npc: 'thai_thanh', title: 'Tử Tiêu · Trà Nguội', needs: [19, 1], after: 'ttc_3', afterMain: 'm18',
        intro: [['thai_thanh', 'Ngươi ngồi được ghế thứ bảy ở Tử Tiêu. Có biết ghế đó vốn để trống vì ai không?'], ['me', 'Hồng Vân. Đạo Tổ trao cho hắn sợi thứ bảy.'], ['thai_thanh', '...Nghe được tới đó rồi à. Vậy còn thiếu đoạn đường về. Tấm bồ đoàn của Nhiên Đăng ở lại trong cung, nó không kể được đâu.'], ['me', 'Vậy ai kể được?'], ['thai_thanh', 'Con đường. Xuống Vạn Thọ Sơn mà đi lại một lần.']],
        steps: [
            { gather: { loc: 'ngu_trang', hours: 1, label: 'Khoác áo đỏ, đi nốt đường lên Vạn Thọ Sơn' }, say: [['narr', 'Ở chân núi, một cái bóng áo đỏ đang đợi. Nó cởi áo ngoài khoác lên vai ngươi, rồi đứng tránh sang một bên nhường ngươi bước lên trước.'], ['narr', 'Đường vắng tanh. Áo đỏ trên vai nặng dần. Tới khúc quanh cuối cùng, ngươi thôi không nhớ mình là ai khác nữa.']] },
            { boss: 'ttc_yeu_dinh', loc: 'ngu_trang', say: [['thai_nhat', 'Người áo đỏ này không muốn đánh, mà đánh dữ thật.'], ['de_tuan', 'Lui ra một bước. Để người có thù vào trước.'], ['narr', 'Cái chuông nhấc lên một khe. Qua khe ấy, một đôi cánh che kín trời lọt xuống.']] },
            { boss: 'ttc_con_bang', loc: 'ngu_trang', say: [['narr', 'Côn Bằng rũ một cánh. Ngươi khuỵu một gối. Gió trên núi đứng lại.'], ['con_bang', 'Sao ngươi còn cười được?'], ['me', 'Ta vừa nhớ ra trong tay áo còn hai hạt dưa. Đánh nhau nãy giờ mà chưa rơi.']] },
            { scene: 'ttc_hong_van_nga', loc: 'ngu_trang', say: [['narr', 'Áo đỏ tuột khỏi vai ngươi. Cái bóng lại đứng đó, cách cổng quán một quãng núi, không dám bước tiếp.'], ['me', 'Đi nốt đi. Lần này có ta đi cùng.']] },
            { escort: { loc: 'ngu_trang', npc: 'hong_van', label: 'Đưa bóng Hồng Vân đi nốt đoạn đường tới chỗ bạn cũ', foes: [{ name: 'Kẻ Đòi Tử Khí', kind: 'spirit' }, { name: 'Bóng Tham Lam', kind: 'spirit' }] }, alt: { boss: 'ttc_truy_sat' }, say: [['tran_nguyen', 'Ngươi đưa được hắn tới đây, dù chỉ là cái bóng. Năm xưa hắn ngã cách gốc cây này ba bước.'], ['me', 'Còn sợi tử khí thứ bảy?'], ['tran_nguyen', 'Bay mất rồi. Hôm đó ai cũng ngẩng lên chạy theo nó, không ai ngó lại người nằm dưới đất.'], ['tran_nguyen', 'Ta lục tay áo hắn, chỉ thấy hai hạt dưa. Đánh nhau một trận long trời mà hắn giữ được đúng hai hạt dưa.'], ['narr', 'Bóng áo đỏ ngồi xuống dưới cây Nhân Sâm, mỉm cười, rồi nhạt dần như mây cuối chiều.'], ['tran_nguyen', 'Ta trồng sau quán. Năm nào cũng ra đúng hai quả. Ta ăn một, để một.'], ['tran_nguyen', 'Ngươi về nói với Thông Thiên: muốn xin lỗi thì tới đây mà uống trà, đừng ngồi trên đảo uống rượu một mình.']] },
            { go: 'bat_canh', say: [['thai_thanh', 'Đi hết rồi à. Vậy thì hỏi đi.'], ['me', 'Yêu Đình chặn đường. Lúc ấy sáu vị đang ở đâu?'], ['thai_thanh', 'Ngoài cửa cung, chào nhau mà về. Cả sáu đều thấy mấy người bên yêu tộc rẽ về phía Vạn Thọ Sơn.'], ['me', 'Không ai nói gì?'], ['thai_thanh', 'Ai cũng tưởng người bên cạnh sẽ nói.'], ['narr', 'Lửa trong lò nổ lách tách. Đồng tử quạt lò quên cả quạt.'], ['thai_thanh', 'Người ta vẫn bảo ta lười. Phải. Việc duy nhất đáng làm thì hôm ấy ta đã không làm, nên về sau thấy việc gì cũng muộn.']] }
        ],
        reward: { hours: 9, goldRefs: 50 }
    },
    /* Chí Thánh: ba vị ngồi ghế hôm ấy nói nốt phần mình */
    {
        id: 'ttc_5', loc: 'oa_hoang', npc: 'nu_oa', title: 'Tử Tiêu · Cái Bát Thứ Ba', needs: [20, 1], after: 'ttc_4',
        intro: [['nu_oa', 'Con ngồi xuống đi. Cái bát thứ ba kia, con biết là của ai rồi.'], ['me', 'Ở Nữ Oa Miếu, tượng của người cúi đầu vuốt vạt áo.'], ['nu_oa', 'Lúc hắn đứng dậy, ta đang vuốt vạt áo. Ta làm như không thấy.'], ['nu_oa', 'Từ đó ai ghé cung này ta cũng hỏi ăn chưa. Con tưởng ta thích nấu cơm lắm à?'], ['me', 'Trấn Nguyên Tử còn để dành một chén trà.'], ['nu_oa', 'Vậy con đi hỏi hai người nữa đi. Hỏi xong thì ta xách cơm theo.']],
        steps: [
            { go: 'ngoc_hu', say: [['me', 'Trang chép lần giảng thứ nhất có một dòng bỏ trắng. Dòng ấy là câu gì?'], ['narr', 'Nguyên Thủy lật một trang, rồi lật ngược trở lại.'], ['nguyen_thuy', 'Câu ta nói với Côn Bằng. Ta chép mọi thứ, trừ câu ấy.'], ['me', 'Vì sao?'], ['nguyen_thuy', 'Vì về sau có người chết. Lần ngược từng trang lên thì gặp nó.'], ['narr', 'Ông cầm bút, điền vào chỗ trắng. Nét chữ rất thẳng, chỉ có chữ cuối hơi run.']] },
            { go: 'bich_du', say: [['thong_thien', 'Luồng tử khí của ta vẫn nằm sau xương ức. Có hôm nó lạnh, có hôm nóng, chưa hôm nào nó im.'], ['me', 'Ngài hối hận vì nhận nó?'], ['thong_thien', 'Ta hối hận vì hôm ấy đi ngang bậc thềm mà không ngoái lại nhìn cái tay áo đỏ.'], ['me', 'Trấn Nguyên Tử nhắn: muốn xin lỗi thì tới mà uống trà, đừng ngồi trên đảo uống rượu một mình.'], ['narr', 'Thông Thiên cầm chén rượu một lúc lâu, rồi úp nó xuống bàn.'], ['thong_thien', 'Nhóc. Trà ở đó có đắng không?']] },
            { scene: 'ttc_chen_tra', loc: 'ngu_trang', say: [['tran_nguyen', 'Bảy cái ghế mà hôm nay đủ người ngồi. Ngươi ngồi chỗ của hắn, hắn không cãi đâu.'], ['me', 'Ta chỉ giữ chỗ giùm thôi.'], ['tran_nguyen', 'Năm xưa hắn cũng nói đúng câu ấy với ta, lúc chạy trước vào cung.']] }
        ],
        reward: { hours: 7, goldRefs: 45 }
    },
    /* Gặp Đạo Tổ rồi mới hiểu vì sao người ngừng ở số sáu */
    {
        id: 'ttc_6', loc: 'than_dinh', npc: 'dao_to', title: 'Tử Tiêu · Số Bảy Không Đếm', needs: [28, 3], after: 'ttc_5', afterMain: 'm29',
        intro: [['dao_to', 'Bánh răng dừng rồi, tay ta không biết để đâu. Con ngồi đây một lúc cũng được.'], ['me', 'Ta có mang theo một tấm bồ đoàn cũ.'], ['dao_to', 'Của Nhiên Đăng. Cái cậu cứ ôm đèn suốt ba buổi. Con muốn hỏi gì thì hỏi đi.']],
        steps: [
            { gather: { loc: 'than_dinh', hours: 1, label: 'Lật lại trang sổ của ngày chia tử khí' }, say: [['narr', 'Trang sổ có sáu cái tên. Dưới dòng thứ sáu là một vết mực tròn, như bút đã chạm xuống rồi nhấc lên.'], ['me', 'Hôm ấy ngài đếm tới sáu thì ngừng. Vì sao?'], ['dao_to', 'Ở chỗ ta ngồi, đếm thành tiếng là vào sổ. Vào sổ thì tới mùa có người tới gặt.'], ['dao_to', 'Sáu người kia có ghế, có tên, giấu không được nữa. Còn hắn ngồi dưới đất, tay toàn nước dưa. Ta nghĩ, thôi, chừa lại một người.'], ['me', 'Nhưng ba ngàn khách đều thấy.'], ['dao_to', 'Ta chỉ lo giấu với trời. Quên mất là phải giấu cả với người.']] },
            { go: 'than_dinh', say: [['narr', 'Ông mở lòng bàn tay, nhìn chỗ sợi thứ bảy từng nằm.'], ['dao_to', 'Về sau nó rơi xuống một cái ao ở Tiên Giới. Có hai đứa trẻ nhìn thấy. Ta cũng không ghi.'], ['me', 'Từ đó trong sổ của ngài có thêm ai không được đếm nữa không?'], ['narr', 'Đạo Tổ nhìn ngươi, cười. Lần đầu tiên trông ông giống một người thầy già hơn là một ông trời.'], ['dao_to', 'Có một đứa. Mực viết lên tên nó thì tan. Ta nhìn mà mừng, đếm nhầm mất ba vụ.']] }
        ],
        reward: { hours: 8, goldRefs: 40 }
    }
];
/* Người đã lên cao vẫn xuống lại được để nghe từ đầu */
MYTHIC_TUTIEU_QUESTS.forEach(q => { q.crossWorld = true; });
/* Chưa nghe giảng thì không biết có bậc để mà lên */
QUEST_INDEX.m17b.needsSide = [...(QUEST_INDEX.m17b.needsSide || []), 'ttc_2b'];
QUEST_INDEX.m17c.needsSide = [...(QUEST_INDEX.m17c.needsSide || []), 'ttc_3'];


const MYTHIC_TIENMA_QUESTS = [
    {
        id: 'tmd_1', loc: 'tay_giao', npc: 'nhien_dang', title: 'Tiên Ma · Ngọn Núi Từng Xanh', needs: [16, 1],
        intro: [['nhien_dang', 'Ngươi hỏi vì sao Tây Phương nghèo. Không phải trời phạt. Là vì một trận đánh xưa hơn cả Phật.'], ['me', 'Trận đánh nào?'], ['nhien_dang', 'Đào thử đất Tu Di lên mà xem. Dưới ba thước là một lớp tro chưa nguội.']],
        steps: [
            { gather: { loc: 'tay_giao', hours: 2, label: 'Đào đất Tu Di tìm lớp tro cũ' }, say: [['narr', 'Lớp tro đen bóng, bốc mùi sắt. Chạm vào, ngón tay ngươi tê đi như vừa nắm phải một lời nguyền.']] },
            { scene: 'tmd_ma_khoi', loc: 'tay_giao' },
            { hunt: { loc: 'tay_giao', name: 'Tu Di Hộ Pháp', n: 4 }, say: [['nhien_dang', 'Hộ Pháp ở đây canh lớp tro ấy ngàn đời, sợ ma khí trong đó tỉnh lại. Ngươi đã đánh thức một ít rồi đấy.']] }
        ],
        reward: { hours: 6, goldRefs: 30 }
    },
    {
        id: 'tmd_2', loc: 'ngu_trang', npc: 'tran_nguyen', title: 'Tiên Ma · Giữ Mạch Đất', needs: [16, 3], after: 'tmd_1',
        intro: [['tran_nguyen', 'Nhiên Đăng kể cho ngươi rồi à. Lão ấy giữ đèn, còn ta giữ đất. Khi ma khí tràn xuống, cái cây này là cây cọc cuối cùng còn đứng.'], ['me', 'Giờ ma khí lại lên?'], ['tran_nguyen', 'Chút tro ngươi đào lên đã gọi chúng. Giữ gốc cây cho ta một đêm.']],
        steps: [
            { defend: { loc: 'ngu_trang', waves: 5, label: 'Giữ gốc Nhân Sâm, cọc đất của Tam Giới', structure: 'pillar', foes: [{ name: 'Ma Binh Viễn Cổ', kind: 'demon' }, { name: 'Ma Tướng Huyết Nhãn', kind: 'demon' }] }, alt: { hunt: { loc: 'ngu_trang', name: 'Địa Mạch Linh', n: 5 } }, say: [['tran_nguyen', 'Gốc cây còn, đất còn. Năm xưa ta làm đúng việc này, chỉ có điều phải làm suốt ba ngàn năm.']] },
            { go: 'ngu_trang', say: [['tran_nguyen', 'Người chỉ huy năm ấy là một đạo nhân áo xám. Ông ta không xin ai giúp, chỉ đi trước.'], ['me', 'Đạo nhân ấy là ai?'], ['tran_nguyen', 'Muốn biết thì quay lại Tu Di. Nhiên Đăng có cách để ngươi khoác áo của ông ấy.']] }
        ],
        reward: { hours: 7, goldRefs: 32 }
    },
    {
        id: 'tmd_3', loc: 'tay_giao', npc: 'nhien_dang', title: 'Tiên Ma · Đạo Nhân Áo Xám', needs: [17, 1], after: 'tmd_2',
        intro: [['nhien_dang', 'Ta thắp đèn này từ ngày đó. Nhìn vào ngọn lửa, ngươi sẽ đứng ở chỗ người áo xám đã đứng.'], ['me', 'Ông ấy có biết mình sẽ thắng không?'], ['nhien_dang', 'Không. Vì thế ông ấy mới đáng để ngươi làm một lần.']],
        steps: [
            { scene: 'tmd_chien_truong', loc: 'tay_giao' },
            { siege: { loc: 'tay_giao', label: 'Công phá ma trận trên đỉnh Tu Di', towers: 3, points: 2, start: [['nhien_dang', 'Ba ngọn tháp ma khí giữ cho trận đứng. Đạp đổ chúng, đèn của ta sẽ soi tới đỉnh.']] }, alt: { hunt: { loc: 'tay_giao', name: 'Tu Di Hộ Pháp', n: 5 } }, say: [['nhien_dang', '(Trong lửa đèn) Dưới chân núi còn một xóm chưa chạy kịp. Đạo hữu giữ hắn trên đó thêm một khắc.'], ['me', 'Một khắc thì được. Bảo họ đừng quay lại lấy đồ.'], ['narr', 'Tháp cuối cùng đổ. Trên đỉnh núi chỉ còn một bóng đen ngồi chờ.']] },
            { boss: 'tmd_ma_to', say: [['narr', 'Hư ảnh Ma Tổ vỡ ra, nhưng trước khi tan, nó nhìn ngươi như nhìn một người quen.'], ['narr', '"Đánh giỏi lắm," nó nói. "Ai trả công cho ngươi?"'], ['me', 'Không ai trả. Dưới kia có người chưa chạy kịp.'], ['narr', 'Nó cười. Tiếng cười chưa dứt thì trên đầu ngươi, có thứ gì sáng dần lên.']] },
            { scene: 'tmd_tu_di_vo', loc: 'tay_giao', say: [['nhien_dang', 'Ngươi trả áo cho ông ấy rồi. Thấy nặng không?'], ['me', 'Nặng nhất là lúc cột sáng rơi xuống vai.'], ['nhien_dang', 'Ừ. Từ đó ông ấy không còn là người áo xám nữa. Có thứ đã ngồi vào trong ông.'], ['me', 'Ngài đứng gần như vậy, có thấy thứ đó không?'], ['nhien_dang', 'Đèn ta soi được ma khí, soi được người đi lạc. Soi vào chỗ ấy thì chỉ thấy lại ngọn đèn của mình.'], ['me', 'Ngài có nói với ông ấy không?'], ['nhien_dang', 'Có. Ông ấy bảo ta già rồi hoa mắt. Hồi đó ta trẻ hơn bây giờ mười mấy vạn năm.'], ['nhien_dang', 'Ngươi nghỉ đi rồi ghé Di Lặc. Hắn lại nhìn ra cái gì dưới lớp tro, cười từ sáng tới giờ.']] }
        ],
        reward: { hours: 9, goldRefs: 40 }
    },
    {
        id: 'tmd_4', loc: 'tay_giao', npc: 'di_lac', title: 'Tiên Ma · Hạt Giống Dưới Tro', needs: [17, 3], after: 'tmd_3',
        intro: [['di_lac', 'Ha, ngươi về từ quá khứ. Ta là Vị Lai, nên ta lo chuyện sắp tới: dưới lớp tro có một hạt giống ma còn thở.'], ['me', 'Một hạt giống?'], ['di_lac', 'Bé như hạt cải, đen như mực. Nó sẽ nở thành gì, tùy ngươi.']],
        steps: [
            { gather: { loc: 'tay_giao', hours: 2, label: 'Tìm hạt ma chủng dưới lớp tro Tu Di' }, say: [['narr', 'Hạt giống nằm trong lòng bàn tay, ấm như một con chim non. Nó không làm gì cả, chỉ chờ.'], ['di_lac', 'Đừng nắm chặt. Nó sợ.'], ['me', 'Ma chủng mà cũng biết sợ?'], ['di_lac', 'Nó đã biết mình là ma đâu. Ngươi hồi mới đẻ có biết mình là gì không?']] },
            { loc: 'tay_giao', choice: { prompt: 'Hạt ma chủng từ trận chiến xưa nằm trong tay ngươi. Ngươi làm gì?', options: [
                { text: 'Bóp nát, không để mầm ma nào sống sót', flag: 'tmd_diet', rep: { ma_tu: -4, huyen_mon: 2 }, say: [['di_lac', 'Sạch sẽ. Tương lai bớt một nỗi lo, cũng bớt một điều bất ngờ.']] },
                { text: 'Gieo xuống chỗ đất cằn nhất Tây Phương', flag: 'tmd_gieo', rep: { ma_tu: 3 }, say: [['di_lac', 'Ha! Đất cằn nhờ ma khí mà mọc cỏ. Ta sẽ ngồi đây xem nó lớn thành thứ gì.']] },
                { text: 'Gửi Nhiên Đăng giữ trong đèn', flag: 'tmd_den', rep: { huyen_mon: 3 }, say: [['nhien_dang', 'Trong đèn ta đã có một ngọn lửa cũ. Thêm hạt giống này, nó sẽ cháy chậm lại một chút.']] }
            ] } },
            { go: 'tay_giao', say: [['di_lac', 'Nhiên Đăng giữ tro, Trấn Nguyên giữ đất, còn hạt giống thì ngươi đã định rồi. Chuyện Tiên Ma xưa giờ mới xong một nửa.'], ['me', 'Nửa kia ở đâu?'], ['nhien_dang', 'Nửa kia thì nằm ở chỗ La Hầu tan biến. Chưa ai đi tìm, ngươi cũng đừng vội.'], ['me', 'Hắn chết rồi mà.'], ['nhien_dang', 'Ta thấy hắn tan, không thấy hắn chết. Thắp đèn lâu thì biết hai thứ đó khác nhau.'], ['di_lac', 'Ta thấy ngươi ngồi uống nước với một người áo đen. Nước gì mà đen thế không biết.'], ['nhien_dang', 'Hắn lại nói trước rồi. Ngươi quên câu đó đi, tới lúc ấy hẵng nhớ.']] }
        ],
        reward: { hours: 9, goldRefs: 42, lb: 1 }
    }
];
MYTHIC_TIENMA_QUESTS[1].crossWorld = true;

const MYTHIC_PHONGTHAN_QUESTS = [
    {
        id: 'ptn_1', loc: 'xien_giao', npc: 'khuong_tu_nha', title: 'Phong Thần · Lưỡi Câu Thẳng', needs: [14, 2],
        intro: [['khuong_tu_nha', 'Ngươi là người lạ đầu tiên lên Côn Luân mà không hỏi đường lên trời. Hỏi gì đi.'], ['me', 'Ngài là ai?'], ['khuong_tu_nha', 'Một lão già câu cá. Cầm lấy cần câu này, ngươi sẽ thấy lão từng câu được thứ gì.']],
        steps: [
            { scene: 'ptn_cau_ca', loc: 'xien_giao' },
            { boss: 'ptn_than_cong_bao', say: [['than_cong_bao', 'Sư huynh, đạo hữu xin dừng bước! Ta chỉ muốn rủ huynh đổi phe thôi mà.'], ['me', 'Sư đệ mời được bao nhiêu người rồi?'], ['than_cong_bao', 'Ba mươi sáu vị, vị nào cũng nể mặt ta mà đi! Có điều chưa thấy vị nào về cảm ơn.'], ['narr', 'Thân Công Báo cưỡi hổ đen bỏ chạy, vừa chạy vừa ngoái lại mời thêm ba lần nữa.']] },
            { hunt: { loc: 'xien_giao', name: 'Xiển Giáo Môn Nhân', n: 4 }, say: [['khuong_tu_nha', 'Đồng môn thử tay ngươi, đừng giận. Côn Luân chỉ tin người nào đánh xong mà vẫn chào.'], ['me', 'Lưỡi câu thẳng mà lão câu được cả một ông vua.'], ['khuong_tu_nha', 'Câu được vua thì phải đi đánh giặc cho vua. Biết vậy lão câu cá chép.'], ['me', 'Cuộn bảng trong tay áo lão hồi đó còn trống trơn.'], ['khuong_tu_nha', 'Sư tôn đưa giấy trắng, bảo ai chết thì tên tự bay vào. Lão hỏi sao người biết trước là sẽ có người chết.'], ['me', 'Người đáp thế nào?'], ['khuong_tu_nha', 'Người bảo có chép sẵn. Ngươi muốn nghe tiếp thì lên Bắc Thiên Môn tìm Na Tra, nó dính vào chuyện này từ năm lên bảy.']] }
        ],
        reward: { hours: 6, goldRefs: 25 }
    },
    {
        id: 'ptn_2', loc: 'bac_thien_mon', npc: 'na_tra', title: 'Phong Thần · Ba Đóa Sen', needs: [15, 0], after: 'ptn_1',
        intro: [['na_tra', 'Lão Khương bảo ngươi đã mặc áo của lão rồi. Giờ thử mặc thân sen của ta xem, nóng lắm đấy.'], ['me', 'Ngươi không sợ ta làm hỏng?'], ['na_tra', 'Sen hỏng thì sư phụ nặn lại. Ta đã hỏng một lần rồi, có sao đâu.']],
        steps: [
            { scene: 'ptn_na_tra', loc: 'bac_thien_mon' },
            { hunt: { loc: 'bac_minh', name: 'Bắc Minh Giao', n: 4 }, say: [['narr', 'Lũ giao long Bắc Minh vẫn nhớ mùi của đứa trẻ đã rút gân con rồng. Chúng không đợi ngươi giải thích.'], ['me', 'Hắn chửi ta trước. Sao không ai nhớ khúc ấy?'], ['narr', 'Con giao già nhất nhả ra một mảnh vảy xanh, đẩy về phía ngươi rồi lặn. Không rõ là trả nợ hay đòi nợ.']] },
            { defend: { loc: 'bac_thien_mon', waves: 5, label: 'Giữ cổng Tây Kỳ trong ký ức của Na Tra', structure: 'gate', foes: [{ name: 'Ma Gia Tứ Tướng', kind: 'human' }, { name: 'Hoa Hồ Điêu', kind: 'beast' }] }, alt: { hunt: { loc: 'bac_thien_mon', name: 'Thiên Binh Bắc Môn', n: 5 } }, say: [['na_tra', 'Năm đó ta mới tám tuổi mà giữ được cổng này. Ngươi giữ cũng không tệ.'], ['ly_tinh', 'Hai đứa đừng khoe nữa. Thành Tây Kỳ năm ấy suýt mất vì ai cũng muốn tự mình giữ.'], ['na_tra', 'Cha giữ cửa nam, thấy cổng con sắp vỡ mà có gọi con câu nào đâu.'], ['ly_tinh', 'Ta sợ gọi thì con bỏ cổng chạy sang cứu ta.'], ['narr', 'Na Tra quay mặt đi, đá một viên sỏi. Viên sỏi lăn tới mũi giày Lý Tịnh thì dừng.'], ['na_tra', '...Con sẽ chạy sang thật. Ngươi nghe xong rồi thì qua Nam Môn đi, Nhị Lang cũng có chuyện Phong Thần để kể.']] }
        ],
        reward: { hours: 6, goldRefs: 28 }
    },
    {
        id: 'ptn_3', loc: 'nam_thien_mon', npc: 'duong_tien', title: 'Phong Thần · Bảy Con Yêu Mai Sơn', needs: [15, 2], after: 'ptn_2',
        intro: [['duong_tien', 'Ở Phong Thần ta chưa có tước gì, chỉ có một con chó và một con mắt. Nhiêu đó là đủ.'], ['me', 'Đủ để làm gì?'], ['duong_tien', 'Để thấy thứ mà kẻ khác giấu. Mượn mắt ta một lần đi.']],
        steps: [
            { scene: 'ptn_mai_son', loc: 'nam_thien_mon' },
            { boss: 'ptn_vien_hong', say: [['duong_tien', 'Viên Hồng là con thứ nhất. Sáu con kia chạy rồi, nhưng chúng không thoát được thiên nhãn.'], ['narr', 'Con vượn trắng hóa lại thành đá, lăn xuống chân núi. Hao Thiên Khuyển ngồi canh, đuôi quẫy đều.']] },
            { hunt: { loc: 'nam_thien_mon', name: 'Thiên Binh', n: 4 }, say: [['duong_tien', 'Đám này mang lệnh bắt ta về chầu. Bao nhiêu năm rồi vẫn không đổi lệnh. Thôi trả mắt cho ta.']] }
        ],
        reward: { hours: 6, goldRefs: 30 }
    },
    {
        id: 'ptn_4', loc: 'tru_tien', npc: 'khuong_tu_nha', title: 'Phong Thần · Bốn Cửa Kiếm', needs: [16, 0], after: 'ptn_3',
        intro: [['khuong_tu_nha', 'Tru Tiên Đài này là chỗ năm xưa ta đứng ngoài nhìn kiếm trận. Kiếm khí còn vương, đủ để ngươi thấy lại.'], ['me', 'Ngài không vào trận?'], ['khuong_tu_nha', 'Không phải Thánh thì vào là chết. Lão già này sống được là nhờ biết mình không phải Thánh.']],
        steps: [
            { scene: 'ptn_tru_tien', loc: 'tru_tien' },
            { survive: { loc: 'tru_tien', seconds: 75, label: 'Trụ giữa dư âm Tru Tiên kiếm khí', foes: [{ name: 'Tru Tiên Kiếm Ảnh', kind: 'spirit' }, { name: 'Tiên Kiếm Linh', kind: 'spirit' }] }, alt: { hunt: { loc: 'tru_tien', name: 'Tiên Kiếm Linh', n: 5 } }, say: [['khuong_tu_nha', 'Kiếm ảnh đâm trúng ngươi mấy chục lần mà ngươi vẫn đứng. Thánh thì chưa, nhưng cũng không còn là người thường.']] }
        ],
        reward: { hours: 7, goldRefs: 32 }
    },
    {
        id: 'ptn_5', loc: 'tiet_giao', npc: 'kim_linh', title: 'Phong Thần · Vạn Tiên Trận', needs: [16, 2], after: 'ptn_4',
        intro: [['kim_linh', 'Kẻ cầm bảng sai ngươi tới đây à. Ở Kim Ngao Đảo, cái tên Phong Thần vẫn làm người ta nghiến răng.'], ['me', 'Ta chỉ muốn biết chuyện đã xảy ra.'], ['kim_linh', 'Vậy đứng giữa trận mà xem. Ta giữ cửa đông, ngươi đứng sau lưng ta.']],
        steps: [
            { scene: 'ptn_van_tien', loc: 'tiet_giao' },
            { defend: { loc: 'tiet_giao', waves: 6, label: 'Giữ cờ hiệu Tiệt Giáo cho đệ tử kịp chạy', structure: 'pillar', foes: [{ name: 'Kim Tiên Phá Trận', kind: 'human' }, { name: 'Hoàng Cân Lực Sĩ', kind: 'golem' }] }, alt: { hunt: { loc: 'tiet_giao', name: 'Tiệt Giáo Ngoại Môn', n: 5 } }, say: [['kim_linh', 'Cờ còn đứng. Năm đó nếu có thêm một người như ngươi, có lẽ ba trăm sư đệ đã về được nhà.'], ['me', 'Ba trăm người đó tên gì?'], ['kim_linh', 'Ngươi là người đầu tiên hỏi tên. Kẻ cầm bảng chỉ hỏi chức.'], ['narr', 'Nàng đọc. Có tên người, tên hạc, tên một con rùa già giữ cửa đan phòng. Đọc tới tên cuối thì trời đã tối.'], ['van_tieu', 'Kim Linh sư tỷ, nghỉ một lát đi. Bọn ta đều đã sống lại, chỉ là sống lại với tên trên bảng của người ta.'], ['me', 'Con rùa ấy có tên trên bảng không?'], ['kim_linh', 'Không. Bảng không nhận rùa. Ngươi về gặp lão câu cá thì bảo: bảng của lão còn thiếu ba trăm cái tên.']] }
        ],
        reward: { hours: 8, goldRefs: 36 }
    },
    {
        id: 'ptn_6', loc: 'lang_tieu', npc: 'khuong_tu_nha', title: 'Phong Thần · Ô Trống Cuối Bảng', needs: [17, 0], after: 'ptn_5',
        intro: [['khuong_tu_nha', 'Ngươi đã thấy hết các trận. Giờ tới việc của lão: đọc tên. Đứng lên Phong Thần Đài với ta lần cuối.'], ['me', 'Ngài có được phong gì không?'], ['khuong_tu_nha', 'Đọc tới cuối rồi biết.']],
        steps: [
            { capture: { loc: 'lang_tieu', points: 3, label: 'Giữ ba góc Phong Thần Đài cho hồn về bảng' }, alt: { hunt: { loc: 'lang_tieu', name: 'Kim Giáp Tiên Tướng', n: 4 } }, say: [['narr', 'Ba góc đài đã yên. Gió trên Lăng Tiêu bỗng mang theo mùi khói hương của một đời người đã cũ.'], ['khuong_tu_nha', 'Kim Linh nhắn gì thì ngươi khỏi nói. Năm nào nàng cũng nhắn đúng một câu đó.'], ['me', 'Vậy sao lão chưa chép thêm?'], ['khuong_tu_nha', 'Bảng có ba trăm sáu mươi lăm dòng. Lão còn đúng một ô. Ba trăm người thì chép ai?']] },
            { scene: 'ptn_phong_than_bang', loc: 'lang_tieu' },
            { loc: 'lang_tieu', choice: { prompt: 'Phong Thần Bảng còn một ô trống. Cây bút trong tay ngươi. Ngươi viết gì?', options: [
                { text: 'Để trống cho kẻ đến sau', flag: 'ptn_trong', rep: { thien_dinh: 2 }, say: [['khuong_tu_nha', 'Để trống. Sau này ai thấy ô trống ấy cũng phải nghĩ: chỗ này dành cho ai?']] },
                { text: 'Viết tên Khương Tử Nha', flag: 'ptn_tu_nha', rep: { thien_dinh: 4 }, say: [['khuong_tu_nha', 'Ngươi viết tên lão... Mực không bám. Bảng này không nhận người còn sống, kể cả người cầm bảng.'], ['narr', 'Nét mực trôi khỏi giấy, rơi xuống thành một con cá nhỏ, bơi đi mất.']] },
                { text: 'Viết tên chính mình', flag: 'ptn_ten_minh', rep: { thien_dinh: -3, tan_tien: 3 }, say: [['khuong_tu_nha', 'Ha! Tên ngươi vừa viết đã tự xóa. Bảng biết ngươi chưa muốn làm thần của ai.'], ['narr', 'Ô trống vẫn trống, nhưng giờ nó có một vết lõm nhỏ hình nét bút của ngươi.']] }
            ] } },
            { go: 'lang_tieu', say: [['khuong_tu_nha', 'Ba trăm sáu mươi lăm vị thần, không ai là bạn lão. Lão về sông Vị câu cá tiếp.'], ['me', 'Còn ba trăm cái tên của Tiệt Giáo?'], ['khuong_tu_nha', 'Lão khắc vào cần câu rồi, chữ nhỏ thôi. Mỗi lần thả câu lão đọc một tên. Cũng đủ dùng gần một năm.'], ['me', 'Câu vua nữa sao?'], ['khuong_tu_nha', 'Lần này câu cá thật. Lưỡi câu lão đã uốn cong rồi.']] }
        ],
        reward: { hours: 9, goldRefs: 45, statBless: 0.01 }
    }
];
MYTHIC_PHONGTHAN_QUESTS[1].crossWorld = true;

const MYTHIC_QUESTS = [...MYTHIC_HUNDON_QUESTS, ...MYTHIC_TUTIEU_QUESTS, ...MYTHIC_TIENMA_QUESTS, ...MYTHIC_PHONGTHAN_QUESTS];
MYTHIC_HUNDON_QUESTS.forEach(q => { q.crossWorld = true; });
SIDE_QUESTS.push(...MYTHIC_QUESTS);
MYTHIC_QUESTS.forEach(q => { QUEST_INDEX[q.id] = q; });

const MYTHIC_ARCS = [
    { id: 'myth_hon_don', title: 'Hỗn Độn Khai Mở', desc: 'Giấc mộng trong máu Tổ Vu: người cầm rìu bổ đôi hỗn độn.', quests: MYTHIC_HUNDON_QUESTS.map(q => q.id) },
    { id: 'myth_tu_tieu', title: 'Tử Tiêu Giảng Đạo', desc: 'Ba lần giảng của Đạo Tổ, sáu bồ đoàn, sợi tử khí thứ bảy và hai chén trà nguội. Càng lên cao càng nghe rõ.', quests: MYTHIC_TUTIEU_QUESTS.map(q => q.id), biet: [
        { sau: 'ttc_0', noi: 'Ở Tử Tiêu Cung có sáu cái ghế, và một người áo đỏ nhường ghế.' },
        { sau: 'ttc_0', sai: 'ttc_2', noi: 'Người ấy nhường vì đau lưng.' },
        { sau: 'ttc_0', sai: 'ttc_4', noi: 'Về sau người ấy mở quán trà, sống thọ.' },
        { sau: 'ttc_1', noi: 'Ngày nghe giảng lần đầu, sáu người ngồi ghế đều mới là Đại La.' },
        { sau: 'ttc_2', noi: 'Người áo đỏ là Hồng Vân. Tiếp Dẫn, Chuẩn Đề ngồi vào ghế; Côn Bằng mất ghế mà ôm hận.' },
        { sau: 'ttc_2b', noi: 'Trên Đại La còn Chuẩn Thánh. Muốn lên thì phải chém được một kẻ ở nhờ trong mình.' },
        { sau: 'ttc_2b', sai: 'ttc_3', noi: 'Đạo Tổ chia tử khí cho sáu vị.' },
        { sau: 'ttc_3', noi: 'Có sợi tử khí thứ bảy, trao cho Hồng Vân mà không đếm. Có tử khí rồi vẫn phải tự bước qua cửa Thánh.' },
        { sau: 'ttc_4', noi: 'Yêu Đình và Côn Bằng chặn đường. Hồng Vân tự bạo cách nhà bạn ba bước. Cả sáu vị đều thấy mà không ai nói.' },
        { sau: 'ttc_5', noi: 'Cái bát thứ ba, dòng bỏ trắng, chén rượu úp xuống: ai cũng nhớ, mỗi người một kiểu.' },
        { sau: 'ttc_6', noi: 'Đếm thành tiếng là vào sổ, vào sổ thì có người tới gặt. Đạo Tổ ngừng ở số sáu là để chừa lại một người.' }
    ] },
    { id: 'myth_tien_ma', title: 'Tiên Ma Đại Chiến', desc: 'Trận đánh làm Tu Di Sơn gãy đôi và Tây Phương nghèo tới nay.', quests: MYTHIC_TIENMA_QUESTS.map(q => q.id) },
    { id: 'myth_phong_than', title: 'Phong Thần', desc: 'Xiển Giáo đánh Tiệt Giáo, kiếm trận, vạn tiên và tấm bảng ba trăm sáu mươi lăm tên.', quests: MYTHIC_PHONGTHAN_QUESTS.map(q => q.id) }
];

/* ---------- Nhập vai ---------- */
function mythicRoleById(id) {
    const r = MYTHIC_ROLES[id];
    return r ? { id, ...r } : null;
}

/* Đang mang vai nào: nhapvai.js quyết theo nơi đứng và việc đang theo dõi */
function mythicActiveRole() { return typeof vaiNow === 'function' ? vaiNow() : null; }

function mythicRoleLook(role) {
    const npc = NPCS[role.npc];
    const own = npc && (role.nien ? nienLook(role.npc, role.nien) : npc.look), look = own ? JSON.parse(JSON.stringify(own)) : null;
    /* Vòng sau lưng theo bậc của vai ở đoạn truyện đó, không theo bậc hiện nay của nhân vật */
    if (look && role.vong !== undefined) Object.assign(look, { ringRealm: role.vong ? role.vong[0] : null, ringStage: role.vong ? role.vong[1] : null });
    return look;
}

function mythicRoleSkills(role) { return role && typeof ACTION_SKILL_MAP !== 'undefined' ? vaiKit(role).skills : []; }

function mythicSyncRole() { return typeof vaiSync === 'function' && typeof document !== 'undefined' ? vaiSync() : null; }

/* ---------- Bước cảnh diễn ---------- */
function mythicSceneStep(rt) {
    if (!rt || typeof questStep !== 'function') return null;
    const step = questStep(rt);
    return step && step.scene ? step : null;
}

function mythicSceneTitle(id) {
    if (typeof TIEN_NO_SCENES !== 'undefined' && TIEN_NO_SCENES[id]) return TIEN_NO_SCENES[id].title;
    const s = (typeof window !== 'undefined' && window.CUTSCENES && window.CUTSCENES[id]) || MYTHIC_SCENES[id];
    return s ? s.title || id : id;
}

const mythicScenePlaying = new Set();
function mythicPlayScene(rt) {
    const step = mythicSceneStep(rt);
    if (!step) return;
    const key = `${rt.id}:${rt.step}`;
    if (mythicScenePlaying.has(key)) return;
    const done = () => {
        mythicScenePlaying.delete(key);
        const live = state.questActive.find(x => x === rt);
        if (live && `${live.id}:${live.step}` === key && mythicSceneStep(live)) completeStep(live);
    };
    mythicScenePlaying.add(key);
    if (typeof ActionCutscene !== 'undefined' && ActionCutscene.has(step.scene)) {
        ActionCutscene.play(step.scene, { key, onEnd: done });
    } else {
        const lines = typeof ActionCutscene !== 'undefined' ? ActionCutscene.lines(step.scene) : [];
        if (lines.length && typeof playDialogue === 'function') playDialogue(lines);
        done();
    }
}

function mythicAutoScenes() {
    if (typeof state === 'undefined' || !state || !Array.isArray(state.questActive)) return;
    state.questActive.slice().forEach(rt => {
        const step = mythicSceneStep(rt);
        if (step && (!step.loc || step.loc === state.location)) mythicPlayScene(rt);
    });
}

/* Chọn lựa khi chưa có storychoices.js */
function mythicChoiceFallback(rt, step) {
    if (typeof showDialog !== 'function') return completeStep(rt);
    const buttons = step.choice.options.map((opt, i) => ({ text: opt.text, value: String(i), variant: 'primary' }));
    buttons.push({ text: 'Để ta nghĩ thêm', value: 'later' });
    showDialog({ message: step.choice.prompt, buttons }).then(v => {
        const opt = step.choice.options[Number(v)];
        if (!opt || !state.questActive.includes(rt)) return;
        state.flags = state.flags || {};
        [].concat(opt.flag || []).forEach(f => { state.flags[f] = true; });
        if (opt.say) playDialogue(opt.say);
        completeStep(rt);
    });
}

/* Sự kiện trên bản đồ chưa có thì đổi sang bước dự phòng */
function mythicApplyFallbacks() {
    const live = typeof FieldEvents !== 'undefined' && typeof fieldEventOf === 'function';
    if (live) return;
    const kinds = typeof FIELD_EVENT_KINDS !== 'undefined' ? FIELD_EVENT_KINDS : ['defend', 'capture', 'siege', 'escort', 'survive', 'hidden', 'evil', 'rescue', 'explore', 'puzzle'];
    MYTHIC_QUESTS.forEach(q => q.steps.forEach(s => {
        if (!s.alt || !kinds.some(k => s[k])) return;
        kinds.forEach(k => { delete s[k]; });
        Object.assign(s, s.alt);
    }));
}

/* ---------- Kiểm tra dữ liệu (scripts/simulateBalance.js gọi) ---------- */
const MYTHIC_MASK_WORDS = /Chuẩn Thiên|Diệt Thiên|Khai Thiên Cảnh|Toàn Thiên|Cực Thiên|Nghịch Thiên|Sáng Thế|Thiên Cảnh/;
function mythicValidate() {
    const out = [];
    const bank = (typeof window !== 'undefined' && window.CUTSCENES) || MYTHIC_SCENES;
    const CS = typeof ActionCutscene !== 'undefined' ? ActionCutscene : null;
    Object.entries(MYTHIC_SCENES).forEach(([id, s]) => { if (CS) out.push(...CS.validate(s, id)); });
    const speaker = (who, tag) => { if (who !== 'me' && who !== 'narr' && !NPCS[who]) out.push(`${tag}: speaker ${who}`); };
    Object.values(QUEST_INDEX).forEach(q => (q.steps || []).forEach((s, i) => {
        const tag = `${q.id} bước ${i}`;
        if (s.scene && !bank[s.scene]) out.push(`${tag}: thiếu cảnh ${s.scene}`);
        if (s.scene && s.loc && !LOCATIONS[s.loc]) out.push(`${tag}: loc ${s.loc}`);
        if (s.choice) {
            if (!s.choice.prompt || !(s.choice.options || []).length) out.push(`${tag}: lựa chọn trống`);
            s.choice.options.forEach(o => { if (!o.text) out.push(`${tag}: lựa chọn thiếu chữ`); (o.say || []).forEach(([w]) => speaker(w, tag)); });
        }
        if (s.alt && s.alt.hunt && !LOCATIONS[s.alt.hunt.loc]?.enemies.some(e => e.name === s.alt.hunt.name)) out.push(`${tag}: dự phòng ${s.alt.hunt.name}`);
        if (s.alt && s.alt.boss && !BOSSES[s.alt.boss]) out.push(`${tag}: dự phòng boss ${s.alt.boss}`);
    }));
    /* Hai cửa Chuẩn Thánh, Thánh Nhân đòi nghe giảng: cả chuỗi phải làm được ngay ở bậc trước cửa, không thì kẹt vòng */
    [['m17b', 'ttc_2b'], ['m17c', 'ttc_3']].forEach(([main, last]) => {
        const cap = QUEST_INDEX[main].needs[0];
        if (!(QUEST_INDEX[main].needsSide || []).includes(last)) out.push(`${main}: không đòi ${last}`);
        for (let q = QUEST_INDEX[last]; q && q.id[0] !== 'm'; q = QUEST_INDEX[q.after]) {
            if (q.needs[0] > cap) out.push(`${q.id}: mở ở bậc ${q.needs[0]}, sau cửa ${main}`);
            q.steps.forEach((s, i) => { const at = LOCATIONS[s.loc || s.go || s.gather?.loc || q.loc]; if (at && at.minR > cap) out.push(`${q.id} bước ${i}: ${at.name} chỉ vào được từ bậc ${at.minR}`); });
        }
    });
    Object.entries(MYTHIC_ROLES).forEach(([id, r]) => {
        if (!NPCS[r.npc]) out.push(`vai ${id}: thiếu NPC ${r.npc}`);
        r.quests.forEach(q => { if (!QUEST_INDEX[q]) out.push(`vai ${id}: thiếu nhiệm vụ ${q}`); });
        if (r.skills.length !== 5) out.push(`vai ${id}: cần đúng 5 chiêu`);
        if (typeof ACTION_SKILL_MAP !== 'undefined') r.skills.forEach(s => { if (!ACTION_SKILL_MAP[s.template]) out.push(`vai ${id}: mẫu chiêu lạ ${s.template}`); });
    });
    MYTHIC_QUESTS.forEach(q => {
        if (q.needs[0] >= 22) return;
        const words = [];
        const lines = arr => (arr || []).forEach(l => words.push(l[1]));
        lines(q.intro);
        q.steps.forEach(s => { lines(s.say); if (s.choice) { words.push(s.choice.prompt); s.choice.options.forEach(o => { words.push(o.text); lines(o.say); }); } if (s.scene && CS && bank[s.scene]) words.push(...CS.texts(bank[s.scene])); });
        words.push(q.title);
        words.forEach(w => { if (typeof w === 'string' && MYTHIC_MASK_WORDS.test(w)) out.push(`${q.id}: lộ tên cảnh giới cao "${w.slice(0, 40)}"`); });
    });
    return out;
}

/* ---------- Móc vào trò chơi ---------- */
function mythicWrap(name, make) {
    if (typeof window === 'undefined' || typeof window[name] !== 'function') return;
    window[name] = make(window[name]);
}

function mythicSkillHooks() {
    if (typeof ActionSkills === 'undefined' || ActionSkills.__mythic) return;
    const S = ActionSkills;
    const orig = { slotSkill: S.slotSkill, cast: S.cast, hud: S.hud, qiCost: S.qiCost, info: S.info, activeTemplates: S.activeTemplates };
    const roleDef = slot => {
        if (!(slot >= 0 && slot < (typeof ACTION_ACTIVE_SLOTS !== 'undefined' ? ACTION_ACTIVE_SLOTS : 5))) return null;
        const role = mythicActiveRole();
        return role ? mythicRoleSkills(role)[slot] || null : null;
    };
    S.slotSkill = slot => roleDef(slot) || orig.slotSkill(slot);
    S.qiCost = slot => { const d = roleDef(slot); return d ? d.qi : orig.qiCost(slot); };
    S.activeTemplates = () => { const role = mythicActiveRole(); return role ? mythicRoleSkills(role).map(d => d.template) : orig.activeTemplates(); };
    S.info = id => {
        if (typeof id === 'string' && id.startsWith('rp:')) {
            const role = mythicActiveRole();
            const kit = role && vaiKit(role), d = kit && [...kit.skills, ...kit.follow, ...kit.ults].find(x => x.id === id);
            return d ? orig.info(d.template) : null;
        }
        return orig.info(id);
    };
    S.cast = (slot, ctx, seed) => {
        const def = roleDef(slot);
        if (!def || typeof asCastDef !== 'function') return orig.cast(slot, ctx, seed);
        if (!ctx || !ctx.player) return false;
        const p = ctx.player;
        const free = p.qiFree > 0 && luckHit(p.qiFree, 0.4);
        if (!free && typeof p.qi === 'number' && p.qi < actionQiNeed(p, def.qi)) { if (typeof asSay === 'function') asSay(ctx, 'Không đủ linh lực'); return false; }
        if (!asCastDef(p, def, ctx.aim, ctx, seed != null ? seed : ctx.seed)) return false;
        if (!free && typeof p.qi === 'number') p.qi = Math.max(0, p.qi - actionQiNeed(p, def.qi));
        return true;
    };
    S.hud = ctx => {
        const list = orig.hud(ctx) || [];
        const role = mythicActiveRole();
        if (!role) return list;
        const defs = mythicRoleSkills(role);
        const rt = typeof AS_RT !== 'undefined' ? AS_RT : null;
        const cds = rt && rt.player && rt.player.cooldowns;
        const now = rt ? rt.clock : 0;
        return list.map(h => {
            if (h.passive || !defs[h.slot]) return h;
            const d = defs[h.slot];
            const k = typeof asCdKey === 'function' ? asCdKey(d.id) : d.id;
            return {
                ...h, id: d.id, uid: null, icon: d.icon, name: d.name, qi: d.qi, element: d.element, grade: 0, level: 0, template: d.template, def: d, rarity: d.rarity, locked: false, role: role.id,
                cdLeft: cds ? Math.max(0, (cds[k] || 0) - now) : 0, cdTotal: (cds && cds[k + ':total']) || d.cooldown
            };
        });
    };
    S.__mythic = true;
}

function mythicFieldHooks() {
    if (typeof ActionField === 'undefined' || ActionField.__mythic) return;
    const draw = ActionField.drawSelf;
    ActionField.drawSelf = function (g, now) {
        draw.call(this, g, now);
        const role = mythicActiveRole();
        const p = this.player;
        if (!role || !p || typeof this.label !== 'function') return;
        this.label(g, role.name, p.x, p.y - TamVoc.dau(96), '#f2d070', 14, true);
        this.label(g, `nhập vai · ${typeof state !== 'undefined' && state ? state.name || '' : ''}`, p.x, p.y - 80, 'rgba(232,220,196,.75)', 10);
    };
    ActionField.__mythic = true;
}

function installMythicHooks() {
    mythicApplyFallbacks();
    if (typeof STORY_ARCS !== 'undefined' && Array.isArray(STORY_ARCS)) MYTHIC_ARCS.forEach(a => { if (!STORY_ARCS.some(x => x.id === a.id)) STORY_ARCS.push(a); });
    mythicWrap('playerLook', original => () => {
        const role = mythicActiveRole();
        const look = role && mythicRoleLook(role);
        return look || original();
    });
    mythicWrap('actionPlayerCombatant', original => () => {
        const c = original();
        const role = mythicActiveRole();
        return role && c ? vaiCombatant(c, role) : c;
    });
    mythicWrap('hudStatusHTML', original => () => {
        const html = original();
        const role = mythicActiveRole();
        if (!role) return html;
        return html.replace(/(<span class="hs-name">)[\s\S]*?(<\/span>)/, `$1${role.name}$2`).replace(/(<div class="hs-rank">)[\s\S]*?(<\/div>)/, `$1<b>${role.ten[0]}</b><span>${role.ten[1]}</span>$2`);
    });
    mythicWrap('completeStep', original => rt => {
        original(rt);
        mythicSyncRole();
        if (state.questActive.includes(rt)) setTimeout(mythicAutoScenes, 0);
    });
    mythicWrap('acceptSideQuest', original => id => {
        const r = original(id);
        mythicSyncRole();
        setTimeout(mythicAutoScenes, 0);
        return r;
    });
    mythicWrap('questsOnLocation', original => (...args) => {
        const r = original(...args);
        setTimeout(mythicAutoScenes, 0);
        return r;
    });
    mythicWrap('questAction', original => id => {
        const rt = state.questActive.find(x => x.id === id);
        const step = rt && questStep(rt);
        if (step && step.scene) {
            if (step.loc && step.loc !== state.location) return travelTo(step.loc);
            return mythicPlayScene(rt);
        }
        if (step && step.choice && typeof openStoryChoice !== 'function') {
            if (step.loc && step.loc !== state.location) return travelTo(step.loc);
            return mythicChoiceFallback(rt, step);
        }
        return original(id);
    });
    mythicWrap('questStepText', original => rt => {
        mythicSyncRole();
        const step = questStep(rt);
        if (step && step.scene) return `🎬 Xem cảnh: ${mythicSceneTitle(step.scene)}${step.loc ? ` tại ${LOCATIONS[step.loc].name}` : ''}`;
        if (step && step.choice && typeof openStoryChoice !== 'function') return `Quyết định: ${step.choice.prompt}`;
        return original(rt);
    });
    mythicWrap('questActionLabel', original => rt => {
        const step = questStep(rt);
        if (step && step.scene) return step.loc && step.loc !== state.location ? 'Đi ngay' : 'Xem cảnh';
        if (step && step.choice && typeof openStoryChoice !== 'function') return step.loc && step.loc !== state.location ? 'Đi ngay' : 'Quyết định';
        return original(rt);
    });
    mythicSkillHooks();
    mythicFieldHooks();
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installMythicHooks);
    else installMythicHooks();
}

if (typeof window !== 'undefined') Object.assign(window, { NIEN, NIEN_ART, nienNguoi, nienLook, MYTHIC_ROLES, MYTHIC_SCENES, MYTHIC_ARCS, mythicActiveRole, mythicRoleSkills, mythicValidate, mythicPlayScene });
