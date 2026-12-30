/* ===========================================================
   PHÁ KIẾP — độ kiếp giữa trời thì người khác tới xem, tới đánh được
   - Người chịu kiếp báo cờ (cảnh giới, tiến độ, sinh lực, chỗ ngồi) qua máy chủ cho người cùng địa điểm;
     máy người khác dựng thành một mục tiêu đánh được. Máy chủ cũ không báo `trials` thì thôi, không gửi gì.
   - Đòn đánh gửi hệ số chiêu; máy người chịu kiếp tự tính sát thương theo công thức thường rồi tự trừ máu của mình.
   - Vừa bị người đánh trúng mà sinh lực còn ở ngưỡng cut thì đứt kiếp, tổn căn cơ. Sét một mình thì không.
   - Ai đứng trong vòng kiếp đều làm lôi kiếp nặng thêm, và ăn luôn đạo lôi đó.
=========================================================== */
const PHA_KIEP = {
    cut: 0.4, flaw: 20, low: 0.05, creditMs: 10000,
    /* Một người đánh dồn tối đa burst, rồi mỗi giây perSec sinh lực tối đa của người chịu kiếp */
    burst: 0.15, perSec: 0.2, atkMax: 5, critMax: 4, statMax: 2, reach: 1500,
    /* Vòng kiếp: bầu dục đúng vùng tối trong thienkiep.js */
    circle: 330, flat: 0.55, crowdStep: 0.25, crowdMax: 2,
    flagMs: 1900, staleMs: 90000, tickMs: 1000, batchMs: 260, batch: 6, queue: 24, chaseMs: 12000
};

