/* ===========================================================
   VÙNG QUÁI TRÊN BẢN ĐỒ — mỗi con quái giữ một lãnh địa riêng, các lãnh địa cách xa nhau, chết thì hồi lại.
   Quái thụ động: chỉ đánh trả khi bị đánh trước. Nhiệm vụ săn bảo đảm có con mồi đúng tên,
   bước boss đặt boss ngay trên bản đồ (giao chiến thì đưa sang đấu trường riêng).
=========================================================== */
const ZONE_LAYOUT = { town: 14, sect: 22, gate: 36, wild: 60, dungeon: 60 };
const ZONE_HALL_LAYOUT = 3;
const ZONE_TERRITORY = { r: 95, rJitter: 45 };
const ZONE_LANDMARK_EVERY = 8;
const ZONE_EDGE = 220;
const ZONE_GAP = 280;
const ZONE_PLAZA_CLEAR = 160;
const ZONE_PLACE_TRIES = 80;
const ZONE_RADIUS_MIN = 70;
const ZONE_SPOT_CLEAR = 60;
const ZONE_MONSTER_R = 20;
const ZONE_WANDER_SPEED = 38;
const ZONE_NOTICE_R = 150;
const ZONE_LEASH = 70;
const ZONE_RESPAWN_MIN = 8;
const ZONE_QUEST_GUARANTEE = 6;
const ZONE_GUARD_TIERS = ['Tinh anh', 'Tinh anh', 'Thống lĩnh'];
const ZONE_GRACE_MS = 1800;
const ZONE_AFTER_BATTLE_MS = 5000;
const ZONE_PENDING_MS = 60000;
const ZONE_AVATAR_W = 46;
const ZONE_AVATAR_H = 62;
const ZONE_FRAME_MS = 33;

const ACTION_ZONES = {};

const zoneState = {
    locId: null, monsters: [], respawns: [], bosses: [], key: '', graceUntil: 0, pending: null, nextId: 1, wasBattle: false
};

