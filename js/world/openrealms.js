/* ===========================================================
   PHONG THỔ TỪNG CÕI của thế giới mở. Lõi (openworld, openwild, openground, openmap) chỉ hỏi OW_REALMS[cõi]:
   - K: tỉ lệ so với Thiên Hạ Đồ. belt(h, khắc nghiệt): loại ranh giới giữa hai vùng (river, ridge, forest, marsh).
   - gulf: sông, hồ, bờ cõi không phải nước mà là khoảng hụt có vách (mây, tinh không...), tô bằng deep().
   - bridge, ford, road, peak, isles, extra, ghosts: cầu, chỗ cạn, đường, núi, đảo bay, vật rải thêm, bóng ma dật dờ.
   - air, fauna, names, steles, hermits, spots: ánh sáng, loài, tên vùng, bia, ẩn sĩ, kỳ ẩn của riêng cõi đó.
   Cõi nào có mục ở đây thì cõi đó mở. Mỗi cõi một tệp openrealm_*.js.
=========================================================== */
const OW_REALMS = {};
const OW_REALM_BASE = {
    K: 96, riverW: 156, fly: { fly_sword: 3.2, fly_step: 3.8, fly: 4.4 }, fallback: 'meadow',
    belt: (h, hard) => (h < (hard ? 0.34 : 0.5) ? 'river' : h < 0.74 ? 'ridge' : h < 0.89 ? 'forest' : 'marsh'),
    gulf: null, bridge: null, ford: 'slab', road: null, peak: null, peakRate: 0.045, isles: 0, ghosts: 0, extra: [], air: null, trees: 1, lairs: 3, kingRate: 0.075, spotRate: 0.46, fauna: {}, spots: null
};
/* Bản đồ đang mở xem cõi khác thì mọi phép tính hình thế tạm theo cõi đó (OpenMap.in) */
let owView = null;
function owRealm(id = owView || currentLocation().world) { return OW_REALMS[id] || OW_REALM_BASE; }
function owDefine(id, def) { OW_REALMS[id] = { ...OW_REALM_BASE, id, ...def }; }

/* Nền khoảng hụt: loang nhiều lớp theo ô kề nhau nên khớp mép */
function owDeep(g, X, Y, S, base, puffs, seed, n = 9, stars = null) {
    g.fillStyle = base; g.fillRect(X - 200, Y - 200, S + 400, S + 400);
    for (let i = Math.floor(X / S) - 1; i <= Math.floor(X / S) + 1; i++) for (let j = Math.floor(Y / S) - 1; j <= Math.floor(Y / S) + 1; j++) {
        const r = sceneryRand(seed + i * 911 + j * 3571);
        for (let k = 0; k < n; k++) sceneryShadow(g, (i + r()) * S, (j + r()) * S, 190 + r() * 330, 90 + r() * 150, 0.34 + r() * 0.4, puffs[k % puffs.length]);
        if (stars) for (let k = 0; k < 46; k++) { const x = (i + r()) * S, y = (j + r()) * S, q = 0.5 + r() * r() * 2.4; g.globalAlpha = 0.35 + r() * 0.65; g.fillStyle = stars[k % stars.length]; g.beginPath(); g.arc(x, y, q, 0, SCENERY_TAU); g.fill(); }
        g.globalAlpha = 1;
    }
}

/* Rải vật đã vẽ vào khoảng hụt, khớp giữa các ô: list [loại, số mỗi ô, bề ngang nhỏ, lớn, độ mờ] */
function owDeepBits(g, X, Y, S, seed, list) {
    const out = []; for (let i = Math.floor(X / S) - 1; i <= Math.floor(X / S) + 1; i++) for (let j = Math.floor(Y / S) - 1; j <= Math.floor(Y / S) + 1; j++) { const r = sceneryRand(seed + i * 577 + j * 7919); list.forEach(([kind, n, a, b, al]) => { for (let k = 0; k < n; k++) out.push([kind, (i + r()) * S, (j + r()) * S, Math.round((a + r() * (b - a)) / 24) * 24, Math.floor(r() * 3), r() < 0.5, al]); }); }
    out.sort((p, q) => p[2] - q[2]).forEach(([kind, x, y, w, v, f, al]) => { const h = w * SCENERY_PAINT[kind].ratio; if (x + w / 2 < X || x - w / 2 > X + S || y < Y || y - h > Y + S) return; const im = sceneryScaled(kind, v, w, 1, f); g.globalAlpha = al; g.drawImage(im, x - w / 2, y - h, w, h); g.globalAlpha = 1; });
}

