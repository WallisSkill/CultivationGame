/* ===========================================================
   TIÊN NÔ — phi thăng lên Tiên Giới là bị bắt: vây ở Phi Thăng Trì, ghi sổ, gạch tên thay bằng số, áp giải xuống Vô Quang Tiên Khoáng.
   - Hai đầu nhiệm vụ mc9_0 được chèn cảnh diễn, dùng chung cho mọi tuyến truyện; người chơi không phải tự đi bộ xuống mỏ.
   - Đang bị giam thì không rời nơi giam được (đi bộ, dịch chuyển, đồng đội đưa, cổng giới). Hạ Đốc Công ở m11 thì thoát theo Yêu Hà.
   state.tienNo: số tù. Nơi giam tính từ tiến độ nhiệm vụ nên bản lưu cũ cũng đúng.
=========================================================== */
const TIEN_NO = { realm: 9, dock: 'phi_thang_tri', mine: 'tien_khoang', river: 'yeu_ha', first: 'mc9_0', last: 'm11', boss: 'doc_cong' };

function tienNoNumber() {
    if (!state.tienNo) state.tienNo = 7000 + [...String(state.name || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 2900;
    return state.tienNo.toLocaleString('vi-VN');
}

/* Nơi đang bị giam, hoặc null khi tự do */
function tienNoHeld() {
    if ((state.realmIndex || 0) !== TIEN_NO.realm || (state.questDone || []).includes(TIEN_NO.last)) return null;
    const run = (state.questActive || []).find(rt => rt.id === TIEN_NO.last);
    if (run && questStepsFor(QUEST_INDEX[run.id], run.b).findIndex(s => s.boss === TIEN_NO.boss) < run.step) return null;
    if ((state.questActive || []).some(rt => rt.id === TIEN_NO.first)) return TIEN_NO.dock;
    return (state.questDone || []).includes(TIEN_NO.first) ? TIEN_NO.mine : null;
}

function tienNoText() {
    return tienNoHeld() === TIEN_NO.dock
        ? 'Tay đang đeo xiềng, giáo của giám binh chĩa sau lưng: không rời Phi Thăng Trì được.'
        : `Ngươi là tiên nô số ${tienNoNumber()}. Cửa mỏ khóa từ bên ngoài, muốn ra phải hạ được Đốc Công.`;
}

function tienNoStatus() {
    return tienNoHeld() === TIEN_NO.dock ? '— đang bị giám binh canh giữ' : `— ⛓ tiên nô số ${tienNoNumber()}, hạ Đốc Công mới ra được khỏi mỏ. Tu luyện: ngồi ở hốc đá hoặc trên linh mạch`;
}

/* ---------- cảnh diễn ---------- */
const TIEN_NO_GUARD = { body: 'm', sprite: 'foe_thien_binh', robe: '#3f6f9e', trim: '#d8a93e', hair: '#1b1b22', weapon: 'spear', weaponColor: '#d8a93e' };
const TIEN_NO_CLERK = { body: 'm', sprite: 'out_court_m', robe: '#2f3b5a', trim: '#d8a93e', hair: '#1b1b22', sash: '#7a2a34', weapon: 'whisk', weaponColor: '#e8e4d8' };
const TIEN_NO_BOSS = { body: 'm', sprite: 'foe_nguc_tot', robe: '#4a3a30', trim: '#8a6a3a', hair: '#1b1b22', beard: 2, weapon: 'axe', weaponColor: '#9aa6b4' };

/* Dòng "Xử lý" trong sổ, theo đường đang đi và theo phẩm linh căn */
function tienNoVerdict() {
    const way = ['an', 'khai', 'sat', 'tan'].find(w => typeof wayIs === 'function' && wayIs(w));
    const kinds = {
        an: ['Nghề', '(để trống)', 'Hỏi không khai. Cho xuống mỏ.'], khai: ['Nghề', 'Thầy dạy học', 'Vô dụng. Cho xuống mỏ.'],
        sat: ['Nghề', 'Giết người', 'Hung hãn. Xích hai lớp, xuống mỏ.'], tan: ['Nghề', 'Vẽ bản đồ', 'Đồ cấm đã tịch thu. Xuống mỏ.']
    };
    if (kinds[way]) return kinds[way];
    const rank = state.root?.rank || 0;
    if (rank >= 6) return ['Linh căn', 'Thượng thừa', 'Hàng quý, tính khí xấu. Xuống mỏ, canh kỹ.'];
    if (rank <= 2) return ['Linh căn', 'Tầm thường', 'Phẩm thấp. Xuống mỏ, ca đêm.'];
    return ['Linh căn', 'Dùng được', 'Đủ sức cầm cuốc. Xuống mỏ.'];
}

const TIEN_NO_SCENES = {
    tien_no_bat: {
        title: 'Phi Thăng Trì', stage: 'dock', seed: 91,
        cast: {
            me: { player: true, scale: 2.1, at: [0, 130], facing: 'right', hidden: true },
            a: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-560, 120], facing: 'right' },
            b: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [560, 120], facing: 'left' },
            c: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [620, 175], facing: 'left' }
        },
        get beats() {
            return [
                [0.3, 'title', 'Phi Thăng Trì', 'Tiên Giới', 3],
                ['>', 'phen', 'pillar', { at: [0, 130], color: '#cfe8ff', dur: 3.4, w: 90 }],
                ['+0.8', 'show', 'me', { dur: 1.2 }],
                ['>', 'narr', 'Cột sáng phi thăng tắt. Dưới chân ngươi là nền ngọc lạnh, không phải mây.'],
                ['>', 'say', 'me', 'Đây là Tiên Giới?'],
                ['>', 'move', 'a', { to: [-130, 125], dur: 1.1 }],
                ['+0', 'move', 'b', { to: [130, 125], dur: 1.1 }],
                ['+0.1', 'move', 'c', { to: [210, 178], dur: 1.2 }],
                ['>', 'say', 'b', 'Lại thêm một kẻ phi thăng. Quỳ xuống!'],
                ['>', 'pose', 'a', 'attack', { dur: 0.7 }],
                ['+0', 'fx', 'chain', { from: 'a', to: 'me', dur: 11 }],
                ['+0.3', 'pose', 'b', 'attack', { dur: 0.7 }],
                ['+0', 'fx', 'chain', { from: 'b', to: 'me', dur: 10.7 }],
                ['+0.2', 'pose', 'me', 'hit', { dur: 0.9 }],
                ['+0', 'shake', 8, 0.6],
                ['+0.8', 'narr', 'Hai sợi xích phong linh khóa chặt cổ tay. Linh lực trong người ngươi tắt ngấm như đèn hết dầu.', 4],
                ['>', 'say', 'a', 'Đưa ra bàn kiểm kê, xếp hàng.', 2.6],
                ['>', 'fade', 1, 1]
            ];
        }
    },
    tien_no_so: {
        title: 'Ghi Sổ Tiên Nô', stage: 'dock', seed: 92,
        cast: {
            me: { player: true, scale: 2.1, at: [-270, 140], facing: 'right' },
            q: { look: TIEN_NO_CLERK, name: 'Sổ Quan', scale: 2.1, at: [-60, 128], facing: 'left' },
            a: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-400, 130], facing: 'right' },
            b: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-170, 195], facing: 'left' }
        },
        get beats() {
            const no = tienNoNumber(), [k, v, end] = tienNoVerdict(), rows = [['Họ tên', state.name], ['Lên từ', 'Phàm Giới'], [k, v], ['Cảnh giới', REALMS[state.realmIndex || 0]], ['Xử lý', end]];
            return [
                [0, 'fx', 'chain', { from: 'a', to: 'me', dur: 60 }],
                [0.3, 'title', 'Bàn Kiểm Kê', 'Ghi tên vào sổ tiên nô', 2.6],
                ['>', 'say', 'q', 'Tên?'],
                ['>', 'say', 'me', `${state.name}.`],
                ['>', 'fx', 'ledger', { at: [255, -30], rows, stamp: `Số ${no}`, dur: 11 }],
                ['+4.6', 'say', 'q', 'Ở đây không ai cần tên.', 2.2],
                ['>0.6', 'narr', `Hắn gạch tên ngươi, đóng đè lên một con số: ${no}.`, 3.4],
                ['>0.4', 'fx', 'burst', { at: 'me', color: '#ff6a3a', dur: 1, n: 26 }],
                ['+0', 'pose', 'me', 'hit', { dur: 0.9 }],
                ['+0', 'shake', 10, 0.7],
                ['+0.4', 'narr', 'Con dấu nung đỏ ấn lên cổ tay. Từ nay dấu này nằm ở đâu, giám binh tìm tới đó.'],
                ['>', 'say', 'a', `Số ${no}, áp giải xuống Vô Quang Tiên Khoáng!`],
                ['>', 'move', 'a', { to: [620, 130], dur: 3.4 }],
                ['+0.3', 'move', 'me', { to: [720, 140], dur: 3.6 }],
                ['+0.2', 'move', 'b', { to: [660, 190], dur: 3.6 }],
                ['+1.6', 'fade', 1, 1.4]
            ];
        }
    },
    tien_no_ap_giai: {
        title: 'Vô Quang Tiên Khoáng', stage: 'mine', seed: 93,
        cast: {
            a: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-520, 125], facing: 'right' },
            me: { player: true, scale: 2.1, at: [-620, 140], facing: 'right' },
            b: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-720, 135], facing: 'right' },
            d: { look: TIEN_NO_BOSS, name: 'Đốc Công', at: [230, 125], scale: 2.9, facing: 'left' },
            l: { npc: 'tien_lai', scale: 2.1, at: [380, 180], facing: 'left' }
        },
        get beats() {
            const no = tienNoNumber();
            return [
                [0, 'fx', 'chain', { from: 'a', to: 'me', dur: 9 }],
                [0, 'fx', 'chain', { from: 'b', to: 'me', dur: 9 }],
                [0.3, 'title', 'Vô Quang Tiên Khoáng', 'Hầm mỏ không có trời', 3],
                [0.4, 'move', 'a', { to: [60, 125], dur: 5 }],
                [0.4, 'move', 'me', { to: [-40, 140], dur: 5 }],
                [0.4, 'move', 'b', { to: [-150, 135], dur: 5 }],
                ['+1.2', 'narr', 'Xe tù đi bảy ngày. Đường chỉ có một chiều: đi xuống.', 3.6],
                ['>', 'say', 'a', `Giao số ${no}. Ký nhận.`, 2.4],
                ['>', 'say', 'd', 'Cuốc ở góc hầm. Thiếu khoán ăn roi. Bén mảng ra cửa mỏ thì ăn giáo.'],
                ['>', 'pose', 'd', 'attack', { dur: 0.8 }],
                ['+0.1', 'fx', 'whip', { from: 'd', to: 'me', color: '#d8a86a', dur: 0.9 }],
                ['+0.3', 'pose', 'me', 'hit', { dur: 0.8 }],
                ['+0', 'shake', 7, 0.5],
                ['>', 'move', 'a', { to: [-760, 125], dur: 3.4 }],
                ['+0', 'move', 'b', { to: [-820, 135], dur: 3.2 }],
                ['>-0.4', 'shake', 14, 0.9],
                ['+0', 'narr', 'Cửa đá sập xuống sau lưng. Tiếng khóa chạy ba vòng từ phía ngoài.'],
                ['>', 'move', 'l', { to: [70, 165], dur: 2 }],
                ['>', 'say', 'l', 'Đứng lên con. Lão là số bốn trăm mười hai. Đừng nhìn ra cửa nữa, ba ngàn năm nay lão nhìn mòn cả mắt rồi.'],
                ['>', 'fade', 1, 1.2]
            ];
        }
    },
    tien_no_thoat: {
        title: 'Nhảy Xuống Yêu Hà', stage: 'mine', seed: 94,
        cast: {
            me: { player: true, scale: 2.1, at: [-60, 140], facing: 'left' },
            l: { npc: 'tien_lai', scale: 2.1, at: [120, 160], facing: 'left' },
            a: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [700, 125], facing: 'left' },
            b: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [780, 175], facing: 'left' }
        },
        get beats() {
            return [
                [0.3, 'narr', 'Chìa khóa trong túi đốc công vừa khít ổ. Ba vòng khóa mở ra, lần đầu tiên từ phía bên trong.'],
                ['>', 'fx', 'burst', { at: 'me', color: '#ffd37a', dur: 1, n: 30 }],
                ['+0', 'pose', 'me', 'cast', { cast: 'raise', dur: 1 }],
                ['+0', 'shake', 9, 0.6],
                ['>', 'narr', 'Xiềng trên cổ tay đứt tung. Linh lực ùa về như nước vỡ đê.'],
                ['>', 'say', 'l', 'Còi báo rồi! Chạy đi con, theo mạch nước ngầm ra Yêu Hà!'],
                ['>', 'move', 'a', { to: [330, 125], dur: 1.6 }],
                ['+0', 'move', 'b', { to: [390, 175], dur: 1.6 }],
                ['+0.3', 'say', 'a', `Số ${tienNoNumber()} vượt ngục! Bắt lại!`, 2.4],
                ['>', 'move', 'me', { to: [-700, 140], dur: 2 }],
                ['+1.5', 'flash', '#bfe8ff', 0.6],
                ['>', 'narr', 'Ngươi lao mình xuống dòng nước đen. Lạnh buốt, nhưng đây là hơi lạnh của tự do.'],
                ['>', 'fade', 1, 1.2]
            ];
        }
    }
};