function zoneRand(seed) {
    let v = seed % 2147483647 || 1;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

function zoneSeed(locId) {
    return (typeof hashText === 'function' ? hashText(locId) : locId.length * 7919) + 97;
}

function zoneSceneSpots() {
    return typeof sceneState !== 'undefined' && sceneState.locId === state.location ? sceneState.spots : [];
}

function zoneFit(zone, spots) {
    spots.forEach(spot => {
        const gap = Math.hypot(spot.x - zone.x, spot.y - zone.y) - ZONE_SPOT_CLEAR;
        if (gap < zone.r) zone.r = Math.max(ZONE_RADIUS_MIN, gap);
    });
    return zone;
}

function zonePlazaClear(p, r, loc) {
    if (typeof scenePlaza !== 'function') return true;
    const plaza = scenePlaza(loc);
    const dx = (p.x - plaza.cx) / (plaza.rx + r + ZONE_PLAZA_CLEAR), dy = (p.y - plaza.cy) / (plaza.ry + r + ZONE_PLAZA_CLEAR);
    const boss = typeof sceneBossSpot === 'function' ? sceneBossSpot(loc) : null;
    const entry = plaza.entry;
    if (typeof thanhNe === 'function') {
        /* Nơi có tường: ổ quái ở hẳn ngoài tường, và không nằm lọt trong núi (terrain.js) để luôn đi bộ tới được */
        if (thanhNe(loc, p.x, p.y, r + 130) || raoTrong(loc, p.x, p.y, r + 120)) return false;
        if (thanhKhu(loc) && terrainActive()?.massifs?.some(m => Math.hypot(m.x - p.x, m.y - p.y) < m.R * 1.2 + r)) return false;
    }
    return dx * dx + dy * dy > 1 && Math.hypot(entry.x - p.x, entry.y - p.y) > r + ZONE_PLAZA_CLEAR * 2
        && (!boss || Math.hypot(boss.x - p.x, boss.y - p.y) > r + ZONE_PLAZA_CLEAR * 1.5);
}

/* Mỗi lãnh địa một con, cách nhau xa; vị trí cố định theo id nơi chốn. Vài lãnh địa làm mốc (camp) để vẽ đường mòn */
function zoneGenerate(loc) {
    const rand = zoneRand(zoneSeed(loc.id));
    const n = loc.seatOnly ? ZONE_HALL_LAYOUT : ZONE_LAYOUT[loc.type] || ZONE_LAYOUT.wild;
    const gap = loc.seatOnly ? ZONE_GAP / 4 : ZONE_GAP;
    const out = [];
    for (let i = 0; i < n; i++) {
        const r = ZONE_TERRITORY.r + rand() * ZONE_TERRITORY.rJitter;
        for (let t = 0; t < ZONE_PLACE_TRIES; t++) {
            const p = { x: ZONE_EDGE + rand() * (SCENE_W - ZONE_EDGE * 2), y: ZONE_EDGE + rand() * (SCENE_H - ZONE_EDGE * 2) };
            if (!zonePlazaClear(p, r, loc) || out.some(z => Math.hypot(z.x - p.x, z.y - p.y) < z.r + r + gap)) continue;
            if (typeof terrainSolid === 'function' && terrainSolid(p.x, p.y, 40)) continue;
            out.push({ id: `${loc.id}_t${out.length}`, x: p.x, y: p.y, r, camp: out.length % ZONE_LANDMARK_EVERY === 0, size: 1 });
            break;
        }
    }
    return out;
}

/* Lãnh địa cố định của một nơi, không kể chỗ canh rương và không co theo điểm chức năng: dùng để đặt linh mạch luôn ở một chỗ */
function actionZonesFixed(loc) {
    if (!(loc.enemies || []).length) return [];
    const key = `${loc.id}|${SCENE_W}x${SCENE_H}`;
    return ACTION_ZONES[key] || (ACTION_ZONES[key] = zoneGenerate(loc));
}

function actionZonesForLocation(locId) {
    const loc = LOCATIONS[locId];
    if (!loc || !(loc.enemies || []).length || sceneState.room) return [];
    const key = `${locId}|${SCENE_W}x${SCENE_H}`;
    if (!ACTION_ZONES[key]) ACTION_ZONES[key] = zoneGenerate(loc);
    const spots = zoneSceneSpots();
    const guards = typeof actionFieldGuardZones === 'function' ? actionFieldGuardZones(locId) || [] : [];
    return [...ACTION_ZONES[key].map(z => zoneFit({ ...z }, spots)), ...guards.map(z => ({ ...z }))];
}

function actionZonesDropZone(id) {
    if (!zoneState.zones) return;
    zoneState.zones = zoneState.zones.filter(z => z.id !== id);
    zoneState.respawns = zoneState.respawns.filter(r => r.zone !== id);
}

/* ---------- con mồi theo luật săn cũ ---------- */
function zoneWanted(loc) {
    return (state.questActive || []).map(rt => questStep(rt)?.hunt).find(h => h && h.loc === loc.id) || null;
}

function zoneOrder(loc, wanted) {
    const orders = [...(state.courtOrders || []), ...(typeof allBoardOrders === 'function' ? allBoardOrders() : [])];
    return orders.find(o => o.loc === loc.id && courtOrderFits(o, loc, wanted)) || null;
}

function zoneRollSpecies(loc, forceName = null) {
    const pool = loc.enemies || [];
    const wanted = zoneWanted(loc);
    const order = zoneOrder(loc, wanted);
    if (!forceName && order && (!wanted || Math.random() < 0.5)) {
        const target = pool.find(e => e.name === order.name);
        return { name: order.name, kind: target?.kind, realmIndex: order.realm, realmStage: order.stage, tier: rollEnemyTier(), order: true };
    }
    const wantedName = forceName || (wanted && Math.random() < 0.7 ? wanted.name : null);
    const pick = (wantedName && (pool.find(e => e.name === wantedName) || { name: wantedName })) || pool[Math.floor(Math.random() * pool.length)];
    const realm = wanted ? rollQuestRealm(loc) : rollLocationRealm(loc);
    return { name: pick.name, kind: pick.kind, ...realm, tier: rollEnemyTier(), order: false };
}

function zoneBuildUnit(spec) {
    const unit = buildEnemy({ name: spec.name, kind: spec.kind, realmIndex: spec.realmIndex, realmStage: spec.realmStage, tier: spec.tier });
    if (unit.realmIndex < state.realmIndex - 1) unit.xpMinutes *= UNDERLEVEL_XP_MULT;
    return unit;
}

/* Tu vi mỗi trận tính như một lần lùng sục cũ, để kinh tế không đổi. Quái của lệnh cũng vậy: lệnh trả công bằng công lao và linh thạch */
function zoneHuntSeconds(pack) {
    return huntSeconds() * (0.4 + Math.random()) / Math.sqrt(pack);
}

function zoneFinishUnit(unit, seconds) {
    unit.xpMinutes = unit.xpMinutes / ENEMY_TIERS['Thường'].xpMinutes * (seconds / 60) * HUNT_XP_PER_SEARCH_MINUTE;
    const mult = overlevelRewardMult(unit);
    unit.xpMinutes *= mult;
    unit.lootMult = Math.min(OVERLEVEL_LOOT_MAX, mult);
    unit.gold = Math.floor(unit.gold * unit.lootMult);
    return unit;
}

function zoneBuildSingle(spec) {
    const unit = zoneBuildUnit(spec);
    const ready = zoneFinishUnit(unit, zoneHuntSeconds(1));
    const enemy = spawnEnemyPack(() => ready, 1);
    enemy.hunted = true;
    return enemy;
}

/* ---------- sinh / hồi quái ---------- */
function zoneSpawnPoint(zone) {
    for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * zone.r * 0.85;
        const p = { x: zone.x + Math.cos(a) * d, y: zone.y + Math.sin(a) * d };
        if (!zoneBlocked(p.x, p.y)) return p;
    }
    return { x: zone.x, y: zone.y };
}

