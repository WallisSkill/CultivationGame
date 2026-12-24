/* ===========================================================
   PHÀM NHÂN — đoạn đời trước Luyện Khí.
   Người mới chưa có tu vi, chưa có vòng sáng, chưa dùng được chiêu. Qua ngày thử linh thì rẽ hai nhánh:
   - Tư chất cao (đơn linh căn, hoặc từ Huyền Phẩm): tiên nhân tranh nhau mời, chọn ai thì theo đạo lộ của người đó.
   - Tư chất thấp: không ai để ý. Phải đi tìm đủ ba cơ duyên thì mới có tiên nhân để mắt tới.
   Cả hai đều kết bằng hơi thở đầu tiên: dẫn khí nhập thể, vào Luyện Khí.
   state.pham = { gift: 'high' | 'low', known: đã thử linh chưa, offers: [đạo lộ], guide: đạo lộ của người dẫn }; xong thì null.
   Save cũ không có trường này nên không bị ảnh hưởng.
=========================================================== */
const PHAM_DUYEN = 3;
const PHAM_HIGH_RANK = 4;
const PHAM_TRIALS = ['pn_l1', 'pn_l2', 'pn_l3'];

Object.assign(NPCS, {
    pn_su: { name: 'Mạc Trần', title: 'Người mang đá thử linh, mỗi năm qua một lần', daoRealm: 1, look: NPC_LOOK('m', 5, '#3a3a44', '#3a5a7a', { crown: 'guan', crownColor: '#c9b27a' }) },
    pn_da: { name: 'Tiểu Thạch', title: 'Đứa bạn lớn lên cùng ngươi', daoRealm: 0, look: NPC_LOOK('m', 4, '#2a1e16', '#7a6a4a', {}) },
    pn_an_may: { name: 'Lão Ăn Mày', title: 'Ngồi đó từ hôm qua, chẳng ai biết từ đâu tới', daoRealm: 0, look: NPC_LOOK('m', 1, '#b9b4a8', '#6a5f4c', { beard: true, weapon: 'staff', weaponColor: '#6f5a3a' }) },
    pn_mon: { name: 'Túc Vân Chân Nhân', title: 'Cưỡi hạc đi tìm đệ tử cho Thanh Vân', daoRealm: 7, look: NPC_LOOK('m', 0, '#f0e6c8', '#4a78a8', { beard: true, crown: 'guan', crownColor: '#ffd479', aura: '#9fd3ff', weapon: 'sword', weaponColor: '#9fd3ff' }) },
    pn_an: { name: 'Vô Thanh Khách', title: 'Người ngủ dưới gốc cây ba trăm năm', daoRealm: 8, look: NPC_LOOK('m', 1, '#e8e4d8', '#4a5a4a', { beard: true, aura: '#8fdc84' }) },
    pn_sat: { name: 'Huyết Y Khách', title: 'Thợ săn đầu người, chỉ còn một tay', daoRealm: 6, look: NPC_LOOK('f', 2, '#1b1b22', '#8a2a2a', { weapon: 'sword', weaponColor: '#d86a5a', aura: '#e0584a' }) },
    pn_tan: { name: 'Lữ Bất Quy', title: 'Lãng khách, bầu rượu không bao giờ cạn', daoRealm: 6, look: NPC_LOOK('m', 5, '#3a2a1e', '#a8783a', { beard: true, aura: '#ffcf7a' }) },
    pn_khai: { name: 'Khô Trúc Tiên Sinh', title: 'Thầy cuối cùng của một môn phái đã mất', daoRealm: 7, look: NPC_LOOK('m', 0, '#c9c9d6', '#7a8a4a', { beard: true, weapon: 'staff', weaponColor: '#b8a860', aura: '#cfe08a' }) }
});
['pn_su', 'pn_da', 'pn_an_may', 'pn_mon', 'pn_an', 'pn_sat', 'pn_tan', 'pn_khai'].forEach(k => { NPCS[k].look.ringRealm = NPCS[k].daoRealm; NPCS[k].storyNpc = true; });

