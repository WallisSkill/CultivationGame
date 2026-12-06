/* ===========================================================
   NGOẠI HÌNH — vẽ nhân vật bằng SVG ghép lớp
   - look: { body, skin, hairStyle, hair, robe, trim, sash, boots, eyes, beard, aura, crown, weapon, wing }
   - Người chơi: look gốc + phẩm chất đồ đang mặc đổi màu đạo bào/vân hài/đai/vũ khí/đạo quan,
     cảnh giới quyết định hào quang.
   - Quái & thực thể: kind quyết định hình khối, palette theo thế giới.
=========================================================== */
const LOOK_OPTIONS = {
    body: [{ id: 'm', label: 'Nam' }, { id: 'f', label: 'Nữ' }],
    skin: ['#f6d7b8', '#eec39a', '#d9a273', '#a9734a', '#e9e2f0'],
    hairStyle: ['Búi đạo', 'Xõa dài', 'Đuôi ngựa', 'Song kế', 'Tóc ngắn', 'Đầu trọc', 'Bán kế'],
    face: ['Trái xoan', 'Vuông', 'Thanh tú'],
    eyeShape: ['Phượng nhãn', 'Hiền hòa', 'Đuôi xếch'],
    brow: ['Kiếm mi', 'Liễu mi', 'Rậm'],
    beard: ['Không', 'Ria', 'Râu dài'],
    hair: ['#1b1b22', '#4a2f1d', '#8b5a2b', '#c9c9d6', '#f0e6c8', '#7a1f2b', '#2a4f8f', '#5b2a86'],
    robe: ['#3f6f9e', '#3e7d5a', '#8c3a3a', '#6b4a8f', '#d9d4c5', '#2b2b35', '#b5832e', '#c26a9a'],
    eyes: ['#2b1b12', '#2a5fa8', '#2f8f5a', '#a8342a', '#8a4fc0', '#d9a520']
};

const REALM_AURA = [
    { from: 0, color: null },
    { from: 2, color: '#ffd76a' },
    { from: 5, color: '#ff8a4c' },
    { from: 9, color: '#7fd4ff' },
    { from: 19, color: '#ffe9a0' },
    { from: 23, color: '#c58bff' },
    { from: 29, color: '#5fe6e6' },
    { from: 30, color: '#ff8ad8' },
    { from: 31, color: '#ffffff' },
    { from: 32, color: '#b388ff' }
];

function defaultLook() {
    return { body: 'm', skin: LOOK_OPTIONS.skin[0], hairStyle: 0, hair: LOOK_OPTIONS.hair[0], robe: LOOK_OPTIONS.robe[0], eyes: LOOK_OPTIONS.eyes[0], face: 0, eyeShape: 0, beard: 0 };
}

function shadeColor(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.max(0, Math.min(255, Math.round(c + (amount < 0 ? c : 255 - c) * amount)));
    const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

let _svgUid = 0;

const INK = '#1d1a20';

function auraLayer(color, id) {
    if (!color) return '';
    return `<defs><radialGradient id="${id}"><stop offset="20%" stop-color="${color}" stop-opacity=".42"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
        <ellipse class="av-aura" cx="60" cy="70" rx="56" ry="68" fill="url(#${id})"/>
        <g fill="none" stroke="${color}" stroke-linecap="round" opacity=".55">
            <path d="M22 118 Q6 96 20 74 Q30 60 22 44 Q40 62 30 80 Q22 98 34 112" stroke-width="2.4"/>
            <path d="M98 112 Q116 92 102 68 Q94 52 104 34 Q86 54 94 74 Q102 94 88 110" stroke-width="2"/>
        </g>`;
}

const HAIR_CAP = 'M49.4 28 Q46.6 9.6 60 9 Q73.4 9.6 70.6 28 Q69.6 20.6 65 16.6 Q60.4 20.6 54.6 18 Q50.6 21 49.4 28 Z';
const HAIR_SWEEP = 'M49.4 28 Q46.6 9.6 60 9 Q73.4 9.6 70.6 28 Q70 20 64 15.4 Q58 22 51.6 20.6 Q50 23.6 49.4 28 Z';

function hairStrands(c) {
    return `<path d="M51 17 Q46 30 48.4 46 Q49.6 36 51.4 27 Q52 21 54 17 Z" fill="${c}"/><path d="M69 17 Q74 30 71.6 46 Q70.4 36 68.6 27 Q68 21 66 17 Z" fill="${c}"/>`;
}

function hairLines(look) {
    const hi = shadeColor(look.hair, 0.4);
    return `<path d="M51.6 22 Q53 13 60 10.6 M54 17.6 Q57 12 63 11 M66 15.6 Q65 12.6 61.6 10.4 M68.6 22 Q68 16 64.6 12.4" stroke="${hi}" stroke-width=".4" fill="none" stroke-linecap="round" opacity=".5"/>`;
}

function hairBack(look) {
    const c = look.hair;
    const dark = shadeColor(c, -0.3);
    switch (look.hairStyle) {
        case 1: return `<path d="M50 18 Q40 56 43 112 Q52 122 60 116 Q68 122 77 112 Q80 56 70 18 Z" fill="${dark}"/>`;
        case 2: return `<path d="M63 9 Q84 6 88 30 Q92 56 84 84 Q81 60 76 42 Q72 24 62 16 Z" fill="${dark}"/>`;
        case 3: return `<path d="M50 22 Q45 40 47 60 Q60 66 73 60 Q75 40 70 22 Z" fill="${dark}"/>`;
        case 6: return `<path d="M50 18 Q42 52 45 92 Q52 100 60 96 Q68 100 75 92 Q78 52 70 18 Z" fill="${dark}"/>`;
        default: return '';
    }
}

function hairFront(look) {
    const c = look.hair;
    const pin = '#d9b45a';
    switch (look.hairStyle) {
        case 0: return `<ellipse cx="60" cy="6.4" rx="5.4" ry="4.6" fill="${c}"/><path d="M50 8 L71 5" stroke="${pin}" stroke-width="1" stroke-linecap="round"/><path d="${HAIR_CAP}" fill="${c}"/>${hairLines(look)}`;
        case 1: return `<path d="${HAIR_SWEEP}" fill="${c}"/>${hairStrands(c)}<path d="M48.6 40 Q45 62 49 84 Q50 62 51.6 44 Z" fill="${c}"/><path d="M71.4 40 Q75 62 71 84 Q70 62 68.4 44 Z" fill="${c}"/>${hairLines(look)}`;
        case 2: return `<path d="${HAIR_SWEEP}" fill="${c}"/><path d="M60 8 L68 7" stroke="#b5332b" stroke-width="2.2" stroke-linecap="round"/>${hairStrands(c)}${hairLines(look)}`;
        case 3: return `<circle cx="48.4" cy="10.6" r="5.4" fill="${c}"/><circle cx="71.6" cy="10.6" r="5.4" fill="${c}"/><path d="${HAIR_CAP}" fill="${c}"/><path d="M45 14 L52 14M68 14 L75 14" stroke="${pin}" stroke-width="1.2" stroke-linecap="round"/>${hairStrands(c)}${hairLines(look)}`;
        case 4: return `<path d="M49.4 27 Q46.6 9.6 60 9 Q73.4 9.6 70.6 27 L68 20 L65 23 L62 16.6 L58 22 L55 17 L52.6 23 Z" fill="${c}"/>${hairLines(look)}`;
        case 5: return '<path d="M53 15.4 Q58 13 63 13.6" stroke="#fff" stroke-opacity=".3" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
        default: return `<ellipse cx="60" cy="6.6" rx="4.6" ry="3.8" fill="${c}"/><path d="M57 4 L64 9" stroke="${pin}" stroke-width=".9" stroke-linecap="round"/><path d="${HAIR_SWEEP}" fill="${c}"/>${hairStrands(c)}${hairLines(look)}`;
    }
}

const FACE_SHAPES = [
    'M50.6 24 Q50.6 13 60 13 Q69.4 13 69.4 24 Q69.4 31 66 35.6 Q62.4 39.8 60 40 Q57.6 39.8 54 35.6 Q50.6 31 50.6 24 Z',
    'M50.4 24 Q50.4 13 60 13 Q69.6 13 69.6 24 Q69.8 32 67.4 36 Q63.4 40.4 60 40.4 Q56.6 40.4 52.6 36 Q50.2 32 50.4 24 Z',
    'M51 24 Q51 13 60 13 Q69 13 69 24 Q68.8 30 65 35.4 Q62 40 60 40.6 Q58 40 55 35.4 Q51.2 30 51 24 Z'
];

function eyeLayer(cx, side, look, id, fem) {
    const y = 27;
    const outer = cx + side * 3.5, inner = cx - side * 3;
    const lift = [1.1, 0.4, 1.8][look.eyeShape || 0];
    const open = fem ? 2.5 : 2;
    const lid = `M${inner} ${y + 0.5} Q${cx} ${y - open} ${outer} ${y - lift}`;
    const lash = shadeColor(look.hair, -0.45);
    return `<path d="${lid} Q${cx} ${y + 1.5} ${inner} ${y + 0.5} Z" fill="#fbf7ee"/>
        <circle cx="${cx}" cy="${y - 0.3}" r="1.45" fill="url(#${id}-iris)"/><circle cx="${cx}" cy="${y - 0.3}" r=".62" fill="#0d0b0b"/><circle cx="${cx + 0.4}" cy="${y - 0.8}" r=".3" fill="#fff"/>
        <path d="${lid}" stroke="${lash}" stroke-width="${fem ? 0.85 : 0.75}" fill="none" stroke-linecap="round"/>`;
}

function browLayer(look, fem) {
    const style = look.brow ?? (fem ? 1 : 0);
    const c = shadeColor(look.hair, -0.25);
    const y = 22;
    const rise = [1.5, 0.5, 1][style];
    const width = [0.95, 0.55, 1.35][style];
    const brow = side => `M${60 + side * 1.9} ${y + 0.8} Q${60 + side * 5.4} ${y - rise} ${60 + side * 8.2} ${y - rise + 0.9}`;
    return `<path d="${brow(-1)} ${brow(1)}" stroke="${c}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
}

function beardLayer(look) {
    const c = look.hair;
    const kind = look.beard === true ? 2 : (look.beard || 0);
    if (kind === 1) return `<path d="M55.4 33.4 Q58 32.6 60 33.4 Q62 32.6 64.6 33.4 Q62 34.6 60 34 Q58 34.6 55.4 33.4 Z" fill="${c}"/>`;
    if (kind === 2) return `<path d="M55 33.2 Q60 32.2 65 33.2 Q64.6 37 62.6 42 Q61 56 60 64 Q59 56 57.4 42 Q55.4 37 55 33.2 Z" fill="${c}"/>`;
    return '';
}

function faceLayer(look, id) {
    const fem = look.body === 'f';
    const line = shadeColor(look.skin, -0.42);
    const nose = `<path d="M60.8 30 Q61.4 31.3 60.8 31.7 Q60.2 32 59.4 31.7" stroke="${line}" stroke-width=".45" fill="none" stroke-linecap="round" opacity=".75"/>`;
    const lip = fem ? '#b8423f' : '#9a5a4c';
    const mouth = `<path d="M57.4 ${35} Q59 34.5 60 34.9 Q61 34.5 62.6 ${35} Q60 36.4 57.4 ${35} Z" fill="${lip}" opacity="${fem ? 0.9 : 0.6}"/>`;
    const cheek = fem ? '<ellipse cx="54" cy="31" rx="2.4" ry="1.3" fill="#e88" opacity=".22"/><ellipse cx="66" cy="31" rx="2.4" ry="1.3" fill="#e88" opacity=".22"/>' : '';
    const shade = `<path d="M50.8 25 Q51 31 54 35.6 Q56 38 58 39.2 Q53.4 33 52.6 24 Q51.6 23 50.8 25 Z M69.2 25 Q69 31 66 35.6 Q64 38 62 39.2 Q66.6 33 67.4 24 Q68.4 23 69.2 25 Z" fill="${line}" opacity=".16"/>`;
    return shade + cheek + eyeLayer(55.5, -1, look, id, fem) + eyeLayer(64.5, 1, look, id, fem) + browLayer(look, fem) + nose + mouth + beardLayer(look);
}

function weaponLayer(kind, color) {
    if (!kind) return '';
    const glow = shadeColor(color, 0.45);
    switch (kind) {
        case 'spear': return `<g transform="rotate(5 98 90)"><rect x="97.2" y="26" width="1.8" height="124" fill="#4b3320"/><path d="M98 6 L102 28 L98 31 L94 28 Z" fill="${color}" stroke="${INK}" stroke-width=".5"/><path d="M95 32 Q98 40 101 32" stroke="#a33" stroke-width="1.6" fill="none"/></g>`;
        case 'fan': return `<g transform="translate(97 92)"><path d="M0 0 L-17 -22 Q0 -36 17 -22 Z" fill="#efe8da" stroke="${INK}" stroke-width=".6"/><path d="M0 0 L-9 -29M0 0 L0 -32M0 0 L9 -29" stroke="${INK}" stroke-width=".4" opacity=".6"/><path d="M-14 -24 Q0 -34 14 -24" stroke="${color}" stroke-width="2" fill="none" opacity=".7"/></g>`;
        case 'orb': return `<circle cx="99" cy="76" r="8" fill="${color}" stroke="${glow}" stroke-width="1"/><circle cx="96.6" cy="73.6" r="2.2" fill="#fff" opacity=".75"/>`;
        case 'staff': return `<rect x="97.4" y="20" width="1.8" height="130" fill="#4b3320"/><path d="M98.2 8 Q106 14 98.2 22 Q90.6 14 98.2 8 Z" fill="${color}" stroke="${INK}" stroke-width=".5"/>`;
        case 'huvo': return huVoBladeLayer(color);
        default: return `<g transform="rotate(9 98 92)"><path d="M96.7 22 L98 12 L99.3 22 L99.3 84 L96.7 84 Z" fill="${shadeColor(color, 0.35)}" stroke="${INK}" stroke-width=".5"/><path d="M98 14 L98 84" stroke="${color}" stroke-width=".7"/><path d="M92.6 84 Q98 86.6 103.4 84" stroke="#caa24a" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="97.1" y="85" width="1.8" height="11" fill="#2f2118"/><path d="M98 96 Q95 104 98 110" stroke="#a33" stroke-width="1" fill="none"/></g>`;
    }
}

function crownLayer(crown, color, stage = 0) {
    switch (crown) {
        case 'huvo': return huVoCrownLayer(color, stage);
        case 'guan': return `<path d="M54 10 L55.6 2 Q60 .4 64.4 2 L66 10 Q60 12 54 10 Z" fill="${color}" stroke="${INK}" stroke-width=".5"/><path d="M49 7.6 L71 5.4" stroke="#e6c97a" stroke-width="1" stroke-linecap="round"/>`;
        case 'halo': return `<ellipse cx="60" cy="5" rx="13" ry="3" fill="none" stroke="${color}" stroke-width="1.6"/>`;
        case 'wheel': return `<circle cx="60" cy="27" r="25" fill="none" stroke="${color}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".8"/>`;
        default: return '';
    }
}

