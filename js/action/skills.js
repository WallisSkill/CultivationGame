/* Kỹ năng chiến đấu hành động: chủ động (phím 1-5, tốn linh lực) và bị động (tự phát theo nhịp) */
const ACTION_SLOT_REALMS = [0, 3, 8, 14, 20];
const ACTION_PASSIVE_SLOT_REALMS = [0, 5, 12, 20];
const ACTION_PASSIVE_MAX_LV = 10;
const ACTION_SKILL_SCALE = 1.1;
const ACTION_PASSIVE_LV_POWER = 0.15;
const ACTION_PASSIVE_LV_HASTE = 0.03;
const ACTION_PASSIVE_COST_KILLS = 4;
const ACTION_PASSIVE_COST_EXP = 1.6;
const ACTION_FOE_CD_MULT = 1.5;
const ACTION_ORBIT_PIERCE = 1e9;
const ACTION_FOE_MIN_DELAY = 0.6;
const ACTION_BOSS_CONTROL = 0.5;
const ACTION_REWARD_LATE_REALMS = 4;
const ACTION_PATH_BONUS = 1.2;
const ACTION_PATH_CD = { phap: 0.9, cam: 0.8, ho: 0.85 };
const ACTION_QI_TIER_STEP = 0.15;
const ACTION_QI_PER_POWER = 4;
const ACTION_QI_CAP = 60;
const ACTION_DOT_TICK = 0.5;
const ACTION_ARC_LIFE = 0.2;
const ACTION_SKILL_EDGE = 24;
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
    { id: 'hu_hoa_quan_linh', name: 'Hồ Hỏa Quần Linh', type: 'swarm', element: 'Hỏa', tier: 1, realm: 13, cooldown: 6, power: 0.35, params: { count: 7, spread: 1.4, speed: 340, turn: 5, radius: 10, life: 2.6, burn: 0.12, burnDur: 2 }, fx: 'fox_swarm', icon: '🦊', path: 'ho', tags: ['damage', 'burn'], desc: 'Bảy đốm hồ hỏa lượn lờ như hồn cáo, tự tìm mồi.' },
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
    { id: 'van_kiem_quy_tong', name: 'Vạn Kiếm Quy Tông', type: 'swarm', element: 'Kim', tier: 3, realm: 25, cooldown: 7, power: 0.5, params: { count: 12, spread: 2.2, speed: 460, turn: 6, radius: 12, life: 2.4 }, fx: 'flying_swords', icon: '🌠', path: 'kiem', tags: ['damage'], desc: 'Mười hai phi kiếm rời vỏ, tự truy đuổi từng kẻ địch.' },
    { id: 'huyet_hai_phien_dao', name: 'Huyết Hải Phiên Đào', type: 'wave', element: 'Hỏa', tier: 3, realm: 26, cooldown: 6, power: 2.0, params: { segments: 7, step: 70, gap: 0.07, radius: 75, lifesteal: 0.2 }, fx: 'blood_slash', icon: '🩸', path: 'ma', tags: ['damage', 'lifesteal'], desc: 'Biển máu dâng sóng, nuốt kẻ địch và nuôi bản thân.' },
    { id: 'bat_hoang_tran', name: 'Bát Hoang Lục Hợp Trận', type: 'summon', element: 'Thổ', tier: 3, realm: 27, cooldown: 16, power: 0.6, params: { duration: 10, every: 0.7, range: 520, follow: false, speed: 700, radius: 14, shots: 2 }, fx: 'summon_circle', icon: '🧿', path: 'tran', tags: ['damage'], desc: 'Dựng trận bàn tại chỗ, tự bắn phù quang vào kẻ địch.' },
    { id: 'bach_quy_da_hanh', name: 'Bách Quỷ Dạ Hành', type: 'swarm', element: 'Thủy', tier: 3, realm: 28, cooldown: 9, power: 0.45, params: { count: 16, spread: 6.2832, speed: 300, turn: 4, radius: 11, life: 3.2, slow: [0.2, 1] }, fx: 'ink_crow', icon: '👻', path: 'doc', tags: ['damage', 'freeze'], desc: 'Trăm bóng quỷ mực tràn ra bốn phía, bám riết kẻ sống.' },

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
    { id: 'hong_mong_dao_van', name: 'Hồng Mông Đạo Văn', kind: 'daoMark', element: 'Thổ', tier: 5, realm: 30, interval: 12, power: 2.4, params: { radius: 60, delay: 0.5 }, fx: 'thunder_cloud', icon: '🌌', tags: ['damage'], desc: 'Đạo văn khắc lên mọi kẻ địch trên chiến trường rồi nổ.' }
];
const ACTION_PASSIVE_MAP = ACTION_PASSIVES.reduce((m, d) => (m[d.id] = d, m), {});

