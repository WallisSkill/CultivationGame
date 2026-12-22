/* ===========================================================
   SCENERYHOMES: bố cục tông môn và thành trấn. Mỗi nơi một bố cục cố định, chọn theo tính cách.
   - Tông môn: sơn môn bậc đá, thủy tạ, đại tự có tường bao, ma cung bên vực.
   - Thành trấn: phố chợ, bến sông, thành có tường và cổng lầu.
   - Dùng chung bộ dựng địa hình với vùng hoang (sceneryTools trong scenerysites.js).
=========================================================== */
const SCENERY_HOMES = { sect: ['mount', 'lakeside', 'temple', 'demon'], town: ['market', 'riverside', 'walled'] };
const SCENERY_HOME_OF = {
    thanh_van: 'mount', ngoc_hu: 'mount', xien_giao: 'mount', kiem_trung: 'mount', thiet_cot: 'mount', thien_kiem: 'mount', bat_hoang: 'mount', van_thu: 'mount', ngu_trang: 'mount', ban_co_dien: 'mount', tru_tien: 'mount', bat_diet: 'mount',
    dao_tri: 'lakeside', bich_du: 'lakeside', tiet_giao: 'lakeside', oa_hoang: 'lakeside', thuy_van: 'lakeside', thai_ho: 'lakeside', yeu_ha: 'lakeside', phap_gioi: 'lakeside',
    nhan_giao: 'temple', oa_giao: 'temple', tay_giao: 'temple', bat_canh: 'temple', huyen_phap: 'temple', thanh_the: 'temple', thap_dien: 'temple',
    huyet_sat: 'demon', minh_ha: 'demon', u_minh: 'demon', thanh_ma: 'demon', ma_vuc: 'demon', van_yeu: 'demon', yeu_tinh: 'demon', am_gioi: 'demon',
    van_tien: 'market', da_bao: 'market', vo_cuong: 'market', hac_thi: 'market', yeu_do: 'market', thanh_thuy: 'riverside', co_thu: 'riverside', manh_ba: 'riverside', dao_gia_am: 'riverside',
    van_long: 'walled', thanh_thi: 'walled', phong_do: 'walled', tu_la: 'walled'
};
function sceneryHomeOf(loc) { const own = SCENERY_HOME_OF[loc.id], list = SCENERY_HOMES[loc.type] || SCENERY_HOMES.sect; return list.includes(own) ? own : list[hashText(loc.id) % list.length]; }

