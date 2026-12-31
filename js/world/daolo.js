/* ===========================================================
   ĐẠO LỘ — hướng phát triển chọn lúc tạo nhân vật, quyết định cốt truyện và cách tăng tu vi.
   state.way      : 'mon' | 'an' | 'sat' | 'tan' | 'khai'
   state.wayAt    : đại cảnh giới lúc chọn
   state.wayPicked: đã tự tay chọn (save cũ chưa có thì được hỏi đúng một lần)
   state.wayUse   : phần tu vi riêng đã dùng trong tiểu kỳ này { key, used }
   state.wayData  : { an, mon, sat, tan, khai } — dữ liệu riêng từng đường
   Cốt truyện: WAY_STORY (daolo_story*.js) thay phần kể của nhiệm vụ chính, giữ nguyên id, mốc mở khóa, boss và thưởng.
   Nạp cuối, sau questchain.js. Thiết kế: docs/plan-dao-lo.md.
=========================================================== */
const WAYS = {
    mon: {
        name: 'Tông Môn Chính Lộ', short: 'Tông môn', live: 'Làm đệ tử Thanh Vân, có sư tỷ, có đồng môn, có lệnh phải nhận.',
        gain: 'Việc sư môn đổi công trạng, công trạng đổi buổi giảng đường.', cost: 'Bị sai phái, bị so bì, phải làm việc mới được nghe giảng.'
    },
    an: {
        name: 'Bế Quan Ẩn Tu', short: 'Ẩn tu', live: 'Trông núi sau Thanh Vân rồi đóng cửa. Việc ngoài đời tự tìm tới, đệ tử đi thay.',
        gain: 'Ngồi càng lâu càng nhanh, tới +60%. Đấu bóng trong thần thức, nghe thư từ.', cost: 'Rời núi là mất một nửa tích lũy. Ít linh thạch, ít người biết tên.'
    },
    sat: {
        name: 'Sát Đạo', short: 'Sát đạo', live: 'Không môn phái, sống bằng bảng treo thưởng. Lấy chiến dưỡng chiến.',
        gain: 'Kẻ bị hạ để lại sát khí, luyện hóa sát khí thành tu vi.', cost: 'Sát khí cao thì chính đạo truy sát, độ kiếp nặng hơn.'
    },
    tan: {
        name: 'Tán Tu Lãng Khách', short: 'Tán tu', live: 'Đi khắp nơi với một con lừa và một tấm bản đồ chưa vẽ xong.',
        gain: 'Đặt chân tới vùng mới, ngồi linh mạch lạ, lần theo tin đồn.', cost: 'Không ai chống lưng, giá mua bán lên xuống mỗi ngày.'
    },
    khai: {
        name: 'Khai Tông Lập Phái', short: 'Khai tông', live: 'Dựng sơn môn riêng trên một trấn hoang, nhận đồ đệ, lo cơm gạo.',
        gain: 'Giảng đạo cho đồ đệ. Đệ tử đông, khí vận cao thì cảm ngộ nhiều.', cost: 'Tốn linh thạch, sơn môn bị kẻ khác tới đánh.'
    }
};

/* ---------- Cân bằng: phần tu vi riêng tính theo nhu cầu của tiểu kỳ đang ở ---------- */
const WAY_CAP = { mon: 0.33, an: 0.08, sat: 0.33, tan: 0.33, khai: 0.33 };
/* Bậc tích lũy bế quan: [phần thời gian của đại cảnh giới đã ngồi liền, cộng thêm] */
const WAY_SIT = [[0, 0], [0.03, 0.12], [0.07, 0.24], [0.13, 0.36], [0.22, 0.48], [0.34, 0.6]];
const WAY_SIT_KEEP = 0.5;
const WAY_SIT_CHUNKS = 40;
/* Mỗi việc: [phần của tiểu kỳ, sàn tính bằng giây tu luyện] */
const WAY_GAIN = {
    lecture: [0.085, 240], kill: [0.0022, 40], place: [0.06, 240], vein: [0.05, 200], explore: [0.012, 60], rumor: [0.08, 300],
    preach: [0.055, 120], raid: [0.05, 200], shadow: [0.02, 60], teach: [0.01, 30], karma: [0.02, 60]
};
const WAY_KILL_WORTH = { 'Thường': 1, 'Tinh anh': 3, 'Thống lĩnh': 8, 'Boss': 20 };
const WAY_PREACH_REST = 0.05;
const WAY_PREACH_MAX = 5;
const WAY_WATCH = [0.012, 30];
const WAY_DANH_NEED = 10;
const WAY_SAT_HUNTED = 60;

const WAY_HOMES = { pham: 'thanh_van', tien: 'van_tien', am: 'van_tien', thanh: 'thanh_thi', thien: 'vo_cuong', hondon: 'dao_gia_am', hongmong: 'co_thu', chungnguyen: 'truong_ha', huvo: 'hu_vo_cung' };

function wayId() { return typeof state !== 'undefined' && WAYS[state?.way] ? state.way : 'mon'; }
function wayIs(...ids) { return ids.includes(wayId()); }
/* Hai đường ở trong Thanh Vân; ba đường còn lại là người ngoài */
function wayInSect(way = wayId()) { return way === 'mon' || way === 'an'; }

function wayData(way = wayId()) {
    const all = state.wayData ||= {};
    const fresh = {
        mon: () => ({ merit: 0, tasks: [], spar: '' }),
        an: () => ({ sit: 0, homes: {}, away: false, shadow: {}, letters: [], unread: 0, karma: null, karmaAt: 0, errands: [], danh: 0, teach: 0 }),
        sat: () => ({ bank: 0, khi: 0, hunt: 0 }),
        tan: () => ({ realm: -1, seen: [], veins: [], rumor: null, sit: 0 }),
        khai: () => ({ khi: 20, charge: 1, rest: 0, errands: [], raid: null, raidIn: 0 })
    }[way];
    return all[way] ||= fresh();
}

function wayStageSeconds(realm = state.realmIndex || 0, stage = state.realmStage || 0) {
    return Math.max(1, getNeed(realm, stage) / Math.max(1e-9, cultivationRate(realm, state.root, 1) * raceOf().xp));
}

function wayUse() {
    const key = `${state.realmIndex || 0}-${state.realmStage || 0}`;
    if (state.wayUse?.key !== key) state.wayUse = { key, used: 0 };
    return state.wayUse;
}

function wayBudget() { return Math.max(0, WAY_CAP[wayId()] * wayStageSeconds() - wayUse().used); }
function wayWorth(kind, mult = 1) { const [share, floor] = WAY_GAIN[kind]; return Math.max(share * wayStageSeconds(), floor) * mult; }

/* Trả số giây thật sự được cộng; hết phần của tiểu kỳ thì 0 */
function wayGain(seconds, why) {
    const s = Math.min(seconds, wayBudget());
    if (s < 1) { if (why) showToast('Tiểu kỳ này đã hấp thu đủ phần cảm ngộ. Bế quan lên tầng kế rồi hãy tiếp tục.', 'warn'); return 0; }
    wayUse().used += s;
    const xp = gainCultivationSeconds(s);
    if (why) log(`${why}: tu vi +${formatNumber(xp)}.`);
    return s;
}

/* Có nhiệm vụ đang chờ đúng việc này: khi đó trần cảm ngộ hay "đã làm rồi" không được chặn, kẻo cốt truyện đứng lại */
function wayWanted(task) {
    return (state.questActive || []).some(rt => QUEST_INDEX[rt.id] && !QUEST_INDEX[rt.id].guide && questStep(rt)?.task === task);
}

function wayGainOrFull(seconds, why) {
    const s = wayGain(seconds, wayBudget() < 1 ? '' : why);
    if (!s) log(`${why}: tiểu kỳ này đã đủ cảm ngộ, tu vi không tăng thêm.`);
    return s;
}

function wayBudgetText() {
    const cap = WAY_CAP[wayId()] * wayStageSeconds();
    return `Cảm ngộ riêng của tiểu kỳ này: đã nhận ${Math.min(100, Math.round(wayUse().used / cap * 100))}%.`;
}

/* ---------- Ẩn tu: tích lũy bế quan ---------- */
function wayHome(world = worldTierOfRealm(state.realmIndex || 0).id) {
    const own = wayData('an').homes[world];
    if (own && LOCATIONS[own]) return own;
    return world === 'pham' ? WAY_HOMES.pham : null;
}

function waySitTier(sit = wayData('an').sit) { return WAY_SIT.reduce((best, [at], i) => (sit >= at ? i : best), 0); }
function waySitBonus() { return wayIs('an') && state.location === wayHome() ? WAY_SIT[waySitTier()][1] : 0; }

/* Linh mạch và tích lũy bế quan cộng với nhau, không nhân chồng (world.js gọi thay cho linhMachMult) */
function wayVeinMult() { return linhMachMult() + (state.autoTrain ? waySitBonus() : 0); }

function wayLeaveHome() {
    const d = wayData('an');
    if (d.away || !wayHome() || state.location === wayHome()) return;
    d.away = true;
    if (d.sit > WAY_SIT[1][0]) log(`Ngươi rời ${LOCATIONS[wayHome()]?.name || 'động phủ'}. Tích lũy bế quan tan một nửa.`);
    d.sit *= WAY_SIT_KEEP;
}

function waySettle() {
    const loc = currentLocation();
    if (!dongPhuFits(loc)) { showToast(`${loc.name} không có linh mạch để khai mở động phủ.`, 'warn'); return; }
    const d = wayData('an');
    /* Dùng chung động phủ với mọi người (dongphu.js): khai mở trên linh mạch, dời thì tốn linh thạch */
    if (!dongPhuAt()) openHere('vein');
    if (!dongPhuAt()) return;
    const modal = document.getElementById('dongPhuModal');
    if (modal) modal.style.display = 'none';
    d.homes[loc.world] = loc.id;
    d.away = false;
    d.sit = Math.min(d.sit, WAY_SIT[1][0]);
    log('Từ đây ngồi yên một chỗ thì tu vi tăng nhanh dần.');
    applyWayStory();
    wayDone('way_home');
    openWay();
    renderAll();
}