const PhaKiep = {
    hub: false,             // máy chủ có hiểu tin độ kiếp không
    flags: new Map(),       // id -> { r, k, h, m, at } của người đang độ kiếp cùng chỗ
    ents: new Map(),        // id -> thực thể đánh được trong ActionField.foes
    wanted: null, wantedAt: 0, struck: new Map(), queue: [], sentAt: 0,
    on: 0, flagAt: 0, foes: new Map(), last: null, inside: new Set(),

    field() { return typeof ActionField !== 'undefined' && ActionField.running && ActionField.player ? ActionField : null; },
    maxHp() { return Math.max(1, this.field()?.player.maxHp || state.totalMaxHp || 1); },
    of(id) { const f = this.flags.get(id); return f && Date.now() - f.at < PHA_KIEP.staleMs ? f : null; },
    nameOf(id) { return onlinePlayers.get(id)?.name || 'Đạo hữu'; },
    realmName(r) { return realmUnknown(r) ? RANK_UNSEEN : REALMS[r] || ''; },

    /* Lý do không được đánh người này, rỗng là được. Cả hai máy cùng xét, máy người chịu kiếp là bên quyết */
    barred(id) {
        if (roomMates().some(m => m.id === id) || coop.helpers.some(h => h.id === id) || coop.helping?.host === id) return 'Đồng đội không phá kiếp của nhau được.';
        if (sceneState.room) return PhuKhach.pvpBar(id);
        return playersHere().some(p => p.id === id) ? '' : 'Người này không còn ở đây.';
    },

    /* ---------- vòng kiếp ---------- */
    inCircle(at, q) { return Math.hypot(q.x - at.x, (q.y - at.y) / PHA_KIEP.flat) <= PHA_KIEP.circle; },
    crowd() { return playersHere().filter(p => p.x != null && this.inCircle(sceneState, { x: p.tx ?? p.x, y: p.ty ?? p.y })).length; },
    extra(n) { return Math.min(PHA_KIEP.crowdMax, Math.max(0, n) * PHA_KIEP.crowdStep); },
    boltMult() { return 1 + this.extra(this.crowd()); },

    /* ---------- phía người chịu kiếp ---------- */
    send(bolt) {
        const a = trialActive();
        if (!a || !this.hub) return;
        this.flagAt = Date.now();
        const msg = { type: 'trial_flag', r: a.realm, k: Math.round(100 * (1 - a.remaining / a.total)), h: Math.round(1000 * Math.max(0, state.hp) / this.maxHp()) / 10, m: Math.round(this.maxHp()) };
        if (!sceneState.room) Object.assign(msg, { x: Math.round(sceneState.x), y: Math.round(sceneState.y) });
        if (bolt != null) msg.bolt = bolt;
        wsSend(msg);
    },

    setHp(hp) {
        const F = this.field();
        state.hp = Math.max(1, Math.floor(hp));
        if (F) { F.player.hp = state.hp; F.syncedHp = state.hp; }
    },

    /* Mỗi đạo lôi vừa trừ máu xong: báo cho người đứng trong vòng, rồi xét đứt kiếp nếu vừa bị người đánh. Trả true là kiếp đã đứt */
    bolt() {
        this.send(this.crowd());
        if (!this.last || Date.now() - this.last.at > PHA_KIEP.creditMs || state.hp > this.maxHp() * PHA_KIEP.cut) return false;
        this.cut();
        return true;
    },

    onHit(m) {
        const F = this.field(), who = onlinePlayers.get(m.from), P = PHA_KIEP;
        if (!trialActive() || !who || !Array.isArray(m.hits)) return;
        const no = this.barred(m.from);
        if (no) { relayWorld(m.from, 'kiep', { loc: state.location, no }); return; }
        if (!F || (!sceneState.room && who.tx != null && Math.hypot(who.tx - sceneState.x, who.ty - sceneState.y) > P.reach)) return;
        F.syncFromScene();
        const p = F.player, max = this.maxHp(), now = Date.now(), known = this.foes.get(m.from), b = known || { sum: 0, at: now };
        this.foes.set(m.from, b);
        b.sum = Math.max(0, b.sum - (now - b.at) / 1000 * P.perSec * max);
        b.at = now;
        const num = (v, lo, hi) => lbClamp(Number(v) || 0, lo, hi), realm = num(m.realmIndex, 0, REALMS.length - 1), s = m.stats || {};
        const src = actionMakeEntity({
            side: 'foe', remote: true, name: cleanName(m.name), x: who.x ?? p.x + 40, y: who.y ?? p.y, atk: num(m.atk, 1, refStats(realm, 3).atk * P.atkMax),
            realmIndex: realm, realmStage: num(m.realmStage, 0, 3), rootRank: num(m.rootRank, 0, ROOT_RANKS.length - 1), elements: (m.elements || []).filter(e => ELEMENTS.includes(e)),
            path: DAO_PATHS[m.path] ? m.path : null, critMult: num(s.critMult, 1, P.critMax), trueDmg: num(s.trueDmg, 0, 0.5), may: num(s.may, 0, LUCK_POWER_MAX),
            ...Object.fromEntries(['physPen', 'magPen', 'physDmg', 'magDmg'].map(k => [k, num(s[k], 0, P.statMax)]))
        });
        const powerMax = ACTION_BALANCE.skillPowerCap * actionGradeScale(realm) * 3, landed = [];
        /* Đi đúng công thức sát thương của sàn, chỉ chặn ở bước trừ máu: không quá mức cho phép và không bao giờ chết vì người */
        const guard = Object.create(F, { applyRaw: { value: (t, amount, kind) => {
            if (t !== p) return 0;
            const before = p.hp, take = Math.floor(Math.min(amount, P.burst * max - b.sum, p.hp - max * P.low));
            if (take >= 1) { b.sum += take; F.applyRaw(p, take, kind); }
            landed.push([Math.round(before - p.hp), kind === 'crit' ? 1 : 0]);
            return before - p.hp;
        } } });
        m.hits.slice(0, P.batch).forEach(([power, crit, type, el]) => {
            /* Người gửi tung chí mạng mà chưa biết vận khí của mình: mình may hơn thì ép bớt */
            if (crit && luckGap(p, src) > 0 && Math.random() > 1 / (1 + luckGap(p, src) * LUCK_FIGHT)) crit = 0;
            guard.dealDamage(src, p, src.atk * num(power, 0, powerMax), { flat: true, parryable: true, source: 'skill', dmgType: type, element: ELEMENTS.includes(el) ? el : undefined, forceCrit: !!crit, noCrit: !crit });
        });
        this.setHp(p.hp);
        relayWorld(m.from, 'kiep', { loc: state.location, d: landed, h: Math.round(1000 * p.hp / max) / 10 });
        if (!landed.length) return;
        this.last = { id: m.from, name: src.name, at: now };
        if (!known) {
            const text = `${src.name} đang phá kiếp của ngươi! Sinh lực còn ${P.cut * 100}% là đứt kiếp`;
            log(`⚔️ ${sectEscape(text)}.`);
            showToast(text, 'warn');
            F.say(text);
        }
        if (state.hp <= max * P.cut) this.cut();
        else if (now - this.flagAt > 500) this.send();
    },

    /* Đứt kiếp: mất công chịu từ đầu, căn cơ tổn thêm nhưng không quá mức trần của Chợ Đen */
    cut() {
        const a = trialActive(), by = this.last, had = state.flaw || 0;
        if (!a || !by) return;
        state.activity = null;
        this.setHp(Math.max(state.hp, this.maxHp() * PHA_KIEP.low));
        state.flaw = Math.max(had, Math.min(MARKET_MAX_FLAW, had + (by.npc ? DO_KIEP.flaw : PHA_KIEP.flaw)));
        recalculateStats();
        if (!by.npc) wsSend({ type: 'trial_broken', by: by.id });
        DoKiep.ended(a, false);
        this.on = 0;
        this.last = null;
        const lost = state.flaw - had;
        const text = `${by.name} đánh đứt lôi kiếp ${REALMS[a.realm]} của ngươi. ${lost ? `Căn cơ tổn ${lost}%, còn ${100 - state.flaw}%` : `Căn cơ đã chạm đáy ${100 - state.flaw}%, không tổn thêm`}. Kiếp này phải chịu lại từ đầu.`;
        log(`💥 ${sectEscape(text)}`);
        showToast(`Độ kiếp bị ${by.name} phá${lost ? `, căn cơ -${lost}%` : ''}`, 'warn');
        playDialogue([['narr', text]]);
        saveProgress(true);
        renderAll();
    },

    /* ---------- tin từ máy chủ ---------- */
    note(id, t, done = false) {
        const old = this.flags.get(id);
        if (!t || !BREAKTHROUGH_TRIALS[t.r]) {
            if (!old) return;
            this.flags.delete(id);
            this.inside.delete(id);
            if (this.wanted === id) { this.wanted = null; this.field()?.say(`${this.nameOf(id)} ${done ? 'đã độ kiếp thành công' : 'không còn độ kiếp'}`); }
            return;
        }
        const num = (v, hi) => Math.max(0, Math.min(hi, Number(v) || 0));
        this.flags.set(id, { r: t.r, k: num(t.k, 100), h: num(t.h, 100), m: Math.max(1, num(t.m, Number.MAX_VALUE)), at: Date.now() });
        if (!old) log(`⚡ ${sectEscape(this.nameOf(id))} đang độ kiếp ${this.realmName(t.r)} tại đây.`);
    },

    receive(msg) {
        switch (msg.type) {
            case 'world_players': {
                this.hub = !!msg.trials;
                if (msg.loc !== state.location) return;
                const list = msg.players || [];
                [...this.flags.keys()].forEach(id => { if (!list.some(p => p.id === id && p.trial)) this.note(id, null); });
                list.forEach(p => { if (p.trial) this.note(p.id, p.trial); });
                break;
            }
            case 'world_join': case 'world_leave': this.note(msg.id || msg.player?.id, null); break;
            case 'world_trial':
                if (msg.trial) roomPlayer({ id: msg.id, x: msg.x, y: msg.y });
                this.note(msg.id, msg.trial, msg.done);
                if (msg.trial && msg.bolt != null) this.struckBy(msg.id, Number(msg.bolt) || 0);
                break;
            case 'world_trial_hit': this.onHit(msg); break;
            case 'world_trial_fail':
                if (this.wanted === msg.to) this.field()?.say(msg.why === 'busy' ? 'Đang độ kiếp, chưa đánh người khác được' : 'Người này không còn độ kiếp ở đây');
                if (msg.why !== 'busy') { if (this.wanted === msg.to) this.wanted = null; this.note(msg.to, null); }
                break;
            case 'world_trial_broken': {
                this.flags.delete(msg.id);
                if (this.wanted === msg.id) this.wanted = null;
                const at = LOCATIONS[msg.loc]?.name, name = cleanName(msg.name), by = cleanName(msg.byName);
                if (msg.id !== state.profileId) log(`💥 ${sectEscape(by)} phá kiếp ${this.realmName(msg.r)} của ${sectEscape(name)}${at ? ` tại ${at}` : ''}.`);
                if (msg.by !== state.profileId) break;
                showToast(`Phá kiếp thành công: ${name} tổn ${PHA_KIEP.flaw}% căn cơ`, 'info');
                this.field()?.say(`Lôi kiếp của ${name} đã đứt`);
            }
        }
    },

    /* Một đạo lôi vừa giáng xuống người khác: mình đứng trong vòng thì ăn cùng đạo đó theo phòng thủ của mình, không chết.
       Người cũng đang độ kiếp thì đã chịu phần nặng thêm ở lôi kiếp của chính mình */
    struckBy(id, others) {
        const F = this.field(), f = this.of(id), pl = playersHere().find(p => p.id === id);
        if (!F || !f || !pl || pl.x == null) return;
        F.ctx.fx.spawn?.('explosion', pl.x, pl.y, { element: 'Kim', radius: 46, shake: 2 });
        const p = F.player;
        if (trialActive() || state.dead || F.deadAt || window._battleActive || p.state === 'dead' || F.now < p.invulnUntil || !this.inCircle(pl, sceneState)) return;
        F.syncFromScene();
        const dmg = Math.min(p.hp - 1, Math.floor(trialBoltDamage({ ...trialFor(f.r), realm: f.r }) * (1 + this.extra(others))));
        F.calmAt = F.now;
        F.ctx.fx.spawn?.('hit', p.x, p.y - 20, { element: 'Kim', crit: true, power: 3 });
        F.ctx.fx.shake?.(6);
        if (dmg < 1) return;
        F.ctx.fx.number?.(p.x, p.y - p.r - 14, dmg, 'hurt');
        this.setHp(p.hp - dmg);
    },

    /* ---------- phía người đi phá ---------- */
    target(id) {
        const F = this.field(), pl = playersHere().find(p => p.id === id), no = this.barred(id);
        const modal = document.getElementById('playerCardModal');
        if (modal) modal.style.display = 'none';
        if (!F || !pl || pl.x == null || !this.of(id)) return showToast('Người này không còn độ kiếp ở đây.', 'warn');
        if (no) return showToast(no, 'warn');
        if (!F.readyToFight(F.canFight())) return;
        this.wanted = id;
        this.wantedAt = F.now;
        this.step(F);
        F.input.lock = this.ents.get(id) || null;
        const d = Math.hypot(pl.x - F.player.x, pl.y - F.player.y);
        if (d > 260) { sceneState.tx = pl.x + (F.player.x - pl.x) * 200 / d; sceneState.ty = pl.y + (F.player.y - pl.y) * 200 / d; }
        F.say(`Nhắm vào ${pl.name}: ra đòn để phá kiếp`);
    },

    engaged(id) { return this.wanted === id && this.ents.has(id); },

    /* Đòn trúng người đang độ kiếp (arena.js gọi). Chỉ gom hệ số, số sát thương do máy bên kia tính rồi báo lại */
    strike(F, source, target, power, opts) {
        const me = F.player;
        if (F !== ActionField || source.side === 'foe' || (source !== me && target.idleWander) || this.queue.length >= PHA_KIEP.queue) return 0;
        const flat = opts.flat ? power : source.atk * (opts.basic ? power * (source === me ? actionGradeScale(me.realmIndex || 0) : 1) : Math.min(power, ACTION_BALANCE.skillPowerCap));
        const mult = flat / Math.max(1, me.atk) * (1 + actionStatusValue(source, 'buffAtk', F.now)) * (opts.aoe ? source.aoeBonus || 1 : source.singleBonus || 1) * (source.dmgScale || 1);
        const crit = !!opts.forceCrit || (!opts.noCrit && Math.random() < luckFate(edgeCrit(source, target), source, target));
        if (source === me) { this.wanted = target.kiep; this.wantedAt = F.now; }
        this.queue.push({ to: target.kiep, hit: [Math.round(mult * 1e4) / 1e4, crit ? 1 : 0, DMG_TYPES[opts.dmgType] ? opts.dmgType : source.dmgType, opts.element || source.elements?.[0] || ''] });
        F.ctx.fx.spawn?.('hit', target.x, target.y - target.r * 0.6, { element: opts.element || source.elements?.[0], crit, power: 1 });
        target.hitAt = F.now;
        return 0;
    },

    flush(F) {
        const now = Date.now();
        if (!this.queue.length || now - this.sentAt < PHA_KIEP.batchMs) return;
        this.sentAt = now;
        const to = this.queue[0].to, mine = this.queue.filter(q => q.to === to).slice(0, PHA_KIEP.batch), p = F.player;
        this.queue = this.queue.filter(q => !mine.includes(q));
        this.struck.set(to, now);
        const stats = Object.fromEntries(['physPen', 'magPen', 'physDmg', 'magDmg', 'trueDmg', 'critMult', 'may'].map(k => [k, p[k] || 0]));
        wsSend({ type: 'trial_hit', to, atk: p.atk, path: p.path, stats, hits: mine.map(q => q.hit) });
    },

    /* Bên kia báo lại đòn vừa rồi trừ được bao nhiêu */
    answer(player, data) {
        const F = this.field(), f = this.flags.get(player.id);
        if (!F || !(Date.now() - (this.struck.get(player.id) || 0) < PHA_KIEP.creditMs)) return;
        if (typeof data.no === 'string') { this.wanted = null; F.say(data.no.slice(0, 120)); return; }
        if (f && Number.isFinite(data.h)) f.h = lbClamp(data.h, 0, 100);
        const x = player.x ?? F.player.x, y = (player.y ?? F.player.y) - 34, hits = Array.isArray(data.d) ? data.d.slice(0, PHA_KIEP.batch) : [];
        if (!hits.length) F.ctx.fx.number?.(x, y, 'Né', 'miss');
        hits.forEach(([n, crit], i) => { n = Math.max(0, Math.round(Number(n) || 0)); F.ctx.fx.number?.(x + (Math.random() - 0.5) * 30, y - i * 12, n || 'Hộ thể', n ? crit ? 'crit' : 'dmg' : 'shield'); });
    },

    /* Dựng, đặt chỗ và gỡ mục tiêu cho từng người đang độ kiếp quanh mình */
    step(F) {
        if (!this.flags.size && !this.ents.size) return;
        const live = new Set();
        if (this.wanted && F.now - this.wantedAt > PHA_KIEP.chaseMs) this.wanted = null;
        if (!trialActive()) playersHere().forEach(pl => {
            const f = pl.x != null && this.of(pl.id);
            if (!f || Math.hypot(pl.x - F.player.x, pl.y - F.player.y) > FIELD_WAKE_R || this.barred(pl.id)) return;
            live.add(pl.id);
            let e = this.ents.get(pl.id);
            if (!e) this.ents.set(pl.id, e = Object.assign(actionMakeEntity({ side: 'foe', name: pl.name, r: 20, tier: 'Độ kiếp', realmIndex: f.r - 1, realmStage: 3 }), { kiep: pl.id, remote: true, netState: 'cast', castType: 'meditate' }));
            Object.assign(e, { x: pl.x, y: pl.y, name: pl.name, maxHp: f.m, hp: Math.max(1, f.h / 100 * f.m), idleWander: this.wanted !== pl.id });
            if (!F.foes.includes(e)) F.foes.push(e);
        });
        this.ents.forEach((e, id) => { if (!live.has(id)) this.ents.delete(id); });
        F.foes = F.foes.filter(e => !e.kiep || this.ents.get(e.kiep) === e);
        this.flush(F);
    },

    tick() {
        const F = this.field(), now = Date.now(), a = trialActive();
        if (a) {
            if (!this.on) { this.last = null; this.foes.clear(); if (this.hub) registerProfile(); }
            this.on = a.realm;
            if (now - this.flagAt >= PHA_KIEP.flagMs) this.send();
        } else if (this.on) {
            wsSend({ type: 'trial_flag', off: 1, done: state.trialDone === this.on || (state.realmIndex || 0) >= this.on });
            this.on = 0;
        }
        this.flags.forEach((f, id) => { if (!this.of(id)) this.note(id, null); });
        if (!F) return;
        /* Bước vào vòng kiếp của người khác: nhắc một lần, và báo chỗ đứng để họ đếm đúng */
        playersHere().forEach(pl => {
            if (pl.x == null || !this.of(pl.id) || !this.inCircle(pl, sceneState)) { this.inside.delete(pl.id); return; }
            if (this.inside.has(pl.id)) return;
            this.inside.add(pl.id);
            positionSent = null;
            sendPosition(sceneState.x, sceneState.y);
            if (a) return;
            F.say('Đã vào vòng kiếp: sét đánh cả ngươi');
            showToast(`Ngươi đứng trong vòng kiếp của ${pl.name}: lôi kiếp nặng thêm ${PHA_KIEP.crowdStep * 100}% và đánh cả ngươi`, 'warn');
        });
    },

    /* ---------- hiển thị ---------- */
    hud(pct) {
        const n = this.crowd(), foe = this.last && Date.now() - this.last.at < PHA_KIEP.creditMs ? this.last : null;
        return {
            ...(foe ? { title: `⚔️ ${foe.name} đang phá kiếp!` } : {}),
            line: `${pct}% · Máu ${Math.ceil(100 * Math.max(0, state.hp) / this.maxHp())}%, bị đánh còn ${PHA_KIEP.cut * 100}% là đứt`,
            note: `Người trong kiếp: ${n + 1} · Lôi kiếp +${Math.round(this.extra(n) * 100)}%`
        };
    },

    bar(g, x, y, w, frac) {
        feBar(g, x, y, w, frac, frac > PHA_KIEP.cut ? '#7fd0b0' : '#ff5a4a');
        g.fillStyle = '#fff2c8';
        g.fillRect(x - w / 2 + w * PHA_KIEP.cut - 1, y - 3, 2, 10);
    },

    units(F, units, now) {
        if (trialActive()) { const p = F.player; units.push({ y: p.y + 0.2, draw: g => this.bar(g, p.x, p.y - 104, 72, p.hp / p.maxHp) }); }
        if (this.flags.size) playersHere().forEach(pl => {
            const f = this.of(pl.id), t = f && trialFor(f.r);
            if (!t || pl.x == null || !F.inView(pl.x, pl.y, PHA_KIEP.circle + 60)) return;
            const { x, y } = pl;
            units.push({ y: -1e9, draw: g => {
                g.save();
                g.fillStyle = 'rgba(6,6,16,.28)'; g.strokeStyle = t.color; g.lineWidth = 2.5; g.globalAlpha = 0.75;
                g.setLineDash([16, 12]); g.lineDashOffset = -now / 40;
                g.beginPath(); g.ellipse(x, y, PHA_KIEP.circle, PHA_KIEP.circle * PHA_KIEP.flat, 0, 0, Math.PI * 2); g.fill(); g.stroke();
                g.restore();
            } }, { y: y - 0.1, draw: g => drawTrialEffect(g, x, y, t.effect, t.color, performance.now()) }, { y: y + 0.2, draw: g => {
                this.bar(g, x, y - 111, 90, f.h / 100);
                F.label(g, `⚡ Đang độ kiếp ${this.realmName(f.r)} · ${Math.floor(f.k)}%`, x, y - 122, '#ffe08a', 13, true);
            } });
        });
    },

    /* Phần thêm vào thẻ khi chạm vào một người */
    cardButton(id) { return this.of(id) && !this.barred(id) ? `<button onclick="PhaKiep.target('${id}')">⚡ Phá kiếp</button>` : ''; },
    cardNote(id) {
        const f = this.of(id);
        return f ? `<p class="small">⚡ Đang độ kiếp ${this.realmName(f.r)}: ${Math.floor(f.k)}%, sinh lực ${Math.ceil(f.h)}%. ${this.barred(id) || `Đánh xuống ${PHA_KIEP.cut * 100}% sinh lực là đứt kiếp, người đó tổn ${PHA_KIEP.flaw}% căn cơ. Đứng trong vòng kiếp thì sét đánh cả ngươi.`}</p>` : '';
    }
};

if (typeof window !== 'undefined') { window.PhaKiep = PhaKiep; setInterval(() => PhaKiep.tick(), PHA_KIEP.tickMs); }
