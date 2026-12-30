/* ===========================================================
   NHẬP VAI THẬT — trong nhiệm vụ nhập vai, người chơi mang đúng cảnh giới, khí huyết, linh lực, năm chiêu,
   ba tuyệt kỹ R và Đại Thần Thông của nhân vật, đúng thời điểm trong truyện.
   - Vai chỉ sống khi đang làm nhiệm vụ đó: đứng ở đúng nơi của bước hiện tại, và không theo dõi việc khác.
     Ra khỏi vùng, đổi giới, hay bấm sang nhiệm vụ khác là trở lại chính mình; quay lại thì vào vai tiếp.
   - Nối chiêu: hai chiêu đúng thứ tự thì tự nổ thêm một đòn, và R đổi sang tuyệt kỹ khác trong vài giây.
   - Kẻ địch của nhiệm vụ lấy sức theo vai, không theo người chơi, nên truyện nào cũng đánh vừa tay.
   Nạp ngay sau mythic.js (dữ liệu MYTHIC_ROLES, móc nối ở đó); chỉ gọi hàm của tệp khác lúc chạy.
=========================================================== */
const VAI_NOI_S = 5;
const VAI_BIEN_S = 14;
const VAI_R_BOT = 10;
const VAI_R_CD = 32;
const VAI_POWER = 1.25;
const VAI_STAT = [1, 1.35];
const VAI_CARD_MS = 6500;
const VAI_CAT = { dash: 'than', beam: 'linh', bolt: 'linh', chain: 'linh', fan: 'linh', shield: 'thong', heal: 'thong', buff: 'thong', summon: 'thong', orbit: 'thong', blast: 'vo', wave: 'vo', nova: 'phap', rain: 'phap', vortex: 'phap', trap: 'phap' };

/* thoi: theo từng nhiệm vụ. realm/stage là sức thật; ten là cảnh giới hiện trên khung, đúng lời truyện.
   vong: vòng sau lưng, không ghi thì suy từ ten. nien: thời của những người quanh đó (bảng NIEN, mythic.js).
   chi: chỉ nhập vai ở mấy bước này, còn lại là chính mình */
