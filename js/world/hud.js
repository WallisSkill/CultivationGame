/* ===========================
    HUD LUÔN HIỆN: trạng thái góc trái, theo dõi nhiệm vụ bên phải, ô chat và dòng nhật ký mờ dần, phím tắt
=========================== */
const HUD_TICK_MS = 500;
const HUD_FEED_MAX = 5;
const HUD_QUEST_MAX = 4;
const HUD_FIELD_RETRY_MS = 2000;
const HUD_KEYS = { c: 'hero', b: 'bag', i: 'bag', j: 'quest', k: 'skills', m: 'map', n: 'loc', l: 'log', p: 'sect', o: 'friends' };
const HUD = { fieldLoc: null, fieldTry: 0, questCollapsed: false };

function hudEscape(text) {
    return String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function hudSetHtml(el, html) {
    if (el && el.__hudHtml !== html) {
        el.__hudHtml = html;
        el.innerHTML = html;
    }
}

function hudStarted() {
    const screen = document.getElementById('start-screen');
    return !screen || screen.dataset.closed === '1' || screen.style.display === 'none';
}

function hudArenaRunning() {
    return typeof ActionArena !== 'undefined' && !!ActionArena.running;
}

function hudTravelOpen() {
    return typeof actionTravel !== 'undefined' && !!actionTravel.open;
}

function hudTyping(target) {
    return !!target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
}

function hudNumber(n) {
    return typeof formatNumber === 'function' ? formatNumber(n || 0) : Math.floor(n || 0).toLocaleString();
}

/* ---------- trạng thái góc trái ---------- */
function hudStatusHTML() {
    const realm = typeof REALMS !== 'undefined' ? REALMS[state.realmIndex] : '';
    const stage = typeof STAGES !== 'undefined' ? STAGES[state.realmStage] : '';
    const need = typeof getNeed === 'function' ? getNeed() : 0;
    const pct = need > 0 ? Math.max(0, Math.min(100, Math.round((state.xp || 0) / need * 100))) : 0;
    return `<div class="hs-name">${hudEscape(state.name || 'Vô Danh Tu Sĩ')}</div>
        <div class="hs-realm">${hudEscape(realm)} <span>${hudEscape(stage)}</span></div>
        <div class="hs-bar brush-bar" title="Tu vi ${hudNumber(state.xp)} / ${hudNumber(need)}"><i style="width:${pct}%"></i><em>Tu vi ${pct}%</em></div>
        <div class="hs-gold"><b>靈</b> ${hudNumber(state.gold)} linh thạch</div>`;
}

/* ---------- theo dõi nhiệm vụ ---------- */
function hudQuestHTML() {
    const list = (state.questActive || []).filter(rt => typeof QUEST_INDEX !== 'undefined' && QUEST_INDEX[rt.id]);
    list.sort((a, b) => (b.id[0] === 'm') - (a.id[0] === 'm'));
    const rows = list.slice(0, HUD_QUEST_MAX).map(rt => {
        const q = QUEST_INDEX[rt.id];
        const step = typeof questStepText === 'function' ? questStepText(rt) : '';
        return `<button class="hq-row ${rt.id[0] === 'm' ? 'main' : ''}" data-quest="${hudEscape(rt.id)}" title="Bấm để làm bước này">
            <b>${q.title}</b><span>${step}</span></button>`;
    });
    const more = list.length > HUD_QUEST_MAX ? `<div class="hq-more">+${list.length - HUD_QUEST_MAX} nhiệm vụ khác (J)</div>` : '';
    const rumors = typeof questRumorLines === 'function' ? questRumorLines(2).map(text => `<div class="hq-more">🌑 ${hudEscape(text)}</div>`).join('') : '';
    return `<div class="hq-head"><button class="hq-title" data-act="open" title="Mở bảng nhiệm vụ (J)">任 Nhiệm vụ</button><button class="hq-fold" data-act="fold" aria-label="Thu gọn">${HUD.questCollapsed ? '▸' : '▾'}</button></div>
        <div class="hq-list">${rows.join('') || '<div class="hq-empty">Chưa có nhiệm vụ.</div>'}${more}${rumors}</div>`;
}

function hudQuestClick(event) {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.act === 'open') { toggleGameWindow('quest'); return; }
    if (btn.dataset.act === 'fold') {
        HUD.questCollapsed = !HUD.questCollapsed;
        document.getElementById('hudQuest').classList.toggle('collapsed', HUD.questCollapsed);
        hudRender();
        return;
    }
    if (btn.dataset.quest && typeof questAction === 'function') questAction(btn.dataset.quest);
}

