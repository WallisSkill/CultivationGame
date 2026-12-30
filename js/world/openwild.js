/* ===========================================================
   VÙNG HOANG: mọi thứ mọc và sống giữa các nơi có tên.
   Đất chia mảnh OW.CHUNK, mỗi mảnh sinh cố định theo hạt giống khi người chơi tới gần rồi bỏ khi đi xa:
   cây đá theo quần xã, lãnh địa quái theo cảnh giới của nơi gần nhất, thú vương, kỳ ẩn, đồ nhặt.
   Kỳ ẩn đã thấy và đã mở ghi ở state.owFound; hang động và bí cảnh là một khoảng đất riêng, bước vào không cần tải.
=========================================================== */
const OW_KEEP = 3;
const OW_KING_MS = 600000;
const OW_SEE_R = 520;
const OW_SPRING_MS = 300000;
/* Mỗi giây ở đây là một giây bế quan tại chỗ; giữ nhỏ để không lấn việc tu luyện và nhiệm vụ */
const OW_GAIN = { read: 60, small: 120, mid: 200, big: 320 };

const OW_FAUNA = {
    meadow: [['Hôi Lang', 'beast'], ['Xích Hồ', 'beast'], ['Thảo Mãng', 'dragon']], forest: [['Lâm Lang', 'beast'], ['Đằng Yêu', 'golem'], ['Thanh Xà', 'dragon']], wither: [['Khô Lang', 'beast'], ['Hoang Thi', 'spirit'], ['Mã Tặc', 'human']],
    snow: [['Tuyết Lang', 'beast'], ['Băng Phách', 'spirit'], ['Hàn Tinh Quái', 'golem']], ash: [['Hỏa Tích', 'dragon'], ['Viêm Linh', 'spirit'], ['Tiêu Thạch Quái', 'golem']], sand: [['Sa Hạt', 'beast'], ['Sa Phỉ', 'human'], ['Lưu Sa Mãng', 'dragon']],
    swamp: [['Độc Thiềm', 'beast'], ['Trạch Mãng', 'dragon'], ['Vụ Quỷ', 'spirit']], blood: [['Huyết Bức', 'beast'], ['Huyết Ma', 'demon'], ['Oán Hồn', 'spirit']], sea: [['Hải Yêu', 'demon'], ['Ngư Nhân', 'human'], ['Giao Xà', 'dragon']], peach: [['Hoa Yêu', 'spirit'], ['Linh Hầu', 'beast']]
};

/* Kỳ ẩn: tên, trọng số, khoảng trống cần quanh nó */
const OW_SPOTS = {
    cave: { name: 'Hang động', w: 13, r: 210 }, grotto: { name: 'Bí cảnh', w: 7, r: 190 }, tomb: { name: 'Mộ cổ', w: 9, r: 170 }, ruins: { name: 'Di tích', w: 10, r: 260 }, array: { name: 'Cổ trận', w: 7, r: 210 },
    herb: { name: 'Linh dược', w: 12, r: 150 }, chest: { name: 'Bảo rương', w: 9, r: 130 }, hermit: { name: 'Ẩn sĩ', w: 8, r: 130 }, stele: { name: 'Bia cổ', w: 10, r: 110 }, vein: { name: 'Linh mạch hoang', w: 6, r: 170 },
    spring: { name: 'Linh tuyền', w: 7, r: 170 }, tower: { name: 'Vọng đài', w: 5, r: 150 }, shrine: { name: 'Thổ địa miếu', w: 5, r: 130 }
};
const OW_VEINS = [{ name: 'Tàn mạch', bonus: 0.1, rgb: '170,206,150' }, { name: 'Tiểu mạch', bonus: 0.18, rgb: '120,220,180' }, { name: 'Dã mạch', bonus: 0.28, rgb: '110,190,255' }];

const OW_STELES = [
    ['Bia Tị Thủy', 'Năm ấy nước dâng bảy ngày. Người gùi đá đắp bờ có một trăm lẻ hai, về làng còn mười chín. Bia này khắc đủ tên người ở lại. Ai qua đây, xin đọc to một cái tên bất kỳ.'],
    ['Bia Hai Kiếm', 'Hai huynh đệ học chung một sư phụ, tranh nhau một thanh kiếm. Người anh thắng, vứt kiếm xuống sông. Người em hỏi vì sao. Anh đáp: ta muốn biết đệ quý kiếm hay quý ta.'],
    ['Bia Không Chữ', 'Mặt bia nhẵn bóng, chỉ có vết tay người vuốt lâu đời. Dưới chân khắc một hàng nhỏ: "Chuyện của ta, trời biết là đủ."'],
    ['Bia Trồng Tùng', 'Ta trồng một cây tùng cho mỗi lần đột phá không thành. Nay thành rừng, ta mới hiểu mình đã đi được bao xa.'],
    ['Bia Lão Mã Phu', 'Ngựa của ta chở ba vị tiên nhân. Vị thứ nhất trả vàng, vị thứ hai trả đan, vị thứ ba xuống dắt ngựa qua chỗ lầy. Ta chỉ nhớ mặt vị thứ ba.'],
    ['Bia Trấn Yêu', 'Dưới đá này nhốt một con yêu chỉ biết khóc. Người khắc bia viết: nó không ăn ai cả, nhưng tiếng khóc của nó làm người ta bỏ ruộng. Xin đừng đào.'],
    ['Bia Đêm Mưa Sao', 'Đêm ấy sao rơi như vãi thóc. Sáng ra, cỏ quanh đây cao quá đầu người, trẻ con trong thôn đứa nào cũng nghe được tiếng của đá.'],
    ['Bia Người Đưa Thư', 'Bức thư cuối cùng không có địa chỉ. Ta đi hai mươi năm mới hiểu người gửi muốn ta đừng dừng lại.'],
    ['Bia Mười Hai Bậc', 'Bậc một học thở, bậc hai học đứng, bậc ba học thua. Từ bậc tư trở đi chữ đã mòn, chỉ còn một câu ở bậc cuối: quay lại bậc ba.'],
    ['Bia Trận Cũ', 'Phe thắng dựng bia này. Phe thua khắc thêm mặt sau. Hai mặt kể cùng một trận, cùng một ngày, chỉ khác nhau ai là người bắn trước.'],
    ['Bia Thầy Lang', 'Cỏ ba lá mọc cạnh cỏ độc là thuốc giải. Ta chết vì không tin điều ấy, nhờ con ta khắc lại cho người sau.'],
    ['Bia Vọng Phu', 'Nàng đứng đợi tới khi thành đá. Chàng về, ngồi cạnh tới khi thành rêu. Dân vùng này cưới nhau thường tới đây rót một chén rượu.'],
    ['Bia Kẻ Trộm Đan', 'Ta trộm một viên đan để cứu mẹ. Tông môn đuổi ta nghìn dặm, đuổi kịp thì trao thêm hai viên nữa, bảo: lần sau hãy hỏi.'],
    ['Bia Luyện Khí', 'Khí đi qua huyệt như nước qua khe. Kẻ vội lấy tay khơi, khe lở. Kẻ kiên nhẫn ngồi nghe, sông tự thành.'],
    ['Bia Thương Đội', 'Đoàn buôn bốn mươi lạc đà nghỉ đêm ở đây, sáng dậy đếm được bốn mươi mốt. Không ai nhận con thứ bốn mươi mốt. Từ đó buôn bán luôn có lời.'],
    ['Bia Hỏi Đường', 'Đường tới Phi Thăng Đài: đi hướng đông cho tới khi thôi muốn hỏi.']
];
const OW_HERMITS = [
    ['Tùng Hạc Cư Sĩ', 'Ngồi xuống đi, trà sắp sôi. Người trẻ các ngươi đi nhanh quá, đi qua ba chỗ hay mà không biết. Để ta chỉ cho.'],
    ['Độc Điếu Ông', 'Suỵt. Cá ở đây khôn lắm, nghe tiếng chân là biết người ta đang vội hay đang rảnh. Hôm nay nó bảo ngươi là người tử tế.'],
    ['Mộc Trượng Bà Bà', 'Già này hái thuốc sáu mươi năm, chưa thấy cây nào mọc uổng. Ngươi cũng vậy thôi, chỉ là chưa tới mùa.'],
    ['Vô Tửu Tiên Sinh', 'Ta cai rượu rồi, chỉ ngửi. Ngửi chung không? Mùi này ba trăm năm mới ngấm.'],
    ['Thạch Bàn Khách', 'Ván cờ này ta đánh với chính mình đã chín năm. Bên trắng sắp thắng, mà ta lại đang thương bên đen.'],
    ['Lạc Diệp Tăng', 'Chùa cháy, tượng cháy, kinh cháy. Còn cái chổi. Bần tăng nghĩ vậy là đủ để đi tu tiếp.'],
    ['Tàn Kiếm Khách', 'Kiếm của ta gãy năm ta hai mươi. Bốn mươi năm sau ta mới biết nửa thanh cũng chém được gió.'],
    ['Họa Sư Mù', 'Ta không thấy ngươi, nhưng nghe áo ngươi có bụi của nhiều vùng. Đứng yên một lát, ta vẽ bằng tai.'],
    ['Thiên Cơ Đồng Tử', 'Ta tính ra hôm nay có khách. Ta còn tính ra khách sẽ hỏi ta mấy tuổi. Xin đừng hỏi.'],
    ['Bạch Lộc Tiên Cô', 'Con hươu dẫn ngươi tới đây chứ không phải đôi chân ngươi. Nó hiếm khi nhìn lầm người.'],
    ['Quét Lá Lão Nhân', 'Quét hết lá hôm nay, mai lại đầy. Ngươi tu luyện cũng thế. Vậy mà vẫn phải quét.'],
    ['Khô Thiền Hòa Thượng', 'Bần tăng ngồi đây chờ một câu hỏi. Ngươi không hỏi cũng được, đứng cạnh một lát cho đỡ quạnh.']
];

