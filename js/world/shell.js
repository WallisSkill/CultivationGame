/* ===========================
    KHUNG TOÀN MÀN HÌNH: cánh đồng chiếm cả màn, các bảng cũ thành cửa sổ thủy mặc bật/tắt
=========================== */
const WIN_Z_BASE = 40;
const WIN_EDGE = 8;
const WIN_HEAD_KEEP = 48;
const WIN_DRAG_MIN_WIDTH = 720;
const SIDE_TAB_WINDOWS = { hero: 'hero', bag: 'bag', quest: 'quest', sect: 'sect', friends: 'friends', log: 'log' };
const winStack = [];

function gameWindow(name) {
    return document.querySelector(`.ink-win[data-win="${name}"]`);
}

function gameWindowOpen(name) {
    return !!gameWindow(name)?.classList.contains('open');
}

function syncWindowButtons() {
    document.querySelectorAll('#sideTabs button[data-win]').forEach(btn => {
        const name = btn.dataset.win;
        const on = name === 'skills' ? modalIsVisible(document.getElementById('actionSkillsModal')) : gameWindowOpen(name);
        btn.classList.toggle('active', on);
    });
}

function raiseWindow(win) {
    const i = winStack.indexOf(win);
    if (i >= 0) winStack.splice(i, 1);
    winStack.push(win);
    winStack.forEach((w, idx) => { w.style.zIndex = WIN_Z_BASE + idx; });
}

function openGameWindow(name) {
    const win = gameWindow(name);
    if (!win) return;
    /* Màn hẹp chỉ hiện một trang: mở lại thì bắt đầu từ danh sách */
    if (name === 'quest' && !win.classList.contains('open') && document.querySelector('#questPanel.reading')) pickQuest(null);
    const fresh = !win.classList.contains('open');
    win.classList.add('open');
    if (fresh && state.root?.elements) renderAllImmediate();
    raiseWindow(win);
    clampWindow(win);
    const logEl = name === 'log' && document.getElementById('log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    syncWindowButtons();
}

function closeGameWindow(name) {
    const win = gameWindow(name);
    if (!win || !win.classList.contains('open')) return;
    win.classList.remove('open');
    const i = winStack.indexOf(win);
    if (i >= 0) winStack.splice(i, 1);
    if (name === 'map' && typeof sceneState !== 'undefined' && sceneState.view === 'map' && !travelLayerOpen()) setWorldView('scene');
    syncWindowButtons();
}

function travelLayerOpen() {
    return (typeof actionTravel !== 'undefined' && !!actionTravel.open) || OpenMap.isOpen;
}

function toggleGameWindow(name) {
    if (name === 'skills') { toggleSkillsWindow(); return; }
    if (name === 'map' && !gameWindowOpen('map')) { openMapWindow(); return; }
    const win = gameWindow(name);
    if (!win) return;
    if (!win.classList.contains('open')) openGameWindow(name);
    else if (winStack[winStack.length - 1] !== win) raiseWindow(win);
    else closeGameWindow(name);
}

function toggleSkillsWindow() {
    const modal = document.getElementById('actionSkillsModal');
    if (modalIsVisible(modal)) closeModal(modal);
    else if (typeof openActionSkills === 'function') openActionSkills();
    syncWindowButtons();
}

function openMapWindow() {
    if (typeof actionTravelOpen === 'function') { actionTravelOpen(); return; }
    if (typeof setWorldView === 'function') setWorldView('map');
    openGameWindow('map');
}

function syncMapWindow() {
    if (typeof sceneState === 'undefined') return;
    const want = sceneState.view === 'map' && !travelLayerOpen();
    if (want && !gameWindowOpen('map')) openGameWindow('map');
    else if (!want && gameWindowOpen('map')) closeGameWindow('map');
}

/* Mã cũ gọi setSideTab: giờ mở cửa sổ tương ứng */
function showSideTab(tab) {
    const name = SIDE_TAB_WINDOWS[tab];
    if (name) openGameWindow(name);
}

function setSideTab(tab) {
    showSideTab(tab);
}

/* ---------- hộp thoại nổi: world-modal và các hộp dựng bằng JS ---------- */
function modalIsVisible(el) {
    return !!el && el.isConnected && getComputedStyle(el).display !== 'none';
}

function visibleModals() {
    return [...document.querySelectorAll('.world-modal, body > [id$="Modal"]')].filter(modalIsVisible);
}

function modalCloseButton(modal) {
    return modal.querySelector('.world-modal-head button, #closeShopBtn, [aria-label="Đóng"], button[onclick^="close"]')
        || [...modal.querySelectorAll('button')].find(b => /^\s*(✕|✖|×|Đóng)\s*$/.test(b.textContent));
}

function closeModal(modal) {
    const btn = modalCloseButton(modal);
    if (!btn) return false;
    btn.click();
    return true;
}

function topModal() {
    const list = visibleModals();
    if (!list.length) return null;
    const z = el => parseInt(getComputedStyle(el).zIndex, 10) || 0;
    return list.reduce((top, el) => (z(el) >= z(top) ? el : top), list[0]);
}

/* Esc: đóng hộp thoại trên cùng rồi tới cửa sổ trên cùng; hộp không có nút đóng (chọn thưởng) thì giữ nguyên */
function closeTopLayer(includeWindows = true) {
    const modal = topModal();
    if (modal) { closeModal(modal); syncWindowButtons(); return true; }
    if (!includeWindows || !winStack.length) return false;
    closeGameWindow(winStack[winStack.length - 1].dataset.win);
    return true;
}

/* ---------- nút Back của điện thoại: đóng lớp đang mở thay vì thoát game ---------- */
const BACK_EXIT_MS = 2500;
let backArmed = false, backAskedAt = 0;

function backArm() {
    if (backArmed || !touchUI()) return;
    backArmed = true;
    history.pushState({ game: 1 }, '');
}

function backClose() {
    if (document.querySelector('#hudChat.open')) { document.getElementById('hudChatInput')?.blur(); return true; }
    if (document.querySelector('#sideTabs.more')) { hudMoreOpen(false); return true; }
    if (hudQuestFold()) return true;
    if (topModal()) return closeTopLayer(false);
    if (travelLayerOpen()) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        return true;
    }
    return closeTopLayer(true);
}

