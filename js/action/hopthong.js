/* ===========================================================
   HỢP THÔNG — tuyệt kỹ (R) và Đại Thần Thông (V) ra nối nhau trong 6 giây thì HÒA LÀM MỘT CHIÊU.
   Không phải ra xong chiêu này rồi nổ thêm chiêu kia: thần thông đổi luật của chính màn tuyệt kỹ (tuyetfx.js) đang diễn —
   nhân nó ra nhiều nơi, phóng to, ngừng thời gian giữa chừng, tua ngược, hút nó lại thành một điểm...
   Mười hai màn nhân tám thần thông là chín mươi sáu chiêu hợp khác nhau; tên ghép từ thần thông và chữ cuối của tuyệt kỹ.
     V rồi R (thuận): màn hòa rơi vào chỗ địch, đủ lực.   R rồi V (nghịch): màn hòa mở quanh mình, 3/4 lực, được hộ thuẫn.
   Tỷ thí cấm thần thông nên cũng không có chiêu hợp. state.hopThong = { id thần thông: 1 thuận | 2 nghịch | 3 cả hai }
=========================================================== */
const HOP_THONG = {
    suc_dia: { ten: 'Liệt Không', desc: 'không gian nứt ở ba nơi, màn tuyệt kỹ cùng lúc mở ra ở cả ba' },
    nguyen_than: { ten: 'Phân Hồn', desc: 'ba nguyên thần mỗi người nâng một màn tuyệt kỹ, xoay quanh địch rồi nhập ba thành một' },
    phap_thien: { ten: 'Kình Thiên', desc: 'pháp tướng cao ngất nâng cả màn tuyệt kỹ lớn gấp rưỡi giáng xuống' },
    dinh_than: { ten: 'Đoạn Thời', desc: 'tuyệt kỹ đang diễn thì thời gian ngừng, mọi thứ treo giữa không trung, rồi trút hết trong một chớp mắt' },
    tu_ly: { ten: 'Nạp Thiên', desc: 'màn tuyệt kỹ phủ kín trời bị cuốn nhỏ lại thành một điểm, kéo theo mọi kẻ địch, rồi bung ra' },
    dao_vuc: { ten: 'Khai Vực', desc: 'đại trận mở rộng, màn tuyệt kỹ lần lượt nổ ở tám phương rồi dồn về giữa' },
    nhan_qua: { ten: 'Nghịch Mệnh', desc: 'tuyệt kỹ diễn tới đỉnh thì tua ngược về đầu, rồi giáng thêm lần nữa, máu mất cũng quay về' },
    luc_dao: { ten: 'Luân Hồi', desc: 'tuyệt kỹ đầu thai qua sáu kiếp: sáu màn khác nhau nối nhau, kiếp cuối là chính nó' }
};

