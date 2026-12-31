/* Kiểm tra cân bằng & dữ liệu cốt truyện không cần trình duyệt:
   node scripts/simulateBalance.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console, Math, Object, Array, JSON, Number, Infinity, performance, state: { name: 'x' }, log() { } };
ctx.window = ctx;
vm.createContext(ctx);
['js/world/balance.js', 'js/base/physique.js', 'js/world/atlas.js', 'js/world/storyline.js', 'js/world/storychapters.js', 'js/world/tienarc.js', 'js/world/honghoang.js', 'js/world/sieges.js', 'js/world/mythic.js', 'js/world/nhapvai.js', 'js/world/storyscenes.js', 'js/world/storylore.js', 'js/world/storylore2.js', 'js/world/storylore3.js', 'js/world/storylore_side1.js', 'js/world/storylore_side2.js', 'js/world/avatar.js', 'js/world/rings.js', 'js/world/voices.js', 'js/world/tienvi.js', 'js/world/guides.js', 'js/world/trials.js', 'js/world/congduc.js', 'js/world/storychoices.js', 'js/world/storyarcs.js', 'js/world/storybeats.js', 'js/world/questchain.js', 'js/world/physiquearc.js', 'js/world/physiquequests.js', 'js/world/kieptruyen.js', 'js/world/daolo.js', 'js/world/daolo_an.js', 'js/world/daolo_sat.js', 'js/world/daolo_tan.js', 'js/world/daolo_khai.js', 'js/world/daolo_quests.js', 'js/world/daolo_main.js', 'js/world/daolo_main_an.js', 'js/world/daolo_main_sat.js', 'js/world/daolo_main_tan.js', 'js/world/daolo_main_khai.js', 'js/world/daolo_gods.js', 'js/world/daolo_lines.js', 'js/world/linhcan.js', 'js/world/phamnhan.js', 'js/combat/bonus.js', 'js/combat/dmgCalculate.js', 'js/action/skills.js', 'js/action/entities.js', 'js/action/arena.js', 'js/action/cutscene.js', 'js/world/lucthanh.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/\bconst (?=[A-Z_]+\b)/g, 'var '), ctx);
});
vm.runInContext(`
var INFO = {
  ngoProblems,
  WAYS, wayDiligentSpeed, wayStoryProblems,
  questRealm, sideQuestHours, realmRealSeconds, BATTLE_XP_MAX_REALM_SHARE, REALM_LAST_DAYS,
  courtPhase, courtTargets, COURT_PHASES, COURT_SEATS, courtHunts, questAllSteps, STORY_FACTIONS, STORY_ARCS, ARC_NPCS, fieldEventOf, FIELD_EVENT_KINDS, FIELD_EVENT_COMBAT, FIELD_PUZZLE_MODES, RING_TALES, BREAKTHROUGH_TRIALS, STORY_AREA_UNLOCK, NPC_VOICES, RESIDENT_VOICES, ENEMY_RANGE_LINES, ORIGINS, ORIGIN_STORY, ENDINGS, LOCATION_NPCS, FREE_SERVICE_LOCATIONS, LOCATIONS, QUEST_INDEX, MAIN_QUESTS, SIDE_QUESTS, BOSSES, NPCS, WORLD_TIERS, GEAR_SLOT_IDS, LB_GRADE_POWER,
  actionTimeToKill, refStats, baseStatsFor, physiqueXpFactor, rollPhysique, PHYSIQUES, makeGearItem, enemyStatsFor, maxLinhBaoGradeForRealm, realmShare, computeDamage, GEAR_SUBS, GEAR_SUB_ROLL, GEAR_QUALITIES, gearSubFloor, GATE_TIERS, GATE_QUESTS, LB_GRADE_UNLOCK_REALM
};`, ctx);
const G = ctx.INFO;

const fail = [];
fail.push(...G.ngoProblems());
const ABSOLUTE_WORLDS = ['hondon', 'hongmong', 'chungnguyen'];

/* ---- sự kiện trên bản đồ: thủ thành, công thành, cứ điểm, hộ tống, trụ vững, góc khuất, tà tu, giải cứu, khám phá, giải đố ---- */
function checkFieldEvent(q, s) {
    const kinds = G.FIELD_EVENT_KINDS.filter(k => s[k]);
    if (!kinds.length) return;
    if (kinds.length > 1) fail.push(`${q.id}: một bước có nhiều sự kiện ${kinds}`);
    const ev = G.fieldEventOf(s);
    const loc = G.LOCATIONS[ev.loc];
    const tag = `${q.id} ${ev.kind}`;
    if (!loc) { fail.push(`${tag}: loc ${ev.loc}`); return; }
    if (loc.seatOnly) fail.push(`${tag}: ${loc.name} không có bản đồ rộng`);
    if (G.FIELD_EVENT_COMBAT.includes(ev.kind) && !(ev.foes || loc.enemies || []).length) fail.push(`${tag}: ${loc.name} không có quân địch`);
    (ev.foes || []).forEach(f => { if (!f.name || !f.kind) fail.push(`${tag}: quân địch thiếu name/kind`); });
    const positive = { defend: 'waves', capture: 'points', survive: 'seconds', evil: 'bands', explore: 'n' }[ev.kind];
    if (positive && !(ev[positive] > 0)) fail.push(`${tag}: thiếu ${positive}`);
    if (ev.kind === 'defend' && ev.waves > 10) fail.push(`${tag}: quá nhiều đợt`);
    if (ev.kind === 'capture' && ev.points > 5) fail.push(`${tag}: quá nhiều cứ điểm`);
    if (ev.kind === 'siege' && ((ev.towers || 3) > 5 || (ev.points || 2) > 4)) fail.push(`${tag}: quá nhiều tháp hoặc cứ điểm`);
    if ((ev.kind === 'escort' || ev.kind === 'rescue') && !G.NPCS[ev.npc]) fail.push(`${tag}: npc ${ev.npc}`);
    if (ev.kind === 'hidden' && !ev.clue) fail.push(`${tag}: thiếu manh mối`);
    if (ev.kind === 'explore' && ev.lore && ev.lore.length < ev.n) fail.push(`${tag}: thiếu lời cho mốc`);
    if (ev.kind === 'puzzle') {
        if (!G.FIELD_PUZZLE_MODES.includes(ev.mode)) fail.push(`${tag}: kiểu đố ${ev.mode}`);
        if (ev.mode === 'runes' && (!(ev.order || []).length || !ev.clue)) fail.push(`${tag}: thiếu thứ tự hoặc gợi ý`);
        if (ev.mode === 'riddle' && (!ev.q || !(ev.options || [])[ev.answer])) fail.push(`${tag}: câu đố hỏng`);
        if ((ev.mode === 'orbs' || ev.mode === 'lanterns') && !(ev.n > 0)) fail.push(`${tag}: thiếu n`);
        if (ev.mode === 'lanterns' && !(ev.seconds > 0)) fail.push(`${tag}: thiếu thời gian`);
    }
    (ev.start || []).forEach(([who]) => { if (who !== 'me' && who !== 'narr' && !G.NPCS[who]) fail.push(`${tag}: speaker ${who}`); });
}

