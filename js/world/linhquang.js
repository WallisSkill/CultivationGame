/* ===========================================================
   VÒNG SAU LƯNG trên nhân vật pixel, khung nhân vật và màn đột phá.
   Hình lấy đúng từ backRingLayer (avatar.js): mỗi cảnh giới thêm một vòng quanh đầu, Phàm trắng, Tiên xanh biển,
   Thánh vàng, rồi tím, đỏ, trắng viền vàng, đen. Ở đây chỉ dựng thành ảnh một lần rồi dán ra sau đầu.
   Bộ pixel cho biết đầu nằm đâu trong từng khung hình, vòng bám đúng chỗ đó: r là bán kính vòng trong cùng tính theo
   điểm ảnh của tranh. Quay ngang thì vòng dạt ra sau gáy và hẹp lại (turn: [dạt, bề ngang]).
=========================================================== */
const LINH_QUANG = { r: 19, turn: { front: [0, 1], qfront: [4, 0.88], side: [12, 0.64], qback: [4, 0.88], back: [0, 1] }, easeMs: 90, headY: 0.86, headR: 0.22, turnMs: 60000, spinMs: 14000, flashMs: 12000 };
const LINH_QUANG_EL = { 'Kim': '255,226,140', 'Mộc': '96,226,150', 'Thủy': '120,204,255', 'Hỏa': '255,150,96', 'Thổ': '226,190,120' };