function wingLayer(color) {
    if (!color) return '';
    return `<g fill="${color}" opacity=".32"><path d="M44 54 Q14 44 4 66 Q2 86 14 100 Q14 78 26 68 Q36 62 46 62 Z"/><path d="M76 54 Q106 44 116 66 Q118 86 106 100 Q106 78 94 68 Q84 62 74 62 Z"/></g>`;
}

function ribbonLayer(color) {
    if (!color) return '';
    return `<path d="M46 62 Q14 72 16 104 Q17 126 4 146" stroke="${color}" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>
        <path d="M74 62 Q106 72 104 104 Q103 126 116 146" stroke="${color}" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`;
}

/* Họa tiết thêu trên áo theo bậc mốc: ngực để còn thấy ở khung chân dung, tà áo để thấy khi đứng cả người */
const ROBE_MOTIFS = {
    tien: 'M-5 2 q-1 -3 2 -3 q1 -3 4 -2 q3 -1 3 2 q2 1 1 3 Z',
    thanh: 'M0 4 Q-4 0 0 -5 Q4 0 0 4 M0 4 Q-6 3 -6 -2 Q-3 -1 0 4 M0 4 Q6 3 6 -2 Q3 -1 0 4',
    thien: 'M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z',
    hondon: 'M0 0 q2 -2 3 1 q-1 4 -5 2 q-4 -3 -1 -7 q5 -3 8 2',
    hongmong: 'M0 0 Q-3 -6 0 -6 Q3 -6 0 0 M0 0 Q6 -3 6 0 Q6 3 0 0 M0 0 Q3 6 0 6 Q-3 6 0 0 M0 0 Q-6 3 -6 0 Q-6 -3 0 0',
    chungnguyen: 'M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0',
    huvo: 'M-6 0 A6 6 0 1 1 3 5.2 A4.6 4.6 0 1 0 -6 0 Z M5 -6 L5.7 -4 L7.6 -3.4 L5.7 -2.8 L5 -.8 L4.3 -2.8 L2.4 -3.4 L4.3 -4 Z'
};
const ROBE_MOTIF_SPOTS = [[46, 64, 0.8], [74, 64, 0.8], [43, 116, 1.3], [77, 116, 1.3], [38, 136, 1], [82, 136, 1]];

