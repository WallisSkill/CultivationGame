/* ===========================
    MỨC ĐỒ HỌA: tự chọn theo máy và tốc độ khung hình, người chơi đổi được trong Hệ thống.
    cao = nét theo màn hình (quá 3,7 triệu điểm ảnh, cỡ một màn 1440p, thì tối đa 2x), vua = 1.5x, thap = 1x và bớt hiệu ứng không khí.
=========================== */
const GameQuality = (() => {
    const KEY = 'tt_quality';
    const FPS_KEY = 'tt_show_fps';
    const LEVELS = ['thap', 'vua', 'cao'];
    const LABEL = { auto: 'Tự động', thap: 'Thấp', vua: 'Vừa', cao: 'Cao' };
    const DPR = { thap: 1, vua: 1.5, cao: 2 };
    const MAX_PIXELS = 3.7e6;
    const SLOW_FPS = 38, WINDOW_MS = 1000, SLOW_WINDOWS = 5, SETTLE_MS = 6000;
    const read = key => { try { return localStorage.getItem(key); } catch (err) { return null; } };
    const write = (key, value) => { try { localStorage.setItem(key, value); } catch (err) { } };

    function guess() {
        if (typeof navigator === 'undefined') return 'vua';
        const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
        if (cores <= 4 && mem <= 3) return 'thap';
        const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
        return coarse && (cores < 8 || mem < 6) ? 'vua' : 'cao';
    }

    let choice = LABEL[read(KEY)] ? read(KEY) : 'auto';
    let auto = guess();
    let frames = 0, from = 0, fps = 0, slow = 0, quietUntil = SETTLE_MS;

    const level = () => (choice === 'auto' ? auto : choice);

    function apply() {
        if (typeof document !== 'undefined') document.documentElement.dataset.quality = level();
        /* Hiệu ứng chiêu theo cùng mức; báo để nhả bớt ảnh ngay khi hạ */
        if (typeof ActionSkillArt !== 'undefined') ActionSkillArt.setLevel();
    }

    /* Mức cao: màn 3x cỡ điện thoại vẽ đủ điểm ảnh để nhân vật pixel không bị kéo nhòe, miễn tổng số điểm ảnh còn trong ngưỡng */
    function dpr() {
        if (typeof window === 'undefined') return 1;
        const full = window.devicePixelRatio || 1;
        if (level() === 'cao' && window.innerWidth * window.innerHeight * full * full <= MAX_PIXELS) return full;
        return Math.min(DPR[level()], full);
    }

    function set(value) {
        if (!LABEL[value]) return;
        choice = value;
        if (value === 'auto') auto = guess();
        slow = 0;
        quietUntil = performance.now() + SETTLE_MS;
        write(KEY, value);
        apply();
    }

    /* Gọi mỗi khung hình khi đang vẽ cánh đồng hoặc trận. Chậm liền nhiều giây thì hạ một mức; chỉ hạ, không nhấp nhô lên xuống */
    function frame(now) {
        if (!from || now - from > WINDOW_MS * 3) { from = now; frames = 0; slow = 0; quietUntil = Math.max(quietUntil, now + 1500); return; }
        frames++;
        if (now - from < WINDOW_MS) return;
        fps = Math.round(frames * 1000 / (now - from));
        from = now;
        frames = 0;
        if (choice !== 'auto' || now < quietUntil) return;
        slow = fps < SLOW_FPS ? slow + 1 : 0;
        const i = LEVELS.indexOf(auto);
        if (slow >= SLOW_WINDOWS && i > 0) { auto = LEVELS[i - 1]; slow = 0; quietUntil = now + SETTLE_MS; apply(); }
    }

    apply();
    return {
        frame, set, level, label: LABEL,
        get choice() { return choice; },
        get fps() { return fps; },
        dpr,
        showFps: () => read(FPS_KEY) === '1',
        setShowFps: on => write(FPS_KEY, on ? '1' : '0')
    };
})();

if (typeof window !== 'undefined') window.GameQuality = GameQuality;
