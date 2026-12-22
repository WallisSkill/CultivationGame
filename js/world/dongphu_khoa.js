/* ===========================================================
   KHÓA ĐỘNG PHỦ: phong ấn trước cửa động.
   - Mỗi cửa động có ổ khóa riêng. Khóa, mở được cả khi đứng cạnh cửa bên ngoài (đi vắng) lẫn khi ở bên trong (ở nhà). Khóa rồi thì không ai xin vào được.
   - Người cảnh giới cao hơn chủ có thể đứng trước cửa cưỡng ép phá khóa: càng cao càng nhanh, hơn trên hai cảnh giới thì vỡ ngay.
   - Khóa vỡ thì ai cũng gõ cửa được như thường; chủ phải trả linh thạch để sửa rồi mới khóa lại được.
   - Máy của chủ quyết định: tự tính thời gian cần phá và tự đếm, tin của người phá chỉ là lời xin. Chủ tắt game thì cửa đóng, không phá được.
   state.phuKhoa = { [nơi]: 1 đang khóa | 2 khóa vỡ }. Hồ sơ công khai: ô thứ sáu của look.phu.a[nơi]. Tin pvp_relay: 'pha' { loc, s: 1 bắt đầu, 2 xong, 0 thôi }
=========================================================== */
const PHU_KHOA = {
    /* Số giây phá theo số cảnh giới hơn chủ; hơn trên hai cảnh giới thì ngay lập tức */
    seconds: gap => (gap > 2 ? 0 : gap === 2 ? 25 : gap === 1 ? 60 : Infinity),
    refs: [8, 16, 32, 70, 150], reach: 190, slackMs: 1500, side: 104
};

