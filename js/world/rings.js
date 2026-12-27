/* ===========================================================
   VÒNG SAU LƯNG TRONG CỐT TRUYỆN
   - NPC_REALM: cảnh giới NPC để hiện vòng; Lão Mặc chỉ cho thấy một vòng, không ai đoán được tu vi thật.
   - RING_TALES: cảnh truyện khi người chơi đạt mốc vòng.
   - Lời phán xét: mỗi NPC nói bằng giọng riêng trong voices.js, theo việc mình cao hơn, ngang hay đã bị người chơi vượt.
=========================================================== */
const NPC_REALM = { thai_thanh: 21, nguyen_thuy: 21, thong_thien: 20, nu_oa: 20, tiep_dan: 19, chuan_de: 19, thai_so: 28, huyen_mau: 28, kiem_to: 28, van_kiep: 28, to_dao: 3, chuong_mon: 6, tien_lai: 9 };
const NPC_STAGE = { thai_thanh: 3, nguyen_thuy: 1, thong_thien: 2, nu_oa: 0, tiep_dan: 2, chuan_de: 0, hau_tho: 1 };
const NPC_NO_RING = ['mac'];

function storyRealmOf(key) {
    if (NPC_REALM[key] != null) return NPC_REALM[key];
    if (HH_RANKS[key]) return HH_RANKS[key][0];
    const fought = Object.values(BOSSES).filter(b => b.npc === key).map(b => b.shownRealm ?? b.realm);
    if (fought.length) return Math.max(...fought);
    if (/Đạo Giả/.test(NPCS[key].title || '')) return OVERSEER_REALM;
    const met = MAIN_QUESTS.find(q => questAllSteps(q).some(step => step.say?.some(line => line[0] === key)));
    return met ? met.needs[0] : null;
}

Object.keys(NPCS).filter(key => !NPC_NO_RING.includes(key)).forEach(key => {
    const realm = storyRealmOf(key);
    if (realm == null) return;
    NPCS[key].daoRealm = realm;
    if (NPC_STAGE[key] != null) NPCS[key].daoStage = NPC_STAGE[key];
    else if (HH_RANKS[key]?.[1] != null) NPCS[key].daoStage = HH_RANKS[key][1];
    NPCS[key].storyNpc = true;
});
const NPC_WORLDS = {};
Object.values(LOCATIONS).forEach(loc => {
    [residentKey(loc.id), ...LOCATION_NPCS[loc.id]].filter(key => !NPC_NO_RING.includes(key)).forEach(key => {
        if (!NPCS[key]) return;
        (NPC_WORLDS[key] = NPC_WORLDS[key] || new Set()).add(loc.world);
        if (NPCS[key].daoRealm == null) NPCS[key].daoRealm = loc.enemyMax ?? loc.maxR;
    });
});
/* Thánh Giới chỉ Lục Thánh thành Thánh: người chỉ sống ở đó dừng ở trần quái của Giới */
Object.entries(NPC_WORLDS).forEach(([key, worlds]) => {
    if (NPC_REALM[key] != null || HH_RANKS[key] || worlds.size !== 1) return;
    const cap = Object.values(LOCATIONS).find(loc => worlds.has(loc.world) && loc.enemyMax != null)?.enemyMax;
    if (cap != null && NPCS[key].daoRealm > cap) NPCS[key].daoRealm = cap;
});
/* Lão Mặc không để lộ tu vi: người ngoài chỉ thấy một vòng trắng mờ như kẻ mới Luyện Khí */
NPC_NO_RING.forEach(key => { if (NPCS[key]?.look) NPCS[key].look.ringRealm = 0; });
Object.values(NPCS).forEach(npc => {
    if (npc.daoRealm == null || !npc.look) return;
    npc.look.ringRealm = npc.daoRealm;
    if (npc.look.crown === 'wheel') delete npc.look.crown;
});

