/* ===========================================================
   CẤP BẬC Ở TIÊN GIỚI — báo danh, nhận lệnh, lập công để thăng chức; đột phá các cảnh giới cao cần đủ bậc.
   Một cuốn sổ công, ba thời kỳ theo cốt truyện, công cũ luôn được chép sang:
   - Trước khi phá Nam Thiên Môn (m16): Thiên Đình Điện. Người chơi là nội ứng, mang thẻ tên của một tiên nô đã chết.
   - Sau m16: Nghĩa Quân Đường của Tán Tiên Minh, quân vị thay tiên vị.
   - Sau khi Tiên Đế ngã (m17): Tân Thiên Đình, Vân Nguyệt cầm sổ, vẫn dùng quân vị.
   Đứng ở đất nào thì nhận lệnh của đất đó (COURT_SEATS): đất yêu có Yêu Đình Lệnh, Âm Giới có Địa Phủ Lệnh, còn lại là sổ trên.
   Mỗi sổ ghi công riêng; đột phá chỉ cần đủ bậc ở một sổ.
   Đứng đầu bảng tranh công thì lệnh đáng giá hơn. Lệnh cũng cộng điểm thiên kiêu, tính vào Thiên Hạ Bảng.
=========================================================== */
const TIEN_VI = [
    { name: 'Tiên Đinh', minh: 'Minh Chúng', merit: 0, realm: 10 },
    { name: 'Thiên Binh', minh: 'Kỳ Thủ', merit: 30, realm: 11 },
    { name: 'Thiên Tướng', minh: 'Đà Chủ', merit: 90, realm: 12 },
    { name: 'Tuần Thiên Sứ', minh: 'Đường Chủ', merit: 200, realm: 13 },
    { name: 'Tiên Quan', minh: 'Tả Sứ', merit: 400, realm: 14 },
    { name: 'Đế Quân', minh: 'Minh Soái', merit: 700, realm: 15 }
];
/* Tên trên thẻ gỗ Bạch Lão Đầu đưa ở Vô Quang Tiên Khoáng */
const COURT_ALIAS = 'Lục Tam Sinh';
/* Thiên Đình không treo thưởng quân của mình; Tán Tiên Minh không săn đồng minh và người thoát xích */
const COURT_OWN = /Thiên Binh|Giám Binh|Đốc Công|Kim Giáp|Cự Linh|Kim Ô Vệ|Bạch Hổ Vệ|Huyền Vũ Vệ|Dao Trì Hộ Vệ/;
const MINH_ALLIES = /Đấu Nô|Dao Trì Hộ Vệ|Lang Tướng|Yêu Binh Thủ Quan|Sơn Quân|Yêu Đô Cấm Vệ|Cửu Vĩ Vệ|Hồ Mị|Mãng Tướng|Bán Long/;
const COURT_PHASES = {
    court: {
        hall: 'Thiên Đình Điện', order: 'Lệnh Thiên Đình', merit: 'công lao', rank: 'Tiên vị', spare: COURT_OWN,
        hint: 'Từ Tiên Giới trở lên, kẻ không có tên trong sổ vàng không được đột phá tiếp.',
        join: [['narr', 'Một tiên lại không ngẩng đầu, chấm bút vào sổ vàng: "Tên, quê quán, tu vi."'], ['me', `${COURT_ALIAS}. Phi thăng từ phàm giới.`], ['narr', 'Đó là cái tên trên tấm thẻ gỗ của một tiên nô đã chết. Trong sổ chi chít những cái tên giẫm lên nhau để lập công, không ai để ý một cái tên đáng lẽ phải gạch đi.']]
    },
    minh: {
        hall: 'Nghĩa Quân Đường', order: 'Lệnh Tán Tiên Minh', merit: 'nghĩa công', rank: 'Quân vị', spare: MINH_ALLIES,
        hint: 'Muốn đứng ngang Tiên Đế thì sau lưng phải có quân. Ghi tên vào sổ Tán Tiên Minh để nhận quân vị.',
        join: [['van_nguyet', 'Ghi tên thật vào đây. Sổ của Minh không nhận tên giả.'], ['me', 'Ghi rồi thì sao?'], ['van_nguyet', 'Thì có người đi theo ngươi, và có người trách ngươi. Cả hai đều cần.']],
        enter: [['van_nguyet', `Bên kia gạch tên ${COURT_ALIAS} khỏi sổ vàng rồi. Bên này ta ghi tên thật của ngươi.`], ['me', 'Công cũ thì sao?'], ['van_nguyet', 'Từng lệnh ngươi lĩnh ta đều chép lại. Diệt yêu tà thì ở sổ nào cũng là công.'], ['van_nguyet', 'Lệnh của Minh khác lệnh của trời ở một chỗ: đọc xong được phép hỏi vì sao.']]
    },
    moi: {
        hall: 'Lăng Tiêu Nghị Sự Đường', order: 'Lệnh Tân Thiên Đình', merit: 'nghĩa công', rank: 'Quân vị', spare: MINH_ALLIES,
        hint: 'Lăng Tiêu đã đổi chủ. Ghi tên vào sổ mới để nhận quân vị.',
        join: [['thai_bach', 'Ngài chưa có tên trong sổ mới. Vân cô nương dặn: ai cũng phải tự tay ghi, kể cả ngài.']],
        enter: [['thai_bach', 'Lăng Tiêu đổi chủ, lão vẫn giữ sổ. Vân cô nương bắt lão đọc to từng khoản thu cho cả điện nghe.'], ['me', 'Lệnh bây giờ là lệnh gì?'], ['thai_bach', 'Dẹp yêu tà và tàn quân. Không còn tờ nào bắt người về mỏ.'], ['thai_bach', `Công cũ của ngài tính đủ. Kể cả phần của ${COURT_ALIAS}.`]]
    }
};

