/* ===========================
    THỂ CHẤT — hệ song song với linh căn
    Gần như ai cũng là Phàm thể. Thể chất đặc biệt cực hiếm; vật phẩm chỉ khám phá
    hoặc đánh thức thể chất có sẵn, không bao giờ tạo ra thể chất mới.
    state.physique = { id, stage, hidden, sensed? }
      id     : thể chất đang hiển lộ ('pham' nếu chưa có)
      stage  : mốc trưởng thành 0..3 (Sơ Hiển, Tiểu Thành, Đại Thành, Viên Mãn)
      hidden : id thể chất đang ngủ yên (null nếu không có)
   =========================== */

const PHYSIQUE_TIERS = [
    { name: 'Phàm thể', color: '#b9b2a3' },
    { name: 'Dị thể', color: '#7fc8a9' },
    { name: 'Linh thể', color: '#6fa8ff' },
    { name: 'Thánh thể', color: '#ffcf5a' },
    { name: 'Hỗn Độn thể', color: '#d88cff' }
];

const PHYSIQUE_STAGES = ['Sơ Hiển', 'Tiểu Thành', 'Đại Thành', 'Viên Mãn'];
const PHYSIQUE_STAGE_REALM = [0, 6, 14, 22];
const PHYSIQUE_STAGE_SCALE = [1, 1.2, 1.45, 1.75];

/* Thánh thể trưởng thành muộn: đầu game yếu và tu chậm hơn, càng lên cao càng vượt trội */
const PHYSIQUE_BLOOM_STAT = [[0, 0.85], [4, 0.92], [8, 1.05], [14, 1.25], [20, 1.45], [26, 1.65], [31, 1.85]];
const PHYSIQUE_BLOOM_XP = [[0, 0.75], [4, 0.85], [8, 1], [18, 1.15], [31, 1.3]];

/* stat: phần cộng theo tỉ lệ; el: hệ linh căn cộng hưởng (Dị thể); xp/brk: nội tại; flaw: nhược điểm */
const PHYSIQUES = {
    pham: { tier: 0, name: 'Phàm thể', desc: 'Thân thể phàm nhân, không có gì đặc biệt.' },

    kim_cuong: { tier: 1, name: 'Kim Cương thể', el: 'Kim', stat: { defense: 0.08 }, desc: 'Da thịt cứng như kim thạch.' },
    liet_diem: { tier: 1, name: 'Liệt Diễm thể', el: 'Hỏa', stat: { power: 0.06 }, desc: 'Khí huyết nóng như lửa, ra đòn bạo liệt.' },
    bang_tam: { tier: 1, name: 'Băng Tâm thể', el: 'Thủy', stat: { hp: 0.07 }, desc: 'Tâm tĩnh như băng, khí tức kéo dài.' },
    phong_linh: { tier: 1, name: 'Phong Linh thể', el: 'Mộc', stat: { power: 0.05 }, xp: 0.03, desc: 'Thân nhẹ như gió, linh khí lưu chuyển nhanh.' },
    moc_linh: { tier: 1, name: 'Mộc Linh thể', el: 'Mộc', stat: { hp: 0.08 }, desc: 'Sinh cơ dồi dào như cổ mộc.' },
    hau_tho: { tier: 1, name: 'Hậu Thổ thể', el: 'Thổ', stat: { defense: 0.06, hp: 0.02 }, desc: 'Vững như đại địa.' },

    thuan_duong: {
        tier: 2, name: 'Thuần Dương thể', stat: { power: 0.14 }, xp: 0.1, brkAt: [4, 9, 14, 19, 24, 29], brk: -0.1,
        desc: 'Dương khí thuần túy, tu luyện thần tốc.', flaw: 'Dương cực khó hóa: đột phá ở vài mốc đại cảnh khó hơn.'
    },
    thai_am: {
        tier: 2, name: 'Thái Âm thể', stat: { power: 0.12, defense: 0.04, hp: -0.06 }, xp: 0.1,
        desc: 'Âm khí Thái Âm hội tụ, công pháp băng hàn uy lực.', flaw: 'Hàn độc trong máu: khí huyết suy hơn người thường.'
    },
    loi_linh: {
        tier: 2, name: 'Lôi Linh thể', stat: { power: 0.15, defense: -0.05 }, brk: 0.03,
        desc: 'Thân mang lôi văn, dễ dẫn thiên lôi phá cảnh.', flaw: 'Lôi phệ thân: phòng ngự yếu hơn.'
    },
    kiem_cot: {
        tier: 2, name: 'Kiếm Cốt', stat: { power: 0.13, defense: 0.03, hp: -0.05 }, brk: 0.02,
        desc: 'Xương cốt như kiếm, kiếm ý thiên thành.', flaw: 'Kiếm khí cắt kinh mạch: khí huyết hao hụt.'
    },
    bat_diet: {
        tier: 2, name: 'Bất Diệt Huyết thể', stat: { hp: 0.15, defense: 0.05 }, xp: -0.08,
        desc: 'Huyết mạch bất diệt, khó bị giết chết.', flaw: 'Khí huyết nuốt linh khí: tu luyện chậm hơn.'
    },

    hoang_co: { tier: 3, name: 'Hoang Cổ Thánh thể', bloom: true, stat: { defense: 0.05, hp: 0.05 }, desc: 'Thể chất thượng cổ, nhục thân vô song.' },
    tien_thien_dao: { tier: 3, name: 'Tiên Thiên Đạo thể', bloom: true, xp: 0.05, desc: 'Sinh ra đã hợp với Đạo, ngộ tính kinh người.' },
    cuu_u_ma: { tier: 3, name: 'Cửu U Ma thể', bloom: true, stat: { power: 0.06 }, desc: 'Ma khí Cửu U, sát phạt vô tận.' },

    hon_don: { tier: 4, name: 'Hỗn Độn chi thể', stat: { power: 0.6, defense: 0.6, hp: 0.6 }, xp: 0.3, brk: 0.05, desc: 'Thể chất từ thuở hỗn độn sơ khai, vạn pháp bất xâm.' }
};