/* ---------- trạng thái lưu & di chuyển save cũ ---------- */
function actionRealm() { return (typeof state !== 'undefined' && state && state.realmIndex) || 0; }
function actionUnlockedCount(list, realm) { return list.filter(r => realm >= r).length; }
function actionAutoLearned(def, realm) {
    return def.source === 'reward' ? realm >= def.realm + ACTION_REWARD_LATE_REALMS : realm >= def.realm;
}

function ensureActionSkills() {
    if (typeof state === 'undefined' || !state) return null;
    const realm = actionRealm();
    let s = state.actionSkills;
    const fresh = !s || typeof s !== 'object';
    if (fresh) s = state.actionSkills = { active: [], passive: [], passiveLv: {}, learned: [] };
    if (!Array.isArray(s.active)) s.active = [];
    if (!Array.isArray(s.passive)) s.passive = [];
    if (!s.passiveLv || typeof s.passiveLv !== 'object') s.passiveLv = {};
    if (!Array.isArray(s.learned)) s.learned = [];
    s.learned = [...new Set(s.learned.filter(id => ACTION_SKILL_MAP[id] || ACTION_PASSIVE_MAP[id]))];
    const gained = [];
    [...ACTION_SKILLS, ...ACTION_PASSIVES].forEach(def => {
        if (!s.learned.includes(def.id) && actionAutoLearned(def, realm)) { s.learned.push(def.id); gained.push(def); }
    });
    s.active = actionCleanSlots(s.active, 5, id => ACTION_SKILL_MAP[id] && s.learned.includes(id));
    s.passive = actionCleanSlots(s.passive, 4, id => ACTION_PASSIVE_MAP[id] && s.learned.includes(id));
    s.learned.forEach(id => {
        if (!ACTION_PASSIVE_MAP[id]) return;
        s.passiveLv[id] = Math.max(1, Math.min(ACTION_PASSIVE_MAX_LV, Math.floor(s.passiveLv[id] || 1)));
    });
    const openA = actionUnlockedCount(ACTION_SLOT_REALMS, realm);
    const openP = actionUnlockedCount(ACTION_PASSIVE_SLOT_REALMS, realm);
    if (fresh) {
        actionMigrateFromBoard(s, openA, openP);
        s.seenA = 0;
        s.seenP = 0;
    }
    if ((s.seenA || 0) < openA) { actionAutoFill(s, 'active', openA, s.seenA || 0); s.seenA = openA; }
    if ((s.seenP || 0) < openP) { actionAutoFill(s, 'passive', openP, s.seenP || 0); s.seenP = openP; }
    if (!fresh && gained.length && typeof log === 'function') {
        gained.forEach(def => log(`📜 Lĩnh ngộ ${ACTION_PASSIVE_MAP[def.id] ? 'tâm pháp' : 'kỹ năng'} mới: ${def.icon} ${def.name}.`));
    }
    return s;
}

function actionCleanSlots(list, size, ok) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < size; i++) {
        const id = list[i];
        if (id && ok(id) && !seen.has(id)) { out.push(id); seen.add(id); }
        else out.push(null);
    }
    return out;
}

function actionPrefScore(def) {
    const els = (state.root && state.root.elements) || [];
    return (els.includes(def.element) ? 2 : 0) + (def.path && def.path === state.daoPath ? 1.5 : 0) + def.realm * 0.05;
}

function actionAutoFill(s, kind, open, from) {
    const slots = kind === 'active' ? s.active : s.passive;
    const map = kind === 'active' ? ACTION_SKILL_MAP : ACTION_PASSIVE_MAP;
    const pool = s.learned.map(id => map[id]).filter(Boolean).filter(d => !slots.includes(d.id))
        .sort((a, b) => actionPrefScore(b) - actionPrefScore(a));
    if (kind === 'active') {
        const offense = pool.filter(d => d.power > 0);
        const support = pool.filter(d => d.power <= 0);
        pool.length = 0;
        pool.push(...offense.slice(0, 3), ...support.slice(0, 1), ...offense.slice(3), ...support.slice(1));
    }
    for (let i = 0; i < open; i++) {
        if (slots[i]) continue;
        const next = pool.shift();
        if (next) slots[i] = next.id;
    }
}

