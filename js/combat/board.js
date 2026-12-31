/* ============================================================
   BOARD AUTO-BATTLE ("Đấu Pháp Bảo Trận") — Bazaar-style PvE
   - Linh bảo (spirit artifacts) sit on a board and auto-fire on
     their own cooldown during a real-time duel. Each artifact can
     carry MULTIPLE effects.
   - Grades (giai): Phàm → Hoàng → Huyền → Địa → Thiên → Tiên Pháp.
     Mastery (thành thạo) rises from kills while on the board.
   - Reuses computeDamage (ngũ hành / phẩm chất / cảnh giới) and
     the existing winBattle / loseBattle reward handlers.
   - PvP is untouched (still handled by fight.js).
   ============================================================ */

/* ---------- element presentation ---------- */
const LB_ELEMENT_COLORS = {
    'Kim': '#d4af37', 'Mộc': '#4caf50', 'Thủy': '#2196f3',
    'Hỏa': '#f44336', 'Thổ': '#b8860b'
};

/* ---------- grade (giai) system ----------
   Grades above Tiên Pháp are legendary/mythic tiers:
   Chí Tôn → Đế → Chuẩn Thánh → Thánh → Hỗn Độn → Hồng Mông → Chung Nguyên
   Each tier has progressively higher max levels and requires much more effort to reach.
--------------------------------------------------------------- */
const LB_GRADE_NAMES = [
    'Phàm Giai', 'Hoàng Giai', 'Huyền Giai', 'Địa Giai', 'Thiên Giai', 'Tiên Pháp',
    'Chí Tôn Pháp', 'Đế Pháp', 'Chuẩn Thánh Pháp', 'Thánh Pháp', 'Hỗn Độn Pháp', 'Hồng Mông Pháp', 'Chung Nguyên Pháp'
];
const LB_GRADE_COLORS = [
    '#9e9e9e', '#8bc34a', '#4fc3f7', '#ba68c8', '#ffb300', '#ff4081',  // original 6
    '#ff1744',   // Chí Tôn Pháp - crimson red
    '#d500f9',   // Đế Pháp - imperial purple
    '#00bcd4',   // Chuẩn Thánh Pháp - divine cyan
    '#ffd700',   // Thánh Pháp - sacred gold
    '#e040fb',   // Hỗn Độn Pháp - chaos magenta
    '#7c4dff',   // Hồng Mông Pháp - primordial violet
    '#ffffff'    // Chung Nguyên Pháp - absolute white (ultimate)
];
const LB_MAX_GRADE = 12;   // index of Chung Nguyên Pháp (the ultimate grade)
/* Thành thạo (trường level, 1-100): mới nhận thấp, hạ quái khi đang bày trận mới tăng; giai càng cao càng cần nhiều quái */
const LB_MAX_LEVEL = 100;
const LB_MASTERY_POWER = 1;
const LB_MASTERY_KILLS_BASE = 100;
const LB_MASTERY_KILLS_GRADE = 50;
const LB_MASTERY_LOG_STEP = 25;
const LB_FUSE_MASTERY_LOSS = 0.75;
const LB_OLD_GRADE_MAX_LEVEL = [10, 20, 35, 50, 70, 100, 150, 220, 320, 450, 620, 850, 1200];
// Upgrade cost multiplier increases exponentially for higher grades
const LB_GRADE_COST_MULT = [1, 1.2, 1.5, 2, 2.8, 4, 6, 9, 14, 22, 35, 55, 90];
const LB_BOARD_SLOTS = 6;

/* ---------- Realm-based Linh Bảo Grade Unlocking ----------
   When player reaches certain realms, they can use Linh Bảo of that tier.
   Previously you had to fuse to get higher grades - now realm breakthrough grants access.
   Each realm tier unlocks the ability to use + equip Linh Bảo of that grade.
---------------------------------------------------------------- */
function getMaxLinhBaoGradeForRealm(realmIndex) {
    return maxLinhBaoGradeForRealm(realmIndex);
}

// Check if player can use a specific grade of Linh Bảo
function canUseLinhBaoGrade(grade) {
    const playerRealm = state.realmIndex || 0;
    const maxGrade = getMaxLinhBaoGradeForRealm(playerRealm);
    return grade <= maxGrade;
}

// Get realm name for a given grade
function getRealmNameForGrade(grade) {
    return REALMS[LB_GRADE_UNLOCK_REALM[grade] || 0];
}

// 🆕 When player breakthroughs to a new realm, upgrade all Linh Bảo to the max grade for that realm
// This is an EASY upgrade - no fusion needed, just gold cost
function upgradeAllLinhBaoToRealmTier() {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể nâng cấp.'); return; }

    const playerRealm = state.realmIndex || 0;
    const maxGradeForRealm = getMaxLinhBaoGradeForRealm(playerRealm);
    let upgraded = 0;
    let totalCost = 0;

    state.inventory.forEach(it => {
        if (!it || it.type !== 'linhbao') return;
        const currentGrade = lbGradeOf(it);
        const currentLevel = lbLevelOf(it);

        // Only upgrade if current grade is below realm max AND item is below max grade
        if (currentGrade < maxGradeForRealm && currentGrade < LB_MAX_GRADE) {
            // Cost to upgrade to realm tier: much cheaper than fusion
            // Level 1 of the new grade costs baseCost * grade * 10
            const gradeCostMult = LB_GRADE_COST_MULT[currentGrade + 1] || 1;
            const baseCost = it.cost || 1000;
            const upgradeCost = Math.floor(baseCost * gradeCostMult * 50); // 50 is a multiplier to make it significant but not insane

            // Skip if not enough gold (we'll check total later)
            if (state.gold < totalCost + upgradeCost) return;

            totalCost += upgradeCost;
            it.grade = currentGrade + 1;
            upgraded++;
        }
    });

    if (upgraded === 0) {
        log('Không có Trận Pháp Bảo nào có thể nâng cấp lên cấp hiện tại.');
        return;
    }

    if (state.gold < totalCost) {
        log(`Không đủ linh thạch để nâng cấp (cần ${totalCost.toLocaleString()}).`);
        return;
    }

    state.gold -= totalCost;
    const realmName = getRealmNameForGrade(maxGradeForRealm);
    log(`🌟 Đột phá tu vi — Tất cả Trận Pháp Bảo được nâng cấp lên ${LB_GRADE_NAMES[maxGradeForRealm]}! (−${totalCost.toLocaleString()} linh thạch)`);
    log(`✨ Mở khóa cấp độ Linh Bảo: ${realmName}`);
    renderAll();
}
if (typeof window !== 'undefined') window.upgradeAllLinhBaoToRealmTier = upgradeAllLinhBaoToRealmTier;

// Helper to get effective board slots (can be increased to 9 by Đạo Tổ)
/* Ô tâm pháp mở theo cảnh giới; Đạo Tổ, phần thưởng ô trận, Thiên Ma Cốt, Hư Vô Tọa mở sớm hoặc thêm ô dự bị */
const LB_PASSIVE_SLOT_REALMS = [0, 5, 12, 20];
function getEffectiveBoardSlots() {
    const realm = (typeof state !== 'undefined' && state && state.realmIndex) || 0;
    const byRealm = 5 + LB_PASSIVE_SLOT_REALMS.filter(r => realm >= r).length;
    return Math.max(state.maxBoardSlots || LB_BOARD_SLOTS, byRealm);
}

/* ---------- gems (khảm ngọc) ---------- */
const LB_GEM_KINDS = {
    power: { icon: '💠', label: 'Lực Ngọc', color: '#ff7043', desc: 'Tăng uy lực pháp bảo' },
    haste: { icon: '🌀', label: 'Tốc Ngọc', color: '#4dd0e1', desc: 'Giảm thời gian hồi chiêu' },
    leech: { icon: '🩸', label: 'Hấp Ngọc', color: '#ef5350', desc: 'Thêm hút máu khi khai hỏa' },
    guard: { icon: '🔰', label: 'Hộ Ngọc', color: '#81c784', desc: 'Thêm đỡ gạt khi khai hỏa' }
};

/* ---------- action metadata (icon + label) ---------- */
const LB_ACTIONS = {
    damage: { icon: '⚔️', label: 'Sát thương' },
    burn: { icon: '🔥', label: 'Thiêu đốt' },
    heal: { icon: '🌿', label: 'Hồi phục' },
    shield: { icon: '🛡️', label: 'Hộ thuẫn' },
    freeze: { icon: '❄️', label: 'Đóng băng' },
    buffAtk: { icon: '⬆️', label: 'Tăng công' },
    lifesteal: { icon: '🩸', label: 'Hút máu' },
    parry: { icon: '🛡', label: 'Đỡ gạt' },
    stun: { icon: '💫', label: 'Choáng' }
};

/* ---------- Linh bảo catalog ----------
   Each linh bảo has an `effects` array. magnitude meaning per action:
     damage    -> ATK multiplier
     burn      -> burn DPS = ATK * magnitude (lasts LB_BURN_SECS)
     heal      -> heals magnitude * maxHp
     shield    -> absorbs magnitude * maxHp
     freeze    -> duration (s) slowing the target board
     buffAtk   -> +magnitude (fraction) ATK each fire (compounding)
     lifesteal -> heal magnitude * damage dealt this fire
     parry     -> block fraction of the next incoming hit
     stun      -> stun duration (s); has LB_STUN_CHANCE to land
--------------------------------------------------------------- */
const LINH_BAO = [
    { id: 'phi_kiem', name: 'Phi Kiếm Quyết', element: 'Kim', cooldown: 1.6, cost: 260, effects: [{ action: 'damage', magnitude: 0.9 }], desc: 'Ngự kiếm liên miên, ra đòn cực nhanh.' },
    { id: 'loi_dinh', name: 'Lôi Đình Phù', element: 'Kim', cooldown: 3.0, cost: 520, effects: [{ action: 'damage', magnitude: 2.0 }, { action: 'stun', magnitude: 0.9 }], desc: 'Sấm sét giáng xuống, có thể làm choáng địch.' },
    { id: 'liet_hoa', name: 'Liệt Hỏa Châu', element: 'Hỏa', cooldown: 2.5, cost: 420, effects: [{ action: 'burn', magnitude: 0.55 }], desc: 'Gieo hỏa diễm thiêu đốt địch theo thời gian.' },
    { id: 'huyet_sat', name: 'Huyết Sát Đao', element: 'Hỏa', cooldown: 2.2, cost: 460, effects: [{ action: 'damage', magnitude: 1.4 }, { action: 'lifesteal', magnitude: 0.3 }], desc: 'Đao khí hút máu địch để hồi phục.' },
    { id: 'cuong_phong', name: 'Cuồng Phong Kiếm', element: 'Mộc', cooldown: 2.0, cost: 380, effects: [{ action: 'damage', magnitude: 1.3 }], desc: 'Kiếm phong như bão, tần suất tốt.' },
    { id: 'thanh_moc', name: 'Thanh Mộc Đan', element: 'Mộc', cooldown: 3.0, cost: 400, effects: [{ action: 'heal', magnitude: 0.10 }], desc: 'Sinh cơ mộc linh, hồi phục khí huyết.' },
    { id: 'huyen_bang', name: 'Huyền Băng Kính', element: 'Thủy', cooldown: 4.0, cost: 560, effects: [{ action: 'freeze', magnitude: 2.0 }, { action: 'damage', magnitude: 0.6 }], desc: 'Băng phong trấn địch, làm chậm pháp bảo đối phương.' },
    { id: 'hau_tho', name: 'Hậu Thổ Thuẫn', element: 'Thổ', cooldown: 3.5, cost: 440, effects: [{ action: 'shield', magnitude: 0.16 }, { action: 'parry', magnitude: 0.5 }], desc: 'Đất dày sinh thuẫn, đỡ gạt đòn kế tiếp.' },
    { id: 'kim_cang', name: 'Kim Cang Trử', element: 'Kim', cooldown: 3.0, cost: 480, effects: [{ action: 'buffAtk', magnitude: 0.08 }], desc: 'Luyện thể kim cang, càng đánh càng mạnh.' },
    { id: 'tu_linh', name: 'Tụ Linh Trận', element: 'Thổ', cooldown: 4.0, cost: 500, effects: [{ action: 'heal', magnitude: 0.12 }, { action: 'shield', magnitude: 0.10 }], desc: 'Tụ linh khí thiên địa, vừa hồi vừa hộ thân.' },
    { id: 'cuu_u', name: 'Cửu U Hấp Hồn Kỳ', element: 'Thủy', cooldown: 2.6, cost: 620, effects: [{ action: 'damage', magnitude: 1.2 }, { action: 'lifesteal', magnitude: 0.4 }], desc: 'Cờ hồn hút sinh lực địch nuôi bản thân.' },
    { id: 'phan_thien', name: 'Phần Thiên Diễm Hỏa', element: 'Hỏa', cooldown: 2.4, cost: 640, effects: [{ action: 'damage', magnitude: 1.0 }, { action: 'burn', magnitude: 0.4 }], desc: 'Ngọn lửa vừa chém vừa thiêu.' },
    { id: 'thai_at', name: 'Thái Ất Hộ Sinh', element: 'Mộc', cooldown: 3.2, cost: 600, effects: [{ action: 'heal', magnitude: 0.09 }, { action: 'buffAtk', magnitude: 0.05 }], desc: 'Vừa dưỡng sinh vừa tăng đạo lực.' },
    { id: 'vo_cuc', name: 'Vô Cực Kiếm Vực', element: 'Kim', cooldown: 3.4, cost: 760, effects: [{ action: 'damage', magnitude: 1.6 }, { action: 'freeze', magnitude: 1.2 }], desc: 'Kiếm vực phong tỏa, chém kèm đóng băng.' },
    { id: 'huyen_vu', name: 'Huyền Vũ Thánh Giáp', element: 'Thổ', cooldown: 4.2, cost: 820, effects: [{ action: 'shield', magnitude: 0.2 }, { action: 'parry', magnitude: 0.7 }, { action: 'heal', magnitude: 0.06 }], desc: 'Thánh giáp Huyền Vũ, phòng ngự tuyệt đối.' },
    { id: 'huyet_ma', name: 'Huyết Ma Đại Pháp', element: 'Hỏa', cooldown: 2.8, cost: 880, effects: [{ action: 'damage', magnitude: 1.3 }, { action: 'lifesteal', magnitude: 0.25 }, { action: 'burn', magnitude: 0.3 }], desc: 'Ma công tà đạo: chém, hút máu và thiêu đốt.' },
    { id: 'can_khon', name: 'Thần Thông · Càn Khôn Nhất Kích', element: 'Mộc', cooldown: 3.8, cost: 1200, effects: [{ action: 'damage', magnitude: 2.4 }, { action: 'stun', magnitude: 1.0 }], desc: 'Một kích chấn động càn khôn, uy lực kinh người.' },
    { id: 'hon_don', name: 'Thần Thông · Hỗn Độn Thôn Thiên', element: 'Thủy', cooldown: 4.5, cost: 1500, effects: [{ action: 'damage', magnitude: 2.0 }, { action: 'lifesteal', magnitude: 0.5 }, { action: 'freeze', magnitude: 1.5 }], desc: 'Nuốt trọn thiên địa, hút máu và phong ấn địch.' }
];
/* Kỹ năng theo hệ: path = hệ tu, target 'aoe' = đánh toàn bộ phe địch */
LINH_BAO.push(
    { id: 'van_kiem', name: 'Vạn Kiếm Quy Tông', element: 'Kim', cooldown: 3.2, cost: 700, path: 'kiem', target: 'aoe', effects: [{ action: 'damage', magnitude: 1.1 }], desc: 'Vạn kiếm trút xuống toàn bộ kẻ địch.' },
    { id: 'tuyet_kiem', name: 'Nhất Kiếm Tuyệt Trần', element: 'Kim', cooldown: 4.0, cost: 720, path: 'kiem', effects: [{ action: 'damage', magnitude: 3.0 }], desc: 'Một kiếm dồn hết vào một mục tiêu.' },
    { id: 'kim_than', name: 'Kim Thân Chấn Địa', element: 'Thổ', cooldown: 3.8, cost: 700, path: 'the', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.8 }, { action: 'stun', magnitude: 0.6 }], desc: 'Giậm đất chấn động, làm choáng cả bầy.' },
    { id: 'ba_the', name: 'Bá Thể Quyền', element: 'Thổ', cooldown: 3.0, cost: 680, path: 'the', effects: [{ action: 'damage', magnitude: 1.8 }, { action: 'shield', magnitude: 0.1 }], desc: 'Vừa đấm vừa vận khí hộ thân.' },
    { id: 'huyet_hai', name: 'Huyết Hải Ma Công', element: 'Hỏa', cooldown: 3.6, cost: 720, path: 'ma', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.8 }, { action: 'lifesteal', magnitude: 0.2 }, { action: 'burn', magnitude: 0.2 }], desc: 'Biển máu nhấn chìm kẻ địch, hút sinh lực.' },
    { id: 'phe_tam', name: 'Phệ Tâm Chưởng', element: 'Hỏa', cooldown: 3.0, cost: 690, path: 'ma', effects: [{ action: 'damage', magnitude: 1.7 }, { action: 'lifesteal', magnitude: 0.4 }], desc: 'Một chưởng nuốt tâm mạch mục tiêu.' },
    { id: 'thien_loi', name: 'Thiên Lôi Đại Trận', element: 'Thủy', cooldown: 3.8, cost: 720, path: 'phap', target: 'aoe', effects: [{ action: 'damage', magnitude: 1.2 }], desc: 'Trận sét phủ toàn chiến trường.' },
    { id: 'bang_thuat', name: 'Băng Phong Thuật', element: 'Thủy', cooldown: 4.2, cost: 700, path: 'phap', target: 'aoe', effects: [{ action: 'freeze', magnitude: 1.2 }, { action: 'damage', magnitude: 0.7 }], desc: 'Đóng băng cả bầy địch.' },
    { id: 'van_thu', name: 'Vạn Thú Hống', element: 'Mộc', cooldown: 3.4, cost: 690, path: 'yeu', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.8 }, { action: 'buffAtk', magnitude: 0.04 }], desc: 'Tiếng gầm xé tai, càng gầm càng hăng.' },
    { id: 'yeu_trao', name: 'Yêu Trảo', element: 'Mộc', cooldown: 2.4, cost: 660, path: 'yeu', effects: [{ action: 'damage', magnitude: 1.4 }, { action: 'burn', magnitude: 0.2 }], desc: 'Vuốt yêu xé rách, vết thương âm ỉ.' },
    { id: 'dai_nhat', name: 'Đại Nhật Phật Quang', element: 'Kim', cooldown: 3.6, cost: 700, path: 'phat', target: 'aoe', effects: [{ action: 'damage', magnitude: 1.0 }, { action: 'shield', magnitude: 0.05 }], desc: 'Phật quang phủ khắp, vừa diệt tà vừa hộ thân.' },
    { id: 'phuc_ma', name: 'Kim Cương Phục Ma', element: 'Kim', cooldown: 3.0, cost: 680, path: 'phat', effects: [{ action: 'damage', magnitude: 1.8 }, { action: 'shield', magnitude: 0.1 }], desc: 'Một chưởng trấn ma, thân như kim cương.' },
    { id: 'dan_hoa', name: 'Đan Hỏa Phần Thiên', element: 'Mộc', cooldown: 3.6, cost: 700, path: 'dan', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.8 }, { action: 'burn', magnitude: 0.2 }], desc: 'Đan hỏa lan khắp chiến trường.' },
    { id: 'hoi_xuan', name: 'Hồi Xuân Đan', element: 'Mộc', cooldown: 3.2, cost: 680, path: 'dan', effects: [{ action: 'damage', magnitude: 1.2 }, { action: 'heal', magnitude: 0.08 }], desc: 'Nuốt đan hồi sức, ném đan nổ địch.' },
    { id: 'khon_long', name: 'Khốn Long Trận', element: 'Thổ', cooldown: 3.8, cost: 700, path: 'tran', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.8 }, { action: 'stun', magnitude: 0.5 }], desc: 'Trận khởi, cả bầy địch không nhấc nổi chân.' },
    { id: 'phong_an', name: 'Phong Ma Trận Ấn', element: 'Thổ', cooldown: 3.4, cost: 680, path: 'tran', effects: [{ action: 'damage', magnitude: 1.7 }, { action: 'freeze', magnitude: 0.5 }], desc: 'Ấn trận đè lên một mục tiêu.' },
    { id: 'long_tuc', name: 'Long Tức', element: 'Thủy', cooldown: 3.6, cost: 710, path: 'long', target: 'aoe', effects: [{ action: 'damage', magnitude: 1.1 }], desc: 'Hơi thở của rồng quét toàn trận.' },
    { id: 'long_trao', name: 'Thương Long Trảo', element: 'Thủy', cooldown: 3.4, cost: 690, path: 'long', effects: [{ action: 'damage', magnitude: 2.0 }], desc: 'Vuốt rồng xé một mục tiêu.' },
    { id: 'van_doc', name: 'Vạn Độc Vụ', element: 'Mộc', cooldown: 3.6, cost: 700, path: 'doc', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.7 }, { action: 'burn', magnitude: 0.4 }], desc: 'Khói độc thấm vào từng kẻ địch.' },
    { id: 'xa_nha', name: 'Xà Nha', element: 'Mộc', cooldown: 2.8, cost: 670, path: 'doc', effects: [{ action: 'damage', magnitude: 1.5 }, { action: 'lifesteal', magnitude: 0.3 }], desc: 'Nanh rắn hút sinh lực mục tiêu.' },
    { id: 'phuong_viem', name: 'Phượng Hoàng Liệt Diễm', element: 'Hỏa', cooldown: 3.4, cost: 710, path: 'cam', target: 'aoe', effects: [{ action: 'damage', magnitude: 1.0 }, { action: 'burn', magnitude: 0.2 }], desc: 'Lửa phượng rơi như mưa.' },
    { id: 'bang_kich', name: 'Kim Bằng Kích', element: 'Hỏa', cooldown: 3.2, cost: 690, path: 'cam', effects: [{ action: 'damage', magnitude: 2.1 }], desc: 'Lao xuống từ chín tầng mây.' },
    { id: 'me_hon', name: 'Mê Hồn Thuật', element: 'Thổ', cooldown: 3.8, cost: 700, path: 'ho', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.7 }, { action: 'stun', magnitude: 0.6 }], desc: 'Một ánh mắt, cả bầy địch đứng ngẩn.' },
    { id: 'ho_hoa', name: 'Hồ Hỏa', element: 'Thổ', cooldown: 3.0, cost: 680, path: 'ho', effects: [{ action: 'damage', magnitude: 1.5 }, { action: 'burn', magnitude: 0.3 }], desc: 'Lửa hồ ly cháy âm ỉ trong thần hồn.' }
);
/* Bổ khuyết để mỗi loại kỹ năng đều có chiêu ở mọi dải cảnh giới */
LINH_BAO.push(
    { id: 'dia_thu_phu', name: 'Địa Thứ Phù', element: 'Thổ', cooldown: 2.6, cost: 300, path: 'tran', target: 'aoe', effects: [{ action: 'damage', magnitude: 0.9 }, { action: 'stun', magnitude: 0.4 }], desc: 'Lá bùa đất ném xuống, gai đá trồi lên tại chỗ.' },
    { id: 'lang_ba_bo', name: 'Lăng Ba Bộ', element: 'Thủy', cooldown: 2.4, cost: 520, path: 'long', effects: [{ action: 'damage', magnitude: 1.0 }, { action: 'freeze', magnitude: 0.6 }], desc: 'Bước trên sóng nước, lướt qua để lại hàn khí.' },
    { id: 'tung_dia_kim_quang', name: 'Túng Địa Kim Quang', element: 'Kim', cooldown: 3.2, cost: 900, path: 'the', effects: [{ action: 'damage', magnitude: 2.2 }, { action: 'stun', magnitude: 0.6 }], desc: 'Hóa thành đạo kim quang vượt ngàn dặm, chém xuyên trận địch.' },
    { id: 'thien_don', name: 'Thiên Độn Kiếm Quang', element: 'Kim', cooldown: 3.6, cost: 1300, path: 'kiem', effects: [{ action: 'damage', magnitude: 3.0 }], desc: 'Người theo kiếm độn, một vệt sáng xé ngang trời đất.' },
    { id: 'hong_mong_tu_khi', name: 'Hồng Mông Tử Khí', element: 'Mộc', cooldown: 4.0, cost: 1300, path: 'dan', effects: [{ action: 'damage', magnitude: 1.2 }, { action: 'heal', magnitude: 0.1 }], desc: 'Tử khí khai thiên xoay quanh thân, vừa diệt địch vừa dưỡng mệnh.' }
);
[['phi_kiem', 'kiem'], ['cuong_phong', 'kiem'], ['vo_cuc', 'kiem'], ['loi_dinh', 'phap'], ['huyen_bang', 'phap'], ['tu_linh', 'phap'],
 ['hau_tho', 'the'], ['huyen_vu', 'the'], ['kim_cang', 'the'], ['huyet_sat', 'ma'], ['huyet_ma', 'ma'], ['cuu_u', 'ma'],
 ['thanh_moc', 'yeu'], ['thai_at', 'yeu'], ['can_khon', 'yeu']].forEach(([id, path]) => { LINH_BAO.find(lb => lb.id === id).path = path; });
