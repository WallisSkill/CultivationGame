/* Bảng Kỹ năng: xếp chiêu vào phím 1-5, tâm pháp vào 4 ô, tu luyện tâm pháp bằng linh thạch */
const ACTION_UI = { tab: 'active', pick: null };
const ACTION_UI_MODAL = 'actionSkillsModal';

function actionUiCss() {
    if (typeof document === 'undefined' || document.getElementById('actionSkillsCss')) return;
    const st = document.createElement('style');
    st.id = 'actionSkillsCss';
    st.textContent = `
.ask-tabs { display:flex; gap:6px; margin-bottom:10px; }
.ask-tabs button { flex:1; padding:6px; border-radius:8px; border:1px solid #3a3a42; background:#15151a; color:#d8d2c4; cursor:pointer; }
.ask-tabs button.on { background:#2a2620; border-color:#b89a5e; color:#f3e3bd; }
.ask-slots { display:grid; grid-template-columns:repeat(5, 1fr); gap:6px; margin-bottom:10px; }
.ask-slots.ask-p { grid-template-columns:repeat(4, 1fr); }
.ask-slot { position:relative; min-height:64px; border:1px solid #444; border-radius:8px; background:#121216; padding:4px; text-align:center; cursor:pointer; font-size:12px; color:#d8d2c4; }
.ask-slot.pick { border-color:#e0c27a; box-shadow:0 0 8px #e0c27a66; }
.ask-slot.lock { opacity:.45; cursor:not-allowed; }
.ask-slot .k { position:absolute; top:2px; left:5px; font-size:11px; color:#a99c80; }
.ask-slot .i { font-size:24px; line-height:30px; }
.ask-list { display:flex; flex-direction:column; gap:6px; }
.ask-card { display:flex; gap:8px; align-items:flex-start; border:1px solid #33333a; border-left-width:4px; border-radius:8px; background:#101014; padding:6px 8px; }
.ask-card.off { opacity:.45; }
.ask-card .i { font-size:26px; width:34px; text-align:center; }
.ask-card .b { flex:1; min-width:0; }
.ask-card .n { font-weight:bold; color:#efe6d0; }
.ask-card .m { font-size:11px; color:#9c968a; }
.ask-card .d { font-size:12px; color:#c9c2b3; margin:2px 0; }
.ask-card .a { display:flex; flex-wrap:wrap; gap:4px; margin-top:4px; }
.ask-card .a button { padding:2px 8px; border-radius:6px; border:1px solid #4a4436; background:#1e1b16; color:#e6d6ad; cursor:pointer; font-size:12px; }
.ask-card .a button:disabled { opacity:.4; cursor:not-allowed; }
.ask-card .a button.on { background:#4a3d22; }
.ask-hint { font-size:12px; color:#9c968a; margin-bottom:8px; }
`;
    document.head.appendChild(st);
}

function actionUiEsc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function actionUiRealmName(r) {
    return typeof REALMS !== 'undefined' && REALMS[r] ? REALMS[r] : `cảnh giới ${r + 1}`;
}

function actionUiTierName(tier) {
    const tiers = typeof REALM_TIERS !== 'undefined' ? REALM_TIERS : [];
    return tiers[tier] ? tiers[tier].name : `Bậc ${tier + 1}`;
}

function actionUiColor(element) {
    return (typeof LB_ELEMENT_COLORS !== 'undefined' && LB_ELEMENT_COLORS[element]) || '#888';
}

function actionUiPct(v) { return `${Math.round(v * 100)}%`; }

