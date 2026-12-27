/* ===========================================================
   ĐẤU PHÁP — cơ chế riêng của từng hệ tu. dauphap.js gọi các hàm dưới đây, mỗi phái chỉ khai báo thứ mình cần:
   basic   { power, melee, range, every }  sức đánh xa, sức đánh gần, tầm, sau mấy phát thì tự lao vào
   now     chỉnh basic theo trạng thái (hóa hình, đang bay)     art/slash/pose  hình đòn xa, đòn gần, dáng chưởng
   init    trạng thái đầu trận          step     mỗi nhịp           tap / hold  chạm, giữ nút khiên (trả true là đã tự xử lý)
   out / guard  nhân sát thương đánh ra / nhận vào                  hit / taken  sau khi đánh trúng / bị đánh
   cast / dodge / strike / shot  khi ra chiêu / độn / đánh gần / đánh xa
   gauge / foeTag / ground / over / body  phần vẽ                   tip / how  lời nhắc trong trận thử
   Trạng thái nằm trong p.dp và e.dp, đều là dữ liệu thuần.
=========================================================== */
const DAU_PHAP_SECTS = (() => {
    const A = () => DauPhap.api;
    const key = touch => (touch ? 'nút khiên' : 'F');
    const cool = (F, ms) => { F.player.cooldowns.parry = F.now + ms; };
    const near = (F, x, y, r) => F.livingFoes().filter(t => Math.hypot(t.x - x, t.y - y) <= r + t.r);
    const pct = v => `${Math.round(v)}%`;
    const S = {};

    S.kiem = {
        name: 'Kiếm tu', element: 'Kim', art: { shape: 'sword', color: '#ffe08a' }, slash: true,
        about: 'Kiếm ý: đánh trúng tích thành phi kiếm sau lưng, tối đa 9 thanh. Địch lộ sơ hở thì cả kiếm trận cùng lao xuống.',
        basic: { power: 1.1, melee: 1.25, range: 420, every: 2 },
        kit: { slots: ['cuong_phong', 'liet_hoa', 'dia_thu_phu', 'phi_kiem', 'long_trao'], ult: 'van_kiem' },
        how: t => (t ? 'Giữ nút đánh cho phi kiếm bay ra, trúng đòn tích kiếm ý' : 'Giữ chuột cho phi kiếm bay ra, trúng đòn tích kiếm ý')
    };

    S.phap = {
        name: 'Pháp tu', art: { shape: 'orb' }, pose: ['palm_push', 'twin_palm', 'palm_push'],
        about: 'Niệm chú: giữ nút chiêu để lên tới bậc 3, thả ra để phát. Trúng đòn nặng thì đứt chú.',
        basic: { power: 1, melee: 1.1, range: 520, every: 5 },
        kit: { slots: ['van_doc', 'liet_hoa', 'dia_thu_phu', 'loi_dinh', 'bang_thuat'], ult: 'can_khon' },
        how: t => (t ? 'Giữ nút chiêu để niệm chú lên bậc, thả ra để phát' : 'Giữ phím 1-5 để niệm chú lên bậc, thả ra để phát')
    };

    /* ---------- Thể tu: Kim thân. Đỡ đòn đổi thành khí huyết, đầy thì quyền kế tiếp phá hộ thể ---------- */
    const KIM = { ms: 2200, cd: 3200, qi: 0.08, guard: 0.5, perHit: 8, gain: 420, power: 2.4, ward: 3.2, r: 135 };
    S.the = {
        name: 'Thể tu', element: 'Thổ', art: { shape: 'fist', color: '#ffc46b' }, pose: ['heavy_slash', 'dragon_claw', 'earth_stomp'],
        tapName: 'Kim thân',
        about: 'Kim thân: chạm nút khiên đúng lúc địch ra đòn để đổi đòn thành khí huyết. Khí huyết đầy thì quyền kế tiếp phá tan hộ thể. Luôn áp sát.',
        basic: { power: 0.85, melee: 1.4, range: 300, every: 0, rushMax: 400 },
        kit: { slots: ['van_thu', 'bang_kich', 'ba_the', 'tung_dia_kim_quang', 'huyen_bang'], ult: 'can_khon' },
        init(d) { Object.assign(d, { huyet: 0, kimUntil: 0 }); },
        tap(F, p, d, now) {
            if (now < d.openUntil) return false;
            if (!A().pay(F, KIM.qi, 'Kim thân')) return true;
            cool(F, KIM.cd);
            d.kimUntil = now + KIM.ms;
            A().ward(F, 0.25);
            F.ctx.fx.spawn?.('shield', p.x, p.y, { follow: p });
            A().note(F, p, 'Kim thân', 'crit', 46);
            return true;
        },
        guard: (F, p, d, now) => (now < d.kimUntil ? KIM.guard : 1),
        steady: (p, d, now) => now < d.kimUntil,
        taken(F, p, d, raw) { this.fill(F, p, d, raw / p.maxHp * KIM.gain * (F.now < d.kimUntil ? 2.6 : 1)); },
        fill(F, p, d, n) {
            const was = d.huyet;
            d.huyet = Math.min(100, d.huyet + n);
            if (was < 100 && d.huyet >= 100) { A().note(F, p, 'Khí huyết sôi trào', 'crit', 54); F.ctx.fx.spawn?.('levelup', p.x, p.y, { follow: p }); }
        },
        hit(F, p, d, t, dealt, o) { if (o.melee) this.fill(F, p, d, KIM.perHit); },
        strike(F, p, d, t) {
            if (d.huyet < 100) return;
            d.huyet = 0;
            A().note(F, t, 'Phá thể quyền!', 'crit', 60);
            A().blast(F, t.x, t.y, KIM.r, KIM.power, { dpWard: KIM.ward, shake: 9 }).forEach(e => { if (!e.boss) VaDap.shove(F, e, actionAngle(p, e), 70, { by: p, ram: true, t: 0.18 }); });
        },
        gauge: (p, d, now) => ({ text: now < d.kimUntil ? 'Kim thân' : `Khí huyết ${pct(d.huyet)}`, frac: now < d.kimUntil ? (d.kimUntil - now) / KIM.ms : d.huyet / 100, color: d.huyet >= 100 || now < d.kimUntil ? '#ffd257' : '#ff8a5c' }),
        over(g, F, p, d, now) {
            if (now >= d.kimUntil && d.huyet < 100) return;
            g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + Math.sin(now / 90) * 0.15;
            A().drawOrb(g, p.x, p.y - 34 - A().liftOf(p), 62, now < d.kimUntil ? '#ffcf4a' : '#ff6a3c');
            g.restore();
        },
        tip(F, p, d, foe, now, t) {
            if (d.huyet >= 100) return 'Khí huyết đầy: đấm một quyền để phá tan hộ thể';
            if (foe?.anim?.name === 'windup' && now > (p.cooldowns.parry || 0)) return `Địch vung đòn: chạm ${key(t)} dựng kim thân để đổi thành khí huyết`;
            return '';
        },
        how: t => `Giữ nút đánh để lao vào. Địch vung đòn thì chạm ${key(t)} dựng kim thân`
    };

    /* ---------- Phật tu: Công đức. Hộ thể đỡ đòn và đỡ thay đồng đội tích kim quang, giữ nút khiên để trấn áp ---------- */
    const DUC = { need: 50, perHit: 2.5, ward: 95, cover: 0.4, coverR: 280, r: 210, power: 1, more: 1.8, dpWard: 2.4, stun: 1500, heal: 0.12 };
    S.phat = {
        name: 'Phật tu', element: 'Kim', art: { shape: 'palm', color: '#ffd873', size: 1.25 }, pose: ['palm_push', 'twin_palm', 'seal'],
        holdName: 'trấn áp khi đủ công đức, chưa đủ thì vận khí',
        about: 'Công đức: hộ thể đỡ đòn, đỡ thay đồng đội đứng gần thì tích kim quang. Đủ 50 thì giữ nút khiên để trấn áp quanh thân, hồi máu cho cả đội.',
        basic: { power: 1, melee: 1.2, range: 400, every: 4 },
        kit: { slots: ['cuong_phong', 'phan_thien', 'kim_than', 'phuc_ma', 'huyen_bang'], ult: 'dai_nhat' },
        init(d) { d.duc = 0; d.ducAt = 0; },
        add(F, p, d, n) {
            const was = d.duc;
            d.duc = Math.min(100, d.duc + n);
            if (was < DUC.need && d.duc >= DUC.need) A().note(F, p, 'Công đức viên thành', 'crit', 54);
        },
        taken(F, p, d, raw, took) { if (took > 0) this.add(F, p, d, took / d.wardMax * DUC.ward * (F.now < d.guardUntil + 700 ? 2.2 : 1)); },
        cover: (F, p, ally) => (p.state !== 'dead' && p.dp.ward > 0 && actionDist(p, ally) < DUC.coverR ? DUC.cover : 0),
        hit(F, p, d, t, dealt, o) { if (o.basic) this.add(F, p, d, DUC.perHit); },
        hold(F, p, d, now) {
            if (d.duc < DUC.need) return false;
            const k = d.duc / 100;
            d.duc = 0;
            d.ducAt = now;
            F.input.dpHold = null;
            F.setAction(p, 'cast', 420);
            p.castPose = p.anim.pose = 'med_burst';
            A().note(F, p, 'Phật quang trấn áp', 'crit', 60);
            A().blast(F, p.x, p.y, DUC.r, DUC.power + DUC.more * k, { dpWard: DUC.dpWard, shake: 9 }).forEach(e => { if (A().alive(e) && now >= (e.dp?.openUntil || 0)) F.stagger(e, e.boss ? DUC.stun * 0.5 : DUC.stun); });
            [p, ...F.allies.filter(a => a.state !== 'dead' && actionDist(p, a) < DUC.r)].forEach(a => F.heal(a, a.maxHp * DUC.heal * (0.5 + k)));
            A().ward(F, 0.4);
            return true;
        },
        gauge: (p, d) => ({ text: `Công đức ${Math.round(d.duc)}`, frac: d.duc / 100, color: d.duc >= DUC.need ? '#ffe27a' : '#c9a35a' }),
        over(g, F, p, d, now) {
            const k = (now - d.ducAt) / 520;
            if (k < 0 || k > 1 || !d.ducAt) return;
            g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k;
            A().drawArt(g, 'palm', p.x, p.y - 40, -Math.PI / 2, 120 + 260 * k, '#ffd873');
            g.strokeStyle = '#ffe9a8'; g.lineWidth = 10 * (1 - k) + 1;
            g.beginPath(); g.ellipse(p.x, p.y, DUC.r * k, DUC.r * k * 0.8, 0, 0, Math.PI * 2); g.stroke();
            g.restore();
        },
        tip(F, p, d, foe, now, t) { return d.duc >= DUC.need && foe && actionDist(p, foe) < DUC.r ? `Đủ công đức: giữ ${key(t)} để trấn áp quanh thân` : ''; },
        how: t => `Đứng gần chịu đòn bằng hộ thể để tích công đức, chạm ${key(t)} dựng hộ thể đúng lúc được gấp đôi`
    };

    /* ---------- Ma tu: Huyết tế. Hết linh lực trả bằng máu, càng ít máu càng mạnh, địch lộ sơ hở thì hút lại ---------- */
    const HUYET = { cost: 0.05, floor: 0.12, burn: 0.07, qi: 0.34, rage: 0.5, leech: 0.5, cap: 0.035, trickle: 0.006 };
    S.ma = {
        name: 'Ma tu', element: 'Hỏa', art: { shape: 'moon', color: '#ff4a4a' }, slash: true, holdName: 'huyết tế',
        about: 'Huyết tế: hết linh lực thì chiêu tự trả bằng máu và mạnh hơn. Giữ nút khiên để đốt máu lấy linh lực, vẫn đi lại được. Càng ít máu càng đau, địch lộ sơ hở thì hút máu lại.',
        basic: { power: 0.95, melee: 1.3, range: 380, every: 2 },
        kit: { slots: ['yeu_trao', 'huyet_sat', 'dia_thu_phu', 'phi_kiem', 'cuu_u'], ult: 'huyet_hai' },
        bloodPower: 1.35,
        init(d) { d.te = false; d.teAt = 0; },
        blood(F, p, d, pay) {
            const need = p.maxHp * HUYET.cost;
            if (p.hp - need < p.maxHp * HUYET.floor) return false;
            if (pay) { p.hp -= need; F.ctx.fx.number?.(p.x, p.y - p.r - 30, `−${Math.round(need)} máu`, 'hurt'); }
            return true;
        },
        step(F, p, d) { d.te = false; },
        hold(F, p, d, now, dt) {
            if (p.hp <= p.maxHp * (HUYET.floor + 0.02) || p.qi >= p.qiMax) return true;
            d.te = true;
            p.hp -= p.maxHp * HUYET.burn * dt;
            p.qi = Math.min(p.qiMax, p.qi + p.qiMax * HUYET.qi * dt);
            if (now - d.teAt > 130) { d.teAt = now; F.ctx.fx.spawn?.('splash', p.x, p.y - 30, { element: 'Hỏa', radius: 12 }); }
            return true;
        },
        out: (F, p) => 1 + HUYET.rage * (1 - p.hp / p.maxHp),
        hit(F, p, d, t, dealt) { F.heal(p, F.now < (t.dp?.openUntil || 0) ? Math.min(dealt * HUYET.leech, p.maxHp * HUYET.cap) : Math.min(dealt * 0.1, p.maxHp * HUYET.trickle), true); },
        gauge: (p, d) => ({ text: d.te ? 'Huyết tế' : `Huyết sát +${pct(HUYET.rage * (1 - p.hp / p.maxHp) * 100)}`, frac: 1 - p.hp / p.maxHp, color: '#ff5a5a' }),
        over(g, F, p, d, now) {
            const k = 1 - p.hp / p.maxHp;
            if (!d.te && k < 0.25) return;
            g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (d.te ? 0.6 : k * 0.5) + Math.sin(now / 110) * 0.08;
            A().drawOrb(g, p.x, p.y - 32 - A().liftOf(p), 58, '#ff2f2f');
            g.restore();
        },
        tip(F, p, d, foe, now, t) {
            if (foe && now < (foe.dp?.openUntil || 0)) return 'Địch lộ sơ hở: đánh dồn để hút máu lại';
            if (p.qi < p.qiMax * 0.2) return p.hp > p.maxHp * 0.4 ? `Cạn linh lực: cứ ra chiêu bằng máu, hoặc giữ ${key(t)} huyết tế` : 'Máu đã thấp: đòn rất đau, nhưng hãy chờ địch lộ sơ hở để hút lại';
            return '';
        },
        how: t => `Giữ ${key(t)} để đốt máu lấy linh lực, vẫn chạy và đánh được`
    };

    /* ---------- Đan tu: Lò đan. Hệ của chiêu vừa dùng quyết định viên đang luyện; chạm nút khiên để dùng viên cũ nhất ---------- */
    const DAN = { max: 3, hits: 6, holdS: 0.7, heal: 0.14, ward: 0.35, boom: 2.3, boomR: 135, boomWard: 3, fogR: 120, fogMs: 5000, fogTick: 500, fog: 0.32, fogWard: 1.6, cd: 420 };
    const PILL = { hoi: { name: 'Hồi Xuân đan', short: 'Hồi', color: '#7fe08a' }, doc: { name: 'Thực Cốt đan', short: 'Độc', color: '#b77bff' }, no: { name: 'Bạo Liệt đan', short: 'Nổ', color: '#ff8a3c' } };
    const PILL_OF = { 'Mộc': 'hoi', 'Thủy': 'hoi', 'Thổ': 'doc', 'Kim': 'doc', 'Hỏa': 'no' };
    S.dan = {
        name: 'Đan tu', element: 'Hỏa', art: { shape: 'flame', color: '#ffa24a' }, pose: ['palm_push', 'med_burst', 'twin_palm'],
        tapName: 'Dùng đan', holdName: 'vận khí và luyện đan nhanh',
        about: 'Lò đan: chiêu Mộc, Thủy luyện đan hồi; Thổ, Kim luyện đan độc; Hỏa luyện đan nổ. Đánh trúng hoặc giữ nút khiên để luyện, chạm nút khiên để dùng viên cũ nhất.',
        basic: { power: 1, melee: 1.05, range: 480, every: 5 },
        kit: { slots: ['dan_hoa', 'liet_hoa', 'dia_thu_phu', 'loi_dinh', 'bang_thuat'], ult: 'can_khon' },
        init(d) { Object.assign(d, { pills: [], brew: 0, recipe: 'no', fogs: [] }); },
        cast(F, p, d, def) { d.recipe = PILL_OF[def.element] || d.recipe; },
        cook(F, p, d, n) {
            if (d.pills.length >= DAN.max) { d.brew = 0; return; }
            d.brew += n;
            if (d.brew < DAN.hits) return;
            d.brew = 0;
            d.pills.push(d.recipe);
            A().note(F, p, `Thành ${PILL[d.recipe].name}`, 'parry', 48);
            F.ctx.fx.spawn?.('muzzle', p.x, p.y - 50, { element: 'Hỏa' });
        },
        hit(F, p, d, t, dealt, o) { if (o.basic) this.cook(F, p, d, 1); },
        step(F, p, d, now, dt) {
            if (d.van) this.cook(F, p, d, dt / DAN.holdS * DAN.hits);
            d.fogs = d.fogs.filter(q => now < q.until);
            for (const q of d.fogs) {
                if (now < q.next) continue;
                q.next = now + DAN.fogTick;
                near(F, q.x, q.y, DAN.fogR).forEach(t => A().blow(F, t, DAN.fog, { element: 'Mộc', dpWard: DAN.fogWard, aoe: true, noCrit: true, status: { kind: 'slow', value: 0.3, duration: 0.8, id: 'dan_doc' } }));
            }
        },
        tap(F, p, d, now) {
            if (!d.pills.length) return false;
            const kind = d.pills.shift(), t = A().acquire(F);
            cool(F, DAN.cd);
            A().stopVan(F);
            if (kind === 'hoi') {
                F.heal(p, p.maxHp * DAN.heal);
                A().ward(F, DAN.ward);
                F.ctx.fx.spawn?.('heal', p.x, p.y, { follow: p });
                A().note(F, p, PILL.hoi.name, 'heal', 48);
                return true;
            }
            const at = t && actionDist(p, t) < 520 ? { x: t.x, y: t.y } : { x: p.x + Math.cos(p.facing) * 220, y: p.y + Math.sin(p.facing) * 220 };
            F.setAction(p, 'cast', 300);
            p.castPose = p.anim.pose = 'talisman_toss';
            d.toss = { kind, x0: p.x, y0: p.y - 30 - A().liftOf(p), ...at, at: now, ms: 300 };
            asAfter(0.3, () => {
                if (d.toss?.at === now) d.toss = null;
                if (kind === 'no') { A().blast(F, at.x, at.y, DAN.boomR, DAN.boom, { dpWard: DAN.boomWard, shake: 9, element: 'Hỏa' }); return; }
                d.fogs.push({ x: at.x, y: at.y, until: F.now + DAN.fogMs, next: F.now });
            });
            return true;
        },
        gauge: (p, d) => ({ text: d.pills.length ? `Lò đan: ${d.pills.map(k => PILL[k].short).join(' · ')}` : `Đang luyện ${PILL[d.recipe].short}`, frac: d.brew / DAN.hits, color: PILL[d.recipe].color }),
        ground(g, F, p, d, now) {
            for (const q of d.fogs) {
                const k = Math.min(1, (q.until - now) / 600);
                g.save(); g.globalAlpha = 0.5 * k;
                for (let i = 0; i < 9; i++) { const a = i * 2.4 + now / 1900, r = DAN.fogR * (0.2 + (i % 4) * 0.22); A().drawOrb(g, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.75, 56, '#8a4fd0'); }
                g.globalAlpha = 0.8 * k; g.strokeStyle = '#c79bff'; g.lineWidth = 2.5; g.setLineDash([10, 8]);
                g.beginPath(); g.ellipse(q.x, q.y, DAN.fogR, DAN.fogR * 0.8, 0, 0, Math.PI * 2); g.stroke();
                g.restore();
            }
        },
        over(g, F, p, d, now) {
            d.pills.forEach((k, i) => { const a = now / 700 + i * 2.09; A().drawArt(g, 'pill', p.x + Math.cos(a) * 40, p.y - 40 - A().liftOf(p) + Math.sin(a) * 14, 0, 30, PILL[k].color); });
            if (!d.toss) return;
            const k = Math.min(1, (now - d.toss.at) / d.toss.ms), q = d.toss;
            A().drawArt(g, 'pill', q.x0 + (q.x - q.x0) * k, q.y0 + (q.y - q.y0) * k - Math.sin(k * Math.PI) * 90, 0, 40, PILL[q.kind].color);
        },
        tip(F, p, d, foe, now, t) {
            if (!d.pills.length) return '';
            const k = d.pills[0];
            return `Có ${PILL[k].name}: chạm ${key(t)} để ${k === 'hoi' ? 'uống, hồi máu và hộ thể' : k === 'no' ? 'ném nổ, phá hộ thể mạnh' : 'ném thành vùng độc'}`;
        },
        how: t => `Ra chiêu để chọn loại đan, đánh trúng hoặc giữ ${key(t)} để luyện`
    };

    /* ---------- Trận tu: Trận kỳ. Độn hoặc ra chiêu thì cắm cờ tại chỗ đứng, đủ ba cờ vây được địch thì kết trận ---------- */
    const TRAN = { max: 3, lifeMs: 13000, gap: 85, pad: 34, ms: 6000, tick: 500, power: 0.2, ward: 2, taken: 1.2, slow: 0.45, throwQi: 0.1, throwCd: 1600, behind: 150, area: 9000 };
    const inTri = (q, x, y, pad) => {
        const [a, b, c] = q, side = (u, v) => (x - v.x) * (u.y - v.y) - (u.x - v.x) * (y - v.y);
        const s = [side(a, b), side(b, c), side(c, a)];
        if (!(s.some(v => v < 0) && s.some(v => v > 0))) return true;
        return [[a, b], [b, c], [c, a]].some(([u, v]) => { const dx = v.x - u.x, dy = v.y - u.y, t = Math.max(0, Math.min(1, ((x - u.x) * dx + (y - u.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - u.x - dx * t, y - u.y - dy * t) <= pad; });
    };
    S.tran = {
        name: 'Trận tu', element: 'Thổ', art: { shape: 'talisman', color: '#ffcf6b' }, pose: ['talisman_toss', 'seal', 'talisman_toss'],
        tapName: 'Ném trận kỳ',
        about: 'Trận kỳ: mỗi lần độn hoặc ra chiêu thì cắm một lá cờ ngay chỗ đứng. Chạm nút khiên để ném cờ ra sau lưng địch. Ba lá vây được địch thì kết trận: địch bị trói chậm, chịu đòn đau hơn, hộ thể mòn dần.',
        basic: { power: 1, melee: 1, range: 500, every: 6 },
        kit: { slots: ['van_doc', 'liet_hoa', 'dia_thu_phu', 'loi_dinh', 'bang_thuat'], ult: 'vo_cuc' },
        init(d) { Object.assign(d, { flags: [], array: null }); },
        plant(F, p, d, x, y) {
            const now = F.now;
            if (d.array || d.flags.some(q => Math.hypot(q.x - x, q.y - y) < TRAN.gap)) return false;
            d.flags.push({ x, y, at: now, until: now + TRAN.lifeMs });
            if (d.flags.length > TRAN.max) d.flags.shift();
            F.ctx.fx.spawn?.('cast', x, y, { element: 'Thổ', radius: 40 });
            this.close(F, p, d);
            return true;
        },
        /* Ba cờ thành hình và có địch ở trong thì kết trận; địch đi vào sau cũng được */
        close(F, p, d) {
            const now = F.now;
            if (d.array || d.flags.length < TRAN.max) return;
            const [a, b, c] = d.flags, area = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
            if (area < TRAN.area || !F.livingFoes().some(t => !t.idleWander && inTri(d.flags, t.x, t.y, TRAN.pad))) return;
            d.array = { pts: d.flags.slice(), at: now, until: now + TRAN.ms, next: now };
            F.ctx.fx.shake?.(7);
            A().note(F, p, 'Tam Tài trận thành!', 'crit', 60);
        },
        cast(F, p, d) { this.plant(F, p, d, p.x, p.y); },
        dodge(F, p, d) { this.plant(F, p, d, p.x, p.y); return false; },
        tap(F, p, d) {
            const t = A().acquire(F);
            if (!t || d.array) return false;
            if (!A().pay(F, TRAN.throwQi, 'Ném trận kỳ')) return true;
            cool(F, TRAN.throwCd);
            A().ward(F, 0.25);
            const a = actionAngle(p, t);
            if (!this.plant(F, p, d, t.x + Math.cos(a) * TRAN.behind, t.y + Math.sin(a) * TRAN.behind)) A().note(F, p, 'Cờ cắm quá gần nhau', 'miss');
            F.setAction(p, 'cast', 300);
            p.castPose = p.anim.pose = 'talisman_toss';
            return true;
        },
        step(F, p, d, now) {
            d.flags = d.flags.filter(q => now < q.until);
            this.close(F, p, d);
            const z = d.array;
            if (!z) return;
            if (now >= z.until) { d.array = null; d.flags = []; return; }
            if (now < z.next) return;
            z.next = now + TRAN.tick;
            for (const t of F.livingFoes()) {
                t.dp.inArray = inTri(z.pts, t.x, t.y, TRAN.pad) ? now + TRAN.tick + 60 : 0;
                if (!t.dp.inArray) continue;
                A().blow(F, t, TRAN.power, { element: 'Thổ', dpWard: TRAN.ward, aoe: true, noCrit: true, status: { kind: 'slow', value: t.boss ? TRAN.slow * 0.6 : TRAN.slow, duration: 0.8, id: 'tran_ky' } });
                /* Quái nhỏ và tinh anh bị kéo về giữa trận */
                if (!t.boss) { const cx = (z.pts[0].x + z.pts[1].x + z.pts[2].x) / 3, cy = (z.pts[0].y + z.pts[1].y + z.pts[2].y) / 3; A().push(t, Math.atan2(cy - t.y, cx - t.x), Math.min(26, Math.hypot(cx - t.x, cy - t.y))); }
            }
        },
        out: (F, p, d, t) => (F.now < (t.dp?.inArray || 0) ? TRAN.taken : 1),
        qi: (F, p, d, now) => (d.array ? 0.04 : 0),
        gauge: (p, d, now) => (d.array ? { text: 'Trận đang vận hành', frac: (d.array.until - now) / TRAN.ms, color: '#ffe27a' } : { text: `Trận kỳ ${d.flags.length}/3`, frac: d.flags.length / 3, color: '#e0b25a' }),
        ground(g, F, p, d, now) {
            const pts = d.array ? d.array.pts : d.flags;
            if (pts.length > 1) {
                g.save();
                g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); if (pts.length > 2) g.closePath();
                if (d.array) {
                    g.fillStyle = `rgba(255,196,84,${0.2 + Math.sin(now / 160) * 0.06})`; g.fill();
                    const cx = (pts[0].x + pts[1].x + pts[2].x) / 3, cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
                    g.save(); g.translate(cx, cy); g.scale(1, 0.62); g.rotate(now / 1300); g.strokeStyle = 'rgba(255,226,140,.85)'; g.lineWidth = 3;
                    g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.stroke();
                    g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * Math.PI * 6 / 8; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 58, Math.sin(a) * 58); } g.stroke(); g.restore();
                }
                g.strokeStyle = d.array ? '#ffe9a0' : 'rgba(255,214,120,.65)'; g.lineWidth = d.array ? 5 : 2.5;
                if (!d.array) g.setLineDash([9, 8]);
                g.stroke(); g.restore();
            }
            pts.forEach((q, i) => {
                const wave = Math.sin(now / 200 + i) * 4, up = Math.min(1, (now - q.at) / 160);
                g.save(); g.translate(q.x, q.y); g.globalAlpha = up;
                g.strokeStyle = '#3a2414'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -56); g.stroke();
                g.fillStyle = ['#c8402f', '#e0a93a', '#3f8f6d'][i]; g.strokeStyle = '#f2d68a'; g.lineWidth = 1.5;
                g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(16, -52 + wave, 32, -46); g.lineTo(0, -30); g.closePath(); g.fill(); g.stroke();
                g.restore();
            });
        },
        tip(F, p, d, foe, now, t) {
            if (d.array) return 'Địch đang trong trận: dồn chiêu, đòn đau hơn một phần tư';
            if (d.flags.length === 3) return 'Cờ đã đủ: dụ địch bước vào giữa ba lá, hoặc cắm lại';
            if (d.flags.length === 2) return `Còn một lá: đứng sang phía bên kia địch rồi độn hoặc ra chiêu, hoặc chạm ${key(t)} ném cờ ra sau lưng nó`;
            return d.flags.length === 1 ? 'Đi vòng quanh địch rồi độn hoặc ra chiêu để cắm lá thứ hai' : '';
        },
        how: () => 'Độn hoặc ra chiêu để cắm cờ ngay chỗ đứng, cắm ba lá vây lấy địch'
    };

    /* ---------- Thú tu: Hóa hình. Người đánh xa giữ sức, thú nhanh và chỉ vồ; mỗi lần đổi dạng ngưng lại hộ thể ---------- */
    const YEU = { qi: 0.12, cd: 1100, drain: 0.085, ward: 0.35, leap: 1.9, leapWard: 2.6, bleed: 0.07, bleedMs: 3000, min: 0.2 };
    S.yeu = {
        name: 'Thú tu', element: 'Mộc', art: { shape: 'claw', color: '#c8f08a' }, pose: ['dragon_claw', 'heavy_slash', 'dragon_claw'],
        tapName: 'Hóa hình',
        about: 'Hóa hình: chạm nút khiên để hóa hổ hoặc trở lại người. Hổ chạy nhanh, vồ liên tục, cào chảy máu nhưng hao linh lực; người đánh xa và hồi linh lực. Lúc hóa hổ là một cú vồ phá hộ thể.',
        basic: { power: 1, melee: 1.1, range: 440, every: 99 },
        kit: { slots: ['yeu_trao', 'bang_kich', 'kim_than', 'tung_dia_kim_quang', 'long_trao'], ult: 'hon_don' },
        init(d) { Object.assign(d, { beast: false, beastEnt: null }); },
        now: (p, d) => (d?.beast ? { every: 0, rushMax: 430, melee: 1, pace: 0.62, move: 1.35, wardMul: 0.9 } : {}),
        tap(F, p, d, now) {
            if (now < d.openUntil) return false;
            if (!d.beast && p.qi < p.qiMax * YEU.min) { F.say('Hóa hình cần 20% linh lực'); return true; }
            if (!A().pay(F, YEU.qi, 'Hóa hình')) return true;
            cool(F, YEU.cd);
            this.turn(F, p, d, !d.beast);
            A().ward(F, YEU.ward);
            const t = d.beast && A().acquire(F);
            if (t && !A().airOf(t) && !A().airOf(p) && actionDist(p, t) < 430) A().rush(F, t, { power: YEU.leap, ward: YEU.leapWard });
            return true;
        },
        turn(F, p, d, on) {
            d.beast = on;
            if (on && d.air) A().fly(F, p, false);
            F.ctx.fx.spawn?.('explosion', p.x, p.y - 24, { element: 'Mộc', radius: 60, shake: 5 });
            A().note(F, p, on ? 'Hóa hổ!' : 'Trở lại nhân hình', 'crit', 56);
        },
        step(F, p, d, now) {
            /* Vết cào chảy máu theo nhịp nửa giây */
            for (const t of F.livingFoes()) {
                const b = t.dp?.bleed;
                if (!b || now > b.until || now < b.next) continue;
                b.next = now + 500;
                A().blow(F, t, YEU.bleed, { dot: true, noCrit: true, noDodge: true });
            }
            if (d.beast && p.qi <= p.qiMax * 0.02) { this.turn(F, p, d, false); F.say('Cạn linh lực, trở lại nhân hình'); } if (d.beast && d.air) A().fly(F, p, false);
        },
        qi: (F, p, d) => (d.beast ? -YEU.drain : 0.015),
        hit(F, p, d, t, dealt, o) { if (d.beast && o.melee) t.dp.bleed = { until: F.now + YEU.bleedMs, next: t.dp.bleed?.next || F.now + 500 }; },
        foeTag: (e, d, now) => (d.bleed && now < d.bleed.until ? { text: 'Chảy máu', color: '#ff6b5a', frac: (d.bleed.until - now) / YEU.bleedMs } : null),
        body(g, F, p, d, now) {
            if (!d.beast) return null;
            const b = d.beastEnt || (d.beastEnt = { id: `ho_${p.id}`, side: 'ally', name: 'Bạch Hổ', kind: 'beast', r: 25, statuses: [], cooldowns: {}, hp: 1, maxHp: 1, anim: { name: 'idle', t: 0 }, look: null, realmIndex: p.realmIndex });
            Object.assign(b, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing, flip: p.flip, state: p.state === 'cast' ? 'attack' : p.state === 'run' ? 'walk' : p.state, anim: p.anim, elements: p.elements, speed: p.speed, hp: p.hp, maxHp: p.maxHp, shield: p.shield, dp: { ward: d.ward }, statuses: p.statuses });
            return b;
        },
        gauge: (p, d) => ({ text: d.beast ? 'Hổ hình' : 'Nhân hình', frac: p.qi / p.qiMax, color: d.beast ? '#ffb25a' : '#a8e07a' }),
        tip(F, p, d, foe, now, t) {
            if (d.beast && p.qi < p.qiMax * 0.25) return `Hổ hình sắp hết linh lực: chạm ${key(t)} trở lại người, đánh xa để hồi`;
            if (!d.beast && p.qi > p.qiMax * 0.6) return `Đủ linh lực: chạm ${key(t)} hóa hổ, vồ ngay vào địch`;
            return '';
        },
        how: t => `Người: đánh xa, hồi linh lực. Hổ: vồ liên tục. Chạm ${key(t)} để đổi`
    };

    /* ---------- Xà tu: Độc cổ. Mỗi đòn cấy thêm cổ trùng, chạm nút khiên để kích nổ tất cả cùng lúc ---------- */
    const CO = { max: 12, ms: 7000, tick: 500, dot: 0.03, boom: 0.24, ward: 2.4, r: 170, spread: 0.5, qi: 0.06, cd: 900, min: 3 };
    S.doc = {
        name: 'Xà tu', element: 'Mộc', art: { shape: 'needle', color: '#9be05a', size: 0.9 }, pose: ['fan_flick', 'dragon_claw', 'talisman_toss'],
        tapName: 'Kích nổ cổ độc',
        about: 'Độc cổ: mỗi đòn trúng cấy cổ trùng lên địch, tối đa 12, độc ngấm dần theo số cổ. Chạm nút khiên để kích nổ hết, lây sang quái đứng gần. Nổ lúc địch lộ sơ hở là đau nhất.',
        basic: { power: 0.95, melee: 0.95, range: 480, every: 6 },
        kit: { slots: ['xa_nha', 'phe_tam', 'dia_thu_phu', 'loi_dinh', 'cuu_u'], ult: 'van_doc' },
        add(t, n, now) { const c = t.dp; c.co = Math.min(CO.max, (now < (c.coUntil || 0) ? c.co : 0) + n); c.coUntil = now + CO.ms; c.coNext = c.coNext > now ? c.coNext : now + CO.tick; },
        /* Hai kim độc một lượt, bay vòng hai phía */
        shot(F, p, d, t, power, k, range) { [1, -1].forEach(side => A().throwArt(F, t, power * 0.5, { side, curve: 0.7, range, big: k === 2, delay: side > 0 ? 0 : 60 })); return true; },
        hit(F, p, d, t, dealt, o) { if (A().alive(t) && t.dp && !(o.basic && !o.melee && F.now - (t.dp.coAt || 0) < 40)) { t.dp.coAt = F.now; this.add(t, o.basic ? 1 : 0.5, F.now); } },
        step(F, p, d, now) {
            for (const t of F.livingFoes()) {
                const c = t.dp;
                if (!c?.co) continue;
                if (now > c.coUntil) { c.co = 0; continue; }
                if (now < c.coNext) continue;
                c.coNext = now + CO.tick;
                A().blow(F, t, CO.dot * c.co, { dot: true, noCrit: true, noDodge: true });
            }
        },
        tap(F, p, d, now) {
            const list = F.livingFoes().filter(t => (t.dp?.co || 0) >= CO.min && actionDist(p, t) < 700);
            if (!list.length) return false;
            if (!A().pay(F, CO.qi, 'Kích nổ')) return true;
            cool(F, CO.cd);
            F.setAction(p, 'cast', 300);
            p.castPose = p.anim.pose = 'finger';
            for (const t of list) {
                const n = Math.floor(t.dp.co);
                t.dp.co = 0;
                F.ctx.fx.spawn?.('explosion', t.x, t.y - t.r, { element: 'Mộc', radius: 44 + n * 6, shake: 2 + n * 0.5 });
                A().note(F, t, n >= CO.max ? `Vạn cổ phệ tâm ×${n}` : `Nổ cổ ×${n}`, 'crit', 50);
                F.livingFoes().forEach(q => { if (q !== t && Math.hypot(q.x - t.x, q.y - t.y) < CO.r) this.add(q, n * CO.spread, now); });
                A().blow(F, t, CO.boom * n, { dpWard: CO.ward });
            }
            return true;
        },
        foeTag: (e, d, now) => (d.co >= 1 && now < d.coUntil ? { text: `Cổ độc ×${Math.floor(d.co)}`, color: d.co >= CO.max ? '#d6ff5a' : '#9be05a', frac: d.co / CO.max } : null),
        tip(F, p, d, foe, now, t) {
            const n = Math.floor(foe?.dp?.co || 0);
            if (n >= CO.min && now < (foe.dp.openUntil || 0)) return `Địch lộ sơ hở: chạm ${key(t)} kích nổ ${n} cổ ngay`;
            return n >= CO.max ? `Cổ độc đã đầy: chạm ${key(t)} kích nổ` : '';
        },
        how: t => `Đánh trúng để cấy cổ, đủ nhiều thì chạm ${key(t)} kích nổ`
    };

    /* ---------- Long tu: Long uy. Chiêu để lại vũng nước, địch đứng trong nước thì đòn cuối chuỗi gọi sét ---------- */
    const LONG = { max: 4, r: 112, ms: 9500, bolt: 0.68, boltWard: 2, uses: 4, gapMs: 700, guard: 0.8, qi: 0.03, out: 1.05, roarQi: 0.1, roarCd: 3000, roarR: 330, pull: 210, pullBoss: 90 };
    S.long = {
        name: 'Long tu', element: 'Thủy', art: { shape: 'orb', color: '#5fd0ff', size: 1.15 }, pose: ['dragon_claw', 'twin_palm', 'dragon_claw'],
        tapName: 'Long ngâm',
        about: 'Long uy: mỗi chiêu để lại một vũng nước có mưa. Địch đứng trong nước mà trúng đòn cuối chuỗi thì bị sét đánh, sét lan khắp vũng. Đứng trong nước mình hồi linh lực và đỡ đau. Chạm nút khiên gầm lên kéo địch vào vũng.',
        basic: { power: 1, melee: 1.2, range: 420, every: 3 },
        kit: { slots: ['cuong_phong', 'huyet_sat', 'dia_thu_phu', 'phuc_ma', 'long_trao'], ult: 'thien_loi' },
        init(d) { d.pools = []; d.boltAt = 0; },
        inPool: (d, e) => d.pools.find(q => Math.hypot(e.x - q.x, (e.y - q.y) / 0.8) < q.r + e.r * 0.5),
        pour(F, d, x, y, r = LONG.r) {
            const old = d.pools.find(q => Math.hypot(q.x - x, q.y - y) < 70);
            if (old) { old.until = F.now + LONG.ms; old.uses = LONG.uses; return; }
            d.pools.push({ x, y, r, at: F.now, until: F.now + LONG.ms, uses: LONG.uses });
            if (d.pools.length > LONG.max) d.pools.shift();
        },
        cast(F, p, d, def, t) { this.pour(F, d, t ? t.x : p.x, t ? t.y : p.y, def.slotKind === 'ult' ? LONG.r * 1.5 : LONG.r); },
        step(F, p, d, now) { d.pools = d.pools.filter(q => now < q.until && q.uses > 0); },
        hit(F, p, d, t, dealt, o) {
            if (!o.finisher || !o.basic || F.now - d.boltAt < LONG.gapMs) return;
            const q = this.inPool(d, t);
            if (!q) return;
            d.boltAt = F.now;
            q.uses--;
            A().note(F, t, 'Long lôi!', 'crit', 54);
            near(F, q.x, q.y, q.r).forEach(e => {
                F.ctx.fx.spawn?.('chain', e.x, e.y - 330, { x2: e.x, y2: e.y - A().liftOf(e), element: 'Thủy', duration: 0.3 });
                A().blow(F, e, LONG.bolt, { element: 'Thủy', dpWard: LONG.boltWard, aoe: true });
            });
            F.ctx.fx.shake?.(6);
        },
        tap(F, p, d, now) {
            if (!d.pools.length) return false;
            if (!A().pay(F, LONG.roarQi, 'Long ngâm')) return true;
            cool(F, LONG.roarCd);
            A().ward(F, 0.35);
            d.guardUntil = now + 500;
            F.setAction(p, 'cast', 380);
            p.castPose = p.anim.pose = 'med_burst';
            d.roarAt = now;
            A().note(F, p, 'Long ngâm', 'crit', 56);
            F.ctx.fx.shake?.(8);
            for (const e of near(F, p.x, p.y, LONG.roarR)) {
                const q = d.pools.reduce((b, z) => (!b || Math.hypot(z.x - e.x, z.y - e.y) < Math.hypot(b.x - e.x, b.y - e.y) ? z : b), null), far = Math.hypot(q.x - e.x, q.y - e.y);
                A().push(e, Math.atan2(q.y - e.y, q.x - e.x), Math.min(far, e.boss ? LONG.pullBoss : LONG.pull), 0.22);
                if (!e.boss) F.stagger(e, 500);
            }
            return true;
        },
        guard(F, p, d) { return this.inPool(d, p) ? LONG.guard : 1; },
        out(F, p, d, t) { return this.inPool(d, t) ? LONG.out : 1; },
        qi(F, p, d) { return this.inPool(d, p) ? LONG.qi : 0; },
        gauge(p, d) { return { text: d.pools.length ? `Vũng nước ${d.pools.length}/${LONG.max}` : 'Chưa có nước', frac: d.pools.length / LONG.max, color: this.inPool(d, p) ? '#8fe6ff' : '#4fa8d8' }; },
        ground(g, F, p, d, now) {
            for (const q of d.pools) {
                const k = Math.min(1, (now - q.at) / 250, (q.until - now) / 700);
                g.save(); g.translate(q.x, q.y); g.scale(1, 0.8);
                g.globalAlpha = 0.42 * k; g.fillStyle = '#2f86c8'; g.beginPath(); g.arc(0, 0, q.r * k, 0, Math.PI * 2); g.fill();
                g.globalAlpha = 0.85 * k; g.strokeStyle = '#a8e4ff'; g.lineWidth = 2.5; g.stroke();
                for (let i = 0; i < 3; i++) { const w = ((now / 1500 + i / 3) % 1); g.globalAlpha = (1 - w) * 0.55 * k; g.lineWidth = 2; g.beginPath(); g.arc(Math.sin(i * 7 + q.x) * q.r * 0.4, Math.cos(i * 5 + q.y) * q.r * 0.4, 8 + w * 40, 0, Math.PI * 2); g.stroke(); }
                g.restore();
            }
        },
        over(g, F, p, d, now) {
            g.save(); g.strokeStyle = '#bfeaff'; g.lineWidth = 1.6;
            for (const q of d.pools) for (let i = 0; i < 14; i++) {
                const t = (now / 420 + i * 0.37) % 1, x = q.x + Math.sin(i * 12.9 + q.x) * q.r * 0.9, y = q.y + Math.cos(i * 7.3 + q.y) * q.r * 0.62;
                g.globalAlpha = 0.5 * t; g.beginPath(); g.moveTo(x, y - 170 * (1 - t) - 18); g.lineTo(x - 2, y - 170 * (1 - t)); g.stroke();
            }
            const k = (now - (d.roarAt || -1e9)) / 450;
            if (k < 1) { g.globalAlpha = 1 - k; g.lineWidth = 7 * (1 - k) + 1; for (const m of [1, 0.65, 0.35]) { g.beginPath(); g.ellipse(p.x, p.y - 20, LONG.roarR * k * m, LONG.roarR * k * m * 0.8, 0, 0, Math.PI * 2); g.stroke(); } }
            g.restore();
        },
        tip(F, p, d, foe, now, t) {
            if (!d.pools.length) return 'Ra một chiêu bất kỳ để tạo vũng nước dưới chân địch';
            if (foe && !this.inPool(d, foe)) return `Địch ở ngoài nước: chạm ${key(t)} gầm kéo nó vào vũng`;
            return foe ? 'Địch đang đứng trong nước: đánh đủ chuỗi ba đòn để gọi sét' : '';
        },
        how: () => 'Ra chiêu tạo vũng nước, rồi đánh địch đang đứng trong nước'
    };

    /* ---------- Cầm tu: Ngự không. Tự bay khi vào trận, bay không hao linh lực; càng ở cao lâu bổ nhào càng nặng ---------- */
    const CAM = { ms: 3600, power: 1.5, more: 2.6, ward: 2, wardMore: 2.2, backMs: 480, low: 0.55, feather: 0.36 };
    S.cam = {
        name: 'Cầm tu', element: 'Hỏa', art: { shape: 'feather', color: '#ffab5a', size: 0.95 }, pose: ['fan_flick', 'whirlwind', 'fan_flick'],
        about: 'Ngự không: vào trận là tự bay lên, bay không hao linh lực. Ở trên cao rải lông vũ, độn về phía địch để bổ nhào. Bay càng lâu bổ nhào càng nặng, bổ xong lại vút lên.',
        basic: { power: 1.05, melee: 0.95, range: 520, every: 99 },
        kit: { slots: ['yeu_trao', 'liet_hoa', 'dia_thu_phu', 'loi_dinh', 'cuu_u'], ult: 'phuong_viem' },
        airFree: true, airFollow: 6500, lowFly: CAM.low,
        now: (p, d) => (d?.air ? { move: 1.1 } : {}),
        cao: (d, now) => (d.air ? Math.min(1, (now - d.airAt) / CAM.ms) : 0),
        step(F, p, d, now) {
            const busy = F.livingFoes().some(f => !f.idleWander && actionDist(p, f) < 700);
            if (!d.air && busy && !p.dash && !d.rush && now >= p.staggerUntil && now > d.openUntil && now - d.landAt > CAM.backMs) A().fly(F, p, true);
        },
        dive(F, p, d) { const k = this.cao(d, F.now); return { power: CAM.power + CAM.more * k, ward: CAM.ward + CAM.wardMore * k }; },
        dodge(F, p, d, now, angle, foe) {
            if (!d.air || !foe || A().airOf(foe) || actionDist(p, foe) > A().C.air.diveMax + 60 || actionAngleDiff(angle, actionAngle(p, foe)) > 0.7) return false;
            p.cooldowns.dodge = now + A().C.dun.cdMs;
            p.dodgeUntil = now + 420;
            A().dropChant(F);
            A().dive(F, foe);
            return true;
        },
        /* Ba lông vũ xòe quạt; nhịp cuối năm chiếc */
        shot(F, p, d, t, power, k, range) {
            const n = k === 2 ? 5 : 3;
            for (let i = 0; i < n; i++) A().throwArt(F, t, power * CAM.feather * 3 / n, { side: i - (n - 1) / 2 < 0 ? -1 : 1, curve: Math.abs(i - (n - 1) / 2) * 0.55, range, delay: i * 22 });
            return true;
        },
        gauge(p, d, now) { const k = this.cao(d, now); return { text: d.air ? (k >= 1 ? 'Thế bổ nhào đã đầy' : 'Lấy độ cao') : 'Dưới đất', frac: k, color: k >= 1 ? '#ffd257' : '#ff9a5a' }; },
        tip(F, p, d, foe, now, t) {
            if (d.air && foe && !A().airOf(foe) && this.cao(d, now) >= 1) return `Thế đã đầy: ${t ? 'kéo cần về phía địch rồi chạm nút độn' : 'nhấn Shift hướng vào địch'} để bổ nhào`;
            return '';
        },
        how: t => `Giữ nút đánh rải lông vũ từ trên cao, ${t ? 'độn' : 'Shift'} về phía địch để bổ nhào`
    };

    /* ---------- Hồ tu: Mị hoặc. Độn để lại ảo ảnh chịu đòn thay; địch đánh trúng ảo ảnh thì trúng mị ---------- */
    const HO = { max: 3, ms: 5200, gapMs: 250, r: 125, burst: 0.75, ward: 2.4, need: 3, charmMs: 2600, charmTaken: 1.35, lure: 460, qi: 0.07, cd: 900, place: 0.25 };
    S.ho = {
        name: 'Hồ tu', element: 'Hỏa', art: { shape: 'flame', color: '#ff8ad0' }, pose: ['fan_flick', 'finger', 'fan_flick'],
        tapName: 'Hoán ảnh',
        about: 'Mị hoặc: độn để lại một ảo ảnh, địch đuổi theo đánh ảo ảnh. Ảo ảnh vỡ thì nổ hồ hỏa và địch trúng mị; đủ 3 lần thì địch ngẩn ngơ. Chạm nút khiên để đổi chỗ với ảo ảnh.',
        basic: { power: 1, melee: 1, range: 480, every: 5 },
        kit: { slots: ['van_doc', 'liet_hoa', 'ho_hoa', 'loi_dinh', 'huyen_bang'], ult: 'hon_don' },
        init(d) { d.decoys = []; },
        friends: d => d?.decoys,
        leave(F, p, d, x, y) {
            const q = actionMakeEntity({ side: 'ally', name: p.name, look: p.look, x, y, px: x, py: y, r: p.r, hp: 1, maxHp: 1, elements: p.elements, facing: p.facing, flip: p.flip, atk: 1, realmIndex: p.realmIndex });
            Object.assign(q, { decoy: true, at: F.now, until: F.now + HO.ms });
            d.decoys.push(q);
            if (d.decoys.length > HO.max) d.decoys.shift().state = 'dead';
            return q;
        },
        dodge(F, p, d) { this.leave(F, p, d, p.x, p.y); return false; },
        bait(F, p, d, e) { return d?.decoys?.reduce((b, q) => { const r = actionDist(e, q); return q.state !== 'dead' && r < HO.lure && (!b || r < actionDist(e, b)) ? q : b; }, null); },
        step(F, p, d, now) {
            for (const q of d.decoys) if (q.state !== 'dead' && now > q.until) q.state = 'dead';
            d.decoys = d.decoys.filter(q => q.state !== 'dead');
            for (const e of F.livingFoes()) {
                if (e.idleWander || !e.brain) continue;
                const q = this.bait(F, p, d, e);
                if (q) e.brain.target = q;
                else if (e.brain.target?.decoy) e.brain.target = p;
            }
        },
        popDecoy(F, p, d, q) {
            if (q.state === 'dead') return;
            q.state = 'dead';
            const now = F.now;
            A().blast(F, q.x, q.y, HO.r, HO.burst, { dpWard: HO.ward, element: 'Hỏa' }).forEach(e => {
                if (!A().alive(e)) return;
                const c = e.dp;
                c.mi = (now < (c.miUntil || 0) ? c.mi : 0) + 1;
                c.miUntil = now + 9000;
                if (c.mi < HO.need) { A().note(F, e, `Trúng mị ${c.mi}/${HO.need}`, 'parry', 50); if (!e.boss) F.stagger(e, 500); return; }
                c.mi = 0;
                c.charm = now + HO.charmMs;
                A().note(F, e, 'Ngẩn ngơ', 'crit', 56);
                if (now >= c.openUntil) F.stagger(e, e.boss ? HO.charmMs * 0.45 : HO.charmMs);
            });
        },
        out: (F, p, d, t) => (F.now < (t.dp?.charm || 0) ? HO.charmTaken : 1),
        tap(F, p, d, now) {
            if (now < d.openUntil) return false;
            if (!A().pay(F, HO.qi, 'Hoán ảnh')) return true;
            cool(F, HO.cd);
            const x = p.x, y = p.y, q = d.decoys.reduce((b, z) => (!b || actionDist(p, z) > actionDist(p, b) ? z : b), null);
            A().ward(F, HO.place);
            F.ctx.fx.spawn?.('explosion', x, y - 24, { element: 'Hỏa', radius: 36, shake: 0 });
            if (!q) { this.leave(F, p, d, x, y); const a = p.facing + Math.PI; VaDap.travel(F, p, Math.cos(a) * 60, Math.sin(a) * 60); p.px = p.x; p.py = p.y; return true; }
            Object.assign(p, { x: q.x, y: q.y, px: q.x, py: q.y, dash: null, dodgeUntil: now + 260 });
            if (VaDap.solid(F, p, p.x, p.y)) VaDap.put(F, p, { x: p.x, y: p.y }, { snap: true });
            Object.assign(q, { x, y, px: x, py: y, until: now + HO.ms });
            F.ctx.fx.spawn?.('explosion', p.x, p.y - 24, { element: 'Hỏa', radius: 36, shake: 0 });
            return true;
        },
        gauge: (p, d) => ({ text: `Ảo ảnh ${d.decoys.length}/${HO.max}`, frac: d.decoys.length / HO.max, color: '#ff9ad8' }),
        foeTag: (e, d, now) => (now < (d.charm || 0) ? { text: 'Ngẩn ngơ', color: '#ff7ac8', frac: (d.charm - now) / HO.charmMs } : d.mi && now < d.miUntil ? { text: `Mị ${d.mi}/${HO.need}`, color: '#ffa8dc', frac: d.mi / HO.need } : null),
        over(g, F, p, d, now) {
            for (const q of d.decoys) {
                g.save(); g.globalAlpha = 0.62 + Math.sin(now / 130 + q.at) * 0.1;
                try { ActionFx.drawEntity(g, Object.assign(q, { side: 'player', state: 'idle' }), now); } finally { q.side = 'ally'; }
                g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; A().drawOrb(g, q.x, q.y - 34, 52, '#ff7ac8');
                g.restore();
                for (let i = 0; i < 3; i++) { const a = now / 400 + i * 2.09; A().drawArt(g, 'flame', q.x + Math.cos(a) * 34, q.y - 30 + Math.sin(a) * 12, -Math.PI / 2, 26, '#ff8ad0'); }
            }
        },
        tip(F, p, d, foe, now, t) {
            if (foe && now < (foe.dp?.charm || 0)) return 'Địch đang ngẩn ngơ: dồn chiêu';
            if (!d.decoys.length) return `${t ? 'Chạm nút độn' : 'Nhấn Shift'} để lại ảo ảnh cho địch đánh`;
            return `Địch đang nhắm ảo ảnh: đánh từ phía sau, hoặc chạm ${key(t)} đổi chỗ để thoát`;
        },
        how: t => `${t ? 'Độn' : 'Shift'} để lại ảo ảnh, địch đánh vào ảo ảnh thì trúng mị`
    };

    return S;
})();

if (typeof window !== 'undefined') window.DAU_PHAP_SECTS = DAU_PHAP_SECTS;
