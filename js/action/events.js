/* ===========================================================
   SỰ KIỆN TRÊN BẢN ĐỒ — chạy ngay trong ActionField, dùng chung ngân sách thực thể.
   Thủ thành, chiếm cứ điểm, công thành, hộ tống, trụ vững, góc khuất, tà tu, giải cứu, khám phá, giải đố.
   Thêm phần sống của bản đồ: tinh anh có danh, bá chủ theo giờ, toán tà tu, lính gác và thương nhân.
=========================================================== */
const FE_CAP = 60;
const FE_OWN_FOES = 34;
const FE_TOWER = { range: 560, every: 2300, windup: 700, power: 1.0 };
const FE_SPECIAL_MS = [7000, 9500];
const FE_CAPTURE = { r: 130, fill: 22, contested: 3, captainBoost: 2.5, decay: 60, guards: 4, guardEvery: 7000, near: 800 };
const FE_ESCORT = { ambush: 260, arrive: 170, near: 92, far: 130, hide: 170, crumb: 200, lose: 640, stall: 1.6, regen: 0.03 };
const FE_LEAD_LINES = ['Ta đi theo ngươi!', 'Ngươi dẫn đường, ta theo sát.', 'Đừng đi nhanh quá nhé!'];
const FE_HIDDEN = { see: 260, clueR: 420 };
const FE_LANDMARK = { see: 520, touch: 110 };
const FE_TOUCH = 90;
/* Cửa địch ra trận: cách chỗ cần giữ từng này bước chân, tính theo đường đi thật. watch: địch đứng ì hay lạc quá lâu thì đưa lại gần.
   stagger: ba cửa ra quân lệch nhịp nhau; tough: địch tới nhanh hơn xưa nên chỗ cần giữ dày máu hơn */
const FE_GATE = { min: 850, max: 1350, near: 420, watch: 1000, still: 5000, late: 26000, back: 520, stagger: 3500, tough: 1.6 };
const FE_PRINT_GAP = 44, FE_PRINT_TOUCH = 130;
const FE_SPAWN_MS = 1100;
const FE_SWEEP_STEPS = 60;
const FE_ALLY_GONE_MS = 1500;
const FE_ROAM = { speed: 42, notice: 300, leave: 1500 };
const FE_AMBIENT = { eliteMs: [150000, 240000], bossMs: [420000, 600000], evilMs: [240000, 360000], eliteMax: 2, room: 15 };
const FE_BARK_MS = 3200;
const FE_ALLY_STAT = { soldier: { atk: 0.3, hp: 0.55, def: 0.7 }, officer: { atk: 0.45, hp: 1.1, def: 0.85 }, escort: { atk: 0.25, hp: 2.5, def: 1 } };

const FE_SURNAMES = ['Hắc', 'Huyết', 'Lệ', 'Mạc', 'Cừu', 'Diêm', 'Sát', 'Tư Đồ', 'Âu Dương', 'Công Tôn', 'Liễu', 'Tần', 'Đồ', 'Yến'];
const FE_GIVEN = ['Cuồng', 'Liệt', 'Vô Tâm', 'Thiên Sát', 'Tàn Nguyệt', 'Độc Long', 'Bá', 'Kiêu', 'Ảnh', 'Lãnh Phong', 'Huyết Đao', 'Tà Nhãn', 'Cửu U', 'Phệ Hồn'];
const FE_BEAST = ['Huyết Nha', 'Thiết Trảo', 'Cuồng Phong', 'Hắc Giáp', 'Ngân Bối', 'Độc Nhãn', 'Lôi Hống', 'Cốt Dực'];
const FE_FRIENDS = ['Trần Võ', 'Lâm Phong', 'Mộ Dung Tuyết', 'Tần Sơn', 'Diệp Thanh', 'Cố Hàn', 'Bạch Kỳ', 'Hứa Đông', 'Thẩm Dao', 'Lục Minh'];
const FE_EVIL_SECTS = ['Huyết Ảnh', 'Thi Âm', 'Hắc Liên', 'Phệ Cốt', 'Quỷ Diện', 'Vô Nhân'];
const FE_RUNE_SYMBOLS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Phong', 'Lôi'];
const FE_DIRS = ['Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc', 'Bắc', 'Đông Bắc'];

const FE_ROLES = {
    gate: { tier: 'Boss', title: 'Thủ Môn Tướng', patterns: ['charge', 'combo'], special: 'quake' },
    tower: { tier: 'Boss', title: 'Tháp Lâu Tướng', patterns: ['barrage', 'nova'], special: 'arrows' },
    point: { tier: 'Boss', title: 'Tướng Thủ', patterns: ['combo', 'nova'], special: 'warcry', scale: 0.85 },
    commander: { tier: 'Boss', title: 'Thống Soái', patterns: ['combo', 'nova', 'barrage', 'charge'], special: 'summon', scale: 1.3 },
    vanguard: { tier: 'Boss', title: 'Tiên Phong', patterns: ['charge', 'barrage'], special: 'warcry', scale: 0.8 },
    mini: { tier: 'Thống lĩnh', title: 'Hiệu Úy', special: 'quake' },
    captor: { tier: 'Boss', title: 'Đầu Lĩnh', patterns: ['combo', 'charge'], special: 'summon', scale: 0.9 },
    evil: { tier: 'Thống lĩnh', title: 'Tà Chủ', special: 'arrows' },
    guardian: { tier: 'Boss', title: 'Thủ Hộ', patterns: ['nova', 'combo', 'barrage'], special: 'quake' },
    fieldBoss: { tier: 'Boss', title: 'Bá Chủ', patterns: ['combo', 'nova', 'barrage', 'charge'], special: 'summon', scale: 1.2 },
    ambient: { tier: 'Thống lĩnh', title: 'Hung Danh', special: 'warcry' }
};

const FE_BARKS = {
    guard: ['Đường này yên, cứ đi.', 'Đêm qua có kẻ lạ lảng vảng ngoài cổng.', 'Ta gác ở đây ba năm rồi, chưa từng được ngồi.'],
    merchant: ['Hàng mới về, đạo hữu xem thử?', 'Giá này là giá bạn bè đấy.', 'Đường xa, mua ít đan dược phòng thân đi.'],
    soldier: ['Tuần tra xong vòng này là được đổi ca.', 'Nghe nói phía bắc lại có quái lớn.', 'Đứng thẳng lên, đội trưởng đang nhìn.'],
    disciple: ['Sư huynh dặn không cho người lạ vào.', 'Hôm nay sư phụ giảng kiếm, ta lại phải gác cổng.'],
    scout: ['Dấu chân to thế này thì đừng đi sâu.', 'Lửa trại nhỏ thôi, kẻo chúng thấy.']
};

let feSeq = 0;

function feClamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function feHash(text) {
    let h = 7;
    for (const ch of String(text || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
}

function feRand(seed) {
    let v = (seed % 2147483646) + 1;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

function fePick(rand, list) { return list[Math.floor(rand() * list.length) % list.length]; }

function feBetween(rand, range) { return range[0] + rand() * (range[1] - range[0]); }

function feNote(text) { if (typeof log === 'function') log(text); }

/* ---------- khung bản đồ và chỗ đặt ---------- */
const feKeyE = () => touchUI() ? '' : '[E] ';
function feFrame(F) {
    const P = scenePlaza();
    const top = 240;
    const bottom = Math.max(top + 600, P.cy - P.ry - 140);
    return { W: F.W, H: F.H, P, top, bottom, cy: (top + bottom) / 2, band: bottom - top, stage: { x: P.cx, y: P.cy - P.ry - 50 } };
}

function fePlace(F, x, y, r = 30) {
    x = feClamp(x, 120, F.W - 120);
    y = feClamp(y, 120, F.H - 120);
    const cells = OpenWorld.openCells(), open = (X, Y) => !F.blocked(X, Y, r) && (cells.n < 50 || cells.at(X, Y));
    if (open(x, y)) return { x, y };
    for (let i = 1; i <= 30; i++) {
        const a = i * 2.4, d = 60 * Math.sqrt(i);
        const px = feClamp(x + Math.cos(a) * d, 120, F.W - 120), py = feClamp(y + Math.sin(a) * d, 120, F.H - 120);
        if (open(px, py)) return { x: px, y: py };
    }
    return cells.near(x, y, (X, Y) => !F.blocked(X, Y, r)) || cells.near(x, y) || { x, y };
}

/* Chỗ dựng một tháp: cách các tháp đã dựng, trước chân tháp có chỗ đứng đánh. Hang chật thì chịu gần nhau hơn */
function fePlaceTower(F, x, y, r, taken) {
    const cells = OpenWorld.openCells(), open = (X, Y, q) => X > 120 && Y > 120 && X < F.W - 120 && Y < F.H - 120 && !F.blocked(X, Y, q) && (cells.n < 50 || cells.at(X, Y));
    for (const gap of [320, 200]) for (let i = 0; i <= 220; i++) {
        const a = i * 2.4, d = 60 * Math.sqrt(i), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        if (open(px, py, r) && open(px, py + 110, 18) && taken.every(t => Math.hypot(t.x - px, t.y - py) >= gap)) return { x: px, y: py };
    }
    return fePlace(F, x, y, r);
}

/* Các ô đi bộ được quanh một chỗ, kèm số bước chân để tới (loang theo lối đi, không xuyên vách) */
function feReach(F, at, max, r = 22) {
    const G = 40, C = Math.ceil(F.W / G), R = Math.ceil(F.H / G), dist = new Map(), out = [], buckets = [[]];
    const free = (i, j) => i > 1 && j > 1 && i < C - 2 && j < R - 2 && !F.blocked((i + 0.5) * G, (j + 0.5) * G, r);
    const add = (i, j, d) => { const k = j * C + i; if (d > max || d >= (dist.get(k) ?? Infinity) || !free(i, j)) return; dist.set(k, d); (buckets[Math.floor(d / G)] ||= []).push([k, d]); };
    const si = Math.floor(at.x / G), sj = Math.floor(at.y / G);
    for (let q = 0; q < 6 && !dist.size; q++) for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) add(si + i, sj + j, 0);
    for (let b = 0; b < buckets.length; b++) for (const [k, d] of buckets[b] || []) {
        if (dist.get(k) !== d) continue;
        const i = k % C, j = Math.floor(k / C);
        out.push({ x: (i + 0.5) * G, y: (j + 0.5) * G, d });
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) add(i + a, j + c, d + G);
        for (const [a, c] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (free(i + a, j) && free(i, j + c)) add(i + a, j + c, d + G * 1.414);
    }
    return out;
}

/* n cửa địch ra, dàn xa nhau, đều đi bộ tới được chỗ cần giữ. Hang chật thì lấy những ô xa nhất tới được */
function feGates(F, at, n) {
    /* Lối đủ rộng cho cả tướng to xác; hang quá chật mới chịu lối hẹp */
    let all = feReach(F, at, FE_GATE.max, 40);
    if (all.length < 60) all = feReach(F, at, FE_GATE.max);
    const far = all.reduce((m, q) => Math.max(m, q.d), 0), low = Math.min(FE_GATE.min, far * 0.65);
    const list = all.filter(q => q.d >= low), out = [];
    while (list.length && out.length < n) {
        let best = null, bs = -Infinity;
        for (const q of list) {
            const s = out.length ? Math.min(...out.map(o => Math.hypot(o.x - q.x, o.y - q.y))) : -Math.abs(q.x - at.x) - q.y;
            if (s > bs) { bs = s; best = q; }
        }
        out.push(fePlace(F, best.x, best.y, 30));
    }
    while (out.length < n) out.push(out[0] || fePlace(F, at.x, at.y - 300, 30));
    return out;
}

/* Địch nhắm mục tiêu mà đứng ì một chỗ, hoặc đi mãi không tới: đưa lại gần để trận không bao giờ treo */
function feWatch(F, E) {
    if (F.now < (E.watchAt || 0)) return;
    E.watchAt = F.now + FE_GATE.watch;
    if (!['defend', 'survive', 'escort', 'rescue'].includes(E.kind)) return;
    let cells = null;
    for (const f of E.foes) {
        if (f.state === 'dead' || f.structure || f.home || f.roam) continue;
        const goal = f.objective && f.objective.state !== 'dead' ? f.objective : F.player;
        const near = [goal, F.player, ...feAlive(E.allies)].some(t => Math.hypot(t.x - f.x, t.y - f.y) < FE_GATE.near);
        const w = f.feWay;
        if (!w || near || goal !== w.goal) { f.feWay = { goal, x: f.x, y: f.y, at: F.now, from: F.now }; continue; }
        if (Math.hypot(f.x - w.x, f.y - w.y) > 70) { w.x = f.x; w.y = f.y; w.at = F.now; }
        if (F.now - w.at < FE_GATE.still && F.now - w.from < FE_GATE.late) continue;
        cells ||= new Map();
        if (!cells.has(goal)) cells.set(goal, feReach(F, goal, FE_GATE.back).filter(q => q.d > FE_GATE.back * 0.6));
        const list = cells.get(goal), q = list[Math.floor(Math.random() * list.length)];
        f.feWay = null;
        if (!q) continue;
        const to = fePlace(F, q.x, q.y, f.r);
        Object.assign(f, { x: to.x, y: to.y, px: to.x, py: to.y, nav: null, dash: null, vx: 0, vy: 0 });
        feMark(F, to.x, to.y, 60, 0.4);
    }
}

function feSpread(F, rand, n, minGap, test) {
    const out = [];
    for (let i = 0; i < n; i++) {
        let best = null;
        for (let t = 0; t < 40; t++) {
            const p = { x: 200 + rand() * (F.W - 400), y: 200 + rand() * (F.H - 400) };
            if (!test(p)) continue;
            const gap = out.reduce((m, o) => Math.min(m, Math.hypot(o.x - p.x, o.y - p.y)), Infinity);
            if (!best || gap > best.gap) best = { ...p, gap };
            if (gap >= minGap) break;
        }
        const p = best || { x: F.W / 2, y: F.H / 3 };
        out.push(fePlace(F, p.x, p.y, 40));
    }
    return out;
}

function feDirection(from, to) {
    const a = Math.atan2(to.y - from.y, to.x - from.x);
    const i = Math.round(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
    return FE_DIRS[i];
}

/* ---------- cảnh giới và quân số ---------- */
function feRealm(locId) {
    const loc = LOCATIONS[locId];
    const [lo, hi] = enemyRealmRange(loc);
    const own = vaiPower(), me = own.realm;
    const realm = feClamp(me, lo, hi);
    /* Nhập vai một mình chống cả đám đông: địch thấp hơn hai tiểu kỳ */
    const stage = realm === me ? (own.vai ? Math.max(0, own.stage - 2) : own.stage) : realm < me ? 3 : 0;
    return { realm, stage: realm === loc.maxR && loc.maxS != null ? Math.min(stage, loc.maxS) : stage };
}

function fePool(ev) {
    const loc = LOCATIONS[ev.loc];
    return (ev.foes && ev.foes.length ? ev.foes : loc.enemies || []).map(e => ({ name: e.name, kind: e.kind || 'human' }));
}

function feAlive(list) { return list.filter(e => e.state !== 'dead'); }

function feRoom(F) {
    let n = 0;
    for (const e of F.foes) if (e.state !== 'dead') n++;
    for (const e of F.allies) if (e.state !== 'dead') n++;
    return FE_CAP - n;
}

function feCaptainLook(rand, kind) {
    if (kind && kind !== 'human') return null;
    if (typeof NPC_LOOK !== 'function') return null;
    const robes = ['#2a2622', '#5a1f1a', '#1f2f3a', '#3a2a4a', '#2f3a2a'];
    return NPC_LOOK(rand() < 0.75 ? 'm' : 'f', Math.floor(rand() * 6), '#1b1b22', fePick(rand, robes), { weapon: fePick(rand, ['sword', 'spear', 'staff']), weaponColor: '#c9a35a', aura: '#a8322a' });
}

function feTitled(rand, spec, title) {
    const own = spec.kind === 'human' ? `${fePick(rand, FE_SURNAMES)} ${fePick(rand, FE_GIVEN)}` : `${fePick(rand, FE_BEAST)} ${spec.name}`;
    return `${title} ${own}`;
}

/* ---------- dựng thực thể ---------- */
function feFoe(F, owner, o) {
    if (feRoom(F) <= 0) return null;
    const spec = o.spec;
    const role = o.role ? FE_ROLES[o.role] : null;
    const tier = o.tier || role?.tier || 'Thường';
    const rand = owner.rand || Math.random;
    try {
        const unit = buildEnemy({ name: o.name || spec.name, kind: spec.kind, realmIndex: o.realm, realmStage: o.stage, tier, scale: (role?.scale || 1) * (o.scale || 1), look: o.look || null, path: o.path || undefined });
        if (o.reward && typeof zoneFinishUnit === 'function') zoneFinishUnit(unit, zoneHuntSeconds(1));
        const c = typeof lbBuildEnemyCombatant === 'function' ? lbBuildEnemyCombatant(unit) : null;
        const e = actionFoeEntity(unit, c);
        const p = fePlace(F, o.x, o.y, e.r);
        Object.assign(e, {
            x: p.x, y: p.y, fieldEvent: owner.id, evRole: o.role || null, idleWander: !!o.roam, brain: actionNewBrain(), enemy: unit,
            objective: o.objective || null, title: role ? role.title : null, wave: o.wave || 0, band: o.band || null, roam: o.roam || null,
            home: o.home || null, facing: Math.PI / 2
        });
        if (role?.patterns && e.ai === 'boss') e.patterns = role.patterns.slice();
        if (role?.special) { e.special = role.special; e.nextSpecial = F.now + feBetween(rand, FE_SPECIAL_MS); }
        F.foes.push(e);
        owner.foes.push(e);
        return e;
    } catch (err) {
        console.warn(err);
        return null;
    }
}

function feStructure(F, owner, o) {
    const p = o.exact ? { x: o.x, y: o.y } : fePlace(F, o.x, o.y, o.r);
    const e = actionMakeEntity({
        side: o.side, name: o.name, hp: o.hp, maxHp: o.hp, atk: o.atk || 1, def: o.def || 0, realmIndex: o.realm, realmStage: o.stage,
        elements: o.elements || [], rootRank: 0, r: o.r, tier: 'Tinh anh', boss: true, ai: null, brain: actionNewBrain()
    });
    Object.assign(e, { x: p.x, y: p.y, anchor: { x: p.x, y: p.y }, structure: o.kind, fieldEvent: owner.id, evRole: 'structure', dmgScale: o.dmgScale || 1, nextShot: F.now + 1500 + Math.random() * 1500, facing: Math.PI / 2 });
    (o.side === 'foe' ? F.foes : F.allies).push(e);
    owner.structs.push(e);
    return e;
}

function feAlly(F, owner, o) {
    const p = F.player;
    const k = FE_ALLY_STAT[o.stat || 'soldier'];
    const look = o.look || (typeof NPC_LOOK === 'function' ? NPC_LOOK(o.female ? 'f' : 'm', o.hair ?? 2, '#1b1b22', o.robe || '#3e5a52', { weapon: o.weapon || 'spear', weaponColor: '#c9b27a' }) : null);
    const c = {
        name: o.name, hp: Math.round(p.maxHp * k.hp), maxHp: Math.round(p.maxHp * k.hp), atk: Math.max(1, Math.round(p.atk * k.atk)), def: Math.round(p.def * k.def),
        realmIndex: p.realmIndex, realmStage: p.realmStage, elements: p.elements, rootRank: p.rootRank, path: o.path || null, viewLook: look
    };
    const e = actionAllyEntity(c);
    const at = fePlace(F, o.x, o.y, e.r);
    Object.assign(e, { x: at.x, y: at.y, fieldEvent: owner.id, evRole: o.role, rally: o.rally || null, follow: !!o.follow, look, title: o.title || null });
    F.allies.push(e);
    owner.allies.push(e);
    return e;
}

function feSquad(F, E, at, n, officers, opts = {}) {
    const loc = LOCATIONS[E.loc];
    const word = loc.type === 'sect' ? 'Đệ Tử' : loc.type === 'town' ? 'Hương Dũng' : 'Nghĩa Quân';
    const robes = ['#3e5a52', '#2f4a5a', '#4a3e2a'];
    for (let i = 0; i < officers; i++) {
        const name = `Đội Trưởng ${FE_FRIENDS[(E.seed + i * 3) % FE_FRIENDS.length]}`;
        feAlly(F, E, { name, role: 'officer', stat: 'officer', x: at.x + (i - (officers - 1) / 2) * 90, y: at.y + 40, rally: opts.follow ? null : { x: at.x, y: at.y }, follow: !!opts.follow, robe: '#a8322a', weapon: 'sword', hair: 1, title: 'officer' });
    }
    for (let i = 0; i < n; i++) {
        const a = (i / Math.max(1, n)) * Math.PI * 2;
        feAlly(F, E, {
            name: `${word} ${i + 1}`, role: 'soldier', x: at.x + Math.cos(a) * 110, y: at.y + Math.sin(a) * 70, rally: opts.follow ? null : { x: at.x + Math.cos(a) * 80, y: at.y + Math.sin(a) * 50 },
            follow: !!opts.follow, robe: robes[i % robes.length], weapon: i % 3 === 2 ? 'staff' : 'spear', hair: i % 6, female: i % 4 === 3, path: i % 3 === 2 ? 'phap' : null
        });
    }
}

function feRally(E, at, spread = 90) {
    let i = 0;
    E.allies.forEach(a => {
        if (a.evRole !== 'soldier' && a.evRole !== 'officer') return;
        const ang = i++ * 2.4;
        a.rally = { x: at.x + Math.cos(ang) * spread, y: at.y + Math.sin(ang) * spread * 0.6 };
        a.follow = false;
    });
}

function feMark(F, x, y, r, delay) {
    F.spawnArea({ owner: { side: 'foe', elements: [], x, y }, x, y, radius: r, delay, duration: 0.05, power: 0, visual: true, telegraph: true });
}

/* Đợi một nhịp cho dấu báo hiện rồi mới gọi quân ra */
function feSpawnGroup(F, E, at, list) {
    feMark(F, at.x, at.y, 70 + list.length * 8, FE_SPAWN_MS / 1000);
    E.pending.push({
        at: F.now + FE_SPAWN_MS, fn: () => list.forEach((o, i) => {
            const a = (i / list.length) * Math.PI * 2;
            feFoe(F, E, { realm: E.realm, stage: E.stage, ...o, x: at.x + Math.cos(a) * 55, y: at.y + Math.sin(a) * 40 });
        })
    });
}

function feCaptain(F, E, role, at, extra = {}) {
    const spec = extra.spec || fePick(E.rand, E.pool);
    const name = feTitled(E.rand, spec, FE_ROLES[role].title);
    return feFoe(F, E, { spec, role, name, realm: E.realm, stage: E.stage, x: at.x, y: at.y, look: feCaptainLook(E.rand, spec.kind), ...extra });
}

function feWaveList(E, count, extra = {}) {
    const out = [];
    for (let i = 0; i < count; i++) out.push({ spec: fePick(E.rand, E.pool), ...extra });
    return out;
}

/* ---------- trí khôn: tướng có chiêu riêng, quân nhắm mục tiêu, công trình đứng yên ---------- */
function feSpecial(ctx, e, now) {
    if (!e.special || now < e.nextSpecial || actionBusy(e, now) || e.dash) return false;
    const target = e.brain?.target && e.brain.target.state !== 'dead' ? e.brain.target : ctx.player;
    if (!target || target.state === 'dead' || actionDist(e, target) > 720) return false;
    e.nextSpecial = now + feBetween(Math.random, FE_SPECIAL_MS) / e.speed.rate;
    const el = e.elements?.[0];
    const fx = actionElementFx(el);
    const shout = text => ctx.fx?.number?.(e.x, e.y - e.r - 46, text, 'parry');
    if (e.special === 'quake') {
        ctx.setAction(e, 'cast', 900);
        ctx.spawnArea({ owner: e, x: e.x, y: e.y, radius: 150 + e.r, delay: 1.1, duration: 0.3, power: 1.5, telegraph: true, fx, element: el });
        e.brain.until = now + 1300;
        shout('Chấn Địa!');
    } else if (e.special === 'arrows') {
        ctx.setAction(e, 'cast', 700);
        for (let i = 0; i < 5; i++) {
            const a = Math.random() * Math.PI * 2, d = i ? 60 + Math.random() * 120 : 0;
            ctx.spawnArea({ owner: e, x: target.x + Math.cos(a) * d, y: target.y + Math.sin(a) * d, radius: 70, delay: 0.9 + i * 0.15, duration: 0.3, power: 1.0, telegraph: true, fx, element: el });
        }
        e.brain.until = now + 900;
        shout('Vạn Tiễn!');
    } else if (e.special === 'warcry') {
        ctx.setAction(e, 'cast', 600);
        ctx.spawnArea({ owner: e, x: e.x, y: e.y, radius: 320, delay: 0.4, duration: 0.05, power: 0, visual: true, telegraph: true });
        ctx.alliesOf(e).forEach(a => { if (actionDist(a, e) < 320) ctx.addStatus(a, { kind: 'buffAtk', value: 0.3, duration: 6, id: 'fe_warcry' }); });
        e.brain.until = now + 600;
        shout('Hô Quân!');
    } else if (e.special === 'summon') {
        const owner = FieldEvents.ownerOf(e);
        if (!owner || !ctx.arena) return false;
        ctx.setAction(e, 'cast', 900);
        feSpawnGroup(ctx.arena, owner, { x: e.x + (Math.random() - 0.5) * 160, y: e.y + 90 }, feWaveList(owner, 3, { objective: e.objective, wave: e.wave, band: e.band }));
        e.brain.until = now + 900;
        shout('Triệu Binh!');
    }
    return true;
}

function feAim(ctx, e) {
    const goal = e.objective;
    if (!goal || goal.state === 'dead' || !e.brain) return;
    const near = actionNearest(e, ctx.opponentsOf(e).filter(t => t !== goal && actionDist(e, t) < 240));
    e.brain.target = near || goal;
}

function feTowerThink(ctx, e, now) {
    actionHold(e);
    if (e.structure !== 'tower' || now < e.nextShot) return;
    const t = actionNearest(e, ctx.opponentsOf(e).filter(o => actionDist(e, o) < FE_TOWER.range));
    if (!t) return;
    e.nextShot = now + FE_TOWER.every;
    const angle = actionAngle(e, t);
    actionTelegraph(ctx, e, { x: e.x, y: e.y - 20, radius: 14, shape: 'line', angle, length: FE_TOWER.range, width: 18, delay: FE_TOWER.windup / 1000 });
    actionSchedule(e, FE_TOWER.windup, () => {
        if (e.state === 'dead') return;
        const a = t.state !== 'dead' ? actionAngle(e, t) : angle;
        ctx.spawnProjectile({ owner: e, x: e.x, y: e.y - 20, angle: a, speed: 430, radius: 10, power: FE_TOWER.power, pierce: 0, range: FE_TOWER.range + 80, fx: actionElementFx(e.elements[0]), element: e.elements[0] });
    }, now);
}

function feSoldierThink(base, ctx, e, dt, now) {
    const all = ctx.opponentsOf(e);
    const fighters = all.filter(t => !t.structure && actionDist(e, t) < 320);
    const list = fighters.length ? fighters : all.filter(t => actionDist(e, t) < 650);
    if (list.length) {
        const shim = Object.create(ctx, { opponentsOf: { value: () => list } });
        return base(shim, e, dt, now);
    }
    const goal = e.follow ? ctx.player : e.rally;
    if (goal && actionDist(e, goal) > (e.follow ? 130 : 50)) actionSteerTo(ctx, e, goal, 0.85);
    else actionHold(e);
}

/* Người được cứu, được hộ tống luôn đi theo người chơi: người chơi dẫn đường, muốn đi lối nào cũng được.
   Đi lại đúng vết chân người chơi vừa đi nên không mắc vào vách núi; tụt xa hay kẹt thì được phi kiếm đưa tới. */
function feEscortThink(ctx, e, dt, now) {
    const E = FieldEvents.ownerOf(e), p = ctx.player;
    e.waiting = null;
    if (!E || !p || !E.met || E.arrived || e.riding) return actionHold(e);
    const dist = actionDist(e, p);
    if (ctx.opponentsOf(e).some(t => actionDist(e, t) < FE_ESCORT.ambush)) e.waiting = 'danger';
    if (dist <= (e.waiting ? FE_ESCORT.hide : e.walking ? FE_ESCORT.near : FE_ESCORT.far)) {
        e.walking = false;
        actionHold(e);
        if (Math.random() < 0.02) e.facing = actionAngle(e, p);
        return;
    }
    e.walking = true;
    const step = dist > FE_ESCORT.crumb && E.crumbs?.[0];
    actionSteerTo(ctx, e, step || p, dist > 260 ? 1.25 : dist > 190 ? 1.05 : 0.9);
}

function feLeadStart(F, E, npc, end) {
    E.npc = npc;
    E.end = end;
    E.crumbs = [];
    E.leadTotal = Math.max(1, Math.hypot(npc.x - end.x, npc.y - end.y));
    E.leadDone = 0;
    E.watch = [npc];
    E.met = false;
}

function feLeadTick(F, E, dt) {
    const e = E.npc, p = F.player, C = E.crumbs, last = C[C.length - 1];
    if (e.state === 'dead') return FieldEvents.fail(`${e.name} đã ngã xuống`);
    const dist = Math.hypot(e.x - p.x, e.y - p.y);
    /* Đứng đợi tại chỗ, người chơi tới đón mới bắt đầu đi theo */
    if (!E.met) {
        if (dist > FE_ESCORT.hide) return;
        E.met = true;
        e.bubble = fePick(E.rand, FE_LEAD_LINES);
        e.bubbleUntil = F.now + 4200;
        F.say(`${e.name} đi theo ngươi. Hãy dẫn đường`);
    }
    if (p.flying) C.length = 0;
    else if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 36) C.push({ x: p.x, y: p.y });
    for (let i = C.length - 1; i >= 0; i--) if (Math.hypot(C[i].x - e.x, C[i].y - e.y) < 48) { C.splice(0, i + 1); break; }
    if (F.now - F.calmAt > 3000 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * FE_ESCORT.regen * dt);
    e.stall = dist > FE_ESCORT.crumb && !e.riding && Math.hypot(e.x - (e.lx ?? e.x), e.y - (e.ly ?? e.y)) < 40 * dt ? (e.stall || 0) + dt : 0;
    e.lx = e.x; e.ly = e.y;
    if (!e.riding && p.state !== 'dead' && (dist > FE_ESCORT.lose || e.stall > FE_ESCORT.stall || (p.flying && dist > FE_ESCORT.far))) { e.riding = true; e.stall = 0; e.nav = null; }
    if (e.riding) {
        const to = p.flying ? { x: p.x - Math.cos(p.facing) * 74, y: p.y - Math.sin(p.facing) * 46 + 4 } : Companion.sideSpot(F, 78), d = Math.hypot(to.x - e.x, to.y - e.y);
        const v = Math.min(d, Math.max(d * 5, 700) * dt);
        e.flying = true;
        e.flyState = 'fly_sword';
        if (d > 1) { e.x += (to.x - e.x) / d * v; e.y += (to.y - e.y) / d * v; }
        e.facing = d > 40 ? Math.atan2(to.y - e.y, to.x - e.x) : p.facing;
        if (!p.flying && d < 14) { e.riding = e.flying = false; e.flyState = null; C.length = 0; }
    }
    const left = Math.hypot(e.x - E.end.x, e.y - E.end.y);
    E.leadDone = Math.max(E.leadDone, feClamp(1 - left / E.leadTotal, 0, 1));
    feAmbushes(F, E, e);
    if (!e.riding && left < FE_ESCORT.arrive && Math.hypot(p.x - E.end.x, p.y - E.end.y) < FE_ESCORT.arrive * 1.6 && !E.pending.length) { E.arrived = true; FieldEvents.succeed(); }
}

/* Lối đi được thật từ a tới b (vòng qua núi, khe, tường đá). Không có lối tới b thì dừng ở chỗ gần nhất tới được */
function feRoute(a, b) {
    let r = null;
    for (const pad of [40, 26]) { r = OpenWorld.innerPath(a.x, a.y, b.x, b.y, pad); if (r.ok) break; }
    const raw = [[a.x, a.y], ...r.pts], at = i => raw[feClamp(i, 0, raw.length - 1)];
    const pts = raw.map((q, i) => (i && i < raw.length - 1 ? { x: (at(i - 1)[0] + q[0] * 2 + at(i + 1)[0]) / 4, y: (at(i - 1)[1] + q[1] * 2 + at(i + 1)[1]) / 4 } : { x: q[0], y: q[1] }));
    const sum = [0];
    for (let i = 1; i < pts.length; i++) sum.push(sum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const len = sum[sum.length - 1];
    const on = s => {
        let i = 1;
        while (i < pts.length - 1 && sum[i] < s) i++;
        const p = pts[i - 1], q = pts[i] || p, k = feClamp((s - sum[i - 1]) / Math.max(1, sum[i] - sum[i - 1]), 0, 1);
        return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, a: Math.atan2(q.y - p.y, q.x - p.x), s };
    };
    return { pts, len, on, end: pts[pts.length - 1] };
}

/* ---------- chỗ cần tới tiếp theo: mũi tên, cột sáng, bấm khung việc để tự đi ---------- */
const FE_GOALS = {
    /* Đứng cạnh chỗ giữ rồi mà địch còn ở xa thì chỉ về phía địch */
    defend: (F, E) => (E.waveOn && Math.hypot(E.target.x - F.player.x, E.target.y - F.player.y) < 320 && feFoeGoal(F, E, 300)) || { ...feAt(E.target), label: E.target.name },
    capture: (F, E) => fePointGoal(F, E),
    siege: (F, E) => {
        if (E.phase === 'gate') return { ...feAt(E.gate), y: E.gate.y + 150, label: 'Cổng thành' };
        if (E.phase === 'towers') { const t = feNearest(F, E.towers.filter(q => q.state !== 'dead')); return t && { ...feAt(t), y: t.y + 110, label: t.name }; }
        if (E.phase === 'points') return fePointGoal(F, E);
        const c = E.commander && E.commander.state !== 'dead' ? E.commander : E.commanderAt;
        return { ...feAt(c), label: c.name || 'Thống soái' };
    },
    escort: (F, E) => (E.met ? { ...E.end, label: `Nơi đưa ${E.npc.name} tới` } : { ...feAt(E.npc), label: `Đón ${E.npc.name}` }),
    hidden: (F, E) => {
        if (!E.revealed) return Math.hypot(F.player.x - E.clueAt.x, F.player.y - E.clueAt.y) < FE_HIDDEN.clueR * 0.7 ? null : { ...E.clueAt, label: 'Vùng có manh mối' };
        return feAlive(E.foes).length ? feFoeGoal(F, E) : { ...E.spot, label: 'Bảo rương' };
    },
    evil: (F, E) => { const b = feNearest(F, E.bands.filter(q => !q.cleared).map(q => ({ x: q.cx, y: q.cy, label: `Toán ${q.sect}` }))); return b && { ...b }; },
    rescue: (F, E) => {
        if (E.phase === 'track') return E.trailEnd ? { ...E.camp, label: 'Nơi giam giữ' } : { ...E.trail[E.seenTrail - 1], label: `Dấu chân thứ ${E.seenTrail}`, print: true };
        if (E.phase === 'fight') return feFoeGoal(F, E);
        return E.phase === 'free' ? { ...E.camp, label: `Cũi giam ${E.hostageName}` } : { ...E.end, label: 'Nơi an toàn' };
    },
    explore: (F, E) => { const m = feNearest(F, E.marks.filter(q => !q.found)); return m && { x: m.x, y: m.y, label: feSkin(E)?.mark || 'Mốc chưa tìm' }; },
    puzzle: (F, E) => {
        if (E.solved || E.ev.mode === 'runes') return { ...E.center, label: E.solved ? 'Giữa trận' : 'Trận bia đá' };
        const t = feNearest(F, FE_KINDS.puzzle.things(E).filter(q => q.ok).map(q => ({ x: q.thing.x, y: q.thing.y, label: q.label })));
        return t && { ...t };
    }
};
const feAt = o => ({ x: o.x, y: o.y });
const feNearest = (F, list) => list.reduce((a, b) => (!a || Math.hypot(b.x - F.player.x, b.y - F.player.y) < Math.hypot(a.x - F.player.x, a.y - F.player.y) ? b : a), null);
/* Địch đã ở trước mắt thì không cần chỉ */
const feFoeGoal = (F, E, far = 520) => { const t = feNearest(F, feAlive(E.foes)); return t && Math.hypot(t.x - F.player.x, t.y - F.player.y) > far ? { ...feAt(t), label: t.name } : null; };
const fePointGoal = (F, E) => { const t = feNearest(F, E.points.filter(q => !q.held)); return t && { x: t.x, y: t.y, label: `Cứ điểm ${t.idx + 1}` }; };
const feMeters = d => { const m = d / 24; return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.max(1, Math.round(m))} m`; };

/* ---------- các loại sự kiện ---------- */
const FE_KINDS = {};

FE_KINDS.defend = {
    setup(F, E) {
        const fr = feFrame(F);
        const loc = LOCATIONS[E.loc];
        const kind = E.ev.structure || (['town', 'sect', 'gate'].includes(loc.type) ? 'gate' : 'pillar');
        const p = F.player;
        E.waves = E.ev.waves;
        E.target = feStructure(F, E, {
            side: 'ally', kind, name: E.ev.name || (kind === 'gate' ? 'Cổng thành' : 'Trận trụ'), hp: Math.round(p.maxHp * (4 + E.waves * 0.6) * FE_GATE.tough), def: p.def,
            realm: E.realm, stage: E.stage, x: fr.stage.x, y: fr.stage.y - 130, r: kind === 'gate' ? 70 : 46
        });
        E.gates = feGates(F, E.target, 3);
        E.wave = 0;
        E.nextWaveAt = F.now + 4000;
        E.waveOn = false;
        feSquad(F, E, { x: E.target.x, y: E.target.y - 90 }, 4, 1);
        E.area = (x, y) => Math.hypot(x - E.target.x, y - E.target.y) < FE_GATE.max + 150;
        E.watch = [E.target];
    },
    startWave(F, E) {
        const n = ++E.wave;
        const last = n === E.waves;
        const normal = Math.min(22, 6 + 2 * n);
        const elites = Math.floor(n / 2);
        const groups = [[], [], []];
        feWaveList(E, normal, { objective: E.target, wave: n }).forEach((o, i) => groups[i % 3].push(o));
        for (let i = 0; i < elites; i++) groups[(i + 1) % 3].push({ spec: fePick(E.rand, E.pool), tier: 'Tinh anh', objective: E.target, wave: n });
        if (n >= Math.ceil(E.waves / 2)) groups[0].push({ spec: fePick(E.rand, E.pool), role: 'mini', name: feTitled(E.rand, fePick(E.rand, E.pool), FE_ROLES.mini.title), objective: E.target, wave: n });
        groups.forEach((list, gi) => {
            const gate = E.gates[gi];
            const half = Math.ceil(list.length / 2);
            [list.slice(0, half), list.slice(half)].forEach((part, k) => {
                if (!part.length) return;
                E.pending.push({ at: F.now + gi * FE_GATE.stagger + k * 2500, fn: () => feSpawnGroup(F, E, { x: gate.x + (k ? 80 : -80), y: gate.y }, part) });
            });
        });
        if (last) {
            const spec = fePick(E.rand, E.pool);
            E.pending.push({ at: F.now + 4000, fn: () => feCaptain(F, E, 'vanguard', E.gates[1], { spec, objective: E.target, wave: n }) });
        }
        E.waveOn = true;
        E.waveGrace = F.now + 6000;
        F.say(last ? `Đợt cuối! ${E.target.name} phải đứng vững` : `Đợt ${n}/${E.waves} kéo tới`);
    },
    tick(F, E) {
        if (E.target.state === 'dead') return FieldEvents.fail(`${E.target.name} đã đổ`);
        if (E.waveOn) {
            const left = E.foes.some(f => f.state !== 'dead' && f.wave === E.wave);
            if (!left && F.now > E.waveGrace && !E.pending.length) {
                E.waveOn = false;
                if (E.wave >= E.waves) return FieldEvents.succeed();
                E.nextWaveAt = F.now + 5000;
                F.say(`Đợt ${E.wave} đã lui. Chỉnh đốn, đợt sau sắp tới`);
            }
        } else if (F.now >= E.nextWaveAt) this.startWave(F, E);
    },
    hud(F, E) {
        const pct = Math.round(E.target.hp / E.target.maxHp * 100);
        const left = E.foes.filter(f => f.state !== 'dead' && f.wave === E.wave).length;
        const wave = E.waveOn ? `Đợt ${E.wave}/${E.waves} · ${left ? `còn ${left} địch` : 'địch đang kéo tới'}` : E.wave ? `Nghỉ trước đợt ${E.wave + 1}/${E.waves}` : `Chuẩn bị · ${E.waves} đợt`;
        return { line: `${wave} · ${E.target.name} ${pct}%`, frac: E.target.hp / E.target.maxHp };
    },
    marks(E, mark) {
        mark(E.target.x, E.target.y, '#7fd0b0', 5, 'diamond');
        E.gates.forEach(g => mark(g.x, g.y, '#e06a50', 3.5, 'ring'));
    },
    ground(F, E, g, now) { E.gates.forEach(p => feDrawPortal(g, p.x, p.y, now)); }
};

/* Cứ điểm: đứng trong vòng để lấp đầy, tướng thủ còn sống thì chậm, có địch trong vòng thì càng chậm */
function feMakePoints(F, E, spots) {
    E.points = spots.map((s, i) => {
        const p = fePlace(F, s.x, s.y, 40);
        const pt = { x: p.x, y: p.y, r: FE_CAPTURE.r, prog: 0, held: false, idx: i, nextGuard: F.now + 3000 };
        pt.captain = feCaptain(F, E, 'point', { x: p.x, y: p.y - 30 }, { home: { x: p.x, y: p.y } });
        feWaveList(E, 2).forEach((o, k) => feFoe(F, E, { ...o, realm: E.realm, stage: E.stage, x: p.x + (k ? 70 : -70), y: p.y + 40, home: { x: p.x, y: p.y } }));
        return pt;
    });
}

function fePointsTick(F, E, dt) {
    const p = F.player;
    const alive = feAlive(E.foes);
    for (const pt of E.points) {
        if (pt.held) continue;
        const inside = p.state !== 'dead' && Math.hypot(p.x - pt.x, p.y - pt.y) < pt.r;
        const helpers = Math.min(2, E.allies.filter(a => a.state !== 'dead' && !a.structure && Math.hypot(a.x - pt.x, a.y - pt.y) < pt.r).length);
        const enemies = alive.some(f => !f.structure && Math.hypot(f.x - pt.x, f.y - pt.y) < pt.r);
        if (inside || helpers) {
            let rate = (inside ? 1 : 0.4) * (1 + helpers * 0.3) / FE_CAPTURE.fill;
            if (!pt.captain || pt.captain.state === 'dead') rate *= FE_CAPTURE.captainBoost;
            if (enemies) rate /= FE_CAPTURE.contested;
            pt.prog = Math.min(1, pt.prog + rate * dt);
        } else pt.prog = Math.max(0, pt.prog - dt / FE_CAPTURE.decay);
        pt.active = inside;
        if (pt.prog >= 1) {
            pt.held = true;
            F.say(`Đã chiếm cứ điểm ${pt.idx + 1}`);
            F.ctx.fx.spawn?.('splash', pt.x, pt.y, { radius: pt.r, tint: '#7fd0b0' });
            continue;
        }
        const near = Math.hypot(p.x - pt.x, p.y - pt.y) < FE_CAPTURE.near;
        const guards = alive.filter(f => f.home && f.home.x === pt.x && f.home.y === pt.y).length;
        if (near && F.now >= pt.nextGuard && guards < FE_CAPTURE.guards && feAlive(E.foes).length < FE_OWN_FOES) {
            pt.nextGuard = F.now + FE_CAPTURE.guardEvery;
            const a = Math.random() * Math.PI * 2;
            feSpawnGroup(F, E, { x: pt.x + Math.cos(a) * 260, y: pt.y + Math.sin(a) * 180 }, feWaveList(E, 2, { home: { x: pt.x, y: pt.y } }));
        }
    }
}

function fePointsText(E) {
    const held = E.points.filter(pt => pt.held).length;
    const cur = E.points.find(pt => !pt.held && pt.active) || E.points.filter(pt => !pt.held).sort((a, b) => b.prog - a.prog)[0];
    const capt = cur && cur.captain && cur.captain.state !== 'dead' ? ` · ${cur.captain.name}` : '';
    return { held, line: `Cứ điểm ${held}/${E.points.length}${cur && cur.prog > 0 ? ` · Đang chiếm ${Math.round(cur.prog * 100)}%` : ''}${capt}`, frac: (held + (cur ? cur.prog : 0)) / E.points.length };
}

function fePointsGround(g, E, now) {
    E.points.forEach(pt => feDrawPoint(g, pt, now));
}

function fePointsMarks(E, mark) {
    E.points.forEach(pt => mark(pt.x, pt.y, pt.held ? '#7fd0b0' : '#f2d070', 5, 'flag'));
}

FE_KINDS.capture = {
    setup(F, E) {
        const fr = feFrame(F);
        const n = E.ev.points;
        const spots = thanhDiem(F, n) || Array.from({ length: n }, (_, i) => ({ x: fr.W * (i + 1) / (n + 1), y: fr.cy + (i % 2 ? 1 : -1) * fr.band * 0.18 }));
        feMakePoints(F, E, spots);
        feSquad(F, E, { x: F.player.x, y: F.player.y + 60 }, 3, 1, { follow: true });
        E.area = (x, y) => E.points.some(pt => Math.hypot(pt.x - x, pt.y - y) < 420);
    },
    tick(F, E, dt) {
        fePointsTick(F, E, dt);
        if (E.points.every(pt => pt.held)) FieldEvents.succeed();
    },
    hud(F, E) { return fePointsText(E); },
    marks(E, mark) { fePointsMarks(E, mark); },
    ground(F, E, g, now) { fePointsGround(g, E, now); }
};

FE_KINDS.siege = {
    setup(F, E) {
        const fr = feFrame(F);
        const W = fr.W;
        const gateY = thanhCongThanh(F, 0, 0)?.gate.y ?? fr.bottom - fr.band * 0.18;
        const towers = E.ev.towers || 3, points = E.ev.points || 2;
        const boss = enemyStatsFor(E.realm, E.stage, 'Boss', 1).maxHp;
        const elite = enemyStatsFor(E.realm, E.stage, 'Tinh anh', 1);
        const spots = (n, fx, fy, r) => Array.from({ length: n }, (_, i) => fePlace(F, W * fx(n > 1 ? i / (n - 1) : 0.5), fy(i), r));
        const towerAt = [];
        for (let i = 0; i < towers; i++) towerAt.push(fePlaceTower(F, W * (0.36 + 0.28 * (towers > 1 ? i / (towers - 1) : 0.5)), gateY - fr.band * 0.2 + (i % 2 ? 60 : -30), 40, towerAt));
        E.pointSpots = spots(points, k => 0.4 + 0.2 * k, i => gateY - fr.band * 0.37 + (i % 2 ? 50 : 0), 40);
        E.commanderAt = fePlace(F, W / 2, gateY - fr.band * 0.52, 40);
        /* Thành của vị Đế có cổng và tường thật: đánh ngay ở cổng nam, dọc phố chính tới trước điện */
        const real = thanhCongThanh(F, towers, points);
        if (real) { towerAt.splice(0, towers, ...real.towers.map(p => fePlace(F, p.x, p.y, 40))); E.pointSpots = real.points.map(p => fePlace(F, p.x, p.y, 40)); E.commanderAt = fePlace(F, real.commander.x, real.commander.y, 40); E.wall = { y: real.wallY, half: 22, gap: 90, that: true, x0: real.x0, x1: real.x1 }; }
        const { x: gateX, y: gateAt } = real ? real.gate : this.gateway(F, E, gateY, [...towerAt, ...E.pointSpots, E.commanderAt]);
        E.gate = feStructure(F, E, { side: 'foe', kind: 'gate', name: 'Cổng thành', hp: Math.round(boss * 3 * actionFoeHpScale({ tier: 'Boss' })), def: elite.def, realm: E.realm, stage: E.stage, x: gateX, y: gateAt, r: 70, exact: true });
        E.towers = Array.from({ length: towers }, (_, i) => feStructure(F, E, {
            side: 'foe', kind: 'tower', name: `Tháp canh ${i + 1}`, hp: Math.round(boss * 0.9 * actionFoeHpScale({ tier: 'Boss' })), def: elite.def, atk: elite.str,
            dmgScale: actionFoeDmgScale({ realmIndex: E.realm, tier: 'Tinh anh' }), realm: E.realm, stage: E.stage, elements: ['Hỏa'],
            x: towerAt[i].x, y: towerAt[i].y, r: 40
        }));
        E.muster = real ? fePlace(F, real.muster.x, real.muster.y, 40) : fePlace(F, gateX, Math.max(gateY + 260, fr.stage.y - 40), 40);
        E.points = [];
        E.phase = 'gate';
        E.gateCaptain = feCaptain(F, E, 'gate', fePlace(F, gateX, gateAt + (real ? 74 : 120), 30));
        feSquad(F, E, E.muster, 10, 2);
        feRally(E, fePlace(F, gateX, gateAt + 170, 30), 130);
        E.nextSally = F.now + 6000;
        E.area = (x, y) => y < gateY + 260;
        if (F.player.y < gateY + 60) {
            Object.assign(F.player, { x: E.muster.x, y: E.muster.y, dash: null });
            sceneState.x = F.player.x;
            sceneState.y = F.player.y;
            F.sx = sceneState.x;
            F.sy = sceneState.y;
            F.camReady = false;
        }
    },
    /* Cổng phải mở ra lối đi thật tới mọi tháp canh và cứ điểm. Nơi hang hốc không dựng được tường như vậy thì chỉ có cổng, không có tường */
    gateway(F, E, y, need) {
        const cells = OpenWorld.openCells(), W = F.W, clear = x => [-150, -90, -30, 30, 90, 150].every(d => cells.at(x, y + d) && cells.at(x - 40, y + d) && cells.at(x + 40, y + d));
        let tries = 0;
        for (let i = 0; i < 90 && tries < 5; i++) {
            const x = W / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 60;
            if (x < 400 || x > W - 400 || !clear(x)) continue;
            tries++;
            E.wall = { y, half: 22, gap: 90 };
            E.gate = { x, state: 'dead' };
            const through = OpenWorld.openCells(true);
            if (need.every(p => through.at(p.x, p.y))) return { x, y };
        }
        E.wall = null;
        return fePlace(F, W / 2, y, 60);
    },
    tick(F, E, dt) {
        const alive = feAlive(E.foes).filter(f => !f.structure).length;
        if (E.phase === 'gate') {
            if (F.now >= E.nextSally && alive < 14) {
                E.nextSally = F.now + 8000;
                feSpawnGroup(F, E, { x: E.gate.x + (Math.random() - 0.5) * 300, y: E.gate.y + 110 }, feWaveList(E, 3));
            }
            if (E.gate.state === 'dead') {
                E.phase = 'towers';
                F.say('Cổng thành đã vỡ! Dọn tháp canh');
                F.ctx.fx.shake?.(10);
                const c = E.towers.reduce((s, t) => ({ x: s.x + t.x / E.towers.length, y: s.y + t.y / E.towers.length }), { x: 0, y: 0 });
                E.towerCaptain = feCaptain(F, E, 'tower', { x: c.x, y: c.y + 40 });
                feSpawnGroup(F, E, { x: c.x, y: c.y + 80 }, feWaveList(E, 4));
                feRally(E, { x: c.x, y: c.y + 120 }, 160);
            }
        }
        if (E.phase === 'towers' && E.towers.every(t => t.state === 'dead')) {
            E.phase = 'points';
            F.say('Tháp canh đã sập! Chiếm nội thành');
            feMakePoints(F, E, E.pointSpots);
            feRally(E, E.points[0], 110);
        }
        if (E.phase === 'points') {
            fePointsTick(F, E, dt);
            const next = E.points.find(pt => !pt.held);
            if (next && E.rallyAt !== next) { E.rallyAt = next; feRally(E, next, 110); }
            if (!next) {
                E.phase = 'commander';
                F.say('Nội thành đã về tay ta! Thống soái hiện thân');
                feMark(F, E.commanderAt.x, E.commanderAt.y, 160, 1.4);
                E.pending.push({
                    at: F.now + 1400, fn: () => {
                        E.commander = feCaptain(F, E, 'commander', E.commanderAt);
                        for (let i = 0; i < 4; i++) feFoe(F, E, { spec: fePick(E.rand, E.pool), tier: 'Tinh anh', realm: E.realm, stage: E.stage, x: E.commanderAt.x + (i - 1.5) * 90, y: E.commanderAt.y + 90 });
                    }
                });
                feRally(E, E.commanderAt, 140);
            }
        }
        if (E.phase === 'commander' && E.commander && E.commander.state === 'dead') FieldEvents.succeed();
    },
    hud(F, E) {
        if (E.phase === 'gate') return { line: `Cổng thành ${Math.round(E.gate.hp / E.gate.maxHp * 100)}%${E.gateCaptain && E.gateCaptain.state !== 'dead' ? ` · ${E.gateCaptain.name}` : ''}`, frac: 1 - E.gate.hp / E.gate.maxHp };
        if (E.phase === 'towers') {
            const down = E.towers.filter(t => t.state === 'dead').length;
            return { line: `Tháp canh ${down}/${E.towers.length}${E.towerCaptain && E.towerCaptain.state !== 'dead' ? ` · ${E.towerCaptain.name}` : ''}`, frac: down / E.towers.length };
        }
        if (E.phase === 'points') return fePointsText(E);
        const c = E.commander;
        return { line: c ? `Thống soái: ${c.name} ${Math.round(c.hp / c.maxHp * 100)}%` : 'Thống soái sắp hiện thân', frac: c ? 1 - c.hp / c.maxHp : 0 };
    },
    marks(E, mark) {
        if (E.gate.state !== 'dead') mark(E.gate.x, E.gate.y, '#e06a50', 5, 'diamond');
        E.towers.forEach(t => { if (t.state !== 'dead') mark(t.x, t.y, '#d8a050', 4, 'diamond'); });
        if (E.phase === 'points' || E.phase === 'commander') fePointsMarks(E, mark);
        else E.pointSpots.forEach(p => mark(p.x, p.y, 'rgba(242,208,112,.5)', 3, 'flag'));
        mark(E.commanderAt.x, E.commanderAt.y, '#ff4a3a', E.phase === 'commander' ? 6 : 3.5, 'ring');
    },
    ground(F, E, g, now) {
        feDrawWall(F, g, E);
        if (E.points.length) fePointsGround(g, E, now);
    }
};

FE_KINDS.escort = {
    setup(F, E) {
        const fr = feFrame(F);
        const flip = E.rand() < 0.5;
        const fx = x => (flip ? fr.W - x : x);
        const raw = [
            { x: fr.stage.x, y: fr.stage.y - 60 }, { x: fx(fr.W * 0.32), y: fr.bottom - fr.band * 0.1 }, { x: fx(fr.W * 0.18), y: fr.cy },
            { x: fx(fr.W * 0.34), y: fr.top + fr.band * 0.15 }, { x: fx(fr.W * 0.62), y: fr.top + fr.band * 0.25 }, { x: fx(fr.W * 0.82), y: fr.cy }, { x: fx(fr.W * 0.86), y: fr.bottom - fr.band * 0.05 }
        ];
        const from = fePlace(F, raw[0].x, raw[0].y, 30), to = fePlace(F, raw[raw.length - 1].x, raw[raw.length - 1].y, 40);
        E.route = feRoute(from, to);
        E.ambush = [0.18, 0.4, 0.62, 0.84].map((at, k) => ({ at, idx: k, done: false }));
        E.area = (x, y) => E.route.pts.some(p => Math.hypot(p.x - x, p.y - y) < 360);
        feLeadStart(F, E, feAlly(F, E, { name: NPCS[E.ev.npc]?.name || 'Người được hộ tống', role: 'escort', stat: 'escort', x: from.x, y: from.y, look: NPCS[E.ev.npc]?.look }), E.route.end);
    },
    tick(F, E, dt) { feLeadTick(F, E, dt); },
    hud(F, E) { return feEscortHud(E, E.npc); },
    marks(E, mark) { feEscortMarks(E, mark, E.npc); },
    ground(F, E, g, now) { feDrawPath(g, E.route.pts, now); }
};

function feAmbushes(F, E, npc) {
    E.ambush.forEach(a => {
        if (a.done || E.leadDone < a.at) return;
        a.done = true;
        const last = a.idx === E.ambush.length - 1;
        const side = a.idx % 2 ? 1 : -1;
        /* Chặn ở phía trước, lệch một bên so với hướng đang đi */
        const go = Math.atan2(E.end.y - npc.y, E.end.x - npc.x) + side * 0.6;
        const at = fePlace(F, npc.x + Math.cos(go) * 340, npc.y + Math.sin(go) * 260, 40);
        const list = feWaveList(E, 3 + a.idx, { objective: npc });
        list.push({ spec: fePick(E.rand, E.pool), tier: 'Tinh anh', objective: npc });
        feSpawnGroup(F, E, at, list);
        if (last && E.kind === 'escort') E.pending.push({ at: F.now + 1600, fn: () => feCaptain(F, E, 'captor', { x: at.x - side * 120, y: at.y }, { objective: npc }) });
        F.say(last ? 'Phục binh lớn! Giữ chặt người được hộ tống' : 'Có phục binh!');
    });
}

function feEscortHud(E, npc) {
    const how = !E.met ? 'đang đợi ngươi tới đón' : npc.riding ? 'đang lên phi kiếm theo ngươi' : npc.waiting === 'danger' ? 'đang nấp sau ngươi' : 'đang đi theo ngươi';
    return { line: `${npc.name} ${how} · Máu ${Math.round(npc.hp / npc.maxHp * 100)}%`, frac: E.leadDone };
}

function feEscortMarks(E, mark, npc) {
    mark(npc.x, npc.y, '#7fd0b0', 4.5, 'diamond');
    mark(E.end.x, E.end.y, '#f2d070', 4, 'flag');
}

FE_KINDS.survive = {
    setup(F, E) {
        E.center = { x: F.player.x, y: F.player.y };
        E.seconds = E.ev.seconds;
        E.startT = F.now;
        E.nextSpawn = F.now + 2000;
        E.surge = 0;
        E.miniDone = false;
        E.vanDone = false;
        E.area = (x, y) => Math.hypot(x - E.center.x, y - E.center.y) < 950;
    },
    tick(F, E) {
        const t = (F.now - E.startT) / 1000;
        const frac = t / E.seconds;
        if (t >= E.seconds) return FieldEvents.succeed();
        const p = F.player;
        const ring = () => { const a = Math.random() * Math.PI * 2, d = 560 + Math.random() * 140; return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.8 }; };
        if (F.now >= E.nextSpawn && feAlive(E.foes).length < FE_OWN_FOES) {
            E.nextSpawn = F.now + Math.max(1400, 4200 - t * 30);
            E.surge++;
            const list = feWaveList(E, 2 + Math.floor(t / 20));
            if (frac > 0.3 && E.surge % 3 === 0) list.push({ spec: fePick(E.rand, E.pool), tier: 'Tinh anh' });
            feSpawnGroup(F, E, ring(), list);
        }
        if (!E.miniDone && frac > 0.5) { E.miniDone = true; const at = ring(); feMark(F, at.x, at.y, 120, 1.2); E.pending.push({ at: F.now + 1200, fn: () => feCaptain(F, E, 'mini', at) }); }
        if (!E.vanDone && frac > 0.82) { E.vanDone = true; const at = ring(); feMark(F, at.x, at.y, 140, 1.3); E.pending.push({ at: F.now + 1300, fn: () => feCaptain(F, E, 'vanguard', at) }); F.say('Kẻ cầm đầu xuất hiện!'); }
    },
    hud(F, E) {
        const left = Math.max(0, Math.ceil(E.seconds - (F.now - E.startT) / 1000));
        return { line: `Trụ vững: còn ${left}s · Sóng ${E.surge}`, frac: 1 - left / E.seconds };
    },
    marks(E, mark) { mark(E.center.x, E.center.y, '#f2d070', 4, 'ring'); }
};

FE_KINDS.hidden = {
    setup(F, E) {
        const P = scenePlaza();
        const corners = [[230, 230], [F.W - 230, 230], [230, F.H - 230], [F.W - 230, F.H - 230]].map(([x, y]) => ({ x, y }));
        const decor = (sceneState.decor || []).filter(d => d.r > 30 && Math.hypot(d.x - P.cx, d.y - P.cy) > P.rx + 500).map(d => ({ x: d.x, y: d.y + d.r + 50 }));
        const pool = [...corners, ...decor];
        const raw = pool[Math.floor(E.rand() * pool.length)];
        E.spot = fePlace(F, raw.x, raw.y, 40);
        const a = E.rand() * Math.PI * 2, d = E.rand() * FE_HIDDEN.clueR * 0.6;
        E.clueAt = { x: E.spot.x + Math.cos(a) * d, y: E.spot.y + Math.sin(a) * d };
        E.revealed = false;
        E.chestOpen = false;
        E.area = (x, y) => Math.hypot(x - E.spot.x, y - E.spot.y) < 420;
    },
    tick(F, E) {
        const p = F.player;
        if (!E.revealed && Math.hypot(p.x - E.spot.x, p.y - E.spot.y) < FE_HIDDEN.see) {
            E.revealed = true;
            F.say('Phát hiện một góc khuất!');
            feNote(`🕳️ Ngươi tìm thấy góc khuất: ${E.label}.`);
            feMark(F, E.spot.x, E.spot.y, 200, 1.2);
            E.pending.push({
                at: F.now + 1200, fn: () => {
                    E.guardian = feCaptain(F, E, 'guardian', { x: E.spot.x, y: E.spot.y - 60 });
                    for (let i = 0; i < 2; i++) feFoe(F, E, { spec: fePick(E.rand, E.pool), tier: 'Tinh anh', realm: E.realm, stage: E.stage, x: E.spot.x + (i ? 110 : -110), y: E.spot.y });
                }
            });
        }
    },
    cleared(E) { return E.revealed && !E.pending.length && E.guardian && !feAlive(E.foes).length; },
    hud(F, E) {
        if (!E.revealed) return { line: `Manh mối: ${E.ev.clue}`, frac: 0 };
        if (!this.cleared(E)) return { line: `Hạ ${E.guardian?.name || 'kẻ thủ hộ'} (còn ${feAlive(E.foes).length})`, frac: 0.5 };
        return { line: `${feKeyE()}Mở bảo rương trong góc khuất`, frac: 0.9 };
    },
    cands(F, E, out) {
        if (this.cleared(E) && !E.chestOpen) out.unshift({ x: E.spot.x, y: E.spot.y, label: 'Mở bảo rương', run: () => feOpenChest(F, E, E.spot) });
    },
    marks(E, mark) {
        if (E.revealed) mark(E.spot.x, E.spot.y, '#c58bff', 5, 'diamond');
        else mark(E.clueAt.x, E.clueAt.y, 'rgba(197,139,255,.25)', FE_HIDDEN.clueR, 'area');
    },
    ground(F, E, g, now) {
        const p = F.player;
        const d = Math.hypot(p.x - E.spot.x, p.y - E.spot.y);
        if (!E.revealed && d > FE_HIDDEN.see * 1.8) return;
        fieldBlot(g, E.spot.x, E.spot.y, 170, 110, '60,40,90', E.revealed ? 0.3 : 0.12 + Math.sin(now / 300) * 0.05);
    },
    props(F, E, push) { if (E.revealed && !E.chestOpen) push(E.spot.x, E.spot.y, g => feDrawChest(F, g, E.spot, this.cleared(E))); }
};

function feOpenChest(F, E, at) {
    if (E.chestOpen) return;
    E.chestOpen = true;
    const text = fieldGrantLoot({ kind: 'chest' }, LOCATIONS[E.loc]);
    if (text) F.ctx.fx.number?.(at.x, at.y - 30, text, 'heal');
    F.ctx.fx.spawn?.('splash', at.x, at.y, { radius: 30, tint: '#f0c060' });
    FieldEvents.succeed();
}

/* Tà tu: mỗi toán có Tà Chủ dẫn đầu, đi lang thang theo vòng, thấy người là phục kích */
function feBand(F, owner, at, opts = {}) {
    const rand = owner.rand;
    const sect = fePick(rand, FE_EVIL_SECTS);
    const human = owner.pool.find(s => s.kind === 'human') || { name: 'Tà Tu', kind: 'human' };
    const band = { id: ++feSeq, sect, cx: at.x, cy: at.y, tx: at.x, ty: at.y, wait: 0, engaged: false, members: [], cleared: false };
    const roam = { band };
    const leaderName = `${FE_ROLES.evil.title} ${sect} ${fePick(rand, FE_SURNAMES)} ${fePick(rand, FE_GIVEN)}`;
    const leader = feFoe(F, owner, { spec: human, role: 'evil', name: leaderName, realm: owner.realm, stage: owner.stage, x: at.x, y: at.y, look: feCaptainLook(rand, 'human'), roam, band, reward: opts.reward, path: fePick(rand, ['ma', 'phap', 'kiem', 'doc']) });
    if (leader) band.members.push(leader);
    const n = 2 + Math.floor(rand() * 2);
    for (let i = 0; i < n; i++) {
        const e = feFoe(F, owner, { spec: human, name: `Tà Tu ${sect} ${fePick(rand, FE_GIVEN)}`, realm: owner.realm, stage: owner.stage, x: at.x + (i - 1) * 60, y: at.y + 50, roam, band, reward: opts.reward, path: fePick(rand, ['ma', 'phap', 'kiem', 'doc']) });
        if (e) band.members.push(e);
    }
    return band;
}

function feBandTick(F, band, area, dt) {
    const p = F.player;
    const alive = feAlive(band.members);
    if (!alive.length) { band.cleared = true; return; }
    const fight = F.canFight();
    const close = alive.some(m => Math.hypot(m.x - p.x, m.y - p.y) < FE_ROAM.notice || m.hp < m.maxHp);
    if (!band.engaged && fight && close) {
        band.engaged = true;
        alive.forEach(m => { m.idleWander = false; m.brain = actionNewBrain(); });
        F.calmAt = F.now;
        F.say(`${alive[0].name} phục kích!`);
    }
    if (band.engaged && (!fight || alive.every(m => Math.hypot(m.x - p.x, m.y - p.y) > FE_ROAM.leave))) {
        band.engaged = false;
        alive.forEach(m => Object.assign(m, { idleWander: true, hp: m.maxHp, statuses: [], brain: actionNewBrain(), dash: null }));
    }
    if (band.engaged) return;
    band.wait -= dt;
    if (Math.hypot(band.tx - band.cx, band.ty - band.cy) < 10 && band.wait <= 0) {
        const t = area();
        band.tx = t.x; band.ty = t.y; band.wait = 2 + Math.random() * 3;
    }
    const dx = band.tx - band.cx, dy = band.ty - band.cy, len = Math.hypot(dx, dy);
    if (len > 1) { const s = Math.min(len, FE_ROAM.speed * dt); band.cx += dx / len * s; band.cy += dy / len * s; }
    alive.forEach((m, i) => {
        const gx = band.cx + Math.cos(i * 2.1) * 50, gy = band.cy + Math.sin(i * 2.1) * 35;
        const d = Math.hypot(gx - m.x, gy - m.y);
        const dir = actionNavDir(F, m, gx, gy, F.now, 4);
        const v = Math.min(FE_ROAM.speed * 1.4, d * 3);
        m.vx = dir ? dir.x * v : 0;
        m.vy = dir ? dir.y * v : 0;
        if (Math.abs(m.vx) > 1) m.facing = m.vx < 0 ? Math.PI : 0;
    });
}

FE_KINDS.evil = {
    setup(F, E) {
        const P = scenePlaza();
        const away = p => Math.hypot(p.x - P.cx, p.y - P.cy) > P.rx + 400;
        E.roamArea = () => { for (let i = 0; i < 20; i++) { const p = { x: 200 + Math.random() * (F.W - 400), y: 200 + Math.random() * (F.H - 400) }; if (away(p) && !F.blocked(p.x, p.y, 30)) return p; } return { x: F.W / 2, y: 300 }; };
        E.bands = feSpread(F, E.rand, E.ev.bands, 1200, away).map(at => feBand(F, E, at));
    },
    tick(F, E, dt) {
        E.bands.forEach(b => feBandTick(F, b, E.roamArea, dt));
        if (E.bands.every(b => b.cleared)) FieldEvents.succeed();
    },
    hud(F, E) {
        const done = E.bands.filter(b => b.cleared).length;
        const p = F.player;
        const next = E.bands.filter(b => !b.cleared).sort((a, b) => Math.hypot(a.cx - p.x, a.cy - p.y) - Math.hypot(b.cx - p.x, b.cy - p.y))[0];
        const lead = next && feAlive(next.members)[0];
        return { line: `Toán tà tu ${done}/${E.bands.length}${lead ? ` · ${lead.name}, phía ${feDirection(p, { x: next.cx, y: next.cy })}` : ''}`, frac: done / E.bands.length };
    },
    marks(E, mark) { E.bands.forEach(b => { if (!b.cleared) mark(b.cx, b.cy, '#b070e0', 4.5, 'diamond'); }); }
};

/* Giải cứu: lần dấu chân tới trại, hạ kẻ bắt cóc, mở cũi rồi đưa con tin về */
FE_KINDS.rescue = {
    setup(F, E) {
        const fr = feFrame(F);
        const left = E.rand() < 0.5;
        E.camp = fePlace(F, left ? fr.W * 0.14 : fr.W * 0.86, fr.top + fr.band * 0.2, 50);
        const start = { x: fr.stage.x, y: fr.stage.y - 40 };
        const n = 8, R = E.route = feRoute(start, E.camp);
        E.camp = { x: R.end.x, y: R.end.y };
        E.trail = Array.from({ length: n }, (_, i) => {
            return R.on(R.len * (i + 1) / (n + 1));
        });
        E.steps = Array.from({ length: Math.floor(E.trail[n - 1].s / FE_PRINT_GAP) }, (_, i) => R.on((i + 1) * FE_PRINT_GAP));
        E.seenTrail = 2;
        E.phase = 'track';
        E.hostageName = NPCS[E.ev.npc]?.name || 'Con tin';
        E.home = start;
        E.ambush = [{ at: 0.45, idx: 0, done: false }];
        E.area = (x, y) => Math.hypot(x - E.camp.x, y - E.camp.y) < 520 || E.trail.some(t => Math.hypot(t.x - x, t.y - y) < 260);
    },
    tick(F, E, dt) {
        const p = F.player;
        if (E.phase === 'track') {
            /* Chạm dấu nào thì lần tiếp được từ dấu đó, kể cả khi đi tắt gặp dấu phía trước */
            for (let i = E.trail.length - 1; i >= E.seenTrail - 1; i--) {
                if (Math.hypot(p.x - E.trail[i].x, p.y - E.trail[i].y) > FE_PRINT_TOUCH) continue;
                if (i === E.trail.length - 1) { if (!E.trailEnd) F.say('Hết dấu chân. Nơi giam giữ ở ngay phía trước'); E.trailEnd = true; E.seenTrail = E.trail.length; break; }
                E.seenTrail = Math.min(E.trail.length, i + 3);
                F.say(`Thấy thêm dấu chân, đi về phía ${feDirection(p, E.trail[E.seenTrail - 1])}`);
                break;
            }
            if (Math.hypot(p.x - E.camp.x, p.y - E.camp.y) < 460) {
                E.phase = 'fight';
                E.seenTrail = E.trail.length;
                F.say('Trại của kẻ bắt cóc!');
                E.captor = feCaptain(F, E, 'captor', { x: E.camp.x, y: E.camp.y - 70 });
                feWaveList(E, 4).forEach((o, i) => feFoe(F, E, { ...o, realm: E.realm, stage: E.stage, x: E.camp.x + Math.cos(i * 1.6) * 150, y: E.camp.y + Math.sin(i * 1.6) * 90 }));
                feFoe(F, E, { spec: fePick(E.rand, E.pool), tier: 'Tinh anh', realm: E.realm, stage: E.stage, x: E.camp.x, y: E.camp.y + 120 });
            }
        }
        if (E.phase === 'fight' && !E.pending.length && !feAlive(E.foes).length) { E.phase = 'free'; F.say(`${feKeyE()}Mở cũi cứu ${E.hostageName}`); }
        if (E.phase === 'escort') {
            feLeadTick(F, E, dt);
        }
    },
    free(F, E) {
        if (E.phase !== 'free') return;
        E.phase = 'escort';
        feLeadStart(F, E, feAlly(F, E, { name: E.hostageName, role: 'escort', stat: 'escort', x: E.camp.x, y: E.camp.y + 30, look: NPCS[E.ev.npc]?.look }), E.home);
        F.ctx.fx.spawn?.('splash', E.camp.x, E.camp.y, { radius: 30, tint: '#f2e2b0' });
        F.say(`${E.hostageName} đi theo ngươi. Hãy dẫn đường về nơi an toàn`);
    },
    hud(F, E) {
        if (E.phase === 'track') return { line: `Lần dấu chân ${Math.min(E.seenTrail, E.trail.length)}/${E.trail.length}`, frac: E.seenTrail / E.trail.length * 0.3 };
        if (E.phase === 'fight') return { line: `Hạ kẻ bắt cóc (còn ${feAlive(E.foes).length})${E.captor && E.captor.state !== 'dead' ? ` · ${E.captor.name}` : ''}`, frac: 0.45 };
        if (E.phase === 'free') return { line: `${feKeyE()}Mở cũi cứu ${E.hostageName}`, frac: 0.6 };
        const h = feEscortHud(E, E.npc);
        return { line: h.line, frac: 0.6 + h.frac * 0.4 };
    },
    cands(F, E, out) { if (E.phase === 'free') out.unshift({ x: E.camp.x, y: E.camp.y, label: `Mở cũi cứu ${E.hostageName}`, run: () => this.free(F, E) }); },
    marks(E, mark) {
        if (E.phase === 'track') E.trail.slice(0, E.seenTrail).forEach(t => mark(t.x, t.y, '#ffe9b0', 2.2, 'dot'));
        if (E.phase !== 'track') mark(E.camp.x, E.camp.y, '#e06a50', 5, 'diamond');
        if (E.phase === 'escort') feEscortMarks(E, mark, E.npc);
    },
    ground(F, E, g, now) {
        const seen = E.trail[E.seenTrail - 1].s;
        E.steps.forEach((t, i) => { if (t.s <= seen + 1 && F.inView(t.x, t.y, 40)) feDrawPrint(g, t, i % 2 ? 1 : -1, 1 - (seen - t.s) / 2600); });
        if (E.phase !== 'track') fieldBlot(g, E.camp.x, E.camp.y, 200, 120, '40,20,14', 0.25);
        if (E.phase === 'escort') feDrawPath(g, E.route.pts, now);
    },
    props(F, E, push) {
        if (E.phase === 'escort') return;
        if (E.phase !== 'track') push(E.camp.x, E.camp.y, g => feDrawCage(F, g, E.camp, E.ev.npc, now => now));
    }
};

FE_KINDS.explore = {
    setup(F, E) {
        const P = scenePlaza();
        const lore = E.ev.lore || [];
        E.marks = feSpread(F, E.rand, E.ev.n, 900, p => Math.hypot(p.x - P.cx, p.y - P.cy) > P.rx + 250).map((p, i) => ({ ...p, found: false, text: lore[i] || `Một dấu tích cũ của ${LOCATIONS[E.loc].name}, chữ đã mòn gần hết.` }));
    },
    tick(F, E) {
        const p = F.player;
        E.marks.forEach((m, i) => {
            if (m.found || Math.hypot(p.x - m.x, p.y - m.y) > FE_LANDMARK.touch) return;
            m.found = true;
            m.bubbleUntil = Date.now() + 6000;
            feNote(`🗿 ${E.label} (${E.marks.filter(x => x.found).length}/${E.marks.length}): ${m.text}`);
            if (typeof playDialogue === 'function') playDialogue([['narr', m.text]]);
            F.ctx.fx.spawn?.('splash', m.x, m.y, { radius: 26, tint: '#f2d070' });
        });
        if (E.marks.every(m => m.found)) FieldEvents.succeed();
    },
    hud(F, E) {
        const n = E.marks.filter(m => m.found).length;
        const p = F.player;
        const next = E.marks.filter(m => !m.found).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        return { line: `${feSkin(E)?.mark || 'Mốc đã tìm'} ${n}/${E.marks.length}${next ? ` · gần nhất ở phía ${feDirection(p, next)}` : ''}`, frac: n / E.marks.length };
    },
    marks(E, mark) { E.marks.forEach(m => { if (m.found) mark(m.x, m.y, '#f2d070', 4.5, 'diamond'); }); },
    props(F, E, push) {
        const p = F.player;
        E.marks.forEach(m => {
            if (!m.found && Math.hypot(p.x - m.x, p.y - m.y) > FE_LANDMARK.see) return;
            push(m.x, m.y, g => {
                if (feSkin(E)) feDrawElement(g, m.x, m.y, E.ev.skin, m.found, F.now);
                else feDrawStele(g, m.x, m.y, m.found);
                if (m.found && Date.now() < m.bubbleUntil) F.bubble(g, m.x, m.y - 90, m.text);
            });
        });
    }
};

/* Việc cảm ngộ linh căn (linhcan.js) dùng lại các trò trên bản đồ, đổi hình và lời theo hành */
const FE_SKIN = {
    'Thủy': { rgb: '110,190,255', hex: '#7cc4ff', orb: 'giọt linh thủy', altar: 'đài nước', lamp: 'Khơi xoáy nước', lamps: 'Xoáy nước đang xoay', cold: 'Xoáy đầu đã tan. Khơi lại từ đầu', rune: 'Mở mạch', mark: 'Dòng nước' },
    'Hỏa': { rgb: '255,140,70', hex: '#ff9a50', orb: 'tàn lửa', altar: 'bếp lửa', lamp: 'Nhóm lò', lamps: 'Lò đang cháy', cold: 'Lò đầu đã tắt. Nhóm lại từ đầu', rune: 'Đánh thức', mark: 'Ngọn lửa' },
    'Thổ': { rgb: '214,164,96', hex: '#dba964', orb: 'nắm đất ấm', altar: 'ụ đất', lamp: 'Đánh thức mạch đất', lamps: 'Mạch đất đang rung', cold: 'Mạch đầu đã lặng. Làm lại từ đầu', rune: 'Chạm trụ', mark: 'Mạch đất' },
    'Kim': { rgb: '255,226,140', hex: '#ffe08a', orb: 'mảnh kiếm khí', altar: 'mộ kiếm', lamp: 'Gõ chuông kiếm', lamps: 'Chuông đang ngân', cold: 'Tiếng chuông đầu đã dứt. Gõ lại từ đầu', rune: 'Đưa thép qua cửa', mark: 'Kiếm khí' },
    'Mộc': { rgb: '130,214,120', hex: '#8fdc84', orb: 'giọt nhựa sống', altar: 'gốc khô', lamp: 'Gọi mầm', lamps: 'Mầm đang mở', cold: 'Mầm đầu đã khép. Gọi lại từ đầu', rune: 'Đánh thức gốc', mark: 'Mầm cây' }
};
const feSkin = E => (FE_SKIN[E.ev.skin] ? { ...FE_SKIN[E.ev.skin], ...E.ev.words } : null);

/* Vật của từng hành: xoáy nước, ngọn lửa, tảng đá có mạch, thanh kiếm cắm đất, mầm cây */
function feDrawElement(g, x, y, el, lit, now) {
    const S = FE_SKIN[el], t = now / 1000 + x * 0.01;
    g.save();
    g.translate(x, y);
    g.fillStyle = 'rgba(12,8,4,.28)';
    g.beginPath(); g.ellipse(0, 2, 26, 9, 0, 0, Math.PI * 2); g.fill();
    if (lit) fieldBlot(g, 0, -24, 54, 54, S.rgb, 0.4 + 0.08 * Math.sin(now / 200));
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(20,14,8,.85)';
    if (el === 'Thủy') {
        for (let i = 0; i < 4; i++) {
            const k = i / 4, r = 28 - i * 6;
            g.strokeStyle = lit ? `rgba(200,236,255,${0.9 - k * 0.3})` : `rgba(120,160,190,${0.6 - k * 0.3})`;
            g.lineWidth = 3.4 - i * 0.5;
            const a = t * (lit ? 3 : 0.5) + i;
            g.beginPath(); g.ellipse(0, -i * (lit ? 9 : 2), r, r * 0.38, 0, a, a + 4.6); g.stroke();
        }
    } else if (el === 'Hỏa') {
        g.fillStyle = '#4a4038';
        g.beginPath(); g.moveTo(-22, 0); g.lineTo(-17, -15); g.lineTo(17, -15); g.lineTo(22, 0); g.closePath(); g.fill(); g.stroke();
        if (lit) [['#c8341c', 17, 46], ['#f07a28', 12, 36], ['#ffd45a', 7, 24]].forEach(([c, w, h], i) => {
            const s = Math.sin(t * 7 + i) * 3;
            g.fillStyle = c;
            g.beginPath(); g.moveTo(-w, -13); g.quadraticCurveTo(-w * 1.1, -13 - h * 0.5, s, -13 - h); g.quadraticCurveTo(w * 1.1, -13 - h * 0.5, w, -13); g.closePath(); g.fill();
        });
    } else if (el === 'Thổ') {
        g.fillStyle = '#7d705c';
        g.beginPath(); g.moveTo(-28, 0); g.lineTo(-22, -26); g.lineTo(-6, -40); g.lineTo(14, -36); g.lineTo(27, -16); g.lineTo(28, 0); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#978a72';
        g.beginPath(); g.moveTo(-22, -26); g.lineTo(-6, -40); g.lineTo(14, -36); g.lineTo(2, -24); g.closePath(); g.fill();
        g.strokeStyle = lit ? '#ffd58a' : '#5d5040';
        g.lineWidth = lit ? 3 : 1.6;
        g.beginPath(); g.moveTo(-14, -2); g.lineTo(-6, -14); g.lineTo(4, -12); g.lineTo(10, -26); g.stroke();
    } else if (el === 'Kim') {
        g.rotate(0.12);
        g.fillStyle = lit ? '#f4ecd0' : '#a9a698';
        g.beginPath(); g.moveTo(0, 2); g.lineTo(-5, -8); g.lineTo(-5, -50); g.lineTo(5, -50); g.lineTo(5, -8); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#c9a046'; g.fillRect(-13, -55, 26, 5); g.strokeRect(-13, -55, 26, 5);
        g.fillStyle = '#4a3424'; g.fillRect(-3, -70, 6, 15); g.strokeRect(-3, -70, 6, 15);
    } else {
        g.fillStyle = '#7d766a';
        g.beginPath(); g.ellipse(0, -3, 24, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        const h = lit ? 40 : 18;
        g.strokeStyle = '#4f7a3a'; g.lineWidth = 3.4;
        g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(5, -8 - h * 0.5, 1 + Math.sin(t * 1.6) * 2, -8 - h); g.stroke();
        [[-1, 0.55], [1, 0.75], [-1, 1]].slice(0, lit ? 3 : 1).forEach(([s, k]) => {
            g.fillStyle = lit ? '#8fdc6c' : '#6f9a58';
            g.beginPath(); g.ellipse(s * 10, -8 - h * k, 11, 5, s * -0.5, 0, Math.PI * 2); g.fill();
        });
    }
    g.restore();
}

/* Giải đố: bia theo thứ tự, châu về đài, đèn trong hạn, câu đố ở bia đá; giải xong rương mở */
FE_KINDS.puzzle = {
    setup(F, E) {
        const fr = feFrame(F);
        E.center = fePlace(F, fr.W / 2 + (E.rand() - 0.5) * fr.W * 0.3, fr.cy, 60);
        E.solved = false;
        E.chestOpen = false;
        E.area = (x, y) => Math.hypot(x - E.center.x, y - E.center.y) < 700;
        const mode = E.ev.mode;
        if (mode === 'runes') {
            const order = E.ev.order || FE_RUNE_SYMBOLS.slice(0, 5);
            const shuffled = order.slice().sort(() => E.rand() - 0.5);
            E.runes = shuffled.map((sym, i) => {
                const a = -Math.PI / 2 + i * Math.PI * 2 / shuffled.length;
                return { ...fePlace(F, E.center.x + Math.cos(a) * 240, E.center.y + Math.sin(a) * 160, 30), sym, lit: false };
            });
            E.order = order;
            E.step = 0;
        } else if (mode === 'orbs') {
            E.altars = Array.from({ length: E.ev.n }, (_, i) => {
                const a = i * Math.PI * 2 / E.ev.n;
                return { ...fePlace(F, E.center.x + Math.cos(a) * 170, E.center.y + Math.sin(a) * 110, 30), full: false };
            });
            E.orbs = Array.from({ length: E.ev.n }, () => {
                const a = E.rand() * Math.PI * 2, d = 500 + E.rand() * 450;
                return { ...fePlace(F, E.center.x + Math.cos(a) * d, E.center.y + Math.sin(a) * d * 0.7, 30), state: 'ground' };
            });
            E.carry = null;
        } else if (mode === 'lanterns') {
            E.lanterns = Array.from({ length: E.ev.n }, () => {
                const a = E.rand() * Math.PI * 2, d = 250 + E.rand() * 450;
                return { ...fePlace(F, E.center.x + Math.cos(a) * d, E.center.y + Math.sin(a) * d * 0.7, 30), lit: false };
            });
            E.timerEnd = 0;
        } else {
            E.tablet = fePlace(F, E.center.x, E.center.y + 90, 30);
            E.retryAt = 0;
        }
    },
    punish(F, E, at) {
        feMark(F, at.x, at.y, 110, 1);
        const list = feWaveList(E, 2);
        if ((E.mistakes = (E.mistakes || 0) + 1) > 1) list.push({ spec: fePick(E.rand, E.pool), tier: 'Tinh anh' });
        if (E.pool.length) feSpawnGroup(F, E, at, list);
    },
    solve(F, E) {
        if (E.solved) return;
        E.solved = true;
        F.say(feSkin(E) ? `Khí hành ${E.ev.skin} tụ lại giữa trận` : 'Phong ấn đã mở!');
        F.ctx.fx.shake?.(4);
        F.ctx.fx.spawn?.('splash', E.center.x, E.center.y, { radius: 60, tint: '#f2d070' });
    },
    use(F, E, thing) {
        const mode = E.ev.mode;
        if (mode === 'runes') {
            if (thing.lit) return;
            if (thing.sym === E.order[E.step]) {
                thing.lit = true;
                E.step++;
                F.ctx.fx.spawn?.('splash', thing.x, thing.y, { radius: 20, tint: '#9fd4f0' });
                if (E.step >= E.order.length) this.solve(F, E);
            } else {
                E.runes.forEach(r => { r.lit = false; });
                E.step = 0;
                F.say('Sai thứ tự! Trận pháp phản phệ');
                this.punish(F, E, thing);
            }
        } else if (mode === 'orbs') {
            if (thing.state === 'ground' && !E.carry) { thing.state = 'carried'; E.carry = thing; return; }
            if (thing.full === false && E.carry) {
                thing.full = true;
                E.carry.state = 'placed';
                E.carry = null;
                F.ctx.fx.spawn?.('splash', thing.x, thing.y, { radius: 22, tint: '#e8f0ff' });
                if (E.altars.every(a => a.full)) this.solve(F, E);
            }
        } else if (mode === 'lanterns') {
            if (thing.lit) return;
            thing.lit = true;
            if (!E.timerEnd) E.timerEnd = F.now + E.ev.seconds * 1000;
            if (E.lanterns.every(l => l.lit)) { E.timerEnd = 0; this.solve(F, E); }
        } else this.ask(F, E);
    },
    ask(F, E) {
        if (F.now < E.retryAt) { F.say('Bia đá còn đang nóng, đợi một lát'); return; }
        if (typeof openWorldModal !== 'function') return;
        const opts = E.ev.options.map((o, i) => `<button class="mini-btn" onclick="fieldEventAnswer(${i})">${o}</button>`).join('');
        openWorldModal('fieldRiddleModal', `🪨 ${E.label}`, `<p>${E.ev.q}</p><div class="npc-options">${opts}</div>`);
    },
    answer(F, E, i) {
        const modal = typeof document !== 'undefined' ? document.getElementById('fieldRiddleModal') : null;
        if (modal) modal.style.display = 'none';
        if (E.solved) return;
        if (i === E.ev.answer) { this.solve(F, E); return; }
        E.retryAt = F.now + 5000;
        F.say('Sai rồi. Bia đá rung lên dữ dội');
        this.punish(F, E, E.tablet);
    },
    tick(F, E) {
        if (E.ev.mode === 'lanterns' && E.timerEnd && F.now > E.timerEnd && !E.solved) {
            E.timerEnd = 0;
            E.lanterns.forEach(l => { l.lit = false; });
            F.say(feSkin(E)?.cold || 'Đèn đầu đã nguội. Thắp lại từ đầu');
        }
    },
    hud(F, E) {
        const S = feSkin(E);
        if (E.solved) return { line: `${feKeyE()}${S ? 'Ngồi xuống giữa trận mà cảm ngộ' : 'Mở bảo rương ở giữa trận'}`, frac: 0.95 };
        const mode = E.ev.mode;
        if (mode === 'runes') return { line: `${S?.rune || 'Đánh thức bia'} ${E.step}/${E.order.length} · Gợi ý: ${E.ev.clue}`, frac: E.step / E.order.length };
        if (mode === 'orbs') { const n = E.altars.filter(a => a.full).length; return { line: `${S ? `Đã đưa ${S.orb} về ${S.altar}` : 'Châu trên đài'} ${n}/${E.altars.length}${E.carry ? ' · đang cầm một viên' : ''}`, frac: n / E.altars.length }; }
        if (mode === 'lanterns') {
            const n = E.lanterns.filter(l => l.lit).length;
            const left = E.timerEnd ? Math.max(0, Math.ceil((E.timerEnd - F.now) / 1000)) : E.ev.seconds;
            return { line: `${S?.lamps || 'Đèn đã thắp'} ${n}/${E.lanterns.length} · ${E.timerEnd ? `còn ${left}s` : `${left}s từ lúc bắt đầu`}`, frac: n / E.lanterns.length };
        }
        return { line: `${feKeyE()}Đọc câu hỏi trên bia đá`, frac: 0.3 };
    },
    things(E) {
        const mode = E.ev.mode, S = feSkin(E);
        if (mode === 'runes') return E.runes.map(r => ({ thing: r, label: `${S?.rune || 'Chạm bia'} "${r.sym}"`, ok: !r.lit }));
        if (mode === 'orbs') return [...E.orbs.filter(o => o.state === 'ground').map(o => ({ thing: o, label: S ? `Dẫn ${S.orb}` : 'Nhặt linh châu', ok: !E.carry })), ...E.altars.filter(a => !a.full).map(a => ({ thing: a, label: 'Đặt linh châu lên đài', ok: !!E.carry }))];
        if (mode === 'lanterns') return E.lanterns.map(l => ({ thing: l, label: S?.lamp || 'Thắp đèn', ok: !l.lit }));
        return [{ thing: E.tablet, label: 'Đọc bia đá', ok: true }];
    },
    cands(F, E, out) {
        if (E.solved) {
            if (!E.chestOpen) out.unshift({ x: E.center.x, y: E.center.y, label: feSkin(E) ? 'Ngồi xuống cảm ngộ' : 'Mở bảo rương', run: () => feOpenChest(F, E, E.center) });
            return;
        }
        this.things(E).forEach(t => { if (t.ok) out.unshift({ x: t.thing.x, y: t.thing.y, label: t.label, run: () => this.use(F, E, t.thing) }); });
    },
    marks(E, mark) {
        mark(E.center.x, E.center.y, '#9fd4f0', 4.5, 'diamond');
        if (E.ev.mode === 'orbs') E.orbs.forEach(o => { if (o.state === 'ground') mark(o.x, o.y, '#e8f0ff', 2.6, 'dot'); });
        if (E.ev.mode === 'lanterns') E.lanterns.forEach(l => mark(l.x, l.y, l.lit ? '#ffc860' : 'rgba(255,200,96,.45)', 2.6, 'dot'));
    },
    ground(F, E, g, now) {
        fieldBlot(g, E.center.x, E.center.y, 300, 190, '120,150,190', 0.08);
        if (E.ev.mode === 'orbs') E.altars.forEach(a => feDrawAltar(g, a, now));
    },
    props(F, E, push) {
        const mode = E.ev.mode;
        const S = feSkin(E), rgb = S?.rgb;
        if (!E.chestOpen) push(E.center.x, E.center.y, g => (S ? feDrawElement(g, E.center.x, E.center.y, E.ev.skin, E.solved, F.now) : feDrawChest(F, g, E.center, E.solved)));
        if (mode === 'runes') E.runes.forEach(r => push(r.x, r.y, g => feDrawRune(F, g, r, rgb)));
        if (mode === 'orbs') {
            E.orbs.forEach(o => { if (o.state === 'ground') push(o.x, o.y, g => feDrawOrb(g, o.x, o.y - 14, F.now, rgb)); });
            E.altars.forEach(a => { if (a.full) push(a.x, a.y + 1, g => feDrawOrb(g, a.x, a.y - 22, F.now, rgb)); });
            if (E.carry) push(F.player.y + 1, null, g => feDrawOrb(g, F.player.x, F.player.y - 110, F.now, rgb), true);
        }
        if (mode === 'lanterns') E.lanterns.forEach(l => push(l.x, l.y, g => (S ? feDrawElement(g, l.x, l.y, E.ev.skin, l.lit, F.now) : feDrawLantern(g, l, F.now))));
        if (mode === 'riddle') push(E.tablet.x, E.tablet.y, g => feDrawStele(g, E.tablet.x, E.tablet.y, E.solved));
    }
};

/* ---------- nét vẽ ---------- */
function feDrawPortal(g, x, y, now) {
    const t = now / 600;
    g.save();
    g.strokeStyle = 'rgba(168,50,42,.45)';
    g.lineWidth = 3;
    g.setLineDash([10, 12]);
    g.lineDashOffset = -t * 10;
    g.beginPath();
    g.ellipse(x, y, 70, 32, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
}

function feDrawPoint(g, pt, now) {
    g.save();
    g.fillStyle = pt.held ? 'rgba(62,90,82,.22)' : 'rgba(168,50,42,.12)';
    g.beginPath();
    g.ellipse(pt.x, pt.y, pt.r, pt.r * 0.62, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = pt.held ? 'rgba(127,208,176,.7)' : 'rgba(242,208,112,.55)';
    g.lineWidth = 2;
    g.setLineDash([16, 10]);
    g.lineDashOffset = -now / 120;
    g.stroke();
    g.setLineDash([]);
    if (!pt.held && pt.prog > 0) {
        g.strokeStyle = 'rgba(127,208,176,.95)';
        g.lineWidth = 5;
        g.beginPath();
        g.ellipse(pt.x, pt.y, pt.r + 6, pt.r * 0.62 + 4, 0, -Math.PI / 2, -Math.PI / 2 + pt.prog * Math.PI * 2);
        g.stroke();
    }
    g.strokeStyle = '#2a2622';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(pt.x, pt.y);
    g.lineTo(pt.x, pt.y - 90);
    g.stroke();
    const wave = Math.sin(now / 260) * 4;
    g.fillStyle = pt.held ? '#3e5a52' : '#a8322a';
    g.beginPath();
    g.moveTo(pt.x, pt.y - 90);
    g.quadraticCurveTo(pt.x + 24, pt.y - 86 + wave, pt.x + 46, pt.y - 80);
    g.lineTo(pt.x, pt.y - 64);
    g.closePath();
    g.fill();
    g.restore();
}

function feDrawWall(F, g, E) {
    const w = E.wall;
    if (!w || w.that) return;
    const y = w.y;
    g.save();
    g.fillStyle = 'rgba(26,23,20,.86)';
    const gapX = E.gate.x, gap = E.gate.state === 'dead' ? w.gap : 0;
    const seg = (x0, x1) => {
        if (x1 <= x0) return;
        g.fillRect(x0, y - w.half, x1 - x0, w.half * 2);
        g.fillStyle = 'rgba(60,54,46,.9)';
        for (let x = x0; x < x1 - 20; x += 36) g.fillRect(x, y - w.half - 14, 20, 14);
        g.fillStyle = 'rgba(26,23,20,.86)';
    };
    const x0 = Math.max(0, F.cam.x - 60), x1 = Math.min(F.W, F.cam.x + F.viewWorldW + 60);
    if (gap) { seg(x0, Math.min(x1, gapX - gap)); seg(Math.max(x0, gapX + gap), x1); } else seg(x0, x1);
    g.restore();
}

function feDrawPath(g, path, now) {
    g.save();
    g.strokeStyle = 'rgba(242,226,176,.25)';
    g.lineWidth = 4;
    g.setLineDash([6, 16]);
    g.lineDashOffset = -now / 60;
    g.beginPath();
    path.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.stroke();
    g.restore();
}

/* Một bước chân: đế trước, gót sau, viền sáng để không chìm vào màu đất. Dấu càng cũ càng mờ */
function feDrawPrint(g, t, side, fresh) {
    g.save();
    g.translate(t.x, t.y);
    g.rotate(t.a + Math.PI / 2);
    g.translate(side * 8, 0);
    g.scale(0.78, 0.78);
    g.globalAlpha = 0.45 + 0.5 * feClamp(fresh, 0, 1);
    for (const [grow, color] of [[2.2, 'rgba(255,238,190,.75)'], [0, '#2a1a0e']]) {
        g.fillStyle = color;
        g.beginPath(); g.ellipse(0, -5, 5.4 + grow, 8.4 + grow, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(0, 8.4, 4.2 + grow, 4.6 + grow, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
}

function feDrawAltar(g, a, now) {
    g.save();
    g.fillStyle = 'rgba(200,200,214,.5)';
    g.strokeStyle = 'rgba(26,23,20,.8)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(a.x, a.y, 30, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (!a.full) { g.strokeStyle = `rgba(232,240,255,${0.3 + 0.2 * Math.sin(now / 300)})`; g.beginPath(); g.ellipse(a.x, a.y, 38, 18, 0, 0, Math.PI * 2); g.stroke(); }
    g.restore();
}

function feDrawOrb(g, x, y, now, rgb = '210,225,255') {
    const pulse = 0.5 + 0.5 * Math.sin(now / 240);
    fieldBlot(g, x, y, 26 + pulse * 6, 26 + pulse * 6, rgb, 0.45);
    g.fillStyle = `rgb(${rgb})`;
    g.beginPath();
    g.arc(x, y, 10.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x - 2, y - 2, 5, 0, Math.PI * 2);
    g.fill();
}

function feDrawLantern(g, l, now) {
    g.save();
    g.strokeStyle = '#2a2622';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(l.x, l.y);
    g.lineTo(l.x, l.y - 70);
    g.lineTo(l.x + 18, l.y - 70);
    g.stroke();
    if (l.lit) fieldBlot(g, l.x + 18, l.y - 52, 40, 40, '255,190,90', 0.35 + 0.08 * Math.sin(now / 180));
    g.fillStyle = l.lit ? '#ffb850' : '#5a4a3a';
    g.fillRect(l.x + 10, l.y - 66, 16, 22);
    g.restore();
}

function feDrawRune(F, g, r, rgb = '150,210,240') {
    g.save();
    if (r.lit) fieldBlot(g, r.x, r.y - 50, 46, 60, rgb, 0.45);
    g.fillStyle = r.lit ? '#4a6a7a' : '#3a3630';
    g.strokeStyle = 'rgba(12,11,10,.9)';
    g.lineWidth = 2;
    g.fillRect(r.x - 14, r.y - 92, 28, 92);
    g.strokeRect(r.x - 14, r.y - 92, 28, 92);
    g.restore();
    F.label(g, r.sym, r.x, r.y - 44, r.lit ? '#cfefff' : '#c9a35a', 15, true);
}

function feDrawStele(g, x, y, lit) {
    g.save();
    g.fillStyle = lit ? '#5a5448' : '#3a3630';
    g.strokeStyle = 'rgba(12,11,10,.9)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - 22, y);
    g.lineTo(x - 20, y - 70);
    g.quadraticCurveTo(x, y - 86, x + 20, y - 70);
    g.lineTo(x + 22, y);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = lit ? 'rgba(242,208,112,.8)' : 'rgba(232,220,196,.25)';
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - 10, y - 60 + i * 12); g.lineTo(x + 10, y - 60 + i * 12); g.stroke(); }
    g.restore();
}

function feDrawChest(F, g, at, open) {
    g.save();
    if (open) fieldBlot(g, at.x, at.y - 10, 50, 40, '240,192,96', 0.3 + 0.1 * Math.sin(F.now / 200));
    g.fillStyle = '#5a3a1f';
    g.strokeStyle = '#1a1714';
    g.lineWidth = 2;
    g.fillRect(at.x - 22, at.y - 26, 44, 26);
    g.strokeRect(at.x - 22, at.y - 26, 44, 26);
    g.fillStyle = open ? '#c9a35a' : '#a8322a';
    g.fillRect(at.x - 5, at.y - 20, 10, 12);
    g.restore();
    if (!open) F.label(g, '封', at.x, at.y - 34, '#e8a0a0', 14, true);
}

function feDrawCage(F, g, at, npcKey) {
    const npc = NPCS[npcKey];
    const e = fieldPseudo(FieldEvents.pseudo, `cage:${npcKey}`, { x: at.x, y: at.y, look: npc?.look || null, name: npc?.name || '', state: 'idle', facing: Math.PI / 2 });
    if (typeof ActionFx !== 'undefined' && ActionFx.drawEntity) ActionFx.drawEntity(g, e, F.now);
    g.save();
    g.strokeStyle = 'rgba(26,23,20,.95)';
    g.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(at.x + i * 14, at.y + 6); g.lineTo(at.x + i * 14, at.y - 96); g.stroke(); }
    g.strokeRect(at.x - 34, at.y - 98, 68, 104);
    g.restore();
    F.label(g, npc?.name || '', at.x, at.y - 108, '#f2e2b0', 12, true);
}

function feDrawGate(g, e, now) {
    const frac = Math.max(0, e.hp / e.maxHp);
    const x = e.x, y = e.y;
    g.save();
    g.fillStyle = '#2a2622';
    g.fillRect(x - 80, y - 130, 160, 130);
    g.fillStyle = e.side === 'foe' ? '#4a2a1f' : '#3a3022';
    g.fillRect(x - 60, y - 104, 120, 104);
    g.strokeStyle = '#1a1714';
    g.lineWidth = 3;
    g.strokeRect(x - 60, y - 104, 120, 104);
    g.beginPath();
    g.moveTo(x, y - 104);
    g.lineTo(x, y);
    g.stroke();
    g.fillStyle = '#c9a35a';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.beginPath(); g.arc(x - 45 + c * 30, y - 80 + r * 28, 3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#1a1714';
    g.beginPath();
    g.moveTo(x - 100, y - 128);
    g.quadraticCurveTo(x, y - 170, x + 100, y - 128);
    g.lineTo(x + 86, y - 120);
    g.lineTo(x - 86, y - 120);
    g.closePath();
    g.fill();
    if (frac < 0.66) { g.strokeStyle = 'rgba(232,220,196,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 30, y - 90); g.lineTo(x - 10, y - 60); g.lineTo(x - 26, y - 30); g.stroke(); }
    if (frac < 0.33) { g.beginPath(); g.moveTo(x + 28, y - 100); g.lineTo(x + 12, y - 70); g.lineTo(x + 34, y - 40); g.stroke(); }
    g.restore();
}

function feDrawPillar(g, e, now) {
    const x = e.x, y = e.y;
    fieldBlot(g, x, y - 70, 60, 90, '120,200,170', 0.18 + 0.05 * Math.sin(now / 400));
    g.save();
    g.fillStyle = '#4a4640';
    g.strokeStyle = '#1a1714';
    g.lineWidth = 2;
    g.fillRect(x - 20, y - 140, 40, 140);
    g.strokeRect(x - 20, y - 140, 40, 140);
    g.fillStyle = '#e8dcc4';
    g.fillRect(x - 10, y - 120, 20, 50);
    g.restore();
}

function feDrawTower(g, e, now) {
    const x = e.x, y = e.y;
    const hot = e.nextShot - now < FE_TOWER.windup;
    g.save();
    g.fillStyle = '#2f2a24';
    g.strokeStyle = '#1a1714';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - 34, y);
    g.lineTo(x - 24, y - 130);
    g.lineTo(x + 24, y - 130);
    g.lineTo(x + 34, y);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#1a1714';
    g.beginPath();
    g.moveTo(x - 52, y - 128);
    g.quadraticCurveTo(x, y - 168, x + 52, y - 128);
    g.closePath();
    g.fill();
    g.fillStyle = hot ? '#ffb060' : '#7a2a1f';
    g.fillRect(x - 10, y - 112, 20, 16);
    g.restore();
    if (hot) fieldBlot(g, x, y - 104, 30, 30, '255,170,90', 0.35);
}

/* ---------- phần sống của bản đồ ---------- */
function feAmbientNpcs(F, rand) {
    const loc = LOCATIONS[F.locId];
    if (!loc || loc.seatOnly || sceneState.room || (typeof vangNguoi !== 'undefined' && vangNguoi(loc.world))) return [];
    const P = scenePlaza();
    const out = [];
    const make = (role, name, x, y, robe, extra = {}) => {
        const p = fePlace(F, x, y, 24);
        out.push({ key: `${role}${out.length}`, role, name, x: p.x, y: p.y, hx: p.x, hy: p.y, robe, look: typeof NPC_LOOK === 'function' ? NPC_LOOK(rand() < 0.7 ? 'm' : 'f', Math.floor(rand() * 6), '#1b1b22', robe, { ...extra, ringRealm: folkRing(role) }) : null, bubbleUntil: 0, facing: Math.PI / 2, ...(extra.patrol ? { patrol: { t: rand() * Math.PI * 2 } } : {}) });
    };
    /* Người gác, người bán hàng cũng là người trong vùng: vòng theo mức tu vi thường gặp ở đó */
    let folkSo = 0;
    const folkRing = role => capDan(loc, `${role}${folkSo++}`, role === 'merchant' ? 11 : 99);
    const e = P.entry;
    const name = () => `${fePick(rand, ['Lão', 'Tiểu', 'A', 'Đại'])} ${fePick(rand, ['Ngưu', 'Hổ', 'Lục', 'Thất', 'Mã', 'Khang', 'Phúc', 'Tú'])}`;
    if (loc.type === 'town' || loc.type === 'gate') {
        make('guard', `Lính gác ${name()}`, e.x - 90, e.y - 30, '#3a3a44', { weapon: 'spear', weaponColor: '#c9b27a' });
        make('guard', `Lính gác ${name()}`, e.x + 90, e.y - 30, '#3a3a44', { weapon: 'spear', weaponColor: '#c9b27a' });
        make('soldier', `Lính tuần ${name()}`, P.cx - P.rx * 0.6, P.cy, '#2f4a5a', { weapon: 'sword', weaponColor: '#c9b27a', patrol: true });
    }
    if (loc.type === 'town') {
        make('merchant', `Bán hàng rong ${name()}`, P.cx - P.rx - 60, P.cy + 80, '#8c6a3a');
        make('merchant', `Thương nhân ${name()}`, P.cx + P.rx + 60, P.cy + 60, '#6b4a8f');
    }
    if (loc.type === 'gate') make('soldier', `Lính tuần ${name()}`, P.cx + P.rx * 0.6, P.cy, '#2f4a5a', { weapon: 'spear', weaponColor: '#c9b27a', patrol: true });
    if (loc.type === 'sect') {
        make('disciple', `Đệ tử gác cổng ${name()}`, e.x - 80, e.y - 30, '#e8e4d8', { weapon: 'sword', weaponColor: '#e8e4d8' });
        make('disciple', `Đệ tử gác cổng ${name()}`, e.x + 80, e.y - 30, '#e8e4d8', { weapon: 'sword', weaponColor: '#e8e4d8' });
    }
    if ((loc.type === 'wild' || loc.type === 'dungeon') && (loc.enemies || []).length) {
        make('scout', `Thám tử ${name()}`, e.x - 260, e.y - 120, '#55524a', { weapon: 'spear', weaponColor: '#c9b27a' });
        make('scout', `Thợ săn ${name()}`, e.x - 200, e.y - 90, '#3e7d5a', { weapon: 'staff', weaponColor: '#c9b27a' });
        out.campfire = { x: e.x - 230, y: e.y - 70 };
    }
    return out;
}

function feAmbientReset(F) {
    const rand = feRand(feHash(F.locId) + 13);
    const npcs = feAmbientNpcs(F, rand);
    return {
        id: `amb_${F.locId}`, locId: F.locId, rand: Math.random, npcs, campfire: npcs.campfire || null, foes: [], allies: [], structs: [], pending: [], bands: [],
        realm: 0, stage: 0, pool: [], nextElite: F.now + feBetween(Math.random, FE_AMBIENT.eliteMs), nextBoss: F.now + feBetween(Math.random, FE_AMBIENT.bossMs), nextEvil: F.now + feBetween(Math.random, FE_AMBIENT.evilMs)
    };
}

function feZonePick(A, camp) {
    const zones = (zoneState.zones || []).filter(z => !z.guard && (!camp || z.camp));
    return zones.length ? zones[Math.floor(Math.random() * zones.length)] : null;
}

function feAmbientTick(F, A, dt) {
    const loc = LOCATIONS[F.locId];
    const p = F.player;
    A.npcs.forEach(n => {
        if (!n.patrol) return;
        n.patrol.t += dt * 0.08;
        const P = scenePlaza();
        const tx = P.cx + Math.cos(n.patrol.t) * P.rx * 0.85, ty = P.cy + Math.sin(n.patrol.t) * P.ry * 0.85;
        n.facing = Math.atan2(ty - n.y, tx - n.x);
        n.moving = Math.hypot(tx - n.x, ty - n.y) > 1;
        n.x = tx;
        n.y = ty;
    });
    A.foes = A.foes.filter(f => f.state !== 'dead' || F.now - f.deadAt < FIELD_CORPSE_MS);
    A.bands = A.bands.filter(b => !b.cleared);
    A.bands.forEach(b => feBandTick(F, b, () => { const z = feZonePick(A, false); return z ? { x: z.x, y: z.y } : { x: b.cx, y: b.cy }; }, dt));
    A.foes.forEach(e => {
        if (e.state === 'dead' || !e.roam || e.band) return;
        const r = e.roam;
        const close = Math.hypot(e.x - p.x, e.y - p.y) < FE_ROAM.notice || e.hp < e.maxHp;
        if (e.idleWander && close && F.canFight()) { e.idleWander = false; e.brain = actionNewBrain(); F.calmAt = F.now; return; }
        if (!e.idleWander && (Math.hypot(e.x - p.x, e.y - p.y) > FE_ROAM.leave || !F.canFight())) Object.assign(e, { idleWander: true, hp: e.maxHp, statuses: [], brain: actionNewBrain(), dash: null });
        if (!e.idleWander) return;
        r.wait = (r.wait || 0) - dt;
        const stuck = (e.nav?.stuck || 0) > 3;
        if (stuck || Math.hypot(r.tx - e.x, r.ty - e.y) < 8 && r.wait <= 0) {
            for (let i = 0; i < 8; i++) {
                const a = Math.random() * Math.PI * 2, d = Math.random() * r.r;
                r.tx = r.cx + Math.cos(a) * d; r.ty = r.cy + Math.sin(a) * d * 0.62;
                if (!F.blocked(r.tx, r.ty, e.r)) break;
            }
            r.wait = 1.5 + Math.random() * 3;
            if (e.nav) e.nav.stuck = 0;
        }
        const dir = actionNavDir(F, e, r.tx, r.ty, F.now, 4);
        e.vx = dir ? dir.x * FE_ROAM.speed : 0;
        e.vy = dir ? dir.y * FE_ROAM.speed : 0;
        if (Math.abs(e.vx) > 1) e.facing = e.vx < 0 ? Math.PI : 0;
    });
    if (!loc || !(loc.enemies || []).length || NO_MONSTER_WORLDS.includes(loc.world) || loc.seatOnly || sceneState.room) return;
    if (feRoom(F) < FE_AMBIENT.room) return;
    const realm = feRealm(F.locId);
    A.realm = realm.realm;
    A.stage = realm.stage;
    A.pool = (loc.enemies || []).map(e => ({ name: e.name, kind: e.kind || 'human' }));
    const alive = feAlive(A.foes);
    const announce = (e, text) => { if (!e) return; F.say(text); feNote(`📣 ${text} tại ${loc.name}.`); };
    if (F.now >= A.nextElite) {
        A.nextElite = F.now + feBetween(Math.random, FE_AMBIENT.eliteMs);
        const zone = feZonePick(A, false);
        if (zone && alive.filter(e => e.evRole === 'ambient').length < FE_AMBIENT.eliteMax) {
            const spec = fePick(Math.random, A.pool);
            const e = feFoe(F, A, { spec, role: 'ambient', name: feTitled(Math.random, spec, FE_ROLES.ambient.title), realm: A.realm, stage: A.stage, x: zone.x, y: zone.y, look: feCaptainLook(Math.random, spec.kind), roam: { cx: zone.x, cy: zone.y, r: zone.r, tx: zone.x, ty: zone.y }, reward: true });
            announce(e, `${e?.name} xuất hiện`);
        }
    }
    if (F.now >= A.nextBoss) {
        A.nextBoss = F.now + feBetween(Math.random, FE_AMBIENT.bossMs);
        const zone = feZonePick(A, true);
        if (zone && ['wild', 'dungeon', 'gate'].includes(loc.type) && !alive.some(e => e.evRole === 'fieldBoss')) {
            const spec = fePick(Math.random, A.pool);
            const e = feFoe(F, A, { spec, role: 'fieldBoss', name: feTitled(Math.random, spec, FE_ROLES.fieldBoss.title), realm: A.realm, stage: Math.min(3, A.stage + 1), x: zone.x, y: zone.y, look: feCaptainLook(Math.random, spec.kind), roam: { cx: zone.x, cy: zone.y, r: zone.r * 0.5, tx: zone.x, ty: zone.y }, reward: true });
            announce(e, `${e?.name} giáng xuống trại quái`);
        }
    }
    if (F.now >= A.nextEvil) {
        A.nextEvil = F.now + feBetween(Math.random, FE_AMBIENT.evilMs);
        const zone = feZonePick(A, false);
        if (zone && ['wild', 'dungeon'].includes(loc.type) && !A.bands.length && !vangNguoi(loc.world)) {
            A.rand = Math.random;
            const band = feBand(F, A, { x: zone.x, y: zone.y }, { reward: true });
            announce(band.members[0], `Một toán tà tu ${band.sect} đang lảng vảng`);
            A.bands.push(band);
        }
    }
}

/* ---------- điều phối ---------- */
const FieldEvents = {
    active: null,
    ambient: null,
    pseudo: new Map(),
    npcPseudo: new Map(),

    ownerOf(e) {
        if (this.active && e.fieldEvent === this.active.id) return this.active;
        if (this.ambient && e.fieldEvent === this.ambient.id) return this.ambient;
        return null;
    },

    pendingHere() {
        if (typeof state === 'undefined' || !state.questActive) return [];
        return state.questActive.map(rt => ({ rt, ev: fieldEventOf(questStep(rt)) })).filter(x => x.ev && x.ev.loc === state.location);
    },

    start(F, rt, ev) {
        const loc = LOCATIONS[ev.loc];
        const seed = feHash(`${rt.id}:${rt.step}`);
        const realm = feRealm(ev.loc);
        const E = {
            id: `ev_${++feSeq}`, kind: ev.kind, rtId: rt.id, stepIdx: rt.step, ev, loc: ev.loc, label: fieldEventLabel(ev), seed, rand: feRand(seed),
            realm: realm.realm, stage: realm.stage, pool: fePool(ev), foes: [], allies: [], structs: [], pending: [], startAt: F.now, watch: []
        };
        if (!E.pool.length) E.pool = [{ name: 'Tà Tu', kind: 'human' }];
        this.active = E;
        try { FE_KINDS[ev.kind].setup(F, E); } catch (err) { console.warn(err); this.cleanup(F, E); this.active = null; return false; }
        this.sweep(F, E);
        F.say(`${FIELD_EVENT_NAMES[ev.kind]}: ${E.label}`);
        feNote(`⚔️ Bắt đầu ${FIELD_EVENT_NAMES[ev.kind].toLowerCase()}: ${E.label} tại ${loc.name}.`);
        if (ev.start && typeof playDialogue === 'function') playDialogue(ev.start);
        F.calmAt = F.now;
        F.queueRender();
        return true;
    },

    cleanup(F, E) {
        const mine = e => e.fieldEvent === E.id;
        E.foes.concat(E.structs, E.allies).forEach(e => F.cancelVisuals?.(e));
        F.foes = F.foes.filter(e => !mine(e));
        F.allies = F.allies.filter(e => !mine(e));
    },

    finish(ok, reason) {
        const E = this.active;
        const F = typeof ActionField !== 'undefined' ? ActionField : null;
        if (!E) return;
        this.active = null;
        if (F) this.cleanup(F, E);
        if (ok) {
            F?.say(`Hoàn thành: ${E.label}`);
            feNote(`🏯 Hoàn thành ${E.label}.`);
            const rt = state.questActive.find(x => x.id === E.rtId);
            if (rt && rt.step === E.stepIdx) completeStep(rt);
        } else {
            F?.say(`Thất bại: ${reason}. Bấm Khởi sự để thử lại`);
            feNote(`💢 ${E.label} thất bại: ${reason}. Có thể thử lại.`);
            if (typeof renderAll === 'function') renderAll();
        }
    },

    succeed() { this.finish(true); },
    fail(reason) { this.finish(false, reason); },

    sweep(F, E) {
        if (!E.area || !zoneState.monsters) return;
        zoneState.monsters.slice().forEach(m => { if (!m.engaged && E.area(m.x, m.y)) zoneRemove(m); });
    },

    onEnter(F, locId) {
        if (this.active) this.finish(false, 'rời khỏi chiến trường');
        this.ambient = feAmbientReset(F);
        this.pseudo.clear();
        this.npcPseudo.clear();
    },

    onClose(F) {
        if (this.active) this.finish(false, 'rời khỏi chiến trường');
        this.ambient = null;
    },

    onPlayerDeath() {
        if (this.active) this.finish(false, 'ngươi đã trọng thương');
    },

    onKill(F, e) {
        const A = this.ambient;
        if (A && e.fieldEvent === A.id) {
            if (e.side === 'foe' && e.enemy) F.grantWin(e.enemy, e.tier === 'Boss');
            return;
        }
        const E = this.active;
        if (!E || e.fieldEvent !== E.id) return;
        if (e.evRole === 'officer') F.say(`${e.name} tử trận!`);
        if (e.title && e.side === 'foe') { F.say(`Đã hạ ${e.name}`); feNote(`⚔️ Hạ ${e.name}.`); }
        if (e.structure === 'tower') F.say(`${e.name} đã sập`);
    },

    step(F, now, dt) {
        if (!this.ambient || this.ambient.locId !== F.locId) this.ambient = feAmbientReset(F);
        try { feAmbientTick(F, this.ambient, dt); } catch (err) { console.warn(err); }
        const E = this.active;
        if (!E) return;
        const rt = state.questActive.find(x => x.id === E.rtId);
        if (!rt || rt.step !== E.stepIdx || state.location !== E.loc) { this.finish(false, 'nhiệm vụ đã đổi'); return; }
        E.structs.forEach(s => { if (s.state !== 'dead') { s.x = s.anchor.x; s.y = s.anchor.y; s.vx = s.vy = 0; } });
        if (E.wall) this.ejectWall(F, E);
        try { feWatch(F, E); } catch (err) { console.warn(err); }
        const due = E.pending.filter(q => q.at <= now);
        if (due.length) { E.pending = E.pending.filter(q => q.at > now); due.forEach(q => { try { q.fn(); } catch (err) { console.warn(err); } }); }
        if (F.stepCount % FE_SWEEP_STEPS === 0) {
            this.sweep(F, E);
            E.foes = E.foes.filter(f => f.state !== 'dead' || now - f.deadAt < FIELD_CORPSE_MS);
            F.allies = F.allies.filter(a => a.state !== 'dead' || now - a.deadAt < FE_ALLY_GONE_MS);
        }
        try { FE_KINDS[E.kind].tick(F, E, dt); } catch (err) { console.warn(err); }
    },

    /* Đổi mỗi khi có tường, cổng vỡ hay xong trận: lưới tìm đường dựa vào đây để tính lại */
    wallKey() { const E = this.active; return E?.wall ? `${E.id}:${E.gate?.state === 'dead' ? 1 : 0}` : ''; },

    wallHit(x, y, r) {
        const E = this.active;
        if (!E || !E.wall) return false;
        if (Math.abs(y - E.wall.y) >= E.wall.half + r * 0.6 || x < E.wall.x0 || x > E.wall.x1) return false;
        return !(E.gate && E.gate.state === 'dead' && Math.abs(x - E.gate.x) < E.wall.gap - r);
    },

    ejectWall(F, E) {
        const w = E.wall;
        [F.player, ...F.allies, ...F.foes].forEach(e => {
            if (!e || e.state === 'dead' || e.structure) return;
            if (!this.wallHit(e.x, e.y, e.r)) return;
            e.y = e.y < w.y ? w.y - w.half - e.r * 0.6 - 1 : w.y + w.half + e.r * 0.6 + 1;
        });
    },

    candidates(F, out) {
        const E = this.active;
        if (E) {
            const kind = FE_KINDS[E.kind];
            if (kind.cands) kind.cands(F, E, out);
            return;
        }
        if (!F.canFight() || sceneState.room) return;
        this.pendingHere().forEach(({ rt, ev }) => {
            const label = `Khởi sự: ${fieldEventLabel(ev)}`;
            const run = () => fieldEventBegin(rt.id);
            const giver = questGiver(QUEST_INDEX[rt.id]);
            const spot = sceneState.spots.find(s => s.npc && s.npc === giver && !s.mark);
            if (spot) out.unshift({ x: spot.x, y: spot.y + SCENE_NPC_FOOT, label, run });
            const b = this.banner(F);
            out.unshift({ x: b.x, y: b.y, label, run });
        });
    },

    banner(F) {
        const fr = feFrame(F);
        return fePlace(F, fr.stage.x + 220, fr.stage.y, 30);
    },

    units(F, units, now) {
        const p = F.player;
        const push = (y, x, draw) => units.push({ y, draw });
        F.allies.forEach(a => {
            if (!F.inView(a.x, a.y)) return;
            if (a.state === 'dead' && now - a.deadAt > FE_ALLY_GONE_MS) return;
            push(a.y, a.x, g => {
                F.drawEnt(g, a, now);
                if (a.state === 'dead') return;
                if (a.structure) { feBar(g, a.x, a.y - 150, 90, a.hp / a.maxHp, '#7fd0b0'); F.label(g, a.name, a.x, a.y - 158, '#a8d8c0', 13, true); return; }
                const color = a.evRole === 'escort' ? '#f2e2b0' : a.evRole === 'officer' ? '#f2d070' : '#a8d8c0';
                F.label(g, a.name, a.x, a.y - TamVoc.dau(84), color, a.evRole === 'soldier' ? 10 : 12, a.evRole !== 'soldier');
                if (a.evRole !== 'soldier') feBar(g, a.x, a.y - TamVoc.dau(78), 44, a.hp / a.maxHp, '#7fd0b0');
                if (now < a.bubbleUntil) F.bubble(g, a.x, a.y - TamVoc.dau(100), a.bubble);
            });
        });
        F.foes.forEach(e => {
            if (e.state === 'dead' || !F.inView(e.x, e.y)) return;
            if (e.structure) {
                push(e.y + 0.5, e.x, g => { feBar(g, e.x, e.y - 150, 110, e.hp / e.maxHp, '#c0503a'); F.label(g, e.name, e.x, e.y - 158, '#e8b0a0', 13, true); });
                return;
            }
            if (!e.title) return;
            push(e.y + 0.5, e.x, g => {
                const top = e.y - e.r * 3.6 - 14;
                F.label(g, e.name, e.x, top + 4, e.tier === 'Boss' ? '#ff9a7a' : '#f2c87a', 12, true);
                F.seal(g, e.x, top - 14, e.tier === 'Boss' ? '將' : '名');
            });
        });
        const A = this.ambient;
        if (A) {
            A.npcs.forEach(n => {
                if (!F.inView(n.x, n.y)) return;
                const near = Math.hypot(p.x - n.x, p.y - n.y) < 200;
                const e = fieldPseudo(this.npcPseudo, n.key, { x: n.x, y: n.y, look: n.look, name: n.name, isNpc: true, state: n.moving ? 'walk' : 'idle', facing: near && !n.patrol ? Math.atan2(p.y - n.y, p.x - n.x) : n.facing });
                push(n.y, n.x, g => {
                    F.drawEnt(g, e, now);
                    if ((near && (!F.nameOnly || F.nameOnly === n)) || Date.now() < n.bubbleUntil) F.label(g, n.name, n.x, n.y - TamVoc.dau(84), '#cfc6b0', 11);
                    if (Date.now() < n.bubbleUntil) F.bubble(g, n.x, n.y - TamVoc.dau(92), n.bubble);
                    if (n.role === 'merchant') { g.fillStyle = 'rgba(140,106,58,.8)'; g.fillRect(n.x + 22, n.y - 30, 46, 30); g.fillStyle = 'rgba(168,50,42,.85)'; g.fillRect(n.x + 18, n.y - 40, 54, 10); }
                });
            });
            if (A.campfire && F.inView(A.campfire.x, A.campfire.y)) push(A.campfire.y, A.campfire.x, g => fieldBlot(g, A.campfire.x, A.campfire.y - 10, 30, 30, '255,150,70', 0.4 + 0.1 * Math.sin(now / 120)));
        }
        const E = this.active;
        if (E && FE_KINDS[E.kind].props) FE_KINDS[E.kind].props(F, E, (x, y, draw, raw) => {
            if (raw) { units.push({ y: x, draw }); return; }
            if (F.inView(x, y, 200)) units.push({ y, draw });
        });
        if (!E && F.canFight && this.pendingHere().length) {
            const b = this.banner(F);
            if (F.inView(b.x, b.y)) push(b.y, b.x, g => feDrawBanner(F, g, b, now));
        }
    },

    drawStructure(F, g, e, now) {
        if (e.state === 'dead') { if (now - e.deadAt < FIELD_CORPSE_MS) fieldBlot(g, e.x, e.y - 30, 90, 50, '20,18,16', 0.5 * (1 - (now - e.deadAt) / FIELD_CORPSE_MS)); return; }
        if (e.structure === 'gate') feDrawGate(g, e, now);
        else if (e.structure === 'tower') feDrawTower(g, e, now);
        else feDrawPillar(g, e, now);
    },

    drawGround(F, g, now) {
        const E = this.active;
        if (!E || !FE_KINDS[E.kind].ground) return;
        try { FE_KINDS[E.kind].ground(F, E, g, now); } catch (err) { console.warn(err); }
    },

    drawHud(F) {
        const E = this.active;
        if (!E) return;
        let info;
        try { info = FE_KINDS[E.kind].hud(F, E); } catch (err) { return; }
        const q = this.goal(F), d = q && Math.hypot(q.x - F.player.x, q.y - F.player.y);
        F.hudEvent = { title: `${FIELD_EVENT_NAMES[E.kind]} · ${E.label}`, line: info.line, frac: info.frac || 0, go: q && d > 90 ? document.body.classList.contains('phone') ? `Chạm để tới: ${q.label}` : `${touchUI() ? 'Chạm' : 'Bấm'} để đi tới: ${q.label} (${feMeters(d)}, phía ${feDirection(F.player, q)})` : '' };
    },

    goal(F) {
        const E = this.active;
        if (!E || sceneState.room || OpenWorld.pocket) return null;
        try { return FE_GOALS[E.kind]?.(F, E) || null; } catch (err) { console.warn(err); return null; }
    },

    /* Tự đi tới chỗ cần tới: dấu chân cuối đã thấy, trại giam, cứ điểm gần nhất... */
    go() {
        const F = ActionField, q = this.goal(F);
        if (!this.active) return false;
        if (typeof setWorldView === 'function') setWorldView('scene');
        if (!q) { F.say('Việc này làm ngay tại chỗ'); return true; }
        if (typeof standUp === 'function') standUp();
        OpenWorld.route = null;
        OpenWorld.exact = { x: q.x, y: q.y };
        sceneState.tx = q.x;
        sceneState.ty = q.y;
        F.say(`Đang đi tới: ${q.label}`);
        return true;
    },

    drawGuide(F, g, now) {
        const q = this.goal(F);
        if (!q) return;
        if (!OpenWorld.mark) OpenMap.dots(F, g, now);
        OpenMap.beam(F, g, q.x, q.y, q.label, now, q.print ? 34 : 46);
    },

    drawArrow(F, g) {
        const q = this.goal(F);
        if (q) OpenMap.pointer(F, g, q.x, q.y, q.label);
        return !!q;
    },

    drawMinimap(F, g, dot, x0, y0, sx, sy) {
        const mark = (x, y, color, r, shape) => {
            const px = x0 + x * sx, py = y0 + y * sy;
            g.fillStyle = color;
            g.strokeStyle = color;
            if (shape === 'diamond') { g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py); g.lineTo(px, py + r); g.lineTo(px - r, py); g.closePath(); g.fill(); }
            else if (shape === 'ring') { g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.stroke(); }
            else if (shape === 'flag') { g.fillRect(px - 0.5, py - r * 1.6, 1.2, r * 1.6); g.beginPath(); g.moveTo(px + 0.7, py - r * 1.6); g.lineTo(px + r * 1.3, py - r * 1.2); g.lineTo(px + 0.7, py - r * 0.8); g.fill(); }
            else if (shape === 'area') { g.beginPath(); g.ellipse(px, py, r * sx, r * sy, 0, 0, Math.PI * 2); g.fill(); }
            else dot(x, y, color, r);
        };
        const A = this.ambient;
        if (A) {
            feAlive(A.foes).forEach(e => dot(e.x, e.y, e.evRole === 'fieldBoss' ? '#ff4a3a' : e.band ? '#b070e0' : '#f2c87a', e.evRole === 'fieldBoss' ? 4.5 : 3));
            A.npcs.forEach(n => dot(n.x, n.y, 'rgba(207,198,176,.6)', 1.4));
        }
        const E = this.active;
        if (E) {
            F.allies.forEach(a => { if (a.state !== 'dead' && !a.structure) dot(a.x, a.y, '#7fd0b0', 1.6); });
            E.foes.forEach(f => { if (f.state !== 'dead' && !f.structure) dot(f.x, f.y, '#ff7a5a', f.title ? 3.2 : 2); });
            try { FE_KINDS[E.kind].marks(E, mark); } catch (err) { console.warn(err); }
            /* Chỗ cần tới: nằm ngoài vòng bản đồ nhỏ thì ghim ở mép */
            const q = this.goal(F), m = F.minimapRing;
            if (q && m) {
                let a = x0 + q.x * sx - m.cx, b = y0 + q.y * sy - m.cy;
                const d = Math.hypot(a, b), top = m.r - 9, r = 5 + Math.sin(F.now / 220);
                if (d > top) { a *= top / d; b *= top / d; }
                g.fillStyle = '#ffd25a'; g.strokeStyle = '#3a1a08'; g.lineWidth = 1.6;
                g.beginPath(); g.moveTo(m.cx + a, m.cy + b - r); g.lineTo(m.cx + a + r, m.cy + b); g.lineTo(m.cx + a, m.cy + b + r); g.lineTo(m.cx + a - r, m.cy + b); g.closePath(); g.fill(); g.stroke();
            }
        } else if (this.pendingHere().length) {
            const b = this.banner(F);
            mark(b.x, b.y, '#a8322a', 4, 'flag');
        }
    },

    interactNpc(F) {
        const A = this.ambient;
        if (!A) return false;
        const p = F.player;
        const n = A.npcs.find(x => Math.hypot(x.x - p.x, x.y - p.y) < FE_TOUCH);
        if (!n) return false;
        n.bubble = fePick(Math.random, FE_BARKS[n.role] || FE_BARKS.guard);
        n.bubbleUntil = Date.now() + FE_BARK_MS;
        return true;
    }
};

function feBar(g, x, y, w, frac, color) {
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
    g.fillStyle = color;
    g.fillRect(x - w / 2, y, w * feClamp(frac, 0, 1), 4);
}

function feDrawBanner(F, g, b, now) {
    g.save();
    g.strokeStyle = '#2a2622';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(b.x, b.y);
    g.lineTo(b.x, b.y - 120);
    g.stroke();
    const wave = Math.sin(now / 300) * 6;
    g.fillStyle = '#a8322a';
    g.beginPath();
    g.moveTo(b.x, b.y - 120);
    g.quadraticCurveTo(b.x + 30, b.y - 112 + wave, b.x + 60, b.y - 106);
    g.lineTo(b.x + 56, b.y - 66 + wave * 0.5);
    g.quadraticCurveTo(b.x + 28, b.y - 70, b.x, b.y - 74);
    g.closePath();
    g.fill();
    g.restore();
    F.label(g, '戰', b.x + 28, b.y - 84, '#f3e6d0', 18, true);
}

/* ---------- móc vào lõi: trí khôn, va chạm tường thành, nói chuyện với lính gác ---------- */
if (typeof window !== 'undefined') {
    if (typeof actionFoeThink === 'function') {
        const baseFoeThink = actionFoeThink;
        window.actionFoeThink = function (ctx, e, dt, now) {
            if (e.structure) return feTowerThink(ctx, e, now);
            if (e.fieldEvent) {
                feAim(ctx, e);
                if (e.special && feSpecial(ctx, e, now)) return;
            }
            return baseFoeThink(ctx, e, dt, now);
        };
    }
    if (typeof actionAllyThink === 'function') {
        const baseAllyThink = actionAllyThink;
        window.actionAllyThink = function (ctx, e, dt, now) {
            if (e.structure) return actionHold(e);
            if (e.evRole === 'escort') return feEscortThink(ctx, e, dt, now);
            if (e.evRole === 'soldier' || e.evRole === 'officer') return feSoldierThink(baseAllyThink, ctx, e, dt, now);
            return baseAllyThink(ctx, e, dt, now);
        };
    }
    if (typeof ActionField !== 'undefined') {
        const baseBlocked = ActionField.blocked;
        ActionField.blocked = function (x, y, r) { return FieldEvents.wallHit(x, y, r) || baseBlocked.call(this, x, y, r); };
        const baseInteract = ActionField.interact;
        ActionField.interact = function () {
            if (this.running && !this.isPaused() && !this.nearestTarget() && FieldEvents.interactNpc(this)) return;
            return baseInteract.call(this);
        };
    }
}

/* ---------- API cho world.js ---------- */
function fieldEventBegin(rtId) {
    const rt = state.questActive.find(x => x.id === rtId);
    const ev = rt ? fieldEventOf(questStep(rt)) : null;
    if (!ev) return false;
    const E = FieldEvents.active;
    if (E) {
        if (E.rtId === rtId) return FieldEvents.go();
        showToast(`Đang dở: ${E.label}.`, 'warn');
        return false;
    }
    if (state.location !== ev.loc) { travelTo(ev.loc); return false; }
    if (!requireFree()) return false;
    const loc = LOCATIONS[ev.loc];
    if (loc.seatOnly || typeof ActionField === 'undefined') { showToast('Nơi này không đủ rộng để bày trận.', 'warn'); return false; }
    if (!ActionField.running || ActionField.locId !== ev.loc) {
        if (typeof setWorldView === 'function') setWorldView('scene');
        if (typeof actionFieldOpen === 'function') actionFieldOpen(ev.loc);
    }
    if (!ActionField.running || ActionField.locId !== ev.loc || ActionField.isPaused()) { showToast('Hãy trở lại bản đồ rồi khởi sự.', 'warn'); return false; }
    if (!ActionField.canFight()) { showToast(ActionField.statusNote() || 'Chưa thể khởi sự.', 'warn'); return false; }
    return FieldEvents.start(ActionField, rt, ev);
}

function fieldEventRunning(rtId) {
    return !!FieldEvents.active && FieldEvents.active.rtId === rtId;
}

function fieldEventStepText(rt, ev) {
    const E = FieldEvents.active;
    const where = LOCATIONS[ev.loc].name;
    if (E && E.rtId === rt.id && typeof ActionField !== 'undefined') {
        try { return `${E.label}: ${FE_KINDS[E.kind].hud(ActionField, E).line}`; } catch (err) { return E.label; }
    }
    const extra = { defend: ev.waves && `${ev.waves} đợt`, capture: ev.points && `${ev.points} cứ điểm`, survive: ev.seconds && `${ev.seconds} giây`, evil: ev.bands && `${ev.bands} toán`, explore: ev.n && `${ev.n} mốc` }[ev.kind];
    return `${fieldEventLabel(ev)} tại ${where}${extra ? ` (${extra})` : ''}`;
}

function fieldEventAnswer(i) {
    const E = FieldEvents.active;
    if (!E || E.kind !== 'puzzle' || typeof ActionField === 'undefined') return;
    FE_KINDS.puzzle.answer(ActionField, E, i);
}

if (typeof window !== 'undefined') Object.assign(window, { FieldEvents, fieldEventBegin, fieldEventRunning, fieldEventStepText, fieldEventAnswer });
