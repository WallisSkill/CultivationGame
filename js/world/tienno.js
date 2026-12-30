/* ===========================================================
   TIÊN NÔ — phi thăng lên Tiên Giới là bị bắt: vây ở Phi Thăng Trì, ghi sổ, gạch tên thay bằng số, áp giải xuống Vô Quang Tiên Khoáng.
   - Hai đầu nhiệm vụ mc9_0 được chèn cảnh diễn, dùng chung cho mọi tuyến truyện; người chơi không phải tự đi bộ xuống mỏ.
   - Đang bị giam thì không rời nơi giam được (đi bộ ra mép, dịch chuyển, đồng đội đưa, cổng giới). Hạ Đốc Công ở m11 thì thoát theo Yêu Hà.
   - Bị xích là linh lực bị phong: chỉ còn đánh thường, né, đỡ. Xuống mỏ thì mặc áo tù, đồ đang mặc nằm trong kho tang vật (tienNoBound).
     Chỉ số vẫn tính đủ, không món nào mất. m11 bắt đầu thì xiềng lỏng, ra chiêu lại được; thoát rồi mới có lại đồ và bay được.
   Lịch ca, khoán và người trong mỏ: nhipsong_mo.js.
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

/* Đốc Công nằm ở nhiệm vụ nào và còn thiếu gì, để người bị giam biết đường mà tính */
function tienNoGoal() {
    const q = QUEST_INDEX[TIEN_NO.last];
    if (tienNoLoose()) return 'Xiềng đã lỏng: hạ Đốc Công là thoát';
    return `Đốc Công: nhiệm vụ "${q.title}", ${needsMet(q) ? 'xong việc chính đang làm là tới' : `đợi ${realmRankText(...q.needs)}`}`;
}

function tienNoStatus() {
    return tienNoHeld() === TIEN_NO.dock ? 'đang bị giám binh canh giữ' : tienNoGoal();
}

/* ---------- phong linh và tịch thu ---------- */
const TIEN_NO_FREE = { held: null, seal: false, fly: false, strip: false };
let tienNoFleeing = false;          /* đang chiếu cảnh vượt ngục: vẫn mặc áo tù tới khi lấy lại bọc đồ */

/* Tới nhiệm vụ hạ Đốc Công, Bạch Lão Đầu gõ lỏng xiềng */
function tienNoLoose() { return (state.questActive || []).some(rt => rt.id === TIEN_NO.last); }

/* seal: không ra chiêu được; fly: không bay được; strip: mặc áo tù, đồ nằm trong kho tang vật */
function tienNoBound() {
    if (tienNoFleeing) return { held: null, seal: false, fly: true, strip: true };
    const held = tienNoHeld();
    if (!held) return TIEN_NO_FREE;
    if (held === TIEN_NO.mine) return { held, seal: !tienNoLoose(), fly: true, strip: true };
    const chained = state.questActive.find(rt => rt.id === TIEN_NO.first).step > 0;
    return { held, seal: chained, fly: chained, strip: false };
}

/* Đấu xếp hạng là trận riêng với hóa thân của người khác, không tính xiềng ở trong mỏ */
function tienNoSealed() { return tienNoBound().seal && !(typeof ActionArena !== 'undefined' && ActionArena.running && ActionArena.pvp); }

const TIEN_NO_BLOW = 1.5;
const TIEN_NO_WHY = {
    seal: 'Xiềng phong linh khóa kinh mạch: chỉ còn đánh thường, né và đỡ',
    fly: 'Xiềng phong linh kéo ngươi xuống, không bay lên được',
    strip: 'Đồ của ngươi đang nằm trong kho tang vật, chưa lấy ra được'
};

/* Áo tù: giữ mặt mũi, tóc tai của người chơi, còn lại lột sạch */
function tienNoRags(look) {
    const g = look.body === 'f' ? 'f' : 'm';
    return {
        ...look, sprite: `job_mo_${g}`, outfit: 'peasant', robe: '#7d7468', trim: '#4a433c', sash: '#5a4a3a', boots: '#3a2f26', weapon: null, weaponColor: null, crown: null, crownColor: null, crownStage: 0,
        helmStyle: null, bootStyle: null, amuletStyle: null, motif: null, wing: null, aura: null, ringRealm: null, ringStage: 0, huVoGear: null, parasol: false
    };
}

function tienNoKhoList() { return state.inventory.filter(it => it.equipped && it.slot); }

