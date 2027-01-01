/* Bảng Kỹ năng: 5 ô theo loại chiêu (phím 1-5), 4 ô tâm pháp ◇ theo tier, Tuyệt kỹ (R), hợp chiêu (Alt + phím) và liên kết */
const ACTION_UI = { pick: null, pairFrom: null, detail: null };
const ACTION_UI_MODAL = 'actionSkillsModal';
/* Gỗ tối viền vàng: paper là nền, ink là chữ sáng, charcoal là viền đồng, cinnabar là màu nhấn */
const ACTION_UI_INK = { paper: '#2e1d10', paperDeep: '#3b2615', ink: '#f3e6c8', charcoal: '#8d6526', cinnabar: '#f0b659', gold: '#d9b25a', teal: '#8fd3a6', faded: '#cdb88f' };

function actionUiCss() {
    if (typeof document === 'undefined' || document.getElementById('actionSkillsCss')) return;
    const c = ACTION_UI_INK;
    const st = document.createElement('style');
    st.id = 'actionSkillsCss';
    st.textContent = `
.ask-root { font-family:'Noto Serif','Noto Serif Display',serif; color:${c.ink}; background:${c.paper}; border:3px double ${c.charcoal}; padding:10px 12px; border-radius:8px; max-width:100%; box-sizing:border-box; }
.ask-root * { box-sizing:border-box; }
.ask-h { font-weight:700; font-size:15px; color:${c.cinnabar}; border-bottom:1px solid ${c.gold}; padding:6px 0 3px; margin:10px 0 6px; letter-spacing:.5px; }
.ask-h:first-child { margin-top:0; }
.ask-hint { font-size:12.5px; color:${c.faded}; margin:2px 0 6px; line-height:1.45; }
.ask-rows { display:flex; flex-direction:column; gap:4px; }
.ask-row { display:flex; align-items:center; gap:8px; width:100%; min-height:44px; padding:5px 8px; background:${c.paperDeep}; border:1px solid ${c.charcoal}33; border-left:4px solid ${c.gold}; cursor:pointer; }
.ask-row:hover { border-color:${c.charcoal}88; }
.ask-row.pick { outline:2px solid ${c.cinnabar}; background:#5a3c1c; }
.ask-row.lock { opacity:.55; cursor:default; }
.ask-row.reserve { border-left-color:${c.faded}; }
.ask-key { flex:0 0 30px; height:30px; line-height:28px; text-align:center; font-weight:700; border:1px solid ${c.gold}; border-radius:6px; background:#1a1008; color:${c.gold}; font-size:13px; }
.ask-key.p { border-radius:50%; background:${c.teal}; color:${c.paper}; }
.ask-key.r { background:${c.cinnabar}; color:${c.paper}; }
.ask-ic { flex:0 0 34px; font-size:22px; text-align:center; }
.ask-ic img, .ask-cell img.skill-icon { width:32px; height:32px; display:block; margin:auto; image-rendering:auto; }
.ask-b { flex:1 1 auto; min-width:0; }
.ask-n { font-weight:700; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.ask-m { font-size:12px; color:${c.faded}; line-height:1.4; overflow-wrap:anywhere; }
.ask-m b { color:${c.ink}; font-weight:600; }
.ask-acts { flex:0 0 auto; display:flex; flex-wrap:wrap; gap:4px; justify-content:flex-end; max-width:46%; }
.ask-btn { font-family:inherit; font-size:12px; padding:3px 8px; border:1px solid ${c.gold}; border-radius:6px; background:linear-gradient(180deg,#5a3a1f,#33200f); color:${c.ink}; cursor:pointer; white-space:nowrap; }
.ask-btn:hover { background:${c.gold}; color:#2a1a0c; }
.ask-btn.main { background:${c.cinnabar}; color:${c.paper}; border-color:${c.cinnabar}; }
.ask-btn:disabled { opacity:.45; cursor:not-allowed; }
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

function actionUiAffixLine(item) {
    if (!item || typeof lbAffixList !== 'function') return '';
    const rows = lbAffixList(item).map(a => `<span style="color:${a.color}">${actionUiEsc(a.label)} +${actionUiPct(a.value)}</span>`);
    (typeof lbSpecialList === 'function' ? lbSpecialList(item) : []).forEach(x => rows.push(`<span style="color:#b388ff">✦ ${actionUiEsc(x.label)} ${actionUiPct(x.value)}</span>`));
    if (item.huVo && typeof actionHuVoRiders === 'function') {
        actionHuVoRiders(item).forEach(k => rows.push(`<span style="color:#b388ff">🌌 ${actionUiEsc(ACTION_HU_VO_RIDERS[k].label)}</span>`));
        rows.push(`<span style="color:#b388ff">🌌 Liên kích ${ACTION_HU_VO_COMBO.name} với mọi chiêu Hư Vô</span>`);
    }
    return rows.length ? `<div class="ask-m">${rows.join(' · ')}</div>` : '';
}

function actionUiDmgType(def) {
    if (!def || !def.dmgType || typeof DMG_TYPES === 'undefined' || !DMG_TYPES[def.dmgType]) return '';
    return DMG_TYPES[def.dmgType].label;
}

function actionUiIcon(def) {
    return typeof ActionIcons !== 'undefined' ? ActionIcons.img(def, 64) : (def.icon || '');
}

function actionUiRoleHint() {
    if (typeof pathRole !== 'function' || typeof gearSubTotals !== 'function') return '';
    const role = pathRole(state.daoPath);
    const subs = gearSubTotals();
    const keys = ['atkSpeed', 'moveSpeed', 'staminaRegen', 'qiRegen', 'cdr', 'physPen', 'magPen', 'physDmg', 'magDmg'];
    const stats = keys.filter(k => subs[k] > 0).map(k => `${GEAR_SUBS[k].label} +${actionUiPct(subs[k])}`);
    return `<div class="ask-hint">Lối đánh: <b>${actionUiEsc(role.label)}</b> · đòn thường ${role.range === 'ranged' ? 'bắn tầm xa' : 'chém cận chiến'}; pháp bảo không có loại riêng thì gây sát thương ${actionUiEsc(DMG_TYPES[role.dmg].label.toLowerCase())}.${stats.length ? `<br>${actionUiEsc(stats.join(' · '))}` : ''}</div>`;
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
    return state.board.map(uid => uid ? ActionSkills.findItem(uid) : null);
}

function actionUiOpenPassives(size) { return Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, size - ACTION_ACTIVE_SLOTS)); }

function actionUiSlotLabel(i) {
    if (i < ACTION_ACTIVE_SLOTS) return { key: String(i + 1), cls: '', name: ActionSkills.categories[i].name };
    if (i < ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS) return { key: `◇${i - ACTION_ACTIVE_SLOTS + 1}`, cls: 'p', name: `Tâm pháp ${ActionSkills.tamTiers[i - ACTION_ACTIVE_SLOTS]}` };
    return { key: '·', cls: 'p', name: 'Ô dự bị' };
}

/* Ngũ hành của chiêu: chấm màu từng hệ */
function actionUiElements(els) {
    return (els || []).map(e => `<span class="ask-el" style="background:${actionUiColor(e)}" title="${actionUiEsc(e)}"></span>`).join('');
}

function actionUiRarity(def) {
    return def ? `<span style="color:${def.color};font-weight:700">${actionUiEsc(def.rarityName)}</span>` : '';
}

function actionUiFalloff(def) {
    if (!def || !(def.falloff < 1)) return '';
    return `<div class="ask-m" style="color:${ACTION_UI_INK.cinnabar};font-weight:600">Lỗi thời: −${Math.round((1 - def.falloff) * 100)}% sát thương ở cảnh giới hiện tại</div>`;
}

function actionUiSkillLine(def) {
    if (!def) return '';
    const p = def.params || {};
    const parts = [`<b>${actionUiEsc(def.templateName)}</b>`];
    if (def.type) parts.push(actionUiEsc(ActionSkills.typeName(def.type)));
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
    if (p.nguong) parts.push(`linh lực dưới ${actionUiPct(p.nguong)} thì hồi ${actionUiPct(p.linh)} bình`);
    else if (p.linh) parts.push(`hồi ${actionUiPct(p.linh)} bình linh lực`);
    if (p.hut) parts.push(`bị đánh trúng thì đổi ${actionUiPct(p.hut)} phần máu bị đánh thành linh lực, mỗi nhịp nhiều nhất ${actionUiPct(p.linhMax)} bình`);
    if (p.linhHa) parts.push(`hạ một địch hồi ${actionUiPct(p.linhHa)} bình linh lực, đánh trùm thì cứ ${p.nhip} giây hồi ${actionUiPct(p.linhTrum)}`);
    if (p.atkUp) parts.push(`công +${actionUiPct(p.atkUp)}`);
    if (p.haste) parts.push(`tốc +${actionUiPct(p.haste)}`);
    if (p.dashFirst) parts.push('lướt trước khi phát');
    if (p.pullR) parts.push('hút địch về tâm');
    if (p.chainJumps) parts.push(`nảy ${p.chainJumps} lần`);
    if (p.novaR) parts.push('nổ quanh thân');
    if (p.blastAt) parts.push('nổ tại điểm rơi');
    if (p.extraBolts) parts.push(`thêm ${p.extraBolts} đạn`);
    if (def.guard) parts.push('ngọc hộ thuẫn');
    if (def.hold === 'charge') parts.push('<b>Giữ để tụ lực</b>');
    if (def.hold === 'channel') parts.push('<b>Giữ để duy trì</b>');
    const dt = actionUiDmgType(def);
    if (dt) parts.push(actionUiEsc(dt));
    /* Tâm pháp không có cooldown; hai môn chờ bị đánh hay hạ địch thì dòng trên đã nói rõ lúc phát */
    if (def.slotKind === 'passive') { if (!p.hut && !p.linhHa) parts.push(`tự phát mỗi ${def.interval.toFixed(1)}s`); }
    else parts.push(`hồi ${def.cooldown.toFixed(1)}s${def.qi ? ` · ${actionUiQi(def.qi)}` : ''}`);
    return parts.join(' · ');
}

function actionUiItemMeta(item) {
    const info = ActionSkills.lbInfo(item);
    const grade = typeof lbGradePlain === 'function' ? lbGradePlain(item) : '';
    const gems = typeof lbGemIcons === 'function' ? lbGemIcons(item) : '';
    const path = typeof lbPathOf === 'function' ? lbPathOf(item) : null;
    const pathTag = path && typeof DAO_PATHS !== 'undefined' && DAO_PATHS[path] ? ` · ${DAO_PATHS[path].icon} ${DAO_PATHS[path].name}${path === state.daoPath ? ' (hợp đạo)' : ''}` : '';
    return `<span style="color:${info.color};font-weight:700">${actionUiEsc(info.catName)} · ${actionUiEsc(info.rarityName)}</span> ${actionUiElements(info.elements)} · ${actionUiEsc(info.bandLabel)} · ${actionUiEsc(grade)}${actionUiEsc(pathTag)} · bộ ${actionUiEsc(info.setName)}${gems ? ` · ngọc ${gems}` : ''}`;
}

/* Liên kích chiêu này mở được và kết được */
function actionUiCombos(def) {
    if (!def) return '';
    const board = actionUiBoard().slice(0, ACTION_ACTIVE_SLOTS).map(it => it && ActionSkills.lbSkill(it, 'active')).filter(d => d && d.id !== def.id);
    const ult = ActionSkills.ultSkill();
    if (ult) board.push(ult);
    const start = [], finish = [];
    board.forEach(o => {
        const r1 = ActionSkills.comboRule(def, o);
        if (r1) start.push(`${r1.name} → ${o.name}`);
        const r2 = ActionSkills.comboRule(o, def);
        if (r2) finish.push(`${o.name} → ${r2.name}`);
    });
    if (!start.length && !finish.length) return '';
    return `<div class="ask-m">Liên kích: ${start.length ? `mở ${actionUiEsc(start.join('; '))}` : ''}${start.length && finish.length ? ' · ' : ''}${finish.length ? `kết ${actionUiEsc(finish.join('; '))}` : ''}</div>`;
}

function actionUiSlotRow(item, i, size) {
    const lab = actionUiSlotLabel(i);
    const picked = ACTION_UI.pick === i;
    const passiveIdx = i - ACTION_ACTIVE_SLOTS;
    const locked = i >= size || (passiveIdx >= 0 && passiveIdx >= actionUiOpenPassives(size));
    if (locked) {
        const realm = typeof LB_PASSIVE_SLOT_REALMS !== 'undefined' && passiveIdx >= 0 ? LB_PASSIVE_SLOT_REALMS[passiveIdx] : null;
        const when = realm != null && typeof REALMS !== 'undefined' ? `mở ở ${REALMS[realm]}, ` : '';
        return `<div class="ask-row lock"><span class="ask-key ${lab.cls}">${lab.key}</span><span class="ask-ic">🔒</span>
            <div class="ask-b"><div class="ask-n">${lab.name}</div><div class="ask-m">Chưa mở — ${when}hoặc sớm hơn nhờ Đạo Tổ, phần thưởng ô trận, Thiên Ma Cốt, Hư Vô Tọa.</div></div></div>`;
    }
    const kind = i < ACTION_ACTIVE_SLOTS ? 'active' : 'passive';
    const reserve = i >= ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS;
    const def = item && !reserve ? ActionSkills.lbSkill(item, kind) : null;
    const pair = kind === 'active' ? ActionSkills.pairOf(i) : null;
    const pairTag = pair ? ` <span class="ask-link">☯ hợp với ô ${pair[0] === i ? pair[1] + 1 : pair[0] + 1}</span>` : '';
    const stage = def && def.tamStage ? ` · tầng ${def.tamStage}` : '';
    const head = `${lab.name}${def ? ` · ${actionUiRarity(def)}${stage}` : ''}${def && def.quest ? ' · nhiệm vụ' : ''}`;
    const body = item
        ? `<div class="ask-n" style="color:${def ? def.color : actionUiColor(item.element)}">${actionUiEsc(item.name)} <span class="ask-m">· ${head}</span>${pairTag}</div>
           <div class="ask-m">${actionUiItemMeta(item)}</div>${actionUiAffixLine(item)}
           <div class="ask-m">${reserve ? 'Ô dự bị: không ra chiêu trong trận.' : actionUiSkillLine(def)}</div>${actionUiFalloff(def)}${kind === 'active' ? actionUiCombos(def) : ''}`
        : `<div class="ask-n">${head}</div><div class="ask-m">${picked ? (kind === 'active' ? `Chọn một pháp bảo loại ${lab.name} bên dưới.` : `Chọn một ${lab.name.toLowerCase()} bên dưới (tâm pháp đã lĩnh ngộ, hoặc Chung Nguyên Chí Lực).`) : 'Trống — bấm để chọn ô.'}</div>`;
    const icon = item ? (def ? actionUiIcon(def) : (typeof lbItemIcon === 'function' ? lbItemIcon(item) : '⚜️')) : '·';
    const acts = [];
    if (item) acts.push(`<button class="ask-btn" onclick="event.stopPropagation();actionUiUnequip(${i})">Gỡ</button>`);
    if (item && doiOpen()) acts.push(`<button class="ask-btn" onclick="event.stopPropagation();openDoiMon('${item.uid}')">Đổi công pháp</button>`);
    if (item && kind === 'passive' && !reserve) {
        const off = ActionSkills.passiveOff(passiveIdx);
        acts.push(`<button class="ask-btn" onclick="event.stopPropagation();ActionSkills.togglePassive(${passiveIdx});renderActionSkillsModal()">${off ? 'Bật' : 'Tắt'}</button>`);
    }
    if (item && kind === 'active') acts.push(pair ? `<button class="ask-btn" onclick="event.stopPropagation();actionUiUnpair(${i})">Tách hợp chiêu</button>` : `<button class="ask-btn" onclick="event.stopPropagation();actionUiPairStart(${i})">☯ Hợp chiêu</button>`);
    return `<div class="ask-row ${picked ? 'pick' : ''} ${reserve ? 'reserve' : ''} ${pair ? 'linked' : ''}" style="${def ? `border-left-color:${def.color}` : ''}" onclick="actionUiPickSlot(${i})">
        <span class="ask-key ${lab.cls}">${lab.key}</span><span class="ask-ic">${icon}</span>
        <div class="ask-b">${body}</div>
        <div class="ask-acts">${acts.join('')}</div></div>`;
}

/* Giá linh lực theo bình đang có: số thật kèm phần trăm */
function actionUiQi(qi) {
    const pool = actionResourceFor(state.realmIndex || 0, state.realmStage || 0).qiMax, need = actionQiNeed({ qiMax: pool, isPlayer: true }, qi);
    return `${formatNumber(need)} linh lực (${Math.round(need / pool * 100)}%)`;
}

/* Hợp chiêu: cặp ô, chiêu hợp nhất, giá linh lực */
function actionUiPairsHTML() {
    const pairs = ActionSkills.pairs();
    const rows = pairs.map(pr => {
        const f = ActionSkills.fusedSkill(pr[0]);
        if (!f) return '';
        return `<div class="ask-row linked" style="border-left-color:${f.color || ACTION_UI_INK.gold};cursor:default">
            <span class="ask-key">${pr[0] + 1}+${pr[1] + 1}</span><span class="ask-ic">${actionUiIcon(f)}</span>
            <div class="ask-b"><div class="ask-n" style="color:${f.color || ACTION_UI_INK.ink}">Song Kỹ: ${actionUiEsc(f.name)} ${actionUiElements(f.elements)}</div>
            <div class="ask-m">${actionUiEsc(f.desc)}</div>
            <div class="ask-m">${actionUiSkillLine(f)} · cả hai ô vào hồi chiêu đầy</div></div>
            <div class="ask-acts"><button class="ask-btn" onclick="actionUiUnpair(${pr[0]})">Tách</button></div></div>`;
    }).join('');
    const pending = ACTION_UI.pairFrom != null ? `<div class="ask-hint" style="color:${ACTION_UI_INK.cinnabar}">Chọn ô thứ hai để hợp với ô ${ACTION_UI.pairFrom + 1}: ${[0, 1, 2, 3, 4].filter(i => i !== ACTION_UI.pairFrom).map(i => {
        const c = ActionSkills.canPair(ACTION_UI.pairFrom, i);
        return `<button class="ask-btn ${c.ok ? 'main' : ''}" ${c.ok ? '' : 'disabled'} title="${actionUiEsc(c.why)}" onclick="actionUiPairWith(${i})">Ô ${i + 1}</button>`;
    }).join(' ')} <button class="ask-btn" onclick="actionUiPairCancel()">Thôi</button></div>` : '';
    return pending + (rows || `<div class="ask-empty">Chưa có cặp nào. Hai chiêu cùng bộ, cùng hệ, cùng phái, tương sinh hoặc có liên kích mới hợp được (tối đa 2 cặp). ${touchUI() ? 'Chạm giữ một trong hai nút chiêu để phát.' : 'Giữ Alt rồi bấm một trong hai phím để phát.'}</div>`);
}

/* Liên kết đang có, bậc hiện tại và mốc kế tiếp */
function actionUiLinksHTML() {
    const L = ActionSkills.linkState();
    const tiers = ActionSkills.setTiers;
    const rows = [];
    Object.keys(L.sets).sort((a, b) => L.sets[b] - L.sets[a]).forEach(id => {
        const n = L.sets[id];
        const set = ActionSkills.sets[id];
        if (!set) return;
        const cur = tiers.filter(t => n >= t.n).pop();
        const next = tiers.find(t => n < t.n);
        const curText = cur ? `+${actionUiPct(cur.dmg)} sát thương${cur.cd < 1 ? `, hồi chiêu −${actionUiPct(1 - cur.cd)}` : ''}${cur.proc ? `, ${set.procText}` : ''}` : 'chưa kích hoạt';
        rows.push(`<div class="ask-m"><b>${actionUiEsc(set.name)}</b> ${n} món: ${actionUiEsc(curText)}${next ? ` · mốc ${next.n}: +${actionUiPct(next.dmg)}${next.proc ? `, ${actionUiEsc(set.procText)}` : ''}` : ''}</div>`);
    });
    const els = Object.keys(L.elements).sort((a, b) => L.elements[b] - L.elements[a]).map(e => `${actionUiElements([e])} ${actionUiEsc(e)} ×${L.elements[e]}`).join(' · ');
    if (els) rows.push(`<div class="ask-m">Ngũ hành: ${els} (2 món +3%, 3 món +6% và thêm hiệu ứng hệ, 4 món +9%)</div>`);
    if (L.sinh) rows.push(`<div class="ask-m">Tương sinh: ${L.sinh} cặp hệ, +${actionUiPct(L.sinhBonus)} sát thương mọi chiêu</div>`);
    const paths = Object.keys(L.paths).filter(p => L.paths[p] > 1);
    if (paths.length) rows.push(`<div class="ask-m">Cùng hệ phái: ${paths.map(p => `${typeof DAO_PATHS !== 'undefined' && DAO_PATHS[p] ? DAO_PATHS[p].name : p} ×${L.paths[p]}`).join(' · ')} — giảm linh lực</div>`);
    return rows.join('') || '<div class="ask-empty">Chưa có liên kết. Gắn các chiêu cùng bộ, cùng hệ hoặc tương sinh để kích hoạt.</div>';
}

/* Một phần góp vào chiêu R: sức riêng của phần đó, viết bằng lời */
function actionUiSangAdds(p, scale = 1) {
    const out = [];
    if (p.burn) out.push(`thiêu ${actionUiPct(p.burn * scale)}/giây`);
    if (p.slow) out.push(`chậm ${actionUiPct(p.slow[0])}`);
    if (p.root) out.push(`trói ${(+p.root).toFixed(1)}s`);
    if (p.stun) out.push(`${p.stunChance != null && p.stunChance < 1 ? `${actionUiPct(p.stunChance)} ` : ''}choáng ${(+p.stun).toFixed(1)}s`);
    if (p.pull) out.push('hút địch vào giữa');
    if (p.lifesteal) out.push(`hút máu ${actionUiPct(p.lifesteal)}`);
    if (p.shield) out.push(`hộ thuẫn ${actionUiPct(p.shield)} HP`);
    if (p.heal) out.push(`hồi ${actionUiPct(p.heal)} HP`);
    if (p.thorns) out.push(`phản ${actionUiPct(p.thorns)}`);
    if (p.atkUp) out.push(`công +${actionUiPct(p.atkUp)}`);
    if (p.haste) out.push(`tốc +${actionUiPct(p.haste)}`);
    if (p.knock) out.push('đẩy lùi');
    return out;
}

/* Thẻ chiêu tự sáng: tên, từng pháp bảo góp gì, ngọc tâm pháp, hạch tâm */
function actionUiSangHTML(cur, hud) {
    /* Đang nhập vai: tuyệt kỹ là của nhân vật, không đổi tên hay hạch tâm được */
    const vai = typeof vaiNow === 'function' ? vaiNow() : null, locked = vai || actionUiLocked() ? 'disabled' : '';
    if (!cur) {
        const st = SangChieu.stat(), have = SangChieu.sources();
        return `<div class="ask-row sang-lack"><span class="ask-key r">R</span><span class="ask-ic">${st.have}/${st.need}</span>
            <div class="ask-b"><div class="ask-n">Chưa đủ chiêu để tự sáng Tuyệt kỹ</div>
            <div class="ask-m">Cần ${st.need} chiêu khác loại ở ô 1-5, hoặc một hạch tâm. ${have.length ? `Đã có: ${actionUiEsc(have.map(q => q.d.name).join(', '))}.` : 'Chưa có chiêu nào.'}</div></div></div>`;
    }
    let tone = 0;
    const row = (q, i, all) => {
        tone = i && all[i - 1].element === q.element ? 1 - tone : 0;
        const c = SangFx.color(q.element, tone), form = SangChieu.forms[q.cat];
        const says = [q.power > 0 ? `${actionUiPct(q.power * q.scale * cur.pve)} công` : '', ...actionUiSangAdds(q.params, q.scale)].filter(Boolean);
        return `<div class="sang-part" style="--c:${c.body};--e:${c.edge}"><i class="sang-no">${i + 1}</i>${actionUiIcon(q)}
            <div class="ask-b"><div class="ask-n">${actionUiEsc(q.name)}</div>
            <div class="ask-m"><b>${form.name}</b>: ${form.desc}${says.length ? ` · ${actionUiEsc(says.join(', '))}` : ''}</div></div></div>`;
    };
    const core = cur.core, lead = cur.lead, an = cur.an, trait = SangChieu.traits[cur.trait];
    const vote = (head, name, v, note = '') => `<div class="sang-vote"><span>${head}</span><b>${actionUiEsc(name)}</b><small>${v.by.length ? `${v.by.length}/${an.total}: ${actionUiEsc(v.by.join(', '))}` : 'không sở trường nào đủ hai chiêu'}${note}</small></div>`;
    const end = SangFx.color(lead.element), gems = cur.gems.map(g => `<span class="sang-gem" style="--c:${SangFx.color(g.element).body}">${actionUiEsc(g.name)}${g.add ? ` <small>${actionUiEsc(actionUiSangAdds(g.add, cur.scale).join(', '))}</small>` : ''}</span>`).join('');
    const kind = SangChieu.kinds[cur.form], finale = `${actionUiPct(cur.fin * cur.scale * cur.pve)} công trong vùng rộng${core && core.relic ? `. Trước Boss, còn lượt (${hud.charges}/${hud.maxCharges}) thì Thánh bảo thức tỉnh: ${actionUiEsc(core.desc)}` : ''}`;
    const noiHTML = vai ? `<div class="sang-noi"><b>Nối chiêu của ${vai.name}</b> Đủ hai chiêu theo thứ tự thì nổ thêm một đòn và R hóa tuyệt kỹ khác.<div>${vai.noi.map(n => `<span>${n.seq.map(i => actionUiIcon(vaiKit(vai).skills[i])).join(' → ')}<b>${n.name}</b> R: ${vai.r[n.r].name}</span>`).join('')}</div></div>`
        : `<div class="sang-noi"><b>Đổi chiêu là đổi R</b> Tên, lối đánh, binh khí và đòn kết của R tính từ chính các công pháp và tâm pháp đang mang. Thay một món là ra một R khác. Nối hai chiêu khác nhau trong 4 giây rồi bấm R thì mạnh thêm 10%.</div>`;
    return `<div class="sang" style="border-color:${cur.color}">
        <div class="sang-top"><span class="ask-key r">R</span>${actionUiIcon(cur)}
            <div class="ask-b"><input class="sang-name" maxlength="30" aria-label="Tên chiêu R" value="${actionUiEsc(cur.name)}" ${locked} onchange="actionUiSang({name:this.value})">
            <div class="ask-m">Tuyệt kỹ tự sáng · ${actionUiRarity(cur)} ${actionUiElements(cur.elements)} · tổng ${actionUiPct(cur.power * cur.scale * cur.pve)} công (tỷ thí với người: ${actionUiPct(cur.power * cur.scale)}) · hồi ${cur.cooldown.toFixed(0)}s</div>
            ${cur.name !== cur.autoName ? `<div class="ask-m"><button class="ask-btn" ${locked} onclick="actionUiSang({name:''})">Lấy tên ${actionUiEsc(cur.autoName)}</button></div>` : ''}</div></div>
        <div class="sang-why"><div class="ask-m">Phân tích ${an.total} chiêu và tâm pháp đang trang bị để chốt tuyệt kỹ. Đổi hay nâng chiêu nào thì chốt lại.</div>
            ${vote('Lối đánh', kind.short, an.form)}${vote('Binh khí', SangChieu.arms[an.arm.key], an.arm)}${vote('Hệ chủ', an.el.key, an.el)}${vote('Sở trường', trait.name, an.trait)}
            <div class="sang-so"><b>${actionUiEsc(cur.autoName)}</b>: ${kind.desc}. Binh khí ${SangChieu.arms[an.arm.key]}, hệ ${an.el.key}, ${trait.desc}.</div></div>
        ${noiHTML}
        ${cur.parts.map(row).join('')}
        <div class="sang-part end" style="--c:${end.body};--e:${end.edge}"><i class="sang-no">${cur.parts.length + 1}</i>${actionUiIcon(lead)}
            <div class="ask-b"><div class="ask-n">Đòn kết: ${actionUiEsc(cur.autoName)}</div>
            <div class="ask-m">${finale}${core ? `, hạch tâm <b>${actionUiEsc(core.name)}</b>` : ''}${core && !core.relic ? actionUiSangAdds(cur.params, cur.scale).map(x => `, ${actionUiEsc(x)}`).join('') : ''}</div>
            ${gems ? `<div class="sang-gems">${gems}</div>` : ''}</div>
            ${core ? `<button class="ask-btn" ${locked} onclick="actionUiUlt('')">Gỡ</button>` : ''}</div>
        ${actionUiCombos(cur)}</div>`;
}

function actionUiSang(change) {
    SangChieu.set(change);
    renderActionSkillsModal();
}

function actionUiUltHTML() {
    const s = ensureActionSkills();
    const relics = ActionSkills.relics();
    const ultItems = (state.inventory || []).filter(it => it && it.type === 'linhbao' && (ActionSkills.lbInfo(it).cat === 'U' || ActionSkills.isFlex(it)));
    const curRef = s ? s.ult : null;
    const cur = ActionSkills.ultSkill();
    const spare = ultItems.some(it => `lb:${it.uid}` !== curRef) || relics.some(r => `relic:${r.name}` !== curRef);
    const head = actionUiSangHTML(cur, ActionSkills.relicHud())
        + (spare ? `<div class="ask-hint">Hạch tâm góp phiếu nặng nhất khi chốt tuyệt kỹ. Pháp bảo Tuyệt kỹ cho đòn kết mạnh hơn; Thánh bảo chỉ thức tỉnh trước Boss, vài lần mỗi trận, lúc khác chiêu R vẫn dùng được.</div>` : '');
    const rows = [
        ...ultItems.filter(it => `lb:${it.uid}` !== curRef).map(it => {
            const d = ActionSkills.lbSkill(it, 'ult');
            return `<div class="ask-row" style="border-left-color:${d ? d.color : ACTION_UI_INK.gold};cursor:default"><span class="ask-key r">·</span><span class="ask-ic">${d ? actionUiIcon(d) : '⚜️'}</span>
            <div class="ask-b"><div class="ask-n" style="color:${d ? d.color : ACTION_UI_INK.ink}">${actionUiEsc(it.name)}</div><div class="ask-m">${actionUiItemMeta(it)}</div><div class="ask-m">${actionUiSkillLine(d)}</div>${actionUiFalloff(d)}</div>
            <div class="ask-acts"><button class="ask-btn main" onclick="actionUiUlt('lb:${it.uid}')">Làm hạch tâm</button></div></div>`;
        }),
        ...relics.filter(r => `relic:${r.name}` !== curRef).map((r, i) => {
            const d = ActionSkills.relicSkill(r);
            return `<div class="ask-row" style="border-left-color:${d ? d.color : ACTION_UI_INK.cinnabar};cursor:default"><span class="ask-key r">·</span><span class="ask-ic">${d ? actionUiIcon(d) : '💠'}</span>
            <div class="ask-b"><div class="ask-n" style="color:${d ? d.color : ACTION_UI_INK.ink}">${actionUiEsc(r.name)} <span class="ask-m">· Tuyệt kỹ · Thần thánh · Thành thạo 100%</span></div>
            <div class="ask-m">${r.maxUses || r.uses || '?'} lần mỗi trận · chỉ dùng khi đối đầu Boss · ${actionUiEsc(d ? d.desc : r.effect || '')}</div></div>
            <div class="ask-acts"><button class="ask-btn main" onclick="actionUiUlt('relic:' + ActionSkills.relics()[${relics.indexOf(r)}].name)">Làm hạch tâm</button></div></div>`;
        })
    ].join('');
    return head + rows;
}

/* Pháp bảo sở hữu: theo loại, trong loại theo độ hiếm cao trước */
function actionUiOwnedHTML(board) {
    const inv = Array.isArray(state.inventory) ? state.inventory : [];
    const owned = inv.map((it, idx) => ({ it, idx, info: it && it.type === 'linhbao' ? ActionSkills.lbInfo(it) : null }))
        .concat(ActionSkills.tamOwned().map(it => ({ it, idx: -1, info: ActionSkills.lbInfo(it) }))).filter(x => x.info);
    if (!owned.length) return '<div class="ask-empty">Chưa có pháp bảo nào. Pháp bảo đến từ kỳ ngộ, cửa hàng, Truyền thừa, Chợ Đen và phần thưởng sau trận.</div>';
    const pick = ACTION_UI.pick;
    const size = board.length;
    const groups = [{ id: 'tam', name: 'Tâm pháp đã lĩnh ngộ' }, ...ActionSkills.categories.map(c => ({ id: c.id, name: c.name })), { id: 'U', name: ActionSkills.ultCat.name }];
    return groups.map(g => {
        const list = owned.filter(x => x.info.cat === g.id).sort((a, b) => b.info.rarity - a.info.rarity || b.info.band - a.info.band || (b.it.level || 1) - (a.it.level || 1));
        if (!list.length) return '';
        const rows = list.map(({ it, idx, info }) => {
            const at = board.findIndex(b => b && b.uid === it.uid);
            const tam = info.cat === 'tam';
            const kind = tam ? 'passive' : info.cat === 'U' ? 'ult' : 'active';
            const def = ActionSkills.lbSkill(it, kind), pas = info.flex ? ActionSkills.lbSkill(it, 'passive') : null, ult = info.flex && info.cat !== 'U' ? ActionSkills.lbSkill(it, 'ult') : null;
            const where = at >= 0 ? `<b>đang ở ${actionUiEsc(actionUiSlotLabel(at).name.toLowerCase())}</b>` : ActionSkills.ultItem() === it ? '<b>đang là hạch tâm chiêu R</b>' : 'trong túi';
            const btns = [];
            if (pick != null && at !== pick) {
                const check = ActionSkills.canEquip(pick, it);
                btns.push(`<button class="ask-btn ${check.ok ? 'main' : ''}" ${check.ok ? '' : 'disabled'} title="${actionUiEsc(check.msg || '')}" onclick="actionUiEquip('${it.uid}')">Gắn vào ${actionUiEsc(actionUiSlotLabel(pick).name.toLowerCase())}</button>`);
            } else if (pick == null && at < 0) {
                btns.push(`<button class="ask-btn main" onclick="actionUiAuto('${it.uid}')">${info.cat === 'U' ? 'Làm hạch tâm R' : tam ? `Gắn ◇${info.tamTier}` : `Gắn ô ${(ActionSkills.categories.findIndex(c => c.id === info.cat) + 1)}`}</button>`);
            }
            if (!info.open) btns.push(`<span class="ask-m" style="color:${ACTION_UI_INK.cinnabar}">Chưa tới dải cảnh giới</span>`);
            if (idx >= 0 && typeof lbFuseReady === 'function' && typeof fuseLinhBao === 'function' && lbGradeOf(it) < LB_MAX_GRADE) {
                btns.push(`<button class="ask-btn" ${lbFuseReady(it) ? '' : 'disabled'} title="${lbFuseReady(it) ? 'Hợp nhất lên giai sau' : 'Cần thành thạo 100%'}" onclick="actionUiFuse(${idx})">🔥 Hợp nhất</button>`);
            }
            if (idx >= 0 && (it.gems || []).length && typeof detachGems === 'function') btns.push(`<button class="ask-btn" onclick="actionUiDetach('${it.uid}')">⛏️ Tháo ngọc</button>`);
            if (doiOpen()) btns.push(`<button class="ask-btn" onclick="openDoiMon('${it.uid}')">Đổi công pháp</button>`);
            const open = ACTION_UI.detail === it.uid;
            return `<div class="ask-row ${at >= 0 ? 'equipped' : ''}" style="border-left-color:${info.color};cursor:pointer" onclick="actionUiDetail('${it.uid}')">
                <span class="ask-key ${at >= ACTION_ACTIVE_SLOTS ? 'p' : ''}">${at >= 0 ? actionUiSlotLabel(at).key : '–'}</span><span class="ask-ic">${def ? actionUiIcon(def) : '⚜️'}</span>
                <div class="ask-b"><div class="ask-n" style="color:${info.color}">${actionUiEsc(it.name)}</div>
                <div class="ask-m">${actionUiItemMeta(it)} · ${where}</div>${actionUiAffixLine(it)}
                <div class="ask-m">${tam ? `◇${info.tamTier} · ${actionUiEsc(info.tamTierName)} · tầng ${info.tamStage}${info.quest ? ' · từ nhiệm vụ' : ' · bẩm sinh, đổi theo hệ tu và linh căn'}` : info.cat === 'U' ? 'Hạch tâm chiêu R' : 'Chủ động'}${tam ? '' : `: ${actionUiSkillLine(def)}`}</div>${tam ? `<div class="ask-m">${actionUiSkillLine(def)}</div>` : ''}
                ${info.flex ? `<div class="ask-m" style="color:${ACTION_UI_INK.gold}">Chung Nguyên Chí Lực: đặt được mọi ô — ô 1-5 ra chiêu, ô ◇ thành tâm pháp mạnh, ô R thành hạch tâm.</div>` : ''}
                ${open && pas ? `<div class="ask-m">Ở ô ◇: ${actionUiSkillLine(pas)}</div>` : ''}${open && ult ? `<div class="ask-m">Ở ô R: ${actionUiSkillLine(ult)}</div>` : ''}${open && !tam ? actionUiCombos(def) : ''}${tam ? '' : actionUiFalloff(def)}</div>
                <div class="ask-acts" onclick="event.stopPropagation()">${btns.join('')}</div></div>`;
        }).join('');
        return `<div class="ask-sub">${actionUiEsc(g.name)} <span class="ask-m">(${list.length})</span></div>${rows}`;
    }).join('');
}

/* Thanh gọn: tab Trận pháp bên hông và đầu bảng Kỹ năng */
function actionSkillBarHTML(fromSide) {
    actionUiCss();
    const board = actionUiBoard();
    const size = board.length;
    const cells = [];
    for (let i = 0; i < ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS; i++) {
        const it = board[i] || null;
        const lab = actionUiSlotLabel(i);
        const locked = i >= size || (i >= ACTION_ACTIVE_SLOTS && i - ACTION_ACTIVE_SLOTS >= actionUiOpenPassives(size));
        const def = it && !locked ? ActionSkills.lbSkill(it, i < ACTION_ACTIVE_SLOTS ? 'active' : 'passive') : null;
        const pair = i < ACTION_ACTIVE_SLOTS ? ActionSkills.pairOf(i) : null;
        const click = locked ? '' : fromSide ? `openActionSkills(${i})` : `actionUiPickSlot(${i})`;
        const label = `${lab.name}${def ? ` · ${def.rarityName}` : ''}`;
        cells.push(`<div class="ask-slotwrap"><div class="ask-cell ${lab.cls} ${ACTION_UI.pick === i && !fromSide ? 'pick' : ''} ${locked ? 'lock' : ''} ${pair ? 'linked' : ''}" style="${def ? `border-color:${def.color}` : ''}" title="${actionUiEsc(it ? `${label}: ${it.name}` : label)}" ${click ? `onclick="${click}"` : ''}><i>${lab.key}</i>${locked ? '🔒' : def ? actionUiIcon(def) : it ? '⚜️' : ''}${pair ? '<b class="ask-pairmark">☯</b>' : ''}</div><div class="ask-cap" style="${def ? `color:${def.color}` : ''}">${actionUiEsc(label)}</div></div>`);
        if (i === ACTION_ACTIVE_SLOTS - 1) cells.push('<span class="ask-gap"></span>');
    }
    const rh = ActionSkills.relicHud();
    const ult = ActionSkills.ultSkill();
    cells.push(`<span class="ask-gap"></span><div class="ask-slotwrap"><div class="ask-cell" style="border-color:${ult ? ult.color : ACTION_UI_INK.cinnabar}" title="${actionUiEsc(rh.empty ? rh.lack?.why || 'Tuyệt kỹ' : `${rh.name}${rh.relic ? `: Thánh bảo ${rh.charges}/${rh.maxCharges} lần mỗi trận` : ''}`)}" onclick="openActionSkills()"><i>R</i>${ult ? actionUiIcon(ult) : ''}</div><div class="ask-cap">Tuyệt kỹ${ult ? ` · ${actionUiEsc(ult.rarityName)}` : ''}</div></div>`);
    return `<div class="ask-bar">${cells.join('')}</div>`;
}

function renderActionSkillsModal() {
    if (typeof openWorldModal !== 'function' || typeof state === 'undefined') return;
    if (!ensureActionSkills()) return;
    actionUiCss();
    actionUiCssExtra();
    const board = actionUiBoard();
    const size = board.length;
    const rows = [];
    for (let i = 0; i < Math.max(size, ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS); i++) rows.push(actionUiSlotRow(board[i] || null, i, size));
    const body = `<div class="ask-root">
        <details class="ask-help" ${document.body.classList.contains('phone') ? '' : 'open'}><summary class="ask-h">Thanh kỹ năng<i role="button" aria-label="Cách dùng">?</i></summary>
        <div class="ask-hint">Ô 1-5 là năm loại chiêu: Võ kỹ, Linh kỹ, Thân pháp, Pháp thuật, Thần thông; mỗi ô chỉ nhận chiêu đúng loại. Bốn ô ◇ là tâm pháp tự phát theo tier: ◇1 Căn cơ, ◇2 Hộ thể, ◇3 Sát phạt, ◇4 Áo nghĩa; mỗi ô chỉ nhận tâm pháp đúng tier. Mở ô ◇ là tự lĩnh ngộ tâm pháp theo hệ tu và linh căn, phẩm linh căn quyết định độ hiếm; đổi hệ tu, thêm hay tiến giai linh căn thì tâm pháp đổi theo; nhiệm vụ chính, phụ thưởng tâm pháp thay thế. Chung Nguyên Chí Lực đặt được mọi ô. R là Tuyệt kỹ tự sáng, sinh ra từ mọi chiêu đang bày. Chiêu hiếm hơn mạnh hơn; chiêu của dải cảnh giới thấp sẽ lỗi thời khi ngươi vượt dải, giảm sát thương. ${touchUI() ? 'Chạm giữ nút chiêu của một cặp hợp chiêu' : 'Giữ Alt rồi bấm phím của một cặp hợp chiêu'} để phát Song Kỹ.</div>
        </details>
        ${actionUiRoleHint()}
        <div class="ask-tools tu-open"><button class="ask-btn main" onclick="openToiUuTran()">Tối ưu trận, bán món yếu</button>${doiButtonHTML()}</div>
        ${actionSkillBarHTML(false)}
        <div class="ask-rows">${rows.join('')}</div>
        <div class="ask-h">Tuyệt kỹ tự sáng${touchUI() ? '' : ' (phím R)'}</div>
        <div class="ask-rows">${actionUiUltHTML()}</div>
        <div class="ask-h">Đại Thần Thông${touchUI() ? '' : ' (phím V)'}</div>
        <div class="ask-hint">Mang theo một phép, đổi lúc không giao chiến. Tỷ thí với người thật thì cấm dùng.</div>
        <div class="tt-rows">${ThanThong.rowsHTML()}</div>
        <div class="ask-h">Hợp chiêu${touchUI() ? '' : ' (Alt + phím)'}</div>
        <div class="ask-rows">${actionUiPairsHTML()}</div>
        <div class="ask-h">Liên kết</div>
        <div class="ask-rows">${actionUiLinksHTML()}</div>
        <div class="ask-h">Pháp bảo sở hữu</div>
        <div class="ask-hint">Bấm một món để xem chi tiết và các liên kích. Giai và thành thạo tăng uy lực, giảm hồi chiêu; thành thạo tăng khi dùng chiêu và hạ quái lúc đang bày trận. Linh ngọc: Lực tăng uy lực, Tốc giảm hồi chiêu, Hấp hút máu, Hộ ngưng hộ thuẫn khi ra chiêu.</div>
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

function actionUiCssExtra() {
    if (typeof document === 'undefined' || document.getElementById('actionSkillsCss2')) return;
    const c = ACTION_UI_INK;
    const st = document.createElement('style');
    st.id = 'actionSkillsCss2';
    st.textContent = `
.ask-el { display:inline-block; width:9px; height:9px; border-radius:50%; margin:0 1px; border:1px solid ${c.charcoal}66; vertical-align:middle; }
.ask-link { font-size:11px; color:${c.teal}; font-weight:700; }
.ask-row.linked { box-shadow: inset 0 0 0 1px ${c.teal}88; }
.ask-sub { font-weight:700; font-size:13px; color:${c.teal}; margin:8px 0 2px; border-bottom:1px dotted ${c.gold}; }
.ask-slotwrap { display:flex; flex-direction:column; align-items:center; width:64px; }
.ask-cap { font-size:10px; line-height:1.15; text-align:center; color:${c.faded}; margin-top:2px; }
.ask-cell.linked { box-shadow: 0 0 0 2px ${c.teal}; }
.sang { border:1px solid; border-radius:8px; background:${c.paperDeep}; padding:8px; display:flex; flex-direction:column; gap:5px; }
.sang-top { display:flex; align-items:center; gap:10px; }
.sang-top > img { width:64px; height:64px; flex:none; }
.sang-name { width:100%; max-width:340px; min-height:40px; font:700 17px/1.2 inherit; font-family:inherit; color:${c.cinnabar}; padding:4px 8px; border:1px solid ${c.charcoal}; border-radius:6px; }
.sang-part { display:flex; align-items:center; gap:9px; min-height:48px; padding:4px 8px 4px 0; border:2px solid var(--e); border-radius:6px; background:linear-gradient(90deg, var(--c) 30px, #170e08 30px); }
.sang-part > .ask-b { flex-basis:0 !important; }
.sang-part > img { width:38px; height:38px; flex:none; }
.sang-no { flex:0 0 30px; text-align:center; font:700 16px/1 inherit; font-style:normal; color:#fff; text-shadow:0 0 3px #000, 0 0 3px #000, 0 1px 2px #000; }
.sang-part.end { border-width:3px; min-height:58px; }
.sang-why { border:1px solid ${c.charcoal}; border-radius:6px; padding:8px 10px; background:#170e08; }
.sang-vote { display:grid; grid-template-columns:78px 104px 1fr; gap:8px; align-items:baseline; padding:3px 0; font-size:14px; }
.sang-vote > span { color:${c.faded}; } .sang-vote > b { color:${c.cinnabar}; } .sang-vote > small { font-size:13px; color:${c.faded}; overflow-wrap:anywhere; }
.sang-so { margin-top:5px; padding-top:6px; border-top:1px solid ${c.charcoal}; font-size:14px; line-height:1.5; color:${c.ink}; }
.sang-so b { color:${c.cinnabar}; }
.sang-gems { display:flex; flex-wrap:wrap; gap:4px 10px; margin-top:3px; font-size:12px; }
.sang-gem::before { content:''; display:inline-block; width:9px; height:9px; margin-right:6px; transform:rotate(45deg); background:var(--c); border:1px solid #000; }
.sang-gem small { color:${c.faded}; font-size:12px; }
.sang-lack { border-left-color:${c.faded}; cursor:default; }
.sang-lack .ask-ic { font-size:17px; font-weight:700; color:${c.cinnabar}; }
@media (max-width:560px) { .sang-part { display:grid; grid-template-columns:30px 38px 1fr; padding:6px 8px 6px 0; } .sang-part > .ask-btn { grid-column:3; justify-self:start; min-height:44px; line-height:36px; padding:3px 12px; } .sang-top { display:grid; grid-template-columns:34px 64px 1fr; } .sang-top > .ask-b { grid-column:1 / -1; } .sang-name { max-width:none; min-height:44px; } .sang-vote { grid-template-columns:78px 1fr; } .sang-vote > small { grid-column:1 / -1; } }
.ask-pairmark { position:absolute; right:1px; bottom:-2px; font-size:11px; color:${c.teal}; }
`;
    document.head.appendChild(st);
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
    ACTION_UI.pairFrom = null;
    renderActionSkillsModal();
}

/* Bấm ô: chọn ô; bấm ô thứ hai: đổi chỗ nếu hai món đều hợp ô mới */
function actionUiPickSlot(slot) {
    const pick = ACTION_UI.pick;
    if (pick === slot) ACTION_UI.pick = null;
    else if (pick != null && typeof state !== 'undefined' && Array.isArray(state.board) && (state.board[pick] || state.board[slot])) {
        const find = uid => uid ? ActionSkills.findItem(uid) : null;
        const a = find(state.board[pick]), b = find(state.board[slot]);
        const okA = !a || ActionSkills.canEquip(slot, a).ok, okB = !b || ActionSkills.canEquip(pick, b).ok;
        if (actionUiLocked()) log('🔒 Đang giao chiến — không thể sắp trận.');
        else if (!okA || !okB) log(`⚠️ ${(!okA ? ActionSkills.canEquip(slot, a) : ActionSkills.canEquip(pick, b)).msg}`);
        else {
            const tmp = state.board[pick];
            state.board[pick] = state.board[slot];
            state.board[slot] = tmp;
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

function actionUiAuto(uid) {
    ActionSkills.autoEquip(uid);
    renderActionSkillsModal();
}

function actionUiUnequip(slot) {
    ActionSkills.equip(slot, null);
    if (slot < ACTION_ACTIVE_SLOTS) ActionSkills.clearPair(slot);
    renderActionSkillsModal();
}

function actionUiUlt(ref) {
    ActionSkills.equipUlt(ref || null);
    renderActionSkillsModal();
}

function actionUiDetail(uid) {
    ACTION_UI.detail = ACTION_UI.detail === uid ? null : uid;
    renderActionSkillsModal();
}

function actionUiPairStart(slot) {
    ACTION_UI.pairFrom = slot;
    renderActionSkillsModal();
}

function actionUiPairWith(slot) {
    if (ACTION_UI.pairFrom != null) ActionSkills.setPair(ACTION_UI.pairFrom, slot);
    ACTION_UI.pairFrom = null;
    renderActionSkillsModal();
}

function actionUiPairCancel() {
    ACTION_UI.pairFrom = null;
    renderActionSkillsModal();
}

function actionUiUnpair(slot) {
    ActionSkills.clearPair(slot);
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
        actionUiPickSlot, actionUiEquip, actionUiAuto, actionUiUnequip, actionUiUlt, actionUiSang, actionUiDetail, actionUiPairStart, actionUiPairWith, actionUiPairCancel, actionUiUnpair,
        actionUiFuse, actionUiDetach, actionUiOptimizeGems
    });
}