/* ---- dữ liệu cốt truyện ---- */
for (const [id, l] of Object.entries(G.LOCATIONS)) {
    l.links.forEach(o => {
        if (!G.LOCATIONS[o]) fail.push(`${id}: link hỏng ${o}`);
        else if (!G.LOCATIONS[o].links.includes(id)) fail.push(`${id}: link một chiều ${o}`);
    });
    if (l.gate && !G.LOCATIONS[l.gate.to]) fail.push(`${id}: gate hỏng`);
}
for (const q of Object.values(G.QUEST_INDEX)) {
    q.steps.forEach(s => {
        if (s.go && !G.LOCATIONS[s.go]) fail.push(`${q.id}: go ${s.go}`);
        if (s.boss && !G.BOSSES[s.boss]) fail.push(`${q.id}: boss ${s.boss}`);
        if (s.gather && !G.LOCATIONS[s.gather.loc]) fail.push(`${q.id}: gather ${s.gather.loc}`);
        if (s.hunt) {
            const loc = G.LOCATIONS[s.hunt.loc];
            if (!loc) fail.push(`${q.id}: hunt loc ${s.hunt.loc}`);
            else if (!loc.enemies.some(e => e.name === s.hunt.name)) fail.push(`${q.id}: ${loc.name} không có ${s.hunt.name}`);
        }
        [...(s.say || []), ...(s.ruled?.say || [])].forEach(([who]) => { if (who !== 'me' && !G.NPCS[who]) fail.push(`${q.id}: speaker ${who}`); });
        if (s.ruled?.talk && !G.LOCATIONS[s.ruled.loc]) fail.push(`${q.id}: ruled loc ${s.ruled.loc}`);
        checkFieldEvent(q, s);
    });
}
/* ---- tuyến truyện: bước chọn, cờ, danh vọng, nhánh, nhân vật ---- */
const setFlags = new Set();
Object.values(G.QUEST_INDEX).forEach(q => G.questAllSteps(q).forEach(s => (s.choice?.options || []).forEach(o => [].concat(o.flag || []).forEach(f => setFlags.add(f)))));
const flagKnown = f => f.startsWith('done:') ? !!G.QUEST_INDEX[f.slice(5)] : setFlags.has(f);
const speakers = (tag, lines) => (lines || []).forEach(([who]) => { if (who !== 'me' && !G.NPCS[who]) fail.push(`${tag}: speaker ${who}`); });
const THIEN_NAMES = /Diệt Thiên Cảnh|Khai Thiên Cảnh|Toàn Thiên Cảnh|Cực Thiên Cảnh|Nghịch Thiên Cảnh|Sáng Thế Cảnh|Chuẩn Thiên/;
for (const q of Object.values(G.QUEST_INDEX)) {
    const all = G.questAllSteps(q);
    if (q.id.startsWith('ar_') || q.id.startsWith('lk_')) {
        all.forEach(s => {
            if (s.hunt) {
                const loc = G.LOCATIONS[s.hunt.loc];
                if (!loc || !loc.enemies.some(e => e.name === s.hunt.name)) fail.push(`${q.id}: nhánh săn ${s.hunt.name} ở ${s.hunt.loc}`);
            }
            if (s.boss && !G.BOSSES[s.boss]) fail.push(`${q.id}: boss ${s.boss}`);
            speakers(q.id, s.say);
            (s.sayIf || []).forEach(v => { if (!flagKnown(v.flag)) fail.push(`${q.id}: sayIf cờ lạ ${v.flag}`); speakers(q.id, v.say); });
            if (s.talk && !G.LOCATION_NPCS[s.loc]?.includes(s.talk)) fail.push(`${q.id}: ${s.talk} không có ở ${s.loc}`);
            const id = s.go || s.loc || s.hunt?.loc || s.gather?.loc || G.fieldEventOf(s)?.loc;
            const l = id && G.LOCATIONS[id];
            if (l && !ABSOLUTE_WORLDS.includes(l.world) && l.minR > q.needs[0]) fail.push(`${q.id}: ${l.name} cần cảnh giới ${l.minR}`);
            checkFieldEvent(q, s);
        });
        speakers(q.id, q.intro);
        (q.flagIntro || []).forEach(v => { if (!flagKnown(v.flag)) fail.push(`${q.id}: flagIntro cờ lạ ${v.flag}`); speakers(q.id, v.intro); });
        if (!G.LOCATION_NPCS[q.loc]?.includes(q.npc)) fail.push(`${q.id}: người giao ${q.npc} không có ở ${q.loc}`);
        if (q.needs[0] < 22 && THIEN_NAMES.test(JSON.stringify(q))) fail.push(`${q.id}: lộ tên cảnh giới Thiên`);
        if (q.after && !G.QUEST_INDEX[q.after]) fail.push(`${q.id}: after ${q.after}`);
    }
    [].concat(q.needsFlag || [], q.anyFlag || [], q.blockFlag || []).forEach(f => { if (!flagKnown(f)) fail.push(`${q.id}: cờ lạ ${f}`); });
    Object.keys(q.needsRep || {}).concat(Object.keys(q.rep || {})).forEach(k => { if (!G.STORY_FACTIONS[k]) fail.push(`${q.id}: phe lạ ${k}`); });
    all.filter(s => s.choice).forEach(s => {
        const c = s.choice;
        if (!c.prompt || !(c.options || []).length) fail.push(`${q.id}: lựa chọn trống`);
        (c.options || []).forEach(o => {
            if (!o.text || !o.flag) fail.push(`${q.id}: lựa chọn thiếu chữ hoặc cờ`);
            if (o.next && !q.branches?.[o.next]) fail.push(`${q.id}: nhánh ${o.next} không có`);
            Object.keys(o.rep || {}).forEach(k => { if (!G.STORY_FACTIONS[k]) fail.push(`${q.id}: phe lạ ${k}`); });
            speakers(q.id, o.say);
        });
        if (s.talk && !G.LOCATION_NPCS[s.loc]?.includes(s.talk)) fail.push(`${q.id}: ${s.talk} không có ở ${s.loc}`);
    });
    Object.values(q.branches || {}).forEach(b => { if (b.then) fail.push(`${q.id}: nhánh chọn chưa mở rộng`); });
}
G.STORY_ARCS.forEach(a => {
    a.quests.forEach(id => { if (!G.QUEST_INDEX[id]) fail.push(`tuyến ${a.id}: thiếu ${id}`); });
    (a.links || []).forEach(id => { if (!G.STORY_ARCS.some(x => x.id === id)) fail.push(`tuyến ${a.id}: nối hỏng ${id}`); });
});
Object.entries(G.ARC_NPCS).forEach(([k, m]) => {
    if (!G.NPCS[k] || !G.LOCATIONS[m.home]) fail.push(`nhân vật ${k}: nhà ${m.home}`);
    [].concat(m.goneFlag || []).forEach(f => { if (!flagKnown(f)) fail.push(`nhân vật ${k}: cờ lạ ${f}`); });
});
for (const [id, o] of Object.entries(G.ORIGINS)) {
    if (!G.LOCATIONS[o.loc]) fail.push(`origin ${id}: loc ${o.loc}`);
    if (!(G.LOCATIONS[o.loc].services || []).includes('shop')) fail.push(`origin ${id}: không có cửa hàng`);
    (o.steps || []).forEach(s => {
        if (s.boss && !G.BOSSES[s.boss]) fail.push(`origin ${id}: boss ${s.boss}`);
        if (s.hunt && !G.LOCATIONS[s.hunt.loc].enemies.some(e => e.name === s.hunt.name)) fail.push(`origin ${id}: ${s.hunt.name}`);
    });
}
const storyTokens = JSON.stringify([G.MAIN_QUESTS, G.ENDINGS]).match(/\{\w+\}/g).map(t => t.slice(1, -1)).filter(t => t !== 'name' && t !== 'holder');
for (const id of Object.keys(G.ORIGINS)) {
    const story = G.ORIGIN_STORY[id];
    if (!story) { fail.push(`origin ${id}: thiếu ORIGIN_STORY`); continue; }
    storyTokens.forEach(t => { if (!story.text[t]) fail.push(`origin ${id}: thiếu lời {${t}}`); });
    [...story.outro, ...story.first.steps.flatMap(s => s.say || [])].forEach(([who]) => { if (who !== 'me' && !G.NPCS[who]) fail.push(`origin ${id}: speaker ${who}`); });
    story.first.steps.forEach(s => {
        if ((s.go || s.loc || s.hunt.loc) !== G.ORIGINS[id].loc) fail.push(`origin ${id}: chương đầu ở ngoài quê`);
        if (s.hunt && !G.LOCATIONS[s.hunt.loc].enemies.some(e => e.name === s.hunt.name)) fail.push(`origin ${id}: ${s.hunt.name}`);
    });
}
/* ---- cấp bậc Tiên Giới: ba thời kỳ sổ công, thời kỳ nào cũng có lệnh để nhận và có lời hợp lệ ---- */
[[], ['m16'], ['m16', 'm17']].forEach(done => {
    ctx.state.questDone = done;
    const phase = G.courtPhase();
    const era = G.COURT_PHASES[phase];
    ['hall', 'order', 'merit', 'rank', 'hint', 'join'].forEach(key => { if (!era[key]) fail.push(`sổ công ${phase}: thiếu ${key}`); });
    speakers(`sổ công ${phase}`, [...era.join, ...(era.enter || [])]);
    speakers(`chỉ dẫn lệnh ${phase}`, G.QUEST_INDEX.hd_thien_dinh.intro);
    for (let realm = 9; realm < 19; realm++) {
        const open = Object.values(G.LOCATIONS).filter(l => l.world === 'tien' && l.minR <= realm && G.courtTargets(l).length);
        if (open.length < 5) fail.push(`sổ công ${phase}: cảnh ${realm} chỉ có ${open.length} nơi nhận lệnh`);
    }
});
/* ---- Yêu Đình và Địa Phủ: đủ chữ, nơi nhận có thật, cảnh nào cũng có lệnh ---- */
[[], ['m16', 'm17']].forEach(done => {
    ctx.state.questDone = done;
    Object.entries(G.COURT_SEATS).forEach(([seat, book]) => {
        ['hall', 'order', 'merit', 'rank', 'hint', 'join', 'guide'].forEach(key => { if (!book[key]) fail.push(`sổ ${seat}: thiếu ${key}`); });
        if (book.names.length !== 6) fail.push(`sổ ${seat}: cần 6 bậc`);
        Object.entries(book.halls).forEach(([id, who]) => { if (!G.LOCATIONS[id]) fail.push(`sổ ${seat}: nơi ${id}`); speakers(`sổ ${seat} ${id}`, book.join(who || `dan_${id}`)); });
        for (let realm = seat === 'am' ? 11 : 9; realm < 19; realm++) {
            const open = Object.values(G.LOCATIONS).filter(l => l.minR <= realm && G.courtHunts(l, seat) && G.courtTargets(l, seat).length);
            if (open.length < 3) fail.push(`sổ ${seat}: cảnh ${realm} chỉ có ${open.length} nơi nhận lệnh`);
        }
    });
});
delete ctx.state.questDone;
Object.entries(G.RING_TALES).forEach(([mark, lines]) => lines.forEach(([who]) => { if (who !== 'me' && who !== 'narr' && !G.NPCS[who]) fail.push(`vòng ${mark}: speaker ${who}`); }));
const ABSOLUTE = ['hondon', 'hongmong', 'chungnguyen'];
const WORLDS_WITHOUT_LIFE = [...ABSOLUTE, 'huvo'];
function reachable(start, realm) {
    const seen = new Set([start]);
    const queue = [start];
    while (queue.length) {
        G.LOCATIONS[queue.pop()].links.forEach(n => {
            const l = G.LOCATIONS[n];
            if (!seen.has(n) && (ABSOLUTE.includes(l.world) || realm >= l.minR)) { seen.add(n); queue.push(n); }
        });
    }
    return seen;
}
for (const [id, o] of Object.entries(G.ORIGINS)) {
    if (!reachable(o.loc, 0).has('thanh_van')) fail.push(`origin ${id}: không tới được Thanh Vân ở Luyện Khí`);
}
for (const q of Object.values(G.QUEST_INDEX)) {
    q.steps.forEach(s => {
        const id = s.go || s.loc || s.hunt?.loc || s.gather?.loc || G.fieldEventOf(s)?.loc;
        if (!id) return;
        const l = G.LOCATIONS[id];
        if (!ABSOLUTE.includes(l.world) && l.minR > q.needs[0]) fail.push(`${q.id}: ${l.name} cần cảnh giới ${l.minR} > ${q.needs[0]}`);
    });
}
for (const w of G.WORLD_TIERS) {
    const list = Object.values(G.LOCATIONS).filter(l => l.world === w.id);
    for (let r = w.from; r <= w.to; r++) {
        const open = list.filter(l => ABSOLUTE.includes(w.id) || r >= l.minR);
        const seen = reachable(open[0].id, r);
        open.forEach(l => { if (!seen.has(l.id)) fail.push(`${w.name} cảnh giới ${r}: ${l.name} bị cô lập`); });
    }
}
for (let r = 1; r < 29; r++) if (!G.MAIN_QUESTS.some(q => q.unlock === r)) fail.push(`thiếu quest mở khóa realm ${r}`);
for (let r = 0; r < 29; r++) for (let st = 0; st < 4; st++) if (!G.MAIN_QUESTS.some(q => q.needs[0] === r && q.needs[1] === st)) fail.push(`thiếu hồi truyện ${r}-${st}`);
G.MAIN_QUESTS.forEach((q, i) => {
    const prev = G.MAIN_QUESTS[i - 1];
    if (prev && !q.needsEnding && (q.needs[0] < prev.needs[0] || (q.needs[0] === prev.needs[0] && q.needs[1] <= prev.needs[1]))) fail.push(`${q.id}: needs lùi hoặc trùng ${prev.id}`);
    (q.needsSide || []).forEach(id => {
        const side = G.QUEST_INDEX[id];
        if (side.afterMain && G.MAIN_QUESTS.findIndex(m => m.id === side.afterMain) >= i) fail.push(`${q.id}: kẹt vòng với ${id}`);
    });
    q.steps.forEach(step => { if (step.talk && !G.LOCATION_NPCS[step.loc].includes(step.talk)) fail.push(`${q.id}: ${step.talk} không có ở ${step.loc}`); });
    if (q.unlock && q.needs[0] !== q.unlock - 1) fail.push(`${q.id}: needs ${q.needs} lệch unlock ${q.unlock}`);
});
['tien', 'thanh', 'thien'].forEach(w => {
    const list = Object.values(G.LOCATIONS).filter(l => l.world === w);
    if (!list.some(l => (l.services || []).includes('shop'))) fail.push(`${w}: không có shop`);
    if (!list.some(l => (l.services || []).includes('forge'))) fail.push(`${w}: không có forge`);
});

