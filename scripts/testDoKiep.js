/* Bài test độ kiếp, không cần trình duyệt: node scripts/testDoKiep.js
   Chạy đủ mọi cảnh giới × chỗ ngồi × đồ mặc × hồi máu × người đứng gần × cách xử với người ở đó. Sai một điều là thoát mã 1. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { console, Math, Object, Array, JSON, Number, Date, Set, Map, Infinity, performance, state: { name: 'x', flags: {} }, log() { }, saveProgress() { }, renderAll() { }, playDialogue() { }, showToast() { }, recalculateStats() { }, checkRealmProgress() { }, sceneState: {}, owOn: () => false };
ctx.window = ctx;
vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/^const (?=[A-Za-z_]+\b)/gm, 'var ').replace(/^let (?=[A-Za-z_]+\b)/gm, 'var '), ctx, { filename: f });
['js/world/balance.js', 'js/base/physique.js', 'js/world/atlas.js', 'js/world/thienphu.js', 'js/world/trials.js', 'js/world/dokiep.js', 'js/action/skills.js'].forEach(load);
const G = ctx, fail = [], ok = (cond, text) => { count++; if (!cond) fail.push(text); };
let count = 0;

/* Người chơi giả: p là thực thể trên bản đồ, PhaKiep bản rút gọn */
const F = { now: 0, player: null, ctx: { fx: {} }, say() { }, syncFromScene() { } };
G.PhaKiep = { crowdN: 0, last: null, broken: false, field: () => F, maxHp: () => F.player.maxHp, boltMult() { return 1 + Math.min(2, this.crowdN * 0.25); }, bolt: () => false, setHp(h) { G.state.hp = F.player.hp = Math.max(1, Math.floor(h)); }, cut() { this.broken = true; G.state.activity = null; } };
G.PHA_KIEP = { cut: 0.4 };
G.DoKiep.scorch = () => { };

/* Một lần chịu kiếp trọn vẹn. gear: hệ số chỉ số so với mốc; mend: hồi máu mỗi giây; skill: dùng chiêu hồi và khiên đều tay */
function run({ realm, place, gear = 1, mend = 0, crowd = 0, how = null, skill = false, guard = 0, start = 1 }) {
    const t = G.trialFor(realm), ex = G.trialExpected(realm - 1), maxHp = Math.floor(ex.hp * gear);
    Object.assign(G.state, { realmIndex: realm - 1, totalMaxHp: maxHp, totalDef: ex.def * gear, hp: Math.floor(maxHp * start), activity: { type: 'trial', realm, place, total: t.minutes * 60, remaining: t.minutes * 60, mult: how === 'ganh' ? G.DO_KIEP.burden : 1, dan: how ? { how } : null } });
    F.player = { maxHp, hp: G.state.hp, dmgReduce: guard, shield: 0, elements: [] };
    F.now = 0;
    Object.assign(G.PhaKiep, { crowdN: crowd, broken: false });
    const a = G.state.activity, line = [];
    let fell = false, wave = 0, shots = 0;
    G.failTrial = () => { fell = true; G.state.activity = null; };
    for (let s = 0; s < a.total && G.state.activity; s++) {
        F.now += 1000;
        a.remaining--;
        if (skill && s % 10 === 0) { G.DoKiep.mend(F, a, 0.12); F.player.shield = maxHp * 0.18; F.player.shieldUntil = F.now + 5000; }
        G.state.hp = F.player.hp;
        if (!G.trialStrike(a, 1)) break;
        F.player.hp = G.trialMendCap(Math.min(maxHp, G.state.hp + maxHp * mend), maxHp);
        const k = 1 - a.remaining / a.total;
        if (how === 'mac') {
            if (wave < G.DO_KIEP.waves.length && k >= G.DO_KIEP.waves[wave]) { wave++; shots = 10; }
            if (shots && s % 2 === 0) { shots--; G.DoKiep.struck(F, a, { name: 'Lính tuần', x: 0, y: 0 }); }
        }
        line.push(F.player.hp / maxHp);
    }
    return { end: fell ? 0 : F.player.hp / maxHp, fell, cut: G.PhaKiep.broken, line, taken: a.taken };
}

