/* ===========================================================
   THIÊN PHÚ CẢNH GIỚI — mỗi đại cảnh giới mở ra một khả năng mới, giữ mãi về sau.
   - has: thứ đã có sẵn trong game và mở ở đúng cảnh giới này (chỉ để kể cho người chơi biết).
   - mod: phần cộng thêm, dồn lại theo mọi cảnh giới đã qua. Chỉ số đã nhảy năm lần mỗi đại cảnh giới nên phần này
     nhỏ về số, đáng giá ở chỗ đổi cách chơi.
     dmg sát thương | guard giảm sát thương nhận | cdr hồi chiêu | qi hồi linh lực | move tốc độ | crit chí mạng
     mend hồi máu mỗi giây kể cả lúc đánh | trial giảm sát thương lôi kiếp | art hồi thần thông | vein linh mạch cho thêm
     sight tầm phát hiện vật ẩn và ẩn sĩ
   - ward: dưới 30% máu tự dựng hộ thuẫn; revive: ngã xuống thì sống lại. Hai thứ này có hồi riêng theo giờ thật.
   - TU_DO: từ Đại Thánh trở lên, mỗi cảnh giới cởi thêm một sợi dây trói của chiêu thức (hồi chiêu, linh lực).
   state.thienPhu = { ward: mốc hồi (ms), revive: mốc hồi (ms) }
=========================================================== */
const THIEN_PHU = [
    { name: 'Dẫn Khí Nhập Thể', text: 'thi triển được pháp bảo làm chiêu thức' },
    { name: 'Thần Niệm Ngự Kiếm', text: 'ngự kiếm phi hành, thu liễm khí tức để giấu hoặc giả tu vi thấp hơn' },
    { name: 'Kim Đan Hộ Thể', has: 'tự dịch chuyển khắp Phàm Giới', ward: { share: 0.2, cd: 90 }, text: 'máu tụt dưới 30% thì kim đan tự dựng hộ thuẫn dày hai phần mười sinh lực, 90 giây một lần' },
    { name: 'Nguyên Anh Bất Diệt', has: 'đủ sức khai tông lập phái', revive: { hp: 0.25, cd: 1800 }, text: 'ngã xuống thì nguyên anh giữ mạng, đứng dậy với một phần tư máu, nửa giờ một lần' },
    { name: 'Thần Thức Ngoại Phóng', art: 'suc_dia', mod: { sight: 0.6 }, text: 'thần thức tỏa xa, thấy vật ẩn và ẩn sĩ từ xa hơn 60%' },
    { name: 'Hư Thực Nhất Bộ', art: 'nguyen_than', mod: { move: 0.06 }, text: 'bước đi nửa hư nửa thực, nhanh hơn 6%' },
    { name: 'Thiên Nhân Hợp Nhất', has: 'thể chất tu được tới Tiểu Thành', mod: { mend: 0.0025 }, text: 'thân hòa với trời đất, giữa trận vẫn tự hồi 15% máu mỗi phút' },
    { name: 'Lôi Đình Thối Thể', has: 'vào động phủ lĩnh ngộ được Đạp Không, đi trên không chẳng cần phi kiếm', art: 'phap_thien', mod: { trial: 0.2 }, text: 'sét đánh mãi thành quen, lôi kiếp nhẹ hơn 20%' },
    { name: 'Nhất Niệm Thông Huyền', mod: { cdr: 0.05 }, text: 'chiêu thức hồi nhanh hơn 5%' },
    { name: 'Vũ Hóa Phi Thăng', mod: { qi: 0.15 }, text: 'bay không cần kiếm, linh lực hồi nhanh hơn 15%' },
    { name: 'Địa Mạch Đồng Tức', art: 'dinh_than', mod: { vein: 0.25 }, text: 'thở cùng địa mạch, phần tu vi linh mạch cho thêm lớn hơn một phần tư' },
    { name: 'Phá Vọng Tiên Mục', mod: { crit: 0.04 }, text: 'nhìn thấu sơ hở, chí mạng thêm 4%' },
    { name: 'Chân Nguyên Quy Nhất', has: 'tự dịch chuyển khắp Tiên Giới và Âm Giới', mod: { dmg: 0.05 }, text: 'chân nguyên thuần một khối, sát thương thêm 5%' },
    { name: 'Tụ Tán Vô Thường', art: 'tu_ly', mod: { move: 0.06, sight: 0.4 }, text: 'đi nhanh hơn 6%, thần thức xa thêm' },
    { name: 'Kim Thân Bất Hoại', has: 'thể chất tu được tới Đại Thành', mod: { guard: 0.05 }, text: 'thân đúc bằng tiên kim, sát thương nhận vào giảm 5%' },
    { name: 'Đế Uy Trấn Thế', mod: { dmg: 0.05, art: 0.1 }, text: 'sát thương thêm 5%, thần thông hồi nhanh hơn 10%' },
    { name: 'Lục Nguyên Luân Chuyển', mod: { qi: 0.2 }, text: 'sáu nguyên thay nhau nuôi thân, linh lực hồi nhanh thêm 20%' },
    { name: 'Tam Hoa Tụ Đỉnh', ward: { share: 0.3, cd: 60 }, text: 'ba đóa hoa giữ đỉnh đầu: hộ thuẫn lúc nguy dày ba phần mười, 60 giây một lần' },
    { name: 'Trảm Tam Thi', mod: { cdr: 0.05 }, text: 'chém bỏ ba cái tôi thừa, chiêu thức hồi nhanh thêm 5%' },
    { name: 'Nguyên Thần Ký Thác Thiên Đạo', art: 'dao_vuc', revive: { hp: 0.5, cd: 900 }, text: 'nguyên thần gửi trong Thiên Đạo: ngã xuống đứng dậy với nửa máu, mười lăm phút một lần' },
    { name: 'Nhất Niệm Hoa Khai', has: 'tự dịch chuyển khắp Thánh Giới', mod: { mend: 0.0025, vein: 0.25 }, text: 'tự hồi máu trong trận gấp đôi, linh mạch cho thêm một phần tư nữa' },
    { name: 'Vạn Kiếp Bất Ma', mod: { trial: 0.2, guard: 0.05 }, text: 'lôi kiếp nhẹ thêm 20%, sát thương nhận vào giảm thêm 5%; Đại Thần Thông (V) không cần chờ hồi' },
    { name: 'Thần Uy', has: 'thể chất tu được tới Viên Mãn', art: 'nhan_qua', mod: { dmg: 0.05 }, text: 'người đời coi ngươi là thần, sát thương thêm 5%; Đại Thần Thông (V) không tốn linh lực' },
    { name: 'Diệt Thiên Nhất Chỉ', mod: { crit: 0.05 }, text: 'chí mạng thêm 5%; tuyệt kỹ (R) không cần chờ hồi' },
    { name: 'Khai Thiên Tích Địa', mod: { art: 0.1 }, text: 'mở trời dựng đất chỉ là một ý niệm: tuyệt kỹ (R) không tốn linh lực' },
    { name: 'Toàn Thiên Vô Khuyết', has: 'tự dịch chuyển khắp Thiên Giới', art: 'luc_dao', mod: { mend: 0.0025 }, text: 'thân không còn chỗ khuyết, tự hồi máu trong trận nhanh thêm; chiêu 1 đến 5 hồi nhanh gấp đôi' },
    { name: 'Cực Thiên Tốc', mod: { move: 0.08 }, text: 'đi nhanh thêm 8%; chiêu 1 đến 5 chỉ tốn một nửa linh lực' },
    { name: 'Nghịch Thiên Cải Mệnh', revive: { hp: 0.8, cd: 600 }, text: 'ngã xuống đứng dậy với tám phần máu, mười phút một lần; chiêu 1 đến 5 không cần chờ hồi' },
    { name: 'Sáng Thế Chi Tức', mod: { qi: 0.3, vein: 0.5 }, text: 'linh lực hồi nhanh thêm 30%, linh mạch cho thêm một nửa nữa; mọi chiêu thức không tốn linh lực' },
    { name: 'Hỗn Độn Bất Xâm', mod: { guard: 0.05 }, text: 'sát thương nhận vào giảm thêm 5%' },
    { name: 'Hồng Mông Tử Khí', has: 'trường sinh bất lão, đan dược không tốn linh thạch', mod: { dmg: 0.08 }, text: 'sát thương thêm 8%' },
    { name: 'Chung Nguyên Vô Lượng', mod: { cdr: 0.05, art: 0.15 }, text: 'chiêu thức hồi nhanh thêm 5%, thần thông nhanh thêm 15%' },
    { name: 'Hư Vô Tự Tại', ward: { share: 0.5, cd: 30 }, text: 'lúc nguy, hư vô nuốt đòn thay: hộ thuẫn dày nửa sinh lực, 30 giây một lần' }
];

