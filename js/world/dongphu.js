/* ===========================================================
   ĐỘNG PHỦ — nơi ở của tu sĩ: một cửa động trên bản đồ ngoài trời, bên trong là một gian riêng.
   - Đứng ở đâu thì khai mở ở đó, hoặc để trời chọn một chỗ hợp lệ. Mỗi Giới giữ được một chỗ, cái đầu tiên không tốn linh thạch.
     Cửa động càng gần linh nhãn thì hưởng linh mạch càng nhiều. Dời sang nơi khác thì tụt một bậc.
   - Bế quan phải vào trong: vào rồi thì ngồi chỗ nào cũng được, cả chủ lẫn khách (gian trong: dongphu_trong.js, bày trí: dongphu_bay.js,
     khách và quyền: dongphu_khach.js).
   - Không có động phủ ở nơi đang đứng thì nhờ tĩnh thất: đệ tử của tông môn dùng miễn phí, người ngoài thuê theo giờ ở thành trấn và tông môn.
   - Ẩn Tu và Khai Tông dùng chỗ của đạo lộ mình (động phủ trên núi, sơn môn).
   - Độ kiếp không cần động phủ: ở đâu có kiếp thì chịu ở đó.
   state.dongPhu = { [cõi]: { loc, grade } }; state.phuCua = { [nơi]: { x, y, near } } (không có thì cửa nằm ngay trên linh nhãn);
   state.tinhThat = { loc, until }; state.phuKhach = true khi đang bế quan nhờ động phủ người khác
=========================================================== */
const DONG_PHU = [
    { name: 'Thạch Động', bonus: 0, refs: 0, desc: 'một hang đá, một chiếu cói' },
    { name: 'Tĩnh Thất', bonus: 0.1, refs: 60, desc: 'vách mài phẳng, gió không lọt' },
    { name: 'Linh Phủ', bonus: 0.2, refs: 180, desc: 'tụ linh trận khắc dưới nền' },
    { name: 'Động Thiên', bonus: 0.35, refs: 600, desc: 'trong hang có trời riêng, linh khí đọng thành sương' },
    { name: 'Phúc Địa', bonus: 0.5, refs: 2000, desc: 'cả linh mạch quy về một chỗ ngồi' }
];
const DONG_PHU_MOVE_REFS = 40, DONG_PHU_SHIFT_REFS = 15;
const TINH_THAT = { refs: 4, hours: 4, rate: 0.7, sect: 0.85 };

/* Tốc độ trong động phủ = 1 + các phần cộng lại. Phần quá +100% chỉ còn một phần tư, và không bao giờ quá +150% (gấp 2,5 lần):
     linh mạch  +15% tới +80% theo phẩm (ngồi ở Giới thấp hơn mình thì còn 1/10 mỗi bậc, linhmach.js), nhân độ gần linh nhãn (100% khi sát bên, 10% khi rất xa) và thiên phú
     bậc        +0% tới +50%
     chủ nhân   +30% khi chủ ở cảnh giới cao nhất, tăng nhanh ở những cảnh giới đầu
     dìu dắt    chỉ khách: +4% cho mỗi cảnh giới chủ hơn khách, nhiều nhất +32%, cộng trọn sau khi đã giảm phần quá 100%
     đồ vật     nhiều nhất +6%, mỗi loại tính một lần */
const PHU_RATE = { soft: 1, slope: 0.25, max: 1.5, host: 0.3, hostTop: 32, guest: 0.04, guestMax: 0.32, item: 0.06 };
const PHU_NEAR = { full: 260, fade: 2600, min: 0.1, snap: 200 };
const PHU_PLACE = { edge: 240, plaza: 70, spot: 230, npc: 150, zone: 150, boss: 520, body: 95, tries: 500, cell: 90 };
/* Cửa động đứng cao hơn linh nhãn một chút; chỗ bấm vào nằm ngay trước cửa */
const PHU_ON_VEIN = 74, PHU_STEP = 36;

const dongPhuWorld = locId => LOCATIONS[locId]?.world;
const dongPhuList = () => (state.dongPhu = state.dongPhu || {});
const phuDoors = () => (state.phuCua = state.phuCua || {});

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

/* ---------- cửa động ---------- */
function phuNearOf(x, y, vein = sceneState.vein) {
    if (!vein) return PHU_NEAR.min;
    return Math.max(PHU_NEAR.min, Math.min(1, 1 - (Math.hypot(vein.x - x, vein.y - y) - PHU_NEAR.full) / PHU_NEAR.fade));
}

