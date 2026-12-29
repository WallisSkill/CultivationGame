/* ===========================================================
   HỢP ĐẠO — từ Tiên Đế trở lên: đổi hệ tu tùy ý và đổi 1-1 công pháp sang công pháp khác cùng loại ô, không tốn gì.
   Món nào vẫn là món đó: giữ độ hiếm, giai, thành thạo, dòng phụ, ngọc và mã món; chỉ chiêu thức thay đổi.
   item.doi ghi công pháp gốc: giá bán tính theo nó, và nhờ nó món đã đổi không lỗi thời, không bị chặn dải cảnh giới.
   Tâm pháp: mỗi công pháp chỉ có một bản. Công pháp muốn đổi sang đã có người giữ thì hai món đổi công pháp cho nhau.
=========================================================== */
/* Bộ chuẩn mỗi hệ: ô 1-5, hạch tâm R, tâm pháp ◇1-4. Hệ thiếu chiêu thì lấy chiêu gần nhất theo bộ, ngũ hành, tộc */
const DOI_BO = {
    kiem: { active: ['tuyet_kiem', 'van_kiem', 'thien_don', 'vo_cuc', 'kim_cang'], ult: 'can_khon', tam: ['kiem_tam_quyet', 'loi_am_tam_phap', 'phu_luc_chan_kinh', 'dai_bi_tam_kinh'] },
    phat: { active: ['phuc_ma', 'dai_nhat', 'tung_dia_kim_quang', 'kim_than', 'kim_cang'], ult: 'can_khon', tam: ['hau_tho_tam_kinh', 'kim_than_bat_hoai', 'phu_luc_chan_kinh', 'dai_bi_tam_kinh'] },
    dan: { active: ['yeu_trao', 'xa_nha', 'cuong_phong', 'dan_hoa', 'hong_mong_tu_khi'], ult: 'can_khon', tam: ['truong_xuan_cong', 'kinh_cuc_quyet', 'hon_nguyen_tam_quyet', 'van_moc_truong_sinh'] },
    phap: { active: ['long_trao', 'loi_dinh', 'lang_ba_bo', 'bang_thuat', 'tu_linh'], ult: 'hon_don', tam: ['han_tuyen_tam_quyet', 'loi_am_tam_phap', 'long_hon_tam_phap', 'hong_mong_dao_kinh'] },
    ma: { active: ['phe_tam', 'cuu_u', 'bang_kich', 'huyet_hai', 'huyet_ma'], ult: 'hon_don', tam: ['sat_luc_tam_kinh', 'huyet_phe_ma_cong', 'ly_hoa_chu_thien', 'thien_ma_tam_phap'] },
    the: { active: ['ba_the', 'ho_hoa', 'tung_dia_kim_quang', 'kim_than', 'huyen_vu'], ult: 'can_khon', tam: ['hau_tho_tam_kinh', 'kim_than_bat_hoai', 'tinh_than_quyet', 'hong_mong_dao_kinh'] },
    tran: { active: ['ba_the', 'loi_dinh', 'me_hon', 'khon_long', 'tu_linh'], ult: 'can_khon', tam: ['hau_tho_tam_kinh', 'kim_than_bat_hoai', 'tinh_than_quyet', 'hong_mong_dao_kinh'] },
    yeu: { active: ['yeu_trao', 'xa_nha', 'van_thu', 'van_doc', 'thai_at'], ult: 'can_khon', tam: ['truong_xuan_cong', 'kinh_cuc_quyet', 'hon_nguyen_tam_quyet', 'van_moc_truong_sinh'] },
    doc: { active: ['yeu_trao', 'xa_nha', 'cuong_phong', 'van_doc', 'hoi_xuan'], ult: 'can_khon', tam: ['truong_xuan_cong', 'kinh_cuc_quyet', 'hon_nguyen_tam_quyet', 'van_moc_truong_sinh'] },
    long: { active: ['long_trao', 'long_tuc', 'lang_ba_bo', 'bang_thuat', 'huyen_vu'], ult: 'hon_don', tam: ['han_tuyen_tam_quyet', 'thuy_kinh_tam_phap', 'long_hon_tam_phap', 'huyen_bang_tam_phap'] },
    cam: { active: ['huyet_sat', 'liet_hoa', 'bang_kich', 'phan_thien', 'phuong_viem'], ult: 'can_khon', tam: ['sat_luc_tam_kinh', 'huyet_phe_ma_cong', 'ly_hoa_chu_thien', 'niet_ban_chan_kinh'] },
    ho: { active: ['yeu_trao', 'ho_hoa', 'me_hon', 'phong_an', 'tu_linh'], ult: 'hon_don', tam: ['han_tuyen_tam_quyet', 'thuy_kinh_tam_phap', 'tinh_than_quyet', 'huyen_bang_tam_phap'] }
};
const DOI_ULT = -1;
const DOI_MODAL = 'doiCongModal';
/* path: hệ đang xem; keep: ô để nguyên; mon: món đang chọn công pháp */
const DOI = { path: null, keep: new Set(), mon: null };

