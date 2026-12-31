/* ===========================================================
   LINH MẠCH — mỗi bản đồ ngoài trời có một nhánh linh mạch, phẩm cấp xếp theo
   linh khí của nơi đó so với các nơi cùng cõi. Động phủ mở càng gần linh nhãn (dongphu.js) thì bế quan trong đó
   tu vi tăng càng nhanh theo phẩm.
   Mỗi Giới một tầm linh khí (LINH_GIOI): giới trên đậm gấp mười giới dưới, nên Hạ phẩm ở Thánh Giới vẫn hơn Tiên phẩm ở Tiên Giới.
   Người đã lên Giới cao mà ngồi ở Giới thấp thì linh khí ở đó quá loãng, hầu như không giúp gì.
   state.veinSeat: id nơi đang ngồi trong động phủ của mình (bù offline vẫn tính).
=========================================================== */
const LINH_MACH = [
    { name: 'Hạ phẩm', bonus: 0.15, rgb: '150,214,170', rays: 5, crystals: 4 },
    { name: 'Trung phẩm', bonus: 0.3, rgb: '84,222,186', rays: 6, crystals: 5 },
    { name: 'Thượng phẩm', bonus: 0.45, rgb: '96,184,255', rays: 7, crystals: 6 },
    { name: 'Cực phẩm', bonus: 0.6, rgb: '190,140,255', rays: 8, crystals: 7 },
    { name: 'Tiên phẩm', bonus: 0.8, rgb: '255,212,104', rays: 9, crystals: 8 }
];
/* Phần nơi chốn (tính từ linh khí thấp nhất cùng cõi) thuộc về từng phẩm */
const LINH_MACH_SHARE = [0.25, 0.55, 0.8, 0.95];
const LINH_MACH_PLACE = { tries: 160, near: 1250, far: 2300, edge: 260, zone: 260, boss: 620, spot: 330 };
const LINH_MACH_RAY = 210;

const linhMachGrades = {};

/* Bậc linh khí của từng Giới, và phần còn dùng được khi người ngồi đã thuộc Giới cao hơn: mỗi bậc chênh, linh mạch còn 1/10, linh khí trời đất còn 35% */
const LINH_GIOI = { pham: 0, tien: 1, am: 1, thanh: 2, thien: 3, hondon: 4, hongmong: 5, chungnguyen: 6, huvo: 7 };
const LINH_GIOI_LOANG = { vein: 0.1, qi: 0.35 };
const linhGioiOf = locId => LINH_GIOI[LOCATIONS[locId]?.world] || 0;

/* Giới cao nhất vừa với cảnh giới mà lối lên đã mở; chưa mở lối thì chưa bị tính là ngồi thấp */
function linhGioiMine() {
    return Math.max(0, ...WORLD_TIERS.filter(w => !w.side && (state.realmIndex || 0) >= w.from && worldUnlocked(w.id)).map(w => LINH_GIOI[w.id] || 0));
}

function linhGioiPhai(locId, kind) {
    return LINH_GIOI_LOANG[kind] ** Math.max(0, linhGioiMine() - linhGioiOf(locId));
}

