/* ===========================================================
   THÁP CẢNH GIỚI: càng cao càng hiếm.
   - Người không tên trong mỗi Giới rút cảnh giới theo tháp (CAP_THAP): đáy đông, mỗi bậc trên ít hẳn đi, có trần cứng.
     Tiên Giới dừng ở Kim Tiên. Tiên Đế chỉ có năm người: Hạo Thiên mạnh nhất nên trị cả Giới, dưới ngài là Tứ Phương Thiên Đế giữ bốn phương.
   - Người có tên đứng trên Kim Tiên là danh sách ngắn CAP_TEN, ai cũng có lý do trong truyện.
   - Lính Thiên Đình hay Âm Ty mạnh hơn Kim Tiên là nhờ quân trận: hiện Kim Tiên kèm bậc trận lực, sức đánh giữ nguyên.
=========================================================== */
const CAP_THAP = {
    tien: [[9, 0.4], [10, 0.28], [11, 0.18], [12, 0.1], [13, 0.04]],
    am: [[9, 0.44], [10, 0.28], [11, 0.17], [12, 0.08], [13, 0.03]],
    thanh: [[12, 0.46], [13, 0.36], [14, 0.18]],
    thien: [[23, 0.58], [24, 0.28], [25, 0.11], [26, 0.03]]
};
/* Bậc theo vai mà nhịp sống từng nơi đã đặt (lính, quan, tướng, trưởng lão) đưa về đúng tầm của Giới đó. Ở Tiên Giới chỉ tướng cầm quân (16) còn là Kim Tiên */
const CAP_VAI = {
    pham: r => Math.min(r, 7),
    tien: r => (r >= 17 ? 13 : r === 16 ? 14 : r === 15 ? 13 : r >= 13 ? 12 : r),
    am: r => (r >= 17 ? 13 : r === 16 ? 14 : r === 15 ? 13 : r >= 13 ? 12 : r),
    thanh: r => (r >= 22 ? 16 : r === 21 ? 14 : r === 20 ? 13 : r >= 17 ? 12 : Math.min(r, 13)),
    thien: r => (r >= 27 ? 26 : r >= 25 ? r - 1 : r)
};
const CAP_TEN = {
    /* Tiên Đế: Hạo Thiên đứng đầu (thật ra là Chuẩn Thánh Viên Mãn, rings.js), rồi tới Tứ Phương Thiên Đế */
    tien_de: [15, 3], thanh_de: [15, 2], viem_de: [15, 2], bach_de: [15, 2], hac_de: [15, 2],
    /* Chuẩn Thánh: những kẻ sống từ thời khai thiên, đứng chờ ngoài cửa Thánh */
    huyen_do: [18, 2], nhien_dang: [18, 3], tran_nguyen: [18, 3], minh_ha_to: [18, 3], con_bang: [18, 2], nhu_lai: [18, 3], ta_co_hong: [18, 3],
    /* Đại La: cả Tiên Giới đếm được trên đầu ngón tay */
    da_bao: [17, 3], quang_thanh: [17, 3], kim_linh: [17, 2], quan_am: [17, 3], dia_tang: [17, 3], di_lac: [17, 2], ngo_khong: [17, 3], dao_tri_mau: [17, 1], van_tieu: [17, 1],
    /* Lục Nguyên: chủ một cõi hoặc tàn ảnh của bậc từng cao hơn */
    yeu_hoang: [16, 3], diem_vuong: [16, 2], trieu_minh: [16, 3], hau_nghe: [16, 3], de_giang: [16, 3], de_tuan: [16, 3], thai_nhat: [16, 3],
    /* Kim Tiên: trọng thần, đại tướng, thân truyền */
    thai_bach: [14, 3], duong_tien: [14, 3], na_tra: [14, 2], ly_tinh: [14, 2], hoac_uy: [14, 1], manh_chieu: [14, 1], quynh_tieu: [14, 3], bich_tieu: [14, 2], kim_thien: [14, 3], manh_ba: [14, 3], bat_gioi: [14, 1], kim_si_cong: [14, 0], on_bich_y: [14, 0],
    khuong_tu_nha: [13, 3], phan_quan: [13, 3], sa_tang: [13, 3], than_cong_bao: [13, 3], dong_tu: [13, 0], tham_ngoc_hanh: [13, 2], co_linh_te: [13, 1], thu_linh_tri: [13, 0], thai_van: [12, 0]
};
const capHash = text => (hashText(`cap:${text}`) % 9973) / 9973;
/* Cảnh giới của một người không tên ở loc; seed giữ cho cùng một người luôn cùng một bậc */
function capDan(loc, seed, cap = 99) {
    const u = capHash(`${loc.id}|${seed}`), T = CAP_THAP[loc.world], low = loc.minR || 0;
    if (T) { let s = 0; for (const [r, w] of T) { s += w; if (u < s) return Math.min(r, cap); } return Math.min(T[T.length - 1][0], cap); }
    if (loc.world !== 'pham') return low;
    /* Phàm Giới: mỗi bậc trên chỉ còn ba phần mười, người cao nhất dừng ở Hợp Thể */
    const a = low >= 7 ? 3 : Math.min(low, 5), z = Math.min(loc.maxR ?? a, 6, cap); let r = a, v = u; while (r < z && v < 0.3) { r++; v /= 0.3; } return Math.max(0, Math.min(r, z));
}
function capVai(ring, world) { const f = CAP_VAI[world]; return ring == null || !f ? ring : f(ring); }

