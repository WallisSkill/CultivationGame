/* ===========================================================
   CẢNH DIỄN — trình chiếu cảnh truyện có diễn xuất, vẽ trên một lớp toàn màn hình có viền điện ảnh.
   Sân khấu 'map' là chính cánh đồng đang chơi (sankhau.js): lớp này trong suốt, người diễn đứng trên đất thật, tọa độ là điểm ảnh
   thế giới tính từ mốc của cảnh. Cảnh cũ đo theo khung 1000x560 thì ghi thêm k để thu về tỉ lệ bản đồ.
   Hàng chờ nhận cảnh có sẵn, cảnh dựng lúc tới lượt (make), hộp thoại (box) và việc làm sau cùng (fn).
   Kịch bản: { title, stage, seed, cam, cast: { id: { npc|look|player|creature, name, at, scale, facing, state, hidden } },
   beats: [[thời điểm, lệnh, ...]] }. Thời điểm là số giây, '+n' tính từ nhịp trước, '>n' tính từ lúc nhịp trước xong.
   Chuyện xưa: script.nien là tên một thời trong bảng NIEN (mythic.js), ai có mặt trong bảng thì mang tên, danh và vòng cảnh giới của thời ấy.
   Từng người cũng ghi được danh (dòng dưới tên) và canh ([cảnh giới, tiểu kỳ], hay null là không có vòng). Lệnh 'canh' đổi bậc giữa cảnh.
   Mọi thứ trên màn hình là hàm của đồng hồ cảnh, nên tua hay bỏ qua đều cho cùng một kết quả.
   Esc hoặc nút Bỏ qua thì dừng cảnh, bấm chuột hoặc Space thì sang câu kế tiếp. Không bao giờ giữ chân trò chơi.
=========================================================== */
const CUTSCENE_STAGE_W = 1000;
const CUTSCENE_STAGE_H = 560;
const CUTSCENE_BAR = 0.085;
const CUTSCENE_FADE_IN = 0.8;
const CUTSCENE_FADE_OUT = 0.7;
const CUTSCENE_TAIL = 1.2;
const CUTSCENE_POLL_MS = 300;
const CUTSCENE_MAX_WAIT_MS = 15 * 60 * 1000;
const CUTSCENE_ACTOR_SCALE = 1.5;
const CUTSCENE_TYPE_CPS = 46;
const CUTSCENE_RUSH = 16;
const CUTSCENE_READY_MS = 2600;
const CUTSCENE_Z = 9000;
const CUTSCENE_FONT = "'Be Vietnam Pro', 'Segoe UI', sans-serif";
const CUTSCENE_HEAD_FONT = "Philosopher, 'Noto Serif', serif";

