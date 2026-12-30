/* ===========================================================
   BÌNH ĐAN CÓ THỜI HẠN — uống vào thì sinh lực hoặc linh lực tối đa tăng trong ít phút,
   kèm hồi từ từ. Uống tiếp cùng loại thì cộng dồn thời gian; loại mạnh hơn đè loại yếu.
   state.dan[kind] = { until, pct, regen }, tính theo giờ thật.
   Lúc độ kiếp thân thể không tự hồi máu, dược lực trong người chỉ giành lại được một phần máu lôi kiếp lấy đi (trials.js).
=========================================================== */
const BINH_DAN = {
    huyet_1: { name: 'Dưỡng Huyết Linh Dịch', kind: 'hp', pct: 0.3, regen: 0.001, minutes: 10, refs: 12 },
    huyet_2: { name: 'Cửu Chuyển Huyết Nguyên Lộ', kind: 'hp', pct: 0.6, regen: 0.002, minutes: 15, refs: 45 },
    khi_1: { name: 'Tụ Khí Linh Dịch', kind: 'qi', pct: 0.3, regen: 0.4, minutes: 10, refs: 12 },
    khi_2: { name: 'Thái Hư Linh Nguyên Lộ', kind: 'qi', pct: 0.6, regen: 0.8, minutes: 15, refs: 45 }
};
const DAN_LABEL = { hp: 'Sinh lực', qi: 'Linh lực' };

function danActive(kind) {
    const d = typeof state !== 'undefined' && state?.dan?.[kind];
    return d && d.until > Date.now() ? d : null;
}

function danMult(kind) {
    return 1 + (danActive(kind)?.pct || 0);
}

function danSig() {
    return `${danMult('hp')}/${danMult('qi')}`;
}

function danShopItems(g) {
    return Object.entries(BINH_DAN).map(([id, d]) => ({ id: `dan_${id}`, name: d.name, type: 'dan', dan: id, price: g * d.refs }));
}

function danText(it) {
    const d = BINH_DAN[it?.dan];
    if (!d) return '';
    const slow = d.kind === 'hp' ? `hồi ${(d.regen * 6000).toFixed(0)}% mỗi phút` : `hồi linh lực nhanh hơn ${Math.round(d.regen * 100)}%`;
    return `${DAN_LABEL[d.kind]} tối đa +${Math.round(d.pct * 100)}% và ${slow}, trong ${d.minutes} phút`;
}

/* Trả false nếu không uống (không tốn đan) */
function useDan(it) {
    const d = BINH_DAN[it.dan];
    if (!d) return false;
    const on = danActive(d.kind);
    if (on && on.pct > d.pct) { showToast('Dược lực mạnh hơn vẫn còn trong người, chưa cần uống loại này.', 'warn'); return false; }
    /* Uống thêm cùng loại thì cộng dồn thời gian */
    const rest = on && on.pct === d.pct ? on.until - Date.now() : 0;
    state.dan = { ...state.dan, [d.kind]: { until: Date.now() + rest + d.minutes * 60000, pct: d.pct, regen: d.regen } };
    recalculateStats();
    log(`🧪 Uống ${d.name}: ${danText(it).toLowerCase()}.`);
    return true;
}

/* Gọi mỗi nhịp trên bản đồ và trong sàn đấu */
function danTick(p, dt) {
    if (!state.dan || p.state === 'dead') return;
    const hp = danActive('hp');
    if (hp) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * hp.regen * dt);
    Object.keys(state.dan).forEach(kind => {
        if (danActive(kind)) return;
        delete state.dan[kind];
        recalculateStats();
        log(`🧪 Dược lực tăng ${DAN_LABEL[kind].toLowerCase()} đã tan.`);
    });
}

/* Linh lực: áp lên nhân vật mỗi lần dựng */
function danApply(e) {
    const qi = danActive('qi');
    if (!qi) return e;
    e.qiBase = e.qiMax;
    e.qiMax = Math.round(e.qiMax * (1 + qi.pct));
    e.qi = e.qiMax;
    e.qiRegenScale = (e.qiRegenScale || 1) * (1 + qi.regen);
    return e;
}

function danHudHTML() {
    return ['hp', 'qi'].map(kind => {
        const d = danActive(kind);
        if (!d) return '';
        const s = Math.ceil((d.until - Date.now()) / 1000);
        return `<span class="hs-dan ${kind}" title="${DAN_LABEL[kind]} tối đa +${Math.round(d.pct * 100)}%">${DAN_LABEL[kind]} +${Math.round(d.pct * 100)}% ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</span>`;
    }).join('') + KinhMach.hudHTML();
}
