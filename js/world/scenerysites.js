/* ===========================================================
   SCENERYSITES: bố cục vùng hoang và công trình đặc trưng của từng nơi.
   - Tám bố cục: rừng thưa, qua sông, mép vực, phế tích, ven hồ, hẻm núi, ruộng bậc, đảo. Mỗi nơi một bố cục cố định.
   - Địa hình của bố cục (sông, vực, vách, tường) là vật chặn thật: rải vòng va chạm "block", chừa cầu, bậc thang.
   - Công trình đặc trưng vẽ bằng nét vào SCENERY_PAINT nên nét ở mọi cỡ, không cần tệp ảnh.
=========================================================== */
const SCENERY_LAYOUTS = ['forest', 'river', 'cliff', 'ruins', 'lake', 'canyon', 'terraces', 'island'];
const SCENERY_LAYOUT_OF = {
    hac_phong: 'canyon', vu_moc_lam: 'forest', xich_diem: 'canyon', bang_phong: 'lake', phi_thang: 'terraces', hoa_qua: 'river', ngu_hanh: 'ruins', luu_sa: 'river', co_lac: 'ruins', tu_vong_coc: 'cliff',
    phi_thang_tri: 'lake', lang_tieu: 'terraces', thien_ha: 'island', yeu_dinh: 'ruins', thap_van_son: 'cliff', thanh_khau: 'forest', hoa_long_tri: 'island', kim_bang: 'cliff', phu_tang: 'forest', bac_minh: 'lake', quang_han: 'island', yeu_ha: 'river',
    tu_tieu: 'terraces', cuc_lac: 'lake', linh_son: 'terraces', loi_trach: 'river', quy_mon: 'canyon', hoang_tuyen: 'canyon', bi_ngan: 'river', vong_xuyen: 'river', nai_ha: 'river', vong_huong: 'terraces', sinh_tu: 'ruins', huyet_hai: 'island', cuu_u: 'cliff',
    van_gioi: 'cliff', luan_hoi: 'lake', khai_thien: 'canyon', than_dinh: 'terraces', tinh_mo: 'ruins', bo_hondon: 'cliff', hai_tam: 'island', thai_so_thuy: 'lake', tu_khi: 'forest', chua_te: 'cliff', so_hoa: 'canyon',
    truong_ha: 'river', van_dao_bi: 'ruins', quy_khu: 'island', ky_uc_ho: 'lake', tan_lo: 'cliff', hon_the: 'ruins', bat_diet: 'canyon', tru_tien: 'terraces', hm_the: 'canyon', hm_phap: 'terraces', hm_ma: 'cliff', hon_yeu: 'forest', hm_kiem: 'ruins', yeu_tinh: 'island', phap_gioi: 'lake', thien_kiem: 'cliff', hon_kiem: 'canyon'
};
function sceneryLayoutOf(id) { return SCENERY_LAYOUT_OF[id] || SCENERY_LAYOUTS[hashText(id) % SCENERY_LAYOUTS.length]; }

/* Công trình đặc trưng: nhìn là biết đang ở đâu */
Object.assign(SCENERY_FOCAL, {
    xich_diem: { kind: 'volcano', w: 470, r: 70 }, ngu_hanh: { kind: 'fingers', w: 400, r: 66 }, hoa_qua: { kind: 'falls', w: 420, r: 70 }, hac_phong: { kind: 'tower', w: 210, r: 50 }, tu_vong_coc: { kind: 'skull', w: 340, r: 74 }, luu_sa: { kind: 'skull', w: 330, r: 74, f: 'sepia(.6) brightness(1.15)' },
    co_lac: { kind: 'paifang', w: 380, r: 0, f: 'grayscale(.5) brightness(.85)' }, phi_thang: { kind: 'coil', w: 190, r: 56 }, loi_trach: { kind: 'coil', w: 200, r: 56, f: 'saturate(1.2) brightness(.9)' }, phi_thang_tri: { kind: 'paifang', w: 420, r: 0, f: 'hue-rotate(160deg) saturate(.7) brightness(1.2)' },
    hoa_long_tri: { kind: 'paifang', w: 420, r: 0, f: 'hue-rotate(190deg) saturate(1.1) brightness(1.1)' }, quang_han: { kind: 'moongate', w: 330, r: 0 }, ky_uc_ho: { kind: 'moongate', w: 340, r: 0, f: 'grayscale(.5)' }, thien_ha: { kind: 'planet', w: 380, r: 60 }, thanh_khau: { kind: 'fox', w: 330, r: 64 },
    linh_son: { kind: 'pagoda', w: 250, r: 66, f: 'sepia(.25) saturate(1.4) brightness(1.08)' }, tu_tieu: { kind: 'pagoda', w: 250, r: 66, f: 'hue-rotate(230deg) saturate(.9) brightness(1.05)' }, vong_huong: { kind: 'pagoda', w: 230, r: 64, f: 'saturate(.5) brightness(.7) hue-rotate(-20deg)' }, quy_mon: { kind: 'paifang', w: 430, r: 0, f: 'hue-rotate(-20deg) saturate(1.2) brightness(.62)' },
    hoang_tuyen: { kind: 'paifang', w: 380, r: 0, f: 'sepia(.5) brightness(.85)' }, bi_ngan: { kind: 'biglily', w: 340, r: 40 }, luan_hoi: { kind: 'wheel', w: 370, r: 66 }, than_dinh: { kind: 'wheel', w: 380, r: 66, f: 'sepia(.6) saturate(2) brightness(1.15)' }, khai_thien: { kind: 'axe', w: 300, r: 60 }, ban_co_dien: { kind: 'axe', w: 190, r: 40 },
    van_gioi: { kind: 'shards', w: 390, r: 60 }, bo_hondon: { kind: 'portal', w: 350, r: 60 }, hai_tam: { kind: 'portal', w: 390, r: 66, f: 'hue-rotate(30deg) saturate(1.2)' }, quy_khu: { kind: 'portal', w: 370, r: 66, f: 'grayscale(.8)' }, truong_ha: { kind: 'portal', w: 350, r: 60, f: 'grayscale(.55) brightness(1.1)' }, so_hoa: { kind: 'brazier', w: 300, r: 66 },
    bac_minh: { kind: 'ribs', w: 470, r: 74 }, huyet_hai: { kind: 'skull', w: 330, r: 74, f: 'sepia(.5) hue-rotate(-40deg) saturate(1.8) brightness(.75)' }, kim_bang: { kind: 'fingers', w: 390, r: 66, f: 'sepia(.35) brightness(1.05)' }, thap_van_son: { kind: 'fingers', w: 420, r: 66, f: 'hue-rotate(20deg)' }, thai_so_thuy: { kind: 'orb', w: 230, r: 64, f: 'hue-rotate(-60deg) saturate(1.4) brightness(1.2)' },
    am_gioi: { kind: 'wheel', w: 190, r: 40 }, sinh_tu: { kind: 'stele', w: 220, r: 60 }, cuu_u: { kind: 'icespire', w: 340, r: 62 }, tan_lo: { kind: 'stele', w: 200, r: 60 }, nai_ha: { kind: 'paifang', w: 400, r: 0, f: 'saturate(.8) brightness(.68)' }, vong_xuyen: { kind: 'biglily', w: 320, r: 40 }, yeu_tinh: { kind: 'planet', w: 360, r: 60, f: 'hue-rotate(110deg)' },
    hm_the: { kind: 'fingers', w: 400, r: 66, f: 'hue-rotate(230deg) saturate(1.3)' }, hm_phap: { kind: 'orb', w: 230, r: 64, f: 'hue-rotate(20deg) saturate(1.3)' }, hon_yeu: { kind: 'skull', w: 340, r: 74, f: 'hue-rotate(60deg) saturate(1.2) brightness(.85)' },
    co_thu: { kind: 'spirittree', w: 300, r: 40 }, thanh_the: { kind: 'fingers', w: 190, r: 40 }, tru_tien: { kind: 'sword', w: 160, r: 36 }
});

const SCENERY_RATIO = { spirittree: 1.01, willow: 1.1, plum: 1.02, deadtree: 1.02, icefall: 0.98, icespire: 0.92, sandrock: 0.93, basalt: 0.93, crag: 0.93, hall: 0.78, house: 1 };
function sceneryRatio(kind) { return SCENERY_PAINT[kind]?.ratio ?? SCENERY_RATIO[kind] ?? 1.05; }

/* Đường cong trơn qua các điểm */
function scenerySmooth(P, closed = false, step = 17) {
    const n = P.length, out = [], at = i => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
        const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
        for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); }
    }
    out.push(closed ? out[0].slice() : P[n - 1].slice());
    return out;
}

