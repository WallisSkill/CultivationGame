/* ===========================================================
   NPC ĐỒNG HÀNH — đi cùng người chơi qua từng vùng, qua cổng và Đài Dịch Chuyển.
   - Đi theo bằng A* (actionSteerTo), giữ 80–130px, vòng qua đá.
   - Đánh cùng (chỉ số từ FE_ALLY_STAT), bị thương, ngã thì phải lại gần đỡ dậy.
   - Tụt xa hay kẹt thì ngự kiếm bay tới cạnh người chơi.
   - Trạng thái: follow, wait, guard, flee, fallen, leave. Lưu ở state.companion.
=========================================================== */
const CMP = {
    near: 80, far: 130, catchUp: 260, lose: 640, stuckMs: 2200, flyMs: 900, dropMs: 1100, ringMs: 1300,
    fightR: 420, guardR: 300, waitR: 150, fleeHp: 0.22, calmHp: 0.5, regen: 0.04, reviveR: 95, reviveMs: 2000, reviveHp: 0.35,
    barkMs: 3600, barkGap: 9000, foeGap: 14000, lowGap: 16000, lowHp: 0.3, saveMs: 1000, trail: 34
};
const CMP_STATES = ['follow', 'wait', 'guard', 'flee', 'fallen', 'leave'];
FE_ALLY_STAT.companion = { atk: 0.42, hp: 1.6, def: 0.9 };

/* Câu nói theo tình huống. NPC có giọng riêng thì dùng trước, không thì dùng câu chung */
const CMP_LINES = {
    any: {
        enter: ['Nơi này lạ quá, đi sát nhau.', 'Ta đi sau, ngươi mở đường.', 'Cẩn thận dưới chân.'],
        foe: ['Có địch! Ta yểm trợ.', 'Chúng tới rồi. Đừng để bị vây.', 'Ta lo bên sườn!'],
        low: ['Ngươi chảy máu nhiều quá, lùi lại!', 'Đừng liều! Thở đã rồi đánh.'],
        hurt: ['Ta... không trụ được lâu nữa!', 'Lùi một chút, ta bị thương rồi.'],
        fall: ['Ta... ngã rồi...'],
        revive: ['Cảm ơn... ta vẫn đi được.', 'Chưa chết được đâu. Đi tiếp.'],
        catchUp: ['Đợi ta với!', 'Ngự kiếm đây, tới ngay!'],
        arrive: ['Tới rồi.', 'Đến nơi rồi, nhìn quanh xem.'],
        wait: ['Ta đợi ở đây.'],
        guard: ['Ta giữ chỗ này, ngươi cứ làm việc.']
    },
    to_dao: {
        enter: ['Đi sau ta nửa bước, nhìn chân ta mà theo.', 'Rừng này ta từng đi. Đừng tách ra.'],
        foe: ['Kiếm ra khỏi vỏ thì đừng nghĩ nhiều!', 'Bên trái để ta, đệ lo bên phải.'],
        low: ['Sư đệ! Lùi lại, để ta chặn!', 'Đệ mà ngã thì ta về ăn nói sao với chưởng môn?'],
        revive: ['Mất mặt quá... đừng kể với ai nhé.'],
        catchUp: ['Đi nhanh quá rồi, sư đệ!']
    },
    tieu_nguu: {
        enter: ['Ca ca, chỗ này tối quá...', 'Ta nhớ đường mà. Chắc vậy.'],
        foe: ['Á! Chúng tới kìa!', 'Ta núp sau ca ca nhé!'],
        low: ['Ca ca chảy máu rồi! Bà dặn ta mang thuốc... ta quên mất.'],
        revive: ['Ta không khóc đâu. Gió thổi bụi vào mắt thôi.'],
        catchUp: ['Ca ca đợi ta!']
    },
    duong_tieu_hoa: {
        enter: ['Ngửi thấy mùi lưu huỳnh không? Gần khe lửa rồi.', 'Đi theo vệt đá đỏ, đừng giẫm chỗ bốc khói.'],
        foe: ['Hỏa Ma! Đừng để chúng ôm lấy người!', 'Ta ném phù nước, ngươi chém!'],
        low: ['Uống đan đi! Ta không muốn khiêng xác về Đan Các.'],
        revive: ['Lửa chưa đốt nổi ta đâu.']
    },
    lam_tieu_vu: {
        enter: ['Đường này mẹ ta vẫn đi chợ...', 'Sư huynh, ta đi nhanh được, đừng lo.'],
        foe: ['Bọn chúng lại tới đòi phí qua đường!', 'Ta tuy yếu, nhưng không bỏ chạy!'],
        low: ['Sư huynh lùi lại, để ta đỡ một chiêu!'],
        revive: ['Ta ổn. Mẹ còn đợi.']
    }
};