function actionUiSkillStats(def) {
    const p = def.params || {};
    const scale = ActionSkills.gradeScale(state.realmIndex || 0);
    const parts = [];
    if (def.power > 0) {
        const per = actionUiPct(def.power * scale);
        const n = p.count || p.strikes || p.blades || p.segments || p.rings || 0;
        parts.push(n > 1 ? `${n} × ${per} công` : `${per} công`);
    }
    if (p.jumps) parts.push(`nhảy ${p.jumps} lần`);
    if (p.pierce >= 99) parts.push('xuyên thấu');
    if (p.burn) parts.push(`thiêu ${actionUiPct(p.burn * scale)}/giây`);
    if (p.slow) parts.push(`chậm ${actionUiPct(p.slow[0])}`);
    if (p.root) parts.push(`trói ${p.root}s`);
    if (p.stun) parts.push(`${p.stunChance ? `${actionUiPct(p.stunChance)} ` : ''}choáng ${p.stun}s`);
    if (p.knock) parts.push('đẩy lùi');
    if (p.lifesteal) parts.push(`hút máu ${actionUiPct(p.lifesteal)}`);
    if (p.shield) parts.push(`hộ thuẫn ${actionUiPct(p.shield)} HP`);
    if (p.thorns) parts.push(`phản ${actionUiPct(p.thorns)}`);
    if (p.heal) parts.push(`hồi ${actionUiPct(p.heal)} HP`);
    if (p.regen) parts.push(`dưỡng ${actionUiPct(p.regen)} HP/giây`);
    if (p.atkUp) parts.push(`công +${actionUiPct(p.atkUp)}`);
    if (p.haste) parts.push(`tốc chiêu +${actionUiPct(p.haste)}`);
    if (p.pull) parts.push('hút vào tâm');
    if (p.burst) parts.push(`nổ ${actionUiPct(p.burst * scale)} công`);
    if (p.duration && ['orbit', 'summon', 'vortex', 'shield', 'buff'].includes(def.type)) parts.push(`${p.duration}s`);
    return parts.join(' · ');
}

function actionUiPassiveStats(def, lv) {
    const v = ActionSkills.passiveValues(def, lv);
    const scale = ActionSkills.gradeScale(state.realmIndex || 0);
    const p = v.p;
    const parts = [`mỗi ${v.interval.toFixed(1)}s`];
    if (def.kind === 'rebirth') parts[0] = `khi HP dưới ${actionUiPct(p.threshold)}, hồi lại sau ${v.interval.toFixed(0)}s`;
    if (v.power > 0) parts.push(`${p.strikes || p.count || p.blades || 1} × ${actionUiPct(v.power * scale)} công`);
    if (p.heal) parts.push(`hồi ${actionUiPct(p.heal)} HP`);
    if (p.shield) parts.push(`hộ thuẫn ${actionUiPct(p.shield)} HP`);
    if (p.atkUp) parts.push(`công +${actionUiPct(p.atkUp)} trong ${p.duration}s`);
    if (p.haste) parts.push(`tốc chiêu +${actionUiPct(p.haste)} trong ${p.duration}s`);
    if (p.thorns) parts.push(`phản ${actionUiPct(p.thorns)} trong ${p.duration}s`);
    if (p.slow) parts.push(`chậm ${actionUiPct(p.slow[0])}`);
    if (p.stun) parts.push(`${p.stunChance ? `${actionUiPct(p.stunChance)} ` : ''}choáng`);
    if (p.lifesteal) parts.push(`hút ${actionUiPct(p.lifesteal)}`);
    if (p.burn) parts.push(`thiêu ${actionUiPct(p.burn * scale)}/giây`);
    return parts.join(' · ');
}

