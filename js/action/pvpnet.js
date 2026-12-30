/* PvP trực tiếp: hai máy cùng đánh trong sàn đấu, mỗi máy giữ máu của chính mình.
   Gửi trạng thái ~12 lần/giây ('ps') và từng đòn ('pe'); chỉ bên thua tự báo bại */
const PVP_NET_VERSION = 2;
const PVP_NET_SNAP_MS = 83;
const PVP_NET_FINAL_WAIT_MS = 6000;
const PVP_NET_WIN_WAIT_MS = 10000;
const PVP_NET_DEPTH = 6;
const PVP_NET_ARRAY_MAX = 32;
const PVP_NET_STR_MAX = 40;
const PVP_NET_STATE_MAX = 12;
const PVP_NET_STATUS_MAX = 6;
const PVP_NET_WINDOW_MAX_MS = 2000;
const PVP_NET_X_KEYS = new Set(['x', 'tx', 'ax', 'ox', 'x0', 'x1']);
const PVP_NET_ANGLE_KEYS = new Set(['a', 'f', 'angle', 'facing', 'dir']);
const PVP_NET_VX_KEYS = new Set(['vx', 'dx']);
const PVP_NET_INT_KEYS = new Set(['x', 'y', 'tx', 'ty', 'ax', 'ay', 'ox', 'oy', 'x0', 'y0', 'x1', 'y1', 'vx', 'vy', 'dx', 'dy', 't']);

const PvpNet = {
    active: false,
    phase: null,
    foe: null,
    timer: null,
    mine: null,
    last: null,
    peer: null,
    peerFinal: null,
    settleAt: 0,
    waitUntil: 0
};

function pvpNetSupported() {
    return typeof ActionArena !== 'undefined' && typeof actionPvpBattle === 'function'
        && typeof actionApplyRemoteState === 'function' && typeof ActionArena.replayRemoteEvent === 'function';
}

function pvpNetKitFlag() {
    return pvpNetSupported() ? PVP_NET_VERSION : 0;
}

function pvpNetWidth() {
    return Number(ActionArena.W) || (typeof ACTION_W !== 'undefined' ? ACTION_W : 0);
}

function pvpNetNum(v, fallback = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

function pvpNetClean(v, depth = 0) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    if (typeof v === 'string') return v.slice(0, PVP_NET_STR_MAX);
    if (typeof v === 'boolean' || v === null) return v;
    if (typeof v !== 'object' || depth >= PVP_NET_DEPTH) return undefined;
    if (Array.isArray(v)) return v.slice(0, PVP_NET_ARRAY_MAX).map(x => pvpNetClean(x, depth + 1)).filter(x => x !== undefined);
    if (Object.getPrototypeOf(v) !== Object.prototype || ('side' in v && 'hp' in v)) return undefined;
    const out = {};
    for (const k of Object.keys(v)) {
        const c = pvpNetClean(v[k], depth + 1);
        if (c !== undefined) out[k] = c;
    }
    return out;
}

function pvpNetPoint(v) {
    if (!v || typeof v !== 'object' || !Number.isFinite(Number(v.x)) || !Number.isFinite(Number(v.y))) return undefined;
    return { x: Number(v.x), y: Number(v.y) };
}

/* Chỉ làm tròn khóa tọa độ/góc ở tầng ngoài của sự kiện; def (tham số kỹ năng) giữ nguyên */
function pvpNetPack(evt) {
    const out = {};
    for (const k of Object.keys(evt)) {
        const v = evt[k];
        if (k === 'aim') {
            const pt = pvpNetPoint(v);
            if (pt) out.aim = { x: Math.round(pt.x), y: Math.round(pt.y) };
            continue;
        }
        if (typeof v === 'number' && Number.isFinite(v)) {
            out[k] = PVP_NET_INT_KEYS.has(k) ? Math.round(v) : PVP_NET_ANGLE_KEYS.has(k) ? Math.round(v * 1000) / 1000 : v;
            continue;
        }
        const c = pvpNetClean(v, 1);
        if (c !== undefined) out[k] = c;
    }
    return out;
}

/* Hai bên đều đứng bên trái màn hình của mình, nên lật trục x khi nhận; chỉ tầng ngoài và aim */
function pvpNetMirror(evt) {
    const W = pvpNetWidth();
    const out = {};
    for (const k of Object.keys(evt)) {
        const v = evt[k];
        if (k === 'aim') {
            const pt = pvpNetPoint(v);
            if (pt) out.aim = { x: W - pt.x, y: pt.y };
            continue;
        }
        if (typeof v === 'number') {
            if (!Number.isFinite(v)) continue;
            out[k] = PVP_NET_X_KEYS.has(k) ? W - v : PVP_NET_ANGLE_KEYS.has(k) ? Math.PI - v : PVP_NET_VX_KEYS.has(k) ? -v : v;
            continue;
        }
        const c = pvpNetClean(v, 1);
        if (c !== undefined) out[k] = c;
    }
    return out;
}

