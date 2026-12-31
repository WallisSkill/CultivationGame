/* Kỹ năng chiến đấu hành động: mỗi linh bảo trên trận là một kỹ năng; ô 1-5 chủ động (tốn linh lực), các ô sau tự phát theo nhịp */
const ACTION_ACTIVE_SLOTS = 5;
const ACTION_PASSIVE_SLOTS = 4;
const ACTION_SKILL_SCALE = 1.1;
const ACTION_LEGACY_KEYS = ['learned', 'active', 'passive', 'passiveLv', 'seenA', 'seenP'];
const ACTION_LB_REF_MASTERY = 1.5;
const ACTION_LB_REF_DPS = 0.6;
const ACTION_LB_REF_DPS_AOE = 0.35;
const ACTION_LB_DPS_CLAMP = [0.6, 1.6];
const ACTION_LB_QUALITY_CLAMP = [0.4, 1.8];
const ACTION_LB_SUPPORT_CLAMP = [0.6, 1.5];
const ACTION_LB_SUPPORT_REF = { heal: 0.1, regen: 0.1, shield: 0.15, thorns: 0.5, atkUp: 0.06, haste: 0.06 };
const ACTION_LB_SUPPORT_SOURCE = { heal: ['heal'], regen: ['heal'], shield: ['shield'], thorns: ['parry'], atkUp: ['buffAtk'], haste: ['buffAtk'] };
const ACTION_SUPPORT_CAPS = { heal: 0.2, regen: 0.04, shield: 0.3, atkUp: 0.5, haste: 0.6, thorns: 0.8 };
const ACTION_LB_TAG_WEIGHT = 3;
const ACTION_LB_BURN_WEIGHT = 2;
const ACTION_LB_BURN_SHARE = 0.6;
const ACTION_LB_BURN_CAP = 0.5;
const ACTION_LB_FREEZE_SLOW = 0.35;
const ACTION_LB_FREEZE_MAX = 3;
const ACTION_LB_STUN_SHARE = 0.6;
const ACTION_LB_STUN_MAX = 1;
const ACTION_LB_STUN_CHANCE = 0.5;
const ACTION_LB_LEECH_CAP = 0.6;
const ACTION_LB_QI_GRADE = 0.08;
const ACTION_LB_MIN_INTERVAL = 0.8;
const ACTION_LB_MIN_CD = 0.8;
const ACTION_REMOTE_PARAM_MAX = 4;
const ACTION_REMOTE_POWER_MAX = 12;
const ACTION_REMOTE_EXTRA_PARAMS = {
    burn: 0.5, burnDur: 5, slow: [0.9, 3], stun: 1, stunChance: 1, lifesteal: 0.6, root: 2, shield: 0.3, heal: 0.2, thorns: 0.8, atkUp: 0.5, haste: 0.6, regen: 0.04, knock: 120, pierce: 99,
    dashFirst: 520, pullR: 320, pull: 300, novaR: 340, blastAt: 280, extraBolts: 8, chainJumps: 5, chainRange: 320, riderPower: 40, selfShield: 0.3, selfHeal: 0.2, selfAtk: 0.5
};
const ACTION_REMOTE_POSE = /^[a-z_]{1,20}$/;
const ACTION_LB_TYPE_MIN_CD = { dash: 2, beam: 1.2 };
const ACTION_LB_GUARD_SHIELD = 0.05;
const ACTION_LB_GUARD_DUR = 2.5;
const ACTION_LB_CACHE_MAX = 200;
const ACTION_PERSIST_TYPES = ['orbit', 'summon', 'vortex', 'trap', 'shield', 'heal', 'buff'];
const ACTION_RELIC_POWER = 1.5;
const ACTION_RELIC_CD_MULT = 1.5;
const ACTION_RELIC_MIN_CD = 6;
const ACTION_RELIC_MIN_TIER = 2;
const ACTION_RELIC_TIER_WEIGHT = 0.4;
const ACTION_RELIC_SUPPORT_MULT = 2;
const ACTION_RELIC_CHARGES = [3, 5];
const ACTION_RELIC_CHARGE_REALM = 18;
const ACTION_RELIC_CHARGE_STEP = 5;
const ACTION_RELIC_ICON = '💠';
const ACTION_RELIC_KEYWORDS = [
    [/giết|kết liễu|tru tiên/, ['damage', 'stun']], [/phản/, ['shield', 'parry']], [/bất tử|bảo hộ|tránh/, ['shield', 'heal']],
    [/thu phục|hấp|hút/, ['lifesteal']], [/phần thưởng|yêu/, ['damage', 'freeze']], [/gọi|triệu|tam thanh/, ['damage', 'burn']]
];
const ACTION_FOE_CD_MULT = 1.5;
const ACTION_ORBIT_PIERCE = 1e9;
const ACTION_FOE_MIN_DELAY = 0.6;
const ACTION_BOSS_CONTROL = 0.5;
const ACTION_PATH_BONUS = 1.2;
const ACTION_PATH_CD = { phap: 0.9, cam: 0.8, ho: 0.85 };
const ACTION_QI_TIER_STEP = 0.15;
const ACTION_QI_PER_POWER = 4;
const ACTION_QI_CAP = 60;
/* Giá linh lực ghi trên chiêu tính cho bình 100 của Luyện Khí. Bình lớn dần theo cảnh giới thì giá lớn theo:
   mỗi điểm giá ít nhất bằng ngần này phần của bình, nên chiêu thường tốn chừng 4-8% bình ở mọi cảnh giới cao.
   Bình tính theo tu vi (qiBase), đan nới bình thì được lợi thật */
const ACTION_QI_SHARE = 0.002;
function actionQiNeed(p, qi) {
    const pool = p && (p.qiBase || p.qiMax) || 0;
    /* Từ Cực Thiên chiêu rẻ đi một nửa, từ Sáng Thế thì không tốn (TU_DO, thienphu.js) */
    const k = p?.isPlayer && typeof tuDo === 'function' ? (tuDo('c_linh') ? 0 : tuDo('c_re') ? 0.5 : 1) : 1;
    return qi > 0 ? Math.round(qi * k * Math.max(1, pool * ACTION_QI_SHARE)) : 0;
}
const ACTION_DOT_TICK = 0.5;
const ACTION_ARC_LIFE = 0.2;
const ACTION_SKILL_EDGE = 24;
const ACTION_HOLD_CHARGE_TYPES = ['blast', 'dash', 'beam', 'bolt'];
const ACTION_HOLD_CHANNEL_TYPES = ['beam', 'rain', 'nova', 'vortex', 'heal'];
const ACTION_HOLD_MIN_GRADE = 2;
const ACTION_HOLD_HEAVY_BOLT = 2;
const ACTION_CHARGE_FULL_S = 1.2;
const ACTION_CHARGE_POWER = [0.6, 2.2];
const ACTION_CHARGE_REACH = 0.5;
const ACTION_CHARGE_REACH_KEYS = ['range', 'radius', 'width', 'distance', 'strikeR'];
const ACTION_CHANNEL_TICK = 0.2;
const ACTION_CHANNEL_DPS = 1.4;
const ACTION_CHANNEL_QI_RATE = 0.5;
const ACTION_CHANNEL_QI_MIN = 4;
const ACTION_CHANNEL_START_QI = 0.25;
const ACTION_CHANNEL_SLOW = 0.4;
const ACTION_CHANNEL_PULL = 0.6;
const ACTION_AOE_TYPES = ['fan', 'blast', 'rain', 'wave', 'nova', 'vortex', 'chain', 'trap', 'orbit', 'swarm'];
const ACTION_SELF_TYPES = ['shield', 'heal', 'buff', 'orbit', 'summon', 'nova'];
const ACTION_FX_FALLBACK = { 'Kim': 'sword_qi', 'Mộc': 'wood_vine', 'Thủy': 'ice_shard', 'Hỏa': 'fireball', 'Thổ': 'earth_spike', '': 'qi_bolt' };
const ACTION_ELEMENT_TINT = { 'Kim': '#e8d9a8', 'Mộc': '#9fd39a', 'Thủy': '#9cc8e8', 'Hỏa': '#e89a7a', 'Thổ': '#c9b089' };
const ACTION_TYPE_QI = { bolt: 8, fan: 12, beam: 18, blast: 16, dash: 10, orbit: 22, summon: 26, chain: 16, shield: 18, heal: 20, buff: 20, trap: 14, vortex: 22, nova: 18, rain: 24, wave: 16, swarm: 24 };
const ACTION_TYPE_NAMES = {
    bolt: 'Phi đạn', fan: 'Tán xạ', beam: 'Quang trụ xuyên thấu', blast: 'Oanh kích điểm rơi', dash: 'Thân pháp đột kích',
    orbit: 'Hộ thể xoay quanh', summon: 'Triệu hồi', chain: 'Liên tỏa', shield: 'Hộ thuẫn', heal: 'Hồi phục', buff: 'Cường hóa',
    trap: 'Cạm bẫy', vortex: 'Hấp xoáy', nova: 'Bộc phát quanh thân', rain: 'Mưa pháp thuật', wave: 'Sóng lan', swarm: 'Bầy truy kích'
};
const ACTION_KIND_TYPES = {
    beast: ['dash', 'nova', 'fan', 'bolt'], dragon: ['bolt', 'wave', 'beam', 'vortex'], demon: ['chain', 'wave', 'blast', 'swarm'],
    golem: ['nova', 'blast', 'shield', 'rain'], spirit: ['bolt', 'chain', 'vortex', 'swarm', 'rain'], chaos: ['vortex', 'beam', 'rain', 'swarm'],
    human: ['bolt', 'fan', 'blast', 'chain', 'rain', 'wave', 'heal', 'shield', 'dash']
};
/* Quái tinh anh, Boss chuộng chiêu khắc hệ chính của người chơi; quái thường đôi khi */
const ACTION_FOE_COUNTER_ELITE = 2.5;
const ACTION_FOE_COUNTER_BASE = 0.8;
const ACTION_FOE_SKILL_COUNT = { 'Thường': 1, 'Tinh anh': 2, 'Thống lĩnh': 2, 'Boss': 3 };

const ACTION_SKILLS = [
    { id: 'kiem_khi_tram', name: 'Kiếm Khí Trảm', type: 'bolt', element: 'Kim', tier: 0, realm: 0, cooldown: 1.6, power: 1.25, params: { speed: 640, radius: 16, range: 540, pierce: 1 }, fx: 'sword_qi', icon: '🗡️', path: 'kiem', tags: ['damage'], desc: 'Một nét kiếm khí như vệt mực trăng khuyết, xuyên qua kẻ đầu tiên.' },
    { id: 'xich_diem_chau', name: 'Xích Diễm Châu', type: 'bolt', element: 'Hỏa', tier: 0, realm: 0, cooldown: 2.0, power: 1.0, params: { speed: 520, radius: 18, range: 520, burn: 0.3, burnDur: 3 }, fx: 'fireball', icon: '🏮', path: 'cam', tags: ['damage', 'burn'], desc: 'Hỏa châu đỏ thẫm, trúng địch thì cháy âm ỉ.' },
    { id: 'han_bang_tien', name: 'Hàn Băng Tiễn', type: 'fan', element: 'Thủy', tier: 0, realm: 1, cooldown: 2.4, power: 0.55, params: { count: 3, spread: 0.5, speed: 600, radius: 12, range: 480, slow: [0.3, 1.5] }, fx: 'ice_shard', icon: '❄️', path: 'phap', tags: ['damage', 'freeze'], desc: 'Ba mũi băng tỏa hình quạt, làm chậm kẻ trúng.' },
    { id: 'luu_van_bo', name: 'Lưu Vân Bộ', type: 'dash', element: 'Mộc', tier: 0, realm: 1, cooldown: 3.0, power: 1.3, params: { distance: 230, time: 0.18, width: 34 }, fx: 'wind_blade', icon: '🌫️', path: 'yeu', tags: ['damage'], desc: 'Thân hóa mây trôi lướt tới, chém mọi kẻ trên đường.' },
    { id: 'dia_thu', name: 'Địa Thứ Đột Khởi', type: 'blast', element: 'Thổ', tier: 0, realm: 2, cooldown: 3.0, power: 1.8, params: { range: 420, radius: 70, delay: 0.35, stun: 0.4 }, fx: 'earth_spike', icon: '⛰️', path: 'the', tags: ['damage', 'stun'], desc: 'Gai đá trồi lên tại điểm chỉ, làm choáng thoáng chốc.' },
    { id: 'thanh_dang', name: 'Thanh Đằng Phược Địa', type: 'trap', element: 'Mộc', tier: 0, realm: 3, cooldown: 4.5, power: 1.5, params: { range: 380, count: 2, spreadR: 50, arm: 0.4, life: 10, trigger: 46, radius: 90, root: 1.2 }, fx: 'wood_vine', icon: '🌿', path: 'tran', tags: ['damage', 'freeze'], desc: 'Gieo hai hạt dây leo; kẻ dẫm phải bị trói chặt.' },
    { id: 'tieu_dao_du', name: 'Tiêu Dao Du', type: 'dash', element: 'Mộc', tier: 0, realm: 4, source: 'reward', foe: false, cooldown: 2.2, power: 0.9, params: { distance: 260, time: 0.16, width: 30, haste: 0.2, hasteDur: 3 }, fx: 'spirit_butterfly', icon: '🍃', path: 'ho', tags: ['damage', 'buffAtk'], desc: 'Lướt như lá bay, sau đó ra chiêu nhanh hơn trong chốc lát.' },
    { id: 'hau_tho_ho_than', name: 'Hậu Thổ Hộ Thân', type: 'shield', element: 'Thổ', tier: 0, realm: 4, cooldown: 9, power: 0, params: { shield: 0.18, duration: 5 }, fx: 'lotus_shield', icon: '🛡️', path: 'phat', tags: ['shield', 'parry'], desc: 'Đất dày ngưng thành giáp, hút một phần khí huyết bị tổn.' },
    { id: 'moc_linh_hoi_xuan', name: 'Mộc Linh Hồi Xuân', type: 'heal', element: 'Mộc', tier: 0, realm: 5, cooldown: 10, power: 0, params: { heal: 0.12, regen: 0.02, duration: 4 }, fx: 'heal_light', icon: '🌸', path: 'dan', tags: ['heal'], desc: 'Sinh khí cỏ cây thấm vào kinh mạch, hồi máu rồi dưỡng tiếp.' },
    { id: 'loi_quang', name: 'Lôi Quang Liên Tỏa', type: 'chain', element: 'Kim', tier: 0, realm: 6, cooldown: 3.4, power: 1.2, params: { range: 460, jumps: 3, jumpRange: 200, decay: 0.8, stunChance: 0.25, stun: 0.5 }, fx: 'lightning', icon: '⚡', path: 'phap', tags: ['damage', 'stun'], desc: 'Tia sét nhảy từ kẻ này sang kẻ khác, yếu dần mỗi lần.' },
    { id: 'thuong_lang', name: 'Thương Lãng Quyển', type: 'wave', element: 'Thủy', tier: 0, realm: 7, cooldown: 4, power: 1.4, params: { segments: 4, step: 80, gap: 0.08, radius: 60, knock: 40 }, fx: 'water_wave', icon: '🌊', path: 'long', tags: ['damage', 'freeze'], desc: 'Sóng nước cuộn về phía trước, đẩy lùi kẻ địch.' },
    { id: 'kim_cuong_chan', name: 'Kim Cương Chấn Địa', type: 'nova', element: 'Thổ', tier: 0, realm: 8, cooldown: 5, power: 2.0, params: { radius: 150, rings: 1, knock: 60, shake: 5 }, fx: 'golden_palm', icon: '💥', path: 'the', tags: ['damage', 'stun'], desc: 'Giậm chân chấn động quanh thân, hất văng kẻ áp sát.' },

    { id: 'kiem_luan', name: 'Hộ Thể Kiếm Luân', type: 'orbit', element: 'Kim', tier: 1, realm: 9, cooldown: 10, power: 0.45, params: { blades: 4, orbitR: 80, spin: 4, duration: 6, bladeR: 16, hitCd: 0.45 }, fx: 'flying_swords', icon: '⚔️', path: 'kiem', tags: ['damage', 'parry'], desc: 'Bốn thanh phi kiếm xoay quanh thân, chém kẻ dám lại gần.' },
    { id: 'phuong_duc', name: 'Phượng Dực Phần Không', type: 'fan', element: 'Hỏa', tier: 1, realm: 10, cooldown: 3.4, power: 0.55, params: { count: 5, spread: 0.9, speed: 560, radius: 16, range: 520, burn: 0.2, burnDur: 3 }, fx: 'phoenix_wing', icon: '🪶', path: 'cam', tags: ['damage', 'burn'], desc: 'Năm chiếc lông phượng rực lửa bay tỏa.' },
    { id: 'huyen_minh_lao', name: 'Huyền Minh Thủy Lao', type: 'vortex', element: 'Thủy', tier: 1, realm: 11, cooldown: 7, power: 0.22, params: { range: 400, radius: 150, duration: 2.5, tick: 0.25, pull: 140 }, fx: 'vortex_pull', icon: '🌀', path: 'phap', tags: ['damage', 'freeze'], desc: 'Xoáy nước u minh hút kẻ địch vào giữa và bào mòn.' },
    { id: 'bang_phong', name: 'Băng Phong Thiên Lý', type: 'nova', element: 'Thủy', tier: 1, realm: 12, source: 'reward', foe: false, cooldown: 8, power: 1.4, params: { radius: 200, rings: 1, slow: [0.6, 2.5] }, fx: 'frost_nova', icon: '🧊', path: 'phap', tags: ['damage', 'freeze'], desc: 'Hàn khí nổ quanh thân, cả vùng chậm như đóng băng.' },
    { id: 'tran_ta_phu', name: 'Phù Lục Trấn Tà', type: 'trap', element: 'Kim', tier: 1, realm: 12, cooldown: 6, power: 1.3, params: { range: 420, count: 3, spreadR: 70, arm: 0.3, life: 12, trigger: 50, radius: 85, stun: 0.5 }, fx: 'talisman', icon: '📜', path: 'tran', tags: ['damage', 'stun'], desc: 'Ba lá bùa chu sa dán xuống đất, nổ khi tà vật bước qua.' },
    { id: 'hu_hoa_quan_linh', name: 'Hồ Hỏa Quần Linh', type: 'swarm', element: 'Hỏa', tier: 1, realm: 13, cooldown: 6, power: 0.2, params: { count: 12, spread: 1.4, speed: 340, turn: 5, radius: 10, life: 2.6, burn: 0.07, burnDur: 2, waves: 2, waveGap: 0.12 }, fx: 'fox_swarm', icon: '🦊', path: 'ho', tags: ['damage', 'burn'], desc: 'Mười hai đốm hồ hỏa lượn lờ như hồn cáo, tự tìm mồi.' },
    { id: 'huyet_anh', name: 'Huyết Ảnh Phân Thân', type: 'summon', element: 'Hỏa', tier: 1, realm: 13, cooldown: 14, power: 0.6, params: { duration: 8, every: 0.9, range: 480, follow: true, speed: 620, radius: 14, shots: 1 }, fx: 'shadow_claw', icon: '👤', path: 'ma', tags: ['damage', 'lifesteal'], desc: 'Tách một bóng máu theo sau, liên tục chém ra huyết khí.' },
    { id: 'cuu_thien_loi', name: 'Cửu Thiên Lôi Vân', type: 'rain', element: 'Kim', tier: 1, realm: 14, cooldown: 7, power: 0.8, params: { range: 420, radius: 160, strikes: 6, duration: 2.4, strikeR: 55, delay: 0.25, stunChance: 0.2, stun: 0.4 }, fx: 'thunder_cloud', icon: '🌩️', path: 'phap', tags: ['damage', 'stun'], desc: 'Mây đen tụ lại, sấm sét giáng liên hồi.' },
    { id: 'dai_nhat_kim_quang', name: 'Đại Nhật Kim Quang', type: 'beam', element: 'Kim', tier: 1, realm: 15, cooldown: 4.5, power: 2.6, params: { range: 700, width: 28, speed: 2400 }, fx: 'holy_beam', icon: '☀️', path: 'phat', tags: ['damage'], desc: 'Một cột kim quang xuyên thấu cả hàng địch.' },
    { id: 'thanh_lien_kiem_ca', name: 'Thanh Liên Kiếm Ca', type: 'buff', element: 'Mộc', tier: 1, realm: 16, cooldown: 16, power: 0, params: { atkUp: 0.25, haste: 0.2, duration: 6 }, fx: 'buff_aura', icon: '🪷', path: 'kiem', tags: ['buffAtk'], desc: 'Ngâm một khúc kiếm ca, công lực và tốc độ ra chiêu tăng vọt.' },
    { id: 'hu_cot_doc_vu', name: 'Hủ Cốt Độc Vụ', type: 'vortex', element: 'Mộc', tier: 1, realm: 17, cooldown: 6, power: 0.3, params: { range: 420, radius: 130, duration: 4, tick: 0.5, pull: 0, slow: [0.2, 1] }, fx: 'poison_mist', icon: '☠️', path: 'doc', tags: ['damage', 'burn'], desc: 'Màn sương độc xám đục, ăn mòn xương thịt kẻ đứng trong.' },

    { id: 'thuong_long', name: 'Thương Long Xuất Hải', type: 'bolt', element: 'Thủy', tier: 2, realm: 19, cooldown: 5, power: 3.0, params: { speed: 520, radius: 36, range: 640, pierce: 99, knock: 70 }, fx: 'dragon_head', icon: '🐉', path: 'long', tags: ['damage'], desc: 'Đầu rồng mực nước gầm lên lao thẳng, cuốn phăng mọi thứ.' },
    { id: 'van_kiem_trieu_tong', name: 'Vạn Kiếm Triều Tông', type: 'rain', element: 'Kim', tier: 2, realm: 20, cooldown: 8, power: 0.55, params: { range: 440, radius: 200, strikes: 14, duration: 1.8, strikeR: 45, delay: 0.2 }, fx: 'flying_swords', icon: '⚜️', path: 'kiem', tags: ['damage'], desc: 'Kiếm từ bốn phương trút xuống như mưa.' },
    { id: 'nhu_lai_chuong', name: 'Như Lai Thần Chưởng', type: 'blast', element: 'Kim', tier: 2, realm: 21, cooldown: 9, power: 4.0, params: { range: 460, radius: 170, delay: 0.5, stun: 0.6, shake: 8 }, fx: 'golden_palm', icon: '🖐️', path: 'phat', tags: ['damage', 'stun'], desc: 'Bàn tay vàng khổng lồ từ trời ép xuống.' },
    { id: 'cuu_pham_kim_lien', name: 'Cửu Phẩm Kim Liên', type: 'shield', element: 'Thổ', tier: 2, realm: 21, cooldown: 14, power: 0, params: { shield: 0.25, duration: 6, thorns: 0.3, team: true }, fx: 'lotus_shield', icon: '🏵️', path: 'phat', tags: ['shield', 'parry'], desc: 'Kim liên chín cánh nở dưới chân cả đội, phản lại đòn đánh.' },
    { id: 'liet_diem_phan_thien', name: 'Liệt Diễm Phần Thiên', type: 'nova', element: 'Hỏa', tier: 2, realm: 22, cooldown: 7, power: 1.3, params: { radius: 190, rings: 3, gap: 0.25, burn: 0.3, burnDur: 3 }, fx: 'flame_pillar', icon: '🌋', path: 'cam', tags: ['damage', 'burn'], desc: 'Ba vòng lửa liên tiếp bùng ra từ thân.' },

    { id: 'thien_ma_nhan', name: 'Thiên Ma Nhãn', type: 'chain', element: 'Hỏa', tier: 3, realm: 23, cooldown: 5, power: 1.6, params: { range: 520, jumps: 6, jumpRange: 240, decay: 0.85, lifesteal: 0.15 }, fx: 'dark_orb', icon: '👁️', path: 'ma', tags: ['damage', 'lifesteal'], desc: 'Ma nhãn mở ra, hắc quang lan qua sáu kẻ địch và hút máu.' },
    { id: 'chu_thien_tinh_van', name: 'Chu Thiên Tinh Vẫn', type: 'rain', element: 'Thổ', tier: 3, realm: 24, cooldown: 9, power: 1.25, params: { range: 460, radius: 240, strikes: 10, duration: 2.5, strikeR: 80, delay: 0.45, knock: 30, shake: 4 }, fx: 'meteor', icon: '☄️', path: 'tran', tags: ['damage'], desc: 'Kéo sao trời rơi xuống, đất trời rung chuyển.' },
    { id: 'van_kiem_quy_tong', name: 'Vạn Kiếm Quy Tông', type: 'swarm', element: 'Kim', tier: 3, realm: 25, cooldown: 7, power: 0.2, params: { count: 30, spread: 2.2, speed: 480, turn: 6, radius: 12, life: 2.4, windup: 0.55, waves: 3, waveGap: 0.15 }, fx: 'flying_swords', icon: '🌠', path: 'kiem', tags: ['damage'], desc: 'Ba mươi phi kiếm hiện thành vòng hào quang trên đầu rồi lao đi từng đợt, tự truy đuổi từng kẻ địch.' },
    { id: 'huyet_hai_phien_dao', name: 'Huyết Hải Phiên Đào', type: 'wave', element: 'Hỏa', tier: 3, realm: 26, cooldown: 6, power: 2.0, params: { segments: 7, step: 70, gap: 0.07, radius: 75, lifesteal: 0.2 }, fx: 'blood_slash', icon: '🩸', path: 'ma', tags: ['damage', 'lifesteal'], desc: 'Biển máu dâng sóng, nuốt kẻ địch và nuôi bản thân.' },
    { id: 'bat_hoang_tran', name: 'Bát Hoang Lục Hợp Trận', type: 'summon', element: 'Thổ', tier: 3, realm: 27, cooldown: 16, power: 0.6, params: { duration: 10, every: 0.7, range: 520, follow: false, speed: 700, radius: 14, shots: 2 }, fx: 'summon_circle', icon: '🧿', path: 'tran', tags: ['damage'], desc: 'Dựng trận bàn tại chỗ, tự bắn phù quang vào kẻ địch.' },
    { id: 'bach_quy_da_hanh', name: 'Bách Quỷ Dạ Hành', type: 'swarm', element: 'Thủy', tier: 3, realm: 28, cooldown: 9, power: 0.3, params: { count: 24, waves: 2, waveGap: 0.14, spread: 6.2832, speed: 300, turn: 4, radius: 11, life: 3.2, slow: [0.2, 1] }, fx: 'ink_crow', icon: '👻', path: 'doc', tags: ['damage', 'freeze'], desc: 'Trăm bóng quỷ mực tràn ra bốn phía, bám riết kẻ sống.' },

    { id: 'khai_thien_phu', name: 'Hỗn Độn Khai Thiên Phủ', type: 'beam', element: 'Kim', tier: 4, realm: 29, cooldown: 7, power: 6.0, params: { range: 900, width: 64, speed: 2600, stun: 0.5, shake: 10 }, fx: 'void_rift', icon: '🪓', path: 'the', tags: ['damage', 'stun'], desc: 'Một búa bổ đôi hỗn độn, vệt chém xuyên suốt chiến trường.' },
    { id: 'thon_thien_ma_uyen', name: 'Thôn Thiên Ma Uyên', type: 'vortex', element: 'Thủy', tier: 4, realm: 29, cooldown: 12, power: 0.4, params: { range: 440, radius: 260, duration: 3, tick: 0.25, pull: 220, burst: 4.0, shake: 9 }, fx: 'chaos_vortex', icon: '🕳️', path: 'ma', tags: ['damage', 'freeze'], desc: 'Vực đen nuốt trời hút sạch kẻ địch rồi nổ tung.' },

    { id: 'tu_khi_dong_lai', name: 'Tử Khí Đông Lai', type: 'orbit', element: 'Mộc', tier: 5, realm: 30, cooldown: 14, power: 0.8, params: { blades: 8, orbitR: 110, spin: 3, duration: 8, bladeR: 18, hitCd: 0.6, regen: 0.015 }, fx: 'star_rain', icon: '🔮', path: 'dan', tags: ['damage', 'heal'], desc: 'Tám luồng tử khí xoay quanh, vừa chém vừa dưỡng thân.' },
    { id: 'dao_hoa_van_vat', name: 'Đạo Hóa Vạn Vật', type: 'nova', element: 'Thổ', tier: 5, realm: 30, cooldown: 10, power: 7.0, params: { radius: 320, rings: 1, slow: [0.5, 3], shake: 10 }, fx: 'earth_spike', icon: '🌍', path: 'the', tags: ['damage', 'freeze'], desc: 'Đại đạo lan ra, vạn vật quanh thân hóa thành bụi.' },

    { id: 'chung_cuc_nhat_kiem', name: 'Chung Cực Nhất Kiếm', type: 'dash', element: 'Kim', tier: 6, realm: 31, foe: false, cooldown: 8, power: 6.0, params: { distance: 520, time: 0.22, width: 60, slashes: 3, slashGap: 0.12, slashPower: 0.3, shake: 12 }, fx: 'ink_brush', icon: '🌙', path: 'kiem', tags: ['damage'], desc: 'Một kiếm cuối cùng xuyên qua tất cả, dư ảnh chém thêm ba lần.' },
    { id: 'van_phap_quy_nguyen', name: 'Vạn Pháp Quy Nguyên', type: 'fan', element: 'Hỏa', tier: 6, realm: 31, cooldown: 7, power: 2.0, params: { count: 16, spread: 6.2832, speed: 540, radius: 20, range: 620, pierce: 2, burn: 0.4, burnDur: 3 }, fx: 'phoenix_wing', icon: '☯️', path: 'cam', tags: ['damage', 'burn'], desc: 'Vạn pháp quy về một, mười sáu đạo hỏa vũ tỏa khắp bốn phương.' }
];
ACTION_SKILLS.forEach(def => {
    if (def.qi == null) def.qi = Math.min(ACTION_QI_CAP, Math.round(((ACTION_TYPE_QI[def.type] || 12) + def.power * ACTION_QI_PER_POWER) * (1 + def.tier * ACTION_QI_TIER_STEP)));
});
const ACTION_SKILL_MAP = ACTION_SKILLS.reduce((m, d) => (m[d.id] = d, m), {});

