/* ===========================================================
   BÃI QUÁI LIỀN MẠCH — bản đồ rộng, camera theo người chơi, đánh ngay tại chỗ.
   Dùng chung lõi sàn đấu (ActionArena) nhưng chạy như thế giới thường trực:
   quái gần mới dựng thực thể, mỗi con hạ được thưởng như một trận săn.
=========================================================== */
const FIELD_VIEW_H = 860;
const FIELD_VIEW_MIN = 560;
const FIELD_VIEW_MIN_W = 620;
const FIELD_TAP_PX = 28;
const FIELD_LABEL_MIN = 13;
const FIELD_HUD_H = 720;
const FIELD_HUD_SCALE = [0.62, 1.6];
const FIELD_DPR_MAX = 1.5;
const FIELD_TOP = 16;
const FIELD_WAKE_R = 1250;
const FIELD_SLEEP_R = 1600;
const FIELD_TARGET_R = 700;
const FIELD_NOTICE_R = 290;
const FIELD_LEASH = 320;
/* Vùng an toàn: sân chung quanh lối vào (bao cả các điểm chức năng) và từng điểm lẻ ở xa. Quái tới gần vòng thì quên đuổi */
const FIELD_SAFE = { rx: 880, ry: 540, up: 555, spotR: 230, flat: 0.62, edge: 45, restMs: 1500, seeR: 420 };
const FIELD_BUILD_PER_STEP = 3;
const FIELD_CORPSE_MS = 1500;
const FIELD_RESPAWN_MS = 1800;
const FIELD_RESPAWN_SHIELD_MS = 2500;
const FIELD_CALM_MS = 4000;
const FIELD_REGEN = 0.05;
const FIELD_QI_CALM = 18;
const FIELD_RENDER_MS = 500;
const FIELD_SIG_MS = 1000;
const FIELD_HP_SYNC_MS = 250;
const FIELD_NEAR_EVERY = 6;
const FIELD_INTERACT_R = 90;
const FIELD_CLICK_R = 46;
const FIELD_CULL_PAD = 220;
const FIELD_LABEL_R = 320;
const FIELD_BOSS_REACH = 150;
const FIELD_TELEPORT_MS = 900;
const FIELD_REWARD_MAX = 3;
const FIELD_DROP = { lb: 0.06, lbElite: 0.35, gem: 0.09, gemElite: 0.15, bossChoice: 0.6, bossGem: 0.15 };
const FIELD_LOOT_BUCKET_MS = 3 * 3600 * 1000;
const FIELD_LOOT_AREA = 420000;
const FIELD_LOOT_MAX = 110;
const FIELD_LOOT_HIDDEN = 0.35;
const FIELD_LOOT_SEE_R = 190;
const FIELD_LOOT_PICK_R = 36;
const FIELD_LOOT_TRIES = 30;
const FIELD_CHESTS = { town: 0, sect: 1, gate: 2, wild: 3, dungeon: 3 };
const FIELD_CHEST_GUARD = { r: 170, size: 1, sizeExtra: 1 };
const FIELD_LOOT_KINDS = [['herb', 26], ['ore', 16], ['gold', 30], ['gem', 8], ['scroll', 6], ['lore', 8]];
const FIELD_LOOT_LOOK = {
    herb: { icon: '🌿', color: '#9fcf86', name: 'Linh thảo' }, ore: { icon: '🪨', color: '#b8b2a4', name: 'Khoáng thạch' },
    gold: { icon: '💰', color: '#e2c27a', name: 'Túi linh thạch' }, gem: { icon: '💎', color: '#9fd4f0', name: 'Linh ngọc' },
    scroll: { icon: '📜', color: '#e8d6a8', name: 'Quyển pháp bảo' }, lore: { icon: '📖', color: '#d8c8f0', name: 'Bút ký cổ' },
    chest: { icon: '🎁', color: '#f0c060', name: 'Bảo rương' }
};
const FIELD_CHUNK = 420;
const FIELD_CHUNK_CACHE = 500;
const FIELD_BG_STEP = 64;
const FIELD_FONT = "'Be Vietnam Pro', sans-serif";
const FIELD_CAM_EASE = 7;
const FIELD_CAM_LEAD = 0.18;
const FIELD_CAM_LEAD_MAX = 320;
const FIELD_CAM_SNAP = 900;
const FIELD_MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

/* ---------- vật phẩm nhặt được: vị trí theo hạt giống nơi chốn và khung giờ ---------- */
const fieldLootCache = new Map();

function fieldLootBucket() {
    return Math.floor(Date.now() / FIELD_LOOT_BUCKET_MS);
}

function fieldLootRecord(locId) {
    state.fieldLoot = state.fieldLoot || {};
    const bucket = fieldLootBucket();
    let rec = state.fieldLoot[locId];
    if (!rec || rec.bucket !== bucket) rec = state.fieldLoot[locId] = { bucket, taken: [] };
    return rec;
}

function fieldLootTaken(locId, id) {
    return fieldLootRecord(locId).taken.includes(id);
}

function fieldPick(rand, table) {
    const total = table.reduce((sum, [, w]) => sum + w, 0);
    let roll = rand() * total;
    for (const [kind, w] of table) { roll -= w; if (roll <= 0) return kind; }
    return table[0][0];
}

function fieldLootFree(p, loc, list, clear) {
    if (p.x < 120 || p.y < 120 || p.x > SCENE_W - 120 || p.y > SCENE_H - 120) return false;
    if (typeof sceneDecorHit === 'function' && sceneDecorHit(p.x, p.y, 26)) return false;
    if (typeof zonePlazaClear === 'function' && !zonePlazaClear(p, clear, loc)) return false;
    return list.every(o => Math.hypot(o.x - p.x, o.y - p.y) > clear);
}

function fieldLootPlace(locId) {
    const loc = LOCATIONS[locId];
    if (!loc || loc.seatOnly || sceneState.room || locId !== state.location) return [];
    const bucket = fieldLootBucket();
    const key = `${locId}|${bucket}|${SCENE_W}x${SCENE_H}`;
    if (fieldLootCache.has(key)) return fieldLootCache.get(key);
    const rand = zoneRand(zoneSeed(locId) * 31 + bucket * 7919);
    const list = [];
    const chests = FIELD_CHESTS[loc.type] ?? 1;
    for (let i = 0; i < chests; i++) {
        for (let t = 0; t < FIELD_LOOT_TRIES; t++) {
            const p = { x: rand() * SCENE_W, y: rand() * SCENE_H };
            if (!fieldLootFree(p, loc, list, FIELD_CHEST_GUARD.r * 2)) continue;
            const id = `chest${i}`;
            list.push({ id, kind: 'chest', x: p.x, y: p.y, hidden: false, chest: true, guard: `${locId}_guard_${id}_${bucket}`, guardSize: FIELD_CHEST_GUARD.size + Math.floor(rand() * (FIELD_CHEST_GUARD.sizeExtra + 1)) });
            break;
        }
    }
    const count = Math.min(FIELD_LOOT_MAX, Math.round(SCENE_W * SCENE_H / FIELD_LOOT_AREA));
    for (let i = 0; i < count; i++) {
        for (let t = 0; t < FIELD_LOOT_TRIES; t++) {
            const p = { x: rand() * SCENE_W, y: rand() * SCENE_H };
            if (!fieldLootFree(p, loc, list, 90)) continue;
            list.push({ id: `l${i}`, kind: fieldPick(rand, FIELD_LOOT_KINDS), x: p.x, y: p.y, hidden: rand() < FIELD_LOOT_HIDDEN, chest: false });
            break;
        }
    }
    if (fieldLootCache.size > 8) fieldLootCache.clear();
    fieldLootCache.set(key, list);
    return list;
}

function actionFieldGuardZones(locId) {
    return fieldLootPlace(locId)
        .filter(it => it.chest && !fieldLootTaken(locId, it.id))
        .map(it => ({ id: it.guard, x: it.x, y: it.y, r: FIELD_CHEST_GUARD.r, size: it.guardSize, guard: it.id }));
}

function actionFieldLootKey(locId) {
    const loc = LOCATIONS[locId];
    return loc && !loc.seatOnly ? String(fieldLootBucket()) : '';
}

function fieldLootRealm(loc) {
    const low = loc.minR || 0, high = loc.maxR ?? low;
    return Math.max(low, Math.min(high, state.realmIndex || 0));
}

function fieldGrantMaterial(loc, realm, n) {
    const world = loc.world;
    const amount = typeof materialYield === 'function' ? materialYield(realm, n) : n;
    state.mats = state.mats || {};
    state.mats[world] = (state.mats[world] || 0) + amount;
    return `${amount} ${typeof MATERIAL_NAMES !== 'undefined' && MATERIAL_NAMES[world] || 'nguyên liệu'}`;
}

function fieldGrantGold(realm, mult) {
    const gold = Math.max(1, Math.floor((typeof goldRef === 'function' ? goldRef(realm) : 60) * mult));
    state.gold = (state.gold || 0) + gold;
    return gold;
}

function fieldFmt(n) {
    return typeof formatNumber === 'function' ? formatNumber(n) : String(n);
}

/* Trả về chữ ngắn để hiện nổi trên đầu */
function fieldGrantLoot(item, loc) {
    const realm = fieldLootRealm(loc);
    const say = text => { if (typeof log === 'function') log(text); };
    if (item.kind === 'herb' || item.kind === 'ore') {
        const got = fieldGrantMaterial(loc, realm, item.kind === 'ore' ? 2 : 1);
        say(`${FIELD_LOOT_LOOK[item.kind].icon} Nhặt được ${got}.`);
        return `+${got}`;
    }
    if (item.kind === 'gem' && typeof grantGemDrop === 'function') return grantGemDrop({ source: 'Nhặt được' }) ? '💎' : '';
    if (item.kind === 'scroll' && typeof grantLinhBaoDrop === 'function') return grantLinhBaoDrop({ source: 'Nhặt được' }) ? '📜' : '';
    if (item.kind === 'lore' && typeof learnIntel === 'function') {
        const known = state.intel || [];
        const pool = Object.values(LOCATIONS).filter(l => l.world === loc.world && l.id !== loc.id && !known.includes(l.id));
        if (pool.length) {
            const target = pool[Math.floor(Math.random() * pool.length)];
            learnIntel(target.id);
            say(`📖 Nhặt được bút ký cổ ghi chép về ${target.name} — Địa Chí đã ghi thêm.`);
            return `📖 ${target.name}`;
        }
    }
    if (item.kind === 'chest') {
        const gold = fieldGrantGold(realm, 2 + Math.random());
        const got = fieldGrantMaterial(loc, realm, 3);
        say(`🎁 Mở bảo rương: +${fieldFmt(gold)} linh thạch, ${got}.`);
        if (luckHit(0.6) && typeof grantLinhBaoDrop === 'function') grantLinhBaoDrop({ source: 'Bảo rương' });
        if (luckHit(0.5) && typeof grantGemDrop === 'function') grantGemDrop({ source: 'Bảo rương' });
        phuDrop('chest');
        return '🎁';
    }
    const gold = fieldGrantGold(realm, 0.4 + Math.random() * 0.6);
    say(`💰 Nhặt được túi ${fieldFmt(gold)} linh thạch.`);
    return `+${fieldFmt(gold)}`;
}

/* ---------- nét vẽ dựng sẵn ---------- */
const fieldSpriteCache = new Map();

function fieldRand(seed) {
    return typeof zoneRand === 'function' ? zoneRand(seed) : (() => { let v = seed % 2147483647 || 1; return () => (v = (v * 16807) % 2147483647) / 2147483647; })();
}

function fieldBlot(g, x, y, rx, ry, color, alpha) {
    const grad = g.createRadialGradient(x, y, 0, x, y, rx);
    grad.addColorStop(0, `rgba(${color},${alpha})`);
    grad.addColorStop(0.7, `rgba(${color},${alpha * 0.45})`);
    grad.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
}

/* Cảnh vật thủy mặc: đá Thái Hồ, cụm đá rêu, tùng, trúc, mai. Vẽ gấp đôi độ phân giải rồi giữ lại */
const FIELD_DECOR_SS = 2;
const FIELD_INK = '26,22,18';

/* Ngưỡng k < 0.5 chỉ ra đá (hầm ngục nhân k với 0.5); ngoài trời thêm cây, trúc, hoa và đồ vật nhỏ: chum, đèn đá, luống thuốc, hàng rào */
function fieldDecorKind(k, wild = false, biome = null) {
    if (wild && biome) return biome.wildKinds.find(e => k <= e[1])[0];
    return k < 0.28 ? 'taihu' : k < 0.5 ? 'stones' : k < 0.72 ? 'pine' : k < 0.84 ? 'bamboo' : k < 0.93 ? 'plum' : 'willow';
}
/* Chữ khắc trên bệ đá của từng điểm tương tác, theo nhãn */
const FIELD_SPOT_GLYPHS = [[/đấu trường/i, '戰'], [/cửa hàng|chợ|đấu giá/i, '商'], [/bảng treo|nhiệm vụ/i, '任'], [/bảng|xếp hạng/i, '榜'], [/tìm quái|săn/i, '獵'], [/thám hiểm/i, '探'], [/rèn|luyện/i, '煉'], [/truyền thừa/i, '傳'],
    [/^chuyển/i, '轉'], [/^nhập|tông môn/i, '宗'], [/boss|yêu vương/i, '魔'], [/bế quan|thiền|tĩnh thất/i, '坐'], [/linh mạch/i, '脈'], [/dịch chuyển/i, '陣'], [/lên đường/i, '行'], [/hộ|thuê/i, '護'], [/linh thú|thú/i, '獸'], [/đan/i, '丹']];
/* Loại mới không có bản vẽ thủ tục: khi ảnh chưa tải thì vẽ bằng loại gần nhất */
const FIELD_DECOR_FALLBACK = {
    house: 'taihu', hall: 'taihu', gate: 'plum', willow: 'pine', spirittree: 'pine', deadtree: 'plum', snowpine: 'pine', icetree: 'plum', crag: 'taihu', basalt: 'taihu', sandrock: 'taihu', snowrock: 'taihu', crystal: 'taihu', icefall: 'taihu', icespire: 'taihu'
};

function fieldInkStroke(g, pts, w0, w1, color) {
    for (let i = 1; i < pts.length; i++) {
        const t = i / (pts.length - 1);
        g.strokeStyle = color;
        g.lineWidth = w0 + (w1 - w0) * t;
        g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
    }
}

function fieldTaihu(g, cx, by, r, rand) {
    const h = r * 2.7, w = r * 0.95;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
        const t = i / 12, a = t * Math.PI * 2;
        const rr = 1 + (rand() - 0.5) * 0.35;
        const yy = by - h * 0.5 - Math.cos(a) * h * 0.5 * rr;
        const xx = cx + Math.sin(a) * w * rr * (0.75 + 0.35 * Math.sin(t * 9 + r));
        pts.push([xx, yy]);
    }
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i];
        g.quadraticCurveTo(p0[0] + (rand() - 0.5) * r * 0.5, (p0[1] + p1[1]) / 2, p1[0], p1[1]);
    }
    g.closePath();
    const grad = g.createLinearGradient(cx - w, by - h, cx + w, by);
    grad.addColorStop(0, '#c9c3b2'); grad.addColorStop(0.5, '#9d978a'); grad.addColorStop(1, '#5f5a50');
    g.fillStyle = grad; g.fill();
    g.strokeStyle = `rgba(${FIELD_INK},.95)`; g.lineWidth = Math.max(1.6, r * 0.09); g.stroke();
    g.save(); g.clip();
    for (let i = 0; i < 9; i++) {
        const x = cx + (rand() - 0.5) * w * 1.4, y = by - rand() * h;
        g.strokeStyle = `rgba(${FIELD_INK},${0.25 + rand() * 0.3})`; g.lineWidth = 0.8 + rand() * 1.2;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r * 0.3, y + r * 0.2, x + r * (0.1 + rand() * 0.4), y + r * (0.5 + rand() * 0.5)); g.stroke();
    }
    fieldBlot(g, cx + w * 0.4, by - h * 0.3, w * 0.9, h * 0.5, '40,36,30', 0.35);
    fieldBlot(g, cx - w * 0.35, by - h * 0.7, w * 0.6, h * 0.3, '240,234,220', 0.25);
    g.restore();
    const holes = 3 + Math.floor(rand() * 2);
    for (let i = 0; i < holes; i++) {
        const hx = cx + (rand() - 0.5) * w * 0.9, hy = by - h * (0.2 + rand() * 0.65), hr = r * (0.13 + rand() * 0.14);
        g.beginPath(); g.ellipse(hx, hy, hr, hr * (0.8 + rand() * 0.6), rand() * 3, 0, Math.PI * 2);
        g.fillStyle = '#3a362f'; g.fill();
        g.strokeStyle = `rgba(${FIELD_INK},.9)`; g.lineWidth = 1.2; g.stroke();
        g.beginPath(); g.arc(hx - hr * 0.2, hy + hr * 0.2, hr * 0.7, 0.2, 1.8);
        g.strokeStyle = 'rgba(220,214,198,.4)'; g.lineWidth = 1; g.stroke();
    }
    for (let i = 0; i < 10; i++) {
        g.fillStyle = `rgba(46,74,54,${0.5 + rand() * 0.4})`;
        g.beginPath(); g.arc(cx + (rand() - 0.5) * w * 1.3, by - rand() * r * 0.6 - r * 0.1, 1 + rand() * 1.6, 0, Math.PI * 2); g.fill();
    }
}

