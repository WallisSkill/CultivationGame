/* ===========================================================
   ĐỒ VẬT ĐỘNG PHỦ — danh mục và nét vẽ. Vật nào đã có ảnh vẽ tay trong assets/map thì dùng ảnh đó,
   còn lại vẽ bằng nét cùng cách với đạo cụ của bản đồ (SCENERY_PAINT: nét mực, mảng sáng góc trái, vệt cọ).
   Tọa độ khi vẽ: gốc ở giữa chân, y âm là lên cao, đơn vị bằng đơn vị bản đồ (người cao khoảng 75).
=========================================================== */
const phuInk = (g, w = 2) => { g.strokeStyle = SCENERY_INK; g.lineWidth = w; g.stroke(); };
const phuFill = (g, x0, y0, x1, y1, ...cols) => { const d = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => d.addColorStop(i / (cols.length - 1), c)); return d; };
function phuPath(g, pts) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }
function phuPoly(g, pts, fill, w = 2) { phuPath(g, pts); g.fillStyle = fill; g.fill(); if (w) phuInk(g, w); }
function phuRect(g, x, y, w, h, fill, lw = 2) { g.beginPath(); g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); if (lw) phuInk(g, lw); }

const PHU_WOOD = { dark: ['#4a2817', '#6d3e22', '#8d5730'], red: ['#5c1f17', '#8a3524', '#b05535'], pale: ['#7a5631', '#a67a48', '#cfa468'], black: ['#241a1c', '#3c2b2a', '#5a413a'] };
const PHU_JADE = ['#4f8f7c', '#8fc7ae', '#dcf2e2'], PHU_GOLD = ['#8a5f1f', '#cf9f45', '#f7dd92'];

/* Thớ gỗ, đường chỉ sáng ở mép trên */
function phuGrain(g, r, x, y, w, h, n = 6) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < n; i++) { const yy = y + r() * h, k = (r() - 0.5) * 4; g.strokeStyle = `rgba(36,18,8,${0.18 + r() * 0.2})`; g.lineWidth = 0.8 + r(); g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + w * 0.5, yy + k, x + w, yy + k * 0.3); g.stroke(); }
    g.restore();
}
/* Mặt bàn, mặt giường nhìn chếch từ trên: mặt trên rộng, mặt trước mỏng */
function phuSlab(g, r, y, w, d, t, c) {
    const k = Math.min(12, d * 0.24), top = y - d;
    phuPoly(g, [[-w / 2, y], [w / 2, y], [w / 2 - k, top], [-w / 2 + k, top]], phuFill(g, -w / 2, top, w / 2, y, c[2], c[1]));
    g.save(); phuPath(g, [[-w / 2, y], [w / 2, y], [w / 2 - k, top], [-w / 2 + k, top]]); g.clip();
    for (let i = 0; i < 7; i++) { const yy = top + r() * d; g.strokeStyle = `rgba(40,20,8,${0.16 + r() * 0.16})`; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-w / 2, yy); g.quadraticCurveTo(0, yy + (r() - 0.5) * 5, w / 2, yy); g.stroke(); }
    g.fillStyle = 'rgba(255,246,216,.2)'; g.fillRect(-w / 2, top, w, 3); g.restore();
    phuRect(g, -w / 2, y, w, t, phuFill(g, 0, y, 0, y + t, c[1], c[0]));
    g.fillStyle = 'rgba(255,232,180,.4)'; g.fillRect(-w / 2 + 1, y + 1, w - 2, 1.6);
}
/* Chân quỳ cong */
function phuLeg(g, x, y, h, w, dir, c) {
    g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * 0.1 * dir - w / 2, y + h * 0.6, x + dir * w * 0.7 - w / 2, y + h); g.lineTo(x + dir * w * 0.9 + w / 2, y + h); g.quadraticCurveTo(x + w * 0.4, y + h * 0.5, x + w / 2, y); g.closePath();
    g.fillStyle = phuFill(g, x - w, 0, x + w, 0, c[2], c[1], c[0]); g.fill(); phuInk(g, 1.8);
}
/* Vân hồi văn chạy ngang */
function phuFret(g, x, y, w, s, color, lw = 1.5) {
    g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'miter';
    const n = Math.max(1, Math.floor(w / (s * 1.5))), step = w / n;
    for (let i = 0; i < n; i++) { const a = x + i * step + step * 0.12, b = step * 0.76; g.beginPath(); g.moveTo(a, y + s); g.lineTo(a, y); g.lineTo(a + b, y); g.lineTo(a + b, y + s * 0.8); g.lineTo(a + b * 0.38, y + s * 0.8); g.lineTo(a + b * 0.38, y + s * 0.4); g.lineTo(a + b * 0.68, y + s * 0.4); g.stroke(); }
    g.lineJoin = 'round';
}
/* Mây cuộn */
function phuCloud(g, x, y, s, color, lw = 1.6) {
    g.strokeStyle = color; g.lineWidth = lw; g.beginPath(); g.moveTo(x - s * 1.5, y); g.quadraticCurveTo(x - s * 0.9, y - s, x - s * 0.2, y - s * 0.3); g.arc(x, y - s * 0.4, s * 0.45, 2.6, 7.4); g.moveTo(x + s * 0.3, y - s * 0.1); g.quadraticCurveTo(x + s, y - s * 0.8, x + s * 1.6, y); g.lineTo(x - s * 1.2, y + s * 0.16); g.stroke();
}
/* Tranh sơn thủy trong khung: núi ba lớp, sương, mặt trời son, thuyền */
function phuLandscape(g, r, x, y, w, h, sky = ['#efe3c4', '#d8c79c']) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = phuFill(g, 0, y, 0, y + h, ...sky); g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(190,62,40,.85)'; g.beginPath(); g.arc(x + w * 0.74, y + h * 0.2, Math.min(w, h) * 0.075, 0, SCENERY_TAU); g.fill();
    ['rgba(120,148,144,.5)', 'rgba(74,108,104,.75)', 'rgba(38,66,64,.92)'].forEach((c, k) => {
        g.fillStyle = c; g.beginPath(); const base = y + h * (0.62 + k * 0.13); g.moveTo(x, y + h); g.lineTo(x, base);
        const n = 4 + k; for (let i = 0; i < n; i++) { const px = x + (i + 0.5) / n * w, ph = h * (0.4 - k * 0.09) * (0.55 + r() * 0.75); g.quadraticCurveTo(px - w / n * 0.2, base - ph * 0.7, px, base - ph); g.quadraticCurveTo(px + w / n * 0.16, base - ph * 0.4, x + (i + 1) / n * w, base - ph * 0.12 * r()); }
        g.lineTo(x + w, y + h); g.closePath(); g.fill();
        g.fillStyle = 'rgba(246,238,214,.4)'; g.beginPath(); g.ellipse(x + w * r(), base + h * 0.03, w * 0.42, h * 0.035, 0, 0, SCENERY_TAU); g.fill();
    });
    g.strokeStyle = '#2b2420'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + w * 0.2, y + h * 0.93); g.quadraticCurveTo(x + w * 0.29, y + h * 0.96, x + w * 0.38, y + h * 0.92); g.stroke();
    g.restore();
}
function phuBook(g, x, y, w, h, c) { phuRect(g, x, y - h, w, h, c, 1.1); g.fillStyle = 'rgba(255,240,200,.75)'; g.fillRect(x + w * 0.25, y - h * 0.82, w * 0.5, h * 0.22); }
function phuScroll(g, x, y, l, a, c = '#e7d6aa') { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.rect(-l / 2, -3, l, 6); g.fillStyle = phuFill(g, 0, -3, 0, 3, '#fff6d8', c, '#a98d58'); g.fill(); phuInk(g, 1); for (const s of [-1, 1]) phuRect(g, s * l / 2 - 2, -4, 4, 8, '#7a2c20', 0.9); g.restore(); }
function phuFlame(g, x, y, s) { const d = g.createRadialGradient(x, y, 0, x, y, s * 2.6); d.addColorStop(0, 'rgba(255,226,140,.95)'); d.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = d; g.fillRect(x - s * 3, y - s * 3, s * 6, s * 6); g.fillStyle = '#fff3b8'; g.beginPath(); g.moveTo(x, y - s * 1.7); g.quadraticCurveTo(x + s, y, x, y + s * 0.6); g.quadraticCurveTo(x - s, y, x, y - s * 1.7); g.fill(); }

