/* Mở trang game thật trong Chrome ẩn trên một máy chủ tạm, chạy một hàm trong trang rồi dọn sạch.
   moTrang(hàm, { sanSang: biểu thức chờ trang nạp xong, han: số giây tối đa }) → { kq: kết quả hàm, nem: các lỗi trang tự ném } */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const root = path.join(__dirname, '..');
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/json' };
const nghi = ms => new Promise(r => setTimeout(r, ms));

async function moTrang(fn, { sanSang = 'true', han = 100 } = {}) {
    const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
    if (!CHROME) throw new Error('Không thấy Chrome: đặt biến CHROME rồi chạy lại');
    const may = http.createServer((q, r) => {
        let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
        const f = path.join(root, path.normalize(p));
        if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
        r.writeHead(200, { 'content-type': LOAI[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    });
    await new Promise(r => may.listen(0, '127.0.0.1', r));
    const cong = may.address().port, ho = fs.mkdtempSync(path.join(os.tmpdir(), 'co-'));
    const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${ho}`, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
    let qua;
    try {
        const het = new Promise((_, j) => { qua = setTimeout(() => j(new Error(`Quá ${han} giây mà chưa xong`)), han * 1000); });
        return await Promise.race([het, (async () => {
            let ws, id = 0; const doi = {}, nem = [];
            for (let i = 0; i < 80 && !ws; i++) { await nghi(150); try { const p = fs.readFileSync(path.join(ho, 'DevToolsActivePort'), 'utf8').split('\n')[0], t = (await (await fetch(`http://127.0.0.1:${p}/json`)).json()).find(x => x.type === 'page'); ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); } catch { ws = null; } }
            if (!ws) throw new Error('Không nối được vào Chrome');
            ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) doi[m.id](m); if (m.method === 'Runtime.exceptionThrown') nem.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').slice(0, 300)); };
            const goi = (method, params = {}) => new Promise(r => { doi[++id] = m => r(m.result || m); ws.send(JSON.stringify({ id, method, params })); });
            const js = async (x, bao) => { const r = await goi('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails && bao) throw new Error('Phần kiểm hỏng: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };
            await goi('Runtime.enable');
            /* Máy chủ trò chuyện không cần: trỏ vào cổng chết cho khỏi đụng máy chủ thật */
            await goi('Page.navigate', { url: `http://127.0.0.1:${cong}/?ws=ws://127.0.0.1:9/ws` });
            for (let i = 0; i < 100; i++) { if (await js(`document.readyState === 'complete' && (${sanSang})`)) break; await nghi(150); }
            return { kq: await js(`(${fn})()`, true), nem };
        })()]);
    } finally {
        clearTimeout(qua); chrome.kill(); may.close(); await nghi(300);
        try { fs.rmSync(ho, { recursive: true, force: true }); } catch { }
    }
}
module.exports = { moTrang };
