/* ===========================================================
   BẢN ĐỒ BÊN TRONG — canvas nhìn từ trên xuống, đi bằng WASD / mũi tên / bấm chuột.
   Mỗi địa điểm sinh cảnh theo id: công trình xếp vòng quanh sân,
   cây đá làm vật cản, E để tương tác. Người chơi khác lấy từ presence.js.
=========================================================== */
const SCENE_HALL_SIZE = [1400, 900];
const SCENE_FIELD_SIZES = { town: [5400, 3600], sect: [6000, 4000], gate: [7200, 4800], wild: [9000, 6000], dungeon: [9000, 6000] };
const SCENE_FIELD_SPREAD = 1.6;
const SCENE_DECOR_AREA = 1400 * 900;
const SCENE_DECOR_MAX = 520;
const SCENE_DECOR_CELL = 128;
const SCENE_BOSS_CLEAR = 300;
let SCENE_W = SCENE_HALL_SIZE[0];
let SCENE_H = SCENE_HALL_SIZE[1];
const SCENE_DRAW_MS = 15;
const SCENE_VIEW_MIN_W = 960;
let sceneViewW = SCENE_VIEW_MIN_W;
const SCENE_VIEW_BASE_H = 540;
let sceneViewH = SCENE_VIEW_BASE_H;
const SCENE_SPEED = 240;
const SCENE_PLAYER_R = 16;
const SCENE_INTERACT_R = 80;
const SCENE_AVATAR_W = 52;
const SCENE_AVATAR_H = 70;
const SCENE_DECOR_COUNT = 46;
const SCENE_MAX_DT = 0.05;
const SCENE_INNER_RING = 0.68;
const SEAT_NEAR = 70;
const MAT_NEAR = 3;
const SEAT_SIT_MS = 450;
const SEAT_BREATH_MS = 600;
const SEAT_DRAW_MS = 100;
const SEAT_TORSO = 0.62;
const SEAT_LEGS = 0.16;
const SEAT_LEG_ROWS = 12;

const sceneState = {
    view: 'scene', locId: null, x: SCENE_W / 2, y: SCENE_H - 150, tx: null, ty: null,
    keys: new Set(), spots: [], decor: [], nearest: null, lastFrame: 0, bubble: null, canvas: null, ctx: null, images: new Map()
};

function sceneSizeFor(loc) {
    if (!loc || loc.seatOnly) return SCENE_HALL_SIZE;
    return loc.size || SCENE_FIELD_SIZES[loc.type] || SCENE_FIELD_SIZES.wild;
}

function sceneApplySize(loc) {
    [SCENE_W, SCENE_H] = sceneState.room ? PhuTrong.size() : sceneSizeFor(loc);
}

/* Đang ở gian trong động phủ (sceneState.room, dongphu_trong.js) thì không phải ngoài trời */
function sceneIsField(loc = currentLocation()) {
    return !!loc && !loc.seatOnly && !sceneState.room;
}

/* Quảng trường: nơi đặt các công trình và NPC, lối vào ở mép dưới bản đồ */
function scenePlaza(loc = currentLocation()) {
    if (!sceneIsField(loc)) {
        return { cx: SCENE_W / 2, cy: SCENE_H / 2 + 40, rx: SCENE_W / 2 - 170, ry: SCENE_H / 2 - 140, entry: { x: SCENE_W / 2, y: SCENE_H - 150 }, spread: 1 };
    }
    const rx = 760, ry = 440;
    /* loc.san: tâm sân cách mép dưới bao xa; loc.vao: chỗ đặt chân khi tới, tính từ tâm sân (mặc định ở mép dưới bản đồ) */
    const cy = SCENE_H - (loc.san || ry + 300);
    return { cx: SCENE_W / 2, cy, rx, ry, entry: { x: SCENE_W / 2, y: loc.vao ? cy + loc.vao : SCENE_H - 150 }, spread: SCENE_FIELD_SPREAD };
}

function sceneEntry() {
    return scenePlaza().entry;
}

function sceneBossSpot(loc = currentLocation()) {
    const plaza = scenePlaza(loc);
    if (!sceneIsField(loc)) return { x: SCENE_W / 2, y: Math.min(SCENE_H - 330, plaza.cy + 130) };
    return { x: plaza.cx, y: Math.max(260, plaza.cy - plaza.ry - 460) };
}

/* Điểm đặt sẵn theo khung cảnh nhỏ cũ (đáy giữa) dời sang mép dưới bản đồ lớn */
function sceneFromBottom(spot, plaza) {
    return { ...spot, x: plaza.cx + (spot.x - SCENE_HALL_SIZE[0] / 2) * plaza.spread, y: plaza.entry.y + 150 - (SCENE_HALL_SIZE[1] - spot.y) * plaza.spread };
}

function sceneSeatSpot() {
    const plaza = scenePlaza();
    return { x: plaza.cx, y: plaza.cy };
}