function openTienNoKho() {
    const list = tienNoKhoList(), mine = tienNoBound().strip;
    openWorldModal('tienNoKhoModal', 'Kho tang vật', `<p class="small">${mine
        ? `Hòm sắt niêm bằng ấn Thiên Đình. Trên thẻ gỗ ghi: "Số ${tienNoNumber()}, ${list.length} món." Đồ vẫn là của ngươi, không mất món nào, chỉ là chưa mặc và chưa đổi được. Hạ xong Đốc Công thì lấy lại.`
        : 'Hòm sắt chất đồ của người phi thăng. Phần lớn chủ của chúng không còn quay lại lấy.'}</p>
        ${mine ? `<div class="tn-kho">${list.map(it => `<div><span class="ui-slot">${typeof invItemIcon === 'function' ? invItemIcon(it, 40) : ''}</span><b>${it.name}</b><span class="small">${GEAR_SLOTS[it.slot]?.label || ''}</span></div>`).join('') || '<p class="small">Ngươi tới đây tay trắng, chẳng có gì để niêm.</p>'}</div>` : ''}`);
}

/* ---------- cửa giam ở thế giới mở ---------- */
/* Dải chắn sát mép nơi giam: quái ngoài kia vẫn đi lại, chỉ không ai qua được mép */
const TIEN_NO_WALL = 120;
function tienNoWall(x, y) {
    if (OpenWorld.pocket || !OpenWorld.outside(x, y) || Math.max(-x, -y, x - SCENE_W, y - SCENE_H) > TIEN_NO_WALL) return false;
    return tienNoHeld() === state.location;
}

/* Cửa song sắt chắn lối ra của mỏ: hai trụ đá, xích bắt chéo, bùa niêm phong */
function tienNoGate(g, x, y, now) {
    const { line, glow } = SCENERY_PEN, P = sceneryPoly, INK = SCENERY_INK, H = 124, W = 122, beat = 0.6 + 0.4 * Math.sin(now / 620);
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(8,6,16,.45)'; g.beginPath(); g.ellipse(0, 6, W + 34, 15, 0, 0, SCENERY_TAU); g.fill();
    for (let i = -5; i <= 5; i++) {
        const q = i * 20;
        line(g, [[q, 2], [q, -H + 14]], INK, 9); line(g, [[q, 2], [q, -H + 14]], '#5b6274', 5.4); line(g, [[q - 1.4, 0], [q - 1.4, -H + 16]], '#a3adc0', 1.4);
        P(g, [[q - 6, -H + 16], [q, -H - 4], [q + 6, -H + 16]], '#7c869a', 1.6);
    }
    for (const k of [-24, -H + 34]) { line(g, [[-W, k], [W, k]], INK, 11); line(g, [[-W, k], [W, k]], '#4a5062', 7.4); line(g, [[-W, k - 2], [W, k - 2]], '#8d97ab', 1.6); for (let i = -5; i <= 5; i++) { g.fillStyle = '#c3ccdb'; g.beginPath(); g.arc(i * 20, k, 2.1, 0, SCENERY_TAU); g.fill(); } }
    for (const f of [-1, 1]) for (let i = 0; i <= 15; i++) { const t = i / 15, cx = f * (-W + t * W * 2), cy = -H + 26 + t * (H - 34) + Math.sin(t * Math.PI) * 9; g.lineWidth = 5.4; g.strokeStyle = INK; g.beginPath(); g.ellipse(cx, cy, i % 2 ? 7.4 : 3.6, i % 2 ? 4.4 : 5.4, f * 0.42, 0, SCENERY_TAU); g.stroke(); g.lineWidth = 2.6; g.strokeStyle = i % 2 ? '#b98a4a' : '#8a6434'; g.stroke(); }
    for (const f of [-1, 1]) {
        P(g, [[f * (W - 4), 8], [f * (W - 1), -H - 20], [f * (W + 31), -H - 20], [f * (W + 36), 8]], '#6d6880', 3);
        P(g, [[f * (W + 18), 6], [f * (W + 17), -H - 18], [f * (W + 30), -H - 18], [f * (W + 34), 6]], '#4c485e', 0);
        for (const k of [-24, -62, -100]) line(g, [[f * (W - 1), k], [f * (W + 33), k + 3]], 'rgba(20,16,34,.6)', 2);
        P(g, [[f * (W - 9), -H - 18], [f * (W - 5), -H - 34], [f * (W + 35), -H - 34], [f * (W + 40), -H - 18]], '#8a859e', 3);
        glow(g, f * (W + 15), -H - 46, 46, '255,150,70', 0.7 * beat + 0.2); P(g, [[f * (W + 7), -H - 34], [f * (W + 8), -H - 45], [f * (W + 15), -H - 62 - beat * 5], [f * (W + 22), -H - 45], [f * (W + 23), -H - 34]], '#ffb44d', 1.6);
    }
    glow(g, 0, -62, 60, '255,70,50', 0.35 + beat * 0.3); P(g, [[-19, -96], [19, -96], [19, -28], [0, -20], [-19, -28]], '#e8c868', 2.4); g.strokeStyle = '#a8322a'; g.lineWidth = 1.6; g.strokeRect(-14, -91, 28, 58);
    g.fillStyle = '#a8241e'; g.font = '700 27px "Noto Serif SC","Noto Serif TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('禁', 0, -62);
    g.restore();
}