/* Khoảng hụt: vách đá dưới bờ bắc, dưới nữa là mây, tinh không... shapes(phình, gồ ghề) trả các hình gộp */
function owGulf(G, g, shapes, B, R, X, Y, S, seed) {
    const Q = R.gulf, H = Q.drop, top = shapes(0, 13), low = shapes(-4, 20), join = l => { const p = new Path2D(); l.forEach(q => p.addPath(q)); return p; }, ink = `rgba(${B.ink},.9)`;
    g.save(); g.lineJoin = 'round';
    g.strokeStyle = `rgba(${B.light},.35)`; g.lineWidth = 34; top.forEach(p => g.stroke(p)); g.strokeStyle = ink; g.lineWidth = 7; top.forEach(p => g.stroke(p));
    g.clip(join(top)); g.fillStyle = Q.cliff?.[0] || B.rock[2]; g.fillRect(X - 200, Y - 200, S + 400, S + 400);
    /* Vân đá dựng đứng */
    for (let x = Math.floor((X - 60) / 13) * 13; x < X + S + 60; x += 13) { const k = owHash(x, 3, seed); g.fillStyle = k > 0.6 ? (Q.cliff?.[1] || B.rock[0]) : k > 0.3 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.1)'; g.fillRect(x + k * 6, Y - 200, 4 + k * 7, S + 400); }
    g.translate(0, H); g.clip(join(low)); g.translate(0, -H); Q.deep(g, X, Y, S);
    g.translate(0, H); g.strokeStyle = `rgba(${B.ink},.5)`; g.lineWidth = 5; low.forEach(p => g.stroke(p)); for (const [w, a] of [[90, 0.12], [54, 0.16], [24, 0.24]]) { g.strokeStyle = `rgba(${Q.rim},${a})`; g.lineWidth = w; low.forEach(p => g.stroke(p)); }
    g.restore();
}
/* Mẫu nước: cõi có dải màu riêng thì dùng cho mọi vùng */
function owWater(g, B, world = 768) { const R = owRealm(); return R.waterRamp ? MapArt.graded(g, 'water', world, R.waterRamp, 1) : sceneryTile(g, B, 'water', world); }