/* Sổ của hai cõi không thuộc Thiên Đình. halls: nơi báo danh và nhận lệnh, kèm người giữ sổ (bỏ trống là cư dân ở đó) */
const YEU_LAND = ['yeu_ha', 'yeu_quan', 'thap_van_son', 'yeu_do', 'thanh_khau', 'hoa_long_tri', 'yeu_hoang_dien', 'kim_bang', 'phu_tang', 'bac_minh', 'yeu_dinh'];
const YEU_FRONT = ['phi_thang_tri', 'tien_khoang', 'tay_thien_mon', 'bac_thien_mon', 'dong_thien_mon', 'nam_thien_mon'];
const YEU_KIN = /Yêu Tiên|Lang Tướng|Yêu Binh Thủ Quan|Yêu Đô Cấm Vệ|Cửu Vĩ Vệ|Hồ Mị|Mãng Tướng|Bán Long|Yêu Thánh Cận Vệ|Yêu Hoàng Hộ Long|Kim Sí Bằng|Kim Ô Non|Kim Ô Vệ/;
const AM_KIN = /Thủ Vệ|Quỷ Sai|Ngưu Đầu|Phán Quan|Ngục Tốt|Đế Thính|Sổ Linh/;
const COURT_SEATS = {
    yeu: {
        hall: 'Yêu Đình Đường', order: 'Yêu Đình Lệnh', merit: 'yêu công', rank: 'Yêu vị', spare: YEU_KIN,
        halls: { yeu_ha: 'yeu_ha_chu', yeu_quan: '', yeu_do: '', yeu_hoang_dien: 'yeu_hoang' },
        names: ['Yêu Đinh', 'Yêu Binh', 'Yêu Tướng', 'Tuần Sơn Sứ', 'Yêu Soái', 'Yêu Vương'],
        rivals: ['Ngao Lăng', 'Hắc Nha', 'Bạch Vĩ Nương', 'Thiết Dực', 'Thanh Lân Tử'],
        hint: 'Đất yêu không nghe lệnh Thiên Đình. Muốn đi lại, muốn bước lên cao ở đây thì phải có công với yêu tộc.',
        /* Tân Thiên Đình đã hòa với yêu tộc thì Yêu Đình thôi đánh các cửa trời */
        hunts: loc => YEU_LAND.includes(loc.id) || ['hac_thi', 'van_tien'].includes(loc.id) || (courtPhase() !== 'moi' && YEU_FRONT.includes(loc.id)),
        join: who => [[who, 'Yêu Đình không hỏi ngươi trốn từ đâu ra. Chỉ hỏi ngươi có giao người cho Thiên Đình không.'], ['me', 'Không.'], [who, 'Vậy đặt tay lên đây. Yêu tộc không có sổ vàng, chỉ có dấu tay.'], ['narr', 'Dấu tay ngươi lún vào thân gỗ, nằm cạnh hàng ngàn dấu vuốt, dấu móng. Không ai bắt ngươi khai tên.']],
        guide: [['narr', 'Đây là đất yêu, lệnh của Thiên Đình không có giá trị. Yêu Đình tự giao việc: dẹp kẻ quấy nhiễu trên đất mình và đánh trả lính trời.']]
    },
    am: {
        hall: 'Địa Phủ Đường', order: 'Địa Phủ Lệnh', merit: 'âm công', rank: 'Âm chức', spare: AM_KIN,
        halls: { quy_mon: '', phong_do: '', thap_dien: 'diem_vuong', sinh_tu: 'phan_quan' },
        names: ['Dẫn Hồn Khách', 'Quỷ Sai', 'Câu Hồn Sứ', 'Tuần Du Sứ', 'Phán Quan', 'Minh Vương'],
        rivals: ['Dạ Tam Canh', 'Cốt Bà Bà', 'Vô Diện Lang', 'Lục Đăng', 'Hàn Tuyền Tử'],
        hint: 'Âm Giới có phép của Âm Giới. Người sống xuống đây làm việc thì phải có thẻ của Địa Phủ.',
        hunts: loc => loc.world === 'am',
        join: who => [[who, 'Người sống đi lại dưới này mà không có thẻ thì quỷ sai thấy là xích.'], ['me', 'Có thẻ thì phải làm gì?'], [who, 'Bắt hồn sổng, dẹp quỷ dữ. Dương thọ của ngươi ta không đụng tới, công thì ghi đủ.'], ['narr', 'Tấm thẻ xương lạnh ngắt. Tên ngươi đã khắc sẵn trên đó, nét khắc cũ hơn tuổi của ngươi.']],
        guide: [['narr', 'Âm Giới không thuộc Thiên Đình. Địa Phủ tự giao lệnh: bắt hồn sổng và dẹp ác quỷ.']]
    }
};