/* Chân cửa động của mình ở nơi đang đứng; near: phần linh mạch được hưởng */
function dongPhuDoor(locId = state.location) {
    const at = phuDoors()[locId];
    if (at) return at;
    const v = sceneState.vein;
    if (v?.locId === locId) return { x: v.x, y: v.y - PHU_ON_VEIN, near: 1 };
    const plaza = scenePlaza();
    return { x: plaza.cx - plaza.rx - 160, y: plaza.cy, near: 1 };
}

const dongPhuNear = (locId = state.location) => phuDoors()[locId]?.near ?? 1;

/* Cửa động có đang nằm ngay trên linh nhãn không: khi đó cửa thay cho bệ linh mạch */
function dongPhuOnVein(locId = state.location) {
    return !!dongPhuAt(locId) && !phuDoors()[locId];
}

/* Vì sao không mở được động phủ ở chỗ này; '' là mở được */
function phuBadSpot(x, y) {
    const P = PHU_PLACE, loc = currentLocation(), plaza = scenePlaza(loc), boss = sceneBossSpot(loc);
    if (!dongPhuFits(loc) || sceneState.room || OpenWorld.pocket) return 'Nơi này không dựng động phủ được';
    if (owOn() && OpenWorld.outside(x, y)) return phuBadWild(x, y);
    if (!owOn()) { if (x < P.edge || y < P.edge || x > SCENE_W - P.edge || y > SCENE_H - P.edge) return 'Sát rìa bản đồ quá'; }
    else if (OpenWorld.here().exits.some(e => Math.hypot(e.x - OpenWorld.here().x0 - x, e.y - OpenWorld.here().y0 - y) < 260)) return 'Chắn mất lối ra vào';
    if (Math.hypot((x - plaza.cx) / (plaza.rx + P.plaza), (y - plaza.cy) / (plaza.ry + P.plaza)) < 1) return 'Đây là sân chung, không phải chỗ ở riêng';
    if (Math.hypot(boss.x - x, boss.y - y) < P.boss) return 'Yêu vương hay lui tới chỗ này';
    if (actionZonesForLocation(loc.id).some(z => Math.hypot(z.x - x, z.y - y) < z.r + P.zone)) return 'Đây là lãnh địa của yêu thú';
    if (sceneState.spots.some(s => s.id !== 'vein' && s.id !== 'phu' && !s.anchor && !s.hidden && Math.hypot(s.x - x, s.y - y) < (s.npc ? P.npc : P.spot))) return 'Sát lối đi hoặc chỗ của người khác';
    if (phuDoorsHere().some(d => !d.mine && Math.hypot(d.x - x, d.y - y) < 260)) return 'Bên cạnh đã có động phủ của người khác';
    const around = [[0, 0], [P.body, 0], [-P.body, 0], [0, 70], [0, -90], [P.body * 0.7, -70], [-P.body * 0.7, -70]];
    if (around.some(([ox, oy]) => terrainSolid(x + ox, y + oy, 30)) || terrainKeepClear(x, y, 40)) return 'Vướng vách núi hoặc khe vực';
    if (around.some(([ox, oy]) => terrainSpeed(x + ox, y + oy))) return 'Nền ở đây là nước hoặc sườn dốc';
    const L = sceneState.decor?.layout;
    if ((sceneState.decor || []).some(d => d.layout && d.r && Math.hypot(d.x - x, d.y - y) < d.r + P.body)) return 'Đã có công trình hoặc cây cổ ở đây';
    if (L?.solids.some(d => d.w > 60 && d.y > y && d.y - y < d.w * 1.3 + 40 && Math.abs(d.x - x) < 110 + d.w * 0.4)) return 'Có cây cao hoặc mái nhà che mất cửa động';
    if (L?.flats.some(f => (f.t === 'river' && f.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < f.w / 2 + P.body))
        || (['pond', 'lake', 'abyss', 'ruin'].includes(f.t) && Math.hypot((f.x - x) / (f.rx + P.body), (f.y - y) / (f.ry + P.body)) < 1)
        || (f.t === 'ridge' && f.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < f.w / 2 + P.body))
        || (f.t === 'garden' && Math.abs(f.x - x) < f.cols * f.w * 0.6 + P.body && Math.abs(f.y - y) < f.rows * f.h * 0.7 + P.body))) return 'Dưới chân là nước, vách hoặc vườn thuốc';
    return '';
}

