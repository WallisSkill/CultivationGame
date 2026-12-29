/* ===========================================================
   TỰ SÁNG CHIÊU — ô R không lắp chiêu có sẵn: chiêu sinh ra từ đúng bộ pháp bảo đang trang bị.
   0. Phân tích: mỗi chiêu, tâm pháp, hạch tâm bỏ phiếu theo sức của nó cho lối đánh, binh khí, hệ chủ, sở trường (sangAnalyze).
      Bốn kết quả đó chốt tuyệt kỹ là chiêu gì: tên, cách trút, món khổng lồ và hiệu ứng riêng của đòn kết.
   1. Mở: mỗi chiêu ô 1-5 góp một nhịp, hình riêng theo loại, màu theo hệ; ra xong thì gọi một đội binh khí bày trận sau lưng.
   2. Trút: cả trận đánh vào một vùng rộng. Kiểu đánh theo lối đánh đã chốt (SANG_FORMS):
      trút mưa, cuộn xoáy, giáng trấn, chém xuyên, pháp tướng. Hình binh khí theo bộ của từng chiêu (kiếm, lửa, sét, băng, lá, đá, liềm, sen, vuốt rồng).
   3. Kết: một món khổng lồ, hình theo binh khí và màu theo hệ đã chốt, giáng xuống. Tâm pháp ◇ là linh thạch quanh hố, thêm hiệu ứng nhỏ cho đòn kết.
   Lực: đánh quái mạnh gấp đôi mức nền; đấu với người thì giữ bằng Tuyệt kỹ cũ.
=========================================================== */
const SANG_ID = 'sangchieu';
const SANG_NEED = 3;
const SANG_PART_POWER = 0.9;
const SANG_FINALE_POWER = 1.5;
/* Đánh quái: gấp đôi mức nền, và hơn Tuyệt kỹ cũ của hạch tâm một phần tư */
const SANG_PVE = 2;
const SANG_PVE_CORE = 1.25;
/* Phần lực của trận trút; còn lại là của món khổng lồ */
const SANG_POUR_SHARE = 0.45;
const SANG_POUR_S = 1.05;
const SANG_POUR_HITS = 6;
/* Đấu với người: vùng kết hẹp lại cho né được */
const SANG_DUEL_R = 0.75;
const SANG_RELIC_SHARE = 0.75;
const SANG_LEAD = 0.42;
const SANG_GAP = 0.3;
const SANG_HIT = 0.2;
/* Máy bên kia thấy vùng đánh lâu hơn để còn né */
const SANG_HIT_FOE = 0.38;
const SANG_FALL = 0.34;
const SANG_RANGE = 460;
/* Mỗi nhịp bám theo mục tiêu tối đa chừng này, chạy hẳn ra ngoài thì thoát */
const SANG_STEP = 80;
const SANG_LOCK = 240;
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
    mua: { short: 'Trút mưa', name: 'Vạn Quang Trụy Thiên', desc: 'cả trận bay vút lên rồi trút xuống như mưa' },
    xoay: { short: 'Cuộn xoáy', name: 'Thôn Thiên Hải', desc: 'cả trận cuộn thành vòng xoáy khổng lồ, ép dần vào giữa' },
    giang: { short: 'Giáng trấn', name: 'Trấn Thế Ấn', desc: 'từng món khổng lồ của mỗi chiêu lần lượt giáng xuống vây quanh' },
    tram: { short: 'Chém xuyên', name: 'Tuyệt Ảnh Trảm', desc: 'mỗi chiêu một nhát chém khổng lồ xẻ ngang qua giữa' },
    tuong: { short: 'Pháp tướng', name: 'Pháp Tướng Thiên Địa', desc: 'pháp tướng khổng lồ hiện sau lưng, ném cả trận vào địch' }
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
/* Mỗi loại chiêu ngả về một lối đánh, nghiêng nhẹ sang lối thứ hai; tâm pháp cũng góp phiếu */
const SANG_LEAN = {
    bolt: ['mua', 'tram'], fan: ['mua', 'xoay'], rain: ['mua', 'giang'], swarm: ['mua', 'xoay'], beam: ['tram', 'giang'], dash: ['tram', 'xoay'], wave: ['xoay', 'tram'], chain: ['xoay', 'mua'],
    vortex: ['xoay', 'giang'], orbit: ['xoay', 'tuong'], blast: ['giang', 'mua'], nova: ['giang', 'xoay'], trap: ['giang', 'tuong'], summon: ['tuong', 'mua'], shield: ['tuong', 'giang'], heal: ['tuong', 'xoay'], buff: ['tuong', 'tram'],
    swordRain: ['mua'], smite: ['giang'], talisman: ['mua'], starfall: ['mua'], daoMark: ['giang'], dragonSpirit: ['tram'], drain: ['xoay'], frostRing: ['xoay'], thornAura: ['giang'], orbitFire: ['xoay'], demonDomain: ['giang'],
    pulseHeal: ['tuong'], holyPulse: ['tuong'], rebirth: ['tuong'], shieldRegen: ['tuong'], mirror: ['tuong'], frenzy: ['tram'], haste: ['tram']
};
function sangFormOf(type) { return (SANG_LEAN[type] || ['giang'])[0]; }
/* Tâm pháp góp gì vào đòn kết */
const SANG_GEM = {
    swordRain: { knock: 20 }, smite: { stun: 0.3, stunChance: 0.4 }, talisman: { knock: 20 }, starfall: { knock: 30 }, dragonSpirit: { knock: 30 }, daoMark: { stun: 0.3, stunChance: 0.5 },
    pulseHeal: { heal: 0.03 }, holyPulse: { heal: 0.03 }, rebirth: { heal: 0.04 }, shieldRegen: { shield: 0.05 }, mirror: { shield: 0.05 },
    frenzy: { atkUp: 0.06 }, haste: { haste: 0.1 }, orbitFire: { burn: 0.08, burnDur: 3 }, thornAura: { lifesteal: 0.04 }, demonDomain: { burn: 0.08, burnDur: 3 },
    frostRing: { slow: [0.3, 1.5] }, drain: { lifesteal: 0.06 }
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
    /* Bộ thiên hộ thể, cường hóa thì ngả về pháp tướng */
    const forms = poll([...all, ...soft], d => SANG_LEAN[d.type || d.kind] || ['giang'], true), god = forms.find(v => v.key === 'tuong');
    if (god) god.sum += traits.filter(v => v.key === 'ho' || v.key === 'cuong').reduce((a, v) => a + v.sum * SANG_VOTE.lean, 0);
    const form = forms.sort((a, b) => b.sum - a.sum)[0], arms = poll([...all, ...soft], d => SANG_SET_WORD[d.set] ? d.set : null), el = poll([...all, ...soft], d => d.element)[0];
    const trait = traits[0] && traits[0].sum >= SANG_VOTE.trait ? traits[0] : { key: 'bao', sum: 0, by: [] };
    const armKey = (arms[0] || { key: 'kiem' }).key, lead = all.filter(q => q.d.set === armKey).sort((a, b) => b.w - a.w)[0] || all.slice().sort((a, b) => b.w - a.w)[0];
    return { form, arm: arms[0] || { key: 'kiem', by: [] }, el, trait, lead, total: all.length + soft.length, moves: all.length };
}

/* Tên: hệ chủ, binh khí, lối đánh */
function sangName(an) { return `${[...new Set([SANG_EL_WORD[an.el.key], SANG_SET_WORD[an.arm.key]])].filter(Boolean).join(' ')} ${SANG_FORMS[an.form.key].name}`; }

function sangCleanName(text) { return String(text || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, SANG_NAME_MAX); }

/* ---------- nối chiêu: hai chiêu khác nhau phát liền tay thì R trong vài giây sau đổi sang lối đánh của chiêu cuối ---------- */
const SANG_NOI_S = 4;
const SANG_BIEN_S = 6;
const SANG_BIEN_POWER = 1.1;
const SANG_NOI = { last: null, bien: null };

