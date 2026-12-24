/* ===========================================================
   LINH CĂN — hấp thụ linh khí trước và sau Nguyên Anh.
   Luyện Khí, Trúc Cơ, Kim Đan: mỗi linh căn là một bình chứa riêng. Muốn bình đó giữ được linh khí thì phải làm việc hợp với nó
     (Thủy tập khống chế nước, Hỏa cảm ngộ lửa, Thổ nghe đất...). Mỗi đại cảnh giới một bậc thành thạo, làm xong mới hấp thụ được,
     và đủ mọi bình mới lên tiểu kỳ. Đơn linh căn vì thế đi nhanh nhất.
   Từ Nguyên Anh: vạn căn tề tựu, chỉ còn hấp thụ linh khí; nhiều linh căn mạnh dần lên (rootMight, rootUnity trong balance.js).
   state.ngo = { from: đại cảnh giới bắt đầu áp luật này, done: { cảnh giới: [hành đã cảm ngộ] } }
     Save cũ: cảnh giới đang đứng giữ cách cũ, từ cảnh giới kế mới áp.
=========================================================== */
const NGO_TIERS = ['Sơ ngộ', 'Thuần thục', 'Tinh thông'];
const NGO_COLORS = { 'Kim': '#e2c25a', 'Mộc': '#6cc476', 'Thủy': '#4fa8f0', 'Hỏa': '#f0683a', 'Thổ': '#c08a45' };
const NGO_SLUG = { 'Kim': 'kim', 'Mộc': 'moc', 'Thủy': 'thuy', 'Hỏa': 'hoa', 'Thổ': 'tho' };