/* Ngoài vùng hoang: tránh sông núi, đường mòn, ổ quái, kỳ ẩn; tọa độ vẫn tính theo nơi gần nhất nên có thể âm */
function phuBadWild(x, y) {
    const L = OpenWorld.land(), [X, Y] = OpenWorld.world(x, y), P = PHU_PLACE, S = OW.CHUNK;
    if (OpenWorld.barrier(x, y, 160)) return 'Sát kết giới quá';
    if (!OpenWild.clear(L, X, Y, P.body, 30)) return 'Vướng sông núi, đường mòn hoặc sát mép một nơi khác';
    if ((zoneState.zones || []).some(z => Math.hypot(z.x - x, z.y - y) < z.r + 60)) return 'Đây là lãnh địa của yêu thú';
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const C = OpenWild.chunk(Math.floor(X / S) + i, Math.floor(Y / S) + j);
        if (C.spot && Math.hypot(C.spot.x - X, C.spot.y - Y) < OW_SPOTS[C.spot.kind].r + 170) return 'Chỗ này đã có dấu tích của người xưa';
        if (C.flats.some(f => f.t === 'pond' && Math.hypot((f.x - X) / (f.rx + P.body), (f.y - Y) / (f.ry + P.body)) < 1)) return 'Dưới chân là nước';
        if (C.items.some(d => (d.r > 40 && Math.hypot(d.x - x, d.y - y) < d.r + 190) || (d.w > 250 && d.y > y && d.y - y < d.w + 40 && Math.abs(d.x - x) < 110 + d.w * 0.5))) return 'Vách núi che mất cửa động';
    }
    if (phuDoorsHere().some(d => !d.mine && Math.hypot(d.x - x, d.y - y) < 260)) return 'Bên cạnh đã có động phủ của người khác';
    return '';
}

/* Những ô đi bộ tới được từ lối vào, để chỗ trời chọn không nằm trong hốc kín */
function phuReachable() {
    const C = PHU_PLACE.cell, cols = Math.ceil(SCENE_W / C), rows = Math.ceil(SCENE_H / C), seen = new Uint8Array(cols * rows), entry = sceneEntry();
    const queue = [[Math.floor(entry.x / C), Math.floor(entry.y / C)]];
    seen[queue[0][1] * cols + queue[0][0]] = 1;
    while (queue.length) {
        const [cx, cy] = queue.pop();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const x = cx + dx, y = cy + dy, i = y * cols + x;
            if (x < 0 || y < 0 || x >= cols || y >= rows || seen[i] || [0.25, 0.5, 0.75, 1].some(t => sceneBlocked((cx + dx * t + 0.5) * C, (cy + dy * t + 0.5) * C))) continue;
            seen[i] = 1;
            queue.push([x, y]);
        }
    }
    return (x, y) => !!seen[Math.floor(y / C) * cols + Math.floor(x / C)];
}

function phuRandomSpot() {
    const P = PHU_PLACE, reach = phuReachable();
    for (let i = 0; i < P.tries; i++) {
        const x = Math.round(P.edge + Math.random() * (SCENE_W - P.edge * 2)), y = Math.round(P.edge + Math.random() * (SCENE_H - P.edge * 2));
        if (!phuBadSpot(x, y) && reach(x, y + PHU_STEP + 30)) return { x, y };
    }
    return null;
}

/* Cây, đá rải ngẫu nhiên chỗ cửa động thì dọn đi, thân động thành vật cản */
function phuClearDecor() {
    const list = sceneState.decor;
    if (!list || sceneState.room) return;
    const kept = list.filter(d => !d.phu), layout = list.layout;
    let out = kept;
    phuDoorsHere().forEach(d => {
        out = out.filter(o => o.layout || (Math.hypot(o.x - d.x, (o.y - d.y) * 1.3) > 150 + o.r && !(o.y > d.y && o.y - d.y < 330 && Math.abs(o.x - d.x) < 130 + o.r * 2)));
        out.push({ x: d.x - 44, y: d.y - 26, r: 34, k: 0, kind: 'block', phu: true }, { x: d.x + 44, y: d.y - 26, r: 34, k: 0, kind: 'block', phu: true });
    });
    out.layout = layout;
    sceneState.decor = out;
    sceneState.decorGrid = sceneDecorIndex(out);
}

