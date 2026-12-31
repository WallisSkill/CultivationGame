/* ===========================================================
   TỰ SÁNG CHIÊU — ô R không lắp chiêu có sẵn: chiêu sinh ra từ đúng bộ pháp bảo đang trang bị.
   0. Phân tích: mỗi chiêu, tâm pháp, hạch tâm bỏ phiếu theo sức của nó cho lối đánh, binh khí, hệ chủ, sở trường (sangAnalyze).
      Bốn kết quả đó chốt tuyệt kỹ là chiêu gì: tên, cách trút, món khổng lồ và hiệu ứng riêng của đòn kết.
   1. Mở: mỗi chiêu ô 1-5 góp một nhịp, hình riêng theo loại, màu theo hệ; các nhịp nối sát nhau.
   2. Màn riêng: mười hai lối đánh (SANG_FORMS) là mười hai màn không dùng chung hình nào (tuyetfx.js), đánh nhiều nhịp vào một vùng rộng.
   3. Kết: mỗi màn kết một kiểu; tâm pháp ◇ thêm hiệu ứng nhỏ cho đòn kết.
   Lực: đánh quái mạnh gấp đôi mức nền; đấu với người thì giữ bằng Tuyệt kỹ cũ.
=========================================================== */
const SANG_ID = 'sangchieu';
const SANG_NEED = 3;
const SANG_PART_POWER = 0.9;
const SANG_FINALE_POWER = 1.5;
/* Đánh quái: hơn gấp đôi mức nền; màn riêng dài hơn đòn cũ gần một giây nên bù thêm một phần mười */
const SANG_PVE = 2.2;
const SANG_PVE_CORE = 1.38;
/* Phần lực của trận trút; còn lại là của món khổng lồ */
const SANG_POUR_SHARE = 0.45;
const SANG_POUR_S = 1.95;
const SANG_POUR_HITS = 9;
/* Đấu với người: vùng kết hẹp lại cho né được */
const SANG_DUEL_R = 0.75;
const SANG_RELIC_SHARE = 0.75;
const SANG_LEAD = 0.42;
const SANG_GAP = 0.15;
const SANG_HIT = 0.2;
/* Máy bên kia thấy vùng đánh lâu hơn để còn né */
const SANG_HIT_FOE = 0.38;
const SANG_FALL = 0.34;
const SANG_RANGE = 460;
/* Mỗi nhịp bám theo mục tiêu tối đa chừng này, chạy hẳn ra ngoài thì thoát */
const SANG_STEP = 80;
const SANG_LOCK = 240;
const SANG_DRIFT = 130;
const SANG_DASH_MORE = 90;
const SANG_FINALE_R = [190, 240];
const SANG_NAME_MAX = 30;
const SANG_BURN = 0.4;
const SANG_HELP = 0.6;
const SANG_STUN_MAX = 0.6;
const SANG_ROOT_MAX = 0.8;
const SANG_KNOCK_MAX = 40;
const SANG_CAP = { part: 14, finale: 84, k: 4 };
/* Thứ tự nhịp: quanh mình, lao tới, từ đất lên, từ xa tới, chém ngang, rồi tháp từ trời giáng xuống */
const SANG_ORDER = ['thong', 'than', 'phap', 'linh', 'vo'];
const SANG_FORM = {
    vo: { name: 'Trăng khuyết', desc: 'lưỡi trăng khuyết chém ngang mục tiêu', r: [90, 130] },
    linh: { name: 'Sao xuyên', desc: 'mũi linh quang bay tới nổ thành sao', r: [70, 100] },
    than: { name: 'Phân ảnh', desc: 'ba phân ảnh lao xuyên hàng địch', r: [34, 50] },
    phap: { name: 'Trụ trồi', desc: 'trụ nhọn trồi lên quanh mục tiêu', r: [110, 170] },
    thong: { name: 'Sen nở', desc: 'đài sen nở quanh mình', r: [130, 170] }
};
const SANG_SET_WORD = { kiem: 'Kiếm', hoa: 'Viêm', loi: 'Lôi', bang: 'Băng', moc: 'Mộc', tho: 'Nham', ma: 'Ma', phat: 'Phật', long: 'Long' };
/* Lối đánh của tuyệt kỹ, theo loại của các chiêu đang trang bị */
const SANG_FORMS = {
    mua: { short: 'Trút mưa', name: 'Vạn Quang Trụy Thiên', desc: 'cổng trời nứt ngang, kiếm vũ xiên xuống cắm đầy đất rồi nổ lan từ ngoài vào tâm' },
    xoay: { short: 'Cuộn xoáy', name: 'Thôn Thiên Hải', desc: 'vòi rồng dựng đứng cuốn cả trận lên trời, thắt lại thành một sợi rồi bắn vút lên' },
    giang: { short: 'Giáng trấn', name: 'Trấn Thế Ấn', desc: 'phương ấn đá khổng lồ hạ dần, ba lần ép không khí rồi sập xuống' },
    tram: { short: 'Chém xuyên', name: 'Tuyệt Ảnh Trảm', desc: 'trời tối sầm, từng vạch sáng xẻ ngang rồi không gian vỡ như gương' },
    tuong: { short: 'Pháp tướng', name: 'Pháp Tướng Thiên Địa', desc: 'thân ảnh sáu tay thay nhau bổ binh khí, cuối cùng một bàn tay trời úp xuống' },
    sen: { short: 'Khai liên', name: 'Vạn Liên Tịch Diệt', desc: 'đóa sen khổng lồ ba tầng nở dưới chân địch, khép thành búp rồi tung thành mưa cánh hoa' },
    long: { short: 'Du long', name: 'Du Long Quá Hải', desc: 'rồng thật bay ra từ mây dông, cuộn quanh mục tiêu rồi xé trời bay lên' },
    vong: { short: 'Tỏa vòng', name: 'Thiên La Tỏa Vực', desc: 'lồng sáng hình vòm và xích trời khép dần, co thành một điểm đen rồi bật tung' },
    ha: { short: 'Trường hà', name: 'Tinh Hà Đảo Quyển', desc: 'dải ngân hà vắt ngang trời đổ xuống, sao cuộn thành chòm rồi bừng sáng' },
    tinh: { short: 'Tinh trận', name: 'Ngũ Tinh Tru Tà', desc: 'sao năm cánh vẽ bằng ánh sáng, năm cột ngũ hành cùng bắn vào tâm' },
    trieu: { short: 'Triều dâng', name: 'Vạn Triều Phá Địa', desc: 'sóng thần nối nhau dồn tới, con cuối cao ngất cuộn ụp xuống' },
    lac: { short: 'Lạc nhật', name: 'Cửu Dương Lạc Nhật', desc: 'chín mặt trời lần lượt rụng, mặt trời cuối nổ thành vòm lửa' }
};
/* Kiểu đòn kết: món binh khí khổng lồ ra tay thế nào */
const SANG_KET = {
    roi: 'giáng từ trời xuống', doi: 'hai món chéo nhau cùng bổ xuống', tam: 'ba món nối nhau nện xuống', troi: 'trồi vọt lên từ lòng đất', xuyen: 'phóng ngang xuyên suốt cả vùng'
};
/* Chữ cuối tên R theo lối đánh; chọn theo bộ chiêu */
const SANG_DUOI = {
    mua: ['Trụy Thiên', 'Vũ', 'Lạc Tinh', 'Thiên Hàng', 'Tịch Diệt Vũ'], xoay: ['Thiên Cương Luân', 'Thôn Hải', 'Cuồng Lưu', 'Toàn Qua', 'Đảo Càn Khôn'], giang: ['Trấn Thế', 'Áp Nhạc', 'Trấn Ngục', 'Phá Quân', 'Định Bát Hoang'],
    tram: ['Tuyệt Ảnh Trảm', 'Đoạn Không', 'Khai Thiên Trảm', 'Liệt Địa Trảm', 'Vô Ngân'], tuong: ['Pháp Tướng', 'Chân Thân', 'Thiên Địa Tướng', 'Hiện Thánh', 'Vạn Trượng'], sen: ['Thiên Liên', 'Khai Hoa', 'Cửu Phẩm Liên', 'Sinh Diệt Liên', 'Tịnh Thế'],
    long: ['Du Long', 'Thăng Long', 'Long Quyển', 'Bàn Long', 'Quá Hải'], vong: ['Tỏa Thiên Trận', 'Cấm Vực', 'La Võng', 'Tù Thiên', 'Phong Giới'], ha: ['Tinh Hà', 'Thiên Hà', 'Trường Hà', 'Nghịch Lưu', 'Vạn Lý'],
    tinh: ['Tinh Trận', 'Ngũ Tinh Trận', 'Tru Tà Trận', 'Chu Thiên Trận', 'Liên Tinh'], trieu: ['Triều Tông', 'Vạn Triều', 'Phá Địa', 'Dâng Hải', 'Quy Lưu'], lac: ['Lạc Nhật', 'Trụy Dương', 'Cửu Dương', 'Phần Nhật', 'Diệt Tinh']
};
/* Mỗi công pháp góp vào tên R hai chữ rút từ chính tên nó */
const SANG_TU = {
    phi_kiem: 'Phi Kiếm', tuyet_kiem: 'Tuyệt Trần', huyet_sat: 'Huyết Sát', phe_tam: 'Phệ Tâm', ba_the: 'Bá Thể', yeu_trao: 'Yêu Trảo', phuc_ma: 'Phục Ma', long_trao: 'Thương Long',
    loi_dinh: 'Lôi Đình', liet_hoa: 'Liệt Hỏa', ho_hoa: 'Hồ Hỏa', cuu_u: 'Cửu U', van_kiem: 'Vạn Kiếm', dai_nhat: 'Đại Nhật', long_tuc: 'Long Tức', xa_nha: 'Xà Nha',
    cuong_phong: 'Cuồng Phong', van_thu: 'Vạn Thú', bang_kich: 'Kim Bằng', me_hon: 'Mê Hồn', tung_dia_kim_quang: 'Kim Quang', lang_ba_bo: 'Lăng Ba', thien_don: 'Thiên Độn',
    huyen_bang: 'Huyền Băng', bang_thuat: 'Băng Phong', phan_thien: 'Phần Thiên', dan_hoa: 'Đan Hỏa', vo_cuc: 'Vô Cực', kim_than: 'Kim Thân', khon_long: 'Khốn Long', phong_an: 'Phong Ma', dia_thu_phu: 'Địa Thứ', huyet_hai: 'Huyết Hải', thien_loi: 'Thiên Lôi', van_doc: 'Vạn Độc',
    thanh_moc: 'Thanh Mộc', tu_linh: 'Tụ Linh', thai_at: 'Thái Ất', hoi_xuan: 'Hồi Xuân', hong_mong_tu_khi: 'Tử Khí', hau_tho: 'Hậu Thổ', huyen_vu: 'Huyền Vũ', kim_cang: 'Kim Cang', huyet_ma: 'Huyết Ma', phuong_viem: 'Phượng Viêm',
    can_khon: 'Càn Khôn', hon_don: 'Hỗn Độn', chung_nguyen_luc: 'Chung Nguyên'
};
const SANG_ARM = { kiem: 'phi kiếm', hoa: 'ngọn lửa', loi: 'lôi điện', bang: 'băng trùy', moc: 'lá thần', tho: 'cự thạch', ma: 'ma liêm', phat: 'kim liên', long: 'long trảo',
    bong: 'gậy Như Ý', riu: 'rìu khai thiên', ho_lo: 'hồ lô', phat_tran: 'phất trần', roi: 'roi đánh thần', thuong: 'hỏa tiêm thương', dao3: 'tam tiêm đao' };