const RING_NUMBERS = { 1: 'một', 2: 'hai', 3: 'ba', 4: 'bốn', 5: 'năm', 6: 'sáu', 7: 'bảy', 8: 'tám', 9: 'chín', 10: 'mười' };

function ringName(realm) {
    const style = backRingStyle(realm);
    const detail = realm >= 22 && realm <= 28 ? ' đầy hoa văn' : '';
    return `${RING_NUMBERS[style.radii.length]} vòng ${style.name}${detail}`;
}

const RING_TALES = {
    1: [['narr', 'Sáng nay trên vách động phủ, bóng lưng ngươi có thêm vòng trắng thứ hai, như vòng tuổi trên gốc cây. Phàm nhân không thấy. Tu sĩ nào cũng thấy.'], ['mac', 'Hai vòng à? Mỗi bước lên lại thêm một vòng, ai đi đường này cũng thế. Đừng đếm sớm.']],
    9: [['narr', 'Chín vòng trắng tan đi, chỉ còn một vòng màu nước biển. Ngươi lại bắt đầu đếm từ một. Giám Binh ở Phi Thăng Trì liếc lưng ngươi rồi mới nhìn mặt ngươi, và ghi một dòng vào sổ.'], ['tien_lai', 'Ở đây người ta đọc vòng trước khi đọc tên. Vòng là thứ dễ đếm nhất của một con người.']],
    15: [['narr', 'Bảy vòng xanh mọc thêm răng và chấm sao. Thiên binh quỳ xuống, nhưng đầu họ cúi về phía lưng ngươi chứ không phải mặt ngươi.'], ['me', 'Họ quỳ trước cái vòng.'], ['narr', 'Không ai trả lời. Ở Tiên Giới, đó là câu trả lời.']],
    19: [['narr', 'Mười vòng xanh vỡ ra và liền lại thành một vòng vàng. Ngươi tưởng đó là phần thưởng, cho tới khi nhận ra nó không ngừng quay dù ngươi đứng yên.'], ['thai_thanh', 'Một vòng vàng nặng hơn mười vòng xanh. Lúc mới có ta cũng soi gương cả ngày.']],
    20: [['narr', 'Vòng vàng thứ hai mọc ra bên ngoài vòng đầu. Tiếng chuông Tu Di vang lên đúng lúc, như thể có ai đó vừa đánh dấu.']],
    21: [['thai_thanh', 'Ba vòng. Trong sáu chúng ta chỉ ta và Nguyên Thủy đứng tới đây, và cả hai đã dạy Thánh Giới rằng không có vòng vàng thứ tư.'], ['me', 'Có không?'], ['thai_thanh', 'Câu đó hỏi xong thì đừng để ai nghe thấy.']],
    22: [['narr', 'Ngươi chờ vòng vàng thứ tư. Nó không đến. Thay vào đó, trên vòng ngoài hiện lên tám hạt sáng, xếp đều như ai đó vừa chấm mực.'], ['thai_thanh', 'Ta đã nói rồi, không có vòng thứ tư. Từ đây trời không thêm vòng cho ngươi, chỉ thêm chữ.']],
    25: [['narr', 'Hoa văn trên lưng ngươi đã dày tới mức có thể đọc. Ngươi soi xuống mặt nước và đọc thử: đó là những nét chép lại mọi trận ngươi từng đánh.']],
    28: [['narr', 'Sáu ngôi sao đi vào quỹ đạo quanh ba vòng vàng. Ngươi tạo ra một thế giới, và cư dân đầu tiên của nó ngước lên thấy vòng của ngươi trên trời, gọi đó là mặt trời.']],
    29: [['narr', 'Ba vòng vàng tan ra thành năm vòng tím. Hóa ra trên ba vòng vàng vẫn còn đường, chỉ là Lục Thánh chưa từng đứng đủ cao để thấy.'], ['narr', 'Sau này ngươi mới biết: ở Hỗn Độn Hải ai cũng có năm vòng, nên ở đó chẳng ai nhìn lưng ai cả.']],
    30: [['narr', 'Bảy vòng đỏ viền vàng. Màu ấy không phải màu lửa. Ngươi nhận ra nó khi nhớ lại lần đầu thấy máu của chính mình.'], ['hd_thu_cuu', 'Hồng Mông không vẽ gì mới. Nó chỉ trả lại màu cho những thứ ngươi đã quên.']],
    31: [['narr', 'Chín vòng trắng viền vàng. Đứng trên Chung Nguyên Đài nhìn xuống, ngươi thấy một cái sân nhỏ rất xa, trên đó có những vệt chổi tròn. Chín vệt, trùng khít với lưng ngươi.'], ['me', 'Từ đầu tới cuối, đây là vết chổi.'], ['mac', '(Tiếng chổi vọng từ rất xa) Lá rụng theo vòng thì quét theo vòng thôi.']],
    32: [['narr', 'Vòng thứ mười mọc ra màu đen. Nó không có trong sân của ai, không có trong sổ của ai. Lần đầu tiên, có một vòng không do ai vẽ cho ngươi.']]
};

