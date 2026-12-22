/* ===========================================================
   BÀY TRÍ ĐỘNG PHỦ — kéo thả đồ vật trong gian của mình, bằng chuột hoặc ngón tay.
   Bấm một món để cầm lên, kéo tới đâu đặt tới đó; chỗ không đặt được thì viền đỏ và món tự về chỗ cũ.
   Kéo nền trống để nhìn quanh. Phím: R xoay, Delete cất, Esc xong.
=========================================================== */
const PHU_SNAP = 4;

const PhuBay = {
    on: false, held: null, sel: null, bad: '', from: null, off: null, pan: null, tab: 'ban', pic: new Map(),

    start() {
        const room = sceneState.room;
        if (!room?.own || this.on || window._battleActive) return;
        if (state.autoTrain) standUp();
        Object.assign(this, { on: true, held: null, sel: null, bad: '', start0: room.items.map(o => ({ ...o })), look0: { nen: room.nen, vach: room.vach } });
        document.querySelectorAll('.world-modal').forEach(m => { m.style.display = 'none'; });
        document.body.classList.add('phu-edit');
        ActionField.releaseInputs?.();
        ActionField.mouse = null;
        this.listen(true);
        this.render();
        this.view();
        PhuTrong.bar(true);
    },

    /* Nhìn vào phần gian còn lộ phía trên bảng đồ */
    view() {
        const F = ActionField, room = sceneState.room, cover = (document.getElementById('phuBay')?.offsetHeight || 0) / (F.scale || 1);
        this.cover = cover;
        const lo = room.fy - room.R.wall - 30, hi = room.fy + room.R.h + 70, open = F.viewWorldH - cover;
        const y = hi - lo <= open ? (lo + hi) / 2 : Math.max(lo + open / 2, Math.min(hi - open / 2, sceneState.y - 60));
        room.look = { x: room.R.w + 60 <= F.viewWorldW ? room.cx : sceneState.x, y: y + cover / 2 + 40, vx: 0, vy: 0, facing: 0 };
    },

    stop() {
        if (!this.on) return;
        this.drop(true);
        this.on = false;
        this.sel = null;
        if (sceneState.room) sceneState.room.look = null;
        this.listen(false);
        document.body.classList.remove('phu-edit');
        document.getElementById('phuBay')?.remove();
        document.getElementById('phuTool')?.remove();
        if (sceneState.room) PhuTrong.bar(true);
        saveProgress(true);
    },

    listen(on) {
        this.hand ||= { pointerdown: ev => this.down(ev), pointermove: ev => this.move(ev), pointerup: ev => this.up(ev), pointercancel: ev => this.up(ev), keydown: ev => this.key(ev) };
        Object.entries(this.hand).forEach(([k, fn]) => window[on ? 'addEventListener' : 'removeEventListener'](k, fn, true));
    },

    save() {
        const room = sceneState.room, set = phuRoomOf();
        set.items = room.items;
        set.nen = room.nen;
        set.vach = room.vach;
        PhuKhach.push();
    },

    point(ev) {
        const F = ActionField, room = sceneState.room, c = F.cssPoint(ev);
        return { x: F.cam.x + c.x / F.scale - room.cx, y: F.cam.y + c.y / F.scale - room.fy };
    },

    /* Khung hình của một món, tính từ gốc gian */
    bounds(o) {
        const e = PHU_DO[o.k], b = phuItemBox(o);
        if (e.pond || e.flat) return [o.x - b.w / 2, o.y - b.d / 2, b.w, b.d];
        const a = phuItemArt(o), im = sceneryScaled(a.kind, 0, a.w, 1, a.flip), h = im ? a.w * im.height / im.width : a.w, base = e.wall ? 3 - e.wall : o.y + b.d / 2;
        return [o.x - a.w / 2, base - h, a.w, h];
    },

    pick(p) {
        const e = o => PHU_DO[o.k], rank = o => (e(o).flat ? -2e4 + (o.k === 'bodoan' ? 100 : 0) : e(o).wall ? -1e4 : o.y);
        return [...sceneState.room.items].sort((a, b) => rank(b) - rank(a)).find(o => { const [x, y, w, h] = this.bounds(o), m = ActionField.input?.touch ? 8 : 2; return p.x > x - m && p.x < x + w + m && p.y > y - m && p.y < y + h + m; });
    },

    down(ev) {
        if (ev.target !== ActionField.canvas) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (this.pid != null) return;
        this.pid = ev.pointerId;
        ActionField.input.touch = ev.pointerType !== 'mouse';
        const p = this.point(ev), o = this.pick(p);
        this.moved = false;
        if (o) {
            this.sel = o;
            this.off = { x: p.x - o.x, y: p.y - o.y };
            this.from = { x: o.x, y: o.y, r: o.r };
            this.grab = { x: ev.clientX, y: ev.clientY };
        } else {
            this.sel = null;
            const c = ActionField.cam, F = ActionField;
            this.pan = { x: ev.clientX, y: ev.clientY, cx: c.x + F.viewWorldW / 2, cy: c.y + F.viewWorldH / 2 + 40 };
        }
        this.tool();
    },

    move(ev) {
        if (ev.target === ActionField.canvas) ev.stopImmediatePropagation();
        if (ev.pointerId !== this.pid) return;
        const F = ActionField, room = sceneState.room;
        if (this.pan) {
            room.look.x = this.clamp(this.pan.cx - (ev.clientX - this.pan.x) / F.scale, room.cx, room.R.w / 2);
            room.look.y = this.clamp(this.pan.cy - (ev.clientY - this.pan.y) / F.scale, room.fy + room.R.h / 2 + this.cover / 2, room.R.h / 2 + 200);
            return;
        }
        if (!this.sel || !this.off) return;
        if (!this.held) {
            if (Math.hypot(ev.clientX - this.grab.x, ev.clientY - this.grab.y) < 5) return;
            this.lift(this.sel);
        }
        this.last = ev;
        this.follow();
    },

    follow() {
        const room = sceneState.room, p = this.point(this.last), o = this.held, wall = PHU_DO[o.k].wall;
        o.x = Math.round((p.x - this.off.x) / PHU_SNAP) * PHU_SNAP;
        o.y = wall ? 0 : Math.round((p.y - this.off.y) / PHU_SNAP) * PHU_SNAP;
        this.bad = phuItemBad(room, o);
    },

    /* Kéo món sát mép màn hình thì khung nhìn trôi theo */
    edge(F) {
        const c = this.last && F.cssPoint(this.last), room = sceneState.room, m = 56;
        if (!c) return;
        const low = F.cssH - this.cover * F.scale, dx = c.x < m ? -1 : c.x > F.cssW - m ? 1 : 0, dy = c.y < m ? -1 : c.y > low - m ? 1 : 0;
        if (!dx && !dy) return;
        room.look.x = this.clamp(room.look.x + dx * 9, room.cx, room.R.w / 2);
        room.look.y = this.clamp(room.look.y + dy * 9, room.fy + room.R.h / 2 + this.cover / 2, room.R.h / 2 + 200);
        this.follow();
    },

    clamp: (v, c, r) => Math.max(c - r, Math.min(c + r, v)),

    up(ev) {
        if (ev.pointerId !== this.pid) return;
        ev.stopImmediatePropagation();
        this.pid = null;
        this.pan = null;
        this.off = null;
        this.drop();
    },

    /* Cầm lên: rút khỏi cảnh, vẽ riêng theo tay */
    lift(o) {
        this.held = o;
        this.last = null;
        this.bad = '';
        const e = PHU_DO[o.k];
        PhuTrong.build(!(e.flat || e.pond));
    },

    drop(cancel = false) {
        const o = this.held;
        if (!o) return;
        this.held = null;
        const bad = phuItemBad(sceneState.room, o), e = PHU_DO[o.k];
        if (bad || cancel) {
            if (bad && !cancel) showToast(`${bad}.`, 'warn');
            Object.assign(o, this.from);
        }
        PhuTrong.refresh(!!(e.flat || e.pond));
        this.save();
        this.tool();
    },

    key(ev) {
        if (isTypingTarget(ev.target)) return;
        const act = { KeyR: 'turn', Delete: 'stow', Backspace: 'stow', Escape: 'stop' }[ev.code];
        if (!act) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (!ev.repeat) this[act]();
    },

    turn() {
        const o = this.sel;
        if (!o) return;
        const e = PHU_DO[o.k], old = o.r;
        if (e.pond) return;
        o.r = e.side ? (o.r + 1) % 4 : o.r ? 0 : 1;
        if (this.held) { this.bad = phuItemBad(sceneState.room, o); return; }
        const bad = phuItemBad(sceneState.room, o);
        if (bad) { o.r = old; showToast(`Xoay ở đây thì vướng: ${bad.toLowerCase()}.`, 'warn'); return; }
        PhuTrong.refresh(!!e.flat);
        this.save();
        this.tool();
    },

    stow() {
        const o = this.sel, room = sceneState.room;
        if (!o) return;
        this.held = this.sel = null;
        room.items.splice(room.items.indexOf(o), 1);
        phuKho()[o.k] = (phuKho()[o.k] || 0) + 1;
        PhuTrong.refresh(!!(PHU_DO[o.k].flat || PHU_DO[o.k].pond));
        this.save();
        this.render();
    },

    /* Chỗ trống gần giữa màn hình nhất cho một món vừa lấy ra */
    findPlace(k) {
        const room = sceneState.room, e = PHU_DO[k], o = { k, x: 0, y: 0, r: 0 }, F = ActionField;
        const cx = e.wall ? 0 : Math.round((F.cam.x + F.viewWorldW / 2 - room.cx) / 20) * 20, cy = e.wall ? 0 : Math.round((F.cam.y + F.viewWorldH * 0.42 - room.fy) / 20) * 20;
        for (let d = 0; d < 900; d += 20) for (let i = 0; i < (d ? 20 : 1); i++) {
            o.x = Math.round((cx + Math.cos(i / 20 * 6.283) * d) / PHU_SNAP) * PHU_SNAP;
            o.y = e.wall ? 0 : Math.round((cy + Math.sin(i / 20 * 6.283) * d) / PHU_SNAP) * PHU_SNAP;
            if (!phuItemBad(room, o)) return o;
        }
        return null;
    },

    /* Lấy một món trong kho ra đặt; chưa có thì mua hoặc chế rồi đặt luôn */
    take(k) {
        const room = sceneState.room, kho = phuKho(), e = PHU_DO[k];
        if (!e) return;
        if (room.items.length >= PHU_MAX_ITEMS[room.grade]) { showToast(`Gian này chỉ bày được ${PHU_MAX_ITEMS[room.grade]} món. Cất bớt hoặc nâng bậc động phủ.`, 'warn'); return; }
        const o = this.findPlace(k);
        if (!o) { showToast('Không còn chỗ trống cho món này. Dời bớt đồ rồi thử lại.', 'warn'); return; }
        if (!(kho[k] > 0)) {
            if (e.buy) { if (!dongPhuPay(e.buy, e.name)) return; }
            else if (e.mats) {
                const world = currentLocation().world, have = state.mats[world] || 0;
                if (have < e.mats) { showToast(`Chế ${e.name.toLowerCase()} cần ${e.mats} ${MATERIAL_NAMES[world]}, ngươi có ${formatNumber(have)}.`, 'warn'); return; }
                state.mats[world] = have - e.mats;
            } else { showToast(`${e.name} chỉ có trong bảo rương hoặc trên người yêu vương.`, 'warn'); return; }
            log(`🏺 ${e.buy ? 'Mua' : 'Chế'} ${e.name}.`);
            kho[k] = 1;
            queueMicrotask(renderAll);
        }
        kho[k]--;
        if (!kho[k]) delete kho[k];
        room.items.push(o);
        this.sel = o;
        PhuTrong.refresh(!!(e.flat || e.pond));
        this.save();
        this.render();
    },

    /* Nền hoặc vách: đủ bậc thì đổi tự do, chưa đủ thì mua một lần */
    skin(part, k) {
        const room = sceneState.room, e = (part === 'nen' ? PHU_NEN : PHU_VACH)[k], own = `${part}_${k}`;
        if (!e || room[part] === k) return;
        if (room.grade < e.from && !phuKho()[own]) {
            if (!dongPhuPay(e.buy, e.name)) return;
            phuKho()[own] = 1;
        }
        room[part] = k;
        PhuTrong.refresh();
        this.save();
        this.render();
    },

    /* Trả gian về như lúc mới bấm Bày trí; đồ mua thêm vẫn còn trong kho */
    undo() {
        const room = sceneState.room, kho = phuKho();
        this.held = this.sel = null;
        room.items.forEach(o => { kho[o.k] = (kho[o.k] || 0) + 1; });
        this.start0.forEach(o => { kho[o.k]--; if (!kho[o.k]) delete kho[o.k]; });
        room.items = this.start0.map(o => ({ ...o }));
        Object.assign(room, this.look0);
        PhuTrong.refresh();
        this.save();
        this.render();
    },

    /* ---------- bảng chọn đồ ---------- */
    /* Ảnh nhỏ của một món; ảnh bản đồ chưa tải xong thì trả null để vẽ lại sau */
    thumb(k) {
        if (this.pic.has(k)) return this.pic.get(k);
        const e = PHU_DO[k], c = document.createElement('canvas'), W = 132, H = 104;
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        if (e.pond) {
            if (!PhuTrong.texReady) return null;
            g.scale(0.44, 0.44); SceneryGround.pond(g, { x: 150, y: 118, rx: 92, ry: 53, s: 3.1 }, SCENERY_BASE, sceneryRand(3088));
        } else {
            const a = phuItemArt({ k, r: 0 }), im = sceneryScaled(a.kind, 0, a.w, Math.min(2, 200 / a.w));
            if (!im) return null;
            const s = Math.min((W - 10) / im.width, (H - 8) / im.height);
            g.imageSmoothingQuality = 'high'; g.drawImage(im, (W - im.width * s) / 2, H - 4 - im.height * s, im.width * s, im.height * s);
        }
        const url = c.toDataURL();
        this.pic.set(k, url);
        return url;
    },

    skinThumb(part, e) {
        const V = e.ramp || e.plank || e.slab;
        return `linear-gradient(135deg, ${V[2]}, ${V[1]} 55%, ${V[0]})`;
    },

    render() {
        const room = sceneState.room;
        if (!this.on || !room) return;
        let el = document.getElementById('phuBay');
        const keep = el?.querySelector('.pb-list')?.scrollLeft || 0, same = el?.dataset.tab === this.tab;
        if (!el) { el = document.createElement('div'); el.id = 'phuBay'; document.body.appendChild(el); }
        el.dataset.tab = this.tab;
        const kho = phuKho(), world = currentLocation().world;
        let wait = false;
        const card = k => {
            const e = PHU_DO[k], n = kho[k] || 0, pic = this.thumb(k), used = room.items.filter(o => o.k === k).length;
            if (!pic) wait = true;
            const price = n ? `<b class="pb-have">Trong kho: ${n}</b>` : e.buy ? `${formatNumber(phuCost(e.buy))} linh thạch` : e.mats ? `${e.mats} ${MATERIAL_NAMES[world]}` : 'Chỉ nhặt được';
            return `<button type="button" class="pb-item ${!n && e.drop ? 'far' : ''}" onclick="PhuBay.take('${k}')">${pic ? `<img src="${pic}" alt="">` : '<i></i>'}<b>${e.name}</b>
                <span>${e.buff ? `<em>Tu vi +${phuPct(e.buff)}</em> ` : ''}${price}${used ? ` · đang bày ${used}` : ''}</span></button>`;
        };
        const skins = (part, list) => Object.entries(list).map(([k, e]) => `<button type="button" class="pb-item pb-skin ${room[part] === k ? 'on' : ''}" onclick="PhuBay.skin('${part}','${k}')"><i style="background:${this.skinThumb(part, e)}"></i><b>${e.name}</b>
            <span>${part === 'nen' ? 'Nền' : 'Vách'} · ${room.grade >= e.from || kho[`${part}_${k}`] ? 'dùng được' : `${formatNumber(phuCost(e.buy))} linh thạch`}</span></button>`).join('');
        const tabs = [...Object.entries(PHU_NHOM), ['nen', 'Nền, vách']];
        el.innerHTML = `<div class="pb-head"><b>Bày trí</b><span>${room.items.length}/${PHU_MAX_ITEMS[room.grade]} món · đồ vật cho tu vi +${phuPct(phuItemBonus(room.items))} (tối đa ${phuPct(PHU_RATE.item)}, mỗi loại tính một lần)</span>
                <button type="button" class="ui-btn" onclick="PhuBay.undo()">Hoàn lại</button><button type="button" class="ui-btn pri" onclick="PhuBay.stop()">Xong</button></div>
            <div class="pb-tabs" role="tablist">${tabs.map(([k, name]) => `<button type="button" role="tab" aria-selected="${this.tab === k}" class="${this.tab === k ? 'on' : ''}" onclick="PhuBay.go('${k}')">${name}</button>`).join('')}</div>
            <div class="pb-list">${this.tab === 'nen' ? skins('nen', PHU_NEN) + skins('vach', PHU_VACH) : Object.keys(PHU_DO).filter(k => PHU_DO[k].nhom === this.tab).sort((a, b) => (kho[b] > 0) - (kho[a] > 0)).map(card).join('')}</div>`;
        if (same) el.querySelector('.pb-list').scrollLeft = keep;
        if (wait) setTimeout(() => this.render(), 350);
        this.tool();
    },

    go(tab) { this.tab = tab; this.render(); },

    /* Nút xoay, cất nổi cạnh món đang chọn */
    tool() {
        let el = document.getElementById('phuTool');
        if (!this.on || !this.sel) { el?.remove(); return; }
        if (!el) {
            el = document.createElement('div');
            el.id = 'phuTool';
            document.body.appendChild(el);
        }
        const e = PHU_DO[this.sel.k];
        el.innerHTML = `<span>${e.name}</span>${e.pond ? '' : '<button type="button" class="ui-btn" onclick="PhuBay.turn()">Xoay</button>'}<button type="button" class="ui-btn" onclick="PhuBay.stow()">Cất</button>`;
    },

    units(F, units, now) {
        if (!this.on) return;
        const room = sceneState.room, o = this.held || this.sel;
        if (this.held) this.edge(F);
        units.push({ y: 1e6 + 1, draw: g => {
            g.save();
            g.translate(room.cx, room.fy);
            if (this.held) {
                /* Ô mờ trên nền giúp căn hàng khi đang kéo */
                g.strokeStyle = 'rgba(255,240,200,.13)'; g.lineWidth = 1;
                for (let x = -room.R.w / 2; x <= room.R.w / 2; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, room.R.h); g.stroke(); }
                for (let y = 0; y <= room.R.h; y += 40) { g.beginPath(); g.moveTo(-room.R.w / 2, y); g.lineTo(room.R.w / 2, y); g.stroke(); }
            }
            if (o) {
                const e = PHU_DO[o.k], b = phuItemBox(o), bad = this.held && this.bad, col = bad ? '255,96,72' : '140,236,186', beat = 0.6 + 0.4 * Math.sin(now / 220);
                if (!e.wall) {
                    g.beginPath(); if (e.pond) g.ellipse(o.x, o.y, b.w / 2, b.d / 2, 0, 0, SCENERY_TAU); else g.rect(o.x - b.w / 2, o.y - b.d / 2, b.w, b.d);
                    g.fillStyle = `rgba(${col},${this.held ? 0.3 : 0.16})`; g.fill(); g.strokeStyle = `rgba(${col},${beat})`; g.lineWidth = 2.6; g.setLineDash([12, 7]); g.lineDashOffset = -now / 40; g.stroke(); g.setLineDash([]);
                } else { const [x, y, w, h] = this.bounds(o); g.strokeStyle = `rgba(${col},${beat})`; g.lineWidth = 2.6; g.strokeRect(x, y, w, h); }
                if (this.held && !e.pond) {
                    const a = phuItemArt(o), im = sceneryScaled(a.kind, 0, a.w, F.scaleNow || 1, a.flip), [x, y, w, h] = this.bounds(o);
                    if (im) { g.globalAlpha = bad ? 0.6 : 0.92; if (e.flat) g.drawImage(im, o.x - a.w / 2, o.y + b.d / 2 - a.w * im.height / im.width, a.w, a.w * im.height / im.width); else g.drawImage(im, x, y - (e.wall ? 0 : 6), w, h); g.globalAlpha = 1; }
                }
            }
            g.restore();
            const el = document.getElementById('phuTool');
            if (el && o) {
                const [x, y, w] = this.bounds(o), px = (room.cx + x + w / 2 - F.cam.x) * F.scale, py = (room.fy + y - F.cam.y) * F.scale;
                el.style.left = `${Math.max(el.offsetWidth / 2 + 6, Math.min(F.cssW - el.offsetWidth / 2 - 6, px))}px`;
                el.style.top = `${Math.max(66, py - 12)}px`;
                el.classList.toggle('drag', !!this.held);
            }
        } });
    }
};

/* Đồ hiếm rơi trong bảo rương và từ yêu vương: vào thẳng kho động phủ */
const PHU_DROP = { chest: 0.18, boss: 0.25 };
function phuDrop(from) {
    if (Math.random() >= PHU_DROP[from]) return;
    const pool = Object.keys(PHU_DO).filter(k => PHU_DO[k].drop), k = pool[Math.floor(Math.random() * pool.length)];
    phuKho()[k] = (phuKho()[k] || 0) + 1;
    log(`🏺 Nhặt được ${PHU_DO[k].name}, cất vào kho động phủ.`);
    showToast(`Đồ động phủ hiếm: ${PHU_DO[k].name}`, 'good');
}