const SANG_EL_WORD = { 'Kim': 'Kim', 'Mộc': 'Thanh', 'Thủy': 'Huyền', 'Hỏa': 'Xích', 'Thổ': 'Hoàng' };
/* Sở trường của bộ chiêu: từ hai chiêu cùng có mới thành sở trường, không thì là bạo kích */
const SANG_TRAITS = {
    thieu: { name: 'Thiêu đốt', desc: 'đốt cháy kẻ trúng đòn kết', has: p => p.burn, add: { burn: 0.2, burnDur: 4 } },
    cam: { name: 'Khống chế', desc: 'đòn kết làm choáng và ghì chậm', has: p => p.slow || p.root || p.stun || p.pull, add: { stun: 0.8, stunChance: 1, slow: [0.5, 2.5] } },
    hut: { name: 'Hút máu', desc: 'đòn kết hút máu về mình', has: p => p.lifesteal, add: { lifesteal: 0.2 } },
    ho: { name: 'Hộ thể', desc: 'đánh xong được hộ thuẫn và hồi máu', has: p => p.shield || p.heal || p.regen || p.thorns, add: { shield: 0.12, heal: 0.05 } },
    cuong: { name: 'Cường hóa', desc: 'đánh xong tăng công và tốc', has: p => p.atkUp || p.haste, add: { atkUp: 0.15, haste: 0.2 } },
    bao: { name: 'Bạo kích', desc: 'đòn kết chắc chắn chí mạng (không áp dụng khi tỷ thí)', has: () => false, add: {} }
};
const SANG_VOTE = { top: 0.4, core: 1.9, gem: 0.5, lean: 0.5, trait: 2 };
/* Mỗi loại chiêu mở ra vài lối đánh; cả bộ gộp lại rồi chính tên các chiêu trong bộ chốt một lối, nên đổi một chiêu là ra R khác */
const SANG_LEAN = {
    bolt: ['mua', 'ha', 'lac'], fan: ['mua', 'sen', 'ha'], rain: ['mua', 'lac', 'trieu'], swarm: ['long', 'ha', 'mua'], beam: ['tram', 'ha', 'tinh'], dash: ['tram', 'long', 'tinh'], wave: ['trieu', 'xoay', 'ha'], chain: ['tinh', 'xoay', 'vong'],
    vortex: ['xoay', 'vong', 'long'], orbit: ['xoay', 'sen', 'tinh'], blast: ['giang', 'lac', 'trieu'], nova: ['sen', 'giang', 'vong'], trap: ['vong', 'tinh', 'giang'], summon: ['tuong', 'long', 'lac'], shield: ['tuong', 'vong', 'sen'], heal: ['sen', 'tuong', 'xoay'], buff: ['tuong', 'tram', 'lac'],
    swordRain: ['mua'], smite: ['giang'], talisman: ['mua'], starfall: ['lac'], daoMark: ['giang'], dragonSpirit: ['long'], drain: ['xoay'], frostRing: ['vong'], thornAura: ['trieu'], orbitFire: ['xoay'], demonDomain: ['giang'],
    pulseHeal: ['sen'], holyPulse: ['tuong'], rebirth: ['tuong'], shieldRegen: ['vong'], mirror: ['tinh'], frenzy: ['tram'], haste: ['ha'],
    linhTuc: ['sen'], haiNap: ['trieu'], doatLinh: ['xoay'], chuThien: ['vong']
};
/* Dấu của cả bộ: mã công pháp, tâm pháp và hạch tâm, không kể thứ tự hay phẩm cấp */
function sangDau(src, gems, core) {
    const ids = [...src.map(q => (q.item ? asLbId(q.item) : q.d.name)), ...gems.map(g => `g${g.kind}${g.name}`), core ? `c${core.name}` : ''].sort().join('|');
    let h = 2166136261; for (let i = 0; i < ids.length; i++) h = Math.imul(h ^ ids.charCodeAt(i), 16777619) >>> 0;
    return k => { let v = Math.imul(h ^ (k * 2654435761 >>> 0), 1597334677) >>> 0; v ^= v >>> 15; v = Math.imul(v, 2246822519) >>> 0; return (v ^ (v >>> 13)) >>> 0; };
}
function sangFormOf(type) { return (SANG_LEAN[type] || ['giang'])[0]; }
/* Tâm pháp góp gì vào đòn kết */
const SANG_GEM = {
    swordRain: { knock: 20 }, smite: { stun: 0.3, stunChance: 0.4 }, talisman: { knock: 20 }, starfall: { knock: 30 }, dragonSpirit: { knock: 30 }, daoMark: { stun: 0.3, stunChance: 0.5 },
    pulseHeal: { heal: 0.03 }, holyPulse: { heal: 0.03 }, rebirth: { heal: 0.04 }, shieldRegen: { shield: 0.05 }, mirror: { shield: 0.05 },
    frenzy: { atkUp: 0.06 }, haste: { haste: 0.1 }, orbitFire: { burn: 0.08, burnDur: 3 }, thornAura: { lifesteal: 0.04 }, demonDomain: { burn: 0.08, burnDur: 3 },
    frostRing: { slow: [0.3, 1.5] }, drain: { lifesteal: 0.06 },
    linhTuc: { heal: 0.02 }, haiNap: { shield: 0.04 }, doatLinh: { lifesteal: 0.04 }, chuThien: { atkUp: 0.05 }
};
const SANG_STATUS = { burn: 0.5, burnDur: 5, stun: 1.2, stunChance: 1, root: 0.8, lifesteal: 0.6, knock: 120, shield: 0.3, heal: 0.2, atkUp: 0.5, haste: 0.6, thorns: 0.8, dur: 8, pull: 160 };