function robeMotifLayer(motif, color) {
    const shape = ROBE_MOTIFS[motif];
    if (!shape) return '';
    return ROBE_MOTIF_SPOTS.map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="${shape}" fill="${color}" fill-opacity=".28" stroke="${color}" stroke-width=".7"/>`).join('');
}

/* Vòng sau lưng: Phàm trắng 1-9 vòng, Tiên xanh biển 1-10 vòng, Thánh vàng 1-3 vòng, cảnh giới Thiên thêm hoa văn, rồi 5 tím, 7 đỏ, 9 trắng, 10 đen */
const BACK_RING_FULL = 21;
const BACK_RING_LAST = 28;
const BACK_RING_MORTAL = 8;
const BACK_RING_IMMORTAL = 18;
const BACK_RING_EMPEROR = 15;
const BACK_RING_GOLD = '#fff0b8';
const BACK_RING_EDGE = '#ffd76a';
const BACK_RING_VOID_EDGE = '#fff4c8';
const BACK_RING_C = [60, 38];
const BACK_RING_R = [23, 32, 41];

function backRingStyle(realm) {
    const span = n => Array.from({ length: n }, (_, i) => 20 + i * (n >= 9 ? 3.6 : 4.6));
    if (realm <= BACK_RING_MORTAL) return { name: 'trắng', color: '#ffffff', radii: span(realm + 1) };
    if (realm <= BACK_RING_IMMORTAL) return { name: 'xanh biển', color: '#2f9dff', edge: '#bfe3ff', radii: span(realm - BACK_RING_MORTAL) };
    if (realm <= BACK_RING_LAST) return { name: 'vàng', color: BACK_RING_GOLD, radii: BACK_RING_R.slice(0, Math.min(realm, BACK_RING_FULL) - BACK_RING_IMMORTAL) };
    if (realm === 29) return { name: 'tím', color: '#a855f7', edge: '#e3c8ff', radii: span(5), motifs: 3 };
    if (realm === 30) return { name: 'đỏ sắc vàng', color: '#d9202e', edge: BACK_RING_EDGE, radii: span(7), motifs: 5 };
    if (realm === 31) return { name: 'trắng sắc vàng', color: '#ffffff', edge: BACK_RING_EDGE, radii: span(9), motifs: 7 };
    return { name: 'đen sắc vàng trắng', color: '#050308', edge: BACK_RING_VOID_EDGE, radii: span(10), motifs: 7, thick: 2.1 };
}

function ringDots(r, n, c) {
    return ringSpokes(n, () => `<circle cx="${BACK_RING_C[0]}" cy="${BACK_RING_C[1] - r}" r="1.1" fill="${c}"/>`);
}

function ringTeeth(r, n, c, tall = 3.4) {
    const [cx, cy] = BACK_RING_C;
    return ringSpokes(n, () => `<path d="M${cx - 1} ${cy - r} L${cx} ${cy - r - tall} L${cx + 1} ${cy - r} Z" fill="${c}"/>`);
}

function ringDash(r, c) {
    return `<circle cx="${BACK_RING_C[0]}" cy="${BACK_RING_C[1]}" r="${r}" fill="none" stroke="${c}" stroke-width=".9" stroke-dasharray="1.2 2.4"/>`;
}

function ringLowDetail(realm, style) {
    const r = style.radii[style.radii.length - 1];
    const c = style.edge || style.color;
    if (realm <= BACK_RING_MORTAL) return realm ? ringDots(r, 2 + realm, c) : '';
    const dots = ringDots(r, 6 + (realm - BACK_RING_MORTAL - 1) * 2, c);
    if (realm < BACK_RING_EMPEROR) return dots;
    return dots + ringTeeth(r, 12 + (realm - BACK_RING_EMPEROR) * 4, c) + (realm >= BACK_RING_EMPEROR + 1 ? ringDash(r - 3, c) : '') + (realm >= BACK_RING_EMPEROR + 2 ? ringDash(r + 6, c) : '');
}

function ringStar(r, k) {
    return `<path transform="translate(${BACK_RING_C[0]} ${BACK_RING_C[1] - r}) scale(${k})" d="M0 -2.6 L.5 -.5 L2.6 0 L.5 .5 L0 2.6 L-.5 .5 L-2.6 0 L-.5 -.5 Z" fill="#ffffff"/>`;
}

function ringSquares(angles, c) {
    const [cx, cy] = BACK_RING_C;
    return angles.map(a => `<rect transform="rotate(${a} ${cx} ${cy})" x="${cx - 26}" y="${cy - 26}" width="52" height="52" fill="none" stroke="${c}" stroke-width=".5"/>`).join('');
}

function ringHighDetail(realm, style, stage) {
    const c = style.edge;
    const rows = style.radii.map((r, i) => [ringDots(r, 8 + i * 2, c), ringTeeth(r, 10 + i * 2, c, 2.4), ringDash(r + 1.8, c)][i % 3]).join('');
    const [cx, cy] = BACK_RING_C;
    const extra = realm < 32 ? '' : HU_VO_RING_STAGES.slice(0, stage + 1).map(draw => draw(c)).join('');
    return rows + BACK_RING_MOTIFS.slice(0, style.motifs).map(draw => draw(cx, cy, c)).join('') + extra;
}

function ringSpokes(n, draw) {
    return Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} ${BACK_RING_C[0]} ${BACK_RING_C[1]})">${draw(i)}</g>`).join('');
}

const BACK_RING_MOTIFS = [
    (cx, cy, c) => ringSpokes(8, () => `<circle cx="${cx}" cy="${cy - BACK_RING_R[2]}" r="1.7" fill="${c}"/>`),
    (cx, cy, c) => ringSpokes(12, () => `<path d="M${cx - 1.4} ${cy - BACK_RING_R[1]} L${cx} ${cy - BACK_RING_R[1] - 4.6} L${cx + 1.4} ${cy - BACK_RING_R[1]} Z" fill="${c}"/>`),
    (cx, cy, c) => ringSpokes(16, i => `<path d="M${cx - 1} ${cy - BACK_RING_R[2] - 1} L${cx} ${cy - BACK_RING_R[2] - (i % 2 ? 5 : 9)} L${cx + 1} ${cy - BACK_RING_R[2] - 1} Z" fill="${c}"/>`),
    (cx, cy, c) => ringSpokes(8, () => `<path d="M${cx} ${cy - BACK_RING_R[0]} Q${cx - 4} ${cy - 27} ${cx} ${cy - BACK_RING_R[1]} Q${cx + 4} ${cy - 27} ${cx} ${cy - BACK_RING_R[0]} Z" fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width=".5"/>`),
    (cx, cy, c) => `<circle cx="${cx}" cy="${cy}" r="36.5" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="1.4 3.2"/>`,
    (cx, cy, c) => [0, 60].map(a => `<path transform="rotate(${a} ${cx} ${cy})" d="M${cx} ${cy - BACK_RING_R[1]} L${cx + 27.7} ${cy + 16} L${cx - 27.7} ${cy + 16} Z" fill="none" stroke="${c}" stroke-width=".6"/>`).join(''),
    (cx, cy, c) => `<circle cx="${cx}" cy="${cy}" r="47" fill="none" stroke="${c}" stroke-width=".5" opacity=".7"/>` + ringSpokes(6, () => `<path transform="translate(${cx} ${cy - 47}) scale(1.5)" d="M0 -2.6 L.5 -.5 L2.6 0 L.5 .5 L0 2.6 L-.5 .5 L-2.6 0 L-.5 -.5 Z" fill="#ffffff"/>`)
];

/* Vòng Hư Vô: mỗi tiểu cảnh giới cộng thêm một lớp chi tiết, từ Sơ Kỳ tới Đại Viên Mãn */
const HU_VO_RING_STAGES = [
    c => ringSquares([0, 45], c),
    c => ringSpokes(12, i => ringStar(54, i % 2 ? 0.8 : 1.3)) + ringDash(55, c),
    c => ringSquares([22.5, 67.5], c) + ringTeeth(46, 24, c, 5) + ringDots(14, 12, '#ffffff'),
    c => ringSpokes(36, () => `<path d="M${BACK_RING_C[0]} ${BACK_RING_C[1] - 16} V${BACK_RING_C[1] - 52}" stroke="${c}" stroke-width=".3" opacity=".75"/>`) + ringSpokes(8, () => ringStar(49, 2.1)) + ringTeeth(16, 16, '#ffffff', 2.6)
        + `<circle cx="${BACK_RING_C[0]}" cy="${BACK_RING_C[1]}" r="55.5" fill="none" stroke="${c}" stroke-width="1"/>`
];

function backRingLayer(realm, stage = 0) {
    const style = backRingStyle(realm);
    const [cx, cy] = BACK_RING_C;
    const circles = style.radii.map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${style.color}" stroke-width="${style.thick || 1.5 - Math.min(i, 2) * 0.25}"/>${style.edge ? `<circle cx="${cx}" cy="${cy}" r="${r + (style.thick || 1.4) / 2}" fill="none" stroke="${style.edge}" stroke-width=".35"/>` : ''}`).join('');
    const detail = realm <= BACK_RING_IMMORTAL ? ringLowDetail(realm, style) : realm <= BACK_RING_LAST
        ? BACK_RING_MOTIFS.slice(0, Math.max(0, realm - BACK_RING_FULL)).map(draw => draw(cx, cy, style.color)).join('')
        : ringHighDetail(realm, style, stage);
    const disc = realm === 32 ? `<circle cx="${cx}" cy="${cy}" r="56" fill="#050308" opacity=".82"/>` : '';
    return `<g opacity=".92">${disc}${circles}${detail}</g>`;
}

/* Bộ đồ Hư Vô: nền vũ trụ tím đen viền ánh trăng; mỗi món một hình riêng, Đạo Quan lớn dần theo tiểu cảnh giới */
const HU_VO_VOID = '#1c0b3a';
const HU_VO_GLOW = '#d9c2ff';
const HU_VO_GOLD = '#fff4c8';
const HU_VO_STARS = [[45, 104, 1], [38, 128, 1.3], [52, 138, 0.8], [75, 104, 1.1], [83, 126, 0.9], [70, 140, 1.3], [33, 142, 0.8], [87, 141, 1], [48, 70, 0.8], [72, 70, 0.8]];
const HU_VO_CROWN_PEAKS = [1, 3, 5, 7];
const HU_VO_CROWN_HEIGHT = [7, 11, 15, 21];

function huVoStar(x, y, k, color = '#ffffff') {
    return `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -2.6 L.5 -.5 L2.6 0 L.5 .5 L0 2.6 L-.5 .5 L-2.6 0 L-.5 -.5 Z" fill="${color}"/>`;
}

