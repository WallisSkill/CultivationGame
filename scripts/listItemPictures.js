/* Liệt kê mọi vật phẩm trong dữ liệu game và hình của nó, báo lỗi khi hai loại khác nhau dùng chung một hình mà không có lý do:
   node scripts/listItemPictures.js [file.md] */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = { console, Math, Object, Array, JSON, Number, Infinity, Date, state: { name: 'x', daoPath: 'kiem', inventory: [], realmIndex: 0 }, log() { }, setTimeout() { }, setInterval() { }, addEventListener() { } };
ctx.window = ctx;
vm.createContext(ctx);
const load = f => vm.runInContext(read(f).replace(/^(const|let) (?=[A-Za-z_]+\b)/gm, 'var '), ctx);
['js/world/balance.js', 'js/base/physique.js', 'js/world/danduoc.js', 'js/base/itemicons.js', 'js/combat/board.js'].forEach(load);
const G = ctx, I = G.ItemIcons, fail = [], rows = [];
const add = (group, name, item, note = '') => { const key = I.keyOf(item); if (!key) fail.push(`${group}: ${name} không có hình`); if (key === 'chest' && item !== 'chest') fail.push(`${group}: ${name} rơi vào hình dự phòng`); rows.push({ group, name, key, note }); };

/* ---- trang bị: hệ tu x dải cảnh giới, kiểu dáng x dải cảnh giới ---- */
const REALMS = G.GEAR_SERIES.map((_, i) => i);
Object.keys(G.DAO_PATHS).forEach(p => { G.state.daoPath = p; REALMS.forEach(r => add('Vũ khí', `${G.DAO_PATHS[p].name} cầm · ${G.GEAR_SERIES[r]}`, G.makeGearItem(r, 'weapon', 0))); });
G.state.daoPath = 'kiem';
['armor', 'helm', 'boots', 'amulet'].forEach(slot => G.GEAR_STYLES[slot].forEach(style => REALMS.forEach(r => add(G.GEAR_SLOTS[slot].label, `kiểu ${style} · ${G.GEAR_SERIES[r]}`, { ...G.makeGearItem(r, slot, 0), style }))));
REALMS.forEach(r => add('Nhẫn', G.GEAR_SERIES[r], G.makeGearItem(r, 'ring', 0)));
G.GEAR_SLOT_IDS.forEach(slot => add('Đồ Hư Vô', G.GEAR_SLOTS[slot].label, G.makeHuVoGear(slot)));
G.GEAR_SLOT_IDS.forEach(slot => add('Mảnh rèn', G.GEAR_SLOTS[slot].label, `manh_${slot}`));

/* ---- linh bảo, tâm pháp, ngọc, linh căn ---- */
G.LINH_BAO.forEach(lb => add('Linh bảo', lb.name, G.makeLinhBao(lb.id, 0, 1, 1)));
add('Linh bảo', G.LINH_BAO_MAP[G.HU_VO_LB].name, G.makeLinhBao(G.HU_VO_LB, 0, 1, 1));
G.LINH_BAO_TAM_PHAP.forEach(lb => add('Tâm pháp', lb.name, G.makeLinhBao(lb.id, 0, 1, 1), 'mỗi hành một quyển'));
Object.keys(G.LB_GEM_KINDS).forEach(k => G.GEM_FUSION_NAMES.forEach((_, t) => { const g = G.makeGem(k, t); add('Linh ngọc', g.name, g); }));
['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'].forEach(e => { add('Linh căn', `${e} Linh Căn`, { type: 'root', elements: [e], rank: 0 }); add('Linh căn', `Mảnh ${e}`, { type: 'root_frag', value: { elements: [e], rank: 0 } }); });
add('Linh căn', 'Hỗn Nguyên (nhiều hệ)', { type: 'root', elements: ['Kim', 'Mộc'], rank: 0 });

/* ---- đan dược, thư quyển, thánh bảo: quét mọi chỗ trong mã có { name, type } nên món mới thêm cũng bị soát ---- */
const TYPES = 'xp|power|life|defense|consumable|heal|luck|phys_stone|phys_pill|relic', seen = new Set();
const files = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []);
files('js').filter(f => !f.includes('skills')).forEach(f => { for (const m of read(f).matchAll(new RegExp(`name: ?(["'])([^"']+)\\1, type: ?["'](${TYPES})["']`, 'g'))) if (!seen.has(m[2])) { seen.add(m[2]); add(m[3] === 'relic' ? 'Thánh bảo' : 'Đan, thư quyển', m[2], { type: m[3], name: m[2] }); } });
G.SAINT_XP_PILLS.forEach(p => add('Đan, thư quyển', p.name, { ...p, type: 'xp', name: `${p.name} [Đại Thánh Cảnh]` }));
G.danShopItems(1).forEach(p => add('Đan, thư quyển', p.name, p));