for (let r = 0; r < 29; r++) {
    if (!Object.values(G.LOCATIONS).some(l => (l.services || []).includes('forge') && l.minR <= r && l.maxR >= r)) fail.push(`cảnh giới ${r}: không có lò rèn`);
}
G.WORLD_TIERS.filter(w => !WORLDS_WITHOUT_LIFE.includes(w.id)).forEach(w => {
    if (!Object.values(G.LOCATIONS).some(l => l.world === w.id && l.forgeGrade === 2)) fail.push(`${w.id}: không có Thần lò`);
});

Object.values(G.LOCATIONS).filter(l => (l.services || []).length).forEach(l => {
    if (!G.FREE_SERVICE_LOCATIONS.includes(l.id) && !G.SIDE_QUESTS.some(q => q.reward?.opens === l.id)) fail.push(`${l.name}: không có nhiệm vụ mở dịch vụ`);
});
G.SIDE_QUESTS.filter(q => q.reward?.opens).forEach(q => q.steps.forEach(step => {
    const names = (G.LOCATIONS[step.hunt?.loc]?.enemies || []).map(e => e.name);
    if (step.hunt && !names.includes(step.hunt.name)) fail.push(`${q.id}: ${step.hunt.name} không có ở ${step.hunt.loc}`);
}));