/* Phi Thăng Trì không có tường: vòng sáng phù văn chạy dọc mép */
function tienNoRing(F, g, now) {
    const beat = 0.6 + 0.4 * Math.sin(now / 700), run = (ax, ay, bx, by) => {
        const n = Math.floor(Math.hypot(bx - ax, by - ay) / 92);
        for (let i = 0; i <= n; i++) {
            const t = ((i + (now / 9000) % 1) / n) % 1, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (!F.inView(x, y, 90)) continue;
            const h = 60 + 34 * Math.sin(i * 2.1 + now / 600), d = g.createLinearGradient(0, y - h, 0, y); d.addColorStop(0, 'rgba(255,120,90,0)'); d.addColorStop(1, 'rgba(255,120,90,.42)'); g.fillStyle = d; g.fillRect(x - 13, y - h, 26, h);
        }
    };
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[26, 0.12], [11, 0.24], [3.2, 0.95]]) { g.strokeStyle = `rgba(255,130,96,${a * (0.7 + beat * 0.3)})`; g.lineWidth = w; g.strokeRect(0, 0, SCENE_W, SCENE_H); }
    run(0, 0, SCENE_W, 0); run(0, SCENE_H, SCENE_W, SCENE_H); run(0, 0, 0, SCENE_H); run(SCENE_W, 0, SCENE_W, SCENE_H);
    g.restore();
}