function cmpLine(npc, kind) {
    const own = CMP_LINES[npc]?.[kind];
    const pool = own && own.length ? own : CMP_LINES.any[kind] || [];
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : '';
}

function cmpName(d) {
    return NPCS[d?.npc]?.name || d?.name || 'Đồng hành';
}

const Companion = {
    ent: null,
    world: null,
    locId: null,
    fly: null,
    ring: null,
    bark: null,
    arrival: 'walk',
    lastBarkAt: 0,
    foeAt: 0,
    lowAt: 0,
    savedAt: 0,
    revive: 0,
    hadFoes: false,
    blockedFor: 0,
    trail: [],
    queue: [],

    data() {
        const d = typeof state !== 'undefined' ? state.companion : null;
        return d && d.npc && CMP_STATES.includes(d.state) && d.state !== 'leave' ? d : null;
    },

    /* ---------- vào đội, rời đội, đổi trạng thái ---------- */
    join(npc, opts = {}) {
        state.companion = { npc, quest: opts.quest || null, state: 'follow', hp: 1, falls: 0, at: null, stat: opts.stat || 'companion', path: opts.path || null };
        this.despawn();
        this.arrival = opts.arrival || 'walk';
        log(`👥 ${cmpName(state.companion)} đi cùng ngươi.`);
        if (typeof renderAll === 'function') renderAll();
    },

    leave(text) {
        const d = this.data();
        if (!d) return;
        if (text) this.say(text, true);
        log(`👋 ${cmpName(d)} rời đội.`);
        const e = this.ent;
        const home = typeof sceneState !== 'undefined' && this.locId === state.location ? (sceneState.spots || []).find(s => s.cmpHidden && s.npc === d.npc) : null;
        if (e && this.world && e.state !== 'dead') {
            /* Đi bộ về chỗ đứng của mình (nếu ở vùng này) hoặc ra xa một đoạn rồi mới khuất, không vụt tắt tại chỗ */
            e.cmpLeaving = home ? { at: this.world.now, x: home.x, y: home.y + (typeof SCENE_NPC_FOOT !== 'undefined' ? SCENE_NPC_FOOT : 0), spot: home }
                : { at: this.world.now, x: e.x + (e.x < this.world.player.x ? -420 : 420), y: e.y + 60 };
            e.companion = false;
            this.ent = null;
        } else this.despawn();
        state.companion = null;
        if (!home) this.restoreSpots();
        if (typeof renderAll === 'function') renderAll();
    },

    setState(next, at = null) {
        const d = this.data();
        if (!d || !CMP_STATES.includes(next)) return;
        d.state = next;
        const p = this.world?.player;
        d.at = next === 'wait' || next === 'guard' ? (at || { loc: state.location, x: this.ent?.x ?? p?.x ?? 0, y: this.ent?.y ?? p?.y ?? 0 }) : null;
        if (next === 'wait') this.say(cmpLine(d.npc, 'wait'));
        if (next === 'guard') this.say(cmpLine(d.npc, 'guard'));
    },

    /* Câu nói xếp hàng: câu đang hiện nói xong mới tới câu sau, không đè nhau */
    say(text, force = false) {
        if (!text) return;
        const line = typeof storyText === 'function' ? storyText(text) : text;
        const now = this.world?.now ?? 0;
        const busy = this.bark && now < this.bark.until;
        /* 'now': chuyện mới thay chuyện cũ, bỏ các câu đang chờ */
        if (force === 'now') this.queue = [];
        else if (busy) {
            if (!force || this.bark.text === line || this.queue.includes(line)) return;
            this.queue.push(line);
            if (this.queue.length > 3) this.queue.shift();
            return;
        }
        this.lastBarkAt = now;
        this.bark = { text: line, until: now + CMP.barkMs };
    },

    nextBark(now) {
        if (this.bark && now < this.bark.until) return;
        this.bark = null;
        const line = this.queue.shift();
        if (line) { this.bark = { text: line, until: now + CMP.barkMs }; this.lastBarkAt = now; }
    },

    /* ---------- thực thể trên bản đồ ---------- */
    makeEntity(F, d, at) {
        const p = F.player;
        const k = FE_ALLY_STAT[d.stat] || FE_ALLY_STAT.companion;
        const npc = NPCS[d.npc] || {};
        const look = npc.look || (typeof NPC_LOOK === 'function' ? NPC_LOOK('m', 2, '#1b1b22', '#3e5a52', { weapon: 'sword' }) : null);
        const maxHp = Math.max(1, Math.round(p.maxHp * k.hp));
        const c = {
            name: cmpName(d), hp: maxHp, maxHp, atk: Math.max(1, Math.round(p.atk * k.atk)), def: Math.round(p.def * k.def),
            realmIndex: p.realmIndex, realmStage: p.realmStage, elements: p.elements, rootRank: p.rootRank, path: d.path || null, viewLook: look
        };
        const e = actionAllyEntity(c);
        e.hp = Math.max(1, Math.round(maxHp * Math.max(0.05, Math.min(1, d.hp ?? 1))));
        Object.assign(e, { x: at.x, y: at.y, look, companion: true, evRole: 'companion', title: npc.title || null, facing: Math.PI / 2 });
        return e;
    },

    despawn() {
        const F = this.world;
        if (F && this.ent) F.allies = (F.allies || []).filter(a => a !== this.ent);
        this.ent = null;
        this.fly = null;
    },

    sideSpot(F, dist = 100) {
        const p = F.player;
        const back = (p.facing ?? -Math.PI / 2) + Math.PI;
        for (const off of [0, 0.7, -0.7, 1.4, -1.4, Math.PI]) {
            const a = back + off;
            const x = p.x + Math.cos(a) * dist, y = p.y + Math.sin(a) * dist * 0.7;
            if (!F.blocked || !F.blocked(x, y, 18)) return { x, y };
        }
        return { x: p.x + 40, y: p.y + 30 };
    },

    /* Hiện ra bên cạnh người chơi: trận pháp sau dịch chuyển, ngự kiếm hạ xuống sau khi qua cổng, đi bộ vào nếu đi đường thường */
    spawn(F, d) {
        const spot = d.at && d.at.loc === F.locId ? { x: d.at.x, y: d.at.y } : this.sideSpot(F);
        const e = this.makeEntity(F, d, spot);
        F.allies.push(e);
        this.ent = e;
        this.world = F;
        this.locId = F.locId;
        this.blockedFor = 0;
        if (d.state === 'fallen') { d.state = 'follow'; }
        if (d.at && d.at.loc === F.locId) { this.arrival = 'walk'; return; }
        const how = this.arrival;
        this.arrival = 'walk';
        if (how === 'tran') {
            this.ring = { x: spot.x, y: spot.y, t0: F.now };
            e.cmpFade = { t0: F.now, dur: CMP.ringMs * 0.6 };
        } else if (how === 'kiem') {
            e.x = spot.x + 160;
            e.y = spot.y - 320;
            this.startFly(F, CMP.dropMs, true);
        }
        const loc = LOCATIONS[F.locId];
        const lead = typeof questBeatLead === 'function' ? questBeatLead(F.locId) : null;
        /* Câu nói lúc chưa có mặt (trên đường) được nói ngay khi hiện ra */
        if (this.bark) this.bark.until = F.now + CMP.barkMs;
        if (lead) this.say(lead, true);
        else if (!this.bark && !this.queue.length) this.say(cmpLine(d.npc, 'enter') || (loc ? `Tới ${loc.name} rồi.` : ''), true);
    },

    startFly(F, dur = CMP.flyMs, quiet = false) {
        const e = this.ent;
        if (!e) return;
        this.fly = { x0: e.x, y0: e.y, t0: F.now, dur };
        e.flying = true;
        e.flyState = 'fly_sword';
        e.nav = null;
        if (!quiet) this.say(cmpLine(this.data()?.npc, 'catchUp'));
    },

    stepFly(F, now) {
        const e = this.ent, f = this.fly;
        const goal = this.sideSpot(F, 90);
        const t = Math.min(1, (now - f.t0) / f.dur);
        const k = t * t * (3 - 2 * t);
        const px = e.x, py = e.y;
        e.x = f.x0 + (goal.x - f.x0) * k;
        e.y = f.y0 + (goal.y - f.y0) * k;
        e.vx = (e.x - px) * 60;
        e.vy = (e.y - py) * 60;
        if (Math.abs(e.vx) > 1) e.facing = Math.atan2(e.vy, e.vx);
        e.cmpLift = Math.sin(Math.PI * t) * 46 + (1 - t) * 20;
        if (t >= 1) {
            this.fly = null;
            e.flying = false;
            e.flyState = null;
            e.cmpLift = 0;
            e.vx = e.vy = 0;
            if (F.blocked && F.blocked(e.x, e.y, e.r || 18)) Object.assign(e, this.sideSpot(F, 60));
            this.ring = { x: e.x, y: e.y, t0: now, small: true };
        }
    },

    /* ---------- mỗi bước của ActionField ---------- */
    step(F, now, dt) {
        this.world = F;
        const leaving = (F.allies || []).filter(a => a.cmpLeaving);
        leaving.forEach(a => {
            actionSteerTo(F.ctx, a, a.cmpLeaving, 0.8);
            if (now - a.cmpLeaving.at > 6000 || actionDist(a, a.cmpLeaving) < 30) {
                F.allies = F.allies.filter(x => x !== a);
                if (a.cmpLeaving.spot) { a.cmpLeaving.spot.hidden = false; a.cmpLeaving.spot.cmpHidden = false; }
            }
        });
        this.nextBark(now);
        const d = this.data();
        if (!d) { if (this.ent && !this.ent.cmpLeaving) this.despawn(); return; }
        if (this.ent && (this.locId !== F.locId || !F.allies.includes(this.ent) && this.ent.state !== 'dead')) this.ent = null;
        if (!this.ent) {
            if (typeof sceneState !== 'undefined' && sceneState.pendingTeleportArrive) return;
            if (typeof teleportFx !== 'undefined' && teleportFx.arrive) return;
            if ((d.state === 'wait' || d.state === 'guard') && d.at && d.at.loc !== F.locId) return;
            this.spawn(F, d);
            this.hideSpots(d);
            return;
        }
        const e = this.ent, p = F.player;
        if (d.state === 'fallen') return this.stepFallen(F, d, now, dt);
        if (e.state === 'dead') return;
        if (this.fly) { this.stepFly(F, now); this.save(F, now); return; }
        const dist = actionDist(e, p);
        const foes = this.foes(F, e);
        /* Trạng thái chạy trốn khi máu thấp, hết địch hoặc hồi lại thì theo tiếp */
        const ratio = e.hp / e.maxHp;
        if (d.state === 'follow' && ratio < CMP.fleeHp && foes.length) { d.state = 'flee'; this.say(cmpLine(d.npc, 'hurt'), true); }
        if (d.state === 'flee' && (!foes.length || ratio > CMP.calmHp)) d.state = 'follow';
        /* Tụt xa, kẹt hay người chơi bay đi: ngự kiếm tới */
        const following = d.state === 'follow' || d.state === 'flee';
        if (following) {
            const moving = Math.hypot(e.vx || 0, e.vy || 0) > 12;
            this.blockedFor = dist > CMP.catchUp && !moving ? this.blockedFor + dt * 1000 : 0;
            if (dist > CMP.lose || this.blockedFor > CMP.stuckMs || (p.flying && dist > CMP.catchUp) || (e.nav?.stuck || 0) > 4 && dist > CMP.catchUp) {
                this.blockedFor = 0;
                if (e.nav) e.nav.stuck = 0;
                this.startFly(F, Math.min(1500, CMP.flyMs + dist * 0.4));
                return;
            }
        }
        /* Hồi máu khi yên */
        if (now - F.calmAt > 3000 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * CMP.regen * dt);
        /* Câu nói tình huống */
        if (foes.length && !this.hadFoes && now - this.foeAt > CMP.foeGap) { this.foeAt = now; this.say(cmpLine(d.npc, 'foe')); }
        this.hadFoes = foes.length > 0;
        if (p.state !== 'dead' && p.hp / p.maxHp < CMP.lowHp && now - this.lowAt > CMP.lowGap) { this.lowAt = now; this.say(cmpLine(d.npc, 'low'), true); }
        this.save(F, now);
    },

    foes(F, e) {
        const p = F.player;
        return F.ctx.opponentsOf(e).filter(f => !f.idleWander && !f.structure && Math.hypot(f.x - p.x, f.y - p.y) < CMP.fightR + 200);
    },

    save(F, now) {
        const d = this.data();
        if (!d || !this.ent || now - this.savedAt < CMP.saveMs) return;
        this.savedAt = now;
        d.hp = Math.round(this.ent.hp / this.ent.maxHp * 100) / 100;
    },

    /* Ngã: nằm tại chỗ, người chơi đứng cạnh khi đã hết địch để đỡ dậy */
    onFall(F, e) {
        const d = this.data();
        if (!d || e !== this.ent) return;
        d.state = 'fallen';
        d.falls = (d.falls || 0) + 1;
        d.hp = 0;
        d.at = { loc: F.locId, x: e.x, y: e.y };
        this.revive = 0;
        this.say(cmpLine(d.npc, 'fall'), true);
        if (d.quest) state.flags[`${d.quest}_fell`] = true;
        log(`🩸 ${cmpName(d)} trọng thương ngã xuống. Đánh lui địch rồi lại gần để đỡ dậy.`);
    },

    stepFallen(F, d, now, dt) {
        const e = this.ent, p = F.player;
        const near = Math.hypot(p.x - e.x, p.y - e.y) < CMP.reviveR;
        const calm = !F.anyEngaged();
        this.revive = near && calm ? this.revive + dt * 1000 : Math.max(0, this.revive - dt * 500);
        if (this.revive < CMP.reviveMs) return;
        this.revive = 0;
        F.allies = F.allies.filter(a => a !== e);
        d.state = 'follow';
        d.hp = CMP.reviveHp;
        d.at = null;
        const ne = this.makeEntity(F, d, { x: e.x, y: e.y });
        F.allies.push(ne);
        this.ent = ne;
        this.say(cmpLine(d.npc, 'revive'), true);
    },

    /* Bỏ đi khi đồng hành còn nằm đó: bị bỏ lại, hậu quả ghi vào cờ của nhiệm vụ */
    onLeaveZone(F) {
        const d = this.data();
        if (!d) return;
        if (d.state === 'fallen') {
            if (d.quest) state.flags[`${d.quest}_lost`] = true;
            log(`💀 Ngươi bỏ ${cmpName(d)} nằm lại ở ${LOCATIONS[F.locId]?.name || 'nơi cũ'}.`);
            state.companion = null;
            this.despawn();
            this.restoreSpots();
            return;
        }
        this.despawn();
        if (d.state === 'follow' || d.state === 'flee') this.arrival = this.arrival === 'walk' ? 'kiem' : this.arrival;
    },

    /* NPC đang đi cùng thì không đứng ở chỗ cũ trong cảnh */
    hideSpots(d) {
        if (typeof sceneState === 'undefined') return;
        (sceneState.spots || []).forEach(s => { if (s.npc === d.npc && !s.hidden) { s.hidden = true; s.cmpHidden = true; } });
    },

    restoreSpots() {
        if (typeof sceneState === 'undefined') return;
        (sceneState.spots || []).forEach(s => { if (s.cmpHidden) { s.hidden = false; s.cmpHidden = false; } });
    },

    /* ---------- trí khôn ---------- */
    think(ctx, e, dt, now, base) {
        if (e.cmpLeaving) return;
        const d = this.data();
        if (!d || this.fly || e !== this.ent) return actionHold(e);
        const p = ctx.player;
        const foes = this.foes(ctx.arena || this.world, e);
        if (d.state === 'flee') {
            const near = actionNearest(e, foes);
            if (near) actionSteer(e, actionAngle(near, e), 1.05);
            else actionSteerTo(ctx, e, p, 1.0);
            return;
        }
        if (d.state === 'wait' || d.state === 'guard') {
            const at = d.at || { x: e.x, y: e.y };
            const r = d.state === 'guard' ? CMP.guardR : CMP.waitR;
            const list = foes.filter(f => Math.hypot(f.x - at.x, f.y - at.y) < r);
            if (list.length && d.state === 'guard') return base(Object.create(ctx, { opponentsOf: { value: () => list } }), e, dt, now);
            if (Math.hypot(e.x - at.x, e.y - at.y) > 24) actionSteerTo(ctx, e, at, 0.8);
            else { actionHold(e); if (p) e.facing = actionAngle(e, p); }
            return;
        }
        const dist = actionDist(e, p);
        if (foes.length && dist < CMP.fightR + 80) return base(Object.create(ctx, { opponentsOf: { value: () => foes } }), e, dt, now);
        /* Giữ 80–130px: quá xa thì đi tới (A* vòng qua đá), đủ gần thì đứng, sát quá thì nhích ra */
        if (dist > CMP.far || (e.cmpWalking && dist > (CMP.near + CMP.far) / 2)) {
            e.cmpWalking = true;
            const speed = dist > CMP.catchUp ? 1.25 : dist > CMP.far * 1.5 ? 1.05 : 0.9;
            actionSteerTo(ctx, e, p, speed);
        } else if (dist < CMP.near * 0.55) {
            e.cmpWalking = false;
            actionSteer(e, actionAngle(p, e), 0.5);
        } else {
            e.cmpWalking = false;
            actionHold(e);
            if (Math.random() < 0.02) e.facing = actionAngle(e, p);
        }
    },

    /* ---------- vẽ: nhãn trạng thái, lời nói, trận pháp, vệt kiếm, người nằm ---------- */
    units(F, units, now) {
        const d = this.data();
        const e = this.ent;
        if (this.ring) {
            const R = this.ring;
            const t = (now - R.t0) / CMP.ringMs;
            if (t >= 1) this.ring = null;
            else units.push({ y: -1e8, draw: g => this.drawRing(g, R, t) });
        }
        const gone = (F.allies || []).find(a => a.cmpLeaving);
        if (gone && this.bark && now < this.bark.until) units.push({ y: gone.y + 0.6, draw: g => F.bubble(g, gone.x, gone.y - 96, this.bark.text) });
        if (!d || !e || this.locId !== F.locId) return;
        if (d.state === 'fallen' || e.state === 'dead') {
            units.push({ y: e.y, draw: g => {
                F.drawEnt(g, e, now);
                F.label(g, `${cmpName(d)} — trọng thương`, e.x, e.y - 40, '#e89a8a', 12, true);
                if (this.revive > 0) {
                    g.strokeStyle = '#f2e2b0'; g.lineWidth = 4;
                    g.beginPath(); g.arc(e.x, e.y - 64, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.revive / CMP.reviveMs); g.stroke();
                } else F.label(g, 'Lại gần để đỡ dậy', e.x, e.y - 58, '#f2d070', 11, true);
            } });
            return;
        }
        units.push({ y: e.y + 0.6, draw: g => {
            if (this.fly && e.cmpLift) this.drawSword(g, e, now);
            if (e.cmpFade) {
                const t = (now - e.cmpFade.t0) / e.cmpFade.dur;
                if (t >= 1) e.cmpFade = null;
            }
            const tag = { wait: '⏸ đợi', guard: '🛡 giữ chỗ', flee: '! chạy' }[d.state];
            if (tag) F.label(g, tag, e.x, e.y - 100, '#f2d070', 11, true);
            if (this.bark && now < this.bark.until) F.bubble(g, e.x, e.y - (tag ? 112 : 96) - (e.cmpLift || 0), this.bark.text);
        } });
    },

    drawRing(g, R, t) {
        const a = Math.min(1, Math.sin(Math.PI * Math.min(1, t * 1.2)) * 1.4) * (R.small ? 0.6 : 1);
        const r = (R.small ? 34 : 84) * (0.6 + 0.4 * Math.min(1, t * 2));
        g.save();
        g.translate(R.x, R.y);
        g.scale(1, 0.42);
        g.strokeStyle = `rgba(242,214,140,${a})`;
        g.shadowColor = 'rgba(242,214,140,.9)';
        g.shadowBlur = 14;
        g.lineWidth = 5;
        g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 1.5;
        g.beginPath(); g.arc(0, 0, r * 0.72, 0, Math.PI * 2); g.stroke();
        if (!R.small) {
            g.rotate(t * 2.4);
            g.font = '16px serif';
            g.fillStyle = `rgba(242,226,176,${a})`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            '乾坤坎離震巽艮兌'.split('').forEach((ch, i) => {
                const ang = i / 8 * Math.PI * 2;
                g.fillText(ch, Math.cos(ang) * r * 0.86, Math.sin(ang) * r * 0.86);
            });
            g.beginPath();
            for (let i = 0; i < 9; i++) { const ang = i / 8 * Math.PI * 2 * 3; g.lineTo(Math.cos(ang) * r * 0.7, Math.sin(ang) * r * 0.7); }
            g.stroke();
        }
        g.restore();
        if (!R.small && t < 0.7) {
            const h = 220 * (1 - t);
            const grd = g.createLinearGradient(R.x, R.y - h, R.x, R.y);
            grd.addColorStop(0, 'rgba(242,226,176,0)');
            grd.addColorStop(1, `rgba(242,226,176,${0.45 * (1 - t)})`);
            g.fillStyle = grd;
            g.fillRect(R.x - 26, R.y - h, 52, h);
        }
    },

    drawSword(g, e, now) {
        const f = this.fly;
        const t = Math.min(1, (now - f.t0) / f.dur);
        g.save();
        g.strokeStyle = `rgba(200,225,240,${0.5 * (1 - t * 0.6)})`;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(f.x0, f.y0 - 10);
        g.quadraticCurveTo((f.x0 + e.x) / 2, Math.min(f.y0, e.y) - 60, e.x, e.y - 8);
        g.stroke();
        g.restore();
    },

    /* ---------- Thiên Hạ Đồ: đồng hành đi sau lưng người chơi trên đường ---------- */
    drawTravel(g, now) {
        const d = this.data();
        if (!d || d.state === 'wait' || d.state === 'guard' || typeof actionTravel === 'undefined') return;
        const T = actionTravel;
        const tr = this.trail;
        const last = tr[tr.length - 1];
        if (!last || Math.hypot(last.x - T.x, last.y - T.y) > 2) tr.push({ x: T.x, y: T.y });
        if (tr.length > 80) tr.shift();
        let need = CMP.trail, at = tr[0] || { x: T.x, y: T.y };
        for (let i = tr.length - 1; i > 0; i--) {
            const seg = Math.hypot(tr[i].x - tr[i - 1].x, tr[i].y - tr[i - 1].y);
            if (seg >= need) { const k = need / seg; at = { x: tr[i].x + (tr[i - 1].x - tr[i].x) * k, y: tr[i].y + (tr[i - 1].y - tr[i].y) * k }; break; }
            need -= seg;
            at = tr[i - 1];
        }
        if (tr.length < 2) at = { x: T.x - 18, y: T.y + 6 };
        const p = travelToScreen(at.x, at.y);
        const moving = T.keys?.size > 0 || T.auto;
        const npc = NPCS[d.npc] || {};
        const scale = Math.max(0.4, Math.min(0.85, 0.42 * (T.zoom || 1)));
        try {
            if (typeof ActionFx === 'undefined' || !ActionFx.drawEntity) throw 0;
            const pe = this.travelEnt || (this.travelEnt = { x: 0, y: 0, r: 18, side: 'ally', isNpc: true, statuses: [], cooldowns: {}, hp: 1, maxHp: 1 });
            Object.assign(pe, { look: npc.look, name: cmpName(d), state: T.mode === 'walk' ? (moving ? 'walk' : 'idle') : 'fly_sword', facing: (T.facing || 1) < 0 ? Math.PI : 0, x: 0, y: 0 });
            g.save();
            g.translate(p.x, p.y - (T.mode === 'walk' ? 0 : 10));
            g.scale(scale, scale);
            ActionFx.drawEntity(g, pe, now);
            g.restore();
        } catch (err) {
            g.fillStyle = '#e8dcc4';
            g.beginPath(); g.arc(p.x, p.y - 14, 7, 0, Math.PI * 2); g.fill();
        }
        g.font = '11px serif';
        g.textAlign = 'center';
        g.fillStyle = '#e8dcc4';
        g.fillText(cmpName(d), p.x, p.y + 12);
    }
};

