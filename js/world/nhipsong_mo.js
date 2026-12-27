/* ===========================================================
   VÔ QUANG TIÊN KHOÁNG SỐNG — tiên nô làm theo ca, giám binh đổi gác, cai ngục đi soi, Sổ Quan cân quặng.
   - Lịch một ngày ở MO_LICH; chỗ của từng thứ trong sảnh ở MO_CHO, tính từ trục đường ray và mép bắc của sảnh.
   - Người chơi đang bị giam thì có khoán hai ca mỗi ngày (MoKhoan): đào ở vỉa sáng dọc vách, nộp ở bàn cân.
   - Nhiệm vụ mc13_2 đóng cửa mỏ: từ đó không còn ca nào, người ở lại trồng cỏ trong hầm.
   state.tienMo = { k: cửa sổ khoán đang tính, nop: đã nộp, mang: trong sọt, lien: số ca đủ liên tiếp, tong }.
=========================================================== */
const MO = { loc: 'tien_khoang', closed: 'mc13_2', quota: 10, carry: 20, swings: 3, swingMs: 1050, vein: 4, regrow: 45000, hours: 4, gold: 1, bonus: 0.1, bonusMax: 10, whip: 0.06, whipFloor: 0.1 };
const MO_LICH = [
    { id: 'diem', a: 5, b: 7, ten: 'Điểm danh', viec: 'Xếp hàng trước Đội trưởng cai ngục, gọi số nào thưa số ấy.' },
    { id: 'sang', a: 7, b: 11, ten: 'Ca sáng', viec: 'Đào linh tủy. Mỗi đầu người mười viên.' },
    { id: 'chao', a: 11, b: 13, ten: 'Phát cháo', viec: 'Mỗi người một muôi. Ai chưa nộp đủ khoán sáng thì nộp nốt.' },
    { id: 'chieu', a: 13, b: 17, ten: 'Ca chiều', viec: 'Đào tiếp. Khoán chiều tính riêng, mười viên.' },
    { id: 'nop', a: 17, b: 19, ten: 'Nộp khoán', viec: 'Cân quặng ở bàn Sổ Quan. Thiếu thì ăn roi.' },
    { id: 'nghi', a: 19, b: 21, ten: 'Nghỉ', viec: 'Được ngồi bên lò than. Cấm nhắc chuyện quê.' },
    { id: 'dem', a: 21, b: 5, ten: 'Ca đêm', viec: 'Một phần ba xuống vỉa, còn lại ngủ trên chiếu.' }
];
const MO_CHO = {
    noi: [-300, 640], can: [300, 640], dong: [425, 652], bang: [-205, 1085], kho: [610, 1055], vai: [-420, 600], lua: [[-470, 770], [470, 770]],
    chieu: [[-610, 925], [-500, 925], [-390, 925], [-280, 925], [-610, 1025], [-500, 1025], [-390, 1025], [340, 890], [455, 890], [570, 890]],
    gac: [[-80, 1098], [80, 1098]], bac: [0, -230], xe: [130, 960]
};
const moCa = (h = NhipSong.hour()) => MO_LICH.find(c => NhipSong.within(h, c.a, c.b));
const moSong = () => !(state.questDone || []).includes(MO.closed);
const moHall = () => { const T = sceneState.terrain; return T && T.locId === MO.loc && T.dungeon ? T.dungeon.hall : null; };
const moAt = ([dx, dy]) => { const H = moHall(); return [H.x + H.w / 2 + dx, H.y + dy]; };