function sceneSpots(loc) {
    if (sceneState.room) return PhuTrong.spots();
    syncHiddenSaints();
    const spots = [];
    const add = (icon, label, action, available = true, id = null) => { if (available) spots.push({ icon, label, action, id }); };
    const huntable = (loc.enemies || []).length > 0;
    /* Tĩnh thất ở thành trấn và tông môn; vùng hoang không có, chỉ giữ chỗ cho lúc độ kiếp */
    add(loc.seat ? '🪑' : '🧘', state.autoTrain && !linhMachSeated() ? 'Đứng dậy' : loc.seat ? `Ngồi ${loc.seat}` : loc.restCell || 'Tĩnh thất', () => (loc.seat || state.autoTrain || tinhThatHere() ? toggleMeditate('meditate') : openDongPhu()), true, 'meditate');
    spots[0].anchor = !loc.seatOnly && !loc.seat && !loc.restCell && loc.type !== 'town' && loc.type !== 'sect';
    if (loc.seatOnly) {
        const hall = huVoHallSpots(spots[0]);
        if (typeof actionTravelSceneSpots === 'function') hall.push(...actionTravelSceneSpots(loc));
        return hall;
    }
    add('🏆', 'Thiên Kiêu Bảng', () => openTianjiaoBoard());
    add('🗡️', 'Tìm quái', () => startHunt(), huntable);
    add('🧭', 'Thám hiểm', () => startExplore());
    add('🏪', 'Cửa hàng', () => openServiceShop(), hasService('shop'));
    add('🔨', forgeGradeOf(loc).name, () => openForge(), hasService('forge'));
    const locked = lockedServices(loc);
    add('🔒', locked.map(name => serviceLabel(loc, name)).join(', '), () => openLockedService(), locked.length > 0);
    add('📜', 'Bảng treo thưởng', () => openBountyBoard(), hasService('board') && !state.bounty);
    add('🏛️', courtWord('hall'), () => openCourt(), courtOpenHere());
    boardSpots(loc).forEach(board => add(board.icon, board.title, () => openOrderBoard(board.id), true));
    add('🕯️', 'Chợ Đen', () => openBlackMarket(), !!loc.blackMarket);
    add('🌌', 'Dùng Tinh Không Thạch', () => useStarStone(), canUseStarStone());
    add('🤝', `Thuê hộ pháp ${state.hired}/${HIRE_MAX}`, () => hireGuard(), hasService('shop') && guardsAllowed());
    add('⛩️', `Nhập ${loc.name}`, () => joinSect(loc.id), loc.type === 'sect' && state.sect !== loc.id && !state.ownSect);
    add(DAO_PATHS[loc.path]?.icon, 'Truyền thừa', () => openDaoHall(), daoPathOpen(loc.path));
    add(DAO_PATHS[loc.path]?.icon, `Chuyển ${DAO_PATHS[loc.path]?.name}`, () => setDaoPath(loc.path), daoPathOpen(loc.path) && state.daoPath !== loc.path);
    add('📜', 'Truyền thừa các hệ', () => openAllHall(), !!loc.hallAll);
    add('⚔️', window._findingMatch ? 'Dừng tìm đối thủ' : 'Đấu trường xếp hạng', () => window.findMatchPvP(), loc.type === 'town' || loc.type === 'sect');
    add('📊', 'Bảng PvP', () => openRankedBoard(), loc.type === 'sect' || (loc.type === 'town' && NO_MONSTER_WORLDS.includes(loc.world)));
    add('🐉', 'Boss Thế Giới', () => openWorldBoss(), (loc.type === 'town' || loc.type === 'sect') && !NO_MONSTER_WORLDS.includes(loc.world));
    LOCATION_NPCS[loc.id].filter(key => !npcGone(key, loc.id) && !PhongOc.trongDien(key, loc)).forEach(key => spots.push({ npc: key, giay: guiNgocGian(key, loc.id), label: guiNgocGian(key, loc.id) ? `Ngọc giản của ${NPCS[key].name}` : NPCS[key].name, action: () => openNpcTalk(key), mark: npcOffers(key).length + npcReports(key).length > 0 }));
    add('❗', 'Nhiệm vụ', () => questAction(mainQuestRuntime()?.id), !!mainQuestRuntime());
    const trial = pendingTrial();
    add('⚡', `Độ kiếp: ${trial && REALMS[trial.realm]}`, () => startTrial(), !!trial && !trialActive());
    add('🔨', 'Dựng lại nơi bị sét phá', () => DoKiep.repairAsk(), DoKiep.ruined(loc.id));
    const plaza = scenePlaza(loc);
    const tram = tramSpot(loc, plaza);
    const wild = sceneIsField(loc) ? spots.filter(spot => spot.npc && sceneNpcRole(spot.npc, loc) !== 'plaza') : [];
    const placed = spots.filter(spot => !wild.includes(spot));
    /* Người ở quảng trường có chỗ riêng, thêm bớt một việc thì họ không dời chỗ (ngoài hầm ngục: QuanXa.arrange) */
    const folk = placed.filter(spot => spot.npc && sceneIsField(loc)), ring = placed.filter(spot => !folk.includes(spot));
    folk.forEach(spot => {
        const i = sceneFolkIndex(spot.npc, loc);
        spot.x = plaza.cx + (i % 2 ? 1 : -1) * (plaza.rx * 0.42 + 110 * (i >> 1));
        spot.y = plaza.cy + plaza.ry * 0.3;
    });
    ring.forEach((spot, i) => {
        const angle = Math.PI * (1.08 + 0.84 * (ring.length > 1 ? i / (ring.length - 1) : 0.5));
        const near = i % 2 ? SCENE_INNER_RING : 1;
        spot.x = plaza.cx + Math.cos(angle) * plaza.rx * near;
        spot.y = plaza.cy + Math.sin(angle) * plaza.ry * near;
    });
    wild.forEach(spot => sceneScatterNpc(spot, loc, plaza));
    if (loc.seat) Object.assign(spots[0], sceneSeatSpot());
    const vein = linhMachSpot(loc);
    if (vein) {
        /* Người đứng trùng linh nhãn thì bước sang bên, nhường chỗ cho bệ đá và cửa động */
        if (loc.type !== 'dungeon') wild.forEach(spot => { if (Math.hypot(spot.x - vein.x, spot.y - vein.y) < 260) spot.x += spot.x < vein.x ? -280 : 280; });
        spots.push(vein);
    }
    spots.forEach(spot => { if (spot.npc) sceneNpcTinh(spot, loc, plaza); });
    if (tram) spots.push(tram);
    spots.push(...phuDoorSpots());
    if (typeof actionTravelSceneSpots === 'function') spots.push(...actionTravelSceneSpots(loc).map(spot => sceneFromBottom(spot, plaza)));
    if (owOn(loc)) spots.push({ icon: '🗺️', label: 'Bản đồ', id: 'exit', action: () => OpenMap.open(), x: plaza.cx + 210, y: plaza.entry.y + 60 });
    else spots.push({ icon: '🚪', label: 'Lên đường', id: 'exit', action: () => (typeof actionTravelOpen === 'function' ? actionTravelOpen() : setWorldView('map')), x: plaza.cx, y: SCENE_H - 60 });
    return spots;
}

/* ---------- NPC rải khắp bản đồ ----------
   Dân bản xứ và thợ ở quảng trường; NPC khác đứng rải rác, trước, trong và sau nhiệm vụ đều một chỗ;
   ẩn tu, đại năng ẩn mình, phải tự tìm mới thấy, trừ khi nhiệm vụ đang cần gặp.
   Tình cảnh (bị trói, bị thương...) do bước nhiệm vụ ghi rõ, không bao giờ bốc ngẫu nhiên:
     step.tinh  chữ trong ngoặc cạnh tên, phải khớp lời kể; dáng của mỗi chữ ở bảng TINH (nhipsong_thanh.js)
     step.cho   [lệch x, lệch y] so với tâm quảng trường, chỉ khi truyện nói rõ người đó đứng chỗ khác */
const SCENE_NPC_EDGE = 220;
const SCENE_NPC_PLAZA_GAP = 1.35;
const SCENE_NPC_REVEAL_R = 260;
const SCENE_NPC_HERMIT = /ẩn tu|ẩn sĩ|ẩn cư|đại năng|cao nhân|tiên nhân|lão tổ|tán tiên|tán tu|kiếm tiên|dị nhân|thánh nhân/i;

function sceneNpcHash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}

function sceneNpcRole(key, loc) {
    const npc = NPCS[key] || {};
    if (key === residentKey(loc.id) || /thợ|chưởng quỹ|chủ quán|tiểu nhị|trưởng lão|chưởng môn|tông chủ|thành chủ/i.test(npc.title || '')) return 'plaza';
    if (SCENE_NPC_HERMIT.test(`${npc.title || ''} ${npc.name || ''}`)) return 'hermit';
    return 'wander';
}

function sceneNpcFound(locId, key) {
    return !!(state.npcFound && state.npcFound[`${locId}:${key}`]);
}

/* Thứ tự cố định của người ở quảng trường, tính cả người đang vắng */
function sceneFolkIndex(key, loc) {
    return Math.max(0, LOCATION_NPCS[loc.id].filter(k => sceneNpcRole(k, loc) === 'plaza').indexOf(key));
}

