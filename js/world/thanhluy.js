/* ===========================================================
   THÀNH LŨY: tường thành, cổng, tháp góc và khu cung điện.
   - thanhKhu(loc): khung có tường của một nơi (tọa độ từ tâm quảng trường). Địa hình, ổ quái, linh mạch, bãi bay hỏi khung này để
     đứng hẳn ra ngoài; người rải khắp nơi thì tránh dải tường. Nhờ vậy tường dựng liền, không thủng chỗ vô cớ.
   - luyDung(): dựng tường quanh khung, cổng nam, hai cửa bên, cửa bắc, tháp góc. Tường nướng vào ô đất (SceneryGround.siteLuy).
   - thanhCung(): bố cục cung điện (Lăng Tiêu, Tử Tiêu, Thần Đình, Cực Lạc, Yêu Đình). thanhTrai(): trại gỗ, trấn đổ nát.
   Hình cổng, tháp, đại điện: dienlau.js.
=========================================================== */
/* Mỗi kiểu tường: h cao mặt tường, cổng [hình, bề ngang, nửa lối đi so với bề ngang], tháp [hình, bề ngang], f lọc màu */
const LUY = {
    gach: { h: 124, cong: ['citygate', 520, 0.17], thap: ['turret', 190] },
    ngoc: { h: 132, cong: ['thienmon', 720, 0.1], thap: ['thap_ngoc', 190] },
    tu: { h: 132, cong: ['thienmon_tu', 720, 0.1], thap: ['thap_tu', 190] },
    than: { h: 132, cong: ['thienmon_than', 720, 0.1], thap: ['thap_than', 190] },
    chua: { h: 96, cong: ['sonmon', 500, 0.13], thap: ['thap_chua', 180] },
    vien: { h: 92, cong: ['gate', 430, 0.3], thap: ['thap_vien', 170] },
    go: { h: 100, cong: ['traimon', 460, 0.2], thap: ['tower', 150] },
    ma: { h: 132, cong: ['mamon', 560, 0.15], thap: ['thap_ma', 190] },
    yeu: { h: 112, cong: ['yeumon', 540, 0.18], thap: ['thap_yeu', 180] },
    quy: { h: 124, cong: ['quymon', 560, 0.15], thap: ['thap_quy', 190] },
    moc: { h: 132, cong: ['thienmon_moc', 760, 0.105], thap: ['thap_moc', 190] },
    viem: { h: 132, cong: ['thienmon_viem', 800, 0.105], thap: ['thap_viem', 190] },
    kim: { h: 132, cong: ['thienmon_kim', 760, 0.105], thap: ['thap_kim', 190] },
    thuy: { h: 132, cong: ['thienmon_thuy', 760, 0.105], thap: ['thap_thuy', 190] }
};
const LUY_CUA_NOI = {
    thanh_thuy: 'go', van_long: 'gach', van_tien: 'ngoc', da_bao: 'ngoc', vo_cuong: 'gach', hac_thi: 'quy', yeu_do: 'yeu', phong_do: 'quy', manh_ba: 'quy', tu_la: 'ma', thanh_thi: 'ngoc', dao_gia_am: 'vien', co_thu: 'vien',
    kiem_trung: 'gach', thiet_cot: 'gach', huyet_sat: 'ma', huyen_phap: 'gach', van_thu: 'yeu', ngu_trang: 'vien', ban_co_dien: 'yeu', thanh_van: 'vien',
    dao_tri: 'ngoc', xien_giao: 'ngoc', tiet_giao: 'vien', nhan_giao: 'chua', oa_giao: 'chua', tay_giao: 'chua', tru_tien: 'gach', bat_hoang: 'go', u_minh: 'ma', thai_ho: 'vien', yeu_ha: 'yeu',
    bat_canh: 'ngoc', ngoc_hu: 'ngoc', bich_du: 'ngoc', oa_hoang: 'ngoc', thanh_the: 'gach', thanh_ma: 'ma', van_yeu: 'yeu',
    thien_kiem: 'gach', bat_diet: 'gach', ma_vuc: 'ma', phap_gioi: 'ngoc', yeu_tinh: 'yeu', am_gioi: 'quy', thap_dien: 'quy', thuy_van: 'chua', minh_ha: 'ma'
};
/* Chính điện sau cùng trục sân của từng nơi: [hình, bề ngang, gian phòng gắn cửa] */
const DIEN_CUA_NOI = {
    ngoc: ['baodien_ngoc', 640], vien: ['baodien_vien', 580], chua: ['baodien_phat', 640], gach: ['baodien_vien', 580], ma: ['baodien_ma', 660], yeu: ['baodien_yeu', 640], quy: ['baodien_quy', 660], go: ['baodien_vien', 540]
};
const DIEN_RIENG = { ngoc_hu: ['baodien_ngoc', 700], bat_canh: ['thiendan', 560], oa_hoang: ['thiendan_oa', 560], oa_giao: ['thiendan_oa', 520], nhan_giao: ['baodien_vien', 620], phong_do: ['baodien_quy', 640, 'phan_quan'], tu_la: ['baodien_ma', 620, 'binh_phong'], thap_dien: ['baodien_quy', 760, 'phan_quan'] };
/* Cung điện: kiểu tường, đại điện, cổng, lọc màu cho nhà phụ */
const CUNG = {
    lang_tieu: { kieu: 'ngoc', dien: ['baodien', 1260, 'dien_chau'], cong: ['thienmon', 900], phu: 'baodien_ngoc', nha: 'hue-rotate(-30deg) saturate(1.5) brightness(1.12)', tru: 'trulong', san: 'ngoc' },
    tu_tieu: { kieu: 'tu', dien: ['thiendan_tu', 900, 'dai_dien'], cong: ['thienmon_tu', 760], phu: 'baodien_tu', nha: 'hue-rotate(150deg) saturate(.75) brightness(1.02)', tru: 'trulong', san: 'tu' },
    than_dinh: { kieu: 'than', dien: ['thandien', 1120, 'dien_chau'], cong: ['thienmon_than', 800], phu: 'baodien_than', nha: 'hue-rotate(170deg) saturate(.6) brightness(.8)', tru: 'trulong', truF: 'grayscale(.7) brightness(.8)', san: 'than' },
    cuc_lac: { kieu: 'chua', dien: ['baodien_phat', 1060, 'dai_dien'], cong: ['sonmon', 620], phu: 'baodien_phat', nha: 'sepia(.5) saturate(1.7) hue-rotate(-12deg) brightness(1.1)', tru: 'trukinh', san: 'phat', sen: true },
    yeu_dinh: { kieu: 'ngoc', vo: 1, dien: ['baodien_tan', 1080], cong: ['yeumon', 640], phu: 'baodien_tan', nha: 'sepia(.5) saturate(.8) brightness(.72)', tru: 'pillar', san: 'tan' }
};
/* Nơi hoang có một công trình lớn đứng riêng, không tường: [hình, bề ngang, gian phòng] */
const DIEN_HOANG = { quang_han: ['thiendan_nguyet', 560], linh_son: ['baodien_phat', 820], sinh_tu: ['baodien_quy', 560, 'phan_quan'] };
/* Cổng đứng một mình trước vùng hoang: [hình, bề ngang, kiểu tường nối hai bên hoặc null] */
const CONG_HOANG = { quy_mon: ['quymon', 600, 'quy'], phi_thang: ['thienmon', 620, 'ngoc'], phi_thang_tri: ['thienmon', 560, null] };
const TRAI = { hac_phong: { kieu: 'go' }, co_lac: { kieu: 'gach', vo: 1 } };
/* Hầm có cửa: cổng lớn áp ngay lối vào phía nam. Người chơi đã vào trong thì cổng ẩn đi (an: 0) để khỏi che sảnh */
const CONG_HAM = {
    yeu_quan: ['yeumon', 820], yeu_hoang_dien: ['yeumon', 760, 'saturate(1.3) hue-rotate(-14deg)'], long_cung: ['thienmon_long', 760], dia_nguc: ['quymon', 700], vo_gian: ['quymon', 700, 'hue-rotate(180deg) saturate(1.4)'], ma_uyen: ['mamon', 680]
};
/* Chân cổng nam (tính từ tâm sân) theo khuôn sân */
const LUY_NAM = { mount: 534, lakeside: 554, temple: 444, demon: 544, market: 534, riverside: 500, walled: 514 };
const LUY_CUA_BEN = { mount: -112, lakeside: -60, temple: -60, demon: -80, market: -255, riverside: -60, walled: -112 };

