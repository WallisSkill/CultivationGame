/* Đánh thử thật mọi trùm của chính tuyến: dựng nhân vật, mở trận trong trang game thật, cho một người máy ra chiêu liên tục rồi đo.
   Ba kiểu nhân vật: vua (đồ thường), manh (đồ và pháp bảo tốt nhất), dinh (thêm Hỗn Độn thể, linh căn cao nhất). Trùm từ Thánh Cảnh trở lên phải trụ
   được ít nhất 6 giây, không đòn nào ăn quá một phần năm máu, và phải thắng được khi tới đúng cảnh giới với đồ tốt.
   Chạy: node scripts/testBosses.js [trùm,trùm] [cảnh giới,cảnh giới] [-v]   (cần Chrome). Dòng cuối là OK, hoặc danh sách trận quá dễ. */
const { moTrang } = require('./trangChrome.js');
const [chon = '', canh = ''] = process.argv.slice(2).filter(a => a[0] !== '-'), chi = process.argv.includes('-v');

/* Chạy trong trang: đồng hồ giả để một trận vài chục giây chỉ mất một chớp */
async function trongTrang() {
    const CHON = [], CANH = [];
    window.confirm = () => false; window.alert = () => { };
    localStorage.setItem('tt_quality', 'thap');
    state.name = 'Thử Trận'; state.root = { elements: ['Kim', 'Hỏa'], rank: 4, base: 'Kim', isHybrid: true }; state.inventory = [];
    initWorldState();
    /* Trang không tự vẽ nữa: chỉ mình đây bước từng nhịp */
    let gio = performance.now(); performance.now = () => gio; window.requestAnimationFrame = () => 0;
    const NHAN = { manh: { pham: 4, hiem: 5, cap: 100 }, vua: { pham: 1, hiem: 2, cap: 1 }, dinh: { pham: 4, hiem: 5, cap: 100, the: { id: 'hon_don', stage: 3, hidden: null }, can: ROOT_RANKS.length - 1 } };
    const dung = (r, s, kieu, he = 'kiem') => {
        const k = NHAN[kieu];
        state.root.rank = k.can ?? 4; state.physique = k.the || { id: 'pham', stage: 0, hidden: null };
        Object.assign(state, { race: DAO_PATHS[he].race, daoPath: he, realmIndex: r, realmStage: s, activity: null, currentEnemy: null, dead: false, age: 20, maxAge: 1e9, board: [], actionSkills: null, flags: {}, questDone: [], questActive: [], thienPhu: null, autoHunt: false });
        const b = baseStatsFor(r, s, state.root.rank); state.power = b.power; state.defense = b.defense; state.maxHp = b.hp; state.hp = b.hp;
        state.location = Object.values(LOCATIONS).find(l => l.world === worldTierOfRealm(r).id).id;
        for (let w = 0; w <= r; w++) state.flags['world_' + worldTierOfRealm(w).id] = true;
        state.inventory = GEAR_SLOT_IDS.map(x => ({ ...makeGearItem(r, x, Math.min(k.pham, GEAR_QUALITIES.length - 1)), equipped: true }));
        ensureBoardState();
        const g = maxLinhBaoGradeForRealm(r), band = actionBandOfRealm(r);
        for (let i = 0; i < 5; i++) {
            const ung = LINH_BAO.filter(x => { const d = asDesignOf(x.id); return d.cat === ACTION_CATEGORIES[i].id && d.band <= band && (!x.path || x.path === he); }).sort((a, c) => asDesignOf(c.id).band - asDesignOf(a.id).band || (c.path === he) - (a.path === he));
            const it = ung[0] && makeLinhBao(ung[0].id, g, k.cap, k.hiem);
            if (it) { state.inventory.push(it); state.board[i] = it.uid; }
        }
        ensureActionSkills(); recalculateStats(); state.hp = state.totalMaxHp;
    };
    const danh = (mo, tranMax = 150) => {
        window._battleActive = false; state.currentEnemy = null;
        mo();
        if (!ActionArena.running) { const e = state.currentEnemy; if (e && typeof runBoardBattle === 'function') runBoardBattle(); }
        const A = ActionArena; if (!A.running) return { hong: 'không mở trận' };
        const boss = A.foes.find(f => f.boss) || A.foes[0], p = A.player, mau = boss.maxHp;
        const goc = A.applyRaw; let don = 0, an = 0;
        A.applyRaw = function (t, n, k) { const a = t.hp, r = goc.call(this, t, n, k); if (t === boss) don = Math.max(don, (a - t.hp) / mau); if (t === p) an += Math.max(0, a - t.hp) / p.maxHp; return r; };
        const t0 = A.now; let i = 0;
        try {
            while (A.running && boss.hp > 0 && p.hp > 0 && (A.now - t0) / 1000 < tranMax) {
                gio += ACTION_STEP_MS; A.now += ACTION_STEP_MS; A.input.aim.x = boss.x; A.input.aim.y = boss.y; A.input.attackHeld = true;
                if (i % 12 === 0) { A.input.queue.push(['relic', 'thanthong', 'skill:0', 'skill:1', 'skill:2', 'skill:3', 'skill:4'][(i / 12) % 7]); if (p.charge && (i / 12) % 7 === 0) A.releaseCharge(A.now); }
                /* Đứng xa quá thì bước lại gần, như người chơi thật */
                const xa = Math.hypot(boss.x - p.x, boss.y - p.y) > 180; A.input.keys.clear();
                if (xa) { if (Math.abs(boss.x - p.x) > 40) A.input.keys.add(boss.x > p.x ? 'KeyD' : 'KeyA'); if (Math.abs(boss.y - p.y) > 40) A.input.keys.add(boss.y > p.y ? 'KeyS' : 'KeyW'); }
                A.step(A.now, ACTION_STEP_MS / 1000); i++;
            }
        } finally { A.applyRaw = goc; }
        const r = { giay: (A.now - t0) / 1000, don, an, con: boss.hp / mau, chet: p.hp <= 0 };
        if (A.running) A.close();
        state.currentEnemy = null; window._battleActive = false; document.querySelectorAll('.world-modal').forEach(m => m.remove());
        return r;
    };
    const cua = {}; MAIN_QUESTS.forEach(q => { try { questAllSteps(q).forEach(s => { if (s.boss && !cua[s.boss]) cua[s.boss] = q; }); } catch { } });
    const ids = CHON.length ? CHON : Object.keys(cua).filter(id => !BOSSES[id].scriptedLoss);
    const out = [];
    for (const id of ids) {
        const q = cua[id], n = q?.needs || [BOSSES[id].realm, BOSSES[id].stage || 0];
        const muc = CANH.length ? CANH.map(r => [r, 3]) : [n];
        for (const [r, s] of muc) for (const kieu of ['vua', 'manh', 'dinh']) {
            const lan = [];
            for (let l = 0; l < 3; l++) { try { dung(r, s, kieu, ['kiem', 'phap', 'ma'][l]); lan.push(danh(() => spawnBoss(id, q))); } catch (e) { lan.push({ hong: e.message + ' ' + (e.stack || '').split('\n')[1] }); } }
            out.push({ id, cao: BOSSES[id].realm >= TRUM_CAO.tu, can: n, r, s, kieu, lan });
            await new Promise(x => setTimeout(x, 0));
        }
    }
    return out;
}