const HopThong = (() => {
    const WINDOW = 6000, T = 1.83, FALL = 0.34, S = T + FALL, AFTER = 0.95, TAU = Math.PI * 2, SQ = 0.58, BACK = 0.75, SHIELD = 0.15;
    let mark = { R: null, V: null }, plays = [];
    const X = () => TuyetFx, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, out = k => 1 - (1 - clamp(k)) ** 3, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
    const isBoss = e => !!(e.boss || e.worldBoss || e.tier === 'Boss');
    const near = (A, x, y, r) => A.livingFoes().filter(f => !f.ttHide && Math.hypot(f.x - x, f.y - y) <= r + f.r);
    const alive = at => !!at && performance.now() - at.t < WINDOW;
    const many = (n, from, gap, fn) => Array.from({ length: n }, (_, i) => [from + i * gap, h => fn(h, i)]);
    const rgbOf = el => { const n = parseInt(LinhKhi.he(el).glow.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
    /* share tính theo lực đòn kết của chính tuyệt kỹ: màn thường cộng lại là 1, chiêu hợp chừng 1,7 */
    const strike = (h, x, y, r, share, last = false) => { h.blow(x, y, r, share * (h.back ? BACK : 1), last); h.A.ctx.fx.shake?.(last ? 13 : 3); };

    /* ---------- tám cách hòa ----------
       copies(h, t): các bản của màn tuyệt kỹ đang hiện: { x, y lệch tâm, k cỡ, time giây trong màn, form, flip, turn, alpha, sky, rim }
       hits: [giây, việc] · ground/over: hình của thần thông hòa vào màn */
    const HOA = {
        suc_dia: {
            sec: S + 0.8, setup(h) {
                const far = h.A.livingFoes().filter(f => { const d = Math.hypot(f.x - h.x, f.y - h.y); return d > h.R * 1.1 && d < 900; }).slice(0, 2);
                h.at3 = [[0, 0], ...[[-1.75, -0.28], [1.75, 0.24]].map(([a, b], i) => (far[i] ? [far[i].x - h.x, far[i].y - h.y] : [a * h.R, b * h.R]))];
            },
            copies: (h, t) => h.at3.map(([x, y], i) => ({ x, y, k: i ? 0.8 : 1, time: t - 0.22 - i * 0.26, flip: i % 2 === 1, sky: !i, light: !i })),
            hits: h => h.at3.flatMap(([x, y], i) => [...many(6, 0.5 + i * 0.26, 0.26, q => strike(q, q.x + x, q.y + y, q.R * (i ? 0.8 : 1), i ? 0.08 : 0.1)), [0.22 + i * 0.26 + S, q => strike(q, q.x + x, q.y + y, q.R * (i ? 0.8 : 1), i ? 0.7 : 1.1, true)]]),
            over(g, h, t) {
                h.at3.forEach(([x, y], i) => { const open = out((t - i * 0.26) / 0.24) * clamp((S + 0.5 + i * 0.26 - t) / 0.3); X().rift(g, h.look.el, x - h.R * 0.95 * (i ? 0.8 : 1), y - 120, Math.PI / 2 + 0.12, 190, open); X().rift(g, h.look.el, x + h.R * 0.95 * (i ? 0.8 : 1), y - 120, Math.PI / 2 - 0.12, 190, open); });
            }
        },
        nguyen_than: {
            sec: S, spot(h, i, t) { const a = i / 3 * TAU - Math.PI / 2 + t * 1.5, d = h.R * 1.05 * (1 - ease((t - T * 0.86) / (T * 0.14))); return [Math.cos(a) * d, Math.sin(a) * d * SQ]; },
            copies(h, t) { if (t >= T) return [{ x: 0, y: 0, k: 1.28, time: t, sky: true }]; return [0, 1, 2].map(i => { const [x, y] = this.spot(h, i, t); return { x, y, k: 0.54, time: t, flip: i % 2 === 1, sky: !i, rim: false, light: !i }; }); },
            hits: () => [...many(9, 0.35, 0.16, (h, i) => { const [x, y] = HOA.nguyen_than.spot(h, i % 3, 0.35 + i * 0.16); strike(h, h.x + x * 0.4, h.y + y * 0.4, h.R, 0.07); }), [S, h => strike(h, h.x, h.y, h.R * 1.25, 1.1, true)]],
            ground(g, h, t) {
                const al = clamp(t / 0.25) * clamp((T + 0.12 - t) / 0.16); if (al <= 0) return;
                for (let i = 0; i < 3; i++) { const [x, y] = this.spot(h, i, t); X().neon(g, X().oval(x, y, h.R * 0.5), 3, '#7fdcff', al * 0.8); ThanThong.bong(g, x, y - 6, { state: 'cast', facing: 'down', t }, 2.3, '110,214,255', al * 0.85, 0.62); }
            }
        },
        phap_thien: {
            sec: S / 0.9, copies: (h, t) => [{ x: 0, y: 0, k: 1.5, time: t * 0.9, sky: true }],
            hits: () => [...many(8, 0.4, 0.21, h => strike(h, h.x, h.y, h.R * 1.5, 0.09)), [S / 0.9, h => strike(h, h.x, h.y, h.R * 1.5, 1.05, true)]],
            ground(g, h, t) {
                const al = clamp(t / 0.3) * clamp((S / 0.9 + 0.7 - t) / 0.4), up = 1 + 0.12 * Math.sin(Math.min(1, t / (T / 0.9)) * Math.PI), drop = ease((t - T / 0.9) / 0.34) * 60;
                X().glow(g, h.look.el, 0, -330, 900, 900, al * 0.5); ThanThong.bong(g, 0, -64 + drop, { state: 'cast', facing: 'down', t }, 7.4 * up, '255,204,96', al * 0.92, 0.42);
            }
        },
        dinh_than: {
            HOLD: 1.05, AT: T * 0.62, sec: T * 0.62 + 1.05 + (S - T * 0.62) / 2.8,
            time(t) { return t < this.AT ? t : t < this.AT + this.HOLD ? this.AT : this.AT + (t - this.AT - this.HOLD) * 2.8; },
            copies(h, t) { const end = this.sec; return [{ x: 0, y: 0, k: 1.08, time: t < end ? Math.min(S - 1e-3, this.time(t)) : S + t - end, sky: true }]; },
            hits() { return [...many(20, 0.05, 0.13, h => near(h.A, h.x, h.y, h.R * 1.1).forEach(e => { e.stunUntil = Math.max(e.stunUntil || 0, h.A.now + (isBoss(e) ? 40 : 190)); })), [this.sec, h => strike(h, h.x, h.y, h.R * 1.1, 1.9, true)]]; },
            ground(g, h, t) {
                const on = clamp((t - this.AT + 0.12) / 0.12) * clamp((this.AT + this.HOLD - t) / 0.08), a = clamp(t / 0.3) * clamp((this.sec + 0.3 - t) / 0.3), r = h.R * 1.24;
                if (on > 0) { g.save(); g.globalAlpha *= on * 0.34; g.fillStyle = '#dfeaff'; g.fillRect(-2600, -1900, 5200, 3800); g.restore(); }
                X().neon(g, X().oval(0, 0, r), 5, '#bcd6ff', a);
                for (let i = 0; i < 60; i++) { const q = i / 60 * TAU, k = i % 5 ? 0.94 : 0.86; X().neon(g, z => { z.moveTo(Math.cos(q) * r * k, Math.sin(q) * r * k * SQ); z.lineTo(Math.cos(q) * r, Math.sin(q) * r * SQ); }, i % 5 ? 1.4 : 3.4, '#bcd6ff', a * 0.9); }
                const turn = t < this.AT ? t * 7 : t < this.AT + this.HOLD ? this.AT * 7 : this.AT * 7 + (t - this.AT - this.HOLD) * 26;
                [[0.78, turn, 5], [0.5, turn / 12 + 2, 8]].forEach(([l, q, w]) => X().neon(g, z => { z.moveTo(0, 0); z.lineTo(Math.cos(q - Math.PI / 2) * r * l, Math.sin(q - Math.PI / 2) * r * l * SQ); }, w, '#ffffff', a));
            }
        },
        tu_ly: {
            GO: 1.7, sec: 1.92,
            copies(h, t) { if (t < this.GO) { const k = ease(t / this.GO); return [{ x: 0, y: lerp(0, -50, k), k: lerp(2.2, 0.1, k), turn: k * k * 5 * (h.flip ? -1 : 1), time: Math.min(T - 0.05, t * 1.05), sky: true, rim: false }]; } return t < this.sec ? [] : [{ x: 0, y: 0, k: 1.5, time: S + t - this.sec, sky: true, rim: false }]; },
            hits() { return [...many(8, 0.2, 0.18, h => strike(h, h.x, h.y, h.R * 1.5, 0.06)), [this.sec, h => strike(h, h.x, h.y, h.R * 1.45, 1.25, true)]]; },
            pull: 300,
            over(g, h, t) {
                const k = clamp(t / this.GO), gone = t >= this.sec, a = gone ? 0 : 1; if (!a) { const q = clamp((t - this.sec) / 0.6); for (let i = 0; i < 3; i++) X().neon(g, X().oval(0, 0, h.R * (0.4 + 2 * out(q - i * 0.12))), 14 * (1 - q), i ? '#9af0be' : '#ffffff', 1 - q); return; }
                for (let i = 0; i < 5; i++) X().neon(g, z => { for (let j = 0; j <= 22; j++) { const d = h.R * 2 * (1 - j / 22) ** 1.3, q = i / 5 * TAU + j * 0.2 + t * 5; z[j ? 'lineTo' : 'moveTo'](Math.cos(q) * d, -50 * (j / 22) + Math.sin(q) * d * SQ); } }, 4, i % 2 ? '#9af0be' : LinhKhi.he(h.look.el).glow, 0.75 * clamp(t / 0.3));
                const r = 14 + 52 * k; g.save(); g.shadowColor = '#9af0be'; g.shadowBlur = 44; g.fillStyle = '#030611'; g.beginPath(); g.ellipse(0, -50, r * 1.25, r, 0, 0, TAU); g.fill(); g.restore(); X().neon(g, z => z.ellipse(0, -50, r * 1.25, r, 0, 0, TAU), 5, '#c9ffe0', 1);
            }
        },
        dao_vuc: {
            n: h => (['long', 'tuong', 'sen'].includes(h.form) ? 4 : 8), sec: 0.95 + S, spot(h, i, n) { const a = i / n * TAU - Math.PI / 2; return [Math.cos(a) * h.R * 1.62, Math.sin(a) * h.R * 1.62 * SQ]; },
            copies(h, t) { const n = this.n(h), list = []; for (let i = 0; i < n; i++) { const [x, y] = this.spot(h, i, n), time = (t - 0.2 - i * 1.25 / n) * 1.7; if (time > 0 && time < S + 0.7) list.push({ x, y, k: 0.42, time, flip: i % 2 === 1, sky: false, rim: false, light: false, box: `m${i}` }); } list.sort((p, q) => p.y - q.y); if (t > 0.95) list.push({ x: 0, y: 0, k: 1.12, time: t - 0.95, sky: true }); return list; },
            hits(h) { const n = this.n(h); return [...many(n, 0.2 + S / 1.7, 1.25 / n, (q, i) => { const [x, y] = HOA.dao_vuc.spot(q, i, n); strike(q, q.x + x * 0.5, q.y + y * 0.5, q.R * 1.5, 0.8 / n); }), [this.sec, q => strike(q, q.x, q.y, q.R * 1.4, 1, true)]]; },
            ground(g, h, t) {
                const a = clamp(t / 0.3) * clamp((this.sec + 0.6 - t) / 0.4), r = h.R * 2.1 * out(t / 0.4), n = this.n(h); if (t < 1) { g.save(); g.globalAlpha *= 0.6 * a; g.fillStyle = '#0c0a1e'; g.fillRect(-2600, -1900, 5200, 3800); g.restore(); }
                LinhKhi.veTran(g, h.look.el, 0, 0, r, SQ, t * 0.5, a); X().neon(g, X().oval(0, 0, r), 6, LinhKhi.he(h.look.el).glow, a);
                for (let i = 0; i < n; i++) { const [x, y] = this.spot(h, i, n), lit = clamp((t - i * 1.25 / n) / 0.15); X().neon(g, z => { z.moveTo(0, 0); z.lineTo(x, y); }, 3, LinhKhi.he(h.look.el).body, a * lit * 0.7); }
            }
        },
        nhan_qua: {
            A: T * 0.92 / 1.7, B: 0.5, sec: T * 0.92 / 1.7 + 0.5 + S / 2.3,
            time(t) { return t < this.A ? t * 1.7 : t < this.A + this.B ? T * 0.92 * (1 - ease((t - this.A) / this.B)) : (t - this.A - this.B) * 2.3; },
            copies(h, t) { const back = t >= this.A && t < this.A + this.B; return [{ x: 0, y: 0, k: 1.1, time: t < this.sec ? Math.min(S - 1e-3, Math.max(0, this.time(t))) : S + t - this.sec, sky: true, flip: t > this.A + this.B, box: t < this.A + this.B ? 'a' : 'b', alpha: back ? 0.8 : 1 }]; },
            hits() { return [...many(6, 0.2, 0.14, h => strike(h, h.x, h.y, h.R * 1.1, 0.08)), [this.A + this.B * 0.5, h => { const p = h.A.player; if (near(h.A, h.x, h.y, h.R * 1.2).length) h.A.heal(p, p.maxHp * 0.18); }], ...many(6, this.A + this.B + 0.12, 0.11, h => strike(h, h.x, h.y, h.R * 1.1, 0.08)), [this.sec, h => strike(h, h.x, h.y, h.R * 1.15, 0.95, true)]]; },
            over(g, h, t) {
                const rew = clamp((t - this.A) / 0.1) * clamp((this.A + this.B - t) / 0.1), a = clamp(t / 0.25) * clamp((this.sec - t) / 0.2), p = h.A.player, C = '#ff5a86';
                /* Chỉ nhân quả buộc từng kẻ địch vào tâm màn, lúc tua ngược thì siết lại */
                if (a > 0) near(h.A, h.x, h.y, h.R * 1.6).slice(0, 8).forEach((e, i) => { const x = e.x - h.x, y = e.y - h.y - 26; X().neon(g, z => { z.moveTo(0, -120); z.quadraticCurveTo(x / 2 + Math.sin(t * 6 + i) * 30, y / 2 - 130, x, y); }, 2.6 + 3 * rew, C, a); X().star(g, 'Hỏa', x, y, 70, a, t * 3); });
                if (rew > 0) { for (let i = 0; i < 5; i++) { const q = 1 - (t * 2.6 + i / 5) % 1; X().neon(g, X().oval(0, 0, h.R * 1.6 * q), 6, C, rew * (1 - q) * 1.3); } for (let i = 0; i < 2; i++) { const q0 = -t * 13 + i * Math.PI; X().neon(g, X().oval(0, -30, h.R * 1.25, SQ, q0, q0 + 2), 12, '#ffd0dc', rew); } X().neon(g, z => { z.moveTo(p.x - h.x, p.y - h.y - 30); z.quadraticCurveTo((p.x - h.x) / 2, -200, 0, -40); }, 5, C, rew); }
            }
        },
        luc_dao: {
            W: 0.42, sec: 6 * 0.42 + S - T * 0.7, six(h) { if (!h.six) { const all = X().man.filter(f => f !== h.form), seed = h.name.length + h.R; h.six = Array.from({ length: 5 }, (_, i) => all.splice(Math.floor((seed * 7 + i * 5) % all.length), 1)[0]); h.six.push(h.form); } return h.six; },
            copies(h, t) { const F = this.six(h), i = Math.floor(t / this.W); if (i < 6) { const q = t / this.W - i; return [{ x: 0, y: 0, k: 1.02 + 0.06 * i, form: F[i], time: T * 0.42 + q * T * 0.5, box: `l${i}`, sky: true, alpha: clamp(q / 0.12) * clamp((1 - q) / 0.12) * 0.75 + 0.25, flip: i % 2 === 1 }]; } return [{ x: 0, y: 0, k: 1.38, time: T * 0.7 + t - 6 * this.W, sky: true }]; },
            hits() { return [...many(6, 0.3, this.W, h => strike(h, h.x, h.y, h.R * 1.15, 0.14)), [this.sec, h => strike(h, h.x, h.y, h.R * 1.38, 1, true)]]; },
            over(g, h, t) {
                const i = Math.min(5, Math.floor(t / this.W)), shut = ease((t - 6 * this.W) / 0.55), a = clamp(t / 0.2) * (1 - shut), ELS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', h.look.el], r = h.R * 1.5 * (1 - 0.8 * shut); if (a <= 0) return;
                X().neon(g, X().oval(0, -30, r), 4, '#ffe2a6', a * 0.8);
                ELS.forEach((el, j) => { const q = j / 6 * TAU - Math.PI / 2 - t / this.W * TAU / 6, x = Math.cos(q) * r, y = -30 + Math.sin(q) * r * SQ, on = j === i, s = on ? 150 : 84; X().glow(g, el, x, y, s * 1.5, s * 1.5, a); X().neon(g, z => z.arc(x, y, s * 0.3, 0, TAU), on ? 6 : 3, LinhKhi.he(el).glow, a); X().neon(g, z => { for (let v = 0; v < 6; v++) { const b = v / 6 * TAU + t * 3; z.moveTo(x, y); z.lineTo(x + Math.cos(b) * s * 0.3, y + Math.sin(b) * s * 0.3); } }, 2, LinhKhi.he(el).body, a); });
                const flash = 1 - clamp((t % this.W) / 0.12); if (t < 6 * this.W && t > 0.1) X().glow(g, h.look.el, 0, -40, h.R * 3, h.R * 2, flash * 0.9);
            }
        }
    };

    /* ---------- vào chiêu ---------- */
    const wordOf = def => { const tail = SANG_DUOI[def.form] || [], name = String(def.name || ''); let n = 0; for (const c of name) n = (n * 31 + c.charCodeAt(0)) >>> 0; return tail.find(w => name.endsWith(w)) || tail[n % tail.length] || 'Quy Nhất'; };
    const nameOf = (id, def, back) => (back ? `${wordOf(def)} ${HOP_THONG[id].ten}` : `${HOP_THONG[id].ten} ${wordOf(def)}`);

    function start(A, id, back, src, x, y, wait = 0) {
        const D = HOP_THONG[id], F = HOA[id], p = A.player, def = src.def;
        const h = { A, id, back, D, F, name: nameOf(id, def, back), at: A.now + wait, x, y, R: src.r, form: def.form, ket: def.ket, look: X().look(src.play), blow: src.blow, boxes: {}, flip: def.ket === 'doi' || def.ket === 'troi', todo: null, done: src.done };
        plays.push(h);
        if (plays.length > 2) plays.shift();
        const seen = (state.hopThong = state.hopThong || {}), bit = back ? 2 : 1;
        if (!((seen[id] || 0) & bit)) { seen[id] = (seen[id] || 0) | bit; log(`🌀 Hợp Thông: thần thông hòa vào tuyệt kỹ thành ${h.name}. ${D.desc[0].toUpperCase()}${D.desc.slice(1)}.`); }
        return h;
    }

    /* V vừa ra. Màn tuyệt kỹ trước đó đã diễn thì mở lại quanh mình (nghịch); chưa có thì chờ tuyệt kỹ tới hòa */
    function used(A, kind, id) {
        if (A.foes.some(f => f.remote && !f.kiep)) return;
        const t = performance.now();
        if (kind === 'R') { mark.R = { t, src: null }; return; }
        if (alive(mark.R) && mark.R.src) { const { src, end } = mark.R; mark = { R: null, V: null }; start(A, id, true, src, A.player.x, A.player.y, Math.max(300, end - A.now)); return; }
        mark.V = { t, id };
    }

    /* Tuyệt kỹ tới hồi trút (sangPlay). Có thần thông đang chờ thì màn này thành chiêu hợp, trả về true */
    function merge(c, src, x, y) {
        const A = typeof ActionArena !== 'undefined' && ActionArena.running ? ActionArena : ActionField;
        if (c !== A.player) return false;
        if (alive(mark.V)) { const id = mark.V.id; mark = { R: null, V: null }; start(A, id, false, src, x, y); return true; }
        if (mark.R) Object.assign(mark.R, { src, end: A.now + (S + 0.5) * 1000 });
        return false;
    }

    const waiting = () => ({ R: alive(mark.V), V: alive(mark.R) });

    /* ---------- mỗi nhịp ---------- */
    function begin(h) {
        const p = h.A.player;
        if (h.back) { h.x = p.x; h.y = p.y; p.shield = Math.max(p.shield || 0, Math.round(p.maxHp * SHIELD)); p.shieldUntil = Math.max(p.shieldUntil || 0, h.A.now + 8000); }
        h.F.setup?.(h);
        h.todo = h.F.hits(h).sort((a, b) => a[0] - b[0]);
        ThanThong.xung(h.name, rgbOf(h.look.el));
        if (typeof ThienQuang !== 'undefined' && ThienQuang.active) ThienQuang.hush(0.5, h.F.sec * 1000 + 300);
    }

    function step(A, now, dt) {
        if (!plays.length) return;
        if (A.player.state === 'dead') { plays = []; return; }
        plays = plays.filter(h => h.A === A && now < h.at + (h.F.sec + AFTER) * 1000);
        plays.forEach(h => {
            const t = (now - h.at) / 1000;
            if (t < 0) return;
            if (!h.todo) begin(h);
            while (h.todo.length && h.todo[0][0] <= t) { const [, run] = h.todo.shift(); try { run(h); } catch (err) { console.warn(err); } if (!h.todo.length) h.done?.(); }
            /* Màn hòa trôi theo kẻ địch gần tâm nhất, như tuyệt kỹ thường */
            if (!h.back && t < h.F.sec) { const f = near(A, h.x, h.y, h.R * 1.6).sort((a, b) => isBoss(b) - isBoss(a) || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0], d = f ? Math.hypot(f.x - h.x, f.y - h.y) : 0; if (d > 6) { const go = Math.min(d, 260 * dt); h.x += (f.x - h.x) / d * go; h.y += (f.y - h.y) / d * go; } }
            if (h.F.pull && t < h.F.sec) near(A, h.x, h.y, h.R * 1.8).forEach(f => { const d = Math.hypot(h.x - f.x, h.y - f.y); if (!isBoss(f) && d > 24) VaDap.travel(A, f, (h.x - f.x) / d * h.F.pull * dt, (h.y - f.y) / d * h.F.pull * dt); });
        });
    }

    /* ---------- vẽ: các bản của màn tuyệt kỹ, rồi hình của thần thông ---------- */
    function draw(A, g, now, low) {
        plays.forEach(h => {
            const t = (now - h.at) / 1000, layer = low ? 'ground' : 'over';
            if (h.A !== A || t < 0 || !h.todo) return;
            const light = typeof GameQuality === 'undefined' || GameQuality.level() !== 'thap';
            g.save();
            try {
                const list = h.F.copies(h, t), put = (run) => { g.save(); g.translate(h.x, h.y); run(); g.restore(); };
                /* Trời phủ một lần, dưới mọi thứ khác */
                if (low && h.F.ground) { const sky = list.find(q => q.sky); if (sky && h.id !== 'dao_vuc') X().sky(g, { ...sky, form: sky.form || h.form, T, FALL }, h.x, h.y); put(() => h.F.ground(g, h, t)); }
                list.forEach((q, i) => { const id = q.box || `c${i}`; X().render(layer, g, { ...h.look, c: { ...A.player, x: h.x - 200, y: h.y + 40 }, R: h.R, ket: h.ket, T, FALL, ...q, form: q.form || h.form, x: h.x + q.x, y: h.y + q.y, box: h.boxes[id] = h.boxes[id] || {}, light: light && q.light !== false, sky: h.F.ground && h.id !== 'dao_vuc' ? false : q.sky }); });
                if (!low && h.F.over) put(() => h.F.over(g, h, t));
            } catch (err) { console.warn(err); }
            g.restore();
        });
    }

    /* Dòng giới thiệu trong bảng Kỹ năng, theo thần thông */
    function rowHTML(id) {
        const D = HOP_THONG[id], seen = state.hopThong?.[id] || 0, def = ActionSkills.ultSkill?.();
        if (!def) return '';
        return `<small class="tt-hop">Hòa với R: <b>${nameOf(id, def, false)}</b>${seen & 1 ? ' ✓' : ''} · R trước: <b>${nameOf(id, def, true)}</b>${seen & 2 ? ' ✓' : ''}. ${D.desc[0].toUpperCase()}${D.desc.slice(1)}.</small>`;
    }

    return { used, merge, step, draw, waiting, rowHTML, playing: () => plays.map(h => h.name), clear: () => { plays = []; mark = { R: null, V: null }; } };
})();
