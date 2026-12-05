/* Bảng Kỹ năng: trận pháp bảo là thanh kỹ năng — 5 ô chủ động (phím 1-5), các ô sau là tâm pháp tự phát, thêm ô Thánh bảo (phím R) */
const ACTION_UI = { pick: null };
const ACTION_UI_MODAL = 'actionSkillsModal';
const ACTION_UI_INK = { paper: '#e8dcc4', paperDeep: '#ddcfb2', ink: '#1a1714', charcoal: '#2a2622', cinnabar: '#a8322a', gold: '#c9a35a', teal: '#3e5a52', faded: '#6b6156' };

function actionUiCss() {
    if (typeof document === 'undefined' || document.getElementById('actionSkillsCss')) return;
    const c = ACTION_UI_INK;
    const st = document.createElement('style');
    st.id = 'actionSkillsCss';
    st.textContent = `
.ask-root { font-family:'Noto Serif','Noto Serif Display',serif; color:${c.ink}; background:${c.paper}; border:3px double ${c.charcoal}; padding:10px 12px; border-radius:2px; max-width:100%; box-sizing:border-box; }
.ask-root * { box-sizing:border-box; }
.ask-h { font-weight:700; font-size:15px; color:${c.cinnabar}; border-bottom:1px solid ${c.gold}; padding:6px 0 3px; margin:10px 0 6px; letter-spacing:.5px; }
.ask-h:first-child { margin-top:0; }
.ask-hint { font-size:12.5px; color:${c.faded}; margin:2px 0 6px; line-height:1.45; }
.ask-rows { display:flex; flex-direction:column; gap:4px; }
.ask-row { display:flex; align-items:center; gap:8px; width:100%; min-height:44px; padding:5px 8px; background:${c.paperDeep}; border:1px solid ${c.charcoal}33; border-left:4px solid ${c.gold}; cursor:pointer; }
.ask-row:hover { border-color:${c.charcoal}88; }
.ask-row.pick { outline:2px solid ${c.cinnabar}; background:#f0e4cc; }
.ask-row.lock { opacity:.55; cursor:default; }
.ask-row.reserve { border-left-color:${c.faded}; }
.ask-key { flex:0 0 30px; height:30px; line-height:28px; text-align:center; font-weight:700; border:1px solid ${c.charcoal}; background:${c.ink}; color:${c.gold}; font-size:13px; }
.ask-key.p { border-radius:50%; background:${c.teal}; color:${c.paper}; }
.ask-key.r { background:${c.cinnabar}; color:${c.paper}; }
.ask-ic { flex:0 0 30px; font-size:22px; text-align:center; }
.ask-b { flex:1 1 auto; min-width:0; }
.ask-n { font-weight:700; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.ask-m { font-size:12px; color:${c.faded}; line-height:1.4; overflow-wrap:anywhere; }
.ask-m b { color:${c.ink}; font-weight:600; }
.ask-acts { flex:0 0 auto; display:flex; flex-wrap:wrap; gap:4px; justify-content:flex-end; max-width:46%; }
.ask-btn { font-family:inherit; font-size:12px; padding:3px 8px; border:1px solid ${c.charcoal}; background:${c.paper}; color:${c.ink}; cursor:pointer; white-space:nowrap; }
.ask-btn:hover { background:${c.gold}; }
.ask-btn.main { background:${c.cinnabar}; color:${c.paper}; border-color:${c.cinnabar}; }
.ask-btn:disabled { opacity:.45; cursor:not-allowed; background:${c.paper}; }
.ask-tools { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
.ask-empty { font-size:12.5px; color:${c.faded}; padding:6px 2px; }
.ask-bar { display:flex; flex-wrap:wrap; gap:4px; margin:4px 0 6px; align-items:center; }
.ask-cell { width:40px; height:40px; display:flex; align-items:center; justify-content:center; position:relative; font-size:20px; border:1px solid ${c.charcoal}; background:${c.paperDeep}; color:${c.ink}; cursor:pointer; }
.ask-cell.p { border-radius:50%; }
.ask-cell.pick { outline:2px solid ${c.cinnabar}; }
.ask-cell.lock { opacity:.4; cursor:default; }
.ask-cell i { position:absolute; left:2px; top:0; font-style:normal; font-size:10px; color:${c.cinnabar}; font-weight:700; font-family:'Ma Shan Zheng','Noto Serif',serif; }
.ask-gap { width:10px; }
@media (max-width:560px) { .ask-row { flex-wrap:wrap; } .ask-acts { max-width:100%; flex-basis:100%; justify-content:flex-start; padding-left:38px; } }
`;
    document.head.appendChild(st);
}