Object.assign(NPC_VOICES, {
    pn_su: { up: ['Đá của ta đo {me} thì cũng chỉ thấy một màu sáng. Còn người thì tự đo lấy.'], even: ['Ngang ta rồi à? Vậy đi bộ cùng một đoạn, vác đá hộ ta.'], down: ['Năm đó ta ghi tên ngươi vào sổ có đúng một chữ. Giờ ta muốn xé trang ấy.'], area: 'Mỗi năm ta qua một lần. Năm nào cũng có đứa khóc, năm nào cũng có đứa không thèm khóc.' },
    pn_da: { up: ['Ta tu trước ngươi có mấy hôm thôi, đừng nhìn ta như nhìn tiên.'], even: ['Bằng nhau rồi! Hồi nhỏ thi chạy ngươi cũng toàn về sau ta nửa bước.'], down: ['Ngươi vượt ta từ lúc nào thế? Thôi, giờ tới lượt ngươi dạy ta.'], area: 'Chỗ này hồi nhỏ thấy rộng lắm. Giờ nhìn lại thì bé tí.' },
    pn_an_may: { up: ['Có gì ăn không?'], even: ['Có gì ăn không?'], down: ['Lên tới {me} rồi mà vẫn dừng lại hỏi lão. Có gì ăn không?'], area: 'Ngồi đâu cũng là ngồi. Chỗ này được cái ít gió.' },
    pn_mon: { up: ['{me}. Con hạc của ta bay còn nhanh hơn con chạy. Từ từ rồi tới.'], even: ['Cùng cảnh giới rồi, xuống hạc nói chuyện cho công bằng.'], down: ['Ta mở cửa, con đi qua, rồi con đi xa hơn cả người mở cửa. Thế mới là cửa.'], area: 'Từ trên lưng hạc nhìn xuống, chỗ nào cũng có một đứa trẻ đang ngẩng lên.' },
    pn_an: { up: ['{me} mà đã đi lại nhiều thế. Mỏi chân không?'], even: ['Ngang nhau thì ngồi ngang nhau. Đừng nói gì.'], down: ['Vòng của ngươi sáng quá, ta ngủ không được.'], area: 'Yên. Lát nữa ngươi đi thì yên hơn.' },
    pn_sat: { up: ['{me}? Chưa đáng tiền. Lớn thêm chút rồi ta mới bận tâm.'], even: ['Ngang ta. Đừng đứng sau lưng ta nữa, thói quen của ta không tốt.'], down: ['Giờ mà có người treo thưởng ngươi thì ta trả lại phiếu. Ta một tay, nhưng không ngu.'], area: 'Chỗ này có ba lối thoát và một chỗ nấp tốt. Ngươi thấy mấy?' },
    pn_tan: { up: ['{me} à? Uống được một chén rồi đấy. Nửa chén thôi.'], even: ['Bằng ta rồi! Vậy ai trả tiền rượu?'], down: ['Đi nhanh thế! Có kịp nhìn dọc đường không đấy?'], area: 'Ta tới đây ba lần, lần nào cũng định đi ngay, lần nào cũng ở lại vì mùi cơm.' },
    pn_khai: { up: ['{me}. Đã có học trò nào chưa? Chưa thì còn nhẹ gánh.'], even: ['Con ngang ta rồi. Từ nay gọi nhau là đồng nghiệp.'], down: ['Trò hơn thầy thì thầy mới gọi là xong việc.'], area: 'Đất này dựng trường được. Có nước, có bóng cây, trẻ con không phải đi xa.' }
});

/* Mỗi quê một kiểu nghèo: [việc làm, lời mở] */
const PHAM_LIFE = {
    thuy: ['Gánh nước cho cả xóm', ['narr|Thanh Thủy Thôn có mười chín mái nhà, một con suối, và một đứa trẻ gánh nước. Đứa trẻ đó là ngươi.', 'thuy_ba|{name}, gánh ít thôi con. Vai còn chưa đủ rộng.', 'me|Con gánh nốt hai chuyến. Nhà bà cạn rồi.']],
    kim: ['Lau ba trăm thanh kiếm', ['narr|Kiếm Trủng có ba ngàn thanh kiếm. Ngươi lau ba trăm thanh mỗi ngày, mười ngày thì hết một lượt, rồi lau lại từ đầu.', 'me|Thanh nào cũng từng có chủ. Mình thì chưa từng có gì cả.', 'narr|Lưỡi kiếm soi ra mặt một người phàm: tay chai, mắt sáng, không có gì khác.']],
    moc: ['Chia thịt cho bầy sói', ['narr|Ngươi sống giữa bầy sói trên Vạn Thú Sơn. Sói mẹ săn, ngươi nhóm lửa, cả bầy cùng ăn.', 'me|Các ngươi chạy nhanh hơn ta, cắn đau hơn ta. Ta chỉ được mỗi cái biết nhóm lửa.', 'narr|Sói mẹ gác mõm lên chân ngươi. Với nó, thế là đủ.']],
    hoa: ['Khuân củi cho lò máu', ['narr|Ở Huyết Sát Giáo, huyết nô không có tên, chỉ có số. Ngươi giữ cái tên {name} trong miệng, mỗi đêm nhẩm một lần cho khỏi mất.', 'me|Củi hôm nay ướt. Lò tắt thì cả hầm bị đòn.', 'narr|Đứa nằm cạnh ngươi nói nhỏ: "Nghe bảo người có linh căn thì không phải làm nô."']],
    tho: ['Vác quặng ra cửa hầm', ['narr|Cha ngươi vác quặng, ông ngươi vác quặng. Cái giỏ trên lưng ngươi là của ông để lại.', 'me|Cha, trên kia có người bay qua kìa.', 'narr|Cha ngươi không ngẩng lên. "Người ta bay việc người ta. Coi chừng chân con."']],
    phap: ['Chép mười quyển sách phép không ai giảng', ['narr|Huyền Pháp Các nhận ngươi vì tiền của cha ngươi. Sách phép thì được đọc, còn phép thì chưa ai dạy, vì ngươi vẫn chỉ là người phàm.', 'me|Đọc hết rồi. Hiểu hết rồi. Mà búng tay chẳng ra nổi một đốm lửa.']],
    yeu: ['Kiếm ăn cho cả hang', ['narr|Ngươi là một con thú nhỏ trên Vạn Thú Sơn, nhưng lạ một điều: nghe được tiếng người. Đêm nào ngươi cũng nằm sau bụi cây nghe thợ săn kể chuyện tiên.', 'me|(Tiên... là con gì mà không cần chạy trốn?)']]
};

