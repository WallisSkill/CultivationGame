/* ===========================
    HIỆN DIỆN ONLINE
    - Máy chủ phát hồ sơ cho mọi người mỗi lần 'register', nên ta đăng ký lại định kỳ
      kèm địa điểm và điểm thiên kiêu: ai online đều thấy nhau, không cần kết bạn.
    - Máy chủ không báo khi người lạ rời đi: quá hạn không nghe tin thì coi như đã rời.
    - Vị trí và lời nói gửi qua pvp_relay (sessionId 'world') tới người cùng địa điểm.
    - Điểm của người khác nhớ cục bộ để bảng thiên kiêu còn hiện khi họ offline.
   - Máy chủ mới có phòng theo địa điểm và bảng thiên kiêu chung: khi nhận được
     world_players thì chuyển sang dùng các lệnh world_*, máy chủ cũ vẫn chạy kiểu relay.
=========================== */
const WORLD_SESSION = 'world';
const PRESENCE_INTERVAL_MS = 15000;
const PRESENCE_EXPIRE_MS = 40000;
const PRESENCE_FULL_MS = 60000;
const LOOK_CHECK_MS = 2000;
const POSITION_SEND_MS = 250;
const POSITION_PEER_LIMIT = 20;
const SAY_MAX_LENGTH = 120;
const SAY_SHOW_MS = 6000;
const RENOWN_SHARED_LOCATIONS = 12;
const RENOWN_CACHE_KEY = 'tt_renown_cache';
const RENOWN_CACHE_MS = 7 * 86400 * 1000;

const TOKEN_KEY = 'tt_token';

const onlinePlayers = new Map();
const serverBoards = {};
const worldServer = { active: false, online: 0 };
let renownCache = {};
let positionSentAt = 0;
let positionSent = null;
let presenceFullAt = 0;
let lookSent = null;
let renownSaveTimer = null;

function initPresence() {
    try {
        renownCache = JSON.parse(localStorage.getItem(RENOWN_CACHE_KEY) || '{}');
    } catch (e) {
        console.error('Failed to load renown cache:', e);
    }
    const now = Date.now();
    Object.keys(renownCache).forEach(id => { if (now - renownCache[id].ts > RENOWN_CACHE_MS) delete renownCache[id]; });
    setInterval(sendPresence, PRESENCE_INTERVAL_MS);
    setInterval(syncLook, LOOK_CHECK_MS);
    setInterval(expirePlayers, PRESENCE_EXPIRE_MS / 2);
}

function saveRenownCache() {
    if (renownSaveTimer) return;
    renownSaveTimer = setTimeout(() => {
        renownSaveTimer = null;
        try {
            localStorage.setItem(RENOWN_CACHE_KEY, JSON.stringify(renownCache));
        } catch (e) {
            console.error('Failed to save renown cache:', e);
        }
    }, PRESENCE_INTERVAL_MS);
}

function sharedRenown() {
    const entries = Object.entries(state.renown || {}).sort((a, b) => b[1] - a[1]).slice(0, RENOWN_SHARED_LOCATIONS);
    return Object.fromEntries(entries);
}

function sendPresence() {
    if (!window.matchConnected || !state.root?.elements) return;
    const now = Date.now();
    const full = !worldServer.active || now - presenceFullAt >= PRESENCE_FULL_MS;
    if (full) {
        presenceFullAt = now;
        registerProfile();
    }
    wsSend({ type: 'world_enter', loc: state.location });
    reportRenown();
    if (full) {
        wsSend({ type: 'ranked_claim', token: profileToken() });
        wsSend({ type: 'boss_get' });
    }
}

/* Đổi trang phục là báo ngay, không đợi lượt đăng ký hồ sơ định kỳ */
function syncLook() {
    if (!window.matchConnected || !state.root?.elements) return;
    const look = playerLook();
    const text = JSON.stringify(look);
    if (text === lookSent) return;
    lookSent = text;
    registerProfile();
    if (isHuVoHolder() || state.huVoDisciple) wsSend({ type: 'huvo_look', look });
}

function profileToken() {
    let token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        token = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
        localStorage.setItem(TOKEN_KEY, token);
    }
    return token;
}

function reportRenown(loc = state.location) {
    const score = state.renown?.[loc] || 0;
    if (score > 0) wsSend({ type: 'tianjiao_report', loc, score, token: profileToken() });
}

function cleanName(name) {
    return String(name || 'Tu Sĩ').slice(0, 24);
}

function noteProfile(profile) {
    if (!/^[\w-]{1,64}$/.test(profile?.id || '') || profile.id === state.profileId) return;
    const known = onlinePlayers.get(profile.id);
    const loc = LOCATIONS[profile.loc] ? profile.loc : null;
    const player = known || { x: null, y: null, tx: null, ty: null };
    Object.assign(player, {
        id: profile.id, name: cleanName(profile.name), look: profile.look || null, loc,
        realmIndex: Number(profile.realmIndex) || 0, realmStage: Number(profile.realmStage) || 0, lastSeen: Date.now()
    });
    if (known && known.loc !== loc) player.x = player.y = player.tx = player.ty = null;
    onlinePlayers.set(profile.id, player);
    PhuKhach.note(player);
    if (profile.renown && typeof profile.renown === 'object') {
        const renown = {};
        Object.entries(profile.renown).forEach(([id, score]) => {
            if (LOCATIONS[id] && Number.isFinite(score) && score > 0) renown[id] = Math.floor(score);
        });
        renownCache[profile.id] = { name: player.name, renown, ts: Date.now() };
        saveRenownCache();
    }
}

