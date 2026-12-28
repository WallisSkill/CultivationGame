/* ===========================================================
   ĐI ĐƯỜNG THỜI GIAN THỰC — tự đi trên Thiên Hạ Đồ theo đường nối.
   Luyện Khí đi bộ, Trúc Cơ ngự kiếm, Tán Tiên tự bay. Cổng giới vẫn đi theo giờ.
   Dịch chuyển chỉ ở Đài Dịch Chuyển; chưa có quyền tự dịch chuyển thì trả linh thạch.
=========================================================== */
const TRAVEL_MODES = {
    walk: { name: 'Đi bộ', icon: '🚶', realm: 0, speed: 4 },
    sword: { name: 'Ngự kiếm phi hành', icon: '🗡️', realm: 1, speed: 10 },
    step: { name: 'Đạp không', icon: '🌬️', realm: 7, speed: 16 },
    fly: { name: 'Tự bay', icon: '🌬️', realm: 9, speed: 25 }
};
const TRAVEL_MODE_ORDER = ['walk', 'sword', 'step', 'fly'];
const TRAVEL_NODE_R = 26;
const TRAVEL_ROAD_W = 14;
const TRAVEL_ARRIVE_R = 12;
const TRAVEL_ARM_R = 40;
const TRAVEL_BARRIER_GAP = 14;
const TRAVEL_BG_SCALE = 1.6;
const TRAVEL_VIEW_W = 620;
const TRAVEL_VIEW_H = 380;
const TRAVEL_ZOOM_MIN = 0.8;
const TRAVEL_ZOOM_MAX = 2.6;
const TRAVEL_MAX_DT = 0.05;
const TRAVEL_TEST_SPEED_CAP = 30;
const TRAVEL_PARTICLE_CAP = 320;
const TRAVEL_CLICK_STOP = 4;
/* Dịch chuyển trả phí: mỗi chặng chuẩn 250 điểm bản đồ tốn một mốc linh thạch của cảnh giới */
const PAID_TELEPORT_GOLD_REFS = 1;
const TELEPORT_PLATFORM = { x: 930, y: 815 };
const GATE_SPOT = { x: 470, y: 815 };
const TELEPORT_BEAM_MS = 900;
const TELEPORT_GLOW_NEAR = 260;
const INK_PAPER = ['#3b3832', '#26241f'];
const INK_DARK = '14,14,13';
const INK_LIGHT = '226,218,200';

const actionTravel = {
    open: false, world: null, x: 0, y: 0, at: null, armed: false, mode: 'walk', facing: 1, moving: false,
    keys: new Set(), goal: null, target: null, route: null, region: null, particles: [], eventClock: 0,
    canvas: null, g: null, raf: 0, last: 0, zoom: 1, cam: { x: 0, y: 0 }, bg: new Map(), hudKey: '', modeAt: 0, msg: null
};

const teleportFx = { beam: null, arrive: null, busy: false };

/* ---------- phương thức di chuyển ---------- */
function travelModesOpen() {
    const realm = state.realmIndex || 0;
    if (typeof bayMortal === 'function' && bayMortal()) return ['walk'];
    /* Ngự kiếm phải tập vững, đạp không phải lĩnh ngộ rồi mới đi đường dài được */
    const known = { sword: () => baySteady(), step: () => bayStepKnown() };
    return TRAVEL_MODE_ORDER.filter(id => realm >= TRAVEL_MODES[id].realm && (typeof bayMode !== 'function' || !known[id] || known[id]()));
}

function travelModeNow() {
    const open = travelModesOpen();
    return open.includes(state.travelMode) ? state.travelMode : open[open.length - 1];
}

function actionTravelToggleMode() {
    const open = travelModesOpen();
    const next = open[(open.indexOf(travelModeNow()) + 1) % open.length];
    if (next === travelModeNow()) return;
    state.travelMode = next;
    actionTravel.mode = next;
    actionTravel.modeAt = performance.now();
    travelPuff(actionTravel.x, actionTravel.y, next === 'walk' ? 'land' : 'takeoff');
    showToast(`${TRAVEL_MODES[next].icon} ${TRAVEL_MODES[next].name}`, 'info');
    actionTravelRefreshHud(true);
}

/* Cùng hệ số với đi đường cũ: cảnh giới trong cõi, giày, danh vọng khu vực */
function travelSpeedMult() {
    const test = Math.min(TRAVEL_TEST_SPEED_CAP, Math.max(1, state.testSpeed || 1));
    return travelSpeed() / renownTravelMult(state.location) * test;
}

function travelPixelsPerSecond() {
    return TRAVEL_MODES[actionTravel.mode].speed * travelSpeedMult();
}

/* ---------- đồ thị đường đi ---------- */
function travelNodeOpen(id) {
    return id === state.location || canEnterLocation(id);
}

function travelSlowLink(to) {
    const s = absoluteLegSeconds(to);
    return s != null && s > INSTANT_LEG_SECONDS;
}

function travelBuildRegion(worldId) {
    const locs = Object.values(LOCATIONS).filter(l => l.world === worldId);
    const nodes = locs.map(l => ({ id: l.id, x: l.x, y: l.y, open: travelNodeOpen(l.id) }));
    const segs = [], barriers = [], timed = [], seen = new Set();
    locs.forEach(a => a.links.forEach(bid => {
        const b = LOCATIONS[bid];
        const key = [a.id, bid].sort().join('|');
        if (!b || b.world !== worldId || seen.has(key)) return;
        seen.add(key);
        const openA = travelNodeOpen(a.id), openB = travelNodeOpen(bid);
        if (travelSlowLink(bid) || travelSlowLink(a.id)) { timed.push({ a: a.id, b: bid }); return; }
        if (!openA && !openB) { timed.push({ a: a.id, b: bid, locked: true }); return; }
        let ax = a.x, ay = a.y, bx = b.x, by = b.y;
        const len = Math.hypot(bx - ax, by - ay) || 1;
        const cut = (TRAVEL_NODE_R + TRAVEL_BARRIER_GAP) / len;
        if (!openB) { bx = b.x + (a.x - b.x) * cut; by = b.y + (a.y - b.y) * cut; barriers.push({ x: bx, y: by, angle: Math.atan2(b.y - a.y, b.x - a.x), id: bid }); }
        if (!openA) { ax = a.x + (b.x - a.x) * cut; ay = a.y + (b.y - a.y) * cut; barriers.push({ x: ax, y: ay, angle: Math.atan2(a.y - b.y, a.x - b.x), id: a.id }); }
        segs.push({ ax, ay, bx, by, a: a.id, b: bid });
    }));
    return { world: worldId, nodes, segs, barriers, timed };
}

function travelClosest(seg, x, y) {
    const dx = seg.bx - seg.ax, dy = seg.by - seg.ay;
    const t = Math.max(0, Math.min(1, ((x - seg.ax) * dx + (y - seg.ay) * dy) / (dx * dx + dy * dy || 1)));
    return { x: seg.ax + dx * t, y: seg.ay + dy * t };
}