const VAI = {
    ngo_khong: {
        path: 'the', arm: 'bong', el: 'Kim', mau: '#ffcf5a', than: ['phap_thien', 'Pháp Thiên Tượng Địa'],
        thoi: {
            hh_wk_1: { nien: 'tay_du', realm: 11, stage: 2, ten: ['Thiên Tiên', 'Hậu Kỳ'], hieu: 'Mỹ Hầu Vương', canh: 'Vua của một bầy khỉ, chưa ai trên trời biết tên.', than: ['dinh_than', 'Định Thân Pháp'] },
            hh_wk_2: { nien: 'tay_du', realm: 14, stage: 1, ten: ['Kim Tiên', 'Trung Kỳ'], hieu: 'Tề Thiên Đại Thánh', canh: 'Đập ấn Bật Mã Ôn, một gậy đứng trước mười vạn thiên binh.' },
            hh_wk_3: { nien: 'tay_du', realm: 14, stage: 3, ten: ['Kim Tiên', 'Bị phong ấn'], vong: [14, 3], hieu: 'Kẻ nằm dưới núi', canh: 'Lá bùa trên đỉnh Ngũ Hành Sơn, năm trăm năm chưa ai gỡ.' },
            hh_wk_4: { nien: 'tay_du', realm: 15, stage: 1, ten: ['Kim Tiên', 'Đại Viên Mãn'], hieu: 'Tôn Hành Giả', canh: 'Đi trước dò đường, sau lưng là một ông thầy hay khóc.' },
            hh_wk_5: { nien: 'tay_du', realm: 17, stage: 1, ten: ['Đại La Kim Tiên', 'Trung Kỳ'], hieu: 'Đấu Chiến Thắng Phật', canh: 'Không còn ai để đánh nữa.', than: ['dinh_than', 'Định Thân Pháp'] }
        },
        r: [{ name: 'Đại Náo Thiên Cung', form: 'giang', trait: 'bao' }, { name: 'Định Hải Thần Châm', form: 'xoay', trait: 'cam', el: 'Thủy' }, { name: 'Tề Thiên Pháp Tướng', form: 'tuong', trait: 'cuong', el: 'Hỏa' }],
        noi: [
            { seq: [2, 0], name: 'Cân Đẩu Giáng Bổng', template: 'nhu_lai_chuong', fx: 'golden_palm', power: 3, params: { radius: 150, delay: 0.3, stun: 0.6 }, r: 1 },
            { seq: [1, 4], name: 'Vạn Hầu Loạn Bổng', template: 'van_kiem_trieu_tong', fx: 'golden_palm', power: 0.55, params: { strikes: 12, radius: 210 }, r: 2 }
        ]
    },
    ban_co: {
        path: 'the', arm: 'riu', el: 'Thổ', mau: '#d9b27a', than: ['phap_thien', 'Một Ngày Cao Một Trượng'],
        thoi: { hdk_2: { realm: 13, stage: 3, ten: ['Tiên Thiên', 'chưa ai đo được'], vong: null, nien: 'khai_thien', hieu: 'Người cầm rìu đầu tiên', canh: 'Trước ngươi chưa có trời, cũng chưa có ai đặt tên cho cảnh giới.' } },
        r: [{ name: 'Khai Thiên Tích Địa', form: 'tram', trait: 'bao' }, { name: 'Thanh Trọc Phân Khai', form: 'xoay', trait: 'cam', el: 'Kim' }, { name: 'Thân Hóa Vạn Vật', form: 'tuong', trait: 'ho', el: 'Mộc' }],
        noi: [
            { seq: [1, 0], name: 'Chống Trời Bổ Đất', template: 'liet_diem_phan_thien', fx: 'earth_spike', element: 'Thổ', power: 1.2, params: { radius: 210, rings: 2, burn: 0, stun: 0.5, knock: 60 }, r: 1 },
            { seq: [2, 4], name: 'Hỗn Độn Hóa Sơn Hà', template: 'cuu_thien_loi', fx: 'meteor', element: 'Thổ', power: 0.95, params: { strikes: 9, radius: 200, strikeR: 75, duration: 1.6 }, r: 2 }
        ]
    },
    hong_van: {
        path: 'phap', arm: 'ho_lo', el: 'Hỏa', mau: '#ff8a7a', than: ['tu_ly', 'Tay Áo Mây Đỏ'],
        thoi: {
            ttc_2: { nien: 'giang_1', chi: [0, 1, 2, 3], realm: 17, stage: 3, ten: ['Đại La Kim Tiên', 'Đại Viên Mãn'], hieu: 'Khách áo đỏ ở ghế thứ năm', canh: 'Lần giảng thứ nhất. Trên Đại La còn gì, ba ngàn khách chưa ai biết.' },
            ttc_2b: { nien: 'giang_2', chi: [0], realm: 17, stage: 3, ten: ['Đại La Kim Tiên', 'Đại Viên Mãn'], hieu: 'Khách ngồi dưới đất', canh: 'Lần giảng thứ hai. Hết ghế, ngươi trải áo ngồi cạnh bạn, bổ một quả dưa.' },
            ttc_4: { nien: 'tra_nguoi', chi: [1, 2, 3], realm: 18, stage: 1, ten: ['Chuẩn Thánh', 'Trung Kỳ'], hieu: 'Người giữ sợi thứ bảy', canh: 'Lần giảng thứ ba vừa tan. Trong tay áo có một sợi tử khí, ngoài núi có hai chén trà.' }
        },
        r: [{ name: 'Cửu Cửu Tán Phách', form: 'xoay', trait: 'hut' }, { name: 'Hồng Vân Phủ Thiên', form: 'mua', trait: 'thieu' }, { name: 'Một Điểm Tử Khí', form: 'tuong', trait: 'ho', el: 'Mộc' }],
        noi: [
            { seq: [2, 0], name: 'Vân Khởi Chưởng', template: 'thuong_lang', fx: 'phoenix_wing', element: 'Hỏa', power: 1.5, params: { segments: 5, radius: 80, burn: 0.2, burnDur: 3 }, r: 1 },
            { seq: [1, 4], name: 'Thu Rồi Quét', template: 'phuong_duc', fx: 'phoenix_wing', power: 0.7, params: { count: 9, spread: 1.7 }, r: 2 }
        ]
    },
    hong_quan: {
        path: 'phap', arm: 'phat_tran', el: 'Kim', mau: '#c9b0ff', than: ['dinh_than', 'Nhất Niệm Đình Trụ'],
        thoi: { tmd_3: { nien: 'tien_ma', realm: 18, stage: 2, ten: ['Đại La Kim Tiên', 'Đại Viên Mãn'], hieu: 'Đạo nhân áo xám', canh: 'Trên Đại La chưa ai biết còn gì. Dưới chân núi còn một xóm chưa chạy kịp.' } },
        r: [{ name: 'Tu Di Sơn Băng', form: 'giang', trait: 'bao', el: 'Thổ' }, { name: 'Thiên Đạo Lôi Hải', form: 'mua', trait: 'cam' }, { name: 'Nhất Khí Hóa Tam Thanh', form: 'tuong', trait: 'cuong', el: 'Mộc' }],
        noi: [
            { seq: [0, 2], name: 'Tử Khí Dẫn Lôi', template: 'loi_quang', fx: 'lightning', power: 2, params: { jumps: 7, jumpRange: 260, stunChance: 0.6 }, r: 1 },
            { seq: [1, 3], name: 'Chưởng Phất Liên Hoàn', template: 'thuong_long', fx: 'golden_palm', element: 'Kim', power: 2.8, params: { radius: 60 }, r: 2 }
        ]
    },
    khuong_tu_nha: {
        path: 'phap', arm: 'roi', el: 'Mộc', mau: '#a8d08a', than: ['dinh_than', 'Phong Thần Định Vị'],
        thoi: {
            ptn_1: { nien: 'phong_than', realm: 14, stage: 3, ten: ['Kim Tiên', 'Sơ Kỳ'], hieu: 'Ông lão câu cá bên sông Vị', canh: 'Đạo hạnh bốn mươi năm, nhưng trong tay áo có roi đánh được thần.' },
            ptn_6: { nien: 'phong_than', realm: 17, stage: 1, ten: ['Kim Tiên', 'Cầm Phong Thần Bảng'], vong: [14, 0], hieu: 'Thừa tướng Tây Kỳ', canh: 'Ba trăm sáu mươi lăm cái tên, và một ô trống.' }
        },
        r: [{ name: 'Phong Thần Bảng Khai', form: 'giang', trait: 'cam' }, { name: 'Đả Thần Tam Trăm Roi', form: 'mua', trait: 'bao', el: 'Kim' }, { name: 'Chư Thần Quy Vị', form: 'tuong', trait: 'ho', el: 'Thổ' }],
        noi: [
            { seq: [3, 0], name: 'Câu Lên Rồi Đánh', template: 'dia_thu', fx: 'lightning', element: 'Kim', power: 3, params: { radius: 110, stun: 0.8, delay: 0.2 }, r: 1 },
            { seq: [1, 2], name: 'Cờ Dựng Bảng Treo', template: 'kim_cuong_chan', fx: 'talisman', element: 'Kim', power: 2.2, params: { radius: 200, knock: 40, stun: 0.5 }, r: 2 }
        ]
    },
    na_tra: {
        path: 'kiem', arm: 'thuong', el: 'Hỏa', mau: '#ff9a5a', than: ['suc_dia', 'Phong Hỏa Luân Độn'],
        thoi: { ptn_2: { nien: 'phong_than', realm: 14, stage: 2, ten: ['Kim Tiên', 'Hậu Kỳ'], hieu: 'Tam thái tử thân sen', canh: 'Tám tuổi, một cây thương, giữ một cái cổng.' } },
        r: [{ name: 'Tam Muội Chân Hỏa', form: 'xoay', trait: 'thieu' }, { name: 'Náo Hải Rút Gân', form: 'tram', trait: 'bao', el: 'Thủy' }, { name: 'Ba Đầu Sáu Tay', form: 'tuong', trait: 'thieu', el: 'Kim' }],
        noi: [
            { seq: [1, 0], name: 'Quyển Thương Liên Kích', template: 'phuong_duc', fx: 'fireball', power: 0.9, params: { count: 7, spread: 0.6, radius: 20 }, r: 1 },
            { seq: [2, 4], name: 'Trói Rồi Thiêu', template: 'liet_diem_phan_thien', fx: 'flame_pillar', power: 1.3, params: { radius: 220, rings: 2 }, r: 2 }
        ]
    },
    duong_tien: {
        path: 'kiem', arm: 'dao3', el: 'Kim', mau: '#bcd8ff', than: ['phap_thien', 'Pháp Thiên Tượng Địa'],
        thoi: { ptn_3: { nien: 'phong_than', realm: 15, stage: 2, ten: ['Kim Tiên', 'Đại Viên Mãn'], hieu: 'Nhị Lang Quán Giang Khẩu', canh: 'Nghe điều không nghe tuyên. Bảy con yêu Mai Sơn đang chờ.' } },
        r: [{ name: 'Đào Sơn Phân Đôi', form: 'tram', trait: 'bao' }, { name: 'Thiên Nhãn Thần Phạt', form: 'giang', trait: 'cam' }, { name: 'Bát Cửu Pháp Tướng', form: 'tuong', trait: 'cuong', el: 'Thổ' }],
        noi: [
            { seq: [1, 0], name: 'Thiên Nhãn Khóa Đao', template: 'khai_thien_phu', fx: 'sword_qi', power: 3.4, params: { width: 60, stun: 0.5 }, r: 1 },
            { seq: [2, 4], name: 'Khuyển Truy Sơn Phách', template: 'cuu_thien_loi', fx: 'earth_spike', element: 'Thổ', power: 0.9, params: { strikes: 8, radius: 190, strikeR: 70, duration: 1.4 }, r: 2 }
        ]
    }
};

