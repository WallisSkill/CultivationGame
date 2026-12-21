/* ===========================================================
   TUYẾN THỂ CHẤT "NGUYÊN THỂ" — phần lõi: NPC, quái riêng, boss, cờ động, móc vào hệ thể chất.
   Nhiệm vụ ở physiquequests.js. Thiết kế: docs/physique-storyline.md.
   Nạp sau questchain.js (và companion.js nếu có).
=========================================================== */
Object.assign(NPCS, {
    thiet_lao: { name: 'Thiết Lão Cốt', title: 'Thầy luyện thể, giữ Đá Thử Thể ở Vân Long', look: NPC_LOOK('m', 0, '#d8d4cc', '#6b5a44', { beard: true, weapon: 'staff', weaponColor: '#8c7a5a' }) },
    a_thach: { name: 'A Thạch', title: 'Cháu Thiết Lão, Hậu Thổ thể', look: NPC_LOOK('m', 4, '#3a2a1a', '#8c6a3a', { weapon: 'axe', weaponColor: '#a08a64' }) },
    tieu_linh: { name: 'Tiểu Linh', title: 'Bé gái mang Mộc Linh thể', look: NPC_LOOK('f', 3, '#2a1a12', '#6f9d5a', { eyes: '#3a5a2a' }) },
    thac_bat_liet: { name: 'Thác Bạt Liệt', title: 'Thiếu chủ Thác Bạt gia, Liệt Diễm thể', look: NPC_LOOK('m', 6, '#8c2a1a', '#a8342a', { weapon: 'spear', weaponColor: '#ff8a3c', aura: '#ff9a4c' }) },
    cuu_xich_ha: { name: 'Cừu Xích Hà', title: 'Đường chủ Huyết Đỉnh, Huyết Luyện Tông', look: NPC_LOOK('m', 5, '#1b1b22', '#6a1a1a', { beard: true, weapon: 'axe', weaponColor: '#b83a3a', aura: '#8c1a1a' }) },
    nhiep_suong: { name: 'Nhiếp Sương', title: 'Thái Âm thể, truy tìm anh song sinh', look: NPC_LOOK('f', 1, '#e8eef8', '#5a7aa8', { weapon: 'sword', weaponColor: '#cfe6ff', eyes: '#3a5a9e', aura: '#bcd8ff' }) },
    nhiep_dieu: { name: 'Nhiếp Diệu', title: 'Thuần Dương thể, anh song sinh của Sương', look: NPC_LOOK('m', 2, '#f0c060', '#c08a2a', { weapon: 'sword', weaponColor: '#ffd479', aura: '#ffe08a' }) },
    hoa_bat_ta: { name: 'Hoa Bất Tà', title: 'Thể Sứ của Đoạt Thể Minh', look: NPC_LOOK('m', 1, '#c9c9d6', '#3a2a55', { weapon: 'fan', weaponColor: '#9f7aff', aura: '#7f9dff' }) },
    co_hoang: { name: 'Cơ Hoang', title: 'Tàn hồn Hoang Cổ Thánh thể cuối cùng', look: NPC_LOOK('m', 5, '#c9b27a', '#6b5a2a', { beard: true, aura: '#ffcf5a' }) },
    da_minh: { name: 'Dạ Minh', title: 'Cửu U Ma thể, kẻ bị cả trời lẫn ma săn', look: NPC_LOOK('m', 6, '#1b1b22', '#2b1b35', { weapon: 'sword', weaponColor: '#8f5aff', eyes: '#a83a3a', aura: '#5a2a8f' }) },
    tram_thanh_pho: { name: 'Phó Sứ Trảm Thánh Ty', title: 'Quan Thiên Đình giữ Trảm Thánh Lệnh', look: NPC_LOOK('m', 0, '#1b1b22', '#dbe8f7', { crown: 'guan', weapon: 'sword', weaponColor: '#ffd479' }) },
    dao_gia_vo_danh: { name: 'Đạo Giả Vô Danh', title: 'Người canh am bên bờ Hỗn Độn', look: NPC_LOOK('m', 0, '#e8e8f0', '#4a4a5a', { beard: true, weapon: 'staff', weaponColor: '#d88cff' }) },
    khuong_vo_tuong: { name: 'Khương Vô Tướng', title: 'Vạn Thể Ma Tôn, chủ Đoạt Thể Minh', look: NPC_LOOK('m', 5, '#2b2b35', '#3a1a2a', { crown: 'guan', weapon: 'sword', weaponColor: '#d88cff', eyes: '#d88cff', aura: '#a85aff' }) }
});