function huVoBladeLayer(color) {
    return `<g transform="rotate(9 98 92)">
        <path d="M98 -8 L103.4 12 L102 84 L94 84 L92.6 12 Z" fill="${color}" opacity=".22"/>
        <path d="M98 -6 L101.8 12 L100.6 84 L95.4 84 L94.2 12 Z" fill="${HU_VO_VOID}" stroke="${color}" stroke-width=".9"/>
        <path d="M98 2 L98 82" stroke="#ffffff" stroke-width=".7" opacity=".9"/>
        <path d="M88 86 Q92 80 98 84 Q104 80 108 86 Q98 91 88 86 Z" fill="${HU_VO_VOID}" stroke="${color}" stroke-width=".8"/>
        <circle cx="98" cy="85.4" r="1.8" fill="#ffffff"/>
        <rect x="96.8" y="88" width="2.4" height="12" fill="${HU_VO_VOID}" stroke="${color}" stroke-width=".5"/>
        <path d="M108 26 l3 6 l-3 6 l-3 -6 Z M86 44 l2.4 5 l-2.4 5 l-2.4 -5 Z M110 58 l2 4 l-2 4 l-2 -4 Z" fill="${color}" opacity=".85"/>
    </g>`;
}

function huVoCrownLayer(color, stage) {
    const n = HU_VO_CROWN_PEAKS[stage];
    const tall = HU_VO_CROWN_HEIGHT[stage];
    const spread = 10.5;
    const step = n > 1 ? spread * 2 / (n - 1) : 0;
    const peaks = Array.from({ length: n }, (_, i) => {
        const x = 60 - (n > 1 ? spread : 0) + step * i;
        const off = n > 1 ? Math.abs(x - 60) / spread : 0;
        const top = 9 - tall * (1 - off * 0.55);
        return `<path d="M${x - 2} 12 L${x} ${top} L${x + 2} 12 Z" fill="${HU_VO_VOID}" stroke="${color}" stroke-width=".6"/>${stage >= 2 ? `<circle cx="${x}" cy="${top}" r=".9" fill="#ffffff"/>` : ''}`;
    }).join('');
    const tassels = stage ? [46, 74].map(x => `<path d="M${x} 13 L${x} ${17 + stage * 5}" stroke="${color}" stroke-width=".5"/><circle cx="${x}" cy="${17 + stage * 5}" r="${0.8 + stage * 0.2}" fill="#ffffff"/><circle cx="${x}" cy="${14 + stage * 2.5}" r=".6" fill="${HU_VO_GOLD}"/>`).join('') : '';
    const flanges = stage ? [[49, -1], [71, 1]].map(([x, dir]) => `<path d="M${x} 11 Q${x + dir * 7} ${8 - stage} ${x + dir * (6 + stage * 2)} ${3 - stage} Q${x + dir * 5} 8 ${x} 13.4 Z" fill="${HU_VO_VOID}" stroke="${HU_VO_GOLD}" stroke-width=".5"/>`).join('') : '';
    const inner = stage >= 2 ? [52, 56, 64, 68].map(x => `<path d="M${x - 1} 11 L${x} ${6 - stage * 2} L${x + 1} 11 Z" fill="${HU_VO_GOLD}"/>`).join('') : '';
    const beads = Array.from({ length: 5 + stage * 2 }, (_, i) => {
        const t = (i + 1) / (6 + stage * 2);
        return `<circle cx="${50 + t * 20}" cy="${11.4 - Math.sin(t * Math.PI) * 4.6}" r=".45" fill="${HU_VO_GOLD}"/>`;
    }).join('');
    return `<g>${flanges}${inner}${peaks}${tassels}
        <path d="M48.6 13.6 Q60 7.6 71.4 13.6 L70.4 9.8 Q60 4.4 49.6 9.8 Z" fill="${HU_VO_VOID}" stroke="${color}" stroke-width=".7"/>
        <path d="M50 11 Q60 6.2 70 11" stroke="${color}" stroke-width=".5" fill="none" opacity=".8"/>${beads}
        <path d="M60 ${8.8 - 3 - stage} L${61.8 + stage * 0.5} 8.8 L60 ${8.8 + 3 + stage * 0.4} L${58.2 - stage * 0.5} 8.8 Z" fill="${color}" stroke="${HU_VO_GOLD}" stroke-width=".5"/>
        <circle cx="60" cy="8.8" r="${0.7 + stage * 0.2}" fill="#ffffff"/>
    </g>`;
}

function huVoHaloLayer(color, stage) {
    if (stage === 0) return '';
    const ticks = Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} 60 27)" d="M60 -5 L61 ${i % 2 ? -1 : -9} L59 ${i % 2 ? -1 : -9} Z" fill="${color}"/>`).join('');
    return `<g>
        ${stage === 3 ? `<circle cx="60" cy="27" r="31" fill="#07030f"/><circle cx="60" cy="27" r="31" fill="none" stroke="#ffffff" stroke-width=".9"/>` : ''}
        <circle cx="60" cy="27" r="${stage === 1 ? 25 : 29}" fill="none" stroke="${color}" stroke-width="${stage === 1 ? 0.8 : 1.3}" opacity=".9"/>
        ${stage >= 2 ? ticks : ''}
        ${stage === 3 ? [[24, 12], [96, 12], [20, 40], [100, 40], [60, -12]].map(([x, y]) => huVoStar(x, y, 1.3)).join('') : ''}
    </g>`;
}

function huVoWingLayer(color) {
    const feathers = [[46, 56, 2, 40, 12, 70], [46, 58, -2, 66, 12, 88], [46, 60, 2, 92, 16, 104], [47, 62, 10, 114, 24, 112]];
    const wing = feathers.map(([x1, y1, x2, y2, cx, cy]) => `<path d="M${x1} ${y1} Q${cx} ${y1 - 8} ${x2} ${y2} Q${cx + 6} ${cy - 4} ${x1 + 2} ${y1 + 6} Z" fill="${HU_VO_VOID}" stroke="${color}" stroke-width=".7"/>`).join('');
    const stars = [[14, 50], [8, 78], [12, 98], [26, 106]].map(([x, y]) => huVoStar(x, y, 0.9)).join('');
    return `<g>${wing}${stars}</g><g transform="matrix(-1 0 0 1 120 0)">${wing}${stars}</g>`;
}

function huVoRobeLayer(l, L, R, hem) {
    const gear = l.huVoGear;
    if (!gear.armor) return '';
    const shoulder = (x, dir) => `<path d="M${x - dir * 3} 45 L${x + dir * 13} 39 L${x + dir * 9} 47 L${x + dir * 15} 47 L${x + dir * 8} 54 L${x + dir * 2} 58 Z" fill="${HU_VO_VOID}" stroke="${l.trim}" stroke-width=".8"/><circle cx="${x + dir * 5}" cy="49" r="1.4" fill="#ffffff"/>`;
    return `${HU_VO_STARS.map(([x, y, k]) => huVoStar(x, y, k)).join('')}
        <path d="M${60 - hem} 147 q4 -9 7 -3 q3 -11 7 -2 q3 -8 6 0 M${60 + hem} 147 q-4 -9 -7 -3 q-3 -11 -7 -2 q-3 -8 -6 0" stroke="${l.trim}" stroke-width="1" fill="none"/>
        ${shoulder(L, -1)}${shoulder(R, 1)}`;
}

function huVoFrontLayer(l, L) {
    const gear = l.huVoGear;
    const glow = l.trim || HU_VO_GLOW;
    return `${gear.amulet ? `<circle cx="63.6" cy="92" r="5.4" fill="${glow}" opacity=".3"/><path d="M63.6 84 L63.6 88" stroke="${glow}" stroke-width=".7"/><circle cx="63.6" cy="92" r="3.2" fill="#07030f" stroke="${glow}" stroke-width=".9"/>${huVoStar(63.6, 92, 0.9)}` : ''}
        ${gear.ring ? `<ellipse cx="${L - 3}" cy="133" rx="9" ry="3" fill="none" stroke="${glow}" stroke-width=".8" transform="rotate(-18 ${L - 3} 133)"/><circle cx="${L - 11}" cy="135" r="1.3" fill="#ffffff"/>` : ''}
        ${gear.boots ? `<g fill="${glow}"><ellipse cx="42" cy="152" rx="10" ry="2.4" opacity=".35"/><ellipse cx="78" cy="152" rx="10" ry="2.4" opacity=".35"/></g><path d="M34 153 q4 -3 8 0 M70 153 q4 -3 8 0" stroke="#ffffff" stroke-width=".6" fill="none"/>` : ''}`;
}

function robeDefs(l, id) {
    const robe = l.robe;
    return `<defs>
        <linearGradient id="${id}-robe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shadeColor(robe, 0.34)}"/><stop offset=".5" stop-color="${robe}"/><stop offset="1" stop-color="${shadeColor(robe, -0.34)}"/></linearGradient>
        <linearGradient id="${id}-sleeve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shadeColor(robe, 0.22)}"/><stop offset=".6" stop-color="${shadeColor(robe, -0.08)}"/><stop offset="1" stop-color="${shadeColor(robe, 0.5)}"/></linearGradient>
        <linearGradient id="${id}-inner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1e6"/><stop offset="1" stop-color="${shadeColor(robe, 0.66)}"/></linearGradient>
        <linearGradient id="${id}-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shadeColor(l.skin, 0.2)}"/><stop offset="1" stop-color="${shadeColor(l.skin, -0.05)}"/></linearGradient>
        <radialGradient id="${id}-iris"><stop offset="0" stop-color="${shadeColor(l.eyes, 0.2)}"/><stop offset="1" stop-color="${shadeColor(l.eyes, -0.3)}"/></radialGradient>
        <filter id="${id}-ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.1"/></filter>
    </defs>`;
}

/* Ảnh đại diện theo kiểu áo: áo ngắn có quần ủng, tay trần, cà sa, gấu rách, khăn quàng, băng đô, dải lụa bay theo gió */
const AV_SHORT_OUTFITS = { peasant: 1, martial: 1, brawler: 1, assassin: 1, tribal: 1, armor: 1, vault: 1, giant: 1 };
const AV_BARE_OUTFITS = { brawler: 1, tribal: 1, giant: 1 };

