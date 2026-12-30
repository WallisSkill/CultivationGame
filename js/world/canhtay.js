/* ===========================================================
   CẢNH VIẾT TAY — bảng dàn cảnh cho các mốc lớn. Lời vẫn lấy từ nhiệm vụ; ở đây chỉ ghi phông, vai phụ, đạo cụ, hiệu ứng và động tác.
   Khóa: '<nhiệm vụ>.<phần>' (mo, ket, boss:<trùm>, truoc:<trùm>, gap:<người>, noi:<nơi>, b<n>, t<n>), thêm '<đạo lộ>/' ở đầu nếu chỉ riêng một đường.
   Mỗi cảnh:
     loc, dien, neo, lech   nơi diễn (bỏ trống: ngay chỗ người chơi đứng)     mau [màu, đậm]   thoi: mưa, tuyết, lửa bay... suốt cảnh
     cho { người: [x, y] }  chỗ đứng     vai { mã: { npc | look | foe | creature | prop, at, ... } }  vai phụ và đạo cụ     xac: kẻ thua nằm lại, không tan
     mo, ket                các nhịp trước câu đầu, sau câu cuối
     khi [[mẫu, nhịp, im]]  câu hợp mẫu thì chạy các nhịp này; nhịp bắt đầu bằng '&' chạy cùng câu, còn lại chạy trước câu; im: bỏ cử chỉ tự động
     doi [[mẫu, cảnh]]      tới câu ấy thì cắt sang phông khác
   Mẫu không khớp lời của đạo lộ đang đi thì tự bỏ qua, nên một cảnh dùng được cho cả năm đường. Nạp trước canhdien.js.
=========================================================== */
const CANH_TAY = (() => {
    const L = (...a) => NPC_LOOK(...a);
    const MAU = {
        dan: [L('m', 1, '#3a2a1e', '#8a7a5a'), L('f', 1, '#2a2020', '#9a6a5a'), L('m', 5, '#c9c9d6', '#6a6455', { beard: true }), L('f', 0, '#3a2a1e', '#6a8a7a')],
        de: [L('m', 2, '#1b1b22', '#7fa6c8', { weapon: 'sword', weaponColor: '#dfeaf4' }), L('f', 1, '#1b1b22', '#8fb6a8', { weapon: 'sword', weaponColor: '#dfeaf4' }), L('m', 0, '#2a2a33', '#7fa6c8'), L('f', 0, '#1b1b22', '#9ab0d0')],
        phi: [L('m', 5, '#1b1b22', '#4a3a30', { weapon: 'saber', weaponColor: '#b8b0a4' }), L('m', 1, '#2a1a12', '#5a3a2a', { weapon: 'saber', weaponColor: '#b8b0a4' })],
        ma: [L('m', 2, '#1b1b22', '#3a2030', { weapon: 'saber', weaponColor: '#c05a5a', aura: '#a8342a' }), L('m', 0, '#c9c9d6', '#2b2b35', { weapon: 'spear', weaponColor: '#c05a5a', aura: '#a8342a' })],
        no: [L('m', 1, '#3a2a1e', '#7a6a54'), L('m', 5, '#8a8a94', '#6a5e4c', { beard: true }), L('f', 1, '#2a2020', '#7a6a5a'), L('m', 2, '#2a2020', '#85745a')],
        binh: [L('m', 0, '#1b1b22', '#c9a24a', { weapon: 'spear', weaponColor: '#e8eef4', crown: 'guan', outfit: 'armor' }), L('m', 0, '#1b1b22', '#8fa6c8', { weapon: 'spear', weaponColor: '#e8eef4', crown: 'guan', outfit: 'armor' })],
        tan: [L('m', 2, '#1b1b22', '#4a6a7a', { weapon: 'sword', weaponColor: '#bfe0ff' }), L('f', 1, '#1b1b22', '#7a5a8a', { weapon: 'sword', weaponColor: '#e0c8ff' }), L('m', 5, '#3a2a1e', '#5a6a4a', { weapon: 'staff', weaponColor: '#a8895a' })],
        quan: [L('m', 0, '#1b1b22', '#8a2f3a', { crown: 'guan' }), L('m', 0, '#c9c9d6', '#2f5f96', { crown: 'guan', beard: true }), L('m', 0, '#1b1b22', '#3a6a4a', { crown: 'guan' })],
        tien: [L('f', 0, '#1b1b22', '#c98aa8'), L('f', 1, '#1b1b22', '#8ab0d0')]
    };
    /* Một đám người: dam('no', [[x, y], ...], chung) => { no0: {...}, no1: {...} } */
    const dam = (kind, spots, rest = {}, id = kind) => Object.fromEntries(spots.map((at, i) => [`${id}${i}`, { look: MAU[kind][i % MAU[kind].length], plain: true, name: '', at, facing: 'me', ...rest }]));
    const vat = (prop, w, at, rest = {}) => ({ prop, w, at, ...rest });
    /* Cả đám cùng làm một việc, người sau chậm hơn người trước một chút */
    const cung = (id, n, op, ...a) => Array.from({ length: n }, (_, i) => [`&+${i ? 0.12 : 0.2}`, op, `${id}${i}`, ...a]);
    /* Quê của nhân vật, tùy xuất thân */
    const QUE = () => ORIGINS[state.origin]?.loc || 'thanh_thuy';
    /* Vài hiệp giao đấu: [ai đánh, ai đỡ, chiêu, hiệu ứng, thêm] */
    const danh = (...hiep) => hiep.map(([a, b, pose, fx, more], i) => [i ? '>0.05' : '>', 'strike', a, b, { pose, fx, back: 24, mag: 8, ...more }]);
    /* Hết nhập vai: người chơi trở lại hình của mình */
    const MINH = { me: { look: undefined, name: undefined, self: true } };
    const khi = (spots, rest = {}) => Object.fromEntries(spots.map((at, i) => [`khi${i}`, { npc: 'ngo_khong', plain: true, name: '', at, scale: 0.56 + (i % 3) * 0.05, facing: 'me', ...rest }]));
    const SU_PHU = { look: L('m', 0, '#f4f0e6', '#6b6558', { beard: true, weapon: 'whisk', weaponColor: '#efe8da' }), name: 'Tổ sư Bồ Đề' };
    const ngay = list => list.map(([t, ...b]) => [String(t).replace('&', ''), ...b]);

    return {
        /* ===== HỒI I — PHÀM GIỚI ===== */
        'm01.b1': {
            khi: [[/lửa cháy/, [['&+0.1', 'tint', '#2a0c04', 0.42, 1.4], ['&+0', 'phen', 'embers', { dur: 60, hold: true }], ['&+0.3', 'show', 'lua0', { dur: 0.6 }], ['&+0', 'show', 'lua1', { dur: 0.6 }], ['&+0.3', 'show', 'dan0', { dur: 0.3 }], ['&+0', 'show', 'dan1', { dur: 0.3 }], ['&+0', 'move', 'dan0', { to: [-120, 60], dur: 1.6, state: 'run' }], ['&+0.2', 'move', 'dan1', { to: [140, 70], dur: 1.7, state: 'run' }], ['&+0.8', 'shake', 5, 0.5]], 1]],
            vai: { lua0: vat('mo_lua', 90, [-190, -76], { hidden: true }), lua1: vat('nslua', 100, [210, -84], { hidden: true }), ...dam('dan', [[-330, -20], [340, -10]], { hidden: true }) }
        },
        'm01.boss:hac_trai_chu': {
            xac: true, mau: ['#2a0c04', 0.3], thoi: 'embers',
            vai: { lua0: vat('mo_lua', 90, [-210, -84]), lua1: vat('nslua', 110, [230, -70]), ...dam('dan', [[-230, 20], [-196, 64], [250, 60]]) },
            khi: [
                [/mái nhà đâu/, [['&+0.1', 'act', 'thuy_ba', 'cry'], ...cung('dan', 3, 'act', 'cry')], 1],
                [/túi bạc/, [['&+0.1', 'move', 'me', { by: [44, 4], dur: 0.8 }], ['&+0.8', 'act', 'me', 'bow', { dur: 1.2 }], ['&+0.3', 'phen', 'item', { at: 'me', shape: 'bundle', color: '#8a84a0', dur: 3 }]], 1],
                [/lên đó|Chôn cất/, [['&+0.2', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1.2 }]]],
                [/ở lại trông/, [['&+0.3', 'act', 'thuy_ba', 'sigh'], ['&+0.4', 'act', 'me', 'bow']]]
            ],
            ket: [['>', 'cam', { x: 0, y: -30, zoom: 1.05, dur: 2 }], ['+0', 'tint', '#0a1024', 0.4, 2]]
        },
        'mc0_2.gap:mac': {
            thoi: 'petals',
            khi: [
                [/chiếc lá màu tím/, [['&+0.2', 'act', 'mac', 'bow', { dur: 1.4 }], ['&+0.7', 'phen', 'item', { at: 'mac', shape: 'leaf', color: '#b07ae0', dur: 3.4 }], ['&+0', 'cam', { x: 60, y: -10, zoom: 2.1, dur: 1.4 }]], 1],
                [/Lão quay đi/, [['&+0.3', 'move', 'mac', { by: [120, -20], dur: 2.6 }], ['&+0.4', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1 }]], 1],
                [/quét sân/, [['&+0.2', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1 }], ['&+1.3', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1 }]], 1]
            ]
        },
        'mon/m02.mo': {
            loc: 'thanh_van', neo: 'plaza', cho: { me: [-160, 60] }, may: { x: -60, y: 0, zoom: 1 },
            mo: [['+0', 'phen', 'cloud_sea', { dur: 14 }], ['+0', 'move', 'me', { to: [0, 0], dur: 6, ease: 'linear' }], ['+0.4', 'cam', { x: 0, y: -40, zoom: 1.35, dur: 4 }]],
            khi: [[/chổi/, [['&+0.2', 'phen', 'petals', { dur: 5, n: 20, color: '#a878d8' }], ['&+0', 'face', 'me', 'left']]]]
        },
        'm02.b1': {
            vai: { ...dam('de', [[-190, -50], [-230, 0], [230, -40], [262, 10]]) },
            khi: [[/ghen đấy/, cung('de', 4, 'act', 'step')], [/nợ con/, [['&+0.2', 'act', 'me', 'bow']]]]
        },
        'm03.boss:thanh_lan': {
            xac: true, mau: ['#0c2414', 0.18],
            khi: [[/ba vết móng/, [['&+0.1', 'move', 'me', { by: [46, 6], dur: 0.8 }], ['&+0.4', 'cam', { x: 100, y: -4, zoom: 2.1, dur: 1.2 }], ['&+0.7', 'act', 'me', 'kneel'], ['&+1.6', 'act', 'me', 'stand']], 1], [/không phải yêu thú/, [['&+0.2', 'act', 'to_dao', 'step']]], [/thẻ đệ tử/, [['&+0.4', 'phen', 'item', { at: 'to_dao', shape: 'scroll', color: '#d8b884', dur: 3 }]]]]
        },
        'm03.boss:lang_phong_1': {
            vai: { ...dam('de', [[-240, -60], [-272, -6], [-250, 60], [262, -60], [292, 0], [268, 64]]) },
            mo: [['>', 'strike', 'me', 'lang_phong', { pose: 'sword_dance', back: 60, mag: 9 }], ['>', 'act', 'lang_phong', 'kneel'], ['+0.2', 'phen', 'item', { at: 'lang_phong', shape: 'sword', dur: 1.6 }], ...ngay(cung('de', 6, 'act', 'start'))],
            khi: [[/Lau máu|kịp nhìn thấy kiếm|sơ ý/, [['+0', 'act', 'lang_phong', 'stand']]], [/luyện kiếm suốt đêm/, [['&+0.1', 'tint', '#050a20', 0.55, 0.8], ['&+0', 'pose', 'me', 'meditate', { dur: 6 }], ['&+0.6', 'pose', 'lang_phong', 'cast', { cast: 'sword_dance', dur: 1.2 }], ['&+1.3', 'pose', 'lang_phong', 'cast', { cast: 'heavy_slash', dur: 1 }], ['&+0.3', 'wfx', 'wind_blade', { at: 'lang_phong', up: 30 }]], 1]]
        },
        'm04.boss:phan_do': {
            xac: true, mau: ['#1a0610', 0.3], thoi: 'embers',
            khi: [
                [/sổ sách tông môn|Ta xé/, [['&+0.3', 'phen', 'item', { at: 'chuong_mon', shape: 'book', color: '#d8b884', dur: 2.6 }]]],
                [/Mây đen thêu/, [['&+0.2', 'cam', { x: 96, y: 0, zoom: 2.1, dur: 1 }]]],
                [/Mặt nạ rơi/, [['&+0.3', 'phen', 'item', { at: 'ke_dich', shape: 'bundle', color: '#f0e8dc', dur: 2.6 }]], 1]
            ]
        },
        'mon/m04.ket': {
            dien: 'dan_phong', loc: 'thanh_van', mau: ['#080616', 0.42], neo: [0, 330],
            cho: { me: [-60, 30], to_dao: [46, 26] }, vai: { ...Object.fromEntries([-150, -110, -70, 70, 110, 150].map((x, i) => [`binh${i}`, vat('phu_binhhoa', 34, [x, -46 + (i % 2) * 14])])) },
            khi: [[/mười hai chiếc bình/, [['&+0.3', 'phen', 'souls', { dur: 5 }], ['&+0', 'shake', 3, 1.4]], 1], [/mở nút/, [['&+0.6', 'phen', 'light', { at: [0, -50], color: '#bfe8ff', r: 150, dur: 5 }], ['&+0.2', 'phen', 'souls', { dur: 5 }], ['&+0', 'act', 'me', 'bow'], ['&+0.4', 'wfx', 'spirit_butterfly', { at: [-90, -40] }], ['&+0.2', 'wfx', 'spirit_butterfly', { at: [90, -40] }]], 1]],
            ket: [['>', 'cam', { x: 0, y: -70, zoom: 1.2, dur: 2.2 }]]
        },
        'm05.boss:hoa_ma_vuong': {
            mau: ['#3a0c04', 0.24], thoi: 'embers',
            khi: [[/cầm lấy mà luyện|Cầm lấy lửa|Cầm lấy ngọn lửa|Lửa này lão quen/, [['&+0.2', 'phen', 'item', { from: 'mac', to: 'me', shape: 'orb', color: '#ff8a3a', dur: 3 }], ['&+0.2', 'phen', 'light', { at: 'me', color: '#ff8a3a', r: 80, dur: 5 }]], 1],
                [/dép không cháy/, [['&+0.1', 'act', 'duong_tieu_hoa', 'start']]],
                [/Lão quay đi/, [['&+0.3', 'move', 'mac', { by: [190, -40], dur: 3.4 }], ['&+0.4', 'phen', 'light', { at: 'me', color: '#ff8a3a', r: 60, dur: 3 }], ['&+2', 'hide', 'mac', { dur: 0.9 }]], 1]]
        },
        'm06.mo': { mau: ['#0a0a1c', 0.4], khi: [[/hạc truyền thư/, [['&+0.1', 'phen', 'item', { from: [240, -240], to: 'me', shape: 'scroll', color: '#ff8a7a', dur: 3.4 }], ['&+2.2', 'act', 'me', 'start']], 1]] },
        'm06.gap:lang_phong': {
            mau: ['#2a0610', 0.3], thoi: 'embers', cho: { lang_phong: [120, -20] },
            vai: { ...dam('ma', [[190, -70], [214, -14], [200, 50], [264, -46], [270, 26]]), ...dam('de', [[-60, 84], [40, 96]], { facing: 'right' }) },
            mo: [['>', 'act', 'de0', 'fall'], ['+0.2', 'act', 'de1', 'fall'], ['+0.2', 'wfx', 'dark_orb', { at: 'lang_phong', up: 30 }], ['+0', 'phen', 'light', { at: 'lang_phong', color: '#a8342a', r: 90, dur: 60, hold: true }]],
            khi: [[/đợi ngàn năm/, [['&+0.2', 'pose', 'lang_phong', 'cast', { cast: 'sky_point', dur: 1.8 }], ['&+0.3', 'wfx', 'shadow_claw', { at: 'lang_phong', up: 30 }], ['&+0', 'shake', 7, 0.6]], 1], [/thành quặng/, [['&+0.3', 'cam', { x: 60, y: -60, zoom: 1.4, dur: 1.6 }]]], [/cổng sau lưng ngươi/, [['&+0.3', 'shake', 9, 1.2]]]]
        },
        'm06.boss:lang_phong_2': {
            mau: ['#2a0610', 0.26], thoi: 'embers', vai: { lang_phong: { npc: 'lang_phong', at: [96, 4], facing: 'me' } },
            mo: [['>', 'strike', 'me', 'lang_phong', { pose: 'leap_strike', lift: 60, back: 80, toss: 40, mag: 12, fx: 'explosion' }], ['>', 'act', 'lang_phong', 'kneel'], ['+0.8', 'act', 'lang_phong', 'stand']],
            khi: [[/chạy về Ma Uyên/, [['+0', 'move', 'lang_phong', { by: [280, -60], dur: 1.1, state: 'run' }], ['+0.6', 'wfx', 'dark_orb', { at: 'lang_phong' }], ['+0', 'hide', 'lang_phong', { dur: 0.5 }]]]],
            doi: [[/giao lại cho|Hai chén đã rót|\(Lời để lại\)/, {
                loc: 'thanh_van', dien: 'dai_dien', neo: 'ngai', lech: [0, 40], mau: ['#0a0a1c', 0.4],
                cho: { me: [-56, 16], to_dao: [70, 22], chuong_mon: [0, -30] }, vai: { chuong_mon: { npc: 'chuong_mon', at: [0, -30], state: 'sit', seat: 0, facing: 'down' }, den0: vat('phu_den', 44, [-130, -60]), den1: vat('phu_den', 44, [130, -60]) },
                mo: [['+0', 'phen', 'light', { at: 'chuong_mon', color: '#ffcf8a', r: 120, dur: 60, hold: true }], ['+0.1', 'act', 'to_dao', 'kneel']],
                khi: [[/Sư phụ!/, [['&+0', 'move', 'me', { to: [-34, -16], dur: 0.5, state: 'run' }], ['&+0.6', 'act', 'me', 'kneel']], 1],
                    [/buông thõng/, [['&+0.3', 'pose', 'chuong_mon', 'idle'], ['&+0', 'act', 'chuong_mon', 'fall'], ['&+1', 'phen', 'item', { at: 'chuong_mon', shape: 'leaf', color: '#8a6a9a', dur: 4 }], ['&+0.3', 'act', 'to_dao', 'cry'], ['&+0', 'cam', { x: 0, y: -26, zoom: 2.2, dur: 2.4 }]], 1],
                    [/mọc ở đâu/, [['+0', 'act', 'me', 'stand']]], [/Tìm đi/, [['+0', 'act', 'to_dao', 'stand']]]],
                ket: [['>', 'cam', { x: 0, y: -60, zoom: 1.2, dur: 2.4 }], ['+0', 'tint', '#04040c', 0.6, 2.2]]
            }]]
        },
        'mon/m06.ket': {
            loc: 'thanh_van', neo: 'plaza', mau: ['#0c1a2c', 0.3], thoi: 'rain', cho: { me: [-60, 20], to_dao: [56, 22] },
            vai: { mo: vat('grave', 74, [0, -34]), ...dam('de', [[-170, 40], [-206, -4], [-190, 84], [176, 44], [212, 0], [190, 86]], { facing: 'up' }) },
            mo: [['+0.2', 'act', 'me', 'kneel'], ['+0', 'act', 'to_dao', 'kneel'], ...ngay(cung('de', 6, 'act', 'bow'))],
            khi: [[/hạ huyệt/, [['&+0.4', 'cam', { x: 0, y: 0, zoom: 1.25, dur: 3 }]], 1], [/cái cột/, [['+0', 'act', 'to_dao', 'stand'], ['+0.3', 'act', 'me', 'stand']]]],
            ket: [['>', 'cam', { x: 0, y: -60, zoom: 1.05, dur: 2.4 }]]
        },
        'm07.boss:tuyet_long': {
            xac: true, thoi: 'snow',
            khi: [[/bay lên trời|bị kéo lên/, [['&+0.3', 'cam', { x: 40, y: -110, zoom: 1.2, dur: 1.8 }], ['&+0', 'phen', 'godray', { at: 'ke_dich', color: '#bfe8ff', w: 90, dur: 4 }]]], [/duy nhất trong bầy/, [['&+0.2', 'act', 'me', 'sigh']]]]
        },
        'm07.ket': { thoi: 'snow', mau: ['#bcd8f0', 0.14], mo: [['+0', 'pose', 'me', 'meditate', { dur: 60 }]], khi: [[/Tuyết phủ/, [['&+0', 'cam', { x: 0, y: -10, zoom: 2.1, dur: 5 }], ['&+0.4', 'phen', 'light', { at: 'me', color: '#bfe8ff', r: 80, dur: 6 }]], 1]] },
        'm08.boss:ma_quan': {
            mau: ['#1a0412', 0.34], thoi: 'embers', xac: true,
            vai: { bia: vat('stele', 90, [0, -150]), bong: { npc: 'lang_phong', name: '', at: [-250, -70], facing: 'me', hidden: true } },
            khi: [
                [/nhớ lời ta/, [['&+0.3', 'cam', { x: 90, y: 4, zoom: 2, dur: 1.2 }]], 1],
                [/ai giữ cái hố/, [['&+0.1', 'show', 'bong', { dur: 1 }], ['&+0', 'cam', { x: -200, y: -50, zoom: 1.6, dur: 1.1 }]], 1],
                [/Ra đây, Lăng Phong/, [['&+0.1', 'face', 'me', 'bong'], ['&+0', 'act', 'me', 'step']], 1],
                [/Không ai trả lời/, [['&+0.2', 'move', 'bong', { by: [-190, -30], dur: 2.8 }], ['&+1.4', 'hide', 'bong', { dur: 1.2 }]], 1],
                [/ngồi xuống cái ghế đá/, [['&+0.2', 'act', 'ke_dich', 'fall']], 1]
            ],
            ket: [['>', 'cam', { x: 0, y: -90, zoom: 1.2, dur: 2 }]]
        },
        'mc7_2.gap:ma_quan': {
            mau: ['#0c0414', 0.5], cho: { ma_quan: [96, -6] }, vai: { ma_quan: { npc: 'ma_quan', at: [96, -6], state: 'sit', seat: 0, facing: 'me' }, bia: vat('stele', 90, [0, -150]) },
            mo: [['+0', 'phen', 'dark_tide', { dur: 6 }], ['+0', 'phen', 'light', { at: 'ma_quan', color: '#8a5ad0', r: 90, dur: 90, hold: true }]],
            khi: [[/chiếc xích treo sẵn/, [['&+0.2', 'phen', 'godray', { at: [0, -40], color: '#d8c8ff', w: 90, dur: 5 }], ['&+0.5', 'fx', 'chain', { from: [-160, -300], to: [-30, -60], color: '#c8b88a', dur: 3.4 }], ['&+0.1', 'fx', 'chain', { from: [160, -300], to: [30, -60], color: '#c8b88a', dur: 3.4 }], ['&+0', 'cam', { x: 0, y: -100, zoom: 1.2, dur: 1.4 }]], 1],
                [/Ta nghe rồi/, [['&+0.1', 'act', 'me', 'bow']]], [/đào được cả trời/, [['&+1.4', 'wfx', 'spirit_fire', { at: 'ma_quan' }], ['&+0.6', 'hide', 'ma_quan', { dur: 1.6 }]], 1]]
        },
        'm09.b1': { mau: ['#0a1024', 0.4], khi: [[/Lôi vân kéo tới/, [['&+0.1', 'cam', { x: 0, y: -120, zoom: 1.05, dur: 1.8 }], ['&+0.4', 'fx', 'lightning', { from: [-200, -400], to: [-160, 20], color: '#bfe0ff', dur: 0.5 }], ['&+0', 'flash', '#e8f4ff', 0.4], ['&+0.7', 'fx', 'lightning', { from: [240, -400], to: [190, 0], color: '#d8c8ff', dur: 0.5 }], ['&+0', 'shake', 9, 0.6]], 1]] },
        'm09.boss:thien_kiep': {
            mau: ['#0a1024', 0.24], thoi: 'rain', vai: { ke_dich: { look: L('m', 0, '#1b1b22', '#2b2b35'), at: [0, -900], loose: true, hidden: true } },
            mo: [['>', 'fx', 'lightning', { from: [20, -420], to: 'me', color: '#e0c8ff', dur: 0.6 }], ['+0', 'flash', '#f0e8ff', 0.5], ['+0', 'shake', 13, 0.8], ['+0', 'wfx', 'lightning', { at: 'me', radius: 80 }], ['+0.1', 'act', 'me', 'kneel'], ['>1.2', 'act', 'me', 'stand'], ['+0', 'wfx', 'levelup', { at: 'me' }], ['+0', 'tint', '#fff0c0', 0.06, 2]],
            khi: [[/cành khô/, [['&+0.3', 'phen', 'item', { from: 'mac', to: 'me', shape: 'broom', dur: 3.4 }]], 1], [/lão đã đi xa/, [['&+0.1', 'move', 'mac', { by: [260, 60], dur: 2.6 }], ['&+1.6', 'hide', 'mac', { dur: 1 }], ['&+0', 'cam', { x: 70, y: 20, zoom: 1.2, dur: 2 }]], 1]]
        },
        'm10.noi:phi_thang': {
            loc: 'phi_thang', neo: 'boss', cho: { me: [0, 0] }, vai: { ...dam('dan', [[-200, 66], [-160, 100], [180, 80], [220, 44]]) },
            mo: [['+0', 'phen', 'godray', { at: 'me', part: 'feet', color: '#fff0c0', w: 130, dur: 90, hold: true }]],
            khi: [[/Cột sáng (từ|xuyên)/, [['&+0.3', 'act', 'me', 'float'], ['&+0', 'shake', 5, 1.2], ...cung('dan', 4, 'act', 'bow'), ['&+0.6', 'cam', { x: 0, y: -60, zoom: 1.1, dur: 2.6 }]], 1], [/bị kéo đi trước cả/, [['&+0.2', 'wfx', 'holy_beam', { at: 'me' }], ['&+0.6', 'wfx', 'levelup', { at: 'me' }]], 1]],
            ket: [['>', 'flash', '#ffffff', 0.9], ['+0', 'fly', 'me', { by: [0, -260], lift: 0, dur: 1 }], ['+0.6', 'fade', 1, 0.6]],
            doi: [
                [/cầm chổi đang ngẩng/, { loc: QUE, neo: 'plaza', thoi: 'petals', cho: { me: [0, -900] }, vai: { me: { player: true, at: [0, -900], loose: true, hidden: true }, mac: { npc: 'mac', at: [0, 0], facing: 'right' } }, may: { x: 0, y: -10, zoom: 1.2 },
                    khi: [[/cầm chổi/, [['&+0.2', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1 }], ['&+1.6', 'face', 'mac', 'up'], ['&+0', 'phen', 'godray', { at: [150, -40], color: '#fff0c0', w: 40, dur: 7 }], ['&+0', 'cam', { x: 30, y: 0, zoom: 1.7, dur: 3 }]], 1]] }],
                [/năm đám sương mù/, { loc: 'hoa_qua', neo: 'plaza', thoi: 'petals', cho: { me: [0, -900] }, vai: { me: { player: true, at: [0, -900], loose: true, hidden: true } }, may: { x: 0, y: 20, zoom: 0.95 },
                    khi: [[/năm đám sương mù/, [['&+0', 'phen', 'cloud_sea', { dur: 9 }], ['&+0', 'cam', { x: 90, y: -30, zoom: 0.9, dur: 9, ease: 'linear' }]], 1], [/ngọn núi đầy đào/, [['&+0', 'cam', { x: 170, y: -70, zoom: 0.95, dur: 6, ease: 'linear' }]], 1]] }],
                [/vòng xích treo/, { loc: 'hai_tam', neo: 'plaza', mau: ['#0a0a24', 0.5], cho: { me: [0, 10] },
                    mo: [['+0', 'act', 'me', 'float'], ['+0', 'phen', 'godray', { at: 'me', part: 'feet', color: '#fff0c0', w: 120, dur: 90, hold: true }]],
                    khi: [[/vòng xích treo/, [['&+0.2', 'fx', 'chain', { from: [-190, -330], to: [-60, -60], color: '#c8b88a', dur: 9 }], ['&+0.2', 'fx', 'chain', { from: [190, -330], to: [60, -60], color: '#c8b88a', dur: 9 }], ['&+0.2', 'fx', 'chain', { from: [0, -360], to: [0, -110], color: '#c8b88a', dur: 9 }], ['&+0', 'cam', { x: 0, y: -90, zoom: 1.25, dur: 1.4 }]], 1], [/muốn quay lại/, [['&+0.2', 'act', 'me', 'shake']], 1], [/tối sầm/, [['&+0.4', 'fade', 1, 1.6]], 1]] }]
            ]
        },

        /* ===== HỒI II — TIÊN GIỚI ===== */
        'mc9_0.mo': {
            loc: 'phi_thang_tri', neo: 'plaza', mau: ['#1a2030', 0.2], cho: { me: [-190, 30] },
            vai: { ban: vat('nsban', 90, [120, -30]), ...dam('no', [[-70, -20], [-30, -16], [10, -20], [50, -16]], { facing: 'right' }), ...dam('binh', [[176, -36], [150, 40]], { facing: 'left' }) },
            mo: [['+0', 'move', 'me', { to: [-120, 24], dur: 2.4 }], ['+0', 'fx', 'chain', { from: 'no0', to: 'no3', color: '#a8a094', dur: 9 }]],
            khi: [[/xích đứng thành hàng/, [['&+0', 'cam', { x: 20, y: -16, zoom: 1.4, dur: 3.5 }], ...cung('no', 4, 'act', 'sigh')], 1]]
        },
        'mc9_0.gap:tien_lai': { mau: ['#1a2030', 0.18], vai: { ...dam('no', [[-120, -56], [-160, -40], [-200, -52], [-240, -36]], { facing: 'right' }), ...dam('binh', [[230, -40], [250, 30]]) } },
        'mc9_0.b1': {
            mau: ['#1a2030', 0.2], vai: { binh0: { look: MAU.binh[0], plain: true, name: 'Giám binh', at: [62, 2], facing: 'me' }, lo: vat('mo_lua', 60, [130, -44]), ...dam('no', [[-150, -50], [-190, -36]], { facing: 'right' }) },
            khi: [[/ấn con dấu/, [['&+0.3', 'pose', 'binh0', 'gesture', { cast: 'palm_push', dur: 1.4 }], ['&+0.5', 'phen', 'light', { at: 'me', color: '#ff5a2a', r: 46, dur: 2.2 }], ['&+0', 'wfx', 'spirit_fire', { at: 'me', up: 30 }], ['&+0.1', 'act', 'me', 'start'], ['&+0', 'shake', 5, 0.4], ['&+0.9', 'act', 'me', 'kneel']], 1], [/Ai đóng dấu/, [['+0', 'act', 'me', 'stand']]], [/chấm đen nhỏ/, [['&+0', 'cam', { x: 0, y: 6, zoom: 2.3, dur: 1.6 }], ['&+0.3', 'act', 'me', 'bow']], 1]]
        },
        'm11.gap:tien_lai': { vai: { ...dam('no', [[-130, -50], [-170, 20], [190, -56], [230, 10]], { facing: 'down' }), ...dam('binh', [[330, -70]]), xe: vat('mo_xe', 70, [210, 70]) }, khi: [[/đếm nữa/, [['&+0.2', 'act', 'tien_lai', 'shake']]], [/học lại cách hy vọng/, [['&+0.2', 'act', 'tien_lai', 'sigh']]]] },
        'm11.b1': { vai: { ...dam('no', [[-110, -50], [-160, -10], [-130, 50], [120, -56], [170, -10], [140, 50]]), xe: vat('mo_xe_day', 74, [230, -50]) }, khi: [[/buông cuốc/, [['&+0.3', 'cam', { x: 0, y: -10, zoom: 1.2, dur: 3 }], ...cung('no', 6, 'act', 'start')], 1]] },
        'm11.boss:doc_cong': {
            xac: true, mau: ['#120a08', 0.24],
            vai: { ...dam('no', [[-140, -56], [-180, 0], [-150, 56], [210, -60], [250, 0], [214, 60]]), xe: vat('mo_xe_day', 74, [300, -40]) },
            mo: [...danh(['ke_dich', 'me', 'heavy_slash', 'hit'])],
            khi: [[/đánh chết đốc công/, cung('no', 6, 'act', 'start')], [/Hắn nói đúng/, [['&+0', 'phen', 'dark_tide', { dur: 3 }]]], [/tin thêm một lần/, [['&+0.2', 'act', 'me', 'bow'], ...cung('no', 6, 'act', 'bow')], 1]]
        },
        'm11.ket': { vai: { ...dam('no', [[-150, -50], [-190, 10], [150, -50], [190, 10], [120, 60]]) }, khi: [[/cuốc lần lượt rơi/, [...cung('no', 5, 'act', 'kneel'), ['&+0', 'shake', 4, 1.2], ['&+0', 'cam', { x: 0, y: -20, zoom: 1.1, dur: 3 }]], 1]] },
        'm12.boss:thien_tuong': {
            xac: true, mau: ['#0a1024', 0.34], vai: { ...dam('tan', [[-170, -50], [-206, 10], [-170, 62]], { facing: 'right' }) },
            mo: danh(['ke_dich', 'me', 'heavy_slash', 'holy_beam'], ['me', 'ke_dich', 'sword_dance', 'wind_blade']),
            khi: [[/Sổ của tên giám sát/, [['+0', 'phen', 'item', { at: 'ke_dich', shape: 'book', color: '#ffe9a0', dur: 3 }]]], [/người của Tán Tiên Minh/, cung('tan', 3, 'act', 'bow')]]
        },
        'm12.ket': { khi: [[/\(Im lặng rất lâu\)/, [['&+0.1', 'act', 'van_nguyet', 'sigh']]]] },
        'mc13_2.b1': {
            loc: 'tien_khoang', dien: 'lan_no', mau: ['#04060e', 0.5], neo: 'plaza',
            vai: { ho: vat('mo_noi', 120, [90, -60]), coc0: vat('tl_cui', 70, [-160, -50]), coc1: vat('tl_cui', 64, [-210, -10]) },
            mo: [['+0', 'phen', 'light', { at: 'ho', color: '#8fe6ff', r: 130, dur: 120, hold: true }]],
            khi: [[/đổ xác tiên nô|một cái mồ|mồ của bạn mình/, [['&+0.3', 'phen', 'souls', { dur: 5 }], ['&+0.2', 'act', 'tien_lai', 'cry']]]]
        },
        'mc13_2.b2': {
            vai: { ...dam('no', [[-120, -56], [-166, -20], [-190, 36], [-130, 70], [150, -60], [196, -20], [214, 34], [150, 74]]) },
            khi: [[/Bỏ cuốc xuống/, [['&+0.2', 'pose', 'me', 'cast', { cast: 'sky_point', dur: 1.6 }], ...cung('no', 8, 'act', 'start')], 1], [/bật khóc/, cung('no', 8, 'act', 'cry'), 1], [/Đuốc sáng dần/, [['&+0.1', 'phen', 'light', { at: 'me', color: '#ffb45a', r: 200, dur: 6 }], ['&+0', 'tint', '#ffd08a', 0.1, 2]]], [/trồng lên/, [['&+0.3', 'act', 'tien_lai', 'laugh']]]]
        },
        'm13.mo': { loc: 'thien_ha', neo: 'plaza', mau: ['#0a1030', 0.26], may: { x: 0, y: -80, zoom: 1 }, khi: [[/tinh quang/, [['&+0', 'cam', { x: 0, y: 0, zoom: 1.3, dur: 4 }], ['&+0', 'phen', 'stars_fall', { dur: 5 }]], 1]] },
        'm13.boss:tinh_giao': { xac: true, mau: ['#0a1030', 0.24], mo: danh(['ke_dich', 'me', 'dragon_claw', 'water_wave']), khi: [[/Trời nứt một đường/, [['&+0.2', 'tint', '#04040c', 0.5, 0.5], ['&+0.4', 'phen', 'sky_split', { dur: 2.6 }], ['&+0.3', 'fx', 'slash', { from: [300, -330], to: [140, 20], color: '#e0f4ff', dur: 1.2 }], ['&+0.4', 'flash', '#eaf6ff', 0.5], ['&+0', 'shake', 14, 1.1]], 1], [/lao về phía ta/, [['&+0', 'act', 'me', 'step']], 1]] },
        'm13.boss:kiem_khi': {
            xa: ['thong_thien'],
            mau: ['#0a1030', 0.28], vai: { ke_dich: { look: L('m', 0, '#1b1b22', '#2b2b35'), at: [0, -900], loose: true, hidden: true } },
            mo: [['>', 'fx', 'slash', { from: [330, -300], to: 'me', color: '#e0f4ff', dur: 0.9 }], ['+0.3', 'flash', '#eaf6ff', 0.45], ['+0', 'shake', 16, 0.9], ['+0', 'wfx', 'sword_burst', { at: 'me', up: 30 }], ['+0', 'move', 'me', { by: [-60, 6], dur: 0.35, state: 'run' }], ['>', 'act', 'me', 'kneel'], ['+0.2', 'phen', 'light', { at: 'me', color: '#bfe8ff', r: 60, dur: 120, hold: true }], ['>1', 'act', 'me', 'stand']],
            khi: [[/kiếm ta thử/, [['&+0', 'cam', { x: 0, y: -120, zoom: 1.2, dur: 1.4 }]]], [/đang ăn vào tim/, [['&+0.2', 'act', 'me', 'sigh']]]]
        },
        'm14.noi:dao_tri': { thoi: 'petals', khi: [[/sợi tơ bạc/, [['&+0.2', 'pose', 'dao_tri_mau', 'gesture', { cast: 'finger', dur: 2.4 }], ['&+0.2', 'fx', 'beam', { from: 'me', to: 'dao_tri_mau', color: '#d8f0ff', width: 4, dur: 2.2 }], ['&+0.4', 'act', 'me', 'start']], 1]] },
        'm14.boss:cu_linh': {
            xac: true, mau: ['#0a0c1c', 0.4], vai: { con: { look: L('f', 1, '#1b1b22', '#c98aa8'), plain: true, name: 'Con gái Thánh Mẫu', at: [190, -40], facing: 'me', hidden: true } },
            mo: danh(['ke_dich', 'me', 'earth_stomp', 'earth_spike', { mag: 13 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 60 }]),
            khi: [[/một thiếu nữ bước ra/, [['&+0.1', 'show', 'con', { dur: 0.6 }], ['&+0.3', 'move', 'con', { to: [70, 40], dur: 1.6 }], ['&+1.4', 'act', 'dao_tri_mau', 'cry'], ['&+0.6', 'move', 'con', { to: [-240, 70], dur: 2, state: 'run' }], ['&+1.3', 'hide', 'con', { dur: 0.5 }]], 1], [/khế ước/, [['&+0.2', 'act', 'dao_tri_mau', 'step']]]]
        },
        'm15.mo': { loc: 'van_tien', neo: 'plaza', vai: { ...dam('no', [[-160, -60], [-200, -10], [-180, 50], [-110, 84], [160, -60], [206, -14], [190, 50], [110, 86]], { facing: 'up' }) }, mo: [['+0', 'cam', { x: 0, y: -10, zoom: 1.05, dur: 2.5 }]], khi: [[/phá xiềng/, [...cung('no', 8, 'act', 'step'), ['&+0', 'shake', 4, 1.4]], 1], [/đào thứ khác/, cung('no', 8, 'act', 'start')]] },
        'm15.b1': { vai: { thien_bong: { foe: 'than_ha', at: [130, -30], facing: 'me' }, ...dam('binh', [[210, -76], [236, -20], [222, 40], [290, -56], [296, 10]]), ...dam('no', [[-130, -50], [-166, 10], [-130, 66]], { facing: 'right' }) }, khi: [[/Thiên Bồng Nguyên Soái đứng/, [['&+0', 'cam', { x: 160, y: -20, zoom: 1.4, dur: 2.4 }]], 1], [/không trả lời/, [['&+0', 'cam', { x: 130, y: -24, zoom: 1.9, dur: 1.6 }], ['&+0.6', 'act', 'thien_bong', 'start']], 1]] },
        'm15.boss:than_ha': {
            xac: true, mau: ['#0a1030', 0.26], vai: { ...dam('no', [[-150, -56], [-190, 0], [-150, 60]], { facing: 'right' }), ...dam('tan', [[-220, -40], [-236, 40]], { facing: 'right' }) },
            mo: danh(['ke_dich', 'me', 'heavy_slash', 'water_wave', { mag: 11 }], ['me', 'ke_dich', 'whirlwind', 'sword_burst'], ['ke_dich', 'me', 'palm_push', 'water_wave', { xa: 'orb', color: '#8fd0ff' }]),
            khi: [[/ống gãy/, [['&+0.1', 'shake', 16, 1.4], ['&+0', 'flash', '#dff4ff', 0.6], ['&+0', 'wfx', 'water_wave', { at: [60, 20], radius: 160 }], ['&+0.2', 'phen', 'stars_fall', { dur: 4 }], ['&+1.8', 'tint', '#04040c', 0.6, 1.4]], 1], [/Đèn hầm tắt rồi/, [['+0', 'tint', '#0a1030', 0.3, 1]]], [/Đi tắm/, [['&+0.2', 'act', 'tien_lai', 'laugh'], ...cung('no', 3, 'act', 'laugh')]]]
        },
        'm16.gap:van_nguyet': {
            mau: ['#0a1024', 0.34], thoi: 'embers', cho: { van_nguyet: [96, 24], tien_lai: [-110, 30] },
            vai: { ...dam('no', [[-160, -40], [-200, 10], [-176, 66], [-240, -30], [-250, 44], [160, 70], [206, 40]], { facing: 'up' }), ...dam('tan', [[170, -36], [214, -6]], { facing: 'up' }), ...dam('binh', [[-110, -170], [-50, -180], [10, -182], [70, -180], [130, -172]], { facing: 'down' }) },
            khi: [[/mở chốt cổng/, [['&+0', 'cam', { x: 0, y: -90, zoom: 1.15, dur: 3 }], ['&+0.6', 'shake', 7, 1.2]], 1], [/không ai đào cho ai/, [['&+0.2', 'pose', 'tien_lai', 'cast', { cast: 'sky_point', dur: 1.6 }], ...cung('no', 7, 'act', 'start'), ['&+0.2', 'cam', { x: 0, y: 0, zoom: 1.1, dur: 1.4 }]], 1]]
        },
        'm16.b1': { thoi: 'embers', mau: ['#0a1024', 0.28], vai: { ...dam('binh', [[150, -50], [190, 0], [160, 54], [230, -30], [240, 36]]), ...dam('no', [[-120, -50], [-160, 6], [-130, 60]], { facing: 'right' }) }, khi: [[/quay giáo/, [['&+0.2', 'move', 'binh0', { to: [-70, -60], dur: 2.2 }], ['&+0.3', 'move', 'binh2', { to: [-60, 74], dur: 2.2 }], ['&+0.2', 'act', 'binh1', 'shake'], ['&+0.2', 'move', 'binh4', { by: [150, 10], dur: 2, state: 'run' }]], 1]] },
        'm16.boss:nam_mon': {
            xac: true, thoi: 'embers', mau: ['#0a1024', 0.24], vai: { ...dam('no', [[-150, -50], [-196, 0], [-160, 60]], { facing: 'up' }), ...dam('tan', [[190, 70], [230, 30]], { facing: 'up' }) },
            mo: danh(['ke_dich', 'me', 'heavy_slash', 'holy_beam', { mag: 11 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 70, mag: 13 }]),
            khi: [[/mở toang/, [['&+0.3', 'shake', 14, 1.4], ['&+0', 'phen', 'godray', { at: [0, -110], color: '#ffe9a0', w: 150, dur: 6 }], ['&+0', 'cam', { x: 0, y: -90, zoom: 1.15, dur: 2.2 }], ...cung('no', 3, 'act', 'start')], 1], [/bước qua Nam Thiên Môn/, [['&+0.1', 'move', 'me', { by: [10, -120], dur: 4 }]], 1], [/những ngôi mộ/, [['&+0', 'act', 'me', 'sigh']], 1]]
        },
        'm16.ket': { thoi: 'embers', vai: { da0: vat('sandrock', 100, [-120, -50]), da1: vat('basalt', 90, [150, -64]), da2: vat('sandrock', 70, [200, 10]) }, khi: [[/nhặt lại một chiếc cuốc/, [['&+0.1', 'shake', 13, 1.2], ['&+0.9', 'act', 'me', 'bow'], ['&+0.4', 'phen', 'item', { at: 'me', shape: 'broom', color: '#b8b0a4', dur: 2.6 }]], 1]] },
        'mc15_0.gap:tien_de': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [-30, 300], tien_de: [0, -128] },
            vai: { tien_de: { npc: 'tien_de', at: [0, -128], state: 'sit', seat: 74 }, ...dam('binh', [[-150, 20], [150, 20], [-150, 130], [150, 130]], { facing: 'down' }) }, may: { x: 0, y: 200, zoom: 1.1 },
            khi: [[/hút vào trong/, [['&+0', 'move', 'me', { to: [-20, 90], dur: 6, ease: 'linear' }], ['&+0', 'cam', { x: 0, y: -60, zoom: 1.2, dur: 5 }]], 1], [/Lại gần đây/, [['&+0.3', 'move', 'me', { to: [-14, 30], dur: 1.8 }]]]]
        },
        'mc15_0.b1': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [-40, 26], tien_de: [0, -128] },
            vai: { tien_de: { npc: 'tien_de', at: [0, -128], state: 'sit', seat: 74 }, ghe: vat('phu_po_ghe_thien', 40, [84, -80]), ...dam('quan', [[-150, 30], [-150, 80], [-150, 130], [150, 30], [150, 80], [150, 130]]) },
            khi: [[/trăm quan vào/, cung('quan', 6, 'act', 'bow'), 1], [/đi qua không khí rồi gãy/, [['&+0.2', 'phen', 'light', { at: 'ghe', color: '#8a5ad0', r: 60, dur: 3 }], ['&+0', 'cam', { x: 60, y: -80, zoom: 1.9, dur: 1.2 }]]], [/thu thuế/, [['&+0.2', 'act', 'me', 'sigh']]]]
        },
        'm17.mo': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [0, 420] }, may: { x: 0, y: 360, zoom: 1.2 }, mau: ['#0a0a1c', 0.2],
            vai: { tien_de: { npc: 'tien_de', at: [0, -128], state: 'sit', seat: 74 } },
            mo: [['+0', 'move', 'me', { to: [0, 250], dur: 4.5, ease: 'linear' }]],
            khi: [[/leo bậc này/, [['&+0', 'move', 'me', { to: [0, 160], dur: 2.4, ease: 'linear' }]]], [/vẫn ngồi trên ngai/, [['&+0', 'cam', { x: 0, y: -90, zoom: 1.5, dur: 4 }]], 1]]
        },
        'm17.gap:tien_de': { dien: 'dien_chau', loc: 'lang_tieu', neo: 'ngai', cho: { me: [-60, 40], tien_de: [0, -128] }, vai: { tien_de: { npc: 'tien_de', at: [0, -128], state: 'sit', seat: 74 } }, khi: [[/quỳ xuống trước khi/, [['&+0.3', 'phen', 'dark_tide', { dur: 4 }], ['&+0', 'tint', '#0a0418', 0.45, 1]]], [/Muốn đánh thì đánh/, [['+0', 'tint', '#ffe9a0', 0.04, 0.6], ['&+0.3', 'phen', 'light', { at: 'tien_de', color: '#ffd479', r: 130, dur: 4 }], ['&+0', 'shake', 6, 0.8]]]] },
        'm17.boss:tien_de': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [-70, 60], tien_de: [70, 40] },
            mo: [...danh(['tien_de', 'me', 'palm_push', 'golden_palm', { xa: 'beam', color: '#ffd479', mag: 11 }], ['me', 'tien_de', 'sword_dance', 'sword_burst'], ['tien_de', 'me', 'heavy_slash', 'dragon_head', { mag: 12 }], ['me', 'tien_de', 'leap_strike', 'explosion', { lift: 80, back: 50, mag: 15 }]), ['>', 'act', 'tien_de', 'kneel']],
            khi: [[/Có thứ từ bên ngoài/, [['&+0.3', 'phen', 'dark_tide', { dur: 4 }]]], [/phiến ngọc nứt ra/, [['+0', 'act', 'tien_de', 'fall'], ['&+0.2', 'shake', 10, 1], ['&+0', 'phen', 'light', { at: [0, -150], color: '#b07aff', r: 170, dur: 7 }], ['&+0', 'wfx', 'void_rift', { at: [0, -150] }], ['&+0', 'cam', { x: 0, y: -110, zoom: 1.4, dur: 2 }]], 1]]
        },
        'm17.boss:nguyen_thuy_phan': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [-70, 50], nguyen_thuy: [60, -20], van_nguyet: [-150, 130] }, mau: ['#1a0a30', 0.16],
            mo: [['+0', 'phen', 'light', { at: [0, -150], color: '#b07aff', r: 150, dur: 90, hold: true }], ...danh(['nguyen_thuy', 'me', 'sky_point', 'holy_beam', { xa: 'beam', color: '#ffe9c0', mag: 12, back: 40 }], ['me', 'nguyen_thuy', 'leap_strike', 'sword_burst', { lift: 70 }], ['nguyen_thuy', 'me', 'palm_push', 'golden_palm', { xa: 'palm', color: '#ffd479', back: 60, mag: 14 }]), ['>', 'act', 'me', 'kneel'], ['>0.6', 'act', 'me', 'stand']],
            khi: [[/Phân thân tan đi/, [['&+0.3', 'wfx', 'spirit_butterfly', { at: 'nguyen_thuy', up: 30 }], ['&+0.2', 'hide', 'nguyen_thuy', { dur: 1.4 }], ['&+0.4', 'phen', 'item', { from: 'nguyen_thuy', to: [0, -110], shape: 'scroll', color: '#fff6e0', dur: 3 }]], 1], [/nhặt trang giấy trắng/, [['&+0.1', 'move', 'me', { to: [-10, -40], dur: 1.2 }], ['&+1', 'phen', 'item', { at: 'me', shape: 'scroll', color: '#fff6e0', dur: 3 }]], 1]]
        },
        'm17.ket': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [0, 40] }, vai: { ...dam('no', [[-120, 90], [-160, 130], [-110, 170], [120, 90], [160, 130], [110, 170]], { facing: 'up' }) },
            mo: [['+0', 'phen', 'light', { at: [0, -160], color: '#b07aff', r: 190, dur: 60, hold: true }]],
            khi: [[/hát một bài ca cũ/, [...cung('no', 6, 'act', 'kneel'), ['&+1.6', 'move', 'me', { to: [54, -70], dur: 3.4 }], ['&+1', 'cam', { x: 0, y: -60, zoom: 1.2, dur: 3 }]], 1]], ket: [['>', 'hide', 'me', { dur: 0.9 }], ['+0', 'wfx', 'void_rift', { at: 'me', up: 30 }]]
        },
        'm17c.noi:lang_tieu': {
            loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [-10, 40] }, mau: ['#1a0a30', 0.2],
            mo: [['+0', 'phen', 'light', { at: [0, -150], color: '#b07aff', r: 200, dur: 120, hold: true }]],
            khi: [[/Sáu đạo tử khí tan vào/, [['&+0.1', 'phen', 'purple_qi', { at: [0, -190], targets: ['me'], dur: 4 }], ['&+0.4', 'wfx', 'levelup', { at: 'me', color: '#b07aff' }], ['&+0', 'act', 'me', 'float']], 1], [/hình ảnh tắt/, [['+0', 'act', 'me', 'stand']], 1], [/bậc thềm đầu tiên/, [['&+0.2', 'move', 'me', { to: [54, -80], dur: 3.4 }], ['&+2', 'flash', '#e8d8ff', 1]], 1]]
        },

        /* ===== HỒI III — THÁNH GIỚI ===== */
        'm18.gap:thai_thanh': {
            loc: 'tu_tieu', dien: 'dai_dien', neo: 'ngai', lech: [0, -110],
            cho: { me: [0, 110], thai_thanh: [-50, -36], nguyen_thuy: [50, -36], thong_thien: [-120, -4], nu_oa: [120, -4], tiep_dan: [-170, 44] },
            vai: { ...Object.fromEntries(['thai_thanh', 'nguyen_thuy', 'thong_thien', 'nu_oa', 'tiep_dan', 'chuan_de'].map((k, i) => [k, { npc: k, at: [[-50, -36], [50, -36], [-120, -4], [120, -4], [-170, 44], [170, 44]][i], state: 'sit', seat: 0 }])), ghe: vat('phu_bodoan', 46, [0, 70], { flat: true }) },
            khi: [[/Ngồi đi nhóc/, [['&+0.4', 'move', 'me', { to: [0, 70], dur: 1.4 }], ['&+1.5', 'pose', 'me', 'meditate']]], [/Tan họp/, [['&+0.6', 'hide', 'thai_thanh', { dur: 0.8 }], ['&+0.2', 'hide', 'nguyen_thuy', { dur: 0.8 }], ['&+0.2', 'hide', 'thong_thien', { dur: 0.8 }], ['&+0.1', 'hide', 'tiep_dan', { dur: 0.8 }], ['&+0.1', 'hide', 'chuan_de', { dur: 0.8 }]]]]
        },
        'm19.boss:thai_thanh': {
            mo: [['+0', 'pose', 'thai_thanh', 'meditate', { dur: 2.6 }], ['+0', 'wfx', 'golden_bell', { at: 'thai_thanh' }], ...danh(['me', 'thai_thanh', 'heavy_slash', 'hit', { back: 0 }], ['me', 'thai_thanh', 'whirlwind', 'sword_burst', { back: 0 }], ['me', 'thai_thanh', 'leap_strike', 'explosion', { lift: 80, back: 16, mag: 12 }])],
            khi: [[/Thái Cực Đồ cho ngươi/, [['&+0.3', 'phen', 'item', { from: 'thai_thanh', to: 'me', shape: 'scroll', color: '#eaf4ff', dur: 3.2 }]], 1], [/nhắm mắt lại/, [['&+0.2', 'pose', 'thai_thanh', 'meditate']], 1]]
        },
        'm20.boss:nguyen_thuy': {
            mo: danh(['nguyen_thuy', 'me', 'sky_point', 'holy_beam', { xa: 'beam', color: '#ffe9c0', back: 34, mag: 12 }], ['me', 'nguyen_thuy', 'sword_dance', 'sword_burst'], ['nguyen_thuy', 'me', 'palm_push', 'golden_palm', { xa: 'palm', color: '#ffd479', back: 40, mag: 13 }], ['me', 'nguyen_thuy', 'leap_strike', 'explosion', { lift: 80, mag: 13 }]),
            khi: [[/Ai đã xóa tên/, [['&+0.2', 'phen', 'golden_scroll', { at: 'nguyen_thuy', names: ['…', '…', '…'], dur: 4 }]]], [/cầm bút mà không ngồi thẳng/, [['&+0.2', 'act', 'nguyen_thuy', 'sigh'], ['&+0.4', 'phen', 'item', { at: 'nguyen_thuy', shape: 'scroll', color: '#fff6e0', dur: 3 }]], 1]]
        },
        'mc20_1.gap:thai_bach': { loc: 'lang_tieu', dien: 'dien_chau', neo: 'ngai', cho: { me: [-40, 26], thai_bach: [56, 34] }, khi: [[/đặt tay lên ngai/, [['&+0.1', 'move', 'me', { to: [-34, -56], dur: 1.4 }], ['&+1', 'phen', 'light', { at: [0, -120], color: '#ffd479', r: 90, dur: 4 }], ['&+0', 'cam', { x: 0, y: -100, zoom: 1.8, dur: 1.6 }]], 1]] },
        'mc20_1.gap:tien_de': {
            loc: 'tu_tieu', dien: 'dai_dien', neo: 'ngai', lech: [0, -60], cho: { me: [-60, 30], tien_de: [30, 20] }, vai: { tien_de: { npc: 'tien_de', at: [30, 20], state: 'sit', seat: 0 }, bo: vat('phu_bodoan', 50, [30, 26], { flat: true }), bo2: vat('phu_bodoan', 66, [0, -70], { flat: true }) },
            khi: [[/tấm bồ đoàn nữa/, [['&+0', 'cam', { x: 0, y: -70, zoom: 2, dur: 1.6 }], ['&+0', 'phen', 'light', { at: 'bo2', color: '#ffe9a0', r: 60, dur: 4 }]], 1], [/bụi dày một tấc/, [['&+0', 'cam', { x: 30, y: 10, zoom: 2.1, dur: 1.6 }]], 1], [/Dao Trì vẫn pha trà/, [['&+0.2', 'act', 'tien_de', 'nod']]]]
        },
        'm21.noi:tu_tieu': {
            khi: [[/Vách Thánh Giới lùi ra/, [['&+0.2', 'shake', 9, 1.6], ['&+0', 'wfx', 'levelup', { at: 'me' }], ['&+0.2', 'phen', 'godray', { at: 'me', color: '#d8c8ff', w: 160, dur: 5 }], ['&+0', 'cam', { x: 0, y: -40, zoom: 1, dur: 3 }]], 1], [/khe nứt rất nhỏ/, [['&+0.1', 'wfx', 'void_rift', { at: [150, -50], up: 20 }], ['&+0', 'phen', 'light', { at: [150, -70], color: '#6a2ad0', r: 80, dur: 12 }], ['&+0', 'tint', '#06040e', 0.4, 1.4], ['&+0', 'cam', { x: 110, y: -40, zoom: 1.7, dur: 1.8 }]], 1], [/Con lùi lại/, [['&+0.2', 'move', 'me', { by: [-34, 8], dur: 0.8 }]]]]
        },
        'm22.boss:thong_thien': {
            mo: danh(['thong_thien', 'me', 'sword_dance', 'sword_burst', { xa: 'swords', color: '#e0f4ff', back: 30, mag: 11 }], ['me', 'thong_thien', 'heavy_slash', 'flying_swords'], ['thong_thien', 'me', 'leap_strike', 'sword_burst', { lift: 70, mag: 13 }], ['me', 'thong_thien', 'whirlwind', 'explosion', { back: 60, mag: 15 }]),
            khi: [[/Đã lắm/, [['&+0.1', 'act', 'thong_thien', 'laugh']], 1], [/Thấy một con mắt/, [['&+0.2', 'tint', '#04040c', 0.45, 0.9], ['&+0.3', 'phen', 'light', { at: [40, -170], color: '#8a5ad0', r: 110, dur: 3.4 }], ['&+0', 'cam', { x: 40, y: -90, zoom: 1.4, dur: 1.2 }]]]]
        },
        'm23.gap:nguyen_thuy': {
            loc: 'tu_tieu', dien: 'dai_dien', neo: 'ngai', lech: [0, -110],
            cho: { me: [0, 90], thai_thanh: [-50, -36], nguyen_thuy: [50, -36], thong_thien: [-120, -4], nu_oa: [120, -4], chuan_de: [170, 44] }, vai: { tiep_dan: { npc: 'tiep_dan', at: [-170, 44], facing: 'right' } },
            khi: [[/cầm đầu đi/, [['&+0.3', 'act', 'thong_thien', 'laugh'], ['&+0.4', 'act', 'thai_thanh', 'nod'], ['&+0', 'act', 'nu_oa', 'nod']]]], ket: [['>', 'cam', { x: 0, y: 10, zoom: 1.1, dur: 1.8 }], ...['thai_thanh', 'nguyen_thuy', 'thong_thien', 'nu_oa', 'tiep_dan', 'chuan_de'].map(k => ['+0.12', 'pose', k, 'cast', { cast: 'sky_point', dur: 2 }]), ['+0.3', 'flash', '#fff6d8', 0.8]]
        },
        'm23.b1': {
            loc: 'tien_khoang', neo: 'plaza', mau: ['#0a0a18', 0.5], cho: { me: [0, 60], tiep_dan: [-150, 20], nu_oa: [110, 30], thong_thien: [160, 70] },
            vai: { ...dam('no', [[-70, -66], [-20, -76], [40, -72], [84, -52], [-116, -44]], { facing: 'down' }), xe: vat('mo_xe', 70, [150, -70]) },
            khi: [[/Sáu đạo Thánh quang/, [...[-190, -110, -30, 50, 130, 210].map((x, i) => [`&+${i ? 0.25 : 0.2}`, 'phen', 'godray', { at: [x, -30 + (i % 2) * 40], color: ['#eaf4ff', '#ffe9a0', '#bfe0ff', '#c8ffd8', '#ffd479', '#ffc8d8'][i], w: 60, dur: 7 }]), ['&+0', 'shake', 11, 1.4], ['&+0', 'tint', '#fff0c0', 0.08, 2], ...cung('no', 5, 'act', 'start')], 1], [/đào mấy vạn năm/, [['&+0.2', 'act', 'nu_oa', 'cry'], ...cung('no', 5, 'act', 'bow')], 1], [/Giờ thì chém/, [['&+0.6', 'pose', 'thong_thien', 'cast', { cast: 'sword_dance', dur: 1.4 }], ['&+0', 'wfx', 'flying_swords', { at: 'thong_thien' }]]]]
        },
        'm23.boss:chuan_tiep': {
            mo: danh(['chuan_de', 'me', 'palm_push', 'golden_palm', { xa: 'palm', color: '#ffd479', back: 30 }], ['me', 'chuan_de', 'leap_strike', 'explosion', { lift: 60, mag: 12 }]), khi: [[/bóng tối không có sao/, [['&+0.1', 'tint', '#04040c', 0.5, 1.2], ['&+0', 'wfx', 'void_rift', { at: [0, 60] }]], 1], [/bước xuống dưới đài sen/, [['&+0.2', 'move', 'me', { by: [0, 60], dur: 2.4 }], ['&+1.6', 'hide', 'me', { dur: 1 }], ['&+0', 'phen', 'godray', { at: 'chuan_de', color: '#ffe9a0', w: 120, dur: 6 }]], 1]]
        },
        'm23.ket': { loc: 'vo_cuong', neo: 'plaza', mau: ['#02020a', 0.62], khi: [[/trái tim ngươi/, [['&+0.3', 'phen', 'light', { at: 'me', color: '#ff8a7a', r: 70, dur: 6 }], ['&+0', 'cam', { x: 0, y: 0, zoom: 2, dur: 5 }]], 1]] },

        /* ===== HỒI IV — THIÊN MA NGOẠI VỰC ===== */
        'mc23_0.gap:ly_khach': { vai: { ban0: vat('nsban', 80, [170, 60]), truong: { look: L('m', 0, '#f0ead8', '#8a6a3a', { beard: true }), plain: true, name: 'Lão Trương', at: [176, 26], facing: 'left' } }, khi: [[/thiếu nửa bát rượu/, [['&+0', 'cam', { x: 150, y: 10, zoom: 1.8, dur: 1.4 }], ['&+0.3', 'act', 'truong', 'shake'], ['&+0.9', 'act', 'truong', 'laugh']], 1], [/đó là lão Trương/i, [['&+0.2', 'act', 'ly_khach', 'laugh']]], [/có canh/, [['&+0.3', 'phen', 'item', { from: 'ly_khach', to: 'me', shape: 'bowl', dur: 2.8 }]], 1]] },
        'm24.mo': { loc: 'van_gioi', neo: 'plaza', mau: ['#04061a', 0.4], may: { x: 0, y: -90, zoom: 0.95 }, khi: [[/xác của những thế giới/, [['&+0', 'cam', { x: 0, y: 0, zoom: 1.25, dur: 5 }], ['&+0', 'phen', 'stars_fall', { dur: 5 }]], 1]] },
        'm24.boss:khoi_loi': { xac: true, mau: ['#04061a', 0.28], mo: danh(['ke_dich', 'me', 'earth_stomp', 'earth_spike', { mag: 12 }], ['me', 'ke_dich', 'whirlwind', 'sword_burst']) },
        'm25.boss:nghiep_long': { mau: ['#06102a', 0.3], mo: danh(['ke_dich', 'me', 'dragon_claw', 'water_wave', { mag: 12 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 80 }]), khi: [[/gương mặt của ngươi/, [['&+0.3', 'fx', 'clones', { of: 'me', n: 7, r: 150, color: '#8fd0ff', dur: 4 }]], 1]] },
        'm25.b2': { mau: ['#06102a', 0.34], vai: { bong: { npc: 'mac', name: '', at: [130, -40], facing: 'left', hidden: true } }, khi: [[/kiếp cầm chổi. Một kiếp/, [['&+0.1', 'show', 'bong', { dur: 1 }], ['&+0.8', 'pose', 'bong', 'gesture', { cast: 'fan_flick', dur: 1 }], ['&+1.2', 'fx', 'clones', { of: 'me', n: 5, r: 130, color: '#8fd0ff', dur: 3 }], ['&+1', 'hide', 'bong', { dur: 1.4 }]], 1]] },
        'm26.b0': { mau: ['#04061a', 0.4], cho: { tam_ma_say: [100, -10] }, vai: { tam_ma_say: { player: true, at: [100, -10], name: 'Tâm Ma', facing: 'me', hidden: true } }, khi: [[/bước lên/, [['&+0.2', 'wfx', 'water_wave', { at: [100, 0], radius: 90 }], ['&+0.3', 'show', 'tam_ma_say', { dur: 1 }], ['&+0', 'phen', 'light', { at: 'tam_ma_say', color: '#a8342a', r: 80, dur: 40 }], ['&+0.2', 'act', 'me', 'start']], 1]] },
        'm26.boss:tam_ma': {
            mau: ['#04061a', 0.32], cho: { tam_ma_say: [96, -4] }, vai: { tam_ma_say: { player: true, at: [96, -4], name: 'Tâm Ma', facing: 'me' }, ke_dich: { look: L('m', 0, '#1b1b22', '#2b2b35'), at: [0, -900], loose: true, hidden: true } },
            mo: [...danh(['tam_ma_say', 'me', 'sword_dance', 'dark_orb'], ['me', 'tam_ma_say', 'sword_dance', 'sword_burst'], ['tam_ma_say', 'me', 'leap_strike', 'shadow_claw', { lift: 60 }], ['me', 'tam_ma_say', 'leap_strike', 'explosion', { lift: 60, back: 50, mag: 14 }]), ['>', 'act', 'tam_ma_say', 'kneel']],
            khi: [[/Tâm Ma tan ra/, [['&+0.2', 'wfx', 'spirit_butterfly', { at: 'tam_ma_say', up: 30 }], ['&+0', 'hide', 'tam_ma_say', { dur: 1.5 }], ['&+0.8', 'phen', 'item', { at: 'tam_ma_say', shape: 'leaf', color: '#b07ae0', dur: 3.4 }]], 1]]
        },
        'm27.b1': { mau: ['#0a0418', 0.3], khi: [[/tách một mảnh hư không/, [['&+0.2', 'pose', 'me', 'cast', { cast: 'twin_palm', dur: 2.6 }], ['&+0.3', 'phen', 'qi_split', { at: 'me', dur: 4 }], ['&+0', 'shake', 9, 1.4], ['&+0.8', 'wfx', 'summon_circle', { at: 'me' }]], 1]] },
        'm27.boss:quy_tac': {
            mau: ['#0a0418', 0.24], khi: [[/vì sao nhỏ thắp lên/, [['&+0.1', 'phen', 'light', { at: [0, -150], color: '#fff6c0', r: 60, dur: 8 }], ['&+0', 'cam', { x: 0, y: -90, zoom: 1.35, dur: 2 }], ['&+0', 'wfx', 'star_rain', { at: 'me' }]], 1], [/Trời của ngươi nhỏ quá/, [['&+0.2', 'act', 'hoang_cong', 'laugh']]]],
            doi: [[/Ngôi sao mới kia/, { loc: 'thanh_van', neo: 'plaza', mau: ['#050a20', 0.55], cho: { me: [0, -900], to_dao: [0, 20] }, vai: { me: { player: true, at: [0, -900], loose: true, hidden: true }, to_dao: { npc: 'to_dao', at: [0, 20], facing: 'up' } }, may: { x: 0, y: -40, zoom: 1.5 }, mo: [['+0', 'phen', 'light', { at: [40, -190], color: '#fff6c0', r: 50, dur: 20 }]] }], [/mọc lên mà không có số/, { mau: ['#0a0418', 0.24], cho: { me: [0, 0] }, khi: [[/không có số/, [['&+0', 'phen', 'light', { at: [0, -150], color: '#fff6c0', r: 70, dur: 9 }], ['&+0', 'cam', { x: 0, y: -50, zoom: 1.4, dur: 2 }]], 1]] }]]
        },
        'm28.noi:than_dinh': { mau: ['#0a0c1c', 0.3], vai: { banh: vat('owwheel', 150, [0, -120]), banh1: vat('owwheel', 100, [-170, -90]), banh2: vat('owwheel', 110, [180, -100]) }, khi: [[/cỗ máy lớn|bánh răng/, [['&+0.2', 'shake', 4, 2], ['&+0', 'cam', { x: 0, y: -70, zoom: 1.15, dur: 2.6 }]], 1]] },
        'm28.boss:than_dinh_ve': {
            mau: ['#06060e', 0.44], xac: true, vai: { den: vat('phu_den', 46, [0, -170]) }, mo: danh(['ke_dich', 'me', 'heavy_slash', 'holy_beam', { mag: 12 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 70, mag: 13 }]),
            khi: [[/ngọn đèn ở cuối|Ngọn đèn ở cuối/, [['&+0.1', 'phen', 'light', { at: 'den', color: '#ffcf8a', r: 90, dur: 6 }], ['&+0', 'cam', { x: 0, y: -110, zoom: 1.6, dur: 2.2 }]], 1]]
        },
        'm28.ket': { loc: 'than_dinh', dien: 'dai_dien', neo: [0, 470], mau: ['#06060e', 0.5], cho: { me: [0, 130] }, vai: { lao: { npc: 'dao_to', name: 'Đạo Tổ', at: [0, -40], state: 'sit', seat: 0, facing: 'down' }, ban: vat('nssach', 80, [0, -6]), den: vat('phu_den', 40, [60, -36]) }, mo: [['+0', 'phen', 'light', { at: 'den', color: '#ffcf8a', r: 110, dur: 60, hold: true }]], khi: [[/ông lão đang mệt/, [['&+0', 'cam', { x: 0, y: -30, zoom: 1.9, dur: 4 }], ['&+1', 'act', 'lao', 'sigh']], 1]] },
        'm29.gap:dao_to': { mau: ['#06060e', 0.34], loc: 'than_dinh', dien: 'dai_dien', neo: [0, 470], cho: { me: [-60, 50], dao_to: [0, -40] }, vai: { dao_to: { npc: 'dao_to', at: [0, -40], state: 'sit', seat: 0, facing: 'down' }, ban: vat('nssach', 80, [0, -6]), den: vat('phu_den', 40, [60, -36]) }, mo: [['+0', 'phen', 'light', { at: 'den', color: '#ffcf8a', r: 110, dur: 120, hold: true }]] },
        'm29.boss:dao_to': {
            mau: ['#06060e', 0.3], vai: { chu: { look: L('m', 0, '#3a2a1e', '#6f6a5c'), plain: true, name: '', at: [170, -46], facing: 'left', hidden: true } },
            mo: [...danh(['dao_to', 'me', 'sky_point', 'void_rift', { xa: 'beam', color: '#c58bff', back: 34, mag: 13 }], ['me', 'dao_to', 'sword_dance', 'sword_burst'], ['dao_to', 'me', 'palm_push', 'chaos_vortex', { xa: 'palm', color: '#d8c8ff', back: 44, mag: 14 }], ['me', 'dao_to', 'leap_strike', 'explosion', { lift: 90, back: 40, mag: 16 }]), ['>', 'act', 'dao_to', 'kneel'], ['>0.8', 'act', 'dao_to', 'stand']],
            khi: [[/được nghỉ/, [['&+0.2', 'act', 'dao_to', 'laugh'], ['&+0', 'phen', 'godray', { at: 'dao_to', color: '#fff0c0', w: 100, dur: 5 }]], 1], [/ngồi cạnh ta một đêm/, [['&+0.1', 'show', 'chu', { dur: 1 }], ['&+1.6', 'phen', 'item', { at: 'chu', shape: 'broom', dur: 2.6 }], ['&+1.6', 'hide', 'chu', { dur: 1.2 }]], 1], [/chân chỉ còn biết đi/, [['&+0.3', 'pose', 'dao_to', 'meditate']]]]
        },
        'm29.ket': { loc: 'thanh_van', neo: 'plaza', cho: { me: [0, -900] }, vai: { me: { player: true, at: [0, -900], loose: true, hidden: true }, to_dao: { npc: 'to_dao', at: [0, 20], facing: 'down' }, ...dam('de', [[-120, 40], [130, 36]]) }, thoi: 'petals', khi: [[/ngẩng lên/, [['&+0.6', 'face', 'to_dao', 'up'], ['&+0', 'phen', 'godray', { at: 'to_dao', color: '#fff0c0', w: 110, dur: 6 }], ['&+0', 'cam', { x: 0, y: -30, zoom: 1.5, dur: 4 }]], 1]] },

        /* ===== HỒI V, VI — HỖN ĐỘN, HỒNG MÔNG ===== */
        'm30.mo': { loc: 'bo_hondon', neo: 'plaza', mau: ['#0a1030', 0.3], may: { x: 0, y: -80, zoom: 0.95 }, khi: [[/cuộn lại thành sóng/, [['&+0', 'phen', 'chaos_vortex', { dur: 6 }], ['&+0', 'cam', { x: 0, y: 0, zoom: 1.25, dur: 5 }]], 1]] },
        'm30.boss:dao_gia_thu': { mo: danh(['vo_danh', 'me', 'palm_push', 'chaos_vortex', { xa: 'orb', color: '#8fe6d0', back: 60, mag: 14 }], ['me', 'vo_danh', 'leap_strike', 'explosion', { lift: 60 }]) },
        'm31.boss:ma_than': { xac: true, mau: ['#140a18', 0.34], vai: { riu: vat('axe', 80, [180, -46], { hidden: true }) }, mo: danh(['ke_dich', 'me', 'earth_stomp', 'earth_spike', { mag: 15 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 90, mag: 15 }]), khi: [[/chiếc rìu gãy/, [['&+0.2', 'wfx', 'death', { at: 'ke_dich' }], ['&+0', 'hide', 'ke_dich', { dur: 1.4 }], ['&+0.4', 'show', 'riu', { dur: 0.8 }], ['&+0', 'cam', { x: 130, y: -30, zoom: 1.7, dur: 1.8 }]], 1]] },
        'm32.boss:vong_ky': { mo: danh(['vong_ky', 'me', 'finger', 'chaos_vortex', { xa: 'beam', color: '#8fe6d0', back: 30, mag: 11 }], ['me', 'vong_ky', 'sword_dance', 'sword_burst'], ['vong_ky', 'me', 'palm_push', 'void_rift', { xa: 'palm', color: '#b0f0e0', back: 40, mag: 13 }], ['me', 'vong_ky', 'leap_strike', 'explosion', { lift: 80, mag: 14 }]), khi: [[/ngồi đây giữ am/, [['&+0.2', 'pose', 'vong_ky', 'meditate']]]] },
        'm33.gap:vo_danh': { cho: { vo_danh: [96, -4] }, vai: { ban: vat('phu_banco', 70, [48, 16]) }, khi: [[/Sợ bước qua/, [['&+0.2', 'act', 'vo_danh', 'sigh']]]] },
        'm33.boss:vo_danh': {
            vai: { ban: vat('phu_banco', 70, [40, 60]) },
            mo: danh(['vo_danh', 'me', 'sky_point', 'chaos_vortex', { xa: 'orb', color: '#8fe6d0', back: 40, mag: 14 }], ['me', 'vo_danh', 'whirlwind', 'sword_burst'], ['vo_danh', 'me', 'palm_push', 'void_rift', { xa: 'beam', color: '#d8c8ff', back: 50, mag: 15 }], ['me', 'vo_danh', 'leap_strike', 'explosion', { lift: 90, back: 50, mag: 17 }]),
            khi: [[/Một cây chổi nhỏ/, [['&+0.3', 'phen', 'item', { at: 'me', shape: 'broom', dur: 3 }]], 1], [/ngồi xuống giữa Hải Tâm/, [['&+0.2', 'pose', 'me', 'meditate', { dur: 9 }], ['&+0.4', 'phen', 'purple_qi', { at: [0, -200], targets: ['me'], dur: 5 }], ['&+0.4', 'wfx', 'levelup', { at: 'me', color: '#b07aff' }], ['&+0', 'cam', { x: 0, y: -40, zoom: 1.3, dur: 3 }]], 1], [/Bàn cờ còn nguyên/, [['&+0.3', 'move', 'vo_danh', { to: [84, 50], dur: 1.4 }], ['&+1.4', 'act', 'vo_danh', 'bow'], ['&+0.9', 'act', 'vo_danh', 'laugh']], 1]]
        },
        'm34.noi:tu_khi': { thoi: 'petals', mau: ['#2a1048', 0.14], mo: [['+0', 'cam', { x: 0, y: -40, zoom: 1, dur: 1 }]], khi: [[/hít một hơi/, [['&+0.2', 'phen', 'purple_qi', { at: [0, -200], targets: ['me'], dur: 4 }], ['&+0.4', 'wfx', 'levelup', { at: 'me', color: '#b07aff' }]], 1], [/Có ai không/, [['&+0', 'cam', { x: 0, y: -20, zoom: 0.95, dur: 2.4 }]], 1], [/ngắt một ngọn cỏ/, [['&+0.2', 'act', 'me', 'bow'], ['&+0.6', 'phen', 'item', { at: 'me', shape: 'leaf', color: '#c58bff', dur: 3 }]], 1]] },
        'm35.noi:co_thu': { mau: ['#2a1048', 0.14], khi: [[/trồng một cái cây/, [['&+0.2', 'act', 'me', 'kneel'], ['&+1', 'phen', 'light', { at: [0, -60], color: '#c58bff', r: 150, dur: 6 }], ['&+0.6', 'act', 'me', 'stand'], ['&+0', 'cam', { x: 0, y: -100, zoom: 0.95, dur: 3.4 }]], 1], [/Một chiếc lá rơi/, [['&+0', 'phen', 'petals', { dur: 7, n: 14, color: '#b07ae0' }], ['&+0.2', 'phen', 'item', { from: [60, -260], to: 'me', shape: 'leaf', color: '#b07ae0', dur: 5 }]], 1]] },
        'm35.gap:thai_thanh': {
            loc: 'tu_tieu', dien: 'dai_dien', neo: 'ngai', lech: [0, -90], cho: { me: [-50, 40], thai_thanh: [0, -50], tien_de: [90, 60] },
            vai: { thai_thanh: { npc: 'thai_thanh', at: [0, -50], state: 'sit', seat: 0, facing: 'down' }, tien_de: { npc: 'tien_de', at: [90, 60], state: 'sit', seat: 0 } },
            khi: [[/thả một sợi tử khí/, [['&+0.2', 'pose', 'me', 'gesture', { cast: 'finger', dur: 2 }], ['&+0.3', 'phen', 'purple_qi', { at: 'me', targets: ['tien_de'], dur: 3 }], ['&+1.6', 'pose', 'tien_de', 'idle'], ['&+0', 'wfx', 'levelup', { at: 'tien_de', color: '#b07aff' }]], 1], [/hàng trước mà ngồi/, [['&+1', 'move', 'tien_de', { to: [54, -30], dur: 2 }]]]]
        },
        'm36.noi:chua_te': { mau: ['#1a0a30', 0.2], vai: { ngai: vat('phu_po_ngairong_thien', 130, [0, -50], { hidden: true }) }, mo: [], khi: [[/dựng một chiếc ngai/, [['&+0.2', 'shake', 7, 0.9], ['&+0', 'show', 'ngai', { dur: 0.8 }], ['&+0', 'wfx', 'holy_beam', { at: 'ngai' }], ['&+0', 'cam', { x: 0, y: -40, zoom: 1.4, dur: 2 }]], 1], [/không có ai để nói chuyện/, [['+0', 'show', 'ngai', { dur: 0.1 }], ['&+0', 'cam', { x: 0, y: -40, zoom: 0.95, dur: 4 }]], 1], [/Bóng nào cũng mang mặt/, [['&+0.1', 'fx', 'clones', { of: 'me', n: 8, r: 150, color: '#b07aff', dur: 5 }]], 1], [/tiếng chổi quét/, [['&+0', 'phen', 'petals', { dur: 5, n: 18, color: '#a878d8' }]], 1]] },

        /* ===== HỒI VII — CHUNG NGUYÊN ===== */
        'm37.noi:truong_ha': { mau: ['#0a1030', 0.24], vai: { bong: { npc: 'mac', name: '', at: [150, -50], facing: 'left', hidden: true }, be: { look: L('m', 2, '#1b1b22', '#8a7a5a'), plain: true, name: '', at: [96, -30], scale: 0.7, facing: 'right', hidden: true } }, khi: [[/mọi kiếp của ngươi/, [['&+0', 'cam', { x: 0, y: -50, zoom: 1, dur: 3 }], ['&+0', 'phen', 'rivers', { dur: 6 }]], 1], [/kiếp đầu tiên/, [['&+0.1', 'show', 'be', { dur: 0.8 }], ['&+0.3', 'show', 'bong', { dur: 0.8 }], ['&+0.4', 'pose', 'bong', 'gesture', { cast: 'fan_flick', dur: 1 }], ['&+0', 'cam', { x: 100, y: -30, zoom: 1.7, dur: 1.6 }]], 1], [/ngẩng lên hỏi/, [['&+0.2', 'face', 'be', 'bong'], ['&+0.4', 'act', 'bong', 'bow']], 1]] },
        'm37.gap:to_dao': { khi: [[/ăn hết ba bát/, [['&+0.1', 'phen', 'item', { from: 'to_dao', to: 'me', shape: 'bowl', dur: 2.6 }], ['&+1.4', 'act', 'to_dao', 'laugh']], 1]], thoi: 'petals' },
        'm38.noi:chung_dai': { mau: ['#0c0a1c', 0.3], vai: { ghe: vat('phu_po_ghe_no', 46, [60, -30]), choi: { prop: 'phu_giakiem_s', w: 14, at: [92, -28], hidden: true } }, mo: [['+0', 'phen', 'light', { at: 'ghe', color: '#ffe9a0', r: 80, dur: 90, hold: true }]], khi: [[/chiếc ghế trống/, [['&+0', 'cam', { x: 50, y: -24, zoom: 1.9, dur: 2.6 }], ['&+0.6', 'phen', 'item', { at: [96, -40], shape: 'broom', dur: 5 }]], 1], [/chiếc lá tím/, [['&+0.2', 'phen', 'item', { at: [96, -40], shape: 'leaf', color: '#b07ae0', dur: 4 }]], 1], [/Mặt ghế còn ấm/, [['&+0.1', 'move', 'me', { by: [26, -8], dur: 1 }], ['&+0.8', 'act', 'me', 'bow']], 1]] },
        'm38.gap:mac': { thoi: 'petals', khi: [[/Con đến rồi/, [['&+0.2', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1.2 }]]], [/mấy vạn kiếp/, [['&+0.2', 'act', 'mac', 'laugh']]], [/cầm chổi hay ngồi ghế/, [['&+0.3', 'phen', 'item', { from: 'mac', to: 'me', shape: 'broom', dur: 3.4 }]], 1]] },
        'm39.noi:chung_dai': {
            mau: ['#0a0418', 0.34], vai: { ...Object.fromEntries(['vong_ky', 'vo_danh', 'thich_thien', 'am_duong', 'hd_vo_thuc', 'hd_thu_cuu'].map((k, i) => [k, { npc: k, at: [[-200, 30], [-150, 70], [-70, 96], [80, 96], [150, 66], [200, 26]][i], facing: 'me', hidden: true }])) }, may: { x: 0, y: 10, zoom: 1.2 },
            khi: [[/nuốt các Giới/, [['&+0.1', 'phen', 'chaos_vortex', { at: 'me', dur: 6 }], ['&+0', 'shake', 12, 2], ['&+0', 'cam', { x: 0, y: -20, zoom: 1, dur: 3 }]], 1], [/Sáu Đạo Giả bước lên/, [['&+0.1', 'show', 'vong_ky', { dur: 0.5 }], ['&+0.25', 'show', 'vo_danh', { dur: 0.5 }], ['&+0.25', 'show', 'thich_thien', { dur: 0.5 }], ['&+0.25', 'show', 'am_duong', { dur: 0.5 }], ['&+0.25', 'show', 'hd_vo_thuc', { dur: 0.5 }], ['&+0.25', 'show', 'hd_thu_cuu', { dur: 0.5 }], ['&+0', 'cam', { x: 0, y: 30, zoom: 1.15, dur: 2 }]], 1]]
        },
        'm39.boss:cs_9': {
            mau: ['#0a0418', 0.36], vai: { ke_dich: { look: L('m', 0, '#1b1b22', '#2b2b35'), at: [0, -900], loose: true, hidden: true }, ...Object.fromEntries(['vong_ky', 'vo_danh', 'thich_thien', 'am_duong', 'hd_vo_thuc', 'hd_thu_cuu'].map((k, i) => [k, { npc: k, at: [[-200, 10], [-150, 66], [-70, 94], [80, 94], [150, 62], [200, 6]][i], facing: 'me' }])) }, may: { x: 0, y: 10, zoom: 1.15 },
            mo: [['>', 'pose', 'me', 'cast', { cast: 'earth_stomp', dur: 1 }], ['+0.3', 'wfx', 'chaos_vortex', { at: 'me', radius: 220 }], ['+0', 'shake', 17, 1], ['+0', 'flash', '#e8d8ff', 0.5], ...['vong_ky', 'vo_danh', 'thich_thien', 'am_duong', 'hd_vo_thuc', 'hd_thu_cuu'].map(k => ['+0.08', 'act', k, 'fall'])],
            khi: [[/ngã xuống quanh Đài/, [['&+0', 'cam', { x: 0, y: 20, zoom: 1.05, dur: 4 }]], 1]]
        },
        'm39.boss:cs_10': { mau: ['#0a0418', 0.3], vai: { ke_dich: { look: L('m', 0, '#1b1b22', '#2b2b35'), at: [0, -900], loose: true, hidden: true }, ...dam('dan', [[-150, -40], [-190, 20], [-140, 76]]), ...dam('no', [[150, -40], [196, 20], [146, 76]]), ...dam('de', [[-60, 100], [60, 100]]) }, mo: [['>', 'act', 'me', 'kneel']], khi: [[/chúng sinh dừng lại/, [['&+0', 'cam', { x: 0, y: 14, zoom: 1.1, dur: 3 }]], 1], [/nhả các Giới ra/, [['+0', 'act', 'me', 'stand'], ['&+0.1', 'phen', 'purple_qi', { at: 'me', targets: ['dan0', 'no0', 'dan1', 'no1', 'de0', 'de1'], dur: 4 }], ['&+0', 'tint', '#fff0c0', 0.08, 2.4], ['&+0', 'phen', 'petals', { dur: 8, n: 30, color: '#a878d8' }]], 1]] },
        'm40.b1': { mau: ['#06040e', 0.44], khi: [[/tan vào nhau/, [['&+0.1', 'phen', 'chaos_vortex', { dur: 6 }], ['&+0', 'shake', 10, 2]], 1], [/Từng món một tách khỏi/, [['&+0.1', 'wfx', 'flying_swords', { at: 'me' }], ['&+0.2', 'phen', 'item', { from: 'me', to: [140, -40], shape: 'sword', dur: 3 }], ['&+0.2', 'phen', 'item', { from: 'me', to: [-140, -40], shape: 'orb', color: '#8fe6d0', dur: 3 }], ['&+0.2', 'phen', 'item', { from: 'me', to: [0, -130], shape: 'bundle', dur: 3 }]], 1]] },
        'm40.boss:hu_ten': { mau: ['#06040e', 0.4], vai: { ke_dich: { player: true, at: [100, -4], facing: 'me', name: '' } }, mo: danh(['ke_dich', 'me', 'sword_dance', 'sword_burst'], ['me', 'ke_dich', 'sword_dance', 'sword_burst'], ['ke_dich', 'me', 'leap_strike', 'explosion', { lift: 80, mag: 14 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 80, back: 50, mag: 16 }]), khi: [[/lùi lại một bước/, [['&+0.2', 'move', 'ke_dich', { by: [30, 0], dur: 0.8 }], ['&+1.4', 'hide', 'ke_dich', { dur: 1.4 }], ['&+0', 'cam', { x: 0, y: -100, zoom: 1.2, dur: 2.6 }]], 1]] },
        'm40.boss:hu_vo': { mau: ['#06040e', 0.46], khi: [[/chỉ nhìn xuống/, [['&+0.2', 'cam', { x: 0, y: -130, zoom: 1.1, dur: 3 }], ['&+0', 'phen', 'light', { at: [0, -230], color: '#c58bff', r: 130, dur: 7 }]], 1]] },

        /* Ba kết cục */
        'ending.ngoi': { loc: 'chung_dai', neo: 'plaza', mau: ['#0c0a1c', 0.34], cho: { me: [-60, 30] }, vai: { ghe: vat('phu_po_ghe_no', 50, [0, -34]), be: { look: L('m', 2, '#1b1b22', '#8a7a5a'), plain: true, name: '', at: [-260, 70], scale: 0.7, facing: 'right', hidden: true } }, khi: [[/Ngươi ngồi xuống/, [['&+0.2', 'move', 'me', { to: [0, -28], dur: 2 }], ['&+2', 'pose', 'me', 'sit'], ['&+0', 'phen', 'light', { at: 'me', color: '#ffe9a0', r: 110, dur: 20 }], ['&+0', 'cam', { x: 0, y: -40, zoom: 1.7, dur: 3 }]], 1], [/là người đợi/, [['&+0', 'cam', { x: 0, y: -10, zoom: 1, dur: 5 }], ['&+1.6', 'show', 'be', { dur: 1 }], ['&+0', 'move', 'be', { to: [-120, 50], dur: 3.4 }]], 1]], ket: [['>', 'fade', 1, 1.6]] },
        'ending.pha': { loc: 'chung_dai', neo: 'plaza', mau: ['#0c0a1c', 0.3], cho: { me: [-60, 30] }, vai: { ghe: vat('phu_po_ghe_no', 50, [0, -34]) }, khi: [[/đập vỡ Chung Nguyên Đài/, [['&+0.2', 'pose', 'me', 'cast', { cast: 'earth_stomp', dur: 1.2 }], ['&+0.4', 'shake', 18, 2], ['&+0', 'flash', '#ffffff', 0.7], ['&+0', 'wfx', 'explosion', { at: 'ghe', radius: 160 }], ['&+0', 'hide', 'ghe', { dur: 0.3 }], ['&+0', 'wfx', 'earth_spike', { at: [80, 20], radius: 120 }], ['&+0.4', 'phen', 'rivers', { dur: 7 }], ['&+0', 'cam', { x: 0, y: -30, zoom: 1, dur: 3 }]], 1]], doi: [[/Không ai ngồi trên đạo/, { loc: QUE, neo: 'plaza', cho: { me: [0, -900] }, thoi: 'petals', vai: { me: { player: true, at: [0, -900], loose: true, hidden: true }, ...dam('no', [[-120, -20], [-70, 30], [0, -10], [70, 34], [130, -20]], { facing: 'down' }), go0: vat('tl_cui', 70, [-190, 0]), go1: vat('nskien', 60, [190, 20]) }, may: { x: 0, y: 0, zoom: 1.1 }, khi: [[/tự học cách sống/, [...cung('no', 5, 'act', 'laugh'), ['&+0', 'cam', { x: 0, y: -40, zoom: 1.35, dur: 4 }], ['&+0', 'phen', 'godray', { at: [20, 0], color: '#fff0c0', w: 160, dur: 9 }]], 1]], ket: [['>', 'fade', 1, 1.6]] }]] },
        'ending.ve': { loc: QUE, neo: 'plaza', thoi: 'petals', cho: { me: [-160, 30] }, vai: { mac: { npc: 'mac', at: [70, -6], facing: 'left' } }, mo: [['+0', 'move', 'me', { to: [-20, 10], dur: 4 }], ['+1', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1.2 }]], doi: [[/Thư của đệ đâu/, { loc: 'thanh_van', neo: 'plaza', thoi: 'petals', cho: { me: [-60, 30] }, vai: { to_dao: { npc: 'to_dao', at: [56, 10], facing: 'me' }, ...dam('de', [[-170, -40], [190, -40], [220, 30]]) }, khi: [[/Thư của đệ đâu/, [['&+1.2', 'act', 'to_dao', 'laugh'], ['&+0.6', 'act', 'me', 'laugh'], ['&+0', 'cam', { x: 0, y: 0, zoom: 1.7, dur: 2.6 }]], 1]], ket: [['>', 'cam', { x: 0, y: -80, zoom: 1, dur: 3.4 }], ['+1.4', 'fade', 1, 2]] }]] },

        /* ===== NHẬP VAI — TÔN NGỘ KHÔNG ===== */
        'hh_wk_1.mo': { thoi: 'petals', vai: khi([[-150, -40], [180, -46], [200, 30]]), khi: [[/Nhổ một sợi lông/, [['&+0.3', 'pose', 'ngo_khong', 'gesture', { cast: 'finger', dur: 1.2 }], ['&+0.6', 'phen', 'item', { from: 'ngo_khong', to: 'me', shape: 'leaf', color: '#ffe08a', dur: 3.2 }]], 1], [/hòn đá tới Linh Sơn/, [['&+0.3', 'act', 'ngo_khong', 'laugh']], 1]], ket: [['>', 'fx', 'clones', { of: 'ngo_khong', n: 6, r: 120, color: '#ffe08a', dur: 1.8 }], ['+0.2', 'wfx', 'levelup', { at: 'me', color: '#ffe08a' }], ['+0.4', 'flash', '#fff0c0', 0.8]] },
        'hh_wk_1.b0': {
            xa: ['ngo_khong'], mau: ['#0c0a14', 0.3], vai: { long0: vat('nsgia', 90, [-130, -50]), long1: vat('nsgia', 90, [150, -56]), long2: vat('nsgia', 80, [210, 6]), ...khi([[-130, -36], [-104, -40], [150, -42], [176, -40], [212, 18]]), gia: { npc: 'ngo_khong', plain: true, name: 'Khỉ già', at: [70, 20], scale: 0.86, facing: 'me' } },
            khi: [[/không con nào kêu/, [['&+0', 'cam', { x: -60, y: -30, zoom: 1.8, dur: 2 }]], 1], [/khỉ già khai/, [['&+0.2', 'act', 'gia', 'bow']], 1], [/phá lồng/, [['&+0.1', 'pose', 'me', 'cast', { cast: 'whirlwind', dur: 0.9 }], ['&+0.3', 'wfx', 'explosion', { at: 'long0', up: 20 }], ['&+0', 'hide', 'long0', { dur: 0.3 }], ['&+0.3', 'wfx', 'explosion', { at: 'long1', up: 20 }], ['&+0', 'hide', 'long1', { dur: 0.3 }], ['&+0', 'hide', 'long2', { dur: 0.3 }], ['&+0', 'shake', 9, 0.7], ...[0, 1, 2, 3, 4].map(i => ['&+0.1', 'move', `khi${i}`, { by: [i % 2 ? 90 : -90, 60], dur: 1.3, state: 'run' }]), ['&+1.4', 'act', 'khi0', 'bow'], ['&+0.1', 'act', 'khi3', 'bow']], 1]]
        },
        'hh_wk_1.b1': {
            xa: ['ngo_khong'], vai: { su: { ...SU_PHU, at: [190, -60], facing: 'me', hidden: true }, cay: vat('willow', 130, [0, 6], { hidden: true }), ...dam('de', [[-110, -40], [-140, 14], [-104, 60], [110, 56]]) },
            khi: [[/hóa thành cây tùng/, [['&+1.6', 'pose', 'me', 'cast', { cast: 'seal', dur: 0.9 }], ['&+0.7', 'wfx', 'buff_aura', { at: 'me' }], ['&+0.1', 'hide', 'me', { dur: 0.2 }], ['&+0', 'show', 'cay', { dur: 0.3 }], ...cung('de', 4, 'act', 'laugh')], 1], [/Sư phụ đi ra/, [['&+0', 'show', 'su', { dur: 0.4 }], ['&+0', 'move', 'su', { to: [84, -10], dur: 2 }], ['&+1.8', 'hide', 'cay', { dur: 0.3 }], ['&+0', 'show', 'me', { dur: 0.2 }], ['&+0', 'wfx', 'splash', { at: 'me' }], ['&+0.3', 'act', 'me', 'bow'], ...cung('de', 4, 'act', 'start')], 1], [/phép không có lỗi/, [['&+0.3', 'act', 'su', 'shake']], 1]]
        },
        'hh_wk_2.mo': { nhap: 1, vai: { ...dam('binh', [[-130, -90], [130, -90], [190, -40]]) }, khi: [[/đập ấn/, [['&+0.6', 'phen', 'item', { at: 'me', shape: 'bundle', color: '#ffd479', dur: 1.6 }], ['&+0.9', 'pose', 'me', 'cast', { cast: 'heavy_slash', dur: 0.9 }], ['&+0.3', 'wfx', 'explosion', { at: 'me', dx: 40, up: 10 }], ['&+0', 'shake', 9, 0.6]], 1]] },
        'hh_wk_2.boss:hh_thien_binh': {
            mau: ['#fff0c0', 0.04], vai: { ...dam('binh', [[140, -50], [190, 0], [160, 56]], { facing: 'me' }), dt: { npc: 'dong_tu', name: 'Tiên đồng giữ vườn', at: [120, 20], facing: 'me', hidden: true } },
            mo: [...danh(['me', 'binh0', 'whirlwind', 'golden_palm', { fall: true, toss: 40 }], ['me', 'binh1', 'heavy_slash', 'explosion', { fall: true, toss: 50 }], ['me', 'binh2', 'leap_strike', 'golden_palm', { fall: true, toss: 40, lift: 60 }])],
            doi: [[/Trong vườn Bàn Đào/, {
                loc: 'dao_tri', neo: 'plaza', thoi: 'petals', cho: { me: [-60, 20] }, vai: { c0: vat('plum', 170, [-150, -50]), c1: vat('plum', 180, [140, -70]), c2: vat('plum', 150, [230, 10]), dt: { npc: 'dong_tu', name: 'Tiên đồng giữ vườn', at: [60, 20], facing: 'me' } },
                khi: [[/giữ vườn run quá/, [['&+0.1', 'act', 'dt', 'kneel']], 1], [/cắn một miếng/, [['&+0.1', 'phen', 'item', { at: 'me', shape: 'orb', color: '#ff9ab0', dur: 2.8 }], ['&+2', 'act', 'me', 'sigh']], 1], [/ăn hết cả vườn/, [['&+0.2', 'pose', 'me', 'cast', { cast: 'whirlwind', dur: 0.9 }], ['&+0', 'wfx', 'petal_storm', { at: 'me', radius: 160 }]], 1]]
            }]]
        },
        'hh_wk_2.truoc:hh_duong_tien': {
            loc: 'nam_thien_mon', neo: 'plaza', cho: { me: [-80, 16], duong_tien: [110, -4] }, vai: { ...dam('binh', [[60, -60], [170, -60], [220, -10], [200, 54]], { facing: 'me' }) }, mau: ['#0a1430', 0.14],
            loi: [['narr', 'Thiên binh rẽ ra hai bên. Một người áo bạc bước tới, con chó đen đi sát gót. Giữa trán hắn có con mắt thứ ba, đang nhắm.'], ['me', 'Bắt ta mà chỉ dắt theo một con chó thôi à?'], ['duong_tien', 'Dắt nhiều thì chật chỗ đánh.'], ['me', 'Hay! Trên trời này có mỗi ngươi nói được một câu nghe lọt tai.']],
            khi: [[/bước tới/, [['&+0', 'cam', { x: 100, y: -10, zoom: 1.7, dur: 2.4 }]], 1], [/nghe lọt tai/, [['&+0.2', 'act', 'me', 'laugh']], 1]], ket: danh(['me', 'duong_tien', 'leap_strike', 'golden_palm', { lift: 80, back: 14, mag: 13 }])
        },
        'hh_wk_2.boss:hh_duong_tien': {
            xa: ['ngo_khong'], vai: { mieu: vat('owshrine', 120, [120, -60], { hidden: true }) },
            mo: danh(['duong_tien', 'me', 'heavy_slash', 'holy_beam', { mag: 10 }], ['me', 'duong_tien', 'whirlwind', 'golden_palm'], ['duong_tien', 'me', 'leap_strike', 'sword_burst', { lift: 60 }], ['me', 'duong_tien', 'leap_strike', 'explosion', { lift: 80, mag: 13 }]),
            khi: [[/biến thành miếu thờ/, [['&+0.2', 'show', 'mieu', { dur: 0.4 }], ['&+2.4', 'hide', 'mieu', { dur: 0.6 }]]], [/chiếc vòng/, [['&+1.4', 'phen', 'item', { from: [120, -320], to: 'me', shape: 'orb', color: '#ffe9a0', dur: 2 }], ['&+1.4', 'wfx', 'crit', { at: 'me', up: 60 }], ['&+0', 'flash', '#fff0c0', 0.4], ['&+0', 'act', 'me', 'fall'], ['&+0', 'shake', 11, 0.6]], 1], [/Trong lò thì sao/, [['+0', 'act', 'me', 'stand']]]]
        },
        'hh_wk_3.mo': { nhap: 1, vai: { cot: vat('fingers', 260, [60, -40]) }, may: { x: 30, y: -60, zoom: 1.1 }, khi: [[/năm cột trời/, [['&+0', 'wfx', 'landing', { at: 'me' }], ['&+0.4', 'face', 'me', 'up'], ['&+0.6', 'pose', 'me', 'gesture', { cast: 'finger', dur: 1.6 }], ['&+1.4', 'act', 'me', 'laugh'], ['&+0.4', 'tint', '#0a0a18', 0.4, 1.4], ['&+0', 'cam', { x: 40, y: -110, zoom: 1.2, dur: 1.8 }]], 1]] },
        'hh_wk_3.gap:quan_am': { xa: [], vai: { hoa: vat('nsco', 40, [36, 26]) }, khi: [[/đưa tay lên đầu tìm/, [['&+0.3', 'act', 'ngo_khong', 'sigh']]], [/vẩy một giọt nước/, [['&+0.3', 'pose', 'quan_am', 'gesture', { cast: 'fan_flick', dur: 1.2 }], ['&+0.4', 'phen', 'item', { from: 'quan_am', to: 'hoa', shape: 'orb', color: '#bfe8ff', dur: 1.8 }], ['&+1.4', 'phen', 'petals', { dur: 5, n: 24, color: '#f2b8cc' }]], 1]] },
        'hh_wk_4.gap:hang_nga': {
            loc: 'quang_han', neo: 'npc:hang_nga', mau: ['#0a1640', 0.16], cho: { me: [-104, 14], hang_nga: [0, 0] }, may: { x: -40, y: -10, zoom: 1.35 },
            khi: [[/ở đây lạnh/, [['&+0.2', 'phen', 'snow', { dur: 6 }], ['&+0.3', 'act', 'hang_nga', 'sigh']]], [/giã thuốc/, [['&+0', 'cam', { x: 20, y: -30, zoom: 1.2, dur: 3 }]], 1], [/hóa thành cát chảy/, [['&+0.4', 'phen', 'light', { at: 'me', color: '#ffe08a', r: 70, dur: 4 }], ['&+0.4', 'tint', '#c8a050', 0.4, 2]], 1]]
        },
        'hh_wk_4.truoc:hh_sa_tang': {
            loc: 'luu_sa', neo: 'boss', cho: { me: [-90, 20], bat_gioi: [-170, 44], sa_tang: [100, -10] }, vai: { sa_tang: { npc: 'sa_tang', at: [100, -10], facing: 'me', hidden: true }, kt: { npc: 'kim_thien', at: [-230, 10], facing: 'right' } },
            loi: [['narr', 'Bờ sông không một dấu chân. Cát dưới nước chảy ngược, rồi rẽ làm đôi.'], ['bat_gioi', 'Đại sư huynh, chỗ này có người. Ta ngửi thấy mùi đói.'], ['sa_tang', 'Ai qua sông thì để lại một mạng. Ta không thích thế, nhưng bảy ngày rồi ta chưa ăn.'], ['me', 'Đói thì nói đói, mở miệng ra là đòi mạng người ta. Lên đây!']],
            khi: [[/rẽ làm đôi/, [['&+1', 'shake', 5, 1.2], ['&+0.4', 'wfx', 'water_wave', { at: 'sa_tang', radius: 90 }], ['&+0.2', 'show', 'sa_tang', { dur: 0.6 }]], 1], [/Lên đây/, [['&+0.3', 'pose', 'me', 'cast', { cast: 'sky_point', dur: 1.4 }]], 1]], ket: danh(['sa_tang', 'me', 'leap_strike', 'water_wave', { lift: 60, back: 12, mag: 11 }])
        },
        'hh_wk_4.boss:hh_sa_tang': {
            vai: { kt: { npc: 'kim_thien', at: [-150, 40], facing: 'right' }, bg: { npc: 'bat_gioi', at: [-200, 10], facing: 'right' } }, mo: danh(['me', 'sa_tang', 'whirlwind', 'golden_palm'], ['sa_tang', 'me', 'heavy_slash', 'water_wave'], ['me', 'sa_tang', 'leap_strike', 'explosion', { lift: 80, back: 40, mag: 13 }]),
            khi: [[/nhận ra liền/, [['&+0.2', 'act', 'bg', 'laugh']]], [/Gã heo vẫy tay/, [['&+0', 'cam', { x: -140, y: 0, zoom: 1.6, dur: 1.6 }], ['&+0.6', 'act', 'bg', 'laugh'], ['&+0', 'phen', 'item', { at: 'bg', shape: 'bowl', dur: 2.4 }]], 1]]
        },
        'hh_wk_4.truoc:hh_tam_ma_81': {
            loc: 'luu_sa', neo: 'boss', mau: ['#0a0414', 0.42], cho: { me: [-80, 14] }, vai: { bong: { npc: 'ngo_khong', name: 'Bóng khỉ', at: [100, 0], facing: 'me', hidden: true } },
            loi: [['narr', 'Đêm trước nạn cuối, cả đoàn đã ngủ. Trên mặt cát, cái bóng của ngươi đứng dậy trước ngươi.'], ['me', 'Ngươi là nạn thứ mấy?'], ['narr', 'Nó giơ tay lên đầu, sờ đúng chỗ ngươi vẫn hay sờ. Rồi nó chỉ về hướng Hoa Quả Sơn.'], ['me', 'Biết rồi. Ta cũng nhớ nhà. Nhưng thầy ta đi chậm lắm, bỏ lại thì ai cõng.']],
            khi: [[/đứng dậy trước ngươi/, [['&+1.4', 'show', 'bong', { dur: 1 }], ['&+0', 'phen', 'light', { at: 'bong', color: '#a8342a', r: 80, dur: 30 }]], 1], [/giơ tay lên đầu/, [['&+0.3', 'pose', 'bong', 'gesture', { cast: 'sky_point', dur: 1.4 }], ['&+1.8', 'face', 'bong', 'right']], 1]], ket: danh(['bong', 'me', 'leap_strike', 'dark_orb', { lift: 80, back: 14, mag: 12 }])
        },
        'hh_wk_4.boss:hh_tam_ma_81': { vai: { kt: { npc: 'kim_thien', at: [-150, -30], facing: 'right' }, st: { npc: 'sa_tang', at: [-190, 34], facing: 'right' } }, khi: [[/con rùa già/, [['&+0.3', 'phen', 'rain', { dur: 5 }], ['&+0', 'wfx', 'water_wave', { at: [40, 30], radius: 130 }], ['&+0', 'shake', 8, 0.8], ['&+0.1', 'act', 'kt', 'start'], ['&+0.1', 'act', 'st', 'start']], 1], [/như người dưng/, [['&+0.2', 'act', 'bat_gioi', 'sigh'], ['&+0', 'face', 'kt', 'left']]], [/Cứ thế đi tiếp/, [['&+0.3', 'face', 'kt', 'right'], ['&+0', 'act', 'st', 'nod']]]] },
        'hh_wk_5.mo': { cho: { kim_thien: [84, -6] }, thoi: 'petals', khi: [[/Thắng chính nó/, [['&+0.2', 'act', 'kim_thien', 'nod']]]] },
        'hh_wk_5.b0': { vai: MINH, khi: [[/Sợi lông bay đi/, [['&+0.2', 'phen', 'item', { from: 'me', to: [180, -260], shape: 'leaf', color: '#ffe08a', dur: 3.6 }], ['&+0.4', 'pose', 'me', 'gesture', { cast: 'heavy_slash', dur: 1.2 }]], 1], [/chống đi hái đào/, [['&+0.3', 'act', 'ngo_khong', 'laugh']]], [/chê hay khen/, [['&+0.2', 'act', 'ngo_khong', 'shake']]]], ket: [['>', 'act', 'ngo_khong', 'bow'], ['+0.2', 'act', 'me', 'bow'], ['>', 'cam', { x: 0, y: -60, zoom: 1.1, dur: 2.2 }]] },

        /* ===== NHẬP VAI — BÀN CỔ, HỒNG VÂN, HỒNG QUÂN ===== */
        'hdk_2.mo': { vai: { riu: vat('axe', 120, [180, -70]) }, khi: [[/Ngươi là ông ấy/, [['&+0.3', 'phen', 'light', { at: 'riu', color: '#ffe9a0', r: 110, dur: 4 }], ['&+0', 'cam', { x: 80, y: -30, zoom: 1.4, dur: 1.6 }]]], [/đau lưng ba ngày/, [['&+0.2', 'act', 'hau_nghe', 'laugh']]]], ket: [['>', 'tint', '#02030a', 0.8, 1.2]] },
        'hdk_2.truoc:hdk_ma_ao': {
            loc: 'hai_tam', neo: 'boss', mau: ['#04061a', 0.42], cho: { me: [-60, 10] }, vai: { m0: { foe: 'hdk_ma_ao', at: [130, -20], facing: 'me' }, b0: { foe: 'hdk_ma_ao', at: [230, -70], scale: 0.7, facing: 'me' }, b1: { foe: 'hdk_ma_ao', at: [-230, -60], scale: 0.7, facing: 'me' } },
            loi: [['narr', 'Chúng không có tên, vì chưa ai gọi chúng bao giờ. Cái lớn nhất nghiêng xuống, ép bóng tối lên vai ngươi.'], ['me', 'Nặng thật. Hóa ra bóng tối cũng biết nặng.'], ['narr', 'Ngươi thử nhấc tay. Trong tay có một cây rìu, không biết có từ lúc nào.']],
            khi: [[/ép bóng tối/, [['&+0.4', 'tint', '#02030a', 0.62, 1], ['&+0', 'shake', 6, 1.4], ['&+0.4', 'act', 'me', 'kneel']], 1], [/cây rìu/, [['&+0.2', 'act', 'me', 'stand'], ['&+0', 'tint', '#04061a', 0.2, 1], ['&+0', 'phen', 'light', { at: 'me', color: '#ffe9a0', r: 100, dur: 4 }]], 1]], ket: danh(['me', 'm0', 'heavy_slash', 'void_rift', { back: 40, mag: 15 }])
        },
        'hdk_2.boss:hdk_ma_ao': { mau: ['#04061a', 0.3], vai: { b0: { foe: 'hdk_ma_ao', at: [220, -70], scale: 0.7, facing: 'me' }, b1: { foe: 'hdk_ma_ao', at: [-210, -60], scale: 0.7, facing: 'me' } }, mo: danh(['ke_dich', 'me', 'palm_push', 'chaos_vortex', { mag: 12 }], ['me', 'ke_dich', 'leap_strike', 'void_rift', { lift: 60, mag: 15 }]), khi: [[/bóng khác lùi lại/, [['&+0.3', 'move', 'b0', { by: [60, -20], dur: 1.6 }], ['&+0', 'move', 'b1', { by: [-60, -10], dur: 1.6 }]], 1], [/ngoài tầm rìu/, [['&+0', 'cam', { x: 150, y: -40, zoom: 1.6, dur: 1.8 }]], 1]] },
        'hdk_2.b2': { mau: ['#04061a', 0.3], khi: [[/Hai tay ngươi tê dại/, [['&+0', 'pose', 'me', 'cast', { cast: 'sky_point', dur: 5 }], ['&+0.2', 'phen', 'pillar', { at: 'me', color: '#bfe8ff', dur: 5 }], ['&+0', 'shake', 5, 1.6]], 1], [/hòn đá đầu tiên/, [['&+0.2', 'pose', 'me', 'cast', { cast: 'sky_point', dur: 4 }]], 1]] },
        'hdk_2.b3': { vai: { ...MINH, riu: vat('axe', 120, [180, -70]) }, mo: [['+0', 'act', 'me', 'kneel'], ['>1', 'act', 'me', 'stand']], khi: [[/ruộng cháy/, [['&+0.2', 'act', 'hau_nghe', 'sigh']]]] },
        'ttc_0.mo': { vai: { da: vat('crag', 120, [96, 12]), ...dam('binh', [[70, -52], [128, -54]], { facing: 'down' }) }, cho: { khach_da: [70, 24] }, khi: [[/ngáy một tiếng/, [['&+1.4', 'phen', 'light', { at: 'da', color: '#d8d0b8', r: 90, dur: 3 }], ['&+0', 'shake', 5, 0.7], ['&+0.2', 'act', 'binh0', 'start'], ['&+0', 'act', 'binh1', 'start']], 1], [/Lão áo tím/, [['&+0.2', 'act', 'khach_da', 'shake']]]] },
        'ttc_0.b0': { khi: [[/Dễ chịu quá/, [['&+0.2', 'act', 'khach_da', 'laugh']]], [/đau lưng/, [['&+0.2', 'pose', 'khach_da', 'gesture', { cast: 'finger', dur: 1.2 }]]], [/nứt thêm một đường/, [['&+0.3', 'shake', 7, 0.6], ['&+0', 'wfx', 'rock_throw', { at: 'khach_da' }]], 1]] },
        'ttc_0.b1': { vai: { den: vat('phu_den', 40, [60, 30]) }, mo: [['+0', 'phen', 'light', { at: 'den', color: '#ffcf8a', r: 90, dur: 120, hold: true }]], khi: [[/vặn nhỏ ngọn đèn/, [['&+0.3', 'act', 'nhien_dang', 'bow'], ['&+0.4', 'tint', '#0a0818', 0.42, 1.4]], 1], [/hai chén trà/, [['&+0.3', 'phen', 'item', { at: [40, 0], shape: 'bowl', color: '#d8f0d0', dur: 3 }], ['&+0.2', 'phen', 'item', { at: [74, 0], shape: 'bowl', color: '#d8f0d0', dur: 3 }]]]] },
        'ttc_1.mo': { vai: { bd: vat('phu_bodoan', 52, [-60, 44], { flat: true }) }, khi: [[/tấm bồ đoàn ta mang/, [['&+0.3', 'phen', 'light', { at: 'bd', color: '#ffe9a0', r: 60, dur: 4 }]]]], ket: [['>', 'move', 'me', { to: [-60, 40], dur: 1 }], ['>', 'pose', 'me', 'meditate'], ['+0.4', 'phen', 'light', { at: 'me', color: '#c58bff', r: 120, dur: 1.6 }], ['+0.6', 'flash', '#e8d8ff', 0.8]] },
        'ttc_2.mo': { vai: { ban: vat('nsban', 100, [30, 44]), bd: vat('phu_bodoan', 46, [-70, 40], { flat: true, hidden: true }) }, mo: [-1, 0, 1].map(i => ['+0', 'phen', 'item', { at: [30 + i * 28, 26], shape: 'bowl', color: '#ffe6b0', dur: 40 }]), khi: [[/Đặt xuống trước ban thờ/, [['&+0.4', 'show', 'bd', { dur: 0.4 }], ['&+0', 'phen', 'light', { at: 'bd', color: '#ffe9a0', r: 60, dur: 4 }]], 1]], ket: [['>', 'phen', 'light', { at: 'me', color: '#ff6a5a', r: 120, dur: 1.6 }], ['+0.4', 'flash', '#ffd8d0', 0.8]] },
        'ttc_2.chon1': {
            loc: 'tu_tieu', dien: 'dai_dien', neo: [0, 670], cho: { me: [120, 10], tiep_dan: [196, 18] }, vai: { ghe: vat('phu_bodoan', 42, [120, 15], { flat: true, z: -0.05 }), ghe2: vat('phu_bodoan', 42, [200, 15], { flat: true, z: -0.05 }), con_bang: { npc: 'con_bang', at: [200, 10], state: 'meditate', facing: 'up' }, nu_oa: { npc: 'nu_oa', at: [40, 10], state: 'meditate', facing: 'up' }, tiep_dan: { npc: 'tiep_dan', at: [150, 58], facing: 'me' } },
            mo: [['+0', 'pose', 'me', 'meditate'], ['+0.5', 'act', 'tiep_dan', 'cry']],
            khi: [[/đứng dậy/, [['&+0.4', 'pose', 'me', 'idle'], ['&+0', 'move', 'me', { to: [84, 48], dur: 1 }], ['&+1', 'move', 'tiep_dan', { to: [120, 10], dur: 1 }], ['&+1', 'face', 'tiep_dan', 'up'], ['&+0', 'act', 'nu_oa', 'step']], 1], [/Ân này Tây Phương|Món nợ này/, [['&+0.2', 'act', 'tiep_dan', 'bow']]]]
        },
        'ttc_2.truoc:ttc_con_bang_ghe': {
            loc: 'tu_tieu', neo: [3600, 2780], mau: ['#140a2a', 0.3], cho: { me: [-60, 20] }, vai: { con_bang: { npc: 'con_bang', at: [110, -10], facing: 'me', hidden: true }, chim: { creature: 'bird', name: 'Côn Bằng', at: [150, -280], scale: 1.9, facing: 'left', hidden: true, loose: true } },
            loi: [['narr', 'Khách tan. Ngươi vừa xuống tới bậc thềm thì gió đổi chiều. Bóng một đôi cánh trùm kín sân.'], ['con_bang', 'Ba ngàn năm ta ngồi dưới sàn, ba ngàn người nhìn vào. Ngươi có biết cái sàn ấy lạnh cỡ nào không?'], ['me', 'Ta xin lỗi. Lúc đứng dậy, ta không nghĩ tới chỗ của đạo hữu.'], ['con_bang', 'Ngươi chỉ nghĩ tới kẻ biết khóc. Kẻ không khóc thì không ai nghĩ tới.']],
            khi: [[/đôi cánh trùm/, [['&+0.8', 'tint', '#050818', 0.55, 0.8], ['&+0.5', 'show', 'chim', { dur: 0.2 }], ['&+0', 'fly', 'chim', { to: [112, -8], dur: 1.1, lift: 30, ease: 'in' }], ['&+1.05', 'wfx', 'landing', { at: 'chim' }], ['&+0', 'hide', 'chim', { dur: 0.35 }], ['&+0', 'show', 'con_bang', { dur: 0.35 }], ['&+0', 'shake', 9, 0.7], ['&+0', 'tint', '#140a2a', 0.3, 1]], 1], [/Ta xin lỗi/, [['&+0.2', 'act', 'me', 'bow']], 1]],
            ket: danh(['con_bang', 'me', 'dragon_claw', 'wind_blade', { back: 40, mag: 12 }])
        },
        'ttc_2.boss:ttc_con_bang_ghe': {
            loc: 'tu_tieu', neo: [3600, 2780], mau: ['#140a2a', 0.26], xa: [], vai: { nho: { npc: 'dong_tu', canh: null, name: 'Đứa nhỏ giữ cửa', at: [-40, -120], scale: 0.78, facing: 'down', hidden: true, carry: 'den' }, chim: { creature: 'bird', name: 'Côn Bằng', at: [90, -10], scale: 1.9, facing: 'right', hidden: true, loose: true } },
            mo: danh(['con_bang', 'me', 'leap_strike', 'wind_blade', { lift: 90, mag: 12 }], ['me', 'con_bang', 'whirlwind', 'phoenix_wing', { back: 40 }]),
            khi: [[/ló đầu/, [['&+0', 'show', 'nho', { dur: 0.4 }], ['&+0', 'move', 'nho', { by: [0, 40], dur: 0.8 }], ['&+0.8', 'pose', 'nho', 'gesture', { cast: 'finger', dur: 1.2 }], ['&+0.4', 'act', 'con_bang', 'start']], 1], [/ta nhớ mặt ngươi/, [['&+1.6', 'hide', 'con_bang', { dur: 0.3 }], ['&+0', 'wfx', 'takeoff', { at: 'con_bang' }], ['&+0', 'show', 'chim', { dur: 0.2 }], ['&+0', 'fly', 'chim', { by: [260, -300], lift: 40, dur: 1.5, ease: 'in' }], ['&+1.1', 'hide', 'chim', { dur: 0.4 }]], 1]],
            doi: [[/Ngươi mở mắt/, { loc: 'oa_giao', neo: 'npc:thai_van', cho: { me: [-96, 16], thai_van: [0, 0] }, vai: { ...MINH, ban: vat('nsban', 90, [-46, 52]) }, khi: [[/Trong mộng thì/, [['&+0.2', 'act', 'thai_van', 'laugh']]], [/vuốt vạt áo/, [['&+0.2', 'face', 'thai_van', 'up'], ['&+0', 'phen', 'light', { at: [30, -110], color: '#7be4a3', r: 90, dur: 5 }], ['&+0', 'cam', { x: 0, y: -50, dur: 1.8 }]], 1], [/ba cái bát/, [['&+0.2', 'phen', 'item', { at: [-70, 30], shape: 'bowl', dur: 4 }], ['&+0.2', 'phen', 'item', { at: [-46, 26], shape: 'bowl', dur: 4 }], ['&+0.2', 'phen', 'item', { at: [-22, 30], shape: 'bowl', dur: 4 }], ['&+0', 'cam', { x: -46, y: 10, zoom: 1.5, dur: 2 }]], 1]] }]]
        },
        'ttc_2.chon4': { loc: 'oa_giao', neo: 'npc:thai_van', cho: { me: [-80, 40], thai_van: [30, 0] }, vai: { a: { player: true, self: true, name: '', mo: 0.5, at: [-150, 20], state: 'meditate', facing: 'me', hidden: true }, b: { player: true, self: true, name: '', mo: 0.5, at: [-20, 60], state: 'meditate', facing: 'me', hidden: true }, bd: vat('phu_bodoan', 46, [-80, 44], { flat: true }) }, mo: [['+0', 'pose', 'me', 'meditate'], ['+0.3', 'show', 'a', { dur: 0.8 }], ['+0.2', 'show', 'b', { dur: 0.8 }], ['+0', 'phen', 'light', { at: 'me', color: '#bfe0ff', r: 130, dur: 9 }]], khi: [[/ngồi chung một chỗ/, [['&+1.2', 'hide', 'a', { dur: 1.2 }], ['&+0', 'hide', 'b', { dur: 1.2 }], ['&+0.4', 'wfx', 'levelup', { at: 'me', color: '#bfe0ff' }]], 1]] },
        'ttc_2b.mo': { khi: [[/đủ từng chữ/, [['&+0.2', 'phen', 'item', { at: 'quang_thanh', shape: 'book', color: '#ffe9b0', dur: 3 }]]], [/đặt nó lên trang/, [['&+0.3', 'phen', 'item', { from: 'quang_thanh', to: 'me', shape: 'book', color: '#ffe9b0', dur: 3 }]], 1]], ket: [['>', 'pose', 'me', 'meditate'], ['+0.2', 'phen', 'light', { at: 'me', color: '#c58bff', r: 120, dur: 1.6 }], ['+0.4', 'flash', '#e8d8ff', 0.8]] },
        'ttc_2b.truoc:ttc_thi': {
            mau: ['#0a0818', 0.46], vai: { bong: { foe: 'ttc_thi', name: '', at: [110, -6], facing: 'me', hidden: true } },
            loi: [['narr', 'Kẻ ngươi vừa nhìn đứng dậy. Nó mang mặt ngươi, mặc áo ngươi, chỉ khác là nó chưa từng xin lỗi ai.'], ['me', 'Ở nhờ lâu vậy mà ta chưa mời ngươi được chén nước nào.'], ['narr', 'Nó bảo: "Khỏi mời. Nhà này ta cứ tưởng là của ta."']],
            khi: [[/đứng dậy/, [['&+0.3', 'show', 'bong', { dur: 1.2 }], ['&+0', 'phen', 'light', { at: 'bong', color: '#8a7ac0', r: 100, dur: 6 }], ['&+0', 'cam', { x: 70, y: 0, dur: 1.4 }]], 1], [/Khỏi mời/, [['&+0.3', 'act', 'bong', 'laugh']], 1]], ket: danh(['bong', 'me', 'palm_push', 'dark_orb', { back: 26, mag: 10 }])
        },
        'ttc_2b.boss:ttc_thi': { mau: ['#0a0818', 0.36], xac: true, mo: danh(['ke_dich', 'me', 'sword_dance', 'sword_burst'], ['me', 'ke_dich', 'sword_dance', 'sword_burst'], ['ke_dich', 'me', 'leap_strike', 'crit', { lift: 60 }], ['me', 'ke_dich', 'heavy_slash', 'crit', { back: 40, mag: 13 }]), khi: [[/phủi lại vai áo/, [['&+0.2', 'act', 'ke_dich', 'stand'], ['&+0.4', 'act', 'ke_dich', 'step'], ['&+1.6', 'hide', 'ke_dich', { dur: 1.6 }]], 1], [/Vòng sáng sau lưng/, [['&+0.4', 'wfx', 'levelup', { at: 'me', color: '#ffe9a0' }], ['&+0', 'phen', 'godray', { at: 'me', part: 'feet', color: '#ffe9c0', w: 90, dur: 6 }], ['&+0', 'tint', '#0a0818', 0.1, 2]], 1], [/^Chuẩn Thánh/, [['&+0.1', 'phen', 'light', { at: 'me', color: '#ffe9a0', r: 130, dur: 3 }]]]] },
        'ttc_2b.b3': { khi: [[/lật lại/, [['&+0.2', 'phen', 'item', { at: 'quang_thanh', shape: 'book', color: '#ffe9b0', dur: 3.6 }]], 1], [/đừng hỏi ta/, [['&+0.2', 'act', 'quang_thanh', 'shake']]]] },
        'ttc_3.mo': { vai: { ban: vat('nsban', 80, [60, 46]) }, khi: [[/đập chén/, [['&+0.6', 'phen', 'item', { from: 'kim_linh', to: [80, 60], shape: 'bowl', dur: 1.2 }], ['&+1.1', 'shake', 5, 0.4]]], [/nghe giùm/, [['&+0.2', 'act', 'kim_linh', 'bow']]]] },
        'ttc_3.chon2': { mau: ['#1c0c48', 0.3], mo: [['+0', 'pose', 'me', 'gesture', { cast: 'finger', dur: 2 }], ['+0', 'phen', 'light', { at: 'me', part: 'top', color: '#c58bff', r: 70, dur: 6 }], ['+0.2', 'fx', 'orb', { from: 'me', to: [150, -150], color: '#c58bff', dur: 3, arc: 60, r: 7 }]] },
        'ttc_3.b3': { khi: [[/đứng lặng rất lâu/, [['&+0.2', 'act', 'kim_linh', 'sigh']], 1], [/về đâu/, [['&+0.3', 'act', 'me', 'step']]]] },
        'ttc_4.b0': { vai: { ao: { npc: 'hong_van', name: '', mo: 0.5, at: [70, -6], facing: 'right' } }, thoi: 'petals', khi: [[/Áo đỏ trên vai/, [['&+0.2', 'move', 'ao', { to: [10, 4], dur: 2.6 }], ['&+2.2', 'hide', 'ao', { dur: 0.8 }], ['&+0', 'phen', 'light', { at: 'me', color: '#ff8a7a', r: 110, dur: 3 }]], 1]] },
        'ttc_4.truoc:ttc_yeu_dinh': {
            loc: 'ngu_trang', neo: [2880, 4080], mau: ['#5a2410', 0.16], cho: { me: [-70, 20], de_tuan: [96, 6], thai_nhat: [150, -40] }, vai: { de_tuan: { npc: 'de_tuan', at: [96, 6], facing: 'me', hidden: true }, thai_nhat: { npc: 'thai_nhat', at: [150, -40], facing: 'me', hidden: true }, y0: { foe: 'ttc_yeu_binh', name: '', at: [-210, -40], scale: 0.8, facing: 'me', hidden: true }, y1: { foe: 'ttc_yeu_binh', name: '', at: [220, 40], scale: 0.8, facing: 'me', hidden: true }, y2: { foe: 'ttc_yeu_binh', name: '', at: [-190, 60], scale: 0.7, facing: 'me', hidden: true } },
            loi: [['narr', 'Qua khúc quanh này là thấy Ngũ Trang Quán. Trong sân có ánh đèn, có người đang nhóm lò pha trà.'], ['narr', 'Rồi trời tối sầm, như có ai úp một cái chuông lên đỉnh núi.'], ['de_tuan', 'Hồng Vân đạo hữu. Yêu tộc trăm vạn miệng ăn mà không có lấy một vị Thánh. Cho xin sợi tử khí.'], ['me', 'Cho được thì ta cho rồi. Dọc đường ta đưa thử cho một ông lão gánh củi, nó cứ bay về.'], ['thai_nhat', 'Vậy đành giữ cả người. Chuông đã úp, đạo hữu khỏi đi đâu nữa.']],
            khi: [[/người đang nhóm lò/, [['&+0.2', 'face', 'me', 'right'], ['&+0', 'phen', 'light', { at: [240, -120], color: '#ffcf8a', r: 90, dur: 5 }], ['&+0', 'cam', { x: 60, y: -30, dur: 2.4 }]], 1], [/úp một cái chuông/, [['&+0.3', 'phen', 'bell', { at: [0, 66], r: 250, dur: 6 }], ['&+0.4', 'tint', '#1a0608', 0.46, 1.8], ['&+2.2', 'shake', 14, 1.1], ['&+0', 'phen', 'formation', { at: [0, 20], r: 230, color: '#ffb03a', dur: 6 }], ...['de_tuan', 'thai_nhat', 'y0', 'y1', 'y2'].map(id => ['&+0.15', 'show', id, { dur: 0.4 }])], 1], [/ông lão gánh củi/, [['&+0.2', 'phen', 'item', { at: 'me', shape: 'orb', color: '#c58bff', dur: 3 }]]]],
            ket: danh(['thai_nhat', 'me', 'palm_push', 'golden_palm', { xa: 'palm', color: '#ffb03a', back: 36, mag: 13 }])
        },
        'ttc_4.boss:ttc_yeu_dinh': {
            loc: 'ngu_trang', neo: [2880, 4080], mau: ['#2a0a08', 0.34], thoi: 'embers', cho: { de_tuan: [150, 40] }, vai: { de_tuan: { npc: 'de_tuan', at: [150, 40], facing: 'me' } },
            mo: danh(['thai_nhat', 'me', 'palm_push', 'golden_palm', { mag: 12 }], ['me', 'thai_nhat', 'whirlwind', 'phoenix_wing', { back: 40 }], ['de_tuan', 'me', 'sky_point', 'spirit_fire', { xa: 'orb', color: '#ff9a3d', mag: 10 }]),
            khi: [[/Lui ra một bước/, [['&+0.3', 'move', 'thai_nhat', { by: [60, -20], dur: 1 }]]], [/đôi cánh che kín trời/, [['&+0.4', 'shake', 9, 1], ['&+0', 'tint', '#050818', 0.5, 0.8], ['&+0.2', 'phen', 'dark_tide', { dur: 3 }]], 1]]
        },
        'ttc_4.truoc:ttc_con_bang': {
            vai: { con_bang: { npc: 'con_bang', at: [84, -10], facing: 'me', hidden: true }, chim: { creature: 'bird', name: 'Côn Bằng', at: [130, -300], scale: 2.1, facing: 'left', hidden: true, loose: true } },
            loi: [['con_bang', 'Ở đây không có đứa nhỏ giữ cửa nào ngó ra đâu.'], ['me', 'Đạo hữu vẫn còn giận chuyện cái ghế.'], ['con_bang', 'Người ngồi lên nó giờ có tử khí, có thầy, có chỗ trên trời. Ngươi đem cho người ta cả phần của ta.'], ['me', 'Vậy ta trả. Đạo hữu cầm lấy sợi này đi.'], ['narr', 'Sợi tử khí bay tới trước mặt Côn Bằng, lượn một vòng, rồi quay về tay áo đỏ.'], ['con_bang', '...Tới nó cũng không chịu ngồi với ta.']],
            khi: [[/ngó ra đâu/, [['+0', 'show', 'chim', { dur: 0.2 }], ['+0', 'fly', 'chim', { to: [88, -8], dur: 1.1, lift: 30, ease: 'in' }], ['+1.05', 'wfx', 'landing', { at: 'chim' }], ['+0', 'hide', 'chim', { dur: 0.35 }], ['+0', 'show', 'con_bang', { dur: 0.35 }], ['+0', 'shake', 10, 0.7], ['+0', 'tint', '#2a0a08', 0.34, 1]], 1], [/cầm lấy sợi này/, [['&+0.3', 'pose', 'me', 'gesture', { cast: 'talisman_toss', dur: 0.9 }]], 1], [/lượn một vòng/, [['&+0', 'fx', 'orb', { from: 'me', to: 'con_bang', color: '#c58bff', dur: 1.5, arc: 50, r: 8 }], ['&+1.7', 'fx', 'orb', { from: 'con_bang', to: 'me', color: '#c58bff', dur: 1.5, arc: 70, r: 8 }]], 1], [/Tới nó cũng/, [['&+0.2', 'act', 'con_bang', 'sigh']], 1]],
            ket: danh(['con_bang', 'me', 'leap_strike', 'wind_blade', { lift: 110, back: 44, mag: 15 }])
        },
        'ttc_4.boss:ttc_con_bang': {
            loc: 'ngu_trang', neo: [2880, 4080], mau: ['#2a0a08', 0.34], thoi: 'embers', mo: [...danh(['con_bang', 'me', 'dragon_claw', 'wind_blade', { back: 40, mag: 13 }], ['me', 'con_bang', 'leap_strike', 'phoenix_wing', { lift: 80, back: 40, mag: 14 }]), ['>', 'act', 'me', 'kneel']],
            khi: [[/khuỵu một gối/, [['&+0.2', 'act', 'con_bang', 'sigh']], 1], [/hai hạt dưa/, [['&+0.1', 'act', 'me', 'laugh'], ['&+0.4', 'phen', 'item', { at: 'me', shape: 'hat', color: '#ffe9b0', dur: 3.4 }]], 1]]
        },
        'ttc_4.b3': { vai: { ...MINH, bong: { npc: 'hong_van', name: '', mo: 0.55, at: [80, -4], facing: 'right' } }, thoi: 'petals', mo: [['+0', 'act', 'bong', 'sigh']], khi: [[/không dám bước tiếp/, [['&+0.3', 'phen', 'light', { at: 'bong', color: '#ff8a7a', r: 80, dur: 4 }]], 1], [/có ta đi cùng/, [['&+0.3', 'face', 'bong', 'me'], ['&+0.4', 'act', 'bong', 'nod']]]] },
        'ttc_4.b4': {
            vai: { hong_van: { npc: 'hong_van', name: '', mo: 0.55, at: [64, 40], facing: 'me' }, ban: vat('nsban', 84, [-30, 66]) }, cho: { tran_nguyen: [110, -6] }, thoi: 'petals', mo: [['+0', 'phen', 'item', { at: [-44, 52], shape: 'bowl', color: '#d8f0d0', dur: 60 }], ['+0', 'phen', 'item', { at: [-16, 52], shape: 'bowl', color: '#d8f0d0', dur: 60 }]],
            khi: [[/đúng hai hạt dưa/, [['&+0.2', 'act', 'tran_nguyen', 'sigh']]], [/nhạt dần như mây/, [['&+0.2', 'pose', 'hong_van', 'meditate'], ['&+1.4', 'phen', 'light', { at: 'hong_van', color: '#ff8a7a', r: 80, dur: 4 }], ['&+0.4', 'hide', 'hong_van', { dur: 2.2 }]], 1], [/đúng hai quả/, [['&+0.3', 'phen', 'item', { from: 'tran_nguyen', to: 'me', shape: 'orb', color: '#7ac05a', dur: 3 }]]]]
        },
        'ttc_4.b5': { khi: [[/Lửa trong lò/, [['&+0.2', 'phen', 'embers', { dur: 6, n: 40 }]], 1], [/làm gì cũng|thấy việc gì cũng muộn/, [['&+0.3', 'act', 'thai_thanh', 'sigh']]]] },
        'ttc_5.mo': { neo: 'npc:nu_oa', cho: { me: [-96, 16], nu_oa: [0, 0] }, vai: { ban: vat('nsban', 90, [-46, 52]) }, mo: [-1, 0, 1].map(i => ['+0', 'phen', 'item', { at: [-46 + i * 26, 32], shape: 'bowl', color: '#ffe6b0', dur: 60 }]), khi: [[/ta đang vuốt vạt áo/, [['&+0.2', 'act', 'nu_oa', 'bow']]], [/ăn chưa/, [['&+0.2', 'act', 'nu_oa', 'laugh']]]] },
        'ttc_5.b0': { khi: [[/lật ngược trở lại/, [['&+0.2', 'phen', 'item', { at: 'nguyen_thuy', shape: 'book', color: '#ffe9b0', dur: 3.4 }]], 1], [/điền vào chỗ trắng/, [['&+0.2', 'pose', 'nguyen_thuy', 'gesture', { cast: 'finger', dur: 2.2 }], ['&+0.4', 'wfx', 'ink_brush', { at: 'nguyen_thuy', up: 40 }]], 1]] },
        'ttc_5.b1': { khi: [[/úp nó xuống bàn/, [['&+0.3', 'phen', 'item', { at: 'thong_thien', shape: 'bowl', dur: 2.6 }], ['&+1.4', 'act', 'thong_thien', 'sigh']], 1]] },
        'ttc_6.mo': { vai: { bd: vat('phu_bodoan', 52, [-84, 40], { flat: true, hidden: true }) }, khi: [[/tấm bồ đoàn cũ/, [['&+0.3', 'show', 'bd', { dur: 0.4 }]]], [/ôm đèn/, [['&+0.2', 'act', 'dao_to', 'laugh']]]] },
        'ttc_6.b0': { khi: [[/sáu cái tên/, [['&+0.2', 'phen', 'item', { at: 'dao_to', shape: 'book', color: '#e8d8ff', dur: 4 }]], 1], [/chừa lại một người/, [['&+0.4', 'act', 'dao_to', 'sigh']]], [/giấu cả với người/, [['&+0.3', 'act', 'dao_to', 'shake']]]] },
        'ttc_6.b1': { khi: [[/mở lòng bàn tay/, [['&+0.3', 'pose', 'dao_to', 'gesture', { cast: 'finger', dur: 2 }], ['&+0', 'phen', 'light', { at: 'dao_to', color: '#c58bff', r: 80, dur: 4 }]], 1], [/nhìn ngươi, cười/, [['&+0.3', 'act', 'dao_to', 'laugh']], 1]] },
        'tmd_3.mo': { vai: { den: vat('phu_den', 44, [50, 30]) }, mo: [['+0', 'phen', 'light', { at: 'den', color: '#ffcf8a', r: 90, dur: 60, hold: true }]], ket: [['>', 'cam', { x: 50, y: 10, zoom: 2.3, dur: 1.6 }], ['+0.8', 'flash', '#ffe0a8', 0.9]] },
        'tmd_3.truoc:tmd_ma_to': {
            loc: 'tay_giao', neo: 'boss', mau: ['#2a0410', 0.4], thoi: 'embers', cho: { me: [-90, 20] }, vai: { mt: { foe: 'tmd_ma_to', at: [100, -10], facing: 'me' } },
            loi: [['narr', 'Trên đỉnh Tu Di không còn cây nào. Kẻ ngồi chờ ngẩng lên, phủi tro trên vai như phủi tuyết.'], ['me', 'Dưới núi có một xóm chưa chạy kịp. Ta giữ ngươi lại một lát.'], ['narr', 'Nó hỏi một lát là bao lâu. Ngươi đáp: đủ cho người ta dắt trẻ con qua cầu.']],
            khi: [[/ngẩng lên/, [['&+0', 'cam', { x: 90, y: -14, zoom: 1.8, dur: 2.4 }]], 1], [/qua cầu/, [['&+0.4', 'phen', 'dark_tide', { dur: 4 }], ['&+0', 'shake', 6, 1.4]], 1]], ket: danh(['mt', 'me', 'palm_push', 'dark_orb', { xa: 'orb', color: '#a8342a', back: 24, mag: 13 }])
        },
        'tmd_3.boss:tmd_ma_to': { mau: ['#2a0410', 0.32], thoi: 'embers', mo: danh(['ke_dich', 'me', 'dragon_claw', 'shadow_claw', { mag: 12 }], ['me', 'ke_dich', 'sword_dance', 'sword_burst'], ['ke_dich', 'me', 'palm_push', 'dark_orb', { mag: 13 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 90, back: 40, mag: 15 }]), xac: true, khi: [[/Hư ảnh Ma Tổ vỡ/, [['&+0', 'cam', { x: 80, y: 0, zoom: 1.9, dur: 1.6 }]], 1], [/sáng dần lên/, [['&+0.2', 'wfx', 'death', { at: 'ke_dich' }], ['&+0', 'hide', 'ke_dich', { dur: 1.2 }], ['&+0.4', 'phen', 'godray', { at: 'me', color: '#e8d8ff', w: 110, dur: 6 }], ['&+0', 'face', 'me', 'up'], ['&+0', 'cam', { x: 0, y: -70, zoom: 1.4, dur: 2 }]], 1]] },
        'tmd_3.b3': { vai: { ...MINH, den: vat('phu_den', 44, [50, 34]) }, mo: [['+0', 'phen', 'light', { at: 'den', color: '#ffcf8a', r: 90, dur: 90, hold: true }]], khi: [[/ngọn đèn của mình/, [['&+0', 'cam', { x: 50, y: 14, zoom: 2.1, dur: 1.6 }]]]] },

        /* ===== NHẬP VAI — KHƯƠNG TỬ NHA, NA TRA, DƯƠNG TIỄN ===== */
        'ptn_1.mo': { khi: [[/Cầm lấy cần câu/, [['&+0.3', 'phen', 'item', { from: 'khuong_tu_nha', to: 'me', shape: 'broom', color: '#d8b884', dur: 3 }]], 1]], ket: [['>', 'phen', 'cloud_sea', { dur: 3 }], ['+0.6', 'flash', '#eaf6ff', 0.8]] },
        'ptn_1.truoc:ptn_than_cong_bao': {
            loc: 'xien_giao', neo: 'boss', cho: { me: [-90, 16], than_cong_bao: [110, -6] }, thoi: 'petals',
            loi: [['than_cong_bao', 'Đạo hữu xin dừng bước!'], ['narr', 'Ba mươi sáu người từng dừng bước vì câu ấy. Ngươi cũng dừng, vì đang mỏi chân thật.'], ['me', 'Sư đệ cưỡi hổ mà vẫn đuổi không kịp lão già đi bộ à?'], ['than_cong_bao', 'Hổ nó cũng thích nghe đệ nói chuyện, cứ đi mấy bước lại đứng.']],
            khi: [[/Đạo hữu xin dừng bước/, [['&+0.1', 'act', 'than_cong_bao', 'step']], 1], [/thích nghe đệ/, [['&+0.2', 'act', 'than_cong_bao', 'laugh']], 1]]
        },
        'ptn_1.boss:ptn_than_cong_bao': { khi: [[/chưa thấy vị nào về/, [['&+0.2', 'act', 'than_cong_bao', 'laugh']]], [/bỏ chạy/, [['+0', 'act', 'than_cong_bao', 'stand'], ['&+0.2', 'move', 'than_cong_bao', { by: [120, -20], dur: 1.1, state: 'run' }], ['&+1.2', 'face', 'than_cong_bao', 'me'], ['&+0.2', 'act', 'than_cong_bao', 'bow'], ['&+1.2', 'move', 'than_cong_bao', { by: [170, -30], dur: 1.2, state: 'run' }], ['&+0.8', 'hide', 'than_cong_bao', { dur: 0.6 }]], 1]] },
        'ptn_2.mo': { khi: [[/nóng lắm/, [['&+0.3', 'phen', 'light', { at: 'na_tra', color: '#ff8a5a', r: 80, dur: 3 }]]], [/có sao đâu/, [['&+0.2', 'act', 'na_tra', 'laugh']]]], ket: [['>', 'phen', 'lotus', { at: 'me', r: 90, dur: 2.4 }], ['+0.6', 'wfx', 'spirit_fire', { at: 'me' }], ['+0.6', 'flash', '#ffd8c0', 0.8]] },
        'ptn_2.b1': { loc: 'bac_minh', neo: 'plaza', vai: { g0: { foe: 'tinh_giao', at: [150, -30], facing: 'me' }, g1: { foe: 'tinh_giao', at: [220, 30], scale: 0.8, facing: 'me' }, g2: { foe: 'tinh_giao', at: [-190, -40], scale: 0.8, facing: 'me' } }, thoi: 'snow', mo: danh(['g0', 'me', 'dragon_claw', 'water_wave'], ['me', 'g0', 'leap_strike', 'flame_pillar', { lift: 80, mag: 12 }]), khi: [[/mảnh vảy xanh/, [['&+0.3', 'phen', 'item', { from: 'g0', to: 'me', shape: 'leaf', color: '#5ad0b0', dur: 3 }], ['&+1.8', 'hide', 'g0', { dur: 1 }], ['&+0', 'wfx', 'water_wave', { at: 'g0', radius: 80 }]], 1]] },
        'ptn_2.b2': { vai: { ...MINH }, khi: [[/đá một viên sỏi/, [['&+0.2', 'face', 'na_tra', 'left'], ['&+0.4', 'phen', 'item', { from: 'na_tra', to: 'ly_tinh', shape: 'orb', color: '#a8a094', dur: 2.2 }], ['&+1.6', 'act', 'ly_tinh', 'start']], 1], [/Con sẽ chạy sang thật/, [['&+0', 'cam', { zoom: 2, dur: 1 }], ['&+0.2', 'act', 'na_tra', 'sigh']]]] },
        'ptn_3.mo': { khi: [[/Mượn mắt ta/, [['&+0.3', 'phen', 'light', { at: 'duong_tien', part: 'top', color: '#ffe9a0', r: 50, dur: 3 }]]]], ket: [['>', 'fx', 'beam', { from: 'duong_tien', to: 'me', color: '#ffe9a0', width: 8, dur: 1.2 }], ['+0.6', 'flash', '#fff6d8', 0.8]] },
        'ptn_3.truoc:ptn_vien_hong': {
            loc: 'nam_thien_mon', neo: 'boss', cho: { me: [-90, 20] }, vai: { vh: { foe: 'ptn_vien_hong', at: [120, -10], facing: 'me' } },
            loi: [['narr', 'Con vượn trắng đứng giữa đường, dáng một tướng quân. Nó cười, vì chưa ai nhìn ra nó là gì.'], ['me', 'Bảy anh em, sao có mình ngươi ở lại?'], ['narr', 'Viên Hồng đáp gọn: anh cả thì phải chạy sau cùng.']],
            khi: [[/dáng một tướng quân/, [['&+0', 'cam', { x: 110, y: -14, zoom: 1.8, dur: 2.2 }]], 1], [/chạy sau cùng/, [['&+0.2', 'act', 'vh', 'laugh'], ['&+1', 'phen', 'light', { at: 'me', part: 'top', color: '#ffe9a0', r: 46, dur: 3 }]], 1]], ket: danh(['vh', 'me', 'leap_strike', 'earth_spike', { lift: 90, back: 16, mag: 12 }])
        },
        'ptn_3.boss:ptn_vien_hong': { vai: { da: vat('crag', 90, [110, 4], { hidden: true }) }, xac: true, khi: [[/hóa lại thành đá/, [['&+0.2', 'wfx', 'rock_throw', { at: 'ke_dich' }], ['&+0', 'hide', 'ke_dich', { dur: 0.5 }], ['&+0', 'show', 'da', { dur: 0.4 }], ['&+0.8', 'move', 'da', { by: [180, 70], dur: 2.2, ease: 'in' }]], 1]] },
        'ptn_3.b2': { vai: { ...MINH, ...dam('binh', [[150, -60], [190, 10]]) }, khi: [[/trả mắt cho ta/, [['&+0.4', 'fx', 'beam', { from: 'me', to: 'duong_tien', color: '#ffe9a0', width: 8, dur: 1.4 }]]]] },
        'ptn_6.mo': { loc: 'lang_tieu', neo: 'plaza', lech: [0, -150], khi: [[/Đọc tới cuối/, [['&+0.2', 'phen', 'item', { at: 'khuong_tu_nha', shape: 'scroll', dur: 2.6 }]]]] },
        'ptn_6.b0': { xa: [], mo: [['+0', 'phen', 'souls', { dur: 7 }]], khi: [[/Ba góc đài/, [['&+0.2', 'phen', 'godray', { at: [-140, -30], color: '#bfe0ff', w: 50, dur: 6 }], ['&+0.2', 'phen', 'godray', { at: [140, -30], color: '#bfe0ff', w: 50, dur: 6 }], ['&+0.2', 'phen', 'godray', { at: [0, 60], color: '#bfe0ff', w: 50, dur: 6 }]], 1]] },
        'ptn_6.gap:khuong_tu_nha': { vai: MINH, khi: [[/Ba trăm sáu mươi lăm/, [['&+0.2', 'act', 'khuong_tu_nha', 'sigh']]], [/khắc vào cần câu/, [['&+0.3', 'phen', 'item', { at: 'khuong_tu_nha', shape: 'broom', color: '#d8b884', dur: 3 }]]], [/uốn cong rồi/, [['&+0.2', 'act', 'khuong_tu_nha', 'laugh']]]], ket: [['>', 'move', 'khuong_tu_nha', { by: [190, 30], dur: 3 }], ['+1.6', 'hide', 'khuong_tu_nha', { dur: 1.2 }]] },

        /* ===== MẠCH LỚN CỦA HỒNG HOANG VÀ ÂM GIỚI ===== */
        'tg_tu.boss:hh_vo_thuong': { mau: ['#04101a', 0.4], vai: { ...dam('dan', [[-60, -40], [-110, -44], [-160, -40], [-210, -46]], { facing: 'right' }), linh: { look: L('m', 5, '#c9c9d6', '#5a6a5a', { beard: true }), plain: true, name: 'Lão lính', at: [60, 10], facing: 'me' } }, khi: [[/Xích Câu Hồn/, [['&+0.2', 'fx', 'chain', { from: [230, -30], to: 'me', color: '#8aa0b0', dur: 5 }], ['&+0.4', 'move', 'me', { by: [30, 0], dur: 2.4 }]], 1], [/hàng hồn dài/, [['&+0', 'phen', 'souls', { dur: 6 }], ['&+0', 'cam', { x: -40, y: -20, zoom: 1.2, dur: 3 }]], 1], [/Ông thở dài/, [['&+0.2', 'act', 'linh', 'sigh'], ['&+0', 'face', 'linh', 'right']], 1]] },
        'hh_tam_tieu.boss:hh_hoang_ha': { mau: ['#3a2a08', 0.2], cho: { van_tieu: [104, -20], quynh_tieu: [150, 30], bich_tieu: [170, -50], kim_linh: [-120, -30] }, vai: { quynh_tieu: { npc: 'quynh_tieu', at: [150, 30], facing: 'me' }, bich_tieu: { npc: 'bich_tieu', at: [170, -50], facing: 'me' } }, mo: [['+0', 'phen', 'formation', { at: [40, 0], dur: 4 }], ['+0.2', 'phen', 'rivers', { dur: 4 }]] },
        'hh_na_tra.boss:hh_na_tra': { mo: danh(['na_tra', 'me', 'leap_strike', 'flame_pillar', { lift: 80, mag: 11 }], ['me', 'na_tra', 'sword_dance', 'sword_burst'], ['na_tra', 'me', 'whirlwind', 'spirit_fire'], ['me', 'na_tra', 'heavy_slash', 'explosion', { back: 40, mag: 13 }]), vai: { thap: vat('pagoda', 46, [40, 34], { hidden: true }) }, khi: [[/đặt tòa tháp xuống/, [['&+0.1', 'act', 'ly_tinh', 'bow'], ['&+0.5', 'show', 'thap', { dur: 0.3 }], ['&+0', 'shake', 11, 0.7], ['&+0', 'wfx', 'earth_spike', { at: 'thap', radius: 50 }]], 1], [/vỗ vai con/, [['&+0.3', 'act', 'na_tra', 'laugh']]]] },
        'hh_vu_yeu.boss:hh_ban_co_ao': { mau: ['#2a0a08', 0.28], thoi: 'embers', xac: false, mo: danh(['ke_dich', 'me', 'earth_stomp', 'earth_spike', { mag: 16 }], ['me', 'ke_dich', 'leap_strike', 'explosion', { lift: 90, mag: 14 }], ['ke_dich', 'me', 'heavy_slash', 'void_rift', { mag: 16 }]), khi: [[/trời thủng một lỗ/, [['&+0.2', 'phen', 'sky_split', { dur: 3 }], ['&+0', 'shake', 13, 1.4], ['&+0.6', 'phen', 'stars_fall', { dur: 3 }]]], [/bát cơm/, [['&+0.2', 'act', 'hau_nghe', 'laugh']]]] },
        'hh_kim_o.b0': { mau: ['#3a1408', 0.26], vai: { ...Object.fromEntries([-190, -145, -100, -55, 60, 105, 150, 195, 240].map((x, i) => [`den${i}`, vat('phu_dentreo', 26, [x, -70 - (i % 2) * 26])])) }, mo: [['+0', 'phen', 'light', { at: 'den4', color: '#ff9a4a', r: 90, dur: 120, hold: true }], ['+0', 'phen', 'light', { at: 'den2', color: '#ff9a4a', r: 90, dur: 120, hold: true }]], khi: [[/cả mười/, [['&+0.3', 'phen', 'fire_sea', { dur: 3 }], ['&+0', 'shake', 6, 1]]], [/run lên một lúc/, [['&+0', 'cam', { x: 20, y: -60, zoom: 1.3, dur: 2.4 }], ['&+0.4', 'phen', 'embers', { dur: 5, n: 60 }]], 1]] },
        'hh_kts_2.noi:tay_giao': { loc: 'yeu_ha', neo: 'plaza', mau: ['#0a1a2a', 0.24], thoi: 'petals', cho: { me: [-34, 0], kim_thien: [34, -2] }, vai: { thuyen: vat('boat', 190, [0, 14], { z: -0.05 }), xac0: { npc: 'kim_thien', name: '', at: [190, 60], loose: true, hidden: true }, xac1: { player: true, name: '', at: [240, 70], loose: true, hidden: true } }, khi: [[/Một cái xác trôi ngang/, [['&+0.1', 'act', 'xac0', 'fall'], ['&+0', 'show', 'xac0', { dur: 0.8 }], ['&+0', 'move', 'xac0', { to: [-260, 76], dur: 7, ease: 'linear', state: 'idle' }], ['&+1.6', 'act', 'xac1', 'fall'], ['&+0', 'show', 'xac1', { dur: 0.8 }], ['&+0', 'move', 'xac1', { to: [-260, 84], dur: 8, ease: 'linear', state: 'idle' }]], 1], [/cập bến/, [['&+0', 'cam', { x: 0, y: 20, zoom: 1.2, dur: 3 }]], 1]] },
        'hh_dia_tang.b0': { mau: ['#04101a', 0.34], vai: { ...dam('dan', [[-130, -50], [-180, -46], [-230, -50], [-280, -44]], { facing: 'right' }), quy: { look: L('m', 5, '#1b1b22', '#3a4a5a'), plain: true, name: 'Quỷ sai', at: [180, 10], facing: 'me' } }, khi: [[/quỷ sai quỳ xuống khóc/, [['&+0.2', 'move', 'quy', { to: [70, 40], dur: 1 }], ['&+1', 'act', 'quy', 'kneel']], 1], [/Từ mai ngươi/, [['&+0.3', 'act', 'quy', 'stand'], ['&+0.4', 'act', 'quy', 'bow']]]] },
        'am_minh_ha.boss:hh_minh_ha': { mau: ['#3a0410', 0.28], mo: danh(['minh_ha_to', 'me', 'sword_dance', 'blood_slash', { xa: 'swords', color: '#ff5a5a', mag: 12 }], ['me', 'minh_ha_to', 'leap_strike', 'explosion', { lift: 70 }], ['minh_ha_to', 'me', 'palm_push', 'water_wave', { mag: 12 }], ['me', 'minh_ha_to', 'whirlwind', 'sword_burst', { back: 40 }]), khi: [[/dâng một con sóng đỏ/, [['&+0.2', 'wfx', 'water_wave', { at: 'me', radius: 130, color: '#c03040' }], ['&+0', 'shake', 5, 1]], 1]] },

        /* ===== CÁC MẠCH TRUYỆN DÀI ===== */
        'ar_dh_3.boss:ar_dh_doan': { thoi: 'rain', mau: ['#0c1a2c', 0.32], vai: { ...dam('dan', [[-190, -60], [-230, 0], [-200, 60], [210, -64], [244, 0], [214, 62]]) }, mo: danh(['doan_hong_y', 'me', 'sword_dance', 'wind_blade'], ['me', 'doan_hong_y', 'sword_dance', 'sword_burst'], ['doan_hong_y', 'me', 'leap_strike', 'blood_slash', { lift: 70, mag: 11 }], ['me', 'doan_hong_y', 'heavy_slash', 'crit', { back: 46, mag: 13 }]), khi: [[/khắc lên cột đá/, [...cung('dan', 6, 'act', 'laugh'), ['&+0', 'cam', { x: 0, y: -20, zoom: 1.2, dur: 2.4 }]], 1]] },
        'ar_ck_3.boss:ar_ck_khach': { mau: ['#0a1410', 0.36], xac: true, khi: [[/một xấp giấy/, [['&+0.3', 'phen', 'item', { from: 'ke_dich', to: 'me', shape: 'scroll', color: '#f0d8b8', dur: 3.4 }]], 1], [/Rẻ hơn bán heo/, [['&+0.1', 'act', 'me', 'sigh']]]] },
        'ar_kinh_3.boss:ar_kinh_bong': { mau: ['#0a0c1c', 0.42], vai: { ke_dich: { player: true, name: '', at: [104, -4], facing: 'me' }, guong: vat('phu_guong', 70, [30, -70]) }, mo: danh(['me', 'ke_dich', 'sword_dance', 'sword_burst'], ['ke_dich', 'me', 'sword_dance', 'sword_burst'], ['me', 'ke_dich', 'leap_strike', 'crit', { lift: 60 }], ['ke_dich', 'me', 'leap_strike', 'crit', { lift: 60 }]), khi: [[/vỡ thành ngàn mảnh/, [['&+0.1', 'wfx', 'ice_shard', { at: 'ke_dich', up: 30 }], ['&+0', 'wfx', 'explosion', { at: 'ke_dich', up: 30 }], ['&+0', 'flash', '#dff0ff', 0.5], ['&+0', 'hide', 'ke_dich', { dur: 0.2 }], ['&+0.4', 'phen', 'light', { at: 'guong', color: '#a8342a', r: 60, dur: 3 }]], 1]] },
        'ar_ly_4c.boss:ar_ly_ngao_lan': { thoi: 'rain', mau: ['#0a1a2c', 0.3], mo: danh(['ngao_lan', 'me', 'dragon_claw', 'water_wave', { mag: 11 }], ['me', 'ngao_lan', 'leap_strike', 'explosion', { lift: 70, back: 40 }]), khi: [[/đếm sóng tới bạc tóc/, [['&+0.3', 'act', 'ngao_lan', 'sigh']]], [/ta mệt rồi/, [['&+0.8', 'move', 'ngao_lan', { by: [200, 40], dur: 3 }], ['&+1.6', 'hide', 'ngao_lan', { dur: 1.2 }]]]] },
        'ar_tt_3.mo': { mau: ['#140608', 0.3], cho: { on_luc_y: [80, -4] }, vai: { ban: vat('nsban', 80, [40, 40]) }, khi: [[/Nhớ tên cả ba mươi mốt|nhớ tên cả ba mươi mốt/i, [['&+0.2', 'act', 'on_luc_y', 'sigh']]], [/con bé tên Bích Y/, [['&+0.4', 'act', 'on_luc_y', 'cry']]]] },
        'ar_nk_3.boss:ar_nk_ve': { xac: true, vai: { long: vat('nsgia', 100, [210, -40]), tao: { npc: 'tao_vo_uu', at: [210, -46], facing: 'me' }, ...dam('no', [[-180, -50], [-210, 20], [-150, 66]]) }, xa: ['tao_vo_uu'], khi: [[/co rúm trong góc/, [['&+0', 'cam', { x: 190, y: -40, zoom: 1.9, dur: 1.6 }], ['&+0.2', 'act', 'tao', 'kneel']], 1]] },
        'ar_kk_3.boss:ar_kk_thu_linh': { mau: ['#0a1030', 0.32], vai: { r0: vat('owchest', 60, [160, -60]), r1: vat('phu_ruong', 60, [220, -40]), k0: vat('phu_giakiem', 70, [-170, -60]) }, khi: [[/đôi dép cỏ/, [['&+0.2', 'act', 'me', 'bow'], ['&+0.6', 'phen', 'item', { at: 'me', shape: 'bundle', color: '#c8b070', dur: 3.2 }], ['&+0', 'cam', { x: 0, y: 6, zoom: 2.1, dur: 1.6 }]], 1], [/thở chậm rồi/, [['&+0.2', 'act', 'tieu_quy_that', 'step']]]] },
        'ar_vt_3.mo': { mau: ['#0a1238', 0.3], cho: { ho_hau: [0, -70], hoang_dai_nuong: [-110, 10], bach_tam_vi: [110, 10], me: [0, 70] }, vai: { me: { player: true, at: [0, 70], facing: 'up', self: true }, ...dam('dan', [[-200, -20], [-190, 50], [200, -20], [194, 50]]) }, khi: [[/ngay trước cửa nhà ta/, [['&+0.1', 'act', 'hoang_dai_nuong', 'step']]], [/Giấy đó nó tự viết/, [['&+0.1', 'act', 'hoang_dai_nuong', 'start'], ...cung('dan', 4, 'act', 'laugh')], 1], [/im phăng phắc/, [['&+0', 'cam', { x: -80, y: 0, zoom: 1.7, dur: 1.4 }], ['&+0.4', 'act', 'hoang_dai_nuong', 'sigh']], 1]] },
        'ar_ho_4a.b0': { thoi: 'petals', cho: { me: [0, -50], tham_ngoc_hanh: [-46, 24] }, vai: { me: { player: true, at: [0, -50], facing: 'down', self: true }, co_linh_te: { npc: 'co_linh_te', at: [46, 24], facing: 'up' }, l0: vat('phu_dentreo', 26, [-110, -40]), l1: vat('phu_dentreo', 26, [110, -40]), b0: vat('nsban', 80, [-170, 60]), b1: vat('nsban', 80, [170, 60]), ...dam('tan', [[-200, 20], [-150, 90], [200, 20], [150, 92]]) }, khi: [[/đi ngang qua/, cung('tan', 4, 'act', 'laugh'), 1], [/Tại hạ bái bốn/, [['&+0.2', 'act', 'tham_ngoc_hanh', 'bow']]], [/bái đúng ba cái/, [['&+0.2', 'act', 'co_linh_te', 'bow']], 1]] },
        'ar_cg_4a.boss:ar_cg_hoac': { mau: ['#0a1024', 0.3], vai: { ...dam('binh', [[160, -70], [220, -30], [210, 50]]) }, mo: danh(['hoac_uy', 'me', 'heavy_slash', 'holy_beam', { mag: 11 }], ['me', 'hoac_uy', 'sword_dance', 'sword_burst'], ['hoac_uy', 'me', 'leap_strike', 'earth_spike', { lift: 60 }], ['me', 'hoac_uy', 'leap_strike', 'explosion', { lift: 70, back: 40, mag: 13 }]), khi: [[/hai cây cột/, [['&+1.8', 'act', 'hoac_uy', 'fall'], ...cung('binh', 3, 'act', 'bow')]], [/Mực bạc, rất đẹp/, [['&+0.2', 'act', 'me', 'bow']], 1]] },
        'ar_bk_3.b1': { mau: ['#04060e', 0.44], vai: { bong: { look: L('m', 1, '#5a6a8a', '#4a5a78'), plain: true, name: 'Bóng người', at: [96, 0], state: 'sit', seat: 0, facing: 'me' } }, mo: [['+0', 'phen', 'light', { at: 'bong', color: '#8fb0ff', r: 80, dur: 90, hold: true }]], khi: [[/ngẩng đầu khi nghe tên/, [['&+0.2', 'act', 'bong', 'start']], 1], [/đứng dậy, ôm chặt cái giỏ/, [['&+0.2', 'pose', 'bong', 'idle'], ['&+0.4', 'phen', 'item', { at: 'bong', shape: 'bundle', color: '#c8a060', dur: 3.6 }], ['&+0', 'cam', { x: 60, y: 0, zoom: 1.9, dur: 1.8 }]], 1]] },
        'ar_sh_3.boss:ar_sh_pho_tuong': { mau: ['#04101a', 0.34], xac: true, khi: [[/bông sen giấy đỏ/, [['&+0.2', 'phen', 'item', { from: 'ke_dich', to: 'me', shape: 'leaf', color: '#ff5a5a', dur: 3.2 }]], 1]] },
        'ar_hl_3.boss:ar_hl_thanh_nu': { mau: ['#3a0410', 0.3], xac: true, vai: { sen: vat('lotusbig', 110, [120, 10], { z: -0.04 }), guong: vat('phu_guong', 44, [170, 30], { hidden: true }), ...Object.fromEntries([-190, -140, 200].map((x, i) => [`long${i}`, vat('nsgia', 60, [x, -60])])) }, khi: [[/Ba trăm hồn/, [['&+0.2', 'phen', 'souls', { dur: 6 }], ['&+0', 'hide', 'long0', { dur: 0.6 }], ['&+0', 'hide', 'long1', { dur: 0.6 }], ['&+0', 'hide', 'long2', { dur: 0.6 }]], 1], [/con mắt thứ chín mở to/, [['&+0', 'show', 'guong', { dur: 0.4 }], ['&+0.2', 'phen', 'light', { at: 'guong', color: '#ff3a3a', r: 70, dur: 4 }], ['&+0', 'cam', { x: 160, y: 10, zoom: 2.1, dur: 1.6 }], ['&+0.6', 'act', 'me', 'start']], 1]] },
        'ar_sp_3.b0': { vai: { ...dam('tan', [[140, -50], [180, 10], [150, 60]]), gia: { look: L('m', 0, '#f0ead8', '#4a6a7a', { beard: true, weapon: 'sword', weaponColor: '#bfe0ff' }), plain: true, name: 'Kiếm tiên già', at: [80, 30], facing: 'me' } }, mo: danh(['tan0', 'me', 'sword_dance', 'wind_blade', { back: 10 }], ['me', 'tan0', 'sword_dance', 'sword_burst', { back: 40 }]), khi: [[/dọn đường/, cung('tan', 3, 'act', 'bow'), 1], [/ghé tai/, [['&+0.2', 'move', 'gia', { to: [34, 6], dur: 1 }], ['&+1.4', 'act', 'gia', 'laugh']], 1]] },
        'ar_dn_2.b1': { mau: ['#02040c', 0.55], vai: { soc: { look: L('m', 1, '#8a6a4a', '#7a5a3a'), plain: true, name: 'Thạch Đầu', at: [44, 14], scale: 0.55, facing: 'up' }, ...dam('dan', [[-120, -30], [-150, 26], [130, -40]], { scale: 0.62 }) }, mo: [['+0', 'pose', 'me', 'sit']], khi: [[/đếm sao bằng tay/, [['&+0', 'cam', { x: 20, y: -20, zoom: 1.9, dur: 3 }], ['&+0.4', 'phen', 'stars_fall', { dur: 3 }]], 1], [/Phải nhìn lâu/, [['&+0', 'cam', { x: 20, y: -120, zoom: 1.3, dur: 3 }], ['&+0.6', 'phen', 'light', { at: [60, -210], color: '#dff0ff', r: 40, dur: 5 }]], 1]] },
        'pt0_1.boss:pt_huyet_khau': { mau: ['#1a0408', 0.3], khi: [[/lá thư bằng da/, [['&+0.3', 'phen', 'item', { at: 'me', shape: 'scroll', color: '#c89a7a', dur: 3 }]], 1], [/gọi Tiểu Linh là hàng/, [['&+0.2', 'act', 'a_thach', 'step']]]] },
        'pt1_2.boss:pt_cuu_xich_ha': { mau: ['#2a0408', 0.32], thoi: 'embers', vai: { lo: vat('tl_lo', 110, [180, -60]) }, khi: [[/tắt thở/, [['&+0.1', 'act', 'cuu_xich_ha', 'fall'], ['&+0.4', 'wfx', 'rock_throw', { at: 'cuu_xich_ha' }]], 1]] },
        'pt2_3.boss:pt_hoa_bat_ta_1': { mau: ['#14081e', 0.3], vai: { khuong_vo_tuong: { npc: 'khuong_vo_tuong', at: [130, -40], scale: 1.5, facing: 'me', hidden: true } }, khi: [[/tan vào ma khí/, [['&+0.2', 'wfx', 'dark_orb', { at: 'hoa_bat_ta' }], ['&+0', 'hide', 'hoa_bat_ta', { dur: 0.8 }], ['&+0.8', 'show', 'khuong_vo_tuong', { dur: 1.2 }], ['&+0', 'phen', 'light', { at: 'khuong_vo_tuong', color: '#8a5ad0', r: 120, dur: 20 }], ['&+0', 'shake', 6, 1.4]], 1]] },
        'pt3_1.boss:pt_hoang_cot_thu': { vai: { x0: vat('ribs', 120, [-190, -50]), x1: vat('ribs', 110, [210, -60]) }, khi: [[/lật một cõi trời/, [['&+0.2', 'pose', 'co_hoang', 'cast', { cast: 'sky_point', dur: 1.6 }], ['&+0.3', 'phen', 'pillar', { at: 'co_hoang', color: '#ffd479', dur: 3 }]]]] },
        'pt4_1.boss:pt_hoa_bat_ta_2': { mau: ['#3a0410', 0.3], vai: { ao: vat('tl_huyet', 190, [110, 30], { flat: true, z: -0.05 }) }, khi: [[/Ao máu cạn dần/, [['&+0.2', 'phen', 'souls', { dur: 6 }], ['&+0', 'hide', 'ao', { dur: 3 }], ['&+0', 'hide', 'hoa_bat_ta', { dur: 2 }], ['&+0', 'tint', '#fff0c0', 0.08, 2.4]], 1]] },
        'pt4_2.boss:pt_vo_tuong_1': { mau: ['#14081e', 0.32], mo: danh(['khuong_vo_tuong', 'me', 'palm_push', 'void_rift', { mag: 13 }], ['me', 'khuong_vo_tuong', 'sword_dance', 'sword_burst'], ['khuong_vo_tuong', 'me', 'heavy_slash', 'dark_orb', { mag: 14 }]), khi: [[/Ta sẽ tới đó trước/, [['&+1', 'wfx', 'void_rift', { at: 'khuong_vo_tuong', up: 30 }], ['&+0.4', 'hide', 'khuong_vo_tuong', { dur: 1 }]]]] },
        'pt5_2.boss:pt_vo_tuong': { mau: ['#0a0418', 0.36], vai: { loi: vat('orb', 40, [40, 10], { hidden: true, flat: true }) }, mo: danh(['khuong_vo_tuong', 'me', 'sky_point', 'chaos_vortex', { xa: 'beam', color: '#8a5ad0', mag: 14 }], ['me', 'khuong_vo_tuong', 'whirlwind', 'sword_burst'], ['khuong_vo_tuong', 'me', 'leap_strike', 'void_rift', { lift: 80, mag: 15 }], ['me', 'khuong_vo_tuong', 'leap_strike', 'explosion', { lift: 90, back: 40, mag: 16 }]), khi: [[/được là cái gì đó/, [['&+1.6', 'act', 'khuong_vo_tuong', 'fall']]], [/Lõi Nguyên Thể rơi khỏi/, [['&+0.2', 'show', 'loi', { dur: 0.6 }], ['&+0', 'phen', 'light', { at: 'loi', color: '#ffe9a0', r: 90, dur: 6 }], ['&+0', 'cam', { x: 30, y: 0, zoom: 2, dur: 1.8 }]], 1]] },

        /* ===== KIẾP TRUYỆN ===== */
        'dk1.mo': { cho: { moc_loi: [70, 0] }, vai: { cay: vat('deadtree', 190, [120, -34]) }, khi: [[/sờ lên vết cháy/, [['&+0', 'face', 'moc_loi', 'right'], ['&+0.4', 'pose', 'moc_loi', 'gesture', { cast: 'finger', dur: 1.6 }], ['&+1.6', 'phen', 'item', { at: 'moc_loi', shape: 'book', dur: 2.8 }]], 1]] },
        'dk3.b1': { mau: ['#0a0c10', 0.24], vai: { c0: vat('deadtree', 130, [-200, -60]), c1: vat('deadtree', 120, [220, -50]) }, khi: [[/đất đen tròn/, [['&+0', 'cam', { x: 0, y: -10, zoom: 1.05, dur: 4 }]], 1], [/mang nước ra/, [['&+0.3', 'phen', 'item', { at: 'tieu_dien', shape: 'bowl', dur: 2.6 }], ['&+0', 'act', 'tieu_dien', 'sigh']]]] },
        'dk3.gap:han_truc': { thoi: 'snow', khi: [[/còn giữ cái bát/, [['&+0.2', 'phen', 'item', { at: 'han_truc', shape: 'bowl', dur: 3.4 }], ['&+0.6', 'act', 'han_truc', 'kneel']]]] },
        'dk5.b2': { mau: ['#0a1024', 0.4], cho: { tieu_dien: [90, -10] }, vai: { tieu_dien: { npc: 'tieu_dien', at: [90, -10], facing: 'up' } }, khi: [[/to bằng cả ngôi nhà/, [['&+0.3', 'phen', 'godray', { at: 'tieu_dien', color: '#cfe0ff', w: 150, dur: 6 }], ['&+0', 'fx', 'lightning', { from: [90, -420], to: [90, -90], color: '#e0e8ff', dur: 1.6 }], ['&+0', 'flash', '#eef4ff', 0.6], ['&+0', 'shake', 14, 1.4], ['&+0', 'cam', { x: 80, y: -50, zoom: 1.3, dur: 1.4 }]], 1]] },
        'dk8.b1': { mau: ['#0a1024', 0.36], khi: [[/tia sét nhỏ bò tới/, [['&+0.2', 'fx', 'lightning', { from: [230, -20], to: 'tieu_dien', color: '#cfe0ff', dur: 2 }], ['&+0.3', 'phen', 'light', { at: 'tieu_dien', part: 'feet', color: '#cfe0ff', r: 60, dur: 6 }]], 1], [/Mẹ\./, [['&+0', 'cam', { zoom: 2.1, dur: 1 }], ['&+0.2', 'act', 'tieu_dien', 'cry']], 1]] },
        'dk9.b1': { thoi: 'rain', mau: ['#0a1024', 0.3], mo: [['+0', 'pose', 'moc_loi', 'meditate', { dur: 3 }], ['+0.3', 'fx', 'lightning', { from: [120, -400], to: 'moc_loi', color: '#e0e8ff', dur: 0.8 }], ['+0', 'flash', '#eef4ff', 0.5], ['+0', 'shake', 12, 0.9]], khi: [[/Sét tắt/, [['&+0.2', 'tint', '#fff0c0', 0.06, 2.4], ['&+2', 'face', 'moc_loi', 'me']], 1], [/đoán sai cái mũi/, [['&+0.2', 'act', 'moc_loi', 'laugh']]]] },

        /* ===== ĐẠO LỘ ===== */
        'dl_mon_28.b1': { vai: { ...dam('de', [[-120, -50], [-170, -10], [-150, 50], [-90, 80], [120, -52], [170, -10], [150, 52], [90, 82]]), b0: vat('nsban', 84, [0, 60]) }, khi: [[/cả sân cùng đáp/, [...cung('de', 8, 'act', 'start'), ['&+0', 'cam', { x: 0, y: 0, zoom: 1.1, dur: 2 }]], 1], [/đừng ngoái lại/, cung('de', 8, 'act', 'bow')]] },
        'dl_mon_31.b1': { khi: [[/đọc chậm/, [['&+0.2', 'phen', 'souls', { dur: 5 }], ['&+0', 'phen', 'item', { at: 'me', shape: 'scroll', dur: 4 }]], 1], [/gợn lên một vòng/, [['&+0.3', 'wfx', 'water_wave', { at: [120, -40], radius: 80 }], ['&+0', 'cam', { x: 60, y: -20, zoom: 1.5, dur: 2 }]], 1], [/ngủ một mạch/, [['&+0.2', 'pose', 'me', 'meditate', { dur: 6 }], ['&+0', 'tint', '#050a20', 0.4, 2]], 1]] },
        'dl_re_1.gap:mac': { vai: { ...dam('dan', [[-190, -50], [-220, 20], [200, -56], [230, 14]]) }, thoi: 'petals', khi: [[/năm nét/, [['&+0.2', 'pose', 'mac', 'gesture', { cast: 'fan_flick', dur: 1.6 }], ['&+0.4', 'phen', 'formation', { at: [50, 34], r: 60, dur: 4 }], ['&+0', 'cam', { x: 50, y: 20, zoom: 1.9, dur: 1.6 }]], 1]] },
        'dl_re_2.gap:mac': { vai: { be: { look: L('m', 2, '#1b1b22', '#8a7a5a'), plain: true, name: '', at: [130, 40], scale: 0.66, facing: 'left' } }, khi: [[/gấp thành con thuyền/, [['&+0.4', 'phen', 'item', { from: 'mac', to: 'be', shape: 'scroll', color: '#fff0c0', dur: 3.2 }], ['&+2.2', 'act', 'be', 'laugh']], 1]] },
        'dl_re_3.gap:mac': { thoi: 'petals', mau: ['#04061a', 0.24], khi: [[/một vệt sáng/, [['&+0.1', 'face', 'me', 'left'], ['&+0', 'cam', { x: -120, y: -60, zoom: 1.2, dur: 2.4 }], ['&+0.4', 'phen', 'light', { at: [-190, -110], color: '#fff0c0', r: 50, dur: 5 }]], 1]] },
        'dl_than_mon.gap:to_dao': { vai: { tuong: vat('owcolossus', 170, [0, -70]), ...dam('de', [[-120, 30], [-160, 70], [120, 30], [160, 70]], { facing: 'up' }) }, khi: [[/pho tượng cao ba trượng/, [['&+0', 'cam', { x: 0, y: -80, zoom: 1.2, dur: 2.4 }], ...cung('de', 4, 'act', 'kneel')], 1]] },
        'dl_than_an.gap:god_ba': { vai: { mieu: vat('owshrine', 150, [30, -64]) }, khi: [[/quét miếu thờ chính mình/, [['&+0.2', 'pose', 'me', 'gesture', { cast: 'fan_flick', dur: 1 }], ['&+1.2', 'pose', 'me', 'gesture', { cast: 'fan_flick', dur: 1 }]], 1]] },
        'dl_than_sat.gap:god_be': { mau: ['#1a0408', 0.3], vai: { dan: vat('nsbuc', 110, [90, 8], { z: -0.05 }), d0: vat('mo_lua', 60, [-60, -70]), d1: vat('mo_lua', 60, [230, -70]), ...dam('dan', [[-190, -30], [-200, 40], [260, 30]]) }, khi: [[/phải ngồi xuống/, [['&+0.2', 'act', 'me', 'kneel'], ['&+0', 'cam', { x: 40, y: 0, zoom: 2.1, dur: 1.8 }]], 1]] },
        'dl_than_tan.gap:god_ba': { vai: { mieu: vat('owshrine', 110, [50, -60]) }, khi: [[/vẽ ngôi miếu vào bản đồ/, [['&+0.2', 'phen', 'item', { at: 'me', shape: 'scroll', dur: 3 }]], 1]] },
        'dl_than_khai.gap:khai_tan': { vai: { bia: vat('stele', 110, [0, -80]), ...dam('dan', [[-130, 40], [-90, 80], [130, 40], [90, 82]], { facing: 'up', scale: 0.7 }) }, khi: [[/bia đá khắc kín/, [['&+0', 'cam', { x: 0, y: -80, zoom: 1.6, dur: 2.2 }], ['&+0', 'phen', 'light', { at: 'bia', color: '#ffd479', r: 80, dur: 4 }]], 1]] }
    };
})();