const OpenWild = {
    chunks: new Map(), grid: new Map(), dead: new Map(), pickups: new Map(), sunk: 0,

    /* Có cửa động mới dựng hoặc vừa dời: sinh lại các mảnh để cây đá né ra */
    refresh() { this.reset(); if (typeof OpenGround !== 'undefined') OpenGround.job = null; },
    reset() { this.chunks.clear(); this.grid.clear(); this.frame = null; },

    found() { state.owFound = state.owFound || {}; const w = owView || currentLocation().world; return (state.owFound[w] = state.owFound[w] || {}); },
    status(id) { return this.found()[id] || 0; },

    /* Quần xã tại một điểm: chỗ giáp ranh trộn dần hai bên */
    biomeAt(L, x, y, k = 0.5) {
        const r = L.region(x, y), t = (r.db - r.da) / 2;
        return L.places[t < 340 && k < 0.5 - t / 680 ? r.b : r.a].biome;
    },
    beltAt(L, r) {
        if (!L.beltType) { L.beltType = new Map(); L.belts.forEach(b => L.beltType.set(b.key, b.type)); L.rivers.forEach(b => L.beltType.set(b.key, 'river')); }
        return (r.db - r.da) / 2 < 760 ? L.beltType.get(r.a < r.b ? r.a * 256 + r.b : r.b * 256 + r.a) : null;
    },

    chunk(cx, cy) {
        const key = cx * 4096 + cy;
        let C = this.chunks.get(key);
        if (!C) { C = this.make(cx, cy); this.chunks.set(key, C); }
        return C;
    },

    /* Kỳ ẩn của một mảnh, tính được mà không cần dựng cả mảnh (bản đồ, thổ địa, ẩn sĩ dùng) */
    spotOf(L, cx, cy) {
        L.spots = L.spots || new Map();
        const key = cx * 4096 + cy; if (L.spots.has(key)) return L.spots.get(key);
        const S = OW.CHUNK, s = L.seed; let out = null;
        if (owHash(cx, cy, s + 40) < L.R.spotRate) {
            const list = L.R.spots ? Object.entries(L.R.spots) : Object.entries(OW_SPOTS).filter(([, o]) => o.w).map(([k, o]) => [k, o.w]), total = list.reduce((n, o) => n + o[1], 0); let q = owHash(cx, cy, s + 41) * total, kind = list[0][0];
            for (const [k, w] of list) { q -= w; if (q <= 0) { kind = k; break; } }
            for (let i = 0; i < 9 && !out; i++) {
                const x = (cx + 0.2 + owHash(cx * 13 + i, cy, s + 42) * 0.6) * S, y = (cy + 0.2 + owHash(cx, cy * 13 + i, s + 43) * 0.6) * S;
                if (this.clear(L, x, y, OW_SPOTS[kind].r, 60)) out = { id: `${cx}.${cy}`, kind, x: Math.round(x), y: Math.round(y), k: owHash(cx, cy, s + 44), base: L.places[L.region(x, y).a].id };
            }
        }
        L.spots.set(key, out); return out;
    },

    /* Chỗ trống so với hình thế của cõi */
    clear(L, x, y, r, road = 34) {
        if (L.rim(x, y) < r + 120 || raoGan(L, x, y, r + 90)) return false;
        for (const p of L.places) if (L.rectDist(p, x, y) < r + 80) return false;
        const w = L.near('river', x, y); if (w && w.d < w.L.w / 2 + r + 22) return false;
        const t = L.near('trail', x, y); if (t && t.d < 46 + r * 0.8 + road) return false;
        if (L.lakes.some(l => Math.hypot((x - l.x) / (l.rx + r + 30), (y - l.y) / (l.ry + r + 30)) < 1)) return false;
        const S = OW.CHUNK;
        for (let i = Math.floor((x - r - 80) / S); i <= Math.floor((x + r + 80) / S); i++) for (let j = Math.floor((y - r - 80) / S); j <= Math.floor((y + r + 80) / S); j++) if (L.blocks.get(i * 4096 + j)?.some(b => Math.hypot(b[0] - x, b[1] - y) < r + b[2] + 14)) return false;
        return true;
    },

    make(cx, cy) {
        const L = OpenWorld.land(), P = OpenWorld.here(), S = OW.CHUNK, X0 = cx * S, Y0 = cy * S, rand = sceneryRand(L.seed + cx * 7919 + cy * 104729), C = { cx, cy, items: [], flats: [], lairs: [], loot: [], cells: [], spot: null };
        const block = (x, y, r) => { for (let i = Math.floor((x - r) / 128); i <= Math.floor((x + r) / 128); i++) for (let j = Math.floor((y - r) / 128); j <= Math.floor((y + r) / 128); j++) { const k = i * 8192 + j; let c = this.grid.get(k); if (!c) this.grid.set(k, c = []); c.push([x, y, r, C]); C.cells.push(k); } };
        (L.blocks.get(cx * 4096 + cy) || []).forEach(b => block(b[0], b[1], b[2]));
        if (L.places.some(p => p.x0 <= X0 && p.y0 <= Y0 && p.x1 >= X0 + S && p.y1 >= Y0 + S) || L.rim(X0 + S / 2, Y0 + S / 2) < -900) return C;
        const put = (kind, x, y, r, w, o = {}) => {
            const B = o.B || this.biomeAt(L, x, y, 1); if (B.snowy) kind = { pine: 'snowpine', plum: 'icetree', willow: 'snowpine', fern: 'shrub' }[kind] || kind;
            C.items.push({ x: x - P.x0, y: y - P.y0, r, k: rand(), kind, w, v: o.v ?? Math.floor(rand() * 6), flip: rand() < 0.5, f: o.f ?? sceneryFilter(kind, B), foot: o.foot || 0, layout: true, part: o.part, hover: o.hover || 0 });
            if (r) block(x, y, r); (o.blocks || []).forEach(b => block(x + b[0], y + b[1], b[2]));
        };
        L.rao.forEach(q => q.thap.forEach(t => { if (Math.floor(t.x / S) === cx && Math.floor(t.y / S) === cy) put(t.kind, t.x, t.y - 30, 0, t.w, { f: '', foot: 30, v: 0, blocks: [[-t.w * 0.3, 0, t.w * 0.19], [0, 0, t.w * 0.19], [t.w * 0.3, 0, t.w * 0.19]] }); }));
        const spot = C.spot = this.spotOf(L, cx, cy);
        if (spot) this.build(spot, put, C, rand);
        const apart = (x, y, r) => (!spot || Math.hypot(spot.x - x, spot.y - y) > r + OW_SPOTS[spot.kind].r) && C.lairs.every(z => Math.hypot(z.x - x, z.y - y) > r + z.r);
        const inside = () => [X0 + rand() * S, Y0 + rand() * S];
        /* Lãnh địa quái, thỉnh thoảng có thú vương đi một vùng rộng */
        const mid = L.region(X0 + S / 2, Y0 + S / 2), king = rand() < L.R.kingRate, wildLairs = NO_MONSTER_WORLDS.includes(L.id) ? 0 : L.R.lairs;
        for (let n = 0; n < wildLairs; n++) for (let t = 0; t < 6; t++) {
            const [x, y] = inside(), r = 95 + rand() * 45; if (!this.clear(L, x, y, r, 20) || !apart(x, y, r + 210)) continue;
            const isKing = king && !C.lairs.length;
            C.lairs.push({ id: `ow${cx}.${cy}.${n}`, x, y, r: isKing ? 240 : r, size: 1, wild: true, camp: false, base: L.places[L.region(x, y).a].id, king: isKing, elite: rand() < 0.14, solo: rand(), far: L.region(x, y).da }); break;
        }
        void mid;
        const free = (x, y, r, road = 24) => {
            if (x < X0 + r * 0.4 || y < Y0 + r * 0.4 || x > X0 + S - r * 0.4 || y > Y0 + S - r * 0.4 || !apart(x, y, r + 30) || !this.clear(L, x, y, r, road)) return false;
            return C.items.every(d => !d.r || Math.hypot(d.x + P.x0 - x, d.y + P.y0 - y) > r + d.r + 10) && !C.flats.some(f => f.rx && Math.hypot((x - f.x) / (f.rx + r + 20), (y - f.y) / (f.ry + r + 16)) < 1);
        };
        /* Núi cao đứng dọc dãy núi, thưa hơn ở nơi khác */
        for (let i = 0; i < 15; i++) {
            const [x, y] = inside(), r = L.region(x, y), belt = this.beltAt(L, r) === 'ridge';
            if (rand() > (belt ? 0.8 : L.R.peakRate) || !free(x, y, 130, 90)) continue;
            const B = this.biomeAt(L, x, y, rand()), w = belt ? 430 + rand() * 260 : 330 + rand() * 130, q = Math.round(w / 40) * 40;
            put(L.R.peak?.(B, rand) || `peak_${sceneryPeakOf(B)}`, x, y, q * 0.17, q, { B, f: '', foot: q * 0.05, v: Math.floor(rand() * 3), blocks: [[-q * 0.24, 4, q * 0.13], [q * 0.24, 4, q * 0.13]] });
        }
        /* Đầm và ao */
        for (let i = 0; i < 5; i++) {
            const [x, y] = inside(), marsh = this.beltAt(L, L.region(x, y)) === 'marsh', rx = 120 + rand() * (marsh ? 150 : 90), ry = rx * (0.5 + rand() * 0.1);
            if (rand() > (marsh ? 0.85 : 0.07) || !free(x, y, rx + 20, 30)) continue;
            C.flats.push({ t: 'pond', x, y, rx, ry, s: rand() * 9 }); for (const b of [[0, 0, ry], [-rx + ry, 0, ry * 0.92], [rx - ry, 0, ry * 0.92]]) block(x + b[0], y + b[1], b[2] + 8);
        }
        /* Cây: mật độ theo rừng thưa rừng dày, dải rừng ranh giới thì rậm */
        const tries = 96;
        for (let i = 0; i < tries; i++) {
            const [x, y] = inside(), reg = L.region(x, y), belt = this.beltAt(L, reg), D = owNoise(x / 2300, y / 2300, L.seed + 20) * 0.8 + owNoise(x / 700, y / 700, L.seed + 21) * 0.5, want = belt === 'forest' ? 0.92 : belt === 'ridge' ? 0.36 : Math.max(0.05, D * 1.15 - 0.36);
            if (rand() > want * L.R.trees) continue;
            const B = this.biomeAt(L, x, y, rand()), K = sceneryKinds(B), trees = belt === 'forest' && !B.bare && !B.snowy ? [...K.trees, 'pine', 'willow'] : K.trees, rock = rand() < 0.14;
            /* Cây đứng ngay trước mặt kỳ ẩn thì che mất nó */
            if (spot && y > spot.y && y < spot.y + 330 && Math.abs(x - spot.x) < 190) continue;
            const kind = rock ? K.rocks[Math.floor(rand() * K.rocks.length)] : trees[Math.floor(rand() * trees.length)], w = rock ? 76 + rand() * 80 : 150 + rand() * 90, r = rock ? w * 0.26 : 22;
            if (!free(x, y, r + 6)) continue;
            put(kind, x, y, r, Math.round(w / 12) * 12, { B });
        }
        for (let i = 0; i < 9; i++) {
            const [x, y] = inside(), B = this.biomeAt(L, x, y, rand()), K = sceneryKinds(B), w = Math.round((58 + rand() * 90) / 10) * 10; if (!free(x, y, w * 0.27)) continue;
            put(K.rocks[Math.floor(rand() * K.rocks.length)], x, y, w * 0.26, w, { B });
        }
        for (let i = 0; i < 26; i++) { const [x, y] = inside(); C.flats.push({ t: rand() < 0.6 ? 'bush' : 'rock', x, y, w: 20 + rand() * 32, s: rand() * 9 }); }
        /* Vật riêng của cõi: [loại, số lần thử, bề ngang nhỏ, lớn, bán kính, tùy chọn] */
        L.R.extra.forEach(([kind, n, w0, w1, r, o = {}]) => { for (let i = 0; i < n; i++) { const [x, y] = inside(), w = Math.round((w0 + rand() * (w1 - w0)) / 10) * 10; if (rand() < (o.p ?? 1) && (!o.hover || apart(x, y - o.hover - w * 0.4, w * 0.5)) && free(x, y, Math.max(r, w * 0.24)) && (!o.belt || this.beltAt(L, L.region(x, y)) === o.belt)) put(kind, x, y, r, w, { B: this.biomeAt(L, x, y, 1), f: '', foot: w * 0.05, ...o }); } });
        /* Đèn hoặc trụ dọc đường mòn */
        if (L.R.road?.lamp) L.trails.forEach((T, ti) => { for (let i = 9; i < T.pts.length - 9; i += L.R.road.every) { const p = T.pts[i]; if (p[0] < X0 - 90 || p[1] < Y0 - 90 || p[0] > X0 + S + 90 || p[1] > Y0 + S + 90) continue; const nm = T.nm || (T.nm = sceneryNormals(T.pts)), s = (i / L.R.road.every | 0) % 2 ? 1 : -1, x = p[0] + nm[i][0] * s * (T.w / 2 + 30), y = p[1] + nm[i][1] * s * (T.w / 2 + 30); if (x < X0 || y < Y0 || x >= X0 + S || y >= Y0 + S || L.near('river', x, y)?.d < 170 || L.places.some(q => L.rectDist(q, x, y) < 60) || C.items.some(d => Math.hypot(d.x + P.x0 - x, d.y + P.y0 - y) < 90)) continue; put(L.R.road.lamp, x, y, 9, L.R.road.w || 60, { B: this.biomeAt(L, x, y, 1), f: '', foot: 5, v: ti }); } });
        for (let i = 0; i < 2; i++) { const [x, y] = inside(); if (free(x, y, 26, 0)) C.loot.push({ id: `w${cx}.${cy}.${i}`, kind: ['herb', 'ore', 'herb', 'gold', 'ore', 'gem', 'lore'][Math.floor(rand() * 7)], x: x - P.x0, y: y - P.y0, hidden: rand() < 0.3, wild: true }); }
        /* Cửa động của người chơi: cây đá chỗ đó dọn đi (lọc sau cùng để hạt giống của mảnh không lệch) */
        phuNearDoors().forEach(d => {
            const X = d.x + P.x0, Y = d.y + P.y0; if (X < X0 - 400 || Y < Y0 - 400 || X > X0 + S + 400 || Y > Y0 + S + 400) return;
            const off = (x, y, r) => Math.hypot(x - X, (y - Y) * 1.3) < 150 + r || (y > Y && y - Y < 330 && Math.abs(x - X) < 130 + r * 2);
            const gone = C.items.filter(i => i.part === undefined && !['stele', 'portal', 'cave', 'tower'].includes(i.kind) && !i.kind.startsWith('peak_') && off(i.x + P.x0, i.y + P.y0, i.r)); if (!gone.length) return;
            C.items = C.items.filter(i => !gone.includes(i)); const bad = b => b[3] === C && gone.some(i => Math.abs(i.x + P.x0 - b[0]) < 1 && Math.abs(i.y + P.y0 - b[1]) < 1);
            new Set(C.cells).forEach(k => { const c = this.grid.get(k); if (c?.some(bad)) this.grid.set(k, c.filter(b => !bad(b))); });
        });
        C.items.sort((a, b) => a.y - b.y);
        return C;
    },

    /* Dựng hình cho kỳ ẩn: vật đứng vào put, nền vào C.flats */
    build(s, put, C, rand) {
        const { x, y, kind } = s, B = this.biomeAt(OpenWorld.land(), x, y, 1), both = f => [-1, 1].forEach(f), K = sceneryKinds(B);
        const flat = (t, rx, ry, dy = 0) => C.flats.push({ t, x, y: y + dy, rx, ry, s: rand() * 9, box: t === 'ruin' ? [x - rx - 60, y - ry - 60, x + rx + 60, y + ry + 60] : undefined });
        if (kind === 'cave') { put(`peak_${sceneryPeakOf(B)}`, x, y - 66, 88, 440, { B, f: '', foot: 30, v: 1, blocks: [[-120, 0, 66], [120, 0, 66], [-70, 34, 40], [70, 34, 40]] }); put('cave', x, y - 18, 0, 170, { B, foot: 26, v: 0 }); flat('clear', 170, 74, 70); s.act = [x, y + 40]; }
        else if (kind === 'grotto') { flat('clear', 210, 110, 20); put('portal', x, y, 44, 210, { B, f: '', foot: 22 }); both(q => put('lantern', x + q * 150, y + 40, 12, 46, { B })); s.act = [x, y + 66]; }
        else if (kind === 'tomb') { flat('clear', 190, 100, 20); put('stele', x, y - 20, 34, 110, { B, foot: 12, v: 1 }); for (const [a, b] of [[-120, 20], [120, 10], [-70, 90], [80, 96]]) put('grave', x + a, y + b, 20, 74, { B, foot: 8 }); put('deadtree', x - 190, y - 40, 20, 180, { B }); s.act = [x, y + 40]; }
        else if (kind === 'ruins') { flat('ruin', 250, 140, 10); for (let i = 0; i < 8; i++) { const a = i / 8 * SCENERY_TAU + 0.4; put('pillar', x + Math.cos(a) * 290, y + 10 + Math.sin(a) * 172, 17, 70 + (i % 3) * 12, { B, v: i % 3 }); } s.parts = [[-150, 0], [120, -50], [60, 90]].map(p => [x + p[0], y + p[1]]); }
        else if (kind === 'array') { flat('ruin', 170, 100, 10); s.parts = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i / 5 * SCENERY_TAU; return [x + Math.cos(a) * 205, y + 10 + Math.sin(a) * 128]; }); s.parts.forEach((p, i) => put('stele', p[0], p[1] - 14, 16, 62, { B, foot: 6, v: i % 3, part: i })); s.act = [x, y + 10]; }
        else if (kind === 'herb') { flat('clear', 130, 64); if (this.status(s.id) < 2) put('owherb', x, y, 0, 84, { B, f: '', foot: 6 }); both(q => put(K.rocks[0], x + q * 118, y - 34, 26, 100, { B })); s.act = [x, y + 20]; s.guard = 1; }
        else if (kind === 'chest') { flat('clear', 130, 70); put(this.status(s.id) < 2 ? 'owchest' : 'owchest2', x, y, 20, 78, { B, f: '', foot: 8 }); put('banner', x - 92, y - 16, 10, 76, { B, foot: 6 }); s.act = [x, y + 34]; s.guard = 2; }
        else if (kind === 'hermit') { flat('clear', 170, 86, 10); put('house', x - 30, y - 78, 62, 200, { B, foot: 26, v: 0 }); put('pot', x + 104, y - 22, 12, 40, { B }); put('table', x - 96, y + 34, 18, 66, { B }); s.act = [x + 30, y + 26]; }
        else if (kind === 'stele') { flat('clear', 100, 52, 16); put('stele', x, y, 28, 104, { B, foot: 12, v: Math.floor(rand() * 3) }); s.act = [x, y + 46]; }
        else if (kind === 'vein') { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + i / 6 * 0.96); put('crystal', x + Math.cos(a) * 120, y + Math.sin(a) * 74, 16, 50 + (i % 3) * 16, { B, foot: 6 }); } s.act = [x, y]; }
        else if (kind === 'spring') { C.flats.push({ t: 'pond', x, y: y - 20, rx: 92, ry: 50, s: rand() * 9 }); put(K.rocks[0], x, y - 82, 34, 150, { B }); both(q => put('lotusbig', x + q * 128, y - 22, 14, 62, { B, f: '', foot: 6 })); [[-46, -20], [0, -20], [46, -20]].forEach(b => put('block', x + b[0], y + b[1], 34, 1, { B })); s.act = [x, y + 52]; }
        else if (kind === 'tower') { flat('clear', 130, 66, 20); put('tower', x, y, 46, 170, { B, foot: 16 }); s.act = [x, y + 60]; }
        else if (OW_SPOTS[kind].art) OW_SPOTS[kind].art({ s, x, y, B, K, put, flat, both, rand, C, L: OpenWorld.land() });
        else if (kind === 'shrine') { flat('clear', 120, 62, 24); put('owshrine', x, y, 40, 130, { B, foot: 14 }); both(q => put('lantern', x + q * 86, y + 26, 10, 40, { B })); s.act = [x, y + 54]; }
    },

    hit(X, Y, pad = 0) {
        const S = OW.CHUNK, q = 110 + pad;
        for (let i = Math.floor((X - q) / S); i <= Math.floor((X + q) / S); i++) for (let j = Math.floor((Y - q) / S); j <= Math.floor((Y + q) / S); j++) this.chunk(i, j);
        for (let i = Math.floor((X - pad) / 128); i <= Math.floor((X + pad) / 128); i++) for (let j = Math.floor((Y - pad) / 128); j <= Math.floor((Y + pad) / 128); j++) {
            const c = this.grid.get(i * 8192 + j);
            if (c) for (const b of c) if ((b[0] - X) ** 2 + (b[1] - Y) ** 2 < (b[2] + pad) ** 2) return true;
        }
        return false;
    },

    shift(dx, dy) { this.chunks.forEach(C => { C.items.forEach(d => { d.x += dx; d.y += dy; }); C.loot.forEach(d => { d.x += dx; d.y += dy; }); }); },

    drop(key, C) {
        this.chunks.delete(key);
        new Set(C.cells).forEach(k => { const c = this.grid.get(k)?.filter(b => b[3] !== C); if (c?.length) this.grid.set(k, c); else this.grid.delete(k); });
    },

    /* Các mảnh trong khung hình (tọa độ khung), nới thêm pad */
    visible(F, pad, fn) {
        const P = OpenWorld.here(), S = OW.CHUNK, c = F.cam;
        for (let i = Math.floor((c.x + P.x0 - pad) / S); i <= Math.floor((c.x + P.x0 + F.viewWorldW + pad) / S); i++) for (let j = Math.floor((c.y + P.y0 - pad) / S); j <= Math.floor((c.y + P.y0 + F.viewWorldH + pad * 1.6) / S); j++) fn(this.chunk(i, j));
    },

    /* ---------- quái ---------- */
    step(F, now, dt) {
        const n = F.stepCount;
        if (OpenWorld.pocket) { if (n % 6 === 0) this.checkSpots(F); return; }
        this.lead(F, dt);
        if (n % 20 === 0) this.sync(F);
        if (n % 6 === 3) { this.checkSpots(F); this.checkLoot(F); }
        void now;
    },

    sync(F) {
        const P = OpenWorld.here(), S = OW.CHUNK, cx = Math.floor((sceneState.x + P.x0) / S), cy = Math.floor((sceneState.y + P.y0) / S), zones = zoneState.zones;
        if (!zones || zoneState.locId !== state.location) return;
        const have = new Set(), keep = [];
        zones.forEach(z => {
            if (!z.wild) { keep.push(z); return; }
            const near = z.pocket || (Math.abs(z.cx - cx) <= 2 && Math.abs(z.cy - cy) <= 2) || zoneState.monsters.some(m => m.zone === z.id && m.engaged);
            if (near && !z.pocket) { keep.push(z); have.add(z.id); return; }
            zoneState.monsters = zoneState.monsters.filter(m => { if (m.zone !== z.id) return true; zoneDiscard(m); if (m.ent) F.sleep(m); return false; });
            zoneState.respawns = zoneState.respawns.filter(r => r.zone !== z.id);
        });
        zoneState.zones = keep;
        const now = performance.now();
        for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) {
            const C = this.chunk(i, j), add = (z, spec) => {
                if (have.has(z.id)) return;
                const zone = { ...z, x: z.x - P.x0, y: z.y - P.y0, cx: i, cy: j, ...spec }; zoneState.zones.push(zone);
                if ((this.dead.get(z.id) || 0) > now) zoneState.respawns.push({ zone: z.id, at: this.dead.get(z.id), name: null, wild: true }); else for (let k = 0; k < zone.size; k++) this.spawn(zone);
            };
            C.lairs.forEach(z => add(z));
            /* Kẻ canh linh dược, bảo rương */
            const s = C.spot; if (s?.guard && !NO_MONSTER_WORLDS.includes(currentLocation().world) && this.status(s.id) < 2) add({ id: `ow${s.id}.g`, x: s.x, y: s.y + 40, r: 120, size: s.guard, wild: true, guard: s.id, base: s.base, elite: s.kind === 'herb', solo: s.k, far: 900 });
        }
        this.chunks.forEach((C, key) => { if (Math.abs(C.cx - cx) > OW_KEEP || Math.abs(C.cy - cy) > OW_KEEP) this.drop(key, C); });
    },

    /* Cảnh giới: theo nơi gần nhất, càng xa nơi có người càng mạnh thêm vài tiểu kỳ */
    spec(z) {
        const loc = wildBase(z.base) || currentLocation(), wanted = z.base === state.location ? zoneWanted(loc) : null, order = z.base === state.location ? zoneOrder(loc, wanted) : null;
        if (order && !z.king && z.solo < 0.35) return { name: order.name, kind: (loc.enemies || []).find(e => e.name === order.name)?.kind, realmIndex: order.realm, realmStage: order.stage, tier: rollEnemyTier(), order: true };
        const R = owRealm(loc.world), fauna = R.fauna[Object.keys(SCENERY_BIOMES).find(k => SCENERY_BIOMES[k] === sceneryBiome(z.base))] || R.fauna[R.fallback] || [], own = loc.enemies || [], roll = rollLocationRealm(loc), top = enemyRealmRange(loc)[1];
        const local = own.length && (z.solo < 0.45 || !fauna.length), pick = wanted && !z.king && z.solo < 0.5 ? { name: wanted.name, kind: own.find(e => e.name === wanted.name)?.kind } : local ? own[Math.floor(z.solo * 997) % own.length] : { name: fauna[Math.floor(z.solo * 991) % fauna.length][0], kind: fauna[Math.floor(z.solo * 991) % fauna.length][1] };
        const steps = Math.min(loc.world === 'pham' && !tienKnown() ? TIEN_NAME_FROM * 4 - 1 : Infinity, (top + 1) * 4 + 3, roll.realmIndex * 4 + roll.realmStage + Math.floor((z.far || 0) / 1300) + (z.king ? 3 : 0) + (z.deep || 0));
        return { name: z.king ? `${owRealm(loc.world).king || 'Thú Vương'} ${pick.name}` : pick.name, kind: pick.kind, realmIndex: Math.floor(steps / 4), realmStage: steps % 4, tier: z.king || z.boss ? 'Thống lĩnh' : z.elite ? 'Tinh anh' : rollEnemyTier(), order: false };
    },
    spawn(zone) {
        const p = zoneSpawnPoint(zone);
        const m = { id: zoneState.nextId++, zone: zone.id, ...this.spec(zone), wild: true, king: zone.king, x: p.x, y: p.y, tx: p.x, ty: p.y, wait: Math.random() * 2, facing: Math.random() < 0.5 ? -1 : 1, moving: false, phase: Math.random() * 6, born: performance.now() };
        zoneState.monsters.push(m);
        return m;
    },
    /* Hạ quái hoang: nhớ giờ hồi để đi vòng lại không có ngay */
    onKill(F, m) {
        const delay = m.king ? OW_KING_MS : zoneRespawnDelay() * 1000, at = performance.now() + delay;
        this.dead.set(m.zone, at);
        const r = zoneState.respawns.find(x => x.zone === m.zone); if (r) { r.at = at; r.wild = true; }
        const z = zoneState.zones.find(x => x.id === m.zone); if (z?.guard || z?.pocket) zoneState.respawns = zoneState.respawns.filter(x => x.zone !== m.zone);
        if (!m.king) return;
        const text = fieldGrantLoot({ kind: 'chest' }, wildBase(z?.base) || currentLocation()); this.gain('mid', `hạ ${m.name}`);
        F.ctx.fx.number?.(m.x, m.y - 60, text, 'heal'); F.say(`Hạ được ${m.name}`);
        if (luckHit(0.5)) grantLinhBaoDrop({ source: m.name });
    },
    gain(size, why) { const got = gainCultivationSeconds(OW_GAIN[size]); log(`✨ ${why.charAt(0).toUpperCase()}${why.slice(1)}: tu vi +${formatNumber(got)}.`); return got; },

    /* ---------- đồ nhặt rải trong vùng hoang ---------- */
    lootBook() { return fieldLootRecord(`ow:${currentLocation().world}`); },
    checkLoot(F) {
        const p = F.player, book = this.lootBook().taken; if (p.state === 'dead' || !OpenWorld.wild()) return;
        this.visible(F, 60, C => C.loot.forEach(it => {
            if (book.includes(it.id)) return;
            const d = Math.hypot(it.x - p.x, it.y - p.y); if (!it.hidden || d < FIELD_LOOT_SEE_R) it.seen = true;
            if (d < FIELD_LOOT_PICK_R && !p.flying) { book.push(it.id); const text = fieldGrantLoot(it, currentLocation()); if (text) F.ctx.fx.number?.(it.x, it.y - 30, text, 'heal'); F.queueRender(); }
        }));
    },

    /* ---------- kỳ ẩn: thấy, chạm, mở ---------- */
    at(p) { const P = OpenWorld.here(); return { x: p[0] - P.x0, y: p[1] - P.y0 }; },
    checkSpots(F) {
        const p = F.player;
        if (OpenWorld.pocket || p.state === 'dead') return;
        this.visible(F, 0, C => {
            const s = C.spot; if (!s || this.status(s.id)) return;
            const q = this.at([s.x, s.y]); if (Math.hypot(q.x - p.x, q.y - p.y) < OW_SEE_R) this.discover(s, true);
        });
    },
    discover(s, tell) {
        if (this.status(s.id)) return false;
        this.found()[s.id] = 1;
        if (tell) { showToast(`Phát hiện ${this.title(s)}`, 'good'); log(`🔎 Phát hiện ${this.title(s)} ở ${OpenWorld.areaName(...Object.values(this.at([s.x, s.y])))}. Đã ghi lên bản đồ.`); }
        if (typeof OpenMap !== 'undefined') OpenMap.dirty = true;
        return true;
    },
    done(s) { this.found()[s.id] = 2; if (typeof OpenMap !== 'undefined') OpenMap.dirty = true; if (typeof saveProgress === 'function') saveProgress(true); ActionField.queueRender?.(); },
    title(s) {
        const T = this.teller(s); if (T) return T[0]; const N = owRealm().names;
        if (s.kind === 'cave' || s.kind === 'grotto' || s.kind === 'tomb' || s.kind === 'tower') { const h = N.head[Math.floor(s.k * 997) % N.head.length]; return `${h} ${{ cave: 'Động', grotto: 'Bí Cảnh', tomb: 'Cổ Mộ', tower: 'Vọng Đài' }[s.kind]}`; }
        return OW_SPOTS[s.kind].name;
    },

    /* Người kể hoặc bài bia của chỗ này: mỗi cõi một bộ */
    teller(s) { const l = s.kind === 'stele' ? owRealm().steles : s.kind === 'hermit' ? owRealm().hermits : OW_SPOTS[s.kind].tale; return l ? l[Math.floor(s.k * l.length)] : null; },

    candidates(F, out) {
        if (!OpenWorld.active()) return;
        const K = OpenWorld.pocket;
        if (K) {
            out.push({ x: K.exit.x, y: K.exit.y, label: `Rời ${K.name}`, run: () => this.leave(F) });
            if (K.chest && !K.opened) out.push({ x: K.chest.x, y: K.chest.y, label: 'Mở bảo rương', run: () => this.openPocketChest(F) });
            return;
        }
        this.visible(F, 0, C => {
            const s = C.spot; if (!s) return;
            const st = this.status(s.id), add = (p, label, run) => { const q = this.at(p); out.push({ x: q.x, y: q.y, label, run, secret: s }); };
            if (s.kind === 'ruins') { const bits = this.bits(s); s.parts.forEach((p, i) => { if (st < 2 && !(bits & (1 << i))) add(p, 'Lục tìm trong gạch vụn', () => this.searchRuin(F, s, i)); }); return; }
            if (s.kind === 'array') { if (st >= 2) return; if (!s.order) add(s.act, 'Khởi động cổ trận', () => this.startArray(F, s)); else s.parts.forEach((p, i) => add([p[0], p[1] + 26], 'Truyền linh lực vào trận nhãn', () => this.touchArray(F, s, i))); return; }
            if (st >= 2 && (['herb', 'chest', 'tomb'].includes(s.kind) || OW_SPOTS[s.kind].guide)) return;
            if (s.trip) return;
            add(s.act, this.verb(s, st), () => this.use(F, s));
        });
    },
    verb(s, st) {
        const D = OW_SPOTS[s.kind]; if (D.verb) return typeof D.verb === 'function' ? D.verb(s, st) : `${D.verb}${D.named ? ` ${this.title(s)}` : ''}`;
        return { cave: `Vào ${this.title(s)}${st >= 2 ? ' (đã lấy rương)' : ''}`, grotto: `Bước vào ${this.title(s)}${st >= 2 ? ' (đã lấy rương)' : ''}`, tomb: `Xem ${this.title(s)}`, herb: 'Hái linh dược', chest: 'Mở bảo rương', hermit: `Bái kiến ${this.title(s)}`, stele: `Đọc ${this.title(s)}`, vein: linhMachWild() && state.veinWild?.id === s.id ? 'Đứng dậy' : `${this.vein(s).name} · tu vi +${Math.round(this.vein(s).bonus * 100)}%`, spring: 'Uống nước linh tuyền', tower: `Leo lên ${this.title(s)}`, shrine: 'Thắp hương Thổ địa' }[s.kind];
    },
    vein(s) { return OW_VEINS[Math.min(OW_VEINS.length - 1, Math.floor(s.k * OW_VEINS.length))]; },
    bits(s) { return (s.done || 0); },
    guards(s) { return zoneState.monsters.filter(m => m.zone === `ow${s.id}.g`).length; },

    use(F, s) {
        this.discover(s, false);
        const st = this.status(s.id), loc = wildBase(s.base) || currentLocation();
        if (s.kind === 'cave' || s.kind === 'grotto') return this.enter(F, s);
        if (OW_SPOTS[s.kind].guide) return this.follow(F, s);
        if (OW_SPOTS[s.kind].tale) return this.tell(s, st);
        if (s.kind === 'herb' || s.kind === 'chest') {
            const left = this.guards(s); if (left) { F.say(s.kind === 'herb' ? 'Linh thú đang canh gốc linh dược' : `Còn ${left} kẻ canh giữ bảo rương`); return; }
            const text = s.kind === 'chest' ? fieldGrantLoot({ kind: 'chest' }, loc) : fieldGrantLoot({ kind: 'ore' }, loc);
            if (s.kind === 'herb') this.gain('mid', 'luyện hóa linh dược'); else this.gain('small', 'linh khí tích trong rương');
            F.ctx.fx.number?.(F.player.x, F.player.y - 60, text, 'heal'); this.done(s); this.rebuild(s); return;
        }
        if (s.kind === 'stele') {
            const [name, text] = this.teller(s);
            openWorldModal('owSpotModal', name, `<p style="line-height:1.7">${text}</p>`); if (st < 2) { this.gain('read', `ngẫm ${name}`); this.done(s); } return;
        }
        if (s.kind === 'hermit') return this.hermit(s, st);
        if (s.kind === 'vein') { if (linhMachWild()) return standUp(); if (st < 2) this.done(s); state.autoTrain = false; return toggleMeditate('wildvein', s); }
        if (s.kind === 'spring') {
            const at = this.pickups.get(s.id) || 0, now = performance.now(), p = F.player; if (now < at) { F.say('Suối vừa cạn, chờ nước dâng lại'); return; }
            this.pickups.set(s.id, now + OW_SPRING_MS); p.hp = p.maxHp; p.qi = p.qiMax; state.hp = state.totalMaxHp; F.syncedHp = state.hp; F.ctx.fx.spawn?.('levelup', p.x, p.y, { color: '#8fe8d8' }); F.say('Nước suối mát lạnh, thương thế lành hẳn');
            if (st < 2) { this.gain('small', 'linh tuyền tẩy tủy'); this.done(s); } return;
        }
        if (s.kind === 'tower') { OpenMap.reveal(s.x, s.y, 9000); F.say('Từ trên cao, cả một vùng đất hiện ra'); if (st < 2) { this.gain('read', 'phóng mắt nhìn sông núi'); this.done(s); } OpenMap.open(); return; }
        if (s.kind === 'shrine') { const n = this.hint(s.x, s.y, 7500, 3); if (st < 2) { this.gain('read', 'được Thổ địa phù hộ'); this.done(s); } F.say(n ? `Thổ địa chỉ thêm ${n} chỗ lạ quanh đây` : 'Thổ địa mỉm cười: vùng này ngươi biết hết rồi'); return; }
        if (s.kind === 'tomb') return openWorldModal('owSpotModal', this.title(s), `<p style="line-height:1.7">Bia mộ sứt một góc, chữ còn đọc được: "Người nằm đây từng đi qua chín cõi, cuối cùng xin về nằm cạnh ruộng."</p>
            <div class="loc-actions"><button onclick="OpenWild.tomb('${s.id}', false)">Sửa mộ, thắp hương</button><button onclick="OpenWild.tomb('${s.id}', true)">Đào mộ lấy đồ</button></div>`);
    },

    byId(id) { const [x, y] = id.split('.').map(Number); return this.spotOf(OpenWorld.land(), x, y); },
    /* Dựng lại mảnh sau khi kỳ ẩn đổi hình */
    rebuild(s) { const C = this.chunks.get(Math.floor(s.x / OW.CHUNK) * 4096 + Math.floor(s.y / OW.CHUNK)); if (!C) return; C.items = C.items.filter(d => !(s.kind === 'herb' && d.kind === 'owherb')); C.items.forEach(d => { if (s.kind === 'chest' && d.kind === 'owchest') d.kind = 'owchest2'; }); },

    /* Chỉ thêm các kỳ ẩn chưa biết gần đó lên bản đồ */
    hint(x, y, R, n) {
        const L = OpenWorld.land(), S = OW.CHUNK, list = [];
        for (let i = Math.floor((x - R) / S); i <= Math.floor((x + R) / S); i++) for (let j = Math.floor((y - R) / S); j <= Math.floor((y + R) / S); j++) { const s = this.spotOf(L, i, j); if (s && !this.status(s.id)) { const d = Math.hypot(s.x - x, s.y - y); if (d < R && d > 10) list.push([d, s]); } }
        list.sort((a, b) => a[0] - b[0]).slice(0, n).forEach(([, s]) => { this.discover(s, false); log(`📍 Bản đồ ghi thêm: ${this.title(s)}.`); });
        return Math.min(n, list.length);
    },

    hermit(s, st) {
        const [name, text] = this.teller(s); let gift = '';
        if (st < 2) {
            const q = Math.floor(s.k * 7919) % 4;
            if (q === 0) { this.gain('big', `${name} chỉ điểm`); gift = 'Vài câu nói bâng quơ, đi một quãng mới thấy ngấm. Tu vi tăng thêm.'; }
            else if (q === 1) { const n = this.hint(s.x, s.y, 9000, 3); this.gain('small', `${name} chỉ điểm`); gift = n ? `${name} chấm thêm ${n} chỗ lạ vào bản đồ của ngươi.` : 'Quanh đây không còn chỗ nào ngươi chưa biết.'; }
            else if (q === 2) { grantLinhBaoDrop({ source: name }); gift = 'Trước khi ngươi đi, người ấy dúi vào tay một món cũ: "Để đây cũng chỉ bám bụi."'; }
            else { const got = fieldGrantMaterial(wildBase(s.base) || currentLocation(), fieldLootRealm(wildBase(s.base) || currentLocation()), 4); gift = `Người ấy chia cho ngươi ${got}.`; }
            this.done(s);
        } else gift = 'Người ấy gật đầu chào như chào người quen cũ.';
        openWorldModal('owSpotModal', name, `<p style="line-height:1.7">"${text}"</p><p class="small" style="line-height:1.6">${gift}</p>`);
    },

    tomb(id, dig) {
        const s = this.byId(id), F = ActionField, m = document.getElementById('owSpotModal'); if (m) m.style.display = 'none'; if (!s || this.status(id) >= 2) return;
        this.done(s);
        if (!dig) { this.gain('mid', 'lòng an, khí thuận'); if (s.k < 0.4) this.hint(s.x, s.y, 9000, 1); F.say('Gió lặng. Có tiếng ai cảm ơn rất khẽ'); return; }
        fieldGrantLoot({ kind: 'chest' }, wildBase(s.base) || currentLocation());
        this.ambush(F, s, 'Thủ Mộ Thi/spirit'); F.say('Đất nứt ra, kẻ giữ mộ đứng dậy!');
    },

    /* Một kẻ hiện ra ngay cạnh và đánh luôn. who: 'tên/loài' */
    ambush(F, s, who) {
        if (NO_MONSTER_WORLDS.includes(currentLocation().world)) return;
        const [name, kind] = who.split('/'), P = OpenWorld.here(), zone = { id: `ow${s.id}.t`, x: s.x - P.x0, y: s.y - P.y0 + 60, r: 90, size: 1, wild: true, guard: s.id, base: s.base, elite: true, solo: 0.9, far: 1800, cx: Math.floor(s.x / OW.CHUNK), cy: Math.floor(s.y / OW.CHUNK) };
        zoneState.zones.push(zone); const e = this.spawn(zone); Object.assign(e, { name, kind, tier: 'Tinh anh' }); F.wake(e); F.engage(e);
    },

    /* ---------- chuyện kể có lựa chọn ---------- */
    tell(s, st) {
        const T = this.teller(s), [name, text, asks, after] = T, esc = sectEscape;
        const acts = st >= 2 ? `<p class="small" style="line-height:1.6">${esc(after || 'Chuyện ở đây đã xong. Gió vẫn thổi như cũ.')}</p>` : `<div class="loc-actions">${asks.map((a, i) => `<button onclick="OpenWild.answer('${s.id}',${i})">${esc(a[0])}</button>`).join('')}</div>`;
        openWorldModal('owSpotModal', esc(name), `<p style="line-height:1.7">${esc(text)}</p>${acts}`);
    },
    answer(id, i) {
        const s = this.byId(id), F = ActionField; if (!s || this.status(id) >= 2) return; const T = this.teller(s), a = T[2][i]; if (!a) return;
        const cost = a[2].match(/pay:(\d+)/); if (cost && !dongPhuPay(Number(cost[1]), T[0])) return;
        this.done(s); const got = owTaleDo(F, s, a[2].replace(/pay:\d+/, '').trim());
        openWorldModal('owSpotModal', sectEscape(T[0]), `<p style="line-height:1.7">${sectEscape(a[1])}</p>${got ? `<p class="small">Nhận được: ${sectEscape(got)}.</p>` : ''}`);
    },

    /* ---------- linh vật dẫn đường: theo kịp tới cuối thì được của ---------- */
    follow(F, s) {
        const L = OpenWorld.land(), D = OW_SPOTS[s.kind]; let to = null;
        for (let i = 0; i < 40 && !to; i++) { const a = owHash(i, Math.floor(s.k * 1e5), 91) * SCENERY_TAU, d = 1300 + owHash(i, Math.floor(s.k * 1e5), 92) * 900, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d; if (this.clear(L, x, y, 70, 0) && !OpenWorld.barrier(x - OpenWorld.here().x0, y - OpenWorld.here().y0, 100)) to = [x, y]; }
        if (!to) { this.done(s); this.gain('small', D.name); return; }
        s.trip = { x: s.x, y: s.y, to, at: performance.now() }; F.say(D.guide.start);
    },
    lead(F, dt) {
        this.chunks.forEach(C => { const s = C.spot, T = s?.trip; if (!T) return;
            const D = OW_SPOTS[s.kind], P = OpenWorld.here(), p = F.player, dx = T.to[0] - T.x, dy = T.to[1] - T.y, d = Math.hypot(dx, dy), gap = Math.hypot(T.x - P.x0 - p.x, T.y - P.y0 - p.y);
            if (gap > 1500) { s.trip = null; F.say(D.guide.lost); return; }
            if (d < 30) { if (gap < 170) { s.trip = null; this.done(s); const text = fieldGrantLoot({ kind: 'chest' }, wildBase(s.base) || currentLocation()); if (s.k > 0.4) grantLinhBaoDrop({ source: D.name }); this.gain('mid', D.name); F.ctx.fx.number?.(p.x, p.y - 60, text, 'heal'); F.say(D.guide.end); } return; }
            if (gap > 380) return; const v = 235 * (p.flying ? 1.8 : 1) * dt; T.x += dx / d * Math.min(v, d); T.y += dy / d * Math.min(v, d); T.flip = dx < 0;
        });
    },

    searchRuin(F, s, i) {
        this.discover(s, false); s.done = (s.done || 0) | (1 << i);
        const q = owHash(Math.floor(s.x), Math.floor(s.y), i), loc = wildBase(s.base) || currentLocation(), text = fieldGrantLoot({ kind: q < 0.35 ? 'gold' : q < 0.75 ? 'ore' : q < 0.9 ? 'lore' : 'gem' }, loc);
        F.ctx.fx.number?.(F.player.x, F.player.y - 60, text || 'Chỉ có bụi', 'heal');
        if (s.done === 7) { this.gain('small', 'đọc được vài nét trận văn trên nền cũ'); this.done(s); }
    },

    /* Cổ trận: các trận nhãn sáng lần lượt, chạm lại đúng thứ tự */
    startArray(F, s) {
        this.discover(s, false); const order = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        s.order = order; s.step = 0; s.showAt = performance.now() + 500; F.say('Nhớ thứ tự trận nhãn sáng lên rồi chạm lại đúng như thế');
    },
    touchArray(F, s, i) {
        const now = performance.now(); if (now < s.showAt + 5 * 620) { F.say('Trận còn đang vận hành, hãy nhìn cho hết'); return; }
        if (s.order[s.step] === i) { s.step++; s.lit = { i, until: now + 900 }; if (s.step === 5) { this.gain('mid', 'phá giải cổ trận'); grantLinhBaoDrop({ source: 'Cổ trận' }); s.order = null; this.done(s); F.say('Trận mở. Trong trận nhãn có vật rơi ra'); } return; }
        s.order = null; s.step = 0; F.player.hp = Math.max(1, F.player.hp - F.player.maxHp * 0.12); F.ctx.fx.shake?.(6); F.say('Sai thứ tự, trận pháp dội ngược');
    },

    /* ---------- hang động và bí cảnh ---------- */
    enter(F, s) {
        const rich = s.kind === 'grotto', base = OpenWorld.land(), P = OpenWorld.here(), r = sceneryRand(Math.floor(s.k * 1e6) + 3), theme = rich ? ['palace', 'tomb', 'abyss'][Math.floor(s.k * 991) % 3] : ['cave', 'mine', 'cave'][Math.floor(s.k * 991) % 3];
        const cx = 2600, cy = base.H - P.y0 + 9000, room = (x, y, w, h) => ({ x: cx + x - w / 2, y: cy + y - h / 2, w, h }), sx = r() < 0.5 ? -1 : 1;
        const hall = room(0, 0, 620, 430), a = room(sx * (240 + r() * 200), -760, 660 + r() * 160, 460), b = room(-sx * (380 + r() * 200), -900 - r() * 160, 520, 420), bossRoom = room(sx * 120, -1640, 900, 600), rooms = rich ? [hall, a, b, bossRoom] : r() < 0.5 ? [hall, a, bossRoom] : [hall, a, b, bossRoom];
        const mid = q => [q.x + q.w / 2, q.y + q.h / 2], corridors = [], link = (p, q) => { const [ax, ay] = mid(p), [bx, by] = mid(q), h = TERRAIN_CORRIDOR_W / 2; corridors.push({ x: Math.min(ax, bx) - h, y: ay - h, w: Math.abs(bx - ax) + h * 2, h: h * 2 }, { x: bx - h, y: Math.min(ay, by) - h, w: h * 2, h: Math.abs(by - ay) + h * 2 }); };
        link(hall, a); if (rooms.length > 3) link(a, b); link(a, bossRoom);
        const D = { theme, rects: [...rooms, ...corridors], rooms, hall, bossRoom, corridors, lanterns: [], traps: [], props: [], faces: [] };
        rooms.forEach(q => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) D.lanterns.push({ x: q.x + 70 + i * (q.w - 140), y: q.y + 80 + j * (q.h - 150) }); if (q === hall || q === bossRoom) return; for (let k = 0; k < 3; k++) D.props.push({ x: q.x + 90 + r() * (q.w - 180), y: q.y + 110 + r() * (q.h - 200), kind: theme, s: r() }); });
        if (rich) D.traps.push({ x: mid(a)[0] + 60, y: mid(a)[1] + 20, kind: 'fire', phase: r() * 2 }, { x: corridors[corridors.length - 1].x + 75, y: mid(a)[1] - 420, kind: 'spikes', phase: r() * 2 });
        D.rects.forEach(q => { for (let x = q.x; x < q.x + q.w; x += 24) if (!terrainDungeonIn(D, x + 12, q.y - 14, 0)) D.faces.push({ x, y: q.y, w: Math.min(24, q.x + q.w - x) }); });
        const [hx, hy] = mid(hall), [bx, by] = mid(bossRoom), B = sceneryBiome(s.base), K = { id: s.id, spot: s, name: this.title(s), biome: { ...B, air: { ...B.air, bits: 'mote', colors: ['#ffe2a0', '#fff6d8'], n: 20, cloud: null, sunA: 0 } }, dark: sceneryDark(B), exit: { x: hx, y: hall.y + hall.h - 40 }, chest: { x: bx, y: by - 120 }, opened: this.status(s.id) >= 2, back: { x: F.player.x, y: F.player.y }, T: { massifs: [], ravines: [], streams: [], scree: [], caves: [], dungeon: D } };
        F.cancelHold?.(); F.disengageAll();
        OpenWorld.pocket = K; OpenWorld.bounds(F); SceneryGround.dropPocket?.();
        const zones = NO_MONSTER_WORLDS.includes(currentLocation().world) ? [] : (rich ? [a, b, bossRoom] : rooms.slice(1)).map((q, i, l) => ({ id: `owp${s.id}.${i}`, x: mid(q)[0], y: mid(q)[1] + (q === bossRoom ? 60 : 0), r: q === bossRoom ? 150 : 130, size: q === bossRoom ? 1 : rich ? 2 : 1, wild: true, pocket: true, base: s.base, elite: q === bossRoom && !rich, boss: q === bossRoom && rich, solo: (s.k * 13 + i * 0.37) % 1, far: 1400, deep: i + (rich ? 1 : 0), last: i === l.length - 1 }));
        this.place(F, hx, hy + 60); fieldTeleportFx(K.name);
        zoneState.zones.push(...zones); if (!K.opened) zones.forEach(z => { for (let k = 0; k < z.size; k++) this.spawn(z); });
    },
    place(F, x, y) { Object.assign(sceneState, { x, y, tx: null, ty: null }); const p = F.player; Object.assign(p, { x, y, px: x, py: y, dash: null, vx: 0, vy: 0, flying: false, flyState: null, nav: null }); F.sx = x; F.sy = y; F.camReady = false; F.projectiles = []; F.areas = []; F.allies.forEach((a, i) => { a.x = x + 40 + i * 30; a.y = y + 20; a.nav = null; }); ACTION_NAV_CACHE.sig = null; },
    leave(F, quiet = false) {
        const K = OpenWorld.pocket; if (!K) return; F.disengageAll();
        OpenWorld.pocket = null; OpenWorld.bounds(F); SceneryGround.dropPocket?.();
        zoneState.monsters = zoneState.monsters.filter(m => { if (!m.zone.startsWith('owp')) return true; zoneDiscard(m); if (m.ent) F.sleep(m); return false; }); zoneState.zones = zoneState.zones.filter(z => !z.pocket); zoneState.respawns = zoneState.respawns.filter(r => !r.zone.startsWith('owp'));
        if (quiet) return; this.place(F, K.back.x, K.back.y); fieldTeleportFx('');
    },
    openPocketChest(F) {
        const K = OpenWorld.pocket, left = zoneState.monsters.filter(m => m.zone.startsWith('owp')).length; if (left) { F.say(`Còn ${left} kẻ giữ nơi này`); return; }
        K.opened = true; const loc = wildBase(K.spot.base) || currentLocation(), text = fieldGrantLoot({ kind: 'chest' }, loc), rich = K.spot.kind === 'grotto';
        this.gain(rich ? 'big' : 'mid', `linh khí ${K.name}`); if (rich || luckHit(0.35)) grantLinhBaoDrop({ source: K.name }); F.ctx.fx.number?.(K.chest.x, K.chest.y - 50, text, 'heal'); this.done(K.spot);
    },

    /* ---------- vẽ ---------- */
    units(F, units, now) {
        if (!OpenWorld.active()) return;
        const K = OpenWorld.pocket;
        if (K) { const c = K.chest; units.push({ y: c.y, draw: g => this.sprite(F, g, K.opened ? 'owchest2' : 'owchest', c.x, c.y, 88) }); units.push({ y: K.exit.y - 40, draw: g => { g.globalAlpha = 0.5 + 0.2 * Math.sin(now / 500); g.drawImage(SceneryAir.puff('255,236,180'), K.exit.x - 80, K.exit.y - 50, 160, 90); g.globalAlpha = 1; F.label(g, 'Lối ra', K.exit.x, K.exit.y - 22, '#f2e2b0', 14, true); } }); return; }
        const near = F.near?.secret; owGhosts(F, units, now);
        this.visible(F, 380, C => {
            C.items.forEach(d => { if (d.kind !== 'block' && F.inView(d.x, d.y, Math.max(160, d.w || 0))) units.push({ y: d.y + (d.w ? d.foot * 0.4 : 0), draw: g => F.drawDecor(g, d, now) }); });
            const s = C.spot; if (!s) return; const st = this.status(s.id), q = this.at(s.act || [s.x, s.y]); if (!F.inView(q.x, q.y, 260)) return;
            const D = OW_SPOTS[s.kind];
            if (D.guide && st < 2) { const T = s.trip, P = OpenWorld.here(), X = (T?.x ?? s.x) - P.x0, Y = (T?.y ?? s.y) - P.y0; units.push({ y: Y + 1, draw: g => { const lift = D.guide.lift + Math.sin(now / 420) * 7; g.globalAlpha = D.guide.alpha || 1; this.sprite(F, g, D.guide.kind, X, Y - lift, D.guide.w, 0, !!T?.flip); g.globalAlpha = 1; this.sparkle(g, X, Y - lift - 20, now, D.rgb); if (!T) F.label(g, D.name, X, Y - lift - D.guide.w - 10, '#f2e8c0', 13, true); } }); }
            if (s.kind === 'hermit') {
                const look = this.look(s), e = fieldPseudo(F.npcEnts, `ow${s.id}`, { x: q.x, y: q.y, look, name: this.title(s), isNpc: true, facing: Math.hypot(F.player.x - q.x, F.player.y - q.y) < 220 ? Math.atan2(F.player.y - q.y, F.player.x - q.x) : Math.PI / 2 });
                units.push({ y: q.y, draw: g => { F.drawEnt(g, e, now); F.label(g, this.title(s), q.x, q.y - TamVoc.dau(84), '#d8f0c8', 13, true); if (st < 2) F.label(g, '!', q.x, q.y - TamVoc.dau(102), '#ffd040', 26, true); } });
            }
            if (s.kind === 'vein' || (st < 2 && (D.rgb && !D.guide || ['grotto', 'herb', 'chest', 'cave', 'array', 'tomb', 'ruins'].includes(s.kind))) || s.kind === 'spring') units.push({ y: q.y + 1, draw: g => this.sparkle(g, q.x, q.y - 14, now, s.kind === 'vein' ? this.vein(s).rgb : D.rgb || { grotto: '180,160,255', herb: '150,255,180', cave: '255,206,130', tomb: '190,220,255', spring: '140,236,226' }[s.kind] || '255,226,140') });
            if (s.order) s.parts.forEach((p, i) => { const a = this.at(p), k = now - (s.showAt - performance.now() + now), show = Math.floor(k / 620), lit = (k >= 0 && show < 5 && s.order[show] === i && k % 620 < 460) || (s.lit?.i === i && performance.now() < s.lit.until) || (k > 3100 && s.order.indexOf(i) < s.step); if (lit) units.push({ y: a.y + 2, draw: g => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95; g.drawImage(SceneryAir.puff('130,220,255'), a.x - 70, a.y - 130, 140, 150); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }); });
            void near;
        });
        zoneState.monsters.forEach(m => { if (m.king && F.inView(m.x, m.y, 120)) units.push({ y: m.y - 1, draw: g => { g.globalAlpha = 0.5 + 0.18 * Math.sin(now / 420); g.drawImage(SceneryAir.puff('255,180,70'), m.x - 110, m.y - 60, 220, 110); g.globalAlpha = 1; } }); });
    },
    look(s) {
        if (s.look) return s.look; const look = defaultLook(), h = k => owHash(Math.floor(s.k * 1e6), k, 77), one = (key, l) => pickLook(look, key, l[Math.floor(h(key.length + l.length) * l.length)]);
        const woman = /Bà|Cô/.test(this.title(s)); if (woman) pickLook(look, 'body', 'f'); one('hair', ['#c9c9d6', '#f0e6c8', '#e9e2f0']); pickLook(look, 'robe', LOOK_OPTIONS.robe[Math.floor(h(3) * 8)]); if (/Tăng|Hòa Thượng/.test(this.title(s))) pickLook(look, 'hairStyle', 5); else if (!woman && !/Đồng Tử/.test(this.title(s))) pickLook(look, 'beard', 2);
        return (s.look = look);
    },
    sprite(F, g, kind, x, y, w, v = 0, flip = false) { const im = sceneryScaled(kind, v, w, F.scaleNow || 1, flip); if (!im) return; const h = w * im.height / im.width; sceneryShadow(g, x + 4, y, w * 1.2, w * 0.36, 0.5); g.drawImage(im, x - w / 2, y + 8 - h, w, h); },
    sparkle(g, x, y, now, rgb) {
        const t = now / 1000; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + 0.1 * Math.sin(t * 2); g.drawImage(SceneryAir.puff(rgb), x - 90, y - 60, 180, 110);
        for (let i = 0; i < 6; i++) { const k = (t * 0.32 + i / 6) % 1, a = i * 2.4 + t * 0.4; g.globalAlpha = Math.sin(k * Math.PI) * 0.9; g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.arc(x + Math.cos(a) * (18 + i * 8), y + Math.sin(a) * 14 - k * 70, 2.2, 0, SCENERY_TAU); g.fill(); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    },
    /* Đồ nhặt nằm trên mặt đất, vẽ trước lớp người và cây */
    ground(F, g, now) {
        if (!OpenWorld.active() || OpenWorld.pocket) return; const book = this.lootBook().taken;
        this.visible(F, 0, C => C.loot.forEach(it => { if (!book.includes(it.id) && it.seen && F.inView(it.x, it.y, 60)) F.drawLoot(g, it, now); }));
    }
};