const VAI_BY_QUEST = {};
Object.entries(MYTHIC_ROLES).forEach(([id, r]) => r.quests.forEach(q => { if (VAI[id]) VAI_BY_QUEST[q] = id; }));

/* Trận trùm của vai diễn ra ở đúng nơi trong truyện, không phải bất cứ chỗ nào đang đứng */
const VAI_BOSS_LOC = { hh_sa_tang: 'luu_sa', hh_tam_ma_81: 'luu_sa' };
Object.keys(VAI_BY_QUEST).forEach(id => (QUEST_INDEX[id]?.steps || []).forEach(s => { if (s.boss && !s.loc) s.loc = VAI_BOSS_LOC[s.boss] || QUEST_INDEX[id].loc; }));

/* Sức của trùm khi người chơi mang vai: [cảnh giới, tiểu kỳ]. Không ghi thì giữ sức gốc */
const VAI_BOSS = { hh_thien_binh: [13, 3], hh_duong_tien: [14, 1], hh_sa_tang: [15, 0], hdk_ma_ao: [13, 2], tmd_ma_to: [18, 2], ptn_vien_hong: [15, 1] };

/* ---------- đang là ai ---------- */
const VAI_RT = { memo: new Map(), defs: {}, noi: [], bien: null, id: null, hookAt: 0 };