function travelInRegion(x, y) {
    const r = actionTravel.region;
    if (r.nodes.some(n => n.open && Math.hypot(n.x - x, n.y - y) <= TRAVEL_NODE_R)) return true;
    return r.segs.some(s => { const c = travelClosest(s, x, y); return Math.hypot(c.x - x, c.y - y) <= TRAVEL_ROAD_W; });
}

function travelNearestInside(x, y) {
    const r = actionTravel.region;
    let best = null, bestD = Infinity;
    const offer = (cx, cy, lim) => {
        const d = Math.hypot(x - cx, y - cy);
        const p = d <= lim ? { x, y } : { x: cx + (x - cx) / d * (lim - 0.5), y: cy + (y - cy) / d * (lim - 0.5) };
        const dd = Math.hypot(p.x - x, p.y - y);
        if (dd < bestD) { bestD = dd; best = p; }
    };
    r.nodes.forEach(n => { if (n.open) offer(n.x, n.y, TRAVEL_NODE_R); });
    r.segs.forEach(s => { const c = travelClosest(s, x, y); offer(c.x, c.y, TRAVEL_ROAD_W); });
    return best;
}

function travelResolve(x, y, nx, ny, step) {
    if (travelInRegion(nx, ny)) return { x: nx, y: ny };
    const q = travelNearestInside(nx, ny);
    if (!q) return { x, y };
    const dx = q.x - x, dy = q.y - y, len = Math.hypot(dx, dy);
    if (len < 1e-4) return { x, y };
    const slide = { x: x + dx / len * step * 0.95, y: y + dy / len * step * 0.95 };
    if (travelInRegion(slide.x, slide.y)) return slide;
    return travelInRegion(q.x, q.y) ? q : { x, y };
}

/* ---------- mở / đóng Thiên Hạ Đồ ---------- */
function actionTravelOpen(targetId = null) {
    if (owOn(currentLocation())) return OpenMap.open(targetId);
    if (!requireFree()) return false;
    const here = currentLocation();
    if (!here.links.length && !travelTimedLinks(here.id).length) {
        showToast('Nơi này không có đường đi. Hãy dùng Đài Dịch Chuyển.', 'info');
        return false;
    }
    if (typeof standUp === 'function') standUp();
    const T = actionTravel;
    T.open = true;
    T.world = here.world;
    T.x = here.x;
    T.y = here.y;
    T.at = here.id;
    T.armed = false;
    T.goal = null;
    T.auto = false;
    T.keys.clear();
    T.mode = travelModeNow();
    T.eventClock = 0;
    T.region = travelBuildRegion(T.world);
    actionTravelSetTarget(targetId);
    if (typeof setWorldView === 'function') setWorldView('map');
    actionTravelMountUi();
    if (T.mode !== 'walk') travelPuff(T.x, T.y, 'takeoff');
    T.last = performance.now();
    cancelAnimationFrame(T.raf);
    T.raf = requestAnimationFrame(travelFrame);
    return true;
}

function actionTravelClose(enterScene = true) {
    const T = actionTravel;
    if (!T.open) return;
    T.open = false;
    T.keys.clear();
    cancelAnimationFrame(T.raf);
    actionTravelUnmountUi();
    if (enterScene && typeof setWorldView === 'function') setWorldView('scene');
}

function actionTravelSetTarget(id) {
    const T = actionTravel;
    T.target = id && id !== state.location ? id : null;
    T.route = T.target ? findPath(state.location, T.target) : null;
    if (T.target && !T.route) T.target = null;
    actionTravelRefreshHud(true);
}

/* Thay cho travelTo: chỉ đường trên Thiên Hạ Đồ rồi tự đi */
function actionTravelTo(id) {
    if (!requireFree()) return;
    if (id === state.location && !(owOn() && !OpenWorld.reached(id))) return;
    if (huVoStep(id)) return;
    if (owOn(currentLocation()) && sceneState.room) PhuTrong.leave();
    if (owOn() && LOCATIONS[id].world === currentLocation().world) {
        if (OpenWorld.goTo(id)) { log(`🧭 Đặt mốc tới ${LOCATIONS[id].name}, tự đi theo đường mòn. Tự di chuyển thì thôi dẫn, mốc vẫn còn.`); showToast(`Đang đi tới ${LOCATIONS[id].name}`, 'info'); }
        return;
    }
    const route = findPath(state.location, id);
    if (!route) { showToast('Chưa có đường tới đó.', 'warn'); return; }
    const gate = route.path.find((p, i) => i < route.path.length - 1 && LOCATIONS[route.path[i + 1]].world !== LOCATIONS[p].world);
    /* Cổng giới ở nơi khác cùng cõi: đi bộ tới đó trước */
    if (owOn() && gate && (gate !== state.location || !OpenWorld.reached(gate))) { if (OpenWorld.goTo(gate)) log(`🧭 Đường tới ${LOCATIONS[id].name} qua cổng tại ${LOCATIONS[gate].name}.`); return; }
    if (gate === state.location) {
        const next = route.path[route.path.indexOf(gate) + 1];
        return actionTravelCrossGate(next);
    }
    if (!actionTravel.open) { if (!actionTravelOpen(id)) return; }
    else actionTravelSetTarget(id);
    actionTravel.auto = true;
    log(`🧭 Chỉ đường tới ${LOCATIONS[id].name}${gate ? `, qua cổng tại ${LOCATIONS[gate].name}` : ''}.`);
}

function actionTravelEnter() {
    actionTravelClose(true);
}

function travelStandingNode() {
    const T = actionTravel;
    const node = T.region?.nodes.find(n => n.open && Math.hypot(n.x - T.x, n.y - T.y) <= TRAVEL_NODE_R + 4);
    return node ? node.id : null;
}

/* ---------- cổng giới và đường dài vẫn tính giờ ---------- */
function travelTimedLinks(from) {
    if (!LOCATIONS[from]) return [];
    return neighbors(from).filter(to => LOCATIONS[from].gate?.to === to || travelSlowLink(to)).map(to => {
        const route = findPath(from, to);
        return route && route.path.length === 2 ? { to, seconds: route.seconds, gate: LOCATIONS[from].gate?.to === to } : null;
    }).filter(Boolean);
}

function actionTravelCrossGate(to) {
    if (!requireFree()) return;
    if (huVoStep(to)) return;
    const link = travelTimedLinks(state.location).find(l => l.to === to);
    const route = link && findPath(state.location, to);
    if (!route) { showToast('Chưa qua được lối này.', 'warn'); return; }
    actionTravelClose(true);
    beginRoute(to, route);
    log(`🌉 Lên đường tới ${LOCATIONS[to].name}, mất ${formatRealDuration(route.seconds)}. Trên đường không thể tu luyện.`);
}