const REALMS = Object.keys(G.BREAKTHROUGH_TRIALS).map(Number), PLACES = ['dung', 'phu', 'dan', 'hoang'], pc = v => `${Math.round(v * 100)}%`;
const table = [];
for (const realm of REALMS) {
    const tag = (o, x) => `cảnh ${realm}: ${o} → còn ${pc(x.end)}${x.fell ? ' (ngã)' : ''}${x.cut ? ' (đứt)' : ''}`;
    const by = Object.fromEntries(PLACES.map(place => [place, run({ realm, place })]));
    /* 1. Đồ đúng mức, đầy máu: chỗ nào cũng qua, nhưng mất máu thấy rõ */
    PLACES.forEach(place => {
        ok(!by[place].fell && by[place].end >= 0.12, tag(`đồ chuẩn, ${place}`, by[place]));
        ok(by[place].end <= 0.72, tag(`đồ chuẩn, ${place} mất quá ít`, by[place]));
    });
    /* 2. Đúng đất nhẹ hơn động phủ, động phủ nhẹ hơn ngoài trời (trừ khi đã chạm sàn giảm) */
    ok(by.dung.end >= by.phu.end && by.phu.end >= by.hoang.end, `cảnh ${realm}: thứ tự ưu đãi sai ${pc(by.dung.end)} ${pc(by.phu.end)} ${pc(by.hoang.end)}`);
    ok(by.dung.end - by.hoang.end >= 0.02, `cảnh ${realm}: đúng đất không khác ngoài trời`);
    /* 3. Đồ mạnh gấp ba hay ba mươi lần, thể chất hồi 0,3% hoặc 4% mỗi giây: máu vẫn phải giảm */
    for (const gear of [3, 30]) for (const mend of [0, 0.003, 0.04]) for (const place of PLACES) {
        const x = run({ realm, place, gear, mend });
        ok(!x.fell, tag(`đồ ×${gear}, hồi ${mend}`, x));
        ok(x.end <= 0.82, tag(`đồ ×${gear}, hồi ${mend}, ${place}: gần như không mất máu`, x));
        ok(x.line[Math.floor(x.line.length * 0.26)] <= 0.96, `cảnh ${realm}: tới 26% kiếp vẫn còn ${pc(x.line[Math.floor(x.line.length * 0.26)])} máu (đồ ×${gear}, hồi ${mend}, ${place})`);
    }
    /* 4. Hồi máu có ích nhưng có trần */
    const m0 = run({ realm, place: 'hoang' }), m1 = run({ realm, place: 'hoang', mend: 0.04 });
    ok(m1.end > m0.end && m1.end - m0.end <= 0.32, `cảnh ${realm}: hồi máu đổi ${pc(m1.end - m0.end)}`);
    /* 5. Chiêu hồi, khiên đáng dùng, nhưng không xóa sạch sét */
    const s1 = run({ realm, place: 'hoang', skill: true });
    ok(s1.end > m0.end + 0.05 && s1.end <= 0.9, tag('dùng chiêu hồi và khiên', s1));
    const s2 = run({ realm, place: 'dung', skill: true, guard: 0.3, mend: 0.04, gear: 30 });
    ok(s2.end <= 0.95, tag('mọi thứ đỡ đòn cùng lúc', s2));
    /* 6. Gánh sét thay: nặng hơn, đồ chuẩn vẫn sống */
    const g = run({ realm, place: 'dan', how: 'ganh' });
    ok(g.end < by.dan.end, `cảnh ${realm}: gánh sét không nặng hơn`);
    ok(!run({ realm, place: 'dan', how: 'ganh', skill: true }).fell, `cảnh ${realm}: gánh sét, dùng chiêu mà vẫn ngã`);
    /* 7. Mặc kệ: ngồi im thì đứt kiếp, chịu dùng chiêu thì có cửa qua */
    const m = run({ realm, place: 'dan', how: 'mac' }), ms = run({ realm, place: 'dan', how: 'mac', skill: true, mend: 0.003 });
    ok(m.cut || m.fell || m.end < by.dan.end - 0.1, tag('mặc kệ, ngồi im', m));
    ok(!ms.cut && !ms.fell, tag('mặc kệ, có dùng chiêu', ms));
    ok(ms.end < run({ realm, place: 'dan', skill: true, mend: 0.003 }).end, tag('bị người ta đánh mà máu lại nhiều hơn', ms));
    /* 8. Càng đông người đứng trong vòng càng nặng, đông quá thì ngã */
    const crowd = [0, 1, 2, 4].map(n => run({ realm, place: 'hoang', crowd: n }).end);
    ok(crowd.every((v, i) => !i || v <= crowd[i - 1]), `cảnh ${realm}: đông người không nặng hơn ${crowd.map(pc)}`);
    /* 9. Không mặc gì, hoặc vào kiếp lúc nửa máu: phải thấy nguy */
    const bare = run({ realm, place: 'hoang', gear: 0.45 }), half = run({ realm, place: 'hoang', start: 0.5 });
    ok(bare.end < m0.end, `cảnh ${realm}: đồ kém mà không khác`);
    ok(half.end < 0.2, tag('vào kiếp lúc nửa máu', half));
    /* 10. Trần máu chỉ đi xuống khi không dùng chiêu */
    const c = run({ realm, place: 'hoang', gear: 3, mend: 0.04 }).line;
    ok(c.every((v, i) => !i || v <= c[i - 1] + 0.0101), `cảnh ${realm}: máu hồi vượt trần`);
    if (realm % 3 === 1) table.push([realm, pc(by.dung.end), pc(by.phu.end), pc(by.hoang.end), pc(run({ realm, place: 'hoang', gear: 3, mend: 0.003 }).end), pc(s1.end), pc(g.end), m.cut ? 'đứt' : pc(m.end), ms.cut ? 'đứt' : pc(ms.end), pc(bare.end)]);
}

