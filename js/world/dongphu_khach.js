/* ===========================================================
   KHÁCH ĐỘNG PHỦ — cửa động của người chơi khác, xin vào, quyền của chủ và quyền tỷ thí.
   Máy chủ không biết tới động phủ. Hai đường tin sẵn có được dùng lại:
   - Hồ sơ công khai: look.phu = { a: { [nơi]: [x, y, bậc, gần] }, w: quyền vào, v: tỷ thí }, look.o = id chủ nhà khi đang ở trong nhà ai.
     Ai trực tuyến thì mọi người thấy cửa động của người đó.
   - pvp_relay với sessionId 'dongphu', máy chủ tự ghi đúng người gửi. Máy của chủ làm trung tâm: khách chỉ nghe chủ, chủ chuyển chỗ đứng cho mọi khách.
       khách -> chủ: xin, tick (chỗ đứng), hb, noi, di
       chủ -> khách: moi (cho vào, kèm gian), khong (từ chối), bo (gian đổi), tick, hb, noi, pvp, ra (mời ra)
   Chủ tắt game thì không ai vào được, người đang ở trong thì ra cửa. Mọi số liệu nhận về đều lọc và kẹp lại ở clean* trước khi dùng.
   state.phuQuyen = { who, pvp }: mặc định hỏi từng người, tỷ thí tắt
=========================================================== */
const PHU_SESSION = 'dongphu';
const PHU_WHO = {
    all: { name: 'Ai cũng vào', door: 'Cửa mở, ai cũng vào được' },
    friends: { name: 'Chỉ bạn bè', door: 'Chỉ tiếp bạn bè' },
    ask: { name: 'Hỏi từng người', door: 'Gõ cửa xin vào' },
    none: { name: 'Đóng cửa', door: 'Đang đóng cửa' }
};
const PHU_GUESTS_MAX = 8, PHU_PVP_WAIT = 10000, PHU_TICK_MS = 250, PHU_HB_MS = 4000, PHU_LOST_MS = 75000, PHU_KNOCK_MS = 6000, PHU_ASK_MS = 45000, PHU_DOORS_MAX = 24, PHU_DOOR_KEEP_MS = 3 * 864e5;
const PHU_ID = /^[\w-]{1,64}$/;

function phuRights() {
    const q = (state.phuQuyen = state.phuQuyen || { who: 'ask', pvp: false });
    if (!PHU_WHO[q.who]) q.who = 'ask';
    q.pvp = q.pvp === true;
    return q;
}

const phuInt = (v, lo, hi, or = lo) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : or; };

/* Phần động phủ gắn vào hồ sơ công khai; chưa có động phủ thì không gắn gì */
function phuPublicLook(look) {
    const a = {}, room = sceneState.room;
    Object.values(dongPhuList()).map(d => d.loc).concat(state.ownSect?.hq || [], typeof wayIs === 'function' && wayIs('an') ? wayHome(currentLocation().world) || [] : []).forEach(loc => {
        const here = dongPhuAt(loc), at = phuDoors()[loc];
        if (here) a[loc] = [at ? at.x : -1, at ? at.y : -1, here.grade, Math.round(dongPhuNear(loc) * 100), at ? 1 : 0, PhuKhoa.of(loc)];
    });
    const right = phuRights();
    return { ...look, ...(Object.keys(a).length ? { phu: { a, w: right.who, v: right.pvp ? 1 : 0 } } : {}), ...(room ? { o: room.id } : {}) };
}

function phuCleanDoors(phu) {
    if (!phu || typeof phu !== 'object' || !phu.a || typeof phu.a !== 'object') return null;
    const doors = {};
    Object.entries(phu.a).slice(0, 12).forEach(([loc, v]) => {
        if (!LOCATIONS[loc] || !dongPhuFits(LOCATIONS[loc]) || !Array.isArray(v)) return;
        const [W, H] = SCENE_FIELD_SIZES[LOCATIONS[loc].type] || SCENE_FIELD_SIZES.wild, wild = owOn(LOCATIONS[loc]), far = wild ? 14000 : -120;
        /* Cõi mở: cửa động đặt ngoài vùng hoang thì tọa độ âm hoặc quá khổ của nơi gần nhất, ô thứ năm báo tọa độ là thật */
        const set = v[4] === 1 ? Number.isFinite(Number(v[0])) && Number.isFinite(Number(v[1])) : Number(v[0]) >= 0 && Number(v[1]) >= 0;
        doors[loc] = { set, x: set ? phuInt(v[0], -far, W + far) : -1, y: set ? phuInt(v[1], -far, H + far) : -1, grade: phuInt(v[2], 0, DONG_PHU.length - 1), near: phuInt(v[3], 10, 100, 100) / 100, lock: phuInt(v[5], 0, 2) };
    });
    return Object.keys(doors).length ? { doors, who: PHU_WHO[phu.w] ? phu.w : 'ask', pvp: phu.v === 1 } : null;
}

