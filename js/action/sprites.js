/* ===========================================================
   HÌNH NHÂN VẬT CHO CHIẾN ĐẤU — người vẽ bằng ActionPainter, quái bằng ActionBestiary;
   bóng màu cho tàn ảnh, chớp trắng khi trúng đòn, hào quang mờ. Ảnh SVG cũ chỉ còn làm dự phòng.
=========================================================== */
const ACTION_SPRITE_W = 52;
const ACTION_SPRITE_H = 70;
const ACTION_SPRITE_RES = 3;
const ACTION_TINT_CAP = 240;
const ACTION_TRAVEL_TRAIL_MS = 650;

const ActionSprites = (() => {
    const TAU = Math.PI * 2;
    const images = new Map();
    const rasters = new Map();
    const tints = new Map();
    const glows = new Map();
    const rgbCache = new Map();
    const unitMemo = new WeakMap();
    const monsterMemo = new WeakMap();
    const traveler = { trail: [], lastX: null, lastY: null, lastT: 0, moveAt: -1e9, dirX: 1, dirY: 0 };
    const BASE_FACING = { beast: -1 };

    function rgb(hex) {
        let c = rgbCache.get(hex);
        if (c) return c;
        let h = String(hex || '#ffffff').replace('#', '');
        if (h.length === 3) h = h.split('').map(x => x + x).join('');
        const n = parseInt(h.slice(0, 6), 16);
        c = isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        rgbCache.set(hex, c);
        return c;
    }

    function rgba(hex, a) {
        if (typeof hex !== 'string' || hex[0] !== '#') return hex;
        const c = rgb(hex);
        return `rgba(${c[0]},${c[1]},${c[2]},${a < 0 ? 0 : a > 1 ? 1 : a})`;
    }

    function mix(a, b, t) {
        const x = rgb(a), y = rgb(b);
        const m = i => Math.round(x[i] + (y[i] - x[i]) * t);
        return '#' + ((1 << 24) + (m(0) << 16) + (m(1) << 8) + m(2)).toString(16).slice(1);
    }

    function glowCanvas(color) {
        let c = glows.get(color);
        if (c) return c;
        c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, rgba(color, 1));
        grad.addColorStop(0.22, rgba(color, 0.62));
        grad.addColorStop(0.55, rgba(color, 0.18));
        grad.addColorStop(1, rgba(color, 0));
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
        glows.set(color, c);
        return c;
    }

    function glow(g, x, y, r, color, alpha = 1) {
        if (!(r > 0) || alpha <= 0) return;
        const prev = g.globalAlpha;
        g.globalAlpha = prev * Math.min(1, alpha);
        g.drawImage(glowCanvas(color), x - r, y - r, r * 2, r * 2);
        g.globalAlpha = prev;
    }

    function inkBlot(g, x, y, rx, ry, color, alpha) {
        const prev = g.globalAlpha;
        g.globalAlpha = prev * alpha;
        g.drawImage(glowCanvas(color), x - rx, y - ry, rx * 2, ry * 2);
        g.globalAlpha = prev;
    }

    function svgImage(key, build) {
        let image = images.get(key);
        if (!image) {
            image = new Image();
            try { image.src = 'data:image/svg+xml,' + encodeURIComponent(build()); } catch (err) { image.failed = true; }
            images.set(key, image);
        }
        return image;
    }

    function raster(key, image) {
        let c = rasters.get(key);
        if (c) return c;
        if (!image || image.failed || !image.complete || !image.naturalWidth) return null;
        c = document.createElement('canvas');
        c.width = ACTION_SPRITE_W * ACTION_SPRITE_RES;
        c.height = ACTION_SPRITE_H * ACTION_SPRITE_RES;
        c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
        rasters.set(key, c);
        return c;
    }

    function tinted(canvas, color, key) {
        if (!canvas) return null;
        const id = (key || canvas.dataset?.key || '') + '|' + color;
        let c = tints.get(id);
        if (c && c.src === canvas) return c.canvas;
        if (tints.size > ACTION_TINT_CAP) tints.clear();
        const out = document.createElement('canvas');
        out.width = canvas.width;
        out.height = canvas.height;
        const g = out.getContext('2d');
        g.drawImage(canvas, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = color;
        g.fillRect(0, 0, out.width, out.height);
        tints.set(id, { src: canvas, canvas: out });
        return out;
    }

    function sourceOf(unit) {
        return unit.src || unit.enemy || unit.unit || unit.data || unit.source || unit;
    }

    function isPlayerUnit(unit) {
        return unit.side === 'player' || unit.isPlayer === true;
    }

    function lookKeyFor(unit) {
        if (isPlayerUnit(unit)) {
            const look = typeof playerLook === 'function' ? playerLook() : null;
            if (!look) return { key: 'fallback:player', build: null, kind: 'human' };
            const key = 'me:' + JSON.stringify(look);
            return { key, kind: 'human', build: () => humanoidSvg(look, { title: (typeof state !== 'undefined' && state.name) || 'Tu sĩ' }) };
        }
        const src = sourceOf(unit);
        const look = unit.look || src.look;
        const kind = unit.kind || src.kind || 'human';
        const realm = src.realmIndex ?? unit.realm ?? 0;
        if (look && typeof humanoidSvg === 'function') {
            const full = { ringRealm: src.shownRealm ?? realm, ringStage: src.realmStage ?? unit.stage ?? 0, ...look };
            return { key: 'look:' + JSON.stringify(full), kind: 'human', build: () => humanoidSvg(full, { title: src.name || '' }) };
        }
        if (typeof MONSTER_DRAW !== 'undefined' && MONSTER_DRAW[kind] && typeof monsterSvg === 'function') {
            const tier = typeof worldTierOfRealm === 'function' ? worldTierOfRealm(realm).id : realm;
            return { key: `m:${kind}:${tier}`, kind, build: () => monsterSvg(kind, realm, src.name || '') };
        }
        if (typeof enemyAvatarSvg === 'function') {
            const tier = typeof worldTierOfRealm === 'function' ? worldTierOfRealm(realm).id : realm;
            return { key: `e:${kind}:${tier}`, kind, build: () => enemyAvatarSvg({ ...src, look: null, kind: null, realmIndex: realm }) };
        }
        return { key: 'fallback:' + kind, kind, build: null };
    }

    /* Ảnh của một đơn vị: giữ theo đối tượng, người chơi làm mới mỗi 2 giây vì đồ mặc có thể đổi */
    function spriteFor(unit, now = performance.now()) {
        let m = unitMemo.get(unit);
        if (!m || (isPlayerUnit(unit) && now - m.at > 2000)) {
            const info = lookKeyFor(unit);
            if (!m || m.key !== info.key) m = { key: info.key, kind: info.kind, image: info.build ? svgImage(info.key, info.build) : null, at: now };
            m.at = now;
            unitMemo.set(unit, m);
        }
        const canvas = raster(m.key, m.image);
        return { key: m.key, kind: m.kind, canvas, base: BASE_FACING[m.kind] || 1 };
    }

    function shadow(g, x, y, rx, ry, alpha = 0.32) {
        inkBlot(g, x, y, rx * 1.25, ry * 1.4, '#05080a', alpha * 1.6);
    }

    function fallbackBody(g, w, h, color) {
        const grad = g.createLinearGradient(0, -h, 0, 0);
        grad.addColorStop(0, rgba(color, 0.95));
        grad.addColorStop(1, rgba(mix(color, '#000000', 0.5), 0.95));
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, -h * 0.92);
        g.quadraticCurveTo(w * 0.42, -h * 0.6, w * 0.34, -4);
        g.lineTo(-w * 0.34, -4);
        g.quadraticCurveTo(-w * 0.42, -h * 0.6, 0, -h * 0.92);
        g.fill();
        g.fillStyle = '#e9dcc6';
        g.beginPath();
        g.arc(0, -h * 0.78, w * 0.15, 0, TAU);
        g.fill();
    }

    /* Vẽ hình đứng ở chân (x, y). legs: pha bước đi, cắt vạt áo làm hai bên so le */
    function drawSprite(g, canvas, x, y, o = {}) {
        const w = o.w || ACTION_SPRITE_W, h = o.h || ACTION_SPRITE_H;
        g.save();
        g.translate(x + (o.ox || 0), y - (o.lift || 0));
        if (o.rot) {
            g.translate(0, -h * 0.45);
            g.rotate(o.rot);
            g.translate(0, h * 0.45);
        }
        g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
        if (o.alpha != null) g.globalAlpha *= Math.max(0, Math.min(1, o.alpha));
        const top = -h + 6;
        if (!canvas) fallbackBody(g, w, h, o.color || '#6f7f86');
        else if (o.legs != null) {
            const cw = canvas.width, ch = canvas.height, cut = 0.8;
            const s = Math.sin(o.legs), c = Math.cos(o.legs);
            const amp = o.legAmp ?? 3;
            g.drawImage(canvas, 0, 0, cw, ch * cut, -w / 2, top, w, h * cut + 0.5);
            const ly = top + h * cut;
            g.drawImage(canvas, 0, ch * cut, cw / 2, ch * (1 - cut), -w / 2 + c * amp * 0.6, ly - Math.max(0, s) * amp, w / 2, h * (1 - cut));
            g.drawImage(canvas, cw / 2, ch * cut, cw / 2, ch * (1 - cut), c * -amp * 0.6, ly - Math.max(0, -s) * amp, w / 2, h * (1 - cut));
        } else g.drawImage(canvas, -w / 2, top, w, h);
        g.restore();
    }

    /* Tan biến: cắt thành dải ngang, mỗi dải trôi lệch và nhạt dần như mực loang trong nước */
    function drawDissolve(g, canvas, x, y, o, p, seed) {
        if (!canvas) return drawSprite(g, canvas, x, y, { ...o, alpha: 1 - p });
        const w = o.w || ACTION_SPRITE_W, h = o.h || ACTION_SPRITE_H;
        const rows = 12, cw = canvas.width, ch = canvas.height;
        g.save();
        g.translate(x, y);
        g.scale(o.flip ? -1 : 1, 1);
        const top = -h + 6;
        for (let i = 0; i < rows; i++) {
            const part = i / rows;
            const a = Math.max(0, Math.min(1, 1 - p * 1.7 + (part - 0.5) * 0.8));
            if (a <= 0) continue;
            const dx = Math.sin(i * 7.31 + seed) * p * 18;
            const dy = -p * 26 * (1 - part);
            g.globalAlpha = a;
            g.drawImage(canvas, 0, ch * part, cw, ch / rows, -w / 2 + dx, top + h * part + dy, w, h / rows + 0.6);
        }
        g.restore();
    }

    function facingAngle(f) {
        if (typeof f !== 'number' || isNaN(f)) return 0;
        if (f === 1) return 0;
        if (f === -1) return Math.PI;
        return f;
    }

    function facingDir(f) {
        return Math.cos(facingAngle(f)) < -0.05 ? -1 : 1;
    }

    function swordShape(g, len, width, color, edge) {
        const grad = g.createLinearGradient(0, -width, 0, width);
        grad.addColorStop(0, mix(color, '#ffffff', 0.7));
        grad.addColorStop(0.5, color);
        grad.addColorStop(1, mix(color, '#000000', 0.45));
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(len * 0.5, 0);
        g.lineTo(len * 0.3, -width);
        g.lineTo(-len * 0.3, -width);
        g.lineTo(-len * 0.3, width);
        g.lineTo(len * 0.3, width);
        g.closePath();
        g.fill();
        g.strokeStyle = edge || rgba('#ffffff', 0.6);
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(len * 0.5, 0);
        g.lineTo(-len * 0.3, 0);
        g.stroke();
        g.fillStyle = '#c9a046';
        g.fillRect(-len * 0.34, -width * 2.2, len * 0.05, width * 4.4);
        g.fillStyle = '#3a2a1e';
        g.fillRect(-len * 0.5, -width * 0.7, len * 0.17, width * 1.4);
    }

    function realmAura() {
        const realm = (typeof state !== 'undefined' && state.realmIndex) || 0;
        return (typeof realmAuraColor === 'function' && realmAuraColor(realm)) || '#9fd3ff';
    }

    function trackTraveler(x, y, now) {
        const t = traveler;
        if (t.lastX != null) {
            const dx = x - t.lastX, dy = y - t.lastY, d = Math.hypot(dx, dy);
            if (d > 0.4) {
                t.moveAt = now;
                t.dirX = t.dirX * 0.7 + (dx / d) * 0.3;
                t.dirY = t.dirY * 0.7 + (dy / d) * 0.3;
            }
            if (d > 3 || now - t.lastT > 60) {
                t.trail.push({ x, y, t: now });
                t.lastT = now;
            }
        }
        t.lastX = x;
        t.lastY = y;
        while (t.trail.length && now - t.trail[0].t > ACTION_TRAVEL_TRAIL_MS) t.trail.shift();
        if (t.trail.length > 40) t.trail.shift();
        return now - t.moveAt < 140;
    }

    function windLines(g, x, y, dirX, dirY, now, strength, color) {
        const len = Math.hypot(dirX, dirY) || 1;
        const bx = -dirX / len, by = -dirY / len;
        const px = -by, py = bx;
        g.strokeStyle = rgba(color, 0.5 * strength);
        g.lineWidth = 1.2;
        g.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
            const phase = ((now / 380 + i * 0.37) % 1);
            const off = (i - 2.5) * 7;
            const sx = x + px * off + bx * (14 + phase * 48);
            const sy = y + py * off + by * (14 + phase * 48);
            const l = 14 + (i % 3) * 6;
            g.globalAlpha = (1 - phase) * strength;
            g.beginPath();
            g.moveTo(sx, sy);
            g.lineTo(sx + bx * l, sy + by * l);
            g.stroke();
        }
        g.globalAlpha = 1;
    }

    /* ---------- họa sư & bách thú: chọn hình, lấy khung, vẽ khung ---------- */
    const lookMerge = new WeakMap();
    const tierLooks = new Map();
    const stateClock = new WeakMap();
    let playerFig = null;

    function hasPainter() { return typeof ActionPainter !== 'undefined'; }
    function hasCreature(kind) { return typeof ActionBestiary !== 'undefined' && ActionBestiary.has(kind); }

    function mergedLook(look, ring, stage, boss = false) {
        let m = lookMerge.get(look);
        if (!m) { m = new Map(); lookMerge.set(look, m); }
        const k = ring + ':' + stage + ':' + (boss ? 1 : 0);
        let v = m.get(k);
        if (!v) { v = { ringRealm: ring, ringStage: stage, ...look, boss: boss || !!look.boss }; m.set(k, v); }
        return v;
    }

    function tierLook(realm) {
        const tier = typeof worldTierOfRealm === 'function' ? worldTierOfRealm(realm) : null;
        const id = tier ? tier.id : 'x';
        let l = tierLooks.get(id);
        if (!l) {
            const pal = tier ? tier.palette : ['#1d3a2c', '#2f5d3f', '#7bb26a'];
            l = { robe: pal[1], trim: pal[2], hair: '#1b1b22', hairStyle: 4, weapon: 'sword', outfit: 'martial' };
            tierLooks.set(id, l);
        }
        return l;
    }

    /* Ngoại hình người chơi: dựng lại từ đồ đang mặc mỗi 2 giây */
    function playerFigure(now = performance.now()) {
        if (!playerFig || now - playerFig.at > 2000) {
            const look = typeof playerLook === 'function' ? playerLook() : {};
            if (typeof state !== 'undefined' && state.race && look.race == null) look.race = state.race;
            const key = JSON.stringify(look);
            if (!playerFig || playerFig.key !== key) playerFig = { type: 'char', look, key, at: now, realm: (typeof state !== 'undefined' && state.realmIndex) || 0 };
            playerFig.at = now;
        }
        return playerFig;
    }

    /* Nhân vật thần thoại theo tên: dáng chuẩn của truyền thuyết, áp cho mọi đơn vị mang tên đó */
    const MYTHIC = [
        [/bàn cổ/, { type: 'char', look: { body: 'm', special: 'giant', hairStyle: 1, hair: '#2a1a10', beard: 2, skin: '#c98a5a', eyes: '#ffcf40', outfit: 'giant', robe: '#6b4a2a', sash: '#3a2a1a', weapon: 'great_axe', weaponColor: '#ffd479', props: ['leaves', 'markings'], aura: '#ffcf40' } }],
        [/hồng quân/, { type: 'char', look: { body: 'm', hairStyle: 0, hair: '#ecebf2', beard: 2, robe: '#efe8da', trim: '#ffd479', outfit: 'dao', weapon: 'whisk', weaponColor: '#ffffff', helmStyle: 'guan', crownColor: '#ffd479', aura: '#fff4c8' } }],
        [/la hầu|ma tổ/, { type: 'char', merge: { outfit: 'ma', eyes: '#ff3b3b', aura: '#a8342a', props: ['veins'] }, look: { body: 'm', hairStyle: 1, hair: '#2b2b35', robe: '#2b0b12', trim: '#a8342a', weapon: 'sword', weaponColor: '#a8342a' } }],
        [/kim ô/, { type: 'creature', kind: 'bird', palette: ['#5a1a08', '#d9801e', '#ffe07a'] }],
        [/côn bằng/, { type: 'creature', kind: 'bird', palette: ['#0e1e3a', '#2a4f8f', '#9fd3ff'] }],
        [/đế giang/, { type: 'creature', kind: 'chaos', palette: ['#3a0a12', '#a83a2a', '#ffcf40'] }],
        [/nữ oa/, { type: 'char', merge: { special: 'snake_tail' }, look: { body: 'f', hairStyle: 6, robe: '#3e7d5a', outfit: 'dancer' } }]
    ];
    /* Hỗn Độn Đạo Giả: mỗi vị một dáng riêng theo tên */
    const CANON = {
        vong_ky: { special: 'nine', outfit: 'dancer', robe: '#f2ead8', trim: '#ffd479', hair: '#f4f0e8', helmStyle: 'crown', crownColor: '#ffd479', aura: '#ffe9a0', weapon: null },
        vo_danh: { special: 'formless', outfit: 'dao', robe: '#bfe8f0', trim: '#e8f8ff', aura: '#bfe8ff', crown: null },
        thich_thien: { special: 'destroyer', outfit: 'kasaya', robe: '#2a0b0b', trim: '#ff7a2a', skin: '#8a5a4a', eyes: '#ffcf40', weapon: 'khakkhara', weaponColor: '#ffb04a', aura: '#ff7a2a', props: ['beads'], crown: null },
        am_duong: { special: 'yinyang', outfit: 'dancer', robe: '#f4f0e8', hair: '#f4f0e8', trim: '#1a1714', sash: '#1a1714', aura: '#e9eef7', weaponColor: '#f4f0e8' },
        hd_vo_thuc: { special: 'cocoon', outfit: 'dao', robe: '#e8f4f4', hair: '#5fe6e6', aura: '#5fe6e6' },
        hd_thu_cuu: { special: 'chaos_lord', outfit: 'huvo', robe: '#0a2a30', trim: '#5fe6e6', hair: '#0e3a40', eyes: '#5fe6e6', crown: 'huvo', crownColor: '#5fe6e6', crownStage: 3, weapon: 'huvo', weaponColor: '#5fe6e6', aura: '#5fe6e6', huVoGear: { armor: true } }
    };
    const canonByLook = new WeakMap();
    let canonReady = false;

    function canonOf(look) {
        if (!look || typeof look !== 'object') return look;
        if (!canonReady && typeof NPCS !== 'undefined') {
            canonReady = true;
            for (const id in CANON) if (NPCS[id] && NPCS[id].look) canonByLook.set(NPCS[id].look, { ...NPCS[id].look, ...CANON[id] });
        }
        return canonByLook.get(look) || look;
    }

    /* Kẻ địch hình người có bộ tranh riêng, nhận theo tên */
    const FOE_ART = [
        [/huyết khẩu/i, 'foe_huyet_khau'], [/hàn thi/i, 'foe_han_thi'], [/huyết nô/i, 'foe_huyet_no'], [/truy binh/i, 'foe_truy_binh'], [/ngục tốt/i, 'foe_nguc_tot'],
        [/trảm thánh vệ/i, 'foe_tram_thanh_ve'], [/thổ phỉ|đạo tặc/i, 'foe_bandit'], [/tà tu|hắc bào/i, 'foe_ta_tu'], [/thiên binh/i, 'foe_thien_binh'],
        [/kim giáp|kim tiên phá trận|ma gia tứ tướng/i, 'foe_kim_giap'], [/quỷ sai/i, 'foe_quy_sai'], [/a tu la/i, 'foe_a_tu_la']
    ];
    const foeLooks = new WeakMap();
    function foeLook(name, look) {
        if (!look || typeof look !== 'object' || look.sprite) return look;
        const art = FOE_ART.find(([re]) => re.test(name));
        if (!art) return look;
        const by = foeLooks.get(look) || foeLooks.set(look, {}).get(look);
        return by[art[1]] || (by[art[1]] = { ...look, sprite: art[1], special: null });
    }

    const mythicMemo = new Map();
    function mythicOf(name, look) {
        const n = String(name || '').toLowerCase();
        if (!n) return null;
        for (const [re, d] of MYTHIC) {
            if (!re.test(n)) continue;
            if (d.type === 'creature') return d;
            const key = n + '|' + (look ? 1 : 0);
            let v = mythicMemo.get(key);
            if (!v) { v = { type: 'char', look: look && d.merge ? { ...look, ...d.merge } : d.look }; if (mythicMemo.size > 200) mythicMemo.clear(); mythicMemo.set(key, v); }
            return v;
        }
        return null;
    }

    function figureOf(unit, now = performance.now()) {
        if (isPlayerUnit(unit) && !unit.look) return playerFigure(now);
        const src = sourceOf(unit);
        const name = unit.name || src.name || '';
        let look = canonOf(unit.look || src.look);
        let kind = unit.kind || src.kind;
        const realm = src.realmIndex ?? unit.realmIndex ?? unit.realm ?? 0;
        const tier = unit.tier || src.tier || null;
        const boss = !!(unit.boss || unit.isBoss || unit.bossId || src.boss || src.isBoss || src.bossId || tier === 'Boss' || tier === 'boss');
        const myth = mythicOf(name, look);
        if (myth && myth.type === 'creature') return { type: 'creature', kind: myth.kind, realm, boss, tier, name, palette: myth.palette };
        if (myth) look = myth.look;
        look = foeLook(name, look);
        if (look) return { type: 'char', look: mergedLook(look, src.shownRealm ?? realm, src.realmStage ?? unit.stage ?? 0, boss), realm, boss, tier, name };
        if (kind && kind !== 'human' && hasCreature(kind)) return { type: 'creature', kind, realm, boss, tier, name };
        return { type: 'char', look: foeLook(name, tierLook(realm)), realm, boss, tier, name };
    }

    function frameFor(fig, o = {}) {
        if (!fig) return null;
        if (fig.type === 'creature') {
            if (!hasCreature(fig.kind)) return null;
            return ActionBestiary.frame(fig.kind, { state: o.state, t: o.t, facing: o.facing, rim: o.rim, boss: fig.boss, tier: fig.tier, realm: fig.realm, name: fig.name, palette: fig.palette });
        }
        if (!hasPainter()) return null;
        return ActionPainter.frame(fig.look, { state: o.state, castType: o.castType, castSkill: o.castSkill, castPose: o.castPose, castHold: o.castHold, chargeK: o.chargeK, t: o.t, facing: o.facing, rim: o.rim });
    }

    function drawFrame(g, rec, x, y, o = {}) {
        if (!rec || !rec.canvas) return;
        const s = o.scale || 1;
        if (rec.pixel === 2 && ActionPainter.blitPixel(g, rec, x, y, o)) return;
        g.save();
        g.translate(x, y);
        if (rec.flip) g.scale(-1, 1);
        if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1);
        if (o.alpha != null) g.globalAlpha *= Math.max(0, Math.min(1, o.alpha));
        if (rec.pixel) g.imageSmoothingEnabled = false;
        g.drawImage(o.canvas || rec.canvas, -rec.ax * s, -rec.ay * s, rec.fw * s, rec.fh * s);
        g.restore();
    }

    function dissolveFrame(g, rec, x, y, scale, p, seed = 0) {
        if (!rec || !rec.canvas) return;
        const c = rec.canvas, s = scale || 1, rows = 14;
        if (rec.pixel === 2) {
            g.save();
            const k = c.height / (rec.fh * s);          // đơn vị logic -> pixel gốc của hình
            if (ActionPainter.pixelSpace(g, rec, x, y, s)) {
                const base = g.globalAlpha;
                for (let i = 0; i < rows; i++) {
                    const part = i / rows, y0 = Math.round(c.height * part), y1 = Math.round(c.height * (i + 1) / rows);
                    const a = Math.max(0, Math.min(1, 1 - p * 1.7 + (part - 0.5) * 0.8));
                    if (a <= 0) continue;
                    g.globalAlpha = base * a;
                    g.drawImage(c, 0, y0, c.width, y1 - y0, Math.round(Math.sin(i * 7.31 + seed) * p * 18 * k) - rec.pax, y0 - rec.pay - Math.round(p * 26 * (1 - part) * k), c.width, y1 - y0);
                }
                g.restore();
                return;
            }
            g.restore();
        }
        const w = rec.fw * s, h = rec.fh * s, left = -rec.ax * s, top = -rec.ay * s;
        g.save();
        g.translate(x, y);
        if (rec.flip) g.scale(-1, 1);
        const base = g.globalAlpha;
        for (let i = 0; i < rows; i++) {
            const part = i / rows;
            const a = Math.max(0, Math.min(1, 1 - p * 1.7 + (part - 0.5) * 0.8));
            if (a <= 0) continue;
            g.globalAlpha = base * a;
            g.drawImage(c, 0, c.height * part, c.width, c.height / rows, left + Math.sin(i * 7.31 + seed) * p * 18, top + h * part - p * 26 * (1 - part), w, h / rows + 0.6);
        }
        g.restore();
    }

    /* Thời gian trong trạng thái: t cho sẵn, hoặc since (mốc ms), hoặc id để tự nhớ lúc đổi trạng thái */
    function timeIn(o, now) {
        if (o.t != null) return o.t;
        if (o.since != null) return (now - o.since) / 1000;
        if (o.id && typeof o.id === 'object') {
            let m = stateClock.get(o.id);
            if (!m || m.state !== o.state) { m = { state: o.state, at: now }; stateClock.set(o.id, m); }
            return (now - m.at) / 1000;
        }
        return now / 1000;
    }

    function drawCharacter(g, look, x, y, o = {}) {
        if (!hasPainter()) return null;
        const now = o.now ?? performance.now();
        const L = ActionPainter.resolve(look == null || look === 'player' ? playerFigure(now).look : canonOf(look));
        const s = o.scale || 1;
        const rec = ActionPainter.frame(L, { state: o.state, castType: o.castType, castSkill: o.castSkill, castPose: o.castPose, castHold: o.castHold, chargeK: o.chargeK, facing: o.facing, t: timeIn(o, now), rim: o.rim, force: o.force });
        if (o.aura !== false && L.aura) {
            const prev = g.globalCompositeOperation;
            g.globalCompositeOperation = 'lighter';
            glow(g, x, y - rec.height * s * 0.55, rec.height * s * 0.62, L.aura, (0.14 + (L.rich >= 4 ? 0.06 : 0) + Math.sin(now / 420) * 0.03) * (o.alpha ?? 1));
            g.globalCompositeOperation = prev;
        }
        drawFrame(g, rec, x, y, { scale: s, alpha: o.alpha });
        if (o.flash > 0) drawFrame(g, rec, x, y, { scale: s, alpha: Math.min(1, o.flash), canvas: tinted(rec.canvas, '#ffffff', rec.key) });
        rec.x = x; rec.y = y; rec.scale = s; rec.top = y - rec.height * s;
        return rec;
    }

    function drawCreature(g, kind, x, y, o = {}) {
        if (!hasCreature(kind) && hasCreature('beast')) kind = 'beast';
        if (!hasCreature(kind)) return null;
        const now = o.now ?? performance.now();
        const s = o.scale || 1;
        const rec = ActionBestiary.frame(kind, { state: o.state, t: timeIn(o, now), facing: o.facing, rim: o.rim, boss: o.boss, tier: o.tier, realm: o.realm, force: o.force, name: o.name, palette: o.palette });
        if (o.boss && o.aura !== false) {
            const prev = g.globalCompositeOperation;
            g.globalCompositeOperation = 'lighter';
            glow(g, x, y - rec.height * s * 0.6, rec.height * s * (rec.tails ? 1.5 : 1.1), rec.aura || '#c8e6ff', (0.26 + Math.sin(now / 380) * 0.07) * (o.alpha ?? 1));
            g.globalCompositeOperation = prev;
        }
        drawFrame(g, rec, x, y, { scale: s, alpha: o.alpha });
        if (o.flash > 0) drawFrame(g, rec, x, y, { scale: s, alpha: Math.min(1, o.flash), canvas: tinted(rec.canvas, '#ffffff', rec.key) });
        rec.x = x; rec.y = y; rec.scale = s; rec.top = y - rec.height * s;
        return rec;
    }

    /* Nhân vật đi trên bản đồ lớn: đi bộ, ngự kiếm, hay tự bay */
    function drawTraveler(g, x, y, mode, facing, now = performance.now()) {
        const moving = trackTraveler(x, y, now);
        const t = traveler;
        const lr = (facing == null || moving ? t.dirX < -0.1 : facingDir(facing) < 0) ? 'left' : 'right';
        let face = lr;
        if (moving && Math.abs(t.dirY) > Math.abs(t.dirX) * 1.4) face = (t.dirY < 0 ? 'up-' : 'down-') + lr;
        g.save();
        if (mode === 'sword') {
            const lift = 16 + Math.sin(now / 420) * 3;
            shadow(g, x, y + 2, 16, 5, 0.18);
            const tr = t.trail;
            g.globalCompositeOperation = 'lighter';
            for (let i = 1; i < tr.length; i++) {
                const a = i / tr.length;
                g.strokeStyle = rgba('#9fdcff', a * 0.35);
                g.lineWidth = 6 * a;
                g.beginPath();
                g.moveTo(tr[i - 1].x, tr[i - 1].y - lift + 3);
                g.lineTo(tr[i].x, tr[i].y - lift + 3);
                g.stroke();
            }
            glow(g, x, y - lift + 3, 34, '#7fd4ff', 0.45 + Math.sin(now / 160) * 0.1);
            g.globalCompositeOperation = 'source-over';
            if (moving) windLines(g, x, y - lift, t.dirX, t.dirY, now, 1, '#e8f6ff');
            drawCharacter(g, null, x, y - lift, { state: 'fly_sword', facing: face, t: now / 1000, now });
        } else if (mode === 'step') {
            /* Đạp không: nhún theo nhịp, đầu nhịp đẩy ra một vòng khí */
            const p = now % 760 / 760, lift = 10 + 20 * Math.pow(Math.sin(Math.PI * p), 0.75);
            shadow(g, x, y + 2, 15 - lift * 0.12, 5, 0.18);
            g.strokeStyle = rgba('#e8f6ff', 0.75 * (1 - p));
            g.lineWidth = 2.6 * (1 - p) + 0.5;
            g.beginPath(); g.ellipse(x, y - 8, 7 + p * 22, 3 + p * 7, 0, 0, TAU); g.stroke();
            if (moving) windLines(g, x, y - lift, t.dirX, t.dirY, now, 0.6, '#e8f6ff');
            drawCharacter(g, null, x, y - lift, { state: moving ? 'walk' : 'idle', facing: face, t: now / 1800, now });
        } else if (mode === 'fly') {
            const lift = 26 + Math.sin(now / 520) * 4;
            const aura = realmAura();
            shadow(g, x, y + 2, 14, 4, 0.14);
            const tr = t.trail;
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < tr.length; i++) {
                const a = (i + 1) / tr.length;
                const age = (now - tr[i].t) / ACTION_TRAVEL_TRAIL_MS;
                glow(g, tr[i].x + Math.sin(i * 1.7 + now / 200) * 3 * age, tr[i].y - lift - 26, 22 * a + 6, aura, 0.22 * a);
                if (i % 3 === 0) glow(g, tr[i].x + Math.sin(i * 3.1) * 12 * age, tr[i].y - lift - 30 - age * 20, 4, '#ffffff', 0.6 * (1 - age));
            }
            g.globalCompositeOperation = 'source-over';
            if (moving) windLines(g, x, y - lift - 20, t.dirX, t.dirY, now, 0.7, aura);
            drawCharacter(g, null, x, y - lift, { state: moving ? 'fly' : 'idle', facing: face, t: now / 1000, now });
        } else {
            shadow(g, x, y, 17, 6);
            drawCharacter(g, null, x, y, { state: moving ? 'walk' : 'idle', facing: face, t: now / 1000, now });
        }
        g.restore();
    }

    const TIER_COLORS = { 'Thường': '#d8d8d0', 'Tinh anh': '#8fd0ff', 'Thống lĩnh': '#ffb84d' };

    /* Quái đi lang thang trong vùng săn trên bản đồ cảnh */
    function drawMonster(g, enemy, x, y, now = performance.now()) {
        let m = monsterMemo.get(enemy.ref || enemy);
        if (!m) { m = { x, y, moveAt: -1e9, dir: Math.random() < 0.5 ? -1 : 1, seed: Math.random() * 100 }; monsterMemo.set(enemy.ref || enemy, m); }
        const dx = x - m.x, dy = y - m.y;
        if (Math.hypot(dx, dy) > 0.3) {
            m.moveAt = now;
            if (Math.abs(dx) > 0.2) m.dir = dx < 0 ? -1 : 1;
        }
        m.x = x;
        m.y = y;
        const moving = enemy.moving || now - m.moveAt < 160;
        const fig = figureOf(enemy, now);
        const boss = fig.boss;
        const scale = boss ? 1.35 : enemy.tier === 'Thống lĩnh' ? 1.2 : enemy.tier === 'Tinh anh' ? 1.08 : 1;
        const dir = enemy.facing != null ? facingDir(enemy.facing) : m.dir;
        const facing = dir < 0 ? 'left' : 'right';
        const busy = enemy.state && enemy.state !== 'idle' && enemy.state !== 'move';
        const st = busy ? enemy.state : moving ? 'walk' : 'idle';
        const t = busy && enemy.stateAt != null ? (now - enemy.stateAt) / 1000 : now / 1000 + m.seed;
        if (!boss && enemy.tier === 'Thống lĩnh') {
            g.save();
            g.globalCompositeOperation = 'lighter';
            glow(g, x, y - ACTION_SPRITE_H * scale * 0.4, ACTION_SPRITE_W * scale * 1.1, '#ffcf8a', 0.28 + Math.sin(now / 380 + m.seed) * 0.08);
            g.restore();
        }
        shadow(g, x, y, 17 * scale, 6 * scale);
        let rec = null;
        if (fig.type === 'char') {
            if (boss) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - ACTION_SPRITE_H * scale * 0.4, ACTION_SPRITE_W * scale * 1.1, '#c8e6ff', 0.28 + Math.sin(now / 380 + m.seed) * 0.08); g.restore(); }
            rec = drawCharacter(g, fig.look, x, y, { state: st, facing, t, scale, rim: '#f0c9b4', castType: enemy.castType, now });
        } else rec = drawCreature(g, fig.kind, x, y, { state: st, facing, t, scale, rim: '#f0c9b4', boss, tier: fig.tier, realm: fig.realm, now, name: fig.name, palette: fig.palette });
        if (!rec) drawSprite(g, spriteFor(enemy, now).canvas, x, y, { w: ACTION_SPRITE_W * scale, h: ACTION_SPRITE_H * scale, flip: dir < 0, legs: moving ? now / 120 + m.seed : null });
        const h = rec ? rec.height * scale + 4 : ACTION_SPRITE_H * scale;
        if (enemy.name) {
            g.font = `bold ${12 + (boss ? 2 : 0)}px 'Noto Serif', "Times New Roman", serif`;
            g.textAlign = 'center';
            g.lineWidth = 3;
            g.strokeStyle = 'rgba(8,10,12,.85)';
            g.strokeText(enemy.name, x, y - h - 2);
            g.fillStyle = boss ? '#ff8a7a' : TIER_COLORS[enemy.tier] || '#d8d8d0';
            g.fillText(enemy.name, x, y - h - 2);
            if (enemy.realmIndex != null && typeof REALMS !== 'undefined' && typeof STAGES !== 'undefined') {
                const mine = typeof state !== 'undefined' ? (state.realmIndex || 0) * 4 + (state.realmStage || 0) : 0;
                const theirs = enemy.realmIndex * 4 + (enemy.realmStage || 0);
                const rank = realmUnknown(enemy.realmIndex) ? RANK_UNSEEN : realmRankText(enemy.realmIndex, enemy.realmStage || 0);
                g.font = `11px 'Noto Serif', "Times New Roman", serif`;
                g.strokeText(rank, x, y - h + 11);
                g.fillStyle = theirs > mine + 1 ? '#ff7a6a' : theirs > mine ? '#f2c87a' : '#bfe0c8';
                g.fillText(rank, x, y - h + 11);
            }
        }
        return rec;
    }

    return {
        rgb, rgba, mix, glow, glowCanvas, inkBlot, spriteFor, tinted, drawSprite, drawDissolve, shadow,
        facingAngle, facingDir, swordShape, drawTraveler, drawMonster, sourceOf, isPlayerUnit,
        figureOf, frameFor, canonOf, mythicOf, drawFrame, dissolveFrame, drawCharacter, drawCreature, playerFigure,
        clear() {
            rasters.clear();
            tints.clear();
            playerFig = null;
            if (hasPainter()) ActionPainter.clear();
            if (typeof ActionBestiary !== 'undefined') ActionBestiary.clear();
        }
    };
})();