/* ---------- Ẩn tu: đệ tử đi thay, đạo danh ---------- */
function wayHelpers() {
    const done = id => (state.questDone || []).includes(id);
    if (!wayIs('an')) return [];
    if ((state.realmIndex || 0) < 9) return [done('mc1_0') && 'an_hac', done('mc1_0') && 'an_dong', done('m05') && 'an_que'].filter(Boolean);
    return done('dl_an_9') || (state.realmIndex || 0) >= 10 ? ['an_dong', 'an_que', 'an_hac'] : [];
}

function wayFreeHelpers() { const busy = wayData('an').errands.map(e => e.who); return wayHelpers().filter(k => !busy.includes(k)); }

function wayErrandSeconds(step) {
    const realm = realmRealSeconds(state.realmIndex || 0);
    const raw = step.hunt ? step.hunt.n * 15 : step.gather ? hastedSeconds(gatherSeconds(step)) : typeof fieldEventOf === 'function' && fieldEventOf(step) ? 150 : 40;
    return Math.min(Math.max(20, raw), realm * 0.06);
}

function wayDanh(n) { if (wayIs('an')) wayData('an').danh = Math.min(WAY_DANH_NEED, (wayData('an').danh || 0) + n); }

function waySend(id, who) {
    const rt = state.questActive.find(x => x.id === id), step = rt && questStep(rt);
    if (!step || !wayFreeHelpers().includes(who)) return;
    const d = wayData('an');
    if (d.errands.some(e => e.id === id)) { showToast('Đã có người đi việc này.', 'warn'); return; }
    d.errands.push({ id, step: rt.step, who, left: wayErrandSeconds(step), loc: stepLocations(step)[0] });
    log(`${NPCS[who].name} cầm ngọc giản xuống núi, tới ${LOCATIONS[stepLocations(step)[0]].name}.`);
    showToast(`${NPCS[who].name} đã xuống núi`, 'info');
    renderAll();
}

function wayErrandsTick(sec) {
    const d = wayData('an');
    if (!d.errands.length) return;
    d.errands.forEach(e => { e.left -= sec; });
    d.errands.filter(e => e.left <= 0).forEach(e => {
        const rt = state.questActive.find(x => x.id === e.id);
        if (!rt || rt.step !== e.step) return;
        playDialogue([['narr', WAY_ERRAND_LINES[e.who].replace('{loc}', LOCATIONS[e.loc].name)]]);
        wayDanh(2);
        completeStep(rt);
    });
    d.errands = d.errands.filter(e => e.left > 0);
}

const WAY_ERRAND_LINES = {
    an_dong: 'Ngọc giản trong tay ngươi ấm lên. Mạnh Tiểu Đông đã tới {loc}. Thần niệm của ngươi theo ngọc giản mà nhìn, mà nói.',
    an_que: 'Quế Nương tới {loc} rồi mới đốt ngọc giản, đúng giờ như mọi khi. Qua làn khói, ngươi thấy hết chuyện ở đó.',
    an_hac: 'Hạc Câm bay tới {loc}, đặt ngọc giản xuống giữa đám người. Ai cũng giật mình khi ngọc giản nói bằng giọng ngươi.'
};

/* ---------- Ẩn tu: diễn luyện trong thần thức ---------- */
function wayShadows() {
    const d = wayData('an'), out = new Map();
    (state.questDone || []).map(id => QUEST_INDEX[id]).filter(Boolean).forEach(q => questStepsFor(q, null).forEach(step => {
        const b = step.boss && BOSSES[step.boss];
        if (b && !b.huVoPiece && !b.huVoSelf && !b.huVoHolder && !b.scriptedLoss && b.realm <= (state.realmIndex || 0)) out.set(step.boss, b);
    }));
    WAY_HEARD.filter(([q]) => (state.questDone || []).includes(q)).forEach(([, id]) => { if (BOSSES[id]) out.set(id, BOSSES[id]); });
    const all = [...out.keys()].sort((a, b) => BOSSES[b].realm - BOSSES[a].realm), fresh = all.filter(id => !d.shadow[id]);
    return fresh.length || !wayWanted('way_shadow') ? fresh : all;
}

/* Trận không mất gì: thua thì tỉnh dậy, thắng lần đầu mới có cảm ngộ */
function wayMindFoe(id, tag) {
    const b = BOSSES[id], npc = typeof b.npc === 'string' ? NPCS[b.npc] : b.npc;
    const enemy = buildEnemy({
        name: bossName(id), kind: b.kind, look: npc?.look || null, tier: 'Tinh anh', scale: b.scale && b.scale < 1.5 ? b.scale : 1, boardSize: 3,
        realmIndex: Math.min(b.realm, state.realmIndex || 0), realmStage: Math.min(b.stage || 0, state.realmStage || 0), elements: b.elements, path: b.path
    });
    return Object.assign(enemy, { tier: 'Thần thức', bossId: 'way_mind', wayTag: tag, wayFoe: id, scriptedLoss: true, gold: 1e-9, xpMinutes: 1e-3, lootMult: 1e-9 });
}

function waySpar(id, tag = 'shadow') {
    if (state.activity || window._battleActive) { showToast('Đang bận việc khác.', 'warn'); return; }
    wayData('an').seat = state.autoTrain ? (state.veinSeat ? 'vein' : 'meditate') : null;
    closeWay();
    log(`Ngươi nhắm mắt. Trong thần thức, bóng của ${bossName(id)} bước ra.`);
    startEncounter(wayMindFoe(id, tag));
}

/* Trận trong đầu xong thì vẫn đang ngồi như cũ */
function wayResumeSeat() {
    const d = wayData('an'), seat = d.seat;
    d.seat = null;
    if (seat) setTimeout(() => { if (!state.autoTrain && !isBusy() && state.location === wayHome()) toggleMeditate(seat); }, 800);
}

function wayTeach() {
    const d = wayData('an');
    if (!wayHelpers().length) { showToast('Trên núi chưa có ai để giảng.', 'warn'); return; }
    if (d.teach > 0) { showToast('Họ còn đang ngẫm bài trước.', 'warn'); return; }
    if (state.location !== wayHome()) { showToast('Phải về núi mới giảng được.', 'warn'); return; }
    d.teach = Math.max(60, wayStageSeconds() * 0.12);
    wayDanh(1);
    const line = WAY_TEACH_LINES[Math.floor(Math.random() * WAY_TEACH_LINES.length)];
    playDialogue(line);
    if (!wayGain(wayWorth('teach'), '')) log('Giảng xong một buổi. Người nghe hiểu thêm, ngươi thì tầng này đã đủ.');
    else log('Giảng xong một buổi. Nói ra miệng mới biết mình còn vướng chỗ nào.');
    wayDone('way_teach');
    openWay();
}

/* ---------- Ẩn tu: việc tới cửa, thư từ ---------- */
function wayKarmaOpen() {
    const done = Object.keys(state.flags || {});
    const r = state.realmIndex || 0;
    return WAY_KARMA.find(k => r >= k.from && r <= k.to && !done.includes(`nq_${k.id}`) && (!k.need || k.need.some(storyFlagSet)) && !(k.block || []).some(storyFlagSet));
}

function wayKarmaTick(sec) {
    const d = wayData('an');
    if (d.karma || state.location !== wayHome() || !state.autoTrain) return;
    d.karmaAt += sec;
    if (d.karmaAt < Math.max(45, wayStageSeconds() * 0.35)) return;
    const k = wayKarmaOpen();
    if (!k) return;
    d.karmaAt = 0;
    d.karma = k.id;
    log(`Có việc tới cửa: ${k.title}.`);
    showToast(`Có việc tới cửa: ${k.title}`, 'info');
}

async function wayKarmaAnswer() {
    const d = wayData('an'), k = WAY_KARMA.find(x => x.id === d.karma);
    if (!k) return;
    closeWay();
    const text = k.textIf?.find(v => storyFlagSet(v.flag))?.text || k.text;
    const pick = await showDialog({ message: `<b>${k.title}</b><br>${text}`, buttons: [...k.options.map((o, i) => ({ text: o.text, value: String(i), variant: 'primary' })), { text: 'Để họ đợi', value: 'later' }] });
    if (pick == null || pick === 'later') return;
    const o = k.options[Number(pick)];
    d.karma = null;
    state.flags[`nq_${k.id}`] = true;
    storyFlagList(o.flag).forEach(f => { state.flags[f] = true; });
    if (o.rep) changeRep(o.rep, k.title);
    if (o.gold) { const g = goldRef(state.realmIndex) * o.gold; state.gold = Math.max(0, state.gold + g); log(`${g > 0 ? '+' : ''}${formatNumber(g)} linh thạch.`); }
    if (o.say) playDialogue(o.say);
    wayDanh(3);
    wayDone('way_karma');
    if (o.fight) { startEncounter(wayMindFoeFrom(o.fight)); return; }
    wayGain(wayWorth('karma', o.worth ?? 1), k.title);
    renderAll();
}

/* Kẻ tới cửa thật sự thì đánh thật, thưởng như Tinh anh */
function wayMindFoeFrom(f) {
    const enemy = buildEnemy({ name: f.name, kind: f.kind || 'human', path: f.path, look: f.look || null, tier: 'Tinh anh', realmIndex: state.realmIndex || 0, realmStage: state.realmStage || 0 });
    return Object.assign(enemy, { wayTag: f.tag || 'karma' });
}

function wayLetter(id) {
    const l = WAY_LETTERS[id], d = wayData('an');
    if (!l || d.letters.includes(id)) return;
    d.letters.unshift(id);
    d.unread++;
    log(`Ngọc giản của ${l.from} bay tới cổng đá.`);
}

function wayReadLetter(id) {
    const l = WAY_LETTERS[id];
    openWorldModal('wayLetter', `Ngọc giản của ${l.from}`, `<div class="way-letter">${l.text.map(t => `<p>${storyText(t)}</p>`).join('')}</div>`);
}