/* Cửa động vừa đổi (của mình hoặc của người khác): dựng lại điểm bấm, vật cản, vòng an toàn */
function phuDoorsChanged() {
    if (sceneState.room || sceneState.locId !== state.location) return;
    phuForgetDoors();
    refreshSceneSpots();
    phuClearDecor();
    if (owOn()) OpenWild.refresh();
    if (typeof ActionField !== 'undefined') { ActionField.safeCache = null; ActionField.minimapBg = null; }
}

/* ---------- tốc độ tu luyện ---------- */
/* home: { loc, grade, near, realm, items }; guest: người ngồi là khách */
function phuRate(home, guest = false) {
    const R = PHU_RATE, gap = Math.max(0, home.realm - (state.realmIndex || 0));
    const p = {
        vein: linhMachBonus(home.loc) * (1 + thienPhu().vein) * home.near,
        grade: DONG_PHU[home.grade].bonus,
        host: R.host * Math.sqrt(Math.min(home.realm, R.hostTop) / R.hostTop),
        guest: guest ? Math.min(R.guestMax, gap * R.guest) : 0,
        item: typeof phuItemBonus === 'function' ? phuItemBonus(home.items) : 0
    };
    p.sum = p.vein + p.grade + p.host + p.item;
    /* Tích lũy bế quan của Ẩn Tu cộng ở ngoài (daolo.js): tính chung vào trần rồi trừ ra */
    const way = !guest && typeof waySitBonus === 'function' ? waySitBonus() : 0;
    p.mult = 1 + Math.min(R.max, phuSoft(p.sum + way) + p.guest) - way;
    return p;
}

function phuSoft(sum) {
    const R = PHU_RATE;
    return Math.min(R.max, sum <= R.soft ? sum : R.soft + (sum - R.soft) * R.slope);
}

function phuMine(locId = state.location, near = dongPhuNear(locId)) {
    const here = dongPhuAt(locId);
    return { loc: locId, grade: here?.grade || 0, near, realm: state.realmIndex || 0, items: phuRoomOf(locId, false)?.items || [] };
}

/* Hệ số chỗ ngồi; linhMachMult gọi vào đây */
function dongPhuMult() {
    if (!state.autoTrain) return 1;
    const host = typeof PhuTrong !== 'undefined' && state.phuKhach ? PhuTrong.guest() : null;
    if (host) return phuRate(host, true).mult;
    if (linhMachSeated() && dongPhuAt()) return phuRate(phuMine()).mult;
    const room = tinhThatHere();
    return room === 'rent' ? TINH_THAT.rate : room === 'sect' ? TINH_THAT.sect : 1;
}

/* ---------- tĩnh thất ---------- */
function tinhThatLeft() {
    const r = state.tinhThat;
    return r && r.loc === state.location ? Math.max(0, r.until - Date.now()) : 0;
}

/* Quyền dùng tĩnh thất ở nơi đang đứng: 'sect' miễn phí, 'rent' đã thuê, 'seat' ghế riêng của nơi đó, null chưa có */
function tinhThatHere() {
    const loc = currentLocation();
    if (loc.seat || loc.seatOnly) return 'seat';
    if (state.sect === loc.id || loc.restCell) return 'sect';
    return tinhThatLeft() > 0 ? 'rent' : null;
}

/* Số giây được tính trong khoảng vừa qua: hết giờ thuê thì thôi, kể cả lúc tắt game. Khách chỉ được tính khi còn ở trong động phủ của chủ */
function dongPhuSeconds(left) {
    if (linhMachWild()) return left;
    if (state.phuKhach) return PhuTrong.guest() ? left : 0;
    if (linhMachSeated() || tinhThatHere() !== null && tinhThatHere() !== 'rent') return left;
    const r = state.tinhThat;
    if (!r || r.loc !== state.location) return 0;
    return Math.max(0, Math.min(left, (r.until - (Date.now() - left * 1000)) / 1000));
}

/* Hết quyền ngồi (hết giờ thuê, rời tông, chủ nhà đi mất) thì phải đứng dậy */
function dongPhuTick() {
    if (!state.autoTrain || trialActive()) return;
    if (linhMachWild()) return;
    if (state.phuKhach) {
        if (PhuTrong.guest()) return;
        standUp();
        showToast('Ngươi không còn ở trong động phủ của người ta nữa.', 'warn');
        return;
    }
    if ((linhMachSeated() && dongPhuAt()) || tinhThatHere()) return;
    state.tinhThat = null;
    standUp();
    showToast('Hết giờ thuê tĩnh thất, ngươi phải trả phòng.', 'warn');
}