/* Đã lọt ra ngoài mép (bản lưu cũ, chiêu dịch thân): đặt lại vào trong */
function tienNoPull(id) {
    const F = ActionField;
    if (OpenWorld.pocket) OpenWild.leave(F, true);
    tienNoEnter(id);
    const at = sceneEntry();
    Object.assign(OpenWorld, { route: null, mark: null, inside: null });
    Object.assign(sceneState, { x: at.x, y: at.y, tx: null, ty: null });
    if (F.player) Object.assign(F.player, { x: at.x, y: at.y, px: at.x, py: at.y, nav: null });
    F.sx = at.x; F.sy = at.y; F.camReady = false;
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
        get cast() {
            return {
                a: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-520, 125], facing: 'right' },
                me: { player: true, scale: 2.1, at: [-620, 140], facing: 'right' },
                tu: { look: tienNoRags(playerLook()), name: state.name, scale: 2.1, at: [-40, 140], facing: 'right', hidden: true, aura: false },
                b: { look: TIEN_NO_GUARD, name: 'Giám Binh', scale: 2.1, at: [-720, 135], facing: 'right' },
                d: { look: TIEN_NO_BOSS, name: 'Đốc Công', at: [230, 125], scale: 2.9, facing: 'left' },
                l: { npc: 'tien_lai', scale: 2.1, at: [380, 180], facing: 'left' }
            };
        },
        get beats() {
            const no = tienNoNumber();
            return [
                [0, 'fx', 'chain', { from: 'a', to: 'me', dur: 8.4 }],
                [0, 'fx', 'chain', { from: 'b', to: 'me', dur: 8.4 }],
                [0.3, 'title', 'Vô Quang Tiên Khoáng', 'Hầm mỏ không có trời', 3],
                [0.4, 'move', 'a', { to: [60, 125], dur: 5 }],
                [0.4, 'move', 'me', { to: [-40, 140], dur: 5 }],
                [0.4, 'move', 'b', { to: [-150, 135], dur: 5 }],
                ['+1.2', 'narr', 'Xe tù đi bảy ngày. Đường chỉ có một chiều: đi xuống.', 3.6],
                ['>', 'say', 'a', `Giao số ${no}. Ký nhận.`, 2.4],
                ['>', 'say', 'd', 'Lột đồ, gỡ binh khí, niêm hết vào kho tang vật. Phát cho nó bộ áo tù với cái cuốc.'],
                ['>', 'fade', 1, 0.6],
                ['>', 'hide', 'me', { dur: 0.05 }],
                ['+0', 'show', 'tu', { dur: 0.05 }],
                ['>', 'fade', 0, 0.7],
                ['>', 'narr', 'Áo tù rách vai, còn vương mùi mồ hôi của người mặc trước. Không ai nói người ấy đi đâu rồi.'],
                ['>', 'say', 'd', 'Cuốc ở góc hầm. Thiếu khoán ăn roi. Bén mảng ra cửa mỏ thì ăn giáo.'],
                ['>', 'pose', 'd', 'attack', { dur: 0.8 }],
                ['+0.1', 'fx', 'whip', { from: 'd', to: 'tu', color: '#d8a86a', dur: 0.9 }],
                ['+0.3', 'pose', 'tu', 'hit', { dur: 0.8 }],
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
                ['>', 'say', 'l', 'Bọc này của con. Lão moi trong kho tang vật ra đấy, đủ cả, chưa mất món nào.'],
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
    /* Diễn trên bản đồ thật của Phi Thăng Trì và Vô Quang Tiên Khoáng; cảnh đo theo khung 1000x560 với người cao gấp 2,1 */
    const noiDien = { tien_no_bat: ['phi_thang_tri', 'plaza'], tien_no_so: ['phi_thang_tri', 'plaza'], tien_no_ap_giai: ['tien_khoang', 'plaza'], tien_no_thoat: ['tien_khoang', 'plaza'] };
    Object.entries(noiDien).forEach(([id, [loc, neo]]) => Object.assign(TIEN_NO_SCENES[id], { stage: 'map', k: 0.476, loc, neo, lech: [0, -60] }));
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
        if (out) tienNoFleeing = true;
        const done = complete(rt);
        if (out) {
            const go = () => {
                tienNoFleeing = false;
                log('🧳 Mở bọc của Bạch Lão Đầu: áo giáp, binh khí còn nguyên. Mặc lại đồ của mình, linh lực lưu thông, bay lại được rồi.');
                tienNoWatch(); if (state.location !== TIEN_NO.river) { log('🌊 Ngươi trốn khỏi Vô Quang Tiên Khoáng theo dòng Yêu Hà.'); tienNoEnter(TIEN_NO.river); }
            };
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
        const strayed = held && state.location === held && OpenWorld.active() && !!OpenWorld.wild();
        if (!held || state.location === held && !strayed || state.activity || window._battleActive || window.ActionCutscene?.playing) return;
        log(`⛓ ${held === TIEN_NO.mine ? 'Giám binh lần theo dấu nô trên cổ tay, lôi ngươi về Vô Quang Tiên Khoáng.' : 'Giám binh áp ngươi về bàn kiểm kê ở Phi Thăng Trì.'}`);
        if (held === TIEN_NO.mine) playDialogue([['narr', `Dấu nô trên cổ tay nóng rực lên. Giám binh tìm thấy ngươi trước khi ngươi kịp nhìn rõ trời. Số ${tienNoNumber()} bị lôi về Vô Quang Tiên Khoáng.`]]);
        strayed ? tienNoPull(held) : tienNoEnter(held);
    }, 1500);

    /* Thế giới mở: lý do khóa, điểm đi tới và hình cửa giam */
    const reason = OpenWorld.lockReason, go = OpenWorld.goPoint, units = ActionField.collectUnits;
    OpenWorld.lockReason = function (loc) { return shut(loc.id) ? 'đang là tiên nô, chưa đi đâu được' : reason.call(this, loc); };
    OpenWorld.goPoint = function (X, Y, ...rest) {
        const P = this.here();
        if (P && tienNoHeld() && this.outside(X - P.x0, Y - P.y0)) { showToast(tienNoText(), 'warn'); return false; }
        return go.call(this, X, Y, ...rest);
    };
    ActionField.collectUnits = function (now) {
        const out = units.call(this, now);
        if (!owOn() || OpenWorld.pocket || tienNoHeld() !== state.location) return out;
        if (state.location === TIEN_NO.dock) out.push({ y: 1e9, draw: g => tienNoRing(this, g, now) });
        else { const P = OpenWorld.here(); P.exits.forEach(e => { const x = e.x - P.x0, y = e.y - P.y0; if (this.inView(x, y, 220)) out.push({ y, draw: g => tienNoGate(g, x, y, now) }); }); }
        return out;
    };
})();

