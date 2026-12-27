/* ===========================================================
   TẠO NHÂN VẬT — bốn bước: danh tính, ngoại hình, đạo lộ, khai mở linh căn
   - Linh căn và thể chất chỉ tung ở bước bốn; trước đó quay lại sửa gì cũng được.
   - look.custom chỉ ghi phần người chơi tự chọn (khóa → giá trị); thiếu khóa nghĩa là "Theo phái".
   - state.lookLocked: ngoại hình đã chốt. Save cũ chưa có cờ này nên còn đúng một lượt đổi.
=========================================================== */
const LOOK_ROWS = [
    { key: 'hairStyle', label: 'Kiểu tóc', indexed: true },
    { key: 'hair', label: 'Màu tóc' },
    { key: 'face', label: 'Khuôn mặt', indexed: true },
    { key: 'eyeShape', label: 'Dáng mắt', indexed: true },
    { key: 'eyes', label: 'Màu mắt' },
    { key: 'brow', label: 'Lông mày', indexed: true },
    { key: 'beard', label: 'Râu', indexed: true, body: 'm' },
    { key: 'skin', label: 'Màu da' },
    { key: 'robe', label: 'Đạo bào' }
];

function lookCustomised(look = state.look) {
    return !!look?.custom && Object.keys(look.custom).length > 0;
}

/* Ghi một lựa chọn vào look; value null là trả về "Theo phái" */
function pickLook(look, key, value) {
    const custom = { ...(look.custom || {}) };
    if (key === 'body') {
        look.body = value;
        LOOK_ROWS.filter(row => row.body && row.body !== value).forEach(row => { delete custom[row.key]; look[row.key] = defaultLook()[row.key]; });
    } else if (value == null) {
        delete custom[key];
        look[key] = defaultLook()[key];
    } else {
        custom[key] = value;
        look[key] = value;
    }
    look.custom = custom;
    return look;
}

/* Các hàng nhìn thấy được: nữ không có râu; đang mặc giáp thật thì giáp che màu đạo bào */
function lookRows(look) {
    const armor = typeof equippedInSlot === 'function' ? equippedInSlot('armor') : null;
    return LOOK_ROWS.filter(row => (!row.body || row.body === look.body) && !(row.key === 'robe' && armor && !armor.starter));
}

function randomLook(look) {
    const KEEP_SECT = 0.25;
    lookRows(look).forEach(row => {
        const n = Math.floor(Math.random() * LOOK_OPTIONS[row.key].length);
        pickLook(look, row.key, Math.random() < KEEP_SECT ? null : row.indexed ? n : LOOK_OPTIONS[row.key][n]);
    });
    return look;
}

