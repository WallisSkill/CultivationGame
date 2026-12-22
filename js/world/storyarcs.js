/* ===========================================================
   TUYẾN TRUYỆN PHỤ ĐAN XEN
   Mỗi tuyến là một chuỗi nhiệm vụ phụ có nhân vật riêng, có bước lựa chọn (xem storychoices.js).
   Nhân vật, vật phẩm và hậu quả đi từ tuyến này sang tuyến khác qua cờ trong state.flags.
=========================================================== */
Object.assign(NPCS, {
    pho_mac_sau: { name: 'Phó Mặc Sầu', title: 'Ngỗ tác Cổ Lạc', look: NPC_LOOK('m', 0, '#8a8a8a', '#4a4a3f', { beard: true, eyes: '#3a2a1a' }) },
    ha_ly_truong: { name: 'Hà Lý Trưởng', title: 'Lý trưởng Cổ Lạc Trấn', look: NPC_LOOK('m', 4, '#2a2a2a', '#7a5a2a', { beard: true }) },
    tien_tam_tac: { name: 'Tiền Tam Tấc', title: 'Nhà cái Đại Hội Vân Long', look: NPC_LOOK('m', 6, '#3a2a1a', '#b5832e', { weapon: 'fan', weaponColor: '#ffd479' }) },
    doan_hong_y: { name: 'Đoạn Hồng Y', title: 'Kiếm khách áo đỏ', look: NPC_LOOK('m', 1, '#1b1b22', '#a8322a', { weapon: 'sword', weaponColor: '#ff9a8a' }) },
    lieu_tich_nhan: { name: 'Liễu Tịch Nhan', title: 'Đệ tử giữ ấn Thanh Vân', look: NPC_LOOK('f', 3, '#1b1b22', '#3f6f9e', { eyes: '#2a5fa8' }) },
    cung_truong_lao: { name: 'Cung Trưởng Lão', title: 'Trưởng lão trồng lan Thanh Vân', look: NPC_LOOK('m', 0, '#d9d4c5', '#3e5a52', { beard: true, weapon: 'staff', weaponColor: '#6a8a5a' }) },
    mo_dung_suong: { name: 'Mộ Dung Sương', title: 'Hồn trong gương đồng', look: NPC_LOOK('f', 1, '#e9eef7', '#dbe8f7', { skin: '#e6e6ee', eyes: '#5a5a7a', aura: '#9aa8c8' }) },
    tan_van_chieu: { name: 'Tần Vãn Chiếu', title: 'Người lo việc muối của Thanh Vân', look: NPC_LOOK('f', 2, '#1b1b22', '#3e7d8a', { weapon: 'sword', weaponColor: '#9fd3ff' }) },
    ngao_lan: { name: 'Ngao Lân', title: 'Giao long thứ chín của Long Cung', look: NPC_LOOK('m', 1, '#2a6f8f', '#1b4f6e', { eyes: '#3ad0c0', aura: '#5fe6e6', weapon: 'spear', weaponColor: '#9fe6ff' }) },
    on_luc_y: { name: 'Ôn Lục Y', title: 'Đại phu doanh trại', look: NPC_LOOK('f', 1, '#1b1b22', '#4a7a4a', { eyes: '#a8342a', weapon: 'orb', weaponColor: '#7be4a3' }) },
    on_bich_y: { name: 'Ôn Bích Y', title: 'Người trong Hồng Liên Hội', look: NPC_LOOK('f', 4, '#1b1b22', '#2a4a2a', { eyes: '#a8342a', weapon: 'sword', weaponColor: '#a8342a' }) },
    ninh_khuyet: { name: 'Ninh Khuyết', title: 'Tiên nô đếm ngày', look: NPC_LOOK('m', 4, '#2a2a2a', '#55524a', { skin: '#c9a27a', weapon: 'staff', weaponColor: '#6a5a4a' }) },
    tao_vo_uu: { name: 'Tào Vô Ưu', title: 'Giám binh Phi Thăng Trì', look: NPC_LOOK('m', 0, '#1b1b22', '#dbe8f7', { crown: 'guan', beard: true }) },
    tieu_quy_that: { name: 'Tiểu Quỷ Thất', title: 'Thợ mở khóa Hắc Thị', look: NPC_LOOK('f', 2, '#7a1f2b', '#2b2b35', { eyes: '#ffd479' }) },
    manh_chieu: { name: 'Mạnh Chiêu', title: 'Tư Lục Tinh Quân', look: NPC_LOOK('m', 0, '#1b1b22', '#5a3a9e', { crown: 'guan', weapon: 'fan', weaponColor: '#d9d4c5' }) },
    hoac_uy: { name: 'Hoắc Uy', title: 'Kim Giáp Thống Lĩnh Nam Thiên Môn', look: NPC_LOOK('m', 4, '#1b1b22', '#b5832e', { weapon: 'spear', weaponColor: '#ffd479', beard: true }) },
    lam_to_to: { name: 'Lâm Tố Tố', title: 'Hồn không uống canh', look: NPC_LOOK('f', 1, '#c9c9d6', '#dbe8f7', { skin: '#e9e2f0', aura: '#c08ae0' }) },
    thu_linh_tri: { name: 'Thư Linh Trĩ', title: 'Linh của một cuốn sách', look: NPC_LOOK('m', 4, '#8b5a2b', '#e8dcc4', { eyes: '#2b1b12' }) },
    ta_co_hong: { name: 'Tạ Cô Hồng', title: 'Kiếm tiên trên Bất Hoại Phong', look: NPC_LOOK('m', 1, '#c9c9d6', '#2b2b35', { weapon: 'sword', weaponColor: '#8a8a8a', aura: '#a8342a' }) },
    a_phuc: { name: 'A Phúc', title: 'Tiểu nhị câm Vô Cương', look: NPC_LOOK('m', 4, '#1b1b22', '#55524a') },
    khach_ao_xam: { name: 'Khách Áo Xám', title: 'Khách phòng số chín', look: NPC_LOOK('m', 0, '#8a8a8a', '#6a6a6a', { skin: '#d0d0d0', eyes: '#1b1b22' }) },
    hac_nhi: { name: 'Hắc Nhĩ', title: 'Thủ lĩnh đoàn tị nạn Yêu tộc', look: NPC_LOOK('f', 2, '#1b1b22', '#3a3a3a', { eyes: '#ffd479', weapon: 'spear', weaponColor: '#8a7a55' }) },
    bach_tam_vi: { name: 'Bạch Tam Vĩ', title: 'Thầy cãi Thanh Khâu', look: NPC_LOOK('m', 1, '#f0f0f0', '#e8e4d8', { eyes: '#d59bff', weapon: 'fan', weaponColor: '#fff3c4' }) },
    hoang_dai_nuong: { name: 'Hoàng Đại Nương', title: 'Gà tinh mất trứng', look: NPC_LOOK('f', 3, '#b5832e', '#c9a35a') },
    lao_buu: { name: 'Lão Bưu', title: 'Người đưa thư hạ giới', look: NPC_LOOK('m', 0, '#c9c9d6', '#8c6a3a', { beard: true, weapon: 'staff', weaponColor: '#8a7a55' }) },
    tham_ngoc_hanh: { name: 'Thẩm Ngọc Hành', title: 'Môn hạ Xiển Giáo', look: NPC_LOOK('m', 0, '#1b1b22', '#d9d4c5', { crown: 'guan', weapon: 'sword', weaponColor: '#e8e4d8' }) },
    co_linh_te: { name: 'Cơ Linh Tê', title: 'Ngoại môn Tiệt Giáo', look: NPC_LOOK('f', 2, '#1b1b22', '#2b2b35', { weapon: 'sword', weaponColor: '#ff6b6b', eyes: '#a8342a' }) }
});

/* Nhà của nhân vật tuyến truyện; nơi khác chỉ hiện khi có việc. goneFlag: chết hay bỏ đi. follows: cảnh giới theo nơi gặp */
const ARC_NPCS = {
    pho_mac_sau: { home: 'co_lac', realm: 3, goneFlag: 'done:ar_ck_4', follows: true },
    ha_ly_truong: { home: 'co_lac', realm: 1, goneFlag: 'ar_ck_public' },
    tien_tam_tac: { home: 'van_long', realm: 2, goneFlag: 'ar_dh_warned' },
    doan_hong_y: { home: 'van_long', realm: 2, follows: true },
    lieu_tich_nhan: { home: 'thanh_van', realm: 4 },
    cung_truong_lao: { home: 'thanh_van', realm: 6, goneFlag: ['ar_an_exposed', 'ar_an_atone'] },
    mo_dung_suong: { home: 'tu_vong_coc', realm: 3, goneFlag: 'done:ar_kinh_3' },
    tan_van_chieu: { home: 'long_cung', realm: 6, goneFlag: ['ar_ly_elope', 'ar_ly_told', 'ar_ly_part'] },
    ngao_lan: { home: 'long_cung', realm: 7, goneFlag: ['ar_ly_elope', 'ar_ly_told'], follows: true },
    on_luc_y: { home: 'ma_uyen', realm: 7, goneFlag: ['ar_tt_killed', 'ar_tt_spared', 'ar_tt_turned'], follows: true },
    on_bich_y: { home: 'huyet_hai', realm: 16 },
    ninh_khuyet: { home: 'tien_khoang', realm: 10, goneFlag: 'done:ar_nk_4c' },
    tao_vo_uu: { home: 'phi_thang_tri', realm: 10, goneFlag: 'ar_nk_killed' },
    tieu_quy_that: { home: 'hac_thi', realm: 11 },
    manh_chieu: { home: 'lang_tieu', realm: 15, goneFlag: 'ar_cg_exposed' },
    hoac_uy: { home: 'nam_thien_mon', realm: 16, goneFlag: 'done:ar_cg_4a' },
    lam_to_to: { home: 'nai_ha', realm: 12, goneFlag: ['ar_bk_together', 'ar_bk_remember'] },
    thu_linh_tri: { home: 'thai_ho', realm: 16, goneFlag: 'ar_vl_burn' },
    ta_co_hong: { home: 'thanh_the', realm: 21, goneFlag: ['ar_sp_killed', 'ar_sp_sealed'] },
    a_phuc: { home: 'vo_cuong', realm: 24 },
    khach_ao_xam: { home: 'vo_cuong', realm: 25, goneFlag: ['ar_p9_burn', 'ar_p9_feed'] },
    hac_nhi: { home: 'yeu_tinh', realm: 24 },
    bach_tam_vi: { home: 'thanh_khau', realm: 13 },
    hoang_dai_nuong: { home: 'thanh_khau', realm: 12 },
    lao_buu: { home: 'phi_thang_tri', realm: 9 },
    tham_ngoc_hanh: { home: 'xien_giao', realm: 15 },
    co_linh_te: { home: 'tiet_giao', realm: 15 }
};
Object.entries(ARC_NPCS).forEach(([key, meta]) => {
    NPCS[key].daoRealm = meta.realm;
    NPCS[key].look.ringRealm = meta.realm;
});

const ARC_VOICES = {
    pho_mac_sau: {
        up: ['Thứ nhất, ngươi còn non. Thứ hai, non thì sống lâu. Thứ ba, đừng chết trước ta, ta ghét khám người quen.'],
        even: ['Ngang nhau. Ta ghi vào sổ: "{me}, chưa có vết thương nào đáng kể."'],
        down: ['Ngươi lên {me} rồi. Ta già, chỉ còn mũi là tốt. Mũi ta bảo người ngươi có mùi sấm.'],
        area: 'Chỗ này à? Ba mươi năm, bốn trăm cái xác, mùi nào cũng có. Nơi nào cũng là nơi có người chết, chỉ khác là có ai ghi lại không.'
    },
    ha_ly_truong: {
        up: ['Bẩm tiên sư nhỏ tuổi, Cổ Lạc yên bình lắm ạ, tiên sư đừng đi lung tung kẻo lạc.'],
        even: ['Bẩm tiên sư, ngài với lão cũng một cảnh giới ạ? Ôi chao, thế thì lão phải mời ngài chén rượu.'],
        down: ['Bẩm... bẩm tiên sư {me}! Lão có mắt không tròng, lão xin cúi đầu ba lần, bốn lần cũng được ạ.'],
        area: 'Bẩm, Cổ Lạc có cái trống đình cổ nhất vùng, có lý trưởng tận tụy nhất vùng. Lão nói về lý trưởng là nói về lão ạ.'
    },
    tien_tam_tac: {
        up: ['{me}? Một ăn bảy, chưa ai dám đặt ngươi. Ta đặt một xu, cho vui.'],
        even: ['Ngang tay nhau thì cược hòa. Nhà cái ghét nhất là hòa, không ai thua mà cũng chẳng ai thắng.'],
        down: ['Ngươi {me}, ta vẫn như cũ. Tỷ lệ của ngươi xuống còn một ăn một, chán ngắt, ai mà đặt.'],
        area: 'Nơi nào có hai người là có một ván cược. Nơi này đông người, nên ta còn sống.'
    },
    doan_hong_y: {
        up: ['Ngươi mới {me}. Ta có một câu: "Kiếm non không sợ gãy, chỉ sợ không ra khỏi vỏ." Ta tặng ngươi.'],
        even: ['Ngang tài. Ta sẽ viết một câu thơ về trận đấu sắp tới của chúng ta, nhưng phải đợi biết ai thắng đã.'],
        down: ['Ngươi đi trước ta. Không sao. Áo đỏ đi sau thì người ta vẫn nhìn thấy.'],
        area: 'Chỗ này thiếu một câu thơ. Ta đang nghĩ. Đừng làm ồn.'
    },
    lieu_tich_nhan: {
        up: ['Môn quy điều ba: đệ tử mới không được chạy trong sân. Ngươi... ừm, ngươi đang chạy.'],
        even: ['Cùng {me} à? Môn quy không quy định gì về việc ngang hàng. Ta sẽ ghi thêm.'],
        down: ['Ngươi tới {me} rồi! Môn quy điều một trăm lẻ hai, do ta thêm: người đi xa phải về kể chuyện.'],
        area: 'Thanh Vân có ba ngàn hai trăm điều môn quy, ta thuộc hết. Nhưng không điều nào dạy làm sao để không sợ.'
    },
    cung_truong_lao: {
        up: ['Ngồi xuống, nhìn lan đi. {me} là tuổi của nụ chưa nở, đừng vội.'],
        even: ['Ngang lão rồi. Lan trong vườn cũng có cây cao bằng cây, nhưng mỗi cây một mùa.'],
        down: ['Ngươi cao hơn lão. Lan không cần ai cao, chỉ cần người nhớ tưới.'],
        area: 'Đất trên núi này nghèo. Ta trồng lan để nhắc mình rằng thứ đẹp cũng mọc được ở chỗ nghèo, nếu có người chịu bán bớt cái gì đó.'
    },
    mo_dung_suong: {
        up: ['...còn sống... còn ấm... đứng xa ta ra...'],
        even: ['...cùng một cảnh... cùng một ngày chết... ai biết được...'],
        down: ['...ngươi sáng quá... ta không nhìn được mặt ngươi... tốt... đừng để gương nhìn được...'],
        area: '...bùn... xương... ba trăm năm... nơi này không có gì cả... ngoài ta...'
    },
    tan_van_chieu: {
        up: ['Mới {me} mà đòi đi ngoài bãi? Sóng tính tiền theo cân, ngươi nhẹ quá, nó lấy cả người.'],
        even: ['Ngang nhau thì chia đôi. Muối hay việc cũng vậy.'],
        down: ['Ngươi {me} rồi? Vậy ta khỏi mặc cả với ngươi. Ta thua sẵn.'],
        area: 'Chỗ này cái gì cũng có giá. Ta biết hết giá, chỉ không biết giá của một chuyện không nên có.'
    },
    ngao_lan: {
        up: ['Người trên bờ {me}. Ở biển, cá con cũng biết bơi giỏi hơn ngươi.'],
        even: ['Ngang nhau. Nước mặn gặp nước ngọt ở cửa sông, cũng là ngang nhau.'],
        down: ['Ngươi lên {me} rồi. Thủy triều vẫn lên xuống như cũ, chỉ có người là đi xa.'],
        area: 'Ở đây nước không có vị. Ta nhớ vị muối, rồi lại nhớ người bán muối.'
    },
    on_luc_y: {
        up: ['Uống trà đi, {me} thì đang tuổi cần ấm bụng.'],
        even: ['Ngang nhau thì ta rót cho ngươi trước. Người rót sau là người nhìn được tay người kia.'],
        down: ['Ngươi {me} rồi à. Chén trà của ta không đổi vị đâu, đừng mong.'],
        area: 'Chỗ nào có người bị thương thì có người pha trà. Ta không chọn được chỗ, chỉ chọn được ấm.'
    },
    on_bich_y: {
        up: ['{me}? Về nhà đi. Đây không phải chỗ cho người còn tin vào điều gì đó.'],
        even: ['Ngang ta. Vậy đừng mong ta nhường.'],
        down: ['Ngươi mạnh hơn ta. Thì sao? Mạnh hơn không làm ngươi đúng hơn.'],
        area: 'Máu ở đây không bao giờ đông. Người ở đây cũng vậy, không bao giờ nguội được.'
    },
    ninh_khuyet: {
        up: ['{me}. Bốn ngàn ngày nữa ngươi mới bằng ta. Ta đếm rồi.'],
        even: ['Ngang. Ta không giỏi nói. Ta giỏi đếm.'],
        down: ['Ngươi {me}. Ta vẫn đếm. Có những thứ không lên cảnh giới được.'],
        area: 'Mỏ này có chín trăm bậc. Bậc ba trăm mười hai lở năm ngoái. Ta biết vì ta đếm.'
    },
    tao_vo_uu: {
        up: ['Ngươi {me}? Đứng vào hàng. Quy trình là quy trình.'],
        even: ['Ồ, đồng cảnh giới. Ta có mẫu đơn dành riêng cho đồng cảnh giới, điền ba bản.'],
        down: ['Bẩm... bẩm đại nhân {me}! Hạ quan chỉ làm theo quy trình, quy trình không phải của hạ quan.'],
        area: 'Chỗ này có sổ, có roi, có quy trình. Thiếu một trong ba là loạn.'
    },
    tieu_quy_that: {
        up: ['Này người nhỏ, {me} thì đứng xa ổ khóa ra, ổ khóa thấy người yếu là cắn đó.'],
        even: ['Ngang ta à? Vậy chia đều. Ta lấy sáu, ngươi lấy năm, phần dư là tiền khóa.'],
        down: ['Ối, {me}! Đại ca, đại tỷ, đại gì cũng được, phi vụ sau cho ta theo nhé!'],
        area: 'Hắc Thị có ba mươi bảy lối ra, ba mươi sáu cái ta biết. Cái thứ ba mươi bảy là của Tam Nương, ai biết thì không ra được.'
    },
    manh_chieu: {
        up: ['A, vị đạo hữu {me}. Nét mực còn nhạt, nhưng giấy thì rất trắng, nhiều chỗ để viết.'],
        even: ['Cùng cảnh giới với kẻ hèn. Ở Lăng Tiêu, ngang nhau là lúc nguy hiểm nhất.'],
        down: ['Ngài đã lên {me}. Kẻ hèn xin được chép tên ngài bằng loại mực không phai.'],
        area: 'Lăng Tiêu không có tường, chỉ có chỗ ngồi. Ai biết mình ngồi đâu thì sống lâu.'
    },
    hoac_uy: {
        up: ['{me}. Đứng thẳng. Lính yếu thì đứng sau, không có gì xấu hổ.'],
        even: ['Ngang ta. Tốt. Ra trận thì ngươi giữ bên trái.'],
        down: ['Ngươi mạnh hơn. Ta vẫn đứng ở cửa này. Cửa không cần người mạnh nhất, cần người không bỏ đi.'],
        area: 'Cửa này ba ngàn năm chưa mở theo chiếu giả. Năm nay thì có. Ta nhớ.'
    },
    lam_to_to: {
        up: ['{me}... trẻ thật. Ta nhớ kiếp thứ ba của ta cũng trẻ như ngươi, và cũng hay chạy.'],
        even: ['Ngang nhau à. Ở bên cầu này, ai cũng ngang nhau, chỉ khác là có uống canh hay không.'],
        down: ['Ngươi đã lên {me}. Bảy kiếp ta chưa từng tu tới đâu. Ta chỉ giỏi đợi.'],
        area: 'Sen bên Vong Xuyên nở theo mùa của dương gian. Ta đếm mùa bằng sen.'
    },
    thu_linh_tri: {
        up: ['(Chú thích: người này {me}, còn mỏng như tờ giấy pơ-luya.)'],
        even: ['(Chú thích: người này ngang ta. Trang của hai ta dày bằng nhau.)'],
        down: ['(Chú thích: người này đã {me}. Ta cần thêm phụ lục.)'],
        area: '(Chú thích về nơi này: mười vạn cuốn sách, chín vạn chín ngàn cuốn chưa ai đọc hết. Một cuốn bị đọc quá nhiều lần, là ta.)'
    },
    ta_co_hong: {
        up: ['Xương non... không, không ăn được. {me} còn mềm quá.'],
        even: ['Ngang... ngang ta... ta từng ngang ai đó... trên một hàng kiếm...'],
        down: ['Ngươi {me}. Kiếm ý ngươi không mục. Giữ nó đừng cho đói.'],
        area: 'Núi này không hỏng. Ta lên để học không hỏng. Núi không dạy, núi chỉ đứng đó.'
    },
    a_phuc: {
        up: ['(Viết lên bảng) {me}. Ăn nhiều vào. Ngoại Vực lạnh.'],
        even: ['(Viết lên bảng) Ngang nhau. Ngồi bàn bên cửa sổ, ta để dành.'],
        down: ['(Viết lên bảng) {me}! (Vẽ một cái mặt cười, rồi xóa đi, rồi vẽ lại.)'],
        area: '(Viết lên bảng) Quán có mười phòng. Chín phòng có khách. Một phòng có thứ khác.'
    },
    khach_ao_xam: {
        up: ['Chúng ta thấy khách {me}. Gương mặt khách còn mới, chưa ai mượn.'],
        even: ['Ngang nhau. Chúng ta thích người ngang nhau, gương mặt vừa vặn.'],
        down: ['Khách {me}. Gương mặt khách quá sáng, chúng ta không đeo được.'],
        area: 'Nơi này có nhiều phòng. Chúng ta chỉ cần một. Phòng chín. Số đẹp.'
    },
    hac_nhi: {
        up: ['{me}. Đi giữa đoàn. Kẻ yếu đi giữa, kẻ mạnh đi hai đầu.'],
        even: ['Ngang ta. Đêm nay ngươi canh nửa sau.'],
        down: ['Ngươi {me}. Đi đầu đoàn. Gió mang mùi ngươi đi trước, thú sẽ né.'],
        area: 'Gió ở đây không có mùi đất. Chỉ có mùi sao cháy. Lũ trẻ nhớ mùi cỏ.'
    },
    bach_tam_vi: {
        up: ['Thưa tòa, bị cáo {me} còn non, xin tòa giảm nhẹ.'],
        even: ['Ngang cảnh giới, theo điều mười hai luật Thanh Khâu, hai bên phải mời nhau một chén trước khi cãi.'],
        down: ['Thưa tòa, nhân chứng {me} mạnh tới mức tòa nên tin lời nhân chứng, vì tòa không có lựa chọn khác.'],
        area: 'Thanh Khâu có hai luật: luật thành văn và luật ai nói hay hơn. Ta giỏi luật thứ hai.'
    },
    hoang_dai_nuong: {
        up: ['Trời đất ơi, {me} mà cũng đi một mình! Mẹ ngươi đâu? Ăn hạt thóc này đi.'],
        even: ['Ngang ta à? Thế thì ngươi đi tìm trứng giúp ta, ngang nhau thì phải giúp nhau!'],
        down: ['Ôi trời, {me}! Ngươi mạnh thế mà không tìm thấy mười hai quả trứng à?'],
        area: 'Thanh Khâu này toàn hồ ly, gà như ta sống ở đây là liều lắm đấy, ngươi biết không!'
    },
    lao_buu: {
        up: ['{me} à? Có thư nhà không? Chưa có cũng không sao, thư nào cũng có lúc tới.'],
        even: ['Ngang lão rồi. Lão đưa thư ba trăm năm, cảnh giới đi theo chân thôi.'],
        down: ['Ngươi {me}! Lão sẽ ghi địa chỉ mới cho ngươi. Người lên cao thì thư hay lạc lắm.'],
        area: 'Từ chỗ này xuống hạ giới mất chín ngày đường thư. Ba trăm năm qua chưa lá nào đi hết chín ngày.'
    },
    tham_ngoc_hanh: {
        up: ['Theo lễ, tại hạ phải chào người {me} trước. Xin chào.'],
        even: ['Ngang hàng. Theo lễ, chúng ta cúi chào cùng lúc. Một, hai...'],
        down: ['Người đã {me}. Theo lễ, tại hạ phải cúi sâu hơn. Tại hạ cúi rồi đấy.'],
        area: 'Côn Luân là nơi của lễ. Mỗi bậc đá có một lễ riêng. Tại hạ thuộc hết, nhưng chưa bậc nào dạy tại hạ cách cười.'
    },
    co_linh_te: {
        up: ['{me}! Rút kiếm đi, đánh với ta một chiêu, thua cũng được.'],
        even: ['Ngang ta? Hay quá, đánh không phải nhường!'],
        down: ['Ngươi {me} rồi à. Thế ta đánh, ngươi nhường, ta vẫn vui.'],
        area: 'Kim Ngao Đảo gió to, cột cổng hay đứng sai chỗ. Ta đã chém một cái. Không ai trách, cột mới đứng đúng hơn.'
    }
};
Object.assign(NPC_VOICES, ARC_VOICES);

Object.assign(BOSSES, {
    ar_dh_ma_luc: { npc: { name: 'Thiết Quyền Mã Lục', look: NPC_LOOK('m', 5, '#1b1b22', '#8c3a3a', { beard: true }) }, realm: 2, stage: 0 },
    ar_dh_doan: { npc: 'doan_hong_y', realm: 2, stage: 1 },
    ar_ck_khach: { npc: { name: 'Thực Khí Khách', look: NPC_LOOK('m', 1, '#2b2b35', '#7a1f2b', { eyes: '#a8342a', aura: '#a8342a', weapon: 'orb', weaponColor: '#a8342a' }) }, realm: 3, stage: 2 },
    ar_kinh_bong: { kind: 'spirit', name: 'Bóng Trong Gương', realm: 3, stage: 2 },
    ar_an_cung: { npc: 'cung_truong_lao', realm: 5, stage: 2 },
    ar_ly_thong_linh: { npc: { name: 'Dạ Xoa Thống Lĩnh', look: NPC_LOOK('m', 4, '#2a6f8f', '#1b4f6e', { eyes: '#3ad0c0', weapon: 'spear', weaponColor: '#9fe6ff' }) }, realm: 7, stage: 0 },
    ar_ly_ngao_lan: { npc: 'ngao_lan', realm: 12, stage: 1, scale: 1.1 },
    ar_tt_luc_y: { npc: 'on_luc_y', realm: 7, stage: 2 },
    ar_nk_ve: { npc: { name: 'Thiết Diện Hộ Vệ', look: NPC_LOOK('m', 4, '#1b1b22', '#55524a', { weapon: 'spear', weaponColor: '#8a8a8a' }) }, realm: 10, stage: 1 },
    ar_kk_thu_linh: { kind: 'golem', name: 'Cống Khố Thủ Linh', realm: 11, stage: 2 },
    ar_cg_kim_giap: { npc: { name: 'Kim Giáp Vệ Mạnh Phủ', look: NPC_LOOK('m', 0, '#1b1b22', '#b5832e', { crown: 'guan', weapon: 'sword', weaponColor: '#ffd479' }) }, realm: 15, stage: 2 },
    ar_cg_hoac: { npc: 'hoac_uy', realm: 16, stage: 0, board: 4 },
    ar_sh_pho_tuong: { npc: { name: 'Quỷ Môn Phó Tướng', look: NPC_LOOK('m', 4, '#1b1b22', '#2c1a33', { eyes: '#c08ae0', weapon: 'spear', weaponColor: '#c08ae0' }) }, realm: 14, stage: 2 },
    ar_hl_thanh_nu: { npc: { name: 'Hồng Liên Thánh Nữ', look: NPC_LOOK('f', 1, '#7a1f2b', '#a8322a', { crown: 'halo', crownColor: '#ff6b6b', aura: '#ff6b6b', weapon: 'orb', weaponColor: '#ff6b6b' }) }, realm: 17, stage: 0, board: 4 },
    ar_vl_tac_gia: { npc: { name: 'Bóng Người Viết Sách', look: NPC_LOOK('m', 0, '#2b2b35', '#e8dcc4', { aura: '#c9a35a', weapon: 'staff', weaponColor: '#1a1714' }) }, realm: 16, stage: 2 },
    ar_sp_ta: { npc: 'ta_co_hong', realm: 20, stage: 2, board: 5 },
    ar_p9_khach: { npc: 'khach_ao_xam', realm: 24, stage: 1, board: 5 },
    ar_dn_thu_vuong: { kind: 'beast', name: 'Thôn Tinh Thú Vương', realm: 24, stage: 2, board: 5 }
});