function thanhKhu(loc) {
    if (!loc || loc.seatOnly || loc.type === 'dungeon') return null;
    if (loc._khu !== undefined) return loc._khu;
    let K = null;
    if (TTM[loc.id]) { const t = TTM[loc.id]; K = { x0: -1500, x1: 1500, y0: -1420, y1: t.y1, ben: t.ben, bac: false, kieu: t.kieu, dien: t.dien, do: true }; }
    else if (CUNG[loc.id]) { const c = CUNG[loc.id]; K = { x0: -1480, x1: 1480, y0: -2060, y1: 500, ben: -260, kieu: c.kieu, vo: c.vo, cung: c, cong: c.cong, dien: c.dien }; }
    else if (TRAI[loc.id]) K = { x0: -1060, x1: 1060, y0: -1300, y1: 514, ben: -112, bac: true, ...TRAI[loc.id], trai: true };
    else if (DIEN_HOANG[loc.id]) K = { x0: -460, x1: 460, y0: -1640, y1: -1130, tran: true, dien: DIEN_HOANG[loc.id] };
    else if (loc.type === 'town' || loc.type === 'sect') {
        const n = sceneryHomeOf(loc), kieu = LUY_CUA_NOI[loc.id] || 'vien', sect = loc.type === 'sect', dien = DIEN_RIENG[loc.id] || (sect ? DIEN_CUA_NOI[kieu] : null);
        K = { x0: -1240, x1: 1240, y0: dien ? -1420 : -1280, y1: LUY_NAM[n], ben: LUY_CUA_BEN[n], bac: !dien, kieu, dien };
    }
    if (K) { const P = scenePlazaOf(loc); K.cx = P.cx; K.cy = P.cy; }
    return (loc._khu = K);
}
/* Tâm quảng trường của một nơi mà không phụ thuộc SCENE_W đang đặt cho nơi khác */
function scenePlazaOf(loc) { const [w, h] = sceneSizeFor(loc); return { cx: w / 2, cy: h - (loc.san || 740) }; }
/* Chỗ đặt chân khi tới, tính từ mép trên của khung nơi đó */
function noiVao(loc) { const [, h] = sceneSizeFor(loc); return loc.vao ? h - (loc.san || 740) + loc.vao : h - 150; }
/* Khung có đụng hình tròn (tọa độ bản đồ) không */
function thanhNe(loc, x, y, r) { const K = thanhKhu(loc); return !!K && x > K.cx + K.x0 - r && x < K.cx + K.x1 + r && y > K.cy + K.y0 - r && y < K.cy + K.y1 + r; }

/* Người rải khắp nơi: trong cung có chỗ đứng riêng quanh sân chầu; nơi khác thì tránh dải tường và chính điện */
const CUNG_CHO = [[-330, -1210], [330, -1210], [-520, -640], [520, -640], [-600, -1180], [600, -1180], [-720, -400], [720, -400], [-860, 240], [860, 240]];
function thanhNguoi(spot, loc, plaza, idx) {
    const K = thanhKhu(loc); if (!K) return false;
    if (K.cung) { const p = CUNG_CHO[idx % CUNG_CHO.length], k = Math.floor(idx / CUNG_CHO.length); spot.x = plaza.cx + p[0]; spot.y = plaza.cy + p[1] + k * 90; return true; }
    /* Thành của bốn vị Đế: người có tên đứng dọc phố chính và gần cổng, không lạc ngoài đồng */
    if (K.do) { const c = TTM[loc.id].cho, p = c[idx % c.length]; spot.x = plaza.cx + p[0]; spot.y = plaza.cy + p[1] + Math.floor(idx / c.length) * 80; return true; }
    let x = spot.x - plaza.cx, y = spot.y - plaza.cy;
    if (K.tran) { if (x > K.x0 - 60 && x < K.x1 + 60 && y > K.y0 - 60 && y < K.y1 + 60) spot.x = plaza.cx + (x < 0 ? K.x0 - 140 : K.x1 + 140); return false; }
    const H = LUY[K.kieu].h, G = 150, inX = x > K.x0 - G && x < K.x1 + G, inY = y > K.y0 - G && y < K.y1 + G;
    if (inX && inY) {
        if (Math.abs(x - K.x0) < G) x = K.x0 + (x < K.x0 ? -G : G); else if (Math.abs(x - K.x1) < G) x = K.x1 + (x < K.x1 ? -G : G);
        if (y < K.y0 + H + 110) y = y < K.y0 ? K.y0 - G : K.y0 + H + 130; else if (y > K.y1 - H - 110) y = y > K.y1 ? K.y1 + G : K.y1 - H - 130;
        if (K.dien && Math.abs(x) < K.dien[1] / 2 + 60 && y < -960) x = (x < 0 ? -1 : 1) * (K.dien[1] / 2 + 110);
    }
    spot.x = plaza.cx + x; spot.y = plaza.cy + y; return false;
}