function zoneBlocked(x, y) {
    if (typeof SCENE_W !== 'undefined' && !owOn() && (x < 20 || y < 20 || x > SCENE_W - 20 || y > SCENE_H - 20)) return true;
    if (typeof sceneDecorHit === 'function') return sceneDecorHit(x, y, ZONE_MONSTER_R - 8);
    if (typeof sceneState === 'undefined' || !sceneState.decor) return false;
    return sceneState.decor.some(d => Math.hypot(d.x - x, d.y - y) < d.r + ZONE_MONSTER_R - 8);
}

function zoneSpawn(zone, forceName = null) {
    if (zone.wild) return OpenWild.spawn(zone);
    const loc = currentLocation();
    const spec = zoneRollSpecies(loc, forceName);
    if (zone.guard && !spec.order) spec.tier = ZONE_GUARD_TIERS[Math.floor(Math.random() * ZONE_GUARD_TIERS.length)];
    const p = zoneSpawnPoint(zone);
    const m = { id: zoneState.nextId++, zone: zone.id, ...spec, x: p.x, y: p.y, tx: p.x, ty: p.y, wait: Math.random() * 2, facing: Math.random() < 0.5 ? -1 : 1, moving: false, phase: Math.random() * 6, born: performance.now() };
    zoneState.monsters.push(m);
    return m;
}

function zoneRespawnDelay() {
    return Math.max(ZONE_RESPAWN_MIN, huntSeconds() * 2);
}

function zoneConfigKey(loc) {
    const wanted = zoneWanted(loc);
    const order = zoneOrder(loc, wanted);
    const loot = typeof actionFieldLootKey === 'function' ? actionFieldLootKey(loc.id) : '';
    return [loc.id, wanted ? `${wanted.name}` : '', order ? `${order.name}:${order.realm}` : '', state.realmIndex, state.realmStage, loot, state.rolePlay?.key || ''].join('|');
}

function zoneDiscard(m) {
    m.gone = true;
}

function actionZonesReset() {
    const loc = currentLocation();
    zoneState.locId = loc.id;
    zoneState.monsters.forEach(zoneDiscard);
    zoneState.monsters = [];
    zoneState.respawns = [];
    zoneState.graceUntil = performance.now() + ZONE_GRACE_MS;
    zoneState.key = zoneConfigKey(loc);
    zoneState.zones = actionZonesForLocation(loc.id);
    if (!NO_MONSTER_WORLDS.includes(loc.world)) zoneState.zones.forEach(zone => { for (let i = 0; i < zone.size; i++) zoneSpawn(zone); });
    zoneEnsureQuestTargets();
}