/* v: Đại Thần Thông, r: tuyệt kỹ, c: chiêu 1 đến 5. Nhập vai người khác hay tỷ thí với người thật thì không có những thứ này */
const TU_DO = { v_hoi: 21, v_linh: 22, r_hoi: 23, r_linh: 24, c_nhanh: 25, c_re: 26, c_hoi: 27, c_linh: 28 };
/* Hai chiêu vẫn cách nhau một nhịp ra tay, tính bằng giây */
const TU_DO_NHIP = { r: 0.6, c: 0.3 };
function tuDo(k) {
    if ((state?.realmIndex || 0) < TU_DO[k] || (typeof vaiNow === 'function' && vaiNow())) return false;
    return !(typeof AS_RT !== 'undefined' && AS_RT.ctx?.foes?.some(f => f.remote && !f.kiep));
}

let thienPhuMemo = { realm: -1, sum: null };
function thienPhu() {
    const realm = Math.min(THIEN_PHU.length - 1, state?.realmIndex || 0);
    if (thienPhuMemo.realm !== realm) {
        const sum = { dmg: 0, guard: 0, cdr: 0, qi: 0, move: 0, crit: 0, mend: 0, trial: 0, art: 0, vein: 0, sight: 0, ward: null, revive: null };
        THIEN_PHU.slice(0, realm + 1).forEach(t => {
            Object.entries(t.mod || {}).forEach(([k, v]) => { sum[k] += v; });
            if (t.ward) sum.ward = t.ward;
            if (t.revive) sum.revive = t.revive;
        });
        thienPhuMemo = { realm, sum };
    }
    return thienPhuMemo.sum;
}