const ACTION_PASSIVES = [
    { id: 'kiem_vu', name: 'Kiếm Vũ Tự Hành', kind: 'swordRain', element: 'Kim', tier: 0, realm: 0, interval: 4.5, power: 0.6, params: { strikes: 2, radius: 45, delay: 0.35 }, fx: 'flying_swords', icon: '🗡️', tags: ['damage'], desc: 'Phi kiếm tự lao xuống những kẻ địch quanh ngươi.' },
    { id: 'sinh_co', name: 'Sinh Cơ Bất Tức', kind: 'pulseHeal', element: 'Mộc', tier: 0, realm: 0, interval: 5, power: 0, params: { heal: 0.03, team: true }, fx: 'heal_light', icon: '🍀', tags: ['heal'], desc: 'Sinh khí tuần hoàn, định kỳ hồi máu cho cả đội.' },
    { id: 'loi_phat', name: 'Lôi Phạt Truy Hồn', kind: 'smite', element: 'Kim', tier: 0, realm: 1, interval: 3.2, power: 1.0, params: { range: 520, radius: 40, delay: 0.15, stunChance: 0.25, stun: 0.4 }, fx: 'lightning', icon: '⚡', tags: ['damage', 'stun'], desc: 'Sét đánh xuống kẻ địch gần nhất, có thể làm choáng.' },
    { id: 'kinh_cuc', name: 'Kinh Cức Hộ Thể', kind: 'thornAura', element: 'Mộc', tier: 0, realm: 2, interval: 1.0, power: 0.18, params: { radius: 110 }, fx: 'thorn_aura', icon: '🌵', tags: ['damage', 'burn'], desc: 'Gai mây quấn quanh thân, đâm kẻ đứng sát.' },
    { id: 'huyen_giap', name: 'Huyền Giáp Tái Sinh', kind: 'shieldRegen', element: 'Thổ', tier: 0, realm: 3, interval: 6, power: 0, params: { shield: 0.06 }, fx: 'golden_bell', icon: '🔰', tags: ['shield', 'parry'], desc: 'Giáp huyền thổ tự ngưng tụ lại sau mỗi nhịp.' },
    { id: 'sat_y', name: 'Sát Ý Ngưng Tụ', kind: 'frenzy', element: 'Hỏa', tier: 0, realm: 4, interval: 9, power: 0, params: { atkUp: 0.15, duration: 4 }, fx: 'buff_aura', icon: '🎯', tags: ['buffAtk'], desc: 'Sát ý dâng lên theo nhịp, công lực tăng trong chốc lát.' },
    { id: 'hoa_ngan', name: 'Hỏa Ngân Chu Thiên', kind: 'orbitFire', element: 'Hỏa', tier: 0, realm: 5, interval: 9, power: 0.3, params: { blades: 2, orbitR: 70, spin: 3.5, duration: 6, bladeR: 14, hitCd: 0.5, burn: 0.1, burnDur: 2 }, fx: 'spirit_fire', icon: '🔥', tags: ['burn'], desc: 'Hai đốm lửa bạc xoay quanh thân, thiêu kẻ chạm phải.' },
    { id: 'han_khi', name: 'Huyền Băng Hàn Khí', kind: 'frostRing', element: 'Thủy', tier: 0, realm: 6, interval: 4.5, power: 0.35, params: { radius: 160, slow: [0.4, 2] }, fx: 'frost_nova', icon: '❄️', tags: ['freeze'], desc: 'Hàn khí tỏa ra theo vòng, làm chậm kẻ địch quanh thân.' },
    { id: 'huyet_phe', name: 'Huyết Phệ Chi Thể', kind: 'drain', element: 'Hỏa', tier: 0, realm: 7, interval: 3.5, power: 0.6, params: { range: 360, lifesteal: 0.5 }, fx: 'dark_orb', icon: '🩸', tags: ['lifesteal'], desc: 'Hút huyết khí kẻ địch gần nhất về nuôi thân.' },
    { id: 'tuy_than_phu', name: 'Tùy Thân Phù Lục', kind: 'talisman', element: 'Kim', tier: 0, realm: 8, interval: 5, power: 1.0, params: { range: 520, speed: 520, radius: 14, count: 2 }, fx: 'talisman', icon: '📜', tags: ['damage'], desc: 'Bùa chu sa tự bay khỏi tay áo, đánh vào kẻ địch.' },
    { id: 'tinh_quang', name: 'Tinh Quang Giáng Thế', kind: 'starfall', element: 'Thổ', tier: 1, realm: 10, interval: 7, power: 1.6, params: { range: 600, radius: 120, delay: 0.6 }, fx: 'star_rain', icon: '⭐', tags: ['damage'], desc: 'Một vì sao rơi vào chỗ kẻ địch đông nhất.' },
    { id: 'thuy_kinh', name: 'Thủy Kính Phản Chiếu', kind: 'mirror', element: 'Thủy', tier: 1, realm: 11, interval: 9, power: 0, params: { thorns: 0.3, duration: 3, shield: 0.04 }, fx: 'water_wave', icon: '🪞', tags: ['parry', 'shield'], desc: 'Gương nước hiện ra, phản lại một phần sát thương.' },
    { id: 'long_hon', name: 'Long Hồn Hộ Chủ', kind: 'dragonSpirit', element: 'Thủy', tier: 1, realm: 14, interval: 10, power: 2.0, params: { range: 640, speed: 480, radius: 34 }, fx: 'dragon_head', icon: '🐲', tags: ['damage'], desc: 'Long hồn bay ra quét qua hàng địch.' },
    { id: 'phat_quang', name: 'Phật Quang Phổ Chiếu', kind: 'holyPulse', element: 'Kim', tier: 1, realm: 17, interval: 8, power: 0.8, params: { radius: 200, heal: 0.04 }, fx: 'holy_beam', icon: '🪔', tags: ['heal', 'shield'], desc: 'Phật quang lan tỏa: hồi máu đồng đội, thiêu tà vật quanh thân.' },
    { id: 'hon_nguyen_khi', name: 'Hỗn Nguyên Nhất Khí', kind: 'haste', element: 'Mộc', tier: 2, realm: 20, interval: 10, power: 0, params: { haste: 0.25, duration: 4 }, fx: 'buff_aura', icon: '☯️', tags: ['buffAtk'], desc: 'Chân khí quy nhất, tốc độ ra chiêu tăng vọt trong chốc lát.' },
    { id: 'phuong_hoang_niet_ban', name: 'Phượng Hoàng Niết Bàn', kind: 'rebirth', element: 'Hỏa', tier: 2, realm: 21, interval: 30, power: 2.0, params: { threshold: 0.3, heal: 0.3, radius: 200 }, fx: 'phoenix_wing', icon: '🦚', tags: ['heal'], desc: 'Khi máu dưới ngưỡng, tắm lửa tái sinh và thiêu rụi xung quanh.' },
    { id: 'thien_ma_linh_vuc', name: 'Thiên Ma Lĩnh Vực', kind: 'demonDomain', element: 'Hỏa', tier: 3, realm: 23, interval: 2, power: 0.35, params: { radius: 180, slow: [0.15, 2] }, fx: 'dark_orb', icon: '🌑', tags: ['burn', 'damage'], desc: 'Lĩnh vực ma khí bao quanh, bào mòn và kìm chân kẻ địch.' },
    { id: 'hong_mong_dao_van', name: 'Hồng Mông Đạo Văn', kind: 'daoMark', element: 'Thổ', tier: 5, realm: 30, interval: 12, power: 2.4, params: { radius: 60, delay: 0.5 }, fx: 'thunder_cloud', icon: '🌌', tags: ['damage'], desc: 'Đạo văn khắc lên mọi kẻ địch trên chiến trường rồi nổ.' },
    /* Hồi linh lực. linh: phần bình hồi mỗi lần. Linh lực tự hồi sẵn 4% bình mỗi giây (dauphap.js), số ở đây cộng thêm vào đó */
    { id: 'tu_linh_tuc', name: 'Tụ Linh Tức', kind: 'linhTuc', element: 'Mộc', tier: 0, realm: 0, interval: 5, power: 0, params: { linh: 0.08 }, fx: 'buff_aura', icon: '🌿', tags: [], desc: 'Mỗi hơi thở gom linh khí trời đất về đan điền.' },
    { id: 'hai_nap', name: 'Hải Nạp Bách Xuyên', kind: 'haiNap', element: 'Thủy', tier: 0, realm: 5, interval: 1, power: 0, params: { hut: 0.8, linhMax: 0.12 }, fx: 'water_wave', icon: '🌊', tags: [], desc: 'Biển nhận trăm sông: đòn đánh vào thân hóa một phần thành linh lực.' },
    { id: 'doat_linh', name: 'Đoạt Linh', kind: 'doatLinh', element: 'Hỏa', tier: 1, realm: 9, interval: 1, power: 0, params: { linhHa: 0.08, linhTrum: 0.1, nhip: 5 }, fx: 'dark_orb', icon: '🌘', tags: [], desc: 'Kẻ ngã xuống để lại linh lực cho người đứng.' },
    { id: 'chu_thien', name: 'Chu Thiên Đại Tuần Hoàn', kind: 'chuThien', element: 'Kim', tier: 2, realm: 19, interval: 30, power: 0, params: { nguong: 0.25, linh: 0.5 }, fx: 'golden_bell', icon: '🔆', tags: [], desc: 'Linh lực sắp cạn thì chu thiên tự quay ngược, dâng lại nửa bình.' }
];
const ACTION_PASSIVE_MAP = ACTION_PASSIVES.reduce((m, d) => (m[d.id] = d, m), {});

/* ---------- danh mục: 5 loại chiêu chủ động (ô 1-5), Tuyệt kỹ (R), tâm pháp tự do ---------- */
const ACTION_CATEGORIES = [
    { id: 'vo', name: 'Võ kỹ', icon: '🗡️', desc: 'Đòn cận chiến, kiếm chưởng, liên chiêu' },
    { id: 'linh', name: 'Linh kỹ', icon: '✴️', desc: 'Pháp đạn tầm xa, quang trụ, liên tỏa' },
    { id: 'than', name: 'Thân pháp', icon: '🌫️', desc: 'Lướt, độn, vừa né vừa đánh' },
    { id: 'phap', name: 'Pháp thuật', icon: '🌀', desc: 'Khống chế vùng, mưa pháp, cạm bẫy' },
    { id: 'thong', name: 'Thần thông', icon: '🪷', desc: 'Triệu hồi, hộ thể, cường hóa, hồi phục' }
];
const ACTION_ULT_CAT = { id: 'U', name: 'Tuyệt kỹ', icon: '✦' };
const ACTION_TAM_CAT = { id: 'tam', name: 'Tâm pháp', icon: '◇', desc: 'Kinh văn tự phát theo nhịp, chỉ đặt vào ô ◇' };
const ACTION_CAT_INDEX = ACTION_CATEGORIES.reduce((m, c, i) => (m[c.id] = i, m), {});

/* Dải cảnh giới chiêu được luyện ra cho; vượt quá đỉnh dải thì chiêu lỗi thời, giảm sát thương */
const ACTION_BANDS = [
    { lo: 0, hi: 4, name: 'Sơ Nhập' }, { lo: 5, hi: 8, name: 'Phàm Cảnh' }, { lo: 9, hi: 18, name: 'Tiên Cảnh' },
    { lo: 19, hi: 22, name: 'Thánh Cảnh' }, { lo: 23, hi: 28, name: 'Thiên Ma Cảnh' }, { lo: 29, hi: 32, name: 'Hỗn Độn Cảnh' }
];
const ACTION_FALLOFF_STEP = 0.15;
const ACTION_FALLOFF_FLOOR = 0.35;
/* Từ Tiên Đế: công pháp đã đổi (item.doi = công pháp gốc, doicong.js) không lỗi thời, không bị chặn dải */
const ACTION_DOI_REALM = 15;

/* Độ hiếm: mạnh hơn, nhiều đạn hơn, rộng hơn, thêm hiệu ứng; trọng số rơi, kỳ vọng xấp xỉ mốc cân bằng (Hiếm) */
const ACTION_RARITY = [
    { name: 'Thường', color: '#b8c0c8', power: 0.85, weight: 45 },
    { name: 'Hiếm', color: '#7be4a3', power: 1.0, weight: 30 },
    { name: 'Quý', color: '#6db8ff', power: 1.12, weight: 15 },
    { name: 'Sử thi', color: '#d59bff', power: 1.25, weight: 7 },
    { name: 'Huyền thoại', color: '#ffc14d', power: 1.4, weight: 2.5 },
    { name: 'Thần thánh', color: '#ff5a4e', power: 1.6, weight: 0.5 }
];
const ACTION_RARITY_EXTRA_ELEMENTS = [0, 0, 1, 1, 2, 4];
const ACTION_RARITY_COUNT_KEYS = ['count', 'strikes', 'blades', 'jumps', 'segments', 'shots'];
const ACTION_RARITY_AREA_KEYS = ['radius', 'strikeR', 'width'];
const ACTION_RARITY_AREA_STEP = 0.06;
const ACTION_RARITY_STATUS_FROM = 3;
const ACTION_RARITY_LUCK_SHIFT = 0.6;
const ACTION_ELEMENT_STATUS = {
    'Kim': { stun: 0.3, stunChance: 0.3 }, 'Mộc': { lifesteal: 0.08 }, 'Thủy': { slow: [0.3, 1.2] },
    'Hỏa': { burn: 0.15, burnDur: 3 }, 'Thổ': { knock: 40 }
};
const ACTION_ELEMENTS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
const ACTION_ELEMENT_GEN = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
const ACTION_ELEMENT_ICON = { 'Kim': '⚪', 'Mộc': '🟢', 'Thủy': '🔵', 'Hỏa': '🔴', 'Thổ': '🟤' };

/* Bảng chiêu: mỗi loại pháp bảo một chiêu thiết kế riêng
   [loại, dải, mẫu chủ động, thế thi pháp, tâm pháp, bộ liên kết, kiểu giữ phím, tham số riêng, fx riêng] */
const ACTION_LB_DESIGN = {
    phi_kiem: ['vo', 0, 'kiem_khi_tram', 'sword_dance', 'kiem_vu', 'kiem', null, null, null],
    huyet_sat: ['vo', 1, 'huyet_hai_phien_dao', 'heavy_slash', 'huyet_phe', 'ma', null, { segments: 3, radius: 60 }, null],
    ba_the: ['vo', 2, 'kim_cuong_chan', 'earth_stomp', 'huyen_giap', 'tho', null, { radius: 120 }, null],
    yeu_trao: ['vo', 2, 'phuong_duc', 'dragon_claw', 'kinh_cuc', 'moc', null, { count: 3, spread: 0.6, range: 280, speed: 640 }, 'shadow_claw'],
    phuc_ma: ['vo', 3, 'thuong_lang', 'palm_push', 'phat_quang', 'phat', null, { segments: 3, radius: 70, knock: 60 }, 'golden_palm'],
    long_trao: ['vo', 3, 'thuong_lang', 'dragon_claw', 'long_hon', 'long', null, { segments: 5, radius: 55 }, null],
    phe_tam: ['vo', 4, 'kiem_khi_tram', 'twin_palm', 'huyet_phe', 'ma', 'charge', { range: 320, radius: 26, speed: 720, pierce: 0 }, 'dark_orb'],
    tuyet_kiem: ['vo', 5, 'kiem_khi_tram', 'heavy_slash', 'kiem_vu', 'kiem', 'charge', { radius: 30, range: 760, pierce: 99, speed: 900 }, 'ink_brush'],

    liet_hoa: ['linh', 0, 'xich_diem_chau', 'finger', 'hoa_ngan', 'hoa', null, null, null],
    loi_dinh: ['linh', 1, 'loi_quang', 'talisman_toss', 'loi_phat', 'loi', null, null, null],
    cuu_u: ['linh', 2, 'thien_ma_nhan', 'seal', 'huyet_phe', 'ma', null, { jumps: 3, jumpRange: 200 }, null],
    xa_nha: ['linh', 2, 'han_bang_tien', 'finger', 'kinh_cuc', 'moc', null, { count: 2, spread: 0.25 }, 'shadow_claw'],
    ho_hoa: ['linh', 2, 'hu_hoa_quan_linh', 'fan_flick', 'hoa_ngan', 'hoa', null, null, null],
    long_tuc: ['linh', 3, 'dai_nhat_kim_quang', 'twin_palm', 'long_hon', 'long', 'channel', null, 'water_wave'],
    dai_nhat: ['linh', 4, 'dai_nhat_kim_quang', 'seal', 'phat_quang', 'phat', 'channel', { width: 40, range: 820 }, null],
    van_kiem: ['linh', 5, 'van_kiem_quy_tong', 'sky_point', 'kiem_vu', 'kiem', null, null, null],

    cuong_phong: ['than', 0, 'luu_van_bo', 'leap_strike', 'sat_y', 'moc', null, null, null],
    lang_ba_bo: ['than', 1, 'luu_van_bo', 'backstep', 'han_khi', 'bang', null, { distance: 260 }, 'water_wave'],
    bang_kich: ['than', 2, 'luu_van_bo', 'leap_strike', 'tinh_quang', 'hoa', 'charge', { distance: 300, width: 44 }, 'phoenix_wing'],
    van_thu: ['than', 3, 'tieu_dao_du', 'dragon_claw', 'sat_y', 'moc', null, { width: 40 }, 'shadow_claw'],
    me_hon: ['than', 3, 'tieu_dao_du', 'backstep', 'thuy_kinh', 'tho', null, { distance: 300 }, 'fox_swarm'],
    tung_dia_kim_quang: ['than', 4, 'luu_van_bo', 'leap_strike', 'hon_nguyen_khi', 'tho', 'charge', { distance: 420, width: 50, slashes: 1, slashGap: 0.15, slashPower: 0.4 }, 'golden_palm'],
    thien_don: ['than', 5, 'chung_cuc_nhat_kiem', 'heavy_slash', 'hon_nguyen_khi', 'kiem', 'charge', null, null],

    dia_thu_phu: ['phap', 0, 'dia_thu', 'talisman_toss', 'tinh_quang', 'tho', null, null, null],
    huyen_bang: ['phap', 1, 'bang_phong', 'seal', 'han_khi', 'bang', null, { radius: 160 }, null],
    kim_than: ['phap', 2, 'kim_cuong_chan', 'earth_stomp', 'huyen_giap', 'tho', null, null, null],
    phong_an: ['phap', 2, 'tran_ta_phu', 'seal', 'tuy_than_phu', 'tho', null, { count: 1, spreadR: 0, radius: 80 }, null],
    khon_long: ['phap', 2, 'thanh_dang', 'earth_stomp', 'huyen_giap', 'tho', null, { count: 3 }, 'earth_spike'],
    phan_thien: ['phap', 2, 'liet_diem_phan_thien', 'med_burst', 'thien_ma_linh_vuc', 'hoa', null, { rings: 2 }, null],
    bang_thuat: ['phap', 3, 'huyen_minh_lao', 'whirlwind', 'han_khi', 'bang', 'channel', { pull: 60 }, 'frost_nova'],
    van_doc: ['phap', 3, 'hu_cot_doc_vu', 'fan_flick', 'thien_ma_linh_vuc', 'moc', null, null, null],
    dan_hoa: ['phap', 3, 'chu_thien_tinh_van', 'talisman_toss', 'hoa_ngan', 'hoa', null, { strikes: 8, strikeR: 60 }, 'fireball'],
    thien_loi: ['phap', 4, 'cuu_thien_loi', 'sky_point', 'loi_phat', 'loi', 'channel', { strikes: 9 }, null],
    huyet_hai: ['phap', 4, 'huyet_hai_phien_dao', 'twin_palm', 'thien_ma_linh_vuc', 'ma', null, { segments: 8 }, null],
    vo_cuc: ['phap', 5, 'van_kiem_trieu_tong', 'sky_point', 'kiem_vu', 'kiem', null, null, null],

    thanh_moc: ['thong', 0, 'moc_linh_hoi_xuan', 'med_burst', 'sinh_co', 'moc', null, null, null],
    hau_tho: ['thong', 0, 'hau_tho_ho_than', 'seal', 'huyen_giap', 'tho', null, null, null],
    kim_cang: ['thong', 1, 'thanh_lien_kiem_ca', 'med_burst', 'sat_y', 'phat', null, { atkUp: 0.2, haste: 0.1 }, null],
    tu_linh: ['thong', 1, 'moc_linh_hoi_xuan', 'summon', 'sinh_co', 'moc', null, { team: true }, null],
    thai_at: ['thong', 2, 'thanh_lien_kiem_ca', 'sky_point', 'hon_nguyen_khi', 'moc', null, null, null],
    hoi_xuan: ['thong', 2, 'tu_khi_dong_lai', 'summon', 'sinh_co', 'moc', null, { blades: 4, duration: 6, regen: 0.01 }, null],
    huyet_ma: ['thong', 3, 'huyet_anh', 'summon', 'huyet_phe', 'ma', null, null, null],
    phuong_viem: ['thong', 3, 'kiem_luan', 'whirlwind', 'phuong_hoang_niet_ban', 'hoa', null, { blades: 5, burn: 0.2, burnDur: 2 }, 'phoenix_wing'],
    huyen_vu: ['thong', 4, 'cuu_pham_kim_lien', 'seal', 'thuy_kinh', 'tho', null, null, null],
    hong_mong_tu_khi: ['thong', 5, 'tu_khi_dong_lai', 'summon', 'hong_mong_dao_van', 'moc', null, null, null],

    can_khon: ['U', 1, 'nhu_lai_chuong', 'leap_strike', 'loi_phat', 'moc', null, { radius: 200, stun: 1 }, null],
    hon_don: ['U', 3, 'thon_thien_ma_uyen', 'whirlwind', 'thien_ma_linh_vuc', 'bang', null, null, null],
    chung_nguyen_luc: ['U', 5, 'khai_thien_phu', 'heavy_slash', 'hong_mong_dao_van', 'kiem', null, null, null],

    /* Tâm pháp: không có chiêu chủ động, chỉ chạy ở ô ◇. Dải = tier − 1: ◇1 Căn cơ, ◇2 Hộ thể, ◇3 Sát phạt, ◇4 Áo nghĩa */
    /* bẩm sinh: mỗi hệ ngũ hành một tâm pháp mỗi tier, gắn một hệ tu */
    kiem_tam_quyet: ['tam', 0, null, null, 'kiem_vu', 'kiem', null, null, null],
    truong_xuan_cong: ['tam', 0, null, null, 'sinh_co', 'moc', null, null, null],
    han_tuyen_tam_quyet: ['tam', 0, null, null, 'han_khi', 'bang', null, { radius: 130, slow: [0.3, 1.5] }, null],
    sat_luc_tam_kinh: ['tam', 0, null, null, 'sat_y', 'ma', null, null, null],
    hau_tho_tam_kinh: ['tam', 0, null, null, 'huyen_giap', 'tho', null, null, null],
    loi_am_tam_phap: ['tam', 1, null, null, 'loi_phat', 'loi', null, null, null],
    kinh_cuc_quyet: ['tam', 1, null, null, 'kinh_cuc', 'moc', null, null, null],
    thuy_kinh_tam_phap: ['tam', 1, null, null, 'thuy_kinh', 'bang', null, null, null],
    huyet_phe_ma_cong: ['tam', 1, null, null, 'huyet_phe', 'ma', null, null, null],
    kim_than_bat_hoai: ['tam', 1, null, null, 'huyen_giap', 'tho', null, { shield: 0.1 }, null],
    phu_luc_chan_kinh: ['tam', 2, null, null, 'tuy_than_phu', 'loi', null, null, null],
    hon_nguyen_tam_quyet: ['tam', 2, null, null, 'hon_nguyen_khi', 'moc', null, null, null],
    long_hon_tam_phap: ['tam', 2, null, null, 'long_hon', 'long', null, null, null],
    ly_hoa_chu_thien: ['tam', 2, null, null, 'hoa_ngan', 'hoa', null, null, null],
    tinh_than_quyet: ['tam', 2, null, null, 'tinh_quang', 'tho', null, null, null],
    dai_bi_tam_kinh: ['tam', 3, null, null, 'phat_quang', 'phat', null, null, null],
    van_moc_truong_sinh: ['tam', 3, null, null, 'sinh_co', 'moc', null, { heal: 0.05 }, null],
    huyen_bang_tam_phap: ['tam', 3, null, null, 'han_khi', 'bang', null, { radius: 220, slow: [0.55, 2.5] }, null],
    niet_ban_chan_kinh: ['tam', 3, null, null, 'phuong_hoang_niet_ban', 'hoa', null, null, null],
    thien_ma_tam_phap: ['tam', 3, null, null, 'thien_ma_linh_vuc', 'ma', null, null, null],
    hong_mong_dao_kinh: ['tam', 3, null, null, 'hong_mong_dao_van', 'tho', null, null, null],
    /* hồi linh lực: ai cũng lĩnh ngộ được khi ô ◇ mở tới, tự chọn mang hay không (LINH_BAO chung: true) */
    tu_linh_tam_quyet: ['tam', 0, null, null, 'tu_linh_tuc', 'moc', null, null, null],
    hai_nap_tam_phap: ['tam', 1, null, null, 'hai_nap', 'bang', null, null, null],
    doat_linh_ma_cong: ['tam', 2, null, null, 'doat_linh', 'ma', null, null, null],
    chu_thien_tuan_hoan: ['tam', 3, null, null, 'chu_thien', 'phat', null, null, null],
    /* nhiệm vụ: tuyến chính và tuyến phụ mỗi tuyến tặng một tâm pháp thay thế cho từng ô ◇ */
    thanh_van_kiem_quyet: ['tam', 0, null, null, 'kiem_vu', 'kiem', null, { strikes: 3 }, null],
    ho_tam_kiem_y: ['tam', 0, null, null, 'huyen_giap', 'kiem', null, { shield: 0.08 }, 'sword_qi'],
    bang_tam_quyet: ['tam', 1, null, null, 'thuy_kinh', 'bang', null, { thorns: 0.4 }, null],
    han_bang_ho_the: ['tam', 1, null, null, 'han_khi', 'bang', null, { radius: 150, slow: [0.45, 2] }, null],
    thien_kiem_lac_tran: ['tam', 2, null, null, 'tinh_quang', 'kiem', null, { radius: 130 }, 'flying_swords'],
    tran_ap_phu_kinh: ['tam', 2, null, null, 'tuy_than_phu', 'tho', null, { count: 3 }, null],
    thuan_thien_dao_kinh: ['tam', 3, null, null, 'hon_nguyen_khi', 'phat', null, { haste: 0.3 }, null],
    van_yeu_huyet_mach: ['tam', 3, null, null, 'huyet_phe', 'ma', null, { lifesteal: 0.7, range: 420 }, null]
};
/* Chung Nguyên Chí Lực: đặt được mọi ô — 1-5 ra chiêu chủ động, ◇ là tâm pháp mạnh, R là Tuyệt kỹ */
const ACTION_FLEX_LB = 'chung_nguyen_luc';
const ACTION_FLEX_PASSIVE_POWER = 1.3;
/* Phẩm linh căn → độ hiếm tâm pháp (Phế Phẩm … Hỗn Độn Phẩm) */
const ACTION_TAM_RANK_RARITY = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5];
const ACTION_TAM_SCORE = { path: 3, root: 2, sinh: 1, match: 2 };
const ACTION_TAM_TIERS = ['Căn cơ', 'Hộ thể', 'Sát phạt', 'Áo nghĩa'];
/* Tâm pháp không lỗi thời: mỗi dải cảnh giới vượt dải của nó lên một tầng, uy lực tăng */
const ACTION_TAM_STAGE_POWER = 0.12;

/* Thánh bảo: Tuyệt kỹ Thần thánh, thành thạo tối đa; chỉ dùng trước Boss, N lần mỗi trận, hồi đầy mỗi trận, không bao giờ mất */
const ACTION_RELIC_DESIGN = {
    'Thái Cực Đồ': { t: 'cuu_pham_kim_lien', fx: 'taiji', pose: 'seal', elements: ['Thủy', 'Hỏa', 'Kim', 'Mộc', 'Thổ'], set: 'phat', icon: '☯️',
        effect: 'Thái cực lĩnh vực 6 giây: triệt tiêu đạn địch, sát thương nhận giảm một nửa. Trúng đòn chí mạng khi còn lượt thì tự kích hoạt: sống lại với 30% khí huyết, bất khả xâm phạm 1,5 giây.' },
    'Tru Tiên Kiếm': { t: 'khai_thien_phu', fx: 'tru_tien', pose: 'heavy_slash', elements: ['Kim', 'Hỏa'], set: 'kiem', icon: '🗡️',
        effect: 'Tru Tiên Kiếm Trận: bốn kiếm trấn bốn góc quanh mục tiêu, chém pháp thuật nặng trong 3 giây. Kẻ thường dưới 20% khí huyết bị kết liễu, Boss trong trận chịu thêm 30% sát thương.' },
    'Tam Bảo Ngọc Như Ý': { t: 'nhu_lai_chuong', fx: 'tam_bao', pose: 'palm_push', elements: ['Thổ', 'Kim'], set: 'phat', icon: '🔱',
        effect: 'Một đòn giáng nặng làm choáng 2 giây, sau đó phản 75% sát thương nhận vào trong 6 giây.' },
    'Chiêu Yêu Phiến': { t: 'bach_quy_da_hanh', fx: 'chieu_yeu', pose: 'fan_flick', elements: ['Thủy', 'Mộc'], set: 'ma', icon: '🪭',
        effect: 'Phẩy quạt gọi 3 yêu tướng chiến đấu cùng ngươi 15 giây, mạnh theo thực lực của ngươi.' },
    'Thất Bảo Diệu Thọ': { t: 'thien_ma_nhan', fx: 'that_bao', pose: 'sky_point', elements: ['Kim', 'Thổ', 'Mộc'], set: 'phat', icon: '🎋',
        effect: 'Quét cành thất bảo lên mục tiêu: phong ấn chiêu thức 4 giây và giảm 40% công lực 8 giây.' },
    'Tiếp Dẫn Bảo Tràng': { t: 'van_phap_quy_nguyen', fx: 'tiep_dan', pose: 'summon', elements: ['Hỏa', 'Mộc', 'Kim'], set: 'phat', icon: '🏮',
        effect: 'Gọi ba hư ảnh Tam Thanh, mỗi vị giáng một đòn cực mạnh; sau đó hồi 30% khí huyết và giải mọi hiệu ứng xấu.' }
};
const ACTION_RELIC_FX = ['taiji', 'tru_tien', 'tam_bao', 'chieu_yeu', 'that_bao', 'tiep_dan'];
const ACTION_RELIC_MASTERY_MUL = 2 / ACTION_LB_REF_MASTERY;
const ACTION_RELIC_SAVE_HP = 0.3;
const ACTION_RELIC_SAVE_INVULN = 1.5;
const ACTION_RELIC_DEBUFFS = ['slow', 'root', 'stun', 'burn', 'vulnerable', 'silence', 'poison'];

