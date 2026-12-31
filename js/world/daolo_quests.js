/* ===========================================================
   ĐẠO LỘ — nhiệm vụ riêng của từng đường, mỗi đại cảnh giới từ Tán Tiên tới Chung Nguyên một nhiệm vụ.
   Mỗi dòng: [cảnh giới, tên, người giao, nơi, lời mở, việc, lời kết, lựa chọn?]
     việc: 'h:<quái>:<số>' săn tại chỗ | 'g:<giờ>:<nhãn>' làm việc tại chỗ | 'w:<task>:<nhãn>' một việc của bảng Đạo lộ
     nơi '@' là động phủ của người ẩn tu
     trong lời mở và lời kết, { if: cờ, say: [...] } là lời nói thêm ở cuối khi lựa chọn cũ quay lại
     lựa chọn: [chữ 1, cờ 1, lời 1, chữ 2, cờ 2, lời 2, câu hỏi]; lời là một câu hoặc một danh sách
=========================================================== */
Object.assign(NPCS, {
    mon_nghiem: { name: 'Thôi Nghiêm', title: 'Đệ tử Thanh Vân phi thăng ba trăm năm trước', look: NPC_LOOK('m', 0, '#8c8c96', '#3e5a52', { beard: true, weapon: 'sword', weaponColor: '#9fd3ff' }) },
    khai_co: { name: 'Cỏ', title: 'Đứa trẻ từng hát trong lồng tre, nay đã thành tiên', look: NPC_LOOK('f', 2, '#1b1b22', '#6f9d5a', { weapon: 'sword', weaponColor: '#a6e3a1' }) }
});