/* Save cũ: pháp bảo đang bày trên trận được quy đổi thành kỹ năng/tâm pháp gần nghĩa nhất */
function actionMigrateFromBoard(s, openA, openP) {
    const inv = Array.isArray(state.inventory) ? state.inventory : [];
    const board = Array.isArray(state.board) ? state.board : [];
    const items = board.map(uid => uid && inv.find(it => it && it.uid === uid)).filter(Boolean);
    const offensive = ['damage', 'burn', 'freeze', 'stun'];
    items.forEach(item => {
        const def = typeof LINH_BAO_MAP !== 'undefined' ? (LINH_BAO_MAP[item.linhBaoId || item.id] || item) : item;
        const effects = (Array.isArray(item.effects) ? item.effects : def.effects) || [];
        const acts = effects.map(e => e.action);
        const element = item.element || def.element;
        const aoe = def.target === 'aoe';
        const grade = Math.max(0, item.grade != null ? item.grade : (item.tier || 0));
        const level = Math.max(1, item.level || 1);
        const isOffense = acts.some(a => offensive.includes(a));
        const score = d => (d.tags || []).filter(t => acts.includes(t)).length * 3 + (d.element === element ? 2 : 0)
            + (d.path && d.path === def.path ? 1 : 0) + ((ACTION_AOE_TYPES.includes(d.type) === aoe) ? 1 : 0);
        const pickActive = () => {
            const i = s.active.slice(0, openA).indexOf(null);
            if (i < 0) return false;
            const best = s.learned.map(id => ACTION_SKILL_MAP[id]).filter(d => d && !s.active.includes(d.id))
                .sort((a, b) => score(b) - score(a))[0];
            if (!best) return false;
            s.active[i] = best.id;
            return true;
        };
        const pickPassive = () => {
            const i = s.passive.slice(0, openP).indexOf(null);
            const best = s.learned.map(id => ACTION_PASSIVE_MAP[id]).filter(d => d && !s.passive.includes(d.id))
                .sort((a, b) => score(b) - score(a))[0];
            if (!best) return false;
            const lv = Math.min(ACTION_PASSIVE_MAX_LV, 1 + Math.floor(grade * 0.75) + Math.floor(level / 50));
            s.passiveLv[best.id] = Math.max(s.passiveLv[best.id] || 1, lv);
            if (i < 0) return false;
            s.passive[i] = best.id;
            return true;
        };
        if (isOffense) { if (!pickActive()) pickPassive(); }
        else if (!pickPassive()) pickActive();
    });
    if (items.length && typeof log === 'function') log('🎴 Trận pháp bảo đã giải tán: linh bảo trên trận được lĩnh hội thành kỹ năng và tâm pháp.');
}

/* ---------- con số ---------- */
function actionGradeScale(realm) {
    const grade = typeof maxLinhBaoGradeForRealm === 'function' ? maxLinhBaoGradeForRealm(realm) : 0;
    const table = typeof LB_GRADE_POWER !== 'undefined' ? LB_GRADE_POWER : [1];
    return (table[grade] || 1) * ACTION_SKILL_SCALE;
}

function actionPassiveLevel(id) {
    const s = state && state.actionSkills;
    return Math.max(1, Math.min(ACTION_PASSIVE_MAX_LV, (s && s.passiveLv && s.passiveLv[id]) || 1));
}

function actionPassiveValues(def, lv) {
    const m = 1 + ACTION_PASSIVE_LV_POWER * (lv - 1);
    const p = Object.assign({}, def.params);
    const caps = { heal: 0.12, shield: 0.2, atkUp: 0.5, haste: 0.6, thorns: 0.8 };
    Object.keys(caps).forEach(k => { if (p[k] != null) p[k] = Math.min(caps[k], p[k] * m); });
    if (p.burn) p.burn *= m;
    return { power: def.power * m, interval: def.interval * (1 - ACTION_PASSIVE_LV_HASTE * (lv - 1)), p };
}

function actionPassiveUpgradeCost(id) {
    const def = ACTION_PASSIVE_MAP[id];
    if (!def) return Infinity;
    const lv = actionPassiveLevel(id);
    if (lv >= ACTION_PASSIVE_MAX_LV) return Infinity;
    const ref = typeof goldRef === 'function' ? goldRef(Math.max(actionRealm(), def.realm)) : 60;
    return Math.ceil(ref * ACTION_PASSIVE_COST_KILLS * Math.pow(lv, ACTION_PASSIVE_COST_EXP));
}

function upgradeActionPassive(id) {
    const s = ensureActionSkills();
    const def = ACTION_PASSIVE_MAP[id];
    if (!s || !def) return false;
    if (typeof ActionArena !== 'undefined' && ActionArena.running) { log('🔒 Đang giao chiến — không thể tu luyện tâm pháp.'); return false; }
    if (!s.learned.includes(id)) { log(`🔒 Chưa lĩnh ngộ ${def.name}.`); return false; }
    const lv = actionPassiveLevel(id);
    if (lv >= ACTION_PASSIVE_MAX_LV) { log(`🏆 ${def.name} đã đại thành.`); return false; }
    const cost = actionPassiveUpgradeCost(id);
    if ((state.gold || 0) < cost) { log(`⚠️ Cần ${cost.toLocaleString()} linh thạch để tu luyện ${def.name} (hiện có ${(state.gold || 0).toLocaleString()}).`); return false; }
    state.gold -= cost;
    s.passiveLv[id] = lv + 1;
    log(`${def.icon} ${def.name} lên tầng ${lv + 1} (−${cost.toLocaleString()} linh thạch).`);
    if (typeof renderAll === 'function') renderAll();
    return true;
}