function backPressed() {
    if (!backArmed) return;
    backArmed = false;
    if (backClose()) { backArm(); return; }
    if (Date.now() - backAskedAt < BACK_EXIT_MS) { history.back(); return; }
    backAskedAt = Date.now();
    hudNotice('Bấm Back lần nữa để thoát');
    backArm();
}

/* ---------- kéo cửa sổ ---------- */
function clampWindow(win) {
    if (!win.classList.contains('moved')) return;
    const r = win.getBoundingClientRect();
    const left = Math.max(WIN_EDGE, Math.min(window.innerWidth - r.width - WIN_EDGE, r.left));
    const top = Math.max(WIN_EDGE, Math.min(window.innerHeight - WIN_HEAD_KEEP, r.top));
    win.style.left = `${left}px`;
    win.style.top = `${top}px`;
}

function startWindowDrag(win, event) {
    if (event.button !== 0 || event.target.closest('button') || window.innerWidth <= WIN_DRAG_MIN_WIDTH) return;
    const r = win.getBoundingClientRect();
    const dx = event.clientX - r.left, dy = event.clientY - r.top;
    win.classList.add('moved');
    win.style.left = `${r.left}px`;
    win.style.top = `${r.top}px`;
    const head = event.currentTarget;
    head.setPointerCapture(event.pointerId);
    const move = e => {
        win.style.left = `${e.clientX - dx}px`;
        win.style.top = `${e.clientY - dy}px`;
    };
    const up = () => {
        head.removeEventListener('pointermove', move);
        head.removeEventListener('pointerup', up);
        head.removeEventListener('pointercancel', up);
        clampWindow(win);
    };
    head.addEventListener('pointermove', move);
    head.addEventListener('pointerup', up);
    head.addEventListener('pointercancel', up);
}

/* Trận bảng pháp bảo cũ vẫn phủ lên cánh đồng: thu nhỏ cho vừa khung */
function fitBattle() {
    const panel = document.querySelector('.panel-combat');
    if (!panel) return;
    if (!panel.classList.contains('battle-overlay')) { panel.style.zoom = ''; return; }
    if (panel.scrollHeight <= panel.clientHeight + 1) return;
    panel.style.zoom = (parseFloat(panel.style.zoom) || 1) * panel.clientHeight / panel.scrollHeight;
}

(function initShell() {
    document.querySelectorAll('.ink-win').forEach(win => {
        win.querySelector('.win-close')?.addEventListener('click', () => closeGameWindow(win.dataset.win));
        win.querySelector('.win-head')?.addEventListener('pointerdown', e => startWindowDrag(win, e));
        win.addEventListener('pointerdown', () => { if (win.classList.contains('open')) raiseWindow(win); });
    });
    document.querySelectorAll('#sideTabs button[data-win]').forEach(btn => {
        btn.addEventListener('click', () => toggleGameWindow(btn.dataset.win));
    });
    window.addEventListener('resize', () => winStack.forEach(clampWindow));
    window.addEventListener('pointerup', backArm);
    window.addEventListener('popstate', backPressed);
    setInterval(fitBattle, 300);
})();

if (typeof window !== 'undefined') Object.assign(window, {
    setSideTab, showSideTab, openGameWindow, closeGameWindow, toggleGameWindow, gameWindowOpen, closeTopLayer, syncMapWindow, syncWindowButtons
});