/* Nhiệm vụ săn: luôn có vài con đúng tên trong vùng */
function zoneEnsureQuestTargets() {
    const loc = currentLocation();
    const wanted = zoneWanted(loc);
    if (!wanted || !zoneState.zones?.length) return;
    const have = zoneState.monsters.filter(m => m.name === wanted.name).length;
    const pending = zoneState.respawns.filter(r => r.name === wanted.name).length;
    let need = ZONE_QUEST_GUARANTEE - have - pending;
    if (need <= 0) return;
    const waiting = new Set(zoneState.respawns.map(r => r.zone));
    for (const zone of zoneState.zones) {
        if (need <= 0) break;
        if (zone.guard || zone.wild || waiting.has(zone.id)) continue;
        const here = zoneState.monsters.filter(m => m.zone === zone.id);
        if (here.some(m => m.name === wanted.name || m.order || m.ent)) continue;
        here.forEach(zoneDiscard);
        zoneState.monsters = zoneState.monsters.filter(m => !here.includes(m));
        zoneSpawn(zone, wanted.name);
        need--;
    }
}

function zoneRemove(m) {
    zoneDiscard(m);
    zoneState.monsters = zoneState.monsters.filter(x => x !== m);
    zoneState.respawns.push({ zone: m.zone, at: performance.now() + zoneRespawnDelay() * 1000, name: null, wild: m.wild });
}

/* ---------- boss của nhiệm vụ ---------- */
function zoneBossLocation(rt) {
    const q = QUEST_INDEX[rt.id];
    const steps = questStepsFor(q, rt.b);
    const step = questStep(rt);
    if (step?.loc) return step.loc;
    for (let i = rt.step - 1; i >= 0; i--) {
        const prev = ruledStory(steps[i]);
        const at = prev && (prev.go || prev.loc || prev.hunt?.loc || prev.gather?.loc);
        if (at) return at;
    }
    return q.loc || null;
}

function zoneActiveBosses() {
    const out = [];
    (state.questActive || []).forEach(rt => {
        const step = questStep(rt);
        if (!step?.boss || !BOSSES[step.boss] || huVoStepEmpty(step.boss)) return;
        const at = zoneBossLocation(rt);
        if (at && at !== state.location) return;
        out.push({ rt: rt.id, boss: step.boss });
    });
    return out;
}

function zoneBossPlaces(count) {
    const base = typeof sceneBossSpot === 'function' ? sceneBossSpot() : { x: SCENE_W / 2, y: SCENE_H / 2 };
    return Array.from({ length: count }, (_, i) => ({ x: base.x + (i - (count - 1) / 2) * 160, y: base.y }));
}

function zoneSyncBosses() {
    const want = sceneState.room ? [] : zoneActiveBosses();
    const key = want.map(b => b.rt + b.boss).join(',');
    if (key === zoneState.bossKey) return;
    zoneState.bossKey = key;
    const places = zoneBossPlaces(want.length);
    zoneState.bosses = want.map((b, i) => {
        const def = BOSSES[b.boss];
        const npc = typeof def.npc === 'string' ? NPCS[def.npc] : def.npc;
        return {
            ...b, x: places[i].x, y: places[i].y, homeX: places[i].x, homeY: places[i].y, facing: -1, phase: Math.random() * 6,
            name: bossName(b.boss), kind: def.kind, look: def.huVoSelf ? playerLook() : npc?.look || null,
            realmIndex: def.shownRealm ?? def.realm, realmStage: def.stage || 0, tier: 'Boss', isBoss: true
        };
    });
}

/* ---------- giao chiến ---------- */
function zoneArenaRunning() {
    return typeof ActionArena !== 'undefined' && !!ActionArena.running;
}

function zoneCanEngage() {
    if (window._battleActive || zoneArenaRunning() || state.activity || state.autoTrain || state.dead) return false;
    if (typeof coop !== 'undefined' && coop.helping?.started) return false;
    if (typeof sceneState !== 'undefined' && sceneState.view !== 'scene') return false;
    return performance.now() >= zoneState.graceUntil;
}

function zoneStartFight(enemy) {
    zoneState.graceUntil = performance.now() + ZONE_GRACE_MS;
    if (typeof actionBattleFromEnemy !== 'function') { startEncounter(enemy); return; }
    state.currentEnemy = enemy;
    window._battleActive = true;
    enemyPackMembers(enemy).forEach(unit => log(`⚔️ Gặp ${unit.name} — ${unitRankText(unit)} · Linh căn: ${unit.elements.map(colorizeElement).join(' ')}`));
    actionBattleFromEnemy(enemy);
    if (typeof renderAll === 'function') renderAll();
}