[[10, 29], [11, 30], [12, 31]].forEach(([grade, realm]) => {
    if (G.LB_GRADE_UNLOCK_REALM[grade] !== realm) fail.push(`pháp giai ${grade} phải mở ở cảnh giới ${realm}`);
});

Object.values(G.LOCATIONS).filter(l => WORLDS_WITHOUT_LIFE.includes(l.world)).forEach(l => {
    if (l.enemies.length) fail.push(`${l.name}: không được có quái`);
    if (l.services.length || l.blackMarket) fail.push(`${l.name}: không được có dịch vụ`);
});

G.GATE_TIERS.forEach(tier => {
    const shop = G.LOCATIONS[tier.shop];
    if (shop && (!shop.services.includes('shop') || shop.minR > tier.realm - 1)) fail.push(`mốc ${tier.realm}: ${shop.name} không bán được đồ mốc`);
    if (tier.forged && !tier.pieces) return;
    const reward = q => q.reward.gateGear || q.reward.forgePieces;
    const slots = G.GATE_QUESTS.filter(q => reward(q).realm === tier.realm).flatMap(q => reward(q).slots);
    if (slots.length !== G.GEAR_SLOT_IDS.length || G.GEAR_SLOT_IDS.some(k => !slots.includes(k))) fail.push(`mốc ${tier.realm}: nhiệm vụ phụ không đủ bộ đồ`);
});

