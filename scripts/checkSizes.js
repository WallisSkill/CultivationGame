/* Kiểm cỡ mọi nhân vật: mọi bộ tranh, mọi khung, mọi đường vẽ, mọi cỡ màn, mọi cảnh diễn phải theo một thước (js/action/tamvoc.js).
   Chạy: node scripts/checkSizes.js [-v]   (cần Chrome; đặt CHROME=... nếu cài chỗ khác). Khoảng nửa phút. Dòng cuối là OK, hoặc danh sách chỗ lệch.
   1. Tranh: mỗi khung của mỗi bộ, đầu phải đúng cỡ đầu lúc đứng yên và gót phải nằm đúng vạch.
   2. Vẽ thật: người chơi, NPC, dân, địch, trùm, khách qua mạng, trẻ con, ở mọi trạng thái, trên nhiều cỡ màn: người lớn nào cũng cùng một cỡ.
   3. Kịch bản: người diễn không được tự ghi cỡ; trẻ con ghi tre, chân thân ghi phapThan. */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const root = path.join(__dirname, '..'), chi = process.argv.includes('-v');
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.log('Không thấy Chrome: đặt biến CHROME rồi chạy lại'); process.exit(1); }
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/json' };
const nghi = ms => new Promise(r => setTimeout(r, ms));

