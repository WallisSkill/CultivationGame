/* ===========================================================
   ĐỘ KIẾP Ở ĐÂU — ngồi đâu cũng chịu kiếp được, nhưng mỗi chỗ một giá.
   - dung: đúng đất của kiếp đó. Sét nhẹ hơn, xong được khắc Kiếp Văn (chỉ số vĩnh viễn) và được trời thưởng đồ.
   - phu:  trong động phủ của mình. Trận pháp đỡ bớt, không ai ra ngăn, không có thưởng.
   - dan:  giữa chỗ có người ở. Sét đánh sập nhà họ, họ kéo ra ngăn: đền, gánh sét thay họ, hoặc mặc kệ.
   - hoang: đất trống. Không ai ngăn, chỉ có đất cháy.
   Trong kiếp chỉ chiêu hồi máu, trị thương, tạo khiên, hộ thân dùng được; phần sát thương và hiệu ứng khác của chiêu không chạy.
   state.kiepTich[loc] = { x, y, R, r, how, at }  dấu sét để lại (tọa độ thế giới, R tăng theo từng đạo lôi)
   state.kiepVan = [cảnh giới đã chịu kiếp đúng đất]
   activity.dan = { how: den | ganh | mac, wave, due }  chuyện với người ở đó
=========================================================== */
const DO_KIEP = {
    places: {
        dung: { name: 'Đúng đất', ease: 0.25, note: 'sét nhẹ hơn 25%, xong được khắc Kiếp Văn (+1% máu, sức mạnh, phòng thủ, giữ mãi) và một món đồ trời thưởng' },
        phu: { name: 'Trong động phủ', ease: 0.1, note: 'trận pháp đỡ bớt 10%, không ai ra ngăn, không có thưởng' },
        dan: { name: 'Giữa chỗ có người ở', ease: 0, note: 'sét đánh sập nhà quanh đây, người ở đây sẽ ra ngăn; không có thưởng' },
        hoang: { name: 'Nơi hoang vắng', ease: 0, note: 'không ai ngăn, đất quanh đây cháy rụi; không có thưởng' }
    },
    mark: 0.01,                                 /* mỗi Kiếp Văn */
    passive: 0.5, active: 0.25,                 /* sét còn lại ít nhất từng này: nhờ thiên phú, đất, giảm sát thương / kèm khiên */
    shield: 0.6, guard: 0.4,                    /* khiên đỡ bớt, đang vận hộ thể đỡ bớt */
    heal: 0.35, healShare: 0.35,                /* chiêu hồi trong kiếp: hiệu lực, và trần so với máu đã mất */
    ask: 0.1, deaf: 0.3, waves: [0.32, 0.58, 0.82], waveMs: 24000, men: 3, shotMs: 3600, shot: 0.01,
    burden: 1.3, refs: 8, repairRefs: 6, repairSeconds: 90, flaw: 10,
    r0: 150, r1: 620, rCalm: 210, keep: 12
};

const doKiepClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- luật thuần số, chạy được không cần trình duyệt (scripts/testDoKiep.js) ---------- */

/* Phần sét còn lại sau mọi thứ đỡ đòn. talent: thiên phú; place: đất; guard: chỉ số giảm sát thương; shield, stance: khiên và hộ thể đang bật */
function doKiepLeft({ talent = 0, place = 'hoang', guard = 0, shield = false, stance = false } = {}) {
    const calm = Math.max(DO_KIEP.passive, (1 - talent) * (1 - (DO_KIEP.places[place]?.ease || 0)) * (1 - doKiepClamp(guard, 0, 0.3)));
    return Math.max(DO_KIEP.active, calm * (shield ? 1 - DO_KIEP.shield : 1) * (stance ? 1 - DO_KIEP.guard : 1));
}

/* Phần hồi, khiên của một chiêu; không có thì null */
function doKiepSupport(def) {
    const p = def?.params || {};
    const heal = (def?.type === 'heal' || p.heal ? p.heal || 0 : 0) + (p.selfHeal || 0) + (p.regen || 0) * (p.duration || 4);
    const shield = (p.shield || 0) + (p.selfShield || 0) + (def?.guard || 0) * (typeof ACTION_LB_GUARD_SHIELD !== 'undefined' ? ACTION_LB_GUARD_SHIELD : 1);
    return heal > 0 || shield > 0 ? { heal: Math.min(0.3, heal), shield: Math.min(0.3, shield), seconds: Math.max(3, Math.min(10, p.duration || 5)) } : null;
}