function actionUiEsc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function actionUiPct(v) { return `${Math.round(v * 100)}%`; }
function actionUiColor(element) { return (typeof LB_ELEMENT_COLORS !== 'undefined' && LB_ELEMENT_COLORS[element]) || ACTION_UI_INK.gold; }
function actionUiLocked() { return (typeof ActionArena !== 'undefined' && ActionArena.running) || (typeof window !== 'undefined' && !!window._battleActive); }

function actionUiBoard() {
    if (typeof ensureBoardState !== 'function' || typeof state === 'undefined') return [];
    ensureBoardState();
    return state.board.map(uid => uid ? state.inventory.find(it => it && it.uid === uid) || null : null);
}

function actionUiSlotLabel(i) {
    if (i < ACTION_ACTIVE_SLOTS) return { key: String(i + 1), cls: '', name: `Phím ${i + 1}` };
    if (i < ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS) return { key: `◇${i - ACTION_ACTIVE_SLOTS + 1}`, cls: 'p', name: `Tâm pháp ${i - ACTION_ACTIVE_SLOTS + 1}` };
    return { key: '·', cls: 'p', name: 'Ô dự bị' };
}

function actionUiSkillLine(def) {
    if (!def) return '';
    const p = def.params || {};
    const parts = [`<b>${actionUiEsc(def.templateName)}</b>`];
    if (def.type) parts.push(actionUiEsc(ActionSkills.typeName(def.type)));
    if (actionUiDmgType(def)) parts.push(`sát thương ${actionUiEsc(actionUiDmgType(def).toLowerCase())}`);
    if (def.power > 0) {
        const n = p.count || p.strikes || p.blades || p.segments || p.rings || 0;
        const per = actionUiPct(def.power * def.scale);
        parts.push(n > 1 ? `${n} × ${per} công` : `${per} công`);
    }
    if (p.burn) parts.push(`thiêu ${actionUiPct(p.burn * def.scale)}/giây`);
    if (p.slow) parts.push(`chậm ${actionUiPct(p.slow[0])}`);
    if (p.root) parts.push(`trói ${p.root}s`);
    if (p.stun) parts.push(`${p.stunChance != null ? `${actionUiPct(p.stunChance)} ` : ''}choáng ${(+p.stun).toFixed(1)}s`);
    if (p.lifesteal) parts.push(`hút máu ${actionUiPct(p.lifesteal)}`);
    if (p.shield) parts.push(`hộ thuẫn ${actionUiPct(p.shield)} HP`);
    if (p.thorns) parts.push(`phản ${actionUiPct(p.thorns)}`);
    if (p.heal) parts.push(`hồi ${actionUiPct(p.heal)} HP`);
    if (p.atkUp) parts.push(`công +${actionUiPct(p.atkUp)}`);
    if (p.haste) parts.push(`tốc +${actionUiPct(p.haste)}`);
    if (def.guard) parts.push('ngọc hộ thuẫn');
    parts.push(def.slotKind === 'passive' ? `tự phát mỗi ${def.interval.toFixed(1)}s` : `hồi ${def.cooldown.toFixed(1)}s · ${def.qi} linh lực`);
    return parts.join(' · ');
}

/* Dòng phụ của linh bảo: phẩm dòng tô màu, dòng Hư Vô đặc biệt đánh dấu ✦ */
function actionUiAffixLine(item) {
    if (!item || typeof lbAffixList !== 'function') return '';
    const rows = lbAffixList(item).map(a => `<span style="color:${a.color}">${actionUiEsc(a.label)} +${actionUiPct(a.value)}</span>`);
    (typeof lbSpecialList === 'function' ? lbSpecialList(item) : []).forEach(x => rows.push(`<span style="color:#b388ff">✦ ${actionUiEsc(x.label)} ${actionUiPct(x.value)}</span>`));
    return rows.length ? `<div class="ask-m">${rows.join(' · ')}</div>` : '';
}

function actionUiDmgType(def) {
    if (!def || !def.dmgType || typeof DMG_TYPES === 'undefined' || !DMG_TYPES[def.dmgType]) return '';
    return DMG_TYPES[def.dmgType].label;
}

