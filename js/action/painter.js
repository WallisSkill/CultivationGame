/* ===========================================================
   HỌA SƯ NHÂN VẬT — vẽ người tu tiên thủy mặc bằng canvas từ đối tượng look:
   dáng thon cao, đạo bào tay rộng, đai lưng, tóc dài bay, binh khí hoặc dù giấy,
   viền mực và màu loang. Mỗi khung (look, hướng, trạng thái, số khung) vẽ một lần rồi giữ lại.
=========================================================== */
const ACTION_PAINT_RES = 1.5;
const ACTION_PAINT_CAP = 380;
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
        fly_sword: { n: 6, dur: 1.6, loop: true },
        fly: { n: 6, dur: 1.8, loop: true },
        cast_thrust: { n: 6, dur: 0.32 },
        cast_sweep: { n: 6, dur: 0.36 },
        cast_raise: { n: 6, dur: 0.9, loop: true },
        cast_lunge: { n: 5, dur: 0.25 },
        meditate: { n: 8, dur: 3.2, loop: true }
    };
    const ALIAS = { move: 'walk', sprint: 'run', dash: 'cast_lunge', stagger: 'hit', stun: 'hit', flinch: 'hit', dead: 'death', die: 'death', block: 'parry', roll: 'dodge', skill: 'cast', ride: 'fly_sword', sword: 'fly_sword', float: 'fly', sit: 'meditate', seated: 'meditate', lotus: 'meditate' };
    const CAST_TYPES = {
        bolt: 'thrust', beam: 'thrust', chain: 'thrust', blast: 'thrust', thrust: 'thrust',
        fan: 'sweep', nova: 'sweep', wave: 'sweep', vortex: 'sweep', orbit: 'sweep', sweep: 'sweep',
        rain: 'raise', summon: 'raise', swarm: 'raise', heal: 'raise', buff: 'raise', shield: 'raise', trap: 'raise', raise: 'raise',
        dash: 'lunge', lunge: 'lunge', meditate: 'meditate'
    };
    const SLASH = { sword: 1, huvo: 1, axe: 1, parasol: 1, great_axe: 1 };
    const THRUST = { spear: 1, staff: 1, ruyi: 1, rake: 1, crescent: 1, khakkhara: 1, trident: 1, firespear: 1, rod: 1, banner: 1 };
    const HELD = { fan: 1, whisk: 1, branch: 1 };
    /* Dáng người theo tranh cổ: mặt khỉ, mặt heo, mắt thứ ba, đuôi rắn, người khổng lồ, trẻ con, lão nhân, nhà sư */
    const SPECIALS = { monkey: {}, pig: {}, third_eye: {}, snake_tail: {}, giant: { size: 1.3 }, child: { size: 0.74 }, elder: {}, monk: {} };
    const PROPS = { wheels: 1, sash_ribbon: 1, dog: 1, beads: 1, gourd: 1, bull: 1, whip: 1, swords4: 1, purple: 1, lotus: 1, tears: 1, armor: 1, kasaya: 1, leaves: 1, feathers: 1 };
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
            weapon: l.weapon || (fem ? 'parasol' : null), weaponColor: col(l.weaponColor, '#c8d4e0'),
            crown: l.crown || null, crownColor: col(l.crownColor, col(l.trim, '#e6c97a')), crownStage: Number(l.crownStage) || 0,
            wing: isHex(l.wing) ? l.wing : null, aura: isHex(l.aura) ? l.aura : null, race: l.race || null,
            motif: l.motif || null, ring: ringOf(l.ringRealm), huvo: !!(l.huVoGear && l.huVoGear.armor),
            special: SPECIALS[l.special] ? l.special : null, props: {}, tail: col(l.tail, '#3e7d5a'), fire: col(l.fire, '#ff7a2a')
        };
        (Array.isArray(l.props) ? l.props : []).forEach(p => { if (PROPS[p]) r.props[p] = 1; });
        r.size = (r.special && SPECIALS[r.special].size) || clamp(Number(l.size) || 1, 0.5, 1.6);
        r.snake = r.special === 'snake_tail';
        r.armorQ = r.huvo ? 5 : qualityOf(l.robe, -0.12);
        r.weaponQ = !l.weapon ? -1 : l.weapon === 'huvo' ? 5 : qualityOf(l.weaponColor);
        r.crownQ = !l.crown ? -1 : l.crown === 'huvo' ? 5 : qualityOf(l.crownColor);
        r.rich = Math.max(r.armorQ, r.weaponQ, r.crownQ);
        r.shawl = r.aura || (fem ? shade(robe, 0.55) : r.armorQ >= 3 ? r.trim : null);
        r.inner = mix('#efe8da', robe, 0.12);
        r.trousers = mix(robe, '#e8dcc4', 0.5);
        r.key = [fem ? 'f' : 'm', r.skin, r.hair, r.hairStyle, r.eyes, robe, r.trim, r.sash, r.boots, r.beard, r.weapon, r.weaponColor,
            r.crown, r.crownColor, r.crownStage, r.wing, r.aura, r.race, r.motif, r.ring ? r.ring.realm : '', r.huvo ? 1 : 0, r.armorQ, r.weaponQ,
            r.special || '', Object.keys(r.props).sort().join('+'), r.size, r.tail, r.fire].join(',');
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
        if (wp === 'orb') { P.armF = { u: 0.4, f: 1.6 }; P.w = Math.PI; return; }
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

    function poseFor(name, p, L) {
        const P = basePose();
        const wp = L.weapon;
        P.wave = p;
        switch (name) {
            case 'idle': {
                const b = Math.sin(p * TAU);
                P.hipY = -40 + b * 0.35;
                P.sway = b * 0.8; P.hairT = 0.18 + b * 0.1; P.sleeveT = b * 0.15;
                P.armB.u = -0.06 + b * 0.03;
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
                if (SLASH[wp] && wp !== 'parasol') P.w = -0.6;
                else { holdWeapon(P, L); P.open = false; if (wp === 'parasol') { P.armF = { u: -0.55 * s + 0.2, f: -0.55 * s + 1 }; P.w = -0.9; } }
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

    function joints(P) {
        const hip = [P.hipX, P.hipY];
        const s = Math.sin(P.lean), c = Math.cos(P.lean);
        const up = (d, f = 0) => [hip[0] + s * d + c * f, hip[1] - c * d + s * f];
        const leg = (o, G) => {
            const h = [hip[0] + o, hip[1]];
            const k = [h[0] + Math.sin(G.t) * 19, h[1] + Math.cos(G.t) * 19];
            const sa = G.t - G.b;
            const a = [k[0] + Math.sin(sa) * 18.5, k[1] + Math.cos(sa) * 18.5];
            return { h, k, a, sa };
        };
        const arm = (f, A) => {
            const s0 = up(16.5, f);
            const e = [s0[0] + Math.sin(A.u) * 12.5, s0[1] + Math.cos(A.u) * 12.5];
            const w = [e[0] + Math.sin(A.f) * 11.5, e[1] + Math.cos(A.f) * 11.5];
            return { s: s0, e, w, u: A.u, f: A.f };
        };
        const ht = P.lean + P.tilt;
        const neck = up(19.5);
        const head = [neck[0] + Math.sin(ht) * 7.5, neck[1] - Math.cos(ht) * 7.5];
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
    const SIDE = { side: true, P: (x, y) => [x, y], D: (dx, dy) => [dx, dy] };
    const FRONT = { side: false, P: (x, y, l) => [l, y + x * 0.3], D: (dx, dy, s) => [s * 0.45 * Math.abs(dx), dy + dx * 0.3] };
    const BACK = { side: false, back: true, P: (x, y, l) => [l, y - x * 0.3], D: (dx, dy, s) => [s * 0.45 * Math.abs(dx), dy - dx * 0.3] };

    function shoulderW(L) { return L.special === 'giant' ? 7.6 : L.fem ? 5.2 : 6.2; }

    function armPts(A, V, side, L) {
        if (V.side) {
            const dx = A.w[0] - A.e[0], dy = A.w[1] - A.e[1], d = Math.hypot(dx, dy) || 1;
            return { s: A.s, e: A.e, w: A.w, hand: [A.w[0] + dx / d * 1.6, A.w[1] + dy / d * 1.6] };
        }
        const sw = shoulderW(L);
        const s = V.P(A.s[0], A.s[1], side * (sw - 0.6));
        const e = V.P(A.e[0], A.e[1], side * (sw + 1.8 - 3 * Math.max(0, Math.sin(A.u))));
        const w = V.P(A.w[0], A.w[1], side * (sw + 1.4 - 4.6 * Math.max(0, Math.sin(A.f))));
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

    /* ---------- tay, chân, tay áo ---------- */
    function legDraw(g, L, G, far, V, side, P) {
        const p = legPts(G, V, side, L, P);
        const tc = far ? shade(L.trousers, -0.2) : L.trousers;
        limb(g, p.h[0], p.h[1], p.k[0], p.k[1], 2.5, 2.0);
        ink(g, tc, 0.7, 0.7);
        limb(g, p.k[0], p.k[1], p.a[0], p.a[1], 2.0, 1.45);
        ink(g, tc, 0.7, 0.7);
        limb(g, p.a[0], p.a[1], p.toe[0], p.toe[1], 1.65, 1.15);
        ink(g, far ? shade(L.boots, -0.2) : L.boots, 0.6, 0.8);
    }

    function armDraw(g, L, P, A, far, V, side) {
        const p = armPts(A, V, side, L);
        const rc = far ? shade(L.robe, -0.22) : L.robe;
        limb(g, p.s[0], p.s[1], p.e[0], p.e[1], 2.5, 2.1);
        ink(g, rc, 0.7, 0.75);
        limb(g, p.e[0], p.e[1], p.w[0], p.w[1], 2.1, 1.9);
        ink(g, rc, 0.7, 0.75);
        const dx = p.w[0] - p.e[0], dy = p.w[1] - p.e[1], d = Math.hypot(dx, dy) || 1;
        const ux = dx / d, uy = dy / d;
        let nx = -uy, ny = ux;
        if (ny > 0) { nx = -nx; ny = -ny; }
        const drop = 8.6 - P.lift * 3;
        const G = V.side ? [-P.sleeveT * 5, drop] : [side * (1 + P.lift * 1.6), drop + (V.back ? 1 : -1) * P.sleeveT * 1.4];
        const b1 = [p.w[0] + nx * 2.3, p.w[1] + ny * 2.3];
        const b2 = [p.w[0] + G[0] + ux * 1.5, p.w[1] + G[1]];
        const m = [(p.e[0] + p.w[0]) / 2 + G[0] * 0.55, (p.e[1] + p.w[1]) / 2 + G[1] * 0.6];
        const cx = p.w[0] + ux * 3 + G[0] * 0.5, cy = p.w[1] + uy * 3 + G[1] * 0.5;
        g.beginPath();
        g.moveTo(p.e[0] + nx * 2, p.e[1] + ny * 2);
        g.lineTo(b1[0], b1[1]);
        g.quadraticCurveTo(cx, cy, b2[0], b2[1]);
        g.quadraticCurveTo((b2[0] + m[0]) / 2, (b2[1] + m[1]) / 2 + 1.5, m[0], m[1]);
        g.quadraticCurveTo(p.e[0] - nx * 1.5, p.e[1] - ny * 1.5 + 1, p.e[0] + nx * 2, p.e[1] + ny * 2);
        g.closePath();
        ink(g, wash(g, rc, Math.min(p.e[1], p.w[1]) - 2, Math.max(b2[1], m[1]) + 1, 0.14, -0.3), 0.75, 0.8);
        g.beginPath();
        g.moveTo(b1[0], b1[1]);
        g.quadraticCurveTo(cx, cy, b2[0], b2[1]);
        g.strokeStyle = far ? shade(L.trim, -0.2) : L.trim;
        g.lineWidth = 1.1;
        g.stroke();
        g.beginPath();
        g.moveTo(p.e[0], p.e[1] + 1);
        g.quadraticCurveTo(m[0] + 1, m[1] - 2, (b2[0] + m[0]) / 2, (b2[1] + m[1]) / 2);
        g.strokeStyle = rgba(INK, 0.25);
        g.lineWidth = 0.55;
        g.stroke();
        g.beginPath();
        g.arc(p.hand[0], p.hand[1], 1.45, 0, TAU);
        ink(g, far ? shade(L.skin, -0.12) : L.skin, 0.5, 0.6);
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
        if (wp === 'orb') {
            if (part !== 'front') return;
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
        else (WEAPONS[wp] || WEAPONS.sword)(g, c);
        g.restore();
    }

    function arcDraw(g, P, J, V, side) {
        const [a0, a1] = P.arc;
        const s = J.armF.s;
        const n = 10, R0 = 18, R1 = 41;
        const pt = (a, r) => V.side ? [s[0] + Math.sin(a) * r, s[1] + Math.cos(a) * r] : V.P(s[0] + Math.sin(a) * r, s[1] + Math.cos(a) * r, side * (6 + r * 0.3 * Math.abs(Math.sin(a))));
        g.beginPath();
        for (let i = 0; i <= n; i++) { const q = pt(lerp(a0, a1, i / n), R1); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
        for (let i = n; i >= 0; i--) { const q = pt(lerp(a0, a1, i / n), R1 - (R1 - R0) * (i / n)); g.lineTo(q[0], q[1]); }
        g.closePath();
        const tint = P.arcColor || '#f4efe2';
        g.fillStyle = rgba(tint, 0.32);
        g.fill();
        g.beginPath();
        for (let i = 0; i <= n; i++) { const q = pt(lerp(a0, a1, i / n), R1); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
        g.strokeStyle = rgba(P.arcColor ? shade(P.arcColor, 0.5) : '#ffffff', 0.55);
        g.lineWidth = 0.8;
        g.stroke();
    }

    function glowHands(g, L, P, pts) {
        const c = L.aura || '#cfe6ff';
        g.save();
        g.globalCompositeOperation = 'lighter';
        pts.forEach(p => softGlow(g, p.hand[0], p.hand[1], 6.5, c, 0.5 * P.glow));
        g.restore();
    }

    /* ---------- trang sức sau lưng ---------- */
    function ringDraw(g, L, at) {
        const R = L.ring;
        const list = R.radii.length > 5 ? [0, 1, 2, 3, 4].map(i => R.radii[Math.round(i * (R.radii.length - 1) / 4)]) : R.radii;
        g.save();
        g.globalAlpha *= R.realm === 0 ? 0.45 : 0.75;
        list.forEach((r0, i) => {
            const r = r0 * 0.4;
            g.beginPath(); g.arc(at[0], at[1], r, 0, TAU);
            g.strokeStyle = R.color; g.lineWidth = i === list.length - 1 ? 0.9 : 0.7; g.stroke();
            if (R.edge) { g.beginPath(); g.arc(at[0], at[1], r + 0.6, 0, TAU); g.strokeStyle = R.edge; g.lineWidth = 0.3; g.stroke(); }
        });
        g.restore();
    }

    function wingShape(g, x, y, dir, flap, color) {
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + dir * 12, y - 16 - flap * 3, x + dir * 24, y - 15 - flap * 4);
        g.quadraticCurveTo(x + dir * 22, y - 4, x + dir * 19, y + 6);
        g.quadraticCurveTo(x + dir * 14, y + 4, x + dir * 10, y + 14);
        g.quadraticCurveTo(x + dir * 5, y + 6, x, y + 4);
        g.closePath();
        g.fillStyle = rgba(color, 0.24);
        g.fill();
        g.strokeStyle = rgba(color, 0.5);
        g.lineWidth = 0.6;
        g.stroke();
        g.beginPath();
        g.moveTo(x, y + 1); g.lineTo(x + dir * 20, y - 11 - flap * 3);
        g.moveTo(x, y + 2); g.lineTo(x + dir * 17, y + 2);
        g.strokeStyle = rgba(color, 0.35);
        g.lineWidth = 0.45;
        g.stroke();
    }

    function shawlBack(g, L, P, J, V, aB, aF) {
        g.beginPath();
        g.moveTo(aB.e[0], aB.e[1]);
        if (V.side) g.quadraticCurveTo(J.hip[0] - 9 + P.sway * 0.5, J.hip[1] + 3, aF.e[0], aF.e[1]);
        else { const S = V.P(J.sh[0], J.sh[1], 0); g.quadraticCurveTo(S[0], S[1] - 3, aF.e[0], aF.e[1]); }
        g.strokeStyle = rgba(L.shawl, 0.85);
        g.lineWidth = 1.5;
        g.stroke();
        strand(g, aB.e[0], aB.e[1], 20, 6, V.side ? -0.1 : 0, V.side ? 0.5 * P.hairT + 0.2 : 0, 0.4, P.wave + 0.3, 0.85, 0.55, L.shawl, { alpha: 0.85, lw: 0.3, lat: V.side ? 0 : -0.5 });
    }

    function shawlFront(g, L, P, aF, V) {
        strand(g, aF.e[0], aF.e[1], 21, 6, V.side ? -0.05 : 0, V.side ? 0.5 * P.hairT + 0.25 : 0, 0.42, P.wave, 0.9, 0.55, L.shawl, { alpha: 0.9, lw: 0.3, lat: V.side ? 0 : 0.5 });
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
        } else if (hs === 0 || hs === 3) {
            const r = headPt(J, -3.4, -5.4);
            strand(g, r[0], r[1], 10, 4, -0.1 - lift, P.hairT * 0.5, 0.2, P.wave, 0.9, 0.2, L.hair);
        }
        if (L.race === 'yeu' || L.special === 'monkey') {
            const t = hipPt(J, P, -4, -1);
            yeuTail(g, L, P, t[0], t[1], -0.9, 0.5 * P.hairT + 0.1);
        }
    }

    function skirtSide(g, L, P, J) {
        const wb = hipPt(J, P, -4.1, -3.4), wf = hipPt(J, P, 3.6, -3.4);
        const F = J.legF, B = J.legB;
        const hemY = Math.min(L.fem ? -4.5 : -6.5, Math.max(F.k[1], B.k[1]) + 14);
        const sw = P.sway;
        const fx = Math.max(F.k[0] + 4.2, F.a[0] * 0.75 + 4, J.hip[0] + 7.5, B.k[0] + 4.2) + sw * 0.3;
        const bx = Math.min(B.k[0] - 4.2, B.a[0] * 0.75 - 4, J.hip[0] - 8.5, F.k[0] - 4.2) + sw;
        const mid = (fx + bx) / 2;
        g.beginPath();
        g.moveTo(wb[0], wb[1]);
        g.quadraticCurveTo(wb[0] - 4.5 + sw * 0.25, (wb[1] + hemY) / 2, bx, hemY + 0.6);
        g.quadraticCurveTo(mid, hemY + 3.2, fx, hemY - 0.4);
        g.quadraticCurveTo(fx - 1.2, (wf[1] + hemY) / 2, wf[0], wf[1]);
        g.closePath();
        ink(g, wash(g, L.robe, wb[1], hemY + 2, 0.08, -0.36), 0.8, 0.85);
        g.beginPath();
        g.moveTo(wf[0] - 0.6, wf[1] + 1);
        g.quadraticCurveTo(fx - 1.6, (wf[1] + hemY) / 2, fx - 0.6, hemY - 0.2);
        g.lineTo(fx - 3.2, hemY + 0.9);
        g.quadraticCurveTo(fx - 4, (wf[1] + hemY) / 2, wf[0] - 2, wf[1] + 1);
        g.closePath();
        g.fillStyle = L.inner;
        g.fill();
        g.beginPath();
        g.moveTo(bx, hemY + 0.6);
        g.quadraticCurveTo(mid, hemY + 3.2, fx, hemY - 0.4);
        g.strokeStyle = L.trim;
        g.lineWidth = 1.3;
        g.stroke();
        richHem(g, L, (t, off) => [lerp(bx, fx, t), hemY + 0.6 - 1 * t + 3.2 * 2 * t * (1 - t) - off]);
        g.strokeStyle = rgba(INK, 0.22);
        g.lineWidth = 0.6;
        for (const k of [0.3, 0.62]) {
            const x0 = lerp(wb[0], wf[0], k), x1 = lerp(bx, fx, k);
            g.beginPath();
            g.moveTo(x0, wb[1] + 2);
            g.quadraticCurveTo(lerp(x0, x1, 0.4) - sw * 0.2, (wb[1] + hemY) / 2, x1, hemY + 1.5);
            g.stroke();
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

    function torsoSide(g, L, P, J) {
        g.save();
        g.translate(J.hip[0], J.hip[1]);
        g.rotate(P.lean);
        const f = L.fem;
        g.beginPath();
        g.moveTo(-3.8, -2.5);
        g.quadraticCurveTo(-4.9, -10, -4.5, -15.6);
        g.quadraticCurveTo(-3.6, -17.8, -0.8, -18);
        g.lineTo(2, -17.8);
        g.quadraticCurveTo(4.1, -16.8, 4.1, -13.6);
        g.quadraticCurveTo(f ? 5.4 : 4.6, f ? -11 : -9, 3.6, -5);
        g.lineTo(3.4, -2.5);
        g.closePath();
        ink(g, wash(g, L.robe, -18, -2, 0.22, -0.18), 0.8, 0.85);
        g.beginPath(); g.moveTo(0.2, -18); g.lineTo(2.4, -17.8); g.lineTo(3.7, -10.5); g.closePath();
        g.fillStyle = L.inner; g.fill();
        g.beginPath(); g.moveTo(2.3, -17.8); g.quadraticCurveTo(3.4, -13, 4, -8.5);
        g.strokeStyle = L.trim; g.lineWidth = 1.2; g.stroke();
        g.beginPath(); g.moveTo(-0.6, -18.1); g.quadraticCurveTo(-2.8, -17.4, -4.2, -15.6);
        g.strokeStyle = rgba(L.trim, 0.8); g.lineWidth = 0.9; g.stroke();
        g.beginPath(); g.moveTo(-2.6, -14); g.quadraticCurveTo(-1.2, -9, 0.6, -6.4);
        g.strokeStyle = rgba(INK, 0.25); g.lineWidth = 0.55; g.stroke();
        motifDot(g, L, 0.4, -12.5);
        g.beginPath(); g.moveTo(-4.1, -6.8); g.lineTo(3.9, -6.6); g.lineTo(3.7, -3); g.lineTo(-3.9, -3.2); g.closePath();
        ink(g, wash(g, L.sash, -7, -3, 0.25, -0.2), 0.6, 0.8);
        g.beginPath(); g.ellipse(3.6, -4.9, 1.3, 1.6, 0, 0, TAU);
        ink(g, shade(L.sash, 0.15), 0.5, 0.7);
        torsoExtraSide(g, L);
        g.restore();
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

    function hairCapSide(g, L) {
        g.beginPath();
        g.moveTo(4.8, -8.9);
        g.bezierCurveTo(4.6, -14, -4.4, -14.2, -4.2, -7.2);
        g.quadraticCurveTo(-4, -3.6, -2.2, -2.4);
        g.lineTo(-1.2, -5.2);
        g.quadraticCurveTo(-0.4, -7.6, 0.6, -8.6);
        g.quadraticCurveTo(2.6, -10.4, 4.8, -8.9);
        g.closePath();
        ink(g, wash(g, L.hair, -13, -3, 0.25, -0.25), 0.55, 0.75);
        g.beginPath(); g.arc(0.2, -8.4, 3.4, -2.6, -1.4);
        g.strokeStyle = rgba(shade(L.hair, 0.5), 0.45); g.lineWidth = 0.5; g.stroke();
    }

    function headSide(g, L, P, J) {
        const hs = L.hairStyle;
        g.save();
        g.translate(J.neck[0], J.neck[1]);
        g.rotate(J.ht);
        if (L.special === 'child') g.scale(1.22, 1.22);
        g.beginPath(); g.rect(-1.1, -3.4, 2.4, 3.9); g.fillStyle = shade(L.skin, -0.14); g.fill();
        g.beginPath();
        g.moveTo(-3.6, -7.5);
        g.bezierCurveTo(-3.8, -12.4, 4.4, -13.6, 4.6, -8.6);
        g.quadraticCurveTo(5, -6.8, 5.3, -6.2);
        g.lineTo(4.9, -5.6);
        g.quadraticCurveTo(4.7, -4, 4.2, -3.4);
        g.quadraticCurveTo(3, -1.8, 1, -2);
        g.quadraticCurveTo(-3.4, -2.8, -3.6, -7.5);
        g.closePath();
        ink(g, wash(g, L.skin, -12, -2, 0.18, -0.08), 0.55, 0.7);
        if (L.fem) { g.save(); g.globalAlpha *= 0.5; softGlow(g, 2.8, -5.4, 1.8, '#e88888', 0.5); g.restore(); }
        g.beginPath(); g.ellipse(-0.4, -7, 0.9, 1.4, 0, 0, TAU); ink(g, shade(L.skin, -0.1), 0.35, 0.5);
        g.beginPath(); g.moveTo(2.6, -7.6); g.quadraticCurveTo(3.4, -8.2, 4.3, -7.8); g.strokeStyle = rgba(INK, 0.95); g.lineWidth = 0.6; g.stroke();
        g.beginPath(); g.arc(3.5, -7.6, 0.45, 0, TAU); g.fillStyle = L.eyes; g.fill();
        g.beginPath(); g.moveTo(2.3, -9.2); g.quadraticCurveTo(3.4, -9.9, 4.5, -9.4); g.strokeStyle = shade(L.hair, -0.2); g.lineWidth = L.fem ? 0.4 : 0.55; g.stroke();
        line(g, [4.1, -4.6, 4.7, -4.6], L.fem ? '#b8423f' : '#9a5a4c', 0.45);
        if (L.beard === 1) line(g, [4, -5.1, 4.6, -5.3, 5.1, -4.8], L.hair, 0.55);
        if (L.beard === 2) strand(g, 3.6, -3, 9, 4, 0.05, 0.2 * P.hairT, 0.15, P.wave, 1, 0.2, L.hair);
        if (hs === 5) {
            g.beginPath(); g.arc(0.6, -10.4, 1.8, -2.4, -1); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; g.stroke();
        } else {
            hairCapSide(g, L);
            if (hs === 4) {
                g.beginPath();
                g.moveTo(-3.8, -10); g.lineTo(-5.6, -11.6); g.lineTo(-3, -12.4); g.lineTo(-3.4, -14.6); g.lineTo(-0.8, -13.6); g.lineTo(0.6, -15.4); g.lineTo(1.6, -13.2); g.lineTo(3.8, -13.4); g.lineTo(3.4, -11.4);
                g.closePath(); ink(g, L.hair, 0.45, 0.7);
            } else {
                strand(g, 3.6, -9.6, 5.6, 3, 0.2, 0.15 * P.hairT, 0.12, P.wave, 0.7, 0.15, L.hair);
                strand(g, 0.4, -8.4, hs === 1 ? 13 : 9, 4, 0.08, 0.35 * P.hairT, 0.2, P.wave + 0.2, 0.9, 0.2, L.hair);
            }
            if (hs === 0 || hs === 6) {
                g.beginPath(); g.arc(-1.2, -13.6, hs === 0 ? 2.3 : 1.9, 0, TAU); ink(g, wash(g, L.hair, -16, -11, 0.3, -0.2), 0.5, 0.75);
                line(g, [-3.9, -14.3, 1.9, -13.3], '#d9b45a', 0.6);
            } else if (hs === 3) {
                g.beginPath(); g.arc(-2.8, -12.4, 2, 0, TAU); ink(g, L.hair, 0.5, 0.75);
                g.beginPath(); g.arc(1.6, -13.6, 2, 0, TAU); ink(g, L.hair, 0.5, 0.75);
                line(g, [-4.6, -11.4, -1, -13.2], '#d9b45a', 0.5);
            } else if (hs === 2) {
                g.beginPath(); g.rect(-3.9, -12.4, 1.4, 1.9); g.fillStyle = '#b5332b'; g.fill();
            }
        }
        if (L.race === 'yeu') yeuEars(g, L, [[-1.6, -12.4, -1], [1.4, -12.8, 1]]);
        headExtraSide(g, L, P);
        crownLocal(g, L, -0.2, -13.2);
        g.restore();
    }

    function paintSide(g, L, P, J) {
        const V = SIDE;
        const aB = armPts(J.armB, V, -1, L), aF = armPts(J.armF, V, 1, L);
        if (P.trail) auraTrail(g, L, P, J, V);
        if (P.wind) windLines(g, P, V, '#e8f6ff');
        propsBack(g, L, P, J, V);
        if (L.wing) wingShape(g, J.sh[0] - 2, J.sh[1] + 1, -1, Math.sin(P.wave * TAU), L.wing);
        backHairSide(g, L, P, J);
        if (L.ring) ringDraw(g, L, [J.head[0] - 1, J.head[1]]);
        crownWorld(g, L, J.head, true);
        if (L.shawl) shawlBack(g, L, P, J, V, aB, aF);
        armDraw(g, L, P, J.armB, true, V, -1);
        if (L.snake) snakeTail(g, L, P, J, V);
        else {
            legDraw(g, L, J.legB, true, V, -1, P);
            legDraw(g, L, J.legF, false, V, 1, P);
        }
        if (L.props.wheels) wheels(g, L, P, J, V);
        if (P.mount === 'sword') mountSword(g, L, P, V);
        skirtSide(g, L, P, J);
        const sr = hipPt(J, P, 3.4, -4.6);
        sashTails(g, L, P, sr[0], sr[1], 0.12 + P.lean, P.hairT * 0.45 + Math.max(0, -P.sway) * 0.06);
        torsoSide(g, L, P, J);
        headSide(g, L, P, J);
        crownWorld(g, L, J.head, false);
        weaponDraw(g, L, P, aF.hand, V, 'back');
        armDraw(g, L, P, J.armF, false, V, 1);
        weaponDraw(g, L, P, aF.hand, V, 'front');
        if (L.shawl) shawlFront(g, L, P, aF, V);
        if (P.arc) arcDraw(g, P, J, V, 1);
        if (P.glow) glowHands(g, L, P, [aF, aB]);
    }

    /* ---------- dáng chính diện / sau lưng ---------- */
    function skirtFront(g, L, P, J, V, C) {
        const { W, H, ww } = C;
        const hw = (L.fem ? 9 : 10) + Math.abs(J.legF.k[0] - J.legB.k[0]) * 0.12;
        const k = V.back ? -0.3 : 0.3;
        const hemBase = Math.min(L.fem ? -4.5 : -6.5, Math.max(J.legF.k[1], J.legB.k[1]) + 14);
        const lat = Math.sin(P.wave * TAU) * 0.8;
        const hR = [H[0] + hw + lat, hemBase + J.legF.k[0] * k];
        const hL = [H[0] - hw + lat, hemBase + J.legB.k[0] * k];
        const hM = (hR[1] + hL[1]) / 2;
        g.beginPath();
        g.moveTo(W[0] - ww, W[1]);
        g.quadraticCurveTo(H[0] - hw * 0.8, H[1] + 4, hL[0], hL[1]);
        g.quadraticCurveTo(H[0] + lat, hM + 2.6, hR[0], hR[1]);
        g.quadraticCurveTo(H[0] + hw * 0.8, H[1] + 4, W[0] + ww, W[1]);
        g.closePath();
        ink(g, wash(g, L.robe, W[1], hM + 2, 0.08, -0.36), 0.8, 0.85);
        if (!V.back) {
            g.beginPath();
            g.moveTo(W[0] + 0.4, W[1] + 1.5);
            g.quadraticCurveTo(H[0] + 1.6, H[1] + 8, H[0] + 2.6 + lat, hM + 2.2);
            g.lineTo(H[0] - 0.4 + lat, hM + 2.5);
            g.quadraticCurveTo(H[0] - 0.4, H[1] + 8, W[0] - 1, W[1] + 1.5);
            g.closePath();
            g.fillStyle = L.inner; g.fill();
        } else line(g, [W[0], W[1] + 2, H[0] + lat * 0.5, hM + 2], rgba(INK, 0.3), 0.6);
        g.beginPath(); g.moveTo(hL[0], hL[1]); g.quadraticCurveTo(H[0] + lat, hM + 2.6, hR[0], hR[1]);
        g.strokeStyle = L.trim; g.lineWidth = 1.3; g.stroke();
        richHem(g, L, (t, off) => [lerp(hL[0], hR[0], t), lerp(hL[1], hR[1], t) + 2.6 * 2 * t * (1 - t) - off]);
        g.strokeStyle = rgba(INK, 0.22); g.lineWidth = 0.6;
        for (const s of [-1, 1]) {
            g.beginPath(); g.moveTo(W[0] + s * ww * 0.6, W[1] + 2); g.quadraticCurveTo(H[0] + s * hw * 0.45, H[1] + 6, H[0] + s * hw * 0.62 + lat, hM + 1.8); g.stroke();
        }
    }

    function torsoFront(g, L, P, C, back) {
        const { S, W, sw, ww } = C;
        const my = (S[1] + W[1]) / 2;
        g.beginPath();
        g.moveTo(S[0] - sw, S[1] + 0.6);
        g.quadraticCurveTo(S[0] - sw + (L.fem ? 1 : 0.4), my, W[0] - ww, W[1]);
        g.lineTo(W[0] + ww, W[1]);
        g.quadraticCurveTo(S[0] + sw - (L.fem ? 1 : 0.4), my, S[0] + sw, S[1] + 0.6);
        g.quadraticCurveTo(S[0], S[1] - 1.8, S[0] - sw, S[1] + 0.6);
        g.closePath();
        ink(g, wash(g, L.robe, S[1] - 1, W[1], 0.22, -0.18), 0.8, 0.85);
        if (!back) {
            g.beginPath(); g.moveTo(S[0] - 2, S[1] - 0.8); g.lineTo(S[0] + 2, S[1] - 0.8); g.lineTo(S[0] + 0.3, S[1] + 6); g.closePath();
            g.fillStyle = L.inner; g.fill();
            line(g, [S[0] - 2.2, S[1] - 0.6, S[0] + 2.6, W[1] - 3], L.trim, 1.1);
            line(g, [S[0] + 2.2, S[1] - 0.6, S[0] + 0.3, S[1] + 6], shade(L.trim, -0.18), 0.9);
            motifDot(g, L, S[0] - 2.4, S[1] + 5);
        } else {
            g.beginPath(); g.moveTo(S[0] - 2.6, S[1] - 0.4); g.quadraticCurveTo(S[0], S[1] + 1, S[0] + 2.6, S[1] - 0.4);
            g.strokeStyle = L.trim; g.lineWidth = 1; g.stroke();
            line(g, [S[0], S[1] + 1, W[0], W[1] - 3], rgba(INK, 0.3), 0.55);
        }
        g.beginPath();
        g.moveTo(W[0] - ww - 0.6, W[1] - 3.2); g.lineTo(W[0] + ww + 0.6, W[1] - 3.2); g.lineTo(W[0] + ww + 0.5, W[1] + 0.4); g.lineTo(W[0] - ww - 0.5, W[1] + 0.4);
        g.closePath();
        ink(g, wash(g, L.sash, W[1] - 3.2, W[1] + 0.4, 0.25, -0.2), 0.6, 0.8);
        g.beginPath(); g.ellipse(W[0] + (back ? 0 : 1.4), W[1] - 1.4, 1.4, 1.5, 0, 0, TAU);
        ink(g, shade(L.sash, 0.15), 0.5, 0.7);
        if (back) {
            g.beginPath(); g.ellipse(W[0] - 2, W[1] - 1.6, 1.8, 1, -0.3, 0, TAU); g.ellipse(W[0] + 2, W[1] - 1.6, 1.8, 1, 0.3, 0, TAU);
            ink(g, shade(L.sash, 0.1), 0.45, 0.7);
        }
        torsoExtraFront(g, L, C, back);
    }

    function headFront(g, L, P, Hd) {
        const hs = L.hairStyle;
        g.save();
        g.translate(Hd[0], Hd[1]);
        if (L.special === 'child') g.scale(1.22, 1.22);
        g.beginPath(); g.rect(-1.2, 3.6, 2.4, 4); g.fillStyle = shade(L.skin, -0.14); g.fill();
        g.beginPath();
        g.moveTo(-4.1, -0.5);
        g.bezierCurveTo(-4.3, -7, 4.3, -7, 4.1, -0.5);
        g.quadraticCurveTo(3.6, 3.6, 0, 5.4);
        g.quadraticCurveTo(-3.6, 3.6, -4.1, -0.5);
        g.closePath();
        ink(g, wash(g, L.skin, -6, 5, 0.18, -0.08), 0.55, 0.7);
        if (L.fem) { g.save(); g.globalAlpha *= 0.5; softGlow(g, -2.4, 2, 1.6, '#e88888', 0.5); softGlow(g, 2.4, 2, 1.6, '#e88888', 0.5); g.restore(); }
        for (const s of [-1, 1]) {
            g.beginPath(); g.moveTo(s * 3, 0.2); g.quadraticCurveTo(s * 1.9, -0.6, s * 0.9, 0.1);
            g.strokeStyle = rgba(INK, 0.95); g.lineWidth = 0.55; g.stroke();
            g.beginPath(); g.arc(s * 1.9, 0.05, 0.45, 0, TAU); g.fillStyle = L.eyes; g.fill();
            g.beginPath(); g.moveTo(s * 3.2, -1.5); g.quadraticCurveTo(s * 2.2, -2.3, s * 0.9, -1.7);
            g.strokeStyle = shade(L.hair, -0.2); g.lineWidth = L.fem ? 0.4 : 0.55; g.stroke();
        }
        line(g, [0.2, 1.4, 0.5, 2.4, 0, 2.6], rgba(shade(L.skin, -0.45), 0.6), 0.4);
        line(g, [-0.7, 3.5, 0, 3.7, 0.7, 3.5], L.fem ? '#b8423f' : '#9a5a4c', 0.5);
        if (L.beard === 1) line(g, [-1.4, 3.1, 0, 2.8, 1.4, 3.1], L.hair, 0.6);
        if (L.beard === 2) strand(g, 0, 4.4, 9, 4, 0, 0, 0.12, P.wave, 1.2, 0.2, L.hair);
        if (hs === 5) {
            g.beginPath(); g.arc(-1, -4.2, 1.8, -2.6, -1.2); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; g.stroke();
        } else {
            g.beginPath();
            g.moveTo(-4.5, 0.6);
            g.bezierCurveTo(-5.3, -8.6, 5.3, -8.6, 4.5, 0.6);
            g.quadraticCurveTo(3.6, -3.8, 0.4, -4.5);
            g.quadraticCurveTo(-3.6, -3.8, -4.5, 0.6);
            g.closePath();
            ink(g, wash(g, L.hair, -7, 0, 0.28, -0.2), 0.55, 0.75);
            if (hs === 4) {
                g.beginPath(); g.moveTo(-4.4, -3); g.lineTo(-5.6, -5); g.lineTo(-3.4, -5.6); g.lineTo(-2.6, -7.8); g.lineTo(0, -6.6); g.lineTo(2.6, -7.8); g.lineTo(3.4, -5.6); g.lineTo(5.6, -5); g.lineTo(4.4, -3); g.closePath();
                ink(g, L.hair, 0.45, 0.7);
            } else {
                const len = hs === 1 ? 15 : hs === 6 ? 12 : 8;
                strand(g, -4, -1, len, 5, 0, 0, 0.14, P.wave, 1.1, 0.25, L.hair, { lat: -0.3 });
                strand(g, 4, -1, len, 5, 0, 0, 0.14, P.wave + 0.4, 1.1, 0.25, L.hair, { lat: 0.3 });
            }
            if (hs === 0 || hs === 6) {
                g.beginPath(); g.arc(0, -7.4, hs === 0 ? 2.4 : 2, 0, TAU); ink(g, wash(g, L.hair, -10, -5, 0.3, -0.2), 0.5, 0.75);
                line(g, [-3.4, -7.8, 3.4, -7.2], '#d9b45a', 0.6);
            } else if (hs === 3) {
                for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3.6, -5.8, 2, 0, TAU); ink(g, L.hair, 0.5, 0.75); }
            } else if (hs === 2) {
                g.beginPath(); g.arc(0, -7, 1.6, 0, TAU); ink(g, L.hair, 0.45, 0.7);
                g.beginPath(); g.rect(-0.8, -8.9, 1.6, 0.9); g.fillStyle = '#b5332b'; g.fill();
            }
        }
        if (L.race === 'yeu') yeuEars(g, L, [[-3, -5.4, -1], [3, -5.4, 1]]);
        headExtraFront(g, L, P);
        crownLocal(g, L, 0, -6.6);
        g.restore();
    }

    function headBack(g, L, P, Hd) {
        const hs = L.hairStyle;
        g.save();
        g.translate(Hd[0], Hd[1]);
        if (L.special === 'child') g.scale(1.22, 1.22);
        g.beginPath(); g.rect(-1.3, 3, 2.6, 4.4); g.fillStyle = shade(L.skin, -0.18); g.fill();
        for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 4.3, 0.4, 0.8, 1.3, 0, 0, TAU); ink(g, shade(L.skin, -0.1), 0.35, 0.5); }
        g.beginPath(); g.ellipse(0, -0.6, 4.4, 5.6, 0, 0, TAU);
        ink(g, hs === 5 ? wash(g, L.skin, -6, 5, 0.18, -0.12) : wash(g, L.hair, -6, 5, 0.25, -0.25), 0.55, 0.75);
        if (hs === 1 || hs === 6) {
            strand(g, 0, 1, hs === 1 ? 32 : 26, 8, 0, 0, 0.16, P.wave, hs === 1 ? 4.2 : 3.4, 1.1, L.hair);
            strand(g, -2.6, 1, hs === 1 ? 26 : 20, 7, 0, 0, 0.2, P.wave + 0.3, 1.4, 0.3, shade(L.hair, 0.08), { lat: -0.25 });
            strand(g, 2.6, 1, hs === 1 ? 26 : 20, 7, 0, 0, 0.2, P.wave + 0.6, 1.4, 0.3, shade(L.hair, 0.08), { lat: 0.25 });
        } else if (hs === 2) {
            g.beginPath(); g.rect(-0.9, -6.4, 1.8, 1); g.fillStyle = '#b5332b'; g.fill();
            strand(g, 0, -5.6, 24, 8, 0, 0, 0.25, P.wave, 1.8, 0.4, L.hair);
        } else if (hs === 4) {
            g.beginPath(); g.moveTo(-4.4, -2); g.lineTo(-5.4, -5); g.lineTo(-2.6, -6); g.lineTo(0, -8); g.lineTo(2.6, -6); g.lineTo(5.4, -5); g.lineTo(4.4, -2); g.closePath();
            ink(g, L.hair, 0.45, 0.7);
        }
        if (hs === 0 || hs === 6) {
            g.beginPath(); g.arc(0, -6.8, hs === 0 ? 2.4 : 2, 0, TAU); ink(g, wash(g, L.hair, -9, -4, 0.3, -0.2), 0.5, 0.75);
            line(g, [-3.4, -7.4, 3.4, -6.8], '#d9b45a', 0.6);
        } else if (hs === 3) {
            for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3.6, -5.4, 2, 0, TAU); ink(g, L.hair, 0.5, 0.75); }
        }
        if (hs !== 5 && hs !== 4) { g.beginPath(); g.arc(0, -1, 3.6, -2.4, -0.8); g.strokeStyle = rgba(shade(L.hair, 0.5), 0.4); g.lineWidth = 0.5; g.stroke(); }
        if (L.race === 'yeu') yeuEars(g, L, [[-3, -5, -1], [3, -5, 1]]);
        headExtraBack(g, L, P);
        crownLocal(g, L, 0, -6.4);
        g.restore();
    }

    function paintFront(g, L, P, J, back) {
        const V = back ? BACK : FRONT;
        const C = {
            S: V.P(J.sh[0], J.sh[1], 0), W: V.P(J.waist[0], J.waist[1], 0), H: V.P(J.hip[0], J.hip[1], 0), Hd: V.P(J.head[0], J.head[1], 0),
            sw: shoulderW(L), ww: L.fem ? 3.3 : 4.1
        };
        const aB = armPts(J.armB, V, -1, L), aF = armPts(J.armF, V, 1, L);
        const flap = Math.sin(P.wave * TAU);
        const legs = [[J.legB, -1], [J.legF, 1]].sort((a, b) => back ? b[0].k[0] - a[0].k[0] : a[0].k[0] - b[0].k[0]);
        if (P.trail) auraTrail(g, L, P, J, V);
        if (P.wind) windLines(g, P, V, '#e8f6ff');
        propsBack(g, L, P, J, V);
        if (!back) {
            if (L.wing) { wingShape(g, C.S[0] - 2, C.S[1] + 1, -1, flap, L.wing); wingShape(g, C.S[0] + 2, C.S[1] + 1, 1, flap, L.wing); }
            if (L.ring) ringDraw(g, L, C.Hd);
            if (L.race === 'yeu' || L.special === 'monkey') yeuTail(g, L, P, C.H[0] - 2, C.H[1], -2.2, 0, -0.4);
            if (L.hairStyle === 1 || L.hairStyle === 6) {
                const len = L.hairStyle === 1 ? 28 : 22;
                strand(g, C.Hd[0] - 3.6, C.Hd[1] - 1, len, 7, 0, 0, 0.16, P.wave, 2.4, 0.7, shade(L.hair, -0.12), { lat: -0.35 });
                strand(g, C.Hd[0] + 3.6, C.Hd[1] - 1, len, 7, 0, 0, 0.16, P.wave + 0.5, 2.4, 0.7, shade(L.hair, -0.12), { lat: 0.35 });
            }
            crownWorld(g, L, C.Hd, true);
            if (L.shawl) shawlBack(g, L, P, J, V, aB, aF);
        } else {
            weaponDraw(g, L, P, aF.hand, V, 'back', 1);
            armDraw(g, L, P, J.armB, true, V, -1);
            armDraw(g, L, P, J.armF, false, V, 1);
            weaponDraw(g, L, P, aF.hand, V, 'front', 1);
            if (L.shawl) shawlBack(g, L, P, J, V, aB, aF);
        }
        if (L.snake) snakeTail(g, L, P, J, V);
        else legs.forEach(([G, s]) => legDraw(g, L, G, false, V, s, P));
        if (L.props.wheels) wheels(g, L, P, J, V);
        if (P.mount === 'sword') mountSword(g, L, P, V);
        skirtFront(g, L, P, J, V, C);
        if (!back) sashTails(g, L, P, C.W[0] + 1.4, C.W[1] - 0.6, 0, 0, 0.2);
        torsoFront(g, L, P, C, back);
        if (back) {
            if (L.wing) { wingShape(g, C.S[0] - 2, C.S[1] + 2, -1, flap, L.wing); wingShape(g, C.S[0] + 2, C.S[1] + 2, 1, flap, L.wing); }
            sashTails(g, L, P, C.W[0], C.W[1] - 0.6, 0, 0, -0.15);
            if (L.race === 'yeu' || L.special === 'monkey') yeuTail(g, L, P, C.H[0], C.H[1] - 1, 0.3, 0, 0.5);
            crownWorld(g, L, C.Hd, true);
            headBack(g, L, P, C.Hd);
            crownWorld(g, L, C.Hd, false);
            if (L.ring) ringDraw(g, L, C.Hd);
        } else {
            armDraw(g, L, P, J.armB, true, V, -1);
            headFront(g, L, P, C.Hd);
            crownWorld(g, L, C.Hd, false);
            weaponDraw(g, L, P, aF.hand, V, 'back', 1);
            armDraw(g, L, P, J.armF, false, V, 1);
            weaponDraw(g, L, P, aF.hand, V, 'front', 1);
            if (L.shawl) shawlFront(g, L, P, aF, V);
        }
        if (P.arc) arcDraw(g, P, J, V, 1);
        if (P.glow) glowHands(g, L, P, [aF, aB]);
    }

    function paintFigure(g, L, P, view) {
        const J = joints(P);
        g.save();
        if (P.rot) {
            const [px, py] = P.pivot;
            g.translate(px, py);
            if (view === 'side') g.rotate(P.rot);
            else { const c = Math.cos(P.rot); g.scale(1, Math.abs(c) < 0.2 ? (c < 0 ? -0.2 : 0.2) : c); }
            g.translate(-px, -py);
        }
        if (view === 'side') paintSide(g, L, P, J);
        else paintFront(g, L, P, J, view === 'back');
        g.restore();
    }

    /* ---------- khung hình & bộ nhớ ---------- */
    function stateOf(s, castType) {
        s = ALIAS[s] || s;
        if (s === 'cast' && castType) {
            const c = CAST_TYPES[castType] || CAST_TYPES[ALIAS[castType]] || null;
            if (c) s = c === 'meditate' ? c : 'cast_' + c;
        }
        return STATES[s] ? s : 'idle';
    }

    function viewOf(facing) {
        if (typeof facing === 'string') {
            const flip = /left/.test(facing);
            if (/^up/.test(facing)) return { view: 'back', flip };
            if (/^down/.test(facing)) return { view: 'front', flip };
            return { view: 'side', flip };
        }
        if (facing == null || facing === 1) return { view: 'side', flip: false };
        if (facing === -1) return { view: 'side', flip: true };
        const a = Number(facing);
        if (!isFinite(a)) return { view: 'side', flip: false };
        const s = Math.sin(a), c = Math.cos(a);
        if (s > 0.74) return { view: 'front', flip: c < -0.05 };
        if (s < -0.74) return { view: 'back', flip: c < -0.05 };
        return { view: 'side', flip: c < 0 };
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
        paintFigure(sg, L, poseFor(name, phaseOf(name, i), L), view);
        sg.setTransform(1, 0, 0, 1, 0, 0);
        const out = canvasOf(W, H);
        const og = out.getContext('2d');
        if (rim) {
            const tg = tintC.getContext('2d');
            tg.globalCompositeOperation = 'source-over';
            tg.clearRect(0, 0, W, H);
            tg.drawImage(scratch, 0, 0);
            tg.globalCompositeOperation = 'source-in';
            tg.fillStyle = rim;
            tg.fillRect(0, 0, W, H);
            tg.globalCompositeOperation = 'source-over';
            og.globalAlpha = 0.8;
            const d = 1.25 * ACTION_PAINT_RES;
            RIM_OFFSETS.forEach(([dx, dy]) => og.drawImage(tintC, dx * d, dy * d));
            og.globalAlpha = 1;
        }
        og.drawImage(scratch, 0, 0);
        return out;
    }

    /* Khung của một look: lấy từ bộ nhớ, thiếu thì vẽ; quá ngân sách mỗi khung hình thì tạm dùng khung gần nhất */
    function frame(look, o = {}) {
        const L = resolve(look);
        const name = stateOf(o.state, o.castType);
        const v = viewOf(o.facing);
        const i = frameIndex(name, o.t || 0);
        const rim = o.rim === undefined ? '#e6f1f4' : (o.rim || '');
        const key = L.key + '#' + v.view + name + i + rim;
        let c = frames.get(key);
        if (c) {
            frames.delete(key);
            frames.set(key, c);
        } else {
            const lk = L.key + v.view + rim;
            const fb = lastFor.get(lk);
            if (fb && !spend()) c = fb;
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
        g.save();
        g.translate(x, y);
        if (f.flip) g.scale(-1, 1);
        if (o.alpha != null) g.globalAlpha *= clamp(o.alpha, 0, 1);
        g.drawImage(f.canvas, -f.ax * s, -f.ay * s, f.fw * s, f.fh * s);
        g.restore();
        f.x = x; f.y = y; f.scale = s; f.top = y - f.height * s;
        return f;
    }

    return {
        STATES, CAST_TYPES, HEIGHT, resolve, frame, draw, stateOf, viewOf, frameIndex,
        clear() { frames.clear(); lastFor.clear(); },
        size: () => frames.size
    };
})();
