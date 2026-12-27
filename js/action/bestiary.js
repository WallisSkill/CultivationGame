/* ===========================================================
   BÁCH THÚ ĐỒ — quái vẽ tay thủy mặc theo từng loại MONSTER_DRAW:
   yêu thú, ma vật, u linh, thạch nhân, giao long, hỗn độn nhãn.
   Theo nguyên mẫu Trung Hoa: Hắc Lang bờm lửa, hổ chữ 王, Cửu Vĩ Hồ, long sừng nai ngậm ngọc,
   Đế Giang / Thiên Ngô (Sơn Hải Kinh), Ngưu Đầu, cương thi, Cự Linh Thần, Hoàng Cân, kiếm linh, nữ quỷ.
   Có bước đi, ra đòn, trúng đòn, ngã xuống; đầu lĩnh to hơn, yêu thú/u linh đầu lĩnh xòe chín đuôi.
   Khung vẽ một lần theo (loại, giới, bậc, trạng thái, số khung) rồi giữ lại.
=========================================================== */
const ACTION_BEAST_CAP = 220;

const ActionBestiary = (() => {
    const TAU = Math.PI * 2;
    const INK = '#14110f';
    const RES = typeof ACTION_PAINT_RES !== 'undefined' ? ACTION_PAINT_RES : 2;
    const DIMS = { normal: { fw: 160, fh: 134, ax: 80, ay: 114 }, boss: { fw: 240, fh: 214, ax: 120, ay: 184 } };
    const HEIGHTS = { beast: 52, fox: 50, wolf: 56, tiger: 58, bull: 64, generic: 60, bird: 72, turtle: 50, ape: 72, serpent: 48, demon: 78, spirit: 84, golem: 92, dragon: 96, chaos: 70, tianwu: 72, dijiang: 70, oxhead: 80, jiangshi: 82, turban: 86, statue: 92, ghost: 84, sword: 84, scorpion: 44, foxlady: 104, khoi: 92, ghep: 92, cot: 64, bloodwolf: 58, tanvang: 84 };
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

    const PINK = '#f2a6b8';
    const GOLD = '#d4a636';
    const BLOOD = '#8a1d18';

    /* Nét bút vót hai đầu: từ p1 qua điểm uốn tới p2, dày nhất ở giữa */
    function brush(g, x1, y1, cx, cy, x2, y2, w, fill) {
        const nx = -(y2 - y1), ny = x2 - x1, d = Math.hypot(nx, ny) || 1;
        const ox = nx / d * w, oy = ny / d * w;
        g.beginPath();
        g.moveTo(x1, y1);
        g.quadraticCurveTo(cx + ox, cy + oy, x2, y2);
        g.quadraticCurveTo(cx - ox, cy - oy, x1, y1);
        g.closePath();
        g.fillStyle = fill;
        g.fill();
    }

    /* Vân như ý: hai cuộn xoắn và một đuôi mây */
    function cloudScroll(g, x, y, s, color, lw) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        g.beginPath();
        g.moveTo(-6, 2);
        g.bezierCurveTo(-8, -3, -2, -5, 0, -1.5);
        g.bezierCurveTo(1.5, 1, -2, 2, -2.4, -0.4);
        g.moveTo(0, -1.5);
        g.bezierCurveTo(1, -6, 7, -5, 6.4, -1);
        g.bezierCurveTo(6, 1.6, 2.6, 1.4, 3, -0.8);
        g.moveTo(6.4, -1);
        g.quadraticCurveTo(9, 2, 12, 1.2);
        g.restore();
        g.strokeStyle = color;
        g.lineWidth = lw;
        g.stroke();
    }

    function flame(g, x, y, h, w, a, fill, lw = 0.5) {
        const tx = x + Math.sin(a) * h, ty = y - Math.cos(a) * h;
        const px = Math.cos(a) * w, py = Math.sin(a) * w;
        g.beginPath();
        g.moveTo(x - px, y - py);
        g.bezierCurveTo(x - px * 1.4 + (tx - x) * 0.4, y - py * 1.4 + (ty - y) * 0.4, tx - px * 0.6, ty - py * 0.6 + h * 0.15, tx, ty);
        g.bezierCurveTo(tx + px * 0.2, ty + h * 0.35, x + px * 1.3 + (tx - x) * 0.3, y + py * 1.3 + (ty - y) * 0.3, x + px, y + py);
        g.closePath();
        ink(g, fill, lw, 0.6);
    }

    function eyeGlow(g, x, y, C, B, col) {
        const c = col || C.acc;
        g.save();
        g.globalCompositeOperation = 'lighter';
        softGlow(g, x, y, 3 + B.elite * 1.6 + (B.boss ? 3 : 0), c, 0.7);
        g.restore();
        g.beginPath();
        g.arc(x, y, 1.1, 0, TAU);
        g.fillStyle = shade(c, 0.5);
        g.fill();
    }

    /* Đuôi xòe: đầu lĩnh là lớp lụa trong suốt chồng nhiều tầng, đầu đuôi phớt hồng */
    function fannedTails(g, C, A, x, y, n, len, boss, tip = PINK) {
        const pale = '#f4eef0';
        for (let i = 0; i < n; i++) {
            const u = n > 1 ? i / (n - 1) : 0.5;
            const base = lerp(-1.0, -3.65, u) + Math.sin(A.p * TAU + i * 0.7) * (boss ? 0.16 : 0.2);
            const L = len * (0.9 + 0.2 * Math.sin(u * Math.PI));
            const ex = x + Math.sin(base) * L, ey = y + Math.cos(base) * L;
            if (boss) {
                const outer = g.createLinearGradient(x, y, ex, ey);
                outer.addColorStop(0, C.mid);
                outer.addColorStop(0.6, pale);
                outer.addColorStop(0.85, mix(pale, tip, 0.4));
                outer.addColorStop(1, tip);
                strand(g, x, y, L * 1.04, 14, base, 0.55, A.p + i * 0.09, 2.6, 1.6, outer, { bulge: len * 0.075, curl: -0.45 + 0.35 * Math.sin(i * 1.3), seed: i, lw: 0.5 });
                const inner = g.createLinearGradient(x, y, ex, ey);
                inner.addColorStop(0, rgba(pale, 0.1));
                inner.addColorStop(0.7, rgba(pale, 0.5));
                inner.addColorStop(1, rgba('#ffffff', 0.8));
                strand(g, x, y, L * 0.92, 14, base, 0.58, A.p + i * 0.09 + 0.03, 1.4, 1.2, inner, { bulge: len * 0.03, curl: -0.45 + 0.35 * Math.sin(i * 1.3), seed: i, lw: 0 });
            } else {
                const gr = g.createLinearGradient(x, y, ex, ey);
                gr.addColorStop(0, C.mid);
                gr.addColorStop(0.6, C.light);
                gr.addColorStop(0.85, mix(C.light, tip, 0.35));
                gr.addColorStop(1, tip);
                const pts = strand(g, x, y, L * 1.15, 13, base, 0.6, A.p + i * 0.09, 2.2, 1.4, gr, { bulge: len * 0.1, curl: -0.5 + 0.4 * Math.sin(i * 1.3), seed: i });
                g.strokeStyle = rgba(INK, 0.25); g.lineWidth = 0.4;
                g.beginPath(); g.moveTo(pts[2][0], pts[2][1]); for (let j = 3; j < 10; j++) g.lineTo(pts[j][0], pts[j][1]); g.stroke();
            }
            g.save();
            g.globalCompositeOperation = 'lighter';
            softGlow(g, x + Math.sin(base) * L * 0.95, y + Math.cos(base) * L * 0.95, len * 0.12, tip, boss ? 0.4 : 0.25);
            g.restore();
        }
    }

    /* ---------- dụng cụ hình người: chân, tay, giày ---------- */
    function walkLeg(A, o) {
        return { a: A.moving ? 0.42 * Math.sin((A.p + o) * TAU) : 0.04, b: A.moving ? 0.7 * Math.max(0, Math.cos((A.p + o) * TAU)) : 0.1 };
    }

    function leg2(g, hx, hy, a, b, l1, l2, w, fill) {
        const k = [hx + dir(a + 0.15, l1)[0], hy + dir(a + 0.15, l1)[1]];
        const f = [k[0] + dir(a - 0.3 - b, l2)[0], k[1] + dir(a - 0.3 - b, l2)[1]];
        limb(g, hx, hy, k[0], k[1], w, w * 0.78); ink(g, fill, 0.9, 0.85);
        limb(g, k[0], k[1], f[0], f[1], w * 0.74, w * 0.56); ink(g, fill, 0.9, 0.85);
        return { k, f };
    }

    function arm2(g, sx, sy, u, f, l1, l2, w, fill) {
        const e = [sx + dir(u, l1)[0], sy + dir(u, l1)[1]];
        const h = [e[0] + dir(f, l2)[0], e[1] + dir(f, l2)[1]];
        limb(g, sx, sy, e[0], e[1], w, w * 0.8); ink(g, fill, 0.9, 0.85);
        limb(g, e[0], e[1], h[0], h[1], w * 0.8, w * 0.62); ink(g, fill, 0.9, 0.85);
        return { e, h };
    }

    function boot(g, f, s, fill, sole) {
        g.beginPath();
        g.moveTo(f[0] - 2.6 * s, f[1] - 2.4 * s);
        g.quadraticCurveTo(f[0] + 1 * s, f[1] - 3.4 * s, f[0] + 5.4 * s, f[1] - 0.6 * s);
        g.lineTo(f[0] + 5.6 * s, f[1] + 0.8);
        g.lineTo(f[0] - 2.8 * s, f[1] + 0.8);
        g.closePath();
        ink(g, fill, 0.8, 0.85);
        if (sole) { g.fillStyle = sole; g.fillRect(f[0] - 2.8 * s, f[1] + 0.1, 8.4 * s, 1.3); }
    }

    function slashArc(g, x, y, r, A, color) {
        if (!(A.k > 0.1 && A.k < 0.95)) return;
        g.save(); g.globalCompositeOperation = 'lighter';
        g.beginPath(); g.arc(x, y, r, -Math.PI / 2 - 0.6, -Math.PI / 2 + 2.4 * A.k);
        g.strokeStyle = rgba(color, 0.55 * (1 - A.k * 0.6)); g.lineWidth = 4; g.stroke();
        g.strokeStyle = rgba('#ffffff', 0.35 * (1 - A.k * 0.6)); g.lineWidth = 1.2; g.stroke();
        g.restore();
    }

    /* tay vung theo đòn đánh chung: giơ cao khi lấy đà, chém xuống khi ra đòn */
    function swingArm(A, rest, up, down) {
        if (A.hit) return -0.5;
        if (A.k < 0) return lerp(rest, up, -A.k / 0.6);
        if (A.k > 0) return lerp(up, down, Math.min(1, A.k * 1.25));
        return rest;
    }

    /* ---------- ma vật: dạ xoa tóc lửa, sừng ngắn, nanh, váy da hổ, dải lụa ---------- */
    function demon(g, C, A, B) {
        const bob = A.moving ? -Math.abs(A.c) * 1.4 : A.bob * 0.6;
        const skin = C.mid, skinD = shade(C.mid, -0.3);
        const scarf = mix(C.acc, '#b02a22', 0.5);
        g.save();
        g.translate(A.k > 0 ? A.k * 5 : A.k * 2 - A.hit * 2, bob);
        if (A.hit) g.rotate(-0.06);
        // dải lụa (thiên y) bay sau vai
        strand(g, -7, -64, 30, 9, -2.3, 0.3, A.p, 1, 1.9, rgba(scarf, 0.85), { curl: 1.5, lw: 0.5, seed: 1 });
        strand(g, -5, -62, 22, 8, -2.0, 0.3, A.p + 0.3, 0.8, 1.5, rgba(shade(scarf, 0.2), 0.75), { curl: 1.2, lw: 0.4, seed: 2 });
        // tay xa
        const swing = A.moving ? 0.35 * Math.sin(A.p * TAU) : 0;
        const fa = arm2(g, -6, -60, 0.25 + swing, 0.5 + swing, 13, 13, 4.4, skinD);
        g.beginPath(); g.ellipse(fa.h[0], fa.h[1], 3, 2.6, 0, 0, TAU); ink(g, skinD, 0.7, 0.8);
        // chân
        const L1 = walkLeg(A, 0.5), L0 = walkLeg(A, 0);
        const kick = A.k > 0 ? 0.35 * A.k : 0;
        const legOne = (L, far, x) => {
            const c = far ? skinD : skin;
            const r = leg2(g, x, -34, L.a + (far ? -kick : kick), L.b, 14, 15, 5.2, c);
            g.strokeStyle = GOLD; g.lineWidth = 1.4;
            g.beginPath(); g.moveTo(r.f[0] - 2.4, r.f[1] - 3); g.lineTo(r.f[0] + 2.4, r.f[1] - 3.4); g.stroke();
            g.beginPath(); g.moveTo(r.f[0] - 2.4, r.f[1] - 2); g.quadraticCurveTo(r.f[0] + 2, r.f[1] - 3.6, r.f[0] + 6, r.f[1]); g.lineTo(r.f[0] - 2.6, r.f[1] + 0.6); g.closePath();
            ink(g, c, 0.8, 0.85);
            for (let i = 0; i < 3; i++) line(g, [r.f[0] + 3 + i * 1.2, r.f[1] - 0.6, r.f[0] + 4.4 + i * 1.2, r.f[1] + 0.8], '#e8e0cc', 0.6);
        };
        legOne(L1, true, -3);
        legOne(L0, false, 3);
        // thân trần: ngực, bụng, sườn
        g.beginPath();
        g.moveTo(-9, -36); g.quadraticCurveTo(-13, -50, -11, -63); g.quadraticCurveTo(-2, -70, 11, -66);
        g.quadraticCurveTo(16, -56, 11, -44); g.quadraticCurveTo(9, -38, 7, -35); g.closePath();
        ink(g, wash(g, skin, -70, -34, 0.2, -0.35), 1, 0.9);
        g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(-2, -60); g.quadraticCurveTo(5, -56, 11, -58);
        g.moveTo(3, -55); g.quadraticCurveTo(8, -53, 11, -54);
        g.moveTo(4, -50); g.lineTo(9, -50); g.moveTo(4, -46); g.lineTo(9, -46.4); g.moveTo(6.5, -53); g.lineTo(6.5, -42);
        g.moveTo(-6, -52); g.quadraticCurveTo(-3, -50, -4, -46);
        g.stroke();
        // chuỗi sọ nhỏ
        for (let i = 0; i < 6; i++) {
            const t = i / 5, x = lerp(-6, 10, t), y = -64 + Math.sin(t * Math.PI) * 6;
            g.beginPath(); g.arc(x, y, 1.5, 0, TAU); ink(g, '#ece4d0', 0.5, 0.7);
            g.fillStyle = INK; g.fillRect(x - 0.7, y - 0.2, 0.5, 0.5); g.fillRect(x + 0.2, y - 0.2, 0.5, 0.5);
        }
        // váy da hổ, đai vàng
        const hem = A.moving ? A.s * 1.5 : 0;
        g.beginPath();
        g.moveTo(-11, -40); g.lineTo(10, -42);
        g.lineTo(13 + hem, -27); g.lineTo(9 + hem, -29); g.lineTo(6 + hem, -24); g.lineTo(2, -28); g.lineTo(-2, -23);
        g.lineTo(-5, -28); g.lineTo(-9 - hem, -24); g.lineTo(-12 - hem, -29); g.closePath();
        ink(g, wash(g, '#d88a2e', -42, -23, 0.25, -0.25), 0.9, 0.85);
        for (let i = 0; i < 5; i++) { const x = -8 + i * 4.4; brush(g, x, -40, x - 1.4, -34, x + 0.4, -28, 0.9, rgba(INK, 0.85)); }
        g.beginPath(); g.moveTo(-11.5, -42); g.lineTo(10.5, -44); g.lineTo(10.5, -40.6); g.lineTo(-11.5, -38.6); g.closePath(); ink(g, GOLD, 0.6, 0.8);
        g.beginPath(); g.arc(0, -41.4, 2.4, 0, TAU); ink(g, shade(GOLD, -0.2), 0.6, 0.8);
        if (B.elite >= 1) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -41.4, 5, C.acc, 0.5); g.restore(); }
        // đầu: tóc lửa, sừng, mắt lồi, nanh
        g.save();
        g.translate(6, -68);
        g.rotate(A.hit ? -0.3 : A.k > 0 ? 0.15 * A.k : A.bob * 0.04);
        const hairC = shade(C.dark, -0.4);
        for (let i = 0; i < 7; i++) {
            const a = -1.9 + i * 0.32 + Math.sin(A.p * TAU + i) * 0.08;
            flame(g, -2 + Math.cos(i) * 1.2, -4, 13 + (i % 3) * 3, 2.8, a, wash(g, hairC, -20, -2, 0.1, -0.1), 0.5);
        }
        for (let i = 0; i < 4; i++) flame(g, -3 + i * 0.6, -6, 8 + i, 1.4, -1.6 + i * 0.4, rgba(C.acc, 0.55), 0);
        g.beginPath(); g.moveTo(-2, -6); g.quadraticCurveTo(-6, -14, -2, -18); g.quadraticCurveTo(-2, -12, 1, -7); g.closePath();
        ink(g, wash(g, '#efe6cc', -18, -6, 0.3, -0.25), 0.6, 0.85);
        g.beginPath(); g.moveTo(4, -7); g.quadraticCurveTo(5, -15, 10, -17); g.quadraticCurveTo(7, -12, 7, -6); g.closePath();
        ink(g, wash(g, '#efe6cc', -17, -6, 0.3, -0.25), 0.6, 0.85);
        g.beginPath();
        g.moveTo(-5, -1); g.quadraticCurveTo(-5, -8, 2, -8); g.quadraticCurveTo(9, -8, 10, -2); g.lineTo(12, 1);
        g.quadraticCurveTo(10, 3, 10, 4); g.quadraticCurveTo(6, 8, -1, 6); g.quadraticCurveTo(-5, 3, -5, -1); g.closePath();
        ink(g, wash(g, skin, -8, 6, 0.18, -0.2), 0.9, 0.9);
        g.beginPath(); g.moveTo(-4, -2); g.lineTo(-8, -6); g.lineTo(-3, -4.6); g.closePath(); ink(g, skin, 0.6, 0.8);
        line(g, [2, -5.4, 8.4, -4.2], INK, 1.3);
        const jaw = A.k > 0.2 ? 2.5 * A.k : 0.4;
        g.beginPath(); g.moveTo(3, 3); g.lineTo(10.4, 2.4 + jaw); g.lineTo(5, 3.6 + jaw); g.closePath(); g.fillStyle = '#5a0e0e'; g.fill();
        g.fillStyle = '#f2ead8';
        g.beginPath(); g.moveTo(6, 2.4); g.lineTo(6.6, -0.4); g.lineTo(7.4, 2.4); g.fill();
        g.beginPath(); g.moveTo(8.4, 2.6 + jaw); g.lineTo(9, 5.6 + jaw); g.lineTo(9.8, 2.4 + jaw); g.fill();
        g.beginPath(); g.ellipse(5.2, -2.6, 2.2, 1.7, 0, 0, TAU); g.fillStyle = '#f2e8c8'; g.fill();
        eyeGlow(g, 5.8, -2.6, C, B);
        g.restore();
        // tay gần cầm đao cong
        let u = 0.25 - swing, f = 0.6 - swing;
        if (A.k !== 0) { u = A.k < 0 ? lerp(0.25, 3.2, -A.k / 0.6) : lerp(3.2, 0.9, A.k); f = u - 0.2; }
        if (A.hit) { u = -0.5; f = -0.2; }
        const na = arm2(g, 8, -62, u, f, 13, 13, 4.8, skin);
        g.strokeStyle = GOLD; g.lineWidth = 1.6;
        g.beginPath(); g.arc(na.e[0], na.e[1], 2.6, 0, TAU); g.stroke();
        const bx = Math.sin(f), by = Math.cos(f);
        g.beginPath();
        g.moveTo(na.h[0] + bx * 3, na.h[1] + by * 3);
        g.quadraticCurveTo(na.h[0] + bx * 14 + by * 4, na.h[1] + by * 14 - bx * 4, na.h[0] + bx * 24 - by * 1, na.h[1] + by * 24 + bx * 1);
        g.quadraticCurveTo(na.h[0] + bx * 14 - by * 1, na.h[1] + by * 14 + bx * 1, na.h[0] + bx * 3 - by * 1.6, na.h[1] + by * 3 + bx * 1.6);
        g.closePath();
        ink(g, wash(g, '#c8ccd0', na.h[1] - 10, na.h[1] + 10, 0.35, -0.25), 0.7, 0.85);
        g.beginPath(); g.moveTo(na.h[0] - bx * 3, na.h[1] - by * 3); g.lineTo(na.h[0] + bx * 3, na.h[1] + by * 3); g.strokeStyle = '#3a2418'; g.lineWidth = 2; g.stroke();
        g.beginPath(); g.ellipse(na.h[0], na.h[1], 3, 2.6, 0, 0, TAU); ink(g, skin, 0.7, 0.8);
        slashArc(g, 8, -62, 30, A, C.acc);
        g.restore();
        return { eye: [12, -71] };
    }

    /* ---------- Ngưu Đầu quỷ sai: đầu trâu, áo đen thắt đai đỏ, đinh ba ---------- */
    function oxhead(g, C, A, B) {
        const bob = A.moving ? -Math.abs(A.c) * 1.4 : A.bob * 0.6;
        const robe = '#1e1c22', robeL = '#3a3644', sash = '#a8281e';
        const head = C.mid, headD = C.dark;
        g.save();
        g.translate(A.k > 0 ? A.k * 6 : A.k * 2 - A.hit * 2, bob);
        if (A.hit) g.rotate(-0.06);
        const L1 = walkLeg(A, 0.5), L0 = walkLeg(A, 0);
        for (const [L, x, far] of [[L1, -3, true], [L0, 3, false]]) {
            const r = leg2(g, x, -34, L.a, L.b, 15, 16, 4.6, far ? '#121016' : '#24222a');
            boot(g, r.f, 1, '#0c0b0e', '#d8d0bc');
        }
        // tư thế đinh ba
        let th = 0.2 + (A.moving ? A.s * 0.06 : 0), hx = 15, hy = -46 + (A.moving ? A.s : 0);
        if (A.k < 0) { const t = -A.k / 0.6; th = lerp(0.2, -0.45, t); hx = lerp(15, 7, t); hy = lerp(-46, -54, t); }
        else if (A.k > 0) { const t = Math.min(1, A.k * 1.3); th = lerp(-0.45, 1.5, t); hx = 15 + 13 * A.k; hy = -46 + 3 * A.k; }
        if (A.hit) { th = -0.2; hx = 10; hy = -50; }
        const ux = Math.sin(th), uy = -Math.cos(th);
        // tay xa nắm cán
        const h2 = [hx - ux * 13, hy - uy * 13];
        limb(g, -6, -60, (h2[0] - 6) / 2, (h2[1] - 60) / 2 + 4, 4.6, 3.8); ink(g, shade(robe, -0.1), 0.8, 0.8);
        limb(g, (h2[0] - 6) / 2, (h2[1] - 60) / 2 + 4, h2[0], h2[1], 3.8, 3); ink(g, shade(robe, -0.1), 0.8, 0.8);
        // áo bào
        const sway = A.moving ? A.s * 2 : Math.sin(A.p * TAU) * 0.6;
        g.beginPath();
        g.moveTo(-9, -63); g.quadraticCurveTo(-12, -42, -15 - sway, -15);
        g.quadraticCurveTo(-8, -13, -2, -16 + sway * 0.3); g.quadraticCurveTo(5, -13, 13 - sway * 0.5, -15);
        g.quadraticCurveTo(12, -42, 10, -63); g.closePath();
        ink(g, wash(g, robe, -63, -14, 0.25, -0.2), 1.1, 0.9);
        g.strokeStyle = rgba(robeL, 0.8); g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(-4, -40); g.quadraticCurveTo(-7, -28, -9 - sway, -17); g.moveTo(5, -40); g.quadraticCurveTo(7, -28, 8 - sway * 0.5, -16); g.stroke();
        g.beginPath(); g.moveTo(-6, -63); g.lineTo(4, -48); g.lineTo(9, -62); g.strokeStyle = '#e8e0cc'; g.lineWidth = 1.4; g.stroke();
        g.beginPath(); g.moveTo(-12, -42); g.lineTo(12, -43); g.lineTo(12, -38); g.lineTo(-12.5, -37); g.closePath(); ink(g, sash, 0.6, 0.8);
        strand(g, -2, -38, 14, 5, -0.1, 0.4, A.p, 1.6, 1, sash, { lw: 0.4 });
        strand(g, 1, -38, 12, 5, 0.15, 0.4, A.p + 0.3, 1.4, 1, shade(sash, -0.2), { lw: 0.4 });
        g.beginPath(); g.rect(-4, -36, 6, 8); ink(g, '#c8b48a', 0.5, 0.7);
        line(g, [-1, -35, -1, -29], '#3a2418', 0.7);
        // đầu trâu
        g.save();
        g.translate(1, -66);
        g.rotate(A.hit ? -0.25 : A.k > 0 ? 0.12 * A.k : A.bob * 0.03);
        const horn = far => {
            const s = far ? -1 : 1;
            g.beginPath();
            g.moveTo(-1 + s * 1, -10); g.bezierCurveTo(-10 - s * 2, -12, -14, -20, -8 + s * 2, -26);
            g.bezierCurveTo(-10, -20, -6, -15, 3 + s, -12); g.closePath();
            ink(g, wash(g, far ? '#b8ac94' : '#ece2c8', -26, -10, 0.3, -0.3), 0.7, 0.85);
            g.strokeStyle = rgba(INK, 0.35); g.lineWidth = 0.4;
            for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-3 - i * 2.4, -11.4 - i * 1.2); g.lineTo(-1 - i * 2.4, -13.6 - i * 1.8); g.stroke(); }
        };
        horn(true);
        g.beginPath(); g.ellipse(-6, -6, 3.6, 1.6, -0.6, 0, TAU); ink(g, headD, 0.6, 0.8);
        g.beginPath();
        g.moveTo(-6, 2); g.bezierCurveTo(-8, -10, 2, -14, 8, -9);
        g.quadraticCurveTo(14, -6, 16, 0); g.quadraticCurveTo(17.5, 6, 13, 8);
        g.quadraticCurveTo(6, 10, 2, 7); g.quadraticCurveTo(-4, 7, -6, 2); g.closePath();
        ink(g, wash(g, head, -12, 9, 0.2, -0.25), 1, 0.9);
        g.beginPath(); g.moveTo(8, 1); g.quadraticCurveTo(14, -1, 17, 2); g.quadraticCurveTo(17, 7, 12, 8.6); g.quadraticCurveTo(8, 8, 8, 1); g.closePath();
        ink(g, shade(C.light, -0.05), 0.7, 0.8);
        g.beginPath(); g.ellipse(14.6, 3.4, 1, 0.7, 0.4, 0, TAU); g.fillStyle = INK; g.fill();
        g.beginPath(); g.arc(15.4, 6, 1.9, -0.5, Math.PI + 0.4); g.strokeStyle = '#e0b440'; g.lineWidth = 0.9; g.stroke();
        g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(2, -10); g.quadraticCurveTo(4, -6, 3, -2); g.moveTo(-3, -6); g.quadraticCurveTo(-1, -3, -3, 0); g.stroke();
        line(g, [3.4, -5.6, 9.6, -4.2], INK, 1.3);
        if (A.k > 0.3) { g.beginPath(); g.moveTo(9, 8); g.lineTo(15, 8.6); g.lineTo(11, 10.6); g.closePath(); g.fillStyle = '#5a0e0e'; g.fill(); }
        eyeGlow(g, 7, -2.6, C, B, '#ff4a2a');
        horn(false);
        g.restore();
        // đinh ba
        const p0 = [hx - ux * 30, hy - uy * 30], p1 = [hx + ux * 34, hy + uy * 34];
        line(g, [p0[0], p0[1], p1[0], p1[1]], INK, 2.8);
        line(g, [p0[0], p0[1], p1[0], p1[1]], '#5a3a20', 1.6);
        const px = -uy, py = ux;
        const steel = '#a8aeb4';
        g.strokeStyle = INK; g.lineWidth = 2.6;
        const prongs = () => {
            g.beginPath();
            g.moveTo(p1[0] - px * 5, p1[1] - py * 5); g.lineTo(p1[0] + px * 5, p1[1] + py * 5);
            g.moveTo(p1[0], p1[1]); g.lineTo(p1[0] + ux * 13, p1[1] + uy * 13);
            for (const s of [-1, 1]) { g.moveTo(p1[0] + px * 5 * s, p1[1] + py * 5 * s); g.quadraticCurveTo(p1[0] + px * 6 * s + ux * 5, p1[1] + py * 6 * s + uy * 5, p1[0] + px * 4 * s + ux * 10, p1[1] + py * 4 * s + uy * 10); }
            g.stroke();
        };
        prongs();
        g.strokeStyle = steel; g.lineWidth = 1.3; prongs();
        g.beginPath(); g.arc(p1[0] - ux * 2, p1[1] - uy * 2, 1.8, 0, TAU); ink(g, sash, 0.4, 0.7);
        // tay gần
        const s0 = [8, -61];
        const el = [(s0[0] + hx) / 2 - 1, (s0[1] + hy) / 2 + 5];
        limb(g, s0[0], s0[1], el[0], el[1], 5, 4.4); ink(g, robe, 0.9, 0.85);
        limb(g, el[0], el[1], hx, hy, 4.4, 4.6); ink(g, robe, 0.9, 0.85);
        g.beginPath(); g.ellipse(hx, hy, 2.6, 2.4, 0, 0, TAU); ink(g, head, 0.6, 0.8);
        if (A.k > 0.2 && A.k < 0.95) { g.save(); g.globalCompositeOperation = 'lighter'; line(g, [p1[0] + ux * 6, p1[1] + uy * 6, p1[0] - ux * 26, p1[1] - uy * 26], rgba(C.acc, 0.5 * (1 - A.k * 0.5)), 3); g.restore(); }
        g.restore();
        return { eye: [8, -69] };
    }

    /* ---------- Thi Khôi: cương thi quan phục nhà Thanh, bùa vàng, tay duỗi, nhảy chụm chân ---------- */
    function jiangshi(g, C, A, B) {
        const hop = A.moving ? -Math.abs(Math.sin(A.p * TAU)) * 7 : A.bob * 0.4;
        const land = A.moving ? Math.max(0, 1 - Math.abs(Math.sin(A.p * TAU)) * 4) : 0;
        const robe = C.mid, robeD = C.dark, skin = '#b8c8b4';
        g.save();
        g.translate(A.k > 0 ? A.k * 9 : A.k * 2 - A.hit * 2, hop);
        g.translate(0, -40); g.rotate(A.hit ? -0.14 : A.k > 0 ? 0.08 * A.k : 0); g.translate(0, 40);
        // tay xa duỗi thẳng
        const raise = A.k < 0 ? -A.k / 0.6 * 0.5 : A.k > 0 ? lerp(0.5, -0.35, Math.min(1, A.k * 1.3)) : 0;
        const arm = (far) => {
            const sy = far ? -61 : -59, sx = far ? -1 : 3;
            const a = Math.PI / 2 + 0.06 + raise + (far ? 0.08 : 0) + (A.moving ? Math.sin(A.p * TAU * 2) * 0.03 : Math.sin(A.p * TAU) * 0.02);
            const ex = sx + Math.sin(a) * 22, ey = sy + Math.cos(a) * 22;
            const nx = -Math.cos(a), ny = Math.sin(a);
            const c = far ? shade(robe, -0.3) : robe;
            g.beginPath();
            g.moveTo(sx - nx * 4.4, sy - ny * 4.4);
            g.lineTo(ex - nx * 3.6, ey - ny * 3.6);
            g.lineTo(ex + nx * 4.4, ey + ny * 4.4);
            g.quadraticCurveTo(sx + Math.sin(a) * 10 + nx * 7, sy + Math.cos(a) * 10 + ny * 7, sx + nx * 4.4, sy + ny * 4.4);
            g.closePath();
            ink(g, wash(g, c, sy - 6, sy + 8, 0.2, -0.2), 0.9, 0.85);
            g.beginPath();
            g.moveTo(ex - nx * 3.8, ey - ny * 3.8); g.lineTo(ex + Math.sin(a) * 3 - nx * 3.4, ey + Math.cos(a) * 3 - ny * 3.4);
            g.lineTo(ex + Math.sin(a) * 3 + nx * 4.6, ey + Math.cos(a) * 3 + ny * 4.6); g.lineTo(ex + nx * 4.6, ey + ny * 4.6); g.closePath();
            ink(g, far ? '#c8c0b0' : '#ece6d8', 0.6, 0.8);
            const hx = ex + Math.sin(a) * 5, hy = ey + Math.cos(a) * 5;
            g.beginPath(); g.ellipse(hx, hy, 2.8, 2, -a + Math.PI / 2, 0, TAU); ink(g, far ? shade(skin, -0.25) : skin, 0.6, 0.8);
            g.strokeStyle = rgba(INK, 0.85); g.lineWidth = 0.6;
            for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(hx + Math.sin(a) * 2, hy + Math.cos(a) * 2 + i * 1.1); g.lineTo(hx + Math.sin(a) * 6.4, hy + Math.cos(a) * 6.4 + i * 1.3 + 0.6); g.stroke(); }
        };
        arm(true);
        // chân chụm, giày đế trắng
        for (const [x, far] of [[-2, true], [2, false]]) {
            const b = land * 0.4;
            const r = leg2(g, x, -30, 0.02 + (A.k > 0 ? 0.2 * A.k : 0), b, 13, 15, 4, far ? '#101218' : '#1a1e2a');
            boot(g, r.f, 1, '#0c0d12', '#f0ece0');
        }
        // áo bào dài, viền gấu, bổ tử
        const flap = A.moving ? Math.sin(A.p * TAU * 2) * 1.6 : 0;
        g.beginPath();
        g.moveTo(-8, -63); g.quadraticCurveTo(-11, -40, -12 + flap, -12);
        g.lineTo(11 - flap, -12); g.quadraticCurveTo(10, -40, 9, -63); g.closePath();
        ink(g, wash(g, robe, -63, -12, 0.22, -0.25), 1.1, 0.9);
        g.beginPath(); g.moveTo(-12 + flap, -12); g.lineTo(11 - flap, -12); g.lineTo(11 - flap * 0.8, -15); g.lineTo(-11.6 + flap * 0.8, -15); g.closePath();
        ink(g, '#8a6a3a', 0.5, 0.7);
        for (let i = 0; i < 6; i++) { const x = -10 + i * 3.8; line(g, [x, -14.8, x + 1.6, -12.2], rgba('#e8c060', 0.8), 0.5); }
        line(g, [0, -40, -0.6 + flap * 0.5, -15], rgba(INK, 0.5), 0.6);
        g.beginPath(); g.rect(-5, -55, 10, 10); ink(g, '#9a2a22', 0.6, 0.8);
        g.strokeStyle = '#e8c050'; g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(-3, -47); g.quadraticCurveTo(0, -54, 3, -52); g.moveTo(-1, -52); g.lineTo(2, -48); g.moveTo(-3.6, -46.6); g.lineTo(3.6, -46.6); g.stroke();
        g.beginPath(); g.moveTo(-8, -63); g.quadraticCurveTo(0, -58, 9, -63); g.lineTo(9, -61); g.quadraticCurveTo(0, -55, -8, -61); g.closePath(); ink(g, robeD, 0.6, 0.8);
        // chuỗi triều châu
        g.strokeStyle = '#c86a3a'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(-6, -61); g.quadraticCurveTo(0, -36, 6, -61); g.setLineDash([0.8, 1.4]); g.stroke(); g.setLineDash([]);
        // đầu: mặt xanh tái, mũ quan, bím tóc, bùa vàng
        g.save();
        g.translate(1, -66);
        g.rotate(A.hit ? -0.2 : 0);
        strand(g, -4, -4, 18, 6, -0.25, 0.3, A.p, 1.4, 0.6, '#141214', { lw: 0.3 });
        g.beginPath(); g.ellipse(1, -2, 6, 7, 0, 0, TAU); ink(g, wash(g, skin, -9, 5, 0.15, -0.25), 0.9, 0.9);
        g.beginPath(); g.ellipse(-4.4, -2, 1.4, 2.2, 0, 0, TAU); ink(g, shade(skin, -0.15), 0.5, 0.7);
        g.fillStyle = rgba('#5a6a5a', 0.45); g.beginPath(); g.ellipse(3.4, 1.8, 2.2, 1.6, 0, 0, TAU); g.fill();
        line(g, [2, -3.4, 6, -3.6], INK, 0.9);
        line(g, [3, 3.6, 6.2, 3.2], '#4a1a1a', 0.8);
        g.fillStyle = '#f4f0e4'; g.beginPath(); g.moveTo(4.6, 3.4); g.lineTo(5, 5.4); g.lineTo(5.6, 3.3); g.fill();
        g.beginPath(); g.ellipse(1, -7.6, 9.4, 2.4, 0, 0, TAU); ink(g, '#1c1a20', 0.8, 0.85);
        g.beginPath(); g.moveTo(-5.6, -8); g.quadraticCurveTo(-5, -15, 1, -15.4); g.quadraticCurveTo(7, -15, 7.6, -8); g.closePath();
        ink(g, wash(g, '#2a2630', -16, -8, 0.25, -0.2), 0.8, 0.85);
        g.strokeStyle = rgba('#a83a2a', 0.8); g.lineWidth = 0.6;
        for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(1, -15); g.lineTo(-4 + i * 2.4, -9); g.stroke(); }
        g.beginPath(); g.arc(1, -16.6, 1.8, 0, TAU); ink(g, '#c03028', 0.5, 0.7);
        strand(g, -1, -15, 13, 5, -1.9, 0.25, A.p, 1, 2, wash(g, '#3a7a5a', -18, -10, 0.3, -0.2), { lw: 0.4, curl: 0.5 });
        const sw = Math.sin(A.p * TAU * (A.moving ? 2 : 1)) * 0.18 + (A.moving ? -0.25 : 0) + (A.k > 0 ? -0.5 * A.k : 0);
        g.save();
        g.translate(5.6, -6.8);
        g.rotate(sw);
        g.beginPath(); g.rect(-2.2, 0, 4.4, 14); ink(g, wash(g, '#f2d458', 0, 14, 0.25, -0.15), 0.5, 0.75);
        g.strokeStyle = '#b8201a'; g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(0, 1.4); g.lineTo(0, 12.4); g.moveTo(-1.4, 3); g.lineTo(1.4, 3); g.moveTo(-1.4, 6); g.quadraticCurveTo(0, 5, 1.4, 6.6); g.moveTo(-1.2, 9); g.lineTo(1.2, 10.4); g.moveTo(1.2, 9); g.lineTo(-1.2, 10.4); g.stroke();
        g.restore();
        eyeGlow(g, 4.6, -2, C, B, '#e8f0a0');
        g.restore();
        arm(false);
        g.restore();
        return { eye: [6, -68] };
    }

    /* ---------- Hoàng Cân Lực Sĩ: khăn vàng, cởi trần cuồn cuộn, quần vải, chùy gai ---------- */
    function turban(g, C, A, B) {
        const bob = A.moving ? -Math.abs(A.c) * 1.8 : A.bob * 0.6;
        const skin = C.mid, skinD = shade(C.mid, -0.25), cloth = '#4a3a2a', yel = '#f0c830';
        g.save();
        g.translate(A.k > 0 ? A.k * 6 : A.k * 2 - A.hit * 2, bob);
        if (A.hit) g.rotate(-0.06);
        const swing = A.moving ? 0.35 * Math.sin(A.p * TAU) : 0;
        const fa = arm2(g, -9, -62, 0.3 + swing, 0.55 + swing, 13, 13, 5.4, skinD);
        g.beginPath(); g.arc(fa.h[0], fa.h[1], 3.2, 0, TAU); ink(g, skinD, 0.7, 0.8);
        const L1 = walkLeg(A, 0.5), L0 = walkLeg(A, 0);
        for (const [L, x, far] of [[L1, -4, true], [L0, 4, false]]) {
            const c = far ? shade(cloth, -0.25) : cloth;
            const r = leg2(g, x, -34, L.a * 0.9, L.b, 15, 15, 6.4, c);
            g.strokeStyle = rgba('#d8c8a0', 0.8); g.lineWidth = 0.8;
            for (let i = 0; i < 3; i++) { const t = 0.35 + i * 0.2; const px = lerp(r.k[0], r.f[0], t), py = lerp(r.k[1], r.f[1], t); g.beginPath(); g.moveTo(px - 3, py - 0.6); g.lineTo(px + 3, py + 0.8); g.stroke(); }
            boot(g, r.f, 1.1, '#2a2018', null);
        }
        // thân trần
        g.beginPath();
        g.moveTo(-11, -36); g.quadraticCurveTo(-17, -52, -13, -64); g.quadraticCurveTo(0, -72, 13, -66);
        g.quadraticCurveTo(19, -56, 13, -44); g.quadraticCurveTo(11, -38, 9, -35); g.closePath();
        ink(g, wash(g, skin, -72, -34, 0.22, -0.35), 1.1, 0.9);
        g.strokeStyle = rgba(INK, 0.55); g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(-4, -61); g.quadraticCurveTo(5, -54, 14, -58);
        g.moveTo(5, -54); g.lineTo(5, -40);
        g.moveTo(1, -50); g.quadraticCurveTo(5, -48, 10, -50); g.moveTo(1, -45); g.quadraticCurveTo(5, -43.6, 10, -45);
        g.moveTo(-8, -54); g.quadraticCurveTo(-4, -50, -6, -44);
        g.stroke();
        g.fillStyle = rgba(INK, 0.35);
        for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(2 + (i % 3) * 3, -59 + Math.floor(i / 3) * 2.4, 0.4, 0, TAU); g.fill(); }
        // đai vàng
        g.beginPath(); g.moveTo(-12, -40); g.lineTo(11, -42); g.lineTo(11.6, -35); g.lineTo(-12, -34); g.closePath(); ink(g, yel, 0.7, 0.85);
        strand(g, 8, -37, 14, 5, 0.3, 0.35, A.p, 1.8, 1, yel, { lw: 0.5 });
        // đầu: khăn vàng chít, râu quai nón
        g.save();
        g.translate(4, -70);
        g.rotate(A.hit ? -0.25 : A.k > 0 ? 0.1 * A.k : A.bob * 0.03);
        strand(g, -6, -5, 16, 6, -1.3, 0.4, A.p, 2, 1.2, yel, { lw: 0.5, curl: 0.3 });
        strand(g, -6, -4, 13, 5, -1.0, 0.4, A.p + 0.3, 1.8, 1, shade(yel, -0.15), { lw: 0.5, curl: 0.3 });
        g.beginPath(); g.ellipse(1, 0, 6.6, 7.4, 0, 0, TAU); ink(g, wash(g, skin, -7, 7, 0.2, -0.2), 0.9, 0.9);
        g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-5, 10, 2, 10); g.quadraticCurveTo(8, 10, 8, 3); g.lineTo(5, 4); g.quadraticCurveTo(1, 6, -3, 2); g.closePath();
        ink(g, '#1e1814', 0.5, 0.7);
        g.beginPath(); g.moveTo(-6.8, -1); g.quadraticCurveTo(-6, -10, 1, -10); g.quadraticCurveTo(8, -10, 8, -2); g.quadraticCurveTo(1, -4, -6.8, -1); g.closePath();
        ink(g, wash(g, yel, -10, -1, 0.3, -0.15), 0.8, 0.85);
        g.beginPath(); g.ellipse(-6, -5, 2.4, 2, 0, 0, TAU); ink(g, shade(yel, -0.1), 0.6, 0.8);
        line(g, [2, -2.4, 7.2, -1.8], INK, 1.3);
        line(g, [4, 3.6, 7.4, 3.6], A.k > 0.3 ? '#5a0e0e' : INK, A.k > 0.3 ? 1.6 : 0.7);
        eyeGlow(g, 5, -0.8, C, B);
        g.restore();
        // tay gần cầm chùy gai
        const u = swingArm(A, 0.45 - swing, 3.0, 1.0), f = A.k !== 0 ? u - 0.25 : 1.1 - swing;
        const na = arm2(g, 9, -62, u, f, 13, 12, 5.8, skin);
        g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.6;
        g.beginPath(); g.arc(lerp(9, na.e[0], 0.5), lerp(-62, na.e[1], 0.5), 2.4, 0, Math.PI); g.stroke();
        const ca = A.k !== 0 || A.hit ? f + 0.6 : 2.6 + (A.moving ? swing * 0.2 : 0);
        const cx = Math.sin(ca), cy = Math.cos(ca);
        const top = [na.h[0] + cx * 22, na.h[1] + cy * 22];
        line(g, [na.h[0] - cx * 5, na.h[1] - cy * 5, top[0], top[1]], INK, 3.2);
        line(g, [na.h[0] - cx * 5, na.h[1] - cy * 5, top[0], top[1]], '#6a4424', 2);
        limb(g, na.h[0] + cx * 10, na.h[1] + cy * 10, top[0] + cx * 4, top[1] + cy * 4, 3.2, 4.6);
        ink(g, wash(g, '#5a5a62', top[1] - 8, top[1] + 8, 0.3, -0.3), 0.8, 0.85);
        g.fillStyle = '#c8ccd0';
        for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
            const t = 12 + i * 3.6, bx = na.h[0] + cx * t - cy * s * (3.4 + i * 0.3), by = na.h[1] + cy * t + cx * s * (3.4 + i * 0.3);
            g.beginPath(); g.moveTo(bx + cx, by + cy); g.lineTo(bx - cy * s * 2.4, by + cx * s * 2.4); g.lineTo(bx - cx, by - cy); g.closePath(); g.fill();
        }
        g.beginPath(); g.ellipse(na.h[0], na.h[1], 3.2, 2.8, 0, 0, TAU); ink(g, skin, 0.7, 0.8);
        slashArc(g, 9, -62, 32, A, C.acc);
        g.restore();
        return { eye: [9, -71] };
    }

    /* ---------- Cự Linh Thần: tượng thần đá giáp trụ, vòng hào quang vàng, mắt đỏ, rìu lớn ---------- */
    function statue(g, C, A, B) {
        const st = C.mid, stD = C.dark, stL = C.light;
        const bob = A.moving ? -Math.abs(A.c) * 1.2 : 0;
        const rockF = (c, y0, y1) => wash(g, c, y0, y1, 0.22, -0.35);
        g.save();
        g.translate(A.k > 0 ? A.k * 5 : A.k * 2 - A.hit * 2, bob);
        g.rotate((A.moving ? Math.sin(A.p * TAU) * 0.03 : 0) + (A.hit ? -0.07 : 0));
        // vòng hào quang
        const hc = [2, -82];
        g.save();
        g.globalCompositeOperation = 'lighter';
        softGlow(g, hc[0], hc[1], 26 + B.elite * 3, GOLD, 0.3);
        g.restore();
        g.beginPath(); g.arc(hc[0], hc[1], 17, 0, TAU); g.strokeStyle = rgba(INK, 0.7); g.lineWidth = 3.4; g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = 2.2; g.stroke();
        g.beginPath(); g.arc(hc[0], hc[1], 13.4, 0, TAU); g.strokeStyle = rgba('#f0d070', 0.8); g.lineWidth = 0.7; g.setLineDash([2, 2]); g.stroke(); g.setLineDash([]);
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + A.p * 0.6; flame(g, hc[0] + Math.cos(a) * 18, hc[1] + Math.sin(a) * 18, 4, 1.4, a + Math.PI / 2, rgba('#f0b830', 0.8), 0); }
        // tay xa
        const swing = A.moving ? 0.25 * Math.sin(A.p * TAU) : 0;
        const fa = arm2(g, -15, -64, 0.2 + swing, 0.45 + swing, 15, 14, 6.6, shade(st, -0.3));
        g.beginPath(); g.ellipse(fa.h[0], fa.h[1], 4, 3.6, 0, 0, TAU); ink(g, shade(st, -0.3), 0.8, 0.85);
        // chân
        const L1 = walkLeg(A, 0.5), L0 = walkLeg(A, 0);
        for (const [L, x, far] of [[L1, -6, true], [L0, 6, false]]) {
            const c = far ? shade(st, -0.3) : st;
            const r = leg2(g, x, -34, L.a * 0.7, L.b * 0.6, 15, 15, 7.4, c);
            g.beginPath(); g.moveTo(r.k[0] - 6, r.k[1] - 2); g.lineTo(r.k[0] + 6, r.k[1] - 3); g.lineTo(r.k[0] + 5, r.k[1] + 4); g.lineTo(r.k[0] - 5, r.k[1] + 5); g.closePath();
            ink(g, rockF(shade(c, 0.08), r.k[1] - 3, r.k[1] + 5), 0.8, 0.85);
            boot(g, r.f, 1.5, shade(c, -0.15), null);
        }
        // váy giáp nhiều lớp vảy
        g.beginPath(); g.moveTo(-17, -42); g.lineTo(16, -43); g.lineTo(19, -22); g.quadraticCurveTo(0, -18, -20, -22); g.closePath();
        ink(g, rockF(shade(st, -0.05), -43, -20), 1, 0.9);
        g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.6;
        for (let r = 0; r < 4; r++) {
            const y = -38 + r * 4.6;
            g.beginPath();
            for (let i = 0; i < 9; i++) { const x = -17 + i * 4.2; g.moveTo(x, y); g.arc(x + 2.1, y, 2.1, Math.PI, 0, true); }
            g.stroke();
        }
        line(g, [0, -42, 0, -19], rgba(INK, 0.55), 0.8);
        // ngực giáp, hộ tâm kính
        g.beginPath();
        g.moveTo(-18, -64); g.quadraticCurveTo(-2, -72, 17, -65); g.lineTo(16, -42); g.lineTo(-17, -41); g.closePath();
        ink(g, rockF(st, -72, -40), 1.2, 0.9);
        g.beginPath(); g.arc(0, -54, 6, 0, TAU); ink(g, wash(g, '#c8a040', -60, -48, 0.35, -0.25), 0.8, 0.85);
        g.beginPath(); g.arc(0, -54, 3.4, 0, TAU); g.strokeStyle = rgba('#7a5410', 0.8); g.lineWidth = 0.6; g.stroke();
        g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(-14, -60); g.lineTo(-7, -56); g.moveTo(14, -60); g.lineTo(7, -56); g.moveTo(-14, -48); g.lineTo(-7, -51); g.moveTo(14, -48); g.lineTo(7, -51); g.stroke();
        // đai thú diện
        g.beginPath(); g.moveTo(-18, -45); g.lineTo(17, -46); g.lineTo(17, -40); g.lineTo(-18, -39); g.closePath(); ink(g, rockF(stD, -46, -39), 0.8, 0.85);
        g.beginPath(); g.arc(0, -42.4, 4, 0, TAU); ink(g, wash(g, '#c8a040', -46, -38, 0.35, -0.25), 0.7, 0.85);
        g.fillStyle = INK; g.fillRect(-2.2, -43.6, 1.2, 1); g.fillRect(1, -43.6, 1.2, 1); g.fillRect(-1.6, -41.4, 3.2, 0.8);
        // vết nứt, rêu
        g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(-12, -66); g.lineTo(-9, -60); g.lineTo(-13, -52); g.moveTo(11, -30); g.lineTo(8, -25); g.lineTo(11, -21); g.stroke();
        g.fillStyle = rgba('#5f8a4a', 0.55);
        g.beginPath(); g.ellipse(-14, -44, 4, 1.6, -0.2, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(12, -66, 3, 1.2, 0.3, 0, TAU); g.fill();
        // vai mây
        for (const [x, far] of [[-15, true], [14, false]]) {
            g.beginPath(); g.ellipse(x, -64, 7, 5, far ? 0.3 : -0.3, 0, TAU); ink(g, rockF(far ? shade(st, -0.2) : shade(st, 0.06), -69, -59), 1, 0.85);
            cloudScroll(g, x - 3, -64, 0.45, rgba('#c8a040', 0.9), 0.9);
        }
        // đầu: mũ giáp, mắt đỏ
        g.save();
        g.translate(2, -76);
        g.rotate(A.hit ? -0.2 : A.k > 0 ? 0.08 * A.k : 0);
        g.beginPath(); g.moveTo(-6, -4); g.lineTo(-6, 4); g.quadraticCurveTo(-4, 9, 2, 9); g.quadraticCurveTo(8, 9, 9, 3); g.lineTo(9, -4); g.closePath();
        ink(g, rockF(stL, -5, 9), 1, 0.9);
        g.beginPath(); g.moveTo(-8, -3); g.quadraticCurveTo(-8, -13, 1.5, -14); g.quadraticCurveTo(11, -13, 11, -3); g.lineTo(13, -2); g.lineTo(-10, -2); g.closePath();
        ink(g, rockF(st, -14, -2), 1, 0.9);
        g.beginPath(); g.moveTo(1.5, -14); g.quadraticCurveTo(-2, -22, 4, -26); g.quadraticCurveTo(3, -20, 5, -14); g.closePath(); ink(g, '#b02a22', 0.6, 0.8);
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(1.5 + s * 6, -10); g.quadraticCurveTo(1.5 + s * 13, -14, 1.5 + s * 12, -20); g.quadraticCurveTo(1.5 + s * 9, -14, 1.5 + s * 4, -8); g.closePath(); ink(g, wash(g, '#c8a040', -20, -8, 0.35, -0.25), 0.6, 0.8); }
        line(g, [2, -5.6, 5, -5], INK, 1.2);
        line(g, [6.4, -5, 9, -5.6], INK, 1.2);
        line(g, [3, 5, 8, 5], INK, 1);
        g.save(); g.globalCompositeOperation = 'lighter';
        softGlow(g, 4, -3, 4 + B.elite, '#ff3020', 0.9); softGlow(g, 8, -3, 4 + B.elite, '#ff3020', 0.9);
        g.restore();
        line(g, [2.6, -3, 5, -2.8], '#ff5a3a', 1.4);
        line(g, [6.8, -2.8, 9, -3], '#ff5a3a', 1.4);
        g.restore();
        // tay gần cầm rìu
        const u = swingArm(A, 0.4 - swing, 3.1, 1.1), f = A.k !== 0 || A.hit ? u - 0.2 : 0.9 - swing;
        const na = arm2(g, 15, -64, u, f, 15, 13, 7, st);
        g.beginPath(); g.ellipse(na.e[0], na.e[1], 3.6, 3, 0, 0, TAU); ink(g, rockF(shade(st, 0.1), na.e[1] - 3, na.e[1] + 3), 0.6, 0.8);
        const ax = A.k !== 0 || A.hit ? f + 0.4 : 2.7;
        const vx = Math.sin(ax), vy = Math.cos(ax);
        const tip = [na.h[0] + vx * 26, na.h[1] + vy * 26];
        line(g, [na.h[0] - vx * 8, na.h[1] - vy * 8, tip[0], tip[1]], INK, 3.2);
        line(g, [na.h[0] - vx * 8, na.h[1] - vy * 8, tip[0], tip[1]], '#6a4424', 2);
        const px = vy, py = -vx;
        g.beginPath();
        g.moveTo(tip[0] - vx * 2, tip[1] - vy * 2);
        g.lineTo(tip[0] - vx * 2 + px * 6, tip[1] - vy * 2 + py * 6);
        g.quadraticCurveTo(tip[0] + px * 16 + vx * 4, tip[1] + py * 16 + vy * 4, tip[0] + px * 14 - vx * 10, tip[1] + py * 14 - vy * 10);
        g.lineTo(tip[0] - vx * 9 + px * 5, tip[1] - vy * 9 + py * 5);
        g.lineTo(tip[0] - vx * 9, tip[1] - vy * 9);
        g.closePath();
        ink(g, wash(g, '#b8bcc0', tip[1] - 12, tip[1] + 12, 0.35, -0.3), 0.9, 0.9);
        g.strokeStyle = rgba('#c8a040', 0.9); g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(tip[0] - vx * 3 + px * 5, tip[1] - vy * 3 + py * 5); g.quadraticCurveTo(tip[0] + px * 10 - vx * 5, tip[1] + py * 10 - vy * 5, tip[0] - vx * 8 + px * 6, tip[1] - vy * 8 + py * 6); g.stroke();
        g.beginPath(); g.ellipse(na.h[0], na.h[1], 4, 3.6, 0, 0, TAU); ink(g, st, 0.8, 0.85);
        slashArc(g, 15, -64, 34, A, '#ffd070');
        g.restore();
        return { eye: [8, -79] };
    }

    /* ---------- âm hồn: nữ quỷ áo trắng tóc đen dài, không chân, lửa ma lơ lửng ---------- */
    function ghost(g, C, A, B) {
        const hover = -10 + Math.sin(A.p * TAU) * 2.4 + (A.die ? A.die * 10 : 0);
        const robe = C.mid, hair = '#0e0c10';
        const fire = mix(C.acc, '#8ae8ff', 0.5);
        const orbs = 2 + (B.elite || 0) + (B.boss ? 3 : 0);
        const orb = front => {
            for (let i = 0; i < orbs; i++) {
                const a = A.p * TAU + i * TAU / orbs;
                if ((Math.sin(a) > 0) !== front) continue;
                const x = Math.cos(a) * 24, y = -48 + hover + Math.sin(a) * 6;
                g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y, 7, fire, 0.7); g.restore();
                flame(g, x, y + 2, 7, 2.2, -0.2 + Math.sin(a) * 0.2, rgba(shade(fire, 0.4), 0.85), 0);
            }
        };
        orb(false);
        g.save();
        g.translate(A.k > 0 ? A.k * 7 : -A.hit * 2, hover);
        g.translate(0, -40); g.rotate(A.moving ? 0.14 : A.k > 0 ? 0.2 * A.k : A.hit ? -0.2 : 0); g.translate(0, 40);
        // tóc dài phía sau
        const lash = A.k > 0 ? A.k : 0;
        for (let i = 0; i < 6; i++) strand(g, -2 + i * 0.6, -74, 40 + i * 2, 9, -0.35 - i * 0.06 - (A.moving ? 0.35 : 0) + lash * 0.3, 0.3, A.p + i * 0.15, 2.4, 0.6, hair, { lw: 0, seed: i, curl: -0.35 });
        // tay áo xa
        const sleeve = far => {
            const u = far ? 0.6 + lash * 0.9 : 0.9 + lash * 0.9;
            const s = [far ? -5 : 5, -60];
            strand(g, s[0], s[1], 24, 7, u, 0.45, A.p + (far ? 0.4 : 0), 2.4, 4.6, rgba(far ? shade(robe, -0.15) : robe, 0.9), { lw: 0.6, curl: 0.5 });
            const h = [s[0] + dir(u + 0.3, 22)[0], s[1] + dir(u + 0.3, 22)[1]];
            g.beginPath(); g.ellipse(h[0], h[1], 1.8, 1.2, u, 0, TAU); ink(g, '#f2f0ec', 0.5, 0.7);
            if (lash > 0.4 && !far) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, h[0], h[1], 12 * lash, fire, 0.8); g.restore(); }
        };
        sleeve(true);
        // áo trắng rủ, đuôi tan như khói
        g.beginPath();
        g.moveTo(-6, -66);
        g.quadraticCurveTo(-11, -48, -14, -30);
        for (let i = 0; i < 6; i++) {
            const x = -14 + (i + 1) * 5, y = -22 + Math.sin(A.p * TAU * 2 + i) * 3 - (i % 2) * 4 + (A.moving ? i * 0.8 : 0);
            g.quadraticCurveTo(x - 2.5, y + 7, x, y);
        }
        g.quadraticCurveTo(13, -46, 8, -66);
        g.closePath();
        const gr = g.createLinearGradient(0, -66, 0, -16);
        gr.addColorStop(0, rgba(shade(robe, 0.2), 0.96)); gr.addColorStop(0.6, rgba(robe, 0.85)); gr.addColorStop(1, rgba(robe, 0.15));
        ink(g, gr, 0.8, 0.55);
        g.strokeStyle = rgba(INK, 0.3); g.lineWidth = 0.5;
        for (const x of [-6, -1, 4]) { g.beginPath(); g.moveTo(x * 0.5 + 1, -60); g.quadraticCurveTo(x, -42, x * 1.4, -26); g.stroke(); }
        g.beginPath(); g.moveTo(-5, -66); g.lineTo(2, -54); g.lineTo(7, -66); g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.7; g.stroke();
        // đầu: mặt trắng bệch, tóc rủ che nửa mặt
        g.beginPath(); g.ellipse(2, -72, 5, 6.4, 0.08, 0, TAU); ink(g, wash(g, '#f4f2ee', -78, -66, 0.1, -0.15), 0.7, 0.8);
        g.beginPath();
        g.moveTo(-4, -70); g.quadraticCurveTo(-4, -81, 3, -80); g.quadraticCurveTo(8, -80, 7, -74);
        g.quadraticCurveTo(3, -73, 2, -66); g.quadraticCurveTo(1, -56, 3 + Math.sin(A.p * TAU) * 1.2, -48);
        g.quadraticCurveTo(-3, -56, -4, -70); g.closePath();
        ink(g, hair, 0.4, 0.6);
        line(g, [3, -67.6, 5, -67.8], '#8a1a24', 1);
        eyeGlow(g, 5, -72, C, B, fire);
        sleeve(false);
        g.restore();
        orb(true);
        return { eye: [5, -70] };
    }

    /* ---------- kiếm linh: phi kiếm bọc kiếm khí, tua đỏ, kiếm ảnh xoay quanh ---------- */
    function sword(g, C, A, B) {
        const hover = Math.sin(A.p * TAU) * 2.4 + (A.die ? A.die * 10 : 0);
        const qi = mix(C.acc, '#bfe6ff', 0.4);
        const blade = (L, w, alpha) => {
            g.globalAlpha *= alpha;
            g.beginPath(); g.moveTo(-w, -6); g.lineTo(-w, -L + 5); g.lineTo(0, -L); g.lineTo(w, -L + 5); g.lineTo(w, -6); g.closePath();
            const bg = g.createLinearGradient(-w, 0, w, 0); bg.addColorStop(0, '#f4f8fa'); bg.addColorStop(0.5, '#c8d4dc'); bg.addColorStop(1, '#8a9aa6');
            ink(g, bg, 0.8, 0.85);
            line(g, [0, -8, 0, -L + 6], rgba('#6a7a88', 0.8), 0.6);
            g.beginPath(); g.moveTo(-w * 3.6, -4); g.quadraticCurveTo(0, -9, w * 3.6, -4); g.quadraticCurveTo(0, -5, -w * 3.6, -4); g.closePath(); ink(g, wash(g, GOLD, -8, -3, 0.35, -0.25), 0.7, 0.85);
            g.beginPath(); g.rect(-w * 0.8, -4, w * 1.6, 10); ink(g, '#3a2a40', 0.6, 0.8);
            g.strokeStyle = rgba('#c8a040', 0.8); g.lineWidth = 0.5;
            for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-w * 0.8, -2 + i * 2.4); g.lineTo(w * 0.8, -1 + i * 2.4); g.stroke(); }
            g.beginPath(); g.arc(0, 7.6, w * 0.9, 0, TAU); ink(g, GOLD, 0.6, 0.8);
            g.globalAlpha /= alpha;
        };
        // kiếm ảnh xoay
        const n = (B.elite || 0) + (B.boss ? 4 : 0);
        for (let i = 0; i < n; i++) {
            const a = A.p * TAU + i * TAU / n;
            g.save();
            g.translate(Math.cos(a) * 26, -46 + hover + Math.sin(a) * 9);
            g.rotate(0.5 + Math.sin(a) * 0.3);
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -12, 10, qi, 0.35); g.restore();
            blade(26, 1.4, 0.55);
            g.restore();
        }
        let th = 0.35 + Math.sin(A.p * TAU) * 0.08, dx = 0;
        if (A.moving) th = 0.9;
        if (A.k < 0) th = lerp(0.35, -0.6, -A.k / 0.6);
        else if (A.k > 0) { th = lerp(-0.6, 1.55, Math.min(1, A.k * 1.4)); dx = A.k * 18; }
        if (A.hit) th = -0.4 + Math.sin(A.p * TAU * 3) * 0.2;
        g.save();
        g.translate(dx - A.hit * 2, -42 + hover);
        g.rotate(th);
        g.save();
        g.globalCompositeOperation = 'lighter';
        const aura = g.createLinearGradient(0, 12, 0, -46);
        aura.addColorStop(0, rgba(qi, 0)); aura.addColorStop(0.5, rgba(qi, 0.35 + B.elite * 0.08)); aura.addColorStop(1, rgba('#ffffff', 0.5));
        g.beginPath(); g.ellipse(0, -18, 7 + B.elite, 32, 0, 0, TAU); g.fillStyle = aura; g.fill();
        for (let i = 0; i < 3; i++) {
            const s = i - 1, ph = A.p * TAU * 2 + i * 2;
            g.beginPath(); g.moveTo(s * 5, 10); g.quadraticCurveTo(s * 9 + Math.sin(ph) * 3, -14, s * 3, -40);
            g.strokeStyle = rgba(qi, 0.45); g.lineWidth = 0.9; g.stroke();
        }
        g.restore();
        // tua kiếm
        strand(g, 0, 9, 14, 6, -th * 0.8 + (A.moving ? -0.6 : 0), 0.5, A.p, 0.9, 1.6, wash(g, '#c03028', 8, 22, 0.2, -0.2), { lw: 0.4, curl: 0.3 });
        blade(44, 2.2, 1);
        g.restore();
        if (A.k > 0.2 && A.k < 0.95) { g.save(); g.globalCompositeOperation = 'lighter'; line(g, [dx + 40, -44 + hover, dx - 14, -44 + hover], rgba(qi, 0.55 * (1 - A.k * 0.5)), 3); g.restore(); }
        return { eye: [dx, -60 + hover] };
    }

    /* ---------- Độc Hạt: bọ cạp lớn, càng kẹp, đuôi cong móc độc ---------- */
    function scorpion(g, C, A, B) {
        const sh = C.mid, shD = C.dark;
        const shellF = (y0, y1) => wash(g, sh, y0, y1, 0.3, -0.35);
        g.save();
        g.translate(A.k > 0 ? A.k * 6 : -A.hit * 2, A.moving ? -Math.abs(A.c) * 0.8 : 0);
        const legs = far => {
            for (let i = 0; i < 4; i++) {
                const x = 6 - i * 6, o = i * 0.25 + (far ? 0.5 : 0);
                const a = A.moving ? 0.5 * Math.sin((A.p + o) * TAU) : 0.1 * Math.sin(i);
                const k = [x + dir(a + 1.6 - i * 0.5, 9)[0], -10 + dir(a + 1.6 - i * 0.5, 9)[1] - 4];
                const f = [k[0] + dir(a + 0.3 - i * 0.2, 9)[0], -0.5];
                const c = far ? shade(shD, -0.2) : shD;
                limb(g, x, -10, k[0], k[1], 1.6, 1.2); ink(g, c, 0.6, 0.8);
                limb(g, k[0], k[1], f[0], f[1], 1.2, 0.5); ink(g, c, 0.6, 0.8);
            }
        };
        legs(true);
        // đuôi đốt cong
        const curl = A.k > 0 ? A.k * 0.22 : A.k < 0 ? A.k * 0.08 : Math.sin(A.p * TAU) * 0.03;
        let px = -16, py = -12, ang = -2.3;
        const seg = [];
        for (let i = 0; i < 6; i++) {
            ang -= 0.42 + curl;
            const l = 6.2 - i * 0.3;
            const nx = px + Math.sin(ang) * l, ny = py + Math.cos(ang) * l;
            seg.push([px, py, nx, ny, 4 - i * 0.35]);
            px = nx; py = ny;
        }
        for (const [x0, y0, x1, y1, w] of seg) {
            limb(g, x0, y0, x1, y1, w, w * 0.85); ink(g, shellF(Math.min(y0, y1) - 4, Math.max(y0, y1) + 4), 0.8, 0.85);
            g.beginPath(); g.arc((x0 + x1) / 2, (y0 + y1) / 2, w * 0.5, 3.6, 5.4); g.strokeStyle = rgba(shade(sh, 0.6), 0.6); g.lineWidth = 0.6; g.stroke();
        }
        const ta = ang - 0.6;
        g.beginPath(); g.ellipse(px + Math.sin(ta) * 2.6, py + Math.cos(ta) * 2.6, 3.6, 2.6, -ta + Math.PI / 2, 0, TAU);
        ink(g, wash(g, '#a8321e', py - 4, py + 4, 0.3, -0.3), 0.7, 0.85);
        const sx = px + Math.sin(ta) * 5, sy = py + Math.cos(ta) * 5;
        g.beginPath(); g.moveTo(sx - 1, sy - 1); g.quadraticCurveTo(sx + Math.sin(ta - 1) * 6, sy + Math.cos(ta - 1) * 6, sx + Math.sin(ta - 1.8) * 7, sy + Math.cos(ta - 1.8) * 7); g.lineTo(sx + 1, sy + 1); g.closePath();
        ink(g, '#1a1014', 0.5, 0.8);
        g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, sx, sy, 5 + B.elite * 2, C.acc, 0.6); g.restore();
        // thân đốt
        for (let i = 0; i < 5; i++) {
            const x = -14 + i * 4.6;
            g.beginPath(); g.ellipse(x, -12, 4.2, 5 + Math.sin(i / 4 * Math.PI) * 1.2, 0, 0, TAU);
            ink(g, shellF(-18, -6), 0.8, 0.85);
        }
        g.beginPath(); g.ellipse(10, -12, 7, 5.6, 0, 0, TAU); ink(g, shellF(-18, -6), 0.9, 0.85);
        g.strokeStyle = rgba(shade(sh, 0.6), 0.6); g.lineWidth = 0.6;
        g.beginPath(); g.arc(10, -12, 4.6, 3.8, 5.6); g.stroke();
        for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-14 + i * 4.6, -12, 3, 3.9, 5.5); g.stroke(); }
        legs(false);
        // càng kẹp
        const open = A.k > 0 ? 0.3 + 0.5 * Math.sin(A.k * Math.PI) : A.k < 0 ? 0.6 : 0.15 + Math.sin(A.p * TAU) * 0.08;
        const claw = far => {
            const reach = A.k > 0 ? A.k * 6 : 0;
            const s = [14, -12 + (far ? -1 : 1)];
            const e = [s[0] + 6 + reach * 0.5, s[1] + (far ? -5 : 3)];
            const w = [e[0] + 7 + reach * 0.5, e[1] - 2];
            const c = far ? shade(sh, -0.3) : sh;
            limb(g, s[0], s[1], e[0], e[1], 2.2, 1.8); ink(g, c, 0.7, 0.8);
            limb(g, e[0], e[1], w[0], w[1], 1.8, 3.2); ink(g, c, 0.7, 0.8);
            g.save(); g.translate(w[0], w[1]);
            g.beginPath(); g.moveTo(0, -2.6); g.quadraticCurveTo(8, -4 - open * 4, 10, -1 - open * 3); g.quadraticCurveTo(6, -1, 1, 0); g.closePath(); ink(g, wash(g, c, -6, 0, 0.3, -0.3), 0.7, 0.85);
            g.beginPath(); g.moveTo(0, 2.6); g.quadraticCurveTo(7, 3.4 + open * 3, 9, 1 + open * 2); g.quadraticCurveTo(5, 1, 1, 0); g.closePath(); ink(g, wash(g, c, 0, 5, 0.3, -0.3), 0.7, 0.85);
            g.restore();
        };
        claw(true);
        eyeGlow(g, 14, -15.4, C, B);
        eyeGlow(g, 12, -16, C, B);
        claw(false);
        g.restore();
        return { eye: [14, -16] };
    }

    /* ---------- tứ túc: hồ, lang, hổ, ngưu, Thiên Ngô, thú lớn ---------- */
    const QUAD = {
        fox: { bulk: 0.92, ears: 'tall', snout: 1.3, skull: 0.85, mane: 'ruff', stripes: 0, horns: null, tail: 'brush', leg: 0.85 },
        wolf: { bulk: 1.05, ears: 'tall', snout: 1.15, skull: 1, mane: 'flame', stripes: 0, horns: null, tail: 'thick', leg: 1 },
        tiger: { bulk: 1.2, ears: 'round', snout: 0.62, skull: 1.18, mane: 'cheek', stripes: 1, horns: null, tail: 'thin', leg: 1.2 },
        bull: { bulk: 1.32, ears: 'side', snout: 0.8, skull: 1.1, mane: 0, stripes: 0, horns: 'bull', tail: 'tuft', hump: 1, leg: 1.15, hoof: 1 },
        tianwu: { bulk: 1.3, ears: null, snout: 0, skull: 1, mane: 0, stripes: 1, horns: null, tail: 'ten', leg: 1.2, heads: 8 },
        generic: { bulk: 1.18, ears: 'tall', snout: 1, skull: 1, mane: 'tuft', stripes: 0, horns: 'curl', tail: 'thick', leg: 1.05 }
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
        const S = B.v.shape, cfg = QUAD[S] || QUAD.generic;
        const lunge = A.k > 0 ? A.k * 9 : A.k * 4;
        const rise = A.k > 0 ? Math.sin(A.k * Math.PI) * 6 : 0;
        const bob = A.moving ? -Math.abs(A.c) * 1.5 : A.bob * 0.4;
        // Cửu Vĩ: lướt trên mây, không chạm đất
        const flyer = S === 'fox' && B.v.tails > 1;
        const float = flyer ? 9 + (A.moving ? Math.sin(A.p * TAU) * 3 : A.bob * 2.5) - A.die * 8 : 0;
        if (flyer) {
            for (let j = 0; j < 3; j++) {
                const u = (j / 3 + A.p * (A.moving ? 1 : 0.4)) % 1;
                const cx = 26 - u * 64, a = Math.sin(u * Math.PI) * 0.7 * (1 - A.die);
                g.save(); g.globalAlpha *= a;
                for (const [dx, dy, r] of [[-5, 0, 4.5], [1, -1.6, 5.5], [7, 0.4, 4]]) { g.beginPath(); g.ellipse(cx + dx, -3 + dy, r * 1.4, r * 0.6, 0, 0, TAU); g.fillStyle = '#f8f4ee'; g.fill(); }
                cloudScroll(g, cx - 6, -2.6, 0.7, rgba(PINK, 0.8), 0.6);
                g.restore();
            }
        }
        g.save();
        g.translate(lunge - A.hit * 2.5, -rise + bob - float);
        g.translate(0, -26);
        g.rotate(A.k > 0 ? -0.16 * A.k : A.hit ? -0.1 : 0);
        g.scale(cfg.bulk, cfg.bulk);
        g.translate(0, 26);
        const fur = C.mid, dk = C.dark, lt = C.light;
        const stripeC = B.tone === 'tiger_black' ? rgba('#8a8078', 0.9) : rgba('#100c0a', 0.88);
        const white = B.tone === 'tiger_white' || B.tone === 'fox' || B.tone === 'wolf_white';
        const tailFill = wash(g, fur, -50, -26, 0.25, -0.1);
        // đuôi
        if (S === 'fox' && B.v.tails > 1) fannedTails(g, C, A, -21, -30, B.v.tails, B.boss ? 62 : 30, B.boss);
        else if (cfg.tail === 'ten') {
            for (let i = 0; i < 10; i++) {
                const pts = strand(g, -21, -30, 20 + (i % 3) * 5, 7, -1.2 - i * 0.2, 0.35, A.p + i * 0.11, 1.6, 0.7, wash(g, fur, -52, -20, 0.2, -0.2), { curl: 0.6, seed: i, lw: 0.5 });
                const e = pts[pts.length - 2];
                tuft(g, e[0], e[1], 1.6, Math.atan2(e[1] + 30, e[0] + 21), dk);
            }
        } else if (cfg.tail === 'brush') {
            const gold = B.tone === 'fox_gold';
            const pts = strand(g, -21, -30, gold ? 32 : 28, 8, gold ? -1.75 : -1.9, 0.35, A.p, 2.2, 1.4, tailFill, { bulge: 4.2, curl: 0.4 });
            const e = pts[pts.length - 2];
            if (gold) {
                // đuôi lửa: lưỡi lửa vàng tuôn ra sau như vệt cháy
                g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, e[0], e[1], 12, '#ffb030', 0.45); g.restore();
                for (let i = 2; i < pts.length; i++) flame(g, pts[i][0], pts[i][1], 4 + i * 1.1, 1.8, -1.7 - i * 0.06 + Math.sin(A.p * TAU * 2 + i) * 0.25, rgba(i % 2 ? '#ffd86a' : '#fff0b8', 0.85), 0);
            }
            g.beginPath(); g.arc(e[0], e[1], 3, 0, TAU); g.fillStyle = B.tone === 'fox' ? PINK : gold ? '#fff4c8' : shade(lt, 0.6); g.fill();
        } else if (cfg.tail === 'thick') {
            const pts = strand(g, -21, -30, 22, 7, -2.2, 0.3, A.p, 2.4, 1, tailFill, { bulge: 2.8, curl: 0.5 });
            for (let i = 2; i < pts.length - 1; i += 2) tuft(g, pts[i][0], pts[i][1], 1.6, Math.PI * 0.9 + i * 0.1, dk);
        } else if (cfg.tail === 'thin') {
            const pts = strand(g, -21, -30, 28, 9, -1.7, 0.4, A.p, 1.6, 1, fur, { curl: 0.9 });
            for (let i = 2; i < pts.length; i += 2) {
                const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
                const nx = -dy / d * 2, ny = dx / d * 2;
                line(g, [b[0] - nx, b[1] - ny, b[0] + nx, b[1] + ny], stripeC, 1.2);
            }
            const e = pts[pts.length - 1];
            g.beginPath(); g.arc(e[0], e[1], 1.6, 0, TAU); g.fillStyle = stripeC; g.fill();
        } else {
            strand(g, -21, -29, 14, 5, -0.6, 0.3, A.p, 0.8, 0.5, dk);
            tuft(g, -27, -20, 2.2, 1.6, dk);
        }
        const leg = (x, y, a, bend, hind, far) => {
            const c = far ? shade(fur, -0.3) : shade(fur, -0.06), s = cfg.leg;
            let p1, f;
            if (hind) {
                p1 = [x + dir(a + 0.4, 10)[0], y + dir(a + 0.4, 10)[1]];
                const p2 = [p1[0] + dir(a - 0.5 - bend, 8)[0], p1[1] + dir(a - 0.5 - bend, 8)[1]];
                f = [p2[0] + dir(a + 0.1, 6.5)[0], p2[1] + dir(a + 0.1, 6.5)[1]];
                limb(g, x, y, p1[0], p1[1], 5 * s, 3 * s); ink(g, c, 0.8, 0.8);
                limb(g, p1[0], p1[1], p2[0], p2[1], 2.8 * s, 2 * s); ink(g, c, 0.7, 0.8);
                limb(g, p2[0], p2[1], f[0], f[1], 2 * s, 1.8 * s); ink(g, c, 0.7, 0.8);
            } else {
                p1 = [x + dir(a, 11)[0], y + dir(a, 11)[1]];
                f = [p1[0] + dir(a - bend, 12)[0], p1[1] + dir(a - bend, 12)[1]];
                limb(g, x, y, p1[0], p1[1], 3.8 * s, 2.4 * s); ink(g, c, 0.8, 0.8);
                limb(g, p1[0], p1[1], f[0], f[1], 2.3 * s, 1.8 * s); ink(g, c, 0.7, 0.8);
            }
            if (cfg.stripes) for (const t of [0.4, 0.75]) {
                const mx = lerp(x, p1[0], t), my = lerp(y, p1[1], t), w = (hind ? 4.4 : 3.2) * s;
                brush(g, mx - w, my - 0.6, mx, my + 0.4, mx + w * 0.6, my + 0.2, 0.7, stripeC);
            }
            if (cfg.hoof) { g.beginPath(); g.ellipse(f[0] + 0.6, f[1] + 0.2, 2.3 * s, 1.5, 0, 0, TAU); ink(g, '#1c1612', 0.6, 0.8); }
            else {
                g.beginPath(); g.ellipse(f[0] + 1.2, f[1] + 0.1, 2.7 * s, 1.6 * s, 0, 0, TAU); ink(g, c, 0.7, 0.8);
                g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 0.4;
                g.beginPath(); g.moveTo(f[0] + 1.6, f[1] - 0.9); g.lineTo(f[0] + 1.8, f[1] + 1.4); g.moveTo(f[0] + 2.9, f[1] - 0.7); g.lineTo(f[0] + 3.1, f[1] + 1.4); g.stroke();
            }
        };
        const ph = o => A.moving ? Math.sin((A.p + o) * TAU) : 0;
        const bd = o => A.moving ? 0.8 * Math.max(0, Math.cos((A.p + o) * TAU)) : 0;
        const reach = A.k > 0 ? 0.9 * A.k : A.k * 0.3;
        // phi lướt: chân trước duỗi tới, chân sau duỗi ra sau như đang nhảy giữa không trung
        const sail = A.moving ? Math.sin(A.p * TAU) : A.bob * 0.4;
        const fa = (o, far) => flyer ? 0.95 + 0.3 * sail + (far ? 0.15 : 0) + reach : 0.45 * ph(o) + reach;
        const ha = (o, far) => flyer ? -1.05 + 0.25 * sail - (far ? 0.15 : 0) - reach * 0.4 : 0.45 * ph(o) - reach * 0.4;
        const fb = o => flyer ? 0.5 + 0.3 * Math.max(0, -sail) : bd(o);
        const hb = o => flyer ? 0.2 : bd(o);
        leg(12, -25, fa(0.5, true), fb(0.5), false, true);
        leg(-14, -26, ha(0, true), hb(0), true, true);
        // thân: ngực sâu, eo thon, mông tròn
        const hump = cfg.hump ? 4 : 0;
        g.beginPath();
        g.moveTo(-24, -28);
        g.bezierCurveTo(-22, -38, -10, -37, 0, -35 - hump * 0.3);
        g.bezierCurveTo(8, -35 - hump, 12, -39 - hump, 18, -37);
        g.bezierCurveTo(24, -35, 25, -27, 22, -21);
        g.bezierCurveTo(20, -16, 14, -15, 10, -17);
        g.bezierCurveTo(4, -19, -4, -18, -10, -18.5);
        g.bezierCurveTo(-18, -17, -26, -20, -24, -28);
        g.closePath();
        const gr = g.createLinearGradient(0, -39, 0, -15);
        gr.addColorStop(0, shade(fur, -0.3)); gr.addColorStop(0.45, fur); gr.addColorStop(1, lt);
        ink(g, gr, 1, 0.85);
        g.save(); g.clip();
        g.fillStyle = rgba(white ? '#ffffff' : lt, white ? 0.7 : 0.45);
        g.beginPath(); g.moveTo(24, -26); g.bezierCurveTo(16, -22, 4, -22, -12, -21); g.lineTo(-12, -14); g.lineTo(24, -14); g.closePath(); g.fill();
        if (cfg.stripes) for (let i = 0; i < 7; i++) {
            const x = -21 + i * 6, top = -37 + Math.abs(i - 3) * 0.4;
            brush(g, x, top, x - 2.6, top + 7, x + 0.6, top + 15, 1.8, stripeC);
            brush(g, x - 1.4, top + 5, x + 1.6, top + 8, x + 2.6, top + 11, 0.6, stripeC);
        }
        g.restore();
        g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.6;
        g.beginPath(); g.arc(-15, -27, 7.5, -2.2, 0.6); g.stroke();
        g.beginPath(); g.arc(13, -27, 6, -2.6, -0.2); g.stroke();
        g.strokeStyle = rgba(INK, 0.3); g.lineWidth = 0.5;
        for (let i = 0; i < 7; i++) { const x = -19 + i * 5.4; g.beginPath(); g.moveTo(x, -35.6 + Math.abs(i - 3) * 0.3); g.quadraticCurveTo(x - 1.4, -33, x - 2.8, -31.6); g.stroke(); }
        // bờm / dấu hiệu loài
        if (cfg.mane === 'flame') {
            const mc = wash(g, shade(dk, -0.3), -50, -26, 0.15, 0);
            for (let i = 0; i < 9; i++) {
                const a = -1.1 - i * 0.12 + Math.sin(A.p * TAU + i * 0.8) * 0.12 - (A.moving ? 0.25 : 0);
                flame(g, 6 + i * 1.7, -35 + i * 0.9, (B.boss ? 11 : 8) - Math.abs(i - 4) * 0.6, 2.2, a, mc, 0.5);
            }
            for (let i = 0; i < 4; i++) flame(g, 9 + i * 2.4, -35 + i, 4.6, 1, -1.3 - i * 0.1, rgba(shade(lt, 0.3), 0.55), 0);
            cloudScroll(g, 8, -28, 0.85, rgba(INK, 0.7), 2.4);
            cloudScroll(g, 8, -28, 0.85, GOLD, 1.4);
            cloudScroll(g, -14, -30, 0.55, GOLD, 1.1);
        } else if (cfg.mane === 'tuft') {
            const mc = B.boss ? shade(lt, 0.2) : shade(fur, -0.25);
            for (let i = 0; i < (B.boss ? 9 : 6); i++) tuft(g, 13 + i * 1.3, -33 + i * 1.6, B.boss ? 3.4 : 2.6, -2.2 + i * 0.25, mc);
        } else if (cfg.mane === 'ruff') {
            for (let i = 0; i < 5; i++) tuft(g, 19 + i * 0.6, -30 + i * 2, 2.2, 0.2 + i * 0.25, '#ffffff');
        }
        if (B.elite >= 1 && !cfg.stripes && cfg.mane !== 'flame') {
            g.strokeStyle = rgba(C.acc, 0.7); g.lineWidth = 1;
            for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-10 + i * 7, -34); g.quadraticCurveTo(-12 + i * 7, -28, -9 + i * 7, -24); g.stroke(); }
        }
        leg(12, -24, fa(0, false), fb(0), false, false);
        leg(-14, -25, ha(0.5, false), hb(0.5), true, false);
        let eye;
        if (cfg.heads) eye = humanHeads(g, C, A, B, cfg.heads);
        else eye = beastHead(g, C, A, B, cfg, stripeC, white);
        g.restore();
        return { eye };
    }

    function beastHead(g, C, A, B, cfg, stripeC, white) {
        const S = B.v.shape, fur = C.mid, dk = C.dark, lt = C.light;
        g.save();
        g.translate(18, -31);
        g.rotate(A.k > 0 ? -0.1 * A.k : A.hit ? -0.25 : A.bob * 0.03);
        g.beginPath(); g.moveTo(-5, -5); g.quadraticCurveTo(0, -11, 7, -9); g.lineTo(7, 1); g.quadraticCurveTo(1, 4, -4, 4); g.closePath();
        ink(g, wash(g, fur, -11, 4, 0.05, -0.1), 0.8, 0.8);
        const sk = cfg.skull, L = 9 * cfg.snout, jaw = A.k > 0.25 ? 0.55 * A.k : 0.04;
        const hx = 8, hy = -8;
        if (cfg.horns === 'bull') {
            for (const far of [true, false]) {
                const o = far ? 2.4 : 0;
                g.beginPath(); g.moveTo(hx - 2 + o, hy - 5); g.bezierCurveTo(hx - 9 + o, hy - 9, hx - 6 + o, hy - 17, hx + o, hy - 18); g.quadraticCurveTo(hx - 3 + o, hy - 12, hx + 2 + o, hy - 5.4); g.closePath();
                ink(g, wash(g, far ? '#b8ac94' : '#ece2c8', hy - 18, hy - 5, 0.3, -0.3), 0.7, 0.85);
            }
        } else if (cfg.horns === 'curl') {
            g.beginPath(); g.moveTo(hx + 1, hy - 5); g.bezierCurveTo(hx - 6, hy - 14, hx - 14, hy - 8, hx - 9, hy - 3); g.strokeStyle = rgba(INK, 0.8); g.lineWidth = 3.2; g.stroke();
            g.strokeStyle = wash(g, '#e8dcc4', hy - 14, hy - 2, 0.4, -0.2); g.lineWidth = 2; g.stroke();
        }
        const ear = (dx, far) => {
            const c = far ? shade(fur, -0.25) : shade(fur, -0.08);
            if (cfg.ears === 'round') {
                g.beginPath(); g.arc(hx - 2 + dx, hy - 5.4 * sk, 2.6, Math.PI, 0); g.closePath(); ink(g, c, 0.6, 0.8);
                g.beginPath(); g.arc(hx - 2 + dx, hy - 5.2 * sk, 1.3, Math.PI, 0); g.fillStyle = white ? '#2a2420' : '#f4ece0'; g.fill();
            } else if (cfg.ears === 'side') {
                g.beginPath(); g.ellipse(hx - 5 + dx, hy - 2, 3.4, 1.3, -0.5, 0, TAU); ink(g, c, 0.6, 0.8);
            } else if (cfg.ears === 'tall') {
                const h = S === 'fox' ? 10 : 8.4;
                g.beginPath(); g.moveTo(hx - 4 + dx, hy - 4); g.lineTo(hx - 3 + dx, hy - 4 - h); g.lineTo(hx + 1 + dx, hy - 5); g.closePath(); ink(g, c, 0.7, 0.8);
                g.beginPath(); g.moveTo(hx - 3.2 + dx, hy - 5); g.lineTo(hx - 2.8 + dx, hy - 2.5 - h); g.lineTo(hx - 0.6 + dx, hy - 5.4); g.closePath();
                g.fillStyle = S === 'fox' ? PINK : rgba(INK, 0.5); g.fill();
            }
        };
        ear(-2.4, true);
        g.save(); g.translate(hx + 3, hy + 3.4 * sk); g.rotate(jaw);
        g.beginPath(); g.moveTo(-4, 0); g.lineTo(L + 1.4, -0.4); g.quadraticCurveTo(L - 1, 2.6 * sk, -1, 2.8 * sk); g.closePath(); ink(g, shade(lt, 0.15), 0.7, 0.8);
        if (jaw > 0.1) { g.fillStyle = '#f4ecd8'; g.beginPath(); g.moveTo(L - 2, -0.2); g.lineTo(L - 1.4, -2.4); g.lineTo(L - 0.6, -0.2); g.fill(); }
        g.restore();
        if (jaw > 0.1) { g.beginPath(); g.moveTo(hx, hy + 3.4 * sk); g.lineTo(hx + 4 + L, hy + 3); g.lineTo(hx + 3 + L, hy + 6 + jaw * 6); g.closePath(); g.fillStyle = '#6a1414'; g.fill(); }
        g.beginPath();
        g.moveTo(hx - 6 * sk, hy + 2);
        g.bezierCurveTo(hx - 7 * sk, hy - 6 * sk, hx + 1, hy - 8 * sk, hx + 5 * sk, hy - 4.8 * sk);
        g.quadraticCurveTo(hx + 5 * sk + L * 0.45, hy - 3.6 * sk, hx + 4 * sk + L, hy - 1.4);
        g.quadraticCurveTo(hx + 5.6 * sk + L, hy + 0.8, hx + 4 * sk + L, hy + 2.8);
        g.lineTo(hx + 2, hy + 3.6 * sk);
        g.quadraticCurveTo(hx - 3, hy + 6 * sk, hx - 6 * sk, hy + 2);
        g.closePath();
        ink(g, wash(g, fur, hy - 8, hy + 5, 0.15, -0.15), 0.9, 0.85);
        g.beginPath(); g.moveTo(hx + 1, hy + 3.4 * sk); g.quadraticCurveTo(hx + 2 + L * 0.5, hy - 0.4, hx + 4 * sk + L, hy + 2.6); g.lineTo(hx + 2, hy + 3.8 * sk); g.closePath();
        g.fillStyle = rgba(white || S === 'tiger' || S === 'fox' ? '#ffffff' : lt, white ? 0.85 : 0.6); g.fill();
        if (cfg.mane === 'cheek') for (let i = 0; i < 4; i++) tuft(g, hx - 5 * sk, hy + i * 1.6, 2.2, Math.PI * 0.85 + i * 0.2, white ? '#ffffff' : shade(lt, 0.3));
        if (cfg.mane === 'flame') for (let i = 0; i < 3; i++) tuft(g, hx - 5, hy + 1 + i * 1.6, 2, Math.PI * 0.8 + i * 0.25, shade(dk, -0.2));
        if (cfg.stripes) {
            brush(g, hx - 4, hy - 4, hx - 2, hy - 1, hx - 3.6, hy + 2, 0.6, stripeC);
            brush(g, hx - 1.4, hy - 6, hx, hy - 3, hx - 1, hy - 0.6, 0.5, stripeC);
            g.strokeStyle = stripeC; g.lineWidth = 0.7;
            const wx = hx + 2.6, wy = hy - 6.4 * sk;
            g.beginPath();
            g.moveTo(wx - 1.6, wy); g.lineTo(wx + 1.6, wy);
            g.moveTo(wx - 1.3, wy + 1.4); g.lineTo(wx + 1.3, wy + 1.4);
            g.moveTo(wx - 1.8, wy + 2.8); g.lineTo(wx + 1.8, wy + 2.8);
            g.moveTo(wx, wy); g.lineTo(wx, wy + 2.8);
            g.stroke();
        }
        if (S === 'wolf') { g.strokeStyle = rgba(shade(lt, 0.3), 0.7); g.lineWidth = 0.6; g.beginPath(); g.moveTo(hx + 2, hy - 4); g.quadraticCurveTo(hx + 6, hy - 3.4, hx + L + 2, hy - 1); g.stroke(); }
        if (S === 'fox') { g.beginPath(); g.moveTo(hx + 2, hy - 7 * sk); g.quadraticCurveTo(hx + 3.4, hy - 5, hx + 2.6, hy - 3.4); g.strokeStyle = '#c84060'; g.lineWidth = 0.9; g.stroke(); }
        g.beginPath(); g.ellipse(hx + 4 * sk + L, hy + 0.2, 1.3, 1, 0, 0, TAU); g.fillStyle = S === 'fox' && !white ? INK : '#1a1210'; g.fill();
        if (cfg.horns === 'bull') { g.beginPath(); g.arc(hx + 4 * sk + L - 0.4, hy + 2.4, 1.3, -0.4, Math.PI + 0.3); g.strokeStyle = '#e0b440'; g.lineWidth = 0.7; g.stroke(); }
        if (S === 'tiger' || S === 'fox') {
            g.strokeStyle = rgba(white ? '#5a5048' : '#f4ecd8', 0.7); g.lineWidth = 0.3;
            for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(hx + L - 1, hy + 2); g.lineTo(hx + L + 6, hy + 1.6 + i * 1.6); g.stroke(); }
        }
        const ex = hx + 3 * sk, ey = hy - 2.8 * sk;
        g.beginPath(); g.moveTo(ex - 2, ey + 0.3); g.quadraticCurveTo(ex, ey - 1.8, ex + 2.2, ey - 0.2); g.quadraticCurveTo(ex, ey + 1.2, ex - 2, ey + 0.3); g.closePath();
        g.fillStyle = '#1a1210'; g.fill();
        line(g, [ex - 2.4, ey - 1.6, ex + 2, ey - 2.2], rgba(INK, 0.8), 0.7);
        eyeGlow(g, ex + 0.3, ey - 0.2, C, B, S === 'wolf' ? '#f0c040' : S === 'tiger' ? '#e8b830' : null);
        ear(0, false);
        g.restore();
        return [18 + ex, -31 + ey];
    }

    /* Thiên Ngô: tám đầu mặt người mọc trên cổ hổ */
    function humanHeads(g, C, A, B, n) {
        const skin = '#ead2b0';
        const spots = [[8, -18, 3.6], [15, -22, 3.6], [21, -16, 3.4], [4, -26, 3.2], [12, -30, 3.4], [20, -27, 3.2], [13, -12, 3.2], [24, -9, 3.2]].slice(0, n);
        g.save();
        g.translate(14, -28);
        g.rotate(A.k > 0 ? -0.1 * A.k : A.hit ? -0.2 : 0);
        g.translate(-14, 28);
        g.beginPath(); g.moveTo(10, -36); g.quadraticCurveTo(14, -40, 22, -34); g.lineTo(24, -22); g.quadraticCurveTo(16, -18, 12, -24); g.closePath();
        ink(g, wash(g, C.mid, -40, -20, 0.1, -0.15), 0.8, 0.8);
        let eye = [12, -30];
        spots.forEach(([x, y, r], i) => {
            const wob = Math.sin(A.p * TAU + i * 1.3) * 0.8;
            const cx = x + 2, cy = y - 10 + wob;
            g.beginPath(); g.moveTo(x - 1, y - 6); g.lineTo(cx, cy); g.strokeStyle = rgba(INK, 0.8); g.lineWidth = r * 0.9; g.stroke();
            g.strokeStyle = shade(C.mid, -0.1); g.lineWidth = r * 0.6; g.stroke();
            g.beginPath(); g.ellipse(cx, cy, r * 0.82, r, 0, 0, TAU); ink(g, wash(g, skin, cy - r, cy + r, 0.15, -0.2), 0.7, 0.85);
            g.beginPath(); g.arc(cx, cy - r * 0.3, r * 0.86, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(cx, cy - r * 0.6); g.closePath(); g.fillStyle = '#16120f'; g.fill();
            g.beginPath(); g.arc(cx - 0.2, cy - r * 1.1, r * 0.34, 0, TAU); g.fillStyle = '#16120f'; g.fill();
            g.fillStyle = INK;
            g.fillRect(cx - r * 0.42, cy - 0.2, r * 0.26, r * 0.2); g.fillRect(cx + r * 0.16, cy - 0.2, r * 0.26, r * 0.2);
            if (A.k > 0.2) { g.beginPath(); g.ellipse(cx, cy + r * 0.5, r * 0.22, r * 0.2 + A.k * r * 0.2, 0, 0, TAU); g.fillStyle = '#6a1414'; g.fill(); }
            else line(g, [cx - r * 0.25, cy + r * 0.5, cx + r * 0.25, cy + r * 0.5], rgba(INK, 0.7), 0.4);
            if (i === 4) eye = [cx, cy];
        });
        g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, eye[0], eye[1] - 2, 10 + B.elite * 2, C.acc, 0.25); g.restore();
        g.restore();
        return eye;
    }

    /* ---------- điểu: thân thon, cánh lớn, đuôi lông dài; Kim Ô ba chân ---------- */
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
        const feet = B.v.crow ? [0, 0.33, 0.66] : [0, 0.5];
        for (const o of feet) {
            const a = A.moving ? Math.sin((A.p + o) * TAU * 2) * 0.4 : 0.1;
            const k = [-2 + o * 4 + Math.sin(a) * 6, -16];
            limb(g, -2 + o * 4, -26, k[0], k[1], 1.4, 1); ink(g, '#c9a046', 0.5, 0.7);
            limb(g, k[0], k[1], k[0] + 1, -1, 1, 0.8); ink(g, '#c9a046', 0.5, 0.7);
            for (const d of [-2.4, 0, 2.4]) line(g, [k[0] + 1, -1, k[0] + 1 + d, 0.6], '#3a2a1e', 0.6);
        }
        g.beginPath(); g.ellipse(0, -32, 15, 9, -0.15, 0, TAU);
        ink(g, wash(g, C.mid, -41, -23, 0.25, -0.25), 1, 0.85);
        g.beginPath(); g.ellipse(4, -29, 8, 5, -0.2, 0, TAU); g.fillStyle = rgba(shade(C.light, 0.4), 0.8); g.fill();
        g.strokeStyle = rgba(INK, 0.3); g.lineWidth = 0.5;
        for (let i = 0; i < 6; i++) { const x = -8 + i * 3.4; g.beginPath(); g.arc(x, -34 + Math.abs(i - 2.5), 2, 0.3, Math.PI - 0.3); g.stroke(); }
        const na = Math.PI - 0.5 + (A.k > 0 ? 0.4 * A.k : 0);
        strand(g, 10, -36, 20, 5, na, 0.05, A.p, 4, 2.6, wash(g, C.mid, -56, -36, 0.25, -0.1), { lw: 0.8 });
        const hx = 10 + Math.sin(na) * 20, hy = -36 + Math.cos(na) * 20;
        g.beginPath(); g.ellipse(hx, hy, 4.4, 3.6, 0, 0, TAU); ink(g, wash(g, C.mid, hy - 4, hy + 4, 0.3, -0.1), 0.8, 0.85);
        g.beginPath(); g.moveTo(hx + 3, hy - 1.6); g.quadraticCurveTo(hx + 9, hy - 1.4, hx + 11, hy + 1.2); g.lineTo(hx + 3, hy + 1.6); g.closePath(); ink(g, '#d9a520', 0.6, 0.8);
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

    /* ---------- long / xà: thân dài uốn, vảy, vây lưng đỏ, bụng vảy ngang, râu, sừng nai, ngọc lửa ---------- */
    function dragon(g, C, A, B) {
        const serpent = B.v.shape === 'serpent';
        const FIN = B.tone === 'dragon_gold' ? '#c8401e' : '#b02a22';
        const belly = mix(C.light, '#f0e2b8', 0.5);
        const N = 22;
        const pts = [];
        const ph = A.p * TAU * (serpent ? (A.moving ? 1 : 0.5) : (A.moving ? 2 : 1));
        for (let i = 0; i < N; i++) {
            const lead = Math.max(0, 6 - i);
            const lungeK = A.k > 0 ? A.k * lead * 2.2 : A.k * lead * 0.7;
            if (serpent) {
                const x = 34 - i * 4.4 + lungeK - A.hit * lead * 0.5;
                const y = -30 + Math.sin(i * 0.5 - ph) * (A.moving ? 8 : 5) * Math.min(1, i / 4 + 0.3) - Math.max(0, 5 - i) * 3.4 + i * 0.5 + (A.die ? A.die * lead * 2.4 : 0);
                pts.push([x, y]);
                continue;
            }
            // rồng bay: sóng uốn chạy dọc thân từ đầu tới đuôi, cả thân lơ lửng trên mây
            const env = Math.min(1, 0.3 + i / 5);
            const x = 36 - i * 4.6 + lungeK - A.hit * lead * 0.6 + Math.cos(i * 0.45 - ph) * 2.2 * env;
            const y = -46 + Math.sin(i * 0.45 - ph) * 14 * env - Math.max(0, 4 - i) * 3.4 + (A.k < 0 ? -A.k * lead * 1.5 : 0) + A.die * (10 + i * 0.6);
            pts.push([x, y]);
        }
        if (!serpent) {
            // mây tường vân trôi dưới bụng
            for (let j = 0; j < 4; j++) {
                const u = ((j / 4 + A.p * (A.moving ? 1 : 0.5)) % 1);
                const cx = 50 - u * 110, cy = -14 + Math.sin(j * 2.1) * 3, a = Math.sin(u * Math.PI) * 0.75 * (1 - A.die);
                if (a < 0.05) continue;
                g.save(); g.globalAlpha *= a;
                for (const [dx, dy, r] of [[-6, 1, 5], [0, -2, 6.5], [7, 0, 5], [2, 2.5, 6]]) { g.beginPath(); g.ellipse(cx + dx, cy + dy, r * 1.3, r * 0.7, 0, 0, TAU); g.fillStyle = '#f6f2ea'; g.fill(); }
                cloudScroll(g, cx - 7, cy + 1, 0.85, rgba('#8aa0b8', 0.8), 0.8);
                g.restore();
            }
        }
        const W = i => lerp(serpent ? 5.6 : 7.6, 1.3, Math.pow(i / (N - 1), 1.1)) * (serpent ? 1.1 : 1);
        const Lp = [], Rp = [], Mp = [];
        for (let i = 0; i < N; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            Lp.push([pts[i][0] - dy / d * W(i), pts[i][1] + dx / d * W(i)]);
            Rp.push([pts[i][0] + dy / d * W(i), pts[i][1] - dx / d * W(i)]);
            Mp.push([pts[i][0] + dy / d * W(i) * 0.25, pts[i][1] - dx / d * W(i) * 0.25]);
        }
        // chân bay: chân trước vươn tới cào mây, chân sau duỗi ra sau
        const legAt = (i, far) => {
            const p = [lerp(pts[i][0], Rp[i][0], 0.6), lerp(pts[i][1], Rp[i][1], 0.6)];
            const front = i < 8;
            const sw = Math.sin(i * 0.45 - ph + (far ? 0.9 : 0));
            const a = front ? 1.05 + 0.35 * sw + (A.k > 0 ? 0.5 * A.k : 0) : -0.85 + 0.3 * sw;
            const k = [p[0] + dir(a, 8)[0], p[1] + dir(a, 8)[1]];
            const fa = front ? a - 1.2 : a + 1.1;
            const f = [k[0] + dir(fa, 6.5)[0], k[1] + dir(fa, 6.5)[1]];
            const c = far ? shade(C.mid, -0.35) : C.mid;
            limb(g, p[0], p[1], k[0], k[1], 2.8, 2); ink(g, c, 0.7, 0.8);
            limb(g, k[0], k[1], f[0], f[1], 2, 1.4); ink(g, c, 0.7, 0.8);
            flame(g, k[0], k[1], 4.6, 1.3, a + (front ? -2.4 : 2.4), rgba(FIN, 0.9), 0.4);
            g.strokeStyle = rgba(INK, 0.9); g.lineWidth = 0.9;
            for (let j = -2; j <= 2; j++) {
                const ta = fa + j * 0.42, t = [f[0] + dir(ta, 3.2)[0], f[1] + dir(ta, 3.2)[1]];
                g.beginPath(); g.moveTo(f[0], f[1]); g.quadraticCurveTo(t[0], t[1], t[0] + dir(ta + (front ? 1 : -1), 1.4)[0], t[1] + dir(ta + (front ? 1 : -1), 1.4)[1]); g.stroke();
            }
        };
        if (!serpent) { legAt(4, true); legAt(13, true); }
        // vây lưng đỏ
        if (!serpent) for (let i = 2; i < N - 2; i += 1) {
            const p = Lp[i], q = pts[i], nx = (p[0] - q[0]) / W(i), ny = (p[1] - q[1]) / W(i);
            const h = 3.6 * (1 - i / N) + 1.4 + (i % 2) * 0.8;
            g.beginPath(); g.moveTo(p[0] + 1.8, p[1]); g.quadraticCurveTo(p[0] + nx * h * 0.6 + 1.6, p[1] + ny * h * 0.7, p[0] + nx * h - 1.2, p[1] + ny * h); g.lineTo(p[0] - 1.8, p[1]); g.closePath();
            ink(g, wash(g, FIN, p[1] - 5, p[1], 0.3, -0.2), 0.45, 0.7);
        }
        const tail = pts[N - 1];
        if (!serpent) for (let i = 0; i < 4; i++) flame(g, tail[0] + 1, tail[1], 7 - i, 1.6, -1.2 - i * 0.5 + Math.sin(A.p * TAU + i) * 0.15, wash(g, FIN, tail[1] - 8, tail[1] + 4, 0.3, -0.2), 0.4);
        // thân
        const smooth = (P, rev) => {
            const idx = rev ? [...Array(N).keys()].reverse() : [...Array(N).keys()];
            for (let j = 1; j < N - 1; j++) {
                const i = idx[j], ni = idx[j + 1];
                g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[ni][0]) / 2, (P[i][1] + P[ni][1]) / 2);
            }
            g.lineTo(P[idx[N - 1]][0], P[idx[N - 1]][1]);
        };
        g.beginPath();
        g.moveTo(Lp[0][0], Lp[0][1]); smooth(Lp, false);
        g.lineTo(Rp[N - 1][0], Rp[N - 1][1]); smooth(Rp, true);
        g.closePath();
        ink(g, wash(g, C.mid, -52, -18, 0.28, -0.3), 1, 0.85);
        // bụng vảy ngang
        g.beginPath();
        g.moveTo(Mp[0][0], Mp[0][1]); smooth(Mp, false);
        g.lineTo(Rp[N - 1][0], Rp[N - 1][1]); smooth(Rp, true);
        g.closePath();
        g.fillStyle = rgba(belly, 0.9); g.fill();
        g.strokeStyle = rgba(INK, 0.4); g.lineWidth = 0.45;
        for (let i = 1; i < N - 1; i++) { g.beginPath(); g.moveTo(Mp[i][0], Mp[i][1]); g.lineTo(Rp[i][0], Rp[i][1]); g.stroke(); }
        // vảy cá chép
        g.strokeStyle = rgba(INK, 0.32); g.lineWidth = 0.45;
        for (let i = 1; i < N - 2; i++) for (const t of [0.3, 0.65]) {
            const m = [lerp(Lp[i][0], Mp[i][0], t), lerp(Lp[i][1], Mp[i][1], t)];
            g.beginPath(); g.arc(m[0] + (t > 0.5 ? 1.6 : 0), m[1], W(i) * 0.32, 0.3, Math.PI - 0.3); g.stroke();
        }
        g.beginPath();
        for (let i = 0; i < N; i++) i ? g.lineTo(Lp[i][0], Lp[i][1] + 0.6) : g.moveTo(Lp[i][0], Lp[i][1] + 0.6);
        g.strokeStyle = rgba(shade(C.light, 0.55), 0.6); g.lineWidth = 1.2; g.stroke();
        if (!serpent) { legAt(4, false); legAt(13, false); }
        // đầu
        const h = pts[0];
        const ha = clamp(Math.atan2(pts[0][1] - pts[2][1], pts[0][0] - pts[2][0]) * (serpent ? 0.5 : 0.75), -0.55, 0.45);
        g.save();
        g.translate(h[0], h[1]);
        g.rotate(ha);
        const sc = B.boss ? 1.25 : 1.12;
        g.scale(sc, sc);
        if (!serpent) {
            const mane = B.tone === 'dragon_gold' ? '#e07a2a' : shade(C.dark, -0.3);
            for (let i = 0; i < 7; i++) strand(g, -2, -4 + i * 1.2, 12 + (i % 3) * 3, 6, -1.7 - i * 0.12, 0.35, A.p + i * 0.17, 1.4, 0.4, wash(g, mane, -10, 6, 0.2, -0.1), { lw: 0.4, curl: -0.4, seed: i });
        }
        const jaw = A.k > 0.2 ? 0.5 * A.k : 0.06;
        g.save(); g.translate(1, 2); g.rotate(jaw);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(13, 0.6); g.quadraticCurveTo(10, 3.4, 2, 3.2); g.closePath(); ink(g, shade(C.light, 0.15), 0.6, 0.8);
        if (!serpent) for (let i = 0; i < 3; i++) tuft(g, 3 + i * 1.6, 3.4, 1.8, 1.5 + i * 0.1, shade(C.light, 0.4));
        g.fillStyle = '#f4ecd8'; g.beginPath(); g.moveTo(10, 0.6); g.lineTo(10.6, -1.4); g.lineTo(11.4, 0.6); g.fill();
        g.restore();
        if (jaw > 0.1) { g.beginPath(); g.moveTo(2, 2); g.lineTo(14, 1.8); g.lineTo(13, 5); g.closePath(); g.fillStyle = '#7a1a1a'; g.fill(); }
        g.beginPath();
        g.moveTo(-4, 2.4); g.quadraticCurveTo(-4.4, -6, 3, -6.6); g.quadraticCurveTo(8, -6.4, 11, -4.2); g.lineTo(15.4, -2.6); g.quadraticCurveTo(17, -0.8, 15, 1.4); g.lineTo(2, 2.6); g.closePath();
        ink(g, wash(g, C.mid, -7, 2.6, 0.25, -0.2), 0.9, 0.85);
        g.beginPath(); g.moveTo(3, -6.4); g.quadraticCurveTo(7, -9, 10.6, -5); g.strokeStyle = rgba(INK, 0.8); g.lineWidth = 1.2; g.stroke();
        g.beginPath(); g.arc(14.4, -1.8, 1, 0, TAU); g.fillStyle = INK; g.fill();
        line(g, [4, -4.6, 13, -2.6], rgba(shade(C.light, 0.6), 0.7), 0.6);
        if (!serpent) {
            const horn = B.tone === 'dragon_gold' ? '#f4e2a8' : '#e8dcc4';
            g.strokeStyle = rgba(INK, 0.85); g.lineWidth = 2.2;
            const antlers = () => {
                g.beginPath(); g.moveTo(1, -6); g.quadraticCurveTo(-2, -12, -7, -16); g.moveTo(-2.4, -10.4); g.lineTo(-5.6, -9.6); g.moveTo(-4.6, -13.6); g.lineTo(-3.4, -17);
                g.moveTo(4, -6.4); g.quadraticCurveTo(3, -12.4, -0.6, -17); g.moveTo(2.6, -11); g.lineTo(5.4, -13.4); g.stroke();
            };
            antlers();
            g.strokeStyle = wash(g, horn, -18, -5, 0.3, -0.25); g.lineWidth = 1.3; antlers();
            strand(g, 14.6, 0, 22, 8, 0.8, 0.5, A.p, 0.55, 0.12, INK, { lw: 0, curl: 1.4 });
            strand(g, 13.4, -2.6, 18, 7, 1.6, 0.5, A.p + 0.4, 0.5, 0.12, INK, { lw: 0, curl: -0.9 });
            for (let i = 0; i < 3; i++) flame(g, -3, -2 + i * 2, 4, 1.2, -1.9 - i * 0.3, rgba(FIN, 0.9), 0.3);
        } else {
            g.beginPath(); g.moveTo(15, 0.8); g.lineTo(19, 0.2); g.moveTo(15, 0.8); g.lineTo(19, 2); g.strokeStyle = '#c23a3a'; g.lineWidth = 0.5; g.stroke();
        }
        eyeGlow(g, 7, -3.6, C, B, serpent ? null : '#f0c040');
        g.restore();
        if (!serpent) {
            const px = h[0] + 20 + Math.sin(A.p * TAU) * 2, py = h[1] - 8 + Math.cos(A.p * TAU) * 2;
            g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, px, py, 9 + B.elite * 2, C.acc, 0.6); g.restore();
            for (let i = 0; i < 4; i++) flame(g, px, py - 1, 5 + i, 1.6, -0.6 + i * 0.4 + Math.sin(A.p * TAU * 2 + i) * 0.2, rgba('#f0a040', 0.7), 0);
            g.beginPath(); g.arc(px, py, 3.2, 0, TAU);
            const pg = g.createRadialGradient(px - 1, py - 1, 0.3, px, py, 3.4); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.5, shade(C.acc, 0.4)); pg.addColorStop(1, shade(C.acc, -0.3));
            ink(g, pg, 0.5, 0.6);
        }
        return { eye: [h[0] + 6, h[1] - 3] };
    }

    /* ---------- Thanh Long cuộn mây: vẽ kiểu tranh minh họa thủy mặc (bờm từng sợi, vảy, đổ khối) ---------- */
    const hr = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

    function catmull(P, n) {
        const out = [], m = P.length - 1;
        for (let k = 0; k < n; k++) {
            const t = k / (n - 1) * m, i = Math.min(m - 1, Math.floor(t)), u = t - i;
            const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(m, i + 2)];
            const f = j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u * u * u);
            out.push([f(0), f(1)]);
        }
        return out;
    }

    /* lọn lông/gai: gốc dày, ngọn nhọn, cong theo curl */
    function lock(g, x, y, a, len, w, curl, fill) {
        const ex = x + Math.sin(a) * len, ey = y + Math.cos(a) * len;
        const px = Math.cos(a), py = -Math.sin(a);
        const cx = (x + ex) / 2 + px * curl * len, cy = (y + ey) / 2 + py * curl * len;
        g.beginPath();
        g.moveTo(x + px * w, y + py * w);
        g.quadraticCurveTo(cx + px * w * 0.5, cy + py * w * 0.5, ex, ey);
        g.quadraticCurveTo(cx - px * w * 0.5, cy - py * w * 0.5, x - px * w, y - py * w);
        g.closePath();
        g.fillStyle = fill;
        g.fill();
        return [cx, cy, ex, ey];
    }

    const COIL = catmull([[30, -60], [16, -42], [-2, -31], [-22, -29], [-40, -39], [-50, -57], [-46, -77], [-30, -89], [-14, -92], [-8, -102], [-18, -111], [-36, -112], [-52, -106], [-60, -96]], 64);
    const DRAGON_LOOK = {
        base: { dark: '#1b202c', mid: '#454e66', light: '#8c95aa', belly: '#b3ae9f', mane: '#e2e5ea', maneDk: '#788092', horn: '#6a2420', eye: '#ffb02a', brow: '#d2432a' },
        dragon_ink: { dark: '#0b0d12', mid: '#262b36', light: '#5a6272', belly: '#8a867c', mane: '#c6cad2', maneDk: '#4e5462', horn: '#581a16', eye: '#ff9a20', brow: '#c8301e' },
        dragon_gold: { dark: '#4e330a', mid: '#a07320', light: '#ddb458', belly: '#efdaa6', mane: '#fff2d2', maneDk: '#a8823e', horn: '#f0e2be', eye: '#ff5a1a', brow: '#c83a18' },
        dragon_snow: { dark: '#45566a', mid: '#8fa2b6', light: '#d2deea', belly: '#eef2f4', mane: '#ffffff', maneDk: '#97a8ba', horn: '#33558a', eye: '#7ad0ff', brow: '#4a8ad0' }
    };

    function skyDragon(g, C, A, B) {
        const D = DRAGON_LOOK[B.tone] || DRAGON_LOOK.base;
        const n = COIL.length;
        const ph = A.p * TAU * (A.moving ? 2 : 1);
        const amp = A.moving ? 4.5 : 3;
        const lunge = A.k > 0 ? A.k * 16 : A.k * 6;
        g.save();
        g.scale(0.92, 0.92);
        // đường tâm thân, có sóng uốn chạy dọc
        const P = [], N = [], T = [];
        for (let k = 0; k < n; k++) {
            const a = COIL[Math.max(0, k - 1)], b = COIL[Math.min(n - 1, k + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            const s = k / (n - 1), env = 0.35 + 0.65 * s, off = Math.sin(s * TAU * 1.6 - ph) * amp * env;
            const hw = Math.pow(1 - s, 3);
            P.push([COIL[k][0] - dy / d * off + lunge * hw - A.hit * 2 * hw, COIL[k][1] + dx / d * off + Math.sin(ph) * 1.5 - (A.k > 0 ? A.k * 4 * hw : 0) + A.die * (14 + s * 6)]);
        }
        for (let k = 0; k < n; k++) {
            const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)];
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            T.push([dx / d, dy / d]);
            N.push([dy / d, -dx / d]); // phía bụng: mặt ngoài vòng cuộn, bụng quay xuống đất
        }
        const W = k => { const s = k / (n - 1); return lerp(9.6, 1, Math.pow(s, 0.85)) * (s < 0.1 ? lerp(0.85, 1, s / 0.1) : 1); };
        const at = (k, t) => [P[k][0] + N[k][0] * W(k) * t, P[k][1] + N[k][1] * W(k) * t];
        const sway = k => Math.sin(ph + k * 0.3);

        const leg = (k, front, far) => {
            const root = at(k, 0.55);
            const sw = Math.sin(ph + k * 0.2 + (far ? 1.2 : 0));
            const a1 = front ? 0.75 + 0.25 * sw + (A.k > 0 ? 0.6 * A.k : 0) : -0.7 + 0.2 * sw;
            const a2 = front ? -0.35 + 0.2 * sw : 0.35 + 0.15 * sw;
            const e = [root[0] + dir(a1, 11)[0], root[1] + dir(a1, 11)[1]];
            const h = [e[0] + dir(a2, 10)[0], e[1] + dir(a2, 10)[1]];
            const col = far ? shade(D.mid, -0.4) : D.mid;
            limb(g, root[0], root[1], e[0], e[1], 4.2, 3); ink(g, wash(g, col, e[1] - 10, e[1] + 4, 0.18, -0.3), 0.8, 0.85);
            limb(g, e[0], e[1], h[0], h[1], 3, 2.1); ink(g, wash(g, col, e[1], h[1] + 2, 0.2, -0.25), 0.7, 0.85);
            g.strokeStyle = rgba(INK, 0.35); g.lineWidth = 0.35;
            for (const t of [0.25, 0.5, 0.75]) { const m = [lerp(e[0], h[0], t), lerp(e[1], h[1], t)]; g.beginPath(); g.arc(m[0], m[1], 1.5, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); }
            for (let j = 0; j < 6; j++) lock(g, e[0], e[1], -2.1 - j * 0.14 + sw * 0.12, 5 + j * 1.2, 0.8, 0.18, rgba(far ? D.maneDk : D.mane, 0.85));
            for (let j = 0; j < 4; j++) {
                const ta = a2 + (j - 1.5) * 0.42;
                const f = [h[0] + dir(ta, 2.6)[0], h[1] + dir(ta, 2.6)[1]];
                limb(g, h[0], h[1], f[0], f[1], 1.5, 1.1); ink(g, col, 0.5, 0.8);
                lock(g, f[0], f[1], ta + (front ? 0.5 : -0.5), 3.8, 0.75, front ? -0.2 : 0.2, far ? '#a8a090' : '#ece4d0');
                g.lineWidth = 0.35; g.strokeStyle = rgba(INK, 0.8); g.stroke();
            }
        };
        leg(9, true, true);
        leg(29, false, true);
        // gai lưng và bờm dọc sống lưng
        for (let k = 2; k < n - 3; k++) {
            const r = at(k, -0.85);
            const dx = -N[k][0] + T[k][0] * 0.6, dy = -N[k][1] + T[k][1] * 0.6;
            const a = Math.atan2(dx, dy) + sway(k) * 0.12;
            const L = (3 + W(k) * 0.55) * (0.8 + 0.4 * hr(k));
            if (k % 4 === 0) {
                lock(g, r[0], r[1], a, L * 1.6, W(k) * 0.2 + 0.5, 0.12, wash(g, shade(D.mid, -0.15), r[1] - L, r[1], 0.3, -0.2));
                g.lineWidth = 0.4; g.strokeStyle = rgba(INK, 0.7); g.stroke();
            }
            lock(g, r[0], r[1], a - 0.2, L * 1.25, 0.7, 0.3, rgba(D.maneDk, 0.8));
            if (k % 2) lock(g, r[0], r[1], a + 0.15, L * 0.9, 0.45, -0.25, rgba(D.mane, 0.6));
        }
        // đuôi: chùm lông bạc
        const tk = n - 1, ta = Math.atan2(T[tk][0], T[tk][1]);
        for (let j = 0; j < 14; j++) lock(g, P[tk][0], P[tk][1], ta + (j - 7) * 0.13 + Math.sin(ph + j) * 0.15, 8 + hr(j, 2) * 7, 0.8, (j - 7) * 0.03, rgba(j % 3 ? D.mane : D.maneDk, 0.85));
        // thân: đổ khối theo dải từ lưng sang bụng
        const band = (t0, t1) => {
            g.beginPath();
            for (let k = 0; k < n; k++) { const p = at(k, t0); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
            for (let k = n - 1; k >= 0; k--) { const p = at(k, t1); g.lineTo(p[0], p[1]); }
            g.closePath();
        };
        const BANDS = 10;
        for (let j = 0; j < BANDS; j++) {
            const t0 = -1 + j * 0.2, t1 = t0 + 0.2 + 0.02, tm = t0 + 0.1;
            let col;
            if (tm < 0.4) { const u = (tm + 1) / 1.4; col = u < 0.5 ? mix(D.dark, D.mid, u * 2) : mix(D.mid, D.light, (u - 0.5) * 2); }
            else col = mix(D.belly, shade(D.belly, -0.3), (tm - 0.4) / 0.6);
            band(t0, Math.min(1, t1)); g.fillStyle = col; g.fill();
        }
        // vảy từng chiếc
        for (let k = 1; k < n - 3; k++) {
            if (W(k) < 1.8) continue;
            const ang = Math.atan2(T[k][1], T[k][0]);
            for (const t0 of [-0.8, -0.5, -0.2, 0.1]) {
                const t = t0 + (k % 2 ? 0.15 : 0), q = at(k, t), r = Math.max(0.6, W(k) * 0.2);
                g.beginPath(); g.arc(q[0], q[1], r, ang - 1.3, ang + 1.3);
                g.strokeStyle = rgba(INK, 0.38); g.lineWidth = 0.35; g.stroke();
                g.beginPath(); g.arc(q[0] - T[k][0] * r * 0.3, q[1] - T[k][1] * r * 0.3, r * 0.6, ang - 1, ang + 0.4);
                g.strokeStyle = rgba(D.light, 0.35); g.lineWidth = 0.3; g.stroke();
            }
        }
        // giáp bụng
        g.strokeStyle = rgba(INK, 0.35); g.lineWidth = 0.4;
        for (let k = 1; k < n - 1; k++) { const a = at(k, 0.42), b = at(k, 0.98), m = at(k, 0.7); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0] - T[k][0] * 0.8, m[1] - T[k][1] * 0.8, b[0], b[1]); g.stroke(); }
        g.beginPath(); for (let k = 0; k < n; k++) { const p = at(k, 0.4); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
        g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 0.5; g.stroke();
        // viền mực đậm nhạt không đều
        for (let k = 0; k < n - 1; k++) {
            const a = at(k, -1), b = at(k + 1, -1);
            g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
            g.lineWidth = 0.4 + (0.3 + hr(k, 3)) * W(k) * 0.12; g.strokeStyle = rgba(INK, 0.6 + hr(k, 4) * 0.3); g.stroke();
            const c = at(k, 1), d = at(k + 1, 1);
            g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineWidth = 0.45; g.strokeStyle = rgba(INK, 0.55); g.stroke();
        }
        leg(9, true, false);
        leg(29, false, false);
        // sương lướt ngang thân
        for (const [x, y, rx, a] of [[-34, -33, 22, 0.3]]) {
            const dx = Math.sin(A.p * TAU) * 3;
            const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rx);
            gr.addColorStop(0, `rgba(238,236,230,${a})`); gr.addColorStop(1, 'rgba(238,236,230,0)');
            g.fillStyle = gr; g.beginPath(); g.ellipse(x + dx, y, rx, rx * 0.25, -0.1, 0, TAU); g.fill();
        }
        // đầu
        const hp = P[0];
        const hang = Math.atan2(P[0][1] - P[3][1], P[0][0] - P[3][0]);
        const rot = 0.12 + (hang + 0.9) * 0.4 + (A.k > 0 ? -0.15 * A.k : 0);
        g.save();
        g.translate(hp[0] + 2, hp[1] - 3);
        g.rotate(rot);
        g.scale(1.35, 1.35);
        const M = B.boss ? 44 : 34;
        const maneLock = (j, top) => {
            const u = j / (M - 1);
            const rx = lerp(7, -5, u) + hr(j, 7) * 2, ry = lerp(-12, 4, u);
            const a = lerp(-2.7, -1.6, u) + (hr(j, 5) - 0.5) * 0.4 + Math.sin(ph + j * 0.4) * 0.12;
            const len = (14 + 20 * hr(j, 6)) * (top ? 0.8 : 1);
            strand(g, rx, ry, len, 7, a, 0.3, A.p + j * 0.07, top ? 1.1 : 1.6, 0.1, top ? rgba(D.mane, 0.92) : rgba(D.maneDk, 0.9), { lw: 0, curl: (hr(j, 8) - 0.5) * 1.6, seed: j });
        };
        for (let j = 0; j < M; j++) maneLock(j, false);
        // sừng
        const horn = (x, y, a, len, far) => {
            const fill = far ? shade(D.horn, -0.35) : D.horn;
            const [cx, cy, ex, ey] = lock(g, x, y, a, len, 2.3, -0.16, wash(g, fill, y - len, y, 0.25, -0.25));
            g.lineWidth = 0.5; g.strokeStyle = rgba(INK, 0.85); g.stroke();
            g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 0.35;
            for (let t = 0.12; t < 0.85; t += 0.11) {
                const bx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * ex, by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey;
                const w = 2.3 * (1 - t);
                g.beginPath(); g.moveTo(bx - Math.cos(a) * w, by + Math.sin(a) * w); g.lineTo(bx + Math.cos(a) * w, by - Math.sin(a) * w); g.stroke();
            }
            const mx = 0.25 * x + 0.5 * cx + 0.25 * ex, my = 0.25 * y + 0.5 * cy + 0.25 * ey;
            lock(g, mx, my, a - 0.9, len * 0.3, 1, 0.1, fill); g.lineWidth = 0.4; g.strokeStyle = rgba(INK, 0.8); g.stroke();
        };
        horn(4, -11, -2.75, 22, true);
        horn(8, -11.5, -2.55, 24, false);
        // lọn mang cổ
        for (let j = 0; j < 5; j++) { lock(g, 1, 3, -1.9 + j * 0.15, 7 + j, 1.2, 0.1, shade(D.mid, -0.2)); g.lineWidth = 0.35; g.strokeStyle = rgba(INK, 0.7); g.stroke(); }
        // miệng và hàm dưới
        const jaw = A.k > 0.2 ? 0.38 * A.k : 0.12 + 0.04 * Math.sin(ph);
        g.beginPath(); g.moveTo(11, 2.4); g.lineTo(28, 1.8); g.lineTo(26, 2 + jaw * 22); g.lineTo(12, 4 + jaw * 8); g.closePath(); g.fillStyle = '#3e0e0e'; g.fill();
        g.save(); g.translate(11, 2.4); g.rotate(jaw);
        g.beginPath(); g.moveTo(-2, 0); g.lineTo(16, 0); g.quadraticCurveTo(17.5, 1.6, 15.5, 3.6); g.quadraticCurveTo(8, 6.4, 1, 5); g.closePath();
        ink(g, wash(g, D.mid, 0, 6, 0.1, -0.35), 0.7, 0.85);
        lock(g, 13.5, 0.6, Math.PI, 3, 0.7, 0, '#efe6d2');
        lock(g, 6, 0.6, Math.PI, 2, 0.5, 0, '#efe6d2');
        for (let j = 0; j < 7; j++) lock(g, 3 + j * 1.6, 5, -0.4 - j * 0.03 + Math.sin(ph + j) * 0.1, 7 + hr(j, 9) * 6, 0.9, 0.2, rgba(D.mane, 0.9));
        g.restore();
        // sọ: trán, sống mũi, mõm
        g.beginPath();
        g.moveTo(-5, -4);
        g.bezierCurveTo(-4, -11, 4, -14, 10, -11.5);
        g.bezierCurveTo(14, -10.5, 18, -9, 23, -7.5);
        g.bezierCurveTo(28, -7, 32, -5, 32, -1.5);
        g.bezierCurveTo(32, 1, 29, 2, 27, 1.8);
        g.lineTo(12, 2.4);
        g.bezierCurveTo(6, 6, 0, 7, -5, 4);
        g.closePath();
        const sk = g.createRadialGradient(13, -8, 1, 10, -3, 22);
        sk.addColorStop(0, D.light); sk.addColorStop(0.45, D.mid); sk.addColorStop(1, D.dark);
        ink(g, sk, 0.9, 0.9);
        lock(g, 26, 1.8, 0, 4, 0.8, 0.05, '#efe6d2'); g.lineWidth = 0.3; g.strokeStyle = rgba(INK, 0.6); g.stroke();
        lock(g, 20, 2.2, 0, 2.6, 0.6, 0, '#efe6d2');
        g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.45;
        for (const x of [18, 21, 24]) { g.beginPath(); g.moveTo(x, -8.4 + (x - 18) * 0.15); g.quadraticCurveTo(x + 1.2, -6.4, x + 0.4, -4.6); g.stroke(); }
        g.beginPath(); g.moveTo(4, -2); g.quadraticCurveTo(9, 0.5, 14, -1.5); g.moveTo(2, 1); g.quadraticCurveTo(6, 3, 10, 2); g.stroke();
        g.strokeStyle = rgba(D.light, 0.5); g.lineWidth = 0.5;
        g.beginPath(); g.moveTo(10, -11); g.quadraticCurveTo(18, -9.5, 28, -6.2); g.stroke();
        // lỗ mũi
        g.beginPath(); g.ellipse(29.2, -3.6, 1.3, 0.8, -0.4, 0, TAU); g.fillStyle = INK; g.fill();
        g.beginPath(); g.moveTo(27.4, -5.6); g.quadraticCurveTo(30.4, -7, 31.4, -4.4); g.strokeStyle = rgba(INK, 0.7); g.lineWidth = 0.5; g.stroke();
        // mày đỏ, mắt vàng rực
        g.save(); g.globalCompositeOperation = 'lighter';
        softGlow(g, 14, -7.5, B.boss ? 9 : 7, D.brow, 0.45);
        softGlow(g, 15, -6, B.boss ? 6 : 4.5, D.eye, 0.8);
        g.restore();
        lock(g, 18, -8.6, -2.0, 9, 1.4, -0.15, wash(g, D.brow, -12, -7, 0.3, -0.2));
        g.beginPath(); g.moveTo(12, -6); g.quadraticCurveTo(15, -8.6, 18.6, -6.4); g.quadraticCurveTo(15, -4.2, 12, -6); g.closePath();
        const eg = g.createRadialGradient(15.2, -6.4, 0.2, 15.2, -6.2, 3.4); eg.addColorStop(0, '#fff6c8'); eg.addColorStop(0.5, D.eye); eg.addColorStop(1, shade(D.eye, -0.4));
        ink(g, eg, 0.6, 0.9);
        g.beginPath(); g.moveTo(15.4, -7.6); g.lineTo(15.2, -4.8); g.strokeStyle = INK; g.lineWidth = 0.7; g.stroke();
        // râu dài
        strand(g, 30.5, 0.4, 24, 9, 1.2, 0.35, A.p, 0.7, 0.08, rgba(INK, 0.9), { lw: 0, curl: 2.2 });
        strand(g, 28.5, -3.2, 22, 9, 2.1, 0.35, A.p + 0.3, 0.6, 0.08, rgba(INK, 0.85), { lw: 0, curl: -2.6 });
        for (let j = 0; j < M; j += 2) maneLock(j, true);
        for (let j = 0; j < 6; j++) lock(g, 2 + j * 1.4, -12 + j * 0.3, -2.4 - j * 0.1 + Math.sin(ph + j) * 0.1, 8 + hr(j, 11) * 5, 0.9, 0.2, rgba(D.mane, 0.95));
        g.restore();
        g.restore();
        return { eye: [(hp[0] + 22) * 0.92, (hp[1] - 12) * 0.92] };
    }

    /* ---------- Cửu Vĩ Hồ Yêu (đầu lĩnh): nữ hồ yêu ngồi lơ lửng, dù giấy xanh, chín đuôi trắng, hồ hỏa lam ---------- */
    function foxlady(g, C, A, B) {
        const FOX = { dark: '#a29cab', mid: '#ebe6ee', light: '#ffffff', acc: C.acc };
        const BLUE = '#8fb4d4', BLUE_DK = '#4a6f96', BLUE_LT = '#d2e4f2', SASH = '#2b4566', SKIN = '#f6ebe2', HAIR = '#15121a';
        const ph = A.p * TAU;
        const flow = A.moving ? 1 : 0.5;
        const hover = -10 + (A.moving ? Math.sin(ph * 2) * 2 : A.bob * 2.5) + A.die * 10;
        const lean = A.k > 0 ? 0.1 * A.k : A.hit ? -0.12 : A.moving ? 0.07 : 0;
        const reach = A.k > 0 ? A.k : A.k * 0.3;
        const wv = (o, a) => Math.sin(ph * (A.moving ? 2 : 1) + o) * a;
        const wisp = front => {
            for (let i = 0; i < 5 + B.elite; i++) {
                const a = ph + i * TAU / (5 + B.elite), z = Math.sin(a);
                if ((z > 0) !== front) continue;
                const x = Math.cos(a) * 32, y = -50 + hover + Math.sin(a * 2) * 6 + z * 4;
                g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, x, y, 7, '#5aa8ff', 0.75); g.restore();
                flame(g, x, y + 2, 8, 2.4, Math.sin(ph * 2 + i) * 0.25, rgba('#cfeaff', 0.9), 0);
            }
        };
        wisp(false);
        g.save();
        g.translate(0, hover);
        g.translate(0, -50); g.rotate(lean); g.translate(0, 50);
        // chín đuôi xòe sau lưng
        fannedTails(g, FOX, A, -6, -42, 9, 60, true, '#f4cbd6');
        // tóc dài buông sau lưng
        for (let j = 0; j < 10; j++) strand(g, -1 + j * 0.4, -80, 24 + j * 1.6, 8, -0.35 - j * 0.07 - flow * 0.2, 0.22, A.p + j * 0.05, 1.7, 0.25, rgba(HAIR, 0.93), { lw: 0, curl: -0.35, seed: j });
        // dù giấy
        const ut = -0.45 + (A.k > 0 ? -0.2 * A.k : 0) + Math.sin(ph) * 0.03;
        const uc = [-6, -94];
        const hand = [5, -63];
        g.save(); g.translate(uc[0], uc[1]); g.rotate(ut);
        const R = 25;
        g.beginPath(); g.ellipse(0, 1, R, 5, 0, 0, TAU); g.fillStyle = '#2c4868'; g.fill();
        g.strokeStyle = rgba('#a8c8e4', 0.5); g.lineWidth = 0.4;
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(0, 1); g.lineTo(Math.cos(a) * R, 1 + Math.sin(a) * 5); g.stroke(); }
        g.beginPath(); g.moveTo(-R, 0);
        g.bezierCurveTo(-R * 0.8, -9, -6, -12, 0, -12);
        g.bezierCurveTo(6, -12, R * 0.8, -9, R, 0);
        for (let i = 8; i > 0; i--) { const x0 = -R + (i / 8) * 2 * R, x1 = -R + ((i - 1) / 8) * 2 * R; g.quadraticCurveTo((x0 + x1) / 2, 2.6, x1, 0); }
        g.closePath();
        const ug = g.createLinearGradient(-R, -12, R, 2); ug.addColorStop(0, '#9cc2e2'); ug.addColorStop(0.5, '#5f8fbe'); ug.addColorStop(1, '#2f5480');
        ink(g, ug, 0.8, 0.85);
        g.strokeStyle = rgba('#1c2c44', 0.55); g.lineWidth = 0.45;
        for (let i = 0; i <= 8; i++) { const x = -R + i / 8 * 2 * R; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(x * 0.6, -10 + Math.abs(x) * 0.1, x, 0); g.stroke(); }
        g.strokeStyle = rgba('#e4f0fa', 0.45); g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(-R * 0.75, -5); g.quadraticCurveTo(-8, -11, 4, -10.6); g.stroke();
        for (const [x, y] of [[-14, -5], [-9, -7], [8, -6], [13, -3.5]]) { g.beginPath(); g.arc(x, y, 0.9, 0, TAU); g.fillStyle = rgba(PINK, 0.85); g.fill(); }
        g.beginPath(); g.arc(0, -12.6, 1.2, 0, TAU); ink(g, GOLD, 0.4, 0.8);
        g.restore();
        line(g, [uc[0], uc[1] + 1, hand[0] + 2.4, hand[1] + 7], '#3a2a1e', 1.3);
        // tay xa (cầm dù)
        limb(g, -2, -69, -4, -59, 3.6, 3); ink(g, wash(g, BLUE, -70, -56, 0.15, -0.3), 0.6, 0.8);
        g.beginPath(); g.moveTo(-6, -60); g.quadraticCurveTo(-9, -50, -8 + wv(1, 2), -42); g.quadraticCurveTo(-3, -48, 0, -58); g.closePath(); ink(g, wash(g, BLUE_DK, -60, -42, 0.2, -0.2), 0.5, 0.7);
        // váy lụa: ngồi nghiêng, vạt áo kéo dài về sau
        g.beginPath();
        g.moveTo(-5, -53);
        g.bezierCurveTo(-2, -47, 6, -46, 16, -45);
        g.bezierCurveTo(21, -44, 20, -36, 17, -28);
        g.bezierCurveTo(15, -22, 8, -20, 2, -21 + wv(0, 0.6));
        g.bezierCurveTo(-8, -22 + wv(1, 2), -20, -16 + wv(2, 3), -36 + wv(3, 3), -14 + wv(4, 3));
        g.bezierCurveTo(-26, -24 + wv(3, 2), -16, -34, -10, -44);
        g.closePath();
        const sg2 = g.createLinearGradient(0, -53, 0, -14); sg2.addColorStop(0, BLUE_LT); sg2.addColorStop(0.5, BLUE); sg2.addColorStop(1, BLUE_DK);
        ink(g, sg2, 0.8, 0.8);
        g.beginPath(); g.moveTo(16, -28); g.quadraticCurveTo(12, -21, 3, -20.4); g.quadraticCurveTo(10, -24, 15, -30); g.fillStyle = '#f4f2f0'; g.fill();
        g.strokeStyle = rgba('#3c5c80', 0.55); g.lineWidth = 0.5;
        for (const [a, b, c, d] of [[14, -44, 18, -34], [8, -46, 10, -30], [0, -48, -12, -26], [-4, -50, -22, -22], [-8, -48, -30, -17]]) {
            g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 2, (b + d) / 2 + wv(a, 1), c + wv(c, 1.5), d); g.stroke();
        }
        g.strokeStyle = rgba('#f2f8fd', 0.6); g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(6, -46.5); g.quadraticCurveTo(14, -46, 18, -42); g.moveTo(-2, -40); g.quadraticCurveTo(-10, -30, -20, -21); g.stroke();
        // thân áo
        g.beginPath();
        g.moveTo(-5, -53); g.lineTo(-6, -62); g.quadraticCurveTo(-6, -70, -2, -71); g.lineTo(3, -72);
        g.quadraticCurveTo(8, -71, 8, -64); g.lineTo(5, -53); g.closePath();
        ink(g, wash(g, BLUE, -72, -53, 0.25, -0.2), 0.7, 0.85);
        g.beginPath(); g.moveTo(-0.5, -72); g.lineTo(4, -61); g.lineTo(5.5, -71.5); g.closePath(); g.fillStyle = '#f6f4f2'; g.fill();
        line(g, [-0.5, -72, 4, -61, 5.5, -71.5], BLUE_DK, 0.7);
        g.beginPath(); g.rect(-5.5, -57, 11, 3.2); ink(g, SASH, 0.4, 0.8);
        line(g, [-5.5, -55.4, 5.5, -55.4], GOLD, 0.4);
        for (let j = 0; j < 2; j++) strand(g, 3 + j * 1.4, -54, 12, 6, 0.15 - flow * 0.3, 0.3, A.p + j * 0.2, 0.5, 0.3, j ? '#c83a3a' : SASH, { lw: 0, seed: j });
        g.beginPath(); g.ellipse(3.6 - flow * 2, -45, 1.4, 1.8, 0, 0, TAU); ink(g, '#7ac0a0', 0.4, 0.8);
        // bàn tay cầm dù
        g.beginPath(); g.ellipse(hand[0], hand[1], 1.8, 1.5, 0.3, 0, TAU); ink(g, SKIN, 0.4, 0.8);
        // tay gần: vươn ra phóng hồ hỏa, ống tay áo rộng rủ xuống
        const el = [12, -61], wr = [21 + reach * 8, -63 - reach * 3 + wv(0.5, 0.6)];
        limb(g, 5, -68, el[0], el[1], 3.4, 2.8); ink(g, wash(g, BLUE, -70, -58, 0.2, -0.25), 0.6, 0.8);
        limb(g, el[0], el[1], wr[0] - 2, wr[1], 2.8, 2.6); ink(g, wash(g, BLUE, -66, -58, 0.25, -0.2), 0.6, 0.8);
        g.beginPath(); g.moveTo(el[0], el[1] + 1); g.quadraticCurveTo(wr[0] - 4, wr[1] + 2, wr[0] - 1, wr[1] + 2);
        g.quadraticCurveTo(wr[0] - 2 - flow * 4, wr[1] + 14 + wv(2, 2), el[0] - 4 - flow * 6 + wv(3, 3), wr[1] + 20 + wv(1, 2));
        g.quadraticCurveTo(el[0] - 2, el[1] + 10, el[0], el[1] + 1); g.closePath();
        ink(g, wash(g, BLUE_LT, wr[1], wr[1] + 20, 0.1, -0.35), 0.6, 0.8);
        g.strokeStyle = rgba('#4e7398', 0.5); g.lineWidth = 0.4;
        g.beginPath(); g.moveTo(wr[0] - 4, wr[1] + 3); g.quadraticCurveTo(wr[0] - 6, wr[1] + 12, el[0] - 2 - flow * 5, wr[1] + 18); g.stroke();
        g.beginPath(); g.ellipse(wr[0] + 1, wr[1] - 0.6, 2, 1.3, -0.3, 0, TAU); ink(g, SKIN, 0.4, 0.8);
        g.strokeStyle = rgba(INK, 0.5); g.lineWidth = 0.3;
        for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(wr[0] + 2, wr[1] - 1 + j * 0.6); g.lineTo(wr[0] + 4 + j * 0.3, wr[1] - 2.4 + j * 0.9); g.stroke(); }
        const fr = 4 + B.elite + (A.k > 0 ? 10 * A.k : 2 * Math.abs(A.bob));
        g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, wr[0] + 3, wr[1] - 5, fr * 1.6, '#5aa8ff', 0.85); g.restore();
        flame(g, wr[0] + 3, wr[1] - 2.5, fr * 1.2, fr * 0.35, Math.sin(ph * 2) * 0.2, rgba('#dff2ff', 0.9), 0);
        // đầu
        limb(g, 1.5, -71, 2.5, -75, 1.3, 1.3); ink(g, SKIN, 0.4, 0.7);
        g.beginPath(); g.ellipse(4, -78.4, 3.6, 4.4, 0.12, 0, TAU);
        const fg = g.createRadialGradient(5, -79, 0.5, 4, -78, 5); fg.addColorStop(0, '#fffaf4'); fg.addColorStop(1, '#ead6c8');
        ink(g, fg, 0.5, 0.75);
        line(g, [5.2, -79.6, 7.4, -80.2], INK, 0.55);
        line(g, [5.3, -78.9, 7.5, -79.6], '#c8405a', 0.35);
        line(g, [5, -81.2, 7.4, -81.6], rgba(INK, 0.7), 0.35);
        line(g, [7.3, -78.2, 7.8, -77], rgba('#b08878', 0.8), 0.3);
        g.beginPath(); g.ellipse(6.8, -75.6, 0.8, 0.45, 0, 0, TAU); g.fillStyle = '#c8303e'; g.fill();
        // tóc, búi, trâm
        g.beginPath(); g.moveTo(7, -81.4); g.bezierCurveTo(6, -85, 0, -85.4, -1.4, -81); g.bezierCurveTo(-2, -78, -0.4, -75, 0.6, -73.6); g.lineTo(2, -76); g.bezierCurveTo(1.6, -79, 3.4, -82, 7, -81.4); g.closePath();
        ink(g, HAIR, 0.4, 0.9);
        g.strokeStyle = rgba('#5a5672', 0.6); g.lineWidth = 0.4; g.beginPath(); g.moveTo(5.5, -83); g.quadraticCurveTo(2, -84.4, -0.4, -81); g.stroke();
        strand(g, 2.6, -80, 9, 5, 0.05, 0.2, A.p, 0.6, 0.2, HAIR, { lw: 0 });
        const ear = (x, tx, ty) => {
            g.beginPath(); g.moveTo(x - 1.6, -83); g.quadraticCurveTo(tx - 1, ty + 2, tx, ty); g.quadraticCurveTo(tx + 1, ty + 3, x + 1.8, -83.6); g.closePath(); ink(g, '#f8f6f8', 0.4, 0.8);
            g.beginPath(); g.moveTo(x - 0.6, -83.4); g.quadraticCurveTo(tx - 0.2, ty + 3, tx + 0.1, ty + 1.6); g.quadraticCurveTo(tx + 0.4, ty + 3.4, x + 0.9, -83.6); g.closePath(); g.fillStyle = rgba(PINK, 0.9); g.fill();
        };
        ear(0.6, -1, -90); ear(5, 5.6, -89.6);
        g.beginPath(); g.ellipse(1, -86.4, 3.4, 2.6, -0.2, 0, TAU); ink(g, HAIR, 0.4, 0.9);
        g.beginPath(); g.ellipse(-1.4, -84.6, 2, 1.6, 0.4, 0, TAU); ink(g, HAIR, 0.3, 0.9);
        line(g, [-3.6, -85, 5.4, -87.6], GOLD, 0.7);
        for (let j = 0; j < 2; j++) { const x = 4.4 + j, y = -87.2; strand(g, x, y, 5, 4, 0.1, 0.4, A.p + j * 0.3, 0.25, 0.2, GOLD, { lw: 0 }); g.beginPath(); g.arc(x + wv(j, 0.4), y + 5, 0.6, 0, TAU); g.fillStyle = j ? '#d84a5a' : '#7ad0b0'; g.fill(); }
        g.restore();
        wisp(true);
        return { eye: [6, -80 + hover] };
    }

    /* ---------- Đế Giang (Hỗn Độn, Sơn Hải Kinh): túi đỏ như lửa đan, sáu chân, bốn cánh, không mặt ---------- */
    function dijiang(g, C, A, B) {
        const hundun = B.v.shape === 'dijiang';
        const dance = Math.sin(A.p * TAU * (A.moving ? 2 : 1));
        const bob = -4 + dance * 2 + (A.die ? A.die * 10 : 0);
        const cy = -40 + bob;
        const puff = 1 + (A.k > 0 ? 0.12 * Math.sin(A.k * Math.PI) : A.k < 0 ? -0.05 * A.k / -0.6 : 0);
        const wingC = hundun ? ['#2e3c6a', '#4a5c96', '#6a8ac0'] : [shade(C.dark, -0.2), C.dark, C.acc];
        const legC = hundun ? '#c9a040' : shade(C.mid, -0.2);
        g.save();
        g.translate(A.k > 0 ? A.k * 5 : -A.hit * 2, 0);
        g.rotate(Math.sin(A.p * TAU) * 0.04);
        const flap = Math.sin(A.p * TAU * (A.moving ? 2 : 1)) * 0.35 + (A.k > 0 ? 0.5 * A.k : 0);
        const wing = (i, far) => {
            const upper = i % 2 === 0;
            const root = [(upper ? -2 : -8) + (far ? 0 : 5), cy + (upper ? -12 : -4)];
            const base = (upper ? -2.7 : -1.9) - flap * (upper ? 1 : 0.6) + (far ? 0.35 : -0.25);
            for (let j = 0; j < 5; j++) {
                const a = base + (j - 2) * 0.17;
                const col = far ? shade(wingC[Math.min(2, j % 3)], -0.3) : wingC[Math.min(2, j % 3)];
                strand(g, root[0], root[1], (upper ? 30 : 22) - Math.abs(j - 1) * 3, 6, a, 0.2, A.p + j * 0.1, 2.6, 1.6, rgba(col, 0.92), { lw: 0.5, bulge: 1.4, curl: 0.25, seed: i + j });
            }
        };
        wing(0, true); wing(1, true);
        for (let i = 0; i < 6; i++) {
            const o = i * 0.17;
            const x = -13 + i * 5.2;
            const a = A.moving ? 0.5 * Math.sin((A.p + o) * TAU * 1.5) : 0.15 * Math.sin(i + A.p * TAU);
            const sp = (i - 2.5) * 1.6;
            const k = [x + sp + dir(a + 0.3, 9)[0], cy + 16 + dir(a + 0.3, 9)[1]];
            const f = [k[0] - sp * 0.4 + Math.sin(a - 0.4) * 5, -0.6];
            const c = i % 2 ? shade(legC, -0.2) : legC;
            limb(g, x, cy + 8, k[0], k[1], 2.4, 1.8); ink(g, c, 0.7, 0.8);
            limb(g, k[0], k[1], f[0], f[1], 1.6, 0.8); ink(g, c, 0.7, 0.8);
            g.beginPath(); g.arc(k[0], k[1], 1.9, 0, TAU); ink(g, shade(c, -0.15), 0.5, 0.8);
            g.strokeStyle = rgba(INK, 0.9); g.lineWidth = 0.6;
            for (const d of [-2, 0, 2]) { g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] + d + 1, f[1] + 0.8); g.stroke(); }
        }
        // thân túi
        g.save();
        g.translate(0, cy); g.scale(puff, puff * (1 + dance * 0.03));
        const bodyC = hundun ? '#c8362a' : C.mid;
        if (hundun) for (let i = 0; i < 6; i++) flame(g, -12 + i * 5, -14 + Math.abs(i - 2.5) * 1.4, 7 + (i % 2) * 3, 2.4, -0.2 + i * 0.08 + Math.sin(A.p * TAU * 2 + i) * 0.15, rgba('#f08a3a', 0.75), 0);
        g.beginPath();
        g.moveTo(-21, 2);
        g.bezierCurveTo(-24, -18, -6, -22, 2, -20);
        g.bezierCurveTo(14, -22, 24, -14, 22, 0);
        g.bezierCurveTo(22, 12, 8, 15, 0, 14);
        g.bezierCurveTo(-12, 15, -20, 12, -21, 2);
        g.closePath();
        const neb = g.createRadialGradient(-6, -10, 2, 0, -2, 26);
        neb.addColorStop(0, hundun ? '#f6c060' : shade(C.acc, 0.3)); neb.addColorStop(0.35, hundun ? '#e05a30' : C.mid); neb.addColorStop(0.8, hundun ? bodyC : C.dark); neb.addColorStop(1, shade(hundun ? bodyC : C.dark, -0.35));
        ink(g, neb, 1.2, 0.9);
        g.strokeStyle = rgba(hundun ? '#f6c040' : C.acc, 0.85); g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(-16, -6); g.quadraticCurveTo(0, -16, 18, -6); g.stroke();
        g.beginPath(); g.moveTo(-18, 5); g.quadraticCurveTo(0, 13, 19, 4); g.stroke();
        cloudScroll(g, -12, -1, 0.7, rgba(hundun ? '#f6c040' : C.acc, 0.9), 0.9);
        cloudScroll(g, 6, 1, 0.6, rgba(hundun ? '#f6c040' : C.acc, 0.9), 0.9);
        g.strokeStyle = rgba(INK, 0.3); g.lineWidth = 0.5;
        g.beginPath(); g.moveTo(-8, -18); g.quadraticCurveTo(-10, -4, -6, 12); g.moveTo(10, -18); g.quadraticCurveTo(13, -2, 9, 12); g.stroke();
        g.save(); g.globalCompositeOperation = 'lighter';
        const flare = A.k > 0.3 ? A.k : 0.2;
        softGlow(g, 3, -3, 12 + 10 * flare, hundun ? '#ffb040' : C.acc, 0.3 + 0.3 * flare);
        g.restore();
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

    const PAINTERS = {
        beast: quad, fox: quad, wolf: quad, tiger: quad, bull: quad, generic: quad, tianwu: quad,
        bird, turtle, ape, demon, spirit, golem, dragon: skyDragon, serpent: dragon, chaos: dijiang, dijiang,
        oxhead, jiangshi, turban, statue, ghost, sword, scorpion, foxlady,
        khoi: golem, ghep: golem, cot: quad, bloodwolf: quad, tanvang: demon
    };
    const FLOATING = { spirit: 1, chaos: 1, ghost: 1, sword: 1, dijiang: 1, dragon: 1, foxlady: 1 };

    /* màu riêng theo loài; màu giới (acc) vẫn dùng cho mắt, hào quang */
    const SPECIES = {
        wolf: ['#0d0b0a', '#26211e', '#5c544d'], wolf_white: ['#8a8680', '#d8d4cc', '#f6f3ec'],
        tiger: ['#7a3e12', '#d08a3a', '#f4e6c8'], tiger_white: ['#a8a296', '#efeae0', '#ffffff'], tiger_black: ['#0e0c0b', '#2a2624', '#5e5650'],
        fox: ['#b8b0a4', '#f1ece2', '#ffffff'], fox_red: ['#7a2e12', '#c8642a', '#f4e2c8'], fox_gold: ['#8a5a14', '#e0a83a', '#fbe6a6'],
        bull: ['#2a1a12', '#5a3a26', '#a07a5a'], ape_white: ['#9a948a', '#e6e0d4', '#ffffff'],
        dragon_ink: ['#0c1018', '#28323e', '#6a7888'], dragon_gold: ['#7a5410', '#d4a030', '#f8e6a8'], dragon_snow: ['#6a8094', '#c8d8e4', '#ffffff'],
        serpent: ['#14281a', '#3a6a3a', '#b8d49a'], scorpion: ['#140c14', '#3a2236', '#8a6a7a'],
        oxhead: ['#3a2014', '#6a3e2a', '#b08a6a'], jiangshi: ['#141a2c', '#26304a', '#c8d4c4'], turban: ['#6a3a1e', '#c8845a', '#f0c8a0'],
        statue: ['#4a4740', '#9a958a', '#d6d2c6'], ghost: ['#8a9098', '#e8ecf0', '#ffffff'],
        dijiang: ['#6a1410', '#c8362a', '#f0a050'], tianwu: ['#7a4a14', '#d8a456', '#f4e2bc'], asura: ['#5a1210', '#a83224', '#e08a6a']
    };

    function toneOf(shape, n) {
        switch (shape) {
            case 'wolf': return /bạch|tuyết|ngân/.test(n) ? 'wolf_white' : 'wolf';
            case 'tiger': return /bạch/.test(n) ? 'tiger_white' : /hắc/.test(n) ? 'tiger_black' : 'tiger';
            case 'fox': return /hồng|xích/.test(n) ? 'fox_red' : /vệ|binh|tốt|lâu la|hỏa/.test(n) ? 'fox_gold' : /cửu vĩ|thiên hồ|bạch|tuyết|ngân|tiên|mị/.test(n) ? 'fox' : 'fox_gold';
            case 'ape': return /bạch/.test(n) ? 'ape_white' : null;
            case 'dragon': return /kim/.test(n) ? 'dragon_gold' : /tuyết|băng/.test(n) ? 'dragon_snow' : /cửu u|ma long|nghiệp|hắc|hỗn độn/.test(n) ? 'dragon_ink' : null;
            case 'serpent': return /thanh|lục/.test(n) ? 'serpent' : null;
            case 'bird': return /côn bằng/.test(n) ? 'bird_blue' : /kim (ô|sí|bằng)/.test(n) ? 'bird_gold' : /lôi/.test(n) ? 'bird_violet' : null;
            case 'demon': return /a tu la|huyết|hỏa|xích/.test(n) ? 'asura' : null;
            default: return SPECIES[shape] ? shape : null;
        }
    }

    function speciesPalette(C, v) {
        if (!v.tone || !SPECIES[v.tone]) return C;
        const [dark, mid, light] = SPECIES[v.tone];
        return { id: C.id + '/' + v.tone, dark, mid, acc: C.acc, light };
    }

    /* ---------- hình thể theo tên ---------- */
    const ANY = null;
    const SHAPES = [
        [/thiên ngô/, 'tianwu', ANY],
        [/huyết đỉnh khôi/, 'khoi', ANY],
        [/cốt hoang thú|cốt thú/, 'cot', ANY],
        [/ghép (thể )?khôi/, 'ghep', ANY],
        [/nguyên thể tàn vang/, 'tanvang', ANY],
        [/huyết khẩu lang/, 'bloodwolf', ANY],
        [/hỗn độn thể thú/, 'dijiang', ANY],
        [/hỗn độn (cự thú|hung thú|trọc khí|sinh linh|ma ảnh)|đế giang/, 'dijiang', { beast: 1, chaos: 1 }],
        [/ngưu đầu|mã diện|quỷ sai/, 'oxhead', ANY],
        [/(^|\s)(thi khôi|khoáng thi|cương thi)(\s|$)/, 'jiangshi', { golem: 1, spirit: 1 }],
        [/hoàng cân|lực sĩ/, 'turban', { golem: 1 }],
        [/cự linh|kim cương|hộ pháp|thần tướng|thần đình|sơn thần|tượng|thủ linh|cổ thần|thiên phạt|chấp hành|bàn cổ|giữ miếu/, 'statue', { golem: 1 }],
        [/kiếm/, 'sword', { spirit: 1 }],
        [/(^|\s)(hạt|bò cạp|bọ cạp|huyết trùng)(\s|$)/, 'scorpion', { beast: 1 }],
        [/cửu vĩ|hồ ly|hồ yêu|hồ tiên|hồ vương|hồ tộc|hồ mị|(^|\s)hồ(\s|$)/, 'fox', 'beast'],
        [/(^|\s)(lang|sói)(\s|$)/, 'wolf', 'beast'],
        [/(^|\s)(hổ|cọp|bạch ngạch|bạch hổ)(\s|$)|sơn quân/, 'tiger', 'beast'],
        [/(^|\s)(xà|mãng|rắn)(\s|$)/, 'serpent', 'beast'],
        [/(^|\s)(long|giao|rồng)(\s|$)/, 'dragon', 'beast'],
        [/(^|\s)(bằng|điểu|phượng|phụng|hạc|ưng|loan|cầm|quạ|ô|kim sí)(\s|$)/, 'bird', 'beast'],
        [/(^|\s)(quy|rùa|huyền vũ)(\s|$)/, 'turtle', 'beast'],
        [/(^|\s)(viên|hầu|khỉ|vượn)(\s|$)/, 'ape', 'beast'],
        [/(^|\s)(ngưu|trâu|bò)(\s|$)/, 'bull', 'beast'],
        [/hồn|quỷ|oan|vong|âm phong|tử khí|bóng|ảnh/, 'ghost', { spirit: 1 }]
    ];
    const TAIL_WORDS = { 'nhất': 1, 'nhị': 2, 'song': 2, 'tam': 3, 'tứ': 4, 'ngũ': 5, 'lục': 6, 'thất': 7, 'bát': 8, 'cửu': 9 };
    const BEAST_KINDS = { beast: 1, spirit: 1, dragon: 1, demon: 1 };

    function variantOf(name, kind, boss) {
        const n = String(name || '').toLowerCase();
        let shape = null;
        for (const [re, s, allow] of SHAPES) {
            const ok = allow === ANY || (allow === 'beast' ? (BEAST_KINDS[kind] || !kind) : allow[kind]);
            if (ok && re.test(n)) { shape = s; break; }
        }
        if (!shape) shape = kind === 'beast' ? 'generic' : kind === 'dragon' ? 'dragon' : kind || 'generic';
        let tails = 0;
        if (shape === 'fox') {
            const m = n.match(/(nhất|nhị|song|tam|tứ|ngũ|lục|thất|bát|cửu)\s*vĩ/);
            tails = !boss && /vệ|binh|tốt|lâu la/.test(n) ? 1 : m ? TAIL_WORDS[m[1]] : boss ? 5 : 1;
        }
        const tone = toneOf(shape, n);
        const crow = shape === 'bird' && /(^|\s)ô(\s|$)/.test(n);
        return { shape, tails, tone, crow };
    }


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
        const floating = !!FLOATING[kind];
        if (A.die && !floating) {
            sg.rotate(-0.35 * A.die);
            sg.scale(1, lerp(1, 0.5, A.die));
        }
        if (A.die && floating) sg.globalAlpha = 1 - 0.45 * A.die;
        if (B.boss) sg.scale(BOSS_SCALE, BOSS_SCALE);
        (PAINTERS[kind] || quad)(sg, C, A, B);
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

    /* ---------- atlas pixel (assets/monsters/<loài>.webp): lưới pixel gốc 1x, 31 khung có bước chân thật,
       tải khi gặp loài đó. Chưa tải xong, lỗi tải, hay chạy trong Node thì vẫn vẽ tay như cũ.
       Tắt hẳn: window.ACTION_BEAST_ATLAS = false. ---------- */
    const ATLAS_DIR = 'assets/monsters/';
    const ATLAS_VER = '5';
    const ATLAS_COLS = 8;
    const ATLAS_START = { idle: 0, walk: 6, attack: 16, hit: 22, death: 25 };
    const ATLAS_KEEP = 14;                    // quá số này thì bỏ loài lâu không gặp, đỡ tốn bộ nhớ điện thoại
    const ATLAS_IDLE_MS = 20000;
    const ATLAS_WAIT_MS = 1500;               // chờ tranh tải chừng này rồi mới mượn nét vẽ tay, tránh nháy hai kiểu
    /* ATLAS-META:BEGIN — [rộng ô, cao ô, chân x, chân y, chiều cao] tính bằng pixel gốc */
    const ATLAS = {
        ape: [146, 129, 52, 103, 102], ape_boss: [193, 168, 69, 135, 134], bird: [137, 122, 61, 116, 106], bird_boss: [181, 162, 80, 154, 139],
        bloodwolf: [132, 79, 66, 74, 66], bloodwolf_boss: [174, 104, 88, 97, 87], bull: [119, 131, 56, 112, 103], bull_boss: [156, 176, 73, 152, 136],
        chaos: [129, 121, 57, 118, 115], chaos_boss: [171, 159, 77, 155, 152], cot: [164, 113, 75, 111, 100], cot_boss: [216, 148, 99, 146, 132],
        demon: [154, 118, 64, 111, 104], demon_boss: [203, 154, 84, 145, 137], dijiang: [112, 101, 54, 99, 97], dijiang_boss: [147, 133, 71, 131, 128],
        dragon: [169, 170, 62, 165, 163], dragon_boss: [222, 224, 81, 217, 214], fox: [112, 93, 62, 84, 79], foxlady: [143, 148, 75, 141, 138],
        generic: [153, 139, 75, 130, 128], generic_boss: [201, 184, 98, 171, 168], ghep: [155, 143, 49, 113, 109], ghep_boss: [213, 188, 74, 149, 146],
        ghost: [155, 132, 53, 111, 109], ghost_boss: [205, 174, 70, 146, 143], golem: [145, 124, 52, 101, 100], golem_boss: [191, 164, 69, 134, 132],
        jiangshi: [102, 115, 21, 96, 83], jiangshi_boss: [135, 152, 27, 127, 110], khoi: [146, 126, 51, 103, 101], khoi_boss: [192, 165, 67, 135, 133],
        oxhead: [177, 152, 58, 123, 119], oxhead_boss: [233, 200, 76, 162, 157], scorpion: [186, 78, 96, 76, 76], scorpion_boss: [245, 102, 126, 100, 99],
        serpent: [117, 111, 52, 104, 102], serpent_boss: [154, 144, 68, 136, 134], spirit: [105, 100, 43, 98, 97], spirit_boss: [138, 133, 57, 130, 129],
        statue: [177, 158, 63, 128, 116], statue_boss: [233, 208, 82, 169, 153], sword: [161, 140, 53, 127, 112], sword_boss: [212, 184, 70, 168, 147],
        tanvang: [178, 138, 61, 120, 115], tanvang_boss: [235, 185, 81, 158, 152], tianwu: [152, 117, 77, 107, 99], tianwu_boss: [201, 154, 102, 142, 131],
        tiger: [143, 100, 70, 91, 83], tiger_boss: [188, 131, 92, 119, 108], turban: [141, 147, 50, 126, 99], turban_boss: [186, 193, 66, 166, 130],
        turtle: [132, 133, 66, 120, 110], turtle_boss: [174, 174, 86, 158, 145], wolf: [127, 77, 64, 71, 64], wolf_boss: [167, 101, 84, 94, 84]
    };
    const ATLAS_TONES = {
        wolf_white: '322b495a547078313f904956602f427e4d5e492d456c50673a39538282987d3945a8656e6639499b6e7c50394e8e788a42485dacb3c482424bc182886c4451ba929c574657b3a2b0636779d2d8e495555bd8989c845b65d6adb473616fd4c2cc87888feceeedab6869e8a6a19f7375e9beba937d82ead6d3',
        tiger_white: '68302e645b7598342e964d5988322e85526278312e74566b9c4a2e9390a1b8432eb26d73ae452ea87982a5472e9d8491ce7034c6c8d1d65a32d18f90d36132cda2a6d06833c9b5bbea9a4cededf1e67340e8a5a3e78044eabdbde88d48ebd5d7fac87afffaedf08f5cf3ada1f3a266f7c6baf6b570fbe0d3',
        tiger_black: '68302e352a4898342e7a303e88322e632e4178312e4c2c449c4a2e3f3850b8432e803843ae452e6a3847a5472e54384bce703449465ad65a32864149d3613271424ed068335d4454ea9a4c6b6575e673409a5359e780448a5962e88d487a5f6bfac87a8e868cf08f5caf6767f3a266a47173f6b570997b7f78687a4f4460a2555c89404c945b66764153866170624259a6969a6d667cbe716f9b545db67d7d8c5a67ae898b7c6071cec0b88d8a9ad68a81af6a6fd39c93a3747dd0aea5987f8beae0d0b2acb8e69d90c57e81e7b3a5be8d93e8c9bab89ca5faf4e4cfc7c9f0a99cd68e8bf3c2b4d4a1a0f6dbccd1b4b4',
        fox_gold: '6327366a4b40952e339a4439842c348a463b7329357a483d9132319e7243b13530b95b3ba63430b0633d9b3330a76a40c33e2cd69c46cf3c2dda743dcb3c2dd98140c73d2cd78e43ea5d45fdc060e64f3cf28a4ce7533ff59c53e85842f9ae59ff7e60ffd879f3624cf3985bf76b53f7ad65fb7459fbc26f',
        dragon_ink: '6c433d342d4c9b3f377932408b40396230447b413b4b2e48a1643d3d3d58bb53377f3b48b25839693c4da95e3b533c52da873e464e65dd683884464fdc723a6f4856db7c3c5a4b5dffaa58686d81f37d48985860f78c4d885f6bfb9b52786676ffc4718b8d96f38c57ad6b6df79f5fa2767afbb168968188735e5d524b6a9f4f4b8b445290545178465a815957654862ae947773738dc2705a9f5c67bb7c64906374b4886d816b80ecce92969eb3e8926ab4767ee9a677aa8390eaba84a090a1fff3b0bbc1d2f3a97cca8b91f7c18dc59da6fbda9ec0afbcfffac2d7d9e1f3ad87db999af7c69bd9aeb1fbe0aed8c3c9',
        dragon_snow: '6c433d4c50729b3f378847578b4039744a607b413b604d69a1643d687c9cbb5337986170b25839886a7fa95e3b78738dda873e87abc9dd6838ab7d8bdc723a9f8ca0db7c3c939bb4ffaa58abcfeaf37d48c1939ff78c4db9a7b8fb9b52b2bbd1ffc471c8e6edf38c57d2a1a1f79f5fceb8bafbb168cbcfd3735e5d6e68819f4f4b9c55609054518c5b6b8159577d6176ae9477a4a7b7c2705abc7b81bb7c64b48993b4886dac98a5ecce92dee9f0e8926adfa3a3e9a677dfbabceaba84ded1d6fff3b0fffdf8f3a97cf3afa8f7c18df7c9c2fbda9efbe3ddfffac2fffaedf3ad87f3ada1f7c69bf7c6bafbe0aefbe0d3',
        ape_white: '483950665b74853943974d587139478752615c394b76566a61515f97909f94474cb56d72834a52ab7981724d58a184907c6c70cbc8cda45856d48f8e975e5ed1a2a3896567ceb5b8a08d8cf2edeeba6b67eba5a2b17673edbdbba8817fefd5d4beaaa1fffaedcc7d73f3ada1c78c82f7c6bac29b91fbe0d3',
        asura: '373f715e293c7b3d57922f37643d5f812d384d3e686f2b3a425d9b88363b824f70ac37366c537ea0373857588c9436394e7dc7b5433a89628ac73f36756b9ec140376174b2bb4138709fe7db62549d769ddd52458e84b6dc574a7f91cedb5c4f93baedf4836eb286a1ec6555a897baef6f5d9da8d3f17965',
        bird_blue: '662c40343c6e973139793b55872f3b623b5d762d3d4b3b65973a423d5795b53a3a7f4b6cab3a3d694f7aa13a3f535387cb4a444675bfd4433c845d85d1453e6f6598ce47415a6dabf2695f6796dfeb564c987199ed5c52877db0ef62587789c7ff8a778bb3ecf36a5aad82a0f77464a292b9fb7f6d96a2d23337682c2b587938517431486137595c2f4d4a3760442d523c4e8b2f3a6e7e4666763a556848725e3a5d524b7e463a654567af32498583557c7843636e5b8d60456e59619e4947796688ce5269a297688e8b56748773a3785c83767db86562928aa6dd7889b5ad7a97a2697fa189ae9473919597c5867ea3',
        bird_gold: '662c40704f419731399d463a872f3b8e493c762d3d7f4c3e973a42a97a44b53a3abf603cab3a3db8683ea13a3fb07141cb4a44e6a847d4433ce47c3dd1453ee48a40ce4741e59943f2695fffcc62eb564cf3914eed5c52f7a554ef6258fbb85bff8a77ffe37af36a5af39f5cf77464f7b566fb7f6dfbcc7033376860333b7938519435366137598234384a37607133393c4e8b8d483a7e4666af4236684872a34437524b7e9846384567afbc5e3883557ccb4f346e5b8dc6543559619ec159366688cee27f5297688ee263448773a3e26c48767db8e2754d8aa6ddfb9d6cad7a97f17554a189aef4825c9597c5f78f64',
        bird_violet: '662c404e3573973139893758872f3b753661762d3d61356a973a426c4b9eb53a3a9b4472ab3a3d8b4680a13a3f7b488fcb4a448c62ccd4433cae528dd1453ea257a2ce4741975cb7f2695fb083edeb564cc465a1ed5c52bd6fbaef6258b679d3ff8a77cda1edf36a5ad577a1f77464d285bafb7f6dcf93d333376834326379385179354e6137596234554a37604b335c3c4e8b3e45817e46667f406068487269426b524b7e5343764567af485aa283557c854d746e5b8d71518359619e5c55926688ce697ac097688e9960868773a3896899767db87971ac8aa6dd8d99d0ad7a97af7390a189aea37fa59597c5988cba'
    };
    /* ATLAS-META:END */
    const ATLAS_ALIAS = { beast: 'generic' };
    const atlases = {};

    function atlasLoad(id) {
        let a = atlases[id];
        if (!a) {
            const all = Object.values(atlases), now = performance.now();
            if (all.length >= ATLAS_KEEP) for (const x of all) if (now - x.used > ATLAS_IDLE_MS) delete atlases[x.id];
            const [cw, ch, ax, ay, hh] = ATLAS[id];
            a = atlases[id] = { id, cw, ch, ax, ay, hh, img: new Image(), ok: false, bad: false, born: performance.now(), used: 0, cells: new Map() };
            a.img.onload = () => { a.ok = true; };
            loadImageAgain(a.img, ATLAS_DIR + id + '.webp?v=' + ATLAS_VER, () => { a.bad = true; });
        }
        a.used = performance.now();
        return a;
    }

    /* Đầu lĩnh có tranh riêng vẽ to hơn trên cùng cỡ pixel; đang tải thì mượn tạm tranh thường */
    function atlasOf(kind, boss) {
        if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
        if (typeof window !== 'undefined' && window.ACTION_BEAST_ATLAS === false) return null;
        const id = ATLAS[kind] ? kind : ATLAS_ALIAS[kind];
        if (!id || !ATLAS[id]) return null;
        if (boss && ATLAS[id + '_boss']) {
            const b = atlasLoad(id + '_boss');
            if (b.ok) return b;
        }
        const a = atlasLoad(id);
        return a.ok ? a : null;
    }

    function atlasPending(kind) {
        const a = atlases[ATLAS[kind] ? kind : ATLAS_ALIAS[kind]];
        return !!a && !a.ok && !a.bad && performance.now() - a.born < ATLAS_WAIT_MS;
    }
    let blank = null;

    /* Đổi màu theo tên (Bạch Lang, Hắc Hổ, Tuyết Long...): thay đúng từng màu trong bảng màu */
    const toneMaps = {};
    function toneMap(tone) {
        if (toneMaps[tone] !== undefined) return toneMaps[tone];
        const src = ATLAS_TONES[tone];
        if (!src) return (toneMaps[tone] = null);
        const m = new Map();
        for (let i = 0; i < src.length; i += 12) m.set(parseInt(src.substr(i, 6), 16), parseInt(src.substr(i + 6, 6), 16));
        return (toneMaps[tone] = m);
    }

    function atlasCell(a, name, i, tone) {
        const idx = ATLAS_START[name] + clamp(i, 0, STATES[name].n - 1);
        const map = tone && toneMap(tone);
        const key = map ? idx + tone : idx;
        let c = a.cells.get(key);
        if (!c) {
            c = canvasOf(a.cw, a.ch);
            const g = c.getContext('2d', map ? { willReadFrequently: true } : undefined);
            g.drawImage(a.img, (idx % ATLAS_COLS) * a.cw, Math.floor(idx / ATLAS_COLS) * a.ch, a.cw, a.ch, 0, 0, a.cw, a.ch);
            if (map) {
                const px = g.getImageData(0, 0, a.cw, a.ch), d = px.data;
                for (let k = 0; k < d.length; k += 4) {
                    if (!d[k + 3]) continue;
                    const to = map.get((d[k] << 16) | (d[k + 1] << 8) | d[k + 2]);
                    if (to !== undefined) { d[k] = to >> 16; d[k + 1] = (to >> 8) & 255; d[k + 2] = to & 255; }
                }
                g.putImageData(px, 0, 0);
            }
            if (typeof AnhSang !== 'undefined') c = AnhSang.nuong(c);
            a.cells.set(key, c);
        }
        return c;
    }

    /* fx.js phóng quái theo bán kính va chạm (r/16); tranh pixel phải trừ lại để mọi hình cùng cỡ pixel với nhân vật */
    function engineScale(boss, tier) {
        return boss ? 34 / 16 * 1.15 : (tier === 'Thống lĩnh' ? 28 : tier === 'Tinh anh' ? 25 : 22) / 16;
    }

    function has(kind) {
        return !!PAINTERS[kind];
    }

    function painterOf(kind, v, boss) {
        if (boss && v.shape === 'fox') return 'foxlady';
        if (kind === 'spirit' && v.shape === 'fox') return 'spirit';
        return PAINTERS[v.shape] ? v.shape : PAINTERS[kind] ? kind : 'generic';
    }

    function frame(kind, o = {}) {
        const v = variantOf(o.name, kind, !!o.boss);
        kind = painterOf(kind, v, !!o.boss);
        const C = o.palette ? paletteOf(o.realm, o.palette) : speciesPalette(paletteOf(o.realm), v);
        const B = { boss: !!o.boss, elite: o.boss ? 2 : eliteOf(o.tier), v, tone: o.palette ? null : v.tone };
        const big = B.boss;
        const D = big ? DIMS.boss : DIMS.normal;
        const name = stateOf(o.state);
        const i = frameIndex(name, o.t || 0, B.boss);
        const flip = o.facing === -1 || o.facing === 'left' || /left/.test(typeof o.facing === 'string' ? o.facing : '') || (typeof o.facing === 'number' && o.facing !== 1 && Math.cos(o.facing) < -0.05);
        const at = atlasOf(kind, B.boss);
        if (at) {
            const ai = B.boss && name === 'idle' ? Math.floor(i * STATES.idle.n / BOSS_IDLE.n) : i;
            const k = 1 / engineScale(B.boss, o.tier);
            return { canvas: atlasCell(at, name, ai, v.tone), key: 'atlas:' + at.id + (v.tone || '') + '#' + name + ai, flip, state: name, index: i, fw: at.cw * k, fh: at.ch * k, ax: at.ax * k, ay: at.ay * k, pax: at.ax, pay: at.ay, pixel: 2, height: at.hh * k, aura: B.boss ? C.acc : null, tails: v.tails > 1, shape: v.shape, atlas: at.id };
        }
        if (!o.force && atlasPending(kind)) {
            blank = blank || canvasOf(1, 1);
            return { canvas: blank, key: 'atlas:wait', flip, state: name, index: i, fw: 1, fh: 1, ax: 0, ay: 1, height: (HEIGHTS[kind] || 60) / engineScale(B.boss, o.tier), aura: null, tails: false, shape: v.shape };
        }
        const rim = o.rim === undefined ? '#f0c9b4' : (o.rim || '');
        const base = kind + v.tails + (v.crow ? 'c' : '') + ',' + C.id + ',' + (B.boss ? 'b' : B.elite) + ',' + rim;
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
        atlasReady: (kind, boss) => !!atlasOf(kind, boss),
        clear() { frames.clear(); lastFor.clear(); },
        size: () => frames.size
    };
})();