function actionUiItemMeta(item) {
    const grade = typeof lbGradePlain === 'function' ? lbGradePlain(item) : '';
    const gems = typeof lbGemIcons === 'function' ? lbGemIcons(item) : '';
    const path = typeof lbPathOf === 'function' ? lbPathOf(item) : null;
    const pathTag = path && typeof DAO_PATHS !== 'undefined' && DAO_PATHS[path] ? ` · ${DAO_PATHS[path].icon} ${DAO_PATHS[path].name}${path === state.daoPath ? ' (hợp đạo)' : ''}` : '';
    return `${actionUiEsc(grade)} · ${actionUiEsc(item.element || '')}${actionUiEsc(pathTag)}${gems ? ` · ngọc ${gems}` : ''}`;
}

function actionUiSlotRow(item, i, size) {
    const lab = actionUiSlotLabel(i);
    const picked = ACTION_UI.pick === i;
    if (i >= size) {
        return `<div class="ask-row lock"><span class="ask-key ${lab.cls}">${lab.key}</span><span class="ask-ic">🔒</span>
            <div class="ask-b"><div class="ask-n">${lab.name}</div><div class="ask-m">Chưa mở — trận pháp thêm ô nhờ Đạo Tổ, phần thưởng nhiệm vụ, Thiên Ma Cốt hay bế quan ở Hư Vô Tọa.</div></div></div>`;
    }
    const kind = i < ACTION_ACTIVE_SLOTS ? 'active' : 'passive';
    const reserve = i >= ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS;
    const def = item && !reserve ? ActionSkills.lbSkill(item, kind) : null;
    const body = item
        ? `<div class="ask-n" style="color:${actionUiColor(item.element)}">${actionUiEsc(item.name)}</div>
           <div class="ask-m">${actionUiItemMeta(item)}</div>
           <div class="ask-m">${reserve ? 'Ô dự bị: không ra chiêu trong trận.' : actionUiSkillLine(def)}</div>
           ${actionUiAffixLine(item)}`
        : `<div class="ask-n">${lab.name}</div><div class="ask-m">${picked ? 'Chọn một pháp bảo bên dưới để gắn vào ô này.' : 'Trống — bấm để chọn ô.'}</div>`;
    const icon = item ? (def ? def.icon : (typeof lbItemIcon === 'function' ? lbItemIcon(item) : '⚜️')) : '·';
    return `<div class="ask-row ${picked ? 'pick' : ''} ${reserve ? 'reserve' : ''}" style="${item ? `border-left-color:${actionUiColor(item.element)}` : ''}" onclick="actionUiPickSlot(${i})">
        <span class="ask-key ${lab.cls}">${lab.key}</span><span class="ask-ic">${icon}</span>
        <div class="ask-b">${body}</div>
        <div class="ask-acts">${item ? `<button class="ask-btn" onclick="event.stopPropagation();actionUiUnequip(${i})">Gỡ</button>` : ''}</div></div>`;
}

function actionUiRelicHTML() {
    const s = ensureActionSkills();
    const relics = ActionSkills.relics();
    const cur = s && s.relic ? relics.find(r => r.name === s.relic) : null;
    const curDef = cur ? ActionSkills.relicSkill(cur) : null;
    const curHud = cur ? ActionSkills.relicHud() : null;
    const head = `<div class="ask-row" style="border-left-color:${ACTION_UI_INK.cinnabar};cursor:default">
        <span class="ask-key r">R</span><span class="ask-ic">${curDef ? curDef.icon : '·'}</span>
        <div class="ask-b">${cur
            ? `<div class="ask-n">${actionUiEsc(cur.name)} <span class="ask-m">· còn <b>${curHud.charges}</b>/${curHud.maxCharges} lần</span></div>
               <div class="ask-m">${curDef ? `<b>${actionUiEsc(curDef.templateName)}</b> · ${curDef.power > 0 ? `${actionUiPct(curDef.power * curDef.scale)} công · ` : ''}hồi ${curDef.cooldown.toFixed(1)}s${curDef.saint ? ` · tuyệt kỹ của ${actionUiEsc(curDef.saint)}` : ''} · chỉ dùng khi đối đầu Boss` : ''}</div>`
            : '<div class="ask-n">Ô Thánh bảo</div><div class="ask-m">Trống. Thánh bảo của Thánh Nhân là tuyệt kỹ chỉ dùng được khi đối đầu Boss; mỗi lần dùng mất một lượt, hết lượt thì tan biến.</div>'}</div>
        <div class="ask-acts">${cur ? '<button class="ask-btn" onclick="actionUiRelic(-1)">Gỡ</button>' : ''}</div></div>`;
    const rows = relics.map((r, i) => ({ r, i })).filter(x => x.r !== cur).map(({ r, i }) => {
        const d = ActionSkills.relicSkill(r);
        return `<div class="ask-row" style="border-left-color:${ACTION_UI_INK.cinnabar}55;cursor:default"><span class="ask-key r">·</span><span class="ask-ic">${d ? d.icon : '💠'}</span>
            <div class="ask-b"><div class="ask-n">${actionUiEsc(r.name)}</div><div class="ask-m">${d ? `<b>${actionUiEsc(d.templateName)}</b> · ` : ''}${r.uses > 0 ? r.uses : '?'} lần · ${actionUiEsc(r.effect || '')}</div></div>
            <div class="ask-acts"><button class="ask-btn main" onclick="actionUiRelic(${i})">Trang bị</button></div></div>`;
    }).join('');
    return head + rows;
}