/* Bộ dựng địa hình dùng chung cho vùng hoang, tông môn, thành trấn. A: do sceneryCompose đưa sang (tọa độ tính từ tâm quảng trường, tự lật theo A.sx) */
function sceneryTools(A, stone = false) {
    const { cx, cy, sx, rand, spots, solids, flats, roads, lairs, boss } = A;
    const X = x => cx + x * sx, Y = y => cy + y, pick = a => a[Math.floor(rand() * a.length)];
    const block = (x, y, r) => solids.push({ x, y, r, k: 0, kind: 'block', layout: true });
    /* Chỗ đặt địa hình chặn: tránh điểm tương tác, lối vào, chỗ yêu vương, ổ quái, núi khe sẵn có */
    const open = (x, y, r) => x > 60 && x < SCENE_W - 60 && y > 80 && y < SCENE_H - 26 && spots.every(s => Math.hypot(s.x - x, s.y - y) > r + 46) && Math.hypot(cx - x, cy + 590 - y) > r + 76 && Math.hypot(boss.x - x, boss.y - y) > r + 170
        && lairs.every(z => Math.hypot(z.x - x, z.y - y) > r + 64) && !terrainSolid(x, y, r + 20) && !terrainKeepClear(x, y, r);
    const trail = (pts, w = 104) => { const p = scenerySmooth(pts.map(q => [X(q[0]), Y(q[1])])); roads.push({ pts: p, w, stone }); return p; };
    const clear = (x, y, rx, ry) => flats.push({ t: 'clear', x: X(x), y: Y(y), rx, ry, s: rand() * 9 });
    const box = (pts, pad) => [Math.min(...pts.map(p => p[0])) - pad, Math.min(...pts.map(p => p[1])) - pad, Math.max(...pts.map(p => p[0])) + pad, Math.max(...pts.map(p => p[1])) + pad];
    const measure = pts => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { cum, len: cum[cum.length - 1] }; };

    const spans = [];
    /* Sông: giữ đoạn liền quanh điểm gốc, dừng ở chỗ vướng; bridges là điểm bắc cầu (tọa độ khuôn) */
    const river = (P, w, bridges, closed = false) => {
        const all = scenerySmooth(P.map(q => [X(q[0]), Y(q[1])]), closed), N = all.length, ok = all.map(p => open(p[0], p[1], w / 2 + 12)), runs = [];
        const near = (pts, b) => pts.reduce((m, p, i) => { const d = Math.hypot(p[0] - X(b[0]), p[1] - Y(b[1])); return d < m[0] ? [d, i] : m; }, [1e9, 0]);
        if (closed && ok.every(Boolean)) runs.push([all, true]);
        else if (closed) {
            /* Vòng nước vướng vài chỗ: cắt thành các khúc, chỗ hở là đất liền */
            const start = ok.indexOf(false); let cur = [];
            for (let k = 1; k <= N; k++) { const i = (start + k) % N; if (ok[i]) cur.push(all[i]); else { if (cur.length > 16) runs.push([cur, false]); cur = []; } }
        } else { const m = near(all, bridges[0])[1]; if (!ok[m]) return null; let a = m, b = m; while (a > 0 && ok[a - 1]) a--; while (b < N - 1 && ok[b + 1]) b++; if (b - a > 20) runs.push([all.slice(a, b + 1), false]); }
        runs.forEach(([pts, ring]) => {
            const L = measure(pts), n = pts.length, B2 = bridges.map(b => near(pts, b)).filter(b => b[0] < 60 && (ring || (b[1] > 6 && b[1] < n - 7))).map(([, i]) => { const p = pts[i], q = pts[(i + 2) % n], o = pts[(i - 2 + n) % n]; return { x: p[0], y: p[1], a: Math.atan2(q[1] - o[1], q[0] - o[0]) }; });
            pts.forEach((p, i) => { if (i % 2 === 0 && B2.every(b => Math.hypot(b.x - p[0], b.y - p[1]) > w / 2 + 54)) block(p[0], p[1], w / 2 - 6); });
            flats.push({ t: 'river', x: pts[0][0], y: pts[0][1], pts, ...L, w, s: rand() * 9, closed: ring, bridges: B2, box: box(pts, w + 60) });
            B2.forEach(b => { spans.push(b); flats.push({ t: 'bridge', ...b, len: w + 70, half: 50, s: 1, box: [b.x - w - 70, b.y - w - 70, b.x + w + 70, b.y + w + 70] }); });
        });
        return runs.length ? runs : null;
    };
    /* Vùng lõm lớn (vực, hồ): thu nhỏ dần tới khi không vướng. keep(x, y): chỗ phải đi được, như cầu tàu */
    const basin = (t, x, y, rx, ry, keep = null) => {
        for (const k of [1, 0.86, 0.72, 0.6]) for (const [ox, oy] of [[0, 0], [-110, 0], [0, 50], [110, 30], [-60, -50], [-2 * x, 0], [-2 * x + 110, 30], [-2 * x - 110, 0]]) {
            const X0 = X(x + ox), Y0 = Y(y + oy), a = rx * k, b = ry * k, cells = [], S = 58; let good = true;
            for (let i = 0; i < 28 && good; i++) { const q = i / 28 * SCENERY_TAU; good = open(X0 + Math.cos(q) * a, Y0 + Math.sin(q) * b, 26); }
            for (let i = -a; i <= a && good; i += S) for (let j = -b; j <= b; j += S) { if ((i / (a - 26)) ** 2 + (j / (b - 26)) ** 2 > 1) continue; if (!open(X0 + i, Y0 + j, 30)) { good = false; break; } cells.push([X0 + i, Y0 + j]); }
            if (!good) continue;
            for (let i = 0; i < 40; i++) { const q = i / 40 * SCENERY_TAU; cells.push([X0 + Math.cos(q) * (a - 30), Y0 + Math.sin(q) * (b - 30)]); }
            cells.forEach(c => { if (!keep || ox || oy || !keep(c[0], c[1])) block(c[0], c[1], 42); });
            flats.push({ t, x: X0, y: Y0, rx: a, ry: b, s: rand() * 9, box: [X0 - a - 130, Y0 - b - 110, X0 + a + 130, Y0 + b + 130] });
            return { x: X0, y: Y0, rx: a, ry: b, moved: !!(ox || oy) };
        }
        return null;
    };
    /* Dải vách đá nhô cao */
    const ridge = (P, w = 104) => {
        const pts = scenerySmooth(P.map(q => [X(q[0]), Y(q[1])])), runs = [[]];
        pts.forEach(p => { if (open(p[0], p[1] + 20, w / 2 + 24)) runs[runs.length - 1].push(p); else if (runs[runs.length - 1].length) runs.push([]); });
        runs.filter(r => r.length > 9).forEach(r => { r.forEach((p, i) => { if (i % 2 === 0) { block(p[0], p[1], w / 2 - 4); block(p[0], p[1] + 42, w / 2 - 10); } }); flats.push({ t: 'ridge', x: r[0][0], y: r[0][1], pts: r, w, s: rand() * 9, box: box(r, w + 90) }); });
    };
    /* Tường kè ngang có bậc thang */
    const terrace = (y, x0, x1, gaps) => {
        const segs = []; let from = null;
        for (let x = x0; x <= x1; x += 20) { const gap = gaps.some(q => Math.abs(q - x) < 78), good = !gap && open(X(x), Y(y) + 22, 30); if (good && from === null) from = x; if ((!good || x + 20 > x1) && from !== null) { if (x - from > 90) segs.push([from, x - (good ? 0 : 20)]); from = null; } }
        segs.forEach(([a, b]) => { for (let x = a; x <= b; x += 30) block(X(x), Y(y) + 22, 27); });
        const stairs = gaps.filter(q => segs.some(s => Math.abs(s[1] - q) < 130) || segs.some(s => Math.abs(s[0] - q) < 130)).map(q => X(q));
        if (segs.length) flats.push({ t: 'terrace', x: X((x0 + x1) / 2), y: Y(y), segs: segs.map(([a, b]) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))]), stairs, s: rand() * 9, box: [Math.min(X(x0), X(x1)) - 40, Y(y) - 50, Math.max(X(x0), X(x1)) + 40, Y(y) + 110] });
    };

    return { X, Y, pick, block, open, trail, clear, box, spans, river, basin, ridge, terrace };
}

/* Bố cục vùng hoang */
function scenerySite(loc, A) {
    const { cx, cy, sx, rand, B, spots, solids, flats, roads, lairs, boss, put, flat, pond, front } = A, name = sceneryLayoutOf(loc.id), bx = (boss.x - cx) * sx, by = boss.y - cy;
    const T0 = sceneryTools(A), { X, Y, pick, trail, clear, spans, river, basin, ridge, terrace } = T0;

    congHoang(loc, A, T0);
    /* Đường đi riêng của từng bố cục; hubs: nơi các đường mòn ra ổ quái bắt đầu */
    let hubs = [[-820, 40], [820, 40], [0, -640]], spotsAt = [[440, 316], [-440, 316]];
    /* Phế tích: vài đoạn tường thành cũ còn đứng, đi vòng qua được */
    const tuongHoang = kieu => { const M = luyKit(A, T0, kieu, 1); for (const q of [[-1180, -240, -1180, 260], [1160, -300, 1160, 220], [-1080, 400, -640, 400], [700, 410, 1100, 410], [-920, -800, -420, -800], [460, -820, 960, -820]]) M.luy(...q); };
    const toBoss = pts => trail([...pts, [bx * 0.4, by + 260], [bx, by + 40]]);
    if (name === 'forest') {
        trail([[0, 660], [-50, 470], [70, 300], [190, 120], [170, -80], [40, -210]]); trail([[190, 60], [420, -70], [720, -60]], 78); trail([[60, 260], [-190, 140], [-430, -30], [-720, -60]], 78);
        clear(0, -190, 310, 128); toBoss([[40, -210], [120, -420]]);
        pond(-520, 380, 170, 86); spotsAt = [[470, 330]];
    } else if (name === 'river') {
        const b = river([[-1750, 210], [-1300, 340], [-860, 260], [-430, 350], [0, 300], [430, 250], [860, 350], [1300, 270], [1750, 380]], loc.id === 'nai_ha' ? 170 : 132, [[0, 300], [-1000, 285], [1000, 330]]);
        trail([[0, 660], [0, 420], [0, 300], [0, 190], [150, 60], [130, -110], [0, -250]]); trail([[140, 0], [430, -40], [760, -50]], 78); trail([[60, 130], [-300, 60], [-730, -50]], 78);
        clear(-20, -200, 330, 122); toBoss([[0, -250], [-130, -420]]);
        if (!b) pond(-560, 300, 210, 110);
        spotsAt = [[-460, 640], [430, 130]];
    } else if (name === 'cliff') {
        basin('abyss', -760, 340, 480, 248); basin('abyss', 1010, -560, 380, 210);
        trail([[0, 660], [70, 460], [-120, 290], [-190, 90], [-60, -90], [40, -240]]); trail([[-170, 60], [-430, -20], [-740, -50]], 82); trail([[-20, -110], [330, -90], [740, -50]], 78);
        clear(60, -220, 270, 110); toBoss([[40, -240], [-110, -430]]); spotsAt = [[440, 316], [120, 76]];
        if (loc.id === 'van_gioi') tuongHoang('ngoc');
        for (let i = 0; i < 5; i++) put('fence', -238 + i * 6, 180 + i * 62, 12, 96);
    } else if (name === 'ruins') {
        flats.push({ t: 'ruin', x: X(0), y: Y(-60), rx: 380, ry: 208, s: rand() * 9, box: [X(0) - 440, Y(-60) - 260, X(0) + 440, Y(-60) + 260] });
        trail([[0, 660], [-30, 480], [30, 320], [0, 170]], 96); toBoss([[0, -270], [60, -420]]); trail([[-360, -60], [-740, -50]], 74); trail([[360, -60], [740, -50]], 74);
        terrace(250, -700, -300, []); terrace(290, 330, 760, []); terrace(-560, -620, -240, []); terrace(-590, 260, 560, []);
        for (let i = 0; i < 14; i++) { const a = i / 14 * SCENERY_TAU + 0.2; put('pillar', Math.cos(a) * 455, -60 + Math.sin(a) * 268, 18, 74 + (i % 3) * 12, { v: i % 3 }); }
        for (let i = 0; i < 30; i++) flat('rock', (rand() - 0.5) * 1100, 40 + (rand() - 0.5) * 760, { w: 12 + rand() * 26 });
        spotsAt = [[-470, 560]];
        tuongHoang({ tinh_mo: 'ngoc', sinh_tu: 'quy' }[loc.id] || 'gach');
    } else if (name === 'lake') {
        const y0 = 320, pier = [-520, -120], L = basin('lake', -660, y0, 500, 232, (x, y) => Math.abs(y - Y(y0)) < 74 && (x - X(pier[0])) * (x - X(pier[1])) < 0);
        if (L && !L.moved) { const a = X(pier[0]), b = X(pier[1]); flats.push({ t: 'pier', x: Math.min(a, b), y: Y(y0), w: Math.abs(a - b), s: 1, box: [Math.min(a, b) - 40, Y(y0) - 90, Math.max(a, b) + 40, Y(y0) + 90] }); trail([[60, 340], [-60, 325], [-170, 320]], 70); }
        pond(760, -540, 200, 100);
        trail([[0, 660], [90, 500], [50, 330], [150, 160], [140, -40], [20, -220]]); trail([[140, 20], [440, -40], [740, -50]], 78); trail([[90, -90], [-250, -20], [-740, -50]], 78);
        clear(20, -210, 300, 118); toBoss([[20, -220], [120, -420]]); spotsAt = [[450, 316], [0, 50]];
    } else if (name === 'canyon') {
        ridge([[-250, 700], [-236, 540], [-330, 360], [-520, 230], [-800, 170], [-1080, 210]]); ridge([[560, 700], [500, 520], [390, 360], [560, 210], [860, 140], [1120, 190]]); ridge([[-300, -520], [-330, -680], [-470, -800], [-720, -860]]); ridge([[300, -530], [350, -700], [500, -820], [760, -850]]);
        trail([[0, 660], [40, 500], [-60, 340], [-170, 170], [-150, -40], [0, -230]], 124); trail([[-150, 20], [-450, -30], [-740, -50]], 78); trail([[-60, -150], [380, -60], [740, -50]], 78); clear(0, -210, 340, 124); toBoss([[0, -230], [0, -430]]);
        spotsAt = [[-60, 70]];
    } else if (name === 'terraces') {
        terrace(380, -960, 960, [0, -560, 620]); terrace(92, -900, 900, [-330, 380]); terrace(-540, -820, 820, [0, -520, 520]);
        trail([[0, 660], [0, 470], [0, 380], [-120, 270], [-330, 190], [-330, 90], [-250, -40], [-60, -200]]); trail([[60, 300], [300, 220], [380, 110], [420, -20], [740, -50]], 78); trail([[-280, 0], [-520, -40], [-740, -50]], 78); clear(0, -220, 350, 118); toBoss([[-60, -200], [0, -400], [0, -540]]);
        spotsAt = [[560, 350], [-600, 350]];
    } else {
        const ring = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * SCENERY_TAU; return [Math.cos(a) * 905 * (1 + Math.sin(a * 3 + 1) * 0.03), -76 + Math.sin(a) * 488]; });
        const b = river(ring, 128, [[0, 412], [0, -564], [905, -76], [-905, -76]], true);
        if (!b) { basin('lake', -700, 330, 400, 200); basin('lake', 720, 330, 360, 170); }
        trail([[0, 660], [0, 520], [0, 400], [130, 270], [180, 90], [90, -90], [0, -230]]); trail([[150, 0], [430, -50], [905, -66]], 78); trail([[60, -110], [-400, -20], [-905, -66]], 78); clear(0, -220, 330, 120); toBoss([[0, -230], [0, -430], [0, -564]]);
        hubs = [[-1040, -66], [1040, -66], [0, -700]]; spotsAt = [[-420, 300], [440, 300]];
    }

    /* Vật tâm điểm: không che điểm tương tác, chỗ yêu vương hay lối vào */
    const F = SCENERY_FOCAL[loc.id] || B.focal, H = F.w * sceneryRatio(F.kind), wide = F.w > 230 && F.r ? [[-F.w * 0.24, 0, F.w * 0.13], [F.w * 0.24, 0, F.w * 0.13]] : [];
    const blocks = F.blocks || (F.r ? wide : [[-F.w * 0.4, 0, 20], [F.w * 0.4, 0, 20]]), seen = [...spots, { x: boss.x, y: boss.y }, { x: cx, y: cy + 590 }];
    const covers = (x, y) => seen.some(s => Math.abs(s.x - x) < F.w / 2 + 56 && s.y + 76 > y + 14 - H && s.y - 50 < y + 30);
    const inWay = (x, y) => roads.some(R => R.pts.some(p => Math.abs(p[0] - x) < F.w * 0.34 + R.w * 0.3 && p[1] > y - 34 && p[1] < y + 40)) || spans.some(b => Math.abs(b.x - x) < F.w * 0.5 + 60 && b.y < y + 120 && b.y > y - H);
    const fits = (x, y) => !covers(X(x), Y(y)) && !inWay(X(x), Y(y)) && [[0, 0, F.r], ...blocks].every(b => { const px = X(x) + b[0], py = Y(y) + b[1]; return px > 90 && px < SCENE_W - 90 && py < SCENE_H - 60 && spots.every(s => Math.hypot(s.x - px, s.y - py) > b[2] + 60) && solids.every(d => Math.hypot(d.x - px, d.y - py) > b[2] + d.r + 6) && lairs.every(z => Math.hypot(z.x - px, z.y - py) > b[2] + 70) && !terrainSolid(px, py, b[2] + 20); });
    let spot = spotsAt.find(p => fits(p[0], p[1]));
    if (!spot) search: for (const y of [320, 250, 180, 400, 480, 110, 60, 560, 640]) for (const x of [430, -430, 520, -520, 620, -620, 340, -340, 250, -250, 740, -740, 860, -860, 0]) if (fits(x, y)) { spot = [x, y]; break search; }
    if (spot) { front.push({ x: X(spot[0]), y: Y(spot[1]) + (F.foot || 14), w: F.w }); clear(spot[0], spot[1] + 6, F.w * 0.62, F.w * 0.24); put(F.kind, spot[0], spot[1], F.r, F.w, { ...F, foot: F.foot || 14, blocks, force: true }); }
    if (B.throne != null && !DIEN_HOANG[loc.id]) { clear(bx, by, 270, 150); put('icespire', bx, by - 210, 62, 330, { foot: 34, force: true, f: B.throne, blocks: [[-104, 6, 40], [104, 6, 40]] }); } else clear(bx, by + 10, 250, 140);
    /* Công trình lớn đứng riêng phía sau bãi yêu vương */
    if (DIEN_HOANG[loc.id]) { dienLon(A, T0, DIEN_HOANG[loc.id], 0, -1200); trail([[0, by + 60], [0, -1040], [0, -1180]], 150); }
    if (loc.type === 'gate') { for (const s of [-1, 1]) for (const y of [540, 420]) put('pillar', s * 170, y, 18, 74, { v: 1 }); }
    put('sign', 118, 500, 14, 84); for (const s of [-1, 1]) put('lantern', s * 96, 580, 13, 42);
    if (SCENERY_LAKES.has(loc.id)) for (const [x, y, w] of [[-1500, -300, 330], [1500, -420, 340], [-1250, -1350, 360], [1250, -1500, 330], [-420, -1950, 320], [2300, -1100, 350], [-2400, -1200, 350]]) pond(x, y, w, w * 0.52);
    return { name, hubs: hubs.map(h => [X(h[0]), Y(h[1])]), pick };
}