/* Chỉ con bị người chơi ra tay trước mới vào trận, không kéo theo con khác */
function zoneEngage(m) {
    if (!zoneCanEngage()) return;
    zoneRemove(m);
    zoneStartFight(zoneBuildSingle(m));
}

function zoneEngageBoss(b) {
    if (!zoneCanEngage() || b.fighting) return;
    zoneState.graceUntil = performance.now() + ZONE_GRACE_MS;
    zoneState.pending = { until: performance.now() + ZONE_PENDING_MS };
    questAction(b.rt);
}

/* Boss đi qua questAction/coopGate nên có thể mở trận muộn; chưa ai mở đấu trường thì mở ở đây */
function zoneLaunchPending() {
    const p = zoneState.pending;
    if (!p) return;
    if (performance.now() > p.until) { zoneState.pending = null; return; }
    const foe = state.currentEnemy;
    if (!foe || foe.isPvP || !(foe.hp > 0)) return;
    zoneState.pending = null;
    if (typeof actionBattleFromEnemy === 'function' && !zoneArenaRunning()) actionBattleFromEnemy(foe);
}

function actionZonesInteract() {
    if (typeof sceneState === 'undefined') return false;
    const near = actionZonesNearest(SCENE_INTERACT_R);
    if (!near) return false;
    if (near.isBoss) zoneEngageBoss(near);
    else zoneEngage(near);
    return true;
}

function actionZonesNearest(range) {
    const s = sceneState;
    let best = null, bestDist = range;
    [...zoneState.bosses, ...zoneState.monsters].forEach(m => {
        const d = Math.hypot(m.x - s.x, m.y - s.y);
        if (d < bestDist) { best = m; bestDist = d; }
    });
    return best;
}

/* Thay cho "lùng sục": tự đi tới con mồi gần nhất, ưu tiên con nhiệm vụ cần */
function actionZonesHuntNearest(name = null) {
    if (typeof sceneState === 'undefined') return false;
    if (typeof trialActive === 'function' && trialActive()) { showToast('Đang độ kiếp — không thể rời đi.', 'warn'); return false; }
    /* Vừa nhận việc săn mới thì xếp lại con mồi trước rồi mới chọn, không thì đi tới nhầm con */
    if (zoneState.locId !== state.location || zoneState.key !== zoneConfigKey(currentLocation())) actionZonesReset();
    const s = sceneState;
    const wanted = name || zoneWanted(currentLocation())?.name;
    const match = () => zoneState.monsters.filter(m => !wanted || m.name === wanted);
    /* Hết con đúng tên thì gọi thêm ngay, không dẫn người chơi tới nhầm con khác */
    if (wanted && !match().length) {
        zoneEnsureQuestTargets();
        if (!match().length) {
            const z = (zoneState.zones || []).filter(q => !q.wild && !q.guard).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
            if (z) zoneSpawn(z, wanted);
        }
    }
    const pool = match();
    const list = pool.length ? pool : zoneState.monsters;
    if (!list.length) { showToast('Quanh đây tạm thời chưa thấy con mồi.', 'info'); return false; }
    const target = list.reduce((a, b) => Math.hypot(a.x - s.x, a.y - s.y) <= Math.hypot(b.x - s.x, b.y - s.y) ? a : b);
    if (typeof standUp === 'function') standUp();
    if (typeof setWorldView === 'function') setWorldView('scene');
    s.tx = target.x;
    s.ty = target.y;
    return true;
}

/* Hết trận: quái quanh người chơi lùi ra xa, một lúc sau mới đuổi lại */
function zoneScatter() {
    zoneState.graceUntil = performance.now() + ZONE_AFTER_BATTLE_MS;
    const zones = Object.fromEntries((zoneState.zones || []).map(z => [z.id, z]));
    zoneState.monsters.forEach(m => {
        const zone = zones[m.zone];
        if (!zone || Math.hypot(m.x - sceneState.x, m.y - sceneState.y) > ZONE_NOTICE_R * 1.5) return;
        const a = Math.atan2(m.y - sceneState.y, m.x - sceneState.x);
        const p = { x: zone.x + Math.cos(a) * zone.r * 0.8, y: zone.y + Math.sin(a) * zone.r * 0.8 };
        if (Math.hypot(p.x - sceneState.x, p.y - sceneState.y) < ZONE_NOTICE_R) Object.assign(p, zoneSpawnPoint(zone));
        m.x = p.x; m.y = p.y; m.tx = p.x; m.ty = p.y; m.wait = 2 + Math.random() * 2;
    });
}