/* Ba bậc cho mỗi hành: [nơi, tên, vì sao, việc phải làm, lời lúc ngộ ra] */
const NGO_WORK = {
    'Thủy': [
        ['thanh_thuy', 'Nước Trong Lòng Tay', 'Nước không nghe lời kẻ nắm chặt. Muốn giữ được Thủy khí, trước hết phải bưng nổi một giọt nước mà không làm vỡ nó.',
            { puzzle: { mode: 'orbs', n: 3, label: 'Dẫn ba giọt linh thủy về đài nước' } },
            ['narr|Giọt thứ nhất vỡ vì ngươi sợ nó vỡ. Tới giọt thứ ba, ngươi quên mất là mình đang bưng.', 'me|Thì ra không phải ta giữ nước. Là nước chịu ở lại.', 'narr|Trong đan điền, dòng khí màu lam lần đầu tiên đọng lại.']],
        ['thanh_thuy', 'Năm Xoáy Nước', 'Bưng được một giọt thì dễ. Giữ năm dòng cùng xoay mà không dòng nào kéo đổ dòng nào, đó mới là khống chế.',
            { puzzle: { mode: 'lanterns', n: 5, seconds: 50, label: 'Khơi năm xoáy nước, giữ cho cùng xoay' } },
            ['narr|Năm xoáy cùng xoay một nhịp. Ngươi nhận ra nhịp ấy là nhịp tim mình.', 'me|Tim loạn thì nước loạn.']],
        ['thanh_van', 'Đường Về Của Nước', 'Nước nào cũng đang đi về một chỗ. Hiểu được nó đi đâu thì sai khiến nó không cần dùng sức nữa.',
            { puzzle: { mode: 'runes', order: ['Sương', 'Suối', 'Sông', 'Biển', 'Mây'], label: 'Mở năm mạch nước theo đường nó đi', clue: 'Đọng trên lá trước, rồi chảy trong khe, rồi ra đồng rộng, rồi về nơi mặn, rồi lại lên trời.' } },
            ['narr|Mạch cuối cùng mở ra ở trên đầu ngươi. Trời đổ một cơn mưa nhỏ, chỉ vừa bằng chỗ ngươi đứng.', 'me|Đi một vòng, rồi lại về. Tu hành chắc cũng vậy.']]
    ],
    'Hỏa': [
        ['thiet_cot', 'Bốn Lò Một Lửa', 'Lửa mới nhóm thì ham ăn, lửa cháy lâu thì biết chờ. Thắp nhiều bếp cùng lúc mới thấy mỗi ngọn một tính.',
            { puzzle: { mode: 'lanterns', n: 4, seconds: 48, label: 'Nhóm bốn lò trước khi lò đầu tắt' } },
            ['narr|Lò thứ nhất gào, lò thứ hai ho khói, lò thứ ba lì ra không chịu cháy. Lò thứ tư, ngươi chỉ cần thổi nhẹ.', 'me|Lửa cũng như người. Hiểu tính rồi mới gọi được.']],
        ['van_long', 'Những Ngọn Lửa Trong Thành', 'Có lửa nấu cơm, có lửa rèn dao, có lửa đưa tang. Ngồi nhìn cho đủ thì biết lửa không chỉ để đốt.',
            { explore: { n: 4, label: 'Ngồi nhìn bốn ngọn lửa trong thành', lore: ['Lửa bếp nhà nghèo: nhỏ, vàng, nuôi được sáu miệng ăn.', 'Lửa lò rèn: trắng ở giữa. Người thợ nói màu ấy nghĩa là sắt đang nghe lời.', 'Ngọn đèn ở cổng thành: cháy cho người về muộn, dù đêm nay không có ai về.', 'Nến trước linh cữu: người ta che gió cho nó bằng cả hai tay.'] } },
            ['me|Lửa không có ý của nó. Nó mang ý của người nhóm.', 'narr|Hỏa khí trong người ngươi thôi chạy lung tung. Nó đang chờ ngươi nói muốn gì.']],
        ['huyet_sat', 'Đứng Trong Lửa', 'Hiểu lửa rồi thì phải để lửa hiểu mình. Đứng giữa hỏa khí bốc từ lòng đất, không chạy, không chống.',
            { survive: { seconds: 45, label: 'Trụ giữa địa hỏa phun trào', foes: [{ name: 'Hỏa Linh Hoang', kind: 'spirit' }] } },
            ['narr|Áo cháy sém, tóc cháy sém, da thì không.', 'me|Ta không chịu đựng nó. Ta là chỗ cho nó cháy.']]
    ],
    'Thổ': [
        ['thiet_cot', 'Nghe Đất', 'Đất không nói, nên ít ai nghe. Đặt tay lên ba mạch đất, đứng yên cho tới khi biết nó đang đau ở đâu.',
            { explore: { n: 3, label: 'Đặt tay lên ba mạch đất', lore: ['Mạch thứ nhất rung nhẹ: cách đây ba dặm có người đang cuốc.', 'Mạch thứ hai lạnh: bên dưới là một hầm mỏ bỏ hoang, còn vướng một cái giày.', 'Mạch thứ ba ấm. Ngươi đứng rất lâu mới hiểu, đó là chỗ có hạt giống.'] } },
            ['me|Nó gánh hết mọi thứ mà chưa từng than.', 'narr|Chân ngươi nặng hẳn xuống. Lần đầu tiên, gió đẩy mà ngươi không nghiêng.']],
        ['co_lac', 'Đá Thành Đất', 'Đất hôm nay từng là núi. Đi lại con đường nó đã đi thì biết thế nào là chậm mà không dừng.',
            { puzzle: { mode: 'runes', order: ['Núi', 'Đá', 'Sỏi', 'Cát', 'Đất'], label: 'Xếp năm trụ theo đường núi hóa đất', clue: 'Cao nhất trước, vỡ ra, lăn tròn, nghiền nhỏ, rồi mềm tới mức trồng được cây.' } },
            ['narr|Trụ cuối cùng mọc lên một ngọn cỏ.', 'me|Ngọn núi không thua. Nó đổi việc.']],
        ['thiet_cot', 'Đứng Như Núi', 'Thổ khí đã dày. Chỉ còn một câu hỏi: bị xô bao nhiêu lần thì ngươi mới lùi?',
            { survive: { seconds: 45, label: 'Đứng vững giữa bầy khôi lỗi mất chủ', foes: [{ name: 'Thạch Khôi Mất Chủ', kind: 'golem' }] } },
            ['narr|Con khôi lỗi cuối cùng đâm vào ngươi rồi tự vỡ.', 'me|Ta không đẩy nó. Ta chỉ không đi đâu cả.']]
    ],
    'Kim': [
        ['kiem_trung', 'Mảnh Kiếm Gọi Nhau', 'Kim khí sắc mà cô độc. Muốn nó chịu ở trong người, phải cho nó thấy ngươi biết trả đồ về đúng chỗ.',
            { puzzle: { mode: 'orbs', n: 3, label: 'Đưa ba mảnh kiếm khí về mộ' } },
            ['narr|Mảnh nào cũng cứa tay, cho tới khi ngươi thôi nắm ở chỗ lưỡi.', 'me|Sắc thì phải có chỗ để cầm. Người cũng thế.']],
        ['van_long', 'Bốn Cửa Của Thép', 'Thợ rèn thành Vân Long nói một thanh thép chết bốn lần rồi mới sống. Đi qua đủ bốn cửa cùng nó thì hiểu.',
            { puzzle: { mode: 'runes', order: ['Nung', 'Rèn', 'Tôi', 'Mài'], label: 'Đưa thép qua bốn cửa', clue: 'Đỏ lên trước, rồi chịu búa, rồi xuống nước lạnh, sáng ra thì sau cùng.' } },
            ['narr|Cửa cuối cùng soi ra mặt ngươi.', 'me|Đau nhất không phải lúc bị đập. Là lúc xuống nước.']],
        ['kiem_trung', 'Mưa Kiếm Khí', 'Ba ngàn thanh kiếm cùng thở ra một lượt. Kẻ nào còn thấy mình là một thanh kiếm lẻ thì sẽ bị cắt.',
            { survive: { seconds: 45, label: 'Đứng giữa mưa kiếm khí', foes: [{ name: 'Kiếm Khí Vô Chủ', kind: 'spirit' }] } },
            ['narr|Mưa tạnh. Những thanh kiếm nghiêng về phía ngươi một chút, như chào.', 'me|Các ngươi cũng chờ lâu rồi.']]
    ],
    'Mộc': [
        ['van_thu', 'Mầm Trên Đá', 'Mộc khí không ở cây to. Nó ở chỗ lẽ ra không mọc được gì mà vẫn có thứ mọc lên.',
            { explore: { n: 3, label: 'Tìm ba mầm cây mọc trên đá', lore: ['Mầm thứ nhất tách một tảng đá nặng gấp vạn lần nó. Nó mất bốn mươi năm.', 'Mầm thứ hai bị giẫm gãy. Từ chỗ gãy ra hai nhánh.', 'Mầm thứ ba mọc trên xác một con sói. Không ai buồn, không ai vui, nó chỉ mọc.'] } },
            ['me|Nó không mạnh. Nó chỉ không thôi.', 'narr|Một sợi khí xanh bò quanh xương sống ngươi, chậm, chắc, như rễ.']],
        ['vu_moc_lam', 'Gốc Khô', 'Cây cổ thụ giữa rừng đã khô ba năm. Đưa nhựa sống về cho nó, đừng nhanh quá, cây già không uống vội được.',
            { puzzle: { mode: 'orbs', n: 4, label: 'Đưa bốn giọt nhựa sống về gốc khô' } },
            ['narr|Tới giọt thứ tư, một cái lá non bật ra, xanh tới mức chói mắt.', 'me|Cho đi mà mình không cạn. Mộc là vậy.']],
        ['vu_moc_lam', 'Một Đời Cây', 'Hạt không biết mình sẽ thành hoa. Đi hết một đời cây thì thôi sốt ruột chuyện của mình.',
            { puzzle: { mode: 'runes', order: ['Hạt', 'Mầm', 'Lá', 'Hoa', 'Quả'], label: 'Đánh thức năm gốc cây theo một đời', clue: 'Nằm trong đất trước, ló lên, đón nắng, gọi ong, rồi nặng trĩu mà cúi xuống.' } },
            ['narr|Quả chín rụng ngay tay ngươi. Bên trong lại là một hạt.', 'me|Ta cũng đang ở đâu đó trong vòng này.']]
    ]
};