/* ---------- dựng tường ---------- */
/* T: bộ dụng cụ sceneryTools; A: bộ của sceneryCompose. Trả { luy, cong } */
function luyKit(A, T, kieu, vo = 0) {
    const { cx, solids, flats, rand } = A, { X, Y, block, open } = T, H = LUY[kieu].h;
    const hash = (a, b = 0) => owHash(Math.round(a), Math.round(b), 91);
    /* Dải ngang: y là đỉnh mặt tường, chân ở y + H. Dải dọc: từ y0 tới y1, chân đầu dưới ở y1 + H. gaps [[tâm, nửa rộng]] */
    const luy = (x0, y0, x1, y1, gaps = [], o = {}) => {
        const flat = y0 === y1, len = flat ? x1 - x0 : y1 - y0, broken = o.vo ?? vo; let from = null;
        const end = d => {
            if (from !== null && d - from > 50) {
                const a = flat ? [Math.min(X(x0 + from), X(x0 + d)), Y(y0)] : [X(x0), Y(y0 + from)], b = flat ? [Math.max(X(x0 + from), X(x0 + d)), Y(y0)] : [X(x0), Y(y0 + d)];
                if (flat) for (let x = a[0] + 24; ; x += 40) { x = Math.min(x, b[0] - 24); block(x, a[1] + 14, 40); block(x, a[1] + H - 34, 40); if (H > 110) block(x, a[1] + H / 2, 40); if (x >= b[0] - 24) break; }
                else { for (let y = a[1]; ; y += 34) { y = Math.min(y, b[1]); block(a[0], y, 32); if (y >= b[1]) break; } for (let y = b[1] + 30; y <= b[1] + H - 18; y += 30) block(a[0], y, 30); }
                flats.push({ t: 'luy', x: a[0], y: a[1], x0: a[0], y0: a[1], x1: b[0], y1: b[1], H, kieu, vo: broken, s: rand() * 9, box: [a[0] - 90, a[1] - 90, b[0] + 90, b[1] + H + 90] });
            }
            from = null;
        };
        for (let d = 0; ; d += 20) {
            const last = d >= len, D = last ? len : d, px = flat ? X(x0 + D) : X(x0), py = flat ? Y(y0) : Y(y0 + D), gap = gaps.some(q => Math.abs(q[0] - (flat ? x0 : y0) - D) < q[1]) || (broken && D > 60 && len - D > 60 && hash((flat ? x0 : y0) + Math.floor(D / 260) * 7, y0 + x0) < 0.26);
            const good = !gap && open(px, py + (flat ? H / 2 : 0), flat ? H / 2 : 30);
            if (good) { if (from === null) from = D; if (last) end(D); } else { if (!gap) (luyKit.hong ||= []).push([Math.round(px - cx), Math.round(py - A.cy)]); end(Math.max(0, D - 20)); }
            if (last) break;
        }
    };
    /* Cổng đi qua được: chân ở y; thân đặc hai bên lối */
    const cong = (kind, x, y, w, half, f = null) => {
        solids.push({ x: X(x), y: Y(y) - 10, r: 0, k: 0, kind, w, v: 0, foot: 10, f, layout: true, cong: true });
        for (const s of [-1, 1]) for (let q = half * w + 34; ; q += 48) { q = Math.min(q, w / 2 - 22); block(X(x) + s * q, Y(y) - 34, 32); block(X(x) + s * q, Y(y) - 78, 30); if (q >= w / 2 - 22) break; }
    };
    const thap = (kind, x, y, w, f = null) => {
        if (!open(X(x), Y(y) - 26, w * 0.3)) return;
        solids.push({ x: X(x), y: Y(y) - 30, r: 0, k: 0, kind, w, v: 0, foot: 30, f, layout: true, thap: true });
        for (const s of [-1, 0, 1]) block(X(x) + s * w * 0.3, Y(y) - 32, w * 0.19);
    };
    return { luy, cong, thap, H };
}

/* Vây tường quanh khung của nơi này. o.song: tung độ sông cắt hai tường bên */
function luyVay(loc, A, T, o = {}) {
    const K = thanhKhu(loc), S = LUY[K.kieu], M = luyKit(A, T, K.kieu, K.vo), H = S.h, { luy, cong, thap } = M, f = o.f ?? null;
    const [ck, cw0, chalf] = S.cong, C = K.cong || [ck, cw0], cw = C[1], half = (LUY_NUA[C[0]] ?? chalf), yb = K.y1 - H, yt = K.y0, g = 108, [tk, tw] = S.thap, song = o.song;
    const both = fn => [-1, 1].forEach(fn), gn = K.bac ? [[0, 128]] : [[-720, 128], [720, 128]];
    luy(K.x0, yt, K.x1, yt, gn);
    both(s => {
        const x = s < 0 ? K.x0 : K.x1, cuts = [[K.ben - g - H, K.ben + g + 26]]; if (song) cuts.push([song[s < 0 ? 0 : 1] - 96 - H, song[s < 0 ? 0 : 1] + 122]); let from = yt + 20;
        cuts.concat([[yb, 0]]).forEach(([a, b]) => { if (a - from > 60) luy(x, from, x, a); from = b; });
    });
    luy(K.x0, yb, K.x1, yb, [[0, cw / 2 - 26]]);
    cong(C[0], 0, K.y1, cw, half, C[2] ?? f);
    /* Tháp góc, tháp hai bên cửa phụ, vọng lâu giữa tường */
    both(s => {
        const x = s * K.x1; thap(tk, x, yt + H + 14, tw, f); thap(tk, x, K.y1 + 12, tw, f); if (K.do) { const y = K.ben + g + 74; A.solids.push({ x: T.X(x), y: T.Y(y) - 10, r: 0, k: 0, kind: `cuaben_${K.kieu}`, w: 250, v: 0, foot: 10, f: null, layout: true, cong: true }); for (const q of [-78, 0, 78]) { T.block(T.X(x) + q, T.Y(y) - 34, 36); T.block(T.X(x) + q, T.Y(K.ben - g - 34), 34); } } else { thap(tk, x, K.ben - g + 4, tw * 0.8, f); thap(tk, x, K.ben + g + H * 0.9, tw * 0.8, f); }
        for (const q of [0.62]) thap(tk, s * (cw / 2 + (K.x1 - cw / 2) * q * 0.86), K.y1 + 8, tw * 0.74, f);
        gn.forEach(q => thap(tk, q[0] + s * 164, yt + H + 8, tw * 0.72, f));
        if (song) thap(tk, x, song[s < 0 ? 0 : 1] - 92, tw * 0.8, f);
    });
    raoTrongThanh(loc, A, T);
    return { ...M, hubs: [[K.x0 - 170, K.ben], [K.x1 + 170, K.ben], ...(K.bac ? [[0, yt - 150]] : [[-720, yt - 150], [720, yt - 150]]), [0, K.y1 + 130]].map(p => [T.X(p[0]), T.Y(p[1])]) };
}
/* Nửa lối đi của từng hình cổng, tính theo bề ngang */
const LUY_NUA = { citygate: 0.17, ...Object.fromEntries(['', '_tu', '_than', '_dong', '_tay', '_bac', '_long', '_moc', '_viem', '_kim', '_thuy'].map(k => [`thienmon${k}`, 0.105])), sonmon: 0.13, gate: 0.3, paifang: 0.36, traimon: 0.2, mamon: 0.15, yeumon: 0.18, quymon: 0.15 };

function congHoang(loc, A, T) {
    const D = CONG_HOANG[loc.id]; if (!D) return;
    const [kind, w, kieu] = D, M = luyKit(A, T, kieu || 'ngoc'), S = LUY[kieu || 'ngoc'], both = f => [-1, 1].forEach(f);
    if (kieu) both(s => { const a = s * (w / 2 - 26), b = s * 700; M.luy(Math.min(a, b), 500 - S.h, Math.max(a, b), 500 - S.h); M.thap(S.thap[0], s * 700, 510, S.thap[1] * 0.86); });
    M.cong(kind, 0, 500, w, LUY_NUA[kind]);
}

/* Chính điện lớn cuối trục sân: nền chắn theo bề ngang, gắn cửa phòng */
function dienLon(A, T, D, x, y, o = {}) {
    const [kind, w, phong] = D, { X, Y, block } = T, sau = Math.min(190, w * 0.17);
    A.solids.push({ x: X(x), y: Y(y) - 34, r: 0, k: 0, kind, w, v: 0, foot: 34, f: o.f ?? null, layout: true, dien: true, ...(phong || o.phong ? { phong: phong || o.phong } : {}) });
    const R = 46, n = Math.ceil((w - R * 2) / 74); for (let i = 0; i <= n; i++) for (let d = 48; d < sau + 60; d += 68) block(X(x) - w / 2 + R + (w - R * 2) * i / n, Y(y) - d, R);
    A.front.push({ x: X(x), y: Y(y), w });
}