function linhMachRand(locId, salt = 0) {
    let v = (hashText(`mach:${locId}`) + salt * 7919) % 2147483647 || 1;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

/* Phàm giới không có Tiên phẩm: phẩm cao nhất ở đó là Cực phẩm */
function linhMachGrade(locId) {
    const loc = LOCATIONS[locId];
    if (!loc || loc.seatOnly) return -1;
    if (linhMachGrades[locId] == null) {
        const score = id => (LOCATIONS[id].qi || 1) + linhMachRand(id)() * 0.06;
        const peers = Object.keys(LOCATIONS).filter(id => LOCATIONS[id].world === loc.world && !LOCATIONS[id].seatOnly);
        const at = peers.filter(id => score(id) < score(locId)).length / Math.max(1, peers.length - 1);
        const grade = LINH_MACH_SHARE.filter(s => at >= s).length;
        linhMachGrades[locId] = loc.world === 'pham' ? Math.min(3, grade) : grade;
    }
    return linhMachGrades[locId];
}

function linhMachOf(locId) {
    const v = LINH_MACH[linhMachGrade(locId)], up = linhGioiOf(locId);
    return v ? { ...v, rays: v.rays + up, crystals: v.crystals + up } : null;
}

/* Phần linh mạch cộng cho người đang ngồi */
function linhMachBonus(locId) {
    return (LINH_MACH[linhMachGrade(locId)]?.bonus || 0) * linhGioiPhai(locId, 'vein');
}

/* Linh lực của mạch, để so mạch ở hai Giới khác nhau */
function linhMachLuc(locId) {
    const v = LINH_MACH[linhMachGrade(locId)];
    return v ? Math.round(v.bonus * 100) * 10 ** linhGioiOf(locId) : 0;
}

function linhMachText(locId) {
    const v = linhMachOf(locId);
    if (!v) return '';
    const get = linhMachBonus(locId) * 100, low = linhGioiPhai(locId, 'vein') < 1;
    return `linh mạch ${v.name} ${worldOf(locId).name}, linh lực ${linhMachLuc(locId).toLocaleString('vi-VN')} +${get < 1 ? get.toFixed(1).replace('.', ',') : Math.round(get)}%${low ? ' (quá loãng với cảnh giới của ngươi)' : ''}`;
}

function linhMachSeated() {
    return !!state.autoTrain && !!state.veinSeat && state.veinSeat === state.location;
}

function linhMachMult() {
    return linhMachWild() ? 1 + state.veinWild.bonus * linhGioiPhai(state.location, 'vein') : dongPhuMult();
}

/* Chọn chỗ một lần khi vào bản đồ, sau khi địa hình đã dựng: tránh núi, vực, suối, lãnh địa quái, boss.
   Chỉ dựa vào thứ cố định của nơi đó nên lần nào vào cũng ra một chỗ; người đứng trùng chỗ thì tự né (sceneSpots) */
function linhMachPlace(loc) {
    sceneState.vein = null;
    /* Cửa động mở ngay trên linh nhãn đứng theo linh mạch: linh mạch vừa đặt lại thì vị trí cửa nhớ từ trước không còn đúng */
    phuForgetDoors();
    if (!linhMachOf(loc.id)) return;
    const P = LINH_MACH_PLACE, rand = linhMachRand(loc.id, 1), plaza = scenePlaza(loc), boss = sceneBossSpot(loc);
    const zones = typeof actionZonesFixed === 'function' ? actionZonesFixed(loc) : [];
    let best = null;
    /* Hầm ngục hẹp: thử đủ số lần mà vẫn chưa có chỗ thì tìm xa khắp bản đồ */
    for (let i = 0; i < P.tries * 4; i++) {
        if (best && i >= P.tries) break;
        const wide = i >= P.tries ? 2.4 : 1;
        const a = Math.PI * (1.02 + rand() * 0.96), d = P.near + rand() * (P.far * wide - P.near);
        const x = plaza.cx + Math.cos(a) * d, y = plaza.cy + Math.sin(a) * d * 0.8;
        if (x < P.edge || y < P.edge || x > SCENE_W - P.edge || y > SCENE_H - P.edge) continue;
        if (thanhNe(loc, x, y, 230) || raoTrong(loc, x, y, 260)) continue;
        if (typeof terrainSolid === 'function' && [[0, 0], [90, 0], [-90, 0], [0, 80], [0, -80]].some(([ox, oy]) => terrainSolid(x + ox, y + oy, 60))) continue;
        if (typeof terrainKeepClear === 'function' && terrainKeepClear(x, y, 40)) continue;
        const room = Math.min(
            ...zones.map(z => Math.hypot(z.x - x, z.y - y) - z.r - P.zone),
            ...sceneState.spots.filter(s => s.id !== 'phu' && !s.npc).map(s => Math.hypot(s.x - x, s.y - y) - P.spot),
            Math.hypot(boss.x - x, boss.y - y) - P.boss, 1e6);
        if (!best || room > best.room) best = { x: Math.round(x), y: Math.round(y), room };
        if (room >= 0) break;
    }
    if (best) sceneState.vein = { locId: loc.id, x: best.x, y: best.y };
}

function linhMachSpot(loc) {
    const at = sceneState.vein, v = linhMachOf(loc.id);
    if (!v || !at || at.locId !== loc.id) return null;
    return {
        id: 'vein', icon: '💠', x: at.x, y: at.y, grade: v,
        /* Cửa động nằm ngay trên linh nhãn thì bấm vào cửa, bệ đá chỉ còn là chỗ giữ */
        anchor: dongPhuOnVein(loc.id),
        /* Hầm ngục không dựng được động phủ: ngồi thẳng lên linh mạch */
        label: `Linh mạch ${v.name}${!dongPhuFits(loc) ? linhMachWild() ? ' · đứng dậy' : ` · ngồi tu luyện +${Math.round(v.bonus * 100)}%` : dongPhuAt(loc.id) ? '' : ' · khai mở động phủ'}`,
        action: () => dongPhuFits(loc) ? openDongPhu() : toggleMeditate('mach')
    };
}

/* ---------- vẽ ---------- */
/* Các nhánh mạch dưới đất, tính sẵn theo nơi chốn */
function linhMachRays(at, v) {
    if (at.rays) return at.rays;
    const rand = linhMachRand(at.locId, 2);
    at.rays = Array.from({ length: v.rays }, (_, i) => {
        const a = (i + rand() * 0.6) / v.rays * Math.PI * 2, len = LINH_MACH_RAY * (0.7 + rand() * 0.45), pts = [];
        let bend = a;
        for (let k = 0; k <= 7; k++) {
            const r = 34 + (len - 34) * k / 7;
            pts.push([Math.cos(bend) * r, Math.sin(bend) * r * 0.62]);
            bend += (rand() - 0.5) * 0.34;
        }
        return pts;
    });
    at.stones = Array.from({ length: v.crystals }, (_, i) => {
        const a = Math.PI * (1 + (i + 0.5) / v.crystals) + (rand() - 0.5) * 0.2, r = 96 + rand() * 34;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.62, w: 46 + rand() * 30, v: i, flip: rand() < 0.5 };
    });
    return at.rays;
}