/* ---------- cập nhật mỗi khung ---------- */
/* Quái thụ động: chỉ đi lang thang trong lãnh địa, không đuổi theo người chơi */
const ZONE_NAV_WORLD = {
    navId: 'zone',
    navOpen: () => false,
    blocked: (x, y) => zoneBlocked(x, y),
    get W() { return typeof SCENE_W !== 'undefined' ? SCENE_W : 0; },
    get H() { return typeof SCENE_H !== 'undefined' ? SCENE_H : 0; }
};

function zoneMoveMonster(m, zone, dt) {
    m.wait -= dt;
    const arrived = Math.hypot(m.tx - m.x, m.ty - m.y) < 6;
    const stuck = (m.nav?.stuck || 0) > 3;
    if (stuck) { m.wait = 0; m.nav.stuck = 0; }
    if ((arrived || stuck) && m.wait <= 0) {
        const p = zoneSpawnPoint(zone);
        m.tx = p.x; m.ty = p.y; m.wait = 1 + Math.random() * 3;
    }
    if (arrived) { m.moving = false; return; }
    const tx = m.tx, ty = m.ty;
    const dx = tx - m.x, dy = ty - m.y, len = Math.hypot(dx, dy) || 1;
    const step = Math.min(len, ZONE_WANDER_SPEED * dt);
    /* Vòng qua đá theo lưới A* thay vì húc thẳng vào */
    const dir = typeof actionNavDir === 'function' && !zone.wild ? actionNavDir(ZONE_NAV_WORLD, m, tx, ty, performance.now(), 0) : null;
    const ux = dir ? dir.x : dx / len, uy = dir ? dir.y : dy / len;
    const nx = m.x + ux * step, ny = m.y + uy * step;
    m.moving = step > 0.01;
    if (Math.abs(ux) > 0.05) m.facing = ux < 0 ? -1 : 1;
    if (!zoneBlocked(nx, m.y)) m.x = nx;
    if (!zoneBlocked(m.x, ny)) m.y = ny;
    if (Math.hypot(m.x - zone.x, m.y - zone.y) > zone.r + ZONE_LEASH) { m.tx = zone.x; m.ty = zone.y; }
}

function actionZonesUpdate(dt, field = false) {
    if (!state.root?.elements || typeof sceneState === 'undefined') return;
    if (zoneState.locId !== state.location || sceneState.locId !== state.location) actionZonesReset();
    const loc = currentLocation();
    const key = zoneConfigKey(loc);
    if (key !== zoneState.key) actionZonesReset();
    const battle = !!window._battleActive || zoneArenaRunning();
    if (zoneState.wasBattle && !battle && !field) zoneScatter();
    zoneState.wasBattle = battle;
    zoneLaunchPending();
    zoneSyncBosses();
    if (typeof actionTravelSceneUpdate === 'function') actionTravelSceneUpdate(dt);
    if (battle && !field) return;
    const now = performance.now();
    zoneState.respawns = zoneState.respawns.filter(r => {
        if (r.at > now) return true;
        const zone = zoneState.zones.find(z => z.id === r.zone);
        if (zone) zoneSpawn(zone, r.name);
        return false;
    });
    zoneEnsureQuestTargets();
    const player = { x: sceneState.x, y: sceneState.y };
    const zones = Object.fromEntries(zoneState.zones.map(z => [z.id, z]));
    zoneState.monsters.forEach(m => { if (!m.engaged && zones[m.zone]) zoneMoveMonster(m, zones[m.zone], dt); });
    zoneState.bosses.forEach(b => {
        if (b.fighting) return;
        b.x = b.homeX + Math.sin(now / 1400 + b.phase) * 14;
        b.facing = player.x < b.x ? -1 : 1;
    });
}

/* ---------- vẽ: thủy mặc, mực nhạt, dấu son cho con mồi nhiệm vụ ---------- */
const zoneBlotCache = new Map();