/* Chạy trong trang */
async function trongTrang() {
    const loi = [], dem = { bo: 0, khung: 0, ve: 0, canh: 0 };
    const defs = await (await fetch('assets/chars/manifest.json')).json(), chung = defs._common;
    /* Vật dưới chân, dáng ngồi có chủ ý: gót hay đầu nằm khác vạch */
    const RIENG = { npc_na_tra: 'bánh xe lửa dưới chân', npc_quan_am: 'đài sen', npc_nhu_lai: 'đài sen', npc_khach_da: 'tượng đá ngồi, ra trận mới đứng dậy' };
    const GOT = [90, 96], DAU = { idle: 0.6, walk: 0.7, cast: 0.65, hit: 0, attack: 0, fly: 0.7, hover: 0.7 };

    /* ---------- 1. tranh ---------- */
    const ids = Object.keys(defs).filter(id => id[0] !== '_' && !id.startsWith('k_'));
    const kiemBo = async id => {
        const D = { ...chung, ...(defs._sets?.[defs[id].set] || null), ...defs[id] };
        const blob = await (await fetch('assets/chars/' + D.img)).blob(), im = await createImageBitmap(blob);
        const c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(im, 0, 0);
        const px = g.getImageData(0, 0, im.width, im.height).data, W = im.width;
        im.close();
        dem.bo++;
        if (D.cw !== chung.cw || D.ch !== chung.ch || D.fh !== TamVoc.O || D.ay !== chung.ay) { loi.push(`${id}: ô tranh ${D.cw}x${D.ch}, cao ${D.fh}, gót ${D.ay}: khác bộ chung`); return; }
        const xau = {};
        const dau = n => { const [hx, hy] = D.heads?.[n] || [0, 0]; return [(n % D.cols) * D.cw + D.ax + hx - 11, Math.floor(n / D.cols) * D.ch + Math.floor(24.5 + hy + (D.hd || 0)) - 9]; };
        for (const ten in D.cells) {
            const [pose, view] = ten.split('_'), kieu = pose.replace(/\d+/, ''), n = D.cells[ten], x0 = (n % D.cols) * D.cw, y0 = Math.floor(n / D.cols) * D.ch;
            dem.khung++;
            if (kieu === 'death' || kieu === 'meditate' || RIENG[id]) continue;
            let got = -1;
            for (let y = D.ch - 1; y > 60 && got < 0; y--) for (let x = D.ax - 16; x < D.ax + 17; x++) if (px[((y0 + y) * W + x0 + x) * 4 + 3] > 128) { got = y; break; }
            /* Đang lơ lửng thì gậy buông thõng xuống dưới gót cũng được */
            if (got < GOT[0] || (got > GOT[1] && kieu !== 'hover' && kieu !== 'fly')) (xau.got = xau.got || []).push(`${ten}=${got}`);
            if (!DAU[kieu]) continue;
            const goc = D.cells['idle0_' + view];
            if (goc == null) continue;
            const [ax, ay] = dau(n), [bx, by] = dau(goc);
            /* Đầu nhấp nhô lệch một điểm so với số ghi thì vẫn là cùng cỡ: lấy chỗ khớp nhất */
            let dung = 0;
            for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
            let khop = 0;
            for (let y = 0; y < 18; y++) for (let x = 0; x < 22; x++) {
                const a = ((ay + dy + y) * W + ax + dx + x) * 4, b = ((by + y) * W + bx + x) * 4, A = px[a + 3] > 128, B = px[b + 3] > 128;
                if (A === B && (!A || Math.abs(px[a] - px[b]) + Math.abs(px[a + 1] - px[b + 1]) + Math.abs(px[a + 2] - px[b + 2]) < 60)) khop++;
            }
            dung = Math.max(dung, khop);
            }
            if (dung / 396 < DAU[kieu]) (xau.dau = xau.dau || []).push(`${ten}=${(dung / 396).toFixed(2)}`);
        }
        if (xau.got) loi.push(`${id}: gót lệch vạch ở ${xau.got.length} khung: ${xau.got.slice(0, 5).join(' ')}`);
        if (xau.dau) loi.push(`${id}: đầu khác cỡ lúc đứng yên ở ${xau.dau.length} khung: ${xau.dau.slice(0, 5).join(' ')}`);
    };
    const hang = ids.slice();
    await Promise.all(Array.from({ length: 6 }, async () => { while (hang.length) await kiemBo(hang.pop()); }));

    /* ---------- 2. vẽ thật ---------- */
    let ghi = null;
    const P = CanvasRenderingContext2D.prototype, goc = P.drawImage, board = document.createElement('canvas');
    board.width = 700; board.height = 700;
    P.drawImage = function (im, ...a) {
        if (ghi && this.canvas === board && this.globalAlpha > 0.6 && im instanceof HTMLCanvasElement && (im.height === 100 || im.height === 300) && im.width > im.height * 1.6 && im.width < im.height * 1.7) {
            const T = this.getTransform();
            ghi.push(Math.hypot(T.a, T.b) * (a.length === 4 ? a[2] / im.width : 1) * im.height / 100);
        }
        return goc.call(this, im, ...a);
    };
    const g = board.getContext('2d');
    const ve = (s, may, fn) => { TamVoc.nhin(s, may, may * THIEN_KIEP.zoom); g.setTransform(s, 0, 0, s, 0, 0); ghi = []; fn(); const r = ghi; ghi = null; dem.ve++; return r; };
    const cho = async look => { for (let i = 0; i < 60; i++) { const f = ActionPainter.frame(look, { state: 'idle', force: true }); if (!f.pending) return; await new Promise(r => setTimeout(r, 40)); } };
    const L = (sprite, x = {}) => ({ sprite, body: /_f$/.test(sprite) ? 'f' : 'm', hair: '#1b1b22', robe: '#6d7f9a', trim: '#c9b98f', sash: '#5a4a3a', ...x });
    const nguoi = [
        ['người chơi', { side: 'player', r: 20, look: playerLook() }], ['NPC đứng', { side: 'player', isNpc: true, r: 18, look: NPCS.thiet_lao?.look || L('npc_thiet_lao') }],
        ['dân đi đường', { side: 'player', r: 16, look: L('out_peasant_f') }], ['địch thường', { side: 'foe', r: 22, tier: 'Thường', look: L('foe_bandit') }],
        ['thống lĩnh', { side: 'foe', r: 28, tier: 'Thống lĩnh', look: L('foe_truy_binh') }], ['trùm hình người', { side: 'foe', r: 34, boss: true, tier: 'Boss', look: L('npc_thong_thien') }],
        ['đồng đội', { side: 'ally', r: 18, look: L('out_martial_m') }], ['thần', { side: 'player', r: 18, look: L('npc_tien_de') }],
        ['Na Tra', { side: 'player', r: 18, look: L('x', { sprite: undefined, special: 'child' }) }]
    ];
    const TT = ['idle', 'move', 'run', 'attack', 'cast', 'parry', 'dodge', 'stagger', 'meditate', 'fly', 'fly_sword', 'fly_step'];
    for (const [, e] of nguoi) await cho(e.look);
    const THU = ['wolf', 'tiger', 'dragon', 'golem'];
    for (const kind of THU) for (const boss of [false, true]) for (let i = 0; i < 60 && !ActionBestiary.frame(kind, { state: 'idle', boss }).atlas; i++) await new Promise(r => setTimeout(r, 40));
    /* Cỡ màn thật: máy tính 720p tới 4K, điện thoại dọc và ngang, ba mức đồ họa, lúc độ kiếp máy quay lùi ra */
    const MAN = [0.45, 0.667, 0.8, 1, 1.1, 1.25, 1.33, 1.45, 1.54, 1.67, 1.8, 2, 2.3, 2.7, 3.2, 4];
    const lech = new Map(), them = (ai, tt) => lech.set(ai, (lech.get(ai) || new Set()).add(tt));
    for (const s of MAN) for (const lui of [1, 0.85, THIEN_KIEP.zoom]) {
        const chuan = (TamVoc.nhin(s * lui, s, s * THIEN_KIEP.zoom), TamVoc.px);
        if (s >= 1 && lui !== 0.85 && !Number.isInteger(chuan)) loi.push(`màn ${s}: cỡ ${chuan} không phải số nguyên`);
        for (const [ten, goc0] of nguoi) for (const tt of TT) {
            const e = { x: 80 / s + 40, y: 120, state: tt, facing: 0, statuses: [], noBar: true, hp: 1, maxHp: 1, anim: { name: tt, t: 0 }, elements: [], name: '', flying: tt.startsWith('fly'), flyState: tt, ...goc0 };
            const k = ve(s * lui, s, () => { try { ActionFx.drawEntity(g, e, performance.now()); } catch (err) { loi.push(`${ten} ${tt}: ${err.message}`); } });
            if (!k.length) them(ten, `${tt}: không vẽ gì`);
            else if (k.some(v => Math.abs(v - chuan) > 0.02)) them(ten, `màn ${s}${lui < 1 ? ' lùi' : ''} ${tt} = ${[...new Set(k.map(v => v.toFixed(2)))].join('/')} thay vì ${chuan.toFixed(2)}`);
        }
        /* Dân cư, khách ngồi trong điện, người diễn đang quỳ: đi qua NhipSong */
        for (const co of [0.68, 0.92, 1, 1.06]) for (const pose of ['idle', 'walk', 'sit', 'bow', 'work', 'fly', 'raise']) {
            const look = L('out_peasant_m'), a = { x: 80 / s + 40, y: 120, face: 1, pose, moving: pose === 'walk', seed: 1, scale: co, memo: {}, per: 1.2, step: { rest: 8 }, unit: { look, name: 'Dân', side: 'player', ref: { look, name: 'Dân' } } };
            const k = ve(s * lui, s, () => NhipSong.units.art.draw(g, a, performance.now()));
            if (!k.length || k.some(v => Math.abs(v - chuan) > 0.02)) them('dân cư ghi cỡ ' + co, `màn ${s} ${pose} = ${k.map(v => v.toFixed(2)).join('/')} thay vì ${chuan.toFixed(2)}`);
        }
        /* Thú, quái: thường, tinh anh, thống lĩnh hay trùm cũng cùng độ thô điểm ảnh với người */
        if (s >= 0.8 && lui === 1) for (const kind of THU) for (const [tier, r] of [['Thường', 22], ['Tinh anh', 25], ['Thống lĩnh', 28], ['Boss', 34]]) {
            const e = { x: 80, y: 120, r, tier, boss: tier === 'Boss', kind, name: '', ref: { name: '', kind, tier }, side: 'foe', state: 'idle', facing: 0, statuses: [], noBar: true, hp: 1, maxHp: 1, elements: [] };
            const fig = ActionSprites.figureOf(e), rec = ActionSprites.frameFor(fig, { state: 'idle', t: 0, facing: 0 });
            if (rec?.pixel !== 2 || !rec.atlas) continue;
            TamVoc.nhin(s);
            const co = Math.max(0.75, Math.min(2.4, r / 16)) * (tier === 'Boss' ? 1.15 : 1), v = TamVoc.thu(rec, co) * rec.fh / rec.canvas.height * s;
            dem.ve++;
            if (Math.abs(v - TamVoc.px) > 0.02) them('quái ' + kind, `màn ${s} ${tier} = ${v.toFixed(2)} thay vì ${TamVoc.px}`);
        }
        /* Khổng lồ: đúng bội số đã ghi */
        for (const id in TamVoc.NGOAI_LE.khongLo) {
            const look = L(id); await cho(look);
            const k = ve(s, s, () => ActionFx.drawEntity(g, { x: 80, y: 120, r: 18, state: 'idle', facing: 1, statuses: [], noBar: true, hp: 1, maxHp: 1, elements: [], name: '', side: 'player', look }, performance.now())), px = TamVoc.px * TamVoc.NGOAI_LE.khongLo[id];
            if (!k.length || k.some(v => Math.abs(v - px) > 0.03)) them(id, `màn ${s} = ${k.join('/')} thay vì ${px}`);
        }
    }
    lech.forEach((v, ai) => loi.push(`${ai}: ${v.size} chỗ lệch cỡ: ${[...v].slice(0, 3).join('; ')}`));
    /* Trẻ con: thấp hơn người lớn, đầu vẫn đúng cỡ */
    TamVoc.nhin(1);
    { const a = ActionSprites.frameFor({ type: 'char', look: L('out_peasant_m') }, { state: 'idle' }), b = ActionSprites.frameFor({ type: 'char', look: TamVoc.tre(L('out_peasant_m')) }, { state: 'idle' }), q = b.height / a.height; if (!(q > 0.7 && q < 0.9)) loi.push(`trẻ con cao ${q.toFixed(2)} lần người lớn, đáng ra 0,7 tới 0,9`); }

    /* ---------- 3. kịch bản ---------- */
    const kiemVai = (tag, vai) => Object.entries(vai || {}).forEach(([id, d]) => {
        if (!d || d.prop || d.creature) return;
        const boss = d.foe && (BOSSES[d.foe] || (typeof WAY_FOES !== 'undefined' && BOSSES[WAY_FOES[d.foe]])), thu = boss && !boss.npc && !boss.look;
        if (d.scale && d.scale !== 1 && !thu) loi.push(`${tag}: ${id} tự ghi scale ${d.scale}; trẻ con ghi tre: 1, chân thân ghi phapThan`);
    });
    const manh = s => (s?.phan || [s]).filter(Boolean);
    Object.entries(CUTSCENES).forEach(([id, s]) => { dem.canh++; manh(s).forEach(p => { kiemVai(id, p.cast); (p.beats || []).forEach(b => { if (b[1] === 'scale' && !p.cast?.[b[2]]?.phapThan && !p.cast?.[b[2]]?.creature) loi.push(`${id}: ${b[2]} đổi cỡ giữa cảnh mà không phải chân thân`); }); }); });
    Object.entries(typeof CANH_TAY !== 'undefined' ? CANH_TAY : {}).forEach(([id, h]) => { dem.canh++; kiemVai(id, h.vai); });
    return { loi, dem };
}