/* Đất đang đứng thuộc sổ nào */
function courtSeat(loc = (typeof state !== 'undefined' && LOCATIONS[state?.location]) || null) {
    return loc?.world === 'am' ? 'am' : YEU_LAND.includes(loc?.id) ? 'yeu' : 'tien';
}

function courtBook(seat = courtSeat()) {
    return COURT_SEATS[seat] || COURT_PHASES[courtPhase()];
}

function courtMerit(seat = courtSeat()) {
    return seat === 'tien' ? state.merit : state.courtMerits?.[seat];
}

function setCourtMerit(seat, value) {
    if (seat === 'tien') state.merit = value;
    else state.courtMerits = { ...state.courtMerits, [seat]: value };
}

function courtHallOf(id, seat = courtSeat()) {
    const loc = LOCATIONS[id];
    if (!loc || loc.world === 'pham' || courtSeat(loc) !== seat) return false;
    return COURT_SEATS[seat] ? id in COURT_SEATS[seat].halls : (loc.services || []).includes('board');
}

/* Nơi nhận lệnh gần nhất đi tới được: ưu tiên sổ của đất đang đứng, đất đó chưa mở nơi nào thì sang sổ khác cùng Giới */
function courtNearestHall() {
    const here = (typeof state !== 'undefined' && LOCATIONS[state?.location]) || null;
    if (!here || here.world === 'pham') return null;
    const gap = l => Math.hypot(l.x - here.x, l.y - here.y);
    const open = Object.values(LOCATIONS).filter(l => l.world === here.world && courtHallOf(l.id, courtSeat(l)) && (l === here || canEnterLocation(l.id))).sort((a, b) => gap(a) - gap(b));
    return (open.find(l => courtSeat(l) === courtSeat(here)) || open[0])?.id || null;
}