Object.assign(NPC_VOICES, {
    thiet_lao: {
        up: ['Xương cốt ngươi còn mềm. Nện thêm vài năm nữa rồi hẵng nói chuyện thể chất.'],
        even: ['Ngang tay lão rồi à. Đá Thử Thể không biết nói dối, nhưng nắm đấm thì biết.'],
        down: ['{me}... Lão già này chỉ còn biết đứng nhìn ngươi đi xa thôi.'],
        area: 'Cả đời lão là Phàm thể. Phàm thì sao? Nện đủ vạn lần, sắt cũng thành thép.'
    },
    a_thach: {
        up: ['Ông bảo ta đứng vững như đất. Nhưng gặp ngươi chân ta vẫn run.'],
        even: ['Đấu tay đôi không? Ta không ngã đâu, đất giữ chân ta.'],
        down: ['Ngươi cao quá rồi, ta ngước mỏi cổ. Nhớ về thăm ông ta nhé.'],
        area: 'Ông ta có nện thép ở sân sau. Tiếng búa nghe quen rồi thì ngủ ngon lắm.'
    },
    thac_bat_liet: {
        up: ['Tránh đường. Liệt Diễm thể không đi sau ai cả.'],
        even: ['Hừ, ngang tay rồi. Lần sau ta đốt cháy áo ngươi.'],
        down: ['{me}... Được, ta thừa nhận. Nhưng ta chưa thua hẳn đâu.'],
        area: 'Thác Bạt gia đời nào cũng có một người Liệt Diễm. Đời này là ta, nên ta không được phép thua.'
    },
    nhiep_suong: {
        up: ['Ngươi đừng lại gần quá. Thái Âm hàn khí làm người khác bị bỏng lạnh.'],
        even: ['Diệu mà thấy ngươi, chắc chắn đòi đấu một trận.'],
        down: ['{me} rồi... Ta vẫn nhớ hôm ngươi đi cùng ta qua tuyết.'],
        area: 'Anh ta là mặt trời, ta là mặt trăng. Thiếu một bên, bên kia cứ lạnh mãi.'
    },
    co_hoang: {
        up: ['Thân ngươi còn non. Thời của ta, trẻ con ba tuổi đã nhấc được đá ngàn cân.'],
        even: ['Ngang tầm một Thánh thể thời ta rồi. Trăm vạn năm, cuối cùng cũng có người.'],
        down: ['{me}... Nếu ta còn thân xác, ta muốn được đấu với ngươi một lần.'],
        area: 'Mỗi khúc xương ở thung lũng này từng là một trận chiến. Khúc lớn nhất là của ta.'
    },
    dao_gia_vo_danh: {
        up: ['Chưa tới lúc. Về tu tiếp đi.'],
        even: ['Ngươi đứng ngang lão rồi. Lão cũng chẳng hơn ai, chỉ đứng đây lâu hơn thôi.'],
        down: ['{me}. Lão canh am này để đợi một người như ngươi.'],
        area: 'Bên kia bờ là Hỗn Độn. Không có trên dưới, không có trước sau, chỉ có cái chưa thành hình.'
    },
    da_minh: {
        up: ['Đừng nhìn ta như thế. Ta không chọn sinh ra là ma thể.'],
        even: ['Ngươi là người đầu tiên đứng gần ta mà không rút kiếm.'],
        down: ['Có ngươi đi trước, trời muốn giết ta cũng phải xếp hàng.'],
        area: 'Ở đâu ta cũng nghe tiếng Cửu U gọi. Chỉ cạnh người khác thì nó im được một lúc.'
    }
});

