/* ===========================================================
   TỨ THIÊN MÔN: bốn đô thành canh bốn phía Lăng Tiêu và vòng tường trời nối chúng lại.
   - Lăng Tiêu Bảo Điện ở giữa. Tường trời chạy từ góc trong của thành này sang góc trong của thành kia thành một vòng kín:
     đi bộ vào Lăng Tiêu thì phải xuyên qua một trong bốn thành.
   - TTM: mỗi thành một bảng: hướng, chân cổng nam (y1), phố ngang (ben), kiểu tường, điện của vị Đế, màu nhà, chỗ đứng của người có tên.
   - raoDung: tường trên đất cõi (openworld.js giữ, tránh và vẽ); raoTrong, raoTrongThanh: phần tường nằm trong khung của từng thành.
   - tienGioiMoi: bản lưu cũ sang bản đồ mới (chỗ đứng, sương mù, cửa động).
   Hình cổng, tháp, điện: dienlau.js. Bố cục phố: sceneryhomes.js. Người qua lại: nhipsong_thanh.js, nhipsong_troi.js. Gian nhà: phongoc.js.
=========================================================== */
const TTM = {
    nam_thien_mon: {
        huong: 'nam', de: 'viem_de', kieu: 'viem', y1: 534, ben: -255, dien: ['baodien_viem', 760, 'de_dien'], nha: 'saturate(1.45) hue-rotate(-10deg) brightness(1.04)', den: '#ff8a3a',
        cho: [[-190, 330], [190, 330], [-330, -330], [330, -330], [-560, -690], [560, -690], [-760, -330], [760, -330], [-980, -690], [980, -690]]
    },
    dong_thien_mon: {
        huong: 'dong', de: 'thanh_de', kieu: 'moc', y1: 680, ben: 105, dien: ['baodien_moc', 760, 'de_dien'], nha: 'hue-rotate(78deg) saturate(.72) brightness(1.06)', den: '#ffe08a',
        cho: [[-900, 105], [900, 105], [-300, -480], [300, -480], [-1120, 105], [1120, 105], [-560, 105], [560, 105], [-640, -700], [640, -700]]
    },
    tay_thien_mon: {
        huong: 'tay', de: 'bach_de', kieu: 'kim', y1: 514, ben: -112, dien: ['baodien_kim', 760, 'de_dien'], nha: 'grayscale(.82) brightness(1.24) contrast(1.04)', den: '#ffd070',
        cho: [[-640, -112], [640, -112], [-190, 330], [190, 330], [-1040, -112], [1040, -112], [-300, -400], [300, -400], [-640, -700], [640, -700]]
    },
    bac_thien_mon: {
        huong: 'bac', de: 'hac_de', kieu: 'thuy', y1: 900, ben: -60, dien: ['baodien_thuy', 760, 'de_dien'], nha: 'hue-rotate(196deg) saturate(.62) brightness(.74)', den: '#a8dcff',
        cho: [[-210, 700], [210, 780], [-300, -480], [300, -480], [-520, 560], [520, 480], [-640, -700], [640, -700], [-820, -60], [820, -60]]
    }
};
Object.assign(SCENERY_HOME_OF, { nam_thien_mon: 'market', dong_thien_mon: 'riverside', tay_thien_mon: 'walled', bac_thien_mon: 'lakeside' });
SCENERY_HOMES.town.push('lakeside');
/* Mùa của bốn thành: đông xuân hoa đào, nam hạ đất vàng, tây thu lá úa, bắc đông tuyết phủ */
Object.assign(SCENERY_BIOME_OF, { dong_thien_mon: 'peach', nam_thien_mon: 'holy', tay_thien_mon: 'wither', bac_thien_mon: 'snow' });

const RAO = { kieu: 'ngoc', H: 132, buoc: 1300 };
/* Khoảng cách từ điểm tới một đoạn tường [x0, y0, x1, y1] (y là đỉnh mặt tường, chân thấp hơn H) */
function raoXa(q, x, y) { return Math.hypot(Math.max(q[0] - 29 - x, 0, x - q[2] - 29), Math.max(q[1] - 30 - y, 0, y - q[3] - RAO.H)); }
/* Phần tường trời nằm trong khung của một thành, tọa độ từ tâm sân */
function raoDoan(loc) {
    const t = loc && TTM[loc.id]; if (!t) return []; if (loc._rao) return loc._rao;
    const K = thanhKhu(loc), [w, h] = sceneSizeFor(loc), L = -K.cx, R = w - K.cx, T = -K.cy, B = h - K.cy, y = t.huong === 'nam' ? K.y0 : K.y1 - RAO.H, x = t.huong === 'dong' ? K.x0 : K.x1;
    return (loc._rao = t.huong === 'nam' || t.huong === 'bac' ? [[L, y, K.x0, y], [K.x1, y, R, y]] : [[x, T, x, K.y0 - 16], [x, K.y1 - 24, x, B]]);
}
function raoTrong(loc, x, y, r) { const K = TTM[loc?.id] && thanhKhu(loc); return !!K && raoDoan(loc).some(q => raoXa(q, x - K.cx, y - K.cy) < r); }

