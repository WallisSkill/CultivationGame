/* ===========================================================
   VÙNG QUÁI TRÊN BẢN ĐỒ — trại quái lớn và nhiều bầy nhỏ rải khắp nơi, chết thì hồi lại.
   Nhiệm vụ săn bảo đảm có con mồi đúng tên, bước boss đặt boss ngay trên bản đồ.
=========================================================== */
const ZONE_LAYOUT = {
    town: { camps: 1, groups: 7 }, sect: { camps: 2, groups: 9 }, gate: { camps: 3, groups: 15 },
    wild: { camps: 5, groups: 26 }, dungeon: { camps: 6, groups: 24 }
};
const ZONE_HALL_LAYOUT = { camps: 0, groups: 3 };
const ZONE_CAMP = { r: 280, rJitter: 140, size: 8, sizeExtra: 6 };
const ZONE_GROUP = { r: 110, rJitter: 50, size: 2, sizeExtra: 3 };
const ZONE_EDGE = 220;
const ZONE_GAP = 50;
const ZONE_PLAZA_CLEAR = 160;
const ZONE_PLACE_TRIES = 40;
const ZONE_RADIUS_MIN = 70;
const ZONE_SPOT_CLEAR = 60;
const ZONE_MONSTER_R = 20;
const ZONE_WANDER_SPEED = 38;
const ZONE_CHASE_SPEED = 85;
const ZONE_NOTICE_R = 150;
const ZONE_LEASH = 70;
const ZONE_TOUCH_R = 36;
const ZONE_PACK_JOIN_R = 120;
const ZONE_PACK_MAX = 3;
const ZONE_RESPAWN_MIN = 8;
const ZONE_QUEST_GUARANTEE = 6;
const ZONE_GUARD_TIERS = ['Tinh anh', 'Tinh anh', 'Thống lĩnh'];
const ZONE_GRACE_MS = 1800;
const ZONE_AFTER_BATTLE_MS = 5000;
const ZONE_PENDING_MS = 60000;
const ZONE_BOSS_R = 34;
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
    return dx * dx + dy * dy > 1 && Math.hypot(entry.x - p.x, entry.y - p.y) > r + ZONE_PLAZA_CLEAR * 2
        && (!boss || Math.hypot(boss.x - p.x, boss.y - p.y) > r + ZONE_PLAZA_CLEAR * 1.5);
}

/* Trại lớn đặt trước, bầy nhỏ lấp phần còn lại; vị trí cố định theo id nơi chốn */
function zoneGenerate(loc) {
    const rand = zoneRand(zoneSeed(loc.id));
    const layout = loc.seatOnly ? ZONE_HALL_LAYOUT : ZONE_LAYOUT[loc.type] || ZONE_LAYOUT.wild;
    const out = [];
    const place = (kind, spec, n) => {
        for (let i = 0; i < n; i++) {
            const r = spec.r + rand() * spec.rJitter;
            for (let t = 0; t < ZONE_PLACE_TRIES; t++) {
                const p = { x: ZONE_EDGE + rand() * (SCENE_W - ZONE_EDGE * 2), y: ZONE_EDGE + rand() * (SCENE_H - ZONE_EDGE * 2) };
                if (!zonePlazaClear(p, r, loc) || out.some(z => Math.hypot(z.x - p.x, z.y - p.y) < z.r + r + ZONE_GAP)) continue;
                out.push({ id: `${loc.id}_${kind}${out.length}`, x: p.x, y: p.y, r, camp: kind === 'c', size: spec.size + Math.floor(rand() * (spec.sizeExtra + 1)) });
                break;
            }
        }
    };
    place('c', ZONE_CAMP, layout.camps);
    place('g', ZONE_GROUP, layout.groups);
    return out;
}

function actionZonesForLocation(locId) {
    const loc = LOCATIONS[locId];
    if (!loc || !(loc.enemies || []).length) return [];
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
    if (spec.order) return buildEnemy({ name: spec.name, kind: spec.kind, realmIndex: spec.realmIndex, realmStage: spec.realmStage, tier: spec.tier });
    const unit = buildEnemy({ name: spec.name, kind: spec.kind, realmIndex: spec.realmIndex, realmStage: spec.realmStage, tier: spec.tier });
    if (unit.realmIndex < state.realmIndex - 1) unit.xpMinutes *= UNDERLEVEL_XP_MULT;
    return unit;
}

/* Tu vi mỗi trận tính như một lần lùng sục cũ, để kinh tế không đổi */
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

function zoneBuildPack(leader, joiners, size) {
    const loc = currentLocation();
    const pack = Math.min(ZONE_PACK_MAX, Math.max(size || 1, 1 + joiners.length));
    const seconds = zoneHuntSeconds(pack);
    const specs = [leader, ...joiners].slice(0, pack);
    while (specs.length < pack) specs.push(zoneRollSpecies(loc));
    const queue = specs.slice();
    const enemy = spawnEnemyPack(() => {
        const spec = queue.shift();
        const unit = zoneBuildUnit(spec);
        return spec.order ? unit : zoneFinishUnit(unit, seconds);
    }, pack);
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
    if (typeof SCENE_W !== 'undefined' && (x < 20 || y < 20 || x > SCENE_W - 20 || y > SCENE_H - 20)) return true;
    if (typeof sceneDecorHit === 'function') return sceneDecorHit(x, y, ZONE_MONSTER_R - 8);
    if (typeof sceneState === 'undefined' || !sceneState.decor) return false;
    return sceneState.decor.some(d => Math.hypot(d.x - x, d.y - y) < d.r + ZONE_MONSTER_R - 8);
}

