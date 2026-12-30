/* ===========================================================
   HỌA SƯ NHÂN VẬT — vẽ người tu tiên thủy mặc bằng canvas từ đối tượng look:
   dáng thon cao, đạo bào tay rộng, đai lưng, tóc dài bay, binh khí hoặc dù giấy,
   viền mực và màu loang. Mỗi khung (look, hướng, trạng thái, số khung) vẽ một lần rồi giữ lại.
=========================================================== */
const ACTION_PAINT_RES = 2;
const ACTION_PAINT_CAP = 320;
const ACTION_PAINT_BAKES = 8;

const ActionPainter = (() => {
    const TAU = Math.PI * 2;
    const INK = '#1a1714';
    const FW = 140, FH = 134, AX = 70, AY = 116;
    const HEIGHT = 72;
    const STATES = {
        idle: { n: 10, dur: 2.6, loop: true },
        walk: { n: 10, dur: 0.72, loop: true },
        attack: { n: 9, dur: 0.3 },
        cast: { n: 6, dur: 0.9, loop: true },
        dodge: { n: 6, dur: 0.3 },
        parry: { n: 4, dur: 0.25 },
        hit: { n: 4, dur: 0.24, loop: true },
        death: { n: 7, dur: 0.5 },
        run: { n: 10, dur: 0.5, loop: true },
        fly_sword: { n: 6, dur: 1.5, loop: true },
        fly: { n: 8, dur: 1.5, loop: true },
        hover: { n: 6, dur: 2.8, loop: true },
        cast_thrust: { n: 6, dur: 0.32 },
        cast_sweep: { n: 6, dur: 0.36 },
        cast_raise: { n: 6, dur: 0.9, loop: true },
        cast_lunge: { n: 5, dur: 0.25 },
        meditate: { n: 8, dur: 3.2, loop: true },
        climb: { n: 8, dur: 0.9, loop: true },
        charge: { n: 6, dur: 1 },
        channel: { n: 8, dur: 1.2, loop: true }
    };
    /* Thư viện thế thi pháp: mỗi chiêu một động tác riêng, có lấy đà, phát chiêu, thu thế */
    const CAST_POSES = ['finger', 'seal', 'sword_dance', 'heavy_slash', 'palm_push', 'sky_point', 'earth_stomp', 'leap_strike', 'whirlwind', 'bow_release', 'fan_flick', 'talisman_toss', 'med_burst', 'dragon_claw', 'backstep', 'twin_palm', 'summon'];
    CAST_POSES.forEach(n => { STATES['cast_' + n] = { n: 9, dur: 0.46 }; });
    const POSE_POOLS = {
        bolt: ['finger', 'palm_push', 'talisman_toss', 'bow_release', 'backstep'],
        beam: ['seal', 'twin_palm', 'palm_push', 'finger'],
        chain: ['finger', 'seal', 'palm_push'],
        fan: ['fan_flick', 'finger', 'whirlwind'],
        nova: ['earth_stomp', 'med_burst', 'whirlwind'],
        wave: ['twin_palm', 'fan_flick'],
        vortex: ['whirlwind', 'seal', 'sword_dance'],
        orbit: ['sword_dance', 'whirlwind'],
        blast: ['heavy_slash', 'leap_strike', 'earth_stomp', 'dragon_claw'],
        rain: ['sky_point', 'summon', 'seal'],
        summon: ['summon', 'seal', 'sky_point'],
        swarm: ['talisman_toss', 'fan_flick', 'sky_point'],
        trap: ['talisman_toss', 'earth_stomp'],
        dash: ['dragon_claw', 'leap_strike'],
        shield: ['seal', 'med_burst'], heal: ['med_burst', 'summon', 'seal'], buff: ['med_burst', 'seal', 'sky_point']
    };
    const BLADE_POSES = { sword_dance: 1, heavy_slash: 1, leap_strike: 1, whirlwind: 1 };
    const ALIAS = { move: 'walk', sprint: 'run', dash: 'cast_lunge', stagger: 'hit', stun: 'hit', flinch: 'hit', dead: 'death', die: 'death', block: 'parry', roll: 'dodge', skill: 'cast', ride: 'fly_sword', sword: 'fly_sword', float: 'fly', sit: 'meditate', seated: 'meditate', lotus: 'meditate' };
    const CAST_TYPES = {
        bolt: 'thrust', beam: 'thrust', chain: 'thrust', blast: 'thrust', thrust: 'thrust',
        fan: 'sweep', nova: 'sweep', wave: 'sweep', vortex: 'sweep', orbit: 'sweep', sweep: 'sweep',
        rain: 'raise', summon: 'raise', swarm: 'raise', heal: 'raise', buff: 'raise', shield: 'raise', trap: 'raise', raise: 'raise',
        dash: 'lunge', lunge: 'lunge', meditate: 'meditate'
    };
    const SLASH = { sword: 1, huvo: 1, axe: 1, hammer: 1, parasol: 1, great_axe: 1, broken_sword: 1 };
    const THRUST = { spear: 1, staff: 1, ruyi: 1, rake: 1, crescent: 1, khakkhara: 1, trident: 1, firespear: 1, rod: 1, banner: 1, halberd: 1 };
    const HELD = { fan: 1, whisk: 1, branch: 1 };
    const BACK_GRIP = { sword: 1, huvo: 1, broken_sword: 1 };
    /* Dáng người theo tranh cổ: mặt khỉ, mặt heo, mắt thứ ba, đuôi rắn, người khổng lồ, trẻ con, lão nhân, nhà sư */
    const SPECIALS = { monkey: {}, pig: {}, third_eye: {}, snake_tail: {}, giant: {}, child: {}, elder: {}, monk: {}, wraith: {}, formless: {}, nine: {}, destroyer: {}, yinyang: {}, cocoon: {}, chaos_lord: {} };
    const PROPS = { wheels: 1, sash_ribbon: 1, dog: 1, beads: 1, gourd: 1, bull: 1, whip: 1, swords4: 1, purple: 1, lotus: 1, tears: 1, armor: 1, kasaya: 1, leaves: 1, feathers: 1, keys: 1, veins: 1, markings: 1 };
    /* Kiểu y phục: dáng, độ dài, tay áo, viền gấu, cổ áo, cách vải bay */
    const OUTFITS = {
        dao: { len: 1.04, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1.2, boots: 'cloth' },
        scholar: { len: 1.04, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1.1, coat: 1, boots: 'cloth' },
        martial: { len: 0.58, sleeve: 'narrow', hem: 'plain', collar: 'cross', flow: 0.95, scarf: 1, guards: 1, trousers: 1, boots: 'boots' },
        armor: { len: 0.6, sleeve: 'narrow', hem: 'strips', collar: 'round', flow: 0.65, plates: 1, pauldron: 1, trousers: 1, boots: 'greaves' },
        kasaya: { len: 1, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1, kasaya: 1, boots: 'cloth' },
        court: { len: 1.1, sleeve: 'huge', hem: 'flare', collar: 'round', flow: 0.9, dragon: 1, belt: 1, boots: 'boots' },
        dancer: { len: 1.1, sleeve: 'gauze', hem: 'plain', collar: 'low', flow: 1.6, gauze: 1, ribbons: 2, boots: 'cloth' },
        assassin: { len: 0.52, sleeve: 'narrow', hem: 'plain', collar: 'wrap', flow: 0.95, hood: 1, mask: 1, trousers: 1, guards: 1, boots: 'boots' },
        tribal: { len: 0.46, sleeve: 'bare', hem: 'jagged', collar: 'fur', flow: 0.85, hide: 1, trousers: 1, boots: 'boots' },
        ma: { len: 1.16, sleeve: 'wide', hem: 'jagged', collar: 'fur', flow: 1.3, lining: '#7a1a24', spikes: 1, boots: 'boots' },
        phat: { len: 1, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1, beads: 1, kasaya: 1, boots: 'cloth' },
        huvo: { len: 1.05, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1.2, gauze: 0.7, void: 1, boots: 'cloth' },
        wraith: { len: 1.18, sleeve: 'gauze', hem: 'jagged', collar: 'cross', flow: 1.5, gauze: 0.8, boots: 'cloth' },
        peasant: { len: 0.62, sleeve: 'narrow', hem: 'plain', collar: 'cross', flow: 0.85, straw: 1, belt: 1, trousers: 1, boots: 'cloth' },
        brawler: { len: 0.5, sleeve: 'bare', hem: 'plain', collar: 'cross', flow: 0.95, headband: 1, belt: 1, guards: 1, trousers: 1, boots: 'boots' },
        tien: { len: 1.1, sleeve: 'huge', hem: 'plain', collar: 'cross', flow: 1.5, gauze: 1, boots: 'cloth' },
        hoang: { len: 1.12, sleeve: 'huge', hem: 'plain', collar: 'round', flow: 0.9, dragon: 1, belt: 1, boots: 'boots' },
        hac: { len: 1.1, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1.2, coat: 1, boots: 'cloth' },
        hy: { len: 1.1, sleeve: 'huge', hem: 'plain', collar: 'cross', flow: 1.3, boots: 'cloth' },
        da: { len: 0.56, sleeve: 'narrow', hem: 'plain', collar: 'cross', flow: 1.1, scarf: 1, guards: 1, trousers: 1, boots: 'boots' },
        bang: { len: 1.08, sleeve: 'wide', hem: 'plain', collar: 'fur', flow: 1.2, boots: 'cloth' },
        moc: { len: 1.06, sleeve: 'wide', hem: 'plain', collar: 'cross', flow: 1.2, boots: 'cloth' },
        kim: { len: 1, sleeve: 'narrow', hem: 'strips', collar: 'round', flow: 0.8, plates: 1, pauldron: 1, boots: 'greaves' },
        torn: { len: 0.95, sleeve: 'wide', hem: 'jagged', collar: 'cross', flow: 1, boots: 'boots' },
        giant: { len: 0.5, sleeve: 'bare', hem: 'jagged', collar: 'none', flow: 0.75, hide: 1, bare: 1, trousers: 1, boots: 'cloth' },
        vault: { len: 0.62, sleeve: 'narrow', hem: 'strips', collar: 'round', flow: 0.65, plates: 1, pauldron: 1, trousers: 1, bronze: 1, guards: 1, boots: 'greaves' }
    };
    const ELEGANT = { dancer: 1, scholar: 1, court: 1 };
    const HELMS = { straw: 1, guan: 1, crown: 1, hood: 1, veil: 1, phoenix: 1, warhelm: 1, mask: 1 };
    const BOOTS = { cloth: 1, greaves: 1, boots: 1 };
    const AMULETS = { jade: 1, necklace: 1, talisman: 1 };
    const RIM_OFFSETS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]];

    const frames = new Map();
    const lastFor = new Map();
    const looks = new WeakMap();
    const rgbMemo = new Map();
    let scratch = null, tintC = null;
    let budgetAt = 0, budget = 0;

    const lerp = (a, b, t) => a + (b - a) * t;
    const ease = t => t * t * (3 - 2 * t);
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

    function rgb(c) {
        let v = rgbMemo.get(c);
        if (v) return v;
        let h = String(c || '#888888').replace('#', '');
        if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map(x => x + x).join('');
        const n = parseInt(h.slice(0, 6), 16);
        v = isNaN(n) ? [136, 136, 136] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        if (rgbMemo.size > 3000) rgbMemo.clear();
        rgbMemo.set(c, v);
        return v;
    }

    function hexOf(r, g, b) {
        return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }

    function mix(a, b, t) {
        const x = rgb(a), y = rgb(b);
        return hexOf(Math.round(x[0] + (y[0] - x[0]) * t), Math.round(x[1] + (y[1] - x[1]) * t), Math.round(x[2] + (y[2] - x[2]) * t));
    }

    function shade(c, k) {
        return k >= 0 ? mix(c, '#ffffff', k) : mix(c, '#000000', -k);
    }

    function rgba(c, a) {
        const v = rgb(c);
        return `rgba(${v[0]},${v[1]},${v[2]},${clamp(a, 0, 1)})`;
    }

    const isHex = c => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c);
    const col = (c, d) => isHex(c) ? c : d;

    /* ---------- look ---------- */
    function ringOf(realm) {
        if (realm == null || !(realm >= 0)) return null;
        if (typeof backRingStyle === 'function') {
            try {
                const s = backRingStyle(realm);
                return { realm, color: s.color, edge: s.edge || null, radii: s.radii.slice() };
            } catch (err) { }
        }
        return { realm, color: '#ffffff', edge: null, radii: [20] };
    }

    function qualityOf(c, shadeK = 0) {
        if (!isHex(c) || typeof GEAR_QUALITIES === 'undefined') return -1;
        const v = rgb(c);
        let best = -1, bestD = 30;
        GEAR_QUALITIES.forEach((q, i) => {
            const w = rgb(shadeK ? shade(q.color, shadeK) : q.color);
            const d = Math.abs(w[0] - v[0]) + Math.abs(w[1] - v[1]) + Math.abs(w[2] - v[2]);
            if (d < bestD) { bestD = d; best = i; }
        });
        return best;
    }

    /* Người không mặc đồ có kiểu (NPC, quái hình người): đoán y phục từ dáng vẻ và binh khí */
    const HEAVY = { spear: 1, trident: 1, great_axe: 1, axe: 1, rake: 1, crescent: 1, firespear: 1, banner: 1 };
    function defaultOutfit(r, l) {
        if (r.huvo) return 'huvo';
        if (r.props.armor) return 'armor';
        if (r.special === 'monk' || r.props.kasaya || r.hairStyle === 5) return 'kasaya';
        if (r.crown === 'wheel') return 'phat';
        if (r.race === 'yeu') return 'tribal';
        if (HEAVY[l.weapon] && !r.fem) return 'armor';
        if (l.weapon === 'fan' || l.weapon === 'whisk') return 'scholar';
        if (r.fem && (l.weapon === 'orb' || l.aura)) return 'dancer';
        if (r.beard && l.crown === 'guan') return 'court';
        return 'dao';
    }

    /* Người chưa được gán bộ tranh (quái hình người, lính gác, khách qua đường): chọn bộ pixel hợp dáng nhất.
       Hình dạng thần thoại không phải người vẫn dùng hình vẽ tay */
    const HAND_DRAWN = { formless: 1, nine: 1, destroyer: 1, yinyang: 1, cocoon: 1, chaos_lord: 1 };
    /* Dáng riêng của người có tên trong truyện (AnhSang.dang) */
    const BODY_SHAPE = { npc_ban_co: 'luc', npc_thiet_lao: 'luc', foe_a_tu_la: 'luc' };
    const MYTH_ART = { monkey: 'npc_ngo_khong', pig: 'npc_bat_gioi', child: 'npc_na_tra', snake_tail: 'npc_nu_oa', giant: 'npc_ban_co' };
    function spriteFor(r, l) {
        if (r.special === 'monk') return 'out_phat';
        if (MYTH_ART[r.special]) return MYTH_ART[r.special];
        if (r.special === 'elder' || (r.beard && ['dao', 'scholar', 'court'].includes(r.outfit))) return 'npc_elder';
        return 'out_' + r.outfit;
    }

    /* Phần ngoại hình người chơi tự chọn (look.custom); phần không chọn giữ nguyên dáng của hệ tu.
       look của người khác đến qua mạng nên giá trị lạ bị bỏ */
    const CUSTOM_PARTS = { hairStyle: 7, face: 3, eyeShape: 3, brow: 3, beard: 3 };
    const CUSTOM_COLORS = ['hair', 'skin', 'eyes', 'robe'];
    function customLook(l) {
        const on = l.custom, out = {};
        if (!on || typeof on !== 'object') return null;
        const picked = k => k in on && on[k] != null && on[k] !== false;
        for (const k in CUSTOM_PARTS) if (picked(k) && Number.isInteger(l[k]) && l[k] >= 0 && l[k] < CUSTOM_PARTS[k]) out[k] = l[k];
        /* Màu lấy từ lựa chọn: look.robe có thể đang mang màu của giáp */
        CUSTOM_COLORS.forEach(k => { const c = picked(k) && [on[k], l[k]].find(v => /^#[0-9a-f]{6}$/i.test(v)); if (c) out[k] = c; });
        out.key = Object.entries(out).join();
        return out.key ? out : null;
    }

    function resolve(look) {
        if (look && look.__painted) return look;
        if (look && typeof look === 'object') {
            const hit = looks.get(look);
            if (hit) return hit;
        }
        const l = look || {};
        const fem = l.body === 'f';
        const robe = col(l.robe, '#3f6f9e');
        const hs = Number(l.hairStyle);
        const r = {
            __painted: true, fem,
            skin: col(l.skin, '#f6d7b8'), hair: col(l.hair, '#1b1b22'),
            hairStyle: Number.isFinite(hs) ? ((Math.round(hs) % 7) + 7) % 7 : 0,
            eyes: col(l.eyes, '#2b1b12'), robe, trim: col(l.trim, '#e6c97a'), sash: col(l.sash, shade(robe, -0.4)),
            boots: col(l.boots, '#2a2622'), beard: l.beard === true ? 2 : (Number(l.beard) || 0),
            weapon: l.weapon || null, weaponColor: col(l.weaponColor, '#c8d4e0'),
            crown: l.crown === 'guan' ? null : (l.crown || null), crownColor: col(l.crownColor, col(l.trim, '#e6c97a')), crownStage: Number(l.crownStage) || 0,
            wing: isHex(l.wing) ? l.wing : null, aura: isHex(l.aura) ? l.aura : null, race: l.race || null,
            motif: l.motif || null, ring: ringOf(l.ringRealm), huvo: !!(l.huVoGear && l.huVoGear.armor),
            special: SPECIALS[l.special] ? l.special : null, dh: l.style === 'donghua', props: {}, tail: col(l.tail, '#3e7d5a'), fire: col(l.fire, '#ff7a2a'),
            sprite: typeof l.sprite === 'string' && !l.special ? l.sprite : null,
            pixelHelm: l.crown === 'huvo' ? 'huvo' : l.helmStyle || null, shape: l.shape || null
        };
        r.custom = customLook(l);
        (Array.isArray(l.props) ? l.props : []).forEach(p => { if (PROPS[p]) r.props[p] = 1; });
        r.size = 1;   // cỡ người chỉ do TamVoc quyết định
        r.snake = r.special === 'snake_tail';
        r.armorQ = r.huvo ? 5 : qualityOf(l.robe, -0.12);
        r.weaponQ = !l.weapon ? -1 : l.weapon === 'huvo' ? 5 : qualityOf(l.weaponColor);
        r.crownQ = !l.crown ? -1 : l.crown === 'huvo' ? 5 : qualityOf(l.crownColor);
        r.rich = Math.max(r.armorQ, r.weaponQ, r.crownQ);
        const outfit = OUTFITS[l.outfit] ? l.outfit : defaultOutfit(r, l);
        r.outfit = outfit;
        r.out = OUTFITS[outfit];
        if (!r.sprite && !HAND_DRAWN[r.special]) { const id = spriteFor(r, l); r.sprite = MYTH_ART[r.special] === id ? id : id + (fem ? '_f' : '_m'); }
        /* Quốc mạn: áo ngắn thành trường bào xẻ tà, vạt bay mạnh hơn */
        if (r.dh && r.out.len < 0.9 && !r.out.bare && !r.out.plates) r.out = { ...r.out, len: 0.96, flow: Math.max(r.out.flow, 1.35) };
        if (!r.weapon && fem && !l.boss && !r.special && l.parasol !== false && (l.parasol || ELEGANT[outfit])) r.weapon = 'parasol';
        r.helm = HELMS[l.helmStyle] ? l.helmStyle : (l.crown === 'guan' || r.out.hood) ? (r.out.hood ? 'hood' : 'guan') : r.out.straw && l.straw !== false ? 'straw' : null;
        r.bootStyle = BOOTS[l.bootStyle] ? l.bootStyle : r.out.boots;
        r.amulet = AMULETS[l.amuletStyle] ? l.amuletStyle : (l.sash && !r.out.belt ? 'jade' : null);
        r.sashQ = qualityOf(l.sash, -0.12);
        r.hide = mix(robe, '#8a6a4a', 0.6);
        r.fur = outfit === 'ma' ? '#2a2630' : '#d8cdb8';
        r.coat = mix(robe, '#efe8da', 0.45);
        r.hoodColor = shade(robe, -0.35);
        r.gemColor = ['#9ad0b0', '#7be4a3', '#6db8ff', '#d59bff', '#ff6b5a', '#b388ff'][clamp(r.armorQ, 0, 5)];
        r.shawl = r.aura || (fem ? shade(robe, 0.55) : r.armorQ >= 3 ? r.trim : mix(r.sash, '#efe8da', 0.3));
        r.dhRibbon = isHex(l.sash) ? l.sash : r.trim;
        r.inner = r.out.lining || mix('#efe8da', robe, 0.12);
        r.trousers = r.out.trousers ? shade(mix(robe, '#2a2622', 0.55), 0.05) : mix(robe, '#e8dcc4', 0.5);
        r.key = [fem ? 'f' : 'm', r.skin, r.hair, r.hairStyle, r.eyes, robe, r.trim, r.sash, r.boots, r.beard, r.weapon, r.weaponColor,
            r.crown, r.crownColor, r.crownStage, r.wing, r.aura, r.race, r.motif, r.ring ? r.ring.realm : '', r.huvo ? 1 : 0, r.armorQ, r.weaponQ,
            r.special || '', Object.keys(r.props).sort().join('+'), r.size, r.tail, r.fire, outfit, r.helm, r.bootStyle, r.amulet, r.dh ? 'dh' : ''].join(',');
        if (look && typeof look === 'object') looks.set(look, r);
        return r;
    }

    /* ---------- tư thế ---------- */
    function basePose() {
        return {
            hipX: 0, hipY: -40, lean: 0, tilt: 0, rot: 0, pivot: [0, -20],
            legF: { t: 0.05, b: 0.03 }, legB: { t: -0.05, b: 0.02 },
            armF: { u: 0.22, f: 0.85 }, armB: { u: -0.08, f: 0.12 },
            w: 0.4, open: false, sway: 0, hairT: 0.2, lift: 0, sleeveT: 0, wave: 0, arc: null, glow: 0, noWeapon: false
        };
    }

    function holdWeapon(P, L) {
        const wp = L.weapon;
        if (!wp) return;
        if (wp === 'parasol') { P.open = true; P.armF = { u: 0.45, f: 2.5 }; P.w = Math.PI - 0.32; return; }
        if (THRUST[wp]) { P.armF = { u: 0.3, f: 1.3 }; P.w = Math.PI - 0.1; return; }
        if (HELD[wp]) { P.armF = { u: 0.35, f: 2.3 }; P.w = 2.6; return; }
        if (wp === 'orb' || wp === 'lantern') { P.armF = { u: 0.4, f: 1.6 }; P.w = Math.PI; return; }
        /* Kiếm cầm xuôi bên hông, lưỡi chéo xuống ra sau lưng */
        if (BACK_GRIP[wp]) { P.w = -0.78; return; }
        P.w = 0.4 + P.armF.u * 0.5;
    }

    function strikeCurve(p) {
        if (p < 0.35) return -ease(p / 0.35) * 0.6;
        if (p < 0.6) return lerp(-0.6, 1, ease((p - 0.35) / 0.25));
        return lerp(1, 0.3, (p - 0.6) / 0.4);
    }

    function slashU(p) {
        if (p < 0.3) return lerp(0.4, 3.5, ease(p / 0.3));
        if (p < 0.62) return lerp(3.5, 0.9, 1 - Math.pow(1 - (p - 0.3) / 0.32, 2));
        return lerp(0.9, 0.55, (p - 0.62) / 0.38);
    }

    /* Nhịp ra chiêu: lấy đà về -1, phát chiêu tới 1, thu thế về 0.55 */
    function act(p, a = 0.32, r = 0.58) {
        if (p < a) return -ease(p / a);
        if (p < r) return lerp(-1, 1, 1 - Math.pow(1 - (p - a) / (r - a), 2.2));
        return lerp(1, 0.55, ease((p - r) / (1 - r)));
    }

    function stance(P, k, wide = 0.3) {
        const f = Math.max(0, k);
        P.legF = { t: 0.08 + wide * f, b: 0.12 + 0.15 * f };
        P.legB = { t: -0.1 - wide * 0.8 * f, b: 0.08 };
        P.hipY = -40 + 2.4 * f * wide / 0.3;
    }

    const LIB = {
        finger(P, p) {
            const k = act(p);
            P.armF = k < 0 ? { u: lerp(0.3, -0.35, -k), f: lerp(1.6, 2.4, -k) } : { u: lerp(-0.35, 2.4, k), f: lerp(2.4, 2.75, k) };
            P.armB = { u: 0.85, f: 2.45 };
            P.lean = 0.12 * k; stance(P, k, 0.28);
            P.glow = Math.max(0.3, k); P.noWeapon = true;
            if (p > 0.3 && p < 0.8) { P.arc = [lerp(-0.35, 2.4, Math.max(0, act(p - 0.12))), P.armF.u]; P.arcR = 30; P.arcW = 3; }
        },
        seal(P, p) {
            const k = act(p, 0.4, 0.62);
            const push = Math.max(0, k);
            P.armF = { u: lerp(0.85, 1.5, push), f: lerp(2.65, 1.55, push) };
            P.armB = { u: lerp(0.8, 1.45, push), f: lerp(2.75, 1.6, push) };
            P.lean = k < 0 ? 0.08 * k : 0.15 * push; stance(P, k, 0.2);
            P.glow = 0.5 + 0.5 * Math.abs(k); P.lift = 0.4 * Math.max(0, -k); P.noWeapon = true; P.hairT = 0.3 + 0.4 * push;
        },
        sword_dance(P, p) {
            const k = act(p, 0.2, 0.75);
            P.spin = Math.cos(Math.max(0, k) * Math.PI * 2);
            P.armF = { u: 1.7, f: 1.65 }; P.armB = { u: -1.4, f: -1.3 };
            P.w = 1.7; P.lean = 0.06; stance(P, 0.5, 0.3);
            P.hairT = 0.9; P.sleeveT = 1.2; P.sway = -3;
            if (k > 0) { P.arc = [1.7 - 2.4 * k, 1.7]; P.arcR = 44; P.arcW = 5; }
        },
        heavy_slash(P, p) {
            const k = act(p, 0.38, 0.6);
            const u = k < 0 ? lerp(0.4, 3.6, -k) : lerp(3.6, 0.85, k);
            P.armF = { u, f: u - 0.15 }; P.armB = { u: u - 0.2, f: u - 0.25 };
            P.w = u; P.lean = k < 0 ? -0.15 * -k : 0.38 * k;
            P.legF = { t: 0.15 + 0.5 * Math.max(0, k), b: 0.4 * Math.max(0, k) }; P.legB = { t: -0.3 - 0.25 * Math.max(0, k), b: 0.1 };
            P.hipY = -40 + 5 * Math.max(0, k);
            if (p > 0.38 && p < 0.85) { P.arc = [Math.min(3.6, lerp(3.6, 0.85, Math.max(0, act(p - 0.12, 0.38, 0.6)))), u]; P.arcR = 46; P.arcW = 8; }
            P.sleeveT = 1.2 * Math.max(0, k); P.hairT = 0.8;
        },
        palm_push(P, p) {
            const k = act(p);
            P.armF = k < 0 ? { u: lerp(0.3, -0.3, -k), f: lerp(1.2, 2.2, -k) } : { u: lerp(-0.3, 1.57, k), f: lerp(2.2, 1.6, k) };
            P.armB = { u: 0.5, f: 1.9 }; P.lean = 0.2 * k; stance(P, k, 0.4);
            P.glow = Math.max(0.2, k); P.noWeapon = true; P.hairT = 0.5 + 0.4 * Math.max(0, k);
        },
        sky_point(P, p) {
            const k = act(p, 0.35, 0.6);
            const up = Math.max(0, k);
            P.armF = { u: lerp(0.6, 3.05, up), f: lerp(2.2, 3.12, up) }; P.armB = { u: 0.6, f: 2.6 };
            P.hipY = -40 - 2 * up; P.tilt = -0.25 * up; P.lift = up; P.glow = 0.4 + 0.6 * up;
            P.legF = { t: 0.04, b: 0.05 }; P.legB = { t: -0.08, b: 0.1 }; P.noWeapon = true; P.hairT = -0.2 * up;
        },
        earth_stomp(P, p) {
            const k = act(p, 0.42, 0.58);
            if (k < 0) { P.legF = { t: lerp(0.05, 1.1, -k), b: lerp(0.05, 1.9, -k) }; P.legB = { t: -0.05, b: 0.05 }; P.armF = { u: lerp(0.3, 2.2, -k), f: 2.4 }; P.armB = { u: lerp(0, 2, -k), f: 2.3 }; P.hipY = -40 - 1.5 * -k; }
            else { P.legF = { t: 0.45, b: 0.5 }; P.legB = { t: -0.45, b: 0.4 }; P.hipY = -40 + 6 * k; P.armF = { u: lerp(2.2, 0.9, k), f: lerp(2.4, 0.6, k) }; P.armB = { u: lerp(2, -0.9, k), f: lerp(2.3, -0.6, k) }; P.lean = 0.15 * k; P.sway = 2.5 * k; }
            P.glow = Math.max(0, k); P.noWeapon = true; P.sleeveT = -0.6 * Math.max(0, k);
        },
        leap_strike(P, p) {
            const k = act(p, 0.4, 0.62);
            const air = k < 0 ? -k : Math.max(0, 1 - k * 1.6);
            P.hipY = -40 - 14 * air + 5 * Math.max(0, k);
            P.legF = { t: 0.2 + 1.0 * air, b: 1.6 * air }; P.legB = { t: -0.2 + 0.6 * air, b: 1.4 * air };
            const u = k < 0 ? lerp(0.5, 3.5, -k) : lerp(3.5, 0.6, k);
            P.armF = { u, f: u - 0.1 }; P.armB = { u: -0.8, f: -0.5 }; P.w = u;
            P.lean = 0.35 * Math.max(0, k); P.hairT = -0.6 * air + 0.4; P.sleeveT = -0.8 * air; P.sway = 3 * air;
            if (k > 0 && k < 0.95) { P.arc = [3.5, u]; P.arcR = 44; P.arcW = 7; }
        },
        whirlwind(P, p) {
            const k = act(p, 0.2, 0.8);
            P.spin = Math.cos(Math.max(0, k) * Math.PI * 3);
            P.armF = { u: 1.6, f: 1.6 }; P.armB = { u: -1.6, f: -1.6 }; P.w = 1.6;
            stance(P, 1, 0.32); P.lean = 0.05; P.hairT = 1.1; P.sleeveT = 1.4; P.sway = -3.5; P.glow = 0.4;
            if (k > 0) { P.arc = [1.6 - 2.8 * k, 1.6]; P.arcR = 40; P.arcW = 6; }
        },
        bow_release(P, p) {
            const k = act(p, 0.5, 0.6);
            P.armF = { u: 1.57, f: 1.57 };
            P.armB = k < 0 ? { u: lerp(1.2, 1.55, -k), f: lerp(1.6, -0.9, -k) } : { u: lerp(1.55, 0.6, k), f: lerp(-0.9, -0.3, k) };
            P.lean = -0.05 + 0.08 * k; stance(P, 0.6, 0.35); P.noWeapon = true; P.bow = 1 - Math.max(0, k) * 0.6; P.glow = Math.max(0.3, -k);
        },
        fan_flick(P, p) {
            const k = act(p, 0.3, 0.52);
            const u = k < 0 ? lerp(0.6, 0.1, -k) : lerp(0.1, 2.1, k);
            P.armF = { u, f: k < 0 ? 2.6 : lerp(2.6, 2.2, k) }; P.armB = { u: 0.3, f: 0.6 };
            P.w = P.armF.f + 0.3; stance(P, k, 0.25); P.glow = Math.max(0, k);
            if (k > 0.1) { P.arc = [0.1, u]; P.arcR = 34; P.arcW = 6; }
        },
        talisman_toss(P, p) {
            const k = act(p, 0.35, 0.5);
            P.armF = k < 0 ? { u: lerp(0.6, 0.2, -k), f: lerp(2.4, 2.9, -k) } : { u: lerp(0.2, 2.05, k), f: lerp(2.9, 2.2, k) };
            P.armB = { u: -0.3, f: 0.2 }; stance(P, k, 0.3); P.lean = 0.12 * k; P.noWeapon = true;
            P.talisman = k > 0 ? k : 0; P.glow = 0.3;
        },
        med_burst(P, p) {
            const k = act(p, 0.45, 0.62);
            const open = Math.max(0, k);
            P.hipY = -40 + 7 * Math.max(0, -k) - 1.5 * open;
            P.legF = { t: 0.5 * Math.max(0, -k) + 0.05, b: 1 * Math.max(0, -k) }; P.legB = { t: -0.1, b: 0.6 * Math.max(0, -k) };
            P.armF = { u: lerp(0.9, 2.5, open), f: lerp(2.6, 2.7, open) }; P.armB = { u: lerp(0.8, 2.3, open), f: lerp(2.7, 2.5, open) };
            P.glow = 0.4 + open; P.lift = open; P.hairT = -0.3 * open; P.sleeveT = -0.8 * open; P.noWeapon = true;
        },
        dragon_claw(P, p) {
            const k = act(p, 0.3, 0.5);
            const f = Math.max(0, k);
            P.lean = 0.45 * f - 0.1 * Math.max(0, -k);
            P.legF = { t: 0.9 * f + 0.05, b: 0.9 * f }; P.legB = { t: -0.8 * f - 0.05, b: 0.1 }; P.hipY = -40 + 8 * f;
            P.armF = k < 0 ? { u: -0.4, f: 0.4 } : { u: lerp(-0.4, 1.35, f), f: lerp(0.4, 1.5, f) };
            P.armB = { u: -1.1 * f, f: -0.9 * f }; P.glow = f; P.noWeapon = true; P.hairT = 1.2 * f; P.sleeveT = 1.2 * f; P.sway = -4 * f; P.wind = f;
            if (k > 0.2) { P.arc = [0.6, P.armF.u]; P.arcR = 26; P.arcW = 4; }
        },
        backstep(P, p) {
            const k = act(p, 0.3, 0.6);
            const f = Math.max(0, k);
            P.hipX = -6 * f; P.lean = -0.3 * f; P.rot = -0.25 * f; P.pivot = [0, -20];
            P.legF = { t: 0.55 * f, b: 0.3 * f }; P.legB = { t: -0.2, b: 0.6 * f };
            P.armF = { u: lerp(0.4, 1.6, f), f: lerp(1, 1.62, f) }; P.armB = { u: -1, f: -0.6 };
            P.glow = f; P.noWeapon = true; P.hairT = -0.5 * f; P.sleeveT = -0.8 * f; P.sway = 3 * f;
        },
        twin_palm(P, p) {
            const k = act(p, 0.36, 0.56);
            const f = Math.max(0, k);
            P.armF = k < 0 ? { u: lerp(0.4, 0.4, -k), f: lerp(1.6, 2.6, -k) } : { u: lerp(0.4, 1.5, f), f: lerp(2.6, 1.55, f) };
            P.armB = { u: P.armF.u - 0.1, f: P.armF.f + 0.05 };
            stance(P, k, 0.45); P.lean = 0.18 * f - 0.08 * Math.max(0, -k); P.glow = 0.3 + f; P.noWeapon = true; P.hairT = 0.6 * f;
        },
        summon(P, p) {
            const k = act(p, 0.4, 0.62);
            const up = Math.max(0, k);
            P.armF = { u: lerp(0.4, 2.85, up), f: lerp(1.2, 3.0, up) }; P.armB = { u: lerp(0.3, 2.75, up), f: lerp(1.1, 2.95, up) };
            P.hipY = -40 - 2 * up + 1.5 * Math.max(0, -k); P.lift = 1.3 * up; P.tilt = -0.15 * up; P.glow = 0.5 + 0.5 * up; P.noWeapon = true;
        }
    };

    function poseFor(name, p, L) {
        if (L.special === 'cocoon' && name !== 'death') { name = 'meditate'; }
        const P = poseForState(name, p, L);
        if (L.special === 'wraith') { P.hipY -= 5; P.float = 1; P.hairT += 0.3; P.sleeveT += 0.3; }
        return P;
    }

    function poseForState(name, p, L) {
        const P = basePose();
        const wp = L.weapon;
        P.wave = p;
        const lib = name.startsWith('cast_') && LIB[name.slice(5)];
        if (lib) {
            lib(P, p, L);
            if (P.arc) P.arcColor = L.aura || (L.weaponQ >= 1 ? L.weaponColor : '#cfe6ff');
            P.wave = p;
            return P;
        }
        switch (name) {
            case 'charge': {
                const k = p;
                P.hipY = -40 + 4.5 * k; P.lean = -0.06 - 0.08 * k;
                P.legF = { t: 0.3, b: 0.35 + 0.35 * k }; P.legB = { t: -0.35, b: 0.25 + 0.2 * k };
                P.armF = { u: -0.3 - 0.45 * k, f: 0.3 - 0.2 * k }; P.armB = { u: 1.1, f: 2.4 };
                P.w = -1 - 0.3 * k; P.lift = 0.8 * k; P.sleeveT = -0.6 * k; P.hairT = -0.4 * k; P.sway = 1.5 * k; P.glow = 0.3 + 0.7 * k; P.wind = k;
                break;
            }
            case 'channel': {
                const b = Math.sin(p * TAU);
                P.armF = { u: 1.5 + 0.04 * b, f: 1.55 }; P.armB = { u: 1.38 - 0.04 * b, f: 1.5 };
                P.lean = 0.12; stance(P, 0.6, 0.3);
                P.hairT = -0.6 + 0.1 * b; P.sleeveT = -0.9; P.sway = 2 + b; P.glow = 0.7 + 0.3 * b; P.w = Math.PI / 2;
                break;
            }
            case 'idle': {
                const b = Math.sin(p * TAU);
                P.hipY = -40 + b * 0.35;
                P.sway = b * 0.8; P.hairT = 0.18 + b * 0.1; P.sleeveT = b * 0.15;
                P.armB.u = -0.06 + b * 0.03;
                if (BACK_GRIP[wp]) P.armF = { u: 0.04 + b * 0.02, f: 0.2 + b * 0.02 };
                holdWeapon(P, L);
                break;
            }
            case 'walk': {
                const s = Math.sin(p * TAU), c = Math.cos(p * TAU);
                P.legF = { t: 0.44 * s, b: 0.8 * Math.max(0, c) + 0.05 };
                P.legB = { t: -0.44 * s, b: 0.8 * Math.max(0, -c) + 0.05 };
                P.hipY = -40 + 37.5 * (1 - Math.cos(0.44 * s)) * 0.85;
                P.lean = 0.07;
                P.armF = { u: -0.3 * s + 0.12, f: -0.3 * s + 0.45 };
                P.armB = { u: 0.3 * s, f: 0.3 * s + 0.3 };
                P.sway = -2 - 1.2 * Math.abs(s); P.hairT = 0.75 + 0.12 * c; P.sleeveT = 0.75 + 0.2 * Math.abs(s);
                holdWeapon(P, L);
                if (BACK_GRIP[wp]) { P.noWeapon = true; P.sheath = true; }
                break;
            }
            case 'attack': {
                P.hairT = 0.5; P.sleeveT = 0.6;
                if (SLASH[wp]) {
                    const u = slashU(p);
                    const k = p < 0.3 ? 0 : p < 0.62 ? (p - 0.3) / 0.32 : 1;
                    P.lean = p < 0.3 ? -0.06 * ease(p / 0.3) : p < 0.62 ? lerp(-0.06, 0.22, k) : lerp(0.22, 0.1, (p - 0.62) / 0.38);
                    P.armF = { u, f: u - 0.2 };
                    P.w = u - 0.05;
                    P.legF = { t: lerp(0.1, 0.55, k), b: 0.12 };
                    P.legB = { t: lerp(-0.12, -0.42, k), b: 0.08 };
                    P.armB = { u: -0.5 - P.lean, f: -0.2 };
                    P.hipY = -40 + 2.2 * P.legF.t;
                    if (p > 0.3 && p <= 0.85) {
                        const a0 = slashU(Math.max(0.3, p - 0.2));
                        if (Math.abs(a0 - u) > 0.15) P.arc = [a0, u];
                    }
                } else if (THRUST[wp]) {
                    const k = strikeCurve(p);
                    P.armF = { u: 0.6 + 0.95 * k, f: 1.52 + 0.04 * k };
                    P.armB = { u: 0.5 + 0.6 * Math.max(0, k), f: 1.45 };
                    P.w = Math.PI / 2 + 0.06;
                    P.lean = k > 0 ? 0.22 * k : 0.08 * k;
                    P.legF = { t: 0.1 + 0.45 * Math.max(0, k), b: 0.12 };
                    P.legB = { t: -0.12 - 0.3 * Math.max(0, k), b: 0.08 };
                    P.hipY = -40 + 2.2 * P.legF.t;
                } else {
                    const k = strikeCurve(p);
                    P.armF = k < 0 ? { u: -0.6 * -k / 0.6 + 0.2 * (1 + k / 0.6), f: 0.2 } : { u: lerp(0.2, 1.55, k), f: lerp(0.6, 1.58, k) };
                    P.armB = { u: 0.9, f: 2.2 };
                    P.w = P.armF.f + 0.9;
                    P.lean = k > 0 ? 0.18 * k : 0.06 * k;
                    P.legF = { t: 0.1 + 0.4 * Math.max(0, k), b: 0.12 };
                    P.legB = { t: -0.12 - 0.28 * Math.max(0, k), b: 0.08 };
                    P.hipY = -40 + 2.2 * P.legF.t;
                    P.glow = k > 0.5 ? k : 0;
                }
                break;
            }
            case 'cast': {
                const b = Math.sin(p * TAU);
                P.armF = { u: 2.05 + 0.08 * b, f: 2.55 };
                P.armB = { u: 1.75 - 0.08 * b, f: 2.35 };
                P.hipY = -41.6 + b * 0.6; P.lift = 1; P.hairT = 0.3; P.sway = b * 1.4; P.sleeveT = -0.2;
                P.legF = { t: 0.04, b: 0.06 }; P.legB = { t: -0.1, b: 0.12 };
                P.glow = 0.75 + 0.25 * b;
                P.w = Math.PI - 0.15;
                break;
            }
            case 'dodge': {
                const tk = Math.min(1, Math.sin(p * Math.PI) * 1.7);
                P.rot = p * TAU; P.pivot = [0, -22];
                P.hipY = lerp(-40, -30, tk); P.lean = 0.7 * tk; P.tilt = 0.3 * tk;
                P.legF = { t: lerp(0.05, 1.7, tk), b: lerp(0.03, 2.3, tk) };
                P.legB = { t: lerp(-0.05, 1.3, tk), b: lerp(0.02, 2.0, tk) };
                P.armF = { u: lerp(0.22, 1.1, tk), f: lerp(0.85, 2.5, tk) };
                P.armB = { u: lerp(-0.08, 0.9, tk), f: lerp(0.12, 2.2, tk) };
                P.w = P.armF.f + 0.3; P.hairT = 1.1; P.sleeveT = 1; P.sway = -3;
                break;
            }
            case 'parry': {
                const r = 1 - p;
                P.armF = { u: 1.2, f: 2.7 };
                P.w = THRUST[wp] ? 2.2 : 2.95;
                if (!SLASH[wp] && !THRUST[wp]) { P.armF = { u: 1.3, f: 2.6 }; P.glow = 0.5 * r + 0.2; }
                P.lean = -0.12 * r; P.hipX = -1.6 * r; P.hipY = -38.5;
                P.legF = { t: 0.32, b: 0.22 }; P.legB = { t: -0.3, b: 0.12 };
                P.armB = { u: -0.45, f: -0.15 }; P.sleeveT = 0.5; P.hairT = 0.45 - 0.4 * r;
                break;
            }
            case 'hit': {
                const s = Math.sin(p * TAU);
                P.lean = -0.26 + 0.05 * s; P.tilt = -0.2; P.hipX = -1.4 + 0.6 * s; P.hipY = -39;
                P.armF = { u: -0.4, f: -0.15 }; P.armB = { u: -0.65, f: -0.35 };
                P.legF = { t: 0.26, b: 0.3 }; P.legB = { t: -0.12, b: 0.1 };
                P.hairT = -0.35; P.sway = 1.6; P.sleeveT = -0.4; P.w = P.armF.f + 0.4;
                break;
            }
            case 'death': {
                const kk = Math.min(1, p * 1.8);
                P.rot = -1.25 * ease(p); P.pivot = [0, 0];
                P.hipY = -40 + 7 * kk;
                P.legF = { t: 0.35 * kk, b: 0.9 * kk }; P.legB = { t: 0.1 * kk, b: 0.6 * kk };
                P.armF = { u: -0.4 - 1.2 * p, f: -0.3 - 1.2 * p }; P.armB = { u: -0.6 - 1.3 * p, f: -0.5 - 1.3 * p };
                P.lean = 0.25 * kk; P.tilt = -0.4 * p; P.hairT = 0.2 - 0.4 * p; P.sway = 2 * p; P.sleeveT = -0.6 * p;
                P.w = P.armF.f + 0.8;
                break;
            }
            case 'run': {
                const s = Math.sin(p * TAU), c = Math.cos(p * TAU);
                P.legF = { t: 0.62 * s, b: 1.15 * Math.max(0, c) + 0.12 };
                P.legB = { t: -0.62 * s, b: 1.15 * Math.max(0, -c) + 0.12 };
                P.hipY = -40 + 37.5 * (1 - Math.cos(0.62 * s)) * 0.7 - 1.2 * Math.abs(c);
                P.lean = 0.22;
                P.armF = { u: -0.55 * s + 0.2, f: -0.55 * s + 1 };
                P.armB = { u: 0.55 * s, f: 0.55 * s + 0.9 };
                P.sway = -4 - 1.5 * Math.abs(s); P.hairT = 1.15 + 0.12 * c; P.sleeveT = 1.15;
                if (BACK_GRIP[wp]) { P.noWeapon = true; P.sheath = true; }
                else if (SLASH[wp] && wp !== 'parasol') P.w = -0.6;
                else { holdWeapon(P, L); P.open = false; if (wp === 'parasol') { P.armF = { u: -0.55 * s + 0.2, f: -0.55 * s + 1 }; P.w = -0.9; } }
                break;
            }
            /* Leo thang, bậc đá: hai tay với lên luân phiên, chân bước, người hơi đổ về trước; binh khí cất đi */
            case 'climb': {
                const s = Math.sin(p * TAU);
                P.legF = { t: 0.42 * Math.max(0, s) + 0.04, b: 1 * Math.max(0, s) + 0.08 };
                P.legB = { t: 0.42 * Math.max(0, -s) + 0.04, b: 1 * Math.max(0, -s) + 0.08 };
                P.hipY = -40 + Math.abs(s) * 2.6;
                P.legF.t += 0.25 * s; P.legB.t -= 0.25 * s;
                P.lean = 0.14;
                P.armF = { u: 2.3 + 0.62 * s, f: 2.55 + 0.55 * s };
                P.armB = { u: 2.3 - 0.62 * s, f: 2.55 - 0.55 * s };
                P.sway = -1; P.hairT = 0.35; P.sleeveT = -0.3;
                P.noWeapon = true;
                if (BACK_GRIP[wp]) P.sheath = true;
                break;
            }
            case 'fly_sword': {
                const b = Math.sin(p * TAU);
                P.legF = { t: 0.12, b: 0.06 }; P.legB = { t: -0.14, b: 0.05 }; P.hipY = -39.8 + b * 0.3;
                P.armF = { u: 1.3 + 0.04 * b, f: 2.6 }; P.armB = { u: -0.5, f: 0.3 };
                P.lean = 0.08; P.hairT = 1.1 + 0.12 * b; P.sway = -3.5 - b; P.sleeveT = 1; P.noWeapon = true;
                P.mount = 'sword'; P.wind = 1;
                break;
            }
            case 'fly': {
                const b = Math.sin(p * TAU);
                P.legF = { t: -0.22, b: 0.35 + 0.05 * b }; P.legB = { t: -0.42, b: 0.5 }; P.hipY = -40 + b * 0.8;
                P.armF = { u: -0.7, f: -0.55 }; P.armB = { u: -0.9, f: -0.8 };
                P.lean = 0.35; P.tilt = -0.15; P.hairT = 1.45 + 0.1 * b; P.sway = -5 - b; P.sleeveT = 1.3; P.noWeapon = true;
                P.trail = 1; P.wind = 0.6;
                break;
            }
            case 'cast_thrust': {
                const k = strikeCurve(p);
                P.armF = k < 0 ? { u: -0.5 * -k / 0.6, f: 0.6 } : { u: lerp(0.3, 1.57, k), f: lerp(0.9, 1.59, k) };
                P.armB = { u: 0.4, f: 1.8 };
                P.w = Math.PI / 2 + 0.04;
                P.lean = k > 0 ? 0.2 * k : 0.06 * k;
                P.legF = { t: 0.1 + 0.42 * Math.max(0, k), b: 0.14 }; P.legB = { t: -0.12 - 0.3 * Math.max(0, k), b: 0.08 };
                P.hipY = -40 + 2.2 * P.legF.t;
                P.glow = Math.max(0.2, k); P.hairT = 0.5 + 0.3 * Math.max(0, k); P.sleeveT = 0.6;
                break;
            }
            case 'cast_sweep': {
                const e = ease(p);
                const u = lerp(-1, 2.2, e);
                P.armF = { u, f: u + 0.1 }; P.armB = { u: lerp(1, -0.8, e), f: lerp(1.2, -0.6, e) };
                P.w = u + 0.15; P.lean = 0.08 * Math.sin(p * Math.PI);
                P.legF = { t: 0.32, b: 0.15 }; P.legB = { t: -0.32, b: 0.1 }; P.hipY = -38.6;
                P.glow = 0.4 + 0.6 * Math.sin(p * Math.PI); P.sleeveT = 0.9; P.hairT = 0.6;
                if (p > 0.15) P.arc = [lerp(-1, 2.2, ease(Math.max(0, p - 0.35))), u];
                P.arcWide = 1;
                break;
            }
            case 'cast_raise': {
                const b = Math.sin(p * TAU);
                P.armF = { u: 2.9 + 0.05 * b, f: 3.02 }; P.armB = { u: 2.8 - 0.05 * b, f: 2.95 };
                P.hipY = -42 + b * 0.8; P.lift = 1.3; P.tilt = -0.15; P.hairT = 0.2; P.sway = b * 1.2; P.sleeveT = -0.3;
                P.legF = { t: 0.03, b: 0.05 }; P.legB = { t: -0.05, b: 0.06 };
                P.glow = 0.8 + 0.2 * b; P.w = Math.PI; P.open = false;
                break;
            }
            case 'meditate': {
                const b = Math.sin(p * TAU);
                P.hipY = -5.5; P.cross = true;
                P.legF = { t: 1.5, b: 3.05 }; P.legB = { t: 1.38, b: 2.95 };
                P.armF = { u: 0.32 + 0.02 * b, f: 1.2 }; P.armB = { u: 0.25 - 0.02 * b, f: 1.15 };
                P.lean = 0.02 * b; P.hairT = 0.1 + 0.08 * b; P.sway = 0; P.sleeveT = 0.1 * b; P.lift = 0.3 + 0.2 * b;
                P.glow = 0.35 + 0.25 * b; P.noWeapon = true;
                break;
            }
            case 'cast_lunge': {
                const tk = ease(Math.min(1, p * 2));
                P.lean = 0.45 * tk;
                P.legF = { t: 0.95 * tk + 0.05, b: 0.9 * tk }; P.legB = { t: -0.85 * tk - 0.05, b: 0.1 };
                P.hipY = -40 + 9 * tk;
                P.armF = { u: lerp(0.3, 1.55, tk), f: lerp(0.8, 1.57, tk) }; P.armB = { u: -1.2 * tk, f: -1 * tk };
                P.w = Math.PI / 2; P.hairT = 1.3; P.sway = -4; P.sleeveT = 1.3; P.glow = 0.5 * tk; P.wind = tk;
                break;
            }
        }
        if (P.arc) P.arcColor = name === 'cast_sweep' ? (L.aura || '#cfe6ff') : L.weaponQ >= 1 ? L.weaponColor : null;
        return P;
    }

    /* Quốc mạn: chân và tay dài hơn, hông nâng lên cho chân vẫn chạm đất, đầu nhỏ lại: dáng cao bảy đầu */
    const DH_LEG = 1.14, DH_ARM = 1.07, DH_HEAD = 0.84;
    function joints(P, L) {
        const dh = L && L.dh;
        const lk = dh ? DH_LEG : 1, ak = dh ? DH_ARM : 1;
        const hip = [P.hipX, P.hipY - (lk - 1) * 37.5];
        const s = Math.sin(P.lean), c = Math.cos(P.lean);
        const up = (d, f = 0) => [hip[0] + s * d + c * f, hip[1] - c * d + s * f];
        const leg = (o, G) => {
            const h = [hip[0] + o, hip[1]];
            const k = [h[0] + Math.sin(G.t) * 19 * lk, h[1] + Math.cos(G.t) * 19 * lk];
            const sa = G.t - G.b;
            const a = [k[0] + Math.sin(sa) * 18.5 * lk, k[1] + Math.cos(sa) * 18.5 * lk];
            return { h, k, a, sa };
        };
        const arm = (f, A) => {
            const s0 = up(16.5, f);
            const e = [s0[0] + Math.sin(A.u) * 12.5 * ak, s0[1] + Math.cos(A.u) * 12.5 * ak];
            const w = [e[0] + Math.sin(A.f) * 11.5 * ak, e[1] + Math.cos(A.f) * 11.5 * ak];
            return { s: s0, e, w, u: A.u, f: A.f };
        };
        const ht = P.lean + P.tilt;
        const neck = up(19.5);
        const hl = dh ? 6.6 : 7.5;
        const head = [neck[0] + Math.sin(ht) * hl, neck[1] - Math.cos(ht) * hl];
        return { hip, sh: up(17), waist: up(4), neck, head, ht, legF: leg(0.6, P.legF), legB: leg(-0.6, P.legB), armF: arm(1.2, P.armF), armB: arm(-1.4, P.armB) };
    }

    function hipPt(J, P, x, y) {
        const c = Math.cos(P.lean), s = Math.sin(P.lean);
        return [J.hip[0] + x * c - y * s, J.hip[1] + x * s + y * c];
    }

    function headPt(J, x, y) {
        const c = Math.cos(J.ht), s = Math.sin(J.ht);
        return [J.neck[0] + x * c - y * s, J.neck[1] + x * s + y * c];
    }

    /* ---------- chiếu theo hướng nhìn ---------- */
    const SIDE = { side: true, ca: 1, sa: 0, P: (x, y) => [x, y], D: (dx, dy) => [dx, dy], Z: x => x };
    /* Góc xoay thân a: 0 nghiêng phải, π/2 chính diện, -π/2 sau lưng, ±π/4 ba phần tư. x tiến tới, l sang tay phải (tay cầm binh khí) */
    function turnView(a) {
        const ca = Math.cos(a), sa = Math.sin(a);
        return {
            side: false, back: sa < 0, a, ca, sa,
            P: (x, y, l) => [x * ca - l * sa, y + (x * sa + l * ca) * 0.3],
            Z: (x, l) => x * sa + l * ca,
            D: (dx, dy, s) => { const lat = s * 0.45 * Math.abs(dx); return [dx * ca - lat * sa, dy + (dx * sa + lat * ca) * 0.3]; }
        };
    }
    const VIEWS = { side: SIDE, qfront: turnView(Math.PI / 4), front: turnView(Math.PI / 2 - 0.0001), qback: turnView(-Math.PI / 4), back: turnView(-Math.PI / 2 + 0.0001) };
    const FRONT = VIEWS.front, BACK = VIEWS.back;

    function shoulderW(L) { return L.special === 'giant' ? 7.8 : L.fem ? 4.9 : 6.6; }

    function armPts(A, V, side, L) {
        if (V.side) {
            const dx = A.w[0] - A.e[0], dy = A.w[1] - A.e[1], d = Math.hypot(dx, dy) || 1;
            return { s: A.s, e: A.e, w: A.w, hand: [A.w[0] + dx / d * 1.6, A.w[1] + dy / d * 1.6] };
        }
        const sw = shoulderW(L);
        const s = V.P(A.s[0], A.s[1], side * (sw - 0.6));
        const e = V.P(A.e[0], A.e[1], side * (sw + 0.7 - 2.6 * Math.max(0, Math.sin(A.u))));
        const w = V.P(A.w[0], A.w[1], side * (sw - 0.3 - 4 * Math.max(0, Math.sin(A.f))));
        const dx = w[0] - e[0], dy = w[1] - e[1], d = Math.hypot(dx, dy) || 1;
        return { s, e, w, hand: [w[0] + dx / d * 1.6, w[1] + dy / d * 1.6] };
    }

    function legPts(G, V, side, L, P) {
        if (!V.side && P && P.cross) {
            const h = V.P(G.h[0], G.h[1], side * 2.4), k = V.P(G.h[0] + 2, G.k[1] + 1, side * 10);
            const a = V.P(G.h[0] + 3, G.k[1] + 2.5, -side * 3), toe = V.P(G.h[0] + 3, G.k[1] + 2.5, -side * 6);
            return { h, k, a, toe };
        }
        if (V.side) return { h: G.h, k: G.k, a: G.a, toe: [G.a[0] + Math.cos(G.sa) * 4.2, G.a[1] - Math.sin(G.sa) * 4.2 + 0.4] };
        const n = L.fem ? 0.85 : 1;
        const h = V.P(G.h[0], G.h[1], side * 2.2 * n), k = V.P(G.k[0], G.k[1], side * 2.5 * n), a = V.P(G.a[0], G.a[1], side * 2.4 * n);
        const tx = G.a[0] + Math.cos(G.sa) * 3.6, ty = G.a[1] - Math.sin(G.sa) * 3.6;
        return { h, k, a, toe: V.P(tx, ty + 0.4, side * 2.5 * n) };
    }

    /* ---------- nét cọ ---------- */
    function limb(g, ax, ay, bx, by, w1, w2) {
        const a = Math.atan2(by - ay, bx - ax);
        g.beginPath();
        g.arc(ax, ay, w1, a + Math.PI / 2, a - Math.PI / 2);
        g.arc(bx, by, w2, a - Math.PI / 2, a + Math.PI / 2);
        g.closePath();
    }

    function ink(g, fill, lw = 0.8, a = 0.85) {
        g.fillStyle = fill;
        g.fill();
        if (lw > 0) {
            g.lineWidth = lw;
            g.strokeStyle = rgba(INK, a);
            g.stroke();
        }
    }

    function wash(g, c, y0, y1, hi = 0.2, lo = -0.32) {
        const gr = g.createLinearGradient(0, y0, 0, y1 === y0 ? y0 + 1 : y1);
        gr.addColorStop(0, shade(c, hi));
        gr.addColorStop(0.55, c);
        gr.addColorStop(1, shade(c, lo));
        return gr;
    }

    function line(g, pts, color, lw) {
        g.beginPath();
        g.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
        g.strokeStyle = color;
        g.lineWidth = lw;
        g.stroke();
    }

    function strand(g, x, y, len, segs, base, trail, wave, phase, w0, w1, color, o = {}) {
        const pts = [[x, y]];
        const seg = len / segs;
        let px = x, py = y;
        for (let i = 1; i <= segs; i++) {
            const k = i / segs;
            const ang = base - trail * k * 1.25 + Math.sin(phase * TAU + i * 0.85 + (o.seed || 0)) * wave * k;
            px += Math.sin(ang) * seg + (o.lat || 0) * k;
            py += Math.cos(ang) * seg;
            pts.push([px, py]);
        }
        const Lp = [], Rp = [];
        const last = pts.length - 1;
        for (let i = 0; i <= last; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(last, i + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            const k = i / last;
            const w = w0 + (w1 - w0) * k + (o.bulge || 0) * Math.sin(k * Math.PI);
            Lp.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]);
            Rp.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
        }
        g.beginPath();
        g.moveTo(Lp[0][0], Lp[0][1]);
        for (let i = 1; i <= last; i++) g.lineTo(Lp[i][0], Lp[i][1]);
        for (let i = last; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]);
        g.closePath();
        if (o.alpha != null) { const prev = g.globalAlpha; g.globalAlpha = prev * o.alpha; ink(g, o.fill || color, o.lw ?? 0.45, 0.55); g.globalAlpha = prev; }
        else ink(g, o.fill || color, o.lw ?? 0.45, 0.55);
        return pts;
    }

    function softGlow(g, x, y, r, color, a) {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, rgba(color, a));
        gr.addColorStop(0.4, rgba(color, a * 0.45));
        gr.addColorStop(1, rgba(color, 0));
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
    }

    /* ---------- tay, chân, tay áo: mỗi chi là một nét liền từ gốc tới ngọn ---------- */
    function tube(g, pts, widths) {
        const n = pts.length, Lp = [], Rp = [];
        for (let i = 0; i < n; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            Lp.push([pts[i][0] - dy / d * widths[i], pts[i][1] + dx / d * widths[i]]);
            Rp.push([pts[i][0] + dy / d * widths[i], pts[i][1] - dx / d * widths[i]]);
        }
        const e = pts[n - 1], ea = Math.atan2(e[1] - pts[n - 2][1], e[0] - pts[n - 2][0]);
        const s = pts[0], sa = Math.atan2(pts[1][1] - s[1], pts[1][0] - s[0]);
        g.beginPath();
        g.moveTo(Lp[0][0], Lp[0][1]);
        for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(Lp[i][0], Lp[i][1], (Lp[i][0] + Lp[i + 1][0]) / 2, (Lp[i][1] + Lp[i + 1][1]) / 2);
        g.lineTo(Lp[n - 1][0], Lp[n - 1][1]);
        g.arc(e[0], e[1], widths[n - 1], ea + Math.PI / 2, ea - Math.PI / 2, true);
        for (let i = n - 2; i > 0; i--) g.quadraticCurveTo(Rp[i][0], Rp[i][1], (Rp[i][0] + Rp[i - 1][0]) / 2, (Rp[i][1] + Rp[i - 1][1]) / 2);
        g.lineTo(Rp[0][0], Rp[0][1]);
        g.arc(s[0], s[1], widths[0], sa - Math.PI / 2, sa + Math.PI / 2, true);
        g.closePath();
    }

    /* Bóng khối: dải sáng mép trái, tối dần mép phải, tô chồng lên mảng đã có */
    function form(g, x0, x1, k = 1) {
        const gr = g.createLinearGradient(x0, 0, x1, 0);
        gr.addColorStop(0, `rgba(255,250,240,${0.2 * k})`);
        gr.addColorStop(0.35, 'rgba(255,250,240,0)');
        gr.addColorStop(0.7, 'rgba(20,18,24,0)');
        gr.addColorStop(1, `rgba(20,18,24,${0.28 * k})`);
        g.fillStyle = gr;
        g.fill();
    }

    function paint(g, fill, x0, x1, lw = 0.7, a = 0.8, k = 1) {
        g.fillStyle = fill;
        g.fill();
        if (x1 > x0) form(g, x0, x1, k);
        if (lw > 0) { g.lineWidth = lw; g.strokeStyle = rgba(INK, a); g.stroke(); }
    }

    function handDraw(g, L, at, ang, far, grip) {
        const skin = far ? shade(L.skin, -0.14) : L.skin;
        g.save();
        g.translate(at[0], at[1]);
        g.rotate(ang);
        g.beginPath();
        g.moveTo(-1.2, -1);
        g.quadraticCurveTo(0.6, -1.5, grip ? 1.5 : 2.1, -0.9);
        g.quadraticCurveTo(grip ? 2.3 : 3.1, 0, grip ? 1.5 : 2.2, 0.9);
        g.quadraticCurveTo(0.4, 1.4, -1.2, 1);
        g.closePath();
        g.fillStyle = skin;
        g.fill();
        g.lineWidth = 0.32;
        g.strokeStyle = rgba(INK, 0.6);
        g.stroke();
        g.strokeStyle = rgba(shade(L.skin, -0.45), 0.55);
        g.lineWidth = 0.22;
        if (grip) { for (const y of [-0.45, 0.15, 0.7]) line(g, [0.6, y, 1.6, y + 0.1], rgba(shade(L.skin, -0.45), 0.55), 0.22); }
        else { for (const y of [-0.5, 0, 0.5]) line(g, [1.2, y, 2.6, y * 1.2], rgba(shade(L.skin, -0.45), 0.5), 0.2); }
        g.beginPath(); g.ellipse(-0.1, -1.05, 0.95, 0.45, 0.5, 0, TAU); g.fillStyle = shade(skin, -0.04); g.fill();
        g.restore();
    }

    function legDraw(g, L, G, far, V, side, P) {
        const p = legPts(G, V, side, L, P);
        const O = L.out;
        const tc = far ? shade(L.trousers, -0.22) : L.trousers;
        const mid = [(p.h[0] + p.k[0]) / 2, (p.h[1] + p.k[1]) / 2];
        tube(g, [p.h, mid, p.k, p.a], [2.7, 2.5, 2.0, 1.4]);
        paint(g, tc, Math.min(p.h[0], p.a[0]) - 3, Math.max(p.h[0], p.a[0]) + 3, 0.55, 0.65, 0.8);
        const bc = far ? shade(L.boots, -0.2) : L.boots;
        const style = L.bootStyle;
        if (style === 'cloth') {
            tube(g, [p.a, p.toe], [1.45, 1.05]);
            paint(g, bc, 0, 0, 0.45, 0.75);
            line(g, [p.a[0] - 1.2, p.a[1] - 0.4, p.a[0] + 1.2, p.a[1] - 0.6], rgba(L.inner, 0.7), 0.4);
            return;
        }
        const top = [lerp(p.k[0], p.a[0], 0.38), lerp(p.k[1], p.a[1], 0.38)];
        tube(g, [top, p.a, p.toe], [1.85, 1.55, 1.1]);
        paint(g, bc, Math.min(top[0], p.toe[0]) - 2, Math.max(top[0], p.toe[0]) + 2, 0.5, 0.8, 0.9);
        const cuff = [lerp(top[0], p.a[0], 0.12), lerp(top[1], p.a[1], 0.12)];
        line(g, [cuff[0] - 1.8, cuff[1], cuff[0] + 1.8, cuff[1] - 0.2], rgba(shade(L.boots, 0.35), 0.9), 0.6);
        if (style === 'greaves') {
            const g0 = [lerp(top[0], p.a[0], 0.08), lerp(top[1], p.a[1], 0.08)], g1 = [lerp(top[0], p.a[0], 0.85), lerp(top[1], p.a[1], 0.85)];
            tube(g, [g0, g1], [1.5, 1.2]);
            const metal = far ? '#6c7480' : '#9aa6b4';
            paint(g, wash(g, metal, g0[1], g1[1], 0.45, -0.35), 0, 0, 0.45, 0.8);
            line(g, [g0[0], g0[1] + 0.6, g1[0], g1[1] - 0.6], rgba('#ffffff', 0.45), 0.3);
        }
    }

    function armDraw(g, L, P, A, far, V, side) {
        const p = armPts(A, V, side, L);
        const O = L.out;
        const rc = far ? shade(L.robe, -0.2) : L.robe;
        const s0 = [p.s[0] - (p.e[0] - p.s[0]) * 0.14, p.s[1] - (p.e[1] - p.s[1]) * 0.14];
        const dx = p.w[0] - p.e[0], dy = p.w[1] - p.e[1], d = Math.hypot(dx, dy) || 1;
        const ux = dx / d, uy = dy / d;
        let nx = -uy, ny = ux;
        if (ny > 0) { nx = -nx; ny = -ny; }
        if (Math.abs(ny) < 0.35) {
            const out = V.side ? -1 : Math.sign(V.P(0, 0, side)[0]) || side;
            if (Math.sign(nx) !== out) { nx = -nx; ny = -ny; }
        }
        const x0 = Math.min(p.s[0], p.w[0]) - 3, x1 = Math.max(p.s[0], p.w[0]) + 3;
        const sleeve = O.sleeve;
        if (sleeve === 'bare') {
            tube(g, [s0, p.s, p.e, p.w], [2.3, 2.2, 1.7, 1.25]);
            paint(g, far ? shade(L.skin, -0.15) : L.skin, x0, x1, 0.45, 0.65, 0.9);
            tube(g, [s0, p.s, [lerp(p.s[0], p.e[0], 0.35), lerp(p.s[1], p.e[1], 0.35)]], [3, 3, 2.6]);
            paint(g, far ? shade(L.hide, -0.2) : L.hide, x0, x1, 0.5, 0.7);
        } else {
            const wide = sleeve !== 'narrow';
            tube(g, [s0, p.s, p.e, p.w], wide ? [2.9, 2.7, 2.9, 3.3] : [2.7, 2.5, 2.0, 1.75]);
            paint(g, wash(g, rc, Math.min(p.s[1], p.w[1]) - 2, Math.max(p.s[1], p.w[1]) + 2, 0.15, -0.22), x0, x1, 0.6, 0.75);
            if (wide) {
                const drop = (sleeve === 'huge' ? 11.5 : sleeve === 'gauze' ? 15 : 9) - P.lift * 3;
                const flow = P.sleeveT * O.flow;
                const flut = Math.sin(P.wave * TAU * 2 + side) * 0.8 * O.flow;
                const outX = V.side ? 0 : (Math.sign(V.P(0, 0, side)[0]) || side);
                const bz = breeze(P, O);
                const G = V.side ? [-flow * 5 + flut - bz * 2.4, drop - bz * 0.6] : [outX * (0.8 + P.lift * 1.6) + flut * 0.5 - V.ca * flow * 2.5 + bz * 2.6, drop + (V.back ? 1 : -1) * flow * 1.2 - bz * 0.5];
                const b1 = [p.w[0] + nx * 3.3, p.w[1] + ny * 3.3];
                const b2 = [p.w[0] + G[0] + ux * 1.5, p.w[1] + G[1]];
                const m = [(p.e[0] + p.w[0]) / 2 + G[0] * 0.55, (p.e[1] + p.w[1]) / 2 + G[1] * 0.62];
                const cx = p.w[0] + ux * 3 + G[0] * 0.5, cy = p.w[1] + uy * 3 + G[1] * 0.5;
                const drape = () => {
                    g.beginPath();
                    g.moveTo(p.e[0] - nx * 2.4, p.e[1] - ny * 2.4);
                    g.lineTo(p.e[0] + nx * 2.2, p.e[1] + ny * 2.2);
                    g.lineTo(b1[0], b1[1]);
                    g.quadraticCurveTo(cx, cy, b2[0], b2[1]);
                    g.quadraticCurveTo((b2[0] + m[0]) / 2 - flut * 0.4, (b2[1] + m[1]) / 2 + 1.6, m[0], m[1]);
                    g.quadraticCurveTo(p.e[0] - nx * 1.5, p.e[1] - ny * 1.5 + 1.2, p.e[0] - nx * 2.4, p.e[1] - ny * 2.4);
                    g.closePath();
                };
                drape();
                if (sleeve === 'gauze') {
                    const gz = L.shawl || shade(L.robe, 0.45);
                    g.fillStyle = rgba(gz, 0.5);
                    g.fill();
                    g.lineWidth = 0.35; g.strokeStyle = rgba(shade(gz, 0.4), 0.7); g.stroke();
                } else {
                    paint(g, wash(g, rc, Math.min(p.e[1], p.w[1]) - 2, Math.max(b2[1], m[1]) + 1, 0.12, -0.32), x0, x1 + 2, 0.65, 0.8);
                    g.beginPath(); g.moveTo(b1[0] + ux * 0.4, b1[1] + uy * 0.4); g.quadraticCurveTo(cx - ux * 0.6, cy - uy * 0.6, b2[0] - ux * 0.8, b2[1] - 0.5);
                    g.strokeStyle = rgba(L.inner, 0.9); g.lineWidth = 1.1; g.stroke();
                    g.beginPath(); g.moveTo(b1[0], b1[1]); g.quadraticCurveTo(cx, cy, b2[0], b2[1]);
                    g.strokeStyle = far ? shade(L.trim, -0.2) : L.trim; g.lineWidth = L.armorQ >= 2 ? 1.3 : 1; g.stroke();
                    g.strokeStyle = rgba(INK, 0.22); g.lineWidth = 0.45;
                    g.beginPath(); g.moveTo(p.e[0], p.e[1] + 1); g.quadraticCurveTo(m[0] + 1, m[1] - 2, (b2[0] + m[0]) / 2, (b2[1] + m[1]) / 2); g.stroke();
                }
            } else if (O.guards) {
                const a = [p.w[0] - ux * 4, p.w[1] - uy * 4], b = [p.w[0] - ux * 0.4, p.w[1] - uy * 0.4];
                tube(g, [a, b], [2.05, 1.9]);
                paint(g, wash(g, far ? '#2a2018' : '#4a3626', a[1] - 2, b[1] + 2, 0.3, -0.2), 0, 0, 0.4, 0.8);
                line(g, [lerp(a[0], b[0], 0.5) + nx * 1.6, lerp(a[1], b[1], 0.5) + ny * 1.6, lerp(a[0], b[0], 0.5) - nx * 1.6, lerp(a[1], b[1], 0.5) - ny * 1.6], rgba('#c9a046', 0.8), 0.35);
            }
            if (O.pauldron) {
                const c = [lerp(p.s[0], p.e[0], 0.18), lerp(p.s[1], p.e[1], 0.18) - 0.6];
                g.beginPath(); g.ellipse(c[0], c[1], 3.6, 2.6, Math.atan2(p.e[1] - p.s[1], p.e[0] - p.s[0]), 0, TAU);
                paint(g, wash(g, O.bronze ? (far ? '#6a4a22' : '#b08a4a') : far ? '#5a626c' : '#8e9aa8', c[1] - 3, c[1] + 3, 0.5, -0.35), 0, 0, 0.5, 0.85);
                for (const k of [-0.8, 0.6]) line(g, [c[0] - 3, c[1] + k, c[0] + 3, c[1] + k], rgba(INK, 0.35), 0.3);
            }
            if (O.spikes) {
                for (let i = 0; i < 3; i++) {
                    const c = [lerp(p.s[0], p.e[0], 0.05 + i * 0.12), lerp(p.s[1], p.e[1], 0.05 + i * 0.12)];
                    g.beginPath(); g.moveTo(c[0] - 0.9, c[1] - 1.4); g.lineTo(c[0] - 1.6 + nx * 3.6, c[1] - 1.6 + ny * 4.2); g.lineTo(c[0] + 0.9, c[1] - 1.2); g.closePath();
                    paint(g, wash(g, '#3a3640', c[1] - 5, c[1], 0.4, -0.3), 0, 0, 0.35, 0.8);
                }
            }
        }
        const grip = !far && L.weapon && !P.noWeapon && L.weapon !== 'orb';
        handDraw(g, L, p.hand, Math.atan2(uy, ux), far, grip);
        return p;
    }

    /* ---------- binh khí ---------- */
    const WEAPONS = {
        sword(g, c) {
            g.beginPath();
            g.moveTo(2.2, -1.05); g.lineTo(25, -0.8); g.lineTo(28.5, 0); g.lineTo(25, 0.8); g.lineTo(2.2, 1.05);
            g.closePath();
            const gr = g.createLinearGradient(0, -1.1, 0, 1.1);
            gr.addColorStop(0, shade(c, 0.7)); gr.addColorStop(0.5, c); gr.addColorStop(1, shade(c, -0.4));
            ink(g, gr, 0.5, 0.8);
            line(g, [3, 0, 26, 0], rgba('#ffffff', 0.55), 0.35);
            g.beginPath(); g.rect(1.1, -2.4, 1.3, 4.8); ink(g, '#c9a046', 0.4, 0.7);
            g.beginPath(); g.rect(-3.6, -0.75, 4.8, 1.5); ink(g, '#3a2a1e', 0.4, 0.6);
            g.beginPath(); g.moveTo(-3.6, 0); g.quadraticCurveTo(-5.5, 2.5, -4.6, 5.4);
            g.strokeStyle = '#a8322a'; g.lineWidth = 0.75; g.stroke();
        },
        huvo(g, c) {
            softGlow(g, 16, 0, 9, c, 0.35);
            g.beginPath();
            g.moveTo(2.2, -1.4); g.lineTo(26, -1.1); g.lineTo(31, 0); g.lineTo(26, 1.1); g.lineTo(2.2, 1.4);
            g.closePath();
            g.fillStyle = '#1c0b3a'; g.fill();
            g.strokeStyle = c; g.lineWidth = 0.7; g.stroke();
            line(g, [3, 0, 29, 0], '#ffffff', 0.4);
            g.beginPath(); g.moveTo(0.6, -3.2); g.quadraticCurveTo(2.6, 0, 0.6, 3.2); g.lineTo(2.4, 0); g.closePath();
            g.fillStyle = '#1c0b3a'; g.fill(); g.strokeStyle = c; g.lineWidth = 0.5; g.stroke();
            g.beginPath(); g.rect(-3.8, -0.8, 4.4, 1.6); g.fillStyle = '#1c0b3a'; g.fill();
        },
        spear(g, c) {
            g.beginPath(); g.rect(-34, -0.6, 74, 1.2); ink(g, '#4b3320', 0.4, 0.6);
            g.beginPath(); g.moveTo(39, -1.6); g.quadraticCurveTo(44, -1.8, 48.5, 0); g.quadraticCurveTo(44, 1.8, 39, 1.6); g.closePath();
            ink(g, wash(g, c, -1.8, 1.8, 0.6, -0.35), 0.5, 0.8);
            g.beginPath(); g.moveTo(38.5, 0); g.quadraticCurveTo(36, 2.4, 33.5, 4.2); g.moveTo(38.5, 0.4); g.quadraticCurveTo(36.5, 3.6, 35, 5.6);
            g.strokeStyle = '#a8322a'; g.lineWidth = 0.9; g.stroke();
        },
        staff(g, c) {
            g.beginPath(); g.rect(-30, -0.65, 62, 1.3); ink(g, '#4b3320', 0.4, 0.6);
            softGlow(g, 34.5, 0, 6, c, 0.4);
            g.beginPath(); g.arc(34.5, 0, 2.7, 0, TAU); ink(g, wash(g, c, -2.7, 2.7, 0.5, -0.3), 0.5, 0.8);
            g.beginPath(); g.arc(34.5, 0, 4.3, Math.PI * 0.6, Math.PI * 1.4); g.strokeStyle = '#c9a046'; g.lineWidth = 0.7; g.stroke();
        },
        axe(g, c) {
            g.beginPath(); g.rect(-3, -0.7, 26, 1.4); ink(g, '#4b3320', 0.4, 0.6);
            g.beginPath(); g.moveTo(16, -0.6); g.quadraticCurveTo(17, -7, 23.5, -8.5); g.quadraticCurveTo(21, -3, 23, 0.6); g.lineTo(16, 0.6); g.closePath();
            ink(g, wash(g, c, -8.5, 0.6, 0.55, -0.35), 0.5, 0.85);
        },
        hammer(g, c) {
            g.beginPath(); g.rect(-3, -0.65, 21, 1.3); ink(g, '#4b3320', 0.4, 0.6);
            g.beginPath(); g.rect(16, -4.2, 5.4, 8.4); ink(g, wash(g, c, -4.2, 4.2, 0.45, -0.4), 0.5, 0.85);
            line(g, [16.4, -4.2, 16.4, 4.2], rgba('#ffffff', 0.35), 0.3);
            g.beginPath(); g.rect(15.2, -1.2, 1, 2.4); ink(g, '#3a2a1e', 0.3, 0.6);
        },
        fan(g, c) {
            g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 10.5, -0.85, 0.85); g.closePath();
            ink(g, '#efe8da', 0.55, 0.8);
            g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 0.35;
            for (let i = -3; i <= 3; i++) { const a = i * 0.28; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 10.5, Math.sin(a) * 10.5); g.stroke(); }
            g.beginPath(); g.arc(0, 0, 9.2, -0.8, 0.8); g.strokeStyle = rgba(c, 0.85); g.lineWidth = 1.5; g.stroke();
        },
        ruyi(g, c) {
            g.beginPath(); g.rect(-30, -0.85, 64, 1.7); ink(g, wash(g, '#7a1f1a', -0.9, 0.9, 0.35, -0.3), 0.4, 0.7);
            for (const x of [-30, 29]) { g.beginPath(); g.rect(x, -1.25, 5, 2.5); ink(g, wash(g, c, -1.3, 1.3, 0.6, -0.3), 0.4, 0.8); }
            line(g, [-24, 0, 27, 0], rgba('#ffd479', 0.35), 0.3);
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 34, 0, 5, c, 0.35); softGlow(g, -28, 0, 4, c, 0.25); g.restore();
        },
        rake(g, c) {
            g.beginPath(); g.rect(-26, -0.7, 54, 1.4); ink(g, '#4b3320', 0.4, 0.6);
            g.beginPath(); g.rect(27, -6.2, 2.4, 12.4); ink(g, wash(g, c, -6, 6, 0.5, -0.3), 0.45, 0.8);
            for (let i = 0; i < 9; i++) { const y = -5.6 + i * 1.4; line(g, [29.4, y, 33.6, y], c, 0.55); }
            g.beginPath(); g.arc(26, 0, 1.4, 0, TAU); ink(g, '#c9a046', 0.35, 0.7);
        },
        crescent(g, c) {
            g.beginPath(); g.rect(-28, -0.65, 58, 1.3); ink(g, '#4b3320', 0.4, 0.6);
            g.beginPath(); g.moveTo(29, -5); g.quadraticCurveTo(36, 0, 29, 5); g.quadraticCurveTo(32.5, 0, 29, -5); g.closePath();
            ink(g, wash(g, c, -5, 5, 0.6, -0.3), 0.45, 0.85);
            g.beginPath(); g.moveTo(-28, -2.6); g.lineTo(-33, -2.2); g.lineTo(-33, 2.2); g.lineTo(-28, 2.6); g.closePath();
            ink(g, wash(g, c, -2.6, 2.6, 0.5, -0.3), 0.4, 0.8);
        },
        khakkhara(g, c) {
            g.beginPath(); g.rect(-30, -0.55, 60, 1.1); ink(g, '#6b4a2a', 0.35, 0.6);
            g.beginPath(); g.ellipse(33, 0, 4, 3, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = 0.9; g.stroke();
            for (const k of [-1, 1]) for (const j of [0, 1, 2]) { g.beginPath(); g.arc(31 + j * 1.6, k * 3.4, 0.8, 0, TAU); g.strokeStyle = shade(c, 0.2); g.lineWidth = 0.4; g.stroke(); }
            line(g, [30, 0, 37, 0], c, 0.6);
        },
        trident(g, c) {
            g.beginPath(); g.rect(-30, -0.6, 60, 1.2); ink(g, '#3a2a1e', 0.4, 0.6);
            g.beginPath(); g.moveTo(30, -3.2); g.lineTo(32, -3.2); g.lineTo(40, -2.6); g.lineTo(34, -1); g.lineTo(46, 0); g.lineTo(34, 1); g.lineTo(40, 2.6); g.lineTo(32, 3.2); g.lineTo(30, 3.2); g.closePath();
            ink(g, wash(g, c, -3.2, 3.2, 0.7, -0.3), 0.45, 0.85);
            line(g, [32, 0, 44, 0], rgba('#ffffff', 0.6), 0.3);
        },
        firespear(g, c) {
            g.beginPath(); g.rect(-30, -0.6, 66, 1.2); ink(g, '#5a1a12', 0.4, 0.6);
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 4; i++) softGlow(g, 38 + i * 2.5, (i % 2 ? 1 : -1) * 0.8, 5 - i, '#ff7a2a', 0.5);
            g.restore();
            g.beginPath(); g.moveTo(35, -1.5); g.quadraticCurveTo(40, -1.8, 44.5, 0); g.quadraticCurveTo(40, 1.8, 35, 1.5); g.closePath();
            ink(g, wash(g, c, -1.8, 1.8, 0.6, -0.3), 0.45, 0.8);
            g.beginPath(); g.moveTo(34.5, 0); g.quadraticCurveTo(32, 2.8, 29, 4.5); g.strokeStyle = '#ff4a2a'; g.lineWidth = 0.9; g.stroke();
        },
        rod(g, c) {
            g.beginPath(); g.moveTo(-6, -0.7); g.lineTo(46, -0.25); g.lineTo(46, 0.25); g.lineTo(-6, 0.7); g.closePath();
            ink(g, wash(g, '#8a7a45', -0.7, 0.7, 0.3, -0.3), 0.35, 0.6);
            for (const x of [6, 18, 30]) line(g, [x, -0.7, x, 0.7], '#4b3a20', 0.4);
            g.beginPath(); g.moveTo(46, 0); g.quadraticCurveTo(50, 8, 47, 22); g.strokeStyle = rgba('#efe8da', 0.7); g.lineWidth = 0.25; g.stroke();
            line(g, [47, 22, 47, 25], c, 0.5);
        },
        banner(g, c) {
            g.beginPath(); g.rect(-30, -0.7, 66, 1.4); ink(g, '#3a2a1e', 0.4, 0.6);
            g.beginPath(); g.moveTo(34, 0.8); g.lineTo(34, 13); g.quadraticCurveTo(22, 15, 12, 12.5); g.lineTo(12, 0.8); g.closePath();
            ink(g, wash(g, c, 0.8, 13, 0.3, -0.3), 0.5, 0.8);
            g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.45;
            for (const x of [17, 23, 29]) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x, 10); g.stroke(); }
            g.beginPath(); g.arc(36, 0, 1.8, 0, TAU); ink(g, '#c9a046', 0.35, 0.7);
        },
        whisk(g, c) {
            g.beginPath(); g.rect(-2, -0.6, 12, 1.2); ink(g, '#6b4a2a', 0.35, 0.6);
            g.beginPath(); g.arc(10.6, 0, 1.1, 0, TAU); ink(g, '#c9a046', 0.3, 0.6);
            for (let i = -3; i <= 3; i++) {
                g.beginPath(); g.moveTo(11, i * 0.3); g.quadraticCurveTo(18, i * 1.1 + 2, 25, i * 1.6 + 5);
                g.strokeStyle = rgba(c, 0.85); g.lineWidth = 0.55; g.stroke();
            }
        },
        branch(g, c) {
            line(g, [-2, 0, 14, 0, 20, -2.5, 26, -1.5], '#5a3a1e', 0.8);
            line(g, [12, 0, 18, 3, 23, 3.4], '#5a3a1e', 0.6);
            ['#ff6b6b', '#ffd479', '#7be4a3', '#9fd3ff', '#c58bff', '#ffffff', '#ff9a3d'].forEach((k, i) => {
                const x = 13 + i * 2.1, y = (i % 2 ? 2.6 : -2.2) + Math.sin(i) * 0.8;
                g.beginPath(); g.arc(x, y, 1.05, 0, TAU); ink(g, k, 0.3, 0.6);
            });
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 20, 0, 8, c, 0.3); g.restore();
        },
        halberd(g, c) {
            g.beginPath(); g.rect(-30, -0.7, 66, 1.4); ink(g, '#3a2a1e', 0.4, 0.6);
            g.beginPath(); g.moveTo(34, -1.2); g.lineTo(44, 0); g.lineTo(34, 1.2); g.closePath(); ink(g, wash(g, c, -1.2, 1.2, 0.6, -0.3), 0.45, 0.85);
            g.beginPath(); g.moveTo(26, -0.7); g.quadraticCurveTo(27, -8, 34, -9.4); g.quadraticCurveTo(31, -4, 33, -0.7); g.closePath(); ink(g, wash(g, c, -9.4, 0, 0.55, -0.3), 0.5, 0.85);
            g.beginPath(); g.moveTo(28, 0.7); g.lineTo(31, 4.4); g.lineTo(32, 0.7); g.closePath(); ink(g, shade(c, -0.1), 0.4, 0.8);
            strand(g, 25, 0, 7, 3, 0.4, 0, 0.3, 0, 0.6, 0.2, '#a8322a', { lw: 0 });
        },
        broken_sword(g, c) {
            g.beginPath();
            g.moveTo(2.2, -1.05); g.lineTo(13, -0.95); g.lineTo(14.2, -0.2); g.lineTo(13.2, 0.4); g.lineTo(15.4, 1); g.lineTo(2.2, 1.05);
            g.closePath();
            ink(g, wash(g, shade(c, -0.25), -1.1, 1.1, 0.5, -0.4), 0.5, 0.85);
            line(g, [5, -0.5, 7, 0.3, 9, -0.2], rgba('#a8342a', 0.9), 0.3);
            g.beginPath(); g.rect(1.1, -2.4, 1.3, 4.8); ink(g, '#6a5a3a', 0.4, 0.7);
            g.beginPath(); g.rect(-3.6, -0.75, 4.8, 1.5); ink(g, '#2a2018', 0.4, 0.6);
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 14, 0, 4, '#ff4a3a', 0.45); g.restore();
        },
        great_axe(g, c) {
            g.beginPath(); g.rect(-6, -1, 34, 2); ink(g, '#4b3320', 0.45, 0.6);
            g.beginPath(); g.moveTo(20, -1); g.quadraticCurveTo(19, -12, 30, -15); g.quadraticCurveTo(26, -5, 31, 4); g.quadraticCurveTo(25, 4, 20, 1); g.closePath();
            ink(g, wash(g, c, -15, 4, 0.6, -0.35), 0.6, 0.9);
            g.beginPath(); g.moveTo(29.5, -14); g.quadraticCurveTo(25.6, -5, 30.4, 3.4); g.strokeStyle = rgba('#ffffff', 0.55); g.lineWidth = 0.5; g.stroke();
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 27, -5, 10, c, 0.25); g.restore();
        }
    };

    function parasolLocal(g, L, P, part) {
        const paper = mix('#efe8da', L.shawl || L.robe, 0.32);
        if (P.open) {
            if (part === 'back') { line(g, [-3, 0, 23, 0], '#3a2a1e', 0.9); return; }
            g.beginPath();
            g.moveTo(20, -16.5);
            g.quadraticCurveTo(25.6, -9, 28.2, 0);
            g.quadraticCurveTo(25.6, 9, 20, 16.5);
            g.quadraticCurveTo(21.8, 0, 20, -16.5);
            g.closePath();
            const gr = g.createLinearGradient(0, -16, 0, 16);
            gr.addColorStop(0, shade(paper, 0.25)); gr.addColorStop(0.5, paper); gr.addColorStop(1, shade(paper, -0.28));
            ink(g, gr, 0.7, 0.8);
            g.strokeStyle = rgba(INK, 0.35); g.lineWidth = 0.35;
            for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) { g.beginPath(); g.moveTo(28, 0); g.quadraticCurveTo(24.5, k * 9, 20.6, k * 16.5); g.stroke(); }
            g.beginPath(); g.moveTo(20, -16.5); g.quadraticCurveTo(21.8, 0, 20, 16.5); g.strokeStyle = L.trim; g.lineWidth = 0.9; g.stroke();
            line(g, [28, 0, 30.5, 0], '#3a2a1e', 0.8);
            return;
        }
        if (part !== 'back') return;
        line(g, [-4, 0, 28, 0], '#3a2a1e', 0.8);
        g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(16, -2.2, 27, 0); g.quadraticCurveTo(16, 2.2, 8, 0); g.closePath();
        ink(g, wash(g, paper, -2.2, 2.2, 0.2, -0.3), 0.5, 0.8);
        g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-6, 1.8, -4.4, 3); g.strokeStyle = '#3a2a1e'; g.lineWidth = 0.7; g.stroke();
    }

    function weaponDraw(g, L, P, hand, V, part, side = 1) {
        const wp = L.weapon;
        if (!wp || P.noWeapon) return;
        const c = L.weaponColor;
        if (wp === 'lantern') {
            if (part !== 'front') return;
            const x = hand[0] + (V.side ? 2.4 : 0), y = hand[1];
            line(g, [hand[0], hand[1], x + 2, y - 4, x + 2, y - 1], '#3a2a1e', 0.6);
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x + 2, y + 3.4, 11, c, 0.6); g.restore();
            g.beginPath(); g.moveTo(x - 0.2, y); g.lineTo(x + 4.2, y); g.lineTo(x + 4.8, y + 6.4); g.lineTo(x - 0.8, y + 6.4); g.closePath();
            ink(g, wash(g, '#b08a4a', y, y + 6.4, 0.4, -0.3), 0.5, 0.85);
            g.beginPath(); g.rect(x + 0.6, y + 1.2, 2.8, 4); g.fillStyle = shade(c, 0.4); g.fill();
            return;
        }
        if (wp === 'orb') {
            if (part !== 'front') return;
            if (L.special === 'yinyang') {
                const x = hand[0] + (V.side ? 1.5 : 0), y = hand[1] - 5.5;
                g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y, 9, '#e9eef7', 0.4); g.restore();
                g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fillStyle = '#f4f0e8'; g.fill();
                g.beginPath(); g.arc(x, y, 3.2, -Math.PI / 2, Math.PI / 2); g.arc(x, y + 1.6, 1.6, Math.PI / 2, -Math.PI / 2, true); g.arc(x, y - 1.6, 1.6, Math.PI / 2, -Math.PI / 2); g.closePath(); g.fillStyle = '#16141a'; g.fill();
                g.beginPath(); g.arc(x, y - 1.6, 0.5, 0, TAU); g.fillStyle = '#f4f0e8'; g.fill();
                g.beginPath(); g.arc(x, y + 1.6, 0.5, 0, TAU); g.fillStyle = '#16141a'; g.fill();
                g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 0.35; g.stroke();
                return;
            }
            const x = hand[0] + (V.side ? 1.5 : 0), y = hand[1] - 5.5;
            softGlow(g, x, y, 8, c, 0.55);
            g.beginPath();
            g.arc(x, y, 3, 0, TAU);
            const gr = g.createRadialGradient(x - 1, y - 1, 0.3, x, y, 3.2);
            gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, shade(c, 0.3)); gr.addColorStop(1, shade(c, -0.35));
            ink(g, gr, 0.6, 0.7);
            return;
        }
        if (part === 'front' && !(wp === 'parasol' && P.open)) return;
        const d = V.D(Math.sin(P.w), Math.cos(P.w), side);
        const len = Math.hypot(d[0], d[1]) || 0.01;
        g.save();
        g.translate(hand[0], hand[1]);
        g.rotate(Math.atan2(d[1], d[0]));
        g.scale(Math.max(0.3, len), 1);
        if (part === 'back' && L.weaponQ >= 2 && wp !== 'parasol') {
            g.save();
            g.globalCompositeOperation = 'lighter';
            const k = L.weaponQ >= 4 ? 0.55 : L.weaponQ >= 3 ? 0.42 : 0.3;
            const reach = THRUST[wp] ? 40 : 26;
            for (let i = 1; i <= 4; i++) softGlow(g, reach * i / 4, 0, 4 + L.weaponQ, c, k * 0.6);
            g.restore();
        }
        if (wp === 'parasol') parasolLocal(g, L, P, part);
        else WEAPONS[wp]?.(g, c);      // món cầm tay chỉ có trong bộ tranh pixel thì hình vẽ tay để tay không
        g.restore();
    }

    /* Đi, chạy: kiếm tra vào vỏ đeo bên hông, chuôi chếch ra trước; ra đòn mới rút ra tay */
    function sheathDraw(g, L, P, J, V) {
        if (!P.sheath || !L.weapon) return;
        const at = V.side ? hipPt(J, P, -0.6, -2.4) : V.P(J.hip[0] - 0.6, J.hip[1] - 2.4, -6.5);
        const w = -1.05 + P.sway * 0.03;
        const d = V.D(Math.sin(w), Math.cos(w), -1);
        const len = Math.max(0.35, Math.hypot(d[0], d[1]) || 0.01);
        const wood = shade(L.boots, 0.12), fit = L.trim, c = L.weaponColor;
        g.save();
        g.translate(at[0], at[1]);
        g.rotate(Math.atan2(d[1], d[0]));
        g.scale(len, 1);
        g.beginPath(); g.moveTo(0, -1.45); g.lineTo(24, -1.1); g.quadraticCurveTo(26, 0, 24, 1.1); g.lineTo(0, 1.45); g.closePath();
        ink(g, wash(g, wood, -1.5, 1.5, 0.25, -0.3), 0.55, 0.85);
        for (const [x, wd] of [[0.6, 1.4], [11, 1], [22.8, 1.6]]) { g.beginPath(); g.rect(x, -1.5, wd, 3); g.fillStyle = fit; g.fill(); }
        g.beginPath(); g.moveTo(-0.6, -2.8); g.lineTo(-0.6, 2.8); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
        g.strokeStyle = shade(c, 0.2); g.lineWidth = 0.9; g.stroke();
        g.beginPath(); g.rect(-6.6, -0.9, 5.8, 1.8); ink(g, '#2a2420', 0.4, 0.8);
        g.beginPath(); g.arc(-7.4, 0, 1.2, 0, TAU); ink(g, fit, 0.4, 0.8);
        g.restore();
        const tip = [at[0] - d[0] * 7.4 * (V.side ? 1 : 1), at[1] - d[1] * 7.4];
        strand(g, tip[0], tip[1], 7, 4, 0.2, 0.15 + breeze(P, L.out) * 0.12, 0.4, P.wave, 0.7, 0.3, L.sash, { seed: 5 });
    }

    function arcDraw(g, P, J, V, side) {
        const [a0, a1] = P.arc;
        const s0 = J.armF.s;
        const n = 14, R = P.arcR || 38, Wd = P.arcW || 5;
        const pt = (a, r) => V.side ? [s0[0] + Math.sin(a) * r, s0[1] + Math.cos(a) * r] : V.P(s0[0] + Math.sin(a) * r, s0[1] + Math.cos(a) * r, side * (6 + r * 0.3 * Math.abs(Math.sin(a))));
        const tint = P.arcColor || '#f4efe2';
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.beginPath();
        for (let i = 0; i <= n; i++) { const q = pt(lerp(a0, a1, i / n), R); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
        for (let i = n; i >= 0; i--) { const k = i / n; const q = pt(lerp(a0, a1, k), R - Wd * Math.pow(k, 1.6)); g.lineTo(q[0], q[1]); }
        g.closePath();
        const e0 = pt(a0, R), e1 = pt(a1, R);
        const gr = g.createLinearGradient(e0[0], e0[1], e1[0], e1[1]);
        gr.addColorStop(0, rgba(tint, 0));
        gr.addColorStop(0.7, rgba(tint, 0.35));
        gr.addColorStop(1, rgba(shade(tint, 0.6), 0.75));
        g.fillStyle = gr;
        g.fill();
        g.restore();
    }

    /* Cung linh khí và lá bùa bay ra khỏi tay */
    function castProps(g, L, P, aF, aB, V) {
        const c = L.aura || '#cfe6ff';
        if (P.bow) {
            const h = aF.hand;
            const dir = V.side ? 1 : 0.4;
            g.save();
            g.globalCompositeOperation = 'lighter';
            g.beginPath(); g.moveTo(h[0] - 1.5 * dir, h[1] - 11); g.quadraticCurveTo(h[0] + 4 * dir, h[1], h[0] - 1.5 * dir, h[1] + 11);
            g.strokeStyle = rgba(c, 0.85); g.lineWidth = 1.1; g.stroke();
            g.beginPath(); g.moveTo(h[0] - 1.5 * dir, h[1] - 11); g.lineTo(aB.hand[0], aB.hand[1]); g.lineTo(h[0] - 1.5 * dir, h[1] + 11);
            g.strokeStyle = rgba('#ffffff', 0.6 * P.bow); g.lineWidth = 0.3; g.stroke();
            softGlow(g, h[0], h[1], 8, c, 0.35);
            g.restore();
        }
        if (P.talisman) {
            const k = P.talisman;
            const x = aF.hand[0] + (V.side ? 1 : 0.3) * 14 * k, y = aF.hand[1] - 10 * k;
            g.save();
            g.translate(x, y);
            g.rotate(k * 2.4);
            g.beginPath(); g.rect(-1.4, -2.6, 2.8, 5.2);
            g.fillStyle = '#e8c860'; g.fill(); g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.25; g.stroke();
            line(g, [0, -2, -0.6, -0.6, 0.6, 0.4, 0, 2], '#b5332b', 0.35);
            g.globalCompositeOperation = 'lighter';
            softGlow(g, 0, 0, 5, '#ffd479', 0.4 * k);
            g.restore();
        }
    }

    function glowHands(g, L, P, pts) {
        const c = L.aura || '#cfe6ff';
        g.save();
        g.globalCompositeOperation = 'lighter';
        pts.forEach(p => softGlow(g, p.hand[0], p.hand[1], 6.5, c, 0.5 * P.glow));
        g.restore();
    }

    /* ---------- trang sức sau lưng ---------- */
    /* Phi bạch: một dải lụa mỏng vắt sau vai, hai đầu buông nhẹ theo gió */
    function wingShape(g, x, y, dir, flap, color) {
        if (dir > 0) return;
        const cx = x + 2, sw = flap * 2.4;
        const path = () => {
            g.beginPath();
            g.moveTo(cx - 27 + sw, y + 42 - sw * 0.6);
            g.bezierCurveTo(cx - 17, y + 30, cx - 22, y + 14, cx - 12, y + 6);
            g.bezierCurveTo(cx - 5, y + 1, cx + 5, y + 2, cx + 12, y + 9);
            g.bezierCurveTo(cx + 21, y + 18, cx + 16, y + 27, cx + 29 - sw, y + 33 + sw * 0.5);
        };
        g.save();
        g.lineCap = 'round';
        path();
        g.strokeStyle = rgba(color, 0.2);
        g.lineWidth = 2.6;
        g.stroke();
        path();
        g.strokeStyle = rgba('#ffffff', 0.38);
        g.lineWidth = 0.8;
        g.stroke();
        g.restore();
    }

    function shawlBack(g, L, P, J, V, aB, aF) {
        g.beginPath();
        g.moveTo(aB.e[0], aB.e[1]);
        if (V.side) g.quadraticCurveTo(J.hip[0] - 9 + P.sway * 0.5, J.hip[1] + 3, aF.e[0], aF.e[1]);
        else { const S = V.P(J.sh[0], J.sh[1], 0); g.quadraticCurveTo(S[0], S[1] - 3, aF.e[0], aF.e[1]); }
        g.strokeStyle = rgba(L.shawl, 0.85);
        g.lineWidth = 1.5;
        g.stroke();
        const bz = breeze(P, L.out);
        strand(g, aB.e[0], aB.e[1], 22, 6, V.side ? -0.1 : 0, V.side ? 0.5 * P.hairT + 0.2 + bz * 0.4 : 0, 0.4, P.wave + 0.3, 0.85, 0.55, L.shawl, { alpha: 0.85, lw: 0.3, lat: V.side ? 0 : -0.5 + bz * 0.9 });
    }

    function shawlFront(g, L, P, aF, V) {
        const bz = breeze(P, L.out);
        strand(g, aF.e[0], aF.e[1], 23, 6, V.side ? -0.05 : 0, V.side ? 0.5 * P.hairT + 0.25 + bz * 0.4 : 0, 0.42, P.wave, 0.9, 0.55, L.shawl, { alpha: 0.9, lw: 0.3, lat: V.side ? 0 : 0.5 + bz * 0.9 });
    }

    /* Khăn quàng cổ của kiếm khách: hai đuôi khăn bay theo gió */
    function neckScarf(g, L, P, x, y, V) {
        const bz = breeze(P, L.out), c = L.sash;
        g.beginPath(); g.ellipse(x, y + 0.6, V.side ? 2.6 : 3.6, 1.5, 0, 0, TAU); ink(g, c, 0.45, 0.6);
        if (V.side) {
            strand(g, x - 1.6, y + 0.8, 17, 6, -1.15, 0.12 + bz * 0.18, 0.35, P.wave, 1.4, 0.6, c, { seed: 1 });
            strand(g, x - 1.2, y + 1.2, 13, 5, -0.95, 0.1 + bz * 0.14, 0.4, P.wave + 0.3, 1.2, 0.5, shade(c, 0.15), { seed: 2 });
        } else {
            strand(g, x + 1.4, y + 1, 16, 6, 0.55, -0.12 - bz * 0.16, 0.35, P.wave, 1.4, 0.6, c, { seed: 1, lat: bz * 0.4 });
            strand(g, x + 0.6, y + 1.4, 12, 5, 0.3, -0.1 - bz * 0.12, 0.4, P.wave + 0.3, 1.2, 0.5, shade(c, 0.15), { seed: 2, lat: bz * 0.3 });
        }
    }

    /* Băng đô buộc trán của thể tu: một vòng vải, nút sau đầu, hai đuôi bay */
    function headband(g, L, P, a, b, knot, V) {
        const bz = breeze(P, L.out), c = L.sash;
        g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (V.side ? 0 : 0.9), b[0], b[1]);
        g.strokeStyle = INK; g.lineWidth = 2.1; g.stroke();
        g.strokeStyle = c; g.lineWidth = 1.4; g.stroke();
        if (V.side) {
            strand(g, knot[0], knot[1], 13, 5, -1.3, 0.1 + bz * 0.16, 0.4, P.wave, 0.9, 0.45, c, { seed: 3 });
            strand(g, knot[0], knot[1] + 0.4, 10, 4, -1.1, 0.08 + bz * 0.12, 0.45, P.wave + 0.4, 0.8, 0.4, c, { seed: 4 });
        } else {
            strand(g, knot[0], knot[1], 12, 5, 1.2, -0.08 - bz * 0.12, 0.4, P.wave, 0.9, 0.45, c, { seed: 3, lat: bz * 0.3 });
            strand(g, knot[0], knot[1] + 0.4, 9, 4, 1.0, -0.06 - bz * 0.1, 0.45, P.wave + 0.4, 0.8, 0.4, c, { seed: 4, lat: bz * 0.25 });
        }
    }

    function yeuTail(g, L, P, x, y, base, trail, lat = 0) {
        const pts = strand(g, x, y, 22, 7, base, trail, 0.35, P.wave, 1.6, 0.9, L.hair, { bulge: 2.2, lat });
        const tip = pts[pts.length - 1];
        g.beginPath(); g.arc(tip[0], tip[1], 1.6, 0, TAU); g.fillStyle = shade(L.hair, 0.6); g.fill();
    }

    function yeuEars(g, L, pts) {
        pts.forEach(([x, y, dir]) => {
            g.beginPath(); g.moveTo(x - 1.5, y); g.lineTo(x + dir * 0.8, y - 4.4); g.lineTo(x + 1.6, y + 0.2); g.closePath();
            ink(g, L.hair, 0.5, 0.7);
            g.beginPath(); g.moveTo(x - 0.6, y - 0.4); g.lineTo(x + dir * 0.6, y - 3); g.lineTo(x + 0.8, y - 0.2); g.closePath();
            g.fillStyle = '#e9a7a0'; g.fill();
        });
    }

    /* ---------- dáng đặc biệt theo tranh cổ ---------- */
    function blob(g, x, y, rx, ry, fill, lw = 0.4, a = 0.6) {
        g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); ink(g, fill, lw, a);
    }

    function goldEye(g, x, y, P) {
        g.beginPath(); g.arc(x, y, 0.62, 0, TAU); g.fillStyle = '#ffcf40'; g.fill();
        g.beginPath(); g.arc(x, y, 0.28, 0, TAU); g.fillStyle = '#7a1f1a'; g.fill();
        if (P.glow) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y, 2.4, '#ff8a2a', 0.5 * P.glow); g.restore(); }
    }

    function feathers(g, L, P, pts) {
        pts.forEach(([x, y, base, lat], i) => strand(g, x, y, 19, 7, base, 0.12 * P.hairT, 0.12, P.wave + i * 0.4, 0.75, 0.2, '#b5332b', { lat, fill: '#c9482a', lw: 0.35 }));
    }

    function headExtraSide(g, L, P) {
        const sp = L.special;
        if (sp === 'monkey') {
            blob(g, 3.7, -4.7, 2.1, 1.8, '#f2d6b0', 0.4, 0.55);
            blob(g, 3.2, -7.5, 1.8, 1.4, '#f2d6b0', 0, 0);
            goldEye(g, 3.6, -7.6, P);
            g.beginPath(); g.arc(5.3, -5.3, 0.25, 0, TAU); g.fillStyle = INK; g.fill();
            line(g, [3.9, -3.9, 5.2, -4.2], '#7a3a2a', 0.45);
            line(g, [-3.9, -9.9, 0.4, -10.4, 4.8, -9.4], '#ffcf40', 1.1);
            line(g, [-3.6, -9.6, -4.6, -8.2], '#ffcf40', 0.6);
            if (L.props.feathers) feathers(g, L, P, [[-0.6, -13, Math.PI + 0.75, -0.2], [0.6, -13.4, Math.PI + 0.55, -0.1]]);
        } else if (sp === 'pig') {
            blob(g, 5.5, -4.9, 1.3, 1.7, '#f4a8a8', 0.5, 0.7);
            g.beginPath(); g.arc(6.1, -5.3, 0.25, 0, TAU); g.arc(6.1, -4.4, 0.25, 0, TAU); g.fillStyle = '#7a3a3a'; g.fill();
            g.beginPath(); g.moveTo(-0.4, -10.6); g.quadraticCurveTo(3.4, -12.4, 3.8, -8.2); g.quadraticCurveTo(1.4, -8.8, -0.4, -10.6); g.closePath();
            ink(g, shade(L.skin, -0.08), 0.45, 0.6);
        } else if (sp === 'third_eye') {
            g.beginPath(); g.ellipse(3.9, -9.9, 0.35, 0.85, 0.2, 0, TAU); ink(g, '#fff6e0', 0.35, 0.8);
            g.beginPath(); g.arc(3.95, -9.9, 0.25, 0, TAU); g.fillStyle = '#c9a046'; g.fill();
            if (P.glow) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 4, -9.9, 3, '#ffe9a0', 0.6 * P.glow); g.restore(); }
        } else if (sp === 'elder') {
            strand(g, 3.8, -9.3, 4.6, 3, 0.7, 0, 0.1, P.wave, 0.5, 0.15, L.hair, { lw: 0.2 });
            line(g, [1.4, -11.2, 3.2, -11.4], rgba(INK, 0.35), 0.3);
        } else if (sp === 'giant') {
            g.beginPath(); g.moveTo(0.8, -12.4); g.quadraticCurveTo(3.4, -15.6, 5.4, -15.2); g.quadraticCurveTo(3.6, -13.8, 2.6, -11.6); g.closePath();
            ink(g, '#e8dcc4', 0.45, 0.7);
        } else if (sp === 'monk') {
            for (let i = 0; i < 3; i++) {
                const x = -2.4 + i * 2.6;
                g.beginPath(); g.moveTo(x - 1.2, -12.2); g.quadraticCurveTo(x, -16.4, x + 1.2, -12.2); g.closePath();
                ink(g, wash(g, L.crownColor, -16, -12, 0.4, -0.2), 0.4, 0.7);
                g.beginPath(); g.arc(x, -13.6, 0.4, 0, TAU); g.fillStyle = '#b5332b'; g.fill();
            }
            line(g, [-3.8, -12, 4.4, -11.4], L.crownColor, 0.9);
        }
        if (L.props.tears) line(g, [3.5, -7, 3.8, -5.6, 3.6, -4.4], rgba('#9fd3ff', 0.85), 0.4);
    }

    function headExtraFront(g, L, P) {
        const sp = L.special;
        if (sp === 'monkey') {
            for (const s of [-1, 1]) { blob(g, s * 4.7, 0.4, 1.4, 1.7, shade(L.skin, 0.1), 0.45, 0.6); blob(g, s * 1.6, 0.2, 1.6, 1.3, '#f2d6b0', 0, 0); goldEye(g, s * 1.9, 0.05, P); }
            blob(g, 0, 3, 2.3, 1.9, '#f2d6b0', 0.4, 0.5);
            line(g, [-1, 3.6, 0, 3.9, 1, 3.6], '#7a3a2a', 0.45);
            g.beginPath(); g.moveTo(-4.4, -2.3); g.quadraticCurveTo(0, -3.7, 4.4, -2.3); g.strokeStyle = '#ffcf40'; g.lineWidth = 1.1; g.stroke();
            if (L.props.feathers) feathers(g, L, P, [[-1.6, -6.6, Math.PI + 0.35, -0.9], [1.6, -6.6, Math.PI - 0.35, 0.9]]);
        } else if (sp === 'pig') {
            for (const s of [-1, 1]) {
                g.beginPath(); g.moveTo(s * 3, -4.8); g.quadraticCurveTo(s * 7.6, -3.2, s * 6.8, 0.4); g.quadraticCurveTo(s * 4.6, -0.8, s * 3, -4.8); g.closePath();
                ink(g, shade(L.skin, -0.06), 0.45, 0.65);
            }
            blob(g, 0, 2.3, 2.2, 1.45, '#f4a8a8', 0.5, 0.7);
            g.beginPath(); g.arc(-0.7, 2.3, 0.3, 0, TAU); g.arc(0.7, 2.3, 0.3, 0, TAU); g.fillStyle = '#7a3a3a'; g.fill();
        } else if (sp === 'third_eye') {
            g.beginPath(); g.ellipse(0, -2.9, 0.55, 1.25, 0, 0, TAU); ink(g, '#fff6e0', 0.4, 0.85);
            g.beginPath(); g.arc(0, -2.9, 0.38, 0, TAU); g.fillStyle = '#c9a046'; g.fill();
            if (P.glow) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -2.9, 3.4, '#ffe9a0', 0.6 * P.glow); g.restore(); }
        } else if (sp === 'elder') {
            for (const s of [-1, 1]) strand(g, s * 1.3, -1.9, 4.6, 3, s * 0.9, 0, 0.08, P.wave, 0.55, 0.15, L.hair, { lw: 0.2 });
            line(g, [-1.8, -3.6, 1.8, -3.6], rgba(INK, 0.3), 0.3);
            line(g, [-1.2, -4.3, 1.2, -4.3], rgba(INK, 0.25), 0.3);
        } else if (sp === 'giant') {
            for (const s of [-1, 1]) {
                g.beginPath(); g.moveTo(s * 1.6, -5.4); g.quadraticCurveTo(s * 3.2, -9.6, s * 5.6, -10.4); g.quadraticCurveTo(s * 4, -8, s * 3.4, -5); g.closePath();
                ink(g, '#e8dcc4', 0.45, 0.7);
            }
        } else if (sp === 'monk') {
            for (let i = -2; i <= 2; i++) {
                const x = i * 1.9, h = 4.4 - Math.abs(i) * 0.6;
                g.beginPath(); g.moveTo(x - 1, -5.2); g.quadraticCurveTo(x, -5.4 - h * 1.4, x + 1, -5.2); g.closePath();
                ink(g, wash(g, L.crownColor, -12, -5, 0.4, -0.2), 0.4, 0.7);
                g.beginPath(); g.arc(x, -6.6 - h * 0.3, 0.38, 0, TAU); g.fillStyle = '#b5332b'; g.fill();
            }
            line(g, [-4.6, -5, 4.6, -5], L.crownColor, 0.9);
        }
        if (L.props.tears) for (const s of [-1, 1]) line(g, [s * 1.9, 0.8, s * 2.2, 2.2, s * 2, 3.4], rgba('#9fd3ff', 0.85), 0.4);
    }

    function headExtraBack(g, L, P) {
        const sp = L.special;
        if (sp === 'monkey') {
            line(g, [-4.4, -2.2, 0, -1.2, 4.4, -2.2], '#ffcf40', 1.1);
            if (L.props.feathers) feathers(g, L, P, [[-1.6, -6.6, Math.PI + 0.35, -0.9], [1.6, -6.6, Math.PI - 0.35, 0.9]]);
        } else if (sp === 'pig') {
            for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, -4.4); g.quadraticCurveTo(s * 7.4, -3, s * 6.6, 0.4); g.quadraticCurveTo(s * 4.6, -0.6, s * 3, -4.4); g.closePath(); ink(g, shade(L.skin, -0.06), 0.45, 0.65); }
        } else if (sp === 'giant') {
            for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.6, -5); g.quadraticCurveTo(s * 3.2, -9, s * 5.4, -9.8); g.quadraticCurveTo(s * 4, -7.6, s * 3.4, -4.6); g.closePath(); ink(g, '#e8dcc4', 0.45, 0.7); }
        } else if (sp === 'monk') {
            line(g, [-4.6, -5, 4.6, -5], L.crownColor, 0.9);
            for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 1.9 - 1, -5.2); g.quadraticCurveTo(i * 1.9, -9.5 + Math.abs(i) * 0.8, i * 1.9 + 1, -5.2); g.closePath(); ink(g, shade(L.crownColor, -0.2), 0.4, 0.7); }
        }
    }

    /* Đạo cụ quanh thân: vẽ phía sau người (trâu, chó, kiếm bay, tử khí, sen, dải lụa) */
    function propsBack(g, L, P, J, V) {
        const pr = L.props;
        const side = V.side;
        const head = side ? J.head : V.P(J.head[0], J.head[1], 0), sh = side ? J.sh : V.P(J.sh[0], J.sh[1], 0);
        if (pr.bull) {
            g.save();
            if (!side) { g.translate(-14, -2); g.scale(0.82, 0.82); }
            const b = Math.sin(P.wave * TAU) * 0.6;
            const ox = '#3f5a50';
            for (const [x, k] of [[-40, 0], [-35, 0.5], [-17, 0.5], [-12, 0]]) { limb(g, x, -10, x + Math.sin(P.wave * TAU + k * 3) * 0.6, 0, 2, 1.6); ink(g, shade(ox, -0.15), 0.6, 0.7); }
            blob(g, -26, -17 + b * 0.3, 18, 9.5, wash(g, ox, -27, -8, 0.2, -0.3), 0.8, 0.8);
            g.beginPath(); g.moveTo(-10, -20); g.quadraticCurveTo(-4, -24, -2, -18); g.quadraticCurveTo(-1, -13, -6, -12); g.quadraticCurveTo(-11, -13, -10, -20); g.closePath();
            ink(g, wash(g, ox, -24, -12, 0.25, -0.2), 0.7, 0.8);
            line(g, [-8, -22, -11, -27, -7, -29], '#e8dcc4', 0.9);
            line(g, [-5, -22.5, -3, -27.5, 1, -28], '#e8dcc4', 0.9);
            g.beginPath(); g.arc(-4.4, -18.8, 0.45, 0, TAU); g.fillStyle = INK; g.fill();
            strand(g, -43, -20, 10, 4, 0.4, 0, 0.25, P.wave, 0.5, 0.2, ox);
            g.restore();
        }
        if (pr.dog) {
            const x0 = side ? -17 : -15, run = Math.sin(P.wave * TAU);
            const fur = '#efece2';
            for (const [dx, k] of [[-4, 1], [-2.6, -1], [3, -1], [4.4, 1]]) { limb(g, x0 + dx, -4.4, x0 + dx + run * k * 1.2, 0, 0.9, 0.7); ink(g, shade(fur, -0.1), 0.45, 0.6); }
            blob(g, x0, -5.6, 6, 3.1, wash(g, fur, -9, -2.5, 0.2, -0.25), 0.55, 0.7);
            blob(g, x0 + 6, -9, 2.6, 2.3, fur, 0.5, 0.7);
            g.beginPath(); g.moveTo(x0 + 7.4, -9.4); g.lineTo(x0 + 10.6, -8.4); g.lineTo(x0 + 7.6, -7.4); g.closePath(); ink(g, fur, 0.4, 0.6);
            g.beginPath(); g.moveTo(x0 + 4.8, -10.6); g.lineTo(x0 + 5.4, -13.8); g.lineTo(x0 + 6.8, -11); g.closePath(); ink(g, '#2a2622', 0.3, 0.6);
            g.beginPath(); g.arc(x0 + 7.2, -9.8, 0.35, 0, TAU); g.fillStyle = INK; g.fill();
            strand(g, x0 - 5.6, -6.6, 6, 3, Math.PI + 0.9, 0, 0.3, P.wave, 0.8, 0.3, fur, { lw: 0.3 });
        }
        if (pr.swords4) {
            const tints = ['#ff6b6b', '#c9c9d6', '#9fd3ff', '#3a2a4a'];
            const cx = head[0] - (side ? 4 : 0), cy = head[1] - 6;
            tints.forEach((t, i) => {
                const a = -2.2 + i * 0.47 + Math.sin(P.wave * TAU + i) * 0.04;
                g.save();
                g.translate(cx + Math.cos(a) * 20, cy + Math.sin(a) * 15 + Math.sin(P.wave * TAU + i * 1.3) * 1.2);
                g.rotate(-Math.PI / 2 + (a + Math.PI / 2) * 0.35);
                g.scale(0.72, 0.9);
                g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 14, 0, 8, t, 0.3); g.restore();
                WEAPONS.sword(g, t);
                g.restore();
            });
        }
        if (pr.purple) {
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 5; i++) {
                const k = (P.wave + i / 5) % 1;
                softGlow(g, Math.sin(i * 2.3 + k * TAU) * 14, -10 - k * 60, 6 + 4 * (1 - k), '#c58bff', 0.35 * (1 - k));
            }
            g.restore();
        }
        if (pr.lotus) {
            for (let i = 0; i < 9; i++) {
                const a = Math.PI + (i / 8) * Math.PI;
                const x = Math.cos(a) * 13, y = 1 + Math.sin(a) * 3.4;
                g.beginPath(); g.moveTo(x * 0.6, 1); g.quadraticCurveTo(x * 1.1, y - 5, x * 1.05, y - 1); g.quadraticCurveTo(x * 0.9, y + 1.4, x * 0.6, 1); g.closePath();
                ink(g, wash(g, '#ffd479', -6, 2, 0.4, -0.2), 0.4, 0.6);
            }
        }
        if (pr.sash_ribbon) {
            const red = '#d8342a';
            if (side) {
                strand(g, J.sh[0] - 1, J.sh[1], 34, 9, Math.PI + 0.85, 0.35 * P.hairT, 0.35, P.wave, 1.3, 0.7, red, { alpha: 0.95, lw: 0.35 });
                strand(g, J.hip[0] - 2, J.hip[1] - 3, 30, 8, -1.25, 0.2 * P.hairT, 0.4, P.wave + 0.4, 1.2, 0.6, red, { alpha: 0.9, lw: 0.35 });
            } else for (const s of [-1, 1]) strand(g, sh[0] + s * 6, sh[1] - 2, 30, 8, Math.PI + s * 0.9, 0, 0.35, P.wave + (s > 0 ? 0.5 : 0), 1.2, 0.6, red, { alpha: 0.95, lw: 0.35, lat: s * 0.4 });
        }
    }

    function snakeTail(g, L, P, J, V) {
        const w = Math.sin(P.wave * TAU);
        const h = [J.hip[0], J.hip[1] + 2];
        const pts = V.side
            ? [h, [h[0] + 3, h[1] + 16], [h[0] + 1, h[1] + 32], [h[0] - 9, 0 - 0.5], [h[0] - 22, -1.5 + w], [h[0] - 31, -7 + w * 1.5], [h[0] - 34 + w, -15]]
            : [[0, h[1]], [w * 0.8, h[1] + 16], [2, h[1] + 32], [11, -0.5], [21, -2 + w], [26, -8 + w * 1.2], [25 + w, -15]];
        const W = [5.4, 5.2, 4.6, 3.8, 2.8, 1.8, 0.7];
        const Lp = [], Rp = [];
        pts.forEach((p, i) => {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            Lp.push([p[0] - dy / d * W[i], p[1] + dx / d * W[i]]);
            Rp.push([p[0] + dy / d * W[i], p[1] - dx / d * W[i]]);
        });
        g.beginPath();
        g.moveTo(Lp[0][0], Lp[0][1]);
        for (let i = 1; i < pts.length; i++) g.quadraticCurveTo(Lp[i - 1][0], Lp[i - 1][1], (Lp[i - 1][0] + Lp[i][0]) / 2, (Lp[i - 1][1] + Lp[i][1]) / 2);
        g.lineTo(Lp[pts.length - 1][0], Lp[pts.length - 1][1]);
        g.lineTo(Rp[pts.length - 1][0], Rp[pts.length - 1][1]);
        for (let i = pts.length - 1; i > 0; i--) g.quadraticCurveTo(Rp[i][0], Rp[i][1], (Rp[i - 1][0] + Rp[i][0]) / 2, (Rp[i - 1][1] + Rp[i][1]) / 2);
        g.lineTo(Rp[0][0], Rp[0][1]);
        g.closePath();
        ink(g, wash(g, L.tail, h[1], 0, 0.25, -0.3), 0.75, 0.85);
        g.strokeStyle = rgba(shade(L.tail, 0.55), 0.6);
        g.lineWidth = 0.5;
        for (let i = 1; i < pts.length - 1; i++) {
            g.beginPath(); g.arc(pts[i][0], pts[i][1], W[i] * 0.6, 0.3, Math.PI - 0.3); g.stroke();
        }
    }

    function wheels(g, L, P, J, V) {
        const feet = V.side ? [J.legB.a, J.legF.a] : [[-3.4, 0], [3.4, 0]];
        const spin = P.wave * TAU * 2;
        feet.forEach((f, n) => {
            const x = f[0] + (V.side ? 1 : 0), y = (V.side ? f[1] : 0) + 2.4;
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 4; i++) softGlow(g, x + Math.sin(spin + i * 1.7 + n) * 4, y - 2 - i * 1.5, 4.5 - i * 0.6, L.fire, 0.45);
            g.restore();
            g.save();
            g.translate(x, y);
            if (!V.side) g.scale(1, 0.38);
            g.beginPath(); g.arc(0, 0, 4.2, 0, TAU); g.strokeStyle = '#ffcf40'; g.lineWidth = 1; g.stroke();
            for (let i = 0; i < 6; i++) { const a = spin + i * TAU / 6; line(g, [0, 0, Math.cos(a) * 4, Math.sin(a) * 4], '#c9482a', 0.5); }
            g.restore();
        });
    }

    function torsoExtraSide(g, L) {
        const pr = L.props;
        if (pr.keys) {
            g.beginPath(); g.arc(-4.4, -1.8, 1.6, 0, TAU); g.strokeStyle = '#b08a4a'; g.lineWidth = 0.45; g.stroke();
            for (let i = 0; i < 3; i++) { line(g, [-4.4 + i * 0.6 - 0.6, -0.4, -4.8 + i * 0.9 - 0.6, 3.4], '#c9a046', 0.5); line(g, [-4.8 + i * 0.9 - 0.6, 3.4, -4 + i * 0.9 - 0.6, 3.4], '#c9a046', 0.4); }
        }
        if (pr.veins || pr.markings) {
            const vc = pr.veins ? '#ff3b3b' : '#ffd479';
            g.save(); g.globalCompositeOperation = 'lighter';
            line(g, [-2, -16, -0.6, -13, -2.2, -10.4, -0.4, -8], rgba(vc, 0.55), 0.35);
            line(g, [1.6, -15, 2.4, -12.6, 1.2, -10], rgba(vc, 0.45), 0.3);
            g.restore();
        }
        if (pr.kasaya || L.special === 'monk') {
            g.beginPath(); g.moveTo(-4.2, -16.4); g.lineTo(-2.2, -17.6); g.lineTo(4.2, -7.6); g.lineTo(3.8, -5.2); g.closePath();
            ink(g, wash(g, '#b5332b', -17, -5, 0.25, -0.2), 0.5, 0.7);
            line(g, [-2.6, -14.6, 0.6, -15.6], '#e6c97a', 0.4);
            line(g, [0, -11.4, 2.8, -12.4], '#e6c97a', 0.4);
        }
        if (pr.armor) {
            blob(g, 2.2, -12, 2.3, 2.3, wash(g, '#ffd479', -14, -10, 0.5, -0.3), 0.5, 0.8);
            g.beginPath(); g.arc(-0.6, -16.4, 3.6, Math.PI * 0.95, Math.PI * 2.05); g.strokeStyle = '#d9a520'; g.lineWidth = 1.4; g.stroke();
            for (const y of [-9, -7.5]) line(g, [-3.6, y, 3.6, y + 0.2], rgba('#c9a046', 0.8), 0.45);
        }
        if (pr.beads) {
            for (let i = 0; i < 9; i++) {
                const k = i / 8, x = lerp(-0.8, 3.9, k) - Math.sin(k * Math.PI) * 0.6, y = lerp(-17.6, -11.4, k) + Math.sin(k * Math.PI) * 1.2;
                blob(g, x, y, 0.85, 0.85, '#ece4cc', 0.35, 0.7);
            }
        }
        if (pr.leaves || L.special === 'giant') {
            for (let i = 0; i < 6; i++) {
                const x = -4.6 + i * 1.7, y = -17.4 + (i % 2) * 0.8;
                g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1.4, y + 2.4, x + 0.4, y + 4.4); g.quadraticCurveTo(x - 0.9, y + 2.2, x, y); g.closePath();
                ink(g, i % 2 ? '#5a7a3a' : '#7a6a2a', 0.35, 0.6);
            }
        }
        if (pr.gourd) {
            line(g, [-3.6, -5, -4.6, -3], '#6b4a2a', 0.4);
            blob(g, -4.8, -2.4, 1.2, 1.2, wash(g, '#e0a040', -4, -1, 0.4, -0.2), 0.4, 0.7);
            blob(g, -5, 0.6, 1.9, 2.1, wash(g, '#e0a040', -1.5, 2.7, 0.4, -0.3), 0.4, 0.7);
        }
        if (pr.whip) {
            line(g, [3.4, -4, 3.9, 9], '#3a2a1e', 1);
            for (let i = 0; i < 6; i++) line(g, [3.0 + i * 0.08, -2 + i * 2, 4.2 + i * 0.08, -2 + i * 2], '#c9a046', 0.45);
        }
    }

    function torsoExtraFront(g, L, C, back) {
        const pr = L.props, S = C.S, W = C.W;
        if (pr.keys) {
            const x = W[0] - C.ww - 0.6;
            g.beginPath(); g.arc(x, W[1] + 1, 1.6, 0, TAU); g.strokeStyle = '#b08a4a'; g.lineWidth = 0.45; g.stroke();
            for (let i = 0; i < 3; i++) { line(g, [x - 0.6 + i * 0.6, W[1] + 2.4, x - 1 + i * 0.9, W[1] + 6], '#c9a046', 0.5); line(g, [x - 1 + i * 0.9, W[1] + 6, x - 0.2 + i * 0.9, W[1] + 6], '#c9a046', 0.4); }
        }
        if ((pr.veins || pr.markings) && !back) {
            const vc = pr.veins ? '#ff3b3b' : '#ffd479';
            g.save(); g.globalCompositeOperation = 'lighter';
            line(g, [S[0] - 2, S[1] + 1.5, S[0] - 0.8, S[1] + 4, S[0] - 2.4, S[1] + 6.6, S[0] - 1, W[1] - 4], rgba(vc, 0.55), 0.35);
            line(g, [S[0] + 2.4, S[1] + 2, S[0] + 1.4, S[1] + 4.6, S[0] + 2.6, S[1] + 7], rgba(vc, 0.45), 0.3);
            if (pr.markings) { g.beginPath(); g.arc(S[0], S[1] + 6, 2.4, 0, TAU); g.strokeStyle = rgba(vc, 0.5); g.lineWidth = 0.3; g.stroke(); }
            g.restore();
        }
        if ((pr.kasaya || L.special === 'monk') && !back) {
            g.beginPath(); g.moveTo(S[0] - C.sw + 0.4, S[1] + 0.2); g.lineTo(S[0] - C.sw + 2.6, S[1] - 0.6); g.lineTo(W[0] + C.ww, W[1] - 3.2); g.lineTo(W[0] + C.ww - 2.4, W[1] - 3.2); g.closePath();
            ink(g, wash(g, '#b5332b', S[1], W[1], 0.25, -0.2), 0.5, 0.7);
        }
        if (pr.armor && !back) {
            blob(g, S[0], S[1] + 5, 2.4, 2.4, wash(g, '#ffd479', S[1] + 3, S[1] + 7, 0.5, -0.3), 0.5, 0.8);
            for (const s of [-1, 1]) { g.beginPath(); g.arc(S[0] + s * C.sw, S[1] + 1, 2.6, Math.PI, TAU); g.strokeStyle = '#d9a520'; g.lineWidth = 1.3; g.stroke(); }
        }
        if (pr.beads && !back) {
            for (let i = 0; i < 9; i++) {
                const a = Math.PI * (0.15 + 0.7 * i / 8);
                blob(g, S[0] + Math.cos(a) * 4.2, S[1] + Math.sin(a) * 4.6, 0.85, 0.85, '#ece4cc', 0.35, 0.7);
            }
        }
        if (pr.leaves || L.special === 'giant') {
            for (let i = 0; i < 7; i++) {
                const x = S[0] - C.sw + i * C.sw / 3, y = S[1] + (i % 2) * 0.8;
                g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1.4, y + 2.4, x + 0.4, y + 4.2); g.quadraticCurveTo(x - 0.9, y + 2.2, x, y); g.closePath();
                ink(g, i % 2 ? '#5a7a3a' : '#7a6a2a', 0.35, 0.6);
            }
        }
        if (pr.gourd) {
            const x = W[0] + (back ? -C.ww - 1 : C.ww + 1);
            blob(g, x, W[1] + 0.4, 1.2, 1.2, wash(g, '#e0a040', W[1] - 1, W[1] + 2, 0.4, -0.2), 0.4, 0.7);
            blob(g, x, W[1] + 3.4, 1.9, 2.1, wash(g, '#e0a040', W[1] + 1, W[1] + 6, 0.4, -0.3), 0.4, 0.7);
        }
        if (pr.whip && !back) {
            line(g, [W[0] - C.ww, W[1] - 1, W[0] - C.ww - 1.2, W[1] + 12], '#3a2a1e', 1);
            for (let i = 0; i < 6; i++) line(g, [W[0] - C.ww - 0.6 - i * 0.2, W[1] + 1 + i * 2, W[0] - C.ww + 0.6 - i * 0.2, W[1] + 1 + i * 2], '#c9a046', 0.45);
        }
    }

    /* ---------- dáng nghiêng ---------- */
    function backHairSide(g, L, P, J) {
        const hs = L.hairStyle;
        const lift = P.lift * 1.1;
        if (hs === 1 || hs === 6) {
            const r = headPt(J, -3.2, -6.6);
            const len = hs === 1 ? 30 : 24;
            strand(g, r[0], r[1], len, 8, -0.12 - lift, P.hairT * 0.6, 0.22, P.wave, 2.6, 0.6, shade(L.hair, -0.1));
            const r2 = headPt(J, -2, -8.4);
            strand(g, r2[0], r2[1], len - 4, 7, -0.05 - lift, P.hairT * 0.65, 0.28, P.wave + 0.35, 1.5, 0.3, L.hair);
        } else if (hs === 2) {
            const r = headPt(J, -3.4, -11.4);
            strand(g, r[0], r[1], 22, 8, -0.55 - lift, P.hairT * 0.7, 0.3, P.wave, 1.8, 0.4, L.hair);
        } else if ((hs === 0 || hs === 3) && L.dh) {
            const r = headPt(J, -3.4, -6.4);
            strand(g, r[0], r[1], 27, 8, -0.1 - lift, P.hairT * 0.6, 0.22, P.wave, 2.4, 0.5, shade(L.hair, -0.1));
            const r2 = headPt(J, -2.4, -7.6);
            strand(g, r2[0], r2[1], 22, 7, -0.04 - lift, P.hairT * 0.65, 0.28, P.wave + 0.35, 1.3, 0.3, L.hair);
        } else if (hs === 0 || hs === 3) {
            const r = headPt(J, -3.4, -5.4);
            strand(g, r[0], r[1], 10, 4, -0.1 - lift, P.hairT * 0.5, 0.2, P.wave, 0.9, 0.2, L.hair);
        }
        if (L.dh && hs !== 5 && !L.helm) {
            const r = headPt(J, -2.6, -12.6);
            const rc = L.dhRibbon;
            strand(g, r[0], r[1], 17, 7, -0.5 - lift, P.hairT * 0.6 + 0.1, 0.4, P.wave + 0.2, 1.3, 0.7, rc, { lw: 0.2 });
            strand(g, r[0], r[1] + 0.6, 14, 6, -0.3 - lift, P.hairT * 0.55 + 0.08, 0.45, P.wave + 0.55, 1.1, 0.6, shade(rc, -0.2), { lw: 0.2 });
        }
        if (L.race === 'yeu' || L.special === 'monkey') {
            const t = hipPt(J, P, -4, -1);
            yeuTail(g, L, P, t[0], t[1], -0.9, 0.5 * P.hairT + 0.1);
        }
    }

    /* Đồ phẩm cao: viền vàng kép, Thần phẩm thêu mây, Hư Vô rắc sao */
    function richHem(g, L, at) {
        if (L.armorQ >= 2) {
            g.beginPath();
            for (let i = 0; i <= 8; i++) { const q = at(i / 8, 2.2); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
            g.strokeStyle = rgba(L.armorQ >= 3 ? '#f2d27a' : L.trim, 0.85);
            g.lineWidth = 0.6;
            g.stroke();
        }
        if (L.armorQ >= 4 || L.huvo) {
            for (let i = 1; i < 6; i++) {
                const q = at(i / 6, 5);
                if (L.huvo) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(q[0], q[1], 0.45, 0, TAU); g.fill(); }
                else { g.beginPath(); g.arc(q[0] - 0.7, q[1], 0.9, Math.PI, 0); g.arc(q[0] + 0.7, q[1], 0.9, Math.PI, 0); g.strokeStyle = rgba('#f2d27a', 0.75); g.lineWidth = 0.4; g.stroke(); }
            }
        }
    }

    /* Phi kiếm dưới chân, vệt gió và đuôi hào quang khi bay */
    function mountSword(g, L, P, V) {
        const c = (L.weapon === 'sword' || L.weapon === 'huvo') ? L.weaponColor : '#bcd8ee';
        const glowC = L.weapon === 'huvo' ? L.weaponColor : shade(c, 0.3);
        g.save();
        g.translate(0, 2.2);
        if (!V.side) g.scale(0.62, 1);
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = -3; i <= 3; i++) softGlow(g, i * 8, 0, 9, glowC, 0.32);
        g.restore();
        g.translate(-30, 0);
        g.scale(2.05, 1.3);
        (L.weapon === 'huvo' ? WEAPONS.huvo : WEAPONS.sword)(g, c);
        g.restore();
    }

    function windLines(g, P, V, color) {
        g.save();
        g.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
            const k = (P.wave + i * 0.37) % 1;
            const a = (1 - k) * 0.55 * P.wind;
            if (a <= 0.02) continue;
            const y = -60 + i * 11;
            g.strokeStyle = rgba(color, a);
            g.lineWidth = 0.8;
            g.beginPath();
            if (V.side) { const x = -10 - k * 30; g.moveTo(x, y); g.lineTo(x - 10 - (i % 3) * 4, y); }
            else { const x = (i % 2 ? 1 : -1) * (12 + (i % 3) * 3); const yy = y + k * 20; g.moveTo(x, yy); g.lineTo(x, yy + 8); }
            g.stroke();
        }
        g.restore();
    }

    function auraTrail(g, L, P, J, V) {
        const c = L.aura || L.wing || '#cfe6ff';
        g.save();
        g.globalCompositeOperation = 'lighter';
        const root = V.side ? [J.hip[0] - 2, J.hip[1] - 4] : V.P(J.hip[0], J.hip[1], 0);
        for (let i = 0; i < 3; i++) {
            if (V.side) strand(g, root[0], root[1] - i * 5, 34 - i * 6, 8, -1.45, 0.1, 0.3, P.wave + i * 0.3, 2.6 - i * 0.5, 0.2, c, { alpha: 0.4, lw: 0, seed: i });
            else strand(g, root[0] + (i - 1) * 4, root[1] - 6, 26, 7, 0, 0, 0.3, P.wave + i * 0.3, 2.2, 0.2, c, { alpha: 0.35, lw: 0, lat: (i - 1) * 0.6, seed: i });
        }
        softGlow(g, root[0], root[1] - 14, 22, c, 0.22);
        g.restore();
    }

    function sashTails(g, L, P, x, y, base, trail, lat = 0) {
        const bz = breeze(P, L.out);
        trail += bz * 0.32;
        if (lat) lat += bz * 0.5;
        strand(g, x, y, 14, 5, base, trail, 0.3, P.wave, 0.95, 0.45, L.sash, { lat });
        strand(g, x + 0.6, y + 0.4, 11, 4, base + 0.08, trail * 0.9, 0.34, P.wave + 0.3, 0.8, 0.4, shade(L.sash, 0.12), { lat: lat * 1.2 });
    }

    function motifDot(g, L, x, y) {
        if (L.huvo) {
            g.fillStyle = '#ffffff';
            [[x, y], [x - 2, y + 4], [x + 1.4, y + 7]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 0.4, 0, TAU); g.fill(); });
        } else if (L.motif) {
            g.beginPath(); g.arc(x, y, 1.3, 0, TAU);
            g.fillStyle = rgba(L.trim, 0.3); g.fill();
            g.strokeStyle = rgba(L.trim, 0.8); g.lineWidth = 0.4; g.stroke();
        }
    }

    function crownLocal(g, L, x, y) {
        const c = L.crownColor;
        if (L.crown === 'guan') {
            g.beginPath(); g.moveTo(x - 2.2, y + 0.6); g.lineTo(x - 1.6, y - 2.6); g.quadraticCurveTo(x, y - 3.4, x + 1.6, y - 2.6); g.lineTo(x + 2.2, y + 0.6); g.closePath();
            ink(g, wash(g, c, y - 3.4, y + 0.6, 0.4, -0.25), 0.45, 0.8);
            line(g, [x - 4, y - 0.4, x + 4, y - 0.9], '#e6c97a', 0.5);
        } else if (L.crown === 'huvo') {
            const n = [1, 3, 5, 7][clamp(L.crownStage, 0, 3)];
            const tall = [2.6, 3.6, 4.6, 6][clamp(L.crownStage, 0, 3)];
            for (let i = 0; i < n; i++) {
                const px = x + (n > 1 ? -3 + 6 * i / (n - 1) : 0);
                const h = tall * (1 - Math.abs(px - x) / 6);
                g.beginPath(); g.moveTo(px - 0.7, y + 0.5); g.lineTo(px, y - h); g.lineTo(px + 0.7, y + 0.5); g.closePath();
                g.fillStyle = '#1c0b3a'; g.fill(); g.strokeStyle = c; g.lineWidth = 0.35; g.stroke();
            }
            g.beginPath(); g.ellipse(x, y + 0.6, 3.6, 1.1, 0, 0, TAU); g.fillStyle = '#1c0b3a'; g.fill(); g.strokeStyle = c; g.lineWidth = 0.4; g.stroke();
        }
    }

    function crownWorld(g, L, at, pre) {
        const c = L.crownColor;
        if (pre && L.crown === 'wheel') {
            g.save(); g.setLineDash([1.6, 1.6]);
            g.beginPath(); g.arc(at[0], at[1], 9, 0, TAU); g.strokeStyle = rgba(c, 0.85); g.lineWidth = 0.7; g.stroke();
            g.restore();
        }
        if (!pre && L.crown === 'halo') {
            g.beginPath(); g.ellipse(at[0], at[1] - 8.6, 5.2, 1.4, 0, 0, TAU);
            g.strokeStyle = c; g.lineWidth = 0.9; g.stroke();
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, at[0], at[1] - 8.6, 6, c, 0.3); g.restore();
        }
    }

    /* ---------- áo: lớp trong, lớp ngoài, lớp sa bay ---------- */
    /* Gió nhẹ thổi thường trực: vạt áo, tay áo, dải đai luôn bay về một phía, kể cả khi đứng yên */
    function breeze(P, O) {
        return O.flow * (1.1 + 0.4 * Math.sin(P.wave * TAU * 2 + 0.6) + 0.18 * Math.sin(P.wave * TAU * 3 + 1.9));
    }

    function hemPath(g, O, x0, y0, x1, y1, sag, wave) {
        const mid = (x0 + x1) / 2;
        if (O.hem === 'jagged') {
            const n = 7;
            for (let i = 1; i <= n; i++) {
                const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t) + sag * 4 * t * (1 - t);
                const tx = lerp(x0, x1, t - 0.5 / n), ty = lerp(y0, y1, t - 0.5 / n) + sag * 4 * (t - 0.5 / n) * (1 - t + 0.5 / n) + 2.4;
                g.lineTo(tx, ty);
                g.lineTo(x, y);
            }
            return;
        }
        if (O.hem === 'strips') {
            const n = 5;
            for (let i = 0; i < n; i++) {
                const a = i / n, b = (i + 1) / n, xa = lerp(x0, x1, a) + 0.25, xb = lerp(x0, x1, b) - 0.25;
                const ya = lerp(y0, y1, a), yb = lerp(y0, y1, b);
                const dip = 1.8 + Math.sin(wave * TAU + i) * 0.6;
                g.lineTo(xa, ya); g.lineTo(xa + 0.2, ya + dip); g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + dip + 0.8, xb - 0.2, yb + dip); g.lineTo(xb, yb);
            }
            g.lineTo(x1, y1);
            return;
        }
        g.quadraticCurveTo(mid + Math.sin(wave * TAU) * 1.2, (y0 + y1) / 2 + sag * 2, x1, y1);
    }

    function skirtSide(g, L, P, J) {
        const O = L.out;
        const wb = hipPt(J, P, -4.1, -3.4), wf = hipPt(J, P, 3.6, -3.4);
        const F = J.legF, B = J.legB;
        const full = Math.min(L.fem ? -4.2 : -6, Math.max(F.k[1], B.k[1]) + 14);
        const hemY = lerp(wb[1], full, O.len) + (O.len > 1 ? 0 : 0);
        const sw = P.sway * O.flow;
        const flut = Math.sin(P.wave * TAU) * 0.9 * O.flow;
        const spread = O.len < 0.7 ? 0.55 : 1;
        const fx = Math.max(F.k[0] + 4.2 * spread, F.a[0] * 0.75 * spread + 4, J.hip[0] + 7.5 * spread, B.k[0] + 4.2) + sw * 0.3;
        const bz = breeze(P, O);
        const bx = Math.min(B.k[0] - 4.2 * spread, B.a[0] * 0.75 * spread - 4, J.hip[0] - 8.5 * spread, F.k[0] - 4.2) + sw + (O.hem === 'flare' ? -4 : 0) - bz * (O.len < 0.7 ? 3.2 : 4.6);
        if (O.gauze) {
            const gz = mix(L.shawl || L.robe, '#ffffff', 0.45);
            for (let k = 0; k < 3; k++) strand(g, lerp(wb[0], wf[0], 0.2 + k * 0.25), wb[1] + 1, (hemY - wb[1]) * (1.05 + k * 0.08), 7, -0.12 - k * 0.06, (0.5 + P.hairT * 0.4) * O.flow, 0.35, P.wave + k * 0.3, 1.6, 2.6, gz, { alpha: 0.28 * O.gauze, lw: 0, seed: k });
        }
        if (O.coat) {
            g.beginPath();
            g.moveTo(wb[0] - 0.6, wb[1] - 1);
            g.quadraticCurveTo(bx - 3 + sw * 0.7, (wb[1] + hemY) / 2, bx - 3.5 + sw * 1.1 + flut, hemY + 1.8);
            g.lineTo(lerp(bx, fx, 0.45), hemY + 2.4);
            g.lineTo(wb[0] + 3, wb[1]);
            g.closePath();
            paint(g, wash(g, L.coat, wb[1], hemY, 0.15, -0.3), bx - 4, fx, 0.6, 0.75);
        }
        g.beginPath();
        g.moveTo(wf[0] - 0.4, wf[1] + 1);
        g.quadraticCurveTo(fx + 0.6, (wf[1] + hemY) / 2, fx + 0.6, hemY + 1.4);
        g.lineTo(fx - 5, hemY + 2.2);
        g.lineTo(wf[0] - 3, wf[1] + 1);
        g.closePath();
        g.fillStyle = L.inner;
        g.fill();
        g.lineWidth = 0.4; g.strokeStyle = rgba(INK, 0.4); g.stroke();
        g.beginPath();
        g.moveTo(wb[0], wb[1]);
        g.quadraticCurveTo(wb[0] - 4.5 + sw * 0.25, (wb[1] + hemY) / 2, bx, hemY + 0.6);
        hemPath(g, O, bx, hemY + 0.6, fx, hemY - 0.4, 0.8, P.wave);
        g.quadraticCurveTo(fx - 1.2, (wf[1] + hemY) / 2, wf[0], wf[1]);
        g.closePath();
        paint(g, wash(g, O.bare ? L.hide : L.robe, wb[1], hemY + 2, 0.1, -0.36), bx, fx, 0.75, 0.85);
        if (O.hem === 'plain' || O.hem === 'flare') {
            g.beginPath();
            g.moveTo(bx, hemY + 0.6);
            g.quadraticCurveTo((bx + fx) / 2 + Math.sin(P.wave * TAU) * 1.2, hemY + 1.6, fx, hemY - 0.4);
            g.strokeStyle = L.trim; g.lineWidth = 1.3; g.stroke();
            richHem(g, L, (t, off) => [lerp(bx, fx, t), hemY + 0.6 - t + 1.6 * 4 * t * (1 - t) * 0.5 - off]);
        }
        g.strokeStyle = rgba(INK, 0.2);
        g.lineWidth = 0.55;
        for (const k of [0.25, 0.5, 0.75]) {
            const x0 = lerp(wb[0], wf[0], k), x1 = lerp(bx, fx, k);
            g.beginPath();
            g.moveTo(x0, wb[1] + 2);
            g.quadraticCurveTo(lerp(x0, x1, 0.45) - sw * 0.25, (wb[1] + hemY) / 2, x1, hemY);
            g.stroke();
        }
        if (O.dragon) dragonCoil(g, L, lerp(bx, fx, 0.55), hemY - 6, 1);
        if (O.void) starDust(g, [[lerp(bx, fx, 0.3), hemY - 5], [lerp(bx, fx, 0.6), hemY - 9], [lerp(bx, fx, 0.75), hemY - 3]]);
    }

    function skirtFront(g, L, P, J, V, C) {
        const O = L.out;
        const { W, H, ww } = C;
        const width = Math.abs(V.sa) + 0.55 * Math.abs(V.ca);
        const hw = ((L.fem ? 9 : 10) + Math.abs(J.legF.k[0] - J.legB.k[0]) * 0.12) * width * (O.len < 0.7 ? 0.75 : 1) + (O.hem === 'flare' ? 2 : 0);
        const full = Math.min(L.fem ? -4.2 : -6, Math.max(J.legF.k[1], J.legB.k[1]) + 14);
        const hemBase = lerp(W[1], full, O.len);
        const flut = Math.sin(P.wave * TAU) * 0.9 * O.flow;
        const lat = flut + V.ca * P.sway * 0.6 * O.flow + breeze(P, O) * (O.len < 0.7 ? 2 : 3.4);
        const zF = V.Z(J.legF.k[0], 2.4), zB = V.Z(J.legB.k[0], -2.4);
        const left = V.P(0, 0, 2.4)[0] < 0;
        const turn = V.ca * (V.back ? -1 : 1);
        const hR = [H[0] + hw * (1 + 0.18 * turn) + lat * 1.25, hemBase + (left ? zB : zF) * 0.3 - breeze(P, O) * 1.1];
        const hL = [H[0] - hw * (1 - 0.18 * turn) + lat, hemBase + (left ? zF : zB) * 0.3];
        const hM = (hR[1] + hL[1]) / 2;
        if (O.gauze) {
            const gz = mix(L.shawl || L.robe, '#ffffff', 0.45);
            for (let k = 0; k < 4; k++) { const u = k / 3 - 0.5; strand(g, W[0] + u * ww * 2, W[1] + 1, (hM - W[1]) * 1.08, 7, 0, 0, 0.35, P.wave + k * 0.27, 1.4, 2.8, gz, { alpha: 0.26 * O.gauze, lw: 0, lat: u * 1.6 + flut * 0.2, seed: k }); }
        }
        if (O.coat) {
            g.beginPath();
            g.moveTo(W[0] - ww - 1, W[1] - 2);
            g.quadraticCurveTo(H[0] - hw * 1.05, H[1] + 4, hL[0] - 1.6, hL[1] + 1.6);
            g.lineTo(hR[0] + 1.6, hR[1] + 1.6);
            g.quadraticCurveTo(H[0] + hw * 1.05, H[1] + 4, W[0] + ww + 1, W[1] - 2);
            g.closePath();
            paint(g, wash(g, L.coat, W[1], hM, 0.15, -0.3), hL[0] - 2, hR[0] + 2, 0.6, 0.75);
        }
        g.beginPath();
        g.moveTo(W[0] - ww * 0.7, W[1]);
        g.lineTo(hL[0] + 1, hL[1] + 1.4);
        g.quadraticCurveTo(H[0] + lat, hM + 3.6, hR[0] - 1, hR[1] + 1.4);
        g.lineTo(W[0] + ww * 0.7, W[1]);
        g.closePath();
        g.fillStyle = L.inner; g.fill();
        g.beginPath();
        g.moveTo(W[0] - ww, W[1]);
        g.quadraticCurveTo(H[0] - hw * 0.8, H[1] + 4, hL[0], hL[1]);
        hemPath(g, O, hL[0], hL[1], hR[0], hR[1], 1.3, P.wave);
        g.quadraticCurveTo(H[0] + hw * 0.8, H[1] + 4, W[0] + ww, W[1]);
        g.closePath();
        paint(g, wash(g, O.bare ? L.hide : L.robe, W[1], hM + 2, 0.1, -0.36), hL[0], hR[0], 0.75, 0.85);
        if (O.coat) {
            for (const s of [-1, 1]) {
                g.beginPath(); g.moveTo(W[0] + s * ww * 0.3, W[1] - 2); g.quadraticCurveTo(H[0] + s * hw * 0.35, H[1] + 6, H[0] + s * hw * 0.55 + lat, hM + 1.2);
                g.strokeStyle = rgba(shade(L.coat, -0.4), 0.8); g.lineWidth = 0.9; g.stroke();
            }
        }
        const slit = H[0] + turn * hw * 0.35 + lat;
        if (!V.back && O.len >= 0.7) {
            g.beginPath();
            g.moveTo(W[0] + turn * 1.2, W[1] + 1.2);
            g.quadraticCurveTo(slit + 1.4, H[1] + 8, slit + 2.2, hM + 2);
            g.lineTo(slit - 1.2, hM + 2.3);
            g.quadraticCurveTo(slit - 0.6, H[1] + 8, W[0] + turn * 1.2 - 1.4, W[1] + 1.2);
            g.closePath();
            g.fillStyle = shade(L.inner, -0.04); g.fill();
            line(g, [W[0] + turn * 1.2 + 0.6, W[1] + 1.2, slit + 2.2, hM + 2], rgba(L.trim, 0.9), 0.7);
        } else if (V.back) line(g, [W[0], W[1] + 2, H[0] + lat * 0.5, hM + 2], rgba(INK, 0.3), 0.6);
        if (O.hem === 'plain' || O.hem === 'flare') {
            g.beginPath(); g.moveTo(hL[0], hL[1]); g.quadraticCurveTo(H[0] + lat, hM + 2.6, hR[0], hR[1]);
            g.strokeStyle = L.trim; g.lineWidth = 1.3; g.stroke();
            richHem(g, L, (t, off) => [lerp(hL[0], hR[0], t), lerp(hL[1], hR[1], t) + 2.6 * 2 * t * (1 - t) - off]);
        }
        g.strokeStyle = rgba(INK, 0.2); g.lineWidth = 0.55;
        for (const s of [-1, -0.4, 0.4, 1]) {
            g.beginPath(); g.moveTo(W[0] + s * ww * 0.6, W[1] + 2); g.quadraticCurveTo(H[0] + s * hw * 0.45, H[1] + 6, H[0] + s * hw * 0.66 + lat, hM + 1.6); g.stroke();
        }
        if (O.dragon && !V.back) dragonCoil(g, L, H[0] - hw * 0.4, hM - 6, 1);
        if (O.void) starDust(g, [[H[0] - hw * 0.5, hM - 4], [H[0] + hw * 0.3, hM - 8], [H[0] + hw * 0.6, hM - 3]]);
    }

    function dragonCoil(g, L, x, y, k) {
        g.save();
        g.translate(x, y);
        g.scale(k, k);
        g.beginPath();
        g.moveTo(-4, 2); g.bezierCurveTo(-4, -3, 1, -4, 2, -1); g.bezierCurveTo(3, 2, -1, 3, -1, 0); g.quadraticCurveTo(0, -2, 3.6, -2.6);
        g.strokeStyle = rgba('#f2d27a', 0.9); g.lineWidth = 0.6; g.stroke();
        g.beginPath(); g.moveTo(3.6, -2.6); g.lineTo(5, -3.6); g.moveTo(3.6, -2.6); g.lineTo(5.2, -2); g.stroke();
        g.restore();
    }

    function starDust(g, pts) {
        g.fillStyle = '#ffffff';
        pts.forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - 1.1); g.lineTo(x + 0.3, y - 0.3); g.lineTo(x + 1.1, y); g.lineTo(x + 0.3, y + 0.3); g.lineTo(x, y + 1.1); g.lineTo(x - 0.3, y + 0.3); g.lineTo(x - 1.1, y); g.lineTo(x - 0.3, y - 0.3); g.closePath(); g.fill(); });
    }

    function amuletAt(g, L, x, y) {
        const st = L.amulet;
        if (!st) return;
        const c = L.sashQ >= 0 ? L.sash : '#7be4a3';
        if (st === 'necklace') {
            g.beginPath(); g.arc(x, y - 3.4, 2.6, 0.2, Math.PI - 0.2); g.strokeStyle = rgba('#e6c97a', 0.9); g.lineWidth = 0.35; g.stroke();
            for (let i = 0; i < 5; i++) { const a = 0.35 + i * 0.6; g.beginPath(); g.arc(x + Math.cos(a) * 2.6, y - 3.4 + Math.sin(a) * 2.6, 0.38, 0, TAU); g.fillStyle = i === 2 ? c : '#efe8da'; g.fill(); }
        } else if (st === 'talisman') {
            line(g, [x, y - 3, x, y - 1.4], '#a8322a', 0.3);
            g.beginPath(); g.rect(x - 0.9, y - 1.4, 1.8, 3.2); g.fillStyle = '#e8c860'; g.fill(); g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.2; g.stroke();
            line(g, [x, y - 1, x - 0.4, y, x + 0.4, y + 0.6, x, y + 1.4], '#b5332b', 0.25);
        } else {
            line(g, [x - 1.4, y - 3.2, x, y - 0.8, x + 1.4, y - 3.2], rgba('#a8322a', 0.9), 0.3);
            g.beginPath(); g.ellipse(x, y + 0.4, 1, 1.3, 0, 0, TAU);
            g.fillStyle = wash(g, c, y - 1, y + 1.6, 0.45, -0.3); g.fill();
            g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.22; g.stroke();
            line(g, [x, y + 1.7, x, y + 3.4], rgba('#a8322a', 0.9), 0.35);
        }
        if (L.sashQ >= 3) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y + 0.4, 2.6, c, 0.5); g.restore(); }
    }

    function gem(g, x, y, r, c) {
        g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.8, y); g.closePath();
        g.fillStyle = wash(g, c, y - r, y + r, 0.55, -0.3); g.fill();
        g.strokeStyle = rgba('#f2d27a', 0.9); g.lineWidth = 0.25; g.stroke();
    }

    function collarSide(g, L) {
        const O = L.out;
        if (O.collar === 'none') return;
        if (O.collar === 'fur') {
            for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-3.6 + i * 1.4, -17.6 + Math.abs(i - 2.5) * 0.3, 1.5, 0, TAU); g.fillStyle = i % 2 ? L.fur : shade(L.fur, 0.15); g.fill(); }
            return;
        }
        if (O.collar === 'wrap') { g.beginPath(); g.rect(-1.6, -20.4, 3.6, 2.8); paint(g, shade(L.robe, -0.15), 0, 0, 0.4, 0.7); return; }
        if (O.collar === 'round') {
            g.beginPath(); g.moveTo(-3.6, -16.8); g.quadraticCurveTo(-1, -19.4, 2.4, -18); g.strokeStyle = L.trim; g.lineWidth = 1.3; g.stroke();
            return;
        }
        g.beginPath(); g.moveTo(-0.2, -18.4); g.lineTo(2.2, -18.1); g.lineTo(3.9, -10.2); g.lineTo(2.9, -10.6); g.closePath();
        g.fillStyle = L.inner; g.fill();
        g.beginPath(); g.moveTo(2.3, -17.9); g.quadraticCurveTo(3.4, -13, 4.1, -8.5);
        g.strokeStyle = L.trim; g.lineWidth = L.armorQ >= 2 ? 1.5 : 1.2; g.stroke();
        if (L.armorQ >= 2) line(g, [2.9, -17.8, 4.4, -9.6], rgba('#f2d27a', 0.8), 0.35);
        g.beginPath(); g.moveTo(-0.6, -18.2); g.quadraticCurveTo(-2.8, -17.5, -4.2, -15.6);
        g.strokeStyle = rgba(L.trim, 0.8); g.lineWidth = 0.9; g.stroke();
    }

    function torsoSide(g, L, P, J) {
        const O = L.out;
        g.save();
        g.translate(J.hip[0], J.hip[1]);
        g.rotate(P.lean);
        const f = L.fem;
        g.beginPath();
        g.moveTo(-3.9, -1.5);
        g.quadraticCurveTo(-4.9, -9, -4.5, -15.4);
        g.quadraticCurveTo(-3.8, -18.2, -0.8, -18.4);
        g.lineTo(1.8, -18.2);
        g.quadraticCurveTo(f ? 4 : 4.3, -17.2, f ? 4.2 : 4.4, -14.4);
        g.quadraticCurveTo(f ? 5.6 : 4.7, f ? -11.6 : -10, f ? 3.1 : 3.9, f ? -6.6 : -6);
        g.quadraticCurveTo(f ? 3.2 : 3.8, -3, 3.6, -1.5);
        g.closePath();
        paint(g, wash(g, O.bare ? L.skin : L.robe, -18, -2, 0.22, -0.2), -5, 5, 0.75, 0.85);
        if (O.bare) { line(g, [0.6, -16, 1.4, -12.4], rgba(shade(L.skin, -0.4), 0.5), 0.35); line(g, [-1.6, -9, 2.4, -9.4], rgba(shade(L.skin, -0.4), 0.4), 0.3); }
        if (O.plates) {
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
                const x = -3.6 + c * 2 + (r % 2), y = -15.6 + r * 2.4;
                g.beginPath(); g.arc(x, y, 1.1, 0, Math.PI); g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.3; g.stroke();
            }
            g.beginPath(); g.ellipse(2.4, -12, 2, 2.4, 0, 0, TAU); paint(g, wash(g, '#d9b45a', -14.4, -9.6, 0.5, -0.3), 0, 0, 0.4, 0.8);
        }
        if (O.hide) {
            g.beginPath(); g.moveTo(-4.4, -15); g.lineTo(3.8, -13); g.lineTo(3.2, -9.6); g.lineTo(-4, -10.6); g.closePath();
            paint(g, wash(g, L.hide, -15, -9, 0.2, -0.25), 0, 0, 0.45, 0.7);
            for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-1.6 + i * 1.3, -17.4); g.lineTo(-1.2 + i * 1.3, -15.4); g.lineTo(-0.8 + i * 1.3, -17.4); g.fillStyle = '#efe8da'; g.fill(); }
        }
        collarSide(g, L);
        g.beginPath(); g.moveTo(-2.6, -14); g.quadraticCurveTo(-1.2, -9, 0.6, -6.4);
        g.strokeStyle = rgba(INK, 0.22); g.lineWidth = 0.5; g.stroke();
        if (O.dragon) dragonCoil(g, L, 0.6, -12.4, 0.7);
        if (O.kasaya) {
            g.beginPath(); g.moveTo(-4.3, -16.2); g.lineTo(-2, -17.8); g.lineTo(4.3, -7.4); g.lineTo(3.9, -4.8); g.closePath();
            paint(g, wash(g, '#b5332b', -17, -5, 0.25, -0.2), 0, 0, 0.5, 0.7);
            line(g, [-2.6, -14.6, 0.6, -15.6], '#e6c97a', 0.4); line(g, [0, -11.4, 2.8, -12.4], '#e6c97a', 0.4);
        }
        if (O.beads) for (let i = 0; i < 9; i++) { const k = i / 8; g.beginPath(); g.arc(lerp(-3.6, 3.9, k), lerp(-16.8, -6, k), 0.9, 0, TAU); paint(g, wash(g, '#7a4a2a', -18, -5, 0.4, -0.2), 0, 0, 0.25, 0.7); }
        if (O.void) starDust(g, [[-1.6, -14], [1.4, -9.6]]);
        motifDot(g, L, 0.4, -12.5);
        amuletAt(g, L, 3.9, -11.4);
        g.beginPath(); g.moveTo(-4.2, -7); g.lineTo(4, -6.8); g.lineTo(3.8, -3); g.lineTo(-4, -3.2); g.closePath();
        paint(g, wash(g, L.sash, -7, -3, 0.3, -0.2), 0, 0, 0.55, 0.8);
        if (O.belt) for (const x of [-2.6, 0, 2.6]) { g.beginPath(); g.rect(x - 0.8, -6.4, 1.6, 2.8); paint(g, wash(g, '#9ad0b0', -6.4, -3.6, 0.4, -0.2), 0, 0, 0.25, 0.7); }
        g.beginPath(); g.ellipse(3.7, -4.9, 1.3, 1.6, 0, 0, TAU);
        paint(g, shade(L.sash, 0.15), 0, 0, 0.45, 0.7);
        if (L.armorQ >= 3) gem(g, 3.7, -4.9, 0.9, L.gemColor);
        torsoExtraSide(g, L);
        g.restore();
    }

    function torsoFront(g, L, P, C, back) {
        const O = L.out;
        const { S, W, sw, ww, turn } = C;
        const my = (S[1] + W[1]) / 2;
        const bust = L.fem && !back ? 0.6 : 0;
        const swL = sw * (1 - 0.22 * turn), swR = sw * (1 + 0.22 * turn), wwL = ww * (1 - 0.2 * turn), wwR = ww * (1 + 0.2 * turn);
        g.beginPath();
        g.moveTo(S[0] - swL, S[1] + 0.8);
        g.quadraticCurveTo(S[0] - swL + (L.fem ? 1.1 : 0.4) - bust, my, W[0] - wwL, W[1]);
        g.lineTo(W[0] + wwR, W[1]);
        g.quadraticCurveTo(S[0] + swR - (L.fem ? 1.1 : 0.4) + bust, my, S[0] + swR, S[1] + 0.8);
        g.quadraticCurveTo(S[0] + swR * 0.6, S[1] - 1.4, S[0], S[1] - 1.6);
        g.quadraticCurveTo(S[0] - swL * 0.6, S[1] - 1.4, S[0] - swL, S[1] + 0.8);
        g.closePath();
        paint(g, wash(g, O.bare ? L.skin : L.robe, S[1] - 1, W[1], 0.22, -0.2), S[0] - sw, S[0] + sw, 0.75, 0.85);
        if (O.bare && !back) { line(g, [S[0] - 0.2, S[1] + 1.5, S[0], S[1] + 5], rgba(shade(L.skin, -0.4), 0.5), 0.35); for (const s of [-1, 1]) line(g, [S[0] + s * 0.6, S[1] + 4.6, S[0] + s * sw * 0.7, S[1] + 4], rgba(shade(L.skin, -0.4), 0.45), 0.3); }
        if (O.plates) {
            for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) {
                const x = S[0] + c * sw * 0.36 + (r % 2) * 0.8, y = S[1] + 2 + r * 2.4;
                g.beginPath(); g.arc(x, y, 1.1, 0, Math.PI); g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.3; g.stroke();
            }
            if (!back) { g.beginPath(); g.ellipse(S[0] + turn * 1.5, S[1] + 4.8, 2.2, 2.4, 0, 0, TAU); paint(g, wash(g, '#d9b45a', S[1] + 2, S[1] + 7, 0.5, -0.3), 0, 0, 0.4, 0.8); }
        }
        if (O.hide) {
            g.beginPath(); g.moveTo(S[0] - sw, S[1] + 1); g.lineTo(S[0] + sw, S[1] + 1); g.lineTo(S[0] + sw * 0.8, S[1] + 5); g.lineTo(S[0] - sw * 0.8, S[1] + 5); g.closePath();
            paint(g, wash(g, L.hide, S[1], S[1] + 5, 0.2, -0.25), 0, 0, 0.45, 0.7);
            if (!back) for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(S[0] + i * 1.3 - 0.4, S[1] + 0.4); g.lineTo(S[0] + i * 1.3, S[1] + 2.4); g.lineTo(S[0] + i * 1.3 + 0.4, S[1] + 0.4); g.fillStyle = '#efe8da'; g.fill(); }
        }
        if (O.collar === 'none') { }
        else if (O.collar === 'fur') {
            for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(S[0] + i * sw * 0.28, S[1] - 0.4 + Math.abs(i) * 0.3, 1.6, 0, TAU); g.fillStyle = i % 2 ? L.fur : shade(L.fur, 0.15); g.fill(); }
        } else if (O.collar === 'round' || O.collar === 'wrap') {
            g.beginPath(); g.moveTo(S[0] - 2.6, S[1] - 0.6); g.quadraticCurveTo(S[0], S[1] + 1.4, S[0] + 2.6, S[1] - 0.6);
            g.strokeStyle = O.collar === 'wrap' ? shade(L.robe, -0.3) : L.trim; g.lineWidth = 1.3; g.stroke();
        } else if (!back) {
            const cx = S[0] + turn * 1.2;
            g.beginPath(); g.moveTo(cx - 2.2, S[1] - 1); g.lineTo(cx + 2.2, S[1] - 1); g.lineTo(cx + 0.4, S[1] + (O.collar === 'low' ? 5 : 6.4)); g.closePath();
            g.fillStyle = O.collar === 'low' ? L.skin : L.inner; g.fill();
            line(g, [cx - 2.4, S[1] - 0.8, cx + 2.8, W[1] - 3], L.trim, L.armorQ >= 2 ? 1.4 : 1.1);
            if (L.armorQ >= 2) line(g, [cx - 1.8, S[1] - 0.9, cx + 3.3, W[1] - 3.6], rgba('#f2d27a', 0.8), 0.35);
            line(g, [cx + 2.4, S[1] - 0.8, cx + 0.4, S[1] + 6.4], shade(L.trim, -0.18), 0.9);
            motifDot(g, L, cx - 2.6, S[1] + 5);
        } else {
            g.beginPath(); g.moveTo(S[0] - 2.6, S[1] - 0.4); g.quadraticCurveTo(S[0], S[1] + 1, S[0] + 2.6, S[1] - 0.4);
            g.strokeStyle = L.trim; g.lineWidth = 1; g.stroke();
            line(g, [S[0], S[1] + 1, W[0], W[1] - 3], rgba(INK, 0.3), 0.55);
        }
        if (O.kasaya && !back) {
            g.beginPath(); g.moveTo(S[0] - sw + 0.4, S[1] + 0.2); g.lineTo(S[0] - sw + 2.6, S[1] - 0.6); g.lineTo(W[0] + ww, W[1] - 3.2); g.lineTo(W[0] + ww - 2.4, W[1] - 3.2); g.closePath();
            paint(g, wash(g, '#b5332b', S[1], W[1], 0.25, -0.2), 0, 0, 0.5, 0.7);
        }
        if (O.beads && !back) for (let i = 0; i < 9; i++) { const k = i / 8; g.beginPath(); g.arc(lerp(S[0] - sw + 1, W[0] + ww, k), lerp(S[1] + 0.5, W[1] - 2, k), 0.9, 0, TAU); paint(g, wash(g, '#7a4a2a', S[1], W[1], 0.4, -0.2), 0, 0, 0.25, 0.7); }
        if (O.dragon && !back) dragonCoil(g, L, S[0] - turn * 2 - 1.5, S[1] + 5, 0.75);
        if (O.void) starDust(g, [[S[0] - sw * 0.5, S[1] + 4], [S[0] + sw * 0.4, S[1] + 7]]);
        if (!back) amuletAt(g, L, S[0] + turn * 1.2, S[1] + 5.6);
        g.beginPath();
        g.moveTo(W[0] - ww - 0.6, W[1] - 3.4); g.lineTo(W[0] + ww + 0.6, W[1] - 3.4); g.lineTo(W[0] + ww + 0.5, W[1] + 0.4); g.lineTo(W[0] - ww - 0.5, W[1] + 0.4);
        g.closePath();
        paint(g, wash(g, L.sash, W[1] - 3.4, W[1] + 0.4, 0.3, -0.2), 0, 0, 0.55, 0.8);
        if (O.belt && !back) for (const k of [-0.6, 0, 0.6]) { g.beginPath(); g.rect(W[0] + k * ww - 0.8, W[1] - 3, 1.6, 3); paint(g, wash(g, '#9ad0b0', W[1] - 3, W[1], 0.4, -0.2), 0, 0, 0.25, 0.7); }
        const kx = W[0] + (back ? 0 : 1.4 + turn * 1.4);
        g.beginPath(); g.ellipse(kx, W[1] - 1.5, 1.4, 1.5, 0, 0, TAU);
        paint(g, shade(L.sash, 0.15), 0, 0, 0.45, 0.7);
        if (L.armorQ >= 3 && !back) gem(g, kx, W[1] - 1.5, 0.9, L.gemColor);
        if (back) {
            g.beginPath(); g.ellipse(W[0] - 2, W[1] - 1.6, 1.8, 1, -0.3, 0, TAU); g.ellipse(W[0] + 2, W[1] - 1.6, 1.8, 1, 0.3, 0, TAU);
            paint(g, shade(L.sash, 0.1), 0, 0, 0.4, 0.7);
        }
        torsoExtraFront(g, L, C, back);
    }

    /* ---------- đầu: mặt, tóc nhiều lớp, trâm cài ---------- */
    function hairSheen(g, L, cx, cy, r) {
        g.beginPath(); g.arc(cx, cy, r, -2.5, -1.2);
        g.strokeStyle = rgba(shade(L.hair, 0.55), 0.45); g.lineWidth = 0.9; g.stroke();
        g.beginPath(); g.arc(cx, cy, r - 1.4, -2.3, -1.4);
        g.strokeStyle = rgba(shade(L.hair, 0.7), 0.3); g.lineWidth = 0.4; g.stroke();
    }

    function hairLines(g, L, pts) {
        g.strokeStyle = rgba(shade(L.hair, -0.5), 0.55);
        g.lineWidth = 0.25;
        pts.forEach(q => { g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); });
    }

    function hairpin(g, L, x, y, ang, kind) {
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        line(g, [-3.6, 0, 3, 0], '#d9b45a', 0.45);
        g.beginPath(); g.arc(3.2, 0, 0.75, 0, TAU); g.fillStyle = kind === 'jade' ? '#8fd4b0' : '#c9482a'; g.fill();
        if (kind !== 'plain') { line(g, [3.2, 0.7, 3.4, 3.6], rgba('#b5332b', 0.9), 0.3); g.beginPath(); g.arc(3.4, 3.8, 0.35, 0, TAU); g.fillStyle = '#efe8da'; g.fill(); }
        g.restore();
    }

    /* Mắt quốc mạn: to, tròng màu có quầng sáng, hai đốm sáng, mí trên đậm vuốt đuôi */
    function eyeDh(g, L, x, y, s, k, w) {
        const fem = L.fem;
        const len = 1.45 * w, top = 1.35 * k, bot = 0.95 * k;
        g.beginPath();
        g.moveTo(x - s * len, y + 0.25);
        g.bezierCurveTo(x - s * len * 0.5, y - top, x + s * len * 0.6, y - top * 1.05, x + s * len, y - (fem ? 0.55 : 0.35));
        g.quadraticCurveTo(x + s * len * 0.2, y + bot, x - s * len, y + 0.25);
        g.closePath();
        g.fillStyle = '#fdfaf3'; g.fill();
        g.save(); g.clip();
        const ix = x + s * 0.15, iy = y - 0.05, ir = 0.95 * k;
        g.beginPath(); g.ellipse(ix, iy, ir * 0.82, ir, 0, 0, TAU);
        const gr = g.createLinearGradient(0, iy - ir, 0, iy + ir);
        gr.addColorStop(0, shade(L.eyes, -0.55)); gr.addColorStop(0.55, L.eyes); gr.addColorStop(1, shade(L.eyes, 0.55));
        g.fillStyle = gr; g.fill();
        g.beginPath(); g.ellipse(ix, iy - 0.05, ir * 0.4, ir * 0.5, 0, 0, TAU); g.fillStyle = '#0b0a0d'; g.fill();
        g.beginPath(); g.ellipse(x, y - top * 0.55, len, 0.5, 0, 0, TAU); g.fillStyle = 'rgba(20,10,10,.28)'; g.fill();
        g.restore();
        g.beginPath(); g.arc(ix + s * 0.32, iy - 0.42, 0.3, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
        g.beginPath(); g.arc(ix - s * 0.3, iy + 0.45, 0.14, 0, TAU); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
        g.beginPath();
        g.moveTo(x - s * len * 1.02, y + 0.3);
        g.bezierCurveTo(x - s * len * 0.5, y - top * 1.08, x + s * len * 0.6, y - top * 1.12, x + s * (len + (fem ? 0.75 : 0.4)), y - (fem ? 0.95 : 0.55));
        g.strokeStyle = '#120c0c'; g.lineWidth = fem ? 0.5 : 0.42; g.stroke();
        if (fem) line(g, [x + s * len, y - 0.6, x + s * (len + 0.55), y - 0.15], '#120c0c', 0.3);
        g.beginPath(); g.moveTo(x - s * len * 0.4, y + bot * 0.78); g.quadraticCurveTo(x + s * len * 0.3, y + bot * 0.85, x + s * len * 0.8, y + 0.15);
        g.strokeStyle = rgba(shade(L.skin, -0.5), 0.55); g.lineWidth = 0.2; g.stroke();
    }

    function eye(g, L, x, y, s, k, w) {
        if (L.dh) return eyeDh(g, L, x, y, s, k, w);
        const fem = L.fem;
        const len = 1.25 * w, lift = fem ? 0.35 : 0.2;
        g.beginPath();
        g.moveTo(x - s * len, y + 0.1);
        g.quadraticCurveTo(x, y - 0.75 * k, x + s * len, y - lift);
        g.quadraticCurveTo(x, y + 0.55 * k, x - s * len, y + 0.1);
        g.closePath();
        g.fillStyle = '#fbf6ec';
        g.fill();
        g.save();
        g.clip();
        g.beginPath(); g.arc(x + s * 0.1, y - 0.05, 0.62 * k, 0, TAU);
        const ir = g.createRadialGradient(x, y - 0.3, 0.05, x, y, 0.65);
        ir.addColorStop(0, shade(L.eyes, 0.35)); ir.addColorStop(1, shade(L.eyes, -0.4));
        g.fillStyle = ir; g.fill();
        g.beginPath(); g.arc(x + s * 0.1, y - 0.05, 0.28 * k, 0, TAU); g.fillStyle = '#0d0b0b'; g.fill();
        g.restore();
        g.beginPath(); g.arc(x + s * 0.3, y - 0.3, 0.17, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
        g.beginPath();
        g.moveTo(x - s * len, y + 0.1);
        g.quadraticCurveTo(x, y - 0.85 * k, x + s * (len + (fem ? 0.45 : 0.15)), y - lift - (fem ? 0.3 : 0.05));
        g.strokeStyle = rgba(INK, 0.95); g.lineWidth = fem ? 0.42 : 0.38; g.stroke();
        line(g, [x - s * len * 0.6, y + 0.45 * k, x + s * len * 0.7, y + 0.2], rgba(shade(L.skin, -0.45), 0.4), 0.15);
    }

    function faceTurned(g, L, P, turn) {
        const fem = L.fem;
        const t = turn;
        const at = Math.abs(t);
        const ex = 1.75;
        const nearS = t >= 0 ? 1 : -1;
        for (const s of [-1, 1]) {
            const far = s !== nearS && at > 0.2;
            const w = far ? 1 - at * 0.45 : 1;
            eye(g, L, s * ex * (1 - at * 0.25) + t * 1.5, 0.05, s, 1, w);
            const bx = s * ex * (1 - at * 0.25) + t * 1.5;
            g.beginPath(); g.moveTo(bx - s * 0.8 * w, -1.5); g.quadraticCurveTo(bx + s * 0.2 * w, -2.1, bx + s * 1.45 * w, -1.8);
            g.strokeStyle = shade(L.hair, -0.25); g.lineWidth = fem ? 0.26 : 0.36; g.stroke();
        }
        const nx = t * 2.4;
        g.beginPath(); g.moveTo(nx + 0.1 - t * 0.3, 0.4); g.quadraticCurveTo(nx + 0.45 + t * 0.4, 1.9, nx + t * 0.5, 2.5);
        g.strokeStyle = rgba(shade(L.skin, -0.42), 0.5); g.lineWidth = 0.3; g.stroke();
        g.beginPath(); g.ellipse(nx - 0.35 * (t >= 0 ? 1 : -1), 2.4, 0.5, 0.25, 0, 0, TAU); g.fillStyle = rgba(shade(L.skin, -0.3), 0.35); g.fill();
        const mx = t * 2.1;
        const lip = fem ? '#c24a4a' : '#a86458';
        g.beginPath(); g.moveTo(mx - 0.75, 3.55); g.quadraticCurveTo(mx - 0.3, 3.25, mx, 3.42); g.quadraticCurveTo(mx + 0.3, 3.25, mx + 0.75, 3.55);
        g.quadraticCurveTo(mx, 3.75, mx - 0.75, 3.55); g.closePath();
        g.fillStyle = rgba(lip, fem ? 0.95 : 0.6); g.fill();
        if (fem) { g.beginPath(); g.moveTo(mx - 0.55, 3.62); g.quadraticCurveTo(mx, 4.25, mx + 0.55, 3.62); g.closePath(); g.fillStyle = rgba(shade(lip, 0.1), 0.85); g.fill(); }
        line(g, [mx - 0.75, 3.55, mx, 3.62, mx + 0.75, 3.55], rgba(shade(lip, -0.45), 0.8), 0.18);
        g.save(); g.globalAlpha *= fem ? 0.55 : 0.25;
        for (const s of [-1, 1]) softGlow(g, s * 2.5 + t * 1.2, 1.9, 1.7, '#ee8a8a', 0.55);
        g.restore();
    }

    function headTurned(g, L, P, Hd, turn) {
        const hs = L.hairStyle;
        const t = turn, at = Math.abs(t);
        g.save();
        g.translate(Hd[0], Hd[1]);
        const hk = (L.special === 'child' ? 1.22 : 1) * 0.94 * (L.dh ? DH_HEAD : 1);
        g.scale(hk, hk);
        g.beginPath(); g.moveTo(-1.25 + t * 0.4, 3.2); g.lineTo(1.25 + t * 0.4, 3.2); g.lineTo(1.6 + t * 0.2, 9.6); g.lineTo(-1.6 + t * 0.2, 9.6); g.closePath();
        g.fillStyle = wash(g, L.skin, 3, 9.6, -0.05, -0.22); g.fill();
        if (at > 0.2) { const ex = -Math.sign(t) * (4.2 - at * 0.5); g.beginPath(); g.ellipse(ex, 0.6, 0.8, 1.3, 0, 0, TAU); paint(g, shade(L.skin, -0.1), 0, 0, 0.3, 0.5); }
        const jaw = L.fem ? 3.3 : 3.7;
        g.beginPath();
        g.moveTo(-4.1 + t * 0.3, -0.6);
        g.bezierCurveTo(-4.3 + t * 0.3, -7, 4.3 + t * 0.3, -7, 4.1 + t * 0.3, -0.6);
        g.quadraticCurveTo(jaw + t * 0.9, 3.4, t * 1.1, 5.3);
        g.quadraticCurveTo(-jaw + t * 0.9, 3.4, -4.1 + t * 0.3, -0.6);
        g.closePath();
        paint(g, wash(g, L.skin, -6, 5.4, 0.2, -0.1), -4.3, 4.3, 0.45, 0.6, 0.5);
        if (L.out.mask) {
            g.beginPath(); g.moveTo(-4.1 + t * 0.3, 1.2); g.quadraticCurveTo(t, 0.6, 4.1 + t * 0.3, 1.2); g.quadraticCurveTo(jaw + t * 0.9, 3.6, t * 1.1, 5.5); g.quadraticCurveTo(-jaw + t * 0.9, 3.6, -4.1 + t * 0.3, 1.2); g.closePath();
            paint(g, wash(g, shade(L.robe, -0.3), 1, 5.5, 0.1, -0.2), 0, 0, 0.35, 0.7);
            for (const s of [-1, 1]) eye(g, L, s * 1.75 * (1 - at * 0.25) + t * 1.5, 0.05, s, 1, s !== Math.sign(t || 1) && at > 0.2 ? 1 - at * 0.45 : 1);
        } else if (L.special === 'formless') {
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, t, 0.5, 3, '#e8f8ff', 0.5); g.restore();
        } else if (L.special === 'cocoon') {
            for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 1.75 + t * 1.5, -0.1, 1, 0.2, Math.PI - 0.2); g.strokeStyle = rgba(INK, 0.85); g.lineWidth = 0.35; g.stroke(); }
            line(g, [t * 2 - 0.4, 3.6, t * 2 + 0.4, 3.6], '#c26a6a', 0.35);
        } else faceTurned(g, L, P, t);
        if (L.props.veins || L.props.markings) {
            const vc = L.props.veins ? '#ff3b3b' : '#ffd479';
            g.save(); g.globalCompositeOperation = 'lighter';
            line(g, [-3.4 + t, 1.6, -2.4 + t, 3.4, -3 + t, 4.4], rgba(vc, 0.6), 0.25);
            line(g, [3 + t, -2.6, 2.4 + t, -4, 3.2 + t, -5.2], rgba(vc, 0.6), 0.25);
            g.restore();
        }
        if (L.special === 'wraith') for (let i = -2; i <= 2; i++) strand(g, i * 1.4 + t * 0.6, -4.4, 13 + Math.abs(i) * 2, 5, 0, 0, 0.12, P.wave + i * 0.2, 0.7, 0.2, shade(L.hair, -0.1), { lw: 0.15, lat: i * 0.15 });
        if (L.beard === 1) line(g, [-1.4 + t * 2, 3.1, t * 2, 2.8, 1.4 + t * 2, 3.1], L.hair, 0.6);
        if (L.beard === 2) strand(g, t * 1.6, 4.4, 10, 4, 0, 0, 0.12, P.wave, 1.3, 0.2, L.hair);
        if (hs === 5) {
            g.beginPath(); g.arc(-1 + t, -4.2, 1.8, -2.6, -1.2); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.6; g.stroke();
        } else if (!L.out.hood) {
            const o = t * 0.5;
            g.beginPath();
            g.moveTo(-4.6 + o, 1.2);
            g.bezierCurveTo(-5.5 + o, -8.8, 5.5 + o, -8.8, 4.6 + o, 1.2);
            g.quadraticCurveTo(3.9 + o, -2.8, 1.6 + t * 1.6, -4.4);
            g.quadraticCurveTo(0.4 + t * 1.6, -3.2, -0.6 + t * 1.6, -4.5);
            g.quadraticCurveTo(-3.8 + o, -3.4, -4.6 + o, 1.2);
            g.closePath();
            paint(g, wash(g, L.hair, -8, 1, 0.3, -0.25), -5, 5, 0.5, 0.75, 0.6);
            hairLines(g, L, [[-1 + t, -6.4, -3.6 + o, -4.6, -4.2 + o, 0], [1.4 + t, -6.6, 3.8 + o, -4.6, 4.2 + o, 0], [t * 1.6, -7.2, -1.4 + t, -5.6, -2 + t, -4.2]]);
            hairSheen(g, L, o, -2.2, 4.6);
            if (L.dh && hs !== 4) for (const [bx, bl, ba] of [[-2.6, 5.2, 0.28], [-0.6, 6, 0.08], [1.6, 5.4, -0.18], [3.2, 4.2, -0.34]]) {
                g.beginPath(); g.moveTo(bx + o - 1.3, -5.6); g.quadraticCurveTo(bx + o - 0.4, -3, bx + o + Math.sin(ba) * bl * 0.5 + t, -5.6 + bl * 0.42);
                g.quadraticCurveTo(bx + o + 0.4, -3.4, bx + o + 1.4, -5.8); g.closePath(); g.fillStyle = wash(g, L.hair, -6, 0, 0.25, -0.2); g.fill();
            }
            if (hs === 4) {
                g.beginPath(); g.moveTo(-4.4 + o, -3); g.lineTo(-5.6 + o, -5); g.lineTo(-3.4 + o, -5.6); g.lineTo(-2.6 + o, -7.8); g.lineTo(o, -6.6); g.lineTo(2.6 + o, -7.8); g.lineTo(3.4 + o, -5.6); g.lineTo(5.6 + o, -5); g.lineTo(4.4 + o, -3); g.closePath();
                paint(g, L.hair, 0, 0, 0.45, 0.7);
            } else {
                const len = (hs === 1 ? 17 : hs === 6 ? 14 : L.fem ? 11 : 8) * (L.dh ? 1.45 : 1);
                for (const s of [-1, 1]) {
                    const show = !(at > 0.5 && s === Math.sign(t));
                    strand(g, s * 4.1 + o, -1.4, len, 6, 0, 0, 0.16, P.wave + (s > 0 ? 0.4 : 0), 1.15, 0.2, L.hair, { lat: s * 0.25, alpha: show ? 1 : 0.85 });
                    strand(g, s * 3.2 + o + t, -2.6, len * 0.6, 4, 0, 0, 0.2, P.wave + 0.2, 0.5, 0.1, shade(L.hair, 0.1), { lat: s * 0.15, lw: 0.2 });
                }
            }
            if (hs === 0 || hs === 6) {
                g.beginPath(); g.arc(o, -7.6, hs === 0 ? 2.5 : 2.1, 0, TAU); paint(g, wash(g, L.hair, -10, -5, 0.35, -0.2), 0, 0, 0.45, 0.75);
                hairSheen(g, L, o, -7.4, 1.8);
                if (L.fem) hairpin(g, L, -1 + o, -7.6, -0.25, 'jade'); else line(g, [-3.4 + o, -7.9, 3.4 + o, -7.3], '#d9b45a', 0.6);
            } else if (hs === 3) {
                for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3.7 + o, -5.9, 2.1, 0, TAU); paint(g, wash(g, L.hair, -8, -4, 0.35, -0.2), 0, 0, 0.45, 0.75); }
                hairpin(g, L, 3.2 + o, -5.6, -0.7, 'ruby');
            } else if (hs === 2) {
                g.beginPath(); g.arc(o, -7.1, 1.6, 0, TAU); paint(g, L.hair, 0, 0, 0.4, 0.7);
                g.beginPath(); g.rect(-0.9 + o, -9, 1.8, 0.9); g.fillStyle = '#b5332b'; g.fill();
            } else if (L.fem && hs === 1) hairpin(g, L, 3 + o, -4.6, 0.5, 'jade');
        }
        if (L.race === 'yeu') yeuEars(g, L, [[-3 + t * 0.5, -5.4, -1], [3 + t * 0.5, -5.4, 1]]);
        headExtraFront(g, L, P);
        helmFront(g, L, P, t, false);
        crownLocal(g, L, t * 0.5, -6.6);
        g.restore();
    }

    function headBackTurned(g, L, P, Hd, turn) {
        const hs = L.hairStyle;
        const t = turn, at = Math.abs(t);
        g.save();
        g.translate(Hd[0], Hd[1]);
        const hk = (L.special === 'child' ? 1.22 : 1) * 0.94 * (L.dh ? DH_HEAD : 1);
        g.scale(hk, hk);
        g.beginPath(); g.moveTo(-1.4, 3); g.lineTo(1.4, 3); g.lineTo(1.7, 9.6); g.lineTo(-1.7, 9.6); g.closePath();
        g.fillStyle = wash(g, L.skin, 3, 9.6, -0.15, -0.3); g.fill();
        if (at > 0.2) {
            g.beginPath(); g.ellipse(t * 3.4, 0.6, 1.6, 4.2, 0, 0, TAU); paint(g, wash(g, L.skin, -4, 5, 0.1, -0.15), 0, 0, 0.35, 0.55);
        }
        for (const s of [-1, 1]) { if (at > 0.4 && s !== Math.sign(t)) continue; g.beginPath(); g.ellipse(s * 4.3 + t * 0.6, 0.4, 0.8, 1.3, 0, 0, TAU); paint(g, shade(L.skin, -0.1), 0, 0, 0.3, 0.5); }
        if (!L.out.hood) {
            g.beginPath(); g.ellipse(-t * 0.5, -0.6, 4.5, 5.7, 0, 0, TAU);
            paint(g, hs === 5 ? wash(g, L.skin, -6, 5, 0.18, -0.12) : wash(g, L.hair, -6, 5, 0.3, -0.25), -5, 5, 0.5, 0.75, 0.6);
            if (hs !== 5) { hairLines(g, L, [[0, -6, -2.6, -2, -2.4, 4], [1.6, -5.6, 2.8, -1, 2.2, 4.4], [-1.4, -6, -4, -2, -3.8, 2]]); hairSheen(g, L, -t * 0.5, -0.8, 4.4); }
            if (L.dh && (hs === 0 || hs === 3)) {
                strand(g, 0, 1, 28, 9, 0, 0, 0.16, P.wave, 3.8, 0.9, L.hair);
                strand(g, -2.4, 1, 22, 7, 0, 0, 0.2, P.wave + 0.3, 1.4, 0.3, shade(L.hair, 0.08), { lat: -0.25 });
                strand(g, 2.4, 1, 22, 7, 0, 0, 0.2, P.wave + 0.6, 1.4, 0.3, shade(L.hair, 0.08), { lat: 0.25 });
            }
            if (hs === 1 || hs === 6) {
                strand(g, 0, 1, hs === 1 ? 33 : 27, 9, 0, 0, 0.16, P.wave, hs === 1 ? 4.4 : 3.6, 1.1, L.hair);
                strand(g, -2.6, 1, hs === 1 ? 27 : 21, 7, 0, 0, 0.2, P.wave + 0.3, 1.5, 0.3, shade(L.hair, 0.08), { lat: -0.25 });
                strand(g, 2.6, 1, hs === 1 ? 27 : 21, 7, 0, 0, 0.2, P.wave + 0.6, 1.5, 0.3, shade(L.hair, 0.08), { lat: 0.25 });
                hairLines(g, L, [[0, 4, -0.6, 14, 0.4, 24], [1.2, 4, 1.8, 12, 1.2, 20]]);
            } else if (hs === 2) {
                g.beginPath(); g.rect(-0.9, -6.4, 1.8, 1); g.fillStyle = '#b5332b'; g.fill();
                strand(g, 0, -5.6, 25, 8, 0, 0, 0.25, P.wave, 1.9, 0.4, L.hair);
            } else if (hs === 4) {
                g.beginPath(); g.moveTo(-4.4, -2); g.lineTo(-5.4, -5); g.lineTo(-2.6, -6); g.lineTo(0, -8); g.lineTo(2.6, -6); g.lineTo(5.4, -5); g.lineTo(4.4, -2); g.closePath();
                paint(g, L.hair, 0, 0, 0.45, 0.7);
            }
            if (hs === 0 || hs === 6) {
                g.beginPath(); g.arc(0, -6.8, hs === 0 ? 2.5 : 2.1, 0, TAU); paint(g, wash(g, L.hair, -9, -4, 0.35, -0.2), 0, 0, 0.45, 0.75);
                if (L.fem) hairpin(g, L, -1, -6.8, 0.2, 'jade'); else line(g, [-3.4, -7.4, 3.4, -6.8], '#d9b45a', 0.6);
            } else if (hs === 3) {
                for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3.7, -5.4, 2.1, 0, TAU); paint(g, L.hair, 0, 0, 0.45, 0.75); }
            }
        }
        if (L.race === 'yeu') yeuEars(g, L, [[-3, -5, -1], [3, -5, 1]]);
        headExtraBack(g, L, P);
        helmFront(g, L, P, -t, true);
        crownLocal(g, L, 0, -6.4);
        g.restore();
    }

    /* Mũ, nón, mũ trùm, mũ giáp: vẽ trong hệ tọa độ đầu nhìn chính diện */
    function helmFront(g, L, P, t, back) {
        const st = L.helm;
        if (!st) return;
        const c = L.crownColor;
        const o = t * 0.5;
        if (st === 'hood') {
            g.beginPath();
            g.moveTo(-5.4 + o, 5); g.bezierCurveTo(-6.6 + o, -10, 6.6 + o, -10, 5.4 + o, 5);
            if (!back) { g.quadraticCurveTo(4.4 + o, -0.5, t * 1.2, -2.6); g.quadraticCurveTo(-4.4 + o, -0.5, -5.4 + o, 5); }
            g.closePath();
            paint(g, wash(g, L.hoodColor, -9, 5, 0.18, -0.3), -6, 6, 0.55, 0.85);
            line(g, [-4.8 + o, 3.6, -4 + o, -2, t * 1.2, -2.6, 4 + o, -2, 4.8 + o, 3.6], rgba(shade(L.hoodColor, 0.3), 0.6), 0.35);
        } else if (st === 'straw') {
            const straw = '#c9a86a';
            if (!back) line(g, [-4.4 + o, -4.6, -3.4 + t, 3.4, 3.4 + t, 3.4, 4.4 + o, -4.6], rgba('#5a4026', 0.7), 0.3);
            g.beginPath(); g.moveTo(-11 + o, -3.6); g.quadraticCurveTo(-5 + o, -6.4, o * 1.4, -12.2); g.quadraticCurveTo(5 + o, -6.4, 11 + o, -3.6);
            g.quadraticCurveTo(o, -1.4, -11 + o, -3.6); g.closePath();
            paint(g, wash(g, straw, -12, -2, 0.3, -0.3), -10, 10, 0.55, 0.85);
            g.strokeStyle = rgba('#7a5a30', 0.45); g.lineWidth = 0.25;
            for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(o * 1.4, -11.6); g.lineTo(i * 2.5 + o, -2.6 - Math.abs(i) * 0.2); g.stroke(); }
            line(g, [-10.6 + o, -3.5, -5 + o, -2.5, 5 + o, -2.5, 10.6 + o, -3.5], rgba('#6a4a28', 0.6), 0.4);
        } else if (st === 'veil') {
            g.beginPath(); g.ellipse(o, -5.2, 9.6, 2.3, 0, 0, TAU); paint(g, wash(g, '#c8b48a', -7.5, -3, 0.3, -0.3), -9, 9, 0.5, 0.8);
            g.beginPath(); g.moveTo(-3 + o, -5.4); g.quadraticCurveTo(o, -10.4, 3 + o, -5.4); g.closePath(); paint(g, wash(g, '#c8b48a', -10, -5, 0.35, -0.2), 0, 0, 0.45, 0.8);
            const flut = Math.sin(P.wave * TAU) * 0.6;
            g.beginPath(); g.moveTo(-9.2 + o, -5); g.quadraticCurveTo(-9.8 + o + flut, 4, -8.4 + o, 9); g.lineTo(8.4 + o, 9); g.quadraticCurveTo(9.8 + o - flut, 4, 9.2 + o, -5); g.closePath();
            g.fillStyle = rgba('#f4f0e8', 0.28); g.fill(); g.strokeStyle = rgba('#ffffff', 0.4); g.lineWidth = 0.25; g.stroke();
        } else if (st === 'crown') {
            g.beginPath(); g.moveTo(-3.6 + o, -5.4); g.lineTo(-4 + o, -8.6); g.lineTo(-2 + o, -7.2); g.lineTo(o, -10); g.lineTo(2 + o, -7.2); g.lineTo(4 + o, -8.6); g.lineTo(3.6 + o, -5.4); g.closePath();
            paint(g, wash(g, c, -10, -5, 0.5, -0.3), 0, 0, 0.45, 0.85);
            gem(g, o, -7.2, 0.9, L.gemColor);
            for (const s of [-1, 1]) { line(g, [s * 4 + o, -6, s * 5 + o, -1.6], rgba('#e6c97a', 0.9), 0.3); g.beginPath(); g.arc(s * 5 + o, -1.3, 0.4, 0, TAU); g.fillStyle = '#efe8da'; g.fill(); }
        } else if (st === 'phoenix') {
            g.save(); g.translate(2.4 + o, -7); g.rotate(-0.5);
            g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(0, -3.2, 3.6, -2.4); g.quadraticCurveTo(2, -1, 4.6, 0.4); g.quadraticCurveTo(1, 0.8, -2, 0); g.closePath();
            paint(g, wash(g, c, -3, 1, 0.5, -0.2), 0, 0, 0.35, 0.8);
            g.restore();
            for (let i = 0; i < 3; i++) { line(g, [4.2 + o, -6.4, 4.4 + o + i * 0.5, -3 + i * 1.2], rgba('#e6c97a', 0.85), 0.22); g.beginPath(); g.arc(4.4 + o + i * 0.5, -2.8 + i * 1.2, 0.35, 0, TAU); g.fillStyle = i === 1 ? '#c9482a' : '#efe8da'; g.fill(); }
        } else if (st === 'warhelm') {
            g.beginPath(); g.moveTo(-4.9 + o, -0.6); g.bezierCurveTo(-5.4 + o, -9.4, 5.4 + o, -9.4, 4.9 + o, -0.6); g.lineTo(4.2 + o, -2.6); g.lineTo(-4.2 + o, -2.6); g.closePath();
            paint(g, wash(g, '#9aa6b4', -9, -1, 0.45, -0.35), -5, 5, 0.55, 0.85);
            line(g, [-4.6 + o, -2.6, 4.6 + o, -2.6], '#d9b45a', 0.7);
            if (!back) line(g, [t * 1.4, -2.6, t * 1.4, 1.2], '#9aa6b4', 0.8);
            strand(g, o, -8, 9, 5, Math.PI + 0.4, 0, 0.3, P.wave, 1.2, 0.3, '#c23a3a', { lw: 0.25 });
        } else if (st === 'mask' && !back) {
            g.beginPath(); g.moveTo(-4.3 + o, -3.4); g.quadraticCurveTo(o, -5.6, 4.3 + o, -3.4); g.lineTo(3.9 + t * 0.9, 1.6); g.quadraticCurveTo(t * 1.1, 5.6, -3.9 + t * 0.9, 1.6); g.closePath();
            paint(g, wash(g, '#8a867a', -5, 5, 0.3, -0.3), -4, 4, 0.55, 0.85);
            for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2.6 + t * 1.5 - 1, 0); g.lineTo(s * 2.6 + t * 1.5 + 1, -0.4); g.lineTo(s * 2.6 + t * 1.5, 0.6); g.closePath(); g.fillStyle = '#0d0b0b'; g.fill(); }
            g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) softGlow(g, s * 2.6 + t * 1.5, 0, 1.6, '#9fe0c8', 0.7); g.restore();
            line(g, [t, -3.6, t * 1.2, 4], rgba(INK, 0.35), 0.3);
            line(g, [-4.6 + o, -3.8, -3 + o, -6.8, 3 + o, -6.8, 4.6 + o, -3.8], '#6a665c', 1.2);
        } else if (st === 'guan') {
            crownLocalStyle(g, c, o, -6.6);
        }
    }

    function crownLocalStyle(g, c, x, y) {
        g.beginPath(); g.moveTo(x - 2.2, y + 0.6); g.lineTo(x - 1.6, y - 2.6); g.quadraticCurveTo(x, y - 3.4, x + 1.6, y - 2.6); g.lineTo(x + 2.2, y + 0.6); g.closePath();
        paint(g, wash(g, c, y - 3.4, y + 0.6, 0.4, -0.25), 0, 0, 0.45, 0.8);
        line(g, [x - 4, y - 0.4, x + 4, y - 0.9], '#e6c97a', 0.5);
    }

    function helmSide(g, L, P) {
        const st = L.helm;
        if (!st) return;
        const c = L.crownColor;
        if (st === 'hood') {
            g.beginPath(); g.moveTo(4.6, -4.4); g.bezierCurveTo(5.6, -15, -6.6, -15.4, -5.2, -4.4); g.quadraticCurveTo(-5, 0.6, -2.6, 1.4); g.lineTo(-0.4, -1.6); g.quadraticCurveTo(1.6, -6.6, 4.6, -4.4); g.closePath();
            paint(g, wash(g, L.hoodColor, -14, 1, 0.18, -0.3), -6, 5, 0.55, 0.85);
        } else if (st === 'straw') {
            const straw = '#c9a86a';
            line(g, [-1.4, -11.6, 0.6, -3.4, 2.4, -1.8], rgba('#5a4026', 0.7), 0.3);
            g.beginPath(); g.moveTo(-10.6, -10.4); g.quadraticCurveTo(-4.6, -13.4, 0.6, -19); g.quadraticCurveTo(5.6, -13.8, 11, -11.6);
            g.quadraticCurveTo(0.2, -9, -10.6, -10.4); g.closePath();
            paint(g, wash(g, straw, -19, -9, 0.3, -0.3), -10, 10, 0.55, 0.85);
            g.strokeStyle = rgba('#7a5a30', 0.45); g.lineWidth = 0.25;
            for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(0.6, -18.4); g.lineTo(i * 2.5 + 0.2, -10.3 - i * 0.12); g.stroke(); }
        } else if (st === 'veil') {
            g.beginPath(); g.ellipse(0, -12.6, 9.4, 1.9, -0.06, 0, TAU); paint(g, wash(g, '#c8b48a', -14.4, -10.8, 0.3, -0.3), -9, 9, 0.5, 0.8);
            g.beginPath(); g.moveTo(-3, -12.6); g.quadraticCurveTo(0, -17.4, 3, -12.6); g.closePath(); paint(g, wash(g, '#c8b48a', -17, -12, 0.35, -0.2), 0, 0, 0.45, 0.8);
            const flut = Math.sin(P.wave * TAU) * 0.7 - P.hairT * 1.5;
            g.beginPath(); g.moveTo(-9, -12.4); g.quadraticCurveTo(-9.6 + flut, -4, -8.6 + flut, 1.6); g.lineTo(8.6, 1.6); g.quadraticCurveTo(9.4, -4, 9, -12.4); g.closePath();
            g.fillStyle = rgba('#f4f0e8', 0.26); g.fill(); g.strokeStyle = rgba('#ffffff', 0.4); g.lineWidth = 0.25; g.stroke();
        } else if (st === 'crown') {
            g.beginPath(); g.moveTo(-3.2, -12.2); g.lineTo(-3.4, -15.4); g.lineTo(-1.4, -14); g.lineTo(0.4, -16.8); g.lineTo(1.8, -14); g.lineTo(3.4, -15.2); g.lineTo(3.2, -12); g.closePath();
            paint(g, wash(g, c, -17, -12, 0.5, -0.3), 0, 0, 0.45, 0.85);
            gem(g, 0.4, -14, 0.8, L.gemColor);
        } else if (st === 'phoenix') {
            g.save(); g.translate(-1.6, -13.4); g.rotate(-0.9);
            g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(0, -3.2, 3.6, -2.4); g.quadraticCurveTo(2, -1, 4.6, 0.4); g.quadraticCurveTo(1, 0.8, -2, 0); g.closePath();
            paint(g, wash(g, c, -3, 1, 0.5, -0.2), 0, 0, 0.35, 0.8);
            g.restore();
            for (let i = 0; i < 3; i++) { line(g, [-3.6, -12.6, -4 - i * 0.4, -9.6 + i * 1.1], rgba('#e6c97a', 0.85), 0.22); g.beginPath(); g.arc(-4 - i * 0.4, -9.4 + i * 1.1, 0.35, 0, TAU); g.fillStyle = i === 1 ? '#c9482a' : '#efe8da'; g.fill(); }
        } else if (st === 'warhelm') {
            g.beginPath(); g.moveTo(5, -7.6); g.bezierCurveTo(5.2, -16.4, -5.4, -16, -5, -6); g.lineTo(-4.4, -3); g.lineTo(-2, -4); g.lineTo(-1.6, -9.4); g.lineTo(4.4, -9); g.closePath();
            paint(g, wash(g, '#9aa6b4', -16, -3, 0.45, -0.35), -5, 5, 0.55, 0.85);
            line(g, [-4.8, -9.4, 5, -9], '#d9b45a', 0.7);
            strand(g, 0, -15, 10, 5, Math.PI + 1.1, 0.3 * P.hairT, 0.3, P.wave, 1.2, 0.3, '#c23a3a', { lw: 0.25 });
        } else if (st === 'mask') {
            g.beginPath(); g.moveTo(1, -10.6); g.lineTo(5.4, -9.6); g.lineTo(5.6, -5.4); g.lineTo(4.8, -2); g.lineTo(1.6, -1.4); g.closePath();
            paint(g, wash(g, '#8a867a', -11, -1, 0.3, -0.3), 0, 0, 0.55, 0.85);
            g.beginPath(); g.moveTo(3, -7.8); g.lineTo(4.8, -7.9); g.lineTo(4, -7); g.closePath(); g.fillStyle = '#0d0b0b'; g.fill();
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 4, -7.6, 1.6, '#9fe0c8', 0.7); g.restore();
            line(g, [-4.4, -10, 0, -13.6, 4.8, -10.6], '#6a665c', 1.2);
        } else if (st === 'guan') crownLocalStyle(g, c, -0.2, -13.2);
    }

    function headSide(g, L, P, J) {
        const hs = L.hairStyle;
        g.save();
        g.translate(J.neck[0], J.neck[1]);
        g.rotate(J.ht);
        const hk = (L.special === 'child' ? 1.22 : 1) * 0.94 * (L.dh ? DH_HEAD : 1);
        g.scale(hk, hk);
        g.beginPath(); g.moveTo(-1.3, 2.2); g.lineTo(-1, -3.6); g.lineTo(1.4, -3.4); g.lineTo(1.8, 2.2); g.closePath();
        g.fillStyle = wash(g, L.skin, -3.6, 2.2, -0.05, -0.25); g.fill();
        g.beginPath();
        g.moveTo(-3.6, -7.5);
        g.bezierCurveTo(-3.8, -12.6, 4.4, -13.6, 4.6, -8.6);
        g.quadraticCurveTo(4.8, -7.2, 5.4, -6.2);
        g.quadraticCurveTo(5.2, -5.7, 4.8, -5.6);
        g.quadraticCurveTo(4.85, -4.9, 4.5, -4.5);
        g.quadraticCurveTo(4.7, -4.1, 4.3, -3.6);
        g.quadraticCurveTo(L.fem ? 3 : 3.4, L.fem ? -1.9 : -1.6, 0.9, -1.9);
        g.quadraticCurveTo(-3.4, -2.8, -3.6, -7.5);
        g.closePath();
        paint(g, wash(g, L.skin, -12, -2, 0.2, -0.1), -3.6, 5.4, 0.45, 0.6, 0.5);
        g.save(); g.globalAlpha *= L.fem ? 0.55 : 0.25; softGlow(g, 2.6, -5.4, 1.9, '#ee8a8a', 0.55); g.restore();
        g.beginPath(); g.ellipse(-0.4, -7, 0.85, 1.35, 0, 0, TAU); paint(g, shade(L.skin, -0.1), 0, 0, 0.3, 0.5);
        if (L.out.mask) {
            g.beginPath(); g.moveTo(5.5, -6.2); g.quadraticCurveTo(5, -3, 0.9, -1.9); g.quadraticCurveTo(-1, -2.4, -0.6, -5.4); g.lineTo(4.6, -6.6); g.closePath();
            paint(g, wash(g, shade(L.robe, -0.3), -7, -2, 0.1, -0.2), 0, 0, 0.35, 0.7);
        }
        if (L.dh) {
            g.beginPath(); g.moveTo(2.3, -7.2); g.quadraticCurveTo(3, -8.9, 4.5, -8.3); g.quadraticCurveTo(4.3, -6.6, 2.3, -7.2); g.closePath(); g.fillStyle = '#fdfaf3'; g.fill();
            g.save(); g.clip();
            g.beginPath(); g.ellipse(3.8, -7.55, 0.62, 0.95, 0, 0, TAU);
            const gr = g.createLinearGradient(0, -8.5, 0, -6.6); gr.addColorStop(0, shade(L.eyes, -0.55)); gr.addColorStop(1, shade(L.eyes, 0.5));
            g.fillStyle = gr; g.fill();
            g.beginPath(); g.ellipse(3.9, -7.6, 0.3, 0.48, 0, 0, TAU); g.fillStyle = '#0b0a0d'; g.fill();
            g.restore();
            g.beginPath(); g.arc(4.05, -7.95, 0.22, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
            g.beginPath(); g.moveTo(2.2, -7.15); g.quadraticCurveTo(2.9, -9.1, L.fem ? 5 : 4.7, L.fem ? -8.7 : -8.4);
            g.strokeStyle = '#120c0c'; g.lineWidth = L.fem ? 0.6 : 0.52; g.stroke();
        } else {
            g.beginPath(); g.moveTo(2.6, -7.5); g.quadraticCurveTo(3.4, -8.1, 4.35, -7.85); g.quadraticCurveTo(3.5, -7, 2.6, -7.5); g.closePath(); g.fillStyle = '#fbf6ec'; g.fill();
            g.beginPath(); g.arc(3.75, -7.6, 0.45, 0, TAU); g.fillStyle = L.eyes; g.fill();
            g.beginPath(); g.arc(3.85, -7.75, 0.14, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
            g.beginPath(); g.moveTo(2.5, -7.55); g.quadraticCurveTo(3.4, -8.3, L.fem ? 4.7 : 4.45, L.fem ? -8.15 : -7.95);
            g.strokeStyle = rgba(INK, 0.95); g.lineWidth = L.fem ? 0.42 : 0.38; g.stroke();
        }
        g.beginPath(); g.moveTo(2.3, -9.3); g.quadraticCurveTo(3.4, -9.95, 4.55, -9.45); g.strokeStyle = shade(L.hair, -0.25); g.lineWidth = L.fem ? 0.32 : 0.5; g.stroke();
        if (!L.out.mask) {
            const lip = L.fem ? '#c24a4a' : '#a86458';
            g.beginPath(); g.moveTo(4.05, -4.75); g.quadraticCurveTo(4.5, -4.95, 4.75, -4.6); g.quadraticCurveTo(4.4, -4.3, 4.05, -4.75); g.closePath(); g.fillStyle = rgba(lip, L.fem ? 0.95 : 0.6); g.fill();
        }
        if (L.beard === 1) line(g, [4, -5.1, 4.6, -5.3, 5.1, -4.8], L.hair, 0.55);
        if (L.beard === 2) strand(g, 3.6, -3, 10, 4, 0.05, 0.2 * P.hairT, 0.15, P.wave, 1.1, 0.2, L.hair);
        if (L.special === 'wraith') for (let i = 0; i < 3; i++) strand(g, 3.2 + i * 0.8, -10.4, 14, 5, 0.12, 0.2 * P.hairT, 0.15, P.wave + i * 0.25, 0.8, 0.2, shade(L.hair, -0.1), { lw: 0.15 });
        if (hs === 5) {
            g.beginPath(); g.arc(0.6, -10.4, 1.8, -2.4, -1); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.6; g.stroke();
        } else if (!L.out.hood) {
            g.beginPath();
            g.moveTo(4.9, -8.9);
            g.bezierCurveTo(4.8, -14.4, -4.6, -14.4, -4.3, -7.2);
            g.quadraticCurveTo(-4.1, -3.4, -2.2, -2.2);
            g.lineTo(-1.2, -5.2);
            g.quadraticCurveTo(-0.4, -7.6, 0.6, -8.6);
            g.quadraticCurveTo(2.6, -10.6, 4.9, -8.9);
            g.closePath();
            paint(g, wash(g, L.hair, -13.5, -3, 0.3, -0.25), -4.4, 5, 0.5, 0.75, 0.6);
            hairLines(g, L, [[3.6, -11.6, 0, -12.6, -3.4, -9], [2.6, -10, -0.6, -10.8, -3, -6], [-1.4, -12.4, -3.6, -10, -3.6, -5]]);
            hairSheen(g, L, 0.2, -8.2, 4.6);
            if (hs === 4) {
                g.beginPath();
                g.moveTo(-3.8, -10); g.lineTo(-5.6, -11.6); g.lineTo(-3, -12.4); g.lineTo(-3.4, -14.6); g.lineTo(-0.8, -13.6); g.lineTo(0.6, -15.4); g.lineTo(1.6, -13.2); g.lineTo(3.8, -13.4); g.lineTo(3.4, -11.4);
                g.closePath(); paint(g, L.hair, 0, 0, 0.45, 0.7);
            } else {
                strand(g, 3.6, -9.6, 6, 3, 0.2, 0.15 * P.hairT, 0.12, P.wave, 0.75, 0.15, L.hair);
                strand(g, 0.4, -8.4, hs === 1 ? 14 : L.fem ? 11 : 9, 4, 0.08, 0.35 * P.hairT, 0.2, P.wave + 0.2, 0.95, 0.2, L.hair);
                strand(g, 1.4, -9.2, 7, 3, 0.15, 0.3 * P.hairT, 0.2, P.wave + 0.5, 0.4, 0.1, shade(L.hair, 0.12), { lw: 0.15 });
            }
            if (hs === 0 || hs === 6) {
                g.beginPath(); g.arc(-1.2, -13.6, hs === 0 ? 2.4 : 2, 0, TAU); paint(g, wash(g, L.hair, -16, -11, 0.35, -0.2), 0, 0, 0.45, 0.75);
                hairSheen(g, L, -1.2, -13.4, 1.7);
                if (L.fem) hairpin(g, L, -1.4, -13.8, -0.2, 'jade'); else line(g, [-3.9, -14.3, 1.9, -13.3], '#d9b45a', 0.6);
            } else if (hs === 3) {
                g.beginPath(); g.arc(-2.8, -12.4, 2.05, 0, TAU); paint(g, L.hair, 0, 0, 0.45, 0.75);
                g.beginPath(); g.arc(1.6, -13.6, 2.05, 0, TAU); paint(g, L.hair, 0, 0, 0.45, 0.75);
                hairpin(g, L, -1, -13.4, -0.4, 'ruby');
            } else if (hs === 2) {
                g.beginPath(); g.rect(-3.9, -12.4, 1.4, 1.9); g.fillStyle = '#b5332b'; g.fill();
            } else if (L.fem && hs === 1) hairpin(g, L, -1.6, -11.6, 0.4, 'jade');
        }
        if (L.race === 'yeu') yeuEars(g, L, [[-1.6, -12.4, -1], [1.4, -12.8, 1]]);
        headExtraSide(g, L, P);
        helmSide(g, L, P);
        crownLocal(g, L, -0.2, -13.2);
        g.restore();
    }

    function haloDraw(g, L, at, P) {
        const R = L.ring;
        if (!R || P.noHalo) return;
        /* Vòng cảnh giới sau lưng: đủ số vòng theo cảnh giới (tối đa 5 nét), vẽ vào mọi thế trừ lúc chết */
        const c = R.edge || R.color;
        const list = R.radii.length > 5 ? [0, 1, 2, 3, 4].map(i => R.radii[Math.round(i * (R.radii.length - 1) / 4)]) : R.radii;
        const outer = list[list.length - 1] * 0.4;
        g.save();
        g.globalCompositeOperation = 'lighter';
        softGlow(g, at[0], at[1], outer + 2, c, R.realm === 0 ? 0.12 : 0.22);
        g.restore();
        g.save();
        g.globalAlpha *= R.realm === 0 ? 0.55 : 0.8;
        list.forEach((r0, i) => {
            const r = r0 * 0.4;
            g.beginPath(); g.arc(at[0], at[1], r, 0, TAU);
            g.strokeStyle = R.color; g.lineWidth = i === list.length - 1 ? 0.9 : 0.7; g.stroke();
            if (R.edge) { g.beginPath(); g.arc(at[0], at[1], r + 0.6, 0, TAU); g.strokeStyle = R.edge; g.lineWidth = 0.3; g.stroke(); }
        });
        g.restore();
        if (R.realm >= 9) for (let i = 0; i < 3; i++) {
            const a = P.wave * TAU + i * TAU / 3;
            g.beginPath(); g.arc(at[0] + Math.cos(a) * (outer + 0.8), at[1] + Math.sin(a) * (outer + 0.8), 0.5, 0, TAU); g.fillStyle = rgba(c, 0.8); g.fill();
        }
    }

    function paintSide(g, L, P, J) {
        const V = SIDE;
        const aB = armPts(J.armB, V, -1, L), aF = armPts(J.armF, V, 1, L);
        if (P.trail) auraTrail(g, L, P, J, V);
        if (P.wind) windLines(g, P, V, '#e8f6ff');
        propsBack(g, L, P, J, V);
        if (L.wing) wingShape(g, J.sh[0] - 2, J.sh[1] + 1, -1, Math.sin(P.wave * TAU), L.wing);
        if (L.ring) haloDraw(g, L, [J.head[0] - 0.6, J.head[1] - 1], P);
        backHairSide(g, L, P, J);
        crownWorld(g, L, J.head, true);
        if (L.shawl) shawlBack(g, L, P, J, V, aB, aF);
        ribbonsBack(g, L, P, J, V);
        armDraw(g, L, P, J.armB, true, V, -1);
        if (L.snake) snakeTail(g, L, P, J, V);
        else if (!P.float) {
            legDraw(g, L, J.legB, true, V, -1, P);
            legDraw(g, L, J.legF, false, V, 1, P);
        }
        if (L.props.wheels) wheels(g, L, P, J, V);
        if (P.mount === 'sword') mountSword(g, L, P, V);
        skirtSide(g, L, P, J);
        const sr = hipPt(J, P, 3.4, -4.6);
        sashTails(g, L, P, sr[0], sr[1], 0.12 + P.lean, (P.hairT * 0.45 + Math.max(0, -P.sway) * 0.06) * L.out.flow);
        torsoSide(g, L, P, J);
        sheathDraw(g, L, P, J, V);
        if (L.out.scarf) neckScarf(g, L, P, J.neck[0], J.neck[1] + 1.2, V);
        headSide(g, L, P, J);
        if (L.out.headband) headband(g, L, P, headPt(J, -4.7, -9.9), headPt(J, 5, -9.6), headPt(J, -4.9, -9.8), V);
        crownWorld(g, L, J.head, false);
        weaponDraw(g, L, P, aF.hand, V, 'back');
        armDraw(g, L, P, J.armF, false, V, 1);
        weaponDraw(g, L, P, aF.hand, V, 'front');
        if (L.shawl) shawlFront(g, L, P, aF, V);
        if (P.arc) arcDraw(g, P, J, V, 1);
        castProps(g, L, P, aF, aB, V);
        if (P.glow) glowHands(g, L, P, [aF, aB]);
    }

    function paintFront(g, L, P, J, V) {
        const back = V.back;
        const sa = Math.abs(V.sa), ca = Math.abs(V.ca);
        const turn = V.ca * (back ? -1 : 1);
        const sw0 = shoulderW(L), ww0 = L.fem ? 2.9 : 4;
        const C = {
            S: V.P(J.sh[0], J.sh[1], 0), W: V.P(J.waist[0], J.waist[1], 0), H: V.P(J.hip[0], J.hip[1], 0), Hd: V.P(J.head[0], J.head[1], 0),
            sw: sw0 * sa + 3.4 * ca, ww: ww0 * sa + 3 * ca, turn
        };
        const aB = armPts(J.armB, V, -1, L), aF = armPts(J.armF, V, 1, L);
        const flap = Math.sin(P.wave * TAU);
        const zOf = (A, s) => V.Z(A.w[0], s * sw0);
        const legs = [[J.legB, -1], [J.legF, 1]].sort((a, b) => V.Z(a[0].k[0], a[1] * 2.4) - V.Z(b[0].k[0], b[1] * 2.4));
        const behind = (A, s) => back ? zOf(A, s) < 1.5 : (ca > 0.3 && s * V.ca < 0);
        if (P.trail) auraTrail(g, L, P, J, V);
        if (P.wind) windLines(g, P, V, '#e8f6ff');
        propsBack(g, L, P, J, V);
        if (!back) {
            if (L.wing) { wingShape(g, C.S[0] - 2, C.S[1] + 1, -1, flap, L.wing); wingShape(g, C.S[0] + 2, C.S[1] + 1, 1, flap, L.wing); }
            if (L.ring) haloDraw(g, L, [C.Hd[0], C.Hd[1] - 1], P);
            if (L.race === 'yeu' || L.special === 'monkey') yeuTail(g, L, P, C.H[0] - 2 - turn * 2, C.H[1], -2.2 + turn * 0.6, 0, -0.4);
            if (L.hairStyle === 1 || L.hairStyle === 6 || (L.dh && (L.hairStyle === 0 || L.hairStyle === 3))) {
                const len = L.hairStyle === 1 ? 29 : L.hairStyle === 6 ? 23 : 24;
                for (const s of [-1, 1]) {
                    const pts = strand(g, C.Hd[0] + s * 3.6 - turn * 1.6, C.Hd[1] - 1, len, 9, 0, 0, 0.22, P.wave + (s > 0 ? 0.5 : 0), 2.3, 0.3, wash(g, L.hair, C.Hd[1], C.Hd[1] + len, 0.05, -0.2), { lat: s * 0.45 - turn * 0.4, bulge: 0.6 });
                    g.strokeStyle = rgba(shade(L.hair, 0.45), 0.35); g.lineWidth = 0.3;
                    g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0] - s * 0.6, q[1]) : g.moveTo(q[0] - s * 0.6, q[1])); g.stroke();
                }
            }
            if (L.dh && L.hairStyle !== 5 && !L.helm) for (const k of [0, 1]) strand(g, C.Hd[0] + 2.4 - turn * 1.2, C.Hd[1] - 4.6, 20 - k * 4, 8, 0.45 + k * 0.25, 0.15 + P.hairT * 0.5, 0.42, P.wave + k * 0.35, 1.2, 0.6, k ? shade(L.dhRibbon, -0.2) : L.dhRibbon, { lw: 0.2, lat: 0.55 + k * 0.2 - turn * 0.5 });
            crownWorld(g, L, C.Hd, true);
        }
        if (L.shawl) shawlBack(g, L, P, J, V, aB, aF);
        ribbonsBack(g, L, P, J, V);
        const arms = [[J.armB, -1, true], [J.armF, 1, false]];
        if (back) weaponDraw(g, L, P, aF.hand, V, 'back', 1);
        arms.forEach(([A, s, far]) => { if (behind(A, s)) armDraw(g, L, P, A, far, V, s); });
        if (L.snake) snakeTail(g, L, P, J, V);
        else if (!P.float) legs.forEach(([G, s]) => legDraw(g, L, G, s * V.ca < -0.2, V, s, P));
        if (L.props.wheels) wheels(g, L, P, J, V);
        if (P.mount === 'sword') mountSword(g, L, P, V);
        skirtFront(g, L, P, J, V, C);
        if (!back) sashTails(g, L, P, C.W[0] + 1.4 + turn * 1.4, C.W[1] - 0.6, 0, 0, 0.2 - turn * 0.5);
        torsoFront(g, L, P, C, back);
        sheathDraw(g, L, P, J, V);
        const nk = V.P(J.neck[0], J.neck[1], 0);
        if (L.out.scarf) neckScarf(g, L, P, nk[0], nk[1] + 1.4, V);
        const band = () => { if (L.out.headband) headband(g, L, P, [C.Hd[0] - 5, C.Hd[1] - 2.6], [C.Hd[0] + 5, C.Hd[1] - 2.6], [C.Hd[0] + 4.6, C.Hd[1] - 2.4], V); };
        if (back) {
            if (L.wing) { wingShape(g, C.S[0] - 2, C.S[1] + 2, -1, flap, L.wing); wingShape(g, C.S[0] + 2, C.S[1] + 2, 1, flap, L.wing); }
            sashTails(g, L, P, C.W[0], C.W[1] - 0.6, 0, 0, -0.15);
            if (L.race === 'yeu' || L.special === 'monkey') yeuTail(g, L, P, C.H[0], C.H[1] - 1, 0.3, 0, 0.5 - turn * 0.4);
            crownWorld(g, L, C.Hd, true);
            headBackTurned(g, L, P, C.Hd, turn);
            band();
            crownWorld(g, L, C.Hd, false);
            if (L.ring) haloDraw(g, L, [C.Hd[0], C.Hd[1] - 1], P);
            arms.forEach(([A, s, far]) => { if (!behind(A, s)) armDraw(g, L, P, A, far, V, s); });
            weaponDraw(g, L, P, aF.hand, V, 'front', 1);
        } else {
            arms.forEach(([A, s, far]) => { if (!behind(A, s) && far) armDraw(g, L, P, A, far, V, s); });
            headTurned(g, L, P, C.Hd, turn);
            band();
            crownWorld(g, L, C.Hd, false);
            weaponDraw(g, L, P, aF.hand, V, 'back', 1);
            arms.forEach(([A, s, far]) => { if (!behind(A, s) && !far) armDraw(g, L, P, A, far, V, s); });
            weaponDraw(g, L, P, aF.hand, V, 'front', 1);
            if (L.shawl) shawlFront(g, L, P, aF, V);
        }
        if (P.arc) arcDraw(g, P, J, V, 1);
        castProps(g, L, P, aF, aB, V);
        if (P.glow) glowHands(g, L, P, [aF, aB]);
    }

    /* Dải lụa bay của đồ Tiên phẩm trở lên và của vũ y */
    function ribbonsBack(g, L, P, J, V) {
        const n = (L.armorQ >= 3 ? 1 : 0) + (L.out.ribbons || 0);
        if (!n) return;
        const c = L.out.ribbons ? (L.shawl || shade(L.robe, 0.5)) : L.trim;
        const root = V.side ? hipPt(J, P, -3, -6) : V.P(J.waist[0], J.waist[1], 0);
        for (let i = 0; i < n; i++) {
            if (V.side) strand(g, root[0], root[1] - i * 3, 30 + i * 6, 9, -0.9 - i * 0.25, (0.6 + P.hairT * 0.5) * L.out.flow, 0.4, P.wave + i * 0.37, 1.1, 0.5, c, { alpha: 0.75, lw: 0.25, seed: i });
            else for (const s of [-1, 1]) strand(g, root[0] + s * 4, root[1] - i * 3, 26 + i * 6, 8, 0, 0, 0.4, P.wave + i * 0.37 + (s > 0 ? 0.5 : 0), 1, 0.45, c, { alpha: 0.7, lw: 0.25, lat: s * (0.9 + i * 0.3), seed: i });
        }
    }

    /* Dấu hiệu của các vị đặc biệt: luân xa lửa, chín điểm sáng, xúc tu hỗn độn, kén hỗn độn */
    function specialBack(g, L, P, J, view) {
        const sp = L.special;
        const c = L.aura || '#cfe6ff';
        if (sp === 'destroyer') {
            const cx = 0, cy = -50, R = 22, rot = P.wave * TAU * 0.5;
            g.save(); g.globalCompositeOperation = 'lighter';
            softGlow(g, cx, cy, R * 1.4, '#ff7a2a', 0.35);
            for (let i = 0; i < 16; i++) { const a = rot + i * TAU / 16; g.save(); g.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(-1.6, 0); g.quadraticCurveTo(0, -5 - (i % 2) * 2, 1.6, 0); g.closePath(); g.fillStyle = rgba(i % 2 ? '#ffcf40' : '#ff5a2a', 0.8); g.fill(); g.restore(); }
            g.restore();
            g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.strokeStyle = '#3a0e08'; g.lineWidth = 2.4; g.stroke();
            g.strokeStyle = '#ffb04a'; g.lineWidth = 1; g.stroke();
            for (let i = 0; i < 8; i++) { const a = rot + i * TAU / 8; line(g, [cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, cx + Math.cos(a) * R, cy + Math.sin(a) * R], rgba('#ffb04a', 0.7), 0.6); }
        } else if (sp === 'chaos_lord') {
            for (let i = 0; i < 6; i++) { const u = i / 5 - 0.5; strand(g, u * 6, -52, 36, 9, Math.PI + u * 2.2, 0, 0.4, P.wave + i * 0.2, 2.4, 0.3, rgba(i % 2 ? '#0e3a40' : '#1a1440', 0.85), { lw: 0.4, curl: u * 1.2, seed: i }); }
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -46, 30, '#5fe6e6', 0.25); g.restore();
        } else if (sp === 'cocoon') {
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -26, 34, '#5fe6e6', 0.3); g.restore();
            g.beginPath(); g.ellipse(0, -26, 21, 27, 0, 0, TAU);
            const eg = g.createRadialGradient(-5, -34, 3, 0, -26, 28);
            eg.addColorStop(0, 'rgba(180,240,240,0.18)'); eg.addColorStop(0.7, 'rgba(30,60,80,0.35)'); eg.addColorStop(1, 'rgba(10,8,30,0.6)');
            g.fillStyle = eg; g.fill();
        } else if (sp === 'nine') nineLights(g, P, false);
    }

    function specialFront(g, L, P, J, view) {
        const sp = L.special;
        if (sp === 'cocoon') {
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 5; i++) {
                const a = P.wave * TAU + i * 1.25;
                g.beginPath(); g.ellipse(0, -26, 21 - i * 1.2, 27 - i * 1.6, a * 0.3, a, a + 2.2);
                g.strokeStyle = rgba(['#5fe6e6', '#c58bff', '#ffffff', '#5fe6e6', '#3a8aff'][i], 0.45); g.lineWidth = 1.1 - i * 0.12; g.stroke();
            }
            g.restore();
            g.beginPath(); g.ellipse(0, -26, 21, 27, 0, 0, TAU); g.strokeStyle = rgba('#bff6f6', 0.55); g.lineWidth = 0.6; g.stroke();
        } else if (sp === 'nine') nineLights(g, P, true);
    }

    function nineLights(g, P, front) {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
            const a = P.wave * TAU + i * TAU / 9;
            if ((Math.sin(a) > 0) !== front) continue;
            const x = Math.cos(a) * 20, y = -44 + Math.sin(a) * 6 - Math.cos(a * 2) * 3;
            softGlow(g, x, y, 5, '#ffe9a0', 0.75);
            g.beginPath(); g.arc(x, y, 1.2, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
        }
        g.restore();
    }

    function paintFigure(g, L, P, view) {
        const J = joints(P, L);
        g.save();
        specialBack(g, L, P, J, view);
        if (L.special === 'cocoon') { g.translate(0, -8); g.scale(0.68, 0.68); }
        if (L.fem) g.scale(0.97, 0.97);
        if (P.spin) g.scale(P.spin, 1);
        if (P.rot) {
            const [px, py] = P.pivot;
            g.translate(px, py);
            if (view === 'side') g.rotate(P.rot);
            else { const c = Math.cos(P.rot); g.scale(1, Math.abs(c) < 0.2 ? (c < 0 ? -0.2 : 0.2) : c); }
            g.translate(-px, -py);
        }
        if (view === 'side') paintSide(g, L, P, J);
        else paintFront(g, L, P, J, VIEWS[view] || FRONT);
        g.restore();
        specialFront(g, L, P, J, view);
    }

    /* ---------- khung hình & bộ nhớ ---------- */
    function hashStr(t) {
        let h = 2166136261;
        for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }

    /* Chọn thế cho một chiêu: cố định theo id chiêu, ưu tiên thế hợp binh khí */
    function castPose(type, skill, L) {
        let pool = POSE_POOLS[type] || POSE_POOLS[CAST_TYPES[type] === 'sweep' ? 'fan' : CAST_TYPES[type] === 'raise' ? 'rain' : CAST_TYPES[type] === 'lunge' ? 'dash' : 'bolt'];
        if (L && SLASH[L.weapon] && L.weapon !== 'parasol') { const blade = pool.filter(n => BLADE_POSES[n]); if (blade.length && hashStr(String(skill)) % 3 === 0) pool = blade; }
        return pool[hashStr(String(skill)) % pool.length];
    }

    function stateOf(s, castType, o = {}, L = null) {
        s = ALIAS[s] || s;
        if (s === 'cast') {
            if (o.castHold === 'charge') return 'charge';
            if (o.castHold === 'channel') return 'channel';
            if (castType === 'meditate') return 'meditate';
            if (o.castPose && STATES['cast_' + o.castPose]) return 'cast_' + o.castPose;
            if (o.castSkill) return 'cast_' + castPose(castType || 'bolt', o.castSkill, L);
            if (castType) {
                const c = CAST_TYPES[castType] || CAST_TYPES[ALIAS[castType]] || null;
                if (c) s = c === 'meditate' ? c : 'cast_' + c;
            }
        }
        return STATES[s] ? s : 'idle';
    }

    /* Tám hướng: nghiêng, ¾ trước, chính diện, ¾ sau, sau lưng, lật gương cho bên trái.
       Dáng nghiêng tuyệt đối chỉ dùng khi đang chạy ngang; đứng, thi pháp, trúng đòn thì quay ¾ về phía camera */
    const MOVING = { walk: 1, run: 1, dodge: 1, fly: 1, fly_sword: 1, cast_lunge: 1, climb: 1 };
    const VIEW_NAMES = { side: 1, qfront: 1, front: 1, qback: 1, back: 1 };

    function viewOf(facing, name) {
        /* Ngồi kiết già luôn hướng về camera: tư thế này không có dáng nghiêng hay sau lưng */
        if (name === 'meditate') return { view: 'front', flip: false };
        const sideView = MOVING[name] ? 'side' : 'qfront';
        if (typeof facing === 'string') {
            const flip = /left/.test(facing);
            const head = facing.split('-')[0];
            if (VIEW_NAMES[head]) return { view: head === 'side' && !MOVING[name] ? 'qfront' : head, flip };
            if (head === 'up') return { view: /left|right/.test(facing) ? 'qback' : 'back', flip };
            if (head === 'down') return { view: /left|right/.test(facing) ? 'qfront' : 'front', flip };
            return { view: sideView, flip };
        }
        if (facing == null || facing === 1) return { view: sideView, flip: false };
        if (facing === -1) return { view: sideView, flip: true };
        const a = Number(facing);
        if (!isFinite(a)) return { view: sideView, flip: false };
        const s = Math.sin(a), c = Math.cos(a);
        const flip = c < -0.02;
        if (s >= 0.92) return { view: 'front', flip };
        if (s <= -0.92) return { view: 'back', flip };
        if (s >= 0.38) return { view: 'qfront', flip };
        if (s <= -0.38) return { view: 'qback', flip };
        return { view: sideView, flip };
    }

    function frameIndex(name, t) {
        const S = STATES[name];
        if (S.loop) {
            const k = ((t / S.dur) % 1 + 1) % 1;
            return Math.floor(k * S.n) % S.n;
        }
        return clamp(Math.floor(t / S.dur * S.n), 0, S.n - 1);
    }

    function phaseOf(name, i) {
        const S = STATES[name];
        return S.loop ? i / S.n : (S.n > 1 ? i / (S.n - 1) : 1);
    }

    function canvasOf(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
    }

    function spend() {
        const n = performance.now();
        if (n - budgetAt > 16) { budgetAt = n; budget = 0; }
        return budget++ < ACTION_PAINT_BAKES;
    }

    function bake(L, view, name, i, rim) {
        const W = Math.ceil(FW * ACTION_PAINT_RES), H = Math.ceil(FH * ACTION_PAINT_RES);
        if (!scratch || scratch.width !== W || scratch.height !== H) { scratch = canvasOf(W, H); tintC = canvasOf(W, H); }
        const sg = scratch.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.globalAlpha = 1;
        sg.globalCompositeOperation = 'source-over';
        sg.clearRect(0, 0, W, H);
        sg.setTransform(ACTION_PAINT_RES, 0, 0, ACTION_PAINT_RES, AX * ACTION_PAINT_RES, AY * ACTION_PAINT_RES);
        sg.lineJoin = 'round';
        sg.lineCap = 'round';
        const pose = poseFor(name, phaseOf(name, i), L);
        paintFigure(sg, L, name === 'death' ? { ...pose, noHalo: true } : pose, view);
        if (L.special === 'yinyang') {
            sg.globalCompositeOperation = 'source-atop';
            const yg = sg.createLinearGradient(-1.5, 0, 1.5, 0);
            yg.addColorStop(0, 'rgba(18,16,22,0)'); yg.addColorStop(1, 'rgba(18,16,22,0.86)');
            sg.fillStyle = yg;
            sg.fillRect(-1.5, -AY, FW, FH);
            sg.globalCompositeOperation = 'source-over';
        }
        if (L.special === 'wraith' || L.special === 'formless') {
            sg.globalCompositeOperation = 'destination-out';
            if (L.special === 'wraith') {
                const fg = sg.createLinearGradient(0, -22, 0, 2);
                fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)');
                sg.fillStyle = fg; sg.fillRect(-AX, -24, FW, 30);
            }
            sg.fillStyle = `rgba(0,0,0,${L.special === 'formless' ? 0.5 : 0.22})`;
            sg.fillRect(-AX, -AY, FW, FH);
            sg.globalCompositeOperation = 'source-over';
        }
        sg.setTransform(1, 0, 0, 1, 0, 0);
        const out = canvasOf(W, H);
        const og = out.getContext('2d');
        const tg = tintC.getContext('2d');
        const tint = (color) => {
            tg.globalCompositeOperation = 'source-over';
            tg.clearRect(0, 0, W, H);
            tg.drawImage(scratch, 0, 0);
            tg.globalCompositeOperation = 'source-in';
            tg.fillStyle = color;
            tg.fillRect(0, 0, W, H);
            tg.globalCompositeOperation = 'source-over';
        };
        const d = ACTION_PAINT_RES;
        /* Nét mực bao quanh thay cho viền sáng dày; màu rim chỉ còn là quầng mờ để nhân vật không chìm vào nền tối */
        if (rim) {
            tint(rim);
            og.globalAlpha = 0.16;
            for (const [dx, dy] of RIM_OFFSETS) og.drawImage(tintC, dx * d * 1.8, dy * d * 1.8);
        }
        if (L.special !== 'formless') {
            tint(INK);
            og.globalAlpha = L.dh ? 0.88 : 0.92;
            const ow = L.dh ? 0.62 : 0.95;
            for (const [dx, dy] of RIM_OFFSETS) og.drawImage(tintC, dx * d * ow, dy * d * ow);
        }
        if (L.special === 'formless') {
            for (const [c2, dx] of [['#7fe8ff', -1.6], ['#ff9ae8', 1.6]]) { tint(c2); og.globalAlpha = 0.35; og.drawImage(tintC, dx * d, 0); }
            og.globalAlpha = 1;
            og.drawImage(scratch, 0, 0);
            return out;
        }
        tint('#0e0c10');
        og.globalAlpha = 0.85;
        for (const [dx, dy] of [[0.7, 0.7], [0.9, 0.25], [0.25, 0.9]]) og.drawImage(tintC, dx * d, dy * d);
        og.globalAlpha = 1;
        og.drawImage(scratch, 0, 0);
        return out;
    }

    /* ---------- Sprite atlas: nhân vật quốc phong vẽ bằng AI (assets/chars), thiếu thì quay về hình vẽ tay ----------
       manifest.json: { id: { img, cw, ch, cols, ax, ay, fh, cells: { 'pose_view': index } } }
       Mỗi trạng thái game ghép từ vài tư thế chính + nhún, nghiêng, xoay để chuyển động. */
    const ATLAS_DIR = 'assets/chars/';
    const SPRITE_H = 94;
    const atlas = { defs: null, imgs: new Map(), asked: false };
    function loadAtlas() {
        if (atlas.asked || typeof fetch !== 'function' || typeof document === 'undefined') return;
        atlas.asked = true;
        fetchAgain(ATLAS_DIR + 'manifest.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
            if (!d) return;
            /* Bộ tranh pixel xếp ô giống hệt nhau nên bảng khung chỉ lưu một lần ở _common */
            /* Người không ra trận chỉ có vài trạng thái: d.set trỏ tới bảng khung rút gọn trong _sets */
            if (d._common) for (const id in d) if (id[0] !== '_') d[id] = { ...d._common, ...(d._sets?.[d[id].set] || null), ...d[id] };
            atlas.defs = d;
        }).catch(() => { atlas.dead = true; });
    }
    /* Bộ tranh kiểu cũ: cả tấm ảnh, tải khi cần */
    function atlasImage(id) {
        const im = atlas.imgs.get(id);
        if (im) return im.complete && im.naturalWidth ? im : null;
        const d = atlas.defs && atlas.defs[id];
        if (!d || typeof Image !== 'function') return null;
        const img = new Image();
        atlas.imgs.set(id, img);
        loadImageAgain(img, atlasUrl(d), () => broken.add(id));
        return null;
    }
    const atlasUrl = d => ATLAS_DIR + d.img + (d.v ? '?v=' + d.v : '');

    /* Bộ tranh pixel: giữ file nén (khoảng 60 KB mỗi người), chỉ mở đúng hàng khung đang cần (0,8 MB thay vì 10 MB cả tấm).
       Khung cắt ra nằm riêng trong frames, nên hàng nào vài giây không dùng thì trả lại bộ nhớ */
    const level = () => typeof GameQuality !== 'undefined' ? GameQuality.level() : 'cao';
    const ROW_KEEP = { thap: 12, vua: 24, cao: 48 };
    const FRAME_KEEP = { thap: 480, vua: 640, cao: 900 };
    const ROW_IDLE_MS = 1500;
    const files = new Map(), rows = new Map(), broken = new Set();
    let wholeImages = typeof createImageBitmap !== 'function';
    function trimRows(now) {
        for (const [k, e] of rows) {
            if (rows.size <= ROW_KEEP[level()]) break;
            if (!e.bmp || now - e.used < ROW_IDLE_MS) continue;
            rows.delete(k);
            e.bmp.close();
        }
    }
    function atlasRow(id, D, row) {
        if (wholeImages) {
            const im = atlasImage(id);
            return im && { im, y: row * D.ch };
        }
        const key = id + '|' + row, now = performance.now(), hit = rows.get(key);
        if (hit) {
            hit.used = now;
            rows.delete(key); rows.set(key, hit);
            return hit.bmp && { im: hit.bmp, y: 0 };
        }
        const e = { bmp: null, used: now };
        rows.set(key, e);
        if (!files.has(id)) files.set(id, fetchAgain(atlasUrl(D)).then(r => r.blob()));
        files.get(id).then(blob => createImageBitmap(blob, 0, row * D.ch, D.cols * D.cw, D.ch).catch(() => { wholeImages = true; rows.delete(key); return null; }))
            .then(bmp => { if (bmp) { e.bmp = bmp; e.used = performance.now(); trimRows(e.used); } })
            .catch(() => { broken.add(id); rows.delete(key); });
        trimRows(now);
        return null;
    }
    function keepFrame(key, c) {
        frames.set(key, c);
        for (const k of frames.keys()) { if (frames.size <= FRAME_KEEP[level()]) break; if (k !== key) frames.delete(k); }
    }
    loadAtlas();
    const ATLAS_VIEW = { front: 'front', qfront: 'qfront', side: 'side', qback: 'back', back: 'back' };
    const WALK_CYCLE = ['walk_a', 'idle', 'walk_b', 'idle'];
    function atlasPose(name, p, view) {
        const S = { pose: 'idle', view: ATLAS_VIEW[view] || 'front', dx: 0, dy: 0, rot: 0, sy: 1, sword: 0 };
        const side = S.view === 'side' || S.view === 'qfront';
        if (name === 'walk' || name === 'run') {
            const run = name === 'run';
            S.pose = WALK_CYCLE[Math.floor(p * 4) % 4];
            S.dy = -Math.abs(Math.sin(p * TAU)) * (run ? 4 : 2.2);
            if (run && side) S.rot = 0.07;
        } else if (name === 'attack' || name === 'parry' || name === 'cast_lunge' || name === 'cast_thrust' || (name.startsWith('cast_') && BLADE_POSES[name.slice(5)])) {
            const strikeAt = name === 'parry' ? 2 : name === 'cast_lunge' || name === 'cast_thrust' ? 0.15 : 0.35;
            S.pose = p < strikeAt ? 'wind' : 'strike';
            if (S.pose === 'strike' && side) S.dx = 5 * Math.sin(Math.min(1, (p - strikeAt) / (1 - strikeAt)) * Math.PI);
        } else if (name === 'hit') {
            S.pose = 'hit';
            const j = Math.sin(Math.min(1, p * 1.6) * Math.PI);   // giật lùi rồi đứng lại: thân ngả ngắn, chùn gối
            S.dx = (side ? -4 : -1.5) * j;
            S.rot = -0.09 * j;
            S.sy = 1 - 0.04 * j;
        } else if (name === 'death') {
            S.pose = 'hit';
            const k = Math.min(1, p * 1.25);
            S.rot = -k * k * 1.45;
            S.dy = k * 2;
        } else if (name === 'dodge') {
            S.pose = 'walk_b';
            S.rot = -0.14 * Math.sin(p * Math.PI);
            S.dx = -7 * Math.sin(p * Math.PI);
        } else if (name === 'meditate') {
            S.pose = 'meditate'; S.view = 'front';
            S.sy = 1 + 0.01 * Math.sin(p * TAU);
        } else if (name === 'fly_sword' || name === 'fly') {
            S.dy = -5 - 2 * Math.sin(p * TAU);
            S.sword = name === 'fly_sword' ? 1 : 0;
        } else if (name === 'climb') {
            S.view = 'back';
            S.dy = -Math.abs(Math.sin(p * TAU)) * 3;
        } else if (name.startsWith('cast') || name === 'charge' || name === 'channel') {
            S.pose = 'cast';
            S.sy = 1 + 0.008 * Math.sin(p * TAU);
        } else {
            S.sy = 1 + 0.009 * Math.sin(p * TAU);
            S.dy = 0;
        }
        return S;
    }

    /* Mũ trang bị vẽ tay đặt lên đầu của khung atlas: vị trí và cỡ đầu lưu theo từng khung (heads), mũ neo đáy-giữa */
    const HELM_VIEW = { front: 'front', qfront: 'front', side: 'side', back: 'back' };
    function atlasHelm(g, him, HD, D, S, ox) {
        const h = D.heads[S.pose + '_' + S.view];
        const r = h && HD[HELM_VIEW[S.view]];
        if (!r) return;
        const w = h[2] * 2 * (HD.k || 1.1), ht = w * r[3] / r[2];
        const x = h[0] - ox + (S.view === 'side' ? h[2] * (HD.sx || 0) : 0), y = h[1] - h[2] * (HD.b ?? 0.55);
        g.drawImage(him, r[0], r[1], r[2], r[3], x - w / 2, y - ht, w, ht);
    }

    /* Mũ nhỏ (quan, vương miện) vẽ bằng nét đơn trên đỉnh đầu, tô kiểu vẽ tay */
    const SMALL_HELMS = { guan: 1, crown: 1 };
    function atlasSmallHelm(g, kind, D, S, ox, col) {
        const h = D.heads[S.pose + '_' + S.view];
        if (!h || S.view === 'back' && kind === 'guan') return;
        const r = h[2], x = h[0] - ox + (S.view === 'side' ? -r * 0.15 : 0), y = h[1] - r * 0.92;
        g.save();
        g.lineJoin = 'round'; g.strokeStyle = '#3a2a1a'; g.lineWidth = Math.max(1.2, r * 0.05);
        if (kind === 'crown') {
            const w = r * 0.95, c = col || '#e8c25a';
            g.beginPath(); g.moveTo(x - w / 2, y);
            for (let k = 0; k <= 4; k++) g.lineTo(x - w / 2 + w * k / 4, y - r * (k % 2 ? 0.18 : 0.42));
            g.lineTo(x + w / 2, y); g.closePath();
            const gr = g.createLinearGradient(0, y - r * 0.4, 0, y); gr.addColorStop(0, shade(c, 0.4)); gr.addColorStop(1, shade(c, -0.25));
            g.fillStyle = gr; g.fill(); g.stroke();
            g.beginPath(); g.arc(x, y - r * 0.14, r * 0.07, 0, TAU); g.fillStyle = '#4fb07a'; g.fill();
        } else {
            const w = r * 0.5;
            g.beginPath(); g.ellipse(x, y - r * 0.12, w / 2, r * 0.2, 0, 0, TAU);
            g.fillStyle = '#1f1a18'; g.fill(); g.stroke();
            g.beginPath(); g.moveTo(x - w * 0.85, y - r * 0.16); g.lineTo(x + w * 0.85, y - r * 0.2);
            g.strokeStyle = col || '#d9b45a'; g.lineWidth = Math.max(1.2, r * 0.06); g.stroke();
        }
        g.restore();
    }

    /* Đổi màu áo, tóc, đai, viền của bộ y phục dùng chung: thay đúng từng nấc màu, cùng công thức với bộ vẽ (charkit_v5/rig5.py) */
    const PIXEL_INK = [30, 22, 34];
    const rgbOf = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const clampByte = v => Math.trunc(Math.max(0, Math.min(255, v)));
    const mixRgb = (a, b, t) => a.map((x, k) => clampByte(x + (b[k] - x) * t));
    /* Năm nấc: viền, bóng, nửa bóng, màu gốc, sáng. Vải nhạt ngả xám lam, vải đậm giữ sắc */
    function clothRamp(c) {
        const b = rgbOf(c);
        if (0.3 * b[0] + 0.59 * b[1] + 0.11 * b[2] > 176) return [mixRgb(b, [52, 66, 96], 0.74), mixRgb(b, [112, 136, 168], 0.66), mixRgb(b, [164, 188, 210], 0.56), b, mixRgb(b, [255, 255, 252], 0.75)];
        return [mixRgb(b, [24, 20, 46], 0.72), mixRgb(b, [34, 34, 72], 0.46), mixRgb(b, [38, 44, 86], 0.2), b, mixRgb(b, [255, 244, 214], 0.28)];
    }
    /* Nấc cuối là má hồng */
    function skinRamp(c) {
        const b = rgbOf(c);
        return [mixRgb(b, [96, 30, 36], 0.72), mixRgb(b, [190, 84, 66], 0.56), mixRgb(b, [224, 126, 92], 0.46), b, mixRgb(b, [255, 246, 232], b[0] + b[1] + b[2] > 600 ? 0.55 : 0.24), mixRgb(b, [240, 112, 104], 0.26)];
    }
    function hairRamp(c) {
        const b = rgbOf(c);
        if ((b[0] + b[1] + b[2]) / 3 < 110) return [mixRgb(b, [14, 10, 20], 0.62), mixRgb(b, [20, 16, 32], 0.28), mixRgb(b, [72, 74, 98], 0.24), mixRgb(b, [96, 100, 132], 0.4), mixRgb(b, [138, 146, 184], 0.62)];
        return [mixRgb(b, [66, 40, 88], 0.66), mixRgb(b, [112, 88, 140], 0.42), mixRgb(b, [170, 150, 190], 0.22), b, mixRgb(b, [255, 255, 255], 0.7)];
    }
    const eyeRamp = c => { const b = rgbOf(c); return [b.map(v => clampByte(v * 0.5)), b, b.map(v => clampByte(v * 1.3 + 34))]; };
    const TINTS = [['robe', clothRamp], ['hair', hairRamp], ['sash', clothRamp], ['trim', clothRamp]];
    /* Áo nhuộm chuyển màu: bốn nấc giữa màu áo và màu viền, cùng công thức với charkit_v5/y6.py (dyed) */
    const DYE_STEPS = 5;
    const dyeRamp = (robe, trim) => clothRamp(robe).flatMap((c, i) => Array.from({ length: DYE_STEPS - 1 }, (_, k) => mixRgb(c, clothRamp(trim)[i], (k + 1) / DYE_STEPS)));
    const tintMaps = new Map();
    function tintMap(from, L) {
        const key = JSON.stringify(from) + L.robe + L.hair + L.sash + L.trim;
        let map = tintMaps.get(key);
        if (map) return map;
        map = new Map();
        for (const [k, ramp] of TINTS) {
            if (!isHex(L[k]) || !from[k]) continue;
            const a = ramp(from[k]), b = ramp(L[k]);
            a.forEach((c, i) => {
                const put = (x, y) => { const id = x[0] << 16 | x[1] << 8 | x[2]; if (!map.has(id)) map.set(id, y); };
                const edge = q => q.map((v, n) => Math.trunc(v * 0.45 + PIXEL_INK[n] * 0.55));
                put(c, b[i]);
                put(edge(c), edge(b[i]));
            });
        }
        if (from.robe && from.trim && (isHex(L.robe) || isHex(L.trim))) {
            const a = dyeRamp(from.robe, from.trim), b = dyeRamp(isHex(L.robe) ? L.robe : from.robe, isHex(L.trim) ? L.trim : from.trim), edge = q => q.map((v, n) => Math.trunc(v * 0.45 + PIXEL_INK[n] * 0.55));
            a.forEach((c, i) => [[c, b[i]], [edge(c), edge(b[i])]].forEach(([x, y]) => { const id = x[0] << 16 | x[1] << 8 | x[2]; if (!map.has(id)) map.set(id, y); }));
        }
        if (tintMaps.size > 200) tintMaps.clear();
        tintMaps.set(key, map);
        return map;
    }
    function tintCell(g, w, h, map) {
        const d = g.getImageData(0, 0, w, h), q = d.data;
        for (let i = 0; i < q.length; i += 4) {
            if (!q[i + 3]) continue;
            const to = map.get(q[i] << 16 | q[i + 1] << 8 | q[i + 2]);
            if (to) { q[i] = to[0]; q[i + 1] = to[1]; q[i + 2] = to[2]; }
        }
        g.putImageData(d, 0, 0);
    }

    /* Bộ tranh pixel (defs.pixel = 2): lưu đúng cỡ gốc, mỗi trạng thái có dãy khung riêng trong defs.anim, không xoay/co giãn */
    const PIXEL_ANIM = { run: 'walk', dodge: 'walk', climb: 'walk', parry: 'attack', cast_lunge: 'attack', cast_thrust: 'attack', death: 'hit' };
    const lastPixel = new Map();
    let blankCell = null;

    /* ---------- Ngoại hình tự chọn: ghép thân, tóc, mặt, đồ trang sức từ các lớp (charkit_v5/export5.py) ----------
       Tấm k_<bộ> có thân không đầu và tóc, trang sức, mặt riêng của hệ tu; _hair_m, _hair_f, _face dùng chung.
       Hai bit thấp của mỗi màu ghi lớp trước sau (z) và chất liệu, nhờ vậy tóc nào cũng chen đúng chỗ và đổi được màu */
    const PART_RAMPS = [null, ['robe', clothRamp], ['body', skinRamp], ['hair', hairRamp], ['eye', eyeRamp], ['trim', clothRamp], ['sash', clothRamp], ['skin', skinRamp]];
    const inkEdge = q => q.map((v, n) => Math.trunc(v * 0.45 + PIXEL_INK[n] * 0.55));
    const partMaps = new Map();
    function partMap(ref, to) {
        const key = JSON.stringify([ref, to]);
        let map = partMaps.get(key);
        if (map) return map;
        map = new Map();
        PART_RAMPS.forEach((P, m) => {
            if (!P || !ref[P[0]]) return;
            const a = P[1](ref[P[0]]), b = to[P[0]] && to[P[0]] !== ref[P[0]] ? P[1](to[P[0]]) : a;
            const put = (x, y) => { const id = m << 18 | x[0] >> 2 << 12 | x[1] >> 2 << 6 | x[2] >> 2; if (!map.has(id)) map.set(id, y); };
            a.forEach((c, i) => put(c, b[i]));
            a.forEach((c, i) => put(inkEdge(c), inkEdge(b[i])));
        });
        if (ref.robe && ref.trim) {
            const a = dyeRamp(ref.robe, ref.trim), b = dyeRamp(to.robe || ref.robe, to.trim || ref.trim), put = (x, y) => { const id = 1 << 18 | x[0] >> 2 << 12 | x[1] >> 2 << 6 | x[2] >> 2; if (!map.has(id)) map.set(id, y); };
            a.forEach((c, i) => { put(c, b[i]); put(inkEdge(c), inkEdge(b[i])); });
        }
        if (partMaps.size > 200) partMaps.clear();
        partMaps.set(key, map);
        return map;
    }
    /* Ghép một khung tốn khoảng 1 ms: đông người thì mỗi lượt vẽ chỉ ghép vài khung, còn lại tạm giữ khung trước */
    const PART_TURN_MS = 12, PART_PER_TURN = 4;
    let partTurn = 0, partDone = 0;
    function partTurnFull() {
        const now = performance.now();
        if (now - partTurn > PART_TURN_MS) { partTurn = now; partDone = 0; }
        return ++partDone > PART_PER_TURN;
    }
    let partC = null;
    /* Đọc một ô: gọi each(x, y, r, g, b, z) cho từng điểm có màu, màu đã đổi theo lựa chọn */
    function readPart(img, D, index, map, each) {
        if (!partC || partC.width !== D.cw || partC.height !== D.ch) partC = canvasOf(D.cw, D.ch);
        const g = partC.getContext('2d', { willReadFrequently: true });
        g.clearRect(0, 0, D.cw, D.ch);
        g.drawImage(img.im, (index % D.cols) * D.cw, img.y, D.cw, D.ch, 0, 0, D.cw, D.ch);
        const q = g.getImageData(0, 0, D.cw, D.ch).data;
        for (let i = 0; i < q.length; i += 4) {
            if (!q[i + 3]) continue;
            const r = q[i], gr = q[i + 1], b = q[i + 2], mat = (gr >> 1 & 1) | (b & 3) << 1, z = (r & 3) | (gr & 1) << 2;
            const to = mat && map.get(mat << 18 | r >> 2 << 12 | gr >> 2 << 6 | b >> 2), n = i >> 2;
            if (to) each(n % D.cw, n / D.cw | 0, to[0], to[1], to[2], z);
            else each(n % D.cw, n / D.cw | 0, r & 252 | 2, gr & 252 | 2, b & 252 | 2, z);
        }
    }
    /* Danh sách ô cần cho một khung: [tấm, ô, vai trò] */
    function partCells(L, K, cell, view, him) {
        const c = L.custom, M = atlas.defs._parts, vi = view === 'side' ? 1 : view === 'back' ? 2 : 0, sway = vi * 5 + Number(M.sway[cell]), shut = M.shut[cell] === '1' ? 1 : 0;
        const id = 'k_' + L.sprite, sex = L.fem ? '_hair_f' : '_hair_m', n = atlas.defs[sex].n, g = L.fem ? atlas.defs._face.n : 0;
        const newHair = c.hairStyle != null, newFace = c.face != null || c.eyeShape != null || c.brow != null, own = K.own, out = [[id, cell, 'body']];
        out.push(newHair ? [sex, c.hairStyle * 15 + sway, 'back'] : [id, own + sway, 'back']);
        if (newFace) {
            out.push(['_face', g + (c.face ?? K.face[0]) * 3 + vi, 'head']);
            if (vi < 2) out.push(['_face', g + 9 + (shut ? 3 : c.eyeShape ?? K.face[1]) * 2 + vi, 'head'], ['_face', g + 17 + (c.brow ?? K.face[2]) * 2 + vi, 'head']);
            if (!vi) out.push([id, own + 50, 'head']);
        } else out.push([id, own + 45 + (vi === 2 ? 4 : vi * 2 + shut), 'head']);
        if (c.beard && vi < 2) out.push(['_face', g + 23 + (c.beard - 1) * 2 + vi, 'head']);
        if (newHair) {
            out.push([sex, n + c.hairStyle * 15 + sway, 'head']);
            if (!him) out.push([sex, 2 * n + c.hairStyle * 15 + sway, 'head']);
            out.push([id, own + 30 + sway, 'head']);
        } else out.push([id, own + 15 + sway, 'head']);
        return out;
    }
    /* Ghép một khung vào canvas c; trả về false nếu còn tấm đang tải */
    function partCompose(c, L, D, K, cell, view, him) {
        const list = partCells(L, K, cell, view, him), pick = L.custom, need = list.map(([id, i]) => atlasRow(id, { ...D, ...atlas.defs[id] }, i / D.cols | 0));
        if (need.some(q => !q)) return false;
        const W = D.cw, H = D.ch, zz = new Uint8Array(W * H), head = new Uint8Array(W * H), img = new ImageData(W, H), q = img.data, tinted = !!D.tint, ref = K.ref;
        const to = {
            robe: tinted ? L.robe : pick.robe || ref.robe, trim: tinted ? L.trim : ref.trim, sash: tinted ? L.sash : ref.sash,
            hair: pick.hair || (tinted ? L.hair : ref.hair), skin: pick.skin || ref.skin, body: pick.skin || ref.body, eye: pick.eyes || ref.eye
        };
        const back = view === 'back', [dx, dy] = D.heads[cell] || [0, 0];
        const Z = { back: back ? 10 : 4, head: 6 };
        const set = (n, r, g, b, z) => { q[n * 4] = r; q[n * 4 + 1] = g; q[n * 4 + 2] = b; q[n * 4 + 3] = 255; zz[n] = z; };
        const dim = n => { for (let k = 0; k < 3; k++) q[n * 4 + k] = Math.trunc(q[n * 4 + k] * 0.45 + PIXEL_INK[k] * 0.55); };
        const round = (n, x, y, hit) => (x > 0 && hit(n - 1)) || (x < W - 1 && hit(n + 1)) || (y > 0 && hit(n - W)) || (y < H - 1 && hit(n + W));
        const lay = role => list.forEach(([id, i, what], k) => {
            if (what !== role) return;
            const from = atlas.defs[id].ref;
            readPart(need[k], D, i, partMap(from.body ? from : { ...from, body: from.skin }, to), role === 'body'
                ? (x, y, r, g, b, z) => set(y * W + x, r, g, b, z * 2 + 1)
                : (x, y, r, g, b) => {
                    x += dx; y += dy;
                    if (x < 0 || y < 0 || x >= W || y >= Math.min(H, 93)) return;
                    const n = y * W + x;
                    if (role === 'head') head[n] = 1;
                    if (!zz[n] || zz[n] <= Z[role]) set(n, r, g, b, Z[role]);
                });
        });
        /* Đường tách tối nơi lớp trên đè lên lớp dưới, giống bộ vẽ gốc */
        const seams = (mine, under) => {
            const hits = [];
            for (let n = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, n++) if (mine(n, y) && round(n, x, y, under)) hits.push(n);
            hits.forEach(dim);
        };
        lay('body');
        if (!back) { lay('back'); seams(n => zz[n] === 5, n => zz[n] === 4); }
        const body = zz.slice();
        lay('head');
        seams(n => zz[n] === 6, n => body[n] && body[n] < 7 && !head[n]);
        if (back) { lay('back'); seams((n, y) => zz[n] === 10 && y >= 40 + dy, n => zz[n] && zz[n] < 10); }
        /* Viền ngoài một điểm ảnh, hơi ngả theo màu bên trong; vệt kiếm và ánh sáng nằm ngoài viền */
        const solid = n => zz[n] > 1 && zz[n] < 15, rim = [];
        for (let n = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, n++) {
            if (zz[n] >= 2) continue;
            let k = 0, R = 0, G = 0, B = 0;
            const add = m => { if (solid(m)) { k++; R += q[m * 4]; G += q[m * 4 + 1]; B += q[m * 4 + 2]; } };
            if (x > 0) add(n - 1);
            if (x < W - 1) add(n + 1);
            if (y > 0) add(n - W);
            if (y < H - 1) add(n + W);
            if (k) rim.push([n, ...[R, G, B].map((v, c) => Math.trunc(v / k * 0.2 + PIXEL_INK[c] * 0.8))]);
        }
        rim.forEach(([n, r, g, b]) => set(n, r, g, b, 16));
        c.getContext('2d').putImageData(img, 0, 0);
        return true;
    }

    const HEAD_MID = 24.5;   // tâm đầu trong ô tranh khi đứng yên, D.heads là độ lệch của từng khung, D.hd là phần thấp hơn của trẻ con, người còng
    function pixelFrame(L, D, name, v, o) {
        const view = name === 'meditate' ? 'front' : name === 'climb' ? 'back' : v.view === 'side' ? 'side' : ATLAS_VIEW[v.view] === 'back' ? 'back' : 'front';
        const blade = name.startsWith('cast_') && BLADE_POSES[name.slice(5)];
        let kind = D.anim[name] ? name : PIXEL_ANIM[name] || (blade ? 'attack' : name.startsWith('cast') || name === 'charge' || name === 'channel' ? 'cast' : 'idle');
        if (!D.anim[kind]) kind = 'idle';
        const seq = D.anim[kind];
        const S0 = STATES[name];
        const i = frameIndex(name, o.t || 0);
        const p = phaseOf(name, i);
        const slow = Math.min(seq.length - 1, Math.floor(p * seq.length));
        const pose = seq[slow];
        const cell = D.cells[pose + '_' + view] ?? D.cells['idle_' + view] ?? D.cells.idle_front;
        if (cell == null) return null;
        const H = L.pixelHelm && D.heads && atlas.defs._helms;
        const hi = H ? H.styles.indexOf(L.pixelHelm) : -1;
        const him = hi >= 0 && !broken.has('_helms');
        const hc = him ? hi * 3 + (view === 'side' ? 1 : view === 'back' ? 2 : 0) : 0;
        const row = cell / D.cols | 0;
        /* Người tự chọn ngoại hình thì ghép từ các lớp; thiếu tấm nào thì dùng bộ tranh sẵn của hệ tu */
        const K = L.custom && atlas.defs._parts && atlas.defs['k_' + L.sprite], parts = !!K && !['k_' + L.sprite, '_face', L.fem ? '_hair_f' : '_hair_m'].some(id => broken.has(id));
        const shape = (L.shape === 'tre' && (D.hd || 0) >= TamVoc.NGOAI_LE.TRE_HD ? null : L.shape) || BODY_SHAPE[L.sprite] || null;
        const who = L.sprite + (parts ? '|' + L.custom.key : D.tint ? '|' + L.robe + L.hair + L.sash + L.trim + (L.pixelHelm || '') : '') + (shape || '');
        const key = 'P:' + who + '#' + cell + (D.tint ? L.robe + L.hair + L.sash + L.trim : '') + (him ? '^' + L.pixelHelm : '') + (v.flip ? '~' : '') + (shape || '');
        let c = frames.get(key), made = null, pending = false, blank = false;
        /* Nhuộm và đổ bóng một khung cũng tốn: đông người thì chung hạn mức mỗi lượt vẽ, quá thì giữ khung trước của chính người đó */
        const wait = !c && !parts && !!D.tint && !o.force && frames.has(lastPixel.get(who)) && partTurnFull();
        if (!c && parts && ((!o.force && frames.has(lastPixel.get(who)) && partTurnFull()) || !partCompose(made = canvasOf(D.cw, D.ch), L, D, K, cell, view, him))) made = null;
        const im = c || wait ? null : parts ? made : atlasRow(L.sprite, D, row), hm = c || wait || !him ? null : atlasRow('_helms', { ...D, ...H }, hc / D.cols | 0);
        if (!c && (!im || (him && !hm))) {
            /* Tranh đang tải: tạm hiện tư thế gần nhất của người này, chưa có thì để trống (bóng dưới chân vẫn vẽ) */
            pending = true;
            const last = lastPixel.get(who);
            blank = !(last && frames.get(last));
            c = last && frames.get(last) || (blankCell && blankCell.width === D.cw ? blankCell : (blankCell = canvasOf(D.cw, D.ch)));
        } else if (!c) {
            c = made || canvasOf(D.cw, D.ch);
            const g = c.getContext('2d', D.tint && !made ? { willReadFrequently: true } : undefined);
            g.imageSmoothingEnabled = false;
            if (!made) g.drawImage(im.im, (cell % D.cols) * D.cw, im.y, D.cw, D.ch, 0, 0, D.cw, D.ch);
            if (D.tint && !made) tintCell(g, D.cw, D.ch, tintMap(D.tint, L));
            if (him) {
                const [dx, dy] = D.heads[cell] || [0, 0];
                g.drawImage(hm.im, (hc % D.cols) * D.cw, hm.y, D.cw, D.ch, dx, dy, D.cw, D.ch);
            }
            if (typeof AnhSang !== 'undefined') {
                const [ox, oy] = D.heads?.[cell] || [0, 0];
                if (shape && (kind !== 'death' || shape === 'tre')) c = AnhSang.dang(c, shape, D.ax + ox * 0.5, oy, view, !!v.flip);
                const num = h => [1, 3, 5].map(q => parseInt(h.slice(q, q + 2), 16));
                const hair = K?.ref?.hair || atlas.defs['k_' + L.sprite]?.ref?.hair || L.hair;
                c = AnhSang.nuong(c, !!v.flip, { hx: D.ax + ox, hy: HEAD_MID + oy + (D.hd || 0) + (shape === 'tre' ? TamVoc.lun(oy, D.ay) : 0), hair: Array.isArray(L.custom?.hair ? num(L.custom.hair) : hair) ? (L.custom?.hair ? num(L.custom.hair) : hair) : num(L.custom?.hair || hair), trim: [255, 214, 122] });
            }
            keepFrame(key, c);
            lastPixel.set(who, key);
        } else { frames.delete(key); frames.set(key, c); lastPixel.set(who, key); }
        const [hx, hy] = D.heads?.[cell] || [0, 0];
        const k = (D.sh || SPRITE_H) / D.fh * L.size, lun = shape === 'tre' ? TamVoc.lun(hy, D.ay) : 0;
        return { canvas: c, key, flip: v.flip, view: v.view, state: name, index: i, fw: D.cw * k, fh: D.ch * k, ax: D.ax * k, ay: D.ay * k, height: (D.fh - lun) * k, aura: L.aura, atlas: true, pixel: 2, pax: D.ax, pay: D.ay, headX: hx, headY: hy + lun + HEAD_MID + (D.hd || 0) - D.ay, pending, blank, n: S0.n };
    }

    /* Vẽ khung pixel theo bội số nguyên của pixel màn hình, chân đặt đúng vào pixel: không mờ, không rung */
    function pixelSpace(g, rec, x, y, scale = 1) {
        const T = g.getTransform();
        const nghieng = Math.abs(T.b) > 1e-6 || Math.abs(T.c) > 1e-6, sx = nghieng ? Math.hypot(T.a, T.b) : Math.abs(T.a);
        const want = sx * scale * rec.fh / rec.canvas.height;
        /* Khung đã qua TamVoc: cỡ đã tính sẵn cho khớp điểm ảnh, ở đây chỉ gọt sai số; đang phóng dần (hóa lớn, bị thu nhỏ) thì theo đúng cỡ ấy, không nhảy bậc */
        const near = Math.round(want), exact = near > 0 && Math.abs(want - near) < 0.03;
        /* Mức đồ họa thấp trên màn nhỏ: khung vẽ quá thưa để giữ 1:1, thu nhỏ theo cảnh cho người khỏi to quá khổ */
        const small = want < 0.65, n = rec.tv ? (exact ? near : want) : small ? want : Math.max(1, near);
        g.imageSmoothingEnabled = rec.tv ? !exact : small;
        /* Đang nghiêng (cúi, gật, ngã): xoay theo nhưng vẫn đúng cỡ lúc đứng thẳng, không thì người to nhỏ theo từng cử chỉ */
        if (nghieng) { const k = n / (sx || 1), f = rec.flip ? -k : k; g.setTransform(T.a * f, T.b * f, T.c * k, T.d * k, T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f); return n; }
        const flip = (T.a < 0) !== !!rec.flip;
        g.setTransform(flip ? -n : n, 0, 0, n, Math.round(T.a * x + T.e), Math.round(T.d * y + T.f));
        return n;
    }

    /* Phóng lẻ (1,4 lần...): nở gấp 3 không làm mượt rồi mới thu về, điểm ảnh đều nhau và mép vẫn gọn */
    const bigs = new WeakMap();
    function bigOf(c) {
        let b = bigs.get(c);
        if (b) return b;
        b = canvasOf(c.width * 3, c.height * 3);
        const q = b.getContext('2d');
        q.imageSmoothingEnabled = false;
        q.drawImage(c, 0, 0, b.width, b.height);
        bigs.set(c, b);
        return b;
    }

    /* sx, sy (nhún) bỏ qua: co giãn làm nhoè pixel */
    function blitPixel(g, rec, x, y, o = {}) {
        g.save();
        const ok = pixelSpace(g, rec, x, y, o.scale || 1);
        if (ok) {
            if (o.alpha != null) g.globalAlpha *= clamp(o.alpha, 0, 1);
            const c = o.canvas || rec.canvas;
            if (g.imageSmoothingEnabled && ok > 1) g.drawImage(bigOf(c), -rec.pax, -rec.pay, c.width, c.height);
            else g.drawImage(c, -rec.pax, -rec.pay);
        }
        g.restore();
        return !!ok;
    }

    function atlasFrame(L, name, v, o) {
        const D = atlas.defs && atlas.defs[L.sprite];
        if (D && D.pixel === 2) return broken.has(L.sprite) ? null : pixelFrame(L, D, name, v, o);
        const im = D && atlasImage(L.sprite);
        if (!im) return null;
        const S0 = STATES[name];
        const i = frameIndex(name, o.t || 0);
        const p = phaseOf(name, i);
        const S = atlasPose(name, p, v.view);
        let cell = D.cells[S.pose + '_' + S.view];
        if (cell == null) cell = D.cells['idle_' + S.view] ?? D.cells.idle_front;
        if (cell == null) return null;
        const sh = D.sh || SPRITE_H;                // chiều cao hiển thị của bộ tranh (nhân vật 2.5D nhỏ hơn)
        const k = sh / D.fh;                        // logical px per atlas px
        const ax = D.ax + ((D.ox && D.ox[S.pose + '_' + S.view]) || 0);   // tư thế vươn xa được vẽ lệch trong ô: tâm hông riêng
        const HD = L.helm && D.heads && atlas.defs._helms && atlas.defs._helms[L.helm];
        const him = HD && atlasImage('_helms');
        const small = !HD && D.heads && SMALL_HELMS[L.helm] ? L.helm : null;
        const key = 'A:' + L.sprite + '#' + S.pose + S.view + name + i + (him || small ? L.helm + (L.crownColor || '') : '');
        let c = frames.get(key);
        const PW = Math.ceil(D.fh * 2.2), PH = Math.ceil(D.ch + D.fh * 0.12);
        const pax = PW / 2, pay = D.ay + D.fh * 0.06;
        if (!c) {
            c = canvasOf(PW, PH);
            const g = c.getContext('2d');
            if (D.pixel) g.imageSmoothingEnabled = false;   // bộ tranh pixel: giữ điểm ảnh sắc nét
            const sx = (cell % D.cols) * D.cw, sy = Math.floor(cell / D.cols) * D.ch;
            g.translate(pax + S.dx / k, pay + S.dy / k);
            if (S.sword) {
                g.save();
                g.lineCap = 'round';
                g.shadowColor = '#bfe8ff'; g.shadowBlur = 18;
                g.strokeStyle = '#e8f4ff'; g.lineWidth = D.fh * 0.022;
                g.beginPath(); g.moveTo(-D.fh * 0.3, D.fh * 0.015); g.lineTo(D.fh * 0.32, -D.fh * 0.005); g.stroke();
                g.strokeStyle = '#3a3226'; g.lineWidth = D.fh * 0.03;
                g.beginPath(); g.moveTo(-D.fh * 0.3, D.fh * 0.015); g.lineTo(-D.fh * 0.2, D.fh * 0.012); g.stroke();
                g.restore();
            }
            g.rotate(S.rot);
            g.scale(1, S.sy);
            g.drawImage(im, sx, sy, D.cw, D.ch, -ax, -D.ay, D.cw, D.ch);
            if (him) atlasHelm(g, him, HD, D, S, ax - D.ax);
            else if (small) atlasSmallHelm(g, small, D, S, ax - D.ax, L.crownColor);
            frames.set(key, c);
            if (frames.size > ACTION_PAINT_CAP) frames.delete(frames.keys().next().value);
        } else {
            frames.delete(key); frames.set(key, c);
        }
        const z = L.size;
        return { canvas: c, key, flip: v.flip, view: v.view, state: name, index: i, fw: PW * k * z, fh: PH * k * z, ax: pax * k * z, ay: pay * k * z, height: sh * z, aura: L.aura, atlas: true, pixel: !!D.pixel, n: S0.n };
    }

    function waiting(L, name, v) {
        const D = { cw: 164, ch: 100, ax: 74, ay: 92, fh: 78 }, k = 62 / 78;
        if (!blankCell || blankCell.width !== D.cw) blankCell = canvasOf(D.cw, D.ch);
        return { canvas: blankCell, key: 'atlas:wait', flip: v.flip, view: v.view, state: name, index: 0, fw: D.cw * k, fh: D.ch * k, ax: D.ax * k, ay: D.ay * k, height: 62, aura: null, atlas: true, pixel: 2, pax: D.ax, pay: D.ay, headX: 0, headY: HEAD_MID - D.ay, pending: true, blank: true, n: STATES[name].n };
    }

    /* Khung của một look: lấy từ bộ nhớ, thiếu thì vẽ; quá ngân sách mỗi khung hình thì tạm dùng khung gần nhất */
    function frame(look, o = {}) {
        const L = resolve(look);
        const name = stateOf(o.state, o.castType, o, L);
        const v = viewOf(o.facing, name);
        if (L.sprite) {
            const A = atlasFrame(L, name, v, o);
            if (A) return A;
            /* Bảng khung còn đang tải: để trống một lát, đừng hiện hình vẽ tay cao lêu nghêu rồi đổi sang tranh pixel */
            if (!atlas.defs && !atlas.dead) return waiting(L, name, v);
        }
        const i = frameIndex(name, name === 'charge' ? clamp(o.chargeK ?? o.t ?? 0, 0, 1) * 0.999 : (o.t || 0));
        const rim = o.rim === undefined ? '#e6f1f4' : (o.rim || '');
        const key = L.key + '#' + v.view + name + i + rim;
        let c = frames.get(key);
        if (c) {
            frames.delete(key);
            frames.set(key, c);
        } else {
            const lk = L.key + v.view + rim;
            const fb = lastFor.get(lk);
            if (fb && !o.force && !spend()) c = fb;
            else {
                c = bake(L, v.view, name, i, rim);
                frames.set(key, c);
                if (frames.size > ACTION_PAINT_CAP) frames.delete(frames.keys().next().value);
                if (lastFor.size > 600) lastFor.clear();
                lastFor.set(lk, c);
            }
        }
        const z = L.size;
        return { canvas: c, key, flip: v.flip, view: v.view, state: name, index: i, fw: FW * z, fh: FH * z, ax: AX * z, ay: AY * z, height: HEIGHT * z, aura: L.aura };
    }

    function draw(g, look, x, y, o = {}) {
        const f = frame(look, o);
        const s = o.scale || 1;
        if (f.pixel === 2 && blitPixel(g, f, x, y, { scale: s, alpha: o.alpha })) { f.x = x; f.y = y; f.scale = s; f.top = y - f.height * s; return f; }
        g.save();
        g.translate(x, y);
        if (f.flip) g.scale(-1, 1);
        if (o.alpha != null) g.globalAlpha *= clamp(o.alpha, 0, 1);
        if (f.pixel) g.imageSmoothingEnabled = false;
        g.drawImage(f.canvas, -f.ax * s, -f.ay * s, f.fw * s, f.fh * s);
        g.restore();
        f.x = x; f.y = y; f.scale = s; f.top = y - f.height * s;
        return f;
    }

    return {
        STATES, CAST_TYPES, HEIGHT, resolve, frame, draw, blitPixel, pixelSpace, stateOf, viewOf, frameIndex,
        clear() { frames.clear(); lastFor.clear(); lastPixel.clear(); },
        memory: () => ({ rows: [...rows.values()].filter(e => e.bmp).length, files: files.size, frames: frames.size, mb: Math.round(([...rows.values()].reduce((n, e) => n + (e.bmp ? e.bmp.width * e.bmp.height * 4 : 0), 0) + [...atlas.imgs.values()].reduce((n, i) => n + i.naturalWidth * i.naturalHeight * 4, 0) + [...frames.values()].reduce((n, c) => n + c.width * c.height * 4, 0)) / 1048576) }),
        size: () => frames.size
    };
})();
