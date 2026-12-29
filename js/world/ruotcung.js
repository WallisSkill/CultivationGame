/* ===========================================================
   RUỘT CUNG: bên trong những nơi chia phòng (loại dungeon) mà không phải hang đá: bốn Thiên Môn, Long Cung, Yêu quan, địa ngục,
   mộ thần giữa hư không... Phòng, lối đi, va chạm vẫn do terrainDungeon chia; tệp này chỉ thay hình vẽ:
   - nen: khoảng ngoài nền (biển mây, đáy biển, hồ lửa, tinh không, rừng). san: phiến đá lát. luy: kiểu tường phía bắc và hai bên
     (bộ tường của thanhluy.js), null thì là đài trống chỉ có lan can. Mép nam luôn là lan can và chân đài.
   - toi: độ tối phủ lên (0: trời sáng, theo giờ như ngoài trời).
   Mọi thứ nướng vào ô đất một lần, không tốn thêm khi chạy. Nơi không có trong bảng (Tiên Khoáng, hang hoang) vẫn là hầm đá.
=========================================================== */
/* san: [phiến sáng, phiến tối, mạch, viền kim, phiến nhấn, thảm]; vat: vật đứng trong phòng nhỏ [loại, bề ngang] */
const RUOT = {
    nam_thien_mon: { luy: 'ngoc', nen: 'may', toi: 0, san: ['#acbbbe', '#9daeb4', '#6d8693', '#e8b944', '#c5cecd', '#1f4f94'], cot: 'trulong', vat: [['trulong', 74], ['ding', 104], ['orb', 80]] },
    dong_thien_mon: { luy: 'dong', nen: 'may_som', toi: 0, san: ['#bfb39e', '#b5a68a', '#8c7349', '#d9a93c', '#c8c0b1', '#a8322a'], cot: 'trulong', vat: [['trulong', 74], ['ding', 104], ['lotusbig', 110]] },
    tay_thien_mon: { luy: 'tay', nen: 'may_chieu', toi: 0, san: ['#b6a7b1', '#ab97a5', '#775b70', '#e8b944', '#c4b9bf', '#5c2b5e'], cot: 'trulong', vat: [['trulong', 74], ['stele', 92], ['ding', 104]] },
    bac_thien_mon: { luy: 'bac', nen: 'may_lanh', toi: 0, san: ['#adb9c3', '#9dadba', '#687c93', '#f2fbff', '#c2c9ce', '#2a4a7c'], cot: 'trulong', vat: [['trulong', 74], ['icespire', 120], ['ding', 104]] },
    long_cung: { luy: 'bien', nen: 'bien', toi: 0.12, san: ['#7aada9', '#6c9f9e', '#366a6e', '#f0c86a', '#a0c5be', '#1f5a7c'], cot: 'trulong', vat: [['trulong', 74], ['lotusbig', 110], ['crystal', 112]] },
    yeu_quan: { luy: 'yeu', nen: 'rung', toi: 0, san: ['#a49672', '#978a65', '#574e37', '#d8c494', '#b6a882', '#6a2f1c'], cot: 'banner', vat: [['banner', 78], ['brazier', 86], ['ribs', 180]] },
    yeu_hoang_dien: { luy: 'hoang', nen: 'rung', toi: 0, san: ['#bd9670', '#ae8660', '#64472f', '#e8bc54', '#d2ac84', '#7a1f1c'], cot: 'trulong', vat: [['trulong', 74], ['brazier', 86], ['ding', 104]] },
    dia_nguc: { luy: 'quy', nen: 'lua', toi: 0.4, san: ['#647272', '#596666', '#2a3434', '#7fd0b8', '#788886', '#1f3f3a'], cot: 'brazier', vat: [['brazier', 86], ['ribs', 180], ['grave', 82]] },
    vo_gian: { luy: 'ma', nen: 'lua', toi: 0.44, san: ['#614b4e', '#554145', '#241a1e', '#d2583e', '#765d60', '#5a1216'], cot: 'brazier', vat: [['brazier', 86], ['ribs', 180], ['skull', 130]] },
    ma_uyen: { luy: 'ma', nen: 'vuc', toi: 0.42, san: ['#5a4a5c', '#4f4051', '#221a26', '#c2503a', '#6c5a6d', '#4a1018'], cot: 'brazier', vat: [['brazier', 86], ['ribs', 180], ['skull', 130]] },
    ma_than_mo: { luy: 'than', nen: 'sao', toi: 0.3, san: ['#5a5684', '#4d4976', '#1f1c3a', '#c9b4ff', '#7a74a8', '#120e28'], cot: 'orb', vat: [['grave', 88], ['stele', 92], ['ribs', 190]] },
    vo_chung_lau: { luy: 'bac', nen: 'sao', toi: 0.2, san: ['#8b9bb8', '#7c8caa', '#3d4a66', '#dfeefa', '#a9b8d0', '#24345c'], cot: 'orb', vat: [['orb', 86], ['stele', 92], ['crystal', 112]] },
    hu_nhan: { luy: null, nen: 'sao', toi: 0.2, san: ['#5a5684', '#4d4976', '#1f1c3a', '#8fe0ff', '#7a74a8', '#14304c'], cot: 'orb', vat: [['orb', 86], ['crystal', 112], ['stele', 92]] },
    dao_thai: { luy: null, nen: 'thai', toi: 0, san: ['#ac9cb8', '#a08cae', '#644e7c', '#f0c65a', '#bcb2c3', '#6a2f7c'], cot: 'orb', vat: [['orb', 86], ['lotusbig', 110], ['crystal', 112]] },
    chung_dai: { luy: null, nen: 'trang', toi: 0, san: ['#aeaeab', '#a5a5a1', '#7a7a76', '#c9b98a', '#b7b7b5', '#8f8f8a'], cot: null, vat: [['stele', 92], ['pillar', 80], ['orb', 80]] }
};
/* Ruột của nơi đang đứng; hang và bí cảnh ngoài hoang (pocket) thì không */
function ruotOf(id = null) { if (id === null) { if (OpenWorld.pocket) return null; id = sceneState.locId; } return RUOT[id] || null; }
const ruotSang = id => { const R = ruotOf(id); return !!R && !R.toi; };

