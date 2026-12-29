/* ===========================================================
   CHỈ ĐƯỜNG CHO VIỆC ĐANG THEO DÕI: mũi tên ở mép màn hình, kèm tên và khoảng cách, chỉ tới đúng chỗ của bước hiện tại.
   - Việc được chỉ là việc bấm sau cùng (state.questFocus), chưa bấm thì là việc đứng đầu khung theo dõi.
   - Săn: con mồi đúng tên gần nhất. Nói chuyện: chỗ NPC đứng. Sự kiện: lá cờ khởi sự. Việc ở nơi khác: hướng tới nơi đó.
   - Đang có sự kiện thì sự kiện tự chỉ (events.js); đã đặt mốc trên bản đồ thì theo mốc.
=========================================================== */
const ChiDuong = {
    at: -1e9, seen: null,

    list() {
        const all = (state.questActive || []).filter(rt => QUEST_INDEX[rt.id]);
        const rank = rt => (rt.id === state.questFocus ? 2 : rt.id[0] === 'm' ? 1 : 0);
        return all.map((rt, i) => ({ rt, i })).sort((a, b) => rank(b.rt) - rank(a.rt) || a.i - b.i).map(o => o.rt);
    },

    /* Nơi có tên trên cùng cõi: chỗ đứng khi đi tới, tính theo khung hiện tại */
    place(id) {
        if (!id || id === state.location || !owOn() || !OpenWorld.active()) return null;
        const q = OpenWorld.land().byId[id], P = OpenWorld.here();
        return q ? { x: q.x0 + q.w / 2 - P.x0, y: q.y0 + noiVao(q.loc) - 180 - P.y0, label: q.loc.name } : null;
    },

    find(F, rt) {
        const step = questStep(rt), here = state.location;
        if (!step) return null;
        /* Đang trong điện: người cần gặp ở đây thì chỉ tới người, việc ở ngoài thì chỉ ra cửa */
        const room = sceneState.room;
        if (room) {
            const t = step.talk && step.loc === here ? F.npcTarget(step.talk) : null;
            return t ? { x: t.x, y: t.y, label: NPCS[step.talk].name } : { x: room.cx, y: room.fy + room.R.h + 20, label: 'Ra ngoài' };
        }
        const ev = fieldEventOf(step);
        if (ev) {
            if (ev.loc !== here) return this.place(ev.loc);
            const b = FieldEvents.banner(F);
            return { x: b.x, y: b.y, label: 'Lá cờ khởi sự' };
        }
        if (step.hunt) {
            if (step.hunt.loc !== here) return this.place(step.hunt.loc);
            const m = feNearest(F, zoneState.monsters.filter(q => q.name === step.hunt.name && !q.gone));
            return m && { x: m.x, y: m.y, label: m.name, prey: true };
        }
        if (step.talk) {
            if (step.loc !== here) return this.place(step.loc);
            const t = F.npcTarget(step.talk);
            return t && { x: t.x, y: t.y, label: t.phong ? t.label : NPCS[step.talk].name };
        }
        if (step.task === 'court' && step.loc === here) {
            const t = F.candidates().find(c => c.spot?.label === courtWord('hall'));
            return t ? { x: t.x, y: t.y, label: t.spot.label } : null;
        }
        const loc = step.go || step.gather?.loc || step.loc;
        return loc ? this.place(loc) : null;
    },

    target(F) {
        if (F.now - this.at < 250 && F.now >= this.at) return this.seen;
        this.at = F.now;
        this.seen = null;
        if ((sceneState.room && !sceneState.room.hall) || OpenWorld.pocket || OpenWorld.mark || FieldEvents.active || trialActive?.() || state.activity?.type === 'travel') return null;
        const rt = this.list()[0];
        try { this.seen = rt ? this.find(F, rt) : null; } catch (err) { console.warn(err); }
        return this.seen;
    },

    /* Mũi tên nhỏ nhấp nhô trên đầu đích khi đích đã nằm trong màn hình */
    draw(F, g, now) {
        const q = this.target(F);
        if (!q || q.prey || !F.inView(q.x, q.y, 60)) return;
        const y = q.y - 128 + Math.sin(now / 240) * 6;
        g.save();
        g.fillStyle = '#ffd25a'; g.strokeStyle = '#3a1a08'; g.lineWidth = 3; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(q.x - 13, y - 12); g.lineTo(q.x + 13, y - 12); g.lineTo(q.x, y + 8); g.closePath(); g.stroke(); g.fill();
        g.restore();
    },

    arrow(F, g) {
        const q = this.target(F);
        if (q) OpenMap.pointer(F, g, q.x, q.y, q.label);
        return !!q;
    }
};

if (typeof window !== 'undefined') {
    window.ChiDuong = ChiDuong;
    wrapStoryGlobal('questAction', original => id => {
        if (state.questFocus !== id && QUEST_INDEX[id]) { state.questFocus = id; ChiDuong.at = -1e9; if (typeof hudRender === 'function') hudRender(); }
        return original(id);
    });
}
