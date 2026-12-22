/* ===========================================================
   CẤP BẬC Ở TIÊN GIỚI — báo danh, nhận lệnh, lập công để thăng chức; đột phá các cảnh giới cao cần đủ bậc.
   Một cuốn sổ công, ba thời kỳ theo cốt truyện, công cũ luôn được chép sang:
   - Trước khi phá Nam Thiên Môn (m16): Thiên Đình Điện. Người chơi là nội ứng, mang thẻ tên của một tiên nô đã chết.
   - Sau m16: Nghĩa Quân Đường của Tán Tiên Minh, quân vị thay tiên vị.
   - Sau khi Tiên Đế ngã (m17): Tân Thiên Đình, Vân Nguyệt cầm sổ, vẫn dùng quân vị.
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

function courtPhase() {
    const done = (typeof state !== 'undefined' && state?.questDone) || [];
    return done.includes('m17') ? 'moi' : done.includes('m16') ? 'minh' : 'court';
}

/* Chữ của thời kỳ hiện tại: hall, order, merit, rank */
function courtWord(key) {
    return COURT_PHASES[courtPhase()][key];
}

function tienViRankName(index) {
    return courtPhase() === 'court' ? TIEN_VI[index].name : TIEN_VI[index].minh;
}

/* Lần đầu mở sổ sau khi đổi thời kỳ thì người giữ sổ mới có lời */
function greetCourtPhase() {
    const phase = courtPhase();
    if (state.courtPhase === phase) return;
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
    if (tienViRegistered() && state.realmIndex >= COURT_ANYWHERE_REALM) return true;
    return currentLocation().world !== 'pham' && hasService('board');
}

function tienViRegistered() {
    return state.merit != null;
}

function tienViIndex() {
    if (!tienViRegistered()) return -1;
    return TIEN_VI.reduce((best, rank, i) => state.merit >= rank.merit ? i : best, 0);
}

function tienViName() {
    return tienViRegistered() ? tienViRankName(tienViIndex()) : 'Chưa báo danh';
}

function tienViGate(realm) {
    if (realm >= SAINT_REALM) return null;
    const need = TIEN_VI.reduce((best, rank, i) => realm >= rank.realm ? i : best, -1);
    if (need < 0 || tienViIndex() >= need) return null;
    return { id: `tienvi_${need}`, title: `Đạt ${courtWord('rank').toLowerCase()} ${tienViRankName(need)} ở ${courtWord('hall')}` };
}

function courtRivals() {
    const next = TIEN_VI[Math.min(TIEN_VI.length - 1, tienViIndex() + 1)];
    return TIANJIAO_NAMES.slice(0, COURT_RIVALS).map(name => ({
        name,
        merit: Math.floor(next.merit * (COURT_RIVAL_MIN + COURT_RIVAL_SPREAD * (hashText(name) % 100) / 100))
    }));
}