/* ---- nguyên liệu, đồ rơi, chợ đen, lệnh bài ---- */
Object.entries(G.MATERIAL_NAMES).forEach(([w, n]) => add('Nguyên liệu', n, I.matKey(w)));
Object.entries({ herb: 'Linh thảo', gold: 'Túi linh thạch', gem: 'Linh ngọc (chưa biết loại)', scroll: 'Quyển pháp bảo', lore: 'Bút ký cổ', chest: 'Bảo rương', stones: 'Linh thạch rời' }).forEach(([k, n]) => add('Đồ rơi trên bản đồ', n, k));
Object.entries({ cho_xp: 'Tụ Linh Tán', life: 'Diên Thọ Đan', cho_heal: 'Bổ Căn Đan', cho_pha_canh: 'Phá Cảnh Đan', cho_nghich_tho: 'Nghịch Thọ Đan', cho_huyet_te: 'Huyết Tế Phù', cho_cai_can: 'Cải Căn Dịch', scroll: 'Pháp Bảo Vô Danh', vault: 'Pháp Bảo Thượng Cổ', cho_ma_cot: 'Thiên Ma Cốt', cho_co_thu: 'Cổ Thụ Tâm', cho_ma_chu: 'Ma Chủ Tâm Kinh', starstone: 'Tinh Không Thạch' }).forEach(([k, n]) => add('Chợ đen', n, k));
Object.entries({ lenh_cong: 'Công Đức Lệnh', lenh_ngoai: 'Ngoại Vực Lệnh', lenh_don: 'Hỗn Độn Lệnh' }).forEach(([k, n]) => add('Lệnh bài', n, k));

/* ---- hai món khác nhau chung hình phải có lý do ---- */
const WHY = {
    power: 'cùng công dụng: sức mạnh vĩnh viễn', defense: 'cùng công dụng: phòng thủ vĩnh viễn', life: 'cùng công dụng: thêm tuổi thọ', heal: 'cùng công dụng: hồi sinh lực',
    scroll: 'cùng là pháp bảo chưa biết tên'
};
const by = new Map();
rows.forEach(r => { if (!by.has(r.key)) by.set(r.key, []); by.get(r.key).push(r); });
const shared = [];
by.forEach((list, key) => {
    const names = [...new Set(list.map(r => `${r.group}: ${r.name}`))];
    if (names.length < 2) return;
    const why = /^(w|a|h|b|m|ring)_/.test(key) ? 'cùng loại đồ, cùng dải cảnh giới' : /^tam_/.test(key) ? 'tâm pháp cùng hành' : WHY[key];
    if (!why) fail.push(`chung hình không lý do ${key}: ${names.join(', ')}`);
    else if (!/^(w|a|h|b|m|ring)_/.test(key)) shared.push(`- \`${key}\` (${why}): ${names.join(', ')}`);
});
/* Vân tay nét vẽ: không có hai ô trống hay trùng trong danh sách */
if (new Set(I.KEYS).size !== I.KEYS.length) fail.push('KEYS có tên trùng');
const used = new Set(rows.map(r => r.key)), idle = I.KEYS.filter(k => !used.has(k));

const old = r => ({ 'Vũ khí': 'weapon / weapon2', 'Đạo bào': 'armor / armor2', 'Đạo quan': 'helm / helm2', 'Vân hài': 'boots / boots2', 'Nhẫn': 'ring / ring2', 'Ngọc bội': 'amulet / amulet2', 'Đồ Hư Vô': '<ô đồ>2', 'Mảnh rèn': 'không có (chữ)', 'Linh bảo': 'tranh chiêu, nhiều món chung', 'Tâm pháp': 'tranh chiêu', 'Linh ngọc': '1 hình cho mỗi loại, không theo bậc', 'Linh căn': 'root (1 hình)', 'Nguyên liệu': 'ore (1 hình)', 'Chợ đen': 'emoji', 'Lệnh bài': 'emoji', 'Thánh bảo': 'tranh chiêu' })[r.group] || '';
const groups = [...new Set(rows.map(r => r.group))];
let md = `# Vật phẩm và hình của nó\n\n${rows.length} món đã soát, ${used.size} hình đang dùng trên ${I.KEYS.length} hình trong tranh.\n`;
groups.forEach(g => {
    const list = rows.filter(r => r.group === g), keys = new Map();
    list.forEach(r => { if (!keys.has(r.key)) keys.set(r.key, []); keys.get(r.key).push(r.name); });
    md += `\n## ${g}\nTrước đây: ${old(list[0]) || 'một hình chung cho loại'}\n\n${[...keys].map(([k, n]) => `- \`${k}\`: ${n.length > 3 ? `${n[0]} … ${n[n.length - 1]} (${n.length})` : n.join(', ')}`).join('\n')}\n`;
});
md += `\n## Chung hình có lý do\n${shared.join('\n')}\n\nHình có trong tranh mà không món nào ở trên dùng: ${idle.join(', ') || 'không có'}\n`;
if (process.argv[2]) fs.writeFileSync(process.argv[2], md);
fail.forEach(f => console.log('LỖI', f));
console.log(fail.length ? `${fail.length} lỗi` : `OK: ${rows.length} món, ${used.size} hình, ${idle.length} hình chưa dùng (${idle.join(', ')})`);
process.exit(fail.length ? 1 : 0);