function sangNoi(def) {
    const now = performance.now(), prev = SANG_NOI.last;
    SANG_NOI.last = { id: def.id, at: now };
    if (prev && prev.id !== def.id && now - prev.at < SANG_NOI_S * 1000) {
        SANG_NOI.bien = { form: sangFormOf(def.type), until: now + SANG_BIEN_S * 1000 };
        /* Vài lần đầu thì nói cho biết, sau đó ô R sáng là đủ */
        if ((state.sangNoiThay || 0) < 4 && sangStat().ok) { state.sangNoiThay = (state.sangNoiThay || 0) + 1; showToast(`Nối chiêu! R đổi sang lối ${SANG_FORMS[SANG_NOI.bien.form].short.toLowerCase()}.`, 'good'); }
    }
}
function sangBien() { const b = SANG_NOI.bien; return b && performance.now() < b.until ? b.form : null; }
function sangHetBien() { SANG_NOI.last = SANG_NOI.bien = null; }

/* awake: Thánh bảo thức tỉnh trong lần phát này (đang đấu Boss, còn lượt) */
function sangDef(awake = false) {
    if (typeof state === 'undefined' || !state || !state.actionSkills) return null;
    const src = sangSources(), item = sangCoreItem();
    if (!item && src.length < SANG_NEED) return null;
    const relic = !!item && item.type === 'relic', gems = sangGems();
    const coreDef = !item ? null : relic ? actionRelicSkill(item) : actionLbSkill(item, 'ult');
    const own = state.actionSkills.sang || {}, bien = sangBien();
    const key = [src.map(q => `${q.d.id}~${q.d.power.toFixed(4)}~${q.d.scale.toFixed(4)}~${q.d.linkMul.toFixed(3)}~${q.d.elements.join('')}~${JSON.stringify(q.d.params)}`).join('|'),
        gems.map(g => `${g.id}${g.kind}${g.element}`).join('|'), coreDef ? `${coreDef.id}~${coreDef.power.toFixed(4)}~${coreDef.scale.toFixed(4)}~${coreDef.cooldown}` : '', awake ? 1 : 0, own.name || '', bien || ''].join('#');
    if (SANG_RT.key === key) return SANG_RT.def;
    const def = sangMake({ src, gems, coreDef, relic, awake, name: sangCleanName(own.name), force: bien ? { form: bien } : null });
    if (bien) { def.power *= SANG_BIEN_POWER; def.bien = bien; }
    Object.assign(SANG_RT, { key, def });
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
    const auto = sangName(an), top = Math.max(...parts.map(q => q.rarity), core ? core.rarity : 0);
    const power = fin + beats;
    const def = {
        id: SANG_ID, created: true, name: name || auto, autoName: auto, icon: '✦', type: core ? core.type : 'blast', template: core ? core.template : 'nhu_lai_chuong', templateName: 'Tự sáng',
        cat: 'U', slotKind: 'ult', element: lead.element, elements, tier: Math.max(0, ...parts.map(q => q.tier), core ? core.tier : 0), rarity: top, rarityName: ACTION_RARITY[top].name, color: ACTION_RARITY[top].color,
        set: lead.set, pose: 'sky_point', path: null, tags: lead.tags, fx: core ? core.fx : lead.fx, params, qi: 0, hold: null, dmgType: lead.dmgType, scale, falloff: 1, linkMul: 1, level: 1, grade: lead.grade || 0,
        power, power0: power, fin, pve: Math.max(SANG_PVE * base, SANG_PVE_CORE * old) / power, form: an.form.key, trait: an.trait.key, an, lead, parts, core,
        gems: gems.map(g => ({ name: g.name, element: g.element, kind: g.kind, add: SANG_GEM[g.kind] || null })),
        cooldown: core ? core.cooldown : ACTION_ULT_CD, relic: false, saint: core ? core.saint || null : null,
        desc: `${SANG_FORMS[an.form.key].short}, ${SANG_ARM[an.arm.key]}, hệ ${an.el.key}, sở trường ${trait.name.toLowerCase()}. Tự sáng từ ${[...parts.map(q => q.name), ...(core ? [core.name] : [])].join(', ')}.`
    };
    def.sig = [parts.map(q => `${q.src}${q.element}${q.fx}${q.set}`).join('+'), core ? core.id : '', def.form, def.trait, lead.set, lead.element, lead.name, gems.map(g => g.element).join('')].join('|');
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
        SangFx.seal(show, { x: at.x, y: at.y, r, form: def.form, wait: wait * 1000, pour: pour * 1000, ms: (pour + SANG_FALL) * 1000 });
        const ar = asArea(ctx, c, def, at.x, at.y, r, pour + SANG_FALL, 0.45);
        const small = Object.assign({}, p, { stun: 0, stunChance: 0, root: 0, burn: 0, knock: 0, slow: null }), gone = () => !asAlive(c) || (ar && ar.dispelled);
        for (let i = 0; i < SANG_POUR_HITS; i++) asAfter(wait + (pour - wait) * (i + 1) / SANG_POUR_HITS, () => {
            if (gone()) return;
            const q = def.parts[i % Math.max(1, def.parts.length)] || def;
            asCircle(c, at.x, at.y, r, def.fin * SANG_POUR_SHARE / SANG_POUR_HITS * k * asAreaMul(ar), Object.assign({}, def, { element: q.element }), small, ctx);
            asShake(ctx, 3);
        });
        asAfter(pour + SANG_FALL, () => {
            if (gone()) return;
            SangFx.land(show, -1);
            asShake(ctx, 14);
            sangHelp(c, { params: { shield: p.shield, heal: p.heal, atkUp: p.atkUp, haste: p.haste } }, ctx);
            asCircle(c, at.x, at.y, r, def.fin * (1 - SANG_POUR_SHARE) * k * asAreaMul(ar), Object.assign({}, def, { crit: !!def.crit || (!duel && def.trait === 'bao') }), p, ctx);
            if (relic) ACTION_RELIC_HANDLERS[core.relicFx](c, Object.assign({}, core, { id: SANG_ID, power: core.power * (duel ? 1 : SANG_PVE_CORE) * (def.power / def.power0), crit: !!def.crit }), Object.assign({ rng: p.rng }, core.params), at, ctx);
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
        params: slim(def.params), rarity: def.rarity, cooldown: def.cooldown, cat: 'U', pose: def.pose, dmgType: def.dmgType, crit: !!def.crit, form: def.form, trait: def.trait, lead: { name: def.lead.name, type: def.lead.type, template: def.lead.template, fx: def.lead.fx, set: def.lead.set, element: def.lead.element },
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
        form: SANG_FORMS[raw.form] ? raw.form : sangFormOf(lead.type), trait: SANG_TRAITS[raw.trait] ? raw.trait : 'bao', lead, parts, core, fin: asSafeNum(raw.fin, 0, SANG_CAP.finale, 0), cooldown: asSafeNum(raw.cooldown, ACTION_ULT_CD_RANGE[0], ACTION_ULT_CD_RANGE[1], ACTION_ULT_CD),
        gems: (Array.isArray(raw.gems) ? raw.gems : []).slice(0, ACTION_PASSIVE_SLOTS).map(g => ({ element: el(g && g.element, 'Kim') })),
        params: Object.assign(status(raw.params), { range: SANG_RANGE, radius: asSafeNum(raw.params?.radius, SANG_FINALE_R[0], SANG_FINALE_R[1] * 1.2, SANG_FINALE_R[0]), delay: SANG_FALL })
    });
    def.power0 = asSafeNum(raw.power0, 0, SANG_CAP.finale * 2, 1) || 1;
    def.power = Math.min(def.power0 * SANG_CAP.k, asSafeNum(raw.power, 0, SANG_CAP.finale * 4, def.power0));
    return def;
}

