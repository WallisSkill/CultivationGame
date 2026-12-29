/* ===========================================================
   ĐẠO LỘ — khung truyện chính Hồi II tới VII cho bốn đường ngoài Tông Môn (dàn ý: docs/plan-dao-lo.md).
   dlMain(đường, { mã: [tên, ...bước] }), mỗi bước là một mảng: đầu mục rồi tới các lời 'ai|lời'.
     'npc@nơi'            gặp và nói chuyện ('@' đứng làm nơi là động phủ, 'goc' là quê)
     'npc@nơi#tình cảnh'  như trên, lúc gặp người ấy đang bị trói, đang khóc... (step.tinh, xem scene.js)
     'go:nơi'             đi tới nơi
     'h:nơi:quái:số'      săn
     'b:boss'             trận boss (mã trong BOSSES hoặc WAY_FOES)
     'g:nơi:giờ:nhãn'     làm việc
     'w:việc:nhãn'        một việc của bảng Đạo lộ
     'e:kiểu:nơi:số:nhãn:quái/loại,...'  sự kiện trên bản đồ (defend, survive, siege, capture, explore)
     'c:npc@nơi|lời hỏi'  lựa chọn, sau đó mỗi lối là ['chữ trên nút', 'cờ', ...lời]
     'i' lời mở, 'o' lời kết
     { patch: { số thứ tự bước gốc: [...lời] } } giữ nguyên bước gốc, chỉ thay lời
=========================================================== */
const DL_COUNT = { defend: 'waves', survive: 'seconds', capture: 'points', siege: 'towers', explore: 'n' };

function dlPlace(text) {
    const at = text.indexOf('@');
    return { npc: text.slice(0, at), loc: text.slice(at + 1) };
}

function dlStep([head, ...say]) {
    const lines = DL_SAY(say.filter(x => typeof x === 'string'));
    if (head.startsWith('c:')) {
        const [who, prompt] = head.slice(2).split('|'), { npc, loc } = dlPlace(who);
        return { ...(npc ? { talk: npc } : {}), loc, choice: { prompt, options: say.map(([text, flag, ...l]) => ({ text, flag, say: DL_SAY(l) })) } };
    }
    const [kind, a, b, ...rest] = head.split(':');
    if (kind === 'go') return { go: a, say: lines };
    if (kind === 'h') return { hunt: { loc: a, name: b, n: Number(rest[0]) }, say: lines };
    if (kind === 'b') return { boss: a, say: lines };
    if (kind === 'g') return { gather: { loc: a, hours: Number(b), label: rest.join(':') }, say: lines };
    if (kind === 'w') return { task: a, label: b, act: a === 'way_sat' ? () => toggleMeditate() : () => openWay(), check: a === 'way_sat' ? AN_SIT(3) : null, say: lines };
    if (kind === 'e') {
        const [n, label, foes, structure] = rest;
        const ev = { loc: b, label, [DL_COUNT[a]]: Number(n), ...(structure ? { structure } : {}) };
        if (foes) ev.foes = foes.split(',').map(f => { const [name, k] = f.split('/'); return { name, kind: k }; });
        if (a === 'explore') ev.lore = lines.splice(0, Number(n)).map(l => l[1]);
        return { [a]: ev, say: lines };
    }
    const [where, tinh] = head.split('#'), { npc, loc } = dlPlace(where);
    return { talk: npc, loc, say: lines, ...(tinh ? { tinh } : {}) };
}

/* Nơi viết tắt: '@' là động phủ của người ẩn tu, 'goc' là quê; đổi ra nơi thật lúc áp truyện */
function dlMark(step) {
    const mark = (o, key) => { if (o?.[key] === '@') { o[key] = null; step.home = true; } else if (o?.[key] === 'goc') { o[key] = 'thanh_thuy'; step.goc = true; } };
    mark(step, 'loc');
    mark(step, 'go');
    if (step.gather) mark(step.gather, 'loc');
    Object.keys(DL_COUNT).forEach(k => { if (step[k]) mark(step[k], 'loc'); });
    return step;
}

function dlMain(way, table) {
    Object.entries(table).forEach(([id, [title, ...rows]]) => {
        const part = { title };
        const steps = [];
        rows.forEach(row => {
            if (!Array.isArray(row)) { part.patch = Object.fromEntries(Object.entries(row.patch).map(([i, l]) => [i, DL_SAY(l)])); return; }
            if (row[0] === 'i') part.intro = DL_SAY(row.slice(1));
            else if (row[0] === 'o') part.outro = DL_SAY(row.slice(1));
            else steps.push(dlMark(dlStep(row)));
        });
        if (steps.length) part.steps = steps;
        WAY_STORY[way][id] = part;
    });
}

