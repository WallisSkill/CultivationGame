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

if (typeof setInterval === 'function') setInterval(() => { try { questChainTick(); } catch (err) { console.warn(err); } }, QUEST_CHAIN_TICK_MS);

/* ===========================
    NHIỆM VỤ THEO NHỊP (beat): mỗi nhiệm vụ là một truyện ngắn có người đi cùng.
    q.companion = { npc, stat?, path?, bye }   — NPC đồng hành (js/action/companion.js)
    q.beats = [ { talk | goto | fight | choice | arrive, ... } ]
      talk:   npc, loc              — gặp và nói chuyện; tinh, cho: tình cảnh và chỗ đứng lúc gặp (scene.js)
      goto:   locId                 — cùng đi tới nơi (tới là xong)
      fight:  { hunt | boss | survive | evil | ... } — đánh, như một bước thường
      choice: { prompt, options }, loc, talk? — lựa chọn, đặt cờ
      arrive: locId, talk?          — đưa người đi cùng tới nơi, kết truyện
    Mỗi nhịp: say, sayIf, why (vì sao, hiện trong sổ), sum (một dòng tóm tắt khi xong),
      lead (người đi cùng nói khi nhịp bắt đầu), here (nói khi cùng bước vào vùng của nhịp),
      join (đồng hành vào đội khi nhịp bắt đầu), cmp ('follow' | 'wait' | 'guard' | 'leave').
    Kết: outroIf [{ flag, outro }] — ví dụ cờ <id>_fell (đồng hành từng ngã), <id>_lost (bị bỏ lại).
=========================== */
function beatStep(b) {
    const base = { beat: b, say: b.say, sayIf: b.sayIf };
    if (b.talk && !b.choice && !b.arrive) return { ...base, talk: b.talk, loc: b.loc, ...(b.tinh ? { tinh: b.tinh } : {}), ...(b.cho ? { cho: b.cho } : {}) };
    if (b.goto) return { ...base, go: b.goto };
    if (b.fight) return { ...base, ...b.fight };
    if (b.choice) return { ...base, choice: b.choice, loc: b.loc, ...(b.talk ? { talk: b.talk } : {}) };
    if (b.arrive) return b.talk ? { ...base, talk: b.talk, loc: b.arrive } : { ...base, go: b.arrive };
    return base;
}

/* Lời kể thêm (storylore*.js) đã gắn vào các bước cũ trước khi nhịp thay bước: gắn lại vào bước mới */
function beatReapplyLore(q) {
    const add = (step, lines) => { if (step && lines?.length) step.say = [...(step.say || []), ...lines]; };
    const lastSay = () => [...q.steps].reverse().find(st => st.say);
    const bySelector = table => {
        const entry = typeof table !== 'undefined' ? table[q.id] : null;
        if (!entry) return;
        Object.entries(entry).forEach(([selector, lines]) => {
            /* 'go:X' ưu tiên bước đi tới X (lúc về), rồi mới tới bước nói chuyện tại X */
            const [kind, target] = selector.split(':');
            const goStep = kind === 'go' ? q.steps.find(st => st.go === target) : null;
            try { add(goStep || storyLoreStep(q, selector), lines); } catch (err) { add(lastSay(), lines); }
        });
    };
    const lore = typeof STORY_LORE !== 'undefined' ? STORY_LORE[q.id] : null;
    if (lore) {
        const { step: at, lines } = Array.isArray(lore) ? { lines: lore } : lore;
        add(at != null && q.steps[at] ? q.steps[at] : lastSay(), lines);
    }
    if (typeof STORY_LORE_STEPS !== 'undefined') bySelector(STORY_LORE_STEPS);
    if (typeof SIDE_LORE_A !== 'undefined') bySelector(SIDE_LORE_A);
    if (typeof SIDE_LORE_B !== 'undefined') bySelector(SIDE_LORE_B);
    if (typeof STORY_LORE_MORE !== 'undefined' && STORY_LORE_MORE[q.id]) add(lastSay(), STORY_LORE_MORE[q.id]);
}