function sceneryHome(loc, A) {
    const { cx, cy, rx, ry, rand, B, solids, flats, roads, boss, put, flat, pond, front, arc, line } = A, name = sceneryHomeOf(loc), by = boss.y - cy;
    const T = sceneryTools(A, true), { X, Y, block, open, clear, river, basin, ridge, terrace } = T, both = f => [-1, 1].forEach(f);
    const HALL = [[-92, 18, 46], [92, 18, 46], [-60, -34, 50], [60, -34, 50]], DARK = 'saturate(1.25) brightness(.55) hue-rotate(-24deg)';
    let hubs = null, court = true, trees = [...new Set(B.wildKinds.map(k => k[0]))].filter(k => !['crag', 'basalt', 'sandrock', 'snowrock', 'crystal', 'log', 'fern', 'shrub'].includes(k));
    if (name !== 'demon' && !B.bare) trees.push('pine', 'plum', 'bamboo');
    if (!trees.length) trees = ['crystal'];

    /* Nhà lớn: cây không được đứng trước mặt */
    const big = (kind, x, y, r, w, o) => { if (put(kind, x, y, r, w, o)) front.push({ x: X(x), y: Y(y) + (o.foot || 0), w }); };
    const hall = (x, y, o = {}) => big('hall', x, y, 72, 400, { v: 1, blocks: HALL, foot: 40, ...o });
    const house = (x, y, v, w = 235) => put('house', x, y, 72, w, { v, foot: 34, flip: x < 0 });
    /* Cổng vào: trụ hai bên chặn, lối giữa đi được */
    const gate = (kind, y, w, f = null, leg = 0.38) => {
        solids.push({ x: cx, y: Y(y), r: 0, k: 0, kind, w, v: 0, foot: 24, f, layout: true });
        both(s => { block(cx + s * w * leg, Y(y) - 8, 34); block(cx + s * w * (leg + 0.09), Y(y) - 8, 28); });
    };
    /* Tâm sân: đỉnh đồng hoặc vật riêng của nơi đó */
    const heart = (kind, w, foot = -48, base = true, y = 22) => {
        const own = SCENERY_FOCAL[loc.id];
        if (base) put('dais', 0, y - 44, 44, 176, { v: 0, foot: 30, force: true }); else block(cx, Y(y - 44), 44);
        if (own) { kind = own.kind; w = Math.min(own.w, 190) * (own.kind === 'sword' ? 0.62 : 0.9); }
        solids.push({ x: cx, y: Y(y), r: 0, k: 0, kind, w, v: 0, foot: base ? foot : own ? -20 : foot, f: own?.f ?? null, layout: true });
    };
    /* Tường bao thẳng, chừa cửa; chỗ vướng thì để hở */
    const wall = (x0, y0, x1, y1, gaps = [], style = 'city') => {
        const flatWall = y0 === y1, len = flatWall ? x1 - x0 : y1 - y0, at = d => (flatWall ? [X(x0 + d), Y(y0)] : [X(x0), Y(y0 + d)]); let from = null;
        const end = d => { if (from !== null && d - from > 80) { const a = at(from), b = at(d); for (let k = from; k <= d; k += 26) { const p = at(k); block(p[0], p[1] + 6, 24); block(p[0], p[1] + 36, 26); } flats.push({ t: 'wall', x: a[0], y: a[1], x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: a[1], y1: b[1], style, s: rand() * 9, box: [Math.min(a[0], b[0]) - 50, a[1] - 60, Math.max(a[0], b[0]) + 50, b[1] + 130] }); } from = null; };
        for (let d = 0; d <= len; d += 20) { const p = at(d), good = !gaps.some(q => Math.abs(q[0] - (flatWall ? x0 : y0) - d) < q[1]) && open(p[0], p[1] + 22, 34); if (good) { if (from === null) from = d; if (d + 20 > len) end(d); } else end(d - 20); }
    };
    const scatter = (n, W, y0, y1, scale = 1) => { for (let i = 0; i < n; i++) { const x = (rand() - 0.5) * 2 * W, y = y0 + rand() * (y1 - y0), k = T.pick(trees); if (Math.abs(x) < 640 && y > -480 && y < 150) continue; put(k, x, y, 24, (k === 'bamboo' ? 180 : 205) * (0.85 + rand() * 0.3) * scale); } };
    const boss0 = () => { line(0, -120, 0, by + 70, 120); flats.push({ t: 'clear', x: boss.x, y: boss.y + 10, rx: 230, ry: 130, s: 5.3 }); };
    const arcs = () => { arc(1, 192, 348, 112); arc(0.68, 200, 340, 84); both(s => line(s * 60, -60, s * rx * 0.62, -ry * 0.32, 84)); };

    if (name === 'mount') {
        /* Sơn môn: ba tầng kè đá, bậc thang giữa và hai bên, thông và đá núi */
        line(0, 640, 0, 60, 150); boss0(); arcs(); both(s => { line(s * 80, 430, s * 620, 410, 78); line(s * 620, 420, s * 560, -70, 84); line(s * 60, -470, s * 540, -480, 70); line(s * 540, -470, s * 540, -580, 80); });
        terrace(330, -1060, 1060, [0, -610, 610]); terrace(66, -1060, -240, [-570]); terrace(66, 240, 1060, [570]); terrace(-540, -1000, 1000, [0, -540, 540]);
        gate('gate', 510, 400); heart('ding', 112, -58);
        hall(-300, -650); big('pagoda', 330, -660, 60, 220, { v: 0, foot: 24 }); house(-840, -640, 0); house(840, -640, 1); house(-330, 260, 2); house(330, 260, 1); house(900, 250, 0);
        both(s => { for (const y of [440, 270, 180]) put('lantern', s * 118, y, 15, 46); for (const x of [250, 830, 980]) put(B.wildKinds[0][0], s * x, x === 250 ? 420 : 460, 34, 130); });
        scatter(70, 1350, -820, 560, 1.05);
    } else if (name === 'lakeside') {
        /* Thủy tạ: hai hồ sen lớn hai bên đường đê, cầu gỗ ra lầu bát giác giữa nước */
        line(0, 640, 0, 60, 150); boss0(); arcs();
        both(s => {
            const y0 = 330, lk = basin('lake', s * 640, y0, 450, 196, (x, y) => Math.abs(y - Y(y0)) < 74 && Math.abs(x - cx) < 560 && (x - cx) * (X(s) - cx) > 0);
            if (!lk || lk.moved) return;
            const a = X(s * 170), b = X(s * 540); flats.push({ t: 'pier', x: Math.min(a, b), y: Y(y0), w: Math.abs(a - b), s: 1, box: [Math.min(a, b) - 40, Y(y0) - 90, Math.max(a, b) + 40, Y(y0) + 90] });
            line(s * 60, y0, s * 190, y0, 74); put('pavilion', s * 610, y0 + 24, 56, 250, { v: s > 0 ? 1 : 0, foot: 44, force: true, blocks: [[-50, 0, 40], [50, 0, 40]] });
        });
        gate('paifang', 530, 400, 'hue-rotate(150deg) saturate(.75) brightness(1.12)', 0.42); heart('lotusbig', 150, -40);
        hall(-430, -640); big('pavilion', 420, -600, 70, 300, { v: 2, foot: 40, blocks: [[-80, 0, 44], [80, 0, 44]] }); house(-1000, -300, 1, 250); house(1010, -330, 0, 250); pond(840, -560, 170, 84); pond(-850, -560, 150, 76);
        both(s => { for (const y of [440, 230]) put('lantern', s * 112, y, 15, 46); });
        for (const [x, y] of [[-1180, 300], [1190, 280], [-1000, 90], [1000, 90], [-300, 560], [760, 600], [-880, 580], [250, 150], [-250, 150]]) put(B.bare ? trees[0] : 'willow', x, y, 24, 230);
        scatter(46, 1350, -820, 620);
    } else if (name === 'temple') {
        /* Đại tự: sân chữ nhật lát kín, tường đỏ mái ngói ba mặt, cột đèn dọc trục, tháp hai góc */
        line(0, 640, 0, 60, 170); boss0(); court = false; roads.push({ pts: Array.from({ length: 60 }, (_, i) => [cx - 860 + i * 1720 / 59, cy - 190]), w: 580, stone: true });
        wall(-1000, -520, -1000, 400, [[-70, 110]], 'temple'); wall(1000, -520, 1000, 400, [[-70, 110]], 'temple'); wall(-1000, 400, 1000, 400, [[0, 190]], 'temple'); both(s => line(s * 850, -60, s * 1130, -60, 96));
        gate('paifang', 420, 430, null, 0.42); heart('ding', 150, -44);
        hall(-300, -650); hall(300, -650); both(s => { big('pagoda', s * 760, -620, 56, 200, { v: 0, foot: 22 }); put('brazier', s * 270, 40, 30, 100, { foot: 12 }); for (const y of [330, 240, 150]) put('pillar', s * 134, y, 16, 66, { v: 0 }); for (const [x, y] of [[270, 330], [880, 330], [880, 160], [560, 340]]) put(trees.includes('pine') || B.snowy ? 'pine' : trees[0], s * x, y, 24, x === 560 ? 130 : 175); put('stele', s * 290, 175, 34, 92, { v: 1 }); });
        flat('garden', 560, 190, { cols: 3, rows: 1, w: 96, h: 70, gx: 22, gy: 40 }); pond(-560, 195, 150, 62); hubs = [[-1150, -60], [1150, -60], [0, -640]];
        scatter(60, 1500, -900, 620);
    } else if (name === 'demon') {
        /* Ma cung: hai vực sương kẹp lối vào, sân nứt, đầu lâu, cờ và chậu lửa */
        const F = B.throne || 'hue-rotate(200deg) brightness(.6)';
        basin('abyss', -640, 330, 430, 190); basin('abyss', 640, 330, 430, 190); ridge([[-1010, -640], [-1090, -430], [-1040, -190]], 96); ridge([[1010, -640], [1090, -430], [1040, -190]], 96);
        line(0, 640, 0, 150, 120, false); boss0(); arc(1, 192, 348, 104); court = false; flats.push({ t: 'ruin', x: cx, y: cy - 30, rx: 250, ry: 150, s: rand() * 9, box: [cx - 320, cy - 220, cx + 320, cy + 180] }); both(s => line(s * 200, -80, s * rx * 0.7, -ry * 0.4, 84, false));
        gate('paifang', 520, 430, DARK, 0.42); heart('brazier', 170, -6, false);
        hall(-420, -640, { f: DARK }); big('skull', 430, -610, 76, 330, { v: 0, foot: 20, f: 'brightness(.8)', blocks: [[-80, 0, 40], [80, 0, 40]] });
        both(s => { for (const y of [430, 300, 170]) put('banner', s * 122, y, 14, 72); put('brazier', s * 330, 60, 28, 92, { foot: 12 }); put('icespire', s * 820, -600, 56, 250, { foot: 26, f: F }); put('icespire', s * 1180, 260, 50, 220, { foot: 24, f: F }); put('pillar', s * 250, -560, 18, 74, { v: 1 }); });
        scatter(56, 1400, -850, 620);
    } else if (name === 'market') {
        /* Phố chợ: đường lớn đông tây, hai dãy nhà, sạp hàng mái vải, giếng giữa phố */
        line(0, 640, 0, -60, 170); boss0(); court = false; roads.push({ pts: Array.from({ length: 80 }, (_, i) => [cx - 1180 + i * 2360 / 79, cy - 255]), w: 420, stone: true }); line(-900, 190, 900, 190, 92);
        gate('gate', 510, 400); heart('well', 130, 4, false);
        [[-240, 0], [-490, 2], [-740, 1], [-990, 0], [240, 1], [490, 0], [740, 2], [990, 1]].forEach(([x, v]) => house(x, -560, v)); [[-290, 1], [-560, 0], [-830, 2], [560, 1], [830, 0]].forEach(([x, v]) => house(x, 400, v)); house(-1120, 170, 1); house(1120, 170, 2);
        [-880, -720, -560, -400, -240, 240, 400, 560, 720, 880].forEach((x, i) => put('stall', x, 72, 34, 150, { v: i % 3, foot: 22, blocks: [[-40, 0, 28], [40, 0, 28]] }));
        both(s => { for (const y of [420, 300]) put('lantern', s * 122, y, 15, 46); for (const x of [180, 480, 800, 1100]) { put('lantern', s * x, -14, 14, 46); put('lantern', s * (x - 65), -496, 14, 46); } put('pot', s * 160, 80, 17, 46); }); hubs = [[-1230, -255], [1230, -255], [0, -640]];
        scatter(44, 1500, -860, 620);
    } else if (name === 'riverside') {
        /* Bến sông: dòng nước ngang thành, ba cầu đá, đường kè, thuyền và nhà hai bờ */
        const w = 176, b = river([[-1900, 300], [-1350, 220], [-900, 270], [-450, 300], [0, 262], [450, 230], [900, 270], [1350, 310], [1900, 230]], w, [[0, 262], [-900, 270], [900, 270]]);
        line(0, 640, 0, 60, 140); boss0(); arcs(); line(-1080, 105, 1080, 105, 82); both(s => { line(s * 900, 110, s * 900, 430, 92); line(s * 80, 455, s * 900, 435, 78); });
        gate('gate', 575, 300); heart('pavilion', 210, -14, false);
        house(-430, -610, 0); house(-690, -560, 2); house(430, -610, 1); house(690, -560, 0); house(-980, -380, 1, 250); house(990, -380, 2, 250); [[-330, 1], [-600, 0], [640, 2], [-1130, 2], [1130, 1]].forEach(([x, v]) => house(x, 590, v, 225));
        if (b) [[-640, 0], [-260, 1], [300, 2], [640, 0], [1130, 1], [-1150, 2]].forEach(([x, v]) => { const y = 262 + (x < 0 ? 24 : -14); solids.push({ x: X(x), y: Y(y), r: 0, k: 0, kind: 'boat', w: 190, v, foot: 26, flip: x > 0, layout: true }); });
        both(s => { for (const x of [200, 560, 780]) put('lantern', s * x, 165, 13, 44); put('pot', s * 215, 60, 17, 46); }); [[-440, 45], [470, 45], [-1060, 0], [1070, 0], [-760, 400], [420, 390]].forEach(([x, y]) => put(B.bare ? trees[0] : 'willow', x, y, 24, 210));
        scatter(44, 1500, -860, 640);
    } else {
        /* Thành có tường: phố ô bàn cờ, cổng lầu phía nam, tháp canh bốn góc */
        line(0, 640, 0, 60, 170); boss0(); both(s => { line(s * 60, -112, s * 1200, -112, 104); line(s * 60, -400, s * 960, -400, 100); line(s * 560, -400, s * 560, 350, 92); line(s * 80, 346, s * 940, 346, 80); });
        wall(-1080, -640, -1080, 470, [[-112, 110]]); wall(1080, -640, 1080, 470, [[-112, 110]]); wall(-1080, 470, 1080, 470, [[0, 200]]); wall(-1080, -640, -640, -640); wall(640, -640, 1080, -640);
        gate('citygate', 490, 460, null, 0.42); heart('ding', 124, -54);
        both(s => { for (const y of [-650, 470]) put('turret', s * 1080, y + 34, 60, 176, { v: 0, foot: 30, force: open(X(s * 1080), Y(y + 34), 60) }); for (const y of [230, 400]) put('lantern', s * 122, y, 15, 46); put('banner', s * 250, 420, 14, 72); });
        [[-220, 200, 0], [-424, 200, 2], [220, 200, 1], [424, 200, 0], [-706, 200, 2], [-930, 200, 1], [706, 200, 0], [930, 200, 2], [-260, -590, 2], [260, -590, 0], [-800, -540, 0], [800, -540, 1], [-480, -590, 1], [500, -590, 2]].forEach(([x, y, v]) => house(x, y, v, 220));
        hubs = [[-1240, -112], [1240, -112], [0, -640]]; scatter(60, 1600, -900, 660);
    }
    for (const [x, y] of [[-560, -170], [-430, -240], [-290, -320], [290, -320], [430, -240], [560, -170], [-300, -90], [300, -90]]) flat('bush', x, y, { w: 44 + rand() * 26 });
    for (let i = 0; i < 26; i++) flat('bush', (rand() - 0.5) * 2300, -700 + rand() * 1250, { w: 34 + rand() * 30 });
    return { name, court, hubs: hubs && hubs.map(h => [X(h[0]), Y(h[1])]) };
}

