/* ===========================================================
   BẢN ĐỒ THẾ GIỚI MỞ: tranh toàn cõi vẽ đúng hình thế thật (sông, núi, đường mòn), sương mù mở dần theo bước chân,
   kỳ ẩn đã tìm thấy, mốc đường; cùng bản đồ nhỏ và chỉ dẫn trên màn hình.
   state.owFog[cõi]: chuỗi base64 của lưới ô OW_FOG, bit 1 là đã đi qua.
=========================================================== */
const OW_FOG = 800;
const OW_SIGHT = 1750;
const OW_MINI = { half: 3300, px: 184, snap: 900, pad: 1500 };
const OW_GLYPH = { cave: '洞', grotto: '境', tomb: '墓', ruins: '墟', array: '陣', herb: '藥', chest: '寶', hermit: '隱', stele: '碑', vein: '脈', spring: '泉', tower: '望', shrine: '祠' };

const OpenMap = {
    isOpen: false, dirty: true, view: null, pick: null, w: null, fogs: {}, arts: new Map(),

    /* Cõi đang xem: w là cõi khác nơi đang đứng, null là cõi đang đứng. Chỉ bọc phần tính toán và vẽ, không bọc việc đi lại */
    in(fn) { const old = owView; owView = this.w; try { return fn(); } finally { owView = old; } },

    /* ---------- sương mù ---------- */
    book() {
        const L = OpenWorld.land(), old = this.fogs[L.id]; if (old?.owner === state) return old;
        const w = Math.ceil(L.W / OW_FOG), h = Math.ceil(L.H / OW_FOG), bits = new Uint8Array(w * h), raw = state.owFog?.[L.id];
        if (raw) try { const b = atob(raw); for (let i = 0; i < bits.length; i++) bits[i] = (b.charCodeAt(i >> 3) >> (i & 7)) & 1; } catch (e) { /* bản lưu hỏng thì coi như chưa đi đâu */ }
        this.dirty = true; return (this.fogs[L.id] = { id: L.id, owner: state, w, h, bits, n: bits.reduce((a, b) => a + b, 0) });
    },
    pack(f) { if (!f.dirty) return; const b = new Uint8Array(Math.ceil(f.bits.length / 8)); f.bits.forEach((v, i) => { if (v) b[i >> 3] |= 1 << (i & 7); }); let s = ''; b.forEach(v => { s += String.fromCharCode(v); }); state.owFog = { ...(state.owFog || {}), [f.id]: btoa(s) }; f.dirty = false; },
    reveal(X = null, Y = null, R = OW_SIGHT) {
        if (!OpenWorld.active()) return; if (X === null) { if (OpenWorld.pocket) return; [X, Y] = OpenWorld.world(sceneState.x, sceneState.y); }
        const f = this.book(); let add = 0;
        for (let i = Math.max(0, Math.floor((X - R) / OW_FOG)); i <= Math.min(f.w - 1, Math.floor((X + R) / OW_FOG)); i++) for (let j = Math.max(0, Math.floor((Y - R) / OW_FOG)); j <= Math.min(f.h - 1, Math.floor((Y + R) / OW_FOG)); j++) if (!f.bits[j * f.w + i] && Math.hypot((i + 0.5) * OW_FOG - X, (j + 0.5) * OW_FOG - Y) < R) { f.bits[j * f.w + i] = 1; add++; }
        if (add) { f.n += add; f.dirty = true; this.dirty = true; this.pack(f); }
    },
    seen(X, Y) { const f = this.book(), i = Math.floor(X / OW_FOG), j = Math.floor(Y / OW_FOG); return i >= 0 && j >= 0 && i < f.w && j < f.h && !!f.bits[j * f.w + i]; },

    /* ---------- tranh toàn cõi ---------- */
    paint() {
        const L = OpenWorld.land(), K = OW.K, biomes = [...new Set(L.places.map(p => p.biome))];
        if (this.arts.has(L.id)) return this.arts.get(L.id);
        if (!biomes.every(B => SceneryGround.ready(B)) || ![...new Set(biomes.flatMap(B => B.wildKinds.map(k => k[0])))].flatMap(k => MapArt.names(k)).every(n => MapArt.settled(n))) return null;
        const W = L.W / K, H = L.H / K, S = sceneryQuality().map, c = document.createElement('canvas'), g = c.getContext('2d'), base = SCENERY_BIOMES[SCENERY_WORLD_BIOME[L.id]] || SCENERY_BASE, r = sceneryRand(L.seed + 5); c.width = Math.ceil(W * S); c.height = Math.ceil(H * S);
        g.scale(S, S); g.lineJoin = g.lineCap = 'round'; g.imageSmoothingQuality = 'high';
        const U = L.R.gulf, wet = world => (U ? U.map : owWater(g, base, world)); g.fillStyle = wet(360); g.fillRect(0, 0, W, H); for (let i = 0; i < (U ? 60 : 14); i++) sceneryShadow(g, r() * W, r() * H, 300 + r() * 400, 160 + r() * 200, U ? 0.5 : 0.24, U ? U.puffs[i % U.puffs.length] : i % 2 ? base.ink : '255,255,255');
        const land = new Path2D(), side = [[], [], [], []]; for (let y = 0; y <= H; y += 3) { side[0].push([L.shoreAt(0, y * K) / K, y]); side[1].push([W - L.shoreAt(1, y * K) / K, y]); } for (let x = 0; x <= W; x += 3) { side[2].push([x, L.shoreAt(2, x * K) / K]); side[3].push([x, H - L.shoreAt(3, x * K) / K]); }
        const x0 = side[0][0][0], x1 = side[1][0][0], cut = (l, a, b) => l.filter(p => p[0] > a && p[0] < b), y0 = side[2][Math.floor(x0 / 3)][1], y1 = side[3][Math.floor(x0 / 3)][1], ver = l => l.filter(p => p[1] > y0 + 2 && p[1] < y1 - 2);
        [...cut(side[2], x0 + 2, x1 - 2), ...ver(side[1]), ...cut(side[3], x0 + 2, x1 - 2).reverse(), ...ver(side[0]).reverse()].forEach((p, i) => (i ? land.lineTo(p[0], p[1]) : land.moveTo(p[0], p[1]))); land.closePath();
        for (const [w, col] of [[22, 'rgba(255,255,255,.2)'], [11, 'rgba(255,255,255,.5)'], [6, `rgba(${base.ink},.9)`]]) { g.strokeStyle = col; g.lineWidth = w; g.stroke(land); }
        g.save(); g.clip(land); g.fillStyle = sceneryTile(g, base, 'ground', 330); g.fillRect(0, 0, W, H);
        /* Nền từng quần xã theo đúng ranh giới vùng */
        const q = 6, mw = Math.ceil(W / q), mh = Math.ceil(H / q), lab = new Uint8Array(mw * mh); for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) lab[j * mw + i] = L.region((i + 0.5) * q * K, (j + 0.5) * q * K).a;
        const at = (x, y) => L.places[lab[Math.min(mh - 1, Math.floor(y / q)) * mw + Math.min(mw - 1, Math.floor(x / q))]].biome;
        biomes.filter(B => B !== base).forEach(B => {
            const m = document.createElement('canvas'), mg = m.getContext('2d'); m.width = mw; m.height = mh; const d = mg.createImageData(mw, mh); lab.forEach((v, i) => { d.data[i * 4 + 3] = L.places[v].biome === B ? 255 : 0; }); mg.putImageData(d, 0, 0);
            const o = document.createElement('canvas'), og = o.getContext('2d'); o.width = c.width; o.height = c.height; og.scale(S, S); og.fillStyle = sceneryTile(og, B, 'ground', 330); og.fillRect(0, 0, W, H); og.globalCompositeOperation = 'destination-in'; og.imageSmoothingQuality = 'high'; og.drawImage(m, 0, 0, mw * q, mh * q); g.drawImage(o, 0, 0, W, H);
        });
        for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, B = at(x, y); sceneryShadow(g, x, y, 120 + r() * 160, 70 + r() * 90, 0.2, i % 2 ? B.light : B.dark); }
        g.restore();
        const path = pts => { g.beginPath(); pts.forEach((p, i) => (i % 3 && i < pts.length - 1 ? 0 : (i ? g.lineTo(p[0] / K, p[1] / K) : g.moveTo(p[0] / K, p[1] / K)))); g.stroke(); };
        const water = wet(200); g.strokeStyle = `rgba(${base.ink},.9)`; g.lineWidth = 6.6; L.rivers.forEach(q2 => path(q2.pts)); L.lakes.forEach(l => { g.beginPath(); g.ellipse(l.x / K, l.y / K, l.rx / K + 2.4, l.ry / K + 2.4, 0, 0, SCENERY_TAU); g.stroke(); });
        g.strokeStyle = water; g.fillStyle = water; g.lineWidth = 4.6; L.rivers.forEach(q2 => path(q2.pts)); L.lakes.forEach(l => { g.beginPath(); g.ellipse(l.x / K, l.y / K, l.rx / K + 1.8, l.ry / K + 1.8, 0, 0, SCENERY_TAU); g.fill(); });
        g.strokeStyle = `rgba(${base.ink},.8)`; g.lineWidth = 5; L.trails.forEach(t => path(t.pts)); g.strokeStyle = sceneryTile(g, base, 'road', 160); g.lineWidth = 3.2; L.trails.forEach(t => path(t.pts));
        L.bridges.forEach(b => { if (b.ford) return; g.save(); g.translate(b.x / K, b.y / K); g.rotate(b.a); g.fillStyle = `rgba(${base.ink},.95)`; g.fillRect(-3, -5.4, 6, 10.8); g.fillStyle = L.R.bridge?.rail || base.curb; g.fillRect(-2, -5, 4, 10); g.restore(); });
        /* Tường trời quanh Lăng Tiêu: chừa khoảng của bốn thành, tháp ở góc và dọc tường */
        const tuong = L.rao.map(s => s.q.map(v => v / K));
        /* Núi theo dãy, cây theo rừng; chừa chỗ nơi có tên */
        const items = [], clear = (x, y, p) => !raoGan(L, x * K, y * K, 900 + p * 60) && L.rim(x * K, y * K) > 500 && L.places.every(o => Math.abs(o.cx / K - x) > 42 + p || o.cy / K - y > 58 + p || y - o.cy / K > 34 + p) && !(L.near('trail', x * K, y * K)?.d < 200 + p * 20) && !(L.near('river', x * K, y * K)?.d < 260 + p * 12);
        L.ridges.forEach((f, i) => { const p = f.pts[f.pts.length >> 1], x = p[0] / K, y = p[1] / K; if (clear(x, y, 6)) items.push({ x, y, big: true, k: r(), s: r(), B: at(x, y) }); void i; });
        for (let i = 0; i < W * H / 150; i++) { const x = r() * W, y = r() * H, X = x * K, Y = y * K, D = owNoise(X / 2300, Y / 2300, L.seed + 20) * 0.8 + owNoise(X / 700, Y / 700, L.seed + 21) * 0.5, belt = OpenWild.beltAt(L, L.region(X, Y)), big = r() < 0.05; if ((!big && r() > (belt === 'forest' ? 0.95 : D * 1.15 - 0.3)) || !clear(x, y, big ? 14 : 4) || items.some(m => Math.hypot(m.x - x, (m.y - y) * 1.5) < (m.big || big ? 26 : 11))) continue; items.push({ x, y, big, k: r(), s: r(), B: at(x, y) }); }
        const mat = '#fbfaf5', ngoi = '#3f7fc4', vang = '#f0bc3c', mucT = 'rgba(28,24,44,.92)';
        tuong.forEach(([a, b, c2, d]) => { if (b === d) { g.fillStyle = 'rgba(20,16,40,.28)'; g.fillRect(a, b + 5, c2 - a, 3.4); g.fillStyle = mucT; g.fillRect(a - 0.6, b - 3.2, c2 - a + 1.2, 9.4); g.fillStyle = mat; g.fillRect(a, b, c2 - a, 5.4); g.fillStyle = ngoi; g.fillRect(a, b - 2.6, c2 - a, 2.6); g.fillStyle = vang; g.fillRect(a, b - 0.2, c2 - a, 0.9); } else { g.fillStyle = 'rgba(20,16,40,.28)'; g.fillRect(a + 2, b, 3.4, d - b); g.fillStyle = mucT; g.fillRect(a - 2.8, b, 5.6, d - b); g.fillStyle = ngoi; g.fillRect(a - 2.1, b, 4.2, d - b); g.fillStyle = vang; g.fillRect(a - 0.5, b, 1, d - b); } });
        L.rao.flatMap(s => s.thap).sort((a, b) => a.y - b.y).forEach(t => { const x = t.x / K, y = t.y / K, w = t.w > 200 ? 15 : 10, im = sceneryScaled(t.kind, 0, w, S, false, ''); if (im) { const h = w * im.height / im.width; g.drawImage(im, x - w / 2, y - h + 1, w, h); } });
        items.sort((a, b) => a.y - b.y).forEach(m => {
            if (m.big) { const w = 28 + m.s * 20, f = m.k > 0.5 ? 1 : -1; SceneryMap.peak(g, m.x - f * w * 0.5, m.y - 4, w * 0.8, w * 0.66, m.B, r); SceneryMap.peak(g, m.x, m.y, w, w * (0.86 + m.k * 0.3), m.B, r); return; }
            const kind = m.B.wildKinds.find(k => 0.42 + m.k * 0.58 <= k[1])[0], tall = ['pine', 'willow', 'plum', 'bamboo', 'deadtree', 'snowpine', 'icetree'].includes(kind), w = tall ? 18 + m.s * 9 : 11 + m.s * 7, im = sceneryScaled(kind, Math.floor(m.s * 5), Math.round(w), S, m.k > 0.7, sceneryFilter(kind, m.B)); if (!im) return;
            const h = w * im.height / im.width; sceneryShadow(g, m.x + w * 0.1, m.y, w * 1.4, w * 0.5, 0.5); g.drawImage(im, m.x - w / 2, m.y - h + 1, w, h);
        });
        /* Tranh cõi nặng vài chục MB: chỉ giữ cõi đang đứng và vài cõi vừa xem */
        const keep = currentLocation().world; for (const id of this.arts.keys()) if (this.arts.size >= (sceneryQuality().light ? 2 : 3) && id !== keep) this.arts.delete(id);
        const art = { id: L.id, canvas: c, W, H, scale: S }; this.arts.set(L.id, art); return art;
    },

    /* Lớp sương: giấy cũ phủ mây, khoét chỗ đã đi */
    veil() {
        const f = this.book(), L = OpenWorld.land(), W = L.W / OW.K, H = L.H / OW.K; if (!this.dirty && this.veilC?.id === L.id) return this.veilC.c;
        if (!this.paper || this.paper.id !== L.id) { const c = document.createElement('canvas'), g = c.getContext('2d'), r = sceneryRand(77); c.width = W; c.height = H; g.fillStyle = '#b8a67e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) sceneryShadow(g, r() * W, r() * H, 90 + r() * 240, 40 + r() * 90, 0.5, i % 3 ? '222,206,164' : '132,112,78'); this.paper = { id: L.id, c }; }
        const m = document.createElement('canvas'), mg = m.getContext('2d'), d = mg.createImageData(f.w, f.h); m.width = f.w; m.height = f.h; f.bits.forEach((v, i) => { d.data[i * 4 + 3] = v ? 0 : 255; }); mg.putImageData(d, 0, 0);
        const c = this.veilC?.c || document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, f.w * OW_FOG / OW.K, f.h * OW_FOG / OW.K); g.globalCompositeOperation = 'source-in'; g.drawImage(this.paper.c, 0, 0);
        this.dirty = false; this.veilC = { id: L.id, c }; return c;
    },

    /* ---------- cửa sổ ---------- */
    open(target = null) {
        if (window._battleActive) return false;
        let el = document.getElementById('owMap');
        if (!el) {
            el = document.createElement('div'); el.id = 'owMap'; el.innerHTML = `<canvas aria-label="Bản đồ cõi, kéo để xem, lăn chuột để phóng"></canvas><div class="owm-head"><b></b><span></span></div><div class="owm-realms"></div>
                <div class="owm-side"><button class="ui-med" data-act="here" title="Về chỗ đang đứng">${UiIcons.svg('swirl')}<b class="hm-label">Ta ở đây</b></button><button class="ui-med" data-act="close" title="Đóng (Esc)">${UiIcons.svg('exit')}<b class="hm-label">Đóng</b></button></div><div class="owm-foot"></div>`;
            document.body.appendChild(el); this.bind(el);
        }
        el.style.display = 'block'; this.isOpen = true; this.el = el; this.w = null; this.pick = null;
        /* Hư Vô Cung không có đất để vẽ: mở vào cõi kề ngay dưới */
        if (!owOn(currentLocation())) this.realm(WORLD_TIERS.filter(w => OW_REALMS[w.id] && worldUnlocked(w.id)).pop()?.id || 'pham');
        else {
            const [X, Y] = this.me(); this.view = { x: X / OW.K, y: Y / OW.K, z: this.view?.z || 0 }; this.reveal();
            if (target && OpenWorld.land().byId[target]) { const p = OpenWorld.land().byId[target]; this.pick = { place: p }; this.view.x = (this.view.x + p.cx / OW.K) / 2; this.view.y = (this.view.y + p.cy / OW.K) / 2; }
            this.head(); this.foot();
        }
        cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(t => this.frame(t)); return true;
    },
    /* Xem một cõi bất kỳ đã mở. Cõi khác: đứng giữa những nơi đã biết, đợi vài khung cho chữ hiện rồi mới vẽ tranh */
    realm(id) {
        const here = currentLocation(); this.pick = null;
        if (!OW_REALMS[id]) { const loc = Object.values(LOCATIONS).find(l => l.world === id); this.pick = { place: { id: loc.id, loc } }; this.foot(); return; }
        this.w = id === here.world ? null : id; this.hold = 3;
        this.in(() => {
            if (!this.w) { const [X, Y] = this.me(); this.view = { x: X / OW.K, y: Y / OW.K, z: 0 }; return; }
            const L = OpenWorld.land(), known = L.places.filter(p => this.seen(p.cx, p.cy)), P = known.length ? known : L.places;
            this.view = { x: P.reduce((s, p) => s + p.cx, 0) / P.length / OW.K, y: P.reduce((s, p) => s + p.cy, 0) / P.length / OW.K, z: 0 };
        });
        this.head(); this.foot();
    },
    /* Chỗ đứng trên đất cõi, kể cả khi đang trong hang hay trong động phủ */
    me() {
        const K = OpenWorld.pocket; if (K) return [K.spot.x, K.spot.y];
        if (sceneState.room) { const P = OpenWorld.here(), d = sceneState.room.own ? phuDoors()[state.location] : sceneState.room.door; return d ? [d.x + P.x0, d.y + P.y0] : [P.cx, P.cy]; }
        return OpenWorld.world(sceneState.x, sceneState.y);
    },
    close() { if (!this.isOpen) return; this.isOpen = false; cancelAnimationFrame(this.raf); this.el.style.display = 'none'; if (typeof setWorldView === 'function') setWorldView('scene'); },
    head() { return this.in(() => {
        const L = OpenWorld.land(), f = this.book(), tier = WORLD_TIERS.find(w => w.id === L.id), found = Object.keys(OpenWild.found()).length;
        this.el.querySelector('.owm-head b').textContent = tier.name; this.el.querySelector('.owm-head span').textContent = `Đã đi ${Math.round(f.n / f.bits.length * 100)}% cõi này, tìm thấy ${found} kỳ ẩn`;
        const open = WORLD_TIERS.filter(w => worldUnlocked(w.id)), bar = this.el.querySelector('.owm-realms');
        bar.innerHTML = open.length > 1 ? open.map(w => `<button class="${w.id === L.id ? 'on' : ''}" data-realm="${w.id}">${sectEscape(w.name)}${w.id === currentLocation().world ? '<i title="Ngươi đang ở cõi này"></i>' : ''}</button>`).join('') : ''; bar.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }); },
    foot() {
        const el = this.el.querySelector('.owm-foot'), k = this.pick, mark = OpenWorld.mark; let html = '';
        const btn = (act, text, pri = false) => `<button class="ui-btn ${pri ? 'pri' : ''}" data-act="${act}">${text}</button>`, esc = t => sectEscape(t);
        if (k?.place && k.place.loc.world !== currentLocation().world) html = this.farCard(k.place.loc, btn, esc);
        else if (k?.place) { const p = k.place.loc, open = OpenWorld.placeOpen(p.id), here = OpenWorld.inside === p.id; html = `<div class="owm-card"><b>${esc(p.name)}</b><p>${esc(p.desc || '')}</p><p>${open ? `Linh khí x${(p.qi * linhGioiPhai(p.id, 'qi')).toFixed(2)}, ${REALMS[p.minR]} trở lên${linhMachOf(p.id) ? `, ${linhMachText(p.id)}` : ''}` : `Kết giới còn đóng: ${esc(OpenWorld.lockReason(p))}`}</p><div>${here ? '<span>Ngươi đang ở đây</span>' : open ? (freeTeleport(p.id) ? btn('tele', 'Dịch chuyển', true) + ' ' + btn('go', 'Tự đi') : btn('go', 'Đi tới đó', true)) : ''}</div></div>`; }
        else if (k?.spot) { const s = k.spot, st = OpenWild.status(s.id); html = `<div class="owm-card"><b>${esc(OpenWild.title(s))}</b><p>${OW_SPOTS[s.kind].name}${st >= 2 ? ', đã xem' : ', chưa mở'}</p><div>${btn('go', 'Đi tới đó', true)}</div></div>`; }
        else if (k) html = `<div class="owm-card"><b>${esc(k.name)}</b><div>${btn('go', 'Đi tới đây', true)}</div></div>`;
        if (mark && !this.w) html += `<div class="owm-goal">Mốc: ${esc(mark.label)} ${btn('drop', 'Bỏ mốc')}</div>`;
        if (!k) html += `<div class="owm-goal">${btn('book', 'Địa Chí')}</div>`; if (!k && !mark && !this.w) html += '<div class="owm-goal">Bấm một nơi hoặc một chỗ bất kỳ để đi tới</div>';
        el.innerHTML = html;
    },
    /* Nơi ở cõi khác: chỉ dịch chuyển, đi qua cổng giới hoặc nhờ người đưa */
    farCard(p, btn, esc) {
        const open = p.id === state.location || canEnterLocation(p.id), stuck = open ? teleportBlockReason(p.id) : '', route = open && findPath(state.location, p.id), void_ = p.world === HU_VO_WORLD || currentLocation().world === HU_VO_WORLD;
        const acts = !open ? '' : [canTeleport(p.id) ? btn('tele', 'Dịch chuyển', true) : '', route || void_ ? btn('route', void_ ? 'Đi tới đó' : 'Chỉ đường ra cổng giới', !canTeleport(p.id)) : '', roomCarriers().length ? btn('ride', 'Nhờ đồng đội đưa đi') : ''].join(' ');
        return `<div class="owm-card"><b>${esc(p.name)}</b><p>${esc(placeSealed(p) ? '' : p.desc || '')}</p><p>${open ? `${esc(worldOf(p.id).name)}, linh khí x${(p.qi * linhGioiPhai(p.id, 'qi')).toFixed(2)}, ${REALMS[p.minR]} trở lên` : `Kết giới còn đóng: ${esc(OpenWorld.lockReason(p))}`}</p>${stuck ? `<p>${esc(stuck)}</p>` : ''}<div>${acts || (open ? '<span>Chưa có đường tới đây</span>' : '')}</div></div>`;
    },
    act(name) {
        const k = this.pick;
        if (name === 'close') return this.close();
        if (name === 'here') { if (this.w || !owOn(currentLocation())) { this.realm(currentLocation().world); return; } const [X, Y] = this.me(); this.view.x = X / OW.K; this.view.y = Y / OW.K; return; }
        if (name === 'drop') { OpenWorld.clearMark(); this.foot(); return; }
        if (name === 'route' && k?.place) { const id = k.place.id; this.close(); actionTravelTo(id); return; }
        if (name === 'ride' && k?.place) { rideAsk(k.place.id); return; }
        if (name === 'book') { openAtlasBook(); return; }
        if (name === 'tele' && k?.place) { const id = k.place.id; this.close(); actionTeleportGo(id); return; }
        if (name === 'go' && k) {
            if (!requireFree()) return;
            if (sceneState.room) PhuTrong.leave();
            const ok = k.place ? OpenWorld.goTo(k.place.id) : k.spot ? OpenWorld.goPoint(...(k.spot.act || [k.spot.x, k.spot.y + 60]), OpenWild.title(k.spot)) : OpenWorld.goPoint(k.x * OW.K, k.y * OW.K, k.name); if (ok) this.close(); }
    },
    bind(el) {
        const c = el.querySelector('canvas'), P = new Map(); let moved = 0, gap = 0;
        el.addEventListener('click', e => { const b = e.target.closest('[data-act]'), r = e.target.closest('[data-realm]'); if (b) this.act(b.dataset.act); if (r) this.realm(r.dataset.realm); });
        c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); moved = P.size > 1 ? 99 : 0; c.setPointerCapture(e.pointerId); const q = [...P.values()]; if (q.length === 2) gap = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); });
        c.addEventListener('pointermove', e => {
            const a = P.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); const z = this.zoom;
            if (P.size === 2) { const q = [...P.values()], d = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); this.scale(d / (gap || d), (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); gap = d; }
            this.view.x -= dx / z / P.size; this.view.y -= dy / z / P.size;
        });
        const up = e => { const tap = P.has(e.pointerId) && moved < 9; P.delete(e.pointerId); if (tap && e.type === 'pointerup') this.tap(e.clientX, e.clientY, e.pointerType !== 'mouse'); };
        c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
        c.addEventListener('wheel', e => { e.preventDefault(); this.scale(Math.exp(-e.deltaY * 0.0012), e.clientX, e.clientY); }, { passive: false });
        window.addEventListener('keydown', e => { if (!this.isOpen || isTypingTarget(e.target)) return; if (e.key === 'Escape' || e.code === 'KeyM') { e.preventDefault(); e.stopImmediatePropagation(); this.close(); } }, true);
    },
    scale(k, sx, sy) { const a = this.toMap(sx, sy); this.view.z = Math.max(this.min || 0.4, Math.min(4.2, this.zoom * k)); this.zoom = this.view.z; const b = this.toMap(sx, sy); this.view.x += a.x - b.x; this.view.y += a.y - b.y; },
    toMap(sx, sy) { return { x: this.view.x + (sx - innerWidth / 2) / this.zoom, y: this.view.y + (sy - innerHeight / 2) / this.zoom }; },
    tap(sx, sy, touch) { return this.in(() => {
        const q = this.toMap(sx, sy), L = OpenWorld.land(), R = (touch ? 30 : 22) / this.zoom; let best = null, bd = R;
        this.spots().forEach(s => { const d = Math.hypot(s.x / OW.K - q.x, s.y / OW.K - q.y); if (d < bd) { bd = d; best = { spot: s }; } });
        if (!best) L.places.forEach(p => { const d = Math.hypot(p.cx / OW.K - q.x, (p.cy / OW.K - 12 - q.y) * 0.8) - 14; if (d < bd) { bd = d; best = { place: p }; } });
        if (!best && !this.w && L.rim(q.x * OW.K, q.y * OW.K) > 200) { const P = OpenWorld.here(); best = { x: q.x, y: q.y, name: this.seen(q.x * OW.K, q.y * OW.K) ? OpenWorld.areaName(q.x * OW.K - P.x0, q.y * OW.K - P.y0) : 'Vùng chưa biết' }; }
        this.pick = best; this.foot();
    }); },
    spots() { const f = Object.keys(OpenWild.found()), at = owView || currentLocation().world; if (this.spotsN !== f.length || this.spotsOf !== state || this.spotsAt !== at) { this.spotsN = f.length; this.spotsOf = state; this.spotsAt = at; this.spotList = f.map(id => OpenWild.byId(id)).filter(Boolean); } return this.spotList; },

    frame(now) {
        if (!this.isOpen) return; this.raf = requestAnimationFrame(t => this.frame(t));
        this.in(() => this.drawFrame(now));
    },
    drawFrame(now) {
        const c = this.el.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, g = c.getContext('2d'), L = OpenWorld.land(), W = L.W / OW.K, H = L.H / OW.K;
        if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
        this.min = Math.max(w / W, h / H); if (!this.view.z) this.view.z = Math.max(this.min, Math.min(1.5, Math.max(w / 760, h / 520))); const z = this.zoom = Math.max(this.min, this.view.z);
        this.view.x = Math.max(w / 2 / z, Math.min(W - w / 2 / z, this.view.x)); this.view.y = Math.max(h / 2 / z, Math.min(H - h / 2 / z, this.view.y));
        const ox = this.view.x - w / 2 / z, oy = this.view.y - h / 2 / z, at = (X, Y) => ({ x: (X / OW.K - ox) * z, y: (Y / OW.K - oy) * z }), art = this.arts.get(L.id) || (this.hold > 0 && this.hold-- ? null : this.paint());
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#8c7c58'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
        if (art) g.drawImage(art.canvas, ox * art.scale, oy * art.scale, w / z * art.scale, h / z * art.scale, 0, 0, w, h);
        /* Sương mỏng: chỗ chưa đi vẫn thấy mờ sông núi, chỗ đã đi thì rõ màu */
        g.globalAlpha = art ? 0.56 : 1; g.drawImage(this.veil(), ox, oy, w / z, h / z, 0, 0, w, h); g.globalAlpha = 1;
        if (!art) { g.fillStyle = '#fff2cf'; g.font = "600 20px 'Noto Serif',serif"; g.textAlign = 'center'; g.fillText('Đang trải bản đồ…', w / 2, h / 2); }
        const far = !!this.w || !owOn(currentLocation()), P = OpenWorld.here(), R = !far && OpenWorld.route;
        if (R) { g.strokeStyle = 'rgba(176,42,30,.85)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.lineDashOffset = -now / 40; g.beginPath(); const a = this.me(); [a, ...R.pts.slice(R.i).map(p => [p.x + P.x0, p.y + P.y0])].forEach((p, i) => { const q = at(p[0], p[1]); (i ? g.lineTo : g.moveTo).call(g, q.x, q.y); }); g.stroke(); g.setLineDash([]); }
        this.spots().forEach(s => { const q = at(s.x, s.y); if (q.x < -20 || q.y < -20 || q.x > w + 20 || q.y > h + 20) return; this.icon(g, q.x, q.y, OW_GLYPH[s.kind], OpenWild.status(s.id) >= 2, this.pick?.spot === s); });
        const quests = typeof travelQuestPlaces === 'function' ? travelQuestPlaces() : new Set();
        L.places.forEach(p => {
            const q = at(p.cx, p.cy); if (q.x < -120 || q.y < -120 || q.x > w + 120 || q.y > h + 120) return; const open = OpenWorld.placeOpen(p.id), known = this.seen(p.cx, p.cy) || state.intel.includes(p.id), k = Math.min(1.5, Math.max(0.75, z * 0.85)), here = OpenWorld.inside === p.id, sel = this.pick?.place === p;
            g.globalAlpha = known ? 1 : 0.6; if (placeSealed(p.loc)) this.mist(g, q.x, q.y, k, now); else SceneryMap.drawLandmark(g, p.loc, q.x, q.y, k, open && known); g.globalAlpha = 1;
            const fs = Math.round(11 + k * 2.4), tag = open || placeSealed(p.loc) ? p.loc.name : `${p.loc.name} · ${REALMS[p.loc.minR]}`; g.font = `600 ${fs}px 'Be Vietnam Pro',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(tag).width + 18, ty = q.y + 15 * k + fs / 2;
            g.fillStyle = 'rgba(30,18,10,.86)'; g.beginPath(); g.roundRect(q.x - tw / 2, ty - fs / 2 - 5, tw, fs + 10, 6); g.fill(); g.strokeStyle = sel ? '#fff2c4' : here ? '#ffe09a' : open ? 'rgba(217,178,90,.8)' : 'rgba(150,130,110,.7)'; g.lineWidth = sel ? 2.4 : 1.4; g.stroke(); g.fillStyle = here ? '#fff0c0' : open ? '#f3e2ba' : '#b9ab96'; g.fillText(tag, q.x, ty + 1);
            if (quests.has(p.id)) { g.fillStyle = '#b32c1e'; g.beginPath(); g.arc(q.x + tw / 2, ty - fs / 2 - 4, 9, 0, SCENERY_TAU); g.fill(); g.strokeStyle = '#f7dfb0'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#fff0d0'; g.font = 'bold 13px sans-serif'; g.fillText('!', q.x + tw / 2, ty - fs / 2 - 3); }
        });
        if (far) { g.textBaseline = 'alphabetic'; return; }
        const M = OpenWorld.mark; if (M) { const q = at(M.x, M.y); this.pin(g, q.x, q.y, now); } if (this.pick && !this.pick.place && !this.pick.spot) { const q = at(this.pick.x * OW.K, this.pick.y * OW.K); g.strokeStyle = '#fff2c4'; g.lineWidth = 2.4; g.beginPath(); g.arc(q.x, q.y, 9 + Math.sin(now / 200) * 2, 0, SCENERY_TAU); g.stroke(); }
        phuNearDoors(true).forEach(d => { const q = at(d.x + P.x0, d.y + P.y0); this.icon(g, q.x, q.y, '府', !d.mine, false, d.mine ? 12 : 8); }); const me = at(...this.me()); g.save(); g.translate(me.x, me.y); g.fillStyle = 'rgba(255,240,180,.3)'; g.beginPath(); g.arc(0, 0, 16 + Math.sin(now / 260) * 4, 0, SCENERY_TAU); g.fill(); g.rotate((ActionField.player?.facing || 0) + Math.PI / 2); g.fillStyle = '#fff2c4'; g.strokeStyle = '#4a1a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore(); g.textBaseline = 'alphabetic';
    },
    /* Tiên địa chưa biết tên: chỉ có mây mù cuộn */
    mist(g, x, y, k, now) {
        const im = SceneryAir.puff('226,232,240');
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + now / 9000, r = (i % 3) * 13 * k, w = (88 + (i % 4) * 16) * k; g.globalAlpha = 0.5 + 0.12 * Math.sin(now / 1100 + i * 1.7); g.drawImage(im, x + Math.cos(a) * r * 1.5 - w / 2, y - 16 * k + Math.sin(a) * r * 0.6 - w * 0.27, w, w * 0.54); }
        g.globalAlpha = 1;
    },
    icon(g, x, y, ch, done, sel = false, r = 11) { g.globalAlpha = done ? 0.62 : 1; g.fillStyle = done ? '#4d4538' : '#7a2418'; g.beginPath(); g.arc(x, y, r, 0, SCENERY_TAU); g.fill(); g.strokeStyle = sel ? '#ffffff' : done ? '#a89878' : '#f2cf84'; g.lineWidth = sel ? 2.6 : 1.5; g.stroke(); g.fillStyle = '#f8e8c4'; g.font = `600 ${Math.round(r * 1.15)}px 'Noto Serif',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, x, y + 0.5); g.globalAlpha = 1; g.textBaseline = 'alphabetic'; },
    pin(g, x, y, now) { const b = Math.abs(Math.sin(now / 300)) * 4; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 7, 3, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#c93422'; g.strokeStyle = '#ffe6b0'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y - b); g.bezierCurveTo(x - 13, y - 17 - b, x - 9, y - 32 - b, x, y - 32 - b); g.bezierCurveTo(x + 9, y - 32 - b, x + 13, y - 17 - b, x, y - b); g.fill(); g.stroke(); g.fillStyle = '#ffe6b0'; g.beginPath(); g.arc(x, y - 21 - b, 3.6, 0, SCENERY_TAU); g.fill(); },

    /* ---------- bản đồ nhỏ ---------- */
    miniBase(F) {
        const P = OpenWorld.here(), M = OW_MINI, [X, Y] = OpenWorld.world(F.player.x, F.player.y), sx = Math.round(X / M.snap), sy = Math.round(Y / M.snap), half = M.half + M.pad, sig = `${sx},${sy},${P.id},${F.minimapBg ? 1 : 0},${OpenWorld.locked().length}`;
        if (this.mini?.sig === sig) return this.mini;
        const L = OpenWorld.land(), px = Math.round(M.px * (half / M.half) * 1.5), c = this.mini?.c || document.createElement('canvas'), g = c.getContext('2d'), cx = sx * M.snap, cy = sy * M.snap; c.width = c.height = px;
        const n = 34, d = this.miniD = this.miniD || Object.assign(document.createElement('canvas'), { width: n, height: n }), dg = d.getContext('2d'), im = dg.createImageData(n, n), rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = cx - half + (i + 0.5) / n * half * 2, y = cy - half + (j + 0.5) / n * half * 2, B = L.places[L.region(x, y).a].biome, sea = L.rim(x, y) < 0, wood = owNoise(x / 2300, y / 2300, L.seed + 20) * 0.8 + owNoise(x / 700, y / 700, L.seed + 21) * 0.5, a = rgb(sea ? L.R.gulf?.map || L.R.waterRamp?.[1] || B.mini.water : B.mini.ground), t = rgb(B.mini.tree), k = sea ? 0 : Math.max(0, Math.min(0.7, wood * 1.3 - 0.42)), o = (j * n + i) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = a[q] + (t[q] - a[q]) * k; im.data[o + 3] = 255; }
        dg.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(d, 0, 0, px, px); const s = px / (half * 2); g.setTransform(s, 0, 0, s, -(cx - half) * s, -(cy - half) * s); g.lineCap = g.lineJoin = 'round';
        const inside = p => Math.abs(p[0] - cx) < half + 300 && Math.abs(p[1] - cy) < half + 300, road = (l, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let on = false; for (let i = 0; i < l.pts.length; i += 4) { const p = l.pts[i]; if (inside(p)) { if (on) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); on = true; } else on = false; } g.stroke(); }, B = { ...P.biome.mini, water: L.R.gulf?.map || L.R.waterRamp?.[1] || P.biome.mini.water };
        L.rivers.forEach(l => road(l, l.w + 60, B.water)); L.lakes.forEach(l => { g.fillStyle = B.water; g.beginPath(); g.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, SCENERY_TAU); g.fill(); }); L.trails.forEach(l => road(l, 130, B.road)); L.ridges.forEach(l => { if (inside(l.pts[0])) road({ pts: l.pts.filter((p, i) => i % 4 === 0 || i === l.pts.length - 1).flatMap(p => [p, p, p, p]) }, 150, B.rock); });
        L.bridges.forEach(b => { if (inside([b.x, b.y])) { g.fillStyle = b.ford ? B.road : B.stone; g.beginPath(); g.arc(b.x, b.y, 95, 0, SCENERY_TAU); g.fill(); } });
        L.rao.forEach(({ q, thap }) => { for (const [w, col] of [[210, '#2a2440'], [130, '#f4f0e4']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(q[0], q[1] + 60); g.lineTo(q[2], q[3] + 60); g.stroke(); } g.fillStyle = '#e8b23c'; thap.forEach(t => { g.fillRect(t.x - 130, t.y - 190, 260, 260); }); });
        if (!F.minimapBg) F.minimapBg = F.buildMinimap(360, 360 * F.H / F.W); g.drawImage(F.minimapBg, P.x0, P.y0, P.w, P.h);
        L.places.forEach(p => { if (p === P || L.rectDist(p, cx, cy) > half * 1.5) return; g.fillStyle = OpenWorld.placeOpen(p.id) ? p.biome.mini.road : 'rgba(60,40,34,.8)'; g.fillRect(p.x0, p.y0, p.w, p.h); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 50; g.strokeRect(p.x0, p.y0, p.w, p.h); });
        g.setTransform(1, 0, 0, 1, 0, 0); return (this.mini = { sig, c, cx, cy, half });
    },
    drawMini(F, g, m) {
        const P = OpenWorld.here(), p = F.player, K = OpenWorld.pocket, half = K ? 1500 : OW_MINI.half, s = m.r / half, X = x => m.cx + (x - p.x) * s, Y = y => m.cy + (y - p.y) * s, W = F.W, H = F.H;
        F.minimapRect = { x: X(0), y: Y(0), w: W * s, h: H * s };
        g.save(); g.setTransform(F.dpr, 0, 0, F.dpr, 0, 0); g.beginPath(); g.arc(m.cx, m.cy, m.r, 0, SCENERY_TAU); g.fillStyle = '#1d2a1c'; g.fill(); g.clip();
        const dot = (x, y, color, r) => { const a = X(x), b = Y(y); if (Math.hypot(a - m.cx, b - m.cy) > m.r + 4) return; g.fillStyle = color; g.beginPath(); g.arc(a, b, r, 0, SCENERY_TAU); g.fill(); };
        if (K) { const D = K.T.dungeon; g.fillStyle = K.dark.edge; D.rects.forEach(q => g.fillRect(X(q.x - 26), Y(q.y - 26), (q.w + 52) * s, (q.h + 52) * s)); g.fillStyle = K.dark.floor[1]; D.rects.forEach(q => g.fillRect(X(q.x), Y(q.y), q.w * s, q.h * s)); dot(K.exit.x, K.exit.y, '#ffe6a0', 3.4); if (!K.opened) dot(K.chest.x, K.chest.y, '#f0c060', 3.4); }
        else {
            const b = this.miniBase(F), x = b.cx - b.half - P.x0, y = b.cy - b.half - P.y0; g.drawImage(b.c, X(x), Y(y), b.half * 2 * s, b.half * 2 * s);
            g.strokeStyle = 'rgba(245,220,150,.7)'; g.lineWidth = 1; F.safeRings().forEach(r => { g.beginPath(); g.ellipse(X(r.x), Y(r.y), r.rx * s, r.ry * s, 0, 0, SCENERY_TAU); g.stroke(); });
            F.loot.forEach(it => { if (F.seen.has(it.id) && F.lootAlive(it)) dot(it.x, it.y, FIELD_LOOT_LOOK[it.kind].color, it.chest ? 3 : 1.8); }); if (sceneState.vein?.locId === F.locId) { const a = X(sceneState.vein.x), q = Y(sceneState.vein.y); if (Math.hypot(a - m.cx, q - m.cy) < m.r) linhMachDrawMini(g, a, q); }
            dongPhuDrawMini(g, X(0), Y(0), s, s);
            this.spots().forEach(q => { const a = X(q.x - P.x0), c = Y(q.y - P.y0); if (Math.hypot(a - m.cx, c - m.cy) < m.r) this.icon(g, a, c, OW_GLYPH[q.kind], OpenWild.status(q.id) >= 2, false, 6.4); });
        }
        const wanted = F.wanted; zoneState.monsters.forEach(q => dot(q.x, q.y, q.king ? '#ffb040' : q.engaged ? '#e06a50' : wanted && wanted.name === q.name ? '#d8a050' : 'rgba(170,80,70,.8)', q.king ? 3.4 : q.engaged ? 2 : 1.4)); zoneState.bosses.forEach(q => dot(q.x, q.y, '#ff4a3a', 4));
        if (typeof FieldEvents !== 'undefined' && !K) FieldEvents.drawMinimap(F, g, dot, X(0), Y(0), s, s); if (typeof playersHere === 'function') playersHere().forEach(q => { if (q.x != null) dot(q.x, q.y, '#7fd0b0', 2.2); });
        g.strokeStyle = 'rgba(232,220,196,.4)'; g.lineWidth = 1; g.strokeRect(X(F.cam.x), Y(F.cam.y), F.viewWorldW * s, F.viewWorldH * s);
        const M = OpenWorld.mark; if (M && !K) { let a = X(M.x - P.x0) - m.cx, c = Y(M.y - P.y0) - m.cy; const d = Math.hypot(a, c); if (d > m.r - 9) { a *= (m.r - 9) / d; c *= (m.r - 9) / d; } g.fillStyle = '#d23a26'; g.strokeStyle = '#ffe6b0'; g.lineWidth = 1.5; g.beginPath(); g.arc(m.cx + a, m.cy + c, 5, 0, SCENERY_TAU); g.fill(); g.stroke(); }
        g.translate(m.cx, m.cy); g.rotate(p.facing + Math.PI / 2); g.fillStyle = '#f2e2b0'; g.strokeStyle = 'rgba(40,20,10,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -6); g.lineTo(4, 4.6); g.lineTo(-4, 4.6); g.closePath(); g.fill(); g.stroke(); g.restore();
    },

    /* ---------- mốc trên đất và mũi tên chỉ hướng ---------- */
    guide(F, g, now) {
        const M = OpenWorld.mark; if (!M || OpenWorld.pocket) return; const P = OpenWorld.here(), x = M.x - P.x0, y = M.y - P.y0, p = F.player, d = Math.hypot(x - p.x, y - p.y);
        if (M.id ? OpenWorld.inside === M.id && d < 900 : d < 160) { OpenWorld.mark = null; return; }
        this.dots(F, g, now); this.beam(F, g, x, y, M.label, now);
    },
    /* Chấm sáng dọc đường đang tự đi */
    dots(F, g, now) {
        const p = F.player; const R = OpenWorld.route; if (R) { let left = 46; const pts = [p, ...R.pts.slice(R.i, R.i + 8)]; g.fillStyle = 'rgba(255,226,140,.75)'; for (let i = 1, n = 0; i < pts.length && n < 26; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y); while (left < l && n < 26) { const t = left / l, k = 0.55 + 0.45 * Math.sin(now / 220 - n * 0.6); g.globalAlpha = k * (1 - n / 28); g.beginPath(); g.ellipse(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 6.5, 3.8, 0, 0, SCENERY_TAU); g.fill(); left += 46; n++; } left -= l; } g.globalAlpha = 1; }
    },
    beam(F, g, x, y, label, now, wide = 46) {
        if (F.inView(x, y, 300)) { const h = 620, w = wide + Math.sin(now / 400) * 6, q = g.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, 'rgba(255,214,120,0)'); q.addColorStop(1, 'rgba(255,214,120,.5)'); g.fillStyle = q; g.fillRect(x - w / 2, y - h, w, h); g.strokeStyle = 'rgba(255,230,160,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 60, 24, 0, 0, SCENERY_TAU); g.stroke(); F.label(g, label, x, y - 40, '#ffe9b0', 15, true); }
    },
    arrow(F, g) { const M = OpenWorld.mark, P = OpenWorld.here(); if (M && !OpenWorld.pocket && OpenWorld.active()) this.pointer(F, g, M.x - P.x0, M.y - P.y0, M.label); },
    /* Khung việc đang làm ở trên cùng: mũi tên phải nằm dưới khung, không chui ra sau */
    hudBox(now) {
        if (!this.box || Math.abs(now - this.box.at) > 400) { const r = document.querySelector('#combatHud .ch-top')?.getBoundingClientRect(); const q = document.body.classList.contains('phone') ? null : document.querySelector('.hud-top-left')?.getBoundingClientRect(); this.box = { at: now, r: r?.height > 4 ? r : null, side: q?.height > 4 ? q : null, solid: document.body.classList.contains('phone') ? this.solids() : null }; }
        return this.box.r;
    },
    /* Điện thoại: mọi khung và nút đang hiện, mũi tên và chữ của nó phải tránh */
    solids() {
        const w = innerWidth, h = innerHeight;
        return [...document.querySelectorAll('.hud-top-left>*,#hudMini,#hudZone,#sideTabs,#hudChatBtn,#combatHud>*,#combatHud>*>*')].map(e => { const { left, right, top, bottom, width, height } = e.getBoundingClientRect(); return { left, right, top, bottom, width, height, soft: e.id === 'hudFeed' ? 2 : 0 }; })
            .filter(b => b.width > 4 && b.height > 4 && b.width * b.height < w * h * 0.3)
            .concat({ left: w / 2 - 34, right: w / 2 + 34, top: h / 2 - 56, bottom: h / 2 + 24, soft: 1 });
    },
    /* Chỗ trống đầu tiên cho cả mũi tên lẫn chữ: lùi dần từ mép về phía nhân vật, vẫn nằm trên đúng hướng cần đi.
       Màn hình nhỏ quá không còn chỗ thì chịu đè nhân vật trước, rồi tới dòng nhật ký mờ; khung và nút thì không bao giờ */
    dodge(cx, cy, dx, dy, w, h, tw, all) {
        for (const soft of [9, 1, 0]) { const at = this.dodgeIn(cx, cy, dx, dy, w, h, tw, soft === 9 ? all : all.filter(q => soft ? q.soft !== 1 : !q.soft)); if (at) return at; }
        return null;
    },
    dodgeIn(cx, cy, dx, dy, w, h, tw, solid) {
        const free = (l, t, r, b) => l >= 4 && t >= 4 && r <= w - 4 && b <= h - 4 && !solid.some(q => l < q.right + 4 && r > q.left - 4 && t < q.bottom + 4 && b > q.top - 4);
        for (let k = 1; k >= 0.3; k -= 0.05) {
            const x = cx + dx * k, y = cy + dy * k;
            if (!free(x - 17, y - 15, x + 17, y + 15)) continue;
            for (const ty of dy > 0 ? [-27, 27] : [27, -27]) for (const s of [0, 0.5, 1]) for (const side of dx > 0 ? [-1, 1] : [1, -1]) {
                const tx = side * s * (tw / 2 - 14);
                if (free(x + tx - tw / 2, y + ty - 11, x + tx + tw / 2, y + ty + 11)) return { x, y, tx, ty };
            }
        }
        return null;
    },
    /* Mũi tên ở mép màn hình, kèm tên và khoảng cách; chỗ cần tới đã nằm trong màn hình thì thôi */
    pointer(F, g, wx, wy, label) {
        const x = (wx - F.cam.x) * F.scale, y = (wy - F.cam.y) * F.scale, w = F.cssW, h = F.cssH, touch = h > w; if (x > 40 && y > 90 && x < w - 40 && y < h - 40) return;
        const cx = w / 2, cy = h * (touch ? 0.42 : 0.47), a = Math.atan2(y - cy, x - cx), rx = w / 2 - (touch ? 46 : 130), ry = h * (touch ? 0.26 : 0.33), k = 1 / Math.hypot(Math.cos(a) / rx, Math.sin(a) / ry), box = this.hudBox(F.now), qx = cx + Math.cos(a) * k, qy = cy + Math.sin(a) * k, under = box && qx > box.left - 24 && qx < box.right + 24 && qy < box.bottom + 26, tight = under && cy - box.bottom < 90, px = tight ? cx + (Math.cos(a) < 0 ? -84 : 84) : this.box.side && qy < this.box.side.bottom + 20 ? Math.max(qx, this.box.side.right + 90) : qx, py = under ? box.bottom + 26 : Math.min(qy, h * (touch ? 0.68 : 0.7)), d = Math.hypot(wx - F.player.x, wy - F.player.y) / 24;
        g.save(); g.setTransform(F.dpr, 0, 0, F.dpr, 0, 0); g.font = "600 13px 'Be Vietnam Pro',sans-serif";
        const far = d >= 1000 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d / 10) * 10} m`, wide = s => Math.min(260, g.measureText(s).width + 18); let t = `${label} · ${far}`, tw = wide(t);
        let at = { x: px, y: py, tx: Math.max(tw / 2 + 6 - px, Math.min(w - tw / 2 - 6 - px, 0)), ty: Math.sin(a) > 0.2 ? -27 : 27 };
        if (this.box.solid) {
            const spot = s => this.dodge(cx, cy, qx - cx, Math.min(qy, h * (touch ? 0.68 : 0.7)) - cy, w, h, wide(s), this.box.solid);
            let to = spot(t);
            /* Tên dài quá, màn hình không còn chỗ: chỉ ghi khoảng cách */
            if (!to && (to = spot(far))) { t = far; tw = wide(t); }
            to ||= at;
            const was = this.held, e = was && F.now >= was.at && F.now - was.at < 250 ? 1 - Math.exp((was.at - F.now) / 70) : 1;
            /* Trượt êm sang chỗ mới, không nhảy cóc */
            at = Object.fromEntries(['x', 'y', 'tx', 'ty'].map(k => [k, e < 1 ? was[k] + (to[k] - was[k]) * e : to[k]]));
            this.held = { ...at, at: F.now };
        }
        g.translate(at.x, at.y); g.save(); g.rotate(a); g.fillStyle = '#ffdf94'; g.strokeStyle = 'rgba(50,20,8,.9)'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(17, 0); g.lineTo(-7, -11); g.lineTo(-2, 0); g.lineTo(-7, 11); g.closePath(); g.stroke(); g.fill(); g.restore();
        const { tx, ty } = at; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(26,15,8,.82)'; g.beginPath(); g.roundRect(tx - tw / 2, ty - 11, tw, 22, 6); g.fill(); g.fillStyle = '#f8e6b8'; g.fillText(t, tx, ty + 1, 250); g.restore();
    }
};

if (typeof window !== 'undefined') {
    Object.assign(window, { OpenMap });
    const s = document.createElement('style');
    s.textContent = `#owMap{position:fixed;inset:0;z-index:9000;display:none;background:#8c7c58;font-family:var(--f-body);color:var(--tx);touch-action:none}#owMap>canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}#owMap>canvas:active{cursor:grabbing}