function avatarWindLayer(out, L, R, c, bare) {
    if (out === 'dancer') return `<path d="M${L - 2} 62 Q${L - 24} 40 ${L - 12} 20 Q${L + 2} 8 60 10 Q${R} 8 ${R + 18} 28 Q${R + 28} 54 ${R + 20} 86 Q${R + 26} 104 ${R + 34} 112" stroke="${c}" stroke-width="2.2" fill="none" opacity=".85" stroke-linecap="round"/>`;
    if (bare) return '';
    return `<path d="M${L + 2} 50 Q60 41 ${R - 2} 50 Q${R + 14} 68 ${R + 22} 104 Q${R + 27} 124 ${R + 38} 136" stroke="${c}" stroke-width="2.4" fill="none" opacity=".85" stroke-linecap="round"/><path d="M${L + 2} 50 Q${L - 6} 78 ${L - 2} 118" stroke="${c}" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>`;
}

function avatarJaggedHem(id, hem) {
    let d = `M${60 - hem} 146`;
    for (let i = 1; i <= 8; i++) { const x = 60 - hem + (hem * 2) * i / 8; d += ` L${x - hem / 8} ${153 + (i % 2) * 3} L${x} 146`; }
    return `<path d="${d} Z" fill="url(#${id}-robe)" stroke="${INK}" stroke-width=".6"/>`;
}

function avatarKasaya(hem, inkLine) {
    return `<path d="M51.6 45 L57 43 L${60 + hem - 3} 146 L${60 + hem - 15} 150 L53.6 82 Z" fill="#c08a3e" opacity=".92" ${inkLine}/>
        <path d="M56 70 L67 66 M59 96 L72 92 M62 122 L78 118" stroke="${INK}" stroke-width=".6" opacity=".55"/>
        <path d="M52 46 Q56 64 60 66 Q64 64 68 46" stroke="#5a3a1c" stroke-width="2.6" stroke-dasharray="2 1.6" fill="none"/>`;
}

function avatarBareArm(x, side, skin, inkLine) {
    const s = -side;
    return `<path d="M${x + side} 47 Q${x + s * 9} 66 ${x + s * 9} 94 Q${x + s * 10} 116 ${x + s * 6} 128 L${x - s * 1} 127 Q${x - s * 1} 104 ${x + side * 4} 70 Z" fill="${skin}" ${inkLine}/>
        <path d="M${x + s * 9.4} 112 L${x - s * 0.6} 112 M${x + s * 9.6} 117 L${x - s * 0.8} 117" stroke="#a8742c" stroke-width="2"/>
        <circle cx="${x + s * 2.6}" cy="131" r="4.4" fill="${skin}" ${inkLine}/>`;
}

function avatarScarf(c, inkLine) {
    return `<path d="M53 41 Q60 46 67 41 L67.6 45.6 Q60 51 52.4 45.6 Z" fill="${c}" ${inkLine}/>
        <path d="M66 44 Q80 42 94 33 Q86 45 69 49 Z M65.4 46.6 Q79 52 92 49 Q82 56 66.6 50.6 Z" fill="${c}" ${inkLine}/>`;
}

function avatarHeadband(c, inkLine) {
    return `<path d="M49.4 20.6 Q60 16.8 70.6 20.6 L70.6 23.8 Q60 20 49.4 23.8 Z" fill="${c}" ${inkLine}/>
        <path d="M70 21.4 Q81 19 90 12 Q86 21 72 24.6 Z M70 23.2 Q81 27 88 25.6 Q82 30.4 71 25.8 Z" fill="${c}" ${inkLine}/>`;
}