function learnActionSkill(id, source) {
    const s = ensureActionSkills();
    const def = ACTION_SKILL_MAP[id] || ACTION_PASSIVE_MAP[id];
    if (!s || !def || s.learned.includes(id)) return false;
    s.learned.push(id);
    if (typeof log === 'function') log(`📜 ${source || 'Kỳ ngộ'} — lĩnh ngộ ${def.icon} ${def.name}!`);
    return true;
}

function grantRandomActionSkill(source) {
    const s = ensureActionSkills();
    if (!s) return null;
    const realm = actionRealm();
    const pool = [...ACTION_SKILLS, ...ACTION_PASSIVES].filter(d => !s.learned.includes(d.id) && d.realm <= realm + 2);
    if (!pool.length) return null;
    const def = pool[Math.floor(Math.random() * pool.length)];
    learnActionSkill(def.id, source);
    return def;
}

/* Thưởng thay cho pháp bảo cũ: lĩnh ngộ thêm, hoặc mọi tâm pháp đang dùng lên bậc */
const ACTION_SCROLL_GOLD_REFS = 20;
const ACTION_PASSIVE_MAX_LEVEL = 10;

function actionScrollPrice(def) {
    return Math.ceil(goldRef(Math.max(actionRealm(), def.realm)) * ACTION_SCROLL_GOLD_REFS);
}

function grantActionInsight(source, steps = 1) {
    const s = ensureActionSkills();
    if (!s) return false;
    const raised = s.passive.filter(id => id && (s.passiveLv[id] || 1) < ACTION_PASSIVE_MAX_LEVEL);
    raised.forEach(id => { s.passiveLv[id] = Math.min(ACTION_PASSIVE_MAX_LEVEL, (s.passiveLv[id] || 1) + steps); });
    if (raised.length) {
        log(`☯️ ${source || 'Kỳ ngộ'} — ${raised.map(id => ACTION_PASSIVE_MAP[id].name).join(', ')} lên bậc.`);
        return true;
    }
    return !!grantRandomActionSkill(source);
}

function grantActionScroll(source) {
    return grantRandomActionSkill(source) || grantActionInsight(source);
}

function assignActionSkill(kind, slot, id) {
    const s = ensureActionSkills();
    if (!s) return false;
    if (typeof ActionArena !== 'undefined' && ActionArena.running) { log('🔒 Đang giao chiến — không thể đổi kỹ năng.'); return false; }
    const isActive = kind === 'active';
    const slots = isActive ? s.active : s.passive;
    const open = actionUnlockedCount(isActive ? ACTION_SLOT_REALMS : ACTION_PASSIVE_SLOT_REALMS, actionRealm());
    if (slot < 0 || slot >= open) { log('🔒 Ô này chưa mở.'); return false; }
    if (id) {
        const def = (isActive ? ACTION_SKILL_MAP : ACTION_PASSIVE_MAP)[id];
        if (!def || !s.learned.includes(id)) return false;
        const prev = slots.indexOf(id);
        if (prev >= 0) slots[prev] = slots[slot];
    }
    slots[slot] = id || null;
    if (typeof renderAll === 'function') renderAll();
    return true;
}

/* ---------- vận hành trong trận ---------- */
const AS_RT = { player: null, clock: 0, timers: [], constructs: [], dots: [], pushes: [], passives: [] };

function asReset(player) {
    AS_RT.player = player || null;
    AS_RT.clock = 0;
    AS_RT.timers = [];
    AS_RT.constructs = [];
    AS_RT.dots = [];
    AS_RT.pushes = [];
    const s = typeof state !== 'undefined' && state ? ensureActionSkills() : null;
    AS_RT.passives = (s ? s.passive : []).map((id, i) => ({ id, t: 1 + i * 0.4 }));
}