/* ---------- tường bao (nướng vào ô đất) ---------- */
Object.assign(SceneryGround, {
    siteWall(g, f, B, r) {
        const tone = (hex, t) => `rgb(${[1, 3, 5].map(q => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(q, q + 2), 16) * t)))).join()})`, ink = `rgba(${B.ink},.95)`, temple = f.style === 'temple', H = 66, flat = f.y0 === f.y1;
        const face = (x, y, w) => {
            const d = g.createLinearGradient(0, y + H, 0, y + H + 46); d.addColorStop(0, `rgba(${B.ink},.5)`); d.addColorStop(1, `rgba(${B.ink},0)`); g.fillStyle = d; g.fillRect(x, y + H, w, 46);
            g.fillStyle = ink; g.fillRect(x - 3, y - 4, w + 6, H + 7);
            if (temple) { const p = g.createLinearGradient(0, y, 0, y + H); p.addColorStop(0, '#8c3a2c'); p.addColorStop(0.3, '#b45540'); p.addColorStop(1, '#99442f'); g.fillStyle = p; g.fillRect(x, y, w, H - 16); g.fillStyle = tone(B.curb, 0.78); g.fillRect(x, y + H - 16, w, 16); g.fillStyle = 'rgba(255,250,232,.3)'; g.fillRect(x, y + H - 16, w, 2.4); for (let q = x + 40; q < x + w; q += 44) { g.fillStyle = 'rgba(40,24,20,.4)'; g.fillRect(q, y + H - 15, 1.6, 15); } for (let q = x + 90; q < x + w - 50; q += 180) { g.fillStyle = ink; g.fillRect(q - 15, y + 12, 30, 24); g.fillStyle = '#d9b56a'; g.fillRect(q - 12, y + 15, 24, 18); g.strokeStyle = '#4b2a1c'; g.lineWidth = 2; for (const o of [-6, 0, 6]) { g.beginPath(); g.moveTo(q + o, y + 15); g.lineTo(q + o, y + 33); g.stroke(); } } }
            else for (let k = 0; k < 4; k++) for (let q = x - (k % 2) * 24; q < x + w; q += 48) { const a = Math.max(x, q), b = Math.min(x + w, q + 46); if (b - a < 4) continue; g.fillStyle = tone(B.curb, 0.5 + ((Math.round(q) * 13 + k * 31) % 17 + 17) % 17 / 70); g.fillRect(a, y + k * 16.5 + 0.8, b - a, 14.6); g.fillStyle = 'rgba(255,252,236,.17)'; g.fillRect(a, y + k * 16.5 + 0.8, b - a, 2.4); }
            const s = g.createLinearGradient(0, y, 0, y + H); s.addColorStop(0, 'rgba(14,10,16,.42)'); s.addColorStop(0.3, 'rgba(14,10,16,0)'); s.addColorStop(1, 'rgba(14,10,16,.2)'); g.fillStyle = s; g.fillRect(x, y, w, H);
        };
        const W = 44, roofA = B.throne ? '#4d3a48' : '#5f7a4e', dark = B.throne ? '#2b1f2b' : '#34452f';
        if (flat) {
            face(f.x0, f.y0, f.x1 - f.x0);
            const y = f.y0 - 26, w = f.x1 - f.x0; g.fillStyle = ink; g.fillRect(f.x0 - 7, y - 3, w + 14, 36);
            if (temple) { g.fillStyle = roofA; g.fillRect(f.x0 - 5, y, w + 10, 30); for (let x = f.x0; x < f.x1; x += 11) { g.fillStyle = 'rgba(20,28,18,.55)'; g.fillRect(x, y + 5, 2.4, 25); g.fillStyle = 'rgba(255,255,226,.22)'; g.fillRect(x + 3, y + 5, 2, 23); } g.fillStyle = dark; g.fillRect(f.x0 - 5, y, w + 10, 7); g.fillStyle = 'rgba(255,255,226,.3)'; g.fillRect(f.x0 - 5, y, w + 10, 2); }
            else { g.fillStyle = tone(B.curb, 0.78); g.fillRect(f.x0 - 4, y, w + 8, 30); g.fillStyle = 'rgba(255,255,244,.2)'; g.fillRect(f.x0 - 4, y + 10, w + 8, 3); for (let x = f.x0; x < f.x1 - 14; x += 40) for (const o of [-8, 20]) { g.fillStyle = ink; g.fillRect(x - 2, y + o - 2, 28, 20); g.fillStyle = tone(B.curb, 1); g.fillRect(x, y + o, 24, 7); g.fillStyle = tone(B.curb, 0.66); g.fillRect(x, y + o + 7, 24, 9); } }
        } else {
            const x = f.x0 - W / 2, y = f.y0 - 26, h = f.y1 - f.y0; const d = g.createLinearGradient(x + W, 0, x + W + 40, 0); d.addColorStop(0, `rgba(${B.ink},.42)`); d.addColorStop(1, `rgba(${B.ink},0)`); g.fillStyle = d; g.fillRect(x + W, y + 20, 40, h + H);
            face(x, f.y1 + 2, W); g.fillStyle = ink; g.fillRect(x - 5, y - 3, W + 10, h + 34);
            if (temple) { for (const s of [0, 1]) { g.fillStyle = tone(roofA, s ? 0.78 : 1.1); g.fillRect(x - 3 + s * (W / 2 + 3), y, W / 2 + 3, h + 28); } for (let q = y + 4; q < y + h + 26; q += 11) { g.fillStyle = 'rgba(20,28,18,.5)'; g.fillRect(x - 3, q, W + 6, 2.4); g.fillStyle = 'rgba(255,255,226,.16)'; g.fillRect(x - 3, q + 3, W + 6, 2); } g.fillStyle = dark; g.fillRect(x + W / 2 - 4, y, 8, h + 28); }
            else { g.fillStyle = tone(B.curb, 0.78); g.fillRect(x - 2, y, W + 4, h + 28); for (let q = y; q < y + h + 10; q += 40) for (const o of [-6, W - 10]) { g.fillStyle = ink; g.fillRect(x + o - 2, q - 2, 20, 28); g.fillStyle = tone(B.curb, 1); g.fillRect(x + o, q, 16, 16); g.fillStyle = tone(B.curb, 0.66); g.fillRect(x + o, q + 16, 16, 8); } }
        }
        const len = flat ? f.x1 - f.x0 : W; for (let i = 0; i < len / 70; i++) { const x = (flat ? f.x0 : f.x0 - W / 2) + r() * len, y = (flat ? f.y0 : f.y1) + H + 6; if (r() < 0.6) this.tuft(g, x, y, 10 + r() * 10, B, r); else this.rock(g, x, y + 4, 14 + r() * 16, B, r); }
    }
});

