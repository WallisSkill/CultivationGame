/* ===========================================================
   TỐI ƯU TRẬN — chọn pháp bảo mạnh nhất cho ô 1-5 và ô R, rồi bán hết món yếu lấy linh thạch và nguyên liệu.
   Không bao giờ bán: món đang bày, tâm pháp, Chung Nguyên Chí Lực, đồ Hư Vô, món chưa tới dải cảnh giới,
   và món mà luyện đầy thành thạo thì mạnh hơn món đang bày cùng loại.
=========================================================== */
const TU_TOP = 4;                       /* số ứng viên mỗi ô đem ghép thử với nhau */
const TU_SELL_SHARE = 0.2;              /* giá bán so với giá thỉnh ở cửa hàng */
const TU_SELL_MATS = [1, 2, 3, 5, 8, 12];
const TU_ULT = 5;
const TU = { keep: new Set(), plan: null };

/* Lực của một món: giai, thành thạo, độ hiếm, lỗi thời. Không tính ngọc vì ngọc dời được */
function tuPower(it, full = false) {
    const bare = { ...it, gems: [], level: full ? LB_MAX_LEVEL : it.level };
    return asLbScale(bare, actionRealm()) * ACTION_RARITY[asLbRarity(it)].power * actionFalloff(it);
}

/* Tổng lực của một bộ, kể cả thưởng liên kết bộ, ngũ hành và tương sinh */
function tuTeam(items, power) {
    const sets = {}, els = {};
    items.forEach(it => {
        const set = asDesign(it).set;
        sets[set] = (sets[set] || 0) + 1;
        asItemElements(it).forEach(e => { els[e] = (els[e] || 0) + 1; });
    });
    const sinh = Math.min(ACTION_SINH_LINK_MAX, Object.keys(els).filter(e => els[ACTION_ELEMENT_GEN[e]]).length * ACTION_SINH_LINK);
    return items.reduce((sum, it) => {
        const own = asItemElements(it), link = own.reduce((a, e) => a + (asTierFor(ACTION_ELEMENT_LINK, els[e])?.dmg || 0), 0) / Math.max(1, own.length);
        return sum + power.get(it.uid) * (1 + (asTierFor(ACTION_SET_TIERS, sets[asDesign(it).set])?.dmg || 0) + sinh + link);
    }, 0);
}

function tuOwned() {
    return (state.inventory || []).filter(it => it && it.type === 'linhbao' && !asIsTam(it));
}

/* Bộ mạnh nhất cho 5 ô chủ động và ô R. Thánh bảo đang ở R thì để yên */
function tuBest() {
    ensureBoardState();
    const s = ensureActionSkills(), fixedUlt = !!s.ult?.startsWith('relic:'), power = new Map();
    const inPassive = new Set(state.board.slice(ACTION_ACTIVE_SLOTS).filter(Boolean));
    const owned = tuOwned().filter(it => !inPassive.has(it.uid) && canUseLinhBaoGrade(lbGradeOf(it)) && asBandOpen(it));
    owned.forEach(it => power.set(it.uid, tuPower(it)));
    const slots = [...ACTION_CATEGORIES.map((c, i) => i), ...(fixedUlt ? [] : [TU_ULT])];
    const lists = slots.map(i => {
        const list = owned.filter(it => asIsFlex(it) || (i === TU_ULT ? asLbCat(it) === 'U' : asLbCat(it) === ACTION_CATEGORIES[i].id)).sort((a, b) => power.get(b.uid) - power.get(a.uid)).slice(0, TU_TOP);
        return list.some(it => !asIsFlex(it)) ? list : [...list, null];
    });
    let best = null, score = -1;
    const pick = [];
    const walk = k => {
        if (k === lists.length) {
            const items = pick.filter(Boolean), sum = tuTeam(items, power);
            if (sum > score + 1e-9) { score = sum; best = pick.slice(); }
            return;
        }
        for (const it of lists[k]) {
            if (it && pick.includes(it)) continue;
            pick[k] = it;
            walk(k + 1);
        }
        pick.length = k;
    };
    walk(0);
    const out = Array(6).fill(null);
    slots.forEach((slot, k) => { out[slot] = best?.[k] || null; });
    return { items: out, fixedUlt };
}

/* Món đã đổi bán theo giá của công pháp gốc */
function tuSellGold(it) {
    return Math.max(1, Math.floor(lbShopPrice(LINH_BAO_MAP[it.doi || it.linhBaoId]?.cost || it.cost || 0, lbGradeOf(it)) * (1 + asLbRarity(it) * LB_SHOP_RARITY_PRICE) * TU_SELL_SHARE));
}

function tuSellMats(it) { return TU_SELL_MATS[asLbRarity(it)] || 1; }