if (typeof CMP_LINES !== 'undefined') Object.assign(CMP_LINES, {
    a_thach: {
        enter: ['Đất ở đây xốp, đi chậm thôi.', 'Ông bảo ta đi sau ngươi, giữ lưng cho ngươi.'],
        foe: ['Để ta chặn! Đất giữ chân ta!', 'Đứng sau ta, ta cứng lắm!'],
        low: ['Ngươi chảy máu rồi! Đứng sau ta đi!'],
        revive: ['Đất đỡ ta dậy rồi. Đi tiếp.']
    },
    thac_bat_liet: {
        enter: ['Đi nhanh lên, ta không đợi ai.', 'Nóng quá à? Quen đi.'],
        foe: ['Tránh ra, để ta đốt!', 'Con này của ta!'],
        low: ['Đừng chết trước mặt ta. Ta chưa thắng ngươi lần nào đâu.'],
        revive: ['Ta... chỉ trượt chân thôi.']
    },
    nhiep_suong: {
        enter: ['Hàn khí của ta che được hơi người. Đi sát vào.', 'Diệu từng đi đường này...'],
        foe: ['Ta đóng băng chân chúng!', 'Chúng là người của Đoạt Thể Minh!'],
        low: ['Lùi lại! Ta phủ băng cho ngươi!'],
        revive: ['Lạnh... nhưng ta vẫn đứng được.']
    },
    da_minh: {
        enter: ['Ma khí ở đây quen thuộc quá.', 'Đi trước đi. Ta không thích ai đứng sau lưng ta.'],
        foe: ['Cửu U, ra đây!', 'Chúng tới vì ta. Để ta.'],
        low: ['Đừng ngã. Ta không biết cứu người, chỉ biết giết.'],
        revive: ['Lần đầu có người đỡ ta dậy.']
    }
});

