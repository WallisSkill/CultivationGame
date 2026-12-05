/* ===========================
    TUYẾN NHIỆM VỤ: xong một nhiệm vụ thì tự nhận nhiệm vụ kế tiếp của tuyến, biết ngay phải đi đâu.
    Nhiệm vụ ẩn không tự nhận, chỉ để lại lời đồn chỉ vùng gần nơi đó.
=========================== */
const QUEST_CHAIN_TICK_MS = 2000;
const QUEST_RUMOR_MAX = 4;

function questChainState() {
    state.chainSeen ||= [];
    state.chainWaiting ||= [];
    state.questRumors ||= [];
    return state;
}

function questChainBusy() {
    if (!state.root?.elements || !Array.isArray(state.questDone)) return true;
    if (typeof ActionArena !== 'undefined' && ActionArena.running) return true;
    return !!document.getElementById('start-screen')?.offsetParent;
}

function questRumorPlace(q) {
    const loc = LOCATIONS[q.loc];
    if (!loc) return null;
    const near = (loc.links || []).map(id => LOCATIONS[id]).filter(Boolean);
    const anchor = near.length ? near[NPC_SEED(q.id) % near.length] : loc;
    const world = WORLD_TIERS.find(w => w.id === loc.world);
    return `${world ? world.name + ', ' : ''}quanh ${anchor.name}`;
}

function addQuestRumor(q) {
    const s = questChainState();
    if (s.questRumors.some(r => r.id === q.id)) return;
    const place = questRumorPlace(q);
    if (!place) return;
    s.questRumors.unshift({ id: q.id, text: `Có lời đồn về điều lạ ở ${place}.` });
    s.questRumors.length = Math.min(s.questRumors.length, QUEST_RUMOR_MAX * 3);
    log(`🌑 Lời đồn: có điều lạ ở ${place}.`);
}

function questChainTick() {
    if (questChainBusy()) return;
    const s = questChainState();
    s.questRumors = s.questRumors.filter(r => !state.questDone.includes(r.id) && !state.questActive.some(rt => rt.id === r.id));
    SIDE_QUESTS.forEach(q => {
        if (!q.after || !state.questDone.includes(q.after) || s.chainSeen.includes(q.id)) return;
        if (state.questDone.includes(q.id) || state.questActive.some(rt => rt.id === q.id)) { s.chainSeen.push(q.id); return; }
        if (q.hidden) {
            if (questOpen(q)) { addQuestRumor(q); s.chainSeen.push(q.id); }
            return;
        }
        if (!questOpen(q)) {
            if (!s.chainWaiting.includes(q.id) && q.needs && (state.realmIndex || 0) < q.needs[0]) {
                s.chainWaiting.push(q.id);
                log(`🧭 Tuyến ${q.title}: đạt ${REALMS[q.needs[0]]} sẽ nhận tiếp, ${questGiverText(q)}.`);
            }
            return;
        }
        s.chainSeen.push(q.id);
        log(`🧭 Tuyến tiếp: ${q.title} — ${questGiverText(q)}.`);
        acceptSideQuest(q.id);
    });
    SIDE_QUESTS.forEach(q => {
        if (q.hidden && !q.after && !s.chainSeen.includes(q.id) && questOpen(q)) { addQuestRumor(q); s.chainSeen.push(q.id); }
    });
}

function questRumorLines(max = QUEST_RUMOR_MAX) {
    return (state.questRumors || []).slice(0, max).map(r => r.text);
}

setInterval(() => { try { questChainTick(); } catch (err) { console.warn(err); } }, QUEST_CHAIN_TICK_MS);