(async () => {
    const may = http.createServer((q, r) => {
        let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
        const f = path.join(root, path.normalize(p));
        if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
        r.writeHead(200, { 'content-type': LOAI[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    });
    await new Promise(r => may.listen(0, '127.0.0.1', r));
    const cong = may.address().port, ho = fs.mkdtempSync(path.join(os.tmpdir(), 'co-'));
    const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${ho}`, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
    const dong = async ma => { chrome.kill(); may.close(); await nghi(300); try { fs.rmSync(ho, { recursive: true, force: true }); } catch { } process.exit(ma); };
    const qua = setTimeout(() => { console.log('Quá 100 giây mà chưa xong'); dong(1); }, 100000);
    try {
        let ws, id = 0; const doi = {};
        for (let i = 0; i < 80 && !ws; i++) { await nghi(150); try { const p = fs.readFileSync(path.join(ho, 'DevToolsActivePort'), 'utf8').split('\n')[0], t = (await (await fetch(`http://127.0.0.1:${p}/json`)).json()).find(x => x.type === 'page'); ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); } catch { ws = null; } }
        const nem = [];
        ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) doi[m.id](m); if (m.method === 'Runtime.exceptionThrown') nem.push((m.params.exceptionDetails.exception?.description || '').slice(0, 200)); };
        const goi = (method, params = {}) => new Promise(r => { doi[++id] = m => r(m.result || m); ws.send(JSON.stringify({ id, method, params })); });
        const js = async (x, ten) => { const r = await goi('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails && ten) throw new Error(ten + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };
        await goi('Runtime.enable');
        /* Máy chủ trò chuyện không cần: trỏ vào cổng chết cho khỏi đụng máy chủ thật */
        await goi('Page.navigate', { url: `http://127.0.0.1:${cong}/?ws=ws://127.0.0.1:9/ws` });
        for (let i = 0; i < 100; i++) { if (await js(`document.readyState === 'complete' && typeof TamVoc !== 'undefined' && typeof NhipSong !== 'undefined' && typeof CUTSCENES !== 'undefined' && typeof ActionFx !== 'undefined' && !!NhipSong.units?.art`)) break; await nghi(150); }
        const { loi, dem } = await js(`(${trongTrang})()`, 'Phần kiểm hỏng');
        console.log(`${dem.bo} bộ tranh, ${dem.khung} khung, ${dem.ve} lượt vẽ thật, ${dem.canh} cảnh diễn`);
        nem.forEach(e => loi.push('trang ném lỗi: ' + e));
        loi.slice(0, chi ? Infinity : 60).forEach(e => console.log('LỆCH', e));
        console.log(loi.length ? `${loi.length} lỗi` : 'OK');
        clearTimeout(qua);
        await dong(loi.length ? 1 : 0);
    } catch (e) { console.log('Hỏng:', e.message); await dong(1); }
})();