const ngoId = (el, realm) => `ng_${NGO_SLUG[el]}_${realm}`;
const ngoSay = lines => lines.map(t => { const i = t.indexOf('|'); return [t.slice(0, i), t.slice(i + 1)]; });
const NGO_QUESTS = Object.entries(NGO_WORK).flatMap(([el, rows]) => rows.map(([loc, title, why, work, end], realm) => {
    const [kind, body] = Object.entries(work)[0];
    return { id: ngoId(el, realm), ngo: el, npc: 'narr', loc, title: `${el} · ${title}`, needs: [realm, 0], intro: [['narr', why]], steps: [{ [kind]: { loc, skin: el, ...body }, say: ngoSay(end) }], reward: { goldRefs: 6 } };
}));
NGO_QUESTS.forEach(q => { QUEST_INDEX[q.id] = q; });

/* ---------- luật ---------- */
function ngoData() { return state.ngo ||= { from: (state.realmIndex || 0) + 1, done: {} }; }
function rootGathering(realm = state.realmIndex || 0) { return !state.pham && realm < ROOT_UNITE_REALM && realm >= ngoData().from && !!state.root?.elements?.length; }
function rootNeedMult(realm = state.realmIndex || 0) { return rootGathering(realm) ? state.root.elements.length : 1; }
function rootOpened(realm = state.realmIndex || 0) { const done = ngoData().done[realm] || []; return state.root.elements.filter(el => done.includes(el)); }
function rootWaiting(realm = state.realmIndex || 0) { return rootGathering(realm) ? state.root.elements.filter(el => !rootOpened(realm).includes(el)) : []; }