function expirePlayers() {
    if (worldServer.active) return;
    const limit = Date.now() - PRESENCE_EXPIRE_MS;
    onlinePlayers.forEach((player, id) => { if (player.lastSeen < limit) onlinePlayers.delete(id); });
}

/* Đang ở trong động phủ thì chỉ thấy người cùng gian; ở ngoài thì không thấy người đã vào nhà ai (look.o) */
function playersHere() {
    if (sceneState.room) return PhuKhach.peers();
    return [...onlinePlayers.values()].filter(p => p.loc === state.location && !p.look?.o
        && (worldServer.active || Date.now() - p.lastSeen < PRESENCE_EXPIRE_MS));
}

function knownPlayerScores(locId) {
    if (serverBoards[locId]) return serverBoards[locId].filter(entry => entry.id !== state.profileId);
    return Object.entries(renownCache)
        .filter(([, entry]) => entry.renown?.[locId] > 0)
        .map(([id, entry]) => ({ id, name: entry.name, score: entry.renown[locId] }));
}

function requestTianjiaoBoard(locId) {
    wsSend({ type: 'tianjiao_get', loc: locId });
}

function roomPlayer(data) {
    if (!/^[\w-]{1,64}$/.test(data?.id || '') || data.id === state.profileId) return null;
    const player = onlinePlayers.get(data.id) || { x: null, y: null, tx: null, ty: null };
    Object.assign(player, {
        id: data.id, name: cleanName(data.name ?? player.name), look: data.look ?? player.look ?? null, loc: state.location,
        realmIndex: Number(data.realmIndex ?? player.realmIndex) || 0, realmStage: Number(data.realmStage ?? player.realmStage) || 0,
        lastSeen: Date.now()
    });
    if (Number.isFinite(data.x) && Number.isFinite(data.y)) {
        if (player.x == null) { player.x = data.x; player.y = data.y; }
        player.tx = data.x;
        player.ty = data.y;
    }
    onlinePlayers.set(data.id, player);
    if (data.look) PhuKhach.note(player);
    return player;
}

function handleWorldMessage(msg) {
    if (msg.type.startsWith('world_trial')) { PhaKiep.receive(msg); return; }
    switch (msg.type) {
        case 'world_players':
            worldServer.active = true;
            worldServer.online = Number(msg.online) || 0;
            if (msg.loc === state.location) {
                onlinePlayers.forEach((p, id) => { if (p.loc === state.location) onlinePlayers.delete(id); });
                (msg.players || []).forEach(roomPlayer);
                serverBoards[msg.loc] = msg.board || [];
            }
            break;
        case 'world_join':
            roomPlayer(msg.player);
            break;
        case 'world_leave':
            onlinePlayers.delete(msg.id);
            break;
        case 'world_pos':
            roomPlayer({ id: msg.id, x: msg.x, y: msg.y });
            break;
        case 'world_moves':
            if (msg.loc === state.location && Array.isArray(msg.moves)) {
                msg.moves.forEach(([id, x, y]) => roomPlayer({ id, x, y }));
            }
            break;
        case 'world_say': {
            const player = onlinePlayers.get(msg.id);
            if (player && typeof msg.text === 'string') {
                showSceneBubble(player, msg.text);
                log(`💬 ${sectEscape(player.name)}: ${sectEscape(msg.text)}`);
            }
            break;
        }
        case 'tianjiao_board':
            serverBoards[msg.loc] = msg.board || [];
            break;
    }
    if (['world_players', 'world_join', 'world_leave'].includes(msg.type)) PhaKiep.receive(msg);
}

function relayWorld(to, kind, data) {
    return wsSend({ type: 'pvp_relay', to, sessionId: WORLD_SESSION, kind, data });
}

function broadcastHere(kind, data) {
    playersHere().slice(0, POSITION_PEER_LIMIT).forEach(p => relayWorld(p.id, kind, data));
}

function sendPosition(x, y) {
    if (sceneState.room) return;
    const now = Date.now();
    if (now - positionSentAt < POSITION_SEND_MS) return;
    positionSentAt = now;
    const spot = `${Math.round(x)},${Math.round(y)}`;
    if (spot === positionSent) return;
    positionSent = spot;
    if (worldServer.active) {
        wsSend({ type: 'world_pos', x: Math.round(x), y: Math.round(y) });
        return;
    }
    broadcastHere('pos', { x: Math.round(x), y: Math.round(y), loc: state.location });
}

function sendSay(text) {
    if (sceneState.room) { PhuKhach.say(text); return; }
    const clean = text.trim().slice(0, SAY_MAX_LENGTH);
    if (!clean) return;
    if (worldServer.active) wsSend({ type: 'world_say', text: clean });
    else broadcastHere('say', { text: clean, loc: state.location });
    showSceneBubble(null, clean);
    log(`💬 ${sectEscape(state.name)}: ${sectEscape(clean)}`);
}

function handleWorldRelay(msg) {
    const player = onlinePlayers.get(msg.from);
    const data = msg.data;
    if (!player || !data || data.loc !== state.location) return;
    player.lastSeen = Date.now();
    player.loc = data.loc;
    if (msg.kind === 'pos' && Number.isFinite(data.x) && Number.isFinite(data.y)) {
        if (player.x == null) { player.x = data.x; player.y = data.y; }
        player.tx = data.x;
        player.ty = data.y;
    } else if (msg.kind === 'say' && typeof data.text === 'string') {
        const text = data.text.slice(0, SAY_MAX_LENGTH);
        showSceneBubble(player, text);
        log(`💬 ${sectEscape(player.name)}: ${sectEscape(text)}`);
    } else if (msg.kind === 'kiep') PhaKiep.answer(player, data);
}

if (typeof window !== 'undefined') Object.assign(window, { sendSay });