function playRingTales() {
    const realm = state.realmIndex || 0;
    const due = Object.keys(RING_TALES).map(Number).filter(mark => mark > state.ringTale && mark <= realm);
    state.ringTale = Math.max(state.ringTale, realm);
    due.forEach(mark => playDialogue(RING_TALES[mark]));
}

const RING_JUDGE = {
    hidden: ['Sau lưng ông ấy chỉ có một vòng mờ, như của kẻ mới nhập môn. Vậy mà ông ấy nhìn ai cũng như nhìn lá rụng.']
};

/* Lục Thánh giấu cảnh giới: trước khi người chơi lên Chí Thánh, cả sáu chỉ hiện là Thánh Nhân Cảnh */
const SAINT_REVEAL_REALM = 20;

/* Cảnh giới thật lộ ra khi người chơi đủ tầm nhìn: Hạo Thiên là Chuẩn Thánh Viên Mãn, không phải Tiên Đế */
const NPC_TRUE_RANK = { tien_de: { realm: 18, stage: 3, from: SAINT_REVEAL_REALM } };

function npcShownRealm(npc, key) {
    const truth = NPC_TRUE_RANK[key];
    if (truth && (state.realmIndex || 0) >= truth.from) return { realm: truth.realm, stage: truth.stage };
    const hit = [...(HH_RANK_STEPS[key] || [])].reverse().find(s => s.quest ? state.questDone.includes(s.quest) : (state.realmIndex || 0) >= s.at);
    if (hit) return { realm: hit.realm, stage: hit.stage ?? npc.daoStage ?? null };
    const mask = HH_DISGUISE[key];
    if (mask && !hhRevealed(mask)) return { realm: mask.realm, stage: null };
    if (NPC_STAGE[key] != null && (state.realmIndex || 0) < SAINT_REVEAL_REALM) return { realm: SAINT_REALM, stage: null };
    return { realm: npc.daoRealm, stage: npc.daoStage ?? null };
}

function syncHiddenSaints() {
    syncDisguises();
    /* Ai cũng có tiểu kỳ để vòng sau lưng hiện đủ; truyện chưa định thì lấy cố định theo tên */
    Object.entries(NPCS).forEach(([key, npc]) => {
        if (npc.daoRealm == null || !npc.look || NPC_NO_RING.includes(key)) return;
        npc.daoStage ??= NPC_SEED(key) % STAGES.length;
        npc.look.ringStage = npc.daoStage;
    });
    NPC_NO_RING.forEach(key => { if (NPCS[key]?.look) NPCS[key].look.ringStage = null; });
    [...Object.keys(NPC_STAGE), ...Object.keys(NPC_TRUE_RANK), ...Object.keys(HH_RANK_STEPS), ...Object.keys(HH_DISGUISE)].forEach(key => {
        if (!NPCS[key]?.look) return;
        const shown = npcShownRealm(NPCS[key], key);
        Object.assign(NPCS[key].look, { ringRealm: shown.realm, ringStage: shown.stage });
    });
}