['phan_thien', 'huyen_bang', 'vo_cuc', 'hon_don', 'tu_linh'].forEach(id => { LINH_BAO.find(lb => lb.id === id).target = 'aoe'; });
const LINH_BAO_MAP = LINH_BAO.reduce((m, x) => (m[x.id] = x, m), {});
/* Tâm pháp: bị động bẩm sinh — tự lĩnh ngộ khi mở ô ◇, theo hệ tu, linh căn và phẩm linh căn; không rơi, không bán, không vào tay địch */
const LINH_BAO_TAM_PHAP = [
    { id: 'kiem_tam_quyet', name: 'Kiếm Tâm Quyết', element: 'Kim', cooldown: 3.0, cost: 0, path: 'kiem', effects: [{ action: 'damage', magnitude: 1.8 }], desc: 'Kiếm ý tự vận trong tâm, phi kiếm tự lao vào kẻ địch.' },
    { id: 'loi_am_tam_phap', name: 'Lôi Âm Tâm Pháp', element: 'Kim', cooldown: 3.0, cost: 0, path: 'phap', effects: [{ action: 'damage', magnitude: 1.9 }, { action: 'stun', magnitude: 0.4 }], desc: 'Lôi âm vang trong kinh mạch, sét tự giáng xuống kẻ gần nhất.' },
    { id: 'phu_luc_chan_kinh', name: 'Phù Lục Chân Kinh', element: 'Kim', cooldown: 3.0, cost: 0, path: 'tran', effects: [{ action: 'damage', magnitude: 2.1 }], desc: 'Bùa chu sa tự bay khỏi tay áo theo từng câu kinh.' },
    { id: 'dai_bi_tam_kinh', name: 'Đại Bi Tâm Kinh', element: 'Kim', cooldown: 3.0, cost: 0, path: 'phat', effects: [{ action: 'damage', magnitude: 1.6 }, { action: 'heal', magnitude: 0.1 }], desc: 'Phật quang phổ chiếu: hồi máu đồng đội, thiêu tà vật quanh thân.' },
    { id: 'truong_xuan_cong', name: 'Trường Xuân Công', element: 'Mộc', cooldown: 3.0, cost: 0, path: 'dan', effects: [{ action: 'heal', magnitude: 0.1 }], desc: 'Hơi thở như cỏ xuân, đều đặn dưỡng khí huyết cả đội.' },
    { id: 'kinh_cuc_quyet', name: 'Kinh Cức Quyết', element: 'Mộc', cooldown: 3.0, cost: 0, path: 'doc', effects: [{ action: 'damage', magnitude: 1.9 }], desc: 'Gai mây mọc theo hơi thở, đâm kẻ nào dám đứng sát.' },
    { id: 'hon_nguyen_tam_quyet', name: 'Hỗn Nguyên Tâm Quyết', element: 'Mộc', cooldown: 3.0, cost: 0, path: 'yeu', effects: [{ action: 'buffAtk', magnitude: 0.08 }], desc: 'Chân khí quy nhất, từng hồi ra chiêu nhanh vọt.' },
    { id: 'van_moc_truong_sinh', name: 'Vạn Mộc Trường Sinh Kinh', element: 'Mộc', cooldown: 3.0, cost: 0, path: 'dan', effects: [{ action: 'heal', magnitude: 0.14 }], desc: 'Sinh cơ vạn mộc chảy không dứt, hồi máu cả đội mạnh hơn.' },
    { id: 'han_tuyen_tam_quyet', name: 'Hàn Tuyền Tâm Quyết', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'phap', effects: [{ action: 'damage', magnitude: 1.6 }, { action: 'freeze', magnitude: 0.8 }], desc: 'Tâm lạnh như suối băng, hàn khí tỏa ra làm chậm kẻ quanh thân.' },
    { id: 'thuy_kinh_tam_phap', name: 'Thủy Kính Tâm Pháp', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'long', effects: [{ action: 'shield', magnitude: 0.15 }, { action: 'parry', magnitude: 0.6 }], desc: 'Tâm phẳng như gương nước, phản lại một phần sát thương.' },
    { id: 'long_hon_tam_phap', name: 'Long Hồn Tâm Pháp', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'long', effects: [{ action: 'damage', magnitude: 2.2 }], desc: 'Long hồn ngủ trong đan điền, định kỳ bay ra quét hàng địch.' },
    { id: 'huyen_bang_tam_phap', name: 'Huyền Băng Tâm Pháp', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'ho', effects: [{ action: 'damage', magnitude: 1.8 }, { action: 'freeze', magnitude: 1.2 }], desc: 'Huyền băng phủ một vùng rộng, kẻ địch chậm như đóng băng.' },
    { id: 'sat_luc_tam_kinh', name: 'Sát Lục Tâm Kinh', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'ma', effects: [{ action: 'buffAtk', magnitude: 0.06 }], desc: 'Sát ý dâng theo nhịp tim, công lực bừng lên từng hồi.' },
    { id: 'huyet_phe_ma_cong', name: 'Huyết Phệ Ma Công', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'ma', effects: [{ action: 'damage', magnitude: 1.9 }, { action: 'lifesteal', magnitude: 0.3 }], desc: 'Ma công tự vận, hút huyết khí kẻ gần nhất về nuôi thân.' },
    { id: 'ly_hoa_chu_thien', name: 'Ly Hỏa Chu Thiên', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'cam', effects: [{ action: 'damage', magnitude: 1.4 }, { action: 'burn', magnitude: 0.3 }], desc: 'Ly hỏa chạy một vòng chu thiên, hóa đốm lửa bạc xoay quanh thân.' },
    { id: 'niet_ban_chan_kinh', name: 'Niết Bàn Chân Kinh', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'cam', effects: [{ action: 'damage', magnitude: 2.2 }, { action: 'heal', magnitude: 0.12 }], desc: 'Khi máu cạn, tắm lửa phượng hoàng tái sinh và thiêu rụi xung quanh.' },
    { id: 'thien_ma_tam_phap', name: 'Thiên Ma Tâm Pháp', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'ma', effects: [{ action: 'damage', magnitude: 1.6 }, { action: 'burn', magnitude: 0.3 }], desc: 'Lĩnh vực ma khí bao quanh thân, bào mòn và kìm chân kẻ địch.' },
    { id: 'hau_tho_tam_kinh', name: 'Hậu Thổ Tâm Kinh', element: 'Thổ', cooldown: 3.0, cost: 0, path: 'the', effects: [{ action: 'shield', magnitude: 0.15 }, { action: 'parry', magnitude: 0.3 }], desc: 'Tâm vững như đất, giáp huyền thổ tự ngưng lại.' },
    { id: 'tinh_than_quyet', name: 'Tinh Thần Quyết', element: 'Thổ', cooldown: 3.0, cost: 0, path: 'tran', effects: [{ action: 'damage', magnitude: 2.0 }], desc: 'Dẫn tinh quang vào thân, sao rơi vào chỗ địch đông nhất.' },
    { id: 'kim_than_bat_hoai', name: 'Kim Thân Bất Hoại Kinh', element: 'Thổ', cooldown: 3.0, cost: 0, path: 'the', effects: [{ action: 'shield', magnitude: 0.2 }, { action: 'parry', magnitude: 0.5 }], desc: 'Thân như kim cương, giáp dày ngưng lại nhanh hơn.' },
    { id: 'hong_mong_dao_kinh', name: 'Hồng Mông Đạo Kinh', element: 'Thổ', cooldown: 3.0, cost: 0, path: 'phap', effects: [{ action: 'damage', magnitude: 2.4 }], desc: 'Đạo văn hồng mông tự khắc lên mọi kẻ địch rồi nổ.' },
    /* hồi linh lực: hệ tu nào cũng lĩnh ngộ được */
    { id: 'tu_linh_tam_quyet', name: 'Tụ Linh Tâm Quyết', element: 'Mộc', cooldown: 3.0, cost: 0, path: 'dan', chung: true, effects: [{ action: 'linh', magnitude: 0.08 }], desc: 'Mỗi hơi thở gom linh khí trời đất về đan điền, linh lực đầy lại đều đều.' },
    { id: 'hai_nap_tam_phap', name: 'Hải Nạp Tâm Pháp', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'long', chung: true, effects: [{ action: 'linh', magnitude: 0.12 }], desc: 'Biển nhận trăm sông: đòn đánh vào thân hóa một phần thành linh lực.' },
    { id: 'doat_linh_ma_cong', name: 'Đoạt Linh Ma Công', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'ma', chung: true, effects: [{ action: 'linh', magnitude: 0.08 }], desc: 'Kẻ ngã xuống để lại linh lực cho người đứng; trước trùm thì rút dần từng nhịp.' },
    { id: 'chu_thien_tuan_hoan', name: 'Chu Thiên Đại Tuần Hoàn', element: 'Kim', cooldown: 3.0, cost: 0, path: 'phat', chung: true, effects: [{ action: 'linh', magnitude: 0.5 }], desc: 'Linh lực sắp cạn thì chu thiên tự quay ngược, dâng lại nửa bình.' },
    /* chỉ nhận qua nhiệm vụ */
    { id: 'thanh_van_kiem_quyet', name: 'Thanh Vân Kiếm Quyết', element: 'Kim', cooldown: 3.0, cost: 0, path: 'kiem', quest: true, effects: [{ action: 'damage', magnitude: 2.0 }], desc: 'Tâm quyết trấn sơn của Thanh Vân: ba phi kiếm tự lao xuống kẻ địch.' },
    { id: 'ho_tam_kiem_y', name: 'Hộ Tâm Kiếm Ý', element: 'Kim', cooldown: 3.0, cost: 0, path: 'kiem', quest: true, effects: [{ action: 'shield', magnitude: 0.15 }, { action: 'parry', magnitude: 0.4 }], desc: 'Sư tỷ truyền lại: kiếm ý cuộn quanh tâm mạch thành giáp.' },
    { id: 'bang_tam_quyet', name: 'Băng Tâm Quyết', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'phap', quest: true, effects: [{ action: 'shield', magnitude: 0.15 }, { action: 'parry', magnitude: 0.7 }], desc: 'Tâm như băng, gương nước phản lại đòn đánh mạnh hơn.' },
    { id: 'han_bang_ho_the', name: 'Hàn Băng Hộ Thể', element: 'Thủy', cooldown: 3.0, cost: 0, path: 'phap', quest: true, effects: [{ action: 'damage', magnitude: 1.7 }, { action: 'freeze', magnitude: 1.0 }], desc: 'Băng hồn nhận ngươi làm chủ, hàn khí quấn quanh thân.' },
    { id: 'thien_kiem_lac_tran', name: 'Thiên Kiếm Lạc Trần', element: 'Kim', cooldown: 3.0, cost: 0, path: 'kiem', quest: true, effects: [{ action: 'damage', magnitude: 2.3 }], desc: 'Kiếm khí từ trời rơi xuống chỗ địch đông nhất.' },
    { id: 'tran_ap_phu_kinh', name: 'Trấn Áp Phù Kinh', element: 'Thổ', cooldown: 3.0, cost: 0, path: 'tran', quest: true, effects: [{ action: 'damage', magnitude: 2.2 }, { action: 'stun', magnitude: 0.3 }], desc: 'Ba lá phù trấn áp tự bay ra theo từng câu kinh.' },
    { id: 'thuan_thien_dao_kinh', name: 'Thuận Thiên Đạo Kinh', element: 'Thổ', cooldown: 3.0, cost: 0, path: 'phat', quest: true, effects: [{ action: 'buffAtk', magnitude: 0.1 }], desc: 'Thuận thiên mà hành, từng hồi ra chiêu nhanh như gió.' },
    { id: 'van_yeu_huyet_mach', name: 'Vạn Yêu Huyết Mạch', element: 'Hỏa', cooldown: 3.0, cost: 0, path: 'yeu', quest: true, effects: [{ action: 'damage', magnitude: 2.2 }, { action: 'lifesteal', magnitude: 0.5 }], desc: 'Huyết mạch vạn yêu thức tỉnh, hút huyết khí kẻ địch từ xa.' }
];
LINH_BAO_TAM_PHAP.forEach(lb => { LINH_BAO_MAP[lb.id] = lb; });
/* Chỉ có được ở Đại Kết Cục: nằm ngoài LINH_BAO để không rơi, không bán, không vào tay địch */
const HU_VO_LB = 'chung_nguyen_luc';
LINH_BAO_MAP[HU_VO_LB] = { id: HU_VO_LB, name: 'Chung Nguyên Chí Cao Chi Lực', element: 'Kim', cooldown: 2.4, cost: 800, target: 'aoe', effects: [{ action: 'damage', magnitude: 1.4 }], desc: 'Sức mạnh của Chung Nguyên Chí Cao, đánh toàn bộ kẻ địch.' };