function doiOpen() { return typeof state !== 'undefined' && !!state && (state.realmIndex || 0) >= ACTION_DOI_REALM; }

function doiBoHas(path, id) {
    const bo = DOI_BO[path];
    return !!bo && (bo.ult === id || bo.active.includes(id) || bo.tam.includes(id));
}

function doiHopHe(item) { return !!(item && item.doi) && doiOpen() && doiBoHas(state.daoPath, asLbId(item)); }

function doiBlocked() {
    if (!doiOpen()) return `Tới ${REALMS[ACTION_DOI_REALM]} mới đổi được hệ tu và công pháp.`;
    if (asBattleLocked()) return 'Đang giao chiến, chưa đổi được.';
    if (coop.helping?.started) return 'Đang hỗ trợ đạo hữu, chưa đổi được.';
    if (trialActive()) return 'Đang độ kiếp, chưa đổi được.';
    return '';
}

function doiStop() {
    const why = doiBlocked();
    if (why) showToast(why, 'warn');
    return !!why;
}

/* Món mang công pháp khác, mọi thứ còn lại giữ nguyên */
function doiKhoac(it, id) {
    const base = LINH_BAO_MAP[id];
    it.doi = it.doi || asLbId(it);
    if (it.huVo && it.huVoFrom) it.huVoFrom = id;
    else it.linhBaoId = id;
    Object.assign(it, {
        name: it.huVo ? `Hư Vô · ${base.name}` : base.name, element: base.element, cooldown: base.cooldown, desc: base.desc,
        effects: JSON.parse(JSON.stringify(base.effects)),
        elements: asIsTam(it) ? asTamElements(id, asLbRarity(it), state.root?.elements || []) : actionElementsFor(id, asLbRarity(it))
    });
    return it;
}

function doiTamList() { return state.actionSkills?.tam || []; }

function doiTam(it, id) {
    const from = asLbId(it), other = doiTamList().find(x => x !== it && asLbId(x) === id);
    if (other) doiKhoac(other, from);
    doiKhoac(it, id);
}

/* Ô ◇ trống hoặc đang đặt Chung Nguyên Chí Lực: lấy bản đang có, không thì đổi một tâm pháp để dành cùng tier */
function doiTamVaoO(slot, id) {
    const list = doiTamList(), free = it => !state.board.includes(it.uid);
    const it = list.find(x => asLbId(x) === id) || list.find(x => free(x) && asLbBand(x) === asDesignOf(id).band);
    if (!it) return false;
    if (asLbId(it) !== id) doiKhoac(it, id);
    it.doi = it.doi || id;
    state.board[slot] = it.uid;
    return true;
}