/* Năm vị tiên nhân, mỗi vị một đạo lộ: mời thẳng, để mắt sau khi vượt thử thách, dạy hơi thở đầu, lúc đi */
const PHAM_GUIDES = {
    mon: {
        pitch: 'Lên núi với ta. Có thầy, có bạn, có luật, và không bao giờ phải đi một mình.',
        high: ['pn_mon|Ta cưỡi hạc bảy trăm dặm vì thấy một cột sáng. Đừng để mấy người kia dọa con, họ cũng mới tới.', 'me|Con lên núi thì được gì ạ?', 'pn_mon|Được mắng, được đánh, được ăn cơm nguội cùng ba trăm đứa khác. Rồi một hôm quay lại, thấy ba trăm đứa ấy đứng sau lưng mình.'],
        low: ['pn_mon|Con hạc của ta đậu trên mái nhà con ba ngày nay. Ta theo con từ lúc con đứng trước cổng Thanh Vân.', 'me|Cổng đóng rồi. Con tới trễ.', 'pn_mon|Ta biết vì sao con trễ. Ba mươi đứa vào kịp hôm đó, không đứa nào ngoái lại.'],
        bye: ['pn_mon|Ta chỉ mở cửa thôi. Lên núi là việc của chân con. Bao giờ đủ sức thì tới Thanh Vân, đừng nói quen ta, tự mà vào.']
    },
    an: {
        pitch: 'Bọn họ ồn quá. Theo ta thì chỉ cần một cái hang và nhiều thì giờ.',
        high: ['pn_an|...Sáng quá. Ta đang ngủ.', 'me|Tiền bối cũng tới mời ạ?', 'pn_an|Ta tới bảo họ nói nhỏ thôi. Nhưng đã tới thì hỏi luôn: con có ngồi yên được không? Ngồi yên thật ấy. Mười năm, trăm năm, để thiên hạ quên mất mình.'],
        low: ['pn_an|Cái cây sau nhà con, ta ngủ dưới gốc ba trăm năm rồi. Con tưới nó mỗi ngày.', 'me|Con đâu biết có người...', 'pn_an|Biết thì ai chẳng tưới. Mấy hôm nay con đi, cây khát, ta tỉnh. Đi tìm xem đứa nhỏ ấy bận gì. Bận toàn chuyện cho người khác.'],
        bye: ['pn_an|Xong rồi. Ta về ngủ tiếp. Tìm chỗ nào yên mà ngồi, đừng kể với ai là gặp ta. Ta ghét khách.']
    },
    sat: {
        pitch: 'Ngoài kia không ai nhường ngươi đâu. Ta dạy ngươi không cần ai nhường.',
        high: ['pn_sat|Ta tới đây lấy đầu một kẻ. Lấy xong, thấy trời sáng, ghé qua.', 'me|Người... giết người để tu luyện sao?', 'pn_sat|Ta giết kẻ người khác không dám giết. Sát khí chúng để lại thì ta luyện. Đường này ngắn, dốc, và không ai đi cùng. Hợp thì theo.'],
        low: ['pn_sat|Con sói đầu đàn ấy đáng ba đồng bạc. Ta ngồi trên cây chờ nó ăn thịt ngươi rồi mới xuống lấy.', 'me|...', 'pn_sat|Ngươi không có linh lực, không có đao tử tế. Tay run mà chân không lùi. Ba đồng ấy ta bỏ. Ta muốn xem ngươi có hơi thở rồi thì ra cái gì.'],
        bye: ['pn_sat|Đừng gọi ta là thầy. Sau này gặp lại mà ngươi nằm trên bảng treo thưởng, ta vẫn nhận tiền như thường.']
    },
    tan: {
        pitch: 'Ở yên một chỗ thì chán chết. Đi không? Ta còn nửa bầu rượu.',
        high: ['pn_tan|Ha! Sáng thế này thì đừng có chui vào cái cổng nào cả, phí!', 'me|Đi thì đi đâu ạ?', 'pn_tan|Không biết mới phải đi chứ. Ta đi bốn trăm năm, về nhà đúng một lần, nhà thành cái hồ rồi. Cá ngon lắm.'],
        low: ['pn_tan|Cái bát mẻ lão ăn mày cầm là của ta cho mượn. Nắm cơm ngươi đưa, lão chia ta một miếng.', 'me|Lão ấy là tiên à?', 'pn_tan|Lão ấy là lão ăn mày. Ta mới là người đi theo ngươi mấy hôm nay. Đường nào ngươi cũng đi vòng để đỡ được một ai đó. Đi vòng giỏi thế thì hợp làm lãng khách.'],
        bye: ['pn_tan|Ta đi đây, hẹn gặp ở chỗ nào đó. Không cần tìm. Đi đủ nhiều thì đường nào cũng cắt nhau.']
    },
    khai: {
        pitch: 'Ta không còn môn phái để cho con. Nhưng ta dạy được con cách dựng một cái.',
        high: ['pn_khai|Họ có núi, có hạc, có rượu. Ta thì chẳng còn gì, môn phái ta cháy rồi.', 'me|Vậy sao người còn tới?', 'pn_khai|Vì thấy sáng thì phải tới xem có đứa trẻ nào lạnh không. Thói quen của người làm thầy. Con theo ta thì sau này sẽ khổ: người khác sẽ dựa vào con.'],
        low: ['pn_khai|Ta dạy ba trăm học trò, cháy một đêm còn lại mình ta. Từ đó ta thề không dạy ai nữa.', 'me|Vậy người tìm con làm gì?', 'pn_khai|Ta xem con lo cho đứa bé ở bậc đá, lo cho mấy con sói non, lo cho lão già đói. Con làm việc của một người thầy từ khi chưa được ai dạy. Ta thua.'],
        bye: ['pn_khai|Có hơi thở rồi thì giữ lấy. Bao giờ con có học trò đầu tiên, nhớ hỏi nó đã ăn cơm chưa rồi hẵng dạy.']
    }
};