/* Bước đang làm có ghi tình cảnh của người này ở đây thì áp vào chỗ đứng */
function sceneNpcTinh(spot, loc, plaza) {
    const step = state.questActive.map(questStep).find(s => s?.talk === spot.npc && s.loc === loc.id && (s.tinh || s.cho));
    if (!step) return;
    if (step.tinh) { spot.situation = step.tinh; spot.label = `${spot.label} (${step.tinh})`; }
    if (step.cho) { spot.x = plaza.cx + step.cho[0]; spot.y = plaza.cy + step.cho[1]; }
}

/* Chủ của nơi này (HH_HOMES) đứng ngay quảng trường, tới nơi là gặp; Ma Thần giấu mặt thì vẫn phải đi tìm.
   HOST_CHO: người có việc gắn với một chỗ cụ thể, vd Mạnh Bà đứng bên vạc canh (nhipsong_thanh.js dựng hàng chờ theo chỗ này) */
const HOST_RING = [[-520, 300], [520, 300], [-250, 390], [330, 390]];
const HOST_CHO = { manh_ba: { manh_ba: [215, 24] } };
function sceneHostSpot(key, loc) {
    const cho = HOST_CHO[loc.id]?.[key];
    if (cho) return cho;
    const i = (HH_HOMES[loc.id] || []).filter(k => !HH_DISGUISE[k]).indexOf(key);
    return i < 0 ? null : HOST_RING[i % HOST_RING.length];
}

function sceneScatterNpc(spot, loc, plaza) {
    const role = sceneNpcRole(spot.npc, loc);
    const h = sceneNpcHash(`${loc.id}:${spot.npc}`);
    const rnd = k => ((h >>> (k * 5)) & 1023) / 1023;
    const W = SCENE_W - SCENE_NPC_EDGE * 2, H = SCENE_H - SCENE_NPC_EDGE * 2;
    /* ẩn tu ở nửa xa lối vào; NPC thường bất kỳ đâu ngoài quảng trường */
    const yMax = role === 'hermit' ? H * 0.45 : H;
    for (let k = 0; k < 6; k++) {
        const x = SCENE_NPC_EDGE + rnd(k) * W;
        const y = SCENE_NPC_EDGE + rnd(k + 1) * yMax;
        const inPlaza = ((x - plaza.cx) / (plaza.rx * SCENE_NPC_PLAZA_GAP)) ** 2 + ((y - plaza.cy) / (plaza.ry * SCENE_NPC_PLAZA_GAP)) ** 2 < 1;
        spot.x = x; spot.y = y;
        if (!inPlaza) break;
    }
    spot.role = role;
    const nha = sceneHostSpot(spot.npc, loc);
    if (nha) { spot.x = plaza.cx + nha[0]; spot.y = plaza.cy + nha[1]; spot.role = 'wander'; }
    /* Trong cung có chỗ đứng riêng; nơi có tường thì tránh dải tường và chính điện (thanhluy.js) */
    if (thanhNguoi(spot, loc, plaza, Math.max(0, LOCATION_NPCS[loc.id].indexOf(spot.npc)))) { spot.role = 'wander'; return; }
    if (role === 'hermit' && !nha && !sceneNpcFound(loc.id, spot.npc) && !npcNeededHere(spot.npc, loc.id)) spot.hidden = true;
}

/* Gọi mỗi khung hình trên bản đồ: tới gần ẩn tu thì lộ diện, ghi nhớ vĩnh viễn */
function sceneRevealNpcs(x, y) {
    const loc = currentLocation();
    sceneState.spots.forEach(spot => {
        if (spot.role !== 'hermit' || sceneNpcFound(loc.id, spot.npc) || Math.hypot(spot.x - x, spot.y - y) > SCENE_NPC_REVEAL_R * (1 + thienPhu().sight)) return;
        state.npcFound = state.npcFound || {};
        state.npcFound[`${loc.id}:${spot.npc}`] = true;
        /* Đã gặp vì nhiệm vụ thì xong việc cũng không ẩn đi nữa */
        if (!spot.hidden) return;
        spot.hidden = false;
        const name = NPCS[spot.npc]?.name || spot.label;
        if (typeof showToast === 'function') showToast(`✨ Phát hiện ${name} ẩn tu nơi đây!`, 'good');
        if (typeof log === 'function') log(`✨ Ngươi tìm thấy ${name} — ${NPCS[spot.npc]?.title || 'cao nhân ẩn thế'} tại ${loc.name}.`);
        if (typeof saveProgress === 'function') saveProgress(true);
    });
}

/* Trong động phủ thì ngồi ngay chỗ đang đứng; ở ngoài thì có một chỗ của sân */
function meditateSpot() {
    if (sceneState.room) return { x: sceneState.x, y: sceneState.y - 46 };
    return sceneState.spots.find(spot => spot.id === 'meditate');
}

function toggleMeditate(at = null, wild = null) {
    if (state.autoTrain) return standUp();
    if (window._battleActive) return;
    if (state.activity) { showToast(`Đang bận: ${state.activity.label}.`, 'warn'); return; }
    /* Không chỉ rõ thì ngồi chỗ tốt nhất mình có ở đây; chưa có chỗ nào thì mở bảng động phủ */
    /* Linh mạch hoang là hang trống giữa trời đất: ai gặp thì ngồi được, không cần động phủ */
    const room = sceneState.room;
    if (wild) at = 'wild';
    else if (room) at = 'home';
    else if (at !== 'mach' && (at !== 'meditate' || !tinhThatHere())) at = dongPhuSeat();
    if (!at) return;
    /* Còn ở ngoài thì tự đi về động phủ, vào trong rồi mới ngồi */
    if (at === 'home' && !room) { goDongPhu(state.location, true); return; }
    /* Đang ở vùng hoang: tĩnh thất nằm trong sân, phải đi về */
    if (at === 'meditate' && OpenWorld.wild()) {
        const seat = sceneState.spots.find(s => s.id === 'meditate');
        if (seat) { sceneState.tx = seat.x; sceneState.ty = seat.y + 50; showToast('Đang về tĩnh thất…', 'info'); }
        return;
    }
    state.autoTrain = true;
    state.veinSeat = room?.own ? state.location : null;
    state.phuKhach = !!room && !room.own;
    if (wild) { const at = OpenWild.at([wild.x, wild.y]); state.veinWild = { id: wild.id, bonus: OpenWild.vein(wild).bonus }; sceneState.x = at.x; sceneState.y = at.y + 20; }
    const ham = at === 'mach' ? linhMachOf(state.location) : null, spot = ham ? sceneState.vein : meditateSpot();
    if (ham) state.veinWild = { id: `ham:${state.location}`, bonus: ham.bonus };
    if (!wild) {
        sceneState.x = spot.x;
        sceneState.y = spot.y + 46;
    }
    sceneState.tx = sceneState.ty = null;
    log(`🧘 Ngồi xuống bế quan ${ham ? `trên linh mạch ${ham.name} trong hầm` : wild ? `trên ${OpenWild.vein(wild).name} giữa đất hoang` : room ? `trong động phủ${room.own ? '' : ` của ${sectEscape(room.name)}`}, ${dongPhuRate(dongPhuMult())}` : 'trong tĩnh thất'}. ${room && !room.own ? 'Tu vi tăng trong lúc ngươi còn ở đây.' : 'Tu vi tăng theo thời gian thực, kể cả khi đóng game.'}`);
    renderAll();
}