function pvpNetStart(enemy, kit) {
    if (!pvpNetSupported() || pvpNetNum(kit?.net) !== PVP_NET_VERSION || !enemy) return false;
    pvpNetStop();
    if (!actionPvpBattle(enemy, { remote: true })) return false;
    const foe = (typeof actionRemoteFoe === 'function' && actionRemoteFoe()) || (Array.isArray(ActionArena.foes) ? ActionArena.foes[0] : null);
    if (!foe) { ActionArena.forfeit(); return false; }
    foe.remote = true;
    Object.assign(PvpNet, { active: true, phase: 'fight', foe, mine: null, last: null, peer: null, peerFinal: null, settleAt: 0, waitUntil: 0 });
    ActionArena.onLocalEvent = pvpNetLocalEvent;
    PvpNet.timer = setInterval(pvpNetTick, PVP_NET_SNAP_MS);
    pvpNetSendState();
    if (typeof log === 'function') log(`⚔️ Giao đấu trực tiếp với ${enemy.name}!`);
    const gap = luckGap(ActionArena.player, foe);
    if (Math.abs(gap) > 0.03) ActionArena.say?.(gap > 0 ? 'Vận khí của ngươi áp chế đối thủ' : 'Vận khí đối thủ đang áp chế ngươi');
    return true;
}

function pvpNetStop() {
    if (PvpNet.timer) clearInterval(PvpNet.timer);
    if (typeof ActionArena !== 'undefined' && ActionArena.onLocalEvent === pvpNetLocalEvent) ActionArena.onLocalEvent = null;
    Object.assign(PvpNet, { active: false, phase: null, foe: null, timer: null, mine: null, last: null, peer: null, peerFinal: null, settleAt: 0, waitUntil: 0 });
}

function pvpNetSnapshot() {
    const p = ActionArena.player;
    const ls = typeof ActionArena.localState === 'function' ? ActionArena.localState() : p;
    if (!p || !ls) return null;
    const now = typeof actionNow === 'function' ? actionNow() : 0;
    const snap = {
        x: Math.round(pvpNetNum(ls.x)), y: Math.round(pvpNetNum(ls.y)), f: Math.round(pvpNetNum(ls.facing) * 100) / 100,
        s: String(ls.state || 'idle').slice(0, PVP_NET_STATE_MAX),
        h: Math.max(0, Math.round(pvpNetNum(ls.hp))), m: Math.max(1, Math.round(pvpNetNum(ls.maxHp, 1)))
    };
    if (ls.castType) snap.c = String(ls.castType).slice(0, PVP_NET_STATE_MAX);
    if (ls.shield > 0) snap.sh = Math.round(ls.shield);
    const du = Math.round(pvpNetNum(ls.dodgeUntil) - now), pu = Math.round(pvpNetNum(ls.parryUntil) - now);
    if (du > 0) snap.du = du;
    if (pu > 0) snap.pu = pu;
    const kinds = [...new Set((p.statuses || []).filter(s => s && s.until > now).map(s => String(s.kind).slice(0, PVP_NET_STATE_MAX)))];
    if (kinds.length) snap.st = kinds.slice(0, PVP_NET_STATUS_MAX);
    return snap;
}

function pvpNetSendState() {
    if (PvpNet.phase === 'fight') {
        if (!ActionArena.running) return;
        const snap = pvpNetSnapshot();
        if (!snap) return;
        PvpNet.last = snap;
        pvpRelay('ps', snap);
        return;
    }
    if (PvpNet.mine) pvpRelay('ps', { ...(PvpNet.last || {}), s: 'idle', st: undefined, c: undefined, du: undefined, pu: undefined, h: PvpNet.mine.h, m: PvpNet.mine.m, e: 1 });
}

function pvpNetTick() {
    if (!PvpNet.active) return pvpNetStop();
    if (typeof pvpSession === 'undefined' || !pvpSession.active) return pvpNetStop();
    pvpNetSendState();
    if (PvpNet.phase === 'final') return pvpNetSettle();
    if (PvpNet.phase === 'wait' && Date.now() >= PvpNet.waitUntil) {
        if (typeof log === 'function') log('🏁 Trận PvP kết thúc.');
        endPvPSession();
    }
}

function pvpNetLocalEvent(evt) {
    if (!PvpNet.active || PvpNet.phase !== 'fight' || !evt || typeof evt !== 'object') return;
    pvpRelay('pe', pvpNetPack(evt));
}