function actionUiOwnedHTML(board) {
    const inv = Array.isArray(state.inventory) ? state.inventory : [];
    const owned = inv.map((it, idx) => ({ it, idx })).filter(x => x.it && x.it.type === 'linhbao')
        .sort((a, b) => (typeof lbGradeOf === 'function' ? lbGradeOf(b.it) - lbGradeOf(a.it) : 0) || (b.it.level || 1) - (a.it.level || 1));
    if (!owned.length) return '<div class="ask-empty">Chưa có pháp bảo nào. Pháp bảo đến từ kỳ ngộ, cửa hàng, Truyền thừa, Chợ Đen và phần thưởng sau trận.</div>';
    const pick = ACTION_UI.pick;
    const pickKind = pick == null ? null : pick < ACTION_ACTIVE_SLOTS ? 'active' : 'passive';
    return owned.map(({ it, idx }) => {
        const at = board.findIndex(b => b && b.uid === it.uid);
        const usable = typeof canUseLinhBaoGrade !== 'function' || canUseLinhBaoGrade(lbGradeOf(it));
        const a = ActionSkills.lbSkill(it, 'active'), p = ActionSkills.lbSkill(it, 'passive');
        const where = at >= 0 ? `<b>đang ở ${actionUiSlotLabel(at).name.toLowerCase()}</b>` : 'trong túi';
        const shown = pickKind === 'passive' ? p : a;
        const btns = [];
        if (pick != null && usable && at !== pick) btns.push(`<button class="ask-btn main" onclick="actionUiEquip('${it.uid}')">Gắn vào ${actionUiSlotLabel(pick).name.toLowerCase()}</button>`);
        if (!usable) btns.push('<span class="ask-m">Cảnh giới chưa đủ</span>');
        if (typeof lbFuseReady === 'function' && typeof fuseLinhBao === 'function' && lbGradeOf(it) < LB_MAX_GRADE) {
            btns.push(`<button class="ask-btn" ${lbFuseReady(it) ? '' : 'disabled'} title="${lbFuseReady(it) ? 'Hợp nhất lên giai sau' : 'Cần thành thạo 100%'}" onclick="actionUiFuse(${idx})">🔥 Hợp nhất</button>`);
        }
        if ((it.gems || []).length && typeof detachGems === 'function') btns.push(`<button class="ask-btn" onclick="actionUiDetach('${it.uid}')">⛏️ Tháo ngọc</button>`);
        return `<div class="ask-row" style="border-left-color:${actionUiColor(it.element)};cursor:default">
            <span class="ask-key ${at >= ACTION_ACTIVE_SLOTS ? 'p' : ''}">${at >= 0 ? actionUiSlotLabel(at).key : '–'}</span><span class="ask-ic">${shown ? shown.icon : '⚜️'}</span>
            <div class="ask-b"><div class="ask-n" style="color:${actionUiColor(it.element)}">${actionUiEsc(it.name)}</div>
            <div class="ask-m">${actionUiItemMeta(it)} · ${where}</div>
            <div class="ask-m">Chủ động: ${actionUiSkillLine(a)}</div>
            <div class="ask-m">Tâm pháp: ${actionUiSkillLine(p)}</div>
            ${actionUiAffixLine(it)}</div>
            <div class="ask-acts">${btns.join('')}</div></div>`;
    }).join('');
}