/* ---------- dòng nhật ký mờ dần trên ô chat ---------- */
function hudFeedAdd(node) {
    const feed = document.getElementById('hudFeed');
    if (!feed || node.nodeType !== 1) return;
    const line = node.cloneNode(true);
    line.removeAttribute('id');
    line.className = 'hud-line';
    const first = line.firstChild;
    if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^★\s*[^—]*—\s*/, '');
    line.addEventListener('animationend', () => line.remove());
    feed.appendChild(line);
    while (feed.childElementCount > HUD_FEED_MAX) feed.firstElementChild.remove();
}

function hudWatchLog() {
    const logEl = document.getElementById('log');
    if (!logEl || typeof MutationObserver === 'undefined') return;
    new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(hudFeedAdd))).observe(logEl, { childList: true });
}

function hudChatKey(event) {
    if (event.key === 'Enter') {
        const input = event.currentTarget;
        if (input.value.trim() && typeof sendSay === 'function') sendSay(input.value);
        input.value = '';
        input.blur();
        event.preventDefault();
    } else if (event.key === 'Escape') {
        event.currentTarget.blur();
        event.stopPropagation();
    }
}

/* ---------- cánh đồng: mở khi đang ở cảnh bên trong, đổi nơi thì mở lại ---------- */
function hudEnsureField() {
    if (typeof actionFieldOpen !== 'function' || !hudStarted() || hudArenaRunning() || hudTravelOpen()) return;
    if (typeof sceneState !== 'undefined' && sceneState.view !== 'scene') return;
    const active = typeof actionFieldActive === 'function' && actionFieldActive();
    if (active && HUD.fieldLoc === state.location) return;
    if (active && typeof actionFieldLocation === 'function' && actionFieldLocation() === state.location) { HUD.fieldLoc = state.location; return; }
    const now = Date.now();
    if (!active && HUD.fieldLoc === state.location && now - HUD.fieldTry < HUD_FIELD_RETRY_MS) return;
    HUD.fieldLoc = state.location;
    HUD.fieldTry = now;
    actionFieldOpen(state.location);
}

function hudPlaceField() {
    const active = typeof actionFieldActive === 'function' && actionFieldActive();
    const canvas = active && typeof actionFieldCanvas === 'function' ? actionFieldCanvas() : null;
    const own = !!canvas && canvas.id !== 'sceneCanvas';
    document.body.classList.toggle('field-on', active && (own || !canvas));
    const host = document.getElementById('gameField');
    if (own && host && canvas.parentNode !== host) host.appendChild(canvas);
}

function hudRender() {
    if (typeof state === 'undefined' || !state) return;
    hudSetHtml(document.getElementById('hudStatus'), hudStatusHTML());
    hudSetHtml(document.getElementById('hudQuest'), hudQuestHTML());
}

function hudTick() {
    if (document.hidden) return;
    hudRender();
    hudEnsureField();
    hudPlaceField();
    syncMapWindow();
    syncWindowButtons();
}

/* ---------- phím tắt ---------- */
function hudKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || hudArenaRunning() || !hudStarted()) return;
    const typing = hudTyping(event.target);
    if (event.key === 'Escape') {
        if (typing) return;
        if (closeTopLayer(!hudTravelOpen())) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        if (!hudTravelOpen()) toggleGameWindow('system');
        return;
    }
    if (typing || hudTravelOpen() || event.repeat) return;
    if (event.key === 'Enter') {
        if (event.target.closest?.('button, a, [role="button"], [tabindex]:not(canvas)')) return;
        const input = document.getElementById('hudChatInput');
        if (input && !document.getElementById('dialogueLayer')?.classList.contains('open')) { input.focus(); event.preventDefault(); }
        return;
    }
    const win = HUD_KEYS[event.key.toLowerCase()];
    if (!win) return;
    event.preventDefault();
    toggleGameWindow(win);
}

(function initHud() {
    const status = document.getElementById('hudStatus');
    if (status) {
        status.addEventListener('click', () => toggleGameWindow('hero'));
        status.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleGameWindow('hero'); } });
    }
    document.getElementById('hudQuest')?.addEventListener('click', hudQuestClick);
    document.getElementById('hudChatInput')?.addEventListener('keydown', hudChatKey);
    document.getElementById('hudInteract')?.addEventListener('click', () => { if (typeof sceneInteract === 'function') sceneInteract(); });
    window.addEventListener('keydown', hudKeydown, true);
    hudWatchLog();
    hudTick();
    setInterval(hudTick, HUD_TICK_MS);
})();

if (typeof window !== 'undefined') Object.assign(window, { hudRender, hudKeydown });