const phamKey = way => `pn_${way}`;
const phamHome = () => ORIGINS[state.origin]?.loc || 'thanh_thuy';
const phamGift = root => ((root?.elements?.length || 1) === 1 || (root?.rank || 0) >= PHAM_HIGH_RANK ? 'high' : 'low');
const phamWord = () => (state.race === 'yeu' ? 'Phàm Thú' : 'Phàm Nhân');
const phamDuyen = () => PHAM_TRIALS.filter(id => (state.questDone || []).includes(id)).length;

const PN = (id, title, steps, extra = {}) => ({ id, pham: true, npc: 'narr', loc: 'thanh_thuy', title, needs: [0, 0], steps: steps.map(s => (s.say ? { ...s, say: ngoSay(s.say) } : s)), reward: { goldRefs: 3 }, ...extra, ...(extra.intro ? { intro: ngoSay(extra.intro) } : {}) });
const pnPick = (loc, prompt, ...opts) => ({ loc, choice: { prompt, options: opts.map(([text, flag, say, run]) => ({ text, flag, say: ngoSay(say), run })) } });

/* Nhiệm vụ dựng lại theo quê, linh căn và người dẫn; gọi lúc vào game và trước mỗi chặng */
function phamQuests() {
    const at = phamHome(), p = state.pham || {}, way = PHAM_GUIDES[p.guide] ? p.guide : 'mon', G = PHAM_GUIDES[way], who = phamKey(way);
    const [work, life] = PHAM_LIFE[state.origin] || PHAM_LIFE.thuy;
    const el = state.root?.elements?.[0] || 'Thủy', count = state.root?.elements?.length || 1;
    const did = (flag, yes, no) => (state.flags?.[flag] ? yes : no);
    const breath = n => ({
        puzzle: { loc: at, mode: 'orbs', n, skin: el, label: `Bắt ${n === 3 ? 'ba' : 'bốn'} sợi linh khí, dẫn vào trong người`, words: { orb: 'sợi linh khí', altar: 'đan điền' } },
        say: [`narr|Sợi thứ nhất trượt khỏi tay. Sợi thứ hai dừng lại nhìn ngươi. Tới sợi cuối, nó tự đi vào, như thể đó vốn là nhà nó.`, `${who}|Giữ lấy. Đừng nín thở, đừng mừng vội. Để nó đi hết một vòng.`, 'narr|Nó đi hết một vòng. Và trên đời, tiếng gió bỗng có hình, tiếng suối bỗng có màu.', ...G.bye, 'narr|Lúc ngươi mở mắt thì không còn ai ở đó. Sau lưng ngươi, có một vòng sáng trắng rất mảnh.']
    });
    const offers = (p.offers?.length ? p.offers : ['mon', 'an', 'tan']).filter(w => PHAM_GUIDES[w]);
    return [
        PN('pn_1', phamWord() === 'Phàm Thú' ? 'Kiếp Thú' : 'Kiếp Phàm', [
            { gather: { loc: at, hours: 0.15, label: work }, say: life },
            { talk: 'mac', loc: at, say: ['mac|Nhìn gì trên đó thế?', 'me|Có người vừa bay qua. Lão có thấy không?', 'mac|Thấy. Lão quét lá, họ bay qua làm rụng thêm.', 'me|Làm sao để được như họ?', 'mac|Trước tiên phải có linh căn. Trời cho ai thì người ấy có, trời cho nhiều hay ít cũng không cãi được.', 'me|Không có thì thôi luôn ạ?', 'mac|(Ngừng chổi) Lão không nói vậy. Mai có người mang đá thử linh đi ngang. Ngủ sớm đi.'] }
        ], { intro: ['narr|Trời đất này có tiên. Họ bay ngang đầu ngươi mỗi mùa vài lần, chưa ai trong số họ từng nhìn xuống.'] }),
        PN('pn_2', 'Ngày Thử Linh', [
            { talk: 'pn_su', loc: at, say: ['pn_su|Xếp hàng, từng đứa một. Đặt tay lên đá, đá sáng thì có linh căn. Sáng một màu là quý nhất, vì khí không lẫn. Nhiều màu chen nhau thì đục, tu chậm.', 'pn_da|{name}! Đứng sau ta này. Ta mà sáng thì ta kéo ngươi theo.', 'narr|Tiểu Thạch đặt tay lên. Đá sáng lên một màu vàng, sạch như nắng sớm. Cả đám đông im bặt.', 'pn_su|Đơn linh căn! Đứa tiếp theo.'] },
            { task: 'pham_stone', label: 'Đặt tay lên đá thử linh', act: () => phamStone() }
        ], { intro: ['mac|Đi đi. Sáng hay không sáng thì tối về vẫn có cơm.'] }),

        /* ----- tư chất cao ----- */
        PN('pn_h1', 'Tiên Nhân Tranh Đồ', [
            pnPick(at, `${['', 'Một', 'Hai', 'Ba', 'Bốn', 'Năm'][offers.length]} vị tiên nhân đứng trước mặt ngươi, ai cũng chìa tay. Theo ai thì đi con đường của người đó.`, ...offers.map(w => [
                `${NPCS[phamKey(w)].name}: "${PHAM_GUIDES[w].pitch}"`, `pn_theo_${w}`, PHAM_GUIDES[w].high, () => phamFollow(w)
            ]))
        ], { intro: ['narr|Cột sáng còn chưa tan thì trời đã có tiếng áo bay. Một người, hai người, rồi thêm nữa. Những kẻ chưa bao giờ nhìn xuống, giờ đều đang nhìn ngươi.', 'pn_su|(Quỳ sụp) Các... các vị tiền bối...', 'pn_da|{name}! Họ tới vì ngươi đấy!'] }),
        PN('pn_h2', 'Hơi Thở Đầu Tiên', [
            { talk: who, loc: at, say: [`${who}|Linh căn cao là trời cho. Hơi thở đầu tiên thì trời không cho được, phải tự hít.`, `${who}|Khí ở quanh con đấy, từ lúc con sinh ra tới giờ. Đừng chộp. Lại gần, rồi đợi nó tin.`, 'me|Con thử ạ.'] },
            breath(3)
        ]),

        /* ----- tư chất thấp ----- */
        PN('pn_l0', 'Viên Đá Không Sáng', [
            { talk: 'pn_da', loc: at, say: ['pn_da|Họ bảo đêm nay đi luôn. Ta nói cho ngươi đi cùng, họ cười.', 'me|Đi đi. Đơn linh căn mà không đi thì phí.', 'pn_da|Ta học được gì sẽ về dạy lại ngươi. Thề.', 'narr|Nó đi được một đoạn thì quay lại, dúi vào tay ngươi nửa cái bánh, rồi chạy.'] },
            { talk: 'mac', loc: at, say: ['mac|Về rồi à. Cơm trong nồi.', 'me|Con không có phần, lão ạ. Không ai nhìn con tới lần thứ hai.', 'mac|Họ nhìn đá, có nhìn con đâu. Đá đo được nước trong giếng, không đo được người đào giếng.', 'me|Vậy con phải làm sao?', 'mac|Cửa không mở thì đi tìm cơ duyên. Lão nghe người ta kháo ba chuyện: cổng Thanh Vân sắp mở cho người leo hết chín ngàn bậc; Hắc Phong Trại có bầy sói ăn thịt người qua đường; còn ở ngay đây có lão ăn mày lạ lắm.', 'mac|Cơ duyên là vậy đấy. Nhìn thì chẳng giống cái gì cả.'] }
        ], { intro: ['narr|Đám đông tan rất nhanh. Người ta chỉ nhớ đứa sáng, không ai nhớ đứa đứng ngay sau nó.'] }),
        PN('pn_l1', 'Cơ Duyên: Chín Ngàn Bậc Đá', [
            { go: 'thanh_van', say: ['narr|Trước chân núi có ba trăm người. Tới bậc thứ một ngàn còn một trăm. Không ai được ngự kiếm, vì không ai biết ngự kiếm.'] },
            { gather: { loc: 'thanh_van', hours: 0.3, label: 'Leo chín ngàn bậc đá bằng tay và đầu gối' }, say: ['narr|Bậc thứ tám ngàn chín trăm. Cổng ở ngay trên kia, đang khép dần. Phía dưới có tiếng khóc.'] },
            pnPick('thanh_van', 'Một đứa bé nhỏ hơn ngươi trượt chân, mắt cá sưng to. Cổng sắp đóng. Những người khác bước qua nó.',
                ['Cõng nó xuống chân núi tìm thầy thuốc', 'pn_cong', ['narr|Tám ngàn chín trăm bậc đi lên mất một ngày. Đi xuống với một đứa bé trên lưng mất cả đêm.', 'me|Cổng năm sau lại mở. Chân ngươi thì chỉ có hai cái thôi.']],
                ['Vực nó dậy, dìu nhau leo tiếp', 'pn_diu', ['narr|Hai đứa tới nơi thì cổng đã khép, chỉ còn một khe đủ cho một người nhỏ. Ngươi đẩy nó qua.', 'narr|Cổng đóng lại. Ngươi ngồi một mình trên bậc cao nhất, thở, rồi đi xuống.']])
        ], { loc: 'thanh_van', intro: ['narr|Thử chữ "Tâm". Người có linh căn cao thì đi cửa chính. Kẻ không có thì còn chín ngàn bậc đá.'] }),
        PN('pn_l2', 'Cơ Duyên: Đêm Sói', [
            { hunt: { loc: 'hac_phong', name: 'Hắc Lang', n: 3 }, say: ['narr|Không linh lực, không chiêu thức, chỉ có hai bàn tay và một món binh khí cùn. Con thứ ba ngã xuống khi trời gần sáng.', 'narr|Rồi ngươi thấy vì sao chúng không chạy: sau tảng đá có ba con sói non, mắt còn chưa mở.'] },
            pnPick('hac_phong', 'Con sói mẹ cuối cùng đứng chắn trước ổ, một chân đã gãy, vẫn nhe răng.',
                ['Lùi lại, chừa cho nó một đường', 'pn_tha', ['narr|Nó nhìn ngươi rất lâu, rồi ngoạm từng đứa con, đi ba chuyến, khập khiễng. Từ đêm đó con đường này không còn ai mất tích.']],
                ['Nẹp lại cái chân gãy cho nó', 'pn_nep', ['narr|Nó cắn ngươi một phát thật sâu, rồi thôi. Ngươi vẫn nẹp xong. Lúc đi, nó tru một tiếng, cả rừng tru theo.']])
        ], { loc: 'hac_phong', intro: ['narr|Thử chữ "Dũng". Đường qua Hắc Phong Trại đêm nào cũng có người không về. Người có linh lực thì bay qua, nên chẳng ai để ý.'] }),
        PN('pn_l3', 'Cơ Duyên: Nắm Cơm Cuối', [
            { talk: 'pn_an_may', loc: at, say: ['pn_an_may|Có gì ăn không?', 'narr|Trong túi ngươi còn đúng một nắm cơm, để dành cho tối nay và cả sáng mai.'] },
            pnPick(at, 'Lão ăn mày nhìn cái túi của ngươi, không nói thêm.',
                ['Đưa cả nắm cơm', 'pn_ca', ['pn_an_may|Còn ngươi?', 'me|Con còn trẻ, đói quen rồi.', 'narr|Lão ăn rất chậm, không rơi một hạt.']],
                ['Bẻ đôi, ngồi xuống ăn cùng', 'pn_nua', ['pn_an_may|Bẻ khéo đấy. Phần ta to hơn.', 'me|Tay con lệch.', 'pn_an_may|Lệch về phía người khác thì gọi là lệch gì nhỉ...']]),
            { puzzle: { loc: at, mode: 'riddle', label: 'Trả lời câu hỏi của lão ăn mày', q: 'Ăn xong lão hỏi: "Thứ gì trời cho ai cũng như ai, mà người giàu kẻ nghèo đều phí?"', options: ['Linh căn', 'Hơi thở', 'Của cải'], answer: 1 }, say: ['pn_an_may|Hơi thở. Ừ. Một ngày hai vạn lần, mà cả đời chẳng ai để ý lấy một lần.', 'pn_an_may|Đêm nay thử để ý xem.', 'narr|Ngươi quay đi cất cái bát, lúc quay lại thì chỗ lão ngồi chỉ còn một vệt ấm.'] }
        ], { loc: 'thanh_thuy', intro: ['narr|Thử chữ "Duyên". Có người ngồi ở ngã ba từ hôm qua. Ai đi ngang cũng nhìn, không ai dừng.'] }),
        PN('pn_l4', 'Có Người Nhìn Thấy', [
            { talk: who, loc: at, say: [
                'narr|Ngươi về tới nhà thì trời tối. Có người ngồi trên bậc cửa. Sau lưng người đó là những vòng sáng, lặng lẽ, vòng này lồng vòng kia.', ...G.low,
                `${who}|${did('pn_cong', 'Cõng một đứa bé xuống tám ngàn chín trăm bậc.', 'Đẩy một đứa bé qua khe cửa đáng lẽ của mình.')} ${did('pn_nep', 'Để sói cắn mà vẫn nẹp chân cho sói.', 'Chừa đường cho một con sói gãy chân.')} ${did('pn_ca', 'Đưa nắm cơm cuối cùng cho người lạ.', 'Bẻ nắm cơm cuối, phần to để cho người ta.')}`,
                'me|Nhưng con không có linh căn tốt.', `${who}|${count > 1 ? `${['', '', 'Hai', 'Ba', 'Bốn', 'Năm'][count]} dòng khí chen nhau trong một người, đá nào mà chẳng đục. Tu sẽ khổ gấp mấy lần kẻ khác. Nhưng nếu có ngày chúng chịu nghe nhau thì...` : 'Đá thì biết gì.'} Thôi, chuyện đó còn xa.`, `${who}|Ta hỏi một câu: con có muốn thở không?`
            ] },
            breath(4)
        ], { reward: { goldRefs: 24, gear: ['ring', 1] } })
    ];
}

