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
const ACTION_PASSIVE_COUNT = 4;
const ACTION_PALETTE = {
    ink: '#0d0f12', frame: '#2a221b', frameEdge: '#6b5a44', frameInner: '#16130f', text: '#d8ccb4', dim: '#8a7f6c',
    hp: '#8e3b34', hpBack: '#2b1714', qi: '#3d5f82', qiBack: '#141e2a', stamina: '#4f7350', staminaBack: '#18241a',
    shield: '#b8b08f', foe: '#9a4a40', ally: '#5b7a96', player: '#9fb59a', boss: '#a2433a', telegraph: 'rgba(150,40,32,',
    cooldown: 'rgba(8,8,10,.72)', gold: '#b59a63'
};
const ACTION_FALLBACK_SKILL = { id: '_qi_slash', name: 'Kiếm Khí Trảm', icon: '🗡️', cooldown: 4, qi: 20, power: 1.1 };
const ACTION_MOVE_KEYS = {
    KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};
const ACTION_TOUCH = { stick: { x: 130, y: ACTION_H - 130, r: 70 }, attack: { x: ACTION_W - 110, y: ACTION_H - 120, r: 52 }, dodge: { x: ACTION_W - 215, y: ACTION_H - 62, r: 34 }, parry: { x: ACTION_W - 205, y: ACTION_H - 190, r: 34 } };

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

function actionIsTyping(target) {
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || !!target?.isContentEditable;
}

function actionFmt(v) {
    if (typeof fmtVal === 'function') return fmtVal(Math.max(0, Math.round(v)));
    return String(Math.max(0, Math.round(v)));
}