/* 11. Đất bị phá: chỉ khi ngồi ngoài trời và không ai che */
ok(G.doKiepRadius('dung', null, 1) === 0 && G.doKiepRadius('phu', null, 1) === 0, 'đúng đất, động phủ không được phá cảnh');
ok(G.doKiepRadius('dan', 'den', 1) === 0 && G.doKiepRadius('dan', 'ganh', 1) === 0, 'đã đền hoặc gánh sét thì không phá nhà');
ok(G.doKiepRadius('dan', null, 1) <= G.DO_KIEP.rCalm && G.doKiepRadius('dan', 'mac', 1) === G.DO_KIEP.r1, 'mặc kệ mới phá rộng');
ok([0, 0.25, 0.5, 0.75, 1].map(k => G.doKiepRadius('hoang', null, k)).every((v, i, l) => !i || v > l[i - 1]), 'vùng cháy phải lan dần');

/* 12. Chọn chỗ ngồi */
G.EMPTY_WORLDS ||= [];
G.LOCATION_NPCS = Object.fromEntries(Object.keys(G.LOCATIONS).map(k => [k, ['a', 'b']]));
for (const [loc, room, home, want] of [['yeu_ha', null, 'yeu_ha', 'dung'], ['yeu_ha', { own: true }, 'yeu_ha', 'dung'], ['van_tien', { own: true }, 'yeu_ha', 'phu'], ['van_tien', null, 'yeu_ha', 'dan'], ['ma_uyen', null, 'yeu_ha', 'hoang']]) {
    G.state.location = loc; G.sceneState.room = room;
    ok(G.DoKiep.place({ loc: home }) === want, `ngồi ở ${loc}${room ? ' trong động phủ' : ''}: ra ${G.DoKiep.place({ loc: home })}, đúng là ${want}`);
}

/* 13. Chiêu nào dùng được trong kiếp */
const skills = [...(G.ACTION_SKILLS || [])], use = skills.filter(d => G.doKiepSupport(d));
ok(skills.length > 20 && use.length >= 3 && use.length < skills.length, `chiêu dùng được trong kiếp: ${use.length}/${skills.length}`);
skills.filter(d => d.type === 'heal' || d.type === 'shield').forEach(d => ok(G.doKiepSupport(d), `${d.name} phải dùng được`));
skills.filter(d => !d.params?.heal && !d.params?.regen && !d.params?.shield && !d.params?.selfHeal && !d.params?.selfShield && !d.guard).forEach(d => ok(!G.doKiepSupport(d), `${d.name} không được dùng`));

/* 14. Kiếp Văn: nhỏ, không nhân dồn */
G.state.kiepVan = REALMS;
ok(G.kiepVanBonus() <= 1.32, `đủ Kiếp Văn cộng ${G.kiepVanBonus()}`);
G.state.kiepVan = undefined;
ok(G.kiepVanBonus() === 1, 'chưa có Kiếp Văn thì không cộng');

console.log('Máu còn lại khi xong kiếp, người mặc đồ chuẩn trừ cột ghi khác');
console.log(['cảnh', 'đúng đất', 'động phủ', 'hoang', 'đồ×3+hồi', 'có dùng chiêu', 'gánh sét', 'mặc kệ', 'mặc kệ+chiêu', 'đồ kém'].join(' | '));
table.forEach(r => console.log(r.join(' | ')));
if (fail.length) { console.log(`\nLỖI ${fail.length}/${count}:\n` + fail.slice(0, 40).join('\n')); process.exit(1); }
console.log(`\nOK ${count} phép thử`);