function humanoidSvg(look, opts = {}) {
    const l = { ...defaultLook(), ...look };
    const id = `av${++_svgUid}`;
    const trim = l.trim || '#e6c97a';
    const sash = l.sash || shadeColor(l.robe, -0.4);
    const boots = l.boots || INK;
    const fem = l.body === 'f';
    const sh = fem ? 13.5 : 17, waist = fem ? 7.6 : 10.4, hem = fem ? 27 : 30;
    const L = 60 - sh, R = 60 + sh;
    const inkLine = `stroke="${INK}" stroke-width=".85" stroke-linejoin="round"`;
    const out = l.outfit || 'dao';
    const short = AV_SHORT_OUTFITS[out] ? 114 : 0;
    const bare = AV_BARE_OUTFITS[out];
    const shawl = shadeColor(sash, 0.3);
    const hw = waist + (hem - waist) * 0.55;
    const gear = l.huVoGear;
    const ringed = l.ringRealm != null;
    const tall = l.crown === 'huvo' || gear?.armor || ringed;
    const view = tall ? (opts.bust ? '14 -18 92 121' : '-5 -18 130 178') : (opts.bust ? '22 0 76 101' : '0 0 120 160');
    return `<svg class="avatar ${opts.cls || ''}" viewBox="${view}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opts.title || 'nhân vật'}">
        ${robeDefs(l, id)}
        <defs><clipPath id="${id}-short"><rect x="-40" y="-40" width="200" height="${short + 40}"/></clipPath></defs>
        ${auraLayer(l.aura, id)}
        ${gear?.armor ? huVoWingLayer(trim) : wingLayer(l.wing)}
        ${l.crown === 'huvo' ? huVoHaloLayer(l.crownColor || trim, l.crownStage) : ''}
        ${ringed ? backRingLayer(l.ringRealm, l.ringStage) : ''}
        <ellipse cx="60" cy="153" rx="34" ry="4" fill="#000" opacity=".28"/>
        ${ribbonLayer(l.aura)}
        ${avatarWindLayer(out, L, R, shawl, bare)}
        ${hairBack(l)}
        <g filter="url(#${id}-ink)">
            ${short ? `<path d="M50 ${short - 8} L47.5 147 L57 147 L59 ${short + 4} L61 ${short + 4} L63 147 L72.5 147 L70 ${short - 8} Z" fill="${shadeColor(l.robe, -0.55)}" ${inkLine}/><path d="M47 136 L57.4 136 L57 148 L47.4 148 Z M62.6 136 L73 136 L72.6 148 L63 148 Z" fill="${boots}" ${inkLine}/>` : ''}
            <path d="M46 151 q-6 3 -9 1 q2 -4 9 -5 Z M74 151 q6 3 9 1 q-2 -4 -9 -5 Z" fill="${boots}" ${inkLine}/>
            <g ${short ? `clip-path="url(#${id}-short)"` : ''}>
            <path d="M${L} 47 Q${L - 1} 62 ${60 - waist} 79 Q${60 - hem + 9} 114 ${60 - hem} 147 Q${60 - hem / 2} 154 60 151 Q${60 + hem / 2} 154 ${60 + hem} 147 Q${60 + hem - 9} 114 ${60 + waist} 79 Q${R + 1} 62 ${R} 47 Q60 41 ${L} 47 Z" fill="url(#${id}-robe)" ${inkLine}/>
            <path d="M54 80 Q52 118 47 151 Q60 154.5 73 151 Q68 118 66 80 Z" fill="${out === 'ma' ? '#7a1a24' : `url(#${id}-inner)`}" stroke="${INK}" stroke-width=".5"/>
            <path d="M${60 - hem} 147 Q${60 - hem / 2} 154 47 151 M73 151 Q${60 + hem / 2} 154 ${60 + hem} 147" stroke="${trim}" stroke-width="1.8" fill="none"/>
            <path d="M51 84 Q47 116 41 146 Q48 118 53 86Z M69 84 Q73 116 79 146 Q72 118 67 86Z M57 92 Q56 122 55 148 Q58 122 59 94Z M63 92 Q64 122 65 148 Q62 122 61 94Z" fill="${INK}" opacity=".3"/>
            ${out === 'ma' ? avatarJaggedHem(id, hem) : ''}
            </g>
            ${short ? `<path d="M${60 - hw} ${short} Q60 ${short + 3} ${60 + hw} ${short}" stroke="${trim}" stroke-width="1.8" fill="none"/>` : ''}
            <path d="M54 44 L60 60 L66 44 Q60 42 54 44 Z" fill="#f6f1e6" stroke="${INK}" stroke-width=".4"/>
            <path d="M52.4 44.6 L55.4 43.6 L69.4 76.6 L65.6 78.4 Z" fill="${trim}" stroke="${INK}" stroke-width=".4"/>
            <path d="M67.6 44.6 L64.6 43.6 L56 62 L58.4 64.4 Z" fill="${shadeColor(trim, -0.18)}" stroke="${INK}" stroke-width=".4"/>
            <path d="M${60 - waist - 1} 75.4 Q60 79 ${60 + waist + 1} 75.4 L${60 + waist + 1.4} 81.6 Q60 85 ${60 - waist - 1.4} 81.6 Z" fill="${sash}" ${inkLine}/>
            <path d="M57 83 Q55 96 56.4 108 M59.4 83.4 Q60 98 58.8 112" stroke="${sash}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
            ${out === 'phat' || out === 'kasaya' ? avatarKasaya(hem, inkLine) : ''}
            ${robeMotifLayer(l.motif, trim)}
            ${gear ? huVoRobeLayer(l, L, R, hem) : ''}
            <circle cx="63.6" cy="92" r="2.1" fill="#bff2d2" stroke="${INK}" stroke-width=".4"/><path d="M63.6 84 L63.6 90 M63.6 94 L63.6 101" stroke="#a33" stroke-width=".7"/>
            ${bare ? avatarBareArm(L, 1, l.skin, inkLine) : `<path d="M${L + 1} 47 Q${L - 9} 62 ${L - 12} 96 Q${L - 17} 120 ${L - 11} 131 Q${L - 2} 137 ${L + 7} 121 Q${L + 8} 100 ${L + 7} 68 Z" fill="url(#${id}-sleeve)" ${inkLine}/>
            <path d="M${L - 11} 131 Q${L - 2} 137 ${L + 7} 121" stroke="${trim}" stroke-width="1.9" fill="none"/>
            <path d="M${L - 3} 66 Q${L - 7} 96 ${L - 7} 124 M${L + 2} 72 Q${L + 1} 100 ${L + 1} 124" stroke="${INK}" stroke-width=".6" fill="none" opacity=".35"/>
            <path d="M${L - 4} 131.6 q2 4 4.6 3 q2 -1 1.4 -4.6 Z" fill="${l.skin}" stroke="${INK}" stroke-width=".4"/>`}
        </g>
        ${gear ? huVoFrontLayer(l, L) : ''}
        ${weaponLayer(l.weapon, l.weaponColor || '#c8d4e0')}
        <g filter="url(#${id}-ink)">
            ${bare ? avatarBareArm(R, -1, l.skin, inkLine) : `<path d="M${R - 1} 47 Q${R + 8} 56 ${R + 11} 72 L97 78 Q102 84 99 92 Q99 118 86 128 Q76 124 ${R - 3} 96 Q${R - 6} 80 ${R - 7} 64 Z" fill="url(#${id}-sleeve)" ${inkLine}/>
            <path d="M97 78 Q102 84 99 92" stroke="${trim}" stroke-width="1.9" fill="none"/>
            <path d="M${R + 3} 62 Q${R + 3} 88 86 118 M${R - 2} 72 Q${R - 2} 92 80 112" stroke="${INK}" stroke-width=".6" fill="none" opacity=".35"/>
            <path d="M96.4 80 q3.4 -2.4 5.4 0 q1.4 3 -1.4 5.4 q-3.4 .6 -4.6 -1.6 Z" fill="${l.skin}" stroke="${INK}" stroke-width=".4"/>`}
        </g>
        <path d="M56 36 L56 44 Q60 47 64 44 L64 36 Z" fill="${shadeColor(l.skin, -0.14)}"/><path d="M56 38 Q60 43 64 38 L64 41 Q60 44.4 56 41 Z" fill="${shadeColor(l.skin, -0.34)}" opacity=".5"/>
        <ellipse cx="50.2" cy="27" rx="1.1" ry="2.5" fill="${shadeColor(l.skin, -0.12)}"/><ellipse cx="69.8" cy="27" rx="1.1" ry="2.5" fill="${shadeColor(l.skin, -0.12)}"/>
        <path d="${FACE_SHAPES[l.face || 0]}" fill="url(#${id}-skin)" stroke="${shadeColor(l.skin, -0.4)}" stroke-width=".35"/>
        ${out === 'martial' ? avatarScarf(sash, inkLine) : ''}
        ${faceLayer(l, id)}
        ${hairFront(l)}
        ${out === 'brawler' ? avatarHeadband(sash, inkLine) : ''}
        ${crownLayer(l.crown, l.crownColor || trim, l.crownStage)}
    </svg>`;
}

const MONSTER_DRAW = {
    beast: (a, b, c) => `<ellipse cx="66" cy="96" rx="38" ry="24" fill="${a}"/>
        <rect x="36" y="110" width="9" height="30" rx="4" fill="${b}"/><rect x="50" y="112" width="9" height="28" rx="4" fill="${b}"/>
        <rect x="74" y="112" width="9" height="28" rx="4" fill="${b}"/><rect x="90" y="110" width="9" height="30" rx="4" fill="${b}"/>
        <path d="M104 92 Q118 82 114 66 Q108 80 98 84 Z" fill="${b}"/>
        <path d="M46 88 Q18 92 16 70 Q16 50 36 48 L34 34 L46 46 L58 34 L58 50 Q68 58 62 76 Z" fill="${a}"/>
        <path d="M18 76 L30 72 L28 82 Z" fill="#fff"/><circle cx="34" cy="62" r="4" fill="${c}"/>`,
    demon: (a, b, c) => `<path d="M38 150 L40 86 Q60 70 80 86 L82 150 Z" fill="${a}"/>
        <path d="M40 90 Q4 66 8 26 Q24 56 46 66 Z" fill="${b}"/><path d="M80 90 Q116 66 112 26 Q96 56 74 66 Z" fill="${b}"/>
        <path d="M36 36 Q22 16 34 6 Q36 24 48 30 Z" fill="${c}"/><path d="M84 36 Q98 16 86 6 Q84 24 72 30 Z" fill="${c}"/>
        <path d="M34 48 Q34 24 60 24 Q86 24 86 48 Q86 74 60 76 Q34 74 34 48 Z" fill="${a}"/>
        <path d="M44 46 L56 52 L44 54 Z" fill="${c}"/><path d="M76 46 L64 52 L76 54 Z" fill="${c}"/>
        <path d="M48 62 Q60 72 72 62 L68 66 L64 62 L60 67 L56 62 L52 66 Z" fill="#fff"/>
        <path d="M30 100 Q18 112 22 128 L34 118 Z" fill="${b}"/><path d="M90 100 Q102 112 98 128 L86 118 Z" fill="${b}"/>`,
    spirit: (a, b, c) => `<path d="M26 150 Q18 120 24 84 Q28 26 60 22 Q92 26 96 84 Q102 120 94 150 L82 136 L70 150 L60 138 L50 150 L38 136 Z" fill="${a}" opacity=".85"/>
        <path d="M60 22 Q44 44 52 70 Q60 48 60 22 Z" fill="${b}" opacity=".7"/>
        <ellipse cx="46" cy="66" rx="7" ry="11" fill="${c}"/><ellipse cx="74" cy="66" rx="7" ry="11" fill="${c}"/>
        <ellipse cx="60" cy="96" rx="9" ry="14" fill="#0006"/>`,
    golem: (a, b, c) => `<path d="M28 150 L34 110 L24 74 L44 58 L76 58 L96 74 L86 110 L92 150 L66 150 L60 122 L54 150 Z" fill="${a}" stroke="${b}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M8 86 L26 72 L34 110 L16 124 Z" fill="${b}"/><path d="M112 86 L94 72 L86 110 L104 124 Z" fill="${b}"/>
        <rect x="42" y="26" width="36" height="32" rx="4" fill="${a}" stroke="${b}" stroke-width="3"/>
        <rect x="48" y="38" width="9" height="6" fill="${c}"/><rect x="63" y="38" width="9" height="6" fill="${c}"/>
        <path d="M60 76 L52 92 L62 96 L54 112" stroke="${c}" stroke-width="3" fill="none"/>`,
    dragon: (a, b, c) => `<path d="M14 142 Q44 120 30 96 Q16 72 46 62 Q80 54 72 34 Q66 18 86 12 Q112 18 106 42 Q102 62 78 72 Q54 80 66 100 Q82 128 42 148 Z" fill="${a}" stroke="${b}" stroke-width="3"/>
        <path d="M86 12 L82 0 L96 8 L104 0 L102 16 Z" fill="${c}"/><circle cx="94" cy="28" r="4" fill="${c}"/>
        <path d="M104 40 Q118 44 116 54 L102 48 Z" fill="${b}"/><path d="M30 96 L18 90M46 62 L38 50M72 72 L82 84" stroke="${c}" stroke-width="3"/>`,
    chaos: (a, b, c) => `<path d="M60 14 Q104 18 106 66 Q108 112 60 112 Q12 112 14 66 Q16 18 60 14 Z" fill="${a}"/>
        <path d="M24 100 Q10 124 28 150 Q30 124 40 108Z M50 110 Q44 136 56 156 Q60 134 62 112Z M72 108 Q78 136 92 150 Q92 124 84 102Z M92 90 Q116 106 112 136 Q104 116 86 104Z" fill="${b}"/>
        <circle cx="60" cy="56" r="22" fill="#fff"/><circle cx="60" cy="56" r="12" fill="${c}"/><circle cx="60" cy="56" r="5" fill="#000"/>
        <circle cx="30" cy="42" r="7" fill="#fff"/><circle cx="30" cy="42" r="3" fill="${c}"/>
        <circle cx="92" cy="40" r="6" fill="#fff"/><circle cx="92" cy="40" r="3" fill="${c}"/>
        <circle cx="86" cy="84" r="5" fill="#fff"/><circle cx="86" cy="84" r="2.5" fill="${c}"/>`
};

function monsterSvg(kind, realm = 0, title = '') {
    const pal = worldTierOfRealm(realm).palette;
    const draw = MONSTER_DRAW[kind] || MONSTER_DRAW.beast;
    return `<svg class="avatar" viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}">
        <ellipse cx="60" cy="152" rx="34" ry="6" fill="#000" opacity=".3"/>
        ${draw(pal[1], pal[0], pal[2])}
    </svg>`;
}

function realmAuraColor(realm) {
    let color = null;
    REALM_AURA.forEach(a => { if (realm >= a.from) color = a.color; });
    return color;
}

/* Áo quần mang màu phẩm chất của món đang mặc, viền theo thế giới của món đó */
const GEAR_FABRIC_SHADE = -0.12;
const WORLD_TRIMS = { pham: '#e6c97a', tien: '#7fd4ff', thanh: '#ff9d4d', thien: '#d9b8ff', hondon: '#5fe6e6', hongmong: '#ffb3e6', chungnguyen: '#111111', huvo: '#b388ff' };

/* NPC chưa chọn y phục thì mặc theo chức danh: tăng nhân cà sa, thợ rèn áo cộc cầm búa, trưởng lão triều phục đội quan,
   sư tỷ tiên tử lụa mỏng, đệ tử võ phục, dân làng áo vải nón lá. Thần thánh có hào quang, hình dạng riêng giữ nguyên */
const NPC_DRESS = [
    { re: /ma quân|ma tổ|ma vương|ma đầu|ma uyên|phản đồ|tâm ma|tà tu/i, outfit: 'ma' },
    { re: /phật|bồ tát|la hán|tôn giả|hòa thượng|thiền sư|sư thầy|ni cô|tăng|linh sơn/i, name: true, outfit: 'phat', weapon: 'khakkhara', weaponColor: '#d9b45a' },
    { re: /hồn|tàn ảnh|linh của/i, outfit: 'wraith' },
    { re: /đại vu/i, outfit: 'tribal' },
    { re: /thợ/i, outfit: 'brawler', weapon: 'hammer', weaponColor: '#8a8f98', smith: true },
    { re: /thống lĩnh|nguyên soái|đại tướng|thiên vương|thiên tướng|giám binh|chân quân|đại thần|đấu nô/i, outfit: 'armor' },
    { re: /chưởng môn|chưởng giáo|trưởng lão|chân nhân|tinh quân|tông chủ|giáo chủ|đạo nhân|lão tổ|thái thượng|tiên đế|yêu đế|hoàng|thánh mẫu|quốc sư|diêm la|bá hầu|môn chủ|sứ giả/i, elder: true },
    { re: /chưởng quỹ|thương hội|nhà cái|bán đồ|đại phu|ngỗ tác|thư sinh|các chủ|chủ hắc thị|sách/i, outfit: 'scholar' },
    { re: /tỷ|muội|tiên tử|thánh nữ|nương|cô nương|tiểu thư|hậu|tiên cô|nữ/i, fem: true, outfit: 'dancer' },
    { re: /đệ tử|thân truyền|ngoại môn|sư huynh|sư đệ|thiên kiêu|kiếm|hộ pháp|tướng|thủ vệ|giữ cửa|binh|lính|hiệp/i, outfit: 'martial', vary: true },
    { re: /dân|tiểu nhị|thôn|lý trưởng|cô bé|nông|tiều|lái đò|chủ quán|tiên nô|quét|giữ mộ|trồng|người|kẻ|lão|bà|thúc|khách|tị nạn|trông coi|giữ lò/i, outfit: 'peasant', vary: true }
];

/* Người cùng chức danh ở các nơi khác nhau: băm theo tên để đổi binh khí, nón, đai, kiểu áo cho khỏi giống nhau */
const NPC_SASHES = ['#8c3a3a', '#3f6f9e', '#3e7d5a', '#b5832e', '#55524a', '#6b4a8f', '#2b2b35', '#c9a24a'];
const NPC_MARTIAL_GEAR = [['sword', '#c8d4e0'], ['spear', '#c8d4e0'], ['staff', '#9ad0b0'], [null], ['sword', '#9fc6e8'], ['halberd', '#c8d4e0'], ['fan', '#e8e4d8'], [null]];
const NPC_FOLK_GEAR = [[null], ['rake', '#8a7a55'], ['staff', '#c9a86a'], ['lantern', '#ffb347'], [null], ['axe', '#9aa6b4']];
const NPC_SMITH_HAIR = [5, 4, 0, 6, 2];
const NPC_SMITH_HAIRCOL = ['#c9c9d6', '#1b1b22', '#5a3a22', '#8a8a8a'];
const NPC_SMITH_ROBES = ['#55524a', '#6a4a30', '#3a3a40', '#7a3a2a', '#4a5a4a'];
function npcHash(text) {
    let h = 2166136261;
    for (const ch of `${text}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
}

