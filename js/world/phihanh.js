/* ===========================================================
   PHI HÀNH — ba bậc bay theo cảnh giới.
   - Ngự kiếm (Trúc Cơ): phải tập. Mỗi lần cất cánh chỉ trụ được một lúc; quá sức thì ngã, mất máu. Hạ xuống kịp thì không sao.
     Bãi Luyện Phi Hành (các thành, tông môn ở Phàm Giới) có đệm khí đỡ, bay qua vòng thì mau thạo.
   - Đạp không (Độ Kiếp): ngồi trong động phủ của mình mà lĩnh ngộ, xong là đi được, không cần tập ngoài trời.
   - Tự bay (Tán Tiên): tự nhiên biết.
   state.bay = { sword: giây đã tập, step: giây đã lĩnh ngộ }. Save cũ: cách bay nào cảnh giới đã qua thì coi như thạo.
=========================================================== */
const BAY = {
    modes: [
        { id: 'fly', realm: 9, speed: 2.4, state: 'fly', name: 'Tự bay', hud: 'Tự bay' },
        { id: 'step', realm: 7, speed: 2.1, state: 'fly_step', name: 'Đạp không', hud: 'Đạp không' },
        { id: 'sword', realm: 1, speed: 1.8, state: 'fly_sword', name: 'Ngự kiếm', hud: 'Phi kiếm' }
    ],
    steady: 60,          /* giây tập tới lúc bay vững, không ngã nữa */
    master: 300,         /* giây tập tới Viên Mãn, bay nhanh nhất */
    step: 180,           /* giây ngồi động phủ để lĩnh ngộ đạp không */
    air: [2.6, 9],       /* mới học trụ được mấy giây, sắp vững thì mấy giây */
    fallShare: 0.12,     /* ngã mất phần máu này của sinh lực tối đa, không chết vì ngã */
    fieldGain: 2.5,      /* trong bãi luyện, tập mau thạo hơn */
    hoopGain: 2.4,       /* bay qua một vòng được thêm mấy giây tập */
    cooldown: 1100,
    grounds: ['thanh_thuy', 'thanh_van', 'van_long', 'kiem_trung', 'thiet_cot', 'huyen_phap', 'van_thu', 'huyet_sat', 'hac_phong']
};
const BAY_RANKS = [[0, 'Sơ học'], [0.45, 'Tạm vững'], [1, 'Thành thạo'], [2.6, 'Thuần thục'], [5, 'Viên mãn']];

function bayData() {
    if (!state.bay) {
        const r = state.realmIndex || 0;
        state.bay = { sword: r >= 1 ? BAY.master : 0, step: r >= 7 ? BAY.step : 0 };
    }
    return state.bay;
}

const bayMortal = () => !!state.pham;
const baySteady = () => bayData().sword >= BAY.steady;
const bayStepKnown = () => (state.realmIndex || 0) >= 9 || bayData().step >= BAY.step;

/* Cách bay đang dùng được; đạp không chưa lĩnh ngộ thì vẫn ngự kiếm */
function bayMode(realm = state.realmIndex || 0) {
    if (bayMortal()) return null;
    return BAY.modes.find(m => realm >= m.realm && (m.id !== 'step' || bayStepKnown())) || null;
}

function bayRank() { const k = bayData().sword / BAY.steady; return [...BAY_RANKS].reverse().find(([at]) => k >= at)[1]; }

/* Mới học bay chậm, thạo dần thì nhanh dần */
function baySkill(mode = bayMode()) {
    if (!mode || mode.id !== 'sword') return 1;
    return 0.6 + 0.4 * Math.min(1, bayData().sword / BAY.master);
}

function bayWhy() {
    if (bayMortal()) return 'Người phàm không bay được';
    return 'Trúc Cơ mới ngự kiếm phi hành được';
}

