/* ===========================================================
   LỰA CHỌN TRONG CỐT TRUYỆN, DANH VỌNG THẾ LỰC, TUYẾN TRUYỆN
   - Bước choice: { talk?, loc?, choice: { prompt, options: [{ text, flag, next?, rep?, reward?, say? }] } }
   - Nhiệm vụ: needsFlag (đủ cả), anyFlag (có một), blockFlag (không cái nào), needsRep { phe: điểm },
     flagIntro [{ flag, intro }], rep { phe: điểm } khi xong; bước có sayIf [{ flag, say }].
   - Cờ "done:<id>" là nhiệm vụ đã xong.
   Bọc các hàm của world.js, gọi lại hàm gốc.
=========================================================== */
const STORY_FACTIONS = {
    thanh_van: { name: 'Thanh Vân Tông', icon: '⛰️' },
    tan_tu: { name: 'Tán tu và Hắc Thị', icon: '🎲' },
    ma_tu: { name: 'Ma tu', icon: '🩸' },
    thien_dinh: { name: 'Thiên Đình', icon: '☁️' },
    tan_tien: { name: 'Tán Tiên Minh', icon: '🌙' },
    yeu_toc: { name: 'Yêu tộc', icon: '🐾' },
    am_ty: { name: 'Âm Ty', icon: '🕯️' },
    huyen_mon: { name: 'Huyền Môn Tam Giáo', icon: '☯️' },
    ngoai_vuc: { name: 'Khách Ngoại Vực', icon: '🌌' }
};

const REP_TIERS = [[60, 'Tôn kính'], [30, 'Thân thiết'], [10, 'Có thiện cảm'], [-9, 'Trung lập'], [-29, 'Lạnh nhạt'], [-Infinity, 'Thù địch']];

function repTierName(value) {
    return REP_TIERS.find(([min]) => value >= min)[1];
}

function storyFlagSet(name) {
    if (typeof state === 'undefined' || !state) return false;
    if (name.startsWith('done:')) return (state.questDone || []).includes(name.slice(5));
    return !!state.flags?.[name];
}

function storyFlagList(value) {
    return value == null ? [] : Array.isArray(value) ? value : [value];
}

function storyGateOpen(q) {
    if (!storyFlagList(q.needsFlag).every(storyFlagSet)) return false;
    const any = storyFlagList(q.anyFlag);
    if (any.length && !any.some(storyFlagSet)) return false;
    if (storyFlagList(q.blockFlag).some(storyFlagSet)) return false;
    return Object.entries(q.needsRep || {}).every(([faction, min]) => (state.rep?.[faction] || 0) >= min);
}

function changeRep(changes, source) {
    state.rep = state.rep || {};
    Object.entries(changes || {}).forEach(([faction, delta]) => {
        if (!STORY_FACTIONS[faction] || !delta) return;
        state.rep[faction] = (state.rep[faction] || 0) + delta;
        if (typeof log === 'function') log(`${STORY_FACTIONS[faction].icon} ${STORY_FACTIONS[faction].name} ${delta > 0 ? '+' : ''}${delta} danh vọng${source ? ` (${source})` : ''}.`);
    });
}

function grantChoiceReward(r, source) {
    if (!r) return;
    if (r.hours) log(`✨ Tu vi +${formatNumber(gainCultivationHours(r.hours))}`);
    if (r.goldRefs) {
        const gold = goldRef(state.realmIndex) * r.goldRefs;
        state.gold += gold;
        log(`💰 +${formatNumber(gold)} linh thạch`);
    }
    if (r.gear) addItemToInventory(makeGearItem(state.realmIndex, r.gear[0], r.gear[1]));
    if (r.lb) grantLinhBaoDrop({ source, gradeBonus: 0 });
    if (r.tam && typeof actionGrantTamPhap === 'function') actionGrantTamPhap(r.tam, { source, rarity: r.tamRarity != null ? r.tamRarity : 2 });
    if (r.statBless) {
        state.power = Math.floor(state.power * (1 + r.statBless));
        state.defense = Math.floor(state.defense * (1 + r.statBless));
        state.maxHp = Math.floor(state.maxHp * (1 + r.statBless));
        log(`🌟 Đạo cơ thăng hoa: chỉ số bản thể +${Math.round(r.statBless * 100)}%.`);
    }
}

function choiceRewardText(r) {
    if (!r) return '';
    const parts = [];
    if (r.hours) parts.push('tu vi');
    if (r.goldRefs) parts.push('linh thạch');
    if (r.gear) parts.push('trang bị');
    if (r.lb) parts.push('linh bảo');
    if (r.tam) parts.push('tâm pháp');
    if (r.statBless) parts.push('đạo cơ');
    return parts.length ? `<small class="choice-gift">🎁 ${parts.join(', ')}</small>` : '';
}

