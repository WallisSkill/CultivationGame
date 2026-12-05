/* ===========================================================
   GIAO DIỆN ĐI ĐƯỜNG — lớp phủ Thiên Hạ Đồ và bảng chọn nơi ở Đài Dịch Chuyển.
=========================================================== */
const TRAVEL_UI_CSS = `
#actionTravelLayer { position: fixed; inset: 0; z-index: 9000; background: #1e1c19; font-family: "Noto Serif", "Times New Roman", serif; color: #e6dcc6; touch-action: none; }
#actionTravelLayer canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; cursor: crosshair; }
#actionTravelLayer .atl-hud { position: absolute; top: 10px; left: 10px; right: 10px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 10px; background: rgba(20,19,17,.82); border: 1px solid rgba(226,218,200,.22); border-radius: 6px; box-shadow: 0 4px 18px rgba(0,0,0,.5); }
#actionTravelLayer .atl-title { font-weight: 700; letter-spacing: .04em; margin-right: 6px; }
#actionTravelLayer .atl-sub { font-size: .85rem; opacity: .8; }
#actionTravelLayer .atl-msg { font-size: .85rem; color: #e0a090; }
#actionTravelLayer .atl-spacer { flex: 1; }
#actionTravelLayer button { font-family: inherit; font-size: .88rem; color: #e6dcc6; background: rgba(46,43,38,.92); border: 1px solid rgba(226,218,200,.3); border-radius: 4px; padding: 5px 10px; cursor: pointer; }
#actionTravelLayer button:hover { background: rgba(70,64,56,.95); }
#actionTravelLayer button.atl-seal { background: rgba(150,38,28,.85); border-color: rgba(240,220,200,.45); }
#actionTravelLayer .atl-hint { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); font-size: .82rem; padding: 6px 12px; background: rgba(20,19,17,.72); border-radius: 4px; opacity: .85; white-space: nowrap; max-width: 96vw; overflow: hidden; text-overflow: ellipsis; }
.tp-world { margin-top: 10px; font-weight: 700; }
.tp-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 0; border-bottom: 1px solid rgba(255,255,255,.06); }
`;

function travelUiStyle() {
    if (document.getElementById('actionTravelStyle')) return;
    const style = document.createElement('style');
    style.id = 'actionTravelStyle';
    style.textContent = TRAVEL_UI_CSS;
    document.head.appendChild(style);
}

function actionTravelMountUi() {
    travelUiStyle();
    let layer = document.getElementById('actionTravelLayer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'actionTravelLayer';
        layer.innerHTML = `<canvas id="actionTravelCanvas" aria-label="Thiên Hạ Đồ, đi bằng WASD hoặc bấm chuột"></canvas>
            <div class="atl-hud" id="actionTravelHud"></div>
            <div class="atl-hint">WASD / mũi tên để đi · bấm vào một nơi để tự đi tới · Q đổi cách đi · E vào nơi đang đứng · Esc quay về</div>`;
        document.body.appendChild(layer);
        layer.querySelector('canvas').addEventListener('pointerdown', e => { e.preventDefault(); actionTravelPointer(e); });
    }
    layer.style.display = 'block';
    actionTravel.canvas = layer.querySelector('canvas');
    actionTravel.g = actionTravel.canvas.getContext('2d');
    actionTravelRefreshHud(true);
}

function actionTravelUnmountUi() {
    const layer = document.getElementById('actionTravelLayer');
    if (layer) layer.style.display = 'none';
}

function travelHudKey() {
    const T = actionTravel;
    return [T.open, state.location, travelStandingNode(), T.mode, T.target, T.msg, travelModesOpen().length, (state.realmIndex || 0)].join('|');
}