const SANG_RT = { key: null, def: null };

/* ---------- ghép chiêu ---------- */
/* Các chiêu góp mặt: đúng những gì đang nằm trong ô 1-5 */
function sangSources() {
    const lay = asSlotLayout();
    return ACTION_CATEGORIES.map((c, slot) => {
        const it = lay.active[slot], d = it ? actionLbSkill(it, 'active') : null;
        return d ? { d, cat: c.id, slot, item: it } : null;
    }).filter(Boolean);
}

function sangGems() {
    const lay = asSlotLayout(), open = Math.max(0, Math.min(ACTION_PASSIVE_SLOTS, lay.size - ACTION_ACTIVE_SLOTS));
    return lay.passive.slice(0, open).map((it, i) => asPassiveOk(it) && !state.actionSkills?.tamOff?.[i] ? actionLbSkill(it, 'passive') : null).filter(Boolean);
}

function sangCoreItem() {
    const s = typeof state !== 'undefined' && state ? state.actionSkills : null;
    return s && s.ult ? asUltRef(s.ult) : null;
}

function sangStat() {
    const n = sangSources().length, core = !!sangCoreItem();
    return { have: n + (core ? 1 : 0), need: SANG_NEED, ok: core || n >= SANG_NEED };
}

function sangWhy() {
    const st = sangStat();
    return `Cần ${st.need} chiêu khác loại để tự sáng Tuyệt kỹ, mới có ${st.have}`;
}