/* ---------- Tông môn: việc sư môn, giảng đường ---------- */
function wayTaskRoll() {
    const here = realmWorld(), realm = state.realmIndex || 0;
    const pool = Object.values(LOCATIONS).filter(l => l.world === here && (l.enemies || []).length && canEnterLocation(l.id) && l.maxR >= realm - 1);
    const loc = pool[Math.floor(Math.random() * pool.length)];
    const hunt = loc && { type: 'hunt', loc: loc.id, name: loc.enemies[Math.floor(Math.random() * loc.enemies.length)].name, need: 6, done: 0, merit: 16 };
    return [hunt, { type: 'watch', merit: 10 }, { type: 'pay', merit: 8 }].filter(Boolean);
}

function wayTasks() { const d = wayData('mon'); if (!d.tasks.length) d.tasks = wayTaskRoll(); return d.tasks; }

function wayTaskText(t) {
    if (t.type === 'hunt') return `Trừ hại: hạ ${t.need} ${t.name} ở ${LOCATIONS[t.loc].name} (${t.done}/${t.need})`;
    if (t.type === 'watch') return 'Trực sơn môn một canh, không được ngủ gật';
    return `Góp ${formatNumber(goldRef(state.realmIndex || 0) * 3)} linh thạch cho kho tông`;
}

function wayMerit(n, why) {
    const d = wayData('mon');
    d.merit += n;
    log(`${why}: công trạng +${n} (đang có ${d.merit}).`);
}

function wayTaskDone(t) {
    const d = wayData('mon');
    d.tasks = d.tasks.filter(x => x !== t);
    if (!d.tasks.length) d.tasks = wayTaskRoll();
    wayMerit(t.merit, 'Xong việc sư môn');
    wayDone('way_task');
}

function wayTaskGo(i) {
    const t = wayTasks()[i];
    if (!t) return;
    if (t.type === 'hunt') { closeWay(); if (state.location !== t.loc) travelTo(t.loc); else startHunt(); return; }
    if (t.type === 'pay') {
        const cost = goldRef(state.realmIndex || 0) * 3;
        if (state.gold < cost) { showToast('Không đủ linh thạch.', 'warn'); return; }
        state.gold -= cost;
        wayTaskDone(t);
        openWay();
        renderAll();
        return;
    }
    if (!requireFree()) return;
    closeWay();
    startActivity({ type: 'waywatch', label: 'Trực sơn môn', seconds: Math.max(WAY_WATCH[1], wayStageSeconds() * WAY_WATCH[0]) * realmHaste(state.realmIndex || 0) });
}

function wayLecture() {
    const d = wayData('mon'), cost = 30;
    if (d.merit < cost) { showToast(`Cần ${cost} công trạng.`, 'warn'); return; }
    if (wayBudget() < 1 && !wayWanted('way_lecture')) { wayGain(1, 'Giảng đường'); return; }
    d.merit -= cost;
    playDialogue(WAY_LECTURES[Math.floor(Math.random() * WAY_LECTURES.length)]);
    wayGainOrFull(wayWorth('lecture'), 'Nghe một buổi giảng đường');
    wayDone('way_lecture');
    openWay();
    renderAll();
}

/* ---------- Sát đạo ---------- */
function wayKills(units) {
    /* Kẻ kém mình từ hai đại cảnh giới thì chẳng còn mấy sát khí để lấy */
    const worth = units.reduce((sum, u) => sum + (WAY_KILL_WORTH[u.tier] || 1) * ((u.realmIndex ?? 0) < (state.realmIndex || 0) - 1 ? 0.15 : 1), 0);
    if (wayIs('mon')) {
        const t = wayTasks().find(x => x.type === 'hunt' && x.loc === state.location && units.some(u => u.name === x.name));
        if (t) { t.done += units.filter(u => u.name === t.name).length; if (t.done >= t.need) wayTaskDone(t); }
    }
    if (!wayIs('sat')) return;
    const d = wayData('sat');
    d.bank = Math.min(d.bank + wayWorth('kill', worth), wayStageSeconds() * WAY_CAP.sat);
    d.khi = Math.min(100, d.khi + Math.min(12, worth * 1.5));
    wayDone('way_kill', units.length);
}

function wayRefine() {
    const d = wayData('sat');
    if (d.bank < 1) { showToast('Chưa có sát khí để luyện.', 'warn'); return; }
    /* Đủ cảm ngộ rồi vẫn luyện được: không thêm tu vi nhưng sát khí nguội đi, nhiệm vụ vẫn tính */
    wayGainOrFull(d.bank, 'Luyện hóa sát khí');
    d.bank = 0;
    d.khi = Math.max(0, d.khi - 45);
    wayDone('way_refine');
    openWay();
    renderAll();
}

function waySatTick(sec) {
    const d = wayData('sat');
    d.khi = Math.max(0, d.khi - sec / 40);
    if (d.khi < WAY_SAT_HUNTED || isBusy() || state.autoTrain || state.dead || wayDialogOpen()) return;
    d.hunt += sec;
    if (d.hunt < 90) return;
    d.hunt = 0;
    log('Có người lần theo mùi sát khí của ngươi. Không phải tới để nói chuyện.');
    startEncounter(wayMindFoeFrom({ name: WAY_HUNTERS[Math.floor(Math.random() * WAY_HUNTERS.length)], path: 'kiem', tag: 'hunter' }));
}

/* ---------- Tán tu ---------- */
function wayTanData() {
    const d = wayData('tan'), realm = state.realmIndex || 0;
    if (d.realm !== realm) Object.assign(d, { realm, seen: [], veins: [], sit: 0 });
    /* Đã sang Giới khác thì tin cũ coi như bỏ, để còn mua được tin mới */
    if (d.rumor && LOCATIONS[d.rumor.loc]?.world !== currentLocation().world) d.rumor = null;
    return d;
}

function wayTanArrive() {
    const d = wayTanData(), id = state.location;
    if (d.rumor?.loc === id) { wayRumorFound(d); return; }
    if (d.seen.includes(id)) { wayDone('way_place'); return; }
    d.seen.push(id);
    const line = WAY_ROAD_LINES[(hashText(id) + (state.realmIndex || 0)) % WAY_ROAD_LINES.length];
    if (wayGain(wayWorth('place'), '')) log(`${line} Đặt chân tới ${LOCATIONS[id].name} ở cảnh giới này, ngươi có thêm một phần cảm ngộ.`);
    wayDone('way_place');
}

function wayRumorPrice() { return goldRef(state.realmIndex || 0) * 6 * wayMarket(); }

function wayRumorBuy() {
    const d = wayTanData(), cost = wayRumorPrice();
    if (d.rumor) { showToast('Tin cũ còn chưa lần tới nơi.', 'warn'); return; }
    if (state.gold < cost) { showToast('Không đủ linh thạch.', 'warn'); return; }
    const pool = Object.values(LOCATIONS).filter(l => l.world === currentLocation().world && l.id !== state.location && canEnterLocation(l.id) && !l.seatOnly);
    if (!pool.length) { showToast('Hôm nay chợ không có tin nào.', 'warn'); return; }
    state.gold -= cost;
    const loc = pool[Math.floor(Math.random() * pool.length)];
    d.rumor = { loc: loc.id, trap: Math.random() < luckDown(0.4), i: Math.floor(Math.random() * WAY_RUMORS.length) };
    log(`Tin mua được: ${WAY_RUMORS[d.rumor.i].text.replace('{loc}', loc.name)}`);
    wayDone('way_rumor');
    openWay();
    renderAll();
}

function wayRumorFound(d) {
    const { trap, i } = d.rumor;
    d.rumor = null;
    if (trap) {
        playDialogue([['narr', WAY_RUMORS[i].trap]]);
        setTimeout(() => { if (!isBusy()) startEncounter(wayMindFoeFrom({ name: 'Kẻ Bán Tin Giả', path: 'doc', tag: 'rumor' })); }, 900);
        return;
    }
    playDialogue([['narr', WAY_RUMORS[i].good]]);
    wayRumorPay();
}

function wayRumorPay() {
    const gold = goldRef(state.realmIndex || 0) * 12;
    state.gold += gold;
    log(`Di tích để lại ${formatNumber(gold)} linh thạch.`);
    wayGain(wayWorth('rumor'), 'Cảm ngộ ở di tích');
}

/* Khách qua đường không khai động phủ: xin ngồi nhờ bên linh mạch một lát cho biết vị rồi đi tiếp */
function wayVeinTaste() {
    const d = wayTanData();
    if (!linhMachOf(state.location)) return;
    d.sit = 0;
    if (d.veins.includes(state.location)) { wayDone('way_vein'); return; }
    d.veins.push(state.location);
    if (wayGain(wayWorth('vein'), '')) log(`Khí mạch ở ${currentLocation().name} có vị riêng. Ngươi ghi vào sổ tay.`);
    wayDone('way_vein');
}

function wayVeinRest() {
    if (!requireFree()) return;
    closeWay();
    startActivity({ type: 'wayvein', label: 'Ngồi nhờ bên linh mạch', seconds: 20 * realmHaste(state.realmIndex || 0) });
}

/* Giá theo ngày: 0,85 tới 1,2 */
function wayMarket() { return 0.85 + (hashText(`cho:${Math.floor(Date.now() / 86400000)}:${currentLocation().id}`) % 36) / 100; }

/* ---------- Khai tông ---------- */
function wayDisciples() {
    const story = ['mc1_1', 'mc2_1', 'mc4_1', 'mc6_1'].filter(id => (state.questDone || []).includes(id)).length;
    return story + (state.ownSect?.disciples || 0) + (state.ownSect?.members.length || 0);
}

function wayPreach() {
    const d = wayData('khai');
    if (!state.ownSect) { showToast('Chưa có sơn môn để giảng.', 'warn'); return; }
    if (d.charge < 1) { showToast('Đồ đệ còn đang ngẫm bài trước.', 'warn'); return; }
    if (wayBudget() < 1 && !wayWanted('way_preach')) { wayGain(1, 'Giảng đạo'); return; }
    d.charge--;
    playDialogue(WAY_PREACH[Math.floor(Math.random() * WAY_PREACH.length)]);
    const mult = 1 + Math.min(1, wayDisciples() / 14) + d.khi / 100;
    wayGainOrFull(wayWorth('preach', mult), 'Giảng đạo ở sơn môn');
    wayDone('way_preach');
    openWay();
    renderAll();
}