function npcVariant(npc, rule, fem) {
    const h = npcHash(npc.name);
    const d = { outfit: rule.outfit, sash: NPC_SASHES[h % NPC_SASHES.length] };
    if (rule.outfit === 'martial') {
        if ((h >>> 3) % 5 < 2) d.outfit = fem ? 'dancer' : 'dao';
        const [weapon, weaponColor] = NPC_MARTIAL_GEAR[(h >>> 6) % NPC_MARTIAL_GEAR.length];
        Object.assign(d, { weapon, weaponColor });
    } else {
        d.straw = (h >>> 3) % 5 < 3;
        const [weapon, weaponColor] = NPC_FOLK_GEAR[(h >>> 6) % NPC_FOLK_GEAR.length];
        Object.assign(d, { weapon, weaponColor });
    }
    return d;
}

function npcDressFor(npc) {
    const look = npc && npc.look;
    if (!look || look.outfit || look.special || look.race || look.huVoGear) return null;
    if ((look.props || []).some(p => p === 'armor' || p === 'kasaya')) return null;
    const title = `${npc.title || ''}`;
    const fem = look.body === 'f';
    for (const rule of NPC_DRESS) {
        if (!rule.re.test(title) && !(rule.name && rule.re.test(npc.name || ''))) continue;
        if (rule.outfit !== 'ma' && rule.outfit !== 'phat' && (look.crown === 'halo' || look.crown === 'wheel')) return null;
        if (rule.fem && !fem) continue;
        if (rule.elder) return { outfit: fem ? 'scholar' : look.crown || look.beard ? 'court' : 'scholar', crown: look.crown || (fem ? null : 'guan'), weapon: look.weapon ? null : fem ? null : 'whisk', weaponColor: '#efe8da' };
        if (rule.smith && look.hairStyle === 5 && look.robe === '#55524a') {
            const h = npcHash(npc.name);
            return { outfit: 'brawler', weapon: look.weapon ? null : rule.weapon, weaponColor: rule.weaponColor, sash: NPC_SASHES[h % NPC_SASHES.length],
                look: { hairStyle: NPC_SMITH_HAIR[(h >>> 3) % NPC_SMITH_HAIR.length], hair: NPC_SMITH_HAIRCOL[(h >>> 6) % NPC_SMITH_HAIRCOL.length], robe: NPC_SMITH_ROBES[(h >>> 9) % NPC_SMITH_ROBES.length], beard: (h >>> 12) % 3 !== 0 } };
        }
        if (rule.vary) { const v = npcVariant(npc, rule, fem); if (look.weapon) delete v.weapon; return v; }
        return { outfit: rule.outfit, weapon: look.weapon || !rule.weapon ? null : rule.weapon, weaponColor: rule.weaponColor };
    }
    return null;
}

function dressNpcs() {
    if (typeof NPCS !== 'object') return;
    Object.values(NPCS).forEach(npc => {
        const d = npcDressFor(npc);
        if (!d) return;
        npc.look.outfit = d.outfit;
        if (d.crown && !npc.look.crown) npc.look.crown = d.crown;
        if (d.weapon) Object.assign(npc.look, { weapon: d.weapon, weaponColor: d.weaponColor });
        if (d.look) Object.assign(npc.look, d.look);
        if (d.sash && !npc.look.sash) npc.look.sash = d.sash;
        if (d.straw === false) npc.look.straw = false;
    });
}
/* Ảnh toàn thân vẽ sẵn cho bản đồ: tên ảnh chân dung + _full */
function spriteArtKey(keys) {
    const art = typeof PORTRAIT_ART === 'object' ? PORTRAIT_ART : {};
    return keys.map(k => k && `${k}_full`).find(k => k && art[k]) || null;
}

function npcSprites() {
    if (typeof NPCS !== 'object') return;
    Object.entries(NPCS).forEach(([key, npc]) => {
        const look = npc.look;
        if (!look || look.sprite) return;
        const outfit = look.outfit || (typeof ActionPainter === 'object' ? ActionPainter.resolve(look).outfit : null);
        const sprite = spriteArtKey([`npc_${key}`, ...(outfit ? genderPair(`group_${outfit}`, look.body === 'f') : [])]);
        if (sprite) look.sprite = sprite;
    });
}
if (typeof window.addEventListener === 'function') window.addEventListener('load', () => { dressNpcs(); npcSprites(); });

