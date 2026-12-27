/* ===========================================================
   TÀI KHOẢN — đăng nhập Google, giữ nhân vật trên tài khoản, chuyển nhân vật từ trang cũ (github.io) sang tên miền mới.
   - Người mới: phải đăng nhập Google rồi mới tạo nhân vật.
   - Người đang chơi dở: chơi tiếp như thường, được mời liên kết nhân vật đang có với Google.
   - Máy chủ không có tài khoản (chạy thử ở máy, trang cũ): game chỉ lưu trên máy như trước.
   Nhân vật vẫn nằm trong localStorage; bản trên tài khoản là bản sao, mang số rev. Máy chủ: CultivationServer/src/account.js
=========================================================== */
const TK_HOME = 'https://cultivation.wis237.online';
const TK_OLD_HOST = 'wallisskill.github.io';
const TK_SYNC_MS = 180000;
const TK_CLEAN_MS = 40000;           /* máy tự lưu mỗi 30 giây: chênh chừng này thì coi như không chơi gì thêm từ lần đưa lên */
const TK_KEEPALIVE_MAX = 60000;
const TK_CLOUD_KEY = 'tt_cloud';
const TK_ASK_KEY = 'tt_link_asked';

const TaiKhoan = {
    me: { on: false }, busy: false, asking: false,

    /* ---------- gói nhân vật ---------- */
    keys() { return Object.keys(localStorage).filter(k => ['tt_state_v3', 'tt_profileId', 'tt_token', 'tt_friends', 'tt_renown_cache', 'tt_phu_doors', 'playerName'].includes(k) || k.startsWith('tt_chat_')); },
    async pack() {
        const text = JSON.stringify({ v: 1, keys: Object.fromEntries(this.keys().map(k => [k, localStorage.getItem(k)])) });
        return new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    },
    async unpack(buffer) {
        const box = JSON.parse(await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
        if (!box?.keys?.tt_state_v3) throw new Error('empty');
        JSON.parse(box.keys.tt_state_v3);
        return box.keys;
    },
    /* Thay nhân vật trên máy rồi mở lại game */
    take(keys, rev = 0) {
        window.__skipAutosave = true;
        this.keys().forEach(k => localStorage.removeItem(k));
        Object.entries(keys).forEach(([k, v]) => localStorage.setItem(k, v));
        if (rev > 0) this.mark(rev); else localStorage.removeItem(TK_CLOUD_KEY);
        location.replace(location.pathname);
        return new Promise(() => { });
    },
    cloud() { try { return JSON.parse(localStorage.getItem(TK_CLOUD_KEY)) || {}; } catch { return {}; } },
    mark(rev) {
        let seen = 0;
        try { seen = JSON.parse(localStorage.getItem('tt_state_v3') || '{}').lastSeen || 0; } catch { }
        localStorage.setItem(TK_CLOUD_KEY, JSON.stringify({ rev, seen }));
    },

    /* ---------- gọi máy chủ ---------- */
    async call(path, opt = {}, ms = 15000) {
        const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms);
        try { return await fetch(`/api/${path}`, { credentials: 'same-origin', signal: stop.signal, ...opt }); } finally { clearTimeout(t); }
    },
    async refresh(ms) {
        try {
            const res = await this.call('me', {}, ms);
            this.me = res.ok && /json/.test(res.headers.get('Content-Type') || '') ? await res.json() : { on: false };
        } catch { this.me = { on: false, down: location.origin === TK_HOME }; }
        this.row();
        return this.me;
    },
    when(at) { return new Date(at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }); },
    describe(info, at) { return `<b>${hudEscape(info?.name || 'Vô danh')}</b>, ${info?.pham ? 'phàm nhân' : realmRankText(info?.realm || 0, info?.stage || 0)}${at ? `, chơi lần cuối ${this.when(at)}` : ''}`; },
    mine() {
        try { const s = JSON.parse(localStorage.getItem('tt_state_v3')); return { info: { name: s.name, realm: s.realmIndex, stage: s.realmStage, pham: !!s.pham }, at: s.lastSeen }; } catch { return { info: {}, at: 0 }; }
    },
    async load() {
        const res = await this.call('save');
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).err || 'Không lấy được nhân vật.');
        return this.take(await this.unpack(await res.arrayBuffer()), Number(res.headers.get('X-Rev')) || 0);
    },

    /* Đưa nhân vật lên tài khoản. force: đã chọn giữ bản trên máy */
    async sync({ force = false, leaving = false } = {}) {
        if (!this.me.user || this.asking || (this.busy && !leaving) || !state.root?.elements || state.dead || window.__skipAutosave) return false;
        /* Đã chọn tạo nhân vật mới: thay bản trên tài khoản, không hỏi lại */
        force ||= this.cloud().rev === -1;
        this.busy = true;
        try {
            saveProgress(true);
            const data = await this.pack(), info = { name: state.name, realm: state.realmIndex || 0, stage: state.realmStage || 0, pham: !!state.pham };
            const res = await this.call('save', { method: 'PUT', body: data, keepalive: leaving && data.length < TK_KEEPALIVE_MAX, headers: {
                'Content-Type': 'application/octet-stream', 'X-Base': String(force ? 0 : this.cloud().rev || 0), 'X-Force': force ? '1' : '0', 'X-Profile': state.profileId, 'X-Token': profileToken(), 'X-Info': encodeURIComponent(JSON.stringify(info))
            } }, 30000);
            const out = await res.json().catch(() => ({}));
            if (res.ok) { this.mark(out.rev); this.me.save = { rev: out.rev, at: out.at, info }; this.row(); return true; }
            if (res.status === 409 && !leaving) await this.choose(out.save);
            else if (res.status === 401) { this.me.user = false; this.row(); showToast('Hết phiên đăng nhập, hãy đăng nhập lại để giữ nhân vật.', 'warn'); }
            else if (out.taken) { this.asking = true; showToast(out.err, 'warn'); log(`⚠️ ${out.err}`); }
            return false;
        } catch { return false; } finally { this.busy = false; }
    },

    /* Hai bản khác nhau: người chơi chọn. Bản không chọn vẫn được máy chủ cất dự phòng vài ngày */
    async choose(save) {
        if (this.asking) return;
        this.asking = true;
        const here = this.mine(), pick = await showDialog({
            message: `<b>Có hai nhân vật khác nhau, giữ cái nào?</b><br><br>Trên tài khoản: ${this.describe(save.info, save.at)}<br>Trên máy này: ${this.describe(here.info, here.at)}`,
            buttons: [{ text: 'Trên máy này', value: 'here' }, { text: 'Trên tài khoản', value: 'cloud', variant: 'primary' }]
        });
        this.asking = false;
        if (pick === 'cloud') await this.load().catch(e => showToast(e.message, 'warn'));
        else if (pick === 'here') { this.busy = false; if (await this.sync({ force: true })) showToast('Đã giữ nhân vật trên máy này.', 'good'); }
    },

    /* ---------- nút Google ---------- */
    async button(host, done) {
        host.innerHTML = '';
        const finish = async body => {
            host.classList.add('wait');
            try {
                const res = await this.call('login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), out = await res.json();
                if (!res.ok) throw new Error(out.err);
                this.me.user = true;
                this.me.save = out.save;
                this.row();
                await done(out);
            } catch (e) { showToast(e.message || 'Chưa đăng nhập được, thử lại nhé.', 'warn'); }
            host.classList.remove('wait');
        };
        if (this.me.dev) {
            const b = Object.assign(document.createElement('button'), { type: 'button', className: 'cc-next', textContent: 'Đăng nhập thử (chỉ ở máy)' });
            b.onclick = () => finish({ dev: new URLSearchParams(location.search).get('dev') || 'thu' });
            host.append(b);
        }
        if (!this.me.client) return;
        const slot = document.createElement('div');
        slot.className = 'tk-google';
        host.append(slot);
        try {
            await (this.gsi ||= new Promise((ok, bad) => document.head.append(Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client?hl=vi', async: true, onload: ok, onerror: () => { this.gsi = null; bad(); } }))));
            window.google.accounts.id.initialize({ client_id: this.me.client, callback: r => this.onGoogle?.(r) });
            this.onGoogle = r => finish({ credential: r.credential });
            window.google.accounts.id.renderButton(slot, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(300, innerWidth - 90) });
        } catch { slot.innerHTML = '<p class="small">Không tải được nút đăng nhập của Google. Kiểm tra mạng rồi mở lại trang.</p>'; }
    },

    /* ---------- lúc mở game ---------- */
    /* Trước khi vào game bằng nhân vật trên máy: tài khoản đang có bản mới hơn (vừa chơi ở máy khác) thì lấy bản đó */
    async beforePlay() {
        const c = this.cloud(), linked = 'rev' in c;
        if (!linked) { this.refresh().then(() => this.started()); return; }
        await this.refresh(4000);
        const save = this.me.user && this.me.save;
        if (save && save.rev !== c.rev && this.mine().at - (c.seen || 0) < TK_CLEAN_MS) {
            try { await this.load(); } catch (e) { console.warn(e); }
        }
        this.started();
    },
    started() {
        if (!this.me.on) return;
        if (this.me.user) setTimeout(() => this.sync(), 6000);
        else setTimeout(() => this.invite(), 15000);
        setInterval(() => { if (!document.hidden) this.sync(); }, TK_SYNC_MS);
        document.addEventListener('visibilitychange', () => { if (document.hidden) this.sync({ leaving: true }); });
    },

    /* Chưa có nhân vật trên máy: đăng nhập trước, có sẵn nhân vật trên tài khoản thì chơi tiếp, không thì tạo mới */
    async gate(host) {
        await this.refresh(8000);
        const create = fresh => { if (fresh) this.mark(-1); Creator.open(host); this.started(); };
        if (this.me.down) {
            host.innerHTML = '<div class="tk-gate"><h2>Chưa nối được máy chủ</h2><p>Kiểm tra mạng rồi thử lại.</p><button type="button" class="cc-next">Thử lại</button></div>';
            host.querySelector('button').onclick = () => this.gate(host);
            return;
        }
        if (!this.me.on) { create(false); return; }
        const next = async () => {
            const save = this.me.save;
            if (!save) { create(false); return; }
            host.innerHTML = `<div class="tk-gate"><h2>Chào ngươi trở lại</h2><p>${this.describe(save.info, save.at)}</p><button type="button" class="cc-next">Chơi tiếp</button><button type="button" class="tk-link">Tạo nhân vật mới</button><button type="button" class="tk-link" onclick="TaiKhoan.paste()">Mang nhân vật từ trang cũ sang</button></div>`;
            const [go, fresh] = host.querySelectorAll('button');
            go.onclick = () => { go.disabled = true; this.load().catch(e => { go.disabled = false; showToast(e.message, 'warn'); }); };
            fresh.onclick = async () => { if (await showConfirm('Tạo nhân vật mới thì nhân vật cũ trên tài khoản sẽ bị thay. Chắc chưa?', { confirmText: 'Tạo mới', cancelText: 'Thôi' })) create(true); };
        };
        if (this.me.user) { await next(); return; }
        host.innerHTML = '<div class="tk-gate"><h2>Đăng nhập để bắt đầu</h2><p>Nhân vật được giữ trên tài khoản của ngươi, đổi máy hay đổi điện thoại vẫn chơi tiếp được.</p><div class="tk-btn"></div><p class="small">Game chỉ nhận mã số tài khoản, không lưu email hay tên thật.</p><button type="button" class="tk-link" onclick="TaiKhoan.paste()">Mang nhân vật từ trang cũ sang</button></div>';
        await this.button(host.querySelector('.tk-btn'), next);
    },

    /* Người đang chơi dở mà chưa liên kết: mời mỗi ngày một lần, bỏ qua vẫn chơi bình thường */
    invite() {
        const today = new Date().toDateString();
        if (this.me.user || !this.me.on || !hasSavedGame() || localStorage.getItem(TK_ASK_KEY) === today) return;
        localStorage.setItem(TK_ASK_KEY, today);
        this.open();
    },
    open() {
        const here = this.mine(), user = this.me.user, save = this.me.save;
        openWorldModal('tkModal', 'Tài khoản', user
            ? `<div class="tk-box"><p>Nhân vật đang được giữ trên tài khoản Google của ngươi${save ? `, bản mới nhất lúc ${this.when(save.at)}` : ''}.</p><div class="loc-actions"><button class="primary" onclick="TaiKhoan.saveNow()">Lưu lên ngay</button><button onclick="TaiKhoan.paste()">Dán nhân vật từ trang cũ</button><button onclick="TaiKhoan.logout()">Đăng xuất</button></div></div>`
            : `<div class="tk-box"><p>${this.describe(here.info)} hiện chỉ nằm trên máy này. Xóa dữ liệu trình duyệt hay đổi máy là mất.</p><p>Liên kết với Google thì nhân vật giữ nguyên, và đăng nhập ở đâu cũng chơi tiếp được.</p><div class="tk-btn"></div><p class="small">Game chỉ nhận mã số tài khoản, không lưu email hay tên thật.</p><div class="loc-actions"><button onclick="TaiKhoan.paste()">Dán nhân vật từ trang cũ</button><button onclick="document.getElementById('tkModal').style.display='none'">Để sau</button></div></div>`);
        if (!user) this.button(document.querySelector('#tkModal .tk-btn'), async out => {
            document.getElementById('tkModal').style.display = 'none';
            if (window.matchWS) try { window.matchWS.close(4000, 'login'); } catch { }
            if (out.save && out.save.rev !== this.cloud().rev) await this.choose(out.save);
            else if (await this.sync()) showToast('Đã liên kết. Từ giờ nhân vật tự lưu lên tài khoản.', 'good');
        });
    },
    async saveNow() {
        this.asking = false;
        const ok = await this.sync();
        if (ok) { showToast('Đã lưu lên tài khoản.', 'good'); this.open(); } else if (!this.asking) showToast('Chưa lưu được, thử lại sau.', 'warn');
    },
    async logout() {
        if (!await showConfirm('Đăng xuất khỏi máy này? Nhân vật được lưu lên tài khoản trước, đăng nhập lại là chơi tiếp.', { confirmText: 'Đăng xuất', cancelText: 'Thôi' })) return;
        if (!await this.sync()) { showToast('Chưa lưu được nhân vật nên chưa đăng xuất. Thử lại sau.', 'warn'); return; }
        await this.call('logout', { method: 'POST' });
        window.__skipAutosave = true;
        this.keys().forEach(k => localStorage.removeItem(k));
        localStorage.removeItem(TK_CLOUD_KEY);
        location.replace(location.pathname);
    },
    /* Dòng tài khoản trong bảng Hệ thống */
    row() {
        const el = document.getElementById('accountRow');
        if (!el) return;
        el.hidden = !this.me.on;
        el.innerHTML = `<b>Tài khoản</b><span>${this.me.user ? `Đã liên kết Google${this.me.save ? `, lưu lúc ${this.when(this.me.save.at)}` : ''}` : 'Nhân vật chỉ nằm trên máy này'}</span><button type="button" class="${this.me.user ? '' : 'primary'}">${this.me.user ? 'Xem' : 'Liên kết Google'}</button>`;
        el.querySelector('button').onclick = () => this.open();
    },
    /* Máy chủ báo nhân vật này của người khác giữ */
    refused() {
        if (this.told) return;
        this.told = true;
        log('⚠️ Nhân vật này đang gắn với một tài khoản. Đăng nhập đúng tài khoản đó thì mới chơi online được.');
        if (this.me.on && !this.me.user) this.open();
    },

    /* ---------- chuyển nhà ---------- */
    home: TK_HOME,
    /* Trang cũ: không có nhân vật thì sang thẳng nhà mới; có thì hiện bảng để mang sang ngay hoặc sao chép đường dẫn.
       Đường dẫn chứa mã dùng một lần, nhân vật ở trang cũ vẫn còn nguyên. */
    async moveOut() {
        if (location.hostname !== TK_OLD_HOST) return false;
        if (!hasSavedGame()) { location.replace(`${this.home}/`); return new Promise(() => { }); }
        return this.movePanel();
    },
    async moveLink() {
        const res = await fetch(`${this.home}/api/move`, { method: 'POST', body: await this.pack() }), { code } = await res.json();
        if (!res.ok || !code) throw new Error('move');
        return `${this.home}/?chuyen=${code}`;
    },
    movePanel() {
        const here = this.mine(), box = document.createElement('div');
        box.className = 'epoch-note tk-move';
        box.innerHTML = `<b>Game đã chuyển sang nhà mới</b><p>${this.describe(here.info, here.at)}</p>
            <button type="button" class="cc-next" data-go>Mang nhân vật sang ngay</button>
            <button type="button" data-copy>Sao chép đường dẫn chuyển</button>
            <div class="tk-code" hidden><input readonly aria-label="Đường dẫn chuyển nhân vật"><p class="small">Mở đường dẫn này ở trình duyệt hay điện thoại khác để chơi tiếp. Dùng được một lần, trong 15 phút.</p></div>
            <p class="small" data-err hidden>Chưa gửi được nhân vật. Kiểm tra mạng rồi bấm lại, nhân vật ở đây vẫn còn nguyên.</p>
            <button type="button" class="tk-link" data-stay hidden>Chơi tạm ở trang cũ</button>`;
        document.body.append(box);
        const $ = q => box.querySelector(q), go = $('[data-go]'), copy = $('[data-copy]'), field = $('input');
        const run = async fn => {
            go.disabled = copy.disabled = true;
            $('[data-err]').hidden = true;
            try { await fn(); } catch (e) { console.warn(e); $('[data-err]').hidden = $('[data-stay]').hidden = false; }
            go.disabled = copy.disabled = false;
        };
        const put = async () => {
            const ok = await navigator.clipboard.writeText(field.value).then(() => true, () => { field.focus(); field.select(); return document.execCommand('copy'); }).catch(() => false);
            copy.textContent = ok ? 'Đã sao chép, bấm để chép lại' : 'Bấm để sao chép';
        };
        return new Promise(done => {
            go.onclick = () => run(async () => { const url = await this.moveLink(); window.__skipAutosave = true; location.replace(url); });
            copy.onclick = () => field.value ? put() : run(async () => {
                field.value = await this.moveLink();
                $('.tk-code').hidden = false;
                await put();
                setTimeout(() => { field.value = ''; $('.tk-code').hidden = true; copy.textContent = 'Sao chép đường dẫn chuyển'; }, 14 * 60000);
            });
            $('[data-stay]').onclick = () => { box.remove(); done(false); };
        });
    },
    /* Nhà mới: dán đường dẫn (hoặc chỉ mã) đã sao chép ở trang cũ */
    async paste() {
        let text = '';
        const ask = showDialog({
            message: '<b>Dán đường dẫn chuyển nhân vật</b><br>Ở trang cũ bấm "Sao chép đường dẫn chuyển", rồi dán vào đây.<input class="tk-paste" autocomplete="off" aria-label="Đường dẫn chuyển nhân vật" placeholder="https://…/?chuyen=…">',
            buttons: [{ text: 'Thôi', value: false }, { text: 'Mang sang', value: true, variant: 'primary' }]
        }), field = document.querySelector('.tk-paste');
        field.oninput = () => { text = field.value; };
        field.focus();
        if (!await ask) return;
        const code = (/chuyen=([\w-]+)/.exec(text) || /^\s*([\w-]{16,})\s*$/.exec(text) || [])[1];
        if (!code) { showToast('Đường dẫn chưa đúng. Mở trang cũ và bấm "Sao chép đường dẫn chuyển".', 'warn'); return; }
        await this.moveIn(code);
    },
    async moveIn(code = new URLSearchParams(location.search).get('chuyen')) {
        if (!code) return;
        history.replaceState(null, '', location.pathname);
        try {
            const res = await this.call(`move?code=${encodeURIComponent(code)}`);
            if (!res.ok) throw new Error('Mã chuyển đã hết hạn. Mở lại trang cũ để chuyển lần nữa.');
            const keys = await this.unpack(await res.arrayBuffer()), s = JSON.parse(keys.tt_state_v3);
            if (hasSavedGame()) {
                const here = this.mine();
                /* Mở lại đường cũ sau khi đã chuyển: ở đây đã chơi tiếp chính nhân vật đó rồi */
                if (keys.tt_profileId === localStorage.getItem('tt_profileId') && here.at >= (s.lastSeen || 0)) { showToast('Nhân vật này đã ở đây rồi, chơi tiếp thôi.', 'good'); return; }
                const ok = await showDialog({
                    message: `<b>Máy này đã có một nhân vật ở nhà mới</b><br><br>Mang sang: ${this.describe({ name: s.name, realm: s.realmIndex, stage: s.realmStage, pham: !!s.pham }, s.lastSeen)}<br>Đang có: ${this.describe(here.info, here.at)}`,
                    buttons: [{ text: 'Giữ cái đang có', value: false }, { text: 'Dùng cái mang sang', value: true, variant: 'primary' }]
                });
                if (!ok) return;
            }
            const c = this.cloud();
            await this.take(keys, c.rev || 0);
        } catch (e) { showToast(e.message, 'warn'); }
    }
};
if (typeof window !== 'undefined') window.TaiKhoan = TaiKhoan;
