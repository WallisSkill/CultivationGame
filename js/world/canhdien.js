/* ===========================================================
   ĐẠO DIỄN — mọi đoạn thoại nhiệm vụ đủ dài đều được dựng thành cảnh diễn trên bản đồ thật.
   - Bọc completeStep, acceptSideQuest, advanceMainQuest, applyStoryChoice: lời của nhiệm vụ gom thành đoạn, xong lượt thì đưa vào
     hàng chờ của ActionCutscene. Nhiệm vụ đã được tính xong trước khi cảnh chạy, nên bỏ qua hay tua không ảnh hưởng gì.
   - Người nói bước vào hoặc đang đứng đó, quay về nhau, máy quay theo người nói. Lời kể thì diễn theo chữ: đánh, ngã, bay, sấm, lửa...
   - Cảnh viết tay (canhtay.js, bảng CANH_TAY) gắn thêm phông, vai phụ, hiệu ứng, động tác vào đúng câu; lời vẫn lấy từ nhiệm vụ
     nên năm đạo lộ dùng chung được. Khóa '<nhiệm vụ>.<phần>': mo (mở đầu), ket, boss:<trùm> (vừa hạ), truoc:<trùm>, gap:<người>,
     noi:<nơi>, hoặc b<n>, t<n> theo số bước. Thêm '<đạo lộ>/' ở đầu thì chỉ đường đó dùng.
   - Đoạn quá ngắn, việc vặt, lúc đang độ kiếp, tỷ thí, có sự kiện, hay đã tắt trong Cài đặt: dùng hộp thoại như cũ.
=========================================================== */
const CANH = { min: 3, minChars: 170, keep: 90, key: 'tt_canh_dien' };