/* ---------- cung điện ---------- */
function thanhCung(loc, A) {
    const { cx, rand, solids, flats, put, line, pond, B } = A, C = CUNG[loc.id], K = thanhKhu(loc), T = sceneryTools(A, true), { X, Y } = T, both = f => [-1, 1].forEach(f), HALL = [[-92, 18, 46], [92, 18, 46], [-60, -34, 50], [60, -34, 50]];
    const san = (x0, y0, x1, y1, o = {}) => flats.push({ t: 'san', x: cx, y: Y(y0), x0: Math.min(X(x0), X(x1)), x1: Math.max(X(x0), X(x1)), y0: Y(y0), y1: Y(y1), kieu: C.san, s: 1, box: [Math.min(X(x0), X(x1)) - 40, Y(y0) - 40, Math.max(X(x0), X(x1)) + 40, Y(y1) + 40], ...o });
    /* Sân ngoài, sân chầu, trục thần đạo */
    line(0, 700, 0, 520, 230); both(s => { line(s * 860, K.ben, s * 1680, K.ben, 130); line(s * 720, -1700, s * 720, -2230, 110); line(s * 1375, -1500, s * 720, -1760, 96); line(s * 1375, K.ben, s * 1375, -1500, 90); });
    san(-880, -430, 880, 360); san(-860, -1400, 860, -470, { chau: true }); san(-120, 360, 120, 520, { truc: true });
    const M = luyVay(loc, A, T);
    if (!C.vo) T.terrace(-545, -1360, 1360, [0, -620, 620]);
    dienLon(A, T, C.dien, 0, -1450);
    const nho = (k, x, y, r, w, o) => put(k, x, y, r, w, o);
    both(s => {
        for (const y of [-650, -900, -1150, -1395]) nho(C.tru, s * 420, y, 20, C.tru === 'pillar' ? 92 : 88, { v: 0, f: C.truF, foot: 10 });
        for (const y of [-330, -60, 210]) nho(C.tru, s * 800, y, 20, C.tru === 'pillar' ? 84 : 80, { v: 0, f: C.truF, foot: 10 });
        nho(C.vo ? 'brazier' : 'ding', s * 250, -1290, 40, 112, { v: 0, foot: 14 });
        for (const y of [-660, -840]) nho('lantern', s * 210, y, 15, 58); for (const y of [560, 640]) nho('lantern', s * 170, y, 14, 52);
        /* Nhà phụ hai bên: điện thờ, trực phòng, kho sổ */
        const hall = (x, y) => { if (put(C.phu, x, y, 72, 400, { v: 0, blocks: HALL, foot: 40 })) A.front.push({ x: X(x), y: Y(y) + 40, w: 400 }); };
        hall(s * 1075, -720); hall(s * 1075, -1090); put('pagoda', s * 1010, -1540, 60, 210, { v: 0, foot: 24, f: C.nha });
        for (const [x, y, v] of [[1210, 60, 0], [1210, 280, 1]]) put('house', s * x, y, 72, 235, { v, foot: 34, flip: s < 0, f: C.nha });
        if (C.sen) pond(s * 1010, 190, 130, 90);
    });
    /* Cây hai bên sân ngoài và dọc tường */
    const trees = C.vo ? ['deadtree'] : B.snowy ? ['pine'] : loc.id === 'than_dinh' ? ['crystal'] : loc.id === 'cuc_lac' ? ['willow', 'plum'] : ['plum', 'pine', 'plum'], pick = T.pick;
    both(s => { for (const [x, y] of [[960, 330], [1120, -130], [1360, 170], [1180, -470], [905, -880], [905, -1260], [1180, -1330], [1010, -1880], [560, -1900], [1340, -1760], [430, 270], [600, 320], [980, -360]]) put(pick(trees), s * x, y, 24, 175 + rand() * 50); });
    if (C.vo) for (let i = 0; i < 60; i++) A.flat('rock', (rand() - 0.5) * 2400, -1900 + rand() * 2300, { w: 12 + rand() * 30 });
    for (let i = 0; i < 40; i++) { const x = (rand() - 0.5) * 2700; if (Math.abs(x) > 940) A.flat('bush', x, -1900 + rand() * 2300, { w: 34 + rand() * 30 }); }
    return { name: 'cung', hubs: M.hubs, court: false, pick };
}

/* Trại gỗ của giặc và trấn hoang đổ nát */
function thanhTrai(loc, A) {
    const { rand, put, line, flat, B } = A, K = thanhKhu(loc), T = sceneryTools(A, !!K.vo), both = f => [-1, 1].forEach(f), M = luyVay(loc, A, T), F = K.vo ? 'sepia(.45) saturate(.6) brightness(.62)' : 'sepia(.35) saturate(.9) brightness(.86)';
    line(0, 700, 0, -120, 130, !!K.vo); line(0, -120, 0, -1460, 110, !!K.vo); both(s => { line(s * 60, K.ben, s * 1230, K.ben, 96, !!K.vo); line(s * 560, -90, s * 560, -760, 84, !!K.vo); });
    T.clear(0, -40, 380, 190); T.clear(0, -890, 280, 150);
    const nha = (x, y, v) => put('house', x, y, 72, 225, { v, foot: 34, flip: x < 0, f: F });
    [[-380, -500, 0], [380, -500, 1], [-800, -480, 2], [800, -480, 0], [-820, 240, 1], [820, 240, 2], [-430, 260, 0], [430, 260, 1], [-780, -960, 1], [780, -960, 0], [-460, -1040, 2], [460, -1040, 1]].forEach(q => nha(...q));
    both(s => { for (const y of [420, 250, 90]) put(K.vo ? 'pillar' : 'banner', s * 130, y, 14, 72, { v: s < 0 ? 0 : 1 }); put(K.vo ? 'log' : 'brazier', s * 250, 60, 26, 88, { foot: 12 }); });
    if (!K.vo) for (const [x, y] of [[-660, -240], [650, -250], [-250, -700], [260, -720]]) put('fence', x, y, 14, 110);
    const trees = K.vo ? ['deadtree', 'deadtree', 'log'] : B.wildKinds.map(k => k[0]).filter(k => !['crag', 'log', 'fern', 'shrub'].includes(k));
    for (let i = 0; i < 16; i++) put(T.pick(trees), (rand() < 0.5 ? -1 : 1) * (600 + rand() * 380), -1080 + rand() * 1400, 24, 150 + rand() * 60);
    for (let i = 0; i < 26; i++) flat(i % 3 ? 'bush' : 'rock', (rand() - 0.5) * 1900, -1100 + rand() * 1450, { w: 20 + rand() * 34 });
    return { name: 'trai', hubs: M.hubs, court: false, pick: T.pick };
}

/* ---------- cổng ngoài lối vào hầm: đứng trên đất hoang phía nam khung nên chắn riêng ---------- */
function congHam(loc, out) {
    const D = CONG_HAM[loc.id]; if (!D || !owOn(loc)) return;
    const [kind, w, f] = D, x = SCENE_W / 2, y = SCENE_H + 74, half = LUY_NUA[kind] * w, ngoai = [];
    out.push({ x, y: y - 10, r: 0, k: 0, kind, w, v: 0, foot: 10, f: f ?? null, layout: true, cong: true, an: 0 });
    for (const s of [-1, 1]) for (let q = half + 34; ; q += 48) { q = Math.min(q, w / 2 - 22); ngoai.push([x + s * q, y - 34, 32]); if (q >= w / 2 - 22) break; }
    out.layout.ngoai = ngoai;
}
function luyNgoai(x, y, pad) { const l = sceneState.decor?.layout?.ngoai; return !!l && Math.abs(x - SCENE_W / 2) < 620 && l.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2] + pad); }

