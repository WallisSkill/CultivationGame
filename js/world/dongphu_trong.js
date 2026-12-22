/* ===========================================================
   GIAN TRONG ĐỘNG PHỦ — một cảnh riêng chồng lên bản đồ: state.location không đổi, chỉ sceneState.room có mặt
   thì cảnh, vật cản, điểm bấm đều lấy từ đây (scene.js và field.js hỏi sceneState.room).
   Tọa độ trong gian: x tính từ giữa phòng, y tính từ chân vách bắc xuống. Bậc càng cao thì gian càng rộng, đồ vẫn đứng yên chỗ cũ.
   room = { own, id, name, loc, grade, near, realm, nen, vach, items: [{ k, x, y, r }], ... } ; vào nhà người khác thì dữ liệu do dongphu_khach.js gửi tới.
   state.phuTrong = { [cõi]: { nen, vach, items } }; state.phuKho = { [món]: số đang cất }; state.phuO = { loc, x, y } đang ở trong nhà mình
=========================================================== */
const PHU_ROOM = [
    { w: 640, h: 420, r: 150, wall: 128 }, { w: 780, h: 500, r: 120, wall: 140 }, { w: 940, h: 600, r: 96, wall: 150 },
    { w: 1120, h: 700, r: 84, wall: 158 }, { w: 1320, h: 820, r: 76, wall: 166 }
];
const PHU_MAX_ITEMS = [14, 22, 32, 44, 60];
const PHU_STAGE = { minW: 1700, minH: 1420, padW: 520, padH: 760, doorW: 62, doorL: 84 };
const PHU_DEFAULT = [
    { nen: 'dat', vach: 'tho', items: [['chieu', 0, 200], ['bodoan', 0, 200], ['thuphap', 0, 0], ['dentreo', -120, 0], ['dentreo', 120, 0], ['den_da', 185, 120], ['chum', -205, 118], ['duong_xi', -248, 268]] },
    { nen: 'da', vach: 'mai', items: [['tham', 0, 250], ['bodoan', 0, 250], ['anthu', -205, 112], ['tranh', -78, 0], ['thuphap', 78, 0], ['dentreo', -170, 0], ['dentreo', 170, 0], ['binhhoa', 236, 96], ['den', -318, 232], ['den', 318, 232], ['truc', -300, 366], ['chum', 312, 356], ['duong_xi', 262, 396]] },
    { nen: 'go', vach: 'go', items: [['thamtron', 0, 310], ['bodoan', 0, 310], ['luhuong', 0, 150], ['man', 0, 0], ['anthu', -270, 126], ['giasach', -388, 178, 1], ['tranh', -186, 0], ['thuphap', 186, 0], ['dentreo', -268, 0], ['dentreo', 268, 0], ['binhphong', 278, 116], ['giakiem', 380, 262, 1], ['den', -168, 238], ['den', 168, 238], ['bonsai', -404, 330], ['truc', -392, 466], ['banco', 306, 420], ['duong_xi', 398, 500]] },
    { nen: 'ngoc', vach: 'ngoc', items: [['thamtron', 0, 360], ['bodoan', 0, 360], ['luhuong', 0, 190], ['man', 0, 0], ['tienhac', -128, 128], ['tienhac', 128, 128, 2], ['anthu', -330, 132], ['giasach', -482, 236, 1], ['tranh', -240, 0], ['thuphap', 240, 0], ['dentreo', -324, 0], ['dentreo', 324, 0], ['giuong', 366, 142], ['guong', 500, 236], ['den', -206, 292], ['den', 206, 292], ['ao_sen', -356, 512], ['giakiem', 474, 360, 1], ['banco', 338, 440], ['bonsai', 226, 600], ['truc', 480, 560], ['dan_lo', 338, 580], ['duong_xi', -200, 610]] },
    { nen: 'sao', vach: 'tinh', items: [['thamtron', 0, 420], ['bodoan', 0, 420], ['luhuong', 0, 232], ['man', 0, 0], ['tienhac', -150, 160], ['tienhac', 150, 160, 2], ['anthu', -380, 150], ['giasach', -560, 260, 1], ['giasach', -200, 76], ['tranh', -300, 0], ['thuphap', 300, 0], ['dentreo', -400, 0], ['dentreo', 400, 0], ['giuong', 440, 150], ['guong', 588, 260], ['den', -240, 340], ['den', 240, 340], ['ao_sen', -430, 600], ['dao_hoa', -580, 470], ['giakiem', 562, 420, 1], ['binhphong', 440, 330], ['banco', 420, 460], ['dan_lo', 400, 640], ['tinh_thach', 566, 560], ['bonsai', 236, 700], ['gia_son', -250, 706], ['truc', 566, 716], ['den_da', -150, 560], ['den_da', 150, 560]] }
];

function phuDefaultRoom(grade) {
    const d = PHU_DEFAULT[grade];
    return { nen: d.nen, vach: d.vach, items: d.items.map(([k, x, y, r = 0]) => ({ k, x, y, r })) };
}

const phuKho = () => (state.phuKho = state.phuKho || {});

/* Bố cục gian trong ở Giới của nơi này; lần đầu thì dọn sẵn một gian đẹp theo bậc */
function phuRoomOf(locId = state.location, make = true) {
    const world = dongPhuWorld(locId), all = (state.phuTrong = state.phuTrong || {});
    if (!all[world] && make) all[world] = phuDefaultRoom(dongPhuAt(locId)?.grade || 0);
    return all[world] || null;
}