const WAY_ROWS = {
    mon: [
        [9, 'Người Đầu Tiên Trong Sổ', 'mon_nghiem', 'tien_khoang', [
            'mon_nghiem|Khoan đã. Thế đứng ấy là thế đứng quen trên bậc đá hẹp. Ngươi từ đâu lên?',
            'me|Thanh Vân.',
            'mon_nghiem|...Thanh Vân? Thanh Vân còn à?',
            'me|Còn, chỉ có điều mái dột. Tiền bối là Thôi Nghiêm? Sau tên người có một dấu hỏi trong sổ sư phụ ta.',
            'mon_nghiem|Dấu hỏi. Vậy là có người đợi. Ba trăm năm ta cứ tưởng không ai đợi.',
            'mon_nghiem|Nói nhỏ thôi. Hầm bên kia có ba khoáng thi, một con mặc áo vá kiểu nhà mình. Ta già rồi, hạ không nổi. Ngươi cho họ nằm xuống giúp ta.'
        ], 'h:Khoáng Thi:3', [
            'narr|Con thứ ba ngã xuống mới thấy rõ đường chỉ ở vai áo: hai lớp, mũi chéo. Nhà bếp Thanh Vân tới giờ vẫn vá như thế.',
            'mon_nghiem|Đây là Chu Lâm. Hồi ở nhà nó hay trốn tập, trèo lên mái đại điện ngủ trưa.',
            'me|Tiền bối nhớ hết tên họ à?',
            'mon_nghiem|Trong mỏ này còn nhiều người Thanh Vân lắm, đa số quên tên rồi. Ta nhớ hộ được mười một cái. Đêm nào cũng đọc lại kẻo rơi.',
            'mon_nghiem|Mà theo môn quy thì phải gọi ta là sư huynh. Đứng kia, ta đọc tên, ngươi thưa hộ.',
            'narr|Lão đọc mười một cái tên. Ngươi thưa mười một lần. Tới tên thứ mười hai, lão hỏi ngươi tên gì.'
        ]],
        [10, 'Phân Đà Dưới Gầm Cầu', 'mon_nghiem', 'van_tien', ['mon_nghiem|Ta thuê được một gian dưới gầm cầu. Dột, nhưng treo được biển Thanh Vân.', 'mon_nghiem|Có biển rồi thì phải có việc sư môn. Từ hôm nay ngươi lại bị sai phái như xưa.'], 'w:way_task:Làm một việc sư môn (bảng Đạo lộ)', ['mon_nghiem|Công trạng ghi rồi. Ngày xưa ta ghét cái sổ này nhất đời.']],
        [11, 'Buổi Giảng Trên Trời', 'mon_nghiem', 'van_tien', ['mon_nghiem|Bảy người Thanh Vân tìm về rồi. Có người ở mỏ lâu quá, quên cả cách vận khí. Phải giảng lại từ bài vỡ lòng.'], 'w:way_lecture:Dự một buổi giảng đường (bảng Đạo lộ)', ['mon_nghiem|Bài vỡ lòng có câu "thở chậm thôi". Ta khóc. Đừng kể cho ai.']],
        [12, 'Tấm Bia Khắc Lại', 'mon_nghiem', 'van_tien', [
            'mon_nghiem|Mười chín người rồi. Gian dưới gầm cầu này dột, nhưng từ hôm treo biển Thanh Vân thì chưa ai bỏ đi.',
            'me|Biển viết sai một nét, sư huynh.',
            'mon_nghiem|Ta cố ý đấy. Ai bước vào mà nhận ra nét sai thì đúng là người nhà.',
            'mon_nghiem|Anh em góp tiền mua được phiến đá, muốn dựng bia. Cãi nhau ba đêm rồi: khắc tên ai lên?',
            'me|Sổ của sư phụ có ba ngàn bốn trăm hai mươi mốt tên.',
            'mon_nghiem|Đá này chỉ chịu được hơn trăm. Ta hỏi khắp mỏ, tên nào còn có người nhớ thì ghi lại, được một trăm lẻ ba. Cầm lấy đục.'
        ], 'g:2:Khắc bia Thanh Vân dưới gầm cầu', [
            'narr|Ngươi viết than trước rồi mới đục. Mỗi cái tên có một người ngồi cạnh kể: anh này sợ sấm, cô kia nấu cơm hay khê.',
            'narr|Tên nào tìm về rồi thì tô son. Mười chín vệt đỏ trên mặt đá đầy than, trông như đốm lửa trong rừng.',
            'mon_nghiem|Đục tới hàng này thì ta phải hỏi. Trong chừng ấy tên, có người ta biết chắc là mất rồi.'
        ],
        ['Khắc cả hai lên cùng một mặt đá', 'mon_stone_all', ['mon_nghiem|Phải. Ở mỏ thì sống với chết cũng đào cạnh nhau.', 'narr|Lão tự tay đục mấy cái tên ấy, đục sâu hơn những tên khác một chút.'],
            'Chỉ khắc tên người còn sống', 'mon_stone_live', ['mon_nghiem|Vậy tên người mất để ta thuộc. Ta quen rồi.', 'narr|Lão lấy ống tay áo lau than đi, từng chữ một, miệng lẩm nhẩm theo.'], 'Trên đá còn vết than của những người đã mất.']],
        [13, 'Đồng Môn Ở Phe Bên Kia', 'mon_nghiem', 'dong_thien_mon', [
            'mon_nghiem|Thấy hàng giáo kia không? Người đứng thứ năm tên Đoàn Kính, sư đệ ở cùng phòng với ta.',
            'me|Người Thanh Vân mà gác cổng cho Thiên Đình?',
            'mon_nghiem|Hai trăm năm rồi. Cầm giáo thì khỏi xuống mỏ. Ta giận hắn một trăm năm, một trăm năm sau thì thôi.',
            'me|Vì sao thôi?',
            'mon_nghiem|Vì đêm nào đổi gác hắn cũng ném một cái bánh qua hàng rào mỏ. Chưa bao giờ nói là cho ai.',
            'mon_nghiem|Bốn tên đứng trước là lính Thiên Đình thật. Ngươi dọn chúng đi, chừa hắn ra. Ta có một câu muốn hỏi.'
        ], 'h:Thiên Binh Đông Môn:4', [
            'narr|Bốn kẻ ngã. Người thứ năm chĩa giáo ra, tay run tới mức mũi giáo vẽ thành vòng.',
            'narr|Rồi hắn đọc khẽ một câu tâm pháp vỡ lòng của Thanh Vân. Ngươi đọc nốt câu sau.',
            'mon_nghiem|Bánh của đệ nhạt lắm. Ba năm đầu ta cứ tưởng ai ném đá.',
            'narr|Đoàn Kính buông giáo, ngồi thụp xuống, khóc to như đứa trẻ bị bắt quả tang ăn vụng.',
            'mon_nghiem|Thôi, về. Trên bia còn một chỗ chưa tô son.'
        ]],
        [14, 'Môn Quy Trên Tiên Giới', 'mon_nghiem', 'lang_tieu', [
            'mon_nghiem|Ngươi xem đi. Giấy thơm, dấu vàng. Thiên Đình muốn phong Thanh Vân làm tiên tông, cấp đất, cấp đan.',
            'me|Đổi lấy gì?',
            'mon_nghiem|Một thứ rẻ lắm. Danh sách đệ tử, đủ tên, đủ tu vi, mỗi năm nộp một lần.',
            'mon_nghiem|Đám trẻ nhà mình mừng rơn. Có đứa đã hỏi áo tiên tông màu gì.',
            'me|Dưới kia, chưởng môn cũng phải nộp sổ lên Phi Thăng Đài. Sư phụ thà xé mất mấy trang.',
            'mon_nghiem|Vậy thì ngươi cầm bút. Ta mà viết thì thành chửi.'
        ], 'g:2:Soạn thư trả lời Lăng Tiêu', [
            'narr|Ngươi bỏ sáu tờ nháp. Tờ đầu lễ phép quá, tờ thứ ba có chữ "cút".',
            'narr|Tờ cuối cùng chỉ còn bốn chữ: "Chúng ta tự đếm."',
            'mon_nghiem|Sư tổ mà thấy chắc cười chết. ...Đan thì phải trả lại thật à?',
            'me|Trả. Sư huynh đừng nhìn nữa, nhìn nữa là đổi ý đấy.',
            'mon_nghiem|Ừ. Tối nay điểm danh thì đọc to lên một chút, cho trên điện cùng nghe.'
        ]],
        [15, 'Lễ Thu Đồ Đệ', 'mon_nghiem', 'dao_tri', ['mon_nghiem|Có đứa bé tiên nô sinh ra trong mỏ, bị bắt lên đây hái sen, hộ vệ chưa chịu thả. Chưa thấy phàm giới bao giờ mà nó cứ đòi vào Thanh Vân, hỏi dưới đó có suối thật không.'], 'h:Dao Trì Hộ Vệ:4', ['narr|Đứa bé dập đầu lạy về phía dưới chân. Không ai chê nó lạy sai hướng.']],
        [16, 'Ghế Trưởng Lão', 'mon_nghiem', 'nhan_giao', [
            'mon_nghiem|Đông người thì sinh chuyện. Có nhóm bảo Thanh Vân dưới kia là gốc cũ rồi, trên này phải lập chưởng môn.',
            'me|Họ định bầu ai?',
            'mon_nghiem|Nửa bầu ta, nửa bầu ngươi. Không nửa nào hỏi qua ta với ngươi cả.',
            'mon_nghiem|Ta xin Huyền Đô cho mượn cái sân này để cãi. Sân nhà người ta thì đỡ đập bàn.',
            'me|Sư huynh có muốn làm không?',
            'mon_nghiem|Ba trăm năm trước thì có. Giờ ta chỉ muốn ngủ mà không ai gõ cửa hỏi gạo để đâu.'
        ], 'g:2:Phân xử ở sân Nhân Giáo', [
            'narr|Cãi từ sáng tới tối. Có người khóc, có người đem cả chuyện bị phạt quét sân ba trăm năm trước ra kể tội.',
            'narr|Tới lúc khản hết cả tiếng, một bà sư tỷ già mới hỏi: "Thế dưới kia giờ ai làm chưởng môn?" Không ai biết. Cả sân quay sang ngươi.',
            'me|Tô Thanh Dao. Hôm đệ đi, tỷ ấy đang tự tay lợp lại mái đại điện.',
            'narr|Không ai nói gì một lúc. Người ở đây đều nhớ cái mái ấy dột chỗ nào.'
        ],
        ['Chưởng môn chỉ có một, ở dưới kia', 'mon_one_root', ['mon_nghiem|Tô Thanh Dao phải không? Ta chưa gặp mà phục rồi.', 'narr|Dưới tấm biển có thêm hàng chữ nhỏ: "Người trông hộ: Thôi Nghiêm."'],
            'Ai làm được việc thì cầm biển', 'mon_two_roof', ['mon_nghiem|Cũng được. Miễn là chữ trên biển không đổi.', 'narr|Từ đó mỗi năm một người cầm biển. Ai cũng xin trả sớm, vì biển thì nặng mà gạo thì phải tự lo.'], 'Tấm biển sai một nét dựng giữa sân, đợi ngươi nói một câu.']],
        [17, 'Câu Hỏi Của Quảng Thành', 'quang_thanh', 'xien_giao', ['quang_thanh|Xiển Giáo ta môn đồ vạn người, chưa ai quay lại đón sư huynh đệ rơi rớt. Thanh Vân các ngươi rảnh thế à?', 'me|Không rảnh. Chỉ là đếm thấy thiếu.'], 'h:Xiển Giáo Môn Nhân:4', ['quang_thanh|...Ta vừa sai người xuống đếm lại môn đồ của ta. Thiếu bảy trăm.']],
        [18, 'Tên Cuối Cùng Tô Son', 'mon_nghiem', 'da_bao', [
            'mon_nghiem|Một trăm lẻ ba cái tên, tô son được sáu mươi hai. Bốn mươi mốt người còn lại, ta tìm khắp ba mỏ rồi.',
            'mon_nghiem|Không thấy người. Chỉ thấy cuốc. Mặt trong cán cuốc họ khắc tên, chữ nhà mình dạy nên ta nhận ra.',
            'me|Sao sư huynh lại đem tới Đa Bảo Thị?',
            'mon_nghiem|Mỏ đóng, cuốc mỏ thành đồ cổ, người ta gom về đây bán. Ta chuộc lại từng cây. Cây cuối cùng Đa Bảo không lấy tiền.',
            'mon_nghiem|Sau chợ có khoảnh đất trống, nhìn được ra Thiên Hà. Đào đi. Hôm nay mình cầm cuốc cho họ một lần cho hẳn hoi.'
        ], 'g:3:Chôn bốn mươi mốt cây cuốc', [
            'narr|Bốn mươi mốt cái hố nhỏ. Hố nào ngươi cũng đào bằng chính cây cuốc sẽ nằm xuống đó.',
            'mon_nghiem|Cây này của Hà Tiểu Mãn. Ngắn hơn mấy cây kia một nắm tay. Lên đây năm mười chín tuổi.',
            'narr|Lão cầm hũ son ra, ngồi nhìn một lúc rồi cất đi. Thay vào đó, Đoàn Kính đặt lên mỗi nấm mộ một cái bánh nhạt.',
            'mon_nghiem|Một trăm lẻ ba dấu hỏi của sư phụ ngươi, trả xong rồi. Người thì có chỗ về, người thì có mộ.',
            'mon_nghiem|Ba ngàn cái còn lại thì phải đi hỏi kẻ giữ sổ. Việc ấy ta không theo nổi, ngươi đi.',
            { if: 'mon_stone_all', say: ['narr|Trên bia, bốn mươi mốt cái tên ấy được viền đen, vẫn đứng xen giữa những tên tô son. Không ai phải xếp riêng một góc.'] },
            { if: 'mon_stone_live', say: ['narr|Đêm ấy lão đọc thuộc lòng bốn mươi mốt cái tên chưa từng được khắc. Đọc xong, lão hỏi mượn ngươi cái đục.'] }
        ]],
        [19, 'Thư Của Chưởng Môn Tô', 'mon_nghiem', 'thanh_thi', [
            'mon_nghiem|Có đứa mới phi thăng giấu được thứ này trong đế giày. Nó đi khập khiễng suốt mấy cõi mà không chịu nói vì sao.',
            'narr|Một tờ giấy gấp tám, sờn hết mép. Nét chữ Tô Thanh Dao, chữ nào cũng như đang vội đi lợp mái.',
            'mon_nghiem|"Ở trên đó đã gặp được ai trong sổ chưa? Gặp người nào thì báo, ta xóa dấu hỏi sau tên người ấy."',
            'me|Còn gì nữa không?',
            'mon_nghiem|Còn một dòng cuối: "Ăn uống cho tử tế." Dòng này chắc không phải hỏi ta.',
            'me|Để đệ viết thư trả lời.'
        ], 'g:2:Viết thư về Thanh Vân', [
            'narr|Ngươi chép đủ sáu mươi hai cái tên đã về, bốn mươi mốt cái tên đã có mộ. Viết tới cuối thì chỉ còn mực cho chỗ ký.',
            'mon_nghiem|Thêm hộ ta một câu: Đoàn Kính nướng bánh vẫn nhạt.',
            'narr|Thư xong rồi mới nhớ ra chưa có ai cầm đi. Ở đây ngoài sáu vị Thánh thì chẳng có ai để nhờ.',
            'mon_nghiem|Thả vào ngọc giản, ta giữ. Ba trăm năm ta còn đợi được, cái thư này ăn thua gì.',
            'narr|Trong ngọc giản nghe tiếng lão cất thư vào ngực áo, vỗ vỗ hai cái. Từ hôm ấy ai hỏi lão đi đâu, lão đều bảo đang đi đưa thư.'
        ]],
        [20, 'Đồng Tử Xin Nhập Môn', 'dong_tu', 'bat_canh', ['dong_tu|Lão gia nhà ta bảo Thanh Vân các ngươi có trò "tỷ thí mà không ai chết". Dạy ta với!'], 'w:way_spar:Tỷ thí một trận trong sân (bảng Đạo lộ)', ['dong_tu|Ngã mà được đỡ dậy. Lạ thật. Ở đây ngã thì tự dậy.']],
        [21, 'Tông Môn Nhỏ Giữa Thánh Nhân', 'nu_oa', 'oa_hoang', ['nu_oa|Trên này sáu nhà đều lớn, con lại treo cái biển bé xíu. Con không định mở rộng sao?'], 'h:Xà Vệ Oa Hoàng:4', ['nu_oa|Bé mà không ai bỏ đi. Nhà ta to, mà con cái đi hết rồi.']],
        [22, 'Đêm Trước Đài Sen', 'mon_nghiem', 'linh_son', [
            'mon_nghiem|Sáu mươi hai người đang đứng ngoài cửa Thánh. Ta bảo ở nhà, không ai nghe.',
            'me|Đây là chuyện của Thánh Nhân. Các sư huynh lên thì được gì?',
            'mon_nghiem|Đoàn Kính nói thế này: lần trước trời đổi, bọn ta ở dưới hầm, chẳng được nhìn. Lần này muốn nhìn.',
            'mon_nghiem|Ai cũng hơn tuổi ngươi mà cứ gọi ngươi là tiểu sư đệ. Gọi riết, giờ mấy vị Thánh cũng gọi theo.',
            'me|Họ có sợ không?',
            'mon_nghiem|Sợ chứ. Có người run từ hôm qua. Nhưng run trong hàng thì đỡ hơn run một mình.',
            'mon_nghiem|Đường lên đài sen có đám tượng La Hán mắt đỏ, gọi không pho nào thưa. Dọn trước đi, kẻo hôm ấy vướng chân.'
        ], 'h:Tượng La Hán Sa Đọa:4', [
            'narr|Pho La Hán cuối cùng đổ xuống vẫn mỉm cười. Đoàn Kính nhờ ngươi vuốt mắt cho tượng, lẩm bẩm xin lỗi vì không biết pháp danh.',
            'mon_nghiem|Đoạn sau núi dốc. Tiểu sư đệ đi trước, các sư huynh giữ lưng.',
            'me|Lỡ đệ đi nhanh quá thì sao?',
            'mon_nghiem|Thì bọn ta chạy. Gùi đá mấy trăm năm, chân khỏe lắm.',
            'narr|Đêm đó ngoài cửa Thánh có sáu mươi hai người ngủ ngồi, tựa lưng vào nhau. Ngươi đếm hai lượt. Đủ.'
        ]],
        [23, 'Biển Gỗ Ở Cực Đạo', 'mon_nghiem', 'vo_cuong', [
            'mon_nghiem|Ở đây không có tông môn, chỉ có kẻ ăn và kẻ bị ăn. Buổi sáng ta treo biển lên, tới trưa đã có năm kẻ đứng nhìn.',
            'me|Họ muốn gì?',
            'mon_nghiem|Muốn biết sau cái biển có gì đáng cướp. Ta bảo có một nồi cháo với sáu mươi hai ông bà già. Họ không tin.',
            'mon_nghiem|Lữ Khách dặn: ở Cực Đạo, treo cái gì lên thì phải đánh được cho cái ấy. Đánh không nổi thì gỡ xuống.',
            'me|Sư huynh có gỡ không?',
            'mon_nghiem|Ta gỡ một lần rồi. Hồi mới vào mỏ, gỡ cái thẻ tên. Không gỡ nữa.'
        ], 'h:Cực Đạo Tán Tu:5', [
            'narr|Năm kẻ nằm dưới đất. Tấm biển bị chém một nhát, lệch đi nhưng chưa rơi.',
            'narr|Có người lạ đứng xem từ đầu tới cuối, hỏi biển này nghĩa là gì.',
            'mon_nghiem|Là chỗ có người đếm đầu ngươi mỗi tối. Thiếu thì đi tìm.',
            'narr|Người lạ hỏi lại: "Tìm thật à?" Rồi ngồi xuống cạnh nồi cháo. Tối ấy Thôi Nghiêm đếm thừa ra một, và không đuổi ai.',
            'mon_nghiem|Vết chém kia để nguyên. Người sau nhìn vào thì biết biển này đã có kẻ hỏi rồi.'
        ]],
        [24, 'Sư Huynh Kiếp Trước', 'mon_nghiem', 'luan_hoi', ['mon_nghiem|Trong biển này có kiếp trước của người ta. Ta thấy mình... là khôi lỗi thí luyện của Thanh Vân.'], 'h:Luân Hồi Sứ:5', ['mon_nghiem|Thảo nào hồi trẻ ta cứ thương mấy con khôi lỗi.']],
        [25, 'Khai Một Mảnh Sân', 'hoang_cong', 'khai_thien', ['hoang_cong|Hoang nguyên này đất chưa có tên. Các ngươi muốn khai thì khai, đừng đòi giấy tờ.'], 'h:Hư Không Thú:5', ['narr|Bậc đá đầu tiên được đặt xuống. Thôi Nghiêm đo rất kỹ, cho đúng bằng bậc đá Thanh Vân ở nhà.']],
        [26, 'Chín Ngàn Bậc', 'mon_nghiem', 'khai_thien', [
            'mon_nghiem|Khai Sơn Tượng bảo đất ở đây chưa có chủ, muốn xếp đá thì cứ xếp. Xếp mãi cũng đủ chín ngàn bậc.',
            'mon_nghiem|Bậc nào ta cũng đo bằng gang tay cho khớp bậc ở nhà. Bậc ba trăm mười thì ta ghè sứt một góc.',
            'me|Vì bậc ở nhà cũng sứt.',
            'mon_nghiem|Ngươi vấp ở đấy mấy lần?',
            'me|Hai lần. Lần sau còn bưng theo chậu nước rửa chân của trưởng lão.',
            'mon_nghiem|Ta ba lần. Leo thử đi. Bằng chân thôi, ai bay là ta biết.'
        ], 'g:3:Leo chín ngàn bậc bằng chân', [
            'narr|Tới bậc ba trăm mười, chân ngươi tự bước tránh sang trái. Phía sau có mấy chục người cùng phá lên cười.',
            'narr|Bậc thứ chín ngàn không dẫn tới đại điện nào. Chỉ có một cái sân trống, bốn bề gió.',
            'mon_nghiem|Bọn ta cãi nhau xem nên dựng gì ở đây, rồi để không. Ai leo tới nơi cũng chỉ muốn ngồi thôi mà.',
            'narr|Cạnh tường dựng một cây chổi cũ. Hỏi khắp lượt, không ai nhận là của mình.',
            'mon_nghiem|Lạ nhỉ. Hoang Nguyên làm gì có cây, vậy mà có người quét lá.'
        ]],
        [27, 'Thần Đình Đòi Danh Sách', 'mon_nghiem', 'than_dinh', ['mon_nghiem|Lại có kẻ đòi nộp danh sách. Lần này là Thiên Đạo.'], 'h:Đạo Vệ:5', ['mon_nghiem|Bốn chữ cũ thôi: "Chúng ta tự đếm."']],
        [28, 'Bữa Cơm Đủ Mặt', 'mon_nghiem', 'vo_cuong', [
            'mon_nghiem|Sáu mươi hai người cũ, hơn bốn trăm người mới. Lần đầu có mặt đủ. Lữ Khách phải kê bàn ra tận mép trời.',
            'mon_nghiem|Thư tới nơi rồi đấy. Chưởng môn Tô gửi trả lên một hũ dưa, mặn tới mức ba đứa ứa nước mắt.',
            'me|Tỷ ấy làm gì cũng mặn.',
            'mon_nghiem|Bọn trẻ biết ngươi sắp gặp Đạo Tổ. Có đứa hỏi ta Đạo Tổ to chừng nào.',
            'me|Sư huynh trả lời sao?',
            'mon_nghiem|Ta bảo chắc cũng chỉ là một ông già thức đêm. Nó yên tâm hẳn. Thôi, ăn đã.'
        ], 'g:2:Ngồi ăn hết bữa cơm', [
            'narr|Ăn xong, theo lệ, có người đứng lên điểm danh. Đọc to, chậm, đủ tên từng người.',
            'narr|Đoàn Kính: có. Người lạ ở Cực Đạo hôm nọ: có. Đứa giấu thư trong đế giày: có.',
            'narr|Đọc tới tên ngươi thì cả sân cùng đáp: "Có."',
            'mon_nghiem|Mai ngươi vắng thì bọn ta vẫn đáp thế. Cho nên cứ đi đi, đừng ngoái lại.',
            { if: 'mon_one_root', say: ['mon_nghiem|À, dưới kia còn một người chưa điểm. ...Chưởng môn Tô? Có! Ta thưa hộ.'] },
            { if: 'mon_two_roof', say: ['narr|Năm nay tới lượt Đoàn Kính cầm biển. Hắn ôm biển ngủ gật, nước dưa nhỏ lên đúng cái nét sai.'] }
        ]],
        [29, 'Đệ Tử Của Hư Vô', 'vong_ky', 'dao_gia_am', ['vong_ky|Mọi Đạo Giả đều quên thầy mình là ai. Còn ngươi vẫn nhớ. Nặng không?', 'me|Nặng thì mới biết mình đang mang.'], 'g:3:Kể cho Đạo Giả nghe về Thanh Vân', ['vong_ky|Ta vừa nhớ ra một cái tên. Để ta giữ thêm một lúc.']],
        [30, 'Mầm Tùng Dưới Cổ Thụ', 'narr', 'co_thu', ['narr|Thôi Nghiêm gửi lên một quả tùng, từ cây tùng già trước mộ chưởng môn.'], 'g:3:Trồng quả tùng dưới Hồng Mông Cổ Thụ', ['narr|Cổ Thụ nghiêng cành nhường nắng. Nó có trước mọi tông môn, mà vẫn biết nhường.']],
        [31, 'Điểm Danh', 'narr', 'truong_ha', [
            'narr|Bên Trường Hà không có ai. Theo thói quen, trước khi ngủ ngươi vẫn đếm đầu người.',
            'narr|"Một," ngươi nói. Nước chảy. Không có ai đếm tiếp.',
            'narr|Trong ngực áo còn mảnh giấy Thôi Nghiêm nhét cho lúc chia tay. Lão dặn: tới chỗ nào vắng quá thì hẵng mở.',
            'narr|Giấy chép một trăm lẻ ba cái tên. Dưới cùng có một dòng: "Đọc to lên. Đừng lười như Chu Lâm."',
            'me|...Sư huynh đoán trước được cả chỗ này.'
        ], 'g:3:Đọc lại một trăm lẻ ba cái tên', [
            'narr|Chu Lâm, trèo mái ngủ trưa. Hà Tiểu Mãn, cuốc ngắn hơn người ta một nắm tay. Đoàn Kính, bánh nhạt.',
            'narr|Ngươi đọc chậm, tên nào cũng đợi một nhịp cho người ta kịp thưa.',
            'narr|Đọc tới tên cuối, mặt sông gợn lên một vòng, như có người đáp.',
            'me|Đủ.',
            'narr|Ngươi gấp tờ giấy lại. Đêm ấy, lần đầu từ khi tới đây, ngươi ngủ một mạch tới sáng.'
        ]]
    ],
    an: [
        [9, 'Động Phủ Trên Trời', 'an_hac', '@', [
            'narr|Có tiếng gõ mỏ vào đá. Hạc Câm đứng đó, lông xơ xác, cổ vẫn đeo chìa khóa động.',
            'narr|Nó đã bay thẳng vào cột sáng theo ngươi. Cột sáng kéo người thì quen, chưa biết phải từ chối một con hạc thế nào.',
            'narr|Sau lưng nó, Mạnh Tiểu Đông với Quế Nương còn ôm chặt hai chân hạc, mặt xanh như tàu lá.',
            'an_que|Tiên trưởng quên khóa sổ gạo. Tôi định đưa sổ rồi về ngay. Mà hình như ở đây không có đường về.',
            'an_dong|Ta có định đi đâu! Ta chỉ giữ chân hạc cho bà ấy khỏi ngã thôi!',
            'me|Vậy ai trông núi?',
            'an_que|Cô Tô trông. Cô ấy bảo đã trông tiên trưởng bấy nhiêu năm rồi, trông thêm hòn đá có gì khó. ...Thôi, chọn chỗ mà ngồi đi, để tôi xem đất.'
        ], 'w:way_home:Dựng động phủ ở Tiên Giới (bảng Đạo lộ)', [
            'an_dong|Chỗ này được. Từ cửa chạy ra giếng hết nửa nén hương, ta đo rồi.',
            'an_que|Đất gầy quá. Phải ba mùa mới ra được củ tử tế.',
            'narr|Hạc Câm tháo chìa khóa trên cổ, treo lên cái đinh cạnh cửa, y như hồi còn ở nhà.',
            'an_dong|Sư huynh cứ ngồi đi. Đường xá trên này để ta học.',
            'narr|Từ nay ở Tiên Giới, ngươi lại sai được người đi thay.'
        ]],
        [10, 'Hàng Xóm Ồn Ào', 'an_que', '@', ['an_que|Tiên trưởng, Tán Tiên Minh họp ngay sau vách nhà mình. Họ bàn chuyện đánh Thiên Đình mà nói to như bán cá.'], 'w:way_shadow:Thắng một bóng trong thần thức', ['narr|Từ hôm ấy, mỗi lần họp Tán Tiên Minh thấy trên bàn có sẵn một mảnh giấy ghi chỗ sai trong kế hoạch. Không ai biết của ai.']],
        [11, 'Cái Chiếu Thứ Năm', 'an_que', '@', [
            'an_que|Hôm Hạc cõng con bé Trầm Ngư ở Hạ Thủy về, tôi trải thêm cái chiếu thứ năm. Tới giờ chiếu vẫn phẳng nguyên.',
            'me|Nó không ngủ à?',
            'an_que|Nó ngồi tựa vách, ôm kiếm, mắt mở trừng trừng. Tôi hỏi sợ gì, nó bảo: ngủ thì không nghe thấy.',
            'narr|Không nghe thấy cái gì, bà không kể. Ngươi cũng không hỏi. Đêm Hạ Thủy cháy, chính ngươi đã nghe thấy.',
            'an_que|Tiên trưởng ra ngồi với nó đi. Việc ngồi thì nhà này có ai bằng tiên trưởng.'
        ], 'g:2:Ngồi cùng Trầm Ngư tới khi nó ngủ', [
            'narr|Ngươi ngồi xuống, cách nó một cái chiếu. Nó liếc sang, rồi dịch thanh kiếm qua bên kia cho có chỗ.',
            'narr|Canh hai, canh ba. Không ai nói câu nào. Hạc Câm đứng ngoài cửa, đổi chân bốn lần.',
            'narr|Gần sáng nó mới gục xuống. Trong mơ nó hỏi đúng một câu, giọng rất nhỏ: "Có ai không?"'
        ],
        ['Đáp: "Có"', 'an_night_yes', ['narr|Nó không thức dậy. Nhưng tay nó buông chuôi kiếm.', 'narr|Câu trả lời ấy muộn mất mấy đêm, ngươi biết. Ngươi vẫn nói lại lần nữa, to hơn.'],
            'Đắp thêm chăn', 'an_night_quiet', ['narr|Sáng ra tấm chăn được gấp vuông vắn, đặt lại chỗ cũ.', 'an_que|Gấp phẳng thế này là gấp để trả. Nó vẫn nghĩ mình ở nhờ.'], 'Con bé vẫn nhắm mắt, tay vẫn nắm chuôi kiếm.']],
        [12, 'Người Bị Thương Trước Cửa', 'an_dong', '@', ['an_dong|Có người ngất ngoài cửa. Là thiên binh đào ngũ. Truy binh cách đây nửa canh giờ.'], 'w:way_teach:Giảng đạo như thường, để truy binh đi qua', ['narr|Truy binh nhìn vào, chỉ thấy một ông thầy đang giảng cho một con hạc. Họ xin lỗi rồi đi.']],
        [13, 'Khách Mời Không Tới', 'an_hac', '@', ['narr|Hạc Câm mang về mười một tấm thiệp: Lăng Tiêu, sáu giáo phái, bốn nhà yêu tộc. Ai cũng muốn xem mặt kẻ đã đánh ngã Cự Linh ngay trước cửa nhà mình.'], 'w:way_sat:Ngồi yên tới bậc +48%', ['narr|Ngươi trả lời cả mười một tấm bằng một câu: "Cảm ơn, đang ngủ." Danh tiếng của ngươi từ đó tăng gấp ba.']],
        [14, 'Tiên Quan Tới Đo Đất', 'an_que', '@', [
            'an_que|Tiên trưởng, có ông tiên quan vác thước tới đo đất. Ông ấy bảo động này không có trong sổ.',
            'me|Không có thì thôi.',
            'an_que|Không thôi được. Không có trong sổ thì phải nộp thuế từ ngày trời sinh ra tới giờ. Tôi nhẩm rồi, bán cả nhà cũng chưa đủ số lẻ.',
            'an_dong|Hay để ta chạy vòng quanh cho ông ấy chóng mặt?',
            'an_que|Ông ấy đo tới luống sâm rồi. Tiên trưởng nghĩ nhanh lên, nghĩ cái gì dữ dữ một chút.'
        ], 'w:way_shadow:Nhắm mắt nghĩ xem phải nói gì, thắng một bóng', [
            'narr|Vừa thắng xong một cái bóng, trong mắt ngươi còn sót lại chút kiếm quang. Ngươi mở mắt nhìn ông ta một cái.',
            'narr|Ông ta đứng im rất lâu. Cây thước trong tay tự gãy làm ba.',
            'narr|Rồi ông ta mở sổ, viết rất nắn nót: "Chỗ này là vực. Không có người."',
            'an_que|Vực thì vực. Ít ra vực không phải nộp thuế.'
        ],
        ['Để ông ta đi', 'an_tax_go', ['an_que|Ông ấy đi mà quên cả thước. Tôi cắm làm giàn mướp rồi.', 'an_dong|Ông ấy chạy cũng nhanh đấy. Thua ta nửa nén hương thôi.'],
            'Mời ông ta ở lại uống trà sâm', 'an_tax_tea', ['narr|Ông ta uống ba chén, kể tội cấp trên hết cả buổi chiều.', 'narr|Về sau, tin từ Lăng Tiêu tới chỗ ngươi còn nhanh hơn tới Tán Tiên Minh.'], 'Tiên quan ôm ba mẩu thước, chưa biết nên đi hay nên lạy.']],
        [15, 'Đôi Dép Mới', 'an_que', '@', [
            'an_que|Đôi dép cũ đứt quai hôm ở Nam Thiên Môn rồi. Tôi bện đôi khác, đế dày gấp rưỡi.',
            'me|Ta có định đi đâu nữa đâu.',
            'an_que|Tiên trưởng nói câu ấy từ hồi ở Thanh Vân. Tính ra tôi bện bốn đôi rồi.',
            'narr|Trên chạn vẫn còn bộ bát đũa của Trầm Ngư. Từ hôm nàng quay lưng ở cổng trời, ngày nào Quế Nương cũng rửa, dù chẳng ai ăn.',
            'an_dong|Sư huynh, hôm đó huynh giữ tay ta lại. Nếu không giữ thì ta có đuổi kịp nó không?',
            'me|...Kịp.',
            'an_dong|Ta cũng nghĩ thế. Thôi, sư huynh ngồi đi.'
        ], 'w:way_sat:Ngồi yên tới bậc +36%', [
            'narr|Lần này ngồi xuống khó hơn mọi lần. Lòng bàn tay cứ nhớ mãi cái cổ tay mình đã giữ.',
            'narr|Lúc mở mắt ra, trời đã sang mùa. Đôi dép mới vẫn nằm cạnh cửa, mũi quay vào trong.',
            'narr|Hạc Câm nhìn đôi dép, nhìn ngươi, rồi dùng mỏ xoay từng chiếc cho mũi quay ra ngoài.',
            'an_que|Đấy. Con hạc nó còn biết.'
        ]],
        [16, 'Hiệp Hội Những Kẻ Không Ra Cửa', 'an_hac', '@', ['narr|Có ba lá thư tới cùng ngày, từ ba cõi khác nhau, cùng một câu hỏi: "Ngươi cũng ngồi à? Ngồi thế nào cho khỏi đau lưng?"'], 'g:2:Viết trả lời thật dài', ['narr|Thế là có một hội bốn người chưa từng gặp mặt. Họp hằng năm bằng thư. Biên bản đều ghi: "Vắng đủ."']],
        [17, 'Bốn Trăm Năm Của Người Khác', 'an_que', '@', ['an_que|Có một đứa bé leo lên xin ngồi cạnh tiên trưởng. Nó bảo ở ngoài đời đau lắm, nó muốn hóa đá.'], 'w:way_teach:Giảng cho nó một buổi', ['narr|Ngươi kể cho nó nghe về Cố Trường Miên. Kể tới chỗ tiếng ồn thì nó đứng dậy, bảo để cháu ra xem ngoài kia có ồn không.']],
        [18, 'Khách Từ Tử Tiêu Cung', 'an_dong', '@', [
            'an_dong|Sư huynh, ngoài cửa có ông lão áo bạc màu, bảo là người coi cửa ở Tử Tiêu Cung. Ông ấy xin ngồi nhờ một lát.',
            'me|Trên Thánh Giới thiếu chỗ ngồi à?',
            'an_dong|Ta cũng hỏi thế. Ông ấy bảo trên đó toàn chỗ ngồi, chỉ có mình ông ấy được gọi lên để đứng.',
            'narr|Ông lão bước vào, không nhìn quanh. Ông nhận ra ngay chỗ nào trong nhà hay có người ngồi, và chọn chỗ bên cạnh.',
            'an_que|Khách uống trà sâm không? Sâm nhà tôi mọc trên đất gầy, hơi đắng.',
            'narr|Ông đỡ chén bằng cả hai tay, như người lâu lắm rồi mới được ai mời.'
        ], 'g:3:Ngồi cùng khách, không ai nói câu nào', [
            'narr|Ba ngày. Không ai nói câu nào. Quế Nương thay trà chín lần, lần nào cũng đi nhón chân.',
            'narr|Sang ngày thứ tư ông lão mới mở miệng: "Ở chỗ ta ai cũng ngồi, mà không ai yên."',
            'narr|"Cuối hàng có một người ngồi lâu tới mức bụi phủ kín vai. Ta quét quanh ông ấy mấy vạn năm, chưa dám hỏi tên."',
            'me|Sao lão không hỏi?',
            'narr|"Sợ ông ấy trả lời." Ông phủi áo đứng dậy, để lại chén trà còn ấm. "Ngươi mà có lên, thì hỏi hộ ta."'
        ]],
        [19, 'Ghế Thứ Bảy Bỏ Trống', 'an_hac', '@', [
            'narr|Thánh Giới để cho ngươi ghế thứ bảy. Sau buổi đầu, họp thêm ba lần nữa, ghế vẫn trống.',
            'narr|Lần thứ tư họ đặt lên đó một con hạc gỗ cho đỡ trơ. Nghe nói mắt nó tạc rất ngoan.',
            'narr|Hạc Câm nghe kể xong thì bỏ dở nửa bát cơm. Cả đời nó chưa bỏ dở bát nào.',
            'an_dong|Nó ghen đấy, sư huynh.',
            'an_que|Chuyện ghế để sau. Thánh Giới chỉ nhận Thánh, cả nhà phải ngủ nhờ ngoài cửa. Tiên trưởng chọn chỗ dựng nhà ngoài ấy đi, đừng chọn chỗ dốc.'
        ], 'w:way_home:Dựng động phủ ở Thánh Giới (bảng Đạo lộ)', [
            'an_que|Đất ở đây lạ thật, cắm cuốc xuống là nghe mùi thuốc. Sâm chắc lớn nhanh lắm.',
            'narr|Nhà dựng xong thì không thấy Hạc Câm đâu nữa.',
            'narr|Nó đã bay tới Tử Tiêu Cung, hất con hạc gỗ xuống, xoay ba vòng trên ghế thứ bảy cho êm chỗ, rồi nằm.',
            'narr|Sáu vị Thánh nhìn nhau, không ai dám đuổi. Sổ họp buổi ấy ghi: "Đủ bảy vị."',
            'an_dong|Thế là nhà mình có người đi họp rồi!'
        ]],
        [20, 'Cánh Cửa Của Nữ Oa', 'an_que', '@', ['an_que|Nữ Oa nương nương gửi đất nặn, bảo tiên trưởng ngồi mãi thì nặn hộ bà mấy cái tượng.'], 'g:3:Nặn một tượng người đang đứng dậy', ['narr|Tượng ấy giờ đứng ở cửa Oa Hoàng Cung. Năm vị Thánh kia khen dáng đẹp, chỉ ngươi biết đó là Cố Trường Miên.']],
        [21, 'Học Trò Đi Dạy', 'an_dong', '@', ['an_dong|Sư huynh, người ta mời ta đi giảng. Ta! Kẻ trốn việc gánh nước! Ta giảng cái gì bây giờ?'], 'w:way_teach:Giảng cho hắn bài về cách giảng', ['an_dong|Ta giảng bài "Chạy đúng lúc". Họ ghi chép hết cả!']],
        [22, 'Chống Dột', 'an_que', '@', [
            'an_que|Dạo này trời kêu răng rắc. Đêm qua có mảnh gì đen đen rơi trúng vại dưa, tôi nhặt lên thì nó tan mất.',
            'narr|Sáu vị Thánh cũng lạ. Cứ rủ nhau sang sân nhà ngươi ngồi, rồi ngửa cổ nhìn nóc, hỏi thì không nói.',
            'an_que|Ông nào cũng khen mái nhà đẹp. Mái tôi lợp bằng rơm, đẹp ở chỗ nào?',
            'an_dong|Nữ Oa nương nương còn nhìn cái cột nhà mình một lúc, xong thở dài.',
            'an_que|Tôi không hỏi nữa. Tôi thấy phải lợp lại cho dày. Ai ngồi không thì xắn tay áo lên.'
        ], 'g:2:Lợp mái cùng cả nhà', [
            'narr|Thông Thiên giữ thang, giữ được một lúc thì trèo lên thang. Nữ Oa trát vữa. Nguyên Thủy bắt tháo ra làm lại vì lệch nửa ngón tay.',
            'narr|Chuẩn Đề xin một nắm rơm lấy duyên. Quế Nương bảo xin thì phải lợp, thế là ông cũng lợp.',
            'narr|Mái mới đẹp chưa từng thấy. Ai đứng dưới cũng biết nó sẽ thủng, và không ai nói ra.',
            'an_dong|Ta đo rồi, thủng chỗ này thì rơi đúng vại dưa. Để ta dời cái vại.',
            'an_que|Thủng thì lại lợp. Tôi để dành rơm rồi.'
        ]],
        [23, 'Động Phủ Giữa Phế Tích', 'an_que', '@', [
            'an_que|Ở Cực Đạo này ai cũng cướp của nhau. Thế mà tôi trồng được ba luống rồi, chưa ai dám nhổ.',
            'me|Vì sao?',
            'an_que|Họ tưởng là bẫy. Ở đây có ai trồng cái gì xuống rồi ngồi đợi đâu. Hôm qua hai ông nằm rình cả đêm xem bẫy đặt chỗ nào.',
            'an_dong|Ta ra bảo chỉ là sâm thôi. Họ gật gù khen câu ấy cao thâm, rồi lùi ra thêm ba dặm.',
            'an_que|Quán trọ tính tiền theo đêm, mà tiên trưởng ngồi thì tính theo năm. Dựng nhà đi thôi.'
        ], 'w:way_home:Dựng động phủ ở Ngoại Vực (bảng Đạo lộ)', [
            'narr|Nhà dựng xong ba hôm thì có kẻ trèo rào. Hắn đứng giữa luống sâm, mặt hốc hác, hỏi xin một củ cho con.',
            'an_que|Xin thì phải xin từ cổng. Trèo thế kia giẫm chết cả mầm của tôi.',
            'narr|Mắng xong bà nhổ cho hắn hai củ, rồi bắt ngồi nghe giảng hết buổi, vì trông hắn lâu lắm rồi không được ngồi.',
            'an_dong|Hắn ngủ luôn giữa bài, sư huynh ạ. Dao rơi khỏi tay áo mà không hay.',
            'narr|Sáng ra hàng rào đã được vá, chắc hơn trước. Hai hôm sau lại có người tới. Người này gõ cửa.'
        ]],
        [24, 'Biển Kiếp Trước Dâng Tới Cửa', 'an_hac', '@', ['narr|Nước Luân Hồi Hải dâng tới ngưỡng cửa. Trong nước có vô số ngươi, kẻ nào cũng ngồi, mà ngồi quay lưng vào nhau.'], 'g:3:Mời từng kẻ một lên hiên ngồi cùng', ['narr|Kẻ cuối cùng hỏi: "Ngồi thế này có phải là trốn không?" Ngươi đáp: "Đứng dậy được thì không phải."']],
        [25, 'Tâm Ma Thua Vì Buồn Ngủ', 'an_dong', '@', ['an_dong|Sư huynh cãi nhau với ai trong đó suốt đêm vậy?'], 'w:way_shadow:Thắng một bóng trong thần thức', ['narr|Một con tâm ma nhỏ tới trước dọn đường. Nó nói mọi điều độc địa nó biết, nói suốt đêm. Ngươi nghe hết. Gần sáng nó khàn giọng, xin một chén nước.']],
        [26, 'Thêm Một Chỗ', 'an_que', '@', [
            'an_que|Khoảng trời của tiên trưởng thì tôi đan chiếu cho đây. Phải biết mấy người thì mới cắt cói được.',
            'an_dong|Sư huynh, bà Quế, ta, Trầm Ngư. Bốn người, một hạc.',
            'an_que|Còn cô Tô ở dưới kia, thế là năm. Với ông Bạch quét sân nữa.',
            'me|Sư tỷ có lên đây bao giờ đâu.',
            'an_que|Không lên thì cũng phải có chỗ. Bao nhiêu năm cô ấy vẫn để phần cơm cho tiên trưởng, tiên trưởng có ngồi đó đâu.',
            'narr|Trầm Ngư đứng ngoài mép chiếu, ôm kiếm, không xin chỗ nào. Nàng như đang đợi xem có ai bảo mình đi không.',
            'an_que|Tiên trưởng ngồi thử từng góc đi. Chỗ nào cộm thì tôi tháo ra đan lại.'
        ], 'g:3:Ngồi thử từng góc chiếu', [
            'narr|Góc đông cộm. Góc tây gió. Góc nam thì Hạc Câm đã nằm rồi, nhất định không xê ra.',
            'me|Rộng thêm một chỗ nữa đi.',
            'an_que|Cho ai?',
            'me|Cho người chưa tới.',
            'narr|Bà không hỏi thêm, tháo mép chiếu đan tiếp. Trầm Ngư nhìn một lúc, rồi ngồi xuống giữ hộ bà đầu sợi.',
            { if: 'an_night_yes', say: ['narr|Đêm ấy nàng ngủ ở góc tây, chỗ có gió. Kiếm dựa vào vách. Trong mơ không hỏi câu nào nữa.'] },
            { if: 'an_night_quiet', say: ['narr|Đêm ấy có người đắp chăn cho nàng. Sáng ra tấm chăn nhàu một đống, chẳng ai gấp. Quế Nương nhìn, cười mãi.'] }
        ]],
        [27, 'Thiên Đạo Tìm Không Ra', 'an_hac', '@', [
            'narr|Thám tử của Thiên Đạo đi ngang cửa ba lần. Lần nào cũng dừng, giở sổ, gãi đầu, rồi đi.',
            'narr|Sổ của hắn chép lại từ một cuốn sổ đất rất cũ ở Tiên Giới. Chỗ ngươi ở, trong ấy ghi: "Vực. Không có người."',
            'an_dong|Vực gì mà có khói bếp? Sư huynh ơi, ông ấy mà ngửi thấy mùi cháo là hỏng.',
            'an_que|Thì hôm nay ăn nguội.',
            'narr|Hạc Câm ra đứng chắn trước ống khói, dang cánh, nghiêm trang như một bức bình phong.',
            'me|Để ta ngồi. Cả nhà đừng thở mạnh.'
        ], 'w:way_sat:Ngồi yên, đừng thở mạnh (bậc +48%)', [
            'narr|Lần thứ tư thám tử dừng hẳn lại. Hắn đứng sát cửa sổ, gần tới mức ngươi nghe thấy bụng hắn réo.',
            'narr|Hắn không vào. Hắn đặt lên bậu cửa một mảnh giấy, chặn bằng hòn sỏi, rồi đi rất nhanh.',
            'narr|"Bao nhiêu năm ta chỉ đi đếm người khác ngồi. Ta cũng muốn ngồi. Xin chỉ cách trốn."',
            'an_que|Khổ thân. Để tôi hâm lại nồi cháo, mai đặt ra bậu cửa.',
            { if: 'an_tax_tea', say: ['an_dong|Khoan, nét chữ này... giống ông tiên quan đo đất ngồi uống ba chén trà hồi nào ấy nhỉ?'] },
            { if: 'an_tax_go', say: ['narr|Mặt sau tờ giấy kẻ sẵn từng ô đo đất. Mạnh Tiểu Đông nhìn ra giàn mướp, chỗ cắm ba mẩu thước năm nào, rồi gãi đầu.'] }
        ]],
        [28, 'Bữa Cơm Có Bốn Người Một Hạc', 'an_dong', '@', ['an_dong|Sư huynh sắp đi gặp Đạo Tổ. Lần này sư huynh tự đi. Vậy... tối nay ta nấu.'], 'g:2:Ăn hết nồi cơm cháy', ['an_que|Tiên trưởng xuất quan bao nhiêu lần rồi nhỉ?', 'me|Mỗi lần có người gọi.', 'narr|Hạc Câm há mỏ. Lần này cả bốn người đều nghe rõ nó nói gì.']],
        [29, 'Am Cỏ Có Người Ngồi Trước', 'vong_ky', '@', [
            'vong_ky|Am này Đạo Giả nào cũng ngồi được. Nhưng ngươi vừa ngồi xuống thì cả am im hẳn. Ngươi luyện công pháp gì?',
            'me|Công pháp trông núi.',
            'vong_ky|Ở đây làm gì có núi. Không trên, không dưới, muốn dựng một cái dốc cũng không biết dốc về đâu.',
            'an_dong|Bà ơi, thế ra giếng thì đi lối nào ạ?',
            'vong_ky|...Ta ở đây từ trước khi có trời đất, giờ mới có người hỏi câu ấy.',
            'an_que|Không có đất thì tôi mang theo một bao đây. Tiên trưởng bảo rải chỗ nào thì chỗ ấy thành nhà.'
        ], 'w:way_home:Dựng động phủ ở Hỗn Độn (bảng Đạo lộ)', [
            'narr|Quế Nương rải đất thành một ô bằng năm cái chiếu. Hỗn Độn dạt ra quanh nó, ngơ ngác như nước gặp hòn đảo đầu tiên.',
            'vong_ky|Dựng nhà ở nơi không có gì. Rồi ngươi trông cái gì?',
            'me|Trông xem có ai gọi không.',
            'vong_ky|Ở đây có ai gọi bao giờ đâu.',
            'narr|Nói xong bà nghiêng tai, nghe rất lâu, như chợt nhớ ra từng có người gọi mình, và mình đã bảo đợi một lát.'
        ]],
        [30, 'Rễ Của Hồng Mông', 'an_que', '@', [
            'an_que|Tiên trưởng, sâm trồng dưới gốc cây này một đêm lớn bằng cái nhà. Tôi không dám nhổ, tôi chỉ dám chào nó.',
            'me|Bà mệt à?',
            'an_que|Mệt thì không. Có điều lưng tôi cúi mãi quen rồi, giờ đứng thẳng lên lại thấy thiếu thiếu.',
            'an_que|Tôi trồng cây cả đời mà chưa lần nào ngồi xem nó lớn. Lúc nào cũng vội cuốc luống sau.',
            'an_que|Tôi già rồi. Tôi muốn ngồi đây trông nó. Tiên trưởng ngồi với tôi một lát được không?'
        ], 'g:3:Ngồi trông vườn cùng Quế Nương', [
            'narr|Bà ngồi xuống cạnh ngươi, lần đầu không cầm cuốc. Hai bàn tay cứ tìm việc, rồi thôi, nằm yên trên gối.',
            'an_que|Thì ra ngồi yên là thế này. Ồn thật.',
            'me|Bà nghe thấy gì?',
            'an_que|Nghe thấy hết. Thằng Đông lại làm cháy nồi. Con bé Trầm Ngư mắng nó mà không giận. Hạc đang ăn vụng.',
            'narr|Ở đây cách nhà không biết bao nhiêu tầng trời, ngươi chẳng nghe thấy gì cả. Ngươi bảo bà kể tiếp đi.'
        ]],
        [31, 'Người Trông Đạo', 'an_dong', '@', ['an_dong|Sư huynh, hết đường rồi. Phía trước là Chung Nguyên Đài. Có cái ghế trống.', 'me|Ghế đó để ai ngồi?', 'an_dong|Người ta bảo để kẻ trông coi hết thảy. Sư huynh... hợp quá còn gì.'], 'g:3:Nhìn cái ghế thật lâu', ['narr|Ngươi nhớ tảng đá hình người, nhớ một đêm lửa cháy. Ngồi hay đứng, từ đầu tới giờ vẫn là câu hỏi ấy.']]
    ],
    sat: [
        [9, 'Chuỗi Tiền Trong Mỏ', 'tien_lai', 'tien_khoang', [
            'tien_lai|Con đeo cái gì ở cổ tay đấy? Tiền đồng phàm giới à? Đốc công tưởng là bùa nên không dám gỡ.',
            'me|Phiếu đặt hàng. Hai mươi hai người đặt, mỗi người một đồng.',
            'tien_lai|Đặt mua cái gì mà rẻ thế?',
            'me|Đầu của kẻ cầm sổ phi thăng.',
            'narr|Lão ngó trước ngó sau, kéo ngươi vào sau đống đá. Tay lão run, mà mắt thì sáng hẳn lên.',
            'tien_lai|Nói nhỏ thôi! ...Đám khoáng thi lại bò lên kìa. Con dọn chúng đi, chuỗi tiền để lão giữ cho khỏi rơi.'
        ], 'h:Khoáng Thi:3', [
            'narr|Lão trả lại chuỗi tiền. Đồng nào cũng được lau sạch bụi mỏ, kể cả mặt sau.',
            'tien_lai|Lão muốn góp. Mà lão làm gì có tiền. Ở đây trả công bằng cách hôm ấy không đánh.',
            'me|Không cần đâu.',
            'tien_lai|Cần chứ! Không góp thì sau này kể lại, lão chỉ là người đứng xem. Lão góp tên lão vậy. Khi nào nhớ ra, lão đưa.',
            'me|Ghi nợ một cái tên. Được.'
        ]],
        [10, 'Bảng Đen Ở Tiên Giới', 'hac_chu', 'hac_thi', [
            'hac_chu|Chợ của ta có đủ thứ, thiếu mỗi cái bảng. Ngươi muốn treo thì treo. Ta lấy một phần mười.',
            'me|Luật của ta: phiếu phải ghi lý do. Lý do sai thì người đặt trả thay.',
            'hac_chu|Thế mà cũng gọi là chợ đen à? Khách của ta giấu cả tên mình, ngươi lại bắt họ ngồi kể chuyện.',
            'hac_chu|Nói trước: chỗ ngươi định treo là chỗ bọn cướp chia của. Bốn đứa đang ngồi đó.',
            'me|Có ai đặt phiếu chúng không?',
            'hac_chu|Ta đặt. Lý do: cướp hàng của ta, cướp xong còn chê hàng xấu.'
        ], 'h:Kẻ Cướp Hắc Thị:4', [
            'narr|Bốn kẻ cướp bị trói chung một dây, ngồi ngay dưới tấm bảng mới, làm khách xem đầu tiên.',
            'hac_chu|Ba hôm nay người ta ghi lý do dài cả trang. Có người ngồi viết từ chập tối tới sáng.',
            'narr|Viết xong, chính người ấy lại gỡ giấy xuống, gấp cất vào ngực áo, bảo thôi, nói ra được rồi thì không giận nữa.',
            'hac_chu|Mười phiếu thì bảy phiếu bị gỡ. Bảng này làm ta lỗ vốn, ngươi có biết không?',
            'hac_chu|...Cứ để đấy. Ta cũng đang viết dở một tờ.'
        ]],
        [11, 'Đao Phủ Đi Lạc', 'dan_u_minh', 'u_minh', [
            'dan_u_minh|Ngươi là kẻ đeo tiền đồng? Dưới này có lão hồn già cứ hỏi ngươi suốt. Lão mài rìu ồn quá, cả ngục mất ngủ.',
            'narr|Trong góc tối có người ngồi mài một lưỡi rìu không còn cán. Ngươi nhận ra cái lưng trước khi nhận ra mặt.',
            'sat_doan|Tới rồi à. Cao hơn trước. Rút đao vai còn nhấc lên không?',
            'me|Lão chết bao giờ?',
            'sat_doan|Mùa đông. Ngủ thôi, nhạt lắm. Yến Nhi đắp cho ta cái chăn của nó.',
            'sat_doan|Ta xếp hàng đợi án. Bốn mươi năm chặt đầu, ai dưới tay ta cũng có án. Tới lượt ta thì sổ mất trang.',
            'sat_doan|Đằng kia có mấy kẻ mắt đỏ, cũng mất án, đợi lâu quá hóa điên. Ngươi dẹp hộ đi. Ta già rồi, rìu lại cụt.'
        ], 'h:Đọa Tiên:4', [
            'narr|Ngươi xé mặt sau một tấm phiếu cũ, mài mực bằng nước ngục, ngồi viết án cho lão.',
            'sat_doan|Viết cho đúng, đừng bớt. Ta chặt hai trăm mười bốn cái đầu.',
            'narr|Ngươi viết đủ hai trăm mười bốn. Rồi viết thêm một dòng: "Mỗi năm đốt một nén hương. Đã đốt đủ."',
            'sat_doan|...Dòng cuối ấy, quan không bao giờ cho ghi.',
            'narr|Lão cầm tờ giấy đi về phía cửa, đi rất nhẹ. Lưỡi rìu để lại trên nền đá, sáng loáng, không ai cần tới nữa.'
        ]],
        [12, 'Năm Bước Trên Mây', 'sat_yen', 'quang_han', ['sat_yen|Ra khỏi Dao Trì rồi, ta đi sau ngươi năm bước, y như cũ. Đừng có quay lại.', 'me|Đi theo làm gì?', 'sat_yen|Ngươi còn nợ một trăm bốn mươi mốt nhà. Ta đi theo đếm.'], 'h:Ngọc Thố Tinh:4', ['sat_yen|Kiếm ngươi chậm hơn hồi trước. ...Không phải chậm. Là ngươi nhìn mặt họ trước.']],
        [13, 'Phiếu Đặt Chính Ngươi', 'sat_yen', 'dong_thien_mon', [
            'sat_yen|Có người đặt phiếu ngươi. Ta đọc ba lần rồi. Đúng luật: ngươi giết anh trai cô ta, năm ngươi mười bảy tuổi.',
            'me|Người thứ mấy?',
            'sat_yen|Thứ mười chín trong sổ của ngươi. Chỗ ấy ngươi ghi: "Không biết tên. Má lúm một bên."',
            'me|Giờ biết tên chưa?',
            'sat_yen|Người ta ghi trong phiếu đấy. Ngươi tự đọc đi, ta không đọc hộ.',
            'sat_yen|Người đặt ở sau cổng Đông, lính gác không cho kẻ như ngươi qua. Đánh ngất thôi. Hôm nay mà thêm cái tên nào nữa là ta về luôn.'
        ], 'h:Thiên Binh Đông Môn:4', [
            'narr|Bốn tên lính nằm ngủ ngay ngắn. Yến Nhi đi ngang, đưa tay trước mũi từng tên xem còn thở không.',
            'narr|Sau cổng có một hàng trà. Một bà cụ ngồi quạt lò, má lúm một bên. "Cô ta" trong phiếu đã đợi lâu tới mức thành bà.',
            'narr|Bà không ngẩng lên: "Ngươi cao hơn ta nhớ. Còn anh ta cao chừng nào thì ta quên mất rồi."'
        ],
        ['Tới gặp, quỳ xuống', 'sat_kneel', ['narr|Bà rót cho ngươi chén trà, nguội ngắt. "Uống đi rồi về."', 'narr|Ngươi uống hết. Bà gỡ tấm phiếu xuống, không xé, gấp lại kê chân bàn cho khỏi lung lay.'],
            'Gửi lại sát khí của người anh', 'sat_return', ['narr|Ngươi tách sợi khí ấy ra khỏi mạch, đau như rút xương. Trong sợi khí có một câu: "Bảo em ta đừng đợi cơm."', 'narr|Bà cụ cất nó vào hũ gốm, đặt cạnh bài vị, rồi bày thêm một cái bát.'], 'Trên bếp chỉ có một cái chén.']],
        [14, 'Bổng Lộc Của Đao Phủ', 'thai_bach', 'lang_tieu', ['thai_bach|Đại nhân nhận chức đã lâu mà sổ hành hình vẫn trắng. Kim Giáp Tiên Tướng xin thử xem đao phủ có còn đao không.'], 'h:Kim Giáp Tiên Tướng:4', ['thai_bach|Đao thì còn. Vậy sao đại nhân không chém ai?', 'me|Phiếu nào cũng thiếu lý do.']],
        [15, 'Trang Sổ Đầu Tiên', 'sat_yen', 'dong_thien_mon', ['sat_yen|Tiên Quan khai rồi: sổ phi thăng chép làm ba bản. Một bản ở Lăng Tiêu, một bản dưới mỏ, một bản "gửi ra ngoài".'], 'h:Kim Ô Vệ:4', ['me|Ra ngoài là đâu?', 'sat_yen|Người khai sợ quá cắn lưỡi rồi. Ngươi khiến người ta sợ kiểu gì mà hữu ích ghê.']],
        [16, 'Đêm Đốt Hương', 'sat_yen', 'nhan_giao', [
            'sat_yen|Hôm nay giỗ cha ta.',
            'me|Ta biết.',
            'sat_yen|Ngươi biết ngày à? ...Phải rồi. Còn ai biết rõ hơn ngươi.',
            'narr|Nó đặt xuống trước mặt ngươi một bó hương to bằng bắp tay. Huyền Đô đứng ngoài hiên, nhìn bó hương, lặng lẽ đi cất mấy cuốn kinh dễ cháy.',
            'sat_yen|Đoạn Nha dặn ta: mỗi năm một nén thì thành thói quen, không thành nhớ. Nên ta mua đủ. Một trăm bốn mươi hai.',
            'sat_yen|Ngươi thắp, ta đọc tên. Sai một cái là thắp lại từ đầu.'
        ], 'g:2:Đốt một trăm bốn mươi hai nén hương', [
            'narr|Phải thắp lại hai lần. Lần đầu sai ở người thứ bảy. Lần sau ngươi hắt hơi.',
            'narr|Nén cuối cùng nó giành lấy, tự thắp. Nó không đọc tên. Nó nói: "Cha, con ăn cơm rồi."',
            'narr|Khói bay thành một hàng dài qua mái Nhân Giáo. Yến Nhi đứng cạnh ngươi, không cách bước nào.',
            'sat_yen|Đừng tưởng thế là xong.',
            'me|Ta không tưởng.',
            'narr|Ở bìa rừng có người tóc muối tiêu đứng nhìn khói, cách đúng hai mươi bước. Môi hắn mấp máy một cái tên.'
        ]],
        [17, 'Thử Đao Của Thánh Đồ', 'trieu_minh', 'tiet_giao', ['trieu_minh|Người ta bảo ngươi chưa thua trận nào có phiếu. Vậy thua trận không phiếu nào chưa? Đánh với bọn ta một trận chơi thôi.'], 'h:Tiệt Giáo Ngoại Môn:5', ['trieu_minh|Đánh mà không phải giết, ngươi vụng ghê. Tập thêm đi!']],
        [18, 'Đồng Thứ Một Trăm', 'da_bao', 'da_bao', ['da_bao|Chuỗi tiền của ngươi giờ chín mươi chín đồng. Người ta sưu tầm, ta trả một tòa tiên phủ. Bán không?', 'me|Không.', 'da_bao|Biết mà. Vậy ta góp. Đồng thứ một trăm đấy, ghi tên ta cho đẹp nhé.'], 'h:Thánh Giới Đạo Tặc:5', ['narr|Chuỗi tiền nặng dần. Cổ tay ngươi quen với cái nặng ấy hơn là với cán đao.']],
        [19, 'Sát Khí Trước Mặt Thánh', 'narr', 'thanh_ma', ['narr|Bóng những A Tu La chết dưới Vô Gián Hải nhìn ngươi như nhìn đồng hương. Chúng hỏi: "Tới nơi này rồi, sao ngươi còn nhớ tên họ?"'], 'h:Huyết Hải Ma Ảnh:5', ['narr|"Vì họ có tên," ngươi đáp. Một cái bóng già im lặng rất lâu, rồi xin ngươi đặt cho nó một cái.']],
        [20, 'Con Gái Của Thợ Săn', 'sat_yen', 'thanh_thi', ['sat_yen|Ta mở thêm một quầy dắt người lạc, ngay ngoài cửa Thánh. Chết rồi mà cũng khối kẻ lạc.', 'sat_yen|Bầy tàn niệm chặn đường mấy cái hồn muốn về nhà. Ngươi ở trong ấy dọn hộ ta, đừng đánh tan hết.'], 'h:Tán Đồ Tàn Niệm:5', ['sat_yen|Ngươi để lại ba cái bóng để chúng dọn đường. Cha ta mà thấy chắc nhận ngươi làm học trò.']],
        [21, 'Kiếm Của Kẻ Không Giết', 'thong_thien', 'bich_du', [
            'thong_thien|Bốn thanh kiếm của ta giết nhiều nhất trời đất. Đêm nào chúng cũng kêu. Nghe quen rồi thì tưởng tiếng sóng.',
            'thong_thien|Cả đảo này không ai dám lại gần. Tai ngươi chắc quen. Vào nghe thử xem chúng kêu cái gì.',
            'me|Ngài chưa hỏi chúng bao giờ à?',
            'thong_thien|Hỏi kiếm? Ta chỉ hỏi người bị chém. Mà chém xong thì người ta có trả lời được nữa đâu.',
            'thong_thien|Kiếm linh dữ lắm, gặp ai cũng đâm trước. Đừng làm gãy đấy, ta chỉ có bốn thanh.'
        ], 'h:Tru Tiên Kiếm Linh:5', [
            'narr|Kiếm linh ngã xuống rồi lại đứng lên. Tới lần thứ ba thì ngươi hạ tay, ngồi xuống cho ngang tầm chúng.',
            'me|Chúng không kêu. Chúng hỏi.',
            'thong_thien|Hỏi gì?',
            'me|Hỏi tên. Tên những người chúng đã chém.',
            'thong_thien|...Ta chưa từng nói cho chúng. Ta có nhớ đâu mà nói.',
            'thong_thien|Ngồi xuống đây, rượu đây. Kể ta nghe cách ngươi nhớ. Kể chậm thôi, bốn đứa nó cũng đang nghe.'
        ]],
        [22, 'Bản Sổ Gửi Ra Ngoài', 'sat_yen', 'linh_son', ['sat_yen|Tìm ra rồi. "Ra ngoài" là ra khỏi cả Thánh Giới. Kẻ cầm sổ không phải Tiên Đế, cũng chẳng phải Thánh Nhân.'], 'h:Hộ Pháp Kim Cương:5', ['sat_yen|Đi tới đó thì ta không theo được nữa. ...Đừng cười. Ta mới dặn thôi mà.']],
        [23, 'Chợ Của Kẻ Ăn Người', 'ly_khach', 'vo_cuong', [
            'ly_khach|Ngươi treo cái bảng gì trước quán ta thế? Ở Cực Đạo giết người không cần lý do, ai rảnh mà viết.',
            'me|Không ai viết thì để trống.',
            'ly_khach|Để trống thì chúng treo xác lên. Kìa, năm đứa đang cãi nhau xem treo đứa nào trước.',
            'ly_khach|Mà này. Cái liềm chém ngọt nhất cả vụ lại đi treo bảng bắt người ta dừng tay mà nghĩ. Ngươi không thấy buồn cười à?',
            'me|Có. Nên mới treo.'
        ], 'h:Cực Đạo Tán Tu:5', [
            'narr|Năm kẻ khiêng nhau đi. Tấm bảng trống suốt ba hôm, gió thổi kêu lạch cạch.',
            'narr|Sáng hôm thứ tư có một tờ. Nét chữ trẻ con, viết bằng nước canh: "Tìm mẹ."',
            'ly_khach|Không tiền đặt, không lý do. Phiếu hỏng rồi.',
            'me|Có lý do đấy chứ.',
            'narr|Ngươi gỡ tờ giấy, gấp nhỏ, bỏ vào túi, và đi tìm. Sau lưng, Lữ Khách đổ nồi canh cũ, nấu nồi mới, lấy thêm hai cái bát.'
        ]],
        [24, 'Đứa Trẻ Sau Khe Cửa', 'narr', 'luan_hoi', ['narr|Trong Luân Hồi Hải, ngươi thấy một kiếp mình là đứa trẻ nấp sau khe cửa. Ngoài sân có người cầm đao.'], 'h:Luân Hồi Sứ:5', ['narr|Khe cửa hẹp, chẳng nhìn thấy gì mấy. Nhưng nghe thì nghe được hết, và sau này không quên được tiếng nào.']],
        [25, 'Tâm Ma Xin Dừng', 'narr', 'ma_vuc', ['narr|Tâm ma của người khác xui họ giết. Tâm ma của ngươi thì ngược lại, nó ngồi khóc và bảo ngươi dừng.'], 'h:Vô Thiên Ma:5', ['narr|Ngươi bảo nó: "Còn một phiếu nữa thôi." Nó hỏi: "Lần nào cũng nói thế?" Ngươi giơ chuỗi tiền ra cho nó xem.']],
        [26, 'Viết Lên Cát', 'hoang_cong', 'khai_thien', [
            'hoang_cong|Kẻ nào khai thiên cũng phải viết một câu lên vách. Ngươi thì cứ đứng nhìn vách ba hôm rồi. Không biết chữ à?',
            'me|Biết. Từng viết một câu rồi.',
            'hoang_cong|Viết hỏng?',
            'me|Hỏng. Có người chết vì câu ấy. Nhiều.',
            'hoang_cong|Thế thì đừng viết lên vách. Viết lên cát. Gió xóa được, trời đất không kịp học theo.',
            'hoang_cong|Có điều cứ đặt bút là lũ Quy Tắc Thể đánh hơi tới, đòi đem chữ đi thi hành. Dọn chúng trước rồi hẵng nghĩ.'
        ], 'h:Quy Tắc Thể:5', [
            'narr|Bãi cát trống trơn. Ngươi bẻ một cành khô, đặt xuống, nhấc lên, lại đặt xuống.',
            'narr|Tới ngày thứ ba, vệt mực tím trên ngón tay ngươi nhạt đi một chút.',
            'hoang_cong|Viết đi. Trời sắp có gió rồi.'
        ],
        ['Ai chết cũng phải có người biết tên', 'sat_law_name', ['hoang_cong|Câu này nặng đấy. Gió xóa rồi, mà ta vẫn nhớ.', 'narr|Ông lẩm nhẩm một mình. Mãi ngươi mới nhận ra ông đang đọc tên những người thợ từng chết bên lò của ông.'],
            'Không ai được trả tiền cho cái chết', 'sat_law_gold', ['hoang_cong|Vậy ngươi vừa dẹp nghề của chính mình rồi.', 'me|Ừ. Làm nghề ấy tay hay bị lạnh.'], 'Đầu cành khô đã chạm cát.']],
        [27, 'Phiếu Tới Hạn', 'ly_khach', 'than_dinh', ['ly_khach|Cuốn sổ ngươi tìm nằm sau cánh cửa kia. Người viết sổ ngồi đó từ trước khi có tiền đồng.', 'me|Vậy là hàng cũ. Càng phải giao.'], 'h:Đạo Vệ:5', ['narr|Đạo Vệ cuối cùng hỏi ai thuê ngươi. Ngươi đọc tên từng người góp tiền, đọc hết nửa ngày.']],
        [28, 'Hai Mươi Bước', 'sat_yen', 'thien_kiem', [
            'sat_yen|Ngươi lại không ngủ.',
            'me|Yên quá.',
            'sat_yen|Ừ. Ta cũng nghe thấy chỗ trống ấy. Cứ tới canh ba là ta dỏng tai đợi tiếng bổ củi.',
            'narr|Đoạn Thiên Nhai không có gió. Ngươi bước một bước, nghe rõ một bước, và sau đó không có bước nào nữa.',
            'sat_yen|Kiếm của chú ấy ta lau rồi. Còn đao của ngươi thì từ hôm đó chưa ai lau.',
            'me|Không cần. Có dính gì đâu.',
            'sat_yen|Ta biết là không dính. Đưa đây. Ta với ngươi cùng mài.'
        ], 'g:2:Mài đao dưới Đoạn Thiên Nhai', [
            'narr|Nó mài một mặt, ngươi mài một mặt. Nước rót xuống đá, nó rót bằng cái bầu của Tạ Vô Cừu.',
            'sat_yen|Có lần ta hỏi chú ấy: giết xong ngươi rồi thì chú làm gì. Chú bảo chắc về đào giếng.',
            'me|Hắn nói với ta là chưa nghĩ ra.',
            'sat_yen|Nói với ngươi thì phải thế chứ. Chú ấy còn sĩ diện mà.',
            'narr|Đao sáng như nước, soi thấy một người tóc đã bạc và một người đứng ngay bên cạnh.',
            'narr|Phía sau, đúng hai mươi bước, có tiếng động khẽ. Cả hai cùng quay lại. Là một con chim vừa đậu xuống.'
        ]],
        [29, 'Trả Tiền', 'narr', 'bo_hondon', [
            'narr|Kẻ cầm sổ đã ngã ở Thần Đình. Theo luật Bảng Đen, giao hàng xong thì được tiêu tiền.',
            'narr|Ngươi chưa từng tiêu. Lúc đầu có hai mươi hai đồng, rồi đi tới đâu cũng có người nhét thêm vào tay. Giờ vừa tròn một trăm.',
            'narr|Trước mặt là Hỗn Độn, xám và lặng. Chưa có thứ gì rơi xuống đó mà kêu thành tiếng.',
            'me|Hàng giao rồi. Chỉ là không có ai đứng đây nhận.',
            'narr|Cổ tay ngươi quen với cái nặng ấy hơn là với cán đao. Ngươi lần tìm nút thắt. Nút ấy ngươi tự tay thắt ở Hắc Phong Trại.'
        ], 'g:3:Tháo chuỗi tiền khỏi cổ tay', [
            'narr|Mỗi đồng ngươi gọi một tên người đặt, rồi mới thả. Hàn Băng. Đại sư giữ đài. Mười bảy nhà có người phi thăng.',
            'narr|Đồng của Cửu U mòn hết cả chữ. Ngươi gọi tên hắn to hơn mấy người kia một chút. Chắc lâu lắm rồi không ai gọi hắn tử tế.',
            'narr|Đồng của Bạch Lão Đầu còn dính bột khoai. Đồng thứ một trăm là của Đa Bảo, ông ta dặn phải gọi cho hay.',
            'narr|Đồng cuối là của lão chưởng môn. Hôm đưa nó, lão nói: "Ta không vội."',
            'narr|Đồng đó ngươi giữ lại. Lão đã dặn không cần trả.',
            { if: 'sat_kneel', say: ['narr|Cổ tay nhẹ bẫng. Không hiểu sao ngươi thèm một chén trà nguội.'] },
            { if: 'sat_return', say: ['narr|Cổ tay nhẹ bẫng. Giờ này sau cổng Đông Thiên Môn, chắc có người đang dọn hai bát cơm.'] }
        ]],
        [30, 'Người Không Có Phiếu', 'narr', 'co_thu', [
            'narr|Không còn ai thuê ngươi nữa. Không phiếu, không bảng, không ai để đi tìm.',
            'narr|Dưới Cổ Thụ có một con sâu đang gặm chiếc lá rụng. Nó gặm rất ngon lành.',
            'narr|Tay ngươi đã đặt lên chuôi đao từ lúc nào. Tay vẫn nhanh hơn đầu.',
            'me|...Có ai đặt phiếu mày không?',
            'narr|Con sâu ngẩng cái đầu bé bằng hạt gạo lên, rồi lại cúi xuống ăn tiếp.'
        ], 'g:3:Ngồi nhìn con sâu gặm lá', [
            'narr|Nó gặm hết buổi sáng, nghỉ trưa, chiều lại gặm. Chưa bao giờ ngươi nhìn thứ gì lâu thế mà không phải để ra tay.',
            'narr|Tới tối nó treo mình lên mép lá, cuộn lại. Gần sáng thì vỏ nứt.',
            'narr|Một con bướm tím, cánh trái hơi nhàu. Nó đậu lên chuôi đao phơi cánh cho khô, rồi bay.',
            'me|Hồi trước Đoạn Nha bảo khó nhất là lúc không rút đao.',
            'narr|Khó thật. Chỉ có điều lão quên nói: xong rồi thì ngủ rất ngon.'
        ]],
        [31, 'Không Bước Nào', 'narr', 'truong_ha', [
            'narr|Bên Trường Hà ngươi nghe có tiếng giẫm lên cành khô. Rồi tiếng ho. Rồi tiếng hắt hơi.',
            'me|Ở đây làm gì có cành khô.',
            'narr|Rất xa, từ rất nhiều năm trước. Hai mươi bước, không hơn không kém.',
            'narr|Trong nước có một con đường rừng. Một kẻ trẻ tuổi, tay áo còn dính máu, đi rất nhanh và không ngoái lại.',
            'narr|Sau lưng hắn là một đứa bé chín tuổi cầm con dao cùn, chạy một đoạn lại phải dừng để thở.'
        ], 'g:3:Đứng đợi một đứa trẻ đuổi kịp', [
            'narr|Năm ấy ngươi biết có người theo ngay từ ngày đầu. Ngươi cố tình đi nhanh.',
            'narr|Lần này ngươi đứng lại. Đứng yên khó hơn ngươi tưởng, cứ nghe tiếng chân tới gần là lưng lại căng lên.',
            'narr|Tiếng bước dừng ngay sau lưng. Có tiếng thở hổn hển, và một mũi dao cùn chạm vào vạt áo.',
            'me|Ta đây. Lần này ta đi chậm.',
            'narr|Không ai đáp. Chỉ có một bàn tay rất nhỏ nắm lấy vạt áo ngươi, nắm chặt, như người ta nắm cho khỏi lạc trong rừng.'
        ]]
    ],
    tan: [
        [9, 'Ô Trống Đầu Tiên', 'tan_ban', 'phi_thang_tri', [
            'narr|Sau cột đá ở góc sân kiểm kê có tiếng than cọ sột soạt. Ngươi vòng ra xem, và suýt kêu lên.',
            'narr|A Bản. Nó trốn trong cột sáng mà lên theo, mặt lem nhem, giày còn mỗi một chiếc.',
            'me|Ai cho em lên đây? Ở đây người ta xích người đấy!',
            'narr|Nó gật, nhặt cái vòng xích rơi dưới đất, lồng thử vào cổ tay mình. Tuột. Nó nhún vai.',
            'narr|Bản đồ của ngươi bị giật mất rồi, nên nó vẽ lại lên tường, theo lời hàng người bị xích kể. Đã xong nửa cái mỏ.',
            'narr|Ba tên giám binh đang đi tới, một tên xách xô vôi.'
        ], 'h:Giám Binh Thiên Đình:3', [
            'narr|Xô vôi đổ lênh láng. A Bản dang tay che bức vẽ, che được đúng một góc.',
            'me|Không giữ được tường đâu. Vẽ lên đây.',
            'narr|Ngươi cởi áo ngoài trải ra đất. Nó nhìn ngươi, nhìn cái áo, rồi cắm cúi vẽ lại từ đầu, nhanh gấp đôi.',
            'narr|Ô trống năm nào có nét đầu tiên: một cái hố sâu, đông người. Đúng như Ma Quân nói.',
            'narr|Nó tô đậm tới gãy cả than. Rồi ở mép hố, nó vẽ thêm một con lừa đang ngó xuống tìm người.'
        ]],
        [10, 'Người Mập Hay Cười', 'tien_thuong', 'van_tien', ['tien_thuong|Kim Bất Tử? Có! Mập, hay cười, bán gì cũng lỗ. Nó trốn mỏ ra, mở quán ở Hắc Thị, rồi... thôi ngươi tới đó mà xem.'], 'w:way_rumor:Mua một tin đồn ở Tiên Giới (bảng Đạo lộ)', ['narr|Ở Hắc Thị có cái quán đóng cửa. Trên cửa dán giấy: "Đi tìm anh. Ai thấy một người lùa lừa thì nhắn giúp."']],
        [11, 'Hai Anh Em Đi Lướt Qua Nhau', 'tan_kim', 'hac_thi', [
            'tan_kim|Ngươi! Đúng ngươi rồi! Ta... ta phi thăng rồi! Trưởng Lão cũng phi thăng! Nó đá sét!',
            'me|Lừa mà cũng phi thăng được à?',
            'tan_kim|Sấm đánh ta, nó tưởng sấm cướp hàng. Chuyện dài lắm. Thằng em ta đâu? Kim Bất Tử, mập, hay cười. Ngươi lên trước, có gặp nó không?',
            'narr|Ngươi chỉ sang bên kia đường. Một cái quán đóng cửa, trên cửa dán tờ giấy đã ố: "Đi tìm anh. Ai thấy một người lùa lừa thì nhắn giúp."',
            'tan_kim|...Nó đi đâu rồi?',
            'me|Đi khắp các mỏ, hỏi từng người. Nó tưởng ông cũng lên từ lâu, cũng bị xích.',
            'tan_kim|Khoan, bốn thằng kia đang cậy cửa quán em ta! Này! Quán người ta đóng rồi mà cũng cướp à?!'
        ], 'h:Kẻ Cướp Hắc Thị:4', [
            'tan_kim|Cửa còn nguyên. Ngươi xem, nó vẫn treo bàn tính ngược y như hồi bé.',
            'narr|Trong quán có hai cái ghế và một cái máng cỏ sạch bong. Nó đã dọn sẵn chỗ cho cả con lừa.',
            'tan_kim|Ba mươi năm ta đợi nó nhắn xuống. Ba mươi năm nó ở trên này đi tìm ta. Đúng là họ Kim, tìm người cũng lỗ.',
            'narr|Lão bóc tờ giấy, lật mặt sau, viết: "Anh đây. Đứng yên đấy." Rồi dán lại, miết rất chặt.',
            'tan_kim|Đi. Chợ nào cũng phải dán một tờ. Tiền giấy ta trả.'
        ]],
        [12, 'Chợ Phiên Trên Lưng Côn', 'ho_hau', 'thanh_khau', ['ho_hau|Khách buôn dám vào Thanh Khâu à? Hồ ly bọn ta mua chuyện, không mua hàng. Chuyện hay thì trả giá cao.'], 'h:Hồ Mị:4', ['narr|Ngươi kể chuyện hai anh em họ Kim. Cả Thanh Khâu khóc, rồi bốn nhà yêu tộc cùng cho người đi tìm gã mập hay cười.']],
        [13, 'Đường Tắt Qua Tổ Kim Bằng', 'tan_kim', 'kim_bang', ['tan_kim|Đường này rút ngắn được nửa tháng. Chỉ có điều nó đi qua tổ Kim Bằng.', 'me|Sao biết là rút ngắn?', 'tan_kim|Vì ai đi xong cũng tới nơi rất nhanh. Có khi là bay.'], 'h:Kim Sí Bằng:4', ['narr|A Bản vẽ thêm một đường, đề bằng chữ xấu: "Đừng."']],
        [14, 'Vé Vào Lăng Tiêu', 'tien_lai', 'lang_tieu', ['me|Con làm Họa Đồ Sứ nên đi cửa chính. Lão vào được tận đây bằng cách nào?', 'tien_lai|Lão giao nước mắm. Thiên binh soát kiếm, soát bùa, chẳng ai soát nước mắm.'], 'h:Kim Giáp Tiên Tướng:4', ['narr|A Bản chép xong sơ đồ cung điện lên lưng áo ngươi. Tán Tiên Minh trả giá rất hời.']],
        [15, 'Cuộc Hội Ngộ Lỗ Vốn', 'tan_kim', 'van_tien', [
            'tan_kim|Có tin rồi! Hồ ly Thanh Khâu nhắn: có gã mập đang ngồi khóc ở cổng thành, tay cầm tờ giấy của ta!',
            'tan_kim|Ta... áo ta có nhăn không? Tóc ta có bạc nhiều không?',
            'me|Bạc hết rồi.',
            'tan_kim|Ngươi không biết nói dối lấy một câu cho người ta vui à?! ...Nó có nhận ra ta không?',
            'narr|A Bản chìa ra bức vẽ nó làm từ hồi ở Phàm Giới, chỉ nghe kể mà vẽ: hai người mập giống hệt nhau, một người cũ hơn.',
            'tan_kim|Ngươi đứng xa xa thôi nhé. Nhỡ ta có khóc thì ngươi cứ coi như đang xem hàng.'
        ], 'g:2:Đứng xa xa mà nhìn', [
            'narr|Hai người đàn ông béo đứng cách nhau ba bước, nhìn nhau. Rồi cả hai cùng nói một câu: "Sao gầy thế?"',
            'narr|Họ ôm nhau khóc giữa chợ, xe cộ phải vòng sang hai bên mà đi.',
            'narr|Khóc xong thì cãi nhau xem ai trả tiền trà. Em bảo để em mời. Anh bảo mày lấy đâu ra tiền.',
            'tan_kim|Nó bảo quán nó bán gì cũng lỗ, nên về sau nó cho không luôn. Giỏi! Ta lỗ cả đời mà chưa nghĩ ra cách ấy!',
            'narr|Trà ấy ngươi trả. Trưởng Lão ngửi Kim Bất Tử một lượt, rồi nghiêng đầu cho gã gãi tai. Xưa nay nó chỉ cho một người làm thế.'
        ]],
        [16, 'Bốn Người Sáu Mồm', 'tan_kim', 'yeu_do', ['tan_kim|Giờ xe có thêm thằng em ta. Hàng thì ít hơn, mà cười thì nhiều hơn. Lỗ hay lãi ta không biết ghi vào đâu.'], 'w:way_vein:Ngồi một linh mạch lạ (bảng Đạo lộ)', ['narr|A Bản vẽ thêm một người mập vào mỗi ngôi nhà bé xíu trên bản đồ.']],
        [17, 'Gió Ở Bắc Minh', 'con_bang', 'bac_minh', [
            'con_bang|Đứa nào đốt lửa trên lưng ta đấy?',
            'me|Xin lỗi. Ta tưởng là đảo.',
            'con_bang|Ai cũng tưởng thế. Ta vỗ cánh một cái là chín vạn dặm. Ngươi đi bộ thì thấy được cái gì?',
            'me|Thấy chín vạn dặm.',
            'con_bang|...Khá. Vậy kể ta nghe, từ Nam Thiên Môn tới đây có những gì.',
            'narr|Ngươi kể tới quán trà thứ sáu thì một bầy Côn con tỉnh ngủ, tưởng tiếng ngươi là tiếng mồi.'
        ], 'h:Côn Ngư:4', [
            'con_bang|Bọn nhỏ nhà ta đấy. Đánh thế là vừa, mai chúng đỡ nghịch. Kể tiếp đi, cái quán thứ sáu.',
            'me|Chủ quán nuôi con mèo ba chân. Khách tới, nó ra đón trước cả chủ.',
            'con_bang|Ta bay qua đó mười vạn năm rồi. Nhìn xuống chỉ thấy một vệt xanh.',
            'narr|A Bản chìa bản đồ ra. Lão nheo mắt tìm mình. Nó vẽ lão là một hòn đảo, trên đảo có ngôi nhà bé xíu.',
            'con_bang|...Hôm nào ta thử đi bộ xem. Này, thế bước chân nào trước?'
        ]],
        [18, 'Bản Đồ Đem Bán', 'da_bao', 'da_bao', [
            'da_bao|Bản đồ Tiên Giới đầy đủ, có cả ba mỏ, có cả chỗ người ta quên. Ta buôn cả đời chưa gặp món nào thế này.',
            'da_bao|Ta trả đủ cho ngươi mua một cái thành. Thành có tường hẳn hoi.',
            'tan_kim|Bán! ...Khoan. Ông mua rồi thì bán lại cho ai?',
            'da_bao|Ai trả cao thì ta bán. Có mấy vị Tiên Quan cũ hỏi mua, họ muốn biết người thoát mỏ đang ở những đâu.',
            'narr|A Bản ôm chặt tấm bản đồ. Nó nhớ lần trước, bán xong mới thấy trên giấy có mười hai vòng khoanh đỏ.',
            'da_bao|Thong thả mà nghĩ. Có điều bọn cướp ngoài kia thì không thong thả đâu, chúng ngửi thấy mùi giấy rồi.'
        ], 'h:Thánh Giới Đạo Tặc:5', [
            'narr|Bọn cướp chạy, bỏ lại một tay nải đầy bản đồ giả. Tấm nào cũng thiếu đúng những chỗ có người ở.',
            'da_bao|Đấy, không có hàng thật thì người ta mua hàng giả. Nghĩ xong chưa?',
            'narr|A Bản nhìn ngươi, không nói. Nó vốn không nói được. Nhưng lần này nó kéo tay áo ngươi.'
        ],
        ['Bán, với điều kiện in cho mọi người', 'tan_print', ['da_bao|In cho không? ...Được, ta in. Lỗ một lần cho sướng.', 'narr|Một vạn bản đi khắp Tiên Giới. Kẻ muốn lùng người trốn thì chịu, vì giờ người trốn cũng biết đường như chúng.'],
            'Không bán, chép tay cho người thoát mỏ', 'tan_copy', ['narr|A Bản chép bốn trăm bản. Bản nào cũng vẽ thừa một ngôi nhà bé xíu.', 'narr|Có người nhận hỏi đó là nhà ai. Nó chỉ vào chính người ấy.'], 'Tấm bản đồ nằm giữa quầy, Đa Bảo đã mài sẵn mực.']],
        [19, 'Khách Không Mời Của Tử Tiêu', 'thong_thien', 'tu_tieu', ['thong_thien|Ghế thứ bảy của ngươi còn trống kìa. Ngươi đang làm gì ngoài hành lang?', 'me|Vẽ hành lang.'], 'h:Tử Tiêu Đồng Ảnh:4', ['thong_thien|Ở đây mười vạn năm, giờ ta mới biết cung này có hai trăm mười bốn cái cửa.']],
        [20, 'Sấm Ở Lôi Trạch', 'tan_kim', 'loi_trach', ['tan_kim|Trứng sấm bán được giá lắm. Chỉ có điều nó nở.'], 'h:Lôi Bằng:4', ['narr|Ngươi thả trứng xuống dưới cửa Thánh. Nó nở ra một con sấm con, bám theo xe, gọi Trưởng Lão là mẹ. Trưởng Lão chịu.']],
        [21, 'Đường Mòn Sau Đài Sen', 'tiep_dan', 'linh_son', ['tiep_dan|Thí chủ đi lối nào vào đây?', 'me|Lối người quét chùa hay đi.', 'tiep_dan|...Bần đạo không biết có lối ấy.'], 'h:Tượng La Hán Sa Đọa:4', ['narr|Về sau, đêm đánh trận lớn, sáu vị Thánh cần một đường vòng. Chỉ bản đồ của A Bản là có vẽ.']],
        [22, 'Mép Của Tấm Màn', 'tan_ban', 'thanh_thi', [
            'narr|Ngọc giản của A Bản giục ngươi đi từ lúc trời chưa sáng. Qua chợ trống, qua bãi hoang, tới chỗ chân trời Thánh Giới chạm đất.',
            'narr|Nó ra hiệu cho ngươi dí ngón tay vào. Trời lõm xuống như giấy ướt.',
            'me|...Đây là mép thật. Không phải mép bản đồ.',
            'narr|Nó lật tấm bản đồ lại. Mặt sau còn trắng nguyên. Nó gõ gõ lên đó, mắt sáng rực.',
            'tan_kim|Cả một mặt giấy trắng nữa?! Ta lặn lội chở hàng lên tận cửa Thánh, vừa mới thuộc đường ở mặt này!',
            'tan_kim|Với lại có đám bóng đang kéo tới kìa. Hình như chúng không thích ai chọc tay vào trời.'
        ], 'h:Tán Đồ Tàn Niệm:4', [
            'narr|Đám tàn niệm tan đi. Chỗ trời bị lõm vẫn còn in dấu một ngón tay, dính than từ tấm bản đồ.',
            'tan_kim|Ra ngoài đó thì bán hàng cho ai? Có người không? Có chợ không?',
            'me|Đi rồi biết.',
            'tan_kim|Câu ấy ngươi nói từ hồi còn đẩy xe hộ ta. ...Thôi, cứ đi đi. Ta với thằng em trông nhà. Nhà là cái xe.',
            'narr|Trong ngọc giản, Trưởng Lão hắt hơi một cái, rồi thản nhiên quay đi ăn cỏ.'
        ]],
        [23, 'Quán Trọ Không Tính Tiền', 'ly_khach', 'vo_cuong', ['ly_khach|Khách của ta ai cũng đi trốn hoặc đi săn. Ngươi là loại nào?', 'me|Đi xem.', 'ly_khach|Lâu lắm rồi mới có. Phòng này không tính tiền.'], 'w:way_rumor:Mua một tin ở Ngoại Vực (bảng Đạo lộ)', ['ly_khach|Tin ngươi mua là do ta bịa. Mà ngươi đi theo tin bịa lại tìm ra thật. Ngươi đi kiểu gì thế?']],
        [24, 'Nghĩa Địa Sao', 'thoi_than', 'tinh_mo', [
            'thoi_than|Đừng bước lên bậc này, vừa quét xong. Khách tới viếng ngôi nào?',
            'me|Chưa biết. Ở đây có những ngôi nào?',
            'thoi_than|Ngôi sao nào chết cũng có mộ. Có điều mộ thì không đề tên. Ngươi vẽ làm gì, còn ai tới thăm đâu.',
            'me|Có bản đồ thì mới có người tới.',
            'thoi_than|Ngược đời. ...Vẽ thì vẽ. Phía trong có mấy bộ hài cốt sao chưa chịu nằm, đi khẽ thôi. Không khẽ được thì đánh cho chúng nằm.'
        ], 'h:Tinh Hài:4', [
            'narr|Ngươi chấm từng ngôi mộ lên giấy. A Bản đi trước, áp tai xuống từng nấm, gật rồi mới cho ngươi chấm.',
            'thoi_than|Con bé nghe cái gì thế?',
            'narr|Nó vẽ ra cho lão xem: một ngôi sao, bên trong có người ngồi đợi cơm.',
            'thoi_than|...Ngôi ấy tên là Diệu. Ta quét mộ nó lâu quá, quên mất là mình có biết tên.',
            'narr|Đêm ấy có một ngôi chớp sáng lại, chỉ một lần. Lão buông chổi, đứng nhìn tới sáng.'
        ]],
        [25, 'Ngã Ba Của Chính Mình', 'narr', 'luan_hoi', [
            'narr|Đêm ấy Luân Hồi Hải phẳng như mặt bàn. Có bốn người ngồi sẵn, chừa lại một chỗ.',
            'narr|Người thứ nhất mặc áo Thanh Vân, lưng đeo kiếm. Người thứ hai đi dép cỏ, đang ngáp. Người thứ ba có chuỗi tiền ở cổ tay.',
            'narr|Người thứ tư đang đếm xem đủ ai chưa. Cả bốn đều mang mặt ngươi.',
            'me|Các vị là những đường ta không đi.',
            'narr|"Ngồi đi," người đếm nói. "Mỗi người một chén. Kể xem đường của ngươi có gì mà bọn ta không có."',
            'narr|Chưa kịp rót thì mặt biển cuộn lên. Nghiệp Long không ưa ai ngồi chung bàn với những thứ đã bỏ lỡ.'
        ], 'h:Nghiệp Long:4', [
            'narr|Năm người cùng đánh. Kiếm, dép cỏ, đao, đòn gánh, và một cục than. Không ai giẫm chân ai.',
            'narr|Người áo Thanh Vân hỏi ngươi có nhớ nhà không. Người dép cỏ hỏi chân có mỏi không. Người đeo tiền chỉ rót đầy chén.',
            'me|Đường của ta có một con lừa.',
            'narr|Cả bốn im lặng một lúc. "Thế thì hơn thật," người đếm nói.',
            'narr|Uống hết bốn chén, ngươi xin phép đi tiếp. Họ đứng dậy tiễn, không ai có vẻ tiếc.'
        ]],
        [26, 'Đất Chưa Có Tên', 'hoang_cong', 'khai_thien', [
            'hoang_cong|Người ta tới đây xin đất để khai trời, làm chúa một phương. Ngươi thì đóng cọc làm gì?',
            'me|Dựng cái quán ven đường. Ai đi ngang thì vào nghỉ.',
            'hoang_cong|Ở đây làm gì có đường mà ven.',
            'me|Có quán thì người ta đi mãi thành đường.',
            'hoang_cong|...Ta đục đá cả đời, chưa nghĩ tới việc ấy. Cột chôn nông quá, đưa đây ta.',
            'hoang_cong|Coi chừng lũ Hư Không Thú. Chúng chưa thấy mái nhà bao giờ, thế nào cũng tới húc thử.'
        ], 'h:Hư Không Thú:5', [
            'narr|Con thú cuối cùng húc xong thì nằm luôn dưới mái, thở phì phì. Nó vừa biết thế nào là bóng râm.',
            'narr|Quán có ba cái ghế, một cái máng cỏ, một ấm nước lúc nào cũng nóng. Trên tường treo bản đồ, ai muốn vẽ thêm thì vẽ.',
            'narr|Biển quán do A Bản viết, đúng một chữ: "VỀ". Chữ đã đẹp hơn trước nhiều.',
            'hoang_cong|Quán cho người đi, sao lại đề chữ "về"?',
            'me|Đường đi thì ai cũng nhớ. Đường về mới hay quên.'
        ]],
        [27, 'Con Mắt Nhìn Xuống', 'duong_mi', 'hu_nhan', [
            'duong_mi|Đứng xa cây liễu ra, nó quấn người. Khách vẽ bản đồ à? Vẽ mất bao lâu rồi?',
            'me|Chắc cũng gần một đời.',
            'duong_mi|Phí. Sau lưng ta có con mắt này, nhìn một lần là thấy hết mọi đường. Khỏi phải đi nữa.',
            'narr|Con mắt to bằng ngọn núi, nhắm hờ. Dưới mí mắt rỉ ra ánh sáng, trong ánh sáng có vô số con đường mảnh như sợi tóc.',
            'me|Người ta nhìn xong rồi thì sao?',
            'duong_mi|Thì ngồi xuống đây trồng liễu với ta. Thấy hết rồi, còn đi đâu nữa? ...Muốn nhìn thì dẹp mấy đứa đồng tử canh mi mắt đi đã.'
        ], 'h:Hư Không Ma Đồng:4', [
            'narr|Mi mắt từ từ nhấc lên. A Bản nấp sau lưng ngươi, hai tay bịt chặt mắt mình.',
            'narr|Con mắt mở to, đợi. Trong lòng đen của nó, ngươi thấy chính mình, bé bằng một dấu chấm, quanh dấu chấm chưa có đường nào.'
        ],
        ['Nhìn', 'tan_eye_look', ['narr|Ngươi thấy hết. Mọi ngã ba, mọi cuối đường, cả gốc cây mình sẽ ngồi nghỉ lần cuối.', 'narr|Rồi ngươi nhắm mắt, dành ba tháng để quên bớt, cho đường còn cái để đi.'],
            'Không nhìn', 'tan_eye_no', ['duong_mi|Người trước ngươi từ chối là một lão cầm chổi. Lão bảo biết trước lá rơi chỗ nào thì quét còn gì vui.', 'narr|A Bản hé một ngón tay ra nhìn trộm, rồi khép lại ngay.'], 'Tấm bản đồ trong tay ngươi còn quá nửa là giấy trắng.']],
        [28, 'Thư Gửi Trước Khi Vào Cửa', 'ly_khach', 'vo_cuong', ['ly_khach|Mai ngươi gặp Đạo Tổ. Có gì gửi lại không?', 'me|Gửi tấm bản đồ. Nếu con không về thì đưa cho người tới sau.'], 'g:2:Vẽ nốt đoạn đường tới Thần Đình', ['narr|Ở cuối đường ngươi để một ô trống nho nhỏ, cho người tới sau có việc mà làm.']],
        [29, 'Nơi Không Có Phương Hướng', 'vong_ky', 'dao_gia_am', [
            'vong_ky|Hỗn Độn không có trên dưới trước sau. Ngươi định vẽ thế nào?',
            'me|Cứ vẽ sai trước đã.',
            'vong_ky|Có chín người từng tới đây đòi vẽ. Người thì phát điên, người thì vẽ ra tờ giấy đen sì rồi bảo xong.',
            'narr|A Bản đặt than xuống. Nét than chạm giấy thì đứng im, như không biết mình đang đi lên hay đi xuống.',
            'vong_ky|Thấy chưa? Ngồi uống rượu với ta đi. Quên hết rồi thì khỏi cần đường.'
        ], 'g:3:Vẽ Hỗn Độn bằng than', [
            'narr|Giấy trắng suốt hai ngày. Sang ngày thứ ba, Trưởng Lão ra gãi lưng vào cột am. A Bản nhìn nó một lúc, rồi vẽ nó vào giữa trang.',
            'me|...Chỗ con lừa đứng là "đây".',
            'narr|Có "đây" thì có "kia". Có lưng lừa với bụng lừa thì có trên với dưới. Có cái đuôi thì có đằng sau.',
            'vong_ky|Vô lý mà đúng. Bọn ta cãi nhau vạn kỷ nguyên xem đâu là chỗ giữa, hóa ra chỉ thiếu một con lừa.',
            'narr|Nàng ngó tranh rất lâu, rồi chỉ vào một góc trống: "Chỗ này hình như ngày trước có nhà ta. Ngươi để đấy, đừng vẽ gì vội."'
        ]],
        [30, 'Người Đi Trước', 'narr', 'co_thu', ['narr|Trên thân Cổ Thụ có những vết khắc rất cũ: mũi tên, dấu ngã ba, một ngôi nhà bé xíu. Có người từng đi đường này, và vẽ giống hệt A Bản.'], 'g:3:Khắc thêm một mũi tên', ['narr|Mũi tên của ngươi chỉ ngược lại: đường về.']],
        [31, 'Đi Hết Rồi', 'narr', 'truong_ha', [
            'narr|Trường Hà tận cùng. Bản đồ hết giấy, cả mặt trước lẫn mặt sau.',
            'narr|Ngươi trải nó ra bờ sông, chặn bốn góc bằng bốn hòn sỏi, và lần đầu nhìn cả tấm một lượt.',
            'narr|Có dấu móng lừa. Có chỗ rách vá bằng vải áo. Có vệt cháo đổ từ hồi ở mỏ. Có một dấu chân Ma Thần to như cái ao.',
            'narr|Chỗ nào từng ngủ lại cũng có một ngôi nhà bé xíu. Nhiều quá, tới giờ chưa ai đếm.',
            'me|Hôm nay rảnh.'
        ], 'g:3:Đếm những ngôi nhà bé xíu', [
            'narr|Đếm mất ba ngày. Bốn ngàn ba trăm lẻ một ngôi. Ngôi đầu tiên ở Vân Long, mái lệch, chuồng lừa to hơn nhà.',
            'narr|Ngôi nào cũng có chuồng. Người vẽ chưa lần nào quên con lừa.',
            'narr|Ngươi lấy ngón tay nối chúng lại, theo đúng thứ tự đã đi. Không thành đường thẳng, cũng chẳng thành vòng tròn.',
            'narr|Nối xong thì ra hình một chiếc lá, có cả cuống.',
            'me|...Đi lạc bấy nhiêu lần mà ra được thế này.',
            { if: 'tan_eye_look', say: ['narr|Năm ấy con mắt đã cho ngươi thấy hình này rồi. May mà ngươi chịu khó mất ba tháng để quên.'] },
            { if: 'tan_eye_no', say: ['narr|Hôm ấy mà nhìn vào con mắt kia, thì giờ đã chẳng có gì để ngạc nhiên.'] }
        ]]
    ],
    khai: [
        [9, 'Nắm Đất Sân Nhà', 'tien_lai', 'tien_khoang', [
            'tien_lai|Con giấu cái gì trong tay áo mà đốc công ngửi thấy mùi cơm?',
            'me|Đất ở sân nhà. Đồ đệ con đưa lúc đi.',
            'tien_lai|Đất mà có mùi cơm?',
            'me|Nhà nghèo, sân ấy vừa ăn cơm vừa dạy học. Nó dặn lên đây không có nhà thì rải ra, coi như có.',
            'narr|Lão thò ngón tay chạm thử, rồi rụt lại như chạm phải lửa. Lâu lắm rồi lão mới sờ vào đất không phải đất mỏ.',
            'tien_lai|Hầm ba đang bỏ không, rải ở đó thì được. Có điều mấy con khoáng thi cứ mò về chỗ cũ của chúng.'
        ], 'h:Khoáng Thi:3', [
            'narr|Con khoáng thi cuối cùng không đánh. Nó ngồi xuống cạnh nắm đất, hít một hơi, rồi mới tan.',
            'narr|Nắm đất rải ra chỉ được một khoảng bằng cái chiếu. Đêm đó mười bốn người ngồi quanh, không ai dám giẫm lên.',
            'tien_lai|Ngồi thế này giống sân tông môn lão. Có điều hồi ấy lão ngồi ở trên.',
            'narr|Một người hỏi rất khẽ, như sợ câu hỏi bị nghe trộm: "Thầy ơi, tối nay mình học gì?"',
            'me|Học thở đã. Cái đó họ chưa cấm.'
        ]],
        [10, 'Lớp Học Trong Kho Hàng', 'tien_thuong', 'van_tien', ['tien_thuong|Kho của ta trống ban đêm. Các ngươi học thì học, đừng thắp đèn. Ta không biết gì hết.'], 'h:Tiên Đạo Tặc:4', ['narr|Lớp đọc bài trong bóng tối, đọc bằng tai. Về sau nhiều người trong số họ tu nhanh lạ thường, vì đã quen nghe.']],
        [11, 'Cỏ Lên Trời', 'khai_co', 'thai_ho', [
            'khai_co|Sư phụ! Con đếm tới một trăm hai mươi mốt rồi mà không thấy sư phụ đáp, nên con lên hỏi.',
            'me|Con... con lên bằng đường nào?',
            'khai_co|Đường sư phụ lên ấy ạ. Con đội cái nồi theo. Sấm đánh trúng nồi, kêu to lắm!',
            'me|Con bé này! Ai trông lớp?',
            'khai_co|Sư huynh Đại Ngưu ạ. Huynh ấy biết hết mặt chữ rồi! Hôm tiễn con, huynh ấy viết được cả chữ "lo".',
            'khai_co|Ở đây nhiều sách quá sư phụ. Mình mượn được không? Mấy thư linh không cho, chúng bảo sách là để giữ, không phải để đọc.'
        ], 'h:Thư Linh:4', [
            'narr|Thư linh cuối cùng ngã xuống, vẫn ôm khư khư một quyển vỡ lòng. Trang nào cũng còn mới.',
            'khai_co|Bạn ơi, quyển này chưa ai mở bao giờ à? Tội nó thế.',
            'narr|Nó đặt vào tay thư linh một tờ giấy: "Nợ: một trăm hai mươi quyển. Người vay: Cỏ. Hẹn trả: lúc nào thuộc hết."',
            'narr|Thư linh đọc tờ giấy ba lượt. Rồi nó tự đi lấy thêm một quyển nữa, đặt lên trên cùng.',
            'khai_co|Sư phụ ơi, tối nay lớp mình có sách rồi! ...Mà sư phụ gầy đi đấy. Con ghi lại rồi.'
        ]],
        [12, 'Học Trò Của Tộc Khác', 'ho_hau', 'thanh_khau', ['ho_hau|Người ta bảo trường của ngươi nhận cả kẻ bị trả về. Có nhận hồ ly chỉ có một đuôi không?'], 'h:Cửu Vĩ Vệ:4', ['khai_co|Nó ngồi bàn đầu, sư phụ ạ. Đuôi nó gạt hết mực của con.']],
        [13, 'Trống Vào Học', 'khai_co', 'nam_thien_mon', [
            'khai_co|Sư phụ nhìn kìa. Thiên binh có cái trống to đẹp quá. Trường mình đang thiếu trống.',
            'me|Đó là trống trận.',
            'khai_co|Thì cũng là trống. Đánh cho người ta chạy đi đánh nhau được, thì cũng đánh cho người ta chạy vào lớp được.',
            'me|Con định mượn hay lấy?',
            'khai_co|Mượn ạ. Con viết giấy nợ rồi đây. Con chỉ chưa biết đưa cho ai, vì năm ông gác trống đều đang chĩa giáo vào con.'
        ], 'h:Thiên Binh:5', [
            'narr|Năm người lính ngồi xoa đầu. Cỏ đưa giấy nợ cho người có râu, dặn giữ cho kỹ, sau này còn trả.',
            'narr|Người lính lật tờ giấy xuôi rồi lật ngược. Gác trống ba trăm năm, hóa ra bác không biết chữ.',
            'khai_co|Bác tới học lớp tối đi. Lớp cháu không thu tiền. Bác vác trống theo luôn cho tiện!',
            'narr|Đêm phá Nam Thiên Môn, cái trống ấy nổi lên giữa hai đạo quân. Không phải nhịp xung trận. Ba tiếng dài, một tiếng ngắn.',
            'narr|Có mấy chục thiên binh ngơ ngác hạ giáo xuống. Đó là tiếng trống vào lớp.'
        ]],
        [14, 'Sắc Phong', 'thai_bach', 'lang_tieu', ['thai_bach|Triều đình muốn phong trường của ngươi làm Thiên Đình Quốc Học. Chỉ cần sửa giáo trình một tí: bỏ môn "đếm đầu người".'], 'h:Kim Giáp Tiên Tướng:4', ['thai_bach|Không bỏ à? Lão phu biết trước rồi. Lão phu... có đứa cháu, gửi nhờ được không?']],
        [15, 'Lớp Lớn Cãi Nhau', 'khai_co', 'nhan_giao', [
            'khai_co|Sư phụ, lớp lớn cãi nhau từ hôm qua. Con mượn sân Nhân Giáo cho họ cãi, chứ cãi trong trường thì lớp bé bỏ học ra xem hết.',
            'me|Cãi gì?',
            'khai_co|Nửa bảo học xong rồi thì phải đi đánh Lăng Tiêu, không thì học để làm gì. Nửa bảo đi hết thì ai dạy lớp sau.',
            'khai_co|Hai người đứng đầu hai phe là bạn cùng bàn. Từ sáng tới giờ họ không nhìn mặt nhau.',
            'me|Con theo bên nào?',
            'khai_co|Con là người ghi chép. Con mà nói là họ im ngay, thế thì hỏng.'
        ], 'g:2:Để chúng cãi nhau trước mặt ngươi', [
            'narr|Họ cãi trước mặt ngươi suốt buổi. Ai cũng dẫn lời ngươi. Cùng một câu mà hai bên hiểu ngược hẳn nhau.',
            'khai_co|Con ghi được mười hai trang. Trang bảy có người khóc. Trang chín có người xin lỗi, rồi cãi tiếp.',
            'narr|Rồi cả sân quay sang ngươi. Ngươi nhớ có đứa học trò từng bảo: "Thầy cứ ra lệnh, cả ba trăm sẽ đi."'
        ],
        ['Ai muốn đi thì đi, thầy đi cùng', 'khai_march', ['narr|Bốn mươi người đứng dậy. Người bạn cùng bàn ở lại chạy theo, dúi vào tay bạn mình một gói cơm nắm.', 'narr|Bốn mươi người ấy sau này đều về đủ.'],
            'Ở lại dạy cũng là đánh', 'khai_teach', ['narr|Họ ở lại, có người ấm ức. Ngươi bảo ấm ức thì viết hết lên bảng. Tấm bảng ấy giữ nguyên tới mùa sau.', 'narr|Mười năm sau, ở Lăng Tiêu không còn ai biết chữ mà không từng học ở đây.'], 'Hai người bạn cùng bàn nhìn ngươi, không nhìn nhau.']],
        [16, 'Thầy Bị Chê Quên Giờ Cơm', 'khai_co', 'oa_giao', ['khai_co|Cha mẹ các em gửi đơn: thầy giảng hay, mà lần nào cũng quên giờ cơm.'], 'w:way_preach:Giảng một buổi, đúng giờ (bảng Đạo lộ)', ['khai_co|Hôm nay thầy dừng đúng giữa câu. Các em ấm ức cả buổi chiều, chép lại hỏi nhau câu cuối là gì.']],
        [17, 'Người Thầy Bất Đắc Dĩ', 'huyen_do', 'nhan_giao', [
            'huyen_do|Đệ tử của ta sang nghe ngươi giảng ba buổi. Về tới nhà, việc đầu tiên nó làm là cãi ta.',
            'me|Xin lỗi đạo hữu.',
            'huyen_do|Nó bảo để lửa lò thế này là phí than. Ta dạy nó canh lò sáu ngàn năm, nó chưa từng mở miệng.',
            'me|Nó nói có đúng không?',
            'huyen_do|...Đúng. Ta thử rồi. Mỗi ngày đỡ nửa gánh than.',
            'huyen_do|Ngươi giúp ta một việc. Mấy con khôi lỗi giữ núi này, ta làm phỏng theo những đệ tử ngoan nhất. Đánh thử xem chúng có tự nghĩ ra được chiêu nào không.'
        ], 'h:Nhân Giáo Hộ Sơn Khôi:4', [
            'huyen_do|Không con nào đổi một chiêu. Ngã ở đâu thì đứng dậy ở đó, rồi lại ngã đúng chỗ ấy.',
            'me|Chúng ngoan mà.',
            'huyen_do|Ngoan quá nên không học thêm được gì. Ta làm chúng cho giống đệ tử, hay ta dạy đệ tử cho giống chúng, giờ ta cũng không chắc nữa.',
            'narr|Dưới sân, đứa đệ tử hay cãi đang chỉ cho một con khôi lỗi cách né đòn. Con khôi lỗi nghiêng đầu.',
            'huyen_do|Ta gọi ngươi sang là để cảm ơn. Đừng kể với sư tôn. Người sẽ nhìn ta rồi cười.'
        ]],
        [18, 'Học Phí Thánh Giới', 'da_bao', 'da_bao', ['da_bao|Trường không thu tiền thì lấy gì mà sống? Ta cho vay, lãi nhẹ.', 'khai_co|Để con đọc hợp đồng. ...Trang chín, chữ nhỏ, "lấy học trò làm vật thế chấp".'], 'h:Thánh Giới Đạo Tặc:5', ['da_bao|Con bé này mà đi buôn thì ta phá sản. Thôi, ta tài trợ. Không, không lãi thật mà!']],
        [19, 'Trường Trên Mây Tím', 'thai_thanh', 'bat_canh', ['thai_thanh|Đạo mà nói ra được thì không phải Đạo. Vậy ngươi mở trường dạy cái gì?', 'me|Dạy phần nói ra được.'], 'h:Hoàng Cân Lực Sĩ:4', ['thai_thanh|Hừm. Phần đó hóa ra nhiều hơn ta tưởng.']],
        [20, 'Nữ Oa Ngồi Cuối Lớp', 'nu_oa', 'oa_hoang', [
            'nu_oa|Con ăn gì chưa? ...Ăn rồi à. Vậy ngồi xuống, ta có chuyện muốn nói mà chưa biết nói thế nào.',
            'nu_oa|Ta nặn ra người, vỗ vỗ cho chắc, rồi thả xuống. Mấy vạn năm sau ta mới nhớ ra: ta quên dạy.',
            'me|Họ cũng tự học được.',
            'nu_oa|Tự học thì ngã đau lắm. Giờ con dạy hộ ta, mà ta chưa nói được một câu cảm ơn.',
            'nu_oa|Ta muốn tới trường con ngồi một buổi. Nhưng đám Xà Vệ không cho, chúng bảo Thánh Nhân mà đi học thì mất mặt cả cung.'
        ], 'h:Xà Vệ Oa Hoàng:4', [
            'narr|Xà Vệ nằm xếp hàng. Nữ Oa bước qua, tay xách cái ghế đẩu, trông như người trốn nhà đi chợ.',
            'nu_oa|Ta ngồi cuối lớp thôi. Đừng gọi tên ta nhé.',
            'narr|Hôm ấy lớp học bài "Người từ đâu ra". Có đứa đáp: từ đất. Đứa khác cãi: đất thì sao biết đói?',
            'narr|Cả lớp cãi nhau ầm ĩ. Ở hàng cuối có người cười rồi khóc, khóc rồi cười, hai đứa ngồi cạnh phải chia cho nửa cái bánh.',
            'nu_oa|...Đứa nào sau gáy cũng còn vết ngón tay ta. Mà không đứa nào giống ta cả. Hay thật.'
        ]],
        [21, 'Trường Lớn Hơn Thầy', 'khai_co', 'thanh_thi', [
            'khai_co|Sư phụ, con có chuyện phải thú thật. Con nghĩ ba đêm rồi.',
            'me|Làm vỡ bát à?',
            'khai_co|Không ạ. Trong trường có một người giảng hay hơn sư phụ. Cả lớp đều bảo thế, mà không ai dám nói với sư phụ.',
            'me|Ai vậy? Ta sang nghe với.',
            'khai_co|Là con ạ. Con... con xin lỗi.',
            'narr|Nó đứng khoanh tay, y như hồi chín tuổi làm đổ nồi cháo. Có điều giờ tay áo nó dính đầy phấn.',
            'me|Hôm nay ta giảng nốt một buổi. Xong rồi con ngồi vào ghế này.'
        ], 'w:way_preach:Giảng một buổi, để Cỏ ngồi ghế thầy sau đó', [
            'narr|Ngươi xuống ngồi cuối lớp, cạnh Nữ Oa. Bà nhích cái ghế đẩu sang cho có chỗ.',
            'narr|Cỏ giảng đúng bài ngươi vừa giảng. Nó bỏ đi hai đoạn, đổi một thí dụ, và dừng lại hỏi bảy lần.',
            'narr|Có đứa ấp úng ở cửa. Ngươi thì hay bảo "để mai". Cỏ đặt phấn xuống: "Ra đây chị nghe."',
            'nu_oa|Vui nhỉ.',
            'narr|Ngươi gật. Mắt cay, chắc tại phấn.',
            'khai_co|(Tan lớp) Sư phụ thấy con sai chỗ nào ạ?',
            'me|Chỗ xin lỗi.'
        ]],
        [22, 'Ngày Cả Trường Ra Trận', 'khai_co', 'linh_son', [
            'khai_co|Sáu vị Thánh sắp có trận lớn, chỗ nào cũng thiếu người. Trường mình nhận dọn đường lên Linh Sơn.',
            'me|Ai nhận?',
            'khai_co|Con hỏi cả trường, hỏi hai ngày. Hai ngàn không trăm mười bốn người giơ tay. Con không cho ai giơ hộ ai.',
            'khai_co|Con xếp từng cặp: một người đi nhanh với một người đi chậm. Không ai được đi một mình.',
            'me|Còn con?',
            'khai_co|Con đứng ở cổng, đếm. Mấy pho La Hán mắt đỏ đang chặn trên kia, sư phụ mở đường trước giúp con.'
        ], 'h:Tượng La Hán Sa Đọa:5', [
            'narr|Đường thông. Cửa Thánh mở đúng một buổi cho họ đi qua. Hai ngàn người đi lên, không ai hát, chỉ nghe tiếng dép. Cặp nào cũng nắm tay áo nhau.',
            'narr|Tới chiều có một trận sương đỏ. Cỏ đứng ở cổng, ngón tay giữ chặt dòng đang đếm dở, môi trắng bệch.',
            'khai_co|Hai ngàn lẻ chín... hai ngàn không trăm mười một...',
            'khai_co|Đếm về: hai ngàn không trăm mười bốn. Đủ. Đủ cả, sư phụ ơi!',
            'narr|Rồi nó ngồi thụp xuống khóc, khóc to hơn cả lớp bé. Mấy đứa lớp bé phải ra dỗ.',
            { if: 'khai_march', say: ['narr|Bốn mươi người từng đi đánh Lăng Tiêu về sau cùng. Không ai dặn, họ tự nhận chỗ cuối hàng.'] },
            { if: 'khai_teach', say: ['narr|Tấm bảng ấm ức năm nào được lau đi, viết lại một dòng: "Hôm nay bọn em đi. Mai bọn em dạy."'] }
        ]],
        [23, 'Chỗ Không Ai Tin Ai', 'ly_khach', 'vo_cuong', [
            'ly_khach|Ở Cực Đạo, dạy ai cái gì là đưa dao cho người đó. Ngươi mở trường ở đây khác nào tự sát.',
            'me|Có ai muốn học không?',
            'ly_khach|Có một đứa. Nó đứng ngoài cửa từ sáng, hỏi ngươi lấy bao nhiêu tiền. Ta bảo không lấy. Nó hỏi ba lần, lần nào cũng không tin.',
            'ly_khach|Lại có năm kẻ nữa muốn biết ngươi dạy cái gì mà phải cho không. Chúng nghĩ là thuốc độc.',
            'me|Để ta ra nói chuyện.',
            'ly_khach|Ở đây nói chuyện là rút kiếm đấy. Ta nhắc trước cho khỏi bỡ ngỡ.'
        ], 'h:Cực Đạo Tán Tu:5', [
            'narr|Nói chuyện xong thì lớp mở được. Một học trò, ngồi dán lưng vào tường, tay đặt trên dao.',
            'narr|Hắn học được chữ nào là nghi ngay chữ đó. Ngươi bảo nghi thế là tốt. Hắn nghi luôn cả câu ấy.',
            'narr|Buổi thứ ba mươi, hắn nhích ghế ra khỏi tường một gang.',
            'narr|Buổi thứ một trăm, hắn ngủ gật. Dao rơi xuống đất đánh cạch mà không tỉnh.',
            'ly_khach|(Rất khẽ) Ta mở quán lâu thế, chưa thấy ai ở Cực Đạo dám ngủ trước mặt người khác. Giảng nhỏ thôi.'
        ]],
        [24, 'Lớp Của Tàn Hồn', 'can_khon', 'van_gioi', ['can_khon|Vạn giới ở đây đã chết. Người chết còn học làm gì?', 'me|Họ còn hỏi thì tôi còn dạy.'], 'h:Tàn Hồn Vạn Giới:5', ['narr|Một tàn hồn học xong chữ cuối cùng, viết được tên thế giới của mình, rồi mỉm cười tan đi.']],
        [25, 'Tâm Ma Của Người Thầy', 'narr', 'luan_hoi', [
            'narr|Đêm ở Luân Hồi Hải, trên mặt nước có một lớp học. Bàn ghế ngay ngắn, học trò ngồi thẳng lưng, chờ điểm danh.',
            'narr|Ngươi nhận ra từng gương mặt. Toàn là những người ngươi đã không cứu được.',
            'narr|Hàng đầu là ba người học chậm không về được từ dưới hầm Lăng Tiêu.',
            'me|...Các em đợi thầy lâu chưa?',
            'narr|Không ai đáp. Hồi trước họ hay nói leo nhất lớp, vậy mà ở đây ai cũng ngồi im.',
            'narr|Luân Hồi Sứ từ dưới nước đứng lên, giơ tay che cuốn sổ. Hồn đã nộp cho biển thì không ai được gọi lại.'
        ], 'h:Luân Hồi Sứ:5', [
            'narr|Luân Hồi Sứ lùi ra. Cuốn sổ rơi xuống nước. Ngươi không cần sổ. Ngươi thuộc.',
            'narr|"Bà Bảy." Có. "Lam." Có. "Thổ." Có ạ, mà thầy ơi, tên con hồi đó thầy viết sai.',
            'me|Sai chỗ nào, lên bảng sửa cho thầy.',
            'narr|Hắn lên thật. Cả lớp cười. Từ đó đứa nào cũng "có", rồi đứa nào cũng nói leo.',
            'narr|Ngươi cho lớp nghỉ sớm một canh giờ, lần đầu tiên trong đời đi dạy. Họ ùa ra, chạy trên mặt nước, không ai ngoái lại.'
        ]],
        [26, 'Một Phương Trời Làm Sân Trường', 'hoang_cong', 'khai_thien', ['hoang_cong|Người ta khai thiên để làm chúa tể. Ngươi khai thiên để có sân cho trẻ con chạy?'], 'h:Quy Tắc Thể:5', ['hoang_cong|Trời còn chưa khai mà sân đã nện xong, chỗ nào cũng mềm cho trẻ ngã. ...Ta ở đây được không?']],
        [27, 'Thiên Đạo Vào Lớp', 'khai_co', 'phap_gioi', [
            'khai_co|Sư phụ! Con lên đưa cuốn sổ điểm danh thôi, xong con về ngay. Mà lớp sư phụ có người học lậu kìa.',
            'me|Đâu?',
            'khai_co|Ngoài cửa sổ ấy. Một Pháp Tắc Linh, ngồi nghe trộm ba hôm rồi. Nó chép bài bằng cách khắc lên chính người nó.',
            'me|Quân của Thiên Đạo.',
            'khai_co|Vâng. Mấy đứa cùng đội đang tới bắt nó. Chúng bảo đã là pháp tắc thì không được có chỗ chưa hiểu.',
            'khai_co|Nó chưa nộp đơn xin học. Nhưng nó chăm hơn khối đứa có đơn, sư phụ ạ.'
        ], 'h:Pháp Tắc Linh:5', [
            'narr|Những kẻ tới bắt rã ra thành từng chữ. Kẻ ngoài cửa sổ co rúm lại, che những dòng đã khắc trên tay.',
            'khai_co|Vào đi, ngoài đó gió. Ghế này trống này.',
            'narr|Nó ngồi xuống, lưng thẳng tới mức nghe tiếng kêu rắc. Rồi nó giơ tay, giơ rất chậm, như nhấc một ngọn núi.',
            'narr|"Thưa thầy. Học xong rồi thì có bị gặt không ạ?"',
            'me|Ở lớp này thì không.',
            'khai_co|Con ghi câu ấy vào sổ nhé. Ghi mực đậm, để sau này còn có cái mà đòi sư phụ.'
        ]],
        [28, 'Trước Ngày Thi', 'khai_co', 'vo_cuong', [
            'khai_co|Sư phụ sắp gặp Đạo Tổ rồi. Tối nay con gọi được cả nhà.',
            'me|Gọi thế nào?',
            'khai_co|Con nhờ sáu vị Thánh áp tai vào khe trời, truyền xuống từng tầng. Tới Cổ Lạc Trấn thì chưởng môn Tô gõ cửa hộ.',
            'khai_co|Nghe nhỏ lắm, nhưng nghe được. Sư phụ ngồi sát vào. Đừng ho.',
            'narr|Lữ Khách tắt bếp, nồi canh ngừng sôi. Từ rất xa có tiếng ai hắng giọng, hắng mãi, to như trâu.',
            'khai_nguu|(Rất xa) Sư phụ ạ? Con có viết một bài văn. Con viết ba tháng. Con đọc nhé?'
        ], 'g:2:Nghe Đại Ngưu đọc hết một bài văn', [
            'khai_nguu|(Rất xa) Bài làm. Đề bài: kể về một người. Em xin kể về thầy em.',
            'khai_nguu|(Rất xa) Thầy em nhận em khi em đang khóc. Ai cũng bảo to như trâu mà khóc. Thầy em thì hỏi: ngươi muốn học không?',
            'narr|Tới đó hắn nghẹn. Im rất lâu. Rồi cả lớp dưới ấy đọc tiếp hộ, trăm giọng trẻ con, chỗ nào hắn viết sai chúng cũng đọc nguyên chữ sai.',
            'narr|"Thầy em đi dò đường chưa về. Em trông lớp. Tối nào em cũng đếm to. Hết."',
            'me|...Mười điểm. Bảo nó cứ đếm to vào. Thầy nghe thấy.'
        ]],
        [29, 'Đạo Giả Đi Học Lại', 'dao_gia_vo_danh', 'dao_gia_am', ['dao_gia_vo_danh|Lão sống trước cả chữ viết. Bây giờ mới muốn học, có muộn không?'], 'g:3:Dạy Đạo Giả viết chữ đầu tiên', ['dao_gia_vo_danh|Chữ này đọc là gì?', 'me|"Nhà".']],
        [30, 'Cây Của Trẻ Con', 'narr', 'co_thu', ['narr|Hồng Mông Cổ Thụ chưa từng có ai leo. Quả của nó chín rồi rụng, không ai nhặt.'], 'g:3:Buộc lên cành thấp nhất một cái xích đu', ['narr|Gió Hồng Mông đẩy xích đu qua lại. Cổ Thụ hạ cành xuống thêm một gang.']],
        [31, 'Tan Trường', 'narr', 'truong_ha', [
            'narr|Bên Trường Hà, ngươi nghe tiếng chuông nứt ở Cổ Lạc Trấn. Rất khẽ, vẫn lệch một nhịp như xưa.',
            'narr|Tan trường. Trong nước, bọn trẻ ùa ra cổng, đứa chạy đứa nhảy, đứa quên dép phải quay lại.',
            'narr|Có người to như con trâu đứng ở cổng xoa đầu từng đứa. Có một bà cắp bàn tính đếm theo, sợ hắn đếm sót.',
            'me|Hai mươi ba, hai mươi bốn... Đủ rồi.',
            'narr|Ngươi biết đó là chuyện cũ. Nhưng chân ngươi vẫn tự đi tới, đứng cạnh cổng.'
        ], 'g:3:Đợi mọi học trò về hết rồi mới về', [
            'narr|Về sau cùng là một thiếu niên áo xanh. Cậu đứng ở cửa lớp, muốn nói gì đó, như bao buổi chiều khác.',
            'me|Hôm nay thầy không chấm bài. Nói đi.',
            'narr|Cậu nói. Trời tối dần. Chuông gõ thêm một tiếng lệch nhịp, rồi thôi.',
            'narr|Cậu chào, chạy theo mấy đứa kia. Đếm tới người cuối cùng thì chỉ còn mình ngươi đứng ở cổng.',
            'narr|Ngươi khép cửa, không khóa. Mai thế nào cũng có đứa tới sớm.'
        ]]
    ]
};

