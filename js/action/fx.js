/* ===========================================================
   HIỆU ỨNG CHIẾN ĐẤU — nền thủy mặc, hạt bụi, vệt bút, mực loang khi trúng đòn,
   chiêu thức theo id fx, số sát thương kiểu thư pháp, rung màn hình.
   Hạt dùng chung một bể cố định, quầng sáng vẽ sẵn ra canvas.
=========================================================== */
const ACTION_FX_IDS = [
    'sword_qi', 'fireball', 'ice_shard', 'lightning', 'water_wave', 'wood_vine', 'earth_spike', 'golden_palm',
    'dark_orb', 'holy_beam', 'chaos_vortex', 'star_rain', 'petal_storm', 'thunder_cloud', 'blood_slash',
    'lotus_shield', 'flying_swords', 'talisman', 'dragon_head', 'phoenix_wing', 'wind_blade', 'spirit_fire',
    'fox_swarm', 'ink_crow', 'spirit_butterfly', 'rock_throw', 'poison_mist', 'meteor', 'qi_bolt', 'shadow_claw',
    'void_rift', 'ink_brush', 'heal_light', 'buff_aura', 'summon_circle', 'thorn_aura', 'golden_bell',
    'vortex_pull', 'frost_nova', 'flame_pillar', 'slash', 'telegraph'
];
const ACTION_FX_MAX_PARTICLES = 600;
const ACTION_FX_MAX_SHAPES = 160;
const ACTION_FX_MAX_NUMBERS = 70;
const ACTION_FX_FONT = "'Ma Shan Zheng', 'KaiTi', 'STKaiti', 'Noto Serif SC', 'Songti SC', serif";
const ACTION_TEXT_FONT = "'Noto Serif', 'Times New Roman', serif";

