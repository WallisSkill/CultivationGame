/* ===========================================================
   QUÁN XÁ — mỗi việc ở thành trấn, tông môn là một chỗ có thật: cửa hàng có kệ có quầy, lò rèn đỏ lửa, tiêu cục treo cờ,
   tàng thư đầy sách, lôi đài, kim bảng, trại thợ săn... thay cho bệ đá khắc chữ. Bấm vào vẫn mở đúng việc cũ.
   - QX: icon hoặc nhãn của điểm bấm (sceneSpots) -> kiểu quán. big: nhà lớn dựng dọc phố; small: vật nhỏ ở vòng trong.
   - arrange(): xếp chỗ cố định theo kiểu, không theo số điểm, nên thêm bớt một việc thì nhà khác không chạy chỗ.
   - Nhà có vật chắn (kind 'block') đưa vào sceneDecor; nhà, cây của bố cục đè lên thì dọn đi.
   - Người coi việc: maker của NhipSong, đứng sau quầy hoặc làm ngay trước nhà, có giờ mở cửa.
=========================================================== */
const QX = {
    hang: { big: 1, w: 226, ten: 'Vạn Bảo Lâu', den: 1, quay: 'qxq_hang' },
    ren: { big: 2, w: 216, ten: 'Lò Rèn', quay: 'nsde', quayW: 58, quayX: -46 },
    dinh: { big: 3, w: 232, den: 1, quay: 'nssach', quayW: 92 },
    tieu: { big: 4, w: 210, ten: 'Hộ Pháp Tiêu Cục', den: 1 },
    sach: { big: 5, w: 214, ten: 'Truyền Thừa Các', den: 1, quay: 'nssach', quayW: 84 },
    dau: { big: 6, w: 236, ten: 'Luận Võ Đài' },
    den: { big: 7, w: 196, ten: 'Chợ Đen', den: 1, quay: 'qxq_den' },
    tinh: { big: 8, w: 178, ten: 'Tĩnh Thất', den: 1 },
    khoa: { big: 9, w: 190, ten: 'Chưa mở cửa' },
    bang: { small: 1, w: 142 },
    yet: { small: 2, w: 124 },
    san: { small: 3, w: 150 },
    dan: { small: 4, w: 132 },
    yeu: { small: 5, w: 136 },
    an: { small: 6, w: 112 },
    nhap: { small: 7, w: 112 },
    pvp: { small: 8, w: 124 },
    set: { small: 9, w: 70 },
    sua: { small: 10, w: 104 },
    viec: { small: 11, w: 104 }
};
/* Nhận kiểu quán theo điểm bấm; không nhận ra thì trả null và vẽ như cũ */
function qxKind(spot) {
    const s = spot.label || '', i = spot.icon;
    if (spot.npc || spot.hidden || spot.anchor || spot.seatOf || spot.bare) return null;
    if (spot.id === 'teleport_platform') return 'tran';
    if (spot.id === 'exit') return 'bien';
    if (spot.id === 'way') return 'bia';
    if (i === '🪑' || i === '👑') return 'ghe';
    if (/^Qua cổng/.test(s)) return 'cong';
    if (/^Đường dài/.test(s)) return 'ai';
    if (i === '🏆') return 'bang';
    if (i === '🗡️' && /quái/.test(s)) return 'san';
    if (i === '🧭') return 'dan';
    if (i === '🏪') return 'hang';
    if (i === '🔒') return 'khoa';
    if (/^Bảng treo thưởng/.test(s)) return 'yet';
    if (i === '🏛️') return 'dinh';
    if (i === '🕯️' && /Chợ Đen/.test(s)) return 'den';
    if (/^Thuê hộ pháp/.test(s)) return 'tieu';
    if (/^(Nhập |Làm khách khanh)/.test(s)) return 'nhap';
    if (/^Truyền thừa/.test(s)) return 'sach';
    if (/^Chuyển /.test(s)) return 'an';
    if (/Đấu trường|tìm đối thủ/.test(s)) return 'dau';
    if (i === '📊') return 'pvp';
    if (i === '🐉') return 'yeu';
    if (i === '⚡') return 'set';
    if (/^Dựng lại/.test(s)) return 'sua';
    if (i === '🧘' && spot.id === 'meditate') return 'tinh';
    if (i === '🔨') return 'ren';
    if (i === '❗') return 'viec';
    return i && spot.action && !spot.vein && spot.id !== 'phu' && spot.board ? 'yet' : null;
}

