/* ===========================================================
   CHIẾN ĐẤU HÀNH ĐỘNG — sàn đấu: vòng lặp, điều khiển, sát thương, HUD và kết thúc trận.
=========================================================== */
const ACTION_BALANCE = {
    foeHp: { 'Thường': 0.3, 'Tinh anh': 1.2, 'Thống lĩnh': 2, 'Boss': 4 },
    foeDmg: { 'Thường': 1, 'Tinh anh': 1, 'Thống lĩnh': 1.05, 'Boss': 1.1 },
    foeDmgBase: 0.7,
    foeDmgEarly: 0.5,
    earlyRealms: 5,
    duelHp: 1,
    basicPower: 0.7,
    rangedBasicMul: 0.9,
    basicIntervalMs: 550,
    skillPowerCap: 6,
    maxSeconds: 240
};
const ACTION_STEP_MS = 1000 / 60;
const ACTION_MAX_STEPS = 4;
const ACTION_END_DELAY_MS = { win: 900, lose: 1200 };
const ACTION_DODGE_MS = 300;
const ACTION_DODGE_CD = 1000;
const ACTION_DODGE_SPEED = 2.6;
const ACTION_DODGE_STAMINA = 30;
const ACTION_PARRY_MS = 200;
const ACTION_PARRY_CD = 800;
const ACTION_PARRY_STAMINA = 20;
const ACTION_STAGGER_MS = 1000;
const ACTION_HINT_MS = 6000;
const ACTION_MSG_MS = 1300;
const ACTION_FLOAT_MS = 800;
const ACTION_MELEE_REACH = 70;
const ACTION_SLOT_COUNT = 5;
const ACTION_ELEMENT_MAIN_SHARE = 0.5;
const ACTION_LINK_CAST_MS = 520;
const ACTION_LONG_PRESS_MS = 450;
const ACTION_CLASH_CELL = 80;
const ACTION_CLASH_PAD = 4;
const ACTION_CLASH_AREA_MIN = 90;
const ACTION_CLASH_AREA_OVERLAP = 0.6;
const ACTION_ACCEL_S = 0.08;
const ACTION_DECEL_S = 0.06;
const ACTION_LERP_SNAP = 200;
const ACTION_HITSTOP_MS = { crit: 60, heavy: 45 };
const ACTION_HITSTOP_GAP_MS = 120;
const ACTION_HEAVY_POWER = 2;
const ACTION_COMBO_WINDOW_MS = 380;
const ACTION_COMBO = { power: [0.9, 1.0, 1.35], arc: [1.0, 1.0, 1.35], reach: [0, 6, 18], knockback: [8, 10, 28], recover: [1, 1, 1.25], ranged: [1, 1, 3] };
const ACTION_PROJECTILE_CAP = 300;
const ACTION_CHARGE_MOVE = 0.6;
const ACTION_HOLD_FX_MS = 110;
const ACTION_HEAVY_HIT_FRAC = 0.1;
const ACTION_CHARGE_TTK = 1.6;
const ACTION_NET_RETURN_CAP = 0.5;
const ACTION_HUD_EASE = 14;
const ACTION_TRAIL_DELAY_MS = 450;
const ACTION_TRAIL_EASE = 5;
const ACTION_PASSIVE_COUNT = 4;
const ACTION_CHAIN_RANGE = 240;
const ACTION_CHAIN_POWER = 0.5;
const ACTION_TELE_S = 0.3;
const ACTION_TELE_RANGE_MAX = 1000;
const ACTION_TELE_RADIUS_MAX = 400;
const ACTION_TELE_LINE = ['bolt', 'beam', 'chain', 'dash'];
const ACTION_TELE_CIRCLE = ['blast', 'rain', 'vortex', 'trap', 'summon'];
const ACTION_TELE_RING = ['nova', 'orbit'];
const ACTION_PALETTE = {
    ink: '#0d0f12', frame: '#3a2414', frameEdge: '#d9b25a', frameInner: '#24160b', text: '#f3e6c8', dim: '#b9a682',
    hp: '#c0392b', hpBack: '#2b1510', qi: '#2f7fc1', qiBack: '#10202e', stamina: '#5f9e4a', staminaBack: '#16240f',
    shield: '#b8b08f', foe: '#9a4a40', ally: '#5b7a96', player: '#9fb59a', boss: '#a2433a', telegraph: 'rgba(150,40,32,',
    cooldown: 'rgba(8,8,10,.72)', gold: '#e0bb62'
};
/* Khung gỗ chạm tối viền vàng dùng chung cho HUD vẽ trên canvas */
function actionRoundRect(g, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
}
function actionWoodFrame(g, x, y, w, h, r = 10) {
    g.save();
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'rgba(92,59,32,.94)');
    grad.addColorStop(0.45, 'rgba(58,36,20,.94)');
    grad.addColorStop(1, 'rgba(36,22,11,.94)');
    g.shadowColor = 'rgba(0,0,0,.5)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 3;
    actionRoundRect(g, x, y, w, h, r);
    g.fillStyle = grad;
    g.fill();
    g.shadowColor = 'transparent';
    g.clip();
    g.strokeStyle = 'rgba(255,220,160,.05)';
    g.lineWidth = 2;
    for (let i = 0; i < h; i += 6) { g.beginPath(); g.moveTo(x, y + i); g.bezierCurveTo(x + w * 0.3, y + i + 3, x + w * 0.7, y + i - 3, x + w, y + i + 1); g.stroke(); }
    g.restore();
    g.save();
    actionRoundRect(g, x + 1, y + 1, w - 2, h - 2, r);
    g.strokeStyle = '#d9b25a';
    g.lineWidth = 2;
    g.stroke();
    actionRoundRect(g, x + 5.5, y + 5.5, w - 11, h - 11, Math.max(2, r - 4));
    g.strokeStyle = 'rgba(217,178,90,.28)';
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = '#f3d27a';
    [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, cy, 2.2, 0, Math.PI * 2); g.fill(); });
    g.restore();
}
const ACTION_FALLBACK_SKILL = { id: '_qi_slash', name: 'Kiếm Khí Trảm', icon: '🗡️', cooldown: 4, qi: 20, power: 1.1 };
const ACTION_MOVE_KEYS = {
    KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};
function actionTouchLayout(W, H) {
    return { stick: { x: 130, y: H - 130, r: 70 }, attack: { x: W - 110, y: H - 120, r: 52 }, dodge: { x: W - 215, y: H - 62, r: 34 }, parry: { x: W - 205, y: H - 190, r: 34 }, relic: { x: W - 300, y: H - 150, r: 30 } };
}
const ACTION_TOUCH = actionTouchLayout(ACTION_W, ACTION_H);

/* Ước lượng số giây hạ một kẻ địch: đòn thường cộng vòng kỹ năng, không cần DOM */
function actionTimeToKill(attacker, foe, opts = {}) {
    const b = ACTION_BALANCE;
    const isEntity = foe && foe.side === 'foe';
    const hp = isEntity ? foe.maxHp : Math.max(1, foe.maxHp || foe.hp || 1) * actionFoeHpScale(foe);
    const atk = attacker.atk || attacker.totalPower || attacker.power || 10;
    const realm = attacker.realmIndex || 0, stage = attacker.realmStage || 0;
    const defender = { realmIndex: foe.realmIndex || 0, realmStage: foe.realmStage || 0 };
    const edge = typeof edgeDamage === 'function' ? edgeDamage({ realmIndex: realm, realmStage: stage }, defender) : 1;
    const counter = attacker.path && foe.path && typeof pathDamageMult === 'function' && typeof DAO_PATHS !== 'undefined'
        && DAO_PATHS[attacker.path] && DAO_PATHS[foe.path] ? pathDamageMult(attacker.path, foe.path) : 1;
    const crit = Math.min(1, attacker.crit || 0);
    const critMult = attacker.critMult || (typeof CRIT_BASE_MULT !== 'undefined' ? CRIT_BASE_MULT : 1.5);
    const hit = power => {
        const raw = atk * power * (attacker.singleBonus || 1) * edge * counter * (1 + crit * (critMult - 1));
        if (typeof computeDamage === 'function') {
            return computeDamage(raw, attacker.elements || [], attacker.rootRank || 0, realm, stage,
                foe.def || 0, foe.elements || [], foe.rootRank || 0, defender.realmIndex, defender.realmStage).final;
        }
        return Math.max(1, raw * raw / Math.max(1, raw + (foe.def || 0)));
    };
    const rate = typeof actionSpeedOf === 'function' ? actionSpeedOf(attacker).rate : 1;
    const ranged = typeof ACTION_RANGED_PATHS !== 'undefined' && ACTION_RANGED_PATHS.includes(attacker.path);
    const grade = typeof actionGradeScale === 'function' ? actionGradeScale(realm) : 1;
    const basicHit = hit(b.basicPower * grade * (ranged ? b.rangedBasicMul : 1));
    const basicDps = basicHit * rate / (b.basicIntervalMs / 1000) * (opts.uptime ?? 1);
    const skills = (attacker.skills || opts.skills || []).map(s => {
        if (s.hold === 'charge') {
            const dmg = hit(Math.min((s.power || 1) * ACTION_CHARGE_TTK, b.skillPowerCap)) * (s.hits || 1);
            const full = typeof ActionSkills !== 'undefined' && ActionSkills.chargeFullSec || 1.2;
            return { dmg, dps: dmg * rate / Math.max(full, s.cooldown || 5) };
        }
        if (s.hold === 'channel') {
            const mul = typeof ActionSkills !== 'undefined' && ActionSkills.channelDps || 1.4;
            const dmg = hit(Math.min(s.power || 1, b.skillPowerCap)) * (s.hits || 1);
            return { dmg, dps: dmg * mul * rate / Math.max(0.5, s.cooldown || 5) };
        }
        const dmg = hit(Math.min(s.power || 1, b.skillPowerCap)) * (s.hits || 1);
        return { dmg, dps: dmg * rate / Math.max(0.5, s.cooldown || 5) };
    });
    const skillDps = skills.reduce((sum, s) => sum + s.dps, 0);
    const dps = Math.max(0.0001, basicDps + skillDps);
    const bestSkill = skills.reduce((m, s) => Math.max(m, s.dmg), 0);
    return {
        seconds: hp / dps, hp, dps, basicHit, basicHits: Math.ceil(hp / Math.max(1, basicHit)),
        skillHits: bestSkill ? Math.ceil(hp / bestSkill) : null
    };
}

/* Tăng tốc ~80ms, dừng ~60ms để không giật */
function actionApproach(e, tvx, tvy, dt, max) {
    const dvx = tvx - e.vx, dvy = tvy - e.vy;
    const d = Math.hypot(dvx, dvy);
    if (d < 0.01) { e.vx = tvx; e.vy = tvy; return; }
    const rate = Math.max(1, max) / (tvx || tvy ? ACTION_ACCEL_S : ACTION_DECEL_S);
    const step = rate * dt;
    if (step >= d) { e.vx = tvx; e.vy = tvy; return; }
    e.vx += dvx / d * step;
    e.vy += dvy / d * step;
}

function actionIsTyping(target) {
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || !!target?.isContentEditable;
}

function actionFmt(v) {
    if (typeof fmtVal === 'function') return fmtVal(Math.max(0, Math.round(v)));
    return String(Math.max(0, Math.round(v)));
}