function asSync(ctx) {
    if (ctx && ctx.player && ctx.player !== AS_RT.player) asReset(ctx.player);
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
function asSegDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function asClamp(x, y, ctx) {
    const W = ctx.W || 1400, H = ctx.H || 900;
    return { x: Math.max(ACTION_SKILL_EDGE, Math.min(W - ACTION_SKILL_EDGE, x)), y: Math.max(ACTION_SKILL_EDGE, Math.min(H - ACTION_SKILL_EDGE, y)) };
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
    const scale = caster.side === 'player' && !asInDuel(ctx) ? actionGradeScale(asRealmOf(caster)) : 1;
    const path = caster.side === 'player' && def.path && typeof state !== 'undefined' && def.path === state.daoPath ? ACTION_PATH_BONUS : 1;
    return atk * scale * path;
}

function asDealFlat(source, target, power, def, ctx, extra) {
    if (!asAlive(target) || !(power > 0)) return 0;
    const r = ctx.dealDamage(source, target, power, Object.assign({ flat: true, element: def.element, skill: def.id, source: 'skill', aoe: ACTION_AOE_TYPES.includes(def.type) }, extra || {}));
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
    const stun = p.stun && (p.stunChance == null || Math.random() < p.stunChance) ? p.stun : 0;
    if (stun) asAddStatus(ctx, target, 'stun', stun * control, 1, caster);
    if (p.burn) {
        const dps = asBaseAtk(caster, def, ctx) * p.burn;
        AS_RT.dots.push({ source: caster, target, dps, until: AS_RT.clock + (p.burnDur || 3), next: AS_RT.clock + ACTION_DOT_TICK, element: def.element, skill: def.id });
        asAddStatus(ctx, target, 'burn', p.burnDur || 3, 0, caster, 'skill_burn');
    }
    if (p.knock) {
        const a = Math.atan2(target.y - caster.y, target.x - caster.x);
        const k = p.knock * (asIsBoss(target) ? 0.3 : 1);
        AS_RT.pushes.push({ e: target, vx: Math.cos(a) * k / 0.15, vy: Math.sin(a) * k / 0.15, t: 0.15 });
    }
    if (p.lifesteal && dealt > 0 && typeof ctx.heal === 'function') ctx.heal(caster, dealt * p.lifesteal);
}

function asCircle(caster, x, y, radius, mult, def, p, ctx, once) {
    let n = 0;
    asEnemiesOf(caster, ctx).forEach(e => {
        if (asDist(e.x, e.y, x, y) > radius + (e.r || 16)) return;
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
        fx: asFx(def.fx, def.element), element: def.element, visual: true, telegraph: caster.side === 'foe'
    }, extra || {}));
}

/* Đạn của sàn đấu mang power 0; sát thương tuyệt đối do onHit gây để không bị trần hệ số, đạn bị phản thì chủ mới chịu trách nhiệm */
function asProjectile(ctx, caster, def, p, x, y, angle, extra) {
    if (typeof ctx.spawnProjectile !== 'function') return null;
    const asPower = asBaseAtk(caster, def, ctx) * def.power;
    return ctx.spawnProjectile(Object.assign({
        owner: caster, x, y, angle, speed: p.speed || 560, radius: p.radius || 14,
        power: 0, asPower, pierce: p.pierce || 0, range: p.range || 520,
        fx: asFx(def.fx, def.element), element: def.element, skill: def.id,
        onHit: (target, proj) => {
            const reflected = proj && proj.reflected;
            const src = reflected ? proj.owner : caster;
            const dealt = asDealFlat(src, target, asPower, def, ctx, { projectile: true });
            if (!reflected) asOnHit(caster, target, def, p, ctx, dealt);
        }
    }, extra || {}));
}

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
        asArea(ctx, c, def, pt.x, pt.y, p.radius, delay, 0.4);
        asAfter(delay, () => {
            asCircle(c, pt.x, pt.y, p.radius, def.power, def, p, ctx);
            asSpawnFx(ctx, 'explosion', pt.x, pt.y, { element: def.element, radius: p.radius });
            asShake(ctx, p.shake);
        });
    },
    rain(c, def, p, aim, ctx) {
        const pt = asTargetPoint(c, aim, p.range);
        const n = p.strikes || 6;
        const delay = c.side === 'foe' ? Math.max(p.delay || 0, ACTION_FOE_MIN_DELAY) : (p.delay || 0);
        for (let i = 0; i < n; i++) {
            asAfter(i * (p.duration || 2) / n, () => {
                const a = Math.random() * Math.PI * 2, r = Math.random() * p.radius;
                const s = asClamp(pt.x + Math.cos(a) * r, pt.y + Math.sin(a) * r, ctx);
                asArea(ctx, c, def, s.x, s.y, p.strikeR, delay, 0.3);
                asAfter(delay, () => { asCircle(c, s.x, s.y, p.strikeR, def.power, def, p, ctx); asShake(ctx, p.shake); });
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
        AS_RT.pushes.push({ e: c, vx: (end.x - sx) / time, vy: (end.y - sy) / time, t: time });
        c.invulnUntil = Math.max(c.invulnUntil || 0, asNowMs(ctx) + (time + 0.05) * 1000);
        c.anim = { name: 'dash', t: 0, skill: def.id };
        asSpawnFx(ctx, 'dodge', sx, sy, { element: def.element, angle: Math.atan2(end.y - sy, end.x - sx) });
        const strike = mult => {
            const once = new Set();
            asEnemiesOf(c, ctx).forEach(e => {
                if (once.has(e) || asSegDist(e.x, e.y, sx, sy, end.x, end.y) > (p.width || 30) + (e.r || 16)) return;
                once.add(e);
                asHit(c, e, mult, def, p, ctx);
            });
            asArea(ctx, c, def, (sx + end.x) / 2, (sy + end.y) / 2, asDist(sx, sy, end.x, end.y) / 2, 0, 0.3, { angle: Math.atan2(end.y - sy, end.x - sx), line: { x1: sx, y1: sy, x2: end.x, y2: end.y } });
            asShake(ctx, p.shake);
        };
        asAfter(time, () => strike(def.power));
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
        asSpawnFx(ctx, 'cast', pos.x, pos.y, { element: def.element });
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
            asSpawnFx(ctx, 'heal', u.x, u.y, { element: def.element });
        });
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 40, 0, 0.6, { follow: c, telegraph: false });
    },
    buff(c, def, p, aim, ctx) {
        (p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => {
            if (p.atkUp) asAddStatus(ctx, u, 'buffAtk', p.duration || 6, p.atkUp, c, def.id);
            if (p.haste) asAddStatus(ctx, u, 'buffSpeed', p.duration || 6, p.haste, c, def.id);
            asSpawnFx(ctx, 'levelup', u.x, u.y, { element: def.element });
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
        asArea(ctx, c, def, pt.x, pt.y, p.radius, delay, p.duration || 2.5);
        asAfter(delay, () => AS_RT.constructs.push({ type: 'vortex', owner: c, def, p, x: pt.x, y: pt.y, next: AS_RT.clock, until: AS_RT.clock + (p.duration || 2.5) }));
    },
    swarm(c, def, p, aim, ctx) {
        const base = Math.atan2(aim.y - c.y, aim.x - c.x);
        const n = p.count || 8;
        const full = (p.spread || 0) >= Math.PI * 2 - 0.01;
        for (let i = 0; i < n; i++) {
            const a = full ? base + (i / n) * Math.PI * 2 : base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * (p.spread || 1));
            asProjectile(ctx, c, def, p, c.x, c.y, a, { homing: p.turn || 5, range: (p.speed || 340) * (p.life || 2.5), swarm: true });
        }
    }
};