/* ---------- liên kết kỹ năng ---------- */
const ACTION_SETS = {
    kiem: { name: 'Kiếm Đạo', proc: { pierce: 2 }, procText: 'đạn xuyên thêm 2' },
    hoa: { name: 'Hỏa Diễm', proc: { burn: 0.15, burnDur: 3 }, procText: 'thêm thiêu đốt' },
    loi: { name: 'Lôi Đình', proc: { stun: 0.4, stunChance: 0.3 }, procText: 'thêm 30% choáng' },
    bang: { name: 'Băng Phách', proc: { slow: [0.4, 1.5] }, procText: 'thêm làm chậm' },
    moc: { name: 'Mộc Linh', proc: { lifesteal: 0.08 }, procText: 'thêm hút máu' },
    tho: { name: 'Thổ Giáp', proc: { guard: 0.4 }, procText: 'ra chiêu ngưng hộ thuẫn' },
    ma: { name: 'Ma Đạo', proc: { lifesteal: 0.12 }, procText: 'hút máu mạnh' },
    phat: { name: 'Phật Quang', proc: { guard: 0.3, lifesteal: 0.05 }, procText: 'hộ thuẫn và hồi máu' },
    long: { name: 'Long Uy', proc: { knock: 50 }, procText: 'đánh bật lùi' }
};
const ACTION_SET_TIERS = [
    { n: 2, dmg: 0.06, cd: 1 }, { n: 3, dmg: 0.1, cd: 0.92 }, { n: 4, dmg: 0.15, cd: 0.88, proc: true }
];
const ACTION_ELEMENT_LINK = [{ n: 2, dmg: 0.03 }, { n: 3, dmg: 0.06, status: true }, { n: 4, dmg: 0.09, status: true }];
const ACTION_PATH_LINK_QI = 0.05;
const ACTION_PATH_LINK_QI_MIN = 0.85;
const ACTION_SINH_LINK = 0.03;
const ACTION_SINH_LINK_MAX = 0.09;
const ACTION_ULT_LINK = [{ n: 2, dmg: 0.2, cd: 1 }, { n: 3, dmg: 0.35, cd: 0.85 }];
/* Mức liên kết trung bình đã tính vào mốc cân bằng (bảng mô phỏng không đếm liên kết) */
const ACTION_LINK_EXPECTED = 1.08;

/* ---------- liên kích: chiêu A rồi chiêu B trong cửa sổ ngắn ---------- */
const ACTION_COMBO_WINDOW = 2.5;
const ACTION_COMBOS = [
    { id: 'bang_loi', name: 'Băng Lôi Phá', a: d => asDefFreezes(d), b: d => asHasEl(d, 'Kim') && ['chain', 'bolt', 'rain', 'beam'].includes(d.type), power: 1.5, add: { stun: 0.3, stunChance: 1 } },
    { id: 'hap_bao', name: 'Hấp Bạo Liên Hoàn', a: d => d.type === 'vortex' || (d.type === 'trap' && !!(d.params || {}).root), b: d => ['blast', 'nova', 'rain', 'wave'].includes(d.type), power: 1.4, area: 1.2 },
    { id: 'dot_tram', name: 'Đột Trảm', a: d => d.type === 'dash', b: d => d.cat === 'vo' || ['blast', 'bolt', 'wave', 'fan'].includes(d.type), power: 1.6, add: { crit: true } },
    { id: 'phong_hoa', name: 'Phong Hỏa Liêu Nguyên', a: d => asHasEl(d, 'Hỏa'), b: d => asHasEl(d, 'Mộc') && (d.power || 0) > 0, power: 1.2, area: 1.3, add: { burn: 0.3, burnDur: 3 } },
    { id: 'hop_kich', name: 'Thiên Địa Hợp Kích', a: d => (d.power || 0) > 0, b: d => d.cat === 'U', power: 1.3 },
    { id: 'phan_kich', name: 'Hộ Thể Phản Kích', a: d => ['shield', 'buff', 'heal'].includes(d.type), b: d => (d.power || 0) > 0, power: 1.25 },
    { id: 'tuong_sinh', name: 'Tương Sinh Kích', a: () => true, b: (d, a) => (d.power || 0) > 0 && asElements(a).some(x => asElements(d).includes(ACTION_ELEMENT_GEN[x])), power: 1.2 }
];

/* ---------- Hư Vô chi lực: mỗi món là một chiêu bất kỳ trong kho, mạnh hơn Thần thánh, đủ ngũ hành, thêm hiệu ứng phụ ---------- */
const ACTION_HU_VO_SELF = 'chung_nguyen_luc';
const ACTION_HU_VO_RARITY = 5;
const ACTION_HU_VO_POWER = 1.2;
const ACTION_HU_VO_AREA = 1.15;
const ACTION_HU_VO_COUNT = 1;
const ACTION_HU_VO_RIDER_COUNT = [2, 3];
const ACTION_HU_VO_RIDERS = {
    chain: { label: 'Liên tỏa', add: { chainJumps: 2, chainRange: 240 } },
    sunder: { label: 'Phá giáp', add: { sunder: [0.15, 3] } },
    root: { label: 'Định thân', add: { root: 0.6 } },
    pierce: { label: 'Xuyên thấu', add: { pierce: 3 } },
    leech: { label: 'Hấp huyết', add: { lifesteal: 0.12 } },
    shock: { label: 'Chấn hồn', add: { stun: 0.5, stunChance: 0.5 } }
};
/* Hai chiêu Hư Vô nối nhau: Hư Vô Quy Nhất — mỗi nhịp liền mạch mạnh thêm, tối đa ACTION_HU_VO_CHAIN_MAX nhịp */
const ACTION_HU_VO_COMBO = {
    id: 'hu_vo', name: 'Hư Vô Quy Nhất', huVo: true, a: d => !!d.huVo, b: d => !!d.huVo, power: 1.5, area: 1.3,
    add: { chainJumps: 3, chainRange: 300, sunder: [0.2, 4], stun: 0.4, stunChance: 0.6 }
};
const ACTION_HU_VO_CHAIN_STEP = 0.15;
const ACTION_HU_VO_CHAIN_MAX = 4;
const ACTION_HU_VO_COLOR = '#b388ff';

function actionHuVoPool() {
    const cats = ACTION_CATEGORIES.map(c => c.id).concat(ACTION_ULT_CAT.id);
    return Object.keys(ACTION_LB_DESIGN).filter(id => id !== ACTION_HU_VO_SELF && cats.includes(asDesignOf(id).cat) && (typeof LINH_BAO_MAP === 'undefined' || LINH_BAO_MAP[id]));
}
function actionHuVoRollRiders() {
    const [lo, hi] = ACTION_HU_VO_RIDER_COUNT;
    const n = lo + Math.floor(Math.random() * (hi - lo + 1));
    return Object.keys(ACTION_HU_VO_RIDERS).sort(() => Math.random() - 0.5).slice(0, n);
}
function actionHuVoRiders(item) {
    return (item && Array.isArray(item.huVoRiders) ? item.huVoRiders : []).filter(k => ACTION_HU_VO_RIDERS[k]);
}
function asHuVoParams(p, item) {
    ACTION_RARITY_COUNT_KEYS.forEach(k => { if (typeof p[k] === 'number') p[k] += ACTION_HU_VO_COUNT; });
    ACTION_RARITY_AREA_KEYS.forEach(k => { if (typeof p[k] === 'number') p[k] *= ACTION_HU_VO_AREA; });
    actionHuVoRiders(item).forEach(k => asAddParams(p, ACTION_HU_VO_RIDERS[k].add));
    return p;
}

/* Liên kích Hư Vô: lực theo nhịp liền mạch, ngũ sắc tỏa vòng, lôi quang nối tới kẻ địch gần */
function asHuVoCombo(ctx, caster, def, out) {
    const last = caster.asLast;
    const n = Math.min(ACTION_HU_VO_CHAIN_MAX, (last && last.def && last.def.combo === ACTION_HU_VO_COMBO.id ? (caster.asHuVoChain || 1) : 0) + 1);
    caster.asHuVoChain = n;
    const res = Object.assign({}, out, { power: (out.power || 0) * (1 + ACTION_HU_VO_CHAIN_STEP * (n - 1)) });
    const F = asFxApi(ctx);
    const x = caster.x, y = caster.y;
    if (F && typeof F.number === 'function') F.number(x, y - (caster.r || 18) - 34, `🌌 ${ACTION_HU_VO_COMBO.name}${n > 1 ? ` ×${n}` : ''}`, 'combo');
    asSpawnFx(ctx, 'sword_burst', x, y, { element: def.element, tier: n });
    asSpawnFx(ctx, 'levelup', x, y, { color: ACTION_HU_VO_COLOR });
    ACTION_ELEMENTS.forEach((el, i) => asSpawnFx(ctx, 'ring', x, y, { color: ACTION_ELEMENT_TINT[el], from: 12, radius: 90 + i * 30 + n * 12, duration: 0.55 + i * 0.08, width: 4, flat: true }));
    const foes = asEnemiesOf(caster, ctx).filter(asAlive).sort((a, b) => asDist(a.x, a.y, x, y) - asDist(b.x, b.y, x, y)).slice(0, ACTION_ELEMENTS.length);
    foes.forEach((e, i) => asSpawnFx(ctx, 'lightning_chain', x, y, { points: [{ x, y: y - 20 }, { x: e.x, y: e.y }], color: ACTION_ELEMENT_TINT[ACTION_ELEMENTS[i]], width: 3, duration: 0.35 }));
    asShake(ctx, 5 + n * 2);
    return res;
}

/* ---------- hợp chiêu (Alt + phím): hai chiêu liên kết hợp thành một chiêu mới ---------- */
const ACTION_FUSE_MAX_PAIRS = 2;
const ACTION_FUSE_POWER = 1.8;
const ACTION_FUSE_QI = 1.5;
const ACTION_FUSE_QI_CAP = 95;
const ACTION_FUSE_MAIN_SHARE = 0.85;
const ACTION_FUSE_POSE = 'twin_palm';
const ACTION_FUSE_DOMINANCE = ['beam', 'rain', 'vortex', 'swarm', 'chain', 'nova', 'fan', 'blast', 'wave', 'bolt', 'summon', 'orbit', 'trap', 'dash', 'shield', 'heal', 'buff'];
const ACTION_FUSE_EL_WORD = { 'Kim': 'Lôi', 'Mộc': 'Phong', 'Thủy': 'Băng', 'Hỏa': 'Hỏa', 'Thổ': 'Nham' };
const ACTION_FUSE_NOUN = {
    bolt: 'Thương', beam: 'Quang', fan: 'Vũ', chain: 'Tỏa', swarm: 'Triều', blast: 'Bạo', rain: 'Vân', vortex: 'Toàn', nova: 'Luân',
    wave: 'Lãng', dash: 'Độn', trap: 'Trận', summon: 'Hồn', orbit: 'Hoàn', shield: 'Giáp', heal: 'Xuân', buff: 'Ca'
};
const ACTION_FUSE_SUFFIX = { dash: 'Tập', vortex: 'Phệ', chain: 'Phá', nova: 'Chấn', blast: 'Phá', rain: 'Lạc', fan: 'Tán', swarm: 'Phi', bolt: 'Xuyên', beam: 'Diệt', wave: 'Cuộn', trap: 'Khốn', summon: 'Linh', orbit: 'Hộ', shield: 'Thủ', heal: 'Sinh', buff: 'Thăng' };

/* ---------- khắc chế giữa hai chiêu chạm nhau ---------- */
const ACTION_CLASH_WIN_BASE = 0.2;
const ACTION_CLASH_WIN_SPAN = 0.4;
const ACTION_CLASH_FIVE_KEEP = 0.5;
const ACTION_CLASH_BOSS_KEEP = 0.6;
const ACTION_CLASH_EMPOWER = 0.12;
const ACTION_CLASH_EMPOWER_MAX = 0.36;

/* ---------- mở bậc và ô ---------- */
const ACTION_ULT_POWER = 1.8;
const ACTION_ULT_CD = 50;
const ACTION_ULT_CD_RANGE = [35, 60];
const ACTION_MASTERY_PER_CAST = 0.05;
const ACTION_PICK_UP_BAND = 0.1;

/* ---------- thanh kỹ năng = trận pháp bảo: ô 1-5 theo loại chiêu, ô sau là tâm pháp, R là Tuyệt kỹ ---------- */
function actionRealm() { return (typeof state !== 'undefined' && state && state.realmIndex) || 0; }

function ensureActionSkills() {
    if (typeof state === 'undefined' || !state) return null;
    let s = state.actionSkills;
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = state.actionSkills = {};
    ACTION_LEGACY_KEYS.forEach(k => { delete s[k]; });
    if (s.ult === undefined) s.ult = s.relic ? `relic:${s.relic}` : null;
    if (s.ult && !asUltRef(s.ult)) s.ult = null;
    s.relic = s.ult && s.ult.startsWith('relic:') ? s.ult.slice(6) : null;
    if (!Array.isArray(s.pairs)) s.pairs = [];
    s.pairs = s.pairs.filter(pr => Array.isArray(pr) && pr.length === 2 && pr.every(i => Number.isInteger(i) && i >= 0 && i < ACTION_ACTIVE_SLOTS) && pr[0] !== pr[1]).slice(0, ACTION_FUSE_MAX_PAIRS);
    if (!s.boardFixed || s.boardFixed !== actionRealm() || !s.tamPhapSlots) { actionFixBoard(); s.boardFixed = actionRealm(); s.tamPhapSlots = true; s.tamSig = null; }
    actionSyncTamPhap();
    if (!s.relicPerBattle) {
        actionRefillRelics();
        asRelicItems().forEach(it => { const d = ACTION_RELIC_DESIGN[it.name]; if (d) it.effect = `${d.effect} ${asRelicMax(it)} lần mỗi trận, chỉ dùng khi đánh Boss.`; });
        s.relicPerBattle = true;
    }
    return s;
}

function asBoardItems() {
    if (typeof state === 'undefined' || !state || typeof boardItems !== 'function') return [];
    return boardItems();
}

function asLbBase(item) { return typeof lbDefOf === 'function' ? lbDefOf(item) : item; }
function asLbEffects(item) { return typeof lbEffectList === 'function' ? lbEffectList(item) : (item.effects || []); }
function asLbGrade(item) { return typeof lbGradeOf === 'function' ? lbGradeOf(item) : Math.max(0, item.grade || 0); }
function asLbLevel(item) { return typeof lbLevelOf === 'function' ? lbLevelOf(item) : Math.max(1, item.level || 1); }
function asLbAoe(item) { return asLbBase(item).target === 'aoe'; }
function asLbPath(item) { return typeof lbPathOf === 'function' ? lbPathOf(item) : asLbBase(item).path || null; }
function asLbMag(item, action) { return asLbEffects(item).filter(e => e.action === action).reduce((sum, e) => sum + (e.magnitude || 0), 0); }
function asLbGems(item) { return typeof lbGemMods === 'function' ? lbGemMods(item) : { powerMul: 1, cdMul: 1, leech: 0, guard: 0 }; }
function asLbIcon(item) { return item.icon || (typeof lbItemIcon === 'function' ? lbItemIcon(item) : '⚜️'); }
function asLbBaseCd(item) { return item.cooldown || asLbBase(item).cooldown || 2.5; }
function asLbEffCd(item) { return typeof lbEffCooldown === 'function' ? lbEffCooldown(item) : asLbBaseCd(item); }
function asLbId(item) { return item ? (item.huVoFrom || item.linhBaoId || item.id) : null; }
function asDesignOf(id) {
    const d = ACTION_LB_DESIGN[id] || ACTION_LB_DESIGN.phi_kiem;
    return { cat: d[0], band: d[1], t: d[2], pose: d[3], pas: d[4], set: d[5], hold: d[6], p: d[7], fx: d[8] };
}
function asDesign(item) { return asDesignOf(asLbId(item)); }
function asLbCat(item) { return item ? asDesign(item).cat : null; }
function asLbBand(item) { return item ? asDesign(item).band : 0; }
function asLbRarity(item) { const r = item && item.rarity; return Number.isFinite(r) ? Math.max(0, Math.min(ACTION_RARITY.length - 1, Math.floor(r))) : 1; }

/* ---------- ngũ hành của chiêu: hệ gốc, độ hiếm càng cao càng thêm hệ theo vòng tương sinh ---------- */
function actionElementsFor(id, rarity) {
    const base = (typeof LINH_BAO_MAP !== 'undefined' && LINH_BAO_MAP[id] && LINH_BAO_MAP[id].element) || 'Kim';
    const n = ACTION_RARITY_EXTRA_ELEMENTS[Math.max(0, Math.min(ACTION_RARITY.length - 1, rarity | 0))] || 0;
    const out = [base];
    let cur = base;
    while (out.length < 1 + n) { cur = ACTION_ELEMENT_GEN[cur]; if (!out.includes(cur)) out.push(cur); }
    return out;
}
function asItemElements(item) {
    const els = Array.isArray(item.elements) ? item.elements.filter(e => ACTION_ELEMENTS.includes(e)) : [];
    return els.length ? [...new Set(els)] : actionElementsFor(asLbId(item), asLbRarity(item));
}
function asElements(def) {
    if (!def) return [];
    if (Array.isArray(def.elements) && def.elements.length) return def.elements;
    return def.element ? [def.element] : [];
}
function asHasEl(def, el) { return asElements(def).includes(el); }
function asDefFreezes(def) { const p = def.params || {}; return asHasEl(def, 'Thủy') || !!p.slow || !!p.root; }
function asKhac(a, b) {
    if (typeof ELEMENT_MATRIX !== 'undefined' && ELEMENT_MATRIX[a]) return (ELEMENT_MATRIX[a][b] || 0) >= 20;
    return typeof ELEMENT_BEATS !== 'undefined' && ELEMENT_BEATS[a] === b;
}

/* ---------- độ hiếm, dải cảnh giới, lỗi thời ---------- */
function actionRarityName(item) { return ACTION_RARITY[asLbRarity(item)].name; }
function actionRarityColor(r) { return ACTION_RARITY[Math.max(0, Math.min(ACTION_RARITY.length - 1, Number(r) | 0))].color; }
function actionRollRarity(bonus = 0) {
    const luck = (typeof totalLuck === 'function' ? Math.max(0, totalLuck()) : 0) + Math.max(0, bonus);
    const w = ACTION_RARITY.map((r, i) => r.weight * Math.pow(1 + luck * ACTION_RARITY_LUCK_SHIFT, i));
    let x = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; }
    return 0;
}
function actionBandOfRealm(realm) {
    const i = ACTION_BANDS.findIndex(b => realm >= b.lo && realm <= b.hi);
    return i < 0 ? ACTION_BANDS.length - 1 : i;
}
function actionBandLabel(band) {
    const b = ACTION_BANDS[band] || ACTION_BANDS[0];
    const name = r => (typeof REALMS !== 'undefined' && REALMS[r]) || `cảnh giới ${r + 1}`;
    const from = name(b.lo), to = name(Math.min(b.hi, 31));
    return `${b.name} (${from === to ? from : `${from} – ${to}`})`;
}
function actionFalloff(item, realm = actionRealm()) {
    if (item && (item.huVo || asDoiOpen(item, realm))) return 1;
    if (asIsTam(item) || asIsFlex(item)) return 1;
    const b = ACTION_BANDS[asLbBand(item)] || ACTION_BANDS[0];
    if (realm <= b.hi) return 1;
    return Math.max(ACTION_FALLOFF_FLOOR, 1 - ACTION_FALLOFF_STEP * (realm - b.hi));
}
function actionCatLabel(id) {
    const d = asDesignOf(id);
    if (d.cat === 'tam') return ACTION_TAM_CAT.name;
    return d.cat === 'U' ? ACTION_ULT_CAT.name : (ACTION_CATEGORIES[ACTION_CAT_INDEX[d.cat]] || ACTION_CATEGORIES[0]).name;
}
function asIsFlex(item) { return !!item && (item.linhBaoId === ACTION_FLEX_LB || asLbId(item) === ACTION_FLEX_LB); }
function asIsTam(item) { return !!item && asLbCat(item) === 'tam'; }
/* Ô ◇ chỉ chạy Tâm pháp, hoặc Chung Nguyên Chí Lực */
function asPassiveOk(item) { return asIsTam(item) || asIsFlex(item); }
function asSlotKind(slot) {
    if (slot < 0) return 'ult';
    if (slot < ACTION_ACTIVE_SLOTS) return 'active';
    return slot < ACTION_ACTIVE_SLOTS + ACTION_PASSIVE_SLOTS ? 'passive' : 'reserve';
}
function asDoiOpen(item, realm = actionRealm()) { return !!(item && item.doi) && realm >= ACTION_DOI_REALM; }
function asBandOpen(item, realm = actionRealm()) { return asDoiOpen(item, realm) || realm >= (ACTION_BANDS[asLbBand(item)] || ACTION_BANDS[0]).lo; }

function asSlotLayout() {
    const items = asBoardItems();
    return {
        active: Array.from({ length: ACTION_ACTIVE_SLOTS }, (_, i) => items[i] || null),
        passive: Array.from({ length: ACTION_PASSIVE_SLOTS }, (_, i) => items[ACTION_ACTIVE_SLOTS + i] || null),
        size: items.length
    };
}

/* Lực so với mốc cân bằng: đúng giai cảnh giới, thành thạo một nửa, không ngọc, độ hiếm Hiếm, liên kết trung bình = actionGradeScale */
function asLbScale(item, realm) {
    const ref = actionGradeScale(realm) / ACTION_LINK_EXPECTED;
    if (typeof lbPowerScale !== 'function' || typeof LB_GRADE_POWER === 'undefined' || typeof maxLinhBaoGradeForRealm !== 'function') return ref;
    const realmPower = (LB_GRADE_POWER[maxLinhBaoGradeForRealm(realm)] || 1) * ACTION_LB_REF_MASTERY;
    return ref * lbPowerScale(item) * asLbGems(item).powerMul / realmPower * (item.huVo ? ACTION_HU_VO_POWER : 1);
}

function asSupportRatio(item, key) {
    const src = ACTION_LB_SUPPORT_SOURCE[key];
    if (!src) return 1;
    const mag = src.reduce((sum, a) => sum + asLbMag(item, a), 0);
    if (!mag) return 1;
    return Math.max(ACTION_LB_SUPPORT_CLAMP[0], Math.min(ACTION_LB_SUPPORT_CLAMP[1], mag / ACTION_LB_SUPPORT_REF[key]));
}

function asAddParams(p, add) {
    Object.keys(add || {}).forEach(k => {
        const v = add[k];
        if (Array.isArray(v)) p[k] = p[k] ? p[k].map((x, i) => Math.max(x, v[i])) : v.slice();
        else if (typeof v === 'number') p[k] = k === 'pierce' || k === 'knock' || k === 'guard' ? (p[k] || 0) + v : Math.max(p[k] || 0, v);
        else p[k] = v;
    });
    return p;
}

/* Tham số chiêu: mẫu + tham số thiết kế + hiệu ứng pháp bảo + độ hiếm + ngọc */
function asLbParams(item, t, design, quality, rarity, elements) {
    const p = Object.assign(JSON.parse(JSON.stringify(t.params || {})), JSON.parse(JSON.stringify(design.p || {})));
    const burn = asLbMag(item, 'burn'), freeze = asLbMag(item, 'freeze'), stun = asLbMag(item, 'stun'), steal = asLbMag(item, 'lifesteal');
    if (burn && !p.burn) { p.burn = Math.min(ACTION_LB_BURN_CAP, burn * ACTION_LB_BURN_SHARE); p.burnDur = p.burnDur || 3; }
    if (freeze && !p.slow && !p.root) p.slow = [ACTION_LB_FREEZE_SLOW, Math.min(ACTION_LB_FREEZE_MAX, freeze)];
    if (stun && !p.stun) { p.stun = Math.min(ACTION_LB_STUN_MAX, stun * ACTION_LB_STUN_SHARE); if (p.stunChance == null) p.stunChance = ACTION_LB_STUN_CHANCE; }
    const leech = (p.lifesteal || 0) + steal + asLbGems(item).leech;
    if (leech) p.lifesteal = Math.min(ACTION_LB_LEECH_CAP, leech);
    const extra = Math.floor(rarity / 2);
    ACTION_RARITY_COUNT_KEYS.forEach(k => { if (typeof p[k] === 'number' && extra) p[k] += extra; });
    ACTION_RARITY_AREA_KEYS.forEach(k => { if (typeof p[k] === 'number') p[k] *= 1 + ACTION_RARITY_AREA_STEP * rarity; });
    if (rarity >= ACTION_RARITY_STATUS_FROM) elements.forEach(el => asAddParams(p, ACTION_ELEMENT_STATUS[el]));
    if (item.huVo) asHuVoParams(p, item);
    Object.keys(ACTION_SUPPORT_CAPS).forEach(k => {
        if (typeof p[k] === 'number') p[k] = Math.min(ACTION_SUPPORT_CAPS[k], p[k] * quality * asSupportRatio(item, k));
    });
    return p;
}

const AS_LB_CACHE = new Map();
const ACTION_CDR_MAX = 0.6;

function asCdrMul(unit) {
    return 1 - Math.min(ACTION_CDR_MAX, Math.max(0, (unit && unit.cdr) || 0));
}

function actionLbTemplates(item) {
    if (!item) return null;
    const d = asDesign(item);
    return { active: d.t, passive: d.pas };
}

function asLbDmgType(item) {
    const own = typeof lbDmgTypeOf === 'function' ? lbDmgTypeOf(item) : null;
    if (own) return own;
    return typeof pathRole === 'function' && typeof state !== 'undefined' && state ? pathRole(state.daoPath).dmg : 'phys';
}

/* ---------- liên kết: bộ, ngũ hành, hệ phái, cặp tương sinh của mọi chiêu đang dùng ---------- */
let AS_LINK_CACHE = { sig: null, state: null };

function asEquippedItems() {
    const lay = asSlotLayout();
    const open = Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, lay.size - ACTION_ACTIVE_SLOTS));
    const list = [...lay.active, ...lay.passive.slice(0, open)].filter(Boolean);
    const ult = actionUltItem();
    if (ult && !list.includes(ult)) list.push(ult);
    return list;
}

function actionLinkState() {
    const items = asEquippedItems();
    const s = typeof state !== 'undefined' && state ? state.actionSkills : null;
    const relic = s && s.ult && s.ult.startsWith('relic:') ? ACTION_RELIC_DESIGN[s.ult.slice(6)] : null;
    const sig = items.map(it => `${it.uid}:${asLbId(it)}:${asLbPath(it) || ''}:${asLbRarity(it)}:${asItemElements(it).join('')}`).join('|') + (relic ? `|r:${s.ult}` : '');
    if (AS_LINK_CACHE.sig === sig) return AS_LINK_CACHE.state;
    const sets = {}, elements = {}, paths = {};
    items.forEach(it => {
        const d = asDesign(it);
        sets[d.set] = (sets[d.set] || 0) + 1;
        asItemElements(it).forEach(e => { elements[e] = (elements[e] || 0) + 1; });
        const path = asLbPath(it);
        if (path) paths[path] = (paths[path] || 0) + 1;
    });
    if (relic) {
        sets[relic.set] = (sets[relic.set] || 0) + 1;
        relic.elements.forEach(e => { elements[e] = (elements[e] || 0) + 1; });
    }
    const present = Object.keys(elements);
    const sinh = present.filter(e => present.includes(ACTION_ELEMENT_GEN[e])).length;
    const st = { sets, elements, paths, sinh, sinhBonus: Math.min(ACTION_SINH_LINK_MAX, sinh * ACTION_SINH_LINK) };
    AS_LINK_CACHE = { sig, state: st };
    return st;
}

function asTierFor(list, n) {
    let best = null;
    list.forEach(t => { if (n >= t.n) best = t; });
    return best;
}

/* Thưởng liên kết cho một chiêu: sát thương, hồi chiêu, linh lực, hiệu ứng bộ */
function asLinkBonus(set, elements, path, isUlt) {
    const L = actionLinkState();
    const st = asTierFor(ACTION_SET_TIERS, L.sets[set] || 0);
    let dmg = 1 + (st ? st.dmg : 0) + L.sinhBonus;
    let cd = st ? st.cd : 1;
    const add = {};
    elements.forEach(e => {
        const et = asTierFor(ACTION_ELEMENT_LINK, L.elements[e] || 0);
        if (et) { dmg += et.dmg / elements.length; if (et.status) asAddParams(add, ACTION_ELEMENT_STATUS[e]); }
    });
    if (st && st.proc && ACTION_SETS[set]) asAddParams(add, ACTION_SETS[set].proc);
    const pn = path ? (L.paths[path] || 0) : 0;
    const qi = Math.max(ACTION_PATH_LINK_QI_MIN, 1 - ACTION_PATH_LINK_QI * Math.max(0, pn - 1));
    if (isUlt) {
        const ut = asTierFor(ACTION_ULT_LINK, (L.sets[set] || 0) - 1);
        if (ut) { dmg += ut.dmg; cd *= ut.cd; }
    }
    return { dmg, cd, qi, add };
}

