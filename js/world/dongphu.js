/* ===========================================================
   ĐỘNG PHỦ — muốn bế quan phải có chỗ, không phải tới đâu ngồi xuống cũng được.
   - Động phủ khai mở ngay trên linh mạch của một nơi ngoài trời; mỗi Giới giữ được một chỗ, cái đầu tiên ở mỗi Giới không tốn linh thạch.
     Dời đi thì tụt một bậc. Nâng bậc thì tu vi tăng thêm, cộng với phần của linh mạch.
   - Không có động phủ ở nơi đang đứng thì nhờ tĩnh thất: đệ tử của tông môn dùng miễn phí, người ngoài thuê theo giờ ở thành trấn và tông môn.
     Tĩnh thất không nằm trên linh mạch nên chậm hơn.
   - Ẩn Tu và Khai Tông dùng chỗ của đạo lộ mình (động phủ trên núi, sơn môn).
   - Độ kiếp không cần động phủ: ở đâu có kiếp thì chịu ở đó.
   state.dongPhu = { [cõi]: { loc, grade } }; state.tinhThat = { loc, until }
=========================================================== */
const DONG_PHU = [
    { name: 'Thạch Động', bonus: 0, refs: 0, desc: 'một hang đá, một chiếu cói' },
    { name: 'Tĩnh Thất', bonus: 0.1, refs: 60, desc: 'vách mài phẳng, gió không lọt' },
    { name: 'Linh Phủ', bonus: 0.2, refs: 180, desc: 'tụ linh trận khắc dưới nền' },
    { name: 'Động Thiên', bonus: 0.35, refs: 600, desc: 'trong hang có trời riêng, linh khí đọng thành sương' },
    { name: 'Phúc Địa', bonus: 0.5, refs: 2000, desc: 'cả linh mạch quy về một chỗ ngồi' }
];
const DONG_PHU_MOVE_REFS = 40;
const TINH_THAT = { refs: 4, hours: 4, rate: 0.7, sect: 0.85 };

const dongPhuWorld = locId => LOCATIONS[locId]?.world;
const dongPhuList = () => (state.dongPhu = state.dongPhu || {});

function dongPhuFits(loc) {
    return !!loc && !loc.seatOnly && loc.type !== 'dungeon' && !!linhMachOf(loc.id);
}

/* Động phủ của mình ở một nơi: { grade, kind } hoặc null */
function dongPhuAt(locId = state.location) {
    const own = dongPhuList()[dongPhuWorld(locId)];
    if (state.ownSect?.hq === locId && own?.loc !== locId) return { grade: 1, kind: 'sect' };
    if (typeof wayIs === 'function' && wayIs('an')) return wayHome(dongPhuWorld(locId)) === locId ? { grade: own?.grade || 0, kind: 'way' } : null;
    return own?.loc === locId ? { grade: own.grade, kind: 'own' } : null;
}

function tinhThatLeft() {
    const r = state.tinhThat;
    return r && r.loc === state.location ? Math.max(0, r.until - Date.now()) : 0;
}

/* Quyền dùng tĩnh thất ở nơi đang đứng: 'sect' miễn phí, 'rent' đã thuê, 'seat' ghế riêng của nơi đó, null chưa có */
function tinhThatHere() {
    const loc = currentLocation();
    if (loc.seat || loc.seatOnly) return 'seat';
    if (state.sect === loc.id) return 'sect';
    return tinhThatLeft() > 0 ? 'rent' : null;
}

/* Hệ số chỗ ngồi: linh mạch và bậc động phủ cộng với nhau; linhMachMult gọi vào đây */
function dongPhuMult() {
    if (!state.autoTrain) return 1;
    const here = dongPhuAt();
    if (linhMachSeated() && here) return 1 + (linhMachOf(state.location)?.bonus || 0) * (1 + thienPhu().vein) + DONG_PHU[here.grade].bonus;
    const room = tinhThatHere();
    return room === 'rent' ? TINH_THAT.rate : room === 'sect' ? TINH_THAT.sect : 1;
}

/* Số giây được tính trong khoảng vừa qua: hết giờ thuê thì thôi, kể cả lúc tắt game */
function dongPhuSeconds(left) {
    if (linhMachWild()) return left;
    if (linhMachSeated() || tinhThatHere() !== null && tinhThatHere() !== 'rent') return left;
    const r = state.tinhThat;
    if (!r || r.loc !== state.location) return 0;
    return Math.max(0, Math.min(left, (r.until - (Date.now() - left * 1000)) / 1000));
}