/* ---------- cầu và chỗ cạn theo cõi ---------- */
/* look: { deck: [3 màu], rail, knob, glow, style: 'jade' | 'bone' | 'gold' | 'shard' } ; hệ tọa độ như siteBridge: dòng chảy theo trục x */
function owBridge(g, f, B, look) {
    const h = f.half, L = f.len, ink = `rgba(${B.ink},.95)`, r = sceneryRand(f.x + f.y); g.save(); g.translate(f.x, f.y); g.rotate(f.a);
    if (look.glow) { g.globalAlpha = 0.55; g.drawImage(SceneryAir.puff(look.glow), -h * 2.6, -L * 0.62, h * 5.2, L * 1.24); g.globalAlpha = 1; }
    if (look.style === 'shard') {
        /* Phiến đá trôi nối bằng xích */
        for (const s of [-1, 1]) { g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(s * h * 0.8, -L / 2); g.lineTo(s * h * 0.8, L / 2); g.stroke(); g.setLineDash([9, 6]); g.strokeStyle = look.rail; g.lineWidth = 2.6; g.stroke(); g.setLineDash([]); }
        for (let y = -L / 2 + 14, k = 0; y < L / 2; y += 33, k++) { const o = (r() - 0.5) * 12, a = (r() - 0.5) * 0.2, w = h * (0.92 + r() * 0.14); g.save(); g.translate(o, y); g.rotate(a); sceneryPoly(g, [[-w, -11], [-w * 0.6, -15], [w * 0.5, -14], [w, -8], [w * 0.92, 10], [w * 0.2, 14], [-w * 0.7, 13]].map(p => [p[0] + 4, p[1] + 8]), 'rgba(6,4,18,.6)', 0); sceneryPoly(g, [[-w, -11], [-w * 0.6, -15], [w * 0.5, -14], [w, -8], [w * 0.92, 10], [w * 0.2, 14], [-w * 0.7, 13]], look.deck[k % 3], 2.2); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-w * 0.7, -11, w * 1.3, 3); g.restore(); }
        g.restore(); return;
    }
    g.fillStyle = 'rgba(8,10,24,.32)'; g.fillRect(-h - 2, -L / 2 + 22, h * 2 + 24, L - 44); g.fillStyle = ink; g.fillRect(-h - 3, -L / 2 - 3, h * 2 + 6, L + 6);
    for (let y = -L / 2, k = 0; y < L / 2; y += 17, k++) { g.fillStyle = look.deck[k % 3]; g.fillRect(-h, y, h * 2, Math.min(15.6, L / 2 - y)); g.fillStyle = 'rgba(255,255,255,.24)'; g.fillRect(-h, y, h * 2, 2.4); if (look.style === 'jade') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-h * 0.6 + r() * h, y + 4); g.quadraticCurveTo(0, y + 12, h * 0.7, y + 5); g.stroke(); } }
    const d = g.createLinearGradient(0, -L / 2, 0, L / 2); const deep = look.style === 'jade' || look.style === 'gold' ? 0.14 : 0.34; d.addColorStop(0, `rgba(16,12,30,${deep})`); d.addColorStop(0.35, 'rgba(255,255,255,.2)'); d.addColorStop(1, `rgba(16,12,30,${deep})`); g.fillStyle = d; g.fillRect(-h, -L / 2, h * 2, L);
    for (const s of [-1, 1]) {
        const x = s * (h + 7);
        if (look.style === 'bone') { for (let y = -L / 2; y <= L / 2; y += 19) for (const [c, w] of [[ink, 8], [look.rail, 5], ['rgba(255,252,232,.6)', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * (h - 5), y); g.quadraticCurveTo(x + s * 9, y - 6, x + s * 3, y - 17); g.stroke(); } continue; }
        g.fillStyle = ink; g.fillRect(x - 8, -L / 2 - 6, 16, L + 12); g.fillStyle = look.rail; g.fillRect(x - 5.6, -L / 2 - 4, 11.2, L + 8); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 5.6, -L / 2 - 4, 3, L + 8);
        for (let i = 0; i <= 4; i++) { const y = -L / 2 + i * L / 4; g.beginPath(); g.arc(x, y, 10, 0, SCENERY_TAU); g.fillStyle = look.knob; g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 3, y - 3, 2.8, 0, SCENERY_TAU); g.fill(); }
    }
    g.restore();
}
function owFord(G, g, b, w, B, kind) {
    const nx = -Math.sin(b.a), ny = Math.cos(b.a), r = sceneryRand(b.x + b.y), at = (o, s) => [b.x + nx * o + Math.cos(b.a) * s, b.y + ny * o + Math.sin(b.a) * s];
    for (let o = -w / 2 - 12; o <= w / 2 + 12; o += kind === 'lotus' ? 40 : 30) for (const s of kind === 'lotus' ? [-26, 26] : [-36, 0, 36]) {
        const [x, y] = at(o + (r() - 0.5) * 8, s + (r() - 0.5) * 12);
        if (kind === 'cloud') { for (let k = 0; k < 5; k++) { g.fillStyle = ['#ffffff', '#eef7fc', '#d8ebf5'][k % 3]; g.beginPath(); g.ellipse(x + (r() - 0.5) * 26, y + (r() - 0.5) * 9, 13 + r() * 8, 8 + r() * 4, 0, 0, SCENERY_TAU); g.fill(); } g.strokeStyle = 'rgba(90,140,170,.45)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x - 5, y + 2, 7, 2.6, 5.6); g.stroke(); }
        else if (kind === 'bone') { g.save(); g.translate(x, y); g.rotate(r() * 3); for (const [c, q] of [[`rgba(${B.ink},.95)`, 12], ['#cfc4a4', 8.4], ['#efe6cc', 3]]) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15, 0); g.lineTo(15, 0); g.stroke(); } g.restore(); }
        else if (kind === 'lotus') { g.fillStyle = 'rgba(20,40,30,.35)'; g.beginPath(); g.ellipse(x + 3, y + 5, 25, 15, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#5f9a58'; g.strokeStyle = `rgba(${B.ink},.9)`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 25, 15, 0, 0.25, 6.1); g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(220,250,190,.6)'; g.lineWidth = 1; for (let k = 0; k < 7; k++) { const a = 0.5 + k * 0.85; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 21, y + Math.sin(a) * 12); g.stroke(); } }
        else if (kind === 'shard') G.slab(g, x, y, 17 + r() * 7, 10 + r() * 4, r);
        else G.slab(g, x, y, 15 + r() * 6, 9 + r() * 4, r);
    }
}

/* Chân núi: đá vụn và bụi thấp che đường cắt phẳng. cols: [đá, đá, bụi, bụi] */
function owFoot(g, r, w, cols) {
    const L = []; for (let i = 0; i < 26; i++) { const u = (i / 25 - 0.5) * 2; L.push([u * w * 0.5, 0.4 - r() * 3.4, 2 + r() * 3.4, i % 5 < 3]); }
    L.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, stone]) => { if (stone) { sceneryPoly(g, [[x - s, y], [x - s * 0.8, y - s * 0.8], [x + s * 0.1, y - s * 1.1], [x + s, y - s * 0.5], [x + s, y]], cols[r() > 0.5 ? 0 : 1], 0.8); return; } g.fillStyle = cols[2]; g.beginPath(); g.ellipse(x, y - s * 0.4, s, s * 0.7, 0, 0, SCENERY_TAU); g.fill(); for (let k = 0; k < 7; k++) { g.fillStyle = cols[3]; g.beginPath(); g.ellipse(x + (r() - 0.5) * s * 1.4, y - s * (0.4 + r() * 0.5), s * 0.24, s * 0.17, 0, 0, SCENERY_TAU); g.fill(); } });
}