/* ---------- Bãi Luyện Phi Hành ---------- */
const BayGround = {
    r: 330,
    get at() { return this.here() ? terrainActive()?.bay || null : null; },
    get hoops() { return this.at?.hoops || []; },
    here() { return BAY.grounds.includes(state.location) && typeof sceneState !== 'undefined' && !sceneState.room; },
    /* Chọn bãi lúc dựng cảnh (terrainEnter), trước khi rải cây đá, để cây đá chừa chỗ ra */
    locate(loc, spots, T) {
        if (!loc || !BAY.grounds.includes(loc.id) || !sceneIsField(loc)) return null;
        const P = scenePlaza(loc), rx = this.r * 1.1, boss = sceneBossSpot(loc);
        const places = [[1.62, 0.1], [-1.62, 0.1], [1.5, -0.8], [-1.5, -0.8], [1.5, 0.9], [-1.5, 0.9], [2.1, 0.4], [-2.1, 0.4], [0, -2.1], [2.6, 0.1], [-2.6, 0.1], [2.6, -1.7], [-2.6, -1.7], [2.9, -3], [-2.9, -3]].map(([a, b]) => ({ x: P.cx + a * P.rx, y: P.cy + b * P.ry }))
            .filter(p => !thanhNe(loc, p.x, p.y, this.r + 60) && !raoTrong(loc, p.x, p.y, this.r + 60) && p.x > rx + 60 && p.y > 300 && p.x < SCENE_W - rx - 60 && p.y < SCENE_H - 260);
        const score = p => {
            let n = 0;
            for (let i = 0; i < 40; i++) { const a = i * 2.4, d = this.r * Math.sqrt(i / 40); if (terrainSolidIn(T, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.62, 20)) n++; }
            return n + (spots || []).filter(s => Math.hypot(s.x - p.x, (s.y - p.y) / 0.62) < this.r + 60).length * 6 + (Math.hypot(boss.x - p.x, boss.y - p.y) < this.r + 260 ? 30 : 0);
        };
        const at = places.sort((a, b) => score(a) - score(b))[0];
        if (!at) return null;
        const hoops = Array.from({ length: 6 }, (_, i) => {
            const a = -Math.PI / 2 + i * Math.PI / 3;
            return { x: at.x + Math.cos(a) * this.r * 0.74, y: at.y + Math.sin(a) * this.r * 0.46, a, gotAt: -1e9 };
        });
        return { x: at.x, y: at.y, r: this.r, hoops, next: 0 };
    },
    place() { return this.at; },
    inside(x, y) { const at = this.at; return !!at && Math.hypot(x - at.x, (y - at.y) / 0.62) < this.r; }
};

function bayGo() {
    if (!BayGround.here()) { const to = BAY.grounds.find(id => canEnterLocation(id) && id !== state.location); if (to) travelTo(to); return; }
    if (typeof ActionField === 'undefined' || !ActionField.running || !BayGround.place(ActionField)) return;
    document.querySelectorAll('.world-modal').forEach(m => { m.style.display = 'none'; });
    if (typeof closeGameWindow === 'function') ['quest', 'hero'].forEach(closeGameWindow);
    sceneState.tx = BayGround.at.x;
    sceneState.ty = BayGround.at.y;
    showToast('Đang tới Bãi Luyện Phi Hành.', 'info');
}

/* ---------- cất cánh, giữ thăng bằng, ngã ---------- */
function bayTakeoff(F, p) {
    if (F.now < (p.bayRest || 0)) { F.say('Chân còn run, đợi một chút'); return false; }
    const mode = bayMode();
    if (!mode) {
        /* Chưa đủ cảnh giới mà vẫn cố: nhảy lên được một nhịp rồi rơi */
        F.say(bayWhy());
        bayFall(F, p, 'Ngươi nhảy lên, chới với một nhịp rồi rơi phịch xuống');
        return false;
    }
    p.flying = true;
    p.flyState = mode.state;
    p.bayLeft = mode.id === 'sword' && !baySteady() ? BAY.air[0] + (BAY.air[1] - BAY.air[0]) * Math.min(1, bayData().sword / BAY.steady) : Infinity;
    p.bayAir = p.bayLeft;
    p.wobble = 0;
    F.say(p.bayLeft < Infinity ? 'Kiếm còn chao. Hạ xuống trước khi ngã!' : { sword: 'Ngự kiếm phi hành', step: 'Đạp không mà đi', fly: 'Tự bay' }[mode.id] + (F.input?.touch ? '' : ', Q để hạ xuống'));
    return true;
}