/* ---------- vẽ địa hình của bố cục (nướng vào ô đất) ---------- */
Object.assign(SceneryGround, {
    site(g, f, B, r, hit) {
        const fn = { river: 'siteRiver', bridge: 'siteBridge', abyss: 'siteAbyss', lake: 'siteLake', ridge: 'siteRidge', terrace: 'siteTerrace', ruin: 'siteRuin', pier: 'sitePier', luy: 'siteLuy', san: 'siteSan' }[f.t];
        if (fn) this[fn](g, f, B, r, hit);
    },

    /* Kẻ dọc hai mép dải (cách tim o), khép vòng quanh hai đầu mút: không lộ nét ở chỗ hai hình chồng nhau */
    rim(g, f, o, color, w, dy = 0) {
        const nm = sceneryNormals(f.pts), n = f.pts.length; g.strokeStyle = color; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath();
        f.pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, p[0] + nm[i][0] * o, p[1] + nm[i][1] * o + dy));
        if (!f.closed) { const a = Math.atan2(nm[n - 1][1], nm[n - 1][0]); for (let k = 1; k < 8; k++) { const q = a - Math.PI * k / 8; g.lineTo(f.pts[n - 1][0] + Math.cos(q) * o, f.pts[n - 1][1] + Math.sin(q) * o + dy); } }
        for (let i = n - 1; i >= 0; i--) (f.closed && i === n - 1 ? g.moveTo : g.lineTo).call(g, f.pts[i][0] - nm[i][0] * o, f.pts[i][1] - nm[i][1] * o + dy);
        if (!f.closed) { const a = Math.atan2(-nm[0][1], -nm[0][0]); for (let k = 1; k < 8; k++) { const q = a - Math.PI * k / 8; g.lineTo(f.pts[0][0] + Math.cos(q) * o, f.pts[0][1] + Math.sin(q) * o + dy); } g.closePath(); }
        g.stroke();
    },

    siteRiver(g, f, B, r, hit) {
        const ends = f.closed ? [] : [f.pts[0], f.pts[f.pts.length - 1]], ribbon = (w, rough, s) => { const p = sceneryRibbon(f.pts, w, rough, f.s + s); ends.forEach((e, i) => p.addPath(sceneryBlob(e[0], e[1], w * 0.56, w * 0.5, f.s + i, 0.08, 24, -1))); return p; };
        const shore = ribbon(f.w + 36, 9, 0), water = ribbon(f.w, 7, 1);
        g.strokeStyle = `rgba(${B.ink},.45)`; g.lineWidth = 3; g.stroke(shore); g.fillStyle = sceneryTile(g, B, 'road'); g.fill(shore);
        g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 4.4; g.stroke(water); g.fillStyle = sceneryTile(g, B, 'water'); g.fill(water);
        g.save(); g.clip(water); this.rim(g, f, f.w / 2, `rgba(${B === SCENERY_BASE ? '18,58,66' : B.ink},.42)`, 30);
        const nm = sceneryNormals(f.pts), off = (o, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); f.pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, p[0] + nm[i][0] * o, p[1] + nm[i][1] * o)); g.stroke(); };
        const foam = B.lava ? '255,236,150' : '244,253,251';
        for (const s of [-1, 1]) { off(s * (f.w / 2 - 11), `rgba(${foam},.85)`, 2.4, [80, 12, 40, 18]); off(s * (f.w / 2 - 21), `rgba(${foam},.45)`, 1.4, [30, 34, 14, 50]); }
        off(f.w * 0.1, `rgba(${foam},.3)`, 1.4, [46, 70]); off(-f.w * 0.16, `rgba(${foam},.26)`, 1.4, [34, 90]); g.setLineDash([]); g.restore();
        const put = [];
        for (let s = 10; s < f.len; s += 34) for (const side of [-1, 1]) { const q = r(), a = r(), z = r(); if (q < 0.3) continue; const p = terrainAlong(f, s), o = side * (f.w / 2 + 9 + a * 12), x = p.x - Math.sin(p.a) * o, y = p.y + Math.cos(p.a) * o + 8; if (f.bridges.some(b => Math.hypot(b.x - p.x, b.y - p.y) < 88) || !hit([x, y, x, y])) continue; put.push([x, y, z < 0.2 ? 46 + a * 30 : 18 + z * 26, q > 0.86 ? 1 : 0, x * 3 + y]); }
        put.sort((a, b) => a[1] - b[1]).forEach(p => (p[3] ? this.bush(g, p[0], p[1], 40, B, sceneryRand(p[4])) : this.rock(g, p[0], p[1], p[2], B, sceneryRand(p[4]))));
    },

    /* Cầu đá vòm bắc ngang dòng: a là hướng dòng chảy */
    siteBridge(g, f, B) {
        const h = f.half, L = f.len; g.save(); g.translate(f.x, f.y); g.rotate(f.a);
        g.fillStyle = 'rgba(8,14,24,.36)'; g.fillRect(-h - 2, -L / 2 + 26, h * 2 + 26, L - 52);
        const rail = s => { g.fillStyle = `rgba(${B.ink},.95)`; g.fillRect(s * (h + 7) - 9, -L / 2 - 6, 18, L + 12); g.fillStyle = B.curb; g.fillRect(s * (h + 7) - 6.5, -L / 2 - 3, 13, L + 6); g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(s * (h + 7) - 6.5, -L / 2 - 3, 4, L + 6); };
        g.fillStyle = `rgba(${B.ink},.95)`; g.fillRect(-h - 3, -L / 2 - 3, h * 2 + 6, L + 6); g.fillStyle = B.mortar; g.fillRect(-h, -L / 2, h * 2, L);
        for (let y = -L / 2, k = 0; y < L / 2; y += 15, k++) for (let c = 0; c < 4; c++) { const w = h * 2 / 4, x = -h + c * w + (k % 2 ? w / 2 : 0), W = Math.min(w, h - x); if (W < 4) continue; const t = 0.8 + ((k * 7 + c * 13) % 9) / 32 + 0.12 * Math.cos(y / L * Math.PI * 1.6); g.fillStyle = `rgb(${[1, 3, 5].map(q => Math.min(255, Math.round(parseInt(B.curb.slice(q, q + 2), 16) * t))).join()})`; g.fillRect(x + 1, y + 1, W - 2, 13); }
        const d = g.createLinearGradient(0, -L / 2, 0, L / 2); d.addColorStop(0, 'rgba(20,16,30,.34)'); d.addColorStop(0.36, 'rgba(255,250,230,.2)'); d.addColorStop(0.6, 'rgba(255,250,230,0)'); d.addColorStop(1, 'rgba(20,16,30,.36)'); g.fillStyle = d; g.fillRect(-h, -L / 2, h * 2, L);
        for (const s of [-1, 1]) { rail(s); for (let i = 0; i <= 4; i++) { const y = -L / 2 + i * L / 4; g.beginPath(); g.arc(s * (h + 7), y, 10.5, 0, SCENERY_TAU); g.fillStyle = B.curb; g.fill(); g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 2.2; g.stroke(); g.beginPath(); g.arc(s * (h + 7) - 2.5, y - 2.5, 4, 0, SCENERY_TAU); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); } }
        g.restore();
    },

    siteLake(g, f, B, r) { this.pond(g, f, B, r); },

    sitePier(g, f, B) {
        const y = f.y, H = 62; sceneryShadow(g, f.x + f.w / 2, y + 40, f.w * 1.1, 90, 0.5);
        for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) { const x = f.x + i * f.w / 5; g.fillStyle = '#4a3222'; g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 2; g.fillRect(x - 6, y + s * 31 - 10, 12, 34); g.strokeRect(x - 6, y + s * 31 - 10, 12, 34); }
        g.fillStyle = `rgba(${B.ink},.95)`; g.fillRect(f.x - 3, y - H / 2 - 3, f.w + 6, H + 6);
        for (let x = f.x, k = 0; x < f.x + f.w; x += 15, k++) { g.fillStyle = ['#a37a4e', '#916a42', '#b0875a', '#9a7248'][(k * 7) % 4]; g.fillRect(x + 0.8, y - H / 2, Math.min(13.6, f.x + f.w - x), H); g.fillStyle = 'rgba(255,236,196,.22)'; g.fillRect(x + 0.8, y - H / 2, 3, H); g.fillStyle = 'rgba(50,30,16,.5)'; g.fillRect(x + 6, y - 22 + (k % 3) * 6, 1.4, 16); }
    },

    /* Vực: vách đá lộ ở mép bắc, bên dưới là sương và chóp núi xa */
    siteAbyss(g, f, B, r) {
        const P = sceneryBlob(f.x, f.y, f.rx, f.ry, f.s, 0.09, 56), D = 96, deep = new Path2D(); deep.addPath(P, new DOMMatrix().translate(0, D));
        const mist = B.air.mist || '214,228,232';
        g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 6; g.stroke(P); g.save(); g.clip(P); g.fillStyle = terrainCliff(g, this.id, 0.42) || B.rock[2]; g.fillRect(f.x - f.rx * 1.3, f.y - f.ry * 1.3, f.rx * 2.6, f.ry * 2.6);
        const w = g.createLinearGradient(0, f.y - f.ry, 0, f.y - f.ry + D + 60); w.addColorStop(0, 'rgba(255,250,230,.16)'); w.addColorStop(1, `rgba(${B.ink},.72)`); g.fillStyle = w; g.fillRect(f.x - f.rx * 1.3, f.y - f.ry * 1.3, f.rx * 2.6, f.ry * 2.6);
        g.clip(deep); const d = g.createLinearGradient(0, f.y - f.ry + D, 0, f.y + f.ry); d.addColorStop(0, `rgb(${B.ink})`); d.addColorStop(0.45, `rgb(${B.air.shade})`); d.addColorStop(1, `rgb(${mist})`); g.fillStyle = d; g.fillRect(f.x - f.rx * 1.3, f.y - f.ry * 1.3, f.rx * 2.6, f.ry * 2.8);
        for (let k = 0; k < 9; k++) { const x = f.x - f.rx + (k + r()) / 9 * f.rx * 2, y = f.y + f.ry * (0.55 + r() * 0.5), h = 70 + r() * 110, b = 40 + r() * 50; g.fillStyle = `rgba(${B.ink},${0.25 + r() * 0.2})`; g.beginPath(); g.moveTo(x - b, y); g.lineTo(x - b * 0.3, y - h * 0.7); g.lineTo(x, y - h); g.lineTo(x + b * 0.4, y - h * 0.6); g.lineTo(x + b, y); g.fill(); }
        for (let k = 0; k < 18; k++) sceneryShadow(g, f.x + (r() - 0.5) * f.rx * 2, f.y + f.ry * (-0.1 + r() * 1.05), 240 + r() * 260, 70 + r() * 70, 0.5, mist);
        g.restore();
        g.strokeStyle = 'rgba(255,250,232,.5)'; g.lineWidth = 2; g.stroke(sceneryBlob(f.x, f.y - 1, f.rx + 5, f.ry + 5, f.s, 0.09, 56));
        const ring = []; for (let i = 0; i < 34; i++) { if (r() < 0.35) { r(); continue; } const a = i / 34 * SCENERY_TAU; ring.push([f.x + Math.cos(a) * (f.rx * 1.03 + 14), f.y + Math.sin(a) * (f.ry * 1.03 + 12) + 8, 20 + r() * 38, r() < 0.3]); }
        ring.sort((a, b) => a[1] - b[1]).forEach(p => (p[3] ? this.bush(g, p[0], p[1], p[2] + 12, B, r) : this.rock(g, p[0], p[1], p[2], B, r)));
    },

    /* Dải vách nhô: mặt đá phía nam, đỉnh phủ nền của vùng */
    siteRidge(g, f, B, r, hit) {
        const top = sceneryRibbon(f.pts, f.w, 9, f.s), ends = [f.pts[0], f.pts[f.pts.length - 1]], D = 62; ends.forEach((e, i) => top.addPath(sceneryBlob(e[0], e[1], f.w * 0.52, f.w * 0.48, f.s + i, 0.1, 22, -1)));
        const down = dy => { const p = new Path2D(); p.addPath(top, new DOMMatrix().translate(0, dy)); return p; };
        f.pts.forEach((p, i) => { if (i % 5 === 0) sceneryShadow(g, p[0] + 26, p[1] + D + 10, f.w * 1.9, f.w * 1.1, 0.3); });
        const base = down(D); g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 5; g.stroke(base); g.fillStyle = terrainCliff(g, this.id, 0.42) || B.rock[0]; for (let y = D; y > 0; y -= 14) g.fill(down(y));
        g.save(); g.clip(base); this.rim(g, f, f.w / 2, `rgba(${B.ink},.5)`, 34, D); g.restore();
        g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 4.4; g.stroke(top); g.fillStyle = sceneryTile(g, B, 'ground'); g.fill(top);
        g.save(); g.clip(top); this.rim(g, f, f.w / 2 - 5, `rgba(${B.light},.4)`, 9); this.rim(g, f, f.w / 2 - 2, 'rgba(255,252,236,.45)', 3); g.restore();
        const nm = sceneryNormals(f.pts), put = []; f.pts.forEach((p, i) => { const q = sceneryRand(p[0] * 7 + p[1]), o = (q() - 0.5) * f.w * 0.7, x = p[0] + nm[i][0] * o, y = p[1] + nm[i][1] * o + 6; if (hit([x, y, x, y])) put.push([x, y, q(), q]); });
        put.sort((a, b) => a[1] - b[1]).forEach(([x, y, k, q]) => { if (k < 0.3) this.tuft(g, x, y, 10 + q() * 10, B, q); else if (k < 0.52) this.rock(g, x, y, 14 + q() * 34, B, q); else if (k < 0.66) this.bush(g, x, y, 34 + q() * 24, B, q); });
    },

    /* Tường kè ruộng bậc: mặt đá xếp, gờ sáng, bậc thang ở các khoảng hở */
    siteTerrace(g, f, B, r) {
        const y = f.y, H = 46, col = t => `rgb(${[1, 3, 5].map(q => Math.min(255, Math.round(parseInt(B.curb.slice(q, q + 2), 16) * t))).join()})`;
        f.segs.forEach(([a, b]) => {
            const d = g.createLinearGradient(0, y + H, 0, y + H + 40); d.addColorStop(0, `rgba(${B.ink},.5)`); d.addColorStop(1, `rgba(${B.ink},0)`); g.fillStyle = d; g.fillRect(a, y + H, b - a, 40);
            g.fillStyle = `rgba(${B.ink},.95)`; g.fillRect(a - 3, y - 13, b - a + 6, H + 16);
            for (let k = 0; k < 3; k++) for (let x = a - (k % 2) * 22; x < b; x += 44) { const x0 = Math.max(a, x), x1 = Math.min(b, x + 42), t = 0.56 + ((Math.round(x) * 13 + k * 31) % 17 + 17) % 17 / 60; if (x1 - x0 < 5) continue; g.fillStyle = col(t); g.fillRect(x0, y + 1 + k * 15, x1 - x0, 13); g.fillStyle = 'rgba(255,252,236,.2)'; g.fillRect(x0, y + 1 + k * 15, x1 - x0, 2.4); }
            for (let x = a; x < b; x += 58) { g.fillStyle = col(0.98); g.fillRect(x, y - 10, Math.min(56, b - x), 9); g.fillStyle = 'rgba(255,255,244,.4)'; g.fillRect(x, y - 10, Math.min(56, b - x), 3); }
            for (let x = a + 10; x < b; x += 40 + r() * 70) { const q = r(); if (q < 0.4) this.tuft(g, x, y - 10, 9 + r() * 9, B, r); else if (q < 0.7) this.tuft(g, x, y + H + 6, 10 + r() * 9, B, r); else if (q < 0.84) this.rock(g, x, y + H + 10, 14 + r() * 16, B, r); }
        });
        f.stairs.forEach(x => {
            const w = 118; g.fillStyle = `rgba(${B.ink},.95)`; g.fillRect(x - w / 2 - 13, y - 14, w + 26, H + 30);
            for (let k = 0; k < 6; k++) { const yy = y - 11 + k * 11; g.fillStyle = col(0.98 - k * 0.03); g.fillRect(x - w / 2, yy, w, 7); g.fillStyle = col(0.6); g.fillRect(x - w / 2, yy + 7, w, 3.4); g.fillStyle = 'rgba(255,255,244,.36)'; g.fillRect(x - w / 2, yy, w, 1.8); }
            for (const s of [-1, 1]) { const px = x + s * (w / 2 + 6); g.fillStyle = col(0.86); g.fillRect(px - 5, y - 11, 10, H + 24); g.fillStyle = 'rgba(255,255,244,.35)'; g.fillRect(px - 5, y - 11, 3, H + 24); g.beginPath(); g.arc(px, y - 13, 9, 0, SCENERY_TAU); g.fillStyle = col(1); g.fill(); g.strokeStyle = `rgba(${B.ink},.95)`; g.lineWidth = 2; g.stroke(); }
        });
    },

    /* Sân đổ nát: vòng đá mất mảng, cỏ và đất trồi lên */
    siteRuin(g, f, B, r) {
        this.disc(g, f.x, f.y, f.rx, f.ry, B, this.seed);
        const dirt = sceneryTile(g, B, 'ground'), road = sceneryTile(g, B, 'road');
        for (let i = 0; i < 13; i++) { const a = r() * SCENERY_TAU, k = 0.35 + r() * 0.72, p = sceneryBlob(f.x + Math.cos(a) * f.rx * k, f.y + Math.sin(a) * f.ry * k, 26 + r() * 66, 14 + r() * 34, r() * 9, 0.34, 26); g.strokeStyle = `rgba(${B.ink},.75)`; g.lineWidth = 3; g.stroke(p); g.fillStyle = i % 3 ? dirt : road; g.fill(p); }
        g.strokeStyle = `rgba(${B.ink},.8)`; for (let i = 0; i < 12; i++) { let x = f.x + (r() - 0.5) * f.rx * 1.5, y = f.y + (r() - 0.5) * f.ry * 1.4; g.lineWidth = 1.4 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 34; g.lineTo(x, y); } g.stroke(); }
        for (let i = 0; i < 20; i++) { const a = r() * SCENERY_TAU, k = Math.sqrt(r()), x = f.x + Math.cos(a) * f.rx * k, y = f.y + Math.sin(a) * f.ry * k; if (i % 3) this.tuft(g, x, y, 12 + r() * 12, B, r); else this.rock(g, x, y, 12 + r() * 24, B, r); }
    }
});