function compileBeatQuest(q) {
    if (!q.beats || q.beatsCompiled) return;
    q.beatsCompiled = true;
    q.steps = q.beats.map(beatStep);
    delete q.branches;
    if (!q.loreFree) beatReapplyLore(q);
    const plain = q.outro;
    Object.defineProperty(q, 'outro', {
        configurable: true,
        get() { return (q.outroIf || []).find(v => typeof storyFlagSet === 'function' && storyFlagSet(v.flag))?.outro || plain; }
    });
    q.beats.forEach(b => {
        const talkAt = b.talk && (b.loc || b.arrive);
        if (talkAt && LOCATION_NPCS[talkAt] && !LOCATION_NPCS[talkAt].includes(b.talk)) LOCATION_NPCS[talkAt].unshift(b.talk);
    });
}

function beatOf(rt) {
    const q = rt && QUEST_INDEX[rt.id];
    return q?.beats ? q.beats[rt.step] || null : null;
}

function beatCompanionHere(q) {
    const d = typeof Companion !== 'undefined' ? Companion.data() : null;
    return d && q.companion && d.npc === q.companion.npc && d.quest === q.id ? d : null;
}

function beatPlace(b) {
    const id = b.goto || b.arrive || b.loc || b.fight?.hunt?.loc || b.fight?.gather?.loc || Object.values(b.fight || {}).find(v => v && v.loc)?.loc;
    return id && LOCATIONS[id] ? id : null;
}

function beatText(q, b) {
    if (!b) return '';
    if (b.what) return b.what;
    const who = q.companion ? NPCS[q.companion.npc]?.name : null;
    const at = id => LOCATIONS[id]?.name || id;
    if (b.talk && !b.choice && !b.arrive) return `Nói chuyện với ${NPCS[b.talk]?.name || b.talk} tại ${at(b.loc)}`;
    if (b.goto) return `${who && b.join !== false ? `Cùng ${who} đi` : 'Đi'} tới ${at(b.goto)}`;
    if (b.fight?.hunt) return `Diệt ${b.fight.hunt.n} ${b.fight.hunt.name} tại ${at(b.fight.hunt.loc)}`;
    if (b.fight?.boss) return `Đánh bại ${typeof bossName === 'function' ? bossName(b.fight.boss) : b.fight.boss}`;
    if (b.fight?.gather) return `${b.fight.gather.label} tại ${at(b.fight.gather.loc)}`;
    if (b.fight) { const ev = typeof fieldEventOf === 'function' ? fieldEventOf(b.fight) : null; return ev ? `${fieldEventLabel(ev)} tại ${at(ev.loc)}` : 'Giao chiến'; }
    if (b.choice) return `Quyết định: ${b.short || 'đưa ra lựa chọn'}`;
    if (b.arrive) return who && beatCompanionHere(q) ? `Đưa ${who} về ${at(b.arrive)}` : `Trở về ${at(b.arrive)}`;
    return '';
}

/* Người đi cùng nói câu của nhịp khi cùng bước vào vùng của nhịp đó */
function questBeatLead(locId) {
    for (const rt of state.questActive || []) {
        const q = QUEST_INDEX[rt.id], b = beatOf(rt);
        if (b && beatCompanionHere(q) && b.here && beatPlace(b) === locId) return b.here;
    }
    return null;
}