if (G.LOCATIONS.da_bao.world !== 'tien' || !G.LOCATIONS.da_bao.services.includes('shop')) fail.push('Đa Bảo Thị phải bán ở Tiên Giới');

/* ---- chỉ số phụ: bậc trên thấp nhất vẫn hơn bậc dưới cao nhất ---- */
for (const kind of Object.keys(G.GEAR_SUBS)) {
    for (let r = 10; r < 29; r++) {
        G.GEAR_QUALITIES.forEach((_, q) => {
            const top = G.gearSubFloor(kind, r, q) * G.GEAR_SUB_ROLL[1];
            if (r < 28 && G.gearSubFloor(kind, r + 1, q) <= top) fail.push(`chỉ số phụ ${kind}: cảnh ${r + 1} không hơn cảnh ${r}`);
            if (q < 4 && G.gearSubFloor(kind, r, q + 1) <= top) fail.push(`chỉ số phụ ${kind}: phẩm ${q + 1} không hơn phẩm ${q}`);
        });
    }
}

/* ---- đường cong sức mạnh ---- */
function playerAt(r, s, gearRealm, quality, lbSlots, rootRank = 3, lbRealm = r) {
    const base = G.baseStatsFor(r, s, rootRank);
    const gear = { atk: 0, def: 0, hp: 0 };
    if (gearRealm >= 0) G.GEAR_SLOT_IDS.forEach(k => {
        const it = G.makeGearItem(gearRealm, k, quality);
        gear.atk += it.atk; gear.def += it.def; gear.hp += it.hp;
    });
    return {
        atk: base.power + gear.atk, def: base.defense + gear.def, hp: base.hp + gear.hp,
        selfShare: base.power / (base.power + gear.atk), lb: G.LB_GRADE_POWER[G.maxLinhBaoGradeForRealm(lbRealm)], lbSlots, rootRank, r, s
    };
}

/* trận trung bình: mỗi ô pháp bảo ~1.3 hệ số, hồi 2.5 giây; địch nhân 0.7 sát thương, 5 cảnh đầu 0.5 */
function duel(p, tier, enemyRealm = p.r, enemyStage = p.s, scale = 1, board = 3) {
    const e = G.enemyStatsFor(enemyRealm, enemyStage, tier, scale);
    const elements = ['Kim'];
    const hit = G.computeDamage(p.atk * 1.3 * p.lb, elements, p.rootRank, p.r, p.s, e.def, elements, p.rootRank, enemyRealm, enemyStage).final;
    const back = G.computeDamage(e.str * 1.3 * (enemyRealm < 5 ? 0.5 : 0.7), elements, p.rootRank, enemyRealm, enemyStage, p.def, elements, p.rootRank, p.r, p.s).final;
    const dps = hit * p.lbSlots / 2.5, taken = back * board / 2.5;
    const tKill = e.maxHp / dps, tDie = p.hp / taken;
    return { win: tKill < tDie, tKill, tDie };
}