function bayFall(F, p, text) {
    const soft = BayGround.inside(p.x, p.y);
    p.flying = false;
    p.flyState = null;
    p.wobble = 0;
    p.bayRest = F.now + BAY.cooldown;
    F.ctx?.fx?.spawn?.('splash', p.x, p.y, { radius: 34, tint: '#cbb892' });
    F.ctx?.fx?.shake?.(soft ? 2 : 5);
    if (!soft && !state.pham && (state.realmIndex || 0) >= 1 && !state.bayHint) { state.bayHint = 1; log('Ngự kiếm phải tập. Tới Bãi Luyện Phi Hành (bảng Nhân vật, mục Phi hành): ở đó có đệm khí đỡ, ngã không đau.'); showToast('Chưa thạo ngự kiếm. Hãy tập ở Bãi Luyện Phi Hành.', 'warn'); }
    if (soft) { F.say('Đệm khí của bãi luyện đỡ lấy ngươi'); return; }
    const hurt = Math.max(1, Math.round(p.maxHp * BAY.fallShare));
    p.hp = Math.max(1, p.hp - hurt);
    state.hp = Math.max(1, Math.floor(p.hp));
    p.staggerUntil = Math.max(p.staggerUntil || 0, F.now + 700);
    F.ctx?.fx?.number?.(p.x, p.y - 60, hurt, { color: '#ff8a6a' });
    F.say(`${text || 'Mất thăng bằng, ngươi ngã xuống'}: mất ${formatNumber(hurt)} máu`);
}

/* Gọi mỗi khung hình khi người chơi đang bay */
function bayFlying(F, p, dt) {
    if (p.flyState !== 'fly_sword') { p.wobble = 0; return; }
    const d = bayData(), wasSteady = baySteady(), before = bayRank(), ground = BayGround.inside(p.x, p.y);
    const moving = Math.hypot(p.vx || 0, p.vy || 0) > 20;
    if (d.sword < BAY.master) d.sword = Math.min(BAY.master, d.sword + dt * (moving ? 1 : 0.35) * (ground ? BAY.fieldGain : 1));
    if (ground) {
        const at = BayGround.at, h = at.hoops[at.next];
        if (h && Math.hypot(p.x - h.x, (p.y - h.y) / 0.7) < 46) {
            h.gotAt = F.now;
            at.next = (at.next + 1) % at.hoops.length;
            d.sword = Math.min(BAY.master, d.sword + BAY.hoopGain);
            if (p.bayLeft < Infinity) p.bayLeft = Math.min(p.bayAir, p.bayLeft + 1.6);
            F.ctx?.fx?.spawn?.('splash', h.x, h.y - 40, { radius: 26, tint: '#ffe39a' });
        }
    }
    if (!wasSteady && baySteady()) { p.bayLeft = Infinity; p.wobble = 0; F.say('Kiếm đã nghe lời. Từ nay ngự kiếm không ngã nữa!'); log('Ngự kiếm đã thành thạo: bay đâu cũng vững.'); }
    else if (before !== bayRank()) F.say(`Ngự kiếm: ${bayRank()}`);
    if (p.bayLeft === Infinity) return;
    p.bayLeft -= dt;
    p.wobble = Math.max(0, Math.min(1, 1.25 - p.bayLeft / Math.max(1.4, p.bayAir * 0.6)));
    if (p.bayLeft <= 0) bayFall(F, p);
}

/* ---------- lĩnh ngộ đạp không trong động phủ ---------- */
function bayStudying() { return !bayMortal() && (state.realmIndex || 0) >= 7 && !bayStepKnown() && !!state.autoTrain && !!state.veinSeat; }

function bayStudy(sec) {
    if (!bayStudying()) return;
    const d = bayData();
    d.step = Math.min(BAY.step, d.step + sec);
    if (d.step < BAY.step) return;
    log('Ngồi nghe hơi thở của trời đất, ngươi chợt hiểu: không khí cũng là một bậc thềm. Từ nay đạp không mà đi, không cần phi kiếm.');
    showToast('Lĩnh ngộ Đạp Không: bấm nút bay để thử.', 'info');
}

/* Một dòng cho bảng nhân vật */
function bayText() {
    const realm = state.realmIndex || 0, mode = bayMode();
    if (bayMortal() || realm < 1) return 'Trúc Cơ mới học được ngự kiếm';
    if (realm >= 9) return 'Tự bay, trời đất không còn níu chân';
    if (realm >= 7 && !bayStepKnown()) return `Ngự kiếm ${bayRank()}. Đạp không: ngồi trong động phủ lĩnh ngộ, ${Math.floor(bayData().step / BAY.step * 100)}%`;
    if (mode.id === 'step') return 'Đạp không, mỗi bước đẩy một nhịp khí';
    const k = Math.min(100, Math.floor(bayData().sword / (baySteady() ? BAY.master : BAY.steady) * 100));
    return `Ngự kiếm ${bayRank()}, ${baySteady() ? `tới viên mãn ${k}%` : `tới lúc vững ${k}%`}`;
}

