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
            A().blast(F, t.x, t.y, KIM.r, KIM.power, { dpWard: KIM.ward, shake: 9 }).forEach(e => { if (!e.boss) A().push(e, actionAngle(p, e), 70); });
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
    const HUYET = { cost: 0.05, floor: 0.12, burn: 0.07, qi: 0.34, rage: 0.6, leech: 0.5, cap: 0.035, trickle: 0.006 };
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
            Object.assign(b, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing, flip: p.flip, state: p.state === 'cast' ? 'attack' : p.state === 'run' ? 'walk' : p.state, anim: p.anim, elements: p.elements, speed: p.speed, hp: p.hp, maxHp: p.maxHp, shield: Math.max(0, p.shield || 0) + d.ward, statuses: p.statuses });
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

    return S;
})();

if (typeof window !== 'undefined') window.DAU_PHAP_SECTS = DAU_PHAP_SECTS;