/* Lên nhân vật mỗi lần dựng */
function thienPhuApply(e) {
    const t = thienPhu();
    e.dmgScale = (e.dmgScale || 1) * (1 + t.dmg);
    e.dmgReduce = (e.dmgReduce || 0) + t.guard;
    e.cdr = (e.cdr || 0) + t.cdr;
    e.crit = (e.crit || 0) + t.crit;
    e.moveSpeed = (e.moveSpeed || 0) + t.move;
    e.qiRegenScale = (e.qiRegenScale || 1) * (1 + t.qi);
    return e;
}

const thienPhuDuel = A => !!A.foes?.some(f => f.remote && !f.kiep);
const thienPhuCd = () => (state.thienPhu = state.thienPhu || {});

function thienPhuTick(A, p, now, dt) {
    if (p.state === 'dead') return;
    const t = thienPhu(), trial = trialActive();
    if (t.mend && !trial && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * t.mend * dt);
    if (!t.ward || trial || p.hp > p.maxHp * 0.3 || Date.now() < (thienPhuCd().ward || 0) || thienPhuDuel(A)) return;
    thienPhuCd().ward = Date.now() + t.ward.cd * 1000;
    actionAddStatus(p, { kind: 'shield', duration: 8, value: p.maxHp * t.ward.share }, now);
    A.ctx.fx.spawn?.('levelup', p.x, p.y, { element: p.elements?.[0] });
    A.ctx.fx.number?.(p.x, p.y - p.r - 34, 'Hộ thể!', 'combo');
}

/* Ngã xuống mà còn lượt giữ mạng thì đứng dậy */
function thienPhuSave(A, p) {
    const t = thienPhu().revive;
    if (!t || Date.now() < (thienPhuCd().revive || 0) || thienPhuDuel(A)) return false;
    thienPhuCd().revive = Date.now() + t.cd * 1000;
    p.hp = Math.max(1, Math.floor(p.maxHp * t.hp));
    p.invulnUntil = Math.max(p.invulnUntil || 0, A.now + 2000);
    const name = [...THIEN_PHU].slice(0, (state.realmIndex || 0) + 1).reverse().find(x => x.revive).name;
    A.ctx.fx.spawn?.('levelup', p.x, p.y, { element: p.elements?.[0] });
    A.ctx.fx.number?.(p.x, p.y - p.r - 34, `${name}!`, 'combo');
    log(`✨ ${name}: ngươi ngã xuống rồi lại đứng dậy. Lần sau phải đợi ${Math.round(t.cd / 60)} phút.`);
    return true;
}

function thienPhuText(realm) {
    const t = THIEN_PHU[realm];
    if (!t) return '';
    const art = t.art && typeof THAN_THONG !== 'undefined' ? THAN_THONG.find(a => a.id === t.art) : null;
    return `${t.text[0].toUpperCase()}${t.text.slice(1)}.${t.has ? ` Còn ${t.has}.` : ''}${art ? ` Lĩnh ngộ Đại Thần Thông ${art.name}.` : ''}`;
}

function openThienPhu() {
    const realm = state.realmIndex || 0, cd = thienPhuCd();
    const wait = kind => { const s = Math.ceil(((cd[kind] || 0) - Date.now()) / 1000); return s > 0 ? ` Còn ${formatRealDuration(s)} nữa mới dùng lại được.` : ''; };
    const last = kind => THIEN_PHU.slice(0, realm + 1).map((t, i) => (t[kind] ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    const rows = THIEN_PHU.map((t, i) => {
        if (i > realm + 1) return '';
        const next = i > realm, extra = (i === last('ward') ? wait('ward') : '') + (i === last('revive') ? wait('revive') : '');
        const old = (t.ward && i < last('ward')) || (t.revive && i < last('revive'));
        return `<div class="dp-row${next ? ' next' : ''}"><div><b>${t.name}</b><p>${next ? `Mở khi bước vào ${REALMS[i]}. ` : ''}${thienPhuText(i)}${old ? ' Đã được khả năng cao hơn thay thế.' : extra}</p></div><small>${REALMS[i]}</small></div>`;
    }).reverse().join('');
    openWorldModal('thienPhuModal', 'Khả năng cảnh giới', `<div class="dp">${rows}
        <p class="small">Mỗi đại cảnh giới mở một khả năng, giữ mãi về sau. Cảnh giới xa hơn thì phải tự bước tới mới biết. Hộ thể và giữ mạng không dùng được khi tỷ thí với người thật.</p></div>`);
}