console.log('r  self%(đồ Bảo)  ATK-base  ATK-đồ    |  đồ đúng cảnh: thường/boss  |  đồ cũ -1 cảnh  |  không đồ');
for (let r = 0; r < 29; r++) {
    const s = 2;
    const slots = r < 5 ? 3 : (r < 20 ? 5 : 6);
    const bossBoard = r < 16 ? 4 : 5;
    const on = playerAt(r, s, r, 2, slots);
    const old = playerAt(r, s, r - 1, 2, slots);
    const none = playerAt(r, s, -1, 2, slots);
    const a = duel(on, 'Thường'), b = duel(on, 'Boss', r, s, 1, bossBoard), c = duel(old, 'Boss', r, s, 1, bossBoard), d = duel(none, 'Thường');
    const fmt = x => `${x.win ? 'W' : 'L'} ${x.tKill.toFixed(0)}s/${x.tDie.toFixed(0)}s`;
    console.log(String(r).padEnd(3), (on.selfShare * 100).toFixed(0).padStart(4) + '%',
        String(G.baseStatsFor(r, s, 3).power).padStart(14), String(on.atk - G.baseStatsFor(r, s, 3).power).padStart(13), ' | ',
        fmt(a).padEnd(12), fmt(b).padEnd(12), ' | ', fmt(c).padEnd(12), ' | ', fmt(d));
    if (!a.win) fail.push(`realm ${r}: thua quái thường dù đủ đồ`);
    if (!b.win) fail.push(`realm ${r}: thua boss dù đủ đồ`);
    if (a.tKill < 6) fail.push(`realm ${r}: trận quá ngắn ${a.tKill.toFixed(1)}s`);
    if (b.tKill > 80) fail.push(`realm ${r}: boss quá lâu, chạm mốc 90s`);
    if (r <= 26 && duel(on, 'Boss', r + 2, s, 1, bossBoard).win) fail.push(`realm ${r}: thắng boss cao hơn 2 cảnh`);
    if (r >= 3 && r <= 14 && d.win) fail.push(`realm ${r}: không đồ vẫn thắng — đồ chưa đủ quan trọng`);
    if ([4, 12, 17, 22].includes(r) && Math.abs(on.selfShare - 0.4) > 0.05) fail.push(`realm ${r}: giữa Giới bản thể ${(on.selfShare * 100).toFixed(0)}%, cần khoảng 40%`);
}

/* nhân vật mới: chỉ có đồ khởi đầu và 3 pháp bảo phải thắng trận đầu dù linh căn kém */
function newbieAt(r, s, rootRank) {
    const base = G.baseStatsFor(r, s, rootRank);
    const kit = ['weapon', 'armor'].map(k => G.makeGearItem(0, k, 0));
    return {
        atk: base.power + kit[0].atk + kit[1].atk, def: base.defense + kit[0].def + kit[1].def, hp: base.hp + kit[0].hp + kit[1].hp,
        lb: G.LB_GRADE_POWER[G.maxLinhBaoGradeForRealm(r)], lbSlots: 3, rootRank, r, s
    };
}
for (const rootRank of [0, 3]) {
    const p = newbieAt(0, 0, rootRank);
    [['Thường', 0, 1, 3], ['Thường', 1, 1, 3], ['Tinh anh', 0, 1, 3], ['Boss', 0, 1, 4]].forEach(([tier, stage, scale, board]) => {
        const fight = duel(p, tier, 0, stage, scale, board);
        console.log(`tân thủ linh căn ${rootRank}: ${tier} kỳ ${stage} ${fight.win ? 'W' : 'L'} ${fight.tKill.toFixed(0)}s/${fight.tDie.toFixed(0)}s`);
        if (fight.tDie < fight.tKill * 1.3) fail.push(`tân thủ thua ${tier} kỳ ${stage}`);
    });
}

/* mười kẻ cảnh dưới vây một người cảnh trên, cùng tiểu kỳ và đủ đồ: người cảnh trên phải thắng */
const GANG_HITS = 55;
for (let r = 1; r < 29; r++) {
    const slots = r < 5 ? 3 : (r < 20 ? 5 : 6);
    const hi = playerAt(r, 0, r, 2, slots), lo = playerAt(r - 1, 0, r - 1, 2, slots);
    const el = ['Kim'];
    const down = G.computeDamage(hi.atk * hi.lb, el, 3, r, 0, lo.def, el, 3, r - 1, 0).final;
    const up = G.computeDamage(lo.atk * lo.lb, el, 3, r - 1, 0, hi.def, el, 3, r, 0).final;
    if (down * hi.hp <= GANG_HITS * up * lo.hp) fail.push(`realm ${r}: 10 người cảnh dưới vẫn hạ được 1 người`);
}