/* Lên bậc: nền, vách mới dùng được ngay, tặng vài món hợp với gian rộng hơn (để trong kho, tự bày) */
function phuGradeGift(grade) {
    const have = new Set((PHU_DEFAULT[grade - 1]?.items || []).map(i => i[0])), kho = phuKho();
    const got = [...new Set(PHU_DEFAULT[grade].items.map(i => i[0]))].filter(k => !have.has(k));
    got.forEach(k => { kho[k] = (kho[k] || 0) + 1; });
    /* Còn để nền vách sẵn của bậc cũ thì thay luôn theo bậc mới; tự chọn rồi thì giữ */
    const room = phuRoomOf(state.location), old = PHU_DEFAULT[grade - 1];
    if (room.nen === old.nen) room.nen = PHU_DEFAULT[grade].nen;
    if (room.vach === old.vach) room.vach = PHU_DEFAULT[grade].vach;
    if (got.length) log(`🏺 Đồ mừng động phủ mới, cất trong kho: ${got.map(k => PHU_DO[k].name).join(', ')}.`);
}

/* Gian hẹp lại (dời đi, tụt bậc): món nào không còn chỗ thì cất vào kho */
function phuRoomFit(locId) {
    const room = phuRoomOf(locId, false), grade = dongPhuAt(locId)?.grade || 0;
    if (!room) return;
    const kept = [], probe = { grade, items: kept };
    room.items.forEach(item => {
        if (kept.length < PHU_MAX_ITEMS[grade] && !phuItemBad(probe, item)) kept.push(item);
        else phuKho()[item.k] = (phuKho()[item.k] || 0) + 1;
    });
    room.items = kept;
}

/* ---------- hình học ---------- */
/* Trong nền phòng bo góc, lùi vào pad */
function phuInFloor(grade, x, y, pad = 0) {
    const R = PHU_ROOM[grade], hw = R.w / 2 - pad, dx = Math.abs(x), r = Math.max(8, R.r - pad);
    if (dx > hw || y < pad || y > R.h - pad) return false;
    const ex = dx - (hw - r), ey = y < pad + r ? pad + r - y : y > R.h - pad - r ? y - (R.h - pad - r) : 0;
    return ex <= 0 || ey <= 0 || Math.hypot(ex, ey) <= r;
}

/* Vì sao món này không đặt được ở đó; '' là được */
function phuItemBad(room, item) {
    const e = PHU_DO[item.k], R = PHU_ROOM[room.grade], b = phuItemBox(item);
    if (e.wall) {
        if (Math.abs(item.x) + b.w / 2 > R.w / 2 - R.r * 0.72) return 'Vách chỗ này cong, không treo được';
        return room.items.some(o => o !== item && PHU_DO[o.k].wall && Math.abs(o.x - item.x) < (phuItemBox(o).w + b.w) / 2 - 4 && !(PHU_DO[o.k].wall < 10) !== !(e.wall >= 10)) ? 'Chồng lên món đang treo' : '';
    }
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    if (corners.some(([sx, sy]) => !phuInFloor(room.grade, item.x + sx * b.w / 2, item.y + sy * b.d / 2, e.flat ? 4 : 8))) return 'Ra khỏi nền rồi';
    if (e.flat) return '';
    if (Math.abs(item.x) < PHU_STAGE.doorW + b.w / 2 && item.y + b.d / 2 > R.h - 96) return 'Chắn mất lối ra';
    const hit = room.items.find(o => {
        const q = PHU_DO[o.k];
        if (o === item || q.flat || q.wall) return false;
        const c = phuItemBox(o);
        return Math.abs(o.x - item.x) < (c.w + b.w) / 2 - 3 && Math.abs(o.y - item.y) < (c.d + b.d) / 2 - 3;
    });
    return hit ? `Chồng lên ${PHU_DO[hit.k].name.toLowerCase()}` : '';
}