/* ---------- Quái riêng của tuyến: hành vi = kind + path + hệ + bộ kỹ năng ---------- */
const PT_FOES = {
    'Huyết Nô': { kind: 'human', path: 'ma', elements: ['Hỏa'], skills: ['xich_diem_chau'] },
    'Huyết Khẩu Lang': { kind: 'beast', path: 'yeu', elements: ['Mộc'], skills: ['luu_van_bo'] },
    'Huyết Đỉnh Hỏa Nô': { kind: 'demon', path: 'ma', elements: ['Hỏa'], skills: ['xich_diem_chau', 'dia_thu'] },
    'Huyết Đỉnh Khôi': { kind: 'golem', path: 'the', elements: ['Thổ', 'Hỏa'], skills: ['dia_thu', 'hau_tho_ho_than'] },
    'Thể Huyết Trùng': { kind: 'beast', path: 'doc', elements: ['Mộc'], skills: ['thanh_dang'] },
    'Ngũ Hành Thể Linh': { kind: 'spirit', path: 'phap', elements: ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'], skills: ['han_bang_tien', 'xich_diem_chau', 'dia_thu'] },
    'Đoạt Thể Truy Binh': { kind: 'human', path: 'ma', elements: ['Thủy'], skills: ['han_bang_tien', 'luu_van_bo'] },
    'Hàn Thi Thể Nô': { kind: 'spirit', path: 'phap', elements: ['Thủy'], skills: ['thuong_lang'] },
    'Lôi Văn Giao': { kind: 'dragon', path: 'long', elements: ['Kim'], skills: ['loi_quang'] },
    'Ngục Tốt Đoạt Thể': { kind: 'human', path: 'the', elements: ['Thổ'], skills: ['kim_cuong_chan'] },
    'Âm Dương Huyết Sát': { kind: 'demon', path: 'ma', elements: ['Thủy', 'Hỏa'], skills: ['thuong_lang', 'phuong_duc'] },
    'Cốt Hoang Thú': { kind: 'beast', path: 'yeu', elements: ['Thổ'], skills: ['kim_cuong_chan', 'tieu_dao_du'] },
    'Di Cốt Thủ Hộ': { kind: 'golem', path: 'the', elements: ['Kim', 'Thổ'], skills: ['kiem_luan'] },
    'Trảm Thánh Vệ': { kind: 'human', path: 'kiem', elements: ['Kim'], skills: ['kiem_luan', 'tran_ta_phu'] },
    'Thánh Văn Khóa Linh': { kind: 'spirit', path: 'tran', elements: ['Kim', 'Thủy'], skills: ['tran_ta_phu', 'huyen_minh_lao'] },
    'Cửu U Ma Ảnh': { kind: 'demon', path: 'ma', elements: ['Thủy', 'Hỏa'], skills: ['huyet_anh', 'bang_phong'] },
    'Ghép Thể Khôi': { kind: 'golem', path: 'the', elements: ['Kim', 'Hỏa', 'Thổ'], skills: ['nhu_lai_chuong', 'cuu_pham_kim_lien'] },
    'Huyết Trì Ma Linh': { kind: 'spirit', path: 'ma', elements: ['Hỏa'], skills: ['huyet_anh', 'liet_diem_phan_thien'] },
    'Nguyên Thể Tàn Vang': { kind: 'chaos', path: 'ma', elements: ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'], skills: ['thon_thien_ma_uyen', 'dao_hoa_van_vat'] },
    'Hỗn Độn Thể Thú': { kind: 'beast', path: 'yeu', elements: ['Thổ', 'Kim'], skills: ['chung_cuc_nhat_kiem', 'khai_thien_phu'] },
    /* boss */
    'Huyết Khẩu Lang Đầu': { path: 'ma', elements: ['Hỏa'], skills: ['xich_diem_chau', 'luu_van_bo'] },
    'Cừu Xích Hà': { path: 'the', elements: ['Kim', 'Hỏa'], skills: ['dia_thu', 'hau_tho_ho_than', 'xich_diem_chau'] },
    'Hàn Thi Thể Sứ': { path: 'phap', elements: ['Thủy'], skills: ['thuong_lang', 'han_bang_tien', 'luu_van_bo'] },
    'Lôi Ngục Ngục Chủ': { path: 'the', elements: ['Kim', 'Thổ'], skills: ['loi_quang', 'kim_cuong_chan'] },
    'Hoa Bất Tà': { path: 'phap', elements: ['Kim', 'Thủy'], skills: ['loi_quang', 'huyen_minh_lao', 'tieu_dao_du'] },
    'Hoang Cổ Cốt Thú': { path: 'yeu', elements: ['Thổ'], skills: ['kim_cuong_chan', 'dia_thu', 'tieu_dao_du'] },
    'Phó Sứ Trảm Thánh Ty': { path: 'kiem', elements: ['Kim'], skills: ['cuu_thien_loi', 'kiem_luan', 'tran_ta_phu'] },
    'Cửu U Ma Ảnh Vương': { path: 'ma', elements: ['Thủy', 'Hỏa'], skills: ['huyet_anh', 'bang_phong', 'hu_cot_doc_vu'] },
    'Vạn Thể Ghép Khôi': { path: 'the', elements: ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'], skills: ['nhu_lai_chuong', 'cuu_pham_kim_lien', 'van_kiem_trieu_tong'] },
    'Thái Cổ Thánh Ảnh': { path: 'the', elements: ['Thổ', 'Kim'], skills: ['nhu_lai_chuong', 'liet_diem_phan_thien', 'cuu_pham_kim_lien'] },
    'Khương Vô Tướng': { path: 'ma', elements: ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'], skills: ['thon_thien_ma_uyen', 'khai_thien_phu', 'dao_hoa_van_vat', 'huyet_hai_phien_dao'] }
};

/* Tên quái trong sự kiện có thể có danh hiệu phía trước ("Tinh anh ..."): khớp phần đuôi */
function physArcFoe(name) {
    if (!name) return null;
    if (PT_FOES[name]) return PT_FOES[name];
    const key = Object.keys(PT_FOES).find(k => name.endsWith(` ${k}`));
    return key ? PT_FOES[key] : null;
}

const PT_FOE = name => ({ name, kind: PT_FOES[name].kind });

Object.assign(BOSSES, {
    pt_huyet_khau: { npc: { name: 'Huyết Khẩu Lang Đầu', look: NPC_LOOK('m', 4, '#1b1b22', '#5a1a1a', { weapon: 'sword', weaponColor: '#b83a3a' }) }, realm: 1, stage: 3 },
    pt_thac_bat_1: { npc: 'thac_bat_liet', realm: 3, stage: 1, scale: 0.9, path: 'the' },
    pt_cuu_xich_ha: { npc: 'cuu_xich_ha', realm: 4, stage: 3, board: 4 },
    pt_han_thi_su: { npc: { name: 'Hàn Thi Thể Sứ', look: NPC_LOOK('f', 1, '#e8e8f0', '#2a3a55', { weapon: 'fan', weaponColor: '#9fd3ff', aura: '#9fd3ff' }) }, realm: 6, stage: 2 },
    pt_loi_nguc_chu: { kind: 'golem', name: 'Lôi Ngục Ngục Chủ', realm: 7, stage: 2, board: 4 },
    pt_hoa_bat_ta_1: { npc: 'hoa_bat_ta', realm: 8, stage: 2, board: 4 },
    pt_hoang_cot_thu: { kind: 'beast', name: 'Hoang Cổ Cốt Thú', realm: 13, stage: 2, board: 4, scale: 1.1 },
    pt_tram_thanh_pho: { npc: 'tram_thanh_pho', realm: 13, stage: 2, board: 4 },
    pt_cuu_u_vuong: { kind: 'demon', name: 'Cửu U Ma Ảnh Vương', realm: 14, stage: 3, board: 5 },
    pt_ghep_khoi: { kind: 'golem', name: 'Vạn Thể Ghép Khôi', realm: 20, stage: 2, board: 5, scale: 1.1 },
    pt_hoa_bat_ta_2: { npc: 'hoa_bat_ta', realm: 20, stage: 3, board: 5 },
    pt_thanh_anh: { kind: 'golem', name: 'Thái Cổ Thánh Ảnh', realm: 22, stage: 2, board: 5, scale: 1.15 },
    pt_vo_tuong_1: { npc: 'khuong_vo_tuong', realm: 26, stage: 2, board: 5, scale: 2, scriptedLoss: true },
    pt_vo_tuong: { npc: 'khuong_vo_tuong', realm: 29, stage: 2, board: 5, scale: 1.1 }
});

/* ---------- Cờ động theo thể chất, dùng trong sayIf / flagIntro / cmpIf ---------- */
function physArcTier() {
    if (typeof physiqueDef !== 'function' || typeof state === 'undefined' || !state?.physique) return 0;
    return physiqueDef().tier || 0;
}

function physArcFlag(name) {
    const tier = physArcTier(), hidden = !!state?.physique?.hidden;
    switch (name) {
        case 'phys:pham': return tier === 0 && !hidden;
        case 'phys:hidden': return tier === 0 && hidden;
        case 'phys:awake': return tier > 0;
        case 'phys:t1': return tier === 1;
        case 'phys:t2': return tier === 2;
        case 'phys:t3': return tier === 3;
        case 'phys:chaos': return tier === 4;
        default: return false;
    }
}

/* {the}: tên thể chất; {theRecog}: câu nhận ra thể chất (physiqueRecognizeLine) */
function physArcText(key) {
    if (typeof physiqueName !== 'function' || !state?.physique) return null;
    if (key === 'the') return physiqueName(undefined, false);
    if (key === 'theRecog') return (typeof physiqueRecognizeLine === 'function' && physiqueRecognizeLine(state.questDone?.length || 0)) || 'Thân thể ngươi... phàm thật. Phàm đến mức lạ.';
    return null;
}

/* ---------- Hậu quả: act trên nhịp (chạy khi nhịp xong) hoặc trên lựa chọn ---------- */
const PT_ACTS = {
    awaken() {
        if (state.physique?.hidden && typeof awakenPhysique === 'function') { awakenPhysique('story'); return; }
        if (physArcTier() === 0) log('🧬 Huyết mạch ngươi im lặng. Phàm thể, không có mảnh vỡ nào. Thiết Lão bảo đó chưa chắc đã là điều xấu.');
    },
    trial1() { physArcTrial(1); },
    trial2() { physArcTrial(2); },
    trial3() { physArcTrial(3); },
    chaos() {
        if (typeof grantChaosPhysique === 'function') grantChaosPhysique();
        if (typeof showToast === 'function') showToast('🧬 Hỗn Độn chi thể hoàn nguyên!', 'success');
    },
    release() {
        if (typeof gainCultivationHours === 'function') log(`✨ Vạn mảnh thể chất trở về chủ cũ. Tu vi +${formatNumber(gainCultivationHours(240))}`);
    }
};

/* Thắng trận thử thách của tuyến = vượt thử thách trưởng thành; Phàm thể nhận tu vi thay vào */
function physArcTrial(n) {
    const p = state.physique, tier = physArcTier();
    if (!p || tier === 0 || tier === 4) {
        if (typeof gainCultivationHours === 'function') log(`🧬 Thân phàm được rèn thêm một lớp. Tu vi +${formatNumber(gainCultivationHours(12 * n))}`);
        return;
    }
    if ((p.stage || 0) >= n || (p.trial || 0) >= n) return;
    p.trial = n;
    log(`🧬 Vượt thử thách trưởng thành! ${physiqueDef().name} đã có thể lên ${PHYSIQUE_STAGES[n]} (bảng nhân vật).`);
    if (typeof showToast === 'function') showToast(`🧬 Thể chất sẵn sàng lên ${PHYSIQUE_STAGES[n]}`, 'success');
}

function physArcRunAct(id) {
    const fn = id && PT_ACTS[id];
    if (!fn) return;
    try { fn(); } catch (err) { console.warn(err); }
}

(function physArcWrap() {
    const g = typeof window !== 'undefined' ? window : null;
    if (!g) return;
    const wrap = (name, make) => { if (typeof g[name] === 'function') g[name] = make(g[name]); };
    wrap('storyFlagSet', original => name => (typeof name === 'string' && name.startsWith('phys:') ? physArcFlag(name) : original(name)));
    wrap('storyText', original => text => original(String(text).replace(/\{(the|theRecog)\}/g, (tok, key) => physArcText(key) ?? tok)));
    wrap('completeStep', original => rt => {
        const q = QUEST_INDEX[rt?.id];
        const act = q?.physArc ? q.beats?.[rt.step]?.act : null;
        original(rt);
        physArcRunAct(act);
    });
    wrap('applyStoryChoice', original => (id, index) => {
        const q = QUEST_INDEX[id];
        const rt = (state.questActive || []).find(r => r.id === id);
        const act = q?.physArc && rt ? q.beats?.[rt.step]?.choice?.options?.[index]?.act : null;
        original(id, index);
        physArcRunAct(act);
    });
})();

if (typeof window !== 'undefined') Object.assign(window, { physArcFoe, physArcFlag, physArcTrial, PT_FOES });