/* ---------- mỗi pháp bảo một chiêu thiết kế sẵn ---------- */
function actionLbSkill(item, kind, realm = actionRealm()) {
    if (!item) return null;
    const design = asDesign(item);
    const flex = asIsFlex(item);
    const ult = flex ? kind === 'ult' : design.cat === 'U' && kind !== 'passive';
    if (design.cat === 'tam' && kind !== 'passive') return null;
    const mode = kind === 'passive' ? 'passive' : ult ? 'ult' : 'active';
    const gems = asLbGems(item);
    const rarity = asLbRarity(item);
    const elements = asItemElements(item);
    const L = actionLinkState();
    const key = [item.uid || item.name, asLbId(item), item.huVo ? 'hv' : '', item.doi ? 'doi' : '', asLbGrade(item), asLbLevel(item).toFixed(2), gems.powerMul, gems.cdMul, gems.leech, gems.guard, realm, mode, rarity, elements.join(''),
        AS_LINK_CACHE.sig, typeof state !== 'undefined' && state ? state.daoPath : ''].join('|');
    const hit = AS_LB_CACHE.get(key);
    if (hit) return hit;
    const t = mode === 'passive' ? ACTION_PASSIVE_MAP[design.pas] : ACTION_SKILL_MAP[design.t];
    if (!t) return null;
    const falloff = actionFalloff(item, realm);
    const rar = ACTION_RARITY[rarity];
    const link = asLinkBonus(design.set, elements, asLbPath(item), ult);
    const scale = asLbScale(item, realm);
    const quality = Math.max(ACTION_LB_QUALITY_CLAMP[0], Math.min(ACTION_LB_QUALITY_CLAMP[1], scale * ACTION_LINK_EXPECTED / actionGradeScale(realm)));
    const baseCd = asLbBaseCd(item), effCd = asLbEffCd(item);
    const dmg = asLbMag(item, 'damage') + asLbMag(item, 'burn') * ACTION_LB_BURN_WEIGHT;
    const ref = asLbAoe(item) ? ACTION_LB_REF_DPS_AOE : ACTION_LB_REF_DPS;
    const k = dmg > 0 ? Math.max(ACTION_LB_DPS_CLAMP[0], Math.min(ACTION_LB_DPS_CLAMP[1], dmg / baseCd / ref)) : ACTION_LB_DPS_CLAMP[0];
    const mul = rar.power * falloff * link.dmg;
    const grade = asLbGrade(item);
    const params = asAddParams(asLbParams(item, t, design, quality, rarity, elements), link.add);
    const guard = gems.guard + (params.guard || 0);
    delete params.guard;
    const def = {
        id: `lb:${item.uid || item.name}`, uid: item.uid || null, name: item.name, icon: asLbIcon(item), slotKind: mode,
        cat: design.cat, band: design.band, rarity, rarityName: rar.name, color: rar.color, set: design.set, pose: design.pose,
        element: elements[0], elements, tier: t.tier, path: asLbPath(item), tags: t.tags, fx: design.fx || t.fx,
        template: t.id, templateName: t.name, scale, quality, falloff, grade, level: asLbLevel(item), guard, dmgType: asLbDmgType(item), huVo: !!item.huVo,
        linkMul: link.dmg, params, desc: asLbBase(item).desc || t.desc
    };
    if (mode === 'passive') {
        /* Tâm pháp hồi linh lực không đánh ai: bỏ các hiệu ứng mà độ hiếm và ngũ hành cộng thêm */
        if (ACTION_PASSIVE_LINH.includes(t.kind)) Object.keys(params).forEach(k => { if (!(k in t.params)) delete params[k]; });
        const stage = design.cat === 'tam' ? asTamStage(item, realm) : 0;
        if (stage) Object.assign(def, { tamTier: design.band + 1, tamTierName: ACTION_TAM_TIERS[design.band] || '', tamStage: stage, quest: !!item.quest });
        Object.assign(def, { kind: t.kind, power: t.power * k * mul * (flex ? ACTION_FLEX_PASSIVE_POWER : 1) * (stage ? 1 + ACTION_TAM_STAGE_POWER * (stage - 1) : 1), interval: Math.max(ACTION_LB_MIN_INTERVAL, t.interval * effCd / baseCd * link.cd), qi: 0 });
    } else if (mode === 'ult') {
        def.type = t.type;
        def.power = t.power * ACTION_ULT_POWER * k * mul;
        def.cooldown = Math.max(ACTION_ULT_CD_RANGE[0], Math.min(ACTION_ULT_CD_RANGE[1], ACTION_ULT_CD * effCd / baseCd * link.cd));
        def.qi = 0;
        def.hold = null;
    } else {
        const stretch = ACTION_PERSIST_TYPES.includes(t.type) ? Math.max(1, t.cooldown / baseCd) : 1;
        def.type = t.type;
        def.power = t.power * (baseCd * stretch / t.cooldown) * k * mul;
        def.cooldown = Math.max(ACTION_LB_TYPE_MIN_CD[t.type] || ACTION_LB_MIN_CD, effCd * stretch * link.cd);
        def.qi = Math.min(ACTION_QI_CAP, Math.round(((ACTION_TYPE_QI[t.type] || 12) + def.power * ACTION_QI_PER_POWER) * (1 + grade * ACTION_LB_QI_GRADE) * link.qi));
        def.hold = design.hold || null;
    }
    if (AS_LB_CACHE.size > ACTION_LB_CACHE_MAX) AS_LB_CACHE.clear();
    AS_LB_CACHE.set(key, def);
    return def;
}

/* Kiểu giữ phím cho chiêu của quái: theo loại mẫu */
function asHoldHash(text) {
    let h = 7;
    for (const ch of String(text || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
}

function asHoldFor(t, grade, key) {
    const charge = ACTION_HOLD_CHARGE_TYPES.includes(t.type) && (t.type !== 'bolt' || t.path === 'kiem' || t.power >= ACTION_HOLD_HEAVY_BOLT);
    const channel = ACTION_HOLD_CHANNEL_TYPES.includes(t.type);
    if (!charge && !channel) return null;
    const h = asHoldHash(key);
    if (grade < ACTION_HOLD_MIN_GRADE && h % 2) return null;
    if (charge && channel) return (h >>> 3) % 2 ? 'charge' : 'channel';
    return charge ? 'charge' : 'channel';
}

function actionFoeHold(id) {
    const t = ACTION_SKILL_MAP[id];
    return t ? asHoldFor(t, ACTION_HOLD_MIN_GRADE, id) : null;
}

function actionSlotSkill(slot) {
    const lay = asSlotLayout();
    if (slot < ACTION_ACTIVE_SLOTS) return actionLbSkill(lay.active[slot], 'active');
    const i = slot - ACTION_ACTIVE_SLOTS;
    if (i >= Math.min(ACTION_PASSIVE_SLOTS, lay.size - ACTION_ACTIVE_SLOTS)) return null;
    return asPassiveOk(lay.passive[i]) ? actionLbSkill(lay.passive[i], 'passive') : null;
}

function actionActiveTemplates() {
    return asSlotLayout().active.map(it => it && actionLbSkill(it, 'active')).filter(Boolean).map(d => d.template);
}

/* ---------- gắn pháp bảo: ô 1-5 đúng loại, ô ◇ chỉ Tâm pháp, Tuyệt kỹ vào R; Chung Nguyên Chí Lực vào mọi ô ---------- */
function asBattleLocked() {
    return (typeof ActionArena !== 'undefined' && ActionArena.running) || (typeof window !== 'undefined' && !!window._battleActive);
}

function actionCanEquip(slot, item, realm = actionRealm()) {
    if (!item) return { ok: true };
    if (typeof canUseLinhBaoGrade === 'function' && !canUseLinhBaoGrade(asLbGrade(item))) return { ok: false, msg: `Cảnh giới chưa đủ để điều khiển ${item.name}.` };
    if (!asBandOpen(item, realm)) return { ok: false, msg: `${item.name} luyện cho ${actionBandLabel(asLbBand(item))}, cảnh giới ngươi chưa tới.` };
    if (asIsFlex(item)) return { ok: true };
    const cat = asLbCat(item);
    const kind = asSlotKind(slot);
    if (kind === 'active') {
        const want = ACTION_CATEGORIES[slot];
        if (cat === 'U') return { ok: false, msg: `${item.name} là Tuyệt kỹ, chỉ đặt vào ô R.` };
        if (cat === 'tam') return { ok: false, msg: `${item.name} là Tâm pháp, chỉ đặt vào ô ◇.` };
        if (cat !== want.id) return { ok: false, msg: `${item.name} thuộc ${actionCatLabel(asLbId(item))}, ô ${slot + 1} chỉ nhận ${want.name}.` };
    } else if (kind === 'passive') {
        if (cat !== 'tam') return { ok: false, msg: `${item.name} thuộc ${actionCatLabel(asLbId(item))}, ô tâm pháp ◇ chỉ nhận Tâm pháp.` };
        const k = slot - ACTION_ACTIVE_SLOTS;
        if (asLbBand(item) !== k) return { ok: false, msg: `${item.name} là tâm pháp ◇${asLbBand(item) + 1} · ${ACTION_TAM_TIERS[asLbBand(item)]}, ô ◇${k + 1} chỉ nhận tâm pháp ${ACTION_TAM_TIERS[k]}.` };
    } else if (kind === 'ult') {
        if (cat !== 'U') return { ok: false, msg: `${item.name} không phải Tuyệt kỹ, ô R chỉ nhận Tuyệt kỹ.` };
    }
    return { ok: true };
}

function actionEquip(slot, uid) {
    if (typeof state === 'undefined' || !state || typeof ensureBoardState !== 'function') return false;
    if (asBattleLocked()) { log('🔒 Đang giao chiến — không thể sắp trận.'); return false; }
    ensureBoardState();
    if (slot < 0 || slot >= state.board.length) return false;
    if (!uid) { state.board[slot] = null; if (typeof renderAll === 'function') renderAll(); return true; }
    const it = asFindLb(uid);
    if (!it) return false;
    const check = actionCanEquip(slot, it);
    if (!check.ok) { log(`⚠️ ${check.msg}`); return false; }
    const prev = state.board.indexOf(uid);
    if (prev >= 0) {
        const other = asFindLb(state.board[slot]);
        if (other && !actionCanEquip(prev, other).ok) state.board[prev] = null;
        else state.board[prev] = state.board[slot];
    }
    state.board[slot] = uid;
    const s = ensureActionSkills();
    if (s && s.ult === `lb:${uid}`) s.ult = null;
    log(`⚜️ ${it.name} vào ${slot < ACTION_ACTIVE_SLOTS ? `ô ${slot + 1} · ${ACTION_CATEGORIES[slot].name}` : `ô ◇${slot - ACTION_ACTIVE_SLOTS + 1} · ${ACTION_TAM_TIERS[slot - ACTION_ACTIVE_SLOTS] || 'Tâm pháp'}`}.`);
    if (typeof renderAll === 'function') renderAll();
    return true;
}

/* Pháp bảo trong túi hoặc tâm pháp đã lĩnh ngộ (không nằm trong túi) */
function asFindLb(uid) {
    if (!uid || typeof state === 'undefined' || !state) return null;
    const it = typeof lbFindItem === 'function' ? lbFindItem(uid) : (state.inventory || []).find(x => x && x.uid === uid);
    return it && it.type === 'linhbao' ? it : null;
}

/* Bấm pháp bảo: Tuyệt kỹ vào R, Tâm pháp vào đúng ô ◇ theo tier của nó, chiêu thường vào ô đúng loại */
function actionAutoEquip(uid) {
    if (typeof ensureBoardState === 'function') ensureBoardState();
    const it = asFindLb(uid);
    if (!it) return false;
    if (asLbCat(it) === 'U') return actionEquipUlt(`lb:${uid}`);
    if (asIsTam(it)) {
        const k = asLbBand(it);
        const slot = ACTION_ACTIVE_SLOTS + k;
        if (k >= ACTION_PASSIVE_SLOTS || slot >= state.board.length) { log(`⚠️ Ô ◇${k + 1} · ${ACTION_TAM_TIERS[k] || ''} chưa mở cho ${it.name}.`); return false; }
        return actionEquip(slot, uid);
    }
    return actionEquip(ACTION_CAT_INDEX[asLbCat(it)], uid);
}

/* Save cũ: pháp bảo sai loại về đúng ô của loại nó (ô đó còn trống) hoặc về túi; Tuyệt kỹ lên R; ô ◇ chỉ giữ Tâm pháp. Không bao giờ xóa đồ */
function actionFixBoard() {
    if (typeof state === 'undefined' || !state || !Array.isArray(state.board) || typeof ensureBoardState !== 'function') return;
    ensureBoardState();
    const s = state.actionSkills || (state.actionSkills = {});
    const find = uid => asFindLb(uid);
    const moved = [];
    for (let i = 0; i < state.board.length; i++) {
        const it = find(state.board[i]);
        if (!it || actionCanEquip(i, it).ok) continue;
        state.board[i] = null;
        moved.push({ it, from: i });
    }
    const openPassive = Math.min(ACTION_PASSIVE_SLOTS, state.board.length - ACTION_ACTIVE_SLOTS);
    moved.forEach(({ it, from }) => {
        const cat = asLbCat(it);
        const home = ACTION_CAT_INDEX[cat];
        if (cat === 'U' && !s.ult && asBandOpen(it)) { s.ult = `lb:${it.uid}`; log(`🎴 ${it.name} là Tuyệt kỹ — chuyển sang ô R.`); return; }
        if (home != null && !state.board[home] && actionCanEquip(home, it).ok) { state.board[home] = it.uid; log(`🎴 ${it.name} chuyển sang ô ${home + 1} · ${ACTION_CATEGORIES[home].name}.`); return; }
        if (cat === 'tam') {
            for (let k = 0; k < openPassive; k++) {
                const slot = ACTION_ACTIVE_SLOTS + k;
                if (!state.board[slot] && actionCanEquip(slot, it).ok) { state.board[slot] = it.uid; log(`🎴 ${it.name} chuyển sang ô tâm pháp ${k + 1}.`); return; }
            }
        }
        if (asSlotKind(from) === 'passive' && cat !== 'tam') { log(`🎴 Ô tâm pháp ◇ giờ chỉ nhận Tâm pháp — ${it.name} (${actionCatLabel(asLbId(it))}) đã cất về túi, không mất gì.`); return; }
        log(`🎴 ${it.name} không hợp ô ${from + 1}${asBandOpen(it) ? '' : ' (chưa tới dải cảnh giới của nó)'}, đã cất về túi.`);
    });
}

/* ---------- Tuyệt kỹ (R): pháp bảo tuyệt kỹ hoặc Thánh bảo của Thánh Nhân ---------- */
function asRelicItems() {
    if (typeof state === 'undefined' || !state || !Array.isArray(state.inventory)) return [];
    return state.inventory.filter(it => it && it.type === 'relic');
}
function asRelicItem(name) { return asRelicItems().find(it => it.name === name) || null; }
function asRelicSaint(item) {
    return typeof SAINTS !== 'undefined' && Array.isArray(SAINTS) ? SAINTS.find(s => s && s.drop && s.drop.name === item.name) || null : null;
}
function asRelicRealm(item) {
    const saint = asRelicSaint(item);
    return Math.max(saint ? saint.realm : (item.realm || 0), actionRealm());
}
/* Số lượt mỗi trận: theo Thánh bảo gốc của Thánh Nhân; uses là lượt còn lại của trận này */
function asRelicMax(item) {
    const saint = asRelicSaint(item);
    const fromSaint = saint && saint.drop && saint.drop.uses;
    if (!(item.maxUses > 0)) item.maxUses = fromSaint || (item.uses > 0 ? item.uses : ACTION_RELIC_CHARGES[0]);
    if (fromSaint && item.maxUses !== fromSaint) item.maxUses = fromSaint;
    return item.maxUses;
}
function asRelicCharges(item) {
    const max = asRelicMax(item);
    if (!Number.isFinite(item.uses) || item.uses < 0 || item.uses > max) item.uses = max;
    return item.uses;
}
function actionRefillRelics() {
    asRelicItems().forEach(it => { it.uses = asRelicMax(it); });
}

function asRelicTags(item) {
    const text = `${item.effect || ''} ${item.name || ''}`.toLowerCase();
    const tags = [];
    ACTION_RELIC_KEYWORDS.forEach(([re, t]) => { if (re.test(text)) tags.push(...t); });
    return tags.length ? tags : ['damage'];
}

/* Thánh bảo đi chung đường với Tuyệt kỹ: độ hiếm Thần thánh, thành thạo 100%, không lỗi thời; hiệu ứng riêng theo điển tích */
function actionRelicSkill(item) {
    if (!item) return null;
    const design = ACTION_RELIC_DESIGN[item.name];
    let best = design ? ACTION_SKILL_MAP[design.t] : null;
    if (!best) {
        const tags = asRelicTags(item);
        let bs = -Infinity;
        ACTION_SKILLS.filter(t => t.tier >= ACTION_RELIC_MIN_TIER).forEach(t => {
            const sc = (t.tags || []).filter(x => tags.includes(x)).length * ACTION_LB_TAG_WEIGHT + t.tier * ACTION_RELIC_TIER_WEIGHT;
            if (sc > bs) { bs = sc; best = t; }
        });
    }
    if (!best) return null;
    const realm = actionRealm();
    const top = ACTION_RARITY.length - 1;
    const elements = design ? design.elements.slice() : [best.element];
    const set = design ? design.set : 'phat';
    const link = asLinkBonus(set, elements, null, true);
    const p = asAddParams(JSON.parse(JSON.stringify(best.params || {})), link.add);
    const guard = p.guard || 0;
    delete p.guard;
    const saint = asRelicSaint(item);
    return {
        id: `relic:${item.name}`, name: item.name, icon: (design && design.icon) || item.icon || ACTION_RELIC_ICON, type: best.type, element: elements[0], elements, tier: best.tier,
        cat: 'U', slotKind: 'ult', rarity: top, rarityName: ACTION_RARITY[top].name, color: ACTION_RARITY[top].color, set, level: 100, relicFx: design ? design.fx : null,
        pose: design ? design.pose : 'summon', path: null, tags: best.tags, fx: best.fx, template: best.id, templateName: best.name, params: p, qi: 0, relic: true, guard,
        power: best.power * ACTION_ULT_POWER * ACTION_RARITY[top].power * link.dmg,
        cooldown: Math.max(ACTION_ULT_CD_RANGE[0], Math.min(ACTION_ULT_CD_RANGE[1], ACTION_ULT_CD * link.cd)),
        scale: actionGradeScale(realm) / ACTION_LINK_EXPECTED * ACTION_RELIC_MASTERY_MUL, falloff: 1, linkMul: link.dmg, saint: saint ? saint.name : null,
        desc: (design && design.effect) || item.effect || best.desc, dmgType: 'magic'
    };
}

function asUltRef(ref) {
    if (!ref || typeof ref !== 'string') return null;
    if (ref.startsWith('relic:')) return asRelicItem(ref.slice(6));
    if (ref.startsWith('lb:')) {
        const it = (typeof state !== 'undefined' && state && state.inventory || []).find(x => x && x.uid === ref.slice(3) && x.type === 'linhbao');
        return it && (asLbCat(it) === 'U' || asIsFlex(it)) ? it : null;
    }
    return null;
}

function actionUltItem() {
    const s = typeof state !== 'undefined' && state ? state.actionSkills : null;
    return s && s.ult && s.ult.startsWith('lb:') ? asUltRef(s.ult) : null;
}

/* Chiêu R là chiêu tự sáng, ghép từ mọi pháp bảo đang bày (sangchieu.js); s.ult chỉ còn là hạch tâm của nó */
function actionUltSkill() {
    return ensureActionSkills() ? sangDef() : null;
}

function actionEquipUlt(ref) {
    const s = ensureActionSkills();
    if (!s) return false;
    if (asBattleLocked()) { log('🔒 Đang giao chiến — không thể đổi Tuyệt kỹ.'); return false; }
    const it = ref ? asUltRef(ref) : null;
    if (ref && !it) return false;
    if (it && it.type === 'linhbao') {
        const check = actionCanEquip(-1, it);
        if (!check.ok) { log(`⚠️ ${check.msg}`); return false; }
        const at = state.board.indexOf(it.uid);
        if (at >= 0) state.board[at] = null;
    }
    const before = s.ult ? asUltRef(s.ult) : null;
    s.ult = ref || null;
    s.relic = s.ult && s.ult.startsWith('relic:') ? s.ult.slice(6) : null;
    if (it) log(`✦ ${it.name} làm hạch tâm chiêu R${before && before !== it ? `, thay ${before.name}` : ''}${it.type === 'relic' ? ' — Thánh bảo chỉ thức tỉnh trước Boss' : ''}.`);
    if (typeof renderAll === 'function') renderAll();
    return true;
}

function actionEquipRelic(name) { return actionEquipUlt(name ? `relic:${name}` : null); }

function asRelicBossPresent(ctx) {
    const foes = (ctx && (ctx.foes || ctx.allFoes)) || [];
    return foes.some(f => asAlive(f) && (f.boss === true || !!(f.ref && (f.ref.bossId || f.ref.tier === 'Boss'))));
}

function asSay(ctx, text) {
    if (ctx && typeof ctx.say === 'function') ctx.say(text);
    else if (ctx && ctx.arena && typeof ctx.arena.say === 'function') ctx.arena.say(text);
}

/* R: chiêu tự sáng, hồi lâu. Hạch tâm là Thánh bảo thì trước Boss, còn lượt, đòn kết mới là Thánh bảo thức tỉnh và mất một lượt */
function actionCastRelic(ctx, seed) {
    const s = ensureActionSkills();
    if (!s || !ctx || !ctx.player) return false;
    const item = asUltRef(s.ult);
    if (s.ult && !item) { s.ult = null; s.relic = null; }
    const relic = !!item && item.type === 'relic' && asRelicBossPresent(ctx);
    if (relic) asRelicBossEngage(ctx);
    const awake = relic && asRelicCharges(item) > 0;
    const base = sangDef(awake);
    if (!base) { asSay(ctx, sangWhy()); return false; }
    const p = ctx.player;
    if (((p.cooldowns && p.cooldowns[asCdKey(base.id)]) || 0) > AS_RT.clock || !asCanAct(p, ctx)) return false;
    const def = asPrepareCast(p, base, ctx);
    if (!asCastDef(p, def, ctx.aim, ctx, seed != null ? seed : ctx.seed)) return false;
    asAfterCast(ctx, p, def, item && item.type === 'linhbao' ? item : null);
    if (typeof lbGainMasteryItem === 'function' && asEnemiesOf(p, ctx).length) sangSources().forEach(q => lbGainMasteryItem(q.item, ACTION_MASTERY_PER_CAST));
    if (!awake) return true;
    item.uses = Math.max(0, item.uses - 1);
    log(`💠 ${item.name} thức tỉnh — còn ${item.uses}/${asRelicMax(item)} lần trong trận này.`);
    return true;
}

/* Gặp Boss mới (Boss lên thanh máu, kéo aggro trên đồng) thì Thánh bảo hồi đủ lượt */
function asRelicBossEngage(ctx) {
    const foes = (ctx && (ctx.foes || ctx.allFoes)) || [];
    const boss = foes.find(f => asAlive(f) && (f.boss === true || !!(f.ref && (f.ref.bossId || f.ref.tier === 'Boss'))));
    if (!boss || AS_RT.relicBoss === boss) return;
    AS_RT.relicBoss = boss;
    actionRefillRelics();
}

/* Thái Cực Đồ: trúng đòn chí mạng khi còn lượt thì tự kích hoạt, sống lại 30% khí huyết */
function actionRelicSave(entity, ctx) {
    const s = typeof state !== 'undefined' && state ? state.actionSkills : null;
    if (!entity || !s || !s.ult || !s.ult.startsWith('relic:')) return false;
    const item = asUltRef(s.ult);
    const design = item && ACTION_RELIC_DESIGN[item.name];
    if (!design || design.fx !== 'taiji' || !asRelicBossPresent(ctx) || asRelicCharges(item) <= 0) return false;
    item.uses -= 1;
    entity.hp = Math.max(1, (entity.maxHp || 100) * ACTION_RELIC_SAVE_HP);
    entity.invulnUntil = Math.max(entity.invulnUntil || 0, asNowMs(ctx) + ACTION_RELIC_SAVE_INVULN * 1000);
    asSpawnFx(ctx, 'levelup', entity.x, entity.y, { element: 'Thủy', elements: design.elements });
    const F = asFxApi(ctx);
    if (F && typeof F.number === 'function') F.number(entity.x, entity.y - (entity.r || 18) - 34, 'Thái Cực hộ mệnh!', 'combo');
    asShake(ctx, 6);
    log(`☯️ Thái Cực Đồ hộ mệnh — còn ${item.uses}/${asRelicMax(item)} lần trong trận này.`);
    return true;
}

function actionRelicHud() {
    const s = ensureActionSkills();
    const item = s && s.ult ? asUltRef(s.ult) : null;
    const def = s ? sangDef() : null;
    if (!def) return { icon: '', name: '', charges: null, maxCharges: null, cdLeft: 0, cdTotal: 0, usable: false, empty: true, key: 'R', label: ACTION_ULT_CAT.name, lack: s ? { ...sangStat(), why: sangWhy() } : null };
    const relic = !!item && item.type === 'relic';
    const p = AS_RT.player;
    const cds = p && p.cooldowns;
    const k = def ? asCdKey(def.id) : '';
    const cdLeft = cds ? Math.max(0, (cds[k] || 0) - AS_RT.clock) : 0;
    const charges = relic ? asRelicCharges(item) : null;
    return {
        def, icon: def.icon, name: def.name, charges, maxCharges: relic ? (item.maxUses || charges) : null, cdLeft, relic, relicName: relic ? item.name : '',
        cdTotal: (cds && cds[k + ':total']) || def.cooldown, usable: cdLeft <= 0,
        empty: false, key: 'R', label: 'Tuyệt kỹ tự sáng', skill: def.templateName, elements: def.elements, color: def.color
    };
}

/* ---------- rơi đồ, cửa hàng, Truyền thừa: dải cảnh giới hiện tại, loại ngẫu nhiên hoặc theo hệ ---------- */
function actionPickLinhBao(opts = {}) {
    const realm = opts.realm != null ? opts.realm : actionRealm();
    let band = actionBandOfRealm(realm);
    if (Math.random() < ACTION_PICK_UP_BAND && band > 0) band -= 1;
    const all = Object.keys(ACTION_LB_DESIGN).filter(id => typeof LINH_BAO_MAP === 'undefined' || (LINH_BAO_MAP[id] && id !== (typeof HU_VO_LB !== 'undefined' ? HU_VO_LB : '')));
    const fit = id => {
        const d = asDesignOf(id);
        if (opts.ult === true && d.cat !== 'U') return false;
        if (opts.ult !== true && d.cat === 'U' && !opts.allowUlt) return false;
        if (opts.cat && d.cat !== opts.cat) return false;
        if (d.cat === 'tam' && opts.cat !== 'tam') return false;
        if (opts.path && typeof LINH_BAO_MAP !== 'undefined' && LINH_BAO_MAP[id].path !== opts.path) return false;
        return true;
    };
    for (let b = band; b >= 0; b--) {
        const pool = all.filter(id => fit(id) && asDesignOf(id).band === b);
        if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
    }
    const any = all.filter(fit);
    return any.length ? any[Math.floor(Math.random() * any.length)] : 'phi_kiem';
}

function actionStarterKit(elements = []) {
    const kit = [];
    ['vo', 'linh', 'thong'].forEach(cat => {
        const pool = Object.keys(ACTION_LB_DESIGN).filter(id => asDesignOf(id).cat === cat && asDesignOf(id).band === 0 && typeof LINH_BAO_MAP !== 'undefined' && LINH_BAO_MAP[id]);
        const pick = pool.find(id => elements.includes(LINH_BAO_MAP[id].element)) || pool[0];
        if (pick) kit.push({ id: pick, slot: ACTION_CAT_INDEX[cat] });
    });
    return kit;
}

/* ---------- Tâm pháp bẩm sinh: mỗi ô ◇ mở ra thì tự lĩnh ngộ một tâm pháp; lên dải cảnh giới mở tâm pháp mạnh hơn thay vào.
   Chọn theo hệ tu (ưu tiên nhất), linh căn, hệ được linh căn sinh ra; phẩm linh căn quyết định độ hiếm.
   Đổi hệ tu, thêm linh căn, tiến giai linh căn thì tâm pháp đổi theo. Tâm pháp từ nhiệm vụ giữ mãi. ---------- */
function asTamIds() { return Object.keys(ACTION_LB_DESIGN).filter(id => ACTION_LB_DESIGN[id][0] === 'tam' && typeof LINH_BAO_MAP !== 'undefined' && LINH_BAO_MAP[id]); }
function asTamScore(id, path, els) {
    const lb = LINH_BAO_MAP[id];
    /* Tâm pháp chung không bao giờ tự chen vào ô: người chơi tự đặt */
    if (lb.chung) return -1;
    return (lb.path === path ? ACTION_TAM_SCORE.path : 0) + (els.includes(lb.element) ? ACTION_TAM_SCORE.root : 0) + (els.some(e => ACTION_ELEMENT_GEN[e] === lb.element) ? ACTION_TAM_SCORE.sinh : 0);
}
function asTamTier(id) { return asDesignOf(id).band + 1; }
function asTamStage(item, realm = actionRealm()) { return Math.max(1, actionBandOfRealm(realm) - asLbBand(item) + 1); }
/* Tâm pháp lĩnh ngộ được: mỗi tier đã tới dải thì lấy mọi tâm pháp hợp hệ tu / linh căn, không có thì lấy tâm pháp gần nhất */
function actionTamPool(realm = actionRealm(), path = state.daoPath, els = (state.root && state.root.elements) || []) {
    const band = actionBandOfRealm(realm);
    const ids = asTamIds().filter(id => !LINH_BAO_MAP[id].quest);
    const pool = [];
    for (let b = 0; b <= Math.min(band, ACTION_PASSIVE_SLOTS - 1); b++) {
        const tier = ids.filter(id => asDesignOf(id).band === b).sort((x, y) => asTamScore(y, path, els) - asTamScore(x, path, els));
        const fit = tier.filter(id => asTamScore(id, path, els) >= ACTION_TAM_SCORE.match);
        pool.push(...(fit.length ? fit : tier.slice(0, 1)), ...tier.filter(id => LINH_BAO_MAP[id].chung));
    }
    return pool;
}
function asTamElements(id, rarity, els) {
    const base = LINH_BAO_MAP[id].element;
    const n = 1 + (ACTION_RARITY_EXTRA_ELEMENTS[rarity] || 0);
    const out = [base, ...els.filter(e => e !== base && ACTION_ELEMENTS.includes(e))];
    let cur = base;
    while (out.length < n) { cur = ACTION_ELEMENT_GEN[cur]; if (!out.includes(cur)) out.push(cur); }
    return out.slice(0, n);
}
function asTamMake(id, grade, rarity) {
    const it = typeof makeLinhBao === 'function' ? makeLinhBao(id, grade, 1, rarity) : null;
    if (!it) return null;
    it.innate = true;
    it.affixes = [];
    return it;
}
function asTamRefresh(it, grade, rarity, els) {
    it.innate = true;
    it.grade = grade;
    it.rarity = Math.max(rarity, it.questRarity || 0);
    it.elements = asTamElements(asLbId(it), it.rarity, els);
}
function actionSyncTamPhap(force = false) {
    if (typeof state === 'undefined' || !state || typeof LINH_BAO_MAP === 'undefined' || typeof ensureBoardState !== 'function' || !state.root) return;
    const s = state.actionSkills;
    if (!s) return;
    if (!Array.isArray(s.tam)) s.tam = [];
    ensureBoardState();
    const realm = actionRealm(), path = state.daoPath || '', els = (state.root.elements || []).slice(), rootRank = state.root.rank || 0;
    const open = Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, state.board.length - ACTION_ACTIVE_SLOTS));
    const build = [path, els.join(''), rootRank].join('|');
    const sig = [realm, build, open, s.tam.length].join('|');
    if (!force && s.tamSig === sig) return;
    s.tamSig = sig;
    const rebuild = s.tamBuild !== build;
    const band = actionBandOfRealm(realm);
    const rarity = ACTION_TAM_RANK_RARITY[Math.max(0, Math.min(ACTION_TAM_RANK_RARITY.length - 1, rootRank))];
    const grade = typeof maxLinhBaoGradeForRealm === 'function' ? maxLinhBaoGradeForRealm(realm) : 0;
    const pool = actionTamPool(realm, path, els);
    /* Từ Tiên Đế tâm pháp không tan nữa; món đã đổi vẫn giữ chỗ của công pháp gốc nên không sinh thêm bản thứ hai */
    const keep = realm >= ACTION_DOI_REALM;
    const had = s.tam.length > 0;
    const gone = [], got = [], fills = [], swaps = [];
    s.tam = s.tam.filter(it => {
        if (keep || it.quest || pool.includes(asLbId(it))) return true;
        const at = state.board.indexOf(it.uid);
        if (at >= 0) state.board[at] = null;
        gone.push(it.name);
        return false;
    });
    pool.forEach(id => {
        if (s.tam.some(it => asLbId(it) === id || it.doi === id)) return;
        const it = asTamMake(id, grade, rarity);
        if (it) { s.tam.push(it); got.push(it); }
    });
    s.tam.forEach(it => asTamRefresh(it, grade, rarity, els));
    const score = it => asTamScore(asLbId(it), path, els);
    for (let k = 0; k < open; k++) {
        const i = ACTION_ACTIVE_SLOTS + k;
        const cur = state.board[i] ? lbFindItem(state.board[i]) : null;
        const free = s.tam.filter(it => asLbBand(it) === k && !it.quest && state.board.indexOf(it.uid) < 0).sort((a, b) => score(b) - score(a));
        if (!cur) {
            const best = free[0] || s.tam.find(it => asLbBand(it) === k && state.board.indexOf(it.uid) < 0);
            if (best) { state.board[i] = best.uid; fills.push(`◇${k + 1} ${best.name}`); }
        } else if (rebuild && had && cur.innate && !cur.quest && !LINH_BAO_MAP[asLbId(cur)]?.chung && !(keep && cur.doi) && free[0] && score(free[0]) > score(cur)) {
            /* Đổi hệ tu, thêm linh căn: tâm pháp mặc định đổi theo (tâm pháp nhiệm vụ, Chung Nguyên giữ nguyên) */
            state.board[i] = free[0].uid;
            swaps.push(`◇${k + 1} ${cur.name} → ${free[0].name}`);
        }
    }
    const stageUp = had && s.tamBand != null && band > s.tamBand;
    s.tamBand = band;
    s.tamBuild = build;
    if (typeof log !== 'function') return;
    if (gone.length) log(`◇ Tâm pháp không còn hợp hệ tu, linh căn: ${gone.join(', ')} tan đi.`);
    if (swaps.length) log(`◇ Tâm pháp đổi theo căn cơ mới: ${swaps.join('; ')}.`);
    if (fills.length) log(`◇ ${had ? 'Lĩnh ngộ' : 'Tâm pháp bẩm sinh'}: ${fills.join('; ')}.`);
    const spare = got.filter(it => state.board.indexOf(it.uid) < 0);
    if (spare.length && had && !state.pham) log(`◇ Lĩnh ngộ thêm ${spare.map(it => `${it.name} (◇${asLbBand(it) + 1})`).join(', ')} — đổi trong bảng Kỹ năng${touchUI() ? '' : ' (K)'}.`);
    if (stageUp) log(`◇ Cảnh giới vượt dải: mọi tâm pháp lên tầng mới, uy lực +${Math.round(ACTION_TAM_STAGE_POWER * 100)}%.`);
}

