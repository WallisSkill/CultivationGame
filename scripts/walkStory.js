/* Đi hết mọi nhiệm vụ của cả năm đạo lộ như một người chơi, tìm chỗ gãy của cốt truyện:
   node scripts/walkStory.js [--ke]     (--ke: kể cả các chỗ nên nhìn lại bằng mắt)
   Kiểm: nơi chốn, người (có mặt, còn sống), quái, boss, cờ, điều kiện, nhiệm vụ nối tiếp, đường tới nơi, ngõ cụt. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = process.env.ROOT || path.join(__dirname, '..');
const SHOW_NOTES = process.argv.includes('--ke');
const source = fs.readFileSync(path.join(root, 'scripts/simulateBalance.js'), 'utf8');
const files = source.match(/\n\[('js\/world\/balance[^\]]*)\]\.forEach/)[1].match(/js\/[\w/]+\.js/g);
const ctx = { console, Math, Object, Array, JSON, Number, Infinity, performance, state: { name: 'x', origin: 'thuy', way: 'mon' }, log() { } };
ctx.window = ctx;
vm.createContext(ctx);
files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/\bconst (?=[A-Z_]+\b)/g, 'var '), ctx, { filename: f }));
const G = name => vm.runInContext(name, ctx);
const [LOCATIONS, NPCS, BOSSES, QUEST_INDEX, MAIN_QUESTS, SIDE_QUESTS, LOCATION_NPCS, WORLD_TIERS, AREA_UNLOCK, ARC_NPCS, STORY_FACTIONS, WAYS, NPC_DIES_IN, NPC_RETURNS, STORY_ARCS, ORIGINS] =
    ['LOCATIONS', 'NPCS', 'BOSSES', 'QUEST_INDEX', 'MAIN_QUESTS', 'SIDE_QUESTS', 'LOCATION_NPCS', 'WORLD_TIERS', 'STORY_AREA_UNLOCK', 'ARC_NPCS', 'STORY_FACTIONS', 'WAYS', 'NPC_DIES_IN', 'NPC_RETURNS', 'STORY_ARCS', 'ORIGINS'].map(G);
const [fieldEventOf, stepLocations, questLocations, questAllSteps, questStepsFor, applyWayStory] = ['fieldEventOf', 'stepLocations', 'questLocations', 'questAllSteps', 'questStepsFor', 'applyWayStory'].map(G);

/* world.js mở lối xuống cho nhiệm vụ mà truyện chính đang chờ */
const BLOCKER_DESCENT = /mainQuestBlocker/.test((fs.readFileSync(path.join(root, 'js/world/world.js'), 'utf8').match(/function descentSteps\(\)[\s\S]*?\n\}/) || [''])[0]);
const ABSOLUTE = ['hondon', 'hongmong', 'chungnguyen'];
const ENDINGS = ['ngoi'];
const state = ctx.state;
const list = v => (v == null ? [] : [].concat(v));
const tierOf = realm => WORLD_TIERS.find(w => realm >= w.from && realm <= w.to);
const gioi = id => WORLD_TIERS.findIndex(w => w.id === (id === 'thien' ? 'thanh' : id));
const errors = new Set(), notes = new Set();
const err = (way, text) => errors.add(`${way}| ${text}`), note = (way, text) => notes.add(`${way}| ${text}`);
const mainAt = id => MAIN_QUESTS.findIndex(q => q.id === id);

