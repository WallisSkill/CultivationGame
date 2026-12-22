/* Icon vật phẩm vẽ tay (assets/items/items.webp): một sprite sheet nhỏ theo loại/bậc, tải lười khi cần.
   Chưa tải xong hoặc lỗi thì giữ icon cũ (emoji) làm dự phòng. Viền màu theo phẩm chất. */
const ItemIcons = (() => {
    const SHEET = 'assets/items/items.webp?v=1';
    const CELL = 64;
    const COLS = 8;
    const KEYS = ['weapon', 'weapon2', 'armor', 'armor2', 'helm', 'helm2', 'boots', 'boots2',
        'ring', 'ring2', 'amulet', 'amulet2', 'pill_xp', 'pill_power', 'pill_life', 'pill_def',
        'pill_heal', 'luck', 'root', 'gem_power', 'gem_haste', 'gem_leech', 'gem_guard', 'herb',
        'ore', 'stones', 'pouch', 'scroll', 'book', 'chest', 'relic'];
    const AT = Object.fromEntries(KEYS.map((k, i) => [k, i]));
    const TYPE_KEY = { xp: 'pill_xp', power: 'pill_power', life: 'pill_life', defense: 'pill_def', consumable: 'pill_heal', dan: 'pill_heal',
        heal: 'pill_heal', luck: 'luck', root: 'root', phys_stone: 'ore', phys_pill: 'pill_life', root_frag: 'root', relic: 'relic', linhbao: 'relic' };
    const LOOT_KEY = { herb: 'herb', ore: 'ore', gold: 'pouch', gem: 'gem_haste', scroll: 'scroll', lore: 'book', chest: 'chest', stones: 'stones' };
    const FALLBACK = { pill_xp: '📿', pill_power: '💊', pill_life: '🍑', pill_def: '🛡️', pill_heal: '🧪', luck: '🍀', root: '🌱',
        relic: '💠', herb: '🌿', ore: '🪨', stones: '💎', pouch: '💰', scroll: '📜', book: '📖', chest: '🎁' };
    let img = null;
    let ready = false;

    const CSS = `.ii{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:var(--ii);height:var(--ii);border-radius:50%;vertical-align:middle;margin-right:6px;
background-image:radial-gradient(circle at 50% 38%,#fff4da 0%,#ecd09a 52%,#a8763c 100%);box-shadow:0 0 0 2px var(--ii-ring),0 0 0 3px #3b2513,inset 0 -3px 6px rgba(80,40,10,.45)}
.ii>i{font-style:normal;line-height:1}
.item .ii,.shop-item .ii{float:left;margin:2px 9px 4px 1px}
.item .inv-buttons{clear:both}
.ii-ready .ii{background-image:var(--ii-sheet),radial-gradient(circle at 50% 38%,#fff4da 0%,#ecd09a 52%,#a8763c 100%);background-position:var(--ii-x) var(--ii-y),center;background-size:var(--ii-w) auto,100% 100%;background-repeat:no-repeat}
.ii-ready .ii>i{display:none}`;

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

    function keyOf(item) {
        if (!item) return null;
        if (typeof item === 'string') return AT[item] != null ? item : LOOT_KEY[item] || TYPE_KEY[item] || null;
        if ((item.type === 'weapon' || item.type === 'armor') && item.slot) {
            const high = (item.quality || 0) >= 3 || (item.reqRealm || 0) >= 9 || (typeof gearGateTier === 'function' && gearGateTier(item));
            return item.slot + (high ? '2' : '');
        }
        if (item.type === 'gem') return 'gem_' + (AT['gem_' + item.gemKind] != null ? item.gemKind : 'power');
        return TYPE_KEY[item.type] || null;
    }

    function fallbackOf(item, key) {
        if (item && item.slot && typeof GEAR_SLOTS !== 'undefined' && GEAR_SLOTS[item.slot]) return GEAR_SLOTS[item.slot].icon;
        if (item && item.type === 'gem' && typeof LB_GEM_KINDS !== 'undefined' && LB_GEM_KINDS[item.gemKind]) return LB_GEM_KINDS[item.gemKind].icon;
        return FALLBACK[key.replace(/2$/, '')] || '✦';
    }

    function ringOf(item) {
        if (item && item.quality != null && typeof GEAR_QUALITIES !== 'undefined' && GEAR_QUALITIES[item.quality]) return GEAR_QUALITIES[item.quality].color;
        if (item && item.type === 'gem' && typeof LB_GEM_KINDS !== 'undefined' && LB_GEM_KINDS[item.gemKind]) return LB_GEM_KINDS[item.gemKind].color;
        return '#c9a25a';
    }

    /* HTML của một ô icon; size là cỡ hiển thị (px). Trả '' khi vật phẩm không có icon trong sheet. */
    function html(item, size = 36) {
        const key = keyOf(item);
        if (!key) return '';
        load();
        const i = AT[key];
        return `<span class="ii" style="--ii:${size}px;--ii-x:${-(i % COLS) * size}px;--ii-y:${-Math.floor(i / COLS) * size}px;--ii-w:${COLS * size}px;--ii-ring:${ringOf(typeof item === 'string' ? null : item)}" data-k="${key}" aria-hidden="true"><i style="font-size:${Math.round(size * 0.55)}px">${fallbackOf(typeof item === 'string' ? null : item, key)}</i></span>`;
    }

    /* Vẽ icon lên canvas (vật phẩm rơi ngoài thực địa). Trả false nếu sheet chưa sẵn để caller vẽ emoji cũ. */
    function draw(g, item, x, y, size) {
        const key = keyOf(item);
        load();
        if (!ready || !key) return false;
        const i = AT[key];
        g.drawImage(img, (i % COLS) * CELL, Math.floor(i / COLS) * CELL, CELL, CELL, x - size / 2, y - size / 2, size, size);
        return true;
    }

    return { html, draw, keyOf, load, KEYS };
})();