/* Nhiệm vụ thưởng tâm pháp thay thế: giữ mãi, độ hiếm tối thiểu theo nhiệm vụ */
function actionGrantTamPhap(id, opts = {}) {
    const s = ensureActionSkills();
    if (!s || typeof LINH_BAO_MAP === 'undefined' || !LINH_BAO_MAP[id] || asDesignOf(id).cat !== 'tam') return null;
    if (!Array.isArray(s.tam)) s.tam = [];
    let it = s.tam.find(x => (x.doi || asLbId(x)) === id);
    const grade = typeof maxLinhBaoGradeForRealm === 'function' ? maxLinhBaoGradeForRealm(actionRealm()) : 0;
    const rarity = Math.max(opts.rarity || 0, ACTION_TAM_RANK_RARITY[Math.max(0, Math.min(ACTION_TAM_RANK_RARITY.length - 1, (state.root && state.root.rank) || 0))]);
    if (!it) { it = asTamMake(id, grade, rarity); if (!it) return null; s.tam.push(it); }
    it.quest = true;
    it.questRarity = Math.max(it.questRarity || 0, opts.rarity || 0);
    asTamRefresh(it, grade, rarity, (state.root && state.root.elements) || []);
    s.tamSig = null;
    if (typeof log === 'function') log(`◇ ${opts.source ? `${opts.source} — ` : ''}lĩnh ngộ tâm pháp ${it.name} [${actionRarityName(it)}]. Đặt vào ô ◇${asLbBand(it) + 1} · ${ACTION_TAM_TIERS[asLbBand(it)]} trong bảng Kỹ năng (K).`);
    return it;
}

function actionLbInfo(item) {
    if (!item) return null;
    const d = asDesign(item);
    const r = asLbRarity(item);
    return {
        cat: d.cat, catName: actionCatLabel(asLbId(item)), band: d.band, bandLabel: actionBandLabel(d.band), rarity: r, rarityName: ACTION_RARITY[r].name, color: ACTION_RARITY[r].color,
        elements: asItemElements(item), set: d.set, setName: (ACTION_SETS[d.set] || {}).name || '', falloff: actionFalloff(item), open: asBandOpen(item), pose: d.pose, template: d.t, passive: d.pas,
        flex: asIsFlex(item), tam: d.cat === 'tam', tamTier: d.cat === 'tam' ? d.band + 1 : 0, tamTierName: d.cat === 'tam' ? ACTION_TAM_TIERS[d.band] || '' : '',
        tamStage: d.cat === 'tam' ? asTamStage(item, actionRealm()) : 0, innate: !!item.innate, quest: !!item.quest, doi: item.doi || null
    };
}

/* ---------- liên kích: chiêu trước mở, chiêu sau kết ---------- */
function asComboPopup(ctx, caster, text, def) {
    const F = asFxApi(ctx);
    if (F && typeof F.number === 'function') F.number(caster.x, caster.y - (caster.r || 18) - 34, text, 'combo');
    asSpawnFx(ctx, 'levelup', caster.x, caster.y, { element: def ? def.element : null, elements: def ? asElements(def) : null });
    asShake(ctx, 3);
}

function asApplyCombo(def, rule) {
    const p = asAddParams(JSON.parse(JSON.stringify(def.params || {})), rule.add || {});
    if (rule.area) ACTION_RARITY_AREA_KEYS.forEach(k => { if (typeof p[k] === 'number') p[k] *= rule.area; });
    const crit = !!p.crit;
    delete p.crit;
    return Object.assign({}, def, { power: (def.power || 0) * rule.power, params: p, combo: rule.id, comboName: rule.name, crit: crit || !!def.crit });
}

function actionComboRule(a, b) {
    if (!a || !b) return null;
    if (ACTION_HU_VO_COMBO.a(a) && ACTION_HU_VO_COMBO.b(b, a)) return ACTION_HU_VO_COMBO;
    return ACTION_COMBOS.find(r => r.a(a) && r.b(b, a)) || null;
}

/* Trước khi phát: áp liên kích nếu chiêu trước còn trong cửa sổ, và sức mạnh tương sinh đã hấp thụ */
function asPrepareCast(caster, def, ctx) {
    let out = def;
    const last = caster.asLast;
    if (last && AS_RT.clock - last.at <= ACTION_COMBO_WINDOW && last.id !== def.id && !def.fused) {
        const rule = actionComboRule(last.def, def);
        if (rule) {
            out = asApplyCombo(def, rule);
            if (rule.huVo) out = asHuVoCombo(ctx, caster, def, out);
            else asComboPopup(ctx, caster, `Liên kích: ${rule.name}`, def);
        }
    }
    if (caster.asEmpower > 0) {
        out = Object.assign({}, out, { power: (out.power || 0) * (1 + caster.asEmpower) });
        caster.asEmpower = 0;
    }
    AS_RT.lastBase = out;
    return out;
}

function asAfterCast(ctx, caster, def, item) {
    caster.asLast = { id: def.id, at: AS_RT.clock, def: { id: def.id, type: def.type, cat: def.cat, power: def.power, element: def.element, elements: asElements(def), params: def.params || {}, huVo: !!def.huVo, combo: def.combo || null } };
    AS_RT.lastCast = def;
    if (caster === AS_RT.player && typeof sangNoi === 'function') { if (def.created) sangHetBien(); else if (def.slotKind === 'active') sangNoi(def); }
    asCastCallout(ctx, caster, def);
    if (item && caster === AS_RT.player && typeof lbGainMasteryItem === 'function' && asEnemiesOf(caster, ctx).length) lbGainMasteryItem(item, ACTION_MASTERY_PER_CAST);
}

/* Gợi ý liên kích: ô chủ động nào nối được với chiêu vừa phát, kịp hồi trong cửa sổ liên kích. Ưu tiên luật mạnh, ô sẵn sàng */
function actionComboHint(caster) {
    const last = caster && caster.asLast;
    if (!last || !last.def) return null;
    const cds = caster.cooldowns || {};
    let best = null;
    for (let i = 0; i < ACTION_ACTIVE_SLOTS; i++) {
        const d = actionSlotSkill(i);
        if (!d || d.id === last.id) continue;
        const wait = Math.max(0, (cds[asCdKey(d.id)] || 0) - AS_RT.clock);
        if (wait >= ACTION_COMBO_WINDOW - 0.2) continue;
        const rule = actionComboRule(last.def, d);
        if (!rule) continue;
        const score = (rule.power || 1) - wait * 0.2;
        if (!best || score > best.score) best = { slot: i, key: String(i + 1), next: d.name, rule: rule.name, mul: rule.power, wait, score };
    }
    return best;
}

/* Tên chiêu vừa dùng hiện giữa màn hình, kèm phím bấm tiếp để ra liên kích */
function asCastCallout(ctx, caster, def) {
    if (!def || caster !== ctx.player || caster.remote) return;
    const F = asFxApi(ctx);
    if (!F || typeof F.skillCallout !== 'function') return;
    let hint = null;
    try { hint = actionComboHint(caster); } catch (err) { hint = null; }
    F.skillCallout({ name: def.name, icon: def.icon, element: def.element, elements: asElements(def), fused: !!def.fused, huVo: !!def.huVo, combo: def.comboName || null, hint, window: ACTION_COMBO_WINDOW });
}

function asItemOfDef(def) {
    if (!def || !def.uid || typeof state === 'undefined' || !state) return null;
    return asFindLb(def.uid);
}

function actionLastCast() { return { def: AS_RT.lastCast || null, base: AS_RT.lastBase || null }; }

/* ---------- hợp chiêu: hai chiêu liên kết hợp thành một chiêu mới (Alt + phím) ---------- */
function actionCanPair(a, b) {
    const da = actionSlotSkill(a), db = actionSlotSkill(b);
    if (!da || !db || a === b) return { ok: false, why: 'Cần hai ô đều đã gắn chiêu.' };
    if (da.huVo && db.huVo) return { ok: true, why: 'Hư Vô đồng nguyên' };
    if (da.set === db.set) return { ok: true, why: `cùng bộ ${(ACTION_SETS[da.set] || {}).name || da.set}` };
    const shared = asElements(da).filter(e => asElements(db).includes(e));
    if (shared.length) return { ok: true, why: `cùng hệ ${shared.join(', ')}` };
    if (da.path && da.path === db.path) return { ok: true, why: 'cùng hệ phái' };
    const rule = actionComboRule(da, db) || actionComboRule(db, da);
    if (rule && rule.id !== 'tuong_sinh' && rule.id !== 'hop_kich') return { ok: true, why: `liên kích ${rule.name}` };
    if (asElements(da).some(x => asElements(db).includes(ACTION_ELEMENT_GEN[x])) || asElements(db).some(x => asElements(da).includes(ACTION_ELEMENT_GEN[x]))) return { ok: true, why: 'ngũ hành tương sinh' };
    return { ok: false, why: 'Hai chiêu không cùng bộ, cùng hệ, cùng phái, cũng không tương sinh.' };
}

function actionPairs() { const s = ensureActionSkills(); return s ? s.pairs : []; }
function actionPairOf(slot) { return actionPairs().find(pr => pr.includes(slot)) || null; }

function actionSetPair(a, b) {
    const s = ensureActionSkills();
    if (!s) return false;
    if (asBattleLocked()) { log('🔒 Đang giao chiến — không thể đổi hợp chiêu.'); return false; }
    const check = actionCanPair(a, b);
    if (!check.ok) { log(`⚠️ ${check.why}`); return false; }
    s.pairs = s.pairs.filter(pr => !pr.includes(a) && !pr.includes(b));
    if (s.pairs.length >= ACTION_FUSE_MAX_PAIRS) { log(`⚠️ Tối đa ${ACTION_FUSE_MAX_PAIRS} cặp hợp chiêu. Gỡ một cặp trước.`); return false; }
    s.pairs.push([Math.min(a, b), Math.max(a, b)]);
    const f = actionFusedSkill(a);
    log(`☯️ Hợp chiêu ô ${a + 1} + ô ${b + 1} (${check.why})${f ? `: ${f.name}` : ''}. ${touchUI() ? 'Chạm giữ một trong hai nút chiêu để phát.' : 'Giữ Alt rồi bấm một trong hai phím.'}`);
    if (typeof renderAll === 'function') renderAll();
    return true;
}

function actionClearPair(slot) {
    const s = ensureActionSkills();
    if (!s) return false;
    s.pairs = s.pairs.filter(pr => !pr.includes(slot));
    if (typeof renderAll === 'function') renderAll();
    return true;
}

function asFuseName(da, db, dom, sec) {
    const ea = ACTION_FUSE_EL_WORD[da.element] || 'Huyền', eb = ACTION_FUSE_EL_WORD[db.element] || 'Huyền';
    const head = ea === eb ? `Song ${ea}` : `${ea} ${eb}`;
    return `${head} ${ACTION_FUSE_NOUN[dom.type] || 'Kích'} ${ACTION_FUSE_SUFFIX[sec.type] || 'Phá'}`;
}

/* Cơ chế của chiêu phụ gắn lên chiêu chính thành tham số phụ (lướt trước, hút, nảy, nổ quanh thân, mưa đạn, hộ thể) */
function asFuseRiders(sec) {
    const q = sec.params || {};
    switch (sec.type) {
        case 'dash': return { dashFirst: q.distance || 240 };
        case 'vortex': return { pullR: q.radius || 150, pull: q.pull || 140 };
        case 'chain': return { chainJumps: q.jumps || 3, chainRange: q.jumpRange || 220 };
        case 'nova': case 'wave': return { novaR: q.radius || 150 };
        case 'blast': case 'rain': case 'trap': return { blastAt: q.radius || q.strikeR || 110 };
        case 'fan': case 'swarm': return { extraBolts: Math.min(8, q.count || 5) };
        case 'bolt': case 'beam': return { extraBolts: 2 };
        case 'shield': return { selfShield: q.shield || 0.15 };
        case 'heal': return { selfHeal: q.heal || 0.1 };
        case 'buff': return { selfAtk: q.atkUp || 0.15 };
        default: return { novaR: 120 };
    }
}

function actionFuseDef(da, db) {
    if (!da || !db) return null;
    const rank = d => { const i = ACTION_FUSE_DOMINANCE.indexOf(d.type); return i < 0 ? 99 : i; };
    const dom = rank(da) <= rank(db) ? da : db;
    const sec = dom === da ? db : da;
    const elements = [...new Set([...asElements(da), ...asElements(db)])];
    const params = JSON.parse(JSON.stringify(dom.params || {}));
    const q = sec.params || {};
    ['slow', 'root', 'stun', 'stunChance', 'burn', 'burnDur', 'lifesteal', 'knock'].forEach(k => { if (q[k] != null) asAddParams(params, { [k]: q[k] }); });
    if (dom.type === sec.type) ACTION_RARITY_COUNT_KEYS.forEach(k => { if (typeof params[k] === 'number') params[k] += 2; });
    Object.assign(params, asFuseRiders(sec));
    const abs = d => (d.power || 0) * (d.scale || 1);
    const total = (abs(da) + abs(db)) * ACTION_FUSE_POWER;
    const domScale = dom.scale || 1;
    const riderHits = !['shield', 'heal', 'buff'].includes(sec.type);
    const main = (dom.power || 0) > 0 ? total * (riderHits ? ACTION_FUSE_MAIN_SHARE : 1) : 0;
    params.riderPower = (total - main) / domScale;
    return {
        id: `fuse:${da.id}+${db.id}`, name: asFuseName(da, db, dom, sec), icon: dom.icon, icons: [da.icon, db.icon], fused: true, parts: [da.name, db.name],
        slotKind: 'active', cat: dom.cat, set: dom.set, pose: ACTION_FUSE_POSE, type: dom.type, template: dom.template, templateName: dom.templateName,
        element: elements[0], elements, tier: dom.tier, path: dom.path, tags: [...new Set([...(dom.tags || []), ...(sec.tags || [])])], fx: dom.fx, fx2: sec.fx,
        rarity: Math.max(da.rarity || 0, db.rarity || 0), color: (da.rarity || 0) >= (db.rarity || 0) ? da.color : db.color,
        scale: domScale, power: main / domScale, params, guard: (da.guard || 0) + (db.guard || 0), dmgType: dom.dmgType,
        cooldown: Math.max(da.cooldown || 0, db.cooldown || 0), qi: Math.min(ACTION_FUSE_QI_CAP, Math.round(((da.qi || 0) + (db.qi || 0)) * ACTION_FUSE_QI)),
        partIds: [da.id, db.id], desc: `Hợp từ ${da.name} và ${db.name}: ${dom.templateName} mang thêm cơ chế của ${sec.templateName}.`
    };
}

function actionFusedSkill(slot) {
    const pr = actionPairOf(slot);
    if (!pr) return null;
    return actionFuseDef(actionSlotSkill(pr[0]), actionSlotSkill(pr[1]));
}

/* Alt + phím: cả hai chiêu phải hồi xong, đủ linh lực ×1.5; phát xong cả hai vào hồi chiêu đầy */
function actionCastLinked(slot, ctx, seed) {
    if (!ctx || !ctx.player) return false;
    const pr = actionPairOf(slot);
    if (!pr) { asSay(ctx, 'Ô này chưa hợp chiêu'); return false; }
    const da = actionSlotSkill(pr[0]), db = actionSlotSkill(pr[1]);
    const fused = actionFuseDef(da, db);
    if (!fused) return false;
    const p = ctx.player;
    p.cooldowns = p.cooldowns || {};
    if ([da, db].some(d => (p.cooldowns[asCdKey(d.id)] || 0) > AS_RT.clock)) { asSay(ctx, 'Hai chiêu chưa hồi xong'); return false; }
    const cost = actionQiNeed(p, fused.qi);
    if (typeof p.qi === 'number' && p.qi < cost) { asSay(ctx, 'Không đủ linh lực để hợp chiêu'); return false; }
    const def = asPrepareCast(p, fused, ctx);
    if (!asCastDef(p, def, ctx.aim, ctx, seed != null ? seed : ctx.seed)) return false;
    [da, db].forEach(d => {
        const cd = asCooldownOf(p, d);
        p.cooldowns[asCdKey(d.id)] = AS_RT.clock + cd;
        p.cooldowns[asCdKey(d.id) + ':total'] = cd;
    });
    if (typeof p.qi === 'number') p.qi = Math.max(0, p.qi - cost);
    p.castPose = ACTION_FUSE_POSE;
    asGuard(ctx, p, def);
    asComboPopup(ctx, p, `Song Kỹ: ${fused.name}`, fused);
    asAfterCast(ctx, p, def, null);
    [asItemOfDef(da), asItemOfDef(db)].forEach(it => { if (it && typeof lbGainMasteryItem === 'function' && asEnemiesOf(p, ctx).length) lbGainMasteryItem(it, ACTION_MASTERY_PER_CAST); });
    return true;
}

/* ---------- khắc chế khi hai chiêu của hai phe chạm nhau ---------- */
function actionClash(a, b) {
    const A = (a && a.elements || []).filter(e => ACTION_ELEMENTS.includes(e));
    const B = (b && b.elements || []).filter(e => ACTION_ELEMENTS.includes(e));
    const res = { a: { cancel: false, mul: 1, empower: 0 }, b: { cancel: false, mul: 1, empower: 0 }, kind: 'pass', text: '' };
    if (!A.length || !B.length) return res;
    let wa = 0, wb = 0, sa = 0, sb = 0;
    A.forEach(x => B.forEach(y => {
        if (asKhac(x, y)) wa++;
        if (asKhac(y, x)) wb++;
        if (ACTION_ELEMENT_GEN[x] === y) sa++;
        if (ACTION_ELEMENT_GEN[y] === x) sb++;
    }));
    const same = A.length === B.length && A.every(e => B.includes(e));
    if (wa === 0 && wb === 0) {
        if (same) Object.assign(res, { kind: 'same', text: 'Triệt tiêu' }, { a: { cancel: true, mul: 0, empower: 0 }, b: { cancel: true, mul: 0, empower: 0 } });
        else if (sa !== sb) {
            const feeder = sa > sb ? 'a' : 'b', recv = feeder === 'a' ? 'b' : 'a';
            res[feeder] = { cancel: true, mul: 0, empower: 0 };
            res[recv] = { cancel: false, mul: 1, empower: ACTION_CLASH_EMPOWER };
            Object.assign(res, { kind: 'sinh', text: 'Tương sinh' });
        }
    } else if (wa === wb) {
        Object.assign(res, { kind: 'tie', text: 'Triệt tiêu' }, { a: { cancel: true, mul: 0, empower: 0 }, b: { cancel: true, mul: 0, empower: 0 } });
    } else {
        const win = wa > wb ? 'a' : 'b', lose = win === 'a' ? 'b' : 'a';
        res[win] = { cancel: false, mul: ACTION_CLASH_WIN_BASE + ACTION_CLASH_WIN_SPAN * Math.abs(wa - wb) / (wa + wb), empower: 0 };
        res[lose] = { cancel: true, mul: 0, empower: 0 };
        Object.assign(res, { kind: 'khac', text: 'Khắc chế!', winner: win });
    }
    [['a', A, a], ['b', B, b]].forEach(([k, els, src]) => {
        if (!res[k].cancel) return;
        if (els.length >= ACTION_ELEMENTS.length) res[k] = { cancel: false, mul: ACTION_CLASH_FIVE_KEEP, empower: 0 };
        else if (src && src.bossUlt) res[k] = { cancel: false, mul: ACTION_CLASH_BOSS_KEEP, empower: 0 };
    });
    return res;
}

function actionEmpower(unit, v) {
    if (!unit || !(v > 0)) return;
    unit.asEmpower = Math.min(ACTION_CLASH_EMPOWER_MAX, (unit.asEmpower || 0) + v);
}

/* Hệ chính trên thanh chiêu của người chơi: quái tinh anh trở lên ưu tiên chiêu khắc hệ này */
function asPlayerMainElements() {
    const count = {};
    asSlotLayout().active.forEach(it => { if (it) asItemElements(it).forEach(e => { count[e] = (count[e] || 0) + 1; }); });
    const max = Math.max(0, ...Object.values(count));
    return max ? Object.keys(count).filter(e => count[e] === max) : [];
}

/* ---------- con số ---------- */
function actionGradeScale(realm) {
    const grade = typeof maxLinhBaoGradeForRealm === 'function' ? maxLinhBaoGradeForRealm(realm) : 0;
    const table = typeof LB_GRADE_POWER !== 'undefined' ? LB_GRADE_POWER : [1];
    return (table[grade] || 1) * ACTION_SKILL_SCALE;
}


/* ---------- vận hành trong trận ---------- */
const AS_RT = { player: null, ctx: null, clock: 0, timers: [], constructs: [], dots: [], pushes: [], passives: [], passiveSig: '', channels: [] };

function asReset(player) {
    AS_RT.player = player || null;
    /* Đồng hồ chiêu không bao giờ về 0: hồi chiêu lưu theo mốc tuyệt đối trên nhân vật và được giữ khi dựng lại
       nhân vật (lên cấp, thắng boss, trở lại map); về 0 thì chiêu vừa dùng ở giây 480 sẽ báo hồi ~500 giây */
    AS_RT.timers = [];
    AS_RT.constructs = [];
    AS_RT.dots = [];
    AS_RT.pushes = [];
    AS_RT.passives = [];
    AS_RT.passiveSig = null;
    (AS_RT.channels || []).forEach(ch => { if (ch.area) ch.area.dead = true; if (ch.caster) { ch.caster.channeling = null; ch.caster.castHold = null; } });
    AS_RT.channels = [];
    asSyncPassives();
}

/* Ô tâm pháp đổi giữa trận (gắn pháp bảo trên đồng) thì giữ nhịp của pháp bảo còn ở lại */
function asSyncPassives() {
    const items = asSlotLayout().passive;
    const sig = items.map(it => (it && it.uid) || '').join('|');
    if (sig === AS_RT.passiveSig) return;
    const old = AS_RT.passives;
    AS_RT.passives = items.map((it, i) => {
        if (!it) return null;
        const prev = old.find(x => x && x.uid === it.uid);
        return prev || { uid: it.uid, t: 1 + i * 0.4, total: 0 };
    });
    AS_RT.passiveSig = sig;
}

function asSync(ctx) {
    if (ctx && ctx.player && ctx.player !== AS_RT.player) asReset(ctx.player);
    if (ctx) AS_RT.ctx = ctx;
}

function asDt(dt) {
    const v = Number(dt) || 0;
    return Math.max(0, Math.min(0.1, v > 1 ? v / 1000 : v));
}

function asAlive(e) { return !!e && e.hp > 0 && e.state !== 'dead'; }
function asEnemiesOf(unit, ctx) {
    const list = unit.side === 'foe' ? [ctx.player, ...(ctx.allies || [])] : (ctx.foes || []);
    return list.filter(asAlive);
}
function asFriendsOf(unit, ctx) {
    const list = unit.side === 'foe' ? (ctx.foes || []) : [ctx.player, ...(ctx.allies || [])];
    return list.filter(asAlive);
}
function asIsBoss(e) { return !!(e && (e.boss || e.isBoss || e.bossId || (e.ref && (e.ref.bossId || e.ref.tier === 'Boss')))); }
function asRealmOf(e) { return (e && (e.realm != null ? e.realm : e.realmIndex)) || 0; }
function asDist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
/* Hitbox thân hình (entities.js); thiếu thì về vòng tròn chân đế cũ */
function asBodyHit(e, x, y, radius) {
    return typeof actionBodyHit === 'function' ? actionBodyHit(e, x, y, radius) : asDist(e.x, e.y, x, y) <= radius + (e.r || 16);
}
function asBodySeg(e, ax, ay, bx, by, width) {
    return typeof actionBodySegDist === 'function' ? actionBodySegDist(e, ax, ay, bx, by) <= width + actionHitR(e) : asSegDist(e.x, e.y, ax, ay, bx, by) <= width + (e.r || 16);
}
function asSegDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function asClamp(x, y, ctx) {
    const A = ctx.arena || {}, W = A.maxX || ctx.W || 1400, H = A.maxY || ctx.H || 900;
    return { x: Math.max((A.minX || 0) + ACTION_SKILL_EDGE, Math.min(W - ACTION_SKILL_EDGE, x)), y: Math.max((A.minY || 0) + ACTION_SKILL_EDGE, Math.min(H - ACTION_SKILL_EDGE, y)) };
}
function asAfter(sec, fn) { AS_RT.timers.push({ at: AS_RT.clock + Math.max(0, sec), fn }); }

function asNowMs(ctx) {
    const v = ctx && (ctx.nowMs != null ? ctx.nowMs : ctx.now);
    return typeof v === 'number' ? v : (typeof performance !== 'undefined' ? performance.now() : Date.now());
}

function asAddStatus(ctx, target, kind, duration, value, source, id) {
    const st = { kind, duration, value: value || 0, source: source || null };
    if (id) st.id = id;
    if (typeof ctx.addStatus === 'function') ctx.addStatus(target, st);
    else (target.statuses = target.statuses || []).push(st);
}

function asFx(id, element) {
    const ids = typeof ACTION_FX_IDS !== 'undefined' ? ACTION_FX_IDS : null;
    if (!Array.isArray(ids) || ids.includes(id)) return id;
    const fb = ACTION_FX_FALLBACK[element];
    return ids.includes(fb) ? fb : ids[0];
}
function asFxApi(ctx) { return (ctx && ctx.fx) || (typeof ActionFx !== 'undefined' ? ActionFx : null); }
function asSpawnFx(ctx, kind, x, y, opts) {
    const F = asFxApi(ctx);
    if (F && typeof F.spawn === 'function') F.spawn(kind, x, y, opts || {});
}
function asShake(ctx, power) {
    const F = asFxApi(ctx);
    if (power && F && typeof F.shake === 'function') F.shake(power);
}

function asInDuel(ctx) {
    return !!(ctx.duel || (ctx.foes || []).some(f => f && (f.duel || (f.ref && f.ref.duel))));
}

/* Lực tuyệt đối của hệ số 1: công × giai pháp bảo theo cảnh giới cho người chơi; quái đã có dmgScale trong sàn đấu */
function asBaseAtk(caster, def, ctx) {
    const atk = caster.atk || 10;
    const scale = caster.side === 'player' && !asInDuel(ctx) ? (def.scale != null ? def.scale : actionGradeScale(asRealmOf(caster))) : 1;
    const path = caster.side === 'player' && def.path && typeof state !== 'undefined' && def.path === state.daoPath ? ACTION_PATH_BONUS : 1;
    return atk * scale * path;
}

