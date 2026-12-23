/* ===========================================================
   THỜI ĐẠI CỦA SAVE — tăng SAVE_EPOCH thì mọi save cũ bị xóa ở lần mở game kế tiếp.
   Số này ghi ngay trong save (saveEpoch), nên một tab cũ còn mở có ghi đè save cũ lên cũng bị nhận ra và xóa lại.
   Phải tải trước mọi file khác. Cài đặt máy (đồ họa, FPS, gợi ý phím, công tắc lối đánh) được giữ.
   Máy chủ có DATA_EPOCH riêng trong matchmaking-server.js; hai số phải tăng cùng lúc.
=========================================================== */
const SAVE_EPOCH = 1;

(() => {
    const drop = key => ['tt_state_v3', 'tt_profileId', 'tt_token', 'tt_friends', 'tt_renown_cache', 'tt_phu_doors', 'playerName'].includes(key) || key.startsWith('tt_chat_');
    try {
        const raw = localStorage.getItem('tt_state_v3');
        if (!raw || (JSON.parse(raw).saveEpoch || 0) === SAVE_EPOCH) return;
        Object.keys(localStorage).filter(drop).forEach(key => localStorage.removeItem(key));
        window.addEventListener('load', () => setTimeout(() => {
            const note = document.createElement('div');
            note.className = 'epoch-note';
            note.setAttribute('role', 'status');
            note.innerHTML = '<b>Thế giới đã mở lại từ đầu</b><p>Truyện, bản đồ, động phủ và lối đánh đều đã làm mới, nên mọi nhân vật cũ và bảng xếp hạng đã được xóa. Mời ngươi bước vào lại.</p><button type="button">Bắt đầu lại</button>';
            note.querySelector('button').onclick = () => note.remove();
            document.body.appendChild(note);
        }, 300));
    } catch (err) { console.warn(err); }
})();