function vaiPlace(rt) {
    const step = questStep(rt);
    if (!step) return null;
    const ev = typeof fieldEventOf === 'function' ? fieldEventOf(step) : null;
    return ev?.loc || step.loc || step.go || step.hunt?.loc || step.gather?.loc || QUEST_INDEX[rt.id].loc;
}

/* Vai của một bước, null nếu bước ấy người chơi là chính mình */
function vaiAt(quest, step) {
    const id = VAI_BY_QUEST[quest], era = id && VAI[id].thoi[quest];
    return era && (!era.chi || era.chi.includes(step)) ? vaiRole(id, quest) : null;
}

/* Vòng sau lưng theo đúng tên cảnh giới của thời đó */
function vaiVong(era) {
    if (era.vong !== undefined || typeof REALM_TRUE_NAMES === 'undefined') return era.vong;
    const realm = REALM_TRUE_NAMES.indexOf(era.ten[0]);
    return realm < 0 ? null : [realm, Math.max(0, STAGES.indexOf(era.ten[1]))];
}

function vaiRole(id, quest) {
    const key = `${id}|${quest}`;
    let r = VAI_RT.memo.get(key);
    if (!r) {
        const era = VAI[id].thoi[quest];
        VAI_RT.memo.set(key, r = { id, quest, key, ...MYTHIC_ROLES[id], ...VAI[id], ...era, vong: vaiVong(era), title: era.hieu });
    }
    return r;
}