function sangQuality(d) { return (ACTION_RARITY[d.rarity] || ACTION_RARITY[1]).power * (d.falloff || 1) * (d.linkMul || 1); }

function sangPart({ d, cat, slot }) {
    const s = d.params || {}, help = ['shield', 'heal', 'buff'].includes(d.type), [lo, hi] = SANG_FORM[cat].r, p = {};
    if (s.burn) { p.burn = s.burn * SANG_BURN; p.burnDur = Math.min(3, s.burnDur || 3); }
    if (s.slow) p.slow = [s.slow[0], Math.min(2, s.slow[1])];
    if (s.stun) { p.stun = Math.min(SANG_STUN_MAX, s.stun); p.stunChance = s.stunChance == null ? 1 : s.stunChance; }
    if (s.root) p.root = Math.min(SANG_ROOT_MAX, s.root);
    if (s.lifesteal) p.lifesteal = s.lifesteal;
    if (s.knock) p.knock = Math.min(SANG_KNOCK_MAX, s.knock);
    if (d.type === 'vortex' && s.pull) p.pull = Math.min(SANG_STATUS.pull, s.pull);
    ['shield', 'heal', 'atkUp', 'haste', 'thorns'].forEach(k => { if (s[k]) p[k] = s[k] * SANG_HELP; });
    if (s.regen) p.heal = (p.heal || 0) + s.regen * 2;
    if (s.team) p.team = true;
    return {
        id: SANG_ID, src: d.id, name: d.name, icon: d.icon, cat, slot, type: d.type, template: d.template, fx: d.fx, element: d.element, elements: d.elements, tier: d.tier || 0, grade: d.grade || 0,
        rarity: d.rarity, color: d.color, set: d.set, path: d.path, dmgType: d.dmgType, scale: d.scale, power: help ? 0 : SANG_PART_POWER * sangQuality(d),
        r: Math.round(Math.max(lo, Math.min(hi, s.radius || s.strikeR || s.orbitR || s.width || lo))), params: p, tags: d.tags
    };
}

/* Choáng và trói chỉ giữ ở nhịp mạnh nhất, không nối nhau khóa cứng đối thủ */
function sangOneHold(parts, stunTaken) {
    for (const [k, w] of [['stun', q => q.params.stun * (q.params.stunChance || 1)], ['root', q => q.params.root]]) {
        const best = parts.filter(q => q.params[k] && q.power > 0).sort((a, b) => w(b) - w(a))[0];
        parts.forEach(q => { if (q !== best || (k === 'stun' && stunTaken)) { delete q.params[k]; if (k === 'stun') delete q.params.stunChance; } });
    }
}

/* Phân tích cả bộ đang trang bị rồi chốt tuyệt kỹ là gì. Hai chiêu cùng hướng luôn thắng một chiêu mạnh; ngang phiếu thì chiêu mạnh hơn quyết định */
function sangAnalyze(src, gems, core) {
    const force = d => asCastValue(d) * (d.scale || 1) / Math.max(1, d.cooldown || 1), top = Math.max(1e-9, ...src.map(q => ['shield', 'heal', 'buff'].includes(q.d.type) ? 0 : force(q.d)));
    const all = src.map(q => ({ d: q.d, slot: q.slot, w: 1 + SANG_VOTE.top * (['shield', 'heal', 'buff'].includes(q.d.type) ? q.d.rarity / ACTION_RARITY.length : force(q.d) / top) }));
    if (core) all.push({ d: core, slot: -1, w: SANG_VOTE.core });
    const soft = gems.map(d => ({ d, slot: null, w: SANG_VOTE.gem }));
    const poll = (list, pick, lean = false) => {
        const box = {};
        list.forEach(q => [].concat(pick(q.d) || []).forEach((k, i) => { const v = box[k] ||= { key: k, sum: 0, by: [] }; v.sum += q.w * (lean && i ? SANG_VOTE.lean : 1); v.by.push(q.d.name); }));
        return Object.values(box).sort((a, b) => b.sum - a.sum);
    };
    /* Sở trường xét theo gốc chiêu, không tính hiệu ứng hệ mà độ hiếm tặng thêm cho mọi chiêu */
    const born = d => ({ ...((ACTION_SKILL_MAP[d.template] || ACTION_PASSIVE_MAP[d.template] || {}).params || {}) });
    const traits = poll([...all, ...soft], d => Object.keys(SANG_TRAITS).filter(k => SANG_TRAITS[k].has(born(d))));
    const dau = sangDau(src, gems, core), lean = d => SANG_LEAN[d.type || d.kind] || ['giang'], pool = [...new Set(all.flatMap(q => lean(q.d)))].sort(), pick = pool[dau(1) % pool.length];
    const form = { key: pick, by: [...all, ...soft].filter(q => lean(q.d).includes(pick)).map(q => q.d.name) }, kets = Object.keys(SANG_KET);
    const arms = poll([...all, ...soft], d => SANG_SET_WORD[d.set] ? d.set : null), el = poll([...all, ...soft], d => d.element)[0];
    const trait = traits[0] && traits[0].sum >= SANG_VOTE.trait ? traits[0] : { key: 'bao', sum: 0, by: [] };
    const armKey = (arms[0] || { key: 'kiem' }).key, lead = all.filter(q => q.d.set === armKey).sort((a, b) => b.w - a.w)[0] || all.slice().sort((a, b) => b.w - a.w)[0];
    return { dau, ket: kets[dau(2) % kets.length], form, arm: arms[0] || { key: 'kiem', by: [] }, el, trait, lead, total: all.length + soft.length, moves: all.length };
}