const Creator = (() => {
    const STEPS = ['Danh tính', 'Ngoại hình', 'Đạo lộ', 'Linh căn'];
    const LAST = STEPS.length - 1;
    /* Đứng yên thì không có dáng nghiêng hẳn, nên hình nghiêng bước tại chỗ */
    const VIEWS = [['Trước', Math.PI / 2, 'idle'], ['Nghiêng', 0, 'walk'], ['Sau', -Math.PI / 2, 'idle']];
    const FRAME_MS = 50;
    const ART_WAIT_MS = 200;
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    let step = 0, reached = 0, view = 0, draft = null, name = '', host = null, modal = null, busy = false;

    const startPath = () => state.daoPath || state.startPath;

    /* Mặc đúng đồ đang có (lúc tạo nhân vật là y phục của phái) lên bản nháp */
    function previewLook() {
        const keep = state.look;
        state.look = draft;
        try { return { ...playerLook(), race: state.race }; } finally { state.look = keep; }
    }

    /* --------- hình xem trước --------- */
    function paint(c) {
        const box = c.parentElement.getBoundingClientRect();
        if (!box.width || !box.height || typeof ActionPainter === 'undefined') return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        const g = c.getContext('2d'), look = previewLook();
        const pose = { state: VIEWS[view][2], facing: VIEWS[view][1], t: performance.now() / 1000, force: true, rim: '' };
        const tall = ActionPainter.frame(look, pose).height;
        const scale = Math.max(1, Math.floor(h * 0.8 / tall));
        g.clearRect(0, 0, w, h);
        g.imageSmoothingEnabled = false;
        ActionPainter.draw(g, look, Math.round(w / 2), Math.round(h * 0.93), { ...pose, scale });
    }

    let last = 0;
    function loop(now) {
        const canvases = document.querySelectorAll('canvas[data-creator]');
        if (!canvases.length) { last = 0; return; }
        if (now - last >= FRAME_MS && !document.hidden) { last = now; canvases.forEach(paint); }
        requestAnimationFrame(loop);
    }
    function animate() { if (!last) { last = 1; requestAnimationFrame(loop); } }

    /* --------- các mảnh giao diện --------- */
    function figureHTML(turn = true) {
        return `<div class="cc-frame"><canvas data-creator></canvas></div>
            ${turn ? `<div class="cc-tools">${VIEWS.map(([label], i) => `<button type="button" class="look-chip ${view === i ? 'active' : ''}" aria-pressed="${view === i}" onclick="Creator.turn(${i})">${label}</button>`).join('')}</div>` : ''}`;
    }

    const bodyRow = look => `<div class="look-row"><span>Thân hình</span><div>${LOOK_OPTIONS.body.map(b =>
        `<button type="button" class="look-chip ${look.body === b.id ? 'active' : ''}" aria-pressed="${look.body === b.id}" onclick="Creator.pick('body','${b.id}')">${b.label}</button>`).join('')}</div></div>`;

    function rowHTML(row, look) {
        const picked = look.custom && row.key in look.custom ? look.custom[row.key] : null;
        const on = is => `${is ? 'active' : ''}" aria-pressed="${is}`;
        const options = LOOK_OPTIONS[row.key].map((v, i) => row.indexed
            ? `<button type="button" class="look-chip ${on(picked === i)}" onclick="Creator.pick('${row.key}',${i})">${v}</button>`
            : `<button type="button" class="look-swatch ${on(picked === v)}" style="background:${v}" aria-label="${row.label} ${i + 1}" onclick="Creator.pick('${row.key}','${v}')"></button>`).join('');
        return `<div class="look-row"><span>${row.label}</span><div><button type="button" class="look-chip ${on(picked == null)}" onclick="Creator.pick('${row.key}',null)">Theo phái</button>${options}</div></div>`;
    }

    function editorHTML() {
        return `<div class="cc-quick"><button type="button" class="look-chip" onclick="Creator.random()">Ngẫu nhiên</button><button type="button" class="look-chip" onclick="Creator.reset()">Theo phái tất cả</button></div>
            ${bodyRow(draft)}${lookRows(draft).map(row => rowHTML(row, draft)).join('')}`;
    }

    /* --------- bước 1: danh tính --------- */
    function identityStage() {
        const def = hudArt(draft, state.startPath);
        const path = DAO_PATHS[state.startPath];
        return `<div class="cc-frame">${def ? `<img src="${def.src}" alt="${path.name}" draggable="false">` : '<canvas data-creator></canvas>'}</div>
            <div class="cc-about"><b>${path.name}</b><span>Hành ${path.hanh}. ${path.desc}</span></div>`;
    }

    function identitySide() {
        const paths = pathsOfRace(state.race);
        return `<label class="cc-name"><span>Đạo danh</span><input id="playerNameInput" type="text" maxlength="20" autocomplete="off" placeholder="Ví dụ: Thiên Đạo đại nhân" value="${esc(name)}" oninput="Creator.rename(this.value)"></label>${TaiKhoan.me.on ? '<button type="button" class="cc-carry" onclick="TaiKhoan.paste()">Đã có nhân vật ở trang cũ? Mang sang đây</button>' : ''}
            ${bodyRow(draft)}
            <div class="cc-h">Chủng tộc</div>
            <div class="race-grid">${Object.entries(RACES).map(([id, race]) => `<button type="button" class="race-card ${state.race === id ? 'active' : ''}" aria-pressed="${state.race === id}" onclick="Creator.race('${id}')"><b>${race.icon} ${race.name}</b><span class="small">${race.desc}</span></button>`).join('')}</div>
            <div class="cc-h">Môn phái</div>
            <div class="race-grid path-grid">${paths.map(id => `<button type="button" class="race-card ${state.startPath === id ? 'active' : ''}" aria-pressed="${state.startPath === id}" onclick="Creator.path('${id}')"><b>${DAO_PATHS[id].icon} ${DAO_PATHS[id].name}</b><span class="small">${RANGE_LABELS[DAO_PATHS[id].range]} · ${DAO_PATHS[id].role}</span></button>`).join('')}</div>`;
    }

    /* --------- bước 3: đạo lộ --------- */
    function waySide() {
        return `<div class="way-grid">${Object.keys(WAYS).map(id => wayCardHTML(id, state.way === id, `Creator.way('${id}')`)).join('')}</div>`;
    }

    /* --------- bước 4: khai mở --------- */
    function awakenSide() {
        const picked = LOOK_ROWS.filter(row => draft.custom && row.key in draft.custom).length;
        const rows = [['Đạo danh', esc(name)], ['Chủng tộc', RACES[state.race].name], ['Môn phái', DAO_PATHS[state.startPath].name], ['Đạo lộ', WAYS[state.way].name], ['Ngoại hình', `${draft.body === 'f' ? 'Nữ' : 'Nam'}, ${picked ? `tự chọn ${picked} nét` : 'theo phái'}`]];
        return `<dl class="cc-sum">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
            <p>Ngươi bắt đầu là một người phàm. Linh căn và thể chất do trời định, tới ngày thử linh mới biết. Linh căn cao thì tiên nhân tới mời; thấp thì phải tự đi tìm cơ duyên.</p>
            <p>Từ lúc này đạo danh và ngoại hình không đổi được nữa.</p>
            <p>Muốn sửa gì thì quay lại bây giờ.</p>`;
    }

    function render() {
        if (!host) return;
        const side = host.querySelector('.cc-side');
        const keepScroll = side && Number(host.dataset.step) === step ? side.scrollTop : 0;
        host.dataset.step = step;
        host.innerHTML = `<ol class="cc-steps">${STEPS.map((label, i) => `<li><button type="button" class="${i === step ? 'on' : i < step ? 'done' : ''}" ${i === step ? 'aria-current="step"' : ''} ${i > reached ? 'disabled' : ''} onclick="Creator.go(${i})"><i>${i + 1}</i>${label}</button></li>`).join('')}</ol>
            <div class="cc-main"><div class="cc-stage">${step === 0 ? identityStage() : figureHTML()}</div>
            <div class="cc-side">${[identitySide, editorHTML, waySide, awakenSide][step]()}</div></div>
            <div class="cc-foot">${step ? `<button type="button" class="cc-back" onclick="Creator.go(${step - 1})">Quay lại</button>` : ''}
            <button type="button" class="cc-next" ${step === LAST ? 'id="startBtn"' : ''} onclick="Creator.next()">${['Chọn ngoại hình', 'Chọn đạo lộ', 'Tiếp tục', 'Bước vào phàm trần'][step]}</button></div>`;
        host.querySelector('.cc-side').scrollTop = keepScroll;
        animate();
        if (step === 0 && !host.querySelector('.cc-frame img')) setTimeout(() => {
            if (step === 0 && hudArt(draft, state.startPath)) refreshStage();
        }, ART_WAIT_MS);
    }

    /* Chỉ dựng lại khung hình bên trái, không động tới ô đang gõ tên */
    function refreshStage() {
        const stage = host?.querySelector('.cc-stage');
        if (stage) stage.innerHTML = step === 0 ? identityStage() : figureHTML();
        animate();
    }

    function refresh() {
        if (modal) renderModal(); else render();
    }

    /* --------- thao tác --------- */
    function open(el) {
        host = el;
        state.race = state.race || 'nhan';
        state.startPath = pathsOfRace(state.race).includes(state.startPath) ? state.startPath : pathsOfRace(state.race)[0];
        draft = state.look = { ...defaultLook(), ...(state.look || {}) };
        state.way = WAYS[state.way] ? state.way : 'mon';
        render();
    }

    function go(i) {
        if (busy || i === step) return;
        if (i > 0 && !name.trim()) {
            showToast('Ngươi chưa khai báo đạo danh!', 'warn');
            host.querySelector('#playerNameInput')?.focus();
            return;
        }
        step = i;
        reached = Math.max(reached, i);
        render();
    }

    async function next() {
        if (busy) return;
        if (step < LAST) { go(step + 1); return; }
        busy = true;
        state.look = draft;
        state.lookLocked = true;
        setWay(state.way, { quiet: true });
        const script = awakenRoot(name.trim());
        if (script) {
            host.dataset.step = 'story';
            host.querySelector('.cc-side').innerHTML = '<div id="introNarration" aria-live="polite"></div>';
            host.querySelector('.cc-foot').innerHTML = '<button type="button" class="cc-next">Bỏ qua</button>';
            const button = host.querySelector('.cc-next'), screen = document.getElementById('start-screen');
            await playIntroNarration(script, screen);
            button.textContent = 'Bắt đầu';
            await tapOnce(screen);
        }
        fadeOutStartScreen();
        startMainStory();
        setTimeout(() => { host.innerHTML = ''; }, 700);
    }

    /* --------- save cũ: đổi ngoại hình đúng một lần --------- */
    function openOnce() {
        if (state.lookLocked) return;
        draft = { ...defaultLook(), ...(state.look || {}) };
        view = 0;
        modal = document.createElement('div');
        modal.id = 'lookModal';
        modal.className = 'world-modal';
        modal.innerHTML = `<div class="world-modal-box"><div class="world-modal-head"><b>Ngoại hình</b><button aria-label="Đóng" onclick="Creator.closeOnce()">✕</button></div>
            <p class="cc-once">Chỉ đổi được một lần. Bấm "Chốt ngoại hình" là không sửa được nữa.</p>
            <div class="cc-main"><div class="cc-stage"></div><div class="cc-side"></div></div>
            <div class="cc-foot"><button type="button" class="cc-back" onclick="Creator.closeOnce()">Để sau</button><button type="button" class="cc-next primary" onclick="Creator.confirmOnce()">Chốt ngoại hình</button></div></div>`;
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        renderModal();
    }

    function renderModal() {
        const side = modal.querySelector('.cc-side'), at = side.scrollTop;
        modal.querySelector('.cc-stage').innerHTML = figureHTML();
        side.innerHTML = editorHTML();
        side.scrollTop = at;
        animate();
    }

    function closeOnce() {
        modal?.remove();
        modal = null;
    }

    function confirmOnce() {
        const changed = lookCustomised(draft) || draft.body !== (state.look?.body || 'm');
        if (!changed) { closeOnce(); showToast('Ngoại hình chưa đổi gì, lượt đổi vẫn còn.'); return; }
        state.look = draft;
        state.lookLocked = true;
        closeOnce();
        syncLookButton();
        log('Ngoại hình đã chốt.');
        saveProgress(true);
        renderAll();
    }

    return {
        open, go, next, openOnce, closeOnce, confirmOnce,
        rename: value => { name = value; },
        race: id => { state.race = id; state.startPath = pathsOfRace(id)[0]; render(); },
        path: id => { state.startPath = id; render(); },
        way: id => { if (busy) return; state.way = id; render(); },
        pick: (key, value) => { if (busy) return; pickLook(draft, key, value); refresh(); },
        random: () => { randomLook(draft); refresh(); },
        reset: () => { LOOK_ROWS.forEach(row => pickLook(draft, row.key, null)); refresh(); },
        turn: i => {
            view = i;
            (modal || host).querySelectorAll('.cc-tools button').forEach((b, k) => { b.classList.toggle('active', k === i); b.setAttribute('aria-pressed', k === i); });
        }
    };
})();

/* Đợi một cú bấm, chạm hoặc phím xác nhận */
function tapOnce(target) {
    const GUARD_MS = 350;
    const from = performance.now();
    return new Promise(resolve => {
        const done = event => {
            if (performance.now() - from < GUARD_MS || (event.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(event.key))) return;
            event.preventDefault();
            target.removeEventListener('click', done);
            window.removeEventListener('keydown', done);
            resolve();
        };
        target.addEventListener('click', done);
        window.addEventListener('keydown', done);
    });
}

function syncLookButton() {
    const button = document.getElementById('openLook');
    if (button) button.hidden = !!state.lookLocked;
}

if (typeof window !== 'undefined') Object.assign(window, { Creator });