/* Linh mạch hoang: phần cộng thêm khi ngồi trên đó */
function linhMachWild() { return !!state.autoTrain && !!state.veinWild; }

/* Cây và đá của một quần xã */
function sceneryKinds(B) {
    if (B.kinds2) return B.kinds2;
    const ROCKS = ['crag', 'basalt', 'sandrock', 'snowrock', 'crystal'], kinds = [...new Set(B.wildKinds.map(k => k[0]))], trees = kinds.filter(k => ![...ROCKS, 'log', 'fern', 'shrub'].includes(k)), rocks = kinds.filter(k => ROCKS.includes(k) && k !== 'crystal');
    return (B.kinds2 = { trees: trees.length ? trees : ['shrub'], rocks: rocks.length ? rocks : ['crag'] });
}

/* Bóng ma dật dờ: chỉ để nhìn, trôi quanh chỗ của mình */
function owGhosts(F, units, now) {
    const R = owRealm(); if (!R.ghosts || !OpenWorld.active() || OpenWorld.pocket) return; const L = OpenWorld.land(), P = OpenWorld.here(), G = 760;
    for (let i = Math.floor((F.cam.x + P.x0) / G); i <= Math.floor((F.cam.x + P.x0 + F.viewWorldW) / G); i++) for (let j = Math.floor((F.cam.y + P.y0) / G); j <= Math.floor((F.cam.y + P.y0 + F.viewWorldH) / G); j++) {
        if (owHash(i, j, L.seed + 70) > R.ghosts) continue; const a = owHash(i, j, 71) * 9 + now / 5200, X = (i + 0.5) * G + Math.cos(a) * 170, Y = (j + 0.5) * G + Math.sin(a * 0.7) * 110; if (L.places.some(p => L.rectDist(p, X, Y) < 60)) continue;
        const x = X - P.x0, y = Y - P.y0, d = Math.hypot(x - F.player.x, y - F.player.y), al = 0.42 * Math.min(1, Math.max(0, (d - 70) / 220)); if (al > 0.02) units.push({ y, draw: g => { g.globalAlpha = al * (0.8 + 0.2 * Math.sin(now / 700 + i)); const im = sceneryScaled('owghost', Math.floor(owHash(i, j, 72) * 3), 70, F.scaleNow || 1, Math.sin(a) > 0), h = im ? 70 * im.height / im.width : 0; if (im) g.drawImage(im, x - 35, y - h - 8 - Math.sin(now / 600 + j) * 6, 70, h); g.globalAlpha = 1; } });
    }
}

if (typeof window !== 'undefined') {
    owDefine('pham', { names: OW_NAMES, fauna: OW_FAUNA, steles: OW_STELES, hermits: OW_HERMITS });
    Object.assign(window, { OpenWild, linhMachWild });
}