/* ---------- tới một địa điểm ---------- */
function travelArrive(id) {
    const T = actionTravel;
    T.at = id;
    T.armed = false;
    if (id === state.location) { actionTravelRefreshHud(true); return; }
    state.location = id;
    travelPuff(T.x, T.y, 'land');
    log(`📍 Đã tới ${LOCATIONS[id].name}.`);
    checkArrival();
    if (!T.open) return;
    if (typeof setWorldView === 'function') setWorldView('map');
    T.region = travelBuildRegion(T.world);
    if (T.target === id) {
        T.target = null;
        T.route = null;
        T.auto = false;
        showToast(`Đã tới ${LOCATIONS[id].name}. ${touchUI() ? 'Chạm nút bên dưới để vào.' : 'Nhấn E để vào.'}`, 'info');
    } else if (T.target) {
        T.route = findPath(state.location, T.target);
    }
    actionTravelRefreshHud(true);
}

/* Có chuyện bên ngoài đổi chỗ đứng (dịch chuyển, được đưa đi, về Hư Vô Cung) */
function travelSyncExternal() {
    const T = actionTravel;
    if (state.activity?.type === 'travel') return actionTravelClose(true);
    if (state.location === T.at) return;
    const loc = currentLocation();
    if (loc.world !== T.world) return actionTravelClose(true);
    T.x = loc.x;
    T.y = loc.y;
    T.at = loc.id;
    T.armed = false;
    T.region = travelBuildRegion(T.world);
    actionTravelRefreshHud(true);
}

/* ---------- kỳ ngộ trên đường, như đi đường cũ ---------- */
function travelRoadEvents(realDt) {
    const T = actionTravel;
    if ((state.realmIndex || 0) >= TELEPORT_MIN_REALM.thanh) return;
    T.eventClock += realDt;
    if (T.eventClock < ROAD_EVENT_INTERVAL) return;
    T.eventClock -= ROAD_EVENT_INTERVAL;
    if (Math.random() >= roadEventChance()) return;
    const roll = Math.random();
    const type = roll < 0.10 + totalLuck() ? 'master' : (roll < 0.55 ? 'item' : 'bandit');
    if (type !== 'master' || !T.target || !T.route) return triggerRoadEvent(type === 'master' ? 'item' : type);
    const dest = LOCATIONS[T.target];
    const last = [...T.route.path].reverse().find(id => LOCATIONS[id].world === T.world && travelNodeOpen(id));
    if (!last || last === state.location) return triggerRoadEvent('item');
    playDialogue([['narr', `Một vị cao nhân cưỡi mây đi ngang, phất tay áo: "Thuận đường, ta đưa ngươi một đoạn." Chớp mắt ngươi đã đứng tại ${LOCATIONS[last].name}.`]]);
    log(`🌤️ Gặp cao nhân, được đưa thẳng tới ${LOCATIONS[last].name}.`);
    T.x = LOCATIONS[last].x;
    T.y = LOCATIONS[last].y;
    travelArrive(last);
    if (last !== dest.id) actionTravelSetTarget(dest.id);
}

/* ---------- vòng lặp ---------- */
function travelInput() {
    const k = actionTravel.keys;
    let dx = 0, dy = 0;
    if (k.has('a') || k.has('arrowleft')) dx -= 1;
    if (k.has('d') || k.has('arrowright')) dx += 1;
    if (k.has('w') || k.has('arrowup')) dy -= 1;
    if (k.has('s') || k.has('arrowdown')) dy += 1;
    return { dx, dy };
}

function travelBlockedReason() {
    if (window._battleActive || (typeof ActionArena !== 'undefined' && ActionArena.running)) return 'Đang giao chiến';
    if (state.activity) return `Đang bận: ${state.activity.label}`;
    if (state.dead) return 'Đã tọa hóa';
    return '';
}

function travelStep(dt, realDt) {
    const T = actionTravel;
    T.msg = travelBlockedReason();
    if (T.msg) { T.moving = false; return; }
    let { dx, dy } = travelInput();
    if (dx || dy) { T.goal = null; T.auto = false; }
    const auto = !dx && !dy ? travelAutoGoal() : null;
    if (auto) {
        dx = auto.x - T.x;
        dy = auto.y - T.y;
        if (Math.hypot(dx, dy) < 0.5) dx = dy = 0;
    } else if (!dx && !dy && T.goal) {
        dx = T.goal.x - T.x;
        dy = T.goal.y - T.y;
        if (Math.hypot(dx, dy) < TRAVEL_CLICK_STOP) { T.goal = null; dx = dy = 0; }
    }
    const len = Math.hypot(dx, dy);
    if (!len) { T.moving = false; return; }
    const step = travelPixelsPerSecond() * dt;
    const next = travelResolve(T.x, T.y, T.x + dx / len * step, T.y + dy / len * step, step);
    const moved = Math.hypot(next.x - T.x, next.y - T.y);
    if (Math.abs(next.x - T.x) > 0.01) T.facing = next.x < T.x ? -1 : 1;
    T.x = next.x;
    T.y = next.y;
    T.moving = moved > 0.001;
    if (!T.moving && T.goal) T.goal = null;
    if (!T.moving) return;
    travelTrail(dt);
    travelRoadEvents(realDt);
    const atNode = T.region.nodes.find(n => n.id === T.at);
    if (!T.armed && (!atNode || Math.hypot(atNode.x - T.x, atNode.y - T.y) > TRAVEL_ARM_R)) T.armed = true;
    if (!T.armed) return;
    const hit = T.region.nodes.find(n => n.open && Math.hypot(n.x - T.x, n.y - T.y) < TRAVEL_ARRIVE_R);
    if (hit) travelArrive(hit.id);
}

function travelFrame(now) {
    const T = actionTravel;
    if (!T.open) return;
    T.raf = requestAnimationFrame(travelFrame);
    const realDt = Math.min(TRAVEL_MAX_DT, (now - T.last) / 1000 || 0);
    T.last = now;
    travelSyncExternal();
    if (!T.open) return;
    if (T.mode !== travelModeNow()) T.mode = travelModeNow();
    travelStep(realDt, realDt);
    travelUpdateParticles(realDt);
    travelDraw(now);
    actionTravelRefreshHud(false);
}

function actionTravelKey(event, down) {
    const T = actionTravel;
    if (!T.open || (typeof isTypingTarget === 'function' && isTypingTarget(event.target))) return;
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        if (down) T.keys.add(key); else T.keys.delete(key);
        event.preventDefault();
        return;
    }
    if (!down || event.repeat) return;
    if (key === 'q') actionTravelToggleMode();
    else if (key === 'e' || key === 'enter') { if (travelStandingNode()) actionTravelEnter(); }
    else if (key === 'escape') actionTravelEnter();
}