const WAY_ACTS = { h: (loc, name, n) => ({ hunt: { loc, name, n: Number(n) } }), g: (loc, hours, label) => ({ gather: { loc, hours: Number(hours), label } }) };
const WAY_TASK_CHECKS = {
    way_sat: label => { const tier = Math.max(1, WAY_SIT.findIndex(([, b]) => `${Math.round(b * 100)}` === (label.match(/\+(\d+)%/) || [])[1])); return AN_SIT(tier); },
    way_home: () => () => !!wayData('an').homes[currentLocation().world] && currentLocation().world !== 'pham'
};

/* Lời của một bước; dòng có `if` thì thành bản khác của cả bước, nối thêm vào cuối */
function waySay(rows) {
    const base = rows.filter(r => typeof r === 'string'), more = rows.filter(r => typeof r !== 'string');
    return { say: DL_SAY(base), ...(more.length ? { sayIf: more.map(m => ({ flag: m.if, say: DL_SAY([...base, ...m.say]) })) } : {}) };
}

function wayRowQuest(way, row) {
    const [realm, title, npc, spot, open, act, end, pick] = row;
    const home = spot === '@', loc = home ? WAY_HOMES[worldTierOfRealm(realm).id] : spot;
    const [kind, a, ...rest] = act.split(':'), b = rest.join(':');
    const step = kind === 'w'
        ? { task: a, label: b, act: a === 'way_sat' ? () => toggleMeditate() : () => openWay(), check: WAY_TASK_CHECKS[a]?.(b) }
        : WAY_ACTS[kind](loc, a, b);
    if (home && step.gather) step.gather.home = true;
    const first = npc === 'narr' ? { go: loc, loc, ...waySay(open) } : { talk: npc, loc, ...waySay(open) };
    if (home) first.home = true;
    const steps = [first, { ...step, ...waySay(end) }];
    if (pick) steps.push({ loc, home, choice: { prompt: pick[6] || 'Ngươi chọn cách nào?', options: [0, 3].filter(i => pick[i]).map(i => ({ text: pick[i], flag: pick[i + 1], say: DL_SAY([].concat(pick[i + 2])) })) } });
    return { id: `dl_${way}_${realm}`, way, ways: [way], loc, npc, title, needs: [realm, 0], steps, reward: { hours: 10, goldRefs: way === 'an' ? 4 : 12 }, crossWorld: false };
}