const ActionArena = {
    running: false,
    ctx: null,
    W: ACTION_W,
    H: ACTION_H,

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
        this.areas = [];
        this.floats = [];
        this.onEnd = opts.onEnd || null;
        this.enemy = opts.enemy || foes[0].ref || null;
        this.locId = opts.locId || (typeof state !== 'undefined' ? state.location : null);
        this.endResult = null;
        this.timedOut = false;
        this.endAt = 0;
        this.msg = null;
        this.input = { keys: new Set(), aim: { x: ACTION_W / 2, y: ACTION_H / 2 }, attackHeld: false, queue: [], touch: false, stickId: null, stick: { x: 0, y: 0 }, attackId: null };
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
            aim: this.input.aim, fx, W: ACTION_W, H: ACTION_H, arena: this,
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
            kill: e => A.kill(e)
        };
    },

    livingFoes() { return this.foes.filter(f => f.state !== 'dead'); },
    livingFriends() { return [this.player, ...this.allies].filter(f => f.state !== 'dead'); },
    opponentsOf(e) { return (e.side === 'foe' ? this.livingFriends() : this.livingFoes()); },
    alliesOf(e) { return (e.side === 'foe' ? this.livingFoes() : this.livingFriends()); },
    sideOpponents(side) { return side === 'foe' ? this.livingFriends() : this.livingFoes(); },

    setAction(e, name, ms) {
        e.lockState = name === 'windup' ? 'attack' : name;
        e.lockUntil = this.now + ms;
        e.state = e.lockState;
        e.anim = { name, t: 0 };
    },

    spawnProjectile(o) {
        const owner = o.owner || this.player;
        const angle = o.angle ?? 0;
        const speed = o.speed ?? 500;
        const p = Object.assign({ pierce: 0, range: 600, radius: 8, power: 1, fx: actionFxId('qi', 'sword') }, o, {
            owner, side: owner.side === 'foe' ? 'foe' : 'player', x: o.x ?? owner.x, y: o.y ?? owner.y, angle, speed,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, traveled: 0, hit: new Set(), born: this.now, t: 0, dead: false,
            element: o.element || owner.elements?.[0] || null
        });
        this.projectiles.push(p);
        return p;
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
        const crit = !opts.noCrit && Math.random() < (typeof edgeCrit === 'function' ? edgeCrit(source, target) : source.crit || 0);
        const critMult = typeof edgeCritMult === 'function' ? edgeCritMult(source, target) : source.critMult || 1.5;
        const counter = source.path && target.path && typeof pathDamageMult === 'function' && typeof DAO_PATHS !== 'undefined'
            && DAO_PATHS[source.path] && DAO_PATHS[target.path] ? pathDamageMult(source.path, target.path) : 1;
        const edge = typeof edgeDamage === 'function' ? edgeDamage(source, target) : 1;
        const elemMod = opts.element && typeof calcLinhBaoElementMod === 'function' ? calcLinhBaoElementMod(source, target, opts.element) : 1;
        const reach = opts.aoe ? source.aoeBonus || 1 : source.singleBonus || 1;
        const buff = 1 + actionStatusValue(source, 'buffAtk', now);
        const grade = opts.basic && !opts.flat && source.side !== 'foe' && typeof actionGradeScale === 'function' ? actionGradeScale(source.realmIndex || 0) : 1;
        const base = (opts.flat ? 1 : source.atk) * capped * grade * (source.dmgScale || 1) * buff * counter * edge * elemMod * reach * (crit ? critMult : 1);
        let dmg = typeof computeDamage === 'function'
            ? computeDamage(base, source.elements || [], source.rootRank || 0, source.realmIndex || 0, source.realmStage || 0,
                target.def || 0, target.elements || [], target.rootRank || 0, target.realmIndex || 0, target.realmStage || 0).final
            : Math.max(1, Math.floor(base * base / Math.max(1, base + (target.def || 0))));
        dmg *= 1 + actionStatusValue(target, 'vulnerable', now);
        const dealt = this.applyRaw(target, dmg, crit ? 'crit' : null);
        const thorns = actionStatusValue(target, 'thorns', now);
        if (dealt > 0 && thorns > 0 && source !== target && source.state !== 'dead') this.applyRaw(source, dealt * thorns, 'dot');
        if (dealt > 0 && source.lifesteal && source.state !== 'dead') {
            const leech = typeof edgeLeech === 'function' ? edgeLeech(source, target, source.lifesteal) : source.lifesteal;
            this.heal(source, dealt * leech, true);
        }
        fx.spawn?.('hit', target.x, target.y - target.r * 0.6, { element: opts.element || source.elements?.[0], crit, power: capped });
        if (opts.knockback && target.state !== 'dead' && !target.boss) {
            const a = actionAngle(source, target);
            target.x += Math.cos(a) * opts.knockback;
            target.y += Math.sin(a) * opts.knockback;
        }
        if (opts.status && target.state !== 'dead') actionAddStatus(target, opts.status, now);
        return dealt;
    },

    applyRaw(target, amount, kind = null) {
        if (!target || target.state === 'dead') return 0;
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
        if (target.hp <= 0) this.kill(target);
        return dmg;
    },

    heal(target, amount, quiet = false) {
        if (!target || target.state === 'dead' || !(amount > 0)) return 0;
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
        if (e.brain) { e.brain.queue = []; e.brain.until = e.staggerUntil; }
        e.lockUntil = 0;
        e.anim = { name: 'stagger', t: 0 };
        e.state = 'stagger';
        this.cancelVisuals(e);
    },

    kill(e) {
        if (e.state === 'dead') return;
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
        this.acc += real - this.last;
        this.last = real;
        let steps = 0;
        while (this.acc >= ACTION_STEP_MS && steps < ACTION_MAX_STEPS) {
            this.now += ACTION_STEP_MS;
            this.step(this.now, ACTION_STEP_MS / 1000);
            this.acc -= ACTION_STEP_MS;
            steps++;
            if (!this.running) return;
        }
        if (steps >= ACTION_MAX_STEPS) { this.acc = 0; this.now = Math.max(this.now, real); }
        try { this.draw(); } catch (err) { console.warn(err); }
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
            const blocked = now < e.staggerUntil || now < e.stunUntil;
            if (blocked) { e.vx = 0; e.vy = 0; continue; }
            try {
                if (e.side === 'foe') actionFoeThink(ctx, e, dt, now);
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
        if (typeof coopBattleTick === 'function') { try { coopBattleTick(this.stub); } catch (err) { console.warn(err); } }
        this.checkEnd(now);
    },

    moveEntity(e, now, dt) {
        if (e.state === 'dead') return;
        if (e.dash) {
            if (now >= e.dash.until) { e.dash = null; e.vx = 0; e.vy = 0; }
            else {
                e.vx = e.dash.vx;
                e.vy = e.dash.vy;
                if (e.dash.power) {
                    for (const t of this.opponentsOf(e)) {
                        if (e.dash.hit.has(t.id) || actionDist(e, t) > e.r + t.r + 6) continue;
                        e.dash.hit.add(t.id);
                        this.dealDamage(e, t, e.dash.power, { melee: true, parryable: true, element: e.elements?.[0], knockback: 40 });
                        if (!e.dash) break;
                    }
                }
            }
        } else if (now < e.staggerUntil || now < e.stunUntil) {
            e.vx = 0; e.vy = 0;
        }
        e.x = Math.max(e.r + ACTION_EDGE, Math.min(ACTION_W - e.r - ACTION_EDGE, e.x + e.vx * dt));
        e.y = Math.max(e.r + ACTION_TOP, Math.min(ACTION_H - e.r - ACTION_EDGE, e.y + e.vy * dt));
        e.flip = Math.cos(e.facing) < 0 ? -1 : 1;
    },

    deriveState(e, now) {
        let s;
        if (e.state === 'dead') return;
        if (now < e.staggerUntil || now < e.stunUntil) s = 'stagger';
        else if (now < e.dodgeUntil) s = 'dodge';
        else if (now < e.parryUntil) s = 'parry';
        else if (now < e.lockUntil) s = e.lockState || 'attack';
        else s = Math.hypot(e.vx, e.vy) > 8 ? 'move' : 'idle';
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
                const wa = a.boss ? 0.15 : b.boss ? 0.85 : 0.5;
                a.x -= dx / d * overlap * wa;
                a.y -= dy / d * overlap * wa;
                b.x += dx / d * overlap * (1 - wa);
                b.y += dy / d * overlap * (1 - wa);
            }
        }
    },

    updateProjectiles(now, dt) {
        for (const p of this.projectiles) {
            if (p.dead) continue;
            p.t = (now - p.born) / 1000;
            if (p.homing) {
                const target = actionNearest(p, this.sideOpponents(p.side));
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
            if (p.traveled > p.range || p.x < -40 || p.y < -40 || p.x > ACTION_W + 40 || p.y > ACTION_H + 40) { p.dead = true; continue; }
            for (const t of this.sideOpponents(p.side)) {
                if (p.hit.has(t.id) || actionDist(p, t) > p.radius + t.r) continue;
                if (now < t.dodgeUntil || now < t.invulnUntil) continue;
                if (now < t.parryUntil && !p.noParry) { this.reflect(p, t); break; }
                p.hit.add(t.id);
                if (p.power > 0) this.dealDamage(p.owner, t, p.power, { element: p.element, projectile: true, status: p.status, knockback: p.knockback, aoe: p.aoe, basic: p.basic });
                if (typeof p.onHit === 'function') { try { p.onHit(t, p, this.ctx); } catch (err) { console.warn(err); } }
                if (p.pierce-- <= 0) { p.dead = true; break; }
            }
        }
        this.projectiles = this.projectiles.filter(p => !p.dead);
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
            return actionDist(a, t) <= a.radius + t.r;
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
        if (now - p.staminaAt > ACTION_STAMINA_DELAY_MS) p.stamina = Math.min(p.staminaMax, p.stamina + ACTION_STAMINA_REGEN * dt);
        p.qi = Math.min(p.qiMax, p.qi + ACTION_QI_REGEN * dt);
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
            p.vx = canAct ? mx * p.speed.move : 0;
            p.vy = canAct ? my * p.speed.move : 0;
        }
        if (!p.dash) p.facing = Math.atan2(inp.aim.y - p.y, inp.aim.x - p.x);
        for (const action of queue) {
            if (action === 'flee') { this.stop('flee'); return; }
            if (!canAct) continue;
            if (action === 'dodge') this.playerDodge(now, mx, my);
            else if (action === 'parry') this.playerParry(now);
            else if (action.startsWith('skill:')) this.playerSkill(Number(action.slice(6)));
        }
        if (inp.attackHeld && canAct && !p.dash && now >= (p.cooldowns.basic || 0)) this.playerBasic(now);
    },

    playerBasic(now) {
        const p = this.player;
        const b = ACTION_BALANCE;
        p.cooldowns.basic = now + b.basicIntervalMs / p.speed.rate;
        const angle = p.facing;
        if (p.ranged) {
            this.setAction(p, 'attack', 220);
            this.spawnProjectile({
                owner: p, x: p.x + Math.cos(angle) * p.r, y: p.y + Math.sin(angle) * p.r, angle, speed: 640, radius: 8,
                power: b.basicPower * b.rangedBasicMul, pierce: 0, range: 560, basic: true, fx: actionElementFx(p.elements?.[0])
            });
            return;
        }
        this.setAction(p, 'attack', 260);
        for (const t of this.livingFoes()) {
            if (actionInCone(p, angle, p.r + ACTION_MELEE_REACH, 1.0, t)) this.dealDamage(p, t, b.basicPower, { melee: true, basic: true, element: p.elements?.[0] });
        }
    },

    playerDodge(now, mx, my) {
        const p = this.player;
        if (now < (p.cooldowns.dodge || 0)) return;
        if (p.stamina < ACTION_DODGE_STAMINA) return this.say('Không đủ thể lực');
        const angle = Math.hypot(mx, my) > 0.1 ? Math.atan2(my, mx) : p.facing;
        const v = Math.max(ACTION_BASE_MOVE, p.speed.move) * ACTION_DODGE_SPEED;
        p.dash = { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, until: now + ACTION_DODGE_MS, dodge: true };
        p.dodgeUntil = now + ACTION_DODGE_MS;
        p.cooldowns.dodge = now + ACTION_DODGE_CD;
        p.stamina -= ACTION_DODGE_STAMINA;
        p.staminaAt = now;
        p.state = 'dodge';
        p.anim = { name: 'dodge', t: 0 };
        this.ctx.fx.spawn?.('dodge', p.x, p.y, { angle });
    },

    playerParry(now) {
        const p = this.player;
        if (now < (p.cooldowns.parry || 0)) return;
        if (p.stamina < ACTION_PARRY_STAMINA) return this.say('Không đủ thể lực');
        p.parryUntil = now + ACTION_PARRY_MS;
        p.cooldowns.parry = now + ACTION_PARRY_CD;
        p.stamina -= ACTION_PARRY_STAMINA;
        p.staminaAt = now;
        p.state = 'parry';
        p.anim = { name: 'parry', t: 0 };
    },

    slotSkill(i) {
        const id = typeof state !== 'undefined' ? state.actionSkills?.active?.[i] : null;
        if (!id || typeof ACTION_SKILLS === 'undefined' || !Array.isArray(ACTION_SKILLS)) return null;
        return ACTION_SKILLS.find(s => s.id === id) || null;
    },

    playerSkill(i) {
        const p = this.player;
        if (typeof ActionSkills === 'undefined' || typeof ActionSkills.cast !== 'function') return this.fallbackSkill(i);
        const def = this.slotSkill(i);
        const cost = def?.qi || 0;
        if (p.qi < cost) return this.say('Không đủ linh lực');
        let ok = false;
        try { ok = ActionSkills.cast(i, this.ctx); } catch (err) { console.warn(err); }
        if (!ok) return;
        p.qi -= cost;
        if (p.lockState !== 'cast' || this.now >= p.lockUntil) this.setAction(p, 'cast', 320);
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
            keyup: ev => { this.input.keys.delete(ev.code); },
            blur: () => { this.input.keys.clear(); this.input.attackHeld = false; },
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
        else if (/^(Digit|Numpad)[1-5]$/.test(code)) { if (!ev.repeat) this.input.queue.push(`skill:${Number(code.slice(-1)) - 1}`); }
        else if (code === 'Escape') this.input.queue.push('flee');
        else handled = false;
        if (handled) ev.preventDefault();
        ev.stopImmediatePropagation();
    },

    hitSlot(pt) {
        const slot = this.hudSlots.find(s => pt.x >= s.x && pt.x <= s.x + s.w && pt.y >= s.y && pt.y <= s.y + s.h);
        return slot ? slot.index : -1;
    },

    onPointerDown(ev) {
        const pt = this.toLogical(ev);
        const inp = this.input;
        if (ev.pointerType === 'touch') inp.touch = true;
        try { this.canvas.setPointerCapture(ev.pointerId); } catch (err) { }
        ev.preventDefault();
        const slot = this.hitSlot(pt);
        if (slot >= 0) { inp.queue.push(`skill:${slot}`); return; }
        if (inp.touch && ev.pointerType !== 'mouse') {
            const T = ACTION_TOUCH;
            const near = b => Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r * 1.25;
            if (near(T.attack)) { inp.attackId = ev.pointerId; inp.attackHeld = true; return; }
            if (near(T.dodge)) { inp.queue.push('dodge'); return; }
            if (near(T.parry)) { inp.queue.push('parry'); return; }
            if (pt.x < ACTION_W / 2) { inp.stickId = ev.pointerId; this.updateStick(pt); return; }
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

    onPointerUp(ev) {
        const inp = this.input;
        if (ev.pointerId === inp.stickId) { inp.stickId = null; inp.stick = { x: 0, y: 0 }; return; }
        if (ev.pointerId === inp.attackId) { inp.attackId = null; inp.attackHeld = false; return; }
        if (ev.pointerType === 'mouse' && ev.buttons === 0) inp.attackHeld = false;
    },

    updateStick(pt) {
        const s = ACTION_TOUCH.stick;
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
        const bob = e.state === 'move' ? Math.sin(e.anim.t * 14) * 2 : Math.sin(now / 400) * 1;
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
        g.textBaseline = 'middle';
        const seconds = Math.floor((now - this.startAt) / 1000);
        g.font = '13px serif';
        g.textAlign = 'left';
        g.fillStyle = P.dim;
        g.fillText(`⏱ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} · Địch còn ${this.livingFoes().length}/${this.foes.length}`, 150, 26);

        const boss = this.foes.find(f => f.boss && f.state !== 'dead') || this.foes.find(f => f.boss);
        if (boss) {
            const w = 460, x = (ACTION_W - w) / 2, y = 34;
            g.textAlign = 'center';
            g.font = '14px serif';
            g.fillStyle = P.text;
            g.fillText(boss.name, ACTION_W / 2, 18);
            g.fillStyle = 'rgba(0,0,0,.6)';
            g.fillRect(x - 1, y - 1, w + 2, 8);
            g.fillStyle = P.boss;
            g.fillRect(x, y, w * Math.max(0, boss.hp / boss.maxHp), 6);
            g.font = '11px serif';
            g.fillStyle = P.dim;
            g.fillText(`${actionFmt(Math.ceil(boss.hp))}/${actionFmt(boss.maxHp)}`, ACTION_W / 2, y + 16);
        }
        this.drawMinimap(g);
        this.drawPanel(g, now, p);
        if (now - this.startAt < ACTION_HINT_MS) {
            g.globalAlpha = Math.min(1, (ACTION_HINT_MS - (now - this.startAt)) / 1000);
            g.textAlign = 'center';
            g.font = '13px serif';
            g.fillStyle = P.dim;
            g.fillText(this.input.touch ? 'Cần trái di chuyển · Nút phải đánh, né, đỡ · Chạm ô để dùng kỹ năng'
                : 'WASD di chuyển · Chuột phải đánh · Shift né · F đỡ · 1-5 kỹ năng · Esc rút lui', ACTION_W / 2, ACTION_H - 182);
            g.globalAlpha = 1;
        }
        if (this.msg && now < this.msg.until) {
            g.textAlign = 'center';
            g.font = '14px serif';
            g.fillStyle = '#c9a77a';
            g.fillText(this.msg.text, ACTION_W / 2, ACTION_H - 200);
        }
        if (this.endResult) {
            g.textAlign = 'center';
            g.font = '34px serif';
            g.fillStyle = this.endResult === 'win' ? P.gold : P.hp;
            g.fillText(this.endResult === 'win' ? 'Đắc Thắng' : 'Bại Trận', ACTION_W / 2, ACTION_H / 2 - 60);
        }
        if (this.input.touch) this.drawTouch(g);
    },

    drawMinimap(g) {
        const w = 150, h = 84, x = ACTION_W - w - 12, y = 12;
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

    drawBar(g, x, y, w, h, value, max, color, back, label) {
        const P = ACTION_PALETTE;
        g.fillStyle = back;
        g.fillRect(x, y, w, h);
        g.fillStyle = color;
        g.fillRect(x, y, w * Math.max(0, Math.min(1, value / Math.max(1, max))), h);
        g.strokeStyle = 'rgba(0,0,0,.6)';
        g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        g.font = '11px serif';
        g.textAlign = 'left';
        g.fillStyle = P.text;
        g.fillText(label, x + 6, y + h / 2 + 0.5);
        g.textAlign = 'right';
        g.fillText(`${actionFmt(Math.ceil(value))}/${actionFmt(max)}`, x + w - 6, y + h / 2 + 0.5);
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
        const w = 560, h = 156, x = (ACTION_W - w) / 2, y = ACTION_H - h - 8;
        g.fillStyle = P.frame;
        g.fillRect(x, y, w, h);
        g.strokeStyle = P.frameEdge;
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, w - 2, h - 2);
        g.strokeStyle = 'rgba(0,0,0,.5)';
        g.lineWidth = 1;
        g.strokeRect(x + 6.5, y + 6.5, w - 13, h - 13);
        g.fillStyle = P.frameInner;
        g.fillRect(x + 8, y + 8, w - 16, h - 16);
        [[x + 4, y + 4], [x + w - 4, y + 4], [x + 4, y + h - 4], [x + w - 4, y + h - 4]].forEach(([cx, cy]) => {
            g.fillStyle = P.frameEdge;
            g.beginPath();
            g.arc(cx, cy, 3, 0, Math.PI * 2);
            g.fill();
        });
        const bx = x + 20, bw = w - 120;
        this.drawBar(g, bx, y + 16, bw, 14, p.hp, p.maxHp, P.hp, P.hpBack, 'Sinh lực');
        if (p.shield > 0) {
            g.fillStyle = 'rgba(184,176,143,.45)';
            g.fillRect(bx, y + 16, bw * Math.min(1, p.shield / p.maxHp), 3);
        }
        this.drawBar(g, bx, y + 34, bw, 12, p.qi, p.qiMax, P.qi, P.qiBack, 'Linh lực');
        this.drawBar(g, bx, y + 50, bw, 12, p.stamina, p.staminaMax, P.stamina, P.staminaBack, 'Thể lực');

        const pip = (cx, cy, label, cdKey, total) => {
            g.fillStyle = '#1d1915';
            g.beginPath();
            g.arc(cx, cy, 15, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = P.frameEdge;
            g.stroke();
            this.drawCooldown(g, cx, cy, 15, ((p.cooldowns[cdKey] || 0) - now) / total);
            g.font = '10px serif';
            g.textAlign = 'center';
            g.fillStyle = P.text;
            g.fillText(label, cx, cy + 0.5);
        };
        pip(x + w - 74, y + 39, 'Né', 'dodge', ACTION_DODGE_CD);
        pip(x + w - 36, y + 39, 'Đỡ', 'parry', ACTION_PARRY_CD);

        const hud = this.hudData();
        this.hudSlots = [];
        const size = 46, gap = 8;
        let sx = x + 20;
        const sy = y + 76;
        hud.active.forEach((s, i) => {
            const qi = s.qi ?? this.slotSkill(i)?.qi ?? 0;
            g.fillStyle = s.locked ? '#141210' : '#1f1b16';
            g.fillRect(sx, sy, size, size);
            g.strokeStyle = s.locked ? '#3a3229' : P.frameEdge;
            g.strokeRect(sx + 0.5, sy + 0.5, size - 1, size - 1);
            g.textAlign = 'center';
            if (!s.locked) {
                g.font = '24px serif';
                g.fillStyle = P.text;
                g.fillText(s.icon || '✦', sx + size / 2, sy + size / 2 + 1);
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
            if (!s.locked) this.hudSlots.push({ x: sx, y: sy, w: size, h: size, index: i });
            sx += size + gap;
        });
        sx += 14;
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
                g.font = '17px serif';
                g.fillStyle = P.text;
                g.fillText(s.icon || '✧', cx, cy + 1);
                if (s.cdTotal > 0) this.drawCooldown(g, cx, cy, 19, s.cdLeft / s.cdTotal);
            } else {
                g.font = '12px serif';
                g.fillStyle = '#4a4036';
                g.fillText(s ? '🔒' : '·', cx, cy + 1);
            }
            sx += 46;
        }
    },

    drawTouch(g) {
        const T = ACTION_TOUCH;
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
    }
};

/* ---------- nối vào luồng trận cũ: dựng đội hình, kết thúc giống lbEndBattle ---------- */
function actionBattleFromEnemy(enemy, opts = {}) {
    enemy = enemy || (typeof state !== 'undefined' ? state.currentEnemy : null);
    if (!enemy) { if (typeof log === 'function') log('Không có kẻ thù để giao chiến.'); return false; }
    if (enemy.isPvP && !opts.pvp) return false;
    if (ActionArena.running) return false;
    if (window.__boardBattle && window.__boardBattle.running) return false;
    state.currentEnemy = enemy;
    window._battleActive = true;
    if (window.stopAutoTrainingHard) window.stopAutoTrainingHard();
    if (typeof ensureBoardState === 'function') ensureBoardState();

    const base = actionPlayerCombatant();
    const allyBases = enemy.duel ? [] : actionAllyCombatants(base);
    const members = typeof enemyPackMembers === 'function' ? enemyPackMembers(enemy) : [enemy, ...(enemy.escorts || [])];
    const foeBases = members.map(m => (typeof lbBuildEnemyCombatant === 'function' ? lbBuildEnemyCombatant(m) : null));
    let ownBond = null;
    if (typeof lbApplyTeamBonds === 'function' && typeof lbBuildPlayerCombatant === 'function') {
        ownBond = lbApplyTeamBonds([base, ...allyBases])[0];
        if (foeBases.every(Boolean)) lbApplyTeamBonds(foeBases);
    }
    const player = actionPlayerEntity(base);
    const allies = allyBases.map(actionAllyEntity);
    const foes = members.map((m, i) => actionFoeEntity(m, foeBases[i]));
    const started = ActionArena.start({ player, allies, foes, enemy, onEnd: (result, summary) => (opts.pvp ? actionFinishPvp(result, summary) : actionFinishBattle(enemy, result, summary)) });
    if (!started) { window._battleActive = !!state.currentEnemy; return false; }
    ActionArena.pvp = !!opts.pvp;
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
function actionPvpBattle(enemy) {
    return actionBattleFromEnemy(enemy, { pvp: true });
}

function actionFinishPvp(result, summary) {
    ActionArena.pvp = false;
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

if (typeof window !== 'undefined') Object.assign(window, { ActionArena, actionBattleFromEnemy, actionFinishBattle, actionTimeToKill, ACTION_BALANCE });
if (typeof module !== 'undefined' && module.exports) module.exports = { ACTION_BALANCE, actionTimeToKill };