/* Chỗ đường cõi vào khung của Lăng Tiêu và bốn thành, thẳng hàng với các cửa; sx là chiều lật của bố cục */
const raoNoi = loc => !!TTM[loc?.id] || loc?.id === 'lang_tieu';
function raoCua(loc) {
    const K = thanhKhu(loc), [w, h] = sceneSizeFor(loc);
    return [{ x: K.cx, y: h, nx: 0, ny: 1 }, { x: 0, y: K.cy + K.ben, nx: -1, ny: 0 }, { x: w, y: K.cy + K.ben, nx: 1, ny: 0 }, ...(K.bac ? [0] : [-720, 720]).map(d => ({ x: K.cx + d, y: 0, nx: 0, ny: -1 }))];
}
/* Núi và khe không được nằm trên đường từ cửa thành ra mép khung */
function raoLoi(loc, x, y, r) { if (!raoNoi(loc)) return false; const K = thanhKhu(loc); return raoCua(loc).some(q => (q.nx ? Math.abs(y - q.y) < r && (q.nx < 0 ? x < K.cx + K.x0 + r : x > K.cx + K.x1 - r) : Math.abs(x - q.x) < r && (q.ny < 0 ? y < K.cy + K.y0 + r : y > K.cy + K.y1 - r))); }
/* Đường trong khung, từ cửa thành ra tới chỗ đường cõi vào */
function raoDuong(loc, A) {
    const K = thanhKhu(loc), P = OpenWorld.land(loc.world).byId[loc.id], sx = A.sx || 1; if (!P) return;
    P.exits.forEach(e => { const x = e.x - P.x0 - K.cx, y = e.y - P.y0 - K.cy; if (e.nx) A.line(sx * Math.sign(x) * (K.x1 + 150), K.ben, sx * x, K.ben, 170); else if (e.ny > 0) A.line(0, K.y1 - 40, 0, y, 170); else A.line(sx * x, K.y0 + 150, sx * x, y, 170); });
}

/* Vòng tường trên đất cõi */
function raoDung(L) {
    if (L.id !== 'tien' || !Object.keys(TTM).every(id => L.byId[id])) return [];
    const of = h => { const id = Object.keys(TTM).find(k => TTM[k].huong === h), p = L.byId[id], K = thanhKhu(p.loc); return { x0: p.x0 + K.cx + K.x0, x1: p.x0 + K.cx + K.x1, y0: p.y0 + K.cy + K.y0, y1: p.y0 + K.cy + K.y1 }; };
    const N = of('bac'), S = of('nam'), E = of('dong'), W = of('tay'), yT = N.y1 - RAO.H, yB = S.y0, xE = E.x0, xW = W.x1;
    const list = [[xW, yT, N.x0, yT], [N.x1, yT, xE, yT], [xW, yB, S.x0, yB], [S.x1, yB, xE, yB], [xE, yT + 20, xE, E.y0 - 16], [xE, E.y1 - 24, xE, yB - 40], [xW, yT + 20, xW, W.y0 - 16], [xW, W.y1 - 24, xW, yB - 40]];
    const tower = (x, y, w = 176) => ({ x, y, w, kind: 'thap_ngoc' }), out = list.map((q, i) => {
        const flat = q[1] === q[3], len = flat ? q[2] - q[0] : q[3] - q[1], thap = []; for (let d = RAO.buoc * 0.7; d < len - 500; d += RAO.buoc) thap.push(flat ? tower(q[0] + d, q[1] + RAO.H + 8) : tower(q[0], q[1] + d + RAO.H));
        const at = thap.filter(t => L.places.every(p => L.rectDist(p, t.x, t.y) > 0));
        return { q, thap: at, f: { t: 'luy', x: q[0], y: q[1], x0: q[0], y0: q[1], x1: q[2], y1: q[3], H: RAO.H, kieu: RAO.kieu, vo: 0, s: i + 1.3, box: [q[0] - 90, q[1] - 90, q[2] + 90, q[3] + RAO.H + 90] } };
    });
    for (const [x, y] of [[xW, yT], [xE, yT], [xW, yB], [xE, yB]]) out[0].thap.push(tower(x, y + RAO.H + 14, 230));
    return out;
}
const raoGan = (L, x, y, r) => L.rao.some(s => raoXa(s.q, x, y) < r);
const raoCham = (L, x, y, pad) => L.rao.some(s => raoXa(s.q, x, y) < pad + 2);
/* Tường trời chặn cả người đang bay; x, y theo tọa độ khung của nơi đang đứng */
function raoChanBay(x, y, r) {
    if (OpenWorld.pocket || state.location !== 'lang_tieu' && !TTM[state.location] && !OpenWorld.outside(x, y)) return false;
    return OpenWorld.outside(x, y) ? raoCham(OpenWorld.land(), ...OpenWorld.world(x, y), r) : raoTrong(currentLocation(), x, y, r);
}