/* Chỉ những bình đã cảm ngộ mới giữ được linh khí */
function rootXpCap(realm = state.realmIndex || 0, stage = state.realmStage || 0) {
    return rootGathering(realm) ? xpNeedFor(realm, stage) * rootOpened(realm).length : Infinity;
}

function rootStuck() { return rootWaiting().length > 0 && state.xp >= rootXpCap() - 1; }

/* Phần đã đầy của từng linh căn: rót lần lượt, căn đã cảm ngộ trước đầy trước */
function rootPools() {
    const each = xpNeedFor(state.realmIndex || 0, state.realmStage || 0), open = rootOpened();
    return state.root.elements.map(el => {
        const i = open.indexOf(el);
        return { el, open: i >= 0, frac: i < 0 ? 0 : Math.max(0, Math.min(1, state.xp / each - i)) };
    });
}

function rootPoolsHTML() {
    const realm = state.realmIndex || 0, n = state.root?.elements?.length || 0;
    if (state.pham || !n) return '';
    if (!rootGathering()) return realm >= ROOT_UNITE_REALM && n > 1 ? `<div class="small root-note">${n} linh căn đã tề tựu: sức bản thể +${Math.round((rootMight(state.root, realm, state.realmStage || 0) - 1) * 100)}%, còn mạnh dần tới Tán Tiên.</div>` : '';
    return `<div class="root-pools">${rootPools().map(p => `<div class="root-pool ${p.open ? '' : 'shut'}" style="--el:${NGO_COLORS[p.el]}"><b>${p.el}</b><span class="rp-bar"><i style="width:${Math.round(p.frac * 100)}%"></i></span><em>${p.open ? `${Math.floor(p.frac * 100)}%` : 'chưa cảm ngộ'}</em></div>`).join('')}</div>
        ${rootWaiting().length ? `<div class="small root-note">Linh căn chưa cảm ngộ thì không giữ được linh khí. Xem nhiệm vụ "Cảm ngộ".</div>` : ''}`;
}

/* Màu thanh tu vi: mỗi linh căn một khúc */
function rootBarPaint(fill, frac) {
    const many = rootGathering() && state.root.elements.length > 1 && frac > 0.001;
    const key = many ? `${state.root.elements.join()}|${frac.toFixed(3)}|${rootOpened().join()}` : '';
    if (fill.dataset.roots === key) return;
    fill.dataset.roots = key;
    if (!many) { fill.style.background = ''; return; }
    const open = rootOpened(), order = [...open, ...rootWaiting()], n = order.length;
    const stops = order.map((el, i) => `${NGO_COLORS[el]} ${(i / n * 100).toFixed(1)}% ${((i + 1) / n * 100 - 0.8).toFixed(1)}%, #1a0f07 ${((i + 1) / n * 100 - 0.8).toFixed(1)}% ${((i + 1) / n * 100).toFixed(1)}%`).join(', ');
    fill.style.background = `linear-gradient(90deg, ${stops}) 0 0 / ${(100 / frac).toFixed(1)}% 100% no-repeat`;
}