function zoneSpawn(zone, forceName = null) {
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
    return [loc.id, JSON.stringify(state.huntRange?.[loc.id] || null), wanted ? `${wanted.name}` : '', order ? `${order.name}:${order.realm}` : '', state.realmIndex, state.realmStage, loot].join('|');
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
    for (let i = have + pending; i < ZONE_QUEST_GUARANTEE; i++) {
        const zone = zoneState.zones[i % zoneState.zones.length];
        const spare = zoneState.monsters.find(m => m.zone === zone.id && m.name !== wanted.name && !m.order && !m.ent);
        if (spare) { zoneDiscard(spare); zoneState.monsters = zoneState.monsters.filter(m => m !== spare); }
        zoneSpawn(zone, wanted.name);
    }
}

function zoneRemove(m) {
    zoneDiscard(m);
    zoneState.monsters = zoneState.monsters.filter(x => x !== m);
    zoneState.respawns.push({ zone: m.zone, at: performance.now() + zoneRespawnDelay() * 1000, name: null });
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
    const want = zoneActiveBosses();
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

function zoneEngage(m) {
    if (!zoneCanEngage()) return;
    const size = Math.min(ZONE_PACK_MAX, Math.max(state.huntPackMin || 1, rollPackSize()));
    const joiners = zoneState.monsters
        .filter(o => o !== m && o.zone === m.zone && (o.realmIndex || 0) <= (m.realmIndex || 0) && Math.hypot(o.x - m.x, o.y - m.y) < ZONE_PACK_JOIN_R)
        .sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))
        .slice(0, size - 1);
    [m, ...joiners].forEach(zoneRemove);
    zoneStartFight(zoneBuildPack(m, joiners, size));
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
    if (zoneState.locId !== state.location) actionZonesReset();
    const s = sceneState;
    const wanted = name || zoneWanted(currentLocation())?.name;
    const pool = zoneState.monsters.filter(m => !wanted || m.name === wanted);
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
function zoneMoveMonster(m, zone, dt, player, aggro) {
    let tx = m.tx, ty = m.ty, speed = ZONE_WANDER_SPEED;
    const dp = Math.hypot(player.x - m.x, player.y - m.y);
    const inLeash = Math.hypot(player.x - zone.x, player.y - zone.y) < zone.r + ZONE_LEASH;
    if (aggro && dp < ZONE_NOTICE_R && inLeash) {
        tx = player.x; ty = player.y; speed = ZONE_CHASE_SPEED;
    } else {
        m.wait -= dt;
        const arrived = Math.hypot(m.tx - m.x, m.ty - m.y) < 6;
        if (arrived && m.wait <= 0) {
            const p = zoneSpawnPoint(zone);
            m.tx = p.x; m.ty = p.y; m.wait = 1 + Math.random() * 3;
        }
        if (arrived) { m.moving = false; return; }
        tx = m.tx; ty = m.ty;
    }
    const dx = tx - m.x, dy = ty - m.y, len = Math.hypot(dx, dy) || 1;
    const step = Math.min(len, speed * dt);
    const nx = m.x + dx / len * step, ny = m.y + dy / len * step;
    m.moving = step > 0.01;
    if (Math.abs(dx) > 1) m.facing = dx < 0 ? -1 : 1;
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
    if (field) {
        zoneState.monsters.forEach(m => { if (!m.engaged && zones[m.zone]) zoneMoveMonster(m, zones[m.zone], dt, player, false); });
        zoneState.bosses.forEach(b => {
            if (b.fighting) return;
            b.x = b.homeX + Math.sin(now / 1400 + b.phase) * 14;
            b.facing = player.x < b.x ? -1 : 1;
        });
        return;
    }
    const aggro = zoneCanEngage();
    zoneState.monsters.forEach(m => { if (zones[m.zone]) zoneMoveMonster(m, zones[m.zone], dt, player, aggro); });
    zoneState.bosses.forEach(b => {
        b.x = b.homeX + Math.sin(now / 1400 + b.phase) * 14;
        b.facing = player.x < b.x ? -1 : 1;
    });
    if (!aggro) return;
    const boss = zoneState.bosses.find(b => Math.hypot(b.x - player.x, b.y - player.y) < ZONE_TOUCH_R + ZONE_BOSS_R - ZONE_MONSTER_R);
    if (boss) return zoneEngageBoss(boss);
    const touched = zoneState.monsters.find(m => Math.hypot(m.x - player.x, m.y - player.y) < ZONE_TOUCH_R);
    if (touched) zoneEngage(touched);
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
    const text = `${m.name} · ${REALMS[m.realmIndex] || ''}`;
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