(() => {
    const INK = 'rgba(30,24,24,.96)', TAU = Math.PI * 2, W = 88, D0 = 58, H = 96;
    const h1 = (a, b = 0) => owHash(Math.round(a), Math.round(b), 77), rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const tone = (hex, t) => `rgb(${[1, 3, 5].map(q => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(q, q + 2), 16) * t)))).join()})`;

    /* ---------- nền ngoài: loang theo ô kề nhau nên khớp mép ---------- */
    const quanh = (X, Y, S, seed, fn) => { for (let i = Math.floor(X / S) - 1; i <= Math.floor(X / S) + 1; i++) for (let j = Math.floor(Y / S) - 1; j <= Math.floor(Y / S) + 1; j++) fn(i, j, sceneryRand(seed + i * 977 + j * 3677)); };
    /* Đụn mây vẽ nét: đáy phẳng, lưng tròn, viền mềm */
    const dun = (g, x, y, w, C, r) => {
        const b = Array.from({ length: 6 }, (_, k) => [x + (k / 5 - 0.5) * w * 0.86, y - Math.sin((k + 0.5) / 6 * Math.PI) * w * 0.12, w * (0.13 + 0.1 * Math.sin((k + 0.5) / 6 * Math.PI) + r() * 0.03)]);
        const all = o => { g.beginPath(); b.forEach(([a, c, q]) => { g.moveTo(a + q + o, c); g.ellipse(a, c, q + o, (q + o) * 0.72, 0, 0, TAU); }); g.rect(x - w * 0.45, y - w * 0.02, w * 0.9, w * 0.09 + o); };
        g.fillStyle = C[2]; all(3); g.fill(); g.fillStyle = C[1]; all(0); g.fill();
        g.save(); all(0); g.clip(); g.fillStyle = C[0]; g.beginPath(); b.forEach(([a, c, q]) => { g.moveTo(a - q * 0.1 + q, c - q * 0.2); g.ellipse(a - q * 0.1, c - q * 0.2, q * 0.92, q * 0.6, 0, 0, TAU); }); g.fill(); g.restore();
        g.strokeStyle = C[2]; g.lineWidth = 2; g.lineCap = 'round'; b.forEach(([a, c, q], k) => { if (k % 2) { g.beginPath(); g.arc(a, c + q * 0.1, q * 0.46, 2.6, 5.6); g.stroke(); } });
    };
    const may = (nen, puffs, C) => (g, X, Y, S, seed) => { owDeep(g, X, Y, S, nen, puffs, seed, 8); quanh(X, Y, S, seed + 5, (i, j, r) => { for (let k = 0; k < 5; k++) { const x = (i + r()) * S, y = (j + (k + r()) / 5) * S, w = 130 + r() * 230; dun(g, x, y, w, C, r); } }); };
    const NEN = {
        may: may('#a9cde6', ['255,255,255', '214,232,246', '150,190,222', '240,248,255'], ['#ffffff', '#e4eef8', '#a9c4dc']),
        may_som: may('#f3cfa6', ['255,244,214', '255,214,160', '240,170,140', '255,232,190'], ['#fffaf0', '#fbe3c4', '#dfae84']),
        may_chieu: may('#c79ac0', ['255,214,190', '232,160,170', '150,110,170', '255,230,214'], ['#fff0ea', '#eec4cc', '#a878a4']),
        may_lanh: may('#7f9fc6', ['226,240,255', '170,196,228', '92,120,170', '240,250,255'], ['#f8fcff', '#cfe0f2', '#7f9cc4']),
        trang: may('#d8d8d4', ['255,255,255', '236,236,232', '190,190,186'], ['#ffffff', '#ececea', '#b9b9b5']),
        thai: may('#8a5fae', ['255,190,226', '196,140,224', '110,70,160', '255,226,240'], ['#ffe6f4', '#dcb4e4', '#8a5fae']),
        vuc: (g, X, Y, S, seed) => owDeep(g, X, Y, S, '#140c18', ['120,24,40', '50,20,60', '24,12,30', '160,40,40'], seed, 9),
        sao: (g, X, Y, S, seed) => { owDeep(g, X, Y, S, '#12102c', ['70,50,140', '30,60,130', '110,50,120', '24,20,60'], seed, 9, ['#ffffff', '#cfe0ff', '#ffe6b8']); quanh(X, Y, S, seed + 9, (i, j, r) => { if (r() > 0.4) return; const x = (i + r()) * S, y = (j + r()) * S, q = 10 + r() * 22; SCENERY_PEN.glow(g, x, y, q * 3, '150,180,255', 0.5); g.fillStyle = ['#8f9cd8', '#c99ad0', '#9fd0e0'][r() * 3 | 0]; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); g.fillStyle = 'rgba(12,10,34,.4)'; g.beginPath(); g.arc(x + q * 0.3, y + q * 0.24, q * 0.9, 0, TAU); g.fill(); }); },
        lua: (g, X, Y, S, seed) => { owDeep(g, X, Y, S, '#4a120c', ['255,96,30', '150,26,12', '60,12,10', '255,170,60'], seed, 9); quanh(X, Y, S, seed + 3, (i, j, r) => { for (let k = 0; k < 9; k++) { const x = (i + r()) * S, y = (j + r()) * S, w = 40 + r() * 90; g.fillStyle = '#2a0d0c'; g.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU, m = 0.7 + r() * 0.4; g.lineTo(x + Math.cos(a) * w * 0.6 * m, y + Math.sin(a) * w * 0.3 * m); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,150,50,.75)'; g.lineWidth = 3; g.stroke(); } }); },
        bien: (g, X, Y, S, seed) => {
            owDeep(g, X, Y, S, '#1d6f88', ['70,190,196', '20,80,112', '130,226,214', '16,60,94'], seed, 9);
            quanh(X, Y, S, seed + 3, (i, j, r) => {
                for (let k = 0; k < 4; k++) { const x = (i + r()) * S, y = (j + r()) * S, h = 40 + r() * 70, c = ['#e0705e', '#f0a868', '#c85a8a', '#5fb890'][r() * 4 | 0], n = 4 + (r() * 3 | 0); for (const [lw, col] of [[11, INK], [7.4, c], [2, 'rgba(255,255,255,.4)']]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; const q = sceneryRand(x + y); for (let m = 0; m < n; m++) { const a = -Math.PI / 2 + (m / (n - 1) - 0.5) * 1.7, l = h * (0.6 + q() * 0.4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.3, y - l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } } }
                g.strokeStyle = 'rgba(220,250,250,.6)'; g.lineWidth = 1.8; for (let k = 0; k < 10; k++) { const x = (i + r()) * S, y = (j + r()) * S; g.beginPath(); g.arc(x, y, 3 + r() * 9, 0, TAU); g.stroke(); }
            });
        }
    };

    /* ---------- mép nền: gom thành đoạn thẳng một lần cho mỗi nơi ---------- */
    function mep(D) {
        if (D.mep) return D.mep; const N = [], T = [], P = [], B = [], S = 24, inside = (x, y) => terrainDungeonIn(D, x, y, 0);
        const run = (from, to, ok, add) => { let a = null; for (let q = from; q < to; q += S) { const e = Math.min(to, q + S), good = ok((q + e) / 2); if (good && a === null) a = q; if ((!good || e >= to) && a !== null) { const z = good ? e : q; if (z - a >= 40) add(a, z); a = null; } } };
        D.rects.forEach(r => {
            run(r.x, r.x + r.w, x => !inside(x, r.y - 14), (a, b) => N.push([a, b, r.y]));
            run(r.x, r.x + r.w, x => !inside(x, r.y + r.h + 14), (a, b) => B.push([a, b, r.y + r.h]));
            run(r.y, r.y + r.h, y => !inside(r.x - 14, y), (a, b) => T.push([a, b, r.x]));
            run(r.y, r.y + r.h, y => !inside(r.x + r.w + 14, y), (a, b) => P.push([a, b, r.x + r.w]));
        });
        /* Dải dọc đi lên tới sát tường phía bắc thì chui vào sau tường, không đè lên mặt tường */
        return (D.mep = { N: N.sort((a, b) => a[2] - b[2]), B: B.sort((a, b) => a[2] - b[2]), T, P });
    }
    /* Lan can bạch ngọc: cột đầu tròn, hai thanh ngang */
    const lancan = (g, a, b, y, C) => {
        rect(g, a, y - 20, b - a, 26, 'rgba(20,16,30,.24)'); for (const [o, h, c] of [[-24, 9, C[4]], [-9, 6, C[0]]]) { rect(g, a, y + o - 2, b - a, h + 4, INK); rect(g, a, y + o, b - a, h, c); rect(g, a, y + o, b - a, 2, 'rgba(255,255,250,.6)'); }
        for (let i = Math.ceil(a / 58); i * 58 <= b; i++) { const x = i * 58; rect(g, x - 8, y - 32, 16, 40, INK); rect(g, x - 5.6, y - 30, 11.2, 36, C[4]); rect(g, x - 5.6, y - 30, 3.4, 36, 'rgba(255,255,255,.6)'); g.fillStyle = C[3]; g.beginPath(); g.arc(x, y - 36, 6.4, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    };

    SceneryGround.paintRuot = function (g, X, Y, S, B, D, R) {
        const C = R.san, V = this.luyVe, k = R.luy, seed = this.seed, E = mep(D), hit = (x0, y0, x1, y1) => x1 > X && x0 < X + S && y1 > Y && y0 < Y + S;
        if (R.nen === 'rung') { g.fillStyle = sceneryTile(g, B, 'ground'); g.fillRect(X, Y, S, S); quanh(X, Y, S, seed, (i, j, r) => { for (let n = 0; n < 3; n++) sceneryShadow(g, (i + r()) * S, (j + r()) * S, 300 + r() * 300, 170 + r() * 160, 0.3, n % 2 ? B.light : B.dark); for (let n = 0; n < 9; n++) { const x = (i + r()) * S, y = (j + r()) * S; if (!hit(x - 60, y - 60, x + 60, y + 30)) { r(); continue; } if (r() < 0.62) this.bush(g, x, y, 34 + (n % 4) * 10, B, sceneryRand(x)); else this.rock(g, x, y, 18 + (n % 5) * 9, B, sceneryRand(x)); } }); }
        else NEN[R.nen](g, X, Y, S, seed);
        const cham = (p, q, m) => p.x < q.x + q.w + m && p.x + p.w > q.x - m && p.y < q.y + q.h + m && p.y + p.h > q.y - m;
        const near = D.rects.filter(r => hit(r.x - 40, r.y - 40, r.x + r.w + 40, r.y + r.h + 130)); if (!near.length) return;
        const each = f => near.forEach(f), cao = R.nen === 'rung' ? 16 : 66;
        /* Chân đài: mặt đá phía nam, đá xếp hàng, viền kim ở mép trên */
        each(r => { rect(g, r.x - 19, r.y - 16, r.w + 38, r.h + cao + 22, 'rgba(20,18,34,.3)'); rect(g, r.x - 17, r.y - 17, r.w + 34, r.h + cao + 20, INK); });
        each(r => { const y = r.y + r.h + 12; rect(g, r.x - 14, y, r.w + 28, cao - 12, tone(C[2], 0.86)); if (cao > 40 && hit(r.x, y, r.x + r.w, y + cao)) for (let q = 0; q < 3; q++) for (let i = Math.floor((r.x - 14) / 62); i * 62 < r.x + r.w + 14; i++) { const x = Math.max(r.x - 14, i * 62 + (q % 2) * 31), e = Math.min(r.x + r.w + 14, i * 62 + (q % 2) * 31 + 59); if (e - x > 4) { rect(g, x, y + 2 + q * 18, e - x, 15, tone(C[1], 0.62 + h1(i, q) * 0.16)); rect(g, x, y + 2 + q * 18, e - x, 2, 'rgba(255,255,250,.22)'); } } });
        each(r => rect(g, r.x - 14, r.y - 14, r.w + 28, r.h + 28, C[2])); each(r => rect(g, r.x - 11, r.y - 11, r.w + 22, r.h + 22, C[4])); each(r => rect(g, r.x - 3, r.y - 3, r.w + 6, r.h + 6, C[2]));
        /* Phiến đá lát theo lưới chung cả nơi nên phòng và lối đi liền mạch */
        g.save(); g.beginPath(); each(r => g.rect(r.x, r.y, r.w, r.h)); g.clip();
        for (let i = Math.floor(X / W) - 3; i * W < X + S; i++) for (let j = Math.floor(Y / D0) - 1; j * D0 < Y + S; j++) {
            /* Phiến lớn nhỏ so le: mỗi hàng lệch nhau, vài phiến ghép đôi, mạch mảnh nên không ra ca-rô */
            const nhip = h1(j, 5), x = i * W + Math.round(nhip * W), y = j * D0, nhom = Math.floor(i / 3), o = i - nhom * 3, kieu = Math.floor(h1(nhom, j * 3) * 3), doi = kieu < 2 && o === kieu; if (kieu < 2 && o === kieu + 1) continue;
            const w = doi ? W * 2 : W; if (!near.some(r => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + D0 > r.y)) continue; const q = h1(i * 31, j * 17);
            rect(g, x, y, w - 1.6, D0 - 1.6, C[q > 0.5 ? 1 : 0]); if (q > 0.94) { g.globalAlpha = 0.5; rect(g, x, y, w - 1.6, D0 - 1.6, C[4]); g.globalAlpha = 1; } rect(g, x, y, w - 1.6, 2, 'rgba(255,255,250,.26)'); rect(g, x, y + D0 - 3.6, w - 1.6, 2, 'rgba(20,16,40,.1)');
            if (q < 0.16) { g.strokeStyle = 'rgba(40,34,50,.26)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + q * 300 % W, y); g.lineTo(x + W * 0.5, y + D0 * 0.5); g.lineTo(x + W * (0.3 + q), y + D0); g.stroke(); }
        }
        quanh(X, Y, S, seed + 11, (i, j, r) => { for (let n = 0; n < 3; n++) sceneryShadow(g, (i + r()) * S, (j + r()) * S, 260 + r() * 300, 150 + r() * 150, 0.13, n % 2 ? '255,250,232' : '30,28,60'); });
        /* Viền kim quanh từng phòng */
        g.strokeStyle = C[3]; D.rooms.forEach(r => { if (!hit(r.x, r.y, r.x + r.w, r.y + r.h) || (r !== D.hall && cham(r, D.hall, 0))) return; g.lineWidth = 4.6; g.strokeRect(r.x + 26, r.y + 30, r.w - 52, r.h - 58); g.lineWidth = 1.6; g.strokeRect(r.x + 35, r.y + 39, r.w - 70, r.h - 76); });
        /* Thần đạo giữa sảnh, chạm mây */
        const h = D.hall, mx = h.x + h.w / 2, w = 78; if (hit(mx - w - 8, h.y, mx + w + 8, h.y + h.h)) {
            rect(g, mx - w - 7, h.y, w * 2 + 14, h.h, INK); rect(g, mx - w - 4, h.y, w * 2 + 8, h.h, C[3]); rect(g, mx - w + 5, h.y, w * 2 - 10, h.h, C[5]); rect(g, mx - w + 11, h.y, 2.4, h.h, C[3]); rect(g, mx + w - 13.4, h.y, 2.4, h.h, C[3]);
            for (let y = h.y + 74; y < h.y + h.h - 30; y += 124) { if (y < Y - 90 || y > Y + S + 90) continue; for (const [o, col, lw] of [[2.6, 'rgba(8,6,20,.5)', 6], [0, C[3], 3.4]]) { phuCloud(g, mx, y + o, 25, col, lw); for (const q of [-1, 1]) phuCloud(g, mx + q * 45, y + 22 + o, 11, col, lw * 0.8); } }
        }
        /* Vòng trận phòng chính */
        const b = D.bossRoom, bx = b.x + b.w / 2, by = b.y + b.h / 2 + 20; if (hit(bx - 250, by - 150, bx + 250, by + 150)) {
            this.disc(g, bx, by, 236, 132, { ...B, curb: C[0], mortar: C[2] }, seed); g.save(); g.translate(bx, by); g.scale(1, 0.56); g.strokeStyle = C[3]; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 192, 0, TAU); g.stroke(); g.lineWidth = 3; for (let q = 0; q < 8; q++) { const a = q * TAU / 8; g.beginPath(); g.moveTo(Math.cos(a) * 192, Math.sin(a) * 192); g.lineTo(Math.cos(a + 2.356) * 192, Math.sin(a + 2.356) * 192); g.stroke(); } g.restore();
        }
        g.restore();
        /* Mây vờn chân đài */
        if (/^may|trang|thai/.test(R.nen)) { const M = { may: '255,255,255', may_som: '255,240,214', may_chieu: '255,222,220', may_lanh: '236,246,255', trang: '255,255,255', thai: '255,220,244' }[R.nen]; E.B.forEach(([a, z, y]) => { for (let x = Math.floor(a / 70) * 70; x < z + 70; x += 70) { const q = h1(x, y); if (hit(x - 170, y + 10, x + 170, y + 150)) sceneryShadow(g, x + q * 40, y + 76 + q * 22, 190 + q * 130, 66 + q * 40, 0.8, M); } }); }
        /* Tường hai bên trước, tường bắc sau; đài trống thì hai bên cũng là lan can thấp */
        const doc = (list, s) => list.forEach(([a, z, x]) => {
            if (!hit(x - 130, a - 60, x + 130, z + 60)) return; const cx = x + s * 30;
            if (k) { const y0 = a + 26, y1 = z - H + 8; if (y1 - y0 > 24) V.doc(g, k, cx, y0, y1, H, Math.round(x), X, S); }
            else { rect(g, x + s * 11 - 9, a, 18, z - a, INK); rect(g, x + s * 11 - 6, a, 12, z - a, C[4]); for (let y = Math.ceil(a / 58) * 58; y < z; y += 58) { g.fillStyle = C[3]; g.beginPath(); g.arc(x + s * 11, y, 7, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } }
        });
        doc(E.T, -1); doc(E.P, 1);
        const stand = (kind, x, y, wd, v = 0) => { if (!hit(x - wd, y - wd * 3.2, x + wd, y + 60)) return; const im = sceneryScaled(kind, v, wd, this.res, false, sceneryFilter(kind, B)); if (!im) return; const ht = wd * im.height / im.width; sceneryShadow(g, x + wd * 0.1, y, wd * 1.4, wd * 0.44, 0.6); g.drawImage(im, x - wd / 2, y - ht + 4, wd, ht); };
        E.N.forEach(([a, z, y]) => {
            if (!hit(a - 60, y - H - 90, z + 60, y + 70)) return;
            const p = Math.max(a, X - 140), q = Math.min(z, X + S + 140); if (q <= p) return;
            if (k) { const d = g.createLinearGradient(0, y + 8, 0, y + 58); d.addColorStop(0, 'rgba(16,14,30,.42)'); d.addColorStop(1, 'rgba(16,14,30,0)'); g.fillStyle = d; g.fillRect(p, y + 8, q - p, 50); V.mat(g, k, p, q, y + 8 - H, H, Math.round(y)); V.dinh(g, k, p, q, y + 8 - H); }
            else lancan(g, p, q, y + 6, C);
            if (R.cot && z - a > 260) { const n = Math.max(2, Math.round((z - a) / 260)); for (let i = 0; i <= n; i++) { const x = a + 40 + (z - a - 80) * i / n; if (Math.abs(x - mx) > 100 || y !== h.y) stand(R.cot, x, y + 26, R.cot === 'trulong' ? 62 : R.cot === 'orb' ? 66 : 70, i % 3); } }
        });
        E.B.forEach(([a, z, y]) => { if (hit(a - 20, y - 50, z + 20, y + 30)) lancan(g, Math.max(a, X - 80), Math.min(z, X + S + 80), y + 4, C); });
        /* Vật trong phòng nhỏ dính vào sảnh thì bỏ, kẻo chất đống giữa lối */
        [...D.props.filter(p => !cham({ x: p.x - 50, y: p.y - 50, w: 100, h: 100 }, D.hall, 0)), ...D.lanterns.map(l => ({ x: l.x, y: l.y, den: 1 }))].sort((p, q) => p.y - q.y).forEach(p => { if (p.den) stand('lantern', p.x, p.y + 6, 46); else { const [kind, wd] = R.vat[Math.floor(p.s * 2.999)]; stand(kind, p.x, p.y + 14, wd, Math.floor(p.s * 9) % 3); } });
    };

    /* Điện Hư Vô: sàn đá đêm lơ lửng giữa tinh không, vách sau, thảm dẫn tới ngai */
    SceneryGround.paintHall = function (g, X, Y, S, B) {
        const C = ['#6a5f9c', '#5f5490', '#2a2450', '#f0c65a', '#8478b8', '#24124c'], w = SCENE_W, h = SCENE_H, x0 = 44, x1 = w - 44, y0 = 84, y1 = h - 40, mx = w / 2, V = this.luyVe;
        NEN.sao(g, X, Y, S, this.seed); rect(g, x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 50, INK); rect(g, x0 - 12, y1, x1 - x0 + 24, 30, tone(C[2], 1.3)); rect(g, x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 24, C[4]); rect(g, x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, C[2]);
        g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
        for (let i = Math.floor(X / W) - 3; i * W < X + S; i++) for (let j = Math.floor(Y / D0) - 1; j * D0 < Y + S; j++) { const x = i * W + Math.round(h1(j, 5) * W), y = j * D0, n = Math.floor(i / 3), o = i - n * 3, k = Math.floor(h1(n, j * 3) * 3); if (k < 2 && o === k + 1) continue; const ww = k < 2 && o === k ? W * 2 : W; rect(g, x, y, ww - 1.6, D0 - 1.6, C[h1(i * 31, j * 17) > 0.5 ? 1 : 0]); rect(g, x, y, ww - 1.6, 2, 'rgba(255,255,250,.2)'); rect(g, x, y + D0 - 3.6, ww - 1.6, 2, 'rgba(10,6,30,.16)'); }
        this.disc(g, mx, h / 2 + 40, 300, 170, { ...B, curb: C[4], mortar: C[2] }, this.seed);
        const q = 66; rect(g, mx - q - 6, y0, q * 2 + 12, y1 - y0, INK); rect(g, mx - q - 3, y0, q * 2 + 6, y1 - y0, C[3]); rect(g, mx - q + 5, y0, q * 2 - 10, y1 - y0, C[5]); for (let y = 330; y < y1 - 20; y += 118) for (const [d, col, lw] of [[2.6, 'rgba(8,6,20,.5)', 6], [0, C[3], 3.2]]) { phuCloud(g, mx, y + d, 22, col, lw); for (const t of [-1, 1]) phuCloud(g, mx + t * 38, y + 20 + d, 10, col, lw * 0.8); }
        g.strokeStyle = C[3]; g.lineWidth = 4; g.strokeRect(x0 + 22, y0 + 26, x1 - x0 - 44, y1 - y0 - 48); g.restore();
        V.mat(g, 'than', x0 - 8, x1 + 8, y0 + 8 - H, H, 7); V.dinh(g, 'than', x0 - 8, x1 + 8, y0 + 8 - H); lancan(g, x0 - 8, mx - 96, y1 + 6, C); lancan(g, mx + 96, x1 + 8, y1 + 6, C);
    };

    const goc = SceneryGround.paintDungeon;
    SceneryGround.paintDungeon = function (g, X, Y, S, B) {
        const D = this.fakeD ? null : terrainActive()?.dungeon, R = D && RUOT[this.id];
        return R ? this.paintRuot(g, X, Y, S, B, D, R) : goc.call(this, g, X, Y, S, B);
    };
})();
