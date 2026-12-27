/* ===========================
   MÀN ĐỘT PHÁ VÀ THỨC TỈNH: hiện khi lên đại cảnh giới hoặc thể chất ẩn tỉnh giấc.
   Tự đóng sau vài giây, chạm hay bấm phím bất kỳ là đóng ngay. Đang đánh nhau, nói chuyện hay xem cảnh phim thì chờ xong mới hiện.
=========================== */
const Ascend = (() => {
    const SHOW_MS = 9000, FADE_MS = 350, POLL_MS = 600, MAX_WAITING = 3;
    const waiting = [];
    let layer = null, timer = 0, poll = 0, openedAt = 0;

    const esc = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const busy = () => layer
        || document.body.classList.contains('pre-start')
        || !!state.currentEnemy
        || (typeof hudArenaRunning === 'function' && hudArenaRunning())
        || (typeof ActionCutscene !== 'undefined' && !!document.querySelector('.cutscene-layer'))
        || !!document.getElementById('dialogueLayer')?.classList.contains('open');

    function show(info) {
        if (typeof document === 'undefined' || !document.body?.classList || typeof heroFigureHTML !== 'function') return;
        waiting.push(info);
        if (waiting.length > MAX_WAITING) waiting.shift();
        if (!poll) poll = setInterval(next, POLL_MS);
    }

    function next() {
        if (!waiting.length) { clearInterval(poll); poll = 0; return; }
        if (busy()) return;
        render(waiting.shift());
    }

    function render(info) {
        layer = document.createElement('div');
        layer.className = `ascend ${info.kind || ''}`;
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-label', info.title);
        layer.style.setProperty('--tone', info.color || '#f5dc98');
        layer.innerHTML = `<div class="ascend-rays"></div>
            <div class="ascend-body">
                <div class="ascend-stage">${state.pham ? '' : LinhQuang.html(state.realmIndex || 0, state.realmStage || 0)}<div class="ascend-figure">${heroFigureHTML()}</div></div>
                <div class="ascend-info">
                    <div class="ascend-plaque">${esc(info.title)}</div>
                    ${info.from ? `<div class="ascend-from">${esc(info.from)}</div>` : ''}
                    <h2>${esc(info.name)}</h2>
                    ${(info.lines || []).map(line => `<p>${esc(line)}</p>`).join('')}
                    ${info.gift ? `<div class="ascend-gift"><b>Mở ra: ${esc(info.gift.name)}</b><span>${esc(info.gift.text)}</span></div>` : ''}
                    ${info.gains?.length ? `<dl>${info.gains.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : ''}
                    ${info.flaw ? `<p class="ascend-flaw">Nhược điểm: ${esc(info.flaw)}</p>` : ''}
                    <div class="ascend-foot">${touchUI() ? 'Chạm để tiếp tục' : 'Bấm để tiếp tục'}</div>
                </div>
            </div>`;
        layer.addEventListener('click', close);
        window.addEventListener('keydown', close);
        document.body.appendChild(layer);
        openedAt = performance.now();
        timer = setTimeout(close, SHOW_MS, null);
    }

    /* Bỏ qua cú chạm đang dở lúc màn vừa hiện */
    function close(event) {
        if (!layer || (event && performance.now() - openedAt < 500)) return;
        const old = layer;
        clearTimeout(timer);
        window.removeEventListener('keydown', close);
        old.classList.add('out');
        setTimeout(() => { old.remove(); layer = null; }, FADE_MS);
        /* Màn báo vừa khép là thấy đất trời đổi theo */
        if (typeof ThienQuang !== 'undefined') ThienQuang.dotPha(old.classList.contains('realm'));
    }

    /* Lời kể chỉ lấy vài câu đầu; câu báo chỉ số đã có bảng riêng */
    const plainLines = lines => lines.map(line => line.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim()).filter(line => line && !/\+[\d.,]/.test(line)).slice(0, 2);

    function breakthrough(prevRealm, newRealm, gain, story) {
        LinhQuang.flash();
        const num = value => typeof formatNumber === 'function' ? formatNumber(value) : String(value);
        show({
            kind: 'realm', title: 'Đột phá', from: `Từ ${REALMS[prevRealm]} bước vào`, name: REALMS[newRealm], lines: plainLines(story?.story || []), gift: THIEN_PHU[newRealm] && { name: THIEN_PHU[newRealm].name, text: thienPhuText(newRealm) },
            gains: [['Công lực', `+${num(gain.powInc)}`], ['Sinh lực', `+${num(gain.hpInc)}`], ['Phòng ngự', `+${num(gain.defInc)}`], ['Tuổi thọ', `+${num(gain.ageInc)} năm`]]
        });
    }

    function awakening(def, tierName, lead) {
        show({ kind: 'body', title: 'Thể chất thức tỉnh', from: tierName, name: def.name, lines: [lead, def.desc].filter(Boolean), flaw: def.flaw, color: '#8fe3c0' });
    }

    return { show, pending: () => !!layer || waiting.length > 0, breakthrough, awakening, close: () => close(null) };
})();

if (typeof window !== 'undefined') window.Ascend = Ascend;