/* ---------- vật mới, bề ngang 100, gốc giữa chân ---------- */
(() => {
    const { path, line, roof, post, lattice, steps, glow } = SCENERY_PEN, INK = SCENERY_INK, P = sceneryPoly;
    const crate = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(255,240,206,.28)'; g.fillRect(x, y - h, w, h * 0.2); g.strokeStyle = INK; g.lineWidth = 0.9; g.strokeRect(x, y - h, w, h); };
    Object.assign(SCENERY_PAINT, {
        /* Lầu nghỉ mái cong, bốn cột, lan can thấp */
        pavilion: { ratio: 0.92, draw(g) {
            P(g, [[-42, 0], [-46, -7], [-40, -13], [40, -13], [46, -7], [42, 0]], '#b5aa92', 1.4); line(g, [[-45, -6.6], [45, -6.6]], 'rgba(50,42,32,.5)', 0.8);
            for (const x of [-24, 24]) post(g, x, -13, 3, 30, '#7c3226'); g.fillStyle = 'rgba(30,20,20,.28)'; g.fillRect(-34, -44, 68, 31);
            for (const x of [-35, -13, 13, 35]) post(g, x, -9, 3.6, 36, '#a2412f'); for (const s of [-1, 1]) { g.fillStyle = '#7c4426'; g.fillRect(s * 24 - 10, -20, 20, 2.4); for (let i = 0; i < 5; i++) g.fillRect(s * 24 - 9 + i * 4.2, -19, 1.2, 8); }
            g.fillStyle = '#7c4426'; g.fillRect(-38, -47, 76, 5); g.strokeStyle = INK; g.lineWidth = 0.9; g.strokeRect(-38, -47, 76, 5); for (let i = 0; i < 18; i++) { g.fillStyle = ['#cda14a', '#4d7f78'][i % 2]; g.fillRect(-36.5 + i * 4.1, -45.8, 2.6, 2.6); }
            roof(g, 42, -46, 20, 13); g.fillStyle = '#7c4426'; g.fillRect(-13, -72, 26, 7); g.strokeRect(-13, -72, 26, 7); roof(g, 21, -70, 13, 3); g.fillStyle = '#e2bd62'; g.beginPath(); g.arc(0, -87, 2.8, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke();
            for (const s of [-1, 1]) { g.fillStyle = '#c93a2a'; g.beginPath(); g.ellipse(s * 24, -36, 2.8, 3.4, 0, 0, SCENERY_TAU); g.fill(); g.lineWidth = 0.7; g.stroke(); glow(g, s * 24, -36, 9, '255,190,90', 0.5); } steps(g, 0, 1, 22, 4, 13);
        } },
        /* Sạp hàng mái vải sọc; v đổi màu vải */
        stall: { ratio: 0.86, draw(g, r) {
            const v = Math.floor(r() * 3), c = [['#b8402f', '#f0dfbe'], ['#2f6f7a', '#f0e4c6'], ['#c98a2c', '#f6ead0']][v]; for (const x of [-42, 42]) post(g, x, 0, 3.4, 62, '#7a4c2c');
            g.fillStyle = 'rgba(24,14,10,.42)'; g.fillRect(-41, -52, 82, 34); crate(g, -45, 0, 90, 22, '#9a6a3e'); for (let i = 1; i < 7; i++) line(g, [[-45 + i * 12.9, -17], [-45 + i * 12.9, -1]], 'rgba(50,26,12,.55)', 0.8); g.fillStyle = '#c4935a'; g.fillRect(-47, -25, 94, 5); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(-47, -25, 94, 5);
            for (let i = 0; i < 6; i++) { const x = -38 + i * 15; if ((i + v) % 3 === 0) { crate(g, x - 5, -25, 11, 7, '#7d5230'); for (let k = 0; k < 4; k++) { g.fillStyle = ['#d8452e', '#e8a33a', '#7f9f3a'][(k + i) % 3]; g.beginPath(); g.arc(x - 3 + k * 2.6, -33, 2.3, 0, SCENERY_TAU); g.fill(); g.lineWidth = 0.6; g.stroke(); } } else if ((i + v) % 3 === 1) { g.fillStyle = ['#4f7d8c', '#a24d38', '#8b7a58'][i % 3]; g.beginPath(); g.ellipse(x, -30, 4.2, 5, 0, 0, SCENERY_TAU); g.fill(); g.lineWidth = 0.8; g.stroke(); g.fillRect(x - 2, -37, 4, 3); g.strokeRect(x - 2, -37, 4, 3); } else { P(g, [[x - 5, -25], [x - 5, -31], [x + 6, -31], [x + 6, -25]], ['#d9c7a0', '#8f5a7a', '#5c7f5a'][i % 3], 0.8); } }
            for (let i = 0; i < 8; i++) { const a = -48 + i * 12, t = -38 + i * 9.5; P(g, [[t, -80], [t + 9.5, -80], [a + 12, -56], [a, -56]], c[i % 2], 0.8); g.beginPath(); g.moveTo(a, -56); g.quadraticCurveTo(a + 6, -48, a + 12, -56); g.closePath(); g.fillStyle = c[i % 2]; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke(); }
            const d = g.createLinearGradient(0, -80, 0, -52); d.addColorStop(0, 'rgba(255,255,230,.3)'); d.addColorStop(1, 'rgba(30,10,10,.24)'); g.fillStyle = d; path(g, [[-38, -80], [38, -80], [48, -54], [-48, -54]]); g.fill(); path(g, [[-38, -80], [38, -80], [48, -56], [-48, -56]]); g.lineWidth = 1.4; g.stroke();
        } },
        /* Thuyền mui tre */
        boat: { ratio: 0.52, draw(g) {
            g.fillStyle = 'rgba(8,24,34,.34)'; g.beginPath(); g.ellipse(0, -3, 46, 5, 0, 0, SCENERY_TAU); g.fill(); P(g, [[-49, -20], [-38, -14], [38, -14], [49, -22], [38, -3], [28, 0], [-28, 0], [-39, -4]], '#8a5a34', 1.6); line(g, [[-43, -12], [-36, -8.6], [36, -8.6], [43, -13]], 'rgba(40,20,10,.6)', 1); line(g, [[-46, -18.4], [-37, -13], [37, -13], [46, -20]], '#c4935a', 1.5);
            g.beginPath(); g.moveTo(-22, -13); g.quadraticCurveTo(-22, -39, 0, -40); g.quadraticCurveTo(22, -39, 22, -13); g.closePath(); g.fillStyle = '#c0a062'; g.fill(); g.save(); g.clip(); for (let x = -20; x < 24; x += 4) line(g, [[x, -42], [x, -12]], 'rgba(80,52,20,.42)', 0.8); for (const y of [-33, -26, -19]) line(g, [[-24, y], [24, y]], 'rgba(80,52,20,.55)', 1); g.fillStyle = 'rgba(40,20,10,.3)'; g.fillRect(8, -42, 16, 30); g.restore(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
            line(g, [[34, -16], [34, -34]], INK, 2.2); line(g, [[34, -16], [34, -34]], '#7a4c2c', 1.2); g.fillStyle = '#d8452e'; g.beginPath(); g.ellipse(34, -35, 3, 3.8, 0, 0, SCENERY_TAU); g.fill(); g.lineWidth = 0.8; g.stroke(); glow(g, 34, -35, 11, '255,190,90', 0.6);
        } },
        /* Giếng đá có mái che */
        well: { ratio: 1.12, draw(g) {
            P(g, [[-46, 0], [-42, -7], [42, -7], [46, 0]], '#a89d86', 1.5); for (const x of [-34, 34]) post(g, x, -8, 5, 68, '#7a4c2c');
            P(g, [[-30, -6], [-32, -30], [32, -30], [30, -6]], '#a39a88', 1.6); for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(50,42,36,${0.1 + ((i * 3 + k * 5) % 4) * 0.07})`; g.fillRect(-30 + i * 12 + (k % 2) * 4, -29 + k * 7.6, 11, 6.8); }
            g.fillStyle = '#cfc5ae'; g.beginPath(); g.ellipse(0, -31, 33, 8, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#173640'; g.beginPath(); g.ellipse(0, -31, 24, 5, 0, 0, SCENERY_TAU); g.fill(); g.stroke();
            g.fillStyle = '#7a4c2c'; g.fillRect(-36, -64, 72, 5); g.strokeRect(-36, -64, 72, 5); line(g, [[4, -60], [4, -44]], '#d8c08c', 1.6); P(g, [[-1, -45], [9, -45], [7.6, -35], [0.4, -35]], '#96683c', 1.2); roof(g, 42, -74, 24, 24);
        } },
        /* Cổng lầu: nền gạch có vòm đi qua, lầu gác hai tầng mái */
        citygate: { ratio: 0.9, draw(g) {
            P(g, [[-50, 0], [-47, -36], [47, -36], [50, 0]], '#a59c8a', 1.4); g.save(); path(g, [[-50, 0], [-47, -36], [47, -36], [50, 0]]); g.clip(); for (let k = 0; k < 8; k++) for (let i = -9; i < 9; i++) { g.fillStyle = `rgba(46,38,34,${0.07 + ((i * 7 + k * 5 + 90) % 5) * 0.05})`; g.fillRect(i * 6.4 + (k % 2) * 3.2, -36 + k * 4.6, 6, 4.1); } g.restore();
            g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-17, 2); g.lineTo(-17, -16); g.arc(0, -16, 17, Math.PI, 0); g.lineTo(17, 2); g.closePath(); g.fill(); g.restore();
            g.beginPath(); g.moveTo(-17, 0); g.lineTo(-17, -16); g.arc(0, -16, 17, Math.PI, 0); g.lineTo(17, 0); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#d2c8b2'; g.lineWidth = 3; g.stroke();
            g.fillStyle = '#d2c8b2'; g.fillRect(-48, -39.5, 96, 4); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(-48, -39.5, 96, 4); for (let i = 0; i < 12; i++) crate(g, -47 + i * 8.2, -39, 4.8, 5, '#bcb19a');
            g.fillStyle = '#5a3322'; g.fillRect(-30, -58, 60, 16); for (let i = 0; i < 6; i++) lattice(g, -28.6 + i * 9.8, -56, 8.2, 13.6, i % 2 === 0); for (let i = 0; i < 7; i++) post(g, -29.6 + i * 9.8, -41.5, 2, 16); roof(g, 38, -57, 11, 25); g.fillStyle = '#5a3322'; g.fillRect(-20, -73, 40, 7); for (let i = 0; i < 6; i++) lattice(g, -19 + i * 6.5, -72.6, 5.4, 6); roof(g, 28, -72, 14, 16);
            g.fillStyle = '#2b2350'; g.fillRect(-9, -33.6, 18, -1); for (const s of [-1, 1]) { line(g, [[s * 34, -30], [s * 34, -8]], INK, 7.4); line(g, [[s * 34, -30], [s * 34, -8]], '#b23a2a', 5.6); g.fillStyle = '#e2bd62'; g.beginPath(); g.arc(s * 34, -22, 1.7, 0, SCENERY_TAU); g.fill(); }
        } },
        /* Tháp canh góc thành */
        turret: { ratio: 1.24, draw(g) {
            P(g, [[-46, 0], [-41, -58], [41, -58], [46, 0]], '#a59c8a', 1.8); g.save(); path(g, [[-46, 0], [-41, -58], [41, -58], [46, 0]]); g.clip(); for (let k = 0; k < 8; k++) for (let i = -5; i < 5; i++) { g.fillStyle = `rgba(46,38,34,${0.07 + ((i * 7 + k * 5 + 60) % 5) * 0.05})`; g.fillRect(i * 12 + (k % 2) * 6, -58 + k * 7.4, 11, 6.6); } g.fillStyle = 'rgba(30,24,30,.26)'; g.fillRect(16, -60, 40, 62); g.restore();
            for (const x of [-14, 14]) { g.fillStyle = '#20181a'; g.fillRect(x - 3, -40, 6, 14); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(x - 3, -40, 6, 14); } g.fillStyle = '#d2c8b2'; g.fillRect(-46, -63, 92, 6); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(-46, -63, 92, 6); for (let i = 0; i < 6; i++) crate(g, -46 + i * 16.6, -62, 9, 8, '#bcb19a');
            g.fillStyle = '#5a3322'; g.fillRect(-28, -88, 56, 20); for (let i = 0; i < 3; i++) lattice(g, -26 + i * 18, -86, 16, 16); roof(g, 38, -87, 27, 6); line(g, [[0, -112], [0, -122]], INK, 2.4); g.fillStyle = '#e2bd62'; g.beginPath(); g.arc(0, -119, 3, 0, SCENERY_TAU); g.fill(); g.stroke();
        } }
    });
})();