/* Gian do chủ gửi: chỉ nhận món, nền, vách có trong danh mục, số lượng và tọa độ trong khuôn */
function phuCleanRoom(d, grade) {
    const R = PHU_ROOM[grade];
    return {
        nen: Object.hasOwn(PHU_NEN, d?.nen) ? d.nen : 'dat', vach: Object.hasOwn(PHU_VACH, d?.vach) ? d.vach : 'tho',
        items: (Array.isArray(d?.items) ? d.items : []).slice(0, PHU_MAX_ITEMS[grade]).filter(v => Array.isArray(v) && typeof v[0] === 'string' && Object.hasOwn(PHU_DO, v[0]))
            .map(v => ({ k: v[0], x: phuInt(v[1], -R.w / 2, R.w / 2, 0), y: phuInt(v[2], 0, R.h, 0), r: phuInt(v[3], 0, 3) }))
    };
}

const PhuKhach = {
    /* Người từng thấy trực tuyến: { id, name, look, realmIndex, realmStage, phu, on, at } */
    people: new Map(),
    guests: new Map(),
    asks: new Map(),
    knocks: {},
    wait: null,
    sentAt: 0, sentKey: '', hbAt: 0, heardAt: 0, lookKey: '',

    send(to, kind, data = {}) { return wsSend({ type: 'pvp_relay', to, sessionId: PHU_SESSION, kind, data }); },

    /* ---------- cửa động của người khác ---------- */
    /* presence.js gọi mỗi khi nghe tin một hồ sơ */
    note(p, on = true) {
        if (!PHU_ID.test(p?.id || '') || p.id === state.profileId) return;
        const old = this.people.get(p.id), phu = p.look ? phuCleanDoors(p.look.phu) : old?.phu || null;
        const next = { id: p.id, name: cleanName(p.name ?? old?.name), look: p.look || old?.look || null, realmIndex: phuInt(p.realmIndex ?? old?.realmIndex, 0, REALMS.length - 1), realmStage: phuInt(p.realmStage ?? old?.realmStage, 0, STAGES.length - 1), phu, on, at: Date.now() };
        this.people.set(p.id, next);
        if (this.people.size > 400) this.people.delete([...this.people.keys()].find(id => !this.people.get(id).on) ?? this.people.keys().next().value);
        const g = this.guests.get(p.id);
        if (g) Object.assign(g, { name: next.name, look: next.look, realmIndex: next.realmIndex, realmStage: next.realmStage });
        if (JSON.stringify(old?.phu) !== JSON.stringify(phu) || old?.on !== on) { this.remember(next); phuDoorsChanged(); }
        const room = PhuTrong.guest();
        if (room?.id === p.id && phu && !phu.doors[room.loc]) PhuTrong.leave('Chủ nhân đã dời động phủ đi nơi khác.');
    },

    /* Người ta tắt game: cửa còn đó nhưng không vào được */
    gone(id) {
        const p = this.people.get(id);
        if (p) { p.on = false; this.remember(p); phuDoorsChanged(); }
        this.asks.delete(id);
        this.renderAsk();
        if (this.guests.delete(id)) this.roster();
        if (this.wait?.id === id) { this.wait = null; showToast('Chủ nhân vừa rời đi, không vào được nữa.', 'warn'); }
        if (PhuTrong.guest()?.id === id) PhuTrong.leave('Chủ nhân đã rời đi, động phủ đóng lại.');
    },

    /* Nhớ cửa động vài ngày để còn biết đó là nhà ai khi chủ vắng */
    remember(p) {
        try {
            const all = JSON.parse(localStorage.getItem('tt_phu_doors') || '{}');
            if (p.phu) all[p.id] = { n: p.name, g: p.look?.phu, t: Date.now() };
            else delete all[p.id];
            const keep = Object.entries(all).filter(([, v]) => Date.now() - v.t < PHU_DOOR_KEEP_MS).sort((a, b) => b[1].t - a[1].t).slice(0, 60);
            localStorage.setItem('tt_phu_doors', JSON.stringify(Object.fromEntries(keep)));
        } catch (err) { console.warn(err); }
    },

    recall() {
        try {
            Object.entries(JSON.parse(localStorage.getItem('tt_phu_doors') || '{}')).forEach(([id, v]) => {
                const phu = phuCleanDoors(v.g);
                if (PHU_ID.test(id) && phu && !this.people.has(id) && Date.now() - v.t < PHU_DOOR_KEEP_MS) this.people.set(id, { id, name: cleanName(v.n), look: null, realmIndex: 0, realmStage: 0, phu, on: false, at: v.t });
            });
        } catch (err) { console.warn(err); }
    },

    /* Cửa động người khác ở một nơi. Ai mở ngay trên linh nhãn thì hiện ở vòng quanh nó, không chồng lên nhau và không che linh nhãn */
    blocked: (x, y) => x < 200 || y < 260 || x > SCENE_W - 200 || y > SCENE_H - 200 || (!sceneState.room && (terrainSolid(x, y, 60) || (sceneState.decor?.layout?.solids || []).some(d => d.r && Math.hypot(d.x - x, d.y - y) < d.r + 90))),

    doors(loc, fixedOnly = false) {
        const v = sceneState.vein?.locId === loc ? sceneState.vein : this.veinAt?.loc === loc ? this.veinAt : null;
        if (sceneState.vein?.locId === loc) this.veinAt = { loc, x: v.x, y: v.y };
        const out = [];
        let slot = 1;
        const list = [...this.people.values()].filter(p => p.id !== state.profileId && p.phu?.doors[loc]).sort((a, b) => (b.on - a.on) || (a.id < b.id ? -1 : 1)).slice(0, PHU_DOORS_MAX);
        list.forEach(p => {
            const d = p.phu.doors[loc];
            let { x, y } = d;
            if (!d.set) {
                if (!v || fixedOnly) return;
                do {
                    const a = -Math.PI / 2 + Math.ceil(slot / 2) * 0.72 * (slot % 2 ? 1 : -1), far = 330 + Math.floor(slot / 8) * 200;
                    x = Math.round(v.x + Math.cos(a) * far * 1.25);
                    y = Math.round(v.y + Math.sin(a) * far);
                    slot++;
                } while (slot < 40 && this.blocked(x, y));
            }
            out.push({ id: p.id, name: p.name, x, y, grade: d.grade, near: d.near, who: p.phu.who, pvp: p.phu.pvp, lock: d.lock, offline: !p.on, title: `${DONG_PHU[d.grade].name} của ${p.name}` });
        });
        return out;
    },

    /* ---------- khách ---------- */
    async knock(id) {
        const d = this.doors(state.location).find(x => x.id === id);
        if (!d || !PhuTrong.canMove()) return;
        if (d.offline || !window.matchConnected) { showDialog({ message: `<b>${sectEscape(d.name)}</b> đang vắng mặt. Động phủ chỉ mở khi chủ nhân đang chơi, ngươi quay lại lúc khác nhé.`, buttons: [{ text: 'Đã hiểu', value: true, variant: 'primary' }] }); return; }
        if (d.lock === 1) { PhuKhoa.face(d); return; }
        if (d.who === 'none') { showToast(`${d.name} đang đóng cửa, không tiếp khách.`, 'warn'); return; }
        if (d.pvp && !await showConfirm(`Trong động phủ của <b>${sectEscape(d.name)}</b> đang mở quyền tỷ thí: vào rồi thì người bên trong thách đấu được ngươi. Vẫn vào?`, { confirmText: 'Vẫn vào', cancelText: 'Thôi' })) return;
        if (Date.now() - (this.knocks[id] || 0) < PHU_KNOCK_MS) { showToast('Vừa gõ cửa rồi, chờ một chút.', 'info'); return; }
        if (sceneState.room || state.location !== currentLocation().id) return;
        this.knocks[id] = Date.now();
        this.wait = { id, loc: state.location, pvp: d.pvp, at: Date.now() };
        if (!this.send(id, 'xin', { loc: state.location })) { this.wait = null; showToast('Mất kết nối, không gõ cửa được.', 'warn'); return; }
        showToast(d.who === 'ask' ? `Đã gõ cửa, chờ ${d.name} trả lời.` : `Đang vào động phủ của ${d.name}…`, 'info');
    },

    async invited(from, data) {
        const w = this.wait, p = this.people.get(from);
        if (!w || w.id !== from || !p || data?.loc !== w.loc || state.location !== w.loc || Date.now() - w.at > PHU_ASK_MS * 2) { this.send(from, 'di'); return; }
        this.wait = null;
        PhuKhoa.stop('', false);
        const d = p.phu?.doors[w.loc], pvp = data.pvp === true;
        if (!d || !PhuTrong.canMove() || sceneState.room) { this.send(from, 'di'); return; }
        if (pvp && !w.pvp && !await showConfirm(`<b>${sectEscape(p.name)}</b> vừa mở quyền tỷ thí trong động phủ. Vẫn vào?`, { confirmText: 'Vẫn vào', cancelText: 'Thôi' })) { this.send(from, 'di'); return; }
        const door = this.doors(w.loc).find(x => x.id === from), clean = phuCleanRoom(data.gian, d.grade);
        this.heardAt = Date.now();
        PhuTrong.open(PhuTrong.frame({ own: false, id: from, name: p.name, loc: w.loc, grade: d.grade, near: d.near, realm: p.realmIndex, ...clean, pvp, pvpAt: 0, door, mates: new Map() }));
        log(`⛰️ Ngươi vào động phủ của ${p.name}. Ngồi bế quan ở đây ${dongPhuRate(phuRate(sceneState.room, true).mult)}, tính trong lúc ngươi còn mở game và chủ nhân còn ở đây.`);
        this.hbAt = 0;
        this.sentKey = '';
    },

    /* Khách tự bước ra, hoặc đi nơi khác */
    left(id) { if (this.people.get(id)?.on) this.send(id, 'di'); },
    away() { const id = this.lastHost; if (id) this.left(id); this.lastHost = null; },

    /* ---------- chủ ---------- */
    isFriend: id => friendsState.friends.some(f => f.id === id),

    asked(from, data) {
        const p = this.people.get(from) || onlinePlayers.get(from), here = dongPhuAt(data?.loc);
        const no = why => this.send(from, 'khong', { why });
        if (!p || typeof data?.loc !== 'string' || !here) return no('nha');
        if (this.guests.has(from)) return this.welcome(from, data.loc);
        if (Date.now() - (this.asks.get(from)?.at || 0) < PHU_KNOCK_MS / 2) return;
        if (PhuKhoa.of(data.loc) === 1) return no('khoa');
        const who = phuRights().who;
        if (who === 'none') return no('dong');
        if (who === 'friends' && !this.isFriend(from)) return no('ban');
        if (this.guests.size >= PHU_GUESTS_MAX) return no('chat');
        if (who !== 'ask') return this.welcome(from, data.loc);
        if (this.asks.size >= 5) return no('ban_viec');
        this.asks.set(from, { loc: data.loc, name: p.name, at: Date.now() });
        log(`🚪 ${p.name} gõ cửa động phủ của ngươi.`);
        this.renderAsk();
    },

    answer(id, ok) {
        const a = this.asks.get(id);
        this.asks.delete(id);
        this.renderAsk();
        if (!a) return;
        if (ok && dongPhuAt(a.loc)) this.welcome(id, a.loc);
        else this.send(id, 'khong', { why: 'khong' });
    },

    welcome(id, loc) {
        const p = this.people.get(id) || onlinePlayers.get(id);
        if (!p) return;
        const at = { x: 0, y: PHU_ROOM[dongPhuAt(loc).grade].h - 46 };
        this.guests.set(id, { id, loc, name: p.name, look: p.look, realmIndex: p.realmIndex, realmStage: p.realmStage, rx: at.x, ry: at.y, sit: false, at: Date.now(), seen: Date.now() });
        this.send(id, 'moi', { loc, gian: this.pack(loc), pvp: phuRights().pvp });
        this.roster();
        log(`🚪 ${p.name} vào động phủ của ngươi.`);
        showToast(`${p.name} vào động phủ của ngươi`, 'info');
        this.refreshPanel();
    },

    pack(loc) {
        const r = phuRoomOf(loc);
        return { nen: r.nen, vach: r.vach, items: r.items.map(o => [o.k, o.x, o.y, o.r]) };
    },

    /* Bày trí, nâng bậc xong: khách thấy ngay, gộp các lần kéo sát nhau */
    push() {
        clearTimeout(this.pushTimer);
        this.pushTimer = setTimeout(() => {
            this.guests.forEach(g => (dongPhuAt(g.loc) ? this.send(g.id, 'bo', { grade: dongPhuAt(g.loc).grade, gian: this.pack(g.loc) }) : this.kick(g.id, 'doi')));
        }, 400);
    },

    kick(id, why = 'moi_ra') {
        const g = this.guests.get(id);
        if (!g) return;
        this.guests.delete(id);
        this.send(id, 'ra', { why });
        this.roster();
        log(`🚪 Đã mời ${g.name} ra khỏi động phủ.`);
        this.refreshPanel();
    },

    setWho(who) {
        if (!PHU_WHO[who]) return;
        phuRights().who = who;
        this.announce();
        openPhuKhach();
    },

    async setPvp() {
        const q = phuRights();
        if (!q.pvp && !await showConfirm('Mở quyền tỷ thí? Người trong động phủ thách đấu được nhau và thách đấu được ngươi. Khách đang ở trong có 10 giây để ra trước khi bắt đầu.', { confirmText: 'Mở', cancelText: 'Thôi' })) return;
        q.pvp = !q.pvp;
        const room = sceneState.room;
        if (room?.own) { room.pvp = q.pvp; room.pvpAt = q.pvp ? Date.now() + PHU_PVP_WAIT : 0; }
        this.pvpFrom = q.pvp ? Date.now() + PHU_PVP_WAIT : 0;
        this.guests.forEach(g => this.send(g.id, 'pvp', { on: q.pvp }));
        log(q.pvp ? '⚔️ Ngươi mở quyền tỷ thí trong động phủ.' : '🕊️ Ngươi tắt quyền tỷ thí trong động phủ.');
        this.announce();
        openPhuKhach();
        PhuTrong.bar(true);
    },

    /* Quyền, cửa hoặc chỗ đứng đổi thì báo lại hồ sơ, người ngoài bản đồ thấy ngay */
    announce() {
        if (!window.matchConnected || !state.root?.elements) return;
        const key = JSON.stringify(phuPublicLook({}));
        if (key === this.lookKey) return;
        this.lookKey = key;
        registerProfile();
    },

    hostMoved() { this.sentKey = ''; this.announce(); },

    roster() {
        const ids = [...this.guests.keys()];
        this.guests.forEach(g => this.send(g.id, 'ai', { ids: ids.filter(id => id !== g.id && this.guests.get(id).loc === g.loc) }));
    },

    /* ---------- người đứng cùng gian ---------- */
    /* Đang ở trong thì playersHere (presence.js) lấy danh sách này thay cho người ngoài bản đồ */
    peers() {
        const room = sceneState.room;
        if (!room) return [];
        const mates = room.own ? [...this.guests.values()].filter(g => g.loc === room.loc) : [...room.mates.values()];
        return mates.filter(m => m.rx != null).map(m => {
            m.tx = room.cx + m.rx;
            m.ty = room.fy + m.ry;
            if (m.x == null || m.inRoom !== room) { m.x = m.tx; m.y = m.ty; m.inRoom = room; }
            return m;
        });
    },

    mate(id) {
        const room = PhuTrong.guest(), p = this.people.get(id) || onlinePlayers.get(id);
        if (!room || !PHU_ID.test(id || '') || id === state.profileId || !p || (!room.mates.has(id) && room.mates.size > PHU_GUESTS_MAX)) return null;
        const m = room.mates.get(id) || { id, rx: null, ry: null, sit: false };
        Object.assign(m, { name: p.name, look: p.look, realmIndex: p.realmIndex, realmStage: p.realmStage });
        room.mates.set(id, m);
        return m;
    },

    seat(m, x, y, sit, grade) {
        const R = PHU_ROOM[grade];
        m.rx = phuInt(x, -R.w / 2, R.w / 2, 0);
        m.ry = phuInt(y, 0, R.h + 60, 0);
        m.sit = sit === 1;
    },

    say(text) {
        const room = sceneState.room, clean = String(text || '').trim().slice(0, SAY_MAX_LENGTH);
        if (!clean) return;
        showSceneBubble(null, clean);
        log(`💬 ${sectEscape(state.name)}: ${sectEscape(clean)}`);
        if (room.own) this.guests.forEach(g => { if (g.loc === room.loc) this.send(g.id, 'noi', { id: state.profileId, text: clean }); });
        else this.send(room.id, 'noi', { text: clean });
    },

    heard(id, text) {
        const m = this.peers().find(p => p.id === id);
        if (!m || typeof text !== 'string') return;
        const clean = text.slice(0, SAY_MAX_LENGTH);
        showSceneBubble(m, clean);
        log(`💬 ${sectEscape(m.name)}: ${sectEscape(clean)}`);
    },

    /* ---------- tin tới ---------- */
    receive(msg) {
        const from = msg.from, data = msg.data && typeof msg.data === 'object' ? msg.data : {}, room = PhuTrong.guest(), g = this.guests.get(from);
        if (!PHU_ID.test(from || '')) return;
        if (msg.kind === 'xin') return this.asked(from, data);
        if (msg.kind === 'pha') return PhuKhoa.raid(from, data);
        if (g) {
            g.seen = Date.now();
            const grade = dongPhuAt(g.loc)?.grade || 0;
            if (msg.kind === 'tick' || msg.kind === 'hb') this.seat(g, data.x, data.y, data.s, grade);
            else if (msg.kind === 'noi' && typeof data.text === 'string') {
                if (Date.now() - (g.saidAt || 0) < 400) return;
                g.saidAt = Date.now();
                this.heard(from, data.text);
                this.guests.forEach(o => { if (o.id !== from && o.loc === g.loc) this.send(o.id, 'noi', { id: from, text: data.text.slice(0, SAY_MAX_LENGTH) }); });
            } else if (msg.kind === 'di') { this.guests.delete(from); this.roster(); log(`🚪 ${g.name} đã ra về.`); this.refreshPanel(); }
            return;
        }
        if (msg.kind === 'hb' && room?.id !== from) { this.send(from, 'ra', { why: 'mat' }); return; }
        if (msg.kind === 'moi') return void this.invited(from, data);
        if (msg.kind === 'khong' && this.wait?.id === from) {
            this.wait = null;
            PhuKhoa.stop('', false);
            const name = this.people.get(from)?.name || 'Chủ nhân';
            showToast({ khoa: `${name} đã khóa cửa bằng phong ấn.`, cung: 'Phong ấn này ngươi chưa phá nổi.', dong: `${name} đang đóng cửa.`, ban: `${name} chỉ tiếp bạn bè.`, chat: 'Bên trong đã đông khách, chờ có người ra.', nha: 'Động phủ này không còn ở đây.', ban_viec: `${name} đang có nhiều người gõ cửa.` }[data.why] || `${name} không tiện tiếp khách.`, 'warn');
            return;
        }
        if (!room || room.id !== from) return;
        this.heardAt = Date.now();
        if (msg.kind === 'tick' || msg.kind === 'hb') {
            if (Array.isArray(data.m)) data.m.slice(0, PHU_GUESTS_MAX + 1).forEach(v => { const m = Array.isArray(v) && this.mate(v[0]); if (m) this.seat(m, v[1], v[2], v[3], room.grade); });
            if (data.home === 0) room.mates.delete(from);
        } else if (msg.kind === 'ai') { const ids = new Set((Array.isArray(data.ids) ? data.ids : []).slice(0, PHU_GUESTS_MAX)); [...room.mates.keys()].forEach(id => { if (id !== from && !ids.has(id)) room.mates.delete(id); }); }
        else if (msg.kind === 'noi') this.heard(data.id, data.text);
        else if (msg.kind === 'bo') {
            const grade = phuInt(data.grade, 0, DONG_PHU.length - 1), at = PhuTrong.rel(), grown = grade !== room.grade;
            Object.assign(room, phuCleanRoom(data.gian, grade));
            if (grown) { room.grade = grade; PhuTrong.frame(room); PhuTrong.place(at.x, Math.min(at.y, room.R.h - 46)); PhuTrong.swap(DONG_PHU[grade].name); }
            else PhuTrong.refresh();
        } else if (msg.kind === 'pvp') {
            const on = data.on === true;
            if (on === room.pvp) return;
            room.pvp = on;
            room.pvpAt = on ? Date.now() + PHU_PVP_WAIT : 0;
            log(on ? `⚔️ ${room.name} vừa mở quyền tỷ thí trong động phủ.` : `🕊️ ${room.name} đã tắt quyền tỷ thí.`);
            showToast(on ? `${room.name} mở quyền tỷ thí. Bắt đầu sau 10 giây, không muốn thì ra ngay.` : 'Quyền tỷ thí đã tắt.', on ? 'warn' : 'info');
            PhuTrong.bar(true);
        } else if (msg.kind === 'ra') PhuTrong.leave({ doi: 'Chủ nhân đã dời động phủ đi nơi khác.', mat: 'Động phủ đã đóng lại, ngươi đứng ngoài cửa.' }[data.why] || `${room.name} mời ngươi ra ngoài.`);
    },

    /* Vừa nối lại: danh sách trực tuyến cũ không còn đúng, chờ máy chủ gửi lại */
    connected() {
        this.people.forEach(p => { p.on = false; });
        this.lookKey = '';
        this.hbAt = 0;
        phuDoorsChanged();
    },

    /* ---------- nhịp chung ---------- */
    tick() {
        if (!state.root?.elements) return;
        const now = Date.now(), room = sceneState.room, guest = PhuTrong.guest();
        this.lastHost = guest ? guest.id : null;
        this.announce();
        if (this.wait && now - this.wait.at > PHU_ASK_MS + 5000) { this.wait = null; showToast('Không thấy ai trả lời, chắc chủ nhân đang bận.', 'warn'); }
        [...this.asks].forEach(([id, a]) => { if (now - a.at > PHU_ASK_MS) this.answer(id, false); });
        [...this.guests.values()].forEach(g => { if (now - g.seen > PHU_LOST_MS || !dongPhuAt(g.loc)) this.kick(g.id, dongPhuAt(g.loc) ? 'mat' : 'doi'); });
        if (guest) {
            if (!window.matchConnected && now - this.heardAt > 8000 || now - this.heardAt > PHU_LOST_MS) { PhuTrong.leave('Mất liên lạc với chủ nhân, động phủ đóng lại.'); return; }
            const p = PhuTrong.rel(), pos = { x: p.x, y: p.y, s: state.autoTrain ? 1 : 0 }, key = JSON.stringify(pos);
            if (now - this.hbAt > PHU_HB_MS) { this.hbAt = now; this.sentKey = key; this.send(guest.id, 'hb', pos); }
            else if (key !== this.sentKey) { this.sentKey = key; this.send(guest.id, 'tick', pos); }
        }
        if (this.guests.size) {
            const home = room?.own ? PhuTrong.rel() : null, beat = now - this.hbAt > PHU_HB_MS, seats = {};
            this.guests.forEach(g => { (seats[g.loc] ||= []).push([g.id, g.rx, g.ry, g.sit ? 1 : 0]); });
            if (home) (seats[room.loc] ||= []).push([state.profileId, home.x, home.y, state.autoTrain ? 1 : 0]);
            const key = JSON.stringify(seats);
            if (beat || key !== this.sentKey) {
                if (beat) this.hbAt = now;
                this.sentKey = key;
                this.guests.forEach(g => this.send(g.id, beat ? 'hb' : 'tick', { m: (seats[g.loc] || []).filter(v => v[0] !== g.id), home: home && room.loc === g.loc ? 1 : 0 }));
            }
        }
    },

    /* ---------- tỷ thí ---------- */
    /* '' là thách đấu được. Trong động phủ thì chỉ khi chủ mở quyền và đã qua lúc chờ; ở ngoài thì theo luật cũ */
    pvpBar(id) {
        const room = sceneState.room;
        if (!room) return '';
        if (!room.pvp) return room.own ? 'Ngươi chưa mở quyền tỷ thí trong động phủ.' : 'Chủ nhân không cho tỷ thí trong động phủ này.';
        if (Date.now() < room.pvpAt) return `Quyền tỷ thí vừa mở, còn ${Math.ceil((room.pvpAt - Date.now()) / 1000)} giây nữa mới bắt đầu.`;
        return this.peers().some(p => p.id === id) ? '' : 'Người này không ở trong động phủ với ngươi.';
    },

    /* ---------- giao diện ---------- */
    renderAsk() {
        let el = document.getElementById('phuAsk');
        if (!this.asks.size) { el?.remove(); return; }
        if (!el) { el = document.createElement('div'); el.id = 'phuAsk'; el.setAttribute('role', 'alertdialog'); document.body.appendChild(el); }
        el.innerHTML = [...this.asks].map(([id, a]) => {
            const p = this.people.get(id) || onlinePlayers.get(id);
            return `<div><p><b>${sectEscape(a.name)}</b> xin vào động phủ ở ${LOCATIONS[a.loc].name}<small>${p ? peerRealmText(p) : ''}${this.isFriend(id) ? ' · bạn bè' : ''}</small></p>
                <button type="button" class="ui-btn pri" onclick="PhuKhach.answer('${id}',true)">Mời vào</button><button type="button" class="ui-btn" onclick="PhuKhach.answer('${id}',false)">Từ chối</button></div>`;
        }).join('');
    },

    refreshPanel() {
        const m = document.getElementById('phuKhachModal');
        if (m && m.style.display !== 'none' && m.innerHTML) openPhuKhach();
        PhuTrong.bar(true);
    }
};