/* ---------- móc vào lõi ---------- */
if (typeof window !== 'undefined') {
    window.Companion = Companion;
    if (typeof actionAllyThink === 'function') {
        const baseAllyThink = actionAllyThink;
        window.actionAllyThink = function (ctx, e, dt, now) {
            if (e.companion || e.cmpLeaving) return Companion.think(ctx, e, dt, now, baseAllyThink);
            return baseAllyThink(ctx, e, dt, now);
        };
    }
    if (typeof ActionField !== 'undefined') {
        const baseEnter = ActionField.enter;
        ActionField.enter = function (locId) {
            if (this.locId && this.locId !== locId) Companion.onLeaveZone(this);
            else Companion.despawn();
            baseEnter.call(this, locId);
            Companion.world = this;
            Companion.trail = [];
        };
        const baseStep = ActionField.fieldStep;
        ActionField.fieldStep = function (now, dt) {
            baseStep.call(this, now, dt);
            try { Companion.step(this, now, dt); } catch (err) { console.warn(err); }
        };
        const baseKill = ActionField.kill;
        ActionField.kill = function (e) {
            const was = e.state;
            baseKill.call(this, e);
            if (e.companion && was !== 'dead') Companion.onFall(this, e);
        };
        const baseUnits = ActionField.collectUnits;
        ActionField.collectUnits = function (now) {
            const units = baseUnits.call(this, now);
            try { Companion.units(this, units, now); } catch (err) { console.warn(err); }
            return units;
        };
    }
    /* Dịch chuyển: hiện ra trong trận pháp. Qua cổng, đường dài: ngự kiếm hạ xuống */
    if (typeof teleportExecute === 'function') {
        const baseTp = teleportExecute;
        window.teleportExecute = function (id, option) { Companion.arrival = 'tran'; return baseTp(id, option); };
    }
    if (typeof teleportTo === 'function') {
        const baseTo = teleportTo;
        window.teleportTo = function (...args) { Companion.arrival = 'tran'; return baseTo(...args); };
    }
    if (typeof beginRoute === 'function') {
        const baseRoute = beginRoute;
        window.beginRoute = function (...args) { Companion.arrival = 'kiem'; return baseRoute(...args); };
    }
    if (typeof travelDrawTraveler === 'function') {
        const baseTraveler = travelDrawTraveler;
        window.travelDrawTraveler = function (g, now) {
            try { Companion.drawTravel(g, now); } catch (err) { console.warn(err); }
            return baseTraveler(g, now);
        };
    }
    /* Trên Thiên Hạ Đồ người chơi đang bay: tới nơi đồng hành cũng ngự kiếm hạ xuống */
    if (typeof travelArrive === 'function') {
        const baseArrive = travelArrive;
        window.travelArrive = function (id) {
            if (typeof actionTravel !== 'undefined' && actionTravel.mode !== 'walk') Companion.arrival = 'kiem';
            return baseArrive(id);
        };
    }
}