/* ===========================================================
   HÌNH — khối đặc viền mực dày, không nét mảnh, không dải bay. Mỗi loại chiêu một dáng, mỗi hệ một màu.
   ground: vẽ dưới chân nhân vật · over: vẽ trên cùng.
=========================================================== */
const SangFx = (() => {
    const TAU = Math.PI * 2, INK = '#0b0810', SQ = 0.58, HOLD = 460;
    const TEXT = { 'Kim': '#ffffff', 'Mộc': '#86f5a2', 'Thủy': '#8accff', 'Hỏa': '#ff9674', 'Thổ': '#ffd667' };
    const PAL = {
        'Kim': { body: '#f3f1e8', hot: '#ffffff', deep: '#5d6c92' }, 'Mộc': { body: '#33cf63', hot: '#e2ffc0', deep: '#0e5a30' }, 'Thủy': { body: '#2a97ff', hot: '#d8f4ff', deep: '#0c3480' },
        'Hỏa': { body: '#ff4420', hot: '#ffe28c', deep: '#7a1408' }, 'Thổ': { body: '#e3a31c', hot: '#fff0b4', deep: '#5e340c' }
    };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
    const out = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3), back = k => { k = clamp(k, 0, 1) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
    let plays = [], clock = 0, grounded = -1, boost = 1;
    const GOLD = ['#fff3c4', '#e2a93a', '#7d4b12'];
    const icons = new WeakMap();

    /* tone 1: đảo sáng tối khi trùng hệ với nhịp liền trước */
    function look(q, tone) { const c = PAL[q.element] || PAL.Kim; return tone ? { body: c.deep, edge: c.hot, hot: c.body, deep: INK } : { body: c.body, edge: c.body, hot: c.hot, deep: c.deep }; }
    function tones(parts) { let t = 0; return parts.map((q, i) => (t = i && parts[i - 1].element === q.element ? 1 - t : 0)); }
    const lift = e => (typeof ActionFx !== 'undefined' && ActionFx.liftOf && e ? ActionFx.liftOf(e) || 0 : 0);

    function fill(g, trace, color, w = 7) {
        g.beginPath(); trace(g); g.closePath();
        if (w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
        g.fillStyle = color; g.fill();
    }
    /* Chuyển sắc trong khối: gốc sẫm, ngọn sáng */
    const rad = (g, r, a, b, c = b, r0 = 0) => { const q = g.createRadialGradient(0, 0, r0, 0, 0, r); q.addColorStop(0, a); q.addColorStop(0.55, b); q.addColorStop(1, c); return q; };
    const lin = (g, x0, y0, x1, y1, a, b, c = b) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(0.5, b); q.addColorStop(1, c); return q; };
    const poly = pts => g => pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
    const disc = (x, y, r) => g => g.arc(x, y, r, 0, TAU);
    /* Tinh mang: bốn cánh dài xen bốn cánh ngắn */
    const spark = (a, b, c) => poly(Array.from({ length: 16 }, (_, i) => { const q = i * TAU / 16, r = i % 2 ? c : i % 4 ? b : a; return [Math.cos(q) * r, Math.sin(q) * r]; }));
    const leaf = (len, w) => g => { g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -w, len, 0); g.quadraticCurveTo(len * 0.45, w, 0, 0); };
    /* Lưỡi trăng: dày ở giữa, nhọn hai đầu */
    const moon = (R, thick, span = 1.15) => g => {
        const n = 16;
        for (let i = 0; i <= n; i++) { const a = lerp(-span, span, i / n); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); }
        for (let i = n; i >= 0; i--) { const a = lerp(-span, span, i / n), r = R - thick * Math.cos(a / span * Math.PI / 2); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    };
    const wedge = (r, a0, a1, r0 = 0) => g => { g.arc(0, 0, r, a0, a1); if (r0) g.arc(0, 0, r0, a1, a0, true); else g.lineTo(0, 0); };
    const at = (g, x, y, run, sy = 1, turn = 0, k = 1) => { g.save(); g.translate(x, y); g.scale(k, sy * k); if (turn) g.rotate(turn); run(); g.restore(); };

    /* Huy hiệu pháp bảo: viền mực, vành màu hệ, trong là tranh chiêu */
    function badge(q, tone) {
        const key = q._skin || q, memo = icons.get(key);
        if (memo && memo.tone === tone && performance.now() - memo.at < 4000) return memo.c;
        const c = document.createElement('canvas'), g = c.getContext('2d'), L = look(q, tone);
        c.width = c.height = 112;
        g.translate(56, 56);
        fill(g, disc(0, 0, 52), L.edge, 7);
        fill(g, disc(0, 0, 40), L.deep, 5);
        g.save(); g.beginPath(); g.arc(0, 0, 39, 0, TAU); g.clip();
        try { g.drawImage(ActionIcons.forSkill(q, 64), -50, -50, 100, 100); } catch (err) { }
        g.restore();
        icons.set(key, { c, tone, at: performance.now() });
        return c;
    }
    const stamp = (g, q, tone, x, y, d) => { const c = badge(q, tone); g.drawImage(c, x - d / 2, y - d / 2, d, d); };

    /* ---------- ghi nhịp ---------- */
    function begin(c, def, sec) {
        const live = typeof ThienQuang !== 'undefined' && ThienQuang.active;
        if (live && c.side !== 'foe') ThienQuang.hush(0.7, sec * 1000 + 300);
        const all = def.core ? [...def.parts, def.core] : def.parts;
        const play = { c, def, all, tones: tones(all), at: clock, beats: [], seal: null, sec };
        plays.push(play);
        if (plays.length > 4) plays.shift();
        return play;
    }
    function beat(play, i, b) { play.beats[i] = Object.assign({ i, at: clock, hitAt: 0 }, b); }
    function seal(play, b) { play.seal = Object.assign({ at: clock, hitAt: 0 }, b); }
    function land(play, i) {
        const b = i < 0 ? play.seal : play.beats[i], q = i < 0 ? play.def.core || play.def.parts[0] : play.def.parts[i];
        if (!b) return;
        b.hitAt = clock;
        if (typeof ThienQuang !== 'undefined' && ThienQuang.active) {
            ThienQuang.spark(b.x, b.y - 20, (PAL[q.element] || PAL.Kim).body, i < 0 ? 620 : 240, i < 0 ? 1.4 : 0.75, i < 0 ? 700 : 320);
            if (i < 0) ThienQuang.shock(b.x, b.y - 10, 0.6, 1.1, 800);
        }
    }

    /* ---------- từng dáng ---------- */
    const DRAW = {
        /* Sen nở quanh mình: tám cánh đặc, xen hai sắc */
        thong: {
            ground(g, b, L, u, t) {
                const k = t < 0 ? 0.35 * out(u) : t < 0.34 ? 0.35 + 0.65 * back(t / 0.16) : 1 - out((t - 0.34) / 0.14), x = b.follow ? b.follow.x : b.x, y = (b.follow ? b.follow.y : b.y) - lift(b.follow);
                if (k <= 0.02) return;
                at(g, x, y, () => {
                    fill(g, disc(0, 0, b.r * 0.52), INK, 0);
                    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8 + 0.2); g.translate(b.r * 0.26, 0); fill(g, leaf(b.r * 0.74, b.r * 0.4), i % 2 ? rad(g, b.r * 0.74, INK, L.deep, L.edge) : rad(g, b.r * 0.74, L.deep, L.body, L.hot), 8); if (!(i % 2)) { g.translate(b.r * 0.2, 0); fill(g, leaf(b.r * 0.42, b.r * 0.1), L.hot, 0); } g.restore(); }
                    fill(g, disc(0, 0, b.r * 0.27), rad(g, b.r * 0.27, L.hot, L.edge, L.deep), 8);
                }, SQ, 0, k);
            },
            over(g, b, L, u, t, q) {
                if (t < 0 || t > 0.4) return;
                const p = q.params, x = b.follow ? b.follow.x : b.x, y = (b.follow ? b.follow.y - (b.follow.r || 18) * 3.4 : b.y - 60) - lift(b.follow) - 14 * out(t / 0.3), k = back(t / 0.14) * (1 - out((t - 0.3) / 0.1)) * boost;
                const sign = p.heal ? [[-7, -20], [7, -20], [7, -7], [20, -7], [20, 7], [7, 7], [7, 20], [-7, 20], [-7, 7], [-20, 7], [-20, -7], [-7, -7]]
                    : p.shield ? [[-19, -20], [19, -20], [19, 3], [0, 24], [-19, 3]] : p.atkUp || p.haste ? [[0, -24], [22, 0], [10, 0], [10, 20], [-10, 20], [-10, 0], [-22, 0]] : null;
                if (sign && k > 0) at(g, x, y, () => { fill(g, poly(sign), L.edge, 9); at(g, 0, 0, () => fill(g, poly(sign), L.hot, 0), 1, 0, 0.5); }, 1, 0, k);
            }
        },
        /* Ba phân ảnh đặc màu lao qua, mũi tên khối lát trên đất */
        than: {
            ground(g, b, L, u, t) {
                const a = Math.atan2(b.y - b.sy, b.x - b.sx), len = Math.hypot(b.x - b.sx, b.y - b.sy), n = Math.max(2, Math.round(len / 95)), k = 1 - out((t - 0.16) / 0.2);
                if (k <= 0.02) return;
                for (let i = 0; i < n; i++) {
                    const s = back((u * 1.5 - i / n) * 2.2) * k, d = (i + 0.6) / n * len;
                    if (s > 0.03) at(g, b.sx + Math.cos(a) * d, b.sy + Math.sin(a) * d, () => {
                        const puff = [[-24, 0, 13], [0, -5, 19], [24, 0, 14], [2, 6, 17]];
                        puff.forEach(([x, y, r]) => fill(g, disc(x, y, r), INK, 9));
                        puff.forEach(([x, y, r]) => { g.save(); g.translate(x, y); fill(g, disc(0, 0, r), rad(g, r, i % 2 ? L.hot : L.body, i % 2 ? L.body : L.deep, L.deep), 0); g.restore(); });
                    }, 0.72, 0, s);
                }
            },
            over(g, b, L, u, t, q, play) {
                if (typeof ActionSprites === 'undefined' || t > 0.32) return;
                const a = Math.atan2(b.y - b.sy, b.x - b.sx), fig = ActionSprites.figureOf(play.c, clock);
                const rec = fig && (ActionSprites.frameFor(fig, { state: 'dodge', t: 0.1, facing: a }) || ActionSprites.frameFor(fig, { state: 'walk', t: 0.1, facing: a }));
                if (!rec?.canvas || rec.blank) return;
                [L.deep, L.hot, L.body].forEach((color, j) => {
                    const goal = (j + 1) / 3, k = t >= 0 ? goal : Math.min(goal, u * 1.25 - (2 - j) * 0.12), al = clamp((0.32 - Math.max(0, t)) / 0.12, 0, 1);
                    if (k <= 0 || al <= 0) return;
                    const x = lerp(b.sx, b.x, k), y = lerp(b.sy, b.y, k) - lift(play.c), art = ActionSprites.tinted(rec.canvas, color, rec.key), ink = ActionSprites.tinted(rec.canvas, INK, rec.key), s = 1.12;
                    g.globalAlpha = al;
                    for (const [ox, oy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) ActionSprites.drawFrame(g, { ...rec, pixel: 0 }, x + ox, y + oy, { scale: s, canvas: ink });
                    ActionSprites.drawFrame(g, { ...rec, pixel: 0 }, x, y, { scale: s, canvas: art });
                    ActionSprites.drawFrame(g, { ...rec, pixel: 0 }, x, y, { scale: s, alpha: 0.38 * al });
                    g.globalAlpha = 1;
                });
            }
        },
        /* Trận bát giác, trụ nhọn hai mặt trồi lên */
        phap: {
            ground(g, b, L, u, t) {
                const k = t < 0 ? out(u * 1.6) : 1 - out((t - 0.36) / 0.14);
                if (k <= 0.02) return;
                const oct = r => poly(Array.from({ length: 8 }, (_, i) => [Math.cos((i + 0.5) * TAU / 8) * r, Math.sin((i + 0.5) * TAU / 8) * r]));
                at(g, b.x, b.y, () => {
                    fill(g, oct(b.r), rad(g, b.r, L.deep, L.edge, L.hot, b.r * 0.6), 9); fill(g, oct(b.r * 0.86), INK, 0);
                    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + 0.4); fill(g, poly([[b.r * 0.76, 0], [b.r * 0.2, -b.r * 0.2], [b.r * 0.2, b.r * 0.2]]), rad(g, b.r * 0.76, L.deep, L.deep, L.body), 0); g.restore(); }
                }, SQ, 0, k);
            },
            over(g, b, L, u, t) {
                if (t < 0) return;
                const list = Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6 + 0.3; return [Math.cos(a) * b.r * 0.62, Math.sin(a) * b.r * 0.62 * SQ, 0.62, i * 0.012]; });
                list.push([0, 4, 1, 0.05]);
                list.sort((p, q) => p[1] - q[1]).forEach(([x, y, s, wait]) => {
                    const h = b.r * 1.02 * s * back((t - wait) / 0.13) * (1 - out((t - 0.32) / 0.13)), w = b.r * 0.2 * (0.6 + s * 0.4);
                    if (h < 4) return;
                    at(g, b.x + x, b.y + y, () => { fill(g, poly([[-w, 0], [0, -h], [w, 0], [0, w * 0.55]]), lin(g, 0, -h, 0, 0, L.hot, L.body, L.body), 8); fill(g, poly([[-w, 0], [0, -h], [0, w * 0.55]]), lin(g, 0, -h, 0, 0, L.body, L.deep, INK), 0); fill(g, poly([[0, -h], [w * 0.36, -h * 0.64], [0, -h * 0.5], [-w * 0.36, -h * 0.64]]), L.hot, 0); });
                });
            }
        },
        /* Mũi linh quang to bay tới, nổ thành sao đặc */
        linh: {
            ground(g, b, L, u, t) {
                const k = t < 0 ? 1.15 - 0.3 * u : 1 - out((t - 0.2) / 0.16);
                if (k <= 0.02) return;
                at(g, b.x, b.y, () => { fill(g, disc(0, 0, b.r * 0.8), INK, 0); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + TAU / 8); fill(g, poly([[b.r * 0.34, 0], [b.r, -b.r * 0.26], [b.r, b.r * 0.26]]), L.edge, 7); g.restore(); } }, SQ, 0, k);
            },
            over(g, b, L, u, t, q, play) {
                if (t < 0) {
                    const x = lerp(b.sx, b.x, u * u), y = lerp(b.sy - 34 - lift(play.c), b.y - 26, u * u), a = Math.atan2(b.y - b.sy, b.x - b.sx);
                    at(g, x, y, () => { fill(g, poly([[62, 0], [2, -26], [-34, -13], [-20, 0], [-34, 13], [2, 26]]), lin(g, -34, 0, 62, 0, L.deep, L.body, L.hot), 9); fill(g, poly([[46, 0], [4, -12], [-8, 0], [4, 12]]), L.hot, 0); }, 1, a, boost);
                    return;
                }
                const k = back(t / 0.13) * (1 - out((t - 0.2) / 0.16));
                if (k > 0.02) at(g, b.x, b.y - 26, () => { fill(g, spark(b.r * 1.4, b.r * 0.82, b.r * 0.36), rad(g, b.r * 1.15, L.hot, L.body, L.deep), 9); fill(g, spark(b.r * 0.92, b.r * 0.5, b.r * 0.22), L.hot, 0); }, 0.9, t * 0.8, k);
            }
        },
        /* Lưỡi trăng khuyết dày quét ngang */
        vo: {
            ground(g, b, L, u, t) {
                const k = t < 0 ? out(u * 1.5) : 1 - out((t - 0.22) / 0.16);
                if (k > 0.02) at(g, b.x, b.y, () => { fill(g, disc(0, 0, b.r * 0.92), INK, 0); fill(g, wedge(b.r * 0.92, -0.5, Math.PI + 0.5, b.r * 0.66), L.deep, 0); }, SQ, 0, k);
            },
            over(g, b, L, u, t) {
                if (t < -0.06) return;
                const base = Math.atan2(b.y - b.sy, b.x - b.sx), side = Math.cos(base) < 0 ? -1 : 1, q = out((t + 0.06) / 0.2), thick = 1 - out((t - 0.2) / 0.16);
                if (thick <= 0.03) return;
                [[0.55, 0, 0.8], [0, 1, 1]].forEach(([lag, main, s], j) => at(g, b.x - Math.cos(base) * b.r * 0.35, b.y - 24, () => {
                    fill(g, moon(b.r * 1.25 * s, b.r * 0.62 * thick), main ? rad(g, b.r * 1.25, L.deep, L.body, L.hot, b.r * 0.6) : L.deep, 9);
                    if (j) fill(g, moon(b.r * 1.2, b.r * 0.24 * thick, 0.95), L.hot, 0);
                }, 0.82, base + side * (lerp(-1.5, 0.35, q) - lag)));
            }
        }
    };

    /* ---------- binh khí: mỗi bộ chiêu một dáng, dài 100, mũi về phải ---------- */
    const ARM = {
        kiem(g, L) {
            fill(g, poly([[50, 0], [36, -8], [-18, -7], [-18, 7], [36, 8]]), lin(g, 0, -8, 0, 8, L.hot, L.body, L.deep), 6);
            fill(g, poly([[44, 0], [-16, -1.6], [-16, 1.6]]), L.deep, 0);
            fill(g, poly([[-15, -17], [-22, -17], [-26, 0], [-22, 17], [-15, 17], [-19, 0]]), GOLD[1], 5);
            fill(g, poly([[-24, -3.6], [-43, -3.6], [-43, 3.6], [-24, 3.6]]), L.deep, 5); fill(g, disc(-45, 0, 5.4), GOLD[0], 4);
        },
        hoa(g, L) {
            const f = (a, b) => q => { q.moveTo(50 * a, 0); q.bezierCurveTo(26 * a, -10 * b, 14 * a, -30 * b, -16 * a, -22 * b); q.bezierCurveTo(-26 * a, -19 * b, -36 * a, -26 * b, -50 * a, -18 * b); q.bezierCurveTo(-36 * a, -9 * b, -48 * a, -2 * b, -40 * a, 3 * b); q.bezierCurveTo(-52 * a, 8 * b, -44 * a, 18 * b, -46 * a, 22 * b); q.bezierCurveTo(-20 * a, 28 * b, 10 * a, 28 * b, 50 * a, 0); };
            fill(g, f(1, 1), lin(g, -50, 0, 50, 0, L.deep, L.body, L.body), 6); g.translate(8, 0); fill(g, f(0.62, 0.6), L.hot, 0); fill(g, f(0.3, 0.3), '#ffffff', 0);
        },
        loi(g, L) {
            const z = [[50, 2], [14, -14], [18, -4], [-12, -20], [-7, -7], [-50, -16], [-16, 8], [-20, -2], [8, 16], [3, 4]];
            fill(g, poly(z), lin(g, -50, 0, 50, 0, L.deep, L.body, L.hot), 7); g.scale(0.62, 0.42); fill(g, poly(z), L.hot, 0);
        },
        bang(g, L) {
            fill(g, poly([[50, 0], [22, -13], [-34, -10], [-48, 0], [-34, 10], [22, 13]]), L.body, 6);
            fill(g, poly([[50, 0], [22, -13], [-34, -10], [-48, 0]]), L.hot, 0); fill(g, poly([[22, 13], [50, 0], [12, 2], [-34, 10]]), L.deep, 0);
            for (const [x, y, k] of [[-26, -8, 1], [-30, 9, -1]]) { g.save(); g.translate(x, y); g.rotate(-0.5 * k); fill(g, poly([[18, 0], [0, -6], [-14, 0], [0, 6]]), L.body, 4); g.restore(); }
        },
        moc(g, L) {
            g.translate(-46, 0); fill(g, leaf(96, 34), lin(g, 0, -17, 0, 17, L.hot, L.body, L.deep), 6); fill(g, poly([[2, -2.6], [84, 0], [2, 2.6]]), L.deep, 0);
            for (const x of [24, 44, 62]) for (const k of [-1, 1]) fill(g, poly([[x, 0], [x + 15, k * 9], [x + 6, 0]]), L.deep, 0);
        },
        tho(g, L) {
            fill(g, poly([[50, 2], [24, -18], [-8, -24], [-44, -20], [-50, 6], [-32, 22], [6, 22], [30, 14]]), L.body, 6);
            fill(g, poly([[50, 2], [24, -18], [-8, -24], [-44, -20], [-20, -8], [18, -6]]), L.hot, 0); fill(g, poly([[50, 2], [18, -6], [2, 8], [6, 22], [30, 14]]), L.deep, 0); fill(g, poly([[-20, -8], [2, 8], [6, 22], [-32, 22], [-50, 6]]), L.deep, 0); fill(g, poly([[-24, -2], [-6, 9], [-8, 17], [-28, 16], [-40, 6]]), L.body, 0);
        },
        ma(g, L) { g.translate(-24, 0); g.save(); g.translate(8, 0); fill(g, moon(62, 36, 1.05), rad(g, 62, L.deep, L.body, L.hot, 26), 6); fill(g, moon(60, 9, 0.85), L.hot, 0); g.restore(); fill(g, poly([[34, -5], [-28, -5], [-28, 5], [34, 5]]), L.deep, 5); fill(g, disc(32, 0, 8), GOLD[1], 4); },
        phat(g, L) {
            g.translate(-34, 0);
            for (const a of [0.52, -0.52]) { g.save(); g.rotate(a); fill(g, leaf(64, 30), rad(g, 64, L.deep, L.body, L.hot), 6); g.restore(); }
            fill(g, leaf(86, 36), rad(g, 86, L.deep, L.body, L.hot), 6); g.translate(16, 0); fill(g, leaf(50, 13), L.hot, 0); fill(g, disc(-16, 0, 11), GOLD[1], 5);
        },
        long(g, L) {
            for (const [y, r, k] of [[-13, -0.28, 0.82], [13, 0.28, 0.82], [0, 0, 1]]) { g.save(); g.translate(-42, y); g.rotate(r); g.scale(k, k); fill(g, q => { q.moveTo(0, -10); q.quadraticCurveTo(52, -20, 92, 6); q.quadraticCurveTo(46, 0, 0, 10); }, lin(g, 0, 0, 92, 0, L.deep, L.body, L.hot), 6); g.restore(); }
            fill(g, disc(-42, 0, 16), rad(g, 16, L.body, L.deep), 5);
        }
    };
    /* Binh khí của các vai nhập vai (nhapvai.js) */
    Object.assign(ARM, {
        /* Gậy Như Ý: thân sắt đen, hai đầu bịt vàng */
        bong(g, L) {
            fill(g, poly([[34, -6], [-34, -6], [-34, 6], [34, 6]]), lin(g, 0, -6, 0, 6, '#6a3030', '#3c1418', '#1c070a'), 6);
            fill(g, poly([[32, -4], [-32, -4], [-32, -1.6], [32, -1.6]]), '#b8605a', 0);
            for (const k of [-1, 1]) { fill(g, poly([[50 * k, -8], [30 * k, -8], [30 * k, 8], [50 * k, 8]]), lin(g, 0, -8, 0, 8, GOLD[0], GOLD[1], GOLD[2]), 5); for (const x of [35, 43]) fill(g, poly([[x * k, -8], [(x + 2.4) * k, -8], [(x + 2.4) * k, 8], [x * k, 8]]), GOLD[2], 0); }
        },
        /* Rìu khai thiên: lưỡi bản rộng, cán thô như rễ cây */
        riu(g, L) {
            fill(g, poly([[34, -4], [-50, -5], [-50, 5], [34, 4]]), lin(g, 0, -5, 0, 5, '#a8794a', '#6b4526', '#33200f'), 5);
            fill(g, q => { q.moveTo(8, -5); q.quadraticCurveTo(12, -22, 26, -34); q.quadraticCurveTo(56, -16, 50, 0); q.quadraticCurveTo(56, 16, 26, 34); q.quadraticCurveTo(12, 22, 8, 5); }, lin(g, 6, 0, 52, 0, L.deep, L.body, L.hot), 6);
            fill(g, q => { q.moveTo(26, -34); q.quadraticCurveTo(56, -16, 50, 0); q.quadraticCurveTo(56, 16, 26, 34); q.quadraticCurveTo(46, 14, 43, 0); q.quadraticCurveTo(46, -14, 26, -34); }, '#ffffff', 0);
            fill(g, disc(16, 0, 6), GOLD[1], 4);
        },
        /* Hồ lô: miệng hướng tới trước, thắt eo */
        ho_lo(g, L) {
            fill(g, disc(-24, 0, 23), rad(g, 60, L.hot, L.body, L.deep), 6); fill(g, disc(12, 0, 15), rad(g, 44, L.hot, L.body, L.deep), 6);
            fill(g, poly([[2, -9], [-6, -9], [-6, 9], [2, 9]]), GOLD[1], 5); fill(g, poly([[50, -7], [26, -5], [26, 5], [50, 7]]), lin(g, 0, -7, 0, 7, GOLD[0], GOLD[1], GOLD[2]), 5);
            fill(g, disc(-32, -9, 6), L.hot, 0); fill(g, disc(8, -6, 3.6), L.hot, 0);
        },
        /* Phất trần: chùm sợi dày xòe ra trước */
        phat_tran(g, L) {
            for (const [a, w, c] of [[0.34, 15, L.body], [-0.34, 15, L.body], [0.16, 17, L.hot], [-0.16, 17, L.hot], [0, 18, '#ffffff']]) { g.save(); g.translate(-8, 0); g.rotate(a); fill(g, leaf(58, w), c, 5); g.restore(); }
            fill(g, poly([[-6, -4], [-50, -3.4], [-50, 3.4], [-6, 4]]), lin(g, 0, -4, 0, 4, '#c08a50', '#7a4a24', '#3a200e'), 5); fill(g, disc(-7, 0, 7), GOLD[1], 4);
        },
        /* Đả Thần Tiên: roi gỗ hai mươi mốt đốt, bốn ấn phù */
        roi(g, L) {
            for (let i = 0; i < 7; i++) { const x = -36 + i * 12, h = 8.6 - i * 0.7; fill(g, poly([[x + 12, -h + 0.7], [x, -h], [x, h], [x + 12, h - 0.7]]), lin(g, 0, -h, 0, h, '#e8c98a', '#a8743a', '#5a3617'), 4); fill(g, poly([[x + 2, -h], [x, -h], [x, h], [x + 2, h]]), i % 2 ? L.body : GOLD[1], 0); }
            fill(g, poly([[-36, -5], [-50, -5], [-50, 5], [-36, 5]]), L.deep, 5);
        },
        /* Hỏa Tiêm Thương: mũi nhọn bọc lửa, tua đỏ */
        thuong(g, L) {
            fill(g, poly([[20, -3], [-50, -3], [-50, 3], [20, 3]]), lin(g, 0, -3, 0, 3, '#c9584a', '#8a241c', '#430d0a'), 5);
            fill(g, q => { q.moveTo(44, 0); q.quadraticCurveTo(24, -22, 4, -15); q.quadraticCurveTo(14, -8, -4, -5); q.lineTo(-4, 5); q.quadraticCurveTo(14, 8, 4, 15); q.quadraticCurveTo(24, 22, 44, 0); }, lin(g, 0, 0, 44, 0, '#c22a14', '#ff7a2a', '#ffd46a'), 5);
            fill(g, poly([[50, 0], [28, -7], [16, 0], [28, 7]]), '#ffffff', 4); fill(g, disc(12, 0, 5), GOLD[1], 4);
        },
        /* Tam Tiêm Lưỡng Nhận Đao: ba mũi, hai lưỡi */
        dao3(g, L) {
            fill(g, poly([[12, -3.4], [-50, -3.4], [-50, 3.4], [12, 3.4]]), lin(g, 0, -3, 0, 3, '#8a93a8', '#4a5266', '#1e2330'), 5);
            fill(g, poly([[50, 0], [36, -7], [40, -19], [22, -15], [8, -9], [8, 9], [22, 15], [40, 19], [36, 7]]), lin(g, 0, -18, 0, 18, L.hot, L.body, L.deep), 6);
            fill(g, poly([[46, 0], [14, -2.4], [14, 2.4]]), L.deep, 0); fill(g, poly([[10, -11], [3, -8], [3, 8], [10, 11]]), GOLD[1], 5);
        }
    });
    const arms = new Map();
    function arm(q, tone, big) {
        const key = `${q.set}|${q.element}|${tone}|${big ? 1 : 0}`;
        let c = arms.get(key);
        if (c) return c;
        const k = big ? 4.4 : 1.1;
        c = document.createElement('canvas'); c.width = 124 * k; c.height = 84 * k;
        const g = c.getContext('2d');
        g.scale(k, k); g.translate(62, 42); g.save(); (ARM[q.set] || ARM.kiem)(g, look(q, tone)); g.restore();
        if (arms.size > 60) arms.clear();
        arms.set(key, c);
        return c;
    }
    /* Vẽ một món dài `len`, mũi ở đúng (x, y) */
    function put(g, q, tone, x, y, ang, len, big, wide = 1) {
        const c = arm(q, tone, big), w = len * 1.24, h = len * 0.84 * wide;
        g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(c, -w * 0.903, -h / 2, w, h); g.restore();
    }
    const leadOf = play => play.def.lead;
    const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
    const troop = () => { const v = typeof GameQuality !== 'undefined' ? GameQuality.level() : 'cao'; return v === 'thap' ? 9 : v === 'vua' ? 15 : 22; };
    /* Chỗ đứng trong trận sau lưng: mỗi chiêu một vành, vành sau rộng hơn vành trước */
    function rank(play, i, j, n) {
        const c = play.c, a = lerp(-Math.PI + 0.12, -0.12, (j + (i % 2) * 0.5 + 0.25) / n), R = 96 + i * 30;
        return [c.x + Math.cos(a) * R * 1.12, c.y - lift(c) - 34 + Math.sin(a) * R * 0.86, a];
    }
    function troops(g, play) {
        const n = troop(), s = play.seal;
        for (let i = play.all.length - 1; i >= 0; i--) {
            const b = play.beats[i], q = play.all[i], from = b ? b.at + b.ms : i >= play.def.parts.length ? play.at + (0.42 + play.def.parts.length * 0.3 - 0.2) * 1000 : 1e18;
            if (clock < from || (s && clock - s.at > s.wait + 60)) continue;
            for (let j = 0; j < n; j++) {
                const k = back((clock - from) / 1000 / 0.2 - j * 0.03);
                if (k <= 0.03) continue;
                const [x, y, a] = rank(play, i, j, n);
                put(g, q, play.tones[i], x + Math.cos(a) * 24, y + Math.sin(a) * 24 + Math.sin(clock / 180 + j) * 2, a, 46 * k * boost);
            }
        }
    }

    /* Từng kiểu trút: trả vị trí mũi, góc, độ dài, độ hiện của món thứ j thuộc chiêu i ở giây s */
    const POUR = {
        mua(play, b, i, j, n, s, T) {
            const wait = (rnd(i, j) * 0.62 + i * 0.05) * T, u = (s - wait) / 0.24, a = rnd(j, i + 7) * TAU, d = Math.sqrt(rnd(i + 3, j + 1)), ex = b.x + Math.cos(a) * d * b.r * 0.96, ey = b.y + Math.sin(a) * d * b.r * 0.96 * SQ;
            if (u < 0) { const [x, y, ra] = rank(play, i, j, n), up = clamp(s / 0.16, 0, 1); return up >= 1 ? null : [x + Math.cos(ra) * 24, y - up * up * 520, lerp(ra, -Math.PI / 2, Math.min(1, up * 2)), 46]; }
            const v = clamp(u, 0, 1), dir = Math.sign(b.x - play.c.x) || 1, tilt = Math.PI / 2 - dir * 0.3;
            return [ex - Math.cos(tilt) * 560 * (1 - v), ey - Math.sin(tilt) * 560 * (1 - v), tilt + (v >= 1 ? (rnd(j, i) - 0.5) * 0.3 : 0), 62, v >= 1];
        },
        xoay(play, b, i, j, n, s, T) {
            const u = clamp(s / T, 0, 1), into = out(s / 0.22), a = (j + i / play.all.length) / n * TAU + s * (5.4 - i * 0.45) * (1 + u), R = b.r * lerp(1.1 - i * 0.14, 0.2, u * u * u), [x0, y0] = rank(play, i, j, n);
            const x = b.x + Math.cos(a) * R, y = b.y - 20 - i * 15 + Math.sin(a) * R * SQ;
            return [lerp(x0, x, into), lerp(y0, y, into), Math.atan2(Math.cos(a) * SQ, -Math.sin(a)) + 0.25, 58, false, Math.sin(a) < 0];
        },
        giang(play, b, i, j, n, s, T) {
            /* Món nhỏ bám theo món lớn của đội mình */
            const m = play.all.length, t0 = i / m * (T - 0.3), u = (s - t0 - rnd(i, j) * 0.12) / 0.24, a = i / m * TAU - Math.PI / 2, d = rnd(j, i) * TAU, q = b.r * 0.3 * Math.sqrt(rnd(i, j + 5));
            if (u < 0) { const [x, y, ra] = rank(play, i, j, n), up = clamp(s / 0.16, 0, 1); return up >= 1 ? null : [x, y - up * up * 520, lerp(ra, -Math.PI / 2, up), 46]; }
            const v = clamp(u, 0, 1);
            return [b.x + Math.cos(a) * b.r * 0.68 + Math.cos(d) * q, b.y + (Math.sin(a) * b.r * 0.68 + Math.sin(d) * q) * SQ - 520 * (1 - v), Math.PI / 2 + (rnd(i, j) - 0.5) * 0.5, 50, v >= 1];
        },
        tram(play, b, i, j, n, s, T) {
            const m = play.all.length, t0 = 0.1 + i / m * (T - 0.36), u = (s - t0) / 0.3, a = i / m * Math.PI + 0.3, w = (j / (n - 1) - 0.5) * 1.5, side = i % 2 ? -1 : 1, L = b.r * 1.5, k = clamp(u, 0, 1), d = side * lerp(-L, L, k) - side * Math.abs(w) * 90;
            if (u < 0) { const [x, y, ra] = rank(play, i, j, n); return [x + Math.cos(ra) * 24, y + Math.sin(ra) * 24, ra, 46]; }
            if (u >= 1) return null;
            return [b.x + Math.cos(a) * d - Math.sin(a) * w * 70, b.y - 26 + (Math.sin(a) * d + Math.cos(a) * w * 70) * 0.8, Math.atan2(Math.sin(a) * 0.8 * side, Math.cos(a) * side), 60];
        },
        tuong(play, b, i, j, n, s, T) {
            const [x0, y0, ra] = rank(play, i, j, n), wait = (j / n * 0.6 + i * 0.05) * T, u = (s - wait) / 0.22, hx = play.c.x + Math.cos(ra) * (150 + i * 34), hy = play.c.y - lift(play.c) - 170 + Math.sin(ra) * (130 + i * 26), k = out(s / 0.18);
            const a = rnd(j, i + 7) * TAU, d = Math.sqrt(rnd(i + 3, j + 1)), ex = b.x + Math.cos(a) * d * b.r * 0.9, ey = b.y + Math.sin(a) * d * b.r * 0.9 * SQ, to = Math.atan2(ey - hy, ex - hx), v = clamp(u, 0, 1);
            return u < 0 ? [lerp(x0, hx, k), lerp(y0, hy, k), lerp(ra, to > Math.PI / 2 && ra < 0 ? to - TAU : to, k * 0.9), 52] : [lerp(hx, ex, v * v), lerp(hy, ey, v * v), to, 60, v >= 1];
        }
    };
    const phases = (b, t) => ({ s: (clock - b.at - b.wait) / 1000, T: (b.pour - b.wait) / 1000, fall: clamp((clock - b.at - b.pour) / Math.max(1, b.ms - b.pour), 0, 1), hit: t >= 0 });

    /* Hố đất, linh thạch tâm pháp, mảnh khối văng ra theo màu từng chiêu */
    function sealGround(g, play, b, u, t) {
        if (b.form === 'tuong') giant(g, play, b, t);
        const R = b.r, n = play.all.length, open = out((clock - b.at) / 260), fade = t < 0 ? 1 : 1 - out((t - 0.5) / 0.25);
        if (fade <= 0.02) return;
        at(g, b.x, b.y, () => {
            fill(g, disc(0, 0, R * 1.02), rad(g, R * 1.02, '#2a2036', INK, INK), 0);
            /* Vành dày chia theo màu mỗi chiêu, quay chậm: đây cũng là ranh giới vùng đánh */
            g.rotate(clock / 900);
            for (let i = 0; i < n * 2; i++) { const a = i * TAU / n / 2, L = look(play.all[i % n], play.tones[i % n]); fill(g, wedge(R, a + 0.05, a + TAU / n / 2 - 0.05, R * 0.87), rad(g, R, L.deep, L.body, L.hot, R * 0.86), 6); }
            if (t >= 0) { const k = out(t / 0.32); for (let i = 0; i < 18; i++) { const L = look(play.all[i % n], play.tones[i % n]), s = i % 2 ? 1 : 0.7; g.save(); g.rotate((i + 0.5) * TAU / 18); g.translate(lerp(R * 0.3, R * (1.02 + 0.22 * s), k), 0); fill(g, poly([[R * 0.42 * s, 0], [0, -R * 0.11], [-R * 0.16, 0], [0, R * 0.11]]), lin(g, -R * 0.16, 0, R * 0.42 * s, 0, L.deep, L.body, L.hot), 8); g.restore(); } }
        }, SQ, 0, open * fade);
        const gems = play.def.gems || [], up = back((clock - b.at - 200) / 220) * fade;
        if (up > 0.03) gems.forEach((q, i) => { const a = (i + 0.5) / gems.length * TAU + 0.3, L = look(q, 0); at(g, b.x + Math.cos(a) * R * 0.94, b.y + Math.sin(a) * R * 0.94 * SQ, () => { fill(g, poly([[0, 8], [15, -14], [9, -50], [0, -66], [-9, -50], [-15, -14]]), lin(g, -15, 0, 15, 0, L.deep, L.body, L.hot), 8); fill(g, poly([[0, 2], [0, -60], [-7, -48], [-10, -14]]), L.hot, 0); }, 1, 0, up); });
    }
    /* Pháp tướng: chính nhân vật phóng to đứng sau lưng, chỉ có ở kiểu "tuong" */
    function giant(g, play, b, t) {
        if (typeof ActionSprites === 'undefined') return;
        const c = play.c, s = (clock - b.at) / 1000, al = clamp(s / 0.16, 0, 1) * (t < 0 ? 1 : 1 - out((t - 0.25) / 0.25)), fig = al > 0.02 && ActionSprites.figureOf(c, clock);
        const rec = fig && ActionSprites.frameFor(fig, { state: 'cast', castPose: 'sky_point', t: 0.2, facing: Math.atan2(b.y - c.y, b.x - c.x) });
        if (!rec?.canvas || rec.blank) return;
        const L = look(leadOf(play), 0), k = 4.6 * (0.8 + 0.2 * back(s / 0.25)), x = c.x, y = c.y - lift(c) + 26, base = { ...rec, pixel: 0 };
        g.globalAlpha = al;
        for (const [ox, oy] of [[-7, 0], [7, 0], [0, -7], [5, -5], [-5, -5]]) ActionSprites.drawFrame(g, base, x + ox, y + oy, { scale: k, canvas: ActionSprites.tinted(rec.canvas, L.body, rec.key) });
        ActionSprites.drawFrame(g, base, x, y, { scale: k });
        ActionSprites.drawFrame(g, base, x, y, { scale: k, alpha: 0.18, canvas: ActionSprites.tinted(rec.canvas, L.deep, rec.key) });
        g.globalAlpha = 1;
    }
    function sealOver(g, play, b, u, t) {
        const { s, T, fall, hit } = phases(b, t), n = troop(), all = play.all, m = all.length, form = POUR[b.form] ? b.form : 'giang', lead = leadOf(play), lt = 0;
        const blow = hit ? out(t / 0.24) : 0, stuck = [], air = [];
        /* Chém xuyên: nhát chém khối đặc hình lá liễu, mỗi chiêu một hướng */
        if (form === 'tram' && !hit) all.forEach((q, i) => {
            const t0 = 0.16 + i / m * (T - 0.36), k = (s - t0) / 0.4, L = look(q, play.tones[i]), a = i / m * Math.PI + 0.3;
            if (k <= 0 || k >= 1) return;
            const len = b.r * 1.45 * out(k * 3), w = 46 * (1 - out((k - 0.35) / 0.65));
            if (w > 2) at(g, b.x, b.y - 26, () => { const lens = (l, h) => poly([[-l, 0], [-l * 0.4, -h], [l * 0.4, -h], [l, 0], [l * 0.4, h], [-l * 0.4, h]]); fill(g, lens(len, w), lin(g, 0, -w, 0, w, L.body, L.hot, L.body), 9); fill(g, lens(len * 0.8, w * 0.34), '#ffffff', 0); }, 0.8, a);
        });
        if (s > -0.05 && blow < 0.97) for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
            const q = POUR[form](play, b, i, j, n, Math.max(0, s), T);
            if (q) (q[4] || q[5] ? stuck : air).push([q, i, j]);
        }
        stuck.sort((p, q) => p[0][1] - q[0][1]);
        const one = ([q, i, j]) => {
            const d = blow * (120 + rnd(i, j) * 160), a = Math.atan2((q[1] - b.y) / SQ, q[0] - b.x);
            /* Món đã cắm: ngập một phần mũi xuống đất */
            put(g, all[i], play.tones[i], q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * SQ - Math.sin(blow * Math.PI) * 60, q[2] + blow * 3 * (j % 2 ? 1 : -1), q[3] * boost * (1 - blow));
        };
        stuck.forEach(one);
        /* Giáng trấn: mỗi chiêu một món lớn đứng vây quanh */
        if (form === 'giang' && !blow) all.forEach((q, i) => {
            const v = (s - i / m * (T - 0.3)) / 0.22, a = i / m * TAU - Math.PI / 2;
            if (v > 0) put(g, q, play.tones[i], b.x + Math.cos(a) * b.r * 0.68, b.y + Math.sin(a) * b.r * 0.68 * SQ + 14 - 560 * (1 - Math.min(1, v * v)), Math.PI / 2, 190, true, 1.15);
        });
        air.forEach(one);
        /* Chùm sáng chạm đất nằm sau món khổng lồ */
        if (hit && t < 0.3) { const k = back(t / 0.1) * (1 - out((t - 0.1) / 0.2)), L = look(lead, 0); if (k > 0.03) at(g, b.x, b.y + 4, () => { fill(g, spark(b.r * 1.1, b.r * 0.66, b.r * 0.34), rad(g, b.r * 1.1, '#ffffff', L.hot, L.body), 10); }, 0.62, 0.2, k); }
        /* Món khổng lồ */
        const end = hit ? out((t - 0.42) / 0.26) : 0;
        if ((fall > 0 || hit) && end < 0.97) {
            const len = 400, sq = hit ? 1 - 0.1 * Math.sin(Math.min(1, t / 0.12) * Math.PI) : 1, wide = 1.3;
            if (form === 'xoay') { const k = hit ? 1 : 0.25 + 0.75 * fall * fall; put(g, lead, lt, b.x, b.y - len * 0.92 * k * sq * (1 - end), -Math.PI / 2, len * k * sq * (1 - end), true, wide); }
            else if (form === 'tram' && !hit) { const a = lerp(-2.5, Math.PI / 2, fall * fall); put(g, lead, lt, b.x + Math.cos(a) * len * 0.5 * (1 - fall), b.y + 20 - 200 * (1 - fall * fall), a, len, true, wide); }
            else put(g, lead, lt, b.x, b.y + 26 - (hit ? 0 : 760 * (1 - fall * fall)), Math.PI / 2, len * sq * (1 - end), true, wide);
        }
    }

    /* Huy hiệu chờ trên đầu, tới nhịp nào thì huy hiệu đó phóng vào chỗ đánh */
    function badges(g, play) {
        const n = play.all.length, c = play.c, age = (clock - play.at) / 1000, top = c.y - lift(c) - (c.r || 18) * 2.2, wide = 100 * boost;
        play.all.forEach((q, i) => {
            const b = play.beats[i], last = i >= play.def.parts.length, a = n === 1 ? -Math.PI / 2 : lerp(-2.7, -0.44, i / (n - 1)), hx = c.x + Math.cos(a) * wide, hy = top + Math.sin(a) * wide * 0.72, d = 46 * boost;
            if (last ? play.seal : b) {
                if (last) return;
                const u = clamp((clock - b.at) / b.ms, 0, 1), t = b.hitAt ? (clock - b.hitAt) / 1000 : -1, self = !!b.follow, sx = self ? 0 : b.x < c.x ? -1 : 1;
                /* Nhịp quanh mình: tên hiện trên cả vòng huy hiệu; nhịp đánh ra: tên nằm phía xa người ra chiêu */
                const tx = self ? c.x : b.x, ty = self ? top - wide * 0.72 - 62 * boost : b.y - 88 * boost - (i % 2) * 34 * boost;
                if (t > 0.42) return;
                const k = t < 0 ? lerp(1, 1.35, u) : 1.35 * (1 - out((t - 0.28) / 0.14));
                if (k <= 0.03) return;
                const x = lerp(hx, tx + sx * 30 * boost, u * u), y = lerp(hy, ty, u * u);
                stamp(g, q, play.tones[i], x, y, d * k);
                if (t >= 0 && t < 0.38) {
                    g.font = `700 ${Math.round(18 * boost)}px ${ACTION_TEXT_FONT}`; g.textAlign = !sx ? 'center' : sx > 0 ? 'left' : 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round';
                    const nx = x + sx * 38 * boost, ny = sx ? y : y - 42 * boost;
                    g.lineWidth = 6 * boost; g.strokeStyle = INK; g.strokeText(q.name, nx, ny); g.fillStyle = TEXT[q.element] || '#ffffff'; g.fillText(q.name, nx, ny);
                }
                return;
            }
            const k = back((age - i * 0.05) / 0.16);
            if (k > 0.03 && c.state !== 'dead') stamp(g, q, play.tones[i], hx, hy, d * k);
        });
    }

    const each = run => plays.forEach(play => {
        play.beats.forEach(b => { if (b) run(play, b, play.def.parts[b.i]); });
        if (play.seal) run(play, play.seal, null);
    });
    const phase = b => ({ u: clamp((clock - b.at) / b.ms, 0, 1), t: b.hitAt ? (clock - b.hitAt) / 1000 : (clock - b.at - b.ms) / 1000 - 1e-3 });
    /* Chưa chạm đất thì t âm; vùng bị giải trừ thì không có hitAt, tự tắt */
    function alive(b, ph) { return b.hitAt ? ph.t < 0.8 : clock - b.at < b.ms + HOLD / 4; }
    function draw(g, layer) {
        each((play, b, q) => {
            const ph = phase(b);
            if (!alive(b, ph)) return;
            const t = b.hitAt ? ph.t : Math.min(-1e-3, ph.t);
            if (!q) return (layer === 'ground' ? sealGround : sealOver)(g, play, b, ph.u, t);
            DRAW[q.cat][layer](g, b, look(q, play.tones[b.i]), ph.u, t, q, play);
        });
    }
    function ground(g, now) {
        clock = now; grounded = now;
        plays = plays.filter(q => clock >= q.at && clock - q.at < (q.sec + 2) * 1000);
        if (!plays.length) return;
        g.save(); try { draw(g, 'ground'); } catch (err) { console.warn(err); } g.restore();
    }
    function over(g, now) {
        if (grounded !== now) { clock = now; }
        if (!plays.length) return;
        const T = g.getTransform(), dpr = typeof GameQuality !== 'undefined' ? GameQuality.dpr() : window.devicePixelRatio || 1, css = Math.hypot(T.a, T.b) / dpr;
        boost = css > 0 && css < 0.8 ? Math.min(1.5, 0.8 / css) : 1;
        g.save();
        try { plays.forEach(q => troops(g, q)); draw(g, 'over'); plays.forEach(q => badges(g, q)); } catch (err) { console.warn(err); }
        g.restore();
    }

    /* Biểu tượng ô R: mỗi pháp bảo một múi màu, giữa là chiêu tiêu biểu, vành theo hệ chủ */
    function icon(def, size) {
        const c = document.createElement('canvas'), g = c.getContext('2d'), all = def.core ? [...def.parts, def.core] : def.parts, ts = tones(all), n = all.length;
        c.width = c.height = size;
        g.scale(size / 100, size / 100);
        g.fillStyle = '#170e08'; g.fillRect(0, 0, 100, 100);
        g.translate(50, 50);
        all.forEach((q, i) => { const L = look(q, ts[i]), a = i * TAU / n - Math.PI / 2; fill(g, wedge(44, a, a + TAU / n), L.body, 5); fill(g, wedge(44, a + 0.08, a + TAU / n - 0.08, 38), L.hot, 0); });
        stamp(g, def.lead, 0, 0, 0, 62);
        g.translate(-50, -50);
        g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 94, 94);
        g.strokeStyle = '#f2d68a'; g.lineWidth = 3.4; g.strokeRect(4.5, 4.5, 91, 91);
        return c;
    }

    if (typeof ActionFx !== 'undefined') {
        const { drawGround, drawEffects, reset } = ActionFx;
        ActionFx.drawGround = function (g, now) { const r = drawGround.apply(ActionFx, arguments); ground(g, now); return r; };
        ActionFx.drawEffects = function (g, now) { const r = drawEffects.apply(ActionFx, arguments); over(g, now); return r; };
        ActionFx.reset = function () { plays = []; return reset.apply(ActionFx, arguments); };
    }
    return { begin, beat, seal, land, ground, icon, color: (el, tone = 0) => look({ element: el }, tone), playing: () => plays.length };
})();

const SangChieu = { def: sangDef, stat: sangStat, why: sangWhy, sources: sangSources, set: sangSet, play: sangPlay, pack: sangPack, unpack: sangUnpack, icon: SangFx.icon, forms: SANG_FORM, kinds: SANG_FORMS, arms: SANG_ARM, traits: SANG_TRAITS, order: SANG_ORDER };
if (typeof window !== 'undefined') Object.assign(window, { SangChieu, SangFx });