/* Người đã chết trong mạch chính: chỉ được nói từ xa, trong hồi tưởng, hay là tàn hồn sau mốc này */
const STORY_DEATHS = { phan_do_say: 'm04', chuong_mon: 'm06', ma_quan: 'm08', tien_de: 'm17' };
const GHOST_TITLES = { ma_quan: ['mc7_2'] };
const FAR_VOICE = /^\(/;
/* Tình cảnh ghi ở bước (step.tinh) phải có dáng trong bảng TINH của nhipsong_thanh.js */
const TINH = new Set([...fs.readFileSync(path.join(root, 'js/world/nhipsong_thanh.js'), 'utf8').match(/const TINH = \{[\s\S]*?\n    \};/)[0].matchAll(/^\s+'([^']+)': \{/gm)].map(m => m[1]));

/* ---------- Cờ có thể có ---------- */
const flagSources = new Map();
const addFlag = (f, from) => flagSources.set(f, [...(flagSources.get(f) || []), from]);
/* Cờ do máy đặt: thể chất, đạo lộ, bạn đồng hành ngã hay lạc, cách độ kiếp (dokiep.js) */
const DYNAMIC_FLAG = /^(phys:|way:|done:)|_(fell|lost|saved)$|^kiep_(pha|ganh|sua)$/;
function collectFlags() {
    Object.values(QUEST_INDEX).forEach(q => questAllSteps(q).forEach(s => (s.choice?.options || []).forEach(o => list(o.flag).forEach(f => addFlag(f, q.id)))));
}
const flagKnown = f => (f.startsWith('done:') ? !!QUEST_INDEX[f.slice(5)] : flagSources.has(f) || DYNAMIC_FLAG.test(f) || G('WAY_KARMA').some(k => k.options.some(o => o.flag === f)));

/* ---------- Từng nhiệm vụ đứng riêng ---------- */
function checkQuest(way, q) {
    const isMain = MAIN_QUESTS.includes(q), [realm] = q.needs, at = mainAt(q.id), tag = q.id;
    const here = id => (LOCATION_NPCS[id] || []);
    if (q.crossWorld && !q.after && !q.way && realm < 29 && gioi(LOCATIONS[q.loc].world) < gioi(tierOf(realm).id)) {
        const needed = MAIN_QUESTS.find(m => list(m.needsSide).includes(q.id));
        if (needed && !BLOCKER_DESCENT) err(way, `${tag}: truyện chính ${needed.id} chờ, mà người giao ở Giới dưới và chưa có lối xuống`);
        else if (!needed) note(way, `${tag}: người giao ở ${LOCATIONS[q.loc].name}, phải dùng Tinh Không Thạch mới xuống nhận được`);
    }
    if (!isMain && !LOCATIONS[q.loc]) err(way, `${tag}: nơi nhận ${q.loc} không có`);
    if (!isMain && q.npc !== 'narr' && LOCATIONS[q.loc] && !here(q.loc).includes(q.npc)) err(way, `${tag}: người giao ${q.npc} không có ở ${q.loc}`);
    [q.after, q.afterMain, ...list(q.needsSide)].filter(Boolean).forEach(id => { if (!QUEST_INDEX[id]) err(way, `${tag}: cần ${id} nhưng không có nhiệm vụ đó`); });
    [...list(q.needsFlag), ...list(q.anyFlag), ...list(q.blockFlag), ...(q.flagIntro || []).map(v => v.flag), ...(q.outroIf || []).map(v => v.flag)].forEach(f => { if (!flagKnown(f)) err(way, `${tag}: cờ ${f} không ai đặt`); });
    Object.keys({ ...q.needsRep, ...q.rep }).forEach(k => { if (!STORY_FACTIONS[k]) err(way, `${tag}: phe ${k}`); });
    const speakers = (lines, where, loc) => (lines || []).forEach(([who, text]) => {
        if (!text || !String(text).trim()) err(way, `${where}: lời trống`);
        if (/undefined|\[object/.test(text)) err(way, `${where}: lời hỏng "${text}"`);
        if (who === 'me' || who === 'narr') return;
        if (!NPCS[who]) { err(way, `${where}: người nói ${who} không có`); return; }
        const death = STORY_DEATHS[who], dead = death && isMain && at > mainAt(death) && !(who === 'tien_de' && at > mainAt('mc20_0'));
        if (dead && !GHOST_TITLES[who]?.includes(q.id)) err(way, `${where}: ${NPCS[who].name} đã chết ở ${death} mà còn nói`);
        if (dead && GHOST_TITLES[who]?.includes(q.id) && !/tàn hồn|hồn/i.test(JSON.stringify([q.intro, q.steps]))) err(way, `${where}: ${NPCS[who].name} đã chết ở ${death} mà nói như còn sống`);
        if (loc && !here(loc).includes(who) && who !== q.companion?.npc && !FAR_VOICE.test(text)) note(way, `${where}: ${who} nói ở ${loc} mà không có tên ở đó`);
    });
    [[null, q.steps || []], ...Object.entries(q.branches || {}).map(([k, b]) => [k, b.steps || []])].forEach(([key, steps]) => {
        if (!steps.length) err(way, `${tag}${key ? `/${key}` : ''}: không có bước nào`);
        let loc = isMain ? null : q.loc;
        speakers(key ? q.branches[key].intro : q.intro, `${tag} mở đầu`);
        const seen = new Set();
        steps.forEach((s, i) => {
            const where = `${tag}${key ? `/${key}` : ''}#${i}`, ev = fieldEventOf(s);
            if (!s.go && !s.talk && !s.hunt && !s.boss && !s.gather && !s.choice && !s.task && !s.scene && !ev) err(way, `${where}: bước rỗng`);
            stepLocations(s).forEach(id => {
                const l = LOCATIONS[id];
                if (!l) { err(way, `${where}: nơi ${id} không có`); return; }
                const tier = WORLD_TIERS.find(w => w.id === l.world);
                if (ABSOLUTE.includes(l.world) ? realm < tier.from : l.minR > realm) err(way, `${where}: ${l.name} cần cảnh ${ABSOLUTE.includes(l.world) ? tier.from : l.minR}, nhiệm vụ ở cảnh ${realm}`);
                if (!isMain && !q.crossWorld && realm < 29 && gioi(l.world) < gioi(tierOf(realm).id)) err(way, `${where}: ${l.name} ở Giới dưới, không có lối xuống`);
                const lock = AREA_UNLOCK[id];
                if (isMain && lock && mainAt(lock) >= at) err(way, `${where}: ${l.name} chỉ mở sau ${lock}`);
            });
            if (s.talk && !NPCS[s.talk]) err(way, `${where}: gặp ${s.talk} không có`);
            else if (s.talk && !here(s.loc).includes(s.talk)) err(way, `${where}: ${s.talk} không có ở ${s.loc}`);
            if (s.tinh && !TINH.has(s.tinh)) err(way, `${where}: tình cảnh "${s.tinh}" không có dáng`);
            if ((s.tinh || s.cho) && !s.talk) err(way, `${where}: tình cảnh mà không có người để gặp`);
            if (s.boss && !BOSSES[s.boss]) err(way, `${where}: boss ${s.boss}`);
            if (s.hunt && !(LOCATIONS[s.hunt.loc]?.enemies || []).some(e => e.name === s.hunt.name)) err(way, `${where}: không có ${s.hunt.name} ở ${s.hunt.loc}`);
            if (ev?.npc && !NPCS[ev.npc]) err(way, `${where}: sự kiện với ${ev.npc}`);
            loc = stepLocations(s)[0] || loc;
            speakers(s.say, where, loc);
            (s.sayIf || []).forEach(v => { speakers(v.say, `${where}?${v.flag}`, loc); if (!flagKnown(v.flag)) err(way, `${where}: cờ ${v.flag} không ai đặt`); });
            (s.choice?.options || []).forEach(o => {
                speakers(o.say, `${where} chọn`, loc);
                if (!o.flag) err(way, `${where}: lựa chọn thiếu cờ`);
                if (o.next && !q.branches?.[o.next]) err(way, `${where}: nhánh ${o.next} không có`);
            });
            (s.say || []).filter(([who, t]) => who === 'me' && /\?$/.test(t) && t.length > 12).forEach(([, t]) => { if (seen.has(t)) err(way, `${where}: hỏi hai lần "${t}"`); seen.add(t); });
        });
        speakers(q.outro, `${tag} kết`);
        (q.outroIf || []).forEach(v => speakers(v.outro, `${tag} kết?${v.flag}`));
    });
}

/* ---------- Đi thử: chơi theo thứ tự truyện chính, xong mọi nhiệm vụ phụ mở được ở mỗi tiểu kỳ ---------- */
const PICKS = [() => 0, o => o.length - 1, ...Array.from({ length: 14 }, (_, k) => (o, n) => { const h = Math.imul(n * 31 + k * 977 + 13, 0x9e3779b1); return ((h ^ (h >>> 15)) >>> 0) % o.length; })];
function play(way, pick, doneEver, stuck) {
    const done = new Set(), flags = new Set(), rep = {};
    let turn = 0, mainDone = -1;
    const flagOn = f => (f.startsWith('done:') ? done.has(f.slice(5)) : f.startsWith('phys:') ? f === 'phys:awake' : flags.has(f));
    const areaOpen = id => !AREA_UNLOCK[id] || done.has(AREA_UNLOCK[id]);
    const gate = q => list(q.needsFlag).every(flagOn) && (!list(q.anyFlag).length || list(q.anyFlag).some(flagOn)) && !list(q.blockFlag).some(flagOn)
        && Object.entries(q.needsRep || {}).every(([k, v]) => (rep[k] || 0) >= v);
    const finish = q => {
        let steps = questStepsFor(q, null), i = 0;
        for (; i < steps.length; i++) {
            const opts = steps[i].choice?.options;
            if (!opts) continue;
            const o = opts[pick(opts, turn++) % opts.length];
            list(o.flag).forEach(f => flags.add(f));
            Object.entries(o.rep || {}).forEach(([k, v]) => { rep[k] = (rep[k] || 0) + v; });
            if (o.next && q.branches?.[o.next]) steps = questStepsFor(q, o.next);
        }
        Object.entries(q.rep || {}).forEach(([k, v]) => { rep[k] = (rep[k] || 0) + v; });
        done.add(q.id);
        doneEver.add(q.id);
    };
    const open = (q, realm, stage) => {
        if (done.has(q.id) || (q.ways && !q.ways.includes(way)) || q.huVoSeedId) return false;
        const [r, s] = q.needs;
        if (realm < r || (realm === r && stage < s)) return false;
        if (q.realmOnly != null && realm !== q.realmOnly) return false;
        if (q.until && (realm !== q.until[0] || stage !== q.until[1])) return false;
        if (q.needsEnding && !ENDINGS.includes(q.needsEnding)) return false;
        if (![q.after, q.afterMain].every(id => !id || done.has(id)) || !gate(q)) return false;
        const at = questLocations(q, null);
        if (!q.crossWorld && realm < 29 && at.some(id => gioi(LOCATIONS[id].world) < gioi(tierOf(realm).id))) return false;
        return at.every(areaOpen);
    };
    const sweep = (realm, stage) => { for (let again = true; again;) { again = false; SIDE_QUESTS.forEach(q => { if (open(q, realm, stage)) { finish(q); again = true; } }); } };
    MAIN_QUESTS.forEach((q, i) => {
        if (stuck.has(way)) return;
        sweep(q.needs[0], q.needs[1]);
        const missing = list(q.needsSide).filter(id => !done.has(id) && !(QUEST_INDEX[id].ways && !QUEST_INDEX[id].ways.includes(way)));
        if (missing.length) { stuck.add(way); err(way, `KẸT ở ${q.id}: chờ ${missing}`); return; }
        finish(q);
        mainDone = i;
        sweep(q.needs[0], q.needs[1]);
    });
    return mainDone + 1;
}

/* ---------- Chạy ---------- */
const totals = {}, everywhere = new Set();
collectFlags();
Object.keys(WAYS).forEach(way => {
    state.way = way;
    applyWayStory();
    collectFlags();
});
Object.keys(WAYS).forEach(way => {
    Object.keys(ORIGINS).forEach(origin => {
        state.way = way;
        state.origin = origin;
        applyWayStory();
        /* world.js đặt Lão Mặc ở quê người chơi khi vào game */
        const birth = LOCATION_NPCS[ORIGINS[origin].loc];
        if (!birth.includes('mac')) birth.unshift('mac');
        MAIN_QUESTS.forEach(q => checkQuest(way, q));
        SIDE_QUESTS.filter(q => !q.ways || q.ways.includes(way)).forEach(q => checkQuest(way, q));
    });
    state.origin = 'thuy';
    applyWayStory();
    const doneEver = new Set(), stuck = new Set();
    const reached = PICKS.map(pick => play(way, pick, doneEver, stuck));
    const mine = SIDE_QUESTS.filter(q => (!q.ways || q.ways.includes(way)) && !q.huVoSeedId);
    const never = mine.filter(q => !doneEver.has(q.id));
    never.forEach(q => err(way, `${q.id}: không cách chọn nào mở được (cần ${[q.after, q.afterMain, ...list(q.needsFlag), ...list(q.anyFlag)].filter(Boolean).join(', ') || 'cảnh ' + q.needs})`));
    totals[way] = { 'chính': Math.min(...reached) + '/' + MAIN_QUESTS.length, 'phụ mở được': `${mine.length - never.length}/${mine.length}`, 'bước': [...MAIN_QUESTS, ...mine].reduce((n, q) => n + questAllSteps(q).length, 0) };
    doneEver.forEach(id => everywhere.add(id));
});
STORY_ARCS.forEach(a => a.quests.forEach(id => { if (!everywhere.has(id)) err('*', `tuyến ${a.id}: ${id} không bao giờ tới`); }));

/* Lỗi chung cho cả năm đường gộp thành một dòng */
function grouped(set) {
    const by = {};
    [...set].forEach(line => { const [way, text] = line.split('| '); (by[text] ||= []).push(way); });
    return Object.entries(by).map(([text, ways]) => `[${ways.length === 5 ? 'mọi đường' : ways}] ${text}`);
}
const bad = grouped(errors), eye = grouped(notes);
console.table(totals);
bad.slice(0, 200).forEach(line => console.log('✗', line));
if (SHOW_NOTES) eye.forEach(line => console.log('·', line));
console.log(`${Object.keys(QUEST_INDEX).length} nhiệm vụ, 5 đạo lộ × ${Object.keys(ORIGINS).length} xuất thân × ${PICKS.length} cách chọn: ${bad.length} lỗi, ${eye.length} chỗ nên nhìn lại`);
process.exitCode = bad.length ? 1 : 0;
