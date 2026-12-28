/* ===========================================================
   GIAO DIỆN ĐI ĐƯỜNG — lớp phủ Thiên Hạ Đồ và bảng chọn nơi ở Đài Dịch Chuyển.
=========================================================== */
function actionTravelMountUi() {
    let layer = document.getElementById('actionTravelLayer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'actionTravelLayer';
        layer.innerHTML = `<canvas id="actionTravelCanvas" aria-label="Thiên Hạ Đồ, đi bằng WASD hoặc bấm chuột"></canvas>
            <div class="atl-hud" id="actionTravelHud"></div>
            <div class="atl-hint">WASD hoặc mũi tên để đi, bấm một nơi để tự đi tới, Q đổi cách đi, E vào nơi đang đứng, Esc quay về</div>`;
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
        `<button class="ui-btn" onclick="actionTravelCrossGate('${l.to}')">${l.gate ? 'Qua cổng' : 'Đường dài'}: ${LOCATIONS[l.to].name} (${formatRealDuration(l.seconds)})</button>`).join('') : '';
    const target = T.target ? `<div class="atl-goal">Đang tới <b>${LOCATIONS[T.target].name}</b><button class="ui-btn" onclick="actionTravelClearTarget()">Dừng</button></div>` : '';
    const MODE_LABEL = { walk: 'Đi bộ', sword: 'Phi kiếm', step: 'Đạp không', fly: 'Tự bay' };
    const MODE_ICON = { walk: 'dodge', sword: 'fly', step: 'swirl', fly: 'swirl' };
    hud.innerHTML = `<div class="atl-where"><b>${tier.name}</b><span>${where}, tốc độ ${speed}</span></div>
        <div class="atl-side">
            <button class="ui-med" ${modes.length > 1 ? '' : 'disabled'} title="Đổi cách đi (Q)" onclick="actionTravelToggleMode()">${UiIcons.svg(MODE_ICON[T.mode])}<b class="hm-label">${MODE_LABEL[T.mode]}</b></button>
            <button class="ui-med" title="Quay về (Esc)" onclick="actionTravelEnter()">${UiIcons.svg('exit')}<b class="hm-label">Quay về</b></button>
        </div>
        <div class="atl-foot">${T.msg ? `<div class="atl-msg">${T.msg}</div>` : ''}${target}${timed}
            ${standing ? `<button class="ui-btn pri" onclick="actionTravelEnter()">Vào ${LOCATIONS[standing].name}</button>` : ''}</div>`;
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
        const label = option.kind === 'paid' ? `🌀 ${formatNumber(option.cost)} linh thạch` : '⚡ Dịch chuyển';
        const poor = option.kind === 'paid' && state.gold < option.cost;
        return `<div class="tp-row"><span>${l.icon} ${l.name} <span class="small">${REALMS[l.minR]}+</span></span>
            <button class="mini-btn" ${poor ? 'disabled' : ''} onclick="actionTeleportGo('${l.id}')">${label}</button></div>`;
    }).filter(Boolean);
}

function openTeleportPlatform() {
    if (!atTeleportPlatform() && !Object.keys(LOCATIONS).some(freeTeleport)) { showToast('Hãy bước lên Đài Dịch Chuyển.', 'info'); return; }
    const here = currentLocation();
    const lock = teleportLockReason(here.id);
    const head = lock
        ? `<div class="small">Chưa tự dịch chuyển được (${lock.replace(/^Dịch chuyển trong [^:]+: /, '').replace(/\.$/, '')}). Đài thu linh thạch theo quãng đường, chỉ đưa tới nơi có đường đi trong ${worldOf(here.id).name}. Linh thạch đang có: ${formatNumber(state.gold)}.</div>`
        : '<div class="small">Dịch chuyển miễn phí tới nơi đã mở khóa. Đứng ở đâu cũng dùng được: mở Bản đồ, chọn nơi, bấm Dịch chuyển.</div>';
    const worlds = WORLD_TIERS.filter(w => worldUnlocked(w.id)).map(tier => {
        const rows = teleportRowsFor(tier);
        return rows.length ? `<div class="tp-world">${tier.name}</div>${rows.join('')}` : '';
    }).join('');
    openWorldModal('teleportModal', '🌀 Đài Dịch Chuyển', `${head}${worlds || '<div class="small" style="margin-top:10px">Chưa có nơi nào dịch chuyển tới được.</div>'}`);
}

if (typeof window !== 'undefined') Object.assign(window, {
    actionTravelMountUi, actionTravelUnmountUi, actionTravelRefreshHud, actionTravelClearTarget, openTeleportPlatform
});