/* Hết quyền ngồi (hết giờ thuê, rời tông) thì phải đứng dậy */
function dongPhuTick() {
    if (!state.autoTrain || trialActive()) return;
    if (linhMachWild()) return;
    if ((linhMachSeated() && dongPhuAt()) || tinhThatHere()) return;
    state.tinhThat = null;
    standUp();
    showToast('Hết giờ thuê tĩnh thất, ngươi phải trả phòng.', 'warn');
}

/* Bấm ngồi: trả về chỗ được ngồi, hoặc mở bảng động phủ */
function dongPhuSeat() {
    if (dongPhuAt() && sceneState.spots.some(s => s.id === 'vein')) return 'vein';
    if (tinhThatHere()) return 'meditate';
    openDongPhu();
    return null;
}

function dongPhuPay(refs, what) {
    const cost = Math.floor(goldRef(state.realmIndex || 0) * refs);
    if (cost > (state.gold || 0)) { showToast(`${what} cần ${formatNumber(cost)} linh thạch.`, 'warn'); return false; }
    state.gold -= cost;
    return true;
}

function dongPhuDone(text) {
    log(`⛰️ ${text}`);
    showToast(text, 'good');
    refreshSceneSpots();
    renderAll();
    openDongPhu();
}

function openHere() {
    const loc = currentLocation(), old = dongPhuList()[loc.world];
    if (!requireFree() || !dongPhuFits(loc) || dongPhuAt()) return;
    if (old && !dongPhuPay(DONG_PHU_MOVE_REFS, 'Dời động phủ')) return;
    dongPhuList()[loc.world] = { loc: loc.id, grade: Math.max(0, (old?.grade || 0) - (old ? 1 : 0)) };
    if (typeof wayIs === 'function' && wayIs('an')) wayData('an').homes[loc.world] = loc.id;
    dongPhuDone(`Khai mở động phủ trên ${linhMachText(loc.id).replace(/ \+.*/, '')} ở ${loc.name}.`);
}

function dongPhuUpgrade() {
    const world = currentLocation().world, here = dongPhuAt();
    if (!here || here.kind === 'sect') return;
    const next = DONG_PHU[here.grade + 1];
    if (!next || !dongPhuPay(next.refs, `Nâng lên ${next.name}`)) return;
    dongPhuList()[world] = { loc: state.location, grade: here.grade + 1 };
    dongPhuDone(`Động phủ đã thành ${next.name}: ${next.desc}.`);
}

function rentTinhThat() {
    if (!requireFree() || !dongPhuPay(TINH_THAT.refs, 'Thuê tĩnh thất')) return;
    state.tinhThat = { loc: state.location, until: Math.max(Date.now(), tinhThatLeft() ? state.tinhThat.until : 0) + TINH_THAT.hours * 3600000 };
    dongPhuDone(`Thuê tĩnh thất ở ${currentLocation().name} ${TINH_THAT.hours} giờ.`);
}

/* Đi về động phủ: cùng nơi thì tự bước tới linh mạch, khác nơi thì chỉ đường */
function goDongPhu(locId) {
    const modal = document.getElementById('dongPhuModal');
    if (modal) modal.style.display = 'none';
    if (locId !== state.location) { travelTo(locId); return; }
    const spot = sceneState.spots.find(s => s.id === 'vein');
    if (spot) { sceneState.tx = spot.x; sceneState.ty = spot.y + 60; showToast('Đang về động phủ…', 'info'); }
}

function dongPhuRate(mult) {
    return `${mult >= 1 ? '+' : '−'}${Math.round(Math.abs(mult - 1) * 100)}% tu vi`;
}