/* ----- Phàm Giới ----- */
const ARC_QUESTS_PHAM = [
    /* Đại Hội Vân Long: hài, thi đấu */
    {
        id: 'ar_dh_1', loc: 'van_long', npc: 'tien_tam_tac', title: 'Sổ Cược Của Tiền Tam Tấc', needs: [1, 2], reward: { hours: 4, goldRefs: 8 }, rep: { tan_tu: 3 },
        intro: [['tien_tam_tac', 'Khoan, khoan! Tay áo ngươi có vết kiếm, mắt ngươi chưa có vết thua. Loại người đó ta ghi tỷ lệ một ăn năm.'], ['me', 'Ghi gì cơ?'], ['tien_tam_tac', 'Đại Hội Vân Long ba năm một lần, ai đứng cuối cùng trên đài thì được khắc tên lên cột đá chợ. Ta lo phần cược, ngươi lo phần đứng. Phí ghi danh ta ứng trước.']],
        steps: [
            { hunt: { loc: 'van_long', name: 'Tán Tu Lang Thang', n: 4 }, say: [['tien_tam_tac', 'Qua vòng loại! Mười hai người ghi danh, chín người khóc. Tỷ lệ của ngươi tụt còn một ăn ba, ta lỗ to rồi đấy.']] },
            { talk: 'doan_hong_y', loc: 'van_long', say: [['doan_hong_y', 'Ngươi là kẻ đánh vòng loại như quét sân? Nghe đây: "Áo đỏ qua cầu, cầu không dám gãy." Câu đó ta tự viết, về chính ta.'], ['me', 'Nghe như câu rao bán vải.'], ['doan_hong_y', 'Kẻ phàm tục nghe thơ đều thấy giống rao vải. Sư phụ ta nói vậy, trước hôm người bay lên trời và không về nữa. Hẹn ngươi ở chung kết.']] }
        ]
    },
    {
        id: 'ar_dh_2', loc: 'van_long', npc: 'tien_tam_tac', title: 'Gói Bột Trong Tay Áo', needs: [2, 0], after: 'ar_dh_1', reward: { hours: 4, goldRefs: 8 },
        intro: [['tien_tam_tac', 'Bán kết ngươi gặp Thiết Quyền Mã Lục, dễ thôi. Chung kết mới khó: cả chợ đặt Đoạn Hồng Y, hắn mà thắng thì ta phải bán cả nhà lẫn vợ.'], ['me', 'Ngươi có vợ?'], ['tien_tam_tac', 'Chưa. Nên càng không muốn bán thứ chưa có.']],
        steps: [
            { boss: 'ar_dh_ma_luc', say: [['narr', 'Thiết Quyền Mã Lục ngã khỏi đài, vẫn kịp giơ ngón cái về phía ngươi. Dân chợ ném hạt dưa lên đài thay cho hoa.']] },
            {
                talk: 'tien_tam_tac', loc: 'van_long', choice: {
                    prompt: 'Tiền Tam Tấc dúi vào tay ngươi một gói bột trắng: "Bột ngủ say. Pha vào trà của Đoạn Hồng Y trước trận chung kết. Ngươi thắng, ta thắng, cả chợ thua. Hai bên có lợi, thế là công bằng."',
                    options: [
                        { text: 'Nhận gói bột, chia lời', flag: 'ar_dh_drug', rep: { tan_tu: 5, thanh_van: -5 }, reward: { goldRefs: 12 }, say: [['tien_tam_tac', 'Người biết tính toán! Ngươi mà sinh ra ở chợ thì giờ đã có ba cửa hàng.']] },
                        { text: 'Từ chối, đánh cho sạch', flag: 'ar_dh_honest', rep: { thanh_van: 4 }, say: [['tien_tam_tac', 'Thôi được, thôi được. Thiên hạ toàn người tử tế thì nhà cái ăn bằng gì? Ta đặt cửa hòa vậy.']] },
                        { text: 'Mang gói bột đi báo cho Đoạn Hồng Y', flag: 'ar_dh_warned', rep: { tan_tu: -6, thanh_van: 3 }, say: [['narr', 'Ngươi chưa đi được ba bước, Tiền Tam Tấc đã vác bàn tính chạy khỏi Vân Long, sổ cược kẹp nách, dép rơi một chiếc.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_dh_3', loc: 'van_long', npc: 'doan_hong_y', title: 'Chung Kết Dưới Mưa', needs: [2, 1], after: 'ar_dh_2', reward: { hours: 6, goldRefs: 10, gear: ['weapon', 1] },
        intro: [['narr', 'Mưa phùn phủ kín đài đá Vân Long. Dưới đài không ai về, ô giấy che kín như một ruộng nấm.']],
        flagIntro: [{ flag: 'ar_dh_warned', intro: [['doan_hong_y', 'Gói bột ấy... ngươi có thể im lặng mà thắng. Ngươi không im. Hôm nay ta đánh hết sức để trả ơn, đừng giận.']] }],
        steps: [
            { talk: 'doan_hong_y', loc: 'van_long', say: [['doan_hong_y', 'Mưa làm kiếm nặng hơn. Tốt. Thứ gì nặng thì mới đáng để vung.']], sayIf: [{ flag: 'ar_dh_drug', say: [['doan_hong_y', 'Lạ thật... chén trà sáng nay làm mí mắt ta nặng như đá. Không sao, nửa phần sức của ta vẫn đủ làm thơ.']] }] },
            { boss: 'ar_dh_doan', say: [['doan_hong_y', 'Ta thua. Câu thơ hôm nay sẽ là "Áo đỏ qua cầu, gặp người không nhường". Kém hay, nhưng thật.'], ['narr', 'Tên ngươi được khắc lên cột đá chợ, ngay dưới một cái tên đã mờ: Tạ Cô Hồng.']], sayIf: [{ flag: 'ar_dh_drug', say: [['narr', 'Đoạn Hồng Y khuỵu xuống trước khi kiếm ngươi chạm tới. Dưới đài có tiếng xì xào. Hắn ngẩng lên nhìn ngươi rất lâu, rồi nhìn chén trà vỡ dưới chân.'], ['doan_hong_y', 'Ta nhớ mặt ngươi rồi.']] }] }
        ]
    },
    {
        id: 'ar_dh_4', loc: 'van_long', npc: 'tien_tam_tac', title: 'Hũ Bạc Biết Chạy', needs: [2, 2], after: 'ar_dh_3', blockFlag: 'ar_dh_warned', reward: { hours: 4, goldRefs: 10 },
        intro: [['tien_tam_tac', 'Thảm rồi! Cả hũ tiền cược bị thổ phỉ Hắc Phong khiêng đi lúc ta đang đếm. Ta đếm tới chín trăm chín mươi chín thì cái hũ biết chạy.']],
        steps: [
            { evil: { loc: 'hac_phong', bands: 1, label: 'Truy bọn thổ phỉ khiêng hũ bạc', foes: [{ name: 'Thổ Phỉ', kind: 'human' }, { name: 'Hắc Lang', kind: 'beast' }] }, say: [['narr', 'Hũ bạc nằm trong hang thổ phỉ, nắp còn nguyên dấu tay Tiền Tam Tấc. Bên trong lẫn một tờ giấy nợ ghi tên chính lão.']] },
            { talk: 'tien_tam_tac', loc: 'van_long', say: [['tien_tam_tac', 'Tờ nợ đó... ừm, của một người trùng tên. Thiên hạ nhiều người tên Tiền lắm. Phần của ngươi đây, đếm đi, ta không nhìn.']] }
        ]
    },
    {
        id: 'ar_dh_4b', loc: 'van_long', npc: 'doan_hong_y', title: 'Chén Rượu Sau Trận', needs: [2, 2], after: 'ar_dh_3', needsFlag: 'ar_dh_warned', reward: { hours: 4, goldRefs: 6, gear: ['amulet', 1] }, rep: { thanh_van: 2 },
        intro: [['doan_hong_y', 'Nhà cái chạy rồi, tiền thưởng cũng chạy theo. Còn lại một vò rượu và hai kẻ ướt mưa. Uống không?']],
        steps: [
            { gather: { loc: 'van_long', hours: 1, label: 'Uống rượu với Đoạn Hồng Y' }, say: [['doan_hong_y', 'Sư phụ ta tên Tạ Cô Hồng. Người dạy ta mỗi đường kiếm phải có một câu thơ đi kèm, kẻo kiếm thành dao mổ heo.'], ['doan_hong_y', 'Rồi một ngày người bảo nghe thấy tiếng gọi trên trời, khoác áo đi. Ta đợi ở chợ này mười năm. Có lẽ đợi thêm mười năm nữa.']] },
            { talk: 'doan_hong_y', loc: 'van_long', say: [['doan_hong_y', 'Ngọc bội này của sư phụ. Ta giữ thì chỉ để nhớ, ngươi giữ thì nó còn được đi xa. Đi xa hộ ta.']] }
        ]
    },

    /* Án Khí Cạn Cổ Lạc: trinh thám */
    {
        id: 'ar_ck_1', loc: 'co_lac', npc: 'pho_mac_sau', title: 'Ba Cái Xác Không Còn Hơi', needs: [3, 0], reward: { hours: 6, goldRefs: 12 },
        intro: [['pho_mac_sau', 'Ngươi là người tu? Tốt. Ta là ngỗ tác, việc của ta là nghe người chết nói. Ba người chết tuần này, cả ba đều câm.'], ['me', 'Câm thế nào?'], ['pho_mac_sau', 'Thứ nhất, không vết thương. Thứ hai, da nhăn như quả táo để qua đông. Thứ ba, trong phổi không còn một sợi hơi. Có kẻ hút sạch khí của họ.']],
        steps: [
            { explore: { loc: 'co_lac', n: 3, label: 'Xem ba nơi tìm thấy xác', lore: ['Bờ giếng: dấu đầu gối hằn trong bùn, như người chết đã quỳ xuống chờ.', 'Sau miếu thổ địa: một vệt sáp đỏ trên bậc đá, loại sáp dùng niêm phong giấy tờ quan.', 'Cổng chợ: một vết bánh xe trâu in sâu, chở thứ gì rất nặng đi về phía tây.'] }, say: [['pho_mac_sau', 'Sáp đỏ. Lý trưởng dùng thứ sáp đó. Và bất kỳ ai từng nhận một lá thư của lý trưởng. Đừng vội.']] },
            { hunt: { loc: 'co_lac', name: 'Âm Hồn Trấn Cổ', n: 4 }, say: [['narr', 'Những âm hồn quanh trống đình đều quay mặt về một hướng: con đường ra Tử Vong Cốc.']] },
            { talk: 'pho_mac_sau', loc: 'co_lac', say: [['pho_mac_sau', 'Hồn chỉ đường cho ngươi à? Ta ghi vào sổ là "lời khai không có chữ ký". Sổ của ta nhận cả loại đó.']] }
        ]
    },
    {
        id: 'ar_ck_2', loc: 'co_lac', npc: 'pho_mac_sau', title: 'Lời Khai Của Lý Trưởng', needs: [3, 1], after: 'ar_ck_1', reward: { hours: 6, goldRefs: 12 },
        intro: [['pho_mac_sau', 'Đi hỏi lý trưởng giúp ta. Ông ta không ưa ta, vì ta hay hỏi đúng câu ông ta tập trả lời sai.']],
        steps: [
            { talk: 'ha_ly_truong', loc: 'co_lac', say: [['ha_ly_truong', 'Bẩm tiên sư, Cổ Lạc yên bình lắm ạ. Ba người kia chắc ăn phải nấm. Sáp đỏ? Ôi, sáp đỏ bán đầy chợ Vân Long, tiên sư cứ hỏi khắp nơi.'], ['narr', 'Lão nói rất nhanh, và trong lúc nói, tay áo lão che đi một con dấu đồng mới tinh.']] },
            { hunt: { loc: 'co_lac', name: 'Đạo Phỉ Cổ Lạc', n: 4 }, say: [['narr', 'Tên đạo phỉ cuối cùng khai rằng mỗi đêm rằm có xe trâu chở "hàng" từ trấn ra Tử Vong Cốc. Xe cắm cờ của lý trưởng.']] },
            { talk: 'pho_mac_sau', loc: 'co_lac', say: [['pho_mac_sau', 'Một lời khai không chữ ký, một lời khai có chữ ký nhưng nói dối, và một tên cướp biết đếm ngày rằm. Đủ để đi tiếp, chưa đủ để treo cổ ai.']] }
        ]
    },
    {
        id: 'ar_ck_3', loc: 'co_lac', npc: 'pho_mac_sau', title: 'Kẻ Hút Khí Ở Tử Vong Cốc', needs: [3, 2], after: 'ar_ck_2', reward: { hours: 8, goldRefs: 14, gear: ['boots', 1] },
        intro: [['pho_mac_sau', 'Ta đi cùng ngươi tới miệng cốc thôi. Chân ta già, còn tay ta phải giữ sổ cho sạch.']],
        steps: [
            { hunt: { loc: 'tu_vong_coc', name: 'Thi Khôi', n: 5 }, say: [['narr', 'Thi khôi trong cốc mặc áo vải của dân Cổ Lạc. Có kẻ đã nuôi chúng bằng chính những người mất tích.']] },
            { boss: 'ar_ck_khach', say: [['narr', 'Thực Khí Khách đổ xuống, từ ống tay áo rơi ra một xấp giấy niêm sáp đỏ: biên nhận "bán người làm lò" của Huyết Sát Giáo, ký tên Hà lý trưởng.']] },
            {
                talk: 'pho_mac_sau', loc: 'co_lac', choice: {
                    prompt: 'Phó Mặc Sầu đặt xấp biên nhận lên bàn: "Thứ nhất, cái này đủ treo cổ lý trưởng. Thứ hai, treo cổ một lý trưởng không đóng cửa được Huyết Sát. Ngươi tìm ra, ngươi quyết."',
                    options: [
                        { text: 'Đọc biên nhận trước cả trấn', flag: 'ar_ck_public', rep: { tan_tu: 4, thanh_van: 2 }, say: [['narr', 'Cả trấn kéo tới nhà lý trưởng với đuốc và đòn gánh. Cửa sau mở toang, chuồng ngựa trống. Hà lý trưởng đã biến vào đêm, mang theo con dấu đồng.']] },
                        { text: 'Niêm phong, gửi về Thanh Vân Tông', flag: 'ar_ck_sect', rep: { thanh_van: 8 }, say: [['pho_mac_sau', 'Gửi lên trên. Ừ. Trên kia có người biết đọc. Ta chỉ mong người đọc không phải người cùng ăn.']] },
                        { text: 'Bắt lý trưởng tự thú, đổi lấy mạng sống', flag: 'ar_ck_mercy', rep: { tan_tu: 2 }, say: [['ha_ly_truong', 'Con khai, con khai hết! Ba mươi hai người, con nhớ tên từng người... Con xin được chôn họ cho tử tế.'], ['pho_mac_sau', 'Ghi vào sổ: kẻ có tội tự đào ba mươi hai cái huyệt. Không phải công lý. Nhưng là một thứ gần công lý.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_ck_4', loc: 'co_lac', npc: 'pho_mac_sau', title: 'Sổ Tay Ngỗ Tác', needs: [4, 0], after: 'ar_ck_3', reward: { hours: 8, goldRefs: 14, statBless: 0.01 },
        intro: [['pho_mac_sau', 'Ta sắp đi xa. Không, không phải đi đâu cả. Chỉ là tim ta đập chậm dần, ngỗ tác thì biết rõ nhất mấy chuyện này.']],
        steps: [
            { gather: { loc: 'co_lac', hours: 1, label: 'Chép lại sổ tay ngỗ tác' }, say: [['pho_mac_sau', 'Bốn mươi năm, sáu trăm mười một cái xác. Ta ghi hết: tên, vết, mùi. Người sống quên nhanh lắm, nên phải có kẻ ghi.']] },
            { talk: 'pho_mac_sau', loc: 'co_lac', say: [['pho_mac_sau', 'Cầm lấy. Nếu sau này ngươi xuống dưới kia mà gặp một lão già hay hỏi vặn, cứ nói lão nợ ngươi một chén trà.']], sayIf: [{ flag: 'ar_ck_public', say: [['pho_mac_sau', 'Hà lý trưởng vẫn chưa ai tìm thấy. Kẻ chạy bằng ngựa thì sẽ chạy tới chỗ có người trả giá. Ngươi để ý những trại cắm cờ đỏ.'], ['pho_mac_sau', 'Cầm lấy sổ. Gặp lại thì nhớ trả ta một chén trà.']] }, { flag: 'ar_ck_sect', say: [['pho_mac_sau', 'Thanh Vân hồi âm chưa? Chưa. Ta đoán thư nằm dưới một chồng thư khác, của một người khác. Cầm lấy sổ. Ngươi biết đường lên núi hơn ta.']] }] }
        ]
    },

    /* U Minh Kính: kinh dị, cổ vật bị nguyền */
    {
        id: 'ar_kinh_1', loc: 'tu_vong_coc', npc: 'mo_dung_suong', title: 'Gương Trong Bùn', needs: [2, 2], reward: { hours: 4, goldRefs: 8 },
        intro: [['narr', 'Giữa Tử Vong Cốc có một vũng bùn không bao giờ khô. Đêm nay mặt bùn phản chiếu một gương mặt không phải của ngươi.'], ['mo_dung_suong', '...lại đây... đào ta lên... ta lạnh... đã ba trăm năm...']],
        steps: [
            { hunt: { loc: 'tu_vong_coc', name: 'Thi Khôi', n: 3 }, say: [['mo_dung_suong', '...chúng canh ta... không... chúng canh thứ ở trong ta...']] },
            { hidden: { loc: 'tu_vong_coc', label: 'Tìm vũng bùn không bao giờ khô', clue: 'Chỗ cỏ không mọc dù đất ướt, nơi thi khôi đi vòng tránh.' }, say: [['narr', 'Chiếc gương đồng to bằng bàn tay, viền khắc chín con mắt nhắm. Khi ngươi lau bùn, con mắt thứ chín hé ra.']] },
            { talk: 'mo_dung_suong', loc: 'tu_vong_coc', say: [['mo_dung_suong', 'U Minh Kính... soi vào thì thấy ngày mình chết... ta soi một lần... ngày đó đến đúng như nó nói...'], ['me', 'Còn ta?'], ['mo_dung_suong', '...ngươi chưa soi... đừng soi... đã muộn, ngươi vừa soi rồi.']] }
        ]
    },
    {
        id: 'ar_kinh_2', loc: 'tu_vong_coc', npc: 'mo_dung_suong', title: 'Đêm Thứ Bảy', needs: [3, 0], after: 'ar_kinh_1', reward: { hours: 6, goldRefs: 10 },
        intro: [['mo_dung_suong', '...bảy đêm... gương đếm cho ngươi bảy đêm... đêm thứ bảy những thứ không có hồn sẽ đứng dậy tìm ngươi...']],
        steps: [
            { talk: 'lo_tuong', loc: 'thanh_van', say: [['lo_tuong', 'Cất cái đó đi! Ta rèn sắt sáu chục năm, đồng thì nghe lời búa, cái gương này thì không. Nó nhìn lại ta.']] },
            { survive: { loc: 'thanh_van', seconds: 60, label: 'Trụ qua đêm thứ bảy giữa sân khôi lỗi', start: [['narr', 'Nửa đêm, khôi lỗi trong sân tập tự bước ra khỏi giá, mặt gỗ quay về phía chiếc gương.']] }, say: [['narr', 'Gà gáy. Khôi lỗi đứng sững giữa sân như chưa từng nhúc nhích. Chỉ có dấu chân gỗ in quanh giường ngươi là còn lại.']] },
            { talk: 'mo_dung_suong', loc: 'tu_vong_coc', say: [['mo_dung_suong', '...ta là tân nương... chồng ta mua gương ở chợ đêm làm quà cưới... chàng soi trước... đêm thứ bảy ta chôn chàng... đêm thứ tám ta chôn ta...']] }
        ]
    },
    {
        id: 'ar_kinh_3', loc: 'tu_vong_coc', npc: 'mo_dung_suong', title: 'Kẻ Đứng Sau Mặt Gương', needs: [3, 2], after: 'ar_kinh_2', reward: { hours: 8, goldRefs: 12 },
        intro: [['mo_dung_suong', '...muốn sống thì bước vào... giết kẻ sống trong đó... nó mặc mặt ngươi...']],
        steps: [
            { hunt: { loc: 'tu_vong_coc', name: 'Độc Hạt Vương', n: 3 }, say: [['narr', 'Máu bọ cạp nhỏ lên mặt gương thì không loang ra, mà chìm vào như nước vào cát.']] },
            { boss: 'ar_kinh_bong', say: [['narr', 'Cái bóng mang gương mặt ngươi vỡ thành ngàn mảnh. Trên mặt gương, con mắt thứ chín nhắm lại. Đêm thứ bảy qua đi, trời sáng như mọi ngày.']] },
            {
                talk: 'mo_dung_suong', loc: 'tu_vong_coc', choice: {
                    prompt: 'Giọng Mộ Dung Sương mỏng như khói: "...ngươi thắng nó một lần... nó không chết... chỉ ngủ... ngươi mang nó đi đâu?"',
                    options: [
                        { text: 'Đem về Thanh Vân Tông phong ấn', flag: 'ar_kinh_sealed', rep: { thanh_van: 5 }, say: [['mo_dung_suong', '...trên núi... nhiều người... nhiều ánh mắt... cũng được...']] },
                        { text: 'Bán cho thương hội Vân Long', flag: 'ar_kinh_sold', rep: { tan_tu: 5 }, reward: { goldRefs: 15 }, say: [['narr', 'Kim Nương trả giá không chớp mắt, gói chiếc gương trong ba lớp lụa đen, dặn tiểu nhị đừng ai mở.']] },
                        { text: 'Giữ lại bên người', flag: 'ar_kinh_kept', reward: { lb: true }, say: [['mo_dung_suong', '...ngươi gan... hay ngươi dại... đến lúc ngươi cũng không phân biệt được nữa...']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_kinh_4', loc: 'phi_thang', npc: 'dai_su', title: 'Cống Phẩm Lên Trời', needs: [8, 0], after: 'ar_kinh_3', reward: { hours: 12, goldRefs: 20 },
        intro: [['dai_su', 'Đoàn sứ giả trên trời xuống thu cống phẩm. Trong danh sách có một chiếc gương đồng niêm phong của Thanh Vân. Ta tưởng ngươi muốn biết.']],
        flagIntro: [
            { flag: 'ar_kinh_sold', intro: [['dai_su', 'Thương hội Vân Long vừa nộp cống phẩm cho đoàn sứ giả trên trời. Có một chiếc gương bọc lụa đen, lính khiêng nó không ai dám đi gần.']] },
            { flag: 'ar_kinh_kept', intro: [['dai_su', 'Chiếc gương bên hông ngươi... sứ giả trên trời đang khám từng người qua đài. Thứ gì có hồn đều bị thu làm cống phẩm.']] }
        ],
        steps: [
            { hunt: { loc: 'phi_thang', name: 'Lôi Thú', n: 4 }, say: [['narr', 'Lôi thú chạy dạt khỏi đài. Trong khoảng trống ấy, đoàn sứ giả bước xuống, áo trắng không dính một hạt bụi.']] },
            { talk: 'dai_su', loc: 'phi_thang', say: [['dai_su', 'Họ mang chiếc gương đi rồi. Lên trên kia, nó sẽ nằm trong một cái kho nào đó, cùng muôn thứ người dưới này không giữ được.'], ['narr', 'Trên đài sấm, gió thổi ngược một lúc, như có ai vừa thở ra.']] }
        ]
    },

    /* Ấn Mạch Thanh Vân: phản bội trong tông */
    {
        id: 'ar_an_1', loc: 'thanh_van', npc: 'lieu_tich_nhan', title: 'Thiếu Một Chiếc Ấn', needs: [5, 1], reward: { hours: 12, goldRefs: 20 },
        intro: [['lieu_tich_nhan', 'Đạo... đạo hữu! Môn quy điều mười bốn: người giữ ấn phải đếm ấn mỗi tối. Mười hai chiếc ấn linh mạch. Tối qua ta đếm được mười một.'], ['me', 'Đếm lại chưa?'], ['lieu_tich_nhan', 'Bốn mươi lần. Lần thứ ba mươi ta còn đếm cả ngón tay mình cho chắc.']],
        flagIntro: [{ flag: 'ar_ck_sect', intro: [['lieu_tich_nhan', 'Đạo hữu! Còn nhớ hồ sơ Cổ Lạc ngươi gửi về núi không? Nó mất rồi. Và tối qua ta đếm ấn linh mạch chỉ còn mười một. Môn quy điều mười bốn bắt ta báo, nhưng ta không biết báo cho ai.']] }],
        steps: [
            { puzzle: { loc: 'thanh_van', mode: 'runes', label: 'Xếp lại thứ tự hộp ấn trong kho', order: ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu'], clue: 'Liễu Tịch Nhan đọc thuộc lòng: hộp ấn xếp theo thứ tự can, đầu tiên là Giáp, cuối cùng là Mậu.' }, say: [['narr', 'Hộp thứ mười hai không có vết cạy. Ai lấy chiếc ấn đã mở bằng chìa.']] },
            { talk: 'cung_truong_lao', loc: 'thanh_van', say: [['cung_truong_lao', 'Ấn mất à? Ngồi xuống đã. Lan trong vườn này mười năm mới ra một nụ, việc gì cũng cần chậm.'], ['narr', 'Đất dưới chậu lan của Cung trưởng lão còn mới, và có mùi muối biển.']] },
            { hunt: { loc: 'thanh_van', name: 'Khôi Lỗi Thí Luyện', n: 5 }, say: [['lieu_tich_nhan', 'Khôi lỗi canh kho bị đổi trận văn! Ai đó bảo chúng đứng yên đúng một khắc. Môn quy không có điều nào nói về chuyện này... ta phải viết thêm một điều.']] }
        ]
    },
    {
        id: 'ar_an_2', loc: 'thanh_van', npc: 'lieu_tich_nhan', title: 'Kẻ Bị Nghi', needs: [5, 2], after: 'ar_an_1', reward: { hours: 12, goldRefs: 20 },
        intro: [['lieu_tich_nhan', 'Trưởng lão hội nghị xong rồi. Họ bảo kẻ lấy ấn là Đoạn Hồng Y, khách khanh mới lên núi. Hắn là người ngoài, lại làm thơ, nên ai cũng ghét.']],
        flagIntro: [{ flag: 'ar_dh_drug', intro: [['lieu_tich_nhan', 'Họ nghi Đoạn Hồng Y, khách khanh mới lên núi. Lúc nghe tên ngươi, hắn cười, bảo ngươi hiểu chuyện bỏ thứ gì đó vào chén của người khác hơn ai hết.']] }],
        steps: [
            { talk: 'doan_hong_y', loc: 'thanh_van', say: [['doan_hong_y', 'Ta lấy ấn? Ta mà lấy thì sẽ để lại một bài thơ trong hộp. Lấy mà không ký tên là việc của kẻ hèn.']], sayIf: [{ flag: 'ar_dh_drug', say: [['doan_hong_y', 'Ngươi đến để xem ta bị trói à? Ta không lấy ấn. Ta khác ngươi: ta không làm việc gì mà không dám ký tên.']] }] },
            { hunt: { loc: 'long_cung', name: 'Dạ Xoa Tuần Hải', n: 4 }, say: [['narr', 'Trong túi một tên dạ xoa có tờ biên nhận: "Đổi một trăm xe muối lấy bản đồ linh mạch Thanh Vân." Giấy còn thơm mùi hoa lan.']] },
            { talk: 'tan_van_chieu', loc: 'long_cung', say: [['tan_van_chieu', 'Ta là người Thanh Vân phái xuống lo việc muối. Hàng tháng có một xe muối không qua sổ của ta, chở thẳng lên núi, người nhận ký một chữ "Cung".'], ['tan_van_chieu', 'Ta biết vì ta đếm. Ở dưới này ngoài muối với sóng thì ta chỉ còn biết đếm.']] }
        ]
    },
    {
        id: 'ar_an_3', loc: 'thanh_van', npc: 'cung_truong_lao', title: 'Người Trồng Lan', needs: [5, 3], after: 'ar_an_2', reward: { hours: 14, goldRefs: 22 },
        intro: [['cung_truong_lao', 'Ngươi tìm ra rồi. Ta biết sẽ có ngày này, như biết lan sẽ tàn. Ngồi đi, nghe ta nói xong rồi hẵng rút kiếm.']],
        steps: [
            {
                talk: 'cung_truong_lao', loc: 'thanh_van', choice: {
                    prompt: 'Cung trưởng lão rót trà: "Từ ngày chưởng môn mất, Thanh Vân không còn tiền nuôi đệ tử. Ta bán bản đồ linh mạch cho Long Cung để mua gạo. Ta không hối hận, chỉ xấu hổ. Ngươi định làm gì với lão già này?"',
                    options: [
                        { text: 'Tố cáo trước toàn tông', flag: 'ar_an_exposed', next: 'exposed', rep: { thanh_van: 10 } },
                        { text: 'Cho ông tự xuống Ma Uyên chuộc tội', flag: 'ar_an_atone', next: 'atone', rep: { thanh_van: -4 }, say: [['cung_truong_lao', 'Ma Uyên... Phải rồi, ở đó đất đen, lan không mọc nổi. Ta đi, xem có làm được gì cho mảnh đất không ai trồng.']] },
                        { text: 'Giữ bí mật, đổi lại lấy về chiếc ấn', flag: 'ar_an_hush', next: 'hush', rep: { tan_tu: 5, thanh_van: -2 }, reward: { goldRefs: 10 }, say: [['cung_truong_lao', 'Một chiếc ấn đổi một lời im lặng. Ngươi học buôn bán nhanh hơn ta tưởng.']] }
                    ]
                }
            }
        ],
        branches: {
            exposed: {
                tag: 'Tố cáo', then: [
                    { boss: 'ar_an_cung', say: [['cung_truong_lao', 'Ta không chống lại ngươi. Ta chống lại cái ngày đệ tử chết đói... Nhưng ngươi nói đúng, ăn bằng đồ bán tông môn thì cũng là đói.']] },
                    { talk: 'lieu_tich_nhan', loc: 'thanh_van', say: [['lieu_tich_nhan', 'Trưởng lão phế tu vi của ông ấy. Đêm qua ông mất trong vườn lan. Đoạn Hồng Y được thả, hắn đi chôn ông, không ai bảo mà tự đi.']] }
                ]
            },
            atone: {
                tag: 'Chuộc tội', then: [
                    { talk: 'doan_hong_y', loc: 'thanh_van', say: [['doan_hong_y', 'Kẻ có tội xuống vực làm anh hùng, kẻ vô tội ở lại mang tiếng. Thế gian vẫn làm thơ dở như cũ. Ta rời Thanh Vân, đừng tiễn.']], sayIf: [{ flag: 'ar_dh_warned', say: [['doan_hong_y', 'Ta hiểu vì sao ngươi để lão đi. Ta không đồng ý, nhưng ta hiểu. Một ngày nào đó ngươi trả lại tên cho ta là được.']] }] }
                ]
            },
            hush: {
                tag: 'Im lặng', then: [
                    { talk: 'lieu_tich_nhan', loc: 'thanh_van', say: [['lieu_tich_nhan', 'Ấn... về rồi? Tự về? Ừm. Môn quy không có điều nào cho phép ấn tự về. Ta sẽ không hỏi ngươi. Nhưng ta sẽ đếm, mỗi tối, kỹ hơn.']] }
                ]
            }
        }
    },
    {
        id: 'ar_an_4a', loc: 'thanh_van', npc: 'lieu_tich_nhan', title: 'Vườn Lan Không Chủ', needs: [6, 1], needsFlag: 'ar_an_exposed', reward: { hours: 14, goldRefs: 22, gear: ['ring', 2] },
        intro: [['lieu_tich_nhan', 'Vườn lan của Cung trưởng lão chẳng ai dám vào. Môn quy không nói gì về việc tưới hoa cho người có tội. Ngươi tưới cùng ta không?']],
        steps: [
            { gather: { loc: 'thanh_van', hours: 1, label: 'Tưới vườn lan bỏ hoang' }, say: [['narr', 'Dưới chậu lan cuối cùng có một cuốn sổ chi tiêu: gạo, thuốc, áo bông cho đệ tử ngoại môn. Không một đồng nào cho chính ông.']] },
            { talk: 'lieu_tich_nhan', loc: 'thanh_van', say: [['lieu_tich_nhan', 'Ta thêm một điều vào môn quy: "Kẻ phản tông bị phạt. Còn lý do của hắn thì phải được ghi lại." Không ai duyệt điều đó. Ta vẫn ghi.']] }
        ]
    },
    {
        id: 'ar_an_4b', loc: 'thanh_van', npc: 'lieu_tich_nhan', title: 'Thư Từ Ma Uyên', needs: [6, 1], needsFlag: 'ar_an_atone', reward: { hours: 14, goldRefs: 22, gear: ['helm', 2] },
        intro: [['lieu_tich_nhan', 'Có thư từ tiền tuyến Ma Uyên gửi cho ngươi, nét chữ của Cung trưởng lão. Phong bì dính đất đen.']],
        steps: [
            { hunt: { loc: 'ma_uyen', name: 'Vực Ma', n: 5 }, say: [['narr', 'Ở rìa vực có một lều tranh, trước cửa một chậu đất đen trồng một cây lan héo. Bên trong không còn ai.']] },
            { talk: 'lieu_tich_nhan', loc: 'thanh_van', say: [['lieu_tich_nhan', 'Thư viết: "Ta giữ được hai cánh cửa vực trong ba tháng. Đủ cho bọn trẻ trên núi ăn hết vụ lúa." Đó là dòng cuối.'], ['lieu_tich_nhan', 'Ta không biết phải ghi ông là kẻ phản tông hay người giữ tông. Môn quy chỉ có một ô.']] }
        ]
    },
    {
        id: 'ar_an_4c', loc: 'long_cung', npc: 'tan_van_chieu', title: 'Chiếc Ấn Thứ Mười Ba', needs: [6, 1], needsFlag: 'ar_an_hush', reward: { hours: 14, goldRefs: 26 },
        intro: [['tan_van_chieu', 'Xe muối lại lên núi. Lần này người nhận ký hai chữ. Có kẻ làm thêm một chiếc ấn giả, đem bản đồ đi bán lần nữa.']],
        steps: [
            { hunt: { loc: 'long_cung', name: 'Giao Long', n: 5 }, say: [['narr', 'Giao long bơi theo đúng những đường linh mạch vẽ trên bản đồ đã bán. Con nào cũng mang dấu ấn mạch Thanh Vân trên vảy.']] },
            { talk: 'cung_truong_lao', loc: 'thanh_van', say: [['cung_truong_lao', 'Ta không làm chiếc ấn thứ mười ba. Kẻ học được cách bán một lần thì sẽ bán lần nữa, nhưng kẻ đó không phải ta. Kẻ đó học từ sự im lặng của ngươi.']] }
        ]
    },

    /* Muối Và Nước Ngọt: tình yêu bị cấm */
    {
        id: 'ar_ly_1', loc: 'long_cung', npc: 'tan_van_chieu', title: 'Lá Thư Gấp Hình Cá', needs: [6, 0], reward: { hours: 12, goldRefs: 20 },
        intro: [['tan_van_chieu', 'Ta là người Thanh Vân phái xuống lo việc muối. Ta có việc riêng, không liên quan tới muối. Ừm, cũng có liên quan một chút.'], ['tan_van_chieu', 'Có một bức thư cần đưa tới cửa Long Cung. Tuần hải dạ xoa đọc hết thư của ta, nên lần này ta không gửi bằng đường của ta nữa.']],
        flagIntro: [{ flag: 'done:ar_an_2', intro: [['tan_van_chieu', 'Ngươi là người tra vụ xe muối. Ta có việc riêng, không liên quan tới muối. Ừm, cũng có liên quan một chút.'], ['tan_van_chieu', 'Có một bức thư cần đưa tới cửa Long Cung. Tuần hải dạ xoa đọc hết thư của ta, nên lần này ta không gửi bằng đường của ta nữa.']] }],
        steps: [
            { hunt: { loc: 'long_cung', name: 'Dạ Xoa Tuần Hải', n: 4 }, say: [['narr', 'Lá thư gấp thành hình con cá, giấy thấm dầu để không ướt. Bên ngoài chỉ ghi một chữ: "Lân".']] },
            { talk: 'ngao_lan', loc: 'long_cung', say: [['ngao_lan', 'Nàng vẫn gấp thư hình cá. Lần đầu gặp, nàng mặc cả với ta ba canh giờ chỉ vì một thùng muối ẩm. Ta thua cả ba canh giờ.'], ['ngao_lan', 'Long Cung cấm con cháu kết thân với người trên bờ. Nước mặn và nước ngọt chung một cửa sông, nhưng không bao giờ trộn lẫn. Mẫu hậu ta nói thế.']] }
        ]
    },
    {
        id: 'ar_ly_2', loc: 'long_cung', npc: 'tan_van_chieu', title: 'Dưới Băng Không Có Sóng', needs: [6, 2], after: 'ar_ly_1', reward: { hours: 12, goldRefs: 20 },
        intro: [['tan_van_chieu', 'Băng Phong Cốc đóng băng cả mạch nước ngầm, thủy tộc không cảm nhận được. Chàng sẽ tới đó. Ngươi canh giúp, xong việc ta trả bằng muối, à không, bằng linh thạch.']],
        steps: [
            { hunt: { loc: 'bang_phong', name: 'Tuyết Yêu', n: 4 }, say: [['narr', 'Tuyết yêu bị dẹp, khoảng băng giữa cốc yên tĩnh. Có tiếng nước chảy rất khẽ dưới lớp băng dày, như ai đang bơi tới.']] },
            { survive: { loc: 'bang_phong', seconds: 60, label: 'Canh cho cuộc hẹn trên mặt băng' }, say: [['ngao_lan', 'Băng lạnh thật. Ta chưa bao giờ đứng trên mặt nước mà không chìm.'], ['tan_van_chieu', 'Vậy đứng yên. Ta trả giá cho phút này đắt lắm rồi.']] },
            { talk: 'tan_van_chieu', loc: 'bang_phong', say: [['tan_van_chieu', 'Có tiếng tù và từ phía biển. Tuần hải biết rồi. Cảm ơn ngươi, dù chuyện có đi tới đâu.']] }
        ]
    },
    {
        id: 'ar_ly_3', loc: 'long_cung', npc: 'ngao_lan', title: 'Tù Và Gọi Về Long Cung', needs: [7, 0], after: 'ar_ly_2', reward: { hours: 14, goldRefs: 22 },
        intro: [['ngao_lan', 'Mẫu hậu sai Dạ Xoa thống lĩnh lên bờ bắt nàng. Ta bị nhốt trong vỏ trai, chỉ thò được giọng nói ra. Ngươi chặn hắn giúp ta.']],
        steps: [
            { boss: 'ar_ly_thong_linh', say: [['narr', 'Dạ Xoa thống lĩnh lùi về biển, chiếc tù và vỡ đôi. Sóng trên bãi đột nhiên lặng như ai bịt miệng biển lại.']] },
            {
                talk: 'ngao_lan', loc: 'long_cung', choice: {
                    prompt: 'Ngao Lân thoát khỏi vỏ trai, vảy trên cổ còn rướm máu: "Mẫu hậu cho ta hai đường: cắt đứt, hoặc bị tước long tịch. Nàng cũng phải chọn giữa tông môn và ta. Ngươi là người ngoài duy nhất biết hết. Ngươi nói đi."',
                    options: [
                        { text: 'Giúp hai người bỏ trốn', flag: 'ar_ly_elope', rep: { yeu_toc: 8, thanh_van: -4 }, say: [['narr', 'Đêm ấy một con thuyền muối không đèn rời bến. Trên thuyền có một nữ tu, một chàng trai tóc xanh, và không có hạt muối nào.']] },
                        { text: 'Khuyên họ chia tay để giữ mạng nhau', flag: 'ar_ly_part', rep: { thanh_van: 4, yeu_toc: 2 }, say: [['tan_van_chieu', 'Ta hiểu. Ta là người buôn muối, biết lúc nào phải thôi trả giá.'], ['ngao_lan', 'Nàng nói được câu đó mà không khóc. Ta không làm được.']] },
                        { text: 'Đứng về phía Long Cung, đưa chàng về', flag: 'ar_ly_told', rep: { yeu_toc: -3, tan_tu: 3 }, reward: { goldRefs: 18 }, say: [['narr', 'Long Cung trả công bằng một túi ngọc trai. Ngao Lân bị đưa xuống đáy biển, không ngoái lại. Tần Vãn Chiếu đứng trên bãi đếm sóng tới sáng.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_ly_4b', loc: 'bang_phong', npc: 'tan_van_chieu', title: 'Đệ Tử Mới Của Băng Phong', needs: [8, 0], needsFlag: 'ar_ly_part', reward: { hours: 12, goldRefs: 20, statBless: 0.01 },
        intro: [['tan_van_chieu', 'Ta xin Hàn Băng Tiên Tử cho ở lại cốc. Muối thì không đếm nữa, giờ ta đếm bông tuyết. Nhiều hơn, nhưng không bao giờ hỏi lại ta.']],
        steps: [
            { hunt: { loc: 'bang_phong', name: 'Băng Hồn', n: 4 }, say: [['tan_van_chieu', 'Tiên tử bảo băng hồn là người không buông được. Ta chém chúng mỗi ngày, để nhắc mình.']] },
            { talk: 'han_bang', loc: 'bang_phong', say: [['han_bang', 'Nàng học nhanh. Học cách lạnh không khó, khó là học cách không đóng băng hẳn. Nàng còn đang học phần đó.']] }
        ]
    },

    /* Trà Ở Tiền Tuyến: ma tu nằm vùng */
    {
        id: 'ar_tt_1', loc: 'ma_uyen', npc: 'on_luc_y', title: 'Người Pha Trà Ở Doanh Trại', needs: [6, 2], reward: { hours: 12, goldRefs: 20 },
        intro: [['on_luc_y', 'Trà gừng, cho ấm bụng trước khi xuống vực. Uống đi, ta là đại phu doanh trại, không đầu độc người nhà đâu.'], ['on_luc_y', 'Có điều doanh trại này đang có người nhà không phải người nhà. Ba lần đi tuần, ba lần bị phục kích đúng chỗ. Ngươi rảnh thì tìm giúp.']],
        steps: [
            { hunt: { loc: 'ma_uyen', name: 'Vực Ma', n: 4 }, say: [['narr', 'Vực ma mai phục ở khe đá phía tây, nơi chỉ những người đọc lệnh tuần đêm qua mới biết.']] },
            { hidden: { loc: 'ma_uyen', label: 'Rình kẻ đưa tin ngoài hàng rào doanh trại', clue: 'Cọc rào thứ chín phía tây, chỗ đèn canh không rọi tới.' }, say: [['narr', 'Gần nửa đêm, một bóng người buộc mảnh lụa đỏ vào cọc rào rồi lẩn vào bóng tối. Mảnh lụa thấm mùi trà gừng.']], sayIf: [{ flag: 'ar_ck_public', say: [['narr', 'Gần nửa đêm, một gã béo buộc mảnh lụa đỏ vào cọc rào. Dưới ánh trăng, ngươi nhận ra con dấu đồng lủng lẳng bên hông: Hà lý trưởng của Cổ Lạc, giờ làm kẻ đưa tin cho vực.'], ['narr', 'Mảnh lụa hắn buộc thấm mùi trà gừng.']] }] },
            { talk: 'on_luc_y', loc: 'ma_uyen', say: [['on_luc_y', 'Lụa đỏ à. Ai cũng dùng lụa đỏ được. Ngươi ngửi ra mùi trà gừng? Mũi tốt thế, đáng lẽ nên làm đại phu.']] }
        ]
    },
    {
        id: 'ar_tt_2', loc: 'ma_uyen', npc: 'on_luc_y', title: 'Hai Chén Trà', needs: [7, 0], after: 'ar_tt_1', reward: { hours: 14, goldRefs: 22 },
        intro: [['on_luc_y', 'Huyết Sát Giáo trả tiền cho mấy kẻ đưa tin. Muốn biết kẻ nào, phải tới tận nơi hỏi. Ta pha sẵn hai chén, một chén cho ngươi lúc về, nếu ngươi về.']],
        steps: [
            { talk: 'huyet_nu', loc: 'huyet_sat', say: [['huyet_nu', 'Kẻ đưa tin ở doanh trại Thanh Vân? Giáo chủ không bao giờ dùng kẻ đưa tin. Giáo chủ dùng người pha trà. Ta nói nhiều quá rồi.']] },
            { hunt: { loc: 'huyet_sat', name: 'Huyết Ma', n: 5 }, say: [['narr', 'Trong hầm Huyết Sát có một bức họa: một nữ nhân áo lục bưng khay trà, phía dưới ghi: "Lục Y, đệ tử thứ bảy, nằm vùng Thanh Vân."']] },
            { talk: 'on_luc_y', loc: 'ma_uyen', say: [['on_luc_y', 'Ngươi về rồi. Chén trà còn ấm. Ngồi đi, đừng nhìn ta như nhìn một cái xác chưa chôn.']] }
        ]
    },
    {
        id: 'ar_tt_3', loc: 'ma_uyen', npc: 'on_luc_y', title: 'Chén Thứ Ba', needs: [7, 2], after: 'ar_tt_2', reward: { hours: 16, goldRefs: 24 },
        intro: [['on_luc_y', 'Ta lớn lên trong hầm Huyết Sát, như mọi đứa trẻ bị mua về. Học pha trà vì người pha trà được đứng gần các trưởng lão, nghe được nhiều.'], ['on_luc_y', 'Ba lần phục kích, ba mươi mốt người chết. Ta nhớ tên cả ba mươi mốt, vì ta là người băng bó cho họ trước khi họ đi.']],
        steps: [
            {
                talk: 'on_luc_y', loc: 'ma_uyen', choice: {
                    prompt: 'Ôn Lục Y đặt chén thứ ba trước mặt ngươi: "Trà này không có độc. Ta pha nó cho người quyết định số phận của ta. Uống xong thì nói đi."',
                    options: [
                        { text: 'Tha cho nàng, bảo nàng đi thật xa', flag: 'ar_tt_spared', rep: { ma_tu: 8, thanh_van: -5 }, say: [['on_luc_y', 'Đi thật xa... Ta chưa từng được ai cho phép đi đâu cả. Ta sẽ phải học đi bộ lại từ đầu.']] },
                        { text: 'Kết liễu nàng', flag: 'ar_tt_killed', next: 'killed', rep: { thanh_van: 8, ma_tu: -4 } },
                        { text: 'Cho nàng quay về Huyết Sát làm tai mắt cho mình', flag: 'ar_tt_turned', next: 'turned', rep: { thanh_van: 3, ma_tu: -2 }, say: [['on_luc_y', 'Hai mang. Ừ, ta quen đứng giữa hai cái bàn rồi. Lần này ít ra ta biết mình rót trà cho ai.']] }
                    ]
                }
            }
        ],
        branches: {
            killed: {
                tag: 'Kết liễu', then: [
                    { boss: 'ar_tt_luc_y', say: [['on_luc_y', 'Trà... nguội rồi... Ba mươi mốt cái tên... ngươi nhớ giùm...'], ['narr', 'Trong tay áo nàng có tờ giấy ghi ba mươi mốt cái tên, nét chữ nhỏ và đều. Cuối tờ thêm một dòng: "Bích Y, em gái, đừng tìm."']] }
                ]
            },
            turned: {
                tag: 'Hai mang', then: [
                    { hunt: { loc: 'ma_uyen', name: 'Cốt Tướng', n: 4 }, say: [['narr', 'Ngươi diễn một trận đuổi giết để Lục Y "trốn thoát" về vực. Cốt tướng là phần thật của vở diễn.']] }
                ]
            }
        }
    }
];

/* ----- Tiên Giới và đất Yêu ----- */
const ARC_QUESTS_TIEN = [
    /* Túi Thư Không Đóng Dấu: buồn vui lẫn lộn */
    {
        id: 'ar_bt_1', loc: 'phi_thang_tri', npc: 'lao_buu', title: 'Người Đưa Thư Không Ai Đợi', needs: [9, 2], reward: { hours: 14, goldRefs: 24 },
        intro: [['lao_buu', 'Ha, người mới phi thăng! Có thư của ngươi không nhỉ... không có. Không sao, phần lớn người lên đây chẳng ai có thư.'], ['lao_buu', 'Lão là Bưu, đưa thư từ hạ giới lên. Thư tới Phi Thăng Trì thì bị giám binh thu hết, bảo phải đóng dấu kiểm duyệt. Ba trăm năm rồi, chưa thấy cái dấu nào.']],
        steps: [
            { capture: { loc: 'phi_thang_tri', points: 2, label: 'Chiếm hai kho thư của giám binh' }, say: [['narr', 'Trong kho có hai mươi bao tải thư. Bao trên cùng còn mùi khói bếp của một làng nào đó dưới hạ giới.']] },
            { talk: 'lao_buu', loc: 'phi_thang_tri', say: [['lao_buu', 'Hai mươi bao! Lão tưởng chỉ có năm. Thư nào cũng có chỗ đến, chỉ là chỗ đến đôi khi đã đổi tên.']] }
        ]
    },
    {
        id: 'ar_bt_2', loc: 'phi_thang_tri', npc: 'lao_buu', title: 'Thư Gửi Người Đã Đổi Tên', needs: [10, 0], after: 'ar_bt_1', reward: { hours: 14, goldRefs: 24 },
        intro: [['lao_buu', 'Lên tới đây, người ta đổi tên hết. Tiên nô thì mang số, tiên quan thì mang hiệu. Thư gửi "thằng Tí con bà Hai" thì lão biết tìm ai?']],
        steps: [
            { talk: 'tien_lai', loc: 'tien_khoang', say: [['tien_lai', 'Thư... của ta? Chữ của đồ đệ ta, nó viết chữ "sư" ngược nét. Thư lạc trên trời ba ngàn năm, vậy mà vẫn tới.']] },
            { talk: 'dau_no', loc: 'bat_hoang', say: [['dau_no', 'Ta không biết chữ. Ngươi đọc đi. ... Mẹ ta vẫn chừa chỗ ta trên mâm cơm? Ba trăm năm? Thôi, đừng đọc nữa. Đánh với ta một trận, ta cần đánh.']] },
            { talk: 'lao_buu', loc: 'phi_thang_tri', say: [['lao_buu', 'Hai lá đưa rồi. Còn mười chín bao chín mươi chín. Đừng nhìn lão thế, lão sống lâu lắm, đủ để đưa hết.']], sayIf: [{ flag: 'ar_ly_part', say: [['lao_buu', 'Còn lá này, gấp hình con cá, gửi "Lân, đáy biển". Lão không đưa xuống biển được. Ngươi giữ hộ nhé? Thư nào cũng có chỗ đến, chỉ là chưa phải bây giờ.']] }] }
        ]
    },
    {
        id: 'ar_bt_3', loc: 'phi_thang_tri', npc: 'lao_buu', title: 'Dấu Kiểm Duyệt', needs: [10, 2], after: 'ar_bt_2', reward: { hours: 16, goldRefs: 26 },
        intro: [['lao_buu', 'Thiên Đình biết rồi. Lão bị gọi lên Tây Thiên Môn trình bày. Lão già thế này, trình bày cái gì? Ngươi đi cùng lão nhé.']],
        steps: [
            { hunt: { loc: 'tay_thien_mon', name: 'Thiên Binh Tây Môn', n: 4 }, say: [['narr', 'Thiên binh Tây Môn không chặn người đưa thư, chúng chặn bao thư. Có một tên vừa đánh vừa liếc bao thư, như sợ trong đó có thư cho mình.']] },
            {
                talk: 'lao_buu', loc: 'phi_thang_tri', choice: {
                    prompt: 'Lão Bưu ôm bao thư: "Họ bảo nộp hết thì lão được làm tiên lại chính thức, có lương. Không nộp thì lão thành tội nhân. Lão già rồi, chẳng sợ gì. Nhưng ngươi còn trẻ. Ngươi nói đi, làm sao?"',
                    options: [
                        { text: 'Tiếp tục đưa thư lậu', flag: 'ar_bt_smuggle', rep: { tan_tien: 6, thien_dinh: -6 }, say: [['lao_buu', 'Hay! Lão biết đường hầm dưới mỏ. Thư đi đường hầm cũng là thư.']] },
                        { text: 'Nộp bao thư cho Thiên Đình, lấy công', flag: 'ar_bt_surrender', rep: { thien_dinh: 6, tan_tien: -4 }, reward: { goldRefs: 20 }, say: [['lao_buu', 'Ừ. Ừ. Có lương thì lão mua được giày mới. Giày cũ đi ba trăm năm, mòn tới tận năm.']] },
                        { text: 'Đọc thuộc từng lá rồi đốt bao, đưa thư bằng miệng', flag: 'ar_bt_memorize', rep: { tan_tien: 3 }, reward: { statBless: 0.01 }, say: [['narr', 'Ngươi và lão Bưu ngồi đọc tới sáng. Lửa cháy hết hai mươi bao giấy, còn lại hai cái đầu nặng trĩu những lời người dưới hạ giới muốn nói.']] }
                    ]
                }
            }
        ]
    },

    /* Bảy Ngàn Ngày: báo thù */
    {
        id: 'ar_nk_1', loc: 'tien_khoang', npc: 'ninh_khuyet', title: 'Người Đếm Ngày', needs: [9, 1], reward: { hours: 16, goldRefs: 28 },
        intro: [['ninh_khuyet', 'Sáu ngàn chín trăm chín mươi mốt.'], ['me', 'Gì cơ?'], ['ninh_khuyet', 'Số ngày từ khi anh ta chết dưới roi của giám binh Tào Vô Ưu. Còn chín ngày nữa là tròn bảy ngàn. Ta muốn tròn số.']],
        steps: [
            { hunt: { loc: 'tien_khoang', name: 'Khoáng Thi', n: 4 }, say: [['ninh_khuyet', 'Ngươi chém khoáng thi không chớp mắt. Tốt. Đứa thứ ba từ trái, áo vá vai phải, là thợ cùng lò với anh ta. Hắn chết sau anh ta bốn trăm ngày.']] },
            { talk: 'ninh_khuyet', loc: 'tien_khoang', say: [['ninh_khuyet', 'Tay ta bỏng vì kéo xe quặng nóng. Không cầm kiếm được lâu. Nhưng đếm thì ta đếm được. Ngươi giúp, ta trả bằng tất cả những gì ta đếm được.']] }
        ]
    },
    {
        id: 'ar_nk_2', loc: 'tien_khoang', npc: 'ninh_khuyet', title: 'Sổ Roi', needs: [9, 3], after: 'ar_nk_1', reward: { hours: 16, goldRefs: 28 },
        intro: [['ninh_khuyet', 'Giám binh phải ghi sổ mỗi roi đánh xuống. Trên trời cái gì cũng có sổ. Tìm sổ của Tào, ta biết hắn đánh bao nhiêu roi.']],
        steps: [
            { hunt: { loc: 'phi_thang_tri', name: 'Giám Binh Thiên Đình', n: 4 }, say: [['narr', 'Giám binh đeo chìa khóa kho sổ bằng sợi xích vàng. Kho sổ cao chín tầng, toàn là số.']] },
            { gather: { loc: 'phi_thang_tri', hours: 1, label: 'Lục sổ trực ban năm cũ' }, say: [['narr', 'Trang ấy có tên Ninh Viễn. Cột roi ghi: "Bốn mươi. Lý do: chậm." Bên cạnh, nét chữ khác ghi thêm: "Chết ở roi ba mươi bảy. Ghi đủ bốn mươi cho đúng lệ."']] },
            { talk: 'tao_vo_uu', loc: 'phi_thang_tri', say: [['tao_vo_uu', 'Ninh Viễn? Ta đánh mấy ngàn người, ai nhớ nổi tên! Ta làm theo quy trình. Quy trình bảo bốn mươi, ta đánh bốn mươi, không thừa không thiếu, công tâm lắm!'], ['narr', 'Lão vừa nói vừa lùi về phía cửa sau, nơi có một cỗ xe đã thắng sẵn ngựa.']] }
        ]
    },
    {
        id: 'ar_nk_3', loc: 'tien_khoang', npc: 'ninh_khuyet', title: 'Đấu Trường Bát Hoang', needs: [10, 1], after: 'ar_nk_2', reward: { hours: 18, goldRefs: 30, gear: ['weapon', 2] },
        intro: [['ninh_khuyet', 'Tào trốn vào Bát Hoang, thuê hộ vệ, tưởng đấu trường là chỗ an toàn. Đấu trường là chỗ ai cũng nhìn. Ta muốn ai cũng nhìn.']],
        steps: [
            { hunt: { loc: 'bat_hoang', name: 'Tiên Cương Khôi', n: 5 }, say: [['narr', 'Khôi lỗi gác cổng đổ xuống. Khán đài im phăng phắc, rồi ai đó bắt đầu vỗ tay. Tiếng vỗ tay của những người từng là tiên nô.']] },
            { boss: 'ar_nk_ve', say: [['narr', 'Thiết Diện Hộ Vệ quỳ xuống. Phía sau hắn, Tào Vô Ưu co rúm trong góc một lồng sắt, ôm cuốn sổ quy trình như ôm bùa.']] },
            {
                talk: 'ninh_khuyet', loc: 'bat_hoang', choice: {
                    prompt: 'Ninh Khuyết run tay cầm thanh đao mượn: "Bảy ngàn ngày, hôm nay tròn. Ta có thể chém hắn. Ta có thể bắt hắn khai trước mặt đám tán tiên của Vân Nguyệt. Hoặc ngươi cứ quyết thay ta, ta mệt đếm rồi."',
                    options: [
                        { text: 'Để Ninh Khuyết tự tay báo thù', flag: 'ar_nk_killed', rep: { tan_tien: 6, thien_dinh: -8 }, say: [['narr', 'Một nhát. Tào Vô Ưu không kịp kêu. Ninh Khuyết đứng yên rất lâu, môi mấp máy, như đang tìm một con số tiếp theo để đếm.']] },
                        { text: 'Bắt Tào khai trước mặt đám tán tiên', flag: 'ar_nk_testify', rep: { tan_tien: 5, thien_dinh: -3 }, say: [['tao_vo_uu', 'Ta khai! Ta khai hết! Ta biết cả những sổ không ai được đọc, ở trên Lăng Tiêu, đừng giết ta!'], ['ninh_khuyet', 'Sống mà phải khai từng tội trước mặt người mình đánh. Cũng là một kiểu roi.']] },
                        { text: 'Tha Tào, giao hắn cho Thiên Đình xử theo luật', flag: 'ar_nk_freed', rep: { thien_dinh: 6, tan_tien: -6 }, say: [['ninh_khuyet', 'Luật trời. Ừ. Thứ luật đã ghi đủ bốn mươi roi cho một người chết ở roi ba mươi bảy.'], ['narr', 'Ninh Khuyết ném thanh đao xuống cát, bước ra khỏi đấu trường, không đếm bước.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_nk_4a', loc: 'tien_khoang', npc: 'ninh_khuyet', title: 'Ngày Bảy Ngàn Lẻ Một', needs: [11, 0], needsFlag: 'ar_nk_killed', reward: { hours: 18, goldRefs: 30, statBless: 0.01 },
        intro: [['ninh_khuyet', 'Sáng nay ta dậy, định đếm, rồi không biết đếm gì. Ngươi có bao giờ mất con số của mình chưa?']],
        steps: [
            { gather: { loc: 'tien_khoang', hours: 2, label: 'Dựng bia cho Ninh Viễn trong hầm mỏ' }, say: [['narr', 'Bia là một tảng quặng vỡ. Ninh Khuyết khắc tên anh, rồi khắc thêm ba mươi bảy vạch, không phải bốn mươi.']] },
            { talk: 'ninh_khuyet', loc: 'tien_khoang', say: [['ninh_khuyet', 'Ta sẽ đếm lại từ một. Lần này đếm người ta kéo được ra khỏi mỏ. Một. Là ta.']] }
        ]
    },
    {
        id: 'ar_nk_4b', loc: 'van_tien', npc: 'van_nguyet', title: 'Lời Khai Có Dấu Tay', needs: [11, 0], needsFlag: 'ar_nk_testify', reward: { hours: 18, goldRefs: 30, lb: true }, rep: { tan_tien: 4 },
        intro: [['van_nguyet', 'Tên giám binh ngươi mang về khai không ngừng, chép tới cạn ba nghiên mực. Có một phần ta cần người ngoài đi kiểm chứng.']],
        steps: [
            { talk: 'tao_vo_uu', loc: 'van_tien', say: [['tao_vo_uu', 'Trang chín trăm hai: lệnh giảm khẩu phần tiên nô không phải của đốc công. Lệnh đóng dấu Tư Lục phủ ở Lăng Tiêu. Ta chỉ là cái roi, kẻ cầm roi ngồi cao hơn nhiều.']] },
            { hunt: { loc: 'van_tien', name: 'Tiên Đạo Tặc', n: 4 }, say: [['narr', 'Đám đạo tặc được thuê để cướp bản khai. Trên người chúng có lệnh bài khắc chữ "Mạnh".']] },
            { talk: 'van_nguyet', loc: 'van_tien', say: [['van_nguyet', 'Mạnh... Tư Lục Tinh Quân Mạnh Chiêu. Một ngòi bút ở Lăng Tiêu. Giữ cái tên này, ngày nào ngươi bước lên điện thì sẽ cần.']] }
        ]
    },
    {
        id: 'ar_nk_4c', loc: 'phi_thang_tri', npc: 'tao_vo_uu', title: 'Quy Trình Của Tào Vô Ưu', needs: [11, 0], needsFlag: 'ar_nk_freed', reward: { hours: 18, goldRefs: 36 }, rep: { thien_dinh: 3 },
        intro: [['tao_vo_uu', 'Ân nhân! Thiên Đình xử ta phạt ba tháng bổng lộc vì "ghi sổ thiếu chính xác". Ta được về làm việc cũ. Ân nhân muốn gì cứ nói, ta có quy trình cho mọi việc.']],
        steps: [
            { hunt: { loc: 'phi_thang_tri', name: 'Giám Binh Thiên Đình', n: 4 }, say: [['narr', 'Giám binh mới ở Phi Thăng Trì cầm roi mới. Tiên nô mới xếp hàng. Mọi thứ đúng quy trình.']] },
            { talk: 'tao_vo_uu', loc: 'phi_thang_tri', say: [['tao_vo_uu', 'Phần của ân nhân đây, đúng phần trăm theo lệ. À, kẻ tên Ninh Khuyết treo cổ ngoài cổng mỏ hôm qua. Sổ ghi là "tự ý rời vị trí".']] }
        ]
    },

    /* Cống Khố Vạn Tiên: phi vụ trộm kho */
    {
        id: 'ar_kk_1', loc: 'hac_thi', npc: 'tieu_quy_that', title: 'Cần Một Người Đánh Được', needs: [11, 1], reward: { hours: 16, goldRefs: 30 },
        intro: [['tieu_quy_that', 'Ê, ê, người to xác! Ừ, ngươi đó! Ta cần một người đánh được, một người tính được, một người mở khóa. Mở khóa là ta. Tính là lão già kia. Đánh thì... ngươi trông đánh được.'], ['me', 'Mở khóa cái gì?'], ['tieu_quy_that', 'Cống Khố dưới Vạn Tiên Thành, nơi Thiên Đình cất mọi thứ thu từ hạ giới lên. Nói nhỏ thôi, tường ở Hắc Thị có tai, có tai thật, ta từng thấy một cái.']],
        steps: [
            { hunt: { loc: 'hac_thi', name: 'Kẻ Cướp Hắc Thị', n: 4 }, say: [['tieu_quy_that', 'Được! Đánh nhanh, không làm vỡ đồ của người qua đường. Đạt chuẩn!']] },
            { talk: 'tien_tam_tac', loc: 'hac_thi', say: [['tien_tam_tac', 'Ối giời, người quen! Ta lên đây bằng con đường mọi người phàm lên đây: xuống mỏ. Rồi ta đánh bạc với đốc công, thắng luôn tờ giấy chuộc thân. Trên trời cũng có người thích cược.']], sayIf: [{ flag: 'ar_dh_warned', say: [['tien_tam_tac', 'Ngươi! Kẻ báo tin làm ta chạy rơi dép! Thôi, chuyện cũ. Ta lên đây nhờ thắng bạc đốc công mỏ. Vụ này ta lo sổ sách, ngươi lo đánh, và ta sẽ đếm tiền trước mặt ngươi, cho ngươi yên tâm.']] }, { flag: 'ar_dh_drug', say: [['tien_tam_tac', 'Đồng bọn cũ! Vụ gói bột năm ấy là phi vụ đẹp nhất đời ta. Lên đây ta thắng bạc đốc công mỏ mà ra. Vụ này ngươi với ta lại chia đôi nhé, như xưa.']] }] }
        ]
    },
    {
        id: 'ar_kk_2', loc: 'hac_thi', npc: 'tieu_quy_that', title: 'Bản Đồ Cống Khố', needs: [11, 2], after: 'ar_kk_1', reward: { hours: 16, goldRefs: 30 },
        intro: [['tieu_quy_that', 'Kế hoạch có ba phần. Phần một: biết lính gác đi mấy bước. Phần hai: biết bọn khác cũng định cướp. Phần ba: ta sẽ nói sau, vì ta chưa nghĩ ra.']],
        steps: [
            { gather: { loc: 'van_tien', hours: 1, label: 'Đếm bước chân lính gác Cống Khố' }, say: [['narr', 'Lính gác đổi ca mỗi khi chuông Vạn Tiên đánh lần thứ tư. Có đúng mười hai nhịp thở mà cửa kho không ai nhìn.']] },
            { hunt: { loc: 'van_tien', name: 'Tiên Đạo Tặc', n: 4 }, say: [['narr', 'Một băng đạo tặc khác cũng đang dò Cống Khố. Tên cầm đầu có bản vẽ y hệt bản của Tiểu Quỷ Thất, chỉ thiếu một góc.']] },
            { talk: 'tieu_quy_that', loc: 'hac_thi', say: [['tieu_quy_that', 'Thiếu một góc? Góc đó ta vẽ thêm vào bản của ta. Vậy là có người bán bản đồ của ta cho người khác. Người biết bản đồ của ta chỉ có... ừm. Thôi, cứ làm tiếp.']] }
        ]
    },
    {
        id: 'ar_kk_3', loc: 'hac_thi', npc: 'tieu_quy_that', title: 'Đêm Thiên Hà Đổi Sao', needs: [11, 3], after: 'ar_kk_2', reward: { hours: 18, goldRefs: 34 },
        intro: [['tieu_quy_that', 'Đêm nay Thiên Hà đổi sao, cả thành ngẩng đầu nhìn trời. Không ai nhìn xuống đất. Dưới đất là nơi chúng ta làm việc.']],
        steps: [
            { hunt: { loc: 'thien_ha', name: 'Tinh Hồn', n: 4 }, say: [['narr', 'Tinh hồn bị dụ khỏi dòng sông sao, ánh sáng của chúng che mắt lính gác trên tường thành.']] },
            { boss: 'ar_kk_thu_linh', say: [['narr', 'Cống Khố Thủ Linh sụp xuống thành một đống đá khắc chữ "cống phẩm". Cửa kho mở ra: ngọc, đan, kiếm, và hàng vạn món đồ của người dưới hạ giới, gắn thẻ tên làng.']], sayIf: [{ flag: 'ar_kinh_sealed', say: [['narr', 'Cửa kho mở. Giữa muôn cống phẩm, ngươi thấy chiếc gương đồng có dấu niêm Thanh Vân. Con mắt thứ chín trên viền đã hé ra.']] }, { flag: 'ar_kinh_sold', say: [['narr', 'Cửa kho mở. Trên giá cao nhất, chiếc gương bọc lụa đen của thương hội Vân Long nằm đó, lụa đã mục mất một lớp.']] }, { flag: 'ar_kinh_kept', say: [['narr', 'Cửa kho mở. Chiếc gương bị thu từ tay ngươi ở Phi Thăng Đài nằm trên một cái bệ riêng. Nó nhận ra ngươi: con mắt thứ chín mở hẳn.']] }] },
            {
                talk: 'tieu_quy_that', loc: 'van_tien', choice: {
                    prompt: 'Tiểu Quỷ Thất thở hổn hển: "Có người trả giá chiếc gương đồng U Minh Kính đủ mua nửa Hắc Thị. Người mặc áo đỏ, nói giọng Âm Giới. Nhưng ngươi đánh được, ngươi chọn trước. Nhanh lên, mười hai nhịp thở hết rồi!"',
                    options: [
                        { text: 'Lấy gương, bán cho kẻ áo đỏ', flag: 'ar_kk_mirror_sold', rep: { tan_tu: 6, ma_tu: 4 }, reward: { goldRefs: 30 }, say: [['narr', 'Kẻ áo đỏ trả bằng những viên linh thạch còn ấm như vừa lấy ra từ cơ thể ai đó. Hắn ôm chiếc gương, cúi chào, rồi tan vào sương.']] },
                        { text: 'Lấy gương, giao cho Tán Tiên Minh giữ', flag: 'ar_kk_mirror_tantien', rep: { tan_tien: 8, tan_tu: -3 }, say: [['tieu_quy_that', 'Không bán?! Nửa Hắc Thị đó! ... Thôi được, ngươi đánh, ngươi quyết. Lần sau ta thuê người đánh kém hơn mà dễ bảo hơn.']] },
                        { text: 'Bỏ gương, lấy sổ cống phẩm để vạch tội Thiên Đình', flag: 'ar_kk_ledger', rep: { tan_tien: 4, thien_dinh: -8 }, reward: { lb: true }, say: [['narr', 'Cuốn sổ cống phẩm dày như viên gạch, ghi từng món thu từ từng làng. Lúc ngươi quay lưng, chiếc gương đã biến khỏi bệ. Trên bệ còn sót một sợi chỉ đỏ.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_kk_4', loc: 'hac_thi', npc: 'tieu_quy_that', title: 'Chia Phần', needs: [12, 0], after: 'ar_kk_3', reward: { hours: 18, goldRefs: 34 },
        intro: [['tieu_quy_that', 'Phần ba của kế hoạch đây: lão Tiền biến mất cùng cái rương chung. Ta đã bảo phần ba ta chưa nghĩ ra mà, lão nghĩ ra trước ta.']],
        steps: [
            { rescue: { loc: 'hac_thi', npc: 'tien_tam_tac', label: 'Lần theo đám cướp tìm Tiền Tam Tấc' }, say: [['narr', 'Tiền Tam Tấc bị chính những kẻ lão thuê trói ngược trên xà nhà, rương chung đã mất.']] },
            { talk: 'tien_tam_tac', loc: 'hac_thi', say: [['tien_tam_tac', 'Đừng nhìn ta thế. Ta cược rằng mình bán được bản đồ cho cả hai phe, rồi ôm rương mà đi. Ta tính sai một điều: bọn kia cũng biết tính.'], ['tieu_quy_that', 'Lão tính sai hai điều. Điều thứ hai là ta đã đổi rương từ hôm qua. Rương thật ở dưới gầm giường ta.'], ['tien_tam_tac', '... Tỷ lệ của cô đáng lẽ phải một ăn mười.']] },
            { talk: 'tieu_quy_that', loc: 'hac_thi', say: [['tieu_quy_that', 'Chia ba. Lão già cũng được phần, vì không có lão thì ta không biết ai là kẻ bán bản đồ. Ngươi thấy không, phi vụ nào cũng cần một kẻ phản bội đúng lúc.']] }
        ]
    },

    /* Muối Và Nước Ngọt (phần trên trời) */
    {
        id: 'ar_ly_4a', loc: 'hoa_long_tri', npc: 'ngao_lan', title: 'Nước Ngọt Ở Hóa Long Trì', needs: [13, 0], needsFlag: 'ar_ly_elope', reward: { hours: 18, goldRefs: 32, gear: ['armor', 2] }, rep: { yeu_toc: 3 },
        intro: [['ngao_lan', 'Ngươi lên tới đây rồi. Ta lên bằng đường Yêu Hà, một mình.'], ['ngao_lan', 'Nàng không phi thăng được, linh căn nàng chỉ đủ sống tới chín mươi tuổi. Chúng ta có bốn mươi năm bên một con suối nước ngọt. Đó là bốn mươi năm dài nhất của một con giao sống ngàn năm.'], ['ngao_lan', 'Ta muốn hóa thành rồng thật. Rồng sống được ở nước ngọt, và có thể về ngồi bên mộ nàng mà không chết khô.']],
        steps: [
            { hunt: { loc: 'hoa_long_tri', name: 'Bán Long', n: 5 }, say: [['narr', 'Bán long trong ao gầm gừ. Chúng cũng từng là giao, từng mơ cùng một giấc mơ, rồi mắc kẹt ở giữa.']] },
            { defend: { loc: 'hoa_long_tri', waves: 3, label: 'Canh cho Ngao Lân lột vảy', structure: 'pillar' }, say: [['narr', 'Từng chiếc vảy mặn rơi xuống ao. Vảy mới mọc ra trong như nước suối.']] },
            { talk: 'ngao_lan', loc: 'hoa_long_tri', say: [['ngao_lan', 'Thành rồi. Ta sẽ xuống dưới, tìm con suối ấy. Nước mặn và nước ngọt không trộn lẫn, mẫu hậu ta nói đúng. Chỉ là bà không biết một bên có thể tự đổi mình.']] }
        ]
    },
    {
        id: 'ar_ly_4c', loc: 'hoa_long_tri', npc: 'ngao_lan', title: 'Vảy Ngược', needs: [13, 0], needsFlag: 'ar_ly_told', reward: { hours: 18, goldRefs: 32, lb: true },
        intro: [['ngao_lan', 'Kẻ đưa ta về đáy biển. Ta nhận ra mùi của ngươi trước khi thấy mặt.'], ['ngao_lan', 'Đáy biển rất tối. Ta có trăm năm để nghĩ, và ta chỉ nghĩ một việc: nếu hôm ấy ngươi nói khác đi.']],
        steps: [
            { hunt: { loc: 'hoa_long_tri', name: 'Mãng Tướng', n: 4 }, say: [['narr', 'Mãng tướng là thuộc hạ Ngao Lân thu nhận trên đường lên trời. Chúng đánh không cần lệnh, như thể hiểu chủ mình.']] },
            { boss: 'ar_ly_ngao_lan', say: [['ngao_lan', 'Ta thua. Lại thua. Ở bờ biển năm ấy cũng vậy, ta thua nàng ba canh giờ mặc cả.'], ['ngao_lan', 'Đi đi. Ta không tha cho ngươi, chỉ là ta mệt rồi.']] }
        ]
    },

    /* Vụ Án Mười Hai Quả Trứng: hài, xử án ở đất Yêu */
    {
        id: 'ar_vt_1', loc: 'thanh_khau', npc: 'hoang_dai_nuong', title: 'Mười Hai Quả Trứng', needs: [13, 1], reward: { hours: 16, goldRefs: 30 },
        intro: [['hoang_dai_nuong', 'Trời đất ơi, có ai không! Mười hai quả trứng của ta, mười hai đứa con chưa nở, mất sạch trong một đêm! Thằng hồ ly nhà bên, ta biết là nó, mắt nó láo liên từ hồi mới mọc lông!'], ['bach_tam_vi', 'Thưa bà, xin đừng kết tội trước khi tòa mở. Bạch Tam Vĩ, thầy cãi Thanh Khâu. Thân chủ của ta, Hồ Tiểu Thất, vô tội. Ít nhất là tới khi có ai trả tiền cho ta để nói khác.']],
        steps: [
            { talk: 'bach_tam_vi', loc: 'thanh_khau', say: [['bach_tam_vi', 'Theo điều chín luật Thanh Khâu, mọi hồ ly đều có quyền nói dối một lần trước tòa mà không bị phạt. Thân chủ ta đã dùng quyền đó từ năm ngoái, nên lần này buộc phải nói thật. Thật đáng tiếc cho hắn.']] },
            { explore: { loc: 'thap_van_son', n: 3, label: 'Tìm dấu vết mười hai quả trứng', lore: ['Một mảnh vỏ trứng vàng nhạt mắc trên bụi gai, vỡ từ trong ra ngoài.', 'Mười hai vết chân nhỏ xíu in trên bùn, đi thành hàng không thẳng lắm.', 'Một chiếc lông tơ vàng dính trên tảng đá, bên cạnh là hạt thóc gặm dở.'] }, say: [['narr', 'Vỏ trứng vỡ từ trong ra. Không ai ăn trộm trứng mà lại đập nó từ bên trong.']] },
            { hunt: { loc: 'thap_van_son', name: 'Thụ Yêu', n: 3 }, say: [['narr', 'Thụ yêu chỉ chịu khai sau khi bị đánh gãy ba cành: đêm hôm ấy chúng thấy "mười hai cái chấm vàng chạy tung tăng về phía Yêu Đô".']] }
        ]
    },
    {
        id: 'ar_vt_2', loc: 'thanh_khau', npc: 'bach_tam_vi', title: 'Nhân Chứng Biết Bay', needs: [13, 2], after: 'ar_vt_1', reward: { hours: 16, goldRefs: 30 },
        intro: [['bach_tam_vi', 'Nhân chứng là cây? Tòa không nhận lời khai của cây, cây không tuyên thệ được vì không có tay để giơ. Ngươi tìm nhân chứng nào có tay, hoặc ít nhất là có cánh.']],
        steps: [
            { hunt: { loc: 'yeu_do', name: 'Yêu Đô Cấm Vệ', n: 3 }, say: [['narr', 'Cấm vệ Yêu Đô không cho người lạ vào chợ gia cầm. Sau khi họ nằm xuống, cửa chợ tự mở.']] },
            { gather: { loc: 'yeu_do', hours: 1, label: 'Hỏi chuyện mười hai con gà con ở chợ Yêu Đô' }, say: [['narr', 'Mười hai con gà con lông vàng đang ăn trộm thóc ở chợ Yêu Đô, cãi nhau xem ai là anh cả. Không con nào nhớ mẹ, vì chưa từng thấy mẹ.']] },
            { talk: 'bach_tam_vi', loc: 'thanh_khau', say: [['bach_tam_vi', 'Trứng tự nở rồi tự bỏ nhà đi?! Đây là vụ án hay nhất trăm năm qua. Ta sẽ không lấy tiền. Ta chỉ lấy danh. Danh thì đắt hơn tiền.']] }
        ]
    },
    {
        id: 'ar_vt_3', loc: 'thanh_khau', npc: 'bach_tam_vi', title: 'Phiên Xử Dưới Trăng', needs: [13, 3], after: 'ar_vt_2', reward: { hours: 18, goldRefs: 32 }, rep: { yeu_toc: 3 },
        intro: [['ho_hau', 'Hồ Hậu ta làm chủ tọa. Ai nói dối trước mặt ta thì nhớ rằng ta đã nghe chín trăm chín mươi chín lời nói dối hay hơn.']],
        steps: [
            {
                talk: 'bach_tam_vi', loc: 'thanh_khau', choice: {
                    prompt: 'Phiên tòa dưới trăng chật kín yêu tộc. Hoàng Đại Nương khóc, Hồ Tiểu Thất run, mười hai con gà con ngủ gục trong lồng. Bạch Tam Vĩ quay sang ngươi: "Nhân chứng chính, tòa đang chờ ngươi nói."',
                    options: [
                        { text: 'Nói thật: trứng tự nở, gà con tự chạy', flag: 'ar_vt_truth', rep: { yeu_toc: 6 }, reward: { lb: true }, say: [['hoang_dai_nuong', 'Con ta... con ta biết chạy rồi à? ... Trời đất ơi, chúng giống ta! Cái tính bỏ nhà đi là giống ta hồi trẻ!'], ['ho_hau', 'Tòa xử: không ai có tội. Hồ Tiểu Thất được xin lỗi bằng một bữa cơm chay.']] },
                        { text: 'Bênh hồ ly, nhưng giấu chuyện gà con', flag: 'ar_vt_fox', rep: { yeu_toc: 2, tan_tu: 2 }, reward: { goldRefs: 15 }, say: [['bach_tam_vi', 'Thắng kiện! Thân chủ ta vô tội, và ta được tiếng. Còn gà con thì... ừm, chúng sẽ tự về khi đói. Gà con nào chẳng thế.']] },
                        { text: 'Bênh bà gà, đổ tội cho hồ ly', flag: 'ar_vt_hen', rep: { yeu_toc: -3 }, reward: { goldRefs: 15 }, say: [['ho_hau', 'Tòa xử hồ ly đền mười hai quả trứng. Hắn sẽ phải đi mua trứng ở chợ Yêu Đô.'], ['narr', 'Hôm sau Hồ Tiểu Thất đi chợ Yêu Đô và trở về với mười hai con gà con lông vàng. Cả Thanh Khâu cười suốt một mùa trăng.']] }
                    ]
                }
            }
        ]
    },

    /* Hôn Ước Côn Luân, Kim Ngao: chính trị, tình cảm, hài */
    {
        id: 'ar_ho_1', loc: 'xien_giao', npc: 'tham_ngoc_hanh', title: 'Tờ Hôn Thư Không Ai Muốn', needs: [14, 2], reward: { hours: 18, goldRefs: 36 },
        intro: [['tham_ngoc_hanh', 'Tại hạ Thẩm Ngọc Hành, môn hạ Xiển Giáo. Hai giáo nghị hòa bằng một cuộc hôn nhân, và tại hạ bị chọn. Theo lễ, tại hạ phải vui. Tại hạ đã cố vui cả buổi sáng, không thành.'], ['tham_ngoc_hanh', 'Người kia là Cơ Linh Tê của Tiệt Giáo. Nghe nói nàng từng chém gãy cột cổng vì cột đứng sai chỗ. Xin người giúp tại hạ phá hôn ước này, một cách hợp lễ.']],
        steps: [
            { hunt: { loc: 'xien_giao', name: 'Xiển Giáo Môn Nhân', n: 3 }, say: [['tham_ngoc_hanh', 'Họ tưởng người là đối thủ tỉ thí rể. Thua hết rồi. Theo lễ, giờ người là kẻ có quyền đi hỏi chuyện bên kia.']] },
            { talk: 'co_linh_te', loc: 'tiet_giao', say: [['co_linh_te', 'Ha! Gã Côn Luân cứng như cây gậy ấy nhờ ngươi phá hôn ước? Hay lắm, ta cũng định thế! Ta thách hắn đấu, ai thua thì người đó phải đi xin hủy hôn. Ngươi đưa thư thách đấu giúp ta.']] }
        ]
    },
    {
        id: 'ar_ho_2', loc: 'tiet_giao', npc: 'co_linh_te', title: 'Sính Lễ Bằng Kiếm', needs: [14, 3], after: 'ar_ho_1', reward: { hours: 18, goldRefs: 36 },
        intro: [['co_linh_te', 'Gã ấy nhận thách đấu! Viết thư trả lời dài ba trang, toàn lễ với nghĩa. Trang cuối có một câu: "Mong cô nương đừng nhường." Lạ thật, ta đọc câu đó ba lần.']],
        steps: [
            { hunt: { loc: 'tiet_giao', name: 'Tiệt Giáo Ngoại Môn', n: 4 }, say: [['narr', 'Ngoại môn Tiệt Giáo kéo đến xem, rồi kéo nhau đánh vì cá cược sai bên. Ngươi dọn sạch khán đài.']] },
            { puzzle: { loc: 'oa_giao', mode: 'riddle', label: 'Xin quẻ cho trận đấu ở Nữ Oa Miếu', q: 'Hai nắm đất đặt cạnh nhau qua một mùa mưa thì thành gì?', options: ['Hai vũng bùn', 'Một nắm đất', 'Một bức tường'], answer: 1 }, say: [['narr', 'Quẻ ra hai chữ "đồng tâm". Cả hai người xin quẻ đều đỏ mặt và bảo quẻ sai.']] },
            { talk: 'thai_van', loc: 'oa_giao', say: [['thai_van', 'Quẻ ở miếu này chưa sai bao giờ, chỉ có người đọc sai. Nương Nương nặn người từ đất, hai nắm đất để gần nhau lâu thì tự dính lại, có gì lạ.']] },
            { talk: 'tham_ngoc_hanh', loc: 'xien_giao', say: [['tham_ngoc_hanh', 'Trận đấu hòa. Ba trăm chiêu, không ai nhường. Theo lễ, hòa thì không ai phải xin hủy hôn. Tại hạ... không biết vì sao lại thở phào.']] }
        ]
    },
    {
        id: 'ar_ho_3', loc: 'tiet_giao', npc: 'co_linh_te', title: 'Hai Kẻ Ghét Nhau Đúng Cách', needs: [15, 1], after: 'ar_ho_2', reward: { hours: 20, goldRefs: 40 },
        intro: [['co_linh_te', 'Có chuyện rồi. Sư thúc ta bảo hôn ước này chỉ là cái cớ để cài người vào Côn Luân dò thám. Bên kia chắc cũng thế. Ta với gã ấy chỉ là hai con cờ.'], ['co_linh_te', 'Mà con cờ thì có quyền gì đâu, đúng không? Sao ta lại tức thế này?']],
        steps: [
            { hunt: { loc: 'xien_giao', name: 'Xiển Giáo Môn Nhân', n: 4 }, say: [['narr', 'Mấy môn nhân Xiển Giáo mang thư mật về Côn Luân: danh sách những gì "tân nương" phải dò được. Bên Tiệt Giáo chắc chắn cũng có một tờ y hệt.']] },
            {
                talk: 'co_linh_te', loc: 'tiet_giao', choice: {
                    prompt: 'Cơ Linh Tê và Thẩm Ngọc Hành đứng hai bên ngươi, không ai nhìn ai. Hai tờ thư mật nằm trên bàn. Hai giáo đang chờ một tiệc cưới, hoặc một cái cớ.',
                    options: [
                        { text: 'Giúp họ cưới thật, mặc kệ hai giáo', flag: 'ar_ho_wed', rep: { huyen_mon: 6 }, say: [['tham_ngoc_hanh', 'Theo lễ, phải có ba lần dạm hỏi. Tại hạ xin dùng cả ba lần ngay bây giờ.'], ['co_linh_te', 'Một lần là đủ, đồ ngốc. Ừ.']] },
                        { text: 'Phá hôn ước như họ nhờ ban đầu', flag: 'ar_ho_broken', rep: { huyen_mon: -2, tan_tu: 3 }, say: [['narr', 'Hôn ước bị hủy, hai giáo giữ được thể diện. Thẩm Ngọc Hành về Côn Luân, Cơ Linh Tê về Kim Ngao. Không ai nói lời tạm biệt, vì theo lễ thì không cần.']] },
                        { text: 'Công bố hai tờ thư mật cho cả Tiên Giới', flag: 'ar_ho_plot', rep: { huyen_mon: -6, tan_tien: 6 }, reward: { goldRefs: 20 }, say: [['narr', 'Thư mật dán khắp Vạn Tiên Thành. Hai giáo mất mặt, nghị hòa đổ vỡ. Đêm ấy có người thấy một nam một nữ ngồi chung trên mái miếu Nữ Oa, cãi nhau rất to, không ai chịu về.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_ho_4a', loc: 'xien_giao', npc: 'tham_ngoc_hanh', title: 'Tiệc Cưới Giữa Hai Bờ', needs: [16, 1], needsFlag: 'ar_ho_wed', reward: { hours: 22, goldRefs: 44, gear: ['ring', 3] }, rep: { huyen_mon: 3 },
        intro: [['tham_ngoc_hanh', 'Không giáo nào chịu tổ chức. Nên chúng ta tổ chức ở miếu Nữ Oa, chỗ không thuộc về ai. Người làm chủ hôn nhé. Theo lễ, chủ hôn phải là người không sợ cả hai bên.']],
        steps: [
            { gather: { loc: 'oa_giao', hours: 2, label: 'Bày tiệc cưới ở Nữ Oa Miếu' }, say: [['narr', 'Khách đến từ cả hai giáo, lén lút, ai cũng tự nhận là "chỉ đi ngang qua". Cuối tiệc, ngoại môn hai bên uống chung một vò rượu.']] },
            { talk: 'co_linh_te', loc: 'oa_giao', say: [['co_linh_te', 'Ngươi biết không, hắn viết thơ tặng ta. Dở tệ. Ta giữ cả. Mai ta sẽ dạy hắn chém gãy cột cổng, đó là quà cưới của ta.']] }
        ]
    },
    {
        id: 'ar_ho_4b', loc: 'tiet_giao', npc: 'co_linh_te', title: 'Thư Không Gửi', needs: [16, 1], anyFlag: ['ar_ho_broken', 'ar_ho_plot'], reward: { hours: 20, goldRefs: 40 },
        intro: [['co_linh_te', 'Ta viết một lá thư. Rồi xé. Viết lá nữa. Ngươi đưa giúp ta, nhưng đừng để ta biết là ngươi đã đưa.']],
        steps: [
            { talk: 'tham_ngoc_hanh', loc: 'xien_giao', say: [['tham_ngoc_hanh', 'Thư của nàng chỉ có một câu: "Lần sau đấu tiếp." Theo lễ, tại hạ phải từ chối. Tại hạ sẽ đến.']] },
            { talk: 'co_linh_te', loc: 'tiet_giao', say: [['co_linh_te', 'Hắn bảo sẽ đến? ... Thì đến. Ta có cần ngươi kể chuyện đó cho ta đâu. Kể lại lần nữa xem nào.']] }
        ]
    },

    /* Chiếu Giả Lăng Tiêu: âm mưu triều đình */
    {
        id: 'ar_cg_1', loc: 'lang_tieu', npc: 'manh_chieu', title: 'Một Nét Mực Thừa', needs: [15, 0], reward: { hours: 20, goldRefs: 40 },
        intro: [['narr', 'Trong đống thư xin hàng gửi ra từ Lăng Tiêu có một phong viết bằng mực rất đẹp, mời riêng ngươi, kèm thẻ qua cửa Tư Lục phủ.'], ['manh_chieu', 'A, vị Tiên Quan phản triều nổi danh. Kẻ hèn là Mạnh Chiêu, giữ bút Tư Lục phủ. Bút thì không theo phe nào, bút chỉ theo người còn mực.'], ['manh_chieu', 'Đêm ngài mở cổng Nam, có một đạo chiếu điều quân mà bệ hạ chưa từng phê, mực đẹp như lụa, ấn thật như vàng. Kẻ hèn xin ngài tra giúp ai đã viết nó.']],
        flagIntro: [
            { flag: 'ar_nk_testify', intro: [['narr', 'Trước khi ngươi bước vào Tư Lục phủ, một tiểu lại dúi vào tay ngươi mảnh giấy, nét chữ run run của Tào Vô Ưu: "Kẻ viết chiếu giả chính là kẻ sẽ nhờ ngài tìm kẻ viết chiếu giả."'], ['manh_chieu', 'A, vị Tiên Quan phản triều nổi danh. Kẻ hèn là Mạnh Chiêu, giữ bút Tư Lục phủ. Đêm ngài mở cổng Nam có một đạo chiếu giả, kẻ hèn xin ngài tra giúp.']] },
            { flag: 'ar_bt_surrender', intro: [['manh_chieu', 'Ồ, người đã nộp túi thư lậu ở Phi Thăng Trì! Tư Lục phủ vẫn nhớ, dù nay ngài đứng bên kia thành. Đêm ngài mở cổng Nam có một đạo chiếu điều quân không rõ gốc gác, kẻ hèn chỉ dám nhờ người từng giúp mình.']] }
        ],
        steps: [
            { gather: { loc: 'lang_tieu', hours: 2, label: 'Đối chiếu ấn tín trong Tư Lục phủ' }, say: [['narr', 'Ấn trên chiếu giả là ấn thật. Chỉ ba người được giữ ấn ấy một canh giờ mỗi ngày. Một trong ba là Mạnh Chiêu.']] },
            { talk: 'hoac_uy', loc: 'nam_thien_mon', say: [['hoac_uy', 'Cổng này ta thua ngươi, ta nhận. Hôm nay treo giáo, nói chuyện cái chiếu.'], ['hoac_uy', 'Chiếu đến, quân đi. Ta không đọc kỹ. Lính đọc kỹ thì trận đã thua.'], ['hoac_uy', 'Nhưng chiếu ấy điều ba ngàn thiên binh rời Nam Thiên Môn đúng đêm ngươi mở cổng. Không phải ngươi viết, ta nhìn mặt là biết. Vậy trong triều có kẻ cũng muốn cửa trống.']] },
            { hunt: { loc: 'nam_thien_mon', name: 'Thiên Binh', n: 4 }, say: [['narr', 'Đám thiên binh điều đi theo chiếu giả không về với Hoắc Uy, cũng không ra hàng. Chúng canh một cửa ngách dẫn thẳng tới Tư Lục phủ.']] }
        ]
    },
    {
        id: 'ar_cg_2', loc: 'lang_tieu', npc: 'manh_chieu', title: 'Yến Bàn Đào', needs: [15, 1], after: 'ar_cg_1', reward: { hours: 20, goldRefs: 40 },
        intro: [['manh_chieu', 'Yến bàn đào ở Dao Trì vẫn mở. Thánh Mẫu bảo ai muốn đánh nhau thì ra ngoài mà đánh, nên hai phe đều tới. Ngài cũng tới, giữ mắt ở chén rượu. Ở Lăng Tiêu người ta không giết nhau bằng kiếm, mà bằng chỗ ngồi và chén rượu.']],
        steps: [
            { hunt: { loc: 'dao_tri', name: 'Dao Trì Hộ Vệ', n: 4 }, say: [['narr', 'Mấy hộ vệ Dao Trì bị mua chuộc đổi chỗ ngồi trong yến tiệc. Chỗ của Hoắc Uy bị dời sát cột, nơi có một lỗ thông gió nhỏ.']] },
            { hidden: { loc: 'dao_tri', label: 'Tìm nơi khói bạc rò vào yến tiệc', clue: 'Lỗ thông gió sau cột thứ ba, nơi mùi rượu đào nhạt nhất.' }, say: [['narr', 'Rượu không độc. Lỗ thông gió mới có độc: một sợi khói bạc dẫn từ bếp, đủ làm người ngồi đó nói mê một đêm. Kẻ nói mê ở yến tiệc thì sáng hôm sau mất chức.']] },
            { talk: 'manh_chieu', loc: 'lang_tieu', say: [['manh_chieu', 'Khói bạc ư? Thật đáng sợ. Ngài thật tinh tường. Kẻ hèn sẽ ghi công ngài vào sổ, bằng loại mực tốt nhất.'], ['narr', 'Hắn mỉm cười, bàn tay giấu trong tay áo rộng, nhưng đầu ngón tay có vết mực bạc.']] }
        ]
    },
    {
        id: 'ar_cg_3', loc: 'nam_thien_mon', npc: 'hoac_uy', title: 'Ai Cầm Bút', needs: [15, 2], after: 'ar_cg_2', reward: { hours: 22, goldRefs: 44 },
        intro: [['hoac_uy', 'Ta biết là hắn. Ngươi cũng biết. Nhưng Lăng Tiêu không xử theo cái biết, mà theo cái ghi. Hắn giữ bút, và hắn đang đợi ngai trống. Ngươi muốn làm gì thì làm nhanh.']],
        steps: [
            {
                talk: 'hoac_uy', loc: 'nam_thien_mon', choice: {
                    prompt: 'Trong tay ngươi là chiếu giả, vết mực bạc, và lời khai của hộ vệ Dao Trì. Mạnh Chiêu gửi kèm một tấm thiếp: "Một chỗ trong Tư Lục phủ đang trống. Người đứng cạnh ngòi bút thì không bao giờ bị viết sai."',
                    options: [
                        { text: 'Nhận chỗ trong Tư Lục phủ, đứng về phe Mạnh Chiêu', flag: 'ar_cg_manh', rep: { thien_dinh: 10, tan_tien: -6 }, reward: { goldRefs: 25 }, say: [['manh_chieu', 'Người hiểu chuyện! Lăng Tiêu sắp có nhiều ghế trống. Người hiểu chuyện thì nên ngồi trước khi nhạc dừng.']] },
                        { text: 'Đưa chứng cứ cho Thái Bạch Tinh Quân', flag: 'ar_cg_exposed', next: 'exposed', rep: { tan_tien: 5, thien_dinh: -2 } },
                        { text: 'Giữ chứng cứ, để Mạnh Chiêu nợ mình', flag: 'ar_cg_leverage', rep: { tan_tu: 4 }, reward: { lb: true }, say: [['manh_chieu', 'Ngài giữ thì kẻ hèn không dám để ngài mất. Thật là một mối quan hệ... bền chặt.']] }
                    ]
                }
            }
        ],
        branches: {
            exposed: {
                tag: 'Vạch mặt', then: [
                    { boss: 'ar_cg_kim_giap', say: [['narr', 'Kim giáp vệ của Mạnh phủ chặn đường ngươi tới Lăng Tiêu. Chúng ngã xuống, trong tay áo đội trưởng có tờ lệnh do chính Mạnh Chiêu viết.']] },
                    { talk: 'thai_bach', loc: 'lang_tieu', say: [['thai_bach', 'Mạnh Chiêu bị giáng xuống giữ kho mực ở Tây Thiên Môn. Lăng Tiêu không giết người viết, chỉ lấy bút. Với hắn thế còn đau hơn.']] }
                ]
            }
        }
    },
    {
        id: 'ar_cg_4a', loc: 'lang_tieu', npc: 'manh_chieu', title: 'Cái Giá Của Chiếc Ghế', needs: [16, 0], needsFlag: 'ar_cg_manh', reward: { hours: 22, goldRefs: 50, gear: ['helm', 3] }, rep: { thien_dinh: 4, tan_tien: -4 },
        intro: [['manh_chieu', 'Ngai Lăng Tiêu trống. Những người viết sẽ quyết ai ngồi. Chỉ còn một người không chịu đọc: Hoắc Uy. Lính thì không cần đọc, nhưng lính có giáo. Ngài hiểu ý kẻ hèn chứ?']],
        steps: [
            { hunt: { loc: 'nam_thien_mon', name: 'Cự Linh Thần', n: 3 }, say: [['narr', 'Cự linh thần của Hoắc Uy chặn cửa, không cần lệnh, như những bức tường biết đứng dậy.']] },
            { boss: 'ar_cg_hoac', say: [['hoac_uy', 'Ta biết sẽ có ngày này. Ta chỉ không biết là ngươi. Lính chết vì không đọc kỹ... ta đã nói rồi mà.'], ['narr', 'Tư Lục phủ ghi: "Thống lĩnh Hoắc Uy tử trận khi truy bắt phản tặc." Mực bạc, rất đẹp.']] }
        ]
    },
    {
        id: 'ar_cg_4b', loc: 'nam_thien_mon', npc: 'hoac_uy', title: 'Gió Bắc Thiên Môn', needs: [16, 0], needsFlag: 'ar_cg_exposed', reward: { hours: 22, goldRefs: 44, gear: ['armor', 3] }, rep: { thien_dinh: 3 },
        intro: [['hoac_uy', 'Mạnh Chiêu đi rồi, nhưng người của hắn còn ở Bắc Thiên Môn. Họ không có bút, chỉ có kiếm. Việc này thì ta hiểu.']],
        steps: [
            { capture: { loc: 'bac_thien_mon', points: 3, label: 'Chiếm lại ba trạm gác Bắc Thiên Môn' }, say: [['narr', 'Những thiên binh trung thành với Mạnh phủ đánh như người không biết mình đang giữ gì. Có lẽ chúng chưa bao giờ biết.']] },
            { talk: 'hoac_uy', loc: 'nam_thien_mon', say: [['hoac_uy', 'Ta mời ngươi một chén. Không phải ở yến tiệc. Ở đây, trên tường thành, chỗ không có lỗ thông gió.']] }
        ]
    },
    {
        id: 'ar_cg_4c', loc: 'lang_tieu', npc: 'manh_chieu', title: 'Nợ Mực', needs: [16, 0], needsFlag: 'ar_cg_leverage', reward: { hours: 22, goldRefs: 60 }, rep: { tan_tu: 3 },
        intro: [['manh_chieu', 'Ngài đến đòi nợ? Kẻ hèn trả bằng thứ quý nhất ở Lăng Tiêu: tên của những người sắp bị viết sai.']],
        steps: [
            { gather: { loc: 'lang_tieu', hours: 2, label: 'Chép danh sách Mạnh Chiêu đưa' }, say: [['narr', 'Danh sách có ba mươi tên. Tên thứ mười bảy là Hoắc Uy. Tên cuối cùng, mực còn ướt, là tên ngươi.']] },
            { talk: 'manh_chieu', loc: 'lang_tieu', say: [['manh_chieu', 'Tên cuối là để ngài yên tâm: kẻ hèn biết mình viết gì. Chúng ta giữ chuôi dao của nhau, như thế mới là tri kỷ ở Lăng Tiêu.']] }
        ]
    },

    /* Ngày Thứ Ba Ngàn: vòng lặp, ảo cảnh */
    {
        id: 'ar_vl_1', loc: 'thai_ho', npc: 'thu_linh_tri', title: 'Trang Sách Lặp Lại', needs: [16, 1], reward: { hours: 20, goldRefs: 40 },
        intro: [['thu_linh_tri', '(Chú thích số một: người này đến lần thứ nhất.) Chào. Ta là linh của cuốn "Một Ngày Ở Thái Hư". Sách chỉ có một ngày, nên ta sống mãi một ngày.'], ['thu_linh_tri', 'Ai đọc tới trang cuối cũng bị kéo vào. Ngươi vừa lật trang cuối. Đừng xin lỗi, ai cũng lật.']],
        steps: [
            { hunt: { loc: 'thai_ho', name: 'Thư Linh', n: 4 }, say: [['narr', 'Bốn thư linh. Con thứ ba né sang trái trước khi ngươi vung tay.']] },
            { talk: 'thu_linh_tri', loc: 'thai_ho', say: [['thu_linh_tri', '(Chú thích số hai: người này chưa nhận ra.) Hết ngày rồi. Ngủ ngon. Mai sẽ là hôm nay.']] }
        ]
    },
    {
        id: 'ar_vl_2', loc: 'thai_ho', npc: 'thu_linh_tri', title: 'Lại Là Hôm Nay', needs: [16, 2], after: 'ar_vl_1', reward: { hours: 20, goldRefs: 40 },
        intro: [['thu_linh_tri', '(Chú thích số ba ngàn lẻ một: người này đến lần thứ... ta thôi đếm rồi.) Chào. Ta là linh của cuốn... ngươi biết rồi à? Tốt, bỏ qua đoạn giới thiệu.']],
        steps: [
            { hunt: { loc: 'thai_ho', name: 'Thư Linh', n: 4 }, say: [['narr', 'Lại bốn thư linh. Lần này ngươi chém sang trái trước. Con thứ ba khựng lại, như một diễn viên quên lời.']] },
            { explore: { loc: 'thai_ho', n: 3, label: 'Tìm những điều khác hôm qua', lore: ['Kệ thứ ba: cuốn sách mở ở trang bốn mươi, hôm qua mở ở trang ba mươi chín.', 'Bậc thang thứ mười: một vết mực mới, hình dấu chân của ngươi, đi ngược chiều.', 'Kệ thứ chín: một cuốn sách mỗi ngày dày thêm một trang. Trang mới nhất viết về ngươi.'] }, say: [['narr', 'Mọi thứ giống hệt, trừ ba chỗ nhỏ. Ba chỗ ấy đều là dấu vết của chính ngươi từ những ngày trước.']] },
            { talk: 'thu_linh_tri', loc: 'thai_ho', say: [['thu_linh_tri', '(Chú thích: người này đã thấy kệ thứ chín.) Cuốn đó là người viết ra ta. Không, người viết đã chết. Cuốn đó là thứ người viết để lại khi không viết nổi kết thúc.']] }
        ]
    },
    {
        id: 'ar_vl_3', loc: 'thai_ho', npc: 'thu_linh_tri', title: 'Chú Thích Số Không', needs: [16, 3], after: 'ar_vl_2', reward: { hours: 22, goldRefs: 44 },
        intro: [['thu_linh_tri', 'Có ba cách ra khỏi một cuốn sách. Đốt nó. Viết hết nó. Hoặc... cách thứ ba ta không nhớ, có lẽ bị xé mất.']],
        steps: [
            { hunt: { loc: 'tru_tien', name: 'Tiên Kiếm Linh', n: 4 }, say: [['narr', 'Trên Tru Tiên Đài, kiếm linh cắt rơi một trang giấy bay từ Thư Các sang. Trang ấy chỉ có một câu: "Không làm gì cũng là một cách làm."']] },
            { puzzle: { loc: 'thai_ho', mode: 'riddle', label: 'Đáp câu đố ở trang cuối', q: 'Thứ gì ai cũng chờ, luôn sắp đến, mà chưa ai gặp bao giờ?', options: ['Ngày mai', 'Cái chết', 'Thư nhà'], answer: 0 }, say: [['thu_linh_tri', '(Chú thích: người này trả lời đúng.) Ngày mai. Ta chưa gặp nó lần nào.']] },
            {
                talk: 'thu_linh_tri', loc: 'thai_ho', choice: {
                    prompt: 'Thư Linh Trĩ đưa ngươi ba thứ: một mồi lửa, một cây bút, và một cái ghế. "(Chú thích số không: người này phải chọn.)"',
                    options: [
                        { text: 'Đốt cuốn sách', flag: 'ar_vl_burn', next: 'burn', rep: { huyen_mon: -2 } },
                        { text: 'Viết trang kết thúc', flag: 'ar_vl_write', reward: { statBless: 0.02 }, say: [['narr', 'Ngươi viết: "Hết ngày, hắn bước ra cửa, và hôm sau là ngày mai." Mực khô. Thư Linh Trĩ bước ra khỏi trang giấy, chân chạm sàn gỗ lần đầu.'], ['thu_linh_tri', '(Chú thích cuối cùng: ...) Ơ. Không còn chú thích nào nữa. Lạ thật.']] },
                        { text: 'Ngồi xuống ghế, không làm gì tới hết ngày', flag: 'ar_vl_wait', rep: { huyen_mon: 6 }, reward: { hours: 12 }, say: [['narr', 'Ngươi ngồi. Ngày trôi. Thư linh đi ngang, không ai đánh ai. Khi chuông tối điểm, ngươi vẫn ngồi đó, và cánh cửa tự mở, vì không còn ai cần nó đóng.']] }
                    ]
                }
            }
        ],
        branches: {
            burn: {
                tag: 'Đốt sách', then: [
                    { boss: 'ar_vl_tac_gia', say: [['narr', 'Từ ngọn lửa bước ra bóng người viết sách, tay vẫn cầm bút, mặt đầy chữ gạch xóa. Hắn đánh như người giữ bản thảo cuối cùng.'], ['narr', 'Khi bóng ấy tan, cuốn sách thành tro. Thư Linh Trĩ cũng thành tro, nhưng là tro của một trang đã được đọc xong.']] }
                ]
            }
        }
    },
    {
        id: 'ar_vl_4', loc: 'thai_ho', npc: 'thu_linh_tri', title: 'Ngày Mai', needs: [17, 0], after: 'ar_vl_3', blockFlag: 'ar_vl_burn', reward: { hours: 22, goldRefs: 44, lb: true },
        intro: [['thu_linh_tri', 'Hôm nay là ngày mai! Ta không quen. Ngươi dẫn ta đi một vòng, xem ngày mai trông thế nào?']],
        steps: [
            { escort: { loc: 'tru_tien', npc: 'thu_linh_tri', label: 'Dẫn Thư Linh Trĩ đi xem ngày mai' }, say: [['thu_linh_tri', 'Kiếm linh này không né sang trái! Chúng làm điều mới! Thật đáng sợ, và thật hay.']] },
            { talk: 'thu_linh_tri', loc: 'thai_ho', say: [['thu_linh_tri', 'Ta sẽ ở lại Thư Các, nhưng ở ngoài sách. Làm người đọc. Ngươi đến thì ta kể chuyện, mỗi lần một chuyện khác.']], sayIf: [{ flag: 'ar_vl_wait', say: [['thu_linh_tri', 'Cách thứ ba là ngồi yên. Ta hiểu rồi: cuốn sách chỉ lặp lại vì ai vào cũng cố sửa nó. Ở lại đọc với ta một trang nữa nhé, không làm gì cả.']] }] }
        ]
    }
];

/* ----- Âm Giới ----- */
const ARC_QUESTS_AM = [
    /* Bảy Kiếp Một Cây Cầu: ký ức luân hồi */
    {
        id: 'ar_bk_1', loc: 'nai_ha', npc: 'lam_to_to', title: 'Người Không Uống Canh', needs: [12, 1], reward: { hours: 18, goldRefs: 36 },
        intro: [['lam_to_to', 'Đừng đẩy ta. Ta không đi. Ta đứng đây đã sáu mùa sen nở bên Vong Xuyên, đứng thêm cũng được.'], ['lam_to_to', 'Uống canh là quên. Ta đã quên sáu lần rồi, và cả sáu lần ta đều tìm lại được chàng. Lần thứ bảy, chàng không đến cầu.']],
        steps: [
            { defend: { loc: 'nai_ha', waves: 3, label: 'Giữ chỗ đứng của Lâm Tố Tố trên cầu', foes: [{ name: 'Quỷ Sai Nại Hà', kind: 'human' }] }, say: [['narr', 'Quỷ sai rút lui, xích sắt kéo lê trên cầu. Một tên lầm bầm: "Sổ ghi nàng phải đi từ sáu năm trước. Sổ sai, hay nàng sai?"']] },
            { talk: 'manh_ba', loc: 'manh_ba', say: [['manh_ba', 'Con bé ấy à? Bát canh của nó ta giữ nóng sáu năm rồi. Lửa này không tắt được, nó cũng không chịu uống. Hai thứ cứng đầu ngồi chờ nhau.']] },
            { talk: 'lam_to_to', loc: 'nai_ha', say: [['lam_to_to', 'Kiếp đầu ta là thợ dệt, chàng là người chăn vịt. Kiếp thứ hai ta là sư cô, chàng là kẻ trộm chuông chùa. Kiếp nào cũng không hợp nhau, kiếp nào cũng gặp.']] }
        ]
    },
    {
        id: 'ar_bk_2', loc: 'nai_ha', npc: 'lam_to_to', title: 'Vọng Hương Đài', needs: [12, 3], after: 'ar_bk_1', reward: { hours: 18, goldRefs: 36 },
        intro: [['lam_to_to', 'Trên Vọng Hương Đài nhìn được về dương gian, nhìn được cả những kiếp đã qua nếu đứng đủ lâu. Ngươi đứng với ta. Một mình ta sợ mình khóc rơi xuống đài.']],
        steps: [
            { hunt: { loc: 'vong_huong', name: 'Oan Hồn', n: 4 }, say: [['narr', 'Oan hồn trên đài bám lấy mọi người đứng nhìn. Chúng ghen với những kẻ còn có nơi để nhìn về.']] },
            { gather: { loc: 'vong_huong', hours: 1, label: 'Đứng nhìn về bảy kiếp cùng Lâm Tố Tố' }, say: [['narr', 'Kiếp thứ sáu: một làng chài, một người đàn ông tên Ninh Viễn, một cái giỏ tre đan dở. Chàng đi tìm tiên duyên, nói ba năm sẽ về. Lâm Tố Tố đan nốt cái giỏ, đợi đến hết đời.']] },
            { talk: 'lam_to_to', loc: 'nai_ha', say: [['lam_to_to', 'Chàng phi thăng rồi. Người phi thăng thì hồn không xuống cầu này nữa, họ bảo vậy. Nhưng chàng hứa ba năm.']], sayIf: [{ flag: 'done:ar_nk_1', say: [['lam_to_to', 'Ninh Viễn. Ngươi biết cái tên đó? Chàng có một đứa em trai hay đếm ngón tay... Ngươi đã gặp nó trên trời? Vậy chàng đâu?']] }] }
        ]
    },
    {
        id: 'ar_bk_3', loc: 'nai_ha', npc: 'lam_to_to', title: 'Hồn Dưới Mỏ', needs: [13, 1], after: 'ar_bk_2', reward: { hours: 20, goldRefs: 40 },
        intro: [['lam_to_to', 'Có một hồn ma đi qua cầu, mang mùi bụi quặng, bảo trên trời có những cái mỏ mà người chết không được về. Ngươi lên đó tìm chàng giúp ta.']],
        steps: [
            { hunt: { loc: 'tien_khoang', name: 'Khoáng Thi', n: 5 }, say: [['narr', 'Giữa đám khoáng thi có một bóng không đánh trả. Áo vá vai trái, tay ôm một cái giỏ tre đan dở bằng dây quặng.']] },
            { gather: { loc: 'tien_khoang', hours: 1, label: 'Gọi tên Ninh Viễn dưới hầm mỏ' }, say: [['narr', 'Cái bóng ngẩng đầu khi nghe tên mình. Nó nói rất chậm: "Ba năm. Ta tính sai. Ở đây một ngày dài như một kiếp."']] },
            {
                talk: 'lam_to_to', loc: 'nai_ha', choice: {
                    prompt: 'Hồn Ninh Viễn đi theo ngươi xuống cầu, đứng cách Lâm Tố Tố mười bước, không dám bước tiếp. Mạnh Bà bưng hai bát canh đứng chờ. Lâm Tố Tố hỏi ngươi: "Ta nên làm gì?"',
                    options: [
                        { text: 'Cùng uống canh, đầu thai chung một kiếp', flag: 'ar_bk_together', rep: { am_ty: 8 }, say: [['lam_to_to', 'Quên thì quên. Kiếp nào ta cũng tìm được chàng, kiếp sau cũng thế.'], ['narr', 'Hai bát canh cạn. Hai cái bóng bước qua cầu, nắm tay mà không biết vì sao mình nắm.']] },
                        { text: 'Giữ ký ức, đầu thai một mình', flag: 'ar_bk_remember', rep: { am_ty: -5 }, reward: { statBless: 0.01 }, say: [['lam_to_to', 'Ta sẽ nhớ. Ta sẽ là người tìm, chàng cứ quên đi. Bảy kiếp chàng tìm ta, kiếp này đến lượt ta.']] },
                        { text: 'Ở lại làm người dẫn hồn trên cầu', flag: 'ar_bk_stay', rep: { am_ty: 4 }, say: [['lam_to_to', 'Ta ở lại. Chàng đi trước. Ta đợi bên cầu, hồn nào lạc đường thì ta dẫn. Đợi lâu ta quen rồi.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_bk_4a', loc: 'tien_khoang', npc: 'ninh_khuyet', title: 'Tin Từ Cầu Nại Hà', needs: [14, 0], needsFlag: 'ar_bk_together', blockFlag: 'done:ar_nk_4c', reward: { hours: 20, goldRefs: 40, statBless: 0.01 },
        intro: [['ninh_khuyet', 'Ngươi xuống Âm Giới về? Mặt ngươi như người mang tin. Nói đi, ta đếm hơi thở chờ.']],
        steps: [
            { talk: 'manh_ba', loc: 'manh_ba', say: [['manh_ba', 'Hai đứa uống canh của ta, sinh vào cùng một làng ven sông, cách nhau ba con hẻm. Ta nấu canh mấy vạn năm, lần đầu canh có vị ngọt.']] },
            { talk: 'ninh_khuyet', loc: 'tien_khoang', say: [['ninh_khuyet', 'Anh ta... đầu thai rồi. Với chị dâu. Ở một làng ven sông.'], ['ninh_khuyet', 'Ta đếm lại từ đầu. Một: ngày anh ta được sống lại. Con số này ta thích hơn.']] }
        ]
    },
    {
        id: 'ar_bk_4b', loc: 'sinh_tu', npc: 'phan_quan', title: 'Trang Sổ Có Hai Dòng Chữ', needs: [14, 1], needsFlag: 'ar_bk_remember', reward: { hours: 20, goldRefs: 40, lb: true }, rep: { am_ty: 2 },
        intro: [['phan_quan', 'Có một hồn đầu thai mà không uống canh. Sổ Sinh Tử của ta không có ô nào cho chuyện đó. Ngươi gây ra thì ngươi phải giúp ta sửa.']],
        steps: [
            { hunt: { loc: 'sinh_tu', name: 'Sổ Linh', n: 5 }, say: [['narr', 'Sổ linh nổi loạn, những trang giấy bay tán loạn. Một trang có hai dòng chữ chồng lên nhau, một dòng của số mệnh, một dòng của người tự nhớ.']] },
            { talk: 'phan_quan', loc: 'sinh_tu', say: [['phan_quan', 'Ta không xóa được dòng nào. Thôi, để cả hai. Sổ này có thêm một ngoại lệ. Ta ghi chú bằng mực đỏ, cho người sau biết có kẻ đã cãi được Sổ.']] }
        ]
    },
    {
        id: 'ar_bk_4c', loc: 'nai_ha', npc: 'lam_to_to', title: 'Người Dẫn Hồn Mới', needs: [14, 0], needsFlag: 'ar_bk_stay', reward: { hours: 20, goldRefs: 40 }, rep: { am_ty: 3 },
        intro: [['lam_to_to', 'Có một đoàn hồn trẻ con lạc trên cầu, cứ gọi mẹ. Ta dẫn hồn quen rồi, nhưng trẻ con thì ta cần người đi cùng. Chúng sợ người mặc áo đen.']],
        steps: [
            { escort: { loc: 'nai_ha', npc: 'lam_to_to', label: 'Cùng Lâm Tố Tố dẫn đoàn hồn trẻ qua cầu' }, say: [['narr', 'Những âm hồn lạc lối vây quanh lũ trẻ không có ác ý, chúng chỉ cũng lạc như lũ trẻ.']] },
            { talk: 'lam_to_to', loc: 'nai_ha', say: [['lam_to_to', 'Hai mươi mốt đứa qua cầu. Đứa cuối cùng hỏi ta đứng đây làm gì. Ta bảo: đợi một người. Nó bảo: vậy cô đợi cùng con nhé. Ta cười, lần đầu tiên từ kiếp thứ sáu.']] }
        ]
    },

    /* Sổ Hồn Thiếu Ba Trăm: trinh thám dưới Âm Ty */
    {
        id: 'ar_sh_1', loc: 'hoang_tuyen', npc: 'pho_mac_sau', title: 'Ngỗ Tác Ở Hoàng Tuyền', needs: [13, 2], reward: { hours: 20, goldRefs: 40 },
        intro: [['pho_mac_sau', 'Phó Mặc Sầu, nguyên ngỗ tác trên dương gian, nay làm thư lại đếm hồn ở Hoàng Tuyền. Chết rồi vẫn phải đi làm, ai bảo ta viết chữ đẹp.'], ['pho_mac_sau', 'Thứ nhất, sổ ghi mười ngàn hồn qua lộ tháng này. Thứ hai, ta đếm được chín ngàn bảy trăm. Ba trăm hồn đi đâu?']],
        flagIntro: [{ flag: 'done:ar_ck_4', intro: [['pho_mac_sau', 'Ngươi nợ ta một chén trà, nhớ không? Ta đã bảo sẽ gặp lại. Ta chết hồi xuân, lúc đang chép dở trang sáu trăm mười hai. Ở dưới này người ta cho ta đếm hồn.'], ['pho_mac_sau', 'Thứ nhất, sổ ghi mười ngàn. Thứ hai, ta đếm chín ngàn bảy trăm. Thứ ba, ngươi uống trà sau, giờ thì đi với ta.']] }],
        steps: [
            { hunt: { loc: 'hoang_tuyen', name: 'Âm Hồn Lạc Lối', n: 4 }, say: [['narr', 'Những hồn lạc lối không lạc vì không biết đường. Có kẻ đã dán bùa che lên cột mốc Hoàng Tuyền, bùa vẽ bằng chu sa trộn máu.']] },
            { gather: { loc: 'hoang_tuyen', hours: 1, label: 'Đếm hồn cùng Phó Mặc Sầu' }, say: [['pho_mac_sau', 'Đếm lại: chín ngàn bảy trăm lẻ một. Cái "lẻ một" là ngươi đứng nhầm vào hàng. Bước ra.']] },
            { talk: 'pho_mac_sau', loc: 'hoang_tuyen', say: [['pho_mac_sau', 'Bùa chu sa trộn máu. Loại này chỉ ở hai nơi: Phong Đô có kẻ bán, Huyết Hải có kẻ dùng.']] }
        ]
    },
    {
        id: 'ar_sh_2', loc: 'hoang_tuyen', npc: 'pho_mac_sau', title: 'Dấu Son Ở Phong Đô', needs: [14, 0], after: 'ar_sh_1', reward: { hours: 20, goldRefs: 40 },
        intro: [['pho_mac_sau', 'Đi Phong Đô. Ở đó cái gì cũng bán được, kể cả lời khai. Ta không có tiền, nhưng ta có thói quen hỏi tới khi người ta phát mệt.']],
        steps: [
            { evil: { loc: 'phong_do', bands: 1, label: 'Truy bọn bán bùa chu sa ở Phong Đô', foes: [{ name: 'Ác Quỷ Phong Đô', kind: 'demon' }] }, say: [['narr', 'Lò bùa ở Phong Đô ghi sổ người mua rất cẩn thận, vì ở Âm Giới nợ không trả thì đời sau phải trả. Kẻ mua bùa chu sa trộn máu ký tên bằng một bông sen đỏ.']] },
            { talk: 'diem_vuong', loc: 'thap_dien', say: [['diem_vuong', 'Sen đỏ? Ta biết. Có những kẻ bên bờ Huyết Hải tin rằng hồn người đủ nhiều thì nở được một đóa sen đưa chúng lên trời. Đã bị cấm từ thời ta chưa ngồi ghế này.']] },
            { talk: 'pho_mac_sau', loc: 'hoang_tuyen', say: [['pho_mac_sau', 'Ba trăm hồn, đủ cho một cánh sen. Thứ nhất, đóa sen cần chín cánh. Thứ hai, ta không định đợi tới cánh thứ chín.']], sayIf: [{ flag: 'ar_ck_mercy', say: [['narr', 'Một hồn già tới gặp Phó Mặc Sầu: Hà lý trưởng của Cổ Lạc, chết năm ngoái, vẫn đội nguyên cái mũ quan. Lão thì thầm: "Ta từng bán người cho chúng. Ta biết cửa nào chúng dùng: Quỷ Môn, cửa phụ phía tây."'], ['pho_mac_sau', 'Kẻ có tội tự đào ba mươi hai cái huyệt, giờ chỉ thêm cho ta một cửa. Ghi vào sổ.']] }] }
        ]
    },
    {
        id: 'ar_sh_3', loc: 'hoang_tuyen', npc: 'pho_mac_sau', title: 'Ba Trăm Hồn Đi Về Đâu', needs: [14, 2], after: 'ar_sh_2', reward: { hours: 22, goldRefs: 44 },
        intro: [['pho_mac_sau', 'Quỷ Môn Quan có kẻ nhận tiền mở cửa phụ. Ta già, không đánh được. Ngươi đánh, ta ghi.']],
        steps: [
            { capture: { loc: 'quy_mon', points: 2, label: 'Chiếm cửa phụ phía tây Quỷ Môn' }, say: [['narr', 'Thủ vệ Quỷ Môn đeo lục lạc bạc, loại người nhà giàu dương gian đốt xuống. Không ai trong số chúng có người nhà giàu.']] },
            { boss: 'ar_sh_pho_tuong', say: [['narr', 'Quỷ Môn phó tướng ngã xuống, từ ống tay áo rơi ra một bông sen giấy đỏ. Mặt sau ghi: "Ba trăm. Đủ. Gửi Huyết Hải."']] },
            {
                talk: 'pho_mac_sau', loc: 'hoang_tuyen', choice: {
                    prompt: 'Phó Mặc Sầu xếp chứng cứ theo thứ tự: "Thứ nhất, bùa. Thứ hai, sổ Phong Đô. Thứ ba, sen giấy. Đủ để Thập Điện ra lệnh, nhưng lệnh của Thập Điện đi chậm như rùa. Ba trăm hồn thì đang bị nấu."',
                    options: [
                        { text: 'Trình Thập Điện, theo đúng luật Âm Ty', flag: 'ar_sh_report', rep: { am_ty: 8 }, say: [['pho_mac_sau', 'Đúng luật. Ta thích đúng luật, chỉ không thích chờ. Ta sẽ ngồi trước cửa Thập Điện, hỏi mỗi canh giờ một lần.']] },
                        { text: 'Tự mình lần xuống Huyết Hải ngay', flag: 'ar_sh_alone', rep: { am_ty: -3, ma_tu: -3 }, say: [['pho_mac_sau', 'Ngươi đi trước. Ta ở lại ghi rằng ngươi đi không có lệnh. Không phải để tố ngươi, mà để sau này có người biết ai đi trước.']] }
                    ]
                }
            }
        ]
    },

    /* Hồng Liên Nở Trên Máu: ma giáo, nối tiếp người pha trà và chiếc gương */
    {
        id: 'ar_hl_1a', loc: 'huyet_hai', npc: 'on_luc_y', title: 'Chén Trà Pha Bằng Nước Huyết Hải', needs: [15, 1], anyFlag: ['ar_tt_spared', 'ar_tt_turned'], reward: { hours: 22, goldRefs: 44 },
        intro: [['on_luc_y', 'Lại gặp. Ta đi thật xa như ngươi bảo, xa tới tận Âm Giới. Rồi Huyết Sát gửi ta xuống đây, vì Hồng Liên Hội cần người pha trà.'], ['on_luc_y', 'Bọn này nấu hồn người thành sen. Ta pha trà cho chúng mỗi sáng, và mỗi sáng ta đếm thiếu thêm vài người. Em gái ta, Bích Y, cũng đang ở trong hội.']],
        flagIntro: [{ flag: 'ar_tt_turned', intro: [['on_luc_y', 'Tai mắt của ngươi báo cáo: Huyết Sát gửi ta xuống Âm Giới làm người pha trà cho Hồng Liên Hội. Bọn này nấu hồn người thành sen.'], ['on_luc_y', 'Em gái ta, Bích Y, cũng ở đây. Nó không biết ta làm hai mang. Ta muốn kéo nó ra trước khi đóa sen nở.']] }],
        steps: [
            { hunt: { loc: 'huyet_hai', name: 'Huyết Hải Trùng', n: 4 }, say: [['narr', 'Huyết hải trùng bơi quanh những chiếc lồng tre chìm dưới máu. Trong lồng là hồn người, ngồi im như đang đợi đến lượt.']] },
            { talk: 'on_bich_y', loc: 'huyet_hai', say: [['on_bich_y', 'Chị ta mang người lạ tới? Chị luôn thế, nhặt ai cũng được. ... Được, ta nghe. Nhưng nếu ngươi định cứu ta thì đừng, ta không cần ai cứu.']] }
        ]
    },
    {
        id: 'ar_hl_1b', loc: 'huyet_hai', npc: 'on_bich_y', title: 'Em Gái Người Pha Trà', needs: [15, 1], blockFlag: ['ar_tt_spared', 'ar_tt_turned'], reward: { hours: 22, goldRefs: 44 },
        intro: [['on_bich_y', 'Ta là Ôn Bích Y. Hồng Liên Hội nấu hồn người thành sen, và ta muốn đốt sạch cái hội này. Ngươi trông có vẻ biết đánh, đủ rồi, ta không hỏi gì thêm.']],
        flagIntro: [{ flag: 'ar_tt_killed', intro: [['on_bich_y', 'Ta biết mặt ngươi. Chị ta để lại một tờ giấy ghi ba mươi mốt cái tên, và một bức vẽ mặt kẻ đã giết chị. Vẽ giống lắm.'], ['on_bich_y', 'Ta muốn giết ngươi. Nhưng Hồng Liên Hội đang nấu ba trăm hồn, và ngươi đánh giỏi hơn ta. Giúp ta đốt chúng trước. Chuyện của hai ta để sau.']] }],
        steps: [
            { hunt: { loc: 'huyet_hai', name: 'Huyết Hải Trùng', n: 4 }, say: [['on_bich_y', 'Ngươi chém không do dự. Ta ghét người không do dự. Họ thường đúng.']] },
            { talk: 'on_bich_y', loc: 'huyet_hai', say: [['on_bich_y', 'Ở đây, ai ra khỏi Hồng Liên Hội thì bị nấu đầu tiên. Ta chưa ra. Ta đang ở trong, chờ một người như ngươi.']] }
        ]
    },
    {
        id: 'ar_hl_2', loc: 'huyet_hai', npc: 'on_bich_y', title: 'Hồng Liên Hội Muốn Gì', needs: [16, 0], anyFlag: ['done:ar_hl_1a', 'done:ar_hl_1b'], reward: { hours: 22, goldRefs: 44 },
        intro: [['on_bich_y', 'Hồng Liên Thánh Nữ ra lệnh tìm một chiếc gương đồng soi được ngày chết. Có gương, sen nở không cần đủ chín cánh, vì gương cho biết hồn nào sắp tàn để hái trước.']],
        flagIntro: [
            { flag: 'ar_kk_mirror_sold', intro: [['on_bich_y', 'Thánh Nữ đã có chiếc gương. Có kẻ trên Tiên Giới bán cho hội với giá nửa Hắc Thị. Gương soi được ngày chết, hội dùng nó chọn hồn sắp tàn để hái trước.'], ['on_bich_y', 'Ngươi tái mặt. Ngươi biết kẻ bán à?']] },
            { flag: 'ar_kk_ledger', intro: [['on_bich_y', 'Thánh Nữ có một chiếc gương đồng mới, trộm từ một cái kho trên Tiên Giới đúng đêm có kẻ khác cũng đột nhập. Kẻ kia lấy sổ, bỏ gương lại. Ngu thật.'], ['on_bich_y', 'Gương soi ngày chết. Hội dùng nó chọn hồn sắp tàn để hái trước.']] },
            { flag: 'ar_kk_mirror_tantien', intro: [['on_bich_y', 'Hồng Liên Hội cướp được một chiếc gương đồng từ tay đám tán tiên trên trời. Nghe nói đám ấy giữ nó chưa đầy một năm thì bị phục kích.'], ['on_bich_y', 'Gương soi ngày chết. Hội dùng nó chọn hồn sắp tàn để hái trước.']] }
        ],
        steps: [
            { hunt: { loc: 'tu_la', name: 'A Tu La Chiến Sĩ', n: 5 }, say: [['narr', 'A Tu La làm thuê cho Hồng Liên Hội đổi lấy những hồn chiến binh. Chúng chiến đấu không vì đức tin, chỉ vì giá.']] },
            { hidden: { loc: 'tu_la', label: 'Tìm chỗ nghe lén nghi lễ Hồng Liên', clue: 'Dưới chân tượng A Tu La bị chặt đầu, nơi tiếng tụng vọng ra ngược chiều gió.' }, say: [['narr', 'Nghi lễ tụng một bài kệ ngược. Đọc xuôi lại thì là: "Ai sợ chết thì đem cái chết của người khác ra đổi."']] },
            { talk: 'on_bich_y', loc: 'huyet_hai', say: [['on_bich_y', 'Đêm sen nở là đêm Minh Hà cạn. Lúc ấy Thánh Nữ ngồi trên bệ sen giữa Minh Hà Cung. Ta mở cửa sau. Ngươi đi cửa trước, càng ồn càng tốt.']], sayIf: [{ flag: 'done:ar_hl_1a', say: [['on_luc_y', 'Ta sẽ pha trà cho Thánh Nữ đêm đó. Lần đầu tiên trong đời ta bỏ thứ gì đó vào trà.'], ['on_bich_y', 'Chị! ... Chị đừng có làm chuyện ngu.'], ['on_luc_y', 'Ta học từ em đấy.']] }] }
        ]
    },
    {
        id: 'ar_hl_3', loc: 'huyet_hai', npc: 'on_bich_y', title: 'Tấm Gương Trên Bệ Sen', needs: [17, 0], after: 'ar_hl_2', reward: { hours: 24, goldRefs: 48, gear: ['weapon', 3] },
        intro: [['on_bich_y', 'Minh Hà cạn rồi. Đi.']],
        steps: [
            { siege: { loc: 'minh_ha', label: 'Công phá Minh Hà Cung đêm sen nở', towers: 3, points: 2 }, say: [['narr', 'Nghiệp hỏa hồng liên mọc dày dọc lòng sông cạn, mỗi bông là một tiếng thở dài. Cửa cung đổ, bệ sen lộ ra.']] },
            { boss: 'ar_hl_thanh_nu', say: [['narr', 'Hồng Liên Thánh Nữ ngã khỏi bệ sen. Ba trăm hồn trong lồng tre được thả, bay lên như tro sau một vụ đốt đồng.'], ['narr', 'Chiếc gương đồng nằm trên bệ, con mắt thứ chín mở to, nhìn thẳng vào ngươi như nhìn người quen.']] },
            {
                talk: 'on_bich_y', loc: 'huyet_hai', choice: {
                    prompt: 'Ôn Bích Y cầm chiếc gương bằng hai ngón tay như cầm con bọ: "U Minh Kính. Hội tan rồi, nhưng thứ này sẽ tìm chủ mới. Ngươi quyết đi, ngươi là kẻ dính với nó lâu nhất."',
                    options: [
                        { text: 'Đập vỡ chiếc gương', flag: 'ar_hl_broken', rep: { am_ty: 6, ma_tu: -4 }, say: [['narr', 'Gương vỡ thành chín mảnh. Tám mảnh chìm vào lòng Minh Hà. Mảnh thứ chín, có con mắt, lăn ra xa và biến mất trong bóng tối như có chân.']] },
                        { text: 'Giao cho Địa Tạng Bồ Tát phong ấn', flag: 'ar_hl_sealed', next: 'sealed', rep: { am_ty: 8 } },
                        { text: 'Để chị em họ Ôn giữ, làm vốn sống', flag: 'ar_hl_sisters', rep: { ma_tu: 6, am_ty: -4 }, reward: { goldRefs: 25 }, say: [['on_bich_y', 'Ngươi tin bọn ta? ... Ngốc. Nhưng được. Bọn ta sẽ dùng nó để biết ai sắp chết, mà đến ngồi với họ. Chị ta nghĩ ra trò đó, không phải ta.']] }
                    ]
                }
            }
        ],
        branches: {
            sealed: {
                tag: 'Phong ấn', then: [
                    { talk: 'dia_tang', loc: 'thuy_van', say: [['dia_tang', 'Đặt xuống đây. Ta có một cái hộp không đáy, thứ gì vào cũng chẳng chạm tới đâu. Con mắt ấy sẽ nhìn mãi vào bóng tối, và bóng tối không có ngày chết.']] }
                ]
            }
        }
    },
    {
        id: 'ar_hl_4', loc: 'huyet_hai', npc: 'on_bich_y', title: 'Quán Trà Bên Bờ Máu', needs: [17, 2], needsFlag: 'ar_hl_sisters', reward: { hours: 24, goldRefs: 48, statBless: 0.01 },
        intro: [['on_bich_y', 'Bọn ta mở một quán trà nhỏ bên bờ Huyết Hải. Gương báo ai sắp tàn thì bọn ta tới ngồi cùng. Có kẻ bảo đó là việc của Âm Ty. Âm Ty đến muộn quá.']],
        flagIntro: [{ flag: 'ar_tt_killed', intro: [['on_bich_y', 'Một mình ta mở quán trà bên bờ Huyết Hải. Gương báo ai sắp tàn thì ta tới ngồi cùng. Đó là ý của chị ta, ghi sau tờ giấy ba mươi mốt cái tên. Dòng thứ ba mươi hai ta tự viết.']] }],
        steps: [
            { defend: { loc: 'huyet_hai', waves: 3, label: 'Giữ quán trà trước A Tu La đòi gương', foes: [{ name: 'A Tu La Chiến Sĩ', kind: 'demon' }] }, say: [['narr', 'A Tu La đến đòi lại chiếc gương. Chúng không đòi được.']] },
            { talk: 'on_bich_y', loc: 'huyet_hai', say: [['on_bich_y', 'Uống chén trà rồi đi. Đừng đến đây thường. Ai đến quán này thường xuyên thì... ừ, ngươi hiểu.']], sayIf: [{ flag: 'ar_tt_killed', say: [['on_bich_y', 'Ta vẫn chưa tha cho ngươi. Nhưng ta pha cho ngươi một chén. Chị ta nói: người ngồi trước mặt mình thì phải có trà, kể cả kẻ thù.']] }] }
        ]
    }
];

/* ----- Thánh Giới và Thiên Ma Ngoại Vực ----- */
const ARC_QUESTS_CAO = [
    /* Kiếm Tiên Gặm Xương: thầy sa ngã */
    {
        id: 'ar_sp_1', loc: 'thanh_the', npc: 'doan_hong_y', title: 'Sư Phụ Ở Bất Hoại Phong', needs: [19, 1], reward: { hours: 24, goldRefs: 60 },
        intro: [['doan_hong_y', 'Lâu rồi không gặp. Ta đi chậm hơn ngươi, nhưng ta có đi. Ta lần theo tiếng gọi mà sư phụ nghe năm ấy, tới tận đây.'], ['doan_hong_y', 'Người ở trên đỉnh Bất Hoại Phong. Ta không dám lên. Người đang... ăn. Ngươi lên với ta.']],
        flagIntro: [
            { flag: 'ar_dh_drug', intro: [['doan_hong_y', 'Ngươi. Ta đã thề sẽ không nhờ ngươi việc gì. Nhưng sư phụ ta ở trên đỉnh Bất Hoại Phong, và ta không đủ sức lên một mình.'], ['doan_hong_y', 'Chén trà năm ấy, ta coi như ngươi trả bằng việc này. Đi.']] },
            { flag: 'ar_an_atone', intro: [['doan_hong_y', 'Kẻ đã để ta mang tiếng. Ta đã hứa với chính mình, ngày ngươi trả lại tên cho ta thì ta tha. Hôm nay là ngày ngươi trả.'], ['doan_hong_y', 'Sư phụ ta, Tạ Cô Hồng, ở trên đỉnh Bất Hoại Phong. Ngươi lên với ta.']] }
        ],
        steps: [
            { explore: { loc: 'thanh_the', n: 3, label: 'Lần theo dấu Tạ Cô Hồng lên đỉnh', lore: ['Một thanh kiếm gỗ cắm trên tảng đá, cán quấn vải đỏ đã bạc màu.', 'Một vách đá khắc chi chít chữ, càng lên cao chữ càng méo, đến cuối chỉ còn những vết cào.', 'Một đống xương tàn khu xếp ngay ngắn như củi, mỗi khúc đều có dấu răng người.'] }, say: [['narr', 'Những tàn khu trên núi đều mất một mảnh xương, bị gặm sạch.']] },
            { talk: 'ta_co_hong', loc: 'thanh_the', say: [['ta_co_hong', 'Ai... Đói. Kiếm ý cần xương để mài. Xương ta mòn hết rồi, ta mượn xương của núi.'], ['ta_co_hong', 'Hồng Y? Không... Hồng Y còn nhỏ, nó đang ở chợ, đợi ta... Ngươi lớn quá, ngươi không phải nó.']] },
            { talk: 'doan_hong_y', loc: 'thanh_the', say: [['doan_hong_y', 'Người dạy ta mỗi đường kiếm phải có một câu thơ. Giờ người không còn nhớ chữ. Ta nên làm thơ về chuyện này không? Ta không viết nổi.']] }
        ]
    },
    {
        id: 'ar_sp_2', loc: 'thanh_the', npc: 'doan_hong_y', title: 'Lôi Trạch Rửa Kiếm', needs: [20, 0], after: 'ar_sp_1', reward: { hours: 24, goldRefs: 60 },
        intro: [['doan_hong_y', 'Có một lúc người tỉnh, nói một câu: "Sét Lôi Trạch rửa được kiếm ý bị mục." Rồi lại gặm xương. Ta đi Lôi Trạch. Ngươi đi với ta, ta không chịu được sét một mình.']],
        steps: [
            { hunt: { loc: 'loi_trach', name: 'Lôi Bằng', n: 4 }, say: [['narr', 'Lôi bằng bay đi, để lại khoảng trời trống cho sét đánh xuống.']] },
            { gather: { loc: 'loi_trach', hours: 2, label: 'Hứng sét cho thanh kiếm cũ của Tạ Cô Hồng' }, say: [['narr', 'Thanh kiếm cũ rỉ sét như kiếm trong mộ. Sét đánh xuống chín lần, lớp rỉ bong ra, bên dưới khắc một câu thơ: "Kiếm không cần xương, chỉ cần người cầm."']] },
            { talk: 'ta_co_hong', loc: 'thanh_the', say: [['ta_co_hong', 'Câu thơ đó... ta viết. Năm ấy ta còn ở Bích Du, còn có sư huynh đệ. Rồi ta nghe tiếng gọi, rời giáo, lên núi này tu Bất Hoại. Bất Hoại là không hỏng. Ta hỏng từ bên trong.'], ['ta_co_hong', 'Hồng Y. Con lớn rồi. Ta xin lỗi vì đã bắt con đợi.']] }
        ]
    },
    {
        id: 'ar_sp_3', loc: 'thanh_the', npc: 'ta_co_hong', title: 'Kiếm Ý Bích Du', needs: [20, 2], after: 'ar_sp_2', reward: { hours: 26, goldRefs: 64 },
        intro: [['ta_co_hong', 'Ngươi đi một mình. Tới Bích Du, hỏi giáo chủ một câu: kẻ rời giáo đi tìm đạo riêng, nếu đạo ấy hỏng, có được về không.']],
        steps: [
            { hunt: { loc: 'bich_du', name: 'Tiệt Giáo Kiếm Tiên', n: 4 }, say: [['narr', 'Kiếm tiên Tiệt Giáo đánh ngươi để thử chứ không để đuổi. Khi ngươi thắng, họ dọn đường tới điện.']] },
            { talk: 'thong_thien', loc: 'bich_du', say: [['thong_thien', 'Tạ Cô Hồng? Nhớ. Kiếm nhanh, thơ dở. Rời giáo vì nghe một tiếng gọi mà ta không nghe được.'], ['thong_thien', 'Tiệt Giáo không đóng cửa với ai. Nhưng về hay không là chuyện của hắn, sống hay chết cũng vậy. Ngươi mang lời đó về, ta không có lời thứ hai.']] },
            {
                talk: 'ta_co_hong', loc: 'thanh_the', choice: {
                    prompt: 'Tạ Cô Hồng ôm thanh kiếm đã được sét rửa, tay run vì đói: "Cơn đói sẽ quay lại. Lần tới ta không chắc nhận ra Hồng Y. Ngươi kết liễu ta khi ta còn tỉnh, hoặc nhốt ta ở Lôi Trạch, hoặc... để nó quyết."',
                    options: [
                        { text: 'Kết liễu ông khi ông còn tỉnh', flag: 'ar_sp_killed', next: 'killed', rep: { huyen_mon: 4 } },
                        { text: 'Phong ấn ông dưới Lôi Trạch, chờ ngày khỏi', flag: 'ar_sp_sealed', rep: { huyen_mon: 2 }, reward: { lb: true }, say: [['ta_co_hong', 'Sét mỗi ngày chín lần... đủ để ta nhớ chữ. Ta sẽ học lại từ chữ đầu tiên.']] },
                        { text: 'Để Đoạn Hồng Y quyết', flag: 'ar_sp_doan', say: [['doan_hong_y', 'Ta không giết, không nhốt. Ta ở lại. Khi người đói, ta đánh với người cho tới khi người mệt. Người dạy ta kiếm, giờ ta dạy lại người.']] }
                    ]
                }
            }
        ],
        branches: {
            killed: {
                tag: 'Kết liễu', then: [
                    { boss: 'ar_sp_ta', say: [['ta_co_hong', 'Nhát này... đẹp. Có thơ không?'], ['me', 'Không có.'], ['ta_co_hong', 'Vậy là thật. Thứ thật thì không cần thơ.'], ['narr', 'Đoạn Hồng Y đứng sau lưng ngươi, không nói gì cả buổi chiều.']] }
                ]
            }
        }
    },
    {
        id: 'ar_sp_4a', loc: 'thanh_the', npc: 'doan_hong_y', title: 'Tro Trong Vỏ Kiếm', needs: [21, 1], needsFlag: 'ar_sp_killed', reward: { hours: 26, goldRefs: 64, gear: ['weapon', 3] },
        intro: [['doan_hong_y', 'Ta mang tro của người về Bích Du. Giáo chủ cho rải ở chân cột kiếm. Ngươi đi cùng không? Ta có làm một bài thơ, nhưng ta sẽ không đọc.']],
        steps: [
            { hunt: { loc: 'bich_du', name: 'Tru Tiên Kiếm Linh', n: 3 }, say: [['narr', 'Kiếm linh dạt ra, nhường lối tới chân cột. Đoạn Hồng Y rải tro, gió từ biển thổi qua mang tro đi về phía hạ giới.']] },
            { talk: 'doan_hong_y', loc: 'thanh_the', say: [['doan_hong_y', 'Thanh kiếm này của người, ngươi giữ. Ngươi là người cuối cùng người nói chuyện lúc tỉnh. Kiếm nên ở với người nghe được câu cuối.']] }
        ]
    },
    {
        id: 'ar_sp_4b', loc: 'loi_trach', npc: 'doan_hong_y', title: 'Tiếng Sét Gõ Cửa', needs: [21, 1], needsFlag: 'ar_sp_sealed', reward: { hours: 26, goldRefs: 64, statBless: 0.02 },
        intro: [['doan_hong_y', 'Sư phụ gửi lời qua sét. Ta không hiểu tiếng sét, nhưng có vẻ người đang đọc thơ. Ngươi tới nghe cùng ta.']],
        steps: [
            { hunt: { loc: 'loi_trach', name: 'Lôi Trạch Linh', n: 5 }, say: [['narr', 'Lôi trạch linh bị phong ấn kéo tới như thiêu thân. Dưới lớp sét, Tạ Cô Hồng ngồi thẳng lưng, không gặm gì cả.']] },
            { talk: 'ta_co_hong', loc: 'loi_trach', say: [['ta_co_hong', 'Ta nhớ được một ngàn chữ rồi. Chữ thứ một ngàn là "đói", ta viết ra để biết mặt nó. Đợi thêm vài trăm năm, ta xuống chợ Vân Long ăn một bát mì. Hồng Y trả tiền.']] }
        ]
    },
    {
        id: 'ar_sp_4c', loc: 'thanh_the', npc: 'doan_hong_y', title: 'Hai Thầy Trò', needs: [21, 1], needsFlag: 'ar_sp_doan', reward: { hours: 26, goldRefs: 64, gear: ['armor', 3] },
        intro: [['doan_hong_y', 'Ba tháng. Mỗi ngày người đói hai lần, ta đánh với người hai lần. Hôm qua người chỉ đói một lần. Ngươi tới xem, ta muốn có người làm chứng.']],
        steps: [
            { hunt: { loc: 'thanh_the', name: 'Thánh Thể Tàn Khu', n: 4 }, say: [['narr', 'Những tàn khu trên núi đã thôi mất xương. Ai đó dựng chúng thành hàng, như học trò đứng nghe giảng.']] },
            { talk: 'ta_co_hong', loc: 'thanh_the', say: [['ta_co_hong', 'Hồng Y đánh dở hơn ta năm xưa, nhưng thơ thì hay hơn. Thầy giỏi là thầy để trò hơn mình một thứ.'], ['doan_hong_y', 'Người nói thế để ta đánh nhẹ tay. Không có đâu.']] }
        ]
    },

    /* Phòng Số Chín: kinh dị ở quán trọ */
    {
        id: 'ar_p9_1', loc: 'vo_cuong', npc: 'a_phuc', title: 'Phòng Số Chín Không Trả Phòng', needs: [23, 1], reward: { hours: 30, goldRefs: 80 },
        intro: [['a_phuc', '(Viết lên tấm bảng đá) Khách. Phòng chín. Ở chín năm. Không ra. Không ăn. Người dọn phòng vào, ra thành người khác.'], ['a_phuc', '(Viết tiếp, nét run) Ta câm từ hôm dọn phòng đó. Đừng nói với chủ quán. Chủ quán biết rồi. Chủ quán bảo khách là khách.']],
        steps: [
            { hunt: { loc: 'vo_cuong', name: 'Cực Đạo Tán Tu', n: 4 }, say: [['narr', 'Những tán tu này từng ở các phòng cạnh phòng chín. Chúng đánh như người mộng du, miệng lặp cùng một câu chào bằng giọng của người khác.']] },
            { talk: 'khach_ao_xam', loc: 'vo_cuong', say: [['khach_ao_xam', 'Mời vào. Chúng ta đợi đã lâu. Ngồi đi, ghế này ấm, người trước vừa đứng dậy.'], ['narr', 'Hắn nói bằng giọng của A Phúc. Cái giọng mà A Phúc đã mất.']], sayIf: [{ flag: 'ar_kinh_kept', say: [['khach_ao_xam', 'Mời vào. Chúng ta đợi đã lâu.'], ['narr', 'Hắn ngẩng lên. Gương mặt hắn là gương mặt ngươi, đúng như cái bóng trong chiếc gương đồng ở Tử Vong Cốc năm nào.']] }, { flag: 'ar_hl_broken', say: [['khach_ao_xam', 'Mời vào. Chúng ta tìm được một thứ hay lắm, dưới một dòng sông cạn.'], ['narr', 'Trên bàn hắn đặt một mảnh đồng vỡ, có một con mắt khắc nổi. Con mắt mở.']] }] }
        ]
    },
    {
        id: 'ar_p9_2', loc: 'vo_cuong', npc: 'a_phuc', title: 'Những Gương Mặt Mượn', needs: [23, 3], after: 'ar_p9_1', reward: { hours: 30, goldRefs: 80 },
        intro: [['a_phuc', '(Viết) Sổ khách. Tìm xem ai vào phòng chín. Ta không đọc được. Chữ trong sổ tự đổi.']],
        steps: [
            { gather: { loc: 'vo_cuong', hours: 2, label: 'Lục sổ khách trọ chín năm' }, say: [['narr', 'Sổ ghi bốn mươi người vào phòng chín để dọn dẹp, đưa cơm, đòi tiền. Bốn mươi người đều trả phòng hôm sau. Bốn mươi chữ ký giống hệt nhau.']] },
            { hunt: { loc: 'van_gioi', name: 'Tàn Hồn Vạn Giới', n: 4 }, say: [['narr', 'Trong đám tàn hồn Vạn Giới có những gương mặt ngươi vừa đọc tên trong sổ. Chúng đã bị lột mặt, chỉ còn phần không ai muốn mượn.']] },
            { talk: 'a_phuc', loc: 'vo_cuong', say: [['a_phuc', '(Viết) Nó không ăn thịt. Nó ăn mặt. Nó ăn giọng. Nó ăn tên. Vì nó không có thứ nào trong ba thứ đó.']] }
        ]
    },
    {
        id: 'ar_p9_3', loc: 'vo_cuong', npc: 'a_phuc', title: 'Bữa Tối Ở Phòng Chín', needs: [24, 1], after: 'ar_p9_2', reward: { hours: 32, goldRefs: 84 },
        intro: [['khach_ao_xam', 'Chúng ta mời khách dùng bữa. Khách mang theo gì? Chúng ta thích một cái tên, hoặc một ngày đẹp trời đã qua.']],
        steps: [
            {
                talk: 'khach_ao_xam', loc: 'vo_cuong', choice: {
                    prompt: 'Khách Áo Xám ngồi đối diện ngươi, đổi lần lượt bốn mươi gương mặt trong một hơi thở, rồi dừng ở một gương mặt trống trơn: "Chúng ta không có gì của riêng. Khách cho chúng ta một thứ nhé?"',
                    options: [
                        { text: 'Đốt phòng số chín', flag: 'ar_p9_burn', next: 'burn', rep: { ngoai_vuc: 5 } },
                        { text: 'Cho nó một ký ức thật của mình', flag: 'ar_p9_feed', reward: { statBless: 0.02 }, say: [['narr', 'Ngươi kể cho nó nghe một buổi chiều mà ngươi chưa từng kể với ai. Nó lắng nghe, rồi gương mặt trống trơn mọc lên một nụ cười không giống ai cả.'], ['khach_ao_xam', 'Của ta. Lần đầu tiên, một thứ của ta. Chúng ta... ta trả phòng.']] },
                        { text: 'Mời nó ở lại làm khách thật, trả tiền phòng bằng tin tức', flag: 'ar_p9_tenant', rep: { ngoai_vuc: 3 }, reward: { goldRefs: 30 }, say: [['khach_ao_xam', 'Làm khách thật? Có sổ, có tên, có tiền phòng? ... Chúng ta đồng ý. Tiền phòng tháng này: kẻ bán mặt nạ ở Luân Hồi Hải là kẻ đã đưa chúng ta tới đây.']] }
                    ]
                }
            }
        ],
        branches: {
            burn: {
                tag: 'Đốt phòng', then: [
                    { boss: 'ar_p9_khach', say: [['narr', 'Lửa liếm hết căn phòng. Khách Áo Xám vỡ ra thành bốn mươi giọng nói, mỗi giọng bay về một hướng. Một giọng chui vào cổ họng A Phúc.'], ['a_phuc', 'Ta... nói được. Giọng... của ta?']] }
                ]
            }
        }
    },
    {
        id: 'ar_p9_4', loc: 'vo_cuong', npc: 'khach_ao_xam', title: 'Tiền Phòng Trả Bằng Tin', needs: [25, 0], needsFlag: 'ar_p9_tenant', reward: { hours: 32, goldRefs: 84, lb: true }, rep: { ngoai_vuc: 3 },
        intro: [['khach_ao_xam', 'Tiền phòng tháng này hơi nặng. Kẻ bán mặt nạ ở Luân Hồi Hải đang bán những gương mặt chúng ta trả lại. Khách đòi giúp, chúng ta không ra khỏi phòng được.']],
        steps: [
            { hunt: { loc: 'luan_hoi', name: 'Luân Hồi Sứ', n: 4 }, say: [['narr', 'Một luân hồi sứ mang theo bốn mươi chiếc mặt nạ người. Chiếc thứ bốn mươi mốt là gương mặt của Lữ Khách Vô Cương, còn đang vẽ dở.']] },
            { talk: 'khach_ao_xam', loc: 'vo_cuong', say: [['khach_ao_xam', 'Bốn mươi gương mặt, trả về cho chủ. Chúng ta giữ lại chiếc thứ bốn mươi mốt, để chủ quán khỏi bị ai mượn. Đó là tiền phòng tháng sau.']] }
        ]
    },

    /* Đoàn Người Qua Thôn Tinh Sào: sinh tồn */
    {
        id: 'ar_dn_1', loc: 'yeu_tinh', npc: 'hac_nhi', title: 'Ba Mươi Bảy Cái Miệng', needs: [23, 2], reward: { hours: 30, goldRefs: 80 },
        intro: [['hac_nhi', 'Ba mươi bảy. Đó là số người còn lại từ Vạn Yêu Quốc. Ba mươi bảy cái miệng cần ăn, bảy mươi tư cái chân cần chạy, trừ hai cái chân gãy của lão rùa.'], ['hac_nhi', 'Chúng ta đi tìm một chỗ ở ngoài vực, nơi không vị thánh nào cai quản. Gió ở đây mang mùi thú ăn sao. Ngươi đi với chúng ta một đoạn?']],
        steps: [
            { explore: { loc: 'yeu_tinh', n: 3, label: 'Tìm nước và chỗ trú cho đoàn', lore: ['Vỏ một ngôi sao chết, lõm như cái bát, đọng nước có vị kim loại.', 'Một hang đá còn ấm, vách có vết móng thú ăn sao. Ở được, nếu có người canh.', 'Một bãi rêu phát sáng, ăn được, dù lũ trẻ chê đắng.'] }, say: [['narr', 'Nước ở Thôn Tinh Sào đọng trong vỏ những ngôi sao chết. Uống được, lạnh như ký ức.']] },
            { hunt: { loc: 'yeu_tinh', name: 'Thôn Tinh Thú', n: 4 }, say: [['hac_nhi', 'Bốn con. Thịt ăn được. Đừng để lũ trẻ thấy lúc lột da. Chúng còn nhớ những con thú tử tế ở nhà.']] },
            { talk: 'hac_nhi', loc: 'yeu_tinh', say: [['hac_nhi', 'Ba mươi bảy. Vẫn ba mươi bảy. Ngươi đếm giúp ta mỗi tối. Ta sợ có ngày ta đếm sai mà không ai sửa.']] }
        ]
    },
    {
        id: 'ar_dn_2', loc: 'yeu_tinh', npc: 'hac_nhi', title: 'Đêm Không Lửa', needs: [24, 0], after: 'ar_dn_1', reward: { hours: 30, goldRefs: 80 },
        intro: [['hac_nhi', 'Phải qua Vô Thiên Ma Vực. Ở đó lửa thu hút thứ còn tệ hơn thú. Đêm nay không ai được đốt lửa, kể cả lũ trẻ có lạnh.']],
        steps: [
            { hunt: { loc: 'ma_vuc', name: 'Vô Thiên Ma', n: 5 }, say: [['narr', 'Vô thiên ma bò ra từ bóng tối, tìm hơi ấm. Ngươi đánh chúng ở rìa trại, xa chỗ lũ trẻ nằm ôm nhau.']] },
            { survive: { loc: 'ma_vuc', seconds: 90, label: 'Canh đêm không lửa tới sáng' }, say: [['narr', 'Đứa bé nhất, một con sóc đá tên Thạch Đầu, nằm cạnh ngươi suốt đêm, đếm sao bằng tay.']], sayIf: [{ flag: 'ar_bk_remember', say: [['narr', 'Đứa bé nhất, một con sóc đá tên Thạch Đầu, nằm cạnh ngươi suốt đêm. Gần sáng, nó thì thầm: "Ta nhớ ngươi. Ngươi đứng với ta trên Vọng Hương Đài. Ta đang tìm một người chăn vịt, ngươi có thấy không?"'], ['narr', 'Lâm Tố Tố đầu thai làm một con sóc đá, và vẫn nhớ.']] }] },
            { talk: 'hac_nhi', loc: 'ma_vuc', say: [['hac_nhi', 'Ba mươi bảy. Sáng nay vẫn đủ. Lão rùa bảo đêm qua là đêm lạnh nhất trong ba ngàn năm. Lão nói thế mỗi sáng.']] }
        ]
    },
    {
        id: 'ar_dn_3', loc: 'yeu_tinh', npc: 'hac_nhi', title: 'Người Bị Thương Đi Sau Cùng', needs: [24, 2], after: 'ar_dn_2', reward: { hours: 32, goldRefs: 84 },
        intro: [['hac_nhi', 'Trước mặt là khe núi Bất Diệt, chỉ mở một canh giờ. Sau lưng là đàn thú ăn sao. Mười người bị thương đi chậm.']],
        steps: [
            {
                talk: 'hac_nhi', loc: 'bat_diet', choice: {
                    prompt: 'Hắc Nhĩ không nhìn ngươi, chỉ nhìn khe núi đang khép dần: "Bỏ mười người lại, hai mươi bảy người qua được. Mang theo, có thể không ai qua. Ta là thủ lĩnh, ta phải chọn, nhưng ta muốn ngươi chọn hộ một lần."',
                    options: [
                        { text: 'Bỏ lại người bị thương để kịp qua khe', flag: 'ar_dn_leave', rep: { yeu_toc: -6 }, say: [['narr', 'Hai mươi bảy người qua khe. Hắc Nhĩ đi cuối cùng, ngoái lại một lần duy nhất. Lão rùa gãy chân ngồi ở đầu khe, vẫy tay, nói đêm nay sẽ là đêm lạnh nhất trong ba ngàn năm.']] },
                        { text: 'Cõng hết, tự mình chặn đàn thú', flag: 'ar_dn_carry', next: 'carry', rep: { yeu_toc: 10 } },
                        { text: 'Chia đoàn: ngươi dẫn người bị thương đi đường vòng', flag: 'ar_dn_split', next: 'split', rep: { yeu_toc: 6 } }
                    ]
                }
            }
        ],
        branches: {
            carry: {
                tag: 'Không bỏ ai', then: [
                    { boss: 'ar_dn_thu_vuong', say: [['narr', 'Thôn Tinh Thú Vương gục trước miệng khe. Đoàn người qua hết, người cuối cùng là lão rùa, được ba đứa trẻ khiêng như khiêng kiệu.']] }
                ]
            },
            split: {
                tag: 'Chia đoàn', then: [
                    { escort: { loc: 'bat_diet', npc: 'hac_nhi', label: 'Dẫn mười người bị thương qua bãi tàn thể' }, say: [['narr', 'Đường vòng qua bãi tàn thể dài gấp ba. Mười người bị thương đi sau ngươi, không ai than. Lão rùa kể chuyện suốt đường để không ai ngủ gật.']] }
                ]
            }
        }
    },
    {
        id: 'ar_dn_4', loc: 'yeu_tinh', npc: 'hac_nhi', title: 'Bờ Bên Kia', needs: [25, 0], after: 'ar_dn_3', reward: { hours: 32, goldRefs: 90, gear: ['boots', 3] }, rep: { yeu_toc: 3 },
        intro: [['hac_nhi', 'Có một thung lũng sau khe núi. Không có thánh, không có trời, chỉ có cỏ. Ngươi tới xem, rồi đếm cùng ta lần cuối.']],
        steps: [
            { hunt: { loc: 'yeu_tinh', name: 'Thôn Tinh Thú', n: 3 }, say: [['narr', 'Những con thú ăn sao cuối cùng bám theo đoàn bị đuổi đi. Thung lũng im lặng, chỉ có tiếng lũ trẻ cãi nhau giành chỗ ngủ.']] },
            { talk: 'hac_nhi', loc: 'yeu_tinh', say: [['hac_nhi', 'Ba mươi bảy. Đủ. Ta không nghĩ có ngày ta nói được chữ "đủ".']], sayIf: [{ flag: 'ar_dn_leave', say: [['hac_nhi', 'Hai mươi bảy. Ta đếm mãi vẫn hai mươi bảy. Ta sẽ đọc thêm mười cái tên mỗi tối, để không ai trong thung lũng này quên họ.']] }, { flag: 'ar_dn_split', say: [['hac_nhi', 'Ba mươi bảy. Ngươi đến muộn ba ngày, ta đã đếm ba ngày toàn số hai mươi bảy. Đừng bao giờ bắt ta đếm như thế nữa.']] }] }
        ]
    },

    /* Sổ Những Người Còn Lại: nơi các tuyến gặp nhau */
    {
        id: 'ar_sn_1', loc: 'vo_cuong', npc: 'tien_tam_tac', title: 'Sổ Cược Cuối Cùng', needs: [25, 1], anyFlag: ['done:ar_dh_3', 'done:ar_kk_4'], reward: { hours: 34, goldRefs: 90 },
        intro: [['tien_tam_tac', 'Đừng hỏi ta lên tới đây bằng cách nào. Cược, thua, cược tiếp, thắng một lần to. Tu vi ta vẫn thấp như đế giày, nhưng sổ ta thì dày.'], ['tien_tam_tac', 'Đây là sổ cược ta ghi từ ngày ở Vân Long: ai sống, ai chết, ai thành gì. Ta muốn đọc với ngươi, xem ta đoán đúng mấy ván.']],
        steps: [
            { gather: { loc: 'vo_cuong', hours: 1, label: 'Đọc sổ cược cùng Tiền Tam Tấc' }, say: [['tien_tam_tac', 'Ván thứ nhất: Đoạn Hồng Y. Ta cược hắn chết sớm vì sĩ diện. Chưa có tin, ván còn treo.']], sayIf: [{ flag: 'ar_sp_doan', say: [['tien_tam_tac', 'Ván thứ nhất: Đoạn Hồng Y. Ta cược hắn chết sớm vì sĩ diện. Hắn còn sống, đang ngồi trên Bất Hoại Phong đánh nhau với sư phụ mỗi ngày cho vui. Ta thua đậm.']] }, { flag: 'ar_sp_killed', say: [['tien_tam_tac', 'Ván thứ nhất: Đoạn Hồng Y. Ta cược hắn chết vì sĩ diện. Hắn sống, nhưng nghe nói đã bỏ làm thơ từ ngày rải tro thầy. Ván này ta không biết mình thắng hay thua.']] }, { flag: 'ar_sp_sealed', say: [['tien_tam_tac', 'Ván thứ nhất: Đoạn Hồng Y. Ta cược hắn chết vì sĩ diện. Hắn sống, ngồi cạnh Lôi Trạch đợi thầy học chữ. Ta thua, ván dài nhất trong sổ.']] }] },
            { hunt: { loc: 'van_gioi', name: 'Tàn Hồn Vạn Giới', n: 4 }, say: [['tien_tam_tac', 'Ván thứ hai: cô đại phu pha trà ở Ma Uyên. Ta không biết tên. Ta cược cô ấy sống. Ngươi biết kết quả không?']], sayIf: [{ flag: 'ar_tt_killed', say: [['tien_tam_tac', 'Ván thứ hai: cô đại phu pha trà ở Ma Uyên. Ta cược cô ấy sống. ... Ngươi không cần nói. Mặt ngươi nói rồi.']] }, { flag: 'ar_hl_sisters', say: [['tien_tam_tac', 'Ván thứ hai: cô đại phu pha trà ở Ma Uyên. Nghe nói giờ hai chị em mở quán trà bên bờ máu, đến ngồi với người sắp chết. Ta thắng ván này, nhưng chẳng muốn thu tiền.']] }] },
            { talk: 'tien_tam_tac', loc: 'vo_cuong', say: [['tien_tam_tac', 'Ván thứ ba: thằng tiên nô hay đếm ngày. Ta cược nó chết vì báo thù. Chưa ai báo kết quả.']], sayIf: [{ flag: 'done:ar_nk_4c', say: [['tien_tam_tac', 'Ván thứ ba: thằng tiên nô hay đếm ngày. Sổ trời ghi "tự ý rời vị trí". Ta gạch ván này. Không ai thắng được ván đó.']] }, { flag: 'ar_bk_together', say: [['tien_tam_tac', 'Ván thứ ba: thằng tiên nô hay đếm ngày. Nghe nói anh nó đầu thai làm người ở một làng ven sông, còn nó thôi đếm ngày chết mà đếm ngày sống. Ta thua, ta thích thua kiểu này.']] }, { flag: 'ar_nk_killed', say: [['tien_tam_tac', 'Ván thứ ba: thằng tiên nô hay đếm ngày. Nó báo thù xong, rồi sống. Đang đếm người nó kéo ra khỏi mỏ, nghe đã tới bốn trăm. Ta thua, thua vui.']] }] }
        ]
    },
    {
        id: 'ar_sn_2', loc: 'vo_cuong', npc: 'tien_tam_tac', title: 'Những Ván Chưa Ngã Ngũ', needs: [25, 3], after: 'ar_sn_1', reward: { hours: 34, goldRefs: 90 },
        intro: [['tien_tam_tac', 'Sổ còn mấy trang trắng. Mấy ván ta chưa biết kết quả. Ngươi giúp ta đi hỏi, hỏi xong thì ta đóng sổ, hoặc không.']],
        steps: [
            { hunt: { loc: 'tinh_mo', name: 'Tinh Hài', n: 4 }, say: [['narr', 'Trong mộ sao có một tấm bia khắc tên những người chết ngoài vực. Ngươi tìm tên mấy người quen, không thấy, và thở ra.']], sayIf: [{ flag: 'ar_sp_sealed', say: [['narr', 'Trong mộ sao có một tấm bia, ai đó vừa khắc lên một câu thơ dở: "Ra khỏi sét, đi ăn mì." Ký tên Tạ Cô Hồng. Lão kiếm tiên đã ra khỏi Lôi Trạch.']] }] },
            { gather: { loc: 'khai_thien', hours: 2, label: 'Chôn những tấm vé cược thua' }, say: [['narr', 'Hàng ngàn tấm vé cược thua, mỗi tấm một cái tên. Tiền Tam Tấc muốn chôn chúng ở Khai Thiên Hoang Nguyên, nơi đất mới, chưa ai từng chết.']] },
            {
                talk: 'tien_tam_tac', loc: 'vo_cuong', choice: {
                    prompt: 'Tiền Tam Tấc đặt cuốn sổ lên bàn, ngón tay gõ lên bìa: "Ta làm nhà cái cả đời. Sổ này là thứ duy nhất ta có. Đốt đi thì người trong đó yên. Giữ lại thì có người nhớ. Còn trang của chính ngươi, ở cuối, ta chưa ghi kết quả."',
                    options: [
                        { text: 'Đốt sổ cược, để người trong sổ được yên', flag: 'ar_sn_burn', rep: { ngoai_vuc: 5 }, reward: { hours: 20 }, say: [['tien_tam_tac', 'Đốt thì đốt. Ta lấy gì mà tính nữa? ... Ừ, lấy ngón tay vậy. Mười ngón, đủ dùng.']] },
                        { text: 'Giữ sổ, ghi tiếp', flag: 'ar_sn_keep', rep: { tan_tu: 5 }, reward: { lb: true }, say: [['tien_tam_tac', 'Giữ. Ta biết ngươi sẽ nói vậy, ta cược trước rồi. Lần này ta thắng.']] },
                        { text: 'Xé trang của chính mình', flag: 'ar_sn_tear', reward: { statBless: 0.02 }, say: [['narr', 'Trang giấy cuối rách ra nhẹ như lá khô. Tiền Tam Tấc nhìn ngươi, lần đầu tiên không nói gì về tỷ lệ.'], ['tien_tam_tac', 'Không ai đặt cược được cho kẻ tự xé trang của mình. Ngươi ra khỏi sổ rồi. Đi đâu thì đi, không ai tính được nữa.']] }
                    ]
                }
            }
        ]
    },
    {
        id: 'ar_sn_3', loc: 'vo_cuong', npc: 'tien_tam_tac', title: 'Ván Của Nhà Cái', needs: [26, 1], after: 'ar_sn_2', reward: { hours: 36, goldRefs: 100, gear: ['amulet', 4] },
        intro: [['tien_tam_tac', 'Ván cuối, ván của ta. Ta cược ta sống tới ngày mai. Tỷ lệ tệ lắm: thân gần như phàm, tim già, ngồi giữa Ngoại Vực. Ngươi giúp ta thắng ván này không?']],
        steps: [
            { defend: { loc: 'phap_gioi', waves: 4, label: 'Giữ ông già may mắn qua một đêm', foes: [{ name: 'Pháp Tắc Linh', kind: 'spirit' }] }, say: [['narr', 'Pháp tắc linh trôi quanh như cá quanh mồi. Chúng bị hút về phía một ông già không có pháp tắc nào, vì ông chỉ sống bằng may mắn.']] },
            { talk: 'tien_tam_tac', loc: 'vo_cuong', say: [['tien_tam_tac', 'Sáng rồi. Ta thắng. Ván đầu tiên trong đời ta thắng mà không gian lận.'], ['tien_tam_tac', 'Ngươi biết không, năm ấy ở Vân Long, ta ghi tên ngươi một ăn năm. Ta tính sai. Ngươi là ván duy nhất ta vui vì tính sai.']] }
        ]
    }
];

/* ----- Nối vào nhiệm vụ phụ và nhân vật đã có ----- */
const ARC_LINK_QUESTS = [
    {
        id: 'lk_to_dao', loc: 'thanh_van', npc: 'to_dao', title: 'Bản Môn Quy Dày Gấp Đôi', needs: [6, 0], needsFlag: 'done:ar_an_3', reward: { hours: 10, goldRefs: 16 }, rep: { thanh_van: 3 },
        intro: [['to_dao', 'Liễu Tịch Nhan nộp lên một bản môn quy dày gấp đôi bản cũ, thêm hai mươi điều mới, điều nào cũng có tên đệ trong phần chú thích. Ta đọc hết rồi. Đệ đi với ta một vòng.']],
        steps: [
            { talk: 'lieu_tich_nhan', loc: 'thanh_van', say: [['lieu_tich_nhan', 'Sư tỷ Tô đọc hết? Cả phần chú thích? ... Ta tưởng không ai đọc phần đó.']] },
            { talk: 'to_dao', loc: 'thanh_van', say: [['to_dao', 'Ta duyệt cả hai mươi điều. Tông môn thiếu người đếm ấn đã lâu, thiếu người dám ghi lý do của kẻ có tội còn lâu hơn.']] }
        ]
    },
    {
        id: 'lk_open_van_long', loc: 'van_long', npc: 'thuong_hoi', title: 'Lụa Đen Của Kim Nương', needs: [4, 0], after: 'open_van_long', needsFlag: 'ar_kinh_sold', reward: { hours: 8, goldRefs: 14 },
        intro: [['thuong_hoi', 'Chiếc gương ngươi bán, ta để trong kho. Ba đêm liền tiểu nhị của ta mơ thấy mình chết. Ta đã gói thêm hai lớp lụa, nó vẫn nhìn xuyên qua.']],
        steps: [
            { hunt: { loc: 'van_long', name: 'Tán Tu Lang Thang', n: 4 }, say: [['narr', 'Mấy tán tu lảng vảng quanh kho thương hội, mắt đờ đẫn, như bị thứ gì trong kho gọi tới.']] },
            { talk: 'thuong_hoi', loc: 'van_long', say: [['thuong_hoi', 'Ta sẽ nộp nó làm cống phẩm lên trời. Ở dưới này không ai giữ nổi. Buôn bán thì phải biết món nào lời, món nào lỗ, món nào nên tặng cho kẻ mình ghét.']] }
        ]
    },
    {
        id: 'lk_open_huyet_sat', loc: 'huyet_sat', npc: 'huyet_nu', title: 'Bức Họa Áo Lục', needs: [8, 0], after: 'open_huyet_sat', needsFlag: 'done:ar_tt_3', reward: { hours: 12, goldRefs: 20 },
        intro: [['huyet_nu', 'Ngươi là kẻ lùng ra Lục Y. Trong hầm còn bức họa của nó. Ta muốn đốt, nhưng tay ta không nghe lời. Ngươi đốt giúp.']],
        steps: [
            { hunt: { loc: 'huyet_sat', name: 'Huyết Nô Vệ', n: 4 }, say: [['narr', 'Huyết nô vệ canh bức họa như canh bàn thờ. Trong hầm Huyết Sát, người được vẽ chân dung đều là người đã đi mà không về.']] },
            { talk: 'huyet_nu', loc: 'huyet_sat', say: [['huyet_nu', 'Lục Y với ta bị mua về cùng một ngày. Nó học pha trà, ta học cầm roi. Hai đứa đều học cách sống sót.']], sayIf: [{ flag: 'ar_tt_killed', say: [['huyet_nu', 'Lục Y với ta bị mua về cùng một ngày. Nó chết trước. Đốt bức họa đi, ở đây người chết không nên bị treo trên tường nhìn kẻ sống.']] }] }
        ]
    },
    {
        id: 'lk_tp_bat_hoang', loc: 'bat_hoang', npc: 'dau_no', title: 'Lồng Sắt Trống', needs: [11, 0], after: 'tp_bat_hoang', needsFlag: 'done:ar_nk_3', reward: { hours: 16, goldRefs: 28 },
        intro: [['dau_no', 'Cái lồng thằng giám binh trốn trong đó, ta giữ lại. Đấu nô bàn nhau xem làm gì với nó. Ngươi là người mở nó, ngươi nói.']],
        steps: [
            { hunt: { loc: 'bat_hoang', name: 'Đấu Nô', n: 3 }, say: [['narr', 'Vài đấu nô muốn đập lồng, vài người muốn giữ. Họ giải quyết bằng cách duy nhất đấu trường dạy: đánh nhau, rồi ngồi uống chung.']] },
            { talk: 'dau_no', loc: 'bat_hoang', say: [['dau_no', 'Quyết rồi: đặt lồng giữa sân, mở cửa, không ai được khóa lại. Đứa nào mới tới đấu trường thì cho chui vào một lần, rồi bước ra. Cho biết cảm giác bước ra.']] }
        ]
    },
    {
        id: 'lk_tp_hac_thi', loc: 'hac_thi', npc: 'hac_chu', title: 'Phần Của Mạc Tam Nương', needs: [12, 0], after: 'tp_hac_thi', needsFlag: 'done:ar_kk_3', reward: { hours: 16, goldRefs: 32 },
        intro: [['hac_chu', 'Phi vụ Cống Khố làm từ Hắc Thị thì phải nộp phần cho Hắc Thị. Ta không đòi tiền. Ta đòi chuyện. Kể ta nghe, chi tiết vào.']],
        steps: [
            { talk: 'tieu_quy_that', loc: 'hac_thi', say: [['tieu_quy_that', 'Kể cho Tam Nương? Thôi được, nhưng ta kể phần ta oai nhất trước. Phần ta bị kẹt tay trong ổ khóa thì bỏ qua.']] },
            { talk: 'hac_chu', loc: 'hac_thi', say: [['hac_chu', 'Hay. Hắc Thị sẽ kể chuyện này ba trăm năm, mỗi năm thêm một chi tiết. Tới năm thứ ba trăm, ngươi sẽ cao chín thước và đánh tay không với cả kho.']] }
        ]
    },
    {
        id: 'lk_bc_toc', loc: 'thien_ha', npc: 'van_nguyet', title: 'Đường Thư Dưới Mỏ', needs: [14, 1], after: 'bc_toc', needsFlag: 'done:ar_bt_3', reward: { hours: 20, goldRefs: 40 }, rep: { tan_tien: 3 },
        intro: [['van_nguyet', 'Lão Bưu đến xin một chỗ để chia thư. Ta cho lão một góc bên Thiên Hà. Giờ ngày nào cũng có tiên nô xếp hàng hỏi có thư không. Phần lớn là không. Họ vẫn xếp hàng.']],
        flagIntro: [{ flag: 'ar_bt_surrender', intro: [['van_nguyet', 'Lão Bưu được Thiên Đình phong làm tiên lại đưa thư. Thư nào cũng phải qua kiểm duyệt, lão đưa đi những lá đã bị cắt mất nửa dòng. Lão nhờ ta tìm cách gửi nửa dòng còn lại.']] }],
        steps: [
            { hunt: { loc: 'thien_ha', name: 'Tinh Giao', n: 4 }, say: [['narr', 'Tinh giao làm tổ ngay trên đường bay của những cánh hạc giấy chở thư. Dẹp chúng xong, bầu trời Thiên Hà lại đầy hạc trắng.']] },
            { talk: 'van_nguyet', loc: 'thien_ha', say: [['van_nguyet', 'Ta cũng từng nhận một lời từ dưới ấy, qua một khe truyền âm. Một câu thôi, mà ta giữ đến giờ. Người ở trên này sống được là nhờ mấy câu như thế.']] }
        ]
    },
    {
        id: 'lk_am_manh_ba', loc: 'manh_ba', npc: 'manh_ba', title: 'Bát Canh Không Chín', needs: [14, 0], after: 'am_manh_ba', needsFlag: 'done:ar_bk_3', reward: { hours: 20, goldRefs: 36 },
        intro: [['manh_ba', 'Ta còn một bát canh nấu cho con bé Tố Tố. Không ai uống thì đổ đi cũng tiếc. Ngươi ngồi xuống, ta kể chuyện bát canh này.']],
        steps: [
            { gather: { loc: 'manh_ba', hours: 1, label: 'Ngồi nghe Mạnh Bà kể chuyện' }, say: [['manh_ba', 'Canh quên nấu bằng nước Vong Xuyên và một giọt nước mắt của người uống. Bát này thiếu giọt nước mắt. Con bé không chịu khóc. Nên bát canh không bao giờ chín.']] },
            { talk: 'manh_ba', loc: 'manh_ba', say: [['manh_ba', 'Ta đổ bát canh xuống Vong Xuyên. Sông ấy quên hết, quên cả bát canh không chín này. Thế là xong một chuyện.']], sayIf: [{ flag: 'ar_bk_stay', say: [['manh_ba', 'Con bé không uống, giờ nó đứng dẫn hồn ngay trên cầu. Ta giữ bát canh này lại, đặt cạnh lò. Ngày nào nó muốn thôi đợi thì có sẵn.']] }] }
        ]
    },
    {
        id: 'lk_hh_dia_tang', loc: 'thuy_van', npc: 'dia_tang', title: 'Thư Lại Đếm Hồn', needs: [15, 0], after: 'hh_dia_tang', needsFlag: 'done:ar_sh_3', reward: { hours: 22, goldRefs: 44 }, rep: { am_ty: 3 },
        intro: [['dia_tang', 'Một thư lại ở Hoàng Tuyền gửi lên ta ba trăm tờ đơn, mỗi tờ một tên hồn bị bắt. Chữ đẹp, đánh số cẩn thận, tờ cuối ghi: "Còn nữa." Ta muốn gặp người đã cùng ông ấy điều tra.']],
        steps: [
            { talk: 'pho_mac_sau', loc: 'hoang_tuyen', say: [['pho_mac_sau', 'Bồ Tát muốn gặp ta? Ta chỉ là người đếm. Thứ nhất, ta không có áo đẹp. Thứ hai, ta bận. Thứ ba... được rồi, ta đi.']] },
            { talk: 'dia_tang', loc: 'thuy_van', say: [['dia_tang', 'Ta thề không thành Phật khi địa ngục chưa trống. Ông ấy thề không nghỉ khi sổ chưa khớp. Hai lời thề đều không có ngày xong. Cho nên ta mời ông ấy ở lại làm việc cùng.']] }
        ]
    },
    {
        id: 'lk_ln_4', loc: 'am_gioi', npc: 'hau_tho', title: 'Ngọn Đèn Cho Hồn Mang Mùi Quặng', needs: [16, 2], after: 'ln_4', needsFlag: 'done:ar_bk_3', reward: { hours: 22, goldRefs: 44 },
        intro: [['hau_tho', 'Luân hồi ta dựng có chỗ hở: những người phi thăng rồi chết trên trời, hồn không rơi về được. Ngươi đã kéo một hồn như thế về. Ta muốn biết đường ngươi đã đi.']],
        steps: [
            { hunt: { loc: 'am_gioi', name: 'Âm Hồn Lạc Lối', n: 4 }, say: [['narr', 'Trong Lục Đạo Luân Hồi có những âm hồn mang mùi quặng trời, đứng ngơ ngác ở ngã ba không bánh xe nào nhận.']] },
            { talk: 'hau_tho', loc: 'am_gioi', say: [['hau_tho', 'Ta không vá được chỗ hở trên trời, đó không phải đất của ta. Nhưng ta sẽ đặt một ngọn đèn ở đây, cho những hồn mang mùi quặng biết đường xuống. Đèn ấy mang tên cô gái không uống canh.']] }
        ]
    },
    {
        id: 'lk_gate_19_0', loc: 'da_bao', npc: 'da_bao', title: 'Món Đồ Không Định Giá', needs: [18, 1], after: 'gate_19_0', needsFlag: 'done:ar_kk_4', reward: { hours: 24, goldRefs: 70 },
        intro: [['da_bao', 'Ngươi từng cướp Cống Khố. Đừng chối, ở Đa Bảo Thị tin tức là hàng hóa. Ta có một món ngươi nên xem: thẻ tên của một chiếc gương đồng, rơi lại trên bệ.']],
        steps: [
            { hunt: { loc: 'da_bao', name: 'Thánh Giới Đạo Tặc', n: 4 }, say: [['narr', 'Đạo tặc định cướp chiếc thẻ tên trên đường giao hàng. Một tấm thẻ gỗ nhỏ, ghi: "U Minh Kính. Thu từ hạ giới. Không định giá."']] },
            { talk: 'da_bao', loc: 'da_bao', say: [['da_bao', 'Thứ duy nhất trong Cống Khố không định giá được. Ta là kẻ duy nhất bán đồ cấp Thánh, vậy mà món này ta không dám bán. Ngươi giữ thẻ. Món hàng đi đâu thì để nó đi.']] }
        ]
    },
    {
        id: 'lk_lt_thong_thien', loc: 'bich_du', npc: 'thong_thien', title: 'Chỗ Trống Ở Hàng Kiếm', needs: [21, 0], after: 'lt_thong_thien', needsFlag: 'done:ar_sp_3', reward: { hours: 26, goldRefs: 64 }, rep: { huyen_mon: 3 },
        intro: [['thong_thien', 'Trên vách Bích Du có một hàng kiếm, mỗi thanh là một đệ tử. Có một chỗ trống ta chưa bao giờ treo gì lên. Chỗ của Tạ Cô Hồng. Ngươi nói xem, nên treo gì.']],
        steps: [
            { hunt: { loc: 'bich_du', name: 'Tiệt Giáo Kiếm Tiên', n: 3 }, say: [['narr', 'Mấy kiếm tiên trẻ đòi thử kẻ dám can dự vào chuyện hàng kiếm. Thử xong, chúng im lặng nhường đường.']] },
            { talk: 'thong_thien', loc: 'bich_du', say: [['thong_thien', 'Treo một thanh kiếm gỗ. Hắn rời giáo khi trong lòng còn cầm kiếm gỗ, ta nhìn ra. Ai muốn về thì thấy thanh gỗ ấy mà biết chỗ mình vẫn còn.']], sayIf: [{ flag: 'ar_sp_killed', say: [['thong_thien', 'Đoạn Hồng Y đã rải tro ở chân cột. Vậy treo thanh kiếm sét rửa của hắn lên. Chỗ trống nào cũng phải được lấp, kể cả bằng một thanh kiếm không còn chủ.']] }] }
        ]
    },
    {
        id: 'lk_s_quan', loc: 'vo_cuong', npc: 'ly_khach', title: 'Phòng Chín Dọn Xong', needs: [25, 1], after: 's_quan', needsFlag: 'done:ar_p9_3', reward: { hours: 34, goldRefs: 90 },
        intro: [['ly_khach', 'Phòng chín trống rồi. Hay không trống, tùy ngươi đã làm gì. Ta hỏi thật: ngươi có biết ta biết từ đầu không?']],
        steps: [
            { gather: { loc: 'vo_cuong', hours: 1, label: 'Dọn phòng số chín cùng A Phúc' }, say: [['narr', 'Trong ngăn kéo phòng chín có một cuốn sổ nhỏ ghi tên từng khách từng ở đây. Trang đầu ghi bằng nét chữ của Lữ Khách: "Khách là khách. Ai cũng cần một chỗ ngồi."']] },
            { talk: 'ly_khach', loc: 'vo_cuong', say: [['ly_khach', 'Quán này mở cho kẻ không có chỗ nào khác. Kể cả thứ đó. Ta không đuổi ai. Nhưng ta cũng không cấm ai mở cửa phòng. Ăn đi.']] }
        ]
    },
    {
        id: 'lk_s_bang', loc: 'bang_phong', npc: 'han_bang', title: 'Cái Tên Khắc Trên Băng', needs: [8, 1], after: 's_bang', needsFlag: 'done:ar_ly_4b', reward: { hours: 12, goldRefs: 20 },
        intro: [['han_bang', 'Tần Vãn Chiếu khắc một cái tên lên vách băng rồi xóa đi, mỗi ngày một lần. Băng ở đây nhớ hết những gì từng khắc. Ta muốn ngươi xem nó trước khi nàng phát hiện ra.']],
        steps: [
            { hidden: { loc: 'bang_phong', label: 'Tìm vách băng khắc tên', clue: 'Vách băng phía sau chỗ Tần Vãn Chiếu luyện kiếm, nơi băng trong như nước.' }, say: [['narr', 'Vách băng khắc chồng lên nhau hàng trăm lần cùng một chữ: "Lân". Lớp mới nhất mờ hơn lớp cũ.']] },
            { talk: 'han_bang', loc: 'bang_phong', say: [['han_bang', 'Mờ dần. Thế là đúng. Đừng nói với nàng ngươi đã thấy. Người đang quên thì cần được tin rằng không ai nhìn.']] }
        ]
    }
];

const ARC_QUESTS = [...ARC_QUESTS_PHAM, ...ARC_QUESTS_TIEN, ...ARC_QUESTS_AM, ...ARC_QUESTS_CAO, ...ARC_LINK_QUESTS];

/* Tuyến truyện: tên, Giới, giọng, các nhiệm vụ và tuyến có liên quan */
const STORY_ARCS = [
    { id: 'dai_hoi', title: 'Đại Hội Vân Long', world: 'Phàm Giới', tone: 'Hài, thi đấu', quests: ['ar_dh_1', 'ar_dh_2', 'ar_dh_3', 'ar_dh_4', 'ar_dh_4b'], links: ['cong_kho', 'kiem_tien', 'so_cuoc', 'an_mach'] },
    { id: 'co_lac', title: 'Án Khí Cạn Cổ Lạc', world: 'Phàm Giới', tone: 'Trinh thám', quests: ['ar_ck_1', 'ar_ck_2', 'ar_ck_3', 'ar_ck_4'], links: ['an_mach', 'tra_tien_tuyen', 'so_hon'] },
    { id: 'u_minh_kinh', title: 'U Minh Kính', world: 'Phàm Giới', tone: 'Kinh dị, cổ vật bị nguyền', quests: ['ar_kinh_1', 'ar_kinh_2', 'ar_kinh_3', 'ar_kinh_4', 'lk_open_van_long'], links: ['cong_kho', 'hong_lien', 'phong_chin'] },
    { id: 'an_mach', title: 'Ấn Mạch Thanh Vân', world: 'Phàm Giới', tone: 'Bi kịch, phản bội trong tông', quests: ['ar_an_1', 'ar_an_2', 'ar_an_3', 'ar_an_4a', 'ar_an_4b', 'ar_an_4c', 'lk_to_dao'], links: ['co_lac', 'dai_hoi', 'muoi_nuoc_ngot', 'kiem_tien'] },
    { id: 'muoi_nuoc_ngot', title: 'Muối Và Nước Ngọt', world: 'Phàm Giới → Đất Yêu', tone: 'Tình yêu bị cấm', quests: ['ar_ly_1', 'ar_ly_2', 'ar_ly_3', 'ar_ly_4a', 'ar_ly_4b', 'ar_ly_4c', 'lk_s_bang'], links: ['an_mach', 'thu_khong_dau'] },
    { id: 'tra_tien_tuyen', title: 'Trà Ở Tiền Tuyến', world: 'Phàm Giới', tone: 'Gián điệp, ma tu nằm vùng', quests: ['ar_tt_1', 'ar_tt_2', 'ar_tt_3', 'lk_open_huyet_sat'], links: ['co_lac', 'hong_lien', 'so_cuoc'] },
    { id: 'thu_khong_dau', title: 'Túi Thư Không Đóng Dấu', world: 'Tiên Giới', tone: 'Buồn vui lẫn lộn', quests: ['ar_bt_1', 'ar_bt_2', 'ar_bt_3', 'lk_bc_toc'], links: ['chieu_gia', 'muoi_nuoc_ngot'] },
    { id: 'bay_ngan_ngay', title: 'Bảy Ngàn Ngày', world: 'Tiên Giới', tone: 'Báo thù', quests: ['ar_nk_1', 'ar_nk_2', 'ar_nk_3', 'ar_nk_4a', 'ar_nk_4b', 'ar_nk_4c', 'lk_tp_bat_hoang'], links: ['chieu_gia', 'bay_kiep', 'so_cuoc'] },
    { id: 'cong_kho', title: 'Cống Khố Vạn Tiên', world: 'Tiên Giới', tone: 'Phi vụ trộm kho', quests: ['ar_kk_1', 'ar_kk_2', 'ar_kk_3', 'ar_kk_4', 'lk_tp_hac_thi', 'lk_gate_19_0'], links: ['dai_hoi', 'u_minh_kinh', 'hong_lien'] },
    { id: 'trung_ga', title: 'Vụ Án Mười Hai Quả Trứng', world: 'Đất Yêu', tone: 'Hài, xử án', quests: ['ar_vt_1', 'ar_vt_2', 'ar_vt_3'], links: [] },
    { id: 'hon_uoc', title: 'Hôn Ước Côn Luân, Kim Ngao', world: 'Tiên Giới', tone: 'Chính trị, tình cảm', quests: ['ar_ho_1', 'ar_ho_2', 'ar_ho_3', 'ar_ho_4a', 'ar_ho_4b'], links: [] },
    { id: 'chieu_gia', title: 'Chiếu Giả Lăng Tiêu', world: 'Tiên Giới', tone: 'Âm mưu triều đình', quests: ['ar_cg_1', 'ar_cg_2', 'ar_cg_3', 'ar_cg_4a', 'ar_cg_4b', 'ar_cg_4c'], links: ['bay_ngan_ngay', 'thu_khong_dau'] },
    { id: 'vong_lap', title: 'Ngày Thứ Ba Ngàn', world: 'Tiên Giới', tone: 'Vòng lặp, ảo cảnh', quests: ['ar_vl_1', 'ar_vl_2', 'ar_vl_3', 'ar_vl_4'], links: [] },
    { id: 'bay_kiep', title: 'Bảy Kiếp Một Cây Cầu', world: 'Âm Giới', tone: 'Ký ức luân hồi', quests: ['ar_bk_1', 'ar_bk_2', 'ar_bk_3', 'ar_bk_4a', 'ar_bk_4b', 'ar_bk_4c', 'lk_am_manh_ba', 'lk_ln_4'], links: ['bay_ngan_ngay', 'doan_nguoi'] },
    { id: 'so_hon', title: 'Sổ Hồn Thiếu Ba Trăm', world: 'Âm Giới', tone: 'Trinh thám dưới Âm Ty', quests: ['ar_sh_1', 'ar_sh_2', 'ar_sh_3', 'lk_hh_dia_tang'], links: ['co_lac', 'hong_lien'] },
    { id: 'hong_lien', title: 'Hồng Liên Nở Trên Máu', world: 'Âm Giới', tone: 'Ma giáo, sử thi u tối', quests: ['ar_hl_1a', 'ar_hl_1b', 'ar_hl_2', 'ar_hl_3', 'ar_hl_4'], links: ['tra_tien_tuyen', 'u_minh_kinh', 'cong_kho', 'so_hon', 'phong_chin'] },
    { id: 'kiem_tien', title: 'Kiếm Tiên Gặm Xương', world: 'Thánh Giới', tone: 'Thầy sa ngã, bi kịch', quests: ['ar_sp_1', 'ar_sp_2', 'ar_sp_3', 'ar_sp_4a', 'ar_sp_4b', 'ar_sp_4c', 'lk_lt_thong_thien'], links: ['dai_hoi', 'an_mach', 'so_cuoc'] },
    { id: 'phong_chin', title: 'Phòng Số Chín', world: 'Thiên Ma Ngoại Vực', tone: 'Kinh dị', quests: ['ar_p9_1', 'ar_p9_2', 'ar_p9_3', 'ar_p9_4', 'lk_s_quan'], links: ['u_minh_kinh', 'hong_lien'] },
    { id: 'doan_nguoi', title: 'Đoàn Người Qua Thôn Tinh Sào', world: 'Thiên Ma Ngoại Vực', tone: 'Sinh tồn', quests: ['ar_dn_1', 'ar_dn_2', 'ar_dn_3', 'ar_dn_4'], links: ['bay_kiep'] },
    { id: 'so_cuoc', title: 'Sổ Những Người Còn Lại', world: 'Thiên Ma Ngoại Vực', tone: 'Hội ngộ, khép lại', quests: ['ar_sn_1', 'ar_sn_2', 'ar_sn_3'], links: ['dai_hoi', 'kiem_tien', 'tra_tien_tuyen', 'bay_ngan_ngay', 'hong_lien'] }
];
if (typeof window !== 'undefined') window.STORY_ARCS = STORY_ARCS;

/* Đăng ký: nhánh chọn, chỗ đứng của nhân vật, chỉ mục nhiệm vụ */
function registerArcNpc(key, locId) {
    const list = LOCATION_NPCS[locId];
    if (!list || list.includes(key)) return;
    list.splice(Math.max(0, list.length - 1), 0, key);
}

ARC_QUESTS.forEach(q => {
    expandChoiceBranches(q);
    registerArcNpc(q.npc, q.loc);
    questAllSteps(q).filter(step => step.talk && ARC_NPCS[step.talk]).forEach(step => registerArcNpc(step.talk, step.loc));
    SIDE_QUESTS.push(q);
    QUEST_INDEX[q.id] = q;
});
