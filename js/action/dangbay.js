/* ===========================================================
   DÁNG BAY — uốn khung hình nhân vật theo kiểu bay, không cần thêm tranh.
   luot (Tán Tiên trở lên): đầu ngẩng nhìn tới trước, thân và chân cong ngả về sau, vạt áo tung theo gió.
   kiem (ngự kiếm): chân bám thân kiếm, người chồm về trước đón gió.
   Uốn đúng trên lưới pixel gốc nên không nhòe; mỗi khung uốn một lần rồi giữ lại.
=========================================================== */
const DangBay = (() => {
    const NECK = 43, STEPS = 5, TAU = Math.PI * 2;
    const memo = new WeakMap();
    const smooth = k => k * k * (3 - 2 * k);

    /* Trục thân từ cổ tới gót: mỗi điểm ảnh đi xuống thì ngả thêm một chút */
    function spine(cx, len, k) {
        const at = [{ x: cx, y: NECK, a: 0 }];
        for (let s = 1; s <= len + 12; s++) {
            const a = (0.2 + 1.08 * smooth(Math.min(1, s / len))) * k, p = at[s - 1];
            at.push({ x: p.x - Math.sin(a), y: p.y + Math.cos(a), a });
        }
        return at;
    }

    function bend(src, W, H, rec, kind, k) {
        const out = new Uint8ClampedArray(W * H * 4), foot = rec.pay, len = foot - NECK, cx = rec.pax + rec.headX * 0.5, wave = (rec.index || 0) / (kind === 'luot' ? 8 : 6) * TAU, side = rec.view === 'side';
        const put = (x, y, i) => {
            x = Math.round(x); y = Math.round(y);
            if (x < 0 || y < 0 || x >= W || y >= H) return;
            const o = (y * W + x) * 4;
            out[o] = src[i]; out[o + 1] = src[i + 1]; out[o + 2] = src[i + 2]; out[o + 3] = src[i + 3];
        };
        const line = side && kind === 'luot' ? spine(cx, len, k) : null;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (!src[i + 3]) continue;
            if (line) {
                if (y < NECK && x > cx - 13) { put(x, y, i); continue; }
                /* Tóc dài sau gáy cũng bay ngược về sau */
                if (y < NECK) { for (const h of [0, 0.5]) { const d = cx - 13 - x + h; put(x - h - d * 0.25 * k, y + Math.sin(wave + d * 0.3) * k * Math.min(1.6, d * 0.12), i); } continue; }
                for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
                    const s = y - NECK + a * 0.5, q = line[Math.min(line.length - 1, Math.floor(s))], f = s - Math.floor(s), w = (s / len) ** 2, u = x + b * 0.5 - cx + Math.sin(wave * 2 - s * 0.22) * 2.2 * w * k;
                    put(q.x - Math.sin(q.a) * f + u * Math.cos(q.a), q.y + Math.cos(q.a) * f + u * Math.sin(q.a), i);
                }
            } else if (kind === 'luot') {
                /* Bay về phía mình hoặc ra xa: thân dưới khuất bớt theo phối cảnh, vạt áo đánh nhẹ */
                const s = Math.max(0, y - NECK);
                put(x + Math.sin(wave * 2 - s * 0.2) * 1.6 * k * (s / len) ** 2, y - s * 0.34 * k, i);
            } else if (side) {
                /* Trên phi kiếm: gót đứng yên, càng lên cao càng chồm tới; phần sau lưng bị gió kéo lại */
                const up = Math.max(0, foot - y) / foot;
                for (const h of [0, 0.5]) { const back = Math.max(0, cx - 6 - x + h); put(x - h + up ** 1.25 * 25 * k - back * 0.24 * k * (0.7 + 0.3 * Math.sin(wave * 2 + y * 0.16)), y + up * 5 * k, i); }
            } else {
                const up = Math.max(0, foot - y) / foot;
                put(x + Math.sin(wave * 2 - y * 0.2) * 1.2 * k * (1 - up), y + up * 8 * k, i);
            }
        }
        return out;
    }

    /* Khung đã uốn của rec. k: 0 đứng yên giữa trời, 1 bay hết tốc */
    function uon(rec, kind, k) {
        const n = Math.round(Math.max(0, Math.min(1, k)) * STEPS);
        if (!n || !rec || rec.pixel !== 2 || rec.pending || rec.blank || !rec.canvas) return rec;
        let of = memo.get(rec.canvas);
        if (!of) memo.set(rec.canvas, of = new Map());
        const key = `${kind}${n}`, W = rec.canvas.width, H = rec.canvas.height;
        let c = of.get(key);
        if (!c) {
            const img = rec.canvas.getContext('2d').getImageData(0, 0, W, H);
            c = document.createElement('canvas');
            c.width = W; c.height = H;
            c.getContext('2d').putImageData(new ImageData(bend(img.data, W, H, rec, kind, n / STEPS), W, H), 0, 0);
            of.set(key, c);
        }
        const side = rec.view === 'side', q = n / STEPS, up = Math.max(0, -rec.headY) / rec.pay;
        const next = { ...rec, canvas: c, key: `${rec.key}|${key}` };
        if (kind === 'kiem') { if (side) next.headX = rec.headX + up ** 1.25 * 25 * q; next.headY = rec.headY + up * (side ? 5 : 8) * q; }
        return next;
    }

    /* Gót chân lệch đi đâu khi đang lướt (theo pixel tranh, chưa lật): để luồng khí toả ra đúng chỗ */
    const got = k => ({ x: -38 * k, y: -20 * k });
    const kieu = kind => (kind === 'fly' ? 'luot' : 'kiem');

    return { uon, got, kieu };
})();