function openDongPhu() {
    const loc = currentLocation(), here = dongPhuAt(), old = dongPhuList()[loc.world], vein = linhMachOf(loc.id);
    const price = refs => `${formatNumber(Math.floor(goldRef(state.realmIndex || 0) * refs))} linh thạch`;
    const row = (title, text, btn = '') => `<div class="dp-row"><div><b>${title}</b><p>${text}</p></div>${btn}</div>`;
    const rows = [];
    if (here) {
        const g = DONG_PHU[here.grade], next = here.kind === 'sect' ? null : DONG_PHU[here.grade + 1];
        rows.push(row(`${g.name}${here.kind === 'sect' ? ' trong sơn môn' : ''}`, `${g.desc[0].toUpperCase()}${g.desc.slice(1)}, trên ${linhMachText(loc.id)}. Ngồi ở đây ${dongPhuRate(1 + vein.bonus * (1 + thienPhu().vein) + g.bonus)}.`,
            `<button class="primary" onclick="goDongPhu('${loc.id}')">Về chỗ ngồi</button>`));
        if (next) rows.push(row(`Nâng lên ${next.name}`, `${next.desc[0].toUpperCase()}${next.desc.slice(1)}. Tu vi thêm ${Math.round(next.bonus * 100)}% thay cho ${Math.round(g.bonus * 100)}%.`, `<button onclick="dongPhuUpgrade()">${price(next.refs)}</button>`));
    } else if (dongPhuFits(loc)) {
        rows.push(row(`Khai mở động phủ ở ${loc.name}`, `Trên ${linhMachText(loc.id)}.${old ? ` Bỏ chỗ cũ ở ${LOCATIONS[old.loc].name}, tụt một bậc.` : ' Cái đầu tiên ở Giới này không tốn linh thạch.'}`,
            `<button class="primary" onclick="openHere()">${old ? price(DONG_PHU_MOVE_REFS) : 'Khai mở'}</button>`));
    } else rows.push(row('Không dựng được động phủ ở đây', 'Cần một nơi ngoài trời có linh mạch. Trong hầm ngục thì không.'));
    if (!here) {
        const room = tinhThatHere();
        if (room === 'sect') rows.push(row('Tĩnh thất đệ tử', `Môn hạ ${loc.name} dùng miễn phí, nhưng đông người: ${dongPhuRate(TINH_THAT.sect)}.`, '<button onclick="dongPhuSit()">Vào ngồi</button>'));
        else if (loc.type === 'town' || loc.type === 'sect') rows.push(row('Thuê tĩnh thất', `${TINH_THAT.hours} giờ một lần, ${dongPhuRate(TINH_THAT.rate)}.${room ? ` Còn ${formatRealDuration(tinhThatLeft() / 1000)}.` : ''}`,
            `${room ? '<button onclick="dongPhuSit()">Vào ngồi</button>' : ''}<button onclick="rentTinhThat()">${price(TINH_THAT.refs)}</button>`));
    }
    const others = Object.values(dongPhuList()).filter(d => d.loc !== loc.id && LOCATIONS[d.loc]);
    others.forEach(d => rows.push(row(`${DONG_PHU[d.grade].name} ở ${LOCATIONS[d.loc].name}`, `${worldOf(d.loc).name}, ${linhMachText(d.loc)}`,
        LOCATIONS[d.loc].world === loc.world ? `<button onclick="goDongPhu('${d.loc}')">Chỉ đường</button>` : '')));
    openWorldModal('dongPhuModal', 'Động phủ', `<div class="dp">${rows.join('')}
        <p class="small">Bế quan cần một chỗ kín trên linh mạch. Mỗi Giới giữ được một động phủ. Linh mạch phẩm càng cao, động phủ bậc càng lớn thì tu vi càng nhanh, kể cả khi tắt game.</p></div>`);
}

function dongPhuSit() {
    document.getElementById('dongPhuModal').style.display = 'none';
    toggleMeditate();
}

/* Save cũ đang bế quan ở đâu thì chỗ đó thành động phủ, không ai bị đuổi khỏi chỗ ngồi */
function dongPhuMigrate() {
    if (state.dongPhu) return;
    dongPhuList();
    const loc = currentLocation();
    if (!state.autoTrain || !dongPhuFits(loc) || dongPhuAt()) return;
    state.dongPhu[loc.world] = { loc: loc.id, grade: 0 };
    state.veinSeat = loc.id;
    log(`⛰️ Chỗ ngươi vẫn ngồi ở ${loc.name} giờ là động phủ của ngươi. Từ nay bế quan phải có động phủ hoặc tĩnh thất.`);
}

/* Cửa động sau linh nhãn khi đã khai mở */
function dongPhuUnits(F, units) {
    const at = sceneState.vein, here = at && at.locId === F.locId && dongPhuAt(at.locId);
    if (!here || !F.inView(at.x, at.y, 320)) return;
    const w = 210 + here.grade * 22, y = at.y - 74;
    units.push({ y, draw: g => {
        const art = typeof sceneryScaled === 'function' ? sceneryScaled('cave', 0, w, F.scaleNow || 1) : null;
        if (!art) return;
        const h = w * art.height / art.width;
        sceneryShadow(g, at.x + 8, y, w * 1.25, w * 0.34, 0.5);
        g.drawImage(art, at.x - w / 2, y - h, w, h);
        fieldBlot(g, at.x, y - h * 0.3, w * 0.24, h * 0.32, linhMachOf(at.locId).rgb, 0.4 + here.grade * 0.08);
        F.label(g, `${DONG_PHU[here.grade].name} của ngươi`, at.x, y - h - 12, '#f2d99a', 13);
    } });
}
