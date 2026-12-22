/* ===========================================================
   LINH QUANG — vầng sáng trắng sau lưng: quầng mềm, vòng trận mảnh, tia sáng tỏa ra
   và tám lưỡi quang nhận màu linh căn. Cảnh giới nào cũng hiện, càng lên cao càng rõ, từ Nguyên Anh
   thì có thêm tám lưỡi quang;
   độ kiếp và lúc vừa đột phá thì bừng sáng. Popup đột phá dùng đúng bộ hình này.
=========================================================== */
const LINH_QUANG = { realm: 3, base: 0.68, perRealm: 0.03, max: 1, sit: 0.9, fight: 0.65, r: 96, flashMs: 12000 };
const LINH_QUANG_EL = { 'Kim': '255,226,140', 'Mộc': '96,226,150', 'Thủy': '120,204,255', 'Hỏa': '255,150,96', 'Thổ': '226,190,120' };

const LinhQuang = (() => {
    const SIZE = 512, HALF = SIZE / 2, TAU = Math.PI * 2;
    const sheets = {};
    let flashAt = -Infinity;

    function sheet(name, paint) {
        if (sheets[name]) return sheets[name];
        const c = document.createElement('canvas');
        c.width = c.height = SIZE;
        const g = c.getContext('2d');
        g.translate(HALF, HALF);
        paint(g);
        return (sheets[name] = c);
    }

    const rays = () => sheet('rays', g => {
        for (let i = 0; i < 72; i++) {
            const a = i / 72 * TAU, len = 150 + ((i * 37) % 11) * 9, w = 0.008 + ((i * 13) % 5) * 0.003;
            const grad = g.createLinearGradient(Math.cos(a) * 40, Math.sin(a) * 40, Math.cos(a) * len, Math.sin(a) * len);
            grad.addColorStop(0, 'rgba(255,255,255,0)');
            grad.addColorStop(0.35, 'rgba(255,255,246,.6)');
            grad.addColorStop(1, 'rgba(255,255,240,0)');
            g.fillStyle = grad;
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(Math.cos(a - w) * len, Math.sin(a - w) * len);
            g.lineTo(Math.cos(a + w) * len, Math.sin(a + w) * len);
            g.fill();
        }
    });

    const glow = () => sheet('glow', g => {
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, 214);
        [[0, 0.96], [0.45, 0.9], [0.66, 0.74], [0.8, 0.5], [0.9, 0.2], [1, 0]].forEach(([at, a]) => grad.addColorStop(at, `rgba(255,255,255,${a})`));
        g.fillStyle = grad;
        g.fillRect(-HALF, -HALF, SIZE, SIZE);
    });

    const ring = () => sheet('ring', g => {
        g.shadowColor = '#fff';
        g.shadowBlur = 14;
        g.strokeStyle = 'rgba(255,255,255,.96)';
        const circle = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
        circle(168, 6);
        circle(150, 1.6);
        circle(184, 1.4);
        g.shadowBlur = 5;
        for (let i = 0; i < 48; i++) {
            const a = i / 48 * TAU, long = i % 6 === 0;
            g.lineWidth = long ? 3 : 1.3;
            g.beginPath();
            g.moveTo(Math.cos(a) * 151, Math.sin(a) * 151);
            g.lineTo(Math.cos(a) * (long ? 136 : 144), Math.sin(a) * (long ? 136 : 144));
            g.stroke();
        }
    });

    const blades = tint => sheet(`blades${tint}`, g => {
        for (let i = 0; i < 8; i++) {
            g.save();
            g.rotate(i / 8 * TAU);
            g.shadowColor = `rgb(${tint})`;
            g.shadowBlur = 10;
            g.fillStyle = `rgba(${tint},.92)`;
            g.beginPath();
            g.moveTo(248, 0); g.lineTo(196, 5.5); g.lineTo(126, 4); g.lineTo(118, 0); g.lineTo(126, -4); g.lineTo(196, -5.5);
            g.closePath();
            g.fill();
            g.fillRect(132, -10, 4, 20);
            g.shadowBlur = 0;
            g.fillStyle = 'rgba(255,255,255,.9)';
            g.fillRect(138, -0.9, 98, 1.8);
            g.restore();
        }
    });

    const tintNow = () => LINH_QUANG_EL[state.root?.elements?.[0]] || LINH_QUANG_EL['Kim'];

    /* k: độ sáng 0..1; full: hiện cả quang nhận */
    function draw(g, x, y, r, now, k, full) {
        const put = (c, turn, a, s = 1) => {
            const d = r * s * SIZE / 184;
            g.save();
            g.globalAlpha = Math.min(1, a);
            g.translate(x, y);
            if (turn) g.rotate(turn);
            g.drawImage(c, -d / 2, -d / 2, d, d);
            g.restore();
        };
        const beat = 1 + Math.sin(now / 800) * 0.03;
        put(glow(), 0, k * (full ? 1 : 0.85), beat);
        put(rays(), now / 16000, k, beat);
        put(ring(), -now / 9000, k);
        if (full) put(blades(tintNow()), now / 5200, k);
    }

    function level(p, fighting) {
        const Q = LINH_QUANG, realm = state.realmIndex || 0, now = performance.now();
        const flash = Math.max(0, 1 - (now - flashAt) / Q.flashMs);
        if (typeof trialActive === 'function' && trialActive()) return { k: 1, full: true };
        if (flash > 0) return { k: Math.min(1, 0.4 + flash * 1.4), full: true };
        const own = Math.min(Q.max, Q.base + realm * Q.perRealm), full = realm >= Q.realm && !fighting;
        if (state.autoTrain) return { k: Math.max(own, Q.sit), full };
        return { k: fighting ? own * Q.fight : own, full };
    }

    function behind(g, p, now, fighting) {
        if (p.state === 'dead') return;
        const { k, full } = level(p, fighting);
        if (k <= 0) return;
        draw(g, p.x, p.y - 40, LINH_QUANG.r * (full ? 1.15 : 0.88), now, k, full);
    }

    /* Popup đột phá và khung nhân vật: cùng bộ hình, xếp lớp bằng ảnh để CSS xoay */
    function html() {
        const img = (c, cls) => `<img class="${cls}" src="${c.url || (c.url = c.toDataURL())}" alt="" draggable="false">`;
        return `<i class="ascend-halo" aria-hidden="true">${img(glow(), 'lq-glow')}${img(rays(), 'lq-rays')}${img(ring(), 'lq-ring')}${img(blades(tintNow()), 'lq-blades')}</i>`;
    }

    return { behind, draw, html, flash() { flashAt = performance.now(); } };
})();