function actionTravelPointer(event) {
    const T = actionTravel;
    if (!T.canvas) return;
    const rect = T.canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left, sy = event.clientY - rect.top;
    const wx = T.cam.x + sx / T.zoom, wy = T.cam.y + sy / T.zoom;
    const node = T.region.nodes.find(n => Math.hypot(n.x - wx, n.y - wy) < TRAVEL_NODE_R);
    if (node && node.id !== state.location && findPath(state.location, node.id)) {
        actionTravelSetTarget(node.id);
        T.auto = true;
        T.goal = null;
        return;
    }
    T.auto = false;
    T.goal = { x: wx, y: wy };
}

/* Tự đi theo đường đã chỉ: tới nút kế tiếp trên lộ trình, bấm phím là thôi tự đi */
function travelAutoGoal() {
    const T = actionTravel;
    if (!T.auto || !T.route) return null;
    const path = T.route.path;
    const i = path.indexOf(state.location);
    /* Đã rời nút đang đứng thì đi tiếp tới nút sau, không quay về (trước đây ra khỏi bán kính nút là bị kéo ngược lại, đứng rung tại chỗ) */
    const nextId = path[i + 1];
    const next = nextId && LOCATIONS[nextId];
    if (!next || next.world !== T.world || !travelNodeOpen(nextId)) { T.auto = false; return null; }
    return { x: next.x, y: next.y };
}

/* ---------- hạt: vệt kiếm, hào quang bay, bụi cất cánh ---------- */
function travelParticle(p) {
    const list = actionTravel.particles;
    if (list.length >= TRAVEL_PARTICLE_CAP) list.shift();
    list.push(p);
}

function travelPuff(x, y, kind) {
    if (typeof ActionFx !== 'undefined' && typeof ActionFx.spawn === 'function' && actionTravel.open) {
        const s = travelToScreen(x, y);
        try { ActionFx.spawn(kind === 'land' ? 'dodge' : 'levelup', s.x, s.y, { color: '#d8cfb8' }); } catch (e) { }
    }
    for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 14;
        travelParticle({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, life: 0.7 + Math.random() * 0.4, max: 1.1, r: 2 + Math.random() * 3, kind: 'puff' });
    }
}

function travelTrail(dt) {
    const T = actionTravel;
    if (T.mode === 'walk') {
        if (Math.random() < dt * 6) travelParticle({ x: T.x - T.facing * 2, y: T.y, vx: -T.facing * 3, vy: -1, life: 0.5, max: 0.5, r: 1.5, kind: 'dust' });
        return;
    }
    const n = T.mode === 'fly' ? 3 : 1;
    for (let i = 0; i < n; i++) {
        if (Math.random() > dt * (T.mode === 'fly' ? 40 : 18)) continue;
        travelParticle({ x: T.x - T.facing * (4 + Math.random() * 4), y: T.y - (T.mode === 'fly' ? 6 : 1) + (Math.random() - 0.5) * 4, vx: -T.facing * (6 + Math.random() * 6), vy: (Math.random() - 0.5) * 2, life: 0.6, max: 0.6, r: T.mode === 'fly' ? 3 : 1.6, kind: T.mode });
    }
}

function travelUpdateParticles(dt) {
    actionTravel.particles = actionTravel.particles.filter(p => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        return p.life > 0;
    });
}

