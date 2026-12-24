/* ===========================================================
   LIỄM TỨC — giấu hoặc giả tu vi. Chỉ giả được thấp hơn; cao nhất là Đại Viên Mãn của chính cảnh giới đang có.
   Người khác chỉ thấy vòng và cảnh giới mình chọn cho họ thấy; ai cảnh giới cao hơn cảnh giới THẬT của mình thì nhìn thấu.
   state.veil = null (để lộ) | { hide: true } | { realm, stage }
   Với người chơi khác: look.veil đi kèm hồ sơ, realmIndex trong hồ sơ vẫn là thật để ghép trận cho đúng;
   máy của người xem tự quyết định thấy thật hay giả.
=========================================================== */
const VEIL_FROM = 1;      /* Trúc Cơ mới biết thu liễm khí tức */
const VEIL_HIDDEN = 'Không nhìn thấu';

function veilActive() {
    const v = typeof state !== 'undefined' && state?.veil;
    const realm = state?.realmIndex || 0;
    if (!v || realm < VEIL_FROM) return null;
    return v.hide || v.realm <= realm ? v : null;
}

/* Cảnh giới người ở cảnh giới viewer thấy khi nhìn một người thật ở realm đang che bằng veil; null: không nhìn thấu */
function veilSeen(realm, stage, veil, viewer) {
    if (!veil || viewer > realm || (!veil.hide && veil.realm > realm)) return { realm, stage, true: !!veil };
    return veil.hide ? null : { realm: veil.realm, stage: veil.stage };
}

function veilClean(v) {
    if (!v || typeof v !== 'object') return null;
    if (v.hide === true) return { hide: true };
    const realm = Math.floor(Number(v.realm)), stage = Math.floor(Number(v.stage));
    return realm >= 0 && realm < REALM_COUNT && stage >= 0 && stage < STAGES.length ? { realm, stage } : null;
}

/* Mình trong mắt một NPC cảnh giới their */
function mySeenBy(their) {
    return veilSeen(state.realmIndex || 0, state.realmStage || 0, veilActive(), their ?? -1);
}

/* Người chơi khác trong mắt mình */
function peerSeen(p) {
    return veilSeen(p.realmIndex || 0, p.realmStage || 0, veilClean(p.look?.veil), state.realmIndex || 0);
}

function peerRealmText(p) {
    const s = peerSeen(p);
    if (!s) return VEIL_HIDDEN;
    return `${REALMS[s.realm] || ''} ${STAGES[s.stage] || ''}${s.true ? ' (đang giấu tu vi, ngươi nhìn thấu)' : ''}`;
}

/* Hình người chơi khác: vòng theo điều mình thấy được */
const peerLooks = new WeakMap();
function peerLook(p) {
    if (!p.look) return null;
    const s = peerSeen(p), key = s ? `${s.realm}|${s.stage}` : 'x', old = peerLooks.get(p.look);
    if (old?.key === key) return old.look;
    const look = { ...p.look, ringRealm: s && !p.look.pham ? s.realm : null, ringStage: s && s.realm === REALM_COUNT - 1 ? s.stage : 0 };
    peerLooks.set(p.look, { key, look });
    return look;
}

/* Ghi lớp che vào hình của mình: vòng hiện ra là vòng cho người đời thấy */
function veilLook(look) {
    const v = veilActive();
    if (!v) return look;
    look.veil = v;
    look.ringRealm = v.hide ? null : v.realm;
    look.ringStage = !v.hide && v.realm === REALM_COUNT - 1 ? v.stage : 0;
    return look;
}

function veilText() {
    const v = veilActive();
    return !v ? '' : v.hide ? 'Đang giấu tu vi' : `Đang giả ${REALMS[v.realm]} ${STAGES[v.stage]}`;
}

function setVeil(v) {
    if (v && !v.hide && v.realm > (state.realmIndex || 0)) return;
    state.veil = v;
    log(v ? `🌫️ ${veilText()}. Người cảnh giới cao hơn ngươi vẫn nhìn thấu.` : '🌫️ Ngươi thả khí tức ra, tu vi thật hiện rõ.');
    if (typeof syncLook === 'function') syncLook();
    renderAll();
    openVeil();
}

function applyVeilPick() {
    setVeil({ realm: Number(document.getElementById('veilRealm').value), stage: Number(document.getElementById('veilStage').value) });
}

function openVeil() {
    const realm = state.realmIndex || 0, v = veilActive();
    if (realm < VEIL_FROM) { showToast(`${REALMS[VEIL_FROM]} mới biết thu liễm khí tức.`, 'warn'); return; }
    const pick = v && !v.hide ? v : { realm: Math.max(0, realm - 1), stage: 0 };
    const option = (label, i, on) => `<option value="${i}" ${on ? 'selected' : ''}>${label}</option>`;
    const see = pickRealm => `<span class="veil-ring">${pickRealm == null ? '' : LinhQuang.html(pickRealm, 0)}</span>`;
    openWorldModal('veilModal', 'Thu liễm khí tức', `<div class="veil">
        <div class="veil-now">${see(v ? (v.hide ? null : v.realm) : realm)}<div><b>${v ? veilText() : `Đang để lộ ${REALMS[realm]} ${STAGES[state.realmStage || 0]}`}</b>
            <p>Người đời nhìn vòng sau lưng mà đoán tu vi. Ai cao hơn cảnh giới thật của ngươi thì nhìn thấu.</p></div></div>
        <div class="loc-actions"><button ${v ? '' : 'disabled'} onclick="setVeil(null)">Để lộ tu vi thật</button><button ${v?.hide ? 'disabled' : ''} onclick="setVeil({ hide: true })">Giấu hẳn</button></div>
        <div class="veil-pick"><label>Giả làm <select id="veilRealm">${Array.from({ length: realm + 1 }, (_, i) => option(REALMS[i], i, i === pick.realm)).join('')}</select></label>
            <select id="veilStage" aria-label="Tiểu cảnh giới">${STAGES.map((s, i) => option(s, i, i === pick.stage)).join('')}</select>
            <button class="primary" onclick="applyVeilPick()">Giả tu vi</button></div>
        <p class="small">Chỉ ép khí tức xuống thấp được, không dựng lên cao được: cao nhất là ${STAGES[STAGES.length - 1]} của ${REALMS[realm]}. Tỷ thí vẫn ghép theo tu vi thật.</p></div>`);
}