/* ---------- ghép vào nhiệm vụ ---------- */
const TIEN_NO_STEPS = {
    before: [{ scene: 'tien_no_bat', loc: TIEN_NO.dock }],
    after: [{ scene: 'tien_no_so', loc: TIEN_NO.dock }, { scene: 'tien_no_ap_giai' }]
};
const tienNoWrapped = new WeakMap();

function tienNoEnter(id) {
    standUp();
    state.activity = null;
    state.location = id;
    state.ow = null;
    checkArrival();
    if (typeof saveProgress === 'function') saveProgress(true);
}

(() => {
    if (typeof ActionCutscene !== 'undefined') Object.entries(TIEN_NO_SCENES).forEach(([id, s]) => ActionCutscene.register(id, s));

    const steps = questStepsFor;
    questStepsFor = function (q, key) {
        const own = steps(q, key);
        if (q?.id !== TIEN_NO.first || !own?.length) return own;
        if (!tienNoWrapped.has(own)) tienNoWrapped.set(own, [...TIEN_NO_STEPS.before, ...own, ...TIEN_NO_STEPS.after]);
        return tienNoWrapped.get(own);
    };

    const complete = completeStep;
    completeStep = function (rt) {
        const step = questStep(rt), out = rt.id === TIEN_NO.last && step?.boss === TIEN_NO.boss;
        if (step?.scene === 'tien_no_ap_giai') { state.location = TIEN_NO.mine; const done = complete(rt); tienNoEnter(TIEN_NO.mine); return done; }
        const done = complete(rt);
        if (out) {
            const go = () => { if (state.location !== TIEN_NO.river) { log('🌊 Ngươi trốn khỏi Vô Quang Tiên Khoáng theo dòng Yêu Hà.'); tienNoEnter(TIEN_NO.river); } };
            typeof ActionCutscene !== 'undefined' ? ActionCutscene.play('tien_no_thoat', { key: 'tien_no_thoat', onEnd: go }) : go();
        }
        return done;
    };

    /* Mọi lối ra đều hỏi storyAreaOpen; riêng đồng đội đưa đi thì chặn thẳng */
    const open = storyAreaOpen, lockText = storyAreaLockText, carried = carriedTravel;
    const shut = id => { const held = tienNoHeld(); return !!held && id !== held; };
    storyAreaOpen = id => !shut(id) && open(id);
    storyAreaLockText = id => shut(id) ? tienNoText() : lockText(id);
    carriedTravel = function (id, ...rest) { if (shut(id)) { showToast(tienNoText(), 'warn'); return; } return carried(id, ...rest); };
    const star = canUseStarStone;
    canUseStarStone = () => !tienNoHeld() && star();

    /* Bản lưu cũ hoặc đường nào đó lọt ra ngoài: giám binh lần theo dấu trên cổ tay, lôi về */
    setInterval(() => {
        if (typeof state === 'undefined' || !state.root?.elements || state.dead) return;
        const held = tienNoHeld();
        if (!held || state.location === held || state.activity || window._battleActive || window.ActionCutscene?.playing) return;
        log(`⛓ ${held === TIEN_NO.mine ? 'Giám binh lần theo dấu nô trên cổ tay, lôi ngươi về Vô Quang Tiên Khoáng.' : 'Giám binh áp ngươi về bàn kiểm kê ở Phi Thăng Trì.'}`);
        if (held === TIEN_NO.mine) playDialogue([['narr', `Dấu nô trên cổ tay nóng rực lên. Giám binh tìm thấy ngươi trước khi ngươi kịp nhìn rõ trời. Số ${tienNoNumber()} bị lôi về Vô Quang Tiên Khoáng.`]]);
        tienNoEnter(held);
    }, 1500);
})();
if (typeof window !== 'undefined') Object.assign(window, { TIEN_NO, TIEN_NO_SCENES, tienNoHeld, tienNoNumber });