function courtPhase() {
    const done = (typeof state !== 'undefined' && state?.questDone) || [];
    return done.includes('m17') ? 'moi' : done.includes('m16') ? 'minh' : 'court';
}

/* Chữ của sổ đang dùng: hall, order, merit, rank */
function courtWord(key, seat = courtSeat()) {
    return courtBook(seat)[key];
}

function tienViRankName(index, seat = courtSeat()) {
    if (COURT_SEATS[seat]) return COURT_SEATS[seat].names[index];
    return courtPhase() === 'court' ? TIEN_VI[index].name : TIEN_VI[index].minh;
}

/* Lần đầu mở sổ sau khi đổi thời kỳ thì người giữ sổ mới có lời */
function greetCourtPhase() {
    const phase = courtPhase();
    if (courtSeat() !== 'tien' || state.courtPhase === phase) return;
    state.courtPhase = phase;
    state.courtOffers = [];
    if (tienViRegistered() && COURT_PHASES[phase].enter) playDialogue(COURT_PHASES[phase].enter);
}
const COURT_MERIT_BASE = 10;
const COURT_MAX_ORDERS = 5;
const COURT_OFFERS = 6;
const COURT_ANYWHERE_REALM = 13;
/* Độ khó theo mức nguy hiểm của nơi trong Giới của nó; nơi có boss cốt truyện lấy cảnh giới boss */
const COURT_GRADES = [
    { name: 'Thường', upTo: 0.33, mult: 1, kills: 6 },
    { name: 'Khó', upTo: 0.66, mult: 2, kills: 8 },
    { name: 'Hiểm', upTo: 0.99, mult: 3, kills: 10 },
    { name: 'Tử Lệnh', upTo: 1, mult: 5, kills: 12 }
];
const COURT_GOLD_REFS = 10;
const COURT_RENOWN_KILLS = 12;
const COURT_TOP_MULT = 1.5;
const COURT_RIVALS = 5;
const COURT_RIVAL_MIN = 0.4;
const COURT_RIVAL_SPREAD = 0.8;

function courtOpenHere() {
    if (state.realmIndex >= SAINT_REALM) return false;
    if (currentLocation().world !== 'pham' && tienViRegistered() && state.realmIndex >= COURT_ANYWHERE_REALM) return true;
    return courtHallOf(state.location) && (courtSeat() !== 'tien' || hasService('board'));
}

function tienViRegistered(seat = courtSeat()) {
    return courtMerit(seat) != null;
}

function tienViIndex(seat = courtSeat()) {
    if (!tienViRegistered(seat)) return -1;
    return TIEN_VI.reduce((best, rank, i) => courtMerit(seat) >= rank.merit ? i : best, 0);
}

function tienViName(seat = courtSeat()) {
    return tienViRegistered(seat) ? tienViRankName(tienViIndex(seat), seat) : 'Chưa báo danh';
}

/* Sổ ghi nhiều công nhất; chưa có tên ở đâu thì tính sổ của đất đang đứng */
function courtBestSeat() {
    return ['tien', ...Object.keys(COURT_SEATS)].filter(seat => tienViRegistered(seat)).sort((a, b) => courtMerit(b) - courtMerit(a))[0] || courtSeat();
}

function courtStatHTML() {
    const seats = ['tien', ...Object.keys(COURT_SEATS)].filter(seat => tienViRegistered(seat));
    return (seats.length ? seats : [courtSeat()]).map(seat => `<div>🏛️ ${courtWord('rank', seat)}: <span style="color:#fff">${tienViName(seat)}</span>${tienViRegistered(seat) ? ` · ${formatNumber(courtMerit(seat))} ${courtWord('merit', seat)}` : ''}</div>`).join('');
}