/* Thanh gọn: dùng cho tab Trận pháp bên hông và đầu bảng Kỹ năng */
function actionSkillBarHTML(fromSide) {
    actionUiCss();
    const board = actionUiBoard();
    const total = Math.max(board.length, ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS);
    const cells = [];
    for (let i = 0; i < total; i++) {
        const it = board[i] || null;
        const lab = actionUiSlotLabel(i);
        const locked = i >= board.length;
        const def = it && i < ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS ? ActionSkills.lbSkill(it, i < ACTION_ACTIVE_SLOTS ? 'active' : 'passive') : null;
        const click = locked ? '' : fromSide ? `openActionSkills(${i})` : `actionUiPickSlot(${i})`;
        cells.push(`<div class="ask-cell ${lab.cls} ${ACTION_UI.pick === i && !fromSide ? 'pick' : ''} ${locked ? 'lock' : ''}" title="${actionUiEsc(it ? `${lab.name}: ${it.name}` : lab.name)}" ${click ? `onclick="${click}"` : ''}><i>${lab.key}</i>${locked ? '🔒' : def ? def.icon : it ? '⚜️' : ''}</div>`);
        if (i === ACTION_ACTIVE_SLOTS - 1) cells.push('<span class="ask-gap"></span>');
    }
    const rh = ActionSkills.relicHud();
    cells.push(`<span class="ask-gap"></span><div class="ask-cell" style="border-color:${ACTION_UI_INK.cinnabar}" title="${actionUiEsc(rh.empty ? 'Ô Thánh bảo' : `${rh.name}: còn ${rh.charges} lần`)}" onclick="openActionSkills()"><i>R</i>${rh.empty ? '' : rh.icon}</div>`);
    return `<div class="ask-bar">${cells.join('')}</div>`;
}

/* Lối đánh theo hệ tu và các chỉ số chiến đấu đang có từ đồ và dòng phụ linh bảo */
function actionUiRoleHint() {
    if (typeof pathRole !== 'function' || typeof gearSubTotals !== 'function') return '';
    const role = pathRole(state.daoPath);
    const subs = gearSubTotals();
    const keys = ['atkSpeed', 'moveSpeed', 'staminaRegen', 'qiRegen', 'cdr', 'physPen', 'magPen', 'physDmg', 'magDmg'];
    const stats = keys.filter(k => subs[k] > 0).map(k => `${GEAR_SUBS[k].label} +${actionUiPct(subs[k])}`);
    return `<div class="ask-hint">Lối đánh: <b>${actionUiEsc(role.label)}</b> · đòn thường ${role.range === 'ranged' ? 'bắn tầm xa' : 'chém cận chiến'}; pháp bảo không có loại riêng thì gây sát thương ${actionUiEsc(DMG_TYPES[role.dmg].label.toLowerCase())}.${stats.length ? `<br>${actionUiEsc(stats.join(' · '))}` : ''}</div>`;
}

