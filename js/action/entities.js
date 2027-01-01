/* ===========================================================
   CHIẾN ĐẤU HÀNH ĐỘNG — thực thể: người chơi, đồng đội, kẻ địch và trí khôn của chúng.
=========================================================== */
const ACTION_W = 1280;
const ACTION_H = 720;
const ACTION_TOP = 70;
const ACTION_EDGE = 24;
const ACTION_BASE_MOVE = 210;
const ACTION_MOVE_PER_STEP = 0.004;
const ACTION_MOVE_MAX_BONUS = 0.6;
const ACTION_RATE_PER_STEP = 0.006;
const ACTION_RATE_MAX = 2.2;
const ACTION_FREEZE_SLOW = 0.5;
const ACTION_STUN_IMMUNE_MS = 2000;
const ACTION_RANGED_PATHS = typeof rangedPaths === 'function' ? rangedPaths() : ['phap', 'dan', 'tran', 'cam', 'doc', 'ho'];
const ACTION_STAT_KEYS = ['physDef', 'magDef', 'physPen', 'magPen', 'physDmg', 'magDmg', 'atkSpeed', 'moveSpeed', 'staminaRegen', 'qiRegen', 'cdr', 'trueDmg', 'chainHit', 'killRefund', 'qiFree', 'dmgReduce', 'dmgType', 'may'];
const ACTION_KIND_DMG = { spirit: 'magic', chaos: 'magic', demon: 'magic', beast: 'phys', dragon: 'phys', golem: 'phys', human: 'phys' };
const ACTION_ALLY_STAT = { atk: 0.35, hp: 0.4, def: 0.6 };
const ACTION_STAMINA_MAX = 100;
const ACTION_STAMINA_REGEN = 28;
const ACTION_STAMINA_DELAY_MS = 600;
const ACTION_QI_MAX = 100;
const ACTION_QI_REGEN = 7;
const ACTION_FOE_ARCH = {
    melee: { reach: 46, windup: 520, recover: 520, every: 1500, power: 1.0, moveMul: 0.82, keep: 0 },
    ranged: { reach: 0, windup: 380, recover: 420, every: 1700, power: 0.9, moveMul: 0.75, keep: 300 },
    caster: { reach: 0, windup: 900, recover: 500, every: 2600, power: 1.25, moveMul: 0.72, keep: 340 },
    boss: { reach: 60, windup: 560, recover: 600, every: 1600, power: 1.1, moveMul: 0.7, keep: 0 }
};
const ACTION_BOSS_PATTERNS = ['combo', 'nova', 'barrage', 'charge'];
const ACTION_BOSS_PATTERN_EVERY = 3400;
const ACTION_FOE_SKILL_EVERY = 6500;
const ACTION_NET_DELAY_MS = 100;
const ACTION_FOE_CHARGE_MS = 1100;
const ACTION_FOE_CHARGE_K = 0.75;
const ACTION_FOE_CHANNEL_WINDUP_MS = 650;
const ACTION_FOE_CHANNEL_S = 2.2;
const ACTION_FOE_CHANNEL_TRACK = 170;
const ACTION_FOE_HOLD_TIERS = ['Tinh anh', 'Thống lĩnh', 'Boss'];
const ACTION_NET_BUFFER = 12;
const ACTION_NET_SNAP_DIST = 400;
const ACTION_ELEMENT_COLORS = { 'Kim': '#c9b27a', 'Mộc': '#7f9d6a', 'Thủy': '#6f8fa8', 'Hỏa': '#b8674f', 'Thổ': '#a08a64' };
const ACTION_ELEMENT_FX = {
    'Kim': ['sword', 'golden', 'qi'], 'Mộc': ['vine', 'wood', 'petal'], 'Thủy': ['water', 'ice', 'wave'],
    'Hỏa': ['fire', 'phoenix', 'ember'], 'Thổ': ['earth', 'spike', 'stone']
};
let _actionEntitySeq = 0;

function actionStageCount() {
    return typeof STAGES !== 'undefined' && STAGES.length ? STAGES.length : 4;
}

function actionFxId(...prefs) {
    const ids = typeof ACTION_FX_IDS !== 'undefined' && Array.isArray(ACTION_FX_IDS) ? ACTION_FX_IDS : [];
    for (const pref of prefs) {
        const hit = ids.find(id => String(id).toLowerCase().includes(pref));
        if (hit) return hit;
    }
    return prefs[0];
}

function actionElementFx(element) {
    return actionFxId(...(ACTION_ELEMENT_FX[element] || ['qi', 'sword']));
}

function actionNow() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function actionStatusActive(e, kind, now = actionNow()) {
    return e.statuses.filter(s => s.kind === kind && s.until > now);
}

function actionStatusValue(e, kind, now = actionNow()) {
    return actionStatusActive(e, kind, now).reduce((sum, s) => sum + (s.value || 0), 0);
}

function actionSpeedOf(unit, now = actionNow()) {
    const steps = (unit.realmIndex ?? unit.realm ?? 0) * actionStageCount() + (unit.realmStage ?? unit.stage ?? 0);
    const gear = unit.speedBonus || 0;
    let rate = Math.min(ACTION_RATE_MAX, 1 + steps * ACTION_RATE_PER_STEP) * (1 + gear) * (1 + (unit.atkSpeed || 0));
    let move = ACTION_BASE_MOVE * (1 + Math.min(ACTION_MOVE_MAX_BONUS, steps * ACTION_MOVE_PER_STEP)) * (1 + gear) * (1 + (unit.moveSpeed || 0));
    if (unit.statuses) {
        const haste = actionStatusValue(unit, 'buffSpeed', now);
        const slow = Math.min(0.8, actionStatusValue(unit, 'slow', now));
        const frozen = (unit.freezeUntil || 0) > now || actionStatusActive(unit, 'freeze', now).length > 0;
        const k = (1 + haste) * (1 - slow) * (frozen ? ACTION_FREEZE_SLOW : 1);
        rate *= k;
        move *= k;
        if ((unit.stunUntil || 0) > now || actionStatusActive(unit, 'root', now).length) move = 0;
    }
    return { rate: Math.max(0.1, rate), move: Math.max(0, move) };
}