/* Người thật ở đầu kia, hoặc trời đang phạt: phải là chính mình */
function vaiBlocked() {
    if (state.dead || state.pham || state.activity?.type === 'travel') return true;
    if (typeof trialActive === 'function' && trialActive()) return true;
    if (typeof ActionArena !== 'undefined' && ActionArena.running && ActionArena.pvp) return true;
    return typeof coop !== 'undefined' && !!(coop.helping?.started || coop.room?.started);
}

function vaiNow() {
    if (typeof state === 'undefined' || !state || !Array.isArray(state.questActive)) return null;
    const list = state.questActive;
    for (let i = list.length - 1; i >= 0; i--) {
        const rt = list[i], role = vaiAt(rt.id, rt.step);
        if (!role) continue;
        if (state.questFocus && state.questFocus !== rt.id && list.some(q => q.id === state.questFocus)) continue;
        if (vaiPlace(rt) !== state.location || vaiBlocked()) continue;
        return role;
    }
    return null;
}

/* Sức để dựng kẻ địch: của vai nếu đang nhập vai, không thì của mình */
function vaiPower() {
    const r = vaiNow();
    return r ? { realm: r.realm, stage: r.stage, vai: true } : { realm: state.realmIndex || 0, stage: state.realmStage || 0, vai: false };
}

/* ---------- chỉ số ---------- */
/* Giữ phần đồ tốt hay xấu của người chơi trong một khoảng hẹp, còn lại là sức của vai */
function vaiStats(role, own) {
    const mine = refStats(state.realmIndex || 0, state.realmStage || 0), his = refStats(role.realm, role.stage);
    const k = key => Math.max(VAI_STAT[0], Math.min(VAI_STAT[1], own[key] / Math.max(1, mine[key])));
    return { atk: Math.floor(his.atk * k('atk')), def: Math.floor(his.def * k('def')), hp: Math.floor(his.hp * k('hp')) };
}

function vaiStatHook(original) {
    return () => {
        const role = vaiNow(), had = state.vaiMax;
        if (!role && !had) return original();
        const hp = state.hp, max = had || state.totalMaxHp || hp || 1;
        original();
        let next = state.totalMaxHp;
        if (role) {
            const s = vaiStats(role, { atk: state.totalPower, def: state.totalDef, hp: state.totalMaxHp });
            state.totalPower = s.atk;
            state.totalDef = s.def;
            next = state.totalMaxHp = state.vaiMax = s.hp;
        } else delete state.vaiMax;
        state.hp = max === next ? Math.min(hp, next) : hp > 0 ? Math.max(1, Math.round(Math.min(1, hp / max) * next)) : 0;
    };
}

function vaiCombatant(c, role) {
    Object.assign(c, { name: role.name, path: role.path, dmgType: DAO_PATHS[role.path].dmg, realmIndex: role.realm, realmStage: role.stage, shownRealm: role.vong?.[0], elements: [role.el] });
    return c;
}

/* ---------- chiêu ---------- */
function vaiDef(role, s, i, tag = '') {
    const t = ACTION_SKILL_MAP[s.template];
    if (!t) return null;
    const help = ['shield', 'heal', 'buff'].includes(t.type), rarity = 4;
    const def = { ...t, params: { ...(t.params || {}), ...(s.params || {}) } };
    const element = s.element || t.element;
    Object.assign(def, {
        id: `rp:${role.id}:${tag}${i}`, name: s.name, icon: s.icon || t.icon, fx: s.fx || t.fx, element, elements: [element], template: t.id, templateName: t.name, slotKind: 'active', roleSkill: true,
        cat: VAI_CAT[t.type] || 'phap', set: role.arm, dmgType: DAO_PATHS[role.path].dmg, rarity, rarityName: ACTION_RARITY[rarity].name, color: ACTION_RARITY[rarity].color, grade: 0, level: 0,
        scale: actionGradeScale(role.realm), falloff: 1, linkMul: 1, path: null
    });
    def.power = (s.power != null ? s.power : def.power) * (help ? 1 : ACTION_RARITY[rarity].power * VAI_POWER);
    if (s.cooldown != null) def.cooldown = s.cooldown;
    const base = ACTION_TYPE_QI[t.type] || 12;
    def.qi = s.qi != null ? s.qi : Math.min(ACTION_QI_CAP, Math.round(base * 1.15));
    delete def.realm;
    return def;
}