/* fallback "bare-hands" artifact so a player with an empty board can still fight */
const LB_DEFAULT_ATTACK = { id: '_basic', name: 'Chân Khí Kích', element: 'Kim', cooldown: 2.2, grade: 0, level: 1, effects: [{ action: 'damage', magnitude: 1.0 }], desc: 'Ngưng tụ chân khí đánh ra.' };

const LB_TICK_MS = 100;
const LB_BURN_SECS = 4;
const LB_FREEZE_SLOW = 0.35; // frozen board advances at 35% speed
const LB_MAX_SECONDS = 90;   // safety cap so a stalemate cannot run forever
const LB_ENEMY_DMG_SCALE = 0.7;
const LB_EARLY_DMG_SCALE = 0.5;
const LB_EARLY_REALMS = 5;
const LB_STUN_CHANCE = 0.5;  // chance a stun effect lands
const LB_STUN_IMMUNE = 2.0;  // seconds a target is immune after a stun (no perma-stun)
const LB_PARRY_SECS = 3.5;   // how long a parry charge lingers

function lbClamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/* ---------- grade / level maths ---------- */
function lbGradeOf(item) { return lbClamp(item.grade != null ? item.grade : (item.tier || 0), 0, LB_MAX_GRADE); }
function lbMaxLevelFor() { return LB_MAX_LEVEL; }
function lbLevelOf(item) { return lbClamp(item.level || 1, 1, LB_MAX_LEVEL); }
function lbMasteryPct(item) { return Math.floor(lbLevelOf(item)); }

/* Thành thạo: hạ quái khi đang bày trên trận hoặc ở ô Tuyệt kỹ, và mỗi lần thi triển trúng trận */
function lbGainMasteryItem(lb, kills) {
    if (!lb || !(kills > 0)) return;
    const before = lbLevelOf(lb);
    const need = LB_MASTERY_KILLS_BASE + lbGradeOf(lb) * LB_MASTERY_KILLS_GRADE;
    lb.level = Math.min(LB_MAX_LEVEL, before + kills * (LB_MAX_LEVEL - 1) / need);
    const mark = Math.floor(lb.level / LB_MASTERY_LOG_STEP);
    if (mark > Math.floor(before / LB_MASTERY_LOG_STEP)) log(`🌟 ${lb.name} đạt thành thạo ${mark * LB_MASTERY_LOG_STEP}%.`);
}
function lbGainMastery(kills) {
    const items = boardItems().filter(Boolean);
    const ult = typeof actionUltItem === 'function' ? actionUltItem() : null;
    if (ult && !items.includes(ult)) items.push(ult);
    items.forEach(lb => lbGainMasteryItem(lb, kills));
}
function lbFuseReady(item) { return lbLevelOf(item) >= LB_MAX_LEVEL; }
function lbMasteryAfterFuse(item) { return Math.max(1, lbLevelOf(item) * (1 - LB_FUSE_MASTERY_LOSS)); }
function lbIsMaxed(item) { return lbGradeOf(item) >= LB_MAX_GRADE && lbLevelOf(item) >= LB_MAX_LEVEL; }

// combat power multiplier from grade + level (kẻ địch dùng flatPower, đã tính sẵn trong HP của chúng)
function lbPowerScale(item) {
    if (item.flatPower) return 1;
    return LB_GRADE_POWER[lbGradeOf(item)] * (1 + (lbLevelOf(item) - 1) / (LB_MAX_LEVEL - 1) * LB_MASTERY_POWER) * (item.huVo ? HU_VO_LB_POWER : 1);
}
// gentler scale for durations (freeze / stun)
function lbDurScale(item) {
    const g = lbGradeOf(item), lvl = lbLevelOf(item);
    // Higher grades also extend effect durations more
    const base = (1 + g * 0.15) * (1 + g * 0.03); // slightly increasing
    return base * (1 + (lvl - 1) * 0.004);
}
function lbEffCooldown(item) {
    if (item.flatPower) return item.cooldown || 2.5;
    const g = lbGradeOf(item), lvl = lbLevelOf(item);
    // Cooldown reduction: grade gives flat reduction (capped), mastery gives small reduction
    // Max reduction from grade alone is 45% (at grade 9+), plus up to 20% from mastery
    const gradeReduction = Math.min(0.45, g * 0.05);
    const levelReduction = Math.min(0.20, (lvl - 1) * 0.002);
    let cd = (item.cooldown || 2.5) * (1 - gradeReduction - levelReduction);
    cd *= lbGemMods(item).cdMul;
    // Minimum cooldown scales slightly with base cooldown to prevent instant attacks
    return Math.max(0.25, cd);
}
function lbEffMag(baseMag, item) { return baseMag * lbPowerScale(item) * lbGemMods(item).powerMul; }
function lbDurMag(baseMag, item) { return baseMag * lbDurScale(item); }

/* ---------- gem helpers ---------- */
// Socket count increases with grade: 1,1,2,2,3,3, 4,4,5,5,6,6,7
function lbSockets(item) {
    const g = lbGradeOf(item);
    if (g <= 5) return [1, 1, 2, 2, 3, 3][g];
    // Higher grades get more sockets
    return Math.min(7, 3 + Math.floor((g - 5) * 0.8) + 1);
}
function lbGemMods(item) {
    let power = 0, haste = 0, leech = 0, guard = 0;
    (item.gems || []).forEach(g => {
        if (g.gemKind === 'power') power += g.magnitude;
        else if (g.gemKind === 'haste') haste += g.magnitude;
        else if (g.gemKind === 'leech') leech += g.magnitude;
        else if (g.gemKind === 'guard') guard += g.magnitude;
    });
    return { powerMul: 1 + power, cdMul: Math.max(0.4, 1 - haste), leech, guard };
}
function lbGemMagnitude(kind, tier) {
    const t = Math.max(0, tier || 0);
    const step = Math.min(t, GEM_BASE_MAX_TIER) + Math.max(0, t - GEM_BASE_MAX_TIER) * GEM_HIGH_TIER_STEP;
    switch (kind) {
        case 'power': return +(0.15 + step * 0.1).toFixed(3);
        case 'haste': return +(0.08 + step * 0.05).toFixed(3);
        case 'leech': return +(0.10 + step * 0.05).toFixed(3);
        case 'guard': return +(0.15 + step * 0.08).toFixed(3);
        default: return 0.1;
    }
}
function makeGem(kind, tier = 0) {
    const def = LB_GEM_KINDS[kind];
    if (!def) return null;
    const tierName = GEM_FUSION_NAMES[tier] || 'Thô';
    const gem = {
        name: `${def.label} (${tierName})`, type: 'gem', gemKind: kind,
        magnitude: lbGemMagnitude(kind, tier), tier, desc: def.desc
    };
    ensureItemUid(gem);
    return gem;
}
if (typeof window !== 'undefined') window.makeGem = makeGem;

function lbEffectList(item) {
    if (item && Array.isArray(item.effects)) return item.effects;
    const def = item ? LINH_BAO_MAP[item.linhBaoId || item.id] : null;
    if (def && Array.isArray(def.effects)) return def.effects;
    // legacy single-action fallback
    const action = item?.action || def?.action || 'damage';
    const magnitude = item?.magnitude ?? def?.magnitude ?? 1;
    return [{ action, magnitude }];
}
function lbItemIcon(item) {
    const e = lbEffectList(item)[0];
    return (e && LB_ACTIONS[e.action] ? LB_ACTIONS[e.action].icon : '⚜️');
}
function lbEffectIcons(item) {
    return lbEffectList(item).map(e => LB_ACTIONS[e.action] ? LB_ACTIONS[e.action].icon : '❔').join('');
}
/* Hình của linh bảo: nhận món trong túi hoặc mục trong danh sách LINH_BAO; đòn không thuộc món nào thì hiện dấu loại hiệu ứng */
function lbPic(item, size = 36) {
    const id = item && (item.linhBaoId || item.id);
    if (typeof ItemIcons === 'undefined' || !LINH_BAO_MAP[id]) return lbEffectIcons(item);
    return ItemIcons.html({ ...item, type: 'linhbao', linhBaoId: id }, size);
}
function lbDefOf(item) {
    if (item && item.huVoFrom && LINH_BAO_MAP[item.huVoFrom]) return LINH_BAO_MAP[item.huVoFrom];
    return LINH_BAO_MAP[item.linhBaoId || item.id] || item;
}

/* ---------- dòng phụ của linh bảo ---------- */
function lbAffixList(item) {
    const grade = lbGradeOf(item);
    return (item && Array.isArray(item.affixes) ? item.affixes : []).filter(a => GEAR_SUBS[a.kind]).map(a => ({
        kind: a.kind, tier: a.tier, label: GEAR_SUBS[a.kind].label, value: lbAffixValue(a, grade, !!item.huVo),
        tierName: item.huVo ? 'Hư Vô' : (LB_AFFIX_TIERS[a.tier] || LB_AFFIX_TIERS[0]).name,
        color: item.huVo ? '#b388ff' : (LB_AFFIX_TIERS[a.tier] || LB_AFFIX_TIERS[0]).color
    }));
}

function lbSpecialList(item) {
    return (item && Array.isArray(item.huVoSpecials) ? item.huVoSpecials : []).filter(x => HU_VO_SPECIALS[x.kind])
        .map(x => ({ kind: x.kind, value: x.value, label: HU_VO_SPECIALS[x.kind].label, desc: HU_VO_SPECIALS[x.kind].desc }));
}

function lbBoardItemsQuiet() {
    const inv = state.inventory || [];
    return state.board.filter(Boolean).map(uid => inv.find(it => it && it.uid === uid && it.type === 'linhbao')).filter(Boolean);
}

function lbAffixTotals() {
    const totals = {};
    if (typeof state === 'undefined' || !state || !Array.isArray(state.board)) return totals;
    lbBoardItemsQuiet().forEach(it => lbAffixList(it).forEach(a => { totals[a.kind] = (totals[a.kind] || 0) + a.value; }));
    return totals;
}

function lbSpecialTotals() {
    const totals = {};
    Object.keys(HU_VO_SPECIALS).forEach(k => { totals[k] = 0; });
    if (typeof state === 'undefined' || !state || !Array.isArray(state.board)) return totals;
    lbBoardItemsQuiet().forEach(it => lbSpecialList(it).forEach(x => { totals[x.kind] += x.value; }));
    Object.keys(totals).forEach(k => { totals[k] = Math.min(HU_VO_SPECIALS[k].cap, totals[k]); });
    return totals;
}

function lbAffixText(item) {
    const rows = lbAffixList(item).map(a => `${a.label} +${statPctText(a.value)} (${a.tierName})`);
    lbSpecialList(item).forEach(x => rows.push(`✦ ${x.label} ${statPctText(x.value)}`));
    return rows;
}

function lbAffixHTML(item) {
    const rows = lbAffixList(item).map(a => `<div style="color:${a.color}">◆ ${a.label} +${statPctText(a.value)} <span style="opacity:.7">· ${a.tierName}</span></div>`);
    lbSpecialList(item).forEach(x => rows.push(`<div style="color:#d6b8ff">✦ ${x.label} ${statPctText(x.value)} <span style="opacity:.7">· ${x.desc}</span></div>`));
    return rows.join('');
}

function lbDmgTypeOf(item) {
    const base = item ? lbDefOf(item) : null;
    if (item && DMG_TYPES[item.dmgType]) return item.dmgType;
    if (base && DMG_TYPES[base.dmgType]) return base.dmgType;
    if (base && base.path && DAO_PATHS[base.path]) return DAO_PATHS[base.path].dmg;
    return null;
}

/* Hư Vô công pháp: giữ dòng phụ của món bị thay (mọi dòng lên mức cao nhất, thêm 1–2 dòng đặc biệt),
   còn chiêu thì hóa thành một chiêu bất kỳ trong kho — mạnh hơn, đủ ngũ hành, thêm hiệu ứng phụ */
function lbHuVoForge(item, from = null) {
    if (!item) return item;
    const keep = (from && Array.isArray(from.affixes) ? from.affixes : Array.isArray(item.affixes) ? item.affixes : []).map(a => a.kind);
    item.huVo = true;
    item.grade = LB_MAX_GRADE;
    item.level = LB_MAX_LEVEL;
    item.affixes = rollLbAffixes(LB_MAX_GRADE, true, keep, Math.max(HU_VO_AFFIX_COUNT, keep.length));
    if (!Array.isArray(item.huVoSpecials) || !item.huVoSpecials.length) item.huVoSpecials = rollHuVoSpecials();
    if (!item.huVoRolled) lbHuVoRoll(item);
    item.huVoForged = true;
    return item;
}

/* Bốc mẫu chiêu một lần rồi lưu trên món, để tải lại vẫn là chiêu đó */
function lbHuVoRoll(item) {
    const pool = typeof actionHuVoPool === 'function' ? actionHuVoPool() : [];
    if (!item || !pool.length) return item;
    const id = pool[Math.floor(Math.random() * pool.length)];
    const base = LINH_BAO_MAP[id];
    const rarity = typeof ACTION_HU_VO_RARITY !== 'undefined' ? ACTION_HU_VO_RARITY : 5;
    Object.assign(item, {
        name: `Hư Vô · ${base.name}`, huVoFrom: id, element: base.element, cooldown: base.cooldown,
        effects: JSON.parse(JSON.stringify(base.effects || [])), desc: base.desc, rarity,
        elements: typeof actionElementsFor === 'function' ? actionElementsFor(id, rarity) : [base.element],
        huVoRiders: typeof actionHuVoRollRiders === 'function' ? actionHuVoRollRiders() : [],
        huVoRolled: true
    });
    delete item.lockTemplate;
    delete item.dmgType;
    return item;
}