/* Bấm ngồi: trả về chỗ được ngồi, hoặc mở bảng động phủ */
function dongPhuSeat() {
    if (dongPhuAt()) return 'home';
    if (tinhThatHere()) return 'meditate';
    openDongPhu();
    return null;
}

/* ---------- khai mở, dời, nâng bậc ---------- */
const phuCost = refs => Math.floor(goldRef(state.realmIndex || 0) * refs);

function dongPhuPay(refs, what) {
    const cost = phuCost(refs);
    if (cost > (state.gold || 0)) { showToast(`${what} cần ${formatNumber(cost)} linh thạch.`, 'warn'); return false; }
    state.gold -= cost;
    return true;
}

function dongPhuDone(text) {
    log(`⛰️ ${text}`);
    showToast(text, 'good');
    phuDoorsChanged();
    renderAll();
    openDongPhu();
}

/* how: 'here' chỗ đang đứng, 'random' để trời chọn, 'vein' ngay trên linh nhãn */
function openHere(how = 'here') {
    const loc = currentLocation(), here = dongPhuAt(), old = dongPhuList()[loc.world];
    if (!requireFree() || !dongPhuFits(loc)) return;
    const v = sceneState.vein, onVein = how === 'vein' || (how === 'here' && v && Math.hypot(v.x - sceneState.x, v.y - sceneState.y) < PHU_NEAR.snap);
    let at = null;
    if (!onVein) {
        at = how === 'random' ? phuRandomSpot() : { x: Math.round(sceneState.x), y: Math.round(sceneState.y - PHU_STEP) };
        if (!at) { showToast('Tìm khắp nơi này chưa ra chỗ nào hợp. Thử lại lần nữa.', 'warn'); return; }
        const bad = phuBadSpot(at.x, at.y);
        if (bad) { showToast(`${bad}.`, 'warn'); return; }
    } else if (!v) return;
    const moving = !here && old, refs = here ? DONG_PHU_SHIFT_REFS : moving ? DONG_PHU_MOVE_REFS : 0;
    if (refs && !dongPhuPay(refs, 'Dời động phủ')) return;
    if (!here) {
        if (old) { delete phuDoors()[old.loc]; delete PhuKhoa.book()[old.loc]; }
        dongPhuList()[loc.world] = { loc: loc.id, grade: Math.max(0, (old?.grade || 0) - (old ? 1 : 0)) };
        if (typeof wayIs === 'function' && wayIs('an')) wayData('an').homes[loc.world] = loc.id;
    }
    if (onVein) delete phuDoors()[loc.id];
    else phuDoors()[loc.id] = { ...at, near: Math.round(phuNearOf(at.x, at.y) * 100) / 100 };
    phuRoomFit(loc.id);
    const door = dongPhuDoor(loc.id);
    dongPhuDone(`${here ? 'Dời cửa động' : 'Khai mở động phủ'} ở ${loc.name}, hưởng ${Math.round(door.near * 100)}% linh mạch.`);
    if (how === 'random') goDongPhu(loc.id);
}

function dongPhuUpgrade() {
    const world = currentLocation().world, here = dongPhuAt();
    if (!here || here.kind === 'sect') return;
    const next = DONG_PHU[here.grade + 1];
    if (!next || !dongPhuPay(next.refs, `Nâng lên ${next.name}`)) return;
    dongPhuList()[world] = { loc: state.location, grade: here.grade + 1 };
    phuGradeGift(here.grade + 1);
    if (sceneState.room?.own) PhuTrong.regrade();
    dongPhuDone(`Động phủ đã thành ${next.name}: ${next.desc}.`);
}

function rentTinhThat() {
    if (!requireFree() || !dongPhuPay(TINH_THAT.refs, 'Thuê tĩnh thất')) return;
    state.tinhThat = { loc: state.location, until: Math.max(Date.now(), tinhThatLeft() ? state.tinhThat.until : 0) + TINH_THAT.hours * 3600000 };
    dongPhuDone(`Thuê tĩnh thất ở ${currentLocation().name} ${TINH_THAT.hours} giờ.`);
}

