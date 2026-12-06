/* ===========================================================
   ẢNH CHIÊU THỨC VẼ SẴN (AI, thủy mặc / quốc phong)
   Lớp phủ lên ActionFx: chiêu bay, vùng chiêu, trận đồ dưới đất, nổ trúng đòn,
   và tranh icon. Thiếu ảnh nào thì giữ nguyên nét vẽ thủ tục cũ.
   Ảnh có kênh alpha: vẽ thường cho rõ màu trên nền giấy sáng, rồi phủ thêm một lớp cộng sáng nhẹ.
=========================================================== */
const ACTION_SKILLFX_DIR = 'assets/skills/';
/* r = bay ngang (đầu về phải), c = vệt chém trăng khuyết (mặt lồi về trước), u = dựng đứng, o = tròn / nhìn từ trên */
const ACTION_SKILLFX_ORIENT = {
    sword_qi: 'c', flying_swords: 'r', slash: 'c', blood_slash: 'c', shadow_claw: 'c', wind_blade: 'c', fireball: 'r', spirit_fire: 'o',
    flame_pillar: 'u', phoenix_wing: 'r', ice_shard: 'r', frost_nova: 'o', lightning: 'u', thunder_cloud: 'o', water_wave: 'r', vortex_pull: 'o',
    chaos_vortex: 'o', wood_vine: 'r', thorn_aura: 'o', petal_storm: 'o', earth_spike: 'u', rock_throw: 'r', golden_palm: 'o', dark_orb: 'o',
    qi_bolt: 'r', void_rift: 'u', holy_beam: 'u', star_rain: 'r', meteor: 'r', lotus_shield: 'o', golden_bell: 'o', talisman: 'u',
    dragon_head: 'r', fox_swarm: 'r', ink_crow: 'r', spirit_butterfly: 'o', poison_mist: 'o', ink_brush: 'r', heal_light: 'o', buff_aura: 'u',
    summon_circle: 'o', taiji: 'o', tru_tien: 'o', tiep_dan: 'o', tam_bao: 'u', that_bao: 'u', chieu_yeu: 'u'
};
/* Hình phẳng nằm trên mặt đất (nén dọc theo phối cảnh) và hình tự xoay */
const ACTION_SKILLFX_FLAT = ['frost_nova', 'thunder_cloud', 'vortex_pull', 'chaos_vortex', 'thorn_aura', 'petal_storm', 'summon_circle', 'taiji', 'tru_tien', 'poison_mist', 'heal_light'];
const ACTION_SKILLFX_SPIN = ['vortex_pull', 'chaos_vortex', 'petal_storm', 'taiji', 'summon_circle', 'frost_nova', 'thorn_aura', 'spirit_fire', 'dark_orb'];
const ACTION_SKILLFX_EL = { Kim: 'kim', 'Mộc': 'moc', 'Thủy': 'thuy', 'Hỏa': 'hoa', 'Thổ': 'tho', 'Hỗn Nguyên': 'hon' };
const ACTION_SKILLFX_GROUND_Y = 0.6;
const ACTION_SKILLFX_FPS = 10;
const ACTION_SKILLFX_GLOW = 0.45;
const ACTION_SKILLFX_MAX_BURSTS = 40;