const ActionArena = {
    instance: true,
    running: false,
    ctx: null,
    W: ACTION_W,
    H: ACTION_H,
    viewW: ACTION_W,
    viewH: ACTION_H,
    top: ACTION_TOP,

    start(opts = {}) {
        if (this.running) return false;
        const player = opts.player || actionPlayerEntity();
        const foes = (opts.foes || []).filter(Boolean).map(f => (f.side ? f : actionFoeEntity(f)));
        const allies = (opts.allies || []).filter(Boolean).map(a => (a.side ? a : actionAllyEntity(a)));
        if (!foes.length) return false;
        this.player = player;
        this.foes = foes;
        this.allies = allies;
        this.projectiles = [];
        this.projPool = [];
        this.hitStopUntil = 0;
        this.areas = [];
        this.floats = [];
        this.onEnd = opts.onEnd || null;
        this.enemy = opts.enemy || foes[0].ref || null;
        this.locId = opts.locId || (typeof state !== 'undefined' ? state.location : null);
        this.endResult = null;
        this.timedOut = false;
        this.endAt = 0;
        this.msg = null;
        this.input = { keys: new Set(), aim: { x: this.W / 2, y: this.H / 2 }, attackHeld: false, queue: [], touch: false, stickId: null, stick: { x: 0, y: 0 }, attackId: null };
        this.hudSlots = [];
        this.placeUnits();
        this.now = actionNow();
        this.last = this.now;
        this.acc = 0;
        this.startAt = this.now;
        this.stub = { running: true, action: true, pvp: false, timer: null, player, allies: [player, ...allies], foes };
        if (typeof window !== 'undefined') window.__boardBattle = this.stub;
        this.ctx = this.makeCtx();
        this.running = true;
        this.buildDom();
        if (typeof sceneState !== 'undefined' && sceneState.keys) { sceneState.keys.clear(); sceneState.tx = null; sceneState.ty = null; }
        if (typeof ActionFx !== 'undefined' && typeof ActionFx.reset === 'function') ActionFx.reset();
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.beginBattle === 'function') ActionSkills.beginBattle(this.ctx);
        if (typeof coopBroadcastArena === 'function') { try { coopBroadcastArena(this.stub); } catch (err) { console.warn(err); } }
        this.raf = requestAnimationFrame(() => this.frame());
        return true;
    },

    placeUnits() {
        const p = this.player;
        Object.assign(p, { x: 260, y: ACTION_H / 2 + 40, facing: 0 });
        this.allies.forEach((a, i) => Object.assign(a, { x: 190 - (i % 2) * 40, y: ACTION_H / 2 - 40 + i * 70 }));
        const cols = Math.max(1, Math.ceil(this.foes.length / 3));
        this.foes.forEach((f, i) => {
            const col = Math.floor(i / 3), row = i % 3;
            const rows = Math.min(3, this.foes.length - col * 3);
            Object.assign(f, {
                x: f.boss ? ACTION_W - 300 : ACTION_W - 220 - col * 110 + (cols > 1 ? 0 : 20),
                y: ACTION_H / 2 + 40 + (row - (rows - 1) / 2) * 120, facing: Math.PI
            });
        });
    },

    /* ---------- ngữ cảnh cho kỹ năng và hiệu ứng ---------- */
    makeCtx() {
        const A = this;
        const fx = typeof ActionFx !== 'undefined' ? ActionFx : {
            spawn() { }, shake() { }, applyShake() { },
            number(x, y, value, kind) { A.pushFloat(x, y, value, kind); }
        };
        return {
            now: this.now, nowMs: this.now, dt: 0, player: this.player, foes: [], allies: [], allFoes: this.foes, allAllies: this.allies,
            aim: this.input.aim, fx, W: this.W, H: this.H, arena: this,
            spawnProjectile: o => A.spawnProjectile(o),
            spawnArea: o => A.spawnArea(o),
            dealDamage: (s, t, power, o) => A.dealDamage(s, t, power, o),
            heal: (t, amount) => A.heal(t, amount),
            addStatus: (t, st) => actionAddStatus(t, st, A.now),
            setAction: (e, name, ms) => A.setAction(e, name, ms),
            opponentsOf: e => A.opponentsOf(e),
            alliesOf: e => A.alliesOf(e),
            nearestFoe: (x, y) => actionNearest({ x, y }, A.livingFoes()),
            entities: () => [A.player, ...A.allies, ...A.foes],
            stagger: (e, ms) => A.stagger(e, ms),
            kill: e => A.kill(e),
            say: text => A.say(text),
            emitPassive: evt => A.emitLocal(Object.assign({ kind: 'passive' }, evt, { def: A.netDef(evt.def) }))
        };
    },

    livingFoes() { return this.foes.filter(f => f.state !== 'dead'); },
    livingFriends() { return [this.player, ...this.allies].filter(f => f.state !== 'dead'); },
    opponentsOf(e) { return (e.side === 'foe' ? this.livingFriends() : this.livingFoes()); },
    alliesOf(e) { return (e.side === 'foe' ? this.livingFoes() : this.livingFriends()); },
    sideOpponents(side) { return side === 'foe' ? this.livingFriends() : this.livingFoes(); },

    setAction(e, name, ms, castType = null) {
        e.castType = name === 'cast' ? castType || (e.anim?.name === 'cast' ? e.anim.type : null) || null : null;
        e.lockState = name === 'windup' ? 'attack' : name;
        e.lockUntil = this.now + ms;
        e.state = e.lockState;
        e.anim = { name, t: 0, type: e.castType };
    },

    /* ---------- PvP thật: sự kiện gửi đi và phát lại từ máy bên kia ---------- */
    emitLocal(evt) {
        if (this !== ActionArena || typeof this.onLocalEvent !== 'function' || !this.foes?.some(f => f.remote)) return;
        try { this.onLocalEvent(Object.assign({ t: this.now }, evt)); } catch (err) { console.warn(err); }
    },

    localState() {
        const p = this.player;
        if (!p) return null;
        return {
            x: p.x, y: p.y, facing: p.facing, state: p.state, castType: p.castType || null, hp: p.hp, maxHp: p.maxHp,
            qi: p.qi, stamina: p.stamina, shield: p.shield, dodgeUntil: p.dodgeUntil, parryUntil: p.parryUntil, t: actionNow()
        };
    },

    replayRemoteEvent(e, evt) {
        if (!this.running || !e || !evt || e.state === 'dead') return false;
        const aim = evt.aim && Number.isFinite(evt.aim.x) ? { x: evt.aim.x, y: evt.aim.y } : { x: e.x + Math.cos(e.facing) * 100, y: e.y + Math.sin(e.facing) * 100 };
        e.facing = actionAngle(e, aim);
        this.remoteTelegraph(e, evt, aim);
        if (evt.kind === 'basic') { this.basicAttack(e, Number.isFinite(evt.angle) ? evt.angle : e.facing, !!evt.ranged, evt.combo || 0); return true; }
        if (evt.kind === 'dodge') {
            this.stopFoeHold(e);
            e.dodgeUntil = this.now + ACTION_DODGE_MS;
            this.ctx.fx.spawn?.('dodge', e.x, e.y, { angle: e.facing });
            return true;
        }
        if (evt.kind === 'parry') { e.parryUntil = this.now + ACTION_PARRY_MS; this.stopFoeHold(e); return true; }
        if (typeof ActionSkills === 'undefined') return false;
        const ctx = Object.assign({}, this.ctx, { aim, player: this.ctx.player });
        if (evt.kind === 'chargeStart') {
            e.castHold = 'charge';
            e.chargeStart = this.now;
            e.chargeDur = (ActionSkills.chargeFullSec || 1.2) * 1000;
            e.chargeK = 0;
            return true;
        }
        if (evt.kind === 'chargeCancel') { this.stopFoeHold(e); return true; }
        if (evt.kind === 'chargeRelease') {
            this.stopFoeHold(e);
            e.cooldowns = {};
            let ok = false;
            try { ok = typeof ActionSkills.castDefCharged === 'function' && ActionSkills.castDefCharged(e, evt.def, aim, ctx, evt.seed, evt.chargeK); } catch (err) { console.warn(err); }
            if (ok) this.setAction(e, 'cast', 300, evt.def?.type || null);
            return !!ok;
        }
        if (evt.kind === 'channelStart') {
            const dist = Math.max(40, Math.hypot(aim.x - e.x, aim.y - e.y));
            const aimFn = () => ({ x: e.x + Math.cos(e.facing) * dist, y: e.y + Math.sin(e.facing) * dist });
            let ok = false;
            try { ok = typeof ActionSkills.channelDef === 'function' && ActionSkills.channelDef(e, evt.def, aimFn, ctx, { seed: evt.seed }); } catch (err) { console.warn(err); }
            return !!ok;
        }
        if (evt.kind === 'channelStop') { this.stopFoeHold(e); return true; }
        if (evt.kind === 'passive') {
            let ok = false;
            this.replayingPassive = true;
            try { ok = typeof ActionSkills.passiveDef === 'function' && ActionSkills.passiveDef(e, evt.def, ctx, evt.seed); } catch (err) { console.warn(err); } finally { this.replayingPassive = false; }
            return !!ok;
        }
        if (evt.kind === 'leech' || evt.kind === 'reflect') {
            const p = this.player;
            const amount = Math.max(0, Math.min(Number(evt.amount) || 0, (p?.maxHp || 0) * ACTION_NET_RETURN_CAP));
            if (!p || p.state === 'dead' || !amount) return false;
            if (evt.kind === 'leech') this.heal(p, amount, true);
            else this.applyRaw(p, amount, 'dot');
            return true;
        }
        if (evt.kind !== 'cast' && evt.kind !== 'relic') return false;
        e.cooldowns = {};
        let ok = false;
        try {
            if (evt.def && typeof ActionSkills.castDef === 'function') ok = ActionSkills.castDef(e, evt.def, aim, ctx, evt.seed);
            else if (evt.template && typeof ActionSkills.castFor === 'function') ok = ActionSkills.castFor(e, evt.template, aim, ctx);
        } catch (err) { console.warn(err); }
        if (ok) this.setAction(e, 'cast', 320, evt.def?.type || null);
        return !!ok;
    },

    /* PvP: đòn của đối thủ hiện vùng cảnh báo đỏ theo dạng chiêu, như boss */
    remoteTelegraph(e, evt, aim) {
        const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
        const angle = actionAngle(e, aim);
        const base = { x: e.x, y: e.y, delay: ACTION_TELE_S, duration: 0.05 };
        let o = null;
        if (evt.kind === 'basic') {
            o = evt.ranged ? { shape: 'line', angle, length: 560, width: 12, radius: 10 }
                : { shape: 'cone', angle, radius: e.r + ACTION_MELEE_REACH, arc: 1.7, follow: e };
        } else if (evt.kind === 'cast' || evt.kind === 'relic') {
            const map = typeof ACTION_SKILL_MAP !== 'undefined' ? ACTION_SKILL_MAP : {};
            const t = map[evt.def?.template] || map[evt.template] || null;
            if (!t) return;
            const p = Object.assign({}, t.params || {}, evt.def && typeof evt.def.params === 'object' ? evt.def.params : {});
            const range = num(p.range ?? p.distance, 60, ACTION_TELE_RANGE_MAX, 480);
            const radius = num(p.radius, 20, ACTION_TELE_RADIUS_MAX, 80);
            if (ACTION_TELE_LINE.includes(t.type)) o = { shape: 'line', angle, length: range, width: num(p.width, 16, 120, Math.max(16, radius * 2)), radius: 12 };
            else if (t.type === 'fan' || t.type === 'swarm' || t.type === 'wave') o = { shape: 'cone', angle, radius: Math.min(range, 520), arc: num(p.spread, 0.3, Math.PI * 2, 0.9) + 0.2, follow: e };
            else if (ACTION_TELE_CIRCLE.includes(t.type)) {
                const d = Math.min(actionDist(e, aim), range);
                o = { shape: 'circle', x: e.x + Math.cos(angle) * d, y: e.y + Math.sin(angle) * d, radius };
            } else if (ACTION_TELE_RING.includes(t.type)) o = { shape: 'circle', radius: num(p.radius ?? p.orbitR, 40, ACTION_TELE_RADIUS_MAX, 150), follow: e };
        }
        if (!o) return;
        actionTelegraph(this.ctx, e, Object.assign(base, o));
    },

    /* Đạn có trần ACTION_PROJECTILE_CAP: đầy thì bỏ viên cũ nhất. Tái dùng đối tượng chỉ khi ActionFx báo an toàn (bộ nhớ vệt theo pid) */
    spawnProjectile(o) {
        const owner = o.owner || this.player;
        const angle = o.angle ?? 0;
        const speed = o.speed ?? 500;
        if (this.projectiles.length >= ACTION_PROJECTILE_CAP) {
            const old = this.projectiles.shift();
            old.dead = true;
            this.recycleProjectile(old);
        }
        const pool = this.projPool && typeof ActionFx !== 'undefined' && ActionFx.projectilePoolSafe ? this.projPool : null;
        const reuse = pool && pool.length ? pool.pop() : null;
        let hit = new Set();
        if (reuse) {
            if (reuse.hit instanceof Set) { hit = reuse.hit; hit.clear(); }
            for (const k in reuse) reuse[k] = undefined;
        }
        this.projSeq = (this.projSeq || 0) + 1;
        const p = Object.assign(reuse || {}, { pierce: 0, range: 600, radius: 8, power: 1, fx: actionFxId('qi', 'sword') }, o, {
            owner, side: owner.side === 'foe' ? 'foe' : 'player', x: o.x ?? owner.x, y: o.y ?? owner.y, angle, speed,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, traveled: 0, hit, born: this.now, t: 0, dead: false,
            element: o.element || owner.elements?.[0] || null, pid: this.projSeq
        });
        p.px = p.x;
        p.py = p.y;
        this.projectiles.push(p);
        return p;
    },

    recycleProjectile(p) {
        if (this.projPool && this.projPool.length < ACTION_PROJECTILE_CAP) this.projPool.push(p);
    },

    hitStop(ms) {
        const real = actionNow();
        if (real < (this.hitStopUntil || 0) + ACTION_HITSTOP_GAP_MS) return;
        this.hitStopUntil = real + ms;
    },

    /* Vẽ nội suy giữa hai bước mô phỏng cố định */
    lerpList() {
        return [this.player, ...this.allies, ...this.foes, ...this.projectiles];
    },

    capturePrev() {
        for (const e of this.lerpList()) { if (e) { e.px = e.x; e.py = e.y; } }
    },

    lerpDraw(alpha) {
        const list = this.lerpList().filter(Boolean);
        for (const e of list) {
            e.rx = e.x;
            e.ry = e.y;
            if (e.px == null || e.remote || Math.abs(e.x - e.px) + Math.abs(e.y - e.py) > ACTION_LERP_SNAP) continue;
            e.x = e.px + (e.x - e.px) * alpha;
            e.y = e.py + (e.y - e.py) * alpha;
        }
        try { this.draw(); } catch (err) { console.warn(err); }
        for (const e of list) { e.x = e.rx; e.y = e.ry; }
    },

    spawnArea(o) {
        const owner = o.owner || this.player;
        const a = Object.assign({ radius: 80, delay: 0, duration: 0.3, power: 1, tick: 0, shape: 'circle', fx: actionFxId('explo', 'burst') }, o, {
            owner, side: owner.side === 'foe' ? 'foe' : 'player', x: o.x ?? owner.x, y: o.y ?? owner.y,
            born: this.now, t: 0, progress: 0, active: false, activeAt: 0, nextTick: 0, dead: false,
            element: o.element || owner.elements?.[0] || null
        });
        if (a.side === 'foe' && a.delay > 0 && o.telegraph !== false) a.telegraph = true;
        this.areas.push(a);
        return a;
    },

    /* ---------- sát thương ---------- */
    dealDamage(source, target, power, opts = {}) {
        if (!source || !target || target.state === 'dead' || !(power > 0)) return 0;
        const now = this.now;
        const fx = this.ctx.fx;
        if (now < target.dodgeUntil || now < target.invulnUntil) {
            fx.number?.(target.x, target.y - target.r - 10, 'Né', 'miss');
            return 0;
        }
        if (opts.parryable && now < target.parryUntil) {
            fx.spawn?.('parry', target.x, target.y, { element: target.elements?.[0] });
            fx.number?.(target.x, target.y - target.r - 10, 'Đỡ!', 'parry');
            if (opts.melee && source.state !== 'dead') this.stagger(source, ACTION_STAGGER_MS);
            return 0;
        }
        if (!opts.noDodge && typeof edgeDodge === 'function' && Math.random() < edgeDodge(target, source)) {
            fx.number?.(target.x, target.y - target.r - 10, 'Né', 'miss');
            return 0;
        }
        const capped = opts.basic || opts.flat ? power : Math.min(power, ACTION_BALANCE.skillPowerCap);
        const dmgType = typeof DMG_TYPES !== 'undefined' && DMG_TYPES[opts.dmgType] ? opts.dmgType : (source.dmgType || 'phys');
        const crit = !!opts.forceCrit || (!opts.noCrit && Math.random() < (typeof edgeCrit === 'function' ? edgeCrit(source, target) : source.crit || 0));
        const critMult = typeof edgeCritMult === 'function' ? edgeCritMult(source, target) : source.critMult || 1.5;
        const counter = source.path && target.path && typeof pathDamageMult === 'function' && typeof DAO_PATHS !== 'undefined'
            && DAO_PATHS[source.path] && DAO_PATHS[target.path] ? pathDamageMult(source.path, target.path) : 1;
        const edge = typeof edgeDamage === 'function' ? edgeDamage(source, target) : 1;
        const elemMod = this.elementMod(source, target, opts);
        const reach = opts.aoe ? source.aoeBonus || 1 : source.singleBonus || 1;
        const buff = 1 + actionStatusValue(source, 'buffAtk', now);
        const grade = opts.basic && !opts.flat && source.side !== 'foe' && typeof actionGradeScale === 'function' ? actionGradeScale(source.realmIndex || 0) : 1;
        const amp = typeof damageTypeAmp === 'function' ? damageTypeAmp(source, dmgType) : 1;
        const base = (opts.flat ? 1 : source.atk) * capped * grade * (source.dmgScale || 1) * buff * counter * edge * elemMod * reach * amp * (crit ? critMult : 1);
        const armor = typeof effectiveDefense === 'function' ? effectiveDefense(target, source, dmgType) : (target.def || 0);
        const mitigated = defVal => (typeof computeDamage === 'function'
            ? computeDamage(base, source.elements || [], source.rootRank || 0, source.realmIndex || 0, source.realmStage || 0,
                defVal, target.elements || [], target.rootRank || 0, target.realmIndex || 0, target.realmStage || 0).final
            : Math.max(1, Math.floor(base * base / Math.max(1, base + defVal))));
        let dmg = mitigated(armor);
        const pure = Math.min(1, source.trueDmg || 0);
        if (pure > 0) dmg = dmg * (1 - pure) + mitigated(0) * pure;
        dmg *= 1 + actionStatusValue(target, 'vulnerable', now);
        dmg *= 1 - Math.min(0.9, target.dmgReduce || 0);
        if (target.guardProc > 0 && Math.random() < target.guardProc) {
            dmg *= 0.5;
            fx.number?.(target.x, target.y - target.r - 24, 'Kim Cương', 'parry');
        }
        if (target.remote) {
            fx.number?.(target.x + (Math.random() - 0.5) * 16, target.y - target.r - 14, Math.max(0, Math.floor(dmg)), crit ? 'crit' : 'dmg');
            fx.spawn?.('hit', target.x, target.y - target.r * 0.6, { element: opts.element || source.elements?.[0], crit, power: capped });
            target.hitAt = now;
            return 0;
        }
        const dealt = this.applyRaw(target, dmg, crit ? 'crit' : null);
        const thorns = actionStatusValue(target, 'thorns', now);
        if (dealt > 0 && thorns > 0 && source !== target && source.state !== 'dead') {
            if (source.remote) this.emitLocal({ kind: 'reflect', amount: dealt * thorns });
            else this.applyRaw(source, dealt * thorns, 'dot');
        }
        if (dealt > 0 && source.lifesteal && source.state !== 'dead') {
            const leech = typeof edgeLeech === 'function' ? edgeLeech(source, target, source.lifesteal) : source.lifesteal;
            this.heal(source, dealt * leech, true);
        }
        fx.spawn?.('hit', target.x, target.y - target.r * 0.6, { element: opts.element || source.elements?.[0], crit, power: capped });
        const heavy = crit || opts.finisher || (!opts.basic && capped >= ACTION_HEAVY_POWER);
        if (dealt > 0 && heavy && (source === this.player || target === this.player)) this.hitStop(crit ? ACTION_HITSTOP_MS.crit : ACTION_HITSTOP_MS.heavy);
        if (dealt > 0 && heavy && source === this.player) {
            fx.shake?.(crit ? 3 : 2);
            fx.spawn?.('splash', target.x, target.y, { radius: 12 + Math.min(10, capped * 2) });
        }
        if (opts.knockback && target.state !== 'dead' && !target.boss) {
            const a = actionAngle(source, target);
            const nx = target.x + Math.cos(a) * opts.knockback, ny = target.y + Math.sin(a) * opts.knockback;
            if (!this.blocked || !this.blocked(nx, ny, target.r)) { target.x = nx; target.y = ny; }
        }
        if (opts.status && target.state !== 'dead') actionAddStatus(target, opts.status, now);
        if (target.state === 'dead' && source.killRefund > 0) this.refundCooldowns(source, source.killRefund);
        if (dealt > 0 && source.chainHit > 0 && !opts.chained && Math.random() < source.chainHit) this.chainHit(source, target, power, opts);
        return dealt;
    },

