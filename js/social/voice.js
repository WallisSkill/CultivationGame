/* ===========================================================
   THOẠI TỔ ĐỘI — nói chuyện bằng giọng, chỉ giữa những người đang chung phòng tổ đội.
   Tiếng đi thẳng từ máy này sang máy kia (WebRTC); máy chủ chỉ chuyển vài tin để hai máy tìm thấy nhau, qua cùng đường với tổ đội
   (coop.js, kind 'vc'). Tin từ người ngoài phòng bị bỏ. Rời phòng là ngắt ngay.
   Không tự bật gì: bấm vào thoại mới nghe, bấm mic mới mở micro.
=========================================================== */
const VOICE_BEAT_MS = 3000;
const VOICE_STALE_MS = 12000;
const VOICE_LOUD = 0.035;

const Voice = {
    on: false, talk: false, id: null, peers: new Map(), seen: new Map(), muted: new Set(), loud: new Set(), quietAt: new Map(), meters: new Map(),
    ac: null, track: null, raw: null, ice: null, queue: Promise.resolve(),

    mates() { return roomMates().filter(m => m.id && m.id !== state.profileId); },
    say(to, data) { coopRelay(to, 'vc', { ...data, v: this.id }); },
    beat() { this.mates().forEach(m => this.say(m.id, { on: true, mic: this.talk })); },

    async join() {
        if (this.on) return;
        if (!window.RTCPeerConnection) { showToast('Trình duyệt này không hỗ trợ nói chuyện.', 'warn'); return; }
        if (!this.mates().length) { showToast('Phải có người trong phòng tổ đội mới nói chuyện được.', 'info'); return; }
        this.on = true;
        this.id = Math.random().toString(36).slice(2, 10);
        try { this.ac = new AudioContext(); } catch { }
        if (!this.ice) this.ice = await fetch('/api/ice').then(r => r.json()).then(x => x.ice).catch(() => null) || [{ urls: 'stun:stun.cloudflare.com:3478' }];
        if (!this.on) return;
        this.beatTimer = setInterval(() => { this.beat(); this.tidy(); }, VOICE_BEAT_MS);
        this.meterTimer = setInterval(() => this.measure(), 120);
        this.beat();
        log('🎧 Vào thoại của tổ đội. Bấm mic để nói.');
        this.draw();
    },
    leave(why = '') {
        if (!this.on) return;
        this.mates().forEach(m => this.say(m.id, { on: false }));
        this.on = false;
        [...this.peers.keys()].forEach(id => this.drop(id));
        this.closeMic();
        clearInterval(this.beatTimer);
        clearInterval(this.meterTimer);
        this.ac?.close().catch(() => { });
        this.ac = null;
        this.loud.clear();
        this.seen.clear();
        log(`🎧 ${why || 'Rời thoại.'}`);
        this.draw();
    },
    async mic() {
        if (!this.on) await this.join();
        if (!this.on) return;
        if (this.talk) this.closeMic();
        else {
            try {
                this.raw = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
                if (!this.on) { this.raw.getTracks().forEach(t => t.stop()); this.raw = null; return; }
                this.track = this.raw.getAudioTracks()[0];
                this.track.onended = () => { this.closeMic(); this.sendAll(); this.draw(); };
                this.talk = true;
                this.meter('me', this.raw);
            } catch { showToast('Chưa dùng được mic. Hãy cho phép trang này dùng micro trong trình duyệt.', 'warn'); }
        }
        this.sendAll();
        this.beat();
        this.draw();
    },
    closeMic() {
        this.talk = false;
        this.raw?.getTracks().forEach(t => t.stop());
        this.raw = this.track = null;
        this.unmeter('me');
    },
    mute(id) {
        if (!this.muted.delete(id)) this.muted.add(id);
        const P = this.peers.get(id);
        if (P) P.audio.muted = this.muted.has(id);
        this.draw();
    },

    /* ---------- tin từ người cùng phòng ---------- */
    receive(msg) {
        const d = msg.data || {};
        if (!this.mates().some(m => m.id === msg.from)) return;
        if (d.on === true) { const was = this.seen.get(msg.from); this.seen.set(msg.from, { at: Date.now(), mic: !!d.mic, v: d.v }); if (!was || was.mic !== !!d.mic) this.draw(); }
        else if (d.on === false) { this.seen.delete(msg.from); this.drop(msg.from); this.draw(); return; }
        if (!this.on) return;
        this.queue = this.queue.then(() => this.signal(msg.from, d)).catch(e => console.warn('voice', e));
    },
    async signal(from, d) {
        if (!this.on || !d.v) return;
        let P = this.peers.get(from);
        /* Người kia vừa vào lại: đường cũ bỏ đi, nối lại từ đầu */
        if (P && P.their && P.their !== d.v) { this.drop(from); P = null; }
        P ||= this.peer(from);
        P.their = d.v;
        const pc = P.pc;
        if (d.sdp) {
            const offer = d.sdp.type === 'offer', clash = offer && (P.making || pc.signalingState !== 'stable');
            P.ignore = !P.polite && clash;
            if (P.ignore) return;
            await pc.setRemoteDescription(d.sdp);
            if (!offer) return;
            const x = pc.getTransceivers()[0];
            if (x && !P.sender) { x.direction = 'sendrecv'; P.sender = x.sender; this.sendTo(P); }
            await pc.setLocalDescription();
            this.say(from, { sdp: pc.localDescription });
        } else if (d.ice) {
            try { await pc.addIceCandidate(d.ice); } catch (e) { if (!P.ignore) throw e; }
        }
    },
    /* Mỗi người một đường; ai có mã nhỏ hơn thì gọi trước */
    peer(id) {
        const pc = new RTCPeerConnection({ iceServers: this.ice }), audio = document.createElement('audio');
        audio.autoplay = true;
        audio.muted = this.muted.has(id);
        audio.hidden = true;
        document.body.append(audio);
        const P = { pc, audio, polite: state.profileId > id, making: false, ignore: false, their: null, sender: null };
        this.peers.set(id, P);
        pc.onnegotiationneeded = async () => {
            try { P.making = true; await pc.setLocalDescription(); this.say(id, { sdp: pc.localDescription }); } catch (e) { console.warn('voice', e); } finally { P.making = false; }
        };
        pc.onicecandidate = e => e.candidate && this.say(id, { ice: e.candidate });
        pc.ontrack = e => { const s = e.streams[0] || new MediaStream([e.track]); audio.srcObject = s; audio.play().catch(() => { }); this.meter(id, s); };
        pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && !P.polite) pc.restartIce(); this.draw(); };
        if (!P.polite) P.sender = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender;
        this.sendTo(P);
        return P;
    },
    drop(id) {
        const P = this.peers.get(id);
        if (!P) return;
        this.peers.delete(id);
        this.unmeter(id);
        P.pc.close();
        P.audio.srcObject = null;
        P.audio.remove();
    },
    sendTo(P) { P.sender?.replaceTrack(this.talk ? this.track : null).catch(() => { }); },
    sendAll() { this.peers.forEach(P => this.sendTo(P)); },
    /* Ai rời phòng hoặc im quá lâu thì ngắt; hết người thì tự rời thoại */
    tidy() {
        const ids = new Set(this.mates().map(m => m.id)), limit = Date.now() - VOICE_STALE_MS;
        this.seen.forEach((s, id) => { if (!ids.has(id) || s.at < limit) this.seen.delete(id); });
        [...this.peers.keys()].forEach(id => { if (!ids.has(id) || !this.seen.has(id)) this.drop(id); });
        if (this.on && !ids.size) this.leave('Tổ đội không còn ai, thoại đã tắt.');
        else this.draw();
    },

    /* ---------- ai đang nói ---------- */
    meter(id, stream) {
        this.unmeter(id);
        try {
            const src = this.ac.createMediaStreamSource(stream), an = this.ac.createAnalyser();
            an.fftSize = 512;
            src.connect(an);
            this.meters.set(id, { src, an, buf: new Float32Array(512) });
        } catch { }
    },
    unmeter(id) { this.meters.get(id)?.src.disconnect(); this.meters.delete(id); this.loud.delete(id); },
    measure() {
        const was = [...this.loud].join(), now = Date.now();
        this.meters.forEach((m, id) => {
            m.an.getFloatTimeDomainData(m.buf);
            const level = Math.sqrt(m.buf.reduce((a, v) => a + v * v, 0) / m.buf.length);
            if (level > VOICE_LOUD) { this.loud.add(id); this.quietAt.delete(id); }
            else if (this.loud.has(id)) { if (!this.quietAt.has(id)) this.quietAt.set(id, now); else if (now - this.quietAt.get(id) > 350) { this.loud.delete(id); this.quietAt.delete(id); } }
        });
        if ([...this.loud].join() !== was) this.draw();
    },

    /* ---------- hiển thị ---------- */
    svg: {
        ear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
        mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
        off: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" opacity=".45"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
    },
    /* Trạng thái đường nối tới một người */
    line(id) {
        const P = this.peers.get(id), s = this.seen.get(id);
        if (!s) return 'chưa vào thoại';
        if (!this.on) return 'đang trong thoại';
        const c = P?.pc.connectionState;
        return c === 'connected' ? (this.muted.has(id) ? 'đã tắt tiếng' : this.loud.has(id) ? 'đang nói' : s.mic ? 'mic bật' : 'đang nghe') : c === 'failed' ? 'không nối được' : 'đang nối';
    },
    panelHTML() {
        const mates = this.mates();
        if (!mates.length) return '';
        const rows = mates.map(m => `<div class="sect-row"><span class="small vc-name ${this.loud.has(m.id) ? 'loud' : ''}">${sectEscape(m.name || '')}: ${this.line(m.id)}</span>${this.on && this.seen.has(m.id) ? `<button class="mini-btn" onclick="Voice.mute('${m.id}')">${this.muted.has(m.id) ? 'Bật tiếng' : 'Tắt tiếng'}</button>` : ''}</div>`).join('');
        return `<div class="vc-box"><b>Thoại tổ đội</b>${rows}<div class="vc-acts">${this.on
            ? `<button class="mini-btn" onclick="Voice.mic()">${this.talk ? 'Tắt mic' : 'Bật mic'}</button><button class="mini-btn" onclick="Voice.leave()">Rời thoại</button>`
            : '<button class="mini-btn" onclick="Voice.join()">Vào thoại</button>'}</div></div>`;
    },
    /* Dải nhỏ trên màn hình khi đang trong tổ đội */
    hudHTML() {
        const mates = typeof roomMates === 'function' ? this.mates() : [];
        if (!mates.length) return '';
        const inside = mates.filter(m => this.seen.has(m.id));
        if (!this.on) return `<button type="button" class="vc-btn" data-vc="join">${this.svg.ear}<span>Thoại${inside.length ? ` (${inside.length})` : ''}</span></button>`;
        return `<button type="button" class="vc-btn ${this.talk ? 'live' : ''} ${this.loud.has('me') ? 'loud' : ''}" data-vc="mic" aria-label="${this.talk ? 'Tắt mic' : 'Bật mic'}">${this.talk ? this.svg.mic : this.svg.off}</button>
            ${inside.map(m => `<span class="vc-who ${this.loud.has(m.id) ? 'loud' : ''}" title="${sectEscape(m.name || '')}: ${this.line(m.id)}">${sectEscape(String(m.name || '').split(' ').at(-1))}</span>`).join('') || '<span class="vc-who">chờ người vào</span>'}
            <button type="button" class="vc-btn" data-vc="leave" aria-label="Rời thoại">✕</button>`;
    },
    draw() {
        if (typeof hudSetHtml !== 'function') return;
        hudSetHtml(document.getElementById('hudVoice'), this.hudHTML());
        const box = document.getElementById('voicePanel');
        if (box) hudSetHtml(box, this.panelHTML());
    }
};
document.getElementById('hudVoice')?.addEventListener('click', e => { const act = e.target.closest('[data-vc]')?.dataset.vc; if (act) Voice[act](); });
setInterval(() => { if (Voice.on) return; Voice.tidy(); }, VOICE_BEAT_MS);
window.addEventListener('pagehide', () => Voice.leave());
if (typeof window !== 'undefined') window.Voice = Voice;
