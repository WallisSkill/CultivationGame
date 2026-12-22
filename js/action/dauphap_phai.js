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

    return S;
})();

if (typeof window !== 'undefined') window.DAU_PHAP_SECTS = DAU_PHAP_SECTS;