/* ---------- kỳ ẩn dùng chung kiểu mới ---------- */
/* tale: chuyện kể có lựa chọn. do: danh sách việc, cách nhau dấu cách: gain:mid, item, gem, gold, mat, hint:2, heal, fight, intel, pay */
function owTaleDo(F, s, what) {
    const loc = LOCATIONS[s.base] || currentLocation(), say = [];
    what.split(' ').forEach(w => {
        const [k, v] = w.split(':');
        if (k === 'gain') say.push(`tu vi +${formatNumber(OpenWild.gain(v || 'small', OpenWild.title(s)))}`);
        else if (k === 'item') { grantLinhBaoDrop({ source: OpenWild.title(s) }); say.push('một món linh bảo'); }
        else if (k === 'gem') { grantGemDrop({ source: OpenWild.title(s) }); say.push('một viên ngọc'); }
        else if (k === 'gold') { const n = fieldGrantGold(fieldLootRealm(loc), 1.4); say.push(`${formatNumber(n)} linh thạch`); }
        else if (k === 'mat') say.push(fieldGrantMaterial(loc, fieldLootRealm(loc), Number(v) || 3));
        else if (k === 'hint') { const n = OpenWild.hint(s.x, s.y, 9500, Number(v) || 2); if (n) say.push(`${n} chỗ lạ được ghi lên bản đồ`); }
        else if (k === 'heal') { const p = F.player; p.hp = p.maxHp; p.qi = p.qiMax; state.hp = state.totalMaxHp; F.syncedHp = state.hp; say.push('thương thế lành hẳn'); }
        else if (k === 'fight') OpenWild.ambush(F, s, v.replace(/_/g, ' '));
    });
    return say.join(', ');
}


/* Khai báo một loại kỳ ẩn của riêng cõi; w của nó nằm trong bảng spots của cõi */
function owSpot(kind, glyph, def) { OW_SPOTS[kind] = { w: 0, r: 160, ...def }; if (typeof OW_GLYPH !== 'undefined') OW_GLYPH[kind] = glyph; }