function tienViGate(realm) {
    if (realm >= SAINT_REALM) return null;
    const need = TIEN_VI.reduce((best, rank, i) => realm >= rank.realm ? i : best, -1);
    const seat = courtBestSeat();
    if (need < 0 || tienViIndex(seat) >= need) return null;
    return { id: `tienvi_${need}`, title: `Đạt ${courtWord('rank', seat).toLowerCase()} ${tienViRankName(need, seat)} ở ${courtWord('hall', seat)}` };
}

function courtRivals(seat = courtSeat()) {
    const next = TIEN_VI[Math.min(TIEN_VI.length - 1, tienViIndex(seat) + 1)];
    return (COURT_SEATS[seat]?.rivals || TIANJIAO_NAMES).slice(0, COURT_RIVALS).map(name => ({
        name,
        merit: Math.floor(next.merit * (COURT_RIVAL_MIN + COURT_RIVAL_SPREAD * (hashText(name) % 100) / 100))
    }));
}

function courtBoard(seat = courtSeat()) {
    return [...courtRivals(seat), { name: seat === 'tien' && courtPhase() === 'court' ? `${COURT_ALIAS} (ngươi)` : state.name, merit: courtMerit(seat) || 0, isMe: true }].sort((a, b) => b.merit - a.merit);
}

const LOCATION_BOSS_REALMS = {};
MAIN_QUESTS.forEach(q => {
    let site = null;
    questAllSteps(q).forEach(step => {
        site = step.go || step.loc || site;
        if (step.boss && site) LOCATION_BOSS_REALMS[site] = Math.max(LOCATION_BOSS_REALMS[site] || 0, BOSSES[step.boss].realm);
    });
});

function courtGrade(loc, realm) {
    const tier = WORLD_TIERS.find(w => w.id === loc.world);
    const danger = Math.max(realm, Math.min(LOCATION_BOSS_REALMS[loc.id] ?? realm, realm + 1));
    const share = tier.to > tier.from ? (danger - tier.from) / (tier.to - tier.from) : 1;
    return COURT_GRADES.find(grade => share <= grade.upTo) || COURT_GRADES[COURT_GRADES.length - 1];
}

function courtMeritReward(loc, realm, seat = courtSeat()) {
    const step = REALM_TIERS.findIndex(w => w.id === worldTierOfRealm(loc.maxR).id);
    const base = COURT_MERIT_BASE * Math.pow(2, step) * courtGrade(loc, realm).mult;
    return Math.floor(base * (courtBoard(seat)[0].isMe ? COURT_TOP_MULT : 1));
}

function courtGoldReward(loc, realm) {
    return goldRef(state.realmIndex) * COURT_GOLD_REFS * courtGrade(loc, realm).mult;
}

function courtRenownReward() {
    return renownPoints(state.realmIndex) * COURT_RENOWN_KILLS;
}

function courtRewardText(loc, realm, seat = courtSeat()) {
    return `+${formatNumber(courtMeritReward(loc, realm, seat))} ${courtWord('merit', seat)} · +${formatNumber(courtGoldReward(loc, realm))} linh thạch · +${formatNumber(courtRenownReward())} điểm thiên kiêu`;
}

/* Quái được phép ra lệnh diệt: không nhắm vào người của bên đang giao lệnh */
function courtTargets(loc, seat = courtSeat()) {
    return (loc.enemies || []).filter(e => !courtWord('spare', seat).test(e.name));
}

function courtHunts(loc, seat = courtSeat()) {
    return COURT_SEATS[seat] ? COURT_SEATS[seat].hunts(loc) : loc.world === 'tien';
}

function courtLocFits(loc) {
    return loc.minR <= (state.realmIndex || 0);
}

function courtRankFits(order) {
    const mine = (state.realmIndex || 0) * STAGES.length + (state.realmStage || 0);
    return order.realm != null && order.realm * STAGES.length + (order.stage || 0) <= mine;
}