/* Bộ chuẩn của hệ so với trận đang bày, mỗi ô một dòng: item là món sẽ đổi, to là công pháp đích, done là đã đúng */
function doiPlan(path) {
    const s = ensureActionSkills(), bo = DOI_BO[path], board = state.board, ultRef = s.ult ? asUltRef(s.ult) : null;
    const used = new Set([...board.filter(Boolean), ultRef?.uid]), spare = tuOwned().filter(it => !used.has(it.uid) && !asIsFlex(it) && canUseLinhBaoGrade(lbGradeOf(it)));
    const best = cat => spare.filter(it => asLbCat(it) === cat).sort((a, b) => tuPower({ ...b, doi: 1 }) - tuPower({ ...a, doi: 1 }))[0] || null;
    const row = (slot, key, name, now, to, cat) => {
        const item = now || best(cat);
        return { slot, key, name, item, to, placed: !!now, done: !!now && asLbId(now) === to && !!now.doi, note: item ? '' : `Chưa có ${name} nào để đổi. Thỉnh một món ở Truyền thừa các hệ rồi quay lại.` };
    };
    const rows = ACTION_CATEGORIES.map((c, i) => row(i, String(i + 1), c.name, asFindLb(board[i]), bo.active[i], c.id));
    if (ultRef?.type === 'relic') rows.push({ slot: DOI_ULT, key: 'R', name: 'Hạch tâm', item: null, to: null, done: true, note: `Thánh bảo ${ultRef.name} đang làm hạch tâm, để nguyên.` });
    else rows.push(row(DOI_ULT, 'R', ACTION_ULT_CAT.name, ultRef, bo.ult, 'U'));
    const open = Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, board.length - ACTION_ACTIVE_SLOTS));
    for (let k = 0; k < open; k++) {
        const slot = ACTION_ACTIVE_SLOTS + k, now = asFindLb(board[slot]), to = bo.tam[k], flex = asIsFlex(now);
        rows.push({ slot, key: `◇${k + 1}`, name: `Tâm pháp ${ACTION_TAM_TIERS[k]}`, tam: true, item: flex ? null : now, to: flex ? null : to, placed: !!now, done: flex || (!!now && asLbId(now) === to && !!now.doi), note: flex ? `${now.name} đang ở ô này, để nguyên.` : '' });
    }
    return rows;
}

function doiPlanTodo(rows) { return rows.filter(r => r.to && !r.done && (r.item || r.tam) && !DOI.keep.has(r.slot)); }

function doiPlanDo(r) {
    if (r.tam) { if (r.item) doiTam(r.item, r.to); else doiTamVaoO(r.slot, r.to); return; }
    doiKhoac(r.item, r.to);
    if (r.placed) return;
    if (r.slot === DOI_ULT) { state.actionSkills.ult = `lb:${r.item.uid}`; state.actionSkills.relic = null; }
    else state.board[r.slot] = r.item.uid;
}

function doiDone() {
    if (state.actionSkills) state.actionSkills.tamSig = null;
    AS_LB_CACHE.clear();
    SANG_RT.key = null;
    ensureActionSkills();
    renderAll();
    actionUiRefresh();
    if (modalIsVisible(document.getElementById(DOI_MODAL))) doiRender();
}

/* Đổi riêng hệ tu: tâm pháp bẩm sinh đang đặt theo hệ mới, tâm pháp nhiệm vụ và chiêu ô 1-5 để nguyên */
function doiHeTu(path) {
    if (doiStop() || !DAO_PATHS[path] || state.daoPath === path) return false;
    ensureActionSkills();
    state.daoPath = path;
    doiPlan(path).filter(r => r.tam && r.to && !r.done && !r.item?.quest).forEach(doiPlanDo);
    log(`🧭 Chuyển sang ${DAO_PATHS[path].name}. ${DAO_PATHS[path].desc}.`);
    showToast(`Đã chuyển sang ${DAO_PATHS[path].name}`, 'good');
    doiDone();
    return true;
}

/* Đổi trọn bộ, kèm chuyển hệ tu nếu đang xem hệ khác */
function doiTronBo(path = DOI.path) {
    if (doiStop() || !DOI_BO[path]) return false;
    const rows = doiPlan(path), todo = doiPlanTodo(rows), moved = state.daoPath !== path, said = [];
    if (!todo.length && !moved) return false;
    /* Tâm pháp người chơi muốn giữ thì đánh dấu, để đổi hệ tu không thay nó */
    rows.filter(r => r.tam && r.item && DOI.keep.has(r.slot)).forEach(r => { r.item.doi = r.item.doi || asLbId(r.item); });
    state.daoPath = path;
    todo.forEach(r => { const old = r.item ? r.item.name : 'ô trống'; doiPlanDo(r); said.push(`${r.key} ${old} → ${LINH_BAO_MAP[r.to].name}`); });
    if (moved) log(`🧭 Chuyển sang ${DAO_PATHS[path].name}. ${DAO_PATHS[path].desc}.`);
    if (said.length) log(`☯️ Hợp đạo ${DAO_PATHS[path].name}: ${said.join('; ')}.`);
    showToast(`${moved ? `Đã chuyển sang ${DAO_PATHS[path].name}` : `Bộ ${DAO_PATHS[path].name}`}${said.length ? `, đổi ${said.length} công pháp` : ''}`, 'good');
    DOI.keep.clear();
    doiDone();
    return true;
}