function actionUiSlotsHTML(kind, s) {
    const isActive = kind === 'active';
    const realms = isActive ? ACTION_SLOT_REALMS : ACTION_PASSIVE_SLOT_REALMS;
    const map = isActive ? ACTION_SKILL_MAP : ACTION_PASSIVE_MAP;
    const ids = isActive ? s.active : s.passive;
    const realm = state.realmIndex || 0;
    return `<div class="ask-slots ${isActive ? '' : 'ask-p'}">${realms.map((r, i) => {
        const locked = realm < r;
        const def = map[ids[i]];
        const picked = ACTION_UI.pick && ACTION_UI.pick.kind === kind && ACTION_UI.pick.slot === i;
        const key = isActive ? `${i + 1}` : `◇${i + 1}`;
        if (locked) return `<div class="ask-slot lock" title="Mở ở ${actionUiEsc(actionUiRealmName(r))}"><span class="k">${key}</span><div class="i">🔒</div><div>${actionUiEsc(actionUiRealmName(r))}</div></div>`;
        const lv = def && !isActive ? ` · tầng ${ActionSkills.passiveLevel(def.id)}` : '';
        return `<div class="ask-slot ${picked ? 'pick' : ''}" style="${def ? `border-color:${actionUiColor(def.element)}` : ''}" onclick="actionUiPickSlot('${kind}', ${i})" title="${def ? 'Bấm để chọn ô, bấm lần nữa để gỡ' : 'Bấm để chọn ô'}">
            <span class="k">${key}</span><div class="i">${def ? def.icon : '·'}</div><div>${def ? actionUiEsc(def.name) + lv : 'trống'}</div></div>`;
    }).join('')}</div>`;
}

function actionUiAssignButtons(kind, def, s) {
    const isActive = kind === 'active';
    const ids = isActive ? s.active : s.passive;
    const open = isActive ? ActionSkills.unlockedActive() : ActionSkills.unlockedPassive();
    const btns = [];
    for (let i = 0; i < open; i++) {
        const on = ids[i] === def.id;
        btns.push(`<button class="${on ? 'on' : ''}" onclick="actionUiAssign('${kind}', ${i}, '${def.id}')">${isActive ? `Phím ${i + 1}` : `Ô ${i + 1}`}</button>`);
    }
    return btns.join('');
}

function actionUiActiveListHTML(s) {
    const realm = state.realmIndex || 0;
    const rows = ACTION_SKILLS.slice().sort((a, b) => a.realm - b.realm).map(def => {
        const known = s.learned.includes(def.id);
        if (!known && def.realm > realm + 6) return '';
        const meta = `${actionUiTierName(def.tier)} · ${ActionSkills.typeName(def.type)} · ${def.element} · hồi ${def.cooldown}s · ${def.qi} linh lực`;
        const lockText = def.source === 'reward'
            ? `Kỳ ngộ ban cho, hoặc tự ngộ ở ${actionUiRealmName(def.realm + ACTION_REWARD_LATE_REALMS)}`
            : `Lĩnh ngộ ở ${actionUiRealmName(def.realm)}`;
        const pathTag = def.path && typeof DAO_PATHS !== 'undefined' && DAO_PATHS[def.path] ? ` · ${DAO_PATHS[def.path].icon} ${DAO_PATHS[def.path].name}${def.path === state.daoPath ? ' (hợp đạo +20%)' : ''}` : '';
        return `<div class="ask-card ${known ? '' : 'off'}" style="border-left-color:${actionUiColor(def.element)}">
            <div class="i">${def.icon}</div>
            <div class="b"><div class="n">${actionUiEsc(def.name)}</div>
            <div class="m">${actionUiEsc(meta)}${actionUiEsc(pathTag)}</div>
            <div class="d">${actionUiEsc(def.desc)}</div>
            <div class="m">${actionUiEsc(actionUiSkillStats(def))}</div>
            <div class="a">${known ? actionUiAssignButtons('active', def, s) : `<span class="m">🔒 ${actionUiEsc(lockText)}</span>`}</div></div></div>`;
    }).join('');
    return `<div class="ask-list">${rows}</div>`;
}