function asDealFlat(source, target, power, def, ctx, extra) {
    if (!asAlive(target) || !(power > 0)) return 0;
    const r = ctx.dealDamage(source, target, power, Object.assign({ flat: true, element: def.element, elements: asElements(def), skill: def.id, source: 'skill', aoe: ACTION_AOE_TYPES.includes(def.type), dmgType: def.dmgType || source.dmgType, forceCrit: !!def.crit }, extra || {}));
    return asAmount(r);
}

function asAmount(r) {
    if (typeof r === 'number') return r;
    return (r && (r.dealt != null ? r.dealt : r.final != null ? r.final : r.amount)) || 0;
}

function asHit(caster, target, mult, def, p, ctx, extra) {
    if (!asAlive(target)) return 0;
    const dealt = asDealFlat(caster, target, asBaseAtk(caster, def, ctx) * mult, def, ctx, extra);
    asOnHit(caster, target, def, p, ctx, dealt);
    return dealt;
}

function asOnHit(caster, target, def, p, ctx, dealt) {
    if (!asAlive(target)) return;
    const control = asIsBoss(target) ? ACTION_BOSS_CONTROL : 1;
    if (p.slow) asAddStatus(ctx, target, 'slow', p.slow[1] * control, p.slow[0], caster);
    if (p.root) asAddStatus(ctx, target, 'root', p.root * control, 1, caster);
    const stun = p.stun && (p.stunChance == null || asRand(p)() < luckFate(p.stunChance, caster, target)) ? p.stun : 0;
    if (stun) asAddStatus(ctx, target, 'stun', stun * control, 1, caster);
    if (p.burn) {
        const dps = asBaseAtk(caster, def, ctx) * p.burn;
        AS_RT.dots.push({ source: caster, target, dps, until: AS_RT.clock + (p.burnDur || 3), next: AS_RT.clock + ACTION_DOT_TICK, element: def.element, skill: def.id, dmgType: def.dmgType || caster.dmgType });
        asAddStatus(ctx, target, 'burn', p.burnDur || 3, 0, caster, 'skill_burn');
    }
    if (p.knock) {
        const a = Math.atan2(target.y - caster.y, target.x - caster.x);
        const k = p.knock * (asIsBoss(target) ? 0.3 : 1);
        VaDap.shove(ctx.arena, target, a, k, { by: caster, dealt, t: 0.15 });
    }
    if (p.sunder) asAddStatus(ctx, target, 'vulnerable', p.sunder[1] * control, p.sunder[0], caster, 'hu_vo_sunder');
    if (p.lifesteal && dealt > 0 && typeof ctx.heal === 'function') ctx.heal(caster, dealt * p.lifesteal);
    if (p.chainJumps && !p.chained) asChainRider(caster, target, def, p, ctx);
}

/* Hợp chiêu mang cơ chế liên tỏa: trúng lần đầu thì nảy sang các kẻ gần đó */
function asChainRider(caster, target, def, p, ctx) {
    p.chained = true;
    const hit = new Set([target]);
    const each = asBaseAtk(caster, def, ctx) * (p.riderPower || (def.power || 0) * 0.5) / Math.max(1, p.chainJumps);
    let from = target;
    for (let i = 0; i < p.chainJumps; i++) {
        const next = asNearest(asEnemiesOf(caster, ctx), from.x, from.y, p.chainRange || 220, hit);
        if (!next) break;
        hit.add(next);
        const f = from;
        asAfter(0.08 * (i + 1), () => {
            if (!asAlive(next)) return;
            asArc(ctx, f.x, f.y, next.x, next.y, def);
            asDealFlat(caster, next, each, def, ctx);
        });
        from = next;
    }
}

function asCircle(caster, x, y, radius, mult, def, p, ctx, once) {
    let n = 0;
    asEnemiesOf(caster, ctx).forEach(e => {
        if (!asBodyHit(e, x, y, radius)) return;
        if (once) { if (once.has(e)) return; once.add(e); }
        asHit(caster, e, mult, def, p, ctx);
        n++;
    });
    return n;
}

function asArea(ctx, caster, def, x, y, radius, delay, duration, extra) {
    if (typeof ctx.spawnArea !== 'function') return null;
    return ctx.spawnArea(Object.assign({
        owner: caster, x, y, radius, delay: delay || 0, duration: duration || 0.35, power: 0, tick: 0,
        fx: asFx(def.fx, def.element), fx2: def.fx2 ? asFx(def.fx2, asElements(def)[1] || def.element) : null, element: def.element, elements: asElements(def), visual: true, telegraph: caster.side === 'foe', fused: !!def.fused,
        bossUlt: caster.side === 'foe' && asIsBoss(caster) && (def.tier || 0) >= 3
    }, extra || {}));
}

/* Đạn của sàn đấu mang power 0; sát thương tuyệt đối do onHit gây để không bị trần hệ số, đạn bị phản thì chủ mới chịu trách nhiệm */
function asProjectile(ctx, caster, def, p, x, y, angle, extra) {
    if (typeof ctx.spawnProjectile !== 'function') return null;
    const asPower = asBaseAtk(caster, def, ctx) * def.power;
    return ctx.spawnProjectile(Object.assign({
        owner: caster, x, y, angle, speed: p.speed || 560, radius: p.radius || 14,
        power: 0, asPower, pierce: p.pierce || 0, range: p.range || 520,
        fx: asFx(def.fx, def.element), fx2: def.fx2 ? asFx(def.fx2, asElements(def)[1] || def.element) : null, element: def.element, elements: asElements(def), skill: def.id, powerMul: 1, fused: !!def.fused,
        bossUlt: caster.side === 'foe' && asIsBoss(caster) && (def.tier || 0) >= 3,
        onHit: (target, proj) => {
            const reflected = proj && proj.reflected;
            const src = reflected ? proj.owner : caster;
            const dealt = asDealFlat(src, target, asPower * ((proj && proj.powerMul) || 1), def, ctx, { projectile: true });
            if (!reflected) asOnHit(caster, target, def, p, ctx, dealt);
        }
    }, extra || {}));
}

/* Vùng của chiêu bị chiêu khắc hệ làm yếu hoặc giải trừ */
function asAreaMul(ar) { return ar && ar.clashMul != null ? ar.clashMul : 1; }

function asTargetPoint(caster, aim, range) {
    const ax = aim ? aim.x : caster.x + 1, ay = aim ? aim.y : caster.y;
    const d = asDist(caster.x, caster.y, ax, ay);
    if (!range || d <= range) return { x: ax, y: ay };
    const k = range / (d || 1);
    return { x: caster.x + (ax - caster.x) * k, y: caster.y + (ay - caster.y) * k };
}

function asNearest(list, x, y, maxD, skip) {
    let best = null, bd = Infinity;
    list.forEach(e => {
        if (skip && skip.has(e)) return;
        const d = asDist(e.x, e.y, x, y);
        if (d < bd && d <= maxD) { bd = d; best = e; }
    });
    return best;
}

const ACTION_TYPE_HANDLERS = {
    bolt(c, def, p, aim, ctx) {
        asProjectile(ctx, c, def, p, c.x, c.y, Math.atan2(aim.y - c.y, aim.x - c.x));
    },
    fan(c, def, p, aim, ctx) {
        const base = Math.atan2(aim.y - c.y, aim.x - c.x);
        const n = p.count || 3;
        const full = (p.spread || 0) >= Math.PI * 2 - 0.01;
        for (let i = 0; i < n; i++) {
            const a = full ? base + (i / n) * Math.PI * 2 : base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * p.spread);
            asProjectile(ctx, c, def, p, c.x, c.y, a);
        }
    },
    beam(c, def, p, aim, ctx) {
        asProjectile(ctx, c, def, p, c.x, c.y, Math.atan2(aim.y - c.y, aim.x - c.x), { speed: p.speed || 2400, radius: (p.width || 24) / 2, pierce: 99, beam: true });
        asShake(ctx, p.shake);
    },
    blast(c, def, p, aim, ctx) {
        const tp = asTargetPoint(c, aim, p.range), pt = asClamp(tp.x, tp.y, ctx);
        const delay = c.side === 'foe' ? Math.max(p.delay || 0, ACTION_FOE_MIN_DELAY) : (p.delay || 0);
        const ar = asArea(ctx, c, def, pt.x, pt.y, p.radius, delay, 0.4);
        asAfter(delay, () => {
            if (ar && ar.dispelled) return;
            asCircle(c, pt.x, pt.y, p.radius, def.power * asAreaMul(ar), def, p, ctx);
            asSpawnFx(ctx, 'explosion', pt.x, pt.y, { element: def.element, elements: asElements(def), radius: p.radius });
            asShake(ctx, p.shake);
        });
    },
    rain(c, def, p, aim, ctx) {
        const pt = asTargetPoint(c, aim, p.range);
        const n = p.strikes || 6;
        const delay = c.side === 'foe' ? Math.max(p.delay || 0, ACTION_FOE_MIN_DELAY) : (p.delay || 0);
        for (let i = 0; i < n; i++) {
            asAfter(i * (p.duration || 2) / n, () => {
                const rng = asRand(p), a = rng() * Math.PI * 2, r = rng() * p.radius;
                const s = asClamp(pt.x + Math.cos(a) * r, pt.y + Math.sin(a) * r, ctx);
                const ar = asArea(ctx, c, def, s.x, s.y, p.strikeR, delay, 0.3);
                asAfter(delay, () => { if (ar && ar.dispelled) return; asCircle(c, s.x, s.y, p.strikeR, def.power * asAreaMul(ar), def, p, ctx); asShake(ctx, p.shake); });
            });
        }
    },
    wave(c, def, p, aim, ctx) {
        const a = Math.atan2(aim.y - c.y, aim.x - c.x);
        const sx = c.x, sy = c.y;
        const once = new Set();
        for (let i = 0; i < (p.segments || 4); i++) {
            asAfter(i * (p.gap || 0.08), () => {
                const d = (p.step || 80) * (i + 1);
                const s = asClamp(sx + Math.cos(a) * d, sy + Math.sin(a) * d, ctx);
                asArea(ctx, c, def, s.x, s.y, p.radius, 0, 0.35, { angle: a });
                asCircle(c, s.x, s.y, p.radius, def.power, def, p, ctx, once);
            });
        }
    },
    nova(c, def, p, aim, ctx) {
        for (let i = 0; i < (p.rings || 1); i++) {
            asAfter(i * (p.gap || 0.25), () => {
                if (!asAlive(c)) return;
                asArea(ctx, c, def, c.x, c.y, p.radius, 0, 0.4, { follow: c });
                asCircle(c, c.x, c.y, p.radius, def.power, def, p, ctx);
                asShake(ctx, p.shake);
            });
        }
    },
    dash(c, def, p, aim, ctx) {
        const sx = c.x, sy = c.y;
        const tp = asTargetPoint(c, aim, p.distance), end = asClamp(tp.x, tp.y, ctx);
        const time = p.time || 0.18;
        const lunge = { e: c, vx: (end.x - sx) / time, vy: (end.y - sy) / time, t: time, lunge: def, hit: null };
        AS_RT.pushes.push(lunge);
        c.invulnUntil = Math.max(c.invulnUntil || 0, asNowMs(ctx) + (time + 0.05) * 1000);
        c.anim = { name: 'dash', t: 0, skill: def.id };
        asSpawnFx(ctx, 'dodge', sx, sy, { element: def.element, elements: asElements(def), angle: Math.atan2(end.y - sy, end.x - sx) });
        const strike = (mult, first) => {
            /* Vướng vật giữa đường thì chỉ chém tới chỗ dừng thật */
            if (lunge.hit) { end.x = c.x; end.y = c.y; }
            const once = new Set(), dir = Math.atan2(lunge.vy, lunge.vx);
            asEnemiesOf(c, ctx).forEach(e => {
                if (once.has(e) || !asBodySeg(e, sx, sy, end.x, end.y, p.width || 30)) return;
                once.add(e);
                const dealt = asHit(c, e, mult, def, p, ctx);
                /* Kẻ đứng ngay mũi lướt bị húc văng đi tiếp */
                if (first && c.side !== 'foe' && ctx.arena && asDist(c.x, c.y, e.x, e.y) < 110 && Math.cos(Math.atan2(e.y - sy, e.x - sx) - dir) > 0.5) VaDap.ram(ctx.arena, c, e, dir, dealt);
            });
            asArea(ctx, c, def, (sx + end.x) / 2, (sy + end.y) / 2, asDist(sx, sy, end.x, end.y) / 2, 0, 0.3, { angle: Math.atan2(end.y - sy, end.x - sx), line: { x1: sx, y1: sy, x2: end.x, y2: end.y } });
            asShake(ctx, p.shake);
        };
        asAfter(time, () => strike(def.power, true));
        for (let i = 1; i <= (p.slashes || 0); i++) asAfter(time + i * (p.slashGap || 0.12), () => strike(def.power * (p.slashPower || 0.3)));
        if (p.haste) asAddStatus(ctx, c, 'buffSpeed', p.hasteDur || 3, p.haste, c, def.id);
    },
    orbit(c, def, p, aim, ctx) {
        AS_RT.constructs.push(asOrbit(c, def, p, ctx, null, AS_RT.clock + 1));
    },
    summon(c, def, p, aim, ctx) {
        const a = Math.atan2(aim.y - c.y, aim.x - c.x);
        const pos = p.follow ? { x: c.x - Math.cos(a) * 40, y: c.y - Math.sin(a) * 40 } : asTargetPoint(c, aim, 200);
        const k = { type: 'summon', owner: c, def, p, x: pos.x, y: pos.y, t: 0.3, until: AS_RT.clock + (p.duration || 8), born: AS_RT.clock, state: 'idle' };
        k.area = asArea(ctx, c, def, k.x, k.y, 26, 0, p.duration || 8, { follow: k, telegraph: false, summon: true, icon: def.icon });
        AS_RT.constructs.push(k);
        asSpawnFx(ctx, 'cast', pos.x, pos.y, { element: def.element, elements: asElements(def) });
    },
    chain(c, def, p, aim, ctx) {
        const foes = asEnemiesOf(c, ctx).filter(e => asDist(e.x, e.y, c.x, c.y) <= (p.range || 460));
        let cur = asNearest(foes, aim.x, aim.y, Infinity) || null;
        if (!cur) return;
        const hit = new Set();
        let fromX = c.x, fromY = c.y, mult = def.power;
        for (let i = 0; i <= (p.jumps || 3) && cur; i++) {
            const target = cur, fx0 = fromX, fy0 = fromY, m = mult;
            hit.add(target);
            asAfter(i * 0.08, () => {
                if (!asAlive(target)) return;
                asArc(ctx, fx0, fy0, target.x, target.y, def);
                asHit(c, target, m, def, p, ctx);
            });
            fromX = target.x; fromY = target.y; mult *= p.decay || 0.8;
            cur = asNearest(asEnemiesOf(c, ctx), fromX, fromY, p.jumpRange || 200, hit);
        }
    },
    shield(c, def, p, aim, ctx) {
        (p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => {
            asAddStatus(ctx, u, 'shield', p.duration || 5, (u.maxHp || 100) * p.shield, c);
            if (p.thorns) asAddStatus(ctx, u, 'thorns', p.duration || 5, p.thorns, c, def.id);
            asArea(ctx, u, def, u.x, u.y, (u.r || 18) + 22, 0, p.duration || 5, { follow: u, telegraph: false });
        });
    },
    heal(c, def, p, aim, ctx) {
        (p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => {
            if (typeof ctx.heal === 'function') ctx.heal(u, (u.maxHp || 100) * (p.heal || 0));
            if (p.regen) AS_RT.dots.push({ source: c, target: u, hps: (u.maxHp || 100) * p.regen, until: AS_RT.clock + (p.duration || 4), next: AS_RT.clock + ACTION_DOT_TICK });
            asSpawnFx(ctx, 'heal', u.x, u.y, { element: def.element, elements: asElements(def) });
        });
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 40, 0, 0.6, { follow: c, telegraph: false });
    },
    buff(c, def, p, aim, ctx) {
        (p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => {
            if (p.atkUp) asAddStatus(ctx, u, 'buffAtk', p.duration || 6, p.atkUp, c, def.id);
            if (p.haste) asAddStatus(ctx, u, 'buffSpeed', p.duration || 6, p.haste, c, def.id);
            asSpawnFx(ctx, 'levelup', u.x, u.y, { element: def.element, elements: asElements(def) });
        });
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 30, 0, p.duration || 6, { follow: c, telegraph: false });
    },
    trap(c, def, p, aim, ctx) {
        const pt = asTargetPoint(c, aim, p.range);
        const n = p.count || 1;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            const s = asClamp(pt.x + (n > 1 ? Math.cos(a) * (p.spreadR || 0) : 0), pt.y + (n > 1 ? Math.sin(a) * (p.spreadR || 0) : 0), ctx);
            const k = { type: 'trap', owner: c, def, p, x: s.x, y: s.y, armAt: AS_RT.clock + (p.arm || 0.4), until: AS_RT.clock + (p.life || 10) };
            k.area = asArea(ctx, c, def, s.x, s.y, p.trigger || 40, 0, p.life || 10, { telegraph: false, trap: true, icon: def.icon });
            AS_RT.constructs.push(k);
        }
    },
    vortex(c, def, p, aim, ctx) {
        const tp = asTargetPoint(c, aim, p.range), pt = asClamp(tp.x, tp.y, ctx);
        const delay = c.side === 'foe' ? ACTION_FOE_MIN_DELAY : 0;
        const ar = asArea(ctx, c, def, pt.x, pt.y, p.radius, delay, p.duration || 2.5);
        asAfter(delay, () => { if (!(ar && ar.dispelled)) AS_RT.constructs.push({ type: 'vortex', owner: c, def, p, x: pt.x, y: pt.y, next: AS_RT.clock, until: AS_RT.clock + (p.duration || 2.5), zone: ar }); });
    },
    swarm(c, def, p, aim, ctx) {
        const base = Math.atan2(aim.y - c.y, aim.x - c.x);
        const n = p.count || 8;
        const full = (p.spread || 0) >= Math.PI * 2 - 0.01;
        const waves = Math.max(1, p.waves || 1), gap = p.waveGap || 0.15, windup = p.windup || 0;
        if (windup && typeof ActionFx !== 'undefined') ActionFx.spawn('sword_halo', c.x, c.y, { count: n, duration: windup + waves * gap + 0.1, follow: c, element: def.element, tier: def.tier || 0 });
        for (let w = 0; w < waves; w++) {
            asAfter(windup + w * gap, () => {
                if (c.state === 'dead') return;
                for (let i = w; i < n; i += waves) {
                    const a = full ? base + (i / n) * Math.PI * 2 : base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * (p.spread || 1));
                    asProjectile(ctx, c, def, p, c.x, c.y, a, { homing: p.turn || 5, range: (p.speed || 340) * (p.life || 2.5), swarm: true });
                }
                if (w === waves - 1 && windup && typeof ActionFx !== 'undefined') {
                    const d = Math.hypot(aim.x - c.x, aim.y - c.y);
                    asAfter(Math.min(1.6, d / (p.speed || 400) + 0.15), () => ActionFx.spawn('sword_burst', aim.x, aim.y, { element: def.element, elements: asElements(def), tier: def.tier || 0 }));
                }
            });
        }
    }
};

function asCdKey(id) { return 'skill:' + id; }

function asCooldownOf(caster, def) {
    /* Chiêu thức tự do ở Thiên Cảnh (TU_DO, thienphu.js): R từ Diệt Thiên, chiêu 1 đến 5 từ Nghịch Thiên; chỉ còn cách nhau một nhịp ra tay */
    const mine = caster.isPlayer && typeof tuDo === 'function', ult = def.slotKind === 'ult';
    if (mine && tuDo(ult ? 'r_hoi' : 'c_hoi')) return ult ? TU_DO_NHIP.r : TU_DO_NHIP.c;
    const nhanh = mine && !ult && tuDo('c_nhanh') ? 0.5 : 1;
    const rate = asCastRate(caster);
    const path = caster.side === 'player' && typeof state !== 'undefined' ? (ACTION_PATH_CD[state.daoPath] || 1) : 1;
    const foe = caster.side === 'foe' ? ACTION_FOE_CD_MULT : 1;
    return def.cooldown * nhanh * path * foe * asCdrMul(caster) / rate;
}

function asCastRate(unit) {
    if (typeof actionSpeedOf !== 'function') return 1;
    const s = actionSpeedOf(unit);
    const v = typeof s === 'number' ? s : (s && (s.rate != null ? s.rate : s.attack != null ? s.attack : s.cast)) || 1;
    return Math.max(0.5, Math.min(2.5, v));
}

function asCanAct(caster, ctx) {
    if (!asAlive(caster)) return false;
    if (caster.state === 'stagger' || caster.state === 'dodge') return false;
    if ((caster.silenceUntil || 0) > asNowMs(ctx)) return false;
    return !((caster.stunUntil || 0) > asNowMs(ctx));
}

/* Số ngẫu nhiên có hạt giống (mulberry32): hai máy PvP dựng cùng một chiêu thì ra cùng đạn, cùng điểm rơi */
function asSeeded(seed) {
    let a = (Number(seed) >>> 0) || 1;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function asRand(p) { return (p && typeof p.rng === 'function') ? p.rng : Math.random; }
function asNewSeed() { return (Math.random() * 4294967296) >>> 0; }

/* free: chiêu đã trả hồi chiêu và linh lực ở máy gửi (PvP), chỉ dựng lại hiệu ứng */
function asCastDef(caster, def, aim, ctx, seed, free) {
    asSync(ctx);
    if (!def || !caster || !asAlive(caster) || (!free && !asCanAct(caster, ctx))) return false;
    caster.cooldowns = caster.cooldowns || {};
    const key = asCdKey(def.id);
    if (!free && (caster.cooldowns[key] || 0) > AS_RT.clock) return false;
    const cd = asCooldownOf(caster, def);
    caster.cooldowns[key] = AS_RT.clock + cd;
    caster.cooldowns[key + ':total'] = cd;
    const p = Object.assign({}, def.params || {}, { rng: asSeeded(seed != null ? seed : asNewSeed()) });
    const point = aim || { x: caster.x + Math.cos(caster.facing || 0) * 100, y: caster.y + Math.sin(caster.facing || 0) * 100 };
    if (def.type !== 'dash') caster.anim = { name: 'cast', t: 0, skill: def.id, type: def.type, pose: def.pose || null };
    caster.castPose = def.pose || null;
    caster.facing = Math.atan2(point.y - caster.y, point.x - caster.x);
    const F = asFxApi(ctx);
    /* Chiêu tự sáng có phần mở màn riêng, không chồng thêm pháp trận chung */
    if (F && typeof F.castCue === 'function' && !def.created) F.castCue(caster, def, point, p);
    if (def.created) { sangPlay(caster, def, p, point, ctx); return true; }
    const handler = (def.relicFx && ACTION_RELIC_HANDLERS[def.relicFx]) || ACTION_TYPE_HANDLERS[def.type];
    const run = () => {
        if (!asAlive(caster)) return;
        if (handler) handler(caster, def, p, point, ctx);
        asRiders(caster, def, p, point, ctx);
    };
    if (p.dashFirst) {
        ACTION_TYPE_HANDLERS.dash(caster, Object.assign({}, def, { power: p.riderPower || 0 }), { distance: p.dashFirst, time: 0.18, width: 40, rng: p.rng }, point, ctx);
        asAfter(0.2, run);
    } else run();
    return true;
}

/* Thánh bảo: hiệu ứng trận theo điển tích; chạy cả khi phát lại trên máy đối thủ (PvP) */
const ACTION_RELIC_DOMAIN_R = 170;
const ACTION_RELIC_DOMAIN_S = 6;
const ACTION_RELIC_DOMAIN_TAKEN = -0.5;
const ACTION_RELIC_SQUARE = 150;
const ACTION_RELIC_TRAP_R = 210;
const ACTION_RELIC_TRAP_S = 3;
const ACTION_RELIC_TRAP_TICKS = 6;
const ACTION_RELIC_EXECUTE = 0.2;
const ACTION_RELIC_BOSS_TAKEN = 0.3;
const ACTION_RELIC_SMASH_R = 150;
const ACTION_RELIC_SMASH_STUN = 2;
const ACTION_RELIC_REFLECT = 0.75;
const ACTION_RELIC_REFLECT_S = 6;
const ACTION_RELIC_SUMMONS = [-0.9, 0, 0.9];
const ACTION_RELIC_SUMMON_S = 15;
const ACTION_RELIC_SUMMON_SHARE = 0.08;
const ACTION_RELIC_SILENCE_S = 4;
const ACTION_RELIC_WEAKEN = -0.4;
const ACTION_RELIC_WEAKEN_S = 8;
const ACTION_RELIC_PHANTOMS = 3;
const ACTION_RELIC_PHANTOM_R = 95;
const ACTION_RELIC_HEAL = 0.3;

function asOwnSide(u) { return u.side === 'foe' ? 'foe' : 'player'; }
function asProjectileList(ctx) {
    if (ctx && ctx.arena && Array.isArray(ctx.arena.projectiles)) return ctx.arena.projectiles;
    return ctx && typeof ctx.projectiles === 'function' ? ctx.projectiles() : [];
}

const ACTION_RELIC_HANDLERS = {
    taiji(c, def, p, aim, ctx) {
        asAddStatus(ctx, c, 'vulnerable', ACTION_RELIC_DOMAIN_S, ACTION_RELIC_DOMAIN_TAKEN, c, 'taiji');
        const ar = asArea(ctx, c, def, c.x, c.y, ACTION_RELIC_DOMAIN_R, 0, ACTION_RELIC_DOMAIN_S, { follow: c, telegraph: false, relic: 'taiji' });
        AS_RT.constructs.push({ type: 'domain', owner: c, def, p, x: c.x, y: c.y, until: AS_RT.clock + ACTION_RELIC_DOMAIN_S, area: ar });
    },
    tru_tien(c, def, p, aim, ctx) {
        const tp = asTargetPoint(c, aim, 480), pt = asClamp(tp.x, tp.y, ctx);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
            asArea(ctx, c, def, pt.x + sx * ACTION_RELIC_SQUARE, pt.y + sy * ACTION_RELIC_SQUARE, 28, 0, ACTION_RELIC_TRAP_S, { telegraph: false, relic: 'tru_tien_sword', icon: '🗡️' });
        });
        asArea(ctx, c, def, pt.x, pt.y, ACTION_RELIC_TRAP_R, 0, ACTION_RELIC_TRAP_S, { telegraph: false, relic: 'tru_tien' });
        asEnemiesOf(c, ctx).forEach(e => { if (asIsBoss(e) && asDist(e.x, e.y, pt.x, pt.y) <= ACTION_RELIC_TRAP_R + (e.r || 16)) asAddStatus(ctx, e, 'vulnerable', ACTION_RELIC_TRAP_S, ACTION_RELIC_BOSS_TAKEN, c, 'tru_tien'); });
        const mdef = Object.assign({}, def, { dmgType: 'magic' });
        for (let i = 0; i < ACTION_RELIC_TRAP_TICKS; i++) {
            asAfter((i + 1) * ACTION_RELIC_TRAP_S / ACTION_RELIC_TRAP_TICKS, () => {
                asCircle(c, pt.x, pt.y, ACTION_RELIC_TRAP_R, def.power / ACTION_RELIC_TRAP_TICKS, mdef, p, ctx);
                asEnemiesOf(c, ctx).forEach(e => {
                    if (asIsBoss(e) || e.remote || e.side !== 'foe' || asDist(e.x, e.y, pt.x, pt.y) > ACTION_RELIC_TRAP_R + (e.r || 16)) return;
                    if (e.hp / (e.maxHp || 1) < ACTION_RELIC_EXECUTE && typeof ctx.kill === 'function') { asSpawnFx(ctx, 'explosion', e.x, e.y, { element: 'Kim', elements: asElements(def), radius: 40 }); ctx.kill(e); }
                });
                asShake(ctx, 3);
            });
        }
    },
    tam_bao(c, def, p, aim, ctx) {
        const tp = asTargetPoint(c, aim, 420), pt = asClamp(tp.x, tp.y, ctx);
        const ar = asArea(ctx, c, def, pt.x, pt.y, ACTION_RELIC_SMASH_R, 0.35, 0.4);
        const sp = Object.assign({}, p, { stun: ACTION_RELIC_SMASH_STUN, stunChance: null });
        asAfter(0.35, () => {
            if (ar && ar.dispelled) return;
            asCircle(c, pt.x, pt.y, ACTION_RELIC_SMASH_R, def.power * asAreaMul(ar), def, sp, ctx);
            asSpawnFx(ctx, 'explosion', pt.x, pt.y, { element: def.element, elements: asElements(def), radius: ACTION_RELIC_SMASH_R });
            asShake(ctx, 8);
        });
        asAddStatus(ctx, c, 'thorns', ACTION_RELIC_REFLECT_S, ACTION_RELIC_REFLECT, c, 'tam_bao');
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 26, 0, ACTION_RELIC_REFLECT_S, { follow: c, telegraph: false });
    },
    chieu_yeu(c, def, p, aim, ctx) {
        const sdef = Object.assign({}, def, { power: def.power * ACTION_RELIC_SUMMON_SHARE, icon: '👹' });
        ACTION_RELIC_SUMMONS.forEach(off => {
            ACTION_TYPE_HANDLERS.summon(c, sdef, { duration: ACTION_RELIC_SUMMON_S, every: 0.8, range: 520, follow: true, speed: 620, radius: 14, shots: 1, offsetAng: off, rng: p.rng }, aim, ctx);
        });
    },
    that_bao(c, def, p, aim, ctx) {
        const target = asNearest(asEnemiesOf(c, ctx), aim.x, aim.y, 520) || asNearest(asEnemiesOf(c, ctx), c.x, c.y, 520);
        if (!target) return;
        asArc(ctx, c.x, c.y, target.x, target.y, def, ACTION_ARC_LIFE * 3);
        asHit(c, target, def.power, def, p, ctx);
        const control = asIsBoss(target) ? ACTION_BOSS_CONTROL : 1;
        target.silenceUntil = Math.max(target.silenceUntil || 0, asNowMs(ctx) + ACTION_RELIC_SILENCE_S * 1000 * control);
        asAddStatus(ctx, target, 'silence', ACTION_RELIC_SILENCE_S * control, 1, c, 'that_bao');
        asAddStatus(ctx, target, 'buffAtk', ACTION_RELIC_WEAKEN_S, ACTION_RELIC_WEAKEN, c, 'that_bao_weak');
        if (target.castHold && typeof asChannelStop === 'function') asChannelStop(target, ctx);
        const F = asFxApi(ctx);
        if (F && typeof F.number === 'function') F.number(target.x, target.y - (target.r || 18) - 30, 'Phong ấn', 'combo');
    },
    tiep_dan(c, def, p, aim, ctx) {
        const foes = asEnemiesOf(c, ctx).slice().sort((a, b) => asDist(a.x, a.y, aim.x, aim.y) - asDist(b.x, b.y, aim.x, aim.y));
        for (let i = 0; i < ACTION_RELIC_PHANTOMS; i++) {
            const t = foes.length ? foes[i % foes.length] : null;
            const x = t ? t.x : aim.x, y = t ? t.y : aim.y;
            const ar = asArea(ctx, c, def, x, y, ACTION_RELIC_PHANTOM_R, 0.25 + i * 0.3, 0.4, { telegraph: false, relic: 'tiep_dan' });
            asAfter(0.25 + i * 0.3, () => {
                if (ar && ar.dispelled) return;
                asCircle(c, x, y, ACTION_RELIC_PHANTOM_R, def.power / ACTION_RELIC_PHANTOMS * asAreaMul(ar), def, p, ctx);
                asSpawnFx(ctx, 'explosion', x, y, { element: def.element, elements: asElements(def), radius: ACTION_RELIC_PHANTOM_R });
                asShake(ctx, 5);
            });
        }
        asAfter(0.25 + ACTION_RELIC_PHANTOMS * 0.3, () => {
            if (!asAlive(c)) return;
            if (typeof ctx.heal === 'function') ctx.heal(c, (c.maxHp || 100) * ACTION_RELIC_HEAL);
            c.statuses = (c.statuses || []).filter(st => !ACTION_RELIC_DEBUFFS.includes(st.kind) || (st.kind === 'vulnerable' && st.value < 0));
            c.stunUntil = 0;
            c.silenceUntil = 0;
            c.freezeUntil = 0;
            asSpawnFx(ctx, 'heal', c.x, c.y, { element: def.element, elements: asElements(def) });
        });
    }
};