/* Nhánh chọn: phần đầu dùng chung tới bước chọn, phần then là đường riêng */
function expandChoiceBranches(q) {
    const at = (q.steps || []).findIndex(step => step.choice);
    Object.values(q.branches || {}).forEach(branch => {
        if (!branch.then) return;
        branch.when = { choice: true };
        branch.steps = [...q.steps.slice(0, at + 1), ...branch.then];
        delete branch.then;
    });
}

function storyChoiceStep(id) {
    const rt = state.questActive.find(x => x.id === id);
    const step = rt && questStep(rt);
    return step?.choice ? { rt, step } : null;
}

function openStoryChoice(id) {
    const found = storyChoiceStep(id);
    if (!found) return;
    const { step } = found;
    const speaker = step.talk && NPCS[step.talk] ? `<b>${NPCS[step.talk].name}</b>: ` : '';
    const buttons = step.choice.options.map((opt, i) => ({ text: `${storyText(opt.text)}${choiceRewardText(opt.reward)}`, value: String(i), variant: 'primary' }));
    buttons.push({ text: 'Để ta nghĩ thêm', value: 'later' });
    showDialog({ message: `${speaker}${storyText(step.choice.prompt)}`, buttons }).then(value => {
        if (value == null || value === 'later') return;
        applyStoryChoice(id, Number(value));
    });
}

function applyStoryChoice(id, index) {
    const found = storyChoiceStep(id);
    const opt = found?.step.choice.options[index];
    if (!opt) return;
    const { rt } = found;
    const q = QUEST_INDEX[id];
    state.flags = state.flags || {};
    storyFlagList(opt.flag).forEach(flag => { state.flags[flag] = true; });
    state.storyChoices = { ...state.storyChoices, [id]: storyText(opt.text) };
    log(`⚖️ ${q.title}: ${storyText(opt.text)}`);
    changeRep(opt.rep, q.title);
    grantChoiceReward(opt.reward, q.title);
    opt.run?.();
    if (opt.next && q.branches?.[opt.next]) rt.b = opt.next;
    if (opt.say) playDialogue(opt.say);
    completeStep(rt);
}

function wrapStoryGlobal(name, make) {
    if (typeof window === 'undefined' || typeof window[name] !== 'function') return;
    const original = window[name];
    window[name] = make(original);
}

wrapStoryGlobal('branchMatches', original => when => (when?.choice ? false : original(when)));

wrapStoryGlobal('questOpen', original => q => original(q) && storyGateOpen(q));

wrapStoryGlobal('questIntro', original => (q, key) => {
    const variant = (q.flagIntro || []).find(v => storyFlagSet(v.flag));
    return variant ? variant.intro : original(q, key);
});

wrapStoryGlobal('questStep', original => rt => {
    const step = original(rt);
    const variant = step?.sayIf?.find(v => storyFlagSet(v.flag));
    return variant ? { ...step, say: variant.say } : step;
});

wrapStoryGlobal('reportToNpc', original => id => {
    if (!storyChoiceStep(id)) return original(id);
    closeNpcTalk();
    openStoryChoice(id);
});

wrapStoryGlobal('questAction', original => id => {
    const found = storyChoiceStep(id);
    if (!found || found.step.talk) return original(id);
    if (found.step.loc && found.step.loc !== state.location) return travelTo(found.step.loc);
    openStoryChoice(id);
});

wrapStoryGlobal('questStepText', original => rt => {
    const step = questStep(rt);
    if (!step?.choice) return original(rt);
    if (step.talk) return `${original(rt)} · cần quyết định`;
    return `Quyết định: ${storyText(step.choice.prompt)}${step.loc ? ` (tại ${LOCATIONS[step.loc].name})` : ''}`;
});

wrapStoryGlobal('questActionLabel', original => rt => {
    const step = questStep(rt);
    if (!step?.choice || step.talk) return original(rt);
    return step.loc && step.loc !== state.location ? 'Đi ngay' : 'Quyết định';
});

wrapStoryGlobal('grantQuestReward', original => q => {
    original(q);
    if (q.rep) changeRep(q.rep, q.title);
});

/* Nhân vật của tuyến truyện ở nhà mình; nơi khác chỉ hiện khi có việc. Chết hay bỏ đi thì vắng */
wrapStoryGlobal('npcGone', original => (key, locId = null) => {
    const meta = typeof ARC_NPCS !== 'undefined' ? ARC_NPCS[key] : null;
    if (!meta) return original(key, locId);
    const needed = npcNeededHere(key, locId) || (!!locId && npcOffers(key).some(q => q.loc === locId));
    if (storyFlagList(meta.goneFlag).some(storyFlagSet)) return !needed;
    if (locId && locId !== meta.home) return !needed;
    return false;
});

/* Nhân vật đi theo người chơi qua nhiều Giới: cảnh giới hiện theo nơi gặp */
wrapStoryGlobal('npcRealmRemarkHTML', original => key => {
    const meta = typeof ARC_NPCS !== 'undefined' ? ARC_NPCS[key] : null;
    const loc = LOCATIONS[state.location];
    if (meta?.follows && loc && NPCS[key]) {
        NPCS[key].daoRealm = capTheo(key, Math.max(meta.realm, loc.minR));
        NPCS[key].look.ringRealm = NPCS[key].daoRealm;
    }
    return original(key);
});