function actionUiPassiveListHTML(s) {
    const realm = state.realmIndex || 0;
    const gold = state.gold || 0;
    const rows = ACTION_PASSIVES.slice().sort((a, b) => a.realm - b.realm).map(def => {
        const known = s.learned.includes(def.id);
        if (!known && def.realm > realm + 6) return '';
        const lv = ActionSkills.passiveLevel(def.id);
        const maxed = lv >= ACTION_PASSIVE_MAX_LV;
        const cost = ActionSkills.upgradeCost(def.id);
        const next = maxed ? '' : `<div class="m">Tầng ${lv + 1}: ${actionUiEsc(actionUiPassiveStats(def, lv + 1))}</div>`;
        const up = !known ? '' : maxed
            ? '<button disabled>🏆 Đại thành</button>'
            : `<button ${gold >= cost ? '' : 'disabled'} onclick="actionUiUpgrade('${def.id}')">⬆️ Tu luyện · ${cost.toLocaleString()} linh thạch</button>`;
        return `<div class="ask-card ${known ? '' : 'off'}" style="border-left-color:${actionUiColor(def.element)}">
            <div class="i">${def.icon}</div>
            <div class="b"><div class="n">${actionUiEsc(def.name)} <span class="m">tầng ${lv}/${ACTION_PASSIVE_MAX_LV}</span></div>
            <div class="m">${actionUiEsc(actionUiTierName(def.tier))} · ${def.element}</div>
            <div class="d">${actionUiEsc(def.desc)}</div>
            <div class="m">Hiện tại: ${actionUiEsc(actionUiPassiveStats(def, lv))}</div>${next}
            <div class="a">${known ? actionUiAssignButtons('passive', def, s) + up : `<span class="m">🔒 Lĩnh ngộ ở ${actionUiEsc(actionUiRealmName(def.realm))}</span>`}</div></div></div>`;
    }).join('');
    return `<div class="ask-list">${rows}</div>`;
}