/* Dựng phần tường trời trong khung thành: không chừa chỗ hở nào, nối liền với tường ngoài cõi */
function raoTrongThanh(loc, A, T) {
    if (raoNoi(loc)) raoDuong(loc, A);
    if (!TTM[loc.id]) return; const { cx, cy, solids, flats } = A, H = RAO.H, block = (x, y, r) => solids.push({ x: cx + x, y: cy + y, r, k: 0, kind: 'block', layout: true });
    raoDoan(loc).forEach((q, i) => {
        const flat = q[1] === q[3]; if (flat) for (let x = q[0] - 20; x <= q[2] + 20; x += 40) for (const d of [14, H / 2, H - 34]) block(x, q[1] + d, 40); else for (let y = q[1] - 20; y <= q[3] + H; y += 34) block(q[0], y, 32);
        const o = flat ? [q[0] - (i ? 0 : 320), q[1], q[2] + (i ? 320 : 0), q[3]] : [q[0], q[1] - (i ? 0 : 320), q[2], q[3] + (i ? 320 : 0)];
        flats.push({ t: 'luy', x: cx + o[0], y: cy + o[1], x0: cx + o[0], y0: cy + o[1], x1: cx + o[2], y1: cy + o[3], H, kieu: RAO.kieu, vo: 0, s: i + 2.1, box: [cx + o[0] - 90, cy + o[1] - 90, cx + o[2] + 90, cy + o[3] + H + 90] });
        const mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2; solids.push({ x: cx + mx, y: cy + (flat ? q[1] + H + 8 : my + H) - 30, r: 0, k: 0, kind: 'thap_ngoc', w: 176, v: 0, foot: 30, f: '', layout: true, thap: true }); for (const s of [-1, 0, 1]) block(mx + s * 53, (flat ? q[1] + H + 8 : my + H) - 32, 33);
    });
}