function fieldStones(g, cx, by, r, rand) {
    const list = [[0, 0, 1], [-0.8, 0.12, 0.62], [0.75, 0.15, 0.5]];
    list.sort((a, b) => a[1] - b[1]).forEach(([ox, oy, sc]) => {
        const x = cx + ox * r, y = by + oy * r - r * 0.1, rw = r * 0.95 * sc, rh = r * 0.75 * sc;
        g.beginPath();
        g.moveTo(x - rw, y);
        g.quadraticCurveTo(x - rw * 1.05, y - rh * 0.9, x - rw * 0.2, y - rh * (1.1 + rand() * 0.2));
        g.quadraticCurveTo(x + rw * 0.7, y - rh * 1.15, x + rw, y - rh * 0.3);
        g.quadraticCurveTo(x + rw * 1.02, y + rh * 0.12, x, y + rh * 0.1);
        g.closePath();
        const grad = g.createLinearGradient(x - rw, y - rh, x + rw, y);
        grad.addColorStop(0, '#bdb7a6'); grad.addColorStop(0.55, '#8e897c'); grad.addColorStop(1, '#55514a');
        g.fillStyle = grad; g.fill();
        g.strokeStyle = `rgba(${FIELD_INK},.92)`; g.lineWidth = Math.max(1.4, r * 0.08 * sc + 0.6); g.stroke();
        g.save(); g.clip();
        for (let i = 0; i < 5; i++) {
            const sx = x - rw * 0.6 + rand() * rw * 1.2, sy = y - rh * (0.3 + rand() * 0.7);
            g.strokeStyle = `rgba(${FIELD_INK},${0.3 + rand() * 0.25})`; g.lineWidth = 0.9;
            g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + rw * 0.25, sy + rh * 0.35); g.stroke();
        }
        fieldBlot(g, x - rw * 0.3, y - rh * 0.85, rw * 0.6, rh * 0.25, '62,94,66', 0.55);
        g.restore();
    });
    for (let i = 0; i < 6; i++) {
        const x = cx + (rand() - 0.5) * r * 2.2, y = by + r * 0.12;
        g.strokeStyle = `rgba(${FIELD_INK},.55)`; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - r * 0.25, x + (rand() - 0.5) * r * 0.4, y - r * 0.4); g.stroke();
    }
}

