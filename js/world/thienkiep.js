/* ===========================================================
   THIÊN KIẾP — khung cảnh độ kiếp trên cánh đồng.
   Ba lớp: đất (trận đồ chín vòng, đất nứt sáng, đá vụn bay lên), quanh người (màn hộ thể, vật riêng của từng kiếp),
   trời (xoáy kiếp vân phủ trên đầu, mắt bão, trận đồ treo ngược, sét). Mỗi đạo lôi trừ máu là một tia lớn đánh đúng lúc đó.
   Kiếp càng về cuối mây càng dày, sét càng dữ; gần dứt thì lôi long hiện (rong.js). Mười kiểu kiếp theo trials.js: mỗi kiểu một cảnh.
   Chỉ là hình: thời gian, sát thương, thắng thua vẫn ở trials.js.
=========================================================== */
/* zoom: máy quay lùi ra cho thấy cả cột trời; lift: đẩy khung nhìn lên, người chịu kiếp nhỏ lại dưới chân kiếp vân */
const THIEN_KIEP = { skyY: 590, skyR: 760, boltMs: 620, camLift: 268, zoom: 0.7, wallR: 470, cloud: 1.75 };
const THIEN_KIEP_EL = { lightning: 'hon', fire: 'hoa', snow: 'thuy', vortex: 'moc', glow: 'kim', ripple: 'thuy', starfall: 'kim', pillar: 'kim', rings: 'kim', chaos: 'hon' };