const PHYSIQUE_POOL = tier => Object.keys(PHYSIQUES).filter(id => PHYSIQUES[id].tier === tier);

function physiquePick(tier) {
    const pool = PHYSIQUE_POOL(tier);
    return pool[Math.floor(Math.random() * pool.length)];
}

/* Tỷ lệ lúc tạo: ~97% Phàm, 2,5% Dị, 0,45% Linh, 0,05% Thánh. Hỗn Độn không tung.
   Khoảng 2% Phàm thể mang một Dị thể (85%) hoặc Linh thể (15%) ngủ yên. */
function rollPhysique() {
    const admin = (typeof ADMIN_NAMES !== 'undefined' && ADMIN_NAMES.includes(state.name)) || (typeof isGameAdmin === 'function' && isGameAdmin());
    if (admin) return { id: 'hoang_co', stage: 0, hidden: null };
    const roll = Math.random() * 100;
    if (roll < 0.05) return { id: physiquePick(3), stage: 0, hidden: null };
    if (roll < 0.5) return { id: physiquePick(2), stage: 0, hidden: null };
    if (roll < 3) return { id: physiquePick(1), stage: 0, hidden: null };
    const hidden = Math.random() < 0.02 ? physiquePick(Math.random() < 0.85 ? 1 : 2) : null;
    return { id: 'pham', stage: 0, hidden };
}

function currentPhysique() {
    return (typeof state !== 'undefined' && state && state.physique) || null;
}

function physiqueDef(phys = currentPhysique()) {
    return PHYSIQUES[phys?.id] || PHYSIQUES.pham;
}