function phamPlace() {
    const at = phamHome();
    phamQuests().forEach(q => {
        if (!PHAM_TRIALS.slice(0, 2).includes(q.id)) q.loc = at;
        QUEST_INDEX[q.id] = q;
    });
    [...['pn_su', 'pn_da', 'pn_an_may'], ...Object.keys(PHAM_GUIDES).map(phamKey)].forEach(k => wayGuest(k, at));
}

/* ---------- diễn tiến ---------- */
function phamBegin() {
    const gift = phamGift(state.root), ways = Object.keys(PHAM_GUIDES).filter(w => w !== state.way).sort(() => Math.random() - 0.5);
    state.pham = { gift, known: false, guide: state.way, offers: [state.way, ...ways.slice(0, 2)] };
    state.ngo = { from: 0, done: {} };
    state.bay = { sword: 0, step: 0 };
}

function phamStone() {
    const rt = (state.questActive || []).find(x => x.id === 'pn_2');
    if (!rt || questStep(rt)?.task !== 'pham_stone') return;
    if (state.location !== phamHome()) { travelTo(phamHome()); return; }
    if (typeof closeGameWindow === 'function') closeGameWindow('quest');
    const p = state.pham, els = state.root.elements, name = `${['', 'Đơn', 'Song', 'Tam', 'Tứ', 'Ngũ'][els.length]} Linh Căn`;
    p.known = true;
    log(`Đá thử linh: ${name} ${els.join(', ')}, ${ROOT_RANKS[state.root.rank || 0]}.`);
    Ascend.show({
        kind: 'body', title: 'Đá thử linh', from: `${els.join(', ')} · ${ROOT_RANKS[state.root.rank || 0]}`, name, color: p.gift === 'high' ? '#ffe39a' : '#b8b0a0',
        lines: p.gift === 'high'
            ? [els.length === 1 ? 'Đá sáng đúng một màu, sáng tới mức không ai mở mắt được. Không một tia tạp khí.' : 'Đá rung lên, từng màu lần lượt bừng ra, màu nào cũng rõ. Người mang đá lùi lại ba bước.', 'Trên trời có tiếng áo bay.']
            : [`${['', '', 'Hai', 'Ba', 'Bốn', 'Năm'][els.length] || 'Một'} màu chen nhau trong đá, đục như nước vo gạo, rồi tắt.`, 'Người mang đá ghi một chữ vào sổ, không ngẩng lên: "Tạp. Đứa tiếp theo."']
    });
    completeStep(rt);
    saveProgress(true);
}