/* Tên R: hai chữ của chiêu chủ, hai chữ của chiêu mạnh kế, rồi chữ cuối theo lối đánh. Nhập vai hay chiêu lạ thì lấy hệ và binh khí */
function sangName(an, src) {
    const word = q => q && q.item && SANG_TU[asLbId(q.item)], power = q => (['shield', 'heal', 'buff'].includes(q.d.type) ? 0.1 : asCastValue(q.d) * (q.d.scale || 1) / Math.max(1, q.d.cooldown || 1));
    const list = src.filter(word), lead = list.find(q => q.slot === an.lead.slot) || list[0], rest = list.filter(q => q !== lead).sort((a, b) => power(b) - power(a)), other = rest.length ? rest[an.dau(3) % rest.length] : null;
    const tail = SANG_DUOI[an.form.key], end = tail[an.dau(4) % tail.length];
    if (!lead) return `${[...new Set([SANG_EL_WORD[an.el.key], SANG_SET_WORD[an.arm.key]])].filter(Boolean).join(' ')} ${SANG_FORMS[an.form.key].name}`;
    return [word(lead), other && word(other), end].filter(Boolean).join(' ');
}

function sangCleanName(text) { return String(text || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, SANG_NAME_MAX); }

/* ---------- nối chiêu: hai chiêu khác nhau phát liền tay thì R trong vài giây sau mạnh thêm ---------- */
const SANG_NOI_S = 4;
const SANG_BIEN_S = 6;
const SANG_BIEN_POWER = 1.1;
const SANG_NOI = { last: null, until: 0 };

function sangNoi(def) {
    const now = performance.now(), prev = SANG_NOI.last;
    SANG_NOI.last = { id: def.id, at: now };
    if (prev && prev.id !== def.id && now - prev.at < SANG_NOI_S * 1000) SANG_NOI.until = now + SANG_BIEN_S * 1000;
}
function sangBien() { return performance.now() < SANG_NOI.until; }
function sangHetBien() { SANG_NOI.last = null; SANG_NOI.until = 0; }

/* awake: Thánh bảo thức tỉnh trong lần phát này (đang đấu Boss, còn lượt) */
function sangDef(awake = false) {
    if (typeof state === 'undefined' || !state || !state.actionSkills) return null;
    const src = sangSources(), item = sangCoreItem();
    if (!item && src.length < SANG_NEED) return null;
    const relic = !!item && item.type === 'relic', gems = sangGems();
    const coreDef = !item ? null : relic ? actionRelicSkill(item) : actionLbSkill(item, 'ult');
    const own = state.actionSkills.sang || {}, bien = sangBien();
    const key = [src.map(q => `${q.d.id}~${q.d.power.toFixed(4)}~${q.d.scale.toFixed(4)}~${q.d.linkMul.toFixed(3)}~${q.d.elements.join('')}~${JSON.stringify(q.d.params)}`).join('|'),
        gems.map(g => `${g.id}${g.kind}${g.element}`).join('|'), coreDef ? `${coreDef.id}~${coreDef.power.toFixed(4)}~${coreDef.scale.toFixed(4)}~${coreDef.cooldown}` : '', awake ? 1 : 0, own.name || '', bien ? 1 : 0].join('#');
    if (SANG_RT.key === key) return SANG_RT.def;
    const def = sangMake({ src, gems, coreDef, relic, awake, name: sangCleanName(own.name) });
    if (bien) def.power *= SANG_BIEN_POWER;
    Object.assign(SANG_RT, { key, def });
    if (typeof document !== 'undefined') SangFx.warm(def);
    return def;
}