function courtBoard() {
    return [...courtRivals(), { name: courtPhase() === 'court' ? `${COURT_ALIAS} (ngươi)` : state.name, merit: state.merit || 0, isMe: true }].sort((a, b) => b.merit - a.merit);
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

function courtMeritReward(loc, realm) {
    const step = REALM_TIERS.findIndex(w => w.id === worldTierOfRealm(loc.maxR).id);
    const base = COURT_MERIT_BASE * Math.pow(2, step) * courtGrade(loc, realm).mult;
    return Math.floor(base * (courtBoard()[0].isMe ? COURT_TOP_MULT : 1));
}

function courtGoldReward(loc, realm) {
    return goldRef(state.realmIndex) * COURT_GOLD_REFS * courtGrade(loc, realm).mult;
}

function courtRenownReward() {
    return renownPoints(state.realmIndex) * COURT_RENOWN_KILLS;
}

function courtRewardText(loc, realm) {
    return `+${formatNumber(courtMeritReward(loc, realm))} ${courtWord('merit')} · +${formatNumber(courtGoldReward(loc, realm))} linh thạch · +${formatNumber(courtRenownReward())} điểm thiên kiêu`;
}

/* Quái được phép ra lệnh diệt: không nhắm vào người của bên đang giao lệnh */
function courtTargets(loc) {
    return (loc.enemies || []).filter(e => !courtWord('spare').test(e.name));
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
    const world = currentLocation().world;
    const active = state.courtOrders.map(order => order.loc);
    const offers = (state.courtOffers || []).filter(o => courtRankFits(o) && !courtWord('spare').test(o.name) && LOCATIONS[o.loc].world === world && !active.includes(o.loc));
    if (offers.length) return state.courtOffers = offers;
    const pool = Object.values(LOCATIONS).filter(l => l.world === world && courtTargets(l).length && courtLocFits(l) && canEnterLocation(l.id) && !active.includes(l.id));
    state.courtOffers = pool.sort(() => Math.random() - 0.5).slice(0, COURT_OFFERS)
        .map(l => {
            const targets = courtTargets(l);
            return { loc: l.id, name: targets[Math.floor(Math.random() * targets.length)].name, ...courtRollRank(l) };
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
    state.merit = 0;
    state.courtPhase = courtPhase();
    playDialogue(courtWord('join'));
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
    state.courtOrders.push({ loc: loc.id, name: offer.name, realm: offer.realm, stage: offer.stage, need: grade.kills, done: 0 });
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
    const before = tienViIndex();
    const loc = LOCATIONS[order.loc];
    const merit = courtMeritReward(loc, order.realm);
    const gold = courtGoldReward(loc, order.realm);
    state.merit += merit;
    state.gold += gold;
    state.courtOrders = state.courtOrders.filter(o => o !== order);
    grantRenown(state.location, courtRenownReward());
    log(`🏛️ Hoàn thành ${courtWord('order')}: +${merit} ${courtWord('merit')}, +${formatNumber(gold)} linh thạch.`);
    if (tienViIndex() > before) {
        const rank = courtWord('rank').toLowerCase();
        log(`🏛️ Thăng ${rank}: ${tienViName()}!`);
        showToast(`Thăng ${rank} ${tienViName()}!`, 'info');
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
    const orders = state.courtOrders.map(order => `<div class="small">• ${order.name} ${courtRankText(order)} tại ${LOCATIONS[order.loc].name} (${order.done}/${order.need}) · ${courtGrade(LOCATIONS[order.loc], order.realm).name}<br>🎁 ${courtRewardText(LOCATIONS[order.loc], order.realm)}</div>`).join('');
    const full = state.courtOrders.length >= COURT_MAX_ORDERS;
    const offers = courtOffers().map((offer, i) => {
        const loc = LOCATIONS[offer.loc];
        const grade = courtGrade(loc, offer.realm);
        return `<div class="market-row"><span class="small"><b>${grade.name}</b> · diệt ${grade.kills} ${offer.name} <b>${courtRankText(offer)}</b> tại ${loc.name}<br>🎁 ${courtRewardText(loc, offer.realm)}</span>
            <button class="mini-btn" ${full ? 'disabled' : ''} onclick="acceptCourtOrder(${i})">Nhận</button></div>`;
    }).join('');
    const order = `<div class="small" style="margin-top:8px"><b>Lệnh đang làm ${state.courtOrders.length}/${COURT_MAX_ORDERS}</b></div>${orders}
        <div class="small" style="margin-top:8px"><b>Lệnh có thể nhận</b></div>${offers}`;
    openWorldModal('courtModal', `🏛️ ${courtWord('hall')}`, `<div><b>${tienViName()}</b> · ${formatNumber(state.merit)} ${courtWord('merit')}${next ? ` / ${formatNumber(next.merit)}` : ''}</div>
        ${order}
        <div class="small" style="margin-top:10px"><b>Bảng tranh công</b> (đứng đầu được ${courtWord('merit')} x${COURT_TOP_MULT})</div>${rows}
        <div class="small" style="margin-top:10px"><b>Các bậc ${courtWord('rank').toLowerCase()}</b></div>${ranks}`);
}

if (typeof window !== 'undefined') Object.assign(window, { openCourt, registerTienVi, acceptCourtOrder });
