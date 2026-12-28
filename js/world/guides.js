/* ===========================================================
   CHỈ DẪN CHỨC NĂNG
   - Mỗi chức năng mới mở theo cảnh giới có một nhiệm vụ chỉ dẫn tự nhận: lời giải thích, rồi bắt làm thử một lần.
   - Bước task được đếm bằng guideDone(task) gọi từ chỗ dùng chức năng; check() có sẵn thì tự xong khi điều kiện đúng.
   - Mỗi lúc chỉ chạy một chỉ dẫn; không làm được thì bỏ qua, không mất gì.
=========================================================== */
/* Máy cảm ứng không có bàn phím và chuột: lời chỉ dẫn nói theo nút trên màn hình */
const GUIDE_BY_TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const GUIDE_REWARD = { hours: 1, goldRefs: 3 };
const ELEMENT_BEATS = { Kim: 'Mộc', Mộc: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim', Thổ: 'Mộc' };

const GUIDE_QUESTS = [
    {
        id: 'hd_dong_phu', title: 'Chỉ dẫn: Khai Mở Động Phủ', needs: [0, 0],
        intro: [['narr', 'Bế quan phải có chỗ. Ngồi giữa đường mà thở thì chỉ hít bụi. Tu sĩ chọn một chỗ kín, đục đá làm động phủ rồi mới dám nhắm mắt.'],
            ['narr', 'Đứng ở đâu ngoài trời cũng khai mở được, hoặc để trời chọn giúp. Càng gần linh mạch, dấu thoi trên bản đồ nhỏ, thì bế quan càng nhanh. Động phủ đầu tiên ở mỗi Giới không tốn linh thạch.']],
        steps: [
            { task: 'dong_phu', label: 'Chọn chỗ, khai mở động phủ', check: () => !!dongPhuAt() || Object.keys(state.dongPhu || {}).length > 0, act: () => openDongPhu() },
            { task: 'dong_phu_sit', label: 'Vào trong động phủ, ngồi bế quan', check: () => linhMachSeated(), act: () => toggleMeditate(), say: [['narr', 'Linh khí theo mạch đất dồn về dưới chỗ ngồi. Từ giờ ngươi có một nơi để về.']] }
        ]
    },
    {
        id: 'hd_tran_phap', title: 'Chỉ dẫn: Trận Pháp Và Thành Thạo', needs: [0, 0],
        intro: [['narr', GUIDE_BY_TOUCH
            ? 'Trong trận, kéo cần bên trái để đi, chạm quái để chọn mục tiêu, nút hai thanh kiếm để đánh thường. Nút gió để né, nút khiên đỡ gạt đúng lúc thì hóa giải đòn và làm kẻ địch choáng. Né và đỡ tốn thể lực.'
            : 'Trong trận, WASD để đi, chuột ngắm hướng, chuột phải đánh thường. Shift lộn tránh, F đỡ gạt đúng lúc thì hóa giải đòn và làm kẻ địch choáng. Né và đỡ tốn thể lực.'],
            ['narr', 'Pháp bảo bày trên trận pháp chính là chiêu thức. ' + (GUIDE_BY_TOUCH ? 'Chạm nút chiêu bên phải để thi triển năm ô đầu,' : 'Năm ô đầu thi triển bằng phím 1 đến 5 về phía con trỏ,') + ' mỗi chiêu tốn linh lực; các ô sau là tâm pháp tự phát theo nhịp. Món nằm trong túi thì không làm gì cả.'],
            ['narr', 'Pháp bảo mới nhận có thành thạo thấp. Hạ quái khi nó đang nằm trên trận thì thành thạo tăng dần tới 100%, lúc đó chỉ số gấp đôi lúc mới nhận và hồi chiêu nhanh hơn.'],
            ['narr', 'Quái đi lại trong khu vực quái của mỗi nơi. Chạm vào là vào trận, chữ đỏ trên đầu là kẻ mạnh hơn ngươi.']],
        steps: [
            { task: 'board', label: GUIDE_BY_TOUCH ? 'Mở bảng Kỹ năng, gắn một pháp bảo vào ô 1-5' : 'Mở bảng Kỹ năng, gắn một pháp bảo vào phím 1-5', check: () => boardItems().slice(0, 5).some(Boolean), act: () => openActionSkills(0) },
            { task: 'board_kill', n: 5, label: 'Hạ quái khi đang bày trận', act: () => (currentLocation().enemies || []).length ? startHunt() : setWorldView('map'), say: [['narr', 'Thấy thành thạo nhích lên chưa? Mở bảng Kỹ năng để xem phần trăm. Thắng trận đôi khi được chọn thêm pháp bảo hoặc linh ngọc.']] }
        ]
    },
    {
        id: 'hd_khac_che', title: 'Chỉ dẫn: Khắc Chế Cảnh Giới', needs: [1, 0],
        intro: [['narr', 'Cứ bốn tiểu kỳ là một đại cảnh giới. Chênh nhau từ một đại cảnh giới trở lên thì kẻ dưới gần như không né, không chí mạng, không hút máu được (tối đa 1%), còn kẻ trên đánh mạnh gấp đôi cho mỗi bậc chênh.'],
            ['narr', 'Đổi lại, hạ được quái cao hơn mình thì thưởng nhân thêm 1,4 lần cho mỗi tiểu kỳ chênh lệch: tu vi, linh thạch, nguyên liệu và tỉ lệ rơi đồ.']],
        steps: [{ task: 'over_kill', label: 'Hạ một con quái cao hơn ngươi ít nhất một tiểu kỳ', act: () => (currentLocation().enemies || []).length ? startHunt() : setWorldView('map') }]
    },
    {
        id: 'hd_pvp', title: 'Chỉ dẫn: Đấu Trường', needs: [1, 1],
        intro: [['narr', 'Từ Trúc Cơ, ở thành và tông môn có Đấu trường xếp hạng. Ghép được đối thủ thì mỗi bên đấu với hóa thân của bên kia, mang đúng chỉ số và chiêu thức từ trận pháp bảo của người đó. Ai hạ được hóa thân trước thì thắng, khắc chế cảnh giới vẫn tính như khi đánh quái.'],
            ['narr', 'Thắng thua đổi điểm trên Bảng PvP. Thắng kẻ hạng cao được nhiều điểm, thua kẻ hạng thấp mất nhiều.']],
        steps: [{ task: 'pvp', label: 'Mở Đấu trường xếp hạng hoặc Bảng PvP ở thành hay tông môn', act: () => setWorldView('scene') }]
    },
    {
        id: 'hd_ren_do', title: 'Chỉ dẫn: Rèn Đồ', needs: [1, 2],
        intro: [['narr', 'Quái rơi nguyên liệu của Giới mình. Mang nguyên liệu và linh thạch tới nơi có lò, rèn ra trang bị đúng cảnh giới của ngươi.'],
            ['narr', 'Lò càng cao cấp rèn được đồ càng cao, lò Danh trở lên còn cho chọn dòng phụ. Hỏi thợ rèn để biết lò rèn tới cảnh giới nào.']],
        steps: [{ task: 'forge', label: 'Mở lò rèn ở một nơi có lò', act: () => hasService('forge') ? openForge() : setWorldView('map') }]
    },
    {
        id: 'hd_boss', title: 'Chỉ dẫn: Boss Thế Giới', needs: [1, 3],
        intro: [['narr', 'Mỗi Giới có một Boss Thế Giới, máu dùng chung cho mọi người chơi. Ai đánh cũng trừ vào cùng một thanh máu.'],
            ['narr', 'Boss chết thì mọi người góp sức đều được thưởng theo phần đóng góp, rồi một giờ sau boss sống lại.']],
        steps: [{ task: 'world_boss', label: 'Mở Boss Thế Giới ở thành hay tông môn', act: () => setWorldView('scene') }]
    },
    {
        id: 'hd_ngu_hanh', title: 'Chỉ dẫn: Ngũ Hành Xung Khắc', needs: [2, 0],
        intro: [['narr', 'Kim Đan thành, ngũ hành trong linh căn bắt đầu có sức. Kim khắc Mộc, Mộc khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim, Thổ khắc Mộc.'],
            ['narr', 'Đánh kẻ bị mình khắc được thêm 20% sát thương, bị khắc thì mất 20%. Kẻ chưa tới Kim Đan gặp quái đã có ngũ hành thì luôn bị thiệt 20%.']],
        steps: [{ task: 'element_kill', n: 5, label: () => `Hạ quái bị ngươi khắc (linh căn ${(state.root?.elements || []).join(', ') || 'chưa có'}, khắc ${[...new Set((state.root?.elements || []).map(e => ELEMENT_BEATS[e]).filter(Boolean))].join(', ') || 'không hệ nào'})` }]
    },
    {
        id: 'hd_dich_chuyen', title: 'Chỉ dẫn: Dịch Chuyển', needs: [2, 1],
        intro: [['narr', 'Đi bộ tốn thời gian thật. Đã nhập một tông môn (kẻ đi Sát Đạo hay Tán Tu thì không cần) và đạt Kim Đan thì ở Phàm Giới có thể dịch chuyển tức thì tới mọi nơi trong Giới đó.'],
            ['narr', 'Mở Thiên Hạ Đồ, chọn một nơi rồi bấm Dịch chuyển. Mỗi Giới cao hơn cần cảnh giới cao hơn mới mở được.']],
        steps: [{ task: 'teleport', label: 'Dịch chuyển một lần trên Thiên Hạ Đồ', act: () => setWorldView('map') }]
    },
    {
        id: 'hd_nang_pham', title: 'Chỉ dẫn: Nâng Phẩm Pháp Bảo', needs: [3, 0],
        intro: [['narr', 'Từ Nguyên Anh, pháp bảo lên được phẩm mới. Hợp nhất một món với vài pháp bảo cùng giai nằm ngoài trận và một ít linh thạch, nó thăng một giai.'],
            ['narr', 'Chỉ món đã thành thạo 100% mới nâng được, và mỗi lần lên phẩm thành thạo giảm 75%. Hãy nâng món ngươi đã dùng lâu nhất.']],
        steps: [{ task: 'fuse', label: 'Hợp nhất một pháp bảo lên phẩm mới (tab Túi đồ)', act: () => setSideTab('bag') }]
    },
    {
        id: 'hd_lap_tong', title: 'Chỉ dẫn: Khai Tông Lập Phái', needs: [3, 1],
        intro: [['narr', 'Nguyên Anh đã đủ tư cách mở sơn môn riêng. Sơn môn đặt ở nơi ngươi đứng, không dời được, và không đặt ở bí cảnh hay cổng Giới.'],
            ['narr', 'Tông môn riêng có công trình để xây, đệ tử để thu. Lập tông thì tự rời tông đang ở.']],
        steps: [{ task: 'sect', label: 'Mở khung Khai tông lập phái (tab Tông môn)', check: () => !!state.ownSect, act: () => setSideTab('sect') }]
    },
    {
        id: 'hd_thien_dinh', get title() { return `Chỉ dẫn: ${courtWord('order', courtGuideSeat())}`; }, needs: [9, 1],
        /* Đứng đất nào thì chỉ tới sổ của đất đó: Yêu Đình ở đất yêu, Địa Phủ ở Âm Giới, còn lại là Thiên Đình */
        when: () => !!courtNearestHall(),
        get intro() {
            const seat = courtGuideSeat(), word = key => courtWord(key, seat);
            const how = [['narr', `${word('hall')} giao lệnh diệt quái đúng tên, đúng cảnh giới. Báo danh rồi nhận cùng lúc tối đa 5 lệnh; lệnh càng khó thì ${word('merit')} càng lớn.`],
                ['narr', `Đủ ${word('merit')} thì thăng bậc, thiếu bậc thì không đột phá tiếp được. Từ Huyền Tiên, ở đâu trong Giới cũng mở được sổ nhận lệnh.`]];
            if (COURT_SEATS[seat]) return [...COURT_SEATS[seat].guide, ...how];
            if (courtPhase() !== 'court') return how;
            return [['narr', 'Hết ca đêm, Bạch Lão Đầu nhét vào tay ngươi một tấm thẻ gỗ đã mòn cạnh.'],
                ['tien_lai', `${COURT_ALIAS}, chết ca trước. Giám binh lười, chưa gạch tên nó. Cầm thẻ này lên Thiên Đình Điện mà báo danh.`],
                ['me', 'Làm việc cho chúng?'],
                ['tien_lai', 'Có tên trong sổ vàng thì chúng mới cho bước lên cao hơn. Mang tên người chết cho chắc, chúng có tra cũng chỉ tra xuống mồ.'], ...how];
        },
        steps: [{ task: 'court', label: () => { const hall = courtNearestHall(); return `Nhận một lệnh ở ${courtWord('hall', courtGuideSeat())}${hall ? ` (${LOCATIONS[hall].name})` : ''}`; }, check: () => (state.courtOrders || []).length > 0,
            get loc() { return courtNearestHall() || undefined; }, act: () => { const hall = courtNearestHall(); if (courtOpenHere()) openCourt(); else if (hall) travelTo(hall); } }]
    }
];

function courtGuideSeat() {
    const hall = courtNearestHall();
    return hall ? courtSeat(LOCATIONS[hall]) : courtSeat();
}

GUIDE_QUESTS.forEach(q => {
    q.guide = true;
    q.npc = 'narr';
    q.reward = GUIDE_REWARD;
    QUEST_INDEX[q.id] = q;
});

function elementBeaten(unit) {
    const beats = (state.root?.elements || []).map(e => ELEMENT_BEATS[e]);
    return (unit.elements || []).some(e => beats.includes(String(e).replace(/.*(Kim|Mộc|Thủy|Hỏa|Thổ).*/, '$1')));
}

/* Gọi khi hạ quái: đếm cho các chỉ dẫn cần hạ quái */
function guideKills(killed) {
    if (boardItems().some(Boolean)) guideDone('board_kill', killed.length);
    if ((state.realmIndex || 0) >= 2) guideDone('element_kill', killed.filter(elementBeaten).length);
    if (killed.some(unit => overlevelRewardMult(unit) > 1)) guideDone('over_kill');
}

function guideRuntime() {
    return state.questActive.find(rt => QUEST_INDEX[rt.id]?.guide) || null;
}

function guideLabel(step) {
    return typeof step.label === 'function' ? step.label() : step.label;
}

function checkGuideStep() {
    const rt = guideRuntime();
    if (rt && questStep(rt)?.check?.()) completeStep(rt);
}

function advanceGuides() {
    if (guideRuntime()) return checkGuideStep();
    const q = GUIDE_QUESTS.find(g => !state.questDone.includes(g.id) && needsMet(g) && (!g.when || g.when()));
    if (!q) return;
    state.questActive.push({ id: q.id, step: 0, n: 0 });
    log(`🧭 ${q.title}`);
    playDialogue(q.intro);
    checkGuideStep();
    renderAll();
}

function guideDone(task, n = 1) {
    const rt = guideRuntime();
    const step = rt && questStep(rt);
    if (step?.task !== task || !(n > 0)) return;
    rt.n += n;
    if (rt.n >= (step.n || 1)) completeStep(rt);
    else renderAll();
}

function skipGuide(id) {
    const rt = state.questActive.find(x => x.id === id);
    if (!rt) return;
    state.questActive = state.questActive.filter(x => x !== rt);
    state.questDone.push(id);
    log(`🧭 Bỏ qua: ${QUEST_INDEX[id].title}`);
    renderAll();
}

if (typeof window !== 'undefined') Object.assign(window, { advanceGuides, guideDone, guideKills, skipGuide });
