/* ===========================================================
   HỢP THÔNG — tuyệt kỹ (R) và Đại Thần Thông (V) ra nối nhau trong 6 giây thì hợp thành một chiêu thứ ba.
   Mỗi thần thông một chiêu hợp có cách đánh riêng; binh khí, màu hệ và chữ cuối tên lấy từ tuyệt kỹ,
   nên đổi bộ chiêu là ra chiêu hợp khác. Thứ tự cũng khác nhau:
     V rồi R (thuận): đánh vào chỗ địch, đủ lực.   R rồi V (nghịch): nổ quanh mình, nhẹ hơn nhưng được hộ thuẫn.
   Tỷ thí cấm thần thông nên cũng không có chiêu hợp. state.hopThong = { id thần thông: 1 thuận | 2 nghịch | 3 cả hai }
=========================================================== */
const HOP_THONG = {
    suc_dia: { ten: 'Liệt Không', glyph: '裂', ms: 1750, desc: 'sáu vết nứt không gian mở vây quanh, binh khí khổng lồ từ mỗi vết xuyên chéo qua tâm rồi cả vùng vỡ tung' },
    nguyen_than: { ten: 'Phân Hồn', glyph: '魂', ms: 1900, desc: 'ba nguyên thần đứng ba góc thay nhau chém, cuối cùng cùng lao vào hợp làm một nhát' },
    phap_thien: { ten: 'Kình Thiên', glyph: '擎', ms: 2100, desc: 'pháp tướng cao ngất hiện ra vung binh khí bổ ba nhát, nhát cuối nứt đất' },
    dinh_than: { ten: 'Đoạn Thời', glyph: '斷', ms: 2000, desc: 'thời gian ngừng, mười hai nhát chém nằm im giữa không trung, rồi cùng bung ra một lượt' },
    tu_ly: { ten: 'Nạp Thiên', glyph: '納', ms: 2100, desc: 'càn khôn mở miệng hút mọi thứ vào giữa, ép lại thành một điểm rồi nổ' },
    dao_vuc: { ten: 'Khai Vực', glyph: '域', ms: 2200, desc: 'tám trụ bát quái lần lượt giáng xuống khép thành đại trận, trận khép thì tâm trận sụp' },
    nhan_qua: { ten: 'Nghịch Mệnh', glyph: '命', ms: 2100, desc: 'chỉ đỏ buộc mọi kẻ địch với nhau, càng đông càng đau, mỗi nhịp kéo máu về cho mình' },
    luc_dao: { ten: 'Luân Hồi', glyph: '輪', ms: 2300, desc: 'sáu vầng luân hồi quay quanh, siết dần vào giữa rồi chập làm một' }
};

