/* ===========================================================
   HIỆU ỨNG CHIÊU THỨC — ảnh điểm ảnh 2.5D (assets/skills), 8 khung mỗi dải.
   Gắn vào ActionFx, không sửa fx.js: chiêu bay, tia, vùng, hình đứng, hào quang quanh người,
   nổ theo hệ, sét nối, nội tại thể chất. Thiếu ảnh nào thì trở về nét vẽ thủ tục cũ.
   Quy tắc: người luôn nổi trước hiệu ứng (hàng 0 vẽ sau lưng, hàng 1 thấp vẽ trước chân).
=========================================================== */
const ACTION_SKILLFX_DIR = 'assets/skills/';
/* Ảnh đi theo phiên bản của file này để trình duyệt không giữ bản cũ */
const ACTION_SKILLFX_VER = (typeof document !== 'undefined' && document.currentScript && (document.currentScript.src.match(/\?.*$/) || [''])[0]) || '';
/* kind: proj bay ngang (đầu về phải) · up bay, đầu hướng lên · slash vệt chém · ground mặt đất · stand hình đứng · aura quanh người · ray ô tia lặp
   r = bán kính chiêu ứng với tỉ lệ 1 · ax = điểm neo ngang trong ô · foot = từ mép dưới ô tới mặt đất · rows 2 = sau lưng + trước chân
   once = diễn một lượt · matte = vật rắn, không cộng sáng · hit = hình đứng tự có cú nổ */
const ACTION_SKILLFX_SHEETS = {
    sword_qi: { kind: 'slash', r: 16 }, wind_blade: { kind: 'slash', r: 16 }, slash: { kind: 'slash', r: 16 }, blood_slash: { kind: 'slash', r: 16 }, shadow_claw: { kind: 'slash', r: 16 },
    fireball: { kind: 'proj', r: 17, ax: 0.77 }, qi_bolt: { kind: 'proj', r: 13, ax: 0.78 }, dark_orb: { kind: 'proj', r: 16, ax: 0.72 }, star_rain: { kind: 'proj', r: 16, ax: 0.78 },
    meteor: { kind: 'proj', r: 20, ax: 0.78, fall: true }, rock_throw: { kind: 'proj', r: 16, ax: 0.74, matte: true }, flying_swords: { kind: 'proj', r: 13, ax: 0.62, fall: true },
    ice_shard: { kind: 'proj', r: 12, ax: 0.66 }, ink_brush: { kind: 'proj', r: 16, ax: 0.6 }, fox_swarm: { kind: 'proj', r: 16, ax: 0.62 }, dragon_head: { kind: 'proj', r: 20, ax: 0.62 }, phoenix_wing: { kind: 'proj', r: 18, ax: 0.62 },
    spirit_butterfly: { kind: 'up', r: 15 }, ink_crow: { kind: 'up', r: 15 }, talisman: { kind: 'up', r: 14, stand: true, foot: 16, fix: true },
    holy_beam: { kind: 'ray', r: 14 }, void_rift: { kind: 'ray', r: 14 },
    vortex_pull: { kind: 'ground', r: 120, fps: 9 }, chaos_vortex: { kind: 'ground', r: 120, fps: 9 }, poison_mist: { kind: 'ground', r: 116, fps: 5 }, summon_circle: { kind: 'ground', r: 74, fps: 5 },
    thorn_aura: { kind: 'ground', r: 82, fps: 5 }, petal_storm: { kind: 'ground', r: 108, fps: 8 }, taiji: { kind: 'ground', r: 146, fps: 5 }, tru_tien: { kind: 'ground', r: 146, fps: 5 }, frost_nova: { kind: 'ground', r: 116, once: true },
    earth_spike: { kind: 'stand', r: 70, rows: 2, foot: 24, once: true, matte: true, hit: true }, flame_pillar: { kind: 'stand', r: 80, rows: 2, foot: 22, hit: true }, thunder_cloud: { kind: 'stand', r: 60, single: true, foot: 26, once: true, hit: true, front: true },
    golden_palm: { kind: 'stand', r: 110, single: true, rows: 2, foot: 58, once: true, hit: true }, wood_vine: { kind: 'stand', r: 56, rows: 2, foot: 24, once: true }, water_wave: { kind: 'stand', r: 62, single: true, foot: 16, once: true, hit: true },
    spirit_fire: { kind: 'stand', r: 26, foot: 14, fix: true }, yao_fire: { kind: 'stand', r: 26, foot: 14, fix: true }, tru_tien_sword: { kind: 'stand', r: 28, foot: 20, fix: true }, that_bao: { kind: 'stand', r: 60, foot: 38, fix: true }, chieu_yeu: { kind: 'stand', r: 60, foot: 38, fix: true },
    tam_bao: { kind: 'stand', r: 60, foot: 38, fix: true }, tiep_dan: { kind: 'stand', r: 60, foot: 38, fix: true },
    lotus_shield: { kind: 'aura', rows: 2, foot: 34, fps: 6 }, golden_bell: { kind: 'aura', rows: 2, foot: 26, fps: 6 }, heal_light: { kind: 'aura', rows: 2, foot: 28 }, buff_aura: { kind: 'aura', rows: 2, foot: 28 },
    guard_kim: { kind: 'aura', once: true }, leech_drop: { kind: 'proj', r: 8, ax: 0.7 }
};
ACTION_SKILLFX_SHEETS.lightning = { ...ACTION_SKILLFX_SHEETS.thunder_cloud, file: 'thunder_cloud' };
for (const el of ['kim', 'moc', 'thuy', 'hoa', 'tho', 'hon']) {
    ACTION_SKILLFX_SHEETS['burst_' + el] = { kind: 'burst', r: 96, once: true };
    ACTION_SKILLFX_SHEETS['ring_' + el] = { kind: 'ground', r: 95, fps: 4 };
}
const ACTION_SKILLFX_EL = { Kim: 'kim', 'Mộc': 'moc', 'Thủy': 'thuy', 'Hỏa': 'hoa', 'Thổ': 'tho', 'Hỗn Nguyên': 'hon' };
/* Chiêu không có dạng bay / dạng tia riêng thì mượn hình cùng hệ */
const ACTION_SKILLFX_EL_PROJ = { kim: 'flying_swords', moc: 'wind_blade', thuy: 'ice_shard', hoa: 'fireball', tho: 'rock_throw', hon: 'dark_orb' };
const ACTION_SKILLFX_EL_RAY = { kim: 'holy_beam', hoa: 'holy_beam', tho: 'holy_beam', moc: 'holy_beam', thuy: 'void_rift', hon: 'void_rift' };
const ACTION_SKILLFX_TINT = { kim: '#ffc83a', moc: '#3cf09c', thuy: '#48b8ff', hoa: '#ff7a1c', tho: '#e8a850', hon: '#c86cff' };
/* Phối cảnh mặt đất: chiều dọc nén lại */
const ACTION_SKILLFX_GROUND_Y = 0.6;
const ACTION_SKILLFX_FRAMES = 8;
const ACTION_SKILLFX_FPS = 11;
const ACTION_SKILLFX_ONCE_FPS = 17;
const ACTION_SKILLFX_GLOW = 0.16;
const ACTION_SKILLFX_STAND_LIFE = 0.75;
const ACTION_SKILLFX_BURST_MS = 470;
/* Vụ nổ vẽ sau nhãn địa điểm: phần cuối tan nhanh để không che chữ */
const ACTION_SKILLFX_BURST_FADE = 0.55;
/* Nhiều vụ nổ cùng hệ một lúc thì thu nhỏ dần để không chói kín màn hình */
const ACTION_SKILLFX_BURST_CROWD = 3;
const ACTION_SKILLFX_RAY_LIFE = 0.24;
/* Vùng rộng hơn hình đứng: rải thêm vài hình quanh tâm thay vì phóng to cho vỡ điểm ảnh */
const ACTION_SKILLFX_SPREAD_FROM = 1.45;
const ACTION_SKILLFX_MAX_GROW = 1.4;
const ACTION_SKILLFX_ARC_REDRAW_MS = 55;
const ACTION_SKILLFX_LEECH_MS = 380;
const ACTION_SKILLFX_CHANNEL_MS = 260;
/* Màn hình nhỏ (thế giới bị thu lại): phóng chiêu nhỏ lên để vẫn đọc được, vùng sát thương thì giữ đúng cỡ */
const ACTION_SKILLFX_MIN_SCALE = 0.72;
const ACTION_SKILLFX_MAX_BOOST = 1.5;
/* Mức hiệu ứng theo GameQuality (js/world/quality.js), nơi giữ lựa chọn của người chơi và tự hạ khi máy chậm.
   thap: bỏ lớp cộng sáng, bớt hạt, giữ ít ảnh · vua: đủ sáng nhưng nạp theo nhu cầu · cao: nạp trước cả bộ */