/* ---------- tranh ---------- */
(() => {
    const { line, glow, rock } = SCENERY_PEN, P = sceneryPoly, INK = SCENERY_INK, TAU = SCENERY_TAU;
    const gem = (g, x, y, w, h, lean, hue) => {
        const [lit, mid, dark] = hue || ['#e6fbff', '#7fd4f6', '#2f7fb4'];
        P(g, [[x - w, y], [x - w * 0.8 + lean, y - h * 0.72], [x + lean * 1.3, y - h], [x + w * 0.8 + lean, y - h * 0.66], [x + w, y]], mid, 1.5);
        P(g, [[x, y], [x + lean * 1.3, y - h], [x + w * 0.8 + lean, y - h * 0.66], [x + w, y]], dark, 0);
        line(g, [[x - w * 0.5, y - 2], [x - w * 0.36 + lean, y - h * 0.68]], lit, 1.5);
    };
    const vein = (g, r, live) => {
        if (live) glow(g, 0, -40, 48, '120,214,255', 0.5);
        rock(g, r, [[-46, 0], [-43, -34], [-30, -66], [-8, -83], [16, -78], [35, -58], [45, -26], [47, 0]], '#6b647c', 'rgba(24,18,40,.5)', 2.2);
        rock(g, r, [[-49, 1], [-45, -18], [-27, -27], [-12, -14], [-8, 1]], '#7d7590', 'rgba(24,18,40,.45)', 1.8);
        rock(g, r, [[14, 1], [18, -20], [34, -27], [47, -12], [49, 1]], '#7a728c', 'rgba(24,18,40,.45)', 1.8);
        if (live) {
            for (const [x, y, w, h, l] of [[-19, -31, 7, 31, -7], [-4, -36, 8, 41, 1], [12, -30, 7, 30, 6], [26, -21, 5, 21, 6], [-33, -20, 5, 18, -6]]) gem(g, x, y, w, h, l);
            line(g, [[-14, -4], [-4, -14], [4, -10], [15, -19]], 'rgba(170,236,255,.85)', 2);
        } else {
            for (const [x, y, w, h] of [[-18, -30, 6, 7], [-3, -36, 7, 6], [12, -30, 6, 6]]) P(g, [[x - w, y], [x - w * 0.4, y - h], [x + w * 0.2, y - h * 0.4], [x + w, y - h * 0.8], [x + w, y]], '#3a4a5c', 1.4);
            P(g, [[-26, -29], [-8, -56], [18, -50], [24, -28], [4, -20]], 'rgba(18,14,28,.55)', 0);
        }
        sceneryRubble(g, r, 7, 2, 90);
    };
    const wood = (g, x, y, w, h, c = '#7a5232') => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,224,170,.2)'; g.fillRect(x, y, w, Math.min(2.4, h * 0.3)); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); };
    const cart = (g, r, full) => {
        for (const s of [-1, 1]) { g.fillStyle = '#2b2a32'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(s * 31, -9, 7, 10, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#8b93a2'; g.beginPath(); g.ellipse(s * 31, -9, 2.6, 4, 0, 0, TAU); g.fill(); }
        if (full) { glow(g, 0, -66, 42, '120,214,255', 0.45); sceneryRubble(g, r, 6, -58, 60); for (const [x, h, l] of [[-22, 16, -4], [-9, 22, -2], [5, 19, 3], [19, 17, 5]]) gem(g, x, -57, 6.4, h, l); }
        else P(g, [[-39, -60], [39, -60], [35, -52], [-35, -52]], '#17131c', 0);
        P(g, [[-43, -60], [43, -60], [35, -11], [-35, -11]], '#5a4536', 2.4);
        for (const x of [-21, 0, 21]) line(g, [[x * 1.05, -59], [x * 0.9, -12]], 'rgba(20,12,8,.6)', 1.6);
        for (const y of [-59, -36, -14]) { const w = 43 - (y + 60) * 0.16; g.fillStyle = '#767e8d'; g.fillRect(-w, y - 3, w * 2, 5.4); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(-w, y - 3, w * 2, 5.4); g.fillStyle = '#c8d0dc'; for (const k of [-0.86, -0.3, 0.3, 0.86]) { g.beginPath(); g.arc(k * w, y - 0.3, 1.3, 0, TAU); g.fill(); } }
    };
    Object.assign(SCENERY_PAINT, {
        mo_via: { ratio: 0.95, draw: (g, r) => vein(g, r, true) },
        mo_via_can: { ratio: 0.95, draw: (g, r) => vein(g, r, false) },
        mo_xe: { ratio: 0.9, draw: (g, r) => cart(g, r, false) },
        mo_xe_day: { ratio: 0.9, draw: (g, r) => cart(g, r, true) },
        /* Bàn cân: cân đòn hai đĩa, sổ mở, bút, nghiên */
        mo_can: { ratio: 0.95, draw(g) {
            for (const x of [-42, 34]) wood(g, x, -34, 8, 34, '#5e3d26');
            P(g, [[-49, -34], [-45, -46], [45, -46], [49, -34]], '#8a5c36', 2); P(g, [[-49, -34], [49, -34], [49, -27], [-49, -27]], '#6c4428', 1.8);
            for (const x of [-30, -8, 14]) line(g, [[x, -45], [x - 2, -35]], 'rgba(40,22,10,.45)', 1.2);
            P(g, [[-42, -40], [-26, -44], [-10, -40], [-10, -37], [-26, -40], [-42, -37]], '#f1e6c6', 1.4); for (const x of [-37, -33, -29, -22, -18, -14]) line(g, [[x, -41], [x, -38.6]], '#5a4632', 0.9);
            g.fillStyle = '#26212b'; g.fillRect(-4, -43, 9, 4); line(g, [[1, -44], [8, -56]], '#8a5c36', 1.6);
            wood(g, 24, -84, 4, 40, '#b58a3c'); line(g, [[4, -78], [48, -84]], INK, 4.6); line(g, [[4, -78], [48, -84]], '#d6ac56', 2.6); g.fillStyle = '#e8c878'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.arc(26, -86, 3.6, 0, TAU); g.fill(); g.stroke();
            for (const [x, y, full] of [[6, -78, 1], [46, -84, 0]]) { line(g, [[x, y], [x - 9, y + 18]], '#6c5a34', 1); line(g, [[x, y], [x + 9, y + 18]], '#6c5a34', 1); if (full) for (const k of [-4, 1, 5]) gem(g, x + k, y + 18, 3, 8, k * 0.3); else P(g, [[x - 5, y + 18], [x - 4, y + 9], [x + 4, y + 9], [x + 5, y + 18]], '#8d97a6', 1.2); g.fillStyle = '#c99a44'; g.beginPath(); g.ellipse(x, y + 18, 11, 3.6, 0, 0, Math.PI); g.fill(); g.stroke(); }
        } },
        /* Đống quặng chờ chở đi */
        mo_dong: { ratio: 0.62, draw(g, r) {
            glow(g, 0, -20, 46, '120,214,255', 0.42); sceneryRubble(g, r, 12, 0, 92); sceneryRubble(g, r, 9, -12, 62);
            for (const [x, y, w, h, l] of [[-30, -6, 5, 17, -5], [-16, -13, 6, 23, -3], [0, -18, 7, 28, 1], [15, -13, 6, 22, 4], [31, -5, 5, 16, 5], [-6, -3, 5, 14, -2], [20, 0, 5, 13, 3]]) gem(g, x, y, w, h, l);
        } },
        /* Bảng ca: mái gỗ, ba thẻ giờ, xích treo roi */
        mo_bang: { ratio: 1.18, draw(g) {
            for (const x of [-38, 32]) wood(g, x, -100, 6, 100, '#5e3d26');
            wood(g, -44, -90, 88, 52, '#3b2a20'); P(g, [[-54, -90], [-42, -108], [42, -108], [54, -90]], '#4c4a5a', 2.4); line(g, [[-49, -94], [49, -94]], 'rgba(230,236,250,.35)', 1.6); for (let i = -4; i <= 4; i++) line(g, [[i * 9, -107], [i * 11, -91]], 'rgba(16,14,22,.5)', 1.3);
            const cols = ['朝', '午', '夜'];
            cols.forEach((t, i) => { const x = -28 + i * 28; P(g, [[x - 11, -84], [x + 11, -84], [x + 11, -45], [x - 11, -45]], ['#e4cf98', '#d8bd80', '#a8a2b4'][i], 1.5); g.fillStyle = '#8e2018'; g.beginPath(); g.arc(x, -80.6, 1.7, 0, TAU); g.fill(); g.fillStyle = '#2a1810'; g.font = '700 15px "Noto Serif SC","Noto Serif TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, -69); for (let k = 0; k < 3; k++) line(g, [[x - 7, -58 + k * 4], [x + 7 - k * 3, -58 + k * 4]], 'rgba(42,24,16,.6)', 1.1); });
            g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(36, -36); g.bezierCurveTo(58, -30, 42, -6, 30, -14); g.bezierCurveTo(22, -22, 40, -28, 45, -18); g.stroke(); g.strokeStyle = '#8a5230'; g.lineWidth = 2; g.stroke();
        } },
        /* Nồi cháo trên bếp đá */
        mo_noi: { ratio: 0.78, draw(g, r) {
            glow(g, 0, -10, 40, '255,150,70', 0.6); sceneryRubble(g, r, 7, 2, 78);
            for (const [x, h] of [[-15, 15], [-3, 21], [9, 17], [18, 12]]) P(g, [[x - 5, -2], [x - 3, -h * 0.6], [x, -h - 2], [x + 4, -h * 0.5], [x + 5, -2]], '#ff9a3c', 0);
            for (const [x, h] of [[-9, 9], [4, 12]]) P(g, [[x - 3, -2], [x, -h], [x + 3, -2]], '#ffe79a', 0);
            g.beginPath(); g.moveTo(-38, -48); g.quadraticCurveTo(-40, -14, 0, -13); g.quadraticCurveTo(40, -14, 38, -48); g.closePath(); g.fillStyle = '#3a3a44'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
            g.fillStyle = 'rgba(190,204,226,.22)'; g.beginPath(); g.ellipse(-20, -32, 6, 13, 0.3, 0, TAU); g.fill();
            g.fillStyle = '#565864'; g.beginPath(); g.ellipse(0, -48, 41, 11, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#e9e0c4'; g.beginPath(); g.ellipse(0, -48, 34, 7.6, 0, 0, TAU); g.fill(); g.lineWidth = 1.2; g.stroke();
            for (const [x, y] of [[-14, -49], [6, -46], [17, -50]]) { g.fillStyle = '#fbf6e4'; g.beginPath(); g.ellipse(x, y, 5, 1.8, 0, 0, TAU); g.fill(); }
            line(g, [[14, -48], [31, -74]], INK, 5); line(g, [[14, -48], [31, -74]], '#a87c4a', 2.8);
        } },
        mo_vai: { ratio: 1, draw(g) {
            for (const [x, k] of [[-21, 1], [23, 0.82]]) { g.save(); g.translate(x, 0); g.scale(k, k); g.beginPath(); g.moveTo(-17, -2); g.bezierCurveTo(-36, -28, -27, -58, -14, -64); g.lineTo(14, -64); g.bezierCurveTo(27, -58, 36, -28, 17, -2); g.closePath(); g.fillStyle = '#6e4a36'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); g.fillStyle = 'rgba(255,220,180,.24)'; g.beginPath(); g.ellipse(-15, -36, 5, 16, 0.2, 0, TAU); g.fill(); line(g, [[-26, -44], [26, -44]], 'rgba(30,16,8,.5)', 1.6); g.fillStyle = '#4b2f22'; g.beginPath(); g.ellipse(0, -65, 16, 5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#7cc4e4'; g.beginPath(); g.ellipse(0, -65, 12, 3.4, 0, 0, TAU); g.fill(); g.restore(); }
        } },
        mo_lua: { ratio: 0.9, draw(g, r) {
            glow(g, 0, -44, 44, '255,160,80', 0.75); for (const s of [-1, 1]) { line(g, [[s * 8, -28], [s * 27, 0]], INK, 6); line(g, [[s * 8, -28], [s * 27, 0]], '#5b6274', 3.4); }
            for (const [x, h] of [[-15, 20], [-5, 34], [6, 28], [15, 17]]) P(g, [[x - 7, -36], [x - 5, -36 - h * 0.5], [x, -38 - h], [x + 5, -36 - h * 0.45], [x + 7, -36]], '#ff8f35', 0); for (const [x, h] of [[-4, 18], [6, 13]]) P(g, [[x - 4, -36], [x, -37 - h], [x + 4, -36]], '#ffeaa4', 0);
            P(g, [[-31, -39], [31, -39], [21, -21], [-21, -21]], '#4a5062', 2.4); line(g, [[-29, -36], [29, -36]], '#a3adc0', 1.6); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffb45a' : '#3a2620'; g.beginPath(); g.arc(-20 + i * 8, -39.6 - r() * 2, 4, 0, TAU); g.fill(); }
        } },
        mo_chieu: { ratio: 0.5, draw(g, r) {
            P(g, [[-47, -4], [-43, -38], [47, -38], [43, -4]], '#8d7448', 1.8); for (let i = 0; i < 9; i++) line(g, [[-45 + i * 0.4, -8 - i * 3.4], [44 - i * 0.1, -8 - i * 3.4]], i % 2 ? 'rgba(52,36,16,.42)' : 'rgba(255,236,180,.2)', 1.1);
            for (const x of [-24, 0, 24]) line(g, [[x, -5], [x + 2, -37]], 'rgba(52,36,16,.35)', 1); P(g, [[-41, -14], [-39, -32], [-24, -32], [-25, -14]], r() < 0.5 ? '#6a6258' : '#5c5f6c', 1.4);
        } },
        /* Hòm tang vật: rương sắt, giấy niêm, giáp trụ lòi ra */
        mo_kho: { ratio: 0.95, draw(g, r) {
            P(g, [[-30, -48], [-27, -72], [-16, -80], [-4, -74], [-2, -48]], '#8d97ab', 1.8); line(g, [[-22, -52], [-20, -72]], '#d5dcea', 1.8); line(g, [[12, -46], [24, -86]], INK, 5.4); line(g, [[12, -46], [24, -86]], '#c0c9d8', 3); P(g, [[14, -58], [25, -55], [23, -50], [12, -53]], '#c99a44', 1.3);
            wood(g, -46, -44, 92, 42, '#5a3b28'); P(g, [[-48, -44], [-44, -55], [44, -55], [48, -44]], '#6d4a30', 2);
            for (const x of [-42, -4, 34]) { g.fillStyle = '#6a7282'; g.fillRect(x, -54, 8, 52); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(x, -54, 8, 52); g.fillStyle = '#c3ccdb'; for (const y of [-50, -26, -7]) { g.beginPath(); g.arc(x + 4, y, 1.4, 0, TAU); g.fill(); } }
            g.save(); g.translate(0, -28); g.rotate(-0.14); P(g, [[-27, -7], [27, -7], [27, 7], [-27, 7]], '#e8c868', 1.4); g.fillStyle = '#a8241e'; g.font = '700 12px "Noto Serif SC","Noto Serif TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('封 天庭', 0, 0.6); g.restore(); sceneryRubble(g, r, 4, 2, 90);
        } },
        /* Khóm cỏ non mọc trong hầm đã đóng */
        mo_co: { ratio: 0.5, draw(g, r) {
            g.fillStyle = 'rgba(74,58,40,.75)'; g.beginPath(); g.ellipse(0, -5, 46, 9, 0, 0, TAU); g.fill();
            for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 82, h = 13 + r() * 22, l = (r() - 0.5) * 13; g.strokeStyle = i % 3 ? '#5f9a4c' : '#97c86a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, -4); g.quadraticCurveTo(x + l * 0.3, -h * 0.6, x + l, -h); g.stroke(); }
            for (let i = 0; i < 4; i++) { const x = (r() - 0.5) * 66, y = -16 - r() * 14; g.fillStyle = ['#fff2b0', '#ffd6e2'][i % 2]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 2.8, y + Math.sin(k * 1.257) * 2.8, 2, 0, TAU); g.fill(); } }
        } }
    });
})();

/* ---------- khoán của người chơi ---------- */
const MoKhoan = (() => {
    const run = { key: undefined, live: false, at: 0, whip: null }, stock = new Map();
    let dig = null, veinGrid = null, veinList = [];
    const F = () => ActionField, day = () => Math.floor(Date.now() / THIEN_QUANG.dayMs);
    const book = () => (state.tienMo && typeof state.tienMo === 'object' ? state.tienMo : (state.tienMo = { k: null, nop: 0, mang: 0, lien: 0, tong: 0 }));
    const here = () => state.location === MO.loc && !sceneState.room && !OpenWorld.pocket && !!moHall();
    /* Còn mang xiềng chặt thì còn khoán; xiềng đã lỏng là đang tính chuyện hạ Đốc Công, không ai đếm nữa */
    const bound = () => tienNoHeld() === MO.loc && !tienNoLoose();
    const window_ = h => (h >= 7 && h < 13 ? { id: 's', ten: 'ca sáng', han: 13 } : h >= 13 && h < 19 ? { id: 'c', ten: 'ca chiều', han: 19 } : null);
    const bonus = () => 1 + Math.min(MO.bonusMax, book().lien) * MO.bonus;

    /* Vỉa quặng bám hai vách dọc sảnh, chừa chỗ cửa ngách và chỗ người đứng */
    function veins() {
        if (veinGrid === sceneState.decorGrid) return veinList;
        veinGrid = sceneState.decorGrid; veinList = []; stock.clear();
        const H = moHall(), D = H && sceneState.terrain.dungeon; if (!H) return veinList;
        for (const s of [-1, 1]) for (let y = H.y + 200, n = 0; y < H.y + H.h - 50 && n < 7; y += 26) {
            const x = s < 0 ? H.x + 40 : H.x + H.w - 40, out = s < 0 ? H.x - 34 : H.x + H.w + 34;
            if ([-86, -40, 0, 34].some(k => terrainDungeonIn(D, out, y + k, 0)) || sceneState.spots.some(q => Math.hypot(q.x - x, q.y - y) < 96)) continue;
            veinList.push({ id: veinList.length, x, y, s, px: x - s * 36, py: y + 14 }); y += 82; n++;
        }
        return veinList;
    }
    const left = v => { const q = stock.get(v.id); if (!q) return MO.vein; if (q.back && Date.now() > q.back) { stock.delete(v.id); return MO.vein; } return q.n; };

    function stop(text) { if (!dig) return; dig = null; if (text) F().say(text); }
    function start(v) {
        const M = book();
        if (dig?.v === v) { stop('Ngươi chống cuốc, nghỉ tay'); return; }
        if (!F().canFight()) { F().say(F().statusNote() || 'Chưa đào được lúc này'); return; }
        if (M.mang >= MO.carry) { F().say('Sọt đầy rồi, đem ra bàn cân'); return; }
        const p = F().player; sceneState.tx = sceneState.ty = null;
        dig = { v, x: p.x, y: p.y, hits: 0, next: 0, strike: 0 };
        F().say(`Vung cuốc. ${MO.swings} nhát được một linh tủy, bước đi là thôi`);
    }

    /* Mỗi bước của cánh đồng: đang đào thì vung cuốc theo nhịp */
    function step(field, now) {
        if (!dig) return;
        const p = field.player, inp = field.input, v = dig.v;
        if (!here() || p.state === 'dead' || !field.canFight() || !bound() && tienNoHeld() !== MO.loc) { stop(); return; }
        if (inp.stickId != null && Math.hypot(inp.stick.x, inp.stick.y) > 0 || inp.attackHeld || p.dash || sceneState.tx != null || [...inp.keys].some(c => ACTION_MOVE_KEYS[c]) || Math.hypot(p.x - dig.x, p.y - dig.y) > 26) { stop(); return; }
        p.facing = v.s < 0 ? Math.PI : 0; p.aimFaceUntil = now + 200;
        if (dig.strike && now >= dig.strike) {
            dig.strike = 0; dig.hits++;
            const fx = field.ctx?.fx, x = v.x - v.s * 6, y = v.y - 34;
            fx?.spawn?.('splash', x, y, { radius: 15, tint: '#bfeaff' });
            if (dig.hits % MO.swings === 0) {
                const M = book(), n = left(v) - 1; M.mang++; M.tong++; stock.set(v.id, { n, back: n > 0 ? 0 : Date.now() + MO.regrow });
                fx?.number?.(p.x, p.y - 92, '+1 linh tủy', 'heal');
                const need = MO.quota - M.nop - M.mang;
                if (M.mang >= MO.carry) stop('Sọt đầy, đem ra bàn cân');
                else if (n <= 0) stop('Vỉa này cạn rồi, đổi vỉa khác');
                else if (need === 0 && bound() && window_(NhipSong.hour())) stop('Đủ khoán, đem ra bàn cân');
            }
        }
        if (dig && now >= dig.next && now >= p.staggerUntil) { field.setAction(p, 'attack', 460); dig.next = now + MO.swingMs; dig.strike = now + 250; }
    }

    /* Bàn cân của Sổ Quan */
    function deliver() {
        const M = book(), W = window_(NhipSong.hour()), say = t => F().say(t);
        if (!bound()) { say('Sổ Quan gập sổ lại: "Số này hôm nay không tính."'); return; }
        if (!W) { say('Sổ khóa rồi. Quặng cứ giữ trong sọt, sáng mở sổ thì nộp'); return; }
        sync(W);
        if (M.nop >= MO.quota) { say(`Đủ khoán ${W.ten} rồi. Quặng còn lại để dành ca sau`); return; }
        if (!M.mang) { say('Sọt rỗng. Vỉa còn sáng nằm dọc hai vách'); return; }
        const n = Math.min(M.mang, MO.quota - M.nop); M.mang -= n; M.nop += n;
        const clerk = NhipSong.actors.find(a => a.soquan); if (clerk) NhipSong.say(clerk, M.nop >= MO.quota ? `Số ${tienNoNumber()}, mười viên, đủ.` : `Số ${tienNoNumber()}, ghi ${n}. Còn thiếu ${MO.quota - M.nop}.`, true);
        if (M.nop < MO.quota) { say(`Đã nộp ${M.nop}/${MO.quota}`); renderActivityBar(); return; }
        const k = bonus(), gold = Math.round(goldRef(state.realmIndex || 0) * MO.gold * k), xp = gainCultivationHours(MO.hours * k);
        state.gold = (state.gold || 0) + gold; M.lien++;
        say(`Đủ khoán ${W.ten}: tu vi +${formatNumber(Math.floor(xp))}, linh thạch +${formatNumber(gold)}`);
        log(`⛏️ Đủ khoán ${W.ten}${M.lien > 1 ? `, ${M.lien} ca liền` : ''}: tu vi +${formatNumber(Math.floor(xp))}, linh thạch +${formatNumber(gold)}. Đủ ca sau được x${bonus().toFixed(1)}.`);
        renderAll(); saveProgress(true);
    }

    function sync(W) { const M = book(), key = W ? `${day()}${W.id}` : null; if (key && M.k !== key) { M.k = key; M.nop = 0; } return key; }

    /* Hết hạn nộp mà thiếu khoán. Không bao giờ chết vì roi, đang ngồi tu luyện thì có người đào bù */
    function settle(id) {
        const M = book(), ten = id.endsWith('s') ? 'ca sáng' : 'ca chiều';
        if (M.k === id && M.nop >= MO.quota) return;
        if (state.autoTrain) { log(`🧓 Ngươi ngồi điều tức, Bạch Lão Đầu lẳng lặng đào bù cho đủ khoán ${ten}.`); return; }
        if (state.activity || window._battleActive || window.ActionCutscene?.playing || F().deadAt || F().player?.state === 'dead') { log(`📜 Điểm sổ ${ten}: ngươi đang dở việc khác trong hầm, cai ngục bỏ qua một lần.`); return; }
        const n = M.k === id ? M.nop : 0; M.lien = 0; run.whip = { at: Date.now(), n, ten };
        F().say(`Hết giờ nộp ${ten}: thiếu ${MO.quota - n} viên`);
    }
    function lash() {
        const w = run.whip, f = F(), p = f.player; if (!w || w.done || !p) return; w.done = Date.now();
        const hurt = Math.max(0, Math.min(p.maxHp * MO.whip, p.hp - p.maxHp * MO.whipFloor));
        p.hp -= hurt; state.hp = Math.max(1, Math.floor(p.hp)); f.syncedHp = state.hp; p.staggerUntil = Math.max(p.staggerUntil || 0, f.now + 550); stop();
        f.ctx?.fx?.shake?.(4); f.ctx?.fx?.number?.(p.x, p.y - 70, Math.round(hurt), { color: '#ff8a6a' });
        log(`🩸 Thiếu khoán ${w.ten} (${w.n}/${MO.quota}): ăn một roi, mất ${formatNumber(Math.round(hurt))} máu. Chuỗi đủ khoán về lại từ đầu.`);
    }

    /* Mỗi giây: sang cửa sổ khoán mới thì chốt cửa sổ cũ. Chỉ tính ca có mặt từ đầu, vào giữa chừng hay tắt máy lâu thì miễn */
    function beat() {
        if (typeof state === 'undefined' || !state.root?.elements || typeof ActionField === 'undefined') return;
        const now = Date.now(), gap = now - run.at > 90000; run.at = now;
        if (run.whip && !run.whip.done && now - run.whip.at > 6000) lash();
        if (run.whip?.done && now - run.whip.done > 6000) run.whip = null;
        if (!moSong() || !bound()) { run.key = undefined; return; }
        const W = window_(NhipSong.hour()), key = W ? `${day()}${W.id}` : null;
        if (run.key === undefined) { run.key = key; run.live = false; }
        else if (key !== run.key) {
            if (run.key && run.live && !gap) settle(run.key);
            run.key = key; run.live = !gap;
            if (key && !state.autoTrain) log(`🔔 Kẻng ${W.ten}: khoán ${MO.quota} linh tủy, nộp ở bàn cân trước ${W.han} giờ.`);
        }
        sync(W);
    }

    function line() {
        if (!moSong()) return null;
        const M = book(), c = moCa(), W = window_(NhipSong.hour()), sot = M.mang ? ` · sọt ${M.mang}` : '';
        if (tienNoLoose()) return { ten: c.ten, khoan: 'không ai đếm khoán nữa' };
        return { ten: c.ten, khoan: W ? M.k === `${day()}${W.id}` && M.nop >= MO.quota ? `đủ khoán${sot}` : `khoán ${M.k === `${day()}${W.id}` ? M.nop : 0}/${MO.quota}${sot}` : `chưa tới giờ khoán${sot}` };
    }

    function openBoard() {
        const c = moCa(), M = book(), W = window_(NhipSong.hour()), held = tienNoHeld() === MO.loc, nop = W && M.k === `${day()}${W.id}` ? M.nop : 0, gio = Math.floor(NhipSong.hour());
        openWorldModal('moCaModal', 'Bảng ca Vô Quang Tiên Khoáng', `<p class="small">Bây giờ là giờ ${ThienQuang.canhGio()} (${gio} giờ), đang ${c.ten.toLowerCase()}.</p>
            <table class="mo-ca">${MO_LICH.map(q => `<tr class="${q === c ? 'on' : ''}"><td>${q.a} đến ${q.b} giờ</td><td><b>${q.ten}</b><br><span class="small">${q.viec}</span></td></tr>`).join('')}</table>
            ${held ? `<div class="mo-khoan"><b>Khoán của số ${tienNoNumber()}</b>${tienNoLoose() ? '<div class="small">Xiềng đã lỏng. Từ giờ không cần đếm nữa, chỉ cần hạ Đốc Công.</div>' : `
                <div class="bar"><i style="width:${Math.min(100, nop / MO.quota * 100)}%"></i></div>
                <div class="small">${W ? `${W.ten[0].toUpperCase()}${W.ten.slice(1)}: đã nộp ${nop}/${MO.quota}, trong sọt ${M.mang}, hạn ${W.han} giờ.` : `Chưa tới giờ khoán. Trong sọt ${M.mang}.`}</div>
                <div class="small">Đủ khoán: tu vi và linh thạch, nhân ${bonus().toFixed(1)} (${M.lien} ca liền, tối đa x${(1 + MO.bonus * MO.bonusMax).toFixed(1)}).</div>
                <div class="small">Thiếu khoán: ăn một roi. Đang ngồi tu luyện thì có người đào bù.</div>`}</div>` : ''}
            <p class="small">Dòng chữ nhỏ dưới cùng, viết bằng móng tay: "Ngày thứ bao nhiêu rồi?"</p>`);
    }

    function candidates(out) {
        if (!here() || !moSong()) return;
        const at = (k, label, run) => { const [x, y] = moAt(MO_CHO[k]); out.push({ x, y: y - 14, label, run, mo: 1 }); };
        at('bang', 'Bảng ca', openBoard); at('kho', 'Kho tang vật', openTienNoKho);
        if (tienNoHeld() !== MO.loc) return;
        at('can', book().mang ? `Nộp linh tủy (${book().mang})` : 'Bàn cân', deliver);
        veins().forEach(v => { if (left(v) > 0) out.push({ x: v.px, y: v.py, label: dig?.v === v ? 'Nghỉ tay' : 'Đào quặng', run: () => start(v), mo: 1 }); });
    }

    return { run, book, veins, left, step, candidates, beat, settle, lash, line, openBoard, deliver, start, stop, bound, get digging() { return !!dig; } };
})();

/* ---------- người trong mỏ ---------- */
NhipSong.makers.push(N => {
    if (N.loc.id !== MO.loc || N.room || !moHall()) return;
    const H = moHall(), cx = H.x + H.w / 2, at = moAt, TAU = Math.PI * 2, L = N.look, DOWN = Math.PI / 2, UP = -DOWN;
    const jit = (p, d = 16) => [p[0] + (N.rand() - 0.5) * d, p[1] + (N.rand() - 0.5) * d * 0.6];
    const thing = (kind, k, w, o) => { const [x, y] = at(typeof k === 'string' ? MO_CHO[k] : k); return N.prop(kind, x, y, w, o); };

    /* ===== Mỏ đã đóng: người ở lại trồng cỏ, quét dọn, uống nước ===== */
    if (!moSong()) {
        const free = (i, sprite) => L(sprite, i % 2 ? 'f' : 'm', ['#7f9a78', '#a88a62', '#8a86a8', '#b07a5a'][i % 4], ['#2a211b', '#c9ccd2', '#4a3626'][i % 3]);
        const beds = [[-560, 700], [-400, 800], [-520, 960], [-300, 980], [420, 720], [560, 860], [380, 960], [540, 1040]];
        beds.forEach((b, i) => { thing('mo_co', b, 96, { v: i, name: i ? '' : 'Cỏ mọc trong mỏ' }); thing('mo_co', [b[0] + 58, b[1] + 26], 70, { v: i + 1 }); });
        thing('mo_xe', [0, 420], 96, { v: 1, name: 'Xe quặng bỏ không' }); thing('mo_lua', 'can', 74);
        beds.slice(0, N.many(6)).forEach((b, i) => { const [x, y] = at([b[0] - 48, b[1] + 8]), [X, Y] = at([b[0] + 104, b[1] + 34]); N.actor({ name: 'Người từng đào mỏ', look: free(i, i % 3 === 2 ? 'job_quet' : 'job_cuoc'), home: [x, y], plan: { x: [{ go: [x, y] }, { do: 'work', s: 14, per: 1.7, face: 0, fx: 'dust', p: 0.3, say: ['Tưới ít thôi, rễ còn non.', 'Ba ngàn năm, giờ mới biết đất ở đây trồng được.', 'Chỗ này ngày trước là vỉa số bảy.'] }, { go: [X, Y], v: 0.7 }, { do: 'work', s: 12, per: 1.7, face: Math.PI, fx: 'dust' }] } }); });
        [[-62, 24], [70, 30], [4, 62]].forEach(([dx, dy], i) => { const [x, y] = at([MO_CHO.can[0] + dx, MO_CHO.can[1] + dy]); N.actor({ name: i === 2 ? 'Tiểu Thạch' : 'Người từng đào mỏ', scale: i === 2 ? 0.68 : 1, look: free(i + 3, 'out_peasant'), home: [x, y], plan: { x: [{ do: 'sit', s: 26, face: dx < 0 ? 0 : Math.PI, carry: i < 2 ? 'bat' : null, p: 0.6, say: ['Không ai gọi số nữa, đêm lại khó ngủ.', 'Tên ta á? Để ta nhớ lại đã.', 'Mai lên mặt đất xem trời, đi không?'] }] } }); });
        return;
    }

    /* ===== Mỏ còn hoạt động ===== */
    N.quiet();
    const V = MoKhoan.veins(), no = i => `Số ${[317, 88, 1204, 560, 731, 96, 2045, 419, 1660, 233, 904, 1377, 58, 640, 2210, 175, 812, 1499, 366, 1023, 77, 1850, 291, 508][i % 24].toLocaleString('vi-VN')}`;
    /* Đồ vật */
    V.forEach(v => {
        const p = N.prop('mo_via', v.x, v.y, 104, { v: v.id, flip: v.s > 0 }), full = p.kind;
        p.show = () => { p.kind = MoKhoan.left(v) > 0 ? full : 'mo_via_can'; return true; };
    });
    thing('mo_dong', 'dong', 112); thing('mo_can', 'can', 134, { name: 'Bàn cân' }); thing('mo_bang', 'bang', 104, { name: 'Bảng ca' }); thing('mo_kho', 'kho', 92, { name: 'Kho tang vật' }); thing('mo_vai', 'vai', 84); thing('mo_noi', 'noi', 104, { name: 'Nồi cháo' });
    MO_CHO.lua.forEach(p => thing('mo_lua', p, 70)); MO_CHO.chieu.forEach((p, i) => thing('mo_chieu', p, 104, { flat: true, v: i }));
    /* Hơi cháo bốc lên */
    { const [x, y] = at(MO_CHO.noi); N.prop('hoi', x, y + 1, 120, { draw: (g, o, now) => { for (let i = 0; i < 4; i++) { const k = (now / 2600 + i / 4) % 1; g.fillStyle = `rgba(236,232,220,${0.3 * Math.sin(k * 3.14)})`; g.beginPath(); g.ellipse(x + Math.sin(k * 5 + i * 2) * 9, y - 52 - k * 58, 9 + k * 13, 6 + k * 9, 0, 0, TAU); g.fill(); } } }); }

    /* Roi: một đường quất cong từ tay cai ngục tới người bị đánh, thoáng một phần ba giây */
    const lash = { at: -1e9 };
    N.prop('roi', cx, H.y, 0, { up: 1e5, show() { if (performance.now() - lash.at > 460) return false; this.x = lash.a.x; this.y = lash.a.y; return true; }, draw: g => {
        /* Đồng hồ cánh đồng có lúc chậm hơn đồng hồ máy, nên tính theo đúng cái đã ghi lúc ra roi */
        const k = Math.max(0, Math.min(1, (performance.now() - lash.at) / 460)), { a, b } = lash, d = b.x > a.x ? 1 : -1, x0 = a.x + d * 20, y0 = a.y - 48, reach = Math.min(1, k * 2.4), x1 = x0 + (b.x - d * 6 - x0) * reach, y1 = y0 + (b.y - 40 - y0) * reach;
        for (const [c, w] of [['rgba(20,10,6,.9)', 5], ['#b8763e', 2.6]]) { g.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 46 * (1 - k), x1, y1); g.stroke(); }
        if (reach >= 1) { SCENERY_PEN.glow(g, x1, y1, 26, '255,210,150', 0.8 * (1 - k)); for (let i = 0; i < 5; i++) { const q = i * 1.3 + 0.4, r = 8 + k * 24; g.strokeStyle = '#ffe2b4'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1 + Math.cos(q) * r * 0.5, y1 + Math.sin(q) * r * 0.5); g.lineTo(x1 + Math.cos(q) * r, y1 + Math.sin(q) * r); g.stroke(); } }
        g.globalAlpha = 1;
    } });
    const strike = (a, b) => { lash.at = performance.now(); lash.a = { x: a.x, y: a.y }; lash.b = { x: b.x, y: b.y }; a.face = b.x > a.x ? 0 : Math.PI; };

    /* Chỗ ngồi quanh hai lò than, chỗ xếp hàng điểm danh, chỗ chờ cháo và chờ cân */
    const seats = MO_CHO.lua.flatMap(([dx, dy]) => Array.from({ length: 12 }, (_, k) => { const far = k > 3, n = far ? 8 : 4, q = (k - (far ? 4 : 0)) / n * TAU + (far ? 0.4 : 0.8), p = at([dx + Math.cos(q) * (far ? 138 : 76), dy + Math.sin(q) * (far ? 74 : 40)]); return { at: p, face: Math.cos(q) > 0 ? Math.PI : 0 }; }));
    seats.sort((a, b) => (Math.floor(a.at[0]) % 7) - (Math.floor(b.at[0]) % 7));
    const snake = (x, y, d, per) => i => { const row = Math.floor(i / per), k = i % per, q = row % 2 ? per - 1 - k : k; return [...at([x + d * q * 46, y + row * 56]), row % 2 ? (d > 0 ? 0 : Math.PI) : (d > 0 ? Math.PI : 0)]; };
    const bowl = N.queue(snake(MO_CHO.noi[0] + 74, MO_CHO.noi[1] + 26, 1, 8), 2.4), scale = N.queue(snake(MO_CHO.can[0] - 86, MO_CHO.can[1] + 26, -1, 8), 2.8, a => { if (clerk) NhipSong.say(clerk, NhipSong.pick([`${a.name}, đủ.`, `${a.name}, thiếu hai lạng. Ghi vào.`, 'Đĩa cân không biết thương ai đâu. Người sau.', 'Đủ. Đứng sang bên.'])); });

    const lines = {
        dao: ['Vỉa này sắp cạn rồi.', 'Đừng dừng tay, cai ngục đang nhìn.', 'Còn bốn viên nữa là đủ khoán.', 'Nghe trong đá có tiếng nước chảy.', 'Cuốc mòn cả lưỡi mà khoán có giảm đâu.'],
        ngu: ['Hôm nay cháo có hạt gạo kìa.', 'Ăn chậm thôi, tới mai mới có nữa.', 'Phần của số 96... nó không xuống ăn được nữa rồi.'],
        que: ['Quê ta có cây cầu gỗ, mùa này nước lên ngang ván.', 'Con gái ta chắc già hơn ta rồi.', 'Hồi phi thăng cả làng ra tiễn. Giá mà họ biết.', 'Trên kia bây giờ là mùa gì nhỉ?', 'Khẽ thôi. Nhắc chuyện quê là ăn roi đấy.', 'Lão 412 bảo ngoài cửa có con sông tên Yêu Hà.'],
        thua: ['Có!', 'Có mặt.', 'Còn sống, có mặt.'], vat: ['Nặng quá, đỡ một tay!', 'Tránh đường, xe quặng!'],
        dau: ['Đừng đánh! Tôi làm, tôi làm!', 'Á! Tay tôi trượt thôi mà!', 'Xin quan, tôi đào ngay!']
    };

    /* ----- tiên nô ----- */
    const robes = ['#7d7468', '#6d6a62', '#857560', '#5f6468', '#7a6a5c'], hairs = ['#2a211b', '#1b1b22', '#c9ccd2', '#3a2c20', '#9a9ca6', '#2a211b'], skins = ['#d8a47c', '#e6bd98', '#c48f68', '#dcae88'];
    const slaves = [], digs = V.filter((v, i) => i % 3 !== 2);
    function slave(job, o = {}) {
        const i = slaves.length, body = o.body || (i % 5 < 3 ? 'm' : 'f'), bed = i % 3 === 0 ? null : MO_CHO.chieu[Math.floor(i * 2 / 3) % MO_CHO.chieu.length], lie = bed && i * 2 / 3 < MO_CHO.chieu.length ? at([bed[0] - 4, bed[1] - 12]) : null;
        const seat = seats[i % seats.length], slot = at([-225 + (i % 7) * 75, 700 + Math.floor(i / 7) * 66]);
        const look = L(o.sprite || 'job_mo', body, robes[i % 5], hairs[i % 6], '#4a433c', '#5a4a3a', { skin: skins[i % 4] });
        const a = N.actor({
            name: no(i), look, chain: 1, job: o.job, pace: 0.82 + N.rand() * 0.22, scale: o.scale || 1, home: job[0]?.go || seat.at, tick: o.tick,
            when: h => { const c = moCa(h).id; return c === 'dem' ? (lie ? 'ngu' : 'lam') : c === 'sang' || c === 'chieu' ? 'lam' : o.cook && c === 'chao' ? 'lam' : c; },
            plan: {
                lam: job,
                diem: [{ go: slot }, { do: 'idle', s: 9, face: DOWN, p: 0.35, say: lines.thua }, { do: 'idle', s: 9, face: DOWN }],
                chao: [{ q: bowl }, { go: seat.at, carry: 'bat', v: 0.8 }, { do: 'sit', s: 40, face: seat.face, carry: 'bat', p: 0.7, say: lines.ngu }, { do: 'sit', s: 30, face: seat.face }],
                nop: [{ q: scale, carry: 'sot' }, { go: seat.at, v: 0.7 }, { do: 'sit', s: 45, face: seat.face, p: 0.5, say: ['Đủ rồi. Hôm nay đủ rồi.', 'Thiếu hai lạng cũng ghi. Hai lạng!'] }],
                nghi: [{ go: seat.at, v: 0.7 }, { do: 'sit', s: 11, face: seat.face, p: 0.55, say: lines.que }],
                ngu: [{ go: lie || seat.at, v: 0.7 }, { do: 'lie', s: 90 }]
            }
        });
        slaves.push(a); return a;
    }
    /* Vài vỉa giàu có hai người cùng cuốc; vỉa thứ ba nào cũng chừa trống cho người chơi */
    [...digs.map(v => [v, 60, -8]), ...digs.filter((v, i) => i % 2).map(v => [v, 74, 34])].slice(0, N.many(11)).forEach(([v, dx, dy], i) => { const x = v.x - v.s * dx, y = v.y + dy; slave([{ go: [x, y], v: 0.8 }, { do: 'work', s: 16, per: 1.25 + (i % 4) * 0.12, face: v.s < 0 ? Math.PI : 0, fx: 'spark', p: 0.35, say: lines.dao }, { do: 'idle', s: 1.6, face: v.s < 0 ? Math.PI : 0 }], { job: 'dao' }); });
    /* Cõng sọt: từ vỉa về đống quặng cạnh bàn cân rồi quay lại */
    const heap = at([MO_CHO.dong[0] + 10, MO_CHO.dong[1] + 34]);
    for (let i = 0; i < N.many(3) && V.length; i++) { const pickVein = () => { const v = V[Math.floor(Math.random() * V.length)]; return [v.x - v.s * 100, v.y + 26]; }; slave([{ go: pickVein, v: 0.95 }, { do: 'bow', s: 2.2 }, { go: () => jit(heap, 40), carry: 'sot', v: 0.62, p: 0.3, say: lines.vat[0] }, { do: 'work', s: 2, per: 1, face: UP, fx: 'dust' }], { sprite: 'out_peasant', job: 'sot' }); }
    /* Gánh nước cho người đào uống */
    { const vat = at([MO_CHO.vai[0] + 10, MO_CHO.vai[1] + 30]); slave([{ go: vat }, { do: 'bow', s: 2.4, carry: 'ganhnuoc' }, { go: at([-640, 860]), carry: 'ganhnuoc', v: 0.7 }, { do: 'idle', s: 4, carry: 'ganhnuoc', p: 0.6, say: ['Mỗi người một ngụm thôi.', 'Uống đi, nước ngầm đấy, đừng nói ai.'] }, { go: at([-110, 700]), carry: 'ganhnuoc', v: 0.7 }, { go: at([640, 700]), carry: 'ganhnuoc', v: 0.7 }, { do: 'idle', s: 4, carry: 'ganhnuoc' }, { go: at([110, 590]), v: 0.9 }], { sprite: 'out_peasant', body: 'f', job: 'nuoc' }); }
    /* Nấu cháo: trưa thì múc phát */
    { const spot = at([MO_CHO.noi[0] + 4, MO_CHO.noi[1] - 26]); slave([{ go: spot }, { do: 'raise', s: 5, face: DOWN, p: 0.4, say: ['Một muôi. Không xin thêm.', 'Hôm nay nhiều nước hơn gạo.', 'Để dành cho mấy đứa ca đêm nữa.'] }, { do: 'idle', s: 2.4, face: DOWN }], { sprite: 'out_peasant', body: 'f', job: 'nau', cook: 1 }); }
    /* Nhặt quặng vụn quanh đống */
    { const p = at([MO_CHO.dong[0] + 78, MO_CHO.dong[1] + 14]); slave([{ go: p }, { do: 'bow', s: 6, face: Math.PI }, { do: 'sit', s: 8, face: Math.PI, p: 0.3, say: 'Viên này chỉ có vỏ, bỏ sang bên.' }], { sprite: 'out_peasant', job: 'nhat', scale: 0.8 }); }

    /* ----- xe quặng: hai người đẩy, tới cuối ray thì vòng ra sau xe đẩy ngược lại ----- */
    const wagon = { y: at([0, 300])[1], full: true, hold: 0, dir: 1 }, [, yTop] = at([0, MO_CHO.xe[0]]), [, yBot] = at([0, MO_CHO.xe[1]]), gapX = 24, gapY = 34;
    const push = (dir, end) => [{ go: [cx - gapX, wagon.y - dir * gapY] }, { fn: () => { wagon.hold = dir; } }, { go: [cx - gapX, end - dir * gapY], v: dir > 0 ? 0.62 : 0.85, say: lines.vat[1], p: 0.4 }, { fn: () => { wagon.hold = 0; } }];
    const round = (y, dir) => [{ go: [cx - 82, y - dir * gapY] }, { do: 'work', s: 3, fix: 1, per: 1.1, face: 0, fx: 'dust', fn: () => { wagon.full = dir < 0; } }, { go: [cx - 82, y + dir * gapY] }];
    const lead = slave([{ go: at([-82, 300]) }], { sprite: 'out_peasant', body: 'm', job: 'xe' });
    lead.plan.lam = () => { wagon.hold = 0; return wagon.y < (yTop + yBot) / 2 ? [...push(1, yBot), ...round(yBot, 1)] : [...push(-1, yTop), ...round(yTop, -1)]; };
    /* Nhịp đầu: bỏ chỗ đứng ngẫu nhiên lúc dựng, bắt đầu từ sau lưng xe */
    lead.tick = a => { if (!a.ready) { a.ready = 1; a.x = cx - gapX; a.y = wagon.y - gapY; a.key = null; } if (a.key !== 'lam') wagon.hold = 0; if (wagon.hold && a.moving) wagon.y = a.y + wagon.hold * gapY; };
    const mate = slave([{ do: 'idle', s: 99 }], { sprite: 'out_peasant', body: 'm', job: 'xe' });
    mate.tick = a => { if (a.key !== 'lam' || lead.key !== 'lam') return; a.x = cx * 2 - lead.x; a.y = lead.y; a.face = Math.PI - lead.face; a.pose = lead.moving ? 'walk' : lead.pose; a.per = lead.per; a.left = 9; };
    const car = N.prop('mo_xe_day', cx, wagon.y, 92, { v: 1 }); car.show = () => { car.y = wagon.y; car.kind = wagon.full ? 'mo_xe_day' : 'mo_xe'; return true; };

    /* ----- Sổ Quan ----- */
    const clerkAt = at([MO_CHO.can[0] - 14, MO_CHO.can[1] - 30]);
    const clerk = N.actor({ name: 'Sổ Quan', soquan: 1, ring: 10, look: L('out_court', 'm', '#2f3b5a', '#1b1b22', '#d8a93e', '#7a2a34'), home: clerkAt, when: h => (N.within(h, 7, 21) ? 'ngoi' : N.within(h, 5, 7) ? 'diem' : 'nghi'), plan: {
        ngoi: [{ go: clerkAt }, { do: 'raise', s: 6, face: DOWN, carry: 'sach' }, { do: 'idle', s: 5, face: DOWN, carry: 'sach', p: 0.35, say: ['Tháng này bớt chín cái tên. Đỡ tốn mực.', 'Quặng là quặng, người là số. Đừng lẫn.', 'Chỉ tiêu Thiên Đình giao, ta đâu có đặt ra.'] }],
        diem: [{ go: at([64, 930]) }, { do: 'idle', s: 7, face: UP, carry: 'sach', p: 0.4, say: ['Vắng ba. Gạch.', 'Số 1.204 đâu? À, đây.'] }],
        nghi: [{ go: at(MO_CHO.bac) }, { do: 'hide', s: 200 }]
    } });

    /* ----- cai ngục: đi soi, thấy ai chậm thì quất một roi ----- */
    for (let i = 0; i < 2; i++) {
        const beat = [[-600, 700], [-600, 1000], [-150, 860], [600, 700], [600, 1000], [150, 860]], mine = beat.slice(i * 3, i * 3 + 3).map(at);
        const watch = a => {
            const n = a.rounds = (a.rounds || 0) + 1, p = mine[n % 3], out = [{ go: p, v: 0.8 }, { do: 'idle', s: 3.5, face: p[0] < cx ? Math.PI : 0, p: 0.5, say: ['Tay đâu? Cho thấy tay!', 'Đào! Chết rồi hẵng nghỉ.', 'Khoán không đợi ai đâu.', 'Số nào vừa ho đấy?'] }];
            /* Cứ ba chặng soi thì có một roi */
            const v = n % 3 === 0 ? NhipSong.pick(slaves.filter(q => q.job === 'dao' && q.key === 'lam' && !q.moving && (q.x < cx) === (mine[0][0] < cx))) : null;
            if (!v) return out;
            const d = v.x < cx ? 1 : -1;
            return [...out, { go: [v.x + d * 88, v.y + 8], v: 1.2 }, { do: 'idle', s: 1.1, fix: 1, face: d > 0 ? Math.PI : 0, p: 1, say: [`${v.name}, tay chậm quá!`, 'Ngủ đứng à?'] }, { fn: q => { if (v.key !== 'lam' || Math.hypot(v.x - q.x, v.y - q.y) > 130) return; strike(q, v); v.pose = 'hit'; v.fx = null; v.left = 1.5; setTimeout(() => NhipSong.say(v, NhipSong.pick(lines.dau), true), 420); }, do: 'work', s: 1.2, fix: 1, per: 1.2, face: d > 0 ? Math.PI : 0 }, { do: 'idle', s: 1.4 }];
        };
        N.actor({ name: i ? 'Cai Ngục' : 'Đội trưởng Cai Ngục', look: L('foe_nguc_tot', 'm', '#4a3a30'), scale: 1.06, home: mine[0], when: h => (moCa(h).id === 'diem' && !i ? 'diem' : 'soi'), plan: { soi: watch, diem: [{ go: at([-8, 930]) }, { do: 'idle', s: 5, face: UP, p: 0.9, say: () => `${NhipSong.pick(slaves).name}!` }, { do: 'idle', s: 3, face: UP, p: 0.4, say: ['Thưa to lên!', 'Điếc à? Gọi số nào thưa số ấy!'] }] } });
    }
    /* Cai ngục tới tận chỗ người chơi khi thiếu khoán */
    N.actor({ name: 'Cai Ngục', look: L('foe_nguc_tot', 'm', '#4a3a30'), scale: 1.06, home: at(MO_CHO.bac), when: () => (MoKhoan.run.whip && Date.now() - MoKhoan.run.whip.at < 9000 ? 'danh' : 'nghi'), plan: {
        nghi: [{ do: 'hide', s: 60 }],
        danh: a => {
            const p = ActionField.player, d = N.free(p.x + 230, p.y + 10) ? 1 : -1; a.x = p.x + d * 230; a.y = p.y + 10; a.path = null;
            return [{ go: () => [p.x + d * 88, p.y + 6], v: 2.6, p: 1, say: 'Thiếu khoán! Đứng im đó!' }, { fn: q => { const m = ActionField.player; strike(q, m); setTimeout(() => MoKhoan.lash(), 200); }, do: 'work', s: 1.2, fix: 1, per: 1.2 }, { do: 'idle', s: 1.6, p: 1, say: 'Ca sau còn thiếu thì đừng trách.' }, { go: [a.x, a.y], v: 1.4 }, { do: 'hide', s: 60 }];
        }
    } });

    /* ----- giám binh: gác cửa hai phiên ngày đêm, một toán tuần quanh sảnh ----- */
    const guard = (o = {}) => L('foe_thien_binh', 'm', o.robe || '#5a80b8');
    for (const [shift, a0, b0] of [['ngay', 5, 19], ['dem', 19, 5]]) MO_CHO.gac.forEach((p, i) => {
        const post = at(p), north = at([MO_CHO.bac[0] + (i ? 30 : -30), MO_CHO.bac[1]]), meet = at([p[0], p[1] - 62]);
        N.actor({ name: 'Giám Binh gác cửa', ring: 9, look: guard({ robe: shift === 'dem' ? '#4a5a94' : '#5a80b8' }), home: post, when: h => (N.within(h, a0, b0) ? 'gac' : 'nghi'), plan: {
            gac: a => a.fresh ? [{ go: meet, v: 1.4 }, { do: 'raise', s: 1.8, fix: 1, face: DOWN, p: i ? 0 : 1, say: 'Phiên mới nhận cửa.' }, { do: 'idle', s: 2.4, fix: 1, face: DOWN }, { go: post }, { do: 'idle', s: 40, face: DOWN }] : [{ go: post }, { do: 'idle', s: 24, face: DOWN }, { do: 'idle', s: 4, face: i ? Math.PI : 0, p: 0.5, say: ['Hôm nay không ai được ra.', 'Có tiếng gõ ở vách kia. Kệ nó.', 'Đứng thẳng lên, Đốc Công sắp xuống.'] }],
            nghi: a => a.fresh ? [{ do: 'idle', s: 16, fix: 1, face: UP }, { do: 'raise', s: 1.8, fix: 1, face: UP, p: i ? 0 : 1, say: 'Đủ đầu người. Giao cửa.' }, { go: north }, { do: 'hide', s: 200 }] : [{ go: north }, { do: 'hide', s: 200 }]
        } });
    });
    const loop = [[-150, 560], [-150, 1080], [150, 1080], [150, 560], [40, 60], [40, -160]].map(at);
    const chief = N.actor({ name: 'Giám Binh tuần', ring: 10, lead: 1, look: guard(), home: loop[0], when: h => (N.within(h, 5, 19) ? 'ngay' : 'dem'), plan: Object.fromEntries(['ngay', 'dem'].map(k => [k, loop.flatMap((p, i) => [{ go: p, carry: k === 'dem' ? 'den' : null }, ...(i % 2 ? [{ do: 'idle', s: 2.6, carry: k === 'dem' ? 'den' : null, p: 0.4, say: ['Vách đông yên.', 'Đếm lại đầu người!', 'Cấm nói chuyện!'] }] : [])])])) });
    for (let i = 1; i <= N.many(2); i++) N.actor({ name: 'Giám Binh tuần', ring: 9, follow: chief, gap: i * 54, look: guard() });
});

/* ---------- móc vào cánh đồng ---------- */
(() => {
    const step = ActionField.playerStep, cand = ActionField.candidates, use = ActionField.useTarget;
    ActionField.playerStep = function (now, dt) { step.call(this, now, dt); MoKhoan.step(this, now); };
    ActionField.candidates = function () { const out = cand.call(this); try { MoKhoan.candidates(out); } catch (err) { console.warn(err); } return out; };
    /* Chạm vào vỉa quặng, bàn cân ở xa thì đi tới rồi làm luôn */
    ActionField.useTarget = function (t) { use.call(this, t); if (t.mo && sceneState.tx != null) this.arrive = { x: t.x, y: t.y, run: t.run }; };
    setInterval(MoKhoan.beat, 1000);

    /* Lò than, nồi cháo, bàn cân soi sáng sảnh mỏ qua lớp tối của hầm */
    const dark = terrainDrawLight;
    terrainDrawLight = function (F, g, dpr, s) {
        const D = state.location === MO.loc && !OpenWorld.pocket && !sceneState.room && moHall() ? sceneState.terrain.dungeon : null, n = D?.lanterns.length;
        if (D) { const lit = moSong() ? [...MO_CHO.lua, MO_CHO.noi, MO_CHO.can, MO_CHO.gac[0]] : [MO_CHO.can, MO_CHO.lua[0]]; lit.forEach(p => { const [x, y] = moAt(p); D.lanterns.push({ x, y }); }); if (moSong()) MoKhoan.veins().forEach(v => { if (v.id % 2 && MoKhoan.left(v) > 0) D.lanterns.push({ x: v.x, y: v.y }); }); }
        try { return dark(F, g, dpr, s); } finally { if (D) D.lanterns.length = n; }
    };
})();
if (typeof window !== 'undefined') Object.assign(window, { MoKhoan, MO, MO_LICH });