function renderActionSkillsModal() {
    if (typeof openWorldModal !== 'function') return;
    const s = ensureActionSkills();
    if (!s) return;
    actionUiCss();
    const tab = ACTION_UI.tab;
    const body = `
        <div class="ask-tabs">
            <button class="${tab === 'active' ? 'on' : ''}" onclick="actionUiTab('active')">⚔️ Chiêu thức (phím 1-5)</button>
            <button class="${tab === 'passive' ? 'on' : ''}" onclick="actionUiTab('passive')">☯️ Tâm pháp (tự phát)</button>
        </div>
        ${tab === 'active'
            ? `<div class="ask-hint">Chuột phải đánh thường · Shift lộn tránh · F đỡ gạt · phím 1-5 thi triển chiêu về phía con trỏ. Ô mở thêm theo cảnh giới.</div>${actionUiSlotsHTML('active', s)}${actionUiActiveListHTML(s)}`
            : `<div class="ask-hint">Tâm pháp tự vận hành theo nhịp trong trận. Tu luyện tốn linh thạch, tối đa tầng ${ACTION_PASSIVE_MAX_LV}. Linh thạch hiện có: <b>${(state.gold || 0).toLocaleString()}</b>.</div>${actionUiSlotsHTML('passive', s)}${actionUiPassiveListHTML(s)}`}`;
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

function openActionSkills(tab) {
    if (tab === 'active' || tab === 'passive') ACTION_UI.tab = tab;
    ACTION_UI.pick = null;
    renderActionSkillsModal();
}

function actionUiTab(tab) {
    ACTION_UI.tab = tab;
    ACTION_UI.pick = null;
    renderActionSkillsModal();
}

function actionUiPickSlot(kind, slot) {
    const s = ensureActionSkills();
    const pick = ACTION_UI.pick;
    if (pick && pick.kind === kind && pick.slot === slot) {
        const ids = kind === 'active' ? s.active : s.passive;
        if (ids[slot]) ActionSkills.assign(kind, slot, null);
        ACTION_UI.pick = null;
    } else if (pick && pick.kind === kind) {
        if (typeof ActionArena !== 'undefined' && ActionArena.running) { log('🔒 Đang giao chiến — không thể đổi kỹ năng.'); ACTION_UI.pick = null; renderActionSkillsModal(); return; }
        const ids = kind === 'active' ? s.active : s.passive;
        const a = ids[pick.slot], b = ids[slot];
        ids[pick.slot] = b;
        ids[slot] = a;
        ACTION_UI.pick = null;
    } else {
        ACTION_UI.pick = { kind, slot };
    }
    renderActionSkillsModal();
}

function actionUiAssign(kind, slot, id) {
    const s = ensureActionSkills();
    const ids = kind === 'active' ? s.active : s.passive;
    ActionSkills.assign(kind, slot, ids[slot] === id ? null : id);
    ACTION_UI.pick = null;
    renderActionSkillsModal();
}

function actionUiUpgrade(id) {
    ActionSkills.upgradePassive(id);
    renderActionSkillsModal();
}

/* Phần thưởng sau trận: học sớm một chiêu, thêm một bậc tâm pháp, hoặc linh thạch */
const ACTION_REWARD_GOLD_REFS = 5;
let actionRewardOpts = [];

function actionRewardOptions() {
    const s = ensureActionSkills();
    const realm = (state.realmIndex || 0);
    const opts = [];
    const fresh = [...ACTION_SKILLS, ...ACTION_PASSIVES].filter(d => !s.learned.includes(d.id) && d.realm <= realm + 2);
    if (fresh.length) {
        const def = fresh[Math.floor(Math.random() * fresh.length)];
        opts.push({ kind: 'learn', id: def.id, icon: def.icon, title: def.name, text: `Lĩnh ngộ sớm ${ACTION_PASSIVE_MAP[def.id] ? 'tâm pháp' : 'chiêu thức'} này.` });
    }
    const growable = s.passive.filter(id => id && (s.passiveLv[id] || 1) < 10);
    if (growable.length) {
        const id = growable[Math.floor(Math.random() * growable.length)];
        const def = ACTION_PASSIVE_MAP[id];
        opts.push({ kind: 'passive', id, icon: def.icon, title: def.name, text: `Tâm pháp lên bậc ${(s.passiveLv[id] || 1) + 1}.` });
    }
    const gold = Math.round(goldRef(realm) * ACTION_REWARD_GOLD_REFS);
    opts.push({ kind: 'gold', gold, icon: '💰', title: `${formatNumber(gold)} linh thạch`, text: 'Cầm tiền đi tiếp.' });
    return opts;
}

function showActionRewardChoice(source) {
    if (typeof openWorldModal !== 'function') return;
    actionRewardOpts = actionRewardOptions();
    const cards = actionRewardOpts.map((o, i) => `<button class="ask-card" style="text-align:left;width:100%;margin:6px 0" onclick="pickActionReward(${i})">
        <b>${o.icon} ${o.title}</b><div class="small">${o.text}</div></button>`).join('');
    openWorldModal('actionRewardModal', `🎁 Cơ duyên · ${source || 'Chiến thắng'}`, `<div class="small">Chọn một phần thưởng.</div>${cards}`);
}

function pickActionReward(i) {
    const o = actionRewardOpts[i];
    actionRewardOpts = [];
    if (!o) return;
    const s = ensureActionSkills();
    if (o.kind === 'learn') ActionSkills.learn(o.id, 'Cơ duyên');
    if (o.kind === 'passive') {
        s.passiveLv[o.id] = Math.min(10, (s.passiveLv[o.id] || 1) + 1);
        log(`☯️ ${ACTION_PASSIVE_MAP[o.id].name} lên bậc ${s.passiveLv[o.id]}.`);
    }
    if (o.kind === 'gold') {
        state.gold += o.gold;
        log(`💰 Nhận ${formatNumber(o.gold)} linh thạch.`);
    }
    document.getElementById('actionRewardModal')?.remove();
    if (typeof closeWorldModal === 'function') closeWorldModal('actionRewardModal');
    renderAll();
}

function actionSkillsButtonHTML() {
    return `<button class="mini-btn" onclick="openActionSkills()">📜 Kỹ năng</button>`;
}

if (typeof window !== 'undefined') {
    Object.assign(window, { showActionRewardChoice, pickActionReward, openActionSkills, actionSkillsButtonHTML, renderActionSkillsModal, actionUiIsOpen, actionUiTab, actionUiPickSlot, actionUiAssign, actionUiUpgrade });
}