function wayKhaiErrand() {
    const d = wayData('khai');
    if (!wayDisciples()) { showToast('Chưa có đồ đệ nào để sai.', 'warn'); return; }
    if (d.errands.length) { showToast('Đồ đệ xuống núi chưa về.', 'warn'); return; }
    d.errands.push({ left: Math.max(60, wayStageSeconds() * 0.12) });
    log('Đồ đệ xuống núi: đứa đổi thuốc, đứa dạy trẻ con trong làng đánh vần.');
    openWay();
    renderAll();
}

function wayKhaiTick(sec) {
    const d = wayData('khai');
    if (!state.ownSect) return;
    if (d.charge < WAY_PREACH_MAX) {
        d.rest += sec;
        const need = Math.max(60, wayStageSeconds() * WAY_PREACH_REST);
        while (d.rest >= need && d.charge < WAY_PREACH_MAX) { d.rest -= need; d.charge++; }
    } else d.rest = 0;
    d.errands.forEach(e => { e.left -= sec; });
    if (d.errands.some(e => e.left <= 0)) {
        d.errands = [];
        d.khi = Math.min(100, d.khi + 8);
        const gold = goldRef(state.realmIndex || 0) * (3 + Math.min(12, wayDisciples()));
        state.gold += gold;
        log(`Đồ đệ về núi: +${formatNumber(gold)} linh thạch, khí vận sơn môn ${Math.round(d.khi)}.`);
    }
    if (d.raid) {
        d.raid.left -= sec;
        if (d.raid.left <= 0) {
            d.raid = null;
            d.khi = Math.max(0, d.khi - 20);
            state.ownSect.gold *= 0.7;
            log('Không ai ra giữ cổng. Kẻ cướp vét ngân khố rồi đi, khí vận sơn môn giảm.');
        }
        return;
    }
    if (d.khi < 30) return;
    d.raidIn += sec;
    if (d.raidIn < Math.max(600, wayStageSeconds() * 0.4)) return;
    d.raidIn = 0;
    d.raid = { i: Math.floor(Math.random() * WAY_RAIDERS.length), left: Math.max(600, wayStageSeconds() * 0.4) };
    log(`${WAY_RAIDERS[d.raid.i]} kéo tới cổng ${state.ownSect.name}. Mở bảng Đạo lộ để ra giữ cổng.`);
    showToast('Sơn môn bị vây', 'warn');
}

function wayRaidFight() {
    const d = wayData('khai');
    if (!d.raid || !requireFree()) return;
    closeWay();
    startEncounter(wayMindFoeFrom({ name: WAY_RAIDERS[d.raid.i], path: 'ma', tag: 'raid' }));
}

/* Lập sơn môn trong truyện: không tốn linh thạch, dùng chung dữ liệu với playersect.js */
function wayFoundOpen() {
    if (state.ownSect) { wayDone('way_found'); return; }
    if (state.location !== 'co_lac') { travelTo('co_lac'); return; }
    openWorldModal('wayFound', 'Đặt tên sơn môn', `<div class="small">Cổ Lạc Trấn có tường, có giếng, có mái chưa sập. Từ hôm nay nơi này là của các ngươi.</div>
        <div class="chat-input-row"><input id="wayFoundName" type="text" maxlength="${SECT_NAME_MAX}" placeholder="Tên tông môn" aria-label="Tên tông môn" onkeydown="if(event.key==='Enter')wayFound()">
        <button class="primary" onclick="wayFound()">Treo biển</button></div>`);
}

function wayFound() {
    const name = (document.getElementById('wayFoundName')?.value || '').trim().slice(0, SECT_NAME_MAX);
    if (!name) { showToast('Tông môn cần có tên.', 'warn'); return; }
    leaveJoinedSect();
    state.ownSect = { name, hq: 'co_lac', gold: 0, mats: 0, disciples: 0, members: [], buildings: { linh_mach: 0, linh_dien: 0, luyen_khi: 0, son_mon: 1 } };
    state.sect = 'own';
    document.getElementById('wayFound').style.display = 'none';
    log(`Biển gỗ ${name} được treo lên cổng Cổ Lạc Trấn.`);
    wayDone('way_found');
    renderAll();
}

/* ---------- Nhịp chung ---------- */
/* Bước { task: 'way_...' } của nhiệm vụ thường: đếm việc đã làm */
function wayDone(task, n = 1) {
    (state.questActive || []).slice().forEach(rt => {
        const step = QUEST_INDEX[rt.id].guide ? null : questStep(rt);
        if (step?.task !== task) return;
        rt.n += n;
        if (rt.n >= (step.n || 1)) completeStep(rt);
    });
}

function wayDialogOpen() {
    return !!document.getElementById('dialogueLayer')?.classList.contains('open') || visibleModals().length > 0;
}

function wayAdvance(sec) {
    if (!(sec > 0) || !state.root?.elements || state.dead || window._battleActive) return;
    if (wayIs('an')) {
        const d = wayData('an');
        if (state.location === wayHome()) {
            d.away = false;
            if (state.autoTrain && !state.activity) d.sit = Math.min(1, d.sit + sec / realmRealSeconds(state.realmIndex || 0));
        } else wayLeaveHome();
        d.teach = Math.max(0, d.teach - sec);
        wayKarmaTick(sec);
        wayErrandsTick(sec);
    }
    if (wayIs('tan') && linhMachSeated()) {
        const d = wayTanData();
        if ((!d.veins.includes(state.location) || wayWanted('way_vein')) && (d.sit += sec) >= 15) wayVeinTaste();
    }
    if (wayIs('khai')) wayKhaiTick(sec);
}

/* Ngồi lâu (kể cả lúc tắt game) thì hệ số đổi dần, nên chia quãng dài thành nhiều khúc */
wrapStoryGlobal('advanceWorld', original => sec => {
    const cuts = wayIs('an') && sec > 60 ? WAY_SIT_CHUNKS : 1;
    for (let i = 0; i < cuts; i++) { wayAdvance(sec / cuts); original(sec / cuts); }
});

wrapStoryGlobal('finishActivity', original => () => {
    const watch = state.activity?.type === 'waywatch', vein = state.activity?.type === 'wayvein';
    original();
    if (vein) wayVeinTaste();
    if (watch) { const t = wayTasks().find(x => x.type === 'watch'); if (t) wayTaskDone(t); }
});

wrapStoryGlobal('checkArrival', original => () => {
    original();
    if (wayIs('tan') && state.root?.elements) wayTanArrive();
});

wrapStoryGlobal('exploreOriginalImpl', original => (...args) => {
    const out = original(...args);
    if (wayIs('tan') && wayGain(wayWorth('explore'), '')) log('Lại thêm một dòng vào sổ tay đường xa.');
    return out;
});

wrapStoryGlobal('onEnemyDefeated', original => enemy => {
    if (enemy.wayTag === 'shadow' || enemy.wayTag === 'spar') {
        if (enemy.wayTag === 'spar') { wayMerit(14, 'Tỷ thí với đồng môn'); wayDone('way_spar'); return; }
        wayData('an').shadow[enemy.wayFoe] = true;
        wayDanh(3);
        log(`Ngươi mở mắt. Trong thần thức, bóng của ${enemy.name} đã tan.`);
        wayGain(wayWorth('shadow'), 'Cảm ngộ từ thần thức');
        wayDone('way_shadow');
        wayResumeSeat();
        return;
    }
    original(enemy);
    wayKills([enemy, ...(enemy.escorts || [])]);
    if (enemy.wayTag === 'rumor') wayRumorPay();
    if (enemy.wayTag === 'karma') wayGain(wayWorth('karma', 1.5), 'Tự mình ra cửa');
    if (enemy.wayTag === 'raid') {
        const d = wayData('khai');
        d.raid = null;
        d.khi = Math.min(100, d.khi + 12);
        wayGain(wayWorth('raid'), 'Giữ được cổng sơn môn');
        wayDone('way_raid');
    }
});

wrapStoryGlobal('onScriptedLoss', original => enemy => {
    if (enemy.bossId !== 'way_mind') return original(enemy);
    state.hp = state.totalMaxHp;
    wayResumeSeat();
    log(enemy.wayTag === 'spar' ? `${enemy.name} thu kiếm. Tỷ thí thôi, ai lại đánh thật.` : `Ngươi giật mình tỉnh dậy. Bóng của ${enemy.name} vẫn đứng đó, đợi lần sau.`);
});

wrapStoryGlobal('completeStep', original => rt => {
    const id = rt?.id;
    const before = (state.questDone || []).length;
    original(rt);
    if ((state.questDone || []).length > before && state.questDone.includes(id) && wayIs('an')) wayLetter(id);
});

wrapStoryGlobal('onRealmChanged', original => () => {
    if (state.wayRealm !== state.realmIndex) {
        state.wayRealm = state.realmIndex;
        wayData('an').danh = 0;
    }
    original();
    applyWayStory();
});

/* Ẩn tu: các bậc danh vị ở cõi trên tính bằng đạo danh, tức là việc đệ tử làm và bài giảng truyền đi */
['tienViGate', 'boardGate'].forEach(name => wrapStoryGlobal(name, original => realm => {
    const gate = original(realm);
    if (!gate || !wayIs('an')) return gate;
    const have = wayData('an').danh || 0;
    if (have >= WAY_DANH_NEED) return null;
    return { id: `danh_${realm}`, title: `Đạo danh truyền xa (${have}/${WAY_DANH_NEED}): sai đệ tử làm việc, giảng đạo, thắng bóng trong thần thức hoặc tiếp việc tới cửa, mở ở bảng Đạo lộ` };
}));