function playerLook() {
    const look = { ...defaultLook(), ...(state.look || {}) };
    look.aura = realmAuraColor(state.realmIndex || 0);
    const armor = (typeof equippedInSlot === 'function') ? equippedInSlot('armor') : null;
    const weapon = (typeof equippedInSlot === 'function') ? equippedInSlot('weapon') : null;
    const helm = (typeof equippedInSlot === 'function') ? equippedInSlot('helm') : null;
    const boots = (typeof equippedInSlot === 'function') ? equippedInSlot('boots') : null;
    const amulet = (typeof equippedInSlot === 'function') ? equippedInSlot('amulet') : null;
    const fabric = item => shadeColor(GEAR_QUALITIES[item.quality || 0].color, GEAR_FABRIC_SHADE);
    if (armor) {
        look.robe = fabric(armor);
        const tier = gearGateTier(armor);
        look.trim = tier?.color || WORLD_TRIMS[worldTierOfRealm(Math.max(armor.reqRealm || 0, gearSeriesRealm(armor))).id];
        look.motif = tier?.motif;
    }
    if (boots) look.boots = fabric(boots);
    if (amulet) look.sash = fabric(amulet);
    if (weapon) {
        look.weapon = 'sword';
        look.weaponColor = GEAR_QUALITIES[weapon.quality || 0].color;
    }
    if (helm) {
        look.crown = (helm.reqRealm || 0) >= 16 ? 'halo' : 'guan';
        look.crownColor = GEAR_QUALITIES[helm.quality || 0].color;
    }
    look.ringRealm = state.realmIndex || 0;
    look.ringStage = look.ringRealm === REALM_COUNT - 1 ? state.realmStage || 0 : 0;
    if ((state.realmIndex || 0) >= 9) look.wing = shadeColor(look.aura || '#ffffff', 0.2);
    if (armor?.huVo) Object.assign(look, { robe: HU_VO_VOID, trim: HU_VO_GLOW, sash: '#0d0520', motif: 'huvo' });
    if (boots?.huVo) look.boots = '#120726';
    if (weapon?.huVo) Object.assign(look, { weapon: 'huvo', weaponColor: HU_VO_GLOW });
    if (helm?.huVo) {
        look.crown = 'huvo';
        look.crownColor = HU_VO_GLOW;
        look.crownStage = look.ringStage;
    }
    if (typeof gearStyleOf === 'function') {
        if (armor) look.outfit = gearStyleOf(armor);
        if (helm) look.helmStyle = gearStyleOf(helm);
        if (boots) look.bootStyle = gearStyleOf(boots);
        if (amulet) look.amuletStyle = gearStyleOf(amulet);
    }
    if (!armor && typeof pathOutfit === 'function') look.outfit = pathOutfit();
    if (!amulet && typeof pathAccent === 'function') look.sash = pathAccent() || look.sash;
    look.parasol = false;
    if (armor?.huVo) look.outfit = 'huvo';
    const ring = (typeof equippedInSlot === 'function') ? equippedInSlot('ring') : null;
    if ([armor, weapon, helm, boots, amulet, ring].some(it => it?.huVo)) {
        look.huVoGear = { armor: !!armor?.huVo, boots: !!boots?.huVo, amulet: !!amulet?.huVo, ring: !!ring?.huVo };
    }
    const sprite = spriteArtKey(genderPair(`player_${state.daoPath || state.startPath || 'kiem'}`, look.body === 'f'));
    if (sprite) look.sprite = sprite;
    return look;
}

/* Chân dung anime vẽ sẵn (assets/portraits, liệt kê bởi scripts/buildPortraits.js): có ảnh thì dùng ảnh, không thì vẽ SVG như cũ */
function portraitArt(keys, title) {
    const art = typeof PORTRAIT_ART === 'object' ? PORTRAIT_ART : {};
    const hit = keys.find(k => k && art[k]);
    if (!hit) return null;
    const alt = `${title || ''}`.replace(/[<>"&]/g, '');
    return `<img class="portrait-art" src="assets/portraits/${encodeURIComponent(art[hit])}" alt="${alt}" draggable="false">`;
}

function genderPair(base, fem) {
    return fem ? [`${base}_f`, `${base}_m`] : [`${base}_m`, `${base}_f`];
}

function playerAvatarSvg(bust = false) {
    if (bust) {
        const path = state.daoPath || state.startPath || 'kiem';
        const art = portraitArt(genderPair(`player_${path}`, state.look?.body === 'f'), state.name);
        if (art) return art;
    }
    return humanoidSvg(playerLook(), { title: state.name || 'Tu sĩ', bust });
}

function enemyAvatarSvg(enemy) {
    if (enemy.isPvP) return humanoidSvg(enemy.look || defaultLook(), { title: enemy.name });
    if (enemy.look) return humanoidSvg({ ringRealm: enemy.shownRealm ?? enemy.realmIndex, ringStage: enemy.realmStage, ...enemy.look }, { title: enemy.name });
    if (enemy.kind && MONSTER_DRAW[enemy.kind]) return monsterSvg(enemy.kind, enemy.realmIndex || 0, enemy.name);
    const pal = worldTierOfRealm(enemy.realmIndex || 0).palette;
    return humanoidSvg({ robe: pal[1], trim: pal[2], hair: '#1b1b22', hairStyle: 4, weapon: 'sword' }, { title: enemy.name });
}

function npcAvatarSvg(npc) {
    if (npc.kind && MONSTER_DRAW[npc.kind]) return monsterSvg(npc.kind, npc.realm || 0, npc.name);
    const key = typeof NPCS === 'object' ? Object.keys(NPCS).find(k => NPCS[k] === npc) : null;
    const look = npc.look || {};
    const outfit = look.outfit || (typeof ActionPainter === 'object' && npc.look ? ActionPainter.resolve(npc.look).outfit : null);
    const art = portraitArt([key && `npc_${key}`, ...(outfit ? genderPair(`group_${outfit}`, look.body === 'f') : [])], npc.name);
    if (art) return art;
    return humanoidSvg(npc.look || defaultLook(), { title: npc.name, bust: true });
}

/* --------- tạo nhân vật --------- */
const LOOK_INDEXED = ['hairStyle', 'face', 'eyeShape', 'brow', 'beard'];

function lookChips(key, values, current, labelOf) {
    return values.map((v, i) => {
        const value = typeof v === 'object' ? v.id : (LOOK_INDEXED.includes(key) ? i : v);
        const active = value === current ? 'active' : '';
        const isColor = typeof v === 'string' && v[0] === '#';
        return isColor
            ? `<button type="button" class="look-swatch ${active}" style="background:${v}" aria-label="${labelOf} ${i + 1}" onclick="setLook('${key}','${v}')"></button>`
            : `<button type="button" class="look-chip ${active}" onclick="setLook('${key}',${typeof value === 'number' ? value : `'${value}'`})">${typeof v === 'object' ? v.label : v}</button>`;
    }).join('');
}

function characterCreatorHTML() {
    const l = { ...defaultLook(), ...(state.look || {}) };
    return `<div class="creator">
        <div class="creator-preview">${humanoidSvg({ ...l, weapon: 'sword' }, { title: 'Xem trước', bust: true })}</div>
        <div class="creator-options">
            <div class="look-row"><span>Thân hình</span><div>${lookChips('body', LOOK_OPTIONS.body, l.body, 'Thân hình')}</div></div>
            <div class="look-row"><span>Kiểu tóc</span><div>${lookChips('hairStyle', LOOK_OPTIONS.hairStyle, l.hairStyle, 'Kiểu tóc')}</div></div>
            <div class="look-row"><span>Khuôn mặt</span><div>${lookChips('face', LOOK_OPTIONS.face, l.face, 'Khuôn mặt')}</div></div>
            <div class="look-row"><span>Mắt</span><div>${lookChips('eyeShape', LOOK_OPTIONS.eyeShape, l.eyeShape, 'Mắt')}</div></div>
            <div class="look-row"><span>Lông mày</span><div>${lookChips('brow', LOOK_OPTIONS.brow, l.brow ?? (l.body === 'f' ? 1 : 0), 'Lông mày')}</div></div>
            <div class="look-row"><span>Râu</span><div>${lookChips('beard', LOOK_OPTIONS.beard, l.beard || 0, 'Râu')}</div></div>
            <div class="look-row"><span>Màu tóc</span><div>${lookChips('hair', LOOK_OPTIONS.hair, l.hair, 'Màu tóc')}</div></div>
            <div class="look-row"><span>Màu da</span><div>${lookChips('skin', LOOK_OPTIONS.skin, l.skin, 'Màu da')}</div></div>
            <div class="look-row"><span>Màu mắt</span><div>${lookChips('eyes', LOOK_OPTIONS.eyes, l.eyes, 'Màu mắt')}</div></div>
            <div class="look-row"><span>Đạo bào</span><div>${lookChips('robe', LOOK_OPTIONS.robe, l.robe, 'Đạo bào')}</div></div>
        </div>
    </div>`;
}

function renderRacePicker() {
    state.race = state.race || 'nhan';
    const cards = Object.entries(RACES).map(([id, race]) => `<button type="button" class="race-card ${state.race === id ? 'active' : ''}" onclick="setRace('${id}')">
        <b>${race.icon} ${race.name}</b><span class="small">${race.desc}</span>
    </button>`).join('');
    const paths = pathsOfRace(state.race);
    if (!paths.includes(state.startPath)) state.startPath = paths[0];
    const pathCards = paths.map(id => `<button type="button" class="race-card ${state.startPath === id ? 'active' : ''}" onclick="setStartPath('${id}')">
        <b>${DAO_PATHS[id].icon} ${DAO_PATHS[id].name}</b><span class="small">Hành ${DAO_PATHS[id].hanh}. ${DAO_PATHS[id].desc}</span>
    </button>`).join('');
    document.getElementById('raceHost').innerHTML = `<div class="race-grid">${cards}</div><div class="race-grid path-grid">${pathCards}</div>`;
}

function setRace(id) {
    state.race = id;
    renderRacePicker();
}

function setStartPath(id) {
    state.startPath = id;
    renderRacePicker();
}

let _creatorHost = null;

function renderCharacterCreator(host) {
    _creatorHost = host;
    if (host) host.innerHTML = characterCreatorHTML();
}

function setLook(key, value) {
    state.look = { ...defaultLook(), ...(state.look || {}), [key]: value };
    renderCharacterCreator(_creatorHost);
    if (document.getElementById('appearancePanel')) renderAll();
}

function openLookModal() {
    let modal = document.getElementById('lookModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'lookModal';
        modal.className = 'world-modal';
        modal.innerHTML = `<div class="world-modal-box">
            <div class="world-modal-head"><b>Ngoại hình</b><button aria-label="Đóng" onclick="document.getElementById('lookModal').style.display='none'">✕</button></div>
            <div id="lookModalBody"></div></div>`;
        document.body.appendChild(modal);
    }
    renderCharacterCreator(document.getElementById('lookModalBody'));
    modal.style.display = 'flex';
}

if (typeof window !== 'undefined') Object.assign(window, { setLook, openLookModal, setRace, setStartPath });