const ma = trongTrang.toString().replace('const CHON = []', `const CHON = ${JSON.stringify(chon.split(',').filter(Boolean))}`).replace('CANH = []', `CANH = ${JSON.stringify(canh.split(',').filter(Boolean).map(Number))}`);
moTrang(ma, { han: 110, sanSang: `typeof MAIN_QUESTS !== 'undefined' && typeof spawnBoss === 'function' && typeof ActionArena !== 'undefined' && typeof ThanThong !== 'undefined'` }).then(({ kq, nem }) => {
    kq.forEach(x => console.log(`${x.id} (nhiệm vụ ${x.can}) người ${x.r}.${x.s} ${x.kieu}: ` + x.lan.map(l => l.hong ? 'HỎNG ' + l.hong : `${l.giay.toFixed(1)}s đòn to ${Math.round(l.don * 100)}% ăn ${Math.round(l.an * 100)}%${l.chet ? ' CHẾT' : l.con > 0 ? ` còn ${Math.round(l.con * 100)}%` : ''}`).join(' | ')));
    const loi = [...new Set(nem)].slice(0, 5).map(e => 'trang ném lỗi: ' + e);
    kq.forEach(x => {
        const ten = `${x.id} người ${x.r}.${x.s} ${x.kieu}`, hong = x.lan.find(l => l.hong);
        if (hong) return loi.push(`${ten}: ${hong.hong}`);
        if (!x.cao || x.r < x.can[0]) return;
        if (x.lan.some(l => !l.chet && l.giay < 6)) loi.push(`${ten}: trùm chết quá nhanh`);
        if (x.lan.some(l => l.don > 0.2)) loi.push(`${ten}: có đòn ăn ${Math.round(Math.max(...x.lan.map(l => l.don)) * 100)}% máu trùm`);
        if (x.kieu !== 'vua' && x.lan.every(l => l.chet || l.con > 0)) loi.push(`${ten}: không thắng nổi`);
    });
    loi.forEach(e => console.log('LỖI', e));
    console.log(loi.length ? `${loi.length} lỗi` : 'OK');
    process.exitCode = loi.length ? 1 : 0;
}, e => { console.log('Hỏng:', e.message); process.exitCode = 1; });