/* Món yếu: cùng loại đã có món mạnh hơn, kể cả khi món này luyện đầy thành thạo */
function tuWeak(items) {
    const used = new Set([...items.filter(Boolean).map(it => it.uid), ...state.board.slice(ACTION_ACTIVE_SLOTS).filter(Boolean)]);
    const rest = tuOwned().filter(it => !used.has(it.uid) && !asIsFlex(it));
    const top = {};
    const bestU = items[TU_ULT] || rest.filter(it => asLbCat(it) === 'U' && asBandOpen(it) && !it.huVo).sort((a, b) => tuPower(b, true) - tuPower(a, true))[0];
    ACTION_CATEGORIES.forEach((c, i) => { top[c.id] = items[i]; });
    top.U = bestU || null;
    const weak = [], hold = [];
    rest.forEach(it => {
        const over = top[asLbCat(it)];
        if (over === it) return;
        if (!it.huVo && !it.quest && over && asBandOpen(it) && canUseLinhBaoGrade(lbGradeOf(it)) && tuPower(it, true) <= tuPower(over, true) * 1.0001) weak.push(it);
        else hold.push(it);
    });
    return { weak: weak.sort((a, b) => tuPower(a) - tuPower(b)), hold };
}

function tuMakePlan() {
    const { items, fixedUlt } = tuBest(), s = ensureActionSkills();
    const now = [...state.board.slice(0, ACTION_ACTIVE_SLOTS).map(uid => asFindLb(uid)), actionUltItem()];
    const swaps = items.map((it, i) => ({ slot: i, from: now[i] || null, to: it })).filter(x => x.to && x.to !== x.from && !(x.slot === TU_ULT && fixedUlt));
    return { items, fixedUlt, swaps, ...tuWeak(items), relic: fixedUlt ? s.ult.slice(6) : '' };
}

function tuSlotName(i) { return i === TU_ULT ? 'Hạch tâm chiêu R' : `Ô ${i + 1} · ${ACTION_CATEGORIES[i].name}`; }

function tuItemText(it) {
    return `${lbPic(it, 30)}<b style="color:${ACTION_RARITY[asLbRarity(it)].color}">${actionUiEsc(it.name)}</b> <span class="small">${ACTION_RARITY[asLbRarity(it)].name}, ${LB_GRADE_NAMES[lbGradeOf(it)]}, thành thạo ${lbMasteryPct(it)}%</span>`;
}

function openToiUuTran() {
    if (asBattleLocked()) { showToast('Đang giao chiến, chưa sắp trận được.', 'warn'); return; }
    TU.keep.clear();
    TU.plan = tuMakePlan();
    tuRender();
}

function tuSelling() { return TU.plan.weak.filter(it => !TU.keep.has(it.uid)); }

function tuRender() {
    const P = TU.plan, sell = tuSelling(), gold = sell.reduce((a, it) => a + tuSellGold(it), 0), mats = sell.reduce((a, it) => a + tuSellMats(it), 0);
    const world = worldTierOfRealm(state.realmIndex || 0).id;
    const swaps = P.swaps.map(x => `<div class="tu-row"><span class="small">${tuSlotName(x.slot)}</span><div>${x.from ? `<s>${actionUiEsc(x.from.name)}</s> → ` : ''}${tuItemText(x.to)}</div></div>`).join('')
        || '<p class="small">Trận đang bày đã là bộ mạnh nhất ngươi có.</p>';
    /* Món cùng giai với chiêu đang bày còn dùng làm vật liệu nâng phẩm */
    const grades = new Set(P.items.filter(it => it && lbGradeOf(it) < LB_MAX_GRADE).map(lbGradeOf)), fuse = P.weak.filter(it => grades.has(lbGradeOf(it)));
    const chips = P.weak.map(it => `<button class="look-chip ${TU.keep.has(it.uid) ? '' : 'active'}" aria-pressed="${!TU.keep.has(it.uid)}" onclick="tuToggle('${it.uid}')">${actionUiEsc(it.name)} · ${ACTION_RARITY[asLbRarity(it)].name}</button>`).join('');
    const kept = fuse.length && fuse.every(it => TU.keep.has(it.uid));
    openWorldModal('toiUuModal', 'Tối ưu trận', `<div class="tu">
        <h4>Sắp lại trận</h4>${swaps}${P.fixedUlt ? `<p class="small">Hạch tâm chiêu R đang là Thánh bảo ${actionUiEsc(P.relic)}, để nguyên.</p>` : ''}
        <h4>Bán món yếu${P.weak.length ? ` (${sell.length}/${P.weak.length})` : ''}</h4>
        ${P.weak.length ? `<p class="small">Món sáng là sẽ bán, chạm để giữ lại. Ngọc đang khảm được trả về túi.</p><div class="tu-chips">${chips}</div>
            ${fuse.length ? `<button class="mini-btn" onclick="tuKeepFuse()">${kept ? 'Bán cả' : 'Giữ lại'} ${fuse.length} món dùng nâng phẩm được</button>` : ''}
            <div class="tu-sum">Nhận <b>${formatNumber(gold)}</b> linh thạch và <b>${formatNumber(mats)}</b> ${MATERIAL_NAMES[world]}</div>` : '<p class="small">Không có món nào yếu hơn trận đang bày.</p>'}
        ${P.hold.length ? `<p class="small">Giữ lại ${P.hold.length} món: chưa tới dải cảnh giới, đồ hiếm đặc biệt, hoặc luyện đầy thành thạo sẽ mạnh hơn.</p>` : ''}
        <div class="loc-actions">${P.swaps.length ? `<button ${sell.length ? '' : 'class="primary"'} onclick="tuApply(false)">Chỉ sắp trận</button>` : ''}${sell.length ? `<button class="primary" onclick="tuApply(true)">${P.swaps.length ? 'Sắp trận và bán' : 'Bán'} ${sell.length} món</button>` : ''}</div>
    </div>`);
}