function phuGuestRow() {
    const q = phuRights(), n = PhuKhach.guests.size;
    return `<div class="dp-row"><div><b>Khách và tỷ thí</b><p>${PHU_WHO[q.who].name}. Tỷ thí bên trong: <b class="${q.pvp ? 'phu-hot' : ''}">${q.pvp ? 'đang mở' : 'đang tắt'}</b>.${n ? ` Đang có ${n} khách.` : ''}</p></div><div class="dp-acts"><button onclick="openPhuKhach()">Đặt quyền</button></div></div>`;
}

function openPhuKhach() {
    const q = phuRights(), list = [...PhuKhach.guests.values()];
    const row = (title, text, btn = '') => `<div class="dp-row"><div><b>${title}</b><p>${text}</p></div>${btn ? `<div class="dp-acts">${btn}</div>` : ''}</div>`;
    openWorldModal('phuKhachModal', 'Khách động phủ', `<div class="dp">
        <div class="dp-row dp-wide"><div><b>Ai được vào</b><p>${window.matchConnected ? 'Khách chỉ vào được khi ngươi đang mở game.' : 'Đang mất kết nối nên chưa ai vào được.'} Khách ngồi trong này cũng được cộng tu vi theo linh mạch, bậc động phủ và cảnh giới của ngươi.</p></div>
            <div class="phu-who">${Object.entries(PHU_WHO).map(([k, w]) => `<button type="button" class="filter-chip ${q.who === k ? 'active' : ''}" aria-pressed="${q.who === k}" onclick="PhuKhach.setWho('${k}')">${w.name}</button>`).join('')}</div></div>
        ${dongPhuAt() ? PhuKhoa.row() : ''}
        ${row('Quyền tỷ thí', q.pvp ? 'Đang <b class="phu-hot">mở</b>. Người trong động phủ thách đấu được nhau. Dấu đỏ hiện ở cửa động để khách biết trước khi vào.' : 'Đang tắt. Bên trong không ai thách đấu hay đánh được ai.', `<button class="${q.pvp ? '' : 'phu-red'}" onclick="PhuKhach.setPvp()">${q.pvp ? 'Tắt tỷ thí' : 'Mở tỷ thí'}</button>`)}
        ${list.length ? list.map(g => row(sectEscape(g.name), `${peerRealmText(g)}${g.sit ? ', đang bế quan' : ''}`, `<button onclick="PhuKhach.kick('${g.id}')">Mời ra</button>`)).join('') : row('Chưa có khách', 'Ai đứng trước cửa động của ngươi và xin vào thì sẽ hiện ở đây.')}</div>`);
}

/* Việc ở ngoài bản đồ thì bước ra cửa trước đã, rồi mới đi làm */
function phuWrapQuest() {
    const original = window.questAction;
    window.questAction = id => {
        const rt = (state.questActive || []).find(x => x.id === id), step = rt && questStep(rt);
        if (sceneState.room && step && !step.task && !(step.talk && PhuTrong.folk().includes(step.talk))) PhuTrong.leave();
        return original(id);
    };
}

if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => { phuWrapQuest(); PhuKhach.recall(); setInterval(() => PhuKhach.tick(), PHU_TICK_MS); });
    window.addEventListener('pagehide', () => { const g = PhuTrong.guest(); if (g) PhuKhach.left(g.id); PhuKhach.guests.forEach(o => PhuKhach.send(o.id, 'ra', { why: 'mat' })); });
}