function actionMakeEntity(o) {
    const e = Object.assign({
        id: ++_actionEntitySeq, side: 'foe', name: '', x: 0, y: 0, r: 22,
        hp: 100, maxHp: 100, atk: 10, def: 0, realmIndex: 0, realmStage: 0, elements: [], rootRank: 0, path: null,
        facing: 0, flip: 1, vx: 0, vy: 0, state: 'idle', anim: { name: 'idle', t: 0 }, cooldowns: {}, statuses: [],
        shield: 0, shieldUntil: 0, stunUntil: 0, freezeUntil: 0, stunImmuneUntil: 0, staggerUntil: 0, lockUntil: 0,
        dodgeUntil: 0, parryUntil: 0, invulnUntil: 0, dash: null, hitAt: 0, deadAt: 0, slots: [],
        crit: 0, critMult: typeof CRIT_BASE_MULT !== 'undefined' ? CRIT_BASE_MULT : 1.5, dodge: 0, lifesteal: 0, regen: 0,
        dmgScale: 1, aoeBonus: 1, singleBonus: 1, speedBonus: 0,
        physPen: 0, magPen: 0, physDmg: 0, magDmg: 0, atkSpeed: 0, moveSpeed: 0, staminaRegen: 0, qiRegen: 0, cdr: 0,
        trueDmg: 0, chainHit: 0, killRefund: 0, qiFree: 0, dmgReduce: 0, dmgType: null, may: 0,
        ai: null, brain: null, boss: false, ranged: false, svg: null, look: null, kind: null, tier: null, ref: null, skills: []
    }, o);
    e.hp = Math.max(1, Math.min(e.hp, e.maxHp));
    if (!e.dmgType) e.dmgType = actionRoleDmg(e);
    if (e.physDef == null || e.magDef == null) Object.assign(e, actionDefSplit(e));
    e.realm = e.realmIndex;
    e.stage = e.realmStage;
    e.speed = actionSpeedOf(e);
    return e;
}

/* Loại sát thương mặc định: theo vai trò hệ tu, quái không hệ theo loài */
function actionRoleDmg(e) {
    if (e.path && typeof DAO_PATHS !== 'undefined' && DAO_PATHS[e.path]?.dmg) return DAO_PATHS[e.path].dmg;
    return ACTION_KIND_DMG[e.kind] || 'phys';
}

function actionDefSplit(e) {
    if (typeof foeDefenseSplit === 'function') return foeDefenseSplit(e.def || 0, e.kind || 'human', e.path);
    return { physDef: e.def || 0, magDef: e.def || 0 };
}

function actionDefined(o) {
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
}

function actionFromCombatant(c, side, extra = {}) {
    return actionMakeEntity(actionDefined(Object.assign({
        side, name: c.name, hp: c.hp, maxHp: c.maxHp, atk: c.atk, def: c.def,
        realmIndex: c.realmIndex || 0, realmStage: c.realmStage || 0, elements: c.elements || [], rootRank: c.rootRank || 0,
        path: c.path || null, crit: c.crit || 0, critMult: c.critMult || undefined, dodge: c.dodge || 0,
        lifesteal: c.lifesteal || 0, regen: c.regen || 0, aoeBonus: c.aoeBonus || 1, singleBonus: c.singleBonus || 1,
        svg: c.avatar || null, look: c.viewLook || null, tier: c.tier || null, ref: c.ref || null, kind: c.ref?.kind || null
    }, Object.fromEntries(ACTION_STAT_KEYS.map(k => [k, c[k]])), extra)));
}

function actionPlayerCombatant() {
    if (typeof lbBuildPlayerCombatant === 'function') return lbBuildPlayerCombatant();
    if (typeof recalculateStats === 'function') recalculateStats();
    const maxHp = state.totalMaxHp || state.maxHp || 100;
    const subs = typeof gearSubTotals === 'function' ? gearSubTotals() : {};
    return {
        name: state.name || 'Ngươi', path: state.daoPath || null,
        hp: Math.max(1, Math.min(state.hp || maxHp, maxHp)), maxHp,
        atk: state.totalPower || state.power || 10, def: state.totalDef || state.defense || 5,
        elements: state.root?.elements || [], rootRank: state.root?.rank || 0,
        realmIndex: state.realmIndex || 0, realmStage: state.realmStage || 0,
        crit: subs.crit || 0, critMult: (typeof CRIT_BASE_MULT !== 'undefined' ? CRIT_BASE_MULT : 1.5) + (subs.critDmg || 0),
        dodge: subs.dodge || 0, lifesteal: subs.lifesteal || 0, may: luckPower(),
        ...Object.fromEntries(['atkSpeed', 'moveSpeed', 'staminaRegen', 'qiRegen', 'cdr', 'physPen', 'magPen', 'physDmg', 'magDmg'].map(k => [k, subs[k] || 0])),
        avatar: typeof playerAvatarSvg === 'function' ? playerAvatarSvg() : null,
        viewLook: typeof playerLook === 'function' ? playerLook() : null
    };
}

/* Linh lực / thể lực tối đa + hệ số hồi theo tu vi (balance.js); tính lại mỗi lần dựng entity nên save cũ tự nhận */
function actionResourceStats(realm, stage) {
    const r = typeof actionResourceFor === 'function' ? actionResourceFor(realm, stage)
        : { qiMax: ACTION_QI_MAX, staminaMax: ACTION_STAMINA_MAX, qiRegenScale: 1, staminaRegenScale: 1 };
    return { qi: r.qiMax, qiMax: r.qiMax, stamina: r.staminaMax, staminaMax: r.staminaMax, qiRegenScale: r.qiRegenScale, staminaRegenScale: r.staminaRegenScale };
}

function actionPlayerEntity(c = actionPlayerCombatant()) {
    const boots = typeof equippedInSlot === 'function' ? equippedInSlot('boots') : null;
    const e = actionFromCombatant(c, 'player', {
        name: c.name || state.name || 'Ngươi', r: 20, speedBonus: boots?.speed || 0, isPlayer: true,
        ranged: ACTION_RANGED_PATHS.includes(c.path), ai: null,
        staminaAt: 0, ...actionResourceStats(c.realmIndex, c.realmStage)
    });
    if (typeof danApply === 'function') danApply(e);
    if (typeof thienPhuApply === 'function') thienPhuApply(e);
    return typeof physiqueApplyCombat === 'function' ? physiqueApplyCombat(e) : e;
}

function actionAllyCombatants(player) {
    if (typeof lbBuildAllies === 'function') return lbBuildAllies(player);
    return [];
}

function actionAllyEntity(c) {
    return actionFromCombatant(c, 'ally', { r: 18, ai: 'ally', ranged: ACTION_RANGED_PATHS.includes(c.path), brain: actionNewBrain() });
}

function actionIsBoss(enemy) {
    return !!(enemy && (enemy.tier === 'Boss' || enemy.bossId || enemy.worldBoss || enemy.huVoEnd));
}

function actionFoeArchetype(enemy) {
    if (actionIsBoss(enemy)) return 'boss';
    const kind = enemy.kind || 'human';
    if (kind === 'spirit') return 'caster';
    if (['beast', 'dragon', 'golem'].includes(kind)) return 'melee';
    if (['phap', 'tran', 'dan', 'cam'].includes(enemy.path)) return 'caster';
    if (['doc', 'ho'].includes(enemy.path)) return 'ranged';
    if (kind === 'demon' || kind === 'chaos') return Math.random() < 0.5 ? 'ranged' : 'melee';
    return 'melee';
}

function actionBalance() {
    return typeof ACTION_BALANCE !== 'undefined' ? ACTION_BALANCE : {
        foeHp: {}, foeDmg: {}, foeDmgEarly: 0.5, foeDmgBase: 0.7, earlyRealms: 5, duelHp: 1, basicPower: 0.7, skillPowerCap: 6
    };
}

