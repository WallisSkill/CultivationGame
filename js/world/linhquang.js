/* ===========================================================
   VÒNG SAU LƯNG trên nhân vật pixel, khung nhân vật và màn đột phá.
   Hình lấy đúng từ backRingLayer (avatar.js): mỗi cảnh giới thêm một vòng quanh đầu, Phàm trắng, Tiên xanh biển,
   Thánh vàng, rồi tím, đỏ, trắng viền vàng, đen. Ở đây chỉ dựng thành ảnh một lần rồi dán ra sau đầu.
   Tỉ lệ: r là bán kính vòng trong cùng (20 đơn vị trong hình gốc), y là tâm đầu.
=========================================================== */
const LINH_QUANG = { headY: 0.7, headR: 0.37, turnMs: 60000, flashMs: 12000 };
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

    function image(realm, stage = 0) {
        const key = `${realm}|${realm >= 32 ? stage : 0}`;
        let im = cache.get(key);
        if (!im) {
            im = new Image();
            im.onload = () => { im.lit = lit(im, backRingStyle(realm)); };
            im.src = `data:image/svg+xml,${encodeURIComponent(svg(realm, stage))}`;
            cache.set(key, im);
        }
        return im;
    }

    function draw(g, realm, stage, x, y, r, now, alpha = 1) {
        const im = image(realm, stage);
        if (!im.lit) return;
        const d = r / INNER * HALF * 2;
        g.save();
        g.imageSmoothingEnabled = true;
        g.globalAlpha *= alpha;
        g.translate(x, y);
        g.rotate(now / LINH_QUANG.turnMs * Math.PI * 2);
        g.drawImage(im.lit, -d / 2, -d / 2, d, d);
        g.restore();
    }

    /* Một người trên bản đồ hay sàn đấu: h là bề cao hình vẽ. Vừa đột phá thì vòng bung ra rồi thu về */
    function behind(g, look, x, y, h, now, isMe) {
        if (look?.ringRealm == null) return;
        const k = isMe ? Math.max(0, 1 - (performance.now() - flashAt) / LINH_QUANG.flashMs) : 0;
        draw(g, look.ringRealm, look.ringStage || 0, x, y - h * LINH_QUANG.headY, h * LINH_QUANG.headR * (1 + k * 0.5), now);
    }

    /* Khung nhân vật và popup đột phá */
    function html(realm = playerLook().ringRealm, stage = playerLook().ringStage) {
        return realm == null ? '' : `<i class="back-ring" aria-hidden="true"><img src="${image(realm, stage || 0).src}" alt="" draggable="false"></i>`;
    }

    return { behind, draw, html, flash() { flashAt = performance.now(); } };
})();