function physiqueCurve(points, x) {
    if (x <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
        const [x1, y1] = points[i], [x0, y0] = points[i - 1];
        if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return points[points.length - 1][1];
}

/* Hệ số chỉ số gốc { power, defense, hp } theo thể chất, cảnh giới và mốc trưởng thành */
function physiqueStatFactor(phys = currentPhysique(), realm = 0, stage = 0, elements) {
    const def = physiqueDef(phys);
    const out = { power: 1, defense: 1, hp: 1 };
    if (!def.tier) return out;
    const scale = PHYSIQUE_STAGE_SCALE[phys?.stage || 0] || 1;
    const els = elements || (typeof state !== 'undefined' && state?.root?.elements) || [];
    const resonance = def.el && els.includes(def.el) ? 1.4 : 1;
    const bloom = def.bloom ? physiqueCurve(PHYSIQUE_BLOOM_STAT, realm + stage / 4) - 1 : 0;
    ['power', 'defense', 'hp'].forEach(k => {
        const flat = (def.stat?.[k] || 0) * resonance;
        const gain = flat > 0 ? flat * scale : flat;
        const grow = bloom > 0 ? bloom * scale : bloom;
        out[k] = Math.max(0.5, 1 + gain + grow);
    });
    return out;
}

function physiqueXpFactor(realm = 0, phys = currentPhysique()) {
    const def = physiqueDef(phys);
    const base = def.bloom ? physiqueCurve(PHYSIQUE_BLOOM_XP, realm) : 1;
    return Math.max(0.3, base + (def.xp || 0));
}

function physiqueBreakMod(realm = 0, phys = currentPhysique()) {
    const def = physiqueDef(phys);
    if (!def.brk) return 0;
    if (def.brkAt) return def.brkAt.includes(realm) ? def.brk : 0;
    return def.brk;
}

/* Đổi thể chất làm lệch chỉ số gốc đã cộng dồn: bù phần chênh lệch một lần */
function physiqueRebase(mutate) {
    const realm = state.realmIndex || 0, stage = state.realmStage || 0, rank = state.root?.rank || 0;
    const before = baseStatsFor(realm, stage, rank);
    mutate();
    const after = baseStatsFor(realm, stage, rank);
    state.power = Math.max(1, (state.power || 0) + after.power - before.power);
    state.defense = Math.max(0, (state.defense || 0) + after.defense - before.defense);
    state.maxHp = Math.max(1, (state.maxHp || 0) + after.hp - before.hp);
    if (typeof recalculateStats === 'function') recalculateStats();
    if (typeof normalizeVitals === 'function') normalizeVitals();
}

function physiqueName(phys = currentPhysique(), withStage = true) {
    const def = physiqueDef(phys);
    const stage = def.tier && withStage ? ` · ${PHYSIQUE_STAGES[phys?.stage || 0]}` : '';
    return `${def.name}${stage}`;
}

function physiqueHtml(phys = currentPhysique()) {
    const def = physiqueDef(phys);
    const tier = PHYSIQUE_TIERS[def.tier];
    let html = `<span style="color:${tier.color}" title="${def.desc}${def.flaw ? ' — Nhược điểm: ' + def.flaw : ''}">${physiqueName(phys)}</span>`;
    if (def.tier) html += ` <small style="opacity:.75">(${tier.name})</small>`;
    if (!def.tier && phys?.hidden && phys.sensed) html += ' <small style="opacity:.75" title="Đá Thử Thể từng rung động — trong thân có gì đó đang ngủ yên">(?)</small>';
    return html;
}

/* Lời dẫn lúc ra đời, nối sau lời dẫn linh căn. Thể chất ẩn thì chính họ cũng không biết. */
const PHYSIQUE_BIRTH_LINES = [
    null,
    def => [`Bà đỡ ôm đứa trẻ lên, khẽ giật mình: thân thể ấy mang dị tượng — ${def.name}.`, def.desc],
    def => [`Đêm ấy linh khí trong vòng mười dặm cuộn về một chỗ. Lão nhân trong thôn run giọng: "Là ${def.name}…"`, def.desc, def.flaw ? `Nhưng phúc họa đi đôi — ${def.flaw}` : ''],
    def => ['Ngày ngươi ra đời, trời đất im bặt. Mây chín màu che kín bầu trời suốt ba ngày.', `Trong cổ tịch có ghi: vạn năm mới có một ${def.name}.`, 'Thánh thể trưởng thành muộn: con đường đầu gian nan hơn người, nhưng càng về sau càng không ai bì kịp.'],
    def => ['Hỗn độn khí quấn quanh tã lót. Thiên Đạo dường như cũng phải ngoảnh nhìn.', def.desc]
];

function physiqueStoryLines(phys = currentPhysique()) {
    const def = physiqueDef(phys);
    const fn = PHYSIQUE_BIRTH_LINES[def.tier];
    return fn ? ['', ...fn(def).filter(Boolean)] : [];
}

function announcePhysique() {
    const def = physiqueDef();
    if (!def.tier || typeof log !== 'function') return;
    log(`🧬 Thể chất: ${def.name} (${PHYSIQUE_TIERS[def.tier].name}) — ${def.desc}${def.flaw ? ' Nhược điểm: ' + def.flaw : ''}`);
}

/* Save cũ chưa có thể chất: tung một lần, cùng tỷ lệ */
function ensurePhysique() {
    if (typeof state === 'undefined' || !state || state.physique || !state.root?.elements) return;
    const rolled = rollPhysique();
    physiqueRebase(() => { state.physique = rolled; });
    announcePhysique();
}

function physiqueAwakeningScene(def, reason) {
    const lead = {
        breakthrough: 'Giữa lúc đột phá, một luồng nhiệt từ sâu trong cốt tủy bùng lên.',
        story: 'Giữa ranh giới sinh tử, thứ gì đó trong huyết mạch chợt mở mắt.',
        item: 'Dược lực tràn qua kinh mạch, đánh thức thứ vẫn ngủ yên trong thân ngươi.'
    }[reason] || 'Thứ gì đó trong huyết mạch chợt tỉnh giấc.';
    return [lead, `Thể chất ẩn thức tỉnh: ${def.name} (${PHYSIQUE_TIERS[def.tier].name})!`, def.desc, def.flaw ? `Nhược điểm: ${def.flaw}` : ''].filter(Boolean);
}

/* Đánh thức thể chất ẩn đã có sẵn. Không có thì không làm gì (không bao giờ tạo mới). */
function awakenPhysique(reason = 'story') {
    const phys = state.physique;
    if (!phys || !phys.hidden || !PHYSIQUES[phys.hidden]) return false;
    const id = phys.hidden;
    physiqueRebase(() => { state.physique = { id, stage: 0, hidden: null }; });
    const def = PHYSIQUES[id];
    physiqueAwakeningScene(def, reason).forEach(line => log(`🧬 ${line}`));
    if (typeof showToast === 'function') showToast(`🧬 Thể chất thức tỉnh: ${def.name}!`, 'success');
    if (typeof renderAll === 'function') renderAll();
    return true;
}

/* Gọi sau mỗi lần đột phá đại cảnh giới: thể chất ẩn có 30% thức tỉnh, chắc chắn từ cảnh giới thứ 5 */
function physiqueOnMajorBreakthrough(prevRealm, newRealm) {
    if (!state.physique?.hidden) return false;
    if (newRealm >= 5 || Math.random() < 0.3) return awakenPhysique('breakthrough');
    return false;
}

/* Đá Thử Thể: chỉ khám phá. Đan Tẩy Tủy: đánh thức nếu có sẵn. */
function physiqueTestStone() {
    const phys = state.physique, def = physiqueDef();
    if (def.tier) log(`🪨 Đá Thử Thể sáng rực: ${def.name}.`);
    else if (phys?.hidden) { phys.sensed = true; log('🪨 Đá Thử Thể khẽ rung… trong thân ngươi có thứ gì đó đang ngủ yên.'); }
    else log('🪨 Đá Thử Thể im lìm. Phàm thể.');
    return def.tier > 0 || !!phys?.hidden;
}

function physiqueAwakenByItem() {
    if (awakenPhysique('item')) return true;
    log('💊 Dược lực tẩy rửa kinh mạch, nhưng không có gì thức tỉnh.');
    return false;
}

/* Trưởng thành: mở mốc bằng cảnh giới và thử thách riêng (thử thách sẽ gắn vào vùng path: 'the') */
function physiqueCanAdvance() {
    const phys = state.physique, def = physiqueDef();
    if (!def.tier || !phys || phys.stage >= 3) return false;
    const next = phys.stage + 1;
    return (state.realmIndex || 0) >= PHYSIQUE_STAGE_REALM[next] && (phys.trial || 0) >= next;
}

function advancePhysiqueStage() {
    if (!physiqueCanAdvance()) return false;
    physiqueRebase(() => { state.physique.stage += 1; });
    log(`🧬 ${physiqueDef().name} đạt ${PHYSIQUE_STAGES[state.physique.stage]}!`);
    if (typeof renderAll === 'function') renderAll();
    return true;
}

/* Hỗn Độn thể: chỉ qua chuỗi nhiệm vụ ẩn (chưa làm) — hook để chuỗi đó gọi */
function grantChaosPhysique() {
    physiqueRebase(() => { state.physique = { id: 'hon_don', stage: 0, hidden: null }; });
    physiqueAwakeningScene(PHYSIQUES.hon_don, 'story').forEach(line => log(`🧬 ${line}`));
    if (typeof renderAll === 'function') renderAll();
}

/* NPC và thiên kiêu nhận ra thể chất người chơi (Linh thể trở lên) */
function physiqueRecognizeLine() {
    const def = physiqueDef();
    if (def.tier < 2) return null;
    return def.tier >= 3 ? `Ngươi… là ${PHYSIQUE_TIERS[def.tier].name}? ${def.name}!` : `Khí tức này… ${def.name}? Hiếm thấy.`;
}

if (typeof window !== 'undefined') {
    Object.assign(window, { rollPhysique, awakenPhysique, physiqueTestStone, physiqueAwakenByItem, advancePhysiqueStage, grantChaosPhysique, physiqueRecognizeLine });
}