const ACTION_SKILLFX_LEVELS = {
    cao: { glow: true, bursts: 28, stands: 40, sparks: 1, sheets: 200, preload: true },
    vua: { glow: true, bursts: 16, stands: 26, sparks: 0.75, sheets: 40, preload: false },
    thap: { glow: false, bursts: 8, stands: 14, sparks: 0.45, sheets: 22, preload: false }
};
/* Máy cảm ứng: chỉ giữ chừng này dải ảnh đã giải nén, ít dùng nhất thì nhả trước */
const ACTION_SKILLFX_TOUCH_SHEETS = 32;
/* Tụ lực: sàn đấu báo mỗi ~110 ms, quá hạn này không báo nữa thì tắt */
const ACTION_SKILLFX_CHARGE_HOLD_MS = 190;

const ActionSkillArt = (() => {
    const TAU = Math.PI * 2;
    const S = ACTION_SKILLFX_SHEETS;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const imgs = new Map();
    let iconTimer = 0, useTick = 0, sheetCount = 0;

    /* ---------- mức hiệu ứng ---------- */
    const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const levelName = () => { const v = typeof GameQuality !== 'undefined' ? GameQuality.level() : 'cao'; return ACTION_SKILLFX_LEVELS[v] ? v : 'cao'; };
    const L = () => ACTION_SKILLFX_LEVELS[levelName()];
    const maxSheets = () => touch ? Math.min(L().sheets, ACTION_SKILLFX_TOUCH_SHEETS) : L().sheets;

    /* ---------- ảnh ---------- */
    function get(path, onReady) {
        let e = imgs.get(path);
        if (!e) {
            e = { img: new Image(), ok: false, bad: false, used: 0 };
            e.img.decoding = 'async';
            e.img.onload = () => { e.ok = true; if (onReady) onReady(e); };
            loadImageAgain(e.img, ACTION_SKILLFX_DIR + path + ACTION_SKILLFX_VER, () => { e.bad = true; });
            imgs.set(path, e);
        }
        return e;
    }
    function trimSheets() {
        if (sheetCount <= maxSheets()) return;
        const old = [...imgs].filter(([k, e]) => e.ok && k.startsWith('vfx/')).sort((a, b) => a[1].used - b[1].used);
        while (sheetCount > maxSheets() && old.length) { imgs.delete(old.shift()[0]); sheetCount--; }
    }
    function sheet(id) {
        const c = S[id];
        if (!c) return null;
        const e = get('vfx/' + (c.file || id) + '.webp', q => { q.n = ACTION_SKILLFX_FRAMES; q.rows = c.rows || 1; q.cw = q.img.width / q.n; q.ch = q.img.height / q.rows; q.c = c; q.id = id; sheetCount++; trimSheets(); });
        e.used = ++useTick;
        return e.ok ? e : null;
    }
    const missing = id => { const e = imgs.get('vfx/' + (S[id]?.file || id) + '.webp'); return !S[id] || !!(e && e.bad); };

    /* Icon xong thì xóa bộ đệm icon cũ để vẽ lại bằng tranh */
    function iconReady() {
        clearTimeout(iconTimer);
        iconTimer = setTimeout(() => {
            if (typeof ActionIcons !== 'undefined') ActionIcons.clear();
            if (typeof actionUiIsOpen === 'function' && actionUiIsOpen() && typeof actionUiRefresh === 'function') actionUiRefresh();
        }, 250);
    }
    function icon(motif) { const e = get('icons/' + motif + '.webp', iconReady); return e.ok ? e : null; }

    function elKey(el) {
        const e = typeof ActionFx !== 'undefined' && ActionFx.elementOf ? ActionFx.elementOf(Array.isArray(el) ? el[0] : el) : el;
        return ACTION_SKILLFX_EL[e] || 'hon';
    }
    const elOf = o => elKey(o.element || o.owner?.elements);

    /* ---------- bút vẽ ---------- */
    let boost = 1;
    function readScale(g) {
        const T = g.getTransform(), dpr = typeof GameQuality !== 'undefined' ? GameQuality.dpr() : (typeof window !== 'undefined' && window.devicePixelRatio) || 1, css = Math.hypot(T.a, T.b) / dpr;
        boost = css > 0 && css < ACTION_SKILLFX_MIN_SCALE ? Math.min(ACTION_SKILLFX_MAX_BOOST, ACTION_SKILLFX_MIN_SCALE / css) : 1;
    }
    /* Phóng theo số nguyên điểm ảnh màn hình (chọn số có tỉ lệ gần nhất, nên mật độ 1,5 không bị teo), bám lưới khi không xoay: không nhòe, không rung.
       exact = giữ đúng cỡ vùng sát thương (mặt đất), chấp nhận nội suy mịn */
    function pixel(g, e, frame, row, x, y, k, ax, ay, alpha, ang = 0, flip = false, exact = false) {
        if (alpha <= 0.01) return;
        const T = g.getTransform(), dev = Math.hypot(T.a, T.b) || 1, kd = k * dev, soft = exact || kd < 0.75;
        const lo = Math.max(1, Math.floor(kd)), q = soft ? kd : kd / lo < (lo + 1) / kd ? lo : lo + 1, i = ((frame % e.n) + e.n) % e.n, px = T.a * x + T.c * y + T.e, py = T.b * x + T.d * y + T.f;
        g.save();
        if (ang) { const c = Math.cos(ang) * q, s = Math.sin(ang) * q; g.setTransform(c, s, flip ? s : -s, flip ? -c : c, px, py); }
        else g.setTransform(flip ? -q : q, 0, 0, q, Math.round(px - ax * q) + ax * q, Math.round(py - ay * q) + ay * q);
        g.imageSmoothingEnabled = soft;
        if (soft) g.imageSmoothingQuality = L().glow ? 'high' : 'low';
        const w = e.cw, h = e.ch, a = g.globalAlpha * alpha;
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = a;
        g.drawImage(e.img, i * w, row * h, w, h, -ax, -ay, w, h);
        if (!e.c.matte && L().glow) {
            g.globalCompositeOperation = 'lighter';
            g.globalAlpha = a * ACTION_SKILLFX_GLOW;
            g.drawImage(e.img, i * w, row * h, w, h, -ax, -ay, w, h);
        }
        g.restore();
    }
    const frameAt = (e, now, seed) => Math.floor(now / 1000 * (e.c.fps || ACTION_SKILLFX_FPS) + seed * 7);

    const seeds = new WeakMap();
    function memo(o, now) {
        let m = seeds.get(o);
        if (!m) { m = { born: now, seed: Math.random() * 100, landed: false }; seeds.set(o, m); }
        return m;
    }
    function ageOf(o, m, now) {
        if (typeof o.age === 'number') return o.age;
        if (typeof o.elapsed === 'number') return o.elapsed;
        const st = o.born ?? o.start ?? o.t0 ?? o.createdAt;
        if (typeof st === 'number' && st > 1000 && st <= now + 1) return (now - st) / 1000;
        return (now - m.born) / 1000;
    }

    /* ---------- hình bay ---------- */
    /* Phi kiếm: kiếm quang chung của linhkhi.js, có vệt sáng kéo sau; các hình khác vẫn là ảnh điểm ảnh */
    function kiemBay(g, x, y, r, ang, now, seed, alpha, scale) {
        const len = clamp(r / 13, 0.7, 1.7) * 96 * scale * boost, tx = x + Math.cos(ang) * len * 0.42, ty = y + Math.sin(ang) * len * 0.42;
        if (L().glow) LinhKhi.veVet(g, 'Kim', x, y, ang, len * 1.7, 20 * scale * boost, alpha * (0.75 + 0.2 * Math.sin(now / 60 + seed)));
        LinhKhi.ve(g, 'kiem', 'Kim', tx, ty, ang, len, alpha, 1.1);
        return true;
    }
    function flyer(g, id, x, y, r, ang, now, seed, alpha, scale = 1) {
        if (id === 'flying_swords') return kiemBay(g, x, y, r, ang || 1e-6, now, seed, alpha, scale);
        const e = sheet(id);
        if (!e) return false;
        const c = e.c, up = c.kind === 'up', k = clamp(r / c.r, 0.8, ACTION_SKILLFX_MAX_GROW) * scale * boost;
        pixel(g, e, frameAt(e, now, seed), 0, x, y, k, e.cw * (up ? 0.5 : c.ax || 0.66), e.ch * (up ? 0.45 : 0.5), alpha, up ? ang + Math.PI / 2 : ang || 1e-6, !up && Math.abs(ang) > Math.PI / 2);
        return true;
    }
    const projId = o => { const k = S[o.fx]?.kind; return k === 'proj' || k === 'slash' || k === 'up' ? o.fx : ACTION_SKILLFX_EL_PROJ[elOf(o)]; };
    function projectile(g, p, now) {
        const m = memo(p, now), ang = typeof p.angle === 'number' ? p.angle : Math.atan2(p.vy || 0, p.vx || 1), r = p.radius || p.r || 12;
        if (p.beam) {
            if (!m.ray) { m.ray = { id: S[p.fx]?.kind === 'ray' ? p.fx : ACTION_SKILLFX_EL_RAY[elOf(p)], x1: p.x, y1: p.y, x2: p.x, y2: p.y, r, t0: now, end: now }; rays.push(m.ray); }
            m.ray.x2 = p.x; m.ray.y2 = p.y; m.ray.end = now;
            return true;
        }
        const id = projId(p), al = clamp(ageOf(p, m, now) / 0.05, 0, 1), sc = p.swarm ? 0.8 : 1;
        if (p.fused && p.fx2) {
            const id2 = projId({ fx: p.fx2, element: p.elements?.[1] || p.element });
            flyer(g, id2, p.x - Math.cos(ang) * r * 1.3, p.y - Math.sin(ang) * r * 1.3, r, ang, now, m.seed + 3, al * 0.75, sc * 0.85);
        }
        return flyer(g, id, p.x, p.y, r, ang, now, m.seed, al, sc);
    }

    /* ---------- tia ---------- */
    const rays = [];
    function drawRay(g, id, x1, y1, x2, y2, r, now, alpha) {
        const e = sheet(id), len = Math.hypot(x2 - x1, y2 - y1);
        if (!e || len < 4) return;
        const k = clamp(r / e.c.r, 0.7, 2.2) * boost, w = e.cw * k, h = e.ch * k, f = frameAt(e, now, 0) % e.n;
        g.save();
        g.translate(x1, y1);
        g.rotate(Math.atan2(y2 - y1, x2 - x1));
        g.imageSmoothingEnabled = false;
        for (const pass of L().glow ? [1, ACTION_SKILLFX_GLOW * 1.6] : [1]) {
            g.globalCompositeOperation = pass === 1 ? 'source-over' : 'lighter';
            g.globalAlpha = alpha * pass;
            for (let x = 0; x < len; x += w) { const d = Math.min(w, len - x); g.drawImage(e.img, f * e.cw, 0, e.cw * d / w, e.ch, x, -h / 2, d + 0.5, h); }
        }
        g.restore();
        const b = sheet(id === 'void_rift' ? 'burst_hon' : 'burst_kim');
        if (b) for (const [x, y, q] of [[x1, y1, 0.22], [x2, y2, 0.36]]) pixel(g, b, 1 + frameAt(b, now, 0) % 3, 0, x, y, q * k, b.cw / 2, b.ch / 2, alpha);
    }

    /* ---------- vùng ---------- */
    const stands = [];
    function stand(id, a, R, life, now, extra) {
        const e = sheet(id);
        if (!e) return;
        stands.push(Object.assign({ id, a, R, t0: now, seed: Math.random() * 100, life }, extra));
        while (stands.length > L().stands) stands.shift();
    }
    function standArea(id, a, R, life, now, extra) {
        const c = S[id], many = c.kind === 'stand' && !c.single && !c.fix && R / c.r > ACTION_SKILLFX_SPREAD_FROM;
        stand(id, a, many ? c.r : R, life, now, extra);
        if (!many || stands.filter(s => s.id === id && s.ox != null && Math.hypot(s.a.x - a.x, s.a.y - a.y) < R).length > 2) return;
        const n = L().glow ? 5 : 3, seed = Math.random() * TAU;
        for (let i = 0; i < n; i++) stand(id, a, c.r, life, now, { ...extra, ox: Math.cos(seed + i * TAU / n) * R * 0.66, oy: Math.sin(seed + i * TAU / n) * R * 0.44, t0: now + 40 + i * 25 });
    }
    function ground(g, id, x, y, R, now, seed, alpha, frame) {
        const e = sheet(id);
        if (e) pixel(g, e, frame ?? frameAt(e, now, seed), 0, x, y, R / e.c.r, e.cw / 2, e.ch / 2, alpha, 0, false, true);
    }
    const falls = [];
    function area(g, a, now) {
        const m = memo(a, now), age = ageOf(a, m, now), delay = a.delay || 0, c = S[a.fx], el = elOf(a), R = a.radius || a.r || 40;
        if (age < delay) {
            if (c?.fall) falls.push({ id: a.fx, x: a.x, y: a.y, k: age / delay, R, seed: m.seed });
            return;
        }
        const t = age - delay, dur = a.duration > 0 ? a.duration : 0.45, fade = clamp(t / 0.1, 0, 1) * clamp((dur - t) / 0.22, 0, 1), first = !m.landed, foe = a.hostile || a.owner?.side === 'foe';
        m.landed = true;
        if (a.line) {
            if (first) dashes.push({ ...a.line, id: projId(a), el, t0: now, r: 20 });
            return;
        }
        const shape = a.shape || (a.length ? 'line' : a.arc || a.spread ? 'cone' : 'circle');
        if (shape === 'line' || shape === 'beam' || shape === 'rect') {
            const ang = a.angle || 0, len = a.length || R * 3;
            hold.push([c?.kind === 'ray' ? a.fx : ACTION_SKILLFX_EL_RAY[el], a.x, a.y, a.x + Math.cos(ang) * len, a.y + Math.sin(ang) * len, (a.width || R) / 2, a.channel ? clamp(t / 0.1, 0, 1) : fade]);
            return;
        }
        if (shape === 'cone') {
            if (first) slashes.push({ id: c?.kind === 'slash' ? a.fx : 'slash', x: a.x, y: a.y, ang: a.angle || 0, R, t0: now });
            return;
        }
        if (a.summon) {
            ground(g, 'summon_circle', a.x, a.y, 40, now, m.seed, fade * 0.95);
            if (first) stand(a.icon === '👹' ? 'yao_fire' : 'spirit_fire', a, 26, dur, now);
            return;
        }
        if (a.relic === 'tru_tien_sword') { if (first) stand('tru_tien_sword', a, R, dur, now); return; }
        if (a.relic === 'taiji' || a.relic === 'tru_tien') { ground(g, a.relic, a.x, a.y, R, now, m.seed, fade * 0.9); return; }
        if (a.relic === 'tiep_dan') { if (first) { stand('tiep_dan', a, 60, 0.9, now); addBurst(a.x, a.y, R * 0.8, el); } return; }
        const kind = c?.kind;
        /* Hình đứng đi theo người lâu (phản đòn, hộ thân): đổi thành chuông vàng quanh thân, không để vật lớn đứng sau lưng suốt mấy giây */
        if (kind === 'stand' && a.follow && !a.channel && dur > 1.2) { if (first) stand('golden_bell', a, R, dur, now); return; }
        if (a.channel) {
            ground(g, kind === 'ground' ? a.fx : 'ring_' + el, a.x, a.y, R, now, m.seed, clamp(t / 0.15, 0, 1) * 0.8);
            if (kind === 'stand' && now - (m.next || 0) > ACTION_SKILLFX_CHANNEL_MS) {
                m.next = now;
                const q = Math.random() * TAU, d = Math.sqrt(Math.random()) * R * 0.8;
                stand(a.fx, { x: a.x + Math.cos(q) * d, y: a.y + Math.sin(q) * d * 0.7, fx: a.fx }, 44, ACTION_SKILLFX_STAND_LIFE, now);
            }
            if (kind === 'aura' && first) stand(a.fx, a, R, dur, now);
            return;
        }
        if (kind === 'ground') {
            if (c.once) { if (first) stand(a.fx, a, R, ACTION_SKILLFX_FRAMES / ACTION_SKILLFX_ONCE_FPS, now, { flat: true }); }
            else ground(g, a.fx, a.x, a.y, R, now, m.seed, fade * (foe ? 0.8 : 0.92));
            return;
        }
        if (kind === 'aura') { if (first) stand(a.fx, a, R, Math.max(dur, 0.7), now); return; }
        if (kind === 'stand' || (c?.stand && a.trap)) {
            if (a.trap || dur > 1) ground(g, 'ring_' + el, a.x, a.y, R, now, m.seed, fade * 0.55);
            if (first) standArea(a.fx, a, R, Math.max(dur, c.once ? ACTION_SKILLFX_FRAMES / ACTION_SKILLFX_ONCE_FPS + 0.12 : ACTION_SKILLFX_STAND_LIFE), now, { flip: c.once && Math.cos(a.angle || 0) < 0 });
            return;
        }
        if (kind === 'slash' && a.angle != null) { if (first) slashes.push({ id: a.fx, x: a.x, y: a.y, ang: a.angle, R: R * 0.7, t0: now, mid: true }); return; }
        if (dur > 0.7) ground(g, 'ring_' + el, a.x, a.y, R, now, m.seed, fade * 0.7);
        if (first) addBurst(a.x, a.y, R, el);
    }

    /* Địch ra chiêu: dải đỏ trên mặt đất chỉ hướng và tầm để né (vùng có độ trễ đã có vòng báo riêng) */
    const cues = [];
    const LINE_CUES = ['bolt', 'swarm', 'beam', 'chain', 'dash', 'wave'];
    function addCue(c, def, aim, p, now) {
        const ang = aim ? Math.atan2(aim.y - c.y, aim.x - c.x) : c.facing || 0, line = LINE_CUES.includes(def.type);
        if (!line && def.type !== 'fan' && def.type !== 'nova') return;
        const len = def.type === 'dash' ? p.distance || 230 : def.type === 'wave' ? (p.step || 80) * (p.segments || 4) : def.type === 'nova' ? p.radius || 150 : Math.min(p.range || 500, 420);
        cues.push({ c, type: line ? 'line' : def.type, ang, len, w: def.type === 'wave' ? (p.radius || 60) * 0.8 : def.type === 'beam' ? (p.width || 28) / 2 : Math.max(10, p.radius || p.width / 2 || 12), spread: Math.min(TAU, p.spread || 0.6) / 2 + 0.06, t0: now, ms: def.type === 'beam' ? 460 : 400 });
        if (cues.length > 12) cues.shift();
    }
    function drawCues(g, now) {
        for (let i = cues.length - 1; i >= 0; i--) {
            const q = cues[i], k = (now - q.t0) / q.ms;
            if (k >= 1 || q.c.state === 'dead') { cues.splice(i, 1); continue; }
            const al = 1 - k * k, len = q.len * clamp(0.35 + k * 1.6, 0, 1);
            g.save();
            g.translate(q.c.x, q.c.y);
            const fill = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, len));
            fill.addColorStop(0, 'rgba(255,92,60,0.08)'); fill.addColorStop(0.7, 'rgba(240,58,40,0.34)'); fill.addColorStop(1, q.type === 'nova' ? 'rgba(255,80,50,0.5)' : 'rgba(240,58,40,0)');
            g.globalAlpha = al; g.fillStyle = fill; g.strokeStyle = 'rgba(255,110,76,0.75)'; g.lineWidth = 1.5;
            g.beginPath();
            if (q.type === 'line') { g.rotate(q.ang); g.moveTo(0, -q.w * 0.5); g.lineTo(len, -q.w); g.lineTo(len + q.w, 0); g.lineTo(len, q.w); g.lineTo(0, q.w * 0.5); g.closePath(); }
            else if (q.type === 'fan') { g.moveTo(0, 0); g.arc(0, 0, len, q.ang - q.spread, q.ang + q.spread); g.closePath(); }
            else { g.scale(1, ACTION_SKILLFX_GROUND_Y); g.arc(0, 0, len, 0, TAU); }
            g.fill(); g.stroke();
            g.restore();
        }
    }

    /* Hình đứng và hào quang: hàng 0 sau lưng nhân vật, hàng 1 trước chân */
    /* Người đang bay thì hào quang, vòng ấn theo lên cao */
    const high = a => (ActionFx.liftOf ? ActionFx.liftOf(a.follow || a) : 0);
    function drawStands(g, now, row) {
        if (row === 0) {
            for (let i = stands.length - 1; i >= 0; i--) {
                const s = stands[i], t = (now - s.t0) / 1000;
                if ((s.a.dead || s.a.follow?.state === 'dead') && t > ACTION_SKILLFX_STAND_LIFE - 0.2) s.life = Math.min(s.life, t + 0.2);
                if (t >= s.life) stands.splice(i, 1);
            }
            stands.sort((p, q) => (q.flat ? 1 : 0) - (p.flat ? 1 : 0) || p.a.y + (p.oy || 0) - q.a.y - (q.oy || 0));
        }
        for (const s of stands) {
            const e = sheet(s.id);
            if (!e) continue;
            const c = e.c, t = (now - s.t0) / 1000, one = e.rows === 1, at = one ? (c.front ? 1 : 0) : row;
            if (at !== row || t < 0) continue;
            const f = c.once ? Math.min(e.n - 1, Math.floor(t * ACTION_SKILLFX_ONCE_FPS)) : frameAt(e, now, s.seed);
            const al = clamp((s.life - t) / 0.18, 0, 1) * clamp(t / 0.07, 0.3, 1);
            if (s.flat) { pixel(g, e, f, 0, s.a.x, s.a.y - high(s.a), s.R / c.r, e.cw / 2, e.ch / 2, al, 0, false, true); continue; }
            const k = (c.fix || c.kind === 'aura' ? 1 : clamp(s.R / c.r, 0.8, ACTION_SKILLFX_MAX_GROW)) * (c.kind === 'aura' ? 1 : boost);
            /* hào quang lâu: mở đầu rõ, sau đó dịu xuống để không che nhân vật */
            const calm = c.kind === 'aura' && s.life > 1.2 ? 1 - 0.42 * clamp((t - 0.7) / 0.5, 0, 1) : 1;
            pixel(g, e, f, one ? 0 : row, s.a.x + (s.ox || 0), s.a.y + (s.oy || 0) - high(s.a), k, e.cw / 2, e.ch - (c.foot ?? e.ch / 2), al * calm, 0, !!s.flip);
        }
    }

    /* ---------- nét ngắn ---------- */
    const gather = { at: -1e9 };
    const slashes = [], dashes = [], hold = [], arcs = [], drops = [], marks = [], halos = [];
    function drawShort(g, now) {
        for (let i = slashes.length - 1; i >= 0; i--) {
            const s = slashes[i], k = (now - s.t0) / 240, e = sheet(s.id);
            if (k >= 1) { slashes.splice(i, 1); continue; }
            if (!e) continue;
            const q = clamp(s.R / 62, 0.7, 2.4) * boost, d = s.mid ? 0 : s.R * (0.42 + 0.26 * k);
            pixel(g, e, Math.floor(k * 8), 0, s.x + Math.cos(s.ang) * d, s.y + Math.sin(s.ang) * d * 0.9, q, e.cw * 0.6, e.ch / 2, 1 - k * k, s.ang || 1e-6, Math.abs(s.ang) > Math.PI / 2);
        }
        for (let i = dashes.length - 1; i >= 0; i--) {
            const s = dashes[i], t = (now - s.t0) / 1000;
            if (t > 0.34) { dashes.splice(i, 1); continue; }
            const k = clamp(t / 0.16, 0, 1), al = clamp((0.34 - t) / 0.16, 0, 1), x = s.x1 + (s.x2 - s.x1) * k, y = s.y1 + (s.y2 - s.y1) * k, ang = Math.atan2(s.y2 - s.y1, s.x2 - s.x1), nx = -Math.sin(ang), ny = Math.cos(ang);
            for (const [w, c, a] of [[13, ACTION_SKILLFX_TINT[s.el], 0.5], [7, ACTION_SKILLFX_TINT[s.el], 0.85], [2.6, '#ffffff', 1]]) {
                g.globalAlpha = al * a;
                g.fillStyle = c;
                g.beginPath(); g.moveTo(s.x1, s.y1); g.lineTo(x + nx * w, y + ny * w); g.lineTo(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10); g.lineTo(x - nx * w, y - ny * w); g.closePath(); g.fill();
            }
            g.globalAlpha = 1;
            flyer(g, s.id, x, y, s.r, ang, now, i, al);
        }
        /* tụ lực: chùm sáng theo hệ lớn dần ở tay, đủ lực thì bừng to */
        if (now - gather.at < ACTION_SKILLFX_CHARGE_HOLD_MS) {
            const e = sheet('burst_' + gather.el);
            if (e) pixel(g, e, gather.k >= 1 ? 2 + frameAt(e, now, 0) % 3 : frameAt(e, now, 0) % 2, 0, gather.x, gather.y, (0.16 + 0.34 * gather.k) * boost, e.cw / 2, e.ch / 2, 0.95);
        }
        /* vòng phi kiếm trên đầu, hiện dần rồi chĩa ra ngoài trước khi phóng */
        for (let i = halos.length - 1; i >= 0; i--) {
            const h = halos[i], t = (now - h.t0) / 1000;
            if (t > h.life) { halos.splice(i, 1); continue; }
            const n = L().glow ? 12 : 8, al = clamp((h.life - t) / 0.2, 0, 1);
            for (let j = 0; j < n; j++) {
                const on = clamp((t - j * 0.035) / 0.12, 0, 1), q = j / n * TAU + t * 0.9;
                if (on > 0) flyer(g, 'flying_swords', h.a.x + Math.cos(q) * 62, h.a.y - high(h.a) - 44 + Math.sin(q) * 40, 11, q, now, j, al * on, 0.8);
            }
        }
        for (const h of hold) drawRay(g, h[0], h[1], h[2], h[3], h[4], h[5], now, h[6]);
        hold.length = 0;
        for (let i = rays.length - 1; i >= 0; i--) {
            const r = rays[i], t = (now - r.end) / 1000;
            if (t > ACTION_SKILLFX_RAY_LIFE) { rays.splice(i, 1); continue; }
            drawRay(g, r.id, r.x1, r.y1, r.x2, r.y2, r.r * (1 - 0.5 * t / ACTION_SKILLFX_RAY_LIFE), now, 1 - (t / ACTION_SKILLFX_RAY_LIFE) ** 2);
        }
        for (const f of falls) {
            const q = 1 - f.k * f.k, x = f.x - 92 * q, y = f.y - 250 * q;
            flyer(g, f.id, x, y, clamp(f.R * 0.36, 14, 30), Math.atan2(250, 92), now, f.seed, clamp(f.k * 5, 0, 1));
        }
        falls.length = 0;
        drawArcs(g, now);
        for (let i = drops.length - 1; i >= 0; i--) {
            const d = drops[i], k = (now - d.t0) / d.ms;
            if (k >= 1) { drops.splice(i, 1); continue; }
            if (k < 0) continue;
            const q = k * k * (3 - 2 * k), at = u => { const v = u * u * (3 - 2 * u); return [d.x + (d.to.x - d.x) * v + d.bx * Math.sin(u * Math.PI), d.y + (d.to.y - 26 - d.y) * v + d.by * Math.sin(u * Math.PI)]; };
            const [x, y] = at(k), [x2, y2] = at(Math.min(1, k + 0.04));
            flyer(g, 'leech_drop', x, y, 8, Math.atan2(y2 - y, x2 - x), now, i, clamp(q * 8, 0, 1) * clamp((1 - k) * 8, 0, 1));
        }
        for (let i = marks.length - 1; i >= 0; i--) {
            const m = marks[i], f = Math.floor((now - m.t0) / 1000 * ACTION_SKILLFX_ONCE_FPS), e = sheet(m.id);
            if (f >= ACTION_SKILLFX_FRAMES) { marks.splice(i, 1); continue; }
            if (e) pixel(g, e, f, 0, m.to.x, m.to.y - 30 - high(m.to), boost, e.cw / 2, e.ch / 2, 1);
        }
    }

    /* Sét nối điểm: đường gãy vẽ lại vài lần mỗi giây, lõi trắng, viền theo màu hệ */
    function addArc(x1, y1, x2, y2, color, ms, now) { arcs.push({ x1, y1, x2, y2, color, ms, t0: now }); if (arcs.length > 24) arcs.shift(); }
    function drawArcs(g, now) {
        for (let i = arcs.length - 1; i >= 0; i--) {
            const a = arcs[i], k = (now - a.t0) / a.ms;
            if (k >= 1) { arcs.splice(i, 1); continue; }
            const tick = Math.floor((now - a.t0) / ACTION_SKILLFX_ARC_REDRAW_MS), len = Math.hypot(a.x2 - a.x1, a.y2 - a.y1), n = clamp(Math.round(len / 22), 3, 14), nx = -(a.y2 - a.y1) / (len || 1), ny = (a.x2 - a.x1) / (len || 1);
            const jit = j => { const s = Math.sin((j + 1) * 127.1 + tick * 311.7 + a.t0) * 43758.5; return (s - Math.floor(s) - 0.5) * 2; };
            g.save();
            g.lineJoin = 'miter';
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(a.x1, a.y1);
            for (let j = 1; j < n; j++) { const d = jit(j) * Math.min(15, len * 0.09), u = j / n; g.lineTo(a.x1 + (a.x2 - a.x1) * u + nx * d, a.y1 + (a.y2 - a.y1) * u + ny * d); }
            g.lineTo(a.x2, a.y2);
            for (const [w, c, al] of [[11, a.color, 0.28], [5, a.color, 0.95], [2, '#ffffff', 1]]) { g.lineWidth = w * boost; g.strokeStyle = c; g.globalAlpha = al * (1 - k * k); g.stroke(); }
            if (L().glow) for (let j = 2; j < n - 1; j += 3) {
                const u = j / n, d = jit(j) * Math.min(15, len * 0.09), x = a.x1 + (a.x2 - a.x1) * u + nx * d, y = a.y1 + (a.y2 - a.y1) * u + ny * d, s = jit(j + 40) > 0 ? 1 : -1;
                g.beginPath(); g.moveTo(x, y); g.lineTo(x + nx * s * 9 + 5, y + ny * s * 9 - 3); g.lineTo(x + nx * s * 17, y + ny * s * 17 + 4);
                g.lineWidth = 1.8; g.strokeStyle = '#ffffff'; g.globalAlpha = 0.85 * (1 - k); g.stroke();
            }
            g.restore();
        }
    }

    /* ---------- nổ theo hệ ---------- */
    const bursts = [];
    function addBurst(x, y, r, el, now) {
        /* Tuyệt kỹ R có phần nổ riêng, không chồng thêm vành nổ chung */
        if (r > 60 && SangFx.playing()) return;
        if (bursts.some(b => b.el === el && Math.hypot(b.x - x, b.y - y) < 12 && performance.now() - b.t0 < 120)) return;
        while (bursts.length >= L().bursts) bursts.shift();
        const crowd = bursts.filter(b => b.el === el).length;
        bursts.push({ x, y, r: clamp(r || 30, 18, 160) * (crowd >= ACTION_SKILLFX_BURST_CROWD ? 0.7 : 1), el, t0: performance.now() });
        sheet('burst_' + el);
    }
    function drawBursts(g) {
        const now = performance.now();
        for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i], k = (now - b.t0) / ACTION_SKILLFX_BURST_MS, e = sheet('burst_' + b.el);
            if (k >= 1) { bursts.splice(i, 1); continue; }
            if (e) pixel(g, e, Math.floor(clamp(k, 0, 0.999) * e.n), 0, b.x, b.y, clamp(b.r / e.c.r, 0.4, 2) * (b.r < 40 ? boost : 1), e.cw / 2, e.ch / 2, 1 - clamp((k - ACTION_SKILLFX_BURST_FADE) / (1 - ACTION_SKILLFX_BURST_FADE), 0, 1) ** 1.5);
        }
    }

    /* ---------- gắn vào ActionFx (không sửa fx.js) ---------- */
    let backDone = false, drawNow = 0;
    function install() {
        if (typeof ActionFx === 'undefined' || ActionFx.__skillArt) return;
        const F = ActionFx, dp = F.drawProjectile, da = F.drawArea, de = F.drawEffects, en = F.drawEntity, im = F.impact, sp = F.spawn, nb = F.number, rs = F.reset;
        F.__skillArt = true;
        /* cùng đồng hồ với lượt vẽ (sàn đấu có thể chạy giờ riêng), không trộn với performance.now */
        const clock = () => drawNow || performance.now();
        const sparks = (x, y, n, el, o) => F.burst(x, y, Math.max(2, Math.round(n * L().sparks)), Object.assign({ colors: [ACTION_SKILLFX_TINT[el], '#ffffff'], kinds: [5, 1], speed: 170, life: 0.34, size: 2.3, grav: 0, drag: 3.4 }, o));
        /* Trúng đòn: tia sáng gọn theo màu hệ, không vệt mực, không vòng trắng */
        const cleanHit = (x, y, o) => sparks(x, y, o.crit ? 13 : 7, elKey(o.element));
        const soloAt = (x, y) => [typeof ActionField !== 'undefined' ? ActionField : null, typeof ActionArena !== 'undefined' ? ActionArena : null]
            .some(A => A && Array.isArray(A.areas) && A.areas.some(a => a.x === x && a.y === y && S[a.fx] && (S[a.fx].hit || S[a.fx].kind === 'ground')));

        F.drawProjectile = function (g, p, now) {
            let ok = false;
            try { ok = projectile(g, p, now); } catch (e) { }
            if (!ok && missing(projId(p))) dp(g, p, now);
        };
        F.drawArea = function (g, a, now) {
            if (!a) return;
            readScale(g);
            const m = memo(a, now), waiting = ageOf(a, m, now) < (a.delay || 0) || a.fx === 'telegraph';
            if (waiting) da(g, a, now);
            if (a.fx === 'telegraph') return;
            try { area(g, a, now); } catch (e) { if (!waiting) da(g, a, now); }
        };
        const back = (g, now) => { backDone = true; drawNow = now; try { readScale(g); drawCues(g, now); drawStands(g, now, 0); drawBursts(g); } catch (e) { } };
        /* Vòng trạng thái kiểu cũ là nét trắng hình bầu dục quanh người: chặn đúng nét đó, thay bằng vòng ấn màu dưới chân.
           Sắc áo nhuộm và dấu trạng thái trên đầu vẫn do fx.js vẽ */
        const STATUS_RING = [['freeze', 'thuy'], ['slow', 'thuy'], ['root', 'moc'], ['stun', 'kim']];
        const noRing = (g, draw) => {
            let ring = false, rune = 0, depth = 0;
            const bp = g.beginPath, el = g.ellipse, st = g.stroke, sc = g.scale, sv = g.save, rs = g.restore, fr = g.fillRect;
            /* trận văn cũ nằm trong một nhóm nén dọc 0,62: bỏ nguyên nhóm đó */
            g.save = function () { depth++; return sv.call(this); };
            g.restore = function () { if (rune && depth === rune) rune = 0; depth--; return rs.call(this); };
            g.scale = function (x, y) { if (x === 1 && y === 0.62) rune = depth; return sc.call(this, x, y); };
            g.fillRect = function () { if (!rune) return fr.apply(this, arguments); };
            g.beginPath = function () { ring = false; return bp.call(this); };
            g.ellipse = function () { ring = true; return el.apply(this, arguments); };
            g.stroke = function () { if (!rune && (!ring || arguments.length)) return st.apply(this, arguments); };
            try { return draw(); } finally { for (const k of ['beginPath', 'ellipse', 'stroke', 'scale', 'save', 'restore', 'fillRect']) delete g[k]; }
        };
        F.drawEntity = function (g, ent, now) {
            if (!backDone) back(g, now);
            const marked = ent && ent.state !== 'dead' && ((ent.shield || 0) > 0 || ent.state === 'parry' || ent.state === 'cast' || ent.castHold || ent.statuses?.length);
            if (!marked) return en.apply(F, arguments);
            const hit = STATUS_RING.find(([k]) => ent.statuses?.some(s => s && s.kind === k));
            if (hit) ground(g, 'ring_' + hit[1], ent.x, ent.y, (ent.r || 18) * 1.7, now, 0, 0.75);
            if (ent.castHold && !hit) ground(g, 'ring_' + elOf({ owner: ent }), ent.x, ent.y, (ent.r || 18) * (1.7 + 0.6 * (ent.chargeK || 0)), now, 0, 0.9);
            if ((ent.shield || 0) > 0 && !stands.some(s => s.a.follow === ent && S[s.id].kind === 'aura')) ground(g, 'ring_kim', ent.x, ent.y, (ent.r || 18) * 1.9, now, 0, 0.7);
            return noRing(g, () => en.apply(F, arguments));
        };
        F.drawEffects = function (g, now) {
            if (!backDone) back(g, now);
            backDone = false;
            drawNow = now;
            trimSheets();
            g.save();
            try { drawStands(g, now, 1); drawShort(g, now); } catch (e) { }
            g.restore();
            return de(g, now);
        };
        F.reset = function () {
            for (const l of [stands, bursts, slashes, dashes, hold, arcs, drops, marks, halos, cues, rays, falls]) l.length = 0;
            return rs.apply(F, arguments);
        };
        F.impact = function (fx, x, y, opts = {}) { if (missing(fx) && !F.has(fx)) return im(fx, x, y, opts); if (opts.radius) addBurst(x, y, opts.radius, elKey(opts.element)); return cleanHit(x, y, opts); };
        F.spawn = function (kind, x, y, opts = {}) {
            const el = elKey(opts.element), now = clock();
            /* hai chiêu va nhau: hai chùm sáng nhỏ theo màu hai hệ */
            if (opts.clash) {
                const e2 = elKey(opts.elements?.find(q => elKey(q) !== el) || opts.element);
                addBurst(x - 10, y, 34, el); addBurst(x + 10, y - 6, 34, e2);
                F.shake(3);
                sparks(x, y, 8, el, { speed: 230 });
                return sparks(x, y, 8, e2, { speed: 230 });
            }
            switch (kind) {
                case 'hit': case 'crit':
                    if (kind === 'crit' || opts.crit) { F.shake(5); opts = { ...opts, crit: true }; }
                    return cleanHit(x, y, opts);
                case 'impact': return F.impact(opts.fx, x, y, opts);
                case 'splash': return sparks(x, y - 8, 4, el, { speed: 90 });
                case 'muzzle': return sparks(x, y, 3, el, { speed: 120, life: 0.2, angle: opts.angle, spread: 0.8 });
                case 'explosion':
                    if (!soloAt(x, y)) addBurst(x, y, opts.radius || 50, el);
                    F.shake(opts.shake ?? Math.min(12, (opts.radius || 50) / 7));
                    return sparks(x, y, 14, el, { speed: (opts.radius || 50) * 4, life: 0.45 });
                case 'sword_halo': halos.push({ a: opts.follow || { x, y }, t0: now, life: opts.duration || 0.8 }); return;
                case 'sword_burst':
                    addBurst(x, y, 96 + 14 * (opts.tier || 0), 'kim');
                    F.shake(9);
                    return sparks(x, y, 22, el, { speed: 380, life: 0.5 });
                case 'chain': case 'lightning_chain': {
                    const pts = opts.points || [{ x, y }, { x: opts.x2 ?? x, y: opts.y2 ?? y }], up = 26;
                    for (let i = 1; i < pts.length; i++) {
                        addArc(pts[i - 1].x, pts[i - 1].y - up, pts[i].x, pts[i].y - up, opts.violet || el === 'kim' || el === 'thuy' ? '#9a5cff' : ACTION_SKILLFX_TINT[el], Math.max(180, (opts.duration || 0.25) * 1000), now);
                        sparks(pts[i].x, pts[i].y - up, 5, el);
                    }
                    return;
                }
                case 'beam': rays.push({ id: ACTION_SKILLFX_EL_RAY[el], x1: x, y1: y, x2: opts.x2 ?? x, y2: opts.y2 ?? y, r: (opts.width || 10) * 0.8, t0: now, end: now }); return;
                case 'slash': slashes.push({ id: el === 'kim' && opts.element ? 'sword_qi' : 'slash', x, y: y - 22, ang: opts.angle || 0, R: opts.radius || 44, t0: now }); return;
                case 'heal': {
                    /* hồi nhiều nhịp liền: giữ một luồng đi theo người, không xếp chồng */
                    const old = stands.find(q => q.id === 'heal_light' && Math.hypot(q.a.x - x, q.a.y - y) < 90);
                    if (!old) stand('heal_light', opts.follow || { x, y }, 40, 0.9, now);
                    else { if (!old.a.follow && old.a.owner === undefined) { old.a.x = x; old.a.y = y; } old.life = Math.max(old.life, (now - old.t0) / 1000 + 0.6); }
                    return;
                }
                case 'levelup': case 'level_up': stand('buff_aura', opts.follow || { x, y }, 40, 1.1, now); return sparks(x, y - 30, 16, 'kim', { speed: 130, life: 0.9 });
                case 'cast':
                    if (opts.radius && !opts.follow && opts.radius < 30) { gather.x = x; gather.y = y; gather.el = el; gather.k = clamp((opts.radius - 8) / 18, 0, 1); gather.at = now; return sparks(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 60, 2, el, { speed: 30, life: 0.3 }); }
                    stand('ring_' + el, { x, y }, clamp((opts.radius || 34) * 1.3, 20, 60), 0.5, now, { flat: true }); return;
                case 'shield': marks.push({ id: 'guard_kim', to: opts.follow || { x, y }, t0: now }); return;
                case 'parry': marks.push({ id: 'guard_kim', to: { x, y }, t0: now }); F.shake(4); return sparks(x, y - 26, 14, 'kim', { speed: 300 });
                case 'dodge': case 'dust': case 'takeoff': case 'landing': F.burst(x, y, Math.round((kind === 'dodge' || kind === 'dust' ? 7 : 12) * L().sparks) + 1, { colors: [opts.color || '#d8c8a4'], kinds: [9], speed: 70, life: 0.5, size: 6, grow: 14, drag: 3, up: -10 }); return;
                case 'death': return sparks(x, y - 24, 20, el, { speed: 100, life: 0.9, up: -70, drag: 1.5 });
                case 'tam_proc': { const c = opts.follow || { x, y }; stand('ring_' + elKey((opts.def || opts).element), c, 34, 0.5, now, { flat: true }); return; }
            }
            if (S[kind] && F.has(kind) && kind !== 'telegraph') return F.impact(kind, x, y, { radius: 40, ...opts });
            return sp(kind, x, y, opts);
        };
        /* Lúc ra chiêu: vòng ấn theo hệ dưới chân. Chiêu của địch vẫn giữ đường báo hiệu đỏ để còn né */
        F.castCue = function (c, def, aim, p) {
            if (!c || !def) return;
            const el = elKey(def.element || def.elements), now = clock();
            if (c.side === 'foe') {
                stand('ring_' + el, c, 34 + 3 * Math.min(6, def.tier || 0), 0.6, now, { flat: true });
                addCue(c, def, aim, p || def.params || {}, now);
                return;
            }
            if (def.relicFx && S[def.relicFx]?.kind === 'stand') stand(def.relicFx, c, 60, 1, now, { oy: -34 });
            stand('ring_' + el, c, 40 + 3 * Math.min(6, def.tier || 0), 0.55, now, { flat: true });
            sparks(c.x, c.y - 26, 6 + (def.tier || 0), el, { speed: 90, life: 0.5, up: -40 });
        };
        F.number = function (x, y, value, kind) {
            if (value === 'Phong ấn') stand('that_bao', { x, y: y + 48 }, 60, 1.1, clock());
            if (value === 'Kim Cương') marks.push({ id: 'guard_kim', to: { x, y: y + 42 }, t0: clock() });
            return nb.apply(F, arguments);
        };
        installPassives(clock);
        installConstructs();
        preload();
    }

    /* Nội tại thể chất: Lôi Linh phóng sét sang kẻ kế, Bất Diệt Huyết (và mọi hút máu) kéo huyết châu về người đánh */
    function installPassives(clock) {
        const A = typeof ActionArena !== 'undefined' ? ActionArena : null;
        if (!A || A.__skillArt || typeof A.chainHit !== 'function') return;
        A.__skillArt = true;
        const ch = A.chainHit, dd = A.dealDamage, hl = A.heal;
        let victim = null;
        A.chainHit = function (source, from) {
            let best = null, bd = typeof ACTION_CHAIN_RANGE !== 'undefined' ? ACTION_CHAIN_RANGE : 200;
            for (const t of this.opponentsOf(source)) {
                if (t === from || t.state === 'dead') continue;
                const d = Math.hypot(t.x - from.x, t.y - from.y);
                if (d < bd) { best = t; bd = d; }
            }
            if (best) addArc(from.x, from.y - 28, best.x, best.y - 28, '#9a5cff', 260, clock());
            return ch.apply(this, arguments);
        };
        A.dealDamage = function (source, target) { const keep = victim; victim = target; try { return dd.apply(this, arguments); } finally { victim = keep; } };
        A.heal = function (target, amount, quiet) {
            const got = hl.apply(this, arguments), now = clock();
            if (quiet && got > 0 && victim && victim !== target && now - (memo(target, now).leech || 0) > ACTION_SKILLFX_LEECH_MS) {
                memo(target, now).leech = now;
                const n = L().glow ? 3 : 2;
                for (let i = 0; i < n; i++) drops.push({ x: victim.x, y: victim.y - 26, to: target, bx: (i - (n - 1) / 2) * 26, by: -26 - 8 * i, t0: now + i * 55, ms: 380 });
                if (drops.length > 24) drops.splice(0, drops.length - 24);
            }
            return got;
        };
    }

    /* Linh vật và bẫy đã có hình riêng: bỏ biểu tượng chữ đè lên trên */
    function installConstructs() {
        if (typeof ActionSkills === 'undefined' || !ActionSkills.draw || ActionSkills.__skillArt) return;
        const old = ActionSkills.draw;
        ActionSkills.__skillArt = true;
        ActionSkills.draw = function (g, now) { if (missing('spirit_fire') || missing('summon_circle')) return old(g, now); };
    }

    /* Nạp trước: máy khỏe nạp dần hết lúc rảnh, máy yếu chỉ nạp chiêu đang mang */
    function equipped() {
        try { return (ActionSkills.hud() || []).map(s => s.def).filter(Boolean); } catch (e) { return []; }
    }
    function preload() {
        const first = () => {
            for (const d of equipped()) { sheet(d.fx); const el = elKey(d.element); sheet('ring_' + el); sheet('burst_' + el); if (d.fx2) sheet(d.fx2); }
            for (const id of ['slash', 'guard_kim', 'leech_drop']) sheet(id);
        };
        const rest = () => {
            if (!L().preload || touch) return;
            const ids = Object.keys(S).filter(id => !S[id].file && !imgs.has('vfx/' + id + '.webp'));
            const step = () => { const id = ids.shift(); if (!id) return; sheet(id); setTimeout(step, 120); };
            step();
        };
        setTimeout(first, 1500);
        setTimeout(rest, 6000);
    }
    install();

    /* GameQuality giữ lựa chọn; nó gọi hàm này mỗi khi đổi mức để nhả bớt ảnh ngay */
    function setLevel() { trimSheets(); return levelName(); }

    return { icon, install, setLevel, level: levelName, loaded: path => get(path).ok, sheets: () => sheetCount };
})();