/* ---- giọng riêng của NPC ---- */
const VOICE_TOKENS = ['me', 'npc', 'below', 'ring', 'Ring', 'Me', 'loc', 'low', 'high'];
const voiceTokens = text => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter(t => !VOICE_TOKENS.includes(t));
const checkVoice = (who, v) => {
    ['up', 'even', 'down'].forEach(b => { if (!v[b]?.length) fail.push(`giọng ${who}: thiếu ${b}`); });
    [...v.up, ...v.even, ...v.down, ...(typeof v.area === 'string' ? [v.area] : Object.values(v.area || {}))].forEach(t => voiceTokens(t).forEach(x => fail.push(`giọng ${who}: khóa lạ {${x}}`)));
    if (!v.area) fail.push(`giọng ${who}: thiếu area`);
};
Object.entries(G.NPC_VOICES).forEach(([k, v]) => { if (!G.NPCS[k]) fail.push(`giọng ${k}: không có NPC`); checkVoice(k, v); });
G.RESIDENT_VOICES.forEach((v, i) => checkVoice(`cư dân ${i}`, v));
const NPC_TYPES = ['town', 'sect', 'wild', 'dungeon', 'gate'];
G.RESIDENT_VOICES.forEach((v, i) => NPC_TYPES.forEach(t => { if (!v.area[t]) fail.push(`giọng cư dân ${i}: thiếu area ${t}`); }));
Object.values(G.LOCATION_NPCS).flat().filter(k => !k.startsWith('dan_') && !k.startsWith('ren_') && k !== 'mac').forEach(k => {
    if (!G.NPC_VOICES[k]) fail.push(`NPC ${k} chưa có giọng riêng`);
});
const STORY_ORDER = G.MAIN_QUESTS.map(q => q.id);
function storyReachable(world, realm, doneUpTo) {
    const entry = Object.values(G.LOCATIONS).find(l => l.world === world && l.gate && G.WORLD_TIERS.findIndex(t => t.id === G.LOCATIONS[l.gate.to].world) < G.WORLD_TIERS.findIndex(t => t.id === world));
    const open = id => G.LOCATIONS[id].world === world && G.LOCATIONS[id].minR <= realm && (!G.STORY_AREA_UNLOCK[id] || STORY_ORDER.indexOf(G.STORY_AREA_UNLOCK[id]) <= doneUpTo);
    const seen = new Set([entry.id]);
    const queue = [entry.id];
    while (queue.length) G.LOCATIONS[queue.shift()].links.filter(id => open(id) && !seen.has(id)).forEach(id => { seen.add(id); queue.push(id); });
    return seen;
}
G.MAIN_QUESTS.forEach((q, i) => {
    const world = G.WORLD_TIERS.find(t => t.from <= q.needs[0] && q.needs[0] <= t.to)?.id;
    if (!G.WORLD_TIERS.find(t => t.id === world)?.release) return;
    const reach = storyReachable(world, q.needs[0], i - 1);
    G.questAllSteps(q).flatMap(s => [s.go, s.loc, s.hunt?.loc, s.gather?.loc, G.fieldEventOf(s)?.loc]).filter(id => id && G.LOCATIONS[id]?.world === world).forEach(id => {
        if (!reach.has(id)) fail.push(`${q.id}: cốt truyện dẫn tới ${id} nhưng khu vực còn khóa`);
    });
});
const gioiOf = w => G.WORLD_TIERS.findIndex(t => t.id === (w === 'thien' ? 'thanh' : w));
G.MAIN_QUESTS.forEach(q => {
    const home = G.WORLD_TIERS.find(t => t.from <= q.needs[0] && q.needs[0] <= t.to)?.id;
    if (q.needs[0] >= 29) return;
    (q.needsSide || []).map(id => G.QUEST_INDEX[id]).forEach(s => {
        if (s.crossWorld) return;
        if (gioiOf(G.LOCATIONS[s.loc].world) < gioiOf(home)) fail.push(`${q.id}: chờ ${s.id} ở Giới dưới mà không có lối xuống`);
    });
});
const TRIAL_EFFECTS = ['lightning', 'fire', 'vortex', 'glow', 'ripple', 'snow', 'starfall', 'pillar', 'rings', 'chaos'];
for (let r = 1; r < G.WORLD_TIERS[G.WORLD_TIERS.length - 1].from; r++) {
    const t = G.BREAKTHROUGH_TRIALS[r];
    if (!t) { fail.push(`độ kiếp ${r}: thiếu`); continue; }
    const loc = G.LOCATIONS[t.loc];
    if (!loc) fail.push(`độ kiếp ${r}: nơi ${t.loc}`);
    else if (loc.minR > r - 1) fail.push(`độ kiếp ${r}: ${t.loc} cần cảnh giới ${loc.minR}`);
    if (!TRIAL_EFFECTS.includes(t.effect)) fail.push(`độ kiếp ${r}: hiệu ứng ${t.effect}`);
    if (!(t.minutes > 0) || !t.start || !t.done) fail.push(`độ kiếp ${r}: thiếu phút hoặc thoại`);
    const tier = loc && G.WORLD_TIERS.find(w => w.id === loc.world);
    if (tier?.release) {
        const doneUpTo = G.MAIN_QUESTS.findIndex(q => q.unlock === r);
        if (!storyReachable(loc.world, r - 1, doneUpTo).has(t.loc)) fail.push(`độ kiếp ${r}: ${t.loc} còn khóa theo cốt truyện`);
    }
}

/* ---- trận đánh mới: build mạnh không một đòn chết quái, build thường vẫn hạ được boss ---- */
for (let r = 0; r < 32; r += 3) {
    const s = 2;
    const build = (q, rank, extra) => {
        const b = G.baseStatsFor(r, s, rank);
        const atk = G.GEAR_SLOT_IDS.reduce((sum, k) => sum + G.makeGearItem(r, k, q).atk, b.power);
        return { atk: atk * extra, realmIndex: r, realmStage: s, elements: ['Kim'], rootRank: rank, skills: [{ power: 2.2, cooldown: 6 }, { power: 1.6, cooldown: 4 }] };
    };
    const foe = tier => { const e = G.enemyStatsFor(r, s, tier, 1); return { maxHp: e.maxHp, def: e.def, realmIndex: r, realmStage: s, elements: ['Kim'], tier }; };
    const strong = build(G.GEAR_QUALITIES.length - 1, 5, 1.6), avg = build(2, 3, 1);
    const sn = G.actionTimeToKill(strong, foe('Thường')), sb = G.actionTimeToKill(strong, foe('Boss')), ab = G.actionTimeToKill(avg, foe('Boss'));
    if (sn.basicHits < 3) fail.push(`trận mới cảnh ${r}: build mạnh hạ quái thường trong ${sn.basicHits} đòn`);
    if (sb.seconds < 15) fail.push(`trận mới cảnh ${r}: build mạnh hạ boss trong ${sb.seconds.toFixed(0)}s`);
    if (ab.seconds > 150) fail.push(`trận mới cảnh ${r}: build thường hạ boss mất ${ab.seconds.toFixed(0)}s`);
}

