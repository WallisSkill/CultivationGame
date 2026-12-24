/* ===========================
    MỨC ĐỒ HỌA: tự chọn theo máy và tốc độ khung hình, người chơi đổi được trong Hệ thống.
    cao = nét theo màn hình (quá 3,7 triệu điểm ảnh, cỡ một màn 1440p, thì tối đa 2x), vua = 1.5x, thap = 1x và bớt hiệu ứng không khí.
=========================== */
const GameQuality = (() => {
    const KEY = 'tt_quality';
    const FPS_KEY = 'tt_show_fps';
    /* Mức tự hạ lần trước, dùng lại vài ngày để vào chơi không giật lại từ đầu */
    const AUTO_KEY = 'tt_quality_auto', AUTO_KEEP_MS = 3 * 864e5;
    const LEVELS = ['thap', 'vua', 'cao'];
    const LABEL = { auto: 'Tự động', thap: 'Thấp', vua: 'Vừa', cao: 'Cao' };
    const DPR = { thap: 1, vua: 1.5, cao: 2 };
    const MAX_PIXELS = 3.7e6;
    const SLOW_FPS = 38, VERY_SLOW_FPS = 24, WINDOW_MS = 1000, SLOW_WINDOWS = 5, SETTLE_MS = 6000;
    const read = key => { try { return localStorage.getItem(key); } catch (err) { return null; } };
    const write = (key, value) => { try { localStorage.setItem(key, value); } catch (err) { } };

    function guess() {
        if (typeof navigator === 'undefined') return 'vua';
        const last = read(AUTO_KEY)?.split('|');
        if (last && LEVELS.includes(last[0]) && Date.now() - last[1] < AUTO_KEEP_MS) return last[0];
        /* Safari không báo bộ nhớ: coi như chưa biết, không xếp vào máy yếu */
        const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 0;
        if (cores <= 4 && mem && mem <= 3) return 'thap';
        const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
        return coarse && (cores < 4 || (mem && (mem <= 3 || (mem <= 4 && cores <= 4)))) ? 'vua' : 'cao';
    }

    let choice = LABEL[read(KEY)] ? read(KEY) : 'auto';
    let auto = guess();
    let frames = 0, from = 0, fps = 0, slow = 0, quietUntil = SETTLE_MS;
    let before = null, capped = false;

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
        if (value === 'auto') { write(AUTO_KEY, ''); auto = guess(); capped = false; }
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
        if (choice !== 'auto' || capped || now < quietUntil) return;
        /* Máy tiết kiệm pin khóa ở 30 hình/giây: hạ mức không nhanh hơn thì trả lại mức cũ và thôi */
        if (before) {
            const { level: old, fps: was } = before;
            before = null;
            if (was >= 28 && was <= 31 && fps >= 28 && fps <= 31) { auto = old; capped = true; write(AUTO_KEY, ''); apply(); return; }
        }
        slow = fps < SLOW_FPS ? slow + (fps < VERY_SLOW_FPS ? 2 : 1) : 0;
        const i = LEVELS.indexOf(auto);
        if (slow < SLOW_WINDOWS || i <= 0) return;
        before = { level: auto, fps };
        auto = LEVELS[i - 1];
        slow = 0;
        quietUntil = now + SETTLE_MS;
        write(AUTO_KEY, `${auto}|${Date.now()}`);
        apply();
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

/* Tải ảnh và dữ liệu: mạng chập chờn hay rớt một lần, nên thử lại vài lần rồi mới chịu thua */
const LOAD_RETRIES = 3;
const LOAD_RETRY_MS = 400;
function loadImageAgain(img, src, onFail) {
    let n = 0;
    img.onerror = () => {
        if (++n > LOAD_RETRIES) { onFail?.(); return; }
        setTimeout(() => { img.src = `${src}${src.includes('?') ? '&' : '?'}r=${n}`; }, LOAD_RETRY_MS * n * n);
    };
    img.src = src;
}
async function fetchAgain(url, options) {
    for (let n = 1; ; n++) {
        try {
            const r = await fetch(url, options);
            if (r.ok) return r;
            throw new Error(`${r.status} ${url}`);
        } catch (err) {
            if (n > LOAD_RETRIES) throw err;
            await new Promise(done => setTimeout(done, LOAD_RETRY_MS * n * n));
        }
    }
}