/* ---------- xiềng phong linh: chặn chiêu, bay, đổi đồ ---------- */
let tienNoWas = TIEN_NO_FREE;

/* Gọi mỗi nửa giây và ngay sau các mốc truyện: vừa bị phong, vừa được tháo thì đổi trạng thái trên người */
function tienNoWatch() {
    if (typeof state === 'undefined' || !state.root?.elements) return;
    const b = tienNoBound(), was = tienNoWas, F = ActionField, p = F.player;
    tienNoWas = b;
    document.body.classList.toggle('tn-seal', b.seal);
    document.body.classList.toggle('tn-fly', b.fly);
    document.body.classList.toggle('tn-tich', b.strip);
    if (b.seal && !was.seal) { F.cancelHold?.(); AS_RT.constructs.forEach(asDropConstruct); AS_RT.constructs = []; }
    if (!b.seal && was.seal) { if (p) p.ranged = ACTION_RANGED_PATHS.includes(p.path); }
    if (b.strip && !state.tienTich) { state.tienTich = 1; log('⛓ Giáp trụ, binh khí của ngươi bị niêm vào kho tang vật. Không mất món nào, nhưng chưa thoát khỏi mỏ thì chưa mặc lại được.'); }
    if (!b.strip && state.tienTich) delete state.tienTich;
    if (b.held === TIEN_NO.mine && !b.seal && !state.tienLong) { state.tienLong = 1; log('🔨 Bạch Lão Đầu gõ lỏng chốt xiềng: linh lực thông lại, ra chiêu được rồi. Chưa bay được.'); }
    if (!b.held && !tienNoFleeing && state.tienLong) delete state.tienLong;
    if (b.strip !== was.strip) { ['renderAppearancePanel', 'renderInventory', 'syncLook'].forEach(f => { try { window[f]?.(); } catch (err) { console.warn(err); } }); }
    /* Chỉ dẫn chức năng cần đi ra ngoài: cất lại, ra khỏi mỏ thì chỉ tiếp */
    if (b.held && (state.questActive || []).some(rt => QUEST_INDEX[rt.id]?.guide)) { state.questActive = state.questActive.filter(rt => !QUEST_INDEX[rt.id]?.guide); renderAll(); }
}

/* Lọc phím trước mỗi bước: linh lực bị phong thì chiêu, tuyệt kỹ, thần thông, hợp chiêu đều tắt; đánh thường chuyển sang vung cuốc cận thân */
function tienNoFilter(F) {
    const b = tienNoBound(), p = F.player;
    if (!p || !b.seal && !b.fly) return;
    if (b.fly && (p.flying || p.dp?.air)) {
        if (p.dp) p.dp.air = false;
        p.flying = true;
        F.land();
        F.ctx?.fx?.spawn?.('landing', p.x, p.y);
        F.ctx?.fx?.spawn?.('splash', p.x, p.y, { radius: 30, tint: '#b9b2a4' });
        F.say(b.seal ? 'Linh lực tắt ngấm, ngươi rơi xuống đất' : TIEN_NO_WHY.fly);
    }
    if (!tienNoSealed()) return;
    p.ranged = false;
    if (!F.input) return;
    const cast = a => a === 'relic' || a === 'thanthong' || a.startsWith('link:') || a.startsWith('skill');
    if (F.input.queue.some(a => cast(a) && !a.startsWith('skillup:'))) F.say(TIEN_NO_WHY.seal);
    if (F.input.queue.some(cast)) F.input.queue = F.input.queue.filter(a => !cast(a));
}