/* Độ kiếp: ẩn tu chịu kiếp ngay ở động phủ; người ngoài Thanh Vân không mượn linh khí của Thanh Vân để Trúc Cơ */
const WAY_FIRST_TRIAL = {
    sat: { loc: 'hac_phong', start: 'Sát khí của Hắc Phong Trại quấn quanh người thành lốc, ngươi ép từng sợi vào đan điền.' },
    tan: { loc: 'thanh_thuy', start: 'Ngươi ngồi bên bờ suối như bao kẻ qua đường. Linh khí của suối, của gió, của bụi đường xoáy vào đan điền.' },
    khai: { loc: 'thanh_thuy', start: 'Đại Ngưu đứng canh, tay cầm đòn gánh. Linh khí quanh bờ suối xoáy thành lốc, chui vào đan điền ngươi.' }
};
wrapStoryGlobal('trialFor', original => realm => {
    const t = original(realm);
    if (!t) return t;
    if (wayIs('an')) { const home = wayHome(); return home ? { ...t, loc: home } : t; }
    if (realm === 1 && WAY_FIRST_TRIAL[wayId()]) return { ...t, ...WAY_FIRST_TRIAL[wayId()] };
    return t;
});
['trialBoltAtk', 'trialFloor'].forEach(name => wrapStoryGlobal(name, original => trial => original(trial) * (wayIs('sat') ? 1 + wayData('sat').khi / 100 * 0.25 : 1)));

/* Người ngoài Thanh Vân: làm xong mốc m02 cũng không thành đệ tử */
wrapStoryGlobal('syncStorySect', original => () => {
    if (wayInSect()) return original();
    if (state.sect === 'thanh_van') state.sect = null;
});
wrapStoryGlobal('renownShopMult', original => () => original() * (wayIs('tan') ? wayMarket() : 1));

/* Nhiệm vụ phụ chỉ dành cho một số đường */
const WAY_SECT_QUESTS = ['s_khoi', 's_ve_nha', 'ar_an_1', 'ar_an_2', 'ar_an_3', 'ar_an_4a', 'ar_an_4b', 'ar_an_4c', 'lk_to_dao'];
wrapStoryGlobal('questOpen', original => q => (!q.ways || q.ways.includes(wayId())) && original(q));

/* ---------- Ẩn tu: bấm vào nhiệm vụ thì hỏi ai đi ---------- */
wrapStoryGlobal('questAction', original => id => {
    const rt = (state.questActive || []).find(x => x.id === id), step = rt && questStep(rt);
    /* step.self: việc chỉ chính mình làm được, như bước lên Phi Thăng Đài */
    if (!wayIs('an') || !step || step.boss || step.task || step.self) return original(id);
    const loc = stepLocations(step)[0];
    if (!loc || loc === state.location) return original(id);
    if (step.choice) return openStoryChoice(id);
    if (!wayHelpers().length || state.location !== wayHome()) return original(id);
    const going = wayData('an').errands.find(e => e.id === id);
    if (going) { showToast(`${NPCS[going.who].name} đang ở ${LOCATIONS[going.loc].name}, còn ${formatRealDuration(going.left)}.`, 'info'); return; }
    /* Lời kể nhắc tên ai thì người đó đi, đang bận mới gọi người khác */
    const named = (step.say || []).map(l => l[0]).find(k => WAY_AN_FOLK.includes(k));
    const all = wayFreeHelpers(), free = all.includes(named) ? [named] : all;
    showDialog({
        message: `Việc này ở <b>${LOCATIONS[loc].name}</b>. Ngươi muốn ai đi? Tự mình rời núi thì tích lũy bế quan tan một nửa.`,
        buttons: [...free.map(k => ({ text: `${NPCS[k].name} đi thay (${formatRealDuration(wayErrandSeconds(step))})`, value: k, variant: 'primary' })), { text: 'Tự mình xuất quan', value: 'self' }, { text: 'Để sau', value: 'later' }]
    }).then(v => { if (v === 'self') original(id); else if (v && v !== 'later') waySend(id, v); });
});

/* ---------- Kể chuyện theo đường ---------- */
const WAY_FIELDS = ['title', 'intro', 'steps', 'beats', 'beatsCompiled', 'loreFree', 'companion', 'premise', 'outro', 'outroIf', 'needsSide', 'branches', 'flagIntro'];
const WAY_STORY_VERSION = 2;
const WAY_STORY = { mon: {}, an: {}, sat: {}, tan: {}, khai: {} };
const wayBase = {};

function wayStash(id) {
    const q = QUEST_INDEX[id];
    wayBase[id] ||= Object.fromEntries(WAY_FIELDS.map(f => [f, Object.getOwnPropertyDescriptor(q, f)]));
}

/* Đặt người của đạo lộ vào nơi có việc; npcGone lo chuyện lúc nào thì hiện */
function wayGuest(npc, loc) {
    const list = LOCATION_NPCS[loc];
    if (!list || list.includes(npc)) return;
    list.unshift(npc);
    (WAY_GUESTS[npc] ||= new Set()).add(loc);
}

/* Bước có dấu home đi theo động phủ của người ẩn tu, goc đi theo quê */
function wayPlaceSteps(q) {
    const world = worldTierOfRealm(q.needs[0]).id;
    const home = wayData('an').homes[world] || WAY_HOMES[world], birth = ORIGINS[state.origin]?.loc;
    q.steps.forEach(s => {
        const at = s.home ? home : s.goc ? birth : null;
        if (!at) return;
        if (s.go !== undefined) s.go = at;
        else if (s.gather) s.gather.loc = at;
        else if (fieldEventOf(s)) s[fieldEventOf(s).kind].loc = at;
        else s.loc = at;
        if (s.talk) wayGuest(s.talk, at);
    });
}

/* Đổi mạch giữa chừng: trận mốc nào đã thắng thì không phải đánh lại, đứng ngay sau trận ấy ở mạch mới */
function wayCarryStep(rt, from, to) {
    const won = from.slice(0, rt.step).filter(s => s.boss).length;
    let at = 0;
    if (won) { const marks = to.map((s, i) => (s.boss ? i + 1 : 0)).filter(Boolean); at = marks[won - 1] || 0; }
    rt.step = Math.min(at, to.length - 1);
    rt.n = 0;
}

/* Lấy phần kể gốc rồi chồng phần của đường đang đi. Gọi lại bao nhiêu lần cũng ra một kết quả */
function applyWayStory() {
    if (!state.origin) return;
    const mine = WAY_STORY[wayId()];
    Object.keys(wayBase).forEach(id => {
        const q = QUEST_INDEX[id];
        WAY_FIELDS.forEach(f => { delete q[f]; if (wayBase[id][f]) Object.defineProperty(q, f, wayBase[id][f]); });
        const part = mine[id];
        if (!part) return;
        /* patch: giữ bước gốc, chỉ thay lời. Truyện riêng từ Hồi II giữ needsSide gốc */
        const patched = part.patch && q.steps.map((s, i) => {
            const own = { ...s, ...(part.patch[i] ? { say: part.patch[i] } : {}) };
            if (part.patch[i]) { delete own.tinh; delete own.cho; }
            if (part.patch[i] && s.ruled?.say) { const { say, ...rest } = s.ruled; own.ruled = rest; }
            return own;
        });
        WAY_FIELDS.filter(f => f !== 'title' && !(f === 'needsSide' && q.act > 1)).forEach(f => { delete q[f]; });
        const { patch, ...told } = part;
        Object.assign(q, told, patched ? { steps: patched } : {}, { loreFree: true });
        if (q.act > 1) wayPlaceSteps(q);
        if (q.beats) compileBeatQuest(q);
    });
    if (!wayInSect()) wayFirstNight();
    wayWeaveGods();
    QUEST_INDEX.mc0_2.steps[0].loc = ORIGINS[state.origin].loc;
    WAY_QUESTS.filter(q => q.way === 'an').forEach(wayHomeQuest);
    if (wayIs('an')) WAY_AN_FOLK.forEach(k => { const at = wayHome(); if (at && !LOCATION_NPCS[at].includes(k)) { LOCATION_NPCS[at].unshift(k); (WAY_GUESTS[k] ||= new Set()).add(at); } });
    (state.questActive || []).forEach(rt => { if (!questStepsFor(QUEST_INDEX[rt.id], rt.b)[rt.step]) { rt.step = 0; rt.n = 0; } });
}

/* Nhiệm vụ riêng của ẩn tu diễn ra ở động phủ, động phủ ở đâu thì nhiệm vụ ở đó */
function wayHomeQuest(q) {
    if (q.fixedHome) return;
    const world = worldTierOfRealm(q.needs[0]).id;
    const at = wayData('an').homes[world] || WAY_HOMES[world];
    q.loc = at;
    q.steps.forEach(s => { if (s.home) s.loc = at; if (s.gather?.home) s.gather.loc = at; });
}

/* Đêm đầu tiên của mỗi xuất thân đều kết bằng câu chỉ đường lên Thanh Vân: người đi đường khác nghe câu khác */
function wayFirstNight() {
    const q = QUEST_INDEX.m01, line = WAY_FIRST_WORDS[wayId()];
    const turn = lines => lines?.map(([who, text]) => (/Thanh Vân/.test(text) ? [who, who === 'mac' ? line : text.replace(/[^.!?]*Thanh Vân[^.!?]*[.!?]/g, '').trim() || '...'] : [who, text]));
    /* Câu hỏi thêm về chỗ sắp tới chỉ dành cho người sẽ lên núi */
    const stays = lines => lines.filter(([, text], i) => !/^(Ở|Tới) đó/.test(text) && !/^(Ở|Tới) đó/.test(lines[i - 1]?.[1] || ''));
    q.steps = q.steps.map(s => (s.say ? { ...s, say: stays(turn(s.say)) } : s));
    q.outro = turn(q.outro);
}

wrapStoryGlobal('applyOriginQuest', original => () => { original(); applyWayStory(); });