function ringBucket(npc, realm, stage = 0, key = null) {
    const shown = npcShownRealm(npc, key);
    const theirs = shown.realm * STAGES.length + (shown.stage ?? 0);
    const mine = realm * STAGES.length + (shown.stage != null ? stage : 0);
    if (theirs > mine) return 'up';
    return theirs === mine ? 'even' : 'down';
}

/* Người đời dưới cụm Thiên Cảnh coi kẻ ở cụm đó là các vị thần; người quen có giọng riêng thì vẫn nói như cũ */
const GOD_REALM = 22;
const GOD_LINES = [
    'Thần... là thần thật sao? Xin ngài đừng nhìn ta, ta quỳ ngay đây.',
    'Ông bà ta kể trên trời có các vị thần, vòng vàng sau lưng sáng hơn mặt trời. Hóa ra không phải chuyện kể.',
    'Ngài muốn gì cứ nói. Thần đã tới {loc} thì {loc} này là của ngài.',
    'Ta từng cầu thần ba mươi năm. Giờ thần đứng trước mặt, ta lại quên mất mình định xin gì.'
];
const VEIL_LINES = {
    hidden: [
        'Sau lưng ngươi trống trơn, không một vòng. Phàm nhân thì đi đứng không như thế.',
        'Ta nhìn không ra tu vi của ngươi. Người như vậy ta thường nói ít lại.',
        'Giấu kỹ nhỉ. Yên tâm, ta không hỏi. Ai cũng có lý do.'
    ],
    caught: [
        'Khí tức thu khéo đấy, nhưng với ta thì vẫn là {me}. Che ai chứ đừng che ta.',
        'Ngươi khoác cho mình cái vỏ khác, ta nhìn một cái là thấy {me} bên trong.',
        'Lớp sương quanh người ngươi mỏng quá. {me}, đúng không?'
    ]
};

function capitalize(text) {
    return text[0].toUpperCase() + text.slice(1);
}

function npcRealmRemarkHTML(key) {
    const npc = NPCS[key];
    const realm = state.realmIndex || 0;
    if (npc.daoRealm == null) {
        if (!NPC_NO_RING.includes(key)) return '';
        return `<div class="small">🔘 Không nhìn thấu cảnh giới</div><div class="small"><i>${RING_JUDGE.hidden[0]}</i></div>`;
    }
    const shown = npcShownRealm(npc, key);
    /* NPC thấy mình ở cảnh giới nào: đang giấu hay giả tu vi thì chỉ người cao hơn mới nhìn thấu */
    const seen = mySeenBy(npc.daoRealm), mine = seen ? seen.realm : null;
    const special = !seen ? VEIL_LINES.hidden : seen.true ? VEIL_LINES.caught : mine >= GOD_REALM && npc.daoRealm < GOD_REALM && !NPC_VOICES[key] ? GOD_LINES : null;
    const lines = special || npcVoice(key)[ringBucket(npc, mine, seen.stage, key)];
    const ring = mine == null ? '' : ringName(mine);
    const words = { me: REALMS[mine ?? realm], below: REALMS[Math.max(0, (mine ?? realm) - 1)], npc: REALMS[shown.realm], ring, Ring: ring && capitalize(ring), Me: REALMS[mine ?? realm], loc: currentLocation().name, veil: veilText().replace(/^Đang giả /, '') };
    const line = voiceText(lines[(NPC_SEED(key) + realm) % lines.length], words);
    return `<div class="small">🔘 ${shown.stage != null ? realmRankText(shown.realm, shown.stage) : REALMS[shown.realm]} · ${ringName(shown.realm)}</div><div class="small"><i>“${line}”</i></div>`;
}