/* ---------- Tuyến truyện và danh vọng trong bảng nhiệm vụ ---------- */
function arcProgress(arc) {
    const done = arc.quests.filter(id => state.questDone.includes(id)).length;
    const active = arc.quests.find(id => state.questActive.some(rt => rt.id === id));
    const open = arc.quests.find(id => QUEST_INDEX[id] && !state.questDone.includes(id) && questOpen(QUEST_INDEX[id]));
    const closed = arc.quests.filter(id => QUEST_INDEX[id] && !state.questDone.includes(id) && !storyGateOpen(QUEST_INDEX[id]) && storyFlagList(QUEST_INDEX[id].blockFlag).some(storyFlagSet)).length;
    return { done, active, open, closed, total: arc.quests.length };
}

/* Đã biết tới đâu: mỗi câu mở ra sau một nhiệm vụ; câu nghe đồn về sau rõ là sai thì gạch đi */
function arcKnownHTML(arc) {
    const done = id => state.questDone.includes(id), rows = (arc.biet || []).filter(b => done(b.sau));
    if (!rows.length) return '';
    return `<details class="arc-known" open><summary class="small">Đã biết ${rows.length}/${arc.biet.length}</summary>${rows.map(b => `<div class="small">${b.sai && done(b.sai) ? `<s>${b.noi}</s>` : b.noi}</div>`).join('')}</details>`;
}

function arcLineHTML(arc) {
    const p = arcProgress(arc);
    const current = p.active || p.open;
    const q = current && QUEST_INDEX[current];
    const where = q ? `${p.active ? '▶' : '❓'} ${q.title} · ${NPCS[questGiver(q)].name}, ${LOCATIONS[q.loc].name}` : p.done + p.closed >= p.total ? '✔ Đã khép lại' : '… chờ thời cơ';
    const picks = arc.quests.map(id => state.storyChoices?.[id]).filter(Boolean);
    const links = (arc.links || []).map(id => STORY_ARCS.find(a => a.id === id)).filter(Boolean).map(a => a.title);
    const head = [arc.world, arc.tone].filter(Boolean).join(' · ');
    return `<div class="quest-card story-arc">${head ? `<div class="small">${head}</div>` : ''}<b>${arc.title}</b> <span class="small">${p.done}/${p.total}${p.closed ? ` · ${p.closed} lối đã khép` : ''}</span>
        ${arc.desc ? `<div class="small"><i>${arc.desc}</i></div>` : ''}
        <div class="small">${where}</div>
        ${arcKnownHTML(arc)}
        ${picks.length ? `<div class="small">⚖️ ${picks.join(' → ')}</div>` : ''}
        ${links.length ? `<div class="small">🔗 Nối với: ${links.join(', ')}</div>` : ''}</div>`;
}

function storyArcsHTML() {
    if (typeof STORY_ARCS === 'undefined') return '';
    const known = STORY_ARCS.filter(arc => arc.quests.some(id => state.questDone.includes(id) || state.questActive.some(rt => rt.id === id) || (QUEST_INDEX[id] && questOpen(QUEST_INDEX[id]))));
    const hidden = STORY_ARCS.length - known.length;
    if (!known.length) return '';
    return `<details class="story-arcs"><summary><b>📚 Tuyến truyện</b> <span class="small">${known.length}/${STORY_ARCS.length}</span></summary>
        ${known.map(arcLineHTML).join('')}
        ${hidden ? `<div class="small">… còn ${hidden} tuyến chưa gặp.</div>` : ''}</details>`;
}

function repListHTML() {
    const entries = Object.entries(state.rep || {}).filter(([faction, value]) => STORY_FACTIONS[faction] && value);
    if (!entries.length) return '';
    return `<details class="story-rep"><summary><b>🏳️ Danh vọng thế lực</b></summary>
        ${entries.map(([faction, value]) => `<div class="small">${STORY_FACTIONS[faction].icon} ${STORY_FACTIONS[faction].name}: ${value > 0 ? '+' : ''}${value} · ${repTierName(value)}</div>`).join('')}</details>`;
}

const storyPanelOpen = {};

wrapStoryGlobal('renderQuestPanel', original => (...args) => {
    original(...args);
    const el = document.getElementById('questPanel');
    if (!el) return;
    el.insertAdjacentHTML('beforeend', repListHTML() + storyArcsHTML());
    el.querySelectorAll('details.story-arcs, details.story-rep').forEach(d => {
        const key = d.classList.contains('story-arcs') ? 'arcs' : 'rep';
        d.open = !!storyPanelOpen[key];
        d.addEventListener('toggle', () => { storyPanelOpen[key] = d.open; });
    });
});