function actionFoeHpScale(enemy) {
    const b = actionBalance();
    if (enemy.duel) return b.duelHp ?? 1;
    return (b.foeHp?.[enemy.tier || 'Thường'] ?? 1) * (enemy.mauDay || 1);
}

/* Đạo vận hộ thể của trùm Thánh Cảnh trở lên (TRUM_CAO, balance.js): mất máu đều thì không sao, dồn quá nhanh thì phần dư bị hóa bớt */
function actionHoThe(e, dmg, now) {
    const C = TRUM_CAO.ho, h = e.hoThe, full = e.maxHp * C.chua, tran = e.maxHp * C.tran, sec = Math.max(0, now - (h.at ?? now)) / 1000;
    h.con = Math.min(full, (h.con ?? full) + e.maxHp * C.hoi * sec);
    h.lot = Math.min(tran, (h.lot ?? tran) + tran * sec);
    h.at = now;
    const qua = Math.min(h.con, dmg), lot = Math.min(h.lot, (dmg - qua) * C.du);
    h.con -= qua;
    h.lot -= lot;
    return Math.max(1, Math.floor(qua + lot));
}

function actionFoeDmgScale(enemy) {
    const b = actionBalance();
    if (enemy.duel) return 1;
    const base = (enemy.realmIndex || 0) < (b.earlyRealms ?? 5) ? (b.foeDmgEarly ?? 0.5) : (b.foeDmgBase ?? 0.7);
    return base * (b.foeDmg?.[enemy.tier || 'Thường'] ?? 1);
}

function actionHash(text) {
    let h = 7;
    for (const ch of String(text || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
}

function actionBossPatterns(enemy) {
    const skip = actionHash(enemy.name) % ACTION_BOSS_PATTERNS.length;
    return ACTION_BOSS_PATTERNS.filter((_, i) => i !== skip);
}

function actionNewBrain() {
    return { phase: 'idle', until: 0, nextAttack: 0, nextSkill: 0, nextPattern: 0, pattern: 0, strafe: Math.random() < 0.5 ? 1 : -1, queue: [] };
}

function actionFoeEntity(enemy, combatant = null, opts = {}) {
    const c = combatant || (typeof lbBuildEnemyCombatant === 'function' ? lbBuildEnemyCombatant(enemy) : null);
    const base = c ? actionFromCombatant(c, 'foe') : actionMakeEntity({
        side: 'foe', name: enemy.name || 'Địch', hp: enemy.hp || enemy.maxHp || 100, maxHp: enemy.maxHp || enemy.hp || 100,
        atk: enemy.str || 10, def: enemy.def || 0, realmIndex: enemy.realmIndex || 0, realmStage: enemy.realmStage || 0,
        elements: enemy.elements || [], rootRank: enemy.rootRank || 0, path: enemy.path || null, tier: enemy.tier || null, ref: enemy
    });
    const remote = !!opts.remote;
    const ai = remote ? 'remote' : actionFoeArchetype(enemy);
    const boss = ai === 'boss';
    const hpScale = remote ? 1 : actionFoeHpScale(enemy);
    base.hpScale = hpScale;
    base.maxHp = Math.max(1, Math.round(base.maxHp * hpScale));
    base.hp = Math.max(1, Math.min(base.maxHp, Math.round(base.hp * hpScale)));
    const skills = remote ? [] : enemy.pvpSkills?.length ? enemy.pvpSkills.slice()
        : typeof ActionSkills !== 'undefined' && typeof ActionSkills.foeSkills === 'function' ? (ActionSkills.foeSkills(enemy) || []) : [];
    Object.assign(base, {
        ref: enemy, kind: enemy.kind || null, tier: enemy.tier || null, ai, boss, look: enemy.look || base.look || null,
        r: boss ? 34 : enemy.tier === 'Thống lĩnh' ? 28 : enemy.tier === 'Tinh anh' ? 25 : remote ? 20 : 22,
        dmgScale: remote ? 1 : actionFoeDmgScale(enemy), ranged: remote ? ACTION_RANGED_PATHS.includes(base.path) : ai === 'ranged' || ai === 'caster',
        svg: base.svg || (typeof enemyAvatarSvg === 'function' ? enemyAvatarSvg(enemy) : null),
        skills, patterns: boss ? actionBossPatterns(enemy) : [], brain: remote ? null : actionNewBrain(),
        remote, netBuf: remote ? [] : null, hoThe: enemy.hoThe && !remote ? {} : null,
        ...(remote ? actionResourceStats(base.realmIndex, base.realmStage) : { qi: ACTION_QI_MAX, qiMax: ACTION_QI_MAX, stamina: ACTION_STAMINA_MAX, staminaMax: ACTION_STAMINA_MAX })
    });
    if (!c) Object.assign(base, actionDefSplit(base), { dmgType: actionRoleDmg(base) });
    base.speed = actionSpeedOf(base);
    return base;
}

/* ---------- con rối mạng: trạng thái do máy bên kia gửi, nội suy trễ ~100ms ---------- */
function actionApplyRemoteState(e, s) {
    if (!e || !s) return;
    const at = actionNow();
    const t = Number.isFinite(s.t) ? s.t : at;
    if (Number.isFinite(s.x) && Number.isFinite(s.y)) {
        e.netBuf = e.netBuf || [];
        e.netBuf.push({ at, x: s.x, y: s.y, facing: Number.isFinite(s.facing) ? s.facing : e.facing });
        if (e.netBuf.length > ACTION_NET_BUFFER) e.netBuf.shift();
        if (e.netBuf.length === 1 || Math.hypot(s.x - e.x, s.y - e.y) > ACTION_NET_SNAP_DIST) { e.x = s.x; e.y = s.y; }
    }
    if (typeof s.state === 'string') e.netState = s.state;
    e.castType = s.castType || null;
    if (Number.isFinite(s.maxHp) && s.maxHp > 0) e.maxHp = s.maxHp;
    if (Number.isFinite(s.hp)) e.hp = Math.max(0, Math.min(e.maxHp, s.hp));
    if (Number.isFinite(s.qi)) e.qi = s.qi;
    if (Number.isFinite(s.stamina)) e.stamina = s.stamina;
    if (Number.isFinite(s.shield)) e.shield = Math.max(0, s.shield);
    if (Array.isArray(s.statuses)) e.statuses = s.statuses.filter(st => st && st.kind).slice(0, 16).map(st => Object.assign({}, st, { until: at + 500 }));
    const local = v => (Number.isFinite(v) ? at + (v - t) : 0);
    if (Number.isFinite(s.dodgeUntil)) e.dodgeUntil = local(s.dodgeUntil);
    if (Number.isFinite(s.parryUntil)) e.parryUntil = local(s.parryUntil);
    e.netAt = at;
}

function actionNetAngle(a, b, k) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * k;
}

function actionRemoteTick(e) {
    const buf = e.netBuf;
    e.vx = 0;
    e.vy = 0;
    if (!buf || !buf.length) return;
    const rt = actionNow() - ACTION_NET_DELAY_MS;
    let a = buf[0], b = buf[buf.length - 1];
    for (let i = 0; i < buf.length - 1; i++) {
        if (buf[i].at <= rt && buf[i + 1].at >= rt) { a = buf[i]; b = buf[i + 1]; break; }
    }
    const span = b.at - a.at;
    const k = span > 0 ? Math.max(0, Math.min(1, (rt - a.at) / span)) : 1;
    const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
    if (span > 0) { e.vx = (b.x - a.x) / (span / 1000); e.vy = (b.y - a.y) / (span / 1000); }
    if (rt >= b.at) { e.vx = 0; e.vy = 0; }
    e.x = x;
    e.y = y;
    e.facing = actionNetAngle(a.facing, b.facing, k);
    e.flip = Math.cos(e.facing) < 0 ? -1 : 1;
}

/* ---------- trạng thái ---------- */
function actionAddStatus(e, st, now = actionNow()) {
    if (!e || e.state === 'dead' || !st || !st.kind || e.remote) return null;
    const until = st.until || now + (st.duration || 1) * 1000;
    if (st.kind === 'stun') {
        if (now < e.stunImmuneUntil) return null;
        e.stunUntil = Math.max(e.stunUntil, until);
        e.stunImmuneUntil = e.stunUntil + ACTION_STUN_IMMUNE_MS;
    }
    if (st.kind === 'freeze') e.freezeUntil = Math.max(e.freezeUntil, until);
    if (st.kind === 'shield') {
        e.shield = Math.max(e.shield, st.value || 0);
        e.shieldUntil = Math.max(e.shieldUntil, until);
    }
    const s = Object.assign({}, st, { until, at: now });
    const key = st.id || null;
    const same = key ? e.statuses.findIndex(x => x.kind === st.kind && x.id === key) : -1;
    if (same >= 0) e.statuses[same] = s;
    else e.statuses.push(s);
    return s;
}

function actionTickStatuses(e, dt, now, hooks) {
    if (e.state === 'dead') return;
    for (const s of e.statuses) {
        if (s.until <= now) continue;
        if ((s.kind === 'burn' || s.kind === 'poison' || s.kind === 'bleed') && s.dps) hooks.raw(e, s.dps * dt, s);
        if (s.kind === 'regen' && s.value) hooks.heal(e, s.value * dt, true);
    }
    if (e.regen) hooks.heal(e, e.maxHp * e.regen * dt, true);
    e.statuses = e.statuses.filter(s => s.until > now);
    if (e.shieldUntil && now >= e.shieldUntil) { e.shield = 0; e.shieldUntil = 0; }
}

/* ---------- hình học ---------- */
function actionDist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }

/* ---------- hitbox khớp thân hình ----------
   Hình nhân vật vẽ rộng ACTION_SPRITE_W, cao ACTION_SPRITE_H nhân tỉ lệ theo e.r (như ActionFx.drawEntity).
   Thân trúng đòn là một viên nang đứng từ chân lên đỉnh đầu; e.r vẫn là chân đế để đi lại, chặn tường. */
const ACTION_BODY_HALF_W = 0.36;
const ACTION_BODY_TOP = 0.72;
const ACTION_BODY_FOOT = 0.1;
const ACTION_BODY_SAMPLES = [0, 0.25, 0.5, 0.75, 1];
function actionBodyScale(e) {
    const s = Math.max(0.75, Math.min(2.4, ((e && e.r) || 16) / 16));
    return s * (e && (e.boss || e.isBoss) ? 1.15 : 1);
}
function actionHitR(e) { return (typeof ACTION_SPRITE_W !== 'undefined' ? ACTION_SPRITE_W : 52) * ACTION_BODY_HALF_W * actionBodyScale(e); }
function actionBodyAxis(e) {
    const h = (typeof ACTION_SPRITE_H !== 'undefined' ? ACTION_SPRITE_H : 70) * actionBodyScale(e);
    return { x: e.x, top: e.y - h * ACTION_BODY_TOP, foot: e.y - h * ACTION_BODY_FOOT };
}
/* Khoảng cách từ một điểm mặt đất tới trục thân */
function actionBodyDist(e, x, y) {
    const a = actionBodyAxis(e);
    return Math.hypot(x - a.x, y - Math.max(a.top, Math.min(a.foot, y)));
}
function actionBodyHit(e, x, y, radius) { return actionBodyDist(e, x, y) <= (radius || 0) + actionHitR(e); }
/* Các điểm mẫu dọc thân, mỗi điểm mang bán kính nửa bề ngang thân: dùng cho nón, dải, đường lướt */
function actionBodyPoints(e) {
    const a = actionBodyAxis(e), r = actionHitR(e);
    return ACTION_BODY_SAMPLES.map(k => ({ x: a.x, y: a.foot + (a.top - a.foot) * k, r }));
}
function actionBodySegDist(e, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    let best = Infinity;
    actionBodyPoints(e).forEach(q => {
        const t = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.y - ay) * dy) / len));
        best = Math.min(best, Math.hypot(q.x - ax - t * dx, q.y - ay - t * dy));
    });
    return best;
}
function actionAngle(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }

function actionAngleDiff(a, b) {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
}

function actionInConePt(origin, angle, range, halfArc, q) {
    const d = actionDist(origin, q);
    if (d > range + (q.r || 0)) return false;
    return d < (q.r || 0) || actionAngleDiff(angle, actionAngle(origin, q)) <= halfArc;
}

function actionInCone(origin, angle, range, halfArc, target) {
    return actionBodyPoints(target).some(q => actionInConePt(origin, angle, range, halfArc, q));
}

function actionInLinePt(x, y, angle, length, width, q) {
    const dx = q.x - x, dy = q.y - y;
    const along = dx * Math.cos(angle) + dy * Math.sin(angle);
    const across = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle));
    return along >= -q.r && along <= length + q.r && across <= width / 2 + q.r;
}

function actionInLine(x, y, angle, length, width, target) {
    return actionBodyPoints(target).some(q => actionInLinePt(x, y, angle, length, width, q));
}

function actionNearest(from, list) {
    let best = null, bestD = Infinity;
    for (const t of list) {
        const d = actionDist(from, t);
        if (d < bestD) { best = t; bestD = d; }
    }
    return best;
}

function actionSteer(e, angle, speedMul) {
    const v = e.speed.move * speedMul;
    e.vx = Math.cos(angle) * v;
    e.vy = Math.sin(angle) * v;
}

function actionHold(e) { e.vx = 0; e.vy = 0; }

/* ---------- tìm đường: A* trên lưới va chạm, kẹt thì tính lại hoặc né ngang ---------- */
const ACTION_NAV_CELL = 24;
const ACTION_NAV_MAX_NODES = 9000;
const ACTION_NAV_REPATH_MS = 700;
const ACTION_NAV_FAIL_MS = 1200;
const ACTION_NAV_LOS_MS = 160;
const ACTION_NAV_STUCK_MS = 420;
const ACTION_NAV_SIDE_MS = 380;
const ACTION_NAV_REACH = 14;
const ACTION_NAV_CACHE = { sig: null, grids: new Map() };