function vaiKit(role) {
    let kit = VAI_RT.defs[role.key];
    if (kit) return kit;
    const skills = role.skills.map((s, i) => vaiDef(role, s, i)).filter(Boolean);
    const follow = role.noi.map((s, i) => vaiDef(role, s, i, 'noi'));
    const ults = role.r.map((u, i) => {
        const el = u.el || role.el;
        const def = sangMake({ src: skills.map((d, slot) => ({ d, cat: d.cat, slot })), name: u.name, force: { form: u.form, trait: u.trait, arm: role.arm, el } });
        return Object.assign(def, {
            id: `rp:${role.id}:R`, autoName: u.name, cooldown: VAI_R_CD, templateName: 'Tuyệt kỹ', element: el, elements: [el], lead: { ...def.lead, name: u.name, set: role.arm, element: el, elements: [el] },
            desc: `${SANG_FORMS[u.form].short}: ${SANG_FORMS[u.form].desc}. ${SANG_TRAITS[u.trait].desc}.`, sig: `${role.key}|${i}`
        });
    });
    ults.forEach(u => SangFx.warm(u));
    return (VAI_RT.defs[role.key] = { skills, follow, ults });
}

const vaiClock = () => (typeof AS_RT !== 'undefined' ? AS_RT.clock : 0);
function vaiBien() { const b = VAI_RT.bien; return b && vaiClock() < b.until && vaiClock() >= b.at ? b : null; }
function vaiUlt(role) { return vaiKit(role).ults[vaiBien()?.r || 0]; }

/* Ghi chiêu vừa ra; đủ một nhịp nối thì nổ đòn nối và đổi R */
function vaiChain(role, slot, ctx) {
    const now = vaiClock(), log0 = VAI_RT.noi.filter(q => q.at <= now && now - q.at < VAI_NOI_S);
    const prev = log0[log0.length - 1], hit = prev ? role.noi.findIndex(n => n.seq[0] === prev.slot && n.seq[1] === slot) : -1;
    VAI_RT.noi = hit >= 0 ? [] : [...log0, { slot, at: now }];
    if (hit < 0) return;
    const def = vaiKit(role).follow[hit], n = role.noi[hit], p = ctx.player;
    VAI_RT.bien = { r: n.r, at: now, until: now + VAI_BIEN_S };
    /* Nối được chiêu thì R hồi nhanh hơn, để tuyệt kỹ vừa hóa kịp ra tay */
    const k = asCdKey(`rp:${role.id}:R`);
    if (p.cooldowns?.[k]) p.cooldowns[k] -= VAI_R_BOT;
    asAfter(0.42, () => {
        if (!asAlive(p) || vaiNow() !== role) return;
        const foe = asNearest(asEnemiesOf(p, ctx), ctx.aim.x, ctx.aim.y, 360) || asNearest(asEnemiesOf(p, ctx), p.x, p.y, 460);
        asCastDef(p, def, foe ? { x: foe.x, y: foe.y } : { ...ctx.aim }, ctx, null, true);
        const F = asFxApi(ctx);
        if (F && typeof F.number === 'function') F.number(p.x, p.y - 108, `Nối chiêu: ${n.name}!`, 'combo');
        asShake(ctx, 5);
    });
    showToast(`Nối chiêu ${n.name}. R hóa ${role.r[n.r].name}.`, 'good');
}

/* Ô nào nối tiếp được chiêu vừa ra */
function vaiNext(role) {
    const now = vaiClock(), last = VAI_RT.noi[VAI_RT.noi.length - 1];
    if (!last || now < last.at || now - last.at >= VAI_NOI_S) return -1;
    return role.noi.find(n => n.seq[0] === last.slot)?.seq[1] ?? -1;
}