function fieldPine(g, cx, by, r, rand) {
    const H = r * 3.9, lean = (rand() - 0.5) * r * 0.9;
    const trunk = [[cx, by], [cx - r * 0.25 + lean * 0.2, by - H * 0.3], [cx + r * 0.2 + lean * 0.6, by - H * 0.6], [cx + lean, by - H * 0.88]];
    g.lineCap = 'round';
    fieldInkStroke(g, trunk, r * 0.34, r * 0.12, `rgba(${FIELD_INK},.96)`);
    fieldInkStroke(g, trunk, r * 0.2, r * 0.06, 'rgba(110,84,60,.9)');
    for (let i = 0; i < 9; i++) {
        const t = rand(), seg = Math.min(2, Math.floor(t * 3)), u = t * 3 - seg;
        const p0 = trunk[seg], p1 = trunk[seg + 1];
        const x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u;
        g.strokeStyle = `rgba(${FIELD_INK},.55)`; g.lineWidth = 1;
        g.beginPath(); g.ellipse(x + (rand() - 0.5) * r * 0.1, y, r * 0.08, r * 0.05, 0, 0, Math.PI * 2); g.stroke();
    }
    const pads = [[0.42, -1], [0.55, 1], [0.68, -1], [0.8, 1], [0.92, 0]];
    pads.forEach(([t, side], idx) => {
        const seg = Math.min(2, Math.floor(t * 3)), u = t * 3 - seg;
        const p0 = trunk[seg], p1 = trunk[seg + 1];
        const bx = p0[0] + (p1[0] - p0[0]) * u, byy = p0[1] + (p1[1] - p0[1]) * u;
        const len = r * (side ? 1.1 + rand() * 0.5 : 0.2) * (1.15 - t * 0.4);
        const ex = bx + side * len, ey = byy - r * (0.1 + rand() * 0.2);
        if (side) fieldInkStroke(g, [[bx, byy], [(bx + ex) / 2, byy - r * 0.15], [ex, ey]], r * 0.12, r * 0.05, `rgba(${FIELD_INK},.92)`);
        const pw = r * (0.95 - idx * 0.08) * (side ? 1 : 1.1), ph = r * 0.32;
        fieldBlot(g, ex, ey + ph * 0.2, pw * 1.05, ph * 1.1, '14,24,18', 0.45);
        g.beginPath(); g.ellipse(ex, ey, pw, ph, 0, Math.PI, 0); g.quadraticCurveTo(ex, ey + ph * 0.7, ex - pw, ey);
        g.fillStyle = '#26382c'; g.fill();
        g.fillStyle = '#3c5a44';
        g.beginPath(); g.ellipse(ex - pw * 0.15, ey - ph * 0.35, pw * 0.65, ph * 0.45, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(12,20,14,.75)'; g.lineWidth = 0.9;
        for (let k = 0; k < 14; k++) {
            const a = Math.PI + (k / 13) * Math.PI, nx = ex + Math.cos(a) * pw * 0.95, ny = ey + Math.sin(a) * ph * 1.05;
            g.beginPath(); g.moveTo(ex + Math.cos(a) * pw * 0.45, ey + Math.sin(a) * ph * 0.4); g.lineTo(nx, ny - 1.5); g.stroke();
        }
    });
    for (let i = 0; i < 4; i++) {
        g.strokeStyle = `rgba(${FIELD_INK},.5)`; g.lineWidth = 1.2;
        const x = cx + (rand() - 0.5) * r * 1.4;
        g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(x + 2, by - r * 0.3, x + (rand() - 0.5) * r * 0.5, by - r * 0.45); g.stroke();
    }
}

function fieldBamboo(g, cx, by, r, rand) {
    const n = 4 + Math.floor(rand() * 3);
    for (let i = 0; i < n; i++) {
        const x = cx + (i - (n - 1) / 2) * r * 0.42 + (rand() - 0.5) * r * 0.2;
        const H = r * (2.8 + rand() * 1.2), lean = (rand() - 0.5) * r * 0.6, w = r * (0.13 + rand() * 0.05);
        const shade = i % 2 ? '#4f6e4a' : '#3b5838';
        const nodes = 5 + Math.floor(rand() * 2);
        for (let k = 0; k < nodes; k++) {
            const t0 = k / nodes, t1 = (k + 1) / nodes;
            const x0 = x + lean * t0 * t0, y0 = by - H * t0, x1 = x + lean * t1 * t1, y1 = by - H * t1;
            g.strokeStyle = shade; g.lineWidth = w * (1 - t0 * 0.35); g.lineCap = 'butt';
            g.beginPath(); g.moveTo(x0, y0 - 1); g.lineTo(x1, y1 + 1.2); g.stroke();
            g.strokeStyle = `rgba(${FIELD_INK},.85)`; g.lineWidth = 1.2; g.lineCap = 'round';
            g.beginPath(); g.moveTo(x1 - w * 0.6, y1 + 0.6); g.quadraticCurveTo(x1, y1 - 0.8, x1 + w * 0.6, y1 + 0.6); g.stroke();
        }
        for (let k = 0; k < 3; k++) {
            const t = 0.45 + rand() * 0.5, lx = x + lean * t * t, ly = by - H * t, dir = rand() < 0.5 ? -1 : 1;
            for (let j = 0; j < 3; j++) {
                const a = dir * (0.25 + j * 0.35) + (rand() - 0.5) * 0.2, L = r * (0.55 + rand() * 0.3);
                const ex = lx + Math.cos(a) * L * dir, ey = ly + Math.sin(Math.abs(a)) * L * 0.55;
                g.fillStyle = j % 2 ? 'rgba(30,44,30,.92)' : 'rgba(22,32,24,.95)';
                g.beginPath(); g.moveTo(lx, ly);
                g.quadraticCurveTo((lx + ex) / 2, (ly + ey) / 2 - r * 0.09, ex, ey);
                g.quadraticCurveTo((lx + ex) / 2, (ly + ey) / 2 + r * 0.05, lx, ly);
                g.fill();
            }
        }
    }
}

function fieldPlum(g, cx, by, r, rand) {
    g.lineCap = 'round';
    const branch = (x, y, ang, len, w, depth) => {
        const pts = [[x, y]];
        let px = x, py = y, a = ang;
        for (let i = 0; i < 4; i++) { a += (rand() - 0.5) * 0.7; px += Math.cos(a) * len / 4; py += Math.sin(a) * len / 4; pts.push([px, py]); }
        fieldInkStroke(g, pts, w, w * 0.45, `rgba(${FIELD_INK},.95)`);
        if (depth > 0) for (let i = 0; i < 2; i++) { const p = pts[2 + i]; branch(p[0], p[1], a + (i ? 0.7 : -0.8) + (rand() - 0.5) * 0.3, len * 0.6, w * 0.55, depth - 1); }
        for (let i = 0; i < 3; i++) {
            const p = pts[1 + Math.floor(rand() * 4)], fx = p[0] + (rand() - 0.5) * 4, fy = p[1] + (rand() - 0.5) * 4, sc = 0.8 + rand() * 0.6;
            g.fillStyle = 'rgba(204,64,58,.92)';
            for (let k = 0; k < 5; k++) { const aa = k * 1.2566 + fx; g.beginPath(); g.arc(fx + Math.cos(aa) * 1.9 * sc, fy + Math.sin(aa) * 1.9 * sc, 1.5 * sc, 0, Math.PI * 2); g.fill(); }
            g.fillStyle = 'rgba(250,214,130,.95)'; g.beginPath(); g.arc(fx, fy, 0.8 * sc, 0, Math.PI * 2); g.fill();
        }
    };
    branch(cx, by, -Math.PI / 2 + (rand() - 0.5) * 0.3, r * 2.1, r * 0.3, 2);
    for (let i = 0; i < 6; i++) {
        g.fillStyle = 'rgba(204,64,58,.5)';
        g.beginPath(); g.ellipse(cx + (rand() - 0.5) * r * 2.4, by + (rand() - 0.3) * r * 0.4, 1.8, 1, rand() * 3, 0, Math.PI * 2); g.fill();
    }
}

function fieldDecorSprite(d) {
    let kind = d.kind || fieldDecorKind(d.k, d.wild, typeof sceneryBiome === 'function' ? sceneryBiome(ActionField.locId) : null);
    const r = Math.round(d.r / 4) * 4;
    const v = Math.floor(d.k * 40) % 6;
    const art = typeof MapArt !== 'undefined' ? MapArt.sprite(kind, v) : null;
    if (!art && !['taihu', 'stones', 'pine', 'bamboo', 'plum'].includes(kind)) kind = FIELD_DECOR_FALLBACK[kind] || 'stones';
    const filter = art && typeof sceneryFilter === 'function' ? sceneryFilter(kind, sceneryBiome(ActionField.locId)) : '';
    const key = `${kind}${r}:${v}:${art ? 1 : 0}:${filter}`;
    let c = fieldSpriteCache.get(key);
    if (c) return c;
    if (art) return fieldArtSprite(key, kind, r, art, filter);
    const dims = { taihu: [2.6, 3.4], stones: [3, 2.2], pine: [3.6, 4.6], bamboo: [3.4, 4.6], plum: [3.6, 3.6] }[kind];
    const R = r * { taihu: 1.25, stones: 1.1, pine: 1.4, bamboo: 1.3, plum: 1.35 }[kind];
    const w = Math.ceil(R * dims[0]), h = Math.ceil(R * dims[1]);
    c = document.createElement('canvas');
    c.width = w * FIELD_DECOR_SS;
    c.height = h * FIELD_DECOR_SS;
    c.dw = w; c.dh = h; c.sway = kind === 'pine' || kind === 'bamboo' || kind === 'plum';
    const g = c.getContext('2d');
    g.scale(FIELD_DECOR_SS, FIELD_DECOR_SS);
    const rand = fieldRand(r * 131 + v * 17 + kind.length * 7);
    const cx = w / 2, by = h - r * 0.45;
    fieldBlot(g, cx + R * 0.25, by, R * 1.25, R * 0.38, '14,10,6', 0.42);
    ({ taihu: fieldTaihu, stones: fieldStones, pine: fieldPine, bamboo: fieldBamboo, plum: fieldPlum })[kind](g, cx, by, R, rand);
    if (fieldSpriteCache.size > 160) fieldSpriteCache.clear();
    fieldSpriteCache.set(key, c);
    return c;
}

/* Sprite vẽ tay sẵn: cùng gốc đặt chân như bản thủ tục, có bóng đổ mềm dưới gốc. H = chiều cao ảnh theo R, R = bán kính vẽ theo r va chạm */
const FIELD_ART_H = { taihu: 2.7, stones: 1.9, crag: 2.6, basalt: 2.6, sandrock: 2.6, snowrock: 2.6, crystal: 2.4, pine: 5.6, bamboo: 5.8, plum: 5.4, willow: 5.8, deadtree: 5.4, snowpine: 5.6, icetree: 5.2, fern: 2.1, shrub: 1.9, log: 1.4 };
const FIELD_ART_R = { taihu: 1.3, stones: 1.15, crag: 1.3, basalt: 1.3, sandrock: 1.3, snowrock: 1.3, crystal: 1.1, pine: 1.4, bamboo: 1.25, plum: 1.35, willow: 1.45, deadtree: 1.35, snowpine: 1.4, icetree: 1.35, fern: 1, shrub: 1.25, log: 1.5 };
function fieldArtSprite(key, kind, r, art, filter = '') {
    const R = r * (FIELD_ART_R[kind] || 1.2);
    const ih = Math.ceil(R * (FIELD_ART_H[kind] || 2)), iw = Math.ceil(ih * art.naturalWidth / art.naturalHeight);
    const w = Math.max(iw, Math.ceil(R * 2.6)), h = ih + Math.ceil(r * 0.6);
    const c = document.createElement('canvas');
    c.width = w * FIELD_DECOR_SS; c.height = h * FIELD_DECOR_SS;
    c.dw = w; c.dh = h; c.sway = ['pine', 'bamboo', 'plum', 'willow', 'snowpine', 'fern'].includes(kind);
    const g = c.getContext('2d');
    g.scale(FIELD_DECOR_SS, FIELD_DECOR_SS);
    const by = h - r * 0.45;
    sceneryShadow(g, w / 2 + R * 0.16, by, Math.min(w, R * 2.7), R * 0.86, 0.55);
    g.imageSmoothingQuality = 'high';
    if (filter) g.filter = filter;
    g.drawImage(art, (w - iw) / 2, by + R * 0.12 - ih, iw, ih);
    if (fieldSpriteCache.size > 160) fieldSpriteCache.clear();
    fieldSpriteCache.set(key, c);
    return c;
}

function fieldPseudo(map, key, props) {
    let e = map.get(key);
    if (!e) {
        e = { id: `pseudo_${key}`, r: 18, side: 'player', state: 'idle', facing: Math.PI / 2, flip: 1, statuses: [], hp: 1, maxHp: 1, elements: [], anim: { name: 'idle', t: 0 }, cooldowns: {} };
        map.set(key, e);
    }
    Object.assign(e, props);
    e.flip = Math.cos(e.facing) < 0 ? -1 : 1;
    return e;
}

/* ===========================================================
   ActionField — kế thừa lõi mô phỏng của ActionArena
=========================================================== */
const ActionField = Object.assign(Object.create(ActionArena), {
    instance: false,
    running: false,
    stub: null,
    onEnd: null,
    enemy: null,
    pvp: false,
    remotePvp: false,
    locId: null,
    canvas: null,
    g: null,

    open(locId = state.location) {
        if (typeof document === 'undefined' || !state.root?.elements) return false;
        if (locId !== state.location) return false;
        if (this.running && this.locId === locId) return true;
        if (!this.running) {
            this.mount();
            this.running = true;
            this.last = actionNow();
            this.raf = requestAnimationFrame(() => this.frame());
        }
        this.enter(locId);
        return true;
    },

    enter(locId) {
        this.bossTrip = null;
        if (typeof sceneState !== 'undefined' && sceneState.locId !== locId && typeof enterScene === 'function') enterScene();
        this.locId = locId;
        this.W = SCENE_W;
        this.H = SCENE_H;
        this.top = FIELD_TOP;
        OpenWorld.bounds(this);
        this.foes = [];
        this.allies = [];
        this.projectiles = [];
        this.projPool = [];
        this.hitStopUntil = 0;
        this.camReady = false;
        this.areas = [];
        this.floats = [];
        this.msg = null;
        this.endResult = null;
        const touch = this.input?.touch || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
        this.input = { keys: new Set(), aim: { x: sceneState.x, y: sceneState.y - 40 }, attackHeld: false, queue: [], touch, stickId: null, stick: { x: 0, y: 0 }, attackId: null };
        this.mouse = null;
        this.cam = { x: 0, y: 0 };
        this.now = actionNow();
        this.last = this.now;
        this.acc = 0;
        this.startAt = this.hintShown ? -Infinity : this.now;
        this.hintShown = true;
        this.stepCount = 0;
        this.player = this.buildPlayer();
        Object.assign(this.player, { x: sceneState.x, y: sceneState.y, facing: -Math.PI / 2 });
        this.ctx = this.makeCtx();
        this.syncPos();
        this.syncedHp = state.hp;
        this.syncedMax = state.totalMaxHp;
        this.safeCache = null;
        this.deadAt = 0;
        this.calmAt = -Infinity;
        this.pendingRewards = 0;
        this.near = null;
        this.livingCache = [];
        this.loot = fieldLootPlace(locId);
        this.seen = new Set();
        this.chunks = new Map();
        if (typeof SceneryGround !== 'undefined') SceneryGround.reset();
        if (owOn()) OpenGround.clear();
        this.npcEnts = new Map();
        this.peerEnts = new Map();
        this.bossEnts = new Map();
        this.minimapBg = null;
        this.paths = this.buildPaths();
        this.sigAt = this.now;
        this.hpAt = this.now;
        if (zoneState.locId !== locId) actionZonesReset();
        zoneState.monsters.forEach(m => { m.ent = null; m.engaged = false; m.noEnt = false; });
        zoneState.bosses.forEach(b => { b.fighting = false; });
        if (typeof ActionFx !== 'undefined' && typeof ActionFx.reset === 'function') ActionFx.reset();
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.beginBattle === 'function') ActionSkills.beginBattle(this.ctx);
        this.wasPaused = false;
        if (typeof FieldEvents !== 'undefined') FieldEvents.onEnter(this, locId);
    },

    close() {
        if (!this.running) return;
        this.bossTrip = null;
        if (typeof FieldEvents !== 'undefined') FieldEvents.onClose(this);
        this.running = false;
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = null;
        if (this.renderTimer) clearTimeout(this.renderTimer);
        this.renderTimer = null;
        this.unmount();
        this.foes = [];
        this.projectiles = [];
        this.areas = [];
        zoneState.monsters.forEach(m => { m.ent = null; m.engaged = false; });
        if (!ActionArena.running && typeof ActionSkills !== 'undefined' && typeof ActionSkills.endBattle === 'function') ActionSkills.endBattle();
        this.locId = null;
    },

    /* ---------- người chơi ---------- */
    statSig() {
        return [danSig(), state.totalPower, state.totalDef, state.totalMaxHp, state.realmIndex, state.realmStage, state.daoPath, state.root?.rank,
            (state.board || []).join(','), totalLuck().toFixed(2), state.race, JSON.stringify(typeof playerLook === 'function' ? playerLook() : null)].join('|');
    },

    buildPlayer() {
        const base = actionPlayerCombatant();
        if (typeof lbApplyTeamBonds === 'function' && typeof lbBuildPlayerCombatant === 'function') lbApplyTeamBonds([base]);
        const p = actionPlayerEntity(base);
        p.hp = Math.max(1, Math.min(p.maxHp, state.hp || p.maxHp));
        this.sig = this.statSig();
        return p;
    },

    replacePlayer(next) {
        const old = this.player;
        if (old) this.cancelHold();
        if (old) {
            const share = old.maxHp > 0 ? old.hp / old.maxHp : 1;
            Object.assign(next, { x: old.x, y: old.y, facing: old.facing, hp: Math.max(1, Math.min(next.maxHp, Math.round(next.maxHp * share))), shield: old.shield, shieldUntil: old.shieldUntil, qi: Math.min(next.qiMax, old.qi), stamina: Math.min(next.staminaMax, old.stamina), cooldowns: old.cooldowns, statuses: old.statuses.filter(s => s.until > this.now), flying: old.flying, flyState: old.flyState });
        }
        this.player = next;
        if (this.ctx) this.ctx.player = next;
        this.foes.forEach(f => { if (f.brain && f.brain.target === old) f.brain.target = next; });
    },

    syncPos() {
        sceneState.x = this.player.x;
        sceneState.y = this.player.y;
        this.sx = sceneState.x;
        this.sy = sceneState.y;
    },

    syncFromScene() {
        const p = this.player;
        if (Math.abs(sceneState.x - this.sx) > 0.5 || Math.abs(sceneState.y - this.sy) > 0.5) {
            p.x = sceneState.x;
            p.y = sceneState.y;
            p.dash = null;
            p.px = p.x;
            p.py = p.y;
            this.sx = p.x;
            this.sy = p.y;
            this.camReady = false;
            this.disengageAll();
        }
        /* Mức tối đa vừa đổi (mặc, tháo đồ, đột phá): giữ tỉ lệ máu đang có, đầy thì vẫn đầy; mức mới nhận ở afterStep */
        const newMax = this.syncedMax != null && state.totalMaxHp !== this.syncedMax;
        this.syncedMax = state.totalMaxHp;
        if (newMax) this.sigAt = -Infinity;
        if (state.hp !== this.syncedHp && p.state !== 'dead' && !this.deadAt) {
            if (!newMax) p.hp = Math.max(1, Math.min(p.maxHp, state.hp || 1));
            else if (state.hp >= state.totalMaxHp) p.hp = p.maxHp;
            this.syncedHp = state.hp;
        }
    },

    canFight() {
        if (state.activity || state.autoTrain || state.dead || window._battleActive) return false;
        if (typeof coop !== 'undefined' && coop.helping?.started) return false;
        return this.player && this.player.state !== 'dead' && !this.deadAt;
    },

    /* Đang độ kiếp thì ghim tại chỗ: không đi, không bay, không né. Báo một lần mỗi lần thử bước */
    trialLock(tried) {
        const locked = typeof trialActive === 'function' && !!trialActive();
        if (locked && tried && !this.trialTried) this.say('Đang độ kiếp — không thể rời đi');
        this.trialTried = locked && !!tried;
        return locked;
    },

    statusNote() {
        if (this.deadAt) return 'Trọng thương — đang được đưa về lối vào…';
        if (state.activity) return `${state.activity.label} — chưa thể giao chiến`;
        if (state.autoTrain) return 'Đang bế quan — bước đi hoặc ra đòn để đứng dậy';
        return '';
    },

    isPaused() {
        if (typeof ActionArena !== 'undefined' && ActionArena.running) return true;
        if (typeof actionTravel !== 'undefined' && actionTravel.open || OpenMap.isOpen) return true;
        if (typeof sceneState !== 'undefined' && sceneState.view === 'map') return true;
        return !this.canvas;
    },

    resume() {
        this.wasPaused = false;
        const real = actionNow();
        this.now = Math.max(this.now, real);
        this.last = real;
        this.acc = 0;
        this.projectiles = [];
        this.areas = [];
        this.cancelHold();
        this.disengageAll();
        if (this.deadAt) return;
        this.replacePlayer(this.buildPlayer());
        if (typeof ActionFx !== 'undefined' && typeof ActionFx.reset === 'function') ActionFx.reset();
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.beginBattle === 'function') ActionSkills.beginBattle(this.ctx);
    },

    /* ---------- vòng lặp ---------- */
    frame() {
        if (!this.running) return;
        this.raf = requestAnimationFrame(() => this.frame());
        const real = actionNow();
        if (state.location !== this.locId && state.root?.elements) this.enter(state.location);
        if (this.isPaused()) {
            this.wasPaused = true;
            this.last = real;
            this.acc = 0;
            return;
        }
        if (this.wasPaused) this.resume();
        if (this.bossTrip) this.returnFromBoss();
        if (real < (this.hitStopUntil || 0)) {
            this.last = real;
            this.lerpDraw(Math.min(1, this.acc / ACTION_STEP_MS));
            return;
        }
        this.acc += Math.min(250, real - this.last);
        this.last = real;
        let steps = 0;
        while (this.acc >= ACTION_STEP_MS && steps < ACTION_MAX_STEPS) {
            this.capturePrev();
            this.now += ACTION_STEP_MS;
            try { this.fieldStep(this.now, ACTION_STEP_MS / 1000); } catch (err) { console.warn(err); }
            this.acc -= ACTION_STEP_MS;
            steps++;
            if (!this.running) return;
        }
        if (steps >= ACTION_MAX_STEPS) this.acc = 0;
        this.lerpDraw(Math.min(1, this.acc / ACTION_STEP_MS));
    },

    fieldStep(now, dt) {
        this.stepCount++;
        this.syncFromScene();
        if (sceneState.room) PhuTrong.step(this, now);
        if (typeof sceneRevealNpcs === 'function' && this.player) sceneRevealNpcs(this.player.x, this.player.y);
        actionZonesUpdate(dt, true);
        this.wakeMonsters(dt);
        PhaKiep.step(this);
        const p = this.player;
        this.livingCache = this.foes.filter(f => f.state !== 'dead' && (!f.idleWander || Math.hypot(f.x - p.x, f.y - p.y) < FIELD_TARGET_R));
        this.ctx.allFoes = this.foes;
        ActionArena.step.call(this, now, dt);
        this.afterStep(now, dt);
        if (typeof FieldEvents !== 'undefined') FieldEvents.step(this, now, dt);
        OpenWorld.step(this, now, dt);
        VaDap.settle(this);
        this.ctx.allFoes = this.foes;
    },

    livingFoes() {
        return (this.livingCache || []).filter(f => f.state !== 'dead');
    },

    zoneOf(m) {
        return (zoneState.zones || []).find(z => z.id === m.zone) || null;
    },

    /* Các vòng an toàn của nơi này; điểm chức năng ở xa sân chung có vòng nhỏ riêng */
    safeRings() {
        const key = `${this.locId}|${sceneState.spots.length}`;
        if (this.safeCache?.key === key) return this.safeCache.rings;
        const S = FIELD_SAFE, plaza = scenePlaza(), rings = [];
        if (sceneIsField()) {
            rings.push({ x: plaza.cx, y: this.H - S.up, rx: S.rx, ry: S.ry });
            sceneState.spots.forEach(spot => {
                if (spot.npc || spot.hidden || spot.anchor || rings.some(r => this.ringDepth(r, spot.x, spot.y) < 1)) return;
                rings.push({ x: spot.x, y: spot.y, rx: S.spotR, ry: S.spotR * S.flat });
            });
        }
        this.safeCache = { key, rings };
        return rings;
    },

    /* Nhỏ hơn 1 là ở trong vòng */
    ringDepth(r, x, y, pad = 0) {
        return Math.hypot((x - r.x) / (r.rx + pad), (y - r.y) / (r.ry + pad));
    },

    inSafe(x, y, pad = 0) {
        return this.safeRings().some(r => this.ringDepth(r, x, y, pad) < 1);
    },

    wakeMonsters(dt) {
        const p = this.player;
        const fight = this.canFight();
        const safe = this.inSafe(p.x, p.y);
        if (safe !== this.wasSafe) {
            this.wasSafe = safe;
            if (safe && this.anyEngaged()) this.say('Vào vùng an toàn, yêu thú không đuổi theo nữa');
        }
        let built = 0;
        for (const m of zoneState.monsters) {
            const d = Math.hypot(m.x - p.x, m.y - p.y);
            if (!m.ent) {
                if (!m.noEnt && d < FIELD_WAKE_R && built < FIELD_BUILD_PER_STEP) { this.wake(m); built++; }
                continue;
            }
            const e = m.ent;
            if (e.state === 'dead') continue;
            const zone = this.zoneOf(m);
            const inLeash = !zone || Math.hypot(p.x - zone.x, p.y - zone.y) < zone.r + FIELD_LEASH;
            if (m.engaged) {
                /* Quái chạm vòng an toàn, hoặc người chơi đã vào trong và thôi ra tay, thì nó quên đuổi */
                const lost = this.inSafe(e.x, e.y, FIELD_SAFE.edge) || (safe && this.now - e.hitAt > FIELD_SAFE.restMs);
                if (!fight || d > FIELD_SLEEP_R || (!inLeash && d > FIELD_NOTICE_R) || lost) this.disengage(m);
                continue;
            }
            if (d > FIELD_SLEEP_R) { this.sleep(m); continue; }
            e.vx = (m.x - e.x) / dt;
            e.vy = (m.y - e.y) / dt;
            e.facing = m.facing < 0 ? Math.PI : 0;
            /* Quái thụ động: không thấy người là đánh, chỉ đánh trả con nào đã bị ra tay trước */
            if (fight && (e.hp < e.maxHp || e.hitAt > 0)) this.engage(m);
        }
    },

    wake(m) {
        try {
            const unit = zoneBuildUnit(m);
            const ready = zoneFinishUnit(unit, zoneHuntSeconds(1));
            const enemy = spawnEnemyPack(() => ready, 1);
            enemy.hunted = true;
            const c = typeof lbBuildEnemyCombatant === 'function' ? lbBuildEnemyCombatant(enemy) : null;
            const e = actionFoeEntity(enemy, c);
            Object.assign(e, { x: m.x, y: m.y, marker: m, enemy, idleWander: true, facing: m.facing < 0 ? Math.PI : 0 });
            m.ent = e;
            this.foes.push(e);
        } catch (err) {
            console.warn(err);
            m.noEnt = true;
        }
    },

    sleep(m) {
        const e = m.ent;
        if (e && e.castHold) this.stopFoeHold(e);
        m.ent = null;
        m.engaged = false;
        if (e) this.foes = this.foes.filter(f => f !== e);
    },

    engage(m) {
        const e = m.ent;
        if (!e || e.state === 'dead' || m.engaged) return;
        m.engaged = true;
        e.idleWander = false;
        e.brain = actionNewBrain();
        e.vx = e.vy = 0;
        this.calmAt = this.now;
    },

    disengage(m) {
        const e = m.ent;
        m.engaged = false;
        if (!e || e.state === 'dead') return;
        this.stopFoeHold(e);
        Object.assign(e, {
            idleWander: true, brain: actionNewBrain(), dash: null, hp: e.maxHp, statuses: [], shield: 0, staggerUntil: 0, stunUntil: 0,
            freezeUntil: 0, lockUntil: 0, vx: 0, vy: 0, hitAt: 0
        });
        this.cancelVisuals(e);
        const zone = this.zoneOf(m);
        if (zone) { m.tx = zone.x + (Math.random() - 0.5) * zone.r; m.ty = zone.y + (Math.random() - 0.5) * zone.r * 0.6; m.wait = 0; }
    },

    disengageAll() {
        zoneState.monsters.forEach(m => { if (m.engaged) this.disengage(m); });
    },

    anyEngaged() {
        return this.foes.some(f => f.state !== 'dead' && !f.idleWander);
    },

    afterStep(now, dt) {
        const p = this.player;
        for (const e of this.foes) {
            const m = e.marker;
            if (!m || e.state === 'dead') continue;
            m.x = e.x;
            m.y = e.y;
            if (!e.idleWander) {
                m.moving = Math.hypot(e.vx, e.vy) > 8;
                if (Math.abs(e.vx) > 1) m.facing = e.vx < 0 ? -1 : 1;
            }
        }
        this.foes = this.foes.filter(e => {
            if (e.state === 'dead') return now - e.deadAt < FIELD_CORPSE_MS;
            if (e.marker && (e.marker.gone || e.marker.ent !== e)) return false;
            return true;
        });
        if (this.anyEngaged()) this.calmAt = now;
        const calm = now - this.calmAt > FIELD_CALM_MS;
        if (p.state !== 'dead' && !this.deadAt) {
            danTick(p, dt);
            if (calm) {
                /* Độ kiếp không tự hồi máu; đan dược, thể chất và chiêu hồi chỉ giành lại được một phần (trialMendCap) */
                if (!trialActive()) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * FIELD_REGEN * dt);
                p.qi = Math.min(p.qiMax, p.qi + FIELD_QI_CALM * (p.qiRegenScale || 1) * dt);
            }
            p.hp = trialMendCap(p.hp, p.maxHp);
            DoKiep.step(this, now, dt);
            if (now - this.hpAt > FIELD_HP_SYNC_MS) {
                this.hpAt = now;
                state.hp = Math.max(1, Math.floor(p.hp));
                this.syncedHp = state.hp;
            }
            /* Đổi đồ thì ăn chỉ số mới ngay, kể cả đang đánh; chỉ chờ xong chiêu đang giữ hoặc đang lướt */
            const free = !p.charge && !p.dash && (p.channelSlot == null || p.channelSlot < 0) && p.state !== 'cast' && p.state !== 'attack';
            /* Chiêu nhiều nhịp đang đánh dở (tuyệt kỹ, mưa kiếm...): dựng lại nhân vật là mất các nhịp sau, nên đợi xong, tối đa 6 giây */
            const nhip = AS_RT.timers.length > 0;
            if (!nhip) this.nhipAt = now;
            if ((calm || free) && (!nhip || now - (this.nhipAt || 0) > 6000) && now - this.sigAt > FIELD_SIG_MS) {
                this.sigAt = now;
                if (this.statSig() !== this.sig) this.replacePlayer(this.buildPlayer());
            }
            if (calm && this.pendingRewards > 0 && typeof showActionRewardChoice === 'function' && !(typeof ActionCutscene !== 'undefined' && ActionCutscene.busy) && !document.querySelector('.lb-reward-card')?.offsetParent) {
                this.pendingRewards--;
                showActionRewardChoice('Chiến thắng');
            }
        }
        const moved = Math.abs(p.x - this.sx) > 0.5 || Math.abs(p.y - this.sy) > 0.5;
        this.syncPos();
        if (moved && typeof sendPosition === 'function') sendPosition(p.x, p.y);
        if (this.stepCount % FIELD_NEAR_EVERY === 0) {
            this.near = this.nearestTarget();
            this.checkLoot();
        }
    },

    deriveState(e, now) {
        ActionArena.deriveState.call(this, e, now);
        /* Bế quan hay độ kiếp đều ngồi kiết già tại chỗ */
        const seated = state.autoTrain || (typeof trialActive === 'function' && !!trialActive());
        if (e === this.player && seated && e.state === 'idle') { e.state = 'cast'; e.castType = 'meditate'; }
        /* Đang trên thang hoặc bậc đá: quay lưng leo lên (dùng dáng leo nếu bộ vẽ có) */
        if (e === this.player && e.climb && (e.state === 'walk' || e.state === 'run')) {
            if (typeof ActionPainter !== 'undefined' && ActionPainter.STATES.climb) e.state = 'climb';
        }
    },

    checkEnd(now) {
        const p = this.player;
        if (p.state !== 'dead') return;
        if (!this.deadAt) { this.deadAt = now; this.onDeath(); return; }
        if (now - this.deadAt >= FIELD_RESPAWN_MS) this.respawn();
    },

    onDeath() {
        const killer = actionNearest(this.player, this.foes.filter(f => f.state !== 'dead' && !f.idleWander));
        window.__lastDeathInfo = { enemyName: killer?.name || 'kẻ thù', killMethod: 'Giao chiến' };
        if (typeof FieldEvents !== 'undefined') FieldEvents.onPlayerDeath(this);
        this.disengageAll();
        this.pendingRewards = 0;
        if (typeof loseBattle === 'function') loseBattle();
        this.queueRender();
    },

    respawn() {
        if (OpenWorld.pocket) OpenWild.leave(this, true);
        const entry = typeof sceneEntry === 'function' ? sceneEntry() : { x: this.W / 2, y: this.H - 150 };
        sceneState.tx = sceneState.ty = null;
        this.deadAt = 0;
        const p = this.buildPlayer();
        Object.assign(p, { x: entry.x, y: entry.y, facing: -Math.PI / 2, invulnUntil: this.now + FIELD_RESPAWN_SHIELD_MS });
        this.player = p;
        this.ctx.player = p;
        this.camReady = false;
        this.syncPos();
        this.syncedHp = state.hp;
        this.projectiles = [];
        this.areas = [];
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.beginBattle === 'function') ActionSkills.beginBattle(this.ctx);
    },

    kill(e) {
        if (e.state === 'dead') return;
        ActionArena.kill.call(this, e);
        if (e.fieldEvent && typeof FieldEvents !== 'undefined') { FieldEvents.onKill(this, e); return; }
        if (e === this.player || e.side !== 'foe') return;
        const m = e.marker;
        if (m) { m.engaged = false; if (!m.gone) zoneRemove(m); if (m.wild) OpenWild.onKill(this, m); }
        this.grantWin(e.enemy || e.ref, false);
    },

    /* Mỗi con hạ được: đúng hậu quả của một trận săn thắng (thưởng, tu vi, danh vọng, thông thạo, nhiệm vụ, truy nã, lệnh Thiên Đình).
       Phần cơ duyên của trận cũ đổi thành tỉ lệ rơi nhỏ mỗi con; boss vẫn được chọn thưởng */
    grantWin(enemy, boss) {
        if (!enemy) return;
        try { if (typeof winBattle === 'function') winBattle(enemy); } catch (err) { console.warn(err); }
        const elite = enemy.tier && enemy.tier !== 'Thường';
        const D = FIELD_DROP;
        if (boss) {
            if (luckHit(D.bossChoice)) this.pendingRewards = Math.min(FIELD_REWARD_MAX, this.pendingRewards + 1);
            else if (luckHit(D.bossGem) && typeof grantGemDrop === 'function') grantGemDrop({ source: 'Chiến thắng' });
        } else if (luckHit(elite ? D.lbElite : D.lb) && typeof grantLinhBaoDrop === 'function') grantLinhBaoDrop({ source: 'Chiến thắng' });
        else if (luckHit(elite ? D.gemElite : D.gem) && typeof grantGemDrop === 'function') grantGemDrop({ source: 'Chiến thắng' });
        this.queueRender();
    },

    flightMode() {
        return bayMode();
    },

    toggleFlight() {
        const p = this.player;
        if (!p || p.state === 'dead') return;
        if (p.flying) { this.land(); return; }
        if (this.trialLock(true)) return;
        if (state.autoTrain && typeof standUp === 'function') standUp();
        bayTakeoff(this, p);
    },

    land() {
        const p = this.player;
        if (!p || !p.flying) return;
        /* Đang trên mặt nước hay ngọn cây thì đáp xuống chỗ trống gần nhất */
        p.flying = false;
        p.flyState = null;
        if (VaDap.solid(this, p, p.x, p.y)) VaDap.put(this, p, { x: p.x, y: p.y });
    },

    queueRender() {
        if (this.renderTimer) return;
        this.renderTimer = setTimeout(() => {
            this.renderTimer = null;
            if (typeof renderAll === 'function') renderAll();
        }, FIELD_RENDER_MS);
    },

    /* ---------- boss nhiệm vụ: giao chiến thì dịch chuyển sang đấu trường riêng ----------
       Đấu trường (ActionArena) chỉ có boss và đám hộ vệ của nó; thắng, thua, rút lui đều đưa về đúng chỗ cũ.
       Trả false để actionBattleFromEnemy mở đấu trường; thưởng và nhiệm vụ đi theo actionFinishBattle như trận cũ. */
    takeEnemy(enemy) {
        if (!this.running || this.isPaused() || !enemy?.bossId || state.location !== this.locId) return false;
        if (enemy.isPvP || enemy.worldBoss) return false;
        const b = zoneState.bosses.find(x => x.boss === enemy.bossId && !x.fighting);
        if (!b || this.deadAt) return false;
        b.fighting = true;
        this.cancelHold();
        this.disengageAll();
        this.bossTrip = { marker: b, x: this.player.x, y: this.player.y, locId: this.locId };
        sceneState.tx = sceneState.ty = null;
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.refillRelics === 'function') ActionSkills.refillRelics();
        fieldTeleportFx(`⛩ Bị cuốn vào chiến trường của ${enemy.name}…`);
        return false;
    },

    returnFromBoss() {
        const trip = this.bossTrip;
        this.bossTrip = null;
        if (!trip || trip.locId !== this.locId) return;
        trip.marker.fighting = false;
        if (this.deadAt) return;
        sceneState.tx = sceneState.ty = null;
        sceneState.x = trip.x;
        sceneState.y = trip.y;
        if (this.player) { this.player.x = this.player.px = trip.x; this.player.y = this.player.py = trip.y; }
        this.sx = trip.x;
        this.sy = trip.y;
        this.camReady = false;
        fieldTeleportFx('⛩ Trở về chốn cũ');
    },

    bossNear(range = FIELD_BOSS_REACH) {
        const p = this.player;
        return zoneState.bosses.find(x => !x.fighting && Math.hypot(x.x - p.x, x.y - p.y) < range) || null;
    },

    touchBoss(b) {
        if (b.fighting || this.bossTrip) return;
        if (!this.canFight()) { this.say(this.statusNote() || 'Chưa thể giao chiến'); return; }
        zoneState.graceUntil = 0;
        zoneEngageBoss(b);
    },

    /* ---------- nhặt đồ và tương tác ---------- */
    lootAlive(item) {
        return !fieldLootTaken(this.locId, item.id);
    },

    guardsLeft(item) {
        return item.chest ? zoneState.monsters.filter(m => m.zone === item.guard).length : 0;
    },

    checkLoot() {
        const p = this.player;
        if (p.state === 'dead') return;
        const vw = this.viewWorldW || 1400, vh = this.viewWorldH || 860;
        for (const item of this.loot) {
            if (!this.lootAlive(item)) continue;
            const d = Math.hypot(item.x - p.x, item.y - p.y);
            if (!this.seen.has(item.id)) {
                const onScreen = Math.abs(item.x - p.x) < vw / 2 && Math.abs(item.y - p.y) < vh / 2;
                if (item.hidden ? d < FIELD_LOOT_SEE_R * (1 + thienPhu().sight) : onScreen) this.seen.add(item.id);
            }
            if (!item.chest && d < FIELD_LOOT_PICK_R) this.pick(item);
        }
    },

    pick(item) {
        if (!this.lootAlive(item) || this.deadAt) return;
        if (item.chest) {
            const left = this.guardsLeft(item);
            if (left > 0) { this.say(`Còn ${left} kẻ canh giữ bảo rương`); return; }
        }
        fieldLootRecord(this.locId).taken.push(item.id);
        this.seen.add(item.id);
        if (item.chest && typeof actionZonesDropZone === 'function') actionZonesDropZone(item.guard);
        const text = fieldGrantLoot(item, LOCATIONS[this.locId]);
        if (text) this.ctx.fx.number?.(item.x, item.y - 30, text, 'heal');
        this.ctx.fx.spawn?.('splash', item.x, item.y, { radius: 18, tint: FIELD_LOOT_LOOK[item.kind]?.color });
        this.minimapBg = null;
        this.queueRender();
    },

    candidates() {
        const out = [];
        sceneState.spots.forEach(spot => {
            if (spot.hidden || spot.anchor) return;
            const y = spot.npc ? spot.y + SCENE_NPC_FOOT : spot.y;
            out.push({ x: spot.x, y, label: spot.label, run: () => spot.action?.(), spot });
        });
        if (typeof playersHere === 'function') playersHere().forEach(pl => {
            /* Đang nhắm phá kiếp thì chạm vào là đánh, không mở thẻ nữa */
            if (pl.x == null || PhaKiep.engaged(pl.id)) return;
            out.push({ x: pl.x, y: pl.y, label: `Gặp ${pl.name}`, run: () => (typeof openPlayerCard === 'function' ? openPlayerCard(pl.id) : null) });
        });
        this.loot.forEach(item => {
            if (!this.lootAlive(item) || !this.seen.has(item.id)) return;
            out.push({ x: item.x, y: item.y, label: FIELD_LOOT_LOOK[item.kind].name, run: () => this.pick(item), loot: item });
        });
        zoneState.bosses.forEach(b => { if (!b.fighting) out.push({ x: b.x, y: b.y, label: `Khiêu chiến ${b.name}`, run: () => this.touchBoss(b), boss: b }); });
        if (typeof FieldEvents !== 'undefined') FieldEvents.candidates(this, out);
        if (typeof terrainCandidates === 'function' && !OpenWorld.pocket && !owOn()) terrainCandidates(out);
        OpenWild.candidates(this, out);
        return out;
    },

    /* NPC phải đi tới gần mới nói chuyện được: tìm chỗ đứng của NPC trên bản đồ */
    npcTarget(key) {
        return this.candidates().find(c => c.spot && c.spot.npc === key) || null;
    },

    nearNpc(key) {
        const t = this.npcTarget(key), p = this.player;
        return !t || !p || Math.hypot(t.x - p.x, t.y - p.y) <= FIELD_INTERACT_R + 20;
    },

    /* Tự đi tới NPC rồi mới mở hội thoại; người chơi tự bấm di chuyển thì huỷ */
    goTalk(key) {
        if (sceneState.room && !this.npcTarget(key)) PhuTrong.leave();
        const t = this.npcTarget(key);
        if (!this.running || !t) return false;
        const p = this.player;
        if (Math.hypot(t.x - p.x, t.y - p.y) <= FIELD_INTERACT_R) { this.arrive = null; t.run(); return true; }
        sceneState.tx = t.x; sceneState.ty = t.y + 12;
        this.arrive = { x: t.x, y: t.y, run: t.run };
        this.say(`Đi tới gặp ${t.label}...`);
        return true;
    },

    checkArrive(manual) {
        const a = this.arrive;
        if (!a) return;
        if (manual || sceneState.tx == null && Math.hypot(a.x - this.player.x, a.y - this.player.y) > FIELD_INTERACT_R) { this.arrive = null; return; }
        if (Math.hypot(a.x - this.player.x, a.y - this.player.y) <= FIELD_INTERACT_R) {
            this.arrive = null;
            sceneState.tx = sceneState.ty = null;
            a.run();
        }
    },

    nearestTarget() {
        const p = this.player;
        let best = null, bestD = FIELD_INTERACT_R;
        this.candidates().forEach(c => {
            const d = Math.hypot(c.x - p.x, c.y - p.y);
            if (d < bestD) { best = c; bestD = d; }
        });
        return best;
    },

    interact() {
        if (!this.running || this.isPaused()) return;
        const t = this.nearestTarget();
        if (t) t.run();
    },

    targetAt(pt) {
        /* Ngón tay cần vùng chạm rộng ít nhất FIELD_TAP_PX điểm ảnh quanh tâm, dù máy quay lùi xa */
        let best = null, bestD = this.input?.touch ? Math.max(FIELD_CLICK_R, FIELD_TAP_PX / (this.scale || 1)) : FIELD_CLICK_R;
        this.candidates().forEach(c => {
            const tall = c.spot?.npc || c.boss || (!c.spot && !c.loot);
            const d = Math.hypot(c.x - pt.x, (tall ? c.y - 30 : c.y) - pt.y);
            if (d < bestD) { best = c; bestD = d; }
        });
        return best;
    },

    /* ---------- người chơi: đi, đánh, bấm chỗ để tới ---------- */
    updateAim() {
        if (!this.mouse) return;
        this.input.aim.x = this.cam.x + this.mouse.x / this.scale;
        this.input.aim.y = this.cam.y + this.mouse.y / this.scale;
    },

    playerStep(now, dt) {
        const p = this.player;
        const inp = this.input;
        const queue = inp.queue.splice(0);
        if (p.state === 'dead' || this.deadAt) { p.vx = 0; p.vy = 0; return; }
        if (this.mouse && !inp.touch) this.updateAim();
        else this.autoAimPoint(p);
        const canAct = now >= p.staggerUntil && now >= p.stunUntil;
        let mx = 0, my = 0;
        inp.keys.forEach(code => { const v = ACTION_MOVE_KEYS[code]; if (v) { mx += v[0]; my += v[1]; } });
        if (inp.stickId != null) { mx += inp.stick.x; my += inp.stick.y; }
        const s = sceneState;
        if (mx || my) { s.tx = s.ty = null; if (p.nav) p.nav.stuck = 0; }
        else if (s.tx != null) {
            /* Bấm chỗ để tới: đi theo đường A* vòng qua đá, kẹt lâu quá thì thôi */
            const dir = owOn() ? OpenWorld.steer(this, p, s.tx, s.ty, now) : p.flying ? null : actionNavDir(this, p, s.tx, s.ty, now, 8);
            if (s.tx == null) { s.tx = p.x; s.ty = p.y; }
            const dx = s.tx - p.x, dy = s.ty - p.y, d = Math.hypot(dx, dy);
            if (d < 8 || !OpenWorld.route && p.blockedFor > 0.6 && (p.flying || (p.nav?.stuck || 0) > 6)) { s.tx = s.ty = null; p.blockedFor = 0; if (p.nav) p.nav.stuck = 0; }
            else if (dir) { mx = dir.x; my = dir.y; }
            else { mx = dx / d; my = dy / d; }
        }
        const len = Math.hypot(mx, my);
        if (len > 1) { mx /= len; my /= len; }
        if (state.activity?.type === 'travel') mx = my = 0;
        this.checkArrive([...inp.keys].some(code => ACTION_MOVE_KEYS[code]) || inp.stickId != null);
        const pinned = this.trialLock(mx || my || queue.includes('dodge'));
        if (pinned) {
            mx = my = 0;
            s.tx = s.ty = null;
            if (p.flying) this.land();
            inp.attackHeld = false;
        }
        if ((mx || my) && state.autoTrain && typeof standUp === 'function') standUp();
        p.speed = actionSpeedOf(p, now);
        const calm = now - this.calmAt > FIELD_CALM_MS;
        let walk = calm ? Math.max(p.speed.move, SCENE_SPEED * (typeof renownWalkMult === 'function' ? renownWalkMult() : 1)) : p.speed.move;
        if (p.flying) { const mode = this.flightMode() || BAY.modes[2]; walk *= (OpenWorld.highAir(p.x, p.y) ? owRealm().fly[mode.state] : mode.speed) * baySkill(mode); bayFlying(this, p, dt); }
        walk *= this.holdMoveMul(p);
        /* Địa hình: leo thang, bậc đá, lội suối, sườn đá vụn thì đi chậm */
        const terr = !p.flying && typeof terrainSpeed === 'function' ? terrainSpeed(p.x, p.y) : null;
        if (terr) walk *= terr.mul;
        p.climb = terr?.climb || null;
        if (typeof terrainTick === 'function') terrainTick(this, p, now);
        if (!p.dash) {
            actionApproach(p, canAct ? mx * walk : 0, canAct ? my * walk : 0, dt, walk);
            p.blockedFor = (mx || my) && this.blocked(p.x + mx * 6, p.y + my * 6, p.r) ? (p.blockedFor || 0) + dt : 0;
            if (this.mouse || inp.attackHeld) this.faceFor(p, mx, my, now);
            else if (mx || my) p.facing = Math.atan2(my, mx);
        }
        const fight = this.canFight();
        for (const action of queue) {
            if (action.startsWith('skillup:')) { this.skillAction(action, now); continue; }
            if (!canAct) continue;
            if (action === 'dodge') { if (!pinned) this.playerDodge(now, mx, my); continue; }
            if (action === 'parry') { this.playerParry(now); continue; }
            if (pinned && action.startsWith('skilldown:')) { DoKiep.cast(this, Number(action.slice(10))); continue; }
            if (!this.readyToFight(fight)) continue;
            if (state.pham) { if (!action.startsWith('link')) this.say('Người phàm chưa có linh lực để ra chiêu'); continue; }
            if (action === 'relic') this.playerRelic();
            else if (action === 'thanthong') ThanThong.cast(this);
            else if (action.startsWith('link:')) this.playerLink(Number(action.slice(5)));
            else if (action.startsWith('skill')) this.skillAction(action, now);
        }
        if ((inp.attackHeld || queue.some(a => a.startsWith('skill') || a === 'relic')) && fight) {
            const boss = this.bossNear();
            if (boss) { inp.attackHeld = false; this.touchBoss(boss); return; }
        }
        this.updateHold(now);
        const holding = this.holding(p);
        if (inp.attackHeld && !holding && canAct && !p.dash && now >= (p.cooldowns.basic || 0) && this.readyToFight(fight)) this.playerBasic(now);
        else if (state.autoHunt && !inp.attackHeld && !holding && fight && canAct && !p.dash && now >= (p.cooldowns.basic || 0)) this.autoAttack(now);
    },

    /* Không có chuột: ngắm kẻ địch gần nhất trong tầm, không có thì ngắm theo hướng mặt */
    autoAimPoint(p) {
        const near = this.lockedFoe() || actionNearest(p, this.livingFoes().filter(f => !f.idleWander));
        const aim = this.input.aim;
        if (near && actionDist(p, near) < 520) { aim.x = near.x; aim.y = near.y; return; }
        aim.x = p.x + Math.cos(p.facing) * 200;
        aim.y = p.y + Math.sin(p.facing) * 200;
    },

    readyToFight(fight) {
        if (fight) return true;
        if (state.autoTrain && !state.activity && typeof standUp === 'function') { standUp(); return this.canFight(); }
        if (!this.msg || this.now > this.msg.until) this.say(this.statusNote() || 'Chưa thể giao chiến');
        return false;
    },

    autoAttack(now) {
        const p = this.player;
        const reach = p.ranged ? 480 : p.r + ACTION_MELEE_REACH + 10;
        const target = actionNearest(p, this.livingFoes().filter(f => !f.idleWander));
        if (!target || !actionBodyHit(target, p.x, p.y, reach)) return;
        const aim = this.input.aim;
        const keep = { x: aim.x, y: aim.y };
        aim.x = target.x;
        aim.y = target.y;
        this.playerBasic(now);
        aim.x = keep.x;
        aim.y = keep.y;
    },

    navOpen: () => owOn(),

    /* Người chơi đang bay ngoài vùng hoang thì vượt được sông, cây, núi; kết giới và biển thì không */
    moveEntity(e, now, dt) {
        this.airborne = e === this.player && !!e.flying && OpenWorld.highAir(e.x, e.y);
        this.walker = e === this.player;
        ActionArena.moveEntity.call(this, e, now, dt);
        this.airborne = this.walker = false;
    },

    /* Thứ mà bay cũng không qua được: mép thế giới, kết giới, cửa giam; air: thêm biển, tường trời quanh Lăng Tiêu và tường thành sự kiện */
    hardWall(x, y, r, air = false) {
        if (x < this.minX + r || y < this.minY + r || x > this.maxX - r || y > this.maxY - r) return true;
        if (owOn() && OpenWorld.outside(x, y)) {
            if (OpenWorld.barrier(x, y, r) || tienNoWall(x, y)) return true;
            if (air && OpenWorld.land().rim(...OpenWorld.world(x, y)) < 30) return true;
        }
        /* Tường trời quanh Lăng Tiêu có cấm chế: bay cũng phải qua một trong bốn cửa */
        if (air && owOn() && raoChanBay(x, y, r)) return true;
        return air && typeof FieldEvents !== 'undefined' && FieldEvents.wallHit(x, y, r);
    },

    blocked(x, y, r) {
        if (this.airborne) return this.hardWall(x, y, r, true);
        if (this.hardWall(x, y, r)) return true;
        return typeof sceneDecorHit === 'function' && sceneDecorHit(x, y, Math.max(4, r - 8));
    },

    /* ---------- DOM ---------- */
    mount() {
        const canvas = document.createElement('canvas');
        canvas.id = 'actionFieldCanvas';
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label', 'Bản đồ: WASD di chuyển, chuột đánh, Shift né, F đỡ, 1-5 kỹ năng, R tuyệt kỹ, E tương tác, Q ngự kiếm');
        const host = document.getElementById('gameField');
        (host || document.body).appendChild(canvas);
        this.canvas = canvas;
        this.g = canvas.getContext('2d', { alpha: false });
        this.cssW = 0;
        this.cssH = 0;
        this.handlers = {
            keydown: ev => this.onKeyDown(ev),
            keyup: ev => this.onKeyUp(ev),
            blur: () => this.releaseInputs(),
            down: ev => this.onPointerDown(ev),
            move: ev => this.onPointerMove(ev),
            up: ev => this.onPointerUp(ev),
            leave: () => { if (this.input) this.input.attackHeld = false; },
            menu: ev => ev.preventDefault()
        };
        window.addEventListener('keydown', this.handlers.keydown);
        window.addEventListener('keyup', this.handlers.keyup);
        window.addEventListener('blur', this.handlers.blur);
        canvas.addEventListener('pointerdown', this.handlers.down);
        canvas.addEventListener('pointermove', this.handlers.move);
        canvas.addEventListener('pointerup', this.handlers.up);
        canvas.addEventListener('pointercancel', this.handlers.up);
        canvas.addEventListener('pointerleave', this.handlers.leave);
        canvas.addEventListener('contextmenu', this.handlers.menu);
    },

    unmount() {
        const h = this.handlers;
        if (h) {
            window.removeEventListener('keydown', h.keydown);
            window.removeEventListener('keyup', h.keyup);
            window.removeEventListener('blur', h.blur);
        }
        this.handlers = null;
        if (this.canvas) this.canvas.remove();
        this.canvas = null;
        this.g = null;
    },

    mountStyle() {
        const c = this.canvas;
        const hosted = c.parentNode && c.parentNode !== document.body;
        if (hosted === this.hosted) return;
        this.hosted = hosted;
        c.style.cssText = hosted ? 'touch-action:none;outline:none' : 'position:fixed;inset:0;width:100%;height:100%;z-index:1;display:block;touch-action:none;outline:none';
    },

    fit() {
        const c = this.canvas;
        if (!c) return false;
        this.mountStyle();
        const cw = c.clientWidth || window.innerWidth, ch = c.clientHeight || window.innerHeight;
        if (!cw || !ch) return false;
        const dpr = typeof GameQuality !== 'undefined' ? GameQuality.dpr() : Math.min(FIELD_DPR_MAX, window.devicePixelRatio || 1);
        if (cw !== this.cssW || ch !== this.cssH || dpr !== this.dpr) {
            this.cssW = cw;
            this.cssH = ch;
            this.dpr = dpr;
            c.width = Math.round(cw * dpr);
            c.height = Math.round(ch * dpr);
        }
        /* Màn thấp (điện thoại ngang) nhìn gần hơn để nhân vật và nhãn không bé quá */
        let scale = ch / Math.min(FIELD_VIEW_H, Math.max(FIELD_VIEW_MIN, ch * 1.5));
        /* Màn dọc: lùi máy quay để bề ngang vẫn thấy đủ cảnh hai bên nhân vật */
        scale = Math.min(scale, cw / FIELD_VIEW_MIN_W);
        if (!owOn()) scale = Math.max(scale, cw / this.W, ch / this.H);
        /* Vật cảnh giữ độ nét của tầm nhìn thường, máy quay lùi ra (độ kiếp) thì chỉ thu nhỏ khi vẽ */
        this.artScale = scale;
        if (typeof ThienKiep !== 'undefined') scale *= ThienKiep.zoom;
        this.scale = scale;
        TamVoc.nhin(dpr * scale, dpr * this.artScale, dpr * this.artScale * (typeof THIEN_KIEP !== 'undefined' ? THIEN_KIEP.zoom : 1));
        this.viewWorldW = cw / scale;
        this.viewWorldH = ch / scale;
        this.hudScale = Math.max(FIELD_HUD_SCALE[0], Math.min(FIELD_HUD_SCALE[1], ch / FIELD_HUD_H));
        this.viewW = cw / this.hudScale;
        this.viewH = ch / this.hudScale;
        return true;
    },

    /* Camera trượt theo người chơi, nhích trước về phía đang ngắm, không ra ngoài bản đồ */
    updateCamera() {
        /* Đang bày trí động phủ thì máy quay theo tay kéo, không theo người */
        const p = sceneState.room?.look || this.player;
        const vw = this.viewWorldW, vh = this.viewWorldH;
        const real = actionNow();
        const dt = Math.min(0.1, (real - (this.camAt || real)) / 1000);
        this.camAt = real;
        let lx = 0, ly = 0;
        if (this.mouse && !this.input.touch) {
            const dx = this.input.aim.x - p.x, dy = this.input.aim.y - p.y, len = Math.hypot(dx, dy);
            if (len > 1) { const lead = Math.min(len, FIELD_CAM_LEAD_MAX) * FIELD_CAM_LEAD; lx = dx / len * lead; ly = dy / len * lead; }
        } else if (Math.hypot(p.vx, p.vy) > 8) {
            lx = Math.cos(p.facing) * FIELD_CAM_LEAD_MAX * FIELD_CAM_LEAD * 0.6;
            ly = Math.sin(p.facing) * FIELD_CAM_LEAD_MAX * FIELD_CAM_LEAD * 0.6;
        }
        const open = owOn(), L0 = this.minX, T0 = this.minY, R0 = this.maxX, B0 = this.maxY;
        const clampX = x => (open ? Math.max(L0, Math.min(R0 - vw, x)) : vw >= this.W ? (this.W - vw) / 2 : Math.max(0, Math.min(this.W - vw, x)));
        /* Mép dưới bản đồ được cuộn thêm đúng phần bị khung kỹ năng che, để người chơi đứng ở cổng khu vực luôn lộ ra */
        const cover = this.hudCover() / this.scale;
        const clampY = y => (open ? Math.max(T0, Math.min(B0 + cover - vh, y)) : vh >= this.H + cover ? (this.H + cover - vh) / 2 : Math.max(0, Math.min(this.H + cover - vh, y)));
        const tx = clampX(p.x + lx - vw / 2), sky = typeof ThienKiep !== 'undefined' ? ThienKiep.lift : 0, want = p.y - 40 + ly - vh / 2 - sky;
        /* Trong động phủ, kiếp vân ở trên nóc: máy quay được nhìn quá vách để thấy trời */
        const ty = sceneState.room && sky > 1 ? Math.min(want, clampY(want)) : clampY(want);
        const cam = this.cam || { x: tx, y: ty };
        if (!this.camReady || Math.abs(tx - cam.x) + Math.abs(ty - cam.y) > FIELD_CAM_SNAP) {
            this.cam = { x: tx, y: ty };
            this.camReady = true;
            return;
        }
        const k = 1 - Math.exp(-dt * FIELD_CAM_EASE);
        this.cam = { x: clampX(cam.x + (tx - cam.x) * k), y: clampY(cam.y + (ty - cam.y) * k) };
    },

    cssPoint(ev) {
        const rect = this.canvas.getBoundingClientRect();
        return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    },

    toLogical(ev) {
        const c = this.cssPoint(ev);
        return { x: c.x / this.hudScale, y: c.y / this.hudScale };
    },

    onKeyDown(ev) {
        if (!this.running || !this.input || actionIsTyping(ev.target) || ev.ctrlKey || ev.metaKey || this.isPaused()) return;
        const code = ev.code;
        const inp = this.input;
        if (code === 'AltLeft' || code === 'AltRight') { ev.preventDefault(); return; }
        if (ev.altKey) {
            if (/^(Digit|Numpad)[1-5]$/.test(code)) { ev.preventDefault(); if (!ev.repeat) inp.queue.push(`link:${Number(code.slice(-1)) - 1}`); }
            return;
        }
        if (ACTION_MOVE_KEYS[code]) {
            inp.keys.add(code);
            if (code.startsWith('Arrow')) ev.preventDefault();
        } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Space') {
            if (!ev.repeat) inp.queue.push('dodge');
            if (code === 'Space') ev.preventDefault();
        } else if (code === 'KeyF') { if (!ev.repeat) inp.queue.push('parry'); }
        else if (code === 'KeyR') { if (!ev.repeat) inp.queue.push('relic'); }
        else if (code === 'KeyV') { if (!ev.repeat) inp.queue.push('thanthong'); }
        else if (code === 'KeyE') { if (!ev.repeat) this.interact(); }
        else if (code === 'KeyQ') { if (!ev.repeat) this.toggleFlight(); }
        else if (/^(Digit|Numpad)[1-5]$/.test(code)) { if (!ev.repeat) this.pressSlot(Number(code.slice(-1)) - 1, code); }
    },

    minimapHit(c) {
        const r = this.minimapRect, m = this.minimapRing;
        if (!r || !m || Math.hypot(c.x - m.cx, c.y - m.cy) > m.r) return null;
        return { x: (c.x - r.x) / r.w * this.W, y: (c.y - r.y) / r.h * this.H };
    },

    onPointerDown(ev) {
        if (!this.input || this.isPaused()) return;
        const inp = this.input;
        const c = this.cssPoint(ev);
        inp.touch = ev.pointerType !== 'mouse';
        try { this.canvas.setPointerCapture(ev.pointerId); } catch (err) { }
        this.canvas.focus({ preventScroll: true });
        ev.preventDefault();
        const goal = this.minimapHit(c);
        if (goal) { sceneState.tx = goal.x; sceneState.ty = goal.y; return; }
        const world = { x: this.cam.x + c.x / this.scale, y: this.cam.y + c.y / this.scale };
        /* Màn cảm ứng: chạm người/vật để tương tác, chạm quái để khóa, kéo nửa trái để đi, chạm đất trống để tự đi tới */
        if (inp.touch) {
            this.mouse = null;
            const target = this.targetAt(world);
            if (target) { this.useTarget(target); return; }
            const foe = this.foeAt(world);
            if (foe) { inp.lock = foe; return; }
            CombatHud.tapStart(ev);
            if (c.x < this.cssW / 2 && inp.stickId == null) CombatHud.stickStart(this, ev);
            return;
        }
        this.mouse = c;
        if (ev.button === 0) {
            const target = this.targetAt(world);
            if (target) { this.useTarget(target); return; }
        }
        if (ev.button === 0 || ev.button === 2) inp.attackHeld = true;
    },

    useTarget(t) {
        const p = this.player;
        if (Math.hypot(t.x - p.x, t.y - p.y) <= FIELD_INTERACT_R) t.run();
        else { sceneState.tx = t.x; sceneState.ty = t.y + 12; }
    },

    onPointerMove(ev) {
        if (!this.input) return;
        const c = this.cssPoint(ev);
        if (ev.pointerId === this.input.stickId) return CombatHud.stickMove(this, ev);
        if (ev.pointerType === 'mouse') this.mouse = c;
    },

    onPointerUp(ev) {
        const inp = this.input;
        if (!inp) return;
        if (inp.longPress && inp.longPress.pointerId === ev.pointerId) {
            const lp = inp.longPress;
            inp.longPress = null;
            if (!lp.fired) inp.queue.push(`skilldown:${lp.i}`, `skillup:${lp.i}`);
            return;
        }
        if (this.releaseSlot(`ptr${ev.pointerId}`)) return;
        const tapped = CombatHud.tapEnd(ev);
        if (ev.pointerId === inp.stickId) { inp.stickId = null; inp.stick = { x: 0, y: 0 }; CombatHud.stickEnd(); if (!tapped) return; }
        if (tapped) {
            const c = this.cssPoint(ev);
            inp.lock = null;
            sceneState.tx = this.cam.x + c.x / this.scale;
            sceneState.ty = this.cam.y + c.y / this.scale;
            return;
        }
        if (ev.pointerId === inp.attackId) { inp.attackId = null; inp.attackHeld = false; return; }
        if (ev.pointerType === 'mouse' && ev.buttons === 0) inp.attackHeld = false;
    },

    /* ---------- vẽ ---------- */
    inView(x, y, pad = FIELD_CULL_PAD) {
        const c = this.cam;
        return x > c.x - pad && x < c.x + this.viewWorldW + pad && y > c.y - pad && y < c.y + this.viewWorldH + pad * 1.6;
    },

    palette() {
        const loc = LOCATIONS[this.locId];
        return typeof worldTierOfRealm === 'function' ? worldTierOfRealm(loc?.minR || 0).palette : ['#1d2a26', '#2c3a33', '#6f8a78'];
    },

    buildPaths() {
        const plaza = typeof scenePlaza === 'function' ? scenePlaza() : null;
        if (!plaza || !sceneIsField()) return [];
        const camps = (zoneState.locId === this.locId ? zoneState.zones || [] : []).filter(z => z.camp);
        const out = camps.map(z => ({ x0: plaza.cx, y0: plaza.cy, x1: z.x, y1: z.y, bx: (plaza.cx + z.x) / 2 + (z.y - plaza.cy) * 0.15, by: (plaza.cy + z.y) / 2 }));
        const boss = sceneBossSpot();
        out.push({ x0: plaza.cx, y0: plaza.cy - plaza.ry * 0.6, x1: boss.x, y1: boss.y, bx: boss.x, by: (plaza.cy + boss.y) / 2 });
        out.push({ x0: plaza.entry.x, y0: plaza.entry.y + 60, x1: plaza.cx, y1: plaza.cy, bx: plaza.cx, by: (plaza.entry.y + plaza.cy) / 2 });
        return out;
    },

    chunk(cx, cy) {
        const key = cx * 4096 + cy;
        let c = this.chunks.get(key);
        if (c) return c;
        const rand = fieldRand((zoneSeed(this.locId) + cx * 73856093 + cy * 19349663) >>> 0);
        c = { tufts: [], blots: [], blooms: [], washes: [] };
        const x0 = cx * FIELD_CHUNK, y0 = cy * FIELD_CHUNK;
        for (let i = 0; i < 2; i++) c.washes.push({ x: x0 + rand() * FIELD_CHUNK, y: y0 + rand() * FIELD_CHUNK, r: 80 + rand() * 140, light: rand() < 0.45 });
        for (let i = 0; i < 14; i++) c.tufts.push({ x: x0 + rand() * FIELD_CHUNK, y: y0 + rand() * FIELD_CHUNK, s: 5 + rand() * 9, a: rand() * 0.6 - 0.3 });
        for (let i = 0; i < 2; i++) c.blots.push({ x: x0 + rand() * FIELD_CHUNK, y: y0 + rand() * FIELD_CHUNK, r: 30 + rand() * 70 });
        if (rand() < 0.45) c.blooms.push({ x: x0 + rand() * FIELD_CHUNK, y: y0 + rand() * FIELD_CHUNK });
        if (this.chunks.size > FIELD_CHUNK_CACHE) this.chunks.clear();
        this.chunks.set(key, c);
        return c;
    },

    drawGround(g, now) {
        const pal = this.palette();
        const plaza = scenePlaza();
        const field = sceneIsField();
        /* Mặt đất vẽ tay nướng sẵn theo ô (scenery.js); ảnh chưa về thì dùng nét vẽ thủ tục bên dưới */
        const baked = typeof SceneryGround !== 'undefined' && SceneryGround.draw(this, g);
        this.groundBaked = baked;
        if (!baked) this.drawInkGround(g, now, pal, plaza, field);
        (zoneState.zones || []).forEach(z => {
            if (!this.inView(z.x, z.y, z.r + 40)) return;
            g.fillStyle = z.guard ? 'rgba(120,70,20,.10)' : z.camp ? 'rgba(10,10,12,.16)' : 'rgba(10,10,12,.09)';
            g.beginPath();
            g.ellipse(z.x, z.y, z.r, z.r * 0.62, 0, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = z.guard ? 'rgba(220,180,110,.18)' : 'rgba(205,195,170,.12)';
            g.lineWidth = 2;
            g.setLineDash([24, 30]);
            g.lineDashOffset = -now / 200;
            g.stroke();
            g.setLineDash([]);
        });
        zoneState.bosses.forEach(b => {
            if (b.fighting || !this.inView(b.x, b.y, 200)) return;
            const pulse = 0.5 + 0.5 * Math.sin(now / 420 + b.phase);
            fieldBlot(g, b.homeX, b.homeY, 150, 90, '10,10,12', 0.35);
            fieldBlot(g, b.x, b.y - 20, 110 + pulse * 20, 110 + pulse * 20, '150,40,30', 0.3 + pulse * 0.15);
        });
        if (OpenWorld.pocket) return;
        if (owOn()) { OpenGround.flow(this, g, now); OpenWild.ground(this, g, now); }
        this.drawSafeRings(g, now);
        if (typeof actionTravelDrawSceneGround === 'function') actionTravelDrawSceneGround(g, now);
        linhMachDrawGround(this, g, now);
        sceneState.spots.forEach(spot => {
            if (spot.npc || spot.seatOf || spot.anchor || spot.bare || !this.inView(spot.x, spot.y, 80)) return;
            this.drawSpot(g, spot, this.near?.spot === spot);
        });
        this.loot.forEach(item => {
            if (!this.lootAlive(item) || !this.inView(item.x, item.y, 60)) return;
            this.drawLoot(g, item, now);
        });
    },

    /* Vòng trận hộ sân: hai nét vàng ngọc và các mốc hình thoi, sáng lên khi người chơi ở gần mép */
    drawSafeRings(g, now) {
        const p = this.player;
        this.safeRings().forEach(r => {
            if (!this.inView(r.x, r.y, Math.max(r.rx, r.ry) + 40)) return;
            const off = Math.abs(this.ringDepth(r, p.x, p.y) - 1) * Math.min(r.rx, r.ry);
            const near = Math.max(0, 1 - off / FIELD_SAFE.seeR), a = 0.3 + near * 0.5;
            const ring = (pad, width, color) => {
                g.lineWidth = width;
                g.strokeStyle = color;
                g.beginPath();
                g.ellipse(r.x, r.y, r.rx + pad, r.ry + pad, 0, 0, Math.PI * 2);
                g.stroke();
            };
            g.save();
            ring(-9, 18, `rgba(120,230,190,${(0.05 + near * 0.1).toFixed(3)})`);
            ring(0, 2.5, `rgba(245,220,150,${a.toFixed(3)})`);
            ring(-13, 1.2, `rgba(150,235,205,${(a * 0.8).toFixed(3)})`);
            const n = Math.max(12, Math.round((r.rx + r.ry) / 45));
            g.fillStyle = `rgba(255,236,180,${Math.min(1, a + 0.15).toFixed(3)})`;
            for (let i = 0; i < n; i++) {
                const t = i / n * Math.PI * 2 + now / 60000, x = r.x + Math.cos(t) * (r.rx - 6.5), y = r.y + Math.sin(t) * (r.ry - 6.5), s = i % 3 ? 4 : 7;
                if (!this.inView(x, y, 20)) continue;
                g.beginPath();
                g.moveTo(x, y - s); g.lineTo(x + s * 0.8, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.8, y);
                g.closePath();
                g.fill();
            }
            g.restore();
        });
    },

    /* Nền thủ tục dự phòng khi ảnh chưa tải, và nền của sảnh trong nhà */
    drawInkGround(g, now, pal, plaza, field) {
        if (field) {
            g.fillStyle = 'rgba(232,220,196,.06)';
            g.beginPath();
            g.ellipse(plaza.cx, plaza.cy, plaza.rx + 90, plaza.ry + 90, 0, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = 'rgba(232,220,196,.16)';
            g.lineWidth = 3;
            g.setLineDash([18, 14]);
            g.stroke();
            g.setLineDash([]);
        } else {
            g.fillStyle = pal[1];
            g.globalAlpha = 0.45;
            g.beginPath();
            g.ellipse(this.W / 2, this.H / 2 + 60, this.W / 2 - 60, this.H / 2 - 70, 0, 0, Math.PI * 2);
            g.fill();
            g.globalAlpha = 1;
        }
        /* Đường đất vẽ bằng nét bút khô: lớp đất nhạt, hai mép mực đứt quãng, vệt cọ xơ ở giữa */
        g.lineCap = 'round';
        this.paths.forEach(path => {
            const minX = Math.min(path.x0, path.x1, path.bx), maxX = Math.max(path.x0, path.x1, path.bx);
            const minY = Math.min(path.y0, path.y1, path.by), maxY = Math.max(path.y0, path.y1, path.by);
            if (maxX < this.cam.x - 100 || minX > this.cam.x + this.viewWorldW + 100 || maxY < this.cam.y - 100 || minY > this.cam.y + this.viewWorldH + 100) return;
            const stroke = (off, color, w, dash) => {
                g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
                g.beginPath(); g.moveTo(path.x0 + off, path.y0 + off * 0.4); g.quadraticCurveTo(path.bx + off, path.by + off * 0.4, path.x1 + off, path.y1 + off * 0.4); g.stroke();
            };
            stroke(0, 'rgba(176,150,106,.16)', 74);
            stroke(0, 'rgba(206,184,140,.10)', 46);
            stroke(-34, 'rgba(26,22,18,.22)', 2.4, [26, 9, 6, 14]);
            stroke(33, 'rgba(26,22,18,.18)', 2, [18, 12, 30, 8]);
            stroke(-12, 'rgba(26,22,18,.07)', 5, [40, 30]);
            stroke(14, 'rgba(236,224,196,.08)', 4, [24, 36]);
        });
        g.setLineDash([]);
        const cx0 = Math.floor(this.cam.x / FIELD_CHUNK), cx1 = Math.floor((this.cam.x + this.viewWorldW) / FIELD_CHUNK);
        const cy0 = Math.floor(this.cam.y / FIELD_CHUNK), cy1 = Math.floor((this.cam.y + this.viewWorldH) / FIELD_CHUNK);
        /* Cỏ mực: khóm nét cọ cong, đầu nhọn; vũng mực loang; hoa mai rụng năm cánh */
        const sway = Math.sin(now / 900) * 1.2;
        for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
            const c = this.chunk(cx, cy);
            c.washes.forEach(b => fieldBlot(g, b.x, b.y, b.r, b.r * 0.45, b.light ? '236,226,200' : '30,26,20', b.light ? 0.07 : 0.09));
            c.blots.forEach(b => fieldBlot(g, b.x, b.y, b.r, b.r * 0.5, '20,16,12', 0.1));
        }
        g.strokeStyle = 'rgba(30,27,22,.42)';
        for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
            const c = this.chunk(cx, cy);
            c.tufts.forEach(t => {
                for (let k = -1; k <= 1; k++) {
                    const h = t.s * (k ? 1 : 1.35), tipX = t.x + k * t.s * 0.55 + (t.a * 6 + k * 2) + sway * (h / 12);
                    g.lineWidth = 1.6 - Math.abs(k) * 0.4;
                    g.beginPath();
                    g.moveTo(t.x + k * t.s * 0.3, t.y);
                    g.quadraticCurveTo(t.x + k * t.s * 0.35, t.y - h * 0.6, tipX, t.y - h);
                    g.stroke();
                }
            });
        }
        for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
            const c = this.chunk(cx, cy);
            c.blooms.forEach(b => {
                for (const [ox, oy, sc] of [[0, 0, 1], [7, 3, 0.75], [-5, 5, 0.6]]) {
                    g.fillStyle = 'rgba(196,74,62,.62)';
                    for (let i = 0; i < 5; i++) {
                        const a = i * Math.PI * 0.4 + b.x;
                        g.beginPath(); g.arc(b.x + ox + Math.cos(a) * 1.7 * sc, b.y + oy + Math.sin(a) * 1.7 * sc, 1.35 * sc, 0, Math.PI * 2); g.fill();
                    }
                    g.fillStyle = 'rgba(240,206,120,.85)';
                    g.beginPath(); g.arc(b.x + ox, b.y + oy, 0.7 * sc, 0, Math.PI * 2); g.fill();
                }
            });
        }
    },

    drawSpot(g, spot, near) {
        /* Bệ đá khắc chữ vàng; ảnh chưa tải thì vẽ đĩa tròn như cũ */
        const dais = typeof sceneryScaled === 'function' ? sceneryScaled('dais', 0, 96, this.scaleNow || 1, false, sceneryFilter('dais', sceneryBiome(this.locId))) : null;
        const glyph = (FIELD_SPOT_GLYPHS.find(e => e[0].test(spot.label || '')) || [0, '符'])[1];
        if (dais) {
            const w = 96, h = w * dais.height / dais.width, pulse = 0.5 + 0.5 * Math.sin(this.now / 700 + spot.x);
            sceneryShadow(g, spot.x + 6, spot.y + h * 0.46, w * 1.4, w * 0.5, 0.5);
            g.drawImage(dais, spot.x - w / 2, spot.y - h * 0.42, w, h);
            fieldBlot(g, spot.x, spot.y - h * 0.1, w * 0.4, w * 0.26, near ? '255,232,150' : '255,206,110', near ? 0.75 : 0.22 + pulse * 0.16);
            g.save();
            g.translate(spot.x, spot.y - h * 0.09); g.scale(1, 0.78);
            g.font = "bold 31px 'Noto Serif TC','Noto Serif SC','SimSun',serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
            g.strokeStyle = 'rgba(48,30,14,.95)'; g.lineWidth = 5; g.strokeText(glyph, 0, 1);
            g.fillStyle = near ? '#fff6cf' : '#f2cf78'; g.fillText(glyph, 0, 0);
            g.restore();
        } else {
            g.fillStyle = near ? 'rgba(232,210,150,.9)' : 'rgba(18,16,14,.82)'; g.strokeStyle = near ? '#f2e2b0' : 'rgba(201,163,90,.75)'; g.lineWidth = 2;
            g.beginPath(); g.arc(spot.x, spot.y, 28, 0, Math.PI * 2); g.fill(); g.stroke();
            g.font = `24px ${FIELD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f2cf78';
            g.fillText(glyph, spot.x, spot.y + 1);
        }
        this.label(g, spot.label, spot.x, spot.y + 58, near ? '#f2e2b0' : '#e8dcc4', 13);
    },

    drawLoot(g, item, now) {
        const p = this.player;
        const d = Math.hypot(item.x - p.x, item.y - p.y);
        const look = FIELD_LOOT_LOOK[item.kind];
        const tw = 0.5 + 0.5 * Math.sin(now / 260 + item.x);
        if (item.hidden && !this.seen.has(item.id)) return;
        if (item.hidden && d > FIELD_LOOT_SEE_R * 1.6) {
            g.fillStyle = `rgba(255,244,210,${0.12 + tw * 0.2})`;
            g.beginPath();
            g.arc(item.x, item.y - 6, 2 + tw * 1.5, 0, Math.PI * 2);
            g.fill();
            return;
        }
        fieldBlot(g, item.x, item.y - 8, item.chest ? 46 : 26, item.chest ? 30 : 18, '255,236,180', 0.12 + tw * 0.12);
        g.font = `${item.chest ? 30 : 20}px ${FIELD_FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.globalAlpha = item.hidden ? 0.55 + tw * 0.3 : 1;
        const sz = item.chest ? 46 : 34;
        if (typeof ItemIcons === 'undefined' || !ItemIcons.draw(g, item.chest ? 'chest' : item.kind, item.x, item.y - 10 - tw * 3, sz)) g.fillText(look.icon, item.x, item.y - 10 - tw * 3);
        g.globalAlpha = 1;
        if (item.chest && this.guardsLeft(item) > 0) this.label(g, `Bị canh giữ · ${this.guardsLeft(item)}`, item.x, item.y + 18, '#e0a070', 11);
    },

    /* Nhãn tên: thẻ tối bo tròn; ký hiệu một chữ (như dấu !) giữ kiểu viền chữ */
    /* Hai người đứng sát nhau: tên người sau xếp lên một hàng trên thay vì đè lên nhau */
    labelRow(g, text, x, y, size) {
        g.font = `bold ${size}px ${FIELD_FONT}`;
        const w = g.measureText(text).width + 16, h = size + 9;
        for (let row = 0; row < 4; row++) {
            const hit = this.labelBoxes.find(b => Math.abs(b.x - x) * 2 < b.w + w && Math.abs(b.y - y) < h);
            if (!hit) break;
            y = hit.y - h - 0.5;
        }
        this.labelBoxes.push({ x, y, w });
        return y;
    },

    label(g, text, x, y, color = '#e8dcc4', size = 12, bold = false) {
        size = Math.max(size, FIELD_LABEL_MIN / (this.scale || 1));
        if (String(text).length > 1 && this.labelBoxes) y = this.labelRow(g, text, x, y, size);
        g.font = `${bold ? 'bold ' : ''}${size}px ${FIELD_FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        if (String(text).length > 1) {
            const w = g.measureText(text).width + 14, h = size + 7, top = y - size * 0.86 - 3.5;
            actionRoundRect(g, x - w / 2, top, w, h, h / 2);
            g.fillStyle = 'rgba(22,16,11,.74)';
            g.fill();
            g.strokeStyle = 'rgba(217,178,90,.32)';
            g.lineWidth = 1;
            g.stroke();
            g.fillStyle = color;
            g.fillText(text, x, y);
            return;
        }
        g.lineWidth = 3;
        g.strokeStyle = 'rgba(12,11,10,.85)';
        g.strokeText(text, x, y);
        g.fillStyle = color;
        g.fillText(text, x, y);
    },

    bubble(g, x, y, text) {
        g.font = `13px ${FIELD_FONT}`;
        const w = Math.min(300, g.measureText(text).width + 20);
        g.fillStyle = 'rgba(232,220,196,.94)';
        g.strokeStyle = 'rgba(26,23,20,.8)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.rect(x - w / 2, y - 26, w, 22);
        g.fill();
        g.stroke();
        g.fillStyle = '#1a1714';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(text, x, y - 15, w - 12);
    },

    drawEnt(g, e, now) {
        if (e.structure && typeof FieldEvents !== 'undefined') { FieldEvents.drawStructure(this, g, e, now); return; }
        const paint = () => (typeof ActionFx !== 'undefined' && ActionFx.drawEntity ? ActionFx.drawEntity(g, e, now) : this.drawEntityFallback(g, e, now));
        if (e === this.player) ThanThong.self(this, g, now, paint);
        else ThanThong.foe(g, e, paint);
    },

    collectUnits(now) {
        const units = [];
        const p = this.player;
        this.labelBoxes = [];
        /* Điện thoại: chỉ hiện tên người đứng gần nhất và người có nhiệm vụ */
        const small = document.body.classList.contains('phone');
        const people = small ? [...sceneState.spots.filter(s => s.npc && !s.hidden), ...((typeof FieldEvents !== 'undefined' && FieldEvents.ambient?.npcs) || [])] : [];
        const closest = people.reduce((best, s) => { const d = Math.hypot(p.x - s.x, p.y - s.y); return d < best.d ? { d, s } : best; }, { d: FIELD_LABEL_R }).s;
        this.nameOnly = small ? closest || {} : null;
        const ink = (e, after, ve) => units.push({ y: e.y, draw: g => { const paint = () => this.drawEnt(g, e, now); if (ve) ve(g, paint); else paint(); if (after) after(g); } });
        for (const e of this.foes) {
            if (e.kiep || !this.inView(e.x, e.y)) continue;
            if (e.state === 'dead' && now - e.deadAt > FIELD_CORPSE_MS) continue;
            ink(e, g => this.foeLabel(g, e));
        }
        zoneState.bosses.forEach(b => {
            if (b.fighting || !this.inView(b.x, b.y)) return;
            const e = fieldPseudo(this.bossEnts, `${b.rt}:${b.boss}`, {
                x: b.x, y: b.y, r: 34, side: 'foe', boss: true, tier: 'Boss', look: b.look, kind: b.kind, name: b.name,
                realmIndex: b.realmIndex, realmStage: b.realmStage, facing: b.facing < 0 ? Math.PI : 0, ref: { name: b.name, kind: b.kind, look: b.look, bossId: b.boss, tier: 'Boss' }
            });
            ink(e, g => this.seal(g, b.x, Math.min(b.y - 150, this.barTop(e) - 32), '戰'));
        });
        sceneState.spots.forEach(spot => {
            if (!spot.npc || spot.hidden || !this.inView(spot.x, spot.y)) return;
            const npc = NPCS[spot.npc];
            const y = spot.y + SCENE_NPC_FOOT;
            const near = Math.hypot(p.x - spot.x, p.y - y) < 220;
            const e = fieldPseudo(this.npcEnts, spot.npc, {
                x: spot.x, y, kind: npc.kind || null, look: npc.kind ? null : npc.look || (typeof defaultLook === 'function' ? defaultLook() : null), name: npc.name, isNpc: !npc.kind,
                facing: near ? Math.atan2(p.y - y, p.x - spot.x) : Math.PI / 2
            });
            const ve = spot.giay ? g => sceneNgocGian(g, spot.x, y, now) : npc.kind ? null : NhipSong.habit?.(spot, e, near, now); /* việc đang làm tại chỗ: nhipsong_thanh.js */
            ink(e, g => {
                if (this.near?.spot === spot) { g.strokeStyle = '#f2e2b0'; g.lineWidth = 2; g.beginPath(); g.ellipse(spot.x, y, 28, 10, 0, 0, Math.PI * 2); g.stroke(); }
                if (small && !spot.mark && spot !== closest) return;
                this.label(g, spot.giay ? spot.label : spot.situation ? `${npc.name} (${spot.situation})` : npc.name, spot.x, y - TamVoc.dau(84), spot.mark ? '#f2d070' : '#e8dcc4', 13, true);
                if (spot.mark) this.label(g, '!', spot.x, y - TamVoc.dau(102), '#ffd040', 26, true);
            }, ve);
        });
        const walking = new Set();
        if (typeof playersHere === 'function') playersHere().forEach(pl => {
            if (pl.x == null) return;
            walking.add(pl.id);
            if (!this.inView(pl.x, pl.y)) return;
            const moving = pl.tx != null && Math.hypot(pl.tx - pl.x, pl.ty - pl.y) > 2;
            const prev = this.peerEnts.get(pl.id);
            const facing = moving ? Math.atan2(pl.ty - pl.y, pl.tx - pl.x) : prev?.facing ?? Math.PI / 2;
            const trial = !!PhaKiep.of(pl.id);
            const seat = sceneState.spots.find(spot => spot.seatOf === pl.id && Math.hypot(spot.x - pl.x, spot.y + 46 - pl.y) < SEAT_NEAR);
            const e = fieldPseudo(this.peerEnts, pl.id, { x: seat ? seat.x : pl.x, y: seat ? seat.y + 46 : pl.y, look: peerLook(pl) || (typeof defaultLook === 'function' ? defaultLook() : null), name: pl.name, state: seat || trial || pl.sit && !moving ? 'cast' : moving ? 'run' : 'idle', castType: seat || trial ? 'meditate' : null, facing });
            ink(e, g => {
                this.label(g, pl.name, e.x, e.y - TamVoc.dau(84), '#a8d8c0', 13, true);
                if (pl.bubble && Date.now() < pl.bubbleUntil) this.bubble(g, e.x, e.y - TamVoc.dau(92), pl.bubble);
            });
        });
        sceneState.spots.forEach(spot => {
            if (!spot.seatOf || spot.seatOf === state.profileId || walking.has(spot.seatOf) || !this.inView(spot.x, spot.y)) return;
            const e = fieldPseudo(this.peerEnts, `seat:${spot.seatOf}`, { x: spot.x, y: spot.y + 46, look: spot.look || (typeof defaultLook === 'function' ? defaultLook() : null), name: spot.seatName, state: 'cast', castType: 'meditate' });
            ink(e, g => this.label(g, spot.seatName || '', e.x, e.y - TamVoc.dau(84), '#d9c2ff', 13, true));
        });
        PhaKiep.units(this, units, now);
        DoKiep.units(this, units, now);
        /* Đang ở trên cao thì nổi trước cây và mái nhà */
        units.push({ y: p.y + (p.flying ? 1e5 : 0), draw: g => this.drawSelf(g, now) });
        linhMachUnits(this, units, now);
        (sceneState.decor || []).forEach(d => {
            if (d.kind === 'block' || !this.inView(d.x, d.y, Math.max(160, d.w || 0))) return;
            units.push({ y: d.y + (d.w ? d.foot * 0.4 : 0), draw: g => this.drawDecor(g, d, now) });
        });
        OpenWild.units(this, units, now);
        if (typeof FieldEvents !== 'undefined') FieldEvents.units(this, units, now);
        return units;
    },

    /* Vật vừa bị ai đập vào thì rung và nứt (vadap.js) */
    drawDecor(g, d, now) {
        if (d.vdAt == null) this.paintDecor(g, d, now);
        else VaDap.decor(g, d, now, () => this.paintDecor(g, d, now));
    },

    /* Cây, đá, nhà: vật của bố cục có bề ngang d.w, vật rải ngẫu nhiên vẽ theo bán kính */
    paintDecor(g, d, now) {
        if (d.w && DoKiep.burnt(this, d) && DoKiep.paintBurnt(this, g, d, now)) return;
        /* Vật trong bố cục: bề ngang d.w, chân ảnh thấp hơn tâm va chạm d.foot */
        const art = d.w && typeof sceneryScaled === 'function' ? sceneryScaled(d.kind, d.v ?? Math.floor(d.k * 40), d.w, this.scaleNow || 1, d.flip, d.f ?? sceneryFilter(d.kind, sceneryBiome(this.locId))) : null;
        if (art) {
            const h = d.w * art.height / art.width, ground = d.y + d.foot + d.r * 0.4, base = d.hover ? ground - d.hover - Math.sin(now / 1500 + d.x * 0.01) * 9 : ground;
            sceneryShadow(g, d.x + d.w * 0.07, ground - d.w * 0.05, d.w * 1.3, d.w * 0.4, d.an != null ? 0.5 * (d.fade ?? 1) : 0.5);
            /* Người chơi đứng khuất sau mái nhà, cổng: làm mờ vật để vẫn thấy nhân vật */
            const me = this.player, hidden = d.an != null ? me && me.y < base - 44 : h > 110 && me && me.y < base - 8 && me.y > base - h + 14 && Math.abs(me.x - d.x) < d.w * 0.46;
            d.fade = (d.fade ?? 1) + ((hidden ? d.an ?? 0.42 : 1) - (d.fade ?? 1)) * 0.2;
            if (d.fade < 0.02) return;
            g.globalAlpha = d.fade;
            if (['pine', 'bamboo', 'plum', 'willow', 'fern', 'snowpine', 'spirittree'].includes(d.kind)) {
                const k = (Math.sin(now / 1300 + d.x * 0.013) * 0.03 + Math.sin(now / 520 + d.y * 0.02) * 0.008) * (d.kind === 'fern' ? 1.8 : d.kind === 'snowpine' || d.kind === 'spirittree' ? 0.4 : 1);
                g.save(); g.translate(d.x, base); g.transform(1, 0, k, 1, 0, 0); g.drawImage(art, -d.w / 2, -h, d.w, h); g.restore();
            } else {
                /* Vật đứng yên đặt đúng điểm ảnh màn hình để không nhòe */
                const s = this.scaleNow || 1, ox = this.cam.x, oy = this.cam.y;
                g.drawImage(art, Math.round((d.x - d.w / 2 - ox) * s) / s + ox, Math.round((base - h - oy) * s) / s + oy, art.width / s, art.height / s);
            }
            g.globalAlpha = 1;
            return;
        }
        if (d.w && !d.r) return;
        const s = fieldDecorSprite(d), w = s.dw || s.width, h = s.dh || s.height, baseY = d.y + d.r * 0.45;
        if (!s.sway) { g.drawImage(s, d.x - w / 2, baseY - h, w, h); return; }
        /* Cây đung đưa nhẹ theo gió: lệch đỉnh, gốc đứng yên */
        const k = Math.sin(now / 1300 + d.x * 0.013) * 0.035 + Math.sin(now / 520 + d.y * 0.02) * 0.008;
        g.save(); g.translate(d.x, baseY); g.transform(1, 0, k, 1, 0, 0); g.drawImage(s, -w / 2, -h, w, h); g.restore();
    },

    drawSelf(g, now) {
        const p = this.player;
        const trial = typeof trialActive === 'function' ? trialActive() : null;
        /* Gọi cả khi vừa hết kiếp: rồng còn đang bay về trời */
        if (typeof ThienKiep !== 'undefined') ThienKiep.back(this, g, now);
        else if (trial && typeof drawTrialEffect === 'function' && typeof trialFor === 'function') {
            const t = trialFor(trial.realm);
            drawTrialEffect(g, p.x, p.y, t.effect, t.color, performance.now());
        }
        if (state.autoTrain || trial) {
            const breath = Math.sin(now / 600) * 3;
            fieldBlot(g, p.x, p.y - 40, 50 + breath, 50 + breath, '179,136,255', 0.22);
        }
        this.drawEnt(g, p, now);
        if (sceneState.bubble && Date.now() < sceneState.bubble.until) this.bubble(g, p.x, p.y - TamVoc.dau(92), sceneState.bubble.text);
    },

    seal(g, x, y, ch) {
        g.fillStyle = 'rgba(168,40,30,.92)';
        g.fillRect(x - 10, y - 10, 20, 20);
        g.strokeStyle = 'rgba(240,220,200,.6)';
        g.lineWidth = 1;
        g.strokeRect(x - 8, y - 8, 16, 16);
        g.fillStyle = '#f3e6d0';
        g.font = `bold 13px ${FIELD_FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(ch, x, y + 1);
    },

    /* Mép trên của thanh máu (vẽ cao hơn đỉnh đầu 10px trong ActionFx.drawEntity) */
    barTop(e) {
        const h = typeof ActionFx !== 'undefined' && ActionFx.headHeight ? ActionFx.headHeight(e) : null;
        return e.y - (h ?? e.r * 3.6) - 11;
    },

    foeLabel(g, e) {
        if (e.state === 'dead' || e.ttHide) return;
        const m = e.marker;
        const wanted = this.wanted;
        const bounty = state.bounty && state.bounty.loc === state.location && state.bounty.name === e.name;
        const bar = this.barTop(e);
        const size = Math.max(11, FIELD_LABEL_MIN / (this.scale || 1));
        const sealY = bar - size - 24;
        if (wanted && wanted.name === e.name) this.seal(g, e.x, sealY, '獵');
        else if (m?.order || bounty) this.seal(g, e.x, sealY, '令');
        const p = this.player;
        if ((!e.tier || e.tier === 'Thường') && (!e.idleWander || Math.hypot(e.x - p.x, e.y - p.y) < FIELD_LABEL_R)) {
            const color = e.tier === 'Thống lĩnh' ? '#d9a441' : e.tier === 'Tinh anh' ? '#c9b98f' : '#bdb8ad';
            this.label(g, `${e.name} · ${unitRealmText(e)}`, e.x, bar - size * 0.14 - 5.5, color, 11);
        }
    },

    draw() {
        const g = this.g;
        if (!g || !this.fit()) return;
        const now = this.now;
        const dpr = this.dpr, s = this.scale;
        this.updateCamera();
        this.wanted = typeof zoneWanted === 'function' ? zoneWanted(currentLocation()) : null;
        const peersDt = Math.min(0.05, (now - (this.peerAt || now)) / 1000);
        this.peerAt = now;
        if (typeof playersHere === 'function') playersHere().forEach(pl => {
            if (pl.tx == null || pl.x == null) return;
            pl.x += (pl.tx - pl.x) * Math.min(1, peersDt * 8);
            pl.y += (pl.ty - pl.y) * Math.min(1, peersDt * 8);
        });
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = ACTION_PALETTE.ink;
        g.fillRect(0, 0, this.canvas.width, this.canvas.height);
        const FX = typeof ActionFx !== 'undefined' ? ActionFx : null;
        g.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
        if (FX?.drawBackground) {
            const bw = Math.ceil(this.viewWorldW / FIELD_BG_STEP) * FIELD_BG_STEP, bh = Math.ceil(this.viewWorldH / FIELD_BG_STEP) * FIELD_BG_STEP;
            FX.drawBackground(g, bw, bh, this.locId, now, { field: true });
        }
        this.scaleNow = dpr * (this.artScale || s);
        g.setTransform(dpr * s, 0, 0, dpr * s, -this.cam.x * dpr * s, -this.cam.y * dpr * s);
        g.save();
        if (FX?.applyShake) FX.applyShake(g);
        this.drawGround(g, now);
        if (typeof terrainDrawGround === 'function') terrainDrawGround(this, g, now);
        if (FX?.drawGround) FX.drawGround(g, now);
        if (typeof FieldEvents !== 'undefined') FieldEvents.drawGround(this, g, now);
        for (const a of this.areas) if (this.inView(a.x, a.y, (a.radius || 80) + (a.length || 0))) (FX?.drawArea ? FX.drawArea(g, a, now) : this.drawAreaFallback(g, a));
        if (typeof SceneryAir !== 'undefined') SceneryAir.ground(this, g, now);
        if (typeof AnhSang !== 'undefined') { AnhSang.vat(this, g); AnhSang.buoc(this, g, now); }
        DoKiep.ground(this, g, now);
        if (typeof ThienKiep !== 'undefined') ThienKiep.ground(this, g, now);
        ThanThong.ground(this, g, now);
        VaDap.ground(this, g, now);
        this.collectUnits(now).sort((a, b) => a.y - b.y).forEach(u => u.draw(g));
        if (typeof SceneryAir !== 'undefined') SceneryAir.air(this, g, now);
        this.drawHoldBars(g, [this.player, ...this.foes.filter(e => e.castHold && this.inView(e.x, e.y))], now);
        for (const p of this.projectiles) if (this.inView(p.x, p.y, 60)) (FX?.drawProjectile ? FX.drawProjectile(g, p, now) : this.drawProjectileFallback(g, p));
        if (typeof ActionSkills !== 'undefined' && ActionSkills.draw) ActionSkills.draw(g, now);
        ThanThong.air(this, g, now);
        VaDap.air(this, g, now);
        if (FX?.drawEffects) FX.drawEffects(g, now);
        if (typeof ThienKiep !== 'undefined') ThienKiep.sky(this, g, now);
        if (owOn()) { OpenGround.barrier(this, g, now); OpenMap.guide(this, g, now); }
        if (typeof FieldEvents !== 'undefined') FieldEvents.drawGuide(this, g, now);
        if (typeof ChiDuong !== 'undefined') ChiDuong.draw(this, g, now);
        g.restore();
        if (typeof terrainDrawLight === 'function') terrainDrawLight(this, g, dpr, s);
        const hs = this.hudScale;
        g.setTransform(dpr * hs, 0, 0, dpr * hs, 0, 0);
        this.drawHud(g, now);
        if (typeof trialActive === 'function' && trialActive() && typeof drawTrialProgress === 'function') drawTrialProgress(g, trialActive(), this.viewW, this.viewH);
        if (state.activity?.type === 'travel') {
            g.fillStyle = 'rgba(0,0,0,.6)';
            g.fillRect(0, 0, this.viewW, this.viewH);
            g.font = `22px ${FIELD_FONT}`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillStyle = '#e8dcc4';
            g.fillText(state.activity.label, this.viewW / 2, this.viewH / 2);
        }
        if (typeof ThienQuang !== 'undefined') ThienQuang.field(this, now);
    },

    hintText() {
        return this.input.touch ? 'Kéo bên trái để đi · Chạm quái để chọn'
            : 'WASD di chuyển · Chuột đánh · Shift né · F đỡ · 1-5 kỹ năng · R tuyệt kỹ · V thần thông · E tương tác · Q ngự kiếm';
    },

    /* Thánh bảo nạp đầy mỗi trận boss mới: lúc boss vào trận hoặc thanh máu boss hiện lên */
    refillRelicsFor(key) {
        if (!key || this.relicFight === key) return;
        this.relicFight = key;
        if (typeof ActionSkills !== 'undefined' && typeof ActionSkills.refillRelics === 'function') ActionSkills.refillRelics();
    },

    focusFoe() {
        let best = null;
        for (const e of this.foes) {
            if (e.state === 'dead' || e.idleWander || !e.tier || e.tier === 'Thường') continue;
            if (!best || e.hitAt > best.hitAt) best = e;
        }
        return best;
    },

    /* Thanh boss, chiêu và thông báo do CombatHud vẽ; ở đây chỉ nạp thánh bảo và lấy dòng sự kiện */
    drawHud(g, now) {
        const boss = this.focusFoe();
        if (boss && (boss.boss || boss.worldBoss)) this.refillRelicsFor(boss);
        if (typeof FieldEvents !== 'undefined') FieldEvents.drawHud(this);
        this.drawMinimap(g);
        if (!(typeof FieldEvents !== 'undefined' && FieldEvents.drawArrow(this, g))) {
            if (owOn() && OpenWorld.mark) OpenMap.arrow(this, g);
            else if (typeof ChiDuong !== 'undefined') ChiDuong.arrow(this, g);
        }
        if (typeof CombatHud !== 'undefined') CombatHud.sync(this, now);
    },

    /* Phần dưới màn hình bị thanh chiêu che (điểm ảnh CSS) */
    hudCover() {
        if (this.input?.touch) return this.cssH > this.cssW ? this.cssH * 0.34 : this.cssH * 0.12;
        return Math.min(140, this.cssH * 0.17);
    },

    /* Bản đồ nhỏ trong vòng gương đồng: vòng do CSS đặt chỗ (#hudMini), canvas vẽ phần bản đồ quanh người chơi */
    drawMinimap(g) {
        const m = typeof hudMiniRing === 'function' ? hudMiniRing() : null;
        this.minimapRing = m;
        if (!m) { this.minimapRect = null; return; }
        if (OpenWorld.active()) { OpenMap.drawMini(this, g, m); return; }
        const p0 = this.player, ratio = this.W / this.H, d = m.r * 2;
        const h = Math.max(d * 1.25, d * 1.9 / Math.max(1, ratio)), w = h * ratio;
        const slide = (c, len, at) => (len <= d ? c - len / 2 : Math.max(c + m.r - len, Math.min(c - m.r, c - at * len)));
        const x = slide(m.cx, w, p0.x / this.W), y = slide(m.cy, h, p0.y / this.H);
        this.minimapRect = { x, y, w, h };
        g.save();
        g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        g.beginPath();
        g.arc(m.cx, m.cy, m.r, 0, Math.PI * 2);
        g.fillStyle = '#1d2a1c';
        g.fill();
        g.clip();
        if (!this.minimapBg || this.minimapBg.width !== Math.round(w * this.dpr)) this.minimapBg = this.buildMinimap(w, h);
        g.drawImage(this.minimapBg, x, y, w, h);
        const sx = w / this.W, sy = h / this.H;
        const dot = (px, py, color, r) => {
            g.fillStyle = color;
            g.beginPath();
            g.arc(x + px * sx, y + py * sy, r, 0, Math.PI * 2);
            g.fill();
        };
        g.strokeStyle = 'rgba(245,220,150,.7)';
        g.lineWidth = 1;
        this.safeRings().forEach(r => { g.beginPath(); g.ellipse(x + r.x * sx, y + r.y * sy, r.rx * sx, r.ry * sy, 0, 0, Math.PI * 2); g.stroke(); });
        this.loot.forEach(item => { if (this.seen.has(item.id) && this.lootAlive(item)) dot(item.x, item.y, FIELD_LOOT_LOOK[item.kind].color, item.chest ? 3 : 1.8); });
        const wanted = this.wanted;
        zoneState.monsters.forEach(m => dot(m.x, m.y, m.engaged ? '#e06a50' : wanted && wanted.name === m.name ? '#d8a050' : 'rgba(170,80,70,.75)', m.engaged ? 2 : 1.3));
        zoneState.bosses.forEach(b => dot(b.x, b.y, '#ff4a3a', 4));
        if (typeof FieldEvents !== 'undefined') FieldEvents.drawMinimap(this, g, dot, x, y, sx, sy);
        if (typeof playersHere === 'function') playersHere().forEach(pl => { if (pl.x != null) dot(pl.x, pl.y, '#7fd0b0', 2.2); });
        if (sceneState.vein?.locId === this.locId) linhMachDrawMini(g, x + sceneState.vein.x * sx, y + sceneState.vein.y * sy);
        dongPhuDrawMini(g, x, y, sx, sy);
        const p = this.player;
        g.strokeStyle = 'rgba(232,220,196,.45)';
        g.lineWidth = 1;
        g.strokeRect(x + this.cam.x * sx, y + this.cam.y * sy, this.viewWorldW * sx, this.viewWorldH * sy);
        g.save();
        g.translate(x + p.x * sx, y + p.y * sy);
        g.rotate(p.facing + Math.PI / 2);
        g.fillStyle = '#f2e2b0';
        g.beginPath();
        g.moveTo(0, -5);
        g.lineTo(3.5, 4);
        g.lineTo(-3.5, 4);
        g.closePath();
        g.fill();
        g.restore();
        g.restore();
    },

    buildMinimap(w, h) {
        const c = document.createElement('canvas');
        c.width = Math.round(w * this.dpr);
        c.height = Math.round(h * this.dpr);
        const g = c.getContext('2d');
        g.scale(c.width / this.W, c.height / this.H);
        const colored = typeof SceneryGround !== 'undefined' && !!sceneState.decor?.layout;
        if (colored) SceneryGround.paintMini(g, this);
        else {
            const pal = this.palette();
            g.fillStyle = '#16140f';
            g.fillRect(0, 0, this.W, this.H);
            g.globalAlpha = 0.5;
            g.fillStyle = pal[0];
            g.fillRect(0, 0, this.W, this.H);
            g.globalAlpha = 1;
            if (sceneIsField()) {
                const plaza = scenePlaza();
                g.fillStyle = 'rgba(232,220,196,.18)';
                g.beginPath();
                g.ellipse(plaza.cx, plaza.cy, plaza.rx, plaza.ry, 0, 0, Math.PI * 2);
                g.fill();
            }
            g.strokeStyle = 'rgba(214,200,170,.18)';
            g.lineWidth = 50;
            g.lineCap = 'round';
            this.paths.forEach(path => { g.beginPath(); g.moveTo(path.x0, path.y0); g.quadraticCurveTo(path.bx, path.by, path.x1, path.y1); g.stroke(); });
            (zoneState.zones || []).forEach(z => {
                g.fillStyle = z.guard ? 'rgba(200,150,70,.25)' : z.camp ? 'rgba(120,40,30,.35)' : 'rgba(120,40,30,.18)';
                g.beginPath();
                g.ellipse(z.x, z.y, z.r, z.r * 0.62, 0, 0, Math.PI * 2);
                g.fill();
            });
            g.fillStyle = 'rgba(10,12,12,.5)';
            (sceneState.decor || []).forEach(d => { g.beginPath(); g.arc(d.x, d.y, d.r * 1.4, 0, Math.PI * 2); g.fill(); });
        }
        sceneState.spots.forEach(spot => {
            if (spot.hidden || spot.anchor) return;
            g.fillStyle = spot.npc ? (spot.mark ? '#f2d070' : '#e8dcc4') : spot.id === 'teleport_platform' ? '#9fc8f0' : '#c9a35a';
            g.beginPath();
            g.arc(spot.x, spot.y, this.W / 160, 0, Math.PI * 2);
            g.fill();
        });
        return c;
    }
});

/* ---------- hiệu ứng dịch chuyển: vệt mực xoáy che màn hình trong chốc lát ---------- */
function fieldTeleportFx(text) {
    if (typeof document === 'undefined' || !document.body) return;
    if (!document.getElementById('fieldTeleportStyle')) {
        const style = document.createElement('style');
        style.id = 'fieldTeleportStyle';
        style.textContent = `#fieldTeleport{position:fixed;inset:0;z-index:12000;pointer-events:none;display:flex;align-items:center;justify-content:center;
background:radial-gradient(circle at 50% 50%,rgba(150,40,30,.0) 0%,rgba(14,12,10,.92) 60%);animation:fieldTp ${FIELD_TELEPORT_MS}ms ease-out forwards}
#fieldTeleport::before{content:'';position:absolute;width:60vmin;height:60vmin;border-radius:50%;border:6px solid rgba(232,210,150,.55);
box-shadow:0 0 60px rgba(150,40,30,.6),inset 0 0 40px rgba(232,210,150,.3);animation:fieldTpRing ${FIELD_TELEPORT_MS}ms ease-in forwards}
#fieldTeleport span{position:relative;font:20px 'Noto Serif',serif;color:#f2e2b0;text-shadow:0 0 8px #000}
@keyframes fieldTp{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
@keyframes fieldTpRing{0%{transform:scale(1.6) rotate(0)}100%{transform:scale(.05) rotate(540deg)}}`;
        document.head.appendChild(style);
    }
    document.getElementById('fieldTeleport')?.remove();
    const el = document.createElement('div');
    el.id = 'fieldTeleport';
    el.innerHTML = `<span></span>`;
    el.firstChild.textContent = text || '';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), FIELD_TELEPORT_MS + 50);
}

/* ---------- API ---------- */
function actionFieldOpen(locId) {
    try { return ActionField.open(locId || (typeof state !== 'undefined' ? state.location : null)); } catch (err) { console.warn(err); return false; }
}

function actionFieldClose() {
    ActionField.close();
}

function actionFieldActive() {
    return !!ActionField.running;
}

function actionFieldLocation() {
    return ActionField.running ? ActionField.locId : null;
}

function actionFieldCanvas() {
    return ActionField.canvas;
}

function actionFieldInteract() {
    ActionField.interact();
}

function actionFieldTakeEnemy(enemy) {
    return ActionField.takeEnemy(enemy);
}

if (typeof window !== 'undefined') Object.assign(window, {
    ActionField, actionFieldOpen, actionFieldClose, actionFieldActive, actionFieldLocation, actionFieldCanvas,
    actionFieldInteract, actionFieldTakeEnemy, actionFieldGuardZones, actionFieldLootKey
});