function actionTravelRefreshHud(force) {
    const T = actionTravel;
    const hud = document.getElementById('actionTravelHud');
    if (!hud || !T.open) return;
    const key = travelHudKey();
    if (!force && key === T.hudKey) return;
    T.hudKey = key;
    const tier = WORLD_TIERS.find(w => w.id === T.world);
    const standing = travelStandingNode();
    const here = currentLocation();
    const mode = TRAVEL_MODES[T.mode];
    const modes = travelModesOpen();
    const where = standing ? `Đang ở ${LOCATIONS[standing].name}` : `Trên đường, vừa rời ${here.name}`;
    const speed = (TRAVEL_MODES[T.mode].speed * travelSpeedMult()).toFixed(1);
    const timed = standing === state.location ? travelTimedLinks(state.location).map(l =>
        `<button onclick="actionTravelCrossGate('${l.to}')">${l.gate ? '🌉 Qua cổng' : '🛤️ Đường dài'}: ${LOCATIONS[l.to].name} (${formatRealDuration(l.seconds)})</button>`).join('') : '';
    const target = T.target ? `<span class="atl-sub">🧭 Đích: <b>${LOCATIONS[T.target].name}</b></span><button onclick="actionTravelClearTarget()">Bỏ chỉ đường</button>` : '';
    hud.innerHTML = `<span class="atl-title">🗺️ ${tier.name}</span><span class="atl-sub">${where} · tốc độ ${speed}</span>
        ${T.msg ? `<span class="atl-msg">⛔ ${T.msg}</span>` : ''}
        <button ${modes.length > 1 ? '' : 'disabled'} title="${modes.map(id => TRAVEL_MODES[id].name).join(' / ')}" onclick="actionTravelToggleMode()">${mode.icon} ${mode.name} (Q)</button>
        ${target}${timed}
        <span class="atl-spacer"></span>
        ${standing ? `<button class="atl-seal" onclick="actionTravelEnter()">🏯 Vào ${LOCATIONS[standing].name} (E)</button>` : `<button onclick="actionTravelEnter()">↩️ Về ${here.name} (Esc)</button>`}`;
}

function actionTravelClearTarget() {
    actionTravel.auto = false;
    actionTravelSetTarget(null);
}

/* ---------- Đài Dịch Chuyển ---------- */
function teleportRowsFor(tier) {
    return Object.values(LOCATIONS).filter(l => l.world === tier.id && l.id !== state.location).map(l => {
        const option = teleportOption(l.id);
        if (!option) return '';
        const label = option.kind === 'paid' ? `🌀 ${formatNumber(option.cost)} linh thạch` : option.kind === 'descend' ? '⬇️ Hạ giới' : '⚡ Dịch chuyển';
        const poor = option.kind === 'paid' && state.gold < option.cost;
        return `<div class="tp-row"><span>${l.icon} ${l.name} <span class="small">${REALMS[l.minR]}+</span></span>
            <button class="mini-btn" ${poor ? 'disabled' : ''} onclick="actionTeleportGo('${l.id}')">${label}</button></div>`;
    }).filter(Boolean);
}

function openTeleportPlatform() {
    if (!atTeleportPlatform()) { showToast('Hãy bước lên Đài Dịch Chuyển.', 'info'); return; }
    const here = currentLocation();
    const lock = teleportLockReason(here.id);
    const head = lock
        ? `<div class="small">Chưa tự dịch chuyển được (${lock.replace(/^Dịch chuyển trong [^:]+: /, '').replace(/\.$/, '')}). Đài thu linh thạch theo quãng đường, chỉ đưa tới nơi có đường đi trong ${worldOf(here.id).name}. Linh thạch đang có: ${formatNumber(state.gold)}.</div>`
        : '<div class="small">Dịch chuyển miễn phí tới nơi đã mở khóa.</div>';
    const worlds = WORLD_TIERS.filter(w => worldUnlocked(w.id) || huVoDescentTargets().some(id => LOCATIONS[id].world === w.id)).map(tier => {
        const rows = teleportRowsFor(tier);
        return rows.length ? `<div class="tp-world">${tier.name}</div>${rows.join('')}` : '';
    }).join('');
    openWorldModal('teleportModal', '🌀 Đài Dịch Chuyển', `${head}${worlds || '<div class="small" style="margin-top:10px">Chưa có nơi nào dịch chuyển tới được.</div>'}`);
}

if (typeof window !== 'undefined') Object.assign(window, {
    actionTravelMountUi, actionTravelUnmountUi, actionTravelRefreshHud, actionTravelClearTarget, openTeleportPlatform
});