function courtRollRank(loc) {
    const top = Math.max(loc.minR, Math.min(loc.maxR, state.realmIndex || 0));
    const realm = loc.minR + Math.floor(Math.random() * (top - loc.minR + 1));
    let stageCap = realm === loc.maxR && loc.maxS != null ? loc.maxS : STAGES.length - 1;
    if (realm === (state.realmIndex || 0)) stageCap = Math.min(stageCap, state.realmStage || 0);
    return { realm, stage: Math.floor(Math.random() * (stageCap + 1)) };
}

function courtRankText(order) {
    return `${REALMS[order.realm]} ${STAGES[order.stage]}`;
}

function courtOffers() {
    const seat = courtSeat();
    const active = state.courtOrders.map(order => order.loc);
    const offers = (state.courtOffers || []).filter(o => (o.seat || 'tien') === seat && courtRankFits(o) && !courtWord('spare').test(o.name) && courtHunts(LOCATIONS[o.loc]) && !active.includes(o.loc));
    if (offers.length) return state.courtOffers = offers;
    const pool = Object.values(LOCATIONS).filter(l => courtHunts(l) && courtTargets(l).length && courtLocFits(l) && canEnterLocation(l.id) && !active.includes(l.id));
    state.courtOffers = pool.sort(() => Math.random() - 0.5).slice(0, COURT_OFFERS)
        .map(l => {
            const targets = courtTargets(l);
            return { seat, loc: l.id, name: targets[Math.floor(Math.random() * targets.length)].name, ...courtRollRank(l) };
        });
    return state.courtOffers;
}

function migrateCourtOrders() {
    state.courtOrders = state.courtOrders || [];
    if (state.court) state.courtOrders.push(state.court);
    delete state.court;
    state.courtOrders = state.courtOrders.filter(order => courtLocFits(LOCATIONS[order.loc]));
    state.courtOrders.filter(order => !courtRankFits(order)).forEach(order => Object.assign(order, courtRollRank(LOCATIONS[order.loc])));
}

function registerTienVi() {
    if (tienViRegistered() || !courtOpenHere()) return;
    const seat = courtSeat();
    setCourtMerit(seat, 0);
    if (seat === 'tien') state.courtPhase = courtPhase();
    playDialogue(COURT_SEATS[seat] ? COURT_SEATS[seat].join(COURT_SEATS[seat].halls[state.location] || residentKey(state.location)) : courtWord('join'));
    log(`🏛️ Báo danh ở ${courtWord('hall')}: nhận ${courtWord('rank').toLowerCase()} ${tienViName()}.`);
    openCourt();
    renderAll();
}

function acceptCourtOrder(index) {
    if (!tienViRegistered() || !courtOpenHere() || state.courtOrders.length >= COURT_MAX_ORDERS) return;
    const offer = courtOffers()[index];
    if (!offer) return;
    const loc = LOCATIONS[offer.loc];
    const grade = courtGrade(loc, offer.realm);
    state.courtOrders.push({ seat: courtSeat(), loc: loc.id, name: offer.name, realm: offer.realm, stage: offer.stage, need: grade.kills, done: 0 });
    state.courtOffers.splice(index, 1);
    log(`🏛️ ${courtWord('order')} (${grade.name}): diệt ${grade.kills} ${offer.name} ${courtRankText(offer)} tại ${loc.name}.`);
    openCourt();
    renderAll();
}

