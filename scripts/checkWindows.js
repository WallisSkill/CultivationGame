/* Mở mọi bảng của game ở mọi hệ tu, nhiều cảnh giới, với đủ mọi pháp bảo và tâm pháp: không bảng nào được ném lỗi hay hiện chữ undefined, NaN.
   Chạy: node scripts/checkWindows.js [-v]   (cần Chrome; đặt CHROME=... nếu cài chỗ khác). Dòng cuối là OK, hoặc danh sách lỗi. */
const { moTrang } = require('./trangChrome.js'), chi = process.argv.includes('-v');

/* Chạy trong trang */
async function trongTrang() {
    const loi = new Map(), dem = { nhanVat: 0, bang: 0, mon: 0, nguoi: 0 };
    const ghi = (cho, e) => { const k = `${cho}: ${e}`; loi.set(k, (loi.get(k) || 0) + 1); };
    const thu = (cho, fn) => { try { return fn(); } catch (e) { ghi(cho, `${e.message} ${(e.stack || '').split('\n').slice(1, 3).map(s => s.trim().replace(/https?:\/\/[^/]+\//, '').replace(/\?v=[^:]*/, '')).join(' < ')}`); } };
    const XAU = /\b(undefined|NaN|Infinity)\b|\[object Object\]/;
    /* Mã ảnh nhúng trong thẻ cũng có thể chứa chữ NaN: chỉ xét phần chữ người chơi đọc */
    const xau = (cho, html) => { const t = String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '); if (XAU.test(t)) ghi(cho, `hiện chữ "${t.slice(0, 160)}"`); };
    const soi = cho => { const t = document.body.innerText, m = XAU.exec(t); if (m) ghi(cho, `hiện chữ "${t.slice(Math.max(0, m.index - 40), m.index + 30).replace(/\s+/g, ' ')}"`); };
    const dongHet = () => { [...document.querySelectorAll('.ink-win.open')].forEach(w => closeGameWindow(w.dataset.win)); for (let i = 0; i < 8; i++) { const m = visibleModals(); if (!m.length) break; m.forEach(x => { if (!closeModal(x)) x.remove(); }); } };
    /* Không để trận hay việc dài nào tự chạy trong lúc kiểm */
    window.confirm = () => false; window.alert = () => { }; window.prompt = () => null;
    const BANG = ['openActionSkills', 'openAllHall', 'openAtlasBook', 'openBlackMarket', 'openBountyBoard', 'openCourt', 'openDaoHall', 'openDoiCong', 'openDongPhu', 'openForge', 'openFoundSect', 'openGemFusionModal', 'openGuide', 'openHuVoOrders', 'openPhuKhach', 'openPhysique', 'openPillExchange', 'openRankedBoard', 'openResources', 'openServiceShop', 'openShopModal', 'openThienPhu', 'openTianjiaoBoard', 'openTienNoKho', 'openToiUuTran', 'openWay', 'openWayPick', 'openWorldBoss'];
    const CUA = [...document.querySelectorAll('.ink-win')].map(w => w.dataset.win).filter(n => n !== 'map');
    const pathIds = Object.keys(DAO_PATHS), REALM = [0, 5, 9, 14, 19, 21, 23, 25, 27, 28, 32];
    const chung = LINH_BAO.filter(b => b.chung).map(b => b.id);
    state.name = 'Kiểm'; state.root = { elements: ['Kim', 'Hỏa'], rank: 4, base: 'Kim', isHybrid: true }; state.inventory = state.inventory || [];
    initWorldState();
    const luot = [];
    pathIds.forEach((p, i) => { luot.push([p, REALM[i % REALM.length]], [p, 32]); });
    REALM.forEach((r, i) => luot.push([pathIds[i % pathIds.length], r]));
    for (const [p, r] of luot) {
        const ten = `${p}/${REALMS[r]}`;
        dem.nhanVat++;
        state.race = DAO_PATHS[p].race; state.daoPath = p; state.realmIndex = r; state.realmStage = 1; state.activity = null; state.currentEnemy = null; state.dead = false; state.age = 20; state.maxAge = 1e9;
        const b = baseStatsFor(r, 1, 4); state.power = b.power; state.defense = b.defense; state.maxHp = b.hp;
        state.location = Object.values(LOCATIONS).find(l => l.world === worldTierOfRealm(r).id).id;
        state.board = []; state.actionSkills = null;
        /* Đã làm xong mọi việc chính tuyến dưới cảnh giới này */
        const moi = MAIN_QUESTS.findIndex(q => q.needs[0] > r || (q.needs[0] === r && q.needs[1] > 1));
        state.questActive = []; state.flags = {}; state.questDone = MAIN_QUESTS.slice(0, Math.max(0, (moi < 0 ? MAIN_QUESTS.length : moi) - 1)).map(q => { if (q.reward?.flag) state.flags[q.reward.flag] = true; return q.id; });
        for (let w = 0; w <= r; w++) state.flags['world_' + worldTierOfRealm(w).id] = true;
        state.inventory = LINH_BAO.filter(x => x.id && makeLinhBao(x.id)).map((x, i) => makeLinhBao(x.id, Math.min(i % 5, maxLinhBaoGradeForRealm(r)), 1, i % 6));
        state.inventory.push(...GEAR_SLOT_IDS.map(s => ({ ...makeGearItem(r, s, 2), equipped: true })));
        thu(ten + ' dựng nhân vật', () => { ensureBoardState(); ensureActionSkills(); recalculateStats(); state.hp = state.totalMaxHp; });
        /* Mang bốn môn tâm pháp hồi linh lực vào đúng ô */
        thu(ten + ' gắn tâm pháp', () => ActionSkills.tamOwned().filter(it => chung.includes(it.linhBaoId)).forEach(it => actionEquip(ACTION_ACTIVE_SLOTS + asLbBand(it), it.uid)));
        /* Dòng mô tả của từng món ở từng kiểu dùng */
        [...state.inventory.filter(x => x.type === 'linhbao'), ...ActionSkills.tamOwned()].forEach(it => {
            dem.mon++;
            ['active', 'passive', 'ult'].forEach(k => thu(`${it.name} (${k})`, () => { xau(`${it.name} (${k})`, actionUiSkillLine(ActionSkills.lbSkill(it, k))); }));
            thu(`${it.name} (chi tiết)`, () => { xau(`${it.name} (chi tiết)`, invLbFieldHTML(invLbField(it))); });
        });
        for (const c of CUA) { dem.bang++; thu(`${ten} cửa sổ ${c}`, () => { if (c === 'skills') openActionSkills(); else openGameWindow(c); renderAllImmediate(); }); soi(`cửa sổ ${c}`); thu(`${ten} đóng ${c}`, dongHet); }
        for (const f of BANG) { if (typeof window[f] !== 'function') continue; dem.bang++; thu(`${ten} ${f}`, () => { window[f](); renderAllImmediate(); }); soi(f); thu(`${ten} đóng ${f}`, dongHet); }
        /* Mở rộng từng món trong bảng kỹ năng, và chọn từng ô */
        thu(`${ten} chọn ô`, () => { openActionSkills(); for (let i = 0; i < state.board.length; i++) { ACTION_UI.pick = i; ACTION_UI.detail = state.board[i]; renderActionSkillsModal(); } ACTION_UI.pick = ACTION_UI.detail = null; });
        soi('chọn ô'); dongHet();
        await new Promise(x => setTimeout(x, 30));
    }
    /* Nói chuyện với mọi người */
    for (const k in NPCS) { dem.nguoi++; thu(`nói chuyện ${k}`, () => openNpcTalk(k)); dongHet(); if (dem.nguoi % 60 === 0) await new Promise(x => setTimeout(x, 10)); }
    await new Promise(x => setTimeout(x, 1500));
    return { loi: [...loi].map(([k, n]) => n > 1 ? `${k} (${n} lần)` : k), dem };
}

moTrang(trongTrang, { han: 110, sanSang: `typeof LINH_BAO !== 'undefined' && typeof openActionSkills === 'function' && typeof openGameWindow === 'function' && typeof visibleModals === 'function'` }).then(({ kq: { loi, dem }, nem }) => {
    [...new Set(nem)].forEach(e => loi.push('trang ném lỗi: ' + e));
    console.log(`${dem.nhanVat} nhân vật, ${dem.bang} lượt mở bảng, ${dem.mon} món, ${dem.nguoi} người nói chuyện`);
    loi.slice(0, chi ? Infinity : 60).forEach(e => console.log('LỖI', e));
    console.log(loi.length ? `${loi.length} lỗi` : 'OK');
    process.exitCode = loi.length ? 1 : 0;
}, e => { console.log('Hỏng:', e.message); process.exitCode = 1; });