function standUp() {
    if (!state.autoTrain) return;
    state.autoTrain = false;
    state.veinSeat = null;
    state.veinWild = null;
    state.phuKhach = false;
    log('🚶 Đứng dậy, dừng bế quan.');
    renderAll();
}

function sceneDecor(locId, spots) {
    const out = [];
    const loc = LOCATIONS[locId];
    if (loc.seatOnly) { if (typeof sceneryIndoor === 'function') { const L = sceneryIndoor(loc); out.push(...L.solids); out.layout = L; } return out; }
    let v = hashText(locId) + 11;
    const rand = () => (v = (v * 16807) % 2147483647) / 2147483647;
    const plaza = scenePlaza(loc);
    const boss = sceneBossSpot(loc);
    const count = Math.min(SCENE_DECOR_MAX, Math.round(SCENE_DECOR_COUNT * Math.sqrt(SCENE_W * SCENE_H / SCENE_DECOR_AREA) * 1.9));
    for (let i = 0; i < count; i++) {
        const d = { x: 40 + rand() * (SCENE_W - 80), y: 40 + rand() * (SCENE_H - 80), r: 16 + rand() * 18, k: rand() };
        const px = (d.x - plaza.cx) / (plaza.rx + 160), py = (d.y - plaza.cy) / (plaza.ry + 160);
        const clear = spots.every(s => Math.hypot(s.x - d.x, s.y - d.y) > 100)
            && spots.every(s => s.npc || s.y > d.y || d.y - s.y > d.r * 8 || Math.abs(s.x - d.x) > d.r * 4 + 30)
            && px * px + py * py > 1
            && Math.hypot(boss.x - d.x, boss.y - d.y) > SCENE_BOSS_CLEAR
            && (d.y < plaza.cy || Math.abs(d.x - plaza.cx) > 90)
            && !(typeof terrainSolid === 'function' && terrainSolid(d.x, d.y, d.r + 24))
            && !(typeof terrainKeepClear === 'function' && terrainKeepClear(d.x, d.y, d.r));
        /* Trong hầm ngục chỉ có đá, thưa hơn ngoài trời; hành lang hẹp thì chừa trống cho lọt người */
        if (clear && loc.type === 'dungeon') { if (rand() < 0.7 || terrainActive()?.dungeon?.corridors.some(q => d.x > q.x - d.r && d.x < q.x + q.w + d.r && d.y > q.y - d.r && d.y < q.y + q.h + d.r)) continue; d.k *= 0.5; }
        if (clear) out.push(d);
    }
    const wild = sceneIsWild(loc);
    if (wild) out.forEach(d => { d.wild = true; });
    /* Bố cục quanh quảng trường (nhà, ao, vườn, lùm cây): cảnh vật rải ngẫu nhiên lẫn vào chỗ đó bị bỏ */
    if (sceneIsField(loc) && loc.type !== 'dungeon' && typeof sceneryCompose === 'function') {
        const L = sceneryCompose(loc, plaza, spots, boss);
        const kept = out.filter(d => L.front.every(f => !sceneryInFront(f, d.x, d.y, d.r * 6)) && L.solids.every(h => Math.hypot(d.x - h.x, d.y - h.y) > d.r + h.r + 46)
            && L.flats.every(f => f.t !== 'san' || d.x < f.x0 - 60 || d.x > f.x1 + 60 || d.y < f.y0 - 40 || d.y > f.y1 + 90)
            && L.flats.every(f => f.t === 'river' ? f.pts.every(p => Math.hypot(p[0] - d.x, p[1] - d.y) > f.w / 2 + d.r + 26) : !f.rx && !f.cols || Math.abs(d.x - f.x) > (f.rx || f.cols * f.w * 0.62) + d.r + 20 || Math.abs(d.y - f.y) > (f.ry || f.rows * f.h * 0.9) + d.r + 40)
            && L.roads.every(q => q.pts.every(p => Math.hypot(p[0] - d.x, p[1] - d.y) > q.w / 2 + d.r)));
        kept.push(...L.solids);
        kept.layout = L;
        return kept;
    }
    if (loc.type === 'dungeon' && typeof sceneryIndoor === 'function') { out.forEach(d => { d.wild = true; }); out.layout = sceneryIndoor(loc); congHam(loc, out); }
    return out;
}

function sceneIsWild(loc = currentLocation()) {
    return !!loc && (loc.type === 'wild' || loc.type === 'gate');
}

function sceneDecorIndex(decor) {
    const grid = new Map();
    decor.forEach(d => {
        if (!d.r) return; /* chỉ để nhìn, như mái cổng: đi xuyên được */
        const x0 = Math.floor((d.x - d.r) / SCENE_DECOR_CELL), x1 = Math.floor((d.x + d.r) / SCENE_DECOR_CELL);
        const y0 = Math.floor((d.y - d.r) / SCENE_DECOR_CELL), y1 = Math.floor((d.y + d.r) / SCENE_DECOR_CELL);
        for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
            const key = cx * 4096 + cy;
            if (!grid.has(key)) grid.set(key, []);
            grid.get(key).push(d);
        }
    });
    return grid;
}

function sceneDecorHit(x, y, pad) {
    if (sceneState.room) return PhuTrong.solid(x, y, pad);
    if (OpenWorld.pocket || (OpenWorld.outside(x, y) && owOn())) return OpenWorld.hit(x, y, pad) || luyNgoai(x, y, pad);
    if (typeof terrainSolid === 'function' && terrainSolid(x, y, pad)) return true;
    const grid = sceneState.decorGrid;
    if (!grid) return false;
    const cx0 = Math.floor((x - pad) / SCENE_DECOR_CELL), cx1 = Math.floor((x + pad) / SCENE_DECOR_CELL);
    const cy0 = Math.floor((y - pad) / SCENE_DECOR_CELL), cy1 = Math.floor((y + pad) / SCENE_DECOR_CELL);
    for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
        const cell = grid.get(cx * 4096 + cy);
        if (cell && cell.some(d => Math.hypot(d.x - x, d.y - y) < d.r + pad)) return true;
    }
    return false;
}

