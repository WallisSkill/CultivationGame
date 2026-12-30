/* ===========================================================
   MÀN TUYỆT KỸ — mỗi lối đánh của chiêu R là một màn riêng từ bầu trời, bố cục, chuyển động tới cách kết.
   Không còn phần chung nào ngoài vạch ranh giới vùng đánh. SangFx gọi vào khi chiêu tới hồi trút (seal).
   Mỗi màn: troi (màu trời phủ xuống), ground (dưới chân người), over (trên cùng). Gốc toạ độ là tâm vùng đánh.
     m.s giây từ lúc màn mở · m.T dài đoạn trút · m.f 0..1 đoạn giáng · m.t giây sau khi trúng (chưa trúng: -1) · m.v biến thể 0..4 theo bộ chiêu
=========================================================== */
const TuyetFx = (() => {
    const TAU = Math.PI * 2, SQ = 0.58, K = LinhKhi;
    const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, out = k => 1 - (1 - clamp(k)) ** 3, into = k => clamp(k) ** 2;
    const back = k => { k = clamp(k) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
    const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
    const he = el => K.he(el), rgba = K.rgba;
    const glow = (g, el, x, y, w, h, a, rot = 0) => K.veSang(g, K.quang(el), x, y, w, h, rot, a);
    const star = (g, el, x, y, s, a, rot = 0) => K.veSang(g, K.sao(el), x, y, s, s, rot, a);
    const add = (g, run) => { g.save(); g.globalCompositeOperation = 'lighter'; run(); g.restore(); };
    /* Nét sáng: quầng màu ngoài, lõi trắng trong */
    function neon(g, path, w, color, a, core = '#ffffff') {
        if (a <= 0.02 || w <= 0) return;
        add(g, () => {
            g.lineCap = g.lineJoin = 'round';
            for (const [k, c, al] of [[3.4, color, 0.18], [1.8, color, 0.45], [0.7, core, 1]]) { g.globalAlpha = clamp(a * al); g.lineWidth = w * k; g.strokeStyle = c; g.beginPath(); path(g); g.stroke(); }
        });
    }
    const oval = (x, y, r, sq = SQ, a0 = 0, a1 = TAU) => g => { g.moveTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r * sq); g.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, r * sq), 0, a0, a1); };
    const seg = (...p) => g => p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    function beam(g, color, x, y, w, h, a) {
        if (a <= 0.02) return;
        add(g, () => { for (const [k, c, al] of [[1, color, 0.4], [0.45, color, 0.7], [0.16, '#ffffff', 1]]) { const q = g.createLinearGradient(x - w * k, 0, x + w * k, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = clamp(a * al); g.fillStyle = q; g.fillRect(x - w * k, y - h, w * 2 * k, h); } });
    }
    const petal = (g, len, w) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -w, len * 0.78, -w * 0.9, len, 0); g.bezierCurveTo(len * 0.78, w * 0.9, len * 0.3, w, 0, 0); g.closePath(); };

    const v0 = h => h * 0.26;

    /* ================================================================ mười hai màn */
    const MAN = {
        /* 1. Trút mưa: cổng trời nứt ngang, kiếm vũ xiên xuống cắm đầy đất rồi nổ lan từ ngoài vào tâm */
        mua: {
            troi: ['#0a1440', 0.74],
            spot(m, i) { const a = rnd(i, 1) * TAU, d = Math.sqrt(rnd(i, 2)); return [Math.cos(a) * d * m.R * 0.98, Math.sin(a) * d * m.R * 0.98 * SQ, d, (0.05 + rnd(i, 3) * 0.86) * m.T]; },
            n: m => (m.light ? 64 : 26),
            ground(g, m) {
                for (let i = 0; i < this.n(m); i++) {
                    const [x, y, d, at] = this.spot(m, i), k = m.s - at - 0.2; if (k < 0) continue;
                    const boom = m.t >= 0 ? m.t - (1 - d) * 0.3 : -1;
                    if (boom < 0) K.ve(g, m.set, m.E[i % m.E.length], x, y + 6, Math.PI / 2 - m.side * 0.28, 84, 1);
                    if (k < 0.4) neon(g, oval(x, y, 8 + 44 * out(k / 0.4)), 2, he(m.el).glow, 1 - k / 0.4);
                }
            },
            over(g, m) {
                const open = out(m.s / 0.3) * (m.t < 0 ? 1 : 1 - clamp(m.t / 0.4)), y = -345, w = m.R * 2.1 * open, C = he(m.el);
                if (open > 0.02) {
                    g.save(); g.globalAlpha *= open; g.fillStyle = '#050818'; g.beginPath(); g.moveTo(-w, y); for (let i = 1; i < 14; i++) g.lineTo(-w + w * 2 * i / 14, y - (18 + rnd(i, 9) * 34) * Math.sin(i / 14 * Math.PI)); g.lineTo(w, y); for (let i = 13; i > 0; i--) g.lineTo(-w + w * 2 * i / 14, y + (18 + rnd(i, 4) * 34) * Math.sin(i / 14 * Math.PI)); g.closePath(); g.shadowColor = C.glow; g.shadowBlur = 40; g.fill(); g.lineWidth = 4; g.strokeStyle = C.hot; g.stroke(); g.restore();
                    glow(g, m.el, 0, y, w * 2.4, 170, open * 0.55);
                }
                for (let i = 0; i < this.n(m); i++) {
                    const [x, ey, d, at] = this.spot(m, i), k = (m.s - at) / 0.2, a = Math.PI / 2 - m.side * 0.28, el = m.E[i % m.E.length];
                    if (k > 0 && k < 1) { const L = 470 * (1 - k); K.veVet(g, el, x - Math.cos(a) * L, ey - Math.sin(a) * L, a, 280, 26, 1); K.ve(g, m.set, el, x - Math.cos(a) * L, ey - Math.sin(a) * L, a, 100, 1); }
                    const b = m.t >= 0 ? (m.t - (1 - d) * 0.3) / 0.3 : -1;
                    if (b >= 0 && b < 1) { beam(g, he(el).glow, x, ey + 6, 26 * (1 - b), 190 * out(b * 2), 1 - b); star(g, el, x, ey - 12, 120 * out(b), 1 - b, i); }
                }
            }
        },
        /* 2. Cuộn xoáy: vòi rồng dựng đứng từ đất lên trời, binh khí cuốn theo từng tầng, thắt lại thành một sợi rồi bắn vút lên */
        xoay: {
            troi: ['#04262b', 0.74],
            wide(m, k) { return m.R * (0.16 + 1.0 * k ** 1.5) * out(m.s / 0.4) * (1 - 0.9 * into(m.f)) * (m.t < 0 ? 1 : 0); },
            ground(g, m) { for (let i = 0; i < 4; i++) { const q = 1 - (m.s * 1.7 + i / 4) % 1; neon(g, oval(0, 0, m.R * 1.1 * q), 3, he(m.el).glow, (m.t < 0 ? 1 : 0) * (1 - q) * 1.2); } },
            over(g, m) {
                const C = he(m.el), N = m.light ? 22 : 12, H = 385;
                if (m.t < 0) {
                    for (let i = N; i >= 0; i--) {
                        const k = i / N, w = this.wide(m, k), y = -k * H * out(m.s / 0.35), x = Math.sin(m.s * 3 + k * 4) * 26 * k * m.side, a = m.side * (m.s * (9 - k * 4) + i * 0.7);
                        g.save(); g.globalAlpha *= 0.34; g.fillStyle = C.deep; g.beginPath(); g.ellipse(x, y, Math.max(1, w), Math.max(1, w * 0.3), 0, 0, TAU); g.fill(); g.restore();
                        neon(g, oval(x, y, w, 0.3, a, a + 2.3), 4.4, C.glow, 0.85); neon(g, oval(x, y, w * 0.92, 0.3, a + 3.2, a + 4.6), 2.6, C.body, 0.7);
                    }
                    for (let i = 0; i < 14; i++) { const k = (i / 14 + m.s * 0.35) % 1, w = this.wide(m, k) * 1.04, a = m.side * m.s * 8 + i * 2.4, x = Math.cos(a) * w + Math.sin(m.s * 3 + k * 4) * 26 * k * m.side, y = -k * H + Math.sin(a) * w * 0.3; K.ve(g, m.set, m.E[i % m.E.length], x, y, Math.atan2(Math.cos(a) * 0.3 * m.side, -Math.sin(a) * m.side), 86, Math.sin(a) < 0 ? 0.55 : 1); }
                    return;
                }
                const k = m.t / 0.7; if (k >= 1) return;
                beam(g, C.glow, 0, 20, 90 * (1 - k) + 8, 1100, 1 - k);
                for (let i = 0; i < 7; i++) { const q = clamp(k * 1.5 - i * 0.1); if (q > 0 && q < 1) neon(g, oval(0, -i * 95 * out(k * 1.4), m.R * (0.3 + 1.1 * out(q)) * (1 - i * 0.09), 0.34), 7 * (1 - q), C.glow, 1 - q); }
            }
        },
        /* 3. Giáng trấn: một phương ấn đá khổng lồ hạ dần, ba lần ép không khí, rồi sập xuống in hẳn hình vuông vào đất */
        giang: {
            troi: ['#2a1608', 0.74],
            box(m) { const press = m.s / m.T, step = Math.floor(clamp(press) * 3) / 3, sink = out((press * 3 - Math.floor(clamp(press) * 3)) / 0.3), y = m.t >= 0 ? 0 : lerp(-265 + 55 * (step * 3 + sink - 1), 0, into(m.f)) - 420 * (1 - out(m.s / 0.35)); return { y, w: m.R * 0.86, h: m.R * 0.72 }; },
            ground(g, m) {
                const { w } = this.box(m), k = m.t < 0 ? 0.35 + 0.65 * m.f : 1, C = he(m.el), d = w * 0.52, a = m.t < 0 ? 1 : 1 - clamp((m.t - 0.45) / 0.45), sq = q => g2 => { g2.moveTo(-w * q, -d * q); g2.lineTo(w * q, -d * q); g2.lineTo(w * q * 1.12, d * q); g2.lineTo(-w * q * 1.12, d * q); g2.closePath(); };
                g.save(); g.globalAlpha *= 0.6 * k * a; g.fillStyle = '#0c0502'; g.beginPath(); sq(1.04)(g); g.fill(); g.restore();
                for (let i = 0; i < 3; i++) { const q = (m.s - (i + 0.15) * m.T / 3) / 0.45; if (q > 0 && q < 1 && m.t < 0) neon(g, sq(0.6 + 0.9 * out(q)), 5 * (1 - q), C.glow, 1 - q); }
                if (m.t >= 0) { const q = clamp(m.t / 0.5); neon(g, sq(1 + 0.75 * out(q)), 10 * (1 - q), C.glow, 1 - q); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + 0.2, r0 = w * 1.05, r1 = r0 + m.R * 0.75 * out(m.t / 0.16) * (0.6 + rnd(i, 5) * 0.6); neon(g, seg([Math.cos(an) * r0, Math.sin(an) * r0 * SQ], [Math.cos(an + 0.1) * lerp(r0, r1, 0.5), Math.sin(an + 0.1) * lerp(r0, r1, 0.5) * SQ], [Math.cos(an - 0.04) * r1, Math.sin(an - 0.04) * r1 * SQ]), 4, C.glow, a); } }
            },
            over(g, m) {
                const { y, w, h } = this.box(m), C = he(m.el), a = m.t < 0 ? clamp(m.s / 0.15) : 1 - clamp((m.t - 0.4) / 0.35), jolt = m.t >= 0 ? Math.sin(m.t * 60) * 7 * (1 - clamp(m.t / 0.3)) : 0, d = w * 0.52;
                if (a <= 0.02) return;
                if (m.t >= 0) for (let i = 0; i < 16; i++) { const k = clamp(m.t / 0.7), q = i / 15 * 2 - 1; glow(g, 'Thổ', q * (w + 150 * out(k)), d - 10 - 60 * k * rnd(i, 3), 150 * (0.5 + k), 90 * (0.5 + k), (1 - k) * 0.5); }
                g.save(); g.translate(0, y + jolt); g.globalAlpha *= a; g.lineJoin = 'round';
                const X = w * 1.06, face = g.createLinearGradient(0, d - h, 0, d); face.addColorStop(0, C.body); face.addColorStop(0.35, C.deep); face.addColorStop(1, C.ink);
                g.shadowColor = C.glow; g.shadowBlur = 34; g.fillStyle = face; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-X, d - h); g.lineTo(X, d - h); g.lineTo(X, d); g.lineTo(-X, d); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke();
                const top = g.createLinearGradient(0, -d - h, 0, d - h); top.addColorStop(0, C.deep); top.addColorStop(1, C.hot); g.fillStyle = top; g.beginPath(); g.moveTo(-w * 0.9, -d - h + 30); g.lineTo(w * 0.9, -d - h + 30); g.lineTo(X, d - h); g.lineTo(-X, d - h); g.closePath(); g.fill(); g.stroke();
                /* Núm ấn hình núi, hoa văn hồi khắc chìm phát sáng */
                const kn = g.createLinearGradient(0, -h - 120, 0, -h + 20); kn.addColorStop(0, C.hot); kn.addColorStop(1, C.deep); g.fillStyle = kn; g.beginPath(); g.moveTo(-w * 0.52, -h + 22); g.lineTo(-w * 0.3, -h - 44); g.lineTo(-w * 0.15, -h - 24); g.lineTo(0, -h - 96); g.lineTo(w * 0.17, -h - 34); g.lineTo(w * 0.32, -h - 54); g.lineTo(w * 0.52, -h + 22); g.closePath(); g.fill(); g.stroke();
                const cy = d - h / 2, lit = 0.55 + 0.45 * Math.sin(m.s * 9);
                for (const q of [0.88, 0.72]) neon(g, z => z.rect(-X * q, cy - h * 0.5 * q, X * 2 * q, h * q), 3, C.glow, lit);
                neon(g, z => { for (const sx of [-1, 1]) { const u = X * 0.56 * sx, v = h * 0.24; z.moveTo(u, cy - v); z.lineTo(u, cy + v); z.lineTo(u * 0.3, cy + v); z.lineTo(u * 0.3, cy - v * 0.3); z.lineTo(u * 0.68, cy - v * 0.3); z.lineTo(u * 0.68, cy + v * 0.4); } z.moveTo(0, cy - v0(h)); z.lineTo(X * 0.12, cy); z.lineTo(0, cy + v0(h)); z.lineTo(-X * 0.12, cy); z.closePath(); }, 3.4, C.glow, lit);
                g.restore();
            }
        },
        /* 4. Chém xuyên: trời đất tối sầm, từng vạch sáng mảnh như sợi tóc xẻ ngang màn hình, đứng im, rồi không gian vỡ như gương */
        tram: {
            troi: ['#000000', 0.86], sau: 0.1,
            ground(g, m) { if (m.t < 0) glow(g, m.el, 0, 0, m.R * 2, m.R * 1.1, 0.25 * clamp(m.s / 0.3)); },
            over(g, m) {
                const n = 9, C = he(m.el), L = 1250;
                for (let i = 0; i < n; i++) {
                    const at = i / n * m.T * 0.95, k = (m.s - at) / 0.09, a = (i * 0.72 + m.v * 0.5 + rnd(i, 2) * 0.4) % Math.PI, off = (rnd(i, 6) - 0.5) * m.R * 0.9, x = -Math.sin(a) * off, y = -30 + Math.cos(a) * off * 0.7;
                    if (k <= 0) continue;
                    const e = out(k), dir = i % 2 ? 1 : -1, x0 = x - Math.cos(a) * L * dir, y0 = y - Math.sin(a) * L * dir * 0.8, x1 = lerp(x0, x + Math.cos(a) * L * dir, e), y1 = lerp(y0, y + Math.sin(a) * L * dir * 0.8, e), fade = m.t < 0 ? 1 : 1 - clamp(m.t / 0.22), fat = m.t < 0 ? (k < 3 ? 7 - k * 1.7 : 1.6 + m.f * 2) : 4 + 26 * out(m.t / 0.2);
                    neon(g, seg([x0, y0], [x1, y1]), fat, i % 3 ? C.glow : he(m.E[i % m.E.length]).glow, fade);
                    if (k < 1.4) star(g, m.el, x1, y1, 150, 1);
                }
                if (m.t < 0) return;
                const k = clamp(m.t / 0.75);
                g.save(); g.lineJoin = 'round';
                for (let i = 0; i < (m.light ? 34 : 18); i++) {
                    const a = rnd(i, 1) * TAU, d = m.R * (0.15 + rnd(i, 2) * 0.9), go = 1 + 1.5 * out(k), s = 26 + rnd(i, 3) * 66, x = Math.cos(a) * d * go, y = -30 + Math.sin(a) * d * 0.75 * go + 160 * k * k, r = rnd(i, 4) * TAU + k * 2.6 * (i % 2 ? 1 : -1);
                    g.save(); g.translate(x, y); g.rotate(r); g.globalAlpha *= 1 - k; g.beginPath(); g.moveTo(-s, -s * 0.2); g.lineTo(s * 0.4, -s * 0.8); g.lineTo(s * 0.9, s * 0.5); g.closePath(); const q = g.createLinearGradient(-s, -s, s, s); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(0.45, rgba(C.glow, 0.25)); q.addColorStop(1, 'rgba(10,10,30,.55)'); g.fillStyle = q; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.stroke(); g.restore();
                }
                g.restore();
            }
        },
        /* 5. Pháp tướng: thân ảnh sáu tay đứng sừng sững sau mục tiêu, sáu món binh khí thay nhau bổ, cuối cùng một bàn tay trời úp xuống */
        tuong: {
            troi: ['#3a2404', 0.74],
            ground(g, m) {
                figure(g, m, 5, 0, -30, clamp(m.s / 0.3) * (m.t < 0 ? 1 : 1 - clamp((m.t - 0.3) / 0.35)));
                if (m.t >= 0) { g.save(); g.scale(1, SQ); g.globalAlpha *= 1 - clamp((m.t - 0.55) / 0.35); g.shadowColor = he(m.el).glow; g.shadowBlur = 26; hand(g, m.R * 1.12, [[18, he(m.el).glow]], '#1c0c02'); g.restore(); }
            },
            over(g, m) {
                const C = he(m.el);
                if (m.t < 0) for (let i = 0; i < 6; i++) {
                    const sd = i % 2 ? 1 : -1, row = i >> 1, el = m.E[i % m.E.length], hx = sd * (78 + row * 34), hy = -300 + row * 62, rest = -Math.PI / 2 + sd * (0.35 + row * 0.42), at = (0.16 + i * 0.13) * m.T, k = clamp((m.s - at) / 0.22), up = clamp((m.s - at - 0.26) / 0.25), hitA = Math.atan2(20 - hy, -hx * 0.4), sw = into(k) * (1 - up);
                    let d = hitA - rest; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
                    const an = rest + d * sw, len = 250, al = out(m.s / 0.35) * (1 - clamp(m.f * 1.6));
                    if (k > 0 && k < 1) K.veSang(g, K.trang(el), hx, hy, 560, 560, an, 0.8 * k);
                    K.ve(g, m.set, el, hx + Math.cos(an) * len, hy + Math.sin(an) * len, an, len, al);
                    if (k >= 1 && up < 0.6) star(g, el, hx * 0.3, 0, 170 * (1 - up), 1 - up);
                }
                if (m.f > 0 || m.t >= 0) {
                    const y = m.t < 0 ? -760 * (1 - into(m.f)) : 0, a = m.t < 0 ? 0.95 : 0.95 - out(m.t / 0.35); if (a <= 0.02) return;
                    g.save(); g.translate(0, y - 24); g.scale(1, lerp(0.95, SQ, m.t < 0 ? m.f : 1)); g.globalAlpha *= a; const q = g.createRadialGradient(0, 0, 10, 0, 0, m.R * 1.3); q.addColorStop(0, '#ffffff'); q.addColorStop(0.4, C.body); q.addColorStop(1, C.deep); g.shadowColor = C.glow; g.shadowBlur = 50; hand(g, m.R * 1.12, [[18, C.deep], [7, C.hot]], q);
                    star(g, m.el, 0, m.R * 0.12, m.R * 0.7, 0.9, m.s); g.restore();
                }
            }
        },
        /* 6. Khai liên: đoá sen khổng lồ ba tầng cánh nở bừng dưới chân địch, khép thành búp, rồi tung thành mưa cánh hoa */
        sen: {
            troi: ['#2c0a30', 0.74],
            draw(g, m, front) {
                const open = back((m.s - 0.05) / 0.5) * (1 - 0.86 * into(m.f)), a = m.t < 0 ? 1 : 1 - clamp(m.t / 0.12); if (a <= 0.02 || m.s < 0.05) return;
                [[12, 1.18, 0.3, 0.05], [10, 0.92, 0.3, 0.42], [8, 0.6, 0.32, 0.85]].forEach(([n, len, wide, up], r) => {
                    const k = clamp(open - 0) * out((m.s - r * 0.16) / 0.4), el = m.E[r % m.E.length], C = he(r ? el : m.el);
                    const list = Array.from({ length: n }, (_, i) => (i + r * 0.5) / n * TAU + m.s * 0.25 * m.side).filter(q => Math.sin(q) > 0 === front).sort((p, q) => Math.sin(p) - Math.sin(q));
                    list.forEach(q => {
                        const L = m.R * len, tilt = 1 - 0.9 * k * (1 - up * 0.55), tx = Math.cos(q) * L * k, ty = Math.sin(q) * L * k * SQ - L * tilt * 0.95, an = Math.atan2(ty, tx), dist = Math.hypot(tx, ty);
                        g.save(); g.rotate(an); g.globalAlpha *= a * 0.93; petal(g, dist, m.R * wide * (0.75 + 0.25 * k)); const c = g.createLinearGradient(0, 0, dist, 0); c.addColorStop(0, C.hot); c.addColorStop(0.45, '#ffb7e0'); c.addColorStop(1, r === 0 ? '#e2489c' : '#ff86c4'); g.fillStyle = c; g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#7a1656'; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.moveTo(dist * 0.12, 0); g.lineTo(dist * 0.85, 0); g.stroke(); g.restore();
                    });
                });
            },
            ground(g, m) { neon(g, oval(0, 0, m.R * 1.12 * out(m.s / 0.4)), 3, '#ff8fd0', m.t < 0 ? 0.8 : 1 - m.t * 2); this.draw(g, m, false); },
            over(g, m) {
                this.draw(g, m, true);
                if (m.t < 0) { glow(g, m.el, 0, -30, 190 + 60 * Math.sin(m.s * 12), 190, out(m.s / 0.5) * 0.9); beam(g, '#ffc4ea', 0, 0, 60, 420, out((m.s - 0.3) / 0.4) * 0.5 * (1 - m.f)); return; }
                const k = clamp(m.t / 0.9); glow(g, m.el, 0, -40, 700 * out(k * 2), 460 * out(k * 2), (1 - k) ** 2);
                for (let i = 0; i < (m.light ? 54 : 26); i++) { const a = rnd(i, 1) * TAU, d = m.R * 1.9 * out(k) * (0.25 + rnd(i, 2)), x = Math.cos(a) * d + Math.sin(k * 7 + i) * 18, y = -40 + Math.sin(a) * d * SQ - 170 * Math.sin(k * Math.PI) * rnd(i, 3) + 60 * k, s = 26 + 26 * rnd(i, 4); g.save(); g.translate(x, y); g.rotate(i + k * 6 * (i % 2 ? 1 : -1)); g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(k * 8 + i))); g.globalAlpha *= 1 - k; petal(g, s, s * 0.38); g.fillStyle = i % 3 ? '#ff9ed2' : he(m.E[i % m.E.length]).body; g.fill(); g.restore(); }
            }
        },
        /* 7. Du long: rồng thật bay ra từ mây dông, cuộn quanh mục tiêu, gầm rồi xé trời bay lên */
        long: {
            troi: ['#12102a', 0.74],
            ready(m) {
                const b = m.b; if (b.rong || typeof Rong === 'undefined') return b.rong;
                b.rong = Rong.make(m.el === 'Hỏa' ? 'hoa' : m.el === 'Kim' || m.el === 'Thổ' ? 'kim' : 'loi', { size: 1, len: 860, reach: m.R / 215, speed: 3.4, start: -1.1, phase: m.v * 1.2 }); b.rongAt = m.tick; return b.rong;
            },
            ground(g, m) { const r = this.ready(m); if (r) { if (m.tick > m.b.rongAt) { r.step(Math.min(60, m.tick - m.b.rongAt) / 1000); m.b.rongAt = m.tick; } if (m.f > 0 && !m.b.gam) { m.b.gam = 1; r.roar(); } if (m.t > 0.05) r.leave(); r.draw(g, { x: 0, y: 40 }, false, this.al(m), 900); } for (let i = 0; i < 3; i++) neon(g, oval(0, 0, m.R * (0.5 + 0.3 * i), SQ, m.s * (4 - i) * m.side, m.s * (4 - i) * m.side + 2.2), 5, he(m.el).glow, m.t < 0 ? 0.6 : 0); },
            al: m => clamp(m.s / 0.12) * (m.t < 0 ? 1 : 1 - clamp((m.t - 0.55) / 0.35)),
            over(g, m) {
                for (let i = 0; i < 9; i++) { const a = clamp(m.s / 0.3) * (m.t < 0 ? 1 : 1 - clamp(m.t / 0.6)), x = (i / 8 * 2 - 1) * m.R * 2 + Math.sin(m.s * 1.4 + i) * 22, y = -370 + Math.abs(i - 4) * 12; g.save(); g.globalAlpha *= a * 0.9; const q = g.createRadialGradient(x, y - 18, 8, x, y, 120); q.addColorStop(0, '#6a6d92'); q.addColorStop(0.6, '#2c2c4a'); q.addColorStop(1, 'rgba(20,18,40,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, 130, 58, 0, 0, TAU); g.fill(); g.restore(); }
                const r = m.b.rong; if (r) r.draw(g, { x: 0, y: 40 }, true, this.al(m), 900);
                const zap = Math.floor(m.s * 9); if (m.t < 0 && rnd(zap, 8) > 0.35) bolt(g, (rnd(zap, 2) - 0.5) * m.R * 2.4, -365, (rnd(zap, 3) - 0.5) * m.R * 1.4, 10, zap, he(m.el).glow, 0.9, 4);
                if (m.t >= 0) { const k = clamp(m.t / 0.55); for (let i = 0; i < 5; i++) bolt(g, Math.cos(i * 1.3) * 60, -520, Math.cos(i * 1.26 + 1) * m.R * 0.85, Math.sin(i * 1.26 + 1) * m.R * 0.5, i + Math.floor(m.t * 20) * 7, he(m.el).glow, 1 - k, 7); neon(g, oval(0, 0, m.R * (0.3 + 1.2 * out(k))), 14 * (1 - k), he(m.el).glow, 1 - k); }
            }
        },
        /* 8. Tỏa vòng: lồng sáng hình vòm khép dần, xích giăng ngang dọc, co lại thành một điểm đen rồi bật tung */
        vong: {
            troi: ['#140a3c', 0.74],
            size: m => m.R * lerp(1.3, 0.62, into(m.s / m.T)) * (1 - 0.93 * into(m.f)) * out(m.s / 0.3),
            cage(g, m, front) {
                const r = this.size(m), h = r * 1.35, n = 16, C = he(m.el), a = m.t < 0 ? 1 : 0; if (!a || r < 4) return;
                for (let i = 0; i < n; i++) { const q = i / n * TAU + m.s * 0.5 * m.side; if (Math.sin(q) > 0 !== front) continue; const x = Math.cos(q) * r, y = Math.sin(q) * r * SQ; neon(g, z => { z.moveTo(x, y); z.bezierCurveTo(x, y - h * 0.62, x * 0.55, -h, 0, -h * 1.02); }, front ? 4 : 2.4, he(m.E[i % m.E.length]).glow, front ? 1 : 0.55); star(g, m.E[i % m.E.length], x, y, 40, 0.9); }
                for (const [k, w] of [[0.34, 0.95], [0.64, 0.76], [0.86, 0.46]]) neon(g, z => { z.ellipse(0, -h * k, r * w, r * w * SQ * 0.75, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); }, 3, C.body, front ? 0.9 : 0.5);
            },
            ground(g, m) { neon(g, oval(0, 0, this.size(m)), 5, he(m.el).glow, m.t < 0 ? 1 : 0); this.cage(g, m, false); },
            over(g, m) {
                this.cage(g, m, true);
                /* Xích bắn từ ngoài vào ghim chéo qua vòm */
                if (m.t < 0) for (let i = 0; i < 6; i++) { const at = 0.2 + i * m.T * 0.12, k = out((m.s - at) / 0.16), a = i * 1.05 + 0.4 + m.v * 0.3; if (m.s < at) continue; const x0 = Math.cos(a) * 900, y0 = -120 + Math.sin(a) * 620, r = this.size(m), x1 = lerp(x0, -Math.cos(a) * r * 0.6, k), y1 = lerp(y0, -r * 0.5 - Math.sin(a) * r * 0.35, k); chain(g, x0, y0, x1, y1, he(m.el), 1 - m.f); }
                if (m.f > 0.4 || (m.t >= 0 && m.t < 0.12)) { const r = 34 * (m.t < 0 ? clamp((m.f - 0.4) / 0.6) : 1); g.save(); g.shadowColor = '#c9a4ff'; g.shadowBlur = 40; g.fillStyle = '#05010f'; g.beginPath(); g.arc(0, -46, r, 0, TAU); g.fill(); g.restore(); neon(g, oval(0, -46, r, 1), 4, '#c9a4ff', 1); }
                if (m.t >= 0.06) { const k = clamp((m.t - 0.06) / 0.65), C = he(m.el); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(i), d = m.R * 1.7 * out(k) * (0.6 + rnd(i, 2) * 0.6), x = Math.cos(a) * d, y = -46 + Math.sin(a) * d * 0.7; neon(g, seg([x, y], [x * 0.8, -46 + (y + 46) * 0.8]), 6 * (1 - k), i % 2 ? C.glow : '#c9a4ff', 1 - k); } neon(g, oval(0, -46, m.R * 1.5 * out(k), 1), 16 * (1 - k), '#c9a4ff', 1 - k); neon(g, oval(0, 0, m.R * 1.3 * out(k)), 10 * (1 - k), C.glow, 1 - k); }
            }
        },
        /* 9. Trường hà: dải ngân hà vắt ngang trời đổ xuống tràn qua vùng đánh, sao cuộn thành chòm rồi bừng sáng */
        ha: {
            troi: ['#060418', 0.8],
            path(m, q) { const x = lerp(-980, 980, q) * m.side, y = lerp(-560, 330, q) + Math.sin(q * 5.2) * 90; return [x, y - 20]; },
            ground(g, m) {
                const a = clamp(m.s / 0.35) * (m.t < 0 ? 1 : 1 - clamp(m.t / 0.7)); if (a <= 0) return;
                add(g, () => { g.lineCap = 'round'; for (let j = 0; j < 13; j++) { const w = 380 - j * 28, c = j < 5 ? '#3b1f9c' : j < 9 ? '#8a48e0' : j < 11 ? he(m.el).glow : '#fff6ff', al = 0.085, o = Math.sin(j * 1.9) * 16; g.globalAlpha = al * a; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); const end = out(m.s / 0.5); for (let i = 0; i <= 26; i++) { const [x, y] = this.path(m, i / 26 * end); i ? g.lineTo(x, y + o) : g.moveTo(x, y + o); } g.stroke(); } });
            },
            over(g, m) {
                const n = m.light ? 130 : 56, pull = into(m.f);
                if (m.t < 0) { for (let i = 0; i < n; i++) { const q = (rnd(i, 1) + m.s * (0.42 + 0.3 * rnd(i, 2))) % 1; if (q > out(m.s / 0.5)) continue; const [x, y] = this.path(m, q), o = (rnd(i, 3) - 0.5) * 250, s = (i % 9 ? 13 : 46) * (0.7 + rnd(i, 4)), X = lerp(x, Math.cos(i) * m.R * 0.5, pull), Y = lerp(y + o, -40 + Math.sin(i) * m.R * 0.3, pull); (i % 9 ? glow(g, m.E[i % m.E.length], X, Y, s, s, 0.95) : star(g, m.E[i % m.E.length], X, Y, s * 1.6, 1, m.s * 2 + i)); } return; }
                /* Chòm sao: các đốm nối nhau rồi toả */
                const k = clamp(m.t / 0.85), P = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4 + m.v, d = m.R * (0.3 + 0.75 * rnd(i, 7)) * out(k * 3) * (1 + 0.25 * k); return [Math.cos(a) * d, -60 + Math.sin(a) * d * 0.72]; });
                neon(g, seg(...P), 2.6, '#cdbcff', 1 - k); P.forEach(([x, y], i) => star(g, m.E[i % m.E.length], x, y, 170 * (1 - k * 0.5), 1 - k, k + i)); glow(g, m.el, 0, -40, 900 * out(k), 560 * out(k), (1 - k) * 0.8);
            }
        },
        /* 10. Tinh trận: ngôi sao năm cánh khổng lồ vẽ bằng ánh sáng, năm đỉnh dựng năm cột ngũ hành, cùng bắn vào tâm */
        tinh: {
            troi: ['#04201a', 0.74],
            top(m, i) { const a = i * TAU / 5 - Math.PI / 2 + m.v * 0.25, r = m.R * 1.16; return [Math.cos(a) * r, Math.sin(a) * r * SQ]; },
            FIVE: ['Kim', 'Thủy', 'Mộc', 'Hỏa', 'Thổ'],
            ground(g, m) {
                const a = m.t < 0 ? 1 : 1 - clamp((m.t - 0.3) / 0.5), draw = clamp(m.s / (m.T * 0.6)) * 5, P = [0, 2, 4, 1, 3, 0].map(i => this.top(m, i));
                neon(g, z => { z.moveTo(...P[0]); for (let i = 0; i < 5; i++) { const k = clamp(draw - i); if (k > 0) z.lineTo(lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)); } }, 7, he(m.el).glow, a);
                neon(g, oval(0, 0, m.R * 1.16 * out(m.s / 0.3)), 3, he(m.el).body, a * 0.8); neon(g, oval(0, 0, m.R * 0.44), 3, '#ffffff', a * clamp(draw - 4) * 0.8);
            },
            over(g, m) {
                const draw = clamp(m.s / (m.T * 0.6)) * 5, order = [0, 2, 4, 1, 3];
                order.map((id, i) => [id, i]).sort((p, q) => this.top(m, p[0])[1] - this.top(m, q[0])[1]).forEach(([id, i]) => {
                    const k = out((draw - i) / 0.7), el = this.FIVE[id], C = he(el), [x, y] = this.top(m, id); if (k <= 0) return; const a = m.t < 0 ? 1 : 1 - clamp(m.t / 0.5);
                    beam(g, C.glow, x, y, 44, 430 * k, a); star(g, el, x, y - 14, 130 * k, a, m.s * 2); K.ve(g, m.set, el, x, y - 330 * k + 90, Math.PI / 2, 120, a * k);
                    if (m.f > 0) neon(g, seg([x, y - 60], [lerp(x, 0, out(m.f)), lerp(y - 60, -40, out(m.f))]), 12, C.glow, a);
                });
                if (m.t < 0) return;
                const k = clamp(m.t / 0.8); this.FIVE.forEach((el, i) => { beam(g, he(el).glow, (i - 2) * 34 * (1 + k), 10, 40 * (1 - k), 1200, 1 - k); const r = clamp(k * 1.6 - i * 0.12); if (r > 0 && r < 1) neon(g, z => { for (let j = 0; j <= 10; j++) { const a = j * TAU / 10 - Math.PI / 2, d = m.R * 1.8 * out(r) * (j % 2 ? 0.42 : 1), X = Math.cos(a) * d, Y = -20 + Math.sin(a) * d * SQ; j ? z.lineTo(X, Y) : z.moveTo(X, Y); } }, 8 * (1 - r), he(el).glow, 1 - r); });
            }
        },
        /* 11. Triều dâng: từng con sóng thần chạy từ chỗ người ra chiêu, con sau cao hơn con trước, con cuối cuộn ụp xuống */
        trieu: {
            troi: ['#021c33', 0.74],
            wave(g, m, d, h, wide, a, curl = 0) {
                if (a <= 0.02 || h < 3) return; const C = he('Thủy'), dir = Math.PI / 2 + m.side * 0.3, dx = Math.cos(dir), dy = Math.sin(dir), n = 22, top = [], foot = [];
                for (let i = 0; i <= n; i++) { const w = (i / n * 2 - 1), x = dx * d - dy * w * wide, y = (dy * d + dx * w * wide) * SQ, H = h * (1 - w * w * 0.62) * (0.86 + 0.14 * Math.sin(i * 1.7 + m.s * 9)); foot.push([x, y + 8]); top.push([x + dx * H * (0.25 + curl * 0.8), y - H * (1 - curl * 0.42)]); }
                g.save(); g.globalAlpha *= a; g.lineJoin = 'round'; const mid = foot[n >> 1][1], q = g.createLinearGradient(0, mid - h, 0, mid + 20); q.addColorStop(0, '#f2fbff'); q.addColorStop(0.22, C.body); q.addColorStop(0.62, C.deep); q.addColorStop(1, rgba(C.ink, 0.2));
                g.fillStyle = q; g.beginPath(); foot.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); top.slice().reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
                g.strokeStyle = rgba(C.hot, 0.55); g.lineWidth = 2.4; for (let i = 1; i < n; i += 2) { g.beginPath(); g.moveTo(...foot[i]); g.quadraticCurveTo(foot[i][0] - dx * h * 0.16, (foot[i][1] + top[i][1]) / 2, ...top[i]); g.stroke(); } g.restore();
                neon(g, seg(...top), 6, he(m.el).glow, a); for (let i = 0; i <= n; i += 2) glow(g, m.el, top[i][0] + dx * 12, top[i][1] - 6 - 12 * Math.abs(Math.sin(m.s * 11 + i)), 44, 34, a * 0.8);
            },
            ground(g, m) { glow(g, m.el, 0, 0, m.R * 3, m.R * 1.7, (m.t < 0 ? 0.35 : 0.35 * (1 - m.t))); },
            over(g, m) {
                const list = []; for (let i = 0; i < 4; i++) { const k = (m.s - i * m.T * 0.2) / (m.T * 0.46); if (k > 0 && k < 1) list.push([lerp(-m.R * 1.7, m.R * 1.5, k), (74 + i * 34) * Math.sin(k * Math.PI) ** 0.6, m.R * 1.35, 1]); }
                if (m.s > m.T * 0.72 && m.t < 0.5) { const k = clamp((m.s - m.T * 0.72) / (m.T * 0.28 + 0.34)); list.push([lerp(-m.R * 1.9, -m.R * 0.25, k), 380 * out(k * 1.3) * (m.t < 0 ? 1 : 1 - out(m.t / 0.3)), m.R * 1.9, m.t < 0 ? 1 : 1 - clamp(m.t / 0.45), m.t < 0 ? m.f : 1]); }
                list.sort((p, q) => p[0] - q[0]).forEach(q => this.wave(g, m, ...q));
                if (m.t >= 0) { const k = clamp(m.t / 0.8); for (let i = 0; i < (m.light ? 44 : 20); i++) { const a = rnd(i, 1) * TAU, d = m.R * 1.6 * out(k) * (0.3 + rnd(i, 2)), s = (16 + 34 * rnd(i, 3)) * (1 - k); glow(g, m.el, Math.cos(a) * d, Math.sin(a) * d * SQ - 260 * rnd(i, 4) * Math.sin(k * Math.PI), s, s * 1.5, 1 - k); } for (let i = 0; i < 3; i++) neon(g, oval(0, 0, m.R * (0.5 + 1.2 * out(k * 1.2 - i * 0.14))), 9 * (1 - k), he(m.el).hot, 1 - k); }
            }
        },
        /* 12. Lạc nhật: chín mặt trời treo vòng cung, lần lượt rụng xuống, mặt trời cuối lớn gấp bội nổ thành vòm lửa */
        lac: {
            troi: ['#3a0a04', 0.74],
            sun(g, x, y, r, a, s) {
                if (a <= 0.02) return; g.save(); g.globalAlpha *= a; g.translate(x, y); add(g, () => { const q = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.6); q.addColorStop(0, 'rgba(255,170,60,.85)'); q.addColorStop(1, 'rgba(255,60,10,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 2.6, 0, TAU); g.fill(); });
                g.fillStyle = '#ff8a24'; g.beginPath(); for (let i = 0; i <= 24; i++) { const an = i / 24 * TAU + s * 0.8, d = r * (i % 2 ? 1.42 : 1.08); i ? g.lineTo(Math.cos(an) * d, Math.sin(an) * d) : g.moveTo(Math.cos(an) * d, Math.sin(an) * d); } g.closePath(); g.fill();
                const q = g.createRadialGradient(-r * 0.25, -r * 0.3, 1, 0, 0, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#ffe27a'); q.addColorStop(1, '#ff7a1c'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#b3260a'; g.stroke(); g.restore();
            },
            ground(g, m) { for (let i = 0; i < 8; i++) { const [x, y, at] = this.drop(m, i), k = (m.s - at - 0.24) / 0.7; if (k > 0) { g.save(); g.globalAlpha *= (m.t < 0 ? 1 : 1 - clamp(m.t / 0.5)) * 0.75; g.fillStyle = '#1a0502'; g.beginPath(); g.ellipse(x, y, 52, 52 * SQ, 0, 0, TAU); g.fill(); g.restore(); neon(g, oval(x, y, 52), 3, '#ff7a2a', (1 - k * 0.6) * (m.t < 0 ? 1 : 0)); } } },
            drop(m, i) { const a = i * 2.4 + m.v, d = m.R * (0.35 + 0.5 * rnd(i, 3)); return [Math.cos(a) * d, Math.sin(a) * d * SQ, (0.1 + i * 0.1) * m.T]; },
            over(g, m) {
                for (let i = 0; i < 8; i++) {
                    const an = lerp(-Math.PI + 0.25, -0.25, (i + (i > 3 ? 1 : 0)) / 8), sx = Math.cos(an) * 430, sy = -130 + Math.sin(an) * 205, [x, y, at] = this.drop(m, i), k = (m.s - at) / 0.24;
                    if (k < 1) { const q = into(k), up = back((m.s + 0.02) / 0.3); if (k > 0) K.veVet(g, 'Hỏa', lerp(sx, x, q), lerp(sy, y - 20, q), Math.atan2(y - sy, x - sx), 260, 80, 0.9); this.sun(g, lerp(sx, x, q), lerp(sy, y - 20, q), 30 * up, 1, m.s); }
                    else if (k < 3 && m.t < 0) { const b = (k - 1) / 2; star(g, 'Hỏa', x, y - 20, 260 * out(b), 1 - b, i); neon(g, oval(x, y, 110 * out(b)), 8 * (1 - b), '#ffb04a', 1 - b); }
                }
                if (m.t < 0) { const q = into(m.f), r = 46 + 74 * out((m.s - m.T * 0.4) / (m.T * 0.6)); this.sun(g, 0, lerp(-325, -30, q), r, out(m.s / 0.3), m.s); return; }
                const k = clamp(m.t / 0.9), r = m.R * 1.45 * out(k * 1.5); g.save(); g.globalAlpha *= (1 - k) ** 1.2; const q = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.35, '#ffe38a'); q.addColorStop(0.75, '#ff7a1e'); q.addColorStop(1, 'rgba(190,30,0,.85)'); g.fillStyle = q; g.beginPath(); g.moveTo(-r, 0); g.bezierCurveTo(-r, -r * 1.25, r, -r * 1.25, r, 0); g.ellipse(0, 0, r, r * SQ, 0, 0, Math.PI); g.closePath(); g.fill(); g.restore();
                for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, d = r * (1 + 0.4 * rnd(i)); glow(g, 'Hỏa', Math.cos(a) * d, Math.sin(a) * d * SQ - 120 * k * rnd(i, 2), 60 * (1 - k), 60 * (1 - k), 1 - k); }
            }
        }
    };

    /* ---------- đồ dùng riêng của vài màn ---------- */
    /* Vết nứt không gian đứng, trong là đêm sâu */
    function rift(g, el, x, y, a, len, open) {
        if (open <= 0.02) return; const C = he(el), w = len * 0.24 * open; g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = '#b48cff'; g.shadowBlur = 26; g.beginPath(); g.moveTo(-len, 0); g.lineTo(-len * 0.35, -w * 0.85); g.lineTo(len * 0.1, -w); g.lineTo(len, 0); g.lineTo(len * 0.28, w * 0.75); g.lineTo(-len * 0.2, w); g.closePath(); g.fillStyle = '#0a0622'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.hot; g.stroke(); g.restore();
    }
    function bolt(g, x0, y0, x1, y1, seed, color, a, w) { neon(g, z => { z.moveTo(x0, y0); for (let i = 1; i < 9; i++) { const k = i / 9; z.lineTo(lerp(x0, x1, k) + (rnd(seed, i) - 0.5) * 76, lerp(y0, y1, k) + (rnd(seed, i + 20) - 0.5) * 26); } z.lineTo(x1, y1); }, w, color, a); }
    function chain(g, x0, y0, x1, y1, C, a) {
        if (a <= 0.02) return; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 26), an = Math.atan2(y1 - y0, x1 - x0); g.save(); g.globalAlpha *= a; g.shadowColor = C.glow; g.shadowBlur = 10;
        for (let i = 0; i < n; i++) { g.save(); g.translate(lerp(x0, x1, i / n), lerp(y0, y1, i / n)); g.rotate(an); g.lineWidth = i % 2 ? 4 : 6; g.strokeStyle = i % 2 ? C.hot : C.body; g.beginPath(); g.ellipse(0, 0, 16, i % 2 ? 2.5 : 8, 0, 0, TAU); g.stroke(); g.restore(); }
        g.restore(); star(g, 'Kim', x1, y1, 60, a);
    }
    /* Bàn tay úp: lòng bàn tay và năm ngón */
    function hand(g, r, line, fill) {
        const F = [[-0.34, 0.2, -0.95, 0.82, 0.24], [-0.38, 0, -0.2, 1.06, 0.23], [-0.12, 0, -0.03, 1.2, 0.235], [0.15, 0, 0.12, 1.12, 0.23], [0.39, 0.02, 0.27, 0.92, 0.2]], parts = [z => { z.moveTo(-r * 0.52, -r * 0.36); z.lineTo(r * 0.52, -r * 0.34); z.bezierCurveTo(r * 0.66, r * 0.1, r * 0.5, r * 0.62, 0, r * 0.66); z.bezierCurveTo(-r * 0.5, r * 0.62, -r * 0.7, r * 0.2, -r * 0.52, -r * 0.36); }];
        F.forEach(([x, y, a, len, w]) => parts.push(z => { const dx = Math.sin(a), dy = -Math.cos(a), an = Math.atan2(dy, dx), W = w * r * 0.5; z.arc(x * r, y * r, W, an + Math.PI / 2, an - Math.PI / 2); z.arc((x + dx * len) * r, (y + dy * len) * r, W * 0.86, an - Math.PI / 2, an + Math.PI / 2); }));
        g.lineJoin = 'round';
        for (const [w, c] of line) { g.lineWidth = w; g.strokeStyle = c; parts.forEach(p => { g.beginPath(); p(g); g.closePath(); g.stroke(); }); g.shadowBlur = 0; }
        g.fillStyle = fill; parts.forEach(p => { g.beginPath(); p(g); g.closePath(); g.fill(); });
    }
    /* Thân ảnh khổng lồ của chính người ra chiêu */
    function figure(g, m, k, x, y, a) {
        if (a <= 0.02 || typeof ThanThong === 'undefined') return;
        const n = parseInt(he(m.el).glow.slice(1), 16);
        glow(g, m.el, x, y - 160, 620, 520, a * 0.5); ThanThong.bong(g, x, y, { state: 'cast', facing: 'down', t: m.s }, k, `${n >> 16},${n >> 8 & 255},${n & 255}`, a * 0.86, 0.45);
    }

    /* ---------- gọi từ SangFx ---------- */
    const KETS = ['roi', 'doi', 'tam', 'troi', 'xuyen'];
    /* Dựng một màn ở thời điểm x (giây từ lúc màn mở). o: { c, x, y, R, form, ket, el, set, E, T, FALL, x, light, box } — box giữ thứ phải nhớ giữa hai khung (con rồng) */
    function moment(o) {
        const T = o.T, FALL = o.FALL, x = o.time, v = Math.max(0, KETS.indexOf(o.ket));
        return { c: o.c, b: o.box, now: performance.now(), tick: x * 1000, light: o.light, R: o.R, s: Math.min(x, T + FALL), T, f: clamp((x - T) / FALL), t: x >= T + FALL ? x - T - FALL : -1, el: o.el, set: o.set, E: o.E, v, side: v % 2 ? -1 : 1, dir: Math.atan2(o.y - o.c.y, o.x - o.c.x) };
    }
    function render(layer, g, o) {
        const M = MAN[o.form] || MAN.giang, m = moment(o), k = o.k ?? 1;
        if (m.s < 0 || k <= 0.01) return;
        g.save(); g.translate(o.x, o.y); if (o.turn) g.rotate(o.turn); g.scale(k * (o.flip ? -1 : 1), k); if (o.alpha != null) g.globalAlpha *= clamp(o.alpha);
        if (layer === 'ground') {
            const [c, a] = M.troi, q = clamp(m.s / 0.22) * (m.t < 0 ? 1 : 1 - clamp((m.t - (M.sau || 0.35)) / 0.4));
            if (q > 0.01 && o.sky !== false) { g.save(); g.globalAlpha *= a * q; g.fillStyle = c; g.fillRect(-2600 / k, -1900 / k, 5200 / k, 3800 / k); g.restore(); }
            /* Ranh giới vùng đánh: ai đứng trong là trúng */
            if (o.rim !== false) neon(g, oval(0, 0, m.R), 2, he(m.el).glow, m.t < 0 ? 0.75 : 0);
        }
        M[layer](g, m);
        g.restore();
    }
    /* Riêng lớp trời, cho chiêu hợp cần đặt thêm hình giữa trời và màn */
    function sky(g, o, x, y) {
        const M = MAN[o.form] || MAN.giang, end = o.T + o.FALL, k = clamp(o.time / 0.22) * (o.time < end ? 1 : 1 - clamp((o.time - end - (M.sau || 0.35)) / 0.4));
        if (k > 0.01) { g.save(); g.globalAlpha *= M.troi[1] * k; g.fillStyle = M.troi[0]; g.fillRect(x - 2600, y - 1900, 5200, 3800); g.restore(); }
    }
    const look = play => ({ c: play.c, el: play.def.lead.element, set: play.def.lead.set, E: [...new Set([play.def.lead.element, ...play.all.map(q => q.element)])] });
    function draw(layer, g, play, b, t, now, light) {
        if (b.an) return;       // màn này đã hòa với thần thông: hopthong.js vẽ
        const T = (b.pour - b.wait) / 1000, FALL = (b.ms - b.pour) / 1000;
        render(layer, g, { ...look(play), box: b, x: b.x, y: b.y, R: b.r, form: b.form, ket: b.ket, T, FALL, time: t >= 0 ? T + FALL + t : Math.min(T + FALL - 1e-3, (now - b.at - b.wait) / 1000), light });
    }
    return { draw, render, sky, look, rift, chain, neon, star, glow, beam, oval, man: Object.keys(MAN) };
})();