/* Đổi đạo lộ: gặp Lão Mặc ở ba mốc truyện, phải trả giá */
const wayTurnQuest = (id, realm, loc, title, open) => ({
    id, loc, npc: 'mac', title, needs: [realm, 0], ways: Object.keys(WAYS), optional: true,
    steps: [
        { talk: 'mac', loc, say: DL_SAY(open) },
        {
            loc, choice: {
                prompt: 'Đổi đường thì mất ba phần tu vi đang có trong tiểu kỳ, một nửa linh thạch, và mọi tích lũy riêng của đường cũ.',
                options: [...Object.keys(WAYS).map(w => ({ text: `Đi theo ${WAYS[w].name}`, flag: `turn_${realm}_${w}`, turn: w, say: DL_SAY(['mac|Ừ. Lá rụng chỗ khác thì quét chỗ khác.', 'narr|Lão vác chổi lên vai, tránh sang một bên cho ngươi đi.']) })),
                    { text: 'Đi tiếp đường cũ', flag: `turn_${realm}_stay`, say: DL_SAY(['mac|Biết rẽ mà không rẽ cũng là một cách đi.', 'narr|Lão quét nốt chỗ lá trước mặt ngươi, rồi vừa đi vừa hát, chẳng ra bài nào.']) }]
            }
        }
    ],
    reward: {}
});

