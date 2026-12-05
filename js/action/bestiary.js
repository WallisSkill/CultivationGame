/* ===========================================================
   BÁCH THÚ ĐỒ — quái vẽ tay thủy mặc theo từng loại MONSTER_DRAW:
   yêu thú, ma vật, u linh, thạch nhân, giao long, hỗn độn nhãn.
   Có bước đi, ra đòn, trúng đòn, ngã xuống; đầu lĩnh to hơn, yêu thú/u linh đầu lĩnh xòe chín đuôi.
   Khung vẽ một lần theo (loại, giới, bậc, trạng thái, số khung) rồi giữ lại.
=========================================================== */
const ACTION_BEAST_CAP = 300;

const ActionBestiary = (() => {
    const TAU = Math.PI * 2;
    const INK = '#14110f';
    const RES = typeof ACTION_PAINT_RES !== 'undefined' ? ACTION_PAINT_RES : 1.5;
    const DIMS = { normal: { fw: 160, fh: 134, ax: 80, ay: 114 }, boss: { fw: 240, fh: 214, ax: 120, ay: 184 } };
    const HEIGHTS = { beast: 52, demon: 78, spirit: 76, golem: 78, dragon: 70, chaos: 74 };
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

    /* ---------- yêu thú: hồ lang bốn chân ---------- */
    function beast(g, C, A, B) {
        const lunge = A.k > 0 ? A.k * 9 : A.k * 4;
        const rise = A.k > 0 ? Math.sin(A.k * Math.PI) * 6 : 0;
        const recoil = A.hit ? -2.5 * A.hit : 0;
        const bob = A.moving ? -Math.abs(A.c) * 1.5 : A.bob * 0.4;
        g.save();
        g.translate(lunge + recoil, -rise + bob);
        g.translate(0, -26);
        g.rotate(A.k > 0 ? -0.16 * A.k : A.hit ? -0.1 : 0);
        g.translate(0, 26);
        const tails = B.boss ? 9 : B.elite >= 2 ? 3 : 1;
        if (tails > 1) fannedTails(g, C, A, -20, -30, tails, B.boss ? 66 : 26, B.boss);
        else strand(g, -21, -30, 24, 7, -1.9, 0.35, A.p, 2, 1.2, wash(g, C.mid, -50, -26, 0.25, -0.1), { bulge: 3.2, curl: 0.4 });
        const leg = (x, y, a, bend, hind, far) => {
            const c = far ? shade(C.mid, -0.3) : shade(C.mid, -0.12);
            if (hind) {
                const p1 = [x + dir(a + 0.4, 10)[0], y + dir(a + 0.4, 10)[1]];
                const p2 = [p1[0] + dir(a - 0.5 - bend, 8)[0], p1[1] + dir(a - 0.5 - bend, 8)[1]];
                const f = [p2[0] + dir(a + 0.1, 6.5)[0], p2[1] + dir(a + 0.1, 6.5)[1]];
                limb(g, x, y, p1[0], p1[1], 4.2, 2.6); ink(g, c, 0.8, 0.8);
                limb(g, p1[0], p1[1], p2[0], p2[1], 2.4, 1.8); ink(g, c, 0.7, 0.8);
                limb(g, p2[0], p2[1], f[0], f[1], 1.8, 1.6); ink(g, c, 0.7, 0.8);
            } else {
                const p1 = [x + dir(a, 11)[0], y + dir(a, 11)[1]];
                const f = [p1[0] + dir(a - bend, 12)[0], p1[1] + dir(a - bend, 12)[1]];
                limb(g, x, y, p1[0], p1[1], 3.4, 2.2); ink(g, c, 0.8, 0.8);
                limb(g, p1[0], p1[1], f[0], f[1], 2.1, 1.6); ink(g, c, 0.7, 0.8);
            }
        };
        const ph = (o) => A.moving ? Math.sin((A.p + o) * TAU) : 0;
        const bd = (o) => A.moving ? 0.8 * Math.max(0, Math.cos((A.p + o) * TAU)) : 0;
        const reach = A.k > 0 ? 0.9 * A.k : A.k * 0.3;
        leg(12, -25, 0.45 * ph(0.5) + reach, bd(0.5), false, true);
        leg(-14, -26, 0.45 * ph(0) - reach * 0.4, bd(0), true, true);
        g.beginPath();
        g.moveTo(-22, -30);
        g.quadraticCurveTo(-4, -37, 12, -33.5);
        g.quadraticCurveTo(20, -32, 22, -27);
        g.lineTo(18, -17);
        g.quadraticCurveTo(2, -13.5, -14, -18);
        g.quadraticCurveTo(-25, -21, -22, -30);
        g.closePath();
        const gr = g.createLinearGradient(0, -37, 0, -14);
        gr.addColorStop(0, shade(C.mid, -0.28)); gr.addColorStop(0.5, C.mid); gr.addColorStop(1, shade(C.light, 0.25));
        ink(g, gr, 1, 0.85);
        g.strokeStyle = rgba(INK, 0.4);
        g.lineWidth = 0.6;
        for (let i = 0; i < 5; i++) { const x = -16 + i * 6; g.beginPath(); g.moveTo(x, -34 + Math.abs(i - 2) * 0.6); g.lineTo(x - 2.4, -30.5); g.stroke(); }
        if (B.elite >= 1) {
            g.strokeStyle = rgba(C.acc, 0.7); g.lineWidth = 1;
            for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-10 + i * 7, -34); g.quadraticCurveTo(-12 + i * 7, -28, -9 + i * 7, -24); g.stroke(); }
        }
        g.beginPath(); g.moveTo(17, -28); g.quadraticCurveTo(22, -22, 18, -16); g.quadraticCurveTo(15, -21, 17, -28); g.closePath();
        g.fillStyle = shade(C.light, 0.55); g.fill();
        leg(12, -24, 0.45 * ph(0) + reach, bd(0), false, false);
        leg(-14, -25, 0.45 * ph(0.5) - reach * 0.4, bd(0.5), true, false);
        const jaw = A.k > 0.25 ? 0.5 * A.k : 0.04;
        g.save();
        g.translate(18, -31);
        g.rotate(A.k > 0 ? -0.1 * A.k : A.hit ? -0.25 : A.bob * 0.03);
        g.translate(-18, 31);
        g.beginPath(); g.moveTo(15, -31); g.quadraticCurveTo(18, -38, 22, -38); g.lineTo(22, -30); g.closePath();
        ink(g, shade(C.mid, -0.1), 0.8, 0.8);
        g.save();
        g.translate(25, -32.5);
        g.rotate(jaw);
        g.beginPath(); g.moveTo(-1, 0); g.lineTo(11, -0.6); g.quadraticCurveTo(9, 1.8, 3, 2.2); g.closePath();
        ink(g, shade(C.light, 0.2), 0.7, 0.8);
        g.restore();
        if (jaw > 0.1) { g.beginPath(); g.moveTo(25, -32.5); g.lineTo(35, -33.4); g.lineTo(34, -31); g.closePath(); g.fillStyle = '#7a1a1a'; g.fill(); }
        g.beginPath();
        g.moveTo(20, -36); g.quadraticCurveTo(23, -44, 29, -41.5); g.lineTo(37, -36.2); g.quadraticCurveTo(38.4, -34.4, 36.4, -33.4); g.lineTo(25, -32.4); g.quadraticCurveTo(21, -32, 20, -36);
        g.closePath();
        ink(g, wash(g, C.mid, -44, -32, 0.1, -0.15), 0.9, 0.85);
        g.beginPath(); g.moveTo(31, -37.5); g.quadraticCurveTo(34, -35.4, 36.4, -35.8); g.strokeStyle = rgba(shade(C.light, 0.6), 0.8); g.lineWidth = 1.1; g.stroke();
        for (const [a, b, c] of [[[22.6, -41.6], [23.4, -50.5], [26.8, -42.4]], [[25.4, -41.8], [28.6, -49], [29.6, -40.6]]]) {
            g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath();
            ink(g, shade(C.mid, -0.2), 0.7, 0.8);
        }
        g.beginPath(); g.arc(36.6, -35, 0.9, 0, TAU); g.fillStyle = INK; g.fill();
        eyeGlow(g, 29.2, -38.4, C, B);
        g.restore();
        g.restore();
        return { eye: [29, -38] };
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

    /* ---------- u linh: áo choàng trôi, hồ hỏa vây quanh ---------- */
    function spirit(g, C, A, B) {
        const hover = -8 + Math.sin(A.p * TAU) * 2.4 + (A.die ? A.die * 10 : 0);
        const lean = A.moving ? 0.18 : A.k > 0 ? 0.25 * A.k : A.hit ? -0.2 : 0;
        const orbs = 3 + (B.elite || 0) + (B.boss ? 2 : 0);
        const orb = (front) => {
            for (let i = 0; i < orbs; i++) {
                const a = A.p * TAU + i * TAU / orbs;
                if ((Math.sin(a) > 0) !== front) continue;
                const x = Math.cos(a) * 20, y = -44 + hover + Math.sin(a) * 6 + Math.sin(a * 2) * 3;
                g.save(); g.globalCompositeOperation = 'lighter';
                softGlow(g, x, y, 7, C.acc, 0.75);
                g.restore();
                g.beginPath(); g.moveTo(x, y - 4.5); g.quadraticCurveTo(x + 2.4, y - 1, x, y + 1.6); g.quadraticCurveTo(x - 2.4, y - 1, x, y - 4.5);
                g.fillStyle = shade(C.acc, 0.6); g.fill();
            }
        };
        if (B.boss) fannedTails(g, C, A, -6, -36 + hover, 9, 62, true);
        orb(false);
        g.save();
        g.translate(A.k > 0 ? A.k * 6 : -A.hit * 2, hover);
        g.translate(0, -40); g.rotate(lean); g.translate(0, 40);
        for (let i = 0; i < 4; i++) {
            strand(g, -10 + i * 5, -28, 22 - i * 2, 6, -1.1 - i * 0.12 - (A.moving ? 0.3 : 0), 0.4, A.p + i * 0.25, 3.6 - i * 0.4, 0.3, rgba(shade(C.light, 0.25), 0.75), { lw: 0.4, seed: i });
        }
        const sleeve = (far) => {
            const reach = A.k > 0 ? A.k : 0;
            const u = far ? 0.6 + reach * 0.9 : 0.9 + reach * 0.75;
            const s = [far ? -4 : 6, -56];
            const e = [s[0] + dir(u, 12)[0], s[1] + dir(u, 12)[1]];
            const w = [e[0] + dir(u + 0.2, 10)[0], e[1] + dir(u + 0.2, 10)[1]];
            g.beginPath(); g.moveTo(s[0] - 2, s[1]); g.quadraticCurveTo(e[0], e[1] - 3, w[0] + 2, w[1] - 2); g.lineTo(w[0] + 1, w[1] + 7); g.quadraticCurveTo(e[0] - 2, e[1] + 9, s[0] - 3, s[1] + 8); g.closePath();
            ink(g, rgba(far ? shade(C.light, -0.15) : shade(C.light, 0.1), 0.85), 0.7, 0.75);
            if (reach > 0.4 && !far) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, w[0] + 3, w[1] + 2, 12 * reach, C.acc, 0.8); g.restore(); }
        };
        sleeve(true);
        g.beginPath();
        g.moveTo(2, -76);
        g.bezierCurveTo(12, -76, 13, -62, 11, -54);
        g.quadraticCurveTo(14, -40, 12, -28);
        g.quadraticCurveTo(0, -24, -14, -27);
        g.quadraticCurveTo(-14, -44, -10, -58);
        g.bezierCurveTo(-9, -70, -6, -76, 2, -76);
        g.closePath();
        const gr = g.createLinearGradient(0, -76, 0, -26);
        gr.addColorStop(0, rgba(shade(C.light, 0.35), 0.95)); gr.addColorStop(0.6, rgba(C.light, 0.85)); gr.addColorStop(1, rgba(C.mid, 0.5));
        ink(g, gr, 0.9, 0.75);
        g.beginPath(); g.ellipse(4.5, -64, 5, 6.2, 0.15, 0, TAU); g.fillStyle = rgba(INK, 0.85); g.fill();
        eyeGlow(g, 3.6, -65, C, B);
        eyeGlow(g, 7.2, -64.4, C, B);
        g.strokeStyle = rgba(INK, 0.35); g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(-4, -56); g.quadraticCurveTo(-6, -44, -8, -30); g.moveTo(4, -52); g.quadraticCurveTo(4, -40, 2, -28); g.stroke();
        sleeve(false);
        g.restore();
        orb(true);
        return { eye: [5, -64] };
    }

    /* ---------- thạch nhân ---------- */
    function golem(g, C, A, B) {
        const stone = mix(C.mid, '#77746c', 0.5);
        const sway = A.moving ? Math.sin(A.p * TAU) * 0.04 : 0;
        g.save();
        g.translate(A.k > 0 ? A.k * 4 : 0 - A.hit * 2, A.moving ? -Math.abs(A.c) * 1.2 : 0);
        g.rotate(sway + (A.hit ? -0.08 : 0));
        const leg = (x, o, far) => {
            const lift = A.moving ? Math.max(0, Math.sin((A.p + o) * TAU)) * 4 : 0;
            const step = A.moving ? Math.sin((A.p + o) * TAU) * 4 : 0;
            g.beginPath();
            g.moveTo(x - 6 + step * 0.5, -32); g.lineTo(x + 6 + step * 0.5, -32); g.lineTo(x + 7 + step, -2 - lift); g.lineTo(x - 7 + step, -2 - lift); g.closePath();
            ink(g, wash(g, far ? shade(stone, -0.3) : stone, -32, 0, 0.1, -0.3), 1.3, 0.9);
            g.beginPath(); g.rect(x - 8.5 + step, -4 - lift, 17, 4.5); ink(g, shade(stone, -0.35), 1, 0.9);
        };
        const arm = (far) => {
            let u = 0.15 + (A.moving ? Math.sin((A.p + (far ? 0 : 0.5)) * TAU) * 0.25 : 0);
            if (A.k !== 0) u = A.k < 0 ? lerp(0.15, 3, -A.k / 0.6) : lerp(3, 0.7, A.k);
            if (A.hit) u = -0.4;
            const s = [far ? -14 : 14, -60];
            const e = [s[0] + dir(u, 16)[0], s[1] + dir(u, 16)[1]];
            const f = [e[0] + dir(u + 0.15, 14)[0], e[1] + dir(u + 0.15, 14)[1]];
            const c = far ? shade(stone, -0.3) : stone;
            limb(g, s[0], s[1], e[0], e[1], 7, 6); ink(g, c, 1.2, 0.9);
            limb(g, e[0], e[1], f[0], f[1], 6, 6.5); ink(g, c, 1.2, 0.9);
            g.beginPath(); g.moveTo(f[0] - 8, f[1] - 5); g.lineTo(f[0] + 7, f[1] - 7); g.lineTo(f[0] + 9, f[1] + 6); g.lineTo(f[0] - 6, f[1] + 8); g.closePath();
            ink(g, wash(g, c, f[1] - 7, f[1] + 8, 0.15, -0.3), 1.2, 0.9);
        };
        arm(true);
        leg(-7, 0.5, true);
        leg(7, 0, false);
        g.beginPath();
        g.moveTo(-18, -62); g.lineTo(-6, -70); g.lineTo(14, -68); g.lineTo(20, -56); g.lineTo(14, -32); g.lineTo(-14, -30); g.lineTo(-20, -46); g.closePath();
        ink(g, wash(g, stone, -70, -30, 0.2, -0.35), 1.4, 0.9);
        g.beginPath(); g.moveTo(-6, -70); g.lineTo(-2, -60); g.lineTo(-14, -48); g.moveTo(14, -68); g.lineTo(6, -56); g.lineTo(10, -40);
        g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.8; g.stroke();
        g.save(); g.globalCompositeOperation = 'lighter';
        g.beginPath(); g.moveTo(2, -62); g.lineTo(-3, -52); g.lineTo(4, -48); g.lineTo(-2, -38);
        g.strokeStyle = rgba(C.acc, 0.85); g.lineWidth = 1.4 + B.elite * 0.4; g.stroke();
        softGlow(g, 0, -50, 9, C.acc, 0.3);
        g.restore();
        g.beginPath(); g.moveTo(-5, -70); g.lineTo(-4, -82); g.lineTo(9, -83); g.lineTo(11, -70); g.closePath();
        ink(g, wash(g, stone, -83, -70, 0.25, -0.2), 1.2, 0.9);
        eyeGlow(g, 7, -77, C, B);
        g.fillStyle = rgba('#5f8a4a', 0.55); g.beginPath(); g.ellipse(-10, -64, 5, 2, -0.3, 0, TAU); g.fill();
        leg(7, 0, false);
        arm(false);
        g.restore();
        return { eye: [7, -77] };
    }

    /* ---------- giao long ---------- */
    function dragon(g, C, A, B) {
        const N = 15;
        const pts = [];
        const ph = A.p * TAU * (A.moving ? 1 : 0.5);
        for (let i = 0; i < N; i++) {
            const lungeK = A.k > 0 ? A.k * Math.max(0, 5 - i) * 2.4 : A.k * Math.max(0, 5 - i) * 0.8;
            const x = 28 - i * 5.6 + lungeK - A.hit * Math.max(0, 5 - i) * 0.5;
            const y = -34 + Math.sin(i * 0.62 - ph) * (A.moving ? 6.5 : 4) - Math.max(0, 4 - i) * 4.2 + i * 0.7 + (A.die ? A.die * Math.max(0, 6 - i) * 2.5 : 0);
            pts.push([x, y]);
        }
        const Lp = [], Rp = [];
        for (let i = 0; i < N; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            const w = lerp(6.6, 1.4, i / (N - 1));
            Lp.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]);
            Rp.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
        }
        const legAt = (i, far) => {
            const p = pts[i];
            const a = A.moving ? 0.5 * Math.sin(A.p * TAU + i + (far ? Math.PI : 0)) : 0.2;
            const k = [p[0] + dir(a, 7)[0], p[1] + 3 + dir(a, 7)[1]];
            const f = [k[0] + dir(a - 0.7, 6)[0], k[1] + dir(a - 0.7, 6)[1]];
            const c = far ? shade(C.mid, -0.35) : C.mid;
            limb(g, p[0], p[1] + 2, k[0], k[1], 2.4, 1.8); ink(g, c, 0.7, 0.8);
            limb(g, k[0], k[1], f[0], f[1], 1.8, 1.2); ink(g, c, 0.7, 0.8);
            for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] + 2.4 + j, f[1] + 1.6); g.strokeStyle = shade(C.light, 0.4); g.lineWidth = 0.6; g.stroke(); }
        };
        legAt(3, true); legAt(9, true);
        for (let i = 1; i < N - 1; i += 2) {
            const p = Rp[i], q = pts[i];
            const nx = p[0] - q[0], ny = p[1] - q[1];
            g.beginPath(); g.moveTo(p[0] - 1.6, p[1]); g.lineTo(p[0] + nx * 0.6 - 1, p[1] + ny * 0.6); g.lineTo(p[0] + 1.6, p[1]); g.closePath();
            ink(g, C.acc, 0.5, 0.7);
        }
        const tail = pts[N - 1];
        g.beginPath(); g.moveTo(tail[0], tail[1]); g.quadraticCurveTo(tail[0] - 8, tail[1] - 6, tail[0] - 10, tail[1] + 2); g.quadraticCurveTo(tail[0] - 5, tail[1] + 1, tail[0], tail[1] + 1);
        ink(g, C.acc, 0.6, 0.7);
        g.beginPath();
        g.moveTo(Lp[0][0], Lp[0][1]);
        for (let i = 1; i < N; i++) g.lineTo(Lp[i][0], Lp[i][1]);
        for (let i = N - 1; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]);
        g.closePath();
        ink(g, wash(g, C.mid, -50, -22, 0.25, -0.3), 1, 0.85);
        g.beginPath();
        for (let i = 0; i < N; i++) i ? g.lineTo(Lp[i][0], Lp[i][1] - 0.8) : g.moveTo(Lp[i][0], Lp[i][1] - 0.8);
        g.strokeStyle = rgba(shade(C.light, 0.5), 0.7); g.lineWidth = 1.4; g.stroke();
        g.strokeStyle = rgba(INK, 0.3); g.lineWidth = 0.5;
        for (let i = 1; i < N - 2; i++) { g.beginPath(); g.moveTo(Lp[i][0], Lp[i][1]); g.lineTo(Rp[i][0], Rp[i][1]); g.stroke(); }
        legAt(3, false); legAt(9, false);
        const h = pts[0];
        const ha = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]) * 0.5;
        g.save();
        g.translate(h[0], h[1]);
        g.rotate(ha);
        strand(g, -2, -3, 12, 5, -1.9, 0.4, A.p, 2.2, 0.4, wash(g, C.acc, -10, 0, 0.3, -0.1), { lw: 0.4 });
        strand(g, -4, 0, 10, 4, -1.5, 0.4, A.p + 0.3, 1.8, 0.3, C.acc, { lw: 0.4 });
        const jaw = A.k > 0.2 ? 0.45 * A.k : 0.05;
        g.save(); g.translate(2, 2); g.rotate(jaw);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(12, 0.5); g.quadraticCurveTo(10, 3, 2, 3); g.closePath(); ink(g, shade(C.light, 0.15), 0.6, 0.8);
        g.restore();
        if (jaw > 0.1) { g.beginPath(); g.moveTo(2, 2); g.lineTo(13, 1.6); g.lineTo(12, 4.6); g.closePath(); g.fillStyle = '#7a1a1a'; g.fill(); }
        g.beginPath();
        g.moveTo(-4, 2); g.quadraticCurveTo(-4, -6, 3, -6.5); g.lineTo(13, -3.4); g.quadraticCurveTo(15.4, -1.4, 13.4, 1.4); g.lineTo(2, 2.4); g.closePath();
        ink(g, wash(g, C.mid, -7, 2, 0.2, -0.2), 0.9, 0.85);
        g.beginPath(); g.moveTo(0, -5.4); g.quadraticCurveTo(-3, -11, -8, -13); g.moveTo(-3, -9.4); g.lineTo(-5.6, -8);
        g.moveTo(3, -6.2); g.quadraticCurveTo(2, -12, -2, -15); g.moveTo(1.6, -10.6); g.lineTo(4, -12.4);
        g.strokeStyle = shade(C.light, 0.5); g.lineWidth = 1.1; g.stroke();
        strand(g, 13, 0.4, 14, 5, 0.6, 0.5, A.p, 0.5, 0.15, INK, { lw: 0, curl: 0.9 });
        strand(g, 12, -2.6, 12, 5, 1.2, 0.5, A.p + 0.4, 0.45, 0.15, INK, { lw: 0, curl: -0.6 });
        eyeGlow(g, 6.6, -3.4, C, B);
        g.restore();
        return { eye: [h[0] + 6, h[1] - 3] };
    }

    /* ---------- hỗn độn nhãn ---------- */
    function chaos(g, C, A, B) {
        const bob = -6 + Math.sin(A.p * TAU) * 2.2 + (A.die ? A.die * 14 : 0);
        const cy = -46 + bob;
        g.save();
        g.translate(A.k > 0 ? A.k * 4 : -A.hit * 2, 0);
        const lash = A.k > 0 ? A.k * 1.3 : A.k * 0.4;
        for (let i = 0; i < 6; i++) {
            const u = i / 5 - 0.5;
            const base = u * 1.4 + lash * (0.6 + (i % 2) * 0.4) + (A.moving ? -0.3 : 0);
            strand(g, u * 18, cy + 10, 30 - Math.abs(u) * 10, 8, base, 0.55, A.p + i * 0.19, 3, 0.6, wash(g, C.dark, cy, cy + 40, 0.15, -0.2), { lw: 0.6, curl: (i % 2 ? 0.6 : -0.6), seed: i });
        }
        g.beginPath(); g.arc(0, cy, 17, 0, TAU);
        const gr = g.createRadialGradient(-5, cy - 6, 2, 0, cy, 18);
        gr.addColorStop(0, shade(C.mid, 0.25)); gr.addColorStop(0.6, C.mid); gr.addColorStop(1, shade(C.dark, -0.3));
        ink(g, gr, 1.1, 0.9);
        g.strokeStyle = rgba(C.acc, 0.35); g.lineWidth = 0.6;
        for (let i = 0; i < 5; i++) { const a = i * 1.3; g.beginPath(); g.moveTo(Math.cos(a) * 16, cy + Math.sin(a) * 16); g.quadraticCurveTo(Math.cos(a + 0.4) * 10, cy + Math.sin(a + 0.4) * 10, Math.cos(a) * 7, cy + Math.sin(a) * 7); g.stroke(); }
        const flare = A.k > 0.3 ? A.k : 0;
        if (flare) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 4, cy, 22 * flare, C.acc, 0.7); g.restore(); }
        const blink = A.hit ? 0.35 : 1;
        g.beginPath(); g.ellipse(3, cy, 9.5, 8 * blink, 0, 0, TAU); ink(g, '#f2ece0', 0.8, 0.85);
        g.beginPath(); g.arc(5, cy, 5 * Math.min(1, blink + 0.3), 0, TAU); ink(g, wash(g, C.acc, cy - 5, cy + 5, 0.3, -0.3), 0.5, 0.7);
        g.beginPath(); g.ellipse(5.6, cy, 1.2, 3.6 * blink, 0, 0, TAU); g.fillStyle = INK; g.fill();
        g.beginPath(); g.arc(3.6, cy - 2.4, 1, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
        for (const [x, y, r] of [[-10, cy - 9, 3], [-11, cy + 6, 2.4], [9, cy - 12, 2.2], [12, cy + 9, 2]]) {
            g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, '#f2ece0', 0.5, 0.8);
            g.beginPath(); g.arc(x + r * 0.25, y, r * 0.5, 0, TAU); g.fillStyle = C.acc; g.fill();
        }
        if (B.elite >= 1) eyeGlow(g, 5, cy, C, B);
        g.restore();
        return { eye: [5, cy] };
    }

    const PAINTERS = { beast, demon, spirit, golem, dragon, chaos };

    /* ---------- khung hình ---------- */
    function paletteOf(realm) {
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
        (PAINTERS[kind] || beast)(sg, C, A, B);
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.globalAlpha = 1;
        const out = canvasOf(W, H);
        const og = out.getContext('2d');
        if (rim) {
            const tg = sc.b.getContext('2d');
            tg.globalCompositeOperation = 'source-over';
            tg.clearRect(0, 0, W, H);
            tg.drawImage(sc.a, 0, 0);
            tg.globalCompositeOperation = 'source-in';
            tg.fillStyle = rim;
            tg.fillRect(0, 0, W, H);
            tg.globalCompositeOperation = 'source-over';
            og.globalAlpha = 0.8;
            const d = 1.25 * RES;
            RIM_OFFSETS.forEach(([dx, dy]) => og.drawImage(sc.b, dx * d, dy * d));
            og.globalAlpha = 1;
        }
        og.drawImage(sc.a, 0, 0);
        return out;
    }

    function has(kind) {
        return !!PAINTERS[kind];
    }

    function frame(kind, o = {}) {
        if (!PAINTERS[kind]) kind = 'beast';
        const C = paletteOf(o.realm);
        const B = { boss: !!o.boss, elite: o.boss ? 2 : eliteOf(o.tier) };
        const big = B.boss && (kind === 'beast' || kind === 'spirit');
        const D = big ? DIMS.boss : DIMS.normal;
        const name = stateOf(o.state);
        const i = frameIndex(name, o.t || 0, B.boss);
        const rim = o.rim === undefined ? '#f0c9b4' : (o.rim || '');
        const base = kind + ',' + C.id + ',' + (B.boss ? 'b' : B.elite) + ',' + rim;
        const key = base + '#' + name + i;
        let c = frames.get(key);
        if (c) {
            frames.delete(key);
            frames.set(key, c);
        } else {
            const fb = lastFor.get(base);
            if (fb && !spend()) c = fb;
            else {
                c = bake(kind, C, B, name, i, rim, D);
                frames.set(key, c);
                if (frames.size > ACTION_BEAST_CAP) frames.delete(frames.keys().next().value);
                if (lastFor.size > 300) lastFor.clear();
                lastFor.set(base, c);
            }
        }
        const flip = o.facing === -1 || o.facing === 'left' || /left/.test(typeof o.facing === 'string' ? o.facing : '') || (typeof o.facing === 'number' && o.facing !== 1 && Math.cos(o.facing) < -0.05);
        return { canvas: c, key, flip, state: name, index: i, fw: D.fw, fh: D.fh, ax: D.ax, ay: D.ay, height: HEIGHTS[kind] || 60, aura: B.boss ? C.acc : null, tails: big };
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
        KINDS, STATES, HEIGHTS, has, frame, draw, stateOf, paletteOf,
        clear() { frames.clear(); lastFor.clear(); },
        size: () => frames.size
    };
})();