const ActionCutscene = (() => {
    const TAU = Math.PI * 2;
    const OPS = ['cam', 'move', 'fly', 'pose', 'face', 'show', 'hide', 'scale', 'say', 'bubble', 'narr', 'title', 'fx', 'phen', 'shake', 'flash', 'fade', 'tint', 'act', 'wfx', 'strike', 'canh'];
    const FX = ['beam', 'swords', 'palm', 'orb', 'lightning', 'ring', 'slash', 'whip', 'burst', 'wheel', 'clones', 'dash', 'sash', 'arrow', 'chain', 'ledger'];
    const PHEN = ['chaos_vortex', 'egg', 'sky_split', 'axe_arc', 'qi_split', 'stars_fall', 'sun_moon', 'rivers', 'mountains_rise', 'purple_qi', 'sword_array', 'golden_scroll', 'fire_sea', 'blood_rain', 'lotus', 'formation', 'pillar', 'cloud_sea', 'giant_palm', 'souls', 'dark_tide', 'rain', 'snow', 'petals', 'embers', 'light', 'godray', 'item', 'guests', 'bell', 'red_cloud'];
    const STAGES = ['map', 'chaos', 'void', 'sky', 'palace', 'battle', 'sea', 'mountain', 'river', 'island', 'dock', 'mine', 'field'];
    const AMBIENT = { pose: 1, phen: 1, tint: 1, wfx: 1 };
    /* Cử chỉ: thời lượng mặc định; 'fall', 'kneel' giữ nguyên tới khi có lệnh khác */
    const ACTS = { bow: 1.5, nod: 0.7, laugh: 1.3, shake: 0.9, sigh: 1.4, step: 0.5, start: 0.6, talk: 1, stand: 0.4, cry: 3, kneel: Infinity, fall: Infinity, float: Infinity };
    const registry = {};
    const backdrops = new Map();
    const queue = [];
    let cur = null;
    let pollTimer = 0;

    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const lerp = (a, b, k) => a + (b - a) * k;
    const EASE = {
        linear: k => k,
        in: k => k * k,
        out: k => 1 - (1 - k) * (1 - k),
        inOut: k => k * k * (3 - 2 * k),
        back: k => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
    };
    const ease = (name, k) => (EASE[name] || EASE.inOut)(clamp(k, 0, 1));

    function rng(seed) {
        let a = (seed >>> 0) || 1;
        return () => {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function hashStr(s) {
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        return h >>> 0;
    }

    function rgbOf(c) {
        let h = String(c || '#ffffff').replace('#', '');
        if (h.length === 3) h = h.split('').map(x => x + x).join('');
        const n = parseInt(h.slice(0, 6), 16);
        return isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function rgba(c, a) {
        const v = rgbOf(c);
        return `rgba(${v[0]},${v[1]},${v[2]},${clamp(a, 0, 1)})`;
    }

    function textOf(s) {
        let out = String(s == null ? '' : s);
        if (typeof storyText === 'function') { try { out = storyText(out); } catch (err) { } }
        if (typeof maskRealmText === 'function') out = maskRealmText(out);
        return out;
    }

    function autoDur(text) {
        return clamp(1.3 + String(text || '').length * 0.058, 2.2, 11);
    }

    function lookup(id) {
        if (id && typeof id === 'object') return id;
        if (registry[id]) return registry[id];
        const bank = typeof window !== 'undefined' ? window.CUTSCENES : null;
        return bank && bank[id] ? bank[id] : null;
    }

    /* Cảnh nhiều phông: script.phan là danh sách kịch bản nối nhau, mỗi phần một nơi */
    /* Mỗi cảnh giữ đúng một độ phóng từ đầu tới cuối, mọi phần như nhau: máy quay chỉ lia theo người nói, không phóng ra thu vào,
       nên người trên sân không lúc to lúc nhỏ. Độ phóng là trung bình các độ phóng kịch bản xin, trong khoảng vừa mắt */
    const ZOOM_MAP = [1.3, 1.6], ZOOM_STAGE = [0.95, 1.3];
    function steadyZoom(parts) {
        const map = parts.some(p => p.stage === 'map'), z = parts.flatMap(p => [p.cam?.zoom, ...(p.beats || []).map(b => (b[1] === 'cam' ? b[2]?.zoom : null))]).filter(v => v > 0), mean = z.length ? z.reduce((a, b) => a + b, 0) / z.length : 1;
        return Math.min(Math.max(mean, (map ? ZOOM_MAP : ZOOM_STAGE)[0]), (map ? ZOOM_MAP : ZOOM_STAGE)[1]);
    }
    const partsOf = script => { if (!script?.phan) return script ? [script] : []; const giuZoom = steadyZoom(script.phan); return script.phan.map(p => ({ title: script.title, seed: script.seed, nien: script.nien, giuZoom, ...p })); };

    /* Người của thời xưa: tên, danh, bậc lấy theo bảng của thời đó, trừ chỗ kịch bản đã ghi riêng */
    function dated(d, nien) {
        const r = d.npc && typeof NIEN !== 'undefined' ? NIEN[nien]?.[d.npc] : null;
        return r ? { ...(r[0] ? { name: r[0] } : {}), danh: r[1], canh: r[2], ...(r[3] ? { look: nienLook(d.npc, nien) } : {}), ...d } : d;
    }

    /* ---------- dựng kế hoạch từ kịch bản ---------- */
    function beatDur(b) {
        const op = b[1];
        const o = b[3] && typeof b[3] === 'object' && !Array.isArray(b[3]) ? b[3] : null;
        switch (op) {
            case 'cam': return (b[2] && b[2].dur) || 0;
            case 'move': case 'fly': return (o && o.dur) || 1;
            case 'pose': return (b[4] && b[4].dur) || 0;
            case 'show': case 'hide': return (o && o.dur) ?? 0.5;
            case 'scale': return b[4] ?? 1;
            case 'say': case 'bubble': return b[4] || autoDur(b[3]);
            case 'narr': return b[3] || autoDur(b[2]);
            case 'title': return b[4] || 3.5;
            case 'fx': return (o && o.dur) || 0.8;
            case 'phen': return (o && o.dur) || 2;
            case 'shake': return b[3] || 0.6;
            case 'flash': return b[3] || 0.5;
            case 'fade': return b[3] ?? 1;
            case 'tint': return b[4] ?? 1;
            case 'act': return o?.dur ?? (ACTS[b[3]] === Infinity ? 0.5 : ACTS[b[3]] || 0.8);
            case 'strike': return b[4]?.dur ?? 0.95;
            default: return 0;
        }
    }

    function resolveTimes(beats) {
        /* lineEnd: câu đang nói phải đọc xong mới tới nhịp '>' kế tiếp, dù cử chỉ đi kèm đã xong trước */
        let prevStart = 0, prevEnd = 0, lineEnd = 0;
        return beats.map(b => {
            const raw = b[0];
            let t;
            if (typeof raw === 'number') t = raw;
            else if (typeof raw === 'string' && raw[0] === '+') t = prevStart + (Number(raw.slice(1)) || 0);
            else if (typeof raw === 'string' && raw[0] === '>') t = Math.max(prevEnd, lineEnd) + (Number(raw.slice(1)) || 0);
            else t = prevEnd;
            const out = b.slice();
            out[0] = Math.max(0, t);
            prevStart = out[0];
            if (out[1] === 'say' || out[1] === 'narr') lineEnd = out[0] + beatDur(out);
            if (!AMBIENT[out[1]]) prevEnd = out[0] + beatDur(out);
            else prevEnd = Math.max(prevEnd, out[0]);
            return out;
        });
    }

    function compile(script) {
        const timed = resolveTimes(script.beats || []);
        const beats = timed.map((b, i) => ({ b, i })).sort((x, y) => (x.b[0] - y.b[0]) || (x.i - y.i)).map(x => x.b);
        const plan = { script, actors: {}, order: [], cams: [], fx: [], phen: [], lines: [], titles: [], shakes: [], flashes: [], fades: [], tints: [], wfx: [], marks: [], dur: 0 };
        const map = script.stage === 'map';
        Object.entries(script.cast || {}).forEach(([id, raw]) => {
            const d = script.nien ? dated(raw, script.nien) : raw;
            const at = d.at || [0, 120];
            /* Người: cỡ do TamVoc quyết định, scale của kịch bản chỉ còn cho thú. phapThan: chân thân cao gấp mấy lần người thường */
            const scale = d.phapThan ? d.phapThan / (script.k || 1) : d.scale || (map && !script.k ? 1 : CUTSCENE_ACTOR_SCALE);
            plan.actors[id] = {
                id, d, x0: at[0], y0: at[1], pos: [at[0], at[1]], state0: d.state || 'idle', cast0: d.cast || null, face0: d.facing ?? 'right',
                scale0: scale, alpha0: d.hidden ? 0 : (d.alpha ?? 1), moves: [], poses: [], acts: [], faces: [], fades: [], scales: [], canhs: [], curAlpha: d.hidden ? 0 : (d.alpha ?? 1), curScale: scale
            };
            plan.order.push(id);
        });
        const giuZoom = script.giuZoom || steadyZoom([script]);
        let cam = { x: script.cam?.x || 0, y: script.cam?.y || 0, zoom: giuZoom };
        plan.cam0 = { ...cam };
        let tint = { color: script.tint?.[0] || '#000000', a: script.tint?.[1] || 0 };
        plan.tint0 = { ...tint };
        let fade = 0;
        let end = 0;
        const span = (t, d) => { end = Math.max(end, t + (d || 0)); };
        const seed = (script.seed || 1) >>> 0;
        beats.forEach((b, n) => {
            const t = b[0], op = b[1];
            const A = typeof b[2] === 'string' ? plan.actors[b[2]] : null;
            const d = beatDur(b);
            switch (op) {
                case 'cam': {
                    const o = b[2] || {};
                    const to = { x: o.x ?? cam.x, y: o.y ?? cam.y, zoom: giuZoom };
                    plan.cams.push({ t0: t, t1: t + d, from: { ...cam }, to, ease: o.ease || 'inOut' });
                    cam = to;
                    break;
                }
                case 'move': case 'fly': {
                    if (!A) break;
                    const o = b[3] || {};
                    const to = o.to ? [o.to[0], o.to[1]] : o.by ? [A.pos[0] + o.by[0], A.pos[1] + o.by[1]] : A.pos.slice();
                    A.moves.push({ t0: t, t1: t + d, from: A.pos.slice(), to, ease: o.ease || 'inOut', lift: o.lift ?? (op === 'fly' ? 60 : 0), state: o.state || (op === 'fly' ? 'fly' : 'walk'), face: o.face || null });
                    A.pos = to;
                    break;
                }
                case 'pose': if (A) A.poses.push({ t0: t, t1: d ? t + d : Infinity, state: b[3] || 'idle', cast: b[4]?.cast || null }); break;
                case 'face': if (A) A.faces.push({ t0: t, face: b[3] }); break;
                case 'canh': if (A) A.canhs.push({ t0: t, canh: b[3] }); break;
                case 'act': if (A) A.acts.push({ t0: t, t1: ACTS[b[3]] === Infinity && !b[4]?.dur ? Infinity : t + d, name: b[3], dur: d }); break;
                case 'wfx': plan.wfx.push({ t0: t, kind: b[2], o: b[3] || {} }); break;
                case 'strike': {
                    /* Một đòn: lao tới, ra chiêu, kẻ kia trúng đòn lùi lại. o.xa: đánh từ xa bằng hiệu ứng ấy */
                    const B = plan.actors[b[3]], o = b[4] || {};
                    if (!A || !B) break;
                    const side = Math.sign(B.pos[0] - A.pos[0]) || 1, hit = t + (o.xa ? 0.5 : 0.42), gap = o.gap || 62;
                    if (!o.xa) { const to = [B.pos[0] - side * gap, B.pos[1] + 3]; A.moves.push({ t0: t, t1: t + 0.26, from: A.pos.slice(), to, ease: 'in', lift: o.lift || 0, state: 'run', face: null }); A.pos = to; }
                    A.faces.push({ t0: t, face: b[3] });
                    A.poses.push({ t0: o.xa ? t : t + 0.26, t1: t + d, state: 'cast', cast: o.pose || (o.xa ? 'palm_push' : 'heavy_slash') });
                    if (o.xa) plan.fx.push({ t0: t + 0.22, t1: hit + 0.25, kind: o.xa, o: { from: b[2], to: b[3], color: o.color, width: o.width || 16, n: o.n || 9 }, seed: seed + n * 7919 });
                    plan.wfx.push({ t0: hit, kind: o.fx || 'crit', o: { at: b[3], up: 34, radius: o.r || 46, element: o.el, color: o.color, crit: true } });
                    plan.shakes.push({ t0: hit, t1: hit + 0.3, mag: o.mag || 6 });
                    B.faces.push({ t0: hit, face: b[2] });
                    B.poses.push({ t0: hit, t1: hit + 0.42, state: 'stagger', cast: null });
                    if (o.back !== 0) { const to = [B.pos[0] + side * (o.back || 26), B.pos[1]]; B.moves.push({ t0: hit, t1: hit + 0.28, from: B.pos.slice(), to, ease: 'out', lift: o.toss || 0, state: 'stagger', face: b[2] }); B.pos = to; }
                    if (o.fall) B.acts.push({ t0: hit + 0.3, t1: Infinity, name: 'fall', dur: 0.5 });
                    break;
                }
                case 'show': case 'hide': {
                    if (!A) break;
                    const to = op === 'show' ? 1 : 0;
                    A.fades.push({ t0: t, t1: t + d, from: A.curAlpha, to });
                    A.curAlpha = to;
                    break;
                }
                case 'scale': if (A) { A.scales.push({ t0: t, t1: t + d, from: A.curScale, to: b[3] || 1 }); A.curScale = b[3] || 1; } break;
                case 'say': case 'bubble': plan.lines.push({ t0: t, t1: t + d, who: b[2], text: b[3], bubble: op === 'bubble' }); plan.marks.push(t); break;
                case 'narr': plan.lines.push({ t0: t, t1: t + d, who: null, text: b[2] }); plan.marks.push(t); break;
                case 'title': plan.titles.push({ t0: t, t1: t + d, text: b[2], sub: b[3] || '' }); plan.marks.push(t); break;
                case 'fx': plan.fx.push({ t0: t, t1: t + d, kind: b[2], o: b[3] || {}, seed: seed + n * 7919 }); break;
                case 'phen': plan.phen.push({ t0: t, t1: t + d, kind: b[2], o: b[3] || {}, seed: seed + n * 104729 }); break;
                case 'shake': plan.shakes.push({ t0: t, t1: t + d, mag: b[2] || 8 }); break;
                case 'flash': plan.flashes.push({ t0: t, t1: t + d, color: b[2] || '#ffffff' }); break;
                case 'fade': plan.fades.push({ t0: t, t1: t + d, from: fade, to: b[2] ?? 1, color: b[4] || '#000000' }); fade = b[2] ?? 1; break;
                case 'tint': { const to = { color: b[2] || '#000000', a: b[3] ?? 0.3 }; plan.tints.push({ t0: t, t1: t + d, from: { ...tint }, to }); tint = to; break; }
            }
            if (!AMBIENT[op]) span(t, d);
        });
        plan.dur = Math.max(1, script.dur || end + CUTSCENE_TAIL);
        plan.marks.sort((a, b) => a - b);
        return plan;
    }

    /* ---------- trạng thái tại thời điểm t ---------- */
    function segValue(list, t, base, mixFn) {
        let v = base;
        for (const s of list) {
            if (t < s.t0) break;
            if (t >= s.t1) { v = s.to; continue; }
            return mixFn(s.from, s.to, ease(s.ease || 'inOut', (t - s.t0) / Math.max(1e-6, s.t1 - s.t0)));
        }
        return v;
    }

    function camAt(plan, t) {
        return segValue(plan.cams, t, plan.cam0, (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k) }));
    }

    function actorAt(A, t) {
        let x = A.x0, y = A.y0, lift = 0, moving = null;
        for (const m of A.moves) {
            if (t < m.t0) break;
            if (t >= m.t1) { x = m.to[0]; y = m.to[1]; continue; }
            const k = ease(m.ease, (t - m.t0) / Math.max(1e-6, m.t1 - m.t0));
            x = lerp(m.from[0], m.to[0], k);
            y = lerp(m.from[1], m.to[1], k);
            lift = m.lift * Math.sin(Math.PI * k);
            moving = m;
            break;
        }
        let state = A.state0, cast = A.cast0, since = 0;
        for (const p of A.poses) {
            if (t < p.t0) break;
            if (t < p.t1) { state = p.state; cast = p.cast; since = p.t0; }
            else if (p.t1 === Infinity) { state = p.state; cast = p.cast; since = p.t0; }
        }
        let act = null;
        for (const a of A.acts) { if (t < a.t0) break; act = t < a.t1 ? { name: a.name, k: clamp((t - a.t0) / Math.max(0.01, a.dur), 0, 1), t: t - a.t0 } : null; }
        let face = A.face0;
        for (const f of A.faces) { if (t < f.t0) break; face = f.face; }
        if (moving) {
            state = moving.state;
            cast = null;
            since = moving.t0;
            const dx = moving.to[0] - moving.from[0], dy = moving.to[1] - moving.from[1];
            face = moving.face || (Math.abs(dx) >= Math.abs(dy) * 0.6 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');
        }
        const alpha = segValue(A.fades, t, A.alpha0, (a, b, k) => lerp(a, b, k));
        const scale = segValue(A.scales, t, A.scale0, (a, b, k) => lerp(a, b, k));
        let canh = A.d.canh;
        for (const c of A.canhs) { if (t < c.t0) break; canh = c.canh; }
        return { x, y, lift, state, cast, since, face, alpha, scale, act, canh, moving: !!moving };
    }

    function fadeAt(plan, t) {
        let v = segValue(plan.fades, t, 0, (a, b, k) => lerp(a, b, k));
        if (t < CUTSCENE_FADE_IN) v = Math.max(v, 1 - t / CUTSCENE_FADE_IN);
        const left = plan.dur - t;
        if (left < CUTSCENE_FADE_OUT) v = Math.max(v, 1 - left / CUTSCENE_FADE_OUT);
        return clamp(v, 0, 1);
    }

    function tintAt(plan, t) {
        return segValue(plan.tints, t, plan.tint0, (a, b, k) => ({ color: k < 0.5 ? a.color : b.color, a: lerp(a.a, b.a, k) }));
    }

    function shakeAt(plan, t) {
        let mag = 0;
        plan.shakes.forEach(s => { if (t >= s.t0 && t < s.t1) mag = Math.max(mag, s.mag * (1 - (t - s.t0) / (s.t1 - s.t0))); });
        return mag ? [Math.sin(t * 53.3) * mag, Math.cos(t * 47.1) * mag * 0.8] : [0, 0];
    }

    /* Vai ghi 'self': người chơi mang hình của chính mình dù nhiệm vụ đang cho nhập vai người khác */
    function asSelf(fn) {
        const now = window.vaiNow;
        if (typeof now !== 'function') return fn();
        window.vaiNow = () => null;
        try { return fn(); } finally { window.vaiNow = now; }
    }

    /* ---------- người diễn ---------- */
    /* Đổi vòng cảnh giới của một bộ hình; undefined là giữ nguyên */
    const withRing = (look, canh) => (look && canh !== undefined ? { ...look, ringRealm: canh ? canh[0] : null, ringStage: canh ? canh[1] ?? null : null } : look);

    function actorLook(A, canh = A.d.canh) {
        const d = A.d;
        if (d.look) return withRing(d.look, canh);
        if (d.player) return typeof playerLook === 'function' ? withRing(playerLook(), canh) : null;
        if (d.npc && typeof NPCS !== 'undefined' && NPCS[d.npc]) return withRing(NPCS[d.npc].look || null, canh);
        return null;
    }

    function actorName(A) {
        const d = A.d;
        if (d.name) return textOf(d.name);
        if (d.player) {
            const role = !d.self && typeof mythicActiveRole === 'function' ? mythicActiveRole() : null;
            return role ? role.name : (typeof state !== 'undefined' && state && state.name) || 'Ngươi';
        }
        if (d.npc && typeof NPCS !== 'undefined' && NPCS[d.npc]) return NPCS[d.npc].name;
        return '';
    }

    /* Phông vẽ riêng (không phải bản đồ): người lớn nào cũng cùng cỡ */
    const STAGE_NGUOI = 1.25;
    const stageSize = (A, st, S, look) => (S.map ? (A.d.creature || A.d.phapThan ? st.scale * S.map.k : TamVoc.nguoi(look)) / S.map.k : A.d.creature || A.d.phapThan ? st.scale / CUTSCENE_ACTOR_SCALE * STAGE_NGUOI : STAGE_NGUOI * TamVoc.nguoi(look)) * S.s;

    function drawActor(g, S, A, st, t) {
        if (st.alpha <= 0.01) return null;
        const p = toScreen(S, st.x, st.y - st.lift);
        const now = S.now, sc = stageSize(A, st, S, actorLook(A, st.canh));
        TamVoc.nhin((g.getTransform().a || 1) * STAGE_NGUOI * S.s);
        let rec = null;
        const shadowA = 0.22 * st.alpha * (st.lift > 0 ? Math.max(0.3, 1 - st.lift / 160) : 1);
        const ground = toScreen(S, st.x, st.y);
        g.save();
        g.fillStyle = `rgba(0,0,0,${shadowA})`;
        g.beginPath(); g.ellipse(ground[0], ground[1] + 2 * S.s, 16 * sc, 5 * sc, 0, 0, TAU); g.fill();
        g.restore();
        const anim = Math.max(0, t - st.since);
        const SP = typeof ActionSprites !== 'undefined' ? ActionSprites : null;
        try {
            if (A.d.creature && SP && SP.drawCreature) {
                rec = SP.drawCreature(g, A.d.creature, p[0], p[1], { state: st.state === 'cast' ? 'attack' : st.state, t: anim, now, facing: st.face, scale: sc, alpha: st.alpha, boss: !!A.d.boss });
            } else if (SP && SP.drawCharacter) {
                rec = SP.drawCharacter(g, actorLook(A, st.canh) || {}, p[0], p[1], { state: st.state, castType: st.cast, t: anim, now, facing: st.face, scale: sc, alpha: st.alpha, aura: A.d.aura !== false });
            } else if (typeof ActionPainter !== 'undefined') {
                rec = ActionPainter.draw(g, actorLook(A, st.canh) || {}, p[0], p[1], { state: st.state, castType: st.cast, t: anim, facing: st.face, scale: sc, alpha: st.alpha });
            }
        } catch (err) { rec = null; }
        if (!rec) {
            g.save();
            g.globalAlpha *= st.alpha;
            g.fillStyle = 'rgba(26,23,20,.85)';
            g.beginPath(); g.ellipse(p[0], p[1] - 36 * sc, 9 * sc, 36 * sc, 0, 0, TAU); g.fill();
            g.restore();
        }
        const top = rec && rec.top != null ? rec.top : p[1] - 76 * sc;
        return { x: p[0], y: p[1], top, chest: [p[0], lerp(p[1], top, 0.6)], scale: sc };
    }

    /* ---------- màn sân khấu ---------- */
    function toScreen(S, x, y) {
        if (S.map) return SanKhau.screen(S, x, y);
        return [(x - S.cam.x) * S.s + S.W / 2 + S.shake[0], (y - S.cam.y) * S.s + S.H / 2 + S.shake[1]];
    }

    function backdropCanvas(stage, W, H, seed) {
        const key = `${stage}|${W}|${H}|${seed}`;
        let c = backdrops.get(key);
        if (c) return c;
        if (backdrops.size > 12) backdrops.clear();
        c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const R = rng(seed + hashStr(stage));
        const sky = (stops) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([k, col]) => gr.addColorStop(k, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
        const ridge = (y0, amp, color, alpha, jag) => {
            g.fillStyle = rgba(color, alpha);
            g.beginPath(); g.moveTo(0, H);
            let y = y0;
            for (let x = 0; x <= W + 20; x += 20) { y = y0 + Math.sin(x * 0.006 + R() * 0.4) * amp + (R() - 0.5) * jag; g.lineTo(x, y); }
            g.lineTo(W, H); g.closePath(); g.fill();
        };
        const mist = (y, a) => { const gr = g.createLinearGradient(0, y - 60, 0, y + 60); gr.addColorStop(0, 'rgba(232,220,196,0)'); gr.addColorStop(0.5, `rgba(232,220,196,${a})`); gr.addColorStop(1, 'rgba(232,220,196,0)'); g.fillStyle = gr; g.fillRect(0, y - 60, W, 120); };
        const stars = (n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${a * R()})`; g.fillRect(R() * W, R() * H * 0.8, 1.2, 1.2); } };
        switch (stage) {
            case 'chaos':
                sky([[0, '#14101c'], [0.5, '#221a2a'], [1, '#0d0b10']]);
                for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H, r = 40 + R() * 160; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${80 + R() * 60 | 0},${60 + R() * 40 | 0},${90 + R() * 60 | 0},${0.08 + R() * 0.08})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
                break;
            case 'void':
                sky([[0, '#05050a'], [1, '#0e0c18']]); stars(260, 0.9);
                break;
            case 'sky':
                sky([[0, '#2a3550'], [0.45, '#6d7f9a'], [0.75, '#d9c9a8'], [1, '#e8dcc4']]);
                ridge(H * 0.78, 18, '#3e5a52', 0.35, 10); mist(H * 0.8, 0.35);
                break;
            case 'palace':
                sky([[0, '#140c22'], [0.6, '#2a1a3e'], [1, '#120a1a']]); stars(90, 0.6);
                for (let i = 0; i < 6; i++) {
                    const x = W * (0.08 + i * 0.168), w = W * 0.035;
                    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#2a1d38'); gr.addColorStop(0.5, '#4a3460'); gr.addColorStop(1, '#22172e');
                    g.fillStyle = gr; g.fillRect(x, H * 0.12, w, H * 0.72);
                    g.fillStyle = 'rgba(201,163,90,.5)'; g.fillRect(x - 4, H * 0.12, w + 8, 6); g.fillRect(x - 4, H * 0.82, w + 8, 6);
                }
                g.fillStyle = 'rgba(201,163,90,.18)'; g.fillRect(0, H * 0.84, W, 3);
                mist(H * 0.86, 0.12);
                break;
            case 'battle':
                sky([[0, '#1a0c0c'], [0.5, '#4a1a12'], [0.8, '#2a1410'], [1, '#120a08']]);
                ridge(H * 0.62, 40, '#120a08', 0.9, 30); ridge(H * 0.74, 24, '#0a0606', 0.95, 18);
                for (let i = 0; i < 18; i++) { const x = R() * W, y = H * (0.55 + R() * 0.2); const gr = g.createRadialGradient(x, y, 0, x, y, 60); gr.addColorStop(0, 'rgba(255,110,40,.28)'); gr.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120); }
                break;
            case 'sea':
                sky([[0, '#0c1624'], [0.5, '#1c3350'], [1, '#0a1220']]);
                for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(160,200,230,${0.05 + R() * 0.12})`; g.lineWidth = 1 + R() * 2; const y = H * (0.6 + R() * 0.4); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 30) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 4); g.stroke(); }
                break;
            case 'mountain':
                sky([[0, '#e8dcc4'], [0.6, '#cdbf9f'], [1, '#a89878']]);
                ridge(H * 0.48, 60, '#3e5a52', 0.35, 40); mist(H * 0.55, 0.45); ridge(H * 0.66, 40, '#2a2622', 0.55, 30); mist(H * 0.72, 0.4); ridge(H * 0.84, 16, '#1a1714', 0.7, 10);
                break;
            case 'river':
                sky([[0, '#d9cdb0'], [0.55, '#bfb291'], [0.62, '#6d8a8a'], [1, '#3e5a52']]);
                ridge(H * 0.5, 30, '#3e5a52', 0.3, 20); mist(H * 0.56, 0.4);
                for (let i = 0; i < 40; i++) { const x = R() * W, y = H * (0.8 + R() * 0.2); g.strokeStyle = 'rgba(26,23,20,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 30, x + 10 * R(), y - 50 - R() * 30); g.stroke(); }
                break;
            case 'island':
                sky([[0, '#2a4a6a'], [0.5, '#8aa8c0'], [0.6, '#3e6a8a'], [1, '#1c3350']]);
                ridge(H * 0.58, 28, '#2a3a2a', 0.8, 22); mist(H * 0.6, 0.25);
                break;
            case 'dock': {
                /* Phi Thăng Trì: trời nhạt, cổng đá trắng, hồ phẳng như gương, nền ngọc */
                sky([[0, '#5f7f9c'], [0.42, '#a9c4d2'], [0.64, '#dfe6df'], [1, '#8fa6ac']]);
                ridge(H * 0.5, 34, '#7f9cad', 0.4, 26); mist(H * 0.52, 0.5); ridge(H * 0.6, 18, '#5f7f8c', 0.45, 14);
                const lake = g.createLinearGradient(0, H * 0.6, 0, H * 0.78); lake.addColorStop(0, 'rgba(150,200,214,.95)'); lake.addColorStop(1, 'rgba(66,112,132,.95)'); g.fillStyle = lake; g.fillRect(0, H * 0.6, W, H * 0.18);
                for (let i = 0; i < 34; i++) { g.fillStyle = `rgba(255,255,255,${0.08 + R() * 0.2})`; g.fillRect(R() * W, H * (0.61 + R() * 0.16), 30 + R() * 90, 1.4); }
                [[0.5, 1], [0.16, 0.55], [0.84, 0.55]].forEach(([k, z]) => {
                    const x = W * k, u = H * 0.0125 * z, y = H * (0.66 + 0.03 * z), post = (dx, w, h) => { const gr = g.createLinearGradient(x + dx - w, 0, x + dx + w, 0); gr.addColorStop(0, '#e9eef0'); gr.addColorStop(1, '#8d9ea8'); g.fillStyle = gr; g.fillRect(x + dx - w, y - h, w * 2, h); };
                    [-13, -5, 5, 13].forEach(d => post(d * u, 0.9 * u, (Math.abs(d) < 8 ? 26 : 20) * u));
                    g.fillStyle = '#5a7684'; [[27, 15], [20, 21]].forEach(([h, w]) => { g.beginPath(); g.moveTo(x - w * u, y - h * u); g.quadraticCurveTo(x, y - (h + 5) * u, x + w * u, y - h * u); g.lineTo(x + (w - 3) * u, y - (h - 2) * u); g.lineTo(x - (w - 3) * u, y - (h - 2) * u); g.fill(); });
                    g.fillStyle = '#c9a35a'; g.fillRect(x - 4 * u, y - 24 * u, 8 * u, 3.4 * u);
                });
                const jade = g.createLinearGradient(0, H * 0.68, 0, H); jade.addColorStop(0, '#c7d6d4'); jade.addColorStop(1, '#6d8488'); g.fillStyle = jade; g.fillRect(0, H * 0.69, W, H * 0.31);
                g.strokeStyle = 'rgba(70,96,104,.4)'; g.lineWidth = 1.4; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(W / 2 + i * W * 0.045, H * 0.69); g.lineTo(W / 2 + i * W * 0.12, H); g.stroke(); } [0.73, 0.79, 0.88].forEach(k => { g.beginPath(); g.moveTo(0, H * k); g.lineTo(W, H * k); g.stroke(); });
                g.fillStyle = '#e8eef0'; g.fillRect(0, H * 0.685, W, 5);
                break;
            }
            case 'mine': {
                /* Vô Quang Tiên Khoáng: vách đá tối, cột chống, đèn dầu, mạch linh tủy chạy trong đá, không có trời */
                sky([[0, '#07060a'], [0.5, '#1b151a'], [1, '#0d0a0c']]);
                for (let i = 0; i < 130; i++) { const x = R() * W, y = R() * H * 0.78, r = 24 + R() * 70, v = 22 + R() * 26 | 0; g.fillStyle = `rgba(${v + 10},${v},${v + 4},.5)`; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = r * (0.7 + R() * 0.5); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7); } g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke(); }
                const vein = (x, y, a, n) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (R() - 0.5) * 0.9; x += Math.cos(a) * 34; y += Math.sin(a) * 22; g.lineTo(x, y); } };
                for (let i = 0; i < 7; i++) { vein(R() * W, H * (0.08 + R() * 0.5), R() * TAU, 7); g.lineCap = 'round'; [[16, 0.07], [7, 0.16], [2.4, 0.85]].forEach(([w, a]) => { g.strokeStyle = `rgba(150,226,255,${a})`; g.lineWidth = w; g.stroke(); }); }
                g.fillStyle = '#0a0709'; for (let i = 0; i < 22; i++) { const x = R() * W, w = 14 + R() * 34, h = 30 + R() * 110; g.beginPath(); g.moveTo(x - w, 0); g.lineTo(x + w, 0); g.lineTo(x + (R() - 0.5) * 12, h); g.fill(); }
                for (let i = 0; i < 6; i++) {
                    const x = W * (0.06 + i * 0.176), w = W * 0.012; g.fillStyle = '#3a2718'; g.fillRect(x, H * 0.16, w, H * 0.62); g.fillStyle = '#5c4028'; g.fillRect(x, H * 0.16, w * 0.35, H * 0.62);
                    if (i < 5) { g.fillStyle = '#2e1f14'; g.fillRect(x, H * 0.16, W * 0.176, H * 0.026); g.fillStyle = '#54391f'; g.fillRect(x, H * 0.16, W * 0.176, H * 0.007); }
                    const lx = x + W * 0.088, ly = H * 0.3; if (i < 5) { g.strokeStyle = '#1a120c'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, H * 0.18); g.lineTo(lx, ly); g.stroke(); const gr = g.createRadialGradient(lx, ly + 8, 0, lx, ly + 8, H * 0.24); gr.addColorStop(0, 'rgba(255,190,96,.62)'); gr.addColorStop(0.3, 'rgba(230,130,50,.2)'); gr.addColorStop(1, 'rgba(230,120,40,0)'); g.fillStyle = gr; g.fillRect(lx - H * 0.24, ly - H * 0.24, H * 0.48, H * 0.52); g.fillStyle = '#ffe2a0'; g.fillRect(lx - 5, ly, 10, 14); g.strokeStyle = '#3a2718'; g.strokeRect(lx - 6, ly - 1, 12, 16); }
                }
                const floor = g.createLinearGradient(0, H * 0.74, 0, H); floor.addColorStop(0, '#3a2c26'); floor.addColorStop(1, '#120d0c'); g.fillStyle = floor; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 30; x += 30) g.lineTo(x, H * 0.755 + R() * 8); g.lineTo(W, H); g.fill();
                [0.86, 0.9].forEach(k => { g.fillStyle = '#6b5a4c'; g.fillRect(0, H * k, W, 3.5); }); g.fillStyle = '#33241a'; for (let x = 0; x < W; x += 46) g.fillRect(x, H * 0.855, 12, H * 0.056);
                for (let i = 0; i < 26; i++) { const x = R() * W, y = H * (0.78 + R() * 0.2), r = 6 + R() * 16; g.fillStyle = R() < 0.3 ? 'rgba(140,214,240,.75)' : '#2a201c'; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * 0.3, y - r); g.lineTo(x + r * 0.6, y - r * 0.8); g.lineTo(x + r, y); g.fill(); }
                break;
            }
            default:
                sky([[0, '#1a1714'], [1, '#2a2622']]);
        }
        const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        backdrops.set(key, c);
        return c;
    }

    function drawStage(g, S, plan, t) {
        const stage = plan.script.stage || 'void';
        if (S.map) return;
        if (stage === 'field') {
            g.fillStyle = 'rgba(10,9,8,.42)';
            g.fillRect(0, 0, S.W, S.H);
            return;
        }
        const c = backdropCanvas(stage, S.W, S.H, (plan.script.seed || 1) >>> 0);
        const dx = -(S.cam.x * 0.08) * S.s, dy = -(S.cam.y * 0.05) * S.s;
        g.drawImage(c, dx - 20, dy - 20, S.W + 40, S.H + 40);
        const R = rng((plan.script.seed || 1) * 31 + 7);
        if (stage === 'chaos' || stage === 'void' || stage === 'palace') {
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 14; i++) {
                const x = ((R() * S.W + t * (8 + R() * 14)) % (S.W + 200)) - 100, y = R() * S.H, r = 60 + R() * 120;
                const gr = g.createRadialGradient(x, y, 0, x, y, r);
                const col = stage === 'palace' ? '197,139,255' : '120,100,160';
                gr.addColorStop(0, `rgba(${col},${0.04 + 0.03 * Math.sin(t + i)})`); gr.addColorStop(1, `rgba(${col},0)`);
                g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
            }
            g.restore();
        } else if (stage === 'sky' || stage === 'mountain' || stage === 'river') {
            for (let i = 0; i < 6; i++) {
                const x = ((R() * S.W + t * (10 + R() * 10)) % (S.W + 400)) - 200, y = S.H * (0.15 + R() * 0.35);
                g.fillStyle = 'rgba(244,239,226,.28)';
                g.beginPath(); g.ellipse(x, y, 120 + R() * 80, 14 + R() * 10, 0, 0, TAU); g.fill();
            }
        } else if (stage === 'sea' || stage === 'island') {
            g.strokeStyle = 'rgba(220,235,245,.18)'; g.lineWidth = 1.4;
            for (let i = 0; i < 8; i++) {
                const y = S.H * (0.7 + i * 0.035);
                g.beginPath();
                for (let x = 0; x <= S.W; x += 24) { const yy = y + Math.sin(x * 0.015 + t * 1.6 + i) * 5; x ? g.lineTo(x, yy) : g.moveTo(x, yy); }
                g.stroke();
            }
        } else if (stage === 'battle') {
            g.save(); g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 40; i++) {
                const x = (R() * S.W + Math.sin(t + i) * 20), y = S.H - ((t * (30 + R() * 40) + R() * S.H) % S.H);
                g.fillStyle = `rgba(255,140,60,${0.25 + 0.25 * R()})`; g.fillRect(x, y, 2, 2);
            }
            g.restore();
        }
    }

    /* ---------- hiệu ứng giữa người diễn ---------- */
    function glow(g, x, y, r, color, a) {
        if (r <= 0 || a <= 0) return;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, rgba(color, a)); gr.addColorStop(0.45, rgba(color, a * 0.4)); gr.addColorStop(1, rgba(color, 0));
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }

    function pointOf(S, ref, which = 'chest') {
        if (Array.isArray(ref)) return toScreen(S, ref[0], ref[1]);
        const a = S.where[ref];
        if (!a) return [S.W / 2, S.H / 2];
        if (which === 'top') return [a.x, a.top];
        if (which === 'feet') return [a.x, a.y];
        return a.chest;
    }

    function drawFx(g, S, e, t) {
        const p = clamp((t - e.t0) / Math.max(1e-6, e.t1 - e.t0), 0, 1);
        const o = e.o;
        const col = o.color || '#ffe9a0';
        const s = S.s;
        const R = rng(e.seed);
        const A = o.from != null ? pointOf(S, o.from) : null;
        const B = o.to != null ? pointOf(S, o.to) : o.at != null ? pointOf(S, o.at) : null;
        const at = o.at != null ? pointOf(S, o.at, o.part || 'chest') : B;
        g.save();
        g.globalCompositeOperation = 'lighter';
        switch (e.kind) {
            case 'beam': {
                if (!A || !B) break;
                const k = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1;
                const w = (o.width || 14) * s * k;
                const tip = [lerp(A[0], B[0], Math.min(1, p * 3)), lerp(A[1], B[1], Math.min(1, p * 3))];
                g.strokeStyle = rgba(col, 0.35 * k); g.lineWidth = w * 2.2; g.lineCap = 'round';
                g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(tip[0], tip[1]); g.stroke();
                g.strokeStyle = rgba(col, 0.8 * k); g.lineWidth = w;
                g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(tip[0], tip[1]); g.stroke();
                g.strokeStyle = `rgba(255,255,255,${0.9 * k})`; g.lineWidth = w * 0.35;
                g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(tip[0], tip[1]); g.stroke();
                glow(g, tip[0], tip[1], w * 3, col, 0.6 * k);
                glow(g, A[0], A[1], w * 2, col, 0.5 * k);
                break;
            }
            case 'swords': {
                if (!A || !B) break;
                const n = o.n || 7;
                for (let i = 0; i < n; i++) {
                    const d = R() * 0.3, k = clamp((p - d) / 0.7, 0, 1);
                    if (k <= 0) continue;
                    const off = (R() - 0.5) * 120 * s;
                    const cx = lerp(A[0], B[0], 0.5) + off, cy = lerp(A[1], B[1], 0.5) - 90 * s * R();
                    const x = (1 - k) * (1 - k) * A[0] + 2 * (1 - k) * k * cx + k * k * B[0];
                    const y = (1 - k) * (1 - k) * A[1] + 2 * (1 - k) * k * cy + k * k * B[1];
                    const ang = Math.atan2(B[1] - cy, B[0] - cx);
                    g.save(); g.translate(x, y); g.rotate(ang);
                    g.strokeStyle = rgba(col, 0.4); g.lineWidth = 6 * s; g.beginPath(); g.moveTo(-30 * s, 0); g.lineTo(0, 0); g.stroke();
                    g.fillStyle = `rgba(255,255,255,.9)`; g.beginPath(); g.moveTo(14 * s, 0); g.lineTo(-8 * s, -2 * s); g.lineTo(-8 * s, 2 * s); g.closePath(); g.fill();
                    g.restore();
                }
                break;
            }
            case 'palm': {
                if (!at) break;
                const r = (o.r || 90) * s * (0.6 + 0.4 * ease('out', p));
                const a = p < 0.7 ? 0.9 : (1 - p) / 0.3 * 0.9;
                glow(g, at[0], at[1], r * 1.6, col, 0.4 * a);
                g.fillStyle = rgba(col, 0.35 * a);
                g.beginPath(); g.ellipse(at[0], at[1] + r * 0.15, r * 0.55, r * 0.6, 0, 0, TAU); g.fill();
                for (let i = 0; i < 5; i++) {
                    const ang = -Math.PI / 2 + (i - 2) * 0.32 - (i === 0 ? 0.5 : 0);
                    const len = r * (i === 0 ? 0.6 : 0.95 - Math.abs(i - 2.5) * 0.08);
                    g.strokeStyle = rgba(col, 0.6 * a); g.lineWidth = r * 0.17; g.lineCap = 'round';
                    g.beginPath(); g.moveTo(at[0] + Math.cos(ang) * r * 0.35, at[1] + Math.sin(ang) * r * 0.35); g.lineTo(at[0] + Math.cos(ang) * len, at[1] + Math.sin(ang) * len); g.stroke();
                }
                break;
            }
            case 'orb': case 'wheel': case 'arrow': {
                if (!A || !B) break;
                const k = ease('inOut', p);
                const x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k) - Math.sin(k * Math.PI) * (o.arc || 0) * s;
                for (let i = 1; i < 8; i++) {
                    const kk = Math.max(0, k - i * 0.03);
                    glow(g, lerp(A[0], B[0], kk), lerp(A[1], B[1], kk) - Math.sin(kk * Math.PI) * (o.arc || 0) * s, (o.r || 12) * s * (1 - i / 9), col, 0.3);
                }
                glow(g, x, y, (o.r || 12) * 2 * s, col, 0.8);
                if (e.kind === 'wheel') {
                    g.strokeStyle = 'rgba(255,220,120,.95)'; g.lineWidth = 2 * s;
                    g.beginPath(); g.arc(x, y, (o.r || 12) * s, 0, TAU); g.stroke();
                    for (let i = 0; i < 6; i++) { const a = t * 18 + i * TAU / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (o.r || 12) * s, y + Math.sin(a) * (o.r || 12) * s); g.stroke(); }
                }
                if (e.kind === 'arrow') { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (B[0] - A[0]) * 0.06, y - (B[1] - A[1]) * 0.06); g.stroke(); }
                if (p > 0.9) glow(g, B[0], B[1], 60 * s * (p - 0.9) * 10, col, 0.6 * (1 - p) * 10);
                break;
            }
            case 'lightning': {
                if (!A || !B) break;
                const a = p < 0.15 ? p / 0.15 : (1 - p) / 0.85;
                for (let b = 0; b < 2; b++) {
                    g.strokeStyle = b ? `rgba(255,255,255,${a})` : rgba(col, 0.6 * a);
                    g.lineWidth = (b ? 1.5 : 5) * s;
                    g.beginPath(); g.moveTo(A[0], A[1]);
                    const segs = 9, jr = rng(e.seed + Math.floor(t * 20));
                    for (let i = 1; i < segs; i++) { const k = i / segs; g.lineTo(lerp(A[0], B[0], k) + (jr() - 0.5) * 40 * s, lerp(A[1], B[1], k) + (jr() - 0.5) * 40 * s); }
                    g.lineTo(B[0], B[1]); g.stroke();
                }
                glow(g, B[0], B[1], 50 * s, col, 0.6 * a);
                break;
            }
            case 'ring': {
                if (!at) break;
                const r = (o.r || 140) * s * ease('out', p);
                g.strokeStyle = rgba(col, 0.8 * (1 - p)); g.lineWidth = (o.width || 10) * s * (1 - p * 0.7);
                g.beginPath(); g.ellipse(at[0], at[1], r, r * (o.flat ?? 0.35), 0, 0, TAU); g.stroke();
                break;
            }
            case 'slash': {
                if (!at) break;
                const r = (o.r || 70) * s;
                const a0 = (o.angle ?? -0.8), sweep = 2.2 * ease('out', Math.min(1, p * 1.6));
                g.strokeStyle = rgba(col, 0.85 * (1 - p)); g.lineWidth = 9 * s * (1 - p * 0.5); g.lineCap = 'round';
                g.beginPath(); g.arc(at[0], at[1], r, a0, a0 + sweep); g.stroke();
                g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - p)})`; g.lineWidth = 2.5 * s;
                g.beginPath(); g.arc(at[0], at[1], r, a0, a0 + sweep); g.stroke();
                break;
            }
            case 'chain': {
                /* Xích phong linh: từng mắt xích, chùng xuống giữa, căng dần lúc mới bắn ra */
                if (!A || !B) break;
                g.save(); g.globalCompositeOperation = 'source-over'; const k = Math.min(1, p * o.dur / 0.35), x1 = lerp(A[0], B[0], k), y1 = lerp(A[1], B[1], k), n = Math.max(4, Math.round(Math.hypot(x1 - A[0], y1 - A[1]) / (11 * s))), sag = 26 * s * (1 + 0.12 * Math.sin(t * 3)) * k;
                for (let i = 0; i <= n; i++) {
                    const q = i / n, x = lerp(A[0], x1, q), y = lerp(A[1], y1, q) + Math.sin(q * Math.PI) * sag, a = Math.atan2(y1 - A[1] + Math.cos(q * Math.PI) * sag * Math.PI, x1 - A[0]);
                    g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 3.4 * s; g.strokeStyle = '#1c1a22'; g.beginPath(); g.ellipse(0, 0, 7.5 * s, (i % 2 ? 1.4 : 4.4) * s, 0, 0, TAU); g.stroke(); g.lineWidth = 1.8 * s; g.strokeStyle = i % 2 ? '#8f98a8' : '#d8c07a'; g.stroke(); g.restore();
                }
                g.restore(); if (k >= 1) glow(g, B[0], B[1], 16 * s, '#ffcf6a', 0.22 + 0.1 * Math.sin(t * 5));
                break;
            }
            case 'ledger': {
                /* Trang sổ: từng dòng hiện như đang viết, rồi gạch dòng tên và đóng dấu số */
                if (!at) break;
                const sec = p * o.dur, rows = o.rows || [], fw = 420 * s, fh = (92 + rows.length * 30) * s, x = at[0] - fw / 2, y = at[1] - fh / 2, a = Math.min(1, sec / 0.4, (o.dur - sec) / 0.5);
                g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.max(0, a);
                const paper = g.createLinearGradient(x, y, x, y + fh); paper.addColorStop(0, '#f0e2bf'); paper.addColorStop(1, '#d9c392'); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 22 * s; g.fillStyle = paper; g.fillRect(x, y, fw, fh); g.shadowBlur = 0;
                g.fillStyle = '#5a3a1e'; g.fillRect(x - 12 * s, y - 9 * s, fw + 24 * s, 12 * s); g.fillRect(x - 12 * s, y + fh - 3 * s, fw + 24 * s, 12 * s); g.fillStyle = '#c9a35a'; [-12, fw / s + 6].forEach(d => { g.fillRect(x + d * s, y - 11 * s, 6 * s, 16 * s); g.fillRect(x + d * s, y + fh - 5 * s, 6 * s, 16 * s); });
                g.strokeStyle = 'rgba(140,50,36,.5)'; g.lineWidth = 1.4 * s; g.strokeRect(x + 10 * s, y + 12 * s, fw - 20 * s, fh - 24 * s);
                g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8c2f24'; g.font = `700 ${19 * s}px ${CUTSCENE_HEAD_FONT}`; g.fillText('SỔ TIÊN NÔ · THIÊN ĐÌNH', at[0], y + 34 * s);
                g.textAlign = 'left';
                rows.forEach(([k, v], i) => {
                    const q = sec - 0.7 - i * 0.62, ry = y + (68 + i * 30) * s; if (q <= 0) return;
                    g.font = `500 ${14 * s}px ${CUTSCENE_FONT}`; g.fillStyle = '#7a5c36'; g.fillText(k, x + 26 * s, ry); g.font = `700 ${17 * s}px ${CUTSCENE_FONT}`; g.fillStyle = '#2a1a10';
                    const text = String(v).slice(0, Math.ceil(q * 34)); let size = 17; while (size > 10 && g.measureText(String(v)).width > fw - 150 * s) { size--; g.font = `700 ${size * s}px ${CUTSCENE_FONT}`; } g.fillText(text, x + 122 * s, ry);
                    const cut = sec - 4.9; if (!i && cut > 0) { g.strokeStyle = '#a8261c'; g.lineWidth = 3.4 * s; g.beginPath(); g.moveTo(x + 116 * s, ry + 2 * s); g.lineTo(x + 116 * s + (g.measureText(String(v)).width + 14 * s) * Math.min(1, cut / 0.35), ry - 2 * s); g.stroke(); }
                });
                const hit = sec - 5.7; if (hit > 0 && o.stamp) { const z = 1 + 1.4 * Math.max(0, 1 - hit / 0.18); g.save(); g.translate(x + fw - 92 * s, y + 72 * s); g.rotate(-0.16); g.scale(z, z); g.globalAlpha *= Math.min(1, hit / 0.12); g.font = `800 ${25 * s}px ${CUTSCENE_HEAD_FONT}`; g.textAlign = 'center'; const w = g.measureText(o.stamp).width + 28 * s; g.strokeStyle = g.fillStyle = '#b5281c'; g.lineWidth = 3.4 * s; g.strokeRect(-w / 2, -21 * s, w, 42 * s); g.fillText(o.stamp, 0, 1 * s); g.restore(); }
                g.restore();
                break;
            }
            case 'whip': case 'sash': {
                if (!A || !B) break;
                const k = ease('out', Math.min(1, p * 1.5)), a = 1 - Math.max(0, p - 0.6) / 0.4;
                const segs = 16;
                g.strokeStyle = rgba(e.kind === 'sash' ? '#ff5a3a' : col, 0.85 * a); g.lineWidth = (e.kind === 'sash' ? 7 : 4) * s; g.lineCap = 'round';
                g.beginPath(); g.moveTo(A[0], A[1]);
                for (let i = 1; i <= segs; i++) {
                    const q = i / segs * k;
                    g.lineTo(lerp(A[0], B[0], q) + Math.sin(q * 9 + t * 12) * 18 * s * (1 - q), lerp(A[1], B[1], q) - Math.sin(q * Math.PI) * 60 * s);
                }
                g.stroke();
                if (k >= 1) glow(g, B[0], B[1], 40 * s, col, 0.5 * a);
                break;
            }
            case 'burst': {
                if (!at) break;
                const n = o.n || 24;
                for (let i = 0; i < n; i++) {
                    const ang = R() * TAU, sp = (60 + R() * 140) * s;
                    const d = sp * ease('out', p);
                    glow(g, at[0] + Math.cos(ang) * d, at[1] + Math.sin(ang) * d * 0.7, (3 + R() * 5) * s, col, 0.8 * (1 - p));
                }
                glow(g, at[0], at[1], 70 * s * (1 - p), col, 0.6 * (1 - p));
                break;
            }
            case 'dash': {
                if (!A || !B) break;
                for (let i = 0; i < 14; i++) {
                    const k = clamp(p * 1.4 - i * 0.03, 0, 1);
                    glow(g, lerp(A[0], B[0], k), lerp(A[1], B[1], k) + Math.sin(i) * 6 * s, (26 - i) * s, col, 0.3 * (1 - p));
                }
                break;
            }
            case 'clones': {
                g.globalCompositeOperation = 'source-over';
                const src = S.plan.actors[o.of];
                const st = src ? S.states[o.of] : null;
                if (!src || !st) break;
                const n = o.n || 5;
                const SP = typeof ActionSprites !== 'undefined' ? ActionSprites : null;
                for (let i = 0; i < n; i++) {
                    const ang = (i / n) * TAU + 0.4, d = (o.r || 110) * ease('out', Math.min(1, p * 2));
                    const x = st.x + Math.cos(ang) * d, y = st.y + Math.sin(ang) * d * 0.4;
                    const q = toScreen(S, x, y);
                    const a = (p < 0.85 ? 0.75 : (1 - p) / 0.15 * 0.75) * st.alpha;
                    glow(g, q[0], q[1] - 40 * s, 30 * s, col, 0.25 * a);
                    if (SP && SP.drawCharacter) { try { SP.drawCharacter(g, actorLook(src) || {}, q[0], q[1], { state: i % 2 ? 'attack' : 'idle', t: t + i * 0.13, now: S.now, facing: Math.cos(ang) < 0 ? 'left' : 'right', scale: stageSize(src, st, S, actorLook(src)), alpha: a, aura: false }); } catch (err) { } }
                }
                break;
            }
        }
        g.restore();
    }

    /* ---------- hiện tượng lớn: trời nứt, sao rơi, xoáy hỗn độn ---------- */
    function drawPhen(g, S, e, t) {
        const p = clamp((t - e.t0) / Math.max(1e-6, e.t1 - e.t0), 0, 1);
        const o = e.o, s = S.s, W = S.W, H = S.H;
        const col = o.color || '#ffe9a0';
        const R = rng(e.seed);
        /* Hiện và tắt tối đa một giây rưỡi, dù hiện tượng kéo dài cả cảnh */
        const all = Math.max(1e-6, e.t1 - e.t0), inA = Math.min(1, (t - e.t0) / Math.min(1.5, all * 0.15)), outA = o.hold ? 1 : clamp((e.t1 - t) / Math.min(2, all * 0.2), 0, 1);
        const a = inA * outA;
        const at = o.at != null ? pointOf(S, o.at, o.part || 'chest') : [W / 2, H / 2];
        g.save();
        switch (e.kind) {
            case 'chaos_vortex': {
                g.globalCompositeOperation = 'lighter';
                const r = (o.r || 320) * s;
                const spin = t * (o.spin || 0.6);
                for (let arm = 0; arm < 5; arm++) {
                    g.strokeStyle = rgba(arm % 2 ? (o.color2 || '#7a5aa8') : col === '#ffe9a0' ? '#a8a0c0' : col, 0.22 * a);
                    g.lineWidth = (18 - arm * 2) * s;
                    g.beginPath();
                    for (let i = 0; i <= 60; i++) {
                        const k = i / 60, ang = spin + arm * TAU / 5 + k * 5.2, rr = r * (1 - k * 0.92);
                        const x = at[0] + Math.cos(ang) * rr, y = at[1] + Math.sin(ang) * rr * 0.55;
                        i ? g.lineTo(x, y) : g.moveTo(x, y);
                    }
                    g.stroke();
                }
                for (let i = 0; i < 70; i++) {
                    const k = (R() + t * 0.15 * (0.5 + R())) % 1, ang = R() * TAU + spin * 2 + k * 4;
                    const rr = r * (1 - k);
                    glow(g, at[0] + Math.cos(ang) * rr, at[1] + Math.sin(ang) * rr * 0.55, (2 + R() * 4) * s, '#d8c8ff', 0.6 * a * k);
                }
                glow(g, at[0], at[1], r * 0.35, '#000000', 0);
                g.globalCompositeOperation = 'source-over';
                const hole = g.createRadialGradient(at[0], at[1], 0, at[0], at[1], r * 0.25);
                hole.addColorStop(0, `rgba(0,0,0,${0.85 * a})`); hole.addColorStop(1, 'rgba(0,0,0,0)');
                g.fillStyle = hole; g.beginPath(); g.arc(at[0], at[1], r * 0.25, 0, TAU); g.fill();
                break;
            }
            case 'egg': {
                const r = (o.r || 150) * s;
                const crack = o.crack ? clamp((p - 0.5) / 0.5, 0, 1) : 0;
                const gr = g.createRadialGradient(at[0] - r * 0.3, at[1] - r * 0.4, r * 0.1, at[0], at[1], r * 1.2);
                gr.addColorStop(0, rgba('#5a4a6a', a)); gr.addColorStop(0.7, rgba('#221a2a', a)); gr.addColorStop(1, rgba('#0d0b10', 0));
                g.fillStyle = gr; g.beginPath(); g.ellipse(at[0], at[1], r * 0.8, r, 0, 0, TAU); g.fill();
                g.strokeStyle = rgba('#a89ac8', 0.35 * a); g.lineWidth = 2 * s; g.stroke();
                if (crack > 0) {
                    g.globalCompositeOperation = 'lighter';
                    g.strokeStyle = rgba('#fff3c4', crack * a); g.lineWidth = 3 * s;
                    g.beginPath(); let x = at[0], y = at[1] - r;
                    g.moveTo(x, y);
                    for (let i = 1; i <= 8; i++) { x = at[0] + (R() - 0.5) * r * 0.5; y = at[1] - r + (2 * r) * (i / 8) * crack; g.lineTo(x, y); }
                    g.stroke();
                    glow(g, at[0], at[1], r * crack, '#fff3c4', 0.4 * crack * a);
                }
                break;
            }
            case 'sky_split': {
                const y0 = o.y != null ? toScreen(S, 0, o.y)[1] : H * 0.45;
                const k = ease('out', Math.min(1, p / 0.5));
                const gap = (o.gap || 60) * s * ease('inOut', clamp((p - 0.3) / 0.7, 0, 1));
                g.fillStyle = rgba('#e8f0ff', 0.18 * a * k);
                g.fillRect(0, 0, W, y0 - gap);
                g.fillStyle = rgba('#140c08', 0.35 * a * k);
                g.fillRect(0, y0 + gap, W, H - y0 - gap);
                g.globalCompositeOperation = 'lighter';
                const R2 = rng(e.seed);
                const pts = [];
                for (let i = 0; i <= 24; i++) pts.push([W * (0.5 + (i / 24 - 0.5) * k * 1.1), y0 + (R2() - 0.5) * 26 * s]);
                for (const [w, al] of [[40, 0.25], [14, 0.6], [4, 1]]) {
                    g.strokeStyle = rgba(w > 20 ? col : '#ffffff', al * a);
                    g.lineWidth = w * s * (0.6 + gap / (60 * s + 1) * 0.6);
                    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
                }
                for (let i = 0; i < 12; i++) {
                    const x = W * R2(), len = H * (0.2 + R2() * 0.4);
                    const gr = g.createLinearGradient(x, y0, x, y0 - len);
                    gr.addColorStop(0, rgba(col, 0.25 * a * k)); gr.addColorStop(1, rgba(col, 0));
                    g.fillStyle = gr; g.fillRect(x - 3 * s, y0 - len, 6 * s, len);
                }
                break;
            }
            case 'axe_arc': {
                g.globalCompositeOperation = 'lighter';
                const k = ease('out', Math.min(1, p / 0.45));
                const r = (o.r || 420) * s;
                const a0 = o.angle ?? -2.6, sweep = (o.sweep || 2.4) * k;
                const fadeA = p < 0.45 ? 1 : 1 - (p - 0.45) / 0.55;
                for (const [w, al, c] of [[70, 0.18, col], [28, 0.45, col], [8, 0.95, '#ffffff']]) {
                    g.strokeStyle = rgba(c, al * fadeA);
                    g.lineWidth = w * s; g.lineCap = 'round';
                    g.beginPath(); g.arc(at[0], at[1], r, a0, a0 + sweep); g.stroke();
                }
                break;
            }
            case 'qi_split': {
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 90; i++) {
                    const up = i % 2 === 0, x = W * R(), y0 = H * (0.35 + R() * 0.3);
                    const d = H * 0.45 * ease('inOut', p) * (0.4 + R() * 0.6);
                    const y = up ? y0 - d : y0 + d;
                    glow(g, x, y, (4 + R() * 10) * s, up ? '#e8f4ff' : '#8a6a3a', (up ? 0.5 : 0.35) * a);
                }
                break;
            }
            case 'stars_fall': {
                g.globalCompositeOperation = 'lighter';
                const n = o.n || 26;
                for (let i = 0; i < n; i++) {
                    const d = R() * 0.7, k = clamp((p - d) / 0.3, 0, 1);
                    if (k <= 0 || k >= 1) continue;
                    const x0 = W * (R() * 1.2 - 0.1), x = x0 - W * 0.3 * k, y = -40 + (H * 0.9) * k;
                    g.strokeStyle = rgba(col, 0.7 * (1 - k * 0.3)); g.lineWidth = (2 + R() * 3) * s;
                    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 * s, y - 120 * s); g.stroke();
                    glow(g, x, y, 14 * s, col, 0.8);
                    if (k > 0.92) glow(g, x, y, 80 * s, '#ff9a3d', 0.4);
                }
                break;
            }
            case 'sun_moon': {
                g.globalCompositeOperation = 'lighter';
                const k = ease('inOut', p);
                const from = o.at != null ? at : [W / 2, H * 0.5];
                const sun = [lerp(from[0], W * 0.22, k), lerp(from[1], H * 0.2, k)];
                const moon = [lerp(from[0], W * 0.78, k), lerp(from[1], H * 0.22, k)];
                glow(g, sun[0], sun[1], 90 * s * (0.4 + k), '#ffb040', 0.7 * a);
                glow(g, sun[0], sun[1], 30 * s * (0.4 + k), '#fff3c4', 0.9 * a);
                glow(g, moon[0], moon[1], 70 * s * (0.4 + k), '#cfe0ff', 0.55 * a);
                glow(g, moon[0], moon[1], 24 * s * (0.4 + k), '#ffffff', 0.85 * a);
                break;
            }
            case 'rivers': {
                const k = ease('out', p);
                for (let i = 0; i < 6; i++) {
                    const y = H * (0.72 + i * 0.045), x0 = W / 2;
                    g.strokeStyle = rgba(i % 2 ? '#7ab8d8' : '#a8342a', 0.55 * a); g.lineWidth = (5 - i * 0.5) * s;
                    for (const dir of [-1, 1]) {
                        g.beginPath(); g.moveTo(x0, y);
                        for (let j = 1; j <= 20; j++) { const q = j / 20 * k; g.lineTo(x0 + dir * q * W * 0.55, y + Math.sin(q * 12 + i + t) * 8 * s); }
                        g.stroke();
                    }
                }
                break;
            }
            case 'mountains_rise': {
                const k = ease('out', p);
                /* Trên bản đồ thật: núi của kho hình nhô dần lên khỏi đất, cắt ngang ở chân */
                if (S.map && typeof sceneryScaled === 'function') {
                    for (let i = 0; i < 6; i++) {
                        const x = W * (0.04 + i * 0.185 + R() * 0.05), w = Math.round((150 + R() * 90) * s), base = H * (i % 2 ? 0.8 : 0.72), im = sceneryScaled(i % 2 ? 'peak_meadow' : 'peak_forest', i, w, 1, i % 3 === 1);
                        if (!im) continue;
                        const h = w * im.height / im.width, up = clamp(k * 1.5 - i * 0.08, 0, 1);
                        g.save(); g.globalAlpha *= a; g.beginPath(); g.rect(x - w, base - h * 1.2, w * 2, h * 1.2); g.clip(); g.drawImage(im, x - w / 2, base - h * up, w, h); g.restore();
                    }
                    break;
                }
                for (let i = 0; i < 7; i++) {
                    const x = W * (0.05 + i * 0.15 + R() * 0.05), h = H * (0.2 + R() * 0.25) * k, w = W * (0.12 + R() * 0.06);
                    const base = H * 0.86;
                    g.fillStyle = rgba(i % 2 ? '#2a2622' : '#3e5a52', 0.75 * a);
                    g.beginPath(); g.moveTo(x - w, base); g.quadraticCurveTo(x - w * 0.3, base - h * 0.7, x, base - h); g.quadraticCurveTo(x + w * 0.3, base - h * 0.6, x + w, base); g.closePath(); g.fill();
                }
                break;
            }
            case 'purple_qi': {
                g.globalCompositeOperation = 'lighter';
                const src = at;
                const targets = (o.targets || []).map(id => pointOf(S, id, 'top'));
                glow(g, src[0], src[1], 70 * s, '#c58bff', 0.5 * a);
                targets.forEach((q, i) => {
                    const d = i * (o.stagger ?? 0.08), k = ease('inOut', clamp((p - d) / 0.55, 0, 1));
                    if (k <= 0) return;
                    const cx = lerp(src[0], q[0], 0.5), cy = Math.min(src[1], q[1]) - 120 * s;
                    for (let j = 0; j < 10; j++) {
                        const kk = Math.max(0, k - j * 0.025);
                        const x = (1 - kk) * (1 - kk) * src[0] + 2 * (1 - kk) * kk * cx + kk * kk * q[0];
                        const y = (1 - kk) * (1 - kk) * src[1] + 2 * (1 - kk) * kk * cy + kk * kk * q[1];
                        glow(g, x, y, (14 - j) * s, '#c58bff', 0.45 * a);
                    }
                    if (k >= 1) glow(g, q[0], q[1], 34 * s, '#e0c8ff', 0.6 * a * (0.6 + 0.4 * Math.sin(t * 4 + i)));
                });
                break;
            }
            case 'sword_array': {
                const r = (o.r || 250) * s;
                const spin = t * 0.4;
                g.strokeStyle = rgba('#a8342a', 0.55 * a); g.lineWidth = 2 * s;
                for (const rr of [r, r * 0.8]) { g.beginPath(); g.ellipse(at[0], at[1], rr, rr * 0.4, 0, 0, TAU); g.stroke(); }
                g.fillStyle = rgba('#ffcfb0', 0.8 * a);
                g.font = `${Math.round(26 * s)}px ${CUTSCENE_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
                const names = o.glyphs || ['誅', '戮', '陷', '絕'];
                const tints = ['#ff6b6b', '#c9c9d6', '#9fd3ff', '#5a3a6a'];
                names.forEach((ch, i) => {
                    const ang = spin + i * TAU / names.length;
                    const x = at[0] + Math.cos(ang) * r, y = at[1] + Math.sin(ang) * r * 0.4;
                    g.save(); g.globalCompositeOperation = 'lighter';
                    glow(g, x, y - 120 * s, 60 * s, tints[i % 4], 0.45 * a);
                    g.strokeStyle = rgba(tints[i % 4], 0.9 * a); g.lineWidth = 7 * s; g.lineCap = 'round';
                    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 190 * s); g.stroke();
                    g.strokeStyle = `rgba(255,255,255,${0.85 * a})`; g.lineWidth = 2 * s;
                    g.beginPath(); g.moveTo(x, y - 6 * s); g.lineTo(x, y - 186 * s); g.stroke();
                    g.restore();
                    g.fillText(ch, x, y + 22 * s);
                });
                g.globalCompositeOperation = 'lighter';
                const n = o.n || 60;
                for (let i = 0; i < n; i++) {
                    const k = (R() + t * (0.8 + R())) % 1;
                    const x = at[0] + (R() - 0.5) * r * 2.2, y = at[1] - H * 0.6 + H * 0.7 * k;
                    g.strokeStyle = rgba(R() > 0.5 ? '#ffd0d0' : '#cfe0ff', 0.55 * a);
                    g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34 * s); g.stroke();
                }
                break;
            }
            case 'golden_scroll': {
                const k = ease('out', Math.min(1, p / 0.35));
                const w = (o.w || 620) * s * k, h = (o.h || 220) * s;
                const x0 = at[0] - w / 2, y0 = at[1] - h / 2;
                g.globalCompositeOperation = 'lighter';
                glow(g, at[0], at[1], Math.max(w, h) * 0.7, col, 0.3 * a);
                g.globalCompositeOperation = 'source-over';
                g.fillStyle = rgba('#f2e2b0', 0.92 * a); g.fillRect(x0, y0, w, h);
                g.strokeStyle = rgba('#a8322a', 0.9 * a); g.lineWidth = 3 * s; g.strokeRect(x0 + 6 * s, y0 + 6 * s, Math.max(0, w - 12 * s), h - 12 * s);
                g.fillStyle = rgba('#5a3a1e', a);
                g.fillRect(x0 - 10 * s, y0 - 8 * s, 10 * s, h + 16 * s); g.fillRect(x0 + w, y0 - 8 * s, 10 * s, h + 16 * s);
                const names = (o.names || []).map(textOf);
                const shown = Math.floor(clamp((p - 0.3) / 0.6, 0, 1) * names.length);
                g.fillStyle = rgba('#7a1f1a', a);
                g.font = `${Math.round(15 * s)}px ${CUTSCENE_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
                const cols = Math.max(1, Math.ceil(names.length / 4));
                for (let i = 0; i < shown; i++) {
                    const c = Math.floor(i / 4), r = i % 4;
                    const x = x0 + w - (c + 0.7) * (w / (cols + 0.4)), y = y0 + h * (0.2 + r * 0.2);
                    if (x > x0 + 10 * s) g.fillText(names[i], x, y);
                }
                if (o.title) { g.font = `bold ${Math.round(22 * s)}px ${CUTSCENE_FONT}`; g.fillStyle = rgba('#a8322a', a); g.fillText(textOf(o.title), at[0], y0 - 22 * s); }
                break;
            }
            case 'souls': {
                g.globalCompositeOperation = 'lighter';
                const n = o.n || 30;
                for (let i = 0; i < n; i++) {
                    const sx = W * R(), sy = H * (0.55 + R() * 0.4), d = R() * 0.5, k = ease('inOut', clamp((p - d) / 0.5, 0, 1));
                    if (k <= 0 || k >= 1) continue;
                    const x = lerp(sx, at[0], k) + Math.sin(k * 8 + i) * 20 * s, y = lerp(sy, at[1], k);
                    glow(g, x, y, 9 * s, col === '#ffe9a0' ? '#f4f0ff' : col, 0.75);
                }
                break;
            }
            case 'fire_sea': {
                g.globalCompositeOperation = 'lighter';
                const y = o.y != null ? toScreen(S, 0, o.y)[1] : H * 0.82;
                for (let i = 0; i < 60; i++) {
                    const x = W * R(), h = (40 + R() * 90) * s * (0.6 + 0.4 * Math.sin(t * 6 + i));
                    const gr = g.createLinearGradient(x, y, x, y - h);
                    gr.addColorStop(0, rgba('#ff7a2a', 0.5 * a)); gr.addColorStop(1, 'rgba(255,200,80,0)');
                    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 14 * s, y); g.quadraticCurveTo(x, y - h * 1.2, x + 14 * s, y); g.fill();
                }
                break;
            }
            case 'blood_rain': case 'rain': {
                const c2 = e.kind === 'rain' ? '#bcd0e0' : '#a8342a';
                g.strokeStyle = rgba(c2, 0.5 * a); g.lineWidth = 1.2 * s;
                for (let i = 0; i < 120; i++) {
                    const x = (W * R() + t * 80) % W, y = (H * R() + t * (400 + R() * 200)) % H;
                    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6 * s, y + 18 * s); g.stroke();
                }
                break;
            }
            case 'snow': case 'petals': case 'embers': {
                /* Tuyết, cánh hoa, tàn lửa: trôi theo gió, gần to xa nhỏ */
                const n = o.n || 90, up = e.kind === 'embers', kinds = { snow: '#f6fbff', petals: o.color || '#f2b8cc', embers: o.color || '#ffa24a' };
                if (up) g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < n; i++) {
                    const z = 0.4 + R() * 0.8, sp = (up ? -1 : 1) * (28 + R() * 46) * z, x = (((W * R() + t * (o.wind ?? 26) * z + Math.sin(t * 1.3 + i) * 16) % W) + W) % W, y = (((H * R() + t * sp) % H) + H) % H;
                    g.fillStyle = rgba(kinds[e.kind], (up ? 0.35 + 0.45 * Math.abs(Math.sin(t * 5 + i)) : 0.75) * a);
                    if (e.kind === 'petals') { g.save(); g.translate(x, y); g.rotate(t * (1 + z) + i); g.beginPath(); g.ellipse(0, 0, 4.6 * z, 2.4 * z, 0, 0, TAU); g.fill(); g.restore(); }
                    else { g.beginPath(); g.arc(x, y, (up ? 1.7 : 2.4) * z, 0, TAU); g.fill(); }
                }
                break;
            }
            case 'light': {
                /* Quầng sáng thở nhẹ quanh một người hay một chỗ */
                g.globalCompositeOperation = 'lighter';
                const r = (o.r || 90) * s * (1 + 0.06 * Math.sin(t * 3));
                glow(g, at[0], at[1], r * 1.5, col, 0.5 * a); glow(g, at[0], at[1], r * 0.6, '#ffffff', 0.35 * a);
                break;
            }
            case 'godray': {
                /* Cột sáng từ trời xuống, có tia lệch hai bên và bụi sáng bay lên */
                g.globalCompositeOperation = 'lighter';
                const w = (o.w || 70) * s * (0.35 + 0.65 * ease('out', Math.min(1, p / 0.3)));
                [[1, 0.26], [0.55, 0.3], [0.2, 0.34]].forEach(([k, q]) => { const gr = g.createLinearGradient(at[0] - w * k, 0, at[0] + w * k, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.5, rgba(k < 0.3 ? '#ffffff' : col, q * a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(at[0] - w * k, 0, w * k * 2, at[1] + 12 * s); });
                g.fillStyle = rgba(col, 0.28 * a); g.beginPath(); g.ellipse(at[0], at[1] + 6 * s, w * 1.25, w * 0.42, 0, 0, TAU); g.fill();
                for (let i = 0; i < 26; i++) { const q = (R() + t * (0.12 + R() * 0.2)) % 1; glow(g, at[0] + (R() - 0.5) * w * 1.7, at[1] * (1 - q), (2 + R() * 3) * s, '#ffffff', 0.7 * a * (1 - q)); }
                break;
            }
            case 'item': {
                /* Vật đưa tay: bay từ người này sang người kia, lơ lửng một lúc rồi tan vào tay người nhận */
                const A0 = o.from ? pointOf(S, o.from) : at, B0 = o.to ? pointOf(S, o.to) : at, k = ease('inOut', clamp((p - 0.15) / 0.55, 0, 1)), z = clamp(Math.min(1, (t - e.t0) / Math.min(0.6, all * 0.12), (e.t1 - t) / Math.min(0.6, all * 0.12)), 0, 1);
                const x = lerp(A0[0], B0[0], k), y = lerp(A0[1], B0[1], k) - Math.sin(k * Math.PI) * 26 * s, u = 9 * s * z;
                g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, u * 3.2, col, 0.55); g.restore();
                g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = Math.max(1, 1.6 * s); g.strokeStyle = '#2a1a10';
                const shape = o.shape || 'bundle', dark = '#7a5230';
                if (shape === 'leaf') { g.rotate(-0.6 + 0.2 * Math.sin(t * 3)); g.fillStyle = col; g.beginPath(); g.moveTo(-u, 0); g.quadraticCurveTo(0, -u * 0.95, u * 1.1, 0); g.quadraticCurveTo(0, u * 0.95, -u, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-u * 1.4, 0); g.lineTo(u * 0.8, 0); g.stroke(); }
                else if (shape === 'book') { g.rotate(-0.12); g.fillStyle = dark; g.fillRect(-u, -u * 1.15, u * 2, u * 2.3); g.strokeRect(-u, -u * 1.15, u * 2, u * 2.3); g.fillStyle = '#efe0bc'; g.fillRect(-u * 0.72, -u * 0.8, u * 1.3, u * 0.7); }
                else if (shape === 'scroll') { g.rotate(-0.35); g.fillStyle = '#efe0bc'; g.fillRect(-u * 1.3, -u * 0.55, u * 2.6, u * 1.1); g.strokeRect(-u * 1.3, -u * 0.55, u * 2.6, u * 1.1); g.fillStyle = dark; g.fillRect(-u * 1.55, -u * 0.75, u * 0.4, u * 1.5); g.fillRect(u * 1.15, -u * 0.75, u * 0.4, u * 1.5); }
                else if (shape === 'bowl') { g.fillStyle = '#dfe8ea'; g.beginPath(); g.moveTo(-u * 1.1, -u * 0.2); g.quadraticCurveTo(-u * 0.8, u, 0, u); g.quadraticCurveTo(u * 0.8, u, u * 1.1, -u * 0.2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -u * 0.2, u * 1.1, u * 0.4, 0, 0, TAU); g.fill(); g.stroke(); }
                else if (shape === 'broom') { g.rotate(0.6); g.strokeStyle = dark; g.lineWidth = 3 * s * z; g.beginPath(); g.moveTo(0, -u * 2.4); g.lineTo(0, u * 0.6); g.stroke(); g.fillStyle = '#b8924e'; g.beginPath(); g.moveTo(-u * 0.35, u * 0.5); g.lineTo(-u, u * 2); g.lineTo(u, u * 2); g.lineTo(u * 0.35, u * 0.5); g.fill(); }
                else if (shape === 'sword') { g.rotate(0.75); g.fillStyle = '#e6eef4'; g.beginPath(); g.moveTo(0, -u * 2.6); g.lineTo(u * 0.28, -u * 2.1); g.lineTo(u * 0.28, u * 0.6); g.lineTo(-u * 0.28, u * 0.6); g.lineTo(-u * 0.28, -u * 2.1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = dark; g.fillRect(-u * 0.8, u * 0.6, u * 1.6, u * 0.3); g.fillRect(-u * 0.18, u * 0.9, u * 0.36, u * 0.9); }
                else if (shape === 'hat') { for (const d of [-1, 1]) { g.save(); g.translate(d * u * 0.62, d * u * 0.12); g.rotate(d * 0.35); g.fillStyle = '#2c2018'; g.beginPath(); g.moveTo(0, -u * 0.72); g.quadraticCurveTo(u * 0.62, u * 0.1, 0, u * 0.6); g.quadraticCurveTo(-u * 0.62, u * 0.1, 0, -u * 0.72); g.fill(); g.strokeStyle = '#f4e6c4'; g.stroke(); g.restore(); } }
                else if (shape === 'orb') { g.fillStyle = col; g.beginPath(); g.arc(0, 0, u * 0.85, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(-u * 0.3, -u * 0.3, u * 0.25, 0, TAU); g.fill(); }
                else { g.fillStyle = '#c9a06a'; g.beginPath(); g.moveTo(-u, u * 0.8); g.quadraticCurveTo(-u * 1.2, -u * 0.3, -u * 0.25, -u * 0.55); g.lineTo(-u * 0.5, -u * 1.1); g.lineTo(u * 0.5, -u * 1.1); g.lineTo(u * 0.25, -u * 0.55); g.quadraticCurveTo(u * 1.2, -u * 0.3, u, u * 0.8); g.closePath(); g.fill(); g.stroke(); }
                g.restore();
                break;
            }
            case 'dark_tide': {
                const k = ease('inOut', p);
                const gr = g.createLinearGradient(0, H, 0, H * (1 - k));
                gr.addColorStop(0, rgba('#0a0606', 0.9 * a)); gr.addColorStop(0.7, rgba('#3a0a12', 0.5 * a)); gr.addColorStop(1, 'rgba(0,0,0,0)');
                g.fillStyle = gr; g.fillRect(0, H * (1 - k), W, H * k);
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 30; i++) glow(g, W * R(), H * (1 - k * R()), (6 + R() * 10) * s, '#ff3b3b', 0.35 * a);
                break;
            }
            case 'lotus': {
                const r = (o.r || 90) * s * ease('back', Math.min(1, p / 0.4));
                g.globalCompositeOperation = 'lighter';
                glow(g, at[0], at[1], r * 1.8, col, 0.35 * a);
                for (let i = 0; i < 12; i++) {
                    const ang = i * TAU / 12 + t * 0.2;
                    g.fillStyle = rgba(i % 2 ? '#ffd479' : '#fff3c4', 0.5 * a);
                    g.beginPath(); g.ellipse(at[0] + Math.cos(ang) * r * 0.55, at[1] + Math.sin(ang) * r * 0.2, r * 0.42, r * 0.14, ang, 0, TAU); g.fill();
                }
                break;
            }
            case 'formation': {
                const r = (o.r || 160) * s * ease('out', Math.min(1, p / 0.3));
                const spin = t * (o.spin || 0.5);
                g.globalCompositeOperation = 'lighter';
                g.strokeStyle = rgba(col, 0.6 * a); g.lineWidth = 2 * s;
                for (const rr of [r, r * 0.78, r * 0.5]) { g.beginPath(); g.ellipse(at[0], at[1], rr, rr * (o.flat ?? 0.4), 0, 0, TAU); g.stroke(); }
                const glyphs = o.glyphs || ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];
                g.fillStyle = rgba(col, 0.85 * a);
                g.font = `${Math.round(18 * s)}px ${CUTSCENE_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
                glyphs.forEach((ch, i) => { const ang = spin + i * TAU / glyphs.length; g.fillText(ch, at[0] + Math.cos(ang) * r * 0.89, at[1] + Math.sin(ang) * r * 0.89 * (o.flat ?? 0.4)); });
                glow(g, at[0], at[1], r * 0.6, col, 0.25 * a);
                break;
            }
            case 'pillar': {
                g.globalCompositeOperation = 'lighter';
                const w = (o.w || 50) * s * (0.4 + 0.6 * a);
                const gr = g.createLinearGradient(at[0] - w, 0, at[0] + w, 0);
                gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.5, rgba(col, 0.7 * a)); gr.addColorStop(1, rgba(col, 0));
                g.fillStyle = gr; g.fillRect(at[0] - w, 0, w * 2, at[1]);
                glow(g, at[0], at[1], w * 2.4, col, 0.5 * a);
                break;
            }
            case 'guests': {
                /* Khách ngồi thành hàng trên mây, xa dần vào tối. Vẽ một lần ra tấm riêng; hình người tải muộn thì vẽ lại vài lần đầu */
                const rows = o.rows || 5, span = o.w || 1500, gap = o.gap || 62, dy = 66, w = Math.round(span * s), h = Math.round((rows * dy + 110) * s), SP = typeof ActionSprites !== 'undefined' ? ActionSprites : null, looks = o.looks || [];
                if (!SP || !looks.length || w < 10) break;
                if (!e.bake || e.bake.width !== w || (e.bakes < 5 && nowMs() - e.bakeAt > 700)) {
                    const c = e.bake || document.createElement('canvas'), q = c.getContext('2d');
                    c.width = w; c.height = h; e.bake = c; e.bakes = (e.bakes || 0) + 1; e.bakeAt = nowMs();
                    q.imageSmoothingEnabled = false;
                    for (let r = 0; r < rows; r++) {
                        const y = (78 + r * dy) * s, n = Math.floor(span / gap), fog = 1 - r / (rows + 1.2);
                        for (let i = 0; i < n; i++) {
                            const x = (i + 0.5 + (r % 2 ? 0.5 : 0)) * gap - span / 2, jx = (R() - 0.5) * 16, jy = (R() - 0.5) * 12, pick = Math.floor(R() * looks.length);
                            if (Math.abs(x) < (o.aisle ?? 90)) continue;
                            q.save();
                            q.globalAlpha = 0.24 * fog; q.fillStyle = '#e6dcff'; q.beginPath(); q.ellipse(w / 2 + (x + jx) * s, y + (jy + 3) * s, 38 * s, 11 * s, 0, 0, TAU); q.fill();
                            q.globalAlpha = 0.3 + 0.7 * fog;
                            try { TamVoc.voi(1.2 * s, () => SP.drawCharacter(q, looks[pick], w / 2 + (x + jx) * s, y + jy * s, { state: 'meditate', t: R() * 3, now: 0, facing: 'down', scale: 1.2 * s, alpha: 1, aura: false })); } catch (err) { }
                            q.restore();
                        }
                    }
                    q.globalCompositeOperation = 'source-atop';
                    const shade = q.createLinearGradient(0, 0, 0, h); shade.addColorStop(0, 'rgba(24,14,60,.12)'); shade.addColorStop(1, 'rgba(24,14,60,.82)');
                    q.fillStyle = shade; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over';
                }
                g.globalAlpha = a; g.drawImage(e.bake, at[0] - w / 2, at[1]);
                break;
            }
            case 'bell': {
                /* Hỗn Độn Chung úp xuống: vành chuông hạ từ trên trời, thân trong mờ để vẫn thấy người bên dưới */
                const k = ease('in', Math.min(1, p / 0.45)), r = (o.r || 330) * s, top = lerp(-H * 0.9, 0, k), x = at[0], y = at[1] + top, bh = r * 1.3, gold = g.createLinearGradient(x - r, 0, x + r, 0);
                [[0, 0.62], [0.2, 0.2], [0.5, 0.1], [0.8, 0.2], [1, 0.62]].forEach(([q, v]) => gold.addColorStop(q, rgba('#d8902a', v * a)));
                const body = () => { g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 0.86, y - bh * 0.5, x - r * 0.74, y - bh * 0.95, x - r * 0.3, y - bh); g.lineTo(x + r * 0.3, y - bh); g.bezierCurveTo(x + r * 0.74, y - bh * 0.95, x + r * 0.86, y - bh * 0.5, x + r, y); g.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI); g.closePath(); };
                body(); g.fillStyle = gold; g.fill();
                g.strokeStyle = rgba('#ffcf6a', 0.9 * a); g.lineWidth = 4 * s; body(); g.stroke();
                [0.12, 0.34, 0.62].forEach((q, i) => { const w2 = r * (1 - q * 0.22); g.strokeStyle = rgba('#ffe6a8', (0.55 - i * 0.12) * a); g.lineWidth = (5 - i) * s; g.beginPath(); g.ellipse(x, y - bh * q, w2, w2 * 0.32, 0, 0, Math.PI); g.stroke(); });
                for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * Math.PI, bx = x + Math.cos(u) * r * 0.95, by = y - bh * 0.23 + Math.sin(u) * r * 0.31; g.fillStyle = rgba('#ffe9b0', 0.75 * a); g.beginPath(); g.arc(bx, by, 4.5 * s, 0, TAU); g.fill(); }
                if (k >= 1) { const ringK = ((p - 0.45) / 0.55 * 2.4) % 1; g.strokeStyle = rgba('#ffd98a', (1 - ringK) * 0.6 * a); g.lineWidth = 5 * s; g.beginPath(); g.ellipse(x, y, r * (1 + ringK * 0.6), r * (1 + ringK * 0.6) * 0.34, 0, 0, TAU); g.stroke(); }
                break;
            }
            case 'red_cloud': {
                /* Mây đỏ nở: lõi trắng nóng, cụm mây lăn ra bốn phía rồi loang lên trời */
                const r = (o.r || 420) * s, grow = ease('out', Math.min(1, p / 0.5));
                const wash = g.createRadialGradient(at[0], at[1], 0, at[0], at[1], r * 1.5 * grow + 1); wash.addColorStop(0, rgba('#ffb49a', 0.75 * a)); wash.addColorStop(0.45, rgba('#e0402c', 0.42 * a)); wash.addColorStop(1, 'rgba(120,10,10,0)');
                g.fillStyle = wash; g.fillRect(0, 0, W, H);
                for (let i = 0; i < 64; i++) {
                    const ang = R() * TAU, far = Math.sqrt(R()), z = (0.35 + R() * 0.65), px = at[0] + Math.cos(ang) * r * far * grow, py = at[1] + Math.sin(ang) * r * 0.62 * far * grow - p * 90 * s * z, rr = (26 + R() * 56) * s * (0.4 + grow * 0.8), hue = R();
                    glow(g, px, py, rr * 1.5, hue < 0.4 ? '#c8281e' : hue < 0.75 ? '#e8583a' : '#ff9a74', 0.62 * a * (1 - far * 0.4));
                    glow(g, px - rr * 0.3, py - rr * 0.35, rr * 0.8, '#ffd8c0', 0.34 * a);
                }
                if (p < 0.34) { const q = p / 0.34; g.globalCompositeOperation = 'lighter'; glow(g, at[0], at[1], r * (0.3 + q * 0.7), '#ffe8d8', 0.9 * (1 - q)); g.strokeStyle = rgba('#fff0e0', 1 - q); g.lineWidth = 9 * s * (1 - q) + 1; g.beginPath(); g.ellipse(at[0], at[1], r * 1.5 * q, r * 0.8 * q, 0, 0, TAU); g.stroke(); }
                break;
            }
            case 'cloud_sea': {
                for (let i = 0; i < 18; i++) {
                    const x = ((W * R() + t * 20 * (0.5 + R())) % (W + 300)) - 150, y = H * (0.7 + R() * 0.25);
                    g.fillStyle = rgba('#f4efe2', 0.35 * a);
                    g.beginPath(); g.ellipse(x, y, (120 + R() * 140) * s, (24 + R() * 20) * s, 0, 0, TAU); g.fill();
                }
                break;
            }
            case 'giant_palm': {
                const k = ease('in', Math.min(1, p / 0.6));
                const y = lerp(-H * 0.4, at[1], k), r = (o.r || 220) * s;
                g.globalCompositeOperation = 'lighter';
                glow(g, at[0], y, r * 1.4, col, 0.35 * a);
                g.fillStyle = rgba(col, 0.4 * a);
                g.beginPath(); g.ellipse(at[0], y, r * 0.6, r * 0.65, 0, 0, TAU); g.fill();
                for (let i = 0; i < 5; i++) {
                    const ang = -Math.PI / 2 + (i - 2) * 0.3;
                    g.strokeStyle = rgba(col, 0.5 * a); g.lineWidth = r * 0.2; g.lineCap = 'round';
                    g.beginPath(); g.moveTo(at[0] + Math.cos(ang) * r * 0.4, y + Math.sin(ang) * r * 0.4); g.lineTo(at[0] + Math.cos(ang) * r * 1.05, y + Math.sin(ang) * r * 1.05); g.stroke();
                }
                break;
            }
        }
        g.restore();
    }

    /* ---------- chữ: thoại, bong bóng, tiêu đề ---------- */
    function wrap(g, text, maxW) {
        const words = text.split(/\s+/);
        const lines = [];
        let line = '';
        words.forEach(w => {
            const test = line ? line + ' ' + w : w;
            if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; }
            else line = test;
        });
        if (line) lines.push(line);
        return lines;
    }

    function speakerName(S, who) {
        if (!who) return '';
        const A = S.plan.actors[who];
        if (A) return actorName(A);
        if (who === 'me') return (typeof state !== 'undefined' && state && state.name) || 'Ngươi';
        return typeof NPCS !== 'undefined' && NPCS[who] ? NPCS[who].name : who;
    }

    /* Phụ đề là thẻ HTML: chữ nét, tự xuống dòng, có chân dung người nói; điện thoại nâng lên khỏi chỗ ngón cái */
    function portrait(run, line) {
        const A = line.who ? run.plan.actors[line.who] : null, canh = A ? actorAt(A, line.t0).canh : undefined, npc = A?.d.npc || (typeof NPCS !== 'undefined' && NPCS[line.who] ? line.who : null);
        try {
            if (A?.d.player && A.d.look) return UiFigure.html(A.d.look, { bust: true });
            if (A?.d.self) return asSelf(() => speakerOf('me').svg);
            if (A?.d.player || line.who === 'me') { const role = typeof mythicActiveRole === 'function' ? mythicActiveRole() : null; return role ? UiFigure.html(mythicRoleLook(role) || playerLook(), { bust: true }) : speakerOf('me').svg; }
            if (A?.d.look) return UiFigure.html(withRing(A.d.look, canh), { bust: true });
            if (npc && canh !== undefined && NPCS[npc].look) return UiFigure.html(withRing(NPCS[npc].look, canh), { bust: true });
            if (npc) return npcFigureHTML(NPCS[npc]);
        } catch (err) { console.warn(err); }
        return '';
    }

    function drawSubtitle(run, line, t) {
        const el = run.sub;
        if (!line) { if (run.line) { run.line = null; el.classList.remove('on'); } return; }
        const text = textOf(line.text);
        if (run.line !== line) {
            run.line = line;
            run.shown = -1;
            const face = line.who ? portrait(run, line) : '', name = speakerName(run.S, line.who), key = run.plan.actors[line.who]?.d.npc || line.who, title = run.plan.actors[line.who]?.d.danh != null ? textOf(run.plan.actors[line.who].d.danh) : line.who && line.who !== 'me' && !run.plan.actors[line.who]?.d.name && typeof NPCS !== 'undefined' ? NPCS[key]?.title || '' : '';
            el.className = `cine-sub on ${line.who ? '' : 'narr'} ${face ? 'face' : ''}`;
            el.innerHTML = `${face ? `<div class="cine-face">${face}</div>` : ''}<div class="cine-text">${name ? `<b></b><i></i>` : ''}<p><span></span><s></s></p></div>`;
            if (name) { el.querySelector('b').textContent = name; el.querySelector('i').textContent = title; }
        }
        const n = Math.min(text.length, Math.floor((t - line.t0) * CUTSCENE_TYPE_CPS) + 1);
        if (n === run.shown) return;
        run.shown = n;
        /* Phần chưa hiện vẫn chiếm chỗ (thẻ s ẩn) nên khung không nhảy khi chữ chạy */
        el.querySelector('span').textContent = text.slice(0, n);
        el.querySelector('s').textContent = text.slice(n);
    }

    function drawBubble(g, S, line, t) {
        const A = S.where[line.who];
        if (!A) return;
        const a = clamp(Math.min((t - line.t0) / 0.2, (line.t1 - t) / 0.25), 0, 1);
        const fs = clamp(Math.round(S.H * 0.022), 15, 19);
        g.save();
        g.globalAlpha = a;
        g.font = `${fs}px ${CUTSCENE_FONT}`;
        if (!line.bubble) {
            const x = A.x, y = A.top - 14;
            for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(232,220,196,${0.4 + 0.5 * ((Math.floor(t * 3) + i) % 3 === 0 ? 1 : 0)})`; g.beginPath(); g.arc(x - 9 + i * 9, y, 2.6, 0, TAU); g.fill(); }
            g.restore();
            return;
        }
        const lines = wrap(g, textOf(line.text), 240);
        const w = Math.max(...lines.map(l => g.measureText(l).width)) + 24, h = lines.length * fs * 1.35 + 16;
        const x = clamp(A.x - w / 2, 8, S.W - w - 8), y = Math.max(S.H * CUTSCENE_BAR + 6, A.top - h - 18);
        g.fillStyle = 'rgba(244,236,216,.95)';
        g.strokeStyle = 'rgba(26,23,20,.85)'; g.lineWidth = 1.2;
        g.beginPath();
        const r = 10;
        g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        g.lineTo(A.x + 8, y + h); g.lineTo(A.x, y + h + 10); g.lineTo(A.x - 4, y + h);
        g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
        g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#1a1714'; g.textAlign = 'left'; g.textBaseline = 'top';
        lines.forEach((l, i) => g.fillText(l, x + 12, y + 8 + i * fs * 1.35));
        g.restore();
    }

    /* Vừa lên bậc giữa cảnh: tên bậc mới bay lên khỏi đầu người đó */
    function drawRank(g, S, id, c, t) {
        const A = S.where[id], k = (t - c.t0) / 2.6;
        if (!A || !c.canh || k < 0 || k >= 1) return;
        const fs = clamp(Math.round(S.H * 0.03), 15, 24), text = textOf(typeof REALMS !== 'undefined' ? REALMS[c.canh[0]] : ''), y = A.top - 8 - 26 * ease('out', k);
        g.save();
        g.globalAlpha = clamp(Math.min(k / 0.12, (1 - k) / 0.3), 0, 1);
        g.font = `700 ${fs}px ${CUTSCENE_HEAD_FONT}`;
        g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
        g.lineWidth = 4; g.strokeStyle = 'rgba(20,10,30,.85)'; g.strokeText(text, A.x, y);
        g.fillStyle = '#ffe9a8'; g.fillText(text, A.x, y);
        g.restore();
    }

    function drawTitle(g, S, tt, t) {
        const k = (t - tt.t0) / Math.max(0.01, tt.t1 - tt.t0);
        const a = clamp(Math.min(k / 0.2, (1 - k) / 0.25), 0, 1);
        let fs = clamp(Math.round(S.H * 0.075), 28, 72);
        g.save();
        g.font = `700 ${fs}px ${CUTSCENE_HEAD_FONT}`;
        fs = Math.min(fs, Math.floor(fs * S.W * 0.88 / Math.max(1, g.measureText(textOf(tt.text)).width)));
        g.globalAlpha = a;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(10,9,8,.35)';
        g.fillRect(0, S.H * 0.38, S.W, S.H * 0.24);
        g.font = `700 ${fs}px ${CUTSCENE_HEAD_FONT}`;
        g.fillStyle = '#fbe6a6';
        g.shadowColor = 'rgba(201,163,90,.7)'; g.shadowBlur = 18;
        g.fillText(textOf(tt.text), S.W / 2, S.H * 0.47);
        g.shadowBlur = 0;
        const w = Math.min(S.W * 0.4, g.measureText(textOf(tt.text)).width * 1.1) * ease('out', Math.min(1, k / 0.4));
        g.strokeStyle = 'rgba(168,50,42,.9)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(S.W / 2 - w / 2, S.H * 0.47 + fs * 0.62); g.quadraticCurveTo(S.W / 2, S.H * 0.47 + fs * 0.7, S.W / 2 + w / 2, S.H * 0.47 + fs * 0.6); g.stroke();
        if (tt.sub) {
            g.font = `500 ${Math.max(14, Math.round(fs * 0.36))}px ${CUTSCENE_FONT}`;
            g.fillStyle = '#c9a35a';
            g.fillText(textOf(tt.sub), S.W / 2, S.H * 0.47 + fs * 1.05);
        }
        g.restore();
    }

    function drawChrome(g, S) {
        const bar = S.H * CUTSCENE_BAR * S.open;
        g.fillStyle = '#050403';
        g.fillRect(0, 0, S.W, bar);
        g.fillRect(0, S.H - bar, S.W, bar);
    }

    /* ---------- khung hình ---------- */
    function render(run, t) {
        const g = run.g, c = run.canvas;
        const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
        const W = Math.max(320, c.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280));
        const H = Math.max(200, c.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 720));
        if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        const plan = run.plan;
        const cam = camAt(plan, t);
        const S = { W, H, cam, s: Math.min(W / CUTSCENE_STAGE_W, H / CUTSCENE_STAGE_H) * cam.zoom, shake: shakeAt(plan, t), plan, where: {}, states: {}, now: nowMs(), map: run.map, open: ease('out', Math.min(1, t / 0.5, (plan.dur - t) / 0.4)) };
        run.S = S;
        drawStage(g, S, plan, t);
        const list = plan.order.map(id => ({ id, A: plan.actors[id], st: actorAt(plan.actors[id], t) }));
        list.forEach(x => { S.states[x.id] = x.st; });
        /* Trên bản đồ thật thì cánh đồng tự vẽ người diễn chung lớp với cây, nhà; ở đây chỉ còn vẽ hiệu ứng lên trên */
        if (run.map) SanKhau.paint(run, S, list, t);
        plan.phen.forEach(e => { if (t >= e.t0 && (t < e.t1 || e.o.hold) && (run.map || !e.o.front)) drawPhen(g, S, e, t); });
        if (!run.map) list.sort((a, b) => (a.A.d.z || 0) - (b.A.d.z || 0) || a.st.y - b.st.y).forEach(x => {
            const w = drawActor(g, S, x.A, x.st, t);
            if (w) S.where[x.id] = w;
        });
        plan.fx.forEach(e => { if (t >= e.t0 && t < e.t1) drawFx(g, S, e, t); });
        plan.phen.forEach(e => { if (t >= e.t0 && (t < e.t1 || e.o.hold) && e.o.front && !run.map) drawPhen(g, S, e, t); });
        const tint = tintAt(plan, t);
        if (tint.a > 0.005) { g.fillStyle = rgba(tint.color, tint.a); g.fillRect(0, 0, W, H); }
        plan.flashes.forEach(f => { if (t >= f.t0 && t < f.t1) { g.fillStyle = rgba(f.color, 0.85 * (1 - (t - f.t0) / (f.t1 - f.t0))); g.fillRect(0, 0, W, H); } });
        plan.lines.forEach(l => { if (t >= l.t0 && t < l.t1 && l.who && (l.bubble || !run.map)) drawBubble(g, S, l, t); });
        plan.order.forEach(id => plan.actors[id].canhs.forEach(c => drawRank(g, S, id, c, t)));
        plan.titles.forEach(tt => { if (t >= tt.t0 && t < tt.t1) drawTitle(g, S, tt, t); });
        const fade = fadeAt(plan, t);
        const fadeColor = plan.fades.filter(f => f.t0 <= t).map(f => f.color).pop() || '#000000';
        if (fade > 0.003) { g.fillStyle = rgba(fadeColor, fade); g.fillRect(0, 0, W, H); }
        drawChrome(g, S);
        const live = plan.lines.filter(l => t >= l.t0 && t < l.t1 + 0.32 && !l.bubble);
        drawSubtitle(run, live[live.length - 1] || null, t);
    }

    /* ---------- vòng đời ---------- */
    function nowMs() {
        return typeof performance !== 'undefined' ? performance.now() : Date.now();
    }

    /* Đồng hồ cảnh: đứng yên lúc phông chưa dựng xong hay thẻ bị ẩn; sang câu thì tua nhanh chứ không nhảy, người diễn vẫn đi tới nơi */
    function clock(run) {
        const now = nowMs(), dt = Math.min(0.1, (now - run.at) / 1000);
        run.at = now;
        if (!run.ready || (typeof document !== 'undefined' && document.hidden)) return run.t;
        if (run.rush != null) { run.t = Math.min(run.rush, run.t + Math.max(dt * CUTSCENE_RUSH, (run.rush - run.t) * 0.3)); if (run.rush - run.t < 0.02) { run.t = run.rush; run.rush = null; } }
        else run.t += dt;
        return run.t;
    }

    function blocked() {
        if (typeof document === 'undefined') return false;
        if (typeof ActionArena !== 'undefined' && ActionArena.running) return true;
        /* Bảng chọn chiến lợi phẩm sau trận trùm: chọn xong rồi cảnh mới chạy, không để bảng che cảnh */
        if (document.querySelector('.lb-reward-card')?.offsetParent) return true;
        const dl = document.getElementById('dialogueLayer');
        return !!(dl && dl.classList.contains('open'));
    }

    function mount(map) {
        const layer = document.createElement('div');
        layer.className = `cutscene-layer ${map ? 'map' : ''}`;
        layer.style.cssText = `position:fixed;inset:0;z-index:${CUTSCENE_Z};cursor:pointer;user-select:none;touch-action:none;${map ? '' : 'background:#050403;'}`;
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'width:100%;height:100%;display:block;';
        const sub = document.createElement('div');
        sub.className = 'cine-sub';
        const tools = document.createElement('div');
        tools.className = 'cine-tools';
        tools.innerHTML = '<span class="cine-title"></span><button type="button" class="ui-btn">Bỏ qua</button>';
        const tip = document.createElement('div');
        tip.className = 'cine-tip';
        tip.textContent = document.body.classList.contains('touch') ? 'Chạm để sang câu' : 'Bấm hoặc phím cách để sang câu, Esc bỏ qua';
        layer.append(canvas, sub, tools, tip);
        document.body.appendChild(layer);
        document.body.classList.add('cine');
        tools.querySelector('button').addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); skip(); });
        return { layer, canvas, sub, tools, g: canvas.getContext('2d') };
    }

    function hookField() {
        if (typeof ActionField === 'undefined' || ActionField.__cutscenePause) return;
        const orig = ActionField.isPaused;
        ActionField.isPaused = function () { return !!cur || orig.call(this); };
        ActionField.__cutscenePause = true;
    }

    function onKey(ev) {
        if (!cur) return;
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); skip(); return; }
        if (ev.code === 'Space' || ev.key === 'Enter') { ev.preventDefault(); ev.stopImmediatePropagation(); next(); return; }
        ev.stopImmediatePropagation();
    }

    function onClick(ev) {
        if (!cur) return;
        ev.preventDefault();
        ev.stopPropagation();
        next();
    }

    /* Câu đang chạy chữ thì hiện hết câu trước, bấm nữa mới sang câu sau */
    function next() {
        if (!cur || !cur.ready) return;
        const run = cur, t = run.t, line = run.line;
        if (line && run.shown < textOf(line.text).length) { line.t0 = Math.min(line.t0, t - textOf(line.text).length / CUTSCENE_TYPE_CPS - 0.05); return; }
        const mark = run.plan.marks.find(m => m > Math.max(t, run.rush || 0) + 0.05);
        run.rush = mark == null ? run.plan.dur : mark;
    }

    function skip() {
        if (cur) finish(true);
    }

    function frame() {
        if (!cur) return;
        const run = cur;
        if (!run.ready) {
            /* Phông mượn của nơi khác: vẽ thử dưới màn đen tới khi đất, nhà và người đều có hình */
            if (nowMs() - run.born > CUTSCENE_READY_MS || (SanKhau.settled(run) && nowMs() - run.born > 120)) { run.ready = true; run.at = nowMs(); }
        }
        const t = clock(run);
        if (t >= run.plan.dur) { finish(false); return; }
        try { render(run, t); }
        catch (err) { console.warn('cutscene', err); finish(true); return; }
        run.raf = requestAnimationFrame(frame);
    }

    function finish(skipped) {
        const run = cur;
        if (!run) return;
        cur = null;
        /* Bỏ qua một phần là bỏ cả cảnh nhiều phông; phần cuối vẫn báo xong đúng một lần */
        if (skipped && run.group) { const rest = queue.filter(q => q.group === run.group); rest.forEach(q => { queue.splice(queue.indexOf(q), 1); if (q.onEnd) run.onEnd = q.onEnd; }); }
        if (run.raf) cancelAnimationFrame(run.raf);
        if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey, true);
        const next = queue[0], chain = run.map && next && (next.make || lookup(next.id)?.stage === 'map');
        try { if (run.map) SanKhau.close(run); } catch (err) { console.warn(err); }
        try { run.layer.remove(); } catch (err) { }
        if (!chain) document.body.classList.remove('cine');
        try { if (typeof run.onEnd === 'function') run.onEnd(!!skipped); } catch (err) { console.warn('cutscene end', err); }
        pump();
    }

    function start(item) {
        const end = skipped => { document.body?.classList.remove('cine'); try { if (typeof item.onEnd === 'function') item.onEnd(skipped); } catch (err) { console.warn(err); } setTimeout(pump, 0); };
        let script = null;
        try { script = item.make ? item.make() : lookup(item.id); } catch (err) { console.warn('cutscene make', err); }
        if (!script) { if (item.box) item.box(); end(true); return; }
        if (script.phan) {
            const list = partsOf(script), group = {};
            queue.unshift(...list.map((s, i) => ({ make: () => s, box: item.box && (() => { if (!group.told) { group.told = true; item.box(); } }), group, key: item.key, queued: nowMs(), onEnd: i === list.length - 1 ? item.onEnd : null })));
            setTimeout(pump, 0);
            return;
        }
        const map = script.stage === 'map';
        hookField();
        let stand = null;
        const plan = compile(script);
        if (map) {
            try { stand = SanKhau.open(script, plan); } catch (err) { console.warn('sankhau', err); }
            if (!stand) { if (item.box) item.box(); else if (typeof playDialogue === 'function') { const say = lines(script); if (say.length) playDialogue(say); } end(true); return; }
        }
        /* Chân dung vẽ riêng của người sắp nói: gọi tải trước cho khỏi trống khung ở câu đầu */
        if (typeof ActionPainter !== 'undefined') plan.order.forEach(id => { const d = plan.actors[id].d, look = !d.prop && !d.creature && !d.foe && actorLook(plan.actors[id]); if (look?.sprite) ActionPainter.frame(look, { state: d.state === 'meditate' ? 'meditate' : 'idle' }); });
        plan.order.forEach(id => { const face = actorLook(plan.actors[id])?.portrait; if (face && plan.lines.some(l => l.who === id)) new Image().src = `assets/chars/bust/${face}.webp?v=${document.body.dataset.gameVersion || ''}`; });
        const ui = mount(map);
        ui.tools.querySelector('.cine-title').textContent = textOf(script.title || '');
        cur = { ...ui, script, plan, group: item.group, key: item.key, map: stand, at: nowMs(), born: nowMs(), t: 0, rush: null, ready: !map, onEnd: item.onEnd, raf: 0, line: null, shown: -1 };
        ui.layer.addEventListener('pointerdown', onClick);
        window.addEventListener('keydown', onKey, true);
        cur.raf = requestAnimationFrame(frame);
    }

    function pump() {
        clearTimeout(pollTimer);
        if (cur || !queue.length) return;
        const item = queue[0];
        if (blocked() && nowMs() - item.queued < CUTSCENE_MAX_WAIT_MS) { document.body?.classList.remove('cine'); pollTimer = setTimeout(pump, CUTSCENE_POLL_MS); return; }
        queue.shift();
        /* Cửa sổ nói chuyện nằm trên lớp cảnh: còn mở thì che tối cả cảnh */
        if (typeof closeNpcTalk === 'function') closeNpcTalk();
        if (item.fn) { document.body?.classList.remove('cine'); try { item.fn(); } catch (err) { console.warn(err); } setTimeout(pump, 0); return; }
        start(item);
    }

    function push(item) {
        queue.push({ queued: nowMs(), ...item });
        if (typeof setTimeout === 'function') setTimeout(pump, 0); else pump();
        return true;
    }

    /* Chiếu một cảnh; đang có thoại hay trận khác thì chờ tới lượt. onEnd(skipped) luôn được gọi đúng một lần */
    function play(id, o = {}) {
        if (!lookup(id)) {
            try { if (typeof o.onEnd === 'function') o.onEnd(true); } catch (err) { console.warn(err); }
            return false;
        }
        return push({ id, onEnd: o.onEnd, key: o.key || (typeof id === 'string' ? id : null) });
    }

    function pending(key) {
        return queue.some(x => x.key === key) || (!!cur && cur.key === key);
    }

    /* Thoại trong cảnh, dùng để kể lại khi không có màn hình hoặc để ghi vào nhật ký */
    function lines(id) {
        const script = lookup(id);
        if (!script) return [];
        return partsOf(script).flatMap(part => { const plan = compile(part); return plan.lines.map(l => {
            const A = l.who ? plan.actors[l.who] : null;
            const who = !l.who ? 'narr' : A && A.d.player ? 'me' : A && A.d.npc ? A.d.npc : l.who === 'me' || (typeof NPCS !== 'undefined' && NPCS[l.who]) ? l.who : 'narr';
            const text = who === 'narr' && A ? `${actorName(A)}: ${l.text}` : l.text;
            return [who, text];
        }); });
    }

    function validate(script, id = '') {
        const out = [];
        const tag = id ? `cảnh ${id}` : 'cảnh';
        if (!script || typeof script !== 'object') return [`${tag}: không có kịch bản`];
        if (script.phan) return script.phan.flatMap((p, i) => validate(p, `${id}/${i}`));
        if (script.loc && typeof LOCATIONS !== 'undefined' && !LOCATIONS[script.loc]) out.push(`${tag}: nơi lạ ${script.loc}`);
        if (script.nien && !(typeof NIEN !== 'undefined' && NIEN[script.nien])) out.push(`${tag}: thời lạ ${script.nien}`);
        if (script.stage && !STAGES.includes(script.stage)) out.push(`${tag}: sân khấu lạ ${script.stage}`);
        const cast = script.cast || {};
        Object.entries(cast).forEach(([k, d]) => {
            if (d.npc && typeof NPCS !== 'undefined' && !NPCS[d.npc]) out.push(`${tag}: thiếu NPC ${d.npc}`);
            if (!d.npc && !d.look && !d.player && !d.creature && !d.foe && !d.prop) out.push(`${tag}: ${k} không có hình`);
        });
        const actorRef = r => r == null || Array.isArray(r) || !!cast[r];
        (script.beats || []).forEach((b, i) => {
            if (!Array.isArray(b) || b.length < 2) { out.push(`${tag}: nhịp ${i} hỏng`); return; }
            const [t, op] = b;
            if (!(typeof t === 'number' || (typeof t === 'string' && /^[+>]?\d*(\.\d+)?$/.test(t)))) out.push(`${tag}: nhịp ${i} thời điểm lạ`);
            if (!OPS.includes(op)) { out.push(`${tag}: lệnh lạ ${op}`); return; }
            if (['move', 'fly', 'pose', 'face', 'show', 'hide', 'scale', 'bubble', 'act', 'strike', 'canh'].includes(op) && !cast[b[2]]) out.push(`${tag}: ${op} người diễn lạ ${b[2]}`);
            if (op === 'act' && !(b[3] in ACTS)) out.push(`${tag}: cử chỉ lạ ${b[3]}`);
            if (op === 'strike' && !cast[b[3]]) out.push(`${tag}: strike đánh người lạ ${b[3]}`);
            if (op === 'wfx' && (typeof b[2] !== 'string' || !actorRef(b[3]?.at))) out.push(`${tag}: wfx ${b[2]} hỏng`);
            if (op === 'say' && !cast[b[2]] && b[2] !== 'me' && !(typeof NPCS !== 'undefined' && NPCS[b[2]])) out.push(`${tag}: say người diễn lạ ${b[2]}`);
            if ((op === 'say' || op === 'bubble') && typeof b[3] !== 'string') out.push(`${tag}: thoại trống ở nhịp ${i}`);
            if (op === 'narr' && typeof b[2] !== 'string') out.push(`${tag}: lời kể trống ở nhịp ${i}`);
            if (op === 'fx') {
                if (!FX.includes(b[2])) out.push(`${tag}: fx lạ ${b[2]}`);
                const o = b[3] || {};
                if (!actorRef(o.from) || !actorRef(o.to) || !actorRef(o.at)) out.push(`${tag}: fx ${b[2]} chỉ tới người diễn lạ`);
                if (b[2] === 'clones' && !cast[o.of]) out.push(`${tag}: clones thiếu of`);
            }
            if (op === 'phen') {
                if (!PHEN.includes(b[2])) out.push(`${tag}: hiện tượng lạ ${b[2]}`);
                const o = b[3] || {};
                if (!actorRef(o.at)) out.push(`${tag}: phen ${b[2]} chỉ tới người diễn lạ`);
                (o.targets || []).forEach(x => { if (!actorRef(x)) out.push(`${tag}: purple_qi tới người diễn lạ ${x}`); });
            }
        });
        return out;
    }

    /* Mọi chữ trong cảnh, để soát tên cảnh giới */
    function texts(script) {
        if (script.phan) return [script.title || '', ...script.phan.flatMap(texts)].filter(x => typeof x === 'string');
        const out = [script.title || ''];
        Object.values(script.cast || {}).forEach(d => { if (d.name) out.push(d.name); });
        (script.beats || []).forEach(b => {
            if (b[1] === 'say' || b[1] === 'bubble') out.push(b[3]);
            if (b[1] === 'narr') out.push(b[2]);
            if (b[1] === 'title') out.push(b[2], b[3] || '');
            if (b[1] === 'phen' && b[3]) out.push(...(b[3].names || []), b[3].title || '');
        });
        return out.filter(x => typeof x === 'string');
    }

    function duration(id) {
        const script = lookup(id);
        return partsOf(script).reduce((n, p) => n + compile(p).dur, 0);
    }

    return {
        OPS, FX, PHEN, STAGES, ACTS: Object.keys(ACTS), push, autoDur,
        get busy() { return !!cur || queue.length > 0; }, get run() { return cur; },
        register(id, script) { registry[id] = script; },
        has: id => !!lookup(id),
        get: lookup,
        play, skip, next, pending, lines, validate, texts, duration, compile, asSelf, withRing,
        get playing() { return !!cur; },
        get current() { return cur ? cur.script : null; }
    };
})();

if (typeof window !== 'undefined') Object.assign(window, { ActionCutscene });