/* Lưới ô trống/đặc cho một thế giới (world: { navId, blocked(x,y,r), W, H }) và một bán kính */
/* Thế giới mở rộng tới trăm nghìn đơn vị: lưới chỉ là một cửa sổ quanh người đi, gốc bám theo bước ACTION_NAV_SNAP ô */
const ACTION_NAV_SNAP = 96;
const ACTION_NAV_WIN = 288;
function actionNavGrid(world, r, at = null) {
    const scene = typeof sceneState !== 'undefined' ? sceneState : null;
    const sig = scene ? scene.decorGrid : world;
    const terr = scene ? scene.terrain : null;
    /* Tường thành dựng lên hay cổng vỡ thì lưới cũ không còn đúng */
    const wall = typeof FieldEvents !== 'undefined' ? FieldEvents.wallKey() : '';
    const C = ACTION_NAV_CACHE;
    if (C.sig !== sig || C.terr !== terr || C.wall !== wall || C.W !== world.W || C.H !== world.H) {
        Object.assign(C, { sig, terr, wall, W: world.W, H: world.H });
        C.grids.clear();
    }
    const open = !!at && !!world.navOpen?.();
    const base = v => (Math.floor(v / ACTION_NAV_CELL / ACTION_NAV_SNAP) - 1) * ACTION_NAV_SNAP;
    const bx = open ? base(at.x) : 0, by = open ? base(at.y) : 0;
    const key = `${world.navId || 'w'}:${Math.round(r / 4) * 4}${open ? `:${bx}:${by}` : ''}`;
    let g = C.grids.get(key);
    if (!g) {
        const cols = open ? ACTION_NAV_WIN : Math.ceil(world.W / ACTION_NAV_CELL), rows = open ? ACTION_NAV_WIN : Math.ceil(world.H / ACTION_NAV_CELL);
        g = { cols, rows, r, world, bx, by, cell: new Uint8Array(cols * rows) };
        if (C.grids.size > 14) C.grids.delete(C.grids.keys().next().value);
        C.grids.set(key, g);
    }
    return g;
}

/* 0 = chưa xét, 1 = trống, 2 = đặc */
function actionNavFree(g, gx, gy) {
    const cx = gx - g.bx, cy = gy - g.by;
    if (cx < 0 || cy < 0 || cx >= g.cols || cy >= g.rows) return false;
    const i = cy * g.cols + cx;
    let v = g.cell[i];
    if (!v) {
        v = g.world.blocked((gx + 0.5) * ACTION_NAV_CELL, (gy + 0.5) * ACTION_NAV_CELL, g.r) ? 2 : 1;
        g.cell[i] = v;
    }
    return v === 1;
}

function actionNavCellOf(v) { return Math.floor(v / ACTION_NAV_CELL); }

/* Ô trống gần nhất quanh (cx, cy) trong vài vòng; hai ô xa như nhau thì lấy ô cùng phía với from, kẻo chọn phải bên kia tường */
function actionNavNearestFree(g, cx, cy, rings = 4, from = null) {
    if (actionNavFree(g, cx, cy)) return [cx, cy];
    for (let k = 1; k <= rings; k++) {
        let best = null, bestD = Infinity;
        for (let dx = -k; dx <= k; dx++) for (let dy = -k; dy <= k; dy++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== k || !actionNavFree(g, cx + dx, cy + dy)) continue;
            const d = dx * dx + dy * dy + (from ? Math.hypot(cx + dx - from[0], cy + dy - from[1]) * 1e-4 : 0);
            if (d < bestD) { bestD = d; best = [cx + dx, cy + dy]; }
        }
        if (best) return best;
    }
    return null;
}

/* Đường thẳng giữa hai điểm có đi được không (dò theo ô, bỏ qua ô xuất phát) */
function actionNavLine(g, x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.ceil(d / (ACTION_NAV_CELL * 0.5));
    const sx = actionNavCellOf(x0), sy = actionNavCellOf(y0);
    for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const cx = actionNavCellOf(x0 + (x1 - x0) * t), cy = actionNavCellOf(y0 + (y1 - y0) * t);
        if (cx === sx && cy === sy) continue;
        if (!actionNavFree(g, cx, cy)) return false;
    }
    return true;
}

/* A* 8 hướng (không cắt góc), trả về danh sách điểm đã rút gọn, hoặc null */
function actionNavFind(g, x0, y0, x1, y1) {
    const s = actionNavNearestFree(g, actionNavCellOf(x0), actionNavCellOf(y0), 3);
    const t = actionNavNearestFree(g, actionNavCellOf(x1), actionNavCellOf(y1), 5, s);
    if (!s || !t) return null;
    s[0] -= g.bx; s[1] -= g.by; t[0] -= g.bx; t[1] -= g.by;
    const cols = g.cols, start = s[1] * cols + s[0], goal = t[1] * cols + t[0];
    if (start === goal) return [{ x: x1, y: y1 }];
    const gScore = new Map([[start, 0]]), from = new Map(), closed = new Set();
    const heap = [];
    const h = i => { const dx = Math.abs(i % cols - t[0]), dy = Math.abs(Math.floor(i / cols) - t[1]); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
    const push = (i, f) => {
        heap.push([f, i]);
        let k = heap.length - 1;
        while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; }
    };
    const pop = () => {
        const top = heap[0], last = heap.pop();
        if (heap.length) {
            heap[0] = last;
            let k = 0;
            for (;;) {
                const l = k * 2 + 1, r = l + 1;
                let m = k;
                if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
                if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
                if (m === k) break;
                [heap[m], heap[k]] = [heap[k], heap[m]]; k = m;
            }
        }
        return top[1];
    };
    push(start, h(start));
    let found = false, expanded = 0;
    while (heap.length && expanded < ACTION_NAV_MAX_NODES) {
        const cur = pop();
        if (closed.has(cur)) continue;
        if (cur === goal) { found = true; break; }
        closed.add(cur);
        expanded++;
        const cx = cur % cols, cy = Math.floor(cur / cols), base = gScore.get(cur);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const nx = cx + dx, ny = cy + dy;
            if (!actionNavFree(g, nx + g.bx, ny + g.by)) continue;
            if (dx && dy && (!actionNavFree(g, nx + g.bx, cy + g.by) || !actionNavFree(g, cx + g.bx, ny + g.by))) continue;
            const ni = ny * cols + nx;
            if (closed.has(ni)) continue;
            const cost = base + (dx && dy ? 1.414 : 1);
            if (cost >= (gScore.get(ni) ?? Infinity)) continue;
            gScore.set(ni, cost);
            from.set(ni, cur);
            push(ni, cost + h(ni));
        }
    }
    if (!found) return null;
    const cells = [];
    for (let i = goal; i !== undefined && i !== start; i = from.get(i)) cells.push(i);
    cells.reverse();
    const pts = cells.map(i => ({ x: (i % cols + g.bx + 0.5) * ACTION_NAV_CELL, y: (Math.floor(i / cols) + g.by + 0.5) * ACTION_NAV_CELL }));
    const last = pts[pts.length - 1];
    if (actionNavLine(g, last.x, last.y, x1, y1)) pts.push({ x: x1, y: y1 });
    /* Rút gọn: bỏ các điểm giữa khi có thể đi thẳng */
    const out = [];
    let ax = x0, ay = y0, i = 0;
    while (i < pts.length) {
        let j = i;
        while (j + 1 < pts.length && actionNavLine(g, ax, ay, pts[j + 1].x, pts[j + 1].y)) j++;
        out.push(pts[j]);
        ax = pts[j].x; ay = pts[j].y;
        i = j + 1;
    }
    return out;
}