/* Ghép một bộ chiêu thành tuyệt kỹ. force chốt sẵn lối đánh, binh khí, hệ, sở trường (nối chiêu, nhập vai) */
function sangMake({ src, gems = [], coreDef = null, relic = false, awake = false, name = '', force = null }) {
    const parts = src.map(sangPart).sort((a, b) => SANG_ORDER.indexOf(a.cat) - SANG_ORDER.indexOf(b.cat));
    const core = coreDef && { ...coreDef, relic, awake: relic && awake };
    const an = sangAnalyze(src, gems, core);
    if (force) ['form', 'arm', 'el', 'trait'].forEach(k => { if (force[k]) an[k] = { ...an[k], key: force[k] }; });
    const trait = SANG_TRAITS[an.trait.key];
    sangOneHold(parts, an.trait.key === 'cam' || !!(core && !relic && core.params.stun));
    const scale = core ? core.scale : parts.reduce((a, q) => a + q.scale, 0) / parts.length;
    const avg = parts.length ? parts.reduce((a, q) => a + sangQualityOf(q, src), 0) / parts.length : 1;
    const beats = parts.reduce((a, q) => a + q.power * q.scale, 0) / scale;
    /* Đòn kết bù cho đủ lực Tuyệt kỹ cũ của hạch tâm; Thánh bảo thức tỉnh thì món khổng lồ nhường chỗ cho chính Thánh bảo */
    let fin = SANG_FINALE_POWER * avg;
    if (core && !relic) fin = Math.max(fin, asCastValue(core) - beats);
    if (core && core.awake) { core.power = coreDef.power * SANG_RELIC_SHARE; }
    const base = beats + SANG_FINALE_POWER * avg, old = core && !relic ? asCastValue(core) : 0;
    const params = { range: SANG_RANGE, radius: Math.round(Math.max(SANG_FINALE_R[0], Math.min(SANG_FINALE_R[1], (core && !relic && core.params.radius) || 0))), delay: SANG_FALL };
    if (core && !relic) ['stun', 'stunChance', 'slow', 'burn', 'burnDur', 'lifesteal', 'root', 'knock'].forEach(k => { if (core.params[k] != null) params[k] = core.params[k]; });
    gems.forEach(g => asAddParams(params, SANG_GEM[g.kind]));
    asAddParams(params, trait.add);
    /* Món khổng lồ: hình của binh khí, màu của hệ chủ, tranh của chiêu tiêu biểu nhất */
    const lead = { ...(core && an.lead.slot === -1 ? core : parts.find(q => q.slot === an.lead.slot) || core), set: an.arm.key, element: an.el.key };
    const elements = [...new Set([lead.element, ...parts.map(q => q.element), ...(core ? core.elements : [])])];
    const auto = sangName(an, src), top = Math.max(...parts.map(q => q.rarity), core ? core.rarity : 0);
    const power = fin + beats;
    const def = {
        id: SANG_ID, created: true, name: name || auto, autoName: auto, icon: '✦', type: core ? core.type : 'blast', template: core ? core.template : 'nhu_lai_chuong', templateName: 'Tự sáng',
        cat: 'U', slotKind: 'ult', element: lead.element, elements, tier: Math.max(0, ...parts.map(q => q.tier), core ? core.tier : 0), rarity: top, rarityName: ACTION_RARITY[top].name, color: ACTION_RARITY[top].color,
        set: lead.set, pose: 'sky_point', path: null, tags: lead.tags, fx: core ? core.fx : lead.fx, params, qi: 0, hold: null, dmgType: lead.dmgType, scale, falloff: 1, linkMul: 1, level: 1, grade: lead.grade || 0,
        power, power0: power, fin, pve: Math.max(SANG_PVE * base, SANG_PVE_CORE * old) / power, form: an.form.key, ket: (force && force.ket) || an.ket, trait: an.trait.key, an, lead, parts, core,
        gems: gems.map(g => ({ name: g.name, element: g.element, kind: g.kind, add: SANG_GEM[g.kind] || null })),
        cooldown: core ? core.cooldown : ACTION_ULT_CD, relic: false, saint: core ? core.saint || null : null,
        desc: `${SANG_FORMS[an.form.key].short}, ${SANG_ARM[an.arm.key]}, hệ ${an.el.key}, sở trường ${trait.name.toLowerCase()}. Tự sáng từ ${[...parts.map(q => q.name), ...(core ? [core.name] : [])].join(', ')}.`
    };
    def.sig = [parts.map(q => `${q.src}${q.element}${q.fx}${q.set}`).join('+'), core ? core.id : '', def.form, def.ket, def.trait, lead.set, lead.element, lead.name, gems.map(g => g.element).join('')].join('|');
    return def;
}
function sangQualityOf(part, src) { const q = src.find(x => x.slot === part.slot); return q ? sangQuality(q.d) : 1; }

/* Đặt tên: phần người chơi tự quyết */
function sangSet(change) {
    const s = ensureActionSkills();
    if (!s) return false;
    if (asBattleLocked()) { log('🔒 Đang giao chiến — không thể sửa Tuyệt kỹ.'); return false; }
    const now = s.sang && typeof s.sang === 'object' ? s.sang : {};
    const out = { ...now, ...change };
    if ('name' in change) out.name = sangCleanName(change.name);
    if (!out.name) delete out.name;
    delete out.chief;
    s.sang = out;
    if (typeof renderAll === 'function') renderAll();
    return true;
}

/* ---------- vận hành ---------- */
function sangHelp(c, q, ctx) {
    const p = q.params;
    (p.team ? asFriendsOf(c, ctx) : [c]).forEach(u => {
        if (p.shield) asAddStatus(ctx, u, 'shield', 5, (u.maxHp || 100) * p.shield, c);
        if (p.thorns) asAddStatus(ctx, u, 'thorns', 5, p.thorns, c, SANG_ID);
        if (p.heal && typeof ctx.heal === 'function') ctx.heal(u, (u.maxHp || 100) * p.heal);
        if (p.atkUp) asAddStatus(ctx, u, 'buffAtk', 5, p.atkUp, c, SANG_ID);
        if (p.haste) asAddStatus(ctx, u, 'buffSpeed', 5, p.haste, c, SANG_ID);
    });
}