function vaiCastR(role, ctx, seed) {
    const p = ctx?.player, def = vaiUlt(role);
    if (!p || ((p.cooldowns && p.cooldowns[asCdKey(def.id)]) || 0) > vaiClock() || !asCanAct(p, ctx)) return false;
    if (!asCastDef(p, def, ctx.aim, ctx, seed != null ? seed : ctx.seed)) return false;
    const F = asFxApi(ctx);
    if (F && typeof F.number === 'function') F.number(p.x, p.y - 112, def.name, 'combo');
    VAI_RT.bien = null;
    return true;
}

function vaiUltHud(role) {
    const def = vaiUlt(role), cds = AS_RT.player?.cooldowns, k = asCdKey(def.id), cdLeft = cds ? Math.max(0, (cds[k] || 0) - vaiClock()) : 0;
    return { def, icon: def.icon, name: def.name, charges: null, maxCharges: null, cdLeft, relic: false, relicName: '', cdTotal: (cds && cds[k + ':total']) || def.cooldown, usable: cdLeft <= 0, empty: false, key: 'R', label: 'Tuyệt kỹ', skill: def.templateName, elements: def.elements, color: def.color };
}

/* Đại Thần Thông của vai, thanthong.js hỏi trước khi dùng phép của người chơi */
function vaiThan(byId) {
    const r = vaiNow(), t = r && byId[r.than[0]];
    return t ? { ...t, name: r.than[1] } : null;
}

/* ---------- vào vai, thoát vai ---------- */
function vaiSync() {
    const role = vaiNow(), key = role?.key || null;
    if (key === VAI_RT.id && (state.rolePlay?.key || null) === key) return role;
    const was = VAI_RT.id || state.rolePlay?.key;
    VAI_RT.id = key;
    VAI_RT.noi = [];
    VAI_RT.bien = null;
    if (role) state.rolePlay = { id: role.id, key, since: Date.now() };
    else delete state.rolePlay;
    recalculateStats();
    if (typeof ActionField !== 'undefined' && ActionField.running && ActionField.player && ActionField.player.state !== 'dead') {
        const F = ActionField;
        F.replacePlayer(F.buildPlayer());
        F.player.qi = F.player.qiMax;
        F.player.stamina = F.player.staminaMax;
        F.syncedMax = state.totalMaxHp;
        F.syncedHp = state.hp = Math.round(F.player.hp);
        asSpawnFx(F.ctx, 'levelup', F.player.x, F.player.y, { element: role ? role.el : 'Kim' });
    }
    if (role) {
        if (!state.questFocus) state.questFocus = role.quest;
        log(`🎭 Ngươi là ${role.name}, ${role.hieu}. Cảnh giới, chiêu thức và tuyệt kỹ đều là của ${role.name}.`);
        vaiWantCard(role);
    } else if (was) {
        document.getElementById('vaiCard')?.remove();
        log('🎭 Ngươi trở lại là chính mình.');
        showToast('Rời vai. Ngươi trở lại là chính mình.', 'info');
    }
    if (typeof hudRender === 'function') hudRender();
    return role;
}

/* Đợi tên vùng tắt, thoại và cảnh diễn xong rồi mới đưa thiệp ra */
function vaiWantCard(role, tries = 0) {
    setTimeout(() => {
        if (vaiNow() !== role) return;
        const busy = document.querySelector('#dialogueLayer.open, .world-modal, #tqName') || (typeof ActionArena !== 'undefined' && ActionArena.running) || ActionCutscene.playing;
        if (busy && tries < 60) vaiWantCard(role, tries + 1);
        else if (!busy) vaiCard(role);
    }, tries ? 1000 : 3400);
}