/* Cơ chế phụ của hợp chiêu: hút về điểm rơi, nổ quanh thân, nổ tại điểm, mưa đạn, hộ thể */
function asRiders(caster, def, p, point, ctx) {
    const rp = p.riderPower || 0;
    const rdef = Object.assign({}, def, { power: rp });
    const tp = asTargetPoint(caster, point, p.range || 420), pt = asClamp(tp.x, tp.y, ctx);
    if (p.pullR) {
        asArea(ctx, caster, def, pt.x, pt.y, p.pullR, 0, 0.4, { telegraph: false });
        asEnemiesOf(caster, ctx).forEach(e => {
            const d = asDist(e.x, e.y, pt.x, pt.y);
            if (d > p.pullR + (e.r || 16) || d < 6) return;
            const step = Math.min(d - 6, (p.pull || 140) * (asIsBoss(e) ? 0.3 : 1));
            AS_RT.pushes.push({ e, vx: (pt.x - e.x) / d * step / 0.25, vy: (pt.y - e.y) / d * step / 0.25, t: 0.25 });
        });
    }
    if (p.novaR && rp > 0) asAfter(0.15, () => {
        if (!asAlive(caster)) return;
        asArea(ctx, caster, def, caster.x, caster.y, p.novaR, 0, 0.4, { follow: caster, telegraph: false });
        asCircle(caster, caster.x, caster.y, p.novaR, rp, rdef, p, ctx);
    });
    if (p.blastAt && rp > 0) {
        const ar = asArea(ctx, caster, def, pt.x, pt.y, p.blastAt, 0.35, 0.4);
        asAfter(0.35, () => {
            if (ar && ar.dispelled) return;
            asCircle(caster, pt.x, pt.y, p.blastAt, rp * asAreaMul(ar), rdef, p, ctx);
            asSpawnFx(ctx, 'explosion', pt.x, pt.y, { element: def.element, elements: asElements(def), elements: asElements(def), radius: p.blastAt });
        });
    }
    if (p.extraBolts && rp > 0) {
        const n = Math.max(1, Math.min(8, p.extraBolts | 0));
        const base = Math.atan2(point.y - caster.y, point.x - caster.x);
        const bdef = Object.assign({}, def, { power: rp / n });
        for (let i = 0; i < n; i++) asProjectile(ctx, caster, bdef, Object.assign({}, p, { pierce: 0, speed: 600, radius: 12, range: 520 }), caster.x, caster.y, base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 0.6));
    }
    if (p.selfShield) asAddStatus(ctx, caster, 'shield', 4, (caster.maxHp || 100) * Math.min(ACTION_SUPPORT_CAPS.shield, p.selfShield), caster);
    if (p.selfHeal && typeof ctx.heal === 'function') ctx.heal(caster, (caster.maxHp || 100) * Math.min(ACTION_SUPPORT_CAPS.heal, p.selfHeal));
    if (p.selfAtk) asAddStatus(ctx, caster, 'buffAtk', 5, Math.min(ACTION_SUPPORT_CAPS.atkUp, p.selfAtk), caster, def.id);
}

/* Ngọc hộ: mỗi lần pháp bảo khai hỏa ngưng một lớp hộ thuẫn mỏng */
function asGuard(ctx, caster, def) {
    if (!(def.guard > 0)) return;
    asAddStatus(ctx, caster, 'shield', ACTION_LB_GUARD_DUR, (caster.maxHp || 100) * def.guard * ACTION_LB_GUARD_SHIELD, caster);
}

/* Linh lực do kỹ năng tự trừ theo giai pháp bảo; sàn đấu không còn tìm thấy kỹ năng qua state.actionSkills.active nên không trừ lần hai */
function actionCast(slot, ctx, seed) {
    if (!ctx || !ctx.player || !(slot >= 0 && slot < ACTION_ACTIVE_SLOTS)) return false;
    const base = actionSlotSkill(slot);
    if (!base) return false;
    const p = ctx.player;
    p.cooldowns = p.cooldowns || {};
    if ((p.cooldowns[asCdKey(base.id)] || 0) > AS_RT.clock) return false;
    const free = p.qiFree > 0 && luckHit(p.qiFree, 0.4);
    const cost = actionQiNeed(p, base.qi);
    if (!free && typeof p.qi === 'number' && p.qi < cost) { asSay(ctx, 'Không đủ linh lực'); return false; }
    const def = asPrepareCast(p, base, ctx);
    if (!asCastDef(p, def, ctx.aim, ctx, seed != null ? seed : ctx.seed)) return false;
    if (!free && typeof p.qi === 'number') p.qi = Math.max(0, p.qi - cost);
    asGuard(ctx, p, def);
    asAfterCast(ctx, p, def, asItemOfDef(base));
    return true;
}

function actionQiCost(slot) {
    const def = slot >= 0 && slot < ACTION_ACTIVE_SLOTS ? actionSlotSkill(slot) : null;
    return def ? def.qi : 0;
}

/* Dựng lại chiêu đã phân giải (def thuần dữ liệu từ slotSkill) của máy khác: mọi số được kẹp quanh mẫu để def lạ không phá trận */
function asSafeNum(v, lo, hi, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
}

function asSafeElements(list, fallback) {
    const els = Array.isArray(list) ? [...new Set(list.filter(e => ACTION_ELEMENTS.includes(e)))].slice(0, ACTION_ELEMENTS.length) : [];
    return els.length ? els : [fallback];
}

function asSanitizeDef(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.created) return sangUnpack(raw);
    const t = ACTION_SKILL_MAP[raw.template] || ACTION_SKILL_MAP[raw.id];
    if (!t) return null;
    const src = raw.params && typeof raw.params === 'object' ? raw.params : {};
    const params = {};
    Object.keys(t.params || {}).forEach(k => {
        const base = t.params[k];
        const cap = ACTION_REMOTE_EXTRA_PARAMS[k];
        if (Array.isArray(base)) params[k] = base.map((b, i) => asSafeNum(Array.isArray(src[k]) ? src[k][i] : b, 0, Array.isArray(cap) ? cap[i] : Math.max(b, 1) * ACTION_REMOTE_PARAM_MAX, b));
        else if (typeof base === 'number') params[k] = asSafeNum(src[k], 0, typeof cap === 'number' ? Math.max(cap, base) : Math.max(base, 1) * ACTION_REMOTE_PARAM_MAX, base);
        else params[k] = base;
    });
    Object.keys(ACTION_REMOTE_EXTRA_PARAMS).forEach(k => {
        if (params[k] != null || src[k] == null) return;
        const cap = ACTION_REMOTE_EXTRA_PARAMS[k];
        if (Array.isArray(cap)) { if (Array.isArray(src[k])) params[k] = cap.map((c, i) => asSafeNum(src[k][i], 0, c, 0)); }
        else params[k] = asSafeNum(src[k], 0, cap, 0);
    });
    return {
        id: typeof raw.id === 'string' ? raw.id.slice(0, 80) : t.id, name: typeof raw.name === 'string' ? raw.name.slice(0, 60) : t.name,
        icon: typeof raw.icon === 'string' ? raw.icon.slice(0, 8) : t.icon, type: t.type, template: t.id, templateName: t.name,
        element: ACTION_ELEMENT_TINT[raw.element] ? raw.element : t.element, tier: t.tier, path: typeof raw.path === 'string' ? raw.path : null,
        tags: t.tags, fx: t.fx, params, qi: 0, dmgType: raw.dmgType === 'magic' ? 'magic' : raw.dmgType === 'phys' ? 'phys' : null,
        elements: asSafeElements(raw.elements, ACTION_ELEMENT_TINT[raw.element] ? raw.element : t.element), crit: !!raw.crit, fused: !!raw.fused,
        pose: typeof raw.pose === 'string' && ACTION_REMOTE_POSE.test(raw.pose) ? raw.pose : null, relicFx: ACTION_RELIC_FX.includes(raw.relicFx) ? raw.relicFx : null, cat: typeof raw.cat === 'string' ? raw.cat.slice(0, 6) : null,
        fx2: typeof raw.fx2 === 'string' ? raw.fx2.slice(0, 30) : null, rarity: asSafeNum(raw.rarity, 0, ACTION_RARITY.length - 1, 1),
        power: asSafeNum(raw.power, 0, Math.max(t.power, 1) * ACTION_REMOTE_POWER_MAX, t.power),
        cooldown: asSafeNum(raw.cooldown, ACTION_LB_MIN_CD, Math.max(t.cooldown, 1) * ACTION_REMOTE_PARAM_MAX, t.cooldown)
    };
}

function actionCastDef(entity, def, aim, ctx, seed) {
    const safe = asSanitizeDef(def);
    if (!safe || !entity || !ctx) return false;
    const point = aim && Number.isFinite(Number(aim.x)) && Number.isFinite(Number(aim.y)) ? { x: Number(aim.x), y: Number(aim.y) } : null;
    return asCastDef(entity, safe, point, ctx, seed, true);
}

/* ---------- giữ phím: tụ lực (thả ra mới phát) và duy trì (giữ là phát liên tục) ---------- */
function asChargedDef(def, k) {
    const q = Math.max(0, Math.min(1, Number(k) || 0));
    const mul = ACTION_CHARGE_POWER[0] + (ACTION_CHARGE_POWER[1] - ACTION_CHARGE_POWER[0]) * q;
    const reach = 1 + ACTION_CHARGE_REACH * q;
    const params = Object.assign({}, def.params || {});
    ACTION_CHARGE_REACH_KEYS.forEach(key => { if (typeof params[key] === 'number') params[key] *= reach; });
    return Object.assign({}, def, { power: def.power * mul, params, chargeK: q });
}

function actionHoldOf(slot) {
    const def = slot >= 0 && slot < ACTION_ACTIVE_SLOTS ? actionSlotSkill(slot) : null;
    return def ? def.hold || null : null;
}

function actionHoldReady(slot, ctx) {
    const def = slot >= 0 && slot < ACTION_ACTIVE_SLOTS ? actionSlotSkill(slot) : null;
    const p = ctx && ctx.player;
    if (!def || !p || !asCanAct(p, ctx)) return false;
    if (((p.cooldowns && p.cooldowns[asCdKey(def.id)]) || 0) > AS_RT.clock) return false;
    const need = actionQiNeed(p, def.hold === 'channel' ? def.qi * ACTION_CHANNEL_START_QI : def.qi);
    if (typeof p.qi === 'number' && p.qi < need) { asSay(ctx, 'Không đủ linh lực'); return false; }
    return true;
}

function actionCastCharged(slot, ctx, k, seed) {
    if (!ctx || !ctx.player || !(slot >= 0 && slot < ACTION_ACTIVE_SLOTS)) return false;
    const base = actionSlotSkill(slot);
    if (!base) return false;
    const p = ctx.player;
    const free = p.qiFree > 0 && luckHit(p.qiFree, 0.4);
    const cost = actionQiNeed(p, base.qi);
    if (!free && typeof p.qi === 'number' && p.qi < cost) { asSay(ctx, 'Không đủ linh lực'); return false; }
    const def = asPrepareCast(p, base, ctx);
    const charged = asChargedDef(def, k);
    if (!asCastDef(p, charged, ctx.aim, ctx, seed != null ? seed : ctx.seed)) return false;
    if (!free && typeof p.qi === 'number') p.qi = Math.max(0, p.qi - cost);
    asGuard(ctx, p, def);
    asAfterCast(ctx, p, charged, asItemOfDef(base));
    return true;
}

function actionCastDefCharged(entity, def, aim, ctx, seed, k) {
    const safe = asSanitizeDef(def);
    if (!safe || !entity || !ctx) return false;
    const point = aim && Number.isFinite(Number(aim.x)) && Number.isFinite(Number(aim.y)) ? { x: Number(aim.x), y: Number(aim.y) } : null;
    return asCastDef(entity, asChargedDef(safe, k), point, ctx, seed, true);
}

function actionCastForCharged(entity, skillId, target, ctx, k) {
    const def = ACTION_SKILL_MAP[skillId];
    if (!def || !entity) return false;
    const aim = target ? { x: target.x, y: target.y } : null;
    return asCastDef(entity, asChargedDef(def, k), aim, ctx);
}

/* Sức một lần ra chiêu đầy đủ, để duy trì cho cùng mức sát thương mỗi giây (nhân ACTION_CHANNEL_DPS) */
function asCastValue(def) {
    const p = def.params || {};
    switch (def.type) {
        case 'rain': return def.power * (p.strikes || 6) * 0.5;
        case 'nova': return def.power * (p.rings || 1);
        case 'vortex': return def.power * (p.duration || 2.5) / (p.tick || 0.25) + (p.burst || 0);
        case 'heal': return (p.heal || 0) + (p.regen || 0) * (p.duration || 4);
        default: return def.power;
    }
}

function asChannelArea(ctx, ch) {
    const def = ch.def, p = ch.p, c = ch.caster;
    if (def.type === 'beam') return asArea(ctx, c, def, c.x, c.y, (p.width || 28) / 2, 0, 1e6, { telegraph: false, channel: true, shape: 'line', angle: c.facing || 0, length: p.range || 600, width: p.width || 28 });
    if (def.type === 'nova' || def.type === 'heal') return asArea(ctx, c, def, c.x, c.y, def.type === 'heal' ? (c.r || 18) + 50 : p.radius || 150, 0, 1e6, { telegraph: false, channel: true, follow: c });
    return asArea(ctx, c, def, c.x, c.y, def.type === 'rain' ? p.radius || 160 : p.radius || 140, 0, 1e6, { telegraph: false, channel: true });
}

function asChannelStart(caster, def, ctx, opts = {}) {
    asSync(ctx);
    if (!def || !caster || !asAlive(caster) || (!opts.free && !asCanAct(caster, ctx))) return false;
    asChannelStop(caster, ctx);
    const p = Object.assign({}, def.params || {}, { rng: asSeeded(opts.seed != null ? opts.seed : asNewSeed()) });
    const pt = Object.assign({}, p, { stun: 0, stunChance: 0, root: 0, knock: 0, burn: 0, lifesteal: p.lifesteal ? p.lifesteal * 0.5 : 0 });
    const ch = {
        caster, def, p, pt, aimFn: opts.aimFn || null, aim: null, free: !!opts.free, track: opts.track || 0,
        until: opts.maxSec ? AS_RT.clock + opts.maxSec : Infinity, next: AS_RT.clock + ACTION_CHANNEL_TICK,
        tickMult: asCastValue(def) / Math.max(0.5, def.cooldown || 3) * ACTION_CHANNEL_DPS * ACTION_CHANNEL_TICK,
        qiRate: opts.free || !caster.isPlayer || typeof caster.qi !== 'number' ? 0 : actionQiNeed(caster, Math.max(ACTION_CHANNEL_QI_MIN, (def.qi || 0) * ACTION_CHANNEL_QI_RATE))
    };
    caster.anim = { name: 'cast', t: 0, skill: def.id, type: def.type };
    ch.area = asChannelArea(ctx, ch);
    caster.channeling = def.id;
    caster.castHold = 'channel';
    caster.castType = def.type;
    AS_RT.channels.push(ch);
    return true;
}

function asChannelStop(caster, ctx) {
    const i = AS_RT.channels.findIndex(ch => ch.caster === caster);
    if (i < 0) return false;
    const ch = AS_RT.channels[i];
    AS_RT.channels.splice(i, 1);
    if (ch.area) ch.area.dead = true;
    if (!ch.free) {
        caster.cooldowns = caster.cooldowns || {};
        const cd = asCooldownOf(caster, ch.def);
        caster.cooldowns[asCdKey(ch.def.id)] = AS_RT.clock + cd;
        caster.cooldowns[asCdKey(ch.def.id) + ':total'] = cd;
    }
    if (ch.def.type === 'vortex' && ch.p.burst && ch.aim && asAlive(caster)) {
        asCircle(caster, ch.aim.x, ch.aim.y, ch.p.radius || 140, ch.p.burst * 0.5, ch.def, ch.pt, ctx);
        asSpawnFx(ctx, 'explosion', ch.aim.x, ch.aim.y, { element: ch.def.element, elements: asElements(ch.def), radius: ch.p.radius || 140 });
    }
    caster.channeling = null;
    if (caster.castHold === 'channel') caster.castHold = null;
    return true;
}

function asChannelUpdate(dt, ctx) {
    if (!AS_RT.channels.length) return;
    AS_RT.channels.slice().forEach(ch => {
        const c = ch.caster;
        if (!asAlive(c) || (!ch.free && !asCanAct(c, ctx)) || AS_RT.clock >= ch.until) { asChannelStop(c, ctx); return; }
        if (ch.qiRate) {
            c.qi -= ch.qiRate * dt;
            if (c.qi <= 0) { c.qi = 0; asSay(ctx, 'Cạn linh lực'); asChannelStop(c, ctx); return; }
        }
        const want = ch.aimFn ? ch.aimFn() : null;
        const fallback = { x: c.x + Math.cos(c.facing || 0) * 200, y: c.y + Math.sin(c.facing || 0) * 200 };
        const goal = want && Number.isFinite(want.x) ? want : ch.aim || fallback;
        if (!ch.aim || !ch.track) ch.aim = { x: goal.x, y: goal.y };
        else {
            const dx = goal.x - ch.aim.x, dy = goal.y - ch.aim.y, d = Math.hypot(dx, dy), step = ch.track * dt;
            if (d <= step) ch.aim = { x: goal.x, y: goal.y };
            else ch.aim = { x: ch.aim.x + dx / d * step, y: ch.aim.y + dy / d * step };
        }
        const type = ch.def.type;
        if (type === 'rain' || type === 'vortex') {
            const tp = asTargetPoint(c, ch.aim, ch.p.range || 420);
            ch.aim = asClamp(tp.x, tp.y, ctx);
        }
        c.facing = Math.atan2(ch.aim.y - c.y, ch.aim.x - c.x);
        const a = ch.area;
        if (a) {
            if (type === 'beam') { a.x = c.x; a.y = c.y; a.angle = c.facing; }
            else if (type === 'rain' || type === 'vortex') { a.x = ch.aim.x; a.y = ch.aim.y; }
        }
        while (ch.next <= AS_RT.clock && AS_RT.channels.includes(ch)) {
            ch.next += ACTION_CHANNEL_TICK;
            asChannelPulse(ch, ctx);
        }
    });
}

function asChannelPulse(ch, ctx) {
    const c = ch.caster, def = ch.def, p = ch.p, m = ch.tickMult, a = ch.aim;
    if (def.type === 'beam') {
        const len = p.range || 600, w = (p.width || 28) / 2;
        const ex = c.x + Math.cos(c.facing) * len, ey = c.y + Math.sin(c.facing) * len;
        asEnemiesOf(c, ctx).forEach(e => { if (asBodySeg(e, c.x, c.y, ex, ey, w)) asHit(c, e, m, def, ch.pt, ctx); });
    } else if (def.type === 'rain') {
        asCircle(c, a.x, a.y, p.radius || 160, m, def, ch.pt, ctx);
        const rng = asRand(p), ang = rng() * Math.PI * 2, r = rng() * (p.radius || 160);
        asSpawnFx(ctx, 'explosion', a.x + Math.cos(ang) * r, a.y + Math.sin(ang) * r, { element: def.element, elements: asElements(def), radius: p.strikeR || 45 });
    } else if (def.type === 'vortex') {
        asCircle(c, a.x, a.y, p.radius || 140, m, def, ch.pt, ctx);
        if (p.pull) asEnemiesOf(c, ctx).forEach(e => {
            if (asIsBoss(e) || asDist(e.x, e.y, a.x, a.y) > (p.radius || 140) + (e.r || 16)) return;
            const k = Math.min(1, p.pull * ACTION_CHANNEL_TICK * ACTION_CHANNEL_PULL / Math.max(1, asDist(e.x, e.y, a.x, a.y)));
            VaDap.travel(ctx.arena, e, (a.x - e.x) * k, (a.y - e.y) * k);
        });
    } else if (def.type === 'nova') {
        asCircle(c, c.x, c.y, p.radius || 150, m, def, ch.pt, ctx);
    } else if (def.type === 'heal') {
        (p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => { if (typeof ctx.heal === 'function') ctx.heal(u, (u.maxHp || 100) * m, true); });
        asSpawnFx(ctx, 'heal', c.x, c.y, { element: def.element, elements: asElements(def) });
    }
}

/* PvP: tâm pháp của máy bên kia phát lại một lần trên con rối; đòn trúng người chơi ở máy này với lực thật của đối thủ.
   Tâm pháp chỉ tự buff, hồi máu, hộ thuẫn thì chỉ vẽ lại (trạng thái của đối thủ đã theo ảnh chụp sang) */
const ACTION_PASSIVE_SELF_KINDS = ['pulseHeal', 'shieldRegen', 'frenzy', 'mirror', 'haste', 'linhTuc', 'haiNap', 'doatLinh', 'chuThien'];

function asSanitizePassive(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const t = ACTION_PASSIVE_MAP[raw.template] || ACTION_PASSIVE_MAP[raw.id];
    if (!t || !ACTION_PASSIVE_HANDLERS[t.kind]) return null;
    const src = raw.params && typeof raw.params === 'object' ? raw.params : {};
    const params = {};
    Object.keys(t.params || {}).forEach(k => {
        const base = t.params[k];
        if (Array.isArray(base)) params[k] = base.map((b, i) => asSafeNum(Array.isArray(src[k]) ? src[k][i] : b, 0, Math.max(b, 1) * ACTION_REMOTE_PARAM_MAX, b));
        else if (typeof base === 'number') params[k] = asSafeNum(src[k], 0, Math.max(base, 1) * ACTION_REMOTE_PARAM_MAX, base);
        else params[k] = base;
    });
    return {
        id: typeof raw.id === 'string' ? raw.id.slice(0, 80) : t.id, name: t.name, kind: t.kind, template: t.id, element: ACTION_ELEMENT_TINT[raw.element] ? raw.element : t.element,
        tier: t.tier, tags: t.tags, fx: t.fx, params, slotKind: 'passive', qi: 0, dmgType: raw.dmgType === 'magic' ? 'magic' : raw.dmgType === 'phys' ? 'phys' : null,
        elements: asSafeElements(raw.elements, ACTION_ELEMENT_TINT[raw.element] ? raw.element : t.element),
        power: asSafeNum(raw.power, 0, Math.max(t.power, 1) * ACTION_REMOTE_POWER_MAX, t.power),
        interval: asSafeNum(raw.interval, ACTION_LB_MIN_INTERVAL, Math.max(t.interval, 1) * ACTION_REMOTE_PARAM_MAX, t.interval)
    };
}

function actionPassiveDef(entity, def, ctx, seed) {
    const safe = asSanitizePassive(def);
    if (!safe || !entity || !ctx || !asAlive(entity)) return false;
    asSync(ctx);
    if (ACTION_PASSIVE_SELF_KINDS.includes(safe.kind)) {
        asSpawnFx(ctx, safe.kind === 'pulseHeal' ? 'heal' : 'levelup', entity.x, entity.y, { element: safe.element });
        return true;
    }
    const handler = ACTION_PASSIVE_HANDLERS[safe.kind];
    const r = handler(entity, safe, { power: safe.power, interval: safe.interval, p: Object.assign({}, safe.params, { rng: asSeeded(seed != null ? seed : asNewSeed()) }) }, ctx);
    return r !== false;
}

function actionChannelStart(slot, ctx, seed) {
    if (!ctx || !ctx.player || !(slot >= 0 && slot < ACTION_ACTIVE_SLOTS)) return false;
    const def = actionSlotSkill(slot);
    if (!def || !actionHoldReady(slot, ctx)) return false;
    if (!asChannelStart(ctx.player, def, ctx, { aimFn: () => ctx.aim, seed })) return false;
    asGuard(ctx, ctx.player, def);
    asAfterCast(ctx, ctx.player, def, asItemOfDef(def));
    return true;
}

function actionChannelDef(entity, def, aimFn, ctx, opts = {}) {
    const safe = asSanitizeDef(def);
    if (!safe || !entity || !ctx) return false;
    return asChannelStart(entity, safe, ctx, Object.assign({ free: true }, opts, { aimFn }));
}

function actionChannelFor(entity, skillId, aimFn, ctx, opts = {}) {
    const def = ACTION_SKILL_MAP[skillId];
    if (!def || !entity) return false;
    return asChannelStart(entity, def, ctx, Object.assign({}, opts, { aimFn }));
}

function actionChannelStop(entity, ctx) {
    return asChannelStop(entity, ctx || AS_RT.ctx);
}

function actionChanneling(entity) {
    return AS_RT.channels.some(ch => ch.caster === entity);
}

function actionCastFor(entity, skillId, target, ctx) {
    const def = ACTION_SKILL_MAP[skillId];
    if (!def || !entity) return false;
    const aim = target ? { x: target.x, y: target.y } : null;
    return asCastDef(entity, def, aim, ctx);
}

function actionSkillReady(entity, skillId) {
    const cds = entity && entity.cooldowns;
    return !cds || (cds[asCdKey(skillId)] || 0) <= AS_RT.clock;
}

function actionSkillInfo(id) {
    const def = ACTION_SKILL_MAP[id] || asSlotLayout().active.map(it => it && actionLbSkill(it, 'active')).find(d => d && d.id === id);
    if (!def) return null;
    const p = def.params || {};
    let reach;
    switch (def.type) {
        case 'bolt': case 'fan': case 'beam': reach = p.range || 520; break;
        case 'blast': case 'rain': case 'vortex': case 'trap': reach = (p.range || 400) + (p.radius || 60) * 0.5; break;
        case 'nova': reach = p.radius || 150; break;
        case 'dash': reach = p.distance || 220; break;
        case 'chain': reach = p.range || 460; break;
        case 'swarm': reach = (p.speed || 360) * (p.life || 2.5) * 0.6; break;
        case 'summon': reach = p.range || 480; break;
        default: reach = Infinity;
    }
    return { id, name: def.name, type: def.type, element: def.element, cooldown: def.cooldown, qi: def.qi, reach, selfCast: ACTION_SELF_TYPES.includes(def.type) && def.type !== 'nova', telegraph: ['blast', 'rain', 'vortex'].includes(def.type), icon: def.icon };
}

function asHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}

function actionFoeSkills(enemy) {
    if (!enemy) return [];
    const realm = enemy.realmIndex != null ? enemy.realmIndex : asRealmOf(enemy);
    const kind = enemy.kind || 'human';
    const prefer = ACTION_KIND_TYPES[kind] || ACTION_KIND_TYPES.human;
    const els = enemy.elements || [];
    const usable = ACTION_SKILLS.filter(d => d.foe !== false && d.realm <= realm);
    let pool = usable.filter(d => prefer.includes(d.type));
    if (!pool.length) pool = usable;
    if (!pool.length) pool = [ACTION_SKILL_MAP.kiem_khi_tram];
    let count = ACTION_FOE_SKILL_COUNT[enemy.tier] || 1;
    if (enemy.bossId || enemy.boss) count += 1;
    const seed = asHash(`${enemy.name || ''}|${kind}`);
    const main = asPlayerMainElements();
    const counterW = enemy.tier && enemy.tier !== 'Thường' || enemy.boss || enemy.bossId ? ACTION_FOE_COUNTER_ELITE : ACTION_FOE_COUNTER_BASE;
    const ranked = pool.map(d => ({ d, score: (els.includes(d.element) ? 2 : 0) + (d.path && d.path === enemy.path ? 1 : 0) + d.realm / 40 + ((asHash(d.id) ^ seed) % 1000) / 600
        + (main.some(m => asKhac(d.element, m)) ? counterW : 0) }))
        .sort((a, b) => b.score - a.score).map(x => x.d);
    const out = [];
    const types = new Set();
    ranked.forEach(d => { if (out.length < count && !types.has(d.type)) { out.push(d.id); types.add(d.type); } });
    ranked.forEach(d => { if (out.length < count && !out.includes(d.id)) out.push(d.id); });
    return out;
}

/* Chiêu lướt lao vào vật cứng: phe ta dội chấn động ra quanh, địch thì choáng vì tự húc. Trả false là dừng hẳn */
function asLungeHit(m, hit, ctx) {
    const c = m.e, def = m.lunge, A = ctx.arena;
    m.hit = m.hit || hit;
    if (c.side === 'foe') return !VaDap.crash(A, c, hit);
    const z = def.power > 0 ? VaDap.shock(A, c, hit) : null;
    if (z) asEnemiesOf(c, ctx).forEach(e => {
        if (asDist(e.x, e.y, z.x, z.y) <= z.r + (e.r || 16)) VaDap.dem.dmg += asDealFlat(c, e, asBaseAtk(c, def, ctx) * def.power * z.share, def, ctx, { kind: 'vadap', noCrit: true, forceCrit: false });
    });
    return hit.cos < 0.8;
}