function asCdKey(id) { return 'skill:' + id; }

function asCooldownOf(caster, def) {
    const rate = asCastRate(caster);
    const path = caster.side === 'player' && typeof state !== 'undefined' ? (ACTION_PATH_CD[state.daoPath] || 1) : 1;
    const foe = caster.side === 'foe' ? ACTION_FOE_CD_MULT : 1;
    return def.cooldown * path * foe / rate;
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
    return !((caster.stunUntil || 0) > asNowMs(ctx));
}

function asCastDef(caster, def, aim, ctx) {
    asSync(ctx);
    if (!def || !asCanAct(caster, ctx)) return false;
    caster.cooldowns = caster.cooldowns || {};
    const key = asCdKey(def.id);
    if ((caster.cooldowns[key] || 0) > AS_RT.clock) return false;
    const cd = asCooldownOf(caster, def);
    caster.cooldowns[key] = AS_RT.clock + cd;
    caster.cooldowns[key + ':total'] = cd;
    const p = def.params || {};
    const point = aim || { x: caster.x + Math.cos(caster.facing || 0) * 100, y: caster.y + Math.sin(caster.facing || 0) * 100 };
    if (def.type !== 'dash') caster.anim = { name: 'cast', t: 0, skill: def.id, type: def.type };
    caster.facing = Math.atan2(point.y - caster.y, point.x - caster.x);
    const handler = ACTION_TYPE_HANDLERS[def.type];
    if (handler) handler(caster, def, p, point, ctx);
    return true;
}

function actionCast(slot, ctx) {
    const s = ensureActionSkills();
    if (!s || !ctx || !ctx.player) return false;
    const open = actionUnlockedCount(ACTION_SLOT_REALMS, actionRealm());
    if (slot < 0 || slot >= open) return false;
    const def = ACTION_SKILL_MAP[s.active[slot]];
    return asCastDef(ctx.player, def, ctx.aim, ctx);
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
    const def = ACTION_SKILL_MAP[id];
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
    const ranked = pool.map(d => ({ d, score: (els.includes(d.element) ? 2 : 0) + (d.path && d.path === enemy.path ? 1 : 0) + d.realm / 40 + ((asHash(d.id) ^ seed) % 1000) / 600 }))
        .sort((a, b) => b.score - a.score).map(x => x.d);
    const out = [];
    const types = new Set();
    ranked.forEach(d => { if (out.length < count && !types.has(d.type)) { out.push(d.id); types.add(d.type); } });
    ranked.forEach(d => { if (out.length < count && !out.includes(d.id)) out.push(d.id); });
    return out;
}

