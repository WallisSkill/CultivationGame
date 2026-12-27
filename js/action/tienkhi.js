/* ===========================================================
   TIÊN KHÍ — phần cử động quanh nhân vật, vẽ đúng lưới điểm ảnh của tranh nên liền một thể với người.
   - Phi bạch: hai dải lụa buông từ vai, có sức nặng thật: đi thì bay ngược lại, đứng thì phất phơ theo gió.
   - Hộ thân: mỗi hệ tu có vật bay quanh người từ Kim Đan (kiếm, đan hỏa, phù, tràng hạt, ma khí, cờ trận, âm phù, bướm độc, rồng, hồ hỏa...).
   Người chơi, người chơi khác và NPC có hào quang riêng đều có; quái thì không. Đồ họa Thấp: tắt.
=========================================================== */
const TIEN_KHI = { ribbonFrom: 1, wardFrom: 2, links: 21, gap: 2.6 };

const TienKhi = (() => {
    const TAU = Math.PI * 2, memo = new WeakMap();
    const low = () => typeof GameQuality !== 'undefined' && GameQuality.level() === 'thap';
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');
    const tone = (c, k) => `rgb(${rgb(c).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join()})`;
    const PATHS = ['kiem', 'phap', 'the', 'yeu', 'ma', 'phat', 'dan', 'tran', 'long', 'doc', 'cam', 'ho'];
    const SILK = { kiem: '#8fd0ff', phap: '#b99cff', the: '#ff9a4a', yeu: '#a6e36a', ma: '#e0405a', phat: '#ffcf5a', dan: '#7ff0bc', tran: '#ffd47a', long: '#5fe0e8', doc: '#b6f05a', cam: '#ff8f7a', ho: '#ff9ad2' };

    /* Hệ tu của một hình: đọc từ tên bộ tranh (kiem_m, dan_f...) */
    const pathOf = L => { const id = String(L?.sprite || '').split('_')[0]; return PATHS.includes(id) ? id : null; };

    function of(e, look, rec) {
        const L = ActionPainter.resolve(look), realm = look.ringRealm, path = pathOf(L), me = !e.isNpc && !e.look && e.side === 'player';
        const noble = me || path || isHex(look.aura);
        return { path, ribbon: noble && realm != null && realm >= TIEN_KHI.ribbonFrom, ward: path && realm != null && realm >= TIEN_KHI.wardFrom, plume: L.sprite === 'npc_ngo_khong', silk: isHex(look.aura) && !path ? look.aura : SILK[path] || '#cfe6ff', realm: realm || 0 };
    }

    /* ---------- dải lụa ---------- */
    function sim(m, e, rec, now, px) {
        const dt = Math.min(0.05, Math.max(0.001, (now - (m.at || now)) / 1000)), dx = m.x == null ? 0 : (e.x - m.x) / px, dy = m.x == null ? 0 : (e.y - m.y) / px, jump = Math.hypot(dx, dy) > 60;
        m.at = now; m.x = e.x; m.y = e.y;
        const h = rec.canvas.height ? rec.height / (rec.fh / rec.canvas.height) : 70, side = rec.view === 'side', back = rec.flip ? 1 : -1;
        const anchors = side ? [[2 * back, -h * 0.6], [3 * back, -h * 0.52]] : [[-8, -h * 0.58], [8, -h * 0.58]];
        const t = now / 1000, S = 2, step = dt / S;
        (m.chains ||= anchors.map((a, k) => Array.from({ length: TIEN_KHI.links }, (_, i) => ({ x: a[0] + (k ? 1 : -1) * i * 1.4, y: a[1] + i * 2, ox: 0, oy: 0, fresh: true })))).forEach((c, k) => {
            const out = side ? back : k ? 1 : -1;
            c.forEach(p => { if (p.fresh) { p.ox = p.x; p.oy = p.y; p.fresh = false; } if (!jump) { p.x -= dx; p.y -= dy; p.ox -= dx * 0.93; p.oy -= dy * 0.93; } });
            for (let s = 0; s < S; s++) {
                c.forEach((p, i) => {
                    if (!i) return;
                    const u = i / c.length, z = m.seed, wind = Math.sin(t * 0.45 + z) * 0.5 + 0.7, gust = Math.sin(t * 1.35 + z + k * 2.4 - i * 0.36) * 58 + Math.sin(t * 3.1 + z * 1.7 - i * 0.7 + k * 1.1) * 26;
                    const ax = out * (26 + 34 * wind * (1 - u * 0.4)) + gust * (0.35 + u) * wind, ay = 74 - u * 64 * wind + Math.cos(t * 1.8 + z - i * 0.44 + k * 1.7) * 66 * u * wind;
                    const vx = (p.x - p.ox) * 0.965, vy = (p.y - p.oy) * 0.965;
                    p.ox = p.x; p.oy = p.y; p.x += vx + ax * step * step * 26; p.y += vy + ay * step * step * 26;
                });
                for (let r = 0; r < 4; r++) {
                    c[0].x = anchors[k][0]; c[0].y = anchors[k][1];
                    for (let i = 1; i < c.length; i++) {
                        const a = c[i - 1], b = c[i], ex = b.x - a.x, ey = b.y - a.y, l = Math.hypot(ex, ey) || 1, f = (l - TIEN_KHI.gap) / l, w = i === 1 ? 0 : 0.5;
                        a.x += ex * f * w; a.y += ey * f * w; b.x -= ex * f * (1 - w); b.y -= ey * f * (1 - w);
                    }
                }
                c.forEach(p => { if (p.y > 3) p.y = 3; });
            }
        });
    }
    function silk(g, m, color, now) {
        const ink = tone(color, -0.62), dark = tone(color, -0.24), light = tone(color, 0.5), t = now / 1000;
        m.chains.forEach((c, k) => {
            const cells = [];
            for (let i = 1; i < c.length; i++) {
                const a = c[i - 1], b = c[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))));
                for (let s = 0; s < n; s++) {
                    const q = s / n, u = (i - 1 + q) / (c.length - 1), twist = Math.sin(u * 7.5 - t * 2.2 + k * 1.9), wide = Math.max(1, Math.round((1.4 + 2.6 * Math.abs(twist)) * (1 - Math.pow(u, 5) * 0.6)));
                    cells.push([Math.round(a.x + (b.x - a.x) * q), Math.round(a.y + (b.y - a.y) * q), wide, twist > 0.35 ? light : twist < -0.35 ? dark : color]);
                }
            }
            /* Viền trước, lụa sau: dải khép kín, không đứt nét */
            g.fillStyle = ink;
            cells.forEach(([x, y, w]) => g.fillRect(x - 1, y - (w >> 1) - 1, 3, w + 2));
            cells.forEach(([x, y, w, f]) => { g.fillStyle = f; g.fillRect(x, y - (w >> 1), 1, w); g.fillRect(x + 1, y - (w >> 1), 1, w); });
            g.fillStyle = tone(color, 0.82);
            cells.forEach(([x, y, w, f], i) => { if (f === light && w > 2 && i % 3) g.fillRect(x, y - (w >> 1), 1, 1); });
        });
    }

    /* ---------- vật hộ thân: hình điểm ảnh nhỏ, chữ là chỉ số màu ---------- */
    const ART = {
        kiem: { c: ['#16304e', '#6fc0ff', '#e6f6ff', '#ffd36a'], p: ['..0..', '.010.', '.020.', '.020.', '.010.', '.020.', '.010.', '.020.', '.010.', '03330', '..0..', '..3..', '..0..'] },
        phap: { c: ['#2a1a52', '#8f6bff', '#e9dcff', '#ffd36a'], p: ['.0000.', '012210', '013310', '012210', '011310', '013310', '012210', '011110', '.0000.'] },
        the: { c: ['#4a1a08', '#ff7a2a', '#ffe08a', '#ffffff'], p: ['..0..', '.010.', '01210', '12321', '01210', '.010.', '..0..'] },
        yeu: { c: ['#1c3a10', '#7fd04a', '#e0ffb0', '#ffd36a'], p: ['...00', '..010', '.0120', '01210', '0210.', '010..', '00...'] },
        ma: { c: ['#1a0610', '#b01e3c', '#ff8a9a', '#ffffff'], p: ['..0...', '.010..', '.0110.', '012110', '013310', '.0110.', '..00..'] },
        phat: { c: ['#5a3206', '#ffb52e', '#fff0b0', '#ffffff'], p: ['.000.', '01210', '02320', '01210', '.000.'] },
        dan: { c: ['#0c3a2a', '#35d08c', '#d8ffe8', '#ffe28a'], p: ['..00..', '.0110.', '012210', '023320', '012210', '.0110.', '..00..'] },
        tran: { c: ['#4a2a08', '#e8483a', '#ffd36a', '#fff3cc'], p: ['30....', '3000..', '321100', '311210', '321100', '3000..', '3.....', '3.....', '3.....'] },
        long: { c: ['#08333c', '#2ec4d0', '#c8fff8', '#ffd36a'], p: ['.00.', '0120', '0210', '.00.'] },
        doc: { c: ['#26380a', '#a4e034', '#f2ffb8', '#7a3aff'], p: ['00.0.00', '0120210', '0130310', '.01010.', '0120210', '.00.00.'] },
        cam: { c: ['#4a1610', '#ff6a52', '#ffe0b0', '#ffffff'], p: ['..000.', '..0110', '..0.10', '..0.00', '000...', '0210..', '0110..', '.00...'] },
        ho: { c: ['#5a1840', '#ff6ab8', '#ffe0f4', '#ffffff'], p: ['...0..', '..010.', '.0110.', '.01210', '013210', '.0310.', '..00..'] }
    };
    const baked = new Map();
    function art(id) {
        let c = baked.get(id);
        if (c) return c;
        const A = ART[id], w = Math.max(...A.p.map(r => r.length)), h = A.p.length;
        c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d');
        A.p.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = A.c[ch]; g.fillRect(x, y, 1, 1); } }));
        baked.set(id, c);
        return c;
    }
    const COUNT = { kiem: 4, phap: 4, the: 3, yeu: 5, ma: 5, phat: 9, dan: 3, tran: 4, long: 11, doc: 3, cam: 3, ho: 4 };
    /* front: chỉ vẽ nửa vòng đang ở phía trước người (hoặc phía sau), để vật thật sự đi vòng quanh */
    function ward(g, I, h, now, front, busy) {
        const id = I.path, A = art(id), n = COUNT[id] + (I.realm >= 9 && id !== 'long' && id !== 'phat' ? 1 : 0), t = now / 1000, C = ART[id].c;
        for (let i = 0; i < n; i++) {
            const chain = id === 'long', a = chain ? t * 1.5 - i * 0.2 : t * (id === 'phat' ? 0.7 : id === 'doc' ? 1.3 : 0.95) + i * TAU / n, near = Math.sin(a) > 0;
            if (near !== front) continue;
            const R = (id === 'phat' ? 23 : chain ? 28 : 29) + (busy ? 5 : 0), lift = id === 'doc' ? Math.sin(t * 3 + i * 2) * 7 : chain ? Math.sin(t * 1.5 - i * 0.2 + 1) * 13 : Math.sin(t * 1.8 + i * 1.7) * 3;
            const x = Math.round(Math.cos(a) * R), y = Math.round(-h * (id === 'phat' ? 0.42 : 0.5) + Math.sin(a) * R * 0.32 + lift);
            /* Vệt sáng mờ phía sau */
            if (!chain) { g.globalAlpha = 0.34; g.fillStyle = C[1]; for (let k = 1; k < 5; k++) { const b = a - k * 0.13; g.fillRect(Math.round(Math.cos(b) * R), Math.round(y + (Math.sin(b) - Math.sin(a)) * R * 0.32), 2, 1); } }
            g.globalAlpha = front ? 1 : 0.86;
            if (chain) {
                /* Rồng nhỏ: đầu có sừng, thân nhỏ dần */
                const s = i ? Math.max(1, 5 - Math.floor(i * 0.42)) : 6;
                g.fillStyle = C[0]; g.fillRect(x - (s >> 1) - 1, y - (s >> 1) - 1, s + 2, s + 2);
                g.fillStyle = i ? C[1] : C[2]; g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
                if (!i) { g.fillStyle = C[3]; g.fillRect(x - 3, y - 6, 1, 3); g.fillRect(x + 2, y - 6, 1, 3); g.fillStyle = C[0]; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); } else { g.fillStyle = C[2]; g.fillRect(x - (s >> 1), y - (s >> 1), Math.max(1, s - 2), 1); }
                continue;
            }
            const flap = id === 'doc' && Math.sin(t * 14 + i) > 0 ? 0.5 : 1, w = Math.max(1, Math.round(A.width * flap));
            g.drawImage(A, x - (w >> 1), y - (A.height >> 1), w, A.height);
        }
        g.globalAlpha = 1;
    }
    /* Cặp linh vũ trên mũ Ngộ Không: hai chiếc lông trĩ dài, vằn nâu kem, rung theo gió và ngả lại khi chạy */
    function plume(g, m, e, rec, h, now) {
        const t = now / 1000, drag = m.px == null ? 0 : Math.max(-1, Math.min(1, (e.x - m.px) * 0.5)) * (rec.flip ? 1 : 1);
        m.px = e.x; m.lean = (m.lean || 0) + (drag - (m.lean || 0)) * 0.12;
        const base = rec.view === 'side' ? [[-1, -1], [2, -1]] : [[-4, -1], [4, 1]];
        base.forEach(([bx, s], k) => {
            const out = rec.view === 'side' ? (rec.flip ? 1 : -1) : s, y0 = -h * 0.97;
            for (let i = 0; i <= 27; i++) {
                const u = i / 27, sway = Math.sin(t * 2.4 + k * 1.3 - u * 2.2) * 2.6 * u, x = Math.round(bx + out * (3 + 21 * u * u + (rec.view === 'side' ? k * 5 * u : 0)) + sway - m.lean * 16 * u * u), y = Math.round(y0 - 23 * Math.sin(u * 2.15) + Math.cos(t * 1.9 + k - u * 2) * 1.6 * u);
                g.fillStyle = '#3a1c10'; g.fillRect(x - 1, y - 1, 3, 3);
                g.fillStyle = i > 24 ? '#e8483a' : i % 4 < 2 ? '#f2dca6' : '#a8562a'; g.fillRect(x, y, u > 0.72 ? 2 : 1, 2);
            }
        });
    }
    /* Đốm sáng đọng ở đồ vật: lóe lên hình chữ thập rồi tắt */
    function glint(g, m, h, now) {
        const beat = 2600, k = (now + m.seed * 10) % beat / beat;
        if (k > 0.13) return;
        const n = Math.floor((now + m.seed) / beat), r = v => { const q = Math.sin(n * v + m.seed) * 43758.5; return q - Math.floor(q); };
        const x = Math.round((r(12.9) - 0.5) * 20), y = Math.round(-h * (0.16 + r(78.2) * 0.7)), s = Math.round(3.4 * Math.sin(Math.PI * k / 0.13));
        g.fillStyle = '#ffffff'; g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1);
        if (s > 1) g.fillRect(x - 1, y - 1, 3, 3);
    }

    function draw(g, e, look, rec, x, y, scale, now, front) {
        if (low() || rec?.pixel !== 2 || rec.blank || !look || e.state === 'dead') return;
        let m = memo.get(e);
        if (!m) memo.set(e, m = { seed: Math.random() * 900 });
        if (m.look !== look) { m.look = look; m.info = of(e, look, rec); }
        const I = m.info;
        if (!I.ribbon && !I.ward && !I.plume) return;
        g.save();
        const n = ActionPainter.pixelSpace(g, { ...rec, flip: false }, x, y, scale);
        if (n) {
            const h = rec.height / (rec.fh / rec.canvas.height), T = Math.max(0.2, rec.fh / rec.canvas.height * scale), lying = rec.state === 'meditate' ? 0.72 : 1;
            if (I.plume && !front) plume(g, m, e, rec, h, now);
            if (!front && I.ribbon) { sim(m, e, rec, now, T); silk(g, m, I.silk, now); }
            if (I.ward) ward(g, I, h * lying, now, front, e.state === 'cast' || e.state === 'attack');
            if (front && (I.ribbon || I.ward)) glint(g, m, h * lying, now);
        }
        g.restore();
    }

    return { back: (g, e, look, rec, x, y, s, now) => draw(g, e, look, rec, x, y, s, now, false), front: (g, e, look, rec, x, y, s, now) => draw(g, e, look, rec, x, y, s, now, true), art, SILK };
})();
if (typeof window !== 'undefined') window.TienKhi = TienKhi;