const ActionFx = (() => {
    const TAU = Math.PI * 2;
    const SP = () => ActionSprites;
    const rgba = (c, a) => ActionSprites.rgba(c, a);
    const glow = (g, x, y, r, c, a) => ActionSprites.glow(g, x, y, r, c, a);
    const blot = (g, x, y, rx, ry, c, a) => ActionSprites.inkBlot(g, x, y, rx, ry, c, a);
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const INK = '#14181b';

    const ELEMENT_COLORS = { Kim: '#eadcae', 'Mộc': '#9cc98a', 'Thủy': '#8cc4e0', 'Hỏa': '#ef8a5a', 'Thổ': '#c4a571', 'Hỗn Nguyên': '#dc9cc4' };
    const ELEMENT_FX = { Kim: 'sword_qi', 'Mộc': 'wood_vine', 'Thủy': 'water_wave', 'Hỏa': 'fireball', 'Thổ': 'earth_spike', 'Hỗn Nguyên': 'chaos_vortex' };
    const ELEMENT_ALIASES = { kim: 'Kim', metal: 'Kim', gold: 'Kim', moc: 'Mộc', wood: 'Mộc', thuy: 'Thủy', water: 'Thủy', hoa: 'Hỏa', fire: 'Hỏa', tho: 'Thổ', earth: 'Thổ', 'hon nguyen': 'Hỗn Nguyên', chaos: 'Hỗn Nguyên' };

    function elementOf(el) {
        if (Array.isArray(el)) el = el[0];
        if (!el) return null;
        if (ELEMENT_COLORS[el]) return el;
        const key = String(el).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase().trim();
        return ELEMENT_ALIASES[key] || null;
    }

    function elementColor(el, fallback = '#e8e4d8') {
        return ELEMENT_COLORS[elementOf(el)] || fallback;
    }

    /* ---------- bể hạt ---------- */
    const pool = [];
    for (let i = 0; i < ACTION_FX_MAX_PARTICLES; i++) pool.push({ x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, size: 1, grow: 0, color: '#fff', kind: 0, drag: 0, grav: 0, rot: 0, vr: 0, alpha: 1 });
    let live = 0;
    const K = { GLOW: 0, SPARK: 1, PETAL: 2, SHARD: 3, INK: 4, STAR: 5, LEAF: 6, DROP: 7, EMBER: 8, SMOKE: 9 };
    const ADDITIVE = [true, true, false, false, false, true, false, false, true, false];

    function emit(x, y, vx, vy, life, size, color, kind = 0, o) {
        if (live >= ACTION_FX_MAX_PARTICLES) return null;
        const p = pool[live++];
        p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.max = life; p.size = size; p.color = color; p.kind = kind;
        p.grow = o?.grow || 0; p.drag = o?.drag ?? 1.5; p.grav = o?.grav || 0; p.rot = o?.rot ?? Math.random() * TAU; p.vr = o?.vr ?? (Math.random() - 0.5) * 6; p.alpha = o?.alpha ?? 1;
        return p;
    }

    function burst(x, y, n, o) {
        const room = ACTION_FX_MAX_PARTICLES - live;
        if (room < n) n = Math.max(0, Math.min(n, Math.floor(room * 0.6)));
        const colors = o.colors || [o.color || '#ffffff'];
        const kinds = o.kinds || [o.kind || 0];
        for (let i = 0; i < n; i++) {
            const a = (o.angle ?? Math.random() * TAU) + (o.angle != null ? (Math.random() - 0.5) * (o.spread ?? 1.2) : 0);
            const sp = (o.speed || 120) * (0.35 + Math.random() * 0.8);
            emit(x + (Math.random() - 0.5) * (o.jitter || 0), y + (Math.random() - 0.5) * (o.jitter || 0), Math.cos(a) * sp, Math.sin(a) * sp + (o.up || 0),
                (o.life || 0.5) * (0.6 + Math.random() * 0.7), (o.size || 3) * (0.6 + Math.random() * 0.8), colors[i % colors.length], kinds[i % kinds.length], o);
        }
    }

    function updateParticles(dt) {
        for (let i = 0; i < live; i++) {
            const p = pool[i];
            p.life -= dt;
            if (p.life <= 0) {
                live--;
                const last = pool[live];
                pool[live] = p;
                pool[i] = last;
                i--;
                continue;
            }
            const d = Math.exp(-p.drag * dt);
            p.vx *= d;
            p.vy = p.vy * d + p.grav * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vr * dt;
            p.size += p.grow * dt;
        }
    }

    function drawParticles(g) {
        let add = null;
        for (let i = 0; i < live; i++) {
            const p = pool[i];
            const k = p.life / p.max;
            const isAdd = ADDITIVE[p.kind];
            if (isAdd !== add) { g.globalCompositeOperation = isAdd ? 'lighter' : 'source-over'; add = isAdd; }
            const a = p.alpha * (k < 0.3 ? k / 0.3 : 1);
            const s = Math.max(0.3, p.size);
            switch (p.kind) {
                case K.GLOW: glow(g, p.x, p.y, s * 2.2, p.color, a); break;
                case K.EMBER: glow(g, p.x, p.y, s * (1.6 + Math.sin(p.rot * 3) * 0.4), p.color, a); break;
                case K.SPARK:
                    g.strokeStyle = rgba(p.color, a);
                    g.lineWidth = s * 0.5;
                    g.beginPath();
                    g.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
                    g.lineTo(p.x, p.y);
                    g.stroke();
                    break;
                case K.STAR:
                    g.fillStyle = rgba(p.color, a);
                    starPath(g, p.x, p.y, s * 1.6, 4, 0.3, p.rot);
                    g.fill();
                    break;
                case K.PETAL: case K.LEAF:
                    g.save();
                    g.translate(p.x, p.y);
                    g.rotate(p.rot);
                    g.scale(1, Math.abs(Math.cos(p.rot * 1.3)) * 0.7 + 0.3);
                    g.fillStyle = rgba(p.color, a * 0.9);
                    g.beginPath();
                    g.ellipse(0, 0, s * (p.kind === K.LEAF ? 1.6 : 1.3), s * 0.6, 0, 0, TAU);
                    g.fill();
                    g.restore();
                    break;
                case K.SHARD:
                    g.save();
                    g.translate(p.x, p.y);
                    g.rotate(p.rot);
                    g.fillStyle = rgba(p.color, a);
                    g.beginPath();
                    g.moveTo(s * 1.4, 0);
                    g.lineTo(-s * 0.7, s * 0.7);
                    g.lineTo(-s * 0.5, -s * 0.8);
                    g.fill();
                    g.restore();
                    break;
                case K.INK: blot(g, p.x, p.y, s, s * 0.85, p.color, a * 0.9); break;
                case K.SMOKE: blot(g, p.x, p.y, s, s, p.color, a * 0.5); break;
                case K.DROP:
                    g.fillStyle = rgba(p.color, a);
                    g.beginPath();
                    g.arc(p.x, p.y, s * 0.6, 0, TAU);
                    g.fill();
                    break;
            }
        }
        g.globalCompositeOperation = 'source-over';
    }

    /* ---------- hình vẽ cơ bản ---------- */
    function starPath(g, x, y, r, n, inner, rot = 0) {
        g.beginPath();
        for (let i = 0; i < n * 2; i++) {
            const rr = i % 2 ? r * inner : r;
            const a = rot + i * Math.PI / n;
            if (i) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        g.closePath();
    }

    function jagged(g, x1, y1, x2, y2, segs, amp, seed) {
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        g.beginPath();
        g.moveTo(x1, y1);
        for (let i = 1; i < segs; i++) {
            const u = i / segs, off = (hash(seed + i * 3.7) - 0.5) * 2 * amp * Math.sin(u * Math.PI);
            g.lineTo(x1 + dx * u + nx * off, y1 + dy * u + ny * off);
        }
        g.lineTo(x2, y2);
    }

    function boltStroke(g, x1, y1, x2, y2, seed, color, width = 3) {
        const segs = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 18));
        const amp = Math.min(26, Math.hypot(x2 - x1, y2 - y1) * 0.12);
        g.globalCompositeOperation = 'lighter';
        g.lineJoin = 'round';
        jagged(g, x1, y1, x2, y2, segs, amp, seed);
        g.strokeStyle = rgba(color, 0.35);
        g.lineWidth = width * 3.2;
        g.stroke();
        g.strokeStyle = rgba('#ffffff', 0.95);
        g.lineWidth = width * 0.8;
        g.stroke();
    }

    /* Vệt bút lông theo cung tròn: thân dày giữa, mảnh hai đầu, vài sợi lông khô chạy theo */
    function brushArc(g, x, y, r, a0, a1, width, color, alpha = 1, core = '#f4efe2') {
        const steps = 18;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
            const u = i / steps, a = a0 + (a1 - a0) * u;
            const w = width * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.7) * (0.55 + 0.45 * u);
            pts.push([Math.cos(a), Math.sin(a), w]);
        }
        g.beginPath();
        pts.forEach((p, i) => { const px = x + p[0] * (r + p[2] / 2), py = y + p[1] * (r + p[2] / 2); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
        for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; g.lineTo(x + p[0] * (r - p[2] / 2), y + p[1] * (r - p[2] / 2)); }
        g.closePath();
        g.fillStyle = rgba(color, 0.55 * alpha);
        g.fill();
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        for (let s = -1; s <= 1; s++) {
            g.strokeStyle = rgba(core, (s ? 0.35 : 0.8) * alpha);
            g.lineWidth = Math.max(0.8, width * (s ? 0.08 : 0.2));
            g.beginPath();
            const rr = r + s * width * 0.22;
            const b0 = a0 + (a1 - a0) * (s ? 0.18 : 0.08);
            g.arc(x, y, rr, b0, a1, a1 < a0);
            g.stroke();
        }
        g.globalCompositeOperation = 'source-over';
    }

    function crescent(g, x, y, ang, r, thick, spread, color, alpha) {
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        g.beginPath();
        g.arc(0, 0, r, -spread, spread);
        g.quadraticCurveTo(r - thick * 1.6, 0, Math.cos(-spread) * r, Math.sin(-spread) * r);
        g.closePath();
        const grad = g.createLinearGradient(r - thick * 1.6, 0, r, 0);
        grad.addColorStop(0, rgba(color, 0));
        grad.addColorStop(0.6, rgba(color, 0.7 * alpha));
        grad.addColorStop(1, rgba('#ffffff', 0.95 * alpha));
        g.fillStyle = grad;
        g.fill();
        g.restore();
    }

    function ribbon(g, pts, width, color, alpha, lift = 0) {
        if (pts.length < 2) return;
        g.lineCap = 'round';
        for (let i = 1; i < pts.length; i++) {
            const u = i / (pts.length - 1);
            g.strokeStyle = rgba(color, alpha * u);
            g.lineWidth = Math.max(0.5, width * u);
            g.beginPath();
            g.moveTo(pts[i - 1].x, pts[i - 1].y - lift);
            g.lineTo(pts[i].x, pts[i].y - lift);
            g.stroke();
        }
    }

    function flame(g, x, y, h, w, color, core) {
        g.beginPath();
        g.moveTo(x - w, y);
        g.quadraticCurveTo(x - w * 0.9, y - h * 0.55, x, y - h);
        g.quadraticCurveTo(x + w * 0.9, y - h * 0.55, x + w, y);
        g.quadraticCurveTo(x, y + w * 0.6, x - w, y);
        g.fillStyle = rgba(color, 0.7);
        g.fill();
        if (core) {
            g.beginPath();
            g.ellipse(x, y - h * 0.25, w * 0.45, h * 0.3, 0, 0, TAU);
            g.fillStyle = rgba(core, 0.75);
            g.fill();
        }
    }

    function petalShape(g, len, wid) {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.5, -wid, len, 0);
        g.quadraticCurveTo(len * 0.5, wid, 0, 0);
    }

    function lotus(g, x, y, r, rot, alpha) {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        for (let layer = 0; layer < 2; layer++) {
            const n = 8, len = r * (layer ? 0.7 : 1), col = layer ? '#fbe9ef' : '#e9a3b8';
            for (let i = 0; i < n; i++) {
                g.save();
                g.rotate(i * TAU / n + layer * Math.PI / n);
                petalShape(g, len, len * 0.38);
                g.fillStyle = rgba(col, 0.8 * alpha);
                g.fill();
                g.strokeStyle = rgba('#7a3348', 0.4 * alpha);
                g.lineWidth = 0.8;
                g.stroke();
                g.restore();
            }
        }
        g.fillStyle = rgba('#f6d77a', alpha);
        g.beginPath();
        g.arc(0, 0, r * 0.18, 0, TAU);
        g.fill();
        g.restore();
    }

    function talismanShape(g, w, h, alpha) {
        g.fillStyle = rgba('#e8d58a', 0.95 * alpha);
        g.fillRect(-w / 2, -h / 2, w, h);
        g.strokeStyle = rgba('#a3261d', 0.9 * alpha);
        g.lineWidth = 1.1;
        g.strokeRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3);
        g.beginPath();
        g.moveTo(0, -h * 0.36); g.lineTo(0, h * 0.36);
        g.moveTo(-w * 0.28, -h * 0.18); g.lineTo(w * 0.28, -h * 0.18);
        g.moveTo(-w * 0.22, h * 0.05); g.quadraticCurveTo(0, h * 0.2, w * 0.22, h * 0.05);
        g.moveTo(-w * 0.25, h * 0.26); g.lineTo(w * 0.25, h * 0.3);
        g.stroke();
    }

    /* Bóng thú bằng mực vẽ sẵn: cáo vàng, quạ mực, bướm linh */
    const silhouettes = new Map();
    function silhouette(kind, color) {
        const key = kind + color;
        let c = silhouettes.get(key);
        if (c) return c;
        c = document.createElement('canvas');
        c.width = 72; c.height = 40;
        const g = c.getContext('2d');
        g.translate(36, 20);
        if (kind === 'fox') {
            g.beginPath();
            g.moveTo(-6, 0);
            g.bezierCurveTo(-18, -14, -34, -10, -34, -2);
            g.bezierCurveTo(-30, 2, -22, 10, -6, 4);
            g.closePath();
            g.moveTo(-8, 0);
            g.bezierCurveTo(-6, -8, 10, -8, 14, -3);
            g.lineTo(22, -6); g.lineTo(20, -12); g.lineTo(26, -6); g.lineTo(30, -1);
            g.lineTo(22, 3);
            g.bezierCurveTo(14, 7, -2, 7, -8, 0);
            g.moveTo(4, 4); g.lineTo(2, 11); g.lineTo(6, 5);
            g.moveTo(-4, 4); g.lineTo(-7, 11); g.lineTo(-2, 5);
        } else if (kind === 'crow') {
            g.beginPath();
            g.moveTo(16, 0); g.lineTo(10, -3);
            g.quadraticCurveTo(0, -4, -4, -2);
            g.quadraticCurveTo(-16, -18, -30, -16);
            g.quadraticCurveTo(-18, -8, -12, 0);
            g.quadraticCurveTo(-18, 8, -30, 16);
            g.quadraticCurveTo(-16, 18, -4, 2);
            g.quadraticCurveTo(0, 4, 10, 3);
            g.closePath();
            g.moveTo(-6, 0); g.lineTo(-16, -3); g.lineTo(-16, 3); g.closePath();
        } else {
            g.beginPath();
            g.ellipse(0, 0, 9, 2, 0, 0, TAU);
            g.moveTo(0, 0); g.bezierCurveTo(-4, -18, -20, -18, -14, -4); g.closePath();
            g.moveTo(0, 0); g.bezierCurveTo(-4, 18, -20, 18, -14, 4); g.closePath();
            g.moveTo(2, 0); g.bezierCurveTo(6, -14, 18, -12, 12, -2); g.closePath();
            g.moveTo(2, 0); g.bezierCurveTo(6, 14, 18, 12, 12, 2); g.closePath();
        }
        const grad = g.createLinearGradient(-34, 0, 30, 0);
        grad.addColorStop(0, rgba(color, 0.15));
        grad.addColorStop(0.5, rgba(color, 0.85));
        grad.addColorStop(1, rgba(ActionSprites.mix(color, '#ffffff', 0.6), 1));
        g.fillStyle = grad;
        g.fill();
        silhouettes.set(key, c);
        return c;
    }

    function drawSilhouette(g, kind, color, x, y, ang, scale, flap = 1, alpha = 1) {
        const c = silhouette(kind, color);
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        g.scale(scale, scale * flap);
        g.globalAlpha *= alpha;
        g.drawImage(c, -36, -20);
        g.restore();
    }

    /* ---------- bộ nhớ theo đối tượng ---------- */
    const projMemo = new WeakMap();
    const areaMemo = new WeakMap();
    const entMemo = new WeakMap();

    function memoOf(map, obj, now) {
        let m = map.get(obj);
        if (!m) { m = { born: now, seed: Math.random() * 1000, pts: [], emitAt: now, hp: obj.hp, hitAt: -1e9, state: obj.state, at: now, moveAt: -1e9, lx: obj.x, ly: obj.y, shown: null, trail: [], trailAt: 0, deadAt: 0 }; map.set(obj, m); }
        return m;
    }

    function due(m, now, ms) {
        if (now - m.emitAt < ms) return 0;
        const n = Math.min(3, Math.floor((now - m.emitAt) / ms));
        m.emitAt = now;
        return n;
    }

    function ageOf(obj, m, now) {
        if (typeof obj.age === 'number') return obj.age;
        if (typeof obj.elapsed === 'number') return obj.elapsed;
        const stamp = obj.born ?? obj.start ?? obj.t0 ?? obj.createdAt;
        if (typeof stamp === 'number' && stamp > 1000 && stamp <= now + 1) return (now - stamp) / 1000;
        return (now - m.born) / 1000;
    }

    /* ---------- kiểu chiêu ---------- */
    const STYLES = {};
    function style(id, def) { STYLES[id] = { trail: 10, hit: {}, ...def }; }

    function ctxOf(p, m, now) {
        const ang = typeof p.angle === 'number' ? p.angle : Math.atan2(p.vy || 0, p.vx || 1);
        return { x: p.x, y: p.y, ang, r: p.radius || p.r || 8, t: ageOf(p, m, now), now, m, seed: m.seed, pts: m.pts };
    }

    function orbProj(color, core = '#ffffff') {
        return (g, p, o) => {
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, o.r * 1.4, color, 0.5);
            glow(g, o.x, o.y, o.r * 3, color, 0.7);
            glow(g, o.x, o.y, o.r * 1.1, core, 0.9);
        };
    }

    style('qi_bolt', { c: '#e8e4d8', hit: { colors: ['#f4efe2', '#bfb7a5'], kinds: [K.SPARK], n: 10 }, proj: orbProj('#d8d2c2') });

    style('sword_qi', {
        c: '#cfe6ee', hit: { colors: ['#f4fbff', '#9fd0e0'], kinds: [K.SPARK], n: 14, ring: '#e0f4ff' },
        proj(g, p, o) {
            g.globalCompositeOperation = 'lighter';
            const n = o.pts.length;
            for (let i = 0; i < n; i += 3) crescent(g, o.pts[i].x, o.pts[i].y, o.ang, o.r * 1.8, o.r * 1.2, 1.05, '#9fd0e0', (i / n) * 0.3);
            glow(g, o.x, o.y, o.r * 2.6, '#bfe6f5', 0.4);
            crescent(g, o.x, o.y, o.ang, o.r * 1.9, o.r * 1.3, 1.1, '#cfe6ee', 1);
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.8, '#9fd0e0', 0.12 * o.fade);
            for (let i = 0; i < 6; i++) {
                const cyc = (o.t * 2.4 + hash(o.seed + i)) % 1;
                const px = o.x + (hash(o.seed + i * 5.1) - 0.5) * o.R * 1.3, py = o.y + (hash(o.seed + i * 9.7) - 0.5) * o.R * 1.0;
                const base = hash(o.seed + i * 2.3) * TAU;
                brushArc(g, px, py, o.R * 0.45, base, base + cyc * 2.2, o.R * 0.16, '#8fc0d0', (1 - cyc) * o.fade, '#f4fbff');
            }
        }
    });

    style('fireball', {
        c: '#ef8a5a', trail: 8, hit: { colors: ['#ffd29a', '#ef8a5a', '#b8432a'], kinds: [K.EMBER, K.EMBER, K.SMOKE], n: 18, ring: '#ffb27a', splash: '#3a1a12' },
        proj(g, p, o) {
            if (due(o.m, o.now, 28)) emit(o.x - Math.cos(o.ang) * o.r, o.y - Math.sin(o.ang) * o.r, (Math.random() - 0.5) * 40, -30 - Math.random() * 30, 0.5, o.r * 0.4, Math.random() < 0.5 ? '#ffb27a' : '#ef6a3a', K.EMBER, { drag: 2 });
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 5; i++) {
                const back = (i + 1) * o.r * 0.55, wob = Math.sin(o.now / 50 + i * 2) * o.r * 0.25;
                glow(g, o.x - Math.cos(o.ang) * back - Math.sin(o.ang) * wob, o.y - Math.sin(o.ang) * back + Math.cos(o.ang) * wob, o.r * (1.9 - i * 0.28), '#e8603a', 0.5);
            }
            glow(g, o.x, o.y, o.r * 3.2, '#ef8a5a', 0.6);
            glow(g, o.x, o.y, o.r * 1.3, '#fff2c8', 1);
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R * 1.05, o.R * 0.85, '#1a0e0a', 0.35 * o.fade);
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R * 1.1, '#e8603a', 0.35 * o.fade);
            for (let i = 0; i < 14; i++) {
                const ang = hash(o.seed + i) * TAU, rr = Math.sqrt(hash(o.seed + i * 3.3)) * o.R * 0.85;
                const fx = o.x + Math.cos(ang) * rr, fy = o.y + Math.sin(ang) * rr * 0.8;
                const h = o.R * (0.25 + 0.2 * Math.sin(o.now / 90 + i * 1.7)) * o.fade;
                flame(g, fx, fy, h, h * 0.35, i % 2 ? '#ef6a3a' : '#f2a05a', '#fff0c0');
            }
            if (due(o.m, o.now, 60)) emit(o.x + (Math.random() - 0.5) * o.R, o.y + (Math.random() - 0.5) * o.R * 0.7, 0, -60, 0.8, 3, '#ffb27a', K.EMBER, { drag: 0.5 });
        }
    });

    style('ice_shard', {
        c: '#bfe3f2', hit: { colors: ['#ffffff', '#bfe3f2', '#7fb6d6'], kinds: [K.SHARD, K.STAR], n: 14, ring: '#dff4ff' },
        proj(g, p, o) {
            if (due(o.m, o.now, 45)) emit(o.x, o.y, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 0.45, 2, '#e8f8ff', K.STAR);
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, o.r * 0.6, '#bfe3f2', 0.45);
            glow(g, o.x, o.y, o.r * 2.4, '#9fd0f0', 0.45);
            g.globalCompositeOperation = 'source-over';
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            const L = o.r * 2.2, W = o.r * 0.7;
            const grad = g.createLinearGradient(-L, 0, L, 0);
            grad.addColorStop(0, rgba('#5f9fc8', 0.6));
            grad.addColorStop(1, rgba('#ffffff', 0.98));
            g.fillStyle = grad;
            g.beginPath();
            g.moveTo(L, 0); g.lineTo(0, -W); g.lineTo(-L * 0.8, 0); g.lineTo(0, W); g.closePath();
            g.fill();
            g.strokeStyle = 'rgba(255,255,255,.8)';
            g.lineWidth = 0.8;
            g.beginPath(); g.moveTo(L, 0); g.lineTo(-L * 0.8, 0); g.stroke();
            g.restore();
        },
        area: frostArea
    });

    function frostArea(g, a, o) {
        const grow = clamp(o.t * 4, 0, 1);
        blot(g, o.x, o.y, o.R, o.R * 0.8, '#bfe3f2', 0.22 * o.fade);
        g.save();
        g.translate(o.x, o.y);
        for (let i = 0; i < 12; i++) {
            const ang = i * TAU / 12 + hash(o.seed + i) * 0.4, L = o.R * (0.55 + hash(o.seed + i * 7) * 0.45) * grow;
            g.save();
            g.rotate(ang);
            g.scale(1, 0.8);
            const grad = g.createLinearGradient(0, 0, L, 0);
            grad.addColorStop(0, rgba('#ffffff', 0.9 * o.fade));
            grad.addColorStop(1, rgba('#7fb6d6', 0.3 * o.fade));
            g.fillStyle = grad;
            g.beginPath();
            g.moveTo(L, 0); g.lineTo(L * 0.3, -L * 0.1); g.lineTo(0, 0); g.lineTo(L * 0.3, L * 0.1); g.closePath();
            g.fill();
            g.restore();
        }
        g.restore();
        g.strokeStyle = rgba('#e8f8ff', 0.6 * o.fade);
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(o.x, o.y, o.R * grow, o.R * 0.8 * grow, 0, 0, TAU);
        g.stroke();
    }

    style('frost_nova', { c: '#bfe3f2', hit: STYLES.ice_shard.hit, area: frostArea });

    style('lightning', {
        c: '#c8d8ff', trail: 6, hit: { colors: ['#ffffff', '#b8c8ff'], kinds: [K.SPARK], n: 16, ring: '#d8e4ff' },
        proj(g, p, o) {
            const tail = o.pts[0] || { x: o.x - Math.cos(o.ang) * 60, y: o.y - Math.sin(o.ang) * 60 };
            const seed = Math.floor(o.now / 45) + o.seed;
            boltStroke(g, tail.x, tail.y, o.x, o.y, seed, '#9fb8ff', o.r * 0.5);
            if (hash(seed) < 0.4) {
                const mx = (tail.x + o.x) / 2, my = (tail.y + o.y) / 2, ba = o.ang + (hash(seed + 1) - 0.5) * 2;
                boltStroke(g, mx, my, mx + Math.cos(ba) * 30, my + Math.sin(ba) * 30, seed + 9, '#9fb8ff', o.r * 0.3);
            }
            glow(g, o.x, o.y, o.r * 3, '#b8c8ff', 0.7);
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R, '#9fb8ff', 0.25 * o.fade);
            const seed = Math.floor(o.now / 90) + o.seed;
            for (let i = 0; i < 2; i++) {
                const ang = hash(seed + i) * TAU, rr = Math.sqrt(hash(seed + i * 4.4)) * o.R * 0.9;
                const px = o.x + Math.cos(ang) * rr, py = o.y + Math.sin(ang) * rr * 0.8;
                boltStroke(g, px + (hash(seed + i * 2) - 0.5) * 40, py - 220, px, py, seed + i * 13, '#9fb8ff', 2.4);
                glow(g, px, py, 26, '#d8e4ff', 0.6 * o.fade);
            }
        },
        line(g, a, o) {
            const seed = Math.floor(o.now / 45) + o.seed;
            boltStroke(g, o.x, o.y, o.x2, o.y2, seed, '#9fb8ff', o.wid * 0.25);
            boltStroke(g, o.x, o.y, o.x2, o.y2, seed + 31, '#9fb8ff', o.wid * 0.12);
        }
    });

    style('water_wave', {
        c: '#8cc4e0', hit: { colors: ['#e8f6ff', '#8cc4e0', '#4f86a8'], kinds: [K.DROP], n: 16, grav: 260, ring: '#bfe3f2' },
        proj(g, p, o) {
            if (due(o.m, o.now, 40)) emit(o.x + (Math.random() - 0.5) * o.r * 2, o.y + (Math.random() - 0.5) * o.r * 2, -Math.cos(o.ang) * 40, -40, 0.5, 2.2, '#cfe8f5', K.DROP, { grav: 220 });
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            for (let i = 0; i < 3; i++) {
                const off = -i * o.r * 0.7, R = o.r * (2.4 - i * 0.3);
                g.beginPath();
                g.arc(off - R * 0.7, 0, R, -0.9, 0.9);
                g.strokeStyle = rgba(i ? '#4f86a8' : '#cfeaf7', i ? 0.45 : 0.9);
                g.lineWidth = o.r * (i ? 0.55 : 0.4);
                g.lineCap = 'round';
                g.stroke();
            }
            for (let i = -3; i <= 3; i++) {
                const ang = i * 0.26;
                g.fillStyle = 'rgba(255,255,255,.85)';
                g.beginPath();
                g.arc(-o.r * 1.7 + Math.cos(ang) * o.r * 2.4 + Math.sin(o.now / 80 + i) * 1.5, Math.sin(ang) * o.r * 2.4, 1.4, 0, TAU);
                g.fill();
            }
            g.restore();
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.8, '#4f86a8', 0.25 * o.fade);
            for (let i = 0; i < 3; i++) {
                const k = ((o.t / 0.9) + i / 3) % 1;
                g.strokeStyle = rgba('#d8eef8', (1 - k) * 0.7 * o.fade);
                g.lineWidth = 3 * (1 - k) + 1;
                g.beginPath();
                g.ellipse(o.x, o.y, o.R * k, o.R * 0.8 * k, 0, 0, TAU);
                g.stroke();
            }
        },
        line(g, a, o) {
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            const grad = g.createLinearGradient(0, -o.wid / 2, 0, o.wid / 2);
            grad.addColorStop(0, rgba('#cfeaf7', 0));
            grad.addColorStop(0.5, rgba('#8cc4e0', 0.6 * o.fade));
            grad.addColorStop(1, rgba('#cfeaf7', 0));
            g.fillStyle = grad;
            g.fillRect(0, -o.wid / 2, o.len, o.wid);
            for (let i = 0; i < 8; i++) {
                const u = ((o.t * 1.5 + i / 8) % 1) * o.len;
                g.strokeStyle = rgba('#ffffff', 0.6 * o.fade);
                g.lineWidth = 2;
                g.beginPath();
                g.arc(u - o.wid * 0.6, 0, o.wid * 0.6, -0.8, 0.8);
                g.stroke();
            }
            g.restore();
        }
    });

    style('vortex_pull', {
        c: '#6fa8c8', hit: STYLES.water_wave.hit,
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.75, '#0e2430', 0.5 * o.fade);
            g.save();
            g.translate(o.x, o.y);
            g.scale(1, 0.75);
            for (let arm = 0; arm < 4; arm++) {
                g.beginPath();
                for (let i = 0; i <= 30; i++) {
                    const u = i / 30, ang = arm * TAU / 4 - o.t * 4 + u * 4.5, rr = o.R * (1 - u);
                    if (i) g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); else g.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
                }
                g.strokeStyle = rgba(arm % 2 ? '#bfe3f2' : '#6fa8c8', 0.6 * o.fade);
                g.lineWidth = 3;
                g.stroke();
            }
            g.restore();
            if (due(o.m, o.now, 40)) {
                const ang = Math.random() * TAU;
                emit(o.x + Math.cos(ang) * o.R, o.y + Math.sin(ang) * o.R * 0.75, -Math.cos(ang) * o.R * 1.6, -Math.sin(ang) * o.R * 1.2, 0.6, 2, '#cfeaf7', K.DROP, { drag: 0 });
            }
        }
    });

    style('wood_vine', {
        c: '#9cc98a', trail: 14, hit: { colors: ['#b8e09a', '#6f9f5a'], kinds: [K.LEAF], n: 12, ring: '#c8e8b0' },
        proj(g, p, o) {
            if (due(o.m, o.now, 70)) emit(o.x, o.y, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, 0.8, 3, '#8fbf6a', K.LEAF, { drag: 2 });
            const pts = o.pts;
            if (pts.length > 1) {
                g.beginPath();
                pts.forEach((q, i) => {
                    const wob = Math.sin(i * 0.9 + o.now / 120) * o.r * 0.6;
                    const nx = -Math.sin(o.ang), ny = Math.cos(o.ang);
                    if (i) g.lineTo(q.x + nx * wob, q.y + ny * wob); else g.moveTo(q.x + nx * wob, q.y + ny * wob);
                });
                g.lineTo(o.x, o.y);
                g.strokeStyle = rgba('#4f7a3a', 0.9);
                g.lineWidth = o.r * 0.55;
                g.lineCap = 'round';
                g.stroke();
                pts.forEach((q, i) => {
                    if (i % 2) return;
                    g.save();
                    g.translate(q.x, q.y);
                    g.rotate(o.ang + (i % 4 ? 1 : -1) * 1.1);
                    petalShape(g, o.r * 1.2, o.r * 0.45);
                    g.fillStyle = rgba('#8fbf6a', 0.85);
                    g.fill();
                    g.restore();
                });
            }
            glow(g, o.x, o.y, o.r * 2, '#b8e09a', 0.4);
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            g.fillStyle = '#3f6a2c';
            g.beginPath();
            g.moveTo(o.r * 1.4, 0); g.lineTo(-o.r * 0.4, -o.r * 0.6); g.lineTo(-o.r * 0.4, o.r * 0.6); g.closePath();
            g.fill();
            g.restore();
        },
        area(g, a, o) {
            const grow = clamp(o.t * 2, 0, 1);
            blot(g, o.x, o.y, o.R, o.R * 0.8, '#2f4a24', 0.3 * o.fade);
            for (let i = 0; i < 9; i++) {
                const ang = i * TAU / 9 + hash(o.seed + i) * 0.5;
                g.beginPath();
                for (let s = 0; s <= 12; s++) {
                    const u = s / 12 * grow, rr = o.R * (1 - u * 0.85), aa = ang + Math.sin(u * 6 + i) * 0.35;
                    const px = o.x + Math.cos(aa) * rr, py = o.y + Math.sin(aa) * rr * 0.8;
                    if (s) g.lineTo(px, py); else g.moveTo(px, py);
                }
                g.strokeStyle = rgba('#4f7a3a', 0.85 * o.fade);
                g.lineWidth = 3;
                g.lineCap = 'round';
                g.stroke();
                const tipU = grow, rr = o.R * (1 - tipU * 0.85), aa = ang + Math.sin(tipU * 6 + i) * 0.35;
                g.save();
                g.translate(o.x + Math.cos(aa) * rr, o.y + Math.sin(aa) * rr * 0.8);
                g.rotate(aa + Math.PI);
                petalShape(g, 9, 3.5);
                g.fillStyle = rgba('#9cc98a', o.fade);
                g.fill();
                g.restore();
            }
        }
    });

    style('thorn_aura', {
        c: '#8fae6a', hit: STYLES.wood_vine.hit,
        area(g, a, o) {
            g.save();
            g.translate(o.x, o.y);
            g.scale(1, 0.8);
            g.rotate(o.t * 0.8);
            for (let i = 0; i < 18; i++) {
                const ang = i * TAU / 18, h = o.R * (0.22 + 0.06 * Math.sin(o.now / 200 + i));
                g.save();
                g.rotate(ang);
                g.fillStyle = rgba(i % 2 ? '#5f7f3f' : '#8fae6a', 0.85 * o.fade);
                g.beginPath();
                g.moveTo(o.R * 0.78, -4); g.lineTo(o.R * 0.78 + h, 0); g.lineTo(o.R * 0.78, 4); g.closePath();
                g.fill();
                g.restore();
            }
            g.strokeStyle = rgba('#4f6a34', 0.7 * o.fade);
            g.lineWidth = 3;
            g.beginPath();
            g.arc(0, 0, o.R * 0.78, 0, TAU);
            g.stroke();
            g.restore();
        }
    });

    function spike(g, x, y, h, w, alpha) {
        const grad = g.createLinearGradient(x - w, 0, x + w, 0);
        grad.addColorStop(0, rgba('#e0c89a', alpha));
        grad.addColorStop(0.5, rgba('#9a7a4a', alpha));
        grad.addColorStop(1, rgba('#4a3820', alpha));
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(x - w, y); g.lineTo(x - w * 0.15, y - h); g.lineTo(x + w * 0.2, y - h * 0.9); g.lineTo(x + w, y); g.closePath();
        g.fill();
        g.strokeStyle = rgba(INK, alpha * 0.7);
        g.lineWidth = 1;
        g.stroke();
    }

    style('earth_spike', {
        c: '#c4a571', trail: 9, hit: { colors: ['#c4a571', '#7a5f3a', '#d8c8a0'], kinds: [K.SHARD, K.SMOKE], n: 14, grav: 300, splash: '#2a2014' },
        proj(g, p, o) {
            const n = o.pts.length;
            for (let i = 0; i < n; i++) {
                const k = (i + 1) / n, q = o.pts[i];
                spike(g, q.x, q.y + o.r * 0.6, o.r * 2.2 * k, o.r * 0.6, 0.35 + k * 0.5);
            }
            if (due(o.m, o.now, 60)) emit(o.x, o.y + o.r * 0.5, (Math.random() - 0.5) * 30, -20, 0.6, 5, '#8a7450', K.SMOKE, { grow: 10 });
            spike(g, o.x, o.y + o.r * 0.6, o.r * 2.8, o.r * 0.8, 1);
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.8, '#2a2014', 0.35 * o.fade);
            for (let ring = 0; ring < 3; ring++) {
                const rise = clamp((o.t - ring * 0.1) * 6, 0, 1) * o.fade;
                if (rise <= 0) continue;
                const n = 5 + ring * 4, rr = o.R * (0.25 + ring * 0.33);
                for (let i = 0; i < n; i++) {
                    const ang = i * TAU / n + ring;
                    spike(g, o.x + Math.cos(ang) * rr, o.y + Math.sin(ang) * rr * 0.8, o.R * 0.35 * rise, o.R * 0.09, rise);
                }
            }
        }
    });

    style('rock_throw', {
        c: '#9a8a70', trail: 8, hit: STYLES.earth_spike.hit,
        proj(g, p, o) {
            if (due(o.m, o.now, 50)) emit(o.x, o.y, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, 0.6, o.r * 0.6, '#6a5a44', K.SMOKE, { grow: 12 });
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.t * 8);
            const grad = g.createRadialGradient(-o.r * 0.4, -o.r * 0.4, 1, 0, 0, o.r * 1.4);
            grad.addColorStop(0, '#c8b898');
            grad.addColorStop(1, '#4a3c2c');
            g.fillStyle = grad;
            g.beginPath();
            for (let i = 0; i < 7; i++) {
                const a = i * TAU / 7, rr = o.r * (1.1 + hash(o.seed + i) * 0.4);
                if (i) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            }
            g.closePath();
            g.fill();
            g.strokeStyle = INK;
            g.lineWidth = 1.4;
            g.stroke();
            g.restore();
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.8, '#2a2014', 0.3 * o.fade);
            g.strokeStyle = rgba(INK, 0.85 * o.fade);
            g.lineWidth = 2.2;
            const grow = clamp(o.t * 5, 0, 1);
            for (let i = 0; i < 8; i++) {
                const ang = i * TAU / 8 + hash(o.seed + i) * 0.6;
                jagged(g, o.x, o.y, o.x + Math.cos(ang) * o.R * grow, o.y + Math.sin(ang) * o.R * 0.8 * grow, 6, 8, o.seed + i);
                g.stroke();
            }
        }
    });

    function palm(g, s, alpha) {
        g.fillStyle = rgba('#f2d68a', 0.55 * alpha);
        g.strokeStyle = rgba('#fff4cc', 0.8 * alpha);
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(0, s * 0.15, s * 0.42, s * 0.48, 0, 0, TAU);
        g.fill();
        g.stroke();
        [[-0.38, -0.2, 0.36, -0.5], [-0.16, -0.42, 0.5, -0.12], [0.06, -0.46, 0.54, 0], [0.26, -0.4, 0.48, 0.14], [0.46, 0.05, 0.32, 0.9]].forEach(([fx, fy, len, rot]) => {
            g.save();
            g.translate(fx * s, fy * s);
            g.rotate(rot);
            g.beginPath();
            g.ellipse(0, -len * s * 0.5, s * 0.09, len * s * 0.5, 0, 0, TAU);
            g.fill();
            g.stroke();
            g.restore();
        });
    }

    style('golden_palm', {
        c: '#f2d68a', hit: { colors: ['#fff4cc', '#f2d68a'], kinds: [K.GLOW, K.SPARK], n: 16, ring: '#ffe6a0' },
        proj(g, p, o) {
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < o.pts.length; i += 3) {
                const q = o.pts[i];
                g.strokeStyle = rgba('#f2d68a', 0.25 * i / o.pts.length);
                g.lineWidth = 2;
                g.beginPath();
                g.arc(q.x, q.y, o.r * 1.6, 0, TAU);
                g.stroke();
            }
            glow(g, o.x, o.y, o.r * 3.4, '#f2c860', 0.45);
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang + Math.PI / 2);
            const pulse = 1 + Math.sin(o.now / 90) * 0.06;
            palm(g, o.r * 3 * pulse, 1);
            g.restore();
        },
        area(g, a, o) {
            const drop = clamp(o.t / 0.28, 0, 1);
            const s = o.R * 1.6 * (2.2 - 1.2 * drop);
            g.globalCompositeOperation = 'lighter';
            if (drop >= 1) {
                const k = clamp((o.t - 0.28) / 0.5, 0, 1);
                g.strokeStyle = rgba('#ffe6a0', (1 - k) * 0.8);
                g.lineWidth = 6 * (1 - k) + 1;
                g.beginPath();
                g.ellipse(o.x, o.y, o.R * (0.6 + k * 0.7), o.R * 0.8 * (0.6 + k * 0.7), 0, 0, TAU);
                g.stroke();
            }
            glow(g, o.x, o.y, o.R * 1.2, '#f2c860', 0.35 * o.fade);
            g.save();
            g.translate(o.x, o.y - (1 - drop) * 60);
            g.scale(1, 0.8);
            palm(g, s, (0.4 + drop * 0.6) * o.fade);
            g.restore();
        }
    });

    style('dark_orb', {
        c: '#8a6ab0', trail: 8, hit: { colors: ['#2a1838', '#8a6ab0'], kinds: [K.INK, K.GLOW], n: 14, splash: '#120a18' },
        proj(g, p, o) {
            if (due(o.m, o.now, 40)) emit(o.x, o.y, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, 0.7, o.r * 0.9, '#1a1024', K.INK, { grow: 8 });
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.r * 3, '#8a6ab0', 0.55);
            g.globalCompositeOperation = 'source-over';
            const grad = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 1.2);
            grad.addColorStop(0, '#000000');
            grad.addColorStop(0.75, '#140a1c');
            grad.addColorStop(1, rgba('#b090e0', 0.9));
            g.fillStyle = grad;
            g.beginPath();
            g.arc(o.x, o.y, o.r * 1.2, 0, TAU);
            g.fill();
            g.strokeStyle = rgba('#c8a8f0', 0.7);
            g.lineWidth = 1.2;
            for (let i = 0; i < 3; i++) {
                g.beginPath();
                g.arc(o.x, o.y, o.r * (1.6 + i * 0.35), o.now / 200 + i * 2, o.now / 200 + i * 2 + 1.4);
                g.stroke();
            }
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R * 1.1, o.R * 0.9, '#000000', 0.6 * o.fade);
            g.save();
            g.translate(o.x, o.y);
            g.scale(1, 0.75);
            for (let i = 0; i < 5; i++) {
                g.strokeStyle = rgba(i % 2 ? '#c8a8f0' : '#6a4a90', 0.6 * o.fade);
                g.lineWidth = 2.5;
                g.beginPath();
                const base = -o.t * (2 + i * 0.4) + i;
                g.arc(0, 0, o.R * (0.35 + i * 0.13), base, base + 2.2);
                g.stroke();
            }
            g.restore();
            if (due(o.m, o.now, 35)) {
                const ang = Math.random() * TAU;
                emit(o.x + Math.cos(ang) * o.R, o.y + Math.sin(ang) * o.R * 0.75, -Math.cos(ang) * o.R * 1.8, -Math.sin(ang) * o.R * 1.4, 0.5, 2.5, '#c8a8f0', K.GLOW, { drag: 0 });
            }
        }
    });

    style('void_rift', {
        c: '#b388ff', hit: { colors: ['#b388ff', '#1a0d30'], kinds: [K.GLOW, K.INK], n: 12, splash: '#0a0514' },
        proj(g, p, o) {
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang + Math.PI / 2);
            const flick = 1 + Math.sin(o.now / 40) * 0.1;
            g.globalCompositeOperation = 'lighter';
            glow(g, 0, 0, o.r * 2.6, '#b388ff', 0.5);
            g.globalCompositeOperation = 'source-over';
            g.beginPath();
            g.ellipse(0, 0, o.r * 0.45 * flick, o.r * 2, 0, 0, TAU);
            g.fillStyle = '#05020a';
            g.fill();
            g.strokeStyle = rgba('#d6bfff', 0.9);
            g.lineWidth = 1.5;
            g.stroke();
            g.restore();
            ribbon(g, o.pts, o.r, '#6a48b0', 0.4);
        },
        area(g, a, o) {
            const open = clamp(o.t * 3, 0, 1) * o.fade;
            g.save();
            g.translate(o.x, o.y);
            g.rotate(-0.5 + hash(o.seed) * 1);
            g.globalCompositeOperation = 'lighter';
            glow(g, 0, 0, o.R * 1.2, '#b388ff', 0.35 * open);
            g.globalCompositeOperation = 'source-over';
            jagged(g, -o.R, 0, o.R, 0, 9, o.R * 0.28 * open, o.seed + Math.floor(o.now / 120));
            jagged(g, o.R, 0, -o.R, 0, 9, o.R * 0.28 * open, o.seed + 50 + Math.floor(o.now / 120));
            g.fillStyle = 'rgba(4,2,10,.92)';
            g.fill();
            g.strokeStyle = rgba('#d6bfff', 0.8 * open);
            g.lineWidth = 1.5;
            g.stroke();
            g.restore();
            if (due(o.m, o.now, 50)) emit(o.x + (Math.random() - 0.5) * o.R * 2, o.y, 0, -40, 0.8, 2.5, '#b388ff', K.GLOW);
        }
    });

    style('holy_beam', {
        c: '#fff0c0', trail: 6, hit: { colors: ['#ffffff', '#ffe6a0'], kinds: [K.STAR, K.GLOW], n: 14, ring: '#fff4d8' },
        proj(g, p, o) {
            g.globalCompositeOperation = 'lighter';
            const L = o.r * 9;
            const tx = o.x - Math.cos(o.ang) * L, ty = o.y - Math.sin(o.ang) * L;
            const grad = g.createLinearGradient(tx, ty, o.x, o.y);
            grad.addColorStop(0, rgba('#ffe6a0', 0));
            grad.addColorStop(1, rgba('#fff8e0', 0.95));
            g.strokeStyle = grad;
            g.lineCap = 'round';
            g.lineWidth = o.r * 1.1;
            g.beginPath(); g.moveTo(tx, ty); g.lineTo(o.x, o.y); g.stroke();
            g.lineWidth = o.r * 0.35;
            g.strokeStyle = 'rgba(255,255,255,.95)';
            g.beginPath(); g.moveTo(o.x - Math.cos(o.ang) * L * 0.5, o.y - Math.sin(o.ang) * L * 0.5); g.lineTo(o.x, o.y); g.stroke();
            glow(g, o.x, o.y, o.r * 3, '#ffe6a0', 0.7);
            g.fillStyle = 'rgba(255,255,255,.9)';
            starPath(g, o.x, o.y, o.r * 2.2, 4, 0.18, o.now / 300);
            g.fill();
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            const w = o.R * (0.7 + Math.sin(o.now / 70) * 0.06);
            const grad = g.createLinearGradient(o.x - w, 0, o.x + w, 0);
            grad.addColorStop(0, rgba('#ffe6a0', 0));
            grad.addColorStop(0.5, rgba('#fffaf0', 0.75 * o.fade));
            grad.addColorStop(1, rgba('#ffe6a0', 0));
            g.fillStyle = grad;
            g.fillRect(o.x - w, o.y - 520, w * 2, 520);
            glow(g, o.x, o.y, o.R * 1.3, '#ffe6a0', 0.6 * o.fade);
            g.strokeStyle = rgba('#fff4d8', 0.7 * o.fade);
            g.lineWidth = 2;
            g.beginPath();
            g.ellipse(o.x, o.y, o.R, o.R * 0.35, 0, 0, TAU);
            g.stroke();
            if (due(o.m, o.now, 40)) emit(o.x + (Math.random() - 0.5) * w * 1.6, o.y, 0, -160, 0.7, 2, '#fff4d8', K.STAR, { drag: 0 });
        },
        line(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            const w = o.wid * (1 + Math.sin(o.now / 50) * 0.08);
            const grad = g.createLinearGradient(0, -w / 2, 0, w / 2);
            grad.addColorStop(0, rgba('#ffe6a0', 0));
            grad.addColorStop(0.5, rgba('#ffffff', 0.9 * o.fade));
            grad.addColorStop(1, rgba('#ffe6a0', 0));
            g.fillStyle = grad;
            g.fillRect(0, -w / 2, o.len, w);
            g.restore();
            glow(g, o.x, o.y, o.wid * 1.4, '#fff4d8', 0.8 * o.fade);
        }
    });

    style('heal_light', {
        c: '#c8f0b0', hit: { colors: ['#e8ffd8', '#a8e090'], kinds: [K.GLOW], n: 10 },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R * 1.1, '#a8e090', 0.35 * o.fade);
            g.strokeStyle = rgba('#e8ffd8', 0.6 * o.fade);
            g.lineWidth = 1.5;
            g.beginPath();
            g.ellipse(o.x, o.y, o.R * 0.9, o.R * 0.7, 0, 0, TAU);
            g.stroke();
            for (let i = 0; i < 8; i++) {
                const k = (o.t * 0.8 + hash(o.seed + i)) % 1;
                const px = o.x + (hash(o.seed + i * 3) - 0.5) * o.R * 1.4, py = o.y + (hash(o.seed + i * 7) - 0.5) * o.R * 0.8 - k * 50;
                g.fillStyle = rgba('#e8ffd8', (1 - k) * 0.85 * o.fade);
                g.fillRect(px - 1, py - 4, 2, 8);
                g.fillRect(px - 4, py - 1, 8, 2);
            }
        }
    });

    style('buff_aura', {
        c: '#f2d68a', hit: { colors: ['#fff4cc'], kinds: [K.GLOW], n: 8 },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) {
                const k = (o.t * 0.9 + i / 3) % 1;
                g.strokeStyle = rgba('#f2d68a', (1 - k) * 0.7 * o.fade);
                g.lineWidth = 2;
                g.beginPath();
                g.ellipse(o.x, o.y - k * 60, o.R * (0.7 - k * 0.25), o.R * 0.25 * (1 - k * 0.3), 0, 0, TAU);
                g.stroke();
            }
            glow(g, o.x, o.y - 30, o.R * 0.9, '#f2c860', 0.2 * o.fade);
            if (due(o.m, o.now, 70)) emit(o.x + (Math.random() - 0.5) * o.R, o.y, 0, -90, 0.8, 2, '#ffe6a0', K.GLOW, { drag: 0 });
        }
    });

    function runeCircle(g, x, y, R, rot, color, alpha, points = 5) {
        g.save();
        g.translate(x, y);
        g.scale(1, 0.62);
        g.strokeStyle = rgba(color, alpha);
        g.lineWidth = 1.6;
        g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
        g.beginPath(); g.arc(0, 0, R * 0.82, 0, TAU); g.stroke();
        g.rotate(rot);
        g.beginPath();
        for (let i = 0; i <= points; i++) {
            const a = i * (TAU / points) * 2 - Math.PI / 2;
            if (i) g.lineTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82); else g.moveTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82);
        }
        g.stroke();
        g.fillStyle = rgba(color, alpha);
        for (let i = 0; i < 16; i++) {
            g.save();
            g.rotate(i * TAU / 16);
            g.fillRect(R * 0.86, -1.5, R * 0.1, 3);
            g.restore();
        }
        g.restore();
    }

    style('summon_circle', {
        c: '#c8b0f0', hit: { colors: ['#e8d8ff'], kinds: [K.GLOW], n: 10 },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R, '#a890d8', 0.25 * o.fade);
            runeCircle(g, o.x, o.y, o.R, o.t * 0.9, '#d8c8ff', 0.75 * o.fade);
            if (due(o.m, o.now, 60)) emit(o.x + (Math.random() - 0.5) * o.R * 1.4, o.y + (Math.random() - 0.5) * o.R * 0.6, 0, -70, 0.8, 2, '#e8d8ff', K.GLOW, { drag: 0 });
        }
    });

    style('golden_bell', {
        c: '#f2d68a', hit: STYLES.golden_palm.hit,
        area(g, a, o) {
            const R = o.R, top = o.y - R * 1.5;
            g.globalCompositeOperation = 'lighter';
            const grad = g.createLinearGradient(0, top, 0, o.y);
            grad.addColorStop(0, rgba('#ffe6a0', 0.35 * o.fade));
            grad.addColorStop(1, rgba('#c89a40', 0.12 * o.fade));
            g.fillStyle = grad;
            g.beginPath();
            g.moveTo(o.x - R, o.y);
            g.bezierCurveTo(o.x - R * 0.95, o.y - R * 0.6, o.x - R * 0.6, top, o.x, top);
            g.bezierCurveTo(o.x + R * 0.6, top, o.x + R * 0.95, o.y - R * 0.6, o.x + R, o.y);
            g.ellipse(o.x, o.y, R, R * 0.3, 0, 0, Math.PI);
            g.fill();
            g.strokeStyle = rgba('#fff4cc', 0.7 * o.fade);
            g.lineWidth = 1.5;
            g.stroke();
            const sh = (o.t * 0.7) % 1;
            g.strokeStyle = rgba('#ffffff', (1 - sh) * 0.5 * o.fade);
            g.beginPath();
            g.ellipse(o.x, o.y - R * 1.4 * sh, R * Math.sin(Math.PI * (0.15 + sh * 0.35)), R * 0.2, 0, 0, TAU);
            g.stroke();
        }
    });

    const CHAOS = ['#e88ab0', '#f2cf70', '#7fdcd8', '#a890e8'];
    style('chaos_vortex', {
        c: '#dc9cc4', hit: { colors: CHAOS, kinds: [K.GLOW, K.STAR], n: 16, ring: '#f0c8e0' },
        proj(g, p, o) {
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 4; i++) {
                g.strokeStyle = rgba(CHAOS[i], 0.85);
                g.lineWidth = o.r * 0.35;
                g.beginPath();
                const base = o.now / 90 + i * TAU / 4;
                for (let s = 0; s <= 10; s++) {
                    const u = s / 10, a = base + u * 2.6, rr = o.r * 1.8 * u;
                    if (s) g.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr); else g.moveTo(o.x, o.y);
                }
                g.stroke();
            }
            glow(g, o.x, o.y, o.r * 2.2, CHAOS[Math.floor(o.now / 120) % 4], 0.5);
            glow(g, o.x, o.y, o.r * 0.8, '#ffffff', 0.9);
        },
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.75, '#0a0610', 0.5 * o.fade);
            g.save();
            g.translate(o.x, o.y);
            g.scale(1, 0.75);
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 6; i++) {
                g.strokeStyle = rgba(CHAOS[i % 4], 0.65 * o.fade);
                g.lineWidth = 3.5 - i * 0.3;
                g.beginPath();
                const base = o.t * 3 + i * TAU / 6;
                for (let s = 0; s <= 24; s++) {
                    const u = s / 24, ang = base + u * 5, rr = o.R * u;
                    if (s) g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); else g.moveTo(0, 0);
                }
                g.stroke();
            }
            g.restore();
            glow(g, o.x, o.y, o.R * 0.35, '#ffffff', 0.4 * o.fade);
        }
    });

    style('star_rain', {
        c: '#e8e0b0', trail: 12, hit: { colors: ['#ffffff', '#f2e6a0', '#a8c8ff'], kinds: [K.STAR], n: 14, ring: '#f8f0d0' },
        proj(g, p, o) {
            if (due(o.m, o.now, 35)) emit(o.x, o.y, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 0.6, 2, Math.random() < 0.5 ? '#f2e6a0' : '#a8c8ff', K.STAR);
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, o.r * 1.2, '#c8d8ff', 0.6);
            glow(g, o.x, o.y, o.r * 2.6, '#f2e6a0', 0.6);
            g.fillStyle = '#fffbe8';
            starPath(g, o.x, o.y, o.r * 1.5, 5, 0.45, o.now / 150);
            g.fill();
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R, '#a8c8ff', 0.18 * o.fade);
            for (let i = 0; i < 8; i++) {
                const cyc = o.t * 1.8 + hash(o.seed + i), k = cyc % 1, n = Math.floor(cyc);
                const ang = hash(o.seed + i * 3 + n * 17) * TAU, rr = Math.sqrt(hash(o.seed + i * 5 + n * 11)) * o.R * 0.9;
                const ex = o.x + Math.cos(ang) * rr, ey = o.y + Math.sin(ang) * rr * 0.8;
                const sx = ex + 90 * (1 - k), sy = ey - 240 * (1 - k);
                if (k < 0.85) {
                    g.strokeStyle = rgba('#c8d8ff', 0.6 * o.fade);
                    g.lineWidth = 2;
                    g.beginPath(); g.moveTo(sx + 30, sy - 80); g.lineTo(sx, sy); g.stroke();
                    g.fillStyle = rgba('#fffbe8', o.fade);
                    starPath(g, sx, sy, 6, 5, 0.45, k * 6);
                    g.fill();
                } else glow(g, ex, ey, 22 * (1 - (k - 0.85) / 0.15) + 6, '#f2e6a0', 0.8 * o.fade);
            }
        }
    });

    style('petal_storm', {
        c: '#e9a3b8', hit: { colors: ['#f6c8d6', '#e9a3b8', '#ffffff'], kinds: [K.PETAL], n: 14 },
        proj(g, p, o) {
            if (due(o.m, o.now, 50)) emit(o.x, o.y, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 0.9, 3, '#f2b8c8', K.PETAL, { drag: 1.5 });
            glow(g, o.x, o.y, o.r * 2.4, '#f2b8c8', 0.35);
            for (let i = 0; i < 6; i++) {
                const a = o.now / 120 + i * TAU / 6, rr = o.r * 1.2;
                g.save();
                g.translate(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr);
                g.rotate(a * 2);
                petalShape(g, o.r * 1.1, o.r * 0.45);
                g.fillStyle = rgba(i % 2 ? '#f6d0dc' : '#e090a8', 0.9);
                g.fill();
                g.restore();
            }
        },
        area(g, a, o) {
            for (let i = 0; i < 32; i++) {
                const rr = o.R * (0.25 + hash(o.seed + i) * 0.75), sp = 1.5 + hash(o.seed + i * 2) * 1.5;
                const ang = o.t * sp + hash(o.seed + i * 3) * TAU;
                g.save();
                g.translate(o.x + Math.cos(ang) * rr, o.y + Math.sin(ang) * rr * 0.75 - Math.sin(o.t * 3 + i) * 6);
                g.rotate(ang * 2 + i);
                petalShape(g, 8, 3.2);
                g.fillStyle = rgba(i % 3 ? '#efb0c4' : '#fbe4ec', 0.85 * o.fade);
                g.fill();
                g.restore();
            }
        }
    });

    function cloud(g, x, y, s, alpha) {
        for (let i = 0; i < 7; i++) blot(g, x + (hash(i) - 0.5) * s * 1.6, y + (hash(i * 3) - 0.5) * s * 0.5, s * (0.5 + hash(i * 5) * 0.4), s * 0.4, '#20262c', alpha);
        blot(g, x, y - s * 0.15, s, s * 0.45, '#5a646c', alpha * 0.5);
    }

    style('thunder_cloud', {
        c: '#b8c8ff', hit: STYLES.lightning.hit,
        proj(g, p, o) {
            cloud(g, o.x, o.y, o.r * 1.8, 0.9);
            if (hash(Math.floor(o.now / 70) + o.seed) < 0.35) boltStroke(g, o.x, o.y, o.x + (hash(o.now) - 0.5) * 20, o.y + o.r * 2.4, Math.floor(o.now / 70), '#9fb8ff', 1.6);
        },
        area(g, a, o) {
            const cy = o.y - o.R * 0.9;
            g.strokeStyle = rgba('#9fb0c0', 0.35 * o.fade);
            g.lineWidth = 1;
            for (let i = 0; i < 18; i++) {
                const k = (o.t * 2.5 + hash(o.seed + i)) % 1;
                const rx = o.x + (hash(o.seed + i * 3) - 0.5) * o.R * 1.6, ry = cy + k * o.R * 1.6;
                g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 3, ry + 10); g.stroke();
            }
            cloud(g, o.x + Math.sin(o.t) * 6, cy, o.R * 0.9, 0.85 * o.fade);
            const seed = Math.floor(o.now / 110) + o.seed;
            if (hash(seed) < 0.6) {
                const ang = hash(seed + 1) * TAU, rr = Math.sqrt(hash(seed + 2)) * o.R * 0.85;
                const px = o.x + Math.cos(ang) * rr, py = o.y + Math.sin(ang) * rr * 0.8;
                boltStroke(g, o.x + (hash(seed + 3) - 0.5) * o.R, cy, px, py, seed, '#9fb8ff', 2.2);
                glow(g, px, py, 24, '#d8e4ff', 0.6);
            }
        }
    });

    style('blood_slash', {
        c: '#b8323a', hit: { colors: ['#8a1a22', '#d8484a'], kinds: [K.DROP, K.INK], n: 14, grav: 320, splash: '#3a080c' },
        proj(g, p, o) {
            if (due(o.m, o.now, 40)) emit(o.x, o.y, (Math.random() - 0.5) * 40, 0, 0.6, 2.4, '#8a1a22', K.DROP, { grav: 260 });
            crescent(g, o.x, o.y, o.ang, o.r * 2.1, o.r * 1.5, 1.15, '#9a1a24', 1);
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.r * 2.4, '#c8323a', 0.35);
        },
        area(g, a, o) {
            blot(g, o.x, o.y + 4, o.R * 0.8, o.R * 0.55, '#3a080c', 0.5 * o.fade);
            for (let i = 0; i < 3; i++) {
                const k = clamp(o.t * 5 - i * 0.6, 0, 1);
                if (k <= 0) continue;
                const base = hash(o.seed + i) * TAU;
                brushArc(g, o.x + (hash(o.seed + i * 4) - 0.5) * o.R * 0.5, o.y, o.R * 0.7, base, base + 2.4 * k, o.R * 0.2, '#8a1a22', o.fade, '#f0a0a0');
            }
        }
    });

    style('shadow_claw', {
        c: '#6a3040', hit: { colors: ['#2a1418', '#a84858'], kinds: [K.INK, K.SPARK], n: 12, splash: '#1a080c' },
        proj(g, p, o) {
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            for (let i = -1; i <= 1; i++) {
                const grad = g.createLinearGradient(-o.r * 4, 0, o.r, 0);
                grad.addColorStop(0, rgba('#a84858', 0));
                grad.addColorStop(1, rgba('#f0c0c8', 0.95));
                g.strokeStyle = grad;
                g.lineWidth = o.r * 0.35;
                g.lineCap = 'round';
                g.beginPath();
                g.moveTo(-o.r * 4, i * o.r * 0.9 - i * 2);
                g.quadraticCurveTo(-o.r, i * o.r * 1.1, o.r, i * o.r * 0.6);
                g.stroke();
            }
            g.restore();
        },
        area(g, a, o) {
            const k = clamp(o.t * 6, 0, 1);
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang + 0.6);
            for (let i = -1; i <= 1; i++) {
                g.strokeStyle = rgba(INK, 0.85 * o.fade);
                g.lineWidth = o.R * 0.12;
                g.lineCap = 'round';
                g.beginPath();
                g.moveTo(-o.R, i * o.R * 0.3);
                g.quadraticCurveTo(0, i * o.R * 0.38, (-1 + 2 * k) * o.R, i * o.R * 0.22);
                g.stroke();
                g.strokeStyle = rgba('#d86070', 0.6 * o.fade);
                g.lineWidth = o.R * 0.03;
                g.stroke();
            }
            g.restore();
        }
    });

    style('lotus_shield', {
        c: '#e9a3b8', hit: STYLES.petal_storm.hit,
        proj(g, p, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.r * 2.8, '#f2b8c8', 0.45);
            g.globalCompositeOperation = 'source-over';
            lotus(g, o.x, o.y, o.r * 1.6, o.now / 160, 1);
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            const grad = g.createRadialGradient(o.x, o.y - o.R * 0.3, o.R * 0.2, o.x, o.y - o.R * 0.3, o.R * 1.05);
            grad.addColorStop(0, rgba('#fbe4ec', 0));
            grad.addColorStop(0.85, rgba('#f2b8c8', 0.18 * o.fade));
            grad.addColorStop(1, rgba('#ffffff', 0.4 * o.fade));
            g.fillStyle = grad;
            g.beginPath();
            g.arc(o.x, o.y - o.R * 0.3, o.R * 1.05, 0, TAU);
            g.fill();
            g.globalCompositeOperation = 'source-over';
            for (let i = 0; i < 10; i++) {
                const ang = i * TAU / 10 + o.t * 0.6;
                g.save();
                g.translate(o.x + Math.cos(ang) * o.R * 0.9, o.y + Math.sin(ang) * o.R * 0.65);
                g.rotate(ang);
                petalShape(g, o.R * 0.35, o.R * 0.13);
                g.fillStyle = rgba(i % 2 ? '#fbe4ec' : '#e9a3b8', 0.85 * o.fade);
                g.fill();
                g.restore();
            }
        }
    });

    style('flying_swords', {
        c: '#cfe0ea', trail: 8, hit: { colors: ['#ffffff', '#bfe0f0'], kinds: [K.SPARK], n: 12, ring: '#e0f4ff' },
        proj(g, p, o) {
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, o.r * 0.5, '#9fd0e0', 0.5);
            glow(g, o.x, o.y, o.r * 2.4, '#9fd0e0', 0.5);
            g.globalCompositeOperation = 'source-over';
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang);
            SP().swordShape(g, o.r * 5, o.r * 0.32, '#cfe0ea');
            g.restore();
        },
        area(g, a, o) {
            const n = a.count || a.params?.count || 4;
            for (let i = 0; i < n; i++) {
                const ang = o.t * 3.2 + i * TAU / n, rr = o.R * 0.75;
                const px = o.x + Math.cos(ang) * rr, py = o.y + Math.sin(ang) * rr * 0.75;
                g.globalCompositeOperation = 'lighter';
                g.strokeStyle = rgba('#9fd0e0', 0.35 * o.fade);
                g.lineWidth = 4;
                g.beginPath();
                g.ellipse(o.x, o.y, rr, rr * 0.75, 0, ang - 0.7, ang);
                g.stroke();
                glow(g, px, py, 18, '#9fd0e0', 0.5 * o.fade);
                g.globalCompositeOperation = 'source-over';
                g.save();
                g.translate(px, py);
                g.rotate(ang + Math.PI / 2);
                g.globalAlpha *= o.fade;
                SP().swordShape(g, 30, 2.2, '#cfe0ea');
                g.restore();
            }
        }
    });

    style('talisman', {
        c: '#e8d58a', hit: { colors: ['#e8d58a', '#c8402a', '#ffb070'], kinds: [K.EMBER, K.SHARD], n: 14, ring: '#ffe0a0' },
        proj(g, p, o) {
            if (due(o.m, o.now, 60)) emit(o.x, o.y, 0, -20, 0.6, 2, '#ffc070', K.EMBER);
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.r * 2.4, '#ffb060', 0.35);
            g.globalCompositeOperation = 'source-over';
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang + Math.PI / 2 + Math.sin(o.now / 70) * 0.25);
            g.scale(Math.cos(o.now / 110) * 0.3 + 0.8, 1);
            talismanShape(g, o.r * 1.4, o.r * 2.8, 1);
            g.restore();
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            runeCircle(g, o.x, o.y, o.R, o.t * 0.4, '#e8a050', 0.55 * o.fade, 6);
            g.globalCompositeOperation = 'source-over';
            for (let i = 0; i < 6; i++) {
                const ang = i * TAU / 6 + o.t * 0.4;
                g.save();
                g.translate(o.x + Math.cos(ang) * o.R * 0.82, o.y + Math.sin(ang) * o.R * 0.82 * 0.62 - 10 + Math.sin(o.now / 200 + i) * 3);
                g.rotate(Math.sin(o.now / 150 + i) * 0.15);
                talismanShape(g, 11, 22, o.fade);
                g.restore();
            }
        }
    });

    function dragonBody(g, pts, r, now, alpha) {
        for (let i = 0; i < pts.length; i++) {
            const k = (i + 1) / pts.length, q = pts[i];
            const s = r * (0.35 + 0.65 * k);
            const grad = g.createRadialGradient(q.x - s * 0.3, q.y - s * 0.3, 1, q.x, q.y, s);
            grad.addColorStop(0, rgba('#cfeee0', alpha));
            grad.addColorStop(1, rgba('#3f8a78', alpha * 0.9));
            g.fillStyle = grad;
            g.beginPath();
            g.arc(q.x, q.y, s, 0, TAU);
            g.fill();
            if (i % 2 === 0) {
                g.fillStyle = rgba('#f2d68a', alpha * 0.8);
                g.beginPath();
                g.arc(q.x, q.y - s * 0.8, s * 0.25, 0, TAU);
                g.fill();
            }
        }
    }

    function dragonHead(g, x, y, ang, r, now, alpha) {
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        g.globalAlpha *= alpha;
        const jaw = Math.sin(now / 90) * 0.15 + 0.2;
        g.fillStyle = '#4f9a86';
        g.strokeStyle = INK;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(-r * 0.6, -r * 0.7);
        g.quadraticCurveTo(r * 1.2, -r * 0.9, r * 2, -r * 0.2);
        g.lineTo(r * 0.6, -jaw * r);
        g.lineTo(r * 1.8, r * 0.3 + jaw * r);
        g.quadraticCurveTo(r * 0.8, r * 0.9, -r * 0.6, r * 0.7);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = '#f2d68a';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-r * 0.2, -r * 0.6); g.quadraticCurveTo(-r * 0.9, -r * 1.4, -r * 1.6, -r * 1.2);
        g.moveTo(-r * 0.2, r * 0.6); g.quadraticCurveTo(-r * 0.9, r * 1.4, -r * 1.6, r * 1.2);
        g.stroke();
        g.strokeStyle = rgba('#e8f4f0', 0.8);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(r * 1.6, -r * 0.2); g.quadraticCurveTo(r * 1.2, -r * 1.4 + Math.sin(now / 150) * 4, r * 0.2, -r * 1.6);
        g.moveTo(r * 1.6, r * 0.3); g.quadraticCurveTo(r * 1.2, r * 1.4 + Math.cos(now / 150) * 4, r * 0.2, r * 1.6);
        g.stroke();
        g.fillStyle = '#ffdc60';
        g.beginPath();
        g.arc(r * 0.8, -r * 0.45, r * 0.16, 0, TAU);
        g.fill();
        g.restore();
    }

    style('dragon_head', {
        c: '#6fb8a0', trail: 16, hit: { colors: ['#cfeee0', '#6fb8a0', '#f2d68a'], kinds: [K.GLOW, K.SPARK], n: 18, ring: '#cfeee0' },
        proj(g, p, o) {
            o = { ...o, r: o.r * grandOf(p.skill) };
            const pts = o.pts.map((q, i) => ({ x: q.x - Math.sin(o.ang) * Math.sin(i * 0.8 + o.now / 100) * o.r * 0.5, y: q.y + Math.cos(o.ang) * Math.sin(i * 0.8 + o.now / 100) * o.r * 0.5 }));
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.r * 3.5, '#6fb8a0', 0.4);
            g.globalCompositeOperation = 'source-over';
            dragonBody(g, pts, o.r * 0.9, o.now, 0.95);
            dragonHead(g, o.x, o.y, o.ang, o.r * 1.1, o.now, 1);
        },
        area(g, a, o) {
            const pts = [];
            const rr = o.R * 0.75;
            for (let i = 18; i >= 0; i--) {
                const ang = o.t * 3 - i * 0.16;
                pts.push({ x: o.x + Math.cos(ang) * rr, y: o.y + Math.sin(ang) * rr * 0.7 - Math.sin(ang * 2) * 10 });
            }
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R, '#6fb8a0', 0.2 * o.fade);
            g.globalCompositeOperation = 'source-over';
            dragonBody(g, pts.slice(0, -1), 11, o.now, o.fade);
            const head = pts[pts.length - 1], prev = pts[pts.length - 2];
            dragonHead(g, head.x, head.y, Math.atan2(head.y - prev.y, head.x - prev.x), 12, o.now, o.fade);
        },
        line(g, a, o) {
            const pts = [];
            const k = clamp(o.t * 3, 0, 1);
            for (let i = 0; i <= 20; i++) {
                const u = i / 20 * k;
                pts.push({ x: o.x + Math.cos(o.ang) * o.len * u - Math.sin(o.ang) * Math.sin(u * 12 + o.now / 90) * o.wid * 0.3, y: o.y + Math.sin(o.ang) * o.len * u + Math.cos(o.ang) * Math.sin(u * 12 + o.now / 90) * o.wid * 0.3 });
            }
            dragonBody(g, pts.slice(0, -1), o.wid * 0.35, o.now, o.fade);
            const h = pts[pts.length - 1];
            dragonHead(g, h.x, h.y, o.ang, o.wid * 0.45, o.now, o.fade);
        }
    });

    function wing(g, side, span, flap, alpha) {
        g.save();
        g.scale(side, 1);
        g.rotate(-flap);
        const grad = g.createLinearGradient(0, 0, span, -span * 0.5);
        grad.addColorStop(0, rgba('#fff0b0', alpha));
        grad.addColorStop(0.45, rgba('#f2904a', alpha * 0.85));
        grad.addColorStop(1, rgba('#b8321e', 0));
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(span * 0.4, -span * 0.75, span, -span * 0.55);
        for (let i = 0; i < 5; i++) {
            const u = 1 - i / 5;
            g.quadraticCurveTo(span * (u - 0.05), -span * 0.2 * u + span * 0.08, span * (u - 0.2), -span * 0.35 * u + span * 0.12);
        }
        g.closePath();
        g.fill();
        g.restore();
    }

    style('phoenix_wing', {
        c: '#f2904a', trail: 12, hit: STYLES.fireball.hit,
        proj(g, p, o) {
            if (due(o.m, o.now, 30)) emit(o.x - Math.cos(o.ang) * o.r, o.y - Math.sin(o.ang) * o.r, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, 0.6, o.r * 0.4, '#f2904a', K.EMBER);
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, o.r * 1.4, '#e8603a', 0.5);
            glow(g, o.x, o.y, o.r * 3.4, '#f2904a', 0.5);
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang + Math.PI / 2);
            const flap = Math.sin(o.now / 70) * 0.35;
            wing(g, 1, o.r * 2.6, flap, 1);
            wing(g, -1, o.r * 2.6, flap, 1);
            g.fillStyle = '#fff4d0';
            g.beginPath();
            g.ellipse(0, 0, o.r * 0.35, o.r * 0.9, 0, 0, TAU);
            g.fill();
            g.restore();
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R * 1.1, '#e8603a', 0.35 * o.fade);
            g.save();
            g.translate(o.x, o.y);
            const flap = Math.sin(o.t * 6) * 0.15;
            wing(g, 1, o.R * 1.15, flap, o.fade);
            wing(g, -1, o.R * 1.15, flap, o.fade);
            g.restore();
            g.strokeStyle = rgba('#f2904a', 0.6 * o.fade);
            g.lineWidth = 3;
            g.beginPath();
            g.ellipse(o.x, o.y, o.R, o.R * 0.75, 0, 0, TAU);
            g.stroke();
            if (due(o.m, o.now, 40)) emit(o.x + (Math.random() - 0.5) * o.R * 2, o.y + (Math.random() - 0.5) * o.R, 0, -80, 0.7, 3, '#ffb27a', K.EMBER, { drag: 0.5 });
        }
    });

    style('flame_pillar', {
        c: '#ef8a5a', hit: STYLES.fireball.hit,
        area(g, a, o) {
            blot(g, o.x, o.y, o.R, o.R * 0.7, '#1a0e0a', 0.4 * o.fade);
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y - o.R, o.R * 1.4, '#e8603a', 0.4 * o.fade);
            for (let i = 0; i < 9; i++) {
                const off = (hash(o.seed + i) - 0.5) * o.R * 1.2;
                const h = o.R * (1.8 + 0.6 * Math.sin(o.now / 80 + i * 2)) * o.fade;
                flame(g, o.x + off, o.y + Math.abs(off) * 0.2, h, o.R * 0.22, i % 2 ? '#e8603a' : '#f2a05a', i % 3 ? null : '#fff0c0');
            }
            if (due(o.m, o.now, 30)) emit(o.x + (Math.random() - 0.5) * o.R, o.y - Math.random() * o.R, 0, -200, 0.6, 3, '#ffd29a', K.EMBER, { drag: 0.3 });
        }
    });

    style('meteor', {
        c: '#ef8a5a', trail: 10, hit: { colors: ['#ffd29a', '#ef8a5a', '#6a5a44'], kinds: [K.EMBER, K.SHARD, K.SMOKE], n: 24, ring: '#ffb27a', splash: '#1a0e0a' },
        proj(g, p, o) {
            STYLES.fireball.proj(g, p, o);
            g.globalCompositeOperation = 'source-over';
            STYLES.rock_throw.proj(g, p, { ...o, r: o.r * 0.7 });
        },
        area(g, a, o) {
            const fall = 0.3;
            if (o.t < fall) {
                const k = o.t / fall;
                const mx = o.x + 160 * (1 - k), my = o.y - 360 * (1 - k);
                const m = { pts: [], emitAt: o.now, seed: o.seed };
                for (let i = 6; i > 0; i--) m.pts.push({ x: mx + 160 * i * 0.04, y: my - 360 * i * 0.04 });
                STYLES.meteor.proj(g, a, { x: mx, y: my, ang: Math.atan2(360, -160), r: o.R * 0.3, t: o.t, now: o.now, m, pts: m.pts, seed: o.seed });
                return;
            }
            const k = clamp((o.t - fall) / 0.6, 0, 1);
            blot(g, o.x, o.y, o.R * 1.1, o.R * 0.85, '#120a06', 0.6 * o.fade);
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R * (1.4 - k * 0.5), '#ef6a3a', (1 - k * 0.6) * o.fade);
            g.strokeStyle = rgba('#ffd29a', (1 - k) * 0.9);
            g.lineWidth = 8 * (1 - k) + 1;
            g.beginPath();
            g.ellipse(o.x, o.y, o.R * (0.5 + k), o.R * 0.75 * (0.5 + k), 0, 0, TAU);
            g.stroke();
        }
    });

    style('wind_blade', {
        c: '#d0e8d0', hit: { colors: ['#f0fff0', '#b8d8b8'], kinds: [K.SPARK, K.LEAF], n: 12 },
        proj(g, p, o) {
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.now / 40);
            for (let i = 0; i < 2; i++) {
                g.rotate(Math.PI);
                g.beginPath();
                g.arc(0, 0, o.r * 1.8, 0, 1.9);
                g.quadraticCurveTo(o.r * 0.4, o.r * 0.6, o.r * 1.8, 0);
                g.fillStyle = rgba('#e8f8e8', 0.75);
                g.fill();
            }
            g.restore();
            g.strokeStyle = rgba('#d0e8d0', 0.45);
            g.lineWidth = 1;
            for (let i = -1; i <= 1; i++) {
                const nx = -Math.sin(o.ang) * i * o.r, ny = Math.cos(o.ang) * i * o.r;
                g.beginPath();
                g.moveTo(o.x + nx - Math.cos(o.ang) * o.r * 2, o.y + ny - Math.sin(o.ang) * o.r * 2);
                g.lineTo(o.x + nx - Math.cos(o.ang) * o.r * 6, o.y + ny - Math.sin(o.ang) * o.r * 6);
                g.stroke();
            }
        },
        area(g, a, o) {
            for (let i = 0; i < 9; i++) {
                const u = i / 8, rr = o.R * (0.3 + u * 0.7), yy = o.y - u * o.R * 1.6;
                g.strokeStyle = rgba(i % 2 ? '#e8f8e8' : '#a8c8a8', (0.7 - u * 0.4) * o.fade);
                g.lineWidth = 2;
                g.beginPath();
                const base = o.t * 9 + i;
                g.ellipse(o.x + Math.sin(o.t * 3 + u * 2) * 8 * u, yy, rr, rr * 0.28, 0, base, base + 4.2);
                g.stroke();
            }
            if (due(o.m, o.now, 60)) emit(o.x + (Math.random() - 0.5) * o.R, o.y, (Math.random() - 0.5) * 80, -160, 0.8, 3, '#8a9a6a', K.LEAF);
        }
    });

    style('poison_mist', {
        c: '#9ac860', hit: { colors: ['#9ac860', '#4a6a2a'], kinds: [K.SMOKE, K.DROP], n: 12, splash: '#1a2a0e' },
        proj(g, p, o) {
            if (due(o.m, o.now, 50)) emit(o.x, o.y, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, 0.8, o.r, '#6a8a3a', K.SMOKE, { grow: 10 });
            blot(g, o.x, o.y, o.r * 2, o.r * 1.8, '#7aa040', 0.7);
            g.fillStyle = rgba('#d8f0a0', 0.8);
            g.beginPath();
            g.arc(o.x, o.y, o.r * 0.7, 0, TAU);
            g.fill();
        },
        area(g, a, o) {
            for (let i = 0; i < 9; i++) {
                const ang = hash(o.seed + i) * TAU + o.t * 0.3, rr = hash(o.seed + i * 3) * o.R * 0.7;
                blot(g, o.x + Math.cos(ang) * rr, o.y + Math.sin(ang) * rr * 0.75, o.R * 0.55, o.R * 0.4, i % 2 ? '#6a9a3a' : '#9ac860', 0.35 * o.fade);
            }
            for (let i = 0; i < 6; i++) {
                const k = (o.t * 1.2 + hash(o.seed + i * 5)) % 1;
                g.strokeStyle = rgba('#d8f0a0', (1 - k) * 0.7 * o.fade);
                g.lineWidth = 1;
                g.beginPath();
                g.arc(o.x + (hash(o.seed + i * 7) - 0.5) * o.R * 1.2, o.y + (hash(o.seed + i * 9) - 0.5) * o.R * 0.8 - k * 20, 2 + k * 4, 0, TAU);
                g.stroke();
            }
        }
    });

    style('spirit_fire', {
        c: '#8cc8f0', trail: 10, hit: { colors: ['#e8f6ff', '#8cc8f0', '#4a88c8'], kinds: [K.GLOW, K.EMBER], n: 14, ring: '#bfe3f7' },
        proj(g, p, o) {
            if (due(o.m, o.now, 35)) emit(o.x, o.y, (Math.random() - 0.5) * 30, -30, 0.5, o.r * 0.4, '#8cc8f0', K.EMBER);
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, o.r * 1.6, '#4a88c8', 0.4);
            glow(g, o.x, o.y, o.r * 3.4, '#5aa0e0', 0.55);
            g.save();
            g.translate(o.x, o.y);
            g.rotate(o.ang - Math.PI / 2 + Math.PI);
            const fl = Math.sin(o.now / 60) * 0.15;
            g.beginPath();
            g.moveTo(-o.r, 0);
            g.quadraticCurveTo(-o.r * (0.8 + fl), o.r * 1.6, 0, o.r * 2.6);
            g.quadraticCurveTo(o.r * (0.8 - fl), o.r * 1.6, o.r, 0);
            g.arc(0, 0, o.r, 0, Math.PI);
            g.fillStyle = rgba('#8cc8f0', 0.55);
            g.fill();
            g.restore();
            glow(g, o.x, o.y, o.r * 1.1, '#f0faff', 1);
            for (let i = 0; i < 2; i++) {
                const a = o.now / 110 + i * Math.PI;
                glow(g, o.x + Math.cos(a) * o.r * 1.8, o.y + Math.sin(a) * o.r * 1.8, 3, '#e8f6ff', 0.8);
            }
        },
        area(g, a, o) {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R, '#4a88c8', 0.2 * o.fade);
            for (let i = 0; i < 6; i++) {
                const ang = o.t * 1.6 + i * TAU / 6, px = o.x + Math.cos(ang) * o.R * 0.75, py = o.y + Math.sin(ang) * o.R * 0.55 - 12 + Math.sin(o.now / 200 + i) * 4;
                glow(g, px, py, 16, '#5aa0e0', 0.6 * o.fade);
                glow(g, px, py, 5, '#f0faff', o.fade);
            }
        }
    });

    /* Bầy linh thú: mỗi khung (quầng sáng, vệt bay, thân vỗ cánh) vẽ sẵn một lần, mỗi con chỉ còn một lần drawImage */
    const SWARM_FRAMES = 8;
    const swarmSprites = new Map();
    function swarmSprite(kind, color, streak, i, trail) {
        const key = kind + color + streak + i + (trail ? 't' : '');
        let c = swarmSprites.get(key);
        if (c) return c;
        c = document.createElement('canvas');
        c.width = 128; c.height = 64;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(88, 32, 0, 88, 32, 30);
        grad.addColorStop(0, rgba(color, 0.55));
        grad.addColorStop(0.35, rgba(color, 0.22));
        grad.addColorStop(1, rgba(color, 0));
        g.fillStyle = grad;
        g.fillRect(56, 0, 64, 64);
        if (trail) {
            g.lineCap = 'round';
            for (let j = -1; j <= 1; j++) {
                const gr = g.createLinearGradient(76, 0, 20, 0);
                gr.addColorStop(0, rgba(streak, 0.6));
                gr.addColorStop(1, rgba(streak, 0));
                g.strokeStyle = gr;
                g.lineWidth = j ? 1.2 : 1.8;
                g.beginPath();
                g.moveTo(76, 32 + j * 6);
                g.quadraticCurveTo(52, 32 + j * 6 + Math.sin(i / SWARM_FRAMES * TAU + j) * 3, j ? 34 : 22, 32 + j * 7);
                g.stroke();
            }
        }
        const flap = kind === 'fox' ? 0.92 + Math.sin(i / SWARM_FRAMES * TAU) * 0.08 : 0.55 + Math.abs(Math.sin(i / SWARM_FRAMES * Math.PI)) * 0.45;
        g.save();
        g.translate(88, 32);
        g.scale(0.62, 0.62 * flap);
        g.drawImage(silhouette(kind, color), -36, -20);
        g.restore();
        g.globalCompositeOperation = 'lighter';
        const core = g.createRadialGradient(94, 31, 0, 94, 31, 6);
        core.addColorStop(0, 'rgba(255,255,255,.7)');
        core.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = core;
        g.fillRect(86, 23, 16, 16);
        swarmSprites.set(key, c);
        return c;
    }

    function drawSwarm(g, kind, color, streak, x, y, ang, scale, frame, trail, alpha = 1) {
        const c = swarmSprite(kind, color, streak, ((frame % SWARM_FRAMES) + SWARM_FRAMES) % SWARM_FRAMES, trail);
        const cs = Math.cos(ang) * scale, sn = Math.sin(ang) * scale;
        const prevA = g.globalAlpha;
        g.globalAlpha = prevA * alpha;
        g.save();
        g.transform(cs, sn, -sn, cs, x, y);
        g.drawImage(c, -88, -32);
        g.restore();
        g.globalAlpha = prevA;
    }

    function swarmProj(kind, color, streak, flapRate) {
        return (g, p, o) => {
            const s = o.r / 8;
            g.globalCompositeOperation = 'lighter';
            const rate = flapRate || 90;
            drawSwarm(g, kind, color, streak, o.x, o.y, o.ang, s, Math.floor(o.now / rate * SWARM_FRAMES / 3 + o.seed * 7), true);
        };
    }

    function swarmArea(kind, color, count, height) {
        return (g, a, o) => {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R, color, 0.12 * o.fade);
            for (let i = 0; i < count; i++) {
                const dirn = i % 2 ? 1 : -1, sp = 1.6 + hash(o.seed + i) * 1.2;
                const ang = o.t * sp * dirn + hash(o.seed + i * 3) * TAU, rr = o.R * (0.4 + hash(o.seed + i * 5) * 0.55);
                const px = o.x + Math.cos(ang) * rr, py = o.y + Math.sin(ang) * rr * 0.7 - height;
                const head = ang + dirn * Math.PI / 2;
                if (height) blot(g, px, py + height, 7, 3, '#000000', 0.25 * o.fade);
                drawSwarm(g, kind, color, color, px, py, Math.atan2(Math.sin(head) * 0.7, Math.cos(head)), 0.8, Math.floor(o.now / 40) + i * 3, false, o.fade);
            }
        };
    }

    style('fox_swarm', { c: '#f2a84a', hit: { colors: ['#ffd88a', '#f2a84a'], kinds: [K.EMBER, K.SPARK], n: 10, ring: '#ffd88a' }, proj: swarmProj('fox', '#f2a84a', '#ffd88a', 0), area: swarmArea('fox', '#f2a84a', 9, 0) });
    style('ink_crow', { c: '#2a2e34', hit: { colors: [INK, '#5a6068'], kinds: [K.INK, K.PETAL], n: 10, splash: INK }, proj: swarmProj('crow', '#9aa4ae', '#c8d0d8', 60), area: swarmArea('crow', '#8a949e', 8, 26) });
    style('spirit_butterfly', { c: '#a8e0f0', hit: { colors: ['#e8faff', '#a8e0f0'], kinds: [K.GLOW, K.STAR], n: 10 }, proj: swarmProj('butterfly', '#a8e0f0', '#e8faff', 45), area: swarmArea('butterfly', '#a8e0f0', 10, 14) });

    style('ink_brush', {
        c: '#3a4248', trail: 12, hit: { colors: [INK, '#3a4248'], kinds: [K.INK, K.DROP], n: 14, splash: INK },
        proj(g, p, o) {
            const pts = o.pts;
            if (pts.length > 1) {
                g.lineCap = 'round';
                for (let i = 1; i < pts.length; i++) {
                    const u = i / pts.length;
                    g.strokeStyle = rgba(INK, 0.75 * u);
                    g.lineWidth = o.r * 1.6 * u;
                    g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke();
                    g.strokeStyle = rgba('#e8e4d8', 0.25 * u);
                    g.lineWidth = 0.8;
                    g.beginPath(); g.moveTo(pts[i - 1].x + 2, pts[i - 1].y + 2); g.lineTo(pts[i].x + 2, pts[i].y + 2); g.stroke();
                }
            }
            if (due(o.m, o.now, 60)) emit(o.x, o.y, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 0.6, 2, INK, K.DROP, { grav: 120 });
            blot(g, o.x, o.y, o.r * 1.6, o.r * 1.4, INK, 1);
            glow(g, o.x, o.y, o.r * 2.4, '#e8e4d8', 0.15);
        },
        area(g, a, o) {
            const grow = clamp(o.t * 4, 0, 1);
            for (let i = 0; i < 10; i++) {
                const ang = hash(o.seed + i) * TAU, rr = hash(o.seed + i * 3) * o.R * 0.8 * grow;
                blot(g, o.x + Math.cos(ang) * rr, o.y + Math.sin(ang) * rr * 0.8, o.R * (0.25 + hash(o.seed + i * 7) * 0.3), o.R * 0.22, INK, 0.75 * o.fade);
            }
            blot(g, o.x, o.y, o.R * 0.7 * grow, o.R * 0.55 * grow, INK, 0.9 * o.fade);
        }
    });

    style('slash', {
        c: '#e8e4d8', hit: { colors: ['#f4efe2', '#bfb7a5'], kinds: [K.SPARK], n: 10 },
        area(g, a, o) {
            const k = clamp(o.t / 0.18, 0, 1);
            const spread = (a.arc || a.spread || 2.2) / 2;
            brushArc(g, o.x, o.y, o.R * 0.8, o.ang - spread, o.ang - spread + spread * 2 * k, o.R * 0.35, a.color || '#bfb7a5', o.fade, '#ffffff');
        }
    });

    style('telegraph', { c: '#ff4030', hit: {}, area() {} });

    const ease = t => t * t * (3 - 2 * t);
    /* ---------- chiêu lớn: hình vẽ sẵn (kiếm, phượng, thiên thạch, rìu khai thiên) ---------- */
    const grandSprites = new Map();
    const tierMemo = new Map();

    function grandOf(id) {
        if (!id) return 1;
        let v = tierMemo.get(id);
        if (v == null) {
            const def = typeof ACTION_SKILLS !== 'undefined' ? ACTION_SKILLS.find(d => d.id === id) : null;
            v = 1 + 0.22 * ((def && def.tier) || 0);
            tierMemo.set(id, v);
        }
        return v;
    }

    function spriteCanvas(key, w, h, draw) {
        let c = grandSprites.get(key);
        if (c) return c;
        c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.lineJoin = 'round'; g.lineCap = 'round';
        draw(g, w, h);
        grandSprites.set(key, c);
        return c;
    }

    /* Hệ gần màu nhất, để kiếm đổi quầng sáng theo chiêu */
    const KIEM_HE = new Map();
    function kiemHe(color) {
        if (!KIEM_HE.has(color)) { const n = parseInt(String(color).slice(1), 16) || 0, r = n >> 16, v = (n >> 8) & 255, b = n & 255, max = Math.max(r, v, b), min = Math.min(r, v, b); KIEM_HE.set(color, max - min < 46 ? 'Kim' : b === max ? 'Thủy' : v === max ? 'Mộc' : v > r * 0.68 ? 'Kim' : 'Hỏa'); }
        return KIEM_HE.get(color);
    }
    /* Phi kiếm: lưỡi, chắn, chuôi, tua; tâm ảnh ở giữa thân kiếm, mũi về +x */
    function swordSprite(color) {
        return spriteCanvas('sword' + color, 160, 40, (g) => {
            g.translate(80, 20);
            const halo = g.createLinearGradient(-60, 0, 66, 0);
            halo.addColorStop(0, rgba(color, 0)); halo.addColorStop(0.6, rgba(color, 0.35)); halo.addColorStop(1, rgba('#ffffff', 0.6));
            g.fillStyle = halo;
            g.beginPath(); g.ellipse(8, 0, 62, 13, 0, 0, TAU); g.fill();
            g.beginPath();
            g.moveTo(-14, -3); g.lineTo(52, -2.4); g.lineTo(64, 0); g.lineTo(52, 2.4); g.lineTo(-14, 3); g.closePath();
            const bl = g.createLinearGradient(0, -3, 0, 3);
            bl.addColorStop(0, '#ffffff'); bl.addColorStop(0.45, ActionSprites.mix(color, '#ffffff', 0.55)); bl.addColorStop(1, ActionSprites.mix(color, '#202830', 0.35));
            g.fillStyle = bl; g.fill();
            g.strokeStyle = rgba('#1a1714', 0.8); g.lineWidth = 1; g.stroke();
            g.strokeStyle = rgba('#ffffff', 0.8); g.lineWidth = 0.8; g.beginPath(); g.moveTo(-12, 0); g.lineTo(58, 0); g.stroke();
            g.fillStyle = '#d9b45a'; g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(-11, 0, -14, 8); g.lineTo(-18, 6); g.quadraticCurveTo(-16, 0, -18, -6); g.closePath(); g.fill();
            g.strokeStyle = rgba('#1a1714', 0.7); g.lineWidth = 0.8; g.stroke();
            g.fillStyle = '#3a2a1e'; g.fillRect(-32, -2.2, 14, 4.4);
            g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(-33, 0, 2.6, 0, TAU); g.fill();
            g.strokeStyle = '#b5332b'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-35, 0); g.quadraticCurveTo(-42, 4, -40, 10); g.stroke();
        });
    }

    function drawSword(g, color, x, y, ang, scale, alpha = 1) {
        /* Kiếm chung một dáng với tuyệt kỹ R (linhkhi.js): tâm ở giữa thân, mũi cách tâm 64 */
        const len = 112 * scale, el = kiemHe(color);
        LinhKhi.ve(g, 'kiem', el, x + Math.cos(ang) * 64 * scale, y + Math.sin(ang) * 64 * scale, ang, len, alpha, 1.15);
    }

    function phoenixSprite(frame) {
        return spriteCanvas('phx' + frame, 160, 160, (g) => {
            g.translate(80, 80);
            const flap = Math.sin(frame / 6 * TAU) * 0.35;
            const fire = (pts, c0, c1) => {
                g.beginPath(); pts.forEach((q, i) => i ? g.quadraticCurveTo(q[0], q[1], q[2], q[3]) : g.moveTo(q[0], q[1])); g.closePath();
                const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill();
            };
            const glowG = g.createRadialGradient(0, 0, 4, 0, 0, 70);
            glowG.addColorStop(0, 'rgba(255,220,140,0.6)'); glowG.addColorStop(1, 'rgba(255,120,40,0)');
            g.fillStyle = glowG; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.fill();
            for (const s of [-1, 1]) {
                g.save(); g.scale(1, s); g.rotate(-flap * s * 0.5);
                fire([[14, -2], [-4, -40, -30, -58], [-14, -40, -46, -44], [-26, -26, -56, -26], [-30, -12, -40, -6], [-10, -6, 14, -2]], 'rgba(255,240,180,0.95)', 'rgba(230,80,30,0.85)');
                g.strokeStyle = 'rgba(255,250,220,0.7)'; g.lineWidth = 1;
                for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(8, -3); g.quadraticCurveTo(-10 - i * 6, -20 - i * 4, -24 - i * 8, -40 + i * 9); g.stroke(); }
                g.restore();
            }
            fire([[-30, -3], [-50, -10, -70, -18], [-56, -4, -74, 2], [-56, 8, -70, 18], [-50, 8, -30, 3]], 'rgba(255,200,90,0.85)', 'rgba(200,50,30,0.8)');
            g.fillStyle = '#fff4d0'; g.beginPath(); g.ellipse(4, 0, 18, 6, 0, 0, TAU); g.fill();
            g.beginPath(); g.arc(22, 0, 6, 0, TAU); g.fill();
            g.fillStyle = '#d9a520'; g.beginPath(); g.moveTo(27, -2); g.lineTo(36, 0); g.lineTo(27, 2); g.closePath(); g.fill();
            g.strokeStyle = 'rgba(255,90,40,0.9)'; g.lineWidth = 1.6;
            for (const a of [-0.9, -0.6, -0.3]) { g.beginPath(); g.moveTo(20, -4); g.quadraticCurveTo(14, -14, 10 + a * 10, -18 + a * 4); g.stroke(); }
        });
    }

    function meteorSprite() {
        return spriteCanvas('meteor', 128, 128, (g) => {
            g.translate(64, 64);
            const corona = g.createRadialGradient(0, 0, 10, 0, 0, 62);
            corona.addColorStop(0, 'rgba(255,240,190,0.95)'); corona.addColorStop(0.35, 'rgba(255,150,60,0.7)'); corona.addColorStop(1, 'rgba(200,40,20,0)');
            g.fillStyle = corona; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill();
            g.beginPath();
            const n = 11;
            for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 24 + Math.sin(i * 2.7) * 5; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
            g.closePath();
            const rock = g.createRadialGradient(-8, -8, 2, 0, 0, 28);
            rock.addColorStop(0, '#ffd9a0'); rock.addColorStop(0.4, '#8a4a2a'); rock.addColorStop(1, '#2a160e');
            g.fillStyle = rock; g.fill();
            g.strokeStyle = '#1a0e08'; g.lineWidth = 2; g.stroke();
            g.strokeStyle = 'rgba(255,200,90,0.9)'; g.lineWidth = 2.2;
            g.beginPath(); g.moveTo(-10, -4); g.lineTo(-2, 4); g.lineTo(8, -2); g.lineTo(14, 8); g.moveTo(-4, -14); g.lineTo(2, -6); g.stroke();
        });
    }

    function axeSprite(color) {
        return spriteCanvas('axe' + color, 320, 200, (g) => {
            g.translate(160, 100);
            const aura = g.createRadialGradient(40, 0, 10, 30, 0, 140);
            aura.addColorStop(0, rgba(color, 0.55)); aura.addColorStop(1, rgba(color, 0));
            g.fillStyle = aura; g.beginPath(); g.ellipse(30, 0, 140, 90, 0, 0, TAU); g.fill();
            g.fillStyle = '#2a1e14'; g.fillRect(-150, -6, 220, 12);
            g.strokeStyle = '#d9b45a'; g.lineWidth = 3;
            for (const x of [-120, -80, -40]) { g.beginPath(); g.moveTo(x, -7); g.lineTo(x, 7); g.stroke(); }
            g.beginPath();
            g.moveTo(40, -8); g.quadraticCurveTo(46, -70, 110, -86); g.quadraticCurveTo(92, -20, 118, 70); g.quadraticCurveTo(50, 64, 40, 8); g.closePath();
            const bl = g.createLinearGradient(40, -86, 120, 70);
            bl.addColorStop(0, '#fff6d8'); bl.addColorStop(0.35, ActionSprites.mix(color, '#ffffff', 0.5)); bl.addColorStop(1, ActionSprites.mix(color, '#05020a', 0.4));
            g.fillStyle = bl; g.fill();
            g.strokeStyle = '#1a1220'; g.lineWidth = 3; g.stroke();
            g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
            g.beginPath(); g.moveTo(108, -80); g.quadraticCurveTo(92, -20, 114, 64); g.stroke();
            g.strokeStyle = rgba('#ffd479', 0.9); g.lineWidth = 2;
            g.beginPath(); g.arc(66, -6, 14, 0, TAU); g.stroke();
            g.beginPath(); g.moveTo(56, -6); g.lineTo(76, -6); g.moveTo(66, -16); g.lineTo(66, 4); g.stroke();
        });
    }

    style('flying_swords', {
        c: '#e8e0c8', trail: 14, hit: { colors: ['#ffffff', '#ffe8a8', '#bfe0f0'], kinds: [K.SPARK, K.STAR], n: 16, ring: '#fff4d8' },
        proj(g, p, o) {
            const big = grandOf(p.skill);
            const s = (o.r / 12) * 0.62 * big;
            const col = elementColor(p.element, '#e8e0c8');
            g.globalCompositeOperation = 'lighter';
            const pts = o.pts;
            if (pts.length > 1) {
                for (let i = 1; i < pts.length; i++) {
                    const u = i / pts.length;
                    g.strokeStyle = rgba(col, 0.55 * u);
                    g.lineWidth = 7 * s * u;
                    g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke();
                }
                g.strokeStyle = rgba('#ffffff', 0.6);
                g.lineWidth = 1.4 * s;
                g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.lineTo(o.x, o.y); g.stroke();
                for (const k of [0.35, 0.65]) { const q = pts[Math.floor(pts.length * k)]; if (q) drawSword(g, col, q.x, q.y, o.ang, s, 0.22 + k * 0.2); }
            }
            glow(g, o.x, o.y, 22 * s * 2, col, 0.4);
            drawSword(g, col, o.x, o.y, o.ang, s, 1);
        },
        area(g, a, o) {
            const col = elementColor(a.element, '#e8e0c8');
            const n = a.count || a.params?.count || a.params?.blades || 0;
            const big = grandOf(a.skill);
            if (n) {
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < n; i++) {
                    const ang = o.t * 3.2 + i * TAU / n, rr = o.R * 0.75;
                    const px = o.x + Math.cos(ang) * rr, py = o.y + Math.sin(ang) * rr * 0.75;
                    g.strokeStyle = rgba(col, 0.35 * o.fade); g.lineWidth = 5;
                    g.beginPath(); g.ellipse(o.x, o.y, rr, rr * 0.75, 0, ang - 0.8, ang); g.stroke();
                    drawSword(g, col, px, py, ang + Math.PI / 2, 0.45 * big, o.fade);
                }
                return;
            }
            const fall = 0.22;
            const s = Math.max(0.5, o.R / 45) * 0.75 * big;
            g.globalCompositeOperation = 'lighter';
            if (o.t < fall) {
                const k = ease(o.t / fall);
                const y = o.y - 260 * (1 - k);
                const tr = g.createLinearGradient(o.x, y - 140, o.x, y);
                tr.addColorStop(0, rgba(col, 0)); tr.addColorStop(1, rgba(col, 0.7));
                g.fillStyle = tr; g.fillRect(o.x - 6 * s, y - 140, 12 * s, 140);
                drawSword(g, col, o.x, y - 30 * s, Math.PI / 2, s * 1.2, 1);
                return;
            }
            const k = clamp((o.t - fall) / 0.6, 0, 1);
            g.strokeStyle = rgba('#fff4d8', (1 - k) * 0.9 * o.fade); g.lineWidth = 6 * (1 - k) + 1;
            g.beginPath(); g.ellipse(o.x, o.y, o.R * (0.3 + k), o.R * 0.75 * (0.3 + k), 0, 0, TAU); g.stroke();
            glow(g, o.x, o.y, o.R * (1.2 - k * 0.4), col, (1 - k) * 0.7 * o.fade);
            g.globalCompositeOperation = 'source-over';
            for (let i = 0; i < 4; i++) { const a2 = hash(o.seed + i) * TAU; g.strokeStyle = rgba('#14181b', 0.5 * o.fade); g.lineWidth = 1.4; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + Math.cos(a2) * o.R * 0.7, o.y + Math.sin(a2) * o.R * 0.5); g.stroke(); }
            g.globalCompositeOperation = 'lighter';
            drawSword(g, col, o.x, o.y - 26 * s, Math.PI / 2, s * 1.2, o.fade * (1 - k * 0.5));
        }
    });

    style('phoenix_wing', {
        c: '#f2904a', trail: 14, hit: { colors: ['#fff0c8', '#f2904a', '#e8603a'], kinds: [K.EMBER, K.GLOW], n: 18, ring: '#ffb27a' },
        proj(g, p, o) {
            const s = (o.r / 16) * 0.55 * grandOf(p.skill);
            if (due(o.m, o.now, 25)) emit(o.x - Math.cos(o.ang) * o.r, o.y - Math.sin(o.ang) * o.r, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 0.7, 3, '#ffb27a', K.EMBER);
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, 16 * s, '#e8603a', 0.55);
            const c = phoenixSprite(Math.floor(o.now / 55 + o.seed) % 6);
            g.save(); g.translate(o.x, o.y); g.rotate(o.ang); g.scale(s, s); g.drawImage(c, -80, -80); g.restore();
        },
        area: STYLES.phoenix_wing ? STYLES.phoenix_wing.area : undefined
    });

    style('meteor', {
        c: '#ef8a5a', trail: 12, hit: { colors: ['#ffd29a', '#ef8a5a', '#6a5a44'], kinds: [K.EMBER, K.SHARD, K.SMOKE], n: 30, ring: '#ffb27a', splash: '#1a0e0a' },
        proj(g, p, o) {
            const s = (o.r / 16) * 0.6 * grandOf(p.skill);
            g.globalCompositeOperation = 'lighter';
            ribbon(g, o.pts, 26 * s, '#ef6a3a', 0.6);
            ribbon(g, o.pts, 10 * s, '#fff0c8', 0.6);
            g.save(); g.translate(o.x, o.y); g.rotate(o.now / 300); g.scale(s, s); g.drawImage(meteorSprite(), -64, -64); g.restore();
        },
        area(g, a, o) {
            const big = grandOf(a.skill);
            const fall = 0.32;
            const s = Math.max(0.6, o.R / 60) * 0.9 * big;
            if (o.t < fall) {
                const k = ease(o.t / fall);
                const mx = o.x + 200 * (1 - k), my = o.y - 420 * (1 - k);
                g.globalCompositeOperation = 'lighter';
                const tr = g.createLinearGradient(mx + 200, my - 420, mx, my);
                tr.addColorStop(0, 'rgba(255,120,40,0)'); tr.addColorStop(1, 'rgba(255,200,120,0.75)');
                g.strokeStyle = tr; g.lineWidth = 34 * s; g.lineCap = 'round';
                g.beginPath(); g.moveTo(mx + 120, my - 250); g.lineTo(mx, my); g.stroke();
                g.save(); g.translate(mx, my); g.rotate(o.now / 200); g.scale(s, s); g.drawImage(meteorSprite(), -64, -64); g.restore();
                g.globalCompositeOperation = 'source-over';
                blot(g, o.x, o.y, o.R * k, o.R * 0.6 * k, '#000000', 0.25 * k);
                return;
            }
            if (!o.m.boom) { o.m.boom = true; shake(Math.min(16, 6 * big)); burst(o.x, o.y, 22, { colors: ['#ffd29a', '#ef8a5a', '#6a5a44'], kinds: [K.EMBER, K.SHARD], speed: o.R * 5, life: 0.8, size: 3.5, drag: 2.5 }); }
            const k = clamp((o.t - fall) / 0.7, 0, 1);
            blot(g, o.x, o.y, o.R * 1.15, o.R * 0.85, '#120a06', 0.65 * o.fade);
            g.strokeStyle = rgba('#2a160e', 0.7 * o.fade); g.lineWidth = 2;
            for (let i = 0; i < 7; i++) { const a2 = hash(o.seed + i) * TAU; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + Math.cos(a2) * o.R * 1.1, o.y + Math.sin(a2) * o.R * 0.8); g.stroke(); }
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R * (1.6 - k * 0.6), '#ef6a3a', (1 - k * 0.6) * o.fade);
            glow(g, o.x, o.y, o.R * 0.6, '#fff0c8', (1 - k) * o.fade);
            for (let r = 0; r < 2; r++) {
                const kk = clamp(k * 1.4 - r * 0.25, 0, 1);
                g.strokeStyle = rgba('#ffd29a', (1 - kk) * 0.9); g.lineWidth = 9 * (1 - kk) + 1;
                g.beginPath(); g.ellipse(o.x, o.y, o.R * (0.4 + kk * 1.1), o.R * 0.75 * (0.4 + kk * 1.1), 0, 0, TAU); g.stroke();
            }
        }
    });

    /* Rìu khai thiên: bóng rìu vàng khổng lồ bổ dọc theo tia, để lại vết nứt hư không */
    STYLES.void_rift.line = (g, a, o) => {
        const big = grandOf(a.skill);
        const k = clamp(o.t / 0.28, 0, 1), f = o.fade;
        g.save();
        g.translate(o.x, o.y);
        g.rotate(o.ang);
        g.fillStyle = 'rgba(4,2,10,0.9)';
        g.beginPath();
        g.moveTo(0, 0);
        for (let x = 0; x <= o.len * k; x += 18) g.lineTo(x, (hash(o.seed + x) - 0.5) * o.wid * 0.5 - o.wid * 0.12);
        for (let x = o.len * k; x >= 0; x -= 18) g.lineTo(x, (hash(o.seed + x + 7) - 0.5) * o.wid * 0.5 + o.wid * 0.12);
        g.closePath();
        g.globalAlpha *= f;
        g.fill();
        g.strokeStyle = rgba('#d6bfff', 0.9); g.lineWidth = 2; g.stroke();
        g.globalCompositeOperation = 'lighter';
        const haze = g.createLinearGradient(0, -o.wid, 0, o.wid);
        haze.addColorStop(0, 'rgba(179,136,255,0)'); haze.addColorStop(0.5, 'rgba(255,230,160,0.4)'); haze.addColorStop(1, 'rgba(179,136,255,0)');
        g.fillStyle = haze; g.fillRect(0, -o.wid, o.len * k, o.wid * 2);
        const sw = 1 - Math.abs(k * 2 - 1);
        const ax = o.len * k;
        g.save();
        g.translate(ax, -o.wid * 0.4);
        g.rotate(-1.2 + k * 1.6);
        const s = 0.55 * big * (o.wid / 64);
        g.scale(s, s);
        g.globalAlpha *= 0.4 + 0.6 * sw + 0.3;
        g.drawImage(axeSprite('#ffd479'), -200, -100);
        g.restore();
        g.restore();
        if (!o.m.boom && k >= 1) { o.m.boom = true; shake(12); flash('#fff4d8', 0.35, 0.18); }
    };

    function drawSwordHalo(g, s, now) {
        const t = (now - s.t0) / 1000;
        const k = clamp(t / 0.35, 0, 1);
        const left = s.dur - t;
        const fadeOut = clamp(left / 0.25, 0, 1);
        const x = s.follow ? s.follow.x : s.x, y = s.follow ? s.follow.y : s.y;
        const cy = y - 100, R = 72 * (s.grand || 1);
        const n = s.n;
        g.globalCompositeOperation = 'lighter';
        runeCircle(g, x, cy, R * 0.55 * k, t * 0.8, s.color, 0.5 * k * fadeOut, 8);
        glow(g, x, cy, R * 1.2, s.color, 0.25 * k * fadeOut);
        for (let i = 0; i < n; i++) {
            const a = t * 0.9 + i * TAU / n;
            const r = R * (0.6 + 0.4 * k);
            const px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.42;
            const back = Math.sin(a) < 0;
            drawSword(g, s.color, px, py, a + Math.PI, 0.5 * (back ? 0.85 : 1), k * fadeOut * (back ? 0.65 : 1));
        }
    }

    /* ---------- chiêu đa hệ, hợp chiêu, thánh bảo, khắc chế ---------- */
    function elementList(o) {
        const raw = o && Array.isArray(o.elements) && o.elements.length ? o.elements : (o && o.element ? [o.element] : []);
        const out = [];
        raw.forEach(e => { const k = elementOf(e); if (k && !out.includes(k)) out.push(k); });
        return out;
    }

    function mixColor(els, fallback = '#e8e4d8') {
        if (!els.length) return fallback;
        if (els.length === 1) return ELEMENT_COLORS[els[0]];
        const s = [0, 0, 0];
        els.forEach(e => { const n = parseInt(ELEMENT_COLORS[e].slice(1), 16); s[0] += n >> 16 & 255; s[1] += n >> 8 & 255; s[2] += n & 255; });
        return '#' + s.map(v => Math.round(v / els.length).toString(16).padStart(2, '0')).join('');
    }

    /* Chiêu nhiều hệ: quầng màu pha trộn và các viên linh khí từng hệ xoay quanh */
    function elementHalo(g, x, y, r, els, now, alpha = 1) {
        if (els.length < 2 || alpha <= 0) return;
        g.save();
        g.globalCompositeOperation = 'lighter';
        glow(g, x, y, r * 2.2, mixColor(els), 0.2 * alpha);
        const n = els.length, rot = now / 260;
        els.forEach((e, i) => {
            const a = rot + i * TAU / n;
            const px = x + Math.cos(a) * r * 1.5, py = y + Math.sin(a) * r * 1.05;
            glow(g, px, py, r * 0.75, ELEMENT_COLORS[e], 0.6 * alpha);
            g.fillStyle = rgba('#ffffff', 0.75 * alpha);
            g.beginPath(); g.arc(px, py, Math.max(1.4, r * 0.14), 0, TAU); g.fill();
        });
        g.restore();
    }

    /* Vòng đất chia cung theo từng hệ của vùng chiêu */
    function elementRing(g, x, y, R, els, now, alpha) {
        if (els.length < 2 || alpha <= 0) return;
        g.save();
        g.translate(x, y);
        g.scale(1, 0.62);
        g.globalCompositeOperation = 'lighter';
        g.lineWidth = 3;
        const n = els.length, rot = now / 900, gap = 0.12;
        els.forEach((e, i) => {
            g.strokeStyle = rgba(ELEMENT_COLORS[e], 0.7 * alpha);
            g.beginPath(); g.arc(0, 0, R * 1.02, rot + i * TAU / n + gap, rot + (i + 1) * TAU / n - gap); g.stroke();
        });
        g.restore();
    }

    /* Hợp chiêu: kiểu chiêu thứ hai vẽ chồng mờ lên kiểu chính */
    function overlayFx2(g, obj, draw) {
        const st2 = obj.fx2 && obj.fx2 !== obj.fx ? STYLES[obj.fx2] : null;
        if (!st2) return;
        g.save();
        g.globalAlpha *= 0.55;
        try { draw(st2); } catch (err) { /* kiểu phụ không hợp hình dạng thì bỏ qua */ }
        g.restore();
    }

    function drawTaiji(g, x, y, R, rot, alpha) {
        g.save();
        g.translate(x, y);
        g.scale(1, 0.62);
        g.rotate(rot);
        const r = R * 0.42;
        g.fillStyle = rgba('#f4efe2', 0.5 * alpha);
        g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); g.fill();
        g.fillStyle = rgba(INK, 0.55 * alpha);
        g.beginPath(); g.arc(0, 0, r, Math.PI / 2, -Math.PI / 2); g.arc(0, -r / 2, r / 2, -Math.PI / 2, Math.PI / 2, true); g.arc(0, r / 2, r / 2, -Math.PI / 2, Math.PI / 2); g.fill();
        g.fillStyle = rgba(INK, 0.6 * alpha); g.beginPath(); g.arc(0, -r / 2, r * 0.12, 0, TAU); g.fill();
        g.fillStyle = rgba('#f4efe2', 0.6 * alpha); g.beginPath(); g.arc(0, r / 2, r * 0.12, 0, TAU); g.fill();
        g.strokeStyle = rgba('#f2d68a', 0.55 * alpha);
        g.lineWidth = 2;
        g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
        /* bát quái: tám quẻ ba vạch quanh đồ */
        for (let i = 0; i < 8; i++) {
            g.save();
            g.rotate(i * TAU / 8);
            for (let j = 0; j < 3; j++) {
                const yy = -R * (0.7 + j * 0.07), broken = (i >> j) & 1, w = R * 0.16;
                g.fillStyle = rgba('#f2d68a', 0.55 * alpha);
                if (broken) { g.fillRect(-w / 2, yy, w * 0.42, 3); g.fillRect(w * 0.08, yy, w * 0.42, 3); }
                else g.fillRect(-w / 2, yy, w, 3);
            }
            g.restore();
        }
        g.strokeStyle = rgba('#dc9cc4', 0.35 * alpha);
        g.beginPath(); g.arc(0, 0, R * 0.96, 0, TAU); g.stroke();
        g.restore();
    }

    function drawRelicArea(g, a, o) {
        const al = o.fade;
        if (al <= 0) return;
        const now = o.now;
        g.save();
        if (a.relic === 'taiji') {
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, o.R * 0.9, '#dc9cc4', 0.12 * al);
            g.globalCompositeOperation = 'source-over';
            drawTaiji(g, o.x, o.y, o.R, now / 1400, al);
        } else if (a.relic === 'tru_tien') {
            /* Tru Tiên kiếm trận: hình vuông sát khí, phù văn đỏ, mạch nối bốn kiếm */
            g.translate(o.x, o.y);
            g.scale(1, 0.62);
            g.globalCompositeOperation = 'lighter';
            const s = o.R * 0.72, pulse = 0.6 + 0.4 * Math.sin(now / 120);
            g.strokeStyle = rgba('#e8402e', 0.6 * al * pulse);
            g.lineWidth = 3;
            g.strokeRect(-s, -s, s * 2, s * 2);
            g.strokeStyle = rgba('#f2d68a', 0.45 * al);
            g.lineWidth = 1.4;
            g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(s, -s); g.lineTo(-s, s); g.stroke();
            g.beginPath(); g.arc(0, 0, s * 0.55, 0, TAU); g.stroke();
            glow(g, 0, 0, o.R, '#e8402e', 0.14 * al);
            for (let i = 0; i < 12; i++) {
                const ang = i * TAU / 12 + now / 1600;
                g.fillStyle = rgba('#ffb08a', 0.5 * al);
                g.fillRect(Math.cos(ang) * s * 0.8 - 2, Math.sin(ang) * s * 0.8 - 5, 4, 10);
            }
        } else if (a.relic === 'tru_tien_sword') {
            /* thanh kiếm cắm thẳng ở góc trận */
            g.globalCompositeOperation = 'lighter';
            glow(g, o.x, o.y, 46, '#e8402e', 0.3 * al);
            g.globalCompositeOperation = 'source-over';
            const bob = Math.sin(now / 300 + o.seed) * 3;
            drawSword(g, '#f2c0a8', o.x, o.y - 40 + bob, Math.PI / 2, 0.75, al);
        } else if (a.relic === 'tiep_dan') {
            /* Tiếp Dẫn bảo tràng: cột kim quang, cờ phướn rủ xuống, sen vàng nở dưới chân */
            g.globalCompositeOperation = 'lighter';
            const H = 150 * (1 - Math.pow(1 - Math.min(1, o.t / 0.2), 2));
            const grd = g.createLinearGradient(o.x, o.y - H, o.x, o.y);
            grd.addColorStop(0, rgba('#f6d77a', 0));
            grd.addColorStop(1, rgba('#f6d77a', 0.55 * al));
            g.fillStyle = grd;
            g.fillRect(o.x - o.R * 0.35, o.y - H, o.R * 0.7, H);
            glow(g, o.x, o.y, o.R * 1.1, '#f6d77a', 0.25 * al);
            g.globalCompositeOperation = 'source-over';
            g.fillStyle = rgba('#c8402e', 0.75 * al);
            g.fillRect(o.x - 9, o.y - H, 18, H * 0.55);
            g.strokeStyle = rgba('#f2d68a', 0.9 * al); g.lineWidth = 1.4;
            g.strokeRect(o.x - 9, o.y - H, 18, H * 0.55);
            lotus(g, o.x, o.y, o.R * 0.45, now / 2000, al);
        }
        g.restore();
    }

    /* Chiêu Yêu Phiến: yêu linh mực đen mắt lửa, sừng cong, đuôi khói */
    function drawYaoSpirit(g, a, o) {
        const al = Math.max(0.35, o.fade), now = o.now, bob = Math.sin(now / 240 + o.seed) * 4;
        const x = o.x, y = o.y - 34 + bob;
        g.save();
        g.globalCompositeOperation = 'lighter';
        glow(g, x, y, 40, '#8cc4e0', 0.25 * al);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = rgba('#1c2430', 0.82 * al);
        g.beginPath();
        g.moveTo(x - 15, y);
        g.bezierCurveTo(x - 18, y - 22, x + 18, y - 22, x + 15, y);
        g.bezierCurveTo(x + 14, y + 16, x + 6 + Math.sin(now / 160) * 6, y + 26, x, y + 34);
        g.bezierCurveTo(x - 6, y + 24, x - 14, y + 16, x - 15, y);
        g.fill();
        g.strokeStyle = rgba('#9cc98a', 0.8 * al);
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(x - 9, y - 14); g.quadraticCurveTo(x - 20, y - 26, x - 12, y - 32);
        g.moveTo(x + 9, y - 14); g.quadraticCurveTo(x + 20, y - 26, x + 12, y - 32);
        g.stroke();
        g.globalCompositeOperation = 'lighter';
        [-6, 6].forEach(dx => glow(g, x + dx, y - 6, 7, '#ef8a5a', 0.9 * al));
        g.fillStyle = rgba('#fff0c8', al);
        [-6, 6].forEach(dx => { g.beginPath(); g.arc(x + dx, y - 6, 1.8, 0, TAU); g.fill(); });
        g.restore();
    }

    /* Thất Bảo Diệu Thọ phong ấn: bùa đỏ dán trán, bảy điểm bảo quang xoay quanh đầu */
    function drawSilence(g, x, y, now) {
        g.save();
        g.translate(x, y);
        g.globalCompositeOperation = 'lighter';
        const cols = ['#eadcae', '#9cc98a', '#c4a571', '#f2d68a', '#8cc4e0', '#ef8a5a', '#dc9cc4'];
        for (let i = 0; i < 7; i++) {
            const a = now / 500 + i * TAU / 7;
            glow(g, Math.cos(a) * 20, Math.sin(a) * 7, 6, cols[i], 0.7);
        }
        g.globalCompositeOperation = 'source-over';
        g.rotate(Math.sin(now / 300) * 0.08);
        talismanShape(g, 13, 22, 0.95);
        g.restore();
    }

    /* Tia lửa khi hai chiêu khắc chế va nhau, màu theo hệ hai bên */
    function clashSpark(x, y, opts) {
        const els = elementList(opts);
        const cols = els.length ? els.map(e => ELEMENT_COLORS[e]) : ['#fff4d8'];
        const kind = opts.clash;
        cols.forEach((c, i) => addShape({ kind: 'ring', x, y, r: 4 + i * 4, r2: 40 + i * 12, color: c, dur: 0.32 + i * 0.05, width: 3 }));
        burst(x, y, 22, { colors: cols.concat('#ffffff'), kinds: [K.SPARK, K.STAR], speed: 360, life: 0.4, size: 2.8, drag: 3 });
        if (kind === 'khac') {
            for (let i = 0; i < 3; i++) {
                const a = Math.random() * TAU;
                addShape({ kind: 'bolt', x, y, pts: [{ x, y }, { x: x + Math.cos(a) * 54, y: y + Math.sin(a) * 54 }], color: cols[i % cols.length], dur: 0.2, width: 2.5, seed: Math.random() * 99 });
            }
        } else if (kind === 'same' || kind === 'tie') {
            addShape({ kind: 'ring', x, y, r: 10, r2: 70, color: '#ffffff', dur: 0.36, width: 2, flat: true });
            burst(x, y, 10, { colors: ['#8a8478'], kinds: [K.SMOKE], speed: 80, life: 0.6, size: 7, grow: 14, drag: 3 });
        } else if (kind === 'sinh') {
            addShape({ kind: 'rune', x, y, r: 40, color: mixColor(els, '#a8e090'), dur: 0.5 });
        }
    }

    /* ---------- vẽ chiêu ---------- */
    function styleFor(id, element) {
        return STYLES[id] || STYLES[ELEMENT_FX[elementOf(element)]] || STYLES.qi_bolt;
    }

    function drawProjectile(g, p, now) {
        const m = memoOf(projMemo, p, now);
        const st = styleFor(p.fx, p.element || p.owner?.elements);
        const last = m.pts[m.pts.length - 1];
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 3) {
            m.pts.push({ x: p.x, y: p.y });
            if (m.pts.length > st.trail) m.pts.shift();
        }
        g.save();
        try {
            const big = grandOf(p.skill);
            if (big >= 1.6) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p.x, p.y, (p.radius || 10) * 4 * big, elementColor(p.element, st.c), 0.28); g.restore(); }
            const pc = ctxOf(p, m, now);
            if (!m.muzzled) {
                m.muzzled = true;
                if (!p.swarm || Math.random() < 0.25) spawn('muzzle', p.x, p.y, { element: p.element, angle: pc.ang });
            }
            if (p.fused) fusedTrail(g, p, m, now);
            if (st.proj) st.proj(g, p, pc);
            else orbProj(st.c)(g, p, pc);
            overlayFx2(g, p, st2 => (st2.proj || orbProj(st2.c))(g, p, pc));
            elementHalo(g, p.x, p.y, p.radius || 10, elementList(p), now);
        } finally { g.restore(); }
    }

    function shapeOf(a) {
        const shape = a.shape || (a.length ? 'line' : a.arc || a.spread ? 'cone' : 'circle');
        return shape === 'beam' || shape === 'rect' ? 'line' : shape;
    }

    function drawTelegraph(g, t, progress, now, color = '#e8402e') {
        const shape = shapeOf(t);
        const pulse = 0.5 + 0.5 * Math.sin(now / 70);
        const k = clamp(progress, 0, 1);
        g.save();
        g.translate(t.x, t.y);
        g.fillStyle = rgba(color, 0.1 + pulse * 0.06);
        g.strokeStyle = rgba(color, 0.65);
        g.lineWidth = 2;
        g.setLineDash([10, 6]);
        g.lineDashOffset = -now / 30;
        const R = t.radius || t.r || 40;
        if (shape === 'line') {
            g.rotate(t.angle || 0);
            const len = t.length || R * 3, wid = t.width || R;
            g.fillRect(0, -wid / 2, len, wid);
            g.strokeRect(0, -wid / 2, len, wid);
            g.setLineDash([]);
            g.fillStyle = rgba(color, 0.28);
            g.fillRect(0, -wid / 2, len * k, wid);
        } else if (shape === 'cone') {
            const spread = (t.arc || t.spread || 1.2) / 2, ang = t.angle || 0;
            g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, ang - spread, ang + spread); g.closePath();
            g.fill(); g.stroke();
            g.setLineDash([]);
            g.fillStyle = rgba(color, 0.28);
            g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * k, ang - spread, ang + spread); g.closePath(); g.fill();
        } else {
            g.scale(1, 0.8);
            g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.stroke();
            g.setLineDash([]);
            g.fillStyle = rgba(color, 0.26);
            g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.fill();
            g.strokeStyle = rgba('#ffd0c0', 0.5 * pulse);
            g.lineWidth = 1;
            g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.stroke();
        }
        g.restore();
    }

    function drawArea(g, a, now) {
        const m = memoOf(areaMemo, a, now);
        const st = styleFor(a.fx, a.element || a.owner?.elements);
        const age = ageOf(a, m, now);
        const delay = a.delay || 0;
        const hostile = a.owner?.side === 'foe' || a.hostile;
        const R = a.radius || a.r || 40;
        g.save();
        try {
            if (age < delay || a.fx === 'telegraph') {
                drawTelegraph(g, a, delay ? age / delay : 1, now, hostile || a.fx === 'telegraph' ? '#e8402e' : st.c);
                return;
            }
            if (!m.landed) {
                m.landed = true;
                if (delay > 0 || a.burst) impact(a.fx, a.x, a.y, { radius: R, element: a.element, quiet: !a.burst && !delay });
            }
            const t = age - delay;
            const dur = a.duration > 0 ? a.duration : 0.45;
            const fade = clamp(t / 0.12, 0, 1) * clamp((dur - t) / 0.25, 0, 1);
            if (fade <= 0 && t > dur) return;
            const shape = shapeOf(a);
            const o = { x: a.x, y: a.y, R, t, k: clamp(t / dur, 0, 1), dur, fade, ang: a.angle || 0, seed: m.seed, now, m, len: a.length || R * 3, wid: a.width || R * 0.6 };
            if (shape === 'line') {
                o.x2 = a.x + Math.cos(o.ang) * o.len;
                o.y2 = a.y + Math.sin(o.ang) * o.len;
                if (a.channel) channelBeam(g, a, o, st);
                else if (st.line) st.line(g, a, o);
                else genericLine(g, a, o, st);
            } else if (shape === 'cone' && a.fx !== 'slash') {
                genericCone(g, a, o, st);
            } else {
                if (a.channel) channelRing(g, a, o, st);
                else if (grandOf(a.skill) >= 1.6) grandUnderlay(g, a, o, st);
                if (a.relic) drawRelicArea(g, a, o);
                if (a.relic !== 'tru_tien_sword') {
                    if (st.area) st.area(g, a, o);
                    else genericArea(g, a, o, st);
                    overlayFx2(g, a, st2 => (st2.area ? st2.area(g, a, o) : genericArea(g, a, o, st2)));
                }
                if (a.fused) fusedAreaRing(g, a, o);
                elementRing(g, a.x, a.y, R, elementList(a), now, o.fade);
                if (a.summon && a.icon === '👹') drawYaoSpirit(g, a, o);
            }
        } finally { g.restore(); }
    }

    /* Chiêu bậc cao: trận đồ lớn xoay dưới đất, cột sáng lúc giáng xuống, vòng mực loang */
    function grandUnderlay(g, a, o, st) {
        const big = grandOf(a.skill);
        const c = elementColor(a.element || a.owner?.elements, st.c || '#f4efe2');
        g.save();
        g.globalCompositeOperation = 'lighter';
        runeCircle(g, o.x, o.y, o.R * 1.18, o.now / 1600, c, 0.5 * o.fade, 8);
        runeCircle(g, o.x, o.y, o.R * 0.7, -o.now / 1100, c, 0.35 * o.fade, 6);
        if (o.t < 0.35) {
            const k = o.t / 0.35;
            const pg = g.createLinearGradient(o.x, o.y - 420, o.x, o.y);
            pg.addColorStop(0, rgba(c, 0)); pg.addColorStop(1, rgba('#ffffff', 0.55 * (1 - k)));
            g.fillStyle = pg;
            g.fillRect(o.x - o.R * 0.35 * big, o.y - 420, o.R * 0.7 * big, 420);
        }
        glow(g, o.x, o.y, o.R * 1.3, c, 0.18 * o.fade);
        g.restore();
        if (!o.m.grand) { o.m.grand = true; addShape({ kind: 'ring', x: o.x, y: o.y, r: o.R * 0.2, r2: o.R * 1.6, color: c, dur: 0.55, width: 6, flat: true }); shake(Math.min(10, 3 * big)); }
    }

    /* Chiêu giữ liên tục: tia sáng nhiều lớp chảy dọc hướng ngắm, họa tiết theo ngũ hành */
    function channelBeam(g, a, o, st) {
        const el = elementOf(a.element || a.owner?.elements);
        const c = elementColor(el, st.c || '#cfe6ff');
        const len = o.len, wid = Math.max(10, o.wid), t = o.t, f = o.fade;
        const flick = 0.85 + Math.sin(o.now / 45) * 0.08 + Math.sin(o.now / 17) * 0.05;
        g.save();
        g.translate(o.x, o.y);
        g.rotate(o.ang);
        g.globalCompositeOperation = 'lighter';
        const haze = g.createLinearGradient(0, -wid, 0, wid);
        haze.addColorStop(0, rgba(c, 0)); haze.addColorStop(0.5, rgba(c, 0.3 * f * flick)); haze.addColorStop(1, rgba(c, 0));
        g.fillStyle = haze;
        g.fillRect(0, -wid, len, wid * 2);
        g.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
            g.beginPath();
            for (let x = 0; x <= len; x += 10) {
                const y = Math.sin(x * 0.045 - t * 9 + k * 2.1) * wid * 0.32 * Math.min(1, x / 60);
                x ? g.lineTo(x, y) : g.moveTo(x, y);
            }
            g.strokeStyle = rgba(c, 0.32 * f);
            g.lineWidth = wid * (0.16 - k * 0.03);
            g.stroke();
        }
        const core = g.createLinearGradient(0, -wid * 0.18, 0, wid * 0.18);
        core.addColorStop(0, rgba('#ffffff', 0)); core.addColorStop(0.5, rgba('#ffffff', 0.85 * f * flick)); core.addColorStop(1, rgba('#ffffff', 0));
        g.fillStyle = core;
        g.beginPath(); g.moveTo(0, -wid * 0.08); g.lineTo(len, -wid * 0.18); g.lineTo(len, wid * 0.18); g.lineTo(0, wid * 0.08); g.closePath(); g.fill();
        const n = 7;
        for (let i = 0; i < n; i++) {
            const u = ((t * 1.3 + i / n) % 1) * len, w = wid * (0.5 + 0.2 * Math.sin(i * 3.1));
            g.save();
            g.translate(u, 0);
            if (el === 'Kim') { g.strokeStyle = rgba('#fff4d8', 0.7 * f); g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -w * 0.5); g.lineTo(4, 0); g.lineTo(-6, w * 0.5); g.stroke(); }
            else if (el === 'Hỏa') { flame(g, 0, w * 0.3, w * 0.9, w * 0.35, c, '#fff2c8'); }
            else if (el === 'Thủy') { g.strokeStyle = rgba('#e8f6ff', 0.55 * f); g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, w * 0.25, w * 0.6, 0, 0, TAU); g.stroke(); }
            else if (el === 'Mộc') { g.rotate(t * 6 + i); g.fillStyle = rgba('#c8f0b0', 0.6 * f); petalShape(g, w * 0.5, w * 0.18); g.fill(); }
            else if (el === 'Thổ') { g.fillStyle = rgba('#f0d8a0', 0.5 * f); g.beginPath(); g.arc(Math.sin(i * 7) * 4, Math.sin(i * 3 + t * 5) * w * 0.4, 2.2, 0, TAU); g.fill(); }
            else { g.strokeStyle = rgba('#ffd0f0', 0.5 * f); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, w * 0.45 * (0.6 + 0.4 * Math.sin(t * 6 + i)), 0, TAU); g.stroke(); }
            g.restore();
        }
        glow(g, 0, 0, wid * 1.5, c, 0.6 * f);
        glow(g, len, 0, wid * (1.6 + 0.3 * Math.sin(o.now / 60)), c, 0.55 * f);
        glow(g, len, 0, wid * 0.6, '#ffffff', 0.5 * f);
        g.restore();
        if (due(o.m, o.now, 45)) {
            const u = Math.random() * len, ca = Math.cos(o.ang), sa = Math.sin(o.ang);
            emit(o.x + ca * u, o.y + sa * u, -sa * (Math.random() - 0.5) * 120, ca * (Math.random() - 0.5) * 120, 0.5, 2, c, K.GLOW, { drag: 2 });
        }
    }

    function channelRing(g, a, o, st) {
        const el = elementOf(a.element || a.owner?.elements);
        const c = elementColor(el, st.c || '#cfe6ff');
        g.save();
        g.globalCompositeOperation = 'lighter';
        runeCircle(g, o.x, o.y, o.R * 0.92, o.now / 1400, c, 0.45 * o.fade, 6);
        g.strokeStyle = rgba(c, (0.3 + 0.12 * Math.sin(o.now / 160)) * o.fade);
        g.lineWidth = 2;
        g.beginPath(); g.ellipse(o.x, o.y, o.R, o.R * 0.8, 0, 0, TAU); g.stroke();
        glow(g, o.x, o.y, o.R * 0.7, c, 0.12 * o.fade);
        g.restore();
    }

    function genericArea(g, a, o, st) {
        blot(g, o.x, o.y, o.R, o.R * 0.8, st.c, 0.25 * o.fade);
        g.strokeStyle = rgba(st.c, 0.6 * o.fade);
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(o.x, o.y, o.R, o.R * 0.8, 0, 0, TAU);
        g.stroke();
        if (st.proj) {
            const m = { pts: [], emitAt: o.now + 1e9, seed: o.seed };
            for (let i = 0; i < 3; i++) {
                const ang = o.t * 2 + i * TAU / 3;
                st.proj(g, a, { x: o.x + Math.cos(ang) * o.R * 0.6, y: o.y + Math.sin(ang) * o.R * 0.48, ang: ang + Math.PI / 2, r: 7, t: o.t, now: o.now, m, pts: m.pts, seed: o.seed + i });
                g.globalCompositeOperation = 'source-over';
            }
        }
    }

    function genericLine(g, a, o, st) {
        g.save();
        g.translate(o.x, o.y);
        g.rotate(o.ang);
        const grad = g.createLinearGradient(0, -o.wid / 2, 0, o.wid / 2);
        grad.addColorStop(0, rgba(st.c, 0));
        grad.addColorStop(0.5, rgba(st.c, 0.7 * o.fade));
        grad.addColorStop(1, rgba(st.c, 0));
        g.fillStyle = grad;
        g.fillRect(0, -o.wid / 2, o.len, o.wid);
        g.restore();
        if (st.proj) {
            const m = { pts: [], emitAt: o.now + 1e9, seed: o.seed };
            for (let i = 0; i < 4; i++) {
                const u = ((o.t * 1.4 + i / 4) % 1) * o.len;
                st.proj(g, a, { x: o.x + Math.cos(o.ang) * u, y: o.y + Math.sin(o.ang) * u, ang: o.ang, r: o.wid * 0.25, t: o.t, now: o.now, m, pts: m.pts, seed: o.seed + i });
                g.globalCompositeOperation = 'source-over';
            }
        }
    }

    function genericCone(g, a, o, st) {
        const spread = (a.arc || a.spread || 1.2) / 2;
        g.beginPath();
        g.moveTo(o.x, o.y);
        g.arc(o.x, o.y, o.R, o.ang - spread, o.ang + spread);
        g.closePath();
        const grad = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.R);
        grad.addColorStop(0, rgba(st.c, 0.1 * o.fade));
        grad.addColorStop(1, rgba(st.c, 0.55 * o.fade));
        g.fillStyle = grad;
        g.fill();
        brushArc(g, o.x, o.y, o.R * 0.85, o.ang - spread, o.ang + spread, o.R * 0.18, st.c, o.fade);
    }

    /* ---------- hiệu ứng một lần ---------- */
    const shapes = [];
    const numbers = [];
    let lastNow = 0;
    let shakePow = 0, shakeAt = 0, shakeOff = { x: 0, y: 0 };
    let freezeUntil = 0;
    let screenFlash = null;

    function addShape(s) {
        if (shapes.length >= ACTION_FX_MAX_SHAPES) shapes.shift();
        s.t0 = s.t0 ?? (lastNow || performance.now());
        shapes.push(s);
        return s;
    }

    function splashBlots(n, seed) {
        const out = [];
        for (let i = 0; i < n; i++) out.push({ a: hash(seed + i) * TAU, d: 0.3 + hash(seed + i * 3) * 0.9, s: 0.25 + hash(seed + i * 7) * 0.5 });
        return out;
    }

    function inkSplash(x, y, r, color, tint, ground = true) {
        const seed = Math.random() * 1000;
        addShape({ kind: 'splash', x, y, r, color, tint, dur: 0.55, blots: splashBlots(9, seed) });
        if (ground) addShape({ kind: 'decal', ground: true, x, y, r: r * 0.8, color, dur: 2.2, blots: splashBlots(6, seed + 50) });
        burst(x, y, 6, { colors: [color], kinds: [K.DROP], speed: r * 6, life: 0.45, size: 2.6, grav: 300 });
    }

    function impact(fx, x, y, opts = {}) {
        const st = styleFor(fx, opts.element);
        const h = st.hit || {};
        const scale = opts.radius ? clamp(opts.radius / 40, 0.6, 2.5) : 1;
        const n = Math.round((h.n || 10) * (opts.crit ? 1.5 : 1) * (opts.quiet ? 0.5 : 1) * Math.min(1.8, scale));
        burst(x, y, n, { colors: h.colors || [st.c], kinds: h.kinds || [K.SPARK], speed: 160 * scale, life: 0.5, size: 3 * Math.min(1.5, scale), grav: h.grav || 0, drag: 3 });
        if (h.ring || opts.crit) addShape({ kind: 'ring', x, y, r: 10, r2: 34 * scale, color: h.ring || st.c, dur: 0.3, width: 3 });
        addShape({ kind: 'flash', x, y, r: 26 * scale, color: h.ring || st.c, dur: 0.16 });
        if (h.splash) inkSplash(x, y, 14 * scale, h.splash, st.c);
    }

    function hitSpark(x, y, opts) {
        const el = elementOf(opts.element);
        const col = opts.color || elementColor(el);
        const crit = !!opts.crit;
        const s = crit ? 1.5 : 1;
        inkSplash(x, y, 12 * s, INK, col, false);
        const kindByEl = { Kim: [K.SPARK, K.STAR], 'Mộc': [K.LEAF], 'Thủy': [K.DROP], 'Hỏa': [K.EMBER, K.SPARK], 'Thổ': [K.SHARD, K.SMOKE], 'Hỗn Nguyên': [K.GLOW, K.STAR] };
        burst(x, y, Math.round(10 * s), { colors: [col, '#ffffff'], kinds: kindByEl[el] || [K.SPARK], speed: 180 * s, life: 0.4, size: 2.6 * s, grav: el === 'Thủy' || el === 'Thổ' ? 300 : 0, angle: opts.angle, spread: opts.angle != null ? 1.6 : undefined, drag: 3 });
        addShape({ kind: 'brushx', x, y, r: 16 * s, ang: (opts.angle ?? Math.random() * TAU) + Math.PI / 2, color: col, dur: 0.22 });
        if (crit) {
            addShape({ kind: 'ring', x, y, r: 8, r2: 46, color: '#fff4d8', dur: 0.32, width: 3 });
            shake(5);
        }
    }

    function spawn(kind, x, y, opts = {}) {
        if (opts.clash) clashSpark(x, y, opts);
        if (STYLES[kind] && kind !== 'slash' && kind !== 'telegraph') return impact(kind, x, y, opts);
        switch (kind) {
            case 'hit': return hitSpark(x, y, opts);
            case 'crit': return hitSpark(x, y, { ...opts, crit: true });
            case 'impact': return impact(opts.fx, x, y, opts);
            case 'splash': return inkSplash(x, y, opts.radius || 16, opts.color || INK, opts.tint || '#e8e4d8');
            case 'explosion': {
                if ((opts.radius || 0) >= 110 && typeof ThienQuang !== 'undefined') ThienQuang.shock(x, y, 0.28, 0.5, 520);
                const r = opts.radius || 50, col = opts.color || elementColor(opts.element, '#ef8a5a');
                inkSplash(x, y, r * 0.5, INK, col);
                burst(x, y, 26, { colors: [col, '#fff0c8'], kinds: [K.EMBER, K.SPARK], speed: r * 5, life: 0.6, size: 3.5, drag: 3 });
                burst(x, y, 8, { colors: ['#3a3a3a'], kinds: [K.SMOKE], speed: r * 1.5, life: 1, size: r * 0.25, grow: 20, drag: 2 });
                addShape({ kind: 'ring', x, y, r: r * 0.2, r2: r * 1.2, color: col, dur: 0.4, width: 5 });
                addShape({ kind: 'flash', x, y, r: r * 1.3, color: col, dur: 0.22 });
                shake(opts.shake ?? Math.min(14, r / 6));
                return;
            }
            case 'levelup': case 'level_up': {
                const col = opts.color || '#f2d68a';
                addShape({ kind: 'pillar', x, y, r: 34, color: col, dur: 1.1 });
                for (let i = 0; i < 3; i++) addShape({ kind: 'ring', x, y, r: 10, r2: 70, color: col, dur: 0.7, width: 2, t0: lastNow + i * 160, flat: true });
                burst(x, y - 30, 30, { colors: [col, '#ffffff'], kinds: [K.STAR, K.GLOW], speed: 120, life: 1.1, size: 2.5, up: -80, drag: 1 });
                return;
            }
            case 'sword_halo': {
                addShape({ kind: 'swordhalo', x, y, n: Math.min(40, opts.count || 24), dur: opts.duration || 0.8, follow: opts.follow || null, color: elementColor(opts.element, '#e8e0c8'), grand: 1 + 0.12 * (opts.tier || 0) });
                return;
            }
            case 'sword_burst': {
                const col = elementColor(opts.element, '#fff4d8');
                const k = 1 + 0.2 * (opts.tier || 0);
                addShape({ kind: 'flash', x, y, r: 110 * k, color: col, dur: 0.3 });
                for (let i = 0; i < 3; i++) addShape({ kind: 'ring', x, y, r: 10, r2: (70 + i * 40) * k, color: i ? col : '#ffffff', dur: 0.45 + i * 0.12, width: 6 - i, t0: lastNow + i * 70 });
                addShape({ kind: 'star', x, y, r: 70 * k, color: '#ffffff', dur: 0.3 });
                burst(x, y, 36, { colors: ['#ffffff', col], kinds: [K.SPARK, K.STAR], speed: 420 * k, life: 0.55, size: 3, drag: 3 });
                shake(9);
                return;
            }
            case 'parry': {
                addShape({ kind: 'flash', x, y, r: 60, color: '#fff4d8', dur: 0.18 });
                addShape({ kind: 'ring', x, y, r: 6, r2: 56, color: '#fff4d8', dur: 0.28, width: 4 });
                addShape({ kind: 'star', x, y, r: 34, color: '#ffffff', dur: 0.22 });
                burst(x, y, 18, { colors: ['#ffffff', '#f2d68a'], kinds: [K.SPARK], speed: 320, life: 0.35, size: 3, drag: 4 });
                shake(4);
                return;
            }
            case 'dodge': case 'dust': case 'takeoff': case 'landing': {
                const n = kind === 'dodge' || kind === 'dust' ? 8 : 14;
                burst(x, y, n, { colors: [opts.color || '#8a8478'], kinds: [K.SMOKE], speed: 70, life: 0.6, size: 7, grow: 16, drag: 3, up: -10 });
                if (kind !== 'dust') addShape({ kind: 'ring', x, y, r: 6, r2: kind === 'dodge' ? 26 : 44, color: opts.color || '#cfc8b8', dur: 0.35, width: 2, flat: true });
                return;
            }
            case 'death': {
                const col = opts.color || elementColor(opts.element, '#c8c0b0');
                inkSplash(x, y - 20, 24, INK, col);
                burst(x, y - 24, 26, { colors: [col, '#e8e4d8'], kinds: [K.GLOW, K.INK], speed: 90, life: 1.1, size: 3, up: -70, drag: 1.5 });
                return;
            }
            case 'heal': {
                const col = opts.color || '#a8e090';
                burst(x, y - 20, 14, { colors: [col, '#e8ffd8'], kinds: [K.GLOW], speed: 40, life: 0.9, size: 2.4, up: -90, jitter: 30, drag: 1 });
                addShape({ kind: 'ring', x, y, r: 8, r2: 40, color: col, dur: 0.5, width: 2, flat: true });
                return;
            }
            case 'shield': {
                addShape({ kind: 'bubble', x, y: y - 30, r: opts.radius || 36, color: opts.color || '#bfe3f7', dur: 0.5 });
                return;
            }
            case 'cast': {
                const col = opts.color || elementColor(opts.element, '#d8c8ff');
                addShape({ kind: 'rune', x, y, r: opts.radius || 34, color: col, dur: 0.6, ground: true });
                burst(x, y - 20, 8, { colors: [col], kinds: [K.GLOW], speed: 60, life: 0.5, size: 2, up: -60 });
                return;
            }
            case 'teleport': {
                const col = opts.color || '#bfe3f7';
                addShape({ kind: 'pillar', x, y, r: opts.radius || 30, color: col, dur: 0.9 });
                addShape({ kind: 'ring', x, y, r: 8, r2: 60, color: col, dur: 0.6, width: 3, flat: true });
                burst(x, y - 40, 24, { colors: [col, '#ffffff'], kinds: [K.STAR, K.GLOW], speed: 80, life: 0.9, size: 2.4, up: -120 });
                return;
            }
            case 'chain': case 'lightning_chain': {
                const pts = opts.points || [{ x, y }, { x: opts.x2 ?? x, y: opts.y2 ?? y }];
                addShape({ kind: 'bolt', pts, color: opts.color || '#9fb8ff', dur: opts.duration || 0.25, seed: Math.random() * 1000, width: opts.width || 2.4 });
                pts.forEach((q, i) => { if (i) burst(q.x, q.y, 6, { colors: ['#ffffff', '#b8c8ff'], kinds: [K.SPARK], speed: 160, life: 0.3, size: 2 }); });
                return;
            }
            case 'beam': {
                addShape({ kind: 'beam', x, y, x2: opts.x2 ?? x, y2: opts.y2 ?? y, color: opts.color || '#fff4d8', width: opts.width || 10, dur: opts.duration || 0.3 });
                return;
            }
            case 'slash': {
                const spread = (opts.arc || 2.2) / 2, ang = opts.angle || 0;
                addShape({ kind: 'brush', x, y, r: opts.radius || 40, a0: ang - spread, a1: ang + spread, color: opts.color || elementColor(opts.element, '#bfb7a5'), width: opts.width || (opts.radius || 40) * 0.38, dur: opts.duration || 0.22 });
                return;
            }
            case 'ring': {
                addShape({ kind: 'ring', x, y, r: opts.from || 6, r2: opts.radius || 50, color: opts.color || '#ffffff', dur: opts.duration || 0.4, width: opts.width || 3, flat: opts.flat });
                return;
            }
            case 'telegraph': {
                addShape({ kind: 'telegraph', ground: true, x, y, radius: opts.radius || 50, shape: opts.shape, angle: opts.angle, length: opts.length, width: opts.width, arc: opts.arc, color: opts.color, dur: opts.duration || 0.8 });
                return;
            }
            case 'tam_proc': return tamCue(opts.follow || { x, y, r: 16 }, opts.def || opts);
            case 'muzzle': {
                const col = opts.color || elementColor(opts.element);
                addShape({ kind: 'flash', x, y, r: 18, color: col, dur: 0.1 });
                burst(x, y, 5, { colors: [col], kinds: [K.SPARK], speed: 160, life: 0.2, size: 2, angle: opts.angle, spread: 0.8 });
                return;
            }
            default: return impact(kind, x, y, opts);
        }
    }

    function drawShape(g, s, now) {
        const k = (now - s.t0) / 1000 / s.dur;
        if (k < 0) return;
        const a = 1 - k;
        switch (s.kind) {
            case 'swordhalo':
                drawSwordHalo(g, s, now);
                break;
            case 'ring': {
                const r = s.r + (s.r2 - s.r) * (1 - Math.pow(1 - k, 2));
                g.globalCompositeOperation = 'lighter';
                g.strokeStyle = rgba(s.color, a * 0.85);
                g.lineWidth = s.width * a + 0.5;
                g.beginPath();
                g.ellipse(s.x, s.y, r, r * (s.flat ? 0.4 : 0.85), 0, 0, TAU);
                g.stroke();
                break;
            }
            case 'flash':
                g.globalCompositeOperation = 'lighter';
                glow(g, s.x, s.y, s.r * (0.6 + k * 0.6), s.color, a);
                glow(g, s.x, s.y, s.r * 0.4, '#ffffff', a * 0.8);
                break;
            case 'star':
                g.globalCompositeOperation = 'lighter';
                g.fillStyle = rgba(s.color, a);
                starPath(g, s.x, s.y, s.r * (0.5 + k), 4, 0.12, k);
                g.fill();
                break;
            case 'splash':
                s.blots.forEach(b => {
                    const d = s.r * b.d * (0.4 + Math.min(1, k * 3) * 0.6);
                    blot(g, s.x + Math.cos(b.a) * d, s.y + Math.sin(b.a) * d * 0.8, s.r * b.s * (1 + k * 0.4), s.r * b.s * 0.8, s.color, a * 0.85);
                });
                blot(g, s.x, s.y, s.r * (0.8 + k * 0.3), s.r * 0.7, s.color, a * 0.9);
                g.globalCompositeOperation = 'lighter';
                glow(g, s.x, s.y, s.r * 1.6, s.tint, a * 0.45);
                break;
            case 'brushx':
                brushArc(g, s.x - Math.cos(s.ang) * s.r * 1.4, s.y - Math.sin(s.ang) * s.r * 1.4, s.r * 1.6, s.ang - 0.5, s.ang - 0.5 + Math.min(1, k * 2.5), s.r * 0.5, s.color, a);
                break;
            case 'brush': {
                const p = Math.min(1, k * 2.2);
                brushArc(g, s.x, s.y, s.r, s.a0, s.a0 + (s.a1 - s.a0) * p, s.width, s.color, Math.min(1, a * 1.6));
                break;
            }
            case 'bolt':
                for (let i = 1; i < s.pts.length; i++) boltStroke(g, s.pts[i - 1].x, s.pts[i - 1].y, s.pts[i].x, s.pts[i].y, s.seed + Math.floor(now / 50) + i * 7, s.color, s.width * a + 0.5);
                break;
            case 'beam': {
                g.globalCompositeOperation = 'lighter';
                g.lineCap = 'round';
                g.strokeStyle = rgba(s.color, a * 0.5);
                g.lineWidth = s.width * 2 * a;
                g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x2, s.y2); g.stroke();
                g.strokeStyle = rgba('#ffffff', a * 0.9);
                g.lineWidth = s.width * 0.5 * a;
                g.stroke();
                break;
            }
            case 'pillar': {
                g.globalCompositeOperation = 'lighter';
                const w = s.r * (1 - k * 0.5);
                const grad = g.createLinearGradient(s.x - w, 0, s.x + w, 0);
                grad.addColorStop(0, rgba(s.color, 0));
                grad.addColorStop(0.5, rgba(s.color, a * 0.7));
                grad.addColorStop(1, rgba(s.color, 0));
                g.fillStyle = grad;
                g.fillRect(s.x - w, s.y - 420, w * 2, 420);
                glow(g, s.x, s.y, s.r * 1.6, s.color, a * 0.6);
                break;
            }
            case 'bubble': {
                g.globalCompositeOperation = 'lighter';
                g.strokeStyle = rgba(s.color, a * 0.8);
                g.lineWidth = 2;
                g.beginPath();
                g.arc(s.x, s.y, s.r * (0.9 + k * 0.2), 0, TAU);
                g.stroke();
                glow(g, s.x, s.y, s.r * 1.1, s.color, a * 0.25);
                break;
            }
            case 'rune':
                g.globalCompositeOperation = 'lighter';
                runeCircle(g, s.x, s.y, s.r * (0.6 + Math.min(1, k * 3) * 0.4), k * 2, s.color, a * 0.8);
                break;
            case 'decal':
                s.blots.forEach(b => blot(g, s.x + Math.cos(b.a) * s.r * b.d, s.y + Math.sin(b.a) * s.r * b.d * 0.7, s.r * b.s, s.r * b.s * 0.6, s.color, 0.35 * Math.min(1, a * 2)));
                break;
            case 'telegraph':
                drawTelegraph(g, s, k, now, s.color || '#e8402e');
                break;
            case 'cue':
                drawCue(g, s, k, a, now);
                break;
        }
        g.globalCompositeOperation = 'source-over';
    }

    function drawShapes(g, now, ground) {
        for (let i = 0; i < shapes.length; i++) {
            const s = shapes[i];
            if (!!s.ground !== ground) continue;
            g.save();
            drawShape(g, s, now);
            g.restore();
        }
    }

    function number(x, y, value, kind = 'damage') {
        if (numbers.length >= ACTION_FX_MAX_NUMBERS) numbers.shift();
        let text = typeof value === 'number' ? (typeof formatNumber === 'function' ? formatNumber(Math.round(value)) : String(Math.round(value))) : String(value);
        if (kind === 'heal' && typeof value === 'number') text = '+' + text;
        numbers.push({ x: x + (Math.random() - 0.5) * 16, y, text, kind, t0: lastNow || performance.now(), dur: NUMBER_LOOK[kind]?.dur || (kind === 'crit' ? 1.0 : 0.85), vx: NUMBER_LOOK[kind]?.still ? 0 : (Math.random() - 0.5) * 30 });
    }

    const NUMBER_LOOK = {
        damage: { size: 17, color: '#fff6e0' },
        crit: { size: 24, color: '#ffd84a' },
        heal: { size: 16, color: '#9ef07a' },
        linh: { size: 15, color: '#7fd0ff', rise: 40, dur: 1.1, still: true },
        hurt: { size: 17, color: '#ff6a55' },
        player: { size: 17, color: '#ff6a55' },
        shield: { size: 15, color: '#9fd8ff' },
        miss: { size: 14, color: '#e0dcd2' },
        parry: { size: 17, color: '#fff4d8' },
        dodge: { size: 14, color: '#e0dcd2' },
        exp: { size: 18, color: '#ffd760', rise: 56, dur: 1.3, still: true }
    };

    function drawNumbers(g, now) {
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        for (let i = numbers.length - 1; i >= 0; i--) {
            const n = numbers[i];
            const k = (now - n.t0) / 1000 / n.dur;
            if (k >= 1) { numbers.splice(i, 1); continue; }
            if (k < 0) continue;
            const look = NUMBER_LOOK[n.kind] || NUMBER_LOOK.damage;
            const pop = n.kind === 'crit' ? 1 + Math.max(0, 0.6 - k * 4) : 1 + Math.max(0, 0.25 - k * 2);
            const y = n.y - (look.rise || 34) * (1 - Math.pow(1 - k, 2));
            const x = n.x + n.vx * k;
            g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
            g.font = `bold ${Math.round(look.size * pop)}px ${/^[\d\s+\-.,%]*$/.test(String(n.text)) ? ACTION_FX_FONT : ACTION_TEXT_FONT}`;
            g.lineWidth = 4;
            g.strokeStyle = n.kind === 'exp' ? 'rgba(70,36,6,.92)' : 'rgba(34,18,8,.88)';
            g.strokeText(n.text, x, y);
            g.fillStyle = look.color;
            g.fillText(n.text, x, y);
        }
        g.globalAlpha = 1;
        g.textBaseline = 'alphabetic';
    }

    function shake(power = 6) {
        shakePow = Math.min(24, Math.max(shakePow, power));
    }

    function applyShake(g) {
        const t = performance.now();
        const dt = Math.min(0.1, (t - (shakeAt || t)) / 1000);
        shakeAt = t;
        shakePow *= Math.exp(-dt * 9);
        if (shakePow < 0.2) { shakePow = 0; shakeOff = { x: 0, y: 0 }; return shakeOff; }
        shakeOff = { x: (Math.random() * 2 - 1) * shakePow, y: (Math.random() * 2 - 1) * shakePow * 0.7 };
        g.translate(shakeOff.x, shakeOff.y);
        return shakeOff;
    }

    function hitStop(ms = 60) {
        freezeUntil = Math.max(freezeUntil, performance.now() + ms);
    }

    function flash(color = '#ffffff', alpha = 0.35, dur = 0.15) {
        screenFlash = { color, alpha, dur, t0: performance.now() };
    }

    function drawEffects(g, now) {
        const dt = clamp((now - (lastNow || now)) / 1000, 0, 0.05);
        lastNow = now;
        updateParticles(dt);
        for (let i = shapes.length - 1; i >= 0; i--) if ((now - shapes[i].t0) / 1000 > shapes[i].dur) shapes.splice(i, 1);
        drawShapes(g, now, false);
        drawParticles(g);
        drawNumbers(g, now);
        drawBanner(g);
        if (screenFlash) {
            const k = (performance.now() - screenFlash.t0) / 1000 / screenFlash.dur;
            if (k >= 1) screenFlash = null;
            else {
                g.save();
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.fillStyle = rgba(screenFlash.color, screenFlash.alpha * (1 - k));
                g.fillRect(0, 0, g.canvas.width, g.canvas.height);
                g.restore();
            }
        }
    }

    /* ---------- nền thủy mặc ---------- */
    const THEMES = {
        pham: { ground: '#3e5650', deep: '#26362f', grass: '#6f8a78', rock: '#7d8484', bloom: '#e2a8b6', mote: 'petal', moteColor: '#f0c4cf', mist: '#cfd8d0' },
        tien: { ground: '#3e5266', deep: '#25313f', grass: '#7f96a8', rock: '#8a94a0', bloom: '#e4ecf2', mote: 'sparkle', moteColor: '#e8f2ff', mist: '#dfe8f0' },
        am: { ground: '#3a3040', deep: '#1c1620', grass: '#6a5a72', rock: '#666070', bloom: '#b8505a', mote: 'wisp', moteColor: '#b8a0e0', mist: '#9a90a8' },
        thanh: { ground: '#5a4c38', deep: '#342a1e', grass: '#8a7a5a', rock: '#8c8070', bloom: '#e8cc8a', mote: 'mote', moteColor: '#f2e0a8', mist: '#e8dcc0' },
        thien: { ground: '#40385a', deep: '#221c34', grass: '#6e6690', rock: '#77708a', bloom: '#bca8dc', mote: 'sparkle', moteColor: '#dccdf5', mist: '#bcb0d8' },
        hondon: { ground: '#2e4a4c', deep: '#16282a', grass: '#5a8484', rock: '#647a7a', bloom: '#a8dcd4', mote: 'wisp', moteColor: '#b0f0e8', mist: '#a8c8c4' },
        hongmong: { ground: '#4e3648', deep: '#2a1a26', grass: '#8a6a80', rock: '#806a7a', bloom: '#eeaad0', mote: 'petal', moteColor: '#f6c8e2', mist: '#e0c8d8' },
        chungnguyen: { ground: '#47474c', deep: '#232327', grass: '#77777e', rock: '#808088', bloom: '#e6e6e6', mote: 'ash', moteColor: '#e8e8e8', mist: '#d0d0d4' },
        huvo: { ground: '#33284a', deep: '#160f24', grass: '#5c4e7c', rock: '#6a6080', bloom: '#ad96dc', mote: 'wisp', moteColor: '#cdb8ff', mist: '#a898c8' }
    };
    const bgCache = new Map();

    function locationTheme(locId) {
        const loc = typeof LOCATIONS !== 'undefined' ? LOCATIONS[locId] : null;
        const base = THEMES[loc?.world] || THEMES.pham;
        const text = `${loc?.name || ''} ${loc?.desc || ''}`.toLowerCase();
        const t = { ...base, type: loc?.type || 'wild', seed: hashString(locId || 'arena') };
        if (/hỏa|diệm|dung nham|núi lửa|lửa/.test(text)) Object.assign(t, { ground: ActionSprites.mix(base.ground, '#5a3428', 0.55), grass: '#8a6a58', mote: 'ember', moteColor: '#f2a070', bloom: '#d8704a', lava: true });
        else if (/băng|tuyết|hàn/.test(text)) Object.assign(t, { ground: ActionSprites.mix(base.ground, '#9aaab4', 0.5), grass: '#c0ccd2', mote: 'snow', moteColor: '#f4f8fa', bloom: '#e8f0f4' });
        else if (/hải|biển|trì|suối|hồ |thủy/.test(text)) t.water = true;
        if (t.type === 'dungeon') Object.assign(t, { ground: ActionSprites.mix(t.ground, '#000000', 0.35), deep: ActionSprites.mix(t.deep, '#000000', 0.4), noTrees: true });
        /* Tông lụa cũ: mọi giới giữ sắc riêng nhưng ngả về màu lụa và mực, đủ tối để hào quang chiêu thức vẫn nổi */
        const M = ActionSprites.mix;
        Object.assign(t, { ground: M(t.ground, '#958b72', 0.72), deep: M(t.deep, '#3c362c', 0.6), grass: M(t.grass, '#2a2822', 0.62), rock: M(t.rock, '#a49e8c', 0.4), mist: M(t.mist, '#ece4d0', 0.5) });
        return t;
    }

    function hashString(s) {
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return (h >>> 0) % 100000;
    }

    function rockAt(g, x, y, s, t, rnd) {
        blot(g, x + s * 0.3, y + s * 0.35, s * 1.3, s * 0.55, '#0a0e10', 0.35);
        g.beginPath();
        const n = 7;
        for (let i = 0; i < n; i++) {
            const a = i * TAU / n, rr = s * (0.7 + rnd() * 0.45);
            const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.7;
            if (i) g.lineTo(px, py); else g.moveTo(px, py);
        }
        g.closePath();
        const grad = g.createLinearGradient(x - s, y - s, x + s, y + s);
        grad.addColorStop(0, ActionSprites.mix(t.rock, '#ffffff', 0.25));
        grad.addColorStop(0.55, t.rock);
        grad.addColorStop(1, ActionSprites.mix(t.rock, '#000000', 0.55));
        g.fillStyle = grad;
        g.fill();
        g.strokeStyle = rgba(INK, 0.8);
        g.lineWidth = 1.6;
        g.stroke();
        g.lineWidth = 1;
        g.strokeStyle = rgba(INK, 0.45);
        for (let i = 0; i < 3; i++) {
            const sx = x + (rnd() - 0.5) * s, sy = y + (rnd() - 0.5) * s * 0.5;
            g.beginPath();
            g.moveTo(sx, sy);
            g.quadraticCurveTo(sx + s * 0.2, sy + s * 0.1, sx + s * 0.35 * (rnd() - 0.2), sy + s * 0.35);
            g.stroke();
        }
    }

    function treeAt(g, x, y, s, t, rnd) {
        blot(g, x + s * 0.4, y + s * 0.2, s * 1.5, s * 0.6, '#0a0e10', 0.35);
        g.strokeStyle = rgba('#241a14', 0.95);
        g.lineCap = 'round';
        g.lineWidth = s * 0.16;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x - s * 0.15, y - s * 0.6, x + s * 0.05, y - s * 1.2);
        g.stroke();
        g.lineWidth = s * 0.06;
        for (let i = 0; i < 5; i++) {
            const bx = x + (rnd() - 0.5) * s * 0.2, by = y - s * (0.6 + rnd() * 0.6);
            const ex = bx + (rnd() - 0.5) * s * 1.6, ey = by - s * (0.2 + rnd() * 0.5);
            g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2, by - s * 0.3, ex, ey); g.stroke();
        }
        for (let i = 0; i < 26; i++) {
            const a = rnd() * TAU, rr = Math.sqrt(rnd()) * s;
            blot(g, x + Math.cos(a) * rr, y - s * 1.2 + Math.sin(a) * rr * 0.6, s * (0.22 + rnd() * 0.2), s * (0.18 + rnd() * 0.12), t.bloom, 0.55);
        }
        g.fillStyle = rgba(ActionSprites.mix(t.bloom, '#ffffff', 0.5), 0.8);
        for (let i = 0; i < 18; i++) {
            const a = rnd() * TAU, rr = Math.sqrt(rnd()) * s * 0.9;
            g.beginPath();
            g.arc(x + Math.cos(a) * rr, y - s * 1.2 + Math.sin(a) * rr * 0.6, 1.4 + rnd() * 1.2, 0, TAU);
            g.fill();
        }
        for (let i = 0; i < 8; i++) {
            g.fillStyle = rgba(t.bloom, 0.5);
            g.beginPath();
            g.ellipse(x + (rnd() - 0.5) * s * 2.4, y + (rnd() - 0.2) * s * 0.6, 2, 1.1, rnd() * 3, 0, TAU);
            g.fill();
        }
    }

    function fenceAt(g, x, y, s, rnd) {
        const n = 3 + Math.floor(rnd() * 3), ang = (rnd() - 0.5) * 0.6;
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        const gap = s * 0.5;
        for (let i = 0; i < n; i++) {
            if (rnd() < 0.2) continue;
            const px = i * gap, h = s * (0.5 + rnd() * 0.35), tilt = (rnd() - 0.5) * 0.25;
            blot(g, px + 6, 4, 10, 3, '#0a0e10', 0.35);
            g.save();
            g.translate(px, 0);
            g.rotate(tilt);
            g.fillStyle = '#4a3a2c';
            g.fillRect(-3, -h, 6, h);
            g.strokeStyle = rgba(INK, 0.8);
            g.lineWidth = 1.2;
            g.strokeRect(-3, -h, 6, h);
            g.restore();
        }
        g.strokeStyle = '#5a4634';
        g.lineWidth = 3.4;
        g.lineCap = 'round';
        const brk = Math.floor(rnd() * (n - 1));
        for (let r = 0; r < 2; r++) {
            const ry = -s * (0.25 + r * 0.22);
            g.beginPath();
            g.moveTo(0, ry);
            g.lineTo(gap * (brk + 0.5), ry + (rnd() - 0.5) * 4);
            g.stroke();
            g.beginPath();
            g.moveTo(gap * (brk + 0.9), ry + 4 + rnd() * 6);
            g.lineTo(gap * (n - 1), ry);
            g.stroke();
        }
        g.restore();
    }

    function grainPattern(g) {
        const c = document.createElement('canvas');
        c.width = c.height = 96;
        const x = c.getContext('2d');
        const img = x.createImageData(96, 96);
        for (let i = 0; i < img.data.length; i += 4) {
            const v = 128 + (Math.random() - 0.5) * 70;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
        }
        x.putImageData(img, 0, 0);
        return g.createPattern(c, 'repeat');
    }

    /* Núi xa mực loang ở mép trên, hai lớp, chìm vào dải sương */
    function farMountains(g, W, H, t, rnd) {
        const top = H * 0.24;
        for (let layer = 0; layer < 2; layer++) {
            const base = top * (0.62 + layer * 0.3), amp = top * (0.5 - layer * 0.16);
            g.beginPath();
            g.moveTo(0, base);
            let x = 0;
            while (x < W) {
                const w = 60 + rnd() * 140, peak = base - amp * (0.4 + rnd() * 0.6);
                g.quadraticCurveTo(x + w * 0.35, peak - amp * 0.15, x + w * 0.5, peak);
                g.quadraticCurveTo(x + w * 0.7, peak + amp * 0.2, x + w, base - amp * rnd() * 0.25);
                x += w;
            }
            g.lineTo(W, 0); g.lineTo(0, 0); g.closePath();
            const grad = g.createLinearGradient(0, base - amp, 0, base + 12);
            grad.addColorStop(0, rgba(t.deep, layer ? 0.32 : 0.2));
            grad.addColorStop(1, rgba(t.deep, 0));
            g.fillStyle = grad;
            g.fill();
        }
        const mist = g.createLinearGradient(0, top * 0.55, 0, top * 1.25);
        mist.addColorStop(0, rgba(t.mist, 0));
        mist.addColorStop(0.5, rgba(t.mist, 0.1));
        mist.addColorStop(1, rgba(t.mist, 0));
        g.fillStyle = mist;
        g.fillRect(0, top * 0.55, W, top * 0.7);
    }

    function buildBackground(W, H, t, field = false) {
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const g = c.getContext('2d', { alpha: false });
        let s = t.seed;
        const rnd = () => { s = (s * 16807 + 11) % 2147483647; return (s % 100000) / 100000; };
        const grad = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.1, W / 2, H / 2, Math.max(W, H) * 0.75);
        grad.addColorStop(0, ActionSprites.mix(t.ground, '#ffffff', 0.12));
        grad.addColorStop(0.6, t.ground);
        grad.addColorStop(1, t.deep);
        g.fillStyle = grad;
        g.fillRect(0, 0, W, H);
        /* Bản đồ có camera: nền chỉ là lụa trơn, mọi vết mực, cỏ, đá vẽ theo tọa độ thế giới nên đứng yên khi người chơi đi */
        if (!field) for (let i = 0; i < 46; i++) blot(g, rnd() * W, rnd() * H, 90 + rnd() * 220, 40 + rnd() * 100, t.deep, 0.07 + rnd() * 0.12);
        if (!field) for (let i = 0; i < 26; i++) blot(g, rnd() * W, rnd() * H, 80 + rnd() * 200, 30 + rnd() * 80, t.mist, 0.04 + rnd() * 0.06);
        g.lineCap = 'round';
        for (let i = 0; i < 260; i++) {
            const x = rnd() * W, y = rnd() * H, l = 20 + rnd() * 70, a = (rnd() - 0.5) * 0.5;
            g.strokeStyle = rgba(rnd() < 0.5 ? t.mist : INK, 0.03 + rnd() * 0.03);
            g.lineWidth = 0.6 + rnd() * 0.8;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
        }
        if (!field) farMountains(g, W, H, t, rnd);
        if (t.water && !field) {
            g.strokeStyle = rgba(t.mist, 0.12);
            g.lineWidth = 1.2;
            for (let i = 0; i < 22; i++) {
                const x = rnd() * W, y = rnd() * H, r = 20 + rnd() * 70;
                g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, TAU); g.stroke();
            }
        }
        if (t.lava && !field) {
            g.strokeStyle = rgba('#e8603a', 0.3);
            g.lineWidth = 2;
            for (let i = 0; i < 10; i++) {
                const x = rnd() * W, y = rnd() * H;
                jagged(g, x, y, x + (rnd() - 0.5) * 220, y + (rnd() - 0.5) * 120, 7, 16, rnd() * 100);
                g.stroke();
            }
        }
        for (let i = 0; i < (field ? 0 : 150); i++) {
            const x = rnd() * W, y = H * 0.2 + rnd() * H * 0.8, n = 2 + Math.floor(rnd() * 3), a = 0.22 + rnd() * 0.2;
            for (let k = 0; k < n; k++) {
                const l = 6 + rnd() * 12, lean = (k - (n - 1) / 2) * 4 + (rnd() - 0.3) * 4;
                g.strokeStyle = rgba(t.grass, a);
                g.lineWidth = 1.4 + rnd();
                g.beginPath();
                g.moveTo(x + k * 2, y);
                g.quadraticCurveTo(x + k * 2 + lean * 0.2, y - l * 0.6, x + k * 2 + lean, y - l);
                g.stroke();
            }
        }
        if (!field && (t.type === 'town' || t.type === 'sect' || t.type === 'gate')) {
            g.strokeStyle = rgba(t.mist, 0.12);
            g.lineWidth = 1.4;
            const R = Math.min(W, H) * 0.36;
            for (let ring = 1; ring <= 3; ring++) {
                g.beginPath(); g.ellipse(W / 2, H / 2, R * ring / 3, R * ring / 3 * 0.62, 0, 0, TAU); g.stroke();
            }
            for (let i = 0; i < 24; i++) {
                const a = i * TAU / 24;
                g.beginPath();
                g.moveTo(W / 2 + Math.cos(a) * R / 3, H / 2 + Math.sin(a) * R / 3 * 0.62);
                g.lineTo(W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R * 0.62);
                g.stroke();
            }
        }
        const items = [];
        const edge = () => {
            for (let tries = 0; tries < 10; tries++) {
                const x = rnd() * W, y = rnd() * H;
                const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
                if (dx * dx + dy * dy > 0.55) return { x, y };
            }
            return { x: rnd() < 0.5 ? W * 0.06 : W * 0.94, y: rnd() * H };
        };
        if (!field) for (let i = 0; i < 9; i++) items.push({ kind: 'rock', ...edge(), s: 12 + rnd() * 22 });
        if (!field) {
            for (let i = 0; i < 6; i++) { const p = { x: W / 2 + (rnd() - 0.5) * W * 0.7, y: H / 2 + (rnd() - 0.5) * H * 0.7 }; items.push({ kind: 'rock', ...p, s: 5 + rnd() * 6 }); }
            if (!t.noTrees) for (let i = 0; i < 5; i++) items.push({ kind: 'tree', ...edge(), s: 34 + rnd() * 22 });
            if (t.type !== 'dungeon') for (let i = 0; i < 3; i++) items.push({ kind: 'fence', ...edge(), s: 40 + rnd() * 16 });
        }
        items.sort((a, b) => a.y - b.y).forEach(it => {
            if (it.kind === 'rock') rockAt(g, it.x, it.y, it.s, t, rnd);
            else if (it.kind === 'tree') treeAt(g, it.x, it.y, it.s, t, rnd);
            else fenceAt(g, it.x, it.y, it.s, rnd);
        });
        g.globalCompositeOperation = 'overlay';
        g.globalAlpha = 0.18;
        g.fillStyle = grainPattern(g);
        g.fillRect(0, 0, W, H);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
        const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
        vig.addColorStop(0, 'rgba(8,10,12,0)');
        vig.addColorStop(1, 'rgba(20,16,10,.5)');
        g.fillStyle = vig;
        g.fillRect(0, 0, W, H);
        return c;
    }

    function drawMotes(g, W, H, t, now) {
        const time = now / 1000;
        g.save();
        for (let i = 0; i < 4; i++) {
            const x = ((hash(t.seed + i) * W + time * (8 + i * 3)) % (W + 600)) - 300;
            blot(g, x, H * (0.2 + hash(t.seed + i * 5) * 0.6), 300, 70, t.mist, 0.06);
        }
        const n = 34;
        for (let i = 0; i < n; i++) {
            const h1 = hash(t.seed + i * 1.7), h2 = hash(t.seed + i * 3.1), h3 = hash(t.seed + i * 5.3);
            let x, y, a = 1;
            if (t.mote === 'petal' || t.mote === 'snow' || t.mote === 'ash') {
                const sp = t.mote === 'snow' ? 26 : 18;
                x = (h1 * W + time * sp * (0.6 + h3) + Math.sin(time * 1.3 + i) * 18) % W;
                y = (h2 * H + time * sp * (0.8 + h3 * 0.6)) % H;
                if (t.mote === 'petal') {
                    g.save();
                    g.translate(x, y);
                    g.rotate(time * (1 + h3) + i);
                    g.scale(1, Math.abs(Math.sin(time * 2 + i)) * 0.6 + 0.4);
                    g.fillStyle = rgba(t.moteColor, 0.7);
                    g.beginPath();
                    g.ellipse(0, 0, 3.2, 1.6, 0, 0, TAU);
                    g.fill();
                    g.restore();
                } else {
                    g.fillStyle = rgba(t.moteColor, t.mote === 'ash' ? 0.4 : 0.75);
                    g.beginPath();
                    g.arc(x, y, 1.2 + h3 * 1.5, 0, TAU);
                    g.fill();
                }
                continue;
            }
            x = h1 * W + Math.sin(time * (0.3 + h3 * 0.4) + i) * 30;
            y = t.mote === 'ember' ? H - ((h2 * H + time * 30 * (0.5 + h3)) % H) : h2 * H + Math.cos(time * (0.25 + h3 * 0.3) + i * 2) * 20;
            a = 0.35 + 0.35 * Math.sin(time * (1 + h3 * 2) + i * 4);
            g.globalCompositeOperation = 'lighter';
            glow(g, x, y, t.mote === 'wisp' ? 9 : 5, t.moteColor, a);
            g.globalCompositeOperation = 'source-over';
        }
        g.restore();
    }

    /* Vết trên mặt đất theo tọa độ thế giới: bản đồ có camera gọi trong phép biến đổi camera */
    let groundAt = -1e9;
    function drawGround(g, now = performance.now()) {
        groundAt = performance.now();
        drawShapes(g, now, true);
    }

    function drawBackground(g, W, H, locId, now, opts = {}) {
        /* Đấu trường: khoảng sân của chính nơi giao chiến, vẽ từ bộ cảnh vật của bản đồ (scenerymap.js) */
        const back = !opts.field && typeof SceneryMap !== 'undefined' && SceneryMap.arenaReady(locId);
        const key = `${locId}|${W}|${H}|${opts.field ? 1 : 0}|${back ? 1 : 0}`;
        let entry = bgCache.get(key);
        if (!entry) {
            if (bgCache.size > 6) bgCache.clear();
            const theme = locationTheme(locId);
            entry = { theme, canvas: back && SceneryMap.arena(W, H, locId) || buildBackground(W, H, theme, !!opts.field) };
            bgCache.set(key, entry);
        }
        g.drawImage(entry.canvas, 0, 0, W, H);
        drawMotes(g, W, H, entry.theme, now);
        if (opts.ground !== false && performance.now() - groundAt > 500) drawShapes(g, now, true);
    }

    /* ---------- nhân vật ---------- */
    function isBoss(e, src) {
        return !!(e.boss || e.isBoss || src.bossId || src.duel || e.tier === 'boss');
    }

    function statusNames(e) {
        if (!Array.isArray(e.statuses) || !e.statuses.length) return '';
        return e.statuses.map(s => typeof s === 'string' ? s : (s.kind || s.type || s.id || s.name || '')).join(' ').toLowerCase();
    }

    function drawTails(g, x, y, w, h, now, count, color) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        glow(g, x, y - h * 0.55, h * 1.3, color, 0.3);
        const bx = x, by = y - h * 0.38;
        for (let i = 0; i < count; i++) {
            const u = count > 1 ? i / (count - 1) - 0.5 : 0;
            const ang = -Math.PI / 2 + u * 2.6 + Math.sin(now / 650 + i * 0.7) * 0.09;
            const L = h * (1.05 + (0.5 - Math.abs(u)) * 0.35);
            const ex = bx + Math.cos(ang) * L, ey = by + Math.sin(ang) * L * 0.85;
            const nx = -Math.sin(ang), ny = Math.cos(ang);
            const W = h * 0.17;
            const mx = bx + Math.cos(ang) * L * 0.55, my = by + Math.sin(ang) * L * 0.5;
            const grad = g.createLinearGradient(bx, by, ex, ey);
            grad.addColorStop(0, rgba(color, 0.05));
            grad.addColorStop(0.55, rgba(color, 0.32));
            grad.addColorStop(1, rgba('#ffffff', 0.5));
            g.fillStyle = grad;
            g.beginPath();
            g.moveTo(bx, by);
            g.quadraticCurveTo(mx + nx * W * 1.6, my + ny * W * 1.6, ex + nx * W * 0.4, ey + ny * W * 0.4);
            g.quadraticCurveTo(ex + Math.cos(ang) * W, ey + Math.sin(ang) * W, ex - nx * W * 0.3, ey - ny * W * 0.3);
            g.quadraticCurveTo(mx - nx * W * 0.9, my - ny * W * 0.9, bx, by);
            g.fill();
            glow(g, ex, ey, W * 1.4, color, 0.4);
        }
        g.restore();
    }

    function drawInkAura(g, x, y, w, h, now, color, seed) {
        g.save();
        for (let i = 0; i < 7; i++) {
            const k = ((now / 1400) + hash(seed + i)) % 1;
            const px = x + (hash(seed + i * 3) - 0.5) * w * 1.1 + Math.sin(now / 400 + i) * 4;
            blot(g, px, y - k * h * 1.2, w * 0.35 * (1 - k * 0.5), w * 0.45 * (1 - k * 0.3), INK, (1 - k) * 0.5);
        }
        g.globalCompositeOperation = 'lighter';
        glow(g, x, y - h * 0.45, h * 0.95, color, 0.22 + Math.sin(now / 300) * 0.05);
        g.restore();
    }

    function hpBar(g, e, m, x, y, w, foe, boss) {
        const max = e.maxHp || 1;
        const k = clamp(e.hp / max, 0, 1);
        m.shown = m.shown == null ? k : m.shown + (k - m.shown) * 0.08;
        if (m.shown < k) m.shown = k;
        const h = boss ? 5 : 4;
        g.fillStyle = 'rgba(10,12,14,.7)';
        g.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
        g.fillStyle = 'rgba(240,230,210,.55)';
        g.fillRect(x - w / 2, y, w * m.shown, h);
        g.fillStyle = foe ? (boss ? '#c84a3e' : '#b8504a') : e.side === 'player' ? '#7fb87a' : '#8ab8c8';
        g.fillRect(x - w / 2, y, w * k, h);
        g.fillStyle = 'rgba(255,255,255,.18)';
        g.fillRect(x - w / 2, y, w * k, 1);
        /* Giáp nối sau phần máu, tràn thì lùi từ mép phải vào */
        const sw = clamp((e.shield || 0) / max, 0, 1);
        if (sw > 0) {
            const sx = x - w / 2 + w * Math.min(k, 1 - sw), len = Math.max(2, w * sw);
            g.fillStyle = '#e0b24c';
            g.fillRect(sx, y, len, h);
            g.fillStyle = '#ffe7a6';
            g.fillRect(sx, y, len, 1);
        }
    }

    /* Tư thế vẽ của một thực thể: chạy/đi theo vận tốc, chớp giật khi vừa mất máu, chết thì ngã rồi tan */
    function poseOf(e, m, now, st, moving, ht, dead) {
        if (dead) return { pose: 'dead', t: (now - m.deadAt) / 1000 };
        const s = e.state;
        if (s === 'move' || s === 'run' || s === 'walk' || (s === 'idle' && moving)) {
            const pace = clamp(Number(typeof e.speed === 'object' ? e.speed?.rate : e.speed) || 1, 0.6, 2);
            const run = s === 'run' || e.running;
            if (ht < 0.16) return { pose: 'hit', t: ht };
            return { pose: run ? 'run' : 'walk', t: now / 1000 * pace + m.seed };
        }
        if (s === 'idle' || !s) return ht < 0.16 ? { pose: 'hit', t: ht } : { pose: 'idle', t: now / 1000 + m.seed };
        if (s === 'stagger') return { pose: 'hit', t: st };
        if (s === 'fly_step') return { pose: 'walk', t: now / 1000 * 0.55 + m.seed };
        if (s === 'fly' || s === 'fly_sword' || s === 'meditate' || s === 'sit') return { pose: s, t: now / 1000 + m.seed };
        if (s === 'cast' && (e.castType === 'meditate' || e.anim?.castType === 'meditate')) return { pose: 'meditate', t: now / 1000 + m.seed };
        return { pose: s, t: st };
    }

    /* Tám hướng có trễ: chỉ đổi dải hướng khi góc vượt mép dải một khoảng, tránh nhấp nháy */
    const VIEW_BANDS = [['back', -1.1, -0.92], ['qback', -0.92, -0.38], ['side', -0.38, 0.38], ['qfront', 0.38, 0.92], ['front', 0.92, 1.1]];
    function viewFacing(m, ang, dir, human) {
        const lr = dir < 0 ? 'left' : 'right';
        if (!human) return lr;
        const sn = Math.sin(ang);
        let band = VIEW_BANDS.find(b => b[0] === m.vv);
        if (!band || sn < band[1] - 0.07 || sn > band[2] + 0.07) band = VIEW_BANDS.find(b => sn >= b[1] && sn <= b[2]) || VIEW_BANDS[2];
        m.vv = band[0];
        return band[0] + '-' + lr;
    }

    /* Người đang bay: nâng khỏi mặt đất, bóng ở lại dưới chân.
       fly_sword đứng trên phi kiếm; fly_step (Độ Kiếp) bước lên từng bậc sen sáng nở giữa trời; fly (Tán Tiên) lướt đi.
       Đang bay mà ra đòn, đỡ, né thì vẫn ở trên không: độ cao theo e.flying chứ không theo tư thế */
    const AIR = { fly_sword: 64, fly_step: 62, fly: 78 }, AIR_EASE_MS = 170;
    const airKind = e => (AIR[e.state] ? e.state : e.flying ? e.flyState || 'fly_sword' : null);
    const liftOf = e => (e ? e.dp ? e.dp.lift || 0 : entMemo.get(e)?.lift || 0 : 0);
    const STEP_MS = 760;
    const GLIDE = { idle: 1, walk: 1, run: 1, fly: 1, fly_sword: 1, fly_step: 1, hover: 1 };
    function airLift(e, now, seed, kind) {
        const t = now + seed * 1000;
        if (kind === 'fly_sword') return AIR.fly_sword + Math.sin(t / 420) * 2.6 - (e.wobble || 0) * 12 * Math.abs(Math.sin(t / 130));
        if (kind === 'fly') return AIR.fly + Math.sin(t / 560) * 4;
        const p = t % STEP_MS / STEP_MS;
        return AIR.fly_step + 15 * Math.pow(Math.sin(Math.PI * p), 0.75);
    }

    function drawUnderFoot(g, e, now, seed, lift, col, kind, bay = 0) {
        const Sp = SP(), t = now + seed * 1000, dir = Math.cos(Sp.facingAngle(e.facing)) < -0.05 ? -1 : 1;
        g.save();
        if (kind === 'fly_sword') {
            const wob = (e.wobble || 0) * Math.sin(t / 130) * 0.3;
            g.translate(e.x, e.y - lift + 1);
            g.scale(dir, 1);
            g.rotate(-0.06 + wob);
            g.globalCompositeOperation = 'lighter';
            glow(g, 0, 0, 40, '#7fd4ff', 0.34 + Math.sin(t / 160) * 0.08);
            g.globalCompositeOperation = 'source-over';
            Sp.swordShape(g, 88, 3.4, '#a9dcff');
        } else if (kind === 'fly_step') {
            /* Bậc sen dưới chân, rồi vòng khí bị đạp ra ở đầu nhịp, tản rộng rồi tan */
            if (typeof AnhSang !== 'undefined') AnhSang.bac(g, e, e.y - lift + 15 * Math.pow(Math.sin(Math.PI * (t % STEP_MS / STEP_MS)), 0.75), Math.floor(t / STEP_MS), now);
            for (const back of [0, 1]) {
                const p = (t % STEP_MS) / STEP_MS + back, k = clamp(p / 1.15, 0, 1);
                if (k >= 1) continue;
                const y = e.y - lift + 15 * Math.pow(Math.sin(Math.PI * (t % STEP_MS / STEP_MS)), 0.75) + 2 + back * 3, r = 9 + k * 30;
                g.strokeStyle = rgba('#e8f6ff', 0.75 * (1 - k));
                g.lineWidth = 3.2 * (1 - k) + 0.6;
                g.beginPath(); g.ellipse(e.x, y, r, r * 0.34, 0, 0, TAU); g.stroke();
                g.fillStyle = rgba('#cfeaff', 0.2 * (1 - k));
                g.fill();
                for (let i = 0; i < 6; i++) {
                    const a = i * TAU / 6 + 0.4;
                    g.fillStyle = rgba('#ffffff', 0.55 * (1 - k));
                    g.beginPath(); g.ellipse(e.x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.32 + k * 4, 5 * (1 - k * 0.5), 2.4 * (1 - k * 0.5), 0, 0, TAU); g.fill();
                }
            }
        } else {
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 4; i++) {
                const p = (t / 900 + i / 4) % 1;
                glow(g, e.x - dir * (6 + 34 * bay + p * (34 + 40 * bay)) + Math.sin(t / 300 + i * 2) * 4, e.y - lift + 2 - 20 * bay + i * 1.5, 11 * (1 - p) + 3, col, 0.34 * (1 - p));
            }
        }
        g.restore();
    }

    function drawEntity(g, e, now) {
        const kind = airKind(e), m = memoOf(entMemo, e, now), dress = ELEMENT_COLORS[elementOf(e.elements || SP().sourceOf(e).elements)] || '#d8ecff';
        if (e.dp) {
            /* Đấu Pháp đã nâng cả hình lên rồi: ở đây chỉ thêm vật dưới chân */
            if (!kind || (e.dp.lift || 0) < 8) return drawBody(g, e, now);
            drawUnderFoot(g, e, now, m.seed, 0, dress, kind, m.bay);
            return drawBody(g, e, now, true);
        }
        /* Cất cánh và đáp xuống lướt êm, không nhảy phắt */
        const want = kind && e.state !== 'dead' ? airLift(e, now, m.seed, kind) : 0;
        if (kind) m.airKind = kind;
        m.lift = (m.lift || 0) + (want - (m.lift || 0)) * (1 - Math.exp(-Math.max(0, now - (m.liftAt || now)) / AIR_EASE_MS));
        m.liftAt = now;
        const lift = m.lift;
        if (lift < 1) { m.lift = kind ? lift : 0; return drawBody(g, e, now); }
        const scale = TamVoc.NGUOI / 62, near = 1 - lift / 190;
        SP().shadow(g, e.x, e.y, 16 * scale * near, 5.5 * scale * near, 0.26);
        drawUnderFoot(g, e, now, m.seed, lift, dress, m.airKind, m.bay);
        g.save();
        g.translate(0, -lift);
        drawBody(g, e, now, true);
        g.restore();
        m.headH = (m.bodyH || 70) + lift + 6;
    }

    function drawBody(g, e, now, airborne = false) {
        const Sp = SP();
        const m = memoOf(entMemo, e, now);
        const src = Sp.sourceOf(e);
        const el = elementOf(e.elements || src.elements);
        const col = elementColor(el, '#d8d2c2');
        if (m.state !== e.state) {
            m.state = e.state;
            m.at = now;
            if (e.state === 'dodge') spawn('dodge', e.x, e.y);
            if (e.state === 'dead') { m.deadAt = now; spawn('death', e.x, e.y, { element: el }); }
            if (e.state === 'cast') spawn('cast', e.x, e.y, { element: el, radius: (e.r || 16) * 2.2 });
        }
        if (typeof e.hp === 'number') {
            if (m.hp != null && e.hp < m.hp - 1e-9) m.hitAt = now;
            m.hp = e.hp;
        }
        if (Math.hypot(e.x - m.lx, e.y - m.ly) > 0.3) { m.moveAt = now; m.dirX = e.x - m.lx; }
        m.lx = e.x; m.ly = e.y;
        const st = (now - m.at) / 1000;
        const dead = e.state === 'dead';
        const deathT = dead ? (now - m.deadAt) / 1000 : 0;
        if (dead && deathT >= 1.05) return;
        const boss = isBoss(e, src);
        const elite = !boss && (src.tier === 'Thống lĩnh' || src.tier === 'Tinh anh');
        const fig = Sp.figureOf(e, now), human = fig.type === 'char';
        /* co: bề thế của hiệu ứng, bóng đổ. Cỡ hình (scale) do TamVoc quyết định, không theo bán kính va chạm */
        const co = human ? TamVoc.nguoi(fig.look) * TamVoc.NGUOI / 62 : clamp((e.r || 16) / 16, 0.75, 2.4) * (boss ? 1.15 : 1) * (e.tam || 1);
        let ang = Sp.facingAngle(e.facing);
        if (e.facing == null && m.dirX) ang = m.dirX < 0 ? Math.PI : 0;
        const dir = Math.cos(ang) < -0.05 ? -1 : 1;
        const moving = e.state === 'move' || now - m.moveAt < 120;
        const foe = e.side === 'foe';
        const ht = (now - m.hitAt) / 1000;
        const pz = poseOf(e, m, now, st, moving, ht, dead);
        /* Đang bay: càng nhanh càng ngả người. Ra đòn, trúng đòn thì giữ nguyên tư thế của đòn */
        const glide = airborne && fig.type === 'char' && typeof DangBay !== 'undefined' && GLIDE[pz.pose] ? DangBay.kieu(m.airKind || airKind(e)) : null;
        const want = glide ? (now - m.moveAt < 160 ? 1 : 0.18) : 0;
        m.bay = (m.bay || 0) + (want - (m.bay || 0)) * (1 - Math.exp(-Math.max(0, now - (m.bayAt || now)) / 190));
        m.bayAt = now;
        /* Đứng yên giữa trời thì thả lỏng, không vung tay đạp chân */
        if (glide && pz.pose !== 'fly_step') pz.pose = glide === 'kiem' ? 'fly_sword' : m.bay > 0.45 ? 'fly' : 'hover';
        let rec = Sp.frameFor(fig, {
            state: pz.pose, t: pz.t, castType: e.castType || e.anim?.type || e.anim?.castType || null,
            castSkill: e.castSkill || e.anim?.skill || null, castPose: e.castPose || e.anim?.pose || null, castHold: e.castHold || null, chargeK: e.chargeK,
            facing: glide && m.bay > 0.3 && Math.abs(Math.sin(ang)) < 0.93 ? `side-${dir < 0 ? 'left' : 'right'}` : viewFacing(m, ang, dir, fig.type === 'char'), rim: foe ? '#f0c9b4' : '#e6f1f4'
        });
        if (glide && rec) rec = DangBay.uon(rec, glide, m.airKind === 'fly_step' ? m.bay * 0.5 : m.bay);
        const scale = human ? e.tam || TamVoc.nguoi(fig.look) : TamVoc.thu(rec, co);
        const w = ACTION_SPRITE_W * co;
        const h = (rec ? rec.height : ACTION_SPRITE_H) * scale;
        /* Đỉnh đầu cho nhãn tên: vươn cao thì theo ngay, thấp xuống thì hạ từ từ để nhãn không giật theo từng khung */
        m.bodyH = h;
        m.headH = m.headH == null || h > m.headH ? h : m.headH + (h - m.headH) * 0.05;

        if (e.telegraph) drawTelegraph(g, e.telegraph, e.telegraph.progress ?? 0.5, now);
        if (!dead) {
            if (boss) {
                if (rec && rec.tails) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, e.x, e.y - h * 0.7, h * 1.6, rec.aura || '#bfe0ff', 0.26 + Math.sin(now / 380) * 0.06); g.restore(); }
                else if (fig.type === 'char' && typeof ActionBestiary !== 'undefined' && (() => { const v = ActionBestiary.variantOf(fig.name || e.name || src.name, src.kind || e.kind, true); return v.shape === 'fox' && v.tails > 1 && (m.tails = v.tails); })()) drawTails(g, e.x, e.y, w, h, now, m.tails, '#cfe6ff');
                else drawInkAura(g, e.x, e.y, human ? w * 1.35 : w, human ? h * 1.15 : h, now, src.look?.aura || rec?.aura || col, m.seed);
            } else if (elite) drawInkAura(g, e.x, e.y, w * 0.8, h * 0.8, now, src.tier === 'Thống lĩnh' ? '#f2c87a' : '#a8d0e8', m.seed);
            if (fig.type === 'char' && rec && rec.aura && !boss) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, e.x, e.y - h * 0.55, h * 0.62, rec.aura, 0.14 + Math.sin(now / 420) * 0.03); g.restore(); }
        }
        if (e.state === 'cast' && !dead) {
            g.save();
            g.globalCompositeOperation = 'lighter';
            runeCircle(g, e.x, e.y, w * 0.85, now / 600, col, 0.7);
            glow(g, e.x, e.y - h * 0.5, w * 0.7, col, 0.35 + Math.sin(now / 90) * 0.1);
            g.restore();
            if (due(m, now, 70)) emit(e.x + (Math.random() - 0.5) * w, e.y, 0, -70, 0.7, 2, col, K.GLOW, { drag: 0 });
        }
        if (!airborne) Sp.shadow(g, e.x, e.y, 17 * co * (e.state === 'dodge' ? 0.8 : 1), 6 * co);
        if (!dead && rec && typeof AnhSang !== 'undefined') AnhSang.bong(g, rec, e.x, e.y, scale, airborne ? liftOf(e) : 0);
        if (e.state === 'dodge' || now - m.trailAt < 220) {
            if (e.state === 'dodge' && (!m.trail.length || now - m.trail[m.trail.length - 1].t > 28)) {
                m.trail.push({ x: e.x, y: e.y, t: now });
                if (m.trail.length > 6) m.trail.shift();
                m.trailAt = now;
            }
            const ghost = rec && Sp.tinted(rec.canvas, rgba(col === '#d8d2c2' ? '#bfd8e8' : col, 1), rec.key);
            m.trail.forEach(q => {
                const a = 1 - (now - q.t) / 240;
                if (a > 0 && ghost) Sp.drawFrame(g, rec, q.x, q.y, { scale, alpha: a * 0.35, canvas: ghost });
            });
        } else if (m.trail.length) m.trail.length = 0;

        if (dead) {
            if (!rec) return;
            const fall = rec.state === 'death' && deathT > 0.45;
            if (fall) Sp.dissolveFrame(g, rec, e.x, e.y, scale, clamp((deathT - 0.45) / 0.6, 0, 1), m.seed);
            else Sp.drawFrame(g, rec, e.x, e.y, { scale });
            return;
        }
        let ox = 0, oy = 0, alpha = 1;
        switch (e.state) {
            case 'dodge':
                alpha = 0.85;
                break;
            case 'attack': {
                const k = clamp(st / 0.28, 0, 1);
                const lunge = Math.sin(k * Math.PI) * 4 * co;
                ox = Math.cos(ang) * lunge;
                oy = Math.sin(ang) * lunge * 0.5;
                break;
            }
            case 'cast':
                oy = -(3 + Math.sin(now / 200) * 1.5);
                break;
            case 'stagger':
                ox = Math.sin(now / 22) * 2;
                break;
            case 'parry':
                ox = -Math.cos(ang) * 2;
                break;
        }
        if (ht < 0.12) ox += (Math.random() - 0.5) * 2;
        const x = e.x + ox, y = e.y + oy;
        const sq = ht < 0.22 ? Math.sin((ht / 0.22) * Math.PI) * (1 - ht / 0.22) : 0;
        const opts = { scale, alpha, sx: 1 + sq * 0.12, sy: 1 - sq * 0.1 };
        /* Vòng sau đầu theo cảnh giới: người chơi, NPC và địch hình người; theo sát khung hình, kể cả lúc lao tới hay né */
        const ring = rec && fig.type === 'char' && typeof LinhQuang !== 'undefined'
            ? () => LinhQuang.behind(g, fig.look, rec, x, y, scale, now, { me: !(e.look || src.look) && e.side === 'player', memo: m }) : null;
        const ringOver = ring && LinhQuang.overBack(rec);
        if (ring && !ringOver) ring();
        const tien = rec && fig.type === 'char' && !boss && typeof TienKhi !== 'undefined' ? TienKhi : null;
        tien?.back(g, e, fig.look, rec, x, y, scale, now);
        if (rec) {
            Sp.drawFrame(g, rec, x, y, opts);
            if (ht < 0.14) Sp.drawFrame(g, rec, x, y, { ...opts, alpha: (1 - ht / 0.14) * 0.85, canvas: Sp.tinted(rec.canvas, '#ffffff', rec.key) });
            if (ringOver) ring();
            tien?.front(g, e, fig.look, rec, x, y, scale, now);
        } else Sp.drawSprite(g, null, x, y, { w, h, color: foe ? '#6a5a5a' : '#5a6a72' });

        const status = statusNames(e);
        if (status && rec) {
            if (/freeze|frozen|slow|chill|băng/.test(status)) Sp.drawFrame(g, rec, x, y, { ...opts, alpha: 0.35, canvas: Sp.tinted(rec.canvas, '#bfe3f7', rec.key) });
            if (/poison|độc/.test(status)) Sp.drawFrame(g, rec, x, y, { ...opts, alpha: 0.25, canvas: Sp.tinted(rec.canvas, '#9ac860', rec.key) });
        }
        if (status) {
            if (/burn|fire|hỏa|thiêu/.test(status) && due(m, now, 90)) emit(e.x + (Math.random() - 0.5) * w * 0.6, e.y - Math.random() * h * 0.7, 0, -50, 0.5, 2.5, '#f2904a', K.EMBER);
            if (/shield|hộ|thuẫn/.test(status)) {
                g.save();
                g.globalCompositeOperation = 'lighter';
                g.strokeStyle = rgba('#bfe3f7', 0.5 + Math.sin(now / 200) * 0.15);
                g.lineWidth = 1.6;
                g.beginPath();
                g.ellipse(e.x, e.y - h * 0.45, w * 0.62, h * 0.62, 0, 0, TAU);
                g.stroke();
                glow(g, e.x, e.y - h * 0.45, h * 0.65, '#8cc4e0', 0.15);
                g.restore();
            }
            if (/silence/.test(status)) drawSilence(g, e.x, e.y - h * 0.95 - 10, now);
            if (/haste|rage|cuồng|tốc/.test(status) && !/buffspeed/.test(status)) {
                g.save();
                g.globalCompositeOperation = 'lighter';
                glow(g, e.x, e.y - h * 0.4, h * 0.6, '#f2d68a', 0.2 + Math.sin(now / 150) * 0.06);
                g.restore();
            }
            drawStatusMarks(g, e, x, y, w, h, now, m);
        }

        if (e.state === 'attack') {
            const k = clamp(st / 0.28, 0, 1);
            if (e.ranged || e.attackKind === 'ranged') {
                if (k < 0.4) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, e.x + Math.cos(ang) * w * 0.5, e.y - h * 0.5 + Math.sin(ang) * w * 0.3, 18 * co, col, 1 - k / 0.4); g.restore(); }
            } else if (k < 1) {
                const reach = (e.reach || e.range || 40 * co);
                const spread = 1.25;
                const p = Math.min(1, k * 1.8);
                g.save();
                brushArc(g, e.x, e.y - h * 0.32, reach * 0.85, ang - spread * dir, ang - spread * dir + spread * 2 * dir * p, reach * 0.36, foe ? '#5a1a1a' : col, 1 - Math.max(0, k - 0.55) / 0.45, foe ? '#f0b0a0' : '#ffffff');
                g.restore();
            }
        }
        if (e.state === 'parry') {
            const k = clamp(st / 0.25, 0, 1);
            g.save();
            g.globalCompositeOperation = 'lighter';
            g.strokeStyle = rgba('#fff4d8', 1 - k);
            g.lineWidth = 3 * (1 - k) + 1;
            g.beginPath();
            g.ellipse(e.x, e.y - h * 0.45, w * (0.5 + k * 0.5), h * (0.45 + k * 0.4), 0, 0, TAU);
            g.stroke();
            g.lineWidth = 4;
            g.strokeStyle = rgba('#ffffff', 0.9 * (1 - k * 0.5));
            g.beginPath();
            g.arc(e.x, e.y - h * 0.45, w * 0.7, ang - 0.9, ang + 0.9);
            g.stroke();
            glow(g, e.x + Math.cos(ang) * w * 0.7, e.y - h * 0.45 + Math.sin(ang) * w * 0.7, 20, '#fff4d8', 1 - k);
            g.restore();
        }
        if (e.state === 'stagger' || /stun|choáng/.test(status)) {
            g.save();
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) {
                const a = now / 220 + i * TAU / 3;
                g.fillStyle = rgba('#f2e6a0', 0.9);
                starPath(g, e.x + Math.cos(a) * w * 0.35, e.y - h - 2 + Math.sin(a) * 4, 4, 5, 0.45, a);
                g.fill();
            }
            g.restore();
        }

        if (!e.noBar && (e.side !== 'player' || e.showBar)) {
            const bw = (boss ? 64 : 42) * Math.min(1.4, clamp((e.r || 16) / 16, 0.75, 2.4) * (boss ? 1.15 : 1));
            hpBar(g, e, m, e.x, e.y - h - 10, bw, foe, boss);
            const name = e.name || src.name;
            if ((boss || elite) && name) {
                g.font = `${boss ? 14 : 12}px ${ACTION_TEXT_FONT}`;
                g.textAlign = 'center';
                g.lineWidth = 3;
                g.strokeStyle = 'rgba(10,12,14,.8)';
                g.strokeText(name, e.x, e.y - h - 15);
                g.fillStyle = boss ? '#f0c8b8' : '#e8dcc0';
                g.fillText(name, e.x, e.y - h - 15);
            }
        }
    }

    /* ===========================================================
       NGÔN NGỮ HÌNH ẢNH CHIÊU THỨC
       - Lúc cast: chữ hệ (金木水火土混) bật lên trên đầu, trận văn dưới chân theo màu hệ, chiêu ghép hai vòng ngược chiều.
       - Gợi ý đường đi theo kiểu chiêu: đạn thẳng = mũi tên, tia = dải sáng mở trước, quạt = hình nón,
         vùng = tâm ngắm, quanh thân = vòng lan, lao tới = đường nét đứt, buff/hồi/khiên = hào quang riêng.
       - Trạng thái trên mục tiêu có dấu riêng; Tâm pháp ◇ kích hoạt thì nháy hình thoi nhẹ.
       Tất cả là hình (shape) ngắn hạn, dùng chung bể shape/hạt có giới hạn.
    =========================================================== */
    const ELEMENT_GLYPH = { Kim: '金', 'Mộc': '木', 'Thủy': '水', 'Hỏa': '火', 'Thổ': '土', 'Hỗn Nguyên': '混' };
    const HU_VO_TINT = '#b388ff';
    const HOSTILE_TINT = '#e8402e';
    const CUE_OF_TYPE = {
        bolt: 'line', swarm: 'line', beam: 'beam', chain: 'chain', dash: 'dash', wave: 'wave', fan: 'fan',
        blast: 'reticle', rain: 'rain', vortex: 'vortex', trap: 'trap', summon: 'summon',
        nova: 'nova', orbit: 'orbit', shield: 'ward', heal: 'bloom', buff: 'surge'
    };
    const PARTICLE_OF_EL = { Kim: K.SPARK, 'Mộc': K.LEAF, 'Thủy': K.DROP, 'Hỏa': K.EMBER, 'Thổ': K.SHARD, 'Hỗn Nguyên': K.STAR };

    function cueColors(def, hostile) {
        const els = elementList(def);
        const c1 = def.huVo ? HU_VO_TINT : elementColor(els[0], '#e8e4d8');
        const c2 = els[1] ? ELEMENT_COLORS[els[1]] : (def.huVo ? '#e0d0ff' : c1);
        return { els, c1, c2, aim: hostile ? HOSTILE_TINT : c1 };
    }

    /* Gọi mỗi lần một chiêu chủ động được phát (người, quái, bản phát lại PvP) */
    function castCue(c, def, aim, p) {
        if (!c || !def) return;
        p = p || def.params || {};
        const hostile = c.side === 'foe';
        const { els, c1, c2, aim: ac } = cueColors(def, hostile);
        const tier = Math.min(6, def.tier || 0);
        const fused = !!def.fused;
        const big = 1 + tier * 0.08 + (fused ? 0.3 : 0) + (def.cat === 'U' || def.relic ? 0.25 : 0);
        const r = (c.r || 16);
        const tx = aim ? aim.x : c.x + Math.cos(c.facing || 0) * 100, ty = aim ? aim.y : c.y + Math.sin(c.facing || 0) * 100;
        const ang = Math.atan2(ty - c.y, tx - c.x);
        const dist = Math.hypot(tx - c.x, ty - c.y);
        addShape({ kind: 'cue', cue: 'flare', x: c.x, y: c.y, follow: c, r, color: c1, color2: c2, glyph: ELEMENT_GLYPH[els[0]] || '氣', glyph2: fused && els[1] ? ELEMENT_GLYPH[els[1]] : null, big, fused, dur: 0.75 + tier * 0.05 });
        addShape({ kind: 'cue', cue: 'sigil', ground: true, x: c.x, y: c.y, follow: c, r: r * 2.6 * big, color: c1, color2: c2, fused, dur: 0.6 });
        burst(c.x, c.y - r, Math.round(6 + tier * 1.5 + (fused ? 6 : 0)), { colors: fused ? [c1, c2, '#ffffff'] : [c1, '#ffffff'], kinds: [PARTICLE_OF_EL[els[0]] || K.GLOW, K.GLOW], speed: 90, life: 0.55, size: 2.4, up: -50, jitter: r, drag: 2 });
        if (fused) addShape({ kind: 'star', x: c.x, y: c.y - r * 1.6, r: 60, color: '#ffffff', dur: 0.32 });
        const cue = def.relicFx ? null : CUE_OF_TYPE[def.type];
        if (!cue) return;
        const base = { kind: 'cue', cue, ground: true, x: c.x, y: c.y, ang, color: ac, color2: c2, fused, hostile };
        switch (cue) {
            case 'line': addShape({ ...base, len: Math.min(p.range || 520, 320), wid: (p.radius || 14) * 1.4, dur: 0.38 }); break;
            case 'beam': addShape({ ...base, len: p.range || 700, wid: p.width || 28, dur: 0.42 }); break;
            case 'chain': addShape({ ...base, len: Math.min(p.range || 460, Math.max(80, dist)), wid: 10, dur: 0.35 }); break;
            case 'dash': addShape({ ...base, len: Math.min(p.distance || 230, Math.max(40, dist)), wid: (p.width || 30) * 1.2, dur: 0.45 }); break;
            case 'wave': addShape({ ...base, len: (p.step || 80) * (p.segments || 4), wid: (p.radius || 60) * 1.4, n: p.segments || 4, dur: 0.5 }); break;
            case 'fan': addShape({ ...base, len: Math.min(p.range || 480, 260), spread: Math.min(TAU, p.spread || 0.6), n: p.count || 3, dur: 0.4 }); break;
            case 'reticle': case 'rain': case 'vortex': case 'trap': case 'summon': {
                const lim = p.range || 420, k = dist > lim ? lim / dist : 1;
                const px = cue === 'summon' && p.follow ? c.x : c.x + (tx - c.x) * k, py = cue === 'summon' && p.follow ? c.y : c.y + (ty - c.y) * k;
                const R = cue === 'trap' ? (p.spreadR || 40) + (p.trigger || 40) : cue === 'summon' ? 34 : (p.radius || 80);
                addShape({ ...base, x: px, y: py, R, n: p.count || p.strikes || 1, dur: cue === 'rain' ? Math.max(0.6, (p.duration || 2) + (p.delay || 0)) : 0.6 });
                if (cue !== 'summon' || !p.follow) addShape({ ...base, cue: 'tether', x: c.x, y: c.y, x2: px, y2: py, dur: 0.3 });
                break;
            }
            case 'nova': addShape({ ...base, R: p.radius || 150, n: p.rings || 1, dur: 0.4 }); break;
            case 'orbit': addShape({ ...base, follow: c, R: p.orbitR || 80, n: p.blades || 4, dur: 0.6 }); break;
            case 'ward': case 'bloom': case 'surge': addShape({ ...base, ground: false, follow: c, r, dur: cue === 'ward' ? 0.8 : 1.0 }); break;
        }
    }

    /* Tâm pháp ◇ tự phát: hình thoi sáng nhẹ trên vai và vòng mỏng dưới chân */
    function tamCue(c, def) {
        if (!c || !def) return;
        const { c1 } = cueColors(def, false);
        addShape({ kind: 'cue', cue: 'tam', x: c.x, y: c.y, follow: c, r: c.r || 16, color: c1, glyph: ELEMENT_GLYPH[elementOf(def.element)] || '◇', dur: 0.7 });
        addShape({ kind: 'ring', x: c.x, y: c.y, r: 6, r2: (c.r || 16) * 2.4, color: c1, dur: 0.4, width: 1.6, flat: true, ground: true });
    }

    function followPos(s) {
        if (s.follow && s.follow.state !== 'dead') { s.x = s.follow.x; s.y = s.follow.y; }
        return s;
    }

    function arrowHead(g, x, y, ang, size) {
        g.beginPath();
        g.moveTo(x + Math.cos(ang) * size, y + Math.sin(ang) * size);
        g.lineTo(x + Math.cos(ang + 2.5) * size, y + Math.sin(ang + 2.5) * size);
        g.lineTo(x + Math.cos(ang - 2.5) * size, y + Math.sin(ang - 2.5) * size);
        g.closePath();
    }

    function drawCue(g, s, k, a, now) {
        followPos(s);
        const ease = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3);
        g.globalCompositeOperation = 'lighter';
        switch (s.cue) {
            case 'flare': {
                const h = s.r * 4.2 * (s.follow && s.follow.r ? 1 : 1);
                const y = s.y - h - 8 - ease * 14;
                glow(g, s.x, s.y - h * 0.45, s.r * 2.2 * s.big, s.color, 0.45 * a);
                if (s.big > 1.25) {
                    const pg = g.createLinearGradient(s.x, s.y - 260, s.x, s.y);
                    pg.addColorStop(0, rgba(s.color, 0)); pg.addColorStop(1, rgba('#ffffff', 0.35 * a));
                    g.fillStyle = pg;
                    g.fillRect(s.x - s.r * 0.6 * s.big, s.y - 260, s.r * 1.2 * s.big, 260);
                }
                const size = Math.round(18 * s.big * (0.7 + ease * 0.3));
                const glyphs = s.glyph2 ? [[s.glyph, s.color, -size * 0.62], [s.glyph2, s.color2, size * 0.62]] : [[s.glyph, s.color, 0]];
                g.globalCompositeOperation = 'source-over';
                g.font = `${size}px ${ACTION_FX_FONT}`;
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                glyphs.forEach(([ch, col, dx]) => {
                    g.globalAlpha = Math.min(1, a * 1.6);
                    g.lineWidth = 4;
                    g.strokeStyle = 'rgba(10,12,14,.8)';
                    g.strokeText(ch, s.x + dx, y);
                    g.fillStyle = col;
                    g.fillText(ch, s.x + dx, y);
                });
                g.globalAlpha = 1;
                g.globalCompositeOperation = 'lighter';
                if (s.glyph2) {
                    g.strokeStyle = rgba('#ffffff', 0.7 * a);
                    g.lineWidth = 1.5;
                    jagged(g, s.x - size * 0.25, y, s.x + size * 0.25, y, 4, 4, Math.floor(now / 60));
                    g.stroke();
                }
                g.textBaseline = 'alphabetic';
                break;
            }
            case 'sigil': {
                runeCircle(g, s.x, s.y, s.r * (0.55 + ease * 0.45), now / 500, s.color, 0.75 * a, 5);
                if (s.fused) runeCircle(g, s.x, s.y, s.r * (0.75 + ease * 0.5), -now / 380, s.color2, 0.7 * a, 6);
                glow(g, s.x, s.y, s.r, s.color, 0.25 * a);
                break;
            }
            case 'tam': {
                const y = s.y - s.r * 3.2 - ease * 18;
                const d = 7 + ease * 4;
                g.strokeStyle = rgba(s.color, 0.9 * a);
                g.lineWidth = 1.8;
                g.beginPath(); g.moveTo(s.x + s.r * 1.4, y - d); g.lineTo(s.x + s.r * 1.4 + d * 0.7, y); g.lineTo(s.x + s.r * 1.4, y + d); g.lineTo(s.x + s.r * 1.4 - d * 0.7, y); g.closePath(); g.stroke();
                glow(g, s.x + s.r * 1.4, y, 12, s.color, 0.6 * a);
                break;
            }
            case 'tether': {
                g.setLineDash([4, 6]);
                g.lineDashOffset = -now / 20;
                g.strokeStyle = rgba(s.color, 0.45 * a);
                g.lineWidth = 1.5;
                g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x2, s.y2); g.stroke();
                g.setLineDash([]);
                break;
            }
            case 'line': case 'beam': case 'chain': case 'dash': case 'wave': {
                g.save();
                g.translate(s.x, s.y);
                g.rotate(s.ang);
                g.scale(1, 0.85);
                const L = s.len * ease, W = s.wid;
                if (s.cue === 'beam') {
                    const grad = g.createLinearGradient(0, -W, 0, W);
                    grad.addColorStop(0, rgba(s.color, 0)); grad.addColorStop(0.5, rgba(s.color, 0.55 * a)); grad.addColorStop(1, rgba(s.color, 0));
                    g.fillStyle = grad;
                    g.fillRect(0, -W, L, W * 2);
                    g.strokeStyle = rgba('#ffffff', 0.8 * a);
                    g.lineWidth = 1.5;
                    g.beginPath(); g.moveTo(0, -W / 2); g.lineTo(L, -W / 2); g.moveTo(0, W / 2); g.lineTo(L, W / 2); g.stroke();
                } else if (s.cue === 'chain') {
                    g.strokeStyle = rgba(s.color, 0.75 * a);
                    g.lineWidth = 2;
                    jagged(g, 0, 0, L, 0, 7, 9, Math.floor(now / 70));
                    g.stroke();
                    glow(g, L, 0, 16, s.color, 0.7 * a);
                } else if (s.cue === 'dash') {
                    g.fillStyle = rgba(s.color, 0.12 * a);
                    g.fillRect(0, -W / 2, L, W);
                    g.setLineDash([10, 7]);
                    g.lineDashOffset = -now / 15;
                    g.strokeStyle = rgba(s.color, 0.8 * a);
                    g.lineWidth = 2;
                    g.beginPath(); g.moveTo(0, -W / 2); g.lineTo(L, -W / 2); g.moveTo(0, W / 2); g.lineTo(L, W / 2); g.stroke();
                    g.setLineDash([]);
                    g.fillStyle = rgba(s.color, 0.85 * a);
                    arrowHead(g, L + 6, 0, 0, W * 0.45); g.fill();
                } else if (s.cue === 'wave') {
                    const n = Math.max(2, s.n);
                    for (let i = 1; i <= n; i++) {
                        const u = (s.len / n) * i;
                        if (u > L + 1) break;
                        g.strokeStyle = rgba(s.color, (0.35 + 0.5 * i / n) * a);
                        g.lineWidth = 3;
                        g.beginPath(); g.moveTo(u - W * 0.25, -W * 0.5); g.quadraticCurveTo(u + W * 0.15, 0, u - W * 0.25, W * 0.5); g.stroke();
                    }
                } else {
                    const grad = g.createLinearGradient(0, 0, L, 0);
                    grad.addColorStop(0, rgba(s.color, 0.05)); grad.addColorStop(1, rgba(s.color, 0.6 * a));
                    g.fillStyle = grad;
                    g.beginPath(); g.moveTo(0, -W * 0.15); g.lineTo(L, -W * 0.45); g.lineTo(L, W * 0.45); g.lineTo(0, W * 0.15); g.closePath(); g.fill();
                    g.fillStyle = rgba(s.color, 0.9 * a);
                    arrowHead(g, L + W * 0.6, 0, 0, W * 0.7); g.fill();
                }
                if (s.fused) { g.strokeStyle = rgba(s.color2, 0.6 * a); g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= L; x += 8) { const y = Math.sin(x * 0.06 - now / 60) * W * 0.6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
                g.restore();
                break;
            }
            case 'fan': {
                const half = s.spread / 2, R = s.len * ease, full = s.spread >= TAU - 0.01;
                g.save();
                g.translate(s.x, s.y);
                g.scale(1, 0.85);
                g.fillStyle = rgba(s.color, 0.14 * a);
                g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, s.ang - half, s.ang + half); g.closePath(); g.fill();
                g.strokeStyle = rgba(s.color, 0.7 * a);
                g.lineWidth = 1.6;
                const n = Math.max(1, s.n);
                for (let i = 0; i < n; i++) {
                    const t = full ? s.ang + (i / n) * TAU : s.ang + (n === 1 ? 0 : (i / (n - 1) - 0.5) * s.spread);
                    g.beginPath(); g.moveTo(Math.cos(t) * R * 0.25, Math.sin(t) * R * 0.25); g.lineTo(Math.cos(t) * R, Math.sin(t) * R); g.stroke();
                    g.fillStyle = rgba(s.color, 0.85 * a);
                    arrowHead(g, Math.cos(t) * (R + 6), Math.sin(t) * (R + 6), t, 7); g.fill();
                }
                g.restore();
                break;
            }
            case 'reticle': case 'rain': case 'vortex': case 'trap': case 'summon': {
                const R = s.R;
                const pulse = 0.6 + 0.4 * Math.sin(now / 80);
                const fade = s.cue === 'rain' ? Math.min(1, a * 4) : a;
                g.save();
                g.translate(s.x, s.y);
                g.scale(1, 0.8);
                g.strokeStyle = rgba(s.color, 0.8 * fade);
                g.lineWidth = 2;
                g.beginPath(); g.arc(0, 0, R * (0.4 + ease * 0.6), 0, TAU); g.stroke();
                g.fillStyle = rgba(s.color, 0.08 * fade);
                g.fill();
                if (s.cue === 'vortex') {
                    for (let i = 0; i < 3; i++) {
                        const a0 = -now / 260 + i * TAU / 3;
                        g.beginPath();
                        for (let u = 0; u <= 1; u += 0.1) { const rr = R * (1 - u * 0.8), aa = a0 + u * 2.2; u ? g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : g.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
                        g.stroke();
                    }
                } else if (s.cue === 'trap') {
                    const n = Math.max(1, s.n);
                    for (let i = 0; i < n; i++) { const t = i / n * TAU; const d = n > 1 ? R * 0.45 : 0; g.fillStyle = rgba(s.color, 0.85 * fade); starPath(g, Math.cos(t) * d, Math.sin(t) * d, 6, 4, 0.4, now / 400); g.fill(); }
                } else if (s.cue === 'summon') {
                    g.rotate(now / 700);
                    for (let j = 0; j < 2; j++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const t = j * Math.PI / 3 + i * TAU / 3; i ? g.lineTo(Math.cos(t) * R, Math.sin(t) * R) : g.moveTo(Math.cos(t) * R, Math.sin(t) * R); } g.stroke(); }
                } else {
                    const tick = R * (0.25 + 0.1 * pulse);
                    for (let i = 0; i < 4; i++) {
                        const t = i * Math.PI / 2 + Math.PI / 4;
                        g.beginPath(); g.moveTo(Math.cos(t) * (R + tick), Math.sin(t) * (R + tick)); g.lineTo(Math.cos(t) * (R - tick * 0.4), Math.sin(t) * (R - tick * 0.4)); g.stroke();
                    }
                    g.fillStyle = rgba(s.color, 0.9 * fade);
                    g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill();
                    if (s.cue === 'rain') {
                        for (let i = 0; i < 5; i++) {
                            const u = ((now / 400 + i / 5) % 1), t = hash(i * 13 + 1) * TAU, d = hash(i * 7 + 2) * R * 0.85;
                            g.strokeStyle = rgba(s.color, 0.6 * fade * (1 - u));
                            g.beginPath(); g.moveTo(Math.cos(t) * d, Math.sin(t) * d - 40 * (1 - u) - 14); g.lineTo(Math.cos(t) * d, Math.sin(t) * d - 40 * (1 - u)); g.stroke();
                        }
                    }
                }
                g.restore();
                break;
            }
            case 'nova': {
                const R = s.R * ease;
                g.save();
                g.translate(s.x, s.y);
                g.scale(1, 0.8);
                g.strokeStyle = rgba(s.color, 0.85 * a);
                g.lineWidth = 3;
                g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
                g.lineWidth = 2;
                for (let i = 0; i < 12; i++) { const t = i * TAU / 12; g.beginPath(); g.moveTo(Math.cos(t) * R * 0.86, Math.sin(t) * R * 0.86); g.lineTo(Math.cos(t) * R * 1.08, Math.sin(t) * R * 1.08); g.stroke(); }
                for (let j = 1; j < s.n; j++) { g.globalAlpha = 0.5; g.beginPath(); g.arc(0, 0, R * (1 - j * 0.22), 0, TAU); g.stroke(); g.globalAlpha = 1; }
                g.restore();
                break;
            }
            case 'orbit': {
                g.save();
                g.translate(s.x, s.y);
                g.scale(1, 0.62);
                g.setLineDash([6, 8]);
                g.strokeStyle = rgba(s.color, 0.6 * a);
                g.lineWidth = 2;
                g.beginPath(); g.arc(0, 0, s.R * ease, 0, TAU); g.stroke();
                g.setLineDash([]);
                for (let i = 0; i < s.n; i++) { const t = now / 300 + i * TAU / s.n; glow(g, Math.cos(t) * s.R * ease, Math.sin(t) * s.R * ease, 10, s.color, 0.9 * a); }
                g.restore();
                break;
            }
            case 'ward': {
                const h = s.r * 3.6, cy = s.y - h * 0.5, R = s.r * 1.9 * (0.6 + ease * 0.4);
                g.strokeStyle = rgba(s.color, 0.9 * a);
                g.lineWidth = 2.4;
                g.beginPath();
                for (let i = 0; i <= 6; i++) { const t = i * TAU / 6 + Math.PI / 6; const px = s.x + Math.cos(t) * R, py = cy + Math.sin(t) * R * 1.15; i ? g.lineTo(px, py) : g.moveTo(px, py); }
                g.stroke();
                glow(g, s.x, cy, R * 1.2, s.color, 0.3 * a);
                break;
            }
            case 'bloom': {
                const h = s.r * 3.6;
                for (let i = 0; i < 4; i++) {
                    const u = (k * 1.3 + i / 4) % 1, px = s.x + Math.sin(i * 2.3) * s.r * 1.2, py = s.y - u * h * 1.2;
                    g.fillStyle = rgba(s.color, (1 - u) * a);
                    g.fillRect(px - 1.5, py - 6, 3, 12);
                    g.fillRect(px - 6, py - 1.5, 12, 3);
                }
                glow(g, s.x, s.y - h * 0.4, h * 0.7, s.color, 0.3 * a);
                break;
            }
            case 'surge': {
                const h = s.r * 3.6;
                g.strokeStyle = rgba(s.color, 0.9 * a);
                g.lineWidth = 3;
                for (let i = 0; i < 3; i++) {
                    const u = (k * 1.6 + i / 3) % 1, py = s.y - h * 0.2 - u * h;
                    g.globalAlpha = 1 - u;
                    g.beginPath(); g.moveTo(s.x - 10, py + 7); g.lineTo(s.x, py - 3); g.lineTo(s.x + 10, py + 7); g.stroke();
                }
                g.globalAlpha = 1;
                glow(g, s.x, s.y - h * 0.4, h * 0.75, s.color, 0.3 * a);
                break;
            }
        }
    }

    /* Dấu trạng thái trên thân: mỗi loại một hình riêng để biết mục tiêu đang bị gì */
    const STATUS_BADGE = {
        root: ['定', '#9cc98a'], slow: ['緩', '#8cc4e0'], freeze: ['冰', '#bfe3f7'], stun: ['暈', '#f2e6a0'], burn: ['焚', '#ef8a5a'],
        poison: ['毒', '#9ac860'], vulnerable: ['破', '#f07070'], silence: ['封', '#dc9cc4'],
        buffAtk: ['攻', '#f2a860'], buffSpeed: ['疾', '#a8e0d0'], thorns: ['棘', '#c8e090'], shield: ['盾', '#bfe3f7'], regen: ['春', '#a8e090']
    };
    const STATUS_ORDER = ['stun', 'root', 'freeze', 'slow', 'silence', 'vulnerable', 'burn', 'poison', 'buffAtk', 'buffSpeed', 'thorns', 'shield', 'regen'];

    /* Trạng thái đã được sàn đấu lọc theo hạn mỗi nhịp, nên chỉ cần đọc loại */
    function statusKinds(e) {
        const out = new Set();
        if (Array.isArray(e.statuses)) e.statuses.forEach(s => { if (s && s.kind) out.add(s.kind); });
        if ((e.shield || 0) > 0) out.add('shield');
        return out;
    }

    function drawStatusMarks(g, e, x, y, w, h, now, m) {
        const kinds = statusKinds(e);
        if (!kinds.size) return;
        g.save();
        g.globalCompositeOperation = 'lighter';
        if (kinds.has('root')) {
            g.strokeStyle = rgba('#9cc98a', 0.85);
            g.lineWidth = 2.2;
            for (let i = 0; i < 4; i++) {
                const a0 = i * TAU / 4 + now / 900;
                g.beginPath();
                for (let u = 0; u <= 1; u += 0.125) { const aa = a0 + u * 3.2, rr = w * 0.42; const px = x + Math.cos(aa) * rr, py = y - u * h * 0.32 + Math.sin(aa) * rr * 0.3; u ? g.lineTo(px, py) : g.moveTo(px, py); }
                g.stroke();
            }
        }
        if (kinds.has('slow') || kinds.has('freeze')) {
            g.strokeStyle = rgba('#bfe3f7', 0.6 + 0.2 * Math.sin(now / 200));
            g.lineWidth = 1.6;
            g.beginPath(); g.ellipse(x, y, w * 0.55, w * 0.2, 0, 0, TAU); g.stroke();
            for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + now / 1500; g.beginPath(); g.moveTo(x + Math.cos(t) * w * 0.45, y + Math.sin(t) * w * 0.16); g.lineTo(x + Math.cos(t) * w * 0.62, y + Math.sin(t) * w * 0.22); g.stroke(); }
        }
        if (kinds.has('freeze')) {
            g.fillStyle = rgba('#dff2ff', 0.18);
            g.strokeStyle = rgba('#e8f6ff', 0.55);
            g.beginPath(); g.moveTo(x - w * 0.42, y); g.lineTo(x - w * 0.5, y - h * 0.6); g.lineTo(x - w * 0.15, y - h * 0.95); g.lineTo(x + w * 0.3, y - h * 0.82); g.lineTo(x + w * 0.48, y - h * 0.3); g.lineTo(x + w * 0.4, y); g.closePath(); g.fill(); g.stroke();
        }
        if (kinds.has('vulnerable')) {
            g.strokeStyle = rgba('#f07070', 0.7 + 0.2 * Math.sin(now / 120));
            g.lineWidth = 2;
            g.beginPath(); g.ellipse(x, y - h * 0.45, w * 0.5, h * 0.5, 0, -2.6, -0.6); g.stroke();
            jagged(g, x - 4, y - h * 0.9, x + 4, y - h * 0.5, 3, 5, 7); g.stroke();
        }
        if (kinds.has('thorns')) {
            g.strokeStyle = rgba('#c8e090', 0.7);
            g.lineWidth = 1.6;
            for (let i = 0; i < 10; i++) { const t = i * TAU / 10 + now / 1200; const r0 = w * 0.55, r1 = w * 0.72; g.beginPath(); g.moveTo(x + Math.cos(t) * r0, y - h * 0.45 + Math.sin(t) * h * 0.5); g.lineTo(x + Math.cos(t) * r1, y - h * 0.45 + Math.sin(t) * h * 0.62); g.stroke(); }
        }
        if (kinds.has('buffAtk')) {
            for (let i = 0; i < 2; i++) { const u = ((now / 700) + i * 0.5) % 1; g.strokeStyle = rgba('#f2a860', 0.8 * (1 - u)); g.lineWidth = 2.4; const py = y - h * 0.3 - u * h * 0.7; g.beginPath(); g.moveTo(x - w * 0.5, py + 6); g.lineTo(x - w * 0.42, py - 2); g.lineTo(x - w * 0.34, py + 6); g.moveTo(x + w * 0.34, py + 6); g.lineTo(x + w * 0.42, py - 2); g.lineTo(x + w * 0.5, py + 6); g.stroke(); }
            glow(g, x, y - h * 0.4, h * 0.55, '#f2a860', 0.14 + Math.sin(now / 150) * 0.04);
        }
        if (kinds.has('buffSpeed')) {
            g.strokeStyle = rgba('#a8e0d0', 0.65);
            g.lineWidth = 1.6;
            for (let i = 0; i < 3; i++) { const a0 = now / 160 + i * TAU / 3; g.beginPath(); g.ellipse(x, y - h * 0.1, w * 0.5, w * 0.17, 0, a0, a0 + 1.3); g.stroke(); }
        }
        if (kinds.has('regen') && due(m, now, 160)) emit(x + (Math.random() - 0.5) * w * 0.7, y - Math.random() * h * 0.5, 0, -40, 0.7, 2, '#a8e090', K.GLOW, { drag: 0 });
        g.restore();
        /* hàng chữ nhỏ trên đầu: tên trạng thái bằng một chữ, màu theo loại */
        const list = STATUS_ORDER.filter(k => kinds.has(k) && !(k === 'shield' && e.side === 'foe')).slice(0, 5);
        if (!list.length) return;
        const sz = 13, gap = 19, d = 9, y0 = y - h - (e.side !== 'player' || e.showBar ? 24 : 12);
        g.save();
        g.font = `${sz}px ${ACTION_FX_FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        list.forEach((k, i) => {
            const [ch, col] = STATUS_BADGE[k];
            const bx = x + (i - (list.length - 1) / 2) * gap;
            g.fillStyle = 'rgba(12,14,16,.72)';
            g.beginPath(); g.moveTo(bx, y0 - d); g.lineTo(bx + d, y0); g.lineTo(bx, y0 + d); g.lineTo(bx - d, y0); g.closePath(); g.fill();
            g.strokeStyle = rgba(col, 0.9);
            g.lineWidth = 1;
            g.stroke();
            g.fillStyle = col;
            g.fillText(ch, bx, y0 + 0.5);
        });
        g.restore();
    }

    /* Chiêu ghép: song xoắn hai màu hệ bám theo vệt bay của đạn */
    function fusedTrail(g, p, m, now) {
        const els = elementList(p);
        const c1 = ELEMENT_COLORS[els[0]] || '#ffffff', c2 = ELEMENT_COLORS[els[1]] || '#fff4d8';
        const pts = m.pts, r = Math.max(6, (p.radius || 10) * 0.9);
        if (pts.length < 2) return;
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.lineWidth = 2;
        [[c1, 0], [c2, Math.PI]].forEach(([col, ph]) => {
            g.strokeStyle = rgba(col, 0.75);
            g.beginPath();
            for (let i = 0; i < pts.length; i++) {
                const q = pts[i], n = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
                const ang = Math.atan2(n.y - o.y, n.x - o.x), off = Math.sin(i * 0.9 - now / 50 + ph) * r * (i / pts.length);
                const px = q.x - Math.sin(ang) * off, py = q.y + Math.cos(ang) * off;
                i ? g.lineTo(px, py) : g.moveTo(px, py);
            }
            g.stroke();
        });
        g.strokeStyle = rgba('#ffffff', 0.6 + 0.3 * Math.sin(now / 70));
        g.lineWidth = 1.4;
        g.beginPath(); g.arc(p.x, p.y, r * 1.5, now / 120, now / 120 + 4); g.stroke();
        g.restore();
    }

    function fusedAreaRing(g, a, o) {
        const els = elementList(a);
        const c1 = ELEMENT_COLORS[els[0]] || '#ffffff', c2 = ELEMENT_COLORS[els[1]] || '#fff4d8';
        g.save();
        g.globalCompositeOperation = 'lighter';
        runeCircle(g, o.x, o.y, o.R * 1.1, o.now / 700, c1, 0.5 * o.fade, 5);
        runeCircle(g, o.x, o.y, o.R * 1.24, -o.now / 520, c2, 0.45 * o.fade, 7);
        g.restore();
    }

    /* ---------- bảng tên chiêu + gợi ý phím liên kích (vẽ theo màn hình) ---------- */
    let banner = null;
    function skillCallout(info) {
        if (!info || !info.name) return;
        const now = performance.now();
        const els = elementList(info);
        banner = {
            t0: now, name: info.name, icon: info.icon || '', combo: info.combo || null, fused: !!info.fused,
            color: info.huVo ? HU_VO_TINT : elementColor(els[0], '#f4efe2'), color2: els[1] ? ELEMENT_COLORS[els[1]] : null,
            hint: info.hint || null, readyAt: now + ((info.hint && info.hint.wait) || 0) * 1000,
            until: now + Math.max(1400, info.hint ? (info.window || 2.5) * 1000 : 0)
        };
    }

    function roundRect(g, x, y, w, h, r) {
        g.beginPath();
        g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
        g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
        g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
        g.closePath();
    }

    function drawBanner(g) {
        if (!banner) return;
        const now = performance.now();
        if (now >= banner.until) { banner = null; return; }
        const b = banner, life = b.until - b.t0, t = now - b.t0;
        const fade = Math.min(1, t / 90) * Math.min(1, (b.until - now) / 300);
        const W = g.canvas.width, H = g.canvas.height;
        const u = clamp(Math.min(W / 1280, H / 800), 0.7, 2.6);
        const cx = W / 2, cy = H * 0.18;
        const pop = 1 + Math.max(0, 0.25 - t / 600);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = fade;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        let y = cy;
        if (b.combo) {
            g.font = `bold ${Math.round(14 * u)}px ${ACTION_TEXT_FONT}`;
            g.lineWidth = 4 * u * 0.75;
            g.strokeStyle = 'rgba(10,12,14,.85)';
            g.strokeText(`⚡ ${b.combo}`, cx, y - 26 * u);
            g.fillStyle = '#ffd88a';
            g.fillText(`⚡ ${b.combo}`, cx, y - 26 * u);
        }
        const nameSize = Math.round(26 * u * pop);
        g.font = `${nameSize}px ${ACTION_FX_FONT}`;
        const label = `${b.icon ? b.icon + ' ' : ''}${b.name}`;
        const tw = g.measureText(label).width;
        const grad = g.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0);
        grad.addColorStop(0, b.color); grad.addColorStop(0.5, '#ffffff'); grad.addColorStop(1, b.color2 || b.color);
        g.lineWidth = 5 * u;
        g.strokeStyle = 'rgba(10,12,14,.85)';
        g.strokeText(label, cx, y);
        g.fillStyle = grad;
        g.fillText(label, cx, y);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = rgba(b.color, 0.6);
        g.lineWidth = 2 * u;
        const sweep = Math.min(1, t / 260);
        g.beginPath(); g.moveTo(cx - tw / 2 * sweep, y + nameSize * 0.62); g.lineTo(cx + tw / 2 * sweep, y + nameSize * 0.62); g.stroke();
        g.globalCompositeOperation = 'source-over';
        if (b.hint) {
            y += nameSize * 0.62 + 22 * u;
            const ready = now >= b.readyAt;
            const key = b.hint.key;
            const rest = ` ${b.hint.next}  →  Liên kích ${b.hint.rule}${b.hint.mul ? ` ×${b.hint.mul}` : ''}${ready ? '' : ` (chờ ${((b.readyAt - now) / 1000).toFixed(1)}s)`}`;
            const tap = touchUI(), pre = tap ? 'Nối tiếp:' : 'Bấm ';
            g.font = `${Math.round(14 * u)}px ${ACTION_TEXT_FONT}`;
            const wPre = g.measureText(pre).width, wRest = g.measureText(rest).width, kw = tap ? 0 : 24 * u;
            const total = wPre + kw + wRest;
            let x = cx - total / 2;
            g.textAlign = 'left';
            g.fillStyle = 'rgba(12,14,18,.62)';
            roundRect(g, x - 10 * u, y - 15 * u, total + 20 * u, 30 * u, 8 * u); g.fill();
            g.fillStyle = '#e8e4d8';
            g.fillText(pre, x, y);
            x += wPre;
            const blink = ready ? 0.75 + 0.25 * Math.sin(now / 90) : 0.4;
            g.fillStyle = rgba('#ffd88a', blink);
            if (!tap) { roundRect(g, x, y - 11 * u, kw - 4 * u, 22 * u, 4 * u); g.fill(); }
            g.fillStyle = '#1a1410';
            g.font = `bold ${Math.round(14 * u)}px ${ACTION_TEXT_FONT}`;
            g.textAlign = 'center';
            if (!tap) g.fillText(key, x + (kw - 4 * u) / 2, y + 1);
            x += kw;
            g.textAlign = 'left';
            g.font = `${Math.round(14 * u)}px ${ACTION_TEXT_FONT}`;
            g.fillStyle = ready ? '#ffe6b0' : '#b8b2a4';
            g.fillText(rest, x, y);
            const left = clamp((b.until - now) / (life || 1), 0, 1);
            g.fillStyle = rgba('#ffd88a', 0.8);
            g.fillRect(cx - total / 2, y + 17 * u, total * left, 2.5 * u);
        }
        g.restore();
    }

    function reset() {
        banner = null;
        live = 0;
        shapes.length = 0;
        numbers.length = 0;
        shakePow = 0;
        screenFlash = null;
        freezeUntil = 0;
    }

    return {
        drawBackground, drawGround, drawEntity, drawProjectile, drawArea, drawEffects, drawTelegraph,
        spawn, impact, number, shake, applyShake, hitStop, flash, reset, emit, burst,
        castCue, tamCue, skillCallout,
        frozen: () => performance.now() < freezeUntil,
        shakeOffset: () => shakeOff,
        headHeight: e => entMemo.get(e)?.headH ?? null,
        liftOf,
        elementColor, elementOf, styleOf: id => STYLES[id] || null,
        particleCount: () => live,
        has: id => !!STYLES[id]
    };
})();
