/* ===========================================================
   THIÊN LỘ — trên trời lúc nào cũng có người qua lại: ngự kiếm, cưỡi hạc, ngồi hồ lô, đứng mây, phi thuyền chở khách.
   - Mỗi khách bay một đường qua chỗ đang đứng, ở độ cao riêng, có bóng trên đất. Một phần hạ xuống trước cửa quán, đi mua bán rồi lại bay.
   - Đông hay thưa theo Giới và loại nơi (TL_DONG); làng phàm thì hiếm, Tiên Giới thì đầy trời.
   - Tọa độ tính theo thế giới mở nên bước qua ranh giới hai nơi, người trên trời không nhảy chỗ.
   Chỉ là cảnh: không đánh được, không gửi mạng.
=========================================================== */
const TL_DONG = { pham: { town: 8, sect: 11, gate: 9, wild: 4 }, tien: { town: 20, sect: 16, gate: 15, wild: 8 }, thanh: { town: 20, sect: 17, gate: 16, wild: 9 }, thien: { town: 18, sect: 15, gate: 14, wild: 8 }, am: { town: 10, sect: 10, gate: 9, wild: 5 } };
const TL_RIENG = { thanh_thuy: 1, tien_khoang: 3, hac_phong: 1, co_lac: 1 };
/* [thú cưỡi, trọng số] theo Giới */
const TL_CUOI = {
    pham: [['kiem', 7], ['holo', 1.4], ['hac', 1.2], ['la', 1.2], ['thuyen', 0.5]],
    tien: [['kiem', 5], ['may', 3], ['hac', 2.4], ['holo', 1.4], ['quat', 1.2], ['thuyen', 1.3], ['lau', 0.4]],
    thanh: [['may', 4], ['kiem', 3.4], ['sen', 2.4], ['hac', 2], ['quat', 1.2], ['thuyen', 1.2], ['lau', 0.7]],
    thien: [['kiem', 3.4], ['may', 3], ['sen', 2], ['thuyen', 1.6], ['holo', 1.2], ['lau', 0.8]],
    am: [['den', 4], ['may', 2.4], ['kiem', 1.6], ['thuyen', 1.2]]
};
const TL_NOI = {
    pham: ['Tránh đường! Ta mới học ngự kiếm!', 'Trễ giờ điểm danh mất rồi!', 'Bay thấp thôi, phía trước là trận pháp hộ sơn.', 'Ai đánh rơi hồ lô rượu đấy?'],
    tien: ['Vạn Tiên Thành đông quá, đậu kiếm ở đâu bây giờ?', 'Lệnh gấp, xin nhường đường!', 'Mây hôm nay mềm thật.', 'Bay chậm lại, có trẻ con.'],
    thanh: ['Đạo hữu đi nghe giảng à? Trễ rồi.', 'Một niệm vạn dặm, mà vẫn thích bay thế này.'],
    thien: ['Khe nứt phía đông lại mở, vòng qua trái.', 'Hàng này vỡ là đền cả đời.'],
    am: ['Đi nhẹ thôi. Dưới kia có người đang nhớ nhà.', 'Đêm nay mười hai chuyến, chưa xong chuyến nào.']
};