/* Tấm thiệp lúc vào vai: chân dung, danh hiệu, cảnh giới, năm chiêu, nhịp nối và ba tuyệt kỹ */
function vaiCard(role) {
    if (typeof document === 'undefined' || !document.body) return;
    document.getElementById('vaiCard')?.remove();
    const el = document.createElement('div'), kit = vaiKit(role), key = i => `<img src="${ActionIcons.dataUrl(kit.skills[i], 64)}" alt="${role.skills[i].name}"><u>${i + 1}</u>`;
    const pic = def => `<img src="${ActionIcons.dataUrl(def, 64)}" alt="">`;
    el.id = 'vaiCard';
    el.style.setProperty('--vai', role.mau);
    el.innerHTML = `<div class="vai-face">${UiFigure.html(mythicRoleLook(role) || playerLook(), { bust: true })}</div>
        <div class="vai-main"><small>Nhập vai</small><h3>${role.name}</h3><p class="vai-rank">${role.hieu} · ${role.ten.join(' ')}</p><p>${role.canh}</p>
            <div class="vai-skills">${kit.skills.map((d, i) => `<span title="${d.name}">${pic(d)}<b>${i + 1}</b></span>`).join('')}<span class="r" title="${kit.ults[0].name}">${pic(kit.ults[0])}<b>R</b></span></div>
            <ul>${role.noi.map(n => `<li><b>${n.seq.map(key).join(' → ')}</b><span>${n.name}, R hóa <i>${role.r[n.r].name}</i></span></li>`).join('')}</ul></div>`;
    el.addEventListener('click', () => el.remove());
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('out'), VAI_CARD_MS);
    setTimeout(() => el.remove(), VAI_CARD_MS + 600);
}

/* Thanh chiêu: ô nối tiếp được thì sáng, R đang hóa thì sáng vàng */
function vaiBar() {
    const els = document.getElementById('combatHud');
    if (!els) return;
    const role = vaiNow(), next = role ? vaiNext(role) : -1, hot = role ? !!vaiBien() : typeof sangBien === 'function' && !!sangBien();
    for (let i = 0; i < 5; i++) els.querySelector(`.ch-s${i + 1}`)?.classList.toggle('noi', next === i);
    els.querySelector('.ch-sr')?.classList.toggle('noi', hot);
}

/* ---------- móc nối ---------- */
function installVai() {
    const wrap = (name, make) => { if (typeof window[name] === 'function') window[name] = make(window[name]); };
    wrap('recalculateStats', vaiStatHook);
    const S = ActionSkills, castR = S.castRelic, hudR = S.relicHud, ultR = S.ultSkill, cast = S.cast;
    S.castRelic = S.castUlt = (ctx, seed) => { const r = vaiNow(); return r ? vaiCastR(r, ctx, seed) : castR(ctx, seed); };
    S.relicHud = S.ultHud = ctx => { const r = vaiNow(); return r ? vaiUltHud(r) : hudR(ctx); };
    S.ultSkill = () => { const r = vaiNow(); return r ? vaiUlt(r) : ultR(); };
    S.cast = (slot, ctx, seed) => {
        const ok = cast(slot, ctx, seed), r = ok && slot >= 0 && slot < ACTION_ACTIVE_SLOTS ? vaiNow() : null;
        if (r) vaiChain(r, slot, ctx);
        return ok;
    };
    /* Nhận một nhiệm vụ nhập vai là bắt đầu làm nó */
    wrap('acceptSideQuest', original => id => {
        const r = original(id);
        if (VAI_BY_QUEST[id] && state.questActive.some(q => q.id === id)) state.questFocus = id;
        setTimeout(vaiSync, 0);
        return r;
    });
    wrap('questAction', original => id => {
        const found = VAI_BY_QUEST[id] && state.questActive.find(q => q.id === id), rt = found && vaiAt(id, found.step) ? found : null, at = rt && vaiPlace(rt);
        const r = rt && questStep(rt)?.boss && at !== state.location ? (state.questFocus = id, travelTo(at)) : original(id);
        setTimeout(vaiSync, 0);
        return r;
    });
    wrap('questActionLabel', original => rt => (vaiAt(rt.id, rt.step) && questStep(rt)?.boss && vaiPlace(rt) !== state.location ? 'Đi ngay' : original(rt)));
    wrap('speakerOf', original => who => {
        const out = original(who), r = who === 'me' && vaiNow();
        return r ? { ...out, title: `trong vai ${r.name}` } : out;
    });
    setInterval(() => { if (state?.root?.elements && typeof document !== 'undefined' && !document.hidden) { vaiSync(); vaiBar(); } }, 200);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    Object.assign(window, { VAI, VAI_BOSS, vaiNow, vaiAt, vaiSync, vaiKit, vaiPower });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installVai);
    else installVai();
}