function sangPlay(c, def, p, aim, ctx) {
    const foe = c.side === 'foe', hit = foe ? SANG_HIT_FOE : SANG_HIT, duel = foe || asInDuel(ctx), k = (def.power0 > 0 ? Math.min(SANG_CAP.k, def.power / def.power0) : 1) * (duel ? 1 : def.pve || 1);
    const start = asTargetPoint(c, aim, SANG_RANGE), pt = asClamp(start.x, start.y, ctx);
    let mark = asNearest(asEnemiesOf(c, ctx), pt.x, pt.y, SANG_LOCK);
    const track = () => {
        if (!asAlive(mark)) mark = asNearest(asEnemiesOf(c, ctx), pt.x, pt.y, SANG_LOCK);
        if (mark) {
            const d = asDist(mark.x, mark.y, pt.x, pt.y), q = d > 0 ? Math.min(1, SANG_STEP / d) : 0;
            Object.assign(pt, asClamp(pt.x + (mark.x - pt.x) * q, pt.y + (mark.y - pt.y) * q, ctx));
        }
        return { x: pt.x, y: pt.y };
    };
    const last = SANG_LEAD + def.parts.length * SANG_GAP;
    const show = SangFx.begin(c, def, last + SANG_POUR_S + SANG_FALL + 0.7);
    def.parts.forEach((part, i) => asAfter(SANG_LEAD + i * SANG_GAP, () => {
        if (!asAlive(c)) return;
        const q = Object.assign({}, part, { power: part.power * k, crit: !!def.crit }), pp = Object.assign({ rng: p.rng }, part.params), at = track(), self = part.cat === 'thong';
        const beat = { x: self ? c.x : at.x, y: self ? c.y : at.y, sx: c.x, sy: c.y, r: part.r, ms: hit * 1000, follow: self ? c : null };
        if (part.cat === 'than') {
            const a = Math.atan2(at.y - c.y, at.x - c.x), len = Math.min(SANG_RANGE + SANG_DASH_MORE, asDist(c.x, c.y, at.x, at.y) + SANG_DASH_MORE), end = asClamp(c.x + Math.cos(a) * len, c.y + Math.sin(a) * len, ctx);
            Object.assign(beat, { x: end.x, y: end.y });
        }
        SangFx.beat(show, i, beat);
        if (self) sangHelp(c, part, ctx);
        /* Hình vẽ sẵn của chính chiêu đó hiện tại chỗ trúng, nên nhìn ra được chiêu nào */
        const ar = part.cat === 'phap' || part.cat === 'vo' ? asArea(ctx, c, q, beat.x, beat.y, part.r, hit, 0.35, { angle: Math.atan2(beat.y - c.y, beat.x - c.x) }) : null;
        asAfter(hit, () => {
            if (!asAlive(c) || (ar && ar.dispelled)) return;
            SangFx.land(show, i);
            asShake(ctx, 2.5);
            if (pp.pull) asEnemiesOf(c, ctx).forEach(e => {
                const d = asDist(e.x, e.y, beat.x, beat.y);
                if (d > part.r + (e.r || 16) || d < 8) return;
                const step = Math.min(d - 6, pp.pull * (asIsBoss(e) ? 0.3 : 0.6));
                AS_RT.pushes.push({ e, vx: (beat.x - e.x) / d * step / 0.2, vy: (beat.y - e.y) / d * step / 0.2, t: 0.2 });
            });
            if (!(q.power > 0)) return;
            if (part.cat === 'than') asEnemiesOf(c, ctx).forEach(e => { if (asBodySeg(e, beat.sx, beat.sy, beat.x, beat.y, part.r)) asHit(c, e, q.power, q, pp, ctx); });
            else asCircle(c, self ? c.x : beat.x, self ? c.y : beat.y, part.r, q.power * asAreaMul(ar), q, pp, ctx);
        });
    }));
    asAfter(last, () => {
        if (!asAlive(c)) return;
        const at = track(), core = def.core, r = (p.radius || SANG_FINALE_R[0]) * (duel ? SANG_DUEL_R : 1), pour = SANG_POUR_S + (foe ? 0.2 : 0);
        const relic = core && core.awake && ACTION_RELIC_HANDLERS[core.relicFx], wait = foe ? 0.3 : 0.12;
        const small = Object.assign({}, p, { stun: 0, stunChance: 0, root: 0, burn: 0, knock: 0, slow: null });
        const wake = to => { if (relic) ACTION_RELIC_HANDLERS[core.relicFx](c, Object.assign({}, core, { id: SANG_ID, power: core.power * (duel ? 1 : SANG_PVE_CORE) * (def.power / def.power0), crit: !!def.crit }), Object.assign({ rng: p.rng }, core.params), to, ctx); };
        const bless = () => sangHelp(c, { params: { shield: p.shield, heal: p.heal, atkUp: p.atkUp, haste: p.haste } }, ctx);
        /* Thần thông vừa ra trước đó: cả màn này hòa làm một với nó (hopthong.js) */
        const blow = (x, y, rr, share, end) => asCircle(c, x, y, rr, def.fin * share * k, Object.assign({}, def, { crit: end && (!!def.crit || (!duel && def.trait === 'bao')) }), end ? p : small, ctx);
        if (!foe && typeof HopThong !== 'undefined' && HopThong.merge(c, { def, play: show, r, blow, done: () => { bless(); wake(at); } }, at.x, at.y)) { SangFx.seal(show, { x: at.x, y: at.y, r, form: def.form, an: true, wait: 0, pour: 100, ms: 200 }); return; }
        SangFx.seal(show, { x: at.x, y: at.y, r, form: def.form, ket: def.ket, wait: wait * 1000, pour: pour * 1000, ms: (pour + SANG_FALL) * 1000 });
        const ar = asArea(ctx, c, def, at.x, at.y, r, pour + SANG_FALL, 0.45);
        const gone = () => !asAlive(c) || (ar && ar.dispelled);
        /* Đánh quái: cả màn trôi theo mục tiêu để đòn kết không giáng vào chỗ trống. Đấu với người thì đứng yên cho còn né được */
        const drift = most => {
            if (duel) return;
            if (!asAlive(mark)) mark = asNearest(asEnemiesOf(c, ctx), at.x, at.y, SANG_LOCK);
            if (!mark) return;
            const d = asDist(mark.x, mark.y, at.x, at.y), q = d > 0 ? Math.min(1, most / d) : 0;
            Object.assign(at, asClamp(at.x + (mark.x - at.x) * q, at.y + (mark.y - at.y) * q, ctx));
            SangFx.move(show, at.x, at.y);
            if (ar) { ar.x = at.x; ar.y = at.y; }
        };
        for (let i = 0; i < SANG_POUR_HITS; i++) asAfter(wait + (pour - wait) * (i + 1) / SANG_POUR_HITS, () => {
            if (gone()) return;
            drift(SANG_DRIFT);
            const q = def.parts[i % Math.max(1, def.parts.length)] || def;
            asCircle(c, at.x, at.y, r, def.fin * SANG_POUR_SHARE / SANG_POUR_HITS * k * asAreaMul(ar), Object.assign({}, def, { element: q.element }), small, ctx);
            asShake(ctx, 3);
        });
        asAfter(pour + SANG_FALL, () => {
            if (gone()) return;
            drift(SANG_LOCK);
            SangFx.land(show, -1);
            asShake(ctx, 14);
            bless();
            asCircle(c, at.x, at.y, r, def.fin * (1 - SANG_POUR_SHARE) * k * asAreaMul(ar), Object.assign({}, def, { crit: !!def.crit || (!duel && def.trait === 'bao') }), p, ctx);
            wake(at);
        });
    });
}