function tuToggle(uid) {
    if (!TU.keep.delete(uid)) TU.keep.add(uid);
    tuRender();
}

function tuKeepFuse() {
    const P = TU.plan, grades = new Set(P.items.filter(it => it && lbGradeOf(it) < LB_MAX_GRADE).map(lbGradeOf)), fuse = P.weak.filter(it => grades.has(lbGradeOf(it)));
    const all = fuse.every(it => TU.keep.has(it.uid));
    fuse.forEach(it => (all ? TU.keep.delete(it.uid) : TU.keep.add(it.uid)));
    tuRender();
}

/* Ngọc của món bị thay dời sang món mới, thừa ổ thì về túi */
function tuMoveGems(from, to) {
    while (from?.gems?.length && to && (to.gems ||= []).length < lbSockets(to)) to.gems.push(from.gems.shift());
}

function tuGemsToBag(it) {
    (it.gems || []).forEach(g => {
        const gem = { name: g.name, type: 'gem', gemKind: g.gemKind, magnitude: g.magnitude, tier: g.tier };
        ensureItemUid(gem);
        state.inventory.push(gem);
    });
    it.gems = [];
}

function tuApply(selling) {
    if (asBattleLocked()) { showToast('Đang giao chiến, chưa sắp trận được.', 'warn'); return; }
    const keep = new Set(TU.keep), plan = TU.plan = tuMakePlan(), s = ensureActionSkills();
    TU.keep = keep;
    plan.swaps.forEach(({ slot, from, to }) => {
        if (from && !plan.items.includes(from)) tuMoveGems(from, to);
        if (slot === TU_ULT) s.ult = `lb:${to.uid}`;
        else state.board[slot] = to.uid;
    });
    /* Món vừa dời sang ô khác thì ô cũ không giữ nữa */
    plan.items.forEach((it, i) => {
        if (it) return;
        if (i < TU_ULT && plan.items.some(x => x && x.uid === state.board[i])) state.board[i] = null;
        if (i === TU_ULT && !plan.fixedUlt && plan.items.some(x => x && s.ult === `lb:${x.uid}`)) s.ult = null;
    });
    if (plan.swaps.length) log(`⚜️ Tối ưu trận: ${plan.swaps.map(x => `${x.to.name} ${x.slot === TU_ULT ? 'làm hạch tâm chiêu R' : `vào ô ${x.slot + 1}`}`).join(', ')}.`);
    const sold = selling ? tuSelling() : [];
    if (sold.length) {
        const gold = sold.reduce((a, it) => a + tuSellGold(it), 0), mats = sold.reduce((a, it) => a + tuSellMats(it), 0), world = worldTierOfRealm(state.realmIndex || 0).id;
        sold.forEach(tuGemsToBag);
        const gone = new Set(sold.map(it => it.uid));
        state.inventory = state.inventory.filter(it => !(it && it.type === 'linhbao' && gone.has(it.uid)));
        state.gold += gold;
        state.mats[world] = (state.mats[world] || 0) + mats;
        log(`💰 Bán ${sold.length} pháp bảo yếu: +${formatNumber(gold)} linh thạch, +${mats} ${MATERIAL_NAMES[world]}.`);
        showToast(`+${formatNumber(gold)} linh thạch, +${mats} ${MATERIAL_NAMES[world]}`, 'good');
    } else if (plan.swaps.length) showToast('Đã sắp lại trận.', 'good');
    document.getElementById('toiUuModal').style.display = 'none';
    renderAll();
    actionUiRefresh();
}

if (typeof window !== 'undefined') Object.assign(window, { openToiUuTran, tuToggle, tuKeepFuse, tuApply });