/* Tô Thanh Dao gọi đồng môn là "đệ"; với người ngoài thì không */
const WAY_TALK = {
    sat: [[/\b[Ss]ư đệ\b/g, 'ngươi'], [/\bĐệ\b/g, 'Ngươi'], [/\bđệ\b(?! tử)/g, 'ngươi'], [/cãi sư tỷ/g, 'cãi người lớn'], [/\bsư tỷ\b/g, 'người đuổi bắt ta']],
    tan: [[/\b[Ss]ư đệ\b/g, 'khách quen'], [/\bĐệ\b/g, 'Ngươi'], [/\bđệ\b(?! tử)/g, 'ngươi'], [/\bsư tỷ\b/g, 'khách quen']],
    khai: [[/\b[Ss]ư đệ\b/g, 'chưởng môn'], [/\bĐệ\b(?! tử)/g, 'Đạo hữu'], [/\bđệ\b(?! tử)/g, 'đạo hữu'], [/\bsư tỷ\b/g, 'láng giềng']]
};
function wayLine(who, text) {
    const table = WAY_TALK[wayId()];
    if (!table || !['to_dao', 'me'].includes(who)) return text;
    /* \b không hiểu chữ có dấu, nên tự xét ký tự liền trước và liền sau */
    return table.reduce((out, [re, to]) => {
        const core = re.source.replace(/\\b/g, '');
        return out.replace(new RegExp(`(?<!\\p{L})${core}(?!\\p{L})`, 'gu'), to);
    }, text);
}
wrapStoryGlobal('playDialogue', original => lines => original((lines || []).map(([who, text, ...rest]) => [who, wayLine(who, text), ...rest])));

/* {sect}: tên tông môn tự lập */
wrapStoryGlobal('storyText', original => text => original(String(text)
    .replace(/\{sect\}/g, () => (state.ownSect ? sectEscape(state.ownSect.name) : 'Tông môn'))));

/* ---------- Ai đứng ở đâu ---------- */
/* npc -> nơi do đạo lộ đưa tới; ngoài lúc có việc thì chỉ người nhà của đúng đường mới ở đó */
const WAY_GUESTS = {};
const WAY_KIN = {
    an_dong: ['an', 'mc1_1'], an_que: ['an', 'm05'], an_hac: ['an', 'mc1_0'], sat_doan: ['sat', 'm02', 'hac_phong', 'mc7_2'], sat_yen: ['sat', 'mc1_2', 'hac_phong'],
    tan_kim: ['tan', 'm02', 'van_long'], tan_ban: ['tan', 'mc1_0', 'van_long'], khai_nguu: ['khai', 'mc1_0', 'co_lac'], khai_tan: ['khai', 'mc1_1', 'co_lac'], mon_nghiem: ['mon', 'dl_mon_10', 'van_tien']
};
wrapStoryGlobal('npcGone', original => (key, locId = null) => {
    const spots = WAY_GUESTS[key];
    if (!spots || (locId && !spots.has(locId) && !(wayIs('an') && WAY_AN_FOLK.includes(key)))) return original(key, locId);
    if (npcNeededHere(key, locId)) return false;
    const kin = WAY_KIN[key];
    if (!kin || !wayIs(kin[0]) || !(state.questDone || []).includes(kin[1]) || (kin[3] && state.questDone.includes(kin[3]))) return true;
    const at = kin[2] || ((state.realmIndex || 0) < 9 || wayHelpers().includes(key) ? wayHome() : null);
    return !!locId && locId !== at;
});

wrapStoryGlobal('npcVoice', original => key => WAY_VOICES[wayId()]?.[key] || original(key));

/* ---------- Chọn và đổi ---------- */
function setWay(id, { picked = true, quiet = false } = {}) {
    if (!WAYS[id]) return;
    const from = state.way;
    state.way = id;
    state.wayAt = state.realmIndex || 0;
    if (picked) state.wayPicked = true;
    if (from === id) { applyWayStory(); return; }
    state.wayUse = null;
    const changed = new Set([...Object.keys(WAY_STORY[from] || {}), ...Object.keys(WAY_STORY[id])]);
    if (state.origin && state.questActive) {
        const before = new Map(state.questActive.map(rt => [rt.id, questStepsFor(QUEST_INDEX[rt.id], rt.b)]));
        applyOriginQuest();
        state.questActive.forEach(rt => {
            if (!changed.has(rt.id)) return;
            rt.b = pickBranch(QUEST_INDEX[rt.id]);
            wayCarryStep(rt, before.get(rt.id), questStepsFor(QUEST_INDEX[rt.id], rt.b));
        });
        state.questActive = state.questActive.filter(rt => !QUEST_INDEX[rt.id].ways || QUEST_INDEX[rt.id].ways.includes(id));
        syncStorySect();
    }
    if (!quiet) log(`Đạo lộ của ngươi: ${WAYS[id].name}. ${WAYS[id].live}`);
}

/* Save cũ: có tông riêng thì Khai tông, còn lại giữ mạch Thanh Vân đang đi; hỏi đúng một lần */
wrapStoryGlobal('initWorldState', original => () => {
    if (!WAYS[state.way]) { state.way = state.ownSect ? 'khai' : 'mon'; state.wayAt = state.realmIndex || 0; }
    state.wayRealm ??= state.realmIndex || 0;
    /* Save trước khi Hồi II trở đi được tách riêng: đang dở nhiệm vụ nào thì nối sang mạch mới của đường mình */
    const olds = state.wayStory !== WAY_STORY_VERSION && state.way !== 'mon'
        ? (state.questActive || []).filter(rt => QUEST_INDEX[rt.id]?.act > 1).map(rt => [rt, questStepsFor(QUEST_INDEX[rt.id], rt.b).slice()]) : [];
    state.wayStory = WAY_STORY_VERSION;
    original();
    olds.forEach(([rt, steps]) => {
        if (!(state.questActive || []).includes(rt)) return;
        rt.b = null;
        wayCarryStep(rt, steps, questStepsFor(QUEST_INDEX[rt.id], null));
    });
});

function wayCardHTML(id, on, click) {
    const w = WAYS[id];
    return `<button type="button" class="way-card ${on ? 'active' : ''}" aria-pressed="${on}" onclick="${click}"><b>${w.name}</b><span>${w.live}</span><span><i>Tu vi</i>${w.gain}</span><span><i>Cái giá</i>${w.cost}</span></button>`;
}

function openWayPick() {
    openWorldModal('wayPick', 'Chọn đạo lộ', `<div class="small">Từ nay cốt truyện và cách tăng tu vi đi theo hướng này. Tiến độ, đồ đạc và cảnh giới của ngươi giữ nguyên. Chỉ hỏi một lần; muốn đổi về sau phải gặp Lão Mặc ở vài mốc truyện.</div>
        <div class="way-grid">${Object.keys(WAYS).map(id => wayCardHTML(id, state.way === id, `wayPickOld('${id}')`)).join('')}</div>`);
}

async function wayPickOld(id) {
    const ok = await showConfirm(`Đi theo ${WAYS[id].name}?`);
    if (!ok) return;
    document.getElementById('wayPick').style.display = 'none';
    setWay(id);
    advanceMainQuest();
    saveProgress(true);
    renderAll();
}

/* ---------- Bảng Đạo lộ ---------- */
const wayBtn = (label, call, off = false) => `<button class="mini-btn" ${off ? 'disabled' : ''} onclick="${call}">${label}</button>`;
const wayRow = (text, btn = '') => `<div class="sect-row way-row"><div class="small">${text}</div>${btn}</div>`;