/* ---------- Đối thủ xuyên suốt: bản sao của boss mốc, cùng cảnh giới, cùng độ khó ---------- */
Object.assign(NPCS, {
    an_khuyet: { name: 'Đỗ Bất Khuyết', title: 'Sổ quan không chịu nổi một ô trống', look: NPC_LOOK('m', 0, '#1b1b22', '#e4e0d2', { crown: 'guan', weapon: 'fan', weaponColor: '#2b2b35' }) },
    an_tram: { name: 'Trầm Ngư', title: 'Đứa trẻ sống sót của làng Hạ Thủy', look: NPC_LOOK('f', 2, '#1b1b22', '#46647a', { weapon: 'sword', weaponColor: '#9fd3ff' }) },
    sat_ta: { name: 'Tạ Vô Cừu', title: 'Người đi sau ngươi suốt một đời', look: NPC_LOOK('m', 1, '#8c8c96', '#2f3b4a', { weapon: 'sword', weaponColor: '#e8e8f0', eyes: '#55606b' }) },
    tan_tich: { name: 'Mặc Vô Tích', title: 'Tẩy Đồ Sứ, người cầm bút tẩy', look: NPC_LOOK('m', 0, '#e8e8f0', '#f4f4f4', { weapon: 'staff', weaponColor: '#ffffff', eyes: '#8c8c96' }) },
    khai_vien: { name: 'Lục Viễn', title: 'Học trò giỏi nhất', look: NPC_LOOK('m', 2, '#1b1b22', '#3a4a7a', { weapon: 'sword', weaponColor: '#c9d8ff' }) }
});

Object.assign(NPC_VOICES, {
    an_khuyet: { up: ['{me}. Ghi rồi. Còn ô "phe phái" thì sao? Ta đợi được.'], even: ['Ngang ta. Cột này khớp. Cột kia vẫn trống. Ta không ngủ được.'], down: ['Ngươi lên cao tới mức sổ phải nối thêm trang. Mà ô ấy vẫn trống!'], area: 'Nơi này có bốn mươi bảy viên gạch vỡ. Ta đếm hai lần. Lần nào cũng bốn mươi bảy. Dễ chịu thật.' },
    an_tram: { up: ['Người cứ ngồi. Con đứng ngoài này được.'], even: ['Con ngang sư phụ rồi. Con vẫn chưa học được cách ngồi.'], down: ['{me}. Người mạnh như thế, hồi đó cũng mạnh như thế.'], area: 'Con đi qua chỗ này rồi. Có ba nhà cháy, con dựng lại hai. Mai con dựng nốt.' },
    sat_ta: { up: ['Còn yếu thế à? Ta chưa muốn giết ngươi lúc này đâu.'], even: ['Ngang nhau. Hôm nay trời đẹp. Để hôm khác.'], down: ['Ngươi mạnh lên nữa thì ta lại phải tập thêm. Ngươi có biết ta bao nhiêu tuổi rồi không?'], area: 'Chỗ này có nước. Em ta mà đi qua đây thì thể nào cũng dừng lại.' },
    tan_tich: { up: ['Ngươi còn vẽ à. Vẽ thì cứ vẽ.'], even: ['Tay ngươi vững đấy. Tay ta ngày trước cũng thế.'], down: ['{me}. Ta sẽ quên ngươi thôi. Ta quên giỏi lắm. Gần như giỏi.'], area: 'Chỗ này sạch. Ngươi có thấy thiếu gì không? ...Không à. Tốt.' },
    khai_vien: { up: ['Thầy ạ. Con ghi lại hết những câu thầy nói. Kể cả câu sai.'], even: ['Con ngang thầy rồi. Con cứ tưởng tới lúc này con sẽ thấy vui.'], down: ['Thầy lại đi xa hơn con. Thầy làm thế nào mà vừa đi vừa ngoái lại được ạ?'], area: 'Chỗ này kê được bốn trăm bàn, thưa thầy. Con đo rồi. Nếu bỏ lối đi giữa thì bốn trăm rưỡi.' }
});

const WAY_FOES = {};
[['an', 'an_khuyet'], ['sat', 'sat_ta'], ['tan', 'tan_tich'], ['khai', 'khai_vien']].forEach(([way, npc]) => {
    ['thien_tuong', 'nam_mon', 'khoi_loi', 'than_dinh_ve'].forEach(base => {
        const id = `${npc}_${base}`, { kind, name, ...rest } = BOSSES[base];
        BOSSES[id] = { ...rest, npc };
        WAY_FOES[id] = base;
    });
});