/* ---------- mỗi khung hình ---------- */
function asUpdate(dt, ctx) {
    AS_RT.clock += dt;
    const now = AS_RT.clock;

    const due = AS_RT.timers.filter(t => t.at <= now);
    AS_RT.timers = AS_RT.timers.filter(t => t.at > now);
    due.forEach(t => { try { t.fn(); } catch (err) { console.error(err); } });

    AS_RT.pushes = AS_RT.pushes.filter(m => {
        if (!asAlive(m.e) || m.t <= 0) return false;
        const step = Math.min(dt, m.t);
        const pt = asClamp(m.e.x + m.vx * step, m.e.y + m.vy * step, ctx);
        m.e.x = pt.x; m.e.y = pt.y;
        m.t -= step;
        return m.t > 0;
    });

    AS_RT.dots = AS_RT.dots.filter(d => {
        if (!asAlive(d.target) || now > d.until + 0.001) return false;
        while (d.next <= now && d.next <= d.until) {
            if (d.hps && typeof ctx.heal === 'function') ctx.heal(d.target, d.hps * ACTION_DOT_TICK);
            else if (d.dps && d.source) ctx.dealDamage(d.source, d.target, d.dps * ACTION_DOT_TICK, { flat: true, element: d.element, skill: d.skill, source: 'dot', dot: true, noDodge: true, noCrit: true });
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
            fx: asFx(def.fx, def.element), element: def.element, skill: def.id, noParry: true, orbit: true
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
                if (asDist(e.x, e.y, bx, by) > (p.bladeR || 14) + (e.r || 16)) return;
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
            const tx = k.owner.x - Math.cos(k.owner.facing || 0) * 44, ty = k.owner.y - Math.sin(k.owner.facing || 0) * 44;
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
        asSpawnFx(ctx, 'explosion', k.x, k.y, { element: k.def.element, radius: p.radius });
        return false;
    },
    vortex(k, dt, ctx, now) {
        const p = k.p;
        asEnemiesOf(k.owner, ctx).forEach(e => {
            const d = asDist(e.x, e.y, k.x, k.y);
            if (d > p.radius + (e.r || 16) || d < 6 || !p.pull) return;
            const step = Math.min(d - 4, p.pull * (asIsBoss(e) ? 0.3 : 1) * dt);
            const pt = asClamp(e.x + (k.x - e.x) / d * step, e.y + (k.y - e.y) / d * step, ctx);
            e.x = pt.x; e.y = pt.y;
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
        asSpawnFx(ctx, 'explosion', k.x, k.y, { element: k.def.element, radius: p.radius });
        asShake(ctx, p.shake);
    }
};

/* ---------- tâm pháp bị động ---------- */
function asPassiveDef(def) {
    return { id: def.id, name: def.name, element: def.element, fx: def.fx, path: null, power: def.power };
}

const ACTION_PASSIVE_HANDLERS = {
    swordRain(c, def, v, ctx) {
        const foes = asEnemiesOf(c, ctx).sort(() => Math.random() - 0.5).slice(0, v.p.strikes || 2);
        if (!foes.length) return false;
        foes.forEach(e => {
            const x = e.x, y = e.y;
            asArea(ctx, c, def, x, y, v.p.radius, v.p.delay, 0.3, { telegraph: false });
            asAfter(v.p.delay || 0.3, () => asCircle(c, x, y, v.p.radius, v.power, def, v.p, ctx));
        });
    },
    pulseHeal(c, def, v, ctx) {
        (v.p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => { if (typeof ctx.heal === 'function') ctx.heal(u, (u.maxHp || 100) * v.p.heal); asSpawnFx(ctx, 'heal', u.x, u.y, { element: def.element }); });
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
    shieldRegen(c, def, v, ctx) {
        asAddStatus(ctx, c, 'shield', v.interval * 1.5, (c.maxHp || 100) * v.p.shield, c);
        asArea(ctx, c, def, c.x, c.y, (c.r || 18) + 18, 0, 0.6, { follow: c, telegraph: false });
    },
    frenzy(c, def, v, ctx) {
        asAddStatus(ctx, c, 'buffAtk', v.p.duration, v.p.atkUp, c, def.id);
        asSpawnFx(ctx, 'levelup', c.x, c.y, { element: def.element });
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
        asSpawnFx(ctx, 'levelup', c.x, c.y, { element: def.element });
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
    const step = asDt(dt);
    asUpdate(step, ctx);
    const c = ctx.player;
    if (!asAlive(c)) return;
    const rate = asCastRate(c);
    AS_RT.passives.forEach(slot => {
        const def = ACTION_PASSIVE_MAP[slot.id];
        if (!def) return;
        slot.t -= step * rate;
        if (slot.t > 0) return;
        const v = actionPassiveValues(def, actionPassiveLevel(def.id));
        const r = ACTION_PASSIVE_HANDLERS[def.kind](c, asPassiveDef(def), v, ctx);
        slot.t = r === false || r === 'wait' ? 0.5 : v.interval;
        slot.total = v.interval;
    });
}

function actionHud() {
    const s = ensureActionSkills();
    if (!s) return [];
    const realm = actionRealm();
    const p = AS_RT.player;
    const now = AS_RT.clock;
    const actives = s.active.map((id, i) => {
        const def = ACTION_SKILL_MAP[id];
        const locked = realm < ACTION_SLOT_REALMS[i];
        const cds = p && p.cooldowns;
        const ready = cds ? (cds[asCdKey(id)] || 0) : 0;
        return {
            kind: 'active', passive: false, slot: i, key: String(i + 1), id: id || null, icon: def ? def.icon : '', name: def ? def.name : '',
            cdLeft: def ? Math.max(0, ready - now) : 0, cdTotal: def ? ((cds && cds[asCdKey(id) + ':total']) || def.cooldown) : 0,
            qi: def ? def.qi : 0, element: def ? def.element : null, locked, unlockRealm: ACTION_SLOT_REALMS[i]
        };
    });
    const passives = s.passive.map((id, i) => {
        const def = ACTION_PASSIVE_MAP[id];
        const locked = realm < ACTION_PASSIVE_SLOT_REALMS[i];
        const run = AS_RT.passives.find(x => x.id === id);
        const total = def ? actionPassiveValues(def, actionPassiveLevel(id)).interval : 0;
        return {
            kind: 'passive', passive: true, slot: i, key: '', id: id || null, icon: def ? def.icon : '', name: def ? def.name : '',
            cdLeft: run ? Math.max(0, run.t) : 0, cdTotal: total, level: def ? actionPassiveLevel(id) : 0,
            element: def ? def.element : null, locked, unlockRealm: ACTION_PASSIVE_SLOT_REALMS[i]
        };
    });
    return [...actives, ...passives];
}

/* ---------- vẽ ấn ký trên phân thân và cạm bẫy (tùy chọn, sàn đấu gọi sau khi vẽ đạn) ---------- */
function asTint(element) { return ACTION_ELEMENT_TINT[element] || '#e6e1d3'; }

function asArc(ctx, x1, y1, x2, y2, def, life) {
    asSpawnFx(ctx, 'chain', x1, y1, { x2, y2, color: asTint(def.element), element: def.element, duration: life || ACTION_ARC_LIFE });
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

function actionBeginBattle(ctx) { asReset(ctx && ctx.player); }
function actionEndBattle() {
    AS_RT.constructs.forEach(asDropConstruct);
    asReset(null);
}

const ActionSkills = {
    cast: actionCast,
    castFor: actionCastFor,
    tickPassives: actionTickPassives,
    hud: actionHud,
    foeSkills: actionFoeSkills,
    draw: actionDraw,
    reset: asReset,
    beginBattle: actionBeginBattle,
    endBattle: actionEndBattle,
    ready: actionSkillReady,
    info: actionSkillInfo,
    learn: learnActionSkill,
    insight: grantActionInsight,
    scroll: grantActionScroll,
    price: actionScrollPrice,
    grantRandom: grantRandomActionSkill,
    assign: assignActionSkill,
    upgradePassive: upgradeActionPassive,
    upgradeCost: actionPassiveUpgradeCost,
    passiveLevel: actionPassiveLevel,
    passiveValues: actionPassiveValues,
    gradeScale: actionGradeScale,
    unlockedActive: () => actionUnlockedCount(ACTION_SLOT_REALMS, actionRealm()),
    unlockedPassive: () => actionUnlockedCount(ACTION_PASSIVE_SLOT_REALMS, actionRealm()),
    typeName: type => ACTION_TYPE_NAMES[type] || type,
    skills: ACTION_SKILLS,
    passives: ACTION_PASSIVES,
    skillMap: ACTION_SKILL_MAP,
    passiveMap: ACTION_PASSIVE_MAP
};

if (typeof window !== 'undefined') {
    Object.assign(window, {
        ActionSkills, ensureActionSkills, ACTION_SKILLS, ACTION_PASSIVES, ACTION_SLOT_REALMS, ACTION_PASSIVE_SLOT_REALMS,
        ACTION_SKILL_MAP, ACTION_PASSIVE_MAP, upgradeActionPassive, assignActionSkill, learnActionSkill, grantRandomActionSkill
    });
}