function lbMigrateAffixes(it) {
    if (it.linhBaoId === HU_VO_LB) {
        if (!it.huVoForged) lbHuVoForge(it);
        else if (!it.huVoRolled) lbHuVoRoll(it);
        return;
    }
    if (!Array.isArray(it.affixes)) it.affixes = rollLbAffixes(lbGradeOf(it));
    else if (it.affixes.length < lbAffixCount(lbGradeOf(it))) it.affixes = it.affixes.concat(rollLbAffixes(lbGradeOf(it), false, [], lbAffixCount(lbGradeOf(it))).filter(a => !it.affixes.some(b => b.kind === a.kind))).slice(0, lbAffixCount(lbGradeOf(it)));
}
function lbIsAoe(item) { return lbDefOf(item).target === 'aoe'; }
/* Món đã đổi mà nằm trong bộ chuẩn của hệ đang tu thì tính là công pháp của hệ đó */
function lbPathOf(item) { return typeof doiHopHe === 'function' && doiHopHe(item) ? state.daoPath : lbDefOf(item).path || null; }
function lbEffectSummary(item) {
    const effects = lbEffectList(item).map(e => LB_ACTIONS[e.action] ? LB_ACTIONS[e.action].label : e.action).join(' + ');
    const path = lbPathOf(item);
    return `${path ? `${DAO_PATHS[path].icon} ` : ''}${effects} · ${lbIsAoe(item) ? 'Diện rộng' : 'Đơn thể'}`;
}
// Icons for legendary grades (6-12)
const LB_GRADE_ICONS = ['', '', '', '', '', '',
    '⚔️',  // Chí Tôn Pháp
    '👑',  // Đế Pháp
    '⭐',  // Chuẩn Thánh Pháp
    '✨',  // Thánh Pháp
    '🌀',  // Hỗn Độn Pháp
    '🌌',  // Hồng Mông Pháp
    '🏆'   // Chung Nguyên Pháp
];

// ==================== DAMAGE/EFFECT INFO DISPLAY ====================
// Show each effect's value at different levels for Linh Bảo
// Example output:
// Sát thương: 1%: 1.0x | 50%: 1.5x ★ | 100%: 2x
function getLinhBaoDamageInfo(item) {
    if (!item) return '';
    const def = LINH_BAO_MAP[item.linhBaoId || item.id];
    if (!def) return '';

    const effects = lbEffectList(item);
    const maxLvl = lbMaxLevelFor(lbGradeOf(item));
    const currentLvl = lbMasteryPct(item);

    // Show stats at key levels (1, max/4, max/2, 3*max/4, max)
    const keyLevels = [1];
    if (maxLvl >= 10) keyLevels.push(Math.floor(maxLvl * 0.25));
    if (maxLvl >= 20) keyLevels.push(Math.floor(maxLvl * 0.5));
    if (maxLvl >= 30) keyLevels.push(Math.floor(maxLvl * 0.75));
    keyLevels.push(maxLvl);

    // Remove duplicates and sort
    const uniqueLevels = [...new Set(keyLevels)].sort((a, b) => a - b);

    // Build info for each effect
    const effectsInfo = effects.map(eff => {
        const actionDef = LB_ACTIONS[eff.action];
        const icon = actionDef ? actionDef.icon : '❔';
        const label = actionDef ? actionDef.label : eff.action;
        const baseMag = eff.magnitude;

        // Calculate effect value at each level
        const levelValues = uniqueLevels.map(lvl => {
            const tempItem = { ...item, level: lvl };
            const powerScale = lbPowerScale(tempItem);
            // Apply the magnitude to power scale
            const actualVal = eff.action === 'damage' || eff.action === 'lifesteal' || eff.action === 'burn'
                ? baseMag * powerScale
                : eff.action === 'heal' || eff.action === 'shield'
                ? baseMag * lbPowerScale(tempItem) * 0.5  // heals/shields scale slower
                : baseMag * lbPowerScale(tempItem);
            const isCurrentLevel = lvl === currentLvl;
            const marker = isCurrentLevel ? ' ★' : '';
            return `${lvl}%: ${fmtVal(actualVal)}${marker}`;
        });

        return `${icon} ${label}: ${levelValues.join(' | ')}`;
    });

    return effectsInfo.join('\n');
}

// Show how effects evolve with grade when upgrading
function getLinhBaoEffectEvolution(item) {
    if (!item) return '';
    const def = LINH_BAO_MAP[item.linhBaoId || item.id];
    if (!def) return '';

    const g = lbGradeOf(item);
    const currentEffects = lbEffectList(item);

    // Build evolution info
    let evolution = '';

    // Check each effect and how it evolves with grade
    currentEffects.forEach(eff => {
        const baseAction = eff.action;
        const baseMag = eff.magnitude;
        const actionDef = LB_ACTIONS[baseAction];
        if (!actionDef) return;

        // Calculate magnitude at this grade vs next grade
        const currentItem = { ...item };
        const nextGradeItem = { ...item, grade: Math.min(g + 1, LB_MAX_GRADE) };

        const currentMag = lbEffMag(baseMag, currentItem);
        const nextMag = lbEffMag(baseMag, nextGradeItem);

        const improvement = ((nextMag / currentMag - 1) * 100).toFixed(0);

        // Add new effects at higher grades
        let newEffects = '';
        if (g < 4 && baseAction === 'damage') {
            newEffects = ' → Hút máu khi đạt Thánh cảnh';
        } else if (g < 6 && baseAction === 'shield') {
            newEffects = ' → Buff ATK khi đạt Chí Tôn';
        } else if (g < 8 && baseAction === 'burn') {
            newEffects = ' → Kháng băng khi đạt Chuẩn Thánh';
        }

        evolution += `${actionDef.icon} ${actionDef.label}: ${fmtVal(currentMag)} → ${fmtVal(nextMag)} (+${improvement}%)${newEffects}\n`;
    });

    return evolution.trim();
}

// Show how gems affect this Linh Bảo's stats
function getLinhBaoGemEffectInfo(item) {
    if (!item) return '';

    const sockets = lbSockets(item);
    const gems = item.gems || [];
    const gemMods = lbGemMods(item);

    let info = `💎 Ổ ngọc: `;

    // Show socket status
    const emptySockets = sockets - gems.length;
    const filledDisplay = gems.map(g => getGemIcon(g.gemKind)).join('');
    const emptyDisplay = Array(emptySockets).fill('○').join('');
    info += `${filledDisplay}${emptyDisplay} (${gems.length}/${sockets})`;

    // Show gem effects if any gems are installed
    if (gems.length > 0) {
        info += `\n`;
        if (gemMods.powerMul > 1) {
            info += `🌀 Công: +${((gemMods.powerMul - 1) * 100).toFixed(0)}% (${fmtVal(gemMods.powerMul)}x damage)\n`;
        }
        if (gemMods.cdMul < 1) {
            info += `⏱️ Tốc: -${((1 - gemMods.cdMul) * 100).toFixed(0)}% CD\n`;
        }
        if (gemMods.leech > 0) {
            info += `🩸 Hút: +${(gemMods.leech * 100).toFixed(0)}% hút máu\n`;
        }
        if (gemMods.guard > 0) {
            info += `🛡️ Giáp: +${(gemMods.guard * 100).toFixed(0)}% phòng thủ\n`;
        }
    }

    return info.trim();
}

// Get icon for gem kind
function getGemIcon(gemKind) {
    switch (gemKind) {
        case 'power': return '🌀';
        case 'haste': return '⏱️';
        case 'leech': return '🩸';
        case 'guard': return '💠';
        default: return '💎';
    }
}

// ==================== ENHANCED DISPLAY FORMAT ====================
// Enhanced grade label showing max level instead of current level
function lbGradeLabelEnhanced(item) {
    if (item && item.huVo) return `<span style="color:#b388ff;text-shadow:0 0 8px #b388ff">🌌 Hư Vô Pháp ${lbMaxLevelFor()}%</span>`;
    const g = lbGradeOf(item);
    const icon = LB_GRADE_ICONS[g] || '';
    const name = LB_GRADE_NAMES[g] || `Giai ${g}`;
    const maxLvl = lbMaxLevelFor(g);
    const col = LB_GRADE_COLORS[g] || '#fff';
    const isLegendary = g >= 6;
    const glowStyle = isLegendary ? `text-shadow: 0 0 8px ${col};` : '';
    return `<span style="color:${col};${glowStyle}">${icon} ${name} ${maxLvl}%</span>`;
}
if (typeof window !== 'undefined') window.getLinhBaoDamageInfo = getLinhBaoDamageInfo;
if (typeof window !== 'undefined') window.getLinhBaoEffectEvolution = getLinhBaoEffectEvolution;
if (typeof window !== 'undefined') window.getLinhBaoGemEffectInfo = getLinhBaoGemEffectInfo;
if (typeof window !== 'undefined') window.lbGradeLabelEnhanced = lbGradeLabelEnhanced;

function lbGradeLabel(item) {
    if (item && item.huVo) return `<span style="color:#b388ff;text-shadow:0 0 8px #b388ff">🌌 Hư Vô Pháp · Thành thạo ${Math.floor(lbLevelOf(item))}%</span>`;
    const g = lbGradeOf(item);
    const icon = LB_GRADE_ICONS[g] || '';
    const name = LB_GRADE_NAMES[g] || `Giai ${g}`;
    const lvl = lbLevelOf(item);
    const col = LB_GRADE_COLORS[g] || '#fff';
    const isLegendary = g >= 6;
    const glowStyle = isLegendary ? `text-shadow: 0 0 8px ${col};` : '';
    return `<span style="color:${col};${glowStyle}">${icon} ${name} · Thành thạo ${Math.floor(lvl)}%</span>`;
}
function lbGradePlain(item) {
    if (item && item.huVo) return `🌌 Hư Vô Pháp · Thành thạo ${lbMasteryPct(item)}%`;
    const g = lbGradeOf(item);
    const icon = LB_GRADE_ICONS[g] || '';
    const name = LB_GRADE_NAMES[g] || `Giai ${g}`;
    return `${icon} ${name} · Thành thạo ${lbMasteryPct(item)}%`;
}
function lbGemIcons(item) {
    const n = lbSockets(item);
    const gems = item.gems || [];
    let s = '';
    for (let i = 0; i < n; i++) {
        const g = gems[i];
        s += g && LB_GEM_KINDS[g.gemKind] ? LB_GEM_KINDS[g.gemKind].icon : '◦';
    }
    return s;
}
if (typeof window !== 'undefined') {
    Object.assign(window, { lbAffixList, lbSpecialList, lbAffixTotals, lbSpecialTotals, lbAffixText, lbAffixHTML, lbDmgTypeOf, lbHuVoForge, lbGradeOf, lbLevelOf, lbMaxLevelFor, lbIsMaxed, lbEffCooldown, lbGradeLabel, lbGradePlain, lbEffectIcons, lbEffectSummary, lbItemIcon, lbSockets, lbGemMods, lbGemIcons });
}

/* ---------- item / board state helpers ---------- */
let _lbUidSeq = 1;
function ensureItemUid(item) {
    if (!item.uid) item.uid = `lb_${Date.now().toString(36)}_${(_lbUidSeq++).toString(36)}`;
    return item.uid;
}

// Build a fresh inventory linh-bảo item from a catalog id at a given grade/level.
function makeLinhBao(id, grade = 0, level = 1, rarity = null) {
    const base = LINH_BAO_MAP[id];
    if (!base) return null;
    const r = rarity == null ? (typeof actionRollRarity === 'function' ? actionRollRarity() : 1) : lbClamp(Math.floor(rarity), 0, 5);
    const it = {
        name: base.name, type: 'linhbao', linhBaoId: id, rarity: r,
        element: base.element, elements: typeof actionElementsFor === 'function' ? actionElementsFor(id, r) : [base.element], cooldown: base.cooldown,
        effects: JSON.parse(JSON.stringify(base.effects)),
        grade: lbClamp(grade, 0, LB_MAX_GRADE),
        level: lbClamp(level, 1, LB_MAX_LEVEL),
        mastery: true,
        gems: [],
        cost: base.cost, desc: base.desc
    };
    it.affixes = rollLbAffixes(it.grade);
    ensureItemUid(it);
    return it;
}
if (typeof window !== 'undefined') window.makeLinhBao = makeLinhBao;

function ensureBoardState() {
    if (!Array.isArray(state.board)) state.board = [];
    const maxSlots = getEffectiveBoardSlots();
    while (state.board.length < maxSlots) state.board.push(null);
    if (state.board.length > maxSlots) state.board = state.board.slice(0, maxSlots);
    (state.inventory || []).forEach(it => {
        if (it && it.type === 'linhbao') {
            ensureItemUid(it);
            if (it.grade == null) it.grade = it.tier || 0; // migrate old tier -> grade
            if (it.level == null) it.level = 1;
            if (!it.mastery) {
                const oldMax = LB_OLD_GRADE_MAX_LEVEL[lbGradeOf(it)];
                it.level = 1 + (LB_MAX_LEVEL - 1) * (Math.min(it.level, oldMax) - 1) / (oldMax - 1);
                it.mastery = true;
            }
            if (!Array.isArray(it.gems)) it.gems = [];
            lbMigrateAffixes(it);
        }
        if (it && it.type === 'gem') ensureItemUid(it);
    });
    state.board = state.board.map(uid => {
        if (!uid) return null;
        return lbFindItem(uid) ? uid : null;
    });
}
if (typeof window !== 'undefined') window.ensureBoardState = ensureBoardState;

/* Pháp bảo trên trận: trong túi, hoặc tâm pháp bẩm sinh (state.actionSkills.tam) */
function lbFindItem(uid) {
    if (!uid || typeof state === 'undefined' || !state) return null;
    const inv = (state.inventory || []).find(it => it && it.uid === uid);
    if (inv) return inv;
    const tam = state.actionSkills && Array.isArray(state.actionSkills.tam) ? state.actionSkills.tam : [];
    return tam.find(it => it && it.uid === uid) || null;
}
if (typeof window !== 'undefined') window.lbFindItem = lbFindItem;

function boardItems() {
    ensureBoardState();
    return state.board.map(uid => lbFindItem(uid));
}

function placeOnBoard(inventoryIndex) {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể sắp trận.'); return; }
    ensureBoardState();
    const it = state.inventory[inventoryIndex];
    if (!it || it.type !== 'linhbao') return;
    ensureItemUid(it);
    if (state.board.includes(it.uid)) { log(`⚠️ ${it.name} đã ở trên trận.`); return; }
    if (!canUseLinhBaoGrade(lbGradeOf(it))) { log(`⚠️ Cảnh giới chưa đủ để điều khiển ${LB_GRADE_NAMES[lbGradeOf(it)]}.`); return; }
    if (typeof actionAutoEquip === 'function') { actionAutoEquip(it.uid); return; }
    const slot = state.board.indexOf(null);
    if (slot < 0) { log(`⚠️ Trận pháp đã đầy (${state.board.length} ô). Gỡ bớt linh bảo trước.`); return; }
    state.board[slot] = it.uid;
    log(`⚜️ Đặt ${it.name} vào ô ${slot + 1} của trận pháp.`);
    renderAll();
}
if (typeof window !== 'undefined') window.placeOnBoard = placeOnBoard;

function removeFromBoard(slot) {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể sắp trận.'); return; }
    ensureBoardState();
    if (slot < 0 || slot >= getEffectiveBoardSlots()) return;
    const uid = state.board[slot];
    if (!uid) return;
    const it = lbFindItem(uid);
    state.board[slot] = null;
    if (it) log(`↩️ Gỡ ${it.name} khỏi trận pháp.`);
    renderAll();
}
if (typeof window !== 'undefined') window.removeFromBoard = removeFromBoard;

/* ---------- reward drops (kỳ ngộ / Thánh Nhân) ---------- */
function grantLinhBaoDrop(opts = {}) {
    if (typeof LINH_BAO === 'undefined' || typeof addItemToInventory !== 'function') return null;
    const realm = state.realmIndex || 0;
    let grade = lbClamp(Math.floor(realm / 5) + (opts.gradeBonus || 0), 0, LB_MAX_GRADE);
    if (luckHit(0.2)) grade = Math.min(LB_MAX_GRADE, grade + 1); // lucky bump
    let level = 1;
    if (grade >= LB_MAX_GRADE) level = lbClamp(1 + Math.floor(Math.random() * Math.max(1, (realm - 24) * 4)), 1, LB_MAX_LEVEL);
    const pickId = opts.id || (typeof actionPickLinhBao === 'function' ? actionPickLinhBao({ realm, path: opts.path, cat: opts.cat, ult: opts.ult }) : LINH_BAO[Math.floor(Math.random() * LINH_BAO.length)].id);
    const def = LINH_BAO_MAP[pickId];
    if (!def) return null;
    const lb = makeLinhBao(def.id, grade, level, opts.rarity != null ? opts.rarity : (typeof actionRollRarity === 'function' ? actionRollRarity(opts.rarityBonus || 0) : null));
    if (!lb) return null;
    addItemToInventory(lb);
    log(`🎴 ${opts.source || 'Kỳ ngộ'} — nhận pháp bảo ${lb.name} [${typeof actionRarityName === 'function' ? actionRarityName(lb) + ' · ' : ''}${lbGradePlain(lb)}]!`);
    return lb;
}
if (typeof window !== 'undefined') window.grantLinhBaoDrop = grantLinhBaoDrop;

