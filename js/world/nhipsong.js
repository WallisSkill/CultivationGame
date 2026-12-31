/* ===========================================================
   NHỊP SỐNG — người ở mỗi nơi có việc, có giờ giấc: đào mỏ theo ca, luyện võ, quét sân, đổi gác, bái nhập...
   Không ai đứng không: mỗi người (actor) có when(giờ) -> khóa, plan[khóa] -> chuỗi bước lặp lại.
   Bước: { go: [x, y], v, carry, run } đi tới · { do: tư thế, s: giây, face, per, sync, say, carry, fx } làm tại chỗ. go kèm fly: 1 thì ngự kiếm bay thẳng (tự đặt a.lift)
         { q: hàng } xếp hàng tới lượt · { fn } gọi một lần. Người có follow thì đi sau vết chân người dẫn.
   Thêm cho từng người: free (đi thẳng, không né nước và vật), under/over(g, a, x, y, dir, now) vẽ thêm trước/sau người, carry là hàm (g, x, y, dir, now, sw, a).
         do: 'tend' là lúi húi làm tay không (người đeo kiếm mà 'work' thì thành vung kiếm).
         rest (kèm do sit, lie): kê cao bao nhiêu khi ngồi ghế, nằm giường; vẫn xếp lớp theo chân. chan: màu chăn đắp khi nằm. Trong gian có room.path thì đi vòng qua đồ đạc.
   Giờ lấy từ ThienQuang.hour() (24 phút thật = một ngày, mọi người chơi cùng giờ). Bố trí từng loại nơi ở nhipsong_noi.js.
=========================================================== */
const NhipSong = (() => {
    const WALK = 66, SEE = 1500, TALK = 520, NAME = 150;
    const actors = [], props = [], doors = [], hitRaw = sceneDecorHit;
    let waitAt = 0, mute = false, key = null, grid = null, last = 0, talkAt = 0, pathAt = 0, rand = Math.random, clock = 0;
    const makers = [];
    const pick = l => l[Math.floor(rand() * l.length)], val = (v, a) => (typeof v === 'function' ? v(a) : v);
    const hour = () => ThienQuang.hour(), within = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);
    const canh = () => Math.floor(((hour() + 1) % 24) / 2);
    const F = () => ActionField;

    /* ---------- chỗ đứng ---------- */
    const free = (x, y, pad = 14) => x > 70 && y > 70 && x < SCENE_W - 70 && y < SCENE_H - 70 && !hitRaw(x, y, pad);
    function spot(x, y, pad = 14) {
        for (let i = 0; i < 90; i++) { const a = i * 2.4, d = 13 * Math.sqrt(i), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (free(X, Y, pad)) return [X, Y]; }
        return [x, y];
    }
    /* Khoảng trống w x h gần điểm mong muốn: không đè nhà, cây, bệ, người có sẵn, khu đã chia */
    const taken = [];
    function area(px, py, w, h, reach = 1100) {
        const spots = sceneState.spots, lairs = sceneState.room ? [] : (zoneState.zones || []).filter(z => !z.wild), clash = (x, y) => lairs.some(z => Math.abs(z.x - x) < w / 2 + (z.r || 100) + 50 && Math.abs(z.y - y) < h / 2 + (z.r || 100) + 50) || taken.some(t => Math.abs(t.x - x) < (t.w + w) / 2 + 24 && Math.abs(t.y - y) < (t.h + h) / 2 + 24) || spots.some(s => Math.abs(s.x - x) < w / 2 + 62 && Math.abs(s.y - y) < h / 2 + 56);
        let best = null, score = 0.8;
        for (let i = 0; i < 520; i++) {
            const a = i * 2.4, d = 48 * Math.sqrt(i); if (d > reach) break;
            const x = px + Math.cos(a) * d, y = py + Math.sin(a) * d * 0.7; if (x < w / 2 + 90 || y < h / 2 + 90 || x > SCENE_W - w / 2 - 90 || y > SCENE_H - h / 2 - 60 || clash(x, y)) continue;
            let ok = 0, n = 0; for (let X = -w / 2; X <= w / 2; X += Math.min(46, w / 3)) for (let Y = -h / 2; Y <= h / 2; Y += Math.min(46, h / 3)) { n++; if (free(x + X, y + Y, 12)) ok++; }
            const s = ok / n - d / 6000; if (s > score) { score = s; best = { x, y, w, h }; if (ok === n) break; }
        }
        if (best) taken.push(best);
        return best;
    }

    /* ---------- dựng ---------- */
    const kid = () => `ns${actors.length}`;
    function actor(o) {
        const a = { id: kid(), x: 0, y: 0, face: Math.PI / 2, pose: 'idle', seed: rand() * 9, scale: 1, memo: {}, key: null, i: -1, path: null, trail: [], when: () => 'x', ...o };
        if (a.look?.goc) a.look = hopVai(a.look, a.name, a.scale);
        a.ring = capVai(a.ring, currentLocation().world);
        a.unit = { look: a.look, name: a.name, side: 'player', realmIndex: a.ring ?? null, ref: { look: a.look, name: a.name, realmIndex: a.ring ?? 0, realmStage: 1 } };
        actors.push(a); return a;
    }
    function prop(kind, x, y, w, o = {}) { const p = { kind, x, y, w, ...o }; props.push(p); return p; }
    function queue(at, time, done) { return { list: [], at, time, done, t: 0 }; }
    /* Đám đông không ai giống ai: dáng trơn (dân thường, vong hồn, quỷ sai) lần lượt thay bằng một trong các bộ tranh kh_ cùng vai.
       Người mang tên bộ tranh đủ đuôi _m/_f, người có nghề riêng và trẻ con (scale nhỏ, xem actor) giữ dáng gốc. */
    const KH = l => l.split(' ').map(k => k && `npc_kh_${k}`);
    const DAM = {
        out_peasant_m: KH(' ganh nong_gia'), out_peasant_f: KH(' thieu_phu ba_lao co_gai'),
        out_wraith_m: KH(' hon_nong hon_si hon_binh hon_thuong hon_tre'), out_wraith_f: KH(' hon_tang hon_ba hon_dau'), foe_quy_sai: KH(' hac_vo_thuong')
    };
    /* Khách qua đường ở Giới trên (không phải đệ tử mặc áo tông): NhipSong.khach đổi một phần sang người có dáng riêng. Cửa ngục Âm Giới thì ngục tốt là đầu trâu mặt ngựa */
    const DU_KHACH = { out_dao_m: KH(' tien_ong  dao_si'), out_scholar_m: KH(' tho_sinh  hoa_thuong'), out_martial_m: KH(' kiem_khach'), out_martial_f: KH(' nu_hiep'), out_dancer_f: KH(' tien_tu cam_nuong'), out_scholar_f: KH('  cam_nuong') }, NGUC_AM = KH('nguu_dau ma_dien');
    const doi = (l, d) => { const goc = l.goc || l.sprite, i = luot[goc] = (luot[goc] ?? -1) + 1, sprite = d[i % d.length]; return sprite ? { ...l, sprite, goc } : l; };
    const khach = l => (DU_KHACH[l.sprite] ? doi(l, DU_KHACH[l.sprite]) : l);
    /* Dân thường có tên thì hình phải hợp tên: [tên, hình nam, hình nữ]; không rơi vào mục nào thì giữ dáng gốc. Trẻ con cũng giữ dáng gốc */
    const TEN_KH = [[/tiểu nhị|bếp|hỏa đầu|nhào|quán|cháo|bánh/i, 'tieu_nhi', 'thieu_phu'], [/^bà|lão bà/i, 'nong_gia', 'ba_lao'], [/lão|nông|già/i, 'nong_gia', 'ba_lao'], [/gánh|phu |khiêng|khuân|bốc|vác/i, 'ganh', 'thieu_phu'], [/cô |thôn nữ|thiếu nữ/i, 'tieu_nhi', 'co_gai'], [/mẹ|vợ|thím|bán/i, 'ganh', 'thieu_phu']];
    const TEN_HON = [[/tướng|lính|binh/i, 'hon_binh'], [/thư sinh|sĩ|học trò/i, 'hon_si'], [/nông/i, 'hon_nong'], [/phụ|dâu|vợ|nàng/i, 'hon_dau'], [/^bà|lão bà/i, 'hon_ba'], [/buôn|thương/i, 'hon_thuong'], [/ngưu đầu/i, 'nguu_dau'], [/mã diện/i, 'ma_dien']];
    function hopVai(l, name, scale) {
        let sprite = l.sprite;
        if (scale < 0.95) sprite = l.goc;
        else if (name && l.goc.startsWith('out_peasant')) { const t = TEN_KH.find(q => q[0].test(name)); sprite = t ? `npc_kh_${t[l.body === 'f' ? 2 : 1]}` : l.goc; }
        else if (name && /^(out_wraith|foe_nguc_tot)/.test(l.goc)) { const t = TEN_HON.find(q => q[0].test(name)); if (t) sprite = `npc_kh_${t[1]}`; }
        return { ...l, sprite };
    }
    const luot = {};
    function look(sprite, body, robe, hair = '#1b1b22', trim = '#d8c8a0', sash = '#5a4a3a', extra = {}) {
        const du = /_(m|f)$/.test(sprite), goc = du || /^foe_|^npc_/.test(sprite) ? sprite : `${sprite}_${body}`, d = du || extra.skin ? null : goc === 'foe_nguc_tot' ? currentLocation().world === 'am' && NGUC_AM : DAM[goc], i = d ? luot[goc] = (luot[goc] ?? -1) + 1 : 0, khac = d && d[i % d.length];
        return { body, sprite: khac || goc, robe, hair, trim, sash, skin: '#f2cfae', eyes: '#2b1b12', hairStyle: 0, ...extra, ...(d && { goc }) };
    }

    function reset() {
        const Q = typeof sceneryQuality === 'function' && sceneryQuality().light, room = sceneState.room;
        actors.length = props.length = doors.length = taken.length = 0; solids = []; mute = false; for (const k in luot) delete luot[k];
        const loc = currentLocation(); rand = sceneryRand(hashText(`${loc.id}|${room ? room.id : ''}`) % 99991);
        const N = { loc, room, light: !!Q, rand, pick, area, spot, free, actor, prop, queue, look, within, hour, canh, doors, taken, quiet: () => { mute = true; }, P: room ? null : scenePlaza(loc), many: n => Math.max(1, Math.round(n * (Q ? 0.6 : 1))) };
        /* Cõi không có ai ở (Thánh Giới chỉ có Lục Thánh): không dựng người đi lại, kể cả trong điện */
        if (!vangNguoi(loc.world)) for (const m of makers) try { if (m(N) === true) break; } catch (err) { console.warn('NhipSong', err); }
        const h = hour(); actors.forEach(a => settle(a, h));
        settleSolids();
    }
    /* Vào giữa chừng thì ai cũng đang dở việc, không phải vừa bắt đầu */
    function settle(a, h) {
        if (a.follow) { a.x = a.follow.x; a.y = a.follow.y; return; }
        a.key = a.when(h, a); a.fresh = false; a.steps = val(a.plan[a.key], a) || [{ do: 'idle', s: 3 }];
        const goes = a.steps.map((s, i) => (s.go ? i : -1)).filter(i => i >= 0), n = Math.floor(rand() * a.steps.length);
        const g = goes.filter(i => i <= n).pop() ?? goes[goes.length - 1], at = g == null ? a.home : val(a.steps[g].go, a);
        if (at) { a.x = at[0]; a.y = at[1]; }
        a.i = n - 1; next(a); if (a.left) a.left *= rand();
    }

    /* ---------- mỗi nhịp ---------- */
    function say(a, text, force) {
        const p = F().player, t = performance.now(); if (!p || !force && (t - talkAt < 1500 || Math.hypot(p.x - a.x, p.y - a.y) > TALK)) return;
        talkAt = t; a.bubble = Array.isArray(text) ? text[Math.floor(Math.random() * text.length)] : text; a.bubbleTo = t + 2600 + a.bubble.length * 42;
    }
    function next(a) {
        for (let guard = 0; guard < 8; guard++) {
            a.i++;
            if (!a.steps || a.i >= a.steps.length) { a.steps = val(a.plan[a.key], a) || [{ do: 'idle', s: 3 }]; a.fresh = false; a.i = 0; }
            const s = a.step = a.steps[a.i]; a.path = null; a.fx = s.fx || null; a.carry = s.carry ?? null;
            if (s.fn) { s.fn(a); if (!s.go && !s.do && !s.q) continue; }
            if (s.say && Math.random() < (s.p ?? 0.5)) say(a, val(s.say, a));
            if (s.go) { a.to = val(s.go, a); a.pose = s.fly ? 'fly' : 'walk'; return; }
            if (s.q) { if (!s.q.list.includes(a)) s.q.list.push(a); a.pose = 'idle'; return; }
            a.pose = s.do; a.left = (s.s || 3) * (s.fix ? 1 : 0.8 + Math.random() * 0.4); a.per = s.per || 1.2; a.sync = !!s.sync; if (s.face != null) a.face = val(s.face, a); return;
        }
    }
    const clear = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 26); for (let i = 1; i < n; i++) if (hitRaw(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 9)) return false; return true; };
    function route(a, x, y) {
        if (sceneState.room?.path) return sceneState.room.path(a.x, a.y, x, y);
        if (a.free) return [[x, y]];
        const p = F().player; if (a.pose === 'fly' || sceneState.room || clear(a.x, a.y, x, y) || !p || Math.hypot(p.x - a.x, p.y - a.y) > SEE) return [[x, y]];
        const t = performance.now(); if (t - pathAt < 120) return null;
        pathAt = t; const r = OpenWorld.innerPath(a.x, a.y, x, y, 14); return r.ok ? r.pts.filter((_, i, l) => i % 2 === 1 || i === l.length - 1) : [[x, y]];
    }
    /* Trả true khi đã tới */
    function walk(a, x, y, v, dt) {
        if (!a.path || a.path.for !== `${x | 0},${y | 0}`) { const r = route(a, x, y); if (!r) { a.moving = false; return false; } a.path = r; a.path.for = `${x | 0},${y | 0}`; }
        let left = v * dt;
        while (a.path.length && left > 0) {
            const [X, Y] = a.path[0], d = Math.hypot(X - a.x, Y - a.y);
            if (d <= left) { a.x = X; a.y = Y; left -= d; a.path.shift(); } else { a.face = Math.atan2(Y - a.y, X - a.x); a.x += (X - a.x) / d * left; a.y += (Y - a.y) / d * left; left = 0; }
        }
        a.moving = a.path.length > 0; return !a.moving;
    }
    function trail(a) { const t = a.trail, l = t[0]; if (!l || Math.hypot(l[0] - a.x, l[1] - a.y) > 7) { t.unshift([a.x, a.y]); if (t.length > 90) t.pop(); } }
    function tick(a, dt, h) {
        if (a.tick) a.tick(a, dt, h);
        if (a.follow) {
            const L = a.follow, q = L.trail[Math.min(L.trail.length - 1, Math.round(a.gap / 7))]; if (!q) return;
            const d = Math.hypot(q[0] - a.x, q[1] - a.y); a.moving = d > 3 && L.moving; if (d > 260) { a.x = q[0]; a.y = q[1]; } else if (d > 1) { const k = Math.min(1, dt * 7); if (d > 3) a.face = Math.atan2(q[1] - a.y, q[0] - a.x); a.x += (q[0] - a.x) * k; a.y += (q[1] - a.y) * k; }
            a.pose = a.moving ? 'walk' : L.hold?.(a) || (L.pose === 'walk' ? 'idle' : L.pose); a.hide = L.hide; if (!a.moving) { a.face = L.face; a.per = L.per; a.sync = L.sync; } return;
        }
        const k = a.when(h, a); if (k !== a.key) { if (a.step?.q) { const l = a.step.q.list, i = l.indexOf(a); if (i >= 0) l.splice(i, 1); } a.key = k; a.fresh = true; a.steps = null; next(a); }
        const s = a.step; a.hide = s.do === 'hide';
        if (s.go) { if (walk(a, a.to[0], a.to[1], WALK * (s.v || 1) * (a.pace || 1), dt)) next(a); if (a.lead) trail(a); return; }
        if (s.q) {
            const Q = s.q, i = Q.list.indexOf(a); if (i < 0) { next(a); return; }
            const [x, y, f] = Q.at(i), there = walk(a, x, y, WALK * 0.85, dt); a.pose = a.moving ? 'walk' : 'idle'; if (there && f != null) a.face = f; if (a.lead) trail(a);
            if (!i && there) { Q.t += dt; if (Q.t > Q.time) { Q.t = 0; Q.list.shift(); Q.done?.(a); next(a); } } return;
        }
        a.moving = false; a.left -= dt; if (a.left <= 0) next(a); if (a.lead) trail(a);
    }

    /* ---------- vẽ ---------- */
    const TAU = Math.PI * 2;
    function poseAt(a, now) {
        const t = now / 1000 + (a.sync ? 0 : a.seed), P = a.pose;
        if (P !== 'fly' && (a.moving || P === 'walk')) return { pose: 'walk', t: t * (a.pace || 1) };
        if (P === 'work') { const q = (t % a.per) / a.per; return q < 0.62 ? { pose: 'attack', t: q / 0.62 * 0.299 } : { pose: 'idle', t: 0 }; }
        if (P === 'sit') return { pose: 'meditate', t };
        if (P === 'bow') return { pose: 'death', t: 0.36 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.5)) };
        if (P === 'hit') return { pose: 'hit', t: t % 0.24 };
        if (P === 'raise') return { pose: 'cast', t };
        if (P === 'fly') return { pose: 'idle', t };
        return { pose: 'idle', t };
    }
    function carryArt(g, a, x, y, dir, now) {
        const c = a.carry, ink = SCENERY_INK, sw = a.moving ? Math.sin(now / 95 + a.seed) * 1.6 : 0, L = SCENERY_PEN.line; g.lineCap = 'round';
        if (typeof c === 'function') { c(g, x, y, dir, now, sw, a); return; }
        if (c === 'ganh' || c === 'ganhnuoc') {
            L(g, [[x - 34, y - 39 + sw], [x, y - 43], [x + 34, y - 39 - sw]], ink, 5); L(g, [[x - 34, y - 39 + sw], [x, y - 43], [x + 34, y - 39 - sw]], '#a87c4a', 3);
            for (const s of [-1, 1]) { const X = x + s * 33, Y = y - 39 - s * sw; L(g, [[X, Y], [X - 6, Y + 17], [X, Y], [X + 6, Y + 17]], '#4a3826', 1.2); sceneryPoly(g, [[X - 8, Y + 17], [X + 8, Y + 17], [X + 6.4, Y + 30], [X - 6.4, Y + 30]], c === 'ganh' ? '#a8804a' : '#7a5638', 1.6); g.fillStyle = c === 'ganh' ? '#8fd4ff' : '#5ab0dc'; g.beginPath(); g.ellipse(X, Y + 17, 7, 2.4, 0, 0, TAU); g.fill(); g.stroke(); }
        } else if (c === 'cui') {
            L(g, [[x - 32, y - 40 + sw], [x, y - 43], [x + 32, y - 40 - sw]], ink, 5); L(g, [[x - 32, y - 40 + sw], [x, y - 43], [x + 32, y - 40 - sw]], '#a87c4a', 3);
            for (const s of [-1, 1]) { const X = x + s * 31, Y = y - 32 - s * sw; for (let i = 0; i < 5; i++) { const o = (i - 2) * 3.6, h = 15 + (i * 7) % 5; L(g, [[X + o, Y - h * 0.5], [X + o * 0.8, Y + h]], ink, 5); L(g, [[X + o, Y - h * 0.5], [X + o * 0.8, Y + h]], ['#8a6238', '#a87c4a', '#74502c'][i % 3], 3.2); } L(g, [[X - 10, Y + 4], [X + 10, Y + 4]], '#d8c08c', 2); }
        } else if (c === 'sot') {
            const X = x - dir * 11, Y = y - 32 + sw * 0.4; sceneryPoly(g, [[X - 10, Y - 9], [X + 10, Y - 9], [X + 7.4, Y + 12], [X - 7.4, Y + 12]], '#97703f', 1.7); for (const k of [-3, 3]) L(g, [[X - 9 + k * 0.2, Y + k], [X + 9 - k * 0.2, Y + k]], 'rgba(50,30,14,.6)', 1.1);
            for (const [i, h] of [[-6, 7], [0, 11], [6, 8]]) sceneryPoly(g, [[X + i - 3.4, Y - 8], [X + i, Y - 8 - h], [X + i + 3.4, Y - 8]], '#9fe2ff', 1.1);
        } else if (c === 'bao') { const X = x - dir * 8, Y = y - 40 + sw * 0.4; g.fillStyle = '#b79a6a'; g.strokeStyle = ink; g.lineWidth = 1.7; g.beginPath(); g.ellipse(X, Y, 13, 9, -dir * 0.3, 0, TAU); g.fill(); g.stroke(); L(g, [[X - 5, Y - 4], [X + 4, Y - 5]], 'rgba(255,244,214,.5)', 1.6); }
        else if (c === 'sach' || c === 'cuon') { const X = x + dir * 10, Y = y - 30; sceneryPoly(g, [[X - 7, Y - 3], [X, Y], [X + 7, Y - 3], [X + 7, Y + 5], [X, Y + 8], [X - 7, Y + 5]], c === 'sach' ? '#f2e8cc' : '#e8d49a', 1.4); L(g, [[X, Y], [X, Y + 8]], ink, 1); }
        else if (c === 'khay') { const X = x + dir * 13, Y = y - 32; g.fillStyle = '#7a3a26'; g.strokeStyle = ink; g.lineWidth = 1.4; g.fillRect(X - 10, Y, 20, 3.4); g.strokeRect(X - 10, Y, 20, 3.4); for (const k of [-5, 4]) { g.fillStyle = '#eef2ea'; g.beginPath(); g.ellipse(X + k, Y - 2, 3.4, 2.8, 0, 0, TAU); g.fill(); g.stroke(); } }
        else if (c === 'den') { const X = x + dir * 15, Y = y - 24 + sw; L(g, [[x + dir * 6, y - 34], [X, Y - 9]], '#5a3a22', 2); SCENERY_PEN.glow(g, X, Y, 46, '255,190,100', 0.62); g.fillStyle = '#ffcf7a'; g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.ellipse(X, Y, 5.4, 7, 0, 0, TAU); g.fill(); g.stroke(); }
        else if (c === 'bat') { const X = x + dir * 9, Y = y - 29; g.fillStyle = '#e8e2d2'; g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.arc(X, Y, 5, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
    }
    function draw(g, a, now) {
        const S = ActionSprites; let fig = S.figureOf(a.unit, now); if (!fig) return;
        const human = fig.type === 'char', giant = human ? TamVoc.nguoi(fig.look) : 1; if (human && TamVoc.laTre(a.scale)) fig = { ...fig, look: TamVoc.tre(fig.look, TamVoc.laTre(a.scale)) };
        const dir = Math.cos(a.face) < -0.05 ? -1 : 1, sn = Math.sin(a.face), seat = !a.moving && (a.pose === 'sit' || a.pose === 'lie') ? a.step?.rest || 0 : 0, z = (a.lift || 0) + seat, tend = a.pose === 'tend' && !a.moving ? Math.max(0, Math.sin((now / 1000 + a.seed) * 6.283 / a.per)) : 0, x = a.x + dir * tend * 1.6, y = a.y - z - tend * 2.2;
        const lie = a.pose === 'lie' && !a.moving, p = lie ? { pose: 'idle', t: 0 } : poseAt(a, now);
        const band = p.pose === 'meditate' || lie ? 'front' : sn < -0.72 ? 'back' : sn > 0.6 ? 'front' : 'side';
        let rec = S.frameFor(fig, { state: a.pose === 'fly' && a.moving ? 'fly_sword' : p.pose, t: p.t, facing: `${a.pose === 'fly' && a.moving && Math.abs(sn) < 0.93 ? 'side' : band}-${dir < 0 ? 'left' : 'right'}` }); if (!rec) return;
        /* k: cỡ hình do TamVoc quyết định; bong: bóng đổ, chăn đắp, đồ mang theo dáng người */
        const k = human ? giant : TamVoc.thu(rec, a.scale), bong = human ? giant * TamVoc.NGUOI / 62 * (TamVoc.laTre(a.scale) ? 0.85 : 1) : a.scale;
        if (a.pose === 'fly') rec = DangBay.uon(rec, 'kiem', a.moving ? 1 : 0.2);
        if (!seat) S.shadow(g, a.x, a.y, (lie ? 34 : 17) * bong * (1 - Math.min(0.5, z / 500)), 6 * bong, z ? 0.22 : 0.32);
        if (lie) { g.save(); g.translate(x - 32, y - 5); g.rotate(-Math.PI / 2); g.scale(-1, 1); S.drawFrame(g, rec, 0, 0, { scale: k }); g.restore(); if (a.step?.chan) quilt(g, x, y, bong, a.step.chan, now / 1000 + a.seed); if (now % 5200 < 2600) F().label(g, 'z z', x - 34, y - 26 - (now % 2600) / 260, '#cfe0f0', 11); return; }
        if (a.pose === 'fly') { const c = '#dff2ff', w = 34; SCENERY_PEN.glow(g, x, y + 3, 54, '170,220,255', 0.6); sceneryPoly(g, [[x - w * dir, y - 1], [x + (w - 10) * dir, y - 4], [x + (w + 8) * dir, y + 1], [x + (w - 10) * dir, y + 5], [x - w * dir, y + 3]], c, 1.6); }
        a.under?.(g, a, x, y, dir, now);
        const back = a.carry && band === 'back'; if (a.carry && !back && a.carry === 'sot') TamVoc.theo(g, x, y, () => carryArt(g, a, x, y, dir, now));
        const ring = a.ring != null && typeof LinhQuang !== 'undefined' ? () => LinhQuang.behind(g, fig.look, rec, x, y, k, now, { me: false, memo: a.memo }) : null, over = ring && LinhQuang.overBack(rec);
        if (ring && !over) ring();
        S.drawFrame(g, rec, x, y, { scale: k, alpha: a.alpha }); if (over) ring();
        if (a.carry && (back || a.carry !== 'sot')) TamVoc.theo(g, x, y, () => carryArt(g, a, x, y, dir, now));
        if (a.chain) { g.strokeStyle = '#2a2c34'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 6, y - 3); g.quadraticCurveTo(x, y + 4, x + 7, y - 2); g.stroke(); g.strokeStyle = '#8d97a6'; g.lineWidth = 1.1; g.stroke(); }
        if (a.over) TamVoc.theo(g, x, y, () => a.over(g, a, x, y, dir, now, rec));
        if (a.fx && !a.moving && FX[a.fx]) TamVoc.theo(g, x, y, () => FX[a.fx](g, a, x, y, dir, now));
        const me = F().player, d = me ? Math.hypot(me.x - a.x, me.y - a.y) : 999; a.headH = rec.height * k;
        if (a.name && d < (a.nameR || NAME) && !(a.bubble && now < a.bubbleTo) && (!F().nameOnly || !F().nameOnly.x)) F().label(g, a.name, x, y - rec.height * k - 8, '#cfc6b0', 11);
        if (a.bubble && now < a.bubbleTo) F().bubble(g, x, y - rec.height * k - 14, a.bubble); else a.bubble = null;
    }
    /* Chăn đắp ngang người đang nằm, phập phồng theo hơi thở */
    function quilt(g, x, y, k, c, t) { const b = Math.sin(t * 1.9) * 1.2, l = x - 32 - 47 * k, q = x - 27, m = y - 5; g.beginPath(); g.moveTo(l, m - 15 * k - b); g.quadraticCurveTo((l + q) / 2, m - 21 * k - b, q, m - 14 * k); g.lineTo(q + 2, m + 14 * k); g.quadraticCurveTo((l + q) / 2, m + 18 * k, l - 2, m + 15 * k); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 1.7; g.stroke(); g.fillStyle = 'rgba(255,246,222,.75)'; g.fillRect(l - 1, m - 14 * k - b, 7, 28 * k); g.strokeStyle = 'rgba(20,12,20,.25)'; g.lineWidth = 1.2; for (const s of [0.42, 0.68]) { g.beginPath(); g.moveTo(l + (q - l) * s, m - 16 * k); g.lineTo(l + (q - l) * s, m + 15 * k); g.stroke(); } }
    /* Hiệu ứng theo nhịp tay làm */
    const beatOf = (a, now) => ((now / 1000 + (a.sync ? 0 : a.seed)) % a.per) / a.per;
    const FX = {
        spark(g, a, x, y, dir, now) { const q = beatOf(a, now); if (q < 0.36 || q > 0.72) return; const k = (q - 0.36) / 0.36, X = x + dir * 42, Y = y - 30; SCENERY_PEN.glow(g, X, Y, 22 * (1 - k), '180,232,255', 0.8 * (1 - k)); for (let i = 0; i < 6; i++) { const s = i * 1.05 + a.seed; g.fillStyle = i % 2 ? '#e8f8ff' : '#8a8496'; g.globalAlpha = 1 - k; g.fillRect(X + Math.cos(s) * 26 * k * -dir - 1.4, Y - Math.sin(s * 1.7) * 16 * k + 30 * k * k, 3, 3); } g.globalAlpha = 1; },
        forge(g, a, x, y, dir, now) { const q = beatOf(a, now); if (q < 0.36 || q > 0.72) return; const k = (q - 0.36) / 0.36, X = x + dir * 40, Y = y - 26; SCENERY_PEN.glow(g, X, Y, 30 * (1 - k), '255,170,80', 0.9 * (1 - k)); g.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) { const s = i * 0.72 + a.seed; g.fillStyle = i % 2 ? '#fff0b0' : '#ff9a3a'; g.fillRect(X + Math.cos(s) * 34 * k, Y - Math.abs(Math.sin(s)) * 26 * k + 24 * k * k, 2.6, 2.6); } g.globalAlpha = 1; },
        dust(g, a, x, y, dir, now) { const q = beatOf(a, now); if (q < 0.3 || q > 0.9) return; const k = (q - 0.3) / 0.6; for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(214,196,150,${0.42 * (1 - k)})`; g.beginPath(); g.ellipse(x + dir * (30 + k * 30 + i * 7), y - 3 - k * 8 - i % 2 * 5, 5 + k * 7, 3 + k * 4, 0, 0, TAU); g.fill(); } if (Math.floor(now / a.per / 1000) % 2) { g.fillStyle = '#a8803a'; g.fillRect(x + dir * (34 + k * 32), y - 6 - Math.sin(k * 3.1) * 14, 4, 2.4); } },
        khoc(g, a, x, y, dir, now) { const h = TamVoc.NGUOI * (a.pose === 'bow' ? 0.42 : 0.72); for (let i = 0; i < 4; i++) { const k = (now / 900 + i / 4 + a.seed) % 1, s = i % 2 ? 1 : -1; g.fillStyle = `rgba(150,215,255,${0.95 * (1 - k)})`; g.beginPath(); g.ellipse(x + dir * 4 + s * (5 + k * 9), y - h - Math.sin(k * 2.6) * 7 + k * 20, 1.7, 2.6, 0, 0, TAU); g.fill(); } },
        splash(g, a, x, y, dir, now) { const k = (now / 900 + a.seed) % 1; g.strokeStyle = `rgba(190,232,255,${0.8 * (1 - k)})`; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x + dir * 30, y - 2, 6 + k * 16, 3 + k * 7, 0, 0, TAU); g.stroke(); },
        qi(g, a, x, y, dir, now) { for (let i = 0; i < 5; i++) { const k = (now / 2400 + i / 5 + a.seed) % 1, s = i * 1.26 + a.seed; g.fillStyle = `rgba(200,240,255,${Math.sin(k * 3.14) * 0.75})`; g.beginPath(); g.arc(x + Math.cos(s) * 46 * (1 - k), y - 26 + Math.sin(s) * 26 * (1 - k), 2, 0, TAU); g.fill(); } }
    };

    function units(field, out, now) {
        const g = sceneState.decorGrid, k = `${state.location}|${sceneState.room ? sceneState.room.id : ''}`;
        if (sceneState.locId !== state.location || OpenWorld.pocket) return;
        /* Chờ chia xong lãnh địa quái rồi mới đặt người, kẻo quái đi lạc vào giữa buổi giảng đạo */
        if (!sceneState.room && zoneState.locId !== state.location && (waitAt = waitAt || now) + 1500 > now) return;
        waitAt = 0;
        if (k !== key || g !== grid) { key = k; grid = g; last = now; reset(); }
        const dt = Math.min(0.12, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
        /* Nơi đã có người của nhịp sống thì bỏ khách qua đường đứng không của events.js */
        if (mute && FieldEvents.ambient?.npcs.length) FieldEvents.ambient.npcs.length = 0;
        const h = hour(), p = field.player;
        actors.forEach(a => { tick(a, dt, h); });
        actors.forEach(a => { if (!a.hide && field.inView(a.x, a.y - (a.lift || 0), 90)) out.push({ y: a.y + (a.lift > 30 ? 1e4 : 0), draw: q => draw(q, a, now) }); });
        props.forEach(o => {
            if (o.show && !o.show(h)) return; if (!field.inView(o.x, o.y, (o.w || 100) + 40)) return;
            out.push({ y: o.flat ? -1e9 : o.y + (o.up || 0), draw: q => {
                if (o.draw) return o.draw(q, o, now);
                const im = sceneryScaled(o.kind, o.v || 0, o.w, field.scaleNow || 1, o.flip, o.f || ''); if (!im) return; const H = o.w * im.height / im.width;
                if (!o.flat) sceneryShadow(q, o.x + o.w * 0.07, o.y - o.w * 0.04, o.w * 1.2, o.w * 0.36, 0.45); q.drawImage(im, o.x - o.w / 2, o.y - H + (o.foot || 0), o.w, H);
                if (o.name && p && Math.hypot(p.x - o.x, p.y - o.y) < 190) field.label(q, o.name, o.x, o.y + 16, '#e8dcc4', 12);
            } });
        });
    }
    /* Cho NhipSong.habit (nhipsong_thanh.js) mượn nét vẽ: người đứng tại chỗ cầm đồ, nằm, quỳ */
    units.art = { draw, carry: carryArt };
    /* Bàn, lò, giá, lều: người chơi và quái đi vòng qua. Vật có điểm bấm sát mép (vỉa quặng) hoặc sạp có người đứng trong thì thôi */
    const HARD = /^(tl_(gia|moc|ban|da|lo|ren|cui|coc)|mo_(dong|can|kho|noi|bang|vai)|troi_(leu|gia|trong|kiemke|xetu)|nsxe|nskien|phu_(anthu|giasach|ruong))$/;
    let solids = [];
    const settleSolids = () => { solids = sceneState.room ? [] : props.filter(o => !o.flat && !o.show && HARD.test(o.kind)).map(o => ({ x: o.x, y: o.y - o.w * 0.1, rx: o.w * 0.4, ry: Math.min(26, o.w * 0.17) })); };
    sceneDecorHit = function (x, y, pad = 0) {
        for (const o of solids) { const dx = (x - o.x) / (o.rx + pad * 0.8); if (dx < 1 && dx > -1) { const dy = (y - o.y) / (o.ry + pad * 0.7); if (dx * dx + dy * dy < 1) return true; } }
        return hitRaw(x, y, pad);
    };

    return { units, actors, props, doors, say, makers, FX, pick: l => l[Math.floor(Math.random() * l.length)], within, hour, canh, spot, free, look, khach, reset: () => { key = null; }, get key() { return key; }, near(x, y, r, test) { return actors.filter(a => !a.hide && (!test || test(a)) && Math.hypot(a.x - x, a.y - y) < r); } };
})();

(() => {
    const own = ActionField.collectUnits;
    ActionField.collectUnits = function (now) { const out = own.call(this, now); NhipSong.units(this, out, now); return out; };
})();
if (typeof window !== 'undefined') window.NhipSong = NhipSong;