const ActionSkillArt = (() => {
    const TAU = Math.PI * 2;
    const imgs = new Map();
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    let iconTimer = 0;

    function get(path, onReady) {
        let e = imgs.get(path);
        if (!e) {
            e = { img: new Image(), ok: false, bad: false, n: 1 };
            e.img.decoding = 'async';
            e.img.onload = () => { e.ok = true; e.n = Math.max(1, Math.round(e.img.width / e.img.height)); if (onReady) onReady(); };
            e.img.onerror = () => { e.bad = true; };
            e.img.src = ACTION_SKILLFX_DIR + path;
            imgs.set(path, e);
        }
        return e.ok ? e : null;
    }

    /* Icon xong thì xóa bộ đệm icon cũ để vẽ lại bằng tranh */
    function iconReady() {
        clearTimeout(iconTimer);
        iconTimer = setTimeout(() => {
            if (typeof ActionIcons !== 'undefined') ActionIcons.clear();
            if (typeof actionUiIsOpen === 'function' && actionUiIsOpen() && typeof actionUiRefresh === 'function') actionUiRefresh();
        }, 250);
    }
    function icon(motif) { return get('icons/' + motif + '.webp', iconReady); }

    function elKey(el) {
        const e = typeof ActionFx !== 'undefined' && ActionFx.elementOf ? ActionFx.elementOf(Array.isArray(el) ? el[0] : el) : el;
        return ACTION_SKILLFX_EL[e] || 'hon';
    }

    /* một ô trong dải khung hình */
    function cell(g, e, frame, x, y, w, h) {
        const s = e.img.height, i = ((frame % e.n) + e.n) % e.n, a = g.globalAlpha;
        g.globalCompositeOperation = 'source-over';
        g.drawImage(e.img, i * s, 0, s, s, x, y, w, h);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a * ACTION_SKILLFX_GLOW;
        g.drawImage(e.img, i * s, 0, s, s, x, y, w, h);
        g.globalAlpha = a;
        g.globalCompositeOperation = 'source-over';
    }
    /* khổ ô theo hướng: r rộng 2:1, c/u cao 1:2, o vuông */
    const dims = (o, S) => o === 'r' ? [S, S * 0.5] : o === 'u' || o === 'c' ? [S * 0.5, S] : [S, S];
    const frameAt = (now, seed) => Math.floor(now / 1000 * ACTION_SKILLFX_FPS + seed * 7);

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

    /* ---------- chiêu bay ---------- */
    function projectile(g, p, now) {
        if (!p.fx || !ACTION_SKILLFX_ORIENT[p.fx]) return;
        const e = get('vfx/' + p.fx + '.webp');
        if (!e) return;
        const m = memo(p, now), t = ageOf(p, m, now);
        const o = ACTION_SKILLFX_ORIENT[p.fx];
        const ang = typeof p.angle === 'number' ? p.angle : Math.atan2(p.vy || 0, p.vx || 1);
        const r = p.radius || p.r || 10;
        const S = clamp(r * (o === 'r' ? 7.2 : o === 'c' ? 6.4 : 5), 44, 240) * (p.swarm ? 0.75 : 1);
        g.save();
        g.globalAlpha = clamp(t / 0.06, 0, 1) * 0.92;
        g.translate(p.x, p.y);
        if (o === 'r' || o === 'c') { g.rotate(ang); if (Math.abs(ang) > Math.PI / 2) g.scale(1, -1); g.translate(o === 'r' ? -S * 0.28 : -S * 0.08, 0); }
        else if (o === 'u') g.rotate(ang + Math.PI / 2);
        else g.rotate(ACTION_SKILLFX_SPIN.includes(p.fx) ? t * 5 : 0);
        const [w, h] = dims(o, S);
        cell(g, e, frameAt(now, m.seed), -w / 2, -h / 2, w, h);
        g.restore();
    }

    /* ---------- vùng chiêu ---------- */
    let tall = [];
    function area(g, a, now) {
        if (!a || a.fx === 'telegraph' || a.relic === 'tru_tien_sword') return;
        const m = memo(a, now), age = ageOf(a, m, now), delay = a.delay || 0;
        if (age < delay) return;
        const t = age - delay;
        const dur = a.duration > 0 ? a.duration : 0.45;
        const fade = clamp(t / 0.12, 0, 1) * clamp((dur - t) / 0.25, 0, 1);
        if (fade <= 0) return;
        const R = a.radius || a.r || 40;
        const el = elKey(a.element || a.owner?.elements);
        const shape = a.shape || (a.length ? 'line' : a.arc || a.spread ? 'cone' : 'circle');
        const fxE = a.fx && ACTION_SKILLFX_ORIENT[a.fx] ? get('vfx/' + a.fx + '.webp') : null;
        const o = ACTION_SKILLFX_ORIENT[a.fx];
        if (!m.landed) { m.landed = true; if (delay > 0 || a.burst) addBurst(a.x, a.y, R, el); }
        const fr = frameAt(now, m.seed);
        g.save();
        if (shape === 'line' || shape === 'beam' || shape === 'rect') {
            if (fxE) {
                const ang = a.angle || 0, len = a.length || R * 3, wid = (a.width || R * 0.6) * 2.4;
                g.globalAlpha = fade * 0.85;
                g.translate(a.x, a.y); g.rotate(ang);
                if (o === 'u') { g.rotate(Math.PI / 2); cell(g, fxE, fr, -wid / 2, -len, wid, len); }
                else cell(g, fxE, fr, 0, -wid / 2, len, wid);
            }
        } else if (shape === 'cone') {
            if (fxE) {
                const ang = a.angle || 0, S = R * 1.5, [w, h] = dims(o, S);
                g.globalAlpha = fade * 0.9;
                g.translate(a.x + Math.cos(ang) * R * 0.55, a.y + Math.sin(ang) * R * 0.55); g.rotate(ang + (o === 'u' ? Math.PI / 2 : 0));
                cell(g, fxE, fr, -w / 2, -h / 2, w, h);
            }
        } else {
            /* trận đồ ngũ hành xoay dưới chân */
            const ring = get('vfx/ring_' + el + '.webp');
            if (ring) {
                const RR = R * 1.18;
                g.save();
                g.globalAlpha = fade * (a.hostile || a.owner?.side === 'foe' ? 0.45 : 0.7);
                g.translate(a.x, a.y); g.scale(1, ACTION_SKILLFX_GROUND_Y); g.rotate(t * 0.7 + m.seed);
                cell(g, ring, 0, -RR, -RR, RR * 2, RR * 2);
                g.restore();
            }
            if (fxE) {
                if (o === 'u') tall.push({ e: fxE, fr, x: a.x, y: a.y, R, fade, fx: a.fx });
                else {
                    const S = R * 2.1;
                    g.globalAlpha = fade * 0.9;
                    g.translate(a.x, a.y);
                    if (ACTION_SKILLFX_FLAT.includes(a.fx)) g.scale(1, ACTION_SKILLFX_GROUND_Y + 0.15);
                    else g.translate(0, -R * 0.25);
                    if (ACTION_SKILLFX_SPIN.includes(a.fx)) g.rotate(t * 2.4);
                    if (o === 'r' || o === 'c') g.scale(Math.cos(a.angle || 0) < 0 ? -1 : 1, 1);
                    const [w, h] = dims(o, S);
                    cell(g, fxE, fr, -w / 2, -h / 2, w, h);
                }
            }
        }
        g.restore();
    }

    /* Hình đứng (cột lửa, sét, gai đá) vẽ sau nhân vật để không bị che */
    function drawTall(g) {
        if (!tall.length) return;
        g.save();
        for (const s of tall) {
            const k = s.fx === 'lightning' || s.fx === 'holy_beam' ? 3.6 : s.fx === 'earth_spike' ? 1.5 : 2.6;
            const w = s.R * (s.fx === 'earth_spike' ? 2.2 : 1.5), h = s.R * k;
            g.globalAlpha = s.fade * 0.95;
            cell(g, s.e, s.fr, s.x - w / 2, s.y - h + s.R * 0.25, w, h);
        }
        g.restore();
        tall = [];
    }

    /* ---------- nổ trúng đòn ---------- */
    const bursts = [];
    function addBurst(x, y, r, el) {
        if (bursts.length >= ACTION_SKILLFX_MAX_BURSTS) bursts.shift();
        bursts.push({ x, y, r: clamp(r || 30, 18, 160), el, t0: performance.now(), rot: Math.random() * TAU, fr: Math.floor(Math.random() * 4) });
    }
    function drawBursts(g) {
        if (!bursts.length) return;
        const now = performance.now();
        g.save();
        for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i], k = (now - b.t0) / 360;
            if (k >= 1) { bursts.splice(i, 1); continue; }
            const e = get('vfx/burst_' + b.el + '.webp');
            if (!e) continue;
            const S = b.r * (1.3 + k * 1.1);
            g.save();
            g.globalAlpha = (1 - k) * (1 - k) * 0.95;
            g.translate(b.x, b.y); g.rotate(b.rot); g.scale(1, 0.8);
            cell(g, e, b.fr, -S / 2, -S / 2, S, S);
            g.restore();
        }
        g.restore();
    }

    /* ---------- gắn vào ActionFx (không sửa fx.js) ---------- */
    function install() {
        if (typeof ActionFx === 'undefined' || ActionFx.__skillArt) return;
        const F = ActionFx, dp = F.drawProjectile, da = F.drawArea, de = F.drawEffects, im = F.impact, sp = F.spawn;
        F.__skillArt = true;
        F.drawProjectile = function (g, p, now) { dp(g, p, now); try { projectile(g, p, now); } catch (e) { } };
        F.drawArea = function (g, a, now) { da(g, a, now); try { area(g, a, now); } catch (e) { } };
        F.drawEffects = function (g, now) { try { drawTall(g); drawBursts(g); } catch (e) { } return de(g, now); };
        F.impact = function (fx, x, y, opts = {}) { try { addBurst(x, y, opts.radius || 30, elKey(opts.element)); } catch (e) { } return im(fx, x, y, opts); };
        F.spawn = function (kind, x, y, opts = {}) {
            if (kind !== 'slash' && kind !== 'telegraph' && F.has(kind)) try { addBurst(x, y, opts.radius || 30, elKey(opts.element)); } catch (e) { }
            return sp(kind, x, y, opts);
        };
        /* tải trước khi rảnh để trận đầu đã có ảnh */
        setTimeout(() => {
            for (const k of Object.keys(ACTION_SKILLFX_EL)) { get('vfx/ring_' + ACTION_SKILLFX_EL[k] + '.webp'); get('vfx/burst_' + ACTION_SKILLFX_EL[k] + '.webp'); }
            for (const id of Object.keys(ACTION_SKILLFX_ORIENT)) get('vfx/' + id + '.webp');
        }, 1500);
    }
    install();

    return { icon, install, loaded: path => !!get(path) };
})();