// Saints grant a higher-grade linh bảo so you get a head start.
window.addEventListener('load', () => {
    if (window.__lbSaintHooked) return;
    window.__lbSaintHooked = true;
    const orig = window.callSaintOnTalk;
    if (typeof orig === 'function') {
        window.callSaintOnTalk = function (saint, opts) {
            const r = orig.apply(this, arguments);
            try {
                if (r !== false && luckHit(0.5)) grantLinhBaoDrop({ source: `Thánh Nhân ${saint?.name || ''}`.trim(), gradeBonus: 2 });
                if (r !== false && luckHit(0.4)) grantGemDrop({ source: 'Thánh Nhân', tierBonus: 1 });
            } catch { }
            return r;
        };
    }
});

function grantGemDrop(opts = {}) {
    if (typeof makeGem !== 'function' || typeof addItemToInventory !== 'function') return null;
    const realm = state.realmIndex || 0;
    const tier = lbClamp(Math.floor(realm / 7) + (opts.tierBonus || 0) + (luckHit(0.2) ? 1 : 0), 0, 3);
    const kinds = Object.keys(LB_GEM_KINDS);
    const kind = opts.kind || kinds[Math.floor(Math.random() * kinds.length)];
    const gem = makeGem(kind, tier);
    if (!gem) return null;
    addItemToInventory(gem);
    log(`💎 ${opts.source || 'Kỳ ngộ'} — nhận linh ngọc ${gem.name}!`);
    return gem;
}
if (typeof window !== 'undefined') window.grantGemDrop = grantGemDrop;

/* ---------- Starting Linh Bảo based on Linh căn ---------- */
// Grant starting Trận Pháp Bảo based on player's Linh căn
// Higher tier Linh căn = better chance, better grade, more matching elements
/* Pháp bảo khởi thủy: một chiêu dải cảnh giới đầu cho mỗi loại Võ kỹ, Linh kỹ, Thần thông, ưu tiên hợp linh căn */
function grantStartingLinhBao() {
    const playerElements = state.root?.elements || [];
    const kit = typeof actionStarterKit === 'function' ? actionStarterKit(playerElements) : [{ id: 'phi_kiem', slot: 0 }, { id: 'thanh_moc', slot: 4 }];
    ensureBoardState();
    return kit.map(({ id, slot }) => {
        const lb = makeLinhBao(id, 0, 1, 1);
        if (!lb) return null;
        state.inventory.push(lb);
        if (slot != null && slot < state.board.length && !state.board[slot]) state.board[slot] = lb.uid;
        log(`🎴 Pháp bảo khởi thủy: ${lb.name}.`);
        return lb;
    }).filter(Boolean);
}
if (typeof window !== 'undefined') window.grantStartingLinhBao = grantStartingLinhBao;

/* ---------- gem socketing ---------- */
function attachGem(gemInvIndex, linhBaoUid) {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể khảm ngọc.'); return; }
    const gem = state.inventory[gemInvIndex];
    if (!gem || gem.type !== 'gem') { log('Không phải linh ngọc.'); return; }
    const lb = state.inventory.find(x => x && x.uid === linhBaoUid && x.type === 'linhbao');
    if (!lb) { log('Không tìm thấy pháp bảo.'); return; }
    if (!Array.isArray(lb.gems)) lb.gems = [];
    if (lb.gems.length >= lbSockets(lb)) { log(`⚠️ ${lb.name} đã đầy ổ ngọc (${lbSockets(lb)}).`); return; }
    lb.gems.push({ name: gem.name, gemKind: gem.gemKind, magnitude: gem.magnitude, tier: gem.tier });
    state.inventory.splice(gemInvIndex, 1);
    log(`💎 Khảm ${gem.name} vào ${lb.name}.`);
    closeGemModal();
    renderAll();
}
if (typeof window !== 'undefined') window.attachGem = attachGem;

function detachGems(linhBaoUid) {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể tháo ngọc.'); return; }
    const lb = state.inventory.find(x => x && x.uid === linhBaoUid && x.type === 'linhbao');
    if (!lb || !Array.isArray(lb.gems) || !lb.gems.length) return;
    lb.gems.forEach(g => {
        const gem = { name: g.name, type: 'gem', gemKind: g.gemKind, magnitude: g.magnitude, tier: g.tier };
        ensureItemUid(gem);
        state.inventory.push(gem);
    });
    const n = lb.gems.length;
    lb.gems = [];
    log(`⛏️ Tháo ${n} linh ngọc khỏi ${lb.name}.`);
    renderAll();
}
if (typeof window !== 'undefined') window.detachGems = detachGems;

/* ===========================
   GEM FUSION SYSTEM
   - 2 gems of same tier & kind → 1 gem of next tier
   - Max tier opens with the realm: GEM_TIER_REALM
=========================== */
const GEM_FUSION_NAMES = ['Thô', 'Tinh', 'Hoàn Mỹ', 'Cực Phẩm', 'Tiên Phẩm', 'Đế Phẩm', 'Thánh Phẩm', 'Đại Thánh Phẩm'];
const GEM_TIER_REALM = [0, 0, 0, 0, 9, 15, 19, 21];
const GEM_BASE_MAX_TIER = 3;
const GEM_HIGH_TIER_STEP = 0.5;

function gemMaxTier() {
    return GEM_TIER_REALM.filter(realm => (state.realmIndex || 0) >= realm).length - 1;
}

function gemSellValue(tier) {
    return Math.floor(goldRef(state.realmIndex || 0) * Math.pow(2, tier) / 10);
}

function allLinhBao() {
    return state.inventory.filter(x => x && x.type === 'linhbao');
}

/* Hợp nhất viên thấp nhất tới khi vừa đủ số ổ trên trận, ngọc thừa thì bán */
function planGems(sockets) {
    const pool = [...state.inventory.filter(x => x && x.type === 'gem'), ...allLinhBao().flatMap(lb => lb.gems || [])]
        .map(g => ({ kind: g.gemKind, tier: g.tier || 0 }));
    const before = pool.length;
    const max = gemMaxTier();
    const fuseOne = () => {
        for (let tier = 0; tier < max; tier++) {
            for (const kind of Object.keys(LB_GEM_KINDS)) {
                const pair = pool.filter(g => g.tier === tier && g.kind === kind).slice(0, 2);
                if (pair.length < 2) continue;
                pool.splice(pool.indexOf(pair[0]), 1);
                pool.splice(pool.indexOf(pair[1]), 1);
                pool.push({ kind, tier: tier + 1 });
                return true;
            }
        }
        return false;
    };
    let fused = 0;
    while (pool.length > sockets && fuseOne()) fused++;
    pool.sort((x, y) => y.tier - x.tier);
    return { before, fused, kept: pool.slice(0, sockets), sold: pool.slice(sockets) };
}

function placeGem(gem, board) {
    const attacker = gem.kind === 'power' || gem.kind === 'leech';
    const score = lb => lbSockets(lb) - lb.gems.length
        + (attacker && lbEffectList(lb).some(e => e.action === 'damage') ? board.length * 10 : 0);
    const target = board.filter(lb => lb.gems.length < lbSockets(lb)).sort((x, y) => score(y) - score(x))[0];
    const { name, gemKind, magnitude, tier } = makeGem(gem.kind, gem.tier);
    target.gems.push({ name, gemKind, magnitude, tier });
}

async function optimizeGems(silent = false) {
    if (window._battleActive) { if (!silent) log('🔒 Đang giao chiến — không thể tối ưu ngọc.'); return; }
    ensureBoardState();
    if (silent && !state.inventory.some(x => x && x.type === 'gem')) return;
    const board = state.board.map(uid => state.inventory.find(x => x && x.uid === uid)).filter(Boolean);
    const sockets = board.reduce((sum, lb) => sum + lbSockets(lb), 0);
    if (!sockets) { if (!silent) showToast('Chưa có pháp bảo nào trên trận.', 'warn'); return; }
    const plan = planGems(sockets);
    if (!plan.before) { if (!silent) showToast('Chưa có linh ngọc nào.', 'info'); return; }
    const gold = plan.sold.reduce((sum, g) => sum + gemSellValue(g.tier), 0);
    if (!silent && !await showConfirm(`Tháo hết ngọc đang khảm, hợp nhất ${plan.fused} lần, khảm ${plan.kept.length} viên tốt nhất vào pháp bảo trên trận, bán ${plan.sold.length} viên dư được ${formatNumber(gold)} linh thạch?`)) return;
    state.inventory = state.inventory.filter(x => !(x && x.type === 'gem'));
    allLinhBao().forEach(lb => { lb.gems = []; });
    plan.kept.forEach(g => placeGem(g, board));
    state.gold += gold;
    log(`✨ Tối ưu ngọc: hợp nhất ${plan.fused} lần, khảm ${plan.kept.length} viên, bán ${plan.sold.length} viên, +${formatNumber(gold)} linh thạch.`);
    renderAll();
}

function toggleGemAuto() {
    state.gemAuto = !state.gemAuto;
    renderInventory();
}

function fuseGem(gem1Idx, gem2Idx) {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể hợp nhất ngọc.'); return; }
    const gem1 = state.inventory[gem1Idx];
    const gem2 = state.inventory[gem2Idx];
    if (!gem1 || !gem2 || gem1.type !== 'gem' || gem2.type !== 'gem') {
        showToast('Vật phẩm không hợp lệ.', 'warn'); return;
    }
    if (gem1.gemKind !== gem2.gemKind) {
        showToast('Hai linh ngọc phải cùng loại.', 'warn'); return;
    }
    if (gem1.tier !== gem2.tier) {
        showToast('Hai linh ngọc phải cùng cấp.', 'warn'); return;
    }
    if (gem1.tier >= gemMaxTier()) {
        showToast('Linh ngọc đã đạt cấp tối đa.', 'warn'); return;
    }
    const newTier = gem1.tier + 1;
    const newMagnitude = lbGemMagnitude(gem1.gemKind, newTier);
    const gemDef = LB_GEM_KINDS[gem1.gemKind] || { label: 'Linh Ngọc' };
    const newName = `${gemDef.label} ${GEM_FUSION_NAMES[newTier]}`;
    const newGem = {
        name: newName,
        type: 'gem',
        gemKind: gem1.gemKind,
        magnitude: newMagnitude,
        tier: newTier,
        desc: `Linh ngọc ${GEM_FUSION_NAMES[newTier]} - +${(newMagnitude * 100).toFixed(0)}% ${gemDef.desc || 'Tăng sức'}`
    };
    ensureItemUid(newGem);
    // Remove both gems (remove higher index first to avoid shifting issues)
    const [idx1, idx2] = gem1Idx < gem2Idx ? [gem1Idx, gem2Idx] : [gem2Idx, gem1Idx];
    state.inventory.splice(idx1, 1);
    state.inventory.splice(idx2 - 1, 1); // idx2-1 because idx1 was already removed
    state.inventory.push(newGem);
    log(`🔥 Hợp nhất thành công: ${newName}!`);
    closeGemFusionModal();
    renderAll();
}
if (typeof window !== 'undefined') window.fuseGem = fuseGem;

function closeGemFusionModal() {
    const m = document.getElementById('gemFusionModal');
    if (m) m.style.display = 'none';
    selectedGemForFusion = null;
    highlightFusableGems([]);
}

let selectedGemForFusion = null;

function highlightFusableGems(gem1Idx) {
    // Highlight gems that can be fused with the selected gem
    const allGems = document.querySelectorAll('.gem-fusion-item');
    allGems.forEach((el, idx) => {
        const gem = window.__gemFusionCache?.[idx];
        if (!gem || idx === gem1Idx) {
            el.style.opacity = '1';
            return;
        }
        const selected = window.__gemFusionCache?.[gem1Idx];
        if (selected && selected.gemKind === gem.gemKind && selected.tier === gem.tier && selected.tier < gemMaxTier()) {
            el.style.opacity = '1';
            el.style.boxShadow = '0 0 8px rgba(255, 215, 0, 0.6)';
        } else {
            el.style.opacity = '0.5';
            el.style.boxShadow = 'none';
        }
    });
}

function openGemFusionModal() {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể hợp nhất ngọc.'); return; }
    ensureBoardState();
    let modal = document.getElementById('gemFusionModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'gemFusionModal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);display:none;align-items:center;justify-content:center;z-index:10000;';
        document.body.appendChild(modal);
    }

    const gems = state.inventory.filter(x => x && x.type === 'gem');
    // Cache gems for reference
    window.__gemFusionCache = gems;

    const gemRows = gems.map((gem, i) => {
        const gemDef = LB_GEM_KINDS[gem.gemKind] || { icon: '💎', label: 'Linh Ngọc', color: '#888' };
        const tierName = GEM_FUSION_NAMES[gem.tier] || 'Thô';
        const magnitude = ((gem.magnitude || 0.1) * 100).toFixed(0);
        return `<div class="gem-fusion-item" onclick="selectGemForFusion(${i})" style="
            display:flex;align-items:center;padding:10px 12px;margin-bottom:8px;
            border-radius:8px;background:rgba(255,255,255,0.05);cursor:pointer;
            transition:all 0.2s;">
            ${ItemIcons.html({ ...gem, type: 'gem' }, 40) || gemDef.icon}
            <div style="flex:1">
                <b style="color:${gemDef.color}">${gem.name || gemDef.label}</b>
                <div class="small">${tierName} · +${magnitude}% ${gemDef.desc || ''}</div>
            </div>
            <span class="small" style="color:#888">${gem.tier >= gemMaxTier() ? 'MAX' : '🟢 Có thể hợp nhất'}</span>
        </div>`;
    }).join('') || '<div class="small">Chưa có linh ngọc nào để hợp nhất.</div>';

    modal.innerHTML = `<div style="background:#0f1724;border-radius:12px;max-width:500px;width:90%;padding:18px;box-shadow:0 10px 40px rgba(0,0,0,0.6);">
        <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="color:#ffd700;font-weight:600;">🔥 Hợp nhất Linh Ngọc</div>
            <button onclick="closeGemFusionModal()" style="border:0;background:transparent;color:#f87171;font-size:20px;cursor:pointer;">✕</button>
        </div>
        <div class="small" style="color:#9fb3c8;margin-top:6px;">
            Chọn 2 linh ngọc cùng loại và cùng cấp để hợp nhất thành cấp cao hơn.
        </div>
        <div style="margin-top:14px;max-height:420px;overflow:auto;" id="gemFusionList">
            ${gemRows}
        </div>
    </div>`;

    // Add hover effect CSS
    const style = document.createElement('style');
    style.textContent = `
        .gem-fusion-item:hover { background: rgba(255,255,255,0.1) !important; }
        .gem-fusion-selected { background: rgba(255, 215, 0, 0.2) !important; border: 1px solid rgba(255, 215, 0, 0.5); }
    `;
    modal.appendChild(style);

    modal.style.display = 'flex';
}
if (typeof window !== 'undefined') window.openGemFusionModal = openGemFusionModal;

function selectGemForFusion(idx) {
    const gems = window.__gemFusionCache;
    if (!gems || !gems[idx]) return;

    if (selectedGemForFusion === null) {
        selectedGemForFusion = idx;
        // Highlight this gem
        const items = document.querySelectorAll('.gem-fusion-item');
        items.forEach((el, i) => {
            el.classList.remove('gem-fusion-selected');
            if (i === idx) el.classList.add('gem-fusion-selected');
        });
        // Highlight fusable gems
        highlightFusableGems(idx);
    } else {
        // Second gem selected - try to fuse
        if (selectedGemForFusion === idx) {
            // Deselect
            selectedGemForFusion = null;
            const items = document.querySelectorAll('.gem-fusion-item');
            items.forEach(el => {
                el.classList.remove('gem-fusion-selected');
                el.style.opacity = '1';
                el.style.boxShadow = 'none';
            });
        } else {
            // Attempt fusion
            fuseGem(state.inventory.indexOf(gems[selectedGemForFusion]), state.inventory.indexOf(gems[idx]));
        }
    }
}
if (typeof window !== 'undefined') window.selectGemForFusion = selectGemForFusion;