/* Hướng đi (vector đơn vị) để tới (tx, ty) vòng qua vật cản; null khi đã tới nơi.
   e.nav giữ đường đi, thời điểm tính lại và trạng thái kẹt. */
function actionNavDir(world, e, tx, ty, now, arrive = 8) {
    const dx0 = tx - e.x, dy0 = ty - e.y, dist = Math.hypot(dx0, dy0);
    if (dist <= arrive) { if (e.nav) e.nav.path = null; return null; }
    if (!world || typeof world.blocked !== 'function' || !world.W) return { x: dx0 / dist, y: dy0 / dist };
    const n = e.nav || (e.nav = { path: null, gx: 0, gy: 0, repathAt: 0, losAt: 0, los: false, ax: e.x, ay: e.y, bestAt: now, lastAt: now, sideUntil: 0, side: 1 });
    const g = actionNavGrid(world, e.r || 20, e);
    /* Mục tiêu đổi chỗ nhiều thì bỏ đường cũ */
    const moved = Math.hypot(tx - n.gx, ty - n.gy);
    if (moved > Math.max(32, dist * 0.2)) { n.path = null; n.repathAt = 0; n.stuck = 0; }
    n.gx = tx; n.gy = ty;
    if (now >= n.losAt) { n.los = actionNavLine(g, e.x, e.y, tx, ty); n.losAt = now + ACTION_NAV_LOS_MS; }
    /* Kẹt: bản thân gần như không dịch chuyển dù đang muốn đi thì tính lại đường, rồi né ngang một chút */
    if (now - (n.lastAt || 0) > 250 || Math.hypot(e.x - n.ax, e.y - n.ay) > 8) { n.ax = e.x; n.ay = e.y; n.bestAt = now; }
    n.lastAt = now;
    if (dist > 24 && now - n.bestAt > ACTION_NAV_STUCK_MS) {
        n.bestAt = now;
        n.path = null;
        n.repathAt = 0;
        n.los = false;
        n.losAt = now + ACTION_NAV_STUCK_MS;
        n.side = -n.side;
        n.sideUntil = now + ACTION_NAV_SIDE_MS;
        n.stuck = (n.stuck || 0) + 1;
    }
    if (now < n.sideUntil) {
        const ux = dx0 / dist, uy = dy0 / dist;
        const sx = -uy * n.side, sy = ux * n.side;
        /* Ưu tiên bên còn trống */
        const r = e.r || 20;
        if (world.blocked(e.x + sx * r, e.y + sy * r, r)) n.side = -n.side;
        return { x: -uy * n.side * 0.9 + ux * 0.25, y: ux * n.side * 0.9 + uy * 0.25 };
    }
    if (n.los) { n.path = null; n.repathAt = 0; return { x: dx0 / dist, y: dy0 / dist }; }
    /* Vừa tìm không ra đường thì đợi một nhịp, không lục lại cả bản đồ ở từng khung hình */
    if (now >= n.repathAt && now >= (n.failUntil || 0)) {
        n.path = actionNavFind(g, e.x, e.y, tx, ty);
        n.failUntil = n.path ? 0 : now + ACTION_NAV_FAIL_MS * (0.8 + Math.random() * 0.4);
        n.repathAt = now + (n.path ? ACTION_NAV_REPATH_MS : ACTION_NAV_FAIL_MS) * (0.8 + Math.random() * 0.4);
    }
    const path = n.path;
    if (!path || !path.length) return { x: dx0 / dist, y: dy0 / dist };
    while (path.length > 1 && Math.hypot(path[0].x - e.x, path[0].y - e.y) < ACTION_NAV_REACH) path.shift();
    const wp = path[0];
    const wx = wp.x - e.x, wy = wp.y - e.y, wd = Math.hypot(wx, wy);
    if (wd < 1) return { x: dx0 / dist, y: dy0 / dist };
    return { x: wx / wd, y: wy / wd };
}

/* Đi về phía một điểm/đối tượng bằng tốc độ của e, vòng qua vật cản nếu thế giới có va chạm */
function actionSteerTo(ctx, e, goal, speedMul) {
    const world = ctx && (ctx.arena || ctx);
    const dir = actionNavDir(world && world.blocked ? world : null, e, goal.x, goal.y, ctx?.now ?? world?.now ?? 0, 2);
    if (!dir) return actionHold(e);
    actionSteer(e, Math.atan2(dir.y, dir.x), speedMul);
}

function actionSchedule(e, delayMs, fn, now) {
    e.brain.queue.push({ at: now + delayMs, fn });
}

function actionBusy(e, now) {
    return e.brain && (e.brain.queue.length > 0 || now < e.brain.until);
}

/* ---------- trí khôn kẻ địch ---------- */
function actionFoeTarget(e, ctx) {
    const options = ctx.opponentsOf(e);
    if (!options.length) return null;
    const current = e.brain.target;
    if (!current || current.state === 'dead' || Math.random() < 0.004) {
        const player = ctx.player && ctx.player.state !== 'dead' ? ctx.player : null;
        e.brain.target = player && Math.random() < 0.75 ? player : actionNearest(e, options);
    }
    return e.brain.target;
}

function actionTelegraph(ctx, e, opts) {
    return ctx.spawnArea(Object.assign({
        owner: e, power: 0, visual: true, telegraph: true, duration: 0.05, fx: actionFxId('telegraph', 'warn', 'mark')
    }, opts));
}

function actionMeleeStrike(ctx, e, angle, power, reach, halfArc = 0.85) {
    ctx.setAction(e, 'attack', 260);
    e.facing = angle;
    for (const t of ctx.opponentsOf(e)) {
        if (actionInCone(e, angle, e.r + reach, halfArc, t)) ctx.dealDamage(e, t, power, { melee: true, parryable: true, element: e.elements[0] });
    }
}

function actionFoeMelee(ctx, e, target, arch, now, windupMul = 1) {
    const angle = actionAngle(e, target);
    const windup = arch.windup * windupMul / e.speed.rate;
    const reach = arch.reach + 18;
    e.facing = angle;
    ctx.setAction(e, 'windup', windup);
    actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: e.r + reach, shape: 'cone', angle, arc: 1.7, delay: windup / 1000, follow: e });
    actionSchedule(e, windup, () => actionMeleeStrike(ctx, e, e.facing, arch.power, reach), now);
    e.brain.until = now + windup + arch.recover / e.speed.rate;
}