const WAY_PANELS = {
    mon() {
        const d = wayData('mon');
        const key = `${state.realmIndex}-${state.realmStage}`;
        return `<h4>Việc sư môn</h4>${wayTasks().map((t, i) => wayRow(`${wayTaskText(t)} · công trạng +${t.merit}`, wayBtn(t.type === 'hunt' ? 'Đi' : 'Làm', `wayTaskGo(${i})`))).join('')}
            <h4>Đồng môn</h4>${wayRow('Tỷ thí một trận trong sân, mỗi tiểu kỳ một lần · công trạng +14', wayBtn('Vào sân', 'waySparMate()', d.spar === key && !wayWanted('way_spar')))}
            <h4>Giảng đường</h4>${wayRow(`Công trạng đang có: <b>${d.merit}</b>. Một buổi giảng cần 30.`, wayBtn('Nghe giảng', 'wayLecture()', d.merit < 30))}`;
    },
    an() {
        const d = wayData('an'), home = wayHome(), tier = waySitTier(), next = WAY_SIT[tier + 1];
        const foes = wayShadows().slice(0, 6), help = wayHelpers();
        const letters = d.letters.slice(0, 8).map((id, i) => wayRow(`${WAY_LETTERS[id].from}: ${WAY_LETTERS[id].title}${i < d.unread ? ' <b>(chưa đọc)</b>' : ''}`, wayBtn('Đọc', `wayReadLetter('${id}')`))).join('');
        return `<h4>Tích lũy bế quan</h4>
            ${home ? wayRow(`Động phủ: <b>${LOCATIONS[home].name}</b>${state.location === home ? '' : ' (ngươi đang ở ngoài)'}. Đang cộng <b>+${Math.round(WAY_SIT[tier][1] * 100)}%</b>${next ? `, bậc kế +${Math.round(next[1] * 100)}% sau ${formatRealDuration((next[0] - d.sit) * realmRealSeconds(state.realmIndex || 0))} ngồi liền` : ', đã tới bậc cao nhất'}.`) : wayRow('Ở Giới này ngươi chưa có động phủ. Tìm nơi có linh mạch mà khai mở, cái đầu tiên không tốn linh thạch.')}
            ${state.location !== home ? wayRow(`Khai mở động phủ ở ${currentLocation().name}${home ? ', bỏ chỗ cũ' : ''}.`, wayBtn('Khai mở', 'waySettle()', !dongPhuFits(currentLocation()))) : ''}
            ${d.karma ? `<h4>Việc tới cửa</h4>${wayRow(`<b>${WAY_KARMA.find(k => k.id === d.karma).title}</b>`, wayBtn('Ra xem', 'wayKarmaAnswer()'))}` : ''}
            <h4>Diễn luyện trong thần thức</h4>${foes.map(id => wayRow(`${bossName(id)} · ${REALMS[Math.min(BOSSES[id].realm, state.realmIndex || 0)]}`, wayBtn('Nhắm mắt', `waySpar('${id}')`))).join('') || wayRow('Chưa có bóng nào mới. Kẻ ngươi đã gặp hoặc đã nghe tên sẽ hiện ra ở đây.')}
            <h4>Người trên núi</h4>${help.map(k => { const e = d.errands.find(x => x.who === k); return wayRow(`${NPCS[k].name}: ${e ? `đang ở ${LOCATIONS[e.loc].name}, còn ${formatRealDuration(e.left)}` : 'ở nhà'}`); }).join('') || wayRow('Chỉ có một mình ngươi.')}
            ${help.length ? wayRow(d.teach > 0 ? `Họ đang ngẫm bài trước, còn ${formatRealDuration(d.teach)}.` : 'Giảng cho họ nghe một buổi.', wayBtn('Giảng đạo', 'wayTeach()', d.teach > 0)) : ''}
            ${letters ? `<h4>Ngọc giản truyền tin</h4>${letters}` : ''}`;
    },
    sat() {
        const d = wayData('sat');
        return `<h4>Sát khí</h4>${wayRow(`Đang quấn quanh người: <b>${Math.round(d.khi)}/100</b>${d.khi >= WAY_SAT_HUNTED ? '. Chính đạo đã ngửi thấy, sẽ có người tìm tới.' : `. Từ ${WAY_SAT_HUNTED} trở lên thì bị truy sát.`}`)}
            ${wayRow(`Độ kiếp nặng thêm ${Math.round(d.khi / 100 * 25)}%. Đứng yên thì sát khí tan dần.`)}
            <h4>Luyện hóa</h4>${wayRow(d.bank >= 1 && wayBudget() < 1 ? 'Tiểu kỳ này đã đủ cảm ngộ: luyện bây giờ không thêm tu vi, chỉ làm sát khí giảm 45.' : d.bank >= 1 ? `Phần đã tích đổi được <b>+${formatNumber(cultivationSecondsXp(Math.min(d.bank, wayBudget())))}</b> tu vi. Luyện xong sát khí giảm 45.` : 'Chưa có gì để luyện. Hạ kẻ địch trước đã.', wayBtn('Luyện hóa', 'wayRefine()', d.bank < 1))}`;
    },
    tan() {
        const d = wayTanData(), known = d.veins.includes(state.location) && !wayWanted('way_vein'), town = currentLocation().type === 'town' || currentLocation().blackMarket;
        const price = Math.round(wayMarket() * 100);
        return `<h4>Sổ tay đường xa</h4>${wayRow(`Ở ${REALMS[state.realmIndex || 0]} ngươi đã đặt chân tới <b>${d.seen.length}</b> nơi, ngồi <b>${d.veins.length}</b> linh mạch. Mỗi nơi mới, mỗi linh mạch mới là một phần cảm ngộ.`)}
            ${linhMachOf(state.location) ? wayRow(known ? `Vị của linh mạch ở ${currentLocation().name} ngươi đã biết.` : `Nơi này có ${linhMachText(state.location).replace(/, linh lực.*/, '')} chưa nếm. Ngồi nhờ một lát, không cần khai động phủ.`, known ? '' : wayBtn('Ngồi nhờ', 'wayVeinRest()')) : ''}
            <h4>Chợ hôm nay</h4>${wayRow(`Giá ở ${currentLocation().name} bằng ${price}% ngày thường.`)}
            <h4>Tin đồn</h4>${d.rumor ? wayRow(`${WAY_RUMORS[d.rumor.i].text.replace('{loc}', `<b>${LOCATIONS[d.rumor.loc].name}</b>`)}`, wayBtn('Lên đường', `closeWay();travelTo('${d.rumor.loc}')`)) : wayRow(town ? `Mua một tin, giá ${formatNumber(wayRumorPrice())}. Mười tin thì bốn tin là bẫy.` : 'Phải tới thành hoặc chợ đen mới có người bán tin.', town ? wayBtn('Mua tin', 'wayRumorBuy()') : '')}`;
    },
    khai() {
        const d = wayData('khai'), s = state.ownSect;
        if (!s) return `<h4>Sơn môn</h4>${wayRow('Chưa có mái nhà nào mang tên ngươi. Đi theo nhiệm vụ chính, hoặc tự lập tông ở cửa sổ Tông môn.')}`;
        return `<h4>${sectEscape(s.name)}</h4>${wayRow(`Sơn môn: ${LOCATIONS[s.hq].name}. Đồ đệ: <b>${wayDisciples()}</b>. Khí vận: <b>${Math.round(d.khi)}/100</b>.`, wayBtn('Công trình', "closeWay();openGameWindow('sect')"))}
            ${d.raid ? `<h4>Sơn môn bị vây</h4>${wayRow(`${WAY_RAIDERS[d.raid.i]} đứng trước cổng. Còn ${formatRealDuration(d.raid.left)}.`, wayBtn('Ra giữ cổng', 'wayRaidFight()'))}` : ''}
            <h4>Giảng đạo</h4>${wayRow(`Đồ đệ sẵn sàng nghe <b>${d.charge}/${WAY_PREACH_MAX}</b> buổi. Đệ tử đông, khí vận cao thì chính ngươi cũng ngộ ra nhiều hơn.`, wayBtn('Giảng đạo', 'wayPreach()', d.charge < 1))}
            <h4>Sai đồ đệ</h4>${wayRow(d.errands.length ? `Đồ đệ xuống núi, còn ${formatRealDuration(d.errands[0].left)}.` : 'Xuống núi đổi thuốc, dạy chữ, kiếm tiền. Về thì khí vận tăng.', wayBtn('Sai đi', 'wayKhaiErrand()', !!d.errands.length))}`;
    }
};

function openWay() {
    if (!state.root?.elements) return;
    const id = wayId();
    const was = document.getElementById('wayModal')?.querySelector('.world-modal-box')?.scrollTop || 0;
    openWorldModal('wayModal', WAYS[id].name, `<div class="way-panel"><div class="small">${WAYS[id].live} ${wayBudgetText()}</div>${WAY_PANELS[id]()}</div>`);
    document.getElementById('wayModal').querySelector('.world-modal-box').scrollTop = was;
    if (id === 'an') wayData('an').unread = 0;
}

function closeWay() { const m = document.getElementById('wayModal'); if (m) m.style.display = 'none'; }

function waySparMate() {
    const d = wayData('mon'), key = `${state.realmIndex}-${state.realmStage}`;
    if ((d.spar === key && !wayWanted('way_spar')) || state.activity || window._battleActive) return;
    d.spar = key;
    const names = ['Lâm Tiểu Vũ', 'Chu Bách', 'Hứa Tam Thiên', 'Đỗ Nhược'];
    const foe = wayMindFoeFrom({ name: names[(state.realmIndex * 4 + state.realmStage) % names.length], path: 'kiem', tag: 'spar' });
    closeWay();
    startEncounter(Object.assign(foe, { tier: 'Thần thức', bossId: 'way_mind', scriptedLoss: true, gold: 1e-9, xpMinutes: 1e-3, lootMult: 1e-9 }));
}

function wayNews() {
    if (wayIs('an')) { const d = wayData('an'); return d.karma ? 'có việc tới cửa' : d.unread ? `${d.unread} ngọc giản chưa đọc` : waySitBonus() ? `bế quan +${Math.round(waySitBonus() * 100)}%` : ''; }
    if (wayIs('mon')) return wayData('mon').merit >= 30 ? 'đủ công trạng nghe giảng' : `công trạng ${wayData('mon').merit}/30`;
    if (wayIs('sat')) return `sát khí ${Math.round(wayData('sat').khi)}/100`;
    if (wayIs('tan')) return wayTanData().rumor ? 'đang lần theo tin đồn' : `đã tới ${wayTanData().seen.length} nơi`;
    const d = wayData('khai');
    return d.raid ? 'sơn môn bị vây' : state.ownSect ? `${d.charge} buổi giảng đang đợi` : '';
}

wrapStoryGlobal('renderQuestPanel', original => (...args) => {
    original(...args);
    const list = document.querySelector('#questPanel .ql');
    if (list && state.root?.elements) list.insertAdjacentHTML('afterbegin', `<div class="quest-card way-entry"><div class="small">Đạo lộ</div><b>${WAYS[wayId()].name}</b><div class="small">${wayNews()}</div><button class="mini-btn" onclick="openWay()">Mở</button></div>`);
});

wrapStoryGlobal('sceneSpots', original => loc => {
    const spots = original(loc);
    if (loc.seatOnly || !state.root?.elements) return spots;
    const by = spots.find(s => s.id === 'meditate');
    if (by) spots.push({ icon: '☯', label: `Đạo lộ${wayNews() ? ` · ${wayNews()}` : ''}`, id: 'way', action: () => openWay(), x: by.x + 150, y: by.y + 40 });
    /* Nhập tông khác không đổi mạch truyện: chỉ là khách khanh, và chỉ hai đường cần tới */
    return spots.filter(s => {
        if (!/^Nhập /.test(s.label || '')) return true;
        if (!wayIs('mon', 'tan')) return false;
        s.label = s.label.replace(/^Nhập /, 'Làm khách khanh ở ');
        return true;
    });
});

/* ---------- Mô hình cân bằng cho scripts/simulateBalance.js ---------- */
/* Tốc độ so với ngồi yên không linh mạch, của người chơi chăm (hai giờ mỗi ngày), linh mạch cộng `vein` */
function wayDiligentSpeed(way, realm, vein = 0) {
    const total = realmRealSeconds(realm), daily = 7200;
    if (way === 'an') {
        const N = 400;
        let sit = 0.34 * WAY_SIT_KEEP, done = 0, time = 0;
        while (done < 1) { const m = 1 + vein + WAY_SIT[waySitTier(sit)][1]; done += m / N; time += 1 / N; sit += 1 / N; }
        return done / time / (1 - WAY_CAP.an);
    }
    const stage = total * 0.25, worth = (k, m = 1) => Math.max(WAY_GAIN[k][0] * stage, WAY_GAIN[k][1]) * m;
    const days = Math.max(1, total / 86400), active = Math.min(total, days * daily);
    /* Trong chừng ấy giờ chơi thì làm được bấy nhiêu việc (tính cả đi lại) */
    const plan = {
        mon: () => worth('lecture') * Math.floor(active / (240 + Math.max(WAY_WATCH[1], stage * WAY_WATCH[0])) * 34 / 30),
        sat: () => worth('kill') * active / 60 * 5,
        tan: () => { const trips = active / 600; return (worth('place') + worth('vein')) * Math.min(14, trips) + worth('rumor') * Math.max(0, trips - 14) + worth('explore') * trips / 4; },
        khai: () => worth('preach', 1.9) * (active / Math.max(60, stage * WAY_PREACH_REST) + WAY_PREACH_MAX * days) + worth('raid') * Math.floor(active / Math.max(600, stage * 0.4))
    }[way]();
    const share = Math.min(WAY_CAP[way], plan / total);
    return (1 + vein) / (1 - share);
}