/* ---------- mỗi khung hình ---------- */
function asUpdate(dt, ctx) {
    AS_RT.clock += dt;
    const now = AS_RT.clock;

    const due = AS_RT.timers.filter(t => t.at <= now);
    AS_RT.timers = AS_RT.timers.filter(t => t.at > now);
    due.forEach(t => { try { t.fn(); } catch (err) { console.error(err); } });
    asChannelUpdate(dt, ctx);

    /* Lướt và bị hất: quét từng bước nhỏ, tới mép vật thì dừng hoặc trượt theo mép; đập mạnh thì vadap.js tính lực.
       Cú va có thể sinh thêm cú hất mới nên danh sách cũ được lấy ra trước */
    const pushes = AS_RT.pushes;
    AS_RT.pushes = [];
    const going = pushes.filter(m => {
        if (!asAlive(m.e) || m.t <= 0) return false;
        const step = Math.min(dt, m.t);
        const r = VaDap.travel(ctx.arena, m.e, m.vx * step, m.vy * step, true);
        m.t -= step;
        if (m.lunge && r.hit) return asLungeHit(m, r.hit, ctx) && m.t > 0;
        if (m.vd && VaDap.strike(ctx.arena, m, r)) return false;
        return m.t > 0;
    });
    AS_RT.pushes = going.concat(AS_RT.pushes);

    AS_RT.dots = AS_RT.dots.filter(d => {
        if (!asAlive(d.target) || now > d.until + 0.001) return false;
        while (d.next <= now && d.next <= d.until) {
            if (d.hps && typeof ctx.heal === 'function') ctx.heal(d.target, d.hps * ACTION_DOT_TICK);
            else if (d.dps && d.source) ctx.dealDamage(d.source, d.target, d.dps * ACTION_DOT_TICK, { flat: true, element: d.element, skill: d.skill, source: 'dot', dot: true, noDodge: true, noCrit: true, dmgType: d.dmgType });
            d.next += ACTION_DOT_TICK;
        }
        return now <= d.until && asAlive(d.target);
    });

    AS_RT.constructs = AS_RT.constructs.filter(k => {
        if (!asAlive(k.owner)) { asDropConstruct(k); return false; }
        const keep = ACTION_CONSTRUCT_UPDATE[k.type](k, dt, ctx, now) !== false;
        if (keep && now >= k.until) {
            if (ACTION_CONSTRUCT_END[k.type]) ACTION_CONSTRUCT_END[k.type](k, ctx);
            asDropConstruct(k);
            return false;
        }
        if (!keep) asDropConstruct(k);
        return keep;
    });
}

/* Lưỡi kiếm xoay là đạn đứng yên của sàn đấu (power 0, không bị đỡ gạt), vị trí và sát thương do kỹ năng tự tính */
function asOrbit(c, def, p, ctx, power, regenNext) {
    const n = p.blades || 3;
    const blades = [];
    for (let i = 0; i < n; i++) {
        const b = typeof ctx.spawnProjectile === 'function' ? ctx.spawnProjectile({
            owner: c, x: c.x, y: c.y, angle: 0, speed: 0, radius: p.bladeR || 14, power: 0, pierce: ACTION_ORBIT_PIERCE, range: Infinity,
            fx: asFx(def.fx, def.element), element: def.element, elements: asElements(def), skill: def.id, noParry: true, orbit: true
        }) : null;
        if (b) blades.push(b);
    }
    return { type: 'orbit', owner: c, def, p, power, angle: 0, until: AS_RT.clock + (p.duration || 6), hits: new Map(), regenNext, blades };
}

function asDropConstruct(k) {
    (k.blades || []).forEach(b => { b.dead = true; });
    if (k.area) k.area.dead = true;
    k.state = 'dead';
}

const ACTION_CONSTRUCT_UPDATE = {
    domain(k, dt, ctx, now) {
        const side = asOwnSide(k.owner);
        asProjectileList(ctx).forEach(pr => {
            if (!pr || pr.dead || pr.orbit || pr.side === side) return;
            if (asDist(pr.x, pr.y, k.owner.x, k.owner.y) > ACTION_RELIC_DOMAIN_R) return;
            pr.dead = true;
            asSpawnFx(ctx, 'parry', pr.x, pr.y, { element: 'Thủy', elements: asElements(k.def) });
        });
    },
    orbit(k, dt, ctx, now) {
        const p = k.p;
        k.angle += (p.spin || 3) * dt;
        const n = p.blades || 3;
        const enemies = asEnemiesOf(k.owner, ctx);
        for (let i = 0; i < n; i++) {
            const a = k.angle + (i / n) * Math.PI * 2;
            const bx = k.owner.x + Math.cos(a) * p.orbitR, by = k.owner.y + Math.sin(a) * p.orbitR;
            const blade = k.blades && k.blades[i];
            if (blade) { blade.x = bx; blade.y = by; blade.angle = a + Math.PI / 2; blade.traveled = 0; }
            enemies.forEach(e => {
                if ((k.hits.get(e) || 0) > now) return;
                if (!asBodyHit(e, bx, by, p.bladeR || 14)) return;
                k.hits.set(e, now + (p.hitCd || 0.5));
                asHit(k.owner, e, k.power != null ? k.power : k.def.power, k.def, p, ctx);
            });
        }
        if (p.regen && now >= k.regenNext && typeof ctx.heal === 'function') {
            ctx.heal(k.owner, (k.owner.maxHp || 100) * p.regen);
            k.regenNext = now + 1;
        }
    },
    summon(k, dt, ctx, now) {
        const p = k.p;
        if (p.follow) {
            const fa = (k.owner.facing || 0) + (p.offsetAng || 0);
            const tx = k.owner.x - Math.cos(fa) * 44, ty = k.owner.y - Math.sin(fa) * 44;
            const f = Math.min(1, dt * 6);
            k.x += (tx - k.x) * f; k.y += (ty - k.y) * f;
        }
        k.t -= dt;
        if (k.t > 0) return;
        k.t = p.every || 0.9;
        const hit = new Set();
        for (let s = 0; s < (p.shots || 1); s++) {
            const target = asNearest(asEnemiesOf(k.owner, ctx), k.x, k.y, p.range || 480, hit);
            if (!target) break;
            hit.add(target);
            asProjectile(ctx, k.owner, k.def, p, k.x, k.y, Math.atan2(target.y - k.y, target.x - k.x));
        }
    },
    trap(k, dt, ctx, now) {
        if (now < k.armAt) return;
        const p = k.p;
        const trig = asEnemiesOf(k.owner, ctx).some(e => asDist(e.x, e.y, k.x, k.y) <= (p.trigger || 40) + (e.r || 16));
        if (!trig) return;
        asArea(ctx, k.owner, k.def, k.x, k.y, p.radius, 0, 0.45, { telegraph: false });
        asCircle(k.owner, k.x, k.y, p.radius, k.def.power, k.def, p, ctx);
        asSpawnFx(ctx, 'explosion', k.x, k.y, { element: k.def.element, elements: asElements(k.def), radius: p.radius });
        return false;
    },
    vortex(k, dt, ctx, now) {
        const p = k.p;
        if (k.zone && k.zone.dispelled) return false;
        asEnemiesOf(k.owner, ctx).forEach(e => {
            const d = asDist(e.x, e.y, k.x, k.y);
            if (d > p.radius + (e.r || 16) || d < 6 || !p.pull) return;
            const step = Math.min(d - 4, p.pull * (asIsBoss(e) ? 0.3 : 1) * dt);
            VaDap.travel(ctx.arena, e, (k.x - e.x) / d * step, (k.y - e.y) / d * step);
        });
        while (k.next <= Math.min(now, k.until)) {
            asCircle(k.owner, k.x, k.y, p.radius, k.def.power, k.def, p, ctx);
            k.next += p.tick || 0.25;
        }
    },
};

const ACTION_CONSTRUCT_END = {
    vortex(k, ctx) {
        const p = k.p;
        if (!p.burst) return;
        asCircle(k.owner, k.x, k.y, p.radius, p.burst, k.def, p, ctx);
        asSpawnFx(ctx, 'explosion', k.x, k.y, { element: k.def.element, elements: asElements(k.def), radius: p.radius });
        asShake(ctx, p.shake);
    }
};

/* ---------- tâm pháp bị động ---------- */
const ACTION_PASSIVE_LINH = ['linhTuc', 'haiNap', 'doatLinh', 'chuThien'];

/* Trả linh lực cho người chơi, share là phần của cả bình; đầy bình thì thôi. Kinh mạch rạn thì kinhmach.js tự hãm lại */
function asLinhLuc(c, share, ctx) {
    if (typeof c.qi !== 'number' || !(c.qiMax > 0) || !(share > 0)) return false;
    const was = c.qi;
    c.qi = Math.min(c.qiMax, c.qi + c.qiMax * share);
    if (c.qi - was < c.qiMax * 0.005) return false;
    ctx.fx?.number?.(c.x, c.y - (c.r || 18) - 34, `+${Math.round((c.qi - was) / c.qiMax * 100)}% linh lực`, 'linh');
    return true;
}
const ACTION_PASSIVE_HANDLERS = {
    swordRain(c, def, v, ctx) {
        const rng = asRand(v.p);
        const foes = asEnemiesOf(c, ctx).map(e => ({ e, k: rng() })).sort((a, b) => a.k - b.k).map(o => o.e).slice(0, v.p.strikes || 2);
        if (!foes.length) return false;
        foes.forEach(e => {
            const x = e.x, y = e.y;
            asArea(ctx, c, def, x, y, v.p.radius, v.p.delay, 0.3, { telegraph: false });
            asAfter(v.p.delay || 0.3, () => asCircle(c, x, y, v.p.radius, v.power, def, v.p, ctx));
        });
    },
    pulseHeal(c, def, v, ctx) {
        (v.p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => { if (typeof ctx.heal === 'function') ctx.heal(u, (u.maxHp || 100) * v.p.heal); asSpawnFx(ctx, 'heal', u.x, u.y, { element: def.element, elements: asElements(def) }); });
    },
    smite(c, def, v, ctx) {
        const e = asNearest(asEnemiesOf(c, ctx), c.x, c.y, v.p.range || 520);
        if (!e) return false;
        asArc(ctx, e.x, e.y - 260, e.x, e.y, def);
        asArea(ctx, c, def, e.x, e.y, v.p.radius, v.p.delay, 0.25, { telegraph: false });
        asAfter(v.p.delay || 0.15, () => asCircle(c, e.x, e.y, v.p.radius, v.power, def, v.p, ctx));
    },
    thornAura(c, def, v, ctx) {
        if (!asEnemiesOf(c, ctx).some(e => asDist(e.x, e.y, c.x, c.y) <= v.p.radius + (e.r || 16))) return;
        asArea(ctx, c, def, c.x, c.y, v.p.radius, 0, 0.3, { follow: c, telegraph: false });
        asCircle(c, c.x, c.y, v.p.radius, v.power, def, v.p, ctx);
    },
    linhTuc(c, def, v, ctx) {
        return c.qi >= c.qiMax * 0.97 ? 'wait' : asLinhLuc(c, v.p.linh, ctx);
    },
    /* linhDau: phần sinh lực các đòn vừa đánh vào (dauphap.js ghi), tính cả phần hộ thể đỡ */
    haiNap(c, def, v, ctx) {
        const hurt = c.linhDau || 0;
        c.linhDau = 0;
        return hurt > 0 && asLinhLuc(c, Math.min(v.p.linhMax, hurt * v.p.hut), ctx);
    },
    /* linhHa: số địch vừa ngã (arena.js ghi); đang đánh trùm thì cứ mỗi nhịp lại đoạt một phần */
    doatLinh(c, def, v, ctx) {
        const n = c.linhHa || 0;
        c.linhHa = 0;
        c.linhNhip = asEnemiesOf(c, ctx).some(e => asIsBoss(e) && asDist(e.x, e.y, c.x, c.y) < 900) ? (c.linhNhip || 0) + v.interval : 0;
        const beat = c.linhNhip >= v.p.nhip;
        if (beat) c.linhNhip = 0;
        return asLinhLuc(c, Math.min(0.3, n * v.p.linhHa) + (beat ? v.p.linhTrum : 0), ctx);
    },
    chuThien(c, def, v, ctx) {
        if (c.qi > c.qiMax * v.p.nguong) return 'wait';
        const ok = asLinhLuc(c, v.p.linh, ctx);
        if (ok) { asSpawnFx(ctx, 'levelup', c.x, c.y, { element: def.element, elements: asElements(def) }); asShake(ctx, 3); }
        return ok;
    },
    shieldRegen(c, def, v, ctx) {
        asAddStatus(ctx, c, 'shield', v.interval * 1.5, (c.maxHp || 100) * v.p.shield, c);
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 18, 0, 0.6, { follow: c, telegraph: false });
    },
    frenzy(c, def, v, ctx) {
        asAddStatus(ctx, c, 'buffAtk', v.p.duration, v.p.atkUp, c, def.id);
        asSpawnFx(ctx, 'levelup', c.x, c.y, { element: def.element, elements: asElements(def) });
    },
    orbitFire(c, def, v, ctx) {
        AS_RT.constructs.push(asOrbit(c, def, v.p, ctx, v.power, Infinity));
    },
    frostRing(c, def, v, ctx) {
        asArea(ctx, c, def, c.x, c.y, v.p.radius, 0, 0.4, { follow: c, telegraph: false });
        asCircle(c, c.x, c.y, v.p.radius, v.power, def, v.p, ctx);
    },
    drain(c, def, v, ctx) {
        const e = asNearest(asEnemiesOf(c, ctx), c.x, c.y, v.p.range || 360);
        if (!e) return false;
        asArc(ctx, e.x, e.y, c.x, c.y, def, ACTION_ARC_LIFE * 2);
        const dealt = asHit(c, e, v.power, def, {}, ctx);
        const heal = (dealt > 0 ? dealt : asBaseAtk(c, def, ctx) * v.power * 0.3) * v.p.lifesteal;
        if (typeof ctx.heal === 'function') ctx.heal(c, heal);
    },
    talisman(c, def, v, ctx) {
        const foes = asEnemiesOf(c, ctx).filter(e => asDist(e.x, e.y, c.x, c.y) <= v.p.range);
        if (!foes.length) return false;
        for (let i = 0; i < (v.p.count || 1); i++) {
            const e = foes[i % foes.length];
            asProjectile(ctx, c, Object.assign({}, def, { power: v.power }), v.p, c.x, c.y, Math.atan2(e.y - c.y, e.x - c.x));
        }
    },
    starfall(c, def, v, ctx) {
        const foes = asEnemiesOf(c, ctx).filter(e => asDist(e.x, e.y, c.x, c.y) <= v.p.range);
        if (!foes.length) return false;
        const best = foes.map(e => ({ e, n: foes.filter(o => asDist(o.x, o.y, e.x, e.y) <= v.p.radius).length })).sort((a, b) => b.n - a.n)[0].e;
        const x = best.x, y = best.y;
        asArea(ctx, c, def, x, y, v.p.radius, v.p.delay, 0.4, { telegraph: false });
        asAfter(v.p.delay || 0.6, () => { asCircle(c, x, y, v.p.radius, v.power, def, v.p, ctx); asShake(ctx, 3); });
    },
    mirror(c, def, v, ctx) {
        asAddStatus(ctx, c, 'thorns', v.p.duration, v.p.thorns, c, def.id);
        if (v.p.shield) asAddStatus(ctx, c, 'shield', v.p.duration, (c.maxHp || 100) * v.p.shield, c);
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 26, 0, v.p.duration, { follow: c, telegraph: false });
    },
    dragonSpirit(c, def, v, ctx) {
        const e = asNearest(asEnemiesOf(c, ctx), c.x, c.y, v.p.range);
        if (!e) return false;
        asProjectile(ctx, c, Object.assign({}, def, { power: v.power }), Object.assign({}, v.p, { pierce: 99 }), c.x, c.y, Math.atan2(e.y - c.y, e.x - c.x));
    },
    holyPulse(c, def, v, ctx) {
        asFriendsOf(c, ctx).forEach(u => { if (typeof ctx.heal === 'function') ctx.heal(u, (u.maxHp || 100) * v.p.heal); });
        asArea(ctx, c, def, c.x, c.y, v.p.radius, 0, 0.5, { follow: c, telegraph: false });
        asCircle(c, c.x, c.y, v.p.radius, v.power, def, v.p, ctx);
    },
    haste(c, def, v, ctx) {
        asAddStatus(ctx, c, 'buffSpeed', v.p.duration, v.p.haste, c, def.id);
        asSpawnFx(ctx, 'levelup', c.x, c.y, { element: def.element, elements: asElements(def) });
    },
    rebirth(c, def, v, ctx) {
        if ((c.hp / (c.maxHp || 1)) > v.p.threshold) return 'wait';
        if (typeof ctx.heal === 'function') ctx.heal(c, (c.maxHp || 100) * v.p.heal);
        asArea(ctx, c, def, c.x, c.y, v.p.radius, 0, 0.6, { follow: c, telegraph: false });
        asCircle(c, c.x, c.y, v.p.radius, v.power, def, v.p, ctx);
        asShake(ctx, 6);
    },
    demonDomain(c, def, v, ctx) {
        if (!asEnemiesOf(c, ctx).some(e => asDist(e.x, e.y, c.x, c.y) <= v.p.radius + (e.r || 16))) return;
        asArea(ctx, c, def, c.x, c.y, v.p.radius, 0, 0.5, { follow: c, telegraph: false });
        asCircle(c, c.x, c.y, v.p.radius, v.power, def, v.p, ctx);
    },
    daoMark(c, def, v, ctx) {
        const foes = asEnemiesOf(c, ctx);
        if (!foes.length) return false;
        foes.forEach(e => {
            const x = e.x, y = e.y;
            asArea(ctx, c, def, x, y, v.p.radius, v.p.delay, 0.35, { telegraph: false });
            asAfter(v.p.delay || 0.5, () => asCircle(c, x, y, v.p.radius, v.power, def, v.p, ctx));
        });
    }
};

function actionTickPassives(dt, ctx) {
    if (!ctx || !ctx.player) return;
    asSync(ctx);
    asSyncPassives();
    const step = asDt(dt);
    asUpdate(step, ctx);
    const c = ctx.player;
    if (!asAlive(c)) return;
    const rate = asCastRate(c);
    const items = asSlotLayout().passive;
    AS_RT.passives.forEach((slot, i) => {
        if (!slot) return;
        const def = asPassiveOk(items[i]) ? actionLbSkill(items[i], 'passive') : null;
        const handler = def && ACTION_PASSIVE_HANDLERS[def.kind];
        if (!handler || actionPassiveOff(i)) return;
        slot.t -= step * rate / asCdrMul(c);
        slot.total = def.interval;
        if (slot.t > 0) return;
        const seed = asNewSeed();
        /* Tâm pháp chỉ nhắm kẻ đã vào trận: đi đường dài không vô tình chọc giận thú đang hiền */
        const awake = Object.create(ctx, { foes: { get: () => (ctx.foes || []).filter(e => !e.idleWander) } });
        const r = handler(c, def, { power: def.power, interval: def.interval, p: Object.assign({}, def.params || {}, { rng: asSeeded(seed) }) }, awake);
        if (r !== false && r !== 'wait') {
            asSpawnFx(ctx, 'tam_proc', c.x, c.y, { follow: c, def });
            asGuard(ctx, c, def);
            if (typeof ctx.emitPassive === 'function') ctx.emitPassive({ slot: ACTION_ACTIVE_SLOTS + i, def, aim: { x: c.x, y: c.y }, seed });
        }
        slot.t = r === false || r === 'wait' ? 0.5 : def.interval;
    });
}

/* Người chơi tắt hay bật từng ô tâm pháp; ô tắt không tự ra chiêu, đồ gắn trong ô vẫn cho chỉ số */
function actionPassiveOff(i) {
    return typeof state !== 'undefined' && (!!state.pham || !!state.actionSkills?.tamOff?.[i]);
}

function actionTogglePassive(i) {
    const s = ensureActionSkills();
    const def = s && asPassiveOk(asSlotLayout().passive[i]) ? actionLbSkill(asSlotLayout().passive[i], 'passive') : null;
    if (!def) return false;
    s.tamOff = Array.from({ length: ACTION_PASSIVE_SLOTS }, (_, k) => !!s.tamOff?.[k]);
    s.tamOff[i] = !s.tamOff[i];
    /* Vật thể tâm pháp đang quay quanh người biến mất ngay khi tắt */
    if (s.tamOff[i]) AS_RT.constructs = AS_RT.constructs.filter(c => !(c.def && c.def.slotKind === 'passive' && c.def.id === def.id));
    if (typeof showToast === 'function') showToast(`${s.tamOff[i] ? 'Tắt' : 'Bật'} tâm pháp ${def.name}.`, 'info');
    return true;
}

function actionHud() {
    const lay = asSlotLayout();
    const p = AS_RT.player;
    const now = AS_RT.clock;
    const cds = p && p.cooldowns;
    const pairs = actionPairs();
    const actives = lay.active.map((it, i) => {
        const def = actionLbSkill(it, 'active');
        const k = def ? asCdKey(def.id) : '';
        const cat = ACTION_CATEGORIES[i];
        const pair = pairs.findIndex(pr => pr.includes(i));
        return {
            kind: 'active', passive: false, slot: i, key: String(i + 1), id: def ? def.id : null, def: def || null, uid: it ? it.uid : null, icon: def ? def.icon : '', name: def ? def.name : '',
            cdLeft: def && cds ? Math.max(0, (cds[k] || 0) - now) : 0, cdTotal: def ? ((cds && cds[k + ':total']) || def.cooldown) : 0,
            qi: def ? def.qi : 0, element: def ? def.element : null, elements: def ? def.elements : [], grade: def ? def.grade : 0, level: def ? Math.floor(def.level) : 0,
            template: def ? def.template : null, hold: def ? def.hold || null : null, locked: i >= lay.size, unlockRealm: null,
            cat: cat.id, catName: cat.name, label: def ? `${cat.name} · ${def.rarityName}` : cat.name, rarity: def ? def.rarity : null, color: def ? def.color : null,
            falloff: def ? def.falloff : 1, pair: pair >= 0 ? pair : null, pose: def ? def.pose : null
        };
    });
    const open = Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, lay.size - ACTION_ACTIVE_SLOTS));
    const passives = lay.passive.map((it, i) => {
        const def = i < open && asPassiveOk(it) ? actionLbSkill(it, 'passive') : null;
        const run = AS_RT.passives[i];
        return {
            kind: 'passive', passive: true, slot: ACTION_ACTIVE_SLOTS + i, key: '', id: def ? def.id : null, def: def || null, uid: it ? it.uid : null, icon: def ? def.icon : '', name: def ? def.name : '',
            cdLeft: def && run ? Math.max(0, run.t) : 0, cdTotal: def ? def.interval : 0, element: def ? def.element : null, elements: def ? def.elements : [],
            grade: def ? def.grade : 0, level: def ? Math.floor(def.level) : 0, template: def ? def.template : null,
            locked: i >= open, unlockRealm: typeof LB_PASSIVE_SLOT_REALMS !== 'undefined' ? LB_PASSIVE_SLOT_REALMS[i] : null,
            label: def ? `Tâm pháp · ${def.rarityName}` : 'Tâm pháp', rarity: def ? def.rarity : null, color: def ? def.color : null, falloff: def ? def.falloff : 1
        };
    });
    return [...actives, ...passives];
}

/* ---------- vẽ ấn ký trên phân thân và cạm bẫy (tùy chọn, sàn đấu gọi sau khi vẽ đạn) ---------- */
function asTint(element) { return ACTION_ELEMENT_TINT[element] || '#e6e1d3'; }

function asArc(ctx, x1, y1, x2, y2, def, life) {
    asSpawnFx(ctx, 'chain', x1, y1, { x2, y2, color: asTint(def.element), element: def.element, elements: asElements(def), duration: life || ACTION_ARC_LIFE });
}

function actionDraw(g, now) {
    if (!g) return;
    const t = AS_RT.clock;
    AS_RT.constructs.forEach(k => {
        if (k.type !== 'summon' && k.type !== 'trap') return;
        const armed = k.type === 'summon' || t >= k.armAt;
        const bob = k.type === 'summon' ? Math.sin(t * 4) * 3 : 0;
        g.save();
        g.globalAlpha = armed ? 0.75 + Math.sin(t * 6) * 0.2 : 0.35;
        g.font = k.type === 'summon' ? '24px serif' : '18px serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(k.def.icon || '✦', k.x, k.y + bob);
        g.restore();
    });
}

function actionBeginBattle(ctx) {
    asReset(ctx && ctx.player);
    AS_RT.relicBoss = null;
    actionRefillRelics();
}
function actionEndBattle() {
    AS_RT.constructs.forEach(asDropConstruct);
    asReset(null);
}

const ActionSkills = {
    cast: actionCast,
    castFor: actionCastFor,
    castDef: actionCastDef,
    passiveDef: actionPassiveDef,
    passiveOff: actionPassiveOff,
    togglePassive: actionTogglePassive,
    holdOf: actionHoldOf,
    holdReady: actionHoldReady,
    castCharged: actionCastCharged,
    castDefCharged: actionCastDefCharged,
    castForCharged: actionCastForCharged,
    channelStart: actionChannelStart,
    channelDef: actionChannelDef,
    channelFor: actionChannelFor,
    channelStop: actionChannelStop,
    channeling: actionChanneling,
    foeHold: actionFoeHold,
    chargeFullSec: ACTION_CHARGE_FULL_S,
    chargePower: ACTION_CHARGE_POWER,
    channelSlow: ACTION_CHANNEL_SLOW,
    channelDps: ACTION_CHANNEL_DPS,
    newSeed: asNewSeed,
    tickPassives: actionTickPassives,
    hud: actionHud,
    foeSkills: actionFoeSkills,
    draw: actionDraw,
    reset: asReset,
    beginBattle: actionBeginBattle,
    endBattle: actionEndBattle,
    ready: actionSkillReady,
    info: actionSkillInfo,
    castRelic: actionCastRelic,
    castUlt: actionCastRelic,
    relicHud: actionRelicHud,
    relicSave: actionRelicSave,
    refillRelics: actionRefillRelics,
    ultHud: actionRelicHud,
    ultSkill: actionUltSkill,
    ultItem: actionUltItem,
    equipUlt: actionEquipUlt,
    equipRelic: actionEquipRelic,
    castLinked: actionCastLinked,
    fusedSkill: actionFusedSkill,
    fuseDef: actionFuseDef,
    pairs: actionPairs,
    pairOf: actionPairOf,
    canPair: actionCanPair,
    setPair: actionSetPair,
    clearPair: actionClearPair,
    comboRule: actionComboRule,
    combos: ACTION_COMBOS,
    lastCast: actionLastCast,
    clash: actionClash,
    empower: actionEmpower,
    linkState: actionLinkState,
    sets: ACTION_SETS,
    setTiers: ACTION_SET_TIERS,
    elementLinks: ACTION_ELEMENT_LINK,
    categories: ACTION_CATEGORIES,
    ultCat: ACTION_ULT_CAT,
    tamCat: ACTION_TAM_CAT,
    tamTiers: ACTION_TAM_TIERS,
    tamOwned: () => { const s = ensureActionSkills(); return s && Array.isArray(s.tam) ? s.tam : []; },
    syncTam: actionSyncTamPhap,
    grantTam: actionGrantTamPhap,
    isFlex: asIsFlex,
    isTam: asIsTam,
    findItem: asFindLb,
    bands: ACTION_BANDS,
    rarities: ACTION_RARITY,
    design: ACTION_LB_DESIGN,
    lbInfo: actionLbInfo,
    canEquip: actionCanEquip,
    autoEquip: actionAutoEquip,
    fixBoard: actionFixBoard,
    falloff: actionFalloff,
    bandLabel: actionBandLabel,
    pick: actionPickLinhBao,
    rollRarity: actionRollRarity,
    elementsFor: actionElementsFor,
    relicSkill: actionRelicSkill,
    relics: asRelicItems,
    equip: actionEquip,
    slotSkill: actionSlotSkill,
    lbSkill: actionLbSkill,
    lbTemplates: actionLbTemplates,
    qiCost: actionQiCost,
    activeTemplates: actionActiveTemplates,
    gradeScale: actionGradeScale,
    activeSlots: ACTION_ACTIVE_SLOTS,
    passiveSlots: ACTION_PASSIVE_SLOTS,
    unlockedActive: () => ACTION_ACTIVE_SLOTS,
    unlockedPassive: () => Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, asSlotLayout().size - ACTION_ACTIVE_SLOTS)),
    typeName: type => ACTION_TYPE_NAMES[type] || type,
    skills: ACTION_SKILLS,
    passives: ACTION_PASSIVES,
    skillMap: ACTION_SKILL_MAP,
    passiveMap: ACTION_PASSIVE_MAP
};

if (typeof window !== 'undefined') {
    Object.assign(window, {
        ActionSkills, ensureActionSkills, ACTION_SKILLS, ACTION_PASSIVES, ACTION_SKILL_MAP, ACTION_PASSIVE_MAP, ACTION_ACTIVE_SLOTS, ACTION_PASSIVE_SLOTS,
        actionLbSkill, actionLbTemplates, actionEquip, actionEquipRelic, actionRelicSkill, actionEquipUlt, actionUltItem, actionUltSkill, actionAutoEquip,
        actionPickLinhBao, actionRollRarity, actionRarityName, actionRarityColor, actionCatLabel, actionElementsFor, actionStarterKit, actionBandLabel, actionLbInfo,
        actionGrantTamPhap, actionSyncTamPhap
    });
}

/* Lớp ảnh chiêu thức vẽ sẵn (skillfx.js) — nạp cùng phiên bản với file này */
if (typeof document !== 'undefined' && document.currentScript && !document.getElementById('skillfx-js')) {
    const s = document.createElement('script');
    s.id = 'skillfx-js';
    s.src = document.currentScript.src.replace(/skills\.js/, 'skillfx.js');
    /* Hào quang chung (phapquang.js) gắn sau cùng nên chờ lớp ảnh xong */
    const q = document.createElement('script');
    q.src = document.currentScript.src.replace(/skills\.js/, 'phapquang.js');
    s.onload = s.onerror = () => document.head.append(q);
    document.head.appendChild(s);
}