/* Linh căn cao: theo ai thì đi đạo lộ của người đó */
function phamFollow(way) {
    state.pham.guide = way;
    if (state.way !== way) setWay(way);
    phamPlace();
}

function phamNext() {
    const p = state.pham;
    if (!p) return;
    const done = id => state.questDone.includes(id), active = id => state.questActive.some(rt => rt.id === id);
    const line = ['pn_1', 'pn_2', ...(p.gift === 'high' ? ['pn_h1', 'pn_h2'] : ['pn_l0', PHAM_TRIALS, 'pn_l4'])];
    const now = line.find(x => (Array.isArray(x) ? !x.every(done) : !done(x)));
    if (!now) { phamAwaken(); return; }
    const fresh = [].concat(now).filter(id => !done(id) && !active(id));
    if (!fresh.length) return;
    phamPlace();
    fresh.forEach(id => {
        const q = QUEST_INDEX[id], rt = startQuestRuntime(q);
        log(`Phàm trần: ${q.title}.`);
        if (q.intro && !Array.isArray(now)) playDialogue(questIntro(q, rt.b));
    });
    questsOnLocation();
    renderAll();
}

function phamAwaken() {
    if (!state.pham) return;
    const low = state.pham.gift === 'low';
    state.pham = null;
    state.xp = 0;
    recalculateStats();
    state.hp = state.totalMaxHp;
    LinhQuang.flash();
    log(`${state.name} dẫn khí nhập thể, từ ${phamWord().toLowerCase()} bước vào ${REALMS[0]}.`);
    announceRootStory(true);
    Ascend.show({
        kind: 'realm', title: 'Nhập đạo', from: `Từ ${phamWord().toLowerCase()} bước vào`, name: REALMS[0],
        lines: [low ? 'Không ai mở cửa cho ngươi. Ngươi đi đủ xa để có người phải đứng dậy.' : 'Trời cho ngươi một cánh cửa mở sẵn. Bước qua nó thì là chân của ngươi.', 'Sau lưng hiện ra một vòng sáng: vòng thứ nhất.'],
        gift: typeof THIEN_PHU !== 'undefined' && THIEN_PHU[0] ? { name: THIEN_PHU[0].name, text: THIEN_PHU[0].text } : null
    });
    if (typeof syncLook === 'function') syncLook();
    saveProgress(true);
    renderAll();
}

