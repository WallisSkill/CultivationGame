/* ===========================================================
   SÂN KHẤU TRÊN BẢN ĐỒ THẬT — cảnh diễn (cutscene.js, stage 'map') chạy ngay trên cánh đồng đang vẽ.
   - Lúc chiếu, cánh đồng đứng yên (ActionField.isPaused) nhưng vẫn vẽ qua paint(): cùng đất, cây, nhà, ánh sáng, bóng đổ,
     chỉ thay máy quay và thay người: ẩn quái, người qua đường, người chơi khác; người diễn xếp lớp chung với cây và mái nhà.
   - Cảnh ở nơi khác (script.loc): dựng riêng phông của nơi đó rồi chỉ tráo vào đúng lúc vẽ từng khung, vẽ xong trả lại ngay.
     Trò chơi, bản lưu và người chơi khác không bao giờ thấy nhân vật rời chỗ.
   - script.dien: diễn trong nhà, là kiểu gian của phongoc.js (dien_chau, dai_dien...) thuộc nơi đó; mốc 'ngai' là trước ngai, bồ đoàn chủ điện.
   - Mốc cảnh (script.neo): 'me' chỗ người chơi, 'plaza' sân chính, 'boss' chỗ trùm, 'npc:<mã>' chỗ người đó, hay [x, y] của nơi ấy.
   - Người diễn không đứng trong tường, nước: điểm bị chặn được dời tới chỗ trống gần nhất.
   Chỉ dùng hàm của các file khác lúc chạy. Nạp sau field.js và cutscene.js.
=========================================================== */
const SAN_KHAU = { zoom: 1, pad: 26, search: 260, warmMs: 1500, focusY: 0.43 };