const HopThong = (() => {
    const WINDOW = 6000, R = 250, SQ = 0.62, TAU = Math.PI * 2, ELS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'], BACK = 0.75, SHIELD = 0.15;
    /* Thuận thì đợi R giáng xong mới tới lượt mình */
    const WAIT = { thuan: 3000, nghich: 450 };
    let mark = { R: null, V: null }, plays = [];
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = k => 1 - (1 - clamp(k)) ** 3, into = k => clamp(k) ** 2;
    const isBoss = e => !!(e.boss || e.worldBoss || e.tier === 'Boss');
    const near = (A, at, r) => A.livingFoes().filter(f => !f.ttHide && Math.hypot(f.x - at.x, f.y - at.y) <= r + f.r);
    const alive = at => at && performance.now() - at.t < WINDOW;

    function hit(h, t, mult, extra = {}) {
        const A = h.A, p = A.player;
        return A.dealDamage(p, t, p.atk * actionGradeScale(p.realmIndex || 0) * mult * (h.back ? BACK : 1), { flat: true, aoe: true, noDodge: true, source: 'skill', element: h.el, ...extra }) || 0;
    }
    const blast = (h, r, mult, extra) => near(h.A, h, r).forEach(t => hit(h, t, mult, extra));
    const shake = (h, n) => h.A.ctx.fx.shake?.(n);

    /* ---------- luật đánh: [mốc ms, việc] ---------- */
    const many = (n, from, gap, fn) => Array.from({ length: n }, (_, i) => [from + i * gap, h => fn(h, i)]);
    const ACT = {
        suc_dia: () => [...many(6, 420, 150, h => { blast(h, R, 1.1); shake(h, 3); }), [1420, h => { blast(h, R + 40, 2.6, { knockback: 50 }); shake(h, 8); }]],
        nguyen_than: () => [...many(9, 260, 120, h => blast(h, R - 40, 0.65)), [1500, h => { blast(h, R, 3.4, { knockback: 30 }); shake(h, 8); }]],
        phap_thien: () => [[560, h => { blast(h, R, 2.2, { knockback: 24 }); shake(h, 6); }], [1050, h => { blast(h, R, 2.2, { knockback: 24 }); shake(h, 6); }], [1650, h => { blast(h, R + 60, 5, { knockback: 60 }); shake(h, 11); }]],
        dinh_than: () => [...many(12, 0, 100, h => near(h.A, h, R + 60).forEach(t => { t.stunUntil = Math.max(t.stunUntil || 0, h.A.now + (isBoss(t) ? 50 : 160)); })), [1450, h => { blast(h, R + 60, 9.2); shake(h, 10); }]],
        tu_ly: () => [...many(6, 150, 200, h => blast(h, R + 80, 0.45)), [1500, h => { blast(h, R, 6.4, { knockback: 110 }); shake(h, 11); }]],
        dao_vuc: () => [...many(8, 220, 150, h => { blast(h, R, 0.8); shake(h, 3); }), [1650, h => { blast(h, R + 20, 3, { knockback: -30 }); shake(h, 9); }]],
        nhan_qua: () => [...many(5, 260, 260, h => {
            const list = near(h.A, h, R + 90), p = h.A.player;
            h.tied = list.slice(0, 10).map(t => t);
            list.forEach(t => hit(h, t, 0.75 + 0.12 * Math.min(8, list.length)));
            if (list.length) h.A.heal(p, p.maxHp * 0.03, true);
        }), [1650, h => { blast(h, R + 90, 3); shake(h, 8); }]],
        luc_dao: () => [...many(6, 200, 210, h => blast(h, R, 0.6)), [1720, h => { blast(h, R + 30, 6, { knockback: 40 }); shake(h, 12); }]]
    };

    /* ---------- gọi chiêu ---------- */
    function ultOf() {
        const def = ActionSkills.ultSkill?.(), tail = def && SANG_DUOI[def.form], name = String(def?.name || '');
        let n = 0; for (const c of name) n = (n * 31 + c.charCodeAt(0)) >>> 0;
        const own = tail?.find(w => name.endsWith(w));
        return { el: def?.element || 'Kim', set: LinhKhi.has(def?.set) ? def.set : 'kiem', word: own || tail?.[n % tail.length] || 'Quy Nhất' };
    }

    function start(A, id, back) {
        const D = HOP_THONG[id], u = ultOf(), p = A.player;
        if (!D) return;
        const name = back ? `${u.word} ${D.ten}` : `${D.ten} ${u.word}`;
        plays.push({ A, id, back, D, name, el: u.el, set: u.set, at: A.now + (back ? WAIT.nghich : WAIT.thuan), x: p.x, y: p.y, ready: false, todo: ACT[id](), tied: [] });
        if (plays.length > 2) plays.shift();
        const seen = (state.hopThong = state.hopThong || {}), bit = back ? 2 : 1;
        if (!((seen[id] || 0) & bit)) { seen[id] = (seen[id] || 0) | bit; log(`🌀 Hợp Thông: tuyệt kỹ và thần thông hòa làm một, thành ${name}. ${D.desc[0].toUpperCase()}${D.desc.slice(1)}.`); }
    }

    function used(A, kind, id) {
        if (A.foes.some(f => f.remote && !f.kiep)) return;
        const t = performance.now();
        if (kind === 'V') { mark.V = { t, id }; if (alive(mark.R)) { mark = { R: null, V: null }; start(A, id, true); } return; }
        mark.R = { t };
        if (alive(mark.V)) { const v = mark.V.id; mark = { R: null, V: null }; start(A, v, false); }
    }

    /* Nút nào đang chờ nối */
    const waiting = () => ({ R: alive(mark.V), V: alive(mark.R) });

    /* ---------- mỗi nhịp ---------- */
    function begin(h) {
        const A = h.A, p = A.player;
        h.ready = true;
        const list = h.back ? [] : A.livingFoes().filter(f => Math.hypot(f.x - p.x, f.y - p.y) < 640).sort((a, b) => isBoss(b) - isBoss(a) || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
        const at = h.back ? p : list[0] || A.input.aim;
        h.x = at.x; h.y = at.y;
        ThanThong.xung(h.name, rgbOf(h.el));
        if (h.back) { p.shield = Math.max(p.shield || 0, Math.round(p.maxHp * SHIELD)); p.shieldUntil = Math.max(p.shieldUntil || 0, A.now + 8000); }
        if (typeof ThienQuang !== 'undefined' && ThienQuang.active) ThienQuang.hush(0.5, h.D.ms + 200);
    }

    function step(A, now, dt) {
        if (!plays.length) return;
        if (A.player.state === 'dead') { plays = []; return; }
        plays = plays.filter(h => h.A === A && now < h.at + h.D.ms + 500);
        plays.forEach(h => {
            const t = now - h.at;
            if (t < 0) return;
            if (!h.ready) begin(h);
            if (h.back && h.id !== 'suc_dia') { h.x = A.player.x; h.y = A.player.y; }
            while (h.todo.length && h.todo[0][0] <= t) { const [, run] = h.todo.shift(); try { run(h); } catch (err) { console.warn(err); } }
            if (h.id === 'tu_ly' && t < 1450) near(A, h, R + 120).forEach(f => {
                const d = Math.hypot(h.x - f.x, h.y - f.y);
                if (!isBoss(f) && d > 24) VaDap.travel(A, f, (h.x - f.x) / d * 260 * dt, (h.y - f.y) / d * 260 * dt);
            });
        });
    }

    /* ---------- vẽ ---------- */
    const L = () => LinhKhi, col = el => LinhKhi.he(el);
    const sang = (g, img, x, y, w, h, a, al) => L().veSang(g, L()[img[0]](img[1]), x, y, w, h, a, al);
    function ring(g, el, x, y, r, a, w = 5) {
        if (a <= 0.02 || r < 2) return;
        const C = col(el);
        g.save(); g.globalCompositeOperation = 'lighter';
        [[w, L().rgba(C.glow, a * 0.8)], [Math.max(1, w * 0.4), `rgba(255,255,255,${a})`]].forEach(([lw, c]) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.ellipse(x, y, r, r * SQ, 0, 0, TAU); g.stroke(); });
        g.restore();
    }
    /* Cú kết dùng chung: chớp trắng, sao, hai vành loang */
    function boom(g, el, x, y, t, r) {
        const k = clamp(t / 520);
        if (t < 0 || k >= 1) return;
        const fade = 1 - k;
        sang(g, ['quang', el], x, y - 20, r * 1.7 * (0.5 + k), r * 1.2 * (0.5 + k), 0, fade * fade * 0.8);
        sang(g, ['sao', el], x, y - 34, r * 1.9 * (0.4 + out(k)), r * 1.9 * (0.4 + out(k)), k * 0.5, fade * 0.85);
        for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2, d = r * (0.25 + 0.95 * out(k)) * (0.8 + (i % 3) * 0.15); trail(g, el, x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * SQ, Math.atan2(Math.sin(a) * SQ, Math.cos(a)), 120 * fade + 20, 18, fade); }
        ring(g, el, x, y, r * (0.3 + out(k)), fade, 12 * fade + 1);
        ring(g, el, x, y, r * (0.1 + out(k) * 0.7), fade, 6 * fade + 1);
    }
    /* Vết nứt không gian */
    function rift(g, el, x, y, a, len, open) {
        if (open <= 0.02) return;
        const C = col(el), w = 17 * open;
        g.save(); g.translate(x, y); g.rotate(a);
        g.shadowColor = C.glow; g.shadowBlur = 18;
        g.beginPath(); g.moveTo(-len, 0); g.lineTo(-len * 0.3, -w * 0.8); g.lineTo(len * 0.1, -w); g.lineTo(len, 0); g.lineTo(len * 0.25, w * 0.7); g.lineTo(-len * 0.2, w); g.closePath();
        g.fillStyle = '#0a0622'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = C.hot; g.stroke();
        g.restore();
    }
    const weapon = (g, h, x, y, a, len, al) => L().ve(g, h.set, h.el, x, y, a, len, al);
    const trail = (g, el, x, y, a, len, w, al) => L().veVet(g, el, x, y, a, len, w, al);

    const GROUND = {
        dao_vuc(g, h, t) { const k = out(t / 500); L().veTran(g, h.el, h.x, h.y, R * k, SQ, t / 1400, clamp((h.D.ms - t) / 300)); },
        dinh_than(g, h, t) { const k = out(t / 260), a = clamp((h.D.ms - 420 - t) / 160); L().veTran(g, 'Thủy', h.x, h.y, (R + 60) * k, SQ, 0, a * 0.9); },
        phap_thien(g, h, t) { [560, 1050, 1650].forEach((m, i) => crack(g, h, t - m, i === 2 ? R + 50 : R * 0.7, i)); },
        luc_dao(g, h, t) { L().veTran(g, h.el, h.x, h.y, R * out(t / 400) * (1 - 0.5 * into((t - 1100) / 600)), SQ, -t / 700, clamp((h.D.ms - t) / 400) * 0.85); },
        tu_ly(g, h, t) { const k = clamp(t / 300) * clamp((1560 - t) / 120); for (let i = 0; i < 4; i++) { const q = 1 - (t / 620 + i / 4) % 1; ring(g, h.el, h.x, h.y, (R + 90) * q, k * (1 - q) * 1.2, 5); } }
    };
    /* Đất nứt sáng dưới nhát bổ */
    function crack(g, h, t, r, seed) {
        const k = clamp(t / 700);
        if (t < 0 || k >= 1) return;
        const C = col(h.el), grow = out(t / 160);
        g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
            const a = i / 9 * TAU + seed * 0.5, p = [[0, 0], [0.35, 0.14], [0.65, -0.1], [1, 0.08]];
            for (const [w, c] of [[9, L().rgba(C.glow, 0.5 * (1 - k))], [3, `rgba(255,255,255,${1 - k})`]]) {
                g.lineWidth = w * (1 - k * 0.6); g.strokeStyle = c; g.beginPath();
                p.forEach(([d, o], n) => { const q = a + o, x = h.x + Math.cos(q) * r * d * grow, y = h.y + Math.sin(q) * r * d * grow * SQ; n ? g.lineTo(x, y) : g.moveTo(x, y); });
                g.stroke();
            }
        }
        g.restore();
    }

    const AIR = {
        suc_dia(g, h, t) {
            for (let i = 0; i < 6; i++) {
                const a = i / 6 * TAU + 0.35, x = h.x + Math.cos(a) * R, y = h.y - 40 + Math.sin(a) * R * SQ, go = t - (300 + i * 150), open = out((t - i * 60) / 260) * clamp((1500 - t) / 250);
                rift(g, h.el, x, y, a + Math.PI / 2, 74, open);
                const k = clamp(go / 260);
                if (go <= 0 || k >= 1) continue;
                const d = 1 - k * 2, X = h.x + Math.cos(a) * R * d, Y = h.y - 40 + Math.sin(a) * R * SQ * d, dir = Math.atan2(-Math.sin(a) * SQ, -Math.cos(a));
                trail(g, h.el, X, Y, dir, 330, 74, 0.95);
                weapon(g, h, X + Math.cos(dir) * 70, Y + Math.sin(dir) * 70, dir, 230, 1);
            }
            boom(g, h.el, h.x, h.y - 20, t - 1420, R * 0.9);
        },
        nguyen_than(g, h, t) {
            const A = h.A, join = into((t - 1300) / 200);
            for (let i = 0; i < 3; i++) {
                const a = i / 3 * TAU + 0.5 + Math.floor(t / 360) * 0.7 * (t < 1300), d = 170 * (1 - join), x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d * SQ, turn = Math.floor((t - 260) / 120) % 3 === i, al = clamp(t / 200) * clamp((1560 - t) / 120);
                ThanThong.bong(g, x, y, { state: turn || join > 0 ? 'attack' : 'idle', facing: Math.atan2(h.y - y, h.x - x), t: (t % 360) / 1000 * 0.8 }, 1.2, rgbOf(h.el), al * 0.9, 0.55);
                const s = (t - 260 - i * 120) % 360, k = clamp(s / 200);
                if (t > 260 + i * 120 && t < 1340 && k < 1) sang(g, ['trang', h.el], h.x + Math.cos(a) * 34, h.y - 34 + Math.sin(a) * 20, 210, 210, a + Math.PI + (k - 0.5) * 2, 1 - k);
            }
            boom(g, h.el, h.x, h.y - 20, t - 1500, R * 0.85);
        },
        phap_thien(g, h, t) {
            const A = h.A, al = clamp(t / 260) * clamp((2050 - t) / 300);
            ThanThong.bong(g, h.x, h.y - 26, { state: 'cast', facing: 'down', t: t / 1000 }, 4.6 * (0.75 + 0.25 * out(t / 300)), rgbOf(h.el), al * 0.62, 0.62);
            [[560, -1], [1050, 1], [1650, 0]].forEach(([m, side], i) => {
                const s = t - (m - 300), k = clamp(s / 300);
                if (s < 0 || t > m + 260) return;
                const last = i === 2, len = last ? 460 : 350, from = side ? -Math.PI / 2 - side * 1.5 : -Math.PI / 2 - 0.35, to = side ? Math.PI / 2 + side * 0.75 : Math.PI / 2, a = side || 1, ang = from + (to - from) * into(k), fade = clamp((m + 260 - t) / 220);
                const px = h.x - side * 60, py = h.y - (last ? 330 : 270);
                if (last) { const y = h.y - 420 * (1 - into(k)); trail(g, h.el, h.x, y, Math.PI / 2, 420, 150, fade); weapon(g, h, h.x, y, Math.PI / 2, len, fade); }
                else { sang(g, ['trang', h.el], px, py + 60, 560, 560, ang - 0.4, fade * k); weapon(g, h, px + Math.cos(ang) * len, py + Math.sin(ang) * len, ang, len, fade); }
            });
            [560, 1050].forEach(m => boom(g, h.el, h.x, h.y, t - m, R * 0.55));
            boom(g, h.el, h.x, h.y, t - 1650, R + 40);
        },
        dinh_than(g, h, t) {
            const burst = t - 1450;
            for (let i = 0; i < 12; i++) {
                const born = 80 + i * 95, k = clamp((t - born) / 130), a = i * 2.399, off = ((i * 37) % 100 - 50) / 50 * 90, x = h.x + Math.cos(a + 1.57) * off, y = h.y - 36 + Math.sin(a + 1.57) * off * SQ;
                if (t < born) continue;
                const fly = burst > 0 ? out(burst / 260) : 0, al = burst > 0 ? 1 - clamp(burst / 300) : 0.55 + 0.45 * k;
                trail(g, i % 3 ? h.el : 'Thủy', x + Math.cos(a) * (170 * k + fly * 120), y + Math.sin(a) * SQ * (170 * k + fly * 120), Math.atan2(Math.sin(a) * SQ, Math.cos(a)), 340 * k, burst > 0 ? 44 : 20, al);
            }
            boom(g, h.el, h.x, h.y - 24, burst, R + 30);
        },
        tu_ly(g, h, t) {
            const hold = clamp(t / 260) * clamp((1520 - t) / 100), s = 0.6 + 0.4 * out(t / 700);
            if (hold > 0) {
                for (let i = 0; i < 16; i++) { const q = (t / 760 + i * 0.137) % 1, a = i * 2.4 + q * 3.2, d = (R + 70) * (1 - q), x = h.x + Math.cos(a) * d, y = h.y - 50 + Math.sin(a) * d * SQ; trail(g, i % 4 ? h.el : 'Mộc', x, y, Math.atan2(-Math.sin(a) * SQ, -Math.cos(a)) + 0.6, 90 + 60 * q, 16, hold * q); }
                sang(g, ['quang', h.el], h.x, h.y - 50, 250 * s, 250 * s, 0, hold * 0.8);
                g.save(); g.translate(h.x, h.y - 50); g.beginPath(); g.arc(0, 0, 44 * s, 0, TAU); g.fillStyle = `rgba(6,4,22,${hold})`; g.fill(); g.lineWidth = 3; g.strokeStyle = L().rgba(col(h.el).hot, hold); g.stroke(); g.restore();
            }
            boom(g, h.el, h.x, h.y - 30, t - 1500, R + 60);
        },
        dao_vuc(g, h, t) {
            for (let i = 0; i < 8; i++) {
                const a = i / 8 * TAU - Math.PI / 2, x = h.x + Math.cos(a) * R * 0.82, y = h.y + Math.sin(a) * R * 0.82 * SQ, s = t - i * 150, k = clamp(s / 220), al = clamp((1900 - t) / 260), el = ELS[i % 5];
                if (s < 0 || al <= 0) continue;
                const top = y - 520 * (1 - into(k));
                trail(g, el, x, top, Math.PI / 2, 260 + 120 * k, 60, al * (k < 1 ? 1 : 0.55));
                weapon(g, { set: h.set, el }, x, top, Math.PI / 2, 150, al);
                ring(g, el, x, y, 60 * out((s - 220) / 300), clamp(1 - (s - 220) / 420) * (s > 220 ? 1 : 0), 5);
            }
            boom(g, h.el, h.x, h.y - 16, t - 1650, R);
        },
        nhan_qua(g, h, t) {
            const al = clamp(t / 200) * clamp((1900 - t) / 250), list = h.tied.filter(e => e.state !== 'dead'), beat = clamp(1 - ((t - 260) % 260) / 260), p = h.A.player, nodes = [{ x: p.x, y: p.y - 34 }, ...list.map(e => ({ x: e.x, y: e.y - 26 }))];
            g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
            nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b, j) => {
                if (i && (i + j) % 2) return;
                const mx = (a.x + b.x) / 2 + Math.sin(t / 160 + i) * 16, my = (a.y + b.y) / 2 - 40;
                [[8, `rgba(255,60,100,${0.3 * al * (0.5 + beat)})`], [2.2, `rgba(255,205,215,${al})`]].forEach(([w, c]) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke(); });
            }));
            g.restore();
            nodes.slice(1).forEach(n => { sang(g, ['sao', 'Hỏa'], n.x, n.y, 90 + 60 * beat, 90 + 60 * beat, t / 500, al * (0.4 + 0.6 * beat)); });
            if (t < 1650) sang(g, ['quang', h.el], h.x, h.y - 30, 190 + 90 * beat, 150 + 70 * beat, 0, al * 0.5);
            boom(g, h.el, h.x, h.y - 24, t - 1650, R + 20);
        },
        luc_dao(g, h, t) {
            const shrink = 1 - into((t - 900) / 800), al = clamp(t / 260) * clamp((1760 - t) / 80);
            for (let i = 0; i < 6 && al > 0; i++) {
                const el = ELS[i % 5], a = i / 6 * TAU + t / 420 + 2.4 * (1 - shrink), d = R * 0.86 * shrink * out(t / 420), x = h.x + Math.cos(a) * d, y = h.y - 44 + Math.sin(a) * d * SQ, dir = Math.atan2(Math.cos(a) * SQ, -Math.sin(a));
                trail(g, el, x, y, dir, 170, 54, al * 0.9);
                sang(g, ['quang', el], x, y, 120, 120, 0, al);
                g.save(); g.translate(x, y); g.rotate(t / 260); g.globalAlpha *= al; g.lineWidth = 5; g.strokeStyle = col(el).body; g.beginPath(); g.arc(0, 0, 33, 0, TAU); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); for (let s = 0; s < 6; s++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(10, 0); g.lineTo(25, 0); g.stroke(); } g.restore();
            }
            boom(g, h.el, h.x, h.y - 30, t - 1720, R + 50);
        }
    };
    const rgbOf = el => { const n = parseInt(col(el).glow.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };

    function draw(A, g, now, low) {
        plays.forEach(h => { const t = now - h.at; if (h.A !== A || t < 0 || !h.ready) return; g.save(); try { (low ? GROUND : AIR)[h.id]?.(g, h, t); } catch (err) { console.warn(err); } g.restore(); });
    }

    /* Dòng giới thiệu trong bảng Kỹ năng, theo thần thông */
    function rowHTML(id) {
        const D = HOP_THONG[id], seen = state.hopThong?.[id] || 0, w = ultOf().word;
        return `<small class="tt-hop">Nối với R: <b>${D.ten} ${w}</b>${seen & 1 ? ' ✓' : ''} · R trước: <b>${w} ${D.ten}</b>${seen & 2 ? ' ✓' : ''}. ${D.desc[0].toUpperCase()}${D.desc.slice(1)}.</small>`;
    }

    return { used, step, draw, waiting, rowHTML, playing: () => plays.map(h => h.name), clear: () => { plays = []; mark = { R: null, V: null }; } };
})();