/* Giọng từ nơi khác: không có người trên sân khấu, chỉ có tiếng */
const CANH_XA = /^\((truyền âm|giọng|rất xa|từ (rất )?xa|từ (dưới|trên|trong)|thư|vọng|lời để lại|tiếng)/i;

const CanhDien = (() => {
    const on = () => { try { return localStorage.getItem(CANH.key) !== '0'; } catch (err) { return true; } };
    const setOn = v => { try { localStorage.setItem(CANH.key, v ? '1' : '0'); } catch (err) { } };
    /* Tên gọi khác của người hay được nhắc trong lời kể */
    const ALIAS = {
        chuong_mon: ['chưởng môn', 'sư phụ'], to_dao: ['thanh dao', 'sư tỷ'], tien_lai: ['bạch lão đầu', 'lão bạch'], mac: ['lão mặc', 'quét lá', 'lão già'], van_nguyet: ['vân nguyệt'], tien_de: ['hạo thiên', 'tiên đế'], dao_tri_mau: ['thánh mẫu'],
        ma_quan: ['ma quân'], ly_khach: ['lữ khách'], thai_bach: ['thái bạch'], nguyen_thuy: ['nguyên thủy', 'phân thân'], thong_thien: ['thông thiên'], thai_thanh: ['thái thanh'], nu_oa: ['nữ oa'], dao_to: ['đạo tổ'], tam_ma_say: ['tâm ma', 'kẻ giống ngươi'],
        phan_do_say: ['hắc bào'], lang_phong: ['lăng phong'], an_que: ['quế nương'], an_dong: ['tiểu đông'], an_hac: ['hạc câm'], sat_yen: ['yến nhi'], tan_kim: ['kim bất hoán'], khai_co: ['cỏ'], khai_nguu: ['đại ngưu'], vong_ky: ['cửu duệ'], vo_danh: ['vô danh'], hd_vo_thuc: ['vô thức'], hd_thu_cuu: ['đệ cửu'], am_duong: ['âm dương'], thich_thien: ['thích thiên']
    };
    const nameOf = id => (id === 'me' ? 'ngươi' : (typeof NPCS !== 'undefined' && NPCS[id]?.name) || '');
    /* Chỗ đứng quanh người chơi: đối diện, chéo, phía sau; ai tới trước đứng gần */
    const SLOTS = [[104, -6], [-108, -30], [34, -70], [172, -52], [-172, 6], [-52, -92], [118, 52], [-120, 58]];

    function shapeOf(text) {
        if (/lá/i.test(text)) return ['leaf', /tím/i.test(text) ? '#b07ae0' : '#9ab85a'];
        if (/chổi/i.test(text)) return ['broom', '#e0c080'];
        if (/kiếm|đao|dao|thương|rìu/i.test(text)) return ['sword', '#d8ecff'];
        if (/cơm|canh|bát|chén|trà|rượu|cháo|bánh/i.test(text)) return ['bowl', '#ffe6b0'];
        if (/sổ|sách|thư|giấy|bản đồ|trang|cuộn|tờ/i.test(text)) return [/sổ|sách/i.test(text) ? 'book' : 'scroll', '#ffe9b0'];
        if (/ngọc|châu|đan|viên|hạt|tử khí|lửa/i.test(text)) return ['orb', /tử khí|tím/i.test(text) ? '#c58bff' : /lửa/i.test(text) ? '#ff9a4a' : '#8fe6d0'];
        return ['bundle', '#ffe2a0'];
    }

    /* Lời kể thành hành động. Mỗi luật: [mẫu, (chủ thể, đối tượng, ngữ cảnh) => các nhịp chạy cùng lúc với câu] */
    const KE = [
        [/sấm|tia sét|tia chớp|lôi (vân|điện|kiếp)|sét (đánh|giáng)/i, (w, o, c) => [['+0.4', 'fx', 'lightning', { from: [c.x(w) + 30, -330], to: w, color: '#bfe0ff', dur: 0.5 }], ['+0.05', 'flash', '#e8f4ff', 0.45], ['+0', 'wfx', 'lightning', { at: w, radius: 60 }], ['+0', 'shake', 9, 0.6], ['+0.9', 'fx', 'lightning', { from: [c.x(w) - 180, -330], to: [c.x(w) - 150, 30], color: '#bfe0ff', dur: 0.45 }]]],
        [/mưa máu/i, () => [['+0', 'phen', 'blood_rain', { dur: 9 }]]],
        [/mưa/i, () => [['+0', 'phen', 'rain', { dur: 10 }], ['+0', 'tint', '#0c1a2c', 0.24, 1]]],
        [/tuyết/i, () => [['+0', 'phen', 'snow', { dur: 12 }]]],
        [/lá (tím|rụng|rơi|bay|khô)|chiếc lá|cánh hoa|hoa rơi|cánh sen/i, (w, o, c) => [['+0', 'phen', 'petals', { dur: 9, n: 26, color: /tím/i.test(c.text) ? '#a878d8' : /hoa|sen/i.test(c.text) ? '#f2b8cc' : '#c0a050' }]]],
        [/lửa|cháy|bốc khói|tro (bay|tàn)|đuốc/i, w => [['+0', 'phen', 'embers', { dur: 9, n: 70 }], ['+0.2', 'phen', 'light', { at: w, part: 'feet', color: '#ff8a3a', r: 70, dur: 5 }]]],
        [/rung (lên|chuyển|bần)|nứt|sập|đổ (xuống|sụp|sầm)|nổ (tung|vang)|vỡ (tan|vụn|ra|đôi)|chấn động/i, w => [['+0.3', 'shake', 10, 0.9], ['+0', 'wfx', 'earth_spike', { at: w, dx: 70, radius: 60 }]]],
        [/cột sáng|sáng (lên|rực|lóa|bừng|chói)|ánh sáng|phát sáng|hào quang|thánh quang/i, (w, o, c) => [['+0.2', 'phen', /cột sáng|từ trời|thánh quang/i.test(c.text) ? 'godray' : 'light', { at: w, part: 'feet', color: /tím/i.test(c.text) ? '#c58bff' : '#ffe9a0', dur: 4.5, r: 110 }]]],
        [/tối (sầm|đi|dần|om)|bóng tối|tắt (dần|đi|ngấm|hẳn)|ngọn đèn.*tắt/i, () => [['+0.2', 'tint', '#04060e', 0.5, 1.2], ['+3', 'tint', '#04060e', 0.08, 1.4]]],
        [/chém|đâm|đánh (trúng|ngã|lui|bật)|vung (tay|kiếm|gậy|rìu)|nhát (kiếm|chém|cuối)|một (kiếm|quyền|gậy|chưởng|đòn)/i, (w, o, c) => (o ? [['+0.3', 'strike', w, o, { fx: 'crit', back: 20 }]] : [['+0.2', 'pose', w, 'cast', { cast: 'heavy_slash', dur: 0.9 }], ['+0.35', 'wfx', 'blood_slash', { at: w, dx: 46, up: 34 }], ['+0', 'shake', 6, 0.35]])],
        [/tan (ra|đi|biến|thành|như|vào|hết)|biến mất|hóa thành|tan\b/i, (w, o, c) => (w === 'me' ? [] : [['+0.8', 'wfx', 'death', { at: w, up: 20 }], ['+0', 'wfx', 'heal', { at: w }], ['+0.1', 'hide', w, { dur: 1.1 }]])],
        [/ngã (xuống|gục|ngửa|sấp|lăn)|gục|quỵ|nằm xuống|buông thõng|đổ gục/i, (w, o, c) => (c.dead(w) || (w === 'me' && !/ngươi (ngã|gục|quỵ)/i.test(c.text)) ? [] : [['+0.3', 'act', w, 'fall']])],
        [/quỳ/i, w => [['+0.3', 'act', w, 'kneel']]],
        [/cúi (đầu|chào|lạy|người)|vái|lạy|chắp tay/i, w => [['+0.3', 'act', w, 'bow']]],
        [/bay (đi|lên|vút|mất)|cưỡi mây|ngự kiếm|đạp kiếm|vút lên/i, (w, o, c) => [['+0.4', 'fly', w, { by: [c.side(w) * 340, -190], lift: 90, dur: 2, state: 'fly_sword' }], ...(w === 'me' ? [] : [['+1.2', 'hide', w, { dur: 0.7 }]])]],
        [/quay (đi|lưng|người đi)|bước đi|đi (xa|mất|khuất)|bỏ đi|rời đi|khuất (sau|dần)|lui (ra|về)/i, (w, o, c) => (w === 'me' ? [] : [['+0.5', 'move', w, { by: [c.side(w) * 210, -40], dur: 2.6 }], ['+1.6', 'hide', w, { dur: 0.9 }]])],
        [/bước (ra|vào|tới|lên|xuống|lại)|hiện ra|xuất hiện|chạy (tới|vào|đến|lên|ra)|đi (tới|ra|vào)/i, (w, o, c) => (c.shown(w) ? [['+0.2', 'move', w, { by: [-c.side(w) * 26, 6], dur: 0.9 }]] : [['+0', 'show', w, { dur: 0.7 }]])],
        [/đưa (cho|ngươi|tay|ra)|trao|chìa|dúi|nhét|đặt .{0,40}(tay|trước mặt|xuống)|thả .{0,30}vào tay|ném (cho|qua)/i, (w, o, c) => { const [shape, color] = shapeOf(c.text), to = w === 'me' ? o : 'me'; return to && to !== w ? [['+0.3', 'pose', w, 'gesture', { cast: 'talisman_toss', dur: 0.8 }], ['+0', 'phen', 'item', { from: w, to, shape, color, dur: 2.8 }]] : []; }],
        [/nhặt|cầm (lên|lấy)|rút (ra|từ|kiếm)|mở (lòng bàn )?tay|gói lại|cất (vào|đi)/i, (w, o, c) => { const [shape, color] = shapeOf(c.text); return [['+0.2', 'act', w, 'bow', { dur: 1 }], ['+0.5', 'phen', 'item', { at: w, shape, color, dur: 2.6 }]]; }],
        [/nhắm mắt|ngồi (xuống|thiền|yên|xếp)|tĩnh tọa|điều tức/i, w => [['+0.4', 'pose', w, 'meditate', { dur: 5 }]]],
        [/ngẩng|nhìn (lên|trời)|trên (trời|cao)|bầu trời/i, (w, o, c) => [['+0.4', 'cam', { x: c.x(w), y: -80, zoom: 1.25, dur: 1.6 }], ['+0', 'face', w, 'up']]],
        [/cười/i, w => [['+0.2', 'act', w, 'laugh']]],
        [/khóc|nước mắt|nức nở/i, w => [['+0.2', 'act', w, 'cry']]],
        [/thở dài|im lặng|lặng (đi|người)/i, w => [['+0.2', 'act', w, 'sigh']]],
        [/giật mình|khựng|sững/i, w => [['+0.2', 'act', w, 'start']]]
    ];

    /* Nhắc tới ai, con gì đang không có mặt thì bóng của họ hiện mờ phía sau người nói */
    let TEN = null;
    function nhacToi(text, bo) {
        if (!TEN) {
            const rows = [];
            Object.entries(typeof NPCS !== 'undefined' ? NPCS : {}).forEach(([k, n]) => { if (k !== 'narr' && n.look && n.name && n.name.split(' ').length > 1) rows.push([n.name, { npc: k }]); });
            Object.entries(typeof BOSSES !== 'undefined' ? BOSSES : {}).forEach(([k, b]) => { const name = b.name || ''; if (b.kind && name.split(' ').length > 1) rows.push([name, { foe: k }]); });
            Object.entries(ALIAS).forEach(([k, list]) => { if (NPCS[k]?.look) list.filter(a => a.length > 5 && a !== 'sư phụ' && a !== 'lão già').forEach(a => rows.push([a.replace(/(^|\s)\p{L}/gu, m => m.toUpperCase()), { npc: k }])); });
            /* Quái của các vùng, và những đám người hay được nhắc chung chung */
            Object.values(LOCATIONS).forEach(l => (l.enemies || []).forEach(e => { if (e?.name && e.name.split(' ').length > 1 && !rows.some(r => r[0] === e.name)) rows.push([e.name, e.look ? { look: e.look } : { creature: e.kind, name: e.name }]); }));
            const nguoi = (robe, extra = {}) => NPC_LOOK('m', 0, '#1b1b22', robe, extra), GIAP = { weapon: 'spear', weaponColor: '#e8eef4', crown: 'guan', outfit: 'armor' };
            [['thiên binh', nguoi('#c9a24a', GIAP)], ['giám binh', nguoi('#c9a24a', GIAP)], ['đốc công', nguoi('#6a4a2a', { weapon: 'saber' })], ['tiên nô', NPC_LOOK('m', 1, '#3a2a1e', '#7a6a54')], ['ma binh', nguoi('#3a2030', { weapon: 'saber', weaponColor: '#c05a5a', aura: '#a8342a' })], ['thổ phỉ', nguoi('#5a3a2a', { weapon: 'saber' })], ['mật thám', nguoi('#3a3a48')], ['quỷ sai', nguoi('#3a4a5a')]].forEach(([w, look]) => rows.push([w, { look, plain: true }]));
            TEN = rows.sort((a, b) => b[0].length - a[0].length);
        }
        const hit = TEN.find(([name, d]) => text.includes(name) && !(d.npc && bo.has(d.npc)) && !(d.foe && bo.has(d.foe)) && !bo.has(name));
        return hit ? { ...hit[1], ten: hit[0] } : null;
    }

    /* Cử chỉ theo lời nói */
    function manner(text, who, to) {
        const t = text.replace(/^\([^)]*\)\s*/, ''), note = (text.match(/^\(([^)]*)\)/) || [])[1] || '';
        if (/cười/i.test(note) || /^(ha|hà|hì|khà)[ ,!.]/i.test(t)) return [['+0.1', 'act', who, 'laugh']];
        if (/khẽ|thì thầm|nói nhỏ/i.test(note)) return [['+0.1', 'act', who, 'step']];
        if (/im lặng|thở/i.test(note)) return [['+0.1', 'act', who, 'sigh']];
        if (/quét|dừng chổi/i.test(note)) return [['+0.1', 'pose', who, 'gesture', { cast: 'fan_flick', dur: 1.1 }]];
        if (/bái (kiến|tạ)|xin lỗi|đa tạ|cảm ơn|thưa (sư|chưởng|ngài|người|lão)|đệ tử (hiểu|nhớ|tuân)|kính/i.test(t)) return [['+0.15', 'act', who, 'bow']];
        if (/^(đây|cầm lấy|cầm|nhận lấy)[ ,.]|cầm lấy|của ngươi đây|cho (con|ngươi|đệ)\b.*(này|đây)/i.test(t) && to && to !== who) { const [shape, color] = shapeOf(t); return [['+0.3', 'pose', who, 'gesture', { cast: 'talisman_toss', dur: 0.8 }], ['+0', 'phen', 'item', { from: who, to, shape, color, dur: 2.6 }]]; }
        if (/^(không|đừng|chưa|chẳng)\b/i.test(t) && t.length < 60) return [['+0.1', 'act', who, 'shake']];
        if (/^\.\.\./.test(t)) return [['+0.1', 'act', who, 'sigh']];
        if (/!$/.test(t) && t.length < 70) return [['+0.1', 'pose', who, 'gesture', { cast: 'finger', dur: 0.9 }]];
        if (/^(ừ|được|phải|đúng|vâng|dạ)[ ,.]/i.test(t)) return [['+0.1', 'act', who, 'nod']];
        return [];
    }

    /* Các khóa cảnh viết tay hợp với một đoạn, khóa riêng của đạo lộ đứng trước */
    function keysOf(q, part, b) {
        const Q = QUEST_INDEX[q], n = /^[bt]\d+$/.test(part) ? Number(part.slice(1)) : -1, s = Q && n >= 0 ? questStepsFor(Q, b)[n] : null, out = [part];
        if (s) {
            const boss = s.boss && ((typeof WAY_FOES !== 'undefined' && WAY_FOES[s.boss]) || s.boss), at = stepLocations(s)[0];
            if (boss) out.push(`${part[0] === 't' ? 'truoc' : 'boss'}:${boss}`);
            if (part[0] === 'b') { if (s.talk) out.push(`gap:${s.talk}`); if (at) out.push(`noi:${at}`); }
        }
        const way = typeof wayId === 'function' ? wayId() : 'mon';
        return [...out.map(p => `${way}/${q}.${p}`), ...out.map(p => `${q}.${p}`)];
    }
    const handOf = s => (s.hand !== undefined ? s.hand : (s.hand = CANH_TAY[keysOf(s.q, s.part, s.b).find(k => CANH_TAY[k])] || null));
    /* Vai của nhiệm vụ nhập vai: người chơi mang hình nhân vật ấy trong mọi cảnh, trừ lời giao việc */
    const roleOf = seg => (typeof vaiAt === 'function' ? vaiAt(seg.q, Number((/^(?:b|t|chon)(\d+)$/.exec(seg.part) || [])[1] || 0)) : null);

    /* Cảnh viết tay có 'doi': [[mẫu, cảnh khác], ...]: tới câu hợp mẫu thì cắt sang phông khác, phần còn lại diễn ở đó */
    function cut(segs) {
        for (let k = 0; k < segs.length; k++) {
            const seg = segs[k], h = handOf(seg);
            /* Đoạn sau có phông riêng thì thành cảnh nối tiếp, không trộn phông với đoạn trước */
            if (k && h && (h.loc || h.dien || h.neo)) return [segs.slice(0, k), segs.slice(k).map(s => ({ ...s, foe: null, foeNpc: null }))];
            if (!h?.doi) continue;
            for (let j = 0; j < h.doi.length; j++) {
                const i = seg.lines.findIndex(l => h.doi[j][0].test(l[1]));
                if (i < 0) continue;
                const head = { ...seg, lines: seg.lines.slice(0, i), hand: { ...h, doi: null, ket: null } }, tail = { ...seg, foe: null, foeNpc: null, lines: seg.lines.slice(i), hand: { ket: h.ket, ...h.doi[j][1], doi: h.doi.slice(j + 1) } };
                return [[...segs.slice(0, k), ...(i || k === 0 && h.mo ? [head] : [])], [tail, ...segs.slice(k + 1)]];
            }
        }
        return null;
    }

    /* ---------- dựng một cảnh từ các đoạn lời ---------- */
    function build(segs, o = {}) {
        const parts = cut(segs);
        if (parts) {
            const list = [parts[0].length ? build(parts[0], o) : null, build(parts[1], { ...o, card: parts[0].length ? null : o.card })].filter(Boolean).flatMap(s => s.phan || [s]);
            list.slice(0, -1).forEach(s => { if (!s.het) { s.beats.push(['>0.2', 'fade', 1, 0.55]); s.het = true; } });
            return list.length > 1 ? { title: o.title || '', phan: list } : list[0] || null;
        }
        const hands = segs.map(handOf).filter(Boolean), hand = Object.assign({}, ...hands), where = typeof hand.loc === 'function' ? hand.loc() : hand.loc, place = where || o.loc, loc = place && place !== state.location ? place : null;
        const cast = { me: { player: true, at: hand.cho?.me || (loc || hand.neo || hand.dien ? [-84, 14] : [0, 0]), facing: 'right' } }, beats = [];
        const role = roleOf(segs[0]), vao = role && (segs[0].part !== 'mo' || hand.nhap), nien = hand.nien || (vao && !hand.vai?.me?.self ? role.nien : null);
        if (vao) { cast.me.look = mythicRoleLook(role); cast.me.name = role.name; } else cast.me.self = true;
        const all = segs.flatMap(s => s.lines), ids = [], far = new Set();
        const xa = new Set(segs.flatMap(s => handOf(s)?.xa || []));
        all.forEach(([who, text]) => { if (xa.has(who) || who === 'me' || who === 'narr' || !NPCS[who]) return; if (CANH_XA.test(text)) { if (!ids.includes(who)) far.add(who); } else { far.delete(who); if (!ids.includes(who)) ids.push(who); } });
        /* Người đang đứng sẵn quanh đó thì giữ chỗ của họ; người khác vào từ ngoài khung */
        const p = !loc && typeof ActionField !== 'undefined' ? ActionField.player : null, vang = !!hand.vai?.me?.hidden, mid = vang ? [0, 0] : cast.me.at, dead = new Set();
        let slot = segs.some(s => s.foe) ? 1 : 0;
        ids.forEach((id, i) => {
            const spot = p && !hand.neo && !hand.dien && !hand.cho?.[id] ? SanKhau.spotOf(id) : null, dx = spot ? spot.x - p.x : 0, dy = spot ? spot.y + SCENE_NPC_FOOT - p.y : 0, d = Math.hypot(dx, dy);
            const at = hand.cho?.[id] || (spot && (d < 330 && d > 46 || spot.ngoi != null) ? [dx, dy] : [mid[0] + SLOTS[slot % SLOTS.length][0], mid[1] + SLOTS[slot % SLOTS.length][1]]);
            if (!(spot && d < 330)) slot++;
            /* Bước vào từ ngoài khung chỉ khi là người thứ hai trở đi hoặc lời mở đầu */
            const enters = !hand.cho?.[id] && !(spot && d < 330) && (i > 0 || segs[0].part === 'mo') && !loc;
            cast[id] = { npc: id, at, facing: at[0] > mid[0] ? 'left' : 'right', hidden: enters };
            if (spot?.ngoi != null) { cast[id].state = 'sit'; cast[id].seat = spot.ngoi; }
            cast[id].enters = enters;
        });
        const kind = segs.find(s => s.foe)?.foe;
        if (kind) { cast.ke_dich = { foe: kind, at: hand.cho?.ke_dich || [mid[0] + 96, mid[1] + 6], facing: 'left' }; }
        Object.entries(hand.vai || {}).forEach(([id, d]) => { cast[id] = { ...cast[id], ...d }; if (d.at) cast[id].enters = false; });
        const main = ids[0] || (kind ? 'ke_dich' : null), pos = {}, seen = new Set(), last = { who: main || 'me' };
        Object.entries(cast).forEach(([id, d]) => { pos[id] = d.at.slice(); if (!d.hidden) seen.add(id); });
        if (main) cast.me.facing = main;
        if (main && cast[main]) cast[main].facing = 'me';
        const ctx = { x: id => (pos[id] ? pos[id][0] : 0), side: id => Math.sign((pos[id] || [1])[0] - mid[0]) || 1, dead: id => dead.has(id), shown: id => seen.has(id), text: '' };
        const cam = (x, y, zoom, dur, t = '>') => beats.push([t, 'cam', { x, y, zoom, dur }]);
        /* Cảnh vắng mặt người chơi: máy quay ở lại với người ở đó */
        const focus = id => { const a = vang && id === 'me' ? mid : pos[id] || mid, b = id === 'me' ? pos[last.who] || mid : mid; return [a[0] * 0.62 + b[0] * 0.38, a[1] * 0.62 + b[1] * 0.38]; };
        /* Cảnh viết tay dùng chung cho năm đường: ai không có mặt ở đường này thì bỏ nhịp của người ấy; kẻ thua biết nói thì chính là 'ke_dich' */
        const foeAs = !cast.ke_dich && segs.find(s => s.foeNpc && cast[s.foeNpc])?.foeNpc, who = id => (id === 'ke_dich' && foeAs ? foeAs : id);
        const here = id => typeof id !== 'string' || !!cast[id];
        const fitBeat = b => {
            const [t, op, a, v, o] = b;
            if (['move', 'fly', 'pose', 'show', 'hide', 'scale', 'act', 'bubble', 'canh'].includes(op)) return cast[who(a)] ? [t, op, who(a), v, o] : null;
            if (op === 'face') return cast[who(a)] ? [t, op, who(a), who(v)] : null;
            if (op === 'strike') return cast[who(a)] && cast[who(v)] ? [t, op, who(a), who(v), o] : null;
            if (['fx', 'phen', 'wfx'].includes(op) && v) { const q = { ...v }; for (const k of ['at', 'from', 'to', 'of']) if (typeof q[k] === 'string') { q[k] = who(q[k]); if (!here(q[k])) return null; } if (q.targets) { q.targets = q.targets.map(who).filter(here); if (!q.targets.length) return null; } return [t, op, a, q, o]; }
            return b.slice();
        };
        const run = list => (list || []).map(fitBeat).filter(Boolean).forEach(b => { beats.push(b); track(b); });
        const track = b => { const [, op, who, v] = b; if (op === 'show') seen.add(who); if (op === 'hide') seen.delete(who); if (op === 'act' && v === 'fall') dead.add(who); if (op === 'act' && v === 'stand') dead.delete(who); if ((op === 'move' || op === 'fly') && pos[who]) pos[who] = v.to ? v.to.slice() : [pos[who][0] + (v.by?.[0] || 0), pos[who][1] + (v.by?.[1] || 0)]; };
        const subject = text => {
            const low = text.toLowerCase(), first = Object.keys(cast).map(id => { const n = nameOf(cast[id].npc || id).toLowerCase(), short = n.split(' ').slice(-2).join(' '), at = id === 'me' ? low.search(/(^|[^\p{L}])ngươi([^\p{L}]|$)/u) : Math.min(...[n, short, ...(ALIAS[id] || [])].filter(q => q.length > 2).map(q => { const k = low.indexOf(q); return k < 0 ? 1e9 : k; }), 1e9); return [id, at < 0 ? 1e9 : at]; }).filter(q => q[1] < 1e9).sort((a, b) => a[1] - b[1]);
            if (kind && /(ngã|gục|tan|quỳ|đổ|nằm|lùi)/i.test(low) && first[0]?.[0] !== 'me') return 'ke_dich';
            if (first.length) return first[0][0];
            if (last.who !== 'me' && cast[last.who] && /(ngã|gục|tan (ra|đi)|biến mất|buông thõng|quay đi|cười)/i.test(low)) return last.who;
            return /(^|[^\p{L}])(hắn|lão|bà|nàng|ông|cô|nó|y|đứa)([^\p{L}]|$)/iu.test(low) && last.who !== 'me' && cast[last.who] ? last.who : 'me';
        };

        /* Mở cảnh */
        const wide = [main ? (pos[main][0] + mid[0]) / 2 : mid[0], main ? (pos[main][1] + mid[1]) / 2 : mid[1]];
        const daNhac = new Set(['me', ...Object.keys(cast), ...Object.values(cast).map(d => d.npc || d.foe).filter(Boolean), ...Object.values(cast).map(d => nameOf(d.npc || '')).filter(Boolean)]);
        if (kind) daNhac.add(BOSSES[kind]?.name);
        let bongSo = 0, chan = 0;
        const script = { title: o.title || '', stage: 'map', seed: (typeof hashText === 'function' ? hashText(`${segs[0].q}${segs[0].part}`) : 7) % 9999, loc, dien: hand.dien, neo: hand.neo, lech: hand.lech, ...(nien ? { nien } : {}), cast, beats, cam: { x: wide[0] - 26, y: wide[1] - 6, zoom: 1.12, ...hand.may } };
        if (hand.mau) script.tint = hand.mau;
        if (hand.thoi) [].concat(hand.thoi).forEach(k => beats.push([0, 'phen', k, { dur: 600, hold: true, n: k === 'petals' ? 34 : undefined }]));
        if (o.card) beats.push([0.5, 'title', o.card[0], o.card[1], 2.9]);
        cam(hand.may?.x ?? wide[0], hand.may?.y ?? wide[1], hand.may?.zoom || 1.42, 1.6, 0.2);
        if (o.card) beats.push([2.9, 'cam', { dur: 0.3 }]);
        run(hand.mo);
        /* Vừa hạ xong một trận: kẻ thua ngã xuống rồi tan đi, hoặc bỏ chạy nếu lời truyện nói thế; kẻ thua còn nói thì khuỵu gối mà nói */
        const beaten = segs.find(s => s.foeNpc)?.foeNpc, rival = kind ? 'ke_dich' : beaten && cast[beaten] ? beaten : null;
        /* Trận chưa có dàn riêng: vài hiệp đấu theo hạt của nhiệm vụ, để không trận nào giống hệt trận nào */
        if (rival && !hand.mo?.some(b => b[1] === 'strike') && !hand.vai?.ke_dich) {
            const pick = (list, n) => list[(script.seed >> n) % list.length], el = BOSSES[kind || '']?.element || null;
            const cua = { 'Hỏa': ['fireball', 'spirit_fire'], 'Thủy': ['water_wave', 'ice_shard'], 'Mộc': ['wood_vine', 'thorn_aura'], 'Thổ': ['earth_spike', 'rock_throw'], 'Kim': ['wind_blade', 'sword_burst'] }[el] || ['dark_orb', 'shadow_claw', 'earth_spike', 'lightning', 'explosion'];
            run([['>', 'strike', rival, 'me', { pose: pick(['heavy_slash', 'palm_push', 'dragon_claw', 'leap_strike'], 0), fx: pick(cua, 2), back: 26, mag: 8 }], ['>0.05', 'strike', 'me', rival, { pose: pick(['sword_dance', 'whirlwind', 'heavy_slash'], 3), fx: pick(['sword_burst', 'wind_blade', 'crit'], 5), back: 24, mag: 8 }]]);
        }
        if (kind && !hand.vai?.ke_dich) {
            const s = ctx.side('ke_dich'), flees = /(chạy|trốn|thoát|rút) (về|khỏi|xuống|mất|lui|đi)/i.test(segs[0].lines.map(l => l[1]).slice(0, 3).join(' '));
            beats.push([0.7, 'strike', 'me', 'ke_dich', { back: 34, pose: 'leap_strike', gap: 58 }]);
            run(flees ? [['>', 'move', 'ke_dich', { by: [s * 260, -60], dur: 1.5, state: 'run' }], ['+0.9', 'hide', 'ke_dich', { dur: 0.6 }]] : hand.xac ? [['>', 'act', 'ke_dich', 'fall']] : [['>', 'act', 'ke_dich', 'fall'], ['>0.6', 'wfx', 'death', { at: 'ke_dich', up: 10 }], ['+0', 'hide', 'ke_dich', { dur: 0.9 }]]);
        } else if (beaten && cast[beaten] && !hand.mo) run([['>', 'strike', 'me', beaten, { back: 30 }], ['>', 'act', beaten, 'kneel']]);

        segs.forEach(seg => {
            const h = handOf(seg) || {};
            if (seg !== segs[0]) run(h.mo);
            seg.lines.forEach(([who, text], i) => {
                const cue = (h.khi || []).filter(([k]) => (typeof k === 'number' ? k === i : k.test(text))), hush = cue.some(c => c[2]);
                ctx.text = text;
                cue.forEach(c => run((c[1] || []).filter(b => String(b[0])[0] !== '&')));
                if (who === 'narr') {
                    const w = subject(text), o2 = Object.keys(cast).find(id => id !== w && seen.has(id) && !dead.has(id) && (id === 'ke_dich' || w !== 'me' || id === last.who)) || null, at = focus(w);
                    cam(at[0], at[1], 1.4, 1);
                    beats.push(['+0.1', 'narr', text]);
                    if (!hush && cast[w]) { if (!seen.has(w) && w !== 'me') { beats.push(['+0', 'show', w, { dur: 0.6 }]); seen.add(w); } let n = 0; for (const [re, make] of KE) { if (n >= 3) break; if (!re.test(text)) continue; const list = make(w, o2, ctx); if (list.length) { n++; run(list); } } }
                } else {
                    const id = who === 'me' ? 'me' : cast[who] && !(CANH_XA.test(text) && far.has(who)) ? who : null;
                    if (id && !seen.has(id)) {
                        /* Người mới tới: đi vào từ phía mình đứng, không hiện ra giữa đất */
                        const s = ctx.side(id), to = pos[id].slice();
                        cast[id].at = [to[0] + s * 190, to[1] - 14];
                        beats.push(['>', 'show', id, { dur: 0.3 }], ['+0', 'move', id, { to, dur: 1.25 }]);
                        seen.add(id);
                    }
                    const at = id ? focus(id) : mid, loud = /!$/.test(text) && text.length < 60;
                    cam(at[0], at[1], id ? (loud ? 1.95 : text.length < 34 ? 1.82 : 1.66) : 1.4, id === last.cam ? 0.9 : 0.75);
                    last.cam = id;
                    if (id && !dead.has(id)) { const to = id === 'me' ? (cast[last.who] && last.who !== 'me' ? last.who : main) : last.said && last.said !== id && cast[last.said] ? last.said : 'me'; if (to && to !== id) beats.push(['+0', 'face', id, to]); if (to && to !== id && !dead.has(to)) beats.push(['+0', 'face', to, id]); }
                    beats.push(['+0.1', 'say', id || who, text]);
                    const zoom = id ? (loud ? 1.95 : text.length < 34 ? 1.82 : 1.66) : 1.4;
                    if (id && !hush && !dead.has(id)) {
                        const lam = manner(text, id, id === 'me' ? last.who : 'me');
                        run(lam);
                        /* Câu dài: người nói không đứng chôn chân. Đi vài bước, giơ tay, gật, xen kẽ nhau */
                        if (!lam.length && text.length > 58 && cast[id].state !== 'sit' && !cast[id].carry) { const s = ctx.side(id) || (chan % 2 ? 1 : -1), kieu = chan++ % 4; run(kieu === 0 ? [['+0.9', 'move', id, { by: [s * 24, 4], dur: 0.9 }]] : kieu === 1 ? [['+0.8', 'pose', id, 'gesture', { cast: 'finger', dur: 1.1 }]] : kieu === 2 ? [['+0.8', 'move', id, { by: [-s * 24, -4], dur: 0.9 }]] : [['+0.8', 'pose', id, 'gesture', { cast: 'fan_flick', dur: 1 }]]); }
                    }
                    const nho = id && text.length > 40 && !hush ? nhacToi(text, daNhac) : null;
                    if (nho && bongSo < 4) {
                        const b = `bong${bongSo++}`, s = ctx.side(id) || 1, big = !!(nho.foe || nho.creature);
                        cast[b] = { name: '', plain: true, ...nho, mo: 0.5, at: [at[0] + s * (big ? 120 : 96), at[1] - 62], scale: 1, facing: id, hidden: true, z: 3 };
                        if (nho.npc || nho.foe) daNhac.add(nho.npc || nho.foe);
                        daNhac.add(nho.ten);
                        const cho = Math.min(1.6, text.indexOf(nho.ten) * 0.028);
                        beats.push([`+${cho.toFixed(2)}`, 'show', b, { dur: 0.7 }], ['+0', 'phen', 'light', { at: b, color: '#bcd8f0', r: 74, dur: 3.4 }], ['+2.6', 'hide', b, { dur: 0.8 }]);
                    }
                    /* Máy quay trôi chậm vào người nói suốt câu dài */
                    if (id && text.length > 44) beats.push(['+0.1', 'cam', { x: at[0] * 0.8 + (pos[id]?.[0] || 0) * 0.2, y: at[1] * 0.8 + (pos[id]?.[1] || 0) * 0.2, zoom: zoom + 0.2, dur: Math.min(4.5, text.length * 0.045), ease: 'linear' }]);
                    if (id) { if (id !== 'me') last.who = id; last.said = id; }
                }
                cue.forEach(c => run((c[1] || []).filter(b => String(b[0])[0] === '&').map(b => [String(b[0]).slice(1) || '+0.1', ...b.slice(1)])));
                beats.push(['>', 'cam', { dur: 0.12 }]);
            });
            run(h.ket);
        });
        if (!beats.some(b => ['say', 'narr', 'bubble', 'strike'].includes(b[1]))) return null;
        return script;
    }

    /* ---------- lúc nào thì chiếu ---------- */
    function allowed() {
        if (!on() || typeof document === 'undefined' || document.hidden || !SanKhau.usable()) return false;
        const f = ActionField;
        if (f.deadAt || f.player.state === 'dead' || window._battleActive || (typeof trialActive === 'function' && trialActive())) return false;
        if (typeof FieldEvents !== 'undefined' && FieldEvents.active) return false;
        if (typeof PhaKiep !== 'undefined' && PhaKiep.busy) return false;
        if (state.activity?.type === 'travel' || (typeof actionTravel !== 'undefined' && actionTravel.open)) return false;
        if (typeof coop !== 'undefined' && (coop.helping || coop.helpers?.length)) return false;
        return !document.querySelector('.ascend');
    }

    const small = q => !!(q?.stageQuest || q?.guide || /^(st_|intel_|gate_|open_|an_|lo_)/.test(q?.id || ''));
    function worth(segs) {
        if (segs.some(handOf)) return true;
        const lines = segs.flatMap(s => s.lines);
        const main = segs[0].q[0] === 'm', chars = lines.reduce((n, l) => n + l[1].length, 0);
        return !small(QUEST_INDEX[segs[0].q]) && (main ? lines.length >= 2 && chars >= 70 : lines.length >= CANH.min && chars >= CANH.minChars);
    }

    function cardOf(seg) {
        const q = QUEST_INDEX[seg.q];
        if (seg.part !== 'mo' || !q) return null;
        return [q.title, q.id[0] === 'm' && q.act ? ACTS[q.act - 1].name.split('—').pop().trim() : LOCATIONS[q.loc]?.name || ''];
    }

    function record(segs) {
        state.canhXem = (state.canhXem || []).filter(r => !(r.q === segs[0].q && r.p[0] === segs[0].part));
        state.canhXem.push({ q: segs[0].q, p: segs.map(s => s.part), b: segs[0].b || null, l: state.location, t: Date.now() });
        if (state.canhXem.length > CANH.keep) state.canhXem.splice(0, state.canhXem.length - CANH.keep);
    }

    function show(segs, original) {
        const lines = segs.flatMap(s => s.lines), box = () => { if (lines.length) original(lines); };
        if (!worth(segs)) { ActionCutscene.busy ? ActionCutscene.push({ fn: box }) : box(); return; }
        record(segs);
        ActionCutscene.push({ key: `canh:${segs[0].q}.${segs[0].part}`, make: () => (allowed() ? build(segs, { title: QUEST_INDEX[segs[0].q]?.title || '', card: cardOf(segs[0]) }) : null), box });
    }

    /* ---------- gom lời theo lượt ---------- */
    let depth = 0, segs = [], after = [], now = null;
    function flush(original) {
        const all = segs, fns = after;
        segs = []; after = [];
        const groups = [];
        all.forEach(s => { const g = groups[groups.length - 1]; if (g && g[0].q === s.q && s.part !== 'mo') g.push(s); else groups.push([s]); });
        groups.forEach(g => show(g, original));
        fns.forEach(fn => ActionCutscene.push({ fn }));
    }

    function scope(ctx, original, fn) {
        const was = now;
        now = ctx; depth++;
        try { return fn(); } finally { now = was; if (--depth === 0) flush(original); }
    }

    function install() {
        if (typeof window === 'undefined' || typeof window.playDialogue !== 'function' || typeof ActionCutscene === 'undefined' || typeof SanKhau === 'undefined') return;
        const say = window.playDialogue;
        window.playDialogue = lines => {
            if (!lines?.length) return;
            if (now) { segs.push({ q: now.q, part: now.part(), lines, foe: now.foe, foeNpc: now.foeNpc, b: now.b }); return; }
            const e = state.endingId && typeof ENDINGS !== 'undefined' ? ENDINGS.find(x => x.id === state.endingId && x.lines.length === lines.length && x.lines[0] === lines[0][1]) : null;
            if (e) { show([{ q: 'ending', part: e.id, lines }], say); return; }
            if (ActionCutscene.busy) ActionCutscene.push({ fn: () => say(lines) }); else say(lines);
        };
        const wrap = (name, make) => { const own = window[name]; if (typeof own === 'function') window[name] = make(own); };
        wrap('completeStep', own => rt => {
            const q = rt && QUEST_INDEX[rt.id], i = rt?.step, step = rt && questStep(rt), b = rt?.b;
            if (!q) return own(rt);
            let n = 0;
            return scope({ q: q.id, b, foe: step?.boss && !talker(step) ? step.boss : null, foeNpc: step?.boss ? talker(step) : null, part: () => (n++ === 0 && step?.say ? `b${i}` : 'ket') }, say, () => {
                const out = own(rt), next = state.questActive.includes(rt) ? rt.step : -1, t = next > i ? handOf({ q: q.id, part: `t${next}`, b }) : null;
                if (t && next === i + 1) segs.push({ q: q.id, part: `t${next}`, lines: t.loi || [], b, hand: t });
                return out;
            });
        });
        wrap('acceptSideQuest', own => id => scope({ q: id, part: () => 'mo' }, say, () => own(id)));
        wrap('advanceMainQuest', own => () => { const q = mainQuestRuntime() ? null : nextMainQuest(); return q ? scope({ q: q.id, part: () => 'mo' }, say, () => own()) : own(); });
        wrap('applyStoryChoice', own => (id, k) => { const rt = state.questActive.find(x => x.id === id); return rt ? scope({ q: id, b: rt.b, part: () => `chon${rt.step}` }, say, () => own(id, k)) : own(id, k); });
        wrap('queueEndingChoice', own => () => { if (depth || ActionCutscene.busy) after.push(() => { dialogueQueue.push({ ending: true }); if (!document.getElementById('dialogueLayer')?.classList.contains('open')) nextDialogue(); }); else own(); });
    }

    const talker = step => step.say?.find(l => l[0] !== 'me' && l[0] !== 'narr' && bossSpeaks(step.boss, l[0]))?.[0] || null;
    function bossSpeaks(boss, who) {
        const B = BOSSES[boss] || {};
        if (B.npc?.goc) return B.npc.goc === who;
        const n = typeof B.npc === 'string' ? NPCS[B.npc]?.name : B.npc?.name || B.name;
        return !!n && NPCS[who]?.name === n;
    }

    /* ---------- xem lại ---------- */
    function linesOf(q, part, b) {
        if (q === 'ending') return (ENDINGS.find(e => e.id === part)?.lines || []).map(t => ['narr', t]);
        const Q = QUEST_INDEX[q];
        if (!Q) return [];
        if (part === 'mo') return questIntro(Q, b) || [];
        if (part === 'ket') return Q.outro || [];
        if (part[0] === 't') return handOf({ q, part, b })?.loi || [];
        const step = questStepsFor(Q, b)[Number(part.replace(/\D/g, ''))];
        if (!step) return [];
        if (part.startsWith('chon')) { const picked = state.storyChoices?.[q], o = step.choice?.options.find(x => storyText(x.text) === picked); return o?.say || []; }
        const v = step.sayIf?.find(x => storyFlagSet(x.flag));
        return (v || step).say || [];
    }

    function replay(i) {
        const r = (state.canhXem || [])[i];
        if (!r) return;
        document.querySelectorAll('.world-modal').forEach(m => { m.style.display = 'none'; });
        if (typeof closeWindows === 'function') closeWindows();
        const list = r.p.map(part => ({ q: r.q, part, lines: linesOf(r.q, part, r.b), b: r.b })).filter(s => s.lines.length || handOf(s));
        const lines = list.flatMap(s => s.lines);
        if (!list.length) { showToast('Cảnh này không còn trong truyện của đạo lộ đang đi.', 'info'); return; }
        const was = on();
        ActionCutscene.push({ key: 'xemlai', make: () => { setOn(true); try { return allowed() ? build(list, { loc: r.l, title: QUEST_INDEX[r.q]?.title || '', card: cardOf(list[0]) }) : null; } finally { setOn(was); } }, box: () => playDialogue(lines) });
    }

    function openLog() {
        const list = (state.canhXem || []).map((r, i) => ({ r, i })).reverse(), word = p => (p === 'mo' ? 'Mở đầu' : p === 'ket' ? 'Kết' : p[0] === 't' ? 'Trước trận' : p.startsWith('chon') ? 'Lựa chọn' : `Chặng ${Number(p.slice(1)) + 1}`);
        openWorldModal('canhLogModal', 'Xem lại cảnh truyện', list.length ? list.map(({ r, i }) => `<div class="market-row canh-row"><span><b>${r.q === 'ending' ? 'Kết cục' : QUEST_INDEX[r.q]?.title || r.q}</b> <span class="small">${r.q === 'ending' ? '' : word(r.p[0])}${LOCATIONS[r.l] ? ` · ${LOCATIONS[r.l].name}` : ''}</span></span><button class="mini-btn" onclick="CanhDien.replay(${i})">Xem</button></div>`).join('') : '<div class="small">Chưa có cảnh nào. Cảnh truyện đã diễn sẽ nằm ở đây.</div>');
    }

    function mountUi() {
        const row = document.getElementById('qualityRow');
        if (row && !document.getElementById('canhRow')) {
            const el = document.createElement('div');
            el.id = 'canhRow';
            el.className = 'ui-setting';
            el.innerHTML = `<b>Cảnh truyện</b><div class="small">Lời nhiệm vụ được diễn trên bản đồ. Tắt thì hiện bằng hộp thoại.</div><label><input type="checkbox" ${on() ? 'checked' : ''}> Tự diễn cảnh truyện</label>`;
            el.addEventListener('change', ev => setOn(ev.target.checked));
            row.after(el);
        }
        const log = document.getElementById('log');
        if (log && !document.getElementById('canhLogBtn')) {
            const btn = document.createElement('button');
            btn.id = 'canhLogBtn'; btn.type = 'button'; btn.className = 'mini-btn'; btn.textContent = 'Xem lại cảnh truyện';
            btn.addEventListener('click', openLog);
            log.before(btn);
        }
    }

    install();
    if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUi); else mountUi(); }
    return { build, keysOf, handOf, talker, allowed, worth, on, setOn, replay, openLog, linesOf, RULES: KE };
})();
if (typeof window !== 'undefined') window.CanhDien = CanhDien;