/* ---------- phố xá thêm cho bốn thành ---------- */
/* K: khung, o: { put, house, line, flat, front, T, both, X, Y } của sceneryHome */
function phoDe(loc, A, o) {
    const t = TTM[loc.id], K = thanhKhu(loc), { put, flat, line, rand } = A, { house, both } = o, dem = t.ben;
    /* Dãy nhà sát tường hai bên, chừa hai đầu phố ngang */
    both(s => { for (let y = -1010, k = 0; y < K.y1 - 210; y += 238, k++) if (Math.abs(y - dem - 20) > 190) house(s * 1360, y, (k + (s > 0 ? 1 : 0)) % 3, 218); });
    /* Nối phố dọc qua cổng nam ra ngoài thành; đèn hai bên phố ngang */
    line(0, 500, 0, K.y1 + 240, 190);
    both(s => { for (const x of [330, 560, 790, 1020, 1240]) for (const d of [-1, 1]) put('lantern', s * x, dem + d * 98, 13, 48); for (let y = 250; y < K.y1 - 150; y += 130) put('lantern', s * 126, y, 13, 48); });
    /* Trạm phi kiếm cạnh cổng nam */
    const tram = TRAM_KIEM[loc.id]; A.solids.push({ x: A.cx + tram[0], y: A.cy + tram[1], r: 0, k: 0, kind: 'tramkiem', w: 290, v: 0, foot: 20, f: t.nha === '' ? null : '', layout: true, tram: true }); for (const q of [-96, -48, 0, 48, 96]) A.solids.push({ x: A.cx + tram[0] + q, y: A.cy + tram[1] - 18, r: 34, k: 0, kind: 'block', layout: true });
    const rai = (kind, list, r, w, e = {}) => list.forEach(([x, y]) => put(kind, x, y, r, w, { foot: 10, ...e }));
    if (t.huong === 'nam') { rai('brazier', [[-230, -640], [230, -640], [-230, 250], [230, 250], [-600, -40], [600, -40]], 26, 92, { v: 0 }); rai('ding', [[-420, -990], [420, -990]], 36, 120, { v: 0 }); rai('banner', [[-150, 470], [150, 470], [-1180, -390], [1180, -390]], 12, 74, { v: 0 }); }
    if (t.huong === 'dong') { rai('spirittree', [[-1080, -760], [1080, -760]], 40, 330); rai('bamboo', [[-900, 560], [-700, 600], [900, 560], [700, 600], [-1220, 560], [1220, 560]], 22, 190); rai('plum', [[-440, -960], [440, -960], [-420, 560], [420, 560], [-1200, -420], [1200, -420]], 24, 200); both(s => flat('garden', s * 760, -860, { cols: 3, rows: 1, w: 96, h: 66, gx: 26, gy: 30 })); }
    if (t.huong === 'tay') { rai('sword', [[-430, -960], [430, -960], [-230, -640], [230, -640]], 24, 84, { v: 0 }); rai('tl_gia', [[-1180, 60], [1180, 60], [-1180, -430], [1180, -430]], 26, 130); rai('stele', [[-150, 470], [150, 470]], 22, 80, { v: 1 }); }
    if (t.huong === 'bac') { rai('icespire', [[-430, -960], [430, -960], [-1080, 620], [1080, 620]], 44, 200, { foot: 24 }); rai('crystal', [[-240, -640], [240, -640], [-380, 640], [400, 820], [-900, 460], [900, 460]], 22, 92); rai('brazier', [[-190, 520], [190, 520]], 24, 80, { v: 0 }); both(s => { for (const [x, y, v] of [[640, 572, 0], [880, 612, 1], [1120, 470, 2]]) house(s * x, y, v, 218); }); }
    void rand;
}
/* Chỗ dựng trạm phi kiếm [x, y] từ tâm sân: ngay trong hoặc ngoài cổng, cạnh đài dịch chuyển */
const TRAM_KIEM = { nam_thien_mon: [-520, 690], dong_thien_mon: [-520, 850], tay_thien_mon: [-520, 670], bac_thien_mon: [-400, 604] };
function tramSpot(loc, plaza) { const t = TRAM_KIEM[loc.id]; return t && { id: 'tramkiem', icon: '🗡️', label: 'Trạm phi kiếm', bare: true, x: plaza.cx + t[0], y: plaza.cy + t[1] + 62, action: () => OpenMap.open() }; }

/* ---------- công thành Nam Thiên Môn: cổng thành là cổng thật, đánh dọc phố chính tới trước điện ---------- */
function thanhCongThanh(F, towers, points) {
    const t = TTM[F.locId]; if (!t || t.huong !== 'nam') return null; const P = scenePlaza(), at = (x, y) => ({ x: P.cx + x, y: P.cy + y });
    return { gate: at(0, t.y1 - 66), wallY: P.cy + t.y1 - 66, muster: at(0, t.y1 + 150), captain: at(0, t.y1 + 60), towers: [[-330, 330], [330, 330], [-520, -110], [520, -110], [-820, -330], [820, -330]].slice(0, towers).map(q => at(...q)), points: [[-640, -330], [640, -330], [0, -330], [0, -110]].slice(0, points).map(q => at(...q)), commander: at(0, -640), x0: P.cx + thanhKhu(LOCATIONS[F.locId]).x0, x1: P.cx + thanhKhu(LOCATIONS[F.locId]).x1 };
}
/* Chiếm trạm trong thành: hai trạm ở hai đầu phố ngang, một trạm trước điện */
function thanhDiem(F, n) { const t = TTM[F.locId], P = t && scenePlaza(); return t ? [[-860, t.ben], [0, -600], [860, t.ben], [0, t.ben - 200], [0, t.y1 - 200]].slice(0, n).map(([x, y]) => ({ x: P.cx + x, y: P.cy + y })) : null; }