(() => {
    const INK = SCENERY_INK, TAU = Math.PI * 2, P = sceneryPoly, { line: L, roof, post, lattice, steps, glow, rock } = SCENERY_PEN;
    const R = (g, x, y, w, h, c, lw = 0.9) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
    const E = (g, x, y, a, b, c, lw = 0.8) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
    const T = (g, t, x, y, s, c) => { g.fillStyle = c; g.font = `bold ${s}px 'Noto Serif TC','Noto Serif SC','SimSun',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
    const lin = (g, x0, y0, x1, y1, ...c) => { const d = g.createLinearGradient(x0, y0, x1, y1); c.forEach((q, i) => d.addColorStop(i / (c.length - 1), q)); return d; };
    const lamp = (g, x, y, s = 1, c = '#d2402c', v = '255,186,92') => { glow(g, x, y, 11 * s, v, 0.6); L(g, [[x, y - 6 * s], [x, y - 3.4 * s]], INK, 0.8); E(g, x, y, 2.9 * s, 3.6 * s, c, 0.7); g.fillStyle = 'rgba(255,240,190,.8)'; g.fillRect(x - 0.8 * s, y - 2.2 * s, 1.6 * s, 4.2 * s); L(g, [[x, y + 3.6 * s], [x, y + 6 * s]], '#e2bd62', 0.9); };
    /* Cờ hiệu bằng vải treo trước nhà */
    const co = (g, x, y, h, c, t, ink = '#fff0c8') => { L(g, [[x - 5.4, y], [x + 5.4, y]], INK, 2); L(g, [[x - 5.4, y], [x + 5.4, y]], '#a87c4a', 1.1); P(g, [[x - 4.6, y + 0.8], [x + 4.6, y + 0.8], [x + 4.6, y + h - 3], [x, y + h], [x - 4.6, y + h - 3]], lin(g, x - 5, 0, x + 5, 0, c[1], c[0], c[1]), 0.8); T(g, t, x, y + h * 0.46, 7, ink); };
    const jar = (g, x, y, s, c) => { E(g, x, y - s * 0.55, s * 0.5, s * 0.55, c, 0.6); R(g, x - s * 0.2, y - s * 1.24, s * 0.4, s * 0.24, '#e8dcc0', 0.5); g.fillStyle = 'rgba(255,255,240,.45)'; g.fillRect(x - s * 0.3, y - s * 0.8, s * 0.14, s * 0.4); };
    const shelf = (g, x, y, w) => { R(g, x, y, w, 1.6, '#8a5832', 0.6); g.fillStyle = 'rgba(255,226,170,.35)'; g.fillRect(x, y, w, 0.5); };

    /* Nhà mở mặt tiền: nền đá, vách trong sáng đèn, cột, xà vẽ hoa, tầng lầu cửa giấy, mái ngói */
    function nha(g, r, o) {
        P(g, [[-47, 0], [-45, -7], [45, -7], [47, 0]], '#a79c86', 1.2);
        for (let i = 0; i < 12; i++) L(g, [[-43 + i * 7.8, -6.6], [-44 + i * 8, -0.4]], 'rgba(50,42,32,.4)', 0.45);
        R(g, -46, -8.8, 92, 2.4, '#d6cbb0', 0.7);
        R(g, -40, -46, 80, 37.4, lin(g, 0, -46, 0, -9, o.vach?.[0] || '#4a2c1c', o.vach?.[1] || '#7a4a2a'), 1);
        g.save(); g.beginPath(); g.rect(-39.5, -45.5, 79, 36.6); g.clip();
        for (let i = 0; i < 14; i++) L(g, [[-39 + i * 6, -46], [-39 + i * 6, -9]], 'rgba(20,8,4,.28)', 0.5);
        P(g, [[-40, -8.6], [40, -8.6], [32, -15], [-32, -15]], '#6b4526', 0); for (let i = -5; i < 6; i++) L(g, [[i * 8, -8.6], [i * 6.4, -15]], 'rgba(30,14,6,.45)', 0.5);
        glow(g, 0, -28, 44, o.den || '255,196,112', 0.42);
        o.trong(g, r);
        g.fillStyle = lin(g, 0, -46, 0, -34, 'rgba(10,4,2,.62)', 'rgba(10,4,2,0)'); g.fillRect(-40, -46, 80, 12);
        g.restore();
        for (const x of [-40, 40]) post(g, x, -8.8, 3.4, 38, o.cot || '#8e3a2c');
        R(g, -43, -48.6, 86, 4.6, o.xa || '#7e4a2c', 0.9);
        for (let i = 0; i < 21; i++) { g.fillStyle = [['#c69a48', '#4f7a6a'], ['#c69a48', '#a2503a']][o.hoa || 0][i % 2]; g.fillRect(-41.6 + i * 4, -47.6, 2.4, 2.6); }
        if (o.lau) {
            roof(g, 45, -46, 17, 34, o.ngoi[0], o.ngoi[1]);
            R(g, -31, -72, 62, 11.6, '#5a3322', 0.9); for (let i = 0; i < 6; i++) lattice(g, -29.6 + i * 10, -71, 9, 9.8, i % 3 !== 1);
            R(g, -34, -62.6, 68, 2, '#a2703c', 0.7); for (let i = 0; i < 12; i++) R(g, -33 + i * 5.8, -66.4, 1.1, 4, '#a2703c', 0.4); R(g, -34, -67.2, 68, 1.3, '#b9824a', 0.6);
            roof(g, 37, -71, 23, 20, o.ngoi[0], o.ngoi[1]);
        } else roof(g, 45, -46, 29, 25, o.ngoi[0], o.ngoi[1]);
        for (const s of [-1, 1]) lamp(g, s * 33, -38, 1, o.long || '#d2402c', o.den);
        if (o.co) co(g, -44.2, -43, 27, o.co[0], o.co[1]);
        steps(g, 0, 1, 26, 3, 8.6);
    }

    /* ---------- hàng bày trong nhà ---------- */
    const trongHang = (g, r) => {
        for (const y of [-19, -29, -39]) shelf(g, -36, y, 72);
        const C = ['#4f8f9c', '#b8493a', '#7a9a4a', '#c98a3c', '#8a6ab0', '#e8dcc0'];
        [-19, -29, -39].forEach((y, k) => { for (let i = 0; i < 11; i++) { const x = -33 + i * 6.6, q = (i * 3 + k * 5) % 5; if (q === 0) jar(g, x, y, 6, C[(i + k) % 6]); else if (q === 1) { R(g, x - 2.6, y - 5, 5.2, 5, C[(i + 2) % 6], 0.6); L(g, [[x, y - 5], [x, y]], '#f0d48a', 0.7); } else if (q === 2) { glow(g, x, y - 3, 6, '190,236,255', 0.8); E(g, x, y - 3, 2.3, 2.3, '#dff6ff', 0.5); } else if (q === 3) { for (let n = 0; n < 3; n++) E(g, x - 2 + n * 2, y - 1.6 - (n % 2) * 2, 1.7, 1.6, C[(n + i) % 5], 0.45); } else { P(g, [[x - 2.6, y], [x - 1.6, y - 6.6], [x + 1.6, y - 6.6], [x + 2.6, y]], '#caa04a', 0.6); E(g, x, y - 7.4, 1.1, 1.1, '#f6e2a0', 0.4); } } }); void r;
    };
    const trongVuKhi = g => {
        R(g, -13, -42, 26, 26, '#7a2a22', 0.9); R(g, -11.4, -40.4, 22.8, 22.8, '#a83a2c', 0.4); T(g, '鏢', 0, -29, 17, '#f4d68a');
        for (const s of [-1, 1]) {
            L(g, [[s * 17, -34], [s * 37, -34]], INK, 2.2); L(g, [[s * 17, -34], [s * 37, -34]], '#8a5832', 1.3); L(g, [[s * 17, -16], [s * 37, -16]], INK, 2.2); L(g, [[s * 17, -16], [s * 37, -16]], '#8a5832', 1.3);
            for (let i = 0; i < 4; i++) { const x = s * (19 + i * 5.4); L(g, [[x, -11], [x, -38]], INK, 1.9); L(g, [[x, -11], [x, -38]], i % 2 ? '#7a4c2c' : '#a87c4a', 1); if (i % 2) P(g, [[x - 1.6, -37], [x, -44], [x + 1.6, -37]], '#d6dee6', 0.6); else { P(g, [[x, -43], [x + 5 * s, -41], [x + 4 * s, -35], [x, -36]], '#c2ccd6', 0.6); } g.fillStyle = '#c93a2a'; g.fillRect(x - 0.9, -36.6, 1.8, 2.4); }
        }
    };
    const trongSach = g => {
        for (const s of [-1, 1]) { const x0 = s < 0 ? -37 : 13; R(g, x0, -43, 24, 33, '#5e3820', 0.9); for (let k = 0; k < 4; k++) { const y = -36 + k * 8; g.fillStyle = 'rgba(16,6,2,.5)'; g.fillRect(x0 + 1.2, y - 6, 21.6, 6); for (let i = 0; i < 7; i++) { const x = x0 + 2.4 + i * 3; if ((i + k * 2 + (s > 0)) % 4 === 0) { E(g, x + 1, y - 1.6, 1.4, 1.4, '#efe2bc', 0.45); E(g, x + 1, y - 4.2, 1.4, 1.4, '#e0cf9e', 0.45); } else R(g, x, y - 5.4 + (i % 3) * 0.6, 2.5, 5.4 - (i % 3) * 0.6, ['#4a6a8a', '#a2503a', '#7a8a4a', '#c8a858', '#6a4a7a'][(i + k) % 5], 0.4); } shelf(g, x0 + 0.6, y, 22.8); } }
        R(g, -7, -43, 14, 25, '#f4ecd4', 0.8); R(g, -8, -44, 16, 1.8, '#7a4c2c', 0.6); R(g, -8, -18.6, 16, 1.8, '#7a4c2c', 0.6); T(g, '道', 0, -31, 11, '#2a2024');
    };
    const trongLo = g => {
        /* Lò xây gạch giữa nhà, miệng lò đỏ rực */
        P(g, [[-14, -9], [-12, -34], [12, -34], [14, -9]], '#8a5c4c', 1); for (let k = 0; k < 6; k++) for (let i = -3; i < 4; i++) { g.fillStyle = `rgba(40,16,10,${0.1 + ((i + k * 3 + 30) % 4) * 0.07})`; g.fillRect(i * 4 + (k % 2) * 2, -33 + k * 4.2, 3.6, 3.6); }
        g.beginPath(); g.moveTo(-8, -9); g.lineTo(-8, -17); g.arc(0, -17, 8, Math.PI, 0); g.lineTo(8, -9); g.closePath(); const d = g.createRadialGradient(0, -12, 1, 0, -14, 13); d.addColorStop(0, '#fffad0'); d.addColorStop(0.45, '#ff9a34'); d.addColorStop(1, '#7a1e0c'); g.fillStyle = d; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); glow(g, 0, -14, 34, '255,140,50', 0.75);
        for (const s of [-1, 1]) { L(g, [[s * 18, -36], [s * 37, -36]], INK, 1.8); L(g, [[s * 18, -36], [s * 37, -36]], '#6a6f78', 1); for (let i = 0; i < 4; i++) { const x = s * (20.5 + i * 4.6); if (s < 0) { P(g, [[x - 1.2, -34], [x + 1.2, -34], [x + 0.7, -20], [x, -18], [x - 0.7, -20]], '#cfd8e0', 0.6); R(g, x - 1.8, -35.6, 3.6, 1.6, '#c69a48', 0.4); } else { L(g, [[x, -36], [x, -25]], '#7a4c2c', 1.3); R(g, x - 2.2, -26, 4.4, 3.4, '#5c636e', 0.6); } } }
        R(g, 20, -15, 15, 6.4, '#6b4526', 0.8); E(g, 27.5, -15, 6.6, 1.8, '#7cc4dc', 0.6); E(g, -28, -11, 6, 2.6, '#2a2422', 0.6); for (let i = 0; i < 5; i++) E(g, -31 + i * 1.7, -12.4 - (i % 2), 1.5, 1.3, i % 2 ? '#3a3434' : '#ff7a2e', 0.3);
    };
    const trongDinh = g => {
        R(g, -20, -43, 40, 29, lin(g, 0, -43, 0, -14, '#27487e', '#6f9ac8'), 0.9); E(g, 0, -32, 6.4, 6.4, '#e8b04a', 0.7); glow(g, 0, -32, 15, '255,220,140', 0.7); for (const [x, y, s] of [[-13, -22, 1], [12, -24, 1.1], [-2, -18, 1.2], [14, -37, 0.7], [-14, -38, 0.7]]) for (const [i, a] of [[-3, 2.2], [0, 3], [3.4, 2]]) E(g, x + i * s, y, a * s, 1.7 * s, '#eef4f8', 0.35);
        for (const s of [-1, 1]) { R(g, s * 30 - 7, -42, 14, 30, '#8a3524', 0.8); T(g, s < 0 ? '奉' : '令', s * 30, -34, 7.4, '#f0cf7c'); for (let i = 0; i < 4; i++) { L(g, [[s * 30 - 4.6 + i * 3, -14], [s * 30 - 4.6 + i * 3, -25]], INK, 1.7); L(g, [[s * 30 - 4.6 + i * 3, -14], [s * 30 - 4.6 + i * 3, -25]], '#e2bd62', 0.9); } }
    };
    const trongDen = g => {
        for (let i = 0; i < 9; i++) { const x = -40 + i * 10; P(g, [[x - 5, -46], [x + 5, -46], [x + 4, -30 - (i % 2) * 5], [x, -27 - (i % 2) * 5], [x - 4, -30 - (i % 2) * 5]], lin(g, x - 5, 0, x + 5, 0, '#2e1c46', '#5a3a80', '#2a1840'), 0.5); }
        shelf(g, -34, -18, 68); for (let i = 0; i < 9; i++) { const x = -30 + i * 7.6; if (i % 3 === 0) { E(g, x, -21.6, 2.8, 2.9, '#e2dac2', 0.6); for (const s of [-1, 1]) E(g, x + s, -21.6, 0.7, 0.9, '#1a1210', 0); } else if (i % 3 === 1) { glow(g, x, -23, 8, '150,255,200', 0.75); R(g, x - 1, -22, 2, 4, '#e6e0cc', 0.4); E(g, x, -23.6, 0.9, 1.6, '#d8ffe8', 0); } else jar(g, x, -18, 6, ['#6a3a7a', '#3a6a5a'][i % 2]); }
    };
    const trongTinh = g => { for (let i = 0; i < 2; i++) R(g, i ? 12 : -30, -42, 18, 26, '#f1e8cf', 0.7); T(g, '靜', -21, -30, 11, '#33262a'); T(g, '心', 21, -30, 11, '#33262a'); E(g, 0, -11.6, 12, 3.2, '#b98a4a', 0.8); E(g, 0, -12.8, 10, 2.6, '#d9b06a', 0.5); R(g, 27, -15, 5, 5, '#8c7a5a', 0.6); L(g, [[29.5, -15], [29.5, -20]], '#b84a34', 0.7); };

    const NGOI = { hang: ['#a4553a', '#5e2a1c'], ren: ['#5e564e', '#332d2a'], tieu: ['#54657a', '#2c3848'], sach: ['#5f7a4e', '#3b4c34'], den: ['#4a3a62', '#261c38'], tinh: ['#8a7a52', '#564a30'], khoa: ['#6a6660', '#3c3936'], tien: ['#3f6ab0', '#22427c'], yeu: ['#7a8440', '#464e22'], am: ['#4c5f68', '#26343c'] };
    Object.assign(SCENERY_PAINT, {
        qx_hang: { ratio: 1.02, draw(g, r) { nha(g, r, { lau: 1, ngoi: NGOI.hang, trong: trongHang, co: [['#c23a2c', '#8a2418'], '寶'], hoa: 0 }); } },
        qx_tieu: { ratio: 0.8, draw(g, r) { nha(g, r, { ngoi: NGOI.tieu, trong: trongVuKhi, co: [['#2f4f7a', '#1c3254'], '鏢'], hoa: 1, cot: '#5a3a2a' }); } },
        qx_sach: { ratio: 1.02, draw(g, r) { nha(g, r, { lau: 1, ngoi: NGOI.sach, trong: trongSach, co: [['#3e6a52', '#234434'], '傳'], den: '255,214,140' }); } },
        qx_den: { ratio: 0.8, draw(g, r) { nha(g, r, { ngoi: NGOI.den, trong: trongDen, vach: ['#170e22', '#2c1c40'], den: '170,130,255', long: '#7a4ae0', cot: '#3a2a4a', xa: '#2c2038', co: [['#3a2458', '#1c1030'], '夜', '#d8c4ff'] }); } },
        qx_tinh: { ratio: 0.8, draw(g, r) { nha(g, r, { ngoi: NGOI.tinh, trong: trongTinh, vach: ['#5c4630', '#9a7a4e'], cot: '#7a5a34', xa: '#8a6a3e', hoa: 0, long: '#e8dcc0' }); } },
        qx_dinh_tien: { ratio: 1.02, draw(g, r) { nha(g, r, { lau: 1, ngoi: NGOI.tien, trong: trongDinh, cot: '#b83a2a', hoa: 0, co: [['#e2b452', '#a87824'], '令', '#5a1c10'] }); } },
        qx_dinh_yeu: { ratio: 1.02, draw(g, r) { nha(g, r, { lau: 1, ngoi: NGOI.yeu, trong: trongDinh, cot: '#6a4a2a', hoa: 1, den: '190,240,150', long: '#8fbf4a', co: [['#5c7a34', '#34481c'], '妖'] }); } },
        qx_dinh_am: { ratio: 1.02, draw(g, r) { nha(g, r, { lau: 1, ngoi: NGOI.am, trong: trongDinh, vach: ['#141c22', '#2c3c44'], cot: '#2a3a42', xa: '#22323a', den: '140,235,220', long: '#5fbfae', co: [['#24424a', '#122028'], '冥', '#c8fff0'] }); } },
        qx_khoa: { ratio: 0.8, draw(g, r) { nha(g, r, { ngoi: NGOI.khoa, trong: q => { for (let i = 0; i < 10; i++) R(q, -39 + i * 7.9, -45, 7.6, 36, i % 2 ? '#8a6a48' : '#7c5e40', 0.7); P(q, [[-12, -36], [-8, -40], [12, -18], [8, -14]], '#ecdcb4', 0.6); P(q, [[12, -36], [8, -40], [-12, -18], [-8, -14]], '#ecdcb4', 0.6); }, cot: '#6a5648', long: '#9a8a78', den: '200,190,170' }); } },
        /* Lò rèn: chái mở, mái thấp, ống khói đá cao bên hông */
        qx_ren: { ratio: 0.98, draw(g, r) { rock(g, r, [[20, -40], [22, -96], [36, -96], [38, -40]], '#8f867a'); R(g, 19, -97, 20, 4.6, '#a79c8c', 1); nha(g, r, { ngoi: NGOI.ren, trong: trongLo, vach: ['#2a1a14', '#5a3422'], cot: '#5a4030', xa: '#4a3426', den: '255,150,70', co: [['#a8482a', '#6a2614'], '鐵'], hoa: 1 }); } },
        /* Quầy đặt trước mặt người bán */
        qxq_hang: { ratio: 0.36, draw(g) { R(g, -46, -18, 92, 18, lin(g, 0, -18, 0, 0, '#a86a38', '#6e3f20'), 1.3); for (let i = 0; i < 6; i++) { R(g, -43 + i * 14.8, -14.6, 12.4, 11, '#8a5228', 0.8); E(g, -36.8 + i * 14.8, -9, 1.5, 1.5, '#e2bd62', 0.5); } P(g, [[-49, -18], [-44, -24], [44, -24], [49, -18]], '#c98f56', 1.1); R(g, -49, -18.6, 98, 2.6, '#8a5730', 0.8); R(g, -30, -29, 15, 5.6, '#5e3820', 0.8); for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) E(g, -27.6 + i * 2.7, -27.6 + k * 2.4, 0.9, 0.9, '#d8a24a', 0.3); L(g, [[14, -24], [14, -34], [8, -31], [14, -34], [20, -31]], '#c69a48', 1.2); for (const x of [8, 20]) E(g, x, -29, 3.2, 1.1, '#e2bd62', 0.6); jar(g, 34, -22, 8, '#4f8f9c'); } },
        qxq_den: { ratio: 0.34, draw(g) { P(g, [[-46, 0], [-49, -20], [49, -20], [46, 0]], lin(g, 0, -20, 0, 0, '#4c3270', '#22143a'), 1.2); for (let i = 0; i < 8; i++) L(g, [[-42 + i * 12, -19], [-41 + i * 11.7, -1]], 'rgba(12,4,24,.5)', 0.8); P(g, [[-49, -20], [-44, -25], [44, -25], [49, -20]], '#3a2458', 1); glow(g, 0, -29, 13, '180,130,255', 0.85); E(g, 0, -29, 4.4, 4.4, '#cdb0ff', 0.8); for (const x of [-28, 27]) { R(g, x - 4, -28, 8, 4, '#2a1a10', 0.7); E(g, x, -29, 2.6, 1.6, '#d8b24a', 0.5); } } },
        /* Lôi đài: sàn gỗ cao trải thảm, bốn cột treo cờ, trống hai bên */
        qx_dau: { ratio: 0.78, draw(g, r) {
            for (const s of [-1, 1]) { L(g, [[s * 37, -34], [s * 37, -72]], INK, 2.8); L(g, [[s * 37, -34], [s * 37, -72]], '#8e3a2c', 1.7); P(g, [[s * 37, -71], [s * 37 + 12, -68], [s * 37 + 9, -62], [s * 37 + 12, -56], [s * 37, -55]], s < 0 ? '#c23a2c' : '#2f5f9a', 0.8); T(g, s < 0 ? '武' : '戰', s * 37 + 5, -63.4, 6.6, '#fff0c8'); }
            P(g, [[-48, -18], [48, -18], [40, -42], [-40, -42]], '#b98852', 1.3); for (let i = -6; i < 7; i++) L(g, [[i * 7.6, -18], [i * 6.4, -42]], 'rgba(60,30,12,.45)', 0.6);
            P(g, [[-32, -20], [32, -20], [27, -40], [-27, -40]], '#a83428', 0.8); P(g, [[-29.6, -21.4], [29.6, -21.4], [25, -38.6], [-25, -38.6]], '#c4483a', 0); E(g, 0, -30, 15, 6.4, '#f0d48a', 0.7); E(g, 0, -30, 13.4, 5.6, '#c4483a', 0.4); g.save(); g.translate(0, -30); g.scale(1, 0.42); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fillStyle = '#f6eed6'; g.fill(); g.beginPath(); g.arc(0, 0, 11, Math.PI / 2, -Math.PI / 2); g.arc(0, -5.5, 5.5, -Math.PI / 2, Math.PI / 2); g.arc(0, 5.5, 5.5, -Math.PI / 2, Math.PI / 2, true); g.fillStyle = '#241c22'; g.fill(); g.restore();
            R(g, -48, -18, 96, 18, lin(g, 0, -18, 0, 0, '#94603a', '#5a3620'), 1.3); for (let i = 0; i < 13; i++) L(g, [[-44 + i * 7.4, -17], [-44 + i * 7.4, -1]], 'rgba(30,12,4,.5)', 0.7); R(g, -48, -19.4, 96, 2.6, '#d0a05e', 0.7); for (const x of [-34, 34]) { E(g, x, -9, 6.2, 6.2, '#caa04a', 0.8); T(g, '論', x, -8.8, 7, '#5a1c10'); }
            for (const s of [-1, 1]) { L(g, [[s * 45, -16], [s * 45, -46]], INK, 3); L(g, [[s * 45, -16], [s * 45, -46]], '#8e3a2c', 1.9); E(g, s * 45, -47, 2.2, 2.2, '#e2bd62', 0.7); }
            steps(g, 0, 1.4, 22, 5, 19); void r;
        } },
        /* Kim bảng: bảng vàng dán tên, mái ngói nhỏ, bông lụa đỏ */
        qx_bang: { ratio: 1.02, draw(g) {
            for (const x of [-38, 38]) { P(g, [[x - 7, 0], [x - 5, -6], [x + 5, -6], [x + 7, 0]], '#a79c86', 0.9); post(g, x, -5, 4.4, 72, '#a83428'); }
            R(g, -35, -68, 70, 52, lin(g, 0, -68, 0, -16, '#f0cc6a', '#d8a23c'), 1.4); R(g, -32, -65, 64, 46, '#f7e2a4', 0.6);
            for (let i = 0; i < 9; i++) { const x = -28 + i * 7; g.fillStyle = i < 3 ? '#a8281c' : '#2a2024'; const n = i < 3 ? 6 : 5; for (let k = 0; k < n; k++) { const y = -61 + k * 6.6; g.fillRect(x - 1.8, y, 3.6, 0.9); g.fillRect(x - 0.5, y - 1, 1, 4.4); g.fillRect(x - 1.6, y + 2.2, 3.2, 0.8); } }
            R(g, -42, -73, 84, 5, '#7e2a1e', 0.9); roof(g, 44, -71, 18, 28, '#a4553a', '#5e2a1c'); R(g, -13, -80, 26, 8, '#2b2350', 0.9); g.strokeStyle = '#e2bd62'; g.lineWidth = 0.9; g.strokeRect(-12, -79, 24, 6); T(g, '金榜', 0, -75.8, 6.6, '#f6da8a');
            for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; E(g, s * 36 + Math.cos(a) * 3, -58 + Math.sin(a) * 3, 2.6, 2.6, '#d2402c', 0.4); } E(g, s * 36, -58, 2, 2, '#f0c860', 0.4); P(g, [[s * 36 - 2, -55], [s * 36 + 2, -55], [s * 36 + 3, -42], [s * 36, -44], [s * 36 - 3, -42]], '#c23a2c', 0.5); }
        } },
        qx_pvp: { ratio: 1.02, draw(g) { for (const x of [-36, 36]) post(g, x, 0, 4, 74, '#4a5a70'); R(g, -33, -66, 66, 46, '#2c3a50', 1.3); for (let k = 0; k < 6; k++) { R(g, -29, -62 + k * 6.9, 58, 5.2, k < 3 ? '#e2bd62' : '#c9d2dc', 0.5); E(g, -25, -59.4 + k * 6.9, 1.9, 1.9, k < 3 ? '#a8281c' : '#54657a', 0.4); g.fillStyle = '#2a2024'; g.fillRect(-20, -60.2 + k * 6.9, 24 + (k * 7) % 12, 1.5); g.fillRect(18, -60.2 + k * 6.9, 8, 1.5); } roof(g, 42, -70, 17, 27, '#54657a', '#2c3848'); for (const s of [-1, 1]) { L(g, [[-s * 11, -96], [s * 9, -74]], INK, 2.6); L(g, [[-s * 11, -96], [s * 9, -74]], '#d6dee6', 1.5); L(g, [[s * 5, -80], [s * 11, -84]], '#c69a48', 1.6); } } },
        /* Trại thợ săn: lều da, sừng hươu, giá phơi da, cung */
        qx_san: { ratio: 0.82, draw(g) {
            for (const s of [-1, 1]) { L(g, [[s * 3, -76], [-s * 5, -58]], INK, 2.6); L(g, [[s * 3, -76], [-s * 5, -58]], '#7a4c2c', 1.6); } P(g, [[-40, 0], [-33, -8], [-6, -66], [2, -66], [26, -8], [31, 0]], lin(g, -40, 0, 30, 0, '#b98f5e', '#8a6238'), 1.4); for (const [a, b, c, d] of [[-30, -10, -8, -58], [-18, -4, -4, -62], [20, -10, 2, -60]]) L(g, [[a, b], [c, d]], 'rgba(60,30,10,.45)', 0.9);
            P(g, [[-14, 0], [-3, -44], [9, 0]], '#2a1c14', 1); glow(g, -2, -10, 16, '255,180,90', 0.6); E(g, -2, -54, 4.6, 5.4, '#d9c7a0', 0.8); for (const s of [-1, 1]) { L(g, [[-2 + s * 3, -58], [-2 + s * 10, -66], [-2 + s * 9, -75]], INK, 2.4); L(g, [[-2 + s * 3, -58], [-2 + s * 10, -66], [-2 + s * 9, -75]], '#efe6cc', 1.3); L(g, [[-2 + s * 9, -66], [-2 + s * 16, -70]], '#efe6cc', 1.3); E(g, -2 + s * 1.7, -54, 0.9, 1.1, '#1a1210', 0); }
            for (const x of [30, 48]) { L(g, [[x, 0], [x, -44]], INK, 2.6); L(g, [[x, 0], [x, -44]], '#7a4c2c', 1.6); } L(g, [[27, -42], [50, -42]], INK, 2.4); L(g, [[27, -42], [50, -42]], '#a87c4a', 1.4); P(g, [[31, -42], [47, -42], [46, -24], [49, -14], [42, -18], [39, -12], [36, -18], [29, -14], [32, -24]], '#c9824a', 0.9); P(g, [[36, -40], [42, -40], [41, -22], [37, -22]], '#e0b078', 0);
            g.beginPath(); g.arc(-44, -20, 15, -1.1, 1.1); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#9a5a2c'; g.lineWidth = 1.5; g.stroke(); L(g, [[-37.2, -33.4], [-37.2, -6.6]], '#efe6cc', 0.6);
        } },
        /* Trạm dẫn đường: mái tranh, bản đồ lớn căng khung, đèn bão, gùi */
        qx_dan: { ratio: 0.96, draw(g) {
            for (const x of [-38, 38]) { L(g, [[x, 0], [x, -66]], INK, 3.4); L(g, [[x, 0], [x, -66]], '#8a5e36', 2.2); } R(g, -31, -58, 62, 42, '#7a4c2c', 1.2); R(g, -28, -55, 56, 36, lin(g, -28, -55, 28, -19, '#f0dfb4', '#d9bf86'), 0.7);
            g.lineJoin = 'round'; P(g, [[-22, -30], [-12, -44], [-6, -36], [0, -48], [8, -34], [2, -28]], '#8fa878', 0.6); P(g, [[-26, -23], [-10, -27], [6, -22], [24, -28], [26, -21], [-26, -20]], '#8fbccc', 0.4); L(g, [[-20, -25], [-8, -31], [4, -33], [14, -42], [22, -46]], '#b8402f', 1.1); E(g, 22, -46, 1.9, 1.9, '#d2402c', 0.4); R(g, 11, -53, 10, 5, '#e8d49a', 0.4); T(g, '圖', 16, -50.4, 4.6, '#4a2c1c'); g.beginPath(); g.moveTo(-20, -48); g.lineTo(-18, -52); g.lineTo(-16, -48); g.lineTo(-18, -44); g.closePath(); g.fillStyle = '#4a2c1c'; g.fill();
            P(g, [[-47, -62], [-24, -88], [24, -88], [47, -62]], '#caa45c', 1.3); for (let i = 0; i < 20; i++) L(g, [[-23 + i * 2.4, -87], [-44 + i * 4.6, -62.6]], 'rgba(90,56,16,.42)', 0.6); for (let i = 0; i < 18; i++) P(g, [[-46 + i * 5.2, -62.4], [-41.6 + i * 5.2, -62.4], [-43.6 + i * 5.2, -57.4]], '#b98f46', 0.4); lamp(g, 33.6, -44, 1);
            P(g, [[-44, 0], [-42, -15], [-27, -15], [-25, 0]], '#a3793f', 0.9); for (const y of [-4, -9]) L(g, [[-43, y], [-26, y]], 'rgba(50,30,14,.6)', 0.7); E(g, -34.6, -16.4, 7.4, 2.6, '#6f8a5a', 0.7); R(g, -40, -21, 11, 3.4, '#8f5a4a', 0.6);
        } },
        /* Đài trấn yêu: sọ yêu thú xích trên bệ đá, hai cờ lệnh */
        qx_yeu: { ratio: 1.02, draw(g, r) {
            for (const s of [-1, 1]) { L(g, [[s * 40, 0], [s * 40, -92]], INK, 3); L(g, [[s * 40, 0], [s * 40, -92]], '#5a3a2a', 1.9); P(g, [[s * 40, -90], [s * 40 - s * 20, -86], [s * 40 - s * 16, -78], [s * 40 - s * 20, -68], [s * 40, -66]], '#7a1e1a', 0.9); T(g, s < 0 ? '誅' : '妖', s * 40 - s * 9, -78, 9, '#f4d68a'); }
            rock(g, r, [[-40, 0], [-35, -16], [35, -16], [40, 0]], '#7f7a74'); rock(g, r, [[-30, -15], [-27, -29], [27, -29], [30, -15]], '#918a80'); glow(g, 0, -44, 34, '255,90,60', 0.5);
            P(g, [[-19, -29], [-23, -44], [-17, -60], [-6, -66], [6, -66], [17, -60], [23, -44], [19, -29], [10, -34], [6, -28], [0, -33], [-6, -28], [-10, -34]], lin(g, -20, -66, 20, -28, '#efe6cc', '#b5a684'), 1.3); for (const s of [-1, 1]) { P(g, [[s * 5, -48], [s * 15, -53], [s * 14, -43], [s * 7, -41]], '#1a0c0a', 0.7); glow(g, s * 10, -47, 7, '255,70,40', 0.95); E(g, s * 10, -47, 1.7, 1.7, '#ffd0a0', 0); L(g, [[s * 14, -60], [s * 27, -68], [s * 29, -84]], INK, 6.4); L(g, [[s * 14, -60], [s * 27, -68], [s * 29, -84]], '#d8caa4', 4.4); P(g, [[s * 9, -33], [s * 12, -33], [s * 11, -23]], '#f4eedc', 0.6); } P(g, [[-2.4, -40], [2.4, -40], [0, -45]], '#2a1814', 0.5);
            for (let i = 0; i < 11; i++) E(g, -30 + i * 6, -24 + Math.sin(i / 10 * Math.PI) * 7, 2.6, 1.7, i % 2 ? '#8a929c' : '#6a727c', 0.7);
        } },
        /* Án thờ đạo tổ: bàn hương, lư đồng, tranh treo khung */
        qx_an: { ratio: 1.12, draw(g) {
            for (const x of [-34, 34]) post(g, x, 0, 3.4, 96, '#7a3226'); R(g, -40, -100, 80, 5.4, '#8e3a2c', 1); for (const s of [-1, 1]) P(g, [[s * 40, -100], [s * 47, -106], [s * 40, -94.6]], '#8e3a2c', 0.8); R(g, -20, -94, 40, 56, '#f2e8cc', 1); R(g, -23, -96, 46, 3.4, '#5e3820', 0.8); R(g, -23, -39, 46, 3.4, '#5e3820', 0.8);
            g.save(); g.translate(0, -67); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fillStyle = '#f8f2e0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke(); g.beginPath(); g.arc(0, 0, 13, Math.PI / 2, -Math.PI / 2); g.arc(0, -6.5, 6.5, -Math.PI / 2, Math.PI / 2); g.arc(0, 6.5, 6.5, -Math.PI / 2, Math.PI / 2, true); g.fillStyle = '#26202a'; g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(0, s * 6.5, 1.9, 0, TAU); g.fillStyle = s < 0 ? '#f8f2e0' : '#26202a'; g.fill(); } for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); for (let k = 0; k < 3; k++) { g.fillStyle = '#7a3226'; g.fillRect(-3, -17 - k * 1.9, 6, 1.1); if ((i >> k) & 1) { g.fillStyle = '#f2e8cc'; g.fillRect(-0.7, -17 - k * 1.9, 1.4, 1.1); } } g.restore(); } g.restore();
            for (const x of [-32, 32]) R(g, x - 3, -20, 6, 20, '#5e2c1c', 0.9); P(g, [[-44, -20], [-38, -30], [38, -30], [44, -20]], '#a8482f', 1.1); R(g, -44, -20.6, 88, 5, '#7a2e1e', 0.9); for (let i = 0; i < 9; i++) E(g, -38 + i * 9.5, -18, 1.4, 1.2, '#e2bd62', 0.3); E(g, 0, -32, 8, 5, '#b8883a', 0.9); R(g, -8, -36, 16, 3, '#d8ac52', 0.7); for (const x of [-3, 0, 3]) { L(g, [[x, -36], [x, -46]], '#b84a34', 0.9); E(g, x, -46, 0.9, 0.9, '#ffcf7a', 0); } for (const x of [-27, 27]) { R(g, x - 2, -36, 4, 8, '#c23a2c', 0.6); glow(g, x, -39, 9, '255,200,110', 0.8); E(g, x, -38.6, 1.2, 2.4, '#fff0b0', 0); }
        } },
        /* Cột dẫn lôi: đá nứt cắm trụ đồng, vết cháy quanh chân */
        qx_set: { ratio: 1.7, draw(g, r) { E(g, 0, -4, 46, 9, 'rgba(20,14,16,.6)', 0); rock(g, r, [[-34, -2], [-27, -44], [-10, -62], [10, -58], [26, -38], [33, -2]], '#6f6a72'); L(g, [[0, -54], [0, -150]], INK, 8); L(g, [[0, -54], [0, -150]], '#b8883a', 5.4); for (const y of [-84, -106, -128]) { E(g, 0, y, 13, 4.6, '#d8ac52', 1.2); } E(g, 0, -154, 9, 9, '#dff2ff', 1.2); glow(g, 0, -154, 30, '160,215,255', 0.9); for (const [a, b, c, d] of [[-12, -50, -22, -22], [10, -48, 18, -16], [0, -46, -2, -12]]) { L(g, [[a, b], [(a + c) / 2 + 5, (b + d) / 2], [c, d]], '#9fdcff', 1.8); L(g, [[a, b], [(a + c) / 2 + 5, (b + d) / 2], [c, d]], '#ffffff', 0.7); } } },
        qx_sua: { ratio: 0.84, draw(g) { for (const x of [-34, 0, 34]) { L(g, [[x, 0], [x, -76]], INK, 3.4); L(g, [[x, 0], [x, -76]], '#a87c4a', 2.2); } for (const y of [-26, -52, -72]) { L(g, [[-42, y], [42, y]], INK, 3.2); L(g, [[-42, y], [42, y]], '#c49a5c', 2); } L(g, [[-34, 0], [0, -52]], INK, 2.6); L(g, [[-34, 0], [0, -52]], '#a87c4a', 1.5); R(g, -40, -30, 38, 3.4, '#b98852', 0.8); for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) R(g, 6 + k * 8 + i * 4, -6 - i * 5.4, 7.4, 5, '#7f8a94', 0.7); } },
        /* Trận truyền tống: đĩa đá khắc trận, bốn trụ ngọc */
        qx_tran: { ratio: 0.86, draw(g, r) {
            const tru = (x, y, h) => { rock(g, r, [[x - 6, y], [x - 4.4, y - h], [x + 4.4, y - h], [x + 6, y]], '#8d95a4', 'rgba(30,34,60,.4)', 1.1); glow(g, x, y - h - 6, 12, '130,205,255', 0.9); P(g, [[x, y - h - 13], [x + 4, y - h - 6], [x, y - h], [x - 4, y - h - 6]], '#bfe8ff', 0.9); };
            tru(-30, -34, 26); tru(30, -34, 26); E(g, 0, -18, 49, 19, '#6f7684', 1.4); E(g, 0, -22, 49, 19, '#a9b0bc', 1.4); E(g, 0, -22, 42, 16, '#c3c9d2', 0.7); glow(g, 0, -22, 40, '120,200,255', 0.45);
            g.save(); g.translate(0, -22); g.scale(1, 0.38); g.strokeStyle = '#3f8fd0'; for (const [a, w] of [[36, 2], [26, 1.6], [10, 1.6]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.stroke(); } for (let i = 0; i < 2; i++) { g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * TAU / 3 + i * Math.PI + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 26, Math.sin(a) * 26); } g.stroke(); } for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.save(); g.translate(Math.cos(a) * 31, Math.sin(a) * 31); g.rotate(a + Math.PI / 2); T(g, '乾兌離震巽坎艮坤'[i], 0, 0, 8, '#1f5f9c'); g.restore(); } g.restore();
            tru(-40, -8, 26); tru(40, -8, 26);
        } }
    });
    SCENERY_PAINT.qx_yet = SCENERY_PAINT.nsbang || SCENERY_PAINT.qx_pvp;
})();

const QuanXa = {
    seat: null,
    art(kind) {
        if (kind === 'dinh') { const seat = typeof courtSeat === 'function' ? courtSeat() : 'tien'; return `qx_dinh_${SCENERY_PAINT[`qx_dinh_${seat}`] ? seat : 'tien'}`; }
        return { yet: 'nsbang', nhap: 'nssach', viec: 'nsbang', bien: 'sign', bia: 'stele', cong: 'portal', ai: 'moongate', ghe: 'phu_po_ngai_thien' }[kind] || `qx_${kind}`;
    },
    /* ---------- chỗ dựng: [x, y] của người đứng trước cửa, tính từ tâm sân ---------- */
    slots(loc, plaza) {
        const home = !sceneIsWild(loc) && loc.type !== 'dungeon' && typeof sceneryHomeOf === 'function' ? sceneryHomeOf(loc) : '';
        const both = l => l.flatMap(([x, y]) => [[-x, y], [x, y]]);
        if (home === 'market') return { big: both([[226, -452], [462, -452], [698, -452], [934, -452]]), small: both([[176, -150], [330, -150], [484, -150], [638, -150], [792, -150], [946, -150]]), folk: both([[330, -345], [580, -345], [816, -345], [130, -330]]) };
        if (home === 'walled') return { big: both([[216, -424], [450, -424], [684, -424], [912, -424]]), small: both([[190, -200], [330, -200], [470, -200], [680, -200], [820, -200], [950, -200]]), folk: both([[330, -366], [566, -366], [800, -366], [120, -330]]) };
        /* Nơi chia phòng: mọi thứ nằm gọn trong sảnh, nhà lớn tựa vách bắc và hai bên */
        if (loc.type === 'dungeon') return { big: both([[270, -338], [560, -338], [664, -20], [664, 270]]), small: both([[240, -196], [430, -196], [610, -170], [630, 30], [470, -20], [630, 200]]), folk: both([[300, -60], [440, -40], [280, 90], [420, 110]]) };
        const at = (deg, f, dy = 0) => [Math.cos(deg * Math.PI / 180) * plaza.rx * f, -Math.sin(deg * Math.PI / 180) * plaza.ry * f + dy];
        return { big: both([at(73, 1.02), at(51, 1.06), at(27, 1.13), at(6, 1.24), at(52, 1.62)]), small: both([at(66, 0.6), at(43, 0.62), at(18, 0.64), at(-10, 0.66), at(-6, 0.92), at(38, 0.36)]), folk: both([at(30, 0.4), at(55, 0.84), at(-14, 0.48), at(14, 0.9)]) };
    },
    arrange(loc, spots) {
        if (sceneState.room) return spots;
        /* Điện Hư Vô: ghế bày sẵn trong bố cục (sceneryIndoor), điểm bấm chỉ còn là chỗ đứng */
        if (loc.seatOnly) { spots.forEach(s => { s.qx = qxKind(s); if (s.qx === 'ghe') { s.qx = null; s.bare = true; } }); return spots; }
        const plaza = scenePlaza(loc), S = this.slots(loc, plaza), put = (s, p) => { s.x = Math.round(plaza.cx + p[0]); s.y = Math.round(plaza.cy + p[1]); };
        const mine = spots.filter(s => (s.qx = qxKind(s)) && QX[s.qx]);
        for (const size of ['big', 'small']) {
            const list = mine.filter(s => QX[s.qx][size]).sort((a, b) => QX[a.qx][size] - QX[b.qx][size] || (a.label < b.label ? -1 : 1)), used = new Set(), late = [];
            /* Mỗi kiểu một chỗ riêng; trùng kiểu hay hết chỗ thì xếp vào chỗ còn trống */
            list.forEach(s => { const k = QX[s.qx][size] - 1; if (k < S[size].length && !used.has(k)) { used.add(k); put(s, S[size][k]); } else late.push(s); });
            late.forEach(s => { let k = 0; while (used.has(k)) k++; used.add(k); put(s, S[size][k] || [(k % 2 ? 1 : -1) * (200 + k * 60), 330]); });
        }
        /* Dân và thợ ở quảng trường đứng giữa phố, không đứng trong tường nhà */
        spots.filter(s => s.npc && sceneNpcRole(s.npc, loc) === 'plaza' && sceneIsField(loc)).forEach(s => { const p = S.folk[sceneFolkIndex(s.npc, loc)]; if (p) put(s, p); });
        const seat = spots.find(s => s.id === 'meditate'), way = spots.find(s => s.id === 'way');
        if (way && seat) { const d = seat.x < plaza.cx ? -1 : 1; way.x = seat.x + d * 128; way.y = seat.y + 26; }
        return spots;
    },
    forms() { return sceneState.locId === state.location && !sceneState.room && !OpenWorld.pocket ? sceneState.spots.filter(s => s.qx && !s.hidden) : []; },
    width(k) { return QX[k]?.w || { tran: 150, bien: 92, bia: 58, cong: 150, ai: 124, ghe: 128 }[k] || 100; },
    base(s) { return s.y - (QX[s.qx]?.big ? 30 : s.qx === 'tran' ? -22 : s.qx === 'bia' ? 40 : s.qx === 'ghe' ? -58 : 20); },

    /* ---------- dọn chỗ và đặt vật chắn khi dựng cảnh ---------- */
    clear(loc, out, spots) {
        const forms = spots.filter(s => s.qx && !['tran', 'bien', 'cong', 'ai', 'ghe'].includes(s.qx)), L = out.layout, gone = new Set();
        if (!forms.length) return;
        const boxes = forms.map(s => { const w = this.width(s.qx), y = this.base(s), h = w * (SCENERY_PAINT[this.art(s.qx)]?.ratio || 1); return { x0: s.x - w / 2, x1: s.x + w / 2, y0: y - h, y1: y, w, y, s }; });
        const all = [...new Set([...out, ...(L?.solids || [])])];
        all.forEach(d => {
            if (d.kind === 'block') return;
            const w = d.w || d.r * 5, h = d.w ? w * (sceneryRatio(d.kind) || 1) : d.r * 6, y = d.y + (d.foot || 0) + d.r * 0.4;
            for (const b of boxes) {
                const ox = Math.min(b.x1, d.x + w / 2) - Math.max(b.x0, d.x - w / 2), oy = Math.min(b.y1, y) - Math.max(b.y0, y - h);
                /* Đứng trước mặt nhà che cửa, hoặc chồng quá nhiều vào nhau */
                if (ox > 14 && oy > 14 && (y > b.y - 6 && y - h < b.y - 10 || ox * oy > 0.24 * Math.min(w * h, b.w * (b.y1 - b.y0)) || Math.abs(y - b.y) < 60)) { gone.add(d); break; }
            }
        });
        all.forEach(d => { if (d.kind === 'block' && [...gone].some(q => q.w && Math.abs(q.x - d.x) < q.w * 0.5 && Math.abs(q.y - d.y) < 70)) gone.add(d); });
        const strip = l => { for (let i = l.length - 1; i >= 0; i--) if (gone.has(l[i])) l.splice(i, 1); };
        strip(out); if (L?.solids) strip(L.solids);
        boxes.forEach(b => {
            const n = b.w > 170 ? 3 : b.w > 110 ? 2 : 1, r = Math.min(34, b.w / n * 0.42);
            for (let i = 0; i < n; i++) { const q = { x: b.s.x + (i - (n - 1) / 2) * b.w * 0.8 / n, y: b.y - r * 0.72, r, k: 0, kind: 'block', layout: true, qx: true }; out.push(q); L?.solids?.push(q); }
        });
    },

    /* ---------- vẽ ---------- */
    name(s) {
        const k = s.qx;
        if (k === 'ren' || k === 'dinh') return s.label;
        return QX[k]?.ten || '';
    },
    sign(g, text, x, y, dim) {
        g.font = "bold 14px 'Noto Serif','Times New Roman',serif";
        const w = g.measureText(text).width + 24, h = 23;
        g.globalAlpha = dim; g.fillStyle = 'rgba(12,8,8,.4)'; g.fillRect(x - w / 2 + 2, y - h / 2 + 3, w, h);
        g.fillStyle = '#d9ad58'; g.strokeStyle = SCENERY_INK; g.lineWidth = 1.8; g.fillRect(x - w / 2, y - h / 2, w, h); g.strokeRect(x - w / 2, y - h / 2, w, h);
        g.fillStyle = '#2a1730'; g.fillRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6da8a'; g.fillText(text, x, y + 1); g.globalAlpha = 1;
    },
    draw(F, g, s, now) {
        const kind = this.art(s.qx), w = this.width(s.qx), im = sceneryScaled(kind, 0, w, F.scaleNow || 1, false, sceneryFilter('house', sceneryBiome(F.locId)) && QX[s.qx]?.big ? '' : '');
        if (!im) return;
        const h = w * im.height / im.width, y = this.base(s), big = !!QX[s.qx]?.big, me = F.player, hidden = big && me && me.y < y - 8 && me.y > y - h + 14 && Math.abs(me.x - s.x) < w * 0.46;
        s.fade = (s.fade ?? 1) + ((hidden ? 0.42 : 1) - (s.fade ?? 1)) * 0.2;
        sceneryShadow(g, s.x + w * 0.06, y - w * 0.04, w * 1.25, w * 0.36, 0.5);
        g.globalAlpha = s.fade; g.drawImage(im, s.x - w / 2, y - h, w, h);
        const night = NhipSong.within(NhipSong.hour(), 18, 5.8), t = now / 1000;
        if (QX[s.qx]?.den && night) SCENERY_PEN.glow(g, s.x, y - w * 0.24, w * 0.55, s.qx === 'den' ? '160,120,255' : '255,190,100', 0.34 * s.fade);
        if (s.qx === 'ren') { SCENERY_PEN.glow(g, s.x, y - w * 0.14, w * 0.32, '255,140,50', (0.4 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23)) * s.fade); this.smoke(g, s.x + w * 0.29, y - h + 4, now); }
        if (s.qx === 'an') this.smoke(g, s.x, y - w * 0.46, now, 0.4);
        if (s.qx === 'yeu') SCENERY_PEN.glow(g, s.x, y - w * 0.47, w * 0.34, '255,70,40', 0.25 + 0.16 * Math.sin(t * 2.1));
        if (s.qx === 'set') SCENERY_PEN.glow(g, s.x, y - h * 0.9, 46, '160,215,255', 0.5 + 0.3 * Math.sin(t * 7));
        if (s.qx === 'tran') SCENERY_PEN.glow(g, s.x, y - w * 0.24, w * 0.52, '110,190,255', 0.3 + 0.12 * Math.sin(t * 1.8));
        g.globalAlpha = 1;
    },
    smoke(g, x, y, now, k = 1) { const im = SceneryAir.puff('206,202,196'); for (let i = 0; i < 4; i++) { const u = (now / 4600 + i / 4) % 1, s = (20 + 54 * u) * k; g.globalAlpha = 0.34 * Math.sin(Math.PI * u); g.drawImage(im, x - s / 2 + Math.sin(u * 5 + i) * 7 * k + u * 26 * k, y - u * 92 * k - s / 2, s, s); } g.globalAlpha = 1; },
    /* Vừa mở khóa một việc, vừa có việc mới: dựng nhà, đặt vật chắn, gọi người ra coi ngay, khỏi đợi quay lại nơi này */
    sync() {
        const list = this.forms(), key = `${sceneState.locId}|${list.map(s => `${s.qx}${s.x},${s.y}`).join(';')}`;
        if (this.decor !== sceneState.decor) { this.decor = sceneState.decor; this.key = key; return; }
        if (key === this.key || !sceneState.decor) return;
        this.key = key;
        const D = sceneState.decor, strip = l => { for (let i = l.length - 1; i >= 0; i--) if (l[i].qx) l.splice(i, 1); };
        strip(D); if (D.layout?.solids) strip(D.layout.solids);
        this.clear(currentLocation(), D, sceneState.spots);
        sceneState.decorGrid = sceneDecorIndex(D);
        NhipSong.reset();
    },
    units(F, units, now) {
        this.sync();
        this.forms().forEach(s => {
            const w = this.width(s.qx), y = this.base(s), K = QX[s.qx] || {}, near = F.near?.spot === s;
            if (!F.inView(s.x, y - 40, w * 1.1)) return;
            units.push({ y: s.qx === 'tran' ? -1e8 : y - 16, draw: g => this.draw(F, g, s, now) });
            if (K.quay) { const qw = K.quayW || w * 0.62; units.push({ y: y + 2, draw: g => { const im = sceneryScaled(K.quay, 0, qw, F.scaleNow || 1); if (im) { g.globalAlpha = s.fade ?? 1; g.drawImage(im, s.x + (K.quayX || 0) - qw / 2, y + 4 - qw * im.height / im.width, qw, qw * im.height / im.width); g.globalAlpha = 1; } } }); }
            units.push({ y: y + 3, draw: g => {
                const text = this.name(s); if (text && K.big) this.sign(g, text, s.x, y - w * (s.qx === 'dau' ? 0.74 : 0.49), s.fade ?? 1);
                if (near) { g.strokeStyle = '#f2e2b0'; g.lineWidth = 2; g.beginPath(); g.ellipse(s.x, s.y + 6, 34, 12, 0, 0, Math.PI * 2); g.stroke(); }
            } });
            /* Nhãn việc: nhà lớn đã có biển thì chỉ hiện chữ khi tới gần; vật nhỏ thì luôn có tên */
            const p = F.player, d = p ? Math.hypot(p.x - s.x, p.y - s.y) : 1e9;
            if (!K.big || near || d < 260) units.push({ y: 9e5, draw: g => F.label(g, s.label, s.x, s.y + 24, near ? '#ffe9a8' : '#e8dcc4', 13) });
        });
    },

    /* ---------- người coi việc ---------- */
    crew(N) {
        const { loc, look: S, actor, prop, light } = N;
        if (N.room || EMPTY_WORLDS.includes(loc.world)) return;
        const T = Math.PI / 2, up = -Math.PI / 2, ring = Math.max(0, Math.min(31, (loc.minR || 0) + 1)), ma = poStyle(loc), folk = loc.world === 'pham' && loc.type === 'town';
        const day = (a, b) => h => (N.within(h, a, b) ? 'mo' : 'dem'), at = (s, dx, dy) => [s.x + dx, this.base(s) + dy];
        const man = (s, o) => { const a = actor({ ring: o.pham ? null : ring, free: 1, home: o.at, when: o.when || day(6, 22), ...o }); a.plan ||= { mo: [{ go: o.at }, ...o.mo], dem: o.dem || [{ go: o.at }, { do: 'sit', s: 30 }] }; return a; };
        this.forms().forEach(s => {
            const k = s.qx, say = l => l, back = at(s, 0, -8);
            if (k === 'hang') {
                man(s, { name: 'Chưởng quỹ', look: S('out_scholar', 'm', '#8a5a2a'), at: at(s, -22, -8), mo: [{ do: 'tend', s: 6, face: T, say: ['Hàng mới về, khách xem kỹ rồi hẵng trả giá.', 'Thiếu một linh thạch cũng là thiếu.', 'Bình kia đừng gõ, gõ là phải mua.'], p: 0.5 }, { do: 'idle', s: 5, face: T }] });
                if (!light) man(s, { name: 'Tiểu nhị', scale: 0.92, look: S('out_peasant', 'm', '#b8793a'), at: at(s, 46, -8), plan: { mo: [{ go: at(s, 46, -8) }, { do: 'tend', s: 5, face: up }, { go: at(s, 84, 26), carry: 'bao', v: 0.8 }, { do: 'bow', s: 2, face: T, say: ['Mời khách vào xem!', 'Hàng này nhẹ tay thôi ạ.'], p: 0.8 }], dem: [{ go: at(s, 46, -8) }, { do: 'sit', s: 40 }] } });
            } else if (k === 'ren') {
                man(s, { name: 'Thợ rèn', look: S('job_ren', 'm', '#7a4a34'), at: at(s, -84, 10), when: day(5.5, 21), mo: [{ do: 'work', s: 13, per: 1.1, face: 0, fx: 'forge', say: ['Thép chưa kêu đúng tiếng thì chưa xong.', 'Đứng lùi ra, tàn lửa không chừa mặt ai.', 'Kiếm tốt là kiếm chịu được chủ nó.'], p: 0.3 }, { do: 'idle', s: 3, face: 0 }] });
                if (!light) man(s, { name: 'Thợ phụ', scale: 0.9, look: S('job_be', 'm', '#8a6a4a'), at: at(s, 40, -8), when: day(5.5, 21), mo: [{ do: 'tend', s: 9, face: Math.PI, fx: 'dust', say: ['Than sắp hết rồi sư phụ ơi.'], p: 0.15 }, { do: 'idle', s: 3, face: T }] });
            } else if (k === 'dinh') {
                const seat = typeof courtSeat === 'function' ? courtSeat() : 'tien', L = seat === 'yeu' ? S('out_tribal', 'm', '#5a7a3a') : seat === 'am' ? S('foe_quy_sai', 'm', '#3a5058') : S('out_court', 'm', '#3f5f9a');
                man(s, { name: seat === 'yeu' ? 'Yêu lại giữ sổ' : seat === 'am' ? 'Quỷ lại giữ sổ' : 'Tiên lại giữ sổ', look: L, at: back, when: () => 'mo', mo: [{ do: 'tend', s: 10, face: T, say: ['Tên, cảnh giới, nơi ở. Khai cho đúng.', 'Lệnh ở đây, công ở đây, chết thì không ghi.', 'Người sau, bước lên.'], p: 0.35 }, { do: 'idle', s: 4, face: T, carry: 'sach' }] });
                if (!light) for (const q of [-1, 1]) man(s, { name: 'Vệ binh', look: seat === 'yeu' ? S('out_tribal', 'f', '#6a5a3a') : seat === 'am' ? S('foe_quy_sai', 'm', '#2c3c44') : S('out_armor', q < 0 ? 'm' : 'f', '#7a8ab0', '#1b1b22', '#e2bd62'), at: at(s, q * 92, 12), when: () => 'mo', mo: [{ do: 'idle', s: 14, face: T, say: ['Có việc thì vào, không việc thì đi.'], p: 0.08 }] });
            } else if (k === 'tieu') {
                man(s, { name: 'Tiêu đầu', look: S('out_brawler', 'm', '#3f5870'), at: at(s, 20, 8), when: day(6, 23), mo: [{ do: 'idle', s: 7, face: T, say: ['Hộ pháp ở đây không bỏ chủ. Bỏ thì trả lại tiền.', 'Đi Hắc Thị à? Giá gấp đôi.'], p: 0.4 }, { do: 'raise', s: 1.6, face: T }] });
                if (!light) man(s, { name: 'Tiêu sư', look: S('out_martial', 'f', '#5a4a6a'), at: at(s, -70, 30), when: day(6, 20), mo: [{ do: 'work', s: 8, per: 0.9, face: 0 }, { do: 'idle', s: 4, face: T }] });
            } else if (k === 'sach') {
                man(s, { name: 'Lão thủ thư', look: S('npc_elder_m', 'm', '#5a7060', '#e6e2da'), at: back, when: day(5.5, 23), mo: [{ do: 'tend', s: 9, face: T, say: ['Đọc thì đọc, đừng thấm nước bọt lật trang.', 'Quyển này trăm năm mới có người mượn. Người đó chưa trả.'], p: 0.35 }, { do: 'idle', s: 6, face: T, carry: 'sach' }] });
                if (!light) man(s, { name: 'Người đọc sách', look: S('out_scholar', 'f', '#7a9ac0'), at: at(s, 62, 34), when: day(7, 21), mo: [{ do: 'sit', s: 26, face: T, carry: 'cuon', say: ['Câu này nghĩa là gì nhỉ...', 'À. Thì ra mình đọc ngược.'], p: 0.15 }] });
            } else if (k === 'dau') {
                const y = -w0(this.width(k)); const go = (q, o) => man(s, { ...o, at: at(s, q * 34, 0), lift: 66, when: day(7, 22), mo: [{ do: 'work', s: 4 + (q > 0 ? 0.7 : 0), per: 0.8, face: q < 0 ? 0 : Math.PI, fx: 'spark' }, { do: 'hit', s: 0.7, face: q < 0 ? 0 : Math.PI }, { do: 'idle', s: 1.6, face: q < 0 ? 0 : Math.PI, say: ['Chiêu này ngươi học ở đâu?', 'Lại!', 'Chưa thua. Trượt chân thôi.'], p: 0.3 }], dem: [{ do: 'hide', s: 60 }] });
                void y; go(-1, { name: 'Võ giả áo đỏ', look: S('out_martial', 'm', '#a83a2c') }); go(1, { name: 'Võ giả áo lam', look: S('out_martial', 'f', '#3a5a9a') });
                if (!light) for (let i = 0; i < 3; i++) man(s, { name: null, look: S(['out_peasant', 'out_dao', 'out_scholar'][i], i % 2 ? 'f' : 'm', ['#8a7a5a', '#6a8aa0', '#a07a8a'][i]), at: at(s, -70 + i * 66, 62), when: day(8, 21), mo: [{ do: 'idle', s: 6, face: up, say: ['Đánh vào bên trái!', 'Hay!', 'Ta cược cho áo đỏ.', 'Đứng yên cho người sau xem với!'], p: 0.3 }, { do: 'raise', s: 1.2, face: up }], dem: [{ do: 'hide', s: 60 }] });
            } else if (k === 'den') man(s, { name: 'Người bán không mặt', look: S('out_wraith', 'm', '#3a2c50'), at: back, when: () => 'mo', mo: [{ do: 'idle', s: 9, face: T, say: ['Xem thì được. Hỏi nguồn thì không.', 'Trả rồi thì quên ta đi.'], p: 0.35 }] });
            else if (k === 'tinh') { if (!light) man(s, { name: 'Đồng tử giữ thất', scale: 0.74, look: S('out_dao', 'f', '#8aa08a'), at: at(s, 78, 14), when: day(5, 22), mo: [{ do: 'sit', s: 16, face: T, say: ['Nói khẽ thôi, bên trong có người ngồi.'], p: 0.25 }, { do: 'tend', s: 5, face: Math.PI }] }); }
            else if (k === 'san') man(s, { name: 'Thợ săn', look: S('out_tribal', 'm', '#7a5a34'), at: at(s, 58, 16), when: day(5, 20), mo: [{ do: 'tend', s: 8, face: 0, say: ['Dấu chân còn ướt. Nó chưa đi xa.', 'Da này đổi được ba ngày cơm.', 'Con to nhất thì ta để cho ngươi.'], p: 0.3 }, { do: 'idle', s: 4, face: T }] });
            else if (k === 'dan') man(s, { name: 'Người dẫn đường', look: S('out_peasant', 'm', '#5a7a5a'), at: at(s, 56, 12), when: day(5, 21), mo: [{ do: 'idle', s: 8, face: T, say: ['Đường này ta đi bảy lần, về được sáu.', 'Mang thêm nước. Rồi mang thêm nữa.'], p: 0.35 }, { do: 'raise', s: 1.5, face: Math.PI }] });
            else if (k === 'bang' || k === 'yet') { if (!light) for (let i = 0; i < 2; i++) man(s, { name: null, look: S(['out_scholar', 'out_dao'][(i + (k === 'yet')) % 2], i ? 'f' : 'm', ['#6a7aa0', '#a08a5a', '#8a5a6a', '#5a8a7a'][i + (k === 'yet' ? 2 : 0)]), ring: Math.max(0, ring - 1), at: at(s, -26 + i * 50, 34), when: day(7, 21), mo: [{ do: 'idle', s: 9, face: up, say: k === 'bang' ? ['Tên ta đâu nhỉ... À, không có.', 'Hạng nhất lại đổi người rồi.', 'Kẻ này mới mười sáu tuổi thật à?'] : ['Ba trăm linh thạch cho một con sói? Sói gì vậy?', 'Tờ này dán từ năm ngoái. Chắc không ai về nhận.'], p: 0.3 }], dem: [{ do: 'hide', s: 60 }] }); }
            else if (k === 'yeu') { if (!light) man(s, { name: 'Trấn yêu vệ', look: S('out_armor', 'm', '#6a3a34'), at: at(s, 74, 10), when: () => 'mo', mo: [{ do: 'idle', s: 12, face: T, say: ['Con thật to gấp trăm lần cái sọ này.', 'Đi thì đi đông. Đi một mình thì để lại tên.'], p: 0.25 }] }); }
            else if (k === 'an') { if (!light) man(s, { name: 'Đạo nhân giữ hương', look: S('npc_elder_m', 'm', '#7a6a8a', '#d8d4cc'), at: at(s, 52, 18), when: day(4, 22), mo: [{ do: 'bow', s: 5, face: Math.PI }, { do: 'idle', s: 9, face: T, say: ['Đổi đường không phải là đi lùi.', 'Hương cháy thẳng thì lòng còn chưa thẳng đâu.'], p: 0.3 }] }); }
            else if (k === 'nhap') man(s, { name: 'Chấp sự ghi danh', look: S('out_dao', 'm', '#5a7a9a'), at: at(s, 0, -8), when: day(6, 20), mo: [{ do: 'tend', s: 9, face: T, say: ['Đặt tay lên đá, đọc tên, đừng run.', 'Nhập môn thì dễ. Ở lại mới khó.'], p: 0.35 }] });
            else if (k === 'sua') for (let i = 0; i < (light ? 1 : 2); i++) man(s, { name: 'Thợ dựng nhà', look: S('job_cuoc', i ? 'f' : 'm', '#8a7050'), at: at(s, -40 + i * 84, 16), when: day(5.5, 19), mo: [{ do: 'work', s: 9, per: 1.2 + i * 0.2, face: i ? Math.PI : 0, fx: 'dust', say: ['Đưa thêm ngói đây!'], p: 0.15 }, { do: 'idle', s: 3, face: T }] });
            void say; void prop; void folk; void ma;
        });
        function w0(w) { return w * 0.3; }
    }
};

if (typeof window !== 'undefined') {
    Object.assign(window, { QuanXa, qxKind });
    wrapStoryGlobal('sceneSpots', original => loc => QuanXa.arrange(loc, original(loc)));
    /* Dọn chỗ trước, rồi Phòng Ốc mới dựng thêm nhà còn thiếu */
    const decor = sceneDecor;
    sceneDecor = window.sceneDecor = (id, spots) => { const out = decor(id, spots); try { if (!LOCATIONS[id]?.seatOnly && !sceneState.room) QuanXa.clear(LOCATIONS[id], out, spots); } catch (err) { console.warn('QuanXa', err); } return out; };
    const own = ActionField.collectUnits;
    ActionField.collectUnits = function (now) { const out = own.call(this, now); QuanXa.units(this, out, now); return out; };
    const spot = ActionField.drawSpot;
    ActionField.drawSpot = function (g, s, near) { if (!s.qx) spot.call(this, g, s, near); };
    NhipSong.makers.unshift(N => { QuanXa.crew(N); });
}