/* Kiểm phần kể: người nói, nơi chốn, boss mốc phải còn đủ */
function wayStoryProblems() {
    const out = [], keep = state.way, origin = state.origin;
    state.origin ||= 'thuy';
    const lines = (ls, at) => (ls || []).forEach(([who, text]) => { if (!text) out.push(`${at}: lời trống`); if (who !== 'me' && who !== 'narr' && !NPCS[who]) out.push(`${at}: người nói ${who}`); });
    const steps = (q, at) => (q.steps || []).forEach((s, i) => {
        const tag = `${at}#${i}`;
        stepLocations(s).forEach(id => {
            const l = LOCATIONS[id];
            if (!l) out.push(`${tag}: nơi ${id}`);
            else if (l.minR > q.needs[0] && !['hondon', 'hongmong', 'chungnguyen'].includes(l.world)) out.push(`${tag}: ${l.name} chưa vào được ở cảnh ${q.needs[0]}`);
        });
        if (s.talk && !NPCS[s.talk]) out.push(`${tag}: gặp ${s.talk}`);
        if (s.boss && !BOSSES[s.boss]) out.push(`${tag}: boss ${s.boss}`);
        if (s.hunt && !(LOCATIONS[s.hunt.loc]?.enemies || []).some(e => e.name === s.hunt.name)) out.push(`${tag}: không có ${s.hunt.name}`);
        if (!s.go && !s.talk && !s.hunt && !s.boss && !s.gather && !s.choice && !s.task && !fieldEventOf(s)) out.push(`${tag}: bước rỗng`);
        lines(s.say, tag);
        (s.sayIf || []).forEach(v => lines(v.say, tag));
        (s.choice?.options || []).forEach(o => { lines(o.say, tag); if (!o.flag) out.push(`${tag}: lựa chọn thiếu cờ`); });
    });
    const told = MAIN_QUESTS.filter(q => !['m01', 'mc0_1'].includes(q.id)).map(q => q.id);
    const keptOf = q => JSON.stringify([q.needs, q.unlock, q.needsEnding, q.reward, q.act > 1 ? q.needsSide : 0]);
    const flags = new Map();
    state.way = 'mon';
    applyWayStory();
    const kept = Object.fromEntries(told.map(id => [id, keptOf(QUEST_INDEX[id])]));
    const bosses = Object.fromEntries(told.map(id => [id, (QUEST_INDEX[id].steps || []).filter(s => s.boss).map(s => s.boss)]));
    Object.keys(WAYS).forEach(way => {
        state.way = way;
        applyWayStory();
        if (way !== 'mon') told.forEach(id => {
            const part = WAY_STORY[way][id];
            if (!part) { out.push(`${way}: thiếu truyện ${id}`); return; }
            const q = QUEST_INDEX[id];
            const mine = q.steps.filter(s => s.boss).map(s => WAY_FOES[s.boss] || s.boss);
            if (mine.join() !== bosses[id].join()) out.push(`${way} ${id}: boss ${mine} khác ${bosses[id]}`);
            if (keptOf(q) !== kept[id]) out.push(`${way} ${id}: đổi mốc, thưởng hoặc điều kiện`);
            if (q.intro && q.steps[0].boss) out.push(`${way} ${id}: mở đầu bằng boss, không có nơi đứng`);
            /* Khu vực phải mở trước khi nhiệm vụ cần tới; săn thì nơi ấy phải còn vào được */
            const order = MAIN_QUESTS.findIndex(x => x.id === id);
            q.steps.forEach((s, i) => stepLocations(s).forEach(at => {
                const lock = STORY_AREA_UNLOCK[at];
                if (lock && MAIN_QUESTS.findIndex(x => x.id === lock) >= order) out.push(`${way} ${id}#${i}: ${at} mở sau ${lock}`);
            }));
            q.steps.flatMap(s => s.choice?.options || []).forEach(o => {
                if (flags.has(o.flag) && flags.get(o.flag) !== `${way}:${id}`) out.push(`${way} ${id}: cờ ${o.flag} trùng ${flags.get(o.flag)}`);
                flags.set(o.flag, `${way}:${id}`);
            });
            q.steps.filter(s => s.task).forEach(s => { if (way !== 'an' && /way_(sat|shadow|teach|home)/.test(s.task)) out.push(`${way} ${id}: việc ${s.task} của đường khác`); });
        });
        Object.keys(WAY_STORY[way]).forEach(id => { const q = QUEST_INDEX[id]; if (!q) { out.push(`${way}: ${id} không có`); return; } lines(q.intro, `${way} ${id}`); lines(q.outro, `${way} ${id}`); steps(q, `${way} ${id}`); });
        for (let r = 9; r <= 31; r++) if (!WAY_QUESTS.some(q => q.way === way && q.needs[0] === r)) out.push(`${way}: cảnh ${r} chưa có nhiệm vụ riêng`);
    });
    WAY_QUESTS.forEach(q => {
        if (!NPCS[q.npc]) out.push(`${q.id}: ${q.npc}`);
        const lock = STORY_AREA_UNLOCK[q.loc], main = lock && QUEST_INDEX[lock];
        if (main && main.needs[0] > q.needs[0] + 2) out.push(`${q.id}: ${q.loc} chỉ mở sau ${lock}, muộn hơn cảnh ${q.needs[0]}`); lines(q.intro, q.id); steps(q, q.id); });
    WAY_KARMA.forEach(k => k.options.forEach(o => { if (!o.flag) out.push(`nhân quả ${k.id}: thiếu cờ`); lines(o.say, k.id); }));
    Object.entries(WAY_GODS).forEach(([way, seeds]) => {
        state.way = way;
        applyWayStory();
        /* Hồi nào cũng phải đủ mở đầu, giao tranh ở giữa và một cảnh khép lại bằng lời */
        [...new Set(MAIN_QUESTS.map(q => q.act))].forEach(act => {
            const own = MAIN_QUESTS.filter(q => q.act === act), steps = own.flatMap(q => q.steps || []);
            if (!steps.some(fieldEventOf) && steps.filter(s => s.boss).length < 6) out.push(`${way} Hồi ${act}: không có cảnh giao tranh trên bản đồ`);
            if (!own[0].steps[0].say?.length && !own[0].intro) out.push(`${way} Hồi ${act}: mở đầu không có lời`);
            if (!own.some(q => (q.steps || []).some(s => s.boss)) && act !== 6) out.push(`${way} Hồi ${act}: không có trận mốc`);
            const last = own[own.length - 1];
            if (!last.outro && !(last.steps || []).slice(-1)[0]?.say?.length) out.push(`${way} Hồi ${act}: kết không có lời`);
        });
        Object.keys(seeds).concat(Object.keys(WAY_VEILED[way] || {})).forEach(key => {
            const [id, at] = key.split('+')[0].split('.');
            if (!QUEST_INDEX[id]?.steps?.[at]?.say) out.push(`thần ${way} ${key}: không có bước để chen lời`);
        });
        if (!WAY_QUESTS.some(q => q.id === `dl_than_${way}`)) out.push(`${way}: chưa có nhiệm vụ thành thần`);
        ['mc0_2', 'm17', 'm22', 'mc23_0', 'm29', 'm38'].forEach(id => { if (!Object.keys(seeds).some(k => k.startsWith(`${id}.`))) out.push(`thần ${way}: mốc ${id} chưa nhắc tới thần`); });
    });
    Object.keys(WAY_LETTERS).forEach(id => { if (!QUEST_INDEX[id]) out.push(`thư ${id}: không có nhiệm vụ`); });
    state.way = keep;
    state.origin = origin;
    if (origin) applyWayStory();
    return out;
}

/* ---------- Nhịp tim ---------- */
let wayLastTick = 0;
function wayTick() {
    if (!state.root?.elements || document.getElementById('start-screen')?.dataset.closed !== '1' || state.dead) return;
    const now = Date.now(), sec = Math.min(5, (now - (wayLastTick || now)) / 1000);
    wayLastTick = now;
    if (wayIs('sat') && !document.hidden) waySatTick(sec);
    (state.questActive || []).slice().forEach(rt => { const step = questStep(rt); if (QUEST_INDEX[rt.id].guide || !step?.task || !step.check?.()) return;
        const veil = step.task === 'way_veil' && document.getElementById('veilModal');
        if (veil) veil.style.display = 'none';
        completeStep(rt);
    });
    const fighting = typeof FieldEvents !== 'undefined' && FieldEvents.active;
    if (!isBusy() && !fighting && !wayDialogOpen()) {
        const next = WAY_QUESTS.find(q => q.way === wayId() && (q.crossWorld || LOCATIONS[q.loc].world === currentLocation().world) && questOpen(q));
        if (next && !(state.questActive || []).some(rt => rt.id.startsWith('dl_'))) { log(`Đạo lộ ${WAYS[wayId()].short}: có việc mới, ${next.title}.`); acceptSideQuest(next.id); }
    }
    if (!state.wayPicked && !fighting && !wayDialogOpen() && !isBusy()) { state.wayPicked = true; openWayPick(); }
}

if (typeof window !== 'undefined') Object.assign(window, {
    openWay, closeWay, waySettle, waySpar, wayTeach, wayKarmaAnswer, wayReadLetter, wayTaskGo, wayLecture, waySparMate, wayRefine, wayRumorBuy, wayVeinRest,
    wayPreach, wayKhaiErrand, wayRaidFight, wayFound, wayFoundOpen, wayPickOld, openWayPick, wayVeinMult, setWay
});