/* Mỗi nét vẽ: [bề ngang ảnh, bề cao ảnh, hàm vẽ]. Tên có đuôi _s là nhìn từ cạnh bên */
const PHU_ART = {
    anthu: [140, 92, (g, r) => {
        const c = PHU_WOOD.dark; for (const s of [-1, 1]) phuLeg(g, s * 52, -36, 34, 13, s, c);
        phuRect(g, -56, -36, 112, 9, phuFill(g, 0, -36, 0, -27, c[1], c[0]), 1.8); phuFret(g, -50, -34, 100, 5, '#d5a95a', 1.1);
        phuSlab(g, r, -44, 134, 32, 8, c);
        for (const s of [-1, 1]) { phuPoly(g, [[s * 67, -44], [s * 72, -52], [s * 62, -76], [s * 57, -76]], c[2], 1.6); }
        phuPoly(g, [[-26, -49], [22, -49], [18, -69], [-22, -69]], '#f4ead0', 1.2); g.strokeStyle = 'rgba(40,32,28,.75)'; g.lineWidth = 1.1; for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-17 + i * 6.4, -66 + k * 4.2); g.lineTo(-15.5 + i * 6.4, -64 + k * 4.2); g.stroke(); }
        phuScroll(g, -44, -58, 26, 0.24); phuScroll(g, -42, -63, 24, -0.1);
        phuRect(g, 30, -62, 14, 9, '#33302f', 1.2); g.fillStyle = '#7d8a90'; g.fillRect(32, -60, 10, 3);
        phuRect(g, 48, -76, 9, 18, phuFill(g, 48, 0, 57, 0, '#e8f2ea', '#7fae9b'), 1.2); for (const [a, l] of [[-0.24, 15], [0.02, 18], [0.26, 14]]) { g.strokeStyle = '#8a5a30'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(52.5, -76); g.lineTo(52.5 + Math.sin(a) * l, -76 - l); g.stroke(); }
    }],
    anthu_s: [70, 118, (g, r) => {
        const c = PHU_WOOD.dark; for (const s of [-1, 1]) phuLeg(g, s * 20, -36, 34, 12, s, c); phuRect(g, -24, -36, 48, 9, c[0], 1.6);
        phuSlab(g, r, -44, 58, 66, 8, c); phuPoly(g, [[-29, -44], [29, -44], [27, -56], [-27, -56]], c[2], 1.6); phuPoly(g, [[-20, -108], [20, -108], [18, -116], [-18, -116]], c[2], 1.6);
        phuPoly(g, [[-15, -64], [13, -64], [11, -92], [-12, -92]], '#f4ead0', 1.2); g.strokeStyle = 'rgba(40,32,28,.75)'; g.lineWidth = 1.1; for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-9 + i * 6, -88 + k * 4.6); g.lineTo(-7.5 + i * 6, -86 + k * 4.6); g.stroke(); }
        phuScroll(g, 0, -101, 30, 0.06); phuRect(g, 15, -84, 8, 11, '#33302f', 1.1);
    }],
    giuong: [186, 122, (g, r) => {
        const j = PHU_JADE; phuRect(g, -88, -80, 176, 34, phuFill(g, 0, -80, 0, -46, j[1], j[0]), 2.4); g.beginPath(); g.moveTo(-88, -80); g.quadraticCurveTo(-60, -98, -30, -92); g.quadraticCurveTo(0, -122, 30, -92); g.quadraticCurveTo(60, -98, 88, -80); g.closePath(); g.fillStyle = phuFill(g, -88, -110, 88, -80, j[2], j[1], j[0]); g.fill(); phuInk(g, 2.4);
        phuCloud(g, 0, -90, 10, '#f4ffe9', 1.8); phuCloud(g, -52, -84, 7, '#eafbe9'); phuCloud(g, 52, -84, 7, '#eafbe9');
        phuPoly(g, [[-90, -34], [90, -34], [82, -74], [-82, -74]], phuFill(g, -90, -74, 90, -34, '#e6f5e4', '#9fd0b8'), 2.2);
        phuPoly(g, [[-78, -39], [40, -39], [36, -69], [-72, -69]], phuFill(g, -78, -69, 40, -39, '#f7e3cf', '#c65f4c'), 1.8);
        g.save(); phuPath(g, [[-78, -39], [40, -39], [36, -69], [-72, -69]]); g.clip(); for (let i = 0; i < 7; i++) phuCloud(g, -64 + i * 17, -46 - (i % 2) * 12, 5, 'rgba(255,226,160,.85)', 1.2); g.fillStyle = 'rgba(80,16,20,.22)'; g.fillRect(-80, -44, 124, 6); g.restore();
        g.beginPath(); g.ellipse(61, -56, 17, 9, 0, 0, SCENERY_TAU); g.fillStyle = phuFill(g, 44, -64, 78, -48, '#fff7e0', '#d3a95c'); g.fill(); phuInk(g, 1.6); g.strokeStyle = '#a8322a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(49, -61); g.lineTo(49, -51); g.moveTo(73, -61); g.lineTo(73, -51); g.stroke();
        phuRect(g, -90, -34, 180, 22, phuFill(g, 0, -34, 0, -12, j[1], j[0]), 2.4); phuFret(g, -82, -29, 164, 10, 'rgba(240,255,236,.85)', 1.5);
        phuRect(g, -84, -12, 168, 11, phuFill(g, 0, -12, 0, 0, '#3d7565', '#2c5a50'), 2.2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-88, -33, 176, 2);
        sceneryRubble(g, r, 0, 0, 10);
    }],
    giuong_s: [98, 156, (g) => {
        const j = PHU_JADE; g.beginPath(); g.moveTo(-34, -112); g.lineTo(-35, -136); g.quadraticCurveTo(-18, -140, -12, -146); g.quadraticCurveTo(0, -158, 12, -146); g.quadraticCurveTo(18, -140, 35, -136); g.lineTo(34, -112); g.closePath(); g.fillStyle = phuFill(g, -34, -150, 34, -112, j[2], j[1], j[0]); g.fill(); phuInk(g, 2.2); phuCloud(g, 0, -128, 8, '#f4ffe9', 1.7);
        phuPoly(g, [[-45, -34], [45, -34], [35, -118], [-35, -118]], phuFill(g, -44, -118, 44, -34, '#e6f5e4', '#9fd0b8'), 2.2);
        g.beginPath(); g.ellipse(0, -106, 22, 8, 0, 0, SCENERY_TAU); g.fillStyle = phuFill(g, -20, -113, 20, -99, '#fff7e0', '#d3a95c'); g.fill(); phuInk(g, 1.6);
        const q = [[-41, -30], [41, -30], [33, -94], [-33, -94]]; phuPoly(g, q, phuFill(g, -36, -94, 36, -30, '#e79a7c', '#b84e40'), 1.8); g.save(); phuPath(g, q); g.clip(); g.fillStyle = '#f7e3cf'; g.fillRect(-40, -96, 80, 11); for (let i = 0; i < 8; i++) phuCloud(g, -20 + (i % 2) * 38, -40 - Math.floor(i / 2) * 13, 5, 'rgba(255,226,160,.85)', 1.2); g.restore();
        phuRect(g, -45, -34, 90, 22, phuFill(g, 0, -34, 0, -12, j[1], j[0]), 2.4); phuFret(g, -38, -29, 76, 10, 'rgba(240,255,236,.85)', 1.5); phuRect(g, -40, -12, 80, 11, '#356a5c', 2.2);
    }],
    binhphong: [186, 134, (g, r) => {
        const c = PHU_WOOD.red; for (let i = 0; i < 4; i++) {
            const x = -88 + i * 44, up = i % 2, a = up ? 0 : 7, b = up ? 7 : 0;
            phuPoly(g, [[x, -a], [x + 44, -b], [x + 44, -128 - b], [x, -128 - a]], phuFill(g, x, 0, x + 44, 0, up ? c[1] : c[2], up ? c[0] : c[1]), 2.2);
            g.save(); g.transform(1, (a - b) / 44, 0, 1, x, -a - 0); phuLandscape(g, sceneryRand(i * 31 + 9), 5, -120, 34, 88); phuInk(g, 0.1); g.strokeStyle = '#d9ad58'; g.lineWidth = 1.6; g.strokeRect(5, -120, 34, 88);
            phuFret(g, 6, -25, 32, 9, '#e2b863', 1.4); g.strokeRect(5, -28, 34, 16); g.restore();
            if (up) { g.fillStyle = 'rgba(20,8,20,.2)'; phuPath(g, [[x, -a], [x + 44, -b], [x + 44, -128 - b], [x, -128 - a]]); g.fill(); }
        } void r;
    }],
    binhphong_s: [46, 158, (g, r) => {
        const c = PHU_WOOD.red; for (let i = 3; i >= 0; i--) { const s = i % 2 ? 1 : -1, y = -i * 9; phuPoly(g, [[-s * 14, y], [s * 14, y - 9], [s * 14, y - 131], [-s * 14, y - 122]], phuFill(g, -14, 0, 14, 0, c[2], c[1], c[0]), 2); g.save(); g.transform(1, -s * 9 / 28 * 1, 0, 1, 0, y - 4.5); phuLandscape(g, sceneryRand(i * 17 + 3), -10, -114, 20, 84); g.strokeStyle = '#d9ad58'; g.lineWidth = 1.3; g.strokeRect(-10, -114, 20, 84); g.restore(); } void r;
    }],
    giakiem: [124, 104, (g) => {
        const c = PHU_WOOD.black; for (const s of [-1, 1]) { phuRect(g, s * 46 - 5, -92, 10, 86, phuFill(g, s * 46 - 5, 0, s * 46 + 5, 0, c[2], c[0]), 2); phuPoly(g, [[s * 46 - 15, 0], [s * 46 - 10, -9], [s * 46 + 10, -9], [s * 46 + 15, 0]], c[1], 2); g.beginPath(); g.arc(s * 46, -96, 6, 0, SCENERY_TAU); g.fillStyle = '#cf9f45'; g.fill(); phuInk(g, 1.6); }
        phuRect(g, -46, -18, 92, 7, c[1], 1.8);
        [[-78, '#8fb7c9', '#dff1f8', '#3f6f86'], [-56, '#c9b37a', '#fff1c4', '#8a2f25'], [-34, '#a9a2c9', '#efeaff', '#3d3560']].forEach(([y, a, b, h], i) => {
            for (const s of [-1, 1]) { g.strokeStyle = SCENERY_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 46, y + 6); g.quadraticCurveTo(s * 40, y + 8, s * 38, y - 1); g.stroke(); g.strokeStyle = '#cf9f45'; g.lineWidth = 2.6; g.stroke(); }
            const f = i % 2 ? -1 : 1; g.save(); g.translate(0, y); g.scale(f, 1);
            phuPoly(g, [[-54, 0], [-46, -4], [24, -4], [24, 4], [-46, 4]], phuFill(g, 0, -4, 0, 4, b, a, '#5d6a78'), 1.4); g.strokeStyle = 'rgba(30,40,60,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-50, 0); g.lineTo(24, 0); g.stroke();
            phuPoly(g, [[24, -8], [30, -8], [31, 8], [25, 8]], '#d8ab4e', 1.3); phuRect(g, 31, -3.4, 20, 6.8, h, 1.3); g.beginPath(); g.arc(53, 0, 4, 0, SCENERY_TAU); g.fillStyle = '#d8ab4e'; g.fill(); phuInk(g, 1.2); g.strokeStyle = '#a8322a'; g.lineWidth = 2; g.beginPath(); g.moveTo(55, 3); g.quadraticCurveTo(60, 10, 56, 17); g.stroke(); g.restore();
        });
    }],
    giakiem_s: [40, 112, (g) => {
        const c = PHU_WOOD.black; phuPoly(g, [[-18, 0], [-13, -9], [13, -9], [18, 0]], c[1], 2); phuRect(g, -5, -98, 10, 90, phuFill(g, -5, 0, 5, 0, c[2], c[0]), 2); g.beginPath(); g.arc(0, -102, 6, 0, SCENERY_TAU); g.fillStyle = '#cf9f45'; g.fill(); phuInk(g, 1.6);
        [[-82, '#8fb7c9'], [-58, '#c9b37a'], [-34, '#a9a2c9']].forEach(([y, a]) => { g.strokeStyle = SCENERY_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y + 5); g.quadraticCurveTo(12, y + 8, 13, y - 4); g.stroke(); g.strokeStyle = '#cf9f45'; g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.arc(9, y - 1, 5, 0, SCENERY_TAU); g.fillStyle = a; g.fill(); phuInk(g, 1.5); g.strokeStyle = '#a8322a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(9, y + 4); g.lineTo(11, y + 15); g.stroke(); });
    }],
    giasach: [116, 158, (g, r) => {
        const c = PHU_WOOD.dark; phuRect(g, -52, -150, 104, 146, phuFill(g, -52, 0, 52, 0, '#3a2014', '#2a170f'), 2.4);
        const cols = ['#7d2f28', '#2f5d6b', '#8a6a2c', '#44613a', '#4a3a66', '#a8794a'];
        [-118, -84, -48, -10].forEach((y, k) => {
            let x = -45; if (k === 1) { for (let i = 0; i < 9; i++) phuScroll(g, -26 + (i % 3) * 13, y - 5 - Math.floor(i / 3) * 7, 16, 0, i % 2 ? '#e7d6aa' : '#d9c7a4'); x = 12; }
            if (k === 2) { phuRect(g, 18, y - 22, 20, 22, phuFill(g, 18, 0, 38, 0, '#e2f0ea', '#6f9fa0'), 1.4); phuCloud(g, 28, y - 9, 5, '#33616b', 1.2); }
            while (x < (k === 2 ? 10 : 40)) { const w = 6 + r() * 5, h = 17 + r() * 8; if (r() < 0.86) phuBook(g, x, y, w, h, cols[Math.floor(r() * 6)]); x += w + 0.6; }
            phuRect(g, -52, y, 104, 6, phuFill(g, 0, y, 0, y + 6, c[2], c[1]), 1.8); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-50, y - 30, 100, 5);
        });
        for (const s of [-1, 1]) phuRect(g, s * 52 - 4, -154, 8, 154, phuFill(g, s * 52 - 4, 0, s * 52 + 4, 0, c[2], c[0]), 2);
        phuPoly(g, [[-60, -152], [60, -152], [55, -158], [-55, -158]], c[2], 2); phuFret(g, -46, -149, 92, 6, '#cf9f45', 1.2);
    }],
    giasach_s: [46, 178, (g, r) => { const c = PHU_WOOD.dark; phuRect(g, -18, -150, 36, 150, phuFill(g, -18, 0, 18, 0, c[2], c[1], c[0]), 2.2); phuGrain(g, r, -18, -150, 36, 150, 14); phuPoly(g, [[-21, -150], [21, -150], [18, -174], [-18, -174]], c[2], 2); for (let i = 0; i < 3; i++) phuScroll(g, 0, -155 - i * 6, 26, 0.1); g.strokeStyle = '#cf9f45'; g.lineWidth = 1.4; g.strokeRect(-13, -142, 26, 60); g.strokeRect(-13, -72, 26, 60); phuCloud(g, 0, -108, 7, '#d9ad58', 1.4); phuCloud(g, 0, -38, 7, '#d9ad58', 1.4); }],
    tienhac: [82, 146, (g) => {
        const m = ['#e9d9a0', '#a98a45', '#5b4a26']; phuPoly(g, [[-32, 0], [-27, -12], [27, -12], [32, 0]], '#7d776a', 2.2); phuPoly(g, [[-24, -12], [-20, -20], [20, -20], [24, -12]], '#99927f', 2);
        g.lineCap = 'round'; for (const [c, w] of [[SCENERY_INK, 5.4], [m[1], 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-4, -20); g.lineTo(-3, -40); g.lineTo(-7, -62); g.moveTo(8, -40); g.lineTo(16, -30); g.moveTo(8, -40); g.lineTo(2, -62); g.stroke(); }
        g.beginPath(); g.moveTo(24, -78); g.quadraticCurveTo(4, -56, -18, -64); g.quadraticCurveTo(-42, -58, -40, -44); g.quadraticCurveTo(-34, -84, -8, -92); g.quadraticCurveTo(14, -96, 24, -78); g.closePath(); g.fillStyle = phuFill(g, -30, -96, 20, -56, m[0], m[1], m[2]); g.fill(); phuInk(g, 2.2);
        g.strokeStyle = 'rgba(70,52,22,.8)'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8 - i * 7, -86 + i * 1.4); g.quadraticCurveTo(-8 - i * 6, -76, -20 - i * 4, -60 + i); g.stroke(); }
        for (const [c, w] of [[SCENERY_INK, 10], [m[1], 7], [m[0], 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(18, -82); g.quadraticCurveTo(34, -98, 20, -112); g.quadraticCurveTo(10, -122, 20, -132); g.stroke(); }
        g.beginPath(); g.ellipse(23, -134, 8, 6, 0.2, 0, SCENERY_TAU); g.fillStyle = m[0]; g.fill(); phuInk(g, 1.8); phuPoly(g, [[29, -137], [40, -128], [29, -130]], '#7a5a22', 1.6); g.fillStyle = '#b8382c'; g.beginPath(); g.ellipse(21, -139, 5, 2.6, 0.2, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#1c1612'; g.beginPath(); g.arc(25, -134, 1.3, 0, SCENERY_TAU); g.fill();
    }],
    luhuong: [58, 74, (g) => {
        const m = ['#ecd691', '#a57a34', '#543a18']; for (const s of [-1, 0, 1]) phuPoly(g, [[s * 15 - 4, -20], [s * 15 + 4, -20], [s * 18 + 3, 0], [s * 18 - 3, 0]], m[1], 1.6);
        g.beginPath(); g.moveTo(-22, -42); g.quadraticCurveTo(-26, -16, 0, -14); g.quadraticCurveTo(26, -16, 22, -42); g.closePath(); g.fillStyle = phuFill(g, -22, 0, 22, 0, m[0], m[1], m[2]); g.fill(); phuInk(g, 2); phuFret(g, -17, -36, 34, 7, 'rgba(60,36,12,.8)', 1.2);
        for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 24, -40, 6, 0, SCENERY_TAU); g.strokeStyle = SCENERY_INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = m[1]; g.lineWidth = 2.6; g.stroke(); }
        phuRect(g, -25, -47, 50, 6, phuFill(g, -25, 0, 25, 0, m[0], m[1]), 1.8); g.beginPath(); g.moveTo(-20, -47); g.quadraticCurveTo(-16, -64, 0, -65); g.quadraticCurveTo(16, -64, 20, -47); g.closePath(); g.fillStyle = phuFill(g, -20, -65, 20, -47, m[0], m[1], m[2]); g.fill(); phuInk(g, 2); g.fillStyle = '#2a1a0c'; for (let i = -1; i < 2; i++) { g.beginPath(); g.ellipse(i * 9, -54, 2.6, 3.4, 0, 0, SCENERY_TAU); g.fill(); } g.beginPath(); g.arc(0, -68, 4.4, 0, SCENERY_TAU); g.fillStyle = m[0]; g.fill(); phuInk(g, 1.6);
    }],
    den: [58, 134, (g) => {
        const c = PHU_WOOD.red; phuPoly(g, [[-20, 0], [-13, -8], [13, -8], [20, 0]], c[1], 2); phuRect(g, -3.4, -70, 6.8, 62, phuFill(g, -3, 0, 3, 0, c[2], c[0]), 1.8); g.beginPath(); g.ellipse(0, -40, 7, 4, 0, 0, SCENERY_TAU); g.fillStyle = '#cf9f45'; g.fill(); phuInk(g, 1.4);
        phuPoly(g, [[-17, -70], [17, -70], [22, -112], [-22, -112]], phuFill(g, 0, -112, 0, -70, '#ffdf92', '#fff6cf', '#ffb95c'), 2); g.strokeStyle = c[0]; g.lineWidth = 2; for (const k of [-0.34, 0.34]) { g.beginPath(); g.moveTo(k * 34, -70); g.lineTo(k * 44, -112); g.stroke(); } phuCloud(g, 0, -88, 6, 'rgba(150,60,30,.75)', 1.4);
        phuPoly(g, [[-30, -111], [-24, -118], [0, -126], [24, -118], [30, -111]], phuFill(g, -30, 0, 30, 0, c[2], c[1], c[0]), 2); phuRect(g, -20, -73, 40, 5, c[1], 1.6); g.beginPath(); g.arc(0, -128, 4, 0, SCENERY_TAU); g.fillStyle = '#f0c766'; g.fill(); phuInk(g, 1.4);
        for (const s of [-1, 1]) { g.strokeStyle = '#b8382c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(s * 28, -110); g.lineTo(s * 28, -92); g.stroke(); g.beginPath(); g.arc(s * 28, -108, 2.4, 0, SCENERY_TAU); g.fillStyle = '#f0c766'; g.fill(); }
    }],
    bonsai: [98, 104, (g, r) => {
        phuPoly(g, [[-30, -18], [30, -18], [24, 0], [-24, 0]], phuFill(g, -30, 0, 30, 0, '#7fa3b5', '#3f6480'), 2); phuRect(g, -33, -23, 66, 6, '#8fb3c2', 1.8); phuFret(g, -20, -13, 40, 6, 'rgba(230,244,250,.8)', 1.1); g.beginPath(); g.ellipse(0, -23, 27, 5, 0, 0, SCENERY_TAU); g.fillStyle = '#5c6d38'; g.fill();
        for (const [c, w] of [[SCENERY_INK, 13], ['#6c452a', 9], ['#a6764a', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-6, -22); g.bezierCurveTo(-26, -44, 22, -50, 4, -76); g.stroke(); g.lineWidth = w * 0.55; g.beginPath(); g.moveTo(-2, -48); g.quadraticCurveTo(-24, -52, -30, -60); g.moveTo(8, -56); g.quadraticCurveTo(24, -54, 32, -50); g.stroke(); }
        [[-30, -64, 20], [32, -55, 18], [4, -84, 26], [-10, -74, 17]].forEach(([x, y, s]) => { g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * SCENERY_TAU, k = 1 + (i % 2) * 0.12; i ? g.lineTo(x + Math.cos(a) * s * k, y + Math.sin(a) * s * 0.52 * k) : g.moveTo(x + s, y); } g.closePath(); g.fillStyle = phuFill(g, x - s, y - s * 0.5, x + s, y + s * 0.5, '#8fb35a', '#4d7a40', '#28492e'); g.fill(); phuInk(g, 1.8); for (let i = 0; i < 12; i++) { const a = r() * 6.28, q = r() * 0.8; g.strokeStyle = 'rgba(210,232,140,.6)'; g.lineWidth = 1; const px = x + Math.cos(a) * s * q, py = y + Math.sin(a) * s * 0.4 * q; g.beginPath(); g.moveTo(px - 3, py + 2); g.lineTo(px, py - 2); g.lineTo(px + 3, py + 2); g.stroke(); } });
    }],
    cocam: [140, 66, (g, r) => {
        const c = PHU_WOOD.black; for (const s of [-1, 1]) { phuPoly(g, [[s * 40 - 5, -28], [s * 40 + 5, -28], [s * 46 + 5, 0], [s * 46 - 5, 0]], c[1], 1.8); phuPoly(g, [[s * 34 - 4, -30], [s * 34 + 4, -30], [s * 30 + 4, -6], [s * 30 - 4, -6]], c[0], 1.6); } phuRect(g, -44, -30, 88, 6, c[1], 1.8);
        g.beginPath(); g.moveTo(-66, -36); g.quadraticCurveTo(-68, -56, -56, -57); g.lineTo(18, -54); g.quadraticCurveTo(26, -50, 34, -54); g.lineTo(60, -53); g.quadraticCurveTo(68, -46, 64, -36); g.closePath(); g.fillStyle = phuFill(g, 0, -57, 0, -36, '#9a5a34', '#5a2c1a'); g.fill(); phuInk(g, 2.2); phuRect(g, -65, -37, 129, 5, '#3a1c12', 1.6);
        g.strokeStyle = 'rgba(255,242,214,.9)'; g.lineWidth = 0.8; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-58, -53 + i * 2.2); g.lineTo(56, -50 + i * 1.8); g.stroke(); } g.fillStyle = '#f7ecc8'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-48 + i * 11, -40, 1.4, 0, SCENERY_TAU); g.fill(); } phuRect(g, 44, -54, 5, 17, '#cf9f45', 1.1); g.strokeStyle = '#a8322a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(62, -36); g.quadraticCurveTo(70, -26, 65, -14); g.stroke(); void r;
    }],
    cocam_s: [44, 138, (g) => {
        const c = PHU_WOOD.black; phuPoly(g, [[-15, -26], [15, -26], [18, 0], [-18, 0]], c[0], 1.8); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-9, -20, 18, 20);
        g.beginPath(); g.moveTo(-14, -30); g.lineTo(-13, -84); g.quadraticCurveTo(-9, -90, -13, -96); g.lineTo(-11, -130); g.quadraticCurveTo(0, -138, 11, -130); g.lineTo(13, -96); g.quadraticCurveTo(9, -90, 13, -84); g.lineTo(14, -30); g.closePath(); g.fillStyle = phuFill(g, -14, 0, 14, 0, '#a8643a', '#6e3820'); g.fill(); phuInk(g, 2.2); phuRect(g, -14, -30, 28, 6, '#3a1c12', 1.6); g.strokeStyle = 'rgba(255,242,214,.9)'; g.lineWidth = 0.8; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-8 + i * 2.7, -33); g.lineTo(-6 + i * 2, -128); g.stroke(); } phuRect(g, -11, -46, 22, 5, '#cf9f45', 1.1);
    }],
    banco: [104, 66, (g, r) => {
        const c = PHU_WOOD.pale; for (const s of [-1, 1]) phuLeg(g, s * 34, -20, 19, 11, s, c); phuSlab(g, r, -28, 86, 32, 9, c); g.save(); phuPath(g, [[-40, -30], [40, -30], [34, -58], [-34, -58]]); g.clip(); g.strokeStyle = 'rgba(50,28,12,.85)'; g.lineWidth = 0.9;
        for (let i = 0; i <= 9; i++) { g.beginPath(); g.moveTo(-38 + i * 8.44, -31); g.lineTo(-32 + i * 7.1, -57); g.stroke(); const y = -31 - i * 2.9; g.beginPath(); g.moveTo(-40, y); g.lineTo(40, y); g.stroke(); } g.restore();
        for (let i = 0; i < 15; i++) { const y = -33 - Math.floor(r() * 8) * 2.9, x = (Math.floor(r() * 8) - 3.5) * 7.8; g.beginPath(); g.ellipse(x, y, 3.2, 2.1, 0, 0, SCENERY_TAU); g.fillStyle = i % 2 ? '#f7f3e6' : '#211d22'; g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 0.7; g.stroke(); }
        for (const [x, q] of [[-46, '#211d22'], [46, '#f7f3e6']]) { g.beginPath(); g.ellipse(x, -8, 9, 8, 0, 0, SCENERY_TAU); g.fillStyle = '#8f5b32'; g.fill(); phuInk(g, 1.6); g.beginPath(); g.ellipse(x, -13, 7, 3, 0, 0, SCENERY_TAU); g.fillStyle = q; g.fill(); phuInk(g, 1.1); }
    }],
    guong: [70, 112, (g) => {
        const c = PHU_WOOD.red; phuPoly(g, [[-26, 0], [-20, -10], [20, -10], [26, 0]], c[1], 2); for (const s of [-1, 1]) phuPoly(g, [[s * 16, -10], [s * 22, -10], [s * 30, -52], [s * 25, -54]], c[2], 1.8);
        g.beginPath(); g.arc(0, -70, 34, 0, SCENERY_TAU); g.fillStyle = phuFill(g, -30, -100, 30, -40, '#f4db8f', '#a57a34', '#5f431c'); g.fill(); phuInk(g, 2.4); for (let i = 0; i < 12; i++) { const a = i / 12 * SCENERY_TAU; g.beginPath(); g.arc(Math.cos(a) * 29, -70 + Math.sin(a) * 29, 2, 0, SCENERY_TAU); g.fillStyle = '#6d4a18'; g.fill(); }
        g.beginPath(); g.arc(0, -70, 24, 0, SCENERY_TAU); g.fillStyle = phuFill(g, -20, -92, 20, -48, '#f2fbff', '#a9cdd6', '#5f8b98'); g.fill(); phuInk(g, 1.8); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.6)'; phuPath(g, [[-22, -70], [4, -96], [14, -96], [-18, -60]]); g.fill(); g.restore();
    }],
    ruong: [94, 66, (g, r) => {
        const c = PHU_WOOD.red; phuRect(g, -42, -34, 84, 32, phuFill(g, 0, -34, 0, 0, c[1], c[0]), 2.4); phuGrain(g, r, -42, -34, 84, 32, 6); g.beginPath(); g.moveTo(-44, -34); g.lineTo(-40, -52); g.quadraticCurveTo(0, -66, 40, -52); g.lineTo(44, -34); g.closePath(); g.fillStyle = phuFill(g, -40, -60, 40, -34, c[2], c[1]); g.fill(); phuInk(g, 2.4);
        for (const x of [-30, 24]) { phuRect(g, x, -59, 7, 57, phuFill(g, x, 0, x + 7, 0, '#f7dd92', '#a8762c'), 1.4); } for (const x of [-42, 32]) phuPoly(g, [[x, -2], [x + 10, -2], [x + (x < 0 ? 0 : 10), -13]], '#cf9f45', 1.3); phuRect(g, -9, -41, 18, 17, '#e2b85c', 1.6); g.fillStyle = '#3a220c'; g.beginPath(); g.arc(0, -34, 3, 0, SCENERY_TAU); g.fill(); g.fillRect(-1.2, -34, 2.4, 7);
    }],
    ruong_s: [52, 76, (g, r) => { const c = PHU_WOOD.red; phuRect(g, -21, -34, 42, 32, phuFill(g, -21, 0, 21, 0, c[1], c[0]), 2.4); phuGrain(g, r, -21, -34, 42, 32, 5); g.beginPath(); g.moveTo(-23, -34); g.quadraticCurveTo(-20, -62, 0, -72); g.quadraticCurveTo(20, -62, 23, -34); g.closePath(); g.fillStyle = phuFill(g, -20, -66, 20, -34, c[2], c[1]); g.fill(); phuInk(g, 2.4); phuRect(g, -21, -37, 42, 5, '#d9ad58', 1.4); g.beginPath(); g.arc(0, -18, 6, 0.2, 2.94); g.strokeStyle = SCENERY_INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#d9ad58'; g.lineWidth = 2.6; g.stroke(); }],
    binhhoa: [92, 140, (g, r) => {
        g.beginPath(); g.moveTo(-10, -62); g.quadraticCurveTo(-7, -54, -18, -44); g.quadraticCurveTo(-28, -28, -14, 0); g.lineTo(14, 0); g.quadraticCurveTo(28, -28, 18, -44); g.quadraticCurveTo(7, -54, 10, -62); g.closePath(); g.fillStyle = phuFill(g, -24, 0, 24, 0, '#ffffff', '#dfe9ea', '#8fa9b5'); g.fill(); phuInk(g, 2.2); phuCloud(g, 0, -26, 8, '#2f5d86', 2); phuCloud(g, -4, -12, 5, '#2f5d86', 1.4); g.strokeStyle = '#2f5d86'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-19, -42); g.quadraticCurveTo(0, -37, 19, -42); g.stroke();
        const branch = (x, y, a, l, w, n) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; for (const [c, k] of [[SCENERY_INK, w + 1.6], ['#6a4630', w]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * l * 0.5, y + Math.sin(a + 0.4) * l * 0.5, ex, ey); g.stroke(); } if (n) { branch(ex, ey, a - 0.5 - r() * 0.3, l * 0.62, w * 0.6, n - 1); branch(ex, ey, a + 0.5 + r() * 0.3, l * 0.56, w * 0.6, n - 1); } for (let i = 0; i < 2; i++) { const t = 0.4 + r() * 0.6, fx = x + (ex - x) * t + (r() - 0.5) * 7, fy = y + (ey - y) * t + (r() - 0.5) * 7, s = 2 + r() * 1.4; for (let k = 0; k < 5; k++) { const b = k * 1.257 + r(); g.fillStyle = k % 2 ? '#f7b9c2' : '#e2627c'; g.beginPath(); g.arc(fx + Math.cos(b) * s, fy + Math.sin(b) * s, s * 0.86, 0, SCENERY_TAU); g.fill(); } g.fillStyle = '#ffe79a'; g.beginPath(); g.arc(fx, fy, s * 0.5, 0, SCENERY_TAU); g.fill(); } };
        branch(-1, -60, -1.95, 27, 4, 3); branch(2, -60, -1.1, 25, 3.6, 3);
    }],
    /* ---- treo vách ---- */
    tranh: [66, 116, (g) => { phuRect(g, -28, -108, 56, 96, phuFill(g, -28, 0, 28, 0, '#c9a56a', '#a37c43'), 1.8); phuLandscape(g, sceneryRand(23), -22, -98, 44, 76); g.strokeStyle = '#6d4a24'; g.lineWidth = 1.2; g.strokeRect(-22, -98, 44, 76); for (const y of [-112, -12]) { phuRect(g, -31, y, 62, 6, phuFill(g, 0, y, 0, y + 6, PHU_WOOD.red[2], PHU_WOOD.red[0]), 1.6); for (const s of [-1, 1]) phuRect(g, s * 33 - 2.5, y - 1, 5, 8, '#d9ad58', 1.1); } g.fillStyle = '#b8382c'; g.fillRect(12, -32, 6, 6); }],
    thuphap: [66, 116, (g) => { phuRect(g, -26, -108, 52, 96, phuFill(g, -26, 0, 26, 0, '#8a3a2a', '#5e2119'), 1.8); phuRect(g, -20, -99, 40, 78, '#f5ecd2', 1.2); g.fillStyle = '#1d1816'; g.font = "bold 33px 'Noto Serif TC','Noto Serif SC','SimSun',serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('靜', 0, -77); g.fillText('心', 0, -43); g.fillStyle = '#b8382c'; g.fillRect(9, -28, 7, 7); for (const y of [-112, -12]) { phuRect(g, -30, y, 60, 6, phuFill(g, 0, y, 0, y + 6, '#5a413a', '#241a1c'), 1.6); for (const s of [-1, 1]) phuRect(g, s * 32 - 2.5, y - 1, 5, 8, '#d9ad58', 1.1); } }],
    man: [150, 126, (g) => {
        phuRect(g, -72, -122, 144, 7, phuFill(g, 0, -122, 0, -115, PHU_WOOD.red[2], PHU_WOOD.red[0]), 1.8); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.beginPath(); g.moveTo(-68, -115); g.lineTo(-2, -115); g.quadraticCurveTo(-16, -72, -48, -58); g.quadraticCurveTo(-46, -30, -36, -4); g.lineTo(-70, -2); g.quadraticCurveTo(-62, -50, -68, -115); g.closePath(); g.fillStyle = phuFill(g, -70, 0, 0, 0, '#4d8f8a', '#87c2b4', '#3f7d7c'); g.fill(); phuInk(g, 2); g.strokeStyle = 'rgba(18,56,60,.5)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-62 + i * 13, -114); g.quadraticCurveTo(-56 + i * 5, -80, -54 + i * 1.6, -58); g.lineTo(-64 + i * 6, -4); g.stroke(); } g.strokeStyle = '#e2b85c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-60, -60); g.lineTo(-46, -56); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(-50, -56); g.lineTo(-47, -38); g.stroke(); g.restore(); }
        g.beginPath(); g.moveTo(-70, -115); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-70 + i * 23.3 + 11.6, -98, -70 + (i + 1) * 23.3, -115); g.closePath(); g.fillStyle = '#b05535'; g.fill(); phuInk(g, 1.6);
    }],
    dentreo: [44, 98, (g) => { g.strokeStyle = SCENERY_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-14, -92); g.quadraticCurveTo(6, -98, 4, -80); g.stroke(); g.strokeStyle = '#cf9f45'; g.lineWidth = 2.6; g.stroke(); phuRect(g, -18, -96, 6, 16, '#8a5f1f', 1.4); g.beginPath(); g.ellipse(4, -58, 17, 19, 0, 0, SCENERY_TAU); g.fillStyle = phuFill(g, 0, -78, 0, -38, '#ff8a56', '#ffd27a', '#e0502f'); g.fill(); phuInk(g, 2); g.strokeStyle = 'rgba(130,30,20,.6)'; g.lineWidth = 1.3; for (const k of [0.35, 0.72]) { g.beginPath(); g.ellipse(4, -58, 17 * k, 19, 0, 0, SCENERY_TAU); g.stroke(); } for (const y of [-79, -41]) phuRect(g, -6, y, 20, 5, '#e2b85c', 1.4); g.strokeStyle = '#b8382c'; g.lineWidth = 2.2; for (const x of [1, 4, 7]) { g.beginPath(); g.moveTo(x, -36); g.lineTo(x, -18); g.stroke(); } }],
    /* ---- trải nền: nhìn chếch từ trên, gốc ở mép dưới ---- */
    tham: [236, 132, (g, r) => phuRug(g, r, 232, 128, ['#7d231d', '#a83c2b'], '#e2b85c')],
    tham_s: [140, 212, (g, r) => phuRug(g, r, 136, 208, ['#7d231d', '#a83c2b'], '#e2b85c')],
    thamtron: [216, 128, (g) => {
        g.save(); g.translate(0, -64); g.scale(1, 0.58); const ring = (R, c, w = 1.6) => { g.beginPath(); g.arc(0, 0, R, 0, SCENERY_TAU); g.fillStyle = c; g.fill(); phuInk(g, w); };
        ring(106, '#2c4f63', 2.6); ring(98, '#e2c078'); ring(92, phuFill(g, -90, -90, 90, 90, '#4f8799', '#2b5567')); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); phuCloud(g, 0, -70, 11, '#e9f4e6', 2.4); g.restore(); } ring(48, '#e2c078'); ring(43, '#efe6cc');
        g.beginPath(); g.arc(0, 0, 36, Math.PI / 2, Math.PI * 1.5); g.arc(0, -18, 18, -Math.PI / 2, Math.PI / 2); g.arc(0, 18, 18, -Math.PI / 2, Math.PI / 2, true); g.closePath(); g.fillStyle = '#26333c'; g.fill(); g.beginPath(); g.arc(0, 0, 36, 0, SCENERY_TAU); phuInk(g, 2.4); g.fillStyle = '#efe6cc'; g.beginPath(); g.arc(0, 18, 5, 0, SCENERY_TAU); g.fill(); g.fillStyle = '#26333c'; g.beginPath(); g.arc(0, -18, 5, 0, SCENERY_TAU); g.fill(); g.restore();
    }],
    chieu: [152, 78, (g) => { phuPoly(g, [[-72, -2], [72, -2], [66, -74], [-66, -74]], phuFill(g, -72, -74, 72, 0, '#e3cd8e', '#b8975a'), 2); g.save(); phuPath(g, [[-72, -2], [72, -2], [66, -74], [-66, -74]]); g.clip(); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(98,68,30,.32)' : 'rgba(255,246,206,.34)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-74, -2 - i * 2.9); g.lineTo(74, -2 - i * 2.9); g.stroke(); } g.fillStyle = '#7a3526'; g.fillRect(-74, -10, 148, 5); g.fillRect(-74, -72, 148, 4); g.restore(); }],
    bodoan: [84, 46, (g) => { for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(0, -14 - k * 5, 38 - k * 1.5, 13, 0, 0, SCENERY_TAU); g.fillStyle = phuFill(g, -38, 0, 38, 0, '#edd292', '#b88d48', '#7d5a28'); g.fill(); phuInk(g, 1.7); } for (let i = 0; i < 26; i++) { const a = i / 26 * SCENERY_TAU; g.strokeStyle = 'rgba(94,62,24,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(Math.cos(a) * 12, -24 + Math.sin(a) * 4); g.quadraticCurveTo(Math.cos(a + 0.24) * 24, -24 + Math.sin(a + 0.24) * 9, Math.cos(a + 0.3) * 35, -24 + Math.sin(a + 0.3) * 12); g.stroke(); } g.beginPath(); g.ellipse(0, -24, 12, 4.4, 0, 0, SCENERY_TAU); g.fillStyle = '#a8432e'; g.fill(); phuInk(g, 1.4); }]
};
/* Thảm chữ nhật: viền hồi văn vàng, mây cuộn, đóa sen giữa */
function phuRug(g, r, w, h, c, gold) {
    const x = -w / 2, y = -h - 2; for (let i = 0; i < w / 7; i++) for (const yy of [y - 1, y + h]) { g.strokeStyle = '#d9c08a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 4 + i * 7, yy); g.lineTo(x + 4 + i * 7 + (r() - 0.5) * 2, yy + 4); g.stroke(); }
    phuRect(g, x, y + 3, w, h - 5, phuFill(g, x, y, x + w, y + h, c[1], c[0]), 2.4); g.strokeStyle = gold; g.lineWidth = 2; g.strokeRect(x + 6, y + 9, w - 12, h - 17); g.strokeRect(x + 19, y + 21, w - 38, h - 41); phuFret(g, x + 10, y + 11, w - 20, 7, gold, 1.4); phuFret(g, x + 10, y + h - 18, w - 20, 7, gold, 1.4);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) phuCloud(g, sx * (w / 2 - 40), y + h / 2 + sy * (h / 2 - 34), 9, gold, 1.7);
    g.save(); g.translate(0, y + h / 2); g.scale(1, 0.62); for (const [n, l, col] of [[12, 34, gold], [8, 25, '#f2dcae'], [6, 15, c[0]]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * SCENERY_TAU); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(9, -l * 0.6, 0, -l); g.quadraticCurveTo(-9, -l * 0.6, 0, 0); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(70,20,14,.7)'; g.lineWidth = 1.2; g.stroke(); g.restore(); } g.restore();
}
Object.entries(PHU_ART).forEach(([k, [w, h, draw]]) => { SCENERY_PAINT[`phu_${k}`] = { ratio: h / w, brush: 0.22, draw(g, r) { g.scale(100 / w, 100 / w); draw(g, r); } }; });

/* Danh mục. w, d: chỗ chiếm trên nền; art: tên nét vẽ ở trên hoặc loại ảnh của bản đồ; aw: bề ngang ảnh.
   flat: trải nền, đi lên được; wall: treo vách; lit: tỏa sáng; buff: phần tu vi; side: có hình nhìn từ cạnh bên.
   buy: giá theo mốc linh thạch của cảnh giới; mats: chế bằng nguyên liệu của Giới đang ở; drop: chỉ nhặt được trong bảo rương và từ yêu vương */
const PHU_DO = {
    anthu: { name: 'Án thư gỗ trắc', nhom: 'ban', w: 130, d: 40, side: true, buy: 6 },
    giuong: { name: 'Giường ngọc hàn', nhom: 'ban', w: 178, d: 62, side: true, buff: 0.03, mats: 60 },
    ban_da: { name: 'Bàn đá mài', nhom: 'ban', art: 'table', aw: 136, w: 120, d: 62, buy: 5 },
    banco: { name: 'Bàn cờ vây', nhom: 'ban', w: 92, d: 38, buy: 5 },
    cocam: { name: 'Cổ cầm Tiêu Vĩ', nhom: 'ban', w: 128, d: 28, side: true, buy: 9 },
    giasach: { name: 'Giá sách', nhom: 'ban', w: 106, d: 28, side: true, buy: 8 },
    ruong: { name: 'Rương gỗ sơn', nhom: 'ban', w: 86, d: 34, side: true, buy: 4 },
    binhphong: { name: 'Bình phong sơn thủy', nhom: 'ban', w: 176, d: 18, side: true, buy: 10 },
    giakiem: { name: 'Giá kiếm', nhom: 'khi', w: 112, d: 24, side: true, mats: 20 },
    dan_lo: { name: 'Đan lô đồng xanh', nhom: 'khi', art: 'ding', aw: 128, w: 96, d: 44, lit: '255,150,70', mats: 40 },
    luhuong: { name: 'Lư hương', nhom: 'khi', w: 46, d: 26, buff: 0.01, smoke: true, buy: 5 },
    tienhac: { name: 'Tượng tiên hạc', nhom: 'khi', w: 60, d: 30, mats: 25 },
    guong: { name: 'Gương đồng chiếu tâm', nhom: 'khi', w: 58, d: 26, buy: 7 },
    co_kiem: { name: 'Cổ kiếm cắm đá', nhom: 'khi', art: 'sword', aw: 52, w: 46, d: 28, drop: true },
    bia: { name: 'Bia khắc kinh', nhom: 'khi', art: 'stele', aw: 78, w: 74, d: 34, drop: true },
    tinh_thach: { name: 'Tụ linh tinh thạch', nhom: 'khi', art: 'crystal', aw: 104, w: 88, d: 46, buff: 0.02, lit: '120,206,255', mats: 30 },
    dai_sen: { name: 'Đài sen ngưng quang', nhom: 'khi', art: 'lotusbig', aw: 116, w: 92, d: 40, buff: 0.02, lit: '255,220,130', drop: true },
    toa_bang: { name: 'Hàn băng bảo tọa', nhom: 'khi', art: 'icespire', aw: 210, w: 176, d: 54, lit: '120,206,255', drop: true },
    den: { name: 'Đèn cung đình', nhom: 'den', w: 38, d: 22, lit: '255,190,100', buy: 3 },
    den_da: { name: 'Đèn đá', nhom: 'den', art: 'lantern', aw: 66, w: 52, d: 34, lit: '255,176,84', buy: 2 },
    dentreo: { name: 'Lồng đèn treo vách', nhom: 'den', w: 44, d: 10, wall: 26, lit: '255,150,80', buy: 2 },
    binhhoa: { name: 'Bình sứ cắm mai', nhom: 'cay', w: 44, d: 26, buy: 4 },
    bonsai: { name: 'Bồn tùng', nhom: 'cay', w: 66, d: 28, buy: 4 },
    truc: { name: 'Khóm trúc', nhom: 'cay', art: 'bamboo', aw: 104, w: 74, d: 36, buy: 3 },
    duong_xi: { name: 'Dương xỉ', nhom: 'cay', art: 'fern', aw: 78, w: 54, d: 28, buy: 1 },
    dao_hoa: { name: 'Cây đào nở quanh năm', nhom: 'cay', art: 'plum', aw: 196, w: 70, d: 40, mats: 35 },
    tu_dang: { name: 'Tử đằng linh thụ', nhom: 'cay', art: 'spirittree', aw: 214, w: 84, d: 44, buff: 0.02, lit: '196,160,255', drop: true },
    chum: { name: 'Chum rượu ủ', nhom: 'cay', art: 'pot', aw: 50, w: 44, d: 30, buy: 1 },
    gia_son: { name: 'Giả sơn', nhom: 'cay', art: 'crag', aw: 132, w: 116, d: 46, buy: 5 },
    thac: { name: 'Thác nước trong hang', nhom: 'cay', art: 'waterfall', aw: 164, w: 144, d: 66, mats: 45 },
    ao_sen: { name: 'Ao sen', nhom: 'cay', pond: true, w: 236, d: 150, buff: 0.02, mats: 50 },
    tranh: { name: 'Tranh thủy mặc', nhom: 'vach', w: 64, d: 10, wall: 20, buy: 4 },
    thuphap: { name: 'Thư pháp Tĩnh Tâm', nhom: 'vach', w: 64, d: 10, wall: 20, buy: 4 },
    man: { name: 'Màn trướng', nhom: 'vach', w: 148, d: 12, wall: 2, buy: 5 },
    tham: { name: 'Thảm gấm hoa sen', nhom: 'tham', w: 232, d: 128, flat: true, side: true, buy: 7 },
    thamtron: { name: 'Thảm Thái Cực', nhom: 'tham', w: 212, d: 124, flat: true, buy: 7 },
    chieu: { name: 'Chiếu cói', nhom: 'tham', w: 144, d: 74, flat: true, buy: 1 },
    bodoan: { name: 'Bồ đoàn', nhom: 'tham', w: 78, d: 36, flat: true, buff: 0.02, buy: 2 }
};
const PHU_NHOM = { ban: 'Bàn tủ', khi: 'Pháp khí', den: 'Đèn', cay: 'Cây, đá, nước', vach: 'Treo vách', tham: 'Thảm, chiếu' };

/* Nền và vách: from là bậc động phủ được dùng sẵn, chưa tới bậc thì mua */
const PHU_NEN = {
    dat: { name: 'Đất nện', from: 0, tile: 'dirt', ramp: ['#4a3a2a', '#7c6447', '#a58a63'], world: 620 },
    da: { name: 'Đá lát', from: 1, buy: 10, tile: 'flag', ramp: ['#3f3f42', '#77756e', '#a8a292'], world: 520 },
    go: { name: 'Ván tùng', from: 2, buy: 25, plank: ['#5b3820', '#7b4f2d', '#93633a'] },
    ngoc: { name: 'Bạch ngọc', from: 3, buy: 60, slab: ['#86a698', '#9dbaab', '#b4ccbd'], line: '#57796a' },
    sao: { name: 'Tinh sa', from: 4, buy: 150, tile: 'ice', ramp: ['#141433', '#2b2c5e', '#575a9c'], world: 700, star: true }
};
const PHU_VACH = {
    tho: { name: 'Đá thô', from: 0, ramp: ['#2b2724', '#5e564c', '#8d8272'] },
    mai: { name: 'Đá mài khắc vân', from: 1, buy: 10, ramp: ['#33343a', '#6b6c70', '#989891'], carve: '#cfc7ae' },
    go: { name: 'Gỗ chạm', from: 2, buy: 25, ramp: ['#2b2220', '#544740', '#7d6c5e'], wood: ['#4c2a18', '#74452a', '#94603a'] },
    ngoc: { name: 'Thanh ngọc', from: 3, buy: 60, ramp: ['#1f3a38', '#4a7a70', '#8cb8a4'], carve: '#e8f6dc', jade: true },
    tinh: { name: 'Tinh vân', from: 4, buy: 150, ramp: ['#16142e', '#37346a', '#6d68ac'], carve: '#cfd0ff', star: true }
};

/* Kích thước của một món theo hướng xoay: 0 trước, 1 cạnh, 2 trước lật, 3 cạnh lật */
function phuItemBox(item) {
    const e = PHU_DO[item.k], turn = item.r % 2 && e.side;
    if (!turn) return { w: e.w, d: e.d };
    return item.k === 'tham' ? { w: 136, d: 208 } : { w: Math.max(34, e.d * 0.9), d: Math.min(96, e.w * 0.52) };
}

/* Hình của một món: loại nét vẽ, bề ngang ảnh, có lật không */
function phuItemArt(item) {
    const e = PHU_DO[item.k], side = item.r % 2 && e.side, name = `phu_${item.k}${side ? '_s' : ''}`;
    if (e.pond) return null;
    if (e.art) return { kind: e.art, w: e.aw, flip: item.r % 2 === 1 };
    return { kind: name, w: PHU_ART[name.slice(4)][0], flip: item.r > 1 || (!e.side && item.r % 2 === 1) };
}

/* Mỗi loại tính một lần, nhiều nhất PHU_RATE.item: có ba món là đủ, khỏi phải xếp theo công thức */
function phuItemBonus(items) {
    const kinds = new Set((items || []).map(i => i.k));
    return Math.min(PHU_RATE.item, [...kinds].reduce((s, k) => s + (PHU_DO[k]?.buff || 0), 0));
}