.owm-head{position:absolute;left:50%;top:calc(12px + var(--st));transform:translateX(-50%);display:grid;justify-items:center;gap:6px;pointer-events:none}.owm-head b{display:grid;place-items:center;min-width:170px;height:50px;padding:0 62px;border:0 solid;border-image:url(assets/ui/kit/plaque.svg) 34 96 34 96 fill/25px 66px;font:700 22px/1 var(--f-head);color:var(--g300);white-space:nowrap}
.owm-head span,.owm-goal{padding:5px 16px;font-size:14px;background:rgba(20,11,5,.82);border-radius:6px;text-align:center}.owm-side{position:absolute;right:calc(18px + var(--sr));top:calc(18px + var(--st));display:flex;gap:26px}.owm-side .ui-med{width:54px;height:54px}
.owm-foot{position:absolute;left:50%;bottom:calc(20px + var(--sb));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;width:max-content;max-width:calc(100vw - 24px)}.owm-goal{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px}.owm-goal .ui-btn{min-height:44px;padding:0 18px}
.owm-card{max-width:460px;padding:12px 18px 14px;background:rgba(24,14,7,.93);border:1px solid #b98f45;border-radius:8px;text-align:center}.owm-card b{font:700 19px/1.3 var(--f-head);color:var(--g300)}.owm-card p{margin:5px 0;font-size:14px;line-height:1.5}.owm-card div{margin-top:9px}.owm-card .ui-btn{min-height:46px;padding:0 30px}
.phone .owm-head b{min-width:0;height:40px;padding:0 48px;font-size:18px;border-image-width:20px 52px}.phone .owm-side{right:calc(10px + var(--sr));top:calc(10px + var(--st));gap:18px}.phone .owm-side .ui-med{width:46px;height:46px}.owm-realms{position:absolute;left:calc(18px + var(--sl));top:calc(18px + var(--st));display:grid;gap:6px;justify-items:start}.owm-realms button{display:flex;align-items:center;gap:8px;min-height:38px;padding:0 16px;font:600 15px/1 var(--f-body);color:#f0dfb8;background:rgba(24,14,7,.86);border:1px solid rgba(185,143,69,.65);border-radius:6px;cursor:pointer;white-space:nowrap}.owm-realms button:hover{border-color:#f2cf84}.owm-realms button.on{color:#2a1508;background:#e9c677;border-color:#fff0c4}.owm-realms i{width:8px;height:8px;border-radius:50%;background:#c93422;box-shadow:0 0 0 2px #ffe6b0}
.phone .owm-realms{left:calc(10px + var(--sl));top:calc(10px + var(--st));gap:5px;max-height:calc(100vh - 20px);overflow-y:auto;scrollbar-width:none}.phone .owm-realms button{min-height:36px;padding:0 12px;font-size:13px}@media (orientation:portrait) and (max-width:640px){.phone .owm-realms{left:0;right:0;top:calc(86px + var(--st));display:flex;gap:6px;padding:0 10px;overflow-x:auto;scrollbar-width:none}.phone .owm-realms button{flex:none;min-height:40px}.owm-head{left:calc(8px + var(--sl));transform:none;justify-items:start}.owm-head span{font-size:13px;padding:4px 10px}}`;
    document.head.appendChild(s);
}