function phamTick() {
    if (!state.pham || !Array.isArray(state.questDone) || document.getElementById('start-screen')?.dataset.closed !== '1') return;
    if (dialogueQueue.length || document.getElementById('dialogueLayer')?.classList.contains('open') || Ascend.pending()) return;
    phamNext();
}

if (typeof document !== 'undefined' && typeof setInterval === 'function') setInterval(() => { try { phamTick(); } catch (err) { console.warn(err); } }, 900);

/* ---------- người phàm chưa làm được gì ---------- */
const phamStop = text => { showToast(text, 'warn'); };
wrapStoryGlobal('advanceMainQuest', original => () => { if (!state.pham && !(typeof Ascend !== 'undefined' && Ascend.pending())) original(); });
wrapStoryGlobal('advanceGuides', original => () => { if (!state.pham && !(typeof Ascend !== 'undefined' && Ascend.pending())) original(); });
wrapStoryGlobal('questChainTick', original => () => { if (!state.pham) original(); });
wrapStoryGlobal('wayTick', original => () => { if (!state.pham) original(); });
wrapStoryGlobal('questOpen', original => q => !state.pham && original(q));
wrapStoryGlobal('toggleMeditate', original => (...a) => (state.pham ? phamStop('Người phàm ngồi xuống thì chỉ là ngồi xuống. Phải tìm được cơ duyên trước đã.') : original(...a)));
wrapStoryGlobal('openHere', original => (...a) => (state.pham ? phamStop('Người phàm chưa khai mở được động phủ.') : original(...a)));
wrapStoryGlobal('applyOriginQuest', original => () => { original(); if (state.pham) phamPlace(); });
wrapStoryGlobal('completeStep', original => rt => { original(rt); if (state.pham && String(rt.id).startsWith('pn_') && state.questDone.includes(rt.id)) { if (PHAM_TRIALS.includes(rt.id)) showToast(`Tiên duyên ${phamDuyen()}/${PHAM_DUYEN}`, 'info'); } });
/* Ba vị tiên nhân cùng đứng chờ lúc tranh đồ */
wrapStoryGlobal('npcGone', original => (key, locId = null) => {
    if (!String(key).startsWith('pn_')) return original(key, locId);
    if (!state.pham || (locId && locId !== phamHome())) return true;
    if (npcNeededHere(key, locId)) return false;
    const on = id => state.questActive.some(rt => rt.id === id);
    if (key === 'pn_su' || key === 'pn_da') return !(on('pn_2') || on('pn_h1'));
    if (key === 'pn_an_may') return !on('pn_l3');
    return !((on('pn_h1') && state.pham.offers.some(w => phamKey(w) === key)) || (on('pn_h2') && phamKey(state.pham.guide) === key) || (on('pn_l4') && phamKey(state.pham.guide) === key));
});

wrapStoryGlobal('npcRealmRemarkHTML', original => key => (state.pham ? '<div class="small">Mắt phàm chỉ thấy sau lưng người ta có vòng sáng, không biết gọi là cảnh giới gì.</div>' : original(key)));

/* Dòng nhắc ở góc màn hình */
function phamWait() {
    if (!state.pham.known) return 'chưa cảm được linh khí, chưa biết mình có linh căn hay không';
    return state.pham.gift === 'high' ? 'tiên nhân đang nhìn ngươi, chỉ còn thiếu hơi thở đầu tiên' : phamDuyen() < PHAM_DUYEN ? `đi tìm cơ duyên, đủ ${PHAM_DUYEN} lần thì sẽ có tiên nhân để mắt (${phamDuyen()}/${PHAM_DUYEN})` : 'có người đang chờ ngươi ở nhà';
}

function phamRealmText() { return `${state.pham.known && state.pham.gift === 'low' && state.questDone.includes('pn_l0') ? `Tiên duyên ${phamDuyen()}/${PHAM_DUYEN}` : 'Chưa nhập đạo'}`; }

phamPlace();
if (typeof window !== 'undefined') Object.assign(window, { phamStone });