/* ---------- giao việc, ghi nhận ---------- */
function ngoAccept() {
    const realm = state.realmIndex || 0, fresh = [];
    state.questActive = state.questActive.filter(rt => !rt.id.startsWith('ng_') || (rootWaiting().includes(QUEST_INDEX[rt.id].ngo) && QUEST_INDEX[rt.id].needs[0] === realm));
    rootWaiting().forEach(el => {
        const id = ngoId(el, realm);
        if (state.questActive.some(rt => rt.id === id)) return;
        startQuestRuntime(QUEST_INDEX[id]);
        fresh.push(el);
    });
    if (!fresh.length) return;
    log(`Cảm ngộ linh căn: ${fresh.join(', ')}. Làm xong việc của hành nào thì linh căn đó mới hấp thụ được linh khí.`);
    showToast(`Linh căn ${fresh.join(', ')} chờ cảm ngộ.`, 'info');
    renderAll();
}

function ngoDone(q) {
    const realm = q.needs[0], done = ngoData().done[realm] ||= [];
    if (!done.includes(q.ngo)) done.push(q.ngo);
    log(`Linh căn ${q.ngo} đã ${NGO_TIERS[realm].toLowerCase()}: từ nay ở ${REALMS[realm]} hấp thụ được linh khí hành ${q.ngo}.`);
    const left = rootWaiting(realm);
    showToast(left.length ? `${q.ngo} đã ${NGO_TIERS[realm].toLowerCase()}. Còn ${left.join(', ')}.` : `${q.ngo} đã ${NGO_TIERS[realm].toLowerCase()}. Mọi linh căn đều hấp thụ được.`, 'info');
}

wrapStoryGlobal('grantQuestReward', original => q => {
    original(q);
    if (!q.ngo) return;
    /* Việc cảm ngộ làm lại được nếu sau này đổi linh căn */
    state.questDone = state.questDone.filter(id => id !== q.id);
    ngoDone(q);
});

/* Bước vào Nguyên Anh: vạn căn tề tựu */
function rootOnRealm(realm) {
    if (realm !== ROOT_UNITE_REALM) return;
    const n = state.root.elements.length;
    state.questActive = state.questActive.filter(rt => !rt.id.startsWith('ng_'));
    setTimeout(() => playDialogue(n > 1 ? [
        ['narr', `Nguyên anh mở mắt. ${['', '', 'Hai', 'Ba', 'Bốn', 'Năm'][n]} dòng khí chen nhau bao năm trong người ngươi bỗng im, rồi cùng cúi đầu về một phía.`],
        ['narr', 'Vạn căn tề tựu. Thứ từng làm ngươi chậm hơn thiên hạ, từ hôm nay là thứ thiên hạ không có.'],
        ['me', 'Từ giờ chỉ cần thở thôi sao?'],
        ['narr', 'Chỉ cần thở. Mọi linh khí đi vào, căn nào cũng nhận được phần của nó.']
    ] : [
        ['narr', 'Nguyên anh mở mắt, trong veo như dòng khí duy nhất đã nuôi nó.'],
        ['narr', 'Từ nay không còn phải dắt tay linh khí vào từng chỗ. Ngồi xuống là trời đất tự chảy qua.']
    ]), 1200);
}

function ngoTick() {
    if (!state.root?.elements || state.pham || state.dead || !Array.isArray(state.questActive) || document.getElementById('start-screen')?.dataset.closed !== '1' || window._battleActive || Ascend.pending()) return;
    ngoData();
    ngoAccept();
}

if (typeof document !== 'undefined' && typeof setInterval === 'function') setInterval(() => { try { ngoTick(); } catch (err) { console.warn(err); } }, 1500);

/* Kiểm tra dữ liệu, dùng trong scripts/simulateBalance.js */
function ngoProblems() {
    const out = [];
    Object.keys(NGO_SLUG).forEach(el => {
        if (NGO_WORK[el]?.length !== ROOT_UNITE_REALM) out.push(`cảm ngộ ${el}: phải đủ ${ROOT_UNITE_REALM} bậc`);
        NGO_WORK[el].forEach(([loc], realm) => { if (LOCATIONS[loc].minR > realm) out.push(`cảm ngộ ${el} bậc ${realm}: ${LOCATIONS[loc].name} chưa vào được`); });
    });
    return out;
}