/* Bán kính đất bị phá theo tiến độ và cách xử với người ở đó */
function doKiepRadius(place, how, k) {
    if (place === 'dung' || place === 'phu' || how === 'den' || how === 'ganh') return 0;
    const full = DO_KIEP.r0 + (DO_KIEP.r1 - DO_KIEP.r0) * doKiepClamp(k);
    return place === 'dan' && !how ? Math.min(DO_KIEP.rCalm, full) : full;
}

function kiepVanBonus() { return 1 + DO_KIEP.mark * (state.kiepVan || []).length; }

const DoKiep = {
    men: [], shots: [], scarAt: -1, scarList: [],

    /* ---------- chỗ ngồi ---------- */
    peopled(id) {
        const loc = LOCATIONS[id];
        if (!loc || loc.seatOnly || loc.type === 'dungeon' || EMPTY_WORLDS.includes(loc.world)) return false;
        return loc.type !== 'wild' || (LOCATION_NPCS[id] || []).length > 1;
    },
    place(trial) {
        const id = state.location;
        if (trial && trial.loc === id) return 'dung';
        if (typeof sceneState !== 'undefined' && sceneState.room) return 'phu';
        const inside = typeof OpenWorld === 'undefined' || !owOn() || !OpenWorld.outside(sceneState.x, sceneState.y);
        return inside && this.peopled(id) ? 'dan' : 'hoang';
    },
    placeText(trial) {
        const key = this.place(trial), P = DO_KIEP.places[key];
        return `${P.name} (${LOCATIONS[state.location].name}): ${P.note}.${key === 'dung' ? '' : ` Đúng đất của kiếp này là ${LOCATIONS[trial.loc].name}: ${DO_KIEP.places.dung.note}.`}`;
    },
    /* Lý do chưa ngồi xuống được, rỗng là được */
    barred() {
        if (typeof OpenWorld !== 'undefined' && OpenWorld.pocket) return 'Trong bí cảnh không gọi được thiên kiếp. Ra ngoài đã.';
        if (typeof FieldEvents !== 'undefined' && FieldEvents.active) return 'Đang có việc dở ở đây, chưa thể ngồi xuống.';
        return '';
    },

    /* ---------- đỡ sét ---------- */
    soften(amount, talent = 0) {
        const a = trialActive(), F = PhaKiep.field(), p = F?.player, now = F?.now || 0, shield = (p?.shield || 0) > 0 && now < (p.shieldUntil || Infinity);
        const left = doKiepLeft({ talent, place: a?.place, guard: p?.dmgReduce || 0, shield, stance: !!p?.dp && now < (p.dp.guardUntil || 0) });
        if (shield) {
            p.shield = Math.max(0, p.shield - amount * DO_KIEP.shield);
            F.ctx.fx.spawn?.('shield', p.x, p.y, { follow: p });
        }
        return Math.max(1, Math.floor(amount * left));
    },

    /* Bấm một ô chiêu khi đang chịu kiếp */
    cast(F, i) {
        const p = F.player, a = trialActive(), def = ActionSkills.slotSkill?.(i);
        if (!a || !def) return false;
        const s = doKiepSupport(def), key = asCdKey(def.id);
        if (!s) { F.say('Đang độ kiếp: chỉ chiêu hồi máu, trị thương, tạo khiên, hộ thân dùng được'); return false; }
        if ((p.cooldowns[key] || 0) > AS_RT.clock) return false;
        if (p.qi < actionQiNeed(p, def.qi)) { F.say('Không đủ linh lực'); return false; }
        const cd = asCooldownOf(p, def);
        p.qi = Math.max(0, p.qi - actionQiNeed(p, def.qi));
        p.cooldowns[key] = AS_RT.clock + cd;
        p.cooldowns[key + ':total'] = cd;
        if (s.heal) this.mend(F, a, s.heal);
        if (s.shield) {
            actionAddStatus(p, { kind: 'shield', duration: s.seconds, value: p.maxHp * s.shield }, F.now);
            F.ctx.fx.spawn?.('shield', p.x, p.y, { follow: p });
        }
        return true;
    },
    /* Chiêu hồi nâng cả trần máu trong kiếp, nhưng tổng cộng không quá healShare phần máu đã mất */
    mend(F, a, share) {
        const p = F.player, room = Math.max(0, (a.taken || 0) * DO_KIEP.healShare - (a.healed || 0)), got = Math.min(share * DO_KIEP.heal, room, 1 - p.hp / p.maxHp);
        F.ctx.fx.spawn?.('heal', p.x, p.y, { element: p.elements?.[0] || 'Mộc' });
        if (got <= 0) return;
        a.healed = (a.healed || 0) + got;
        a.cap = Math.min(1, (a.cap ?? 1) + got);
        F.ctx.fx.number?.(p.x, p.y - p.r - 14, Math.round(got * p.maxHp), 'heal');
        PhaKiep.setHp(p.hp + got * p.maxHp);
    },

    /* ---------- đất bị phá ---------- */
    /* Mỗi đạo lôi: vùng cháy lan thêm một nấc, ghi luôn để đứt kiếp thì đất vẫn cháy */
    scorch(a) {
        if (sceneState.room) return;
        const R = doKiepRadius(a.place, a.dan?.how, 1 - a.remaining / a.total);
        if (R <= 0) return;
        const book = state.kiepTich ||= {}, [x, y] = owOn() ? OpenWorld.world(sceneState.x, sceneState.y) : [sceneState.x, sceneState.y];
        const old = book[state.location];
        book[state.location] = { x: Math.round(x), y: Math.round(y), R: Math.round(Math.max(R, a.scar === state.location ? old?.R || 0 : 0)), r: a.realm, how: a.dan?.how || a.place, at: Date.now() };
        a.scar = state.location;
        const keys = Object.keys(book).sort((m, n) => book[n].at - book[m].at);
        keys.slice(DO_KIEP.keep).forEach(k => delete book[k]);
        this.scarAt = -1;
    },
    /* Dấu sét nhìn thấy trong khung đang đứng, tọa độ khung */
    scars(F) {
        if (this.scarAt === F.now) return this.scarList;
        this.scarAt = F.now;
        this.scarList = [];
        if (sceneState.room || !state.kiepTich) return this.scarList;
        const P = owOn() ? OpenWorld.here() : { x0: 0, y0: 0 };
        if (!P) return this.scarList;
        Object.entries(state.kiepTich).forEach(([id, q]) => {
            if (LOCATIONS[id] && (owOn() ? LOCATIONS[id].world === currentLocation().world : id === state.location)) this.scarList.push({ ...q, id, x: q.x - P.x0, y: q.y - P.y0 });
        });
        return this.scarList;
    },
    burnt(F, d) {
        for (const q of this.scars(F)) {
            const grit = Math.abs(Math.sin(Math.round(d.w || d.r) * 12.9 + (d.k || 0) * 78.2 + (d.v || 0) * 3.1));
            if (Math.hypot(d.x - q.x, (d.y - q.y) / 0.7) < q.R * (0.72 + 0.28 * grit)) return q;
        }
        return null;
    },
    TREE: /pine|bamboo|plum|willow|tree|fern|shrub|lotus|herb|bloom|biglily/,
    HOUSE: /house|hall|pagoda|pavilion|stall|fence|cart|paifang|banner|tent|wall|tower|gate/,
    SAFE: /dais|board|well|cave|phu_/,
    /* Vật cháy: thân đen, phần trên gãy mất, mép gãy còn than hồng. Trả false thì vẽ như thường */
    paintBurnt(F, g, d, now) {
        const kind = d.kind || '';
        if (!d.w || this.SAFE.test(kind)) return false;
        const base0 = F.scaleNow || 1, art = sceneryScaled(d.kind, d.v ?? Math.floor(d.k * 40), d.w, base0, d.flip, 'brightness(0.38) saturate(0.4) sepia(0.25)');
        if (!art) return false;
        const tree = this.TREE.test(kind), house = this.HOUSE.test(kind), cut = tree ? 0.5 : house ? 0.66 : 1;
        const w = d.w, h = w * art.height / art.width, base = d.y + d.foot + d.r * 0.4, seed = Math.sin(d.x * 0.37 + d.y * 0.71), top = base - h * cut;
        if (d.kiepSeen !== true) {
            d.kiepSeen = true;
            if (trialActive() && F.inView(d.x, d.y, 80)) F.ctx.fx.spawn?.('explosion', d.x, base - h * 0.4, { element: tree ? 'Hỏa' : 'Thổ', radius: Math.min(120, w * 0.6), shake: 3 });
        }
        sceneryShadow(g, d.x + w * 0.05, base - w * 0.05, w * 1.1, w * 0.36, 0.5);
        g.save();
        g.translate(d.x, base);
        g.rotate(seed * (cut < 1 ? 0.05 : 0.02));
        g.translate(-d.x, -base);
        const edge = [];
        for (let i = 0; i <= 8; i++) edge.push([d.x - w / 2 + w * i / 8, top + Math.sin(i * 2.7 + seed * 9) * h * 0.09]);
        g.save();
        if (cut < 1) {
            g.beginPath();
            g.moveTo(d.x - w / 2, base + 30);
            edge.forEach(q => g.lineTo(q[0], q[1]));
            g.lineTo(d.x + w / 2, base + 30);
            g.closePath();
            g.clip();
        }
        g.drawImage(art, d.x - w / 2, base - h, w, h);
        g.restore();
        if (cut < 1) {
            /* Than hồng ở mép gãy: chấm nhỏ, không kẻ thành dây */
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < (tree ? 4 : 9); i++) {
                const u = tree ? 0.44 + 0.04 * i : (i + 0.5) / 9, y = top + h * 0.08 + Math.sin(u * 21.6 + seed * 9) * h * 0.07;
                g.globalAlpha = 0.35 + 0.35 * Math.sin(now / 380 + i * 1.9 + seed * 7);
                g.fillStyle = i % 2 ? '#ff7a2e' : '#ffc06a';
                g.fillRect(d.x - w / 2 + w * u, y, 3, 3);
            }
        }
        g.restore();
        /* Khói */
        const puff = SceneryAir?.puff?.('52,48,52');
        if (puff && (house || seed > 0.2)) for (let i = 0; i < 3; i++) {
            const u = (now / 4200 + i / 3 + seed) % 1, s = 26 + 60 * u;
            g.globalAlpha = 0.3 * Math.sin(Math.PI * Math.abs(u));
            g.drawImage(puff, d.x - s / 2 + u * 22, top - u * 110 - s / 2, s, s);
        }
        g.globalAlpha = 1;
        return true;
    },
    /* Mặt đất cháy đen, hố ở giữa */
    ground(F, g, now) {
        this.scars(F).forEach(q => {
            if (!F.inView(q.x, q.y, q.R + 80)) return;
            const im = this.crater ||= this.makeCrater();
            g.save();
            g.globalAlpha = 0.9;
            g.drawImage(im, q.x - q.R * 1.05, q.y - q.R * 0.62, q.R * 2.1, q.R * 1.24);
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 26; i++) {
                const a = i * 2.4, r = q.R * Math.sqrt(((i * 37) % 100) / 100) * 0.85, f = 0.5 + 0.5 * Math.sin(now / 700 + i * 2.1);
                g.globalAlpha = 0.45 * f;
                g.fillStyle = '#ff7a2e';
                g.fillRect(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.58, 3, 2);
            }
            g.restore();
        });
    },
    makeCrater() {
        const c = document.createElement('canvas'), W = 640, H = 378;
        c.width = W; c.height = H;
        const g = c.getContext('2d'), rnd = s => { const v = Math.sin(s * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
        const blot = (x, y, r, a, rgb) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
        for (let i = 0; i < 70; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i * 3)); blot(W / 2 + Math.cos(a) * r * W * 0.38, H / 2 + Math.sin(a) * r * H * 0.38, 34 + 40 * rnd(i * 7), 0.34, '22,16,14'); }
        blot(W / 2, H / 2, 120, 0.8, '8,6,8');
        g.lineCap = 'round';
        for (let i = 0; i < 15; i++) {
            let x = W / 2, y = H / 2, a = i * 6.283 / 15 + rnd(i + 40) * 0.4;
            for (let j = 0; j < 12; j++) {
                const l = 12 + 12 * rnd(i * 13 + j), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l * 0.58;
                g.strokeStyle = `rgba(6,4,6,${0.85 - j * 0.06})`; g.lineWidth = 6 - j * 0.42;
                g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
                x = nx; y = ny; a += (rnd(i * 29 + j) - 0.5) * 0.9;
            }
        }
        return c;
    },

    /* ---------- người ở đó ---------- */
    ELDERS: { thanh_thuy: 'thuy_ba', thanh_van: 'chuong_mon', van_long: 'thuong_hoi', co_lac: 'ha_ly_truong', yeu_ha: 'yeu_ha_chu', van_tien: 'tien_thuong', tru_tien: 'khuong_tu_nha', vo_cuong: 'ren_vo_cuong', thanh_thi: 'ren_thanh_thi' },
    /* Người đứng ra nói thay cho cả chỗ: người có tiếng ở đó, không thì dân trong vùng */
    elder(id = state.location) { return [this.ELDERS[id], `dan_${id}`, ...(LOCATION_NPCS[id] || [])].filter(Boolean).find(k => NPCS[k] && !NPCS[k].kind && !(typeof npcGone === 'function' && npcGone(k, id))) || 'narr'; },
    faction(id = state.location) {
        const loc = LOCATIONS[id];
        if (id === 'thanh_van') return 'thanh_van';
        return { pham: 'tan_tu', tien: loc.path === 'yeu' ? 'yeu_toc' : 'tan_tien', am: 'am_ty', thanh: 'huyen_mon', thien: 'ngoai_vuc' }[loc.world] || null;
    },
    cost() { return goldRef(state.realmIndex || 0) * DO_KIEP.refs; },
    ask(a) {
        a.dan = { how: null, wave: 0 };
        const who = this.elder(), name = NPCS[who]?.name || 'Người ở đây', cost = this.cost(), rich = (state.gold || 0) >= cost, again = state.flags?.[`kiep_pha_${state.location}`];
        document.getElementById('kiepAsk')?.remove();
        const el = document.createElement('div');
        el.id = 'kiepAsk';
        el.setAttribute('role', 'dialog');
        el.innerHTML = `<p><b>${name}</b>: ${again ? 'Lại là ngươi! Nhà cũ chưa dựng xong, ngươi còn gọi sét xuống nữa sao?' : 'Dừng lại! Sét của ngươi đang đánh sập nhà của bọn ta. Dưới mấy mái ngói kia có người!'}</p>
            <button type="button" class="ui-btn pri" data-how="ganh">Gánh sét vào thân<small>sét nặng thêm ${Math.round((DO_KIEP.burden - 1) * 100)}%, không ai mất nhà</small></button>
            <button type="button" class="ui-btn" data-how="den" ${rich ? '' : 'disabled'}>Đền ${formatNumber(cost)} linh thạch<small>${rich ? 'họ dựng trận che nhà' : 'không đủ linh thạch'}</small></button>
            <button type="button" class="ui-btn" data-how="mac">Mặc kệ<small>nhà sập, họ ra tay phá kiếp</small></button>`;
        el.addEventListener('click', ev => { const how = ev.target.closest('button')?.dataset.how; if (how) this.answer(how); });
        document.body.appendChild(el);
    },
    answer(how) {
        const a = trialActive(), who = this.elder();
        document.getElementById('kiepAsk')?.remove();
        if (!a?.dan || a.dan.how) return;
        if (how === 'den') {
            if ((state.gold || 0) < this.cost()) how = 'mac';
            else { state.gold -= this.cost(); PhaKiep.field()?.say('Người ở đây dựng trận che nhà'); }
        }
        a.dan.how = how;
        if (how === 'ganh') { a.mult = DO_KIEP.burden; PhaKiep.field()?.say('Ngươi kéo cả bầu sét về phía mình'); }
        if (how === 'mac') PhaKiep.field()?.say(`${NPCS[who]?.name || 'Họ'} gọi người ra phá kiếp!`);
        saveProgress(true);
        renderAll();
    },
    /* Mỗi khung hình trên bản đồ */
    step(F, now, dt) {
        const a = trialActive();
        if (!a) { if (this.men.length || this.shots.length) { this.men = []; this.shots = []; } document.getElementById('kiepAsk')?.remove(); return; }
        if (a.place !== 'dan') return;
        const k = 1 - a.remaining / a.total;
        if (!a.dan && k >= DO_KIEP.ask) this.ask(a);
        if (a.dan && !a.dan.how && k >= DO_KIEP.deaf) this.answer('mac');
        if (a.dan && !a.dan.how && !document.getElementById('kiepAsk')) { a.dan = null; this.ask(a); }
        if (a.dan?.how === 'mac' && a.dan.wave < DO_KIEP.waves.length && k >= DO_KIEP.waves[a.dan.wave]) { a.dan.wave++; this.wave(F, now); }
        const p = F.player;
        this.men.forEach(m => {
            const e = m.e, tx = m.flee ? p.x + Math.cos(m.a) * 760 : p.x + Math.cos(m.a) * m.R, ty = m.flee ? p.y + Math.sin(m.a) * 520 : p.y + Math.sin(m.a) * m.R * 0.6;
            const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), v = m.flee ? 300 : 230;
            if (d > 8) { const s = Math.min(d, v * dt); e.x += dx / d * s; e.y += dy / d * s; e.vx = dx / d * v; e.vy = dy / d * v; e.facing = Math.atan2(dy, dx); e.state = 'walk'; }
            else { e.vx = e.vy = 0; e.facing = Math.atan2(p.y - e.y, p.x - e.x); if (e.state === 'walk') e.state = 'idle'; if (!m.flee && now >= m.next) this.shoot(F, m, now); }
            if (now > m.until) m.flee = true;
            if (m.flee && (d < 12 || now > m.until + 6000)) m.gone = true;
        });
        this.men = this.men.filter(m => !m.gone);
        this.shots = this.shots.filter(q => {
            if (now < q.at + q.ms) return true;
            this.struck(F, a, q);
            return false;
        });
    },
    wave(F, now) {
        const loc = currentLocation(), p = F.player, who = this.elder(), yard = loc.type === 'sect' ? 'Đệ tử' : loc.type === 'town' ? 'Lính tuần' : 'Người giữ đất', robe = { sect: '#e0dccd', town: '#3f5870' }[loc.type] || '#5a4a38';
        for (let i = 0; i < DO_KIEP.men; i++) {
            const lead = !i && who !== 'narr', a = (i + 0.5) / DO_KIEP.men * Math.PI * 2 + (F.now % 7);
            const e = actionMakeEntity({ side: 'ally', name: lead ? NPCS[who].name : yard, hp: 100, maxHp: 100, atk: 1, def: 1, r: 16, x: p.x + Math.cos(a) * 620, y: p.y + Math.sin(a) * 420, kind: 'human', state: 'idle' });
            e.look = lead ? NPCS[who].look : NPC_LOOK(i % 2 ? 'm' : 'f', i + 1, '#1b1b22', robe, { weapon: i % 2 ? 'spear' : 'sword', weaponColor: '#c9b27a' });
            this.men.push({ e, a, R: 210 + 30 * (i % 2), next: now + 1600 + i * 900, until: now + DO_KIEP.waveMs });
        }
        const lines = ['Phá kiếp của hắn! Hắn đứt kiếp thì nhà ta còn!', 'Mái nhà thứ mười rồi! Đánh!', 'Còn đứng được thì còn đánh. Đây là đất của bọn ta!'];
        F.say(lines[(trialActive()?.dan.wave || 1) - 1] || lines[0]);
    },
    shoot(F, m, now) {
        const p = F.player;
        m.next = now + DO_KIEP.shotMs;
        Object.assign(m.e, { state: 'attack', anim: { name: 'attack', t: 0 } });
        setTimeout(() => { if (m.e.state === 'attack') m.e.state = 'idle'; }, 420);
        this.shots.push({ x: m.e.x, y: m.e.y - 46, at: now, ms: 520, name: m.e.name });
        F.ctx.fx.spawn?.('muzzle', m.e.x, m.e.y - 46, { element: 'Kim', angle: Math.atan2(p.y - m.e.y, p.x - m.e.x) });
    },
    struck(F, a, q) {
        const p = F.player, dmg = this.soften(p.maxHp * DO_KIEP.shot);
        F.syncFromScene();
        F.ctx.fx.spawn?.('hit', p.x, p.y - 30, { element: 'Kim', power: 2 });
        F.ctx.fx.number?.(p.x, p.y - p.r - 14, dmg, 'hurt');
        PhaKiep.last = { id: 'npc', npc: true, name: q.name, at: Date.now() };
        a.taken = (a.taken || 0) + dmg / p.maxHp;
        a.cap = (a.cap ?? 1) - dmg * (1 - TRIAL_MEND_SHARE) / p.maxHp;
        PhaKiep.setHp(p.hp - dmg);
        if (p.hp <= p.maxHp * PHA_KIEP.cut) PhaKiep.cut();
    },
    /* Một đạo lôi vừa giáng: người đứng gần bị sét hất văng, bỏ chạy */
    bolt(a) {
        this.scorch(a);
        const F = PhaKiep.field(), m = F && this.men.find(q => !q.flee && Math.hypot(q.e.x - F.player.x, q.e.y - F.player.y) < 330);
        if (!m) return;
        F.ctx.fx.spawn?.('explosion', m.e.x, m.e.y - 20, { element: 'Kim', radius: 60, shake: 2 });
        m.flee = true;
    },
    units(F, units, now) {
        this.men.forEach(m => units.push({ y: m.e.y, draw: g => { F.drawEnt(g, m.e, now); F.label(g, m.e.name, m.e.x, m.e.y - TamVoc.dau(84), '#ffb09a', 12, true); } }));
        this.shots.forEach(q => units.push({
            y: 1e5, draw: g => {
                const p = F.player, u = doKiepClamp((now - q.at) / q.ms), x = q.x + (p.x - q.x) * u, y = q.y + (p.y - 44 - q.y) * u, a = Math.atan2(p.y - 44 - q.y, p.x - q.x);
                g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter';
                g.fillStyle = 'rgba(255,190,110,.4)'; g.beginPath(); g.ellipse(-12, 0, 26, 8, 0, 0, Math.PI * 2); g.fill();
                g.fillStyle = '#fff2cf'; g.beginPath(); g.ellipse(0, 0, 12, 3.6, 0, 0, Math.PI * 2); g.fill(); g.restore();
            }
        }));
    },

    /* ---------- hậu quả ---------- */
    /* Kiếp vừa hết, dù thành, đứt hay ngã gục */
    ended(a, done) {
        document.getElementById('kiepAsk')?.remove();
        const how = a.dan?.how, id = state.location, faction = this.faction(id);
        if (a.place !== 'dan' || !how) return;
        const who = this.elder(id), rep = { ganh: 6, den: 2, mac: -8 }[how], place = LOCATIONS[id].name;
        state.flags ||= {};
        state.flags[`kiep_${how === 'mac' ? 'pha' : how}`] = true;
        if (how === 'mac') state.flags[`kiep_pha_${id}`] = true;
        if (faction && typeof changeRep === 'function') changeRep({ [faction]: rep }, `độ kiếp ở ${place}`);
        const lines = {
            ganh: [[who, done ? 'Ngói không rơi viên nào. Ta sống ngần này tuổi, chưa thấy ai kéo sét về phía mình để che cho người lạ.' : 'Ngươi gánh thay bọn ta tới ngã gục. Vào nhà nằm đã, cháo còn nóng.']],
            den: [[who, 'Trận che được. Linh thạch ngươi đưa đủ thay ngói mới. Lần sau báo trước một tiếng.']],
            mac: [['narr', `Mây tan. ${place} cháy đen một vùng, người ta đứng giữa đống ngói vỡ, không ai nói gì.`], [who, 'Ngươi lên thêm một bậc. Bọn ta mất chỗ ngủ đêm nay. Nhớ lấy mặt đất này, vì bọn ta sẽ nhớ mặt ngươi.']]
        };
        playDialogue(lines[how]);
    },
    /* Chịu xong kiếp đúng đất: Kiếp Văn và đồ trời thưởng */
    reward(a) {
        if (a.place !== 'dung') return;
        const marks = state.kiepVan ||= [];
        if (!marks.includes(a.realm)) marks.push(a.realm);
        const slots = Object.keys(GEAR_SLOTS), gear = makeGearItem(state.realmIndex, slots[a.realm % slots.length], 3);
        addItemToInventory(gear);
        recalculateStats();
        log(`⚡ Đúng đất: thân khắc thêm một đạo Kiếp Văn (${marks.length} đạo, +${Math.round((kiepVanBonus() - 1) * 100)}% máu, sức mạnh, phòng thủ), trời thưởng ${gear.name}.`);
        showToast(`Kiếp Văn thứ ${marks.length}, trời thưởng ${gear.name}`);
    },

    /* ---------- dựng lại ---------- */
    ruined(id = state.location) { return !!state.kiepTich?.[id] && !!state.flags?.[`kiep_pha_${id}`]; },
    repairAsk() {
        const cost = goldRef(state.realmIndex || 0) * DO_KIEP.repairRefs, who = this.elder(), rich = (state.gold || 0) >= cost;
        showDialog({
            message: `<b>${NPCS[who]?.name || 'Người ở đây'}</b>: Tới xem đống ngói vỡ của mình à? Muốn dựng lại thì xắn tay áo lên, hoặc bỏ linh thạch ra. Đứng nhìn thì về đi.`,
            buttons: [{ text: `Tự tay khuân gỗ, lợp ngói (${DO_KIEP.repairSeconds} giây)`, value: 'work', variant: 'primary' }, ...(rich ? [{ text: `Bỏ ${formatNumber(cost)} linh thạch thuê thợ`, value: 'gold' }] : []), { text: 'Để khi khác', value: 'no' }]
        }).then(v => {
            if (v === 'gold' && (state.gold || 0) >= cost) { state.gold -= cost; this.repaired(false); }
            if (v === 'work' && requireFree()) startActivity({ type: 'kiep_sua', label: '🔨 Dựng lại nhà bị sét phá', seconds: DO_KIEP.repairSeconds });
        });
    },
    repaired(byHand = true) {
        const id = state.location, faction = this.faction(id), who = this.elder(id);
        if (!this.ruined(id)) return;
        delete state.kiepTich[id];
        delete state.flags[`kiep_pha_${id}`];
        state.flags.kiep_sua = true;
        this.scarAt = -1;
        (sceneState.decor || []).forEach(d => { d.kiepSeen = false; });
        if (faction) changeRep({ [faction]: byHand ? 8 : 4 }, 'dựng lại nhà');
        playDialogue(byHand
            ? [['narr', 'Tay phồng rộp, lưng dính đầy vôi. Tới lúc viên ngói cuối cùng vào chỗ, có đứa trẻ mang ra cho ngươi bát nước.'], [who, 'Tiên nhân mà lợp ngói cũng lệch như ai. Thôi, dột chỗ nào bọn ta sửa chỗ đó. Chuyện cũ coi như xong.']]
            : [[who, 'Thợ tới rồi. Nhà dựng lại được. Tiền sửa được mái, còn đêm mưa hôm đó thì không ai trả lại.']]);
        saveProgress(true);
        renderAll();
    }
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    Object.assign(window, { DoKiep });
    /* Người ở nơi bị sét phá không tiếp chuyện như trước khi chưa dựng lại */
    if (typeof openNpcTalk === 'function') {
        const talk = openNpcTalk;
        openNpcTalk = window.openNpcTalk = key => {
            const id = state.location;
            if (DoKiep.ruined(id) && NPCS[key] && !DoKiep.scolded?.has(id + key)) {
                (DoKiep.scolded ||= new Set()).add(id + key);
                const lines = ['Nhà ta còn mùi khét. Có gì nói nhanh.', 'Ngươi gọi sét xuống đầu bọn ta rồi còn dám đi giữa chợ này.', 'Mái chưa lợp lại, chuyện cũ chưa xong. Nói đi.'];
                showToast(`${NPCS[key].name}: ${lines[(key.length + id.length) % lines.length]}`, 'warn');
            }
            return talk(key);
        };
    }
    const css = document.createElement('style');
    css.textContent = `body.phone:has(.kiep-row) #combatHud .ch-event{display:none!important}body.phone .kiep-row{line-height:1.3}
#kiepAsk{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;display:grid;gap:8px;width:min(420px,calc(100vw - 24px));padding:14px 16px;background:rgba(20,11,5,.94);border:1px solid #b98f45;border-radius:8px;color:var(--tx);font-family:var(--f-body)}
#kiepAsk p{margin:0 0 2px;font-size:15px;line-height:1.45}#kiepAsk p b{color:var(--g300)}#kiepAsk .ui-btn{display:grid;gap:1px;min-height:46px;padding:5px 14px;font-size:15px}#kiepAsk small{font-size:12.5px;font-weight:500;opacity:.85}#kiepAsk .ui-btn:disabled{opacity:.5}
@media (orientation:portrait) and (max-width:640px){#kiepAsk{bottom:calc(36vh + env(safe-area-inset-bottom,0px))}}@media (max-height:460px){#kiepAsk{bottom:12px;padding:8px 12px;gap:5px}#kiepAsk .ui-btn{min-height:40px}}`;
    document.head.appendChild(css);
}
