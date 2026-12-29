/* Hình vật phẩm: một tấm tranh pixel (assets/items/items.webp), mỗi loại món một hình, tải lười khi cần.
   Tranh vẽ bằng mã trong scripts/items (python scripts/items/build.py vẽ lại tranh và danh sách KEYS bên dưới).
   Trang bị: loại món + dải cảnh giới của tên đồ; vũ khí theo binh khí mà hệ tu đang cầm. Viền màu và hàng chấm theo phẩm chất. */
const ItemIcons = (() => {
    const SHEET = 'assets/items/items.webp?v=2';
    const CELL = 64;
    const COLS = 20;
    const KEYS = /*KEYS*/'w_kiem_pham w_phat_pham w_dan_pham w_phap_pham w_ma_pham w_the_pham w_tran_pham w_yeu_pham w_doc_pham w_long_pham w_cam_pham w_ho_pham a_robe_pham a_martial_pham a_plate_pham a_kasaya_pham a_dancer_pham a_cloak_pham h_guan_pham h_crown_pham h_hood_pham h_warhelm_pham h_phoenix_pham h_veil_pham b_cloth_pham b_boots_pham b_greaves_pham ring_pham m_jade_pham m_necklace_pham m_talisman_pham w_kiem_linh w_phat_linh w_dan_linh w_phap_linh w_ma_linh w_the_linh w_tran_linh w_yeu_linh w_doc_linh w_long_linh w_cam_linh w_ho_linh a_robe_linh a_martial_linh a_plate_linh a_kasaya_linh a_dancer_linh a_cloak_linh h_guan_linh h_crown_linh h_hood_linh h_warhelm_linh h_phoenix_linh h_veil_linh b_cloth_linh b_boots_linh b_greaves_linh ring_linh m_jade_linh m_necklace_linh m_talisman_linh w_kiem_tien w_phat_tien w_dan_tien w_phap_tien w_ma_tien w_the_tien w_tran_tien w_yeu_tien w_doc_tien w_long_tien w_cam_tien w_ho_tien a_robe_tien a_martial_tien a_plate_tien a_kasaya_tien a_dancer_tien a_cloak_tien h_guan_tien h_crown_tien h_hood_tien h_warhelm_tien h_phoenix_tien h_veil_tien b_cloth_tien b_boots_tien b_greaves_tien ring_tien m_jade_tien m_necklace_tien m_talisman_tien w_kiem_thanh w_phat_thanh w_dan_thanh w_phap_thanh w_ma_thanh w_the_thanh w_tran_thanh w_yeu_thanh w_doc_thanh w_long_thanh w_cam_thanh w_ho_thanh a_robe_thanh a_martial_thanh a_plate_thanh a_kasaya_thanh a_dancer_thanh a_cloak_thanh h_guan_thanh h_crown_thanh h_hood_thanh h_warhelm_thanh h_phoenix_thanh h_veil_thanh b_cloth_thanh b_boots_thanh b_greaves_thanh ring_thanh m_jade_thanh m_necklace_thanh m_talisman_thanh w_kiem_thien w_phat_thien w_dan_thien w_phap_thien w_ma_thien w_the_thien w_tran_thien w_yeu_thien w_doc_thien w_long_thien w_cam_thien w_ho_thien a_robe_thien a_martial_thien a_plate_thien a_kasaya_thien a_dancer_thien a_cloak_thien h_guan_thien h_crown_thien h_hood_thien h_warhelm_thien h_phoenix_thien h_veil_thien b_cloth_thien b_boots_thien b_greaves_thien ring_thien m_jade_thien m_necklace_thien m_talisman_thien w_kiem_hondon w_phat_hondon w_dan_hondon w_phap_hondon w_ma_hondon w_the_hondon w_tran_hondon w_yeu_hondon w_doc_hondon w_long_hondon w_cam_hondon w_ho_hondon a_robe_hondon a_martial_hondon a_plate_hondon a_kasaya_hondon a_dancer_hondon a_cloak_hondon h_guan_hondon h_crown_hondon h_hood_hondon h_warhelm_hondon h_phoenix_hondon h_veil_hondon b_cloth_hondon b_boots_hondon b_greaves_hondon ring_hondon m_jade_hondon m_necklace_hondon m_talisman_hondon w_kiem_hongmong w_phat_hongmong w_dan_hongmong w_phap_hongmong w_ma_hongmong w_the_hongmong w_tran_hongmong w_yeu_hongmong w_doc_hongmong w_long_hongmong w_cam_hongmong w_ho_hongmong a_robe_hongmong a_martial_hongmong a_plate_hongmong a_kasaya_hongmong a_dancer_hongmong a_cloak_hongmong h_guan_hongmong h_crown_hongmong h_hood_hongmong h_warhelm_hongmong h_phoenix_hongmong h_veil_hongmong b_cloth_hongmong b_boots_hongmong b_greaves_hongmong ring_hongmong m_jade_hongmong m_necklace_hongmong m_talisman_hongmong w_kiem_chungnguyen w_phat_chungnguyen w_dan_chungnguyen w_phap_chungnguyen w_ma_chungnguyen w_the_chungnguyen w_tran_chungnguyen w_yeu_chungnguyen w_doc_chungnguyen w_long_chungnguyen w_cam_chungnguyen w_ho_chungnguyen a_robe_chungnguyen a_martial_chungnguyen a_plate_chungnguyen a_kasaya_chungnguyen a_dancer_chungnguyen a_cloak_chungnguyen h_guan_chungnguyen h_crown_chungnguyen h_hood_chungnguyen h_warhelm_chungnguyen h_phoenix_chungnguyen h_veil_chungnguyen b_cloth_chungnguyen b_boots_chungnguyen b_greaves_chungnguyen ring_chungnguyen m_jade_chungnguyen m_necklace_chungnguyen m_talisman_chungnguyen w_kiem_huvo w_phat_huvo w_dan_huvo w_phap_huvo w_ma_huvo w_the_huvo w_tran_huvo w_yeu_huvo w_doc_huvo w_long_huvo w_cam_huvo w_ho_huvo a_robe_huvo a_martial_huvo a_plate_huvo a_kasaya_huvo a_dancer_huvo a_cloak_huvo h_guan_huvo h_crown_huvo h_hood_huvo h_warhelm_huvo h_phoenix_huvo h_veil_huvo b_cloth_huvo b_boots_huvo b_greaves_huvo ring_huvo m_jade_huvo m_necklace_huvo m_talisman_huvo lb_phi_kiem lb_loi_dinh lb_liet_hoa lb_huyet_sat lb_cuong_phong lb_thanh_moc lb_huyen_bang lb_hau_tho lb_kim_cang lb_tu_linh lb_cuu_u lb_phan_thien lb_thai_at lb_vo_cuc lb_huyen_vu lb_huyet_ma lb_can_khon lb_hon_don lb_van_kiem lb_tuyet_kiem lb_kim_than lb_ba_the lb_huyet_hai lb_phe_tam lb_thien_loi lb_bang_thuat lb_van_thu lb_yeu_trao lb_dai_nhat lb_phuc_ma lb_dan_hoa lb_hoi_xuan lb_khon_long lb_phong_an lb_long_tuc lb_long_trao lb_van_doc lb_xa_nha lb_phuong_viem lb_bang_kich lb_me_hon lb_ho_hoa lb_dia_thu_phu lb_lang_ba_bo lb_tung_dia_kim_quang lb_thien_don lb_hong_mong_tu_khi lb_chung_nguyen_luc tam_Kim tam_Moc tam_Thuy tam_Hoa tam_Tho relic_thaicuc relic_trutien relic_nhuy relic_chieuyeu relic_thatbao relic_baotrang xp_ngoclinh xp_ngocgian xp_thanh xp_daithanh power defense life luck heal huyet_1 huyet_2 khi_1 khi_2 phys_stone phys_pill mat_pham mat_tien mat_thanh mat_thien mat_hondon mat_hongmong mat_chungnguyen mat_huvo herb pouch stones gem scroll book chest cho_xp cho_heal cho_pha_canh cho_nghich_tho cho_huyet_te cho_cai_can cho_ma_cot cho_co_thu cho_ma_chu starstone vault lenh_cong lenh_ngoai lenh_don manh_weapon manh_armor manh_helm manh_boots manh_ring manh_amulet gem_power0 gem_power1 gem_power2 gem_power3 gem_power4 gem_power5 gem_power6 gem_power7 gem_haste0 gem_haste1 gem_haste2 gem_haste3 gem_haste4 gem_haste5 gem_haste6 gem_haste7 gem_leech0 gem_leech1 gem_leech2 gem_leech3 gem_leech4 gem_leech5 gem_leech6 gem_leech7 gem_guard0 gem_guard1 gem_guard2 gem_guard3 gem_guard4 gem_guard5 gem_guard6 gem_guard7 root_Kim frag_Kim root_Moc frag_Moc root_Thuy frag_Thuy root_Hoa frag_Hoa root_Tho frag_Tho root_hon'.split(' ');
    const AT = Object.fromEntries(KEYS.map((k, i) => [k, i]));
    const UNKNOWN = 'chest';
    const PIP_MIN = 30;     // hình nhỏ hơn cỡ này thì chấm phẩm chất không còn đọc được

    /* Tên hình của bản cũ và tên loại đồ rơi trên bản đồ */
    const ALIAS = { gold: 'pouch', lore: 'book', gem_haste: 'gem', pill_xp: 'xp_ngoclinh', pill_heal: 'heal' };
    const TYPE_KEY = { power: 'power', life: 'life', defense: 'defense', consumable: 'heal', heal: 'heal', luck: 'luck', phys_stone: 'phys_stone', phys_pill: 'phys_pill' };

    /* Dải cảnh giới của trang bị: từ cảnh giới nào thì đổi chất liệu và hoa văn */
    const BANDS = [[32, 'huvo'], [31, 'chungnguyen'], [30, 'hongmong'], [29, 'hondon'], [22, 'thien'], [19, 'thanh'], [9, 'tien'], [4, 'linh'], [0, 'pham']];
    const ARMOR = {
        dao: 'robe', scholar: 'robe', tien: 'robe', hoang: 'robe', moc: 'robe', bang: 'robe', martial: 'martial', brawler: 'martial', tribal: 'martial', armor: 'plate', kim: 'plate',
        kasaya: 'kasaya', phat: 'kasaya', dancer: 'dancer', court: 'dancer', hy: 'dancer', ma: 'cloak', da: 'cloak', hac: 'cloak', assassin: 'cloak', huvo: 'cloak'
    };
    const SLOTS = { armor: ['a', s => ARMOR[s] || 'robe'], helm: ['h', s => s || 'guan'], boots: ['b', s => s || 'boots'], amulet: ['m', s => s || 'jade'] };
    const HANH = { Kim: 'Kim', 'Mộc': 'Moc', 'Thủy': 'Thuy', 'Hỏa': 'Hoa', 'Thổ': 'Tho' };
    const RELICS = [[/thái cực/i, 'thaicuc'], [/tru tiên/i, 'trutien'], [/như ý/i, 'nhuy'], [/chiêu yêu/i, 'chieuyeu'], [/thất bảo/i, 'thatbao'], [/bảo tràng/i, 'baotrang']];
    const XP = [[/ngọc giản/i, 'ngocgian'], [/^đại thánh nguyên/i, 'daithanh'], [/^thánh nguyên/i, 'thanh']];
    const GEM_TOP = 7;
    let img = null;
    let ready = false;
    const scaled = new Map();

    const CSS = `.ii{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:var(--ii);height:var(--ii);border-radius:50%;vertical-align:middle;margin-right:6px;
background-image:radial-gradient(circle at 50% 38%,#fff4da 0%,#ecd09a 52%,#a8763c 100%);box-shadow:0 0 0 2px var(--ii-ring),0 0 0 3px #3b2513,inset 0 -3px 6px rgba(80,40,10,.45)}
.item .ii,.shop-item .ii{float:left;margin:2px 9px 4px 1px}
.item .inv-buttons{clear:both}
.ii-ready .ii{background-image:var(--ii-sheet),radial-gradient(circle at 50% 38%,#fff4da 0%,#ecd09a 52%,#a8763c 100%);background-position:var(--ii-x) var(--ii-y),center;background-size:var(--ii-w) auto,100% 100%;background-repeat:no-repeat}
.ii[data-q]::after{content:"";position:absolute;left:50%;bottom:-5px;width:calc(var(--ii-q)*8px);height:8px;transform:translateX(-50%);background:radial-gradient(circle,var(--ii-ring) 0 2.4px,#2a1708 2.9px 3.8px,transparent 4px) 0 0/8px 8px repeat-x}
.ui-slot .ii[data-q]::after{display:none}
.forge-row>:first-child{flex:1 1 auto;min-width:0}
.rw-pic{display:flex;justify-content:center;margin-bottom:8px}.rw-pic .ii{margin:0}
.market-row .has-pic{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;text-align:left}.market-row .has-pic .ii{grid-row:span 2;margin:3px}
.inv-chieu{width:24px;height:24px;border-radius:5px;vertical-align:-6px;margin-right:4px}`;

    function load() {
        if (img || typeof Image === 'undefined') return;
        const st = document.createElement('style');
        st.textContent = CSS;
        document.head.appendChild(st);
        img = new Image();
        img.onload = () => {
            ready = true;
            document.documentElement.classList.add('ii-ready');
            document.documentElement.style.setProperty('--ii-sheet', `url("${SHEET}")`);
        };
        img.src = SHEET;
    }

    function bandOf(item) {
        if (item.huVo) return 'huvo';
        const named = typeof gearSeriesRealm === 'function' ? gearSeriesRealm(item) : -1;
        const realm = named >= 0 ? named : item.reqRealm || 0;
        return BANDS.find(b => realm >= b[0])[1];
    }

    function weaponKind(item) {
        const st = typeof state !== 'undefined' ? state : null;
        return [item.weapon, st && (st.daoPath || st.startPath)].find(k => k && AT[`w_${k}_pham`] != null) || 'kiem';
    }

    function gearKey(item) {
        const slot = item.slot || (item.type === 'weapon' ? 'weapon' : 'armor'), band = bandOf(item);
        if (slot === 'weapon') return `w_${weaponKind(item)}_${band}`;
        if (slot === 'ring') return `ring_${band}`;
        const def = SLOTS[slot];
        if (!def) return `a_robe_${band}`;
        const style = typeof gearStyleOf === 'function' ? gearStyleOf(item) : item.style, key = `${def[0]}_${def[1](style)}_${band}`;
        return AT[key] != null ? key : `${def[0]}_${def[1](null)}_${band}`;
    }

    const byName = (list, name, other) => (list.find(([re]) => re.test(name || '')) || [0, other])[1];
    const hanhOf = v => HANH[Array.isArray(v) ? v[0] : v] || HANH.Kim;

    function rawKey(item) {
        switch (item.type) {
            case 'weapon': case 'armor': return gearKey(item);
            case 'gem': return `gem_${['power', 'haste', 'leech', 'guard'].includes(item.gemKind) ? item.gemKind : 'power'}${Math.max(0, Math.min(GEM_TOP, Math.floor(item.tier) || 0))}`;
            case 'xp': return `xp_${byName(XP, item.name, 'ngoclinh')}`;
            case 'dan': return AT[item.dan] != null ? item.dan : 'huyet_1';
            case 'relic': return `relic_${byName(RELICS, item.name, 'thatbao')}`;
            case 'linhbao': { const key = `lb_${item.huVo ? 'chung_nguyen_luc' : item.linhBaoId || item.id}`; return AT[key] != null ? key : `tam_${hanhOf(item.element)}`; }
            case 'root': return (item.elements || []).length > 1 ? 'root_hon' : `root_${hanhOf(item.elements)}`;
            case 'root_frag': return `frag_${hanhOf(item.value?.elements || item.elements)}`;
            default: return TYPE_KEY[item.type] || UNKNOWN;
        }
    }

    /* Nguyên liệu rèn của một Giới; Âm Giới và nơi lạ dùng hình của Giới gần nhất */
    function matKey(world) {
        const w = world || (typeof currentLocation === 'function' && typeof state !== 'undefined' && state ? currentLocation()?.world : '');
        return AT[`mat_${w}`] != null ? `mat_${w}` : w === 'am' ? 'mat_tien' : 'mat_pham';
    }

    /* item là vật phẩm trong túi, hoặc tên hình / tên loại đồ rơi */
    function keyOf(item) {
        if (!item) return null;
        if (typeof item === 'string') {
            if (item === 'ore') return matKey();
            const key = ALIAS[item] || item;
            return AT[key] != null ? key : TYPE_KEY[key] || null;
        }
        const key = rawKey(item);
        return AT[key] != null ? key : UNKNOWN;
    }

    function ringOf(item) {
        if (item && item.quality != null && typeof GEAR_QUALITIES !== 'undefined' && GEAR_QUALITIES[item.quality]) return GEAR_QUALITIES[item.quality].color;
        if (item && item.type === 'gem' && typeof LB_GEM_KINDS !== 'undefined' && LB_GEM_KINDS[item.gemKind]) return LB_GEM_KINDS[item.gemKind].color;
        if (item && item.type === 'linhbao' && item.rarity != null && typeof actionRarityColor === 'function') return actionRarityColor(item.rarity) || '#c9a25a';
        return '#c9a25a';
    }

    /* HTML của một ô hình; size là cỡ hiển thị (px). Trả '' khi không có hình. */
    function html(item, size = 36) {
        const key = keyOf(item);
        if (!key) return '';
        load();
        const i = AT[key], it = typeof item === 'string' ? null : item;
        const pips = it && it.slot && size >= PIP_MIN ? Math.min(5, (it.quality || 0) + 1) : 0;
        return `<span class="ii" style="--ii:${size}px;--ii-x:${-(i % COLS) * size}px;--ii-y:${-Math.floor(i / COLS) * size}px;--ii-w:${COLS * size}px;--ii-ring:${ringOf(it)}${pips ? `;--ii-q:${pips}` : ''}" data-k="${key}"${pips ? ` data-q="${pips}"` : ''} aria-hidden="true"></span>`;
    }

    /* Vẽ lên canvas (đồ rơi ngoài thực địa). Thu nhỏ một lần cho mỗi cỡ rồi dùng lại, nét không vỡ khi canvas tắt làm mượt. Trả false nếu chưa có tranh. */
    function draw(g, item, x, y, size) {
        const key = keyOf(item);
        load();
        if (!ready || !key) return false;
        const m = typeof g.getTransform === 'function' ? g.getTransform() : null;
        const px = Math.max(8, Math.min(CELL * 2, Math.round(size * (m ? Math.hypot(m.a, m.b) || 1 : 1)))), id = `${key}|${px}`;
        let c = scaled.get(id);
        if (!c) {
            const i = AT[key];
            c = document.createElement('canvas');
            c.width = c.height = px;
            const h = c.getContext('2d');
            h.imageSmoothingEnabled = px < CELL;
            h.imageSmoothingQuality = 'high';
            h.drawImage(img, (i % COLS) * CELL, Math.floor(i / COLS) * CELL, CELL, CELL, 0, 0, px, px);
            if (scaled.size > 60) scaled.clear();
            scaled.set(id, c);
        }
        g.drawImage(c, x - size / 2, y - size / 2, size, size);
        return true;
    }

    return { html, draw, keyOf, matKey, bandOf, load, KEYS };
})();