/* ---------- gửi và dựng lại ở máy đối thủ: mọi số đều kẹp trần ---------- */
function sangPack(def) {
    const num = v => Math.round(v * 1000) / 1000;
    const slim = o => { const out = {}; Object.keys(o || {}).forEach(k => { const v = o[k]; if (typeof v === 'number') out[k] = num(v); else if (Array.isArray(v) || typeof v === 'boolean') out[k] = v; }); return out; };
    const c = def.core;
    return {
        id: def.id, created: true, name: def.name, icon: def.icon, type: def.type, template: def.template, element: def.element, elements: def.elements, power: num(def.power), power0: num(def.power0), fin: num(def.fin),
        params: slim(def.params), rarity: def.rarity, cooldown: def.cooldown, cat: 'U', pose: def.pose, dmgType: def.dmgType, crit: !!def.crit, form: def.form, ket: def.ket, trait: def.trait, lead: { name: def.lead.name, type: def.lead.type, template: def.lead.template, fx: def.lead.fx, set: def.lead.set, element: def.lead.element },
        parts: def.parts.map(q => ({ name: q.name, cat: q.cat, slot: q.slot, type: q.type, template: q.template, fx: q.fx, set: q.set, element: q.element, power: num(q.power), r: q.r, rarity: q.rarity, grade: q.grade, dmgType: q.dmgType, params: slim(q.params) })),
        gems: def.gems.map(g => ({ element: g.element })),
        core: c ? { name: c.name, type: c.type, template: c.template, fx: c.fx, set: c.set, element: c.element, elements: c.elements, relicFx: c.relicFx || null, relic: !!c.relic, awake: !!c.awake, power: num(c.power), rarity: c.rarity, dmgType: c.dmgType, params: slim(c.params) } : null
    };
}

function sangUnpack(raw) {
    const text = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', el = (v, d) => ACTION_ELEMENTS.includes(v) ? v : d, dmg = v => v === 'magic' || v === 'phys' ? v : null;
    const status = src => {
        const out = {};
        Object.keys(SANG_STATUS).forEach(k => { if (src && src[k] != null) out[k] = asSafeNum(src[k], 0, SANG_STATUS[k], 0); });
        if (src && Array.isArray(src.slow)) out.slow = [asSafeNum(src.slow[0], 0, 0.9, 0), asSafeNum(src.slow[1], 0, 3, 0)];
        return out;
    };
    const look = (q, cap) => {
        const t = q && typeof q === 'object' ? ACTION_SKILL_MAP[q.template] : null;
        return t ? {
            id: SANG_ID, name: text(q.name, 40) || t.name, type: t.type, template: t.id, fx: (typeof ACTION_FX_IDS !== 'undefined' && ACTION_FX_IDS.includes(q.fx)) ? q.fx : t.fx, element: el(q.element, t.element), elements: asSafeElements(q.elements, el(q.element, t.element)),
            set: SANG_SET_WORD[q.set] ? q.set : 'kiem', tier: t.tier, tags: t.tags, rarity: asSafeNum(q.rarity, 0, ACTION_RARITY.length - 1, 1), grade: asSafeNum(q.grade, 0, 12, 0), dmgType: dmg(q.dmgType), power: asSafeNum(q.power, 0, cap, 0), path: null
        } : null;
    };
    const seen = new Set();
    const parts = (Array.isArray(raw.parts) ? raw.parts : []).map(q => {
        const v = look(q, SANG_CAP.part);
        if (!v || !SANG_FORM[q.cat] || seen.has(q.cat)) return null;
        seen.add(q.cat);
        const [lo, hi] = SANG_FORM[q.cat].r;
        return Object.assign(v, { cat: q.cat, slot: ACTION_CAT_INDEX[q.cat], src: q.cat, r: asSafeNum(q.r, lo, hi, lo), params: status(q.params) });
    }).filter(Boolean).sort((a, b) => SANG_ORDER.indexOf(a.cat) - SANG_ORDER.indexOf(b.cat));
    let core = raw.core ? look(raw.core, SANG_CAP.finale) : null;
    if (core) {
        const relicFx = ACTION_RELIC_FX.includes(raw.core.relicFx) ? raw.core.relicFx : null;
        core = Object.assign(core, { relicFx, relic: !!raw.core.relic, awake: !!raw.core.awake && !!relicFx, params: status(raw.core.params) });
    }
    if (!parts.length && !core) return null;
    const lead = (raw.lead && look(raw.lead, 0)) || core || parts[0];
    const def = Object.assign({}, lead, {
        id: SANG_ID, created: true, name: text(raw.name, 40) || 'Tự sáng', icon: '✦', cat: 'U', element: el(raw.element, lead.element), elements: asSafeElements(raw.elements, lead.element), pose: 'sky_point', qi: 0, crit: !!raw.crit,
        form: SANG_FORMS[raw.form] ? raw.form : sangFormOf(lead.type), ket: SANG_KET[raw.ket] ? raw.ket : 'roi', trait: SANG_TRAITS[raw.trait] ? raw.trait : 'bao', lead, parts, core, fin: asSafeNum(raw.fin, 0, SANG_CAP.finale, 0), cooldown: asSafeNum(raw.cooldown, ACTION_ULT_CD_RANGE[0], ACTION_ULT_CD_RANGE[1], ACTION_ULT_CD),
        gems: (Array.isArray(raw.gems) ? raw.gems : []).slice(0, ACTION_PASSIVE_SLOTS).map(g => ({ element: el(g && g.element, 'Kim') })),
        params: Object.assign(status(raw.params), { range: SANG_RANGE, radius: asSafeNum(raw.params?.radius, SANG_FINALE_R[0], SANG_FINALE_R[1] * 1.2, SANG_FINALE_R[0]), delay: SANG_FALL })
    });
    def.power0 = asSafeNum(raw.power0, 0, SANG_CAP.finale * 2, 1) || 1;
    def.power = Math.min(def.power0 * SANG_CAP.k, asSafeNum(raw.power, 0, SANG_CAP.finale * 4, def.power0));
    return def;
}

const SangChieu = { def: sangDef, stat: sangStat, why: sangWhy, sources: sangSources, set: sangSet, play: sangPlay, pack: sangPack, unpack: sangUnpack, icon: SangFx.icon, forms: SANG_FORM, kinds: SANG_FORMS, arms: SANG_ARM, kets: SANG_KET, traits: SANG_TRAITS, order: SANG_ORDER };
if (typeof window !== 'undefined') Object.assign(window, { SangChieu, SangFx });