/* Chiêu nhiều hệ: hệ chính nặng một nửa, các hệ còn lại chia đều nửa kia, mỗi hệ tự tính khắc/sinh với linh căn mục tiêu */
    elementMod(source, target, opts) {
        if (typeof calcLinhBaoElementMod !== 'function') return 1;
        const els = Array.isArray(opts.elements) && opts.elements.length ? opts.elements : (opts.element ? [opts.element] : []);
        if (!els.length) return 1;
        if (els.length === 1) return calcLinhBaoElementMod(source, target, els[0]);
        const rest = ACTION_ELEMENT_MAIN_SHARE / (els.length - 1);
        return els.reduce((sum, el, i) => sum + calcLinhBaoElementMod(source, target, el) * (i === 0 ? 1 - ACTION_ELEMENT_MAIN_SHARE : rest), 0);
    },

    /* Hư Vô liên kích: đòn trúng nảy sang kẻ địch gần nhất với nửa lực */
    chainHit(source, from, power, opts) {
        let best = null, bestD = ACTION_CHAIN_RANGE;
        for (const t of this.opponentsOf(source)) {
            if (t === from || t.state === 'dead') continue;
            const d = actionDist(from, t);
            if (d < bestD) { best = t; bestD = d; }
        }
        if (!best) return 0;
        this.ctx.fx.spawn?.('hit', best.x, best.y - best.r * 0.6, { element: opts.element || source.elements?.[0] });
        return this.dealDamage(source, best, power * ACTION_CHAIN_POWER, Object.assign({}, opts, { chained: true, knockback: 0, status: null }));
    },

    /* Hư Vô hoàn hồi chiêu: hạ địch thì mọi kỹ năng đang hồi rút ngắn một phần tổng thời gian hồi */
    refundCooldowns(unit, share) {
        const cds = unit.cooldowns || {};
        Object.keys(cds).forEach(k => {
            if (!k.startsWith('skill:') || k.endsWith(':total')) return;
            const total = cds[k + ':total'] || 0;
            if (total > 0) cds[k] -= total * share;
        });
    },

    applyRaw(target, amount, kind = null) {
        if (!target || target.state === 'dead' || target.remote) return 0;
        let dmg = Math.max(0, Math.floor(amount));
        if (target.shield > 0) {
            const absorbed = Math.min(target.shield, dmg);
            target.shield -= absorbed;
            dmg -= absorbed;
        }
        target.hp = Math.max(0, target.hp - dmg);
        target.hitAt = this.now;
        const shown = kind || (target.side === 'foe' ? 'dmg' : 'hurt');
        if (dmg > 0 || amount > 0) this.ctx.fx.number?.(target.x + (Math.random() - 0.5) * 16, target.y - target.r - 14, dmg, shown);
        if (target === this.player && dmg > 0) this.ctx.fx.shake?.(Math.min(8, 2 + dmg / Math.max(1, target.maxHp) * 40));
        if (target === this.player && target.charge && dmg >= target.maxHp * ACTION_HEAVY_HIT_FRAC) this.cancelHold('Bị trọng kích, tụ lực tan biến');
        if (target.hp <= 0 && target === this.player && typeof ActionSkills !== 'undefined' && typeof ActionSkills.relicSave === 'function' && ActionSkills.relicSave(target, this.ctx)) return dmg;
        if (target.hp <= 0) this.kill(target);
        return dmg;
    },

    heal(target, amount, quiet = false) {
        if (target && target.remote && !this.replayingPassive && amount > 0 && target.state !== 'dead') this.emitLocal({ kind: 'leech', amount });
        if (!target || target.state === 'dead' || target.remote || !(amount > 0)) return 0;
        const before = target.hp;
        target.hp = Math.min(target.maxHp, target.hp + amount);
        const gained = target.hp - before;
        if (!quiet && gained >= 1) this.ctx.fx.number?.(target.x, target.y - target.r - 14, Math.round(gained), 'heal');
        return gained;
    },

    stagger(e, ms) {
        if (!e || e.state === 'dead') return;
        e.staggerUntil = Math.max(e.staggerUntil, this.now + ms);
        e.dash = null;
        if (e === this.player) this.cancelHold();
        else this.stopFoeHold(e);
        if (e.brain) { e.brain.queue = []; e.brain.until = e.staggerUntil; }
        e.lockUntil = 0;
        e.anim = { name: 'stagger', t: 0 };
        e.state = 'stagger';
        this.cancelVisuals(e);
    },

    kill(e) {
        if (e.state === 'dead') return;
        if (e === this.player) this.cancelHold();
        else if (e.castHold) this.stopFoeHold(e);
        e.hp = 0;
        e.state = 'dead';
        e.deadAt = this.now;
        e.anim = { name: 'dead', t: 0 };
        e.dash = null;
        e.vx = e.vy = 0;
        if (e.brain) e.brain.queue = [];
        this.cancelVisuals(e);
        this.ctx.fx.spawn?.('death', e.x, e.y, { element: e.elements?.[0], boss: e.boss });
        if (e.boss) this.ctx.fx.shake?.(10);
    },

    cancelVisuals(e) {
        this.areas.forEach(a => { if (a.owner === e && a.visual) a.dead = true; });
    },

    /* ---------- vòng lặp ---------- */
    frame() {
        if (!this.running) return;
        if (this.stub && this.stub.running === false) { this.close(); return; }
        const real = actionNow();
        if (real < (this.hitStopUntil || 0)) {
            this.last = real;
            this.lerpDraw(Math.min(1, this.acc / ACTION_STEP_MS));
            this.raf = requestAnimationFrame(() => this.frame());
            return;
        }
        this.acc += real - this.last;
        this.last = real;
        let steps = 0;
        while (this.acc >= ACTION_STEP_MS && steps < ACTION_MAX_STEPS) {
            this.capturePrev();
            this.now += ACTION_STEP_MS;
            this.step(this.now, ACTION_STEP_MS / 1000);
            this.acc -= ACTION_STEP_MS;
            steps++;
            if (!this.running) return;
        }
        if (steps >= ACTION_MAX_STEPS) { this.acc = 0; this.now = Math.max(this.now, real); }
        this.lerpDraw(Math.min(1, this.acc / ACTION_STEP_MS));
        this.raf = requestAnimationFrame(() => this.frame());
    },

    step(now, dt) {
        const ctx = this.ctx;
        ctx.now = now;
        ctx.nowMs = now;
        ctx.dt = dt;
        ctx.foes = this.livingFoes();
        ctx.allies = this.allies.filter(a => a.state !== 'dead');
        const everyone = [this.player, ...this.allies, ...this.foes];
        everyone.forEach(e => { if (e.state !== 'dead' && e.hp <= 0) this.kill(e); });

        this.playerStep(now, dt);
        for (const e of everyone) {
            if (e.state === 'dead') continue;
            e.speed = actionSpeedOf(e, now);
            if (e === this.player) continue;
            if (e.castHold === 'charge' && e.chargeDur) e.chargeK = Math.min(1, (now - e.chargeStart) / e.chargeDur);
            if (e.remote) { actionRemoteTick(e); continue; }
            const blocked = now < e.staggerUntil || now < e.stunUntil;
            if (blocked) { e.vx = 0; e.vy = 0; continue; }
            try {
                if (e.side === 'foe') { if (!e.idleWander) actionFoeThink(ctx, e, dt, now); }
                else actionAllyThink(ctx, e, dt, now);
            } catch (err) { console.warn(err); }
        }
        for (const e of everyone) {
            if (!e.brain || e.state === 'dead' || !e.brain.queue.length) continue;
            const due = e.brain.queue.filter(q => q.at <= now);
            if (!due.length) continue;
            e.brain.queue = e.brain.queue.filter(q => q.at > now);
            for (const q of due) { try { q.fn(); } catch (err) { console.warn(err); } }
        }
        const hooks = { raw: (e, amount) => this.applyRaw(e, amount, 'dot'), heal: (e, amount, quiet) => this.heal(e, amount, quiet) };
        for (const e of everyone) {
            actionTickStatuses(e, dt, now, hooks);
            this.moveEntity(e, now, dt);
            this.deriveState(e, now);
            e.anim.t += dt;
        }
        this.separate(everyone);
        this.updateProjectiles(now, dt);
        this.updateAreas(now, dt);
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.tickPassives === 'function' && this.player.state !== 'dead' && !this.endResult) {
            try { ActionSkills.tickPassives(dt, ctx); } catch (err) { console.warn(err); }
        }
        if (typeof ActionFx !== 'undefined' && typeof ActionFx.update === 'function') ActionFx.update(dt, now);
        this.regenResources(now, dt);
        this.floats = this.floats.filter(f => now - f.born < ACTION_FLOAT_MS);
        if (this.stub && typeof coopBattleTick === 'function') { try { coopBattleTick(this.stub); } catch (err) { console.warn(err); } }
        this.checkEnd(now);
    },

    moveEntity(e, now, dt) {
        if (e.state === 'dead' || e.remote) return;
        if (e.dash) {
            if (now >= e.dash.until) { e.dash = null; e.vx = 0; e.vy = 0; }
            else {
                e.vx = e.dash.vx;
                e.vy = e.dash.vy;
                if (e.dash.power) {
                    for (const t of this.opponentsOf(e)) {
                        if (e.dash.hit.has(t.id) || !actionBodyHit(t, e.x, e.y, e.r + 6)) continue;
                        e.dash.hit.add(t.id);
                        this.dealDamage(e, t, e.dash.power, { melee: true, parryable: true, element: e.elements?.[0], knockback: 40 });
                        if (!e.dash) break;
                    }
                }
            }
        } else if (now < e.staggerUntil || now < e.stunUntil) {
            e.vx = 0; e.vy = 0;
        }
        let nx = Math.max(e.r + ACTION_EDGE, Math.min(this.W - e.r - ACTION_EDGE, e.x + e.vx * dt));
        let ny = Math.max(e.r + this.top, Math.min(this.H - e.r - ACTION_EDGE, e.y + e.vy * dt));
        if (this.blocked) {
            if (this.blocked(nx, e.y, e.r)) nx = e.x;
            if (this.blocked(nx, ny, e.r)) ny = e.y;
        }
        e.x = nx;
        e.y = ny;
        e.flip = Math.cos(e.facing) < 0 ? -1 : 1;
    },

    deriveState(e, now) {
        let s;
        if (e.state === 'dead') return;
        if (e.remote) {
            s = e.netState || 'idle';
            if (s !== e.state) { e.state = s; e.anim = { name: s, t: 0, type: e.castType }; }
            return;
        }
        if (now < e.staggerUntil || now < e.stunUntil) s = 'stagger';
        else if (now < e.dodgeUntil) s = 'dodge';
        else if (now < e.parryUntil) s = 'parry';
        else if (now < e.lockUntil) s = e.lockState || 'attack';
        else if (e.flying) s = e.flyState || 'fly_sword';
        else s = Math.hypot(e.vx, e.vy) > 8 ? (e.isPlayer || e.remote ? 'run' : 'walk') : 'idle';
        if (s === e.state) return;
        e.state = s;
        if (s === 'move' || s === 'idle' || e.anim.name !== s) e.anim = { name: s, t: 0 };
    },

    separate(list) {
        const alive = list.filter(e => e.state !== 'dead');
        for (let i = 0; i < alive.length; i++) {
            for (let j = i + 1; j < alive.length; j++) {
                const a = alive[i], b = alive[j];
                const dx = b.x - a.x, dy = b.y - a.y;
                const d = Math.hypot(dx, dy) || 0.01;
                const overlap = a.r + b.r - d;
                if (overlap <= 0) continue;
                const wa = a.remote ? 0 : b.remote ? 1 : a.boss ? 0.15 : b.boss ? 0.85 : 0.5;
                a.x -= dx / d * overlap * wa;
                a.y -= dy / d * overlap * wa;
                b.x += dx / d * overlap * (1 - wa);
                b.y += dy / d * overlap * (1 - wa);
            }
        }
    },

    updateProjectiles(now, dt) {
        this.updateLongPress();
        this.resolveClashes(now);
        const opp = { foe: this.livingFriends(), player: this.livingFoes() };
        for (const p of this.projectiles) {
            if (p.dead) continue;
            p.t = (now - p.born) / 1000;
            if (p.homing) {
                const target = actionNearest(p, opp[p.side] || []);
                if (target) {
                    const want = actionAngle(p, target);
                    let diff = want - p.angle;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    p.angle += Math.max(-p.homing * dt, Math.min(p.homing * dt, diff));
                    p.vx = Math.cos(p.angle) * p.speed;
                    p.vy = Math.sin(p.angle) * p.speed;
                }
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.traveled += p.speed * dt;
            if (p.traveled > p.range || p.x < -40 || p.y < -40 || p.x > this.W + 40 || p.y > this.H + 40) { p.dead = true; continue; }
            for (const t of opp[p.side] || []) {
                if (t.state === 'dead' || p.hit.has(t.id) || !actionBodyHit(t, p.x, p.y, p.radius)) continue;
                if (now < t.dodgeUntil || now < t.invulnUntil) continue;
                if (now < t.parryUntil && !p.noParry) { this.reflect(p, t); break; }
                p.hit.add(t.id);
                if (p.power > 0) this.dealDamage(p.owner, t, p.power, { element: p.element, projectile: true, status: p.status, knockback: p.knockback, aoe: p.aoe, basic: p.basic });
                if (typeof p.onHit === 'function') { try { p.onHit(t, p, this.ctx); } catch (err) { console.warn(err); } }
                if (p.pierce-- <= 0) { p.dead = true; break; }
            }
        }
        let j = 0;
        for (const p of this.projectiles) {
            if (p.dead) this.recycleProjectile(p);
            else this.projectiles[j++] = p;
        }
        this.projectiles.length = j;
    },

    /* Khắc chế ngũ hành giữa chiêu hai phe: lưới ô vuông để vài trăm viên đạn vẫn rẻ.
       PvP: mỗi máy tự xử lý va chạm giữa đạn của mình và đạn phát lại của đối thủ; sát thương chỉ rơi vào người chơi ở máy đó */
    resolveClashes(now) {
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.clash !== 'function') return;
        const cell = ACTION_CLASH_CELL;
        const grid = new Map();
        const key = (cx, cy) => cx * 73856093 ^ cy * 19349663;
        const clashable = p => !p.dead && p.skill && !p.orbit && !p.basic;
        for (const p of this.projectiles) {
            if (!clashable(p) || p.side !== 'foe') continue;
            const k = key(Math.floor(p.x / cell), Math.floor(p.y / cell));
            if (!grid.has(k)) grid.set(k, []);
            grid.get(k).push(p);
        }
        for (const a of this.projectiles) {
            if (!clashable(a) || a.side !== 'player') continue;
            const cx = Math.floor(a.x / cell), cy = Math.floor(a.y / cell);
            for (let dx = -1; dx <= 1 && !a.dead; dx++) for (let dy = -1; dy <= 1 && !a.dead; dy++) {
                for (const b of grid.get(key(cx + dx, cy + dy)) || []) {
                    if (b.dead || a.dead || actionDist(a, b) > a.radius + b.radius + ACTION_CLASH_PAD) continue;
                    this.applyClash(a, b, (a.x + b.x) / 2, (a.y + b.y) / 2);
                }
            }
        }
        const zones = this.areas.filter(z => !z.dead && z.side === 'foe' && z.telegraph && !z.active && !z.clashed);
        if (!zones.length) return;
        for (const z of this.areas) {
            if (z.dead || z.side !== 'player' || z.follow || z.clashUsed || (z.radius || 0) < ACTION_CLASH_AREA_MIN) continue;
            for (const t of zones) {
                if (t.dead || t.clashed || actionDist(z, t) > (z.radius + t.radius) * ACTION_CLASH_AREA_OVERLAP) continue;
                t.clashed = true;
                z.clashUsed = true;
                this.applyClash(z, t, t.x, t.y, true);
                break;
            }
        }
    },

    applyClash(a, b, x, y, zone = false) {
        const els = o => (Array.isArray(o.elements) && o.elements.length ? o.elements : (o.element ? [o.element] : []));
        const r = ActionSkills.clash({ elements: els(a), bossUlt: a.bossUlt }, { elements: els(b), bossUlt: b.bossUlt });
        if (r.kind === 'pass') return;
        const apply = (o, res) => {
            if (res.cancel) {
                o.dead = true;
                if (zone) o.dispelled = true;
            } else if (res.mul < 1) {
                o.powerMul = (o.powerMul || 1) * res.mul;
                if (o.power > 0) o.power *= res.mul;
                if (zone) o.clashMul = (o.clashMul == null ? 1 : o.clashMul) * res.mul;
            }
            if (res.empower > 0 && o.owner && typeof ActionSkills.empower === 'function') ActionSkills.empower(o.owner, res.empower);
        };
        apply(a, r.a);
        apply(b, r.b);
        const fx = this.ctx.fx;
        fx.spawn?.(r.kind === 'sinh' ? 'heal' : 'parry', x, y, { element: els(a)[0], elements: [...els(a), ...els(b)], clash: r.kind });
        fx.number?.(x, y - 18, r.text, 'combo');
        fx.shake?.(r.kind === 'khac' || r.kind === 'tie' ? 3 : 1.5);
    },

    reflect(p, by) {
        const source = p.owner;
        this.ctx.fx.spawn?.('parry', by.x, by.y, { element: by.elements?.[0] });
        this.ctx.fx.number?.(by.x, by.y - by.r - 10, 'Phản!', 'parry');
        p.owner = by;
        p.side = by.side === 'foe' ? 'foe' : 'player';
        p.angle = source && source.state !== 'dead' ? actionAngle(by, source) : p.angle + Math.PI;
        p.vx = Math.cos(p.angle) * p.speed * 1.2;
        p.vy = Math.sin(p.angle) * p.speed * 1.2;
        p.traveled = 0;
        p.hit = new Set([by.id]);
        p.reflected = true;
        p.noParry = true;
    },

    areaTargets(a) {
        const list = a.allies ? (a.side === 'foe' ? this.livingFoes() : this.livingFriends()) : this.sideOpponents(a.side);
        return list.filter(t => {
            if (a.shape === 'cone') return actionInCone(a, a.angle || 0, a.radius, (a.arc || 1.2) / 2, t);
            if (a.shape === 'line') return actionInLine(a.x, a.y, a.angle || 0, a.length || a.radius, a.width || 30, t);
            return actionBodyHit(t, a.x, a.y, a.radius);
        });
    },

    hitArea(a) {
        for (const t of this.areaTargets(a)) {
            if (!a.allies && a.power > 0) this.dealDamage(a.owner, t, a.power, { aoe: true, element: a.element, status: a.status, knockback: a.knockback });
            if (typeof a.onHit === 'function') { try { a.onHit(t, a, this.ctx); } catch (err) { console.warn(err); } }
        }
    },

    updateAreas(now, dt) {
        for (const a of this.areas) {
            if (a.dead) continue;
            a.t = (now - a.born) / 1000;
            a.progress = a.delay > 0 ? Math.min(1, a.t / a.delay) : 1;
            if (a.follow) {
                if (a.follow.state === 'dead') { a.dead = true; continue; }
                a.x = a.follow.x;
                a.y = a.follow.y;
                if (a.shape !== 'circle' && a.follow.facing != null && a.visual) a.angle = a.follow.facing;
            }
            if (!a.active && a.t >= a.delay) {
                a.active = true;
                a.activeAt = now;
                a.nextTick = now;
                if (!a.visual && !a.tick) {
                    this.hitArea(a);
                    this.ctx.fx.spawn?.('explosion', a.x, a.y, { element: a.element, radius: a.radius });
                }
            }
            if (a.active && a.tick > 0 && !a.visual && now >= a.nextTick) {
                this.hitArea(a);
                a.nextTick += a.tick * 1000;
            }
            if (a.active && a.pull) {
                for (const t of this.sideOpponents(a.side)) {
                    if (t.boss || actionDist(a, t) > a.radius + t.r) continue;
                    t.x += (a.x - t.x) * Math.min(1, a.pull * dt);
                    t.y += (a.y - t.y) * Math.min(1, a.pull * dt);
                }
            }
            if (a.active && now >= a.activeAt + Math.max(0.05, a.duration) * 1000) a.dead = true;
        }
        this.areas = this.areas.filter(a => !a.dead);
    },

    regenResources(now, dt) {
        const p = this.player;
        if (p.state === 'dead') return;
        if (now - p.staminaAt > ACTION_STAMINA_DELAY_MS) p.stamina = Math.min(p.staminaMax, p.stamina + ACTION_STAMINA_REGEN * (p.staminaRegenScale || 1) * (1 + (p.staminaRegen || 0)) * dt);
        p.qi = Math.min(p.qiMax, p.qi + ACTION_QI_REGEN * (p.qiRegenScale || 1) * (1 + (p.qiRegen || 0)) * dt);
    },

    checkEnd(now) {
        if (this.endResult) {
            if (now >= this.endAt) this.stop(this.endResult);
            return;
        }
        if (this.player.state === 'dead') return this.finishSoon('lose', now);
        if (!this.livingFoes().length) {
            this.player.invulnUntil = Infinity;
            return this.finishSoon('win', now);
        }
        if (now - this.startAt > ACTION_BALANCE.maxSeconds * 1000) {
            this.say('Hết thời gian giao chiến!');
            this.timedOut = true;
            this.finishSoon('lose', now);
        }
    },

    finishSoon(result, now) {
        this.endResult = result;
        this.endAt = now + ACTION_END_DELAY_MS[result];
        this.input.attackHeld = false;
    },

    say(text) { this.msg = { text, until: this.now + ACTION_MSG_MS }; },

    pushFloat(x, y, value, kind) {
        this.floats.push({ x, y, text: typeof value === 'number' ? actionFmt(value) : String(value), kind, born: this.now });
    },

    /* ---------- người chơi ---------- */
    playerStep(now, dt) {
        const p = this.player;
        const inp = this.input;
        const queue = inp.queue.splice(0);
        if (p.state === 'dead' || this.endResult) { p.vx = 0; p.vy = 0; return; }
        if (inp.touch) {
            const target = actionNearest(p, this.livingFoes());
            if (target) { inp.aim.x = target.x; inp.aim.y = target.y; }
        }
        const canAct = now >= p.staggerUntil && now >= p.stunUntil;
        let mx = 0, my = 0;
        inp.keys.forEach(code => { const v = ACTION_MOVE_KEYS[code]; if (v) { mx += v[0]; my += v[1]; } });
        if (inp.stickId != null) { mx += inp.stick.x; my += inp.stick.y; }
        const len = Math.hypot(mx, my);
        if (len > 1) { mx /= len; my /= len; }
        p.speed = actionSpeedOf(p, now);
        if (!p.dash) {
            const move = p.speed.move * this.holdMoveMul(p);
            actionApproach(p, canAct ? mx * move : 0, canAct ? my * move : 0, dt, move);
            this.faceFor(p, mx, my, now);
        }
        for (const action of queue) {
            if (action === 'flee') { this.stop('flee'); return; }
            if (action.startsWith('skillup:')) { this.skillAction(action, now); continue; }
            if (!canAct) continue;
            if (action === 'dodge') this.playerDodge(now, mx, my);
            else if (action === 'parry') this.playerParry(now);
            else if (action === 'relic') this.playerRelic();
            else if (action.startsWith('link:')) this.playerLink(Number(action.slice(5)));
            else if (action.startsWith('skill')) this.skillAction(action, now);
        }
        this.updateHold(now);
        if (inp.attackHeld && canAct && !p.dash && !this.holding(p) && now >= (p.cooldowns.basic || 0)) this.playerBasic(now);
    },

    /* ---------- kỹ năng giữ phím: tụ lực và duy trì ---------- */
    holding(p) {
        return !!(p.charge || p.channelSlot != null);
    },

    holdMoveMul(p) {
        if (p.channelSlot != null) return typeof ActionSkills !== 'undefined' && ActionSkills.channelSlow || 0.4;
        return p.charge ? ACTION_CHARGE_MOVE : 1;
    },

    holdOf(i) {
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.holdOf !== 'function') return null;
        try { return ActionSkills.holdOf(i); } catch (err) { return null; }
    },

    skillAction(action, now) {
        const [kind, n] = action.split(':');
        const i = Number(n);
        const p = this.player;
        if (kind === 'skill') return this.playerSkill(i);
        if (kind === 'skillup') {
            if (p.charge && p.charge.slot === i) this.releaseCharge(now);
            else if (p.channelSlot === i) this.stopChannel();
            return;
        }
        const hold = this.holdOf(i);
        if (!hold) return this.playerSkill(i);
        if (this.holding(p) || typeof ActionSkills.holdReady !== 'function' || !ActionSkills.holdReady(i, this.ctx)) return;
        const def = this.slotSkill(i);
        const aim = { x: this.input.aim.x, y: this.input.aim.y };
        if (hold === 'charge') {
            p.charge = { slot: i, start: now, def, fxAt: 0, flashed: false };
            p.castHold = 'charge';
            p.chargeK = 0;
            p.castType = def?.type || null;
            this.emitLocal({ kind: 'chargeStart', slot: i, aim });
            return;
        }
        const seed = Math.floor(Math.random() * 1e9);
        let ok = false;
        try { ok = ActionSkills.channelStart(i, this.ctx, seed); } catch (err) { console.warn(err); }
        if (!ok) return;
        p.channelSlot = i;
        p.castHold = 'channel';
        p.castType = def?.type || null;
        this.emitLocal({ kind: 'channelStart', slot: i, def: this.netDef(def), aim, seed });
    },

    releaseCharge(now) {
        const p = this.player;
        const c = p.charge;
        if (!c) return;
        const full = (typeof ActionSkills !== 'undefined' && ActionSkills.chargeFullSec || 1.2) * 1000;
        const k = Math.min(1, (now - c.start) / full);
        p.charge = null;
        p.castHold = null;
        p.chargeK = 0;
        p.lockUntil = 0;
        const seed = Math.floor(Math.random() * 1e9);
        let ok = false;
        try { ok = ActionSkills.castCharged(c.slot, this.ctx, k, seed); } catch (err) { console.warn(err); }
        if (!ok) return;
        p.facing = Math.atan2(this.input.aim.y - p.y, this.input.aim.x - p.x);
        this.setAction(p, 'cast', 300, c.def?.type || null);
        if (k >= 1) { this.ctx.fx.shake?.(3); this.hitStop(ACTION_HITSTOP_MS.heavy); }
        this.emitLocal({ kind: 'chargeRelease', slot: c.slot, def: this.netDef(this.castedDef('base') || c.def), aim: { x: this.input.aim.x, y: this.input.aim.y }, chargeK: k, seed });
    },

    stopChannel() {
        const p = this.player;
        if (p.channelSlot == null) return;
        p.channelSlot = null;
        p.castHold = null;
        p.lockUntil = 0;
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.channelStop === 'function') ActionSkills.channelStop(p, this.ctx);
        this.emitLocal({ kind: 'channelStop' });
    },

    cancelHold(text) {
        const p = this.player;
        if (!p) return;
        if (p.charge) {
            p.charge = null;
            p.castHold = null;
            p.chargeK = 0;
            p.lockUntil = 0;
            if (text) this.say(text);
            this.emitLocal({ kind: 'chargeCancel' });
        }
        if (p.channelSlot != null) this.stopChannel();
    },

    stopFoeHold(e) {
        if (e.castHold === 'channel' && typeof ActionSkills !== 'undefined' && typeof ActionSkills.channelStop === 'function') ActionSkills.channelStop(e, this.ctx);
        e.castHold = null;
        e.chargeK = 0;
        e.chargeDur = 0;
    },

    /* Mỗi bước: tụ lực tăng dần, hạt sáng gom về tay, đầy thì lóe; duy trì thì giữ dáng thi pháp tới khi kỹ năng tự dừng */
    updateHold(now) {
        const p = this.player;
        if (p.charge) {
            if (p.state === 'dead' || now < p.staggerUntil || now < p.stunUntil) { this.cancelHold(); return; }
            const full = (typeof ActionSkills !== 'undefined' && ActionSkills.chargeFullSec || 1.2) * 1000;
            const k = Math.min(1, (now - p.charge.start) / full);
            p.chargeK = k;
            p.castHold = 'charge';
            p.lockState = 'cast';
            p.lockUntil = now + 40;
            const hx = p.x + Math.cos(p.facing) * p.r * 0.9, hy = p.y - p.r * 0.8 + Math.sin(p.facing) * p.r * 0.5;
            if (now - p.charge.fxAt > ACTION_HOLD_FX_MS) {
                p.charge.fxAt = now;
                this.ctx.fx.spawn?.('cast', hx, hy, { element: p.charge.def?.element || p.elements?.[0], radius: 8 + 18 * k });
            }
            if (k >= 1 && !p.charge.flashed) {
                p.charge.flashed = true;
                this.ctx.fx.spawn?.('explosion', hx, hy, { element: p.charge.def?.element || p.elements?.[0], radius: 22 });
                this.ctx.fx.shake?.(1.5);
            }
        }
        if (p.channelSlot != null) {
            const live = typeof ActionSkills !== 'undefined' && typeof ActionSkills.channeling === 'function' && ActionSkills.channeling(p);
            if (!live) { p.channelSlot = null; p.castHold = null; p.lockUntil = 0; this.emitLocal({ kind: 'channelStop' }); return; }
            p.castHold = 'channel';
            p.lockState = 'cast';
            p.lockUntil = now + 40;
        }
    },

    drawHoldBars(g, list, now) {
        for (const e of list) {
            if (!e || e.state === 'dead' || e.castHold !== 'charge') continue;
            const k = Math.max(0, Math.min(1, e.chargeK || 0));
            const w = 44, x = e.x - w / 2, y = e.y + e.r * 0.9 + 8;
            g.fillStyle = 'rgba(10,10,12,.7)';
            g.fillRect(x - 1, y - 1, w + 2, 6);
            g.fillStyle = k >= 1 ? `rgba(255,248,220,${0.75 + 0.25 * Math.sin(now / 70)})` : ACTION_PALETTE.gold;
            g.fillRect(x, y, w * k, 4);
        }
    },

    /* Ra đòn hay thi pháp thì nhìn theo chuột, còn lại nhìn theo hướng đi */
    faceFor(p, mx, my, now) {
        const inp = this.input;
        const aiming = inp.attackHeld || now < p.lockUntil || now < (p.aimFaceUntil || 0);
        if (aiming) p.facing = Math.atan2(inp.aim.y - p.y, inp.aim.x - p.x);
        else if (mx || my) p.facing = Math.atan2(my, mx);
    },

    /* Đòn thường nối ba nhịp khi giữ hoặc bấm đều tay; nhịp ba mạnh hơn, hồi lâu hơn, sức tổng như cũ */
    playerBasic(now) {
        const p = this.player;
        const interval = ACTION_BALANCE.basicIntervalMs / p.speed.rate;
        p.combo = now - (p.comboAt || -1e9) < interval + ACTION_COMBO_WINDOW_MS ? ((p.combo ?? -1) + 1) % 3 : 0;
        p.comboAt = now;
        p.cooldowns.basic = now + interval * ACTION_COMBO.recover[p.combo];
        p.facing = Math.atan2(this.input.aim.y - p.y, this.input.aim.x - p.x);
        p.aimFaceUntil = now + interval;
        this.basicAttack(p, p.facing, p.ranged, p.combo);
        this.emitLocal({ kind: 'basic', aim: { x: this.input.aim.x, y: this.input.aim.y }, angle: p.facing, ranged: !!p.ranged, combo: p.combo });
    },

    basicAttack(unit, angle, ranged, step = 0) {
        const b = ACTION_BALANCE;
        const C = ACTION_COMBO;
        const k = Math.max(0, Math.min(2, step | 0));
        unit.comboStep = k;
        const finisher = k === 2;
        if (ranged) {
            this.setAction(unit, 'attack', finisher ? 280 : 220);
            const n = C.ranged[k];
            for (let i = 0; i < n; i++) {
                const a = angle + (n > 1 ? (i / (n - 1) - 0.5) * 0.28 : 0);
                this.spawnProjectile({
                    owner: unit, x: unit.x + Math.cos(a) * unit.r, y: unit.y + Math.sin(a) * unit.r, angle: a, speed: finisher ? 700 : 640, radius: 8,
                    power: b.basicPower * b.rangedBasicMul * C.power[k] / n * (finisher ? 1.25 : 1), pierce: 0, range: 560, basic: true,
                    knockback: finisher ? C.knockback[k] : 0, fx: actionElementFx(unit.elements?.[0])
                });
            }
            return;
        }
        this.setAction(unit, 'attack', finisher ? 320 : 260);
        for (const t of this.opponentsOf(unit)) {
            if (actionInCone(unit, angle, unit.r + ACTION_MELEE_REACH + C.reach[k], C.arc[k], t)) {
                this.dealDamage(unit, t, b.basicPower * C.power[k], { melee: true, basic: true, finisher, knockback: C.knockback[k], element: unit.elements?.[0] });
            }
        }
    },

    playerDodge(now, mx, my) {
        const p = this.player;
        if (now < (p.cooldowns.dodge || 0)) return;
        if (p.stamina < ACTION_DODGE_STAMINA) return this.say('Không đủ thể lực');
        this.cancelHold();
        const angle = Math.hypot(mx, my) > 0.1 ? Math.atan2(my, mx) : p.facing;
        const v = Math.max(ACTION_BASE_MOVE, p.speed.move) * ACTION_DODGE_SPEED;
        p.dash = { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, until: now + ACTION_DODGE_MS, dodge: true };
        p.lockUntil = 0;
        p.lockState = null;
        p.combo = -1;
        p.dodgeUntil = now + ACTION_DODGE_MS;
        p.cooldowns.dodge = now + ACTION_DODGE_CD;
        p.stamina -= ACTION_DODGE_STAMINA;
        p.staminaAt = now;
        p.state = 'dodge';
        p.anim = { name: 'dodge', t: 0 };
        this.ctx.fx.spawn?.('dodge', p.x, p.y, { angle });
        this.emitLocal({ kind: 'dodge', angle });
    },

    playerParry(now) {
        const p = this.player;
        if (now < (p.cooldowns.parry || 0)) return;
        if (p.stamina < ACTION_PARRY_STAMINA) return this.say('Không đủ thể lực');
        this.cancelHold();
        p.parryUntil = now + ACTION_PARRY_MS;
        p.cooldowns.parry = now + ACTION_PARRY_CD;
        p.stamina -= ACTION_PARRY_STAMINA;
        p.staminaAt = now;
        p.state = 'parry';
        p.anim = { name: 'parry', t: 0 };
        this.emitLocal({ kind: 'parry' });
    },

    slotSkill(i) {
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.slotSkill !== 'function') return null;
        try { return ActionSkills.slotSkill(i) || null; } catch (err) { return null; }
    },

    netDef(def) {
        if (!def) return null;
        const plain = (v, depth) => {
            if (v == null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') return v;
            if (typeof v === 'function' || depth > 2) return undefined;
            if (Array.isArray(v)) return v.slice(0, 16).map(x => plain(x, depth + 1)).filter(x => x !== undefined);
            const out = {};
            Object.keys(v).forEach(k => { const x = plain(v[k], depth + 1); if (x !== undefined) out[k] = x; });
            return out;
        };
        try { return plain(def, 1); } catch (err) { return { id: def.id, type: def.type, template: def.template, power: def.power }; }
    },

    playerSkill(i) {
        const p = this.player;
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.cast !== 'function') return this.fallbackSkill(i);
        const def = this.slotSkill(i);
        const seed = Math.floor(Math.random() * 1e9);
        let ok = false;
        try { ok = ActionSkills.cast(i, this.ctx, seed); } catch (err) { console.warn(err); }
        if (!ok) return;
        if (p.lockState !== 'cast' || this.now >= p.lockUntil) this.setAction(p, 'cast', 320, def?.type || null);
        p.facing = Math.atan2(this.input.aim.y - p.y, this.input.aim.x - p.x);
        const sent = this.castedDef('def') || def;
        this.emitLocal({ kind: 'cast', slot: i, template: sent?.template || null, def: this.netDef(sent), aim: { x: this.input.aim.x, y: this.input.aim.y }, power: sent?.power || 0, seed });
    },

    /* Chiêu thật sự vừa phát (đã áp liên kích, hợp chiêu) để gửi cho máy đối thủ */
    castedDef(which) {
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.lastCast !== 'function') return null;
        try { return ActionSkills.lastCast()[which] || null; } catch (err) { return null; }
    },

    /* Alt + phím của một cặp hợp chiêu: phát chiêu hợp nhất, cả hai chiêu vào hồi */
    playerLink(i) {
        const p = this.player;
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.castLinked !== 'function') return this.playerSkill(i);
        if (this.holding(p)) return;
        const seed = Math.floor(Math.random() * 1e9);
        let ok = false;
        try { ok = ActionSkills.castLinked(i, this.ctx, seed); } catch (err) { console.warn(err); }
        if (!ok) return;
        const sent = this.castedDef('def');
        this.setAction(p, 'cast', ACTION_LINK_CAST_MS, sent?.type || null);
        p.castPose = sent?.pose || 'twin_palm';
        p.facing = Math.atan2(this.input.aim.y - p.y, this.input.aim.x - p.x);
        this.emitLocal({ kind: 'cast', slot: i, link: true, template: sent?.template || null, def: this.netDef(sent), aim: { x: this.input.aim.x, y: this.input.aim.y }, power: sent?.power || 0, seed });
    },

    relicDef() {
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.ultSkill !== 'function') return null;
        try { return ActionSkills.ultSkill() || null; } catch (err) { return null; }
    },

    playerRelic() {
        const p = this.player;
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.castRelic !== 'function') return false;
        const def = this.relicDef();
        const seed = Math.floor(Math.random() * 1e9);
        let ok = false;
        try { ok = ActionSkills.castRelic(this.ctx, seed); } catch (err) { console.warn(err); }
        if (!ok) return false;
        if (p.lockState !== 'cast' || this.now >= p.lockUntil) this.setAction(p, 'cast', 320, def?.type || null);
        const sent = this.castedDef('def') || def;
        this.emitLocal({ kind: 'relic', template: sent?.template || null, def: this.netDef(sent), aim: { x: this.input.aim.x, y: this.input.aim.y }, power: sent?.power || 0, seed });
        return true;
    },

    relicData() {
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.relicHud !== 'function') return null;
        try { return ActionSkills.relicHud(this.ctx) || null; } catch (err) { console.warn(err); return null; }
    },

    fallbackSkill(i) {
        const p = this.player;
        const s = ACTION_FALLBACK_SKILL;
        if (i !== 0) return;
        if (this.now < (p.cooldowns[s.id] || 0)) return;
        if (p.qi < s.qi) return this.say('Không đủ linh lực');
        p.qi -= s.qi;
        p.cooldowns[s.id] = this.now + s.cooldown * 1000 / p.speed.rate;
        this.setAction(p, 'cast', 320);
        for (let k = -1; k <= 1; k++) {
            this.spawnProjectile({ owner: p, angle: p.facing + k * 0.2, speed: 620, radius: 10, power: s.power, pierce: 1, range: 560, fx: actionFxId('sword', 'crescent', 'qi') });
        }
    },

    hudData() {
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.hud === 'function') {
            try {
                const list = ActionSkills.hud(this.ctx) || [];
                const active = list.filter(h => !h.passive && /^[1-5]$/.test(String(h.key))).slice(0, ACTION_SLOT_COUNT);
                const passive = list.filter(h => !active.includes(h)).slice(0, ACTION_PASSIVE_COUNT);
                return { active, passive };
            } catch (err) { console.warn(err); }
        }
        const p = this.player, s = ACTION_FALLBACK_SKILL;
        const left = Math.max(0, ((p.cooldowns[s.id] || 0) - this.now) / 1000);
        return {
            active: Array.from({ length: ACTION_SLOT_COUNT }, (_, i) => i === 0
                ? { key: '1', icon: s.icon, name: s.name, cdLeft: left, cdTotal: s.cooldown, locked: false, qi: s.qi }
                : { key: String(i + 1), icon: '', name: '', cdLeft: 0, cdTotal: 0, locked: true }),
            passive: []
        };
    },

    /* ---------- DOM và điều khiển ---------- */
    buildDom() {
        if (!document.getElementById('actionArenaStyle')) {
            const style = document.createElement('style');
            style.id = 'actionArenaStyle';
            style.textContent = `#actionArena{position:fixed;inset:0;z-index:9500;background:${ACTION_PALETTE.ink};touch-action:none;user-select:none;-webkit-user-select:none}
#actionArena canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;outline:none}
#actionArena .aa-flee{position:absolute;top:10px;left:12px;padding:6px 12px;background:${ACTION_PALETTE.frame};color:${ACTION_PALETTE.text};border:1px solid ${ACTION_PALETTE.frameEdge};border-radius:4px;font:14px serif;cursor:pointer;opacity:.9}
#actionArena .aa-flee:hover{opacity:1;border-color:${ACTION_PALETTE.gold}}`;
            document.head.appendChild(style);
        }
        const root = document.createElement('div');
        root.id = 'actionArena';
        const worldBoss = !!this.enemy?.worldBoss;
        root.innerHTML = `<canvas tabindex="0" aria-label="Sàn đấu: WASD di chuyển, chuột phải đánh, Shift né, F đỡ, phím 1-5 kỹ năng"></canvas>
            <button class="aa-flee" type="button">${worldBoss ? '⏹ Kết thúc lượt' : '🏃 Rút lui'} (Esc)</button>`;
        document.body.appendChild(root);
        this.root = root;
        this.canvas = root.querySelector('canvas');
        this.g = this.canvas.getContext('2d');
        root.querySelector('.aa-flee').onclick = () => this.input.queue.push('flee');
        this.handlers = {
            keydown: ev => this.onKeyDown(ev),
            keyup: ev => this.onKeyUp(ev),
            blur: () => this.releaseInputs(),
            resize: () => this.fit(),
            down: ev => this.onPointerDown(ev),
            move: ev => this.onPointerMove(ev),
            up: ev => this.onPointerUp(ev),
            menu: ev => ev.preventDefault()
        };
        window.addEventListener('keydown', this.handlers.keydown, true);
        window.addEventListener('keyup', this.handlers.keyup, true);
        window.addEventListener('blur', this.handlers.blur);
        window.addEventListener('resize', this.handlers.resize);
        this.canvas.addEventListener('pointerdown', this.handlers.down);
        this.canvas.addEventListener('pointermove', this.handlers.move);
        this.canvas.addEventListener('pointerup', this.handlers.up);
        this.canvas.addEventListener('pointercancel', this.handlers.up);
        this.canvas.addEventListener('contextmenu', this.handlers.menu);
        this.input.touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
        this.fit();
        this.canvas.focus();
    },

    teardownDom() {
        const h = this.handlers;
        if (h) {
            window.removeEventListener('keydown', h.keydown, true);
            window.removeEventListener('keyup', h.keyup, true);
            window.removeEventListener('blur', h.blur);
            window.removeEventListener('resize', h.resize);
        }
        this.handlers = null;
        if (this.root) this.root.remove();
        this.root = null;
        this.canvas = null;
        this.g = null;
    },

    fit() {
        if (!this.canvas) return;
        const cw = window.innerWidth, ch = window.innerHeight;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        this.canvas.width = Math.round(cw * dpr);
        this.canvas.height = Math.round(ch * dpr);
        this.dpr = dpr;
        this.scale = Math.min(cw / ACTION_W, ch / ACTION_H);
        this.offX = (cw - ACTION_W * this.scale) / 2;
        this.offY = (ch - ACTION_H * this.scale) / 2;
    },

    toLogical(ev) {
        const rect = this.canvas.getBoundingClientRect();
        return { x: (ev.clientX - rect.left - this.offX) / this.scale, y: (ev.clientY - rect.top - this.offY) / this.scale };
    },

    onKeyDown(ev) {
        if (!this.running || actionIsTyping(ev.target)) return;
        const code = ev.code;
        let handled = true;
        if (ACTION_MOVE_KEYS[code]) this.input.keys.add(code);
        else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Space') { if (!ev.repeat) this.input.queue.push('dodge'); }
        else if (code === 'KeyF') { if (!ev.repeat) this.input.queue.push('parry'); }
        else if (code === 'KeyR') { if (!ev.repeat) this.input.queue.push('relic'); }
        else if (code === 'AltLeft' || code === 'AltRight') { }
        else if (ev.altKey && /^(Digit|Numpad)[1-5]$/.test(code)) { if (!ev.repeat) this.input.queue.push(`link:${Number(code.slice(-1)) - 1}`); }
        else if (/^(Digit|Numpad)[1-5]$/.test(code)) { if (!ev.repeat) this.pressSlot(Number(code.slice(-1)) - 1, code); }
        else if (code === 'Escape') this.input.queue.push('flee');
        else handled = false;
        if (handled) ev.preventDefault();
        ev.stopImmediatePropagation();
    },

    pressSlot(i, source) {
        const inp = this.input;
        inp.slotHeld = inp.slotHeld || {};
        inp.slotHeld[source] = i;
        inp.queue.push(`skilldown:${i}`);
    },

    releaseSlot(source) {
        const inp = this.input;
        const i = inp?.slotHeld?.[source];
        if (i == null) return false;
        delete inp.slotHeld[source];
        inp.queue.push(`skillup:${i}`);
        return true;
    },

    onKeyUp(ev) {
        if (ev.code === 'AltLeft' || ev.code === 'AltRight') ev.preventDefault();
        if (!this.input) return;
        this.input.keys.delete(ev.code);
        if (/^(Digit|Numpad)[1-5]$/.test(ev.code)) this.releaseSlot(ev.code);
    },

    releaseInputs() {
        const inp = this.input;
        if (!inp) return;
        inp.keys.clear();
        inp.attackHeld = false;
        Object.keys(inp.slotHeld || {}).forEach(k => this.releaseSlot(k));
    },

    hitSlot(pt) {
        const slot = this.hudSlots.find(s => pt.x >= s.x && pt.x <= s.x + s.w && pt.y >= s.y && pt.y <= s.y + s.h);
        return slot ? slot.action : null;
    },

    touchLayout() {
        return this.viewW === ACTION_W && this.viewH === ACTION_H ? ACTION_TOUCH : actionTouchLayout(this.viewW, this.viewH);
    },

    onPointerDown(ev) {
        const pt = this.toLogical(ev);
        const inp = this.input;
        if (ev.pointerType === 'touch') inp.touch = true;
        try { this.canvas.setPointerCapture(ev.pointerId); } catch (err) { }
        ev.preventDefault();
        const slot = this.hitSlot(pt);
        if (slot) { this.pushSlotAction(slot, ev.pointerId); return; }
        if (inp.touch && ev.pointerType !== 'mouse') {
            const T = this.touchLayout();
            const near = b => Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r * 1.25;
            if (near(T.attack)) { inp.attackId = ev.pointerId; inp.attackHeld = true; return; }
            if (near(T.dodge)) { inp.queue.push('dodge'); return; }
            if (near(T.parry)) { inp.queue.push('parry'); return; }
            if (near(T.relic)) { inp.queue.push('relic'); return; }
            if (pt.x < this.viewW / 2) { inp.stickId = ev.pointerId; this.updateStick(pt); return; }
            inp.attackId = ev.pointerId;
            inp.attackHeld = true;
            return;
        }
        inp.aim.x = pt.x;
        inp.aim.y = pt.y;
        if (ev.button === 0 || ev.button === 2) inp.attackHeld = true;
    },

    onPointerMove(ev) {
        const pt = this.toLogical(ev);
        const inp = this.input;
        if (ev.pointerId === inp.stickId) return this.updateStick(pt);
        if (ev.pointerType === 'mouse') { inp.aim.x = pt.x; inp.aim.y = pt.y; }
    },

    /* Chạm giữ một ô đã hợp chiêu thì phát hợp chiêu; chạm nhanh vẫn là chiêu thường */
    pushSlotAction(slot, pointerId) {
        if (!slot.startsWith('skill:')) { this.input.queue.push(slot); return; }
        const i = Number(slot.slice(6));
        const paired = this.input.touch && typeof ActionSkills !== 'undefined' && typeof ActionSkills.pairOf === 'function' && ActionSkills.pairOf(i);
        if (!paired) { this.pressSlot(i, `ptr${pointerId}`); return; }
        this.input.longPress = { i, pointerId, at: this.now, fired: false };
    },

    updateLongPress() {
        const lp = this.input && this.input.longPress;
        if (!lp || lp.fired || this.now - lp.at < ACTION_LONG_PRESS_MS) return;
        lp.fired = true;
        this.input.queue.push(`link:${lp.i}`);
    },

    onPointerUp(ev) {
        const inp = this.input;
        if (inp.longPress && inp.longPress.pointerId === ev.pointerId) {
            const lp = inp.longPress;
            inp.longPress = null;
            if (!lp.fired) { inp.queue.push(`skilldown:${lp.i}`, `skillup:${lp.i}`); }
            return;
        }
        if (this.releaseSlot(`ptr${ev.pointerId}`)) return;
        if (ev.pointerId === inp.stickId) { inp.stickId = null; inp.stick = { x: 0, y: 0 }; return; }
        if (ev.pointerId === inp.attackId) { inp.attackId = null; inp.attackHeld = false; return; }
        if (ev.pointerType === 'mouse' && ev.buttons === 0) inp.attackHeld = false;
    },

    updateStick(pt) {
        const s = this.touchLayout().stick;
        let dx = (pt.x - s.x) / s.r, dy = (pt.y - s.y) / s.r;
        const len = Math.hypot(dx, dy);
        if (len > 1) { dx /= len; dy /= len; }
        this.input.stick = { x: dx, y: dy };
    },

    /* ---------- kết thúc ---------- */
    stop(result) {
        if (!this.running) return;
        const summary = {
            result, player: this.player, foes: this.foes, allies: this.allies,
            seconds: (this.now - this.startAt) / 1000, timeout: !!this.timedOut
        };
        const cb = this.onEnd;
        this.close();
        if (cb) cb(result, summary);
    },

    close() {
        if (!this.running) return;
        this.running = false;
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = null;
        this.onEnd = null;
        if (this.stub) {
            this.stub.running = false;
            if (typeof window !== 'undefined' && window.__boardBattle === this.stub) window.__boardBattle = null;
        }
        this.teardownDom();
        if (typeof ActionFx !== 'undefined' && typeof ActionFx.reset === 'function') ActionFx.reset();
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.endBattle === 'function') ActionSkills.endBattle();
    },

    forfeit() {
        this.close();
        if (typeof window !== 'undefined') window._battleActive = false;
    },

    /* ---------- vẽ ---------- */
    draw() {
        const g = this.g;
        if (!g) return;
        const now = this.now;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = ACTION_PALETTE.ink;
        g.fillRect(0, 0, this.canvas.width, this.canvas.height);
        g.setTransform(this.dpr * this.scale, 0, 0, this.dpr * this.scale, this.dpr * this.offX, this.dpr * this.offY);
        g.save();
        g.beginPath();
        g.rect(0, 0, ACTION_W, ACTION_H);
        g.clip();
        const FX = typeof ActionFx !== 'undefined' ? ActionFx : null;
        if (FX?.drawBackground) FX.drawBackground(g, ACTION_W, ACTION_H, this.locId, now);
        else this.drawBackgroundFallback(g);
        g.save();
        if (FX?.applyShake) FX.applyShake(g);
        for (const a of this.areas) FX?.drawArea ? FX.drawArea(g, a, now) : this.drawAreaFallback(g, a);
        const units = [...this.foes, ...this.allies, this.player].sort((a, b) => a.y - b.y);
        for (const e of units) {
            if (e.state === 'dead' && now - e.deadAt > 1500) continue;
            FX?.drawEntity ? FX.drawEntity(g, e, now) : this.drawEntityFallback(g, e, now);
        }
        this.drawHoldBars(g, units, now);
        for (const p of this.projectiles) FX?.drawProjectile ? FX.drawProjectile(g, p, now) : this.drawProjectileFallback(g, p);
        if (typeof ActionSkills !== 'undefined' && ActionSkills.draw) ActionSkills.draw(g, now);
        if (FX?.drawEffects) FX.drawEffects(g, now);
        this.drawFloats(g, now);
        g.restore();
        this.drawHud(g, now);
        g.restore();
    },

    drawBackgroundFallback(g) {
        const grad = g.createRadialGradient(ACTION_W / 2, ACTION_H / 2, 80, ACTION_W / 2, ACTION_H / 2, ACTION_W * 0.7);
        grad.addColorStop(0, '#2b2a26');
        grad.addColorStop(1, '#101113');
        g.fillStyle = grad;
        g.fillRect(0, 0, ACTION_W, ACTION_H);
        g.strokeStyle = 'rgba(216,204,180,.06)';
        g.lineWidth = 1;
        for (let x = 0; x < ACTION_W; x += 80) { g.beginPath(); g.moveTo(x, ACTION_TOP); g.lineTo(x, ACTION_H); g.stroke(); }
        for (let y = ACTION_TOP; y < ACTION_H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(ACTION_W, y); g.stroke(); }
    },

    unitImage(e) {
        if (!e.svg) return null;
        this.images = this.images || new Map();
        let img = this.images.get(e.svg);
        if (!img) {
            img = new Image();
            img.src = 'data:image/svg+xml,' + encodeURIComponent(e.svg);
            this.images.set(e.svg, img);
        }
        return img.complete && img.naturalWidth ? img : null;
    },

    drawEntityFallback(g, e, now) {
        const dead = e.state === 'dead';
        const color = e.side === 'foe' ? (e.boss ? ACTION_PALETTE.boss : ACTION_PALETTE.foe) : e.side === 'ally' ? ACTION_PALETTE.ally : ACTION_PALETTE.player;
        g.save();
        g.globalAlpha = dead ? Math.max(0, 1 - (now - e.deadAt) / 1500) : e.state === 'dodge' ? 0.45 : 1;
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.beginPath();
        g.ellipse(e.x, e.y + e.r * 0.8, e.r * 1.1, e.r * 0.4, 0, 0, Math.PI * 2);
        g.fill();
        const img = this.unitImage(e);
        const bob = e.state === 'run' || e.state === 'walk' ? Math.sin(e.anim.t * 14) * 2 : Math.sin(now / 400) * 1;
        const shake = e.state === 'stagger' ? Math.sin(now / 25) * 3 : 0;
        if (img) {
            const h = e.r * 3.2, w = h * 0.74;
            g.save();
            g.translate(e.x + shake, e.y + e.r * 0.8 + bob);
            g.scale(e.flip, 1);
            g.drawImage(img, -w / 2, -h, w, h);
            g.restore();
        } else {
            g.fillStyle = color;
            g.beginPath();
            g.arc(e.x + shake, e.y + bob, e.r, 0, Math.PI * 2);
            g.fill();
        }
        if (now - e.hitAt < 120 && !dead) {
            g.fillStyle = 'rgba(255,240,220,.35)';
            g.beginPath();
            g.arc(e.x, e.y, e.r, 0, Math.PI * 2);
            g.fill();
        }
        if (e.state === 'attack' || e.state === 'cast') {
            g.strokeStyle = e.state === 'cast' ? 'rgba(160,180,200,.6)' : 'rgba(216,204,180,.55)';
            g.lineWidth = 3;
            g.beginPath();
            g.arc(e.x, e.y, e.r + 18, e.facing - 0.9, e.facing + 0.9);
            g.stroke();
        }
        if (e.state === 'parry') {
            g.strokeStyle = 'rgba(220,210,170,.85)';
            g.lineWidth = 3;
            g.beginPath();
            g.arc(e.x, e.y, e.r + 10, 0, Math.PI * 2);
            g.stroke();
        }
        if (!dead && e !== this.player) {
            const w = e.r * 2.4, y = e.y - e.r * 2.6;
            g.fillStyle = 'rgba(0,0,0,.6)';
            g.fillRect(e.x - w / 2, y, w, 4);
            g.fillStyle = color;
            g.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.maxHp), 4);
        }
        g.restore();
    },

    drawProjectileFallback(g, p) {
        const col = ACTION_ELEMENT_COLORS[p.element] || ACTION_PALETTE.text;
        g.strokeStyle = col;
        g.globalAlpha = 0.5;
        g.lineWidth = p.radius;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
        g.stroke();
        g.globalAlpha = 1;
        g.fillStyle = col;
        g.beginPath();
        g.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        g.fill();
    },

    areaPath(g, a, scale = 1) {
        g.beginPath();
        if (a.shape === 'cone') {
            const half = (a.arc || 1.2) / 2;
            g.moveTo(a.x, a.y);
            g.arc(a.x, a.y, a.radius * scale, (a.angle || 0) - half, (a.angle || 0) + half);
            g.closePath();
        } else if (a.shape === 'line') {
            const len = (a.length || a.radius) * scale, w = a.width || 30;
            g.save();
            g.translate(a.x, a.y);
            g.rotate(a.angle || 0);
            g.rect(0, -w / 2, len, w);
            g.restore();
        } else {
            g.arc(a.x, a.y, a.radius * scale, 0, Math.PI * 2);
        }
    },

    drawAreaFallback(g, a) {
        if (a.telegraph && !a.active) {
            g.fillStyle = ACTION_PALETTE.telegraph + '.16)';
            this.areaPath(g, a);
            g.fill();
            g.fillStyle = ACTION_PALETTE.telegraph + '.3)';
            this.areaPath(g, a, a.progress);
            g.fill();
            g.strokeStyle = ACTION_PALETTE.telegraph + '.7)';
            g.lineWidth = 1.5;
            this.areaPath(g, a);
            g.stroke();
            return;
        }
        if (a.visual || !a.active) return;
        g.fillStyle = (ACTION_ELEMENT_COLORS[a.element] || '#a89c84') + '44';
        this.areaPath(g, a);
        g.fill();
    },

    drawFloats(g, now) {
        if (typeof ActionFx !== 'undefined' && ActionFx.number) return;
        g.textAlign = 'center';
        for (const f of this.floats) {
            const k = (now - f.born) / ACTION_FLOAT_MS;
            g.globalAlpha = 1 - k;
            g.font = f.kind === 'crit' ? 'bold 15px serif' : '12px serif';
            g.fillStyle = f.kind === 'heal' ? '#8fae84' : f.kind === 'hurt' ? '#c0725f' : f.kind === 'crit' ? '#d2b36c' : f.kind === 'miss' || f.kind === 'parry' ? '#b9b4a4' : '#e0d6c2';
            g.fillText(f.text, f.x, f.y - k * 26);
        }
        g.globalAlpha = 1;
    },

    /* ---------- HUD: thanh boss, bản đồ nhỏ, khung gỗ chạm với ba thanh và ô kỹ năng ---------- */
    drawHud(g, now) {
        const P = ACTION_PALETTE;
        const p = this.player;
        const VW = this.viewW, VH = this.viewH;
        g.textBaseline = 'middle';
        this.drawHudTop(g, now);
        this.drawMinimap(g);
        this.drawPanel(g, now, p);
        if (now - this.startAt < ACTION_HINT_MS) {
            g.globalAlpha = Math.min(1, (ACTION_HINT_MS - (now - this.startAt)) / 1000);
            g.textAlign = 'center';
            g.font = '13px serif';
            g.fillStyle = P.dim;
            g.fillText(this.hintText(), VW / 2, VH - 182);
            g.globalAlpha = 1;
        }
        if (this.msg && now < this.msg.until) {
            g.textAlign = 'center';
            g.font = '14px serif';
            g.fillStyle = '#c9a77a';
            g.fillText(this.msg.text, VW / 2, VH - 200);
        }
        if (this.endResult) {
            g.textAlign = 'center';
            g.font = '34px serif';
            g.fillStyle = this.endResult === 'win' ? P.gold : P.hp;
            g.fillText(this.endResult === 'win' ? 'Đắc Thắng' : 'Bại Trận', VW / 2, VH / 2 - 60);
        }
        if (this.input.touch) this.drawTouch(g);
    },

    hintText() {
        return this.input.touch ? 'Cần trái di chuyển · Nút phải đánh, né, đỡ · Chạm ô để dùng kỹ năng'
            : 'WASD di chuyển · Chuột phải đánh · Shift né · F đỡ · 1-5 kỹ năng · R thánh bảo · Esc rút lui';
    },

    drawHudTop(g, now) {
        const P = ACTION_PALETTE;
        const seconds = Math.floor((now - this.startAt) / 1000);
        g.font = '13px serif';
        g.textAlign = 'left';
        g.fillStyle = P.dim;
        g.fillText(`⏱ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} · Địch còn ${this.livingFoes().length}/${this.foes.length}`, 150, 26);

        const boss = this.foes.find(f => f.boss && f.state !== 'dead') || this.foes.find(f => f.boss);
        if (boss) this.drawBossBar(g, boss);
    },

    drawBossBar(g, boss) {
        const P = ACTION_PALETTE;
        const w = 460, x = (this.viewW - w) / 2, y = 34;
        g.textAlign = 'center';
        g.font = '14px serif';
        g.fillStyle = P.text;
        g.fillText(typeof unitRealmText === 'function' ? `${boss.name} · ${unitRealmText(boss)}` : boss.name, this.viewW / 2, 18);
        const t = this.easeTrack('boss', boss, Math.max(0, boss.hp));
        const max = Math.max(1, boss.maxHp);
        g.fillStyle = 'rgba(0,0,0,.6)';
        g.fillRect(x - 1, y - 1, w + 2, 8);
        g.fillStyle = 'rgba(240,232,214,.7)';
        g.fillRect(x, y, w * Math.max(0, Math.min(1, t.trail / max)), 6);
        g.fillStyle = P.boss;
        g.fillRect(x, y, w * Math.max(0, Math.min(1, t.shown / max)), 6);
        g.font = '11px serif';
        g.fillStyle = P.dim;
        g.fillText(`${actionFmt(Math.ceil(boss.hp))}/${actionFmt(boss.maxHp)}`, this.viewW / 2, y + 16);
    },

    drawMinimap(g) {
        const w = 150, h = 84, x = this.viewW - w - 12, y = 12;
        g.fillStyle = 'rgba(14,12,10,.72)';
        g.fillRect(x, y, w, h);
        g.strokeStyle = ACTION_PALETTE.frameEdge;
        g.lineWidth = 1;
        g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        const sx = w / ACTION_W, sy = h / ACTION_H;
        const dot = (e, color, r) => {
            if (e.state === 'dead') return;
            g.fillStyle = color;
            g.beginPath();
            g.arc(x + e.x * sx, y + e.y * sy, r, 0, Math.PI * 2);
            g.fill();
        };
        this.foes.forEach(f => dot(f, f.boss ? ACTION_PALETTE.boss : ACTION_PALETTE.foe, f.boss ? 4 : 2.5));
        this.allies.forEach(a => dot(a, ACTION_PALETTE.ally, 2.5));
        dot(this.player, ACTION_PALETTE.player, 3.5);
    },

    drawBar(g, x, y, w, h, value, max, color, back, label, shown = value, trail = null, shield = 0) {
        const P = ACTION_PALETTE;
        const frac = v => Math.max(0, Math.min(1, v / Math.max(1, max)));
        g.save();
        actionRoundRect(g, x, y, w, h, h / 2);
        g.fillStyle = back;
        g.fill();
        g.clip();
        if (trail != null && trail > shown) {
            g.fillStyle = 'rgba(240,232,214,.75)';
            g.fillRect(x, y, w * frac(trail), h);
        }
        g.fillStyle = color;
        g.fillRect(x, y, w * frac(shown), h);
        g.fillStyle = 'rgba(255,255,255,.18)';
        g.fillRect(x, y, w * frac(shown), h * 0.4);
        if (shield > 0) this.drawShieldOverlay(g, x, y, w, h, shown, shield, max);
        g.restore();
        actionRoundRect(g, x + 0.5, y + 0.5, w - 1, h - 1, h / 2);
        g.strokeStyle = 'rgba(217,178,90,.85)';
        g.stroke();
        g.font = '11px serif';
        g.textAlign = 'left';
        g.fillStyle = P.text;
        g.fillText(label, x + 6, y + h / 2 + 0.5);
        g.textAlign = 'right';
        g.fillText(`${actionFmt(Math.ceil(value))}/${actionFmt(max)}`, x + w - 6, y + h / 2 + 0.5);
    },

    /* Giáp (hộ thuẫn) vẽ nối tiếp sau phần máu còn lại; tràn quá thanh thì lùi từ mép phải vào, phủ lên máu */
    drawShieldOverlay(g, x, y, w, h, hp, shield, max) {
        const m = Math.max(1, max);
        const sw = w * Math.min(1, shield / m);
        const sx = Math.max(x, Math.min(x + w - sw, x + w * Math.max(0, Math.min(1, hp / m))));
        g.save();
        g.fillStyle = 'rgba(236,214,140,.55)';
        g.fillRect(sx, y, sw, h);
        g.strokeStyle = 'rgba(255,240,190,.95)';
        g.lineWidth = 1;
        g.strokeRect(sx + 0.5, y + 0.5, Math.max(0, sw - 1), h - 1);
        g.restore();
    },

    /* Thanh trượt dần tới giá trị mới; máu mất để lại vệt trắng một lúc rồi mới rút */
    easeTrack(key, unit, value) {
        this.ease = this.ease || {};
        const real = actionNow();
        let t = this.ease[key];
        if (!t || t.unit !== unit) t = this.ease[key] = { unit, shown: value, trail: value, last: value, hitAt: 0, at: real };
        const dt = Math.min(0.1, (real - t.at) / 1000);
        t.at = real;
        t.shown += (value - t.shown) * (1 - Math.exp(-dt * ACTION_HUD_EASE));
        if (value < t.last) t.hitAt = real;
        t.last = value;
        if (value >= t.trail) t.trail = value;
        else if (real - t.hitAt > ACTION_TRAIL_DELAY_MS) t.trail += (value - t.trail) * (1 - Math.exp(-dt * ACTION_TRAIL_EASE));
        return t;
    },

    easeBars(p) {
        const hp = this.easeTrack('hp', p, p.hp);
        return { hp: hp.shown, trail: hp.trail, qi: this.easeTrack('qi', p, p.qi).shown, st: this.easeTrack('st', p, p.stamina).shown };
    },

    drawCooldown(g, cx, cy, r, frac) {
        if (frac <= 0) return;
        g.fillStyle = ACTION_PALETTE.cooldown;
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac));
        g.closePath();
        g.fill();
    },

    drawPanel(g, now, p) {
        const P = ACTION_PALETTE;
        /* Trên cánh đồng, sinh lực và linh lực đã nằm ở khung chân dung góc trái nên khung dưới chỉ còn thể lực */
        const lean = !!this.hudBarsElsewhere;
        const dy = lean ? 34 : 0;
        const w = 560, h = 156 - dy, x = (this.viewW - w) / 2, y = this.viewH - h - 8;
        this.panelRect = { x, y, w, h };
        actionWoodFrame(g, x, y, w, h, 12);
        const bx = x + 20, bw = w - 120;
        const ease = this.easeBars(p);
        if (!lean) {
            const shield = Math.max(0, p.shield || 0);
            this.drawBar(g, bx, y + 16, bw, 14, p.hp, p.maxHp, P.hp, P.hpBack, shield > 0 ? `Sinh lực  🛡 ${actionFmt(Math.ceil(shield))}` : 'Sinh lực', ease.hp, ease.trail, shield);
            this.drawBar(g, bx, y + 34, bw, 12, p.qi, p.qiMax, P.qi, P.qiBack, 'Linh lực', ease.qi);
        }
        this.drawBar(g, bx, y + 50 - dy, bw, 12, p.stamina, p.staminaMax, P.stamina, P.staminaBack, 'Thể lực', ease.st);

        const pip = (cx, cy, label, cdKey, total) => {
            g.fillStyle = '#4a2e17';
            g.beginPath();
            g.arc(cx, cy, 15, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = P.frameEdge;
            g.lineWidth = 2;
            g.stroke();
            g.lineWidth = 1;
            this.drawCooldown(g, cx, cy, 15, ((p.cooldowns[cdKey] || 0) - now) / total);
            g.font = '10px serif';
            g.textAlign = 'center';
            g.fillStyle = P.text;
            g.fillText(label, cx, cy + 0.5);
        };
        const pipY = lean ? y + 26 : y + 39;
        pip(x + w - 74, pipY, 'Né', 'dodge', ACTION_DODGE_CD);
        pip(x + w - 36, pipY, 'Đỡ', 'parry', ACTION_PARRY_CD);

        const hud = this.hudData();
        this.hudSlots = [];
        const size = 46, gap = 8;
        let sx = x + 20;
        const sy = y + 76 - dy;
        hud.active.forEach((s, i) => {
            const qi = s.qi ?? (typeof ActionSkills !== 'undefined' && typeof ActionSkills.qiCost === 'function' ? ActionSkills.qiCost(i) : 0) ?? 0;
            g.fillStyle = s.locked ? '#1c130b' : '#2e1d0f';
            g.fillRect(sx, sy, size, size);
            g.strokeStyle = s.locked ? '#5a4326' : P.frameEdge;
            g.lineWidth = s.locked ? 1 : 1.5;
            g.strokeRect(sx + 0.5, sy + 0.5, size - 1, size - 1);
            g.lineWidth = 1;
            g.textAlign = 'center';
            if (!s.locked) {
                const ic = s.def && typeof ActionIcons !== 'undefined' ? ActionIcons.forSkill(s.def, 64) : null;
                if (ic) g.drawImage(ic, sx + 2, sy + 2, size - 4, size - 4);
                else {
                    g.font = '24px serif';
                    g.fillStyle = P.text;
                    g.fillText(s.icon || '✦', sx + size / 2, sy + size / 2 + 1);
                }
                const total = s.cdTotal || 0;
                if (s.cdLeft > 0 && total > 0) {
                    g.fillStyle = P.cooldown;
                    g.fillRect(sx, sy, size, size * Math.min(1, s.cdLeft / total));
                    g.font = '13px serif';
                    g.fillStyle = P.text;
                    const secs = total > 60 ? s.cdLeft / 1000 : s.cdLeft;
                    g.fillText(secs >= 1 ? String(Math.ceil(secs)) : secs.toFixed(1), sx + size / 2, sy + size / 2 + 1);
                }
                if (qi > p.qi) {
                    g.fillStyle = 'rgba(30,45,70,.55)';
                    g.fillRect(sx, sy, size, size);
                }
                if (s.hold) {
                    g.font = '10px serif';
                    g.fillStyle = s.hold === 'charge' ? '#e8c27a' : '#9cc8e8';
                    g.fillText(s.hold === 'charge' ? '◔' : '≋', sx + size - 7, sy + 8);
                }
                if (p.charge && p.charge.slot === i) {
                    const k = p.chargeK || 0;
                    g.strokeStyle = k >= 1 ? `rgba(255,248,220,${0.7 + 0.3 * Math.sin(now / 70)})` : P.gold;
                    g.lineWidth = 3;
                    g.beginPath();
                    g.arc(sx + size / 2, sy + size / 2, size * 0.42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
                    g.stroke();
                    g.lineWidth = 1;
                }
                if (p.channelSlot === i) {
                    g.strokeStyle = `rgba(156,200,232,${0.55 + 0.35 * Math.sin(now / 120)})`;
                    g.lineWidth = 2.5;
                    g.strokeRect(sx + 1.5, sy + 1.5, size - 3, size - 3);
                    g.lineWidth = 1;
                }
            } else {
                g.font = '16px serif';
                g.fillStyle = '#4a4036';
                g.fillText('🔒', sx + size / 2, sy + size / 2 + 1);
            }
            g.fillStyle = '#0c0a08';
            g.fillRect(sx, sy, 14, 14);
            g.font = '10px serif';
            g.fillStyle = P.gold;
            g.fillText(String(s.key ?? i + 1), sx + 7, sy + 7.5);
            if (!s.locked) this.hudSlots.push({ x: sx, y: sy, w: size, h: size, index: i, action: `skill:${i}` });
            sx += size + gap;
        });
        this.drawRelicSlot(g, sx - gap + 6, sy, size);
        sx += size + 6 + 14 - gap;
        for (let i = 0; i < ACTION_PASSIVE_COUNT; i++) {
            const s = hud.passive[i];
            const cx = sx + 20, cy = sy + size / 2;
            g.fillStyle = s && !s.locked ? '#1f1b16' : '#141210';
            g.beginPath();
            g.arc(cx, cy, 19, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = s && !s.locked ? P.frameEdge : '#3a3229';
            g.stroke();
            g.textAlign = 'center';
            if (s && !s.locked) {
                const ic = s.def && typeof ActionIcons !== 'undefined' ? ActionIcons.forSkill(s.def, 64) : null;
                if (ic) {
                    g.save();
                    g.beginPath();
                    g.arc(cx, cy, 17, 0, Math.PI * 2);
                    g.clip();
                    g.drawImage(ic, cx - 19, cy - 19, 38, 38);
                    g.restore();
                } else {
                    g.font = '17px serif';
                    g.fillStyle = P.text;
                    g.fillText(s.icon || '✧', cx, cy + 1);
                }
                if (s.cdTotal > 0) this.drawCooldown(g, cx, cy, 19, s.cdLeft / s.cdTotal);
            } else {
                g.font = '12px serif';
                g.fillStyle = '#4a4036';
                g.fillText(s ? '🔒' : '·', cx, cy + 1);
            }
            sx += 46;
        }
    },

    drawRelicSlot(g, sx, sy, size) {
        const P = ACTION_PALETTE;
        const raw = this.relicData();
        const r = raw && !raw.empty ? raw : null;
        const usable = !!(r && r.usable && (r.charges ?? 1) > 0);
        g.fillStyle = usable ? '#2a1f16' : '#141210';
        g.fillRect(sx, sy, size, size);
        g.strokeStyle = usable ? P.gold : '#3a3229';
        g.lineWidth = usable ? 1.5 : 1;
        g.strokeRect(sx + 0.5, sy + 0.5, size - 1, size - 1);
        g.lineWidth = 1;
        g.textAlign = 'center';
        if (r) {
            g.globalAlpha = usable ? 1 : 0.35;
            const ric = r.def && typeof ActionIcons !== 'undefined' ? ActionIcons.forSkill(r.def, 64) : null;
            if (ric) g.drawImage(ric, sx + 2, sy + 2, size - 4, size - 4);
            else {
                g.font = '24px serif';
                g.fillStyle = P.text;
                g.fillText(r.icon || '✴', sx + size / 2, sy + size / 2 + 1);
            }
            g.globalAlpha = 1;
            const total = r.cdTotal || 0;
            if (r.cdLeft > 0 && total > 0) {
                g.fillStyle = P.cooldown;
                g.fillRect(sx, sy, size, size * Math.min(1, r.cdLeft / total));
                g.font = '13px serif';
                g.fillStyle = P.text;
                g.fillText(r.cdLeft >= 1 ? String(Math.ceil(r.cdLeft)) : r.cdLeft.toFixed(1), sx + size / 2, sy + size / 2 + 1);
            }
            if (!usable) {
                g.fillStyle = 'rgba(20,18,16,.55)';
                g.fillRect(sx, sy, size, size);
            }
            if (r.charges != null) {
                g.fillStyle = '#0c0a08';
                g.fillRect(sx + size - 22, sy + size - 14, 22, 14);
                g.font = '10px serif';
                g.fillStyle = usable ? P.gold : P.dim;
                g.fillText(`${r.charges}/${r.maxCharges ?? r.charges}`, sx + size - 11, sy + size - 6.5);
            }
            this.hudSlots.push({ x: sx, y: sy, w: size, h: size, index: 'relic', action: 'relic' });
        } else {
            g.font = '12px serif';
            g.fillStyle = '#4a4036';
            g.fillText('—', sx + size / 2, sy + size / 2 + 1);
        }
        g.fillStyle = '#0c0a08';
        g.fillRect(sx, sy, 14, 14);
        g.font = '10px serif';
        g.fillStyle = P.gold;
        g.fillText('R', sx + 7, sy + 7.5);
    },

    drawTouch(g) {
        const T = this.touchLayout();
        const ring = (b, label, alpha = 0.35) => {
            g.fillStyle = `rgba(30,26,22,${alpha})`;
            g.beginPath();
            g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = 'rgba(181,154,99,.5)';
            g.stroke();
            if (label) {
                g.font = '14px serif';
                g.textAlign = 'center';
                g.fillStyle = ACTION_PALETTE.text;
                g.fillText(label, b.x, b.y + 1);
            }
        };
        ring(T.stick, '');
        const s = this.input.stick;
        ring({ x: T.stick.x + s.x * T.stick.r * 0.6, y: T.stick.y + s.y * T.stick.r * 0.6, r: 26 }, '', 0.6);
        ring(T.attack, 'Đánh');
        ring(T.dodge, 'Né');
        ring(T.parry, 'Đỡ');
        const relic = this.relicData();
        if (relic && !relic.empty) ring(T.relic, 'R');
    }
};

/* ---------- nối vào luồng trận cũ: dựng đội hình, kết thúc giống lbEndBattle ---------- */
function actionBattleFromEnemy(enemy, opts = {}) {
    enemy = enemy || (typeof state !== 'undefined' ? state.currentEnemy : null);
    if (!enemy) { if (typeof log === 'function') log('Không có kẻ thù để giao chiến.'); return false; }
    if (enemy.isPvP && !opts.pvp) return false;
    if (ActionArena.running) return false;
    if (window.__boardBattle && window.__boardBattle.running) return false;
    if (!opts.pvp && !opts.instance && typeof actionFieldTakeEnemy === 'function' && actionFieldTakeEnemy(enemy)) return true;
    state.currentEnemy = enemy;
    window._battleActive = true;
    if (window.stopAutoTrainingHard) window.stopAutoTrainingHard();
    if (typeof ensureBoardState === 'function') ensureBoardState();

    const remote = !!(opts.pvp && opts.remote);
    const base = actionPlayerCombatant();
    const allyBases = enemy.duel || remote ? [] : actionAllyCombatants(base);
    const members = typeof enemyPackMembers === 'function' ? enemyPackMembers(enemy) : [enemy, ...(enemy.escorts || [])];
    const foeBases = members.map(m => (typeof lbBuildEnemyCombatant === 'function' ? lbBuildEnemyCombatant(m) : null));
    let ownBond = null;
    if (typeof lbApplyTeamBonds === 'function' && typeof lbBuildPlayerCombatant === 'function') {
        ownBond = lbApplyTeamBonds([base, ...allyBases])[0];
        if (foeBases.every(Boolean)) lbApplyTeamBonds(foeBases);
    }
    const player = actionPlayerEntity(base);
    const allies = allyBases.map(actionAllyEntity);
    const foes = members.map((m, i) => actionFoeEntity(m, foeBases[i], { remote: remote && i === 0 }));
    const started = ActionArena.start({ player, allies, foes, enemy, onEnd: (result, summary) => (opts.pvp ? actionFinishPvp(result, summary) : actionFinishBattle(enemy, result, summary)) });
    if (!started) { window._battleActive = !!state.currentEnemy; return false; }
    ActionArena.pvp = !!opts.pvp;
    ActionArena.remotePvp = remote;
    if (typeof syncBattleOverlay === 'function') syncBattleOverlay();
    if (typeof log === 'function') {
        log(`⚔️ Khai chiến: ${1 + allies.length} đấu ${foes.length}!`);
        if (ownBond?.sinh) log('🌱 Đồng đội tương sinh: sức mạnh +10%.');
        if (ownBond?.khac) log('⚡ Đồng đội tương khắc: phòng thủ -5%.');
        if (ownBond?.five) log('☯️ Đủ ngũ hành: sức mạnh và HP +15%.');
    }
    return true;
}

/* PvP: mỗi bên đấu hóa thân của bên kia, ai xong trước báo kết quả cho cả hai */
function actionPvpBattle(enemy, opts = {}) {
    return actionBattleFromEnemy(enemy, Object.assign({}, opts, { pvp: true }));
}

function actionRemoteFoe() {
    return ActionArena.running ? (ActionArena.foes || []).find(f => f.remote) || null : null;
}

function actionFinishPvp(result, summary) {
    if (typeof pvpNetArenaEnd === 'function' && pvpNetArenaEnd(result, summary)) return;
    ActionArena.pvp = false;
    ActionArena.remotePvp = false;
    window._battleActive = false;
    if (summary?.timeout) {
        const foe = summary.foes[0];
        const mine = summary.player.hp / summary.player.maxHp, theirs = foe ? Math.max(0, foe.hp) / foe.maxHp : 0;
        result = mine > theirs ? 'win' : mine < theirs ? 'lose' : 'draw';
    }
    if (typeof pvpSession === 'undefined' || !pvpSession.active) { if (typeof renderAll === 'function') renderAll(); return; }
    if (result === 'win') {
        log('🎉 Ngươi hạ được hóa thân của đối thủ, thắng PvP!');
        grantPvpWinReward();
        pvpRelay('end', { result: 'lose' });
        endPvPSession();
    } else if (result === 'draw') {
        log('🤝 Hết giờ, trận PvP hòa.');
        pvpRelay('end', { result: 'draw' });
        endPvPSession();
    } else pvpBoardLost();
    if (typeof renderAll === 'function') renderAll();
}

function actionFinishBattle(enemy, result, summary) {
    window._battleActive = false;
    if (result === 'flee') {
        if (!enemy?.worldBoss) {
            if (typeof coopFinish === 'function') coopFinish(false);
            if (state.currentEnemy && typeof runFromBattle === 'function') runFromBattle();
            else if (typeof renderAll === 'function') renderAll();
            return;
        }
        result = 'lose';
    }
    if (typeof coopBattleEnd === 'function') coopBattleEnd(result, enemy);
    state.hp = Math.max(0, Math.floor(summary.player.hp));
    if (enemy) enemy.hp = Math.max(0, Math.floor(summary.foes.reduce((sum, f) => sum + Math.max(0, f.hp) / (f.hpScale || 1), 0)));

    if (enemy?.worldBoss) {
        if (typeof finishWorldBossFight === 'function') finishWorldBossFight(enemy, result);
        if (typeof renderAll === 'function') renderAll();
        return;
    }

    if (result === 'win') {
        if (typeof winBattle === 'function' && enemy) winBattle(enemy);
        state.hp = state.totalMaxHp;
        state.currentEnemy = null;
        if (typeof log === 'function') log('🔥 Khí huyết sôi trào — HP hồi phục toàn phần sau chiến thắng!');
        const elite = enemy && enemy.tier && enemy.tier !== 'Thường';
        if (Math.random() < (elite ? 0.6 : 0.1) && typeof showActionRewardChoice === 'function') showActionRewardChoice('Chiến thắng');
        else if (Math.random() < 0.15 && typeof grantGemDrop === 'function') grantGemDrop({ source: 'Chiến thắng' });
    } else {
        if (enemy) window.__lastDeathInfo = { enemyName: enemy.name || 'Kẻ thù không rõ', killMethod: 'Giao chiến' };
        state.currentEnemy = null;
        if (enemy && enemy.scriptedLoss) onScriptedLoss(enemy);
        else if (typeof loseBattle === 'function') loseBattle();
        if (enemy?.huVoEnd) huVoFallBack(enemy.bossId);
        if (enemy?.huVoFoe) loseToHuVoDisciple();
    }
    if (typeof renderAll === 'function') renderAll();
}

if (typeof window !== 'undefined') Object.assign(window, { ActionArena, actionBattleFromEnemy, actionFinishBattle, actionPvpBattle, actionFinishPvp, actionRemoteFoe, actionTimeToKill, actionTouchLayout, ACTION_BALANCE });
if (typeof module !== 'undefined' && module.exports) module.exports = { ACTION_BALANCE, actionTimeToKill };