/* Thể chất: Thánh thể đầu game yếu hơn phàm thể, cuối game vượt trội nhưng không phá vỡ cân bằng */
{
    const pham = { id: 'pham', stage: 0 }, thanh = { id: 'tien_thien_dao', stage: 0 }, full = { id: 'tien_thien_dao', stage: 3 };
    const ratio = (r, p) => G.baseStatsFor(r, 0, 3, p).power / G.baseStatsFor(r, 0, 3, pham).power;
    console.log(`\nThể chất — Thánh/Phàm: cảnh 0 ${ratio(0, thanh).toFixed(2)} · cảnh 8 ${ratio(8, thanh).toFixed(2)} · cảnh 31 ${ratio(31, thanh).toFixed(2)} (Viên Mãn ${ratio(31, full).toFixed(2)})`);
    if (ratio(0, thanh) >= 1 || ratio(0, thanh) < 0.75) fail.push('Thánh thể đầu game phải yếu hơn phàm thể một chút');
    if (ratio(31, thanh) < 1.4 || ratio(31, full) > 2.6) fail.push('Thánh thể cuối game lệch khỏi 1.4–2.6 lần phàm thể');
    const N = 200000, tally = [0, 0, 0, 0, 0];
    let hidden = 0;
    for (let i = 0; i < N; i++) { const p = G.rollPhysique(); tally[G.PHYSIQUES[p.id].tier]++; if (p.hidden) hidden++; }
    const pct = tally.map(n => n / N * 100);
    console.log(`Tỷ lệ tung: Phàm ${pct[0].toFixed(2)}% · Dị ${pct[1].toFixed(2)}% · Linh ${pct[2].toFixed(2)}% · Thánh ${pct[3].toFixed(3)}% · ẩn ${(hidden / tally[0] * 100).toFixed(2)}% phàm thể`);
    if (pct[0] < 96.5 || pct[1] > 3 || pct[2] > 0.6 || pct[3] > 0.1 || tally[4]) fail.push('Tỷ lệ thể chất không còn hiếm');
}

/* Đạo lộ: người chơi chăm (hai giờ mỗi ngày) đi đường nào thì tốc độ tu vi cũng chênh không quá 15% */
{
    const ids = Object.keys(G.WAYS);
    let worst = 0;
    console.log(`\nĐạo lộ — tốc độ tu vi người chăm, linh mạch +30%: ${ids.join(' / ')}`);
    for (let r = 0; r <= 31; r++) {
        [0, 0.3, 0.6].forEach(vein => {
            const v = ids.map(id => G.wayDiligentSpeed(id, r, vein)), gap = Math.max(...v) / Math.min(...v) - 1;
            worst = Math.max(worst, gap);
            if (gap > 0.15) fail.push(`đạo lộ cảnh ${r}, linh mạch +${vein * 100}%: chênh ${(gap * 100).toFixed(0)}% (${v.map(x => x.toFixed(2)).join(' / ')})`);
            if (vein === 0.3 && r % 6 === 0) console.log(`cảnh ${String(r).padStart(2)}: ${v.map(x => x.toFixed(2)).join(' / ')}`);
        });
    }
    console.log(`chênh lớn nhất ${(worst * 100).toFixed(1)}%`);
    fail.push(...G.wayStoryProblems().map(x => `đạo lộ ${x}`));
}

/* Làm hết mọi nhiệm vụ của một cảnh giới (thưởng, trùm, săn) không được thay việc bế quan */
{
    const MAX_SHARE = 0.4, HUNT_SECONDS = 6, rows = [];
    for (let r = 9; r < 29; r++) {
        const main = G.MAIN_QUESTS.filter(q => q.needs[0] === r), hours = G.REALM_LAST_DAYS * 24;
        const worst = Math.max(...Object.keys(G.WAYS).map(way => {
            const side = G.SIDE_QUESTS.filter(q => G.questRealm(q) === r && (!q.ways || q.ways.includes(way)));
            const steps = [...main, ...side].flatMap(q => G.questAllSteps(q));
            return main.reduce((n, q) => n + (q.reward?.hours || 0), 0) / hours + side.reduce((n, q) => n + G.sideQuestHours(q, G.SIDE_QUESTS, way), 0) / hours
                + steps.filter(s => s.boss).length * G.BATTLE_XP_MAX_REALM_SHARE + steps.reduce((n, s) => n + (s.hunt?.n || 0), 0) * HUNT_SECONDS / G.realmRealSeconds(r);
        }));
        rows.push(`${r}:${(worst * 100).toFixed(0)}%`);
        if (worst > MAX_SHARE) fail.push(`cảnh ${r}: nhiệm vụ cho ${(worst * 100).toFixed(0)}% tu vi của cả cảnh giới`);
    }
    console.log(`\nTu vi nếu làm hết nhiệm vụ của cảnh giới — ${rows.join(' · ')}`);
}

if (fail.length) {
    console.log('\nLỖI:\n' + [...new Set(fail)].join('\n'));
    process.exit(1);
}
console.log('\nOK');