function enterScene() {
    const loc = currentLocation();
    if (PhuTrong.scene(loc)) return;
    /* Cửa động của người chơi thay đổi theo lúc, không được làm lệch địa hình và cảnh vật cố định */
    const fixed = () => sceneState.spots.filter(spot => spot.id !== 'phu');
    tienGioiMoi();
    thanhDoiCua(loc);
    /* Linh mạch của lần trước không được chen vào lúc dựng địa hình, nếu không mỗi lần vào ra một kiểu núi */
    sceneState.vein = null;
    sceneApplySize(loc);
    sceneState.locId = loc.id;
    const entry = scenePlaza(loc).entry, first = !sceneState.booted;
    sceneState.booted = true;
    if (!OpenWorld.moving) { OpenWorld.pocket = null; OpenWorld.inside = null; OpenWorld.zoneName = ''; OpenWorld.route = null; if (OpenWorld.mark?.w !== loc.world) OpenWorld.mark = null; OpenWild.reset(); }
    sceneState.x = entry.x;
    sceneState.y = entry.y;
    sceneState.tx = sceneState.ty = null;
    /* Đổi khung ở thế giới mở: cảnh đã dựng sẵn dọc đường */
    const made = OpenWorld.moving && OpenWorld.ready(loc.id);
    if (made) { Object.assign(sceneState, made); OpenWorld.next = null; refreshSceneSpots(); phuClearDecor(); return; }
    sceneState.decorGrid = null;
    refreshSceneSpots();
    sceneState.terrain = typeof terrainEnter === 'function' ? terrainEnter(loc, fixed()) : null;
    linhMachPlace(loc);
    refreshSceneSpots();
    sceneState.decor = sceneDecor(loc.id, fixed());
    sceneState.decorGrid = sceneDecorIndex(sceneState.decor);
    if (owOn(loc)) OpenWorld.openRoads(loc);
    phuClearDecor();
    sceneOpenSpots();
    if (OpenWorld.moving) return;
    /* Mở lại bản lưu ở vùng hoang thì đứng đúng chỗ cũ */
    const back = first && owOn(loc) ? OpenWorld.savedSpot() : null;
    if (back) { sceneState.x = back.x; sceneState.y = back.y; }
    const seat = meditateSpot();
    if ((state.autoTrain && !(back && OpenWorld.outside(back.x, back.y))) || trialActive()) {
        sceneState.x = seat.x;
        sceneState.y = seat.y + 46;
    }
}

function refreshSceneSpots() {
    sceneApplySize(currentLocation());
    sceneState.spots = sceneSpots(currentLocation());
    sceneOpenSpots();
}

/* NPC của nhiệm vụ có thể hiện ra khi địa hình đã dựng xong: rơi vào vách hay sau tường thì dời tới chỗ gần nhất đi tới được */
const sceneSpotFix = new Map();
function sceneOpenSpots() {
    const S = sceneState, loc = currentLocation();
    if (!S.decorGrid || !S.decor || S.locId !== loc.id || S.room || OpenWorld.pocket) return;
    if (sceneSpotFix.grid !== S.decorGrid) { sceneSpotFix.clear(); sceneSpotFix.grid = S.decorGrid; }
    S.spots.forEach(q => {
        if (!q.npc || q.hidden) return;
        const key = `${q.npc}:${Math.round(q.x)}:${Math.round(q.y)}`;
        if (!sceneSpotFix.has(key)) {
            const y = q.y + SCENE_NPC_FOOT, cells = OpenWorld.openCells(), end = cells.n > 50 && !cells.at(q.x, y) ? cells.near(q.x, y) : null;
            sceneSpotFix.set(key, end && Math.hypot(end.x - q.x, end.y - y) > 70 ? { x: end.x, y: end.y - SCENE_NPC_FOOT } : null);
        }
        Object.assign(q, sceneSpotFix.get(key));
    });
}

function sceneBlocked(x, y) {
    if (!owOn() && (x < SCENE_PLAYER_R || y < SCENE_PLAYER_R || x > SCENE_W - SCENE_PLAYER_R || y > SCENE_H - SCENE_PLAYER_R)) return true;
    return sceneDecorHit(x, y, SCENE_PLAYER_R - 6);
}

function sceneFieldOn() {
    return typeof actionFieldActive === 'function' && actionFieldActive();
}

function sceneMove(dt) {
    const s = sceneState;
    let dx = 0, dy = 0;
    if (s.keys.has('a') || s.keys.has('arrowleft')) dx -= 1;
    if (s.keys.has('d') || s.keys.has('arrowright')) dx += 1;
    if (s.keys.has('w') || s.keys.has('arrowup')) dy -= 1;
    if (s.keys.has('s') || s.keys.has('arrowdown')) dy += 1;
    if (dx || dy) {
        s.tx = s.ty = null;
    } else if (s.tx != null) {
        dx = s.tx - s.x;
        dy = s.ty - s.y;
        if (Math.hypot(dx, dy) < 6) { s.tx = s.ty = null; dx = dy = 0; }
    }
    const len = Math.hypot(dx, dy);
    if (!len || window._battleActive || state.activity?.type === 'travel') return;
    if (trialActive()) { s.tx = s.ty = null; return; }
    standUp();
    const step = SCENE_SPEED * renownWalkMult() * dt / len;
    const nx = s.x + dx * step, ny = s.y + dy * step;
    const movedX = !sceneBlocked(nx, s.y);
    if (movedX) s.x = nx;
    const movedY = !sceneBlocked(s.x, ny);
    if (movedY) s.y = ny;
    if (!movedX && !movedY) s.tx = s.ty = null;
    sendPosition(s.x, s.y);
}

function sceneNearest() {
    let best = null, bestDist = SCENE_INTERACT_R;
    sceneState.spots.forEach(spot => {
        if (spot.hidden || spot.anchor) return;
        const dist = Math.hypot(spot.x - sceneState.x, spot.y - sceneState.y);
        if (dist < bestDist) { best = spot; bestDist = dist; }
    });
    playersHere().forEach(p => {
        if (p.x == null) return;
        const dist = Math.hypot(p.x - sceneState.x, p.y - sceneState.y);
        if (dist < bestDist) { best = { player: p, label: `Gặp ${p.name}`, action: () => openPlayerCard(p.id) }; bestDist = dist; }
    });
    return best;
}

function sceneInteract() {
    if (sceneFieldOn() && typeof actionFieldInteract === 'function') return actionFieldInteract();
    if (window._battleActive) return;
    if (!sceneState.nearest && typeof actionZonesInteract === 'function' && actionZonesInteract()) return;
    sceneState.nearest?.action();
}

function openPlayerCard(id) {
    const p = onlinePlayers.get(id) || PhuKhach.people.get(id);
    if (!p) return;
    const isFriend = friendsState.friends.some(f => f.id === id);
    openWorldModal('playerCardModal', sectEscape(p.name), `<div class="small">${peerRealmText(p)}</div>
        <div class="loc-actions">
            ${isFriend ? `<button onclick="openChat('${id}')">💬 Chat</button>` : `<button id="playerFriendBtn">🤝 Kết bạn</button>`}
            ${PhuKhach.pvpBar(id) ? '' : `<button onclick="inviteFriendToPvP('${id}', document.querySelector('#playerCardModal b').textContent)">⚔️ Thách đấu</button>`}
            ${PhaKiep.cardButton(id)}
            ${sceneState.room?.own && PhuKhach.guests.has(id) ? `<button onclick="PhuKhach.kick('${id}');document.getElementById('playerCardModal').style.display='none'">Mời ra ngoài</button>` : ''}
        </div>${PhuKhach.pvpBar(id) ? `<p class="small">${PhuKhach.pvpBar(id)}</p>` : ''}${PhaKiep.cardNote(id)}`);
    const btn = document.getElementById('playerFriendBtn');
    if (btn) btn.onclick = () => { sendFriendRequest(id, p.name); document.getElementById('playerCardModal').style.display = 'none'; };
}

/* ---------- vẽ ---------- */
function sceneImage(key, svg) {
    let image = sceneState.images.get(key);
    if (!image) {
        image = new Image();
        image.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
        sceneState.images.set(key, image);
    }
    return image;
}