/* Lính người: trên Kim Tiên là sức của quân trận chứ không phải tu vi riêng. Tán Đồ chờ cửa Thánh thì đúng là Chuẩn Thánh, truyện có nói */
function capQuan(e, realm) {
    const kind = e?.kind || e?.ref?.kind, world = typeof currentLocation === 'function' && currentLocation()?.world;
    return kind === 'human' && ['tien', 'am', 'thanh'].includes(world) && !/Tán Đồ/.test(e.name || '') && realm > 14 && realm < 19 && !(e.bossId || e.ref?.bossId || e.isPvP || e.ref?.isPvP || e.duel);
}

/* Tiên Đế chỉ có Hạo Thiên và Tứ Phương Thiên Đế: trùm, yêu thú mạnh ngang bậc ấy vẫn chỉ là Kim Tiên có sức sánh Tiên Đế */
function capGiaDe(e, realm) { return realm === 15 && !(e.isPvP || e.ref?.isPvP || e.duel || e.isPlayer) && !/Hạo Thiên|(Thanh|Viêm|Bạch|Hắc) Đế/.test(e.name || ''); }

(() => {
    const cao = new Set(Object.keys(CAP_TEN)), dat = (key, realm, stage) => { const n = NPCS[key]; if (!n) return; n.daoRealm = realm; if (stage != null) n.daoStage = stage; if (n.look) { n.look.ringRealm = realm; if (stage != null) n.look.ringStage = stage; } };
    Object.entries(CAP_TEN).forEach(([key, [r, s]]) => { dat(key, r, s); if (HH_RANKS[key]) HH_RANKS[key] = [r, s]; });
    /* Dân, đệ tử trông sân, thợ, kẻ quen đường... trước đây lấy trần của nơi ở: giờ rút theo tháp */
    Object.values(LOCATIONS).forEach(loc => [residentKey(loc.id), ...(LOCATION_NPCS[loc.id] || [])].forEach(key => {
        const n = NPCS[key]; if (!n || cao.has(key) || n.storyNpc || NPC_NO_RING.includes(key) || NPC_REALM[key] != null || HH_RANKS[key] || !/^(dan|ren)_/.test(key)) return;
        const tho = /^ren_/.test(key), r = capDan(loc, key); dat(key, tho ? Math.max(r, { tien: 12, am: 12, thanh: 13, thien: 24 }[loc.world] ?? r) : r);
    }));
})();
/* Người của tuyến truyện đi nhiều Giới: vẫn theo danh sách trên */
function capTheo(key, realm) { return CAP_TEN[key] ? CAP_TEN[key][0] : Math.min(realm, { tien: 14, am: 14, thanh: 14 }[currentLocation().world] ?? realm); }