function noteCourtKill(unit) {
    const order = state.courtOrders.find(o => o.name === unit.name && o.loc === state.location && o.realm === unit.realmIndex && o.stage === unit.realmStage);
    if (!order) return;
    order.done++;
    if (order.done < order.need) return;
    const seat = order.seat || 'tien';
    const before = tienViIndex(seat);
    const loc = LOCATIONS[order.loc];
    const merit = courtMeritReward(loc, order.realm, seat);
    const gold = courtGoldReward(loc, order.realm);
    setCourtMerit(seat, (courtMerit(seat) || 0) + merit);
    state.gold += gold;
    state.courtOrders = state.courtOrders.filter(o => o !== order);
    grantRenown(state.location, courtRenownReward());
    log(`🏛️ Hoàn thành ${courtWord('order', seat)}: +${merit} ${courtWord('merit', seat)}, +${formatNumber(gold)} linh thạch.`);
    if (tienViIndex(seat) > before) {
        const rank = courtWord('rank', seat).toLowerCase();
        log(`🏛️ Thăng ${rank}: ${tienViName(seat)}!`);
        showToast(`Thăng ${rank} ${tienViName(seat)}!`, 'info');
        delete state.bottleneckNotice;
        checkRealmProgress();
    }
}

function openCourt() {
    if (!tienViRegistered()) {
        openWorldModal('courtModal', `🏛️ ${courtWord('hall')}`, `<div class="small">${courtWord('hint')}</div>
            <button class="mini-btn" onclick="registerTienVi()">📝 Báo danh</button>`);
        return;
    }
    greetCourtPhase();
    const index = tienViIndex();
    const next = TIEN_VI[index + 1];
    const rows = courtBoard().map((entry, i) => `<div class="sect-row ${entry.isMe ? 'tj-me' : ''}">
        <span>${i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}.`} ${sectEscape(entry.name)}</span><b>${formatNumber(entry.merit)}</b></div>`).join('');
    const ranks = TIEN_VI.map((rank, i) => `<div class="small">${i === index ? '▶ ' : ''}${tienViRankName(i)}: ${formatNumber(rank.merit)} ${courtWord('merit')}, cần để lên ${REALMS[rank.realm]}</div>`).join('');
    const orders = state.courtOrders.map(order => `<div class="small">• ${(order.seat || 'tien') === courtSeat() ? '' : `<b>${courtWord('order', order.seat || 'tien')}</b> · `}${order.name} ${courtRankText(order)} tại ${LOCATIONS[order.loc].name} (${order.done}/${order.need}) · ${courtGrade(LOCATIONS[order.loc], order.realm).name}<br>🎁 ${courtRewardText(LOCATIONS[order.loc], order.realm, order.seat || 'tien')}</div>`).join('');
    const full = state.courtOrders.length >= COURT_MAX_ORDERS;
    const offers = courtOffers().map((offer, i) => {
        const loc = LOCATIONS[offer.loc];
        const grade = courtGrade(loc, offer.realm);
        return `<div class="market-row"><span class="small"><b>${grade.name}</b> · diệt ${grade.kills} ${offer.name} <b>${courtRankText(offer)}</b> tại ${loc.name}<br>🎁 ${courtRewardText(loc, offer.realm)}</span>
            <button class="mini-btn" ${full ? 'disabled' : ''} onclick="acceptCourtOrder(${i})">Nhận</button></div>`;
    }).join('');
    const order = `<div class="small" style="margin-top:8px"><b>Lệnh đang làm ${state.courtOrders.length}/${COURT_MAX_ORDERS}</b></div>${orders}
        <div class="small" style="margin-top:8px"><b>Lệnh có thể nhận</b></div>${offers}`;
    openWorldModal('courtModal', `🏛️ ${courtWord('hall')}`, `<div><b>${tienViName()}</b> · ${formatNumber(courtMerit())} ${courtWord('merit')}${next ? ` / ${formatNumber(next.merit)}` : ''}</div>
        ${order}
        <div class="small" style="margin-top:10px"><b>Bảng tranh công</b> (đứng đầu được ${courtWord('merit')} x${COURT_TOP_MULT})</div>${rows}
        <div class="small" style="margin-top:10px"><b>Các bậc ${courtWord('rank').toLowerCase()}</b> (mỗi sổ ghi công riêng, đủ bậc ở một sổ là được đột phá)</div>${ranks}`);
}

if (typeof window !== 'undefined') Object.assign(window, { openCourt, registerTienVi, acceptCourtOrder });