function pvpNetOnState(d) {
    if (!PvpNet.active || !d || typeof d !== 'object') return;
    const h = Math.max(0, Math.round(pvpNetNum(d.h))), m = Math.max(1, Math.round(pvpNetNum(d.m, 1)));
    const frac = Math.min(1, h / m);
    PvpNet.peer = { h, m };
    if (d.e) PvpNet.peerFinal = { h, m };
    const enemy = typeof state !== 'undefined' ? state.currentEnemy : null;
    if (enemy?.isPvP) enemy.hp = Math.round(frac * (enemy.maxHp || 1));
    const foe = PvpNet.foe;
    if (PvpNet.phase === 'fight' && ActionArena.running && foe && Number.isFinite(Number(d.x)) && Number.isFinite(Number(d.y))) {
        const maxHp = foe.maxHp || 1;
        const now = typeof actionNow === 'function' ? actionNow() : 0;
        actionApplyRemoteState(foe, {
            x: pvpNetWidth() - Number(d.x), y: Number(d.y), facing: Math.PI - pvpNetNum(d.f),
            state: typeof d.s === 'string' ? d.s.slice(0, PVP_NET_STATE_MAX) : 'idle',
            castType: typeof d.c === 'string' ? d.c.slice(0, PVP_NET_STATE_MAX) : null,
            hp: frac * maxHp, maxHp, shield: Math.max(0, pvpNetNum(d.sh)) / m * maxHp,
            dodgeUntil: d.du > 0 ? now + Math.min(pvpNetNum(d.du), PVP_NET_WINDOW_MAX_MS) : 0,
            parryUntil: d.pu > 0 ? now + Math.min(pvpNetNum(d.pu), PVP_NET_WINDOW_MAX_MS) : 0,
            statuses: Array.isArray(d.st) ? d.st.slice(0, PVP_NET_STATUS_MAX).filter(k => typeof k === 'string').map(k => ({ kind: k.slice(0, PVP_NET_STATE_MAX) })) : []
        });
    }
    if (PvpNet.phase === 'final') pvpNetSettle();
}

function pvpNetOnEvent(d) {
    if (!PvpNet.active || PvpNet.phase !== 'fight' || !ActionArena.running || !PvpNet.foe || !d || typeof d !== 'object' || Array.isArray(d)) return;
    ActionArena.replayRemoteEvent(PvpNet.foe, pvpNetMirror(d));
}

/* Sàn đấu kết thúc: chết hoặc bỏ chạy thì tự nhận thua; hết giờ hay hạ được bóng đối thủ thì chờ đối chiếu máu */
function pvpNetArenaEnd(result, summary) {
    if (!PvpNet.active) return false;
    ActionArena.pvp = false;
    window._battleActive = false;
    if (ActionArena.onLocalEvent === pvpNetLocalEvent) ActionArena.onLocalEvent = null;
    if (typeof pvpSession === 'undefined' || !pvpSession.active) {
        pvpNetStop();
        if (typeof renderAll === 'function') renderAll();
        return true;
    }
    if (!summary?.timeout && result !== 'win') {
        pvpNetStop();
        pvpBoardLost();
        if (typeof renderAll === 'function') renderAll();
        return true;
    }
    const p = summary?.player || ActionArena.player || {};
    PvpNet.mine = { h: Math.max(0, Math.round(pvpNetNum(p.hp))), m: Math.max(1, Math.round(pvpNetNum(p.maxHp, 1))) };
    PvpNet.phase = 'final';
    PvpNet.settleAt = Date.now() + PVP_NET_FINAL_WAIT_MS;
    if (typeof log === 'function') log(summary?.timeout ? '⌛ Hết giờ, đang đối chiếu sinh lực với đối thủ...' : '⏳ Đang chờ đối thủ xác nhận...');
    pvpNetSendState();
    pvpNetSettle();
    if (typeof renderAll === 'function') renderAll();
    return true;
}

function pvpNetSettle() {
    if (!PvpNet.active || PvpNet.phase !== 'final' || !PvpNet.mine) return;
    const mine = PvpNet.mine;
    const theirs = PvpNet.peerFinal || (Date.now() >= PvpNet.settleAt ? PvpNet.peer || mine : null);
    if (!theirs) return;
    const cmp = mine.h * theirs.m - theirs.h * mine.m;
    if (cmp < 0) {
        pvpNetStop();
        pvpBoardLost();
    } else if (cmp === 0) {
        pvpNetStop();
        if (typeof log === 'function') log('🤝 Hết giờ, trận PvP hòa.');
        pvpRelay('end', { result: 'draw' });
        endPvPSession();
    } else {
        PvpNet.phase = 'wait';
        PvpNet.waitUntil = Date.now() + PVP_NET_WIN_WAIT_MS;
    }
    if (typeof renderAll === 'function') renderAll();
}

window.PvpNet = PvpNet;