function renderActionSkillsModal() {
    if (typeof openWorldModal !== 'function' || typeof state === 'undefined') return;
    if (!ensureActionSkills()) return;
    actionUiCss();
    const board = actionUiBoard();
    const size = board.length;
    const rows = [];
    for (let i = 0; i < Math.max(size, ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS); i++) rows.push(actionUiSlotRow(board[i] || null, i, size));
    const body = `<div class="ask-root">
        <div class="ask-h">Thanh kỹ năng</div>
        <div class="ask-hint">Trận pháp bảo là thanh kỹ năng. Ô 1-5 thi triển bằng phím 1-5 về phía con trỏ và tốn linh lực; các ô ◇ là tâm pháp tự phát theo nhịp. Bấm một ô rồi chọn pháp bảo để gắn; bấm hai ô liền nhau để đổi chỗ. Chuột phải đánh thường · Shift lộn tránh · F đỡ gạt.</div>
        ${actionUiRoleHint()}
        ${actionSkillBarHTML(false)}
        <div class="ask-rows">${rows.join('')}</div>
        <div class="ask-h">Thánh bảo (phím R)</div>
        <div class="ask-rows">${actionUiRelicHTML()}</div>
        <div class="ask-h">Pháp bảo sở hữu</div>
        <div class="ask-hint">Giai cao và thành thạo cao thì chiêu mạnh hơn, hồi nhanh hơn; giai đủ cao thì chiêu tiến hóa thành dạng mới. Thành thạo tăng khi hạ quái lúc pháp bảo đang nằm trên trận. Linh ngọc: Lực tăng uy lực, Tốc giảm hồi chiêu, Hấp hút máu, Hộ ngưng hộ thuẫn khi ra chiêu.</div>
        <div class="ask-rows">${actionUiOwnedHTML(board)}</div>
        <div class="ask-tools">
            ${typeof openGemFusionModal === 'function' ? '<button class="ask-btn" onclick="openGemFusionModal()">💎 Hợp nhất linh ngọc</button>' : ''}
            ${typeof optimizeGems === 'function' ? '<button class="ask-btn" onclick="actionUiOptimizeGems()">✨ Tối ưu ngọc</button>' : ''}
            ${typeof setSideTab === 'function' ? '<button class="ask-btn" onclick="setSideTab(\'bag\')">🎒 Túi đồ (khảm ngọc)</button>' : ''}
        </div></div>`;
    const modal = typeof document !== 'undefined' ? document.getElementById(ACTION_UI_MODAL) : null;
    const box = modal && modal.querySelector('.world-modal-box');
    const scroll = box ? box.scrollTop : 0;
    openWorldModal(ACTION_UI_MODAL, '📜 Kỹ năng', body);
    const fresh = document.getElementById(ACTION_UI_MODAL);
    const nb = fresh && fresh.querySelector('.world-modal-box');
    if (nb) nb.scrollTop = scroll;
}

function actionUiIsOpen() {
    const m = typeof document !== 'undefined' ? document.getElementById(ACTION_UI_MODAL) : null;
    return !!m && m.style.display !== 'none';
}

function actionUiRefresh() {
    if (actionUiIsOpen()) renderActionSkillsModal();
}

function openActionSkills(slot) {
    ACTION_UI.pick = Number.isInteger(slot) ? slot : null;
    renderActionSkillsModal();
}

function actionUiPickSlot(slot) {
    const pick = ACTION_UI.pick;
    if (pick === slot) ACTION_UI.pick = null;
    else if (pick != null && typeof state !== 'undefined' && Array.isArray(state.board) && (state.board[pick] || state.board[slot])) {
        if (actionUiLocked()) log('🔒 Đang giao chiến — không thể sắp trận.');
        else {
            const a = state.board[pick];
            state.board[pick] = state.board[slot];
            state.board[slot] = a;
            if (typeof renderAll === 'function') renderAll();
        }
        ACTION_UI.pick = null;
    } else ACTION_UI.pick = slot;
    renderActionSkillsModal();
}

function actionUiEquip(uid) {
    if (ACTION_UI.pick == null) return;
    if (ActionSkills.equip(ACTION_UI.pick, uid)) ACTION_UI.pick = null;
    renderActionSkillsModal();
}

function actionUiUnequip(slot) {
    ActionSkills.equip(slot, null);
    renderActionSkillsModal();
}

function actionUiRelic(i) {
    const r = i >= 0 ? ActionSkills.relics()[i] : null;
    ActionSkills.equipRelic(r ? r.name : null);
    renderActionSkillsModal();
}

function actionUiFuse(idx) {
    if (typeof fuseLinhBao === 'function') fuseLinhBao(idx);
}

function actionUiDetach(uid) {
    if (typeof detachGems === 'function') detachGems(uid);
    renderActionSkillsModal();
}

async function actionUiOptimizeGems() {
    if (typeof optimizeGems === 'function') await optimizeGems();
    renderActionSkillsModal();
}

/* Phần thưởng sau trận: lựa chọn linh bảo / linh ngọc như trận pháp cũ */
function showActionRewardChoice() {
    if (typeof showBoardRewardChoice === 'function') showBoardRewardChoice();
}

function actionSkillsButtonHTML() {
    return `<button class="mini-btn" onclick="openActionSkills()">📜 Kỹ năng</button>`;
}

if (typeof window !== 'undefined') {
    Object.assign(window, {
        showActionRewardChoice, openActionSkills, actionSkillsButtonHTML, renderActionSkillsModal, actionUiIsOpen, actionUiRefresh, actionSkillBarHTML,
        actionUiPickSlot, actionUiEquip, actionUiUnequip, actionUiRelic, actionUiFuse, actionUiDetach, actionUiOptimizeGems
    });
}