/* ---------- gian trong ---------- */
const PhuTrong = {
    booted: false,
    texReady: false,

    guest() { const r = sceneState.room; return r && !r.own ? r : null; },

    /* Dựng khung cho một gian: kích thước sân khấu và gốc tọa độ */
    frame(room) {
        const R = PHU_ROOM[room.grade], S = PHU_STAGE;
        room.W = Math.max(S.minW, R.w + S.padW);
        room.H = Math.max(S.minH, R.h + S.padH);
        room.cx = room.W / 2;
        room.fy = Math.round((room.H - R.h) / 2);
        room.R = R;
        return room;
    },

    mine() {
        const here = dongPhuAt(), set = phuRoomOf(), right = phuRights();
        return this.frame({ own: true, id: state.profileId, name: state.name, loc: state.location, grade: here.grade, kind: here.kind, near: dongPhuNear(), realm: state.realmIndex || 0, nen: set.nen, vach: set.vach, items: set.items, pvp: right.pvp, pvpAt: PhuKhach.pvpFrom || 0 });
    },

    place(x, y) {
        const r = sceneState.room;
        sceneState.x = r.cx + x;
        sceneState.y = r.fy + y;
        sceneState.tx = sceneState.ty = null;
    },

    rel() { const r = sceneState.room; return { x: Math.round(sceneState.x - r.cx), y: Math.round(sceneState.y - r.fy) }; },

    /* Dựng lại cảnh rồi báo cho cánh đồng biết đã đổi nơi */
    swap(text) {
        sceneState.locId = null;
        zoneState.locId = null;
        zoneState.bossKey = null;
        const at = { x: sceneState.x, y: sceneState.y };
        enterScene();
        Object.assign(sceneState, at);
        if (typeof ActionField !== 'undefined' && ActionField.running) { ActionField.arrive = null; ActionField.enter(state.location); }
        if (text && typeof fieldTeleportFx === 'function') fieldTeleportFx(text);
        this.bar(true);
        renderAll();
    },

    canMove() {
        if (window._battleActive || trialActive() || state.dead || OpenWorld.pocket) return false;
        if (state.activity) { showToast(`Đang bận: ${state.activity.label}.`, 'warn'); return false; }
        if (typeof FieldEvents !== 'undefined' && FieldEvents.active) { showToast('Đang có việc dở ở ngoài này, xong đã rồi vào.', 'warn'); return false; }
        return true;
    },

    enterMine(sit = false) {
        if (sceneState.room?.own || !dongPhuAt() || !this.canMove()) return;
        if (state.autoTrain) standUp();
        this.open(this.mine());
        if (sit) toggleMeditate();
        if (typeof PhuKhach !== 'undefined') PhuKhach.hostMoved();
    },

    /* Mở một gian (của mình hoặc dữ liệu chủ nhà gửi) và đứng ở lối vào */
    open(room) {
        sceneState.room = room;
        this.place(0, room.R.h - 46);
        const name = room.own ? `${DONG_PHU[room.grade].name}` : `Động phủ của ${room.name}`;
        this.swap(name);
        if (room.own) log(`⛰️ Ngươi về ${name}. Ngồi chỗ nào trong này cũng bế quan được.`);
    },

    /* Bước ra: đứng ngay trước cửa động. where: { x, y } khi chủ nhà không còn cửa */
    leave(why = '') {
        const room = sceneState.room;
        if (!room) return;
        if (typeof PhuBay !== 'undefined') PhuBay.stop();
        if (state.autoTrain) standUp();
        sceneState.room = null;
        state.phuO = null;
        state.phuKhach = false;
        sceneState.locId = null;
        enterScene();
        const door = room.own ? dongPhuDoor(room.loc) : room.door || PhuKhach.doors(state.location).find(d => d.id === room.id);
        const at = door ? { x: door.x, y: door.y + PHU_STEP + 34 } : { ...sceneEntry() };
        sceneState.x = at.x;
        sceneState.y = at.y;
        this.swap(currentLocation().name);
        if (!room.own) PhuKhach.left(room.id);
        else if (typeof PhuKhach !== 'undefined') PhuKhach.hostMoved();
        if (why) { log(`⛰️ ${why}`); showToast(why, 'warn'); }
    },

    /* scene.js gọi đầu enterScene: true là đã dựng xong gian trong */
    scene(loc) {
        let room = sceneState.room;
        if (room && room.loc !== loc.id) {
            /* Đi nơi khác bằng dịch chuyển, bản đồ: rời gian luôn, không cần bước ra cửa */
            sceneState.room = room = null;
            state.phuO = null;
            state.phuKhach = false;
            if (typeof PhuBay !== 'undefined') PhuBay.stop();
            if (typeof PhuKhach !== 'undefined') PhuKhach.away();
            this.bar(true);
        }
        let start = null;
        if (!this.booted) {
            this.booted = true;
            /* Vào lại game: đang ngồi hoặc đang ở trong nhà mình thì vẫn ở đó */
            if (!room && dongPhuAt(loc.id) && !trialActive() && (linhMachSeated() || state.phuO?.loc === loc.id)) {
                room = sceneState.room = this.mine();
                start = state.phuO?.loc === loc.id ? state.phuO : { x: 0, y: Math.round(room.R.h * 0.5) + 6 };
            } else state.phuO = null;
        }
        if (!room) return false;
        sceneApplySize(loc);
        Object.assign(sceneState, { locId: loc.id, terrain: null, vein: null, tx: null, ty: null });
        if (start) {
            this.place(start.x, start.y);
            this.unstick();
        }
        this.build();
        sceneState.spots = this.spots();
        return true;
    },

    size() { const r = sceneState.room; return [r.W, r.H]; },

    /* Người đứng cùng trong gian: đệ tử, người đi theo của Ẩn Tu và Khai Tông */
    folk() {
        const room = sceneState.room;
        if (!room?.own) return [];
        const list = typeof wayIs !== 'function' ? [] : wayIs('an') ? wayFreeHelpers() : wayIs('khai') && room.kind === 'sect' ? ['khai_nguu', 'khai_tan'].filter(k => NPCS[k] && WAY_GUESTS?.[k]) : [];
        return list.slice(0, 3);
    },

    spots() {
        const room = sceneState.room, R = room.R, at = (x, y) => ({ x: room.cx + x, y: room.fy + y });
        const out = [{ id: 'exit', icon: '🚪', label: 'Ra ngoài', bare: true, ...at(0, R.h + 40), action: () => this.leave() }];
        if (room.own) out.push(PhuKhoa.roomSpot(room));
        const free = [[-0.34, 0.62], [0.34, 0.62], [-0.2, 0.84], [0.2, 0.84], [-0.3, 0.36], [0.3, 0.36]].map(([kx, ky]) => ({ x: R.w * kx, y: R.h * ky })).filter(p => !this.solidAt(room, p.x, p.y, 20));
        this.folk().forEach((key, i) => { const p = free[i]; if (p) out.push({ npc: key, label: NPCS[key].name, action: () => openNpcTalk(key), mark: false, ...at(p.x, p.y - SCENE_NPC_FOOT) }); });
        return out;
    },

    solidAt(room, x, y, pad) {
        const R = room.R, S = PHU_STAGE;
        if (Math.abs(x) < S.doorW - pad * 0.6 && y > R.h - 40) return y > R.h + S.doorL;
        if (!phuInFloor(room.grade, x, y, pad + 4)) return true;
        return room.items.some(o => {
            const e = PHU_DO[o.k];
            if (e.flat || e.wall) return false;
            const b = phuItemBox(o);
            return e.pond ? Math.hypot((x - o.x) / (b.w / 2 + pad), (y - o.y) / (b.d / 2 + pad * 0.7)) < 1 : Math.abs(x - o.x) < b.w / 2 + pad * 0.7 && Math.abs(y - o.y) < b.d / 2 + pad * 0.5;
        });
    },

    solid(x, y, pad) { const r = sceneState.room; return this.solidAt(r, x - r.cx, y - r.fy, pad); },

    /* Đồ vừa đặt trùng chỗ đang đứng thì nhích ra chỗ trống gần nhất */
    unstick() {
        const room = sceneState.room, p = this.rel();
        if (!this.solidAt(room, p.x, p.y, 10)) return;
        for (let d = 14; d < 700; d += 14) for (let i = 0; i < 16; i++) {
            const x = p.x + Math.cos(i / 16 * 6.283) * d, y = p.y + Math.sin(i / 16 * 6.283) * d;
            if (phuInFloor(room.grade, x, y, 20) && !this.solidAt(room, x, y, 12)) { this.place(Math.round(x), Math.round(y)); return; }
        }
    },

    /* Đồ vật thành cảnh vật của field.js: vật đứng xếp lớp cùng người, vật trải nền nướng vào ô đất */
    build(quiet = false) {
        const room = sceneState.room, solids = [], flats = [], live = room.items.filter(i => i !== PhuBay.held);
        live.forEach(o => {
            const e = PHU_DO[o.k], x = room.cx + o.x, y = room.fy + o.y, b = phuItemBox(o);
            if (e.pond) { flats.push({ t: 'pond', x, y, rx: b.w / 2 - 26, ry: b.d / 2 - 22, s: 3.1 }); return; }
            if (e.flat) return;
            const a = phuItemArt(o);
            solids.push({ x, y: e.wall ? room.fy + 3 : y, r: 0, k: 0, kind: a.kind, w: a.w, v: 0, flip: a.flip, f: '', foot: e.wall ? -e.wall : b.d / 2, layout: true, item: o });
        });
        const air = { ...SCENERY_BASE.air, bits: 'mote', colors: [room.vach === 'tinh' ? '#cfd0ff' : '#ffe2a0', '#fff6d8'], n: 10 + room.grade * 6, cloud: null, mist: room.grade > 2 ? '214,232,236' : null, sunA: 0, shade: '14,10,16', shadeA: 0.42 };
        solids.layout = { solids, flats, roads: [], biome: { ...SCENERY_BASE, air }, wild: true, room: true, items: live, paint: (G, g, X, Y, S) => this.paint(G, g, X, Y, S), paintMini: g => this.paintMini(g) };
        sceneState.decor = solids;
        sceneState.decorGrid = new Map();
        const F = typeof ActionField !== 'undefined' ? ActionField : null;
        if (F) F.minimapBg = null;
        if (quiet && SceneryGround.layout) SceneryGround.layout = solids.layout;
        else SceneryGround.reset();
    },

    /* Bày xong một món: dựng lại cảnh; chỉ vẽ lại nền khi món trải nền, ao hoặc nền vách đổi */
    refresh(ground = true) {
        this.build(!ground);
        this.unstick();
        sceneState.spots = this.spots();
        const F = ActionField;
        if (F.running && F.player && Math.hypot(F.player.x - sceneState.x, F.player.y - sceneState.y) > 1) F.syncFromScene();
    },

    regrade() {
        const room = sceneState.room, at = this.rel();
        Object.assign(room, this.mine());
        this.place(at.x, Math.min(at.y, room.R.h - 46));
        this.swap(DONG_PHU[room.grade].name);
        PhuKhach.push();
    },

    /* Mỗi nhịp của cánh đồng khi đang ở trong */
    step(F, now) {
        const room = sceneState.room, p = this.rel();
        if (p.y > room.R.h + 62) { this.leave(); return; }
        if (F.player.flying) F.land();
        if (!PhuBay.on) this.lookAt(F, room);
        if (room.own && (F.stepCount % 30 === 0)) state.phuO = { loc: room.loc, x: p.x, y: Math.min(p.y, room.R.h - 30) };
        if (F.stepCount % 15 === 0) {
            this.bar();
            if (!this.texReady && this.textures().every(n => MapArt.settled(n))) { this.texReady = true; SceneryGround.reset(); }
        }
        void now;
    },

    /* Máy quay ôm trọn gian khi vừa màn hình, không thì theo người nhưng không trôi ra khỏi vách. Chừa phần HUD che ở trên và dưới */
    lookAt(F, room) {
        const R = room.R, vw = F.viewWorldW, vh = F.viewWorldH, s = F.scale || 1;
        if (!vw) return;
        const fit = (at, lo, hi, view) => (hi - lo <= view ? (lo + hi) / 2 : Math.max(lo + view / 2, Math.min(hi - view / 2, at)));
        room.look = { x: fit(sceneState.x, room.cx - R.w / 2 - 60, room.cx + R.w / 2 + 60, vw), y: 40 + fit(sceneState.y - 40, room.fy - R.wall - 40 - 80 / s, room.fy + R.h + 100 + F.hudCover() / s, vh), vx: 0, vy: 0, facing: 0 };
    },

    textures() { return ['cliffgrey', 'dirt', 'flag', 'ice', 'water', 'grass', ...MapArt.names('shrub'), ...MapArt.names('crag')]; },

    /* ---------- thanh nút khi ở trong ---------- */
    bar(force = false) {
        const room = sceneState.room;
        let el = document.getElementById('phuBar');
        if (!room) { el?.remove(); document.body.classList.remove('phu-in'); return; }
        const left = Math.max(0, Math.ceil(((room.pvpAt || 0) - Date.now()) / 1000)), n = room.own ? PhuKhach.guests.size : 0;
        const key = [room.own, room.id, state.autoTrain, room.pvp, left, n, PhuBay.on, room.own ? PhuKhoa.of(room.loc) : ''].join('|');
        if (!force && el?.dataset.key === key) return;
        if (!el) { el = document.createElement('div'); el.id = 'phuBar'; document.body.appendChild(el); }
        document.body.classList.add('phu-in');
        el.dataset.key = key;
        const btn = (fn, text, cls = '') => `<button type="button" class="ui-btn ${cls}" onclick="${fn}">${text}</button>`;
        const pvp = room.pvp ? `<div class="phu-pvp" role="status"><b>Tỷ thí đang mở</b><span>${left ? `Bắt đầu sau ${left} giây${room.own ? '' : ', không muốn thì ra ngay'}` : 'Ai trong này cũng thách đấu được'}</span></div>` : '';
        el.innerHTML = `${pvp}<div class="phu-acts" role="toolbar" aria-label="Động phủ">${btn('toggleMeditate()', state.autoTrain ? 'Đứng dậy' : 'Bế quan', state.autoTrain ? '' : 'pri')}
            ${room.own ? btn('PhuBay.start()', 'Bày trí') + btn('openPhuKhach()', `Khách${n ? ` (${n})` : ''}`) + btn('PhuKhoa.toggle()', PhuKhoa.verb(room.loc)) : ''}${btn('PhuTrong.leave()', 'Ra ngoài')}</div>`;
    },

    /* ---------- vẽ ---------- */
    /* Viền nền: các điểm đi vòng theo chiều kim đồng hồ từ góc trái trên, kèm hướng ra ngoài; hang thô thì gồ ghề */
    outline(room) {
        const key = `${room.grade}|${room.vach}`;
        if (this.outKey === key) return this.out;
        const R = room.R, pts = [], hw = R.w / 2, rough = room.vach === 'tho' ? 7 : 0;
        [[-hw + R.r, R.r, Math.PI], [hw - R.r, R.r, Math.PI * 1.5], [hw - R.r, R.h - R.r, 0], [-hw + R.r, R.h - R.r, Math.PI / 2]].forEach(([x, y, a0], q) => {
            for (let i = 0; i <= 14; i++) { const a = a0 + i / 14 * Math.PI / 2; pts.push([x + Math.cos(a) * R.r, y + Math.sin(a) * R.r, Math.cos(a), Math.sin(a)]); }
            const last = pts[pts.length - 1], next = [[hw - R.r, 0], [hw, R.h - R.r], [-hw + R.r, R.h], [-hw, R.r]][q], n = 9;
            for (let i = 1; i < n; i++) pts.push([last[0] + (next[0] - last[0]) * i / n, last[1] + (next[1] - last[1]) * i / n, last[2], last[3]]);
        });
        if (rough) pts.forEach((p, i) => { const k = rough * (Math.sin(i * 1.3) * 0.6 + Math.sin(i * 0.47 + 2) * 0.7); p[0] += p[2] * k; p[1] += p[3] * Math.min(k, p[3] < 0 ? 5 : 99); });
        this.outKey = key;
        return (this.out = pts);
    },

    paint(G, g, X, Y, S) {
        const room = sceneState.room;
        if (!room) return;
        const V = PHU_VACH[room.vach], N = PHU_NEN[room.nen], R = room.R, pts = this.outline(room), seed = hashText(room.vach + room.grade) % 9973;
        const tile = (name, world, ramp, back) => (MapArt.get(name) ? MapArt.graded(g, name, world, ramp) : null) || back;
        g.lineJoin = g.lineCap = 'round';
        /* Lòng núi quanh gian */
        g.fillStyle = tile('cliffgrey', 420, V.ramp, V.ramp[1]); g.fillRect(X, Y, S, S);
        g.fillStyle = 'rgba(9,7,14,.62)'; g.fillRect(X, Y, S, S);
        g.save(); g.translate(room.cx, room.fy);
        const trace = (list, dy = 0) => list.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + dy) : g.moveTo(p[0], p[1] + dy)));
        const whole = () => { g.beginPath(); trace(pts); g.closePath(); };
        /* Mép đá quanh nền: sáng dần vào trong */
        for (const [w, a] of [[150, 0.16], [104, 0.22], [64, 0.3]]) { whole(); g.strokeStyle = `rgba(${V.ramp[1].slice(1).match(/../g).map(h => parseInt(h, 16)).join()},${a})`; g.lineWidth = w; g.stroke(); }
        whole(); g.strokeStyle = tile('cliffgrey', 300, V.ramp, V.ramp[1]); g.lineWidth = 46; g.stroke(); g.strokeStyle = 'rgba(255,244,214,.16)'; g.lineWidth = 34; g.stroke(); g.strokeStyle = SCENERY_INK; g.lineWidth = 9; g.stroke();
        this.paintWall(g, room, V, pts, trace, tile, seed);
        /* Nền */
        g.save(); whole(); g.clip();
        g.fillStyle = N.tile ? tile(N.tile, N.world, N.ramp, N.ramp[1]) : N.line || '#6b4426'; g.fillRect(-R.w / 2 - 20, -20, R.w + 40, R.h + 40);
        if (N.plank) this.paintPlanks(g, N, R, X - room.cx, Y - room.fy, S);
        if (N.slab) this.paintSlabs(g, N, R, X - room.cx, Y - room.fy, S);
        const r = sceneryRand(seed + 11);
        if (N.star) for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * R.w, y = r() * R.h, q = 0.5 + r() * 1.7; g.globalAlpha = 0.3 + r() * 0.7; g.fillStyle = ['#fff', '#cfc4ff', '#9fe8ff'][i % 3]; g.beginPath(); g.arc(x, y, q, 0, SCENERY_TAU); g.fill(); } g.globalAlpha = 1;
        for (let i = 0; i < 14; i++) sceneryShadow(g, (r() - 0.5) * R.w, r() * R.h, 240 + r() * 260, 120 + r() * 130, 0.18, i % 2 ? '255,236,196' : '22,14,22');
        this.paintArray(g, room, R);
        const foot = g.createLinearGradient(0, 0, 0, 74); foot.addColorStop(0, 'rgba(10,6,14,.66)'); foot.addColorStop(1, 'rgba(10,6,14,0)'); g.fillStyle = foot; g.fillRect(-R.w / 2, -8, R.w, 84);
        for (const [w, a] of [[70, 0.16], [40, 0.2], [18, 0.26]]) { whole(); g.strokeStyle = `rgba(10,6,14,${a})`; g.lineWidth = w; g.stroke(); }
        g.restore();
        whole(); g.strokeStyle = SCENERY_INK; g.lineWidth = 3; g.stroke();
        this.paintDoor(g, room, R, N, tile);
        g.restore();
        /* Đồ trải nền: thảm trước, bồ đoàn sau */
        sceneState.decor.layout.flats.forEach(f => { if (f.x + f.rx + 90 > X && f.x - f.rx - 90 < X + S && f.y + f.ry + 90 > Y && f.y - f.ry - 90 < Y + S) G.pond(g, f, SCENERY_BASE, sceneryRand(f.s * 997)); });
        sceneState.decor.layout.items.filter(o => PHU_DO[o.k].flat).sort((a, b) => phuItemBox(b).w - phuItemBox(a).w).forEach(o => this.paintFlat(g, room, o, G.res));
    },

    paintFlat(g, room, o, res) {
        const a = phuItemArt(o), b = phuItemBox(o), im = sceneryScaled(a.kind, 0, a.w, res, a.flip), h = a.w * im.height / im.width, x = room.cx + o.x, y = room.fy + o.y;
        sceneryShadow(g, x, y + 4, a.w * 1.12, h * 1.1, 0.3);
        g.drawImage(im, x - a.w / 2, y + b.d / 2 - h + 2, a.w, h);
    },

    paintWall(g, room, V, pts, trace, tile, seed) {
        const R = room.R, H = R.wall, up = pts.filter(p => p[3] < 0.02), left = up.filter(p => p[0] <= 0).sort((a, b) => b[1] - a[1] || a[0] - b[0]), right = up.filter(p => p[0] > 0).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        const line = [...left, ...right], face = () => { g.beginPath(); trace(line, 2); [...line].reverse().forEach(p => g.lineTo(p[0], p[1] - H)); g.closePath(); };
        g.save(); face(); g.fillStyle = tile('cliffgrey', 340, V.ramp, V.ramp[1]); g.fill(); g.clip();
        const flat = R.w / 2 - R.r, r = sceneryRand(seed), top = -H, x0 = -R.w / 2;
        const lift = x => (Math.abs(x) <= flat ? 0 : R.r - Math.sqrt(Math.max(0, R.r * R.r - (Math.abs(x) - flat) ** 2)));
        if (V.wood) for (let x = x0, i = 0; x < R.w / 2; x += 24, i++) { const y = lift(x + 12); g.fillStyle = V.wood[Math.floor(r() * 3)]; g.fillRect(x, y + top, 24.5, H + 4); g.strokeStyle = 'rgba(28,14,8,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + top); g.lineTo(x, y + 4); g.stroke(); phuGrain(g, r, x, y + top, 24, H, 5); }
        else if (V.carve) for (let k = 0; k < 4; k++) {
            /* Đá xếp hàng, mạch so le */
            const y = top + k * H / 4; g.strokeStyle = 'rgba(14,10,18,.55)'; g.lineWidth = 2; g.beginPath(); for (let x = x0; x <= R.w / 2; x += 10) { const yy = y + lift(x); x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
            for (let x = x0 + (k % 2) * 46; x < R.w / 2; x += 92) { const yy = y + lift(x); g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + H / 4); g.stroke(); g.strokeStyle = 'rgba(255,250,230,.14)'; g.beginPath(); g.moveTo(x + 3, yy + 3); g.lineTo(x + 86, yy + 3); g.stroke(); g.strokeStyle = 'rgba(14,10,18,.55)'; }
        }
        if (V.jade) { g.fillStyle = 'rgba(150,230,196,.12)'; g.fillRect(x0, top, R.w, H + R.r); }
        if (V.star) { for (let i = 0; i < 190; i++) { g.globalAlpha = 0.35 + r() * 0.65; g.fillStyle = ['#fff', '#cfc4ff', '#9fe8ff'][i % 3]; g.beginPath(); const x = (r() - 0.5) * R.w; g.arc(x, top + r() * H + lift(x), 0.6 + r() * 1.5, 0, SCENERY_TAU); g.fill(); } g.globalAlpha = 1; }
        /* Dải vân mây chạm nổi */
        if (V.carve) for (let x = -flat + 30; x <= flat - 30; x += 74) { phuCloud(g, x + 2, -H * 0.5 + 2, 13, 'rgba(12,8,16,.6)', 3); phuCloud(g, x, -H * 0.5, 13, V.carve, 2.2); }
        if (V.wood) for (let x = -flat + 60; x <= flat - 60; x += 150) { g.strokeStyle = '#2c160c'; g.lineWidth = 5; g.strokeRect(x - 50, -H * 0.78, 100, H * 0.6); g.strokeStyle = '#c99a4c'; g.lineWidth = 1.8; g.strokeRect(x - 50, -H * 0.78, 100, H * 0.6); phuFret(g, x - 42, -H * 0.72, 84, 10, 'rgba(214,166,86,.75)', 1.6); }
        const sh = g.createLinearGradient(0, top, 0, 0); sh.addColorStop(0, 'rgba(8,5,14,.62)'); sh.addColorStop(0.45, 'rgba(8,5,14,.1)'); sh.addColorStop(1, 'rgba(8,5,14,.34)'); g.fillStyle = sh; g.fillRect(x0, top, R.w, H + 6);
        for (const s of [-1, 1]) { const d = g.createLinearGradient(s * R.w / 2, 0, s * (flat - 30), 0); d.addColorStop(0, 'rgba(8,5,14,.8)'); d.addColorStop(1, 'rgba(8,5,14,0)'); g.fillStyle = d; g.fillRect(s > 0 ? flat - 30 : -R.w / 2 - 10, top - 10, R.r + 50, H + R.r + 30); }
        g.restore(); face(); g.strokeStyle = SCENERY_INK; g.lineWidth = 3.4; g.stroke();
        /* Cột và xà: từ bậc hai trở lên */
        if (room.vach !== 'tho') {
            const wood = V.wood || room.vach === 'mai' ? PHU_WOOD.red : V.jade ? ['#2d5c50', '#5fa08a', '#bfe6d0'] : ['#2b2858', '#58549a', '#b9b4ee'], n = Math.max(2, Math.round(flat * 2 / 230));
            phuRect(g, -flat - 14, top - 8, flat * 2 + 28, 15, phuFill(g, 0, top - 8, 0, top + 7, wood[2], wood[1], wood[0]), 2.4); phuFret(g, -flat, top - 5, flat * 2, 8, 'rgba(246,216,140,.85)', 1.5);
            for (let i = 0; i <= n; i++) { const x = -flat + i * flat * 2 / n; phuRect(g, x - 9, top + 6, 18, H - 8, phuFill(g, x - 9, 0, x + 9, 0, wood[1], wood[2], wood[0]), 2.4); phuRect(g, x - 13, -10, 26, 14, phuFill(g, 0, -10, 0, 4, '#b8ae98', '#6d6658'), 2.2); phuRect(g, x - 12, top + 6, 24, 9, '#cf9f45', 1.8); }
        } else for (let i = 0; i < 9; i++) { const x = (i - 4) / 4 * flat * 1.2 + (r() - 0.5) * 40, h = 16 + r() * 30; phuPoly(g, [[x - 11, top - 4 + lift(x)], [x + 12, top - 4 + lift(x)], [x + 2, top + h + lift(x)]], V.ramp[1], 2.2); }
    },

    paintPlanks(g, N, R, X, Y, S) {
        const H = 27; for (let j = Math.floor(Math.max(0, Y) / H); j * H < Math.min(R.h, Y + S); j++) {
            const r = sceneryRand(j * 71 + 5); let x = -R.w / 2 - r() * 160;
            while (x < R.w / 2) { const w = 130 + r() * 130, y = j * H, c = N.plank[Math.floor(r() * 3)]; g.fillStyle = c; g.fillRect(x, y, w, H); g.fillStyle = 'rgba(255,226,170,.14)'; g.fillRect(x, y + 1, w, 2.4); phuGrain(g, r, x, y, w, H, 5); g.strokeStyle = 'rgba(26,12,6,.72)'; g.lineWidth = 1.7; g.strokeRect(x, y, w, H); g.fillStyle = 'rgba(26,12,6,.7)'; for (const q of [7, w - 7]) { g.beginPath(); g.arc(x + q, y + H / 2, 1.4, 0, SCENERY_TAU); g.fill(); } x += w; }
        }
    },

    paintSlabs(g, N, R, X, Y, S) {
        const W = 92, H = 56; for (let j = Math.floor(Math.max(0, Y) / H); j * H < Math.min(R.h, Y + S); j++) for (let i = Math.floor((X + R.w / 2) / W) - 1; (i - 0.5) * W < X + S + R.w / 2 && i * W < R.w + W; i++) {
            const r = sceneryRand(i * 131 + j * 977 + 4000), x = -R.w / 2 + i * W - (j % 2) * W / 2, y = j * H; g.fillStyle = N.slab[Math.floor(r() * 3)]; g.fillRect(x + 1.4, y + 1.4, W - 2.8, H - 2.8); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 2, y + 2, W - 4, 2); g.fillStyle = 'rgba(40,84,72,.2)'; g.fillRect(x + 2, y + H - 5, W - 4, 3);
            g.strokeStyle = 'rgba(96,150,130,.4)'; g.lineWidth = 1.3; for (let k = 0; k < 2; k++) { const a = x + 8 + r() * 60, b = y + 8 + r() * 30; g.beginPath(); g.moveTo(a, b); g.bezierCurveTo(a + 14, b + r() * 14, a + 22, b - r() * 10, a + 34, b + r() * 16); g.stroke(); }
        }
    },

    /* Tụ linh trận khắc dưới nền từ bậc Linh Phủ */
    paintArray(g, room, R) {
        if (room.grade < 2) return;
        const c = linhMachOf(room.loc)?.rgb || '150,214,170', k = R.w / 940;
        g.save(); g.translate(0, R.h * 0.515); g.scale(k, k * 0.6);
        for (const [col, w] of [['rgba(10,8,16,.45)', 6], [`rgba(${c},.62)`, 2.6]]) {
            g.strokeStyle = col; g.lineWidth = w; for (const q of [262, 240, 150]) { g.beginPath(); g.arc(0, 0, q, 0, SCENERY_TAU); g.stroke(); }
            for (let i = 0; i < 8; i++) { const a = i * SCENERY_TAU / 8 + 0.39; g.beginPath(); g.moveTo(Math.cos(a) * 240, Math.sin(a) * 240); g.lineTo(Math.cos(a + 2.356) * 240, Math.sin(a + 2.356) * 240); g.stroke(); for (let q = 0; q < 3; q++) { const m = 196 + q * 13; g.beginPath(); if ((i >> q) & 1) { g.arc(0, 0, m, a - 0.13, a + 0.13); } else { g.arc(0, 0, m, a - 0.13, a - 0.03); g.moveTo(Math.cos(a + 0.03) * m, Math.sin(a + 0.03) * m); g.arc(0, 0, m, a + 0.03, a + 0.13); } g.stroke(); } }
        }
        g.restore();
    },

    paintDoor(g, room, R, N, tile) {
        const w = PHU_STAGE.doorW, L = PHU_STAGE.doorL + 30, y = R.h;
        const shape = () => { g.beginPath(); g.moveTo(-w, y - 8); g.lineTo(-w - 8, y + L); g.lineTo(w + 8, y + L); g.lineTo(w, y - 8); g.closePath(); };
        shape(); g.fillStyle = tile('dirt', 620, ['#5a4a36', '#94805e', '#cdb98c'], '#94805e'); g.fill(); g.save(); g.clip();
        const d = g.createLinearGradient(0, y - 10, 0, y + L); d.addColorStop(0, 'rgba(30,20,14,.5)'); d.addColorStop(0.5, 'rgba(255,236,180,.25)'); d.addColorStop(1, 'rgba(255,246,214,.95)'); g.fillStyle = d; g.fillRect(-w - 20, y - 12, w * 2 + 40, L + 20);
        for (let i = 0; i < 4; i++) phuRect(g, -w - 10, y + 4 + i * 22, w * 2 + 20, 15, phuFill(g, 0, y + 4 + i * 22, 0, y + 19 + i * 22, 'rgba(224,214,188,.85)', 'rgba(134,122,98,.8)'), 1.6);
        g.restore();
        for (const s of [-1, 1]) { const r = sceneryRand(s * 9 + 40); for (let i = 0; i < 6; i++) { const x = s * (w + 14 + r() * 12), yy = y - 6 + i * 21; phuPoly(g, [[x - 17, yy + 9], [x - 14, yy - 11], [x + 3, yy - 17], [x + 17, yy - 7], [x + 15, yy + 11]], phuFill(g, x - 16, yy - 14, x + 16, yy + 10, PHU_VACH[room.vach].ramp[2], PHU_VACH[room.vach].ramp[1], PHU_VACH[room.vach].ramp[0]), 2.2); } }
        void N;
    },

    paintMini(g) {
        const room = sceneState.room;
        if (!room) return;
        const R = room.R, V = PHU_VACH[room.vach], N = PHU_NEN[room.nen];
        g.fillStyle = V.ramp[0]; g.fillRect(0, 0, room.W, room.H);
        g.save(); g.translate(room.cx, room.fy);
        g.beginPath(); this.outline(room).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = (N.ramp || N.plank || N.slab)[1]; g.fill(); g.strokeStyle = V.ramp[2]; g.lineWidth = 26; g.stroke();
        g.fillStyle = '#e9d9a4'; g.fillRect(-PHU_STAGE.doorW, R.h, PHU_STAGE.doorW * 2, 70);
        room.items.forEach(o => { const b = phuItemBox(o), e = PHU_DO[o.k]; g.fillStyle = e.pond ? '#3f8f94' : e.flat ? 'rgba(150,60,46,.75)' : e.nhom === 'cay' ? '#5f8a44' : '#4e3420'; if (!e.wall) g.fillRect(o.x - b.w / 2, o.y - b.d / 2, b.w, b.d); });
        g.restore();
    },

    /* Dưới chân: tụ linh trận sáng lên khi có người đang ngồi */
    ground(F, g, now) {
        const room = sceneState.room, busy = state.autoTrain || PhuKhach.peers().some(p => p.sit);
        if (!busy) return;
        const c = linhMachOf(room.loc)?.rgb || '150,214,170', beat = 0.5 + 0.5 * Math.sin(now / 900), k = room.R.w / 940;
        fieldBlot(g, room.cx, room.fy + room.R.h * 0.515, 300 * k, 176 * k, c, 0.16 + beat * 0.12);
        for (const p of [state.autoTrain ? { x: sceneState.x, y: sceneState.y } : null, ...PhuKhach.peers().filter(q => q.sit && q.x != null)]) if (p) for (let i = 0; i < 6; i++) { const t = 1 - (now / 2600 + i / 6) % 1, a = i * 1.047 + 0.4, d = 30 + t * 190; fieldBlot(g, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.6, 13, 9, c, 0.75 * Math.sin(Math.PI * t)); }
    },

    units(F, units, now) {
        const room = sceneState.room, t = now / 1000, Q = sceneryQuality();
        units.push({ y: 1e6, draw: g => {
            g.save(); g.globalCompositeOperation = 'lighter';
            room.items.forEach(o => {
                const e = PHU_DO[o.k];
                if (!e.lit || o === PhuBay.held) return;
                const x = room.cx + o.x, a = phuItemArt(o), y = e.wall ? room.fy - 62 : room.fy + o.y - Math.min(92, a.w * 0.62), s = e.wall || o.k.startsWith('den') ? 230 : a.w * 1.5, f = 0.86 + 0.14 * Math.sin(t * 2.6 + o.x) * Math.sin(t * 5.3 + o.y);
                g.globalAlpha = 0.34 * f; g.drawImage(SceneryAir.puff(e.lit), x - s / 2, y - s / 2, s, s);
            });
            const s = room.R.w * 0.5; g.globalAlpha = 0.1; g.drawImage(SceneryAir.puff('255,240,206'), room.cx - s / 2, room.fy + room.R.h * 0.5 - s * 0.4, s, s * 0.7);
            g.restore();
            if (!Q.light) room.items.forEach(o => { if (!PHU_DO[o.k].smoke && o.k !== 'dan_lo') return; const puff = SceneryAir.puff('240,238,232'), h = o.k === 'dan_lo' ? 92 : 62; for (let i = 0; i < 6; i++) { const k = (t * 0.17 + i / 6) % 1, w = 8 + k * 34; g.globalAlpha = 0.34 * Math.sin(Math.PI * k); g.drawImage(puff, room.cx + o.x + Math.sin(k * 5 + t * 0.7 + i) * (3 + k * 14) - w / 2, room.fy + o.y - h - k * 88 - w / 2, w, w); } g.globalAlpha = 1; });
            F.label(g, 'Lối ra', room.cx, room.fy + room.R.h + 74, '#fff0c8', 13);
        } });
        PhuBay.units(F, units, now);
    }
};