function drawUnit(ctx, image, x, y, name, color) {
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath();
    ctx.ellipse(x, y, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (image.complete && image.naturalWidth) ctx.drawImage(image, x - SCENE_AVATAR_W / 2, y - SCENE_AVATAR_H + 6, SCENE_AVATAR_W, SCENE_AVATAR_H);
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    ctx.strokeText(name, x, y - SCENE_AVATAR_H);
    ctx.fillStyle = color;
    ctx.fillText(name, x, y - SCENE_AVATAR_H);
}

/* Ảnh SVG không cắt được theo vùng nên dựng ra canvas rồi mới cắt */
function seatBuffer(image) {
    const s = sceneState;
    s.seatCanvas = s.seatCanvas || Object.assign(document.createElement('canvas'), { width: SCENE_AVATAR_W * 2, height: SCENE_AVATAR_H * 2 });
    const ctx = s.seatCanvas.getContext('2d');
    ctx.clearRect(0, 0, s.seatCanvas.width, s.seatCanvas.height);
    ctx.drawImage(image, 0, 0, s.seatCanvas.width, s.seatCanvas.height);
    return s.seatCanvas;
}

/* Ngồi: chân gập lại, thân thở nhẹ; progress đi từ đứng sang ngồi. Có ghế thì tựa ghế, không thì ngồi bế quan trên đất */
function drawSeated(ctx, image, x, y, name, color, progress = 1, chair = true) {
    const w = SCENE_AVATAR_W, h = SCENE_AVATAR_H;
    const breath = Math.sin(performance.now() / SEAT_BREATH_MS) * 1.5;
    if (chair) {
        ctx.fillStyle = '#2a1450';
        ctx.strokeStyle = '#d9c2ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(x - 26, y - h + 6, 52, h - 12);
        ctx.fill();
        ctx.stroke();
    }
    ctx.fillStyle = 'rgba(179,136,255,.18)';
    ctx.beginPath();
    ctx.arc(x, y - h * 0.5, 34 + breath * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (image.complete && image.naturalWidth) {
        const buffer = seatBuffer(image);
        const sw = buffer.width, sh = buffer.height;
        const legs = h * (1 - SEAT_TORSO - (1 - SEAT_TORSO - SEAT_LEGS) * progress);
        const waist = y - legs + breath;
        const spread = 0.25 * progress;
        for (let i = 0; i < SEAT_LEG_ROWS; i++) {
            const part = i / SEAT_LEG_ROWS;
            const width = w * (1 + spread * (i + 1) / SEAT_LEG_ROWS);
            const rowH = (y - waist) / SEAT_LEG_ROWS;
            ctx.drawImage(buffer, 0, sh * (SEAT_TORSO + (1 - SEAT_TORSO) * part), sw, sh * (1 - SEAT_TORSO) / SEAT_LEG_ROWS, x - width / 2, waist + rowH * i, width, rowH + 1);
        }
        ctx.drawImage(buffer, 0, 0, sw, sh * SEAT_TORSO, x - w / 2, waist - h * SEAT_TORSO, w, h * SEAT_TORSO + 1);
    }
    if (chair) {
        ctx.fillStyle = '#d9c2ff';
        ctx.fillRect(x - 30, y - 3, 60, 6);
    }
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    ctx.strokeText(name, x, y - h - 4);
    ctx.fillStyle = color;
    ctx.fillText(name, x, y - h - 4);
}

/* NPC đứng trong cảnh bằng hình nhân vật; có việc giao hay chờ báo lại thì treo dấu chấm than trên đầu */
const SCENE_NPC_FOOT = 22;

/* Ngọc giản truyền âm: tấm ngọc lơ lửng trên phiến đá, thay cho người không lên được Thánh Giới */
function sceneNgocGian(g, x, y, now) {
    const t = now / 1000, b = Math.sin(t * 1.7) * 3, cy = y - 46 + b;
    g.save();
    g.fillStyle = 'rgba(12,20,24,.28)'; g.beginPath(); g.ellipse(x, y, 25, 8, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = '#2b2a33'; g.lineJoin = 'round';
    const hinh = (pts, fill) => { g.beginPath(); pts.forEach(([a, c], i) => g[i ? 'lineTo' : 'moveTo'](x + a, y + c)); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    hinh([[-22, -2], [-17, -13], [17, -13], [22, -2], [15, 3], [-15, 3]], '#9c968c'); hinh([[-17, -13], [-12, -18], [12, -18], [17, -13]], '#cfc8ba');
    g.globalCompositeOperation = 'lighter';
    const q = g.createRadialGradient(x, cy, 2, x, cy, 44); q.addColorStop(0, `rgba(130,240,200,${0.5 + 0.12 * Math.sin(t * 2.4)})`); q.addColorStop(1, 'rgba(130,240,200,0)');
    g.fillStyle = q; g.beginPath(); g.arc(x, cy, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(150,250,215,.16)'; g.beginPath(); g.moveTo(x - 10, y - 17); g.lineTo(x + 10, y - 17); g.lineTo(x + 19, cy - 22); g.lineTo(x - 19, cy - 22); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.translate(x, cy); g.rotate(Math.sin(t * 0.9) * 0.05);
    g.fillStyle = '#2f8f6e'; g.strokeStyle = '#16392f'; g.beginPath(); g.roundRect(-9, -18, 18, 36, 4); g.fill(); g.stroke();
    g.fillStyle = '#7fe0b6'; g.beginPath(); g.roundRect(-6.5, -15.5, 9, 31, 3); g.fill();
    g.fillStyle = '#d8fff0'; for (let i = 0; i < 4; i++) g.fillRect(-4, -11 + i * 6.4, i === 2 ? 4 : 6, 2);
    g.fillStyle = '#e8b84a'; g.fillRect(-9, -20.5, 18, 4); g.fillRect(-9, 16.5, 18, 4);
    g.strokeStyle = '#c8303a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 20); g.lineTo(Math.sin(t * 2) * 2, 30); g.stroke();
    for (let i = 0; i < 4; i++) { const k = (t * 0.45 + i / 4) % 1, a = i * 2.1 + t; g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = '#c8ffe8'; g.beginPath(); g.arc(Math.cos(a) * (12 + i * 2), 16 - k * 48, 1.7, 0, Math.PI * 2); g.fill(); }
    g.restore();
}

function drawNpc(ctx, spot) {
    const npc = NPCS[spot.npc];
    const image = sceneImage(`npc:${spot.npc}:${npc.look?.ringRealm ?? ''}:${npc.look?.ringStage ?? ''}`, humanoidSvg(npc.look || defaultLook(), { title: npc.name }));
    const y = spot.y + SCENE_NPC_FOOT;
    drawUnit(ctx, image, spot.x, y, npc.name, spot.mark ? '#ffe066' : '#e8e8e8');
    if (!spot.mark) return;
    ctx.font = 'bold 30px serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3a2600';
    ctx.strokeText('!', spot.x, y - SCENE_AVATAR_H - 20);
    ctx.fillStyle = '#ffd400';
    ctx.fillText('!', spot.x, y - SCENE_AVATAR_H - 20);
}

function drawNpcHighlight(ctx, spot) {
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y + SCENE_NPC_FOOT, 30, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
}

function drawBubble(ctx, x, y, text) {
    ctx.font = '14px sans-serif';
    const w = Math.min(320, ctx.measureText(text).width + 18);
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.fillRect(x - w / 2, y - SCENE_AVATAR_H - 44, w, 24);
    ctx.fillStyle = '#111';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y - SCENE_AVATAR_H - 27, w - 10);
}

/* Màn rộng nhìn được nhiều cảnh hơn thay vì chừa dải đen */
function fitSceneView() {
    const canvas = sceneState.canvas;
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    sceneViewW = Math.round(Math.max(SCENE_VIEW_MIN_W, Math.min(SCENE_W, SCENE_VIEW_BASE_H * aspect)));
    sceneViewH = Math.round(Math.min(SCENE_H, sceneViewW / aspect));
    if (canvas.width !== sceneViewW) canvas.width = sceneViewW;
    if (canvas.height !== sceneViewH) canvas.height = sceneViewH;
}

function drawSpot(ctx, spot, pal, near) {
    ctx.fillStyle = near ? '#ffe9a0' : 'rgba(11,18,32,.85)';
    ctx.strokeStyle = pal[2];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '26px serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(spot.icon, spot.x, spot.y + 9);
    ctx.font = 'bold 15px sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    ctx.strokeText(spot.label, spot.x, spot.y + 50);
    ctx.fillStyle = '#fff';
    ctx.fillText(spot.label, spot.x, spot.y + 50);
}

/* Nền và các điểm tương tác vẽ sẵn một lần, mỗi khung chỉ dán lại */
function sceneBackground(pal) {
    const s = sceneState;
    if (s.bgFor === s.spots) return s.bg;
    s.bgFor = s.spots;
    s.bg = s.bg || document.createElement('canvas');
    s.bg.width = SCENE_W;
    s.bg.height = SCENE_H;
    const ctx = s.bg.getContext('2d', { alpha: false });
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    ctx.fillStyle = pal[1];
    ctx.beginPath();
    ctx.ellipse(SCENE_W / 2, SCENE_H / 2 + 60, SCENE_W / 2 - 60, SCENE_H / 2 - 70, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(241,227,191,.3)';
    ctx.fillRect(SCENE_W / 2 - 40, SCENE_H / 2, 80, SCENE_H / 2);
    s.decor.forEach(d => {
        ctx.fillStyle = d.k < 0.5 ? pal[0] : pal[2];
        ctx.globalAlpha = d.k < 0.5 ? 1 : 0.55;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    });
    s.spots.filter(spot => !spot.npc).forEach(spot => drawSpot(ctx, spot, pal, false));
    return s.bg;
}

/* Khung chỉ vẽ lại khi có gì đổi; mỗi giây vẽ một lần để bắt ảnh tải xong và bong bóng hết hạn */
function sceneDrawKey(now) {
    const s = sceneState;
    const others = playersHere().map(p => `${Math.round(p.x)},${Math.round(p.y)}`).join(';');
    const step = currentLocation().seat ? SEAT_DRAW_MS : 1000;
    const trial = trialActive() ? Math.floor(now / SCENE_DRAW_MS) : '';
    const zones = typeof actionZonesDrawKey === 'function' ? actionZonesDrawKey(now) : '';
    return [Math.round(s.x), Math.round(s.y), s.nearest?.label, s.locId, state.autoTrain, state.activity?.label, Math.floor(now / step), others, trial, zones].join('|');
}

function drawScene() {
    fitSceneView();
    const s = sceneState;
    const ctx = s.ctx;
    const pal = worldTierOfRealm(currentLocation().minR).palette;
    const camX = Math.max(0, Math.min(SCENE_W - sceneViewW, s.x - sceneViewW / 2));
    const camY = Math.max(0, Math.min(SCENE_H - sceneViewH, s.y - sceneViewH / 2));
    ctx.save();
    ctx.translate(-camX, -camY);

    ctx.drawImage(sceneBackground(pal), 0, 0);
    if (s.nearest?.npc) drawNpcHighlight(ctx, s.nearest);
    else if (s.nearest) drawSpot(ctx, s.nearest, pal, true);
    if (typeof actionZonesDrawGround === 'function') actionZonesDrawGround(ctx, performance.now());

    const units = playersHere().filter(p => p.x != null).map(p => {
        const look = p.look || defaultLook();
        const seat = s.spots.find(spot => spot.seatOf === p.id && Math.hypot(spot.x - p.x, spot.y + 46 - p.y) < SEAT_NEAR);
        const mat = meditateSpot();
        const onMat = !seat && mat && !currentLocation().seat && Math.hypot(mat.x - p.x, mat.y + 46 - p.y) < MAT_NEAR;
        return { y: p.y, draw: () => {
            const image = sceneImage(`p:${JSON.stringify(look)}`, humanoidSvg(look, { title: p.name }));
            if (seat) drawSeated(ctx, image, seat.x, seat.y + 10, p.name, '#a6ffd1');
            else if (onMat) drawSeated(ctx, image, mat.x, mat.y + 10, p.name, '#a6ffd1', 1, false);
            else drawUnit(ctx, image, p.x, p.y, p.name, '#a6ffd1');
            if (p.bubble && Date.now() < p.bubbleUntil) drawBubble(ctx, p.x, p.y, p.bubble);
        } };
    });
    s.spots.filter(spot => spot.npc).forEach(spot => units.push({ y: spot.y + SCENE_NPC_FOOT, draw: () => drawNpc(ctx, spot) }));
    const walking = new Set(playersHere().filter(p => p.x != null).map(p => p.id));
    s.spots.filter(spot => spot.seatOf && spot.seatOf !== state.profileId && !walking.has(spot.seatOf)).forEach(spot => {
        const look = spot.look || defaultLook();
        units.push({ y: spot.y, draw: () => drawSeated(ctx, sceneImage(`p:${JSON.stringify(look)}`, humanoidSvg(look, { title: spot.seatName })), spot.x, spot.y + 10, spot.seatName, '#d9c2ff') });
    });
    const trial = trialActive();
    const seated = state.autoTrain || trial ? meditateSpot() : null;
    s.sitAt = seated ? s.sitAt || performance.now() : 0;
    units.push({ y: s.y, draw: () => {
        const look = playerLook();
        const image = sceneImage(`me:${JSON.stringify(look)}`, humanoidSvg(look, { title: state.name }));
        if (trial) drawTrialEffect(ctx, seated.x, seated.y + 10, trialFor(trial.realm).effect, trialFor(trial.realm).color, performance.now());
        else if (seated && tichDietActive()) drawTichDiet(ctx, seated.x, seated.y + 10, performance.now());
        if (seated) drawSeated(ctx, image, seated.x, seated.y + 10, state.name || '', '#ffe9a0', Math.min(1, (performance.now() - s.sitAt) / SEAT_SIT_MS), !!currentLocation().seat);
        else drawUnit(ctx, image, s.x, s.y, state.name || '', '#ffe9a0');
        if (s.bubble && Date.now() < s.bubble.until) drawBubble(ctx, s.x, s.y, s.bubble.text);
        if (state.autoTrain) {
            ctx.font = '22px serif';
            ctx.textAlign = 'center';
            ctx.fillText('🧘', s.x + 34, s.y - 34);
        }
    } });
    if (typeof actionZonesUnits === 'function') units.push(...actionZonesUnits(ctx, performance.now()));
    units.sort((a, b) => a.y - b.y).forEach(u => u.draw());
    ctx.restore();

    if (s.nearest) {
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        const text = `${touchUI() ? '' : '[E] '}${s.nearest.label}`;
        const w = ctx.measureText(text).width + 30;
        ctx.fillStyle = 'rgba(0,0,0,.75)';
        ctx.fillRect(sceneViewW / 2 - w / 2, sceneViewH - 46, w, 32);
        ctx.fillStyle = '#ffe9a0';
        ctx.fillText(text, sceneViewW / 2, sceneViewH - 24);
    }
    if (trial) drawTrialProgress(ctx, trial, sceneViewW, sceneViewH);
    if (state.activity?.type === 'travel') {
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        ctx.fillRect(0, 0, sceneViewW, sceneViewH);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(state.activity.label, sceneViewW / 2, sceneViewH / 2);
    }
}

function sceneFrame(now) {
    requestAnimationFrame(sceneFrame);
    const s = sceneState;
    if (s.view !== 'scene' || !state.root?.elements) { s.lastFrame = now; return; }
    if (s.locId !== state.location) enterScene();
    if (typeof actionFieldOpen === 'function' && !sceneFieldOn()) actionFieldOpen(state.location);
    if (sceneFieldOn() || !s.ctx) { s.lastFrame = now; return; }
    const dt = Math.min(SCENE_MAX_DT, (now - s.lastFrame) / 1000 || 0);
    s.lastFrame = now;
    sceneMove(dt);
    if (typeof actionZonesUpdate === 'function') actionZonesUpdate(dt);
    playersHere().forEach(p => {
        if (p.tx == null) return;
        p.x += (p.tx - p.x) * Math.min(1, dt * 8);
        p.y += (p.ty - p.y) * Math.min(1, dt * 8);
    });
    s.nearest = sceneNearest();
    const key = sceneDrawKey(now);
    if (key === s.drawKey || now - s.lastDraw < SCENE_DRAW_MS) return;
    s.drawKey = key;
    s.lastDraw = now;
    drawScene();
}

function showSceneBubble(player, text) {
    sceneState.drawKey = null;
    if (player) {
        player.bubble = text;
        player.bubbleUntil = Date.now() + SAY_SHOW_MS;
    } else {
        sceneState.bubble = { text, until: Date.now() + SAY_SHOW_MS };
    }
}

/* ---------- khung & điều khiển ---------- */
function setWorldView(view) {
    if (view === 'map') { OpenMap.open(); return; }
    sceneState.view = view;
    renderWorldViewTabs();
}

function renderWorldViewTabs() {
    const tabs = $('worldViewTabs');
    if (!tabs) return;
    const here = playersHere().length;
    const huntable = (currentLocation().enemies || []).length > 0;
    const autoHunt = huntable ? `<button class="filter-chip ${state.autoHunt ? 'active' : ''}" onclick="toggleAutoHunt()">🔁 Săn liên tục: ${state.autoHunt ? 'ON' : 'OFF'}</button>` : '';
    tabs.innerHTML = `<button class="filter-chip ${sceneState.view === 'scene' ? 'active' : ''}" onclick="setWorldView('scene')">🚶 Bên trong</button>
        <button class="filter-chip" onclick="setWorldView('map')">🗺️ Thiên Hạ Đồ</button>${selfForging() ? '<button class="filter-chip" onclick="openForge()">🔨 Rèn đồ</button><button class="filter-chip" onclick="openPillExchange()">⚗️ Đổi đan</button>' : ''}
        ${autoHunt}
        <span class="small">👥 ${here + 1} người tại đây · ${Math.max(worldServer.online, onlinePlayers.size + 1)} online</span>`;
    $('sceneHost').style.display = sceneState.view === 'scene' ? 'flex' : 'none';
}

/* Khi có trận, khung chiến đấu được đưa vào khung thế giới, đè lên cảnh bên trong */
function syncBattleOverlay() {
    const panel = document.querySelector('.panel-combat');
    const stage = $('sceneHost');
    if (!panel || !stage) return;
    const fighting = !!state.currentEnemy || !!coop.helping?.arena;
    if (fighting === panel.classList.contains('battle-overlay')) return;
    if (fighting) {
        standUp();
        panel.dataset.homeReady = '1';
        panel.__home = panel.__home || { parent: panel.parentNode, next: panel.nextElementSibling };
        setWorldView('scene');
        stage.appendChild(panel);
    } else {
        panel.__home.parent.insertBefore(panel, panel.__home.next);
    }
    panel.classList.toggle('battle-overlay', fighting);
    $('runBtn').style.display = state.currentEnemy ? 'inline-block' : 'none';
}

function isTypingTarget(target) {
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName);
}

function scenePointer(event) {
    const rect = sceneState.canvas.getBoundingClientRect();
    const scale = Math.max(sceneViewW / rect.width, sceneViewH / rect.height);
    const padX = (rect.width - sceneViewW / scale) / 2;
    const padY = (rect.height - sceneViewH / scale) / 2;
    const camX = Math.max(0, Math.min(SCENE_W - sceneViewW, sceneState.x - sceneViewW / 2));
    const camY = Math.max(0, Math.min(SCENE_H - sceneViewH, sceneState.y - sceneViewH / 2));
    sceneState.tx = (event.clientX - rect.left - padX) * scale + camX;
    sceneState.ty = (event.clientY - rect.top - padY) * scale + camY;
}

function initScene() {
    const host = $('sceneHost');
    if (!host) { requestAnimationFrame(sceneFrame); return; }
    host.innerHTML = `<canvas id="sceneCanvas" width="${sceneViewW}" height="${sceneViewH}" tabindex="0" aria-label="Bên trong khu vực, đi bằng WASD, tương tác bằng E"></canvas>
        <div class="chat-input-row">
            <button onclick="sceneInteract()">Tương tác (E)</button>
            <input id="sceneSay" type="text" maxlength="${SAY_MAX_LENGTH}" placeholder="Nói với mọi người tại đây" aria-label="Nói với mọi người tại đây"
                onkeydown="if(event.key==='Enter'){sendSay(this.value);this.value='';}">
        </div>`;
    sceneState.canvas = $('sceneCanvas');
    sceneState.ctx = sceneState.canvas.getContext('2d', { alpha: false });
    sceneState.canvas.addEventListener('pointerdown', scenePointer);
    window.addEventListener('keydown', event => {
        if (sceneState.view !== 'scene' || isTypingTarget(event.target) || sceneFieldOn()) return;
        const key = event.key.toLowerCase();
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
            sceneState.keys.add(key);
            if (key.startsWith('arrow')) event.preventDefault();
        } else if (key === 'e' && !event.repeat) {
            sceneInteract();
        }
    });
    window.addEventListener('keyup', event => sceneState.keys.delete(event.key.toLowerCase()));
    window.addEventListener('blur', () => sceneState.keys.clear());
    renderWorldViewTabs();
    requestAnimationFrame(sceneFrame);
}

if (typeof window !== 'undefined') Object.assign(window, { setWorldView, sceneInteract, initScene, syncBattleOverlay, scenePlaza, sceneEntry, sceneBossSpot, sceneDecorHit, sceneIsField, sceneSizeFor, enterScene, refreshSceneSpots });