/* Đổi được sang gì: cùng loại ô; tâm pháp thì cùng tier, công pháp nhiệm vụ chỉ khi đang có */
function doiTargets(it) {
    if (!it) return [];
    const at = state.board.indexOf(it.uid), flexAt = asIsFlex(it) && at >= 0 && at < ACTION_ACTIVE_SLOTS;
    const cat = flexAt ? ACTION_CATEGORIES[at].id : asIsFlex(it) && state.actionSkills?.ult === `lb:${it.uid}` ? 'U' : asLbCat(it);
    const own = new Set(doiTamList().flatMap(x => [asLbId(x), x.doi]));
    const rank = id => (doiBoHas(state.daoPath, id) ? 0 : LINH_BAO_MAP[id].path === state.daoPath ? 1 : 2);
    return Object.keys(ACTION_LB_DESIGN).filter(id => {
        const d = asDesignOf(id);
        return LINH_BAO_MAP[id] && id !== ACTION_FLEX_LB && d.cat === cat && (cat !== 'tam' || (d.band === asLbBand(it) && (!LINH_BAO_MAP[id].quest || own.has(id))));
    }).sort((a, b) => rank(a) - rank(b) || asDesignOf(b).band - asDesignOf(a).band);
}

function doiMon(uid, id) {
    const it = asFindLb(uid);
    if (doiStop() || !it || !doiTargets(it).includes(id)) return false;
    const old = it.name, same = asLbId(it) === id;
    ensureActionSkills();
    if (asIsTam(it)) doiTam(it, id);
    else doiKhoac(it, id);
    log(same ? `☯️ Luyện lại ${it.name} cho hợp cảnh giới.` : `☯️ Đổi ${old} thành ${it.name}, giữ nguyên độ hiếm, giai, thành thạo và ngọc.`);
    showToast(same ? `Đã luyện lại ${it.name}` : `${old} → ${it.name}`, 'good');
    DOI.mon = null;
    doiDone();
    return true;
}

/* ---------- giao diện ---------- */
function doiDef(it, id) {
    const x = doiKhoac({ ...it, uid: `xem_${it.uid}_${id}` }, id), cat = asLbCat(x);
    return actionLbSkill(x, cat === 'tam' ? 'passive' : cat === 'U' ? 'ult' : 'active');
}

function doiCss() {
    if (document.getElementById('doiCongCss')) return;
    const c = ACTION_UI_INK, st = document.createElement('style');
    st.id = 'doiCongCss';
    st.textContent = `
#${DOI_MODAL} .world-modal-box { max-width:min(1000px, calc(100vw - 24px)); }
.dc-paths.dc-paths { display:grid; grid-template-columns:repeat(6,1fr); gap:6px; margin:4px 0 8px; }
.dc-paths .dc-path.dc-path { min-height:48px; padding:3px 6px; font-size:15px; line-height:1.2; }
.dc-path small { display:block; font-size:12px; font-weight:400; }
.dc-about { font-size:14px; line-height:1.45; margin:0 0 8px; }
.dc-row { display:grid; grid-template-columns:34px 38px 1fr auto; gap:4px 10px; align-items:center; min-height:56px; padding:7px 8px; background:${c.paperDeep}; border:1px solid ${c.charcoal}55; border-radius:6px; }
.dc-row > img, .dc-row > .dc-none { width:38px; height:38px; }
.dc-row.mon { grid-template-columns:38px 1fr auto; }
.dc-row.keep .dc-to, .dc-row.keep > img { opacity:.45; }
.dc-row b { font-size:15px; line-height:1.3; }
.dc-from { font-size:13px; color:${c.faded}; }
.dc-line { font-size:13px; line-height:1.4; color:${c.faded}; overflow-wrap:anywhere; }
.dc-line b { font-size:13px; color:${c.ink}; font-weight:600; }
.dc-ok { color:${c.teal}; font-size:13px; font-weight:700; }
.dc-acts { display:flex; gap:6px; }
.dc .ask-btn.ask-btn { min-height:38px; font-size:14px; padding:4px 12px; margin:0; }
.dc-foot { position:sticky; bottom:-16px; z-index:2; display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:8px; padding:10px 0 14px; background:linear-gradient(transparent, ${c.paper} 30%); }
.dc-foot .ask-btn.ask-btn { min-height:46px; font-size:16px; padding:6px 18px; }
@media (max-width:560px) {
    .dc-paths.dc-paths { grid-template-columns:repeat(3,1fr); }
    .dc-row { grid-template-columns:34px 38px 1fr; }
    .dc-acts { grid-column:1 / -1; }
    .dc .dc-acts .ask-btn.ask-btn { flex:1; min-height:44px; }
    .dc-foot { flex-wrap:nowrap; }
    .dc-foot .ask-btn.ask-btn { flex:1 1 0; white-space:normal; line-height:1.2; padding:4px 12px; }
    .dc-foot .ask-btn.main { flex-grow:1.7; }
    .dc-row.mon { grid-template-columns:38px 1fr; }
}`;
    document.head.appendChild(st);
}