/* ---------- bản lưu cũ ---------- */
/* Tọa độ Thiên Hạ Đồ của những nơi đã dời, trước khi dời; cỡ khung cũ của bốn cổng khi còn là hầm */
const TIEN_CU = { lang_tieu: [915, 170], nam_thien_mon: [760, 300], dong_thien_mon: [925, 380], tay_thien_mon: [240, 240], bac_thien_mon: [610, 60], da_bao: [1080, 230], bac_minh: [1200, 110] };
const TIEN_BAN = 2;
function tienGioiMoi() {
    if (state.tienBan >= TIEN_BAN) return; state.tienBan = TIEN_BAN;
    const o = state.ow, fog = state.owFog?.tien, cua = state.phuCua; if (!(o?.w === 'tien') && !fog && !Object.keys(TIEN_CU).some(id => cua?.[id])) return;
    const L = OpenWorld.land('tien'), K = owRealm('tien').K, snap = v => Math.round(v / OW.SNAP) * OW.SNAP;
    /* Góc trên trái của mỗi nơi theo bản đồ cũ */
    const cu = Object.fromEntries(L.places.map(p => { const c = TIEN_CU[p.id]; if (!c) return [p.id, [p.x0, p.y0, p.w, p.h]]; const [w, h] = TTM[p.id] ? [9000, 6000] : [p.w, p.h]; return [p.id, [snap(c[0] * K - w / 2), snap(c[1] * K - h / 2), w, h]]; }));
    /* Đang đứng ở nơi đã dời: giữ đúng chỗ so với nơi đó. Bốn thành đổi hẳn ruột, hoặc đứng ngoài hoang quanh nơi cũ: về cửa vào của nơi ấy */
    if (o?.w === 'tien' && L.byId[o.l]) {
        const p = L.byId[o.l], [x0, y0, w, h] = cu[o.l], x = o.x - x0, y = o.y - y0, trong = x > 0 && y > 0 && x < w && y < h;
        if (TIEN_CU[o.l]) state.ow = trong && !TTM[o.l] ? { ...o, x: p.x0 + x, y: p.y0 + y } : null;
        else if (!trong && (raoGan(L, o.x, o.y, 160) || L.rao.length && o.x > L.rao[0].q[0] && o.x < L.rao[1].q[2] && o.y > L.rao[0].q[1] && o.y < L.rao[2].q[1] || L.places.some(q => q !== p && L.rectDist(q, o.x, o.y) === 0) || L.solid(o.x, o.y, 30))) state.ow = null;
    }
    /* Sương mù: mỗi ô của bản đồ mới lấy theo ô cùng vị trí so với nơi gần nhất trên bản đồ cũ */
    if (fog) try {
        const S = OW_FOG, w = Math.ceil(L.W / S), h = Math.ceil(L.H / S), b = atob(fog), old = i => (b.charCodeAt(i >> 3) >> (i & 7)) & 1, out = new Uint8Array(Math.ceil(w * h / 8));
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const X = (i + 0.5) * S, Y = (j + 0.5) * S, p = L.places.reduce((m, q) => { const d = L.rectDist(q, X, Y); return d < m[0] ? [d, q] : m; }, [1e18, null])[1], c = cu[p.id], dx = TIEN_CU[p.id] ? c[0] + c[2] / 2 - p.cx : 0, dy = TIEN_CU[p.id] ? c[1] + c[3] / 2 - p.cy : 0;
            const a = Math.floor((X + dx) / S), e = Math.floor((Y + dy) / S); if (a >= 0 && e >= 0 && a < w && e < h && old(e * w + a)) { const k = j * w + i; out[k >> 3] |= 1 << (k & 7); }
        }
        let s = ''; out.forEach(v => { s += String.fromCharCode(v); }); state.owFog = { ...state.owFog, tien: btoa(s) }; if (typeof OpenMap !== 'undefined') { OpenMap.fogs = {}; OpenMap.dirty = true; }
    } catch (e) { /* sương hỏng thì để nguyên, người chơi đi lại là mở */ }
    /* Cửa động tự đặt ngoài hoang quanh nơi đã dời, hoặc nay nằm trên tường trời: về linh nhãn của nơi ấy. Trong khung nơi không đổi ruột thì giữ */
    if (cua) L.places.forEach(p => {
        const d = cua[p.id]; if (!d) return; const ngoai = d.x < 0 || d.y < 0 || d.x > p.w || d.y > p.h, X = p.x0 + d.x, Y = p.y0 + d.y;
        if (TTM[p.id] || ngoai && (TIEN_CU[p.id] || raoGan(L, X, Y, 260) || L.solid(X, Y, 90) || L.places.some(q => q !== p && L.rectDist(q, X, Y) < 60))) { delete cua[p.id]; if (typeof log === 'function') log(`⛰️ Tiên Giới dời đất dựng tường trời. Động phủ ở ${p.loc.name} dời về ngay trên linh nhãn.`); }
    });
    if (state.location in TIEN_CU && typeof log === 'function') log('🗺️ Bản đồ Tiên Giới vừa đổi: Lăng Tiêu ở giữa, bốn thành canh bốn phía.');
}