/* Đi về động phủ: cùng nơi thì tự bước tới cửa rồi vào, khác nơi thì chỉ đường */
function goDongPhu(locId = state.location, sit = false) {
    const modal = document.getElementById('dongPhuModal');
    if (modal) modal.style.display = 'none';
    if (locId !== state.location) {
        const at = phuDoors()[locId], same = owOn(LOCATIONS[locId]) && LOCATIONS[locId].world === currentLocation().world;
        if (!same || !requireFree()) { if (!same) travelTo(locId); return; }
        /* Cùng cõi mở: đi bộ thẳng tới cửa động rồi vào, không chỉ tới lối vào của nơi đó */
        if (sceneState.room) PhuTrong.leave();
        const q = OpenWorld.land().byId[locId];
        if (!at) { travelTo(locId); return; }
        if (!OpenWorld.goPoint(q.x0 + at.x, q.y0 + at.y + PHU_STEP + 14, 'Động phủ của ngươi')) return;
        phuWalkIn(sceneState.tx, sceneState.ty - 14, () => phuVia(locId, () => PhuTrong.enterMine(sit)));
        return;
    }
    if (OpenWorld.pocket) { showToast('Hãy ra khỏi đây trước.', 'info'); return; }
    if (sceneState.room?.own) { if (sit) toggleMeditate(); return; }
    if (sceneState.room) PhuTrong.leave();
    const d = dongPhuDoor(locId), run = () => setTimeout(() => PhuTrong.enterMine(sit)), y = d.y + PHU_STEP;
    if (Math.hypot(d.x - sceneState.x, y - sceneState.y) < 90) { run(); return; }
    sceneState.tx = d.x;
    sceneState.ty = y + 14;
    phuWalkIn(d.x, y, run);
    showToast('Đang về động phủ…', 'info');
}

function phuWalkIn(x, y, run) {
    if (typeof ActionField !== 'undefined' && ActionField.running) ActionField.arrive = { x, y, run };
}

/* Cửa động có thể thuộc khung tọa độ của nơi bên cạnh: đổi khung sang đó trước rồi mới vào */
function phuVia(loc, run) {
    setTimeout(() => {
        if (sceneState.room || OpenWorld.pocket) return;
        if (loc !== state.location) { if (!owOn() || !OpenWorld.land().byId[loc]) return; OpenWorld.rebase(loc); }
        run();
    });
}

const phuPct = v => `${Math.round(v * 100)}%`;

function dongPhuRate(mult) {
    return `${mult >= 1 ? '+' : '−'}${phuPct(Math.abs(mult - 1))} tu vi`;
}

/* Vì sao được chừng ấy: linh mạch, bậc, chủ nhân, đồ vật */
function phuRateText(p, guest = false) {
    const part = (v, name) => (v >= 0.005 ? `${name} +${phuPct(v)}` : '');
    return [part(p.vein, 'linh mạch'), part(p.grade, 'bậc động phủ'), part(p.host, guest ? 'chủ nhân' : 'cảnh giới của ngươi'), part(p.guest, 'được chủ nhân dìu dắt'), part(p.item, 'đồ vật')].filter(Boolean).join(', ');
}