function doiMeta(id) {
    const lb = LINH_BAO_MAP[id], set = ACTION_SETS[asDesignOf(id).set];
    return `${actionUiElements([lb.element])} ${lb.path ? DAO_PATHS[lb.path].name : 'Không thuộc hệ nào'}, bộ ${set ? set.name : ''}`;
}

function doiRowHTML(r) {
    const key = `<span class="ask-key ${r.tam ? 'p' : r.slot === DOI_ULT ? 'r' : ''}">${r.key}</span>`;
    if (!r.to || (!r.item && !r.tam)) return `<div class="dc-row">${key}<span class="dc-none"></span><div><b>${r.name}</b><div class="dc-line">${actionUiEsc(r.note)}</div></div></div>`;
    const it = r.item || doiTamList().find(x => asLbId(x) === r.to) || doiTamList().find(x => asLbBand(x) === asDesignOf(r.to).band), keep = DOI.keep.has(r.slot) && !r.done;
    const def = it ? doiDef(it, r.to) : null, from = r.item ? `${r.placed ? '' : 'Lấy từ túi: '}${actionUiEsc(r.item.name)}` : 'Ô trống';
    const acts = r.done ? '' : `<button class="ask-btn" onclick="doiKeep(${r.slot})">${keep ? 'Đổi món này' : 'Để nguyên'}</button>`;
    const pick = r.item ? `<button class="ask-btn" onclick="openDoiMon('${r.item.uid}')">Chọn chiêu khác</button>` : '';
    return `<div class="dc-row ${keep ? 'keep' : ''}">${key}${def ? actionUiIcon(def) : '<span class="dc-none"></span>'}
        <div><div class="dc-from">${r.name}: ${r.done ? '<span class="dc-ok">đã đúng bộ</span>' : keep ? `giữ <b>${from}</b>` : from}</div>
        <div class="dc-to"><b style="color:${def ? def.color : ''}">${r.done ? '' : r.item && asLbId(r.item) === r.to ? 'Luyện lại ' : '→ '}${actionUiEsc(LINH_BAO_MAP[r.to].name)}</b> <span class="dc-line">${doiMeta(r.to)}</span></div>
        <div class="dc-line dc-to">${actionUiSkillLine(def)}</div></div>
        <div class="dc-acts">${acts}${pick}</div></div>`;
}

function doiBoHTML() {
    const path = DOI.path, now = state.daoPath, P = DAO_PATHS[path], rows = doiPlan(path), todo = doiPlanTodo(rows), moved = path !== now;
    const chips = Object.keys(DAO_PATHS).map(id => `<button class="ask-btn dc-path ${id === path ? 'main' : ''}" aria-pressed="${id === path}" onclick="doiXem('${id}')">${DAO_PATHS[id].name}${id === now ? '<small>đang tu</small>' : ''}</button>`).join('');
    const main = todo.length ? `${moved ? `Sang ${P.name} và đổi` : 'Đổi'} ${todo.length} công pháp` : moved ? `Chuyển sang ${P.name}` : '';
    return `<div class="ask-h">Hệ tu</div><div class="dc-paths">${chips}</div>
        <p class="dc-about"><b>${P.name}</b>: ${P.desc}. ${pathRole(path).label}.</p>
        <div class="ask-h">Bộ chuẩn ${P.name}</div>
        <div class="ask-hint">Đổi 1-1, không tốn gì, đổi lại lúc nào cũng được. Món giữ nguyên độ hiếm, giai, thành thạo, dòng phụ và ngọc. Công pháp đã đổi không bị lỗi thời; chiêu mượn của hệ khác trong bộ này vẫn được tính là ${P.name}.</div>
        <div class="ask-rows">${rows.map(doiRowHTML).join('')}</div>
        <div class="dc-foot">${main ? `<button class="ask-btn main" onclick="doiTronBo()">${main}</button>` : '<span class="dc-ok">Trận đang bày đã đúng bộ này</span>'}${moved && todo.length ? '<button class="ask-btn" onclick="doiHeTu(DOI.path)">Chỉ đổi hệ tu</button>' : ''}</div>`;
}

