/* Quét assets/portraits/ và ghi danh sách ảnh chân dung vào js/world/portraitArt.js để game biết ảnh nào có sẵn */
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'assets', 'portraits');
fs.mkdirSync(dir, { recursive: true });
const files = fs.readdirSync(dir).filter(f => /\.(png|webp|jpe?g)$/i.test(f)).sort();
const map = {};
files.forEach(f => { map[f.replace(/\.[^.]+$/, '').toLowerCase()] = f; });
const body = `/* Tự sinh bởi scripts/buildPortraits.js, đừng sửa tay */\nconst PORTRAIT_ART = ${JSON.stringify(map, null, 4)};\n`;
fs.writeFileSync(path.join(__dirname, '..', 'js', 'world', 'portraitArt.js'), body);
console.log(`${files.length} portrait(s) listed in js/world/portraitArt.js`);