function actionFoeShoot(ctx, e, target, arch, now) {
    const windup = arch.windup / e.speed.rate;
    const angle = actionAngle(e, target);
    e.facing = angle;
    ctx.setAction(e, 'windup', windup);
    actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: 14, shape: 'line', angle, length: 420, width: 16, delay: windup / 1000, follow: e });
    actionSchedule(e, windup, () => {
        if (!target || target.state === 'dead') return;
        const a = actionAngle(e, target);
        e.facing = a;
        ctx.setAction(e, 'attack', 220);
        ctx.spawnProjectile({
            owner: e, x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, angle: a,
            speed: 360 * Math.min(1.5, Math.sqrt(e.speed.rate)), radius: 9, power: arch.power, pierce: 0, range: 760,
            fx: actionElementFx(e.elements[0]), element: e.elements[0]
        });
    }, now);
    e.brain.until = now + windup + arch.recover / e.speed.rate;
}

function actionFoeBlast(ctx, e, target, arch, now) {
    const delay = arch.windup / e.speed.rate;
    ctx.setAction(e, 'cast', 400);
    e.facing = actionAngle(e, target);
    ctx.spawnArea({
        owner: e, x: target.x, y: target.y, radius: 70 + e.r, delay: delay / 1000, duration: 0.3, power: arch.power,
        telegraph: true, fx: actionElementFx(e.elements[0]), element: e.elements[0]
    });
    e.brain.until = now + arch.recover / e.speed.rate + 300;
}

function actionFoeKeepDistance(e, target, keep, dt, ctx = null) {
    const d = actionDist(e, target);
    const a = actionAngle(e, target);
    if (d < keep * 0.72) actionSteer(e, a + Math.PI, e.moveMul);
    else if (d > keep * 1.3) { if (ctx) actionSteerTo(ctx, e, target, e.moveMul); else actionSteer(e, a, e.moveMul); }
    else {
        if (Math.random() < dt * 0.4) e.brain.strafe *= -1;
        actionSteer(e, a + e.brain.strafe * Math.PI / 2, e.moveMul * 0.6);
    }
}

function actionFoeSkillCooldown(id) {
    const def = typeof ACTION_SKILLS !== 'undefined' && Array.isArray(ACTION_SKILLS) ? ACTION_SKILLS.find(s => s.id === id) : null;
    return Math.max(3000, ((def?.cooldown || 6) * 1000) * 1.6);
}

/* Boss và tinh anh: chiêu tụ lực (vạch cảnh báo rồi mới phát) và chiêu duy trì (luồng bám theo chậm, né được) */
function actionFoeHoldSkill(ctx, e, target, id, now) {
    if (!(e.boss || ACTION_FOE_HOLD_TIERS.includes(e.tier)) || typeof ActionSkills.foeHold !== 'function') return false;
    const hold = ActionSkills.foeHold(id);
    const def = typeof ACTION_SKILL_MAP !== 'undefined' ? ACTION_SKILL_MAP[id] : null;
    if (!hold || !def) return false;
    const p = def.params || {};
    const reach = 1 + 0.5 * ACTION_FOE_CHARGE_K;
    if (hold === 'charge' && typeof ActionSkills.castForCharged === 'function') {
        const windup = ACTION_FOE_CHARGE_MS / e.speed.rate;
        const aim = { x: target.x, y: target.y };
        const angle = actionAngle(e, aim);
        e.facing = angle;
        ctx.setAction(e, 'cast', windup, def.type);
        Object.assign(e, { castHold: 'charge', chargeStart: now, chargeDur: windup, chargeK: 0 });
        if (def.type === 'blast') actionTelegraph(ctx, e, { x: aim.x, y: aim.y, radius: (p.radius || 70) * reach, shape: 'circle', delay: windup / 1000 });
        else actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: e.r, shape: 'line', angle, length: (p.range || p.distance || 420) * reach, width: (p.width || p.radius * 2 || 30) * reach, delay: windup / 1000, follow: e });
        actionSchedule(e, windup, () => {
            e.castHold = null;
            e.chargeK = 0;
            e.chargeDur = 0;
            if (e.state === 'dead') return;
            ActionSkills.castForCharged(e, id, aim, ctx, ACTION_FOE_CHARGE_K);
        }, now);
        e.brain.until = now + windup + 500;
        return true;
    }
    if (hold === 'channel' && typeof ActionSkills.channelFor === 'function') {
        const windup = ACTION_FOE_CHANNEL_WINDUP_MS / e.speed.rate;
        ctx.setAction(e, 'cast', windup, def.type);
        e.castHold = 'channel';
        const self = def.type === 'nova' || def.type === 'heal';
        actionTelegraph(ctx, e, self ? { x: e.x, y: e.y, radius: p.radius || 150, shape: 'circle', delay: windup / 1000, follow: e }
            : { x: target.x, y: target.y, radius: p.radius || p.width || 120, shape: 'circle', delay: windup / 1000 });
        actionSchedule(e, windup, () => {
            if (e.state === 'dead') { e.castHold = null; return; }
            const ok = ActionSkills.channelFor(e, id, () => (target && target.state !== 'dead' ? { x: target.x, y: target.y } : null), ctx, { maxSec: ACTION_FOE_CHANNEL_S, track: ACTION_FOE_CHANNEL_TRACK });
            if (!ok) e.castHold = null;
        }, now);
        actionHold(e);
        e.brain.until = now + windup + ACTION_FOE_CHANNEL_S * 1000 + 300;
        return true;
    }
    return false;
}

function actionFoeTrySkill(ctx, e, target, now) {
    if (!e.skills.length || now < e.brain.nextSkill) return false;
    if (typeof ActionSkills === 'undefined' || typeof ActionSkills.castFor !== 'function') return false;
    const id = e.skills[Math.floor(Math.random() * e.skills.length)];
    e.brain.nextSkill = now + Math.max(ACTION_FOE_SKILL_EVERY, actionFoeSkillCooldown(id)) / e.speed.rate;
    if (actionFoeHoldSkill(ctx, e, target, id, now)) return true;
    const windup = 420 / e.speed.rate;
    ctx.setAction(e, 'cast', windup);
    actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: e.r + 16, shape: 'circle', delay: windup / 1000, follow: e });
    actionSchedule(e, windup, () => {
        if (!target || target.state === 'dead') return;
        e.facing = actionAngle(e, target);
        ActionSkills.castFor(e, id, target, ctx);
    }, now);
    e.brain.until = now + windup + 400;
    return true;
}