/* ---------- vẽ Thiên Hạ Đồ kiểu tranh thủy mặc ---------- */
function travelMix(hexA, hexB, t) {
    const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
    const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

function travelRand(seed) {
    let v = seed % 2147483647 || 1;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

function travelSegDist(x, y, a, b) {
    const s = { ax: a.x, ay: a.y, bx: b.x, by: b.y };
    const c = travelClosest(s, x, y);
    return Math.hypot(c.x - x, c.y - y);
}

function inkMountain(g, x, y, w, h, near, rand) {
    const peaks = 2 + Math.floor(rand() * 3);
    const pts = [[x - w / 2, y]];
    for (let i = 0; i < peaks; i++) {
        const t = (i + 0.5) / peaks;
        const ph = h * (0.55 + rand() * 0.45) * (1 - Math.abs(t - 0.5) * 0.7);
        pts.push([x - w / 2 + w * (t - 0.25 / peaks), y - ph * 0.7]);
        pts.push([x - w / 2 + w * t, y - ph]);
    }
    pts.push([x + w / 2, y]);
    const grad = g.createLinearGradient(0, y - h, 0, y);
    grad.addColorStop(0, `rgba(${INK_DARK},${0.42 + near * 0.3})`);
    grad.addColorStop(0.6, `rgba(${INK_DARK},${0.16 + near * 0.12})`);
    grad.addColorStop(1, `rgba(${INK_DARK},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
        const [px, py] = pts[i - 1], [cx, cy] = pts[i];
        g.quadraticCurveTo(px + (cx - px) * 0.5 + (rand() - 0.5) * 6, py + (cy - py) * 0.5 + (rand() - 0.5) * 6, cx, cy);
    }
    g.closePath();
    g.fill();
    g.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
        g.strokeStyle = `rgba(${INK_DARK},${0.25 + near * 0.35 - pass * 0.07})`;
        g.lineWidth = 0.8 + rand() * 1.6 + near;
        g.beginPath();
        g.moveTo(pts[1][0] - w * 0.18, y - h * 0.15 + rand() * 4);
        for (let i = 1; i < pts.length - 1; i++) g.lineTo(pts[i][0] + (rand() - 0.5) * 2.5, pts[i][1] + (rand() - 0.5) * 2.5);
        g.stroke();
    }
    g.strokeStyle = `rgba(${INK_DARK},${0.18 + near * 0.15})`;
    g.lineWidth = 0.8;
    for (let i = 0; i < 4 + near * 4; i++) {
        const sx = x - w * 0.3 + rand() * w * 0.6, sy = y - h * (0.15 + rand() * 0.45);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + 4 + rand() * 5, sy + 6 + rand() * 6);
        g.stroke();
    }
}

function inkRiver(g, rand, W, H) {
    const vertical = rand() < 0.5;
    const pts = [];
    const n = 6;
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        pts.push(vertical ? { x: W * (0.15 + rand() * 0.7), y: t * H } : { x: t * W, y: H * (0.2 + rand() * 0.6) });
    }
    const path = () => {
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        g.lineTo(pts[n].x, pts[n].y);
    };
    g.lineCap = 'round';
    g.lineJoin = 'round';
    [[30, `rgba(${INK_LIGHT},.05)`], [16, `rgba(${INK_LIGHT},.08)`], [7, `rgba(${INK_LIGHT},.10)`]].forEach(([w, c]) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        path();
        g.stroke();
    });
    [-8, 8].forEach(off => {
        g.save();
        g.translate(vertical ? off : 0, vertical ? 0 : off);
        g.strokeStyle = `rgba(${INK_DARK},.22)`;
        g.lineWidth = 1.1;
        path();
        g.stroke();
        g.restore();
    });
}

function inkSeal(g, text, x, y) {
    const words = text.split(' ');
    const size = 18;
    const h = words.length * size + 10;
    g.fillStyle = 'rgba(150,38,28,.78)';
    g.fillRect(x, y - h, 74, h);
    g.strokeStyle = 'rgba(235,215,190,.5)';
    g.lineWidth = 1;
    g.strokeRect(x + 3, y - h + 3, 68, h - 6);
    g.fillStyle = 'rgba(240,226,206,.92)';
    g.font = `bold ${size - 3}px serif`;
    g.textAlign = 'center';
    words.forEach((w, i) => g.fillText(w, x + 37, y - h + 6 + size * (i + 0.8)));
}

function travelBackground(worldId) {
    /* Bản vẽ tay (scenerymap.js); ảnh chưa tải xong thì tạm dùng nét mực bên dưới */
    const painted = typeof SceneryMap !== 'undefined' ? SceneryMap.world(worldId) : null;
    if (painted) return painted;
    const cached = actionTravel.bg.get(worldId);
    if (cached) return cached;
    const tier = WORLD_TIERS.find(w => w.id === worldId);
    const W = tier.mapW || MAP_W, H = tier.mapH || MAP_H;
    const S = TRAVEL_BG_SCALE;
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * S);
    c.height = Math.ceil(H * S);
    const g = c.getContext('2d');
    g.scale(S, S);
    const pal = tier.palette;
    const paper = g.createLinearGradient(0, 0, W, H);
    paper.addColorStop(0, travelMix(INK_PAPER[0], pal[1], 0.18));
    paper.addColorStop(1, travelMix(INK_PAPER[1], pal[0], 0.2));
    g.fillStyle = paper;
    g.fillRect(0, 0, W, H);
    const rand = travelRand(7919 * (worldIndex(worldId) + 3));
    for (let i = 0; i < W * H / 500; i++) {
        g.fillStyle = rand() < 0.5 ? `rgba(${INK_LIGHT},.035)` : `rgba(${INK_DARK},.05)`;
        g.fillRect(rand() * W, rand() * H, 1 + rand() * 1.5, 1 + rand() * 1.5);
    }
    for (let i = 0; i < 7; i++) {
        g.fillStyle = `rgba(${INK_LIGHT},.04)`;
        g.beginPath();
        g.ellipse(rand() * W, rand() * H, 160 + rand() * 260, 30 + rand() * 50, 0, 0, Math.PI * 2);
        g.fill();
    }
    const locs = Object.values(LOCATIONS).filter(l => l.world === worldId);
    const roads = [];
    const seen = new Set();
    locs.forEach(a => a.links.forEach(bid => {
        const b = LOCATIONS[bid];
        const key = [a.id, bid].sort().join('|');
        if (b && b.world === worldId && !seen.has(key)) { seen.add(key); roads.push([a, b]); }
    }));
    const rivers = 1 + Math.floor(rand() * 2);
    for (let i = 0; i < rivers; i++) inkRiver(g, rand, W, H);
    const clear = (x, y, pad) => locs.every(l => Math.hypot(l.x - x, l.y - y) > 60 + pad) && roads.every(([a, b]) => travelSegDist(x, y, a, b) > 22 + pad * 0.5);
    const mounts = [];
    for (let i = 0; i < W * H / 9000; i++) {
        const w = 40 + rand() * 80, x = rand() * W, y = 20 + rand() * (H - 10);
        if (clear(x, y - w * 0.3, w * 0.3)) mounts.push({ x, y, w, h: w * (0.5 + rand() * 0.5) });
    }
    mounts.sort((a, b) => a.y - b.y).forEach(m => inkMountain(g, m.x, m.y, m.w, m.h, m.y / H, rand));
    for (let i = 0; i < W * H / 14000; i++) {
        const x = rand() * W, y = rand() * H;
        if (!clear(x, y, 0)) continue;
        for (let k = 0; k < 6; k++) {
            g.fillStyle = `rgba(${INK_DARK},${0.25 + rand() * 0.3})`;
            g.beginPath();
            g.ellipse(x + (rand() - 0.5) * 16, y + (rand() - 0.5) * 8, 1.5 + rand() * 2.5, 1 + rand() * 1.5, rand(), 0, Math.PI * 2);
            g.fill();
        }
    }
    g.lineCap = 'round';
    roads.forEach(([a, b]) => {
        g.strokeStyle = `rgba(${INK_LIGHT},.13)`;
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        for (let k = 0; k < 4; k++) {
            g.strokeStyle = `rgba(${INK_DARK},${0.12 + rand() * 0.12})`;
            g.lineWidth = 1 + rand() * 2.5;
            const j = () => (rand() - 0.5) * 7;
            g.beginPath();
            g.moveTo(a.x + j(), a.y + j());
            g.quadraticCurveTo((a.x + b.x) / 2 + j() * 2, (a.y + b.y) / 2 + j() * 2, b.x + j(), b.y + j());
            g.stroke();
        }
    });
    const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    inkSeal(g, tier.name, W - 100, H - 24);
    const out = { canvas: c, W, H };
    actionTravel.bg.set(worldId, out);
    return out;
}

function travelToScreen(x, y) {
    const T = actionTravel;
    return { x: (x - T.cam.x) * T.zoom, y: (y - T.cam.y) * T.zoom };
}

function travelFitCanvas() {
    const T = actionTravel;
    const c = T.canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth || window.innerWidth, h = c.clientHeight || window.innerHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
    }
    T.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
}

function travelCamera(w, h, W, H) {
    const T = actionTravel;
    T.zoom = Math.max(TRAVEL_ZOOM_MIN, Math.min(TRAVEL_ZOOM_MAX, Math.min(w / TRAVEL_VIEW_W, h / TRAVEL_VIEW_H)));
    /* Màn dọc: phóng thêm vừa đủ để bản đồ phủ kín chiều cao, không hở dải trống */
    T.zoom = Math.min(TRAVEL_ZOOM_MAX, Math.max(T.zoom, h / H, w / W));
    const vw = w / T.zoom, vh = h / T.zoom;
    T.cam.x = vw >= W ? (W - vw) / 2 : Math.max(0, Math.min(W - vw, T.x - vw / 2));
    T.cam.y = vh >= H ? (H - vh) / 2 : Math.max(0, Math.min(H - vh, T.y - vh / 2));
}

function travelQuestPlaces() {
    const out = new Set();
    (state.questActive || []).forEach(rt => {
        const step = questStep(rt);
        if (step) stepLocations(step).forEach(id => out.add(id));
    });
    return out;
}

function travelDrawRoute(g, now) {
    const T = actionTravel;
    if (!T.route) return;
    const pts = T.route.path.filter(id => LOCATIONS[id].world === T.world).map(id => travelToScreen(LOCATIONS[id].x, LOCATIONS[id].y));
    if (pts.length < 2) return;
    g.save();
    g.strokeStyle = 'rgba(176,52,38,.75)';
    g.lineWidth = 3;
    g.setLineDash([10, 8]);
    g.lineDashOffset = -now / 40;
    g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
    g.stroke();
    g.restore();
}

function travelDrawNodes(g, now, w, h) {
    const T = actionTravel;
    const quests = travelQuestPlaces();
    T.region.timed.forEach(link => {
        const a = travelToScreen(LOCATIONS[link.a].x, LOCATIONS[link.a].y), b = travelToScreen(LOCATIONS[link.b].x, LOCATIONS[link.b].y);
        g.save();
        g.strokeStyle = link.locked ? 'rgba(90,86,80,.5)' : 'rgba(200,170,110,.45)';
        g.setLineDash([3, 7]);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        g.restore();
    });
    T.region.barriers.forEach(bar => {
        const p = travelToScreen(bar.x, bar.y);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(bar.angle + Math.PI / 2);
        g.strokeStyle = 'rgba(160,48,36,.85)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-12, 0);
        g.lineTo(12, 0);
        g.stroke();
        g.restore();
    });
    T.region.nodes.forEach(n => {
        const loc = LOCATIONS[n.id];
        const p = travelToScreen(n.x, n.y);
        if (p.x < -80 || p.y < -80 || p.x > w + 80 || p.y > h + 80) return;
        const here = n.id === state.location;
        const r = TRAVEL_NODE_R * Math.min(1.3, T.zoom);
        const tall = typeof SceneryMap !== 'undefined' && T.painted ? SceneryMap.drawLandmark(g, loc, p.x, p.y, T.zoom, n.open) : false;
        if (tall !== false) {
            /* Vật mốc vẽ tay, vòng vàng dưới chân nơi đang đứng và nơi muốn tới, tên trên thẻ tối */
            const pulse = 0.5 + 0.5 * Math.sin(now / 300);
            if (here || n.id === T.target) { g.strokeStyle = here ? `rgba(255,222,140,${0.65 + pulse * 0.35})` : `rgba(224,74,52,${0.6 + pulse * 0.4})`; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y + 4, r * 1.25 + pulse * 4, (r * 1.25 + pulse * 4) * 0.46, 0, 0, Math.PI * 2); g.stroke(); }
            const fs = Math.round(12 + T.zoom * 1.6), label = loc.name;
            g.font = `600 ${fs}px 'Be Vietnam Pro', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
            const tw = g.measureText(label).width + (n.open ? 18 : 34), th = fs + 9, ty = p.y + 16 * T.zoom + th / 2;
            g.beginPath(); g.moveTo(p.x - tw / 2 + 6, ty - th / 2); g.arcTo(p.x + tw / 2, ty - th / 2, p.x + tw / 2, ty + th / 2, 6); g.arcTo(p.x + tw / 2, ty + th / 2, p.x - tw / 2, ty + th / 2, 6); g.arcTo(p.x - tw / 2, ty + th / 2, p.x - tw / 2, ty - th / 2, 6); g.arcTo(p.x - tw / 2, ty - th / 2, p.x + tw / 2, ty - th / 2, 6); g.closePath();
            g.fillStyle = 'rgba(30,18,10,.86)'; g.fill(); g.strokeStyle = here ? '#ffe09a' : n.open ? 'rgba(217,178,90,.8)' : 'rgba(130,120,106,.7)'; g.lineWidth = 1.4; g.stroke();
            g.fillStyle = here ? '#fff0c0' : n.open ? '#f3e2ba' : '#a89f90'; g.fillText(label, p.x + (n.open ? 0 : 8), ty + 1);
            if (!n.open) { const lx = p.x - tw / 2 + 13; g.strokeStyle = '#b8ad98'; g.lineWidth = 1.8; g.beginPath(); g.arc(lx, ty - 2, 3.4, Math.PI, 0); g.stroke(); g.fillStyle = '#b8ad98'; g.fillRect(lx - 5, ty - 2, 10, 7.5); }
            g.textBaseline = 'alphabetic';
        } else {
            g.fillStyle = n.open ? 'rgba(18,18,16,.82)' : 'rgba(40,38,36,.7)';
            g.beginPath();
            g.arc(p.x, p.y, r, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = here ? '#c9a96a' : n.open ? `rgba(${INK_LIGHT},.55)` : 'rgba(110,104,96,.6)';
            g.lineWidth = here ? 3 : 2;
            g.stroke();
            if (n.id === T.target) {
                const pulse = 0.5 + 0.5 * Math.sin(now / 300);
                g.strokeStyle = `rgba(176,52,38,${0.5 + pulse * 0.4})`;
                g.lineWidth = 3;
                g.beginPath();
                g.arc(p.x, p.y, r + 6 + pulse * 4, 0, Math.PI * 2);
                g.stroke();
            }
            g.globalAlpha = n.open ? 0.85 : 0.4;
            g.font = `${Math.round(r * 0.8)}px serif`;
            g.textAlign = 'center';
            g.fillStyle = '#fff';
            g.fillText(loc.icon, p.x, p.y + r * 0.3);
            g.globalAlpha = 1;
            g.font = `600 ${Math.round(12 + T.zoom * 2)}px serif`;
            g.lineWidth = 3;
            g.strokeStyle = 'rgba(10,10,10,.85)';
            const label = n.open ? loc.name : `🔒 ${loc.name}`;
            g.strokeText(label, p.x, p.y + r + 16);
            g.fillStyle = n.open ? '#e6dcc6' : '#8c857a';
            g.fillText(label, p.x, p.y + r + 16);
        }
        if (quests.has(n.id)) {
            g.fillStyle = 'rgba(160,40,30,.92)';
            g.fillRect(p.x + r * 0.55, p.y - r - 6, 16, 16);
            g.fillStyle = '#f3e6d0';
            g.font = 'bold 13px serif';
            g.fillText('!', p.x + r * 0.55 + 8, p.y - r + 6);
        }
    });
}

function travelInkSprite(key, svg) {
    if (typeof sceneImage !== 'function') return null;
    const image = sceneImage(key, svg);
    if (!image.complete || !image.naturalWidth) return null;
    if (typeof zoneInkSprite === 'function') return zoneInkSprite(image);
    return image;
}

/* Hình người đi đường khi chưa có ActionSprites: bước chân, kiếm dưới chân, hào quang bay */
function travelDrawTravelerFallback(g, x, y, mode, facing, now) {
    const look = playerLook();
    const sprite = travelInkSprite(`travel:${JSON.stringify(look)}`, humanoidSvg(look, { title: state.name || '' }));
    const lift = mode === 'walk' ? 0 : mode === 'sword' ? 12 + Math.sin(now / 260) * 2 : 20 + Math.sin(now / 340) * 3;
    const moving = actionTravel.moving;
    const bob = mode === 'walk' && moving ? Math.abs(Math.sin(now / 120)) * 3 : 0;
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.beginPath();
    g.ellipse(x, y, 14 - lift * 0.25, 5 - lift * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    if (mode === 'fly') {
        const grad = g.createRadialGradient(x, y - lift - 24, 4, x, y - lift - 24, 40);
        grad.addColorStop(0, 'rgba(230,220,190,.35)');
        grad.addColorStop(1, 'rgba(230,220,190,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.arc(x, y - lift - 24, 40, 0, Math.PI * 2);
        g.fill();
    }
    if (mode === 'sword') {
        g.save();
        g.translate(x, y - lift + 2);
        g.scale(facing, 1);
        g.shadowColor = 'rgba(200,220,230,.9)';
        g.shadowBlur = 10;
        g.fillStyle = '#cfd6d8';
        g.beginPath();
        g.moveTo(-22, 0);
        g.lineTo(18, -2);
        g.lineTo(26, 0);
        g.lineTo(18, 2);
        g.closePath();
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = '#6b4a2a';
        g.fillRect(-28, -2, 7, 4);
        g.fillStyle = '#b08a4a';
        g.fillRect(-21, -4, 2, 8);
        if (moving) {
            g.strokeStyle = 'rgba(226,218,200,.45)';
            g.lineWidth = 1;
            for (let i = 0; i < 3; i++) {
                const off = ((now / 6 + i * 13) % 30);
                g.beginPath();
                g.moveTo(-30 - off, -8 + i * 6);
                g.lineTo(-44 - off, -8 + i * 6);
                g.stroke();
            }
        }
        g.restore();
    }
    if (!sprite) return;
    const w = 40, h = 54;
    g.save();
    g.translate(x, y - lift - bob);
    if (facing < 0) g.scale(-1, 1);
    if (mode === 'walk' && moving) g.rotate(Math.sin(now / 120) * 0.05);
    g.drawImage(sprite, -w / 2, -h + 4, w, h);
    g.restore();
}

function travelDrawTraveler(g, now) {
    const T = actionTravel;
    const p = travelToScreen(T.x, T.y);
    if (typeof ActionSprites !== 'undefined' && typeof ActionSprites.drawTraveler === 'function') {
        try { ActionSprites.drawTraveler(g, p.x, p.y, T.mode, T.facing, now); return; } catch (e) { }
    }
    travelDrawTravelerFallback(g, p.x, p.y, T.mode, T.facing, now);
}

function travelDrawParticles(g) {
    const T = actionTravel;
    T.particles.forEach(pt => {
        const p = travelToScreen(pt.x, pt.y);
        const a = Math.max(0, pt.life / pt.max);
        if (pt.kind === 'sword') g.fillStyle = `rgba(200,220,230,${a * 0.7})`;
        else if (pt.kind === 'fly') g.fillStyle = `rgba(232,222,192,${a * 0.55})`;
        else g.fillStyle = `rgba(${INK_LIGHT},${a * 0.4})`;
        g.beginPath();
        g.arc(p.x, p.y - (pt.kind === 'fly' ? 20 : pt.kind === 'sword' ? 10 : 0), pt.r * (pt.kind === 'puff' ? (2 - a) : 1) * Math.min(1.5, T.zoom), 0, Math.PI * 2);
        g.fill();
    });
}

function travelDraw(now) {
    const T = actionTravel;
    const { w, h } = travelFitCanvas();
    const bg = travelBackground(T.world);
    T.painted = !!bg.scale;
    travelCamera(w, h, bg.W, bg.H);
    const g = T.g;
    g.fillStyle = INK_PAPER[1];
    g.fillRect(0, 0, w, h);
    const S = bg.scale || TRAVEL_BG_SCALE;
    const sx = Math.max(0, T.cam.x), sy = Math.max(0, T.cam.y);
    const sw = Math.min(bg.W - sx, w / T.zoom), sh = Math.min(bg.H - sy, h / T.zoom);
    const d = travelToScreen(sx, sy);
    g.drawImage(bg.canvas, sx * S, sy * S, sw * S, sh * S, d.x, d.y, sw * T.zoom, sh * T.zoom);
    travelDrawRoute(g, now);
    travelDrawNodes(g, now, w, h);
    travelDrawParticles(g);
    travelDrawTraveler(g, now);
    if (typeof ActionFx !== 'undefined' && typeof ActionFx.drawEffects === 'function' && !(typeof ActionArena !== 'undefined' && ActionArena.running)) {
        try { ActionFx.drawEffects(g, now); } catch (e) { }
    }
}

/* ---------- Đài Dịch Chuyển ---------- */
function teleportPlatformSpot() {
    if (typeof sceneState !== 'undefined') {
        const spot = sceneState.spots.find(s => s.id === 'teleport_platform');
        if (spot) return spot;
    }
    return TELEPORT_PLATFORM;
}

function atTeleportPlatform() {
    if (typeof sceneState === 'undefined' || sceneState.view !== 'scene') return false;
    const spot = teleportPlatformSpot();
    return Math.hypot(spot.x - sceneState.x, spot.y - sceneState.y) <= SCENE_INTERACT_R + 10;
}

function routePixels(route) {
    return route.path.slice(1).reduce((sum, id, i) => {
        const a = LOCATIONS[route.path[i]], b = LOCATIONS[id];
        return sum + Math.hypot(a.x - b.x, a.y - b.y);
    }, 0);
}

/* Chưa có quyền tự dịch chuyển: trả phí, chỉ trong Giới đang đứng, chỉ tới nơi có đường đi */
function paidTeleportCost(id) {
    const loc = LOCATIONS[id];
    if (!loc || id === state.location || canTeleport(id) || !teleportLockReason(id)) return null;
    if (loc.world !== currentLocation().world || !canEnterLocation(id)) return null;
    const route = findPath(state.location, id);
    if (!route || route.path.some(p => LOCATIONS[p].world !== loc.world)) return null;
    const ref = goldRef(state.realmIndex || 0);
    return Math.max(ref, Math.ceil(ref * PAID_TELEPORT_GOLD_REFS * routePixels(route) / TRAVEL_LEG_PIXELS));
}

function teleportOption(id) {
    if (id !== state.location && canTeleport(id)) return { kind: 'free', cost: 0 };
    const cost = paidTeleportCost(id);
    return cost != null ? { kind: 'paid', cost } : null;
}

function teleportExecute(id, option) {
    if (option.kind === 'free') return teleportTo(id);
    if (state.gold < option.cost) { showToast('Không đủ linh thạch.', 'warn'); return; }
    state.gold -= option.cost;
    state.location = id;
    log(`🌀 Trả ${formatNumber(option.cost)} linh thạch, Đài Dịch Chuyển đưa ngươi tới ${LOCATIONS[id].name}.`);
    checkArrival();
}

/* Đã tự dịch chuyển được tới đó: đứng đâu cũng đi, không cần Đài. Đang bị giam thì không */
function freeTeleport(id) {
    return id !== state.location && !(typeof tienNoHeld === 'function' && tienNoHeld()) && canTeleport(id);
}

function actionTeleportGo(id) {
    if (teleportFx.busy || !requireFree()) return;
    const free = freeTeleport(id);
    if (!free && !atTeleportPlatform()) { showToast(teleportBlockReason(id) || 'Chưa tự dịch chuyển được: phải đứng trên Đài Dịch Chuyển.', 'warn'); return; }
    if (free && typeof ActionField !== 'undefined' && ActionField.running && ActionField.anyEngaged()) { showToast('Đang giao chiến, không gom đủ linh lực để dịch chuyển.', 'warn'); return; }
    if (typeof OpenWorld !== 'undefined' && OpenWorld.pocket) { showToast('Trong bí cảnh không dịch chuyển được. Ra ngoài đã.', 'warn'); return; }
    const option = teleportOption(id);
    if (!option) { showToast(teleportBlockReason(id) || 'Chưa dịch chuyển tới đó được.', 'warn'); return; }
    if (option.kind === 'paid' && state.gold < option.cost) { showToast(`Cần ${formatNumber(option.cost)} linh thạch.`, 'warn'); return; }
    const modal = document.getElementById('teleportModal');
    if (modal) modal.style.display = 'none';
    if (typeof sceneState !== 'undefined' && sceneState.room) PhuTrong.leave();
    const spot = atTeleportPlatform() ? teleportPlatformSpot() : { x: sceneState.x, y: sceneState.y - 10 };
    teleportFx.busy = true;
    teleportFx.beam = { x: spot.x, y: spot.y, t0: performance.now() };
    if (typeof sceneState !== 'undefined') { sceneState.x = spot.x; sceneState.y = spot.y + 10; sceneState.tx = sceneState.ty = null; }
    setTimeout(() => {
        teleportFx.busy = false;
        teleportFx.beam = null;
        const again = teleportOption(id);
        if (!again || again.kind !== option.kind || !requireFree()) return;
        const before = state.location;
        teleportExecute(id, again);
        if (state.location !== before) {
            teleportFx.arrive = { t0: performance.now() };
            if (typeof sceneState !== 'undefined') sceneState.pendingTeleportArrive = true;
        }
    }, TELEPORT_BEAM_MS);
}

/* ---------- móc vào cảnh bên trong ---------- */
function actionTravelSceneSpots(loc) {
    const spots = [];
    if (!noTeleportPlatform(loc)) spots.push({ icon: '🌀', label: 'Đài Dịch Chuyển', action: () => openTeleportPlatform(), id: 'teleport_platform', x: TELEPORT_PLATFORM.x, y: TELEPORT_PLATFORM.y });
    travelTimedLinks(loc.id).forEach((link, i) => spots.push({
        icon: link.gate ? '🌉' : '🛤️', label: `${link.gate ? 'Qua cổng' : 'Đường dài'}: ${LOCATIONS[link.to].name}`,
        action: () => actionTravelCrossGate(link.to), id: `timed_${link.to}`, x: GATE_SPOT.x - i * 150, y: GATE_SPOT.y
    }));
    return spots;
}

function noTeleportPlatform(loc) {
    /* Đang bị giam thì trong mỏ không có Đài Dịch Chuyển (tienno.js) */
    return (!!loc.seatOnly && loc.world !== HU_VO_WORLD) || (typeof tienNoHeld === 'function' && tienNoHeld() === loc.id);
}

function actionTravelSceneBusy() {
    if (teleportFx.beam || teleportFx.arrive) return true;
    if (typeof sceneState === 'undefined') return false;
    const spot = teleportPlatformSpot();
    return Math.hypot(spot.x - sceneState.x, spot.y - sceneState.y) < TELEPORT_GLOW_NEAR;
}

function actionTravelSceneUpdate() {
    if (teleportFx.arrive && performance.now() - teleportFx.arrive.t0 > TELEPORT_BEAM_MS) teleportFx.arrive = null;
    if (typeof sceneState !== 'undefined' && sceneState.pendingTeleportArrive && sceneState.locId === state.location) {
        const spot = teleportPlatformSpot();
        sceneState.x = spot.x;
        sceneState.y = spot.y + 10;
        sceneState.pendingTeleportArrive = false;
    }
}

function travelBeam(ctx, x, y, t, rising) {
    const a = rising ? Math.min(1, t * 2) * (1 - Math.max(0, t - 0.8) * 5) : 1 - t;
    const width = 26 + (rising ? t : 1 - t) * 30;
    const grad = ctx.createLinearGradient(x - width, 0, x + width, 0);
    grad.addColorStop(0, 'rgba(230,220,190,0)');
    grad.addColorStop(0.5, `rgba(240,232,205,${0.75 * a})`);
    grad.addColorStop(1, 'rgba(230,220,190,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - width, y - 900, width * 2, 900);
    ctx.strokeStyle = `rgba(240,232,205,${a})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(x, y - ((t * 300 + i * 60) % 180), 40 - i * 6, 12 - i * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function actionTravelDrawSceneGround(ctx, now) {
    if (typeof sceneState === 'undefined' || !sceneState.spots.some(s => s.id === 'teleport_platform')) return;
    const spot = teleportPlatformSpot();
    const pulse = 0.5 + 0.5 * Math.sin(now / 500);
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.strokeStyle = `rgba(226,218,200,${0.25 + pulse * 0.25})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(now / 3000);
    ctx.strokeStyle = `rgba(200,170,110,${0.35 + pulse * 0.2})`;
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const beam = teleportFx.beam;
    if (beam) travelBeam(ctx, beam.x, beam.y, Math.min(1, (now - beam.t0) / TELEPORT_BEAM_MS), true);
    const arrive = teleportFx.arrive;
    if (arrive) travelBeam(ctx, spot.x, spot.y, Math.min(1, (now - arrive.t0) / TELEPORT_BEAM_MS), false);
}

if (typeof window !== 'undefined') {
    window.addEventListener('keydown', e => actionTravelKey(e, true));
    window.addEventListener('keyup', e => actionTravelKey(e, false));
    window.addEventListener('blur', () => actionTravel.keys.clear());
    Object.assign(window, {
        TRAVEL_MODES, actionTravel, actionTravelOpen, actionTravelClose, actionTravelTo, actionTravelEnter, actionTravelToggleMode,
        actionTravelCrossGate, actionTravelSceneSpots, actionTravelSceneUpdate, actionTravelSceneBusy, actionTravelDrawSceneGround,
        actionTeleportGo, paidTeleportCost, teleportOption, travelTimedLinks, actionTravelPointer
    });
}