const PhuKhoa = {
    breaking: null, raids: new Map(), fx: null,

    book() { return (state.phuKhoa = state.phuKhoa || {}); },
    of(loc = state.location) { return this.book()[loc] || 0; },
    cost(loc = state.location) { return phuCost(PHU_KHOA.refs[dongPhuAt(loc)?.grade || 0]); },

    changed(loc) {
        if (loc === state.location) this.fx = { at: performance.now(), on: this.of(loc) };
        phuDoorsChanged(); PhuKhach.announce(); PhuTrong.bar(true);
        if (sceneState.room) sceneState.spots = PhuTrong.spots();
        const m = document.getElementById('phuKhachModal'); if (m && m.style.display !== 'none' && m.innerHTML) openPhuKhach();
        if (typeof saveProgress === 'function') saveProgress(true);
    },

    verb(loc = state.location) { return ['Khóa cửa', 'Mở khóa', 'Sửa khóa'][this.of(loc)]; },

    /* Chủ bấm: khóa, mở, hoặc trả linh thạch sửa khóa vỡ */
    async toggle(loc = state.location) {
        if (!dongPhuAt(loc)) return;
        const now = this.of(loc);
        if (now === 2) {
            const cost = this.cost(loc);
            if (!await showConfirm(`Phong ấn đã vỡ. Trả <b>${formatNumber(cost)} linh thạch</b> để khắc lại rồi khóa cửa?`, { confirmText: 'Sửa khóa', cancelText: 'Để sau' })) return;
            if (this.of(loc) !== 2 || !dongPhuPay(PHU_KHOA.refs[dongPhuAt(loc).grade], 'Sửa khóa')) return;
            this.book()[loc] = 1; log(`🔒 Khắc lại phong ấn, tốn ${formatNumber(cost)} linh thạch. Cửa động phủ đã khóa.`); showToast('Khóa đã sửa, cửa đã đóng', 'good');
        } else if (now === 1) {
            delete this.book()[loc]; this.raids.clear(); log('🔓 Ngươi thu phong ấn, cửa động phủ mở khóa.'); showToast('Đã mở khóa', 'info');
        } else {
            this.book()[loc] = 1; const n = [...PhuKhach.guests.values()].filter(g => g.loc === loc).length;
            [...PhuKhach.asks].forEach(([id, a]) => { if (a.loc === loc) PhuKhach.answer(id, false); });
            log(`🔒 Phong ấn hiện trước cửa, động phủ đã khóa.${n ? ` ${n} khách bên trong vẫn ở lại.` : ''}`); showToast('Đã khóa cửa', 'good');
        }
        this.changed(loc);
    },

    /* ---------- người phá khóa ---------- */
    async face(d) {
        const p = PhuKhach.people.get(d.id), gap = (state.realmIndex || 0) - (p?.realmIndex || 0), need = PHU_KHOA.seconds(gap), name = sectEscape(d.name);
        if (this.breaking) { showToast('Đang dồn lực phá khóa rồi.', 'info'); return; }
        if (!p || need === Infinity) { showDialog({ message: `Phong ấn khóa kín động phủ của <b>${name}</b>. Sức ngươi chưa lay nổi nó.`, buttons: [{ text: 'Quay đi' }] }); return; }
        const how = need ? `Dồn lực trong ${need} giây, phải đứng yên trước cửa.` : 'Ngươi hơn chủ nhân quá xa, chạm tay là vỡ.';
        if (!await showConfirm(`Động phủ của <b>${name}</b> đang khóa. Cưỡng ép phá phong ấn? ${how} Chủ nhân sẽ biết ngay.`, { confirmText: 'Phá khóa', cancelText: 'Thôi' })) return;
        if (sceneState.room || OpenWorld.pocket || state.location !== (d.loc || state.location) || !PhuTrong.canMove()) return;
        this.breaking = { id: d.id, name: d.name, loc: state.location, at: Date.now(), need: need * 1000 };
        PhuKhach.send(d.id, 'pha', { loc: state.location, s: 1 });
        if (need) showToast(`Bắt đầu phá khóa động phủ của ${d.name}`, 'warn'); else this.tick();
    },
    /* Cửa đang phá, tính theo khung hiện tại */
    doorOf(b) { return phuNearDoors().find(d => d.id === b.id && (d.loc || state.location) === b.loc) || null; },
    stop(text, tell = true) { const b = this.breaking; if (!b) return; this.breaking = null; if (tell) PhuKhach.send(b.id, 'pha', { loc: b.loc, s: 0 }); if (text) showToast(text, 'warn'); },

    tick() {
        const b = this.breaking, now = Date.now();
        this.raids.forEach((r, id) => { if (now - r.at > r.need + 20000) this.raids.delete(id); });
        if (!b) return;
        const d = this.doorOf(b);
        if (b.sent) { if (now - b.sent > 15000) this.stop('Không thấy động tĩnh gì, phong ấn vẫn còn nguyên.'); return; }
        if (!d || d.lock !== 1 || d.offline || !window.matchConnected) return this.stop(d?.offline ? 'Chủ nhân vừa rời đi, cửa động đóng kín.' : 'Phong ấn không còn ở đó nữa.');
        if (sceneState.room || state.location !== b.loc || window._battleActive || state.activity || Math.hypot(d.x - sceneState.x, d.y + PHU_STEP - sceneState.y) > PHU_KHOA.reach || (typeof ActionField !== 'undefined' && ActionField.anyEngaged?.())) return this.stop('Bị cắt ngang, phong ấn khép lại như cũ.');
        if (now - b.at < b.need) return;
        b.sent = now; PhuKhach.wait = { id: b.id, loc: b.loc, pvp: d.pvp, at: now }; PhuKhach.send(b.id, 'pha', { loc: b.loc, s: 2 });
    },

    /* ---------- máy của chủ ---------- */
    raid(from, data) {
        const loc = data?.loc, p = PhuKhach.people.get(from) || onlinePlayers.get(from), s = Number(data?.s), r = this.raids.get(from);
        if (!p || typeof loc !== 'string' || !dongPhuAt(loc)) return;
        if (s === 0) { if (r) { this.raids.delete(from); log(`🔒 ${p.name} đã thôi phá khóa động phủ của ngươi.`); PhuTrong.bar(true); } return; }
        if (this.of(loc) !== 1) { this.raids.delete(from); if (s === 2) PhuKhach.asked(from, { loc }); return; }
        const need = PHU_KHOA.seconds((p.realmIndex || 0) - (state.realmIndex || 0)) * 1000;
        if (!Number.isFinite(need)) { PhuKhach.send(from, 'khong', { why: 'cung' }); return; }
        if (s === 1) {
            if (!r && this.raids.size >= 5) return;
            this.raids.set(from, { loc, at: Date.now(), need, name: p.name });
            const text = need ? `${p.name} đang cưỡng ép phá khóa động phủ của ngươi, còn ${need / 1000} giây` : `${p.name} chạm tay vào phong ấn của ngươi`;
            log(`⚠️ ${text}.`); showToast(text, 'warn'); PhuTrong.bar(true); return;
        }
        if (s !== 2 || !r || r.loc !== loc || Date.now() - r.at < need - PHU_KHOA.slackMs) return;
        this.raids.clear(); this.book()[loc] = 2;
        log(`💥 ${p.name} phá vỡ phong ấn động phủ của ngươi ở ${LOCATIONS[loc].name}. Sửa khóa tốn ${formatNumber(this.cost(loc))} linh thạch.`); showToast(`${p.name} đã phá khóa động phủ của ngươi`, 'warn');
        this.changed(loc);
        if (PhuKhach.guests.size < PHU_GUESTS_MAX) PhuKhach.welcome(from, loc); else PhuKhach.send(from, 'khong', { why: 'chat' });
    },

    /* ---------- điểm bấm và hình ---------- */
    /* Ngoài cửa của mình: ổ khóa nằm cạnh lối vào */
    spots() { return phuNearDoors().filter(d => d.mine).map(d => ({ id: 'phu', icon: '🔒', bare: true, lockOf: d, x: d.x + PHU_KHOA.side, y: d.y + PHU_STEP + 4, label: this.verb(d.loc || state.location), action: () => phuVia(d.loc || state.location, () => this.toggle()) })); },
    roomSpot(room) { return { id: 'phu_khoa', icon: '🔒', bare: true, x: room.cx + 96, y: room.fy + room.R.h - 26, label: this.verb(), action: () => this.toggle() }; },

    /* Phong ấn: hai vòng trận xoay ngược nhau, chữ triện quanh vòng, xiềng chéo và lá bùa 封. crack 0..1: vết nứt khi đang bị phá */
    seal(g, x, y, R, now, { broken = false, crack = 0, grow = 1, squash = 1 } = {}) {
        const t = now / 1000, live = broken ? 0.3 : 1, rgb = broken ? '170,120,110' : crack ? '255,150,90' : '255,206,110', beat = 0.75 + 0.25 * Math.sin(t * (crack ? 9 : 2)), jit = crack ? (Math.sin(t * 61) + Math.sin(t * 47)) * 1.6 * crack : 0;
        g.save(); g.translate(x + jit, y); g.scale(grow, grow * squash);
        if (!broken) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * beat; g.drawImage(SceneryAir.puff(rgb), -R * 1.5, -R * 1.5, R * 3, R * 3); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        const ring = (r, w, a) => { g.strokeStyle = `rgba(${rgb},${a * live})`; g.lineWidth = w; g.beginPath(); if (broken) { for (const [p, q] of [[0.1, 1.5], [1.9, 3.1], [3.6, 4.4], [4.9, 6]]) { g.moveTo(Math.cos(p) * r, Math.sin(p) * r); g.arc(0, 0, r, p, q); } } else g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
        g.fillStyle = `rgba(40,16,8,${broken ? 0.1 : 0.34})`; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
        ring(R, 3.4, 0.95); ring(R * 0.93, 1.2, 0.8); ring(R * 0.66, 2, 0.85);
        if (!broken) {
            g.save(); g.rotate(t * 0.35); g.fillStyle = `rgba(${rgb},${0.95 * beat})`; g.font = `700 ${Math.round(R * 0.21)}px 'Noto Serif',serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
            for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillText('乾坎艮震巽離坤兌'[i], 0, -R * 0.795); g.restore(); } g.restore();
            g.save(); g.rotate(-t * 0.5); g.strokeStyle = `rgba(${rgb},.7)`; g.lineWidth = 1.5; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k * Math.PI / 4; (i ? g.lineTo : g.moveTo).call(g, Math.cos(a) * R * 0.64, Math.sin(a) * R * 0.64); } g.closePath(); g.stroke(); } g.restore();
        }
        /* Xiềng linh lực bắt chéo */
        g.lineCap = 'round'; for (const s of [-1, 1]) { const n = 9; for (let i = 0; i < n; i++) { if (broken && i > 2 && i < 7) continue; const k = (i + 0.5) / n * 2 - 1, px = k * R * 1.16, py = k * R * 0.8 * s; g.save(); g.translate(px, py); g.rotate(Math.atan2(0.8 * s, 1.16)); g.strokeStyle = 'rgba(34,16,10,.95)'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, R * 0.11, i % 2 ? R * 0.028 : R * 0.066, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = broken ? '#6d625a' : '#d9a648'; g.lineWidth = 3; g.stroke(); g.restore(); } }
        /* Lá bùa giữa ấn; vỡ thì rách làm đôi */
        const w = R * 0.52, h = R * 0.98, paper = (dx, dy, a, top, bottom) => { g.save(); g.translate(dx, dy); g.rotate(a); g.fillStyle = broken ? '#b9a582' : '#f3cf6e'; g.strokeStyle = '#3a1a0c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2, top * h); g.lineTo(w / 2, top * h); if (broken) for (let i = 0; i <= 5; i++) g.lineTo(w / 2 - i * w / 5, bottom * h + (i % 2 ? 5 : -3)); else { g.lineTo(w / 2, bottom * h); g.lineTo(-w / 2, bottom * h); } g.closePath(); g.fill(); g.stroke(); if (top < 0) { g.strokeStyle = 'rgba(176,34,22,.85)'; g.lineWidth = 1.4; g.strokeRect(-w / 2 + 4, top * h + 4, w - 8, (bottom - top) * h - (broken ? 12 : 8)); } g.restore(); };
        if (broken) { paper(-3, -4, -0.12, -0.5, -0.04); paper(9, 12, 0.34, 0.04, 0.44); }
        else { paper(0, 0, Math.sin(t * 1.3) * 0.02, -0.5, 0.5); g.fillStyle = '#a81e14'; g.font = `800 ${Math.round(R * 0.5)}px 'Noto Serif',serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('封', 0, R * 0.02); }
        if (crack) { const r = sceneryRand(41); g.strokeStyle = 'rgba(255,250,220,.95)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { let a = r() * 6.28, px = 0, py = 0; const n = 5; g.beginPath(); g.moveTo(0, 0); for (let k = 0; k < n; k++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * R * 0.23; py += Math.sin(a) * R * 0.23; if ((k + 1) / n > crack * 1.25) break; g.lineTo(px, py); } g.stroke(); } g.strokeStyle = '#fff4c8'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R * 1.12, -Math.PI / 2, -Math.PI / 2 + crack * Math.PI * 2); g.stroke(); }
        g.restore(); g.textBaseline = 'alphabetic';
    },

    /* Vừa khóa hoặc vừa vỡ: ấn bung ra rồi co về */
    grow(mine, now) { const f = this.fx; if (!f || !mine || f.on === 0) return 1; const k = (now - f.at) / 520; return k >= 1 ? 1 : f.on === 1 ? 1 + (1 - k) * (1 - k) * 1.6 : 1 + Math.sin(k * Math.PI) * 0.35; },

    door(F, g, d, w, h, now) {
        const b = this.breaking, crack = d.mine ? [...this.raids.values()].reduce((m, r) => (r.loc === (d.loc || state.location) ? Math.max(m, r.need ? (Date.now() - r.at) / r.need : 1) : m), 0) : b?.id === d.id ? (b.need ? (Date.now() - b.at) / b.need : 1) : 0;
        if (d.lock) this.seal(g, d.x, d.y - h * 0.4, w * 0.27, performance.now(), { broken: d.lock === 2, crack: Math.max(0, Math.min(1, crack)), grow: this.grow(d.mine, performance.now()) });
        if (d.mine) { const near = F.near?.spot?.lockOf && Math.abs(F.near.spot.x - d.x - PHU_KHOA.side) < 1, x = d.x + PHU_KHOA.side, y = d.y + PHU_STEP; this.plaque(F, g, x, y, d.lock, near); }
        void now;
    },
    /* Trụ đá nhỏ cạnh cửa, bấm vào để khóa hoặc mở */
    plaque(F, g, x, y, lock, near) {
        sceneryShadow(g, x + 3, y, 54, 18, 0.5); g.fillStyle = '#8d8474'; g.strokeStyle = '#2e241a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x - 13, y - 42); g.quadraticCurveTo(x, y - 54, x + 13, y - 42); g.lineTo(x + 15, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,250,230,.25)'; g.fillRect(x - 11, y - 40, 5, 38);
        const c = lock === 1 ? '#ffd27a' : lock === 2 ? '#c96a52' : '#8fd8b4'; g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); g.arc(x, y - 27, 5, Math.PI, lock === 1 ? 0 : -0.7); g.stroke(); g.fillStyle = c; g.fillRect(x - 7.5, y - 27, 15, 11); g.fillStyle = '#2e1a10'; g.fillRect(x - 1.2, y - 24, 2.4, 5);
        if (near) { g.strokeStyle = '#f2e2b0'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 1, 26, 9, 0, 0, Math.PI * 2); g.stroke(); F.label(g, this.verb(), x, y - 64, '#f2d99a', 12, true); }
    },
    /* Bên trong: ấn áp trên lối ra */
    inside(F, units) {
        const room = sceneState.room; if (!room?.own) return; const lock = this.of(room.loc), y = room.fy + room.R.h + 26, s = this.roomSpot(room);
        if (lock) units.push({ y: y + 6, draw: g => { const crack = [...this.raids.values()].reduce((m, r) => (r.loc === room.loc ? Math.max(m, r.need ? (Date.now() - r.at) / r.need : 1) : m), 0); this.seal(g, room.cx, y, 50, performance.now(), { broken: lock === 2, crack: Math.min(1, crack), grow: this.grow(true, performance.now()), squash: 0.8 }); } });
        units.push({ y: s.y, draw: g => this.plaque(F, g, s.x, s.y, lock, F.near?.spot?.id === 'phu_khoa') });
    },
    row() { const s = this.of(); return `<div class="dp-row"><div><b>Khóa cửa</b><p>${['Cửa không khóa, ai vào theo quyền bên trên.', 'Phong ấn đang khóa cửa: không ai xin vào được. Người hơn ngươi cảnh giới có thể đứng ngoài cưỡng ép phá.', `Phong ấn đã bị phá vỡ. Sửa tốn ${formatNumber(this.cost())} linh thạch.`][s]}</p></div><div class="dp-acts"><button onclick="PhuKhoa.toggle()">${this.verb()}</button></div></div>`; }
};

if (typeof window !== 'undefined') {
    Object.assign(window, { PhuKhoa });
    window.addEventListener('DOMContentLoaded', () => setInterval(() => { if (state.root?.elements) PhuKhoa.tick(); }, 250));
}
