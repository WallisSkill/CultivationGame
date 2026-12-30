/* Kiểm mọi cảnh diễn: cảnh nhập vai cũ, cảnh viết tay (canhtay.js) và cảnh tự dựng của cả năm đạo lộ.
   Chạy: node scripts/checkScenes.js [-v]  (-v in danh sách nhiệm vụ có cảnh viết tay) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const files = eval(fs.readFileSync(path.join(__dirname, 'simulateBalance.js'), 'utf8').match(/\n(\['js\/world\/balance[\s\S]*?\])\.forEach/)[1]);
const ctx = { console, Math, Object, Array, JSON, Number, Infinity, performance, setTimeout, state: { name: 'Vân Du', origin: 'thuy', location: '', questActive: [], questDone: [], storyChoices: {} }, log() { }, showToast() { }, addEventListener() { }, requestAnimationFrame() { } };
ctx.window = ctx;
vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/\bconst (?=[A-Z_]+\b)/g, 'var ').replace(/^const (ActionCutscene|SanKhau|CanhDien) =/gm, 'var $1 ='), ctx, { filename: f });
files.forEach(load);
if (vm.runInContext('typeof questIntro', ctx) === 'undefined') vm.runInContext(fs.readFileSync(path.join(root, 'js/world/world.js'), 'utf8').match(/^function questIntro[\s\S]*?^}/m)[0], ctx);
['js/action/cutscene.js', 'js/action/sankhau.js', 'js/world/canhtay.js', 'js/world/canhdien.js'].forEach(load);
const nguon = fs.readdirSync(path.join(root, 'js/world')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(root, 'js/world', f), 'utf8')).join('\n');
const FX_TEN = [...new Set([...fs.readFileSync(path.join(root, 'js/action/fx.js'), 'utf8').matchAll(/'([a-z_]+)'/g)].map(m => m[1]))];
/* Đạo cụ có thật: tên nằm trong bảng vẽ của js/world (phu_ là tiền tố của đồ trong nhà, đuôi _thien, _no... là chất liệu) */
ctx.coDaoCu = k => { const ten = k.startsWith('phu_po_') ? k.slice(4).replace(/_[a-z]+$/, '') : k.replace(/^phu_/, '').replace(/_s$/, ''); return new RegExp(`\\b${ten.replace(/^po_/, '(po_)?')}(_@)?['"]?\\s*[:,\\]]`).test(nguon); };
const out = vm.runInContext(`(() => {
    const loi = new Set(), dung = {}, dem = { tay: 0, tu: 0, cau: 0 };
    const kiem = (s, tag) => { const parts = s.phan || [s]; parts.forEach(p => { if (p.loc && !LOCATIONS[p.loc]) loi.add(tag + ': nơi lạ ' + p.loc); if (p.dien && typeof PO_GIAN !== 'undefined' && !PO_GIAN[p.dien]) loi.add(tag + ': gian lạ ' + p.dien); Object.entries(p.cast || {}).forEach(([k, d]) => { if (d.prop && !coDaoCu(d.prop)) loi.add(tag + ': đạo cụ lạ ' + d.prop); if (d.foe && !BOSSES[d.foe] && !(typeof WAY_FOES !== 'undefined' && WAY_FOES[d.foe])) loi.add(tag + ': trùm lạ ' + d.foe); if (!d.at) loi.add(tag + ': ' + k + ' thiếu chỗ đứng'); }); (p.beats || []).forEach(b => { if (b[1] === 'wfx' && !HIEU_UNG.has(b[2])) loi.add(tag + ': hiệu ứng lạ ' + b[2]); if (b[1] === 'strike' && b[4]?.fx && !HIEU_UNG.has(b[4].fx)) loi.add(tag + ': hiệu ứng lạ ' + b[4].fx); if (b[1] === 'say' && !String(b[3] || '').trim()) loi.add(tag + ': câu trống'); }); }); ActionCutscene.validate(s, tag).forEach(e => loi.add(e)); };
    const lamCanh = (segs, tag) => { let s; try { s = CanhDien.build(segs, { title: 'x' }); } catch (e) { loi.add(tag + ': dựng hỏng ' + e.message + (e.stack || '').split('\\n')[1]); return; } if (!s) return; const tay = segs.some(CanhDien.handOf); dem[tay ? 'tay' : 'tu']++; dem.cau += segs.flatMap(x => x.lines).length; if (tay) segs.forEach(x => { if (!CanhDien.handOf(x)) return; const k = CanhDien.keysOf(x.q, x.part, x.b).find(k => CANH_TAY[k]); (dung[k] = dung[k] || new Set()).add(state.way); }); kiem(s, tag); };
    [...Object.entries(CUTSCENES)].forEach(([id, s]) => kiem(s, id));
    ['mon', 'an', 'sat', 'tan', 'khai'].forEach(way => {
        state.way = way; applyWayStory();
        Object.values(QUEST_INDEX).forEach(Q => [null, ...Object.keys(Q.branches || {})].forEach(b => {
            const tag = way + '/' + Q.id + (b ? '#' + b : ''), intro = CanhDien.linesOf(Q.id, 'mo', b);
            if (intro.length) lamCanh([{ q: Q.id, part: 'mo', lines: intro, b }], tag + '.mo');
            questStepsFor(Q, b).forEach((s, i) => {
                const tk = s.boss ? CanhDien.talker(s) : null, seg = { q: Q.id, part: 'b' + i, lines: s.say || [], b, foe: s.boss && !tk ? s.boss : null, foeNpc: tk };
                if (seg.lines.length) lamCanh([seg], tag + '.b' + i);
                (s.choice?.options || []).forEach((v, k) => v.say?.length && lamCanh([{ q: Q.id, part: 'chon' + i, lines: v.say, b }], tag + '.chon' + i + '/' + k));
                (s.sayIf || []).forEach(v => lamCanh([{ ...seg, lines: v.say }], tag + '.b' + i + '?'));
                const t = { q: Q.id, part: 't' + i, b, lines: [] };
                if (i && CanhDien.keysOf(Q.id, 't' + i, b).some(k => CANH_TAY[k])) { t.lines = CanhDien.handOf(t).loi || []; if (!t.lines.length) loi.add(tag + '.t' + i + ': cảnh trước trận không có lời'); lamCanh([t], tag + '.t' + i); }
            });
            if (Q.outro?.length) lamCanh([{ q: Q.id, part: 'ket', lines: Q.outro, b }], tag + '.ket');
        }));
        ENDINGS.forEach(e => lamCanh([{ q: 'ending', part: e.id, lines: CanhDien.linesOf('ending', e.id) }], way + '/ending.' + e.id));
    });
    Object.keys(CANH_TAY).forEach(k => { if (!dung[k]) loi.add('cảnh viết tay không ai dùng: ' + k); });
    /* Mẫu câu không khớp lời của đường nào thì là viết sai chữ */
    Object.entries(CANH_TAY).forEach(([k, h]) => (h.khi || []).concat(h.doi || []).forEach(([re]) => { if (typeof re !== 'number' && !(MAU_KHOP[k] || []).some(t => re.test(t))) loi.add('mẫu không khớp câu nào: ' + k + ' ' + re); }));
    return { loi: [...loi], dem, dung: Object.fromEntries(Object.entries(dung).map(([k, v]) => [k, [...v]])) };
})()`.replace('const loi = new Set()', `const HIEU_UNG = new Set(${JSON.stringify(FX_TEN)});
    const MAU_KHOP = {}; { const own = CanhDien.build; CanhDien.build = (segs, o) => { segs.forEach(s => { const k = CanhDien.keysOf(s.q, s.part, s.b).find(k => CANH_TAY[k]); if (k) (MAU_KHOP[k] = MAU_KHOP[k] || []).push(...s.lines.map(l => l[1])); }); return own(segs, o); }; }
    const loi = new Set()`), ctx);
if (process.argv.includes('-v')) Object.entries(out.dung).forEach(([k, w]) => console.log(k, w.length === 5 ? '' : w.join('+')));
console.log(`${out.dem.tay} cảnh viết tay, ${out.dem.tu} cảnh tự dựng, ${out.dem.cau} câu; ${Object.keys(out.dung).length} khóa viết tay được dùng`);
out.loi.forEach(e => console.log('LỖI', e));
console.log(out.loi.length ? `${out.loi.length} lỗi` : 'OK');
process.exit(out.loi.length ? 1 : 0);