const ThienLo = (() => {
    const TAU = Math.PI * 2, INK = SCENERY_INK, P = sceneryPoly, { line: L, glow } = SCENERY_PEN;
    let list = [], locId = null, lastAt = 0, spawnAt = 0, sayAt = 0, uid = 0;
    const rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
    const E = (g, x, y, a, b, c, lw = 1.3) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
    /* Vệt sáng sau lưng: một dải mờ rộng, tan dần */
    const wake = (g, x, y, dir, len, h, c, a) => { const d = g.createLinearGradient(x, 0, x - dir * len, 0); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.beginPath(); g.moveTo(x, y - h * 0.5); g.quadraticCurveTo(x - dir * len * 0.4, y - h * 0.42, x - dir * len, y); g.quadraticCurveTo(x - dir * len * 0.4, y + h * 0.42, x, y + h * 0.5); g.closePath(); g.fill(); };

    /* ---------- thú cưỡi: vẽ dưới chân người, gốc là chỗ đứng ---------- */
    const CUOI = {
        kiem(g, q, x, y, dir) {
            const c = q.mau; wake(g, x - dir * 26, y + 1, dir, 128, 11, c[2], 0.55); glow(g, x, y + 2, 46, c[2], 0.45);
            P(g, [[x - dir * 30, y - 2.6], [x + dir * 36, y - 3], [x + dir * 52, y + 0.6], [x + dir * 36, y + 4.2], [x - dir * 30, y + 3.8]], c[0], 1.5); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(Math.min(x - dir * 28, x + dir * 38), y - 0.6, 66, 1.5);
            P(g, [[x - dir * 30, y - 6.4], [x - dir * 34, y - 6.4], [x - dir * 34, y + 7.6], [x - dir * 30, y + 7.6]], '#d8ac52', 1.2); P(g, [[x - dir * 34, y - 1.8], [x - dir * 48, y - 1.4], [x - dir * 48, y + 2.6], [x - dir * 34, y + 3]], c[1], 1.2); E(g, x - dir * 50, y + 0.6, 3, 3, '#d8ac52', 1.1);
        },
        holo(g, q, x, y, dir) { wake(g, x - dir * 24, y + 6, dir, 96, 22, '255,214,150', 0.4); E(g, x - dir * 8, y + 8, 27, 15, '#c98a3c', 1.8); E(g, x + dir * 25, y + 5, 14, 11, '#d99a48', 1.7); P(g, [[x + dir * 37, y + 1], [x + dir * 47, y - 2], [x + dir * 48, y + 5], [x + dir * 37, y + 9]], '#7a4c2c', 1.3); g.fillStyle = 'rgba(255,240,200,.45)'; g.beginPath(); g.ellipse(x - dir * 8, y + 2, 17, 4, 0, 0, TAU); g.fill(); P(g, [[x + dir * 11, y - 5], [x + dir * 15, y - 5], [x + dir * 15, y + 18], [x + dir * 11, y + 18]], '#b8402f', 1); },
        la(g, q, x, y, dir, now) { const b = Math.sin(now / 260 + q.id) * 2; glow(g, x, y + 3, 50, '170,255,160', 0.4); g.beginPath(); g.moveTo(x - dir * 48, y + 5 - b); g.quadraticCurveTo(x - dir * 10, y - 13, x + dir * 54, y - 5 + b); g.quadraticCurveTo(x + dir * 8, y + 19, x - dir * 48, y + 5 - b); g.closePath(); g.fillStyle = '#6fae4a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); L(g, [[x - dir * 46, y + 4 - b], [x + dir * 50, y - 4 + b]], '#cfe8a0', 1.8); for (let i = -2; i < 4; i++) L(g, [[x + dir * (i * 13 - 4), y + 1], [x + dir * (i * 13 + 6), y - 6 + Math.abs(i)]], '#a8d078', 1); },
        quat(g, q, x, y, dir) { glow(g, x, y + 3, 56, '255,226,170', 0.4); g.save(); g.translate(x - dir * 36, y + 4); g.scale(dir, 0.36); for (let i = 0; i < 9; i++) { const a = -0.78 + i * 0.195; P(g, [[0, 0], [Math.cos(a) * 88, Math.sin(a) * 88], [Math.cos(a + 0.195) * 88, Math.sin(a + 0.195) * 88]], i % 2 ? '#f4ead0' : '#d9705a', 1.6); } g.restore(); E(g, x - dir * 36, y + 4, 3.4, 2.4, '#7a3226', 1); },
        may(g, q, x, y, dir, now) { const c = q.mau2; wake(g, x - dir * 20, y + 6, dir, 110, 26, c[2], 0.34); for (const [i, a, b, k] of [[-34, 15, 9, 1], [-15, 21, 13, 0], [10, 24, 14, 0], [34, 16, 10, 1], [0, 30, 10, 2]]) { const o = Math.sin(now / 520 + i + q.id) * 1.6; g.fillStyle = [c[0], c[1], '#ffffff'][k]; g.globalAlpha = 0.95; g.beginPath(); g.ellipse(x + dir * i, y + 8 + o - (k === 2 ? 2 : 0), a, b, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; g.strokeStyle = c[1]; g.lineWidth = 2; for (const i of [-20, 16]) { g.beginPath(); g.arc(x + dir * i, y + 9, 7, 0.4, 4.4); g.stroke(); } },
        sen(g, q, x, y) { glow(g, x, y + 2, 58, '255,214,150', 0.55); for (const [n, w, h, c] of [[7, 42, 15, '#f0a8b8'], [6, 31, 17, '#f8ccd4'], [5, 20, 15, '#fff0ee']]) for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1; g.beginPath(); g.moveTo(x + t * w * 0.5 - 6, y + 12); g.quadraticCurveTo(x + t * w * 1.1 - 8, y - 2, x + t * w * 1.12, y + 10 - h); g.quadraticCurveTo(x + t * w * 1.05 + 8, y, x + t * w * 0.5 + 6, y + 12); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(120,50,70,.75)'; g.lineWidth = 1.2; g.stroke(); } E(g, x, y + 4, 21, 5, '#e8c860', 1.2); },
        hac(g, q, x, y, dir, now) {
            const f = Math.sin(now / 210 + q.id * 2), w = 46, up = f * 30, wing = (s, c) => { g.beginPath(); g.moveTo(x - dir * 4, y + 4); g.quadraticCurveTo(x - dir * (8 + s * 10), y - up * 0.6 - 14 * s, x - dir * (26 + s * 6), y - up - 12); g.lineTo(x - dir * 38, y - up * 0.8 - 2); g.quadraticCurveTo(x - dir * 24, y + 2, x + dir * 12, y + 8); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); P(g, [[x - dir * (26 + s * 6), y - up - 12], [x - dir * 40, y - up * 0.9 - 6], [x - dir * 30, y - up * 0.5 - 2]], '#2a2c36', 1); };
            wing(1, '#dfe6ea'); L(g, [[x - dir * 26, y + 8], [x - dir * 52, y + 12]], INK, 3); L(g, [[x - dir * 26, y + 8], [x - dir * 52, y + 12]], '#4a4650', 1.4); E(g, x - dir * 2, y + 8, 27, 10, '#f8faf8', 1.7); P(g, [[x - dir * 22, y + 3], [x - dir * 40, y + 1], [x - dir * 38, y + 11], [x - dir * 22, y + 12]], '#2a2c36', 1.2);
            g.beginPath(); g.moveTo(x + dir * 20, y + 5); g.quadraticCurveTo(x + dir * 38, y + 4, x + dir * w, y - 13); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#f8faf8'; g.lineWidth = 6; g.stroke(); E(g, x + dir * 48, y - 15, 6, 5, '#f8faf8', 1.4); E(g, x + dir * 47, y - 19, 3.4, 2, '#d2342a', 0.8); P(g, [[x + dir * 53, y - 17], [x + dir * 68, y - 14], [x + dir * 53, y - 12.6]], '#5a5648', 1); g.fillStyle = '#14100e'; g.fillRect(x + dir * 49 - 1, y - 16.4, 2, 2); q.front = () => wing(0, '#ffffff');
        },
        den(g, q, x, y, dir, now) { for (const s of [-1, 1]) { const X = x + s * 30, Y = y + 2 + Math.sin(now / 420 + s) * 3; glow(g, X, Y, 44, '110,235,205', 0.6); E(g, X, Y, 9, 11, '#7fe0c4', 1.4); g.fillStyle = 'rgba(240,255,250,.8)'; g.fillRect(X - 2, Y - 6, 4, 12); g.fillStyle = '#24424a'; g.fillRect(X - 5, Y - 13, 10, 3); g.fillRect(X - 5, Y + 10, 10, 3); } P(g, [[x - 34, y + 4], [x + 34, y + 4], [x + 30, y + 10], [x - 30, y + 10]], '#2c3c44', 1.5); wake(g, x, y + 9, dir, 90, 20, '110,235,205', 0.3); },
        /* Phi thuyền: thân gỗ sơn, khoang có mái, cờ hiệu, đáy phát sáng */
        thuyen(g, q, x, y, dir, now) {
            wake(g, x - dir * 70, y + 26, dir, 190, 34, q.am ? '110,235,205' : '150,215,255', 0.5); glow(g, x, y + 34, 120, q.am ? '110,235,205' : '150,215,255', 0.5);
            const c = q.am ? ['#33484f', '#5a767e', '#22343a'] : q.mauT; g.beginPath(); g.moveTo(x - dir * 104, y - 10); g.quadraticCurveTo(x - dir * 92, y + 34, x - dir * 30, y + 38); g.lineTo(x + dir * 44, y + 38); g.quadraticCurveTo(x + dir * 96, y + 30, x + dir * 128, y - 22); g.quadraticCurveTo(x + dir * 96, y + 2, x + dir * 60, y + 4); g.lineTo(x - dir * 74, y + 4); g.closePath(); g.fillStyle = c[0]; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
            g.save(); g.clip(); g.fillStyle = c[1]; g.fillRect(x - 130, y + 4, 260, 8); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x - 130, y + 25, 260, 20); for (let i = -5; i < 7; i++) { g.fillStyle = '#e2bd62'; g.beginPath(); g.arc(x + i * 17, y + 18, 2.6, 0, TAU); g.fill(); } g.restore();
            for (const s of [-44, -12, 20]) { L(g, [[x + dir * s, y + 5], [x + dir * s, y - 40]], INK, 4.4); L(g, [[x + dir * s, y + 5], [x + dir * s, y - 40]], '#8e3a2c', 2.6); } g.fillStyle = q.am ? 'rgba(130,240,220,.3)' : 'rgba(255,214,140,.42)'; g.fillRect(Math.min(x - dir * 44, x + dir * 20), y - 34, 64, 38); g.save(); g.translate(x - dir * 12, y - 36); g.scale(1.15, 1.15); SCENERY_PEN.roof(g, 40, 2, 22, 22, c[1], c[2]); g.restore();
            L(g, [[x + dir * 74, y + 2], [x + dir * 74, y - 66]], INK, 4); L(g, [[x + dir * 74, y + 2], [x + dir * 74, y - 66]], '#7a4c2c', 2.2); const b = Math.sin(now / 240 + q.id) * 4; P(g, [[x + dir * 73, y - 64], [x + dir * 34, y - 58 + b], [x + dir * 41, y - 48 + b], [x + dir * 34, y - 38 + b], [x + dir * 73, y - 40]], q.am ? '#3a6a6a' : '#c23a2c', 1.5);
        },
        /* Lầu mây: thủy tạ đặt trên mây, hai hạc dẫn */
        lau(g, q, x, y, dir, now) { for (const [i, a, b] of [[-74, 34, 18], [-34, 48, 24], [12, 54, 26], [58, 40, 20], [0, 70, 18]]) { g.fillStyle = i ? 'rgba(236,240,250,.96)' : '#ffffff'; g.beginPath(); g.ellipse(x + i, y + 30 + Math.sin(now / 700 + i) * 2, a, b, 0, 0, TAU); g.fill(); } glow(g, x, y - 20, 130, '255,226,160', 0.42); const im = sceneryScaled('pavilion', 0, 176, ActionField.scaleNow || 1); if (im) { const h = 176 * im.height / im.width; g.drawImage(im, x - 88, y + 26 - h, 176, h); } for (const s of [-1, 1]) CUOI.hac(g, { ...q, id: q.id + s }, x + dir * (128 + s * 16), y - 34 + s * 24, dir, now); }
    };
    const SIT = { holo: 1, hac: 1, sen: 1, lau: 1, thuyen: 0 };

    /* ---------- người bay ---------- */
    const S = (sprite, body, robe) => NhipSong.look(sprite, body, robe);
    function rider(world, i = 0, robe = null) {
        const m = Math.random() < 0.55 ? 'm' : 'f', c = robe || pick(world === 'am' ? ['#3a5058', '#4a5a62', '#6a7a80'] : ['#7a9ac0', '#d8dce4', '#a8c0a0', '#c8a0b0', '#8a7ab0', '#c8b070', '#5a8a8a', '#b86a5a']);
        const kind = world === 'am' ? pick(['foe_quy_sai', 'out_wraith']) : pick(world === 'pham' ? ['out_dao', 'out_martial', 'out_scholar'] : ['out_dao', 'out_scholar', 'out_court', 'out_dancer', 'out_martial']);
        const quen = world === 'pham' && Math.random() < 0.35 && pick(m === 'm' ? ['npc_kh_dao_si', 'npc_kh_ti_phu', 'npc_kh_hang_keo', 'npc_kh_tho_sinh'] : ['npc_kh_co_gai', 'npc_kh_thieu_phu']);
        const look = NhipSong.khach(S(quen || kind, kind === 'foe_quy_sai' ? 'm' : m, c)), loc = currentLocation(), ring = Math.max(1, capDan(loc, `bay${uid % 211}`)); void i;
        const a = { id: `tl${++uid}`, x: 0, y: 0, face: 0, pose: 'idle', seed: Math.random() * 9, scale: 1, memo: {}, trail: [], ring, look, name: null, step: null };
        a.unit = { look, name: null, side: 'player', realmIndex: ring, ref: { look, name: '', realmIndex: ring, realmStage: 1 } };
        return a;
    }
    const wheel = l => { let r = Math.random() * l.reduce((s, q) => s + q[1], 0); for (const q of l) if ((r -= q[1]) <= 0) return q[0]; return l[0][0]; };
    const off = () => { const Pn = OpenWorld.here(); return owOn() && Pn ? [Pn.x0, Pn.y0] : [0, 0]; };
    function spawn(F, inside) {
        const loc = currentLocation(), w = loc.world, p = F.player, [ox, oy] = off(), vw = Math.max(1100, F.viewWorldW), vh = Math.max(700, F.viewWorldH);
        const kind = wheel(TL_CUOI[w] || TL_CUOI.tien), big = kind === 'thuyen' || kind === 'lau', dir = Math.random() < 0.5 ? 1 : -1, slope = rnd(-0.34, 0.34), v = kind === 'lau' ? rnd(46, 70) : kind === 'thuyen' ? rnd(80, 130) : kind === 'kiem' ? rnd(210, 390) : rnd(110, 200);
        const lift = big ? rnd(250, 330) : rnd(110, 300), side = vw / 2 + (big ? 320 : 200), x = p.x + ox + (inside ? rnd(-vw / 2, vw / 2) : -dir * side), y = p.y + oy + rnd(-vh * 0.42, vh * 0.62) + lift * 0.6;
        const q = { id: uid + 1, kind, dir, vx: dir * v * Math.cos(slope), vy: v * Math.sin(slope) * 0.6, x, y, lift, base: lift, am: w === 'am', mau: pick([['#dfeaf6', '#4a5a7a', '190,225,255'], ['#e8f6ea', '#3f6a52', '170,255,200'], ['#fbe6cc', '#7a3226', '255,200,130'], ['#eadcfb', '#4a3a6a', '205,170,255'], ['#ffd9d2', '#6a2a2a', '255,140,120']]), mau2: w === 'am' ? ['#8fb0b4', '#5f8288', '140,220,215'] : pick([['#f4f2ff', '#cfd4f0', '225,230,255'], ['#fff2d0', '#f0cf86', '255,226,150'], ['#ffe4ea', '#eebccb', '255,205,220']]), mauT: pick([['#8a4a2e', '#c98f56', '#5e2a1c'], ['#4a5f8a', '#86a0c8', '#2a3a5c'], ['#5a7a4a', '#94b07a', '#34482c']]), crew: [], mode: 'bay', t: 0 };
        /* Đội đệ tử bay chữ V sau người dẫn */
        const group = kind === 'kiem' && Math.random() < (loc.type === 'sect' ? 0.45 : 0.2) ? 3 + Math.floor(Math.random() * 3) : big ? (kind === 'thuyen' ? 3 : 1) : 1, robe = group > 2 && !big ? pick(['#7a9ac0', '#d8dce4', '#a8c0a0']) : null;
        for (let i = 0; i < group; i++) { const a = rider(w, i, robe), k = Math.ceil(i / 2), s = i % 2 ? 1 : -1; a.dx = big ? (kind === 'thuyen' ? dir * [96, -86, -62][i] : 0) : -dir * k * 84 * TamVoc.dau(1); a.dy = big ? (kind === 'thuyen' ? 2 : 14) : s * k * 34 * TamVoc.dau(1); a.pose = SIT[kind] ? 'sit' : 'idle'; if (kind === 'lau') a.scale = 0.92; q.crew.push(a); }
        /* Một phần khách lẻ ghé phố */
        const doors = QuanXa.forms().filter(s => QX[s.qx]?.big || s.qx === 'bang' || s.qx === 'yet');
        if (group === 1 && !big && doors.length && Math.random() < 0.42) { const s = pick(doors); q.land = [s.x + ox + rnd(-60, 60), s.y + oy + rnd(46, 84)]; q.shop = s.qx; }
        list.push(q);
    }
    const quiet = () => sceneState.room || OpenWorld.pocket || trialActive() || EMPTY_WORLDS.includes(currentLocation().world) || (currentLocation().type === 'dungeon' && !ruotSang(currentLocation().id)) || currentLocation().seatOnly || ActionArena.running;
    function want() {
        const loc = currentLocation(), light = typeof GameQuality !== 'undefined' && GameQuality.level() === 'thap', h = NhipSong.hour(), night = NhipSong.within(h, 23, 5);
        const wild = OpenWorld.wild?.(), n = TL_RIENG[loc.id] ?? (TL_DONG[loc.world] || TL_DONG.tien)[wild ? 'wild' : loc.type] ?? 3;
        return Math.max(1, Math.round(n * (light ? 0.45 : 1) * (night && loc.world !== 'am' ? 0.5 : 1)));
    }
    function tick(F, now) {
        const dt = Math.min(0.06, (now - lastAt) / 1000 || 0), fresh = now - lastAt > 3000; lastAt = now;
        if (quiet()) { list = []; return; }
        const key = currentLocation().world; if (key !== locId || fresh) { locId = key; list = []; const n = want(); for (let i = 0; i < n; i++) spawn(F, true); }
        const p = F.player, [ox, oy] = off(), px = p.x + ox, py = p.y + oy, far = Math.max(1100, F.viewWorldW) / 2 + 620;
        if (list.length < want() && now > spawnAt) { spawnAt = now + rnd(500, 2600); spawn(F, false); }
        list.forEach(q => {
            q.t += dt;
            if (q.mode === 'bay') {
                if (q.land && !q.done) {
                    /* Nhắm chỗ đáp: bay thẳng tới, hạ dần */
                    const dx = q.land[0] - q.x, dy = q.land[1] - q.y, d = Math.hypot(dx, dy), v = Math.min(Math.hypot(q.vx, q.vy) || 160, 60 + d * 0.9);
                    if (Math.abs(dx) > 20) q.dir = dx < 0 ? -1 : 1; if (d > 6) { q.x += dx / d * v * dt; q.y += dy / d * v * dt; } q.lift += (Math.min(q.base, d * 0.55) - q.lift) * Math.min(1, dt * 2.2);
                    if (d < 8 && q.lift < 6) { q.mode = 'dat'; q.lift = 0; q.t = 0; q.stay = rnd(9, 20); }
                    if (q.t > 40) q.done = true;
                } else { q.x += q.vx * dt; q.y += q.vy * dt; q.lift += (q.base - q.lift) * Math.min(1, dt * 1.1); }
            } else if (q.t > q.stay) { q.mode = 'bay'; q.done = true; q.land = null; q.dir = Math.random() < 0.5 ? 1 : -1; q.vx = q.dir * Math.max(130, Math.abs(q.vx)); q.t = 0; }
            q.bob = Math.sin(now / 620 + q.id * 1.7) * (q.mode === 'bay' ? 4 : 0);
        });
        list = list.filter(q => Math.abs(q.x - px) < far && Math.abs(q.y - py) < far + 500);
        if (now > sayAt) { const c = list.filter(q => Math.abs(q.x - px) < 420 && Math.abs(q.y - q.lift - py) < 300); sayAt = now + rnd(9000, 17000); if (c.length) { const q = pick(c), a = q.crew[0]; a.bubble = q.mode === 'dat' ? pick(['Có hàng mới không?', 'Đỗ kiếm ở đây có mất không nhỉ?', 'Nhanh thôi, còn chuyến nữa.']) : pick(TL_NOI[currentLocation().world] || TL_NOI.tien); a.bubbleTo = performance.now() + 3600; } }
    }
    function units(F, units, now) {
        tick(F, now);
        const art = NhipSong.units.art, [ox, oy] = off();
        list.forEach(q => {
            const X = q.x - ox, Y = q.y - oy, big = q.kind === 'thuyen' || q.kind === 'lau';
            if (!F.inView(X, Y - q.lift, big ? 260 : 170) && !F.inView(X, Y, 60)) return;
            const ride = q.mode === 'bay' || q.lift > 3;
            units.push({ y: -9e7, draw: g => { if (!ride) return; const k = 1 - Math.min(0.6, q.lift / 620), r = (big ? 120 : 34) * k; g.fillStyle = `rgba(14,16,30,${0.26 * k})`; q.crew.forEach((a, i) => { if (big && i) return; g.beginPath(); g.ellipse(X + (big ? 0 : a.dx), Y + (big ? 0 : a.dy), r, r * 0.3, 0, 0, TAU); g.fill(); }); } });
            const at = q.lift > 40 ? 2e5 + Y : Y;
            const draw = g => {
                const one = (a, x, y, mount) => {
                    a.x = x; a.y = y; a.face = q.dir > 0 ? 0 : Math.PI; a.moving = false; a.lift = 0;
                    if (mount) CUOI[q.kind](g, q, x, y + 2, q.dir, now);
                    if (!ride) { a.pose = 'idle'; a.face = -Math.PI / 2; } else if (SIT[q.kind]) a.pose = 'sit'; else a.pose = 'idle';
                    art.draw(g, a, now);
                    if (mount && q.front) { q.front(); q.front = null; }
                };
                const y0 = Y - q.lift + (q.bob || 0);
                if (big && ride) { if (q.kind === 'thuyen') { q.crew.forEach(a => one(a, X + a.dx, y0 + 6, false)); CUOI.thuyen(g, q, X, y0, q.dir, now); } else { CUOI.lau(g, q, X, y0, q.dir, now); one(q.crew[0], X, y0 + 14, false); } }
                else q.crew.forEach(a => one(a, X + (ride ? a.dx : 0), y0 + (ride ? a.dy : 0), ride));
            };
            units.push({ y: at, draw });
        });
    }
    return { units, get list() { return list; }, spawn, CUOI };
})();

if (typeof window !== 'undefined') {
    window.ThienLo = ThienLo;
    const own = ActionField.collectUnits;
    ActionField.collectUnits = function (now) { const out = own.call(this, now); try { ThienLo.units(this, out, now); } catch (err) { console.warn('ThienLo', err); } return out; };
}