/* modal to pick which linh bảo receives a gem */
function closeGemModal() { const m = document.getElementById('lbGemModal'); if (m) m.style.display = 'none'; }
function openGemSocketModal(gemInvIndex) {
    if (window._battleActive) { log('🔒 Đang giao chiến — không thể khảm ngọc.'); return; }
    const gem = state.inventory[gemInvIndex];
    if (!gem || gem.type !== 'gem') return;
    ensureBoardState();
    let modal = document.getElementById('lbGemModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'lbGemModal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);display:none;align-items:center;justify-content:center;z-index:10000;';
        document.body.appendChild(modal);
    }
    const owned = state.inventory.filter(x => x && x.type === 'linhbao' && state.board && state.board.includes(x.uid));
    const rows = owned.map(lb => {
        const free = lbSockets(lb) - (lb.gems ? lb.gems.length : 0);
        const disabled = free <= 0;
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;margin-bottom:8px;border-radius:8px;background:rgba(255,255,255,0.05);">
            <div>${lbPic(lb, 34)} <b>${lb.name}</b> <span class="small">(${lbGradePlain(lb)}) · ổ ${lb.gems ? lb.gems.length : 0}/${lbSockets(lb)}</span></div>
            <button ${disabled ? 'disabled style="opacity:.5"' : `onclick="attachGem(${gemInvIndex},'${lb.uid}')"`}>Khảm</button>
        </div>`;
    }).join('') || '<div class="small">Chưa có pháp bảo để khảm ngọc.</div>';
    modal.innerHTML = `<div style="background:#0f1724;border-radius:12px;max-width:520px;width:90%;padding:18px;box-shadow:0 10px 40px rgba(0,0,0,0.6);">
        <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="color:#a6ffd1;font-weight:600;">Khảm ${gem.name} vào pháp bảo nào?</div>
            <button onclick="closeGemModal()" style="border:0;background:transparent;color:#f87171;font-size:20px;cursor:pointer;">✕</button>
        </div>
        <div style="margin-top:14px;max-height:420px;overflow:auto;">${rows}</div>
    </div>`;
    modal.style.display = 'flex';
}
if (typeof window !== 'undefined') window.openGemSocketModal = openGemSocketModal;

/* ---------- victory reward choice ---------- */
function _lbRewardPool() {
    const kinds = Object.keys(LB_GEM_KINDS);
    const realm = state.realmIndex || 0;
    const tier = lbClamp(Math.floor(realm / 7), 0, 3);
    const opts = [];

    // 2 gems + 1 linhbao (classic)
    const shuffled = kinds.slice().sort(() => Math.random() - 0.5);
    for (let i = 0; i < 2; i++) {
        const kind = shuffled[i % shuffled.length];
        const t = lbClamp(tier + (luckHit(0.3) ? 1 : 0), 0, 3);
        opts.push({ kind: 'gem', gemKind: kind, tier: t });
    }
    if (luckHit(0.5)) {
        const id = typeof actionPickLinhBao === 'function' ? actionPickLinhBao({ realm }) : LINH_BAO[Math.floor(Math.random() * LINH_BAO.length)].id;
        opts.push({ kind: 'linhbao', id, grade: lbClamp(Math.floor(realm / 5), 0, LB_MAX_GRADE), rarity: typeof actionRollRarity === 'function' ? actionRollRarity() : 1 });
    } else {
        // Instead of linhbao, give another gem of different kind
        const kind = shuffled[2 % shuffled.length];
        const t = lbClamp(tier + (luckHit(0.3) ? 1 : 0), 0, 3);
        opts.push({ kind: 'gem', gemKind: kind, tier: t });
    }
    return opts;
}
function closeRewardModal() { const m = document.getElementById('lbRewardModal'); if (m) m.style.display = 'none'; }
function pickBattleReward(i) {
    const opts = window.__lbRewardOpts || [];
    const o = opts[i];
    if (!o) return;
    if (o.kind === 'gem') {
        const g = makeGem(o.gemKind, o.tier);
        if (g) { addItemToInventory(g); log(`🎁 Chọn phần thưởng: ${g.name}.`); }
    } else if (o.kind === 'linhbao') {
        const lb = makeLinhBao(o.id, o.grade, 1, o.rarity);
        if (lb) { addItemToInventory(lb); log(`🎁 Chọn phần thưởng: ${lb.name} [${lbGradePlain(lb)}].`); }
    }
    window.__lbRewardOpts = null;
    closeRewardModal();
    renderAll();
}
if (typeof window !== 'undefined') window.pickBattleReward = pickBattleReward;
function showBoardRewardChoice() {
    const opts = _lbRewardPool();
    window.__lbRewardOpts = opts;
    let modal = document.getElementById('lbRewardModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'lbRewardModal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.72);display:none;align-items:center;justify-content:center;z-index:10001;';
        document.body.appendChild(modal);
    }
    const cards = opts.map((o, i) => {
        if (o.kind === 'gem') {
            const def = LB_GEM_KINDS[o.gemKind];
            const mag = lbGemMagnitude(o.gemKind, o.tier);
            const tierName = GEM_FUSION_NAMES[o.tier] || 'Thô';
            return `<div class="lb-reward-card" onclick="pickBattleReward(${i})" style="border-color:${def.color}">
                <div class="rw-pic">${ItemIcons.html({ type: 'gem', gemKind: o.gemKind, tier: o.tier }, 64)}</div>
                <div style="font-weight:700;color:${def.color}">${def.label}</div>
                <div class="small">${tierName} · +${(mag * 100).toFixed(0)}%</div>
                <div class="small">${def.desc}</div>
            </div>`;
        }
        const def = LINH_BAO_MAP[o.id];
        const col = typeof actionRarityColor === 'function' ? actionRarityColor(o.rarity) : (LB_ELEMENT_COLORS[def.element] || '#a6ffd1');
        return `<div class="lb-reward-card" onclick="pickBattleReward(${i})" style="border-color:${col}">
            <div class="rw-pic">${lbPic({ ...def, rarity: o.rarity }, 64)}</div>
            <div style="font-weight:700;color:${col}">${def.name}</div>
            <div class="small">${typeof actionRarityName === 'function' ? actionRarityName({ rarity: o.rarity }) + ' · ' : ''}${typeof actionCatLabel === 'function' ? actionCatLabel(o.id) + ' · ' : ''}${LB_GRADE_NAMES[o.grade]}</div>
            <div class="small">${lbEffectSummary({ ...def })}</div>
        </div>`;
    }).join('');
    modal.innerHTML = `<div style="background:#0f1724;border-radius:14px;max-width:640px;width:92%;padding:20px;box-shadow:0 10px 40px rgba(0,0,0,0.6);">
        <div style="color:#ffd166;font-weight:700;font-size:1.1em;margin-bottom:4px;">🏆 Chiến lợi phẩm — chọn 1 phần thưởng</div>
        <div class="small" style="margin-bottom:14px;">Đạo hữu lập công, thiên địa ban thưởng. Hãy chọn một.</div>
        <div class="lb-reward-grid">${cards}</div>
    </div>`;
    modal.style.display = 'flex';
}
if (typeof window !== 'undefined') window.showBoardRewardChoice = showBoardRewardChoice;

/* ---------- enemy board generator ---------- */
function buildEnemyBoard(enemy) {
    const realm = enemy.realmIndex || 0;
    const grade = maxLinhBaoGradeForRealm(enemy.shownRealm ?? realm);
    const count = enemy.boardSize || 3;
    const enemyEls = enemy.elements || [];

    const pool = LINH_BAO.map(def => ({
        def,
        w: (enemyEls.includes(def.element) ? 3 : 1) *
            (def.effects.some(e => e.action === 'damage' || e.action === 'burn') ? 1.4 : 1)
    }));

    const chosen = [];
    const offensive = pool.filter(p => p.def.effects.some(e => e.action === 'damage' || e.action === 'burn'));
    if (offensive.length) chosen.push(lbWeightedPick(offensive).def);
    while (chosen.length < count) chosen.push(lbWeightedPick(pool).def);
    return chosen.map(def => ({ ...def, grade, level: 1, flatPower: true }));
}
function lbWeightedPick(list) {
    const total = list.reduce((a, b) => a + b.w, 0);
    let r = Math.random() * total;
    for (const item of list) { r -= item.w; if (r <= 0) return item; }
    return list[list.length - 1];
}

/* ---------- combatant construction ---------- */
function lbMakeSlot(def) {
    return { def, cooldown: lbEffCooldown(def), elapsed: 0, fillNode: null, tileNode: null };
}
function lbBaseCombatant() {
    return { shield: 0, burns: [], freezeUntil: 0, stunUntil: 0, stunImmuneUntil: 0, parryFrac: 0, parryUntil: 0 };
}

/* ---------- Linh Bảo element interaction helper ----------
   - If source's Linh căn contains the same element as Linh Bảo, buff (+15% per matching element)
   - If target's Linh căn counters Linh Bảo's element, weaken (-15% per counter element)
   Element countering follows ELEMENT_MATRIX: positive = target beats source (weaken), negative = source beats target (no effect here)
*/
function calcLinhBaoElementMod(source, target, linhBaoElement) {
    if (!linhBaoElement) return 1.0;

    const sourceElems = source.elements || [];
    const targetElems = target.elements || [];

    let mod = 1.0;

    // Buff: if source's elements contain the Linh Bảo element, gain synergy bonus
    const matchingCount = sourceElems.filter(e => e === linhBaoElement).length;
    if (matchingCount > 0) {
        mod += 0.15 * matchingCount; // +15% per matching element
    }

    // Weaken: if target's elements counter the Linh Bảo element, reduce effect
    // In ELEMENT_MATRIX: if matrix[targetElem][linhBaoElem] > 0, target beats source -> weaken
    if (typeof ELEMENT_MATRIX !== 'undefined') {
        for (const targetElem of targetElems) {
            const counterPower = ELEMENT_MATRIX[targetElem]?.[linhBaoElement];
            if (counterPower > 0) {
                mod -= 0.15; // -15% per countering element
            }
        }
    }

    return Math.max(0.3, Math.min(2.0, mod)); // clamp between 30% and 200%
}

function lbApplyPathPassive(c) {
    switch (c.path) {
        case 'kiem': c.atk = c.baseAtk = Math.floor(c.baseAtk * 1.15); c.singleBonus = 1.15; break;
        case 'phap': c.aoeBonus = 1.3; c.slots.forEach(slot => { slot.cooldown *= 0.9; }); break;
        case 'the': c.maxHp = Math.floor(c.maxHp * 1.3); c.hp = Math.floor(c.hp * 1.3); c.def = Math.floor(c.def * 1.2); break;
        case 'yeu': c.atk = c.baseAtk = Math.floor(c.baseAtk * 1.05); c.regen = 0.004; break;
        case 'ma': c.lifesteal = 0.1; break;
        case 'phat': c.maxHp = Math.floor(c.maxHp * 1.15); c.hp = Math.floor(c.hp * 1.15); c.def = Math.floor(c.def * 1.3); break;
        case 'dan': c.maxHp = Math.floor(c.maxHp * 1.1); c.hp = Math.floor(c.hp * 1.1); c.regen = 0.004; break;
        case 'tran': c.aoeBonus = 1.2; c.def = Math.floor(c.def * 1.15); break;
        case 'long': c.atk = c.baseAtk = Math.floor(c.baseAtk * 1.1); c.maxHp = Math.floor(c.maxHp * 1.15); c.hp = Math.floor(c.hp * 1.15); break;
        case 'doc': c.aoeBonus = 1.15; c.lifesteal = 0.05; break;
        case 'cam': c.slots.forEach(slot => { slot.cooldown *= 0.8; }); break;
        case 'ho': c.slots.forEach(slot => { slot.cooldown *= 0.85; }); c.lifesteal = 0.05; break;
    }
}

function lbApplyTeamBonds(team) {
    const members = team.filter(c => c.path);
    const paths = members.map(c => c.path);
    return members.map(c => {
        const bond = pathTeamBond(c.path, paths);
        c.atk = c.baseAtk = Math.floor(c.baseAtk * bond.atk);
        c.def = Math.floor(c.def * bond.def);
        c.maxHp = Math.floor(c.maxHp * bond.hp);
        c.hp = Math.floor(c.hp * bond.hp);
        return bond;
    });
}

function lbBuildPlayerCombatant() {
    if (typeof recalculateStats === 'function') recalculateStats();
    let atk = state.totalPower || state.power || 10;
    let def = state.totalDef || state.defense || 5;
    let maxHp = state.totalMaxHp || state.maxHp || 100;
    const placed = boardItems().filter(Boolean);
    const defs = placed.length ? placed : [LB_DEFAULT_ATTACK];
    const c = Object.assign(lbBaseCombatant(), {
        side: 'player',
        name: state.name || 'Ngươi',
        path: state.daoPath || null,
        hp: Math.max(1, Math.min(state.hp || maxHp, maxHp)), maxHp,
        baseAtk: atk, atk, def,
        elements: state.root?.elements || [], rootRank: state.root?.rank || 0,
        realmIndex: state.realmIndex || 0, realmStage: state.realmStage || 0,
        slots: defs.map(lbMakeSlot), viewLook: playerLook(), avatar: playerAvatarSvg()
    });
    lbApplyCombatKit(c);
    return c;
}

const LB_KIT_STATS = ['atkSpeed', 'moveSpeed', 'staminaRegen', 'qiRegen', 'cdr', 'physPen', 'magPen', 'physDmg', 'magDmg'];
const LB_KIT_NUMBERS = ['physDef', 'magDef', 'physPen', 'magPen', 'physDmg', 'magDmg', 'crit', 'critMult', 'dodge', 'lifesteal', 'atkSpeed', 'moveSpeed', 'staminaRegen', 'qiRegen', 'cdr', 'trueDmg', 'chainHit', 'killRefund', 'qiFree', 'dmgReduce', 'may'];

/* Chỉ số chiến đấu của người chơi: đồ + dòng phụ linh bảo + dòng Hư Vô, phòng ngự tách vật lý / phép */
function lbPlayerDefSplit(totalDef) {
    const base = typeof bodyStats === 'function' ? bodyStats().baseDef : (state.defense || 0);
    const items = (state.inventory || []).filter(it => it && it.equipped && it.slot);
    return defenseSplit(totalDef, base, items);
}

function lbApplyCombatKit(c) {
    lbApplyPathPassive(c);
    const subs = gearSubTotals();
    c.crit = subs.crit;
    c.critMult = CRIT_BASE_MULT + subs.critDmg;
    c.dodge = subs.dodge;
    c.may = luckPower();
    c.lifesteal = (c.lifesteal || 0) + subs.lifesteal;
    LB_KIT_STATS.forEach(k => { c[k] = subs[k] || 0; });
    Object.assign(c, lbSpecialTotals(), lbPlayerDefSplit(c.def));
    c.dmgType = pathRole(c.path).dmg;
}

/* Bộ chỉ số gửi qua mạng: số âm, NaN hay vượt trần đều bị kẹp lại */
function lbKitStats(c) {
    const out = {};
    LB_KIT_NUMBERS.forEach(k => { if (Number.isFinite(c[k])) out[k] = c[k]; });
    out.dmgType = DMG_TYPES[c.dmgType] ? c.dmgType : 'phys';
    return out;
}

function lbCleanKitStats(raw, def) {
    if (!raw || typeof raw !== 'object') return null;
    const out = {};
    const capOf = k => GEAR_SUBS[k]?.cap ?? HU_VO_SPECIALS[k]?.cap ?? null;
    LB_KIT_NUMBERS.forEach(k => {
        const v = Number(raw[k]);
        if (!Number.isFinite(v) || v < 0) return;
        if (k === 'physDef' || k === 'magDef') out[k] = Math.min(v, Math.max(0, def || 0) * 2);
        else if (k === 'critMult') out[k] = Math.min(v, CRIT_BASE_MULT + GEAR_SUBS.critDmg.cap);
        else if (k === 'may') out[k] = Math.min(v, LUCK_POWER_MAX);
        else out[k] = Math.min(v, capOf(k) ?? 1);
    });
    out.dmgType = DMG_TYPES[raw.dmgType] ? raw.dmgType : 'phys';
    return out;
}

/* Đồng đội: đệ tử của tông môn và hộ pháp thuê theo trận */
const LB_ALLY_MAX = 3;
const LB_ALLY_SKILLS = 3;
const LB_ALLY_LOOK = { robe: '#3f6f9e', hairStyle: 4, weapon: 'sword' };
const LB_ALLY_STAT = { atk: 0.35, hp: 0.4, def: 0.6 };

function lbMakeAlly(player, name) {
    const paths = pathsOfRace(state.race);
    const path = paths[Math.floor(Math.random() * paths.length)];
    const skills = LINH_BAO.filter(lb => lb.path === path).slice(0, LB_ALLY_SKILLS)
        .map(lb => ({ ...lb, grade: maxLinhBaoGradeForRealm(player.realmIndex), level: 1, flatPower: true }));
    return Object.assign(lbBaseCombatant(), {
        side: 'player', name, path,
        hp: Math.floor(player.maxHp * LB_ALLY_STAT.hp), maxHp: Math.floor(player.maxHp * LB_ALLY_STAT.hp),
        baseAtk: Math.floor(player.atk * LB_ALLY_STAT.atk), atk: Math.floor(player.atk * LB_ALLY_STAT.atk),
        def: Math.floor(player.def * LB_ALLY_STAT.def),
        elements: player.elements, rootRank: player.rootRank, realmIndex: player.realmIndex, realmStage: player.realmStage,
        slots: (skills.length ? skills : [{ ...LB_DEFAULT_ATTACK, flatPower: true }]).map(lbMakeSlot),
        viewLook: LB_ALLY_LOOK,
        avatar: humanoidSvg(LB_ALLY_LOOK, { title: name })
    });
}

function lbBuildAllies(player) {
    const disciples = Math.min(LB_ALLY_MAX, state.ownSect?.disciples || 0);
    const locals = Math.min(LB_ALLY_MAX - disciples, renownFreeGuards());
    const hired = guardsAllowed() ? Math.min(LB_ALLY_MAX - disciples - locals, state.hired || 0) : 0;
    state.hired = 0;
    coopPullRoom();
    return [
        ...coopHelperCombatants(),
        ...Array.from({ length: disciples }, (_, i) => lbMakeAlly(player, `Đệ tử ${i + 1}`)),
        ...Array.from({ length: locals }, (_, i) => lbMakeAlly(player, `Hộ pháp khu vực ${i + 1}`)),
        ...Array.from({ length: hired }, (_, i) => lbMakeAlly(player, `Hộ pháp ${i + 1}`))
    ];
}

/* Đấu như PvP: chỉ số quyết định, bỏ hệ số phẩm cấp của pháp bảo ở cả hai bên */
function lbDuelDef(def) {
    return { ...def, flatPower: true };
}

function lbBuildEnemyCombatant(enemy) {
    const defs = enemy.boardDefs || buildEnemyBoard(enemy);
    const c = Object.assign(lbBaseCombatant(), {
        side: 'enemy',
        name: enemy.name || 'Địch',
        path: enemy.path || null,
        hp: Math.max(1, enemy.hp || enemy.maxHp || 100),
        maxHp: Math.max(1, enemy.maxHp || enemy.hp || 100),
        baseAtk: enemy.str || 10, atk: enemy.str || 10, def: enemy.def || 0,
        elements: enemy.elements || [], rootRank: enemy.rootRank || 0,
        realmIndex: enemy.realmIndex || 0, realmStage: enemy.realmStage || 0, tier: enemy.tier || null, shownRealm: enemy.shownRealm, duel: enemy.duel,
        slots: defs.map(lbMakeSlot), ref: enemy, avatar: enemyAvatarSvg(enemy)
    });
    Object.assign(c, foeDefenseSplit(c.def, enemy.kind || 'human', c.path), { dmgType: pathRole(c.path).dmg });
    if (enemy.duel) {
        c.rootRank = state.root?.rank || 0;
        if (!enemy.kitStats) lbApplyCombatKit(c);
        else lbApplyPathPassive(c);
    }
    if (enemy.kitStats) Object.assign(c, enemy.kitStats);
    return c;
}

/* ---------- damage application (respects parry + shield) ---------- */
function lbApplyDamage(target, amount) {
    let dmg = Math.max(0, Math.floor(amount));
    if (target.remote) {
        pvpRelay('bhit', { d: dmg });
        return dmg;
    }
    const now = performance.now();
    if (target.parryFrac > 0 && now < target.parryUntil) {
        dmg = Math.floor(dmg * (1 - target.parryFrac));
        target.parryFrac = 0; // consumed
    }
    if (target.shield > 0) {
        const absorbed = Math.min(target.shield, dmg);
        target.shield -= absorbed;
        dmg -= absorbed;
    }
    target.hp = Math.max(0, target.hp - dmg);
    return dmg;
}

/* ---------- chọn mục tiêu ---------- */
const LB_AOE_MULT = 0.6;
const LB_PATH_SKILL_BONUS = 1.2;

function lbAlive(team) { return team.filter(c => c.hp > 0); }

/* Áp chế cảnh giới lên hiệu ứng: cùng hệ số với sát thương; khống chế và phụ trợ không vượt quá 100% */
function lbSuppress(source, target) {
    return calcRealmBonusFull(source.realmIndex, source.realmStage, target.realmIndex, target.realmStage) * calcTierBonus(source.realmIndex, target.realmIndex);
}

function lbPickTarget(source, foes) {
    if (source.side === 'player') return foes.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a));
    return foes[Math.floor(Math.random() * foes.length)];
}

/* ---------- a linh bảo fires ALL of its effects ---------- */
function lbFire(battle, source, slot) {
    const item = slot.def;
    const effects = lbEffectList(item);
    const now = performance.now();
    const dmgScale = source.side !== 'enemy' || source.duel ? 1 : source.realmIndex < LB_EARLY_REALMS ? LB_EARLY_DMG_SCALE : LB_ENEMY_DMG_SCALE;
    const ownTeam = source.side === 'player' ? battle.allies : battle.foes;
    const foes = lbAlive(source.side === 'player' ? battle.foes : battle.allies);
    if (!foes.length) return;

    const aoe = lbIsAoe(item);
    const targets = aoe ? foes : [lbPickTarget(source, foes)];
    const skillPath = lbPathOf(item);
    const pathSkill = skillPath && skillPath === source.path ? LB_PATH_SKILL_BONUS : 1;
    const reach = (aoe ? LB_AOE_MULT * (source.aoeBonus || 1) : (source.singleBonus || 1)) * pathSkill;

    let dealt = 0;
    targets.forEach(target => {
        if (Math.random() < edgeDodge(target, source)) { lbFloat(target, 'Né', 'buff'); return; }
        const elemMod = calcLinhBaoElementMod(source, target, item.element);
        const counter = pathDamageMult(source.path, target.path);
        const edge = edgeDamage(source, target);
        const suppress = lbSuppress(source, target) * edge;
        const control = Math.min(1, suppress);
        const crit = Math.random() < edgeCrit(source, target);
        let hit = 0;
        for (const ef of effects) {
            if (ef.action !== 'damage') continue;
            const basePower = source.atk * lbEffMag(ef.magnitude, item) * dmgScale * elemMod * counter * reach * edge * (crit ? edgeCritMult(source, target) : 1);
            const d = computeDamage(
                basePower, source.elements, source.rootRank, source.realmIndex, source.realmStage,
                target.def, target.elements, target.rootRank, target.realmIndex, target.realmStage
            );
            hit += lbApplyDamage(target, d.final);
        }
        if (hit > 0) lbFloat(target, `${crit ? '💥' : ''}-${fmtVal(hit)}`, crit || counter > 1 ? 'crit' : 'dmg');
        dealt += hit;

        for (const ef of effects) {
            switch (ef.action) {
                case 'burn': {
                    const dps = Math.max(1, source.atk * lbEffMag(ef.magnitude, item) * dmgScale * elemMod * counter * reach * suppress);
                    target.burns.push({ dps, remaining: LB_BURN_SECS });
                    if (target.remote) pvpRelay('bhit', { burn: dps });
                    lbFloat(target, '🔥', 'burn');
                    break;
                }
                case 'freeze': {
                    target.freezeUntil = Math.max(target.freezeUntil, now + lbDurMag(ef.magnitude, item) * control * 1000);
                    if (target.remote) pvpRelay('bhit', { freeze: lbDurMag(ef.magnitude, item) * control });
                    lbFloat(target, '❄️', 'freeze');
                    break;
                }
                case 'stun': {
                    if (Math.random() < LB_STUN_CHANCE * control && now >= target.stunImmuneUntil) {
                        const dur = lbDurMag(ef.magnitude, item) * control;
                        target.stunUntil = now + dur * 1000;
                        if (target.remote) pvpRelay('bhit', { stun: dur });
                        target.stunImmuneUntil = target.stunUntil + LB_STUN_IMMUNE * 1000;
                        lbFloat(target, '💫', 'stun');
                    }
                    break;
                }
            }
        }
    });

    const gemMods = lbGemMods(item);
    const selfMod = calcLinhBaoElementMod(source, targets[0], item.element);
    const support = Math.min(1, ...foes.map(foe => lbSuppress(source, foe)));

    let lsFrac = edgeLeech(source, targets[0], gemMods.leech + (source.lifesteal || 0));
    for (const ef of effects) if (ef.action === 'lifesteal') lsFrac += ef.magnitude * selfMod;
    if (lsFrac > 0 && dealt > 0) {
        const heal = Math.floor(dealt * lsFrac);
        if (heal > 0) { source.hp = Math.min(source.maxHp, source.hp + heal); lbFloat(source, `+${fmtVal(heal)}`, 'heal'); }
    }

    if (gemMods.guard > 0) {
        source.parryFrac = Math.max(source.parryFrac, gemMods.guard * support);
        source.parryUntil = now + LB_PARRY_SECS * 1000;
    }

    const supportTargets = aoe ? lbAlive(ownTeam) : [source];
    for (const ef of effects) {
        switch (ef.action) {
            case 'heal':
                supportTargets.forEach(unit => {
                    const amt = Math.floor(unit.maxHp * lbEffMag(ef.magnitude, item) * selfMod * support * (aoe ? LB_AOE_MULT : 1));
                    unit.hp = Math.min(unit.maxHp, unit.hp + amt);
                    lbFloat(unit, `+${fmtVal(amt)}`, 'heal');
                });
                break;
            case 'shield':
                supportTargets.forEach(unit => {
                    const amt = Math.floor(unit.maxHp * lbEffMag(ef.magnitude, item) * selfMod * support * (aoe ? LB_AOE_MULT : 1));
                    unit.shield += amt;
                    lbFloat(unit, `🛡️${fmtVal(amt)}`, 'shield');
                });
                break;
            case 'parry':
                source.parryFrac = Math.max(source.parryFrac, ef.magnitude * support);
                source.parryUntil = now + LB_PARRY_SECS * 1000;
                lbFloat(source, '🛡', 'parry');
                break;
            case 'buffAtk': {
                const before = source.atk;
                source.atk = Math.floor(source.atk * (1 + lbEffMag(ef.magnitude, item) * selfMod * support));
                lbFloat(source, `⬆️${fmtVal(source.atk - before)}`, 'buff');
                break;
            }
        }
    }

    log(`${lbItemIcon(item)} ${source.name} · ${item.name}${dealt > 0 ? ` gây ${fmtVal(dealt)} sát thương${aoe ? ` lên ${targets.length} mục tiêu` : ''}` : ''}.`);
}

/* ---------- the battle loop ---------- */
function runBoardBattle() {
    if (!state.currentEnemy) { log('Không có kẻ thù để giao chiến.'); return; }
    if (state.currentEnemy.isPvP) { if (typeof pvpAttackOrLocal === 'function') pvpAttackOrLocal(); return; }
    if (typeof actionBattleFromEnemy === 'function' && actionBattleFromEnemy(state.currentEnemy) !== false) return;
    if (window.__boardBattle && window.__boardBattle.running) return;

    ensureBoardState();

    window._battleActive = true;
    if (window.stopAutoTrainingHard) window.stopAutoTrainingHard();

    const enemy = state.currentEnemy;
    const player = lbBuildPlayerCombatant();
    if (enemy.duel) player.slots = player.slots.map(slot => lbMakeSlot(lbDuelDef(slot.def)));
    const allies = enemy.duel ? [player] : [player, ...lbBuildAllies(player)];
    const foes = [enemy, ...(enemy.escorts || [])].map(lbBuildEnemyCombatant);
    const ownBond = lbApplyTeamBonds(allies)[0];
    lbApplyTeamBonds(foes);
    const battle = { running: true, elapsedMs: 0, player, allies, foes, enemy: foes[0], timer: null };
    window.__boardBattle = battle;

    syncBattleOverlay();
    lbBuildArenaDOM(battle);
    coopBroadcastArena(battle);
    log(`🎴 Khai chiến: ${allies.length} đấu ${foes.length}!`);
    if (ownBond?.sinh) log('🌱 Đồng đội tương sinh: sức mạnh +10%.');
    if (ownBond?.khac) log('⚡ Đồng đội tương khắc: phòng thủ -5%.');
    if (ownBond?.five) log('☯️ Đủ ngũ hành: sức mạnh và HP +15%.');

    battle.timer = setInterval(() => lbStep(battle), LB_TICK_MS);
    lbUpdateArena(battle);
}
if (typeof window !== 'undefined') window.runBoardBattle = runBoardBattle;

function lbBattleResult(battle) {
    if (battle.player.hp <= 0) return 'lose';
    if (battle.pvp) return null;
    if (!lbAlive(battle.foes).length) return 'win';
    return null;
}

function lbStep(battle) {
    if (!battle.running) return;
    const now = performance.now();
    const tickSec = LB_TICK_MS / 1000;
    battle.elapsedMs += LB_TICK_MS;

    for (const self of [...battle.allies, ...battle.foes]) {
        if (self.hp <= 0) continue;
        const stunned = now < self.stunUntil;
        const frozen = now < self.freezeUntil;
        const slow = stunned ? 0 : (frozen ? LB_FREEZE_SLOW : 1);
        if (slow === 0) continue;
        for (const slot of self.slots) {
            slot.elapsed += LB_TICK_MS * slow;
            if (slot.elapsed >= slot.cooldown * 1000) {
                slot.elapsed -= slot.cooldown * 1000;
                if (self.remote) continue;
                lbFire(battle, self, slot);
                lbLunge(self);
                const result = lbBattleResult(battle);
                if (result) return lbEndBattle(battle, result);
            }
        }
    }

    for (const c of [...battle.allies, ...battle.foes]) {
        if (c.hp <= 0 || c.remote) continue;
        if (c.regen) c.hp = Math.min(c.maxHp, c.hp + c.maxHp * c.regen * tickSec);
        if (!c.burns.length) continue;
        for (const b of c.burns) { lbApplyDamage(c, b.dps * tickSec); b.remaining -= tickSec; }
        c.burns = c.burns.filter(b => b.remaining > 0 && c.hp > 0);
    }

    lbUpdateArena(battle);

    const result = lbBattleResult(battle);
    if (result) return lbEndBattle(battle, result);
    if (battle.pvp) return pvpBoardTick(battle);
    if (battle.elapsedMs >= LB_MAX_SECONDS * 1000) {
        return lbEndBattle(battle, 'lose');
    }
}

function lbLunge(unit) {
    const node = unit.dom?.avatar;
    if (!node) return;
    node.classList.remove('lb-lunge');
    void node.offsetWidth;
    node.classList.add('lb-lunge');
}

function lbEndBattle(battle, result) {
    if (!battle.running) return;
    battle.running = false;
    if (battle.timer) { clearInterval(battle.timer); battle.timer = null; }
    window._battleActive = false;
    if (battle.pvp) return pvpBoardLost();

    const enemy = state.currentEnemy;
    coopBattleEnd(result, enemy);
    state.hp = Math.max(0, Math.floor(battle.player.hp));
    if (enemy) enemy.hp = Math.max(0, Math.floor(battle.foes.reduce((sum, c) => sum + Math.max(0, c.hp), 0)));

    lbUpdateArena(battle);

    if (enemy?.worldBoss) {
        finishWorldBossFight(enemy, result);
        window.__boardBattle = null;
        renderAll();
        return;
    }

    if (result === 'win') {
        if (typeof winBattle === 'function' && enemy) winBattle(enemy);
        state.hp = state.totalMaxHp;
        state.currentEnemy = null;
        log('🔥 Khí huyết sôi trào — HP hồi phục toàn phần sau chiến thắng!');
        const elite = enemy && enemy.tier && enemy.tier !== 'Thường';
        if (Math.random() < (elite ? 0.6 : 0.1)) showBoardRewardChoice();
        else if (Math.random() < 0.15) grantGemDrop({ source: 'Chiến thắng' });
    } else {
        if (enemy) {
            window.__lastDeathInfo = {
                enemyName: enemy.name || 'Kẻ thù không rõ',
                killMethod: 'Linh Bảo trận pháp'
            };
        }
        state.currentEnemy = null;
        if (enemy && enemy.scriptedLoss) onScriptedLoss(enemy);
        else loseBattle();
        if (enemy?.huVoEnd) huVoFallBack(enemy.bossId);
        if (enemy?.huVoFoe) loseToHuVoDisciple();
    }

    window.__boardBattle = null;
    if (typeof renderAll === 'function') renderAll();
}

/* ---------- PvP trận pháp ----------
   Mỗi bên tự chạy pháp bảo của mình và gửi đòn sang máy đối thủ; máy nào giữ máu của chính người đó.
   Đối thủ còn dùng bản cũ thì hết PVP_KIT_WAIT_MS sẽ đánh theo lượt như trước */
const PVP_KIT_WAIT_MS = 5000;
const PVP_KIT_RESEND_MS = 1000;
const PVP_STATE_MS = 300;
const PVP_DRAW_GRACE_MS = 5000;
const PVP_KIT_SLOTS = 40;

function pvpRelay(kind, data) {
    if (pvpSession.opponentId && pvpSession.sessionId) wsSend({ type: 'pvp_relay', to: pvpSession.opponentId, sessionId: pvpSession.sessionId, kind, data });
}

function pvpSendKit() {
    const c = lbBuildPlayerCombatant();
    pvpRelay('kit', {
        slots: boardItems().filter(Boolean).map(lb => ({ id: lb.linhBaoId || lb.id, grade: lbGradeOf(lb), level: lbLevelOf(lb) })),
        realmIndex: c.realmIndex, realmStage: c.realmStage, maxHp: c.maxHp, atk: c.atk, def: c.def,
        dodge: c.dodge, path: c.path, rootRank: c.rootRank, elements: c.elements, stats: lbKitStats(c),
        skills: typeof ActionSkills !== 'undefined' && ActionSkills.activeTemplates ? ActionSkills.activeTemplates() : [], look: typeof playerLook === 'function' ? playerLook() : null,
        net: typeof pvpNetKitFlag === 'function' ? pvpNetKitFlag() : 0
    });
}

function pvpExchangeKit() {
    ensureBoardState();
    pvpSession.oppKit = null;
    pvpSession.legacy = false;
    const until = Date.now() + PVP_KIT_WAIT_MS;
    pvpSendKit();
    pvpSession.kitTimer = setInterval(() => {
        if (Date.now() < until) return pvpSendKit();
        clearInterval(pvpSession.kitTimer);
        pvpSession.legacy = true;
        log(pvpSession.myTurn ? '🎲 Ngươi ra tay trước.' : '🎲 Đối thủ ra tay trước.');
        startAutoFight();
    }, PVP_KIT_RESEND_MS);
}

function pvpReceiveKit(kit) {
    if (pvpSession.oppKit || pvpSession.legacy || !state.currentEnemy?.isPvP) return;
    pvpSession.oppKit = kit;
    clearInterval(pvpSession.kitTimer);
    pvpSendKit();
    runPvpBoard(kit);
}

function runPvpBoard(kit) {
    const enemy = state.currentEnemy;
    const defs = (Array.isArray(kit.slots) ? kit.slots : []).slice(0, PVP_KIT_SLOTS).filter(slot => LINH_BAO_MAP[slot?.id])
        .map(slot => ({ ...LINH_BAO_MAP[slot.id], grade: lbClamp(Number(slot.grade) || 0, 0, LB_MAX_GRADE), level: lbClamp(Number(slot.level) || 1, 1, LB_MAX_LEVEL) }));
    Object.assign(enemy, {
        realmIndex: Math.max(0, Math.floor(kit.realmIndex) || 0), realmStage: Math.max(0, Math.floor(kit.realmStage) || 0),
        hp: Math.max(1, Number(kit.maxHp) || enemy.maxHp), maxHp: Math.max(1, Number(kit.maxHp) || enemy.maxHp),
        str: Math.max(1, Number(kit.atk) || enemy.str), def: Math.max(0, Number(kit.def) || 0),
        rootRank: Math.max(0, Math.floor(kit.rootRank) || 0), path: kit.path || null,
        boardDefs: defs.length ? defs : [LB_DEFAULT_ATTACK]
    });
    if (Array.isArray(kit.elements) && kit.elements.length) enemy.elements = kit.elements.slice(0, 5);
    enemy.kitStats = lbCleanKitStats(kit.stats, enemy.def);
    if (typeof actionPvpBattle === 'function') {
        enemy.duel = true;
        if (kit.look && typeof kit.look === 'object') enemy.look = kit.look;
        enemy.pvpSkills = (Array.isArray(kit.skills) ? kit.skills : []).filter(id => typeof ACTION_SKILL_MAP !== 'undefined' && ACTION_SKILL_MAP[id]).slice(0, 5);
        if (typeof pvpNetStart === 'function' && pvpNetStart(enemy, kit)) return;
        if (actionPvpBattle(enemy)) return;
    }
    const player = lbBuildPlayerCombatant();
    player.hp = player.maxHp;
    const foe = Object.assign(lbBuildEnemyCombatant(enemy), { remote: true, dodge: Math.max(0, Number(kit.dodge) || 0) });
    const battle = { running: true, pvp: true, elapsedMs: 0, stateAt: 0, player, allies: [player], foes: [foe], enemy: foe, timer: null };
    window.__boardBattle = battle;
    window._battleActive = true;
    syncBattleOverlay();
    lbBuildArenaDOM(battle);
    log(`🎴 Dàn trận đấu với ${enemy.name}!`);
    battle.timer = setInterval(() => lbStep(battle), LB_TICK_MS);
    lbUpdateArena(battle);
}

function pvpBoardHit(data) {
    const battle = window.__boardBattle;
    if (!battle?.pvp || !data) return;
    const unit = battle.player, now = performance.now();
    const hit = Number(data.d) || 0, burn = Number(data.burn) || 0, freeze = Number(data.freeze) || 0, stun = Number(data.stun) || 0;
    if (hit > 0) lbFloat(unit, `-${fmtVal(lbApplyDamage(unit, hit))}`, 'dmg');
    if (burn > 0) { unit.burns.push({ dps: burn, remaining: LB_BURN_SECS }); lbFloat(unit, '🔥', 'burn'); }
    if (freeze > 0) { unit.freezeUntil = Math.max(unit.freezeUntil, now + freeze * 1000); lbFloat(unit, '❄️', 'freeze'); }
    if (stun > 0 && now >= unit.stunImmuneUntil) {
        unit.stunUntil = now + stun * 1000;
        unit.stunImmuneUntil = unit.stunUntil + LB_STUN_IMMUNE * 1000;
        lbFloat(unit, '💫', 'stun');
    }
}

function pvpBoardState(data) {
    const foe = window.__boardBattle?.pvp && window.__boardBattle.foes[0];
    if (!foe || !data) return;
    foe.hp = Math.max(0, Number(data.hp) || 0);
    foe.shield = Math.max(0, Number(data.shield) || 0);
}

/* Hết giờ: ai còn ít máu hơn thì thua, bằng nhau sau thời gian chờ thì hòa */
function pvpBoardTick(battle) {
    if (battle.elapsedMs - battle.stateAt >= PVP_STATE_MS) {
        battle.stateAt = battle.elapsedMs;
        pvpRelay('bstate', { hp: Math.floor(battle.player.hp), shield: Math.floor(battle.player.shield) });
    }
    const limit = LB_MAX_SECONDS * 1000;
    if (battle.elapsedMs < limit) return;
    const foe = battle.foes[0];
    if (battle.player.hp / battle.player.maxHp < foe.hp / foe.maxHp) return lbEndBattle(battle, 'lose');
    if (battle.elapsedMs >= limit + PVP_DRAW_GRACE_MS) {
        log('🤝 Hết giờ, trận PvP hòa.');
        pvpRelay('end', { result: 'draw' });
        endPvPSession();
    }
}

function pvpBoardLost() {
    log('💀 Ngươi bại trận trong PvP.');
    reportRankedLoss();
    pvpRelay('end', { result: 'win' });
    endPvPSession();
}

function pvpStopBoard() {
    if (typeof ActionArena !== 'undefined' && ActionArena.running && ActionArena.pvp) ActionArena.forfeit();
    if (typeof pvpNetStop === 'function') pvpNetStop();
    clearInterval(pvpSession.kitTimer);
    pvpSession.oppKit = null;
    pvpSession.legacy = false;
    const battle = window.__boardBattle;
    if (!battle?.pvp) return;
    battle.running = false;
    clearInterval(battle.timer);
    window.__boardBattle = null;
}

function forfeitBoardBattle() {
    if (typeof ActionArena !== 'undefined' && ActionArena.running) ActionArena.forfeit();
    const battle = window.__boardBattle;
    if (battle && battle.running) {
        battle.running = false;
        if (battle.timer) { clearInterval(battle.timer); battle.timer = null; }
        window.__boardBattle = null;
        coopFinish(false);
    }
    window._battleActive = false;
}
if (typeof window !== 'undefined') window.forfeitBoardBattle = forfeitBoardBattle;

/* ============================================================
   RENDERING
   ============================================================ */
function lbArenaEl() { return document.getElementById('boardArena'); }

function lbSlotTileHTML(slot, idx, side) {
    const def = slot.def;
    const col = LB_ELEMENT_COLORS[def.element] || '#888';
    return `
        <div class="lb-tile" data-side="${side}" data-idx="${idx}" style="border-color:${col}">
            <div class="lb-tile-top">
                <span class="lb-tile-icon">${lbPic(def, 26)}</span>
                <span class="lb-tile-tier">${lbGradeLabel(def)}</span>
            </div>
            <div class="lb-tile-name" style="color:${col}">${def.name}</div>
            <div class="lb-tile-cd"><div class="lb-tile-fill" style="background:${col}"></div></div>
        </div>`;
}

const LB_FULL_TEAM_SIZE = 3;

function lbUnitHTML(c, side, idx, team) {
    const full = idx === 0 || team.length <= LB_FULL_TEAM_SIZE;
    const tiles = full ? c.slots.map((s, i) => lbSlotTileHTML(s, i, side)).join('') : '';
    const path = c.path ? `<span class="small" title="${DAO_PATHS[c.path].name}">${DAO_PATHS[c.path].icon}</span>` : '';
    return `<div class="lb-unit ${full ? '' : 'lb-unit-mini'}" data-unit="${side}${idx}">
        <div class="lb-side-head">
            <span class="lb-side-name">${c.name} ${path}</span>
            <span class="lb-side-hp-txt" data-role="hp"></span>
        </div>
        <div class="small">${unitRankText(c)}</div>
        <div class="lb-hpbar"><div class="lb-hpfill lb-hpfill-${side}" data-role="hpfill"></div>
            <div class="lb-shieldfill" data-role="shield"></div></div>
        <div class="lb-duel">
            <div class="lb-avatar" data-role="avatar">${c.avatar || ''}</div>
            <div class="lb-board" data-role="board">${tiles}</div>
        </div>
        <div class="lb-float" data-role="float"></div>
    </div>`;
}

function lbTeamHTML(team, side) {
    return `<div class="lb-side lb-side-${side}">${team.map((c, i) => lbUnitHTML(c, side, i, team)).join('')}</div>`;
}

function lbBuildArenaDOM(battle) {
    const el = lbArenaEl();
    if (!el) return;
    el.classList.add('lb-active');
    el.innerHTML = `
        ${lbTeamHTML(battle.foes, 'enemy')}
        <div class="lb-vs">⚔️ ${battle.allies.length} đấu ${battle.foes.length}</div>
        ${lbTeamHTML(battle.allies, 'player')}`;

    [[battle.foes, 'enemy'], [battle.allies, 'player']].forEach(([team, side]) => {
        team.forEach((c, i) => {
            const root = el.querySelector(`[data-unit="${side}${i}"]`);
            const role = name => root.querySelector(`[data-role="${name}"]`);
            const board = role('board');
            c.slots.forEach((slot, s) => {
                const tile = board.children[s] || null;
                slot.tileNode = tile;
                slot.fillNode = tile ? tile.querySelector('.lb-tile-fill') : null;
            });
            c.dom = { root, hpTxt: role('hp'), hpFill: role('hpfill'), shield: role('shield'), float: role('float'), avatar: role('avatar') };
        });
    });
}

function lbUpdateArena(battle) {
    if (!battle) return;
    coopBattleTick(battle);
    const now = performance.now();
    [...battle.allies, ...battle.foes].forEach(c => {
        const d = c.dom;
        if (!d) return;
        const pct = Math.max(0, Math.min(100, (c.hp / c.maxHp) * 100));
        const shieldPct = Math.max(0, Math.min(100, (c.shield / c.maxHp) * 100));
        d.root.classList.toggle('lb-dead', c.hp <= 0);
        if (d.hpFill) d.hpFill.style.transform = `scaleX(${pct / 100})`;
        if (d.shield) d.shield.style.transform = `scaleX(${shieldPct / 100})`;
        if (d.hpTxt) writeText(d.hpTxt,
            `${fmtVal(Math.ceil(Math.max(0, c.hp)))}/${fmtVal(c.maxHp)}${c.shield > 0 ? ` 🛡️${fmtVal(Math.ceil(c.shield))}` : ''}`);
        const stunned = now < c.stunUntil;
        const frozen = now < c.freezeUntil;
        c.slots.forEach(slot => {
            if (slot.fillNode) {
                const p = Math.max(0, Math.min(100, (slot.elapsed / (slot.cooldown * 1000)) * 100));
                slot.fillNode.style.transform = `scaleX(${p / 100})`;
            }
            if (slot.tileNode) {
                slot.tileNode.classList.toggle('lb-frozen', frozen && !stunned);
                slot.tileNode.classList.toggle('lb-stunned', stunned);
            }
        });
    });
}

let _lbFloatSeq = 0;
function lbFloat(unit, text, kind) {
    const host = unit.dom?.float;
    if (!host) return;
    const span = document.createElement('span');
    span.className = `lb-float-item lb-float-${kind}`;
    span.innerHTML = text;
    span.style.left = (10 + Math.random() * 70) + '%';
    host.appendChild(span);
    span.dataset.id = ++_lbFloatSeq;
    setTimeout(() => { try { span.remove(); } catch { } }, 900);
}

/* Static board panel shown out of combat (board editor view). */
/* PvP chạy theo lượt qua relay, không có sàn đấu thời gian thực nên vẽ khung riêng */
function lbPvpRowHTML(name, rank, hp, maxHp, avatar, color) {
    const pct = lbClamp(hp / Math.max(1, maxHp) * 100, 0, 100);
    return `<div style="display:flex;gap:12px;align-items:center;margin:10px 0">
        <div style="width:72px;flex:none">${avatar}</div>
        <div style="flex:1;min-width:0">
            <div style="display:flex;justify-content:space-between;gap:8px"><b style="color:${color}">${name}</b><span class="small">${fmtVal(hp)}/${fmtVal(maxHp)}</span></div>
            <div class="small">${rank}</div>
            <div style="height:12px;background:#0006;border-radius:6px;overflow:hidden;margin-top:4px"><div style="height:100%;width:${pct}%;background:${color}"></div></div>
        </div>
    </div>`;
}

function lbPvpDuelHTML(enemy) {
    const me = `${REALMS[state.realmIndex || 0]} ${STAGES[state.realmStage || 0]}`;
    return `<div class="lb-editor-head">⚔️ Đấu PvP <span class="small">${!pvpSession.legacy ? 'Đang dàn trận' : pvpSession.myTurn ? 'Lượt của ngươi' : 'Lượt đối thủ'}</span></div>
        ${lbPvpRowHTML(enemy.name, unitRankText(enemy), enemy.hp, enemy.maxHp, enemyAvatarSvg(enemy), '#ff7a7a')}
        ${lbPvpRowHTML(state.name || 'Ngươi', me, state.hp, state.totalMaxHp, playerAvatarSvg(), '#6fd17a')}`;
}

function renderBoardArena() {
    const el = lbArenaEl();
    if (!el) return;
    if ((window.__boardBattle && window.__boardBattle.running) || coop.helping?.arena) return;

    el.classList.remove('lb-active');
    if (state.currentEnemy?.isPvP && pvpSession.active) {
        el.innerHTML = lbPvpDuelHTML(state.currentEnemy);
        return;
    }
    if (typeof actionSkillBarHTML === 'function') {
        if (typeof actionUiRefresh === 'function') actionUiRefresh();
        const enemyHint = state.currentEnemy && !state.currentEnemy.isPvP ? `<div class="small" style="margin-bottom:6px">Kẻ địch chờ giao chiến: <b>${state.currentEnemy.name}</b>.</div>` : '';
        el.innerHTML = `<div class="lb-editor-head">🎴 Trận Pháp Bảo · thanh kỹ năng <span class="small">(ô 1-5 theo loại chiêu, ô ◇ tâm pháp theo tier, R là Tuyệt kỹ tự sáng từ các chiêu đang bày)</span></div>
            ${enemyHint}${actionSkillBarHTML(true)}
            <button class="mini-btn" onclick="openActionSkills()">📜 Mở bảng Kỹ năng để sắp trận</button>`;
        return;
    }
    ensureBoardState();
    const slots = boardItems();

    const tiles = slots.map((it, i) => {
        if (!it) {
            return `<div class="lb-tile lb-tile-empty" onclick="log('Bấm một linh bảo trong túi đồ để đặt vào trận.')">
                        <div class="lb-tile-name">Ô ${i + 1}</div>
                        <div class="lb-tile-sub small">trống</div>
                    </div>`;
        }
        const col = LB_ELEMENT_COLORS[it.element] || '#888';
        const tooltipText = (typeof getLinhBaoTooltipText === 'function') ? getLinhBaoTooltipText(it) : '';
        const gemEffectInfo = (typeof getLinhBaoGemEffectInfo === 'function') ? getLinhBaoGemEffectInfo(it) : '';
        const tooltipHtml = (tooltipText || gemEffectInfo) ? `<div class="lb-tile-tooltip">${tooltipText ? `📊 GIÁ TRỊ THỰC:\n${tooltipText.replace(/\n/g, '<br>')}${gemEffectInfo ? '<br><br>' : ''}` : ''}${gemEffectInfo ? `💎 HIỆU ỨNG NGỌC:\n${gemEffectInfo.replace(/\n/g, '<br>')}` : ''}</div>` : '';
        return `<div class="lb-tile" style="border-color:${col}" onclick="removeFromBoard(${i})" title="Gỡ khỏi trận">
                    <div class="lb-tile-top"><span class="lb-tile-icon">${lbPic(it, 26)}</span><span class="lb-tile-tier">${lbGradeLabel(it)}</span></div>
                    <div class="lb-tile-name" style="color:${col}">${it.name}</div>
                    <div class="lb-tile-sub small">${lbEffectSummary(it)} · CD ${lbEffCooldown(it).toFixed(1)}s</div>
                    ${tooltipHtml}
                </div>`;
    }).join('');

    const enemyLine = state.currentEnemy && !state.currentEnemy.isPvP
        ? `<div class="small" style="margin-bottom:6px">Kẻ địch chờ giao chiến: <b>${state.currentEnemy.name}</b> — bấm “Tấn công” để khai chiến.</div>`
        : `<div class="small" style="margin-bottom:6px">Sắp xếp pháp bảo trước khi đi săn hoặc khiêu chiến.</div>`;

    el.innerHTML = `
        <div class="lb-editor-head">🎴 Trận Pháp Bảo <span class="small">(bấm ô để gỡ · bấm linh bảo trong túi để đặt)</span></div>
        ${enemyLine}
        <div class="lb-board lb-board-editor">${tiles}</div>`;
}
if (typeof window !== 'undefined') window.renderBoardArena = renderBoardArena;