const SanKhau = (() => {
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const F = () => ActionField;
    const FACE = { right: 0, left: Math.PI, up: -Math.PI / 2, down: Math.PI / 2 };
    const POSES = new Set(['finger', 'seal', 'sword_dance', 'heavy_slash', 'palm_push', 'sky_point', 'earth_stomp', 'leap_strike', 'whirlwind', 'bow_release', 'fan_flick', 'talisman_toss', 'med_burst', 'dragon_claw', 'backstep', 'twin_palm', 'summon']);

    /* ---------- tráo phông ---------- */
    const WILD = ['chunks', 'grid', 'frame'];
    const FIELD_KEYS = ['locId', 'W', 'H', 'minX', 'minY', 'maxX', 'maxY', 'paths', 'chunks', 'safeCache', 'near'];
    const ZONES = ['locId', 'monsters', 'respawns', 'bosses', 'zones', 'pending'];

    function usable() {
        const f = typeof ActionField !== 'undefined' ? ActionField : null;
        return !!(f && f.running && f.canvas && f.player && f.locId === state.location && sceneState.view !== 'map' && !(typeof ActionArena !== 'undefined' && ActionArena.running));
    }

    function buildSet(id, dien) {
        const loc = LOCATIONS[id], S = sceneState, f = F();
        const set = { id, scene: { locId: id, spots: [], terrain: null, vein: null, decor: [], decorGrid: null, room: null, bubble: null }, field: {}, wild: { chunks: new Map(), grid: new Map(), frame: null }, zones: { locId: id, monsters: [], respawns: [], bosses: [], zones: [], pending: null }, world: { pocket: null } };
        if (loc.seatOnly || typeof SCENE_W === 'undefined') return null;
        within({ set }, () => {
            if (dien) {
                /* Gian trong nhà: dựng phòng công cộng như khi bước qua cửa, nhưng chỉ nằm trong bộ phông này */
                S.room = PhongOc.make(dien, (poList(loc).find(q => q[0] === dien) || [])[1] || loc.name, loc, { x: 0, y: 0 });
                sceneApplySize(loc);
                PhuTrong.build();
                f.W = SCENE_W; f.H = SCENE_H;
                OpenWorld.bounds(f);
                f.paths = []; f.chunks = new Map(); f.safeCache = null; f.near = null;
                Object.keys(set.scene).forEach(k => { set.scene[k] = S[k]; });
                FIELD_KEYS.forEach(k => { set.field[k] = f[k]; });
                return;
            }
            const fixed = () => S.spots.filter(q => q.id !== 'phu');
            refreshSceneSpots();
            S.terrain = typeof terrainEnter === 'function' ? terrainEnter(loc, fixed()) : null;
            linhMachPlace(loc);
            refreshSceneSpots();
            S.decor = sceneDecor(id, fixed());
            S.decorGrid = sceneDecorIndex(S.decor);
            if (owOn(loc)) OpenWorld.openRoads(loc);
            f.W = SCENE_W; f.H = SCENE_H;
            OpenWorld.bounds(f);
            f.paths = []; f.chunks = new Map(); f.safeCache = null; f.near = null;
            Object.keys(set.scene).forEach(k => { set.scene[k] = S[k]; });
            FIELD_KEYS.forEach(k => { set.field[k] = f[k]; });
        });
        return set;
    }

    /* Chạy fn với phông của cảnh; ra khỏi hàm là mọi thứ trở lại như cũ, kể cả khi có lỗi */
    function within(map, fn) {
        const set = map.set;
        if (!set) return fn();
        const S = sceneState, f = F(), W = OpenWild, O = OpenWorld, here = state.location;
        const old = { scene: {}, field: {}, wild: {}, zones: {}, pocket: O.pocket };
        Object.keys(set.scene).forEach(k => { old.scene[k] = S[k]; S[k] = set.scene[k]; });
        FIELD_KEYS.forEach(k => { old.field[k] = f[k]; if (k in set.field) f[k] = set.field[k]; });
        WILD.forEach(k => { old.wild[k] = W[k]; W[k] = set.wild[k]; });
        ZONES.forEach(k => { old.zones[k] = zoneState[k]; zoneState[k] = set.zones[k]; });
        f.locId = set.id; O.pocket = null; state.location = set.id;
        sceneApplySize(LOCATIONS[set.id]);
        try { return fn(); } finally {
            WILD.forEach(k => { set.wild[k] = W[k]; W[k] = old.wild[k]; });
            Object.keys(set.scene).forEach(k => { S[k] = old.scene[k]; });
            FIELD_KEYS.forEach(k => { set.field[k] = f[k]; f[k] = old.field[k]; });
            ZONES.forEach(k => { zoneState[k] = old.zones[k]; });
            O.pocket = old.pocket; state.location = here;
            sceneApplySize(LOCATIONS[here]);
        }
    }

    /* ---------- chọn mốc và chỗ đứng ---------- */
    const solid = (x, y, r = 13) => { const f = F(); return x < f.minX + r || y < f.minY + r || x > f.maxX - r || y > f.maxY - r || sceneDecorHit(x, y, r) || (owOn() && OpenWorld.outside(x, y) && !!OpenWorld.barrier(x, y, r)); };

    /* Bị mái nhà, tán cây lớn phía trước che mất nửa người */
    const veiled = (x, y) => !sceneState.room && (sceneState.decor || []).some(d => { if (!d.w || d.kind === 'block' || Math.abs(d.x - x) > d.w * 0.46) return false; const base = d.y + d.foot + d.r * 0.4; if (base < y + 6) return false; const h = d.w * sceneryRatio(d.kind); return h > 90 && y - 40 > base - h; });

    /* Chỗ trống gần điểm đã cho nhất, dò theo vòng nở dần */
    function near(x, y, taken = [], gap = 38) {
        const ok = (a, b) => !solid(a, b) && !veiled(a, b) && taken.every(q => Math.hypot(q[0] - a, (q[1] - b) * 1.6) >= gap);
        if (ok(x, y)) return [x, y];
        for (let r = 16; r <= SAN_KHAU.search; r += 16) for (let i = 0; i < 16; i++) {
            const a = i / 16 * Math.PI * 2, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.62;
            if (ok(X, Y)) return [X, Y];
        }
        return [x, y];
    }

    /* Độ thoáng quanh một điểm: bao nhiêu chỗ trong khung diễn đứng được */
    function room(x, y, w = 210, h = 74) {
        let n = 0;
        for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const X = x + i * w / 3, Y = y + j * h / 2; if (!solid(X, Y, 15) && !veiled(X, Y)) n++; }
        return n / 35;
    }

    function openSpot(x, y, reach) {
        let best = [x, y], top = room(x, y);
        if (top > 0.94) return best;
        for (let r = 40; r <= reach; r += 40) for (let i = 0; i < 12; i++) {
            const a = i / 12 * Math.PI * 2, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.7, k = room(X, Y) - r / reach * 0.35;
            if (k > top) { top = k; best = [X, Y]; if (k > 0.9) return best; }
        }
        return best;
    }

    /* Vào cảnh, ra cảnh, từ cảnh này sang cảnh kia: người giữ đúng cỡ đang có ngoài đồng (TamVoc.px, vừa tính trong fit của cánh đồng).
       Kịch bản xin gần hay xa thì máy quay chỉ xê dịch trong khoảng người và cảnh còn cân nhau */
    function steady(f, scale) {
        if (!Number.isInteger(TamVoc.px)) return scale;
        const vua = TamVoc.px / TamVoc.GOC / f.dpr;
        return clamp(scale, vua * 0.87, vua * 1.11);
    }

    function spotOf(key) { return sceneState.spots.find(s => s.npc === key && !s.hidden); }

    function anchor(script, set) {
        const p = F().player, plaza = scenePlaza(LOCATIONS[state.location]), neo = script.neo || (set ? 'plaza' : 'me'), dx = script.lech || [0, 0];
        let at;
        const hall = sceneState.room;
        if (hall && neo !== 'me') {
            const seat = typeof PO_CHU_DIEN !== 'undefined' && PO_CHU_DIEN[state.location]?.[2], mid = neo === 'ngai' && seat ? [seat[0], seat[1] + 128] : Array.isArray(neo) ? neo : [0, hall.R.h * 0.56];
            return [hall.cx + mid[0] + dx[0], hall.fy + mid[1] + dx[1]];
        }
        if (Array.isArray(neo)) at = [neo[0], neo[1]];
        else if (neo === 'boss') { const b = sceneBossSpot(LOCATIONS[state.location]); at = [b.x, b.y]; }
        else if (neo.startsWith('npc:') && spotOf(neo.slice(4))) { const s = spotOf(neo.slice(4)); return [s.x + dx[0], s.y + SCENE_NPC_FOOT + dx[1]]; }
        else if (neo === 'me' && !set) return [p.x, p.y];
        else at = [plaza.cx, plaza.cy + plaza.ry * 0.3];
        return openSpot(at[0] + dx[0], at[1] + dx[1], neo === 'boss' ? 300 : 420);
    }

    /* Dời mọi điểm đứng, điểm tới của người diễn ra khỏi vật chặn. Người đang bay hay ghi loose thì để nguyên */
    function settle(map, plan) {
        const taken = [], k = map.k;
        plan.order.forEach(id => {
            const A = plan.actors[id], fixed = A.d.loose || A.d.prop || A.d.mo;
            const fit = (q, hold) => { const [x, y] = near(map.x + q[0] * k, map.y + q[1] * k, hold ? taken : [], 58); return [(x - map.x) / k, (y - map.y) / k]; };
            const memo = new Map(), same = (q, hold) => { const key = `${Math.round(q[0])},${Math.round(q[1])}`; if (!memo.has(key)) memo.set(key, fit(q, hold)); return memo.get(key); };
            if (!fixed) {
                const at = same([A.x0, A.y0], A.alpha0 > 0);
                A.x0 = at[0]; A.y0 = at[1];
                A.moves.forEach((m, i) => { m.from = i ? A.moves[i - 1].to.slice() : [A.x0, A.y0]; m.to = m.lift > 20 || m.state === 'fly_sword' ? m.to : same(m.to, i === 0 && A.alpha0 === 0); });
            }
            /* Người vào cảnh sau thì chỗ đứng là nơi họ bước tới, không phải chỗ xuất phát */
            const rest = A.alpha0 === 0 && A.moves[0] ? A.moves[0].to : [A.x0, A.y0];
            if (!A.d.prop && !A.d.mo) taken.push([map.x + rest[0] * k, map.y + rest[1] * k]);
        });
    }

    /* ---------- mở, đóng ---------- */
    function open(script, plan) {
        if (!usable()) return null;
        if (script.loc && !LOCATIONS[script.loc]) return null;
        const place = script.loc || state.location, dien = script.dien && typeof PhongOc !== 'undefined' && PO_GIAN[script.dien] ? script.dien : null;
        const inside = sceneState.room?.hall?.kieu || null, away = place !== state.location || (dien ? inside !== dien : !!script.loc && !!sceneState.room);
        const set = away ? buildSet(place, dien) : null;
        if (away && !set) return null;
        const map = { set, k: script.k || 1, ents: new Map(), fired: new Set(), sits: {}, home: F().locId, away, x: 0, y: 0, truyenAm: !away && !script.nien };
        if (set) SceneryGround.reset();
        within(map, () => { [map.x, map.y] = anchor(script, set); settle(map, plan); });
        plan.order.forEach(id => { const A = plan.actors[id]; Object.assign(entity(map, A), { x: map.x + A.x0 * map.k, y: map.y + A.y0 * map.k }); });
        map.cam = null;
        if (typeof ActionFx !== 'undefined') ActionFx.reset();
        return map;
    }

    function close(run) {
        const f = F();
        if (typeof ActionFx !== 'undefined') ActionFx.reset();
        f.camReady = false;
        if (run.map.set) SceneryGround.reset();
        f.now = Math.max(f.now, actionNow());
        /* Cho người chơi vài giây hoàn hồn: quái quanh đó chưa lao vào ngay */
        zoneState.graceUntil = Math.max(zoneState.graceUntil || 0, performance.now() + 2500);
    }

    /* Đất đã nướng xong trong tầm nhìn chưa */
    function settled(run) {
        if (!run.map) return true;
        return !!run.map.painted && (typeof OpenGround === 'undefined' || !(OpenGround.late > 0)) && F().groundBaked !== false;
    }

    /* ---------- người diễn ---------- */
    function entity(map, A) {
        let e = map.ents.get(A.id);
        if (e) return e;
        const d = A.d, me = d.player ? F().player : null;
        if (me) {
            e = Object.assign(Object.create(Object.getPrototypeOf(me)), me, { statuses: [], anim: { name: 'idle', t: 0 }, vx: 0, vy: 0, dash: null, castHold: null, telegraph: null, flying: false, flyState: null, showBar: false, shield: 0 });
            const role = typeof mythicActiveRole === 'function' ? mythicActiveRole() : null;
            if (role && !d.self) e.look = mythicRoleLook(role) || e.look;
            if (role && d.self) e.look = ActionCutscene.asSelf(playerLook);
            if (d.look) e.look = d.look;
        } else {
            /* Người của thời xưa hiện đúng hình người, không theo tên mà hóa thành thú */
            const boss = d.foe && typeof BOSSES !== 'undefined' ? BOSSES[d.foe] || (typeof WAY_FOES !== 'undefined' && BOSSES[WAY_FOES[d.foe]]) : null;
            const npc = d.npc ? NPCS[d.npc] : boss?.npc ? (typeof boss.npc === 'string' ? NPCS[boss.npc] : boss.npc) : null, kind = d.creature || boss?.kind || npc?.kind || null, look = d.look || npc?.look || (kind ? null : typeof defaultLook === 'function' ? defaultLook() : null), name = d.name || npc?.name || boss?.name || '';
            e = { id: `canh_${A.id}`, r: kind ? (boss ? 34 : 26) : 18, side: kind && !look ? 'foe' : 'player', noBar: true, boss: !!boss && !look, state: 'idle', facing: Math.PI / 2, flip: 1, statuses: [], hp: 1, maxHp: 1, elements: [], anim: { name: 'idle', t: 0 }, cooldowns: {}, look, kind, name: d.npc && d.canh !== undefined && look?.sprite ? '' : name, isNpc: !kind, showBar: false, ref: kind ? { name, kind, look, tier: 'Thường' } : null };
        }
        /* Người thường, thú con: không mang vòng cảnh giới sau đầu */
        if (d.tre && e.look) e.look = TamVoc.tre(e.look, d.tre);
        if (d.plain && e.look) e.look = { ...e.look, ringRealm: null, pham: 1 };
        e.goc = e.look; e.canh = undefined;
        map.ents.set(A.id, e);
        return e;
    }

    /* Cử chỉ: nghiêng, nhún, ngả quanh bàn chân, chồng lên tư thế sẵn có của hình */
    function gesture(st, speaking, now) {
        const a = st.act, k = a ? a.k : 0, sn = Math.sin(Math.PI * k), g = { rot: 0, x: 0, y: 0, sx: 1, sy: 1, state: null, lift: 0 };
        switch (a?.name) {
            case 'bow': { const q = Math.min(1, k / 0.3, (1 - k) / 0.3); g.rot = 0.42 * q; g.sy = 1 - 0.1 * q; break; }
            case 'nod': g.rot = 0.09 * Math.abs(Math.sin(k * Math.PI * 2)); g.y = 1.6 * Math.abs(Math.sin(k * Math.PI * 2)); break;
            case 'laugh': g.y = -3.2 * Math.abs(Math.sin(k * Math.PI * 5)); g.rot = -0.08 * sn; break;
            case 'shake': g.x = Math.sin(k * Math.PI * 6) * 2.4 * sn; break;
            case 'sigh': g.sy = 1 - 0.045 * sn; g.rot = 0.07 * sn; break;
            case 'step': g.x = 5 * sn; g.rot = 0.06 * sn; break;
            case 'start': g.x = -6 * sn; g.y = -5 * sn; g.rot = -0.1 * sn; break;
            case 'fall': { const q = 1 - (1 - k) * (1 - k); g.rot = -1.42 * q; g.y = -4 * q + Math.abs(Math.sin(k * Math.PI)) * -14 * (1 - q * 0.5); g.state = 'stagger'; break; }
            case 'float': g.lift = 26 * k + Math.sin(now / 620) * 4; break;
        }
        if (speaking && !a && !st.moving) g.y = -1.6 * Math.abs(Math.sin(now / 210));
        return g;
    }

    function angleOf(face, id, states, from) {
        if (typeof face === 'number') return face;
        const to = states[face];
        if (to && face !== id) return Math.atan2((to.y - from.y) * 0.8, to.x - from.x);
        return FACE[face] ?? Math.PI / 2;
    }

    /* Đưa trạng thái của kịch bản sang vật thể mà bộ vẽ của trận hiểu được */
    function pose(e, st) {
        let s = st.state || 'idle', type = null, cp = null;
        if (s === 'cast') { if (POSES.has(st.cast)) cp = st.cast; else type = st.cast || 'raise'; }
        else if (s === 'gesture') { s = `cast_${st.cast || 'finger'}`; }
        else if (s === 'hit') s = 'stagger';
        else if (s === 'sword') s = 'fly_sword';
        e.state = s; e.castType = type; e.castPose = cp;
    }

    /* Đạo cụ: vật của kho hình bản đồ (đá, mộ, thuyền, bàn ghế...). Có thể ẩn hiện, dời, rơi từ trên cao như người diễn */
    function drawProp(g, map, x, order, f) {
        const { d } = x.A, st = x.st, w = (d.w || 100) * st.scale * map.k, im = st.alpha > 0.01 && sceneryScaled(d.prop, d.v || 0, w, f.scale, !!d.flip);
        if (!im) return;
        const wx = map.x + st.x * map.k, wy = map.y + st.y * map.k, h = w * im.height / im.width, air = st.lift * map.k;
        g.save();
        g.globalAlpha *= st.alpha;
        if (!d.flat) sceneryShadow(g, wx, wy - 3, w * 0.5 * (1 + air / 900), w * 0.13, 0.34 * (1 - Math.min(0.7, air / 500)));
        g.drawImage(im, wx - w / 2, wy - h + (d.sink || 0) - air, w, h);
        g.restore();
        order.push({ id: x.id, x: wx, y: wy, h, air, scale: 1 });
    }

    function drawOne(f, g, map, x, now, speaking, order) {
        if (x.A.d.prop) return drawProp(g, map, x, order, f);
        const { A } = x, e = entity(map, A);
        /* Cảnh cũ cho ngã bằng tư thế 'dead': trên bản đồ thì nằm lại, không tan */
        const st = x.st.state === 'dead' || x.st.state === 'death' ? { ...x.st, state: 'idle', act: { name: 'fall', k: Math.min(1, (x.time - x.st.since) / 0.5) } } : x.st;
        if (st.alpha <= 0.01) return;
        const wx = map.x + st.x * map.k, wy = map.y + st.y * map.k, act = gesture(st, speaking, now), scale = A.d.creature || e.kind && !e.look || A.d.phapThan ? st.scale * map.k : TamVoc.nguoi(e.look), air = st.lift * map.k + act.lift;
        /* Bậc theo thời của cảnh, có thể đổi giữa chừng khi có người vừa lên bậc */
        if (st.canh !== e.canh) { e.canh = st.canh; e.look = ActionCutscene.withRing(e.goc, st.canh); }
        pose(e, st);
        if (act.state) e.state = act.state;
        e.x = wx; e.y = wy;
        e.facing = angleOf(st.face, A.id, x.states, st);
        const dir = Math.cos(e.facing) < -0.05 ? -1 : 1;
        /* Ngồi trên ngai, quỳ, khóc, cầm đồ: bộ hình của người có việc (nhipsong.js) có sẵn các dáng ấy */
        const calm = st.state === 'idle' || st.state === 'walk', art = st.state === 'sit' ? 'sit' : st.act?.name === 'kneel' ? 'bow' : calm && (st.act?.name === 'cry' || A.d.carry) ? (st.moving ? 'walk' : 'idle') : null;
        if (art && !(act.rot && art === 'sit') && !A.d.creature && !A.d.foe && NhipSong.units?.art) {
            const L = e.look || {}, u = m => Object.assign(m, { key: A.id, memo: m.memo || {}, seed: 2.4, scale: 1, moving: false, unit: { look: e.look, name: e.name, side: 'player', realmIndex: L.ringRealm ?? null, ref: { look: e.look, name: e.name } } });
            NhipSong.units.art.draw(g, Object.assign(map.sits[A.id] = u(map.sits[A.id] || {}), { x: wx, y: wy, face: art === 'sit' ? Math.PI / 2 : e.facing, pose: art, moving: art === 'walk', step: { rest: art === 'sit' ? A.d.seat ?? 8 : 0 }, carry: art === 'bow' ? null : A.d.carry || null, fx: st.act?.name === 'cry' ? 'khoc' : null, per: 1.2, ring: L.ringRealm ?? null }), now);
            g.restore();
            order.push({ id: A.id, x: wx, y: wy, h: (art === 'sit' ? 66 : art === 'bow' ? 44 : 78) * scale, air: art === 'sit' ? A.d.seat || 0 : 0, scale });
            return;
        }
        const flies = e.state === 'fly' || e.state === 'fly_sword';
        g.save();
        g.globalAlpha *= st.alpha * (A.d.mo || (map.truyenAm && A.d.npc && guiNgocGian(A.d.npc, state.location) ? 0.62 : 1)); /* tiếng và bóng hiện lên từ ngọc giản */
        if (air > 1 && !flies) { ActionSprites.shadow(g, wx, wy, 16 * scale * (1 - Math.min(0.6, air / 260)), 5.5 * scale, 0.24); e.dp = { lift: air }; } else e.dp = null;
        g.translate(wx + act.x * dir, wy + act.y - (flies ? Math.max(0, air - 60) : air));
        if (act.rot) g.rotate(act.rot * dir);
        if (act.sy !== 1) g.scale(1, act.sy);
        g.translate(-wx, -wy);
        e.tam = scale;
        f.drawEnt(g, e, now);
        g.restore();
        const h = (typeof ActionFx !== 'undefined' && ActionFx.headHeight(e)) || 76;
        order.push({ id: A.id, x: wx, y: wy, h, air, scale });
    }

    /* ---------- vẽ một khung ---------- */
    function screen(S, x, y) {
        const m = S.map, f = F();
        return [(m.x + x * m.k - m.view.x) * f.scale + S.shake[0], (m.y + y * m.k - m.view.y) * f.scale + S.shake[1]];
    }

    function fire(run, S, list, t) {
        const m = run.map, live = Object.fromEntries(list.map(x => [x.id, x.st]));
        run.plan.wfx.forEach((w, i) => {
            if (m.fired.has(i) || t < w.t0) return;
            m.fired.add(i);
            if (t - w.t0 > 0.3 || typeof ActionFx === 'undefined') return;
            const o = w.o, q = Array.isArray(o.at) ? { x: o.at[0], y: o.at[1] } : live[o.at] || { x: 0, y: 0 };
            const x = m.x + (q.x + (o.dx || 0)) * m.k, y = m.y + q.y * m.k - (o.up || 0) - (q.lift || 0) * m.k;
            try { ActionFx.spawn(w.kind, x, y, { ...o, at: undefined }); } catch (err) { console.warn(err); }
        });
    }

    function paint(run, S, list, t) {
        const m = run.map, f = F(), states = S.states, cam = S.cam;
        const speaker = run.plan.lines.find(l => t >= l.t0 && t < l.t1 && l.who)?.who, order = [];
        list.forEach(x => { x.states = states; x.time = t; });
        within(m, () => {
            const own = { fit: f.fit, updateCamera: f.updateCamera, collectUnits: f.collectUnits, drawHud: f.drawHud, minimapRing: f.minimapRing, drawSafeRings: f.drawSafeRings, label: f.label, player: f.player, loot: f.loot, foes: f.foes, areas: f.areas, projectiles: f.projectiles, cam: f.cam };
            const zones = zoneState.zones, bosses = zoneState.bosses, spots = sceneState.spots, activity = state.activity, bubble = sceneState.bubble, now = actionNow();
            const guide = typeof OpenMap !== 'undefined' ? OpenMap.guide : null, way = typeof ChiDuong !== 'undefined' ? ChiDuong.draw : null, sky = typeof ThienQuang !== 'undefined' ? ThienQuang.field : null, home = m.home;
            const me = m.ents.get(run.plan.order.find(id => run.plan.actors[id].d.player)), lead = me || m.ents.get(run.plan.order.find(id => !run.plan.actors[id].d.prop)) || f.player;
            f.now = Math.max(f.now, now);
            f.player = lead; f.loot = []; f.foes = []; f.areas = []; f.projectiles = [];
            zoneState.zones = []; zoneState.bosses = []; sceneState.spots = []; sceneState.bubble = null; state.activity = null;
            f.fit = function () { const ok = own.fit.call(this); if (!ok) return ok; const want = this.scale * cam.zoom * SAN_KHAU.zoom * (this.cssH < 480 ? 0.86 : 1); if (m.giu?.want !== want) m.giu = { want, scale: steady(this, want) }; this.scale = m.giu.scale; TamVoc.nhin(this.dpr * this.scale); this.viewWorldW = this.cssW / this.scale; this.viewWorldH = this.cssH / this.scale; return ok; };
            f.updateCamera = function () {
                const vw = this.viewWorldW, vh = this.viewWorldH, x = m.x + cam.x * m.k - vw / 2, y = m.y + cam.y * m.k - (m.k === 1 ? 34 : -46) - vh * (this.cssH < 480 ? 0.29 : SAN_KHAU.focusY);
                this.cam = m.view = { x: clamp(x, this.minX, Math.max(this.minX, this.maxX - vw)), y: clamp(y, this.minY, Math.max(this.minY, this.maxY + 160 - vh)) };
            };
            f.collectUnits = function (at) {
                const units = [];
                this.labelBoxes = [];
                (sceneState.decor || []).forEach(d => { if (d.kind !== 'block' && this.inView(d.x, d.y, Math.max(160, d.w || 0))) units.push({ y: d.y + (d.w ? d.foot * 0.4 : 0), draw: g => this.drawDecor(g, d, at) }); });
                if (owOn()) OpenWild.visible(this, 380, C => C.items.forEach(d => { if (d.kind !== 'block' && this.inView(d.x, d.y, Math.max(160, d.w || 0))) units.push({ y: d.y + (d.w ? d.foot * 0.4 : 0), draw: g => this.drawDecor(g, d, at) }); }));
                if (sceneState.room) PhuTrong.units(this, units, at);
                list.forEach(x => units.push({ y: m.y + x.st.y * m.k + (x.A.d.z || 0) * 1000, draw: g => drawOne(this, g, m, x, at, x.id === speaker, order) }));
                return units;
            };
            f.minimapRing = null;
            f.drawHud = f.drawSafeRings = f.label = () => { };
            if (guide) OpenMap.guide = () => { };
            if (way) ChiDuong.draw = () => { };
            /* Ánh sáng vẫn chạy, nhưng coi như chưa rời nơi đang đứng: không loang mực, không hiện tên vùng */
            if (sky) ThienQuang.field = (field, at) => { const id = field.locId; field.locId = home; try { sky.call(ThienQuang, field, at); } finally { field.locId = id; } };
            try {
                f.fit();
                f.updateCamera();
                fire(run, S, list, t);
                f.draw();
            } finally {
                Object.assign(f, own);
                zoneState.zones = zones; zoneState.bosses = bosses; sceneState.spots = spots; sceneState.bubble = bubble; state.activity = activity;
                if (guide) OpenMap.guide = guide;
                if (way) ChiDuong.draw = way;
                if (sky) ThienQuang.field = sky;
            }
        });
        m.painted = true;
        S.s = f.scale * m.k;
        S.shake = [0, 0];
        const sh = run.plan.shakes.find(q => t >= q.t0 && t < q.t1);
        if (sh && !m.fired.has(sh) && typeof ActionFx !== 'undefined') { m.fired.add(sh); ActionFx.shake(Math.min(16, sh.mag * 1.1)); }
        order.forEach(q => {
            const x = (q.x - m.view.x) * f.scale, y = (q.y - m.view.y) * f.scale, h = q.h * f.scale, up = q.air * f.scale;
            S.where[q.id] = { x, y: y - up, top: y - up - h, chest: [x, y - up - h * 0.55], scale: q.scale * f.scale };
        });
    }

    return { open, close, paint, screen, settled, usable, within, near, room, spotOf, solid };
})();

if (typeof window !== 'undefined') window.SanKhau = SanKhau;