const LinhQuang = (() => {
    /* Hình gốc: tâm vòng ở (60, 38), vòng trong cùng 20, chừa tới 60 cho hoa văn */
    const HALF = 60, INNER = 20, PX = 420;
    const cache = new Map();
    let flashAt = -Infinity;

    const svg = (realm, stage) => `<svg xmlns="http://www.w3.org/2000/svg" width="${PX}" height="${PX}" viewBox="0 -22 120 120">${backRingLayer(realm, stage)}</svg>`;

    /* Nét vòng mảnh dễ chìm trên nền sáng: tỏa sáng theo màu vòng rồi vẽ chồng một lần cho nét đậm */
    function lit(im, style) {
        const c = document.createElement('canvas');
        c.width = c.height = PX;
        const g = c.getContext('2d');
        g.shadowColor = style.edge || style.color;
        g.shadowBlur = 9;
        g.drawImage(im, 0, 0, PX, PX);
        g.shadowBlur = 0;
        g.drawImage(im, 0, 0, PX, PX);
        return c;
    }

    function image(realm, stage = null) {
        const key = `${realm}|${stage == null ? 'lien' : realm >= 32 ? stage : 0}`;
        let im = cache.get(key);
        if (!im) {
            im = new Image();
            im.onload = () => { im.lit = lit(im, backRingStyle(realm)); };
            im.src = `data:image/svg+xml,${encodeURIComponent(svg(realm, stage))}`;
            cache.set(key, im);
        }
        return im;
    }

    function draw(g, realm, stage, x, y, r, now, wide = 1) {
        const im = image(realm, stage);
        if (!im.lit) return;
        const d = r / INNER * HALF * 2;
        g.save();
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.translate(x, y);
        g.scale(wide, 1);
        g.rotate(now / LINH_QUANG.turnMs * Math.PI * 2);
        g.drawImage(im.lit, -d / 2, -d / 2, d, d);
        g.restore();
    }

    /* Các dải tiểu kỳ ở vòng ngoài cùng, xoay nhanh hơn mấy vòng liền; vẽ thẳng bằng nét nên không tốn thêm ảnh */
    const arcArt = new Map(), beads = new Map();
    /* Hạt ngọc trên viền từ Thánh Nhân (RING_BEAD, avatar.js): vẽ một lần cho mỗi màu */
    function beadArt(c) {
        let b = beads.get(c);
        if (b) return b;
        b = document.createElement('canvas'); b.width = b.height = 80;
        const g = b.getContext('2d'), dot = (r, f, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = f; g.fill(); };
        g.translate(40, 40); g.scale(8, 8);
        g.globalAlpha = 0.28; dot(3.6, c); g.globalAlpha = 1;
        g.beginPath(); RING_BEAD.petal.forEach(p => g.lineTo(...p)); g.closePath();
        g.fillStyle = c; g.fill(); g.strokeStyle = RING_RIM.edge; g.lineWidth = 0.55; g.lineJoin = 'round'; g.stroke();
        RING_BEAD.pearl.forEach(([r, f]) => dot(r, f));
        beads.set(c, b);
        return b;
    }
    /* Người khác: dải tiểu kỳ dựng sẵn thành ảnh một lần cho mỗi kiểu, mỗi khung hình chỉ xoay và dán */
    function arcsBaked(g, realm, stage, x, y, r, now, wide) {
        const T = g.getTransform(), px = Math.max(1, Math.round(Math.hypot(T.a, T.b) * 2) / 2), key = `${realm}|${stage}|${r.toFixed(1)}|${px}`; let c = arcArt.get(key);
        if (!c) {
            const half = (ringRim(realm, stage)?.r ?? ringArcRadius(backRingStyle(realm))) * r / INNER + 6; c = document.createElement('canvas'); c.width = c.height = Math.ceil(half * 2 * px); c.half = half;
            const q = c.getContext('2d'); q.scale(px, px); arcs(q, realm, stage, half, half, r, 0);
            if (arcArt.size > 60) arcArt.clear(); arcArt.set(key, c);
        }
        g.save(); g.imageSmoothingEnabled = true; g.translate(x, y); g.scale(wide, 1); g.rotate(now / LINH_QUANG.spinMs * Math.PI * 2); g.drawImage(c, -c.half, -c.half, c.half * 2, c.half * 2); g.restore();
    }
    function arcs(g, realm, stage, x, y, r, now, wide = 1) {
        if (stage == null) return;
        const style = backRingStyle(realm), k = r / INNER, R = ringArcRadius(style) * k, c = ringArcColor(style);
        g.save();
        const base = g.globalAlpha, line = (color, width, alpha) => { g.strokeStyle = color; g.lineWidth = width * k; g.globalAlpha = base * alpha; g.stroke(); };
        g.translate(x, y);
        g.scale(wide, 1);
        g.rotate(now / LINH_QUANG.spinMs * Math.PI * 2);
        const rim = ringRim(realm, stage);
        if (rim) {
            const ring = (at, color, width, alpha) => { g.beginPath(); g.arc(0, 0, at * k, 0, Math.PI * 2); line(color, width, alpha); };
            ring(rim.r, '#0a1420', rim.w + 1.8, 0.28);
            ring(rim.r, c, rim.w + 1.8, 0.3);
            ring(rim.r, c, rim.w, 1);
            ring(rim.r - rim.w * 0.22, RING_RIM.shine, rim.w * 0.24, 0.85);
            for (let i = 0; i < rim.n; i++) {
                g.save(); g.globalAlpha = base; g.rotate(Math.PI * 2 * i / rim.n); g.translate(0, -rim.r * k); g.scale(k, k);
                g.drawImage(beadArt(c), -5, -5, 10, 10);
                g.restore();
            }
            g.restore();
            return;
        }
        g.beginPath();
        for (let i = 0; i <= stage; i++) {
            const a = Math.PI / 2 * (i - 1) + RING_ARC_GAP;
            g.moveTo(Math.cos(a) * R, Math.sin(a) * R);
            g.arc(0, 0, R, a, a + Math.PI / 2 - RING_ARC_GAP * 2);
        }
        line('#0a1420', RING_ARC_WIDTH + 1.8, 0.28);
        line(c, RING_ARC_WIDTH + 1.8, 0.3);
        line(c, RING_ARC_WIDTH, 1);
        g.restore();
    }

    /* Vòng của một người, vẽ ngay trước khung hình rec tại đúng (x, y) và cỡ của khung đó.
       memo giữ độ dạt đang có để lúc quay người vòng lướt sang chứ không nhảy. Vừa đột phá thì vòng bung ra rồi thu về */
    /* Vòng nằm sau lưng người: quay lưng về phía mình nhìn thì vòng ở gần mình hơn, phải che lên lưng. Đừng đổi lại thành luôn vẽ sau người */
    const BACK = { back: 1, qback: 1 };
    const overBack = rec => !!BACK[rec?.view];

    function behind(g, look, rec, x, y, scale, now, { me = false, memo = null } = {}) {
        if (look?.ringRealm == null || !rec || rec.blank) return;
        const band = me || look.ringStage == null ? arcs : arcsBaked;
        const flash = me ? Math.max(0, 1 - (performance.now() - flashAt) / LINH_QUANG.flashMs) : 0;
        const grow = 1 + flash * 0.5, stage = look.ringStage ?? null;
        const [back, wide] = LINH_QUANG.turn[rec.view] || LINH_QUANG.turn.front;
        const want = [rec.flip ? back : -back, wide];
        const was = memo?.ring;
        const k = was ? 1 - Math.exp(-Math.max(0, now - was.at) / LINH_QUANG.easeMs) : 1;
        const at = was ? want.map((v, i) => was.now[i] + (v - was.now[i]) * k) : want;
        if (memo) memo.ring = { at: now, now: at };
        g.save();
        if (overBack(rec)) g.globalAlpha *= look.ringRealm >= 32 ? 0.5 : look.ringRealm >= 22 ? 0.72 : 0.92;
        if (rec.pixel === 2 && ActionPainter.pixelSpace(g, rec, x, y, scale)) {
            draw(g, look.ringRealm, stage, rec.headX + (rec.flip ? -at[0] : at[0]), rec.headY, LINH_QUANG.r * grow, now, at[1]);
            band(g, look.ringRealm, look.ringStage, rec.headX + (rec.flip ? -at[0] : at[0]), rec.headY, LINH_QUANG.r * grow, now, at[1]);
        } else {
            const h = rec.height * scale;
            draw(g, look.ringRealm, stage, x + at[0] * h / 78, y - h * LINH_QUANG.headY, h * LINH_QUANG.headR * grow, now, at[1]);
            band(g, look.ringRealm, look.ringStage, x + at[0] * h / 78, y - h * LINH_QUANG.headY, h * LINH_QUANG.headR * grow, now, at[1]);
        }
        g.restore();
    }

    /* Khung nhân vật và popup đột phá */
    function html(realm = playerLook().ringRealm, stage = playerLook().ringStage) {
        return realm == null ? '' : `<i class="back-ring" aria-hidden="true"><img src="${image(realm, stage ?? null).src}" alt="" draggable="false"><svg viewBox="0 -22 120 120">${ringStageLayer(realm, stage)}</svg></i>`;
    }

    /* Hình vòng của người này đã dựng xong chưa (không có vòng thì coi như xong) */
    const ready = look => look?.ringRealm == null || !!image(look.ringRealm, look.ringStage ?? null).lit;

    return { behind, overBack, draw, html, ready, flash() { flashAt = performance.now(); } };
})();