function beatEnter(q, rt, arrived = false) {
    const b = beatOf(rt);
    if (!b || typeof Companion === 'undefined') return;
    const upto = q.beats.slice(0, rt.step + 1);
    const wanted = upto.some(x => x.join) && !upto.some(x => x.cmp === 'leave') && !storyFlagSet(`${q.id}_lost`);
    if (wanted && q.companion && !beatCompanionHere(q)) Companion.join(q.companion.npc, { quest: q.id, stat: q.companion.stat, path: q.companion.path });
    if (!beatCompanionHere(q)) return;
    const cmp = (b.cmpIf || []).find(v => storyFlagSet(v.flag))?.cmp || b.cmp;
    if (cmp === 'leave') { Companion.leave(b.leaveLine || q.companion.bye); return; }
    if (cmp) Companion.setState(cmp);
    else if (Companion.data()?.state === 'wait' || Companion.data()?.state === 'guard') Companion.setState('follow');
    if (b.lead) {
        Companion.say(b.lead, arrived ? true : 'now');
        log(`🗨️ ${NPCS[q.companion.npc]?.name}: ${storyText(b.lead)}`);
    }
}

function beatEnd(q) {
    if (beatCompanionHere(q)) Companion.leave(q.companion.bye);
}

function beatSummary(q, rt) {
    const sums = q.beats.slice(0, rt.step).map(b => b.sum).filter(Boolean);
    return sums.slice(-2).join(' ');
}

function beatJournalHTML(q, rt) {
    const next = q.beats[rt.step + 1];
    const sum = beatSummary(q, rt) || q.premise || '';
    const d = beatCompanionHere(q);
    const st = d ? { follow: 'đi theo', wait: 'đang đợi', guard: 'giữ chỗ', flee: 'đang lùi', fallen: 'trọng thương, cần đỡ dậy' }[d.state] : null;
    const hp = d && typeof Companion !== 'undefined' && Companion.ent ? Math.round(Companion.ent.hp / Companion.ent.maxHp * 100) : d ? Math.round((d.hp ?? 1) * 100) : null;
    return `${sum ? `<div class="small beat-sum">📖 ${storyText(sum)}</div>` : ''}`
        + `<div class="small beat-next">➜ Tiếp theo: ${next ? beatText(q, next) : 'kết thúc'}</div>`
        + (d ? `<div class="small beat-cmp">👥 ${NPCS[d.npc]?.name}: ${st}${hp != null ? ` · ${hp}% máu` : ''}</div>` : '');
}

if (typeof window !== 'undefined') {
    [...MAIN_QUESTS, ...SIDE_QUESTS].forEach(compileBeatQuest);
    const wrapBeat = (name, make) => { if (typeof window[name] === 'function') window[name] = make(window[name]); };
    wrapBeat('startQuestRuntime', original => q => {
        const rt = original(q);
        if (q.beats) setTimeout(() => beatEnter(q, rt), 0);
        return rt;
    });
    wrapBeat('completeStep', original => rt => {
        const q = QUEST_INDEX[rt.id];
        const done = beatOf(rt);
        original(rt);
        if (!q?.beats) return;
        const live = state.questActive.includes(rt);
        if (done && (done.goto || done.arrive) && beatCompanionHere(q)) Companion.say(done.here || done.bark || cmpLine(q.companion.npc, 'arrive'), 'now');
        if (!live) beatEnd(q);
        else beatEnter(q, rt, !!(done && (done.goto || done.arrive) && beatCompanionHere(q)));
    });
    wrapBeat('questStepText', original => rt => {
        const q = QUEST_INDEX[rt.id], b = beatOf(rt);
        if (!b) return original(rt);
        const text = b.fight || b.talk && !b.arrive ? original(rt) : beatText(q, b);
        return `Bước ${rt.step + 1}/${q.beats.length} · ${text}${b.why ? ` — ${storyText(b.why)}` : ''}`;
    });
    wrapBeat('renderQuestPanel', original => () => {
        original();
        const el = typeof $ === 'function' ? $('questPanel') : null;
        if (!el) return;
        state.questActive.forEach(rt => {
            const q = QUEST_INDEX[rt.id];
            if (!q?.beats || !beatOf(rt)) return;
            const card = el.querySelector(`[data-quest="${rt.id}"]`);
            const line = card?.querySelector('b + .small');
            if (line) line.insertAdjacentHTML('afterend', beatJournalHTML(q, rt));
        });
    });
    Object.assign(window, { compileBeatQuest, questBeatLead, beatText });
}