/* ---------- bảng động phủ ---------- */
function openDongPhu() {
    const loc = currentLocation(), here = dongPhuAt(), old = dongPhuList()[loc.world], inside = !!sceneState.room;
    const price = refs => `${formatNumber(phuCost(refs))} linh thạch`;
    const row = (title, text, btn = '') => `<div class="dp-row"><div><b>${title}</b><p>${text}</p></div>${btn ? `<div class="dp-acts">${btn}</div>` : ''}</div>`;
    const rows = [], cap = s => s[0].toUpperCase() + s.slice(1);
    const fits = dongPhuFits(loc), x = sceneState.x, y = sceneState.y - PHU_STEP;
    const nearVein = sceneState.vein && Math.hypot(sceneState.vein.x - sceneState.x, sceneState.vein.y - sceneState.y) < PHU_NEAR.snap;
    const place = refs => {
        if (inside) return;
        const bad = nearVein ? '' : phuBadSpot(x, y), near = nearVein ? 1 : phuNearOf(x, y), get = phuRate(phuMine(loc.id, near)).mult;
        const verb = here ? 'Dời cửa' : 'Khai mở', cost = refs ? ` · ${price(refs)}` : '';
        rows.push(row(`${verb} ngay chỗ đang đứng`, bad ? `${bad}. Bước ra chỗ khác thử xem.` : `Hưởng ${phuPct(near)} ${linhMachText(loc.id)}. Bế quan ở đây ${dongPhuRate(get)}.`,
            `<button class="primary" ${bad ? 'disabled' : ''} onclick="openHere('here')">${verb}${cost}</button>`));
        rows.push(row('Để trời chọn', `Tìm một chỗ kín bất kỳ trên bản đồ này. Có thể gần linh mạch, có thể rất xa.`, `<button onclick="openHere('random')">Chọn giúp${cost}</button>`));
        if (!nearVein && !dongPhuOnVein(loc.id)) rows.push(row('Trên linh nhãn', `Hưởng trọn ${linhMachText(loc.id)}. Phải tự đi tới đó: dấu thoi trên bản đồ nhỏ.`, `<button onclick="goLinhMach()">Đi tới</button>`));
    };
    if (here) {
        const g = DONG_PHU[here.grade], next = here.kind === 'sect' ? null : DONG_PHU[here.grade + 1], p = phuRate(phuMine());
        rows.push(row(`${g.name}${here.kind === 'sect' ? ' trong sơn môn' : ''}`, `${cap(g.desc)}, hưởng ${phuPct(dongPhuNear())} ${linhMachText(loc.id)}. Ngồi trong đó <b>${dongPhuRate(p.mult)}</b>: ${phuRateText(p)}.`,
            inside ? '' : `<button class="primary" onclick="goDongPhu('${loc.id}')">Về động phủ</button>`));
        rows.push(phuGuestRow());
        if (next) rows.push(row(`Nâng lên ${next.name}`, `${cap(next.desc)}. Gian trong rộng hơn, bày được ${PHU_MAX_ITEMS[here.grade + 1]} món, bậc cộng ${phuPct(next.bonus)} thay cho ${phuPct(g.bonus)}.`, `<button onclick="dongPhuUpgrade()">${price(next.refs)}</button>`));
        place(DONG_PHU_SHIFT_REFS);
    } else if (fits) {
        rows.push(row(`Chọn chỗ ở ${loc.name}`, `${old ? `Bỏ chỗ cũ ở ${LOCATIONS[old.loc].name}, tụt một bậc, đồ vật mang theo hết.` : 'Cái đầu tiên ở Giới này không tốn linh thạch.'} Cửa động càng gần linh nhãn thì hưởng linh mạch càng nhiều.`));
        place(old ? DONG_PHU_MOVE_REFS : 0);
    } else rows.push(row('Không dựng được động phủ ở đây', 'Cần một nơi ngoài trời có linh mạch. Trong hầm ngục thì tới thẳng linh mạch mà ngồi, không cần động phủ.', linhMachOf(loc.id) && sceneState.vein ? `<button onclick="goLinhMach()">Tới linh mạch</button>` : ''));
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
        <p class="small">Bế quan phải vào trong động phủ hoặc tĩnh thất; vào rồi thì ngồi chỗ nào cũng được. Mỗi Giới giữ được một động phủ. Phần cộng quá 100% chỉ còn một phần tư, nhiều nhất gấp 2,5 lần ngồi thường.</p></div>`);
}

function goLinhMach() {
    document.getElementById('dongPhuModal').style.display = 'none';
    const v = sceneState.vein;
    if (v) { sceneState.tx = v.x; sceneState.ty = v.y + 60; showToast('Đang tới linh mạch…', 'info'); }
}

function dongPhuSit() {
    document.getElementById('dongPhuModal').style.display = 'none';
    toggleMeditate('meditate');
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

/* ---------- cửa động trên bản đồ ---------- */
/* Mọi cửa động ở nơi đang đứng: của mình và của người chơi khác (dongphu_khach.js) */
function phuDoorsHere() {
    const here = dongPhuAt(), out = [];
    if (here) out.push({ ...dongPhuDoor(), grade: here.grade, mine: true, lock: PhuKhoa.of(), pvp: phuRights().pvp, title: `${DONG_PHU[here.grade].name} của ngươi` });
    if (typeof PhuKhach !== 'undefined') out.push(...PhuKhach.doors(state.location));
    return out;
}

/* Như trên, thêm cửa động đặt ở vùng hoang thuộc các nơi lân cận, đổi về tọa độ của nơi đang đứng: đứng gần ranh giới vẫn thấy đủ.
   far: mọi cửa trong cõi, cho bản đồ lớn */
let phuNearCache = null, phuFarCache = null;
function phuForgetDoors() { phuNearCache = phuFarCache = null; }
function phuNearDoors(far = false) {
    if (sceneState.room && !far) return phuDoorsHere();
    if (!owOn(currentLocation())) return phuDoorsHere();
    const old = far ? phuFarCache : phuNearCache, now = performance.now();
    if (old && old.loc === state.location && now - old.at < 1500) return old.list;
    const L = OpenWorld.land(), P = OpenWorld.here(), list = phuDoorsHere().map(d => ({ ...d, loc: state.location }));
    L.places.forEach(q => {
        if (q === P || (!far && L.rectDist(q, P.cx, P.cy) > 28000)) return;
        const move = (d, extra) => list.push({ ...d, ...extra, x: d.x + q.x0 - P.x0, y: d.y + q.y0 - P.y0, loc: q.id }), here = dongPhuAt(q.id), at = phuDoors()[q.id];
        if (here && (at || far)) move(at || { x: q.w / 2, y: q.h / 2 }, { grade: here.grade, mine: true, lock: PhuKhoa.of(q.id), pvp: phuRights().pvp, title: `${DONG_PHU[here.grade].name} của ngươi` });
        if (typeof PhuKhach !== 'undefined') PhuKhach.doors(q.id, true).forEach(d => move(d, {}));
    });
    const kept = { loc: state.location, at: now, list };
    if (far) phuFarCache = kept; else phuNearCache = kept;
    return list;
}

/* Điểm bấm trước cửa; scene.js gọi khi dựng các điểm của bản đồ */
function phuDoorSpots() {
    return phuNearDoors().map(d => ({
        id: 'phu', icon: '⛰️', bare: true, x: d.x, y: d.y + PHU_STEP, door: d,
        label: d.mine ? 'Vào động phủ' : `Động phủ của ${d.name}`,
        action: () => phuVia(d.loc || state.location, () => (d.mine ? PhuTrong.enterMine() : PhuKhach.knock(d.id)))
    })).concat(PhuKhoa.spots());
}

function dongPhuUnits(F, units, now) {
    if (OpenWorld.pocket) return;
    phuNearDoors().forEach(d => {
        if (!F.inView(d.x, d.y, 320)) return;
        const w = 210 + d.grade * 22, off = d.offline;
        units.push({ y: d.y, draw: g => {
            const art = typeof sceneryScaled === 'function' ? sceneryScaled('cave', d.grade > 1 ? 1 : 0, w, F.scaleNow || 1) : null;
            if (!art) return;
            const h = w * art.height / art.width, near = F.near?.spot?.door && F.near.spot.x === d.x && F.near.spot.y === d.y + PHU_STEP;
            sceneryShadow(g, d.x + 8, d.y, w * 1.25, w * 0.34, 0.5);
            if (off) g.globalAlpha = 0.72;
            g.drawImage(art, d.x - w / 2, d.y - h, w, h);
            g.globalAlpha = 1;
            if (!off) fieldBlot(g, d.x, d.y - h * 0.3, w * 0.24, h * 0.32, d.pvp ? '236,96,70' : linhMachOf(F.locId)?.rgb || '255,214,140', (near ? 0.62 : 0.4) + d.grade * 0.06 + 0.06 * Math.sin(now / 600));
            PhuKhoa.door(F, g, d, w, h, now);
            if (d.pvp) F.seal(g, d.x, d.y - h - 34, '戰');
            F.label(g, d.title, d.x, d.y - h - 12, d.mine ? '#f2d99a' : off ? '#b9b4a8' : '#a8d8c0', 13, true);
            if (!d.mine) F.label(g, off ? 'Chủ nhân vắng mặt' : d.lock === 1 ? 'Phong ấn đang khóa cửa' : PHU_WHO[d.who].door, d.x, d.y + 20, '#d8cfbb', 11);
            if (d.pvp) F.label(g, 'Bên trong cho phép tỷ thí', d.x, d.y + 38, '#ff9c84', 11);
        } });
    });
}

function dongPhuDrawMini(g, x, y, sx, sy) {
    if (sceneState.room) return;
    phuNearDoors().forEach(d => {
        const px = x + d.x * sx, py = y + d.y * sy, s = d.mine ? 5 : 3.6;
        g.fillStyle = d.mine ? '#f6d884' : d.offline ? '#8f8b80' : '#8fe0c0';
        g.strokeStyle = 'rgba(20,24,30,.9)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(px - s, py + s * 0.7); g.lineTo(px - s, py - s * 0.2); g.lineTo(px, py - s); g.lineTo(px + s, py - s * 0.2); g.lineTo(px + s, py + s * 0.7);
        g.closePath();
        g.fill();
        g.stroke();
    });
}
