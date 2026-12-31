/* ===========================================================
   THÁNH GIỚI: mọi việc nhận và trả đều gặp Lục Thánh.
   - Cõi này không có ai khác, nên việc vốn do dân, thợ, đệ tử hay bạn bè giao ở Thánh Giới đều gom về cung của một vị Thánh.
   - Người ở Giới dưới muốn nói gì thì gửi ngọc giản lên, vị Thánh ấy giữ hộ rồi đưa lại; lời trong ngọc giản vẫn là lời của họ.
   - Chạy một lần sau khi mọi nhiệm vụ đã nạp, và chạy lại mỗi khi truyện đổi theo đạo lộ (applyWayStory).
=========================================================== */
const THANH_NHA = { thai_thanh: 'bat_canh', nguyen_thuy: 'ngoc_hu', thong_thien: 'bich_du', nu_oa: 'oa_hoang', tiep_dan: 'linh_son', chuan_de: 'cuc_lac' };
/* Việc phát sinh ở đâu thì thuộc phần vị nào; vị ấy ở nơi chưa vào được thì hai cung mở sớm nhất nhận thay */
const THANH_GIAO = {
    tu_tieu: 'nguyen_thuy', bat_canh: 'thai_thanh', ngoc_hu: 'nguyen_thuy', bich_du: 'thong_thien', oa_hoang: 'nu_oa', cuc_lac: 'chuan_de', linh_son: 'tiep_dan',
    thanh_thi: 'nu_oa', van_yeu: 'nu_oa', thanh_the: 'thong_thien', loi_trach: 'thong_thien', thanh_ma: 'tiep_dan'
};
const THANH_DOI = ['thai_thanh', 'nguyen_thuy'];
const THANH_DUA = {
    thai_thanh: 'Ngọc giản của {ten} gửi cho ngươi. Ta chưa nghe, cũng lười nghe.',
    nguyen_thuy: 'Ngọc giản của {ten}. Ta đã ghi vào sổ giờ nhận, chưa mở.',
    thong_thien: 'Này nhóc, {ten} gửi ngọc giản cho ngươi! Ta mới nghe trộm có nửa câu thôi.',
    nu_oa: '{ten} gửi ngọc giản lên cho con đây. Ta cất trong tay áo, vẫn còn ấm.',
    tiep_dan: 'Thí chủ, {ten} có gửi ngọc giản lên. Bần đạo giữ hộ từ hôm qua.',
    chuan_de: 'Ngọc giản của {ten} đây. Bần đạo giữ hộ, không tính công.'
};

const LucThanh = (() => {
    const oThanh = id => LOCATIONS[id]?.world === 'thanh';
    const laThanh = key => LUC_THANH.includes(key);
    const dan = key => /^(dan|ren)_/.test(key) && oThanh(key.slice(4));

    function giao(locId, realm) {
        const s = THANH_GIAO[locId] || 'thai_thanh';
        if (LOCATIONS[THANH_NHA[s]].minR <= realm) return s;
        return THANH_DOI[NPC_SEED(locId) % THANH_DOI.length];
    }

    /* Lời của người giữ chỗ cũ thành lời của vị Thánh nhận việc */
    const loi = (lines, s, realm) => (Array.isArray(lines) ? lines.map(l => (Array.isArray(l) && dan(l[0]) ? [s || giao(l[0].slice(4), realm), ...l.slice(1)] : l)) : lines);
    function buoc(step, s, realm) {
        if (step.say) step.say = loi(step.say, s, realm);
        (step.choice?.options || []).forEach(o => { if (o.say) o.say = loi(o.say, s, realm); });
    }
    const dua = (s, key) => [s, THANH_DUA[s].replace('{ten}', NPCS[key].name)];

    function gom(q) {
        const main = MAIN_QUESTS.includes(q), realm = q.needs?.[0] ?? 19, quen = new Set();
        let chu = null;
        if (q.thanhGiao) q.loc = THANH_NHA[chu = q.thanhGiao];
        else if (!main && oThanh(q.loc)) {
            if (laThanh(q.npc)) chu = q.npc;
            else {
                const ai = q.npc;
                if (/^ren_/.test(ai)) q.title = `Mẻ Rèn Cuối Ở ${LOCATIONS[q.loc].name}`;
                chu = q.thanhGiao = q.npc = giao(q.loc, realm);
                q.loc = THANH_NHA[chu];
                if (ai !== 'narr' && !dan(ai) && q.intro) { q.intro = [dua(chu, ai), ...q.intro]; quen.add(ai); }
            }
        }
        if (q.intro) q.intro = loi(q.intro, chu, realm);
        questAllSteps(q).forEach(step => [step, step.ruled].filter(Boolean).forEach(st => {
            if (st.thanhGiao) { st.talk = st.thanhGiao; st.loc = st.thanhNha; return; }
            const at = st.loc || st.hunt?.loc || st.gather?.loc || q.loc;
            const s = chu || (at === 'tu_tieu' ? 'thai_thanh' : oThanh(at) ? giao(at, realm) : null);
            buoc(st, s, realm);
            if (!st.talk || !oThanh(st.loc) || laThanh(st.talk)) return;
            const ai = st.talk;
            st.thanhGiao = st.talk = s;
            st.thanhNha = st.loc = !chu && at === 'tu_tieu' ? 'tu_tieu' : THANH_NHA[s];
            delete st.tinh; delete st.cho;
            if (!dan(ai) && st.say && !quen.has(ai)) { st.say = [dua(s, ai), ...st.say]; quen.add(ai); }
        }));
    }

    /* Ở mỗi nơi chỉ còn những vị Thánh có việc hay có cung ở đó */
    function xep() {
        const can = {};
        Object.values(QUEST_INDEX).forEach(q => {
            if (oThanh(q.loc) && laThanh(q.npc)) (can[q.loc] ||= new Set()).add(q.npc);
            questAllSteps(q).forEach(step => [step, step.ruled].forEach(st => { if (st?.talk && oThanh(st.loc) && laThanh(st.talk)) (can[st.loc] ||= new Set()).add(st.talk); }));
        });
        Object.keys(LOCATION_NPCS).filter(oThanh).forEach(id => {
            const nha = LUC_THANH.filter(s => THANH_NHA[s] === id);
            LOCATION_NPCS[id] = [...new Set([...nha, ...LOCATION_NPCS[id].filter(laThanh), ...(can[id] || [])])];
        });
    }

    function run() {
        [...MAIN_QUESTS, ...SIDE_QUESTS].forEach(gom);
        xep();
    }

    return { run, giao };
})();

LucThanh.run();
if (typeof applyWayStory === 'function') {
    const goc = applyWayStory;
    applyWayStory = function () { const r = goc.apply(this, arguments); LucThanh.run(); return r; };
    if (typeof window !== 'undefined') window.applyWayStory = applyWayStory;
}