/* ---------- vẽ bãi luyện ---------- */
function bayDrawHoop(g, h, now, on, front) {
    const y = h.y - 46 + Math.sin(now / 700 + h.a) * 4, hit = Math.max(0, 1 - (now - h.gotAt) / 600);
    g.save();
    g.translate(h.x, y);
    g.beginPath();
    g.rect(front ? 0 : -60, -80, 60, 160);
    g.clip();
    g.strokeStyle = on ? '#8a5a1c' : '#5a4a34';
    g.lineWidth = 9;
    g.beginPath(); g.ellipse(0, 0, 25, 38, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = on ? '#ffd976' : '#c9b27a';
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(0, 0, 25, 38, 0, 0, Math.PI * 2); g.stroke();
    if (on || hit) {
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = `rgba(255,232,150,${(0.35 + 0.2 * Math.sin(now / 200) + hit * 0.5).toFixed(2)})`;
        g.lineWidth = 11 + hit * 10;
        g.beginPath(); g.ellipse(0, 0, 25 + hit * 12, 38 + hit * 16, 0, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
}

function bayDrawGround(F, g, now) {
    const at = BayGround.place(F);
    if (!at || !F.inView(at.x, at.y, BayGround.r * 1.3)) return;
    const r = BayGround.r;
    g.save();
    g.translate(at.x, at.y);
    g.scale(1, 0.62);
    /* Sân cát nện, viền đá, hình kiếm ở giữa */
    const sand = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    sand.addColorStop(0, 'rgba(214,190,140,.62)');
    sand.addColorStop(0.82, 'rgba(196,170,120,.52)');
    sand.addColorStop(1, 'rgba(170,144,98,0)');
    g.fillStyle = sand;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 44; i++) {
        const a = i * Math.PI * 2 / 44, k = i % 3;
        g.fillStyle = ['#8d8672', '#a39a82', '#777060'][k];
        g.strokeStyle = 'rgba(30,24,16,.6)';
        g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, 15 + k * 2, 13, a, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.strokeStyle = 'rgba(110,84,48,.5)';
    g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, r * 0.52, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(110,84,48,.42)';
    g.beginPath(); g.moveTo(0, -r * 0.42); g.lineTo(9, -r * 0.3); g.lineTo(9, r * 0.14); g.lineTo(40, r * 0.14); g.lineTo(40, r * 0.18); g.lineTo(8, r * 0.18); g.lineTo(8, r * 0.36); g.lineTo(-8, r * 0.36); g.lineTo(-8, r * 0.18); g.lineTo(-40, r * 0.18); g.lineTo(-40, r * 0.14); g.lineTo(-9, r * 0.14); g.lineTo(-9, -r * 0.3); g.closePath(); g.fill();
    g.restore();
}

/* Gắn vào cánh đồng: sân ở mặt đất, vòng vàng xen với người theo chiều sâu */
if (typeof ActionField !== 'undefined') (function bayField() {
    const ground = ActionField.drawGround, units = ActionField.collectUnits;
    ActionField.drawGround = function (g, now) { ground.call(this, g, now); try { bayDrawGround(this, g, now); } catch (err) { console.warn(err); } };
    ActionField.collectUnits = function (now) {
        const list = units.call(this, now), at = BayGround.place(this);
        if (!at || bayMortal() || !this.inView(at.x, at.y, 420)) return list;
        const learn = (state.realmIndex || 0) >= 1 && (state.realmIndex || 0) < 7;
        at.hoops.forEach((h, i) => {
            const on = learn && i === at.next;
            list.push({ y: h.y - 2, draw: g => {
                g.fillStyle = 'rgba(12,8,4,.26)'; g.beginPath(); g.ellipse(h.x, h.y, 20, 7, 0, 0, Math.PI * 2); g.fill();
                bayDrawHoop(g, h, now, on, false);
            } }, { y: h.y + 3, draw: g => bayDrawHoop(g, h, now, on, true) });
        });
        list.push({ y: at.y - BayGround.r * 0.62, draw: g => this.label(g, 'Bãi Luyện Phi Hành', at.x, at.y - BayGround.r * 0.62 - 22, '#ffe39a', 14, true) });
        return list;
    };
})();

wrapStoryGlobal('advanceWorld', original => sec => { bayStudy(sec); original(sec); });

if (typeof window !== 'undefined') Object.assign(window, { bayGo, bayText });