(() => {
    for (const F of [ActionField, ActionArena]) {
        const step = F.playerStep;
        F.playerStep = function (now, dt) { tienNoFilter(this); return step.call(this, now, dt); };
    }
    /* Không có chiêu thì cú cuốc phải nặng tay hơn, để kẻ bị phong vẫn hạ được quái cùng bậc trong chừng mười giây */
    const deal = ActionField.dealDamage;
    ActionField.dealDamage = function (source, target, power, opts = {}) { return deal.call(this, source, target, opts.basic && source === this.player && tienNoSealed() ? power * TIEN_NO_BLOW : power, opts); };
    const toggle = ActionField.toggleFlight;
    ActionField.toggleFlight = function () { if (tienNoBound().fly && !this.player?.flying) { this.say(TIEN_NO_WHY.fly); return; } return toggle.call(this); };

    /* Tâm pháp là chiêu tự phát, cũng tắt theo */
    const off = actionPassiveOff, tog = ActionSkills.togglePassive;
    actionPassiveOff = ActionSkills.passiveOff = i => tienNoSealed() || off(i);
    ActionSkills.togglePassive = i => { if (tienNoSealed()) { ActionField.say(TIEN_NO_WHY.seal); return false; } return tog(i); };

    /* Áo tù cho mọi nơi hỏi ngoại hình: nhân vật, chân dung, hồ sơ gửi người khác */
    const look = playerLook;
    playerLook = function () { const l = look(); return tienNoBound().strip ? tienNoRags(l) : l; };

    /* Đồ trong kho tang vật: không mặc, không tháo, không vứt */
    const shut = () => { if (!tienNoBound().strip) return false; showToast(`${TIEN_NO_WHY.strip}.`, 'warn'); return true; };
    const use = useItem, drop = discardItem, all = equipAll, fit = equipForRealm;
    useItem = function (i, ...rest) { const it = state.inventory[i]; if (it && (it.type === 'weapon' || it.type === 'armor') && shut()) return; return use(i, ...rest); };
    discardItem = function (i) { if (state.inventory[i]?.equipped && shut()) return; return drop(i); };
    equipAll = () => { if (!shut()) all(); };
    equipForRealm = () => { if (!shut()) fit(); };

    const note = host => {
        if (!host || host.querySelector('.tn-note')) return;
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'tn-note';
        el.innerHTML = `<b>Đồ đang ở kho tang vật</b><span>Niêm ${tienNoKhoList().length} món, chỉ số vẫn giữ nguyên. Thoát khỏi mỏ thì lấy lại.</span>`;
        el.addEventListener('click', openTienNoKho);
        host.prepend(el);
    };
    const panel = renderAppearancePanel, bag = renderInventory;
    renderAppearancePanel = function () { const r = panel(); const on = tienNoBound().strip, host = $('appearancePanel'); if (on) note(host); else host?.querySelector('.tn-note')?.remove(); return r; };
    renderInventory = function () {
        const r = bag();
        if (!tienNoBound().strip) return r;
        const host = $('inventory');
        note(host);
        host?.querySelectorAll('.inv-on').forEach(x => { x.textContent = 'Niêm'; });
        host?.querySelectorAll('.equip-btn').forEach(x => { if (/Đang mặc/.test(x.textContent)) x.textContent = '⛓ Đang bị niêm'; });
        return r;
    };

    /* Góc trái: bị giam thì không phải "Rảnh rỗi"; ca, khoán và Đốc Công gói trong ba dòng */
    const bar = activityBarHTML;
    activityBarHTML = function () {
        const b = tienNoBound();
        if (!b.held || state.activity || state.autoTrain || window._battleActive) return bar();
        const ca = b.held === TIEN_NO.mine && typeof MoKhoan !== 'undefined' ? MoKhoan.line() : null;
        return `<div class="tn-bar"><b>${ca ? ca.ten : 'Tiên nô'}</b> <span class="small">${ca ? `${ca.khoan}<br>` : ''}${tienNoStatus()}</span></div>`;
    };

    const guides = advanceGuides;
    advanceGuides = function () { if (tienNoHeld()) return; return guides(); };

    /* Lời của Bạch Lão Đầu khi xiềng lỏng: đi kèm lời mở nhiệm vụ hạ Đốc Công của mọi tuyến */
    const intro = questIntro;
    questIntro = function (q, key) {
        const own = intro(q, key);
        return q?.id === TIEN_NO.last ? [...(own || []), ['tien_lai', 'Giả vờ nhặt quặng đi con. Ba ngàn năm lão để ý, chốt xiềng này gõ ngược thì lỏng.'], ['narr', 'Ba tiếng gõ khẽ. Linh lực chảy lại trong kinh mạch như máu về bàn tay tê: ngươi lại ra chiêu được.']] : own;
    };

    /* Người trong truyện cùng bị giam thì làm ngay trong sảnh, không lạc tận đáy hầm */
    const role = sceneNpcRole, mates = ['tien_lai', 'khai_vien', 'sat_ta', 'tan_ban'];
    sceneNpcRole = (key, loc) => (loc.id === TIEN_NO.mine && mates.includes(key) && tienNoHeld() === TIEN_NO.mine ? 'plaza' : role(key, loc));

    if (typeof document === 'undefined') return;
    /* hud.js nạp sau file này: tranh lớn của phái không vẽ được áo tù nên dùng hình pixel */
    document.addEventListener('DOMContentLoaded', () => { const art = hudArt; hudArt = function (l, path) { return path === undefined && tienNoBound().strip ? null : art(l, path); }; });
    const chain = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round">' + [1, -1].map(f => [0, 1, 2, 3, 4].map(i => `<ellipse cx="${32 + f * (i - 2) * 13}" cy="${32 + (i - 2) * 13}" rx="${i % 2 ? 4 : 8}" ry="4.6" transform="rotate(${f * 45} ${32 + f * (i - 2) * 13} ${32 + (i - 2) * 13})" stroke="#1a1310" stroke-width="6"/><ellipse cx="${32 + f * (i - 2) * 13}" cy="${32 + (i - 2) * 13}" rx="${i % 2 ? 4 : 8}" ry="4.6" transform="rotate(${f * 45} ${32 + f * (i - 2) * 13} ${32 + (i - 2) * 13})" stroke="${i % 2 ? '#8a6434' : '#b98a4a'}" stroke-width="2.8"/>`).join('')).join('') + '</svg>');
    const css = document.createElement('style');
    css.textContent = `
        .tn-seal #combatHud .ch-slot .ch-art, .tn-seal #combatHud .ch-p > *, .tn-fly #combatHud .ch-fly > svg { filter: grayscale(1) brightness(.5); }
        .tn-seal #combatHud .ch-slot::after, .tn-fly #combatHud .ch-fly::after { content: ''; position: absolute; inset: 12%; background: url("data:image/svg+xml,${chain}") center / contain no-repeat; pointer-events: none; }
        .phone .hud-top-left .activity-bar:has(.tn-bar) { display: block; }
        .phone .tn-bar, .phone .tn-bar .small { font-size: 12.5px !important; line-height: 1.35; }
        .tn-note { display: block; width: 100%; box-sizing: border-box; margin: 0 0 10px; padding: 9px 12px; text-align: left; color: #f0dcae; background: linear-gradient(90deg, rgba(120, 34, 24, .55), rgba(60, 24, 14, .5)); border: 1px solid rgba(216, 150, 84, .6); border-radius: 8px; cursor: pointer; }
        .tn-note b { display: block; } .tn-note span { font-size: 13px; color: #dcc6a0; }
        .tn-tich .gear-slot .ui-slot { filter: grayscale(.85) brightness(.7); }
        .tn-kho { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; margin-top: 10px; }
        .tn-kho > div { display: grid; grid-template-columns: 46px 1fr; gap: 0 10px; align-items: center; padding: 6px 8px; border: 1px solid rgba(217, 178, 90, .3); border-radius: 8px; background: rgba(20, 11, 4, .4); }
        .tn-kho .ui-slot { grid-row: span 2; width: 44px; height: 44px; filter: grayscale(.6); }
        .mo-ca { width: 100%; border-collapse: collapse; margin: 10px 0; } .mo-ca td { padding: 7px 8px; border-top: 1px solid rgba(217, 178, 90, .22); vertical-align: top; } .mo-ca td:first-child { white-space: nowrap; color: #dcb46a; } .mo-ca .on td { background: rgba(217, 178, 90, .2); color: #fff0c8; }
        .mo-khoan { padding: 10px 12px; border: 1px solid rgba(217, 178, 90, .4); border-radius: 8px; background: rgba(20, 11, 4, .4); } .mo-khoan .bar { height: 9px; margin: 7px 0; background: rgba(0, 0, 0, .45); border-radius: 5px; overflow: hidden; } .mo-khoan .bar i { display: block; height: 100%; background: linear-gradient(90deg, #4fb6e0, #c8f0ff); }`;
    document.head.append(css);
    setInterval(tienNoWatch, 500);
})();
if (typeof window !== 'undefined') Object.assign(window, { TIEN_NO, TIEN_NO_SCENES, tienNoHeld, tienNoNumber, tienNoBound, tienNoSealed, openTienNoKho, useItem, discardItem, equipAll, equipForRealm });