/* Boss: ba chiêu thức xoay vòng, giữa các chiêu đánh cận chiến */
function actionBossPattern(ctx, e, target, now) {
    const pattern = e.patterns[e.brain.pattern % e.patterns.length];
    e.brain.pattern++;
    e.brain.nextPattern = now + ACTION_BOSS_PATTERN_EVERY / e.speed.rate;
    const arch = ACTION_FOE_ARCH.boss;
    const rate = e.speed.rate;
    if (pattern === 'combo') {
        const step = 420 / rate;
        for (let i = 0; i < 3; i++) {
            actionSchedule(e, i * step, () => {
                const t = actionFoeTarget(e, ctx);
                if (!t) return;
                const angle = actionAngle(e, t);
                e.facing = angle;
                actionSteer(e, angle, 1.6);
                actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: e.r + arch.reach + 20, shape: 'cone', angle, arc: 1.9, delay: step * 0.7 / 1000, follow: e });
                actionSchedule(e, step * 0.7, () => actionMeleeStrike(ctx, e, e.facing, arch.power * 0.8, arch.reach + 20, 0.95), ctx.now);
            }, now);
        }
        ctx.setAction(e, 'windup', step);
        e.brain.until = now + step * 3 + 500;
    } else if (pattern === 'nova') {
        const windup = 800 / rate;
        ctx.setAction(e, 'cast', windup);
        actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: e.r + 60, shape: 'circle', delay: windup / 1000, follow: e });
        actionSchedule(e, windup, () => {
            const count = 12 + Math.min(8, Math.floor((e.realmIndex || 0) / 4));
            const offset = Math.random() * Math.PI;
            for (let i = 0; i < count; i++) {
                const a = offset + i * Math.PI * 2 / count;
                ctx.spawnProjectile({ owner: e, x: e.x, y: e.y, angle: a, speed: 290, radius: 10, power: arch.power * 0.7, pierce: 0, range: 900, fx: actionElementFx(e.elements[0]), element: e.elements[0] });
            }
            ctx.fx?.shake?.(6);
        }, now);
        e.brain.until = now + windup + 600;
    } else if (pattern === 'barrage') {
        const n = 3 + Math.min(3, Math.floor((e.realmIndex || 0) / 8));
        ctx.setAction(e, 'cast', 600);
        for (let i = 0; i < n; i++) {
            actionSchedule(e, i * 260, () => {
                const t = actionFoeTarget(e, ctx);
                if (!t) return;
                const jitter = i === 0 ? 0 : 90;
                ctx.spawnArea({
                    owner: e, x: t.x + (Math.random() - 0.5) * jitter * 2, y: t.y + (Math.random() - 0.5) * jitter * 2,
                    radius: 80, delay: 1.0 / Math.sqrt(rate), duration: 0.3, power: arch.power, telegraph: true,
                    fx: actionElementFx(e.elements[0]), element: e.elements[0]
                });
            }, now);
        }
        e.brain.until = now + n * 260 + 700;
    } else {
        const windup = 650 / rate;
        const angle = actionAngle(e, target);
        const length = 440;
        e.facing = angle;
        ctx.setAction(e, 'windup', windup);
        actionTelegraph(ctx, e, { x: e.x, y: e.y, radius: e.r, shape: 'line', angle, length, width: e.r * 2.4, delay: windup / 1000 });
        actionSchedule(e, windup, () => {
            const v = e.speed.move * 3.2;
            e.dash = { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, until: ctx.now + length / v * 1000, hit: new Set(), power: arch.power * 1.2 };
            ctx.setAction(e, 'attack', length / v * 1000);
        }, now);
        e.brain.until = now + windup + length / (e.speed.move * 3.2) * 1000 + 600;
    }
}

function actionFoeThink(ctx, e, dt, now) {
    const target = actionFoeTarget(e, ctx);
    if (!target) return actionHold(e);
    const arch = ACTION_FOE_ARCH[e.ai] || ACTION_FOE_ARCH.melee;
    e.moveMul = arch.moveMul;
    if (actionBusy(e, now) || e.dash) { if (!e.dash) { e.vx *= 0.8; e.vy *= 0.8; } return; }
    const d = actionDist(e, target);
    if (Math.abs(target.x - e.x) > 2) e.facing = actionAngle(e, target);
    if (e.ai === 'boss' && now >= e.brain.nextPattern && e.brain.nextPattern > 0) return actionBossPattern(ctx, e, target, now);
    if (e.ai === 'boss' && !e.brain.nextPattern) e.brain.nextPattern = now + ACTION_BOSS_PATTERN_EVERY / e.speed.rate;
    if (!e.brain.nextSkill) e.brain.nextSkill = now + (2000 + Math.random() * 3000) / e.speed.rate;
    if (d < 520 && actionFoeTrySkill(ctx, e, target, now)) return;
    if (!e.brain.nextAttack) e.brain.nextAttack = now + (400 + Math.random() * 900) / e.speed.rate;
    if (e.ai === 'ranged' || e.ai === 'caster') {
        actionFoeKeepDistance(e, target, arch.keep, dt, ctx);
        if (now >= e.brain.nextAttack && d < 640) {
            e.brain.nextAttack = now + arch.every / e.speed.rate;
            actionHold(e);
            if (e.ai === 'ranged') actionFoeShoot(ctx, e, target, arch, now);
            else actionFoeBlast(ctx, e, target, arch, now);
        }
        return;
    }
    const reach = e.r + actionHitR(target) + arch.reach;
    if (d > reach * 0.9) actionSteerTo(ctx, e, target, e.moveMul);
    else {
        actionHold(e);
        if (now >= e.brain.nextAttack) {
            e.brain.nextAttack = now + arch.every / e.speed.rate;
            actionFoeMelee(ctx, e, target, arch, now);
        }
    }
}

/* ---------- trí khôn đồng đội (hộ pháp, đệ tử) ---------- */
function actionAllyThink(ctx, e, dt, now) {
    const foes = ctx.opponentsOf(e);
    const player = ctx.player;
    if (!foes.length) {
        if (player && actionDist(e, player) > 110) actionSteerTo(ctx, e, player, 0.9);
        else actionHold(e);
        return;
    }
    if (actionBusy(e, now)) { e.vx *= 0.8; e.vy *= 0.8; return; }
    const target = actionNearest(e, foes);
    const d = actionDist(e, target);
    const a = actionAngle(e, target);
    e.facing = a;
    const every = 1100 / e.speed.rate;
    if (e.ranged) {
        if (d > 360) actionSteerTo(ctx, e, target, 0.85);
        else if (d < 180) actionSteer(e, a + Math.PI, 0.7);
        else actionHold(e);
        if (now >= (e.cooldowns.basic || 0) && d < 560) {
            e.cooldowns.basic = now + every;
            ctx.setAction(e, 'attack', 220);
            ctx.spawnProjectile({ owner: e, x: e.x, y: e.y, angle: a, speed: 560, radius: 7, power: 0.8, pierce: 0, range: 600, fx: actionElementFx(e.elements[0]), element: e.elements[0] });
        }
        return;
    }
    const reach = e.r + actionHitR(target) + 40;
    if (d > reach * 0.9) actionSteerTo(ctx, e, target, 0.9);
    else {
        actionHold(e);
        if (now >= (e.cooldowns.basic || 0)) {
            e.cooldowns.basic = now + every;
            actionMeleeStrike(ctx, e, a, 0.85, 44);
        }
    }
}

if (typeof window !== 'undefined') Object.assign(window, { actionSpeedOf, actionMakeEntity, actionFoeEntity, actionPlayerEntity, actionAllyEntity, actionAddStatus, actionApplyRemoteState, actionRemoteTick, actionNewBrain });