/* ---------- công trình đặc trưng, bề ngang 100 ---------- */
/* Nét vẽ dùng chung cho sceneryhomes.js */
const SCENERY_PEN = {};
(() => {
    const INK = SCENERY_INK, P = sceneryPoly, path = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
    const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; path(g, pts, false); g.stroke(); };
    /* Khối đá dựng: thân, sườn khuất, gờ sáng, vết nứt */
    const rock = (g, r, pts, base = '#a39a86', dark = 'rgba(44,38,34,.42)', w = 1.6) => {
        P(g, pts, base, w); g.save(); path(g, pts); g.clip(); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0, m = x0 + W * (0.52 + r() * 0.1);
        g.fillStyle = dark; path(g, [[m, y0 - 2], [m - W * 0.06, y0 + H * 0.35], [m + W * 0.06, y0 + H * 0.6], [m - W * 0.02, y1 + 2], [x1 + 2, y1 + 2], [x1 + 2, y0 - 2]]); g.fill();
        g.fillStyle = 'rgba(255,250,232,.34)'; path(g, [[x0 - 1, y1], [x0 - 1, y0], [x0 + W * 0.2, y0], [x0 + W * 0.13, y0 + H * 0.5], [x0 + W * 0.18, y1]]); g.fill();
        g.strokeStyle = 'rgba(40,34,30,.55)'; g.lineWidth = 0.7; for (let i = 0; i < Math.max(4, H / 9); i++) { let x = x0 + r() * W, y = y0 + r() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * W * 0.2; y += H * 0.05 + r() * 3; g.lineTo(x, y); } g.stroke(); }
        g.restore(); path(g, pts); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
    };
    /* Mái ngói cong: x nửa bề ngang mép, y mép dưới, h chiều cao, k nửa bề ngang sống mái */
    const roof = (g, x, y, h, k, tile = '#5f7a4e', edge = '#3b4c34', cx = 0) => {
        g.save(); g.translate(cx, 0); const draw = () => { g.beginPath(); g.moveTo(-x - 5, y - h * 0.16); g.quadraticCurveTo(-x * 0.78, y - h * 0.16, -k, y - h); g.lineTo(k, y - h); g.quadraticCurveTo(x * 0.78, y - h * 0.16, x + 5, y - h * 0.16); g.quadraticCurveTo(x * 0.86, y + h * 0.05, x * 0.7, y + h * 0.04); g.lineTo(-x * 0.7, y + h * 0.04); g.quadraticCurveTo(-x * 0.86, y + h * 0.05, -x - 5, y - h * 0.16); g.closePath(); };
        draw(); g.fillStyle = tile; g.fill(); g.save(); g.clip(); const n = Math.max(7, Math.round(x / 2.2));
        for (let i = -n; i <= n; i++) { const t = i / n; g.strokeStyle = 'rgba(24,30,22,.55)'; g.lineWidth = 0.75; g.beginPath(); g.moveTo(t * k, y - h); g.quadraticCurveTo(t * x * 0.74, y - h * 0.3, t * x * 1.04, y + 2); g.stroke(); g.strokeStyle = 'rgba(255,255,226,.2)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(t * k + 0.6, y - h); g.quadraticCurveTo(t * x * 0.74 + 0.8, y - h * 0.3, t * x * 1.04 + 0.9, y + 2); g.stroke(); }
        const d = g.createLinearGradient(0, y - h, 0, y); d.addColorStop(0, 'rgba(255,255,220,.22)'); d.addColorStop(0.55, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(10,14,10,.4)'); g.fillStyle = d; g.fillRect(-x - 6, y - h - 2, x * 2 + 12, h + 6); g.restore();
        draw(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.fillStyle = edge; g.fillRect(-k - 1.5, y - h - 2.6, k * 2 + 3, 3.4); g.lineWidth = 0.9; g.strokeRect(-k - 1.5, y - h - 2.6, k * 2 + 3, 3.4);
        for (const s of [-1, 1]) { g.fillStyle = edge; g.beginPath(); g.moveTo(s * (k + 1), y - h); g.quadraticCurveTo(s * (k + 5), y - h - 1, s * (k + 5), y - h - 5.5); g.quadraticCurveTo(s * (k + 1), y - h - 4, s * (k - 2), y - h - 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#caa04a'; g.beginPath(); g.arc(s * (x + 4), y - h * 0.17, 1.5, 0, SCENERY_TAU); g.fill(); g.stroke(); }
        g.restore();
    };
    const post = (g, x, y, w, h, c = '#8e3a2c') => { g.fillStyle = c; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = 'rgba(255,214,170,.3)'; g.fillRect(x - w / 2, y - h, w * 0.3, h); g.fillStyle = 'rgba(20,6,4,.35)'; g.fillRect(x + w * 0.18, y - h, w * 0.32, h); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(x - w / 2, y - h, w, h); };
    const lattice = (g, x, y, w, h, lit = true) => { g.fillStyle = lit ? '#e8bf72' : '#6d5a44'; g.fillRect(x, y, w, h); if (lit) { const d = g.createRadialGradient(x + w / 2, y + h * 0.6, 1, x + w / 2, y + h * 0.6, Math.max(w, h) * 0.8); d.addColorStop(0, 'rgba(255,246,196,.8)'); d.addColorStop(1, 'rgba(160,90,30,.3)'); g.fillStyle = d; g.fillRect(x, y, w, h); } g.strokeStyle = '#3a2116'; g.lineWidth = 0.55; const nx = Math.max(2, Math.round(w / 2.6)), ny = Math.max(3, Math.round(h / 3)); for (let i = 1; i < nx; i++) { g.beginPath(); g.moveTo(x + w * i / nx, y); g.lineTo(x + w * i / nx, y + h * 0.72); g.stroke(); } for (let i = 1; i < ny; i++) { g.beginPath(); g.moveTo(x, y + h * 0.72 * i / ny); g.lineTo(x + w, y + h * 0.72 * i / ny); g.stroke(); } g.fillStyle = '#6b3a24'; g.fillRect(x, y + h * 0.72, w, h * 0.28); g.lineWidth = 0.9; g.strokeStyle = INK; g.strokeRect(x, y, w, h); g.strokeRect(x + 1, y + h * 0.76, w - 2, h * 0.19); };
    const steps = (g, x, y, w, n, h) => { for (let i = 0; i < n; i++) { const t = i / n, W = w * (0.82 + t * 0.18), yy = y - h + i * h / n; g.fillStyle = ['#c4b99f', '#b3a88e'][i % 2]; g.fillRect(x - W / 2, yy, W, h / n); g.fillStyle = 'rgba(40,32,24,.5)'; g.fillRect(x - W / 2, yy + h / n - 0.8, W, 0.8); } g.strokeStyle = INK; g.lineWidth = 1; path(g, [[x - w * 0.41, y - h], [x + w * 0.41, y - h], [x + w / 2, y], [x - w / 2, y]]); g.stroke(); };
    const glow = (g, x, y, R, c, a = 0.8) => { const d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - R, y - R, R * 2, R * 2); };

    Object.assign(SCENERY_PEN, { path, line, rock, roof, post, lattice, steps, glow });
    Object.assign(SCENERY_PAINT, {
        /* Đại điện hai tầng mái, bảy gian, nền đá và bậc giữa */
        hall: { ratio: 0.82, draw(g, r) {
            P(g, [[-49, 0], [-47.5, -9], [47.5, -9], [49, 0]], '#aca18a', 1.3); for (let i = 0; i < 15; i++) line(g, [[-46 + i * 6.6, -8.6], [-46.6 + i * 6.65, -0.4]], 'rgba(50,42,32,.45)', 0.5); line(g, [[-48, -4.6], [48, -4.6]], 'rgba(50,42,32,.5)', 0.6); g.fillStyle = '#d6cbb0'; g.fillRect(-48, -10.6, 96, 2.4); g.strokeStyle = INK; g.lineWidth = 0.8; g.strokeRect(-48, -10.6, 96, 2.4);
            g.fillStyle = '#5a3322'; g.fillRect(-41, -36, 82, 25.6); for (let i = 0; i < 7; i++) lattice(g, -39.4 + i * 11.4, -31.5, 10, 20.6, i % 2 === 0 || i === 3);
            for (let i = 0; i < 8; i++) post(g, -40.6 + i * 11.6, -10.4, 2.7, 25); g.fillStyle = '#7e4a2c'; g.fillRect(-43, -37, 86, 5); g.strokeStyle = INK; g.lineWidth = 0.9; g.strokeRect(-43, -37, 86, 5); for (let i = 0; i < 22; i++) { g.fillStyle = ['#c69a48', '#4f7a6a'][i % 2]; g.fillRect(-42 + i * 3.86, -35.8, 2.3, 2.6); }
            g.fillStyle = 'rgba(12,8,6,.5)'; g.fillRect(-41, -31.8, 82, 5); roof(g, 45, -35, 15, 33);
            g.fillStyle = '#5a3322'; g.fillRect(-29, -57, 58, 9); for (let i = 0; i < 9; i++) lattice(g, -28 + i * 6.3, -56.4, 5.4, 7.6); g.fillStyle = 'rgba(12,8,6,.45)'; g.fillRect(-29, -57, 58, 3); roof(g, 38, -55, 21, 21);
            g.fillStyle = '#2b2350'; g.fillRect(-8, -45.5, 16, 7.4); g.strokeStyle = '#d8ae52'; g.lineWidth = 1.1; g.strokeRect(-8, -45.5, 16, 7.4); g.fillStyle = '#f0cf7c'; for (const x of [-4.4, 1.2]) { g.fillRect(x, -44, 3.4, 0.9); g.fillRect(x + 1.2, -44.4, 0.9, 5); g.fillRect(x + 0.2, -41.6, 3, 0.8); }
            steps(g, 0, 1.4, 25, 6, 11.6); for (const s of [-1, 1]) { P(g, [[s * 12.4, -10.6], [s * 10.6, -10.6], [s * 13, 1.2], [s * 15.4, 1.2]], '#d6cbb0', 0.9); for (const x of [26, 44]) { g.fillStyle = '#d6cbb0'; g.fillRect(s * x - 1.2, -15.6, 2.4, 5.4); g.strokeStyle = INK; g.lineWidth = 0.7; g.strokeRect(s * x - 1.2, -15.6, 2.4, 5.4); } line(g, [[s * 14, -14], [s * 46, -14]], INK, 1.7); line(g, [[s * 14, -14], [s * 46, -14]], '#d6cbb0', 0.9); g.fillStyle = '#c23a2c'; g.beginPath(); g.ellipse(s * 17.4, -27.4, 2, 2.6, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.6; g.stroke(); glow(g, s * 17.4, -27, 7, '255,190,90', 0.5); } void r;
        } },
        paifang: { ratio: 0.92, draw(g, r) {
            for (const x of [-42, -17, 17, 42]) { P(g, [[x - 6, 0], [x - 5, -9], [x + 5, -9], [x + 6, 0]], '#a89d86', 1.3); post(g, x, -8, 5, Math.abs(x) > 20 ? 40 : 56, '#93402e'); }
            for (const s of [-1, 1]) { g.fillStyle = '#7c4426'; g.fillRect(s * 29.5 - 14, -45, 28, 5.4); g.fillRect(s * 29.5 - 14, -36, 28, 3.6); g.strokeStyle = INK; g.lineWidth = 0.9; g.strokeRect(s * 29.5 - 14, -45, 28, 5.4); g.strokeRect(s * 29.5 - 14, -36, 28, 3.6); for (let i = 0; i < 6; i++) { g.fillStyle = ['#cda14a', '#4d7f78'][i % 2]; g.fillRect(s * 29.5 - 12.6 + i * 4.3, -43.8, 3, 3); } roof(g, 17, -46, 10, 9, '#566f55', '#34452f', s * 31); }
            g.fillStyle = '#7c4426'; g.fillRect(-19, -62, 38, 6); g.fillRect(-19, -48, 38, 4); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(-19, -62, 38, 6); g.strokeRect(-19, -48, 38, 4); for (let i = 0; i < 9; i++) { g.fillStyle = ['#cda14a', '#4d7f78'][i % 2]; g.fillRect(-17.6 + i * 4, -60.6, 2.8, 3.2); }
            g.fillStyle = '#231b3e'; g.fillRect(-9, -56, 18, 8.6); g.strokeStyle = '#dcb458'; g.lineWidth = 1.2; g.strokeRect(-9, -56, 18, 8.6); g.fillStyle = '#f4d584'; for (const x of [-6, 1.4]) { g.fillRect(x, -54, 4.6, 1); g.fillRect(x + 1.8, -54.6, 1, 5.8); g.fillRect(x + 0.4, -51, 3.8, 0.9); }
            roof(g, 26, -63, 15, 14, '#566f55', '#34452f'); g.fillStyle = '#dcb458'; g.beginPath(); g.arc(0, -83, 2.6, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke();
            for (const x of [-29.5, 29.5]) { line(g, [[x, -32], [x, -28]], INK, 0.8); g.fillStyle = '#c93a2a'; g.beginPath(); g.ellipse(x, -24.4, 3.4, 4, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke(); glow(g, x, -24, 11, '255,180,80', 0.55); } sceneryRubble(g, r, 4, 1, 96);
        } },
        pagoda: { ratio: 1.86, draw(g) {
            P(g, [[-44, 0], [-41, -11], [41, -11], [44, 0]], '#aca18a', 1.8); P(g, [[-37, -11], [-35, -18], [35, -18], [37, -11]], '#c9bea4', 1.5); steps(g, 0, 1, 22, 6, 18);
            let y = -18; for (let i = 0; i < 5; i++) { const w = 29 - i * 4, h = 17 - i * 1.4; g.fillStyle = '#c9b48c'; g.fillRect(-w, y - h, w * 2, h); g.fillStyle = 'rgba(60,34,20,.34)'; g.fillRect(w * 0.3, y - h, w * 0.7, h); g.fillStyle = 'rgba(14,8,6,.42)'; g.fillRect(-w, y - h, w * 2, 4.4); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(-w, y - h, w * 2, h); for (const x of [-w, -w * 0.36, w * 0.36, w]) post(g, x, y, 2.6, h); if (i) for (const s of [-1, 1]) lattice(g, s * w * 0.68 - w * 0.2, y - h + 5, w * 0.4, h - 6.4); lattice(g, -w * 0.24, y - h + 4.4, w * 0.48, h - 4.6); roof(g, w + 12, y - h + 1, 12 - i * 0.7, w * 0.74, '#58724f', '#34452f'); y -= h + 9.6 - i * 0.6; }
            line(g, [[0, y + 3], [0, y - 22]], INK, 3.4); line(g, [[0, y + 3], [0, y - 22]], '#dcb458', 1.8); for (let i = 0; i < 4; i++) { g.fillStyle = '#e2bd62'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.ellipse(0, y - 1 - i * 5, 5.4 - i, 1.9, 0, 0, SCENERY_TAU); g.fill(); g.stroke(); } g.beginPath(); g.arc(0, y - 23, 3, 0, SCENERY_TAU); g.fillStyle = '#fff0b8'; g.fill(); g.stroke(); glow(g, 0, y - 23, 13, '255,226,130', 0.7);
        } },
        volcano: { ratio: 0.8, draw(g, r) {
            glow(g, 0, -66, 34, '255,120,40', 0.7); rock(g, r, [[-50, 0], [-43, -9], [-37, -20], [-29, -30], [-23, -46], [-17, -58], [-13, -66], [-6, -62], [2, -64], [10, -61], [14, -66], [18, -55], [26, -42], [31, -29], [39, -18], [44, -8], [50, 0]], '#6c5a52', 'rgba(20,12,12,.5)', 2);
            g.fillStyle = '#ffd04a'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0.5, -63, 13, 4, 0, 0, SCENERY_TAU); g.fill(); g.stroke();
            for (const pts of [[[-4, -62], [-8, -50], [-5, -38], [-12, -26], [-9, -12], [-17, 0]], [[6, -61], [9, -48], [6, -36], [13, -24], [19, -10], [17, 0]], [[1, -61], [0, -46], [3, -34], [-1, -20], [3, -8]]]) for (const [c, w] of [['rgba(30,8,4,.9)', 7.4], ['#d8420e', 5.4], ['#ff8a24', 3.4], ['#ffe27a', 1.4]]) line(g, pts, c, w);
            for (let i = 0; i < 9; i++) { const a = -2.9 + r() * 2.6, l = 8 + r() * 10; g.fillStyle = ['#ff9a30', '#ffd564'][i % 2]; g.beginPath(); g.arc(Math.cos(a) * l * 1.2, -64 + Math.sin(a) * l, 0.8 + r() * 1.1, 0, SCENERY_TAU); g.fill(); } sceneryRubble(g, r, 14, 1, 96);
        } },
        fingers: { ratio: 1.16, draw(g, r) {
            for (const [x, w, h, lean] of [[-36, 17, 62, -5], [36, 16, 68, 5], [-18, 19, 92, -2], [19, 18, 96, 3], [0, 21, 110, 0]]) rock(g, r, [[x - w * 0.62, 0], [x - w * 0.52 + lean * 0.3, -h * 0.34], [x - w * 0.56 + lean * 0.6, -h * 0.62], [x - w * 0.42 + lean, -h * 0.86], [x - w * 0.16 + lean, -h], [x + w * 0.2 + lean, -h * 0.99], [x + w * 0.44 + lean, -h * 0.85], [x + w * 0.5 + lean * 0.6, -h * 0.55], [x + w * 0.56 + lean * 0.3, -h * 0.28], [x + w * 0.66, 0]], '#a89a80', 'rgba(44,36,30,.42)', 1.8);
            for (const [x, y, w] of [[-41, -60, 9], [40, -66, 8], [-20, -90, 9], [22, -94, 9], [0, -108, 10]]) for (let i = 0; i < 16; i++) { g.fillStyle = ['#6f8a3e', '#91a856', '#4f6a30'][i % 3]; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 1.7, y + r() * 6 - 1, 2 + r() * 1.6, 1.3 + r(), r() * 3, 0, SCENERY_TAU); g.fill(); }
            g.save(); g.translate(1, -64); g.rotate(-0.06); g.fillStyle = '#f0cb58'; g.fillRect(-5, -13, 10, 26); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(-5, -13, 10, 26); g.strokeStyle = '#b8301e'; g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-3, -9 + i * 6); g.quadraticCurveTo(0, -12 + i * 6, 3, -8 + i * 6); g.stroke(); } g.beginPath(); g.moveTo(0, -10); g.lineTo(0, 10); g.stroke(); g.restore(); sceneryRubble(g, r, 12, 1, 94);
        } },
        /* Thủy Liêm Động: vách rêu, thác lớn che cửa hang */
        falls: { ratio: 0.96, draw(g, r) {
            rock(g, r, [[-50, 0], [-47, -34], [-42, -58], [-33, -78], [-20, -88], [-8, -92], [8, -91], [22, -86], [36, -76], [44, -54], [48, -30], [50, 0]], '#8f907c', 'rgba(34,40,36,.4)', 2); rock(g, r, [[-50, 0], [-48, -24], [-38, -44], [-24, -40], [-19, -20], [-20, 0]], '#a3a28a'); rock(g, r, [[21, 0], [20, -26], [28, -46], [42, -38], [50, -16], [50, 0]], '#9b9a84');
            g.fillStyle = '#10181c'; g.beginPath(); g.moveTo(-18, -2); g.quadraticCurveTo(-20, -44, 0, -46); g.quadraticCurveTo(20, -44, 18, -2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
            const d = g.createLinearGradient(0, -90, 0, 0); d.addColorStop(0, '#e9fbff'); d.addColorStop(0.5, '#9fdcea'); d.addColorStop(1, '#d6f6fb'); g.fillStyle = d; g.beginPath(); g.moveTo(-13, -90); g.quadraticCurveTo(-15, -40, -17, -4); g.lineTo(-4, -4); g.quadraticCurveTo(-5, -44, -2, -90); g.moveTo(3, -90); g.quadraticCurveTo(6, -44, 5, -4); g.lineTo(17, -4); g.quadraticCurveTo(15, -44, 13, -90); g.fill();
            for (let i = 0; i < 26; i++) { const x = -15 + r() * 30, y = -86 + r() * 40; g.strokeStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(70,150,176,.6)'; g.lineWidth = 0.7 + r(); g.beginPath(); g.moveTo(x * 0.86, y); g.lineTo(x, y + 26 + r() * 30); g.stroke(); }
            g.fillStyle = '#58b2c2'; g.beginPath(); g.ellipse(0, -2, 31, 7, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 22; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc((r() - 0.5) * 42, -4 + (r() - 0.5) * 6, 1 + r() * 2.4, 0, SCENERY_TAU); g.fill(); }
            for (const [x, y, n] of [[-34, -76, 26], [34, -74, 24], [-40, -44, 18], [42, -40, 16], [-14, -91, 10], [16, -90, 10]]) for (let i = 0; i < n; i++) { g.fillStyle = ['#5d8038', '#86a24e', '#3f5e2a', '#a9bd66'][i % 4]; g.strokeStyle = 'rgba(28,38,18,.6)'; g.lineWidth = 0.4; g.beginPath(); g.ellipse(x + (r() - 0.5) * 22, y + (r() - 0.5) * 9, 2.4 + r() * 1.8, 1.5 + r(), r() * 3, 0, SCENERY_TAU); g.fill(); g.stroke(); } sceneryRubble(g, r, 12, 2, 96);
        } },
        skull: { ratio: 0.88, draw(g, r) {
            const head = [[-34, -20], [-42, -36], [-42, -56], [-33, -74], [-16, -84], [4, -86], [24, -80], [38, -66], [43, -48], [40, -32], [31, -20], [28, -6], [-26, -6]]; rock(g, r, head, '#cabf9f', 'rgba(70,58,44,.4)', 2.2);
            g.fillStyle = '#191310'; g.strokeStyle = INK; g.lineWidth = 1.8; for (const s of [-1, 1]) { g.fillStyle = '#191310'; g.beginPath(); g.moveTo(s * 8, -36); g.quadraticCurveTo(s * 8, -53, s * 20, -53); g.quadraticCurveTo(s * 33, -50, s * 30, -38); g.quadraticCurveTo(s * 20, -29, s * 8, -36); g.fill(); g.stroke(); glow(g, s * 19, -42, 11, '150,240,130', 0.75); } g.fillStyle = '#191310'; path(g, [[-4, -24], [0, -35], [5, -24], [1, -21]]); g.fill(); g.stroke();
            for (let i = 0; i < 9; i++) { const x = -23 + i * 5.8; g.fillStyle = '#ded3b2'; path(g, [[x, -12], [x + 5, -12], [x + 4.4, 1 - (i % 3)], [x + 0.8, 0]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
            for (const pts of [[[-8, -85], [-4, -74], [-10, -66], [-6, -58]], [[22, -80], [16, -70], [21, -62]]]) line(g, pts, 'rgba(34,24,18,.85)', 1.5); for (const s of [-1, 1]) { for (const [c, w] of [[INK, 9], ['#b7ab88', 6.4], ['#e6dcbc', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s * 34, -66); g.quadraticCurveTo(s * 50, -66, s * 45, -86); g.stroke(); } } sceneryRubble(g, r, 14, 1, 92);
        } },
        tower: { ratio: 1.75, draw(g, r) {
            for (const [a, b] of [[-36, -22], [36, 22]]) { line(g, [[a, 0], [b, -96]], INK, 9); line(g, [[a, 0], [b, -96]], '#7d5535', 6); line(g, [[a - 1.4, 0], [b - 1.4, -96]], 'rgba(255,220,170,.3)', 1.6); }
            for (const y of [-22, -50, -78]) { const w = 34 + y * 0.14; line(g, [[-w, y], [w, y]], INK, 6.4); line(g, [[-w, y], [w, y]], '#8f6440', 4); } line(g, [[-33, -22], [28, -50]], INK, 4.4); line(g, [[-33, -22], [28, -50]], '#7d5535', 2.6); line(g, [[30, -50], [-25, -78]], INK, 4.4); line(g, [[30, -50], [-25, -78]], '#7d5535', 2.6);
            P(g, [[-36, -96], [-36, -120], [36, -120], [36, -96]], '#8a5e3a', 2); for (let i = 0; i < 9; i++) line(g, [[-32 + i * 8, -119], [-32 + i * 8, -97]], 'rgba(40,22,12,.7)', 1.1); for (const x of [-30, 30]) post(g, x, -120, 5, 24, '#6d4529'); g.fillStyle = 'rgba(14,8,6,.55)'; g.fillRect(-28, -144, 56, 24); roof(g, 44, -142, 24, 12, '#7a5a3a', '#4c331f');
            line(g, [[0, -166], [0, -174]], INK, 2); P(g, [[1, -174], [26, -170], [20, -164], [27, -158], [1, -160]], '#9c2c24', 1.4); for (let i = 0; i < 8; i++) { const x = -46 + i * 13; P(g, [[x - 3.6, 2], [x - 3.6, -17], [x, -24], [x + 3.6, -17], [x + 3.6, 2]], ['#8a6340', '#7a5434'][i % 2], 1.4); } sceneryRubble(g, r, 5, 3, 96);
        } },
        coil: { ratio: 1.9, draw(g, r) {
            rock(g, r, [[-42, 0], [-38, -13], [38, -13], [42, 0]], '#8f8f98'); rock(g, r, [[-29, -13], [-26, -26], [26, -26], [29, -13]], '#a4a4ae'); rock(g, r, [[-18, -26], [-13, -128], [-7, -146], [0, -158], [7, -146], [13, -128], [18, -26]], '#7f828e', 'rgba(20,24,44,.46)', 2.2);
            g.strokeStyle = '#bfe6ff'; g.shadowColor = '#5ab4ff'; g.shadowBlur = 8; g.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const y = -42 - i * 17; g.beginPath(); g.moveTo(-6, y); g.lineTo(0, y - 6); g.lineTo(6, y); g.moveTo(0, y - 6); g.lineTo(0, y + 5); g.stroke(); } glow(g, 0, -160, 30, '120,200,255', 0.9);
            for (let k = 0; k < 6; k++) { let x = (r() - 0.5) * 10, y = -158 + r() * 50; const s = k % 2 ? 1 : -1, pts = [[x, y]]; for (let i = 0; i < 6; i++) { x += s * (4 + r() * 4); y += (r() - 0.55) * 18; pts.push([x, y]); } line(g, pts, '#6cc0ff', 2.4); line(g, pts, '#f2fbff', 1); } g.shadowBlur = 0; g.beginPath(); g.arc(0, -160, 6, 0, SCENERY_TAU); g.fillStyle = '#eafaff'; g.fill(); sceneryRubble(g, r, 8, 1, 90);
        } },
        moongate: { ratio: 1.06, draw(g, r) {
            rock(g, r, [[-46, 0], [-42, -12], [42, -12], [46, 0]], '#c6c8cc'); glow(g, 0, -56, 52, '214,232,255', 0.6); const d = g.createRadialGradient(-8, -64, 4, 0, -56, 38); d.addColorStop(0, '#ffffff'); d.addColorStop(0.5, '#cfe2f6'); d.addColorStop(1, '#7f9cc4'); g.fillStyle = d; g.beginPath(); g.arc(0, -56, 36, 0, SCENERY_TAU); g.fill();
            g.save(); g.clip(); for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.3})`; const x = -30 + r() * 60, y = -40 + r() * 22; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 6 - 9, y + (k % 2) * 2, 7, 3, 0, 0, SCENERY_TAU); g.fill(); } } for (const [x, y, q] of [[-12, -72, 5], [10, -64, 7], [4, -82, 3.4], [18, -80, 3]]) { g.fillStyle = 'rgba(120,146,186,.4)'; g.beginPath(); g.arc(x, y, q, 0, SCENERY_TAU); g.fill(); } g.restore();
            for (const [c, w] of [[INK, 13], ['#d9dce2', 10], ['#f6f8fb', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, -56, 40, 0, SCENERY_TAU); g.stroke(); } for (let i = 0; i < 20; i++) { const a = i / 20 * SCENERY_TAU; line(g, [[Math.cos(a) * 35.4, -56 + Math.sin(a) * 35.4], [Math.cos(a) * 45, -56 + Math.sin(a) * 45]], 'rgba(60,70,90,.6)', 0.9); }
            for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.strokeStyle = '#d8b25a'; g.lineWidth = 1.5; g.beginPath(); g.arc(s * (30 + k * 5), -10 - k * 3, 5, s > 0 ? 2.6 : -0.6, s > 0 ? 6 : 3.6); g.stroke(); } sceneryRubble(g, r, 6, 1, 92);
        } },
        wheel: { ratio: 1.08, draw(g, r) {
            rock(g, r, [[-34, 0], [-29, -14], [29, -14], [34, 0]], '#8a8494'); glow(g, 0, -58, 54, '170,150,255', 0.45); const C = -58, seg = ['#d8b45c', '#6fa0d8', '#7fb06a', '#c25a4a', '#9a78c8', '#7f8a94'];
            for (let i = 0; i < 6; i++) { g.fillStyle = seg[i]; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(0, C); g.arc(0, C, 38, i * SCENERY_TAU / 6, (i + 1) * SCENERY_TAU / 6); g.fill(); } g.globalAlpha = 1;
            for (const [R, w, c] of [[43, 12, INK], [43, 9.4, '#8d8798'], [46, 2, '#c9c4d6'], [37, 1.6, '#4c4658']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, C, R, 0, SCENERY_TAU); g.stroke(); }
            for (let i = 0; i < 6; i++) { const a = i * SCENERY_TAU / 6, x = Math.cos(a), y = Math.sin(a); line(g, [[x * 9, C + y * 9], [x * 38, C + y * 38]], INK, 6.4); line(g, [[x * 9, C + y * 9], [x * 38, C + y * 38]], '#a39db0', 4); const b = a + SCENERY_TAU / 12, X = Math.cos(b) * 25, Y = C + Math.sin(b) * 25; g.strokeStyle = '#fff4cc'; g.lineWidth = 1.4; g.beginPath(); g.arc(X, Y, 5, 0, SCENERY_TAU); g.moveTo(X - 3, Y); g.lineTo(X + 3, Y); g.moveTo(X, Y - 3); g.lineTo(X, Y + 3); g.stroke(); }
            for (let i = 0; i < 24; i++) { const a = i / 24 * SCENERY_TAU; g.fillStyle = i % 2 ? '#e0bb60' : '#5c566a'; g.beginPath(); g.arc(Math.cos(a) * 43, C + Math.sin(a) * 43, 1.6, 0, SCENERY_TAU); g.fill(); } g.fillStyle = '#e6c268'; g.beginPath(); g.arc(0, C, 10, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(0, C, 5.4, 0, SCENERY_TAU); g.stroke(); sceneryRubble(g, r, 7, 1, 80);
        } },
        /* Rìu khai thiên cắm nghiêng, đất nứt quanh lưỡi */
        axe: { ratio: 1.42, draw(g, r) {
            glow(g, -8, -22, 40, '255,206,110', 0.5); g.save(); g.translate(-6, -20); g.rotate(0.34); for (const [c, w] of [[INK, 11], ['#7a4c2c', 8], ['#b07a48', 2.6]]) line(g, [[0, 0], [0, -112]], c, w); for (let i = 0; i < 11; i++) line(g, [[-3.6, -66 - i * 4], [3.6, -69 - i * 4]], '#d2a860', 1.5); g.fillStyle = '#c99a44'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -115, 6.4, 0, SCENERY_TAU); g.fill(); g.stroke();
            const blade = [[-5, 4], [-5, -28], [-22, -36], [-40, -40], [-47, -20], [-46, 4], [-38, 24], [-22, 13]]; rock(g, r, blade, '#a9afb6', 'rgba(40,48,58,.4)', 2.2); g.strokeStyle = '#f4f8fb'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-40, -39); g.quadraticCurveTo(-54, -8, -38, 23); g.stroke(); rock(g, r, [[5, 3], [5, -27], [18, -25], [24, -12], [18, 1]], '#8e949c', 'rgba(40,48,58,.4)', 1.8); g.strokeStyle = '#e0b658'; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-22, -12, 5 + k * 4, 0.6, 5.4); g.stroke(); } g.restore();
            for (let i = 0; i < 9; i++) { let x = -28 + r() * 30, y = -2; const s = i % 2 ? 1 : -1, pts = [[x, y - 6]]; for (let k = 0; k < 4; k++) { x += s * (4 + r() * 6); y += r() * 1.4 - 0.4; pts.push([x, y]); } line(g, pts, INK, 2); } sceneryRubble(g, r, 18, 1, 96);
        } },
        portal: { ratio: 1.04, draw(g, r) {
            rock(g, r, [[-44, 0], [-36, -13], [36, -13], [44, 0]], '#7c8a92'); glow(g, 0, -56, 56, '110,230,230', 0.6); for (let i = 0; i < 13; i++) { const a = -2.75 - i * 0.29 + Math.PI, R = 43, x = Math.cos(a + Math.PI) * R, y = -56 + Math.sin(a + Math.PI) * R; g.save(); g.translate(x, y); g.rotate(a); rock(g, r, [[-6, -5.6], [5, -6.6], [7, 5], [-5, 6.4]], ['#8a98a0', '#9fabb0', '#74828a'][i % 3]); g.restore(); }
            const d = g.createRadialGradient(0, -56, 2, 0, -56, 38); d.addColorStop(0, '#ffffff'); d.addColorStop(0.24, '#a8fff4'); d.addColorStop(0.6, '#2aa0b4'); d.addColorStop(1, '#0c2c4a'); g.fillStyle = d; g.beginPath(); g.arc(0, -56, 36, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); g.save(); g.clip();
            for (let k = 0; k < 7; k++) { g.strokeStyle = k % 2 ? 'rgba(230,255,252,.75)' : 'rgba(16,60,96,.6)'; g.lineWidth = 1 + k % 3; g.beginPath(); for (let t = 0; t < 26; t++) { const a = t * 0.27 + k * 0.9, R = 2 + t * 1.5; (t ? g.lineTo : g.moveTo).call(g, Math.cos(a) * R, -56 + Math.sin(a) * R); } g.stroke(); } for (let i = 0; i < 26; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc((r() - 0.5) * 68, -56 + (r() - 0.5) * 68, 0.4 + r() * 0.8, 0, SCENERY_TAU); g.fill(); } g.restore(); sceneryRubble(g, r, 9, 1, 92);
        } },
        /* Tượng cáo chín đuôi */
        fox: { ratio: 1.14, draw(g, r) {
            rock(g, r, [[-40, 0], [-36, -11], [36, -11], [40, 0]], '#a89f92'); for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) { const a = -Math.PI + 0.24 + i / 8 * (Math.PI - 0.48), x = Math.cos(a), y = Math.sin(a), tx = x * 45, ty = -38 + y * 66; g.beginPath(); g.moveTo(-3, -16); g.quadraticCurveTo(x * 26 - y * 11, -30 + y * 30 + x * 9, tx, ty); g.quadraticCurveTo(x * 26 + y * 11, -30 + y * 30 - x * 9, 3, -16); g.closePath(); g.fillStyle = i % 2 ? '#e9dfd0' : '#dccfbc'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.save(); g.clip(); g.fillStyle = '#d06a48'; g.beginPath(); g.arc(tx, ty, 12, 0, SCENERY_TAU); g.fill(); g.restore(); line(g, [[0, -20], [x * 30, -34 + y * 40]], 'rgba(120,96,76,.5)', 0.9); }
            P(g, [[-17, -11], [-19, -30], [-12, -48], [12, -48], [19, -30], [17, -11]], '#efe6d8', 1.8); g.fillStyle = 'rgba(110,84,66,.28)'; path(g, [[4, -48], [12, -48], [19, -30], [17, -11], [6, -11]]); g.fill(); for (const s of [-1, 1]) P(g, [[s * 4, -11], [s * 5, -32], [s * 12, -32], [s * 13, -11]], '#f5eee2', 1.3);
            P(g, [[-14, -60], [-19, -80], [-7, -70], [7, -70], [19, -80], [14, -60], [8, -49], [0, -44], [-8, -49]], '#f5eee2', 1.8); for (const s of [-1, 1]) { P(g, [[s * 11, -66], [s * 16.4, -75.6], [s * 7.6, -69]], '#d98a72', 0.7); line(g, [[s * 3.6, -59], [s * 10, -62.4]], INK, 2); } P(g, [[-2, -51], [2, -51], [0, -48]], INK, 0.4); g.fillStyle = '#d8402e'; g.beginPath(); g.arc(0, -65.6, 1.7, 0, SCENERY_TAU); g.fill(); line(g, [[-11, -44], [0, -39], [11, -44]], '#c2382a', 2.6); g.fillStyle = '#e2b856'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(0, -37.4, 3, 0, SCENERY_TAU); g.fill(); g.stroke(); sceneryRubble(g, r, 5, 1, 84);
        } },
        brazier: { ratio: 1.36, draw(g, r) {
            rock(g, r, [[-38, 0], [-32, -11], [32, -11], [38, 0]], '#7a6a60'); rock(g, r, [[-13, -11], [-9, -34], [9, -34], [13, -11]], '#8d7a6c'); glow(g, 0, -78, 56, '255,140,50', 0.8);
            const flame = (w, h, c, o) => { g.fillStyle = c; g.beginPath(); g.moveTo(-w, -52); g.bezierCurveTo(-w * 1.3, -52 - h * 0.4, -w * 0.3 + o, -52 - h * 0.5, -w * 0.36 + o, -52 - h * 0.82); g.bezierCurveTo(w * 0.02, -52 - h * 0.66, w * 0.04 + o, -52 - h * 0.96, o * 1.4, -52 - h); g.bezierCurveTo(w * 0.5, -52 - h * 0.78, w * 0.34, -52 - h * 0.56, w * 0.66, -52 - h * 0.62); g.bezierCurveTo(w * 1.36, -52 - h * 0.34, w * 1.1, -52 - h * 0.12, w, -52); g.closePath(); g.fill(); }; flame(29, 80, '#c8300e', 3); flame(24, 66, '#ff7a1e', -2); flame(17, 48, '#ffc23e', 2); flame(9, 30, '#fff4c0', 0);
            P(g, [[-35, -56], [-29, -42], [-14, -33], [14, -33], [29, -42], [35, -56]], '#6d5a50', 2); g.fillStyle = 'rgba(255,170,80,.4)'; path(g, [[-33, -55], [33, -55], [30, -50], [-30, -50]]); g.fill(); g.fillStyle = '#c69440'; g.fillRect(-37, -59, 74, 4.4); g.strokeStyle = INK; g.lineWidth = 1.3; g.strokeRect(-37, -59, 74, 4.4); for (let i = 0; i < 7; i++) { g.strokeStyle = '#d8ac54'; g.lineWidth = 1.3; g.beginPath(); g.arc(-21 + i * 7, -43, 2.4, 0, SCENERY_TAU); g.stroke(); } sceneryRubble(g, r, 7, 1, 82);
        } },
        planet: { ratio: 0.98, draw(g, r) {
            sceneryRubble(g, r, 12, 0, 60); glow(g, 0, -56, 50, '170,150,255', 0.5); const ring = front => { g.save(); g.translate(0, -56); g.rotate(-0.3); g.beginPath(); g.rect(-60, front ? 0 : -40, 120, 40); g.clip(); for (const [a, w, c] of [[46, 9, INK], [46, 6.6, '#d6b87a'], [44.4, 1.6, '#fff0c4'], [48, 1.4, '#9a7a46']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, a, a * 0.24, 0, 0, SCENERY_TAU); g.stroke(); } g.restore(); }; ring(false);
            const d = g.createRadialGradient(-10, -68, 4, 0, -56, 32); d.addColorStop(0, '#eef0ff'); d.addColorStop(0.4, '#9a90e0'); d.addColorStop(1, '#32265e'); g.fillStyle = d; g.beginPath(); g.arc(0, -56, 28, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.save(); g.clip(); for (let i = 0; i < 7; i++) { g.strokeStyle = i % 2 ? 'rgba(255,240,255,.3)' : 'rgba(40,26,90,.35)'; g.lineWidth = 2 + r() * 4; g.beginPath(); g.ellipse(0, -80 + i * 8, 34, 6, -0.3, 0, Math.PI); g.stroke(); } g.restore(); ring(true);
            for (let i = 0; i < 7; i++) { const a = r() * SCENERY_TAU, x = Math.cos(a) * 42, y = -54 + Math.sin(a) * 38; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 0.8, y - 0.8); g.lineTo(x + 3, y); g.lineTo(x + 0.8, y + 0.8); g.lineTo(x, y + 3); g.lineTo(x - 0.8, y + 0.8); g.lineTo(x - 3, y); g.lineTo(x - 0.8, y - 0.8); g.fill(); }
        } },
        biglily: { ratio: 1.24, draw(g, r) {
            glow(g, 0, -82, 50, '255,60,70', 0.45); for (const [c, w] of [[INK, 6.6], ['#5c7a48', 4.4], ['#9ab870', 1.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -40, 0, -74); g.stroke(); }
            const pet = (a, l, w, c1, c2) => { const x = Math.cos(a), y = Math.sin(a), ex = x * l, ey = -78 + y * l * 0.62 + l * 0.16; g.beginPath(); g.moveTo(0, -76); g.bezierCurveTo(x * l * 0.4 - y * w, -82 + y * l * 0.86 - 6, x * l * 0.92 - y * w, -84 + y * l * 0.92, ex, ey); g.bezierCurveTo(x * l * 0.8 + y * w, -78 + y * l * 0.72, x * l * 0.36 + y * w, -76 + y * l * 0.6, 0, -76); g.closePath(); const d = g.createLinearGradient(0, -76, ex, ey); d.addColorStop(0, c1); d.addColorStop(1, c2); g.fillStyle = d; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke(); }; for (let i = 0; i < 13; i++) pet(-Math.PI - 0.3 + i / 12 * (Math.PI + 0.6), 45 + (i % 2) * 4, 6, '#7a0c18', i % 2 ? '#ff5a5a' : '#e02234'); for (let i = 0; i < 8; i++) pet(-Math.PI + 0.2 + i / 7 * (Math.PI - 0.4), 28, 5, '#a01422', '#ff8a7a');
            for (let i = 0; i < 15; i++) { const a = -Math.PI - 0.1 + i / 14 * (Math.PI + 0.2), x = Math.cos(a) * 49, y = -82 + Math.sin(a) * 40; g.strokeStyle = '#ffb0a0'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -78); g.quadraticCurveTo(x * 0.5, y - 14, x, y); g.stroke(); g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(x, y, 1.6, 0, SCENERY_TAU); g.fill(); } sceneryRubble(g, r, 8, 1, 46);
        } },
        /* Mảnh thế giới trôi: đảo đá treo, cột gãy, cây khô */
        shards: { ratio: 1.02, draw(g, r) {
            const isle = (x, y, w, h) => { rock(g, r, [[x - w, y], [x - w * 0.7, y + h * 0.36], [x - w * 0.34, y + h * 0.6], [x - w * 0.1, y + h], [x + w * 0.16, y + h * 0.7], [x + w * 0.5, y + h * 0.46], [x + w, y]], '#8a84ac', 'rgba(24,18,52,.46)', 1.7); g.fillStyle = '#7f7ab4'; g.beginPath(); g.ellipse(x, y, w, w * 0.24, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(214,206,255,.4)'; g.beginPath(); g.ellipse(x - w * 0.2, y - w * 0.05, w * 0.6, w * 0.12, 0, 0, SCENERY_TAU); g.fill(); };
            glow(g, 0, -50, 52, '150,130,255', 0.4); isle(-28, -76, 16, 26); isle(32, -84, 13, 22); isle(2, -42, 34, 42); post(g, -10, -42, 7, 27, '#c9c2dc'); post(g, 8, -42, 7, 17, '#b6aed0'); post(g, 22, -43, 6, 22, '#c9c2dc'); P(g, [[-16, -69], [13, -61], [12, -57], [-16, -65]], '#d9d3e8', 1.3); post(g, -28, -76, 5, 13, '#c9c2dc'); for (const [c, w] of [[INK, 3.4], ['#6d5a66', 2]]) { line(g, [[33, -84], [34, -95], [40, -100]], c, w); line(g, [[34, -94], [28, -99]], c, w * 0.7); }
            for (let i = 0; i < 12; i++) { const x = (r() - 0.5) * 92, y = -8 - r() * 84, s = 1.4 + r() * 3; P(g, [[x - s, y], [x, y - s * 1.2], [x + s, y - s * 0.2], [x + s * 0.2, y + s]], '#9a94bc', 0.9); } sceneryRubble(g, r, 10, 1, 78);
        } }
    });
})();
