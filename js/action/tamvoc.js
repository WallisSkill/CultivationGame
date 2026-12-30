/* ===========================================================
   TẦM VÓC — một thước duy nhất cho mọi hình người, thú trong game.
   Người lớn nào cũng cao bằng nhau ở mọi cảnh: ngoài đồng, trong nhà, trong trận, trong cảnh diễn, lúc bay, lúc ngồi.
   - Mọi bộ tranh người dùng chung một ô: đứng thẳng cao O điểm tranh, gót ở D.ay. Đứa trẻ, người còng thấp hơn ngay trong tranh.
   - nhin(): mỗi khung hình, bộ vẽ báo một đơn vị thế giới ứng với mấy điểm ảnh màn. Từ đó ra px: một điểm tranh vẽ thành px điểm ảnh
     (số nguyên cho sắc nét), chung cho tất cả mọi người, nên không ai to nhỏ khác ai.
   - Bán kính va chạm e.r, tier, trùm hay không: KHÔNG được dùng để tính cỡ người.
   Ai được khác cỡ thì phải ghi ở NGOAI_LE bên dưới; scripts/checkSizes.js kiểm lại.
=========================================================== */
const TamVoc = (() => {
    const O = 78;           // đỉnh đầu tới gót của người lớn đứng thẳng, tính bằng điểm tranh (fh trong manifest)
    const NGUOI = 74;       // người lớn cao chừng này đơn vị thế giới; làm tròn theo px nên cỡ thật là O * k
    const GOC = NGUOI / O;
    const NHO = 0.65;       // cảnh lùi xa hơn mức này thì thu nhỏ mượt thay vì giữ 1 điểm tranh = 1 điểm ảnh

    /* ---------- NGOẠI LỆ CÓ CHỦ Ý ---------- */
    const NGOAI_LE = {
        /* Người khổng lồ: gấp mấy lần người thường, ở mọi nơi */
        khongLo: { npc_ban_co: 2 },
        /* Hình không phải người, vẽ tay chứ không có bộ tranh (look.special) */
        diTuong: { formless: 1, nine: 1, destroyer: 1.25, yinyang: 1.25, cocoon: 1, chaos_lord: 1.5 },
        /* Trẻ con (tre), đứa bé, khỉ con (be): thân ngắn lại chừng này phần, đầu giữ nguyên cỡ (AnhSang.dang).
           Dân cư ghi scale dưới treDuoi là trẻ con, dưới beDuoi là đứa bé; người diễn trong cảnh ghi tre: 1 hoặc tre: 2.
           Trẻ con có bộ tranh riêng (hd trong manifest từ TRE_HD trở lên) thì để nguyên */
        THAN: { tre: 0.26, be: 0.42 }, treDuoi: 0.85, beDuoi: 0.63, TRE_HD: 7,
        /* Pháp Thiên Tượng Địa: lúc đang hóa lớn (thanthong.js) */
        phapThien: 2
        /* Chân thân trong cảnh diễn (Bàn Cổ khai thiên, bàn tay Như Lai): người diễn ghi phapThan: số lần (cutscene.js).
           Rồng, thú, quái: cỡ của loài nằm trong tranh, xem thu(). Pháp tướng, nguyên thần, bóng ma: phóng từ hình người thật. */
    };

    /* Số nguyên gần nhất theo tỉ lệ (1,45 thì gần 2 hơn gần 1), để người lệch khỏi NGUOI ít nhất có thể */
    const nguyen = v => { const n = Math.max(1, Math.floor(v)); return v >= Math.sqrt(n * (n + 1)) ? n + 1 : n; };
    let s = 1, px = 1, k = GOC;
    const bac = v => (v * GOC < NHO ? v * GOC : nguyen(v * GOC));
    /* now: điểm ảnh màn cho một đơn vị thế giới lúc này. Máy quay đang lùi từ may tới xa (độ kiếp): hai đầu đều là số nguyên cho nét,
       ở giữa thì người thu nhỏ dần theo máy quay, không nhảy bậc */
    function nhin(now, may = now, xa = may) {
        if (!(now > 0)) return;
        const a = bac(may), b = bac(xa), t = may === xa ? 0 : Math.max(0, Math.min(1, (may - now) / (may - xa)));
        s = now;
        px = a + (b - a) * t;
        k = px / now;
    }
    /* Độ cao trên gót cho tên, bong bóng lời: màn làm tròn người cao hơn chuẩn thì nhấc lên theo */
    const dau = d => d * Math.max(1, O * k / NGUOI);
    /* Đồ cầm, đồ gánh vẽ cho người cao NGUOI: theo đúng cỡ người đang hiện */
    function theo(g, x, y, fn) {
        const f = O * k / NGUOI;
        if (Math.abs(f - 1) < 0.06) return fn();
        g.save(); g.translate(x, y); g.scale(f, f); g.translate(-x, -y);
        try { return fn(); } finally { g.restore(); }
    }
    /* Vẽ sang tấm khác (bản đồ lớn) với thước riêng rồi trả thước cũ */
    function voi(now, fn) {
        const cu = [s, px, k];
        nhin(now);
        try { return fn(); } finally { [s, px, k] = cu; }
    }

    /* Khung của ActionPainter về đúng cỡ thật đang vẽ trên cánh đồng: fw, fh, height... đều là đơn vị thế giới */
    function that(rec) {
        if (!rec || rec.tv) return rec;
        const f = rec.pixel === 2 ? k * rec.canvas.height / rec.fh : k * O / rec.height;
        rec.fw *= f; rec.fh *= f; rec.ax *= f; rec.ay *= f; rec.height *= f;
        rec.tv = 1;
        return rec;
    }

    /* Người này gấp mấy lần người lớn */
    const nguoi = look => (look && (NGOAI_LE.khongLo[look.special === 'giant' ? 'npc_ban_co' : look.sprite] || (!look.sprite && NGOAI_LE.diTuong[look.special]))) || 1;

    /* Thú, quái: want là cỡ mong muốn so với cỡ của loài. Cùng độ thô điểm ảnh với người, trừ con nhỏ hơn hẳn thì thu mượt */
    function thu(rec, want = 1) {
        if (!rec || rec.pixel !== 2 || !rec.canvas) return want * k / GOC;
        const n = px * want * rec.fh / rec.canvas.height / GOC, m = n < NHO * px || px % 1 ? n : Math.max(1, Math.round(n));
        rec.tv = 1;
        return m / s * rec.canvas.height / rec.fh;
    }

    /* Actor ghi scale nhỏ là trẻ con: cùng bộ tranh, thân ngắn lại */
    const con = { tre: new WeakMap(), be: new WeakMap() };
    function tre(look, bac = 1) {
        if (!look || typeof look !== 'object') return look;
        const shape = bac > 1 ? 'be' : 'tre';
        let c = con[shape].get(look);
        if (!c) con[shape].set(look, c = { ...look, shape });
        return c;
    }
    const laTre = scale => (scale < NGOAI_LE.beDuoi ? 2 : scale < NGOAI_LE.treDuoi ? 1 : 0);
    /* Thân ngắn đi mấy hàng: đầu lệch oy so với lúc đứng thẳng (ngồi, quỳ thì thân còn lại ngắn nên bớt ít hơn) */
    const lun = (shape, oy, ay = 92) => (NGOAI_LE.THAN[shape] ? Math.max(0, Math.round((ay - 33 - oy) * NGOAI_LE.THAN[shape])) : 0);

    return { O, NGUOI, GOC, NGOAI_LE, nhin, voi, dau, theo, that, nguoi, thu, tre, laTre, lun, get px() { return px; }, get k() { return k; }, get s() { return s; }, get cao() { return O * k; } };
})();
if (typeof window !== 'undefined') window.TamVoc = TamVoc;
