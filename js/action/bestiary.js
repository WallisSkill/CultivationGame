/* ===========================================================
   BÁCH THÚ ĐỒ — quái vẽ tay thủy mặc theo từng loại MONSTER_DRAW:
   yêu thú, ma vật, u linh, thạch nhân, giao long, hỗn độn nhãn.
   Có bước đi, ra đòn, trúng đòn, ngã xuống; đầu lĩnh to hơn, yêu thú/u linh đầu lĩnh xòe chín đuôi.
   Khung vẽ một lần theo (loại, giới, bậc, trạng thái, số khung) rồi giữ lại.
=========================================================== */
const ACTION_BEAST_CAP = 220;

const ActionBestiary = (() => {
    const TAU = Math.PI * 2;
    const INK = '#14110f';
    const RES = typeof ACTION_PAINT_RES !== 'undefined' ? ACTION_PAINT_RES : 2;
    const DIMS = { normal: { fw: 160, fh: 134, ax: 80, ay: 114 }, boss: { fw: 240, fh: 214, ax: 120, ay: 184 } };
    const HEIGHTS = { beast: 52, fox: 50, wolf: 56, tiger: 58, bull: 64, generic: 60, bird: 72, turtle: 50, ape: 72, serpent: 48, demon: 78, spirit: 84, golem: 92, dragon: 66, chaos: 70 };
    const BOSS_SCALE = 1.3;
    const KINDS = ['beast', 'demon', 'spirit', 'golem', 'dragon', 'chaos'];
    const STATES = {
        idle: { n: 6, dur: 1.6, loop: true },
        walk: { n: 10, dur: 0.8, loop: true },
        attack: { n: 6, dur: 0.32 },
        hit: { n: 3, dur: 0.24, loop: true },
        death: { n: 6, dur: 0.55 }
    };
    const BOSS_IDLE = { n: 10, dur: 3.2, loop: true };
    const ALIAS = { move: 'walk', run: 'walk', fly: 'walk', fly_sword: 'walk', dodge: 'walk', cast: 'attack', parry: 'idle', stagger: 'hit', stun: 'hit', dead: 'death', die: 'death' };
    const RIM_OFFSETS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]];
    const frames = new Map();
    const lastFor = new Map();
    const rgbMemo = new Map();
    const scratch = {};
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
        if (rgbMemo.size > 2000) rgbMemo.clear();
        rgbMemo.set(c, v);
        return v;
    }

    function mix(a, b, t) {
        const x = rgb(a), y = rgb(b);
        const m = i => Math.round(x[i] + (y[i] - x[i]) * t);
        return '#' + ((1 << 24) + (m(0) << 16) + (m(1) << 8) + m(2)).toString(16).slice(1);
    }

    function shade(c, k) { return k >= 0 ? mix(c, '#ffffff', k) : mix(c, '#000000', -k); }

    function rgba(c, a) {
        const v = rgb(c);
        return `rgba(${v[0]},${v[1]},${v[2]},${clamp(a, 0, 1)})`;
    }

    function ink(g, fill, lw = 0.9, a = 0.85) {
        g.fillStyle = fill;
        g.fill();
        if (lw > 0) { g.lineWidth = lw; g.strokeStyle = rgba(INK, a); g.stroke(); }
    }

    function wash(g, c, y0, y1, hi = 0.2, lo = -0.32) {
        const gr = g.createLinearGradient(0, y0, 0, y1 === y0 ? y0 + 1 : y1);
        gr.addColorStop(0, shade(c, hi));
        gr.addColorStop(0.55, c);
        gr.addColorStop(1, shade(c, lo));
        return gr;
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

    function limb(g, ax, ay, bx, by, w1, w2) {
        const a = Math.atan2(by - ay, bx - ax);
        g.beginPath();
        g.arc(ax, ay, w1, a + Math.PI / 2, a - Math.PI / 2);
        g.arc(bx, by, w2, a - Math.PI / 2, a + Math.PI / 2);
        g.closePath();
    }

    const dir = (a, l) => [Math.sin(a) * l, Math.cos(a) * l];

    function line(g, pts, color, lw) {
        g.beginPath();
        g.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
        g.strokeStyle = color;
        g.lineWidth = lw;
        g.stroke();
    }

    function strand(g, x, y, len, segs, base, wave, phase, w0, w1, fill, o = {}) {
        const pts = [[x, y]];
        const seg = len / segs;
        let px = x, py = y;
        for (let i = 1; i <= segs; i++) {
            const k = i / segs;
            const ang = base + (o.curl || 0) * k + Math.sin(phase * TAU + i * 0.8 + (o.seed || 0)) * wave * k;
            px += Math.sin(ang) * seg;
            py += Math.cos(ang) * seg;
            pts.push([px, py]);
        }
        const Lp = [], Rp = [], last = pts.length - 1;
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
        if (o.alpha != null) { const p = g.globalAlpha; g.globalAlpha = p * o.alpha; ink(g, fill, o.lw ?? 0.5, 0.6); g.globalAlpha = p; }
        else ink(g, fill, o.lw ?? 0.5, 0.6);
        return pts;
    }

    function strikeCurve(p) {
        if (p < 0.35) return -ease(p / 0.35) * 0.6;
        if (p < 0.6) return lerp(-0.6, 1, ease((p - 0.35) / 0.25));
        return lerp(1, 0.3, (p - 0.6) / 0.4);
    }

    /* Thông số chuyển động chung cho mọi loài */
    function anim(name, p) {
        const A = { p, s: 0, c: 1, k: 0, hit: 0, die: 0, bob: 0, moving: false };
        if (name === 'walk') { A.s = Math.sin(p * TAU); A.c = Math.cos(p * TAU); A.moving = true; }
        else if (name === 'idle') A.bob = Math.sin(p * TAU);
        else if (name === 'attack') A.k = strikeCurve(p);
        else if (name === 'hit') A.hit = 1 - Math.abs(Math.sin(p * Math.PI)) * 0.4;
        else if (name === 'death') { A.die = ease(p); A.hit = 1; }
        return A;
    }

    function eyeGlow(g, x, y, C, B) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        softGlow(g, x, y, 3 + B.elite * 1.6 + (B.boss ? 3 : 0), C.acc, 0.7);
        g.restore();
        g.beginPath();
        g.arc(x, y, 1.1, 0, TAU);
        g.fillStyle = shade(C.acc, 0.5);
        g.fill();
    }

    /* Đuôi xòe: đầu lĩnh là lớp lụa xanh nhạt trong suốt chồng nhiều tầng, đung đưa chậm */
    function fannedTails(g, C, A, x, y, n, len, boss) {
        const pale = '#cfe6ff';
        for (let i = 0; i < n; i++) {
            const u = n > 1 ? i / (n - 1) : 0.5;
            const base = lerp(-1.35, -3.35, u) + Math.sin(A.p * TAU + i * 0.7) * (boss ? 0.09 : 0.06);
            const L = len * (0.9 + 0.2 * Math.sin(u * Math.PI));
            const ex = x + Math.sin(base) * L, ey = y + Math.cos(base) * L;
            if (boss) {
                const outer = g.createLinearGradient(x, y, ex, ey);
                outer.addColorStop(0, rgba(C.mid, 0.25));
                outer.addColorStop(0.5, rgba(pale, 0.28));
                outer.addColorStop(1, rgba('#ffffff', 0.5));
                strand(g, x, y, L * 1.04, 10, base, 0.24, A.p + i * 0.13, 3, 2.4, outer, { bulge: len * 0.13, curl: -0.25, seed: i, lw: 0.5 });
                const inner = g.createLinearGradient(x, y, ex, ey);
                inner.addColorStop(0, rgba(pale, 0.1));
                inner.addColorStop(0.7, rgba(pale, 0.45));
                inner.addColorStop(1, rgba('#ffffff', 0.75));
                strand(g, x, y, L * 0.92, 10, base, 0.26, A.p + i * 0.13 + 0.05, 1.4, 1.2, inner, { bulge: len * 0.06, curl: -0.25, seed: i, lw: 0 });
            } else {
                const gr = g.createLinearGradient(x, y, ex, ey);
                gr.addColorStop(0, C.mid);
                gr.addColorStop(0.6, C.light);
                gr.addColorStop(1, mix(C.light, '#ffffff', 0.55));
                strand(g, x, y, L, 9, base, 0.22, A.p + i * 0.13, 2.2, 1.6, gr, { bulge: len * 0.09, curl: -0.25, seed: i });
            }
            g.save();
            g.globalCompositeOperation = 'lighter';
            softGlow(g, x + Math.sin(base) * L * 0.95, y + Math.cos(base) * L * 0.95, len * 0.14, boss ? pale : C.acc, boss ? 0.45 : 0.35);
            g.restore();
        }
    }

    /* ---------- ma vật: thân lực lưỡng, sừng, cánh dơi ---------- */
    function demon(g, C, A, B) {
        const bob = A.moving ? -Math.abs(A.c) * 1.4 : A.bob * 0.6;
        g.save();
        g.translate(A.k > 0 ? A.k * 5 : A.k * 2 - A.hit * 2, bob);
        const flap = Math.sin(A.p * TAU * (A.moving ? 2 : 1)) * 0.3 + (A.k > 0 ? 0.4 * A.k : 0);
        const wing = (sx, far) => {
            const root = [sx - 3, -62];
            const arm = [root[0] - 12, root[1] - 16 - flap * 10];
            const tip = [arm[0] - 16, arm[1] + 4 - flap * 6];
            const f1 = [arm[0] - 10, arm[1] + 22], f2 = [arm[0] - 2, arm[1] + 28];
            g.beginPath();
            g.moveTo(root[0], root[1]);
            g.lineTo(arm[0], arm[1]);
            g.lineTo(tip[0], tip[1]);
            g.quadraticCurveTo(tip[0] + 2, tip[1] + 12, f1[0], f1[1]);
            g.quadraticCurveTo(f1[0] + 4, f1[1] - 2, f2[0], f2[1]);
            g.quadraticCurveTo(f2[0] + 6, f2[1] - 8, root[0] + 2, root[1] + 14);
            g.closePath();
            ink(g, rgba(far ? shade(C.dark, -0.2) : C.dark, 0.88), 0.8, 0.8);
            g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 0.6;
            g.beginPath(); g.moveTo(arm[0], arm[1]); g.lineTo(f1[0], f1[1]); g.moveTo(arm[0], arm[1]); g.lineTo(f2[0], f2[1]); g.stroke();
        };
        wing(-2, true);
        wing(2, false);
        const legDraw = (o, far) => {
            const a = A.moving ? 0.42 * Math.sin((A.p + o) * TAU) : (A.k > 0 ? (o ? -0.35 : 0.35) * A.k : 0);
            const b = A.moving ? 0.7 * Math.max(0, Math.cos((A.p + o) * TAU)) : 0.2;
            const c = far ? shade(C.mid, -0.3) : C.mid;
            const h = [o ? -2 : 2, -34];
            const k = [h[0] + dir(a + 0.3, 14)[0], h[1] + dir(a + 0.3, 14)[1]];
            const an = [k[0] + dir(a - 0.6 - b, 12)[0], k[1] + dir(a - 0.6 - b, 12)[1]];
            const toe = [an[0] + dir(a + 0.5, 9)[0], an[1] + dir(a + 0.5, 9)[1]];
            limb(g, h[0], h[1], k[0], k[1], 5, 3.6); ink(g, c, 0.9, 0.85);
            limb(g, k[0], k[1], an[0], an[1], 3.4, 2.4); ink(g, c, 0.9, 0.85);
            limb(g, an[0], an[1], toe[0], toe[1], 2.4, 1.6); ink(g, shade(c, -0.2), 0.8, 0.85);
        };
        const armDraw = (far) => {
            const swing = A.moving ? 0.35 * Math.sin((A.p + (far ? 0 : 0.5)) * TAU) : 0;
            let u = 0.25 + swing, f = 0.5 + swing;
            if (!far && A.k !== 0) { u = A.k < 0 ? lerp(0.25, 3.2, -A.k / 0.6) : lerp(3.2, 0.9, A.k); f = u - 0.3; }
            if (A.hit) { u = -0.5; f = -0.2; }
            const s = [far ? -6 : 8, -62];
            const e = [s[0] + dir(u, 14)[0], s[1] + dir(u, 14)[1]];
            const w = [e[0] + dir(f, 14)[0], e[1] + dir(f, 14)[1]];
            const c = far ? shade(C.mid, -0.3) : C.mid;
            limb(g, s[0], s[1], e[0], e[1], 4.6, 3.6); ink(g, c, 0.9, 0.85);
            limb(g, e[0], e[1], w[0], w[1], 3.6, 2.8); ink(g, c, 0.9, 0.85);
            for (let i = -1; i <= 1; i++) {
                const a = f + i * 0.3;
                const t = [w[0] + dir(a, 6)[0], w[1] + dir(a, 6)[1]];
                limb(g, w[0], w[1], t[0], t[1], 1, 0.3); ink(g, shade(C.light, 0.4), 0.4, 0.7);
            }
            if (!far && A.k > 0.1 && A.k < 0.95) {
                g.save(); g.globalCompositeOperation = 'lighter';
                g.beginPath(); g.arc(s[0], s[1], 30, -Math.PI / 2 - 0.6, -Math.PI / 2 + 2.4 * A.k); g.strokeStyle = rgba(C.acc, 0.55 * (1 - A.k * 0.6)); g.lineWidth = 4; g.stroke();
                g.restore();
            }
        };
        armDraw(true);
        legDraw(0.5, true);
        legDraw(0, false);
        g.beginPath();
        g.moveTo(-8, -34); g.quadraticCurveTo(-14, -48, -10, -64); g.quadraticCurveTo(0, -70, 12, -66);
        g.quadraticCurveTo(16, -56, 10, -44); g.quadraticCurveTo(8, -36, 6, -33); g.closePath();
        ink(g, wash(g, C.mid, -70, -33, 0.18, -0.35), 1, 0.9);
        g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(2, -60); g.quadraticCurveTo(6, -54, 4, -48); g.moveTo(-4, -50); g.quadraticCurveTo(0, -46, 4, -44); g.stroke();
        if (B.elite >= 1) { g.strokeStyle = rgba(C.acc, 0.7); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-6, -58); g.lineTo(-2, -52); g.lineTo(-6, -46); g.stroke(); }
        g.save();
        g.translate(6, -68);
        g.rotate(A.hit ? -0.3 : A.k > 0 ? 0.15 * A.k : A.bob * 0.04);
        g.beginPath(); g.moveTo(-2, -4); g.quadraticCurveTo(-8, -14, -14, -12); g.quadraticCurveTo(-8, -10, -5, -2); g.closePath();
        ink(g, wash(g, C.light, -14, -2, 0.4, -0.2), 0.7, 0.85);
        g.beginPath(); g.moveTo(3, -5); g.quadraticCurveTo(2, -15, -4, -17); g.quadraticCurveTo(0, -12, 0, -4); g.closePath();
        ink(g, wash(g, C.light, -17, -4, 0.4, -0.2), 0.7, 0.85);
        g.beginPath(); g.moveTo(-5, -1); g.quadraticCurveTo(-5, -8, 2, -8); g.quadraticCurveTo(9, -7, 9, -1); g.lineTo(10, 3); g.quadraticCurveTo(5, 7, -1, 5); g.quadraticCurveTo(-5, 3, -5, -1); g.closePath();
        ink(g, wash(g, C.mid, -8, 6, 0.15, -0.2), 0.9, 0.9);
        const jaw = A.k > 0.2 ? 2.5 * A.k : 0.3;
        g.beginPath(); g.moveTo(2, 3); g.lineTo(9.6, 2.6 + jaw); g.lineTo(5, 3.4 + jaw); g.closePath(); g.fillStyle = '#5a0e0e'; g.fill();
        g.fillStyle = '#efe8da'; g.beginPath(); g.moveTo(6, 2.4); g.lineTo(6.8, 4.4); g.lineTo(7.4, 2.4); g.fill();
        eyeGlow(g, 4.6, -2.6, C, B);
        g.restore();
        legDraw(0.5, false);
        armDraw(false);
        g.restore();
        return { eye: [10, -70] };
    }

    /* ---------- hình thể theo tên: hồ, lang, hổ, ngưu, thú lớn, xà, long, điểu, quy, viên ---------- */
    const SHAPES = [
        [/cửu vĩ|hồ ly|hồ yêu|hồ tiên|hồ vương|hồ tộc|(^|\s)hồ(\s|$)/, 'fox'],
        [/(^|\s)(lang|sói)(\s|$)/, 'wolf'],
        [/(^|\s)(hổ|cọp|bạch ngạch|bạch hổ)(\s|$)/, 'tiger'],
        [/(^|\s)(xà|mãng|rắn)(\s|$)/, 'serpent'],
        [/(^|\s)(long|giao|rồng)(\s|$)/, 'dragon'],
        [/(^|\s)(bằng|điểu|phượng|phụng|hạc|ưng|ưng|loan|cầm|quạ|kim sí)(\s|$)/, 'bird'],
        [/(^|\s)(quy|rùa|huyền vũ)(\s|$)/, 'turtle'],
        [/(^|\s)(viên|hầu|khỉ|vượn)(\s|$)/, 'ape'],
        [/(^|\s)(ngưu|trâu|bò)(\s|$)/, 'bull']
    ];
    const TAIL_WORDS = { 'nhất': 1, 'nhị': 2, 'song': 2, 'tam': 3, 'tứ': 4, 'ngũ': 5, 'lục': 6, 'thất': 7, 'bát': 8, 'cửu': 9 };
    const BEAST_KINDS = { beast: 1, spirit: 1, dragon: 1, demon: 1 };

    function variantOf(name, kind, boss) {
        const n = String(name || '').toLowerCase();
        let shape = null;
        if (BEAST_KINDS[kind] || !kind) for (const [re, s] of SHAPES) if (re.test(n)) { shape = s; break; }
        if (!shape) shape = kind === 'beast' ? 'generic' : kind === 'dragon' ? 'dragon' : kind || 'generic';
        let tails = 0;
        if (shape === 'fox') {
            const m = n.match(/(nhất|nhị|song|tam|tứ|ngũ|lục|thất|bát|cửu)\s*vĩ/);
            tails = m ? TAIL_WORDS[m[1]] : boss ? 5 : 1;
        }
        return { shape, tails };
    }

    const QUAD = {
        fox: { bulk: 0.92, ears: 'tall', snout: 1.15, mane: 0, stripes: 0, horns: null, tail: 'brush' },
        wolf: { bulk: 1.05, ears: 'tall', snout: 1.15, mane: 1, stripes: 0, horns: null, tail: 'thick' },
        tiger: { bulk: 1.2, ears: 'round', snout: 0.82, mane: 0, stripes: 1, horns: null, tail: 'thin' },
        bull: { bulk: 1.32, ears: 'side', snout: 0.85, mane: 0, stripes: 0, horns: 'bull', tail: 'tuft', hump: 1 },
        generic: { bulk: 1.18, ears: 'tall', snout: 1, mane: 1, stripes: 0, horns: 'curl', tail: 'thick' }
    };

    function tuft(g, x, y, r, a, fill) {
        g.beginPath();
        g.moveTo(x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6);
        g.quadraticCurveTo(x + Math.cos(a + 1.2) * r, y + Math.sin(a + 1.2) * r, x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6);
        g.quadraticCurveTo(x + Math.cos(a - 1.2) * r, y + Math.sin(a - 1.2) * r, x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6);
        g.closePath();
        ink(g, fill, 0.5, 0.6);
    }

    function quad(g, C, A, B) {
        const cfg = QUAD[B.v.shape] || QUAD.generic;
        const lunge = A.k > 0 ? A.k * 9 : A.k * 4;
        const rise = A.k > 0 ? Math.sin(A.k * Math.PI) * 6 : 0;
        const bob = A.moving ? -Math.abs(A.c) * 1.5 : A.bob * 0.4;
        g.save();
        g.translate(lunge - A.hit * 2.5, -rise + bob);
        g.translate(0, -26);
        g.rotate(A.k > 0 ? -0.16 * A.k : A.hit ? -0.1 : 0);
        g.scale(cfg.bulk, cfg.bulk);
        g.translate(0, 26);
        const fur = C.mid, dark = shade(C.mid, -0.3), light = shade(C.light, 0.3);
        const tailFill = wash(g, C.mid, -50, -26, 0.25, -0.1);
        if (B.v.shape === 'fox' && B.v.tails > 1) fannedTails(g, C, A, -20, -30, B.v.tails, B.boss ? 62 : 28, B.boss);
        else if (cfg.tail === 'brush') {
            strand(g, -21, -30, 26, 7, -1.9, 0.35, A.p, 2, 1.2, tailFill, { bulge: 3.6, curl: 0.4 });
            g.beginPath(); g.arc(-21 + Math.sin(-1.5) * 24, -30 - 18, 2.2, 0, TAU); g.fillStyle = shade(C.light, 0.6); g.fill();
        } else if (cfg.tail === 'thick') strand(g, -21, -30, 20, 6, -2.2, 0.3, A.p, 2.2, 1, tailFill, { bulge: 2.2, curl: 0.5 });
        else if (cfg.tail === 'thin') {
            const pts = strand(g, -21, -30, 26, 8, -1.7, 0.4, A.p, 1.3, 0.8, fur, { curl: 0.9 });
            g.strokeStyle = rgba(INK, 0.7); g.lineWidth = 1;
            for (let i = 2; i < pts.length; i += 2) { g.beginPath(); g.arc(pts[i][0], pts[i][1], 1.4, 0, TAU); g.stroke(); }
        } else {
            strand(g, -21, -29, 14, 5, -0.6, 0.3, A.p, 0.8, 0.5, dark);
            tuft(g, -27, -20, 2.2, 1.6, dark);
        }
        const leg = (x, y, a, bend, hind, far) => {
            const c = far ? shade(C.mid, -0.3) : shade(C.mid, -0.12);
            if (hind) {
                const p1 = [x + dir(a + 0.4, 10)[0], y + dir(a + 0.4, 10)[1]];
                const p2 = [p1[0] + dir(a - 0.5 - bend, 8)[0], p1[1] + dir(a - 0.5 - bend, 8)[1]];
                const f = [p2[0] + dir(a + 0.1, 6.5)[0], p2[1] + dir(a + 0.1, 6.5)[1]];
                limb(g, x, y, p1[0], p1[1], 4.4, 2.8); ink(g, c, 0.8, 0.8);
                limb(g, p1[0], p1[1], p2[0], p2[1], 2.6, 1.9); ink(g, c, 0.7, 0.8);
                limb(g, p2[0], p2[1], f[0], f[1], 1.9, 1.7); ink(g, cfg.horns === 'bull' ? '#2a2420' : c, 0.7, 0.8);
            } else {
                const p1 = [x + dir(a, 11)[0], y + dir(a, 11)[1]];
                const f = [p1[0] + dir(a - bend, 12)[0], p1[1] + dir(a - bend, 12)[1]];
                limb(g, x, y, p1[0], p1[1], 3.6, 2.3); ink(g, c, 0.8, 0.8);
                limb(g, p1[0], p1[1], f[0], f[1], 2.2, 1.7); ink(g, cfg.horns === 'bull' ? '#2a2420' : c, 0.7, 0.8);
            }
        };
        const ph = o => A.moving ? Math.sin((A.p + o) * TAU) : 0;
        const bd = o => A.moving ? 0.8 * Math.max(0, Math.cos((A.p + o) * TAU)) : 0;
        const reach = A.k > 0 ? 0.9 * A.k : A.k * 0.3;
        leg(12, -25, 0.45 * ph(0.5) + reach, bd(0.5), false, true);
        leg(-14, -26, 0.45 * ph(0) - reach * 0.4, bd(0), true, true);
        g.beginPath();
        g.moveTo(-22, -30);
        g.quadraticCurveTo(-4, cfg.hump ? -40 : -37, 12, cfg.hump ? -37 : -33.5);
        g.quadraticCurveTo(20, -32, 22, -27);
        g.lineTo(18, -17);
        g.quadraticCurveTo(2, -13.5, -14, -18);
        g.quadraticCurveTo(-25, -21, -22, -30);
        g.closePath();
        const gr = g.createLinearGradient(0, -38, 0, -14);
        gr.addColorStop(0, shade(C.mid, -0.3)); gr.addColorStop(0.5, C.mid); gr.addColorStop(1, light);
        ink(g, gr, 1, 0.85);
        g.strokeStyle = rgba(INK, 0.35); g.lineWidth = 0.55;
        for (let i = 0; i < 6; i++) { const x = -18 + i * 6; g.beginPath(); g.moveTo(x, -34 + Math.abs(i - 2.5) * 0.5); g.quadraticCurveTo(x - 1.4, -31.5, x - 2.6, -30); g.stroke(); }
        if (cfg.stripes) {
            g.strokeStyle = rgba('#141014', 0.8); g.lineWidth = 1.3;
            for (let i = 0; i < 6; i++) { const x = -18 + i * 5.6; g.beginPath(); g.moveTo(x, -35); g.quadraticCurveTo(x - 2, -28, x + 0.6, -21); g.stroke(); }
        }
        if (B.elite >= 1 && !cfg.stripes) {
            g.strokeStyle = rgba(C.acc, 0.7); g.lineWidth = 1;
            for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-10 + i * 7, -34); g.quadraticCurveTo(-12 + i * 7, -28, -9 + i * 7, -24); g.stroke(); }
        }
        if (cfg.mane) {
            const mc = B.boss ? shade(C.light, 0.2) : shade(C.mid, -0.25);
            for (let i = 0; i < (B.boss ? 9 : 6); i++) tuft(g, 13 + i * 1.3, -33 + i * 1.6, B.boss ? 3.4 : 2.6, -2.2 + i * 0.25, mc);
        }
        g.beginPath(); g.moveTo(17, -28); g.quadraticCurveTo(22, -22, 18, -16); g.quadraticCurveTo(15, -21, 17, -28); g.closePath();
        g.fillStyle = shade(C.light, 0.55); g.fill();
        leg(12, -24, 0.45 * ph(0) + reach, bd(0), false, false);
        leg(-14, -25, 0.45 * ph(0.5) - reach * 0.4, bd(0.5), true, false);
        const jaw = A.k > 0.25 ? 0.5 * A.k : 0.04;
        const sn = cfg.snout;
        g.save();
        g.translate(18, -31);
        g.rotate(A.k > 0 ? -0.1 * A.k : A.hit ? -0.25 : A.bob * 0.03);
        g.translate(-18, 31);
        g.beginPath(); g.moveTo(15, -31); g.quadraticCurveTo(18, -38, 22, -38); g.lineTo(22, -30); g.closePath();
        ink(g, shade(C.mid, -0.1), 0.8, 0.8);
        if (cfg.horns === 'bull') {
            for (const [dx, k] of [[0, 1], [2.4, 0.8]]) { g.beginPath(); g.moveTo(22 + dx, -41); g.quadraticCurveTo(16 + dx, -47, 21 + dx, -52 * k + 1); g.quadraticCurveTo(19 + dx, -46, 25 + dx, -40); g.closePath(); ink(g, wash(g, '#e8dcc4', -52, -40, 0.3, -0.3), 0.6, 0.8); }
        } else if (cfg.horns === 'curl') {
            g.beginPath(); g.moveTo(24, -41); g.bezierCurveTo(18, -50, 10, -44, 15, -39); g.strokeStyle = wash(g, C.light, -50, -38, 0.4, -0.2); g.lineWidth = 2.2; g.stroke();
        }
        g.save(); g.translate(25, -32.5); g.rotate(jaw);
        g.beginPath(); g.moveTo(-1, 0); g.lineTo(11 * sn, -0.6); g.quadraticCurveTo(9 * sn, 1.8, 3, 2.2); g.closePath();
        ink(g, shade(C.light, 0.2), 0.7, 0.8);
        g.restore();
        if (jaw > 0.1) { g.beginPath(); g.moveTo(25, -32.5); g.lineTo(25 + 10 * sn, -33.4); g.lineTo(24 + 10 * sn, -31); g.closePath(); g.fillStyle = '#7a1a1a'; g.fill(); }
        g.beginPath();
        g.moveTo(20, -36); g.quadraticCurveTo(23, -44, 29, -41.5); g.lineTo(25 + 12 * sn, -36.2); g.quadraticCurveTo(26.4 + 12 * sn, -34.4, 24.4 + 12 * sn, -33.4); g.lineTo(25, -32.4); g.quadraticCurveTo(21, -32, 20, -36);
        g.closePath();
        ink(g, wash(g, C.mid, -44, -32, 0.1, -0.15), 0.9, 0.85);
        if (cfg.stripes) { g.strokeStyle = rgba('#141014', 0.8); g.lineWidth = 0.9; g.beginPath(); g.moveTo(23, -41); g.lineTo(25, -38); g.moveTo(26, -42); g.lineTo(27, -39); g.stroke(); }
        g.beginPath(); g.moveTo(31, -37.5); g.quadraticCurveTo(34, -35.4, 24.4 + 12 * sn, -35.8); g.strokeStyle = rgba(shade(C.light, 0.6), 0.8); g.lineWidth = 1.1; g.stroke();
        if (cfg.ears === 'round') {
            for (const x of [23, 26.6]) { g.beginPath(); g.arc(x, -42, 2.2, Math.PI, 0); g.closePath(); ink(g, shade(C.mid, -0.2), 0.6, 0.8); }
        } else if (cfg.ears === 'side') {
            g.beginPath(); g.ellipse(21, -38, 3, 1.2, -0.4, 0, TAU); ink(g, shade(C.mid, -0.2), 0.6, 0.8);
        } else for (const [a, b, c] of [[[22.6, -41.6], [23.4, -50.5], [26.8, -42.4]], [[25.4, -41.8], [28.6, -49], [29.6, -40.6]]]) {
            g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath();
            ink(g, shade(C.mid, -0.2), 0.7, 0.8);
        }
        g.beginPath(); g.arc(24.6 + 12 * sn, -35, 0.9, 0, TAU); g.fillStyle = INK; g.fill();
        if (cfg.horns === 'bull') { g.beginPath(); g.arc(25 + 12 * sn, -33.6, 1.1, 0, TAU); g.strokeStyle = '#d9b45a'; g.lineWidth = 0.6; g.stroke(); }
        eyeGlow(g, 29.2, -38.4, C, B);
        g.restore();
        g.restore();
        return { eye: [29, -38] };
    }

    /* ---------- điểu: thân thon, cánh lớn, đuôi lông dài ---------- */
    function bird(g, C, A, B) {
        const flap = A.moving ? Math.sin(A.p * TAU * 2) : Math.sin(A.p * TAU) * 0.3 + (A.k > 0 ? -A.k : 0);
        const hop = A.moving ? -Math.abs(Math.sin(A.p * TAU * 2)) * 4 - 6 : -2;
        g.save();
        g.translate(A.k > 0 ? A.k * 8 : -A.hit * 2, hop);
        const plume = (i, len) => strand(g, -14, -34, len, 8, -1.2 - i * 0.18, 0.3, A.p + i * 0.2, 1.6, 2.6, wash(g, i % 2 ? C.acc : C.light, -40, -10, 0.3, -0.2), { bulge: 1.2, curl: 0.5, seed: i });
        for (let i = 0; i < (B.boss ? 5 : 3); i++) plume(i, 34 + i * 4);
        const wing = (far) => {
            const a = -0.9 - flap * 0.9;
            const root = [far ? -4 : -2, -40];
            const span = B.boss ? 46 : 36;
            const tip = [root[0] + Math.cos(a) * span * -0.6, root[1] + Math.sin(a) * span];
            g.beginPath();
            g.moveTo(root[0] + 8, root[1]);
            g.quadraticCurveTo(root[0] - 4, tip[1] + 2, tip[0], tip[1]);
            for (let i = 0; i < 5; i++) {
                const t = i / 4;
                const fx = lerp(tip[0], root[0] - 12, t) - 4, fy = lerp(tip[1], root[1] + 12, t) + 6;
                g.lineTo(fx, fy); g.lineTo(fx + 4, fy - 3);
            }
            g.lineTo(root[0] + 6, root[1] + 4);
            g.closePath();
            const wg = g.createLinearGradient(root[0], root[1], tip[0], tip[1]);
            wg.addColorStop(0, far ? shade(C.mid, -0.3) : C.mid); wg.addColorStop(0.7, far ? C.mid : C.light); wg.addColorStop(1, shade(C.acc, 0.2));
            ink(g, wg, 0.8, 0.85);
            g.strokeStyle = rgba(INK, 0.3); g.lineWidth = 0.5;
            for (let i = 1; i < 5; i++) { const t = i / 5; g.beginPath(); g.moveTo(root[0] + 4, root[1] + 1); g.lineTo(lerp(tip[0], root[0] - 12, t) - 2, lerp(tip[1], root[1] + 12, t) + 4); g.stroke(); }
        };
        wing(true);
        for (const o of [0, 0.5]) {
            const a = A.moving ? Math.sin((A.p + o) * TAU * 2) * 0.4 : 0.1;
            const k = [-2 + o * 4 + Math.sin(a) * 6, -16];
            limb(g, -2 + o * 4, -26, k[0], k[1], 1.4, 1); ink(g, '#c9a046', 0.5, 0.7);
            limb(g, k[0], k[1], k[0] + 1, -1, 1, 0.8); ink(g, '#c9a046', 0.5, 0.7);
            for (const d of [-2.4, 0, 2.4]) line(g, [k[0] + 1, -1, k[0] + 1 + d, 0.6], '#3a2a1e', 0.6);
        }
        g.beginPath(); g.ellipse(0, -32, 15, 9, -0.15, 0, TAU);
        ink(g, wash(g, C.mid, -41, -23, 0.25, -0.25), 1, 0.85);
        g.beginPath(); g.ellipse(4, -29, 8, 5, -0.2, 0, TAU); g.fillStyle = rgba(shade(C.light, 0.4), 0.8); g.fill();
        const neck = [[10, -36], [15, -44], [16 + (A.k > 0 ? A.k * 6 : 0), -54]];
        strand(g, neck[0][0], neck[0][1], 20, 5, Math.PI - 0.5 + (A.k > 0 ? 0.4 * A.k : 0), 0.05, A.p, 4, 2.6, wash(g, C.mid, -56, -36, 0.25, -0.1), { lw: 0.8 });
        const hx = 10 + Math.sin(Math.PI - 0.5 + (A.k > 0 ? 0.4 * A.k : 0)) * 20, hy = -36 + Math.cos(Math.PI - 0.5 + (A.k > 0 ? 0.4 * A.k : 0)) * 20;
        g.beginPath(); g.ellipse(hx, hy, 4.4, 3.6, 0, 0, TAU); ink(g, wash(g, C.mid, hy - 4, hy + 4, 0.3, -0.1), 0.8, 0.85);
        g.beginPath(); g.moveTo(hx + 3, hy - 1.6); g.lineTo(hx + 11, hy + 0.6); g.lineTo(hx + 3, hy + 1.6); g.closePath(); ink(g, '#d9a520', 0.6, 0.8);
        for (let i = 0; i < 3; i++) strand(g, hx - 1, hy - 3, 9 + i * 2, 4, Math.PI + 0.9 + i * 0.25, 0.3, A.p + i * 0.3, 0.9, 0.3, C.acc, { lw: 0.3 });
        eyeGlow(g, hx + 1.2, hy - 0.6, C, B);
        wing(false);
        g.restore();
        return { eye: [hx, hy] };
    }

    /* ---------- quy: mai vòm hoa văn lục giác ---------- */
    function turtle(g, C, A, B) {
        const step = A.moving ? Math.sin(A.p * TAU) : 0;
        g.save();
        g.translate(A.k > 0 ? A.k * 4 : -A.hit * 1.5, 0);
        const legAt = (x, o, far) => {
            const s = A.moving ? Math.sin((A.p + o) * TAU) * 3 : 0;
            limb(g, x, -10, x + s, -1, 4.4, 4); ink(g, far ? shade(C.mid, -0.35) : shade(C.mid, -0.15), 0.8, 0.8);
            for (const d of [-2, 0, 2]) line(g, [x + s + d, -1, x + s + d + 0.8, 0.4], '#e8dcc4', 0.6);
        };
        legAt(-14, 0.5, true); legAt(12, 0, true);
        strand(g, -24, -12, 9, 4, -1.4, 0.2, A.p, 2, 0.6, shade(C.mid, -0.15), { lw: 0.6 });
        const neckA = Math.PI * 0.62 + (A.k > 0 ? 0.3 * A.k : 0) + step * 0.03;
        const nk = [22 + Math.sin(neckA) * 12, -14 + Math.cos(neckA) * 12];
        limb(g, 18, -14, nk[0], nk[1], 4, 3.2); ink(g, shade(C.mid, -0.1), 0.8, 0.8);
        g.beginPath(); g.ellipse(nk[0] + 3, nk[1], 5.4, 4, -0.2, 0, TAU); ink(g, wash(g, C.mid, nk[1] - 4, nk[1] + 4, 0.2, -0.1), 0.8, 0.85);
        if (A.k > 0.3) { g.beginPath(); g.moveTo(nk[0] + 5, nk[1] + 1); g.lineTo(nk[0] + 9, nk[1] + 2.4); g.lineTo(nk[0] + 5, nk[1] + 3); g.fillStyle = '#7a1a1a'; g.fill(); }
        eyeGlow(g, nk[0] + 4.6, nk[1] - 1.2, C, B);
        g.beginPath(); g.moveTo(-28, -10); g.quadraticCurveTo(-26, -42, 0, -44); g.quadraticCurveTo(26, -42, 28, -10); g.quadraticCurveTo(0, -4, -28, -10); g.closePath();
        const sh = C.dark;
        ink(g, wash(g, mix(sh, '#5a4a2a', 0.4), -44, -8, 0.3, -0.3), 1.2, 0.9);
        g.strokeStyle = rgba(shade(C.acc, -0.1), 0.6); g.lineWidth = 0.8;
        const hex = (cx, cy, r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.7; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.stroke(); };
        hex(0, -30, 7); hex(-14, -24, 6); hex(14, -24, 6); hex(-7, -38, 4.6); hex(7, -38, 4.6); hex(-21, -15, 4.6); hex(21, -15, 4.6);
        g.beginPath(); g.moveTo(-28, -10); g.quadraticCurveTo(0, -3.4, 28, -10); g.strokeStyle = rgba(C.light, 0.8); g.lineWidth = 1.6; g.stroke();
        if (B.boss || B.elite >= 2) {
            for (let i = 0; i < 5; i++) { const x = -12 + i * 6; g.beginPath(); g.moveTo(x - 2.4, -40 + Math.abs(i - 2) * 1.6); g.lineTo(x, -49 + Math.abs(i - 2) * 2.4); g.lineTo(x + 2.4, -40 + Math.abs(i - 2) * 1.6); g.closePath(); ink(g, wash(g, '#8a8070', -49, -40, 0.3, -0.3), 0.6, 0.8); }
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -30, 12, C.acc, 0.35); g.restore();
        }
        legAt(-12, 0, false); legAt(14, 0.5, false);
        g.restore();
        return { eye: [nk[0], nk[1]] };
    }

    /* ---------- viên hầu: vượn lớn đi khom, tay dài chống đất ---------- */
    function ape(g, C, A, B) {
        const bob = A.moving ? -Math.abs(A.c) * 2 : A.bob * 0.6;
        const fur = mix(C.mid, '#6b4a2a', 0.5);
        g.save();
        g.translate(A.k > 0 ? A.k * 6 : -A.hit * 2, bob);
        const arm = (far, o) => {
            let u = 0.35 + (A.moving ? Math.sin((A.p + o) * TAU) * 0.45 : 0);
            if (!far && A.k !== 0) u = A.k < 0 ? lerp(0.35, 3.1, -A.k / 0.6) : lerp(3.1, 0.9, A.k);
            if (A.hit) u = -0.5;
            const s = [far ? 0 : 8, -54];
            const e = [s[0] + dir(u, 16)[0], s[1] + dir(u, 16)[1]];
            const w = [e[0] + dir(u + 0.15, 16)[0], e[1] + dir(u + 0.15, 16)[1]];
            const c = far ? shade(fur, -0.3) : fur;
            limb(g, s[0], s[1], e[0], e[1], 5.4, 4.2); ink(g, c, 0.9, 0.85);
            limb(g, e[0], e[1], w[0], w[1], 4.2, 3.6); ink(g, c, 0.9, 0.85);
            g.beginPath(); g.ellipse(w[0], w[1], 3.6, 3, 0, 0, TAU); ink(g, shade(C.light, 0.1), 0.6, 0.8);
        };
        const leg = (o, far) => {
            const a = A.moving ? 0.45 * Math.sin((A.p + o) * TAU) : 0.1;
            const h = [o ? -4 : 2, -30];
            const k = [h[0] + dir(a + 0.5, 11)[0], h[1] + dir(a + 0.5, 11)[1]];
            const f = [k[0] + dir(a - 0.5, 12)[0], k[1] + dir(a - 0.5, 12)[1]];
            limb(g, h[0], h[1], k[0], k[1], 5, 4); ink(g, far ? shade(fur, -0.3) : fur, 0.9, 0.85);
            limb(g, k[0], k[1], f[0], f[1], 4, 3.4); ink(g, far ? shade(fur, -0.3) : fur, 0.9, 0.85);
        };
        arm(true, 0); leg(0.5, true); leg(0, false);
        g.beginPath();
        g.moveTo(-10, -28); g.quadraticCurveTo(-16, -46, -6, -60); g.quadraticCurveTo(8, -66, 16, -56); g.quadraticCurveTo(18, -42, 8, -28); g.closePath();
        ink(g, wash(g, fur, -66, -28, 0.15, -0.35), 1, 0.9);
        g.beginPath(); g.ellipse(6, -44, 6, 9, 0.2, 0, TAU); g.fillStyle = rgba(shade(C.light, 0.3), 0.75); g.fill();
        for (let i = 0; i < 8; i++) tuft(g, -12 + i * 2.4, -54 + Math.abs(i - 3.5) * 2, 2.6, -2.4 + i * 0.12, shade(fur, -0.15));
        g.save(); g.translate(14, -60); g.rotate(A.hit ? -0.3 : A.k > 0 ? 0.15 * A.k : 0);
        g.beginPath(); g.ellipse(0, 0, 6.4, 6, 0, 0, TAU); ink(g, wash(g, fur, -6, 6, 0.2, -0.2), 0.9, 0.85);
        g.beginPath(); g.ellipse(3.4, 1.4, 4, 3.6, 0, 0, TAU); ink(g, '#d9b48a', 0.6, 0.7);
        line(g, [-1, -2.6, 6, -3], INK, 1.2);
        if (A.k > 0.3) { g.beginPath(); g.ellipse(4.6, 3.4, 2, 1.4, 0, 0, TAU); g.fillStyle = '#5a0e0e'; g.fill(); }
        eyeGlow(g, 3.6, -1.4, C, B);
        g.restore();
        arm(false, 0.5);
        g.restore();
        return { eye: [18, -62] };
    }

    /* ---------- u linh: mũ trùm, màn sa trôi như sứa, lõi sáng ---------- */
    function spirit(g, C, A, B) {
        const hover = -10 + Math.sin(A.p * TAU) * 2.4 + (A.die ? A.die * 10 : 0);
        const lean = A.moving ? 0.16 : A.k > 0 ? 0.22 * A.k : A.hit ? -0.2 : 0;
        const veil = mix(C.light, '#f4f8ff', 0.45);
        const orbs = 3 + (B.elite || 0) + (B.boss ? 3 : 0);
        const orb = front => {
            for (let i = 0; i < orbs; i++) {
                const a = A.p * TAU + i * TAU / orbs;
                if ((Math.sin(a) > 0) !== front) continue;
                const x = Math.cos(a) * 24, y = -46 + hover + Math.sin(a) * 7 + Math.sin(a * 2) * 3;
                g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y, 7, C.acc, 0.75); g.restore();
                g.beginPath(); g.moveTo(x, y - 4.5); g.quadraticCurveTo(x + 2.4, y - 1, x, y + 1.6); g.quadraticCurveTo(x - 2.4, y - 1, x, y - 4.5);
                g.fillStyle = shade(C.acc, 0.6); g.fill();
            }
        };
        if (B.v.shape === 'fox' && B.v.tails > 1) fannedTails(g, C, A, -6, -38 + hover, B.v.tails, B.boss ? 60 : 30, B.boss);
        orb(false);
        g.save();
        g.translate(A.k > 0 ? A.k * 6 : -A.hit * 2, hover);
        g.translate(0, -40); g.rotate(lean); g.translate(0, 40);
        for (let i = 0; i < 7; i++) {
            const u = i / 6;
            strand(g, -12 + u * 22, -34, 30 + Math.sin(i * 1.7) * 6, 8, -0.25 - u * 0.15 - (A.moving ? 0.5 : 0) + (A.k > 0 ? -0.4 * A.k : 0), 0.45, A.p + i * 0.17, 2.8, 0.3, rgba(veil, 0.42), { lw: 0, seed: i, curl: -0.3 });
        }
        const sleeve = far => {
            const reach = A.k > 0 ? A.k : 0;
            const u = far ? 0.5 + reach * 0.9 : 0.8 + reach * 0.8;
            const s = [far ? -5 : 6, -58];
            strand(g, s[0], s[1], 24, 7, u, 0.5, A.p + (far ? 0.4 : 0), 2.2, 3.6, rgba(far ? shade(veil, -0.15) : veil, 0.6), { lw: 0.3, curl: 0.4 });
            if (reach > 0.4 && !far) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, s[0] + dir(u, 22)[0], s[1] + dir(u, 22)[1], 13 * reach, C.acc, 0.8); g.restore(); }
        };
        sleeve(true);
        g.beginPath();
        g.moveTo(2, -80);
        g.bezierCurveTo(14, -80, 16, -64, 13, -54);
        g.quadraticCurveTo(18, -40, 15, -30);
        for (let i = 0; i < 6; i++) { const x = 15 - (i + 1) * 5, y = -30 + Math.sin(A.p * TAU * 2 + i) * 2.4; g.quadraticCurveTo(x + 2.5, y + 5, x, y); }
        g.quadraticCurveTo(-16, -44, -11, -60);
        g.bezierCurveTo(-10, -74, -7, -80, 2, -80);
        g.closePath();
        const gr = g.createLinearGradient(0, -80, 0, -26);
        gr.addColorStop(0, rgba(shade(veil, 0.2), 0.95)); gr.addColorStop(0.55, rgba(veil, 0.75)); gr.addColorStop(1, rgba(C.mid, 0.3));
        ink(g, gr, 0.7, 0.55);
        g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 1, -46, 12, C.acc, 0.45); g.restore();
        g.strokeStyle = rgba(shade(veil, 0.5), 0.5); g.lineWidth = 0.5;
        for (const x of [-6, 0, 6]) { g.beginPath(); g.moveTo(x * 0.6 + 2, -72); g.quadraticCurveTo(x, -50, x * 1.3, -32); g.stroke(); }
        g.beginPath(); g.ellipse(5, -67, 5, 6.4, 0.15, 0, TAU); g.fillStyle = rgba(INK, 0.88); g.fill();
        eyeGlow(g, 4, -68, C, B);
        eyeGlow(g, 7.6, -67.4, C, B);
        sleeve(false);
        g.restore();
        orb(true);
        return { eye: [5, -66] };
    }

    /* ---------- thạch thần: thân đá nứt, phù văn phát sáng, đá vụn lơ lửng ---------- */
    function golem(g, C, A, B) {
        const stone = mix(C.mid, '#7a766c', 0.55);
        const sway = A.moving ? Math.sin(A.p * TAU) * 0.04 : 0;
        const rock = (pts, c) => {
            g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath();
            const ys = pts.map(q => q[1]);
            ink(g, wash(g, c, Math.min(...ys), Math.max(...ys), 0.22, -0.35), 1.1, 0.9);
        };
        const glowLine = (pts, w) => {
            g.save(); g.globalCompositeOperation = 'lighter';
            g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
            g.strokeStyle = rgba(C.acc, 0.85); g.lineWidth = w; g.stroke();
            g.strokeStyle = rgba('#ffffff', 0.5); g.lineWidth = w * 0.35; g.stroke();
            g.restore();
        };
        g.save();
        g.translate(A.k > 0 ? A.k * 4 : -A.hit * 2, A.moving ? -Math.abs(A.c) * 1.4 : 0);
        g.rotate(sway + (A.hit ? -0.08 : 0));
        if (B.boss || B.elite >= 2) for (let i = 0; i < 6; i++) {
            const a = A.p * TAU + i * TAU / 6, x = Math.cos(a) * 30, y = -58 + Math.sin(a) * 8;
            rock([[x - 2.4, y - 1], [x, y - 3], [x + 2.6, y - 0.6], [x + 1, y + 2.4], [x - 2, y + 1.8]], shade(stone, -0.1));
        }
        const leg = (x, o, far) => {
            const lift = A.moving ? Math.max(0, Math.sin((A.p + o) * TAU)) * 4 : 0;
            const st = A.moving ? Math.sin((A.p + o) * TAU) * 4 : 0;
            const c = far ? shade(stone, -0.3) : stone;
            rock([[x - 7 + st * 0.4, -36], [x + 7 + st * 0.4, -37], [x + 8 + st * 0.7, -20 - lift], [x - 7 + st * 0.7, -19 - lift]], c);
            rock([[x - 7.5 + st, -20 - lift], [x + 8 + st, -21 - lift], [x + 10 + st, -1 - lift], [x - 9 + st, -1 - lift]], c);
            glowLine([[x - 6 + st * 0.6, -20 - lift], [x + 6 + st * 0.6, -21 - lift]], 1);
        };
        const arm = far => {
            let u = 0.15 + (A.moving ? Math.sin((A.p + (far ? 0 : 0.5)) * TAU) * 0.25 : 0);
            if (A.k !== 0) u = A.k < 0 ? lerp(0.15, 3, -A.k / 0.6) : lerp(3, 0.7, A.k);
            if (A.hit) u = -0.4;
            const s = [far ? -16 : 16, -64];
            const e = [s[0] + dir(u, 17)[0], s[1] + dir(u, 17)[1]];
            const f = [e[0] + dir(u + 0.15, 15)[0], e[1] + dir(u + 0.15, 15)[1]];
            const c = far ? shade(stone, -0.3) : stone;
            const n = [-(e[1] - s[1]) / 17, (e[0] - s[0]) / 17];
            rock([[s[0] + n[0] * 8, s[1] + n[1] * 8], [e[0] + n[0] * 7, e[1] + n[1] * 7], [e[0] - n[0] * 7, e[1] - n[1] * 7], [s[0] - n[0] * 8, s[1] - n[1] * 8]], c);
            glowLine([e, [e[0] + 0.1, e[1] + 0.1]], 3);
            rock([[e[0] + n[0] * 6, e[1] + n[1] * 6], [f[0] + n[0] * 8, f[1] + n[1] * 8], [f[0] + dir(u, 6)[0], f[1] + dir(u, 6)[1]], [f[0] - n[0] * 8, f[1] - n[1] * 8], [e[0] - n[0] * 6, e[1] - n[1] * 6]], c);
            if (B.boss) rock([[s[0] - 4, s[1] - 6], [s[0], s[1] - 16], [s[0] + 3, s[1] - 6]], mix(C.acc, '#ffffff', 0.3));
        };
        arm(true);
        leg(-8, 0.5, true);
        leg(8, 0, false);
        rock([[-22, -66], [-8, -76], [12, -75], [24, -64], [20, -46], [12, -34], [-12, -33], [-20, -46]], stone);
        rock([[-10, -50], [10, -52], [8, -36], [-9, -35]], shade(stone, -0.12));
        g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(-8, -76); g.lineTo(-3, -64); g.lineTo(-16, -52); g.moveTo(12, -75); g.lineTo(5, -62); g.lineTo(13, -46); g.stroke();
        glowLine([[2, -70], [-3, -60], [4, -54], [-1, -44], [3, -38]], 1.6 + B.elite * 0.4);
        g.save(); g.globalCompositeOperation = 'lighter';
        g.strokeStyle = rgba(C.acc, 0.85); g.lineWidth = 0.9;
        g.beginPath(); g.arc(0, -58, 6, 0, TAU); g.stroke();
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + A.p; g.beginPath(); g.moveTo(Math.cos(a) * 6, -58 + Math.sin(a) * 6); g.lineTo(Math.cos(a) * 9, -58 + Math.sin(a) * 9); g.stroke(); }
        softGlow(g, 0, -58, 11, C.acc, 0.35);
        g.restore();
        rock([[-6, -76], [-5, -88], [3, -91], [11, -86], [11, -75]], stone);
        g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.moveTo(2, -83); g.lineTo(10, -82.4); g.strokeStyle = rgba(C.acc, 0.95); g.lineWidth = 1.6; g.stroke(); softGlow(g, 6, -82.6, 5, C.acc, 0.6); g.restore();
        g.fillStyle = rgba('#5f8a4a', 0.6); g.beginPath(); g.ellipse(-12, -68, 6, 2.2, -0.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(14, -70, 4, 1.6, 0.4, 0, TAU); g.fill();
        leg(8, 0, false);
        arm(false);
        g.restore();
        return { eye: [6, -83] };
    }

    /* ---------- long / xà: thân dài uốn, vảy, bờm, râu, sừng nai, ngọc châu ---------- */
    function dragon(g, C, A, B) {
        const serpent = B.v.shape === 'serpent';
        const N = 22;
        const pts = [];
        const ph = A.p * TAU * (A.moving ? 1 : 0.5);
        for (let i = 0; i < N; i++) {
            const lead = Math.max(0, 6 - i);
            const lungeK = A.k > 0 ? A.k * lead * 2.2 : A.k * lead * 0.7;
            const x = 34 - i * 4.4 + lungeK - A.hit * lead * 0.5;
            const y = -30 + Math.sin(i * 0.5 - ph) * (A.moving ? 8 : 5) * Math.min(1, i / 4 + 0.3) - Math.max(0, 5 - i) * (serpent ? 3.4 : 4.6) + i * 0.5 + (A.die ? A.die * lead * 2.4 : 0);
            pts.push([x, y]);
        }
        const W = i => lerp(serpent ? 5.6 : 6.4, 1.2, Math.pow(i / (N - 1), 1.1)) * (serpent ? 1.1 : 1);
        const Lp = [], Rp = [];
        for (let i = 0; i < N; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            Lp.push([pts[i][0] - dy / d * W(i), pts[i][1] + dx / d * W(i)]);
            Rp.push([pts[i][0] + dy / d * W(i), pts[i][1] - dx / d * W(i)]);
        }
        const legAt = (i, far) => {
            const p = pts[i];
            const a = A.moving ? 0.6 * Math.sin(A.p * TAU + i + (far ? Math.PI : 0)) : 0.25;
            const k = [p[0] + dir(a, 7)[0], p[1] + 3 + dir(a, 7)[1]];
            const f = [k[0] + dir(a - 0.8, 6)[0], k[1] + dir(a - 0.8, 6)[1]];
            const c = far ? shade(C.mid, -0.35) : C.mid;
            limb(g, p[0], p[1] + 2, k[0], k[1], 2.4, 1.8); ink(g, c, 0.7, 0.8);
            limb(g, k[0], k[1], f[0], f[1], 1.8, 1.2); ink(g, c, 0.7, 0.8);
            for (let j = -1; j <= 1; j++) line(g, [f[0], f[1], f[0] + 2.6 + j, f[1] + 1.8], shade(C.light, 0.5), 0.6);
            tuft(g, k[0] - 1, k[1] - 1, 1.6, Math.PI * 0.8, rgba(C.acc, 0.8));
        };
        if (!serpent) { legAt(4, true); legAt(13, true); }
        if (!serpent) for (let i = 2; i < N - 2; i += 2) {
            const p = Rp[i], q = pts[i], nx = p[0] - q[0], ny = p[1] - q[1];
            g.beginPath(); g.moveTo(p[0] - 1.6, p[1]); g.quadraticCurveTo(p[0] + nx * 0.5 - 1, p[1] + ny * 0.9, p[0] + nx * 0.7, p[1] + ny * 0.7); g.lineTo(p[0] + 1.6, p[1]); g.closePath();
            ink(g, wash(g, C.acc, p[1] - 4, p[1], 0.3, -0.2), 0.45, 0.7);
        }
        const tail = pts[N - 1];
        if (!serpent) { tuft(g, tail[0] - 1, tail[1], 3.4, Math.PI + 0.2, C.acc); tuft(g, tail[0] - 1, tail[1] + 1, 2.6, Math.PI - 0.4, shade(C.acc, -0.2)); }
        g.beginPath();
        g.moveTo(Lp[0][0], Lp[0][1]);
        for (let i = 1; i < N - 1; i++) g.quadraticCurveTo(Lp[i][0], Lp[i][1], (Lp[i][0] + Lp[i + 1][0]) / 2, (Lp[i][1] + Lp[i + 1][1]) / 2);
        g.lineTo(Lp[N - 1][0], Lp[N - 1][1]);
        g.lineTo(Rp[N - 1][0], Rp[N - 1][1]);
        for (let i = N - 2; i > 0; i--) g.quadraticCurveTo(Rp[i][0], Rp[i][1], (Rp[i][0] + Rp[i - 1][0]) / 2, (Rp[i][1] + Rp[i - 1][1]) / 2);
        g.lineTo(Rp[0][0], Rp[0][1]);
        g.closePath();
        ink(g, wash(g, C.mid, -52, -18, 0.28, -0.3), 1, 0.85);
        g.beginPath();
        for (let i = 0; i < N; i++) i ? g.lineTo(Lp[i][0], Lp[i][1] - 0.6) : g.moveTo(Lp[i][0], Lp[i][1] - 0.6);
        g.strokeStyle = rgba(shade(C.light, 0.55), 0.8); g.lineWidth = 1.8; g.stroke();
        g.strokeStyle = rgba(INK, 0.28); g.lineWidth = 0.45;
        for (let i = 1; i < N - 2; i++) { const m = [(Lp[i][0] + Rp[i][0]) / 2, (Lp[i][1] + Rp[i][1]) / 2]; g.beginPath(); g.arc(m[0], m[1], W(i) * 0.55, 0.4, Math.PI - 0.4); g.stroke(); }
        if (!serpent) { legAt(4, false); legAt(13, false); }
        const h = pts[0];
        const ha = Math.atan2(pts[0][1] - pts[2][1], pts[0][0] - pts[2][0]) * 0.5;
        g.save();
        g.translate(h[0], h[1]);
        g.rotate(ha);
        const sc = B.boss ? 1.25 : 1.1;
        g.scale(sc, sc);
        if (!serpent) {
            for (let i = 0; i < 5; i++) tuft(g, -2 - i * 1.4, -3 + i * 1.6, 3.2, Math.PI + 0.6 + i * 0.2, i % 2 ? C.acc : shade(C.acc, -0.15));
        }
        const jaw = A.k > 0.2 ? 0.5 * A.k : 0.06;
        g.save(); g.translate(1, 2); g.rotate(jaw);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(13, 0.6); g.quadraticCurveTo(10, 3.4, 2, 3.2); g.closePath(); ink(g, shade(C.light, 0.15), 0.6, 0.8);
        if (!serpent) { tuft(g, 4, 3.4, 2.2, 1.7, shade(C.light, 0.4)); }
        g.restore();
        if (jaw > 0.1) { g.beginPath(); g.moveTo(2, 2); g.lineTo(14, 1.8); g.lineTo(13, 5); g.closePath(); g.fillStyle = '#7a1a1a'; g.fill(); }
        g.beginPath();
        g.moveTo(-4, 2.4); g.quadraticCurveTo(-4.4, -6, 3, -6.6); g.quadraticCurveTo(8, -6.4, 11, -4.2); g.lineTo(15.4, -2.6); g.quadraticCurveTo(17, -0.8, 15, 1.4); g.lineTo(2, 2.6); g.closePath();
        ink(g, wash(g, C.mid, -7, 2.6, 0.25, -0.2), 0.9, 0.85);
        line(g, [4, -5.6, 13, -2.8], rgba(shade(C.light, 0.6), 0.7), 0.6);
        if (!serpent) {
            g.strokeStyle = wash(g, '#e8dcc4', -18, -5, 0.3, -0.25); g.lineWidth = 1.3;
            g.beginPath(); g.moveTo(1, -6); g.quadraticCurveTo(-2, -12, -7, -16); g.moveTo(-2.4, -10.4); g.lineTo(-5.6, -9.6); g.moveTo(-4.6, -13.6); g.lineTo(-3.4, -17);
            g.moveTo(4, -6.4); g.quadraticCurveTo(3, -12.4, -0.6, -17); g.moveTo(2.6, -11); g.lineTo(5.4, -13.4); g.stroke();
            strand(g, 14.6, 0, 22, 8, 0.8, 0.5, A.p, 0.55, 0.12, INK, { lw: 0, curl: 1.4 });
            strand(g, 13.4, -2.6, 18, 7, 1.6, 0.5, A.p + 0.4, 0.5, 0.12, INK, { lw: 0, curl: -0.9 });
        } else {
            g.beginPath(); g.moveTo(15, 0.8); g.lineTo(19, 0.2); g.moveTo(15, 0.8); g.lineTo(19, 2); g.strokeStyle = '#c23a3a'; g.lineWidth = 0.5; g.stroke();
        }
        eyeGlow(g, 7, -3.6, C, B);
        g.restore();
        if (!serpent && (B.boss || B.elite >= 1)) {
            const px = h[0] + 20 + Math.sin(A.p * TAU) * 2, py = h[1] - 8 + Math.cos(A.p * TAU) * 2;
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, px, py, 9, C.acc, 0.6); g.restore();
            g.beginPath(); g.arc(px, py, 3.2, 0, TAU);
            const pg = g.createRadialGradient(px - 1, py - 1, 0.3, px, py, 3.4); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.5, shade(C.acc, 0.4)); pg.addColorStop(1, shade(C.acc, -0.3));
            ink(g, pg, 0.5, 0.6);
        }
        return { eye: [h[0] + 6, h[1] - 3] };
    }

    /* ---------- hỗn độn: Đế Giang không mặt, sáu chân bốn cánh, thân tinh vân ---------- */
    function chaos(g, C, A, B) {
        const bob = -8 + Math.sin(A.p * TAU) * 2 + (A.die ? A.die * 12 : 0);
        const cy = -40 + bob;
        g.save();
        g.translate(A.k > 0 ? A.k * 5 : -A.hit * 2, 0);
        const flap = Math.sin(A.p * TAU * (A.moving ? 2 : 1)) * 0.35 + (A.k > 0 ? 0.5 * A.k : 0);
        const wing = (i, far) => {
            const a = -2.2 + i * 0.5 - flap * (i ? 0.6 : 1);
            const root = [-4 + i * 4, cy - 10];
            strand(g, root[0], root[1], 30 - i * 4, 7, a, 0.25, A.p + i * 0.3, 6, 2, rgba(far ? shade(C.acc, -0.3) : C.acc, 0.55), { lw: 0.5, bulge: 3, curl: 0.4, seed: i });
        };
        wing(0, true); wing(1, true);
        for (let i = 0; i < 6; i++) {
            const o = i * 0.17;
            const x = -12 + i * 4.8;
            const a = A.moving ? 0.5 * Math.sin((A.p + o) * TAU * 1.5) : 0.15 * Math.sin(i);
            const k = [x + dir(a, 9)[0], cy + 12 + dir(a, 9)[1]];
            const f = [k[0] + dir(a - 0.6, 9)[0], k[1] + dir(a - 0.6, 9)[1]];
            limb(g, x, cy + 8, k[0], k[1], 2.4, 1.8); ink(g, shade(C.dark, i % 2 ? -0.2 : 0), 0.7, 0.8);
            limb(g, k[0], k[1], f[0], f[1], 1.8, 1.2); ink(g, shade(C.dark, i % 2 ? -0.2 : 0), 0.7, 0.8);
        }
        g.beginPath();
        g.moveTo(-20, cy + 4); g.bezierCurveTo(-24, cy - 22, 20, cy - 26, 22, cy - 2); g.bezierCurveTo(23, cy + 12, -18, cy + 16, -20, cy + 4); g.closePath();
        const neb = g.createRadialGradient(-4, cy - 8, 2, 0, cy - 2, 24);
        neb.addColorStop(0, shade(C.acc, 0.3)); neb.addColorStop(0.35, C.mid); neb.addColorStop(0.75, C.dark); neb.addColorStop(1, shade(C.dark, -0.4));
        ink(g, neb, 1.1, 0.9);
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
            const a = A.p * TAU + i * 1.6;
            g.beginPath(); g.ellipse(Math.cos(a) * 6, cy - 4 + Math.sin(a) * 4, 9 - i, 3, a, 0, TAU);
            g.strokeStyle = rgba(i % 2 ? '#ffffff' : C.acc, 0.25); g.lineWidth = 0.8; g.stroke();
        }
        g.fillStyle = '#ffffff';
        for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(Math.sin(i * 7.3) * 14, cy - 4 + Math.cos(i * 3.1) * 8, 0.5, 0, TAU); g.fill(); }
        const flare = A.k > 0.3 ? A.k : 0.2;
        softGlow(g, 4, cy - 4, 14 + 10 * flare, C.acc, 0.35 + 0.3 * flare);
        g.restore();
        wing(2, false); wing(3, false);
        if (B.boss) {
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(0, cy - 4, 34 + i * 6, 9 + i * 2, A.p * TAU * (i ? -1 : 1) * 0.2, 0, TAU); g.strokeStyle = rgba(C.acc, 0.35); g.lineWidth = 1; g.stroke(); }
            g.restore();
        }
        g.restore();
        return { eye: [4, cy - 4] };
    }

    const PAINTERS = { beast: quad, fox: quad, wolf: quad, tiger: quad, bull: quad, generic: quad, bird, turtle, ape, demon, spirit, golem, dragon, serpent: dragon, chaos };


    /* ---------- khung hình ---------- */
    function paletteOf(realm, custom) {
        if (Array.isArray(custom) && custom.length >= 3) return { id: custom.join(''), dark: custom[0], mid: custom[1], acc: custom[2], light: mix(custom[1], '#e8dcc4', 0.35) };
        let tier = { id: 'pham', palette: ['#1d3a2c', '#2f5d3f', '#7bb26a'] };
        if (typeof worldTierOfRealm === 'function') { try { tier = worldTierOfRealm(Number(realm) || 0) || tier; } catch (err) { } }
        const [dark, mid, acc] = tier.palette;
        return { id: tier.id, dark, mid, acc, light: mix(mid, '#e8dcc4', 0.35) };
    }

    function eliteOf(tier) {
        return tier === 'Thống lĩnh' ? 2 : tier === 'Tinh anh' ? 1 : 0;
    }

    function stateOf(s) {
        s = ALIAS[s] || s;
        return STATES[s] ? s : 'idle';
    }

    function defOf(name, boss) {
        return boss && name === 'idle' ? BOSS_IDLE : STATES[name];
    }

    function frameIndex(name, t, boss) {
        const S = defOf(name, boss);
        if (S.loop) return Math.floor((((t / S.dur) % 1) + 1) % 1 * S.n) % S.n;
        return clamp(Math.floor(t / S.dur * S.n), 0, S.n - 1);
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
        return budget++ < 6;
    }

    function bake(kind, C, B, name, i, rim, D) {
        const W = Math.ceil(D.fw * RES), H = Math.ceil(D.fh * RES);
        const sk = W + 'x' + H;
        let sc = scratch[sk];
        if (!sc) sc = scratch[sk] = { a: canvasOf(W, H), b: canvasOf(W, H) };
        const sg = sc.a.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.globalAlpha = 1;
        sg.globalCompositeOperation = 'source-over';
        sg.clearRect(0, 0, W, H);
        sg.setTransform(RES, 0, 0, RES, D.ax * RES, D.ay * RES);
        sg.lineJoin = 'round';
        sg.lineCap = 'round';
        const S = defOf(name, B.boss);
        const p = S.loop ? i / S.n : (S.n > 1 ? i / (S.n - 1) : 1);
        const A = anim(name, p);
        const floating = kind === 'spirit' || kind === 'chaos';
        if (A.die && !floating) {
            sg.rotate(-0.35 * A.die);
            sg.scale(1, lerp(1, 0.5, A.die));
        }
        if (A.die && floating) sg.globalAlpha = 1 - 0.45 * A.die;
        if (B.boss) sg.scale(BOSS_SCALE, BOSS_SCALE);
        (PAINTERS[kind] || beast)(sg, C, A, B);
        const hh = HEIGHTS[kind] || 60;
        const light = sg.createRadialGradient(-hh * 0.35, -hh * 0.95, hh * 0.1, 0, -hh * 0.45, hh * 1.1);
        light.addColorStop(0, 'rgba(255,248,236,0.22)');
        light.addColorStop(0.45, 'rgba(255,248,236,0)');
        light.addColorStop(0.75, 'rgba(12,10,16,0.08)');
        light.addColorStop(1, 'rgba(12,10,16,0.32)');
        sg.globalCompositeOperation = 'source-atop';
        sg.globalAlpha = 1;
        sg.fillStyle = light;
        sg.fillRect(-D.ax, -D.ay, D.fw, D.fh);
        sg.globalCompositeOperation = 'source-over';
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.globalAlpha = 1;
        const out = canvasOf(W, H);
        const og = out.getContext('2d');
        const tg = sc.b.getContext('2d');
        const tint = color => {
            tg.globalCompositeOperation = 'source-over';
            tg.clearRect(0, 0, W, H);
            tg.drawImage(sc.a, 0, 0);
            tg.globalCompositeOperation = 'source-in';
            tg.fillStyle = color;
            tg.fillRect(0, 0, W, H);
            tg.globalCompositeOperation = 'source-over';
        };
        if (rim) {
            tint(rim);
            og.globalAlpha = 0.7;
            for (const [dx, dy] of [[-1.1, 0], [0, -1.1], [-0.8, -0.8], [0.8, 0], [0, 0.8], [-0.6, 0.6], [0.6, -0.6]]) og.drawImage(sc.b, dx * RES, dy * RES);
        }
        tint('#0e0c10');
        og.globalAlpha = 0.9;
        for (const [dx, dy] of [[0.8, 0.8], [1.1, 0.3], [0.3, 1.1]]) og.drawImage(sc.b, dx * RES, dy * RES);
        og.globalAlpha = 1;
        og.drawImage(sc.a, 0, 0);
        return out;
    }

    function has(kind) {
        return !!PAINTERS[kind];
    }

    function painterOf(kind, v) {
        if (kind === 'spirit' && v.shape === 'fox') return 'spirit';
        return PAINTERS[v.shape] ? v.shape : PAINTERS[kind] ? kind : 'generic';
    }

    function frame(kind, o = {}) {
        const v = variantOf(o.name, kind, !!o.boss);
        kind = painterOf(kind, v);
        const C = paletteOf(o.realm, o.palette);
        const B = { boss: !!o.boss, elite: o.boss ? 2 : eliteOf(o.tier), v };
        const big = B.boss;
        const D = big ? DIMS.boss : DIMS.normal;
        const name = stateOf(o.state);
        const i = frameIndex(name, o.t || 0, B.boss);
        const rim = o.rim === undefined ? '#f0c9b4' : (o.rim || '');
        const base = kind + v.tails + ',' + C.id + ',' + (B.boss ? 'b' : B.elite) + ',' + rim;
        const key = base + '#' + name + i;
        let c = frames.get(key);
        if (c) {
            frames.delete(key);
            frames.set(key, c);
        } else {
            const fb = lastFor.get(base);
            if (fb && !o.force && !spend()) c = fb;
            else {
                c = bake(kind, C, B, name, i, rim, D);
                frames.set(key, c);
                if (frames.size > ACTION_BEAST_CAP) frames.delete(frames.keys().next().value);
                if (lastFor.size > 300) lastFor.clear();
                lastFor.set(base, c);
            }
        }
        const flip = o.facing === -1 || o.facing === 'left' || /left/.test(typeof o.facing === 'string' ? o.facing : '') || (typeof o.facing === 'number' && o.facing !== 1 && Math.cos(o.facing) < -0.05);
        return { canvas: c, key, flip, state: name, index: i, fw: D.fw, fh: D.fh, ax: D.ax, ay: D.ay, height: (HEIGHTS[kind] || 60) * (B.boss ? BOSS_SCALE : 1), aura: B.boss ? C.acc : null, tails: v.tails > 1, shape: v.shape };
    }

    function draw(g, kind, x, y, o = {}) {
        const f = frame(kind, o);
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
        KINDS, STATES, HEIGHTS, has, frame, variantOf, draw, stateOf, paletteOf,
        clear() { frames.clear(); lastFor.clear(); },
        size: () => frames.size
    };
})();