const ThienKiep = (() => {
    const TAU = Math.PI * 2, art = new Map();
    let skyH = THIEN_KIEP.skyY;
    let bolts = [], shards = [], hitAt = -1e9, clock = 0, lastRemain = null, was = null, power = 0, seen = 0, nextSmall = 0;
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
    const low = () => typeof GameQuality !== 'undefined' && GameQuality.level() === 'thap';
    const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const make = (key, w, h, paint) => { let c = art.get(key); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.translate(w / 2, h / 2); paint(g, w / 2, h / 2); art.set(key, c); } return c; };

    /* ---------- mây ---------- */
    const puff = color => make(`p|${color}`, 128, 128, (g, R) => { const d = g.createRadialGradient(0, 0, 0, 0, 0, R), c = rgb(color).join(); d.addColorStop(0, `rgba(${c},.95)`); d.addColorStop(0.5, `rgba(${c},.5)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(-R, -R, R * 2, R * 2); });
    /* Một cụm mây: nhiều múi tròn chồng nhau, lưng sẫm, viền trên bạc, bụng hắt màu của kiếp */
    function cloud(color, v) {
        return make(`cl|${color}|${v}`, 420, 310, g => {
            const lobes = Array.from({ length: 15 }, (_, i) => ({ x: (rnd(v * 31 + i) - 0.5) * 180, y: (rnd(v * 17 + i * 3) - 0.5) * 74, r: 32 + 30 * rnd(v * 7 + i * 5) })).sort((a, b) => a.y - b.y), blob = (x, y, r, c, a) => { g.globalAlpha = a; g.drawImage(puff(c), x - r * 1.35, y - r * 1.35, r * 2.7, r * 2.7); };
            lobes.forEach(l => { blob(l.x, l.y, l.r * 1.12, mix('#07070f', color, 0.05), 0.95); blob(l.x - 5, l.y - 9, l.r * 0.86, mix('#34375a', color, 0.16), 0.9); blob(l.x - 10, l.y - 18, l.r * 0.5, mix('#c2c8ee', color, 0.25), 0.9); blob(l.x + 6, l.y + l.r * 0.52, l.r * 0.42, mix('#1a1a30', color, 0.8), 0.7); });
        });
    }
    /* Phần mây bắt sáng: lưng bạc và bụng hắt màu kiếp, cộng thêm lên cụm tối để thấy rõ từng cuộn */
    function lit(color, v) {
        return make(`lt|${color}|${v}`, 420, 310, g => {
            const lobes = Array.from({ length: 15 }, (_, i) => ({ x: (rnd(v * 31 + i) - 0.5) * 180, y: (rnd(v * 17 + i * 3) - 0.5) * 74, r: 32 + 30 * rnd(v * 7 + i * 5) })), arc = (l, a0, a1, c, w, a) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); g.arc(l.x, l.y, l.r * 0.8, a0, a1); g.stroke(); };
            g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.filter = 'blur(5px)';
            lobes.forEach(l => { arc(l, Math.PI * 1.08, Math.PI * 1.8, mix('#8f97c8', color, 0.35), 9, 0.42); arc(l, Math.PI * 0.18, Math.PI * 0.82, color, 12, 0.5); });
        });
    }
    /* Vị trí từng cụm trong xoáy: cuộn vào mắt bão, càng gần mắt quay càng nhanh */
    const HEAP = Array.from({ length: 104 }, (_, i) => ({ u: Math.pow((i + 0.5) / 104, 0.72), a: i * 2.39996 + rnd(i) * 0.7, v: i % 5, s: 0.72 + 0.62 * rnd(i * 3), bob: rnd(i * 7) * TAU }));

    /* ---------- sét: gãy khúc đệ quy, có nhánh, nét nhiều lớp ---------- */
    function forge(x1, y1, x2, y2, seed, rough = 0.22, twigs = 5) {
        let pts = [[x1, y1], [x2, y2]], sway = Math.hypot(x2 - x1, y2 - y1) * rough, n = 0;
        for (let k = 0; k < 6; k++) { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; out.push([(a[0] + b[0]) / 2 + (rnd(seed + n++) - 0.5) * sway, (a[1] + b[1]) / 2 + (rnd(seed + n++) - 0.5) * sway * 0.45], b); } pts = out; sway *= 0.54; }
        const branch = [];
        for (let i = 0; i < twigs; i++) { const at = pts[Math.floor(pts.length * (0.12 + 0.68 * rnd(seed + 500 + i)))], side = rnd(seed + 600 + i) < 0.5 ? -1 : 1, len = 50 + 120 * rnd(seed + 700 + i); branch.push(forge(at[0], at[1], at[0] + side * len, at[1] + len * (0.5 + rnd(seed + 800 + i)), seed + 900 + i * 37, 0.3, 0).pts); }
        return { pts, branch };
    }
    const line = (g, pts) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); };
    function drawBolt(g, b, color, a, w) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.lineJoin = g.lineCap = 'round';
        for (const [k, c, q] of [[7, color, 0.12], [3.4, color, 0.34], [1.5, mix(color, '#ffffff', 0.55), 0.85], [0.6, '#ffffff', 1]]) {
            g.strokeStyle = c; g.globalAlpha = a * q; g.lineWidth = w * k; line(g, b.pts);
            g.lineWidth = Math.max(0.7, w * k * 0.4); g.globalAlpha = a * q * 0.8; b.branch.forEach(p => line(g, p));
        }
        g.restore();
    }

    /* ---------- theo dõi kiếp ---------- */
    function info() {
        const a = typeof trialActive === 'function' ? trialActive() : null;
        return a ? { a, t: trialFor(a.realm), k: clamp(1 - a.remaining / a.total) } : null;
    }
    function strike(F, T, now) {
        const p = F.player, big = T.k > 0.8;
        hitAt = now; seen++;
        const top = p.y - skyH + 40, n = big ? 3 : T.k > 0.45 ? 2 : 1;
        for (let i = 0; i < n; i++) bolts.push({ at: now + i * 45, ms: THIEN_KIEP.boltMs, w: (big ? 17 : 12) - i * 3.4, x1: p.x + (i - (n - 1) / 2) * 190 + (rnd(seen) - 0.5) * 70, y1: top, x2: p.x + (i ? (i % 2 ? 1 : -1) * 34 : 0), y2: i ? p.y + 6 : p.y - 74, seed: seen * 61 + i * 7, main: !i });
        F.ctx?.fx?.shake?.(big ? 20 : 13);
        if (T.a.hit) F.ctx?.fx?.number?.(p.x, p.y - p.r - 60, T.a.hit, 'hurt');
        if (typeof ThienQuang !== 'undefined') { ThienQuang.shock(p.x, p.y - 30, big ? 1.5 : 1.05, big ? 2 : 1.5, 1000); ThienQuang.spark(p.x, p.y - 50, T.t.color, 680, 1.1, 620); ThienQuang.flare(T.t.color, big ? 0.3 : 0.18); }
        if (!low()) for (let i = 0; i < 30; i++) { const a = rnd(seen * 13 + i) * TAU; shards.push({ x: p.x, y: p.y, vx: Math.cos(a) * (130 + 300 * rnd(seen + i * 3)), vy: Math.sin(a) * 130, vz: 190 + 330 * rnd(seen + i * 5), at: now, s: 3 + 9 * rnd(i + seen) }); }
    }
    function tick(F, now) {
        const T = info(), want = T ? 1 : 0;
        power += (want - power) * 0.035;
        if (!T) { lastRemain = null; clock = 0; return null; }
        /* Đồng hồ sét của trials.js quay lại từ đầu là vừa đánh một đạo */
        const c = T.a.boltClock || 0;
        if (was === T.a && c < clock - 0.5) strike(F, T, now);
        was = T.a; clock = c;
        if (now > nextSmall && !low()) {
            nextSmall = now + (T.t.effect === 'lightning' ? 240 : 760) * (1.35 - T.k) * (0.5 + rnd(now) * 1.1);
            const p = F.player, s = now % 9973, a = rnd(s) * TAU, r = 170 + 230 * rnd(s + 1), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.55;
            bolts.push({ at: now, ms: 260, w: 2.2, x1: x + (rnd(s + 2) - 0.5) * 120, y1: p.y - skyH + 60, x2: x, y2: y, seed: s });
            if (typeof ThienQuang !== 'undefined') ThienQuang.spark(x, y, T.t.color, 260, 0.8, 260);
        }
        if (typeof ThienQuang !== 'undefined') ThienQuang.storm(0.86 * power + 0.1 * T.k, T.t.color);
        return T;
    }

    /* ---------- đất ---------- */
    let T = null;
    /* Mắt bão treo cao hết mức mà vẫn lộ ra dưới khung chữ ở mép trên: màn thấp, trong động phủ thì hạ xuống */
    function aim(F) {
        const phone = document.body.classList.contains('phone'), bar = phone ? (F.cssH > F.cssW ? 290 : 46) : (typeof OpenMap !== 'undefined' && OpenMap.hudBox(F.now)?.bottom) || 190;
        const top = F.cam.y + bar / F.scale + 118, want = Math.max(300, Math.min(THIEN_KIEP.skyY, F.player.y - top));
        skyH += (want - skyH) * 0.08;
    }
    function ground(F, g, now) {
        T = tick(F, now);
        if (T) aim(F);
        dragons(F, now);
        if (power < 0.02) return;
        const p = F.player, C = T?.t.color || '#c58bff', el = THIEN_KIEP_EL[T?.t.effect] || 'hon', k = T?.k || 0, t = now / 1000, hit = clamp(1 - (now - hitAt) / 900);
        g.save();
        g.globalAlpha = power;
        const shade = g.createRadialGradient(p.x, p.y, 40, p.x, p.y, 620); shade.addColorStop(0, 'rgba(6,6,16,.7)'); shade.addColorStop(1, 'rgba(6,6,16,0)');
        g.save(); g.translate(0, p.y * 0.45); g.scale(1, 0.55); g.fillStyle = shade; g.beginPath(); g.arc(p.x, p.y, 620, 0, TAU); g.fill(); g.restore();
        /* Đất nứt: đường nứt mọc dài theo số đạo lôi đã chịu, sáng rực lúc vừa trúng */
        g.lineCap = 'round';
        const grow = 0.35 + 0.65 * k, far = 1.25 + 0.95 * k;
        for (let i = 0; i < 11; i++) {
            const c = crackOf(i), n = Math.max(2, Math.floor(c.length * grow));
            for (const [w, col, a] of [[11, '#07060d', 0.85], [5, C, 0.5 + 0.5 * hit], [1.7, '#ffffff', 0.35 + 0.65 * hit]]) { g.globalCompositeOperation = col === '#07060d' ? 'source-over' : 'lighter'; g.globalAlpha = power * a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let j = 0; j < n; j++) g[j ? 'lineTo' : 'moveTo'](p.x + c[j][0] * far, p.y + c[j][1] * far); g.stroke(); }
        }
        /* Trận đồ: ba lớp xoay ngược nhau */
        const S = typeof PhapQuang !== 'undefined' ? PhapQuang.sigil(el) : null, flat = (im, r, turn, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = power * a; g.translate(p.x, p.y); g.scale(1, 0.55); g.rotate(turn); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); };
        if (S) { flat(S.outer, 400, -t * 0.07, 0.3 + 0.3 * hit); flat(S.outer, 236, t * 0.12, 0.42 + 0.3 * hit); flat(S.outer, 150, -t * 0.2, 0.5 + 0.25 * hit); flat(S.inner, 92, t * 0.34, 0.45 + 0.2 * hit); }
        /* Đá vụn lơ lửng, lượn quanh và chậm rãi bốc lên */
        g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < (low() ? 0 : 34); i++) {
            const u = (t * (0.045 + 0.05 * rnd(i)) + rnd(i * 3)) % 1, a = rnd(i * 7) * TAU + t * 0.3 * (i % 2 ? 1 : -0.7), r = 100 + 330 * rnd(i * 11), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.5, h = u * 420, s = (i % 6 ? 4 : 15) + 9 * rnd(i * 5);
            g.globalAlpha = power * Math.sin(Math.PI * u) * 0.35; g.fillStyle = '#05050c'; g.beginPath(); g.ellipse(x, y, s * 1.3, s * 0.5, 0, 0, TAU); g.fill();
            stone(g, x, y - h, s, t * 1.4 + i, C, power * Math.min(1, Math.sin(Math.PI * u) * 1.8));
        }
        shards = shards.filter(q => now - q.at < 900);
        shards.forEach(q => { const u = (now - q.at) / 1000, z = q.vz * u - 420 * u * u; if (z < 0) return; stone(g, q.x + q.vx * u, q.y + q.vy * u - z, q.s, u * 9 + q.vx, C, 1); });
        g.restore();
        (GROUND[T?.t.effect] || (() => 0))(g, p, t, C, k, hit, now);
    }
    const cracks = [];
    function crackOf(i) {
        if (cracks[i]) return cracks[i];
        const out = [[0, 0]]; let a = i * TAU / 11 + rnd(i) * 0.4, x = 0, y = 0;
        for (let j = 0; j < 15; j++) { a += (rnd(i * 41 + j) - 0.5) * 0.95; const l = 11 + 11 * rnd(i * 17 + j); x += Math.cos(a) * l; y += Math.sin(a) * l * 0.55; out.push([x, y]); }
        return (cracks[i] = out);
    }
    function stone(g, x, y, s, turn, c, a) {
        g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(turn);
        g.fillStyle = '#2b2a38'; g.beginPath(); g.moveTo(-s, -s * 0.3); g.lineTo(-s * 0.2, -s); g.lineTo(s, -s * 0.4); g.lineTo(s * 0.6, s * 0.8); g.lineTo(-s * 0.6, s * 0.7); g.closePath(); g.fill();
        g.fillStyle = mix('#77748c', c, 0.35); g.beginPath(); g.moveTo(-s, -s * 0.3); g.lineTo(-s * 0.2, -s); g.lineTo(s, -s * 0.4); g.lineTo(0, 0); g.closePath(); g.fill(); g.restore();
    }
    const rise = (g, p, t, c, n, spread, high, size) => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const u = (t * (0.35 + 0.4 * rnd(i)) + rnd(i * 3)) % 1, a = rnd(i * 7) * TAU, r = spread * Math.sqrt(rnd(i * 13)); g.globalAlpha = power * Math.sin(Math.PI * u); g.fillStyle = i % 3 ? c : '#ffffff'; g.fillRect(p.x + Math.cos(a) * r + Math.sin(t * 2 + i) * 5, p.y + Math.sin(a) * r * 0.5 - u * high, size, size * (1 + 2 * (1 - u))); } g.restore(); };
    const glowAt = (g, x, y, r, c, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * power; g.drawImage(puff(c), x - r, y - r, r * 2, r * 2); g.restore(); };

    /* ---------- riêng từng kiếp: phần dưới đất và phần quanh người ---------- */
    const GROUND = {
        snow(g, p, t, c, k) { ice(g, p, t, k, false); },
        ripple(g, p, t, c) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const u = (t * 0.3 + i / 6) % 1; g.globalAlpha = power * (1 - u) * 0.8; g.strokeStyle = i % 2 ? c : '#ffffff'; g.lineWidth = 5 * (1 - u) + 0.6; g.beginPath(); g.ellipse(p.x, p.y, 24 + u * 330, (24 + u * 330) * 0.5, 0, 0, TAU); g.stroke(); } g.restore(); if (typeof ThienQuang !== 'undefined' && t - (p.kiepWave || 0) > 1.7) { p.kiepWave = t; ThienQuang.shock(p.x, p.y, 0.32, 1.1, 1900); } }
    };
    function ice(g, p, t, k, front) {
        g.save();
        for (let i = 0; i < 16; i++) {
            const a = i * TAU / 16 + 0.2, s = Math.sin(a); if (s > 0 !== front) continue;
            const r = 104 + 34 * rnd(i), up = smooth(k * 2.4 + 0.5 - rnd(i * 5) * 0.5) * power, h = (46 + 62 * rnd(i * 3)) * up, w = 10 + 7 * rnd(i * 9), x = p.x + Math.cos(a) * r, y = p.y + s * r * 0.5, lean = Math.cos(a) * 14;
            if (h < 3) continue;
            g.globalAlpha = 0.92; g.fillStyle = '#3d7fc0'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + lean, y - h); g.lineTo(x + w, y); g.closePath(); g.fill();
            g.fillStyle = '#9fe0ff'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + lean, y - h); g.lineTo(x - w * 0.1, y); g.closePath(); g.fill();
            g.strokeStyle = '#effbff'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + lean, y - h); g.lineTo(x - w * 0.1, y); g.stroke();
        }
        g.restore();
    }
    /* Rồng (rong.js): hoả kiếp có song long từ đầu, các kiếp khác gọi lôi long khi sắp dứt. Trúng sét thì gầm, xong kiếp thì bay về trời */
    let herd = [], herdAt = 0, herdLoc = null;
    /* Đáy mây che rồng; mây tan thì trần bay cao dần, rồng lên trời mà không tắt giữa chừng */
    const ceiling = d => skyH + d + (T ? 0 : 1600 * (1 - power));
    function dragons(F, now) {
        const dt = Math.min(0.05, (now - herdAt) / 1000); herdAt = now;
        if (typeof Rong === 'undefined' || herdLoc !== F.locId) { herd = []; herdLoc = F.locId; }
        if (typeof Rong === 'undefined') return;
        const reach = clamp((F.viewWorldW / 2 - 20) / 350, 0.5, 1), size = (0.62 + 0.38 * reach) * 1.35, alive = herd.some(d => !d.left);
        if (T) for (const kind of T.t.effect === 'fire' ? ['hoa', 'kim'] : ['loi']) if (!Rong.warm(kind)) break;
        if (T && !alive) {
            if (T.t.effect === 'fire') herd.push(Rong.make('hoa', { size: 0.8 * size, reach: reach * 0.96, len: 760 }), Rong.make('kim', { size: 0.8 * size, reach: reach * 0.96, len: 760, phase: Math.PI, start: -4.2 }));
            else if (T.k > 0.82) herd.push(Rong.make('loi', { size: 1.08 * size, reach, len: 900 }));
        }
        if (!T || (T.k < 0.8 && T.t.effect !== 'fire')) herd.forEach(d => { if (!d.left) { d.left = true; d.leave(); } });
        herd.forEach(d => { if (now - hitAt < 60) d.roar(); d.step(dt); });
        herd = herd.filter(d => !d.gone);
    }
    const AROUND = {
        lightning(g, p, t, c, k, front) {
            if (low()) return;
            g.save(); g.globalCompositeOperation = 'lighter';
            /* Lưới hồ quang bò quanh màn hộ thể */
            for (let i = 0; i < 7; i++) { const s = Math.floor(t * 13) + i * 17, a = rnd(s) * TAU, b = a + 0.7 + rnd(s + 1) * 1.1; if (Math.sin(a) > 0 !== front) continue; drawBolt(g, forge(p.x + Math.cos(a) * 66, p.y - 44 + Math.sin(a) * 62, p.x + Math.cos(b) * 74, p.y - 44 + Math.sin(b) * 66, s, 0.4, 0), c, 0.75 * power, 1.4); }
            g.restore();
        },
        fire(g, p, t, c, k, front) { if (front) rise(g, p, t, '#ffa040', low() ? 10 : 46, 210, 230, 3); },
        snow(g, p, t, c, k, front) {
            if (front) { ice(g, p, t, k, true); g.save(); g.lineCap = 'round'; g.strokeStyle = '#f4fbff'; for (let i = 0; i < (low() ? 20 : 90); i++) { const u = (t * (0.55 + 0.5 * rnd(i)) + rnd(i * 3)) % 1, x = p.x + 460 - u * 920 + (rnd(i * 5) - 0.5) * 200, y = p.y - 330 + rnd(i * 7) * 470 + u * 90; g.globalAlpha = power * 0.75 * Math.sin(Math.PI * u); g.lineWidth = 1 + 1.6 * rnd(i * 11); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 15, y - 4); g.stroke(); } g.restore(); }
            /* Băng hoa lớn sau lưng */
            else { g.save(); g.translate(p.x, p.y - 74); g.rotate(t * 0.1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = power; g.strokeStyle = '#d8f4ff'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -118); g.stroke(); g.lineWidth = 2; for (let q = 1; q < 5; q++) { const y = -26 - q * 21, w = 23 - q * 3; g.beginPath(); g.moveTo(-w, y - w * 0.8); g.lineTo(0, y); g.lineTo(w, y - w * 0.8); g.stroke(); } g.restore(); } g.restore(); }
        },
        vortex(g, p, t, c, k, front) {
            g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
            for (let i = 0; i < 22; i++) { const u = i / 21, y = p.y + 8 - u * 320, r = 52 + 26 * Math.sin(u * 5 - t * 2) + 150 * u * u, a = t * (5.2 - 2.6 * u) + i * 0.8, x = p.x + Math.sin(t * 1.3 + u * 3) * 12 * u; g.strokeStyle = i % 3 ? c : '#ffffff'; g.globalAlpha = power * (1 - 0.35 * u); g.lineWidth = 7 - 3.6 * u; g.beginPath(); front ? g.ellipse(x, y, r, r * 0.26, 0, a % Math.PI * 0 + 0.1 + (a % 1) * 0.6, 0.1 + (a % 1) * 0.6 + 1.7) : g.ellipse(x, y, r, r * 0.26, 0, Math.PI + 0.1 + (a % 1) * 0.6, Math.PI + 2 + (a % 1) * 0.6); g.stroke(); }
            g.restore(); if (front) rise(g, p, t * 1.6, c, low() ? 8 : 34, 120, 300, 3);
        },
        glow(g, p, t, c, k, front) {
            if (!front) {
                /* Vầng nhật quang và cánh sen vàng khổng lồ xoè sau lưng */
                glowAt(g, p.x, p.y - 80, 250, '#d99a30', 0.45); g.save(); g.translate(p.x, p.y - 78); g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 28; i++) { g.save(); g.rotate(i * TAU / 28 + t * 0.09); const l = i % 2 ? 176 : 248 + 22 * Math.sin(t * 2 + i); const q = g.createLinearGradient(0, -60, 0, -l); q.addColorStop(0, '#fff6d0'); q.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = q; g.globalAlpha = power * 0.55; g.beginPath(); g.moveTo(-6, -56); g.lineTo(0, -l); g.lineTo(5, -56); g.fill(); g.restore(); }
                for (const [n, l, w, turn] of [[12, 118, 26, 0], [12, 90, 22, 0.26]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n + turn - t * 0.05); const q = g.createLinearGradient(0, -34, 0, -l); q.addColorStop(0, 'rgba(255,190,70,.1)'); q.addColorStop(0.6, 'rgba(232,150,40,.75)'); q.addColorStop(1, '#ffe9a0'); g.fillStyle = q; g.globalCompositeOperation = 'source-over'; g.globalAlpha = power * 0.62; g.strokeStyle = '#fff2c0'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(w, -l * 0.55, w * 0.55, -l * 0.9, 0, -l); g.bezierCurveTo(-w * 0.55, -l * 0.9, -w, -l * 0.55, 0, -30); g.fill(); g.stroke(); g.restore(); }
                g.restore();
            } else {
                rise(g, p, t, '#ffd76a', low() ? 10 : 40, 190, 240, 3);
                /* Nguyên thần: anh hài vàng ngồi trên đỉnh đầu, hiện rõ dần theo tiến độ */
                const fig = typeof ActionSprites !== 'undefined' && ActionSprites.figureOf(p, performance.now()), rec = fig && ActionSprites.frameFor(fig, { state: 'meditate', t: 0, facing: Math.PI / 2 }), a = smooth((k - 0.2) / 0.5) * power;
                if (rec?.canvas && !rec.blank && a > 0.02) { const s = 0.5, x = p.x, y = p.y - 104 + Math.sin(t * 1.6) * 5; glowAt(g, x, y - 18, 62, '#ffdf80', a); g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = a * 0.95; g.drawImage(ActionSprites.tinted(rec.canvas, '#ffe9a6', rec.key), x - rec.ax * s, y - rec.ay * s, rec.fw * s, rec.fh * s); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.5; g.drawImage(rec.canvas, x - rec.ax * s, y - rec.ay * s, rec.fw * s, rec.fh * s); g.restore(); }
            }
        },
        ripple(g, p, t, c, k, front) {
            /* Nghìn mắt thần thức: các vòng cầu nước lồng nhau quanh người */
            g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const r = 62 + i * 25, tilt = t * (0.5 + i * 0.13) * (i % 2 ? -1 : 1) + i; g.strokeStyle = i % 2 ? '#ffffff' : c; g.globalAlpha = power * (1 - i * 0.1); g.lineWidth = 5 - i * 0.6; g.beginPath(); g.ellipse(p.x, p.y - 52, r, r * Math.abs(Math.cos(tilt)) * 0.9 + 4, i * 0.8 + t * 0.12, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke(); } g.restore();
            if (front) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.4, r = 128 + 14 * Math.sin(t * 2 + i), x = p.x + Math.cos(a) * r, y = p.y - 52 + Math.sin(a) * r * 0.55; g.globalAlpha = power * (0.55 + 0.4 * Math.sin(t * 3 + i * 2)); g.drawImage(puff(i % 2 ? '#ffffff' : c), x - 11, y - 11, 22, 22); } g.restore(); }
        },
        starfall(g, p, t, c, k, front) {
            if (!front) { glowAt(g, p.x, p.y - 60, 150, '#a8c4ff', 0.5); return; }
            g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
            for (let i = 0; i < (low() ? 5 : 13); i++) { const cyc = 1.15 + rnd(i) * 0.9, u = (t / cyc + rnd(i * 3)) % 1, n = Math.floor(t / cyc + rnd(i * 3)), tx = p.x + (rnd(i * 7 + n) - 0.5) * 620, ty = p.y + (rnd(i * 11 + n) - 0.4) * 250, q = Math.min(1, u / 0.62), x = tx + 230 * (1 - q), y = ty - 460 * (1 - q); if (u < 0.62) { const d = g.createLinearGradient(x, y, x + 105, y - 210); d.addColorStop(0, '#ffffff'); d.addColorStop(0.25, i % 2 ? '#9fc0ff' : '#ffe9a8'); d.addColorStop(1, 'rgba(120,150,255,0)'); g.globalAlpha = power; g.strokeStyle = d; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 105, y - 210); g.stroke(); g.drawImage(puff('#ffffff'), x - 13, y - 13, 26, 26); } else { const w = (u - 0.62) / 0.38; g.globalAlpha = power * (1 - w); g.strokeStyle = '#e8f0ff'; g.lineWidth = 4 * (1 - w) + 0.5; g.beginPath(); g.ellipse(tx, ty, 12 + w * 62, (12 + w * 62) * 0.5, 0, 0, TAU); g.stroke(); g.drawImage(puff('#cfe0ff'), tx - 46 * (1 - w), ty - 46 * (1 - w), 92 * (1 - w), 92 * (1 - w)); } }
            g.restore();
        },
        pillar(g, p, t, c, k, front) {
            const w = 58 + 7 * Math.sin(t * 3), top = p.y - 470; g.save(); g.globalCompositeOperation = 'lighter';
            if (!front) { const d = g.createLinearGradient(p.x - w * 1.7, 0, p.x + w * 1.7, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(0.3, c); d.addColorStop(0.5, '#ffffff'); d.addColorStop(0.7, c); d.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.4 * power; g.fillStyle = d; g.fillRect(p.x - w * 1.7, top, w * 3.4, p.y - top - 26); const e = g.createRadialGradient(0, 0, 0, 0, 0, w * 1.5); e.addColorStop(0, '#ffffff'); e.addColorStop(0.4, c); e.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(p.x, p.y - 18); g.scale(1, 0.36); g.fillStyle = e; g.beginPath(); g.arc(0, 0, w * 1.5, 0, TAU); g.fill(); g.restore(); }
            /* Hai dải chữ cổ xoắn quanh cột sáng */
            g.font = '700 21px "Noto Serif SC","SimSun",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            for (let i = 0; i < 38; i++) { const u = (i / 38 + t * 0.05) % 1, a = u * 15 + (i % 2) * Math.PI + t * 0.7, s = Math.sin(a); if (s > 0 !== front) continue; g.globalAlpha = power * (0.35 + 0.6 * Math.abs(s)) * Math.sin(Math.PI * u); g.fillStyle = i % 3 ? '#fff6d8' : c; g.fillText('天地玄黃宇宙洪荒日月盈昃'[i % 12], p.x + Math.cos(a) * (w + 20), p.y - u * 440 + s * 12); }
            g.restore(); if (front) rise(g, p, t, '#fff0b8', low() ? 10 : 34, 90, 380, 3);
        },
        rings(g, p, t, c, k, front) {
            const S = typeof PhapQuang !== 'undefined' && PhapQuang.sigil('kim'); if (!S) return;
            /* Sáu vòng thần quang: mỗi vòng nghiêng một trục, hiện thêm dần theo tiến độ */
            const n = 2 + Math.floor(k * 4.99); g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < n; i++) { const r = 92 + i * 27, sq = 0.24 + 0.2 * Math.abs(Math.sin(t * 0.34 + i)), rot = i * 0.62 + t * 0.16 * (i % 2 ? 1 : -1); g.save(); g.translate(p.x, p.y - 58); g.rotate(rot); g.beginPath(); front ? g.rect(-300, 0, 600, 300) : g.rect(-300, -300, 600, 300); g.clip(); g.scale(1, sq); g.rotate(t * 0.6 * (i % 2 ? -1 : 1)); g.globalAlpha = power; g.drawImage(S.outer, -r, -r, r * 2, r * 2); g.drawImage(S.outer, -r, -r, r * 2, r * 2); g.restore(); }
            g.restore(); if (!front) glowAt(g, p.x, p.y - 60, 170, c, 0.5);
        },
        chaos(g, p, t, c, k, front) {
            const x = p.x, y = p.y - 176; g.save();
            if (!front) {
                /* Hắc động trên đỉnh đầu, đĩa bồi tụ nghiêng, khí hỗn độn bị hút vào */
                g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const u = (t * 0.32 + rnd(i)) % 1, a = rnd(i * 5) * TAU + u * 5, r = 260 * (1 - u) + 40; g.globalAlpha = power * u * 0.9; g.fillStyle = i % 3 ? c : '#ffffff'; g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5, 3, 3); }
                for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y); g.rotate(-0.28); g.scale(1, 0.32); g.rotate(t * (1.4 - i * 0.16)); g.globalAlpha = power * (0.85 - i * 0.13); g.strokeStyle = i ? c : '#ffffff'; g.lineWidth = 11 - i * 1.4; g.beginPath(); g.arc(0, 0, 62 + i * 13, 0, 5.2); g.stroke(); g.restore(); }
                glowAt(g, x, y, 130, c, 0.7); g.globalCompositeOperation = 'source-over'; g.globalAlpha = power; g.fillStyle = '#030108'; g.beginPath(); g.arc(x, y, 43 + 2 * Math.sin(t * 4), 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.globalAlpha = power * 0.95; g.beginPath(); g.arc(x, y, 45, 0, TAU); g.stroke();
            } else { g.translate(x, y); g.rotate(-0.28); g.scale(1, 0.32); g.globalCompositeOperation = 'lighter'; g.rotate(0); for (let i = 0; i < 3; i++) { g.globalAlpha = power * (0.9 - i * 0.2); g.strokeStyle = i ? c : '#ffffff'; g.lineWidth = 9 - i * 2; g.beginPath(); g.arc(0, 0, 60 + i * 13, 0.15, Math.PI - 0.15); g.stroke(); } }
            g.restore();
        }
    };

    /* Lôi ngục: vòng cột sét từ mây xuống đất vây quanh, càng về cuối càng nhiều cột */
    function wall(g, F, p, cy, c, k, t, front) {
        if (!T) return;
        const n = low() ? 5 : 11;
        for (let i = 0; i < n; i++) {
            const a = i * TAU / n + t * 0.06, s = Math.sin(a);
            if (s > 0 !== front) continue;
            const beat = t * (0.9 + 0.5 * rnd(i)) + rnd(i * 3) * 9, step = Math.floor(beat), u = beat - step;
            if (rnd(step * 7 + i) > 0.3 + 0.6 * k || u > 0.55) continue;
            const x = p.x + Math.cos(a) * THIEN_KIEP.wallR, y = p.y + s * THIEN_KIEP.wallR * 0.5;
            if (!F.inView(x, y, 260)) continue;
            const re = Math.floor(u * 9);
            drawBolt(g, forge(x + (rnd(step + i) - 0.5) * 160, cy + 20, x, y, step * 31 + i * 7 + re * 101, 0.13, low() ? 0 : 3), c, power * (1 - u / 0.55) * (front ? 0.95 : 0.7), front ? 5 : 3.6);
            glowAt(g, x, y, 90, c, 0.8 * (1 - u / 0.55));
        }
    }
    /* Thiên nhãn: con mắt mở dần giữa mắt bão, nhìn thẳng xuống người chịu kiếp */
    function eye(g, x, y, c, k, t, hit) {
        const open = smooth((k - 0.06) / 0.3) * (t % 7.3 < 0.16 ? 0.12 : 1) * power;
        if (open < 0.03) return;
        const w = 218, h = 96 * open, lid = s => { g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.42, y - h * s * 1.5, x, y - h * s); g.quadraticCurveTo(x + w * 0.42, y - h * s * 1.5, x + w, y); };
        const shape = () => { g.beginPath(); lid(1); g.quadraticCurveTo(x + w * 0.42, y + h * 1.25, x, y + h * 0.9); g.quadraticCurveTo(x - w * 0.42, y + h * 1.25, x - w, y); g.closePath(); };
        g.save();
        /* Gân sét toả ra từ khoé mắt */
        g.globalCompositeOperation = 'lighter';
        const beat = Math.floor(t * 7);
        if (!low()) for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8 + (rnd(i) - 0.5) * 0.3, x1 = x + Math.cos(a) * w * 0.8, y1 = y + Math.sin(a) * h; if (rnd(beat + i * 5) < 0.45) drawBolt(g, forge(x1, y1, x + Math.cos(a) * w * 2.1, y + Math.sin(a) * w * 0.8, beat * 3 + i * 41, 0.2, 2), c, 0.55 * power, 2.6); }
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = power;
        shape(); g.fillStyle = '#05030a'; g.fill();
        g.save(); shape(); g.clip();
        const r = 92, iris = g.createRadialGradient(x, y, 6, x, y, r);
        iris.addColorStop(0, '#ffffff'); iris.addColorStop(0.2, mix(c, '#ffffff', 0.55)); iris.addColorStop(0.55, c); iris.addColorStop(0.86, mix(c, '#12020a', 0.7)); iris.addColorStop(1, '#05030a');
        g.fillStyle = iris; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(6,2,10,.5)'; g.lineWidth = 2.6;
        for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + Math.sin(t * 0.4) * 0.12, r0 = 24 + 8 * rnd(i), r1 = r * (0.7 + 0.28 * rnd(i * 3)); g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); }
        /* Con ngươi dọc, co lại mỗi lần sét đánh */
        g.fillStyle = '#020104'; g.beginPath(); g.ellipse(x, y, 12 + 13 * (1 - hit) + 3 * Math.sin(t * 1.7), 78, 0, 0, TAU); g.fill();
        const lids = g.createLinearGradient(0, y - h, 0, y + h); lids.addColorStop(0, 'rgba(2,1,6,.92)'); lids.addColorStop(0.42, 'rgba(2,1,6,0)'); lids.addColorStop(0.75, 'rgba(2,1,6,0)'); lids.addColorStop(1, 'rgba(2,1,6,.7)');
        g.fillStyle = lids; g.fillRect(x - w, y - h * 1.6, w * 2, h * 3.2);
        g.restore();
        g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
        for (const [lw, q] of [[16, 0.16], [7, 0.4], [2.6, 0.95]]) { shape(); g.lineWidth = lw; g.globalAlpha = power * q * (0.7 + 0.3 * hit); g.strokeStyle = lw < 3 ? mix(c, '#ffffff', 0.6) : c; g.stroke(); }
        g.restore();
    }

    function back(F, g, now) {
        if (T && power > 0.02) AROUND[T.t.effect]?.(g, F.player, now / 1000, T.t.color, T.k, false);
        herd.forEach(d => d.draw(g, F.player, false, 1, ceiling(90)));
    }
    /* Trước người: màn hộ thể, rồi trời và sét ở trên cùng */
    function sky(F, g, now) {
        if (power < 0.02) { herd.forEach(d => d.draw(g, F.player, true, 1, ceiling(14))); return; }
        const p = F.player, C = T?.t.color || '#c58bff', k = T?.k || 0, t = now / 1000, hit = clamp(1 - (now - hitAt) / 650), cy = p.y - skyH;
        if (T) {
            AROUND[T.t.effect]?.(g, p, t, C, k, true);
            /* Màn hộ thể: mỏng như bọt nước, trúng sét thì hiện các ô lục giác loang từ đỉnh xuống */
            g.save(); g.globalCompositeOperation = 'lighter'; g.translate(p.x, p.y - 42);
            const d = g.createRadialGradient(0, 0, 38, 0, 0, 74); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.8, `rgba(${rgb(C).join()},.12)`); d.addColorStop(1, `rgba(${rgb(mix(C, '#ffffff', 0.5)).join()},.75)`);
            g.globalAlpha = power * (0.4 + 0.6 * hit); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 74, 0, TAU); g.fill();
            if (hit > 0.02) { g.beginPath(); g.arc(0, 0, 73, 0, TAU); g.clip(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; const reach = (1 - hit) * 190; for (let r = -5; r <= 5; r++) for (let q = -5; q <= 5; q++) { const x = q * 25.5 + (r & 1) * 12.7, y = r * 22, far = Math.hypot(x, y + 74); g.globalAlpha = power * hit * clamp(1 - Math.abs(far - reach) / 46); if (g.globalAlpha < 0.02) continue; g.beginPath(); for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](x + Math.sin(i * TAU / 6) * 14, y + Math.cos(i * TAU / 6) * 14); g.closePath(); g.stroke(); } }
            g.restore();
        }
        /* Kiếp vân: ba tầng xoáy khác tốc độ, mắt bão ngay trên đầu */
        const R = THIEN_KIEP.skyR * (0.9 + 0.2 * k), heap = HEAP.slice(0, low() ? 46 : 104).map(q => { const a = q.a + t * (0.05 + 0.2 * (1 - q.u)), rr = R * (0.2 + 1.55 * q.u); return { q, x: p.x + Math.cos(a) * rr, y: cy - 40 - q.u * 120 + Math.sin(a) * rr * (Math.sin(a) > 0 ? 0.13 : 0.3) + Math.sin(t * 0.8 + q.bob) * 5, a }; }).sort((m, n) => m.y - n.y);
        const top = g.createLinearGradient(0, cy - 380, 0, cy + 210); top.addColorStop(0, `rgba(5,5,14,${0.95 * power})`); top.addColorStop(0.6, `rgba(8,8,20,${0.6 * power})`); top.addColorStop(1, 'rgba(8,8,20,0)');
        g.fillStyle = top; g.fillRect(F.cam.x - 40, F.cam.y - 60, F.viewWorldW + 80, Math.max(0, cy + 210 - F.cam.y + 60));
        wall(g, F, p, cy, C, k, t, false);
        /* Chớp ngầm: nháy sau lưng các cụm mây nên chỉ thấy viền mây sáng lên */
        for (let i = 0; i < 7; i++) { const s = Math.floor(t * 2.6 + i * 0.7), f = (t * 2.6 + i * 0.7) % 1; if (rnd(s * 3 + i) < 0.5) glowAt(g, p.x + (rnd(s + i * 9) - 0.5) * R * 2.2, cy - 30 + (rnd(s * 5 + i) - 0.5) * R * 0.35, 300, mix(C, '#ffffff', 0.4), 0.85 * (1 - f)); }
        heap.forEach(({ q, x, y }) => { if (!F.inView(x, y, 420)) return; const w = 236 * 1.4 * THIEN_KIEP.cloud * q.s * (0.62 + 0.62 * q.u), h = w * 0.738; g.globalAlpha = power * (0.97 - 0.12 * q.u); g.drawImage(cloud(C, q.v), x - w / 2, y - h / 2, w, h); if (low()) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = power * (0.5 + 0.5 * hit) * (1 - 0.55 * q.u); g.drawImage(lit(C, q.v), x - w / 2, y - h / 2, w, h); g.globalCompositeOperation = 'source-over'; });
        g.globalAlpha = 1;
        /* Mắt bão: trận đồ treo ngược và cột sáng rọi xuống */
        const S = typeof PhapQuang !== 'undefined' ? PhapQuang.sigil(THIEN_KIEP_EL[T?.t.effect] || 'hon') : null;
        g.save(); g.globalCompositeOperation = 'lighter';
        glowAt(g, p.x, cy + 14, 400, C, 0.5 + 0.35 * hit); glowAt(g, p.x, cy + 14, 110, '#ffffff', 0.2 + 0.4 * hit);
        if (S) { g.globalAlpha = power * (0.6 + 0.4 * hit); g.translate(p.x, cy + 16); g.scale(1, 0.36); for (const [r, turn, q] of [[400, 0.09, 0.45], [286, -0.16, 0.7], [190, 0.26, 1]]) { g.save(); g.globalAlpha *= q; g.rotate(t * turn); g.drawImage(S.outer, -r, -r, r * 2, r * 2); g.restore(); } }
        g.restore();
        eye(g, p.x, cy + 10, C, k, t, hit);
        const beam = g.createLinearGradient(0, cy, 0, p.y - 40); beam.addColorStop(0, `rgba(${rgb(C).join()},.5)`); beam.addColorStop(1, `rgba(${rgb(C).join()},0)`);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = power * (0.3 + 0.3 * hit); g.fillStyle = beam; g.beginPath(); g.moveTo(p.x - 120, cy + 40); g.lineTo(p.x + 120, cy + 40); g.lineTo(p.x + 96, p.y - 30); g.lineTo(p.x - 96, p.y - 30); g.fill(); g.restore();
        wall(g, F, p, cy, C, k, t, true);
        herd.forEach(d => d.draw(g, p, true, 1, ceiling(14)));
        bolts = bolts.filter(b => now - b.at < b.ms);
        bolts.forEach(b => { const u = (now - b.at) / b.ms; if (u < 0) return; const re = Math.floor(u * (b.main ? 6 : 3)); if (b.re !== re) { b.re = re; b.shape = forge(b.x1, b.y1, b.x2, b.y2, b.seed + re * 101, 0.2, b.main ? 6 : 2); } drawBolt(g, b.shape, mix(C, '#ffffff', b.main ? 0.12 : 0), Math.pow(1 - u, 0.7) * (0.72 + 0.28 * rnd(b.seed + re)), b.w); });
    }

    return { ground, back, sky, get lift() { return power * THIEN_KIEP.camLift; }, get zoom() { return 1 - (1 - THIEN_KIEP.zoom) * smooth(power); }, on: () => power > 0.02 };
})();
if (typeof window !== 'undefined') window.ThienKiep = ThienKiep;