/* ---------- vẽ tường, nướng vào ô đất ---------- */
(() => {
    const INK = 'rgba(30,24,24,.96)', h1 = (a, b = 0) => owHash(Math.round(a), Math.round(b), 91), pick = (l, a, b) => l[Math.floor(h1(a, b) * l.length) % l.length];
    const NGOC = { than: ['#e3eaec', '#d3dee2', '#edf2f1', '#c7d4da'], vua: '#94a8b4', de: '#8ea3b3', dai: '#d9a93c', ngoi: ['#3d6fb0', '#2c5590', '#6d9bd2'], song: '#e0b44e', cot: '#b23a2e', goc: 'ngoc' };
    const V = {
        tu: { ...NGOC, than: ['#ece4f2', '#dfd3ea', '#f5f0f8', '#d3c4e2'], vua: '#a493b8', de: '#9583ac', ngoi: ['#7446b4', '#523088', '#a884dc'], cot: '#a03a62' },
        than: { ...NGOC, than: ['#454070', '#3b3662', '#504a7e', '#352f58'], vua: '#1a1634', de: '#28234a', dai: '#c9b4ff', ngoi: ['#2c2650', '#1e1a3a', '#5c5290'], song: '#f0c65a', cot: '#8478c0' },
        gach: { than: ['#8b8378', '#9a9185', '#7d756b', '#a39a8c'], vua: '#5d564e', dinh: '#b9b09c', bong: '#6f685e', rang: ['#cbc2ad', '#958c7c'] },
        ngoc: NGOC,
        /* Ruột cung (ruotcung.js): cổng đông mái vàng, cổng tây mái tía, cổng bắc mái bạc, long cung mái lam ngọc */
        moc: { ...NGOC, than: ['#e8eed8', '#dbe4c6', '#f1f5e6', '#cfdab4'], vua: '#8fa06e', de: '#7f8f5e', dai: '#d8c26a', ngoi: ['#3f8a4e', '#2c6a3a', '#7fc07a'], song: '#d8b04a', cot: '#7a4a28' },
        viem: { ...NGOC, than: ['#f4dfc2', '#ecd0aa', '#fae9d2', '#e2c096'], vua: '#b08a5c', de: '#8f5a3a', dai: '#f0b83e', ngoi: ['#c23a22', '#92240f', '#ea6e44'], song: '#ffd25e', cot: '#8a1a14' },
        kim: { ...NGOC, than: ['#f3f2ee', '#e6e5e0', '#fbfaf7', '#d9d8d4'], vua: '#a3a4a8', de: '#8b8f98', dai: '#e0ac34', ngoi: ['#aab4c2', '#808b9c', '#dfe6ee'], song: '#e8b23c', cot: '#c08a24' },
        thuy: { ...NGOC, than: ['#4a5c7a', '#405170', '#566a8a', '#394863'], vua: '#1e2a40', de: '#26334c', dai: '#8ec4ee', ngoi: ['#223250', '#16223a', '#4f6c9a'], song: '#dff0ff', cot: '#7fb0de' },
        dong: { ...NGOC, than: ['#f5ecdc', '#ecdfc8', '#fbf4e8', '#e2d2b6'], vua: '#b89a6a', de: '#b8a27c', ngoi: ['#d8a033', '#b07c1e', '#f3d071'], song: '#b23a2e' },
        tay: { ...NGOC, than: ['#eee2e6', '#e2d2da', '#f6eef0', '#d6c2cc'], vua: '#a08494', de: '#977c90', ngoi: ['#8a4a7a', '#66315a', '#c084ae'], cot: '#8a3a5a' },
        bac: { ...NGOC, than: ['#eaf2f8', '#dbe7f1', '#f5fafd', '#cad9e6'], vua: '#8fa5bc', de: '#8198b0', dai: '#b4cadc', ngoi: ['#9fb9d0', '#7592b0', '#dfeefa'], song: '#eef7ff', cot: '#3f5f8e' },
        hoang: { ...NGOC, than: ['#d8b88e', '#c9a679', '#e6caa2', '#ba956a'], vua: '#7c5c3c', de: '#7a5e44', ngoi: ['#a8322a', '#7c2019', '#d8685a'], cot: '#2f5a3c' },
        bien: { ...NGOC, than: ['#a8d4d0', '#96c6c4', '#bde2dc', '#86b8ba'], vua: '#4e8488', de: '#5a9496', dai: '#f0c86a', ngoi: ['#1f8a86', '#146462', '#63c8bc'], song: '#f0c86a', cot: '#d86a5a' },
        chua: { than: ['#b8523c', '#ad4a36', '#c05a42'], vua: '#8a3a2a', de: '#b3a78e', dai: '#e2b858', ngoi: ['#58724f', '#42593c', '#86a06c'], song: '#34452f' },
        vien: { than: ['#f0e9da', '#e9e1d0', '#f4eee1'], vua: '#d3c9b4', de: '#8d8a84', dai: '#5a4030', ngoi: ['#4d565c', '#3b444a', '#7a858b'], song: '#2a3136' },
        go: { than: ['#8a5f38', '#7a5230', '#9a6d42', '#6d4829'], day: '#d8bd84' },
        ma: { than: ['#3a323d', '#463c48', '#302933', '#40343f'], vua: '#16111a', dinh: '#5a4c5a', bong: '#241d27', nung: '255,70,40' },
        yeu: { than: ['#6f4c2e', '#5e3f26', '#7f5a38', '#533721'], day: '#c9b48a', xuong: '#e6dcc0' },
        quy: { than: ['#66787a', '#5a6b6e', '#728587', '#4f5f62'], vua: '#33413f', de: '#3f4c4e', dai: '#2a2430', ngoi: ['#2f3b46', '#232c36', '#536474'], song: '#7fd0b8', ma: '120,240,190' }
    };
    const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    /* Khúc gỗ dựng đứng, đầu vót nhọn: chân ở y, cao h */
    const coc = (g, x, y, w, h, c) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w * 0.7); g.lineTo(x, y - h); g.lineTo(x + w / 2, y - h + w * 0.7); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); rect(g, x - w / 2 + 2, y - h + w * 0.7, w * 0.24, h - w * 0.7, 'rgba(255,226,176,.26)'); rect(g, x + w * 0.2, y - h + w * 0.7, w * 0.26, h - w * 0.7, 'rgba(24,10,4,.32)'); };
    const nga = (g, x, y, s, c) => { for (const [k, w] of [[INK, 11], [c, 7.6], ['rgba(255,255,244,.6)', 2.2]]) { g.strokeStyle = k; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 30, y - 34, x + s * 12, y - 78); g.stroke(); } };
    const so = (g, x, y, s) => { g.fillStyle = '#e6dcc0'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - s * 0.3, s * 0.72, s * 0.62, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(x - s * 0.36, y, s * 0.72, s * 0.5); g.strokeRect(x - s * 0.36, y, s * 0.72, s * 0.5); g.fillStyle = '#1a1210'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * s * 0.3, y - s * 0.22, s * 0.2, s * 0.24, 0, 0, 7); g.fill(); } };

    /* Mặt tường [a, b] x [y, y + H] */
    function mat(g, k, a, b, y, H, seed) {
        const C = V[k]; k = C.goc || k;
        if (k === 'go' || k === 'yeu') {
            const w = k === 'go' ? 21 : 27; for (let i = Math.floor(a / w); i * w < b; i++) { const x = i * w + w / 2; if (x < a || x > b) continue; const e = (h1(i, seed) - 0.5) * (k === 'go' ? 14 : 34); coc(g, x, y + H, w + 1, H + 26 + e, pick(C.than, i, 3)); }
            for (const t of k === 'go' ? [0.3, 0.72] : [0.55]) { rect(g, a, y + H * t - 1, b - a, 13, INK); rect(g, a, y + H * t + 1, b - a, 8, k === 'go' ? '#6b4526' : '#4a3020'); for (let i = Math.floor(a / 63); i * 63 < b; i++) if (i * 63 > a) { rect(g, i * 63 - 4, y + H * t - 4, 11, 19, INK); rect(g, i * 63 - 2, y + H * t - 2, 7, 15, C.day); } }
            if (k === 'yeu') { for (let i = Math.floor(a / 150); i * 150 < b; i++) { const x = i * 150 + 40; if (x < a + 20 || x > b - 20) continue; if (i % 2) so(g, x, y + H * 0.34, 25); else { nga(g, x - 12, y + H * 0.8, -1, C.xuong); nga(g, x + 12, y + H * 0.8, 1, C.xuong); } } }
            return;
        }
        rect(g, a - 2, y - 4, b - a + 4, H + 8, INK); rect(g, a, y, b - a, H, C.vua);
        if (k === 'gach' || k === 'ma' || k === 'ngoc' || k === 'quy') {
            const bw = k === 'ngoc' ? 74 : k === 'ma' ? 62 : 46, rows = k === 'ngoc' ? 4 : k === 'ma' ? 5 : 7, bh = H / rows;
            for (let j = 0; j < rows; j++) for (let i = Math.floor(a / bw) - 1; i * bw < b; i++) { const q = i * bw + (j % 2) * bw / 2, p = Math.max(a, q), e = Math.min(b, q + bw - 2.4); if (e - p < 3) continue; rect(g, p, y + j * bh + 1.2, e - p, bh - 2.4, pick(C.than, i * 7 + j, seed)); rect(g, p, y + j * bh + 1.2, e - p, 2.6, k === 'ma' ? 'rgba(200,170,190,.2)' : 'rgba(255,255,246,.4)'); rect(g, p, y + (j + 1) * bh - 4.4, e - p, 3, 'rgba(20,16,24,.16)'); }
        } else rect(g, a, y, b - a, H, C.than[0]);
        if (k === 'chua' || k === 'vien') for (let i = Math.floor(a / 60); i * 60 < b; i++) { const p = Math.max(a, i * 60); rect(g, p, y, Math.min(b, i * 60 + 60) - p, H, pick(C.than, i, 5)); }
        if (C.de) { const d = k === 'quy' ? 20 : 24; rect(g, a, y + H - d, b - a, d, C.de); rect(g, a, y + H - d, b - a, 3.4, 'rgba(255,255,244,.5)'); rect(g, a, y + H - d - 2.4, b - a, 2.4, INK); for (let i = Math.floor(a / 58); i * 58 < b; i++) if (i * 58 > a) rect(g, i * 58, y + H - d, 2, d, 'rgba(30,24,30,.45)'); }
        const each = (st, o, fn) => { for (let i = Math.floor(a / st); i * st < b; i++) { const x = i * st + o; if (x > a + 24 && x < b - 24) fn(x, i); } };
        if (k === 'ngoc') { rect(g, a, y + 15, b - a, 9, INK); rect(g, a, y + 16.6, b - a, 5.8, C.dai); each(210, 40, x => { rect(g, x - 11, y, 22, H - 24, INK); rect(g, x - 8, y, 16, H - 24, C.cot); rect(g, x - 8, y, 5, H - 24, 'rgba(255,200,170,.4)'); rect(g, x - 11, y + 30, 22, 7, C.dai); rect(g, x - 11, y + H - 40, 22, 7, C.dai); }); each(210, 145, x => { phuCloud(g, x, y + 66, 19, C.dai, 3.4); g.strokeStyle = '#8fa9ba'; g.lineWidth = 2; g.strokeRect(x - 42, y + 38, 84, 50); }); }
        if (k === 'chua') { each(180, 90, x => { rect(g, x - 18, y + 26, 36, 30, INK); rect(g, x - 15, y + 29, 30, 24, C.dai); g.strokeStyle = '#4b2a1c'; g.lineWidth = 2.4; for (const o of [-8, 0, 8]) { g.beginPath(); g.moveTo(x + o, y + 29); g.lineTo(x + o, y + 53); g.stroke(); } }); }
        if (k === 'vien') each(200, 100, (x, i) => { g.fillStyle = INK; g.beginPath(); if (i % 2) g.arc(x, y + 42, 21, 0, 7); else g.rect(x - 23, y + 22, 46, 38); g.fill(); g.fillStyle = '#6f8a86'; g.beginPath(); if (i % 2) g.arc(x, y + 42, 17.4, 0, 7); else g.rect(x - 19.6, y + 25.4, 39.2, 31.2); g.fill(); g.strokeStyle = '#3a2c22'; g.lineWidth = 2.6; for (const o of [-9, 0, 9]) { g.beginPath(); g.moveTo(x + o, y + 26); g.lineTo(x + o, y + 57); g.stroke(); } g.beginPath(); g.moveTo(x - 17, y + 42); g.lineTo(x + 17, y + 42); g.stroke(); });
        if (k === 'quy') { each(170, 60, (x, i) => { if (i % 2) { rect(g, x - 9, y + 30, 19, 46, INK); rect(g, x - 7, y + 32, 15, 42, '#e6c85c'); g.strokeStyle = '#a8281c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + 37); g.lineTo(x, y + 69); g.moveTo(x - 4, y + 44); g.lineTo(x + 5, y + 44); g.moveTo(x - 4, y + 55); g.quadraticCurveTo(x + 7, y + 58, x - 3, y + 65); g.stroke(); } else { g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + 18); g.lineTo(x, y + 34); g.stroke(); SCENERY_PEN.glow(g, x, y + 46, 44, C.ma, 0.55); g.fillStyle = '#d6f6e4'; g.beginPath(); g.ellipse(x, y + 46, 9, 12, 0, 0, 7); g.fill(); g.stroke(); } }); }
        if (k === 'ma') { each(190, 70, (x, i) => { g.lineCap = 'round'; const p = [[x, y + 16], [x + 9, y + 40], [x - 6, y + 62], [x + 5, y + 92], [x - 8, y + H - 6]]; for (const [c, w] of [['rgba(255,60,30,.35)', 11], [`rgb(${C.nung})`, 4], ['#ffd08a', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((q, n) => (n ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } if (i % 2) so(g, x + 90, y + 56, 24); }); }
        const s = g.createLinearGradient(0, y, 0, y + H); s.addColorStop(0, 'rgba(14,10,22,.46)'); s.addColorStop(0.24, 'rgba(14,10,22,0)'); s.addColorStop(1, 'rgba(14,10,22,.24)'); g.fillStyle = s; g.fillRect(a, y, b - a, H);
    }

    /* Mặt trên của dải ngang, từ y - 28 tới y */
    function dinh(g, k, a, b, y) {
        const C = V[k]; if (k === 'go' || k === 'yeu') return;
        if (C.ngoi) {
            rect(g, a - 9, y - 35, b - a + 18, 49, INK); const d = g.createLinearGradient(0, y - 32, 0, y + 11); d.addColorStop(0, C.ngoi[2]); d.addColorStop(0.5, C.ngoi[0]); d.addColorStop(1, C.ngoi[1]); g.fillStyle = d; g.fillRect(a - 6, y - 32, b - a + 12, 43);
            for (let i = Math.floor((a - 6) / 13); i * 13 < b + 6; i++) if (i * 13 > a - 6) { rect(g, i * 13, y - 24, 3, 35, 'rgba(12,16,26,.5)'); rect(g, i * 13 + 4, y - 24, 2.4, 33, 'rgba(255,255,240,.24)'); g.fillStyle = C.song; g.beginPath(); g.arc(i * 13 + 8, y + 9, 3.4, 0, 7); g.fill(); }
            rect(g, a - 8, y - 35, b - a + 16, 12, INK); rect(g, a - 6, y - 33, b - a + 12, 8, C.song); rect(g, a - 6, y - 33, b - a + 12, 2.6, 'rgba(255,255,236,.5)');
        } else {
            rect(g, a - 6, y - 31, b - a + 12, 38, INK); rect(g, a - 3, y - 28, b - a + 6, 32, C.dinh); rect(g, a - 3, y - 16, b - a + 6, 3, 'rgba(255,255,244,.24)');
            for (let i = Math.floor(a / 44); i * 44 < b - 30; i++) { const x = i * 44; if (x < a - 4) continue; for (const o of [-14, 18]) { if (k === 'ma') { g.fillStyle = INK; g.beginPath(); g.moveTo(x, y + o - 12); g.lineTo(x + 13, y + o - 46); g.lineTo(x + 27, y + o - 12); g.fill(); g.fillStyle = o < 0 ? '#4b3e4c' : '#63525f'; g.beginPath(); g.moveTo(x + 4, y + o - 14); g.lineTo(x + 13, y + o - 38); g.lineTo(x + 23, y + o - 14); g.fill(); rect(g, x + 11, y + o - 38, 3, 24, 'rgba(255,190,190,.3)'); } else { rect(g, x - 2, y + o - 24, 31, 26, INK); rect(g, x, y + o - 22, 27, 9, C.rang[0]); rect(g, x, y + o - 13, 27, 13, C.rang[1]); } } }
        }
    }

    /* Dải dọc nhìn từ trên: mặt trên và đầu dưới lộ mặt tường */
    function doc(g, k, x, y0, y1, H, seed, X, S) {
        const C = V[k], W = 58, a = x - W / 2, b = x + W / 2;
        const d = g.createLinearGradient(b, 0, b + 54, 0); d.addColorStop(0, 'rgba(16,14,26,.44)'); d.addColorStop(1, 'rgba(16,14,26,0)'); g.fillStyle = d; g.fillRect(b, y0, 54, y1 - y0 + H);
        if (k === 'go' || k === 'yeu') { const w = k === 'go' ? 21 : 27; for (let q = Math.floor(y0 / 15) * 15; q <= y1; q += 15) { if (q < y0) continue; for (const o of [-w * 0.6, w * 0.6]) coc(g, x + o, q + H, w, H + 26 + (h1(q, o) - 0.5) * (k === 'go' ? 10 : 26), pick(C.than, q, o + seed)); } if (k === 'yeu') for (let q = Math.ceil(y0 / 170) * 170; q < y1 - 60; q += 170) so(g, x, q + 6, 21); return; }
        mat(g, k, a, b, y1, H, seed); rect(g, a - 7, y0 - 31, W + 14, y1 - y0 + 44, INK);
        if (C.ngoi) {
            for (const s of [0, 1]) { rect(g, a - 4 + s * (W / 2 + 4), y0 - 28, W / 2 + 4, y1 - y0 + 38, s ? C.ngoi[1] : C.ngoi[2]); }
            for (let q = Math.floor(y0 / 13) * 13; q < y1 + 8; q += 13) if (q > y0 - 26) { rect(g, a - 4, q, W + 8, 3, 'rgba(12,16,26,.46)'); rect(g, a - 4, q + 4, W + 8, 2, 'rgba(255,255,240,.18)'); }
            rect(g, x - 7, y0 - 29, 14, y1 - y0 + 40, INK); rect(g, x - 5, y0 - 27, 10, y1 - y0 + 37, C.song); rect(g, x - 5, y0 - 27, 3, y1 - y0 + 37, 'rgba(255,255,236,.5)');
        } else {
            rect(g, a - 3, y0 - 28, W + 6, y1 - y0 + 38, C.dinh); rect(g, b - 16, y0 - 28, 19, y1 - y0 + 38, 'rgba(20,14,24,.22)');
            for (let q = Math.floor(y0 / 44) * 44; q < y1 - 6; q += 44) if (q > y0 - 24) for (const o of [a - 4, b - 15]) { if (k === 'ma') { g.fillStyle = INK; g.beginPath(); g.moveTo(o - 2, q + 24); g.lineTo(o + 9, q - 12); g.lineTo(o + 21, q + 24); g.fill(); g.fillStyle = '#5d4d5a'; g.beginPath(); g.moveTo(o + 2, q + 21); g.lineTo(o + 9, q - 4); g.lineTo(o + 17, q + 21); g.fill(); } else { rect(g, o - 2, q - 2, 23, 32, INK); rect(g, o, q, 19, 18, C.rang[0]); rect(g, o, q + 18, 19, 9, C.rang[1]); } }
        }
        void X; void S;
    }

    SceneryGround.luyVe = { mat, dinh, doc };
    Object.assign(SceneryGround, {
        siteLuy(g, f, B, r, hit) {
            const flat = f.y0 === f.y1, m = g.getTransform(), kx = m.a || 1, S = g.canvas.width / kx, X = -m.e / kx, seed = Math.floor(f.s * 100), a = Math.max(f.x0, X - 130), b = Math.min(f.x1, X + S + 130), H = f.H; if (flat && b <= a) return;
            g.save(); g.lineJoin = 'round';
            if (flat) { const d = g.createLinearGradient(0, f.y0 + H, 0, f.y0 + H + 56); d.addColorStop(0, 'rgba(16,14,26,.52)'); d.addColorStop(1, 'rgba(16,14,26,0)'); g.fillStyle = d; g.fillRect(a, f.y0 + H, b - a, 56); }
            if (f.vo) {
                /* Tường đổ: đỉnh lởm chởm, chỗ còn nguyên chỗ sụp một nửa */
                const st = 34; g.beginPath();
                if (flat) { g.moveTo(a - 12, f.y0 + H + 70); for (let i = Math.floor(a / st); i * st <= b + st; i++) { const e = (i * st - f.x0 < 60 || f.x1 - i * st < 60 ? 0.5 : 0) + h1(Math.floor(i / 3), seed) * 0.62 + h1(i, 7) * 0.12; g.lineTo(i * st, f.y0 - 44 + Math.min(0.86, e) * (H + 20)); g.lineTo(i * st + st * 0.8, f.y0 - 38 + Math.min(0.86, e + h1(i, 3) * 0.08) * (H + 20)); } g.lineTo(b + 12, f.y0 + H + 70); }
                else g.rect(f.x0 - 60, f.y0 - 60, 180, f.y1 - f.y0 + H + 120);
                g.closePath(); g.clip();
            }
            if (flat) { mat(g, f.kieu, a, b, f.y0, H, seed); dinh(g, f.kieu, a, b, f.y0); } else doc(g, f.kieu, f.x0, f.y0, f.y1, H, seed, X, S);
            g.restore();
            /* Chân tường: cỏ và đá vụn; tường đổ thì gạch vỡ thành đống */
            const n = flat ? Math.floor((f.x1 - f.x0) / (f.vo ? 44 : 96)) : 2; for (let i = 0; i <= n; i++) { const x = (flat ? f.x0 : f.x0 - 24) + (i + r()) * (flat ? (f.x1 - f.x0) / (n + 1) : 24), y = f.y1 + H + 6 + r() * (f.vo ? 26 : 8), q = r(), z = r(); if (!hit([x - 30, y - 30, x + 30, y + 30])) continue; if (q < 0.5 && !f.vo) this.tuft(g, x, y, 10 + z * 10, B, sceneryRand(x)); else this.rock(g, x, y + 4, (f.vo ? 22 : 13) + z * (f.vo ? 34 : 14), B, sceneryRand(x)); }
        },

        /* Sân cung điện: phiến đá lớn mài phẳng, viền cẩn, trục giữa chạm mây */
        siteSan(g, f, B, r, hit) {
            const P = { ngoc: ['#a6bcc5', '#94aeb9', '#5f7d8e', '#e8b944', '#d6e4e6', '#1f4f94'], tu: ['#c3b2d6', '#b19dc9', '#6f5891', '#f0c65a', '#d8cbe6', '#4f2b8a'], than: ['#4c4874', '#413d66', '#1d1a36', '#c9b4ff', '#6b63a0', '#120e28'], phat: ['#e6cf98', '#d9bd7c', '#94702f', '#f4d67e', '#f3e2b6', '#a03a1c'], tan: ['#a59a84', '#968b76', '#6a604f', '#7d6a48', '#b5aa92', '#5a4a3c'] }[f.kieu] || [];
            const m = g.getTransform(), kx = m.a || 1, S = g.canvas.width / kx, X = -m.e / kx, Yc = -m.f / kx, a = Math.max(f.x0, X - 90), b = Math.min(f.x1, X + S + 90), c = Math.max(f.y0, Yc - 90), d = Math.min(f.y1, Yc + S + 90), W = 88, D = 58; if (b <= a || d <= c) return;
            rect(g, f.x0 - 18, f.y0 - 18, f.x1 - f.x0 + 36, f.y1 - f.y0 + 42, INK); rect(g, f.x0 - 14, f.y0 - 14, f.x1 - f.x0 + 28, f.y1 - f.y0 + 28, P[2]); rect(g, f.x0 - 14, f.y1 + 14, f.x1 - f.x0 + 28, 6, 'rgba(20,16,30,.5)'); rect(g, f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0, P[2]);
            for (let i = Math.floor((a - f.x0) / W); f.x0 + i * W < b; i++) for (let j = Math.floor((c - f.y0) / D); f.y0 + j * D < d; j++) {
                const x = f.x0 + i * W, y = f.y0 + j * D, w = Math.min(W, f.x1 - x) - 2.4, h = Math.min(D, f.y1 - y) - 2.4, q = h1(i * 31 + f.x0, j * 17 + f.y0); if (w < 4 || h < 4 || (f.kieu === 'tan' && q < 0.17)) continue;
                rect(g, x, y, w, h, q > 0.93 ? P[4] : P[(i + j) % 2]); rect(g, x, y, w, 2.4, 'rgba(255,255,250,.42)'); rect(g, x, y + h - 2, w, 2, 'rgba(20,16,40,.14)');
                if (q < (f.kieu === 'tan' ? 0.6 : 0.24)) { g.strokeStyle = 'rgba(40,34,50,.3)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + q * w * 3 % w, y); g.lineTo(x + w * 0.5, y + h * 0.5); g.lineTo(x + w * (0.3 + q), y + h); g.stroke(); }
            }
            g.strokeStyle = P[3]; g.lineWidth = 5; g.strokeRect(f.x0 + 26, f.y0 + 26, f.x1 - f.x0 - 52, f.y1 - f.y0 - 52); g.lineWidth = 1.6; g.strokeRect(f.x0 + 36, f.y0 + 36, f.x1 - f.x0 - 72, f.y1 - f.y0 - 72);
            /* Thần đạo: dải đá chạm mây giữa sân */
            const mx = (f.x0 + f.x1) / 2, w = 84; rect(g, mx - w - 7, f.y0, w * 2 + 14, f.y1 - f.y0, INK); rect(g, mx - w - 4, f.y0, w * 2 + 8, f.y1 - f.y0, P[3]); rect(g, mx - w + 5, f.y0, w * 2 - 10, f.y1 - f.y0, P[5]); rect(g, mx - w + 11, f.y0, 2.4, f.y1 - f.y0, P[3]); rect(g, mx + w - 13.4, f.y0, 2.4, f.y1 - f.y0, P[3]);
            for (let j = Math.floor((c - f.y0) / 124); f.y0 + j * 124 < d; j++) { const y = f.y0 + j * 124 + 62; if (y > f.y1 - 34) break; for (const [o, col, lw] of [[2.6, 'rgba(8,6,20,.55)', 6], [0, P[3], 3.6]]) { phuCloud(g, mx, y + o, 27, col, lw); for (const q of [-1, 1]) phuCloud(g, mx + q * 48, y + 22 + o, 12, col, lw * 0.8); } rect(g, mx - w + 5, y + 61, w * 2 - 10, 2.4, 'rgba(30,26,50,.34)'); }
            void B; void r; void hit;
        }
    });
})();

/* Động phủ người chơi tự đặt từ trước mà nay trúng tường, cổng hay đại điện: bỏ chỗ tự đặt, cửa động về đúng linh nhãn của nơi đó */
function thanhDoiCua(loc) {
    const K = thanhKhu(loc), at = K && phuDoors()[loc.id]; if (!at) return;
    const x = at.x - K.cx, y = at.y - K.cy, G = 150, w = K.dien ? K.dien[1] / 2 + 90 : 0, y0 = K.tran ? -1200 : K.cung ? -1450 : -1130;
    const dien = w && Math.abs(x) < w && y > y0 - 330 && y < y0 + 60;
    const tuong = !K.tran && x > K.x0 - G && x < K.x1 + G && y > K.y0 - G && y < K.y1 + 60 && (Math.abs(x - K.x0) < G || Math.abs(x - K.x1) < G || y < K.y0 + LUY[K.kieu].h + 90 || y > K.y1 - LUY[K.kieu].h - G);
    const san = K.cung && Math.abs(x) < 920 && y > -1460 && y < 420;
    if (!dien && !tuong && !san) return;
    delete phuDoors()[loc.id];
    if (typeof log === 'function') log(`⛰️ ${loc.name} vừa dựng thành lũy đúng chỗ cửa động của ngươi. Động phủ dời về ngay trên linh nhãn.`);
}