const WAY_QUESTS = [
    ...Object.entries(WAY_ROWS).flatMap(([way, rows]) => rows.map(row => wayRowQuest(way, row))),
    wayTurnQuest('dl_re_1', 5, 'van_long', 'Ngã Rẽ Đầu Tiên', [
        'narr|Giữa chợ Vân Long đông nghịt có một khoảng trống bằng cái chiếu. Một lão già đang quét lá ở đó, mà quanh đây chẳng có cây nào.',
        'me|Lão Mặc? Lão quét tới tận đây à?',
        'mac|Ta quét tới đây thì thấy đường chia làm mấy ngả. Ngươi đi đường này lâu rồi, có mỏi không?',
        'me|Có lúc. Đổi được à?',
        'mac|Được. Người ta cứ tưởng mình phải theo đường. Đường có theo ai đâu.',
        'mac|Chỉ có điều đường cũ không trả lại công. Rẽ thì phải bỏ bớt lại, vác theo hết không nổi.',
        'narr|Lão lấy cán chổi vạch xuống đất năm nét. Nét nào cũng dài như nhau.',
        'me|Lão bảo nên đi ngả nào?',
        'mac|Ta chỉ quét chỗ ngã rẽ. Để lâu quá thì lá nó phủ mất, thế thôi.']),
    wayTurnQuest('dl_re_2', 16, 'van_tien', 'Ngã Rẽ Dưới Ngai Trống', [
        'narr|Vạn Tiên Thành sau ngày ngai trống ồn như chợ vỡ. Trước cổng có người cắm cúi quét giấy vụn, toàn cáo thị cũ của Thiên Đình.',
        'me|Lão lên đây bằng đường nào?',
        'mac|Đường có rác. Chiếu chỉ nhiều quá, ta quét ba hôm chưa hết.',
        'mac|Ngai không còn ai ngồi, chân ngươi cũng không còn ai xích. Lúc này mà muốn rẽ thì rẽ.',
        'me|Đang yên đang lành, sao lão lại hỏi?',
        'mac|Lúc bị xích thì ai cũng biết mình muốn đi đâu. Tháo xích ra rồi mới khó.',
        'narr|Lão nhặt một tờ chiếu còn nguyên dấu vàng, ngắm, rồi gấp thành con thuyền cho đứa bé đứng gần đó.',
        'me|Rẽ rồi có quay lại được không?',
        'mac|Quay thì lúc nào chẳng được. Chỉ là chỗ cũ nó không đứng đợi.']),
    wayTurnQuest('dl_re_3', 23, 'vo_cuong', 'Ngã Rẽ Ngoài Tấm Màn', [
        'narr|Trước hiên quán ngoài mép trời có tiếng chổi. Lữ Khách ngồi trong nghe, không ra, chỉ lặng lẽ lấy thêm một cái bát.',
        'me|Tới tận đây mà vẫn có lá à?',
        'mac|Có người qua là có lá. Ngươi vừa bước qua tấm màn đã rơi ra cả đống đấy.',
        'mac|Qua tấm màn này thì chẳng còn ai biết ngươi từng là ai. Muốn làm người khác thì đây là chỗ dễ nhất.',
        'me|Ai qua đây lão cũng hỏi thế à?',
        'mac|Không. Ta chỉ hỏi người hay ngoái lại.',
        'narr|Ngươi ngoái lại. Sau lưng, cả vũ trụ quê nhà chỉ còn là một vệt sáng bằng cái móng tay.',
        'mac|Lần cuối ta hỏi đấy. Từ đây trở đi đường nào cũng dài, ta già rồi, không chạy theo quét mãi được.',
        'me|...Để con nghĩ một lát.'])
];

function wayTurn(to) {
    if (to === wayId()) return;
    state.xp = Math.floor(state.xp * 0.7);
    state.gold = Math.floor(state.gold / 2);
    if (state.wayData) delete state.wayData[wayId()];
    setWay(to);
    advanceMainQuest();
}

wrapStoryGlobal('applyStoryChoice', original => (id, index) => {
    const opt = storyChoiceStep(id)?.step.choice.options[index];
    original(id, index);
    if (opt?.turn) wayTurn(opt.turn);
});