function doiMonHTML(it) {
    const now = asLbId(it), aged = !it.doi && (actionFalloff(it) < 1 || !asBandOpen(it));
    const rows = doiTargets(it).map(id => {
        const def = doiDef(it, id), same = id === now, tags = [doiBoHas(state.daoPath, id) ? 'bộ chuẩn' : '', id === it.doi ? 'công pháp gốc' : ''].filter(Boolean).join(', ');
        const act = same && !aged ? '<span class="dc-ok">đang mang</span>' : `<button class="ask-btn main" onclick="doiMon('${it.uid}','${id}')">${same ? 'Luyện lại' : 'Đổi'}</button>`;
        return `<div class="dc-row mon">${actionUiIcon(def)}
            <div><b style="color:${def.color}">${actionUiEsc(LINH_BAO_MAP[id].name)}</b> <span class="dc-line">${doiMeta(id)}</span>${tags ? ` <span class="dc-ok">${tags}</span>` : ''}
            <div class="dc-line">${actionUiSkillLine(def)}</div></div><div class="dc-acts">${act}</div></div>`;
    }).join('');
    return `<div class="ask-tools"><button class="ask-btn" onclick="openDoiMon(null)">Về bộ chuẩn</button></div>
        <div class="ask-h">Đổi ${actionUiEsc(it.name)}</div><div class="ask-hint">${actionUiItemMeta(it)}</div>
        ${aged ? '<div class="ask-hint">Món này lệch dải cảnh giới. Luyện lại chính nó để dùng được đủ lực.</div>' : ''}
        <div class="ask-rows">${rows}</div>`;
}

function doiRender() {
    actionUiCss();
    actionUiCssExtra();
    doiCss();
    const it = DOI.mon && asFindLb(DOI.mon), old = document.querySelector(`#${DOI_MODAL} .world-modal-box`), view = it ? DOI.mon : 'bo', scroll = old && DOI.view === view ? old.scrollTop : 0;
    DOI.view = view;
    openWorldModal(DOI_MODAL, 'Hợp đạo', `<div class="ask-root dc">${it ? doiMonHTML(it) : doiBoHTML()}</div>`);
    document.querySelector(`#${DOI_MODAL} .world-modal-box`).scrollTop = scroll;
}

function openDoiCong(path) {
    if (doiStop()) return;
    Object.assign(DOI, { path: DAO_PATHS[path] ? path : state.daoPath, mon: null, view: null });
    DOI.keep.clear();
    doiRender();
}

function doiXem(path) {
    DOI.path = path;
    DOI.keep.clear();
    doiRender();
}

function doiKeep(slot) {
    if (!DOI.keep.delete(slot)) DOI.keep.add(slot);
    doiRender();
}

function openDoiMon(uid) {
    if (doiStop()) return;
    DOI.path = DOI.path || state.daoPath;
    DOI.mon = uid;
    doiRender();
}

/* Nút mở trong bảng Kỹ năng; chưa tới Tiên Đế thì ghi rõ lúc nào mở */
function doiButtonHTML() {
    return `<button class="ask-btn ${doiOpen() ? 'main' : ''}" onclick="openDoiCong()">Đổi hệ tu và công pháp${doiOpen() ? '' : ` (mở ở ${REALMS[ACTION_DOI_REALM]})`}</button>`;
}

if (typeof window !== 'undefined') Object.assign(window, { DOI, DOI_BO, openDoiCong, openDoiMon, doiXem, doiKeep, doiMon, doiTronBo, doiHeTu, doiOpen, doiHopHe });