function linhMachDrawGround(F, g, now) {
    if (sceneState.room) { PhuTrong.ground(F, g, now); return; }
    const at = sceneState.vein, v = at && at.locId === F.locId && linhMachOf(at.locId);
    if (!v || !F.inView(at.x, at.y, LINH_MACH_RAY + 60)) return;
    const rays = linhMachRays(at, v), beat = 0.5 + 0.5 * Math.sin(now / 900), live = linhMachSeated() ? 1 : 0.62;
    g.save();
    g.translate(at.x, at.y);
    g.lineCap = g.lineJoin = 'round';
    fieldBlot(g, 0, 0, LINH_MACH_RAY * 0.95, LINH_MACH_RAY * 0.6, v.rgb, (0.16 + beat * 0.08) * live);
    const trace = (width, color) => {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        rays.forEach(pts => pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))));
        g.stroke();
    };
    trace(9, 'rgba(24,26,30,.34)');
    trace(5, `rgba(${v.rgb},${(0.42 * live + beat * 0.14).toFixed(3)})`);
    trace(1.6, `rgba(255,255,255,${(0.5 * live + beat * 0.2).toFixed(3)})`);
    /* Linh khí chảy dọc nhánh về linh nhãn */
    rays.forEach((pts, i) => {
        const t = 1 - (now / 2600 + i * 0.37) % 1, s = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(s)), f = s - k;
        const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f;
        fieldBlot(g, x, y, 15, 11, v.rgb, 0.8);
        g.fillStyle = 'rgba(255,255,255,.92)';
        g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill();
    });
    g.restore();
}

/* Tinh thạch quanh linh nhãn xếp lớp cùng người, đốm linh khí bay lên */
function linhMachUnits(F, units, now) {
    if (sceneState.room) { PhuTrong.units(F, units, now); PhuKhoa.inside(F, units); return; }
    dongPhuUnits(F, units, now);
    const at = sceneState.vein, v = at && at.locId === F.locId && linhMachOf(at.locId);
    if (!v || !F.inView(at.x, at.y, LINH_MACH_RAY + 60)) return;
    linhMachRays(at, v);
    at.stones.forEach(s => {
        const x = at.x + s.x, y = at.y + s.y;
        units.push({ y, draw: g => {
            const art = typeof sceneryScaled === 'function' ? sceneryScaled('crystal', s.v, s.w, F.scaleNow || 1, s.flip) : null;
            const h = art ? s.w * art.height / art.width : 0;
            if (art) {
                sceneryShadow(g, x + 4, y - 2, s.w * 1.2, s.w * 0.36, 0.5);
                g.drawImage(art, x - s.w / 2, y - h, s.w, h);
            }
            fieldBlot(g, x, y - (h || 30) * 0.5, s.w * 0.6, (h || 40) * 0.6, v.rgb, 0.3 + 0.14 * Math.sin(now / 700 + s.v));
        } });
    });
    units.push({ y: at.y + 60, draw: g => {
        for (let i = 0; i < v.crystals * 2; i++) {
            const t = (now / 3400 + i * 0.618) % 1, a = i * 2.4 + now / 5200;
            g.fillStyle = `rgba(${v.rgb},${(Math.sin(t * Math.PI) * 0.85).toFixed(3)})`;
            g.beginPath();
            g.arc(at.x + Math.cos(a) * (40 + (i % 4) * 22), at.y + Math.sin(a) * 34 - t * 110, 1.4 + (i % 3) * 0.8, 0, Math.PI * 2);
            g.fill();
        }
    } });
}

function linhMachDrawMini(g, x, y) {
    const v = linhMachOf(sceneState.vein.locId);
    g.fillStyle = `rgb(${v.rgb})`;
    g.strokeStyle = 'rgba(20,24,30,.9)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y - 5.5); g.lineTo(x + 4.2, y); g.lineTo(x, y + 5.5); g.lineTo(x - 4.2, y);
    g.closePath();
    g.fill();
    g.stroke();
}