function zoneInkBlot(ctx, x, y, r, seed, alpha) {
    const key = `${seed}:${Math.round(r)}:${alpha}`;
    let blot = zoneBlotCache.get(key);
    if (!blot) {
        blot = document.createElement('canvas');
        blot.width = Math.ceil(r * 3);
        blot.height = Math.ceil(r * 2.2);
        zoneInkBlotRaw(blot.getContext('2d'), blot.width / 2, blot.height / 2, r, seed, alpha);
        if (zoneBlotCache.size > 40) zoneBlotCache.clear();
        zoneBlotCache.set(key, blot);
    }
    ctx.drawImage(blot, x - blot.width / 2, y - blot.height / 2);
}

function zoneInkBlotRaw(ctx, x, y, r, seed, alpha) {
    const rand = zoneRand(seed);
    ctx.save();
    for (let i = 0; i < 5; i++) {
        const ox = (rand() - 0.5) * r * 0.5, oy = (rand() - 0.5) * r * 0.3;
        const rr = r * (0.7 + rand() * 0.4);
        const grad = ctx.createRadialGradient(x + ox, y + oy, rr * 0.1, x + ox, y + oy, rr);
        grad.addColorStop(0, `rgba(20,22,24,${alpha})`);
        grad.addColorStop(0.7, `rgba(30,32,34,${alpha * 0.5})`);
        grad.addColorStop(1, 'rgba(30,32,34,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, rr, rr * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

function zoneBrushRing(ctx, zone, now) {
    ctx.save();
    ctx.strokeStyle = 'rgba(205,195,170,.22)';
    ctx.lineCap = 'round';
    const rand = zoneRand(zoneSeed(zone.id));
    for (let i = 0; i < 9; i++) {
        const a0 = rand() * Math.PI * 2, span = 0.25 + rand() * 0.5;
        ctx.lineWidth = 1.5 + rand() * 3;
        ctx.beginPath();
        ctx.ellipse(zone.x, zone.y, zone.r * (0.96 + rand() * 0.08), zone.r * 0.62, 0, a0 + now / 40000, a0 + span + now / 40000);
        ctx.stroke();
    }
    ctx.restore();
}

function actionZonesDrawGround(ctx, now) {
    if (zoneState.locId !== state.location) return;
    (zoneState.zones || []).forEach(zone => {
        zoneInkBlot(ctx, zone.x, zone.y, zone.r, zoneSeed(zone.id), 0.28);
        zoneBrushRing(ctx, zone, now);
    });
    zoneState.bosses.forEach(b => {
        const pulse = 0.5 + 0.5 * Math.sin(now / 420 + b.phase);
        zoneInkBlot(ctx, b.homeX, b.y, 120, zoneSeed(b.boss), 0.45);
        const grad = ctx.createRadialGradient(b.x, b.y - 20, 10, b.x, b.y - 20, 90 + pulse * 20);
        grad.addColorStop(0, `rgba(150,40,30,${0.35 + pulse * 0.15})`);
        grad.addColorStop(1, 'rgba(150,40,30,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y - 20, 110 + pulse * 20, 0, Math.PI * 2);
        ctx.fill();
    });
    if (typeof actionTravelDrawSceneGround === 'function') actionTravelDrawSceneGround(ctx, now);
}

function zoneImage(m) {
    const key = `zone:${m.isBoss ? m.boss : m.kind || 'h'}:${m.name}:${m.realmIndex}`;
    if (typeof sceneImage !== 'function') return null;
    return sceneImage(key, enemyAvatarSvg({ name: m.name, kind: m.kind, look: m.look, realmIndex: m.realmIndex, realmStage: m.realmStage }));
}

/* Ảnh màu dựng một lần thành bản nhạt màu kiểu thủy mặc */
const zoneInkCache = new WeakMap();

function zoneInkSprite(image) {
    if (!image || !image.complete || !image.naturalWidth) return null;
    let sprite = zoneInkCache.get(image);
    if (sprite) return sprite;
    sprite = document.createElement('canvas');
    sprite.width = ZONE_AVATAR_W * 3;
    sprite.height = ZONE_AVATAR_H * 3;
    const g = sprite.getContext('2d');
    g.filter = 'saturate(0.4) contrast(1.08) brightness(0.92)';
    g.drawImage(image, 0, 0, sprite.width, sprite.height);
    zoneInkCache.set(image, sprite);
    return sprite;
}

function zoneLabelColor(m) {
    if (m.isBoss) return '#e0614f';
    if (m.tier === 'Thống lĩnh') return '#d9a441';
    if (m.tier === 'Tinh anh') return '#c9b98f';
    return '#bdb8ad';
}

function zoneDrawMarker(ctx, x, y, kind) {
    ctx.save();
    if (kind === 'quest' || kind === 'boss') {
        ctx.fillStyle = 'rgba(168,40,30,.92)';
        ctx.fillRect(x - 11, y - 22, 22, 22);
        ctx.strokeStyle = 'rgba(240,220,200,.6)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 9, y - 20, 18, 18);
        ctx.fillStyle = '#f3e6d0';
        ctx.font = 'bold 15px serif';
        ctx.textAlign = 'center';
        ctx.fillText(kind === 'boss' ? '戰' : '獵', x, y - 6);
    } else {
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.fillText('📜', x, y - 4);
    }
    ctx.restore();
}

function zoneDrawFallback(ctx, m, now) {
    const scale = m.isBoss ? 1.35 : 1;
    const w = ZONE_AVATAR_W * scale, h = ZONE_AVATAR_H * scale;
    const bob = m.moving ? Math.abs(Math.sin(now / 110 + m.phase)) * 4 : Math.sin(now / 600 + m.phase) * 1.2;
    ctx.fillStyle = 'rgba(10,10,12,.35)';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, 16 * scale, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    const sprite = zoneInkSprite(zoneImage(m));
    if (!sprite) return;
    ctx.save();
    ctx.translate(m.x, m.y - bob);
    if (m.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -w / 2, -h + 6, w, h);
    ctx.restore();
}

function zoneDrawMonster(ctx, m, now) {
    const unit = { ...m, moving: m.moving, facing: m.facing };
    let drawn = false;
    if (typeof ActionSprites !== 'undefined' && typeof ActionSprites.drawMonster === 'function') {
        try { ActionSprites.drawMonster(ctx, unit, m.x, m.y, now); drawn = true; } catch (e) { drawn = false; }
    }
    if (!drawn) zoneDrawFallback(ctx, m, now);
    const top = m.y - (m.isBoss ? ZONE_AVATAR_H * 1.35 : ZONE_AVATAR_H) - 2;
    const wanted = zoneWanted(currentLocation());
    const bounty = state.bounty && state.bounty.loc === state.location && state.bounty.name === m.name;
    ctx.save();
    ctx.font = m.isBoss ? 'bold 15px serif' : '12px serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(12,12,14,.85)';
    const text = `${m.name} · ${unitRealmText(m)}`;
    ctx.strokeText(text, m.x, top);
    ctx.fillStyle = zoneLabelColor(m);
    ctx.fillText(text, m.x, top);
    ctx.restore();
    if (m.isBoss) zoneDrawMarker(ctx, m.x, top - 16, 'boss');
    else if (wanted && wanted.name === m.name) zoneDrawMarker(ctx, m.x, top - 14, 'quest');
    else if (m.order || bounty) zoneDrawMarker(ctx, m.x, top - 14, 'order');
}

function actionZonesUnits(ctx, now) {
    if (zoneState.locId !== state.location) return [];
    return [...zoneState.monsters, ...zoneState.bosses].map(m => ({ y: m.y, draw: () => zoneDrawMonster(ctx, m, now) }));
}

function actionZonesDraw(ctx, now) {
    actionZonesDrawGround(ctx, now);
    actionZonesUnits(ctx, now).sort((a, b) => a.y - b.y).forEach(u => u.draw());
}

/* Cảnh chỉ vẽ lại khi khóa đổi: có quái hay hiệu ứng thì đổi mỗi khung */
function actionZonesDrawKey(now) {
    const busy = zoneState.monsters.length || zoneState.bosses.length || (typeof actionTravelSceneBusy === 'function' && actionTravelSceneBusy());
    return busy ? Math.floor(now / ZONE_FRAME_MS) : '';
}

if (typeof window !== 'undefined') Object.assign(window, {
    ACTION_ZONES, actionZonesForLocation, actionZonesReset, actionZonesUpdate, actionZonesDraw, actionZonesDrawGround,
    actionZonesUnits, actionZonesDrawKey, actionZonesInteract, actionZonesHuntNearest, actionZonesNearest, actionZonesDropZone
});
