/* ===========================================================
   SCENERY: mặt đất vẽ tay và bố cục cảnh theo từng vùng.
   - Quần xã (biome) quyết định nền, đường, cây đá và màu minimap.
   - sceneryCompose xếp nhà, cổng, ao, vườn thuốc, khóm cây quanh quảng trường. Vật có va chạm trả về cho sceneDecor,
     vật phẳng (không va chạm) nằm trong layout.flats.
   - SceneryGround nướng mọi thứ đứng yên trên mặt đất vào từng ô canvas rồi giữ lại: cảnh dày mà mỗi khung hình chỉ dán ảnh.
   Ảnh chưa tải thì draw() trả false, ActionField quay về nét vẽ thủ tục cũ.
=========================================================== */
const SCENERY_CELL = 512;
/* Theo mức đồ họa (quality.js). bits: tỉ lệ hạt bay; mb: trần bộ nhớ ô đất; ahead: cách mấy khung nướng trước một ô; light: ảnh nền nhỏ hơn, bỏ sương và bóng mây */
const SCENERY_QUALITY = {
    cao: { bits: 1, mist: 5, cloud: 4, ripple: true, mb: 170, sprites: 220, ahead: 2, map: 2.2, light: false },
    vua: { bits: 0.55, mist: 2, cloud: 2, ripple: true, mb: 90, sprites: 140, ahead: 3, map: 1.7, light: false },
    thap: { bits: 0.25, mist: 0, cloud: 0, ripple: false, mb: 28, sprites: 80, ahead: 6, map: 1.2, light: true }
};
function sceneryQuality() { return SCENERY_QUALITY[typeof GameQuality !== 'undefined' ? GameQuality.level() : 'cao'] || SCENERY_QUALITY.cao; }
const SCENERY_BUSY = 24;
const SCENERY_TAU = Math.PI * 2;

/* Quần xã. ramp: đổi sắc ảnh nền theo độ sáng (tối -> sáng); *F: bộ lọc màu cho cây, bụi, đá, nhà; focal: vật tâm điểm vùng hoang */
const SCENERY_BASE = {
    ground: 'grass', road: 'dirt', water: 'water', ink: '50,42,26', light: '226,220,140', dark: '84,104,44', tuft: ['96,116,48', '142,150,70'], bush: ['86,112,48', '116,140,62', '156,170,86'],
    rock: ['#9b978a', '#bdb8a8', '#77736a'], cap: '#8d9a52', petals: ['#f4efe0', '#e8c65a', '#d98a9a', '#b7a3d6'], patch: 0.55, mortar: '#a3976f', curb: '#c9bfa5',
    wildKinds: [['crag', 0.5], ['pine', 0.7], ['willow', 0.8], ['bamboo', 0.88], ['log', 0.94], ['shrub', 1]], focal: { kind: 'spirittree', w: 400, r: 34 },
    mini: { ground: '#9ba257', road: '#c9a877', stone: '#c3b99f', tree: '#5f7a35', rock: '#8c887c', water: '#5f9f9c' },
    air: { sun: '255,226,150', sunA: 0.13, shade: '30,44,52', shadeA: 0.2, cloud: '40,62,40', bits: 'petal', n: 26, colors: ['#f3c3cf', '#f7dfe2', '#e8d8a0', '#b9c77a'] }
};
const sceneryMix = (over, base = SCENERY_BASE) => ({ ...base, ...over, mini: { ...base.mini, ...over.mini }, air: { ...base.air, ...over.air } });
const SCENERY_BIOMES = {
    meadow: SCENERY_BASE,
    forest: sceneryMix({
        groundRamp: ['#33451f', '#6f8a3c', '#a3b05a'], light: '176,190,96', dark: '40,62,30', tuft: ['66,92,40', '118,138,58'], plantF: 'saturate(1.1) brightness(.9)', wildKinds: [['crag', 0.5], ['pine', 0.72], ['bamboo', 0.84], ['willow', 0.92], ['fern', 1]],
        focal: { kind: 'willow', w: 430, r: 36, v: 1 }, mini: { ground: '#6d8240', tree: '#3f5c26' }, air: { sun: '236,232,140', sunA: 0.16, shade: '14,36,30', shadeA: 0.34, bits: 'firefly', n: 26, colors: ['#eaf58a', '#c8f0a0'], mist: '188,214,170' }
    }),
    peach: sceneryMix({
        groundRamp: ['#6c7a3c', '#a5ae5c', '#d3d092'], petals: ['#f6c9d4', '#f2a5ba', '#fbeef0'], wildKinds: [['crag', 0.5], ['plum', 0.8], ['willow', 0.88], ['shrub', 1]], shrub: 3,
        focal: { kind: 'plum', w: 400, r: 36 }, mini: { ground: '#aab068', tree: '#d98ba4' }, air: { sunA: 0.17, sun: '255,222,206', bits: 'petal', n: 60, colors: ['#f6b9c8', '#fbdde4', '#ef98b0'] }
    }),
    wither: sceneryMix({
        groundRamp: ['#6e5a30', '#a98d4e', '#d6bd7e'], light: '236,214,140', dark: '110,84,44', tuft: ['128,104,50', '184,158,84'], plantF: 'sepia(.75) saturate(1.25) hue-rotate(-14deg)', bushF: 'sepia(.8) saturate(1.1) hue-rotate(-10deg)', bare: true,
        wildKinds: [['crag', 0.5], ['deadtree', 0.78], ['pine', 0.88], ['log', 0.94], ['shrub', 1]], focal: { kind: 'deadtree', w: 400, r: 40 }, mini: { ground: '#b39a5a', road: '#d8bd88', tree: '#7d6432' },
        air: { sun: '255,206,120', sunA: 0.2, shade: '58,36,24', shadeA: 0.26, bits: 'petal', n: 34, colors: ['#d99a3c', '#c2702e', '#e8c268'], mist: '222,198,150' }
    }),
    snow: sceneryMix({
        ground: 'snow', road: 'snowpath', water: 'ice', ink: '46,58,84', light: '255,255,255', dark: '150,176,206', tuft: ['150,166,178', '186,198,206'], bush: ['132,156,166', '184,204,214', '240,246,250'], bushF: 'saturate(.22) brightness(1.5) hue-rotate(70deg)',
        rock: ['#8f98a4', '#b4bcc6', '#6c7684'], cap: '#f4f8fb', petals: ['#dff1fa', '#a9d3ea'], patch: 0.4, snowy: true, mortar: '#aeb6bf', curb: '#d5dce3', flagF: ['#5f6b7c', '#aab5c2', '#e6ecf2'], plantF: 'saturate(.35) brightness(1.2)',
        wildKinds: [['snowrock', 0.42], ['crystal', 0.5], ['snowpine', 0.84], ['icetree', 0.95], ['crystal', 1]], focal: { kind: 'icefall', w: 340, r: 78, foot: 40, blocks: [[-84, 8, 46], [84, 8, 46]] }, throne: '',
        mini: { ground: '#dde6ee', road: '#b4bec9', stone: '#c5cbd2', tree: '#6f8c8e', rock: '#8b95a3', water: '#a4d0e4' }, air: { sun: '255,250,236', sunA: 0.2, shade: '40,72,132', shadeA: 0.26, cloud: '92,124,170', bits: 'snow', n: 90, mist: '226,238,250' }
    }),
    ash: sceneryMix({
        ground: 'ash', groundRamp: ['#2c2524', '#54463f', '#7d6a5c'], roadRamp: ['#4a3a32', '#8a6f5a', '#b59377'], waterRamp: ['#8a1d08', '#ea6a1c', '#ffd35a'], lava: true, ink: '26,18,16', light: '176,112,72', dark: '30,22,22', tuft: ['70,56,48', '140,96,62'], bush: ['66,54,50', '92,72,60', '130,92,64'],
        bushF: 'sepia(.9) saturate(.8) brightness(.55)', plantF: 'sepia(.5) brightness(.6)', rock: ['#5c5250', '#857469', '#383130'], cap: '#a5633c', petals: ['#e8803a'], patch: 0.5, bare: true, mortar: '#4c4038', curb: '#8a7a6c', flagF: ['#2e2726', '#6a5c54', '#a08c7c'],
        wildKinds: [['basalt', 0.5], ['deadtree', 0.82], ['basalt', 1]], treeF: 'brightness(.55) saturate(.7)', focal: { kind: 'icefall', w: 340, r: 78, foot: 40, blocks: [[-84, 8, 46], [84, 8, 46]], f: 'hue-rotate(178deg) saturate(2.6) brightness(.72) contrast(1.15)' }, throne: 'hue-rotate(190deg) saturate(2.4) brightness(.72)', glow: '255,120,40',
        mini: { ground: '#5d504a', road: '#94775f', stone: '#8d8178', tree: '#33291f', rock: '#38302e', water: '#f0762c' }, air: { sun: '255,150,84', sunA: 0.2, shade: '40,12,14', shadeA: 0.36, cloud: '20,12,12', bits: 'ember', n: 44, mist: '90,64,58' }
    }),
    sand: sceneryMix({
        ground: 'dirt', groundRamp: ['#a37c48', '#d3ac70', '#efd6a2'], roadRamp: ['#b08d5a', '#e4c691', '#fbe9c4'], ink: '74,52,30', light: '250,232,186', dark: '160,122,72', tuft: ['138,128,70', '176,162,96'], bush: ['124,122,66', '152,148,84', '186,176,112'], bushF: 'sepia(.55) saturate(.9) brightness(1.05)',
        rock: ['#b59468', '#dcc092', '#86683f'], cap: '#e6d0a0', petals: ['#e8d9a8'], patch: 0.3, bare: true, flagF: ['#7c5f38', '#c4a273', '#efdcb4'], mortar: '#a8824e', curb: '#dcc496', plantF: 'sepia(.6) saturate(.9)',
        wildKinds: [['sandrock', 0.5], ['deadtree', 0.7], ['shrub', 0.85], ['sandrock', 1]], treeF: 'sepia(.3) brightness(1.15)', focal: { kind: 'sandrock', w: 330, r: 88, foot: 26 },
        mini: { ground: '#d2b07a', road: '#e8d0a0', stone: '#d8c49c', tree: '#8a8248', rock: '#9c7c50', water: '#5f9f9c' }, air: { sun: '255,226,160', sunA: 0.24, shade: '92,60,40', shadeA: 0.18, cloud: '96,66,36', bits: 'dust', n: 34, mist: '232,206,156' }
    }),
    swamp: sceneryMix({
        groundRamp: ['#26331f', '#56663a', '#8d9660'], roadRamp: ['#3f3524', '#6f5e40', '#978662'], lily: true, waterRamp: ['#16301f', '#476b3e', '#93a862'], light: '150,164,96', dark: '26,38,24', tuft: ['58,76,40', '110,126,60'], plantF: 'saturate(.75) brightness(.78)', bushF: 'saturate(.8) brightness(.75)', rockF: 'brightness(.75) saturate(.9)',
        wildKinds: [['crag', 0.45], ['willow', 0.68], ['deadtree', 0.86], ['fern', 1]], focal: { kind: 'deadtree', w: 420, r: 40 }, mini: { ground: '#5c6a3e', road: '#83724e', tree: '#38492a', water: '#4a6f44' },
        air: { sun: '196,220,150', sunA: 0.12, shade: '10,24,22', shadeA: 0.42, bits: 'firefly', n: 24, colors: ['#b8f07a', '#e4ff9a'], mist: '150,176,140' }
    }),
    jade: sceneryMix({
        groundRamp: ['#5d9484', '#9cc8ae', '#dcecd0'], roadRamp: ['#a59c88', '#dad2bf', '#fbf7ea'], lily: true, waterRamp: ['#2f7f96', '#7cc6cc', '#dff6ee'], ink: '38,58,64', light: '240,250,226', dark: '92,150,136', tuft: ['84,142,116', '160,204,160'], plantF: 'hue-rotate(34deg) saturate(.8) brightness(1.12)', bushF: 'hue-rotate(40deg) saturate(.75) brightness(1.15)', buildF: 'hue-rotate(-14deg) saturate(1.15) brightness(1.12)',
        rockF: 'hue-rotate(80deg) brightness(1.14) saturate(.8)', rock: ['#9fb0ae', '#d3dedA', '#73898c'], cap: '#8cc0a0', petals: ['#ffffff', '#f3cfe0', '#cfe3ff', '#ffe9a8'], flagF: ['#68808a', '#c3d2d0', '#f8fbf4'], mortar: '#a9bcb8', curb: '#e6ece4',
        wildKinds: [['crag', 0.5], ['pine', 0.68], ['plum', 0.82], ['bamboo', 0.92], ['shrub', 1]], shrub: 1, mini: { ground: '#a6cdb4', road: '#e2dac8', stone: '#dbe3df', tree: '#5b9a80', rock: '#90a4a4', water: '#6fbcc8' },
        air: { sun: '255,246,216', sunA: 0.2, shade: '40,84,120', shadeA: 0.2, cloud: '96,142,150', bits: 'petal', n: 26, colors: ['#ffffff', '#f6d5e2', '#dff3ff'], mist: '255,255,255' }
    }),
    holy: sceneryMix({
        groundRamp: ['#a9883c', '#dcc276', '#f8ebb8'], roadRamp: ['#b7a07a', '#e9dcc0', '#fffaf0'], ink: '84,58,24', light: '255,250,216', dark: '190,150,70', tuft: ['170,138,58', '226,200,116'], plantF: 'sepia(.6) saturate(1.7) hue-rotate(-6deg) brightness(1.08)', bushF: 'sepia(.6) saturate(1.5) brightness(1.1)', buildF: 'sepia(.25) saturate(1.35) brightness(1.12)', rockF: 'sepia(.45) brightness(1.15)',
        rock: ['#c9b48c', '#f0e2c0', '#94805a'], cap: '#dcb95c', petals: ['#ffffff', '#ffd76a', '#f7b8a0'], flagF: ['#927646', '#dccba0', '#fff8e2'], mortar: '#c4a868', curb: '#f2e6c6', focal: { kind: 'lotusbig', w: 300, r: 86, foot: 34 },
        wildKinds: [['crag', 0.5], ['pine', 0.72], ['plum', 0.86], ['shrub', 1]], shrub: 1, mini: { ground: '#e0c981', road: '#f3e8cf', stone: '#f0e4c4', tree: '#b08c34', rock: '#b8a47c', water: '#7cc4c0' },
        air: { sun: '255,240,190', sunA: 0.28, shade: '128,84,40', shadeA: 0.16, cloud: '190,150,80', bits: 'mote', n: 40, colors: ['#fff4b8', '#ffd86a'], mist: '255,248,226' }
    }),
    nether: sceneryMix({
        groundRamp: ['#2d283c', '#5d5570', '#9086a0'], roadRamp: ['#463c48', '#7f7280', '#b3a6ae'], waterRamp: ['#1d1a3a', '#4f4a86', '#a69ad8'], ink: '22,16,32', light: '160,146,190', dark: '34,28,48', tuft: ['74,66,96', '124,114,146'], plantF: 'hue-rotate(150deg) saturate(.4) brightness(.72)', bushF: 'hue-rotate(170deg) saturate(.45) brightness(.7)', buildF: 'saturate(.6) brightness(.7) hue-rotate(-24deg)',
        rockF: 'hue-rotate(190deg) saturate(1.2) brightness(.72)', rock: ['#6c6680', '#968fac', '#423d56'], cap: '#7c74a0', petals: ['#d8263a', '#f04a50'], flower: 'spider', flagF: ['#2c2838', '#6b657c', '#a9a2b8'], mortar: '#443e52', curb: '#8c869c',
        wildKinds: [['crag', 0.5], ['deadtree', 0.8], ['willow', 0.9], ['shrub', 1]], treeF: 'hue-rotate(210deg) saturate(.5) brightness(.7)', focal: { kind: 'deadtree', w: 410, r: 40 }, throne: 'hue-rotate(70deg) saturate(.9) brightness(.8)',
        mini: { ground: '#5f5872', road: '#8d808e', stone: '#8a849a', tree: '#3a3450', rock: '#48425c', water: '#6f66b8' }, air: { sun: '150,170,255', sunA: 0.14, shade: '14,8,30', shadeA: 0.44, cloud: '16,10,28', bits: 'firefly', n: 26, colors: ['#8af0e0', '#a8c8ff'], mist: '150,140,190' }
    }),
    blood: sceneryMix({
        groundRamp: ['#341a1c', '#6d3c38', '#a86c58'], roadRamp: ['#4a2c28', '#8c5c4c', '#bd8c72'], waterRamp: ['#4a060c', '#a81c22', '#f0705a'], ink: '28,8,12', light: '196,110,86', dark: '46,16,20', tuft: ['96,44,40', '152,76,60'], bushF: 'sepia(.9) hue-rotate(-36deg) saturate(1.8) brightness(.55)', plantF: 'sepia(.9) hue-rotate(-40deg) saturate(1.8) brightness(.62)', buildF: 'saturate(1.1) brightness(.66) hue-rotate(-16deg)',
        rock: ['#5e4a4a', '#8b6c66', '#382828'], cap: '#8e3a34', petals: ['#e22c3a', '#ff6a5a'], flower: 'spider', patch: 0.5, flagF: ['#2e1c1e', '#6e5450', '#b09488'], mortar: '#4a3230', curb: '#8f7470',
        wildKinds: [['basalt', 0.5], ['deadtree', 0.88], ['basalt', 1]], treeF: 'brightness(.55) saturate(1.2) hue-rotate(-14deg)', focal: { kind: 'icespire', w: 330, r: 62, foot: 34, blocks: [[-104, 6, 40], [104, 6, 40]], f: 'hue-rotate(168deg) saturate(2.8) brightness(.72)' }, throne: 'hue-rotate(168deg) saturate(2.8) brightness(.72)', glow: '255,60,50',
        mini: { ground: '#74423c', road: '#a47460', stone: '#94786e', tree: '#33181a', rock: '#402a2a', water: '#c42a2c' }, air: { sun: '255,120,96', sunA: 0.16, shade: '34,4,10', shadeA: 0.42, cloud: '24,6,8', bits: 'ember', n: 30, mist: '130,60,58' }
    }),
    void: sceneryMix({
        groundRamp: ['#232244', '#4d4a80', '#8a86bd'], roadRamp: ['#3c3b62', '#7370a0', '#b4b0da'], waterRamp: ['#0d0c30', '#3a2f92', '#b49cff'], starry: true, ink: '14,12,34', light: '150,140,214', dark: '24,22,54', tuft: ['76,72,130', '132,126,190'], plantF: 'hue-rotate(170deg) saturate(.8) brightness(.85)', bushF: 'hue-rotate(170deg) saturate(.8) brightness(.8)', buildF: 'hue-rotate(200deg) saturate(.6) brightness(.8)',
        rockF: 'hue-rotate(215deg) saturate(2.4) brightness(1.25)', rock: ['#5d5a90', '#918cc6', '#38355e'], cap: '#8c7ce0', petals: ['#c9b8ff', '#8fd0ff'], flagF: ['#28264c', '#6a679c', '#bcb8e4'], mortar: '#3c3a66', curb: '#8f8bbe', crystalF: 'hue-rotate(70deg) saturate(1.3)',
        wildKinds: [['basalt', 0.42], ['crystal', 0.5], ['deadtree', 0.74], ['crystal', 0.88], ['basalt', 1]], treeF: 'hue-rotate(215deg) saturate(1.1) brightness(.85)', focal: { kind: 'icespire', w: 330, r: 62, foot: 34, blocks: [[-104, 6, 40], [104, 6, 40]], f: 'hue-rotate(75deg) saturate(1.5) brightness(.95)' }, throne: 'hue-rotate(75deg) saturate(1.5)', glow: '160,120,255',
        mini: { ground: '#504c86', road: '#8582b4', stone: '#8986b8', tree: '#302d5c', rock: '#3e3a6e', water: '#6a50e0' }, air: { sun: '190,170,255', sunA: 0.16, shade: '8,6,30', shadeA: 0.42, cloud: '10,8,34', bits: 'mote', n: 46, colors: ['#ffffff', '#c8b8ff', '#9fdcff'], mist: '120,108,190' }
    }),
    chaos: sceneryMix({
        groundRamp: ['#12363e', '#3f7b80', '#86bab0'], roadRamp: ['#2e5458', '#6f9a96', '#b8d4c6'], waterRamp: ['#062a3c', '#1f8f9e', '#a4fff0'], starry: true, ink: '8,30,38', light: '140,206,194', dark: '14,52,60', tuft: ['54,120,116', '118,182,164'], plantF: 'hue-rotate(80deg) saturate(.9) brightness(.85)', bushF: 'hue-rotate(80deg) saturate(.9) brightness(.8)', buildF: 'hue-rotate(130deg) saturate(.55) brightness(.85)',
        rockF: 'hue-rotate(130deg) saturate(2) brightness(1.2)', rock: ['#4f7f82', '#86b4ac', '#2b5058'], cap: '#5fd0bc', petals: ['#a4fff0', '#fff0a8'], flagF: ['#1b4148', '#5f918f', '#b8dcd0'], mortar: '#2c5a5e', curb: '#86aca6', crystalF: 'hue-rotate(-25deg) saturate(1.5)',
        wildKinds: [['basalt', 0.42], ['crystal', 0.5], ['deadtree', 0.72], ['crystal', 0.86], ['basalt', 1]], treeF: 'hue-rotate(140deg) saturate(.9) brightness(.9)', focal: { kind: 'icespire', w: 330, r: 62, foot: 34, blocks: [[-104, 6, 40], [104, 6, 40]], f: 'hue-rotate(-20deg) saturate(1.5)' }, throne: 'hue-rotate(-20deg) saturate(1.5)', glow: '80,240,220',
        mini: { ground: '#417c80', road: '#80aaa4', stone: '#82a8a4', tree: '#1f4c52', rock: '#2c5a62', water: '#2fc0c4' }, air: { sun: '160,255,236', sunA: 0.14, shade: '2,22,34', shadeA: 0.42, cloud: '4,26,36', bits: 'mote', n: 40, colors: ['#a4fff0', '#ffffff', '#fff0a8'], mist: '110,180,176' }
    }),
    origin: sceneryMix({
        groundRamp: ['#5d3a70', '#a878b4', '#ecc4e2'], roadRamp: ['#7a5a80', '#c0a0c2', '#f4e2f0'], waterRamp: ['#4a1f7a', '#b06ad8', '#ffd6fa'], ink: '52,22,62', light: '255,220,246', dark: '110,66,130', tuft: ['136,86,156', '208,150,206'], plantF: 'hue-rotate(215deg) saturate(.9) brightness(1.05)', bushF: 'hue-rotate(215deg) saturate(.9) brightness(1.05)', buildF: 'hue-rotate(-70deg) saturate(.9) brightness(1.05)',
        rockF: 'hue-rotate(230deg) saturate(2) brightness(1.1)', rock: ['#9a80aa', '#d4bcdc', '#694e7a'], cap: '#d890d8', petals: ['#ffffff', '#ffd0f0', '#ffe7a0'], flagF: ['#5c4068', '#b498ba', '#f2e2f0'], mortar: '#8a6892', curb: '#dcc4dc', crystalF: 'hue-rotate(100deg) saturate(1.2)',
        wildKinds: [['crag', 0.42], ['crystal', 0.5], ['plum', 0.74], ['pine', 0.88], ['shrub', 1]], shrub: 3, mini: { ground: '#b588bd', road: '#d6bcd6', stone: '#cdb4cf', tree: '#7c4c92', rock: '#7f6490', water: '#a860e0' }, glow: '255,150,240', throne: 'hue-rotate(100deg) saturate(1.2)',
        air: { sun: '255,214,246', sunA: 0.22, shade: '58,20,84', shadeA: 0.28, cloud: '88,44,110', bits: 'petal', n: 44, colors: ['#ffd6f4', '#d9a6ff', '#fff0c0'], mist: '246,214,246' }
    }),
    grey: sceneryMix({
        groundRamp: ['#5a5a60', '#98979a', '#cfccc6'], roadRamp: ['#77757a', '#b4b1ae', '#e8e4dc'], waterRamp: ['#3c4048', '#80868e', '#d8dcdc'], ink: '34,34,40', light: '236,234,226', dark: '92,92,100', tuft: ['110,110,112', '160,158,154'], plantF: 'grayscale(.9) brightness(1.05)', bushF: 'grayscale(.9) brightness(1.05)', buildF: 'grayscale(.75) brightness(.95)', rockF: 'grayscale(.8)', treeF: 'grayscale(.9)',
        rock: ['#8d8d90', '#bdbbb8', '#646468'], cap: '#b8b6ae', petals: ['#ffffff', '#d8d4c8'], flagF: ['#505056', '#a09e9e', '#e2dfd8'], mortar: '#77767a', curb: '#c4c2be', wildKinds: [['crag', 0.5], ['deadtree', 0.84], ['shrub', 1]], focal: { kind: 'stele', w: 200, r: 60, foot: 20 }, throne: 'grayscale(1)',
        mini: { ground: '#9c9b9d', road: '#c6c3be', stone: '#bdbab6', tree: '#626268', rock: '#6a6a70', water: '#8a929c' }, air: { sun: '255,255,246', sunA: 0.16, shade: '28,28,40', shadeA: 0.3, cloud: '60,60,70', bits: 'snow', n: 34, mist: '226,226,226' }
    }),
    sea: sceneryMix({
        ground: 'dirt', groundRamp: ['#1f5a70', '#5aa0a4', '#b4dcc8'], roadRamp: ['#7f9a94', '#c0d2c0', '#f2f4e0'], ink: '14,42,58', light: '180,236,226', dark: '24,84,104', tuft: ['40,120,110', '110,190,150'], plantF: 'hue-rotate(60deg) brightness(.95)', bushF: 'hue-rotate(60deg) saturate(1.1)', rockF: 'hue-rotate(120deg) saturate(1.6)', rock: ['#5f8c94', '#9cc4c0', '#34606e'], petals: ['#ff9a8a', '#ffd8a8'], flagF: ['#2a5a6a', '#7cb0b0', '#d8ecdc'], mortar: '#3c7480', curb: '#a8ccc4', crystalF: 'hue-rotate(-20deg)',
        wildKinds: [['crag', 0.4], ['crystal', 0.5], ['shrub', 1]], mini: { ground: '#5a9ca2', road: '#bccfbf', stone: '#90b8b6', rock: '#3c6874' }, air: { sun: '180,255,246', sunA: 0.18, shade: '4,30,60', shadeA: 0.4, bits: 'bubble', n: 30, mist: '150,220,226' }
    })
};
const SCENERY_WORLD_BIOME = { pham: 'meadow', tien: 'jade', thanh: 'holy', am: 'nether', thien: 'void', huvo: 'void', hondon: 'chaos', hongmong: 'origin', chungnguyen: 'grey' };
const SCENERY_BIOME_OF = {
    vu_moc_lam: 'forest', thap_van_son: 'forest', van_thu: 'forest', van_yeu: 'forest', yeu_do: 'forest', yeu_quan: 'forest', hoa_qua: 'peach', thanh_khau: 'peach', dao_tri: 'peach', oa_giao: 'peach', oa_hoang: 'peach', ngu_trang: 'forest',
    hac_phong: 'wither', co_lac: 'wither', ngu_hanh: 'wither', ban_co_dien: 'wither', yeu_dinh: 'wither', kim_bang: 'wither', hoang_tuyen: 'wither', kiem_trung: 'wither', bat_hoang: 'sand', luu_sa: 'sand', khai_thien: 'sand', thiet_cot: 'sand',
    bang_phong: 'snow', bac_minh: 'snow', quang_han: 'snow', xien_giao: 'snow', bac_thien_mon: 'snow', cuu_u: 'snow', xich_diem: 'ash', so_hoa: 'ash', phu_tang: 'holy', dong_thien_mon: 'holy', nam_thien_mon: 'holy', tay_giao: 'holy',
    tu_vong_coc: 'swamp', loi_trach: 'swamp', yeu_ha: 'swamp', huyet_sat: 'blood', ma_uyen: 'blood', huyet_hai: 'blood', vong_xuyen: 'blood', minh_ha: 'blood', tu_la: 'blood', thanh_ma: 'blood', ma_vuc: 'blood', hm_ma: 'blood', dia_nguc: 'ash', vo_gian: 'blood',
    u_minh: 'nether', hac_thi: 'nether', tien_khoang: 'nether', thien_ha: 'void', long_cung: 'sea', thai_so_thuy: 'sea', phap_gioi: 'sea', hoa_long_tri: 'jade', bat_diet: 'wither', hon_the: 'sand'
};
/* Đạo cụ riêng của từng nơi, rải thêm vào các lùm: [loại, số cụm] */
const SCENERY_ACCENT = {
    kiem_trung: ['sword', 26], tru_tien: ['sword', 16], hm_kiem: ['sword', 18], hon_kiem: ['sword', 20], thien_kiem: ['sword', 16], bich_du: ['sword', 8], hon_the: ['ribs', 16], bat_diet: ['ribs', 12], tu_vong_coc: ['ribs', 10], hon_yeu: ['ribs', 12], van_thu: ['ribs', 6], bac_minh: ['ribs', 8],
    tinh_mo: ['orb', 18], thien_ha: ['orb', 16], yeu_tinh: ['orb', 16], luan_hoi: ['orb', 8], phap_gioi: ['orb', 10], van_dao_bi: ['stele', 24], sinh_tu: ['stele', 12], hm_phap: ['stele', 14], thai_ho: ['stele', 8], tan_lo: ['stele', 10], quy_khu: ['stele', 10], ngu_hanh: ['stele', 10],
    phong_do: ['grave', 10], hoang_tuyen: ['grave', 16], vong_huong: ['grave', 14], cuu_u: ['grave', 12], co_lac: ['grave', 10], nai_ha: ['grave', 8], bi_ngan: ['grave', 4], yeu_dinh: ['pillar', 18], van_gioi: ['pillar', 16], than_dinh: ['pillar', 14], ban_co_dien: ['pillar', 10], lang_tieu: ['pillar', 14], tu_tieu: ['pillar', 12], khai_thien: ['pillar', 8], phi_thang: ['pillar', 10], truong_ha: ['pillar', 12], chua_te: ['pillar', 12],
    hac_phong: ['banner', 12], bat_hoang: ['banner', 14], huyet_sat: ['banner', 10], tu_la: ['banner', 12], van_yeu: ['banner', 10], ma_vuc: ['banner', 10], quy_mon: ['banner', 8], linh_son: ['lotusbig', 8], cuc_lac: ['lotusbig', 10], tay_giao: ['lotusbig', 6]
};
const SCENERY_FOCAL = {
    kiem_trung: { kind: 'sword', w: 150, r: 34 }, tru_tien: { kind: 'sword', w: 150, r: 34 }, hm_kiem: { kind: 'sword', w: 170, r: 36 }, hon_kiem: { kind: 'sword', w: 170, r: 36 }, thien_kiem: { kind: 'sword', w: 160, r: 36 }, hon_the: { kind: 'ribs', w: 430, r: 70, foot: 20 }, bat_diet: { kind: 'ribs', w: 400, r: 70, foot: 20 },
    phu_tang: { kind: 'spirittree', w: 480, r: 40, f: 'sepia(.95) saturate(3) hue-rotate(-14deg) brightness(1.12)' }, quang_han: { kind: 'spirittree', w: 430, r: 36, f: 'grayscale(.75) brightness(1.4)' }, tinh_mo: { kind: 'orb', w: 220, r: 64 }, thien_ha: { kind: 'orb', w: 220, r: 64 }, yeu_dinh: { kind: 'pillar', w: 120, r: 40 }, van_dao_bi: { kind: 'stele', w: 230, r: 66, foot: 22 },
    lang_tieu: { kind: 'icespire', w: 330, r: 62, foot: 34, blocks: [[-104, 6, 40], [104, 6, 40]], f: 'sepia(.7) saturate(2) hue-rotate(-8deg) brightness(1.2)' }, chua_te: { kind: 'icespire', w: 340, r: 62, foot: 34, blocks: [[-104, 6, 40], [104, 6, 40]], f: 'hue-rotate(100deg) saturate(1.2)' }
};
/* Vùng nhiều nước: thêm hồ lớn */
const SCENERY_LAKES = new Set(['bac_minh', 'luan_hoi', 'vong_xuyen', 'huyet_hai', 'quy_khu', 'ky_uc_ho', 'thai_so_thuy', 'hoa_long_tri', 'luu_sa', 'thien_ha', 'thanh_ma', 'phap_gioi', 'loi_trach', 'yeu_ha', 'nai_ha', 'dao_tri', 'minh_ha']);

/* Ảnh thu sẵn đúng cỡ điểm ảnh màn hình, mỗi cỡ làm một lần: nét hơn và rẻ hơn thu nhỏ lại mỗi khung hình */
const sceneryScaledCache = new Map();
let sceneryBeat = 0; /* tăng thưa thớt, để đánh dấu ảnh còn dùng mà không phải xếp lại mỗi khung */
function sceneryScaled(kind, v, w, scale, flip = false, filter = '') {
    const paint = SCENERY_PAINT[kind], im = paint ? null : MapArt.sprite(kind, v);
    if (!im && !paint) return null;
    const px = Math.max(1, Math.round(w * scale)), key = `${paint ? kind + v % 3 : im.src}|${px}|${flip ? 1 : 0}|${filter}`;
    let c = sceneryScaledCache.get(key);
    if (c) { if (c.at !== sceneryBeat) { c.at = sceneryBeat; sceneryScaledCache.delete(key); sceneryScaledCache.set(key, c); } return c; }
    c = document.createElement('canvas'); c.width = px; c.height = Math.max(1, Math.round(px * (paint ? paint.ratio : im.naturalHeight / im.naturalWidth)));
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (flip) { g.translate(px, 0); g.scale(-1, 1); }
    if (filter) g.filter = filter;
    if (paint) {
        /* Vật vẽ bằng nét: hệ tọa độ bề ngang 100, gốc ở giữa chân; vẽ ra canvas riêng rồi mới lọc màu */
        const t = document.createElement('canvas'); t.width = px; t.height = c.height;
        const tg = t.getContext('2d'); tg.scale(px / 100, px / 100); tg.translate(50, 100 * paint.ratio); tg.lineJoin = tg.lineCap = 'round';
        sceneryThinInk(tg, Math.max(0.42, Math.min(1, 170 / w)));
        paint.draw(tg, sceneryRand(v * 97 + 5)); if (w > 60) sceneryBrush(tg, px, c.height, paint.brush); g.drawImage(t, 0, 0);
    } else g.drawImage(im, 0, 0, px, c.height);
    /* Đầy thì bỏ ảnh lâu không dùng, không xóa sạch: đi đường dài mà xóa sạch thì cả màn cây phải thu lại cùng lúc */
    while (sceneryScaledCache.size > sceneryQuality().sprites) sceneryScaledCache.delete(sceneryScaledCache.keys().next().value);
    c.at = sceneryBeat;
    sceneryScaledCache.set(key, c);
    return c;
}

/* Bóng đổ bầu dục mép mềm (fieldBlot bị cụt mép khi dẹt) */
function sceneryShadow(g, x, y, w, h, a, color = '26,28,40') {
    const old = g.globalAlpha;
    g.globalAlpha = old * a; g.drawImage(SceneryAir.puff(color), x - w / 2, y - h / 2, w, h); g.globalAlpha = old;
}

function sceneryBiome(id) {
    const loc = typeof LOCATIONS !== 'undefined' ? LOCATIONS[id] : null;
    return SCENERY_BIOMES[SCENERY_BIOME_OF[id] || SCENERY_WORLD_BIOME[loc?.world]] || SCENERY_BASE;
}

/* Bộ lọc màu của một loại vật trong quần xã */
const SCENERY_FILTER_SLOT = { hall: 'buildF', house: 'buildF', gate: 'buildF', pavilion: 'buildF', citygate: 'buildF', turret: 'buildF', pine: 'plantF', willow: 'plantF', bamboo: 'plantF', plum: 'plantF', fern: 'plantF', spirittree: 'plantF', log: 'plantF', deadtree: 'treeF', icetree: 'treeF', shrub: 'bushF', crag: 'rockF', basalt: 'rockF', sandrock: 'rockF', dais: 'rockF', table: 'rockF', crystal: 'crystalF', sword: 'rockF', stele: 'rockF', grave: 'rockF', pillar: 'rockF' };
function sceneryFilter(kind, B) { return B[SCENERY_FILTER_SLOT[kind]] || ''; }

/* Ô nền của quần xã theo vai trò: ground, road, water, flag */
function sceneryTile(g, B, slot, world = 768) {
    const n = slot === 'flag' ? 'flag' : B[slot], ramp = slot === 'flag' ? B.flagF : B[`${slot}Ramp`];
    return ramp ? MapArt.graded(g, n, world, ramp, { road: 0.5, ground: 0.82 }[slot] || 1) : MapArt.tile(g, n, world);
}

/* ---------- đạo cụ vẽ bằng nét: hệ tọa độ bề ngang 100, gốc ở giữa chân ---------- */
const SCENERY_INK = 'rgba(38,30,24,.95)';
/* Công trình lớn: giữ nét mực mảnh như vật nhỏ. Nét mực dày là lớp lót dưới nét màu nên chỉ bớt phần thừa hai bên */
function sceneryThinInk(g, k) {
    if (k >= 1) return;
    const P = CanvasRenderingContext2D.prototype, wrap = name => { g[name] = function (...a) {
        const w = this.lineWidth, ink = String(this.strokeStyle).replace(/ /g, '').startsWith('rgba(38,30,24');
        if (ink) this.lineWidth = w <= 3 ? w * k : w - (1 - k) * 1.7;
        P[name].apply(this, a); this.lineWidth = w;
    }; };
    wrap('stroke'); wrap('strokeRect');
}
/* Lớp hoàn thiện cho vật vẽ bằng nét: sáng từ góc trên trái, khuất ở góc dưới phải, vệt cọ sáng tối theo khối */
function sceneryBrush(g, w, h, k0 = 1) {
    const r = sceneryRand(w * 31 + h), n = Math.min(2600, Math.round(w * h / 70)) * k0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.shadowBlur = 0; g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop';
    const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, 'rgba(255,244,206,.26)'); d.addColorStop(0.45, 'rgba(255,240,210,0)'); d.addColorStop(1, 'rgba(26,20,52,.36)');
    g.fillStyle = d; g.fillRect(0, 0, w, h); const k = Math.max(1, w / 260);
    for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, t = (x / w + y / h) / 2, a = 1.1 + (r() - 0.5) * 0.9, l = (3 + r() * 9) * k; g.strokeStyle = r() < 0.72 - t * 0.5 ? `rgba(255,246,220,${0.05 + r() * 0.11})` : `rgba(30,22,40,${0.05 + r() * 0.12})`; g.lineWidth = (0.8 + r() * 2.2) * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
}
function sceneryPoly(g, pts, fill, w = 2) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = fill; g.fill(); if (w) { g.strokeStyle = SCENERY_INK; g.lineWidth = w; g.stroke(); } }
function sceneryRubble(g, r, n, y, spread) { for (let i = 0; i < n; i++) { const x = (r() - 0.5) * spread, s = 5 + r() * 9; sceneryPoly(g, [[x - s, y], [x - s * 0.7, y - s * 0.8], [x + s * 0.2, y - s], [x + s, y - s * 0.3], [x + s * 0.8, y + 1]], ['#8b8579', '#a49d8e', '#736d62'][i % 3], 1.6); } }
const SCENERY_PAINT = {
    /* Cổ kiếm cắm đất: lưỡi rộng có máng, chắn tay đồng, chuôi quấn dây, tua đỏ */
    sword: { ratio: 2.5, draw(g, r) {
        g.rotate((r() - 0.5) * 0.24);
        sceneryPoly(g, [[-13, -4], [-15, -168], [15, -168], [13, -4]], '#aeb6bd', 2.6);
        sceneryPoly(g, [[1, -4], [2, -166], [14, -167], [12, -4]], '#7c868f', 0);
        g.strokeStyle = 'rgba(240,248,252,.85)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-9, -12); g.lineTo(-11, -160); g.stroke();
        g.strokeStyle = 'rgba(50,58,66,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, -160); g.stroke();
        g.strokeStyle = 'rgba(120,60,34,.6)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const y = -20 - r() * 130, x = (r() - 0.5) * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 10 - r() * 10); g.stroke(); }
        sceneryPoly(g, [[-34, -170], [-26, -182], [0, -178], [26, -182], [34, -170], [18, -164], [-18, -164]], '#b58a3c', 2.4);
        g.fillStyle = '#e8c878'; g.fillRect(-16, -176, 32, 3);
        sceneryPoly(g, [[-6, -180], [-6, -224], [6, -224], [6, -180]], '#5b3425', 2.2);
        g.strokeStyle = '#a8784a'; g.lineWidth = 2; for (let y = -186; y > -222; y -= 7) { g.beginPath(); g.moveTo(-5, y); g.lineTo(5, y - 4); g.stroke(); }
        g.fillStyle = '#c99a44'; g.beginPath(); g.arc(0, -230, 8, 0, SCENERY_TAU); g.fill(); g.strokeStyle = SCENERY_INK; g.stroke();
        g.strokeStyle = '#a8322a'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, -228); g.quadraticCurveTo(24, -214, 17, -190); g.stroke();
        g.rotate(0); sceneryRubble(g, r, 7, 0, 64);
    } },
    /* Khung xương sườn thú khổng lồ nửa chìm trong đất */
    ribs: { ratio: 0.62, draw(g, r) {
        const rib = (x, h, s, w) => { g.lineCap = 'round'; for (const [c, lw] of [[SCENERY_INK, w + 1.5], ['#cbbf9e', w], ['#efe6cc', w * 0.42]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x - s * 5 - 3, -h * 0.7, x + s * 11, -h); g.stroke(); } };
        for (let i = 0; i < 6; i++) rib(-36 + i * 13.5, 30 + Math.sin((i + 1) / 7 * Math.PI) * 22, 1, 3.4);
        for (const [c, lw] of [[SCENERY_INK, 7.4], ['#b9ac8a', 6], ['#e8dec2', 2.4]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-32, -30); g.quadraticCurveTo(4, -64, 44, -22); g.stroke(); }
        for (let i = 0; i < 9; i++) { const t = i / 8, x = -32 * (1 - t) * (1 - t) + 8 * t * (1 - t) + 44 * t * t, y = -30 * (1 - t) * (1 - t) - 128 * t * (1 - t) - 22 * t * t; g.fillStyle = '#ded2b0'; g.strokeStyle = SCENERY_INK; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y - 1, 3.6, 4.6, t * 1.4 - 0.7, 0, SCENERY_TAU); g.fill(); g.stroke(); }
        for (let i = 0; i < 6; i++) rib(-28 + i * 13.5, 24 + Math.sin((i + 1) / 7 * Math.PI) * 17, -0.6, 4);
        sceneryRubble(g, r, 9, 1, 92);
    } },
    /* Tinh cầu vỡ: khối đá tròn nứt, lõi còn cháy sáng */
    orb: { ratio: 1, draw(g, r) {
        const d = g.createRadialGradient(-12, -62, 6, 0, -48, 46); d.addColorStop(0, '#d9d2f4'); d.addColorStop(0.45, '#847cb4'); d.addColorStop(1, '#2e2a54');
        g.fillStyle = d; g.beginPath(); g.arc(0, -46, 42, 0, SCENERY_TAU); g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 3; g.stroke();
        g.save(); g.clip();
        for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 70, y = -46 + (r() - 0.5) * 70, s = 4 + r() * 9; g.fillStyle = 'rgba(30,24,66,.4)'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = 'rgba(236,230,255,.45)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y + 1, s, s * 0.7, 0, 0.2, 2.6); g.stroke(); }
        for (let k = 0; k < 3; k++) { let x = -40 + r() * 16, y = -70 + k * 24; const pts = [[x, y]]; while (x < 40) { x += 8 + r() * 9; y += (r() - 0.5) * 18; pts.push([x, y]); } for (const [c, w] of [['rgba(255,150,70,.5)', 7], ['#ffb14e', 3], ['#fff2c0', 1.2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); } }
        g.restore(); sceneryRubble(g, r, 10, 0, 92);
    } },
    /* Bia đá có đế rùa giản lược, hàng chữ khắc */
    stele: { ratio: 1.7, draw(g, r) {
        sceneryPoly(g, [[-46, 0], [-42, -18], [42, -18], [46, 0]], '#7d776a', 2.4); sceneryPoly(g, [[-38, -18], [-35, -30], [35, -30], [38, -18]], '#99927f', 2.4);
        g.beginPath(); g.moveTo(-28, -30); g.lineTo(-30, -138); g.quadraticCurveTo(-26, -164, 0, -165); g.quadraticCurveTo(26, -164, 30, -138); g.lineTo(28, -30); g.closePath(); g.fillStyle = '#a49d8c'; g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 2.8; g.stroke();
        g.save(); g.clip(); g.fillStyle = 'rgba(58,52,44,.34)'; g.fillRect(12, -170, 30, 150); g.fillStyle = 'rgba(255,250,232,.36)'; g.fillRect(-30, -170, 9, 150);
        g.strokeStyle = 'rgba(48,40,32,.7)'; g.lineWidth = 2; g.strokeRect(-21, -140, 42, 100); g.lineWidth = 2.2;
        for (let c = 0; c < 3; c++) for (let k = 0; k < 6; k++) { const x = -13 + c * 13, y = -132 + k * 15; g.beginPath(); g.moveTo(x - 3.6, y); g.lineTo(x + 3.6, y); g.moveTo(x, y - 3.4); g.lineTo(x + (r() - 0.5) * 3, y + 5); if (r() < 0.6) { g.moveTo(x - 4, y + 4); g.lineTo(x + 4, y + 4 + r() * 2); } g.stroke(); }
        g.restore(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(0, -151, 6, 0, SCENERY_TAU); g.fill(); g.lineWidth = 1.8; g.stroke(); sceneryRubble(g, r, 5, 1, 88);
    } },
    grave: { ratio: 1.15, draw(g, r) {
        g.fillStyle = '#6e604e'; g.beginPath(); g.ellipse(0, -4, 46, 15, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 2; g.stroke();
        g.save(); g.rotate((r() - 0.5) * 0.16); g.beginPath(); g.moveTo(-21, -8); g.lineTo(-23, -72); g.quadraticCurveTo(0, -106, 23, -72); g.lineTo(21, -8); g.closePath(); g.fillStyle = '#958f82'; g.fill(); g.lineWidth = 2.6; g.stroke();
        g.save(); g.clip(); g.fillStyle = 'rgba(46,42,40,.34)'; g.fillRect(8, -110, 30, 110); g.fillStyle = 'rgba(255,250,236,.3)'; g.fillRect(-24, -110, 7, 110); g.restore();
        g.strokeStyle = 'rgba(44,36,30,.75)'; g.lineWidth = 2.4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-6, -68 + k * 17); g.lineTo(6, -68 + k * 17); g.moveTo(0, -73 + k * 17); g.lineTo(0, -58 + k * 17); g.stroke(); }
        g.restore(); for (const x of [-32, 33]) { g.strokeStyle = '#7a4a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, -8); g.lineTo(x + 1, -30); g.stroke(); g.fillStyle = '#ffb45a'; g.beginPath(); g.arc(x + 1, -31, 2.4, 0, SCENERY_TAU); g.fill(); }
        sceneryRubble(g, r, 5, 2, 84);
    } },
    /* Cột đá chạm rồng, đầu gãy */
    pillar: { ratio: 2.6, draw(g, r) {
        sceneryPoly(g, [[-40, 0], [-38, -16], [38, -16], [40, 0]], '#8a8272', 2.6); sceneryPoly(g, [[-31, -16], [-29, -28], [29, -28], [31, -16]], '#b3aa94', 2.4);
        const top = -205 - r() * 38; g.beginPath(); g.moveTo(-22, -28); g.lineTo(-20, top + 14); g.lineTo(-10, top + (r() - 0.5) * 16); g.lineTo(2, top + 18); g.lineTo(11, top - 4); g.lineTo(20, top + 12); g.lineTo(22, -28); g.closePath(); g.fillStyle = '#bdb49e'; g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 2.8; g.stroke();
        g.save(); g.clip(); g.fillStyle = 'rgba(62,54,44,.4)'; g.fillRect(8, -260, 20, 240); g.fillStyle = 'rgba(255,250,232,.42)'; g.fillRect(-19, -260, 7, 240);
        for (const [c, w] of [['rgba(64,54,42,.8)', 9], ['#cbbf9c', 5.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let y = -30; y > -250; y -= 4) { const x = Math.sin(y * 0.062) * 17; y === -30 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
        g.strokeStyle = 'rgba(56,46,36,.6)'; g.lineWidth = 1.6; for (let k = 0; k < 5; k++) { let x = (r() - 0.5) * 30, y = -50 - r() * 150; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 3; q++) { x += (r() - 0.5) * 10; y += 8; g.lineTo(x, y); } g.stroke(); }
        g.restore(); for (const y of [-40, top + 34]) { g.fillStyle = '#c4a050'; g.fillRect(-23, y, 46, 6); g.strokeStyle = SCENERY_INK; g.lineWidth = 1.8; g.strokeRect(-23, y, 46, 6); } sceneryRubble(g, r, 8, 1, 92);
    } },
    /* Cờ trận rách, cán gỗ */
    banner: { ratio: 2.3, draw(g, r) {
        g.strokeStyle = SCENERY_INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-24, -222); g.stroke(); g.strokeStyle = '#7a5232'; g.lineWidth = 5; g.stroke();
        g.lineWidth = 6; g.strokeStyle = SCENERY_INK; g.beginPath(); g.moveTo(-32, -208); g.lineTo(40, -206); g.stroke(); g.strokeStyle = '#8f6440'; g.lineWidth = 3.4; g.stroke();
        const pts = [[-20, -204], [38, -203]]; pts.push([41, -150], [35, -92 - r() * 10], [28, -104], [20, -76 - r() * 12], [10, -98], [0, -70 - r() * 14], [-9, -94], [-17, -82]); sceneryPoly(g, pts, '#8e2b26', 2.6);
        g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip(); g.fillStyle = 'rgba(40,8,10,.35)'; g.beginPath(); g.moveTo(20, -210); g.quadraticCurveTo(8, -150, 24, -70); g.lineTo(60, -70); g.lineTo(60, -210); g.fill(); g.fillStyle = 'rgba(255,170,120,.25)'; g.fillRect(-20, -210, 9, 140);
        g.strokeStyle = '#d8a94c'; g.lineWidth = 3; g.strokeRect(-15, -198, 50, 160); g.lineWidth = 4; g.beginPath(); g.arc(10, -156, 14, 0.4, 5.6); g.moveTo(10, -172); g.lineTo(10, -138); g.stroke(); g.restore();
        g.fillStyle = '#d8b25a'; g.beginPath(); g.moveTo(-24, -238); g.lineTo(-30, -222); g.lineTo(-18, -222); g.closePath(); g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 1.8; g.stroke(); g.translate(-24, 0); sceneryRubble(g, r, 5, 1, 36);
    } },
    /* Đài sen đá lớn, tâm phát sáng */
    lotusbig: { ratio: 0.82, draw(g, r) {
        g.fillStyle = '#b9ab88'; g.beginPath(); g.ellipse(0, -8, 48, 13, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = SCENERY_INK; g.lineWidth = 2; g.stroke();
        const petal = (a, l, w, c1, c2, y) => { g.save(); g.translate(Math.cos(a) * 16, y + Math.sin(a) * 5); g.rotate(a > Math.PI ? 0 : 0); const x = Math.cos(a) * l, h = -l * 0.62 - Math.sin(a) * l * 0.18; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(x - w * 1.3, h * 0.6, x, h); g.quadraticCurveTo(x + w * 1.3, h * 0.6, w, 0); g.closePath(); const d = g.createLinearGradient(0, 0, x, h); d.addColorStop(0, c1); d.addColorStop(1, c2); g.fillStyle = d; g.fill(); g.lineWidth = 1.7; g.stroke(); g.strokeStyle = 'rgba(140,60,80,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * 0.4, h * 0.5, x * 0.96, h * 0.92); g.stroke(); g.strokeStyle = SCENERY_INK; g.restore(); };
        for (let i = 0; i < 9; i++) petal(Math.PI + 0.1 + i / 8 * 2.94, 34, 11, '#f0c878', '#fff2dc', -18);
        const d = g.createRadialGradient(0, -34, 2, 0, -34, 26); d.addColorStop(0, '#fffbe0'); d.addColorStop(0.5, 'rgba(255,220,120,.9)'); d.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = d; g.fillRect(-30, -64, 60, 60);
        for (let i = 0; i < 7; i++) petal(0.25 + i / 6 * 2.64, 26, 11, '#e59aa4', '#ffeef0', -12);
        void r;
    } }
};

function sceneryRand(seed) {
    let v = Math.abs(Math.floor(seed)) % 2147483646 + 1;
    for (let i = 0; i < 3; i++) v = (v * 16807) % 2147483647;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
}

/* ---------- hình học đường ---------- */
function sceneryNormals(pts) {
    return pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
    });
}

/* Đường cong bậc hai có uốn lượn nhẹ; hai đầu giữ nguyên */
function sceneryCurve(q, wave = 0) {
    const len = Math.hypot(q.x1 - q.x0, q.y1 - q.y0) + 1, n = Math.max(6, Math.round(len / 18)), seed = Math.abs(q.x1 * 7 + q.y1 * 3) % 6.28, pts = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n, u = 1 - t;
        pts.push([u * u * q.x0 + 2 * u * t * q.bx + t * t * q.x1, u * u * q.y0 + 2 * u * t * q.by + t * t * q.y1]);
    }
    const nm = sceneryNormals(pts);
    return pts.map((p, i) => {
        const t = i / n, off = wave * Math.min(80, len * 0.09) * Math.sin(t * Math.PI * (len / 420) + seed) * Math.sin(Math.PI * t);
        return [p[0] + nm[i][0] * off, p[1] + nm[i][1] * off];
    });
}

function sceneryRibbon(pts, w, rough, seed) {
    const nm = sceneryNormals(pts), L = [], R = [], path = new Path2D();
    pts.forEach((p, i) => {
        const a = w / 2 + rough * (Math.sin(i * 0.9 + seed) * 0.5 + Math.sin(i * 2.3 + seed * 1.7) * 0.5), b = w / 2 + rough * (Math.sin(i * 1.1 + seed * 2.1) * 0.5 + Math.sin(i * 2.7 + seed) * 0.5);
        L.push([p[0] + nm[i][0] * a, p[1] + nm[i][1] * a]); R.push([p[0] - nm[i][0] * b, p[1] - nm[i][1] * b]);
    });
    L.concat(R.reverse()).forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
    path.closePath();
    return path;
}

/* dir = -1: đi ngược chiều, cùng chiều với sceneryRibbon để gộp hai hình không bị thủng chỗ chồng */
function sceneryBlob(x, y, rx, ry, seed, rough = 0.12, n = 40, dir = 1) {
    const path = new Path2D();
    for (let i = 0; i <= n; i++) {
        const a = dir * i / n * SCENERY_TAU, k = 1 + rough * (Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 5 + seed * 2.3) * 0.35 + Math.sin(a * 9 + seed * 3.1) * 0.25);
        const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
        if (i) path.lineTo(px, py); else path.moveTo(px, py);
    }
    path.closePath();
    return path;
}

const SCENERY_ACCENT_W = { sword: 62, ribs: 230, orb: 96, stele: 92, grave: 74, pillar: 84, banner: 76, lotusbig: 130 };

/* Vật cao đứng trước mặt công trình đặc trưng (f: tâm chân, bề ngang) thì che mất nó */
function sceneryInFront(f, x, y, w) { return y > f.y - 20 && y < f.y + 60 + w * 1.05 && Math.abs(x - f.x) < f.w * 0.44 + w * 0.42; }

/* ---------- bố cục ---------- */
function sceneryCompose(loc, plaza, spots, boss) {
    const B = sceneryBiome(loc.id), wild = sceneIsWild(loc), rand = sceneryRand(hashText(loc.id) + 77);
    const { cx, cy, rx, ry } = plaza, solids = [], flats = [], roads = [];
    let site = null;
    /* Mỗi nơi lật trái phải theo tên để cùng một khuôn không giống hệt nhau */
    const sx = hashText(loc.id) % 2 ? -1 : 1;
    const arc = (f, a0, a1, w) => {
        const pts = [];
        for (let i = 0; i <= 46; i++) { const a = (a0 + (a1 - a0) * i / 46) * Math.PI / 180; pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); }
        roads.push({ pts, w, stone: !wild });
    };
    const line = (x0, y0, x1, y1, w, stone = !wild, bend = 0) => (x0 *= sx, x1 *= sx, bend *= sx) !== null && roads.push({ pts: sceneryCurve({ x0: cx + x0, y0: cy + y0, x1: cx + x1, y1: cy + y1, bx: cx + (x0 + x1) / 2 + bend, by: cy + (y0 + y1) / 2 }, 0), w, stone });
    /* Lãnh địa quái sinh cố định theo vùng: vật lớn không được đè lên tâm */
    const lairs = typeof zoneGenerate === 'function' && (loc.enemies || []).length ? zoneGenerate(loc) : [];
    const nearRoad = (x, y, r) => roads.some(R => R.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < r + R.w / 2));
    const free = (x, y, r, roadPad = 8) => x > 90 && x < SCENE_W - 90 && y > 120 && y < SCENE_H - 70
        && spots.every(s => Math.hypot(s.x - x, s.y - y) > r + 62)
        && Math.hypot(boss.x - x, boss.y - y) > r + 210
        && Math.hypot(plaza.entry.x - x, plaza.entry.y - y) > r + 90
        && solids.every(d => Math.hypot(d.x - x, d.y - y) > r + d.r + 4)
        && lairs.every(z => Math.hypot(z.x - x, z.y - y) > r + 75)
        && !nearRoad(x, y, r + roadPad)
        && !(typeof terrainSolid === 'function' && terrainSolid(x, y, r + 26)) && !(typeof terrainKeepClear === 'function' && terrainKeepClear(x, y, r));
    /* w = bề ngang ảnh theo đơn vị bản đồ; blocks = các vòng va chạm phụ cho vật rộng */
    const front = [];
    const put = (kind, dx, dy, r, w, opt = {}) => {
        if (B.snowy) kind = { pine: 'snowpine', plum: 'icetree', willow: 'snowpine', fern: 'shrub' }[kind] || kind;
        const x = cx + dx * sx, y = cy + dy, blocks = (opt.blocks || []).map(b => [b[0] * sx, b[1], b[2]]);
        /* Ảnh cao không được che điểm tương tác phía sau nó */
        const tall = w * (sceneryRatio(kind) - 0.1);
        if (!opt.force && r && spots.some(s => !s.npc && Math.abs(s.x - x) < w * 0.42 + 40 && s.y < y && s.y + 40 > y + (opt.foot || 0) - tall)) return false;
        if (!opt.force && front.some(f => sceneryInFront(f, x, y, w))) return false;
        if (!opt.force && ![[0, 0, r], ...blocks].every(b => free(x + b[0], y + b[1], b[2]))) return false;
        solids.push({ x, y, r, k: rand(), kind, w, v: opt.v ?? null, flip: !!opt.flip !== (sx < 0 && kind !== 'gate' && kind !== 'ding'), f: opt.f ?? null, foot: opt.foot || 0, layout: true });
        blocks.forEach(b => solids.push({ x: x + b[0], y: y + b[1], r: b[2], k: 0, kind: 'block', layout: true }));
        return true;
    };
    const pond = (dx, dy, prx, pry) => {
        const x = cx + dx * sx, y = cy + dy, blocks = [[0, 0, pry], [-prx + pry, 0, pry * 0.92], [prx - pry, 0, pry * 0.92]];
        if (!blocks.every(b => free(x + b[0], y + b[1], b[2] + 14))) return;
        blocks.forEach(b => solids.push({ x: x + b[0], y: y + b[1], r: b[2] + 10, k: 0, kind: 'block', layout: true }));
        flats.push({ t: 'pond', x, y, rx: prx, ry: pry, s: rand() * 9 });
    };
    const flat = (t, dx, dy, o = {}) => flats.push({ t, x: cx + dx * sx, y: cy + dy, s: rand() * 9, ...o, ...(o.dx ? { dx: o.dx * sx } : {}) });
    const kit = { vao: plaza.entry.y, cx, cy, rx, ry, sx, rand, B, spots, solids, flats, roads, lairs, boss, put, flat, pond, front, arc, line };
    if (!wild) site = sceneryHome(loc, kit); /* tông môn, thành trấn: sceneryhomes.js */
    else {
        /* Cung điện, trại có tường: thanhluy.js. Còn lại bố cục, địa hình chặn và công trình đặc trưng: scenerysites.js */
        const khu = thanhKhu(loc);
        site = CUNG[loc.id] ? thanhCung(loc, kit) : TRAI[loc.id] ? thanhTrai(loc, kit) : scenerySite(loc, kit);
        const ROCKS = ['crag', 'basalt', 'sandrock', 'snowrock', 'crystal'], kinds = [...new Set(B.wildKinds.map(k => k[0]))];
        const trees = kinds.filter(k => ![...ROCKS, 'log', 'fern', 'shrub'].includes(k)), rocks = kinds.filter(k => ROCKS.includes(k)), extra = SCENERY_ACCENT[loc.id];
        if (!trees.length) trees.push('crystal', 'crag');
        const pick = a => a[Math.floor(rand() * a.length)];
        /* Lùm: vài cây, một cụm đá, bụi thấp quanh gốc. Rải quanh bãi trống và dọc đường lên chỗ yêu vương */
        const grove = (x, y, big = 1) => {
            if (khu && thanhNe(loc, cx + x * sx, cy + y, 130)) return;
            put(pick(trees), x, y, 24, 200 * big); put(pick(trees), x + 118, y - 52, 22, 170 * big); put(pick(trees), x - 112, y - 34, 22, 160 * big);
            if (extra && rand() < 0.75) { const w = SCENERY_ACCENT_W[extra[0]]; put(extra[0], x + (rand() - 0.5) * 60, y + 74, w > 120 ? 40 : 16, w * (0.8 + rand() * 0.4), { v: Math.floor(rand() * 3) }); }
            put(pick(rocks), x + 66, y + 48, 30, 118); put(pick(rocks), x - 82, y + 44, 20, 70);
            for (let i = 0; i < 7; i++) flat('bush', x + (rand() - 0.5) * 330, y + (rand() - 0.3) * 170, { w: 28 + rand() * 30 });
            for (let i = 0; i < 6; i++) flat('rock', x + (rand() - 0.5) * 340, y + (rand() - 0.2) * 170, { w: 12 + rand() * 22 });
        };
        if (site.name === 'forest') for (let i = 0; i < 26; i++) { const a = i / 26 * SCENERY_TAU, k = i % 2 ? 1 : 1.34; grove(Math.cos(a) * 690 * k, -40 + Math.sin(a) * 440 * k, 0.95 + rand() * 0.4); }
        [[-290, 420], [420, 330], [760, 120], [-940, 40], [-560, -470], [360, -560], [-230, -720], [980, -260], [-1160, -320], [-960, 460], [1010, 440], [200, -1080], [-420, -1120], [560, -960]].forEach(p => grove(p[0], p[1], 0.9 + rand() * 0.35));
        lairs.filter(z => z.camp).forEach(z => { for (let i = 0; i < 3; i++) { const a = rand() * SCENERY_TAU; grove((z.x - cx) * sx + Math.cos(a) * (z.r + 190), z.y - cy + Math.sin(a) * (z.r + 130), 0.9 + rand() * 0.35); } });
    }
    /* Đạo cụ riêng rải khắp vùng; nơi không phải vùng hoang thì đặt quanh rìa sân */
    const A = SCENERY_ACCENT[loc.id];
    if (A) for (let i = 0; i < A[1] * 6; i++) {
        const a = i * 2.4, far = 0.9 + Math.sqrt(rand()) * (wild ? 3.2 : 0.7), w = SCENERY_ACCENT_W[A[0]] * (0.75 + rand() * 0.6);
        if (solids.filter(d => d.kind === A[0]).length >= A[1] * (wild ? 2 : 1)) break;
        if (wild && thanhNe(loc, cx + Math.cos(a) * (rx + 160) * far * sx, cy + Math.sin(a) * (ry + 150) * far * (Math.sin(a) > 0 ? 0.6 : 1), 60)) continue;
        put(A[0], Math.cos(a) * (rx + 160) * far, Math.sin(a) * (ry + 150) * far * (Math.sin(a) > 0 ? 0.6 : 1), w > 120 ? 44 : 18, w, { v: i % 3 });
    }
    return { solids, flats, roads, biome: B, wild, hubs: site?.hubs || null, court: !!site?.court, front };
}

/* Bảng màu hầm ngục suy từ quần xã: cùng tông nhưng trầm */
function sceneryDark(B) {
    const f = B.flagF || ['#4a4238', '#8f8674', '#cfc4aa'], mul = (h, k) => `#${[1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;
    return { rock: [mul(f[0], 0.35), mul(f[0], 0.75), mul(f[1], 0.72)], floor: [mul(f[0], 0.8), mul(f[1], 0.84), mul(f[2], 0.86)], edge: mul(f[1], 0.62), mortar: mul(f[1], 0.52), wall: [mul(f[1], 0.6), mul(f[1], 0.74), mul(f[1], 0.92)], ink: 'rgba(12,9,16,.92)', lit: B.light, sigil: B.glow ? `rgba(${B.glow},.75)` : 'rgba(214,170,84,.75)', carpet: B.glow ? mul('#7a2430', 0.8) : '#7e2c2a', B: { ...B, curb: mul(f[1], 0.95), mortar: mul(f[0], 0.7), cap: B.cap } };
}

/* Bố cục tối thiểu cho hầm ngục và sảnh một ghế */
function sceneryIndoor(loc) {
    const B = sceneryBiome(loc.id);
    const solids = [];
    if (loc.seatOnly) {
        /* Sảnh một ghế: hai hàng cột sát tường, ngai đá sau ghế, đèn hai bên. r = 0: chỉ để nhìn */
        const W = SCENE_W, H = SCENE_H;
        for (const x of [90, W - 90]) for (let i = 0; i < 5; i++) solids.push({ x, y: 190 + i * (H - 280) / 4, r: 20, k: i / 7, kind: 'trulong', w: 78, v: i % 3, foot: 8, layout: true });
        /* Ngai rồng cho Hư Vô Chi Chủ, mười hai ghế cho đệ tử, luôn bày sẵn; người ngồi vẽ đè lên lòng ghế */
        const ghe = (x, y, kind, w, f) => solids.push({ x, y: y + 6, r: 0, k: 0, kind, w, v: 0, foot: 52, f, layout: true });
        ghe(W / 2, HU_VO_THRONE_Y, 'phu_po_ngairong_thien', 236, '');
        HU_VO_SEAT_ROWS.forEach(y => HU_VO_SEAT_COLUMNS.forEach(c => ghe(W / 2 + c, y, 'phu_po_ngai_thien', 104, '')));
        for (const s of [-1, 1]) solids.push({ x: W / 2 + s * 230, y: 190, r: 0, k: 0, kind: 'brazier', w: 66, v: 0, foot: 6, layout: true });
    }
    /* Cổng trời, đài lộ thiên: trời sáng, không khí như ngoài trời */
    if (loc.type === 'dungeon' && !loc.seatOnly && ruotSang(loc.id)) return { solids, flats: [], roads: [], biome: B, wild: true, dungeon: true, sang: true, hall: false, dark: sceneryDark(B) };
    return { solids, flats: [], roads: [], biome: { ...B, air: { ...B.air, bits: B.air.bits === 'petal' ? 'mote' : B.air.bits, colors: ['#ffe2a0', '#fff6d8'], n: Math.min(24, B.air.n), cloud: null, sunA: 0 } }, wild: true, dungeon: loc.type === 'dungeon' && !loc.seatOnly, hall: !!loc.seatOnly, dark: sceneryDark(B) };
}

/* ---------- vẽ mặt đất ---------- */
const SceneryGround = {
    cells: new Map(),
    key: '',
    layout: null,
    res: 1,

    reset() { this.cells.clear(); this.key = ''; this.layout = null; },

    /* Bốn ảnh nền là bắt buộc; ảnh vách, thác, hang chỉ cần tải xong (kể cả lỗi) để không nướng thiếu */
    ready(B) {
        return [B.ground, B.road, B.water, 'flag'].map(n => MapArt.get(n)).every(Boolean) && MapArt.settled(B === SCENERY_BASE ? 'cliff' : 'cliffgrey');
    },

    /* Ảnh được nướng thẳng vào nền của nơi này phải về trước; ảnh cây, nhà, đá thì gọi tải luôn nhưng không chờ */
    placeReady(L) {
        const T = terrainActive(), baked = [...MapArt.names('shrub')];
        if (T?.massifs?.length) baked.push(...MapArt.names('waterfall'));
        if (T?.caves?.length) baked.push(...MapArt.names('cave'));
        if (L.dungeon) baked.push(...['lantern', 'crystal', 'basalt', L.biome.wildKinds[0][0]].flatMap(k => MapArt.names(k)));
        new Set(['dais', ...L.solids.map(d => d.kind), ...L.biome.wildKinds.map(k => k[0]), ...(L.wild ? [] : ['crag', 'pine', 'bamboo', 'plum', 'willow'])]).forEach(k => MapArt.names(k).forEach(n => MapArt.need(n)));
        return baked.map(n => MapArt.settled(n)).every(Boolean);
    },

    /* Bờ suối: mép đất sẫm, đá kè rải thưa hai bên */
    banks(g, L) {
        const B = this.layout.biome, r = sceneryRand(L.len * 7 + L.x);
        terrainStrokeLine(g, L, TERRAIN_STREAM_W + 26, sceneryTile(g, B, 'road'));
        terrainStrokeLine(g, L, TERRAIN_STREAM_W + 5, `rgba(${B.ink},.75)`);
        const put = [];
        for (let s = 14; s < L.len; s += 34) for (const side of [-1, 1]) {
            if (r() < 0.35 || L.stones.some(q => Math.abs(q - s) < 40)) { r(); continue; }
            const p = terrainAlong(L, s), o = side * (TERRAIN_STREAM_W / 2 + 9 + r() * 7);
            put.push([p.x - Math.sin(p.a) * o, p.y + Math.cos(p.a) * o, 15 + r() * 24]);
        }
        this.bankRocks = put;
    },

    /* Gom đường, bãi trống, vết đất của cả vùng một lần, kèm lưới ô "đã có vật" để cỏ hoa tránh ra */
    begin(F) {
        const L = sceneState.decor?.layout;
        if (!L) return false;
        const key = `${F.locId}|${F.paths.length}|${L.flats.length}`;
        if (this.key === key) return true;
        this.cells.clear(); this.key = key; this.layout = L; this.mini = null;
        /* Đổi nơi thì bỏ mẫu nền và ảnh thu sẵn của nơi cũ */
        if (MapArt.pats.size > 14 && !owOn(currentLocation())) MapArt.pats.clear();
        if (!owOn(currentLocation())) sceneryScaledCache.clear();
        this.id = F.locId;
        this.seed = hashText(F.locId);
        const roads = L.roads.map(r => ({ ...r }));
        if (!L.dungeon && !L.hall) F.paths.forEach((q, i) => {
            const camp = i < F.paths.length - 2;
            if (!camp) return;
            /* Đường mòn ra ổ quái bắt đầu từ mé gần nhất của bố cục, không cắt ngang sông hay vực */
            const h = L.hubs && L.hubs.reduce((m, p) => (Math.hypot(p[0] - q.x1, p[1] - q.y1) < Math.hypot(m[0] - q.x1, m[1] - q.y1) ? p : m));
            const t = h ? { x0: h[0], y0: h[1], x1: q.x1, y1: q.y1, bx: (h[0] + q.x1) / 2 + (q.y1 - h[1]) * 0.12, by: (h[1] + q.y1) / 2 } : q;
            roads.push({ pts: sceneryCurve(t, 1), w: 84, stone: false });
        });
        this.busy = new Set();
        const mark = (x, y, rx, ry = rx) => {
            for (let i = Math.floor((x - rx) / SCENERY_BUSY); i <= Math.floor((x + rx) / SCENERY_BUSY); i++) for (let j = Math.floor((y - ry) / SCENERY_BUSY); j <= Math.floor((y + ry) / SCENERY_BUSY); j++) {
                const dx = ((i + 0.5) * SCENERY_BUSY - x) / rx, dy = ((j + 0.5) * SCENERY_BUSY - y) / ry;
                if (dx * dx + dy * dy <= 1.1) this.busy.add(i * 4096 + j);
            }
        };
        const box = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
        this.roads = roads.map((r, i) => {
            const b = box(r.pts), pad = r.w;
            r.pts.forEach(p => mark(p[0], p[1], r.w / 2 + 4));
            return { ...r, box: [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], soil: sceneryRibbon(r.pts, r.w + (r.stone ? 26 : 0), 9, i * 1.7 + 1), deck: r.stone ? sceneryRibbon(r.pts, r.w - 8, 0, 0) : null, nm: sceneryNormals(r.pts) };
        });
        this.blobs = L.flats.filter(f => f.t === 'clear').map(f => { mark(f.x, f.y, f.rx, f.ry); return { box: [f.x - f.rx * 1.2, f.y - f.ry * 1.2, f.x + f.rx * 1.2, f.y + f.ry * 1.2], path: sceneryBlob(f.x, f.y, f.rx, f.ry, f.s) }; });
        L.flats.forEach(f => {
            if (f.t === 'pond') mark(f.x, f.y, f.rx + 26, f.ry + 26);
            if (f.t === 'river') f.pts.forEach(p => mark(p[0], p[1], f.w / 2 + 30));
            if (f.t === 'ridge') f.pts.forEach(p => { mark(p[0], p[1], f.w / 2 + 12); mark(p[0], p[1] + 60, f.w / 2 + 8); });
            if (f.t === 'lake' || f.t === 'abyss' || f.t === 'ruin') mark(f.x, f.y, f.rx + 34, f.ry + 34);
            if (f.t === 'terrace') [...f.segs, ...f.stairs.map(x => [x - 70, x + 70])].forEach(([a, b]) => { for (let x = a; x <= b; x += 30) mark(x, f.y + 20, 34, 46); });
            if (f.t === 'wall') for (let i = 0, n = Math.ceil(Math.hypot(f.x1 - f.x0, f.y1 - f.y0) / 30); i <= n; i++) mark(f.x0 + (f.x1 - f.x0) * i / n, f.y0 + (f.y1 - f.y0) * i / n + 22, 40, 62);
            if (f.t === 'luy') for (let i = 0, n = Math.ceil(Math.hypot(f.x1 - f.x0, f.y1 - f.y0) / 40); i <= n; i++) mark(f.x0 + (f.x1 - f.x0) * i / n, f.y0 + (f.y1 - f.y0) * i / n + f.H / 2 - 10, 52, f.H / 2 + 44);
            if (f.t === 'san') for (let x = f.x0; x <= f.x1; x += 60) for (let y = f.y0; y <= f.y1 + 20; y += 60) mark(Math.min(x, f.x1), Math.min(y, f.y1), 54, 54);
            if (f.t === 'garden') { const gw = f.cols * (f.w + f.gx), gh = f.rows * (f.h + f.gy); mark(f.x, f.y, gw * 0.62, gh * 0.72); this.blobs.push({ box: [f.x - gw * 0.7, f.y - gh * 0.8, f.x + gw * 0.7, f.y + gh * 0.8], path: sceneryBlob(f.x, f.y, gw * 0.62, gh * 0.72, f.s, 0.06) }); }
            if (f.t === 'stones') for (let i = 0; i < f.n; i++) mark(f.x + f.dx * i / (f.n - 1), f.y + f.dy * i / (f.n - 1), 26);
        });
        if (L.court) { const p = scenePlaza(); this.court = { x: p.cx, y: p.cy - 26, rx: p.rx * 0.27, ry: p.ry * 0.3 }; mark(this.court.x, this.court.y, this.court.rx + 14, this.court.ry + 14); } else this.court = null;
        return true;
    },

    isBusy(x, y) { return this.busy.has(Math.floor(x / SCENERY_BUSY) * 4096 + Math.floor(y / SCENERY_BUSY)); },

    draw(F, g) {
        if (typeof MapArt === 'undefined' || typeof Path2D === 'undefined' ) return false;
        if (OpenWorld.active()) return OpenGround.draw(F, g);
        const B = sceneryBiome(F.locId);
        const L = sceneState.decor?.layout;
        if (!L || ![this.ready(B), this.placeReady(L)].every(Boolean) || !this.begin(F)) return false;
        const Q = sceneryQuality();
        const res = Math.min(2.5, Math.max(0.5, Math.ceil((F.scaleNow || 1) * 4 - 0.2) / 4));
        if (res !== this.res) { this.res = res; this.cells.clear(); }
        const S = SCENERY_CELL, x0 = Math.floor((F.cam.x - 4) / S), y0 = Math.floor((F.cam.y - 4) / S), x1 = Math.floor((F.cam.x + F.viewWorldW + 4) / S), y1 = Math.floor((F.cam.y + F.viewWorldH + 4) / S);
        for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) g.drawImage(this.cell(i, j), i * S, j * S, S + 0.6, S + 0.6);
        /* Cách vài khung nướng trước một ô viền để bước sang không khựng */
        /* Trần số ô giữ lại: theo bộ nhớ cho phép, nhưng luôn đủ màn hình cộng một vòng viền */
        this.room = Math.max((x1 - x0 + 2) * (y1 - y0 + 2), Math.floor(Q.mb * 1048576 / (4 * (S * res) ** 2)));
        this.beat = ((this.beat || 0) + 1) % Q.ahead;
        const full = this.cells.size >= this.room;
        if (!this.beat && !full) ahead: for (let i = x0 - 1; i <= x1 + 1; i++) for (let j = y0 - 1; j <= y1 + 1; j++) if (!this.cells.has(i * 4096 + j)) { this.cell(i, j); break ahead; }
        return true;
    },

    cell(i, j) {
        const key = i * 4096 + j;
        let c = this.cells.get(key);
        if (c) { this.cells.delete(key); this.cells.set(key, c); return c; }
        /* Vẽ trên một canvas nháp chung rồi sao sang canvas sạch: canvas chỉ chứa một lần dán thì trình duyệt giữ trên GPU,
           dán ra màn hình nhanh hơn khoảng 4 lần so với canvas đã qua hàng nghìn nét vẽ. Ô cũ nhất được dùng lại */
        const size = Math.round(SCENERY_CELL * this.res), k = size / SCENERY_CELL;
        if (!this.work || this.work.width !== size) { this.work = document.createElement('canvas'); this.work.width = this.work.height = size; this.workG = this.work.getContext('2d', { alpha: false }); }
        const g = this.workG;
        g.setTransform(k, 0, 0, k, -i * SCENERY_CELL * k, -j * SCENERY_CELL * k);
        this.paint(g, i, j);
        while (this.cells.size >= (this.room || 24)) { const old = this.cells.keys().next().value; c = this.cells.get(old); this.cells.delete(old); }
        if (!c || c.width !== size) { c = document.createElement('canvas'); c.width = c.height = size; }
        c.getContext('2d', { alpha: false }).drawImage(this.work, 0, 0);
        this.cells.set(key, c);
        return c;
    },

    paint(g, ci, cj) {
        const B = this.layout.biome;
        if (this.layout.dungeon) { this.paintDungeon(g, ci * SCENERY_CELL, cj * SCENERY_CELL, SCENERY_CELL, B); return; }
        if (this.layout.paint) { this.layout.paint(this, g, ci * SCENERY_CELL, cj * SCENERY_CELL, SCENERY_CELL); return; }
        if (this.layout.hall) { this.paintHall(g, ci * SCENERY_CELL, cj * SCENERY_CELL, SCENERY_CELL, B); return; }
        const S = SCENERY_CELL, X = ci * S, Y = cj * S, hit = b => b[0] < X + S + 60 && b[2] > X - 60 && b[1] < Y + S + 60 && b[3] > Y - 60;
        g.fillStyle = sceneryTile(g, B, 'ground'); g.fillRect(X, Y, S, S);
        /* Mảng sáng tối lớn phá nhịp lặp của nền */
        for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
            const r = sceneryRand(this.seed + i * 7919 + j * 104729);
            for (let n = 0; n < 3; n++) sceneryShadow(g, (i + r()) * S, (j + r()) * S, 360 + r() * 460, 200 + r() * 260, 0.16 + r() * 0.2, n % 2 ? B.light : B.dark);
        }
        const roads = this.roads.filter(r => hit(r.box)), blobs = this.blobs.filter(b => hit(b.box)), soil = [...roads.map(r => r.soil), ...blobs.map(b => b.path), ...this.patches(ci, cj)];
        const dirt = sceneryTile(g, B, 'road');
        g.lineJoin = 'round'; g.lineCap = 'round';
        g.strokeStyle = dirt; g.globalAlpha = 0.3; g.lineWidth = 30; soil.forEach(p => g.stroke(p)); g.lineWidth = 14; soil.forEach(p => g.stroke(p)); g.globalAlpha = 1;
        g.strokeStyle = `rgba(${B.ink},${B.snowy ? 0.5 : 0.7})`; g.lineWidth = 3.4; soil.forEach(p => g.stroke(p));
        g.fillStyle = dirt; soil.forEach(p => g.fill(p));
        this.ruts(g, roads.filter(r => !r.stone), B);
        this.paving(g, roads.filter(r => r.stone), B);
        this.layout.flats.forEach(f => {
            if (f.box) { if (hit(f.box)) this.site(g, f, B, sceneryRand(f.s * 9973 + f.x), hit); return; }
            const pad = Math.max(f.rx || 0, f.w || 0, 60) + (f.cols ? f.cols * f.w : 0) + Math.abs(f.dx || 0);
            if (!hit([f.x - pad, f.y - pad, f.x + pad, f.y + pad])) return;
            const r = sceneryRand(f.s * 9973 + f.x);
            if (f.t === 'pond') this.pond(g, f, B, r);
            else if (f.t === 'garden') this.garden(g, f, B, r);
            else if (f.t === 'stones') for (let i = 0; i < f.n; i++) this.slab(g, f.x + f.dx * i / (f.n - 1), f.y + f.dy * i / (f.n - 1) + (i % 2 ? 9 : -9), 20 + r() * 9, 13 + r() * 5, r);
            else if (f.t === 'bush' && !this.isBusy(f.x, f.y)) this.bush(g, f.x, f.y, f.w, B, r);
            else if (f.t === 'slab') this.slab(g, f.x, f.y, f.w, f.w * 0.62, r);
            else if (f.t === 'rock' && (f.over || !this.isBusy(f.x, f.y))) this.rock(g, f.x, f.y, f.w, B, r);
        });
        for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) this.scatter(g, i, j, B, X, Y);
        this.fringe(g, roads, B, X, Y);
        this.bankRocks = null;
        if (!this.arenaMode) terrainBake(g, X, Y, S, this.id);
        if (this.bankRocks) { const q = sceneryRand(this.seed); this.bankRocks.sort((a, b) => a[1] - b[1]).forEach(p => { const o = q(); if (hit([p[0], p[1], p[0], p[1]])) this.rock(g, p[0], p[1], p[2], B, sceneryRand(p[0] + o * 9)); }); }
    },

    /* Vết đất trống loang lổ giữa cỏ */
    patches(ci, cj) {
        const S = SCENERY_CELL, out = [];
        for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
            const r = sceneryRand(this.seed + i * 31337 + j * 6007);
            if (r() > this.layout.biome.patch) continue;
            const x = (i + r()) * S, y = (j + r()) * S;
            out.push(sceneryBlob(x, y, 40 + r() * 80, 18 + r() * 30, r() * 9, 0.3));
        }
        return out;
    },

    ruts(g, roads, B) {
        roads.forEach(r => [[-0.2, 5, 0.13], [0.17, 4, 0.12], [0.02, 3, 0.07]].forEach(([k, w, a]) => {
            g.strokeStyle = `rgba(${B.ink},${a})`; g.lineWidth = w; g.setLineDash([46, 26, 18, 40]);
            g.beginPath(); r.pts.forEach((p, i) => { const o = r.w * k + Math.sin(i * 0.5) * 3; (i ? g.lineTo : g.moveTo).call(g, p[0] + r.nm[i][0] * o, p[1] + r.nm[i][1] * o); }); g.stroke();
        }));
        g.setLineDash([]);
    },

    /* Đường lát đá: bó vỉa trước, rồi nền vữa, rồi đá. Chia lớp cho cả nhóm để ngã ba không bị vỉa cắt ngang */
    paving(g, roads, B) {
        const court = this.court, ring = court && new Path2D();
        if (ring) ring.ellipse(court.x, court.y, court.rx, court.ry, 0, 0, SCENERY_TAU);
        const edge = (color, w, dash) => {
            g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []); g.lineCap = 'butt';
            roads.forEach(r => [-1, 1].forEach(s => { g.beginPath(); r.pts.forEach((p, i) => { const o = s * r.w / 2; (i ? g.lineTo : g.moveTo).call(g, p[0] + r.nm[i][0] * o, p[1] + r.nm[i][1] * o); }); g.stroke(); }));
            if (ring) { g.beginPath(); g.ellipse(court.x, court.y, court.rx + 6, court.ry + 6, 0, 0, SCENERY_TAU); g.stroke(); }
        };
        if (!roads.length && !ring) return;
        edge('rgba(66,56,44,.85)', 17); edge(B.curb, 13); edge('rgba(255,250,228,.3)', 4); edge('rgba(66,56,44,.7)', 13, [2, 25]);
        g.setLineDash([]);
        g.fillStyle = B.mortar; roads.forEach(r => g.fill(r.deck)); if (ring) g.fill(ring);
        const flag = sceneryTile(g, B, 'flag', 576);
        g.fillStyle = flag; roads.forEach(r => g.fill(r.deck));
        if (!ring) return;
        /* Sân giữa: các vòng đá ghép quanh tâm */
        this.disc(g, court.x, court.y, court.rx - 8, court.ry - 8, B, this.seed);
    },

    /* Hầm ngục: khối đá đặc, nền lát, tường gạch có bóng chân, thảm và vòng trận ở phòng chính */
    paintDungeon(g, X, Y, S, B) {
        const D = this.fakeD || terrainActive()?.dungeon, C = this.layout.dark;
        g.fillStyle = MapArt.graded(g, 'cliffgrey', 460, C.rock); g.fillRect(X, Y, S, S);
        if (!D) return;
        const near = D.rects.filter(r => r.x < X + S + 60 && r.x + r.w > X - 60 && r.y < Y + S + 60 && r.y + r.h > Y - 110), each = f => near.forEach(f);
        g.fillStyle = 'rgba(8,6,14,.5)'; each(r => g.fillRect(r.x - 16, r.y - 16, r.w + 32, r.h + 32));
        g.fillStyle = C.edge; each(r => g.fillRect(r.x - 9, r.y - 9, r.w + 18, r.h + 18));
        g.fillStyle = C.ink; each(r => g.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6));
        g.fillStyle = C.mortar; each(r => g.fillRect(r.x, r.y, r.w, r.h));
        g.fillStyle = MapArt.graded(g, 'flag', 620, C.floor); each(r => g.fillRect(r.x, r.y, r.w, r.h));
        const inside = (x, y) => near.some(r => x > r.x + 14 && x < r.x + r.w - 14 && y > r.y + 60 && y < r.y + r.h - 10);
        for (let i = Math.floor(X / S) - 1; i <= Math.floor(X / S) + 1; i++) for (let j = Math.floor(Y / S) - 1; j <= Math.floor(Y / S) + 1; j++) {
            const r = sceneryRand(this.seed + i * 911 + j * 3571);
            for (let n = 0; n < 4; n++) { const x = (i + r()) * S, y = (j + r()) * S; if (inside(x, y)) sceneryShadow(g, x, y, 260 + r() * 320, 150 + r() * 160, 0.3, n % 2 ? C.lit : '8,6,14'); }
            for (let n = 0; n < 12; n++) { const x = (i + r()) * S, y = (j + r()) * S, q = r(), rr = sceneryRand(x + y * 3); if (!inside(x, y)) continue; if (q < 0.55) this.rock(g, x, y, 7 + q * 32, C.B, rr); else if (q < 0.8) { g.strokeStyle = C.ink; g.globalAlpha = 0.6; g.lineWidth = 1.6; let a = x, b = y; g.beginPath(); g.moveTo(a, b); for (let k = 0; k < 6; k++) { a += (rr() - 0.4) * 34; b += (rr() - 0.4) * 22; g.lineTo(a, b); } g.stroke(); g.globalAlpha = 1; } else this.tuft(g, x, y, 9 + q * 7, C.B, rr); }
        }
        /* Mặt tường phía bắc */
        D.faces.forEach(f => {
            if (f.x > X + S || f.x + f.w < X || f.y > Y + S + 60 || f.y + 90 < Y) return;
            const H = 54; g.fillStyle = C.wall[1]; g.fillRect(f.x, f.y - 2, f.w + 0.6, H);
            for (let k = 0; k < 4; k++) { const y = f.y - 2 + k * 13.5, off = (k % 2) * 12, r = sceneryRand(Math.round(f.x) * 7 + k * 131 + f.y); g.fillStyle = C.wall[r() < 0.3 ? 2 : r() < 0.5 ? 0 : 1]; g.fillRect(f.x + 0.8, y + 0.8, f.w - 1, 12); g.fillStyle = 'rgba(255,246,224,.16)'; g.fillRect(f.x + 0.8, y + 0.8, f.w - 1, 2); g.fillStyle = C.ink; g.fillRect(f.x, y + 12.4, f.w + 0.6, 1.6); if ((Math.round(f.x / 24) + k) % 2 === 0) g.fillRect(f.x + off * 0.4, y, 1.7, 13); }
            g.fillStyle = C.ink; g.fillRect(f.x, f.y - 4, f.w + 0.6, 3); g.fillRect(f.x, f.y + H - 3, f.w + 0.6, 2.4);
            const d = g.createLinearGradient(0, f.y + H, 0, f.y + H + 42); d.addColorStop(0, 'rgba(6,4,12,.6)'); d.addColorStop(1, 'rgba(6,4,12,0)'); g.fillStyle = d; g.fillRect(f.x, f.y + H, f.w + 0.6, 42);
        });
        const ring = (cx, cy, rx, ry) => { this.disc(g, cx, cy, rx, ry, C.B, this.seed + rx); };
        const br = D.bossRoom, h = D.hall, bx = br.x + br.w / 2, by = br.y + br.h / 2;
        if (br.x < X + S && br.x + br.w > X && br.y < Y + S && br.y + br.h > Y) {
            ring(bx, by + 20, 230, 128); g.save(); g.translate(bx, by + 20); g.scale(1, 0.56); g.strokeStyle = C.sigil; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 190, 0, SCENERY_TAU); g.stroke(); g.lineWidth = 3.4;
            for (let k = 0; k < 8; k++) { const a = k * SCENERY_TAU / 8; g.beginPath(); g.moveTo(Math.cos(a) * 190, Math.sin(a) * 190); g.lineTo(Math.cos(a + 2.356) * 190, Math.sin(a + 2.356) * 190); g.stroke(); } g.restore();
        }
        const rails = D.theme === 'mine';
        if (rails && h.x < X + S && h.x + h.w > X && h.y < Y + S && h.y + h.h > Y) {
            /* Mỏ: đường ray xe quặng chạy dọc sảnh, tà vẹt gỗ, than vụn hai bên */
            const cx = h.x + h.w / 2, y0 = h.y + 54, y1 = h.y + h.h, r = sceneryRand(this.seed + 77);
            for (let y = y0; y < y1; y += 9) for (const k of [-1, 1]) { const x = cx + k * (18 + r() * 62), q = 2 + r() * 7; g.fillStyle = r() < 0.12 ? 'rgba(150,226,255,.75)' : ['#17131a', '#231d24', '#332b30'][r() * 3 | 0]; g.beginPath(); g.moveTo(x - q, y); g.lineTo(x - q * 0.3, y - q * 0.8); g.lineTo(x + q * 0.8, y - q * 0.4); g.lineTo(x + q, y + q * 0.4); g.fill(); }
            for (let y = y0 + 8; y < y1; y += 30) { const t = (r() - 0.5) * 5; g.save(); g.translate(cx + t, y); g.rotate((r() - 0.5) * 0.05); g.fillStyle = '#17100c'; g.fillRect(-56, -8, 112, 17); g.fillStyle = r() < 0.5 ? '#5a3d28' : '#4b3221'; g.fillRect(-53, -6, 106, 12); g.fillStyle = 'rgba(255,220,170,.16)'; g.fillRect(-53, -6, 106, 3); g.restore(); }
            for (const k of [-1, 1]) { const x = cx + k * 32; g.fillStyle = '#121016'; g.fillRect(x - 6, y0, 12, y1 - y0); g.fillStyle = '#6d7480'; g.fillRect(x - 4, y0, 8, y1 - y0); g.fillStyle = '#b9c2cc'; g.fillRect(x - 3, y0, 2.4, y1 - y0); }
        }
        if (!rails && h.x < X + S && h.x + h.w > X && h.y < Y + S && h.y + h.h > Y) {
            const cw = 128, cx = h.x + h.w / 2; g.fillStyle = C.ink; g.fillRect(cx - cw / 2 - 3, h.y + 54, cw + 6, h.h - 54); g.fillStyle = C.carpet; g.fillRect(cx - cw / 2, h.y + 54, cw, h.h - 54); g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(cx - cw / 2, h.y + 54, cw * 0.3, h.h);
            g.strokeStyle = '#cfa24c'; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * (cw / 2 - 9), h.y + 54); g.lineTo(cx + k * (cw / 2 - 9), h.y + h.h); g.stroke(); }
            g.lineWidth = 2; for (let y = h.y + 90; y < h.y + h.h; y += 64) { g.beginPath(); g.moveTo(cx, y - 18); g.lineTo(cx + 17, y); g.lineTo(cx, y + 18); g.lineTo(cx - 17, y); g.closePath(); g.stroke(); }
        }
        const stand = (kind, x, y, w, v = 0, f = null) => { if (x + w < X || x - w > X + S || y + 60 < Y || y - w * 3 > Y + S) return; const im = sceneryScaled(kind, v, w, this.res, false, f ?? sceneryFilter(kind, B)); if (!im) return; const H = w * im.height / im.width; sceneryShadow(g, x + w * 0.1, y, w * 1.4, w * 0.44, 0.7); g.drawImage(im, x - w / 2, y - H + 4, w, H); };
        const items = [...D.props.map(p => ({ ...p })), ...D.lanterns.map(l => ({ x: l.x, y: l.y, kind: 'lamp', s: 0 }))].sort((a, b) => a.y - b.y);
        const rockKind = B.wildKinds[0][0];
        items.forEach(p => { const v = Math.floor(p.s * 3); if (p.kind === 'lamp') stand('lantern', p.x, p.y + 6, 44); else if (p.kind === 'tomb') stand('grave', p.x, p.y + 14, 84, v); else if (p.kind === 'mine') stand('crystal', p.x, p.y + 18, 120); else if (p.kind === 'palace') stand('pillar', p.x, p.y + 10, 84, v); else if (p.kind === 'abyss') stand(v ? 'basalt' : 'ribs', p.x, p.y + 16, v ? 130 : 190, v); else stand(rockKind, p.x, p.y + 16, 120, v); });
    },

    /* Sảnh một ghế: sàn đá lát cả phòng, vòng đá đồng tâm và viền bậc */
    paintHall(g, X, Y, S, B) {
        g.fillStyle = B.mortar; g.fillRect(X, Y, S, S); g.fillStyle = sceneryTile(g, B, 'flag', 620); g.fillRect(X, Y, S, S);
        const cx = SCENE_W / 2, cy = SCENE_H / 2 + 40; this.disc(g, cx, cy, 330, 190, B, this.seed);
        g.strokeStyle = `rgba(${B.ink},.8)`; g.lineWidth = 26; g.strokeRect(20, 20, SCENE_W - 40, SCENE_H - 40); g.strokeStyle = B.curb; g.lineWidth = 16; g.strokeRect(20, 20, SCENE_W - 40, SCENE_H - 40);
        const r = sceneryRand(this.seed); for (let i = 0; i < 70; i++) { const x = r() * SCENE_W, y = r() * SCENE_H; g.fillStyle = '#fff'; g.globalAlpha = 0.2 + r() * 0.5; if (B.starry) { g.beginPath(); g.arc(x, y, 0.6 + r() * 1.5, 0, SCENERY_TAU); g.fill(); } } g.globalAlpha = 1;
    },

    /* Vòng đá ghép đồng tâm */
    disc(g, cx, cy, rx, ry, B, seed) {
        const r = sceneryRand(seed + 5), hex = B.curb, base = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16));
        g.fillStyle = `rgba(${B.ink},.9)`; g.beginPath(); g.ellipse(cx, cy, rx + 12, ry + 12, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = B.mortar; g.beginPath(); g.ellipse(cx, cy, rx + 8, ry + 8, 0, 0, SCENERY_TAU); g.fill();
        for (let k = 0; k < 5; k++) { const f0 = k / 5, f1 = (k + 1) / 5, n = k ? 6 + k * 5 : 1; for (let i = 0; i < n; i++) { const a0 = (i + (k % 2) * 0.5) / n * SCENERY_TAU + 0.012 / (k + 0.4), a1 = (i + 1 + (k % 2) * 0.5) / n * SCENERY_TAU - 0.012 / (k + 0.4), t = 0.82 + r() * 0.2; g.beginPath(); if (!k) g.ellipse(cx, cy, rx * f1 - 3, ry * f1 - 2, 0, 0, SCENERY_TAU); else { g.ellipse(cx, cy, rx * f1 - 2, ry * f1 - 2, 0, a0, a1); g.ellipse(cx, cy, rx * f0 + 2, ry * f0 + 1, 0, a1, a0, true); g.closePath(); } g.fillStyle = `rgb(${base.map(v => Math.round(v * t)).join()})`; g.fill(); g.strokeStyle = `rgba(${B.ink},.9)`; g.lineWidth = 1.9; g.stroke(); } }
    },

    slab(g, x, y, rx, ry, r, cold = this.layout.biome.snowy) {
        const p = sceneryBlob(x, y, rx, ry, r() * 9, 0.12, 14), t = 164 + r() * 26;
        g.fillStyle = 'rgba(60,50,34,.28)'; g.beginPath(); g.ellipse(x + 2, y + 4, rx, ry, 0, 0, SCENERY_TAU); g.fill();
        g.fillStyle = `rgb(${[1, 3, 5].map(k => Math.min(255, Math.round(parseInt(this.layout.biome.curb.slice(k, k + 2), 16) * t / 186))).join()})`; g.fill(p);
        g.save(); g.clip(p); g.fillStyle = 'rgba(255,250,226,.35)'; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.4, rx * 0.8, ry * 0.6, 0, 0, SCENERY_TAU); g.fill(); g.restore();
        g.strokeStyle = cold ? 'rgba(46,58,84,.92)' : 'rgba(52,43,33,.92)'; g.lineWidth = 2; g.stroke(p);
    },

    /* Tảng đá: mặt trên sáng, sườn trái trung, sườn phải tối, vệt nứt, rêu hoặc tuyết phủ, viền mực đậm */
    rock(g, x, y, w, B, r) {
        const h = w * (0.66 + r() * 0.24), n = w > 24 ? 11 : 8, pts = [], tilt = (r() - 0.5) * 0.3;
        for (let i = 0; i < n; i++) { const a = i / n * SCENERY_TAU + (r() - 0.5) * 0.34, k = 0.84 + r() * 0.24, low = Math.sin(a) > 0.2; pts.push([x + Math.cos(a) * w / 2 * k * (low ? 1.06 : 1), y - h * 0.42 + Math.sin(a) * h / 2 * k * (low ? 0.78 : 1.04) + Math.cos(a) * h * tilt * 0.3]); }
        const path = new Path2D(); pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]))); path.closePath();
        sceneryShadow(g, x + w * 0.12, y + h * 0.02, w * 1.5, h * 0.62, 0.55);
        g.fillStyle = B.rock[0]; g.fill(path);
        g.save(); g.clip(path); g.lineJoin = 'round';
        const mx = x + w * (0.02 + r() * 0.14), my = y - h * (0.5 + r() * 0.1);
        /* sườn tối bên phải, có mảng đậm sát chân */
        g.fillStyle = B.rock[2]; g.beginPath(); g.moveTo(mx + w * 0.16, y - h * 1.1); g.lineTo(mx, my); g.lineTo(mx + w * 0.1, y + h * 0.4); g.lineTo(x + w, y + h); g.lineTo(x + w, y - h * 1.2); g.fill();
        g.fillStyle = `rgba(${B.ink},.28)`; g.beginPath(); g.moveTo(x + w * 0.6, y - h * 0.5); g.lineTo(mx + w * 0.2, y - h * 0.1); g.lineTo(x - w * 0.6, y - h * 0.02); g.lineTo(x - w * 0.6, y + h); g.lineTo(x + w * 0.7, y + h); g.fill();
        /* mặt trên hứng sáng */
        g.fillStyle = B.rock[1]; g.beginPath(); g.moveTo(x - w * 0.7, y - h * 1.2); g.lineTo(x + w * 0.5, y - h * 1.2); g.lineTo(mx + w * 0.2, y - h * 0.78); g.lineTo(mx, my); g.lineTo(x - w * 0.24, y - h * 0.44); g.lineTo(x - w * 0.7, y - h * 0.5); g.fill();
        g.fillStyle = 'rgba(255,250,230,.38)'; g.beginPath(); g.moveTo(x - w * 0.42, y - h * 0.72); g.lineTo(x - w * 0.1, y - h * 0.98); g.lineTo(x + w * 0.14, y - h * 0.86); g.lineTo(x - w * 0.16, y - h * 0.62); g.fill();
        if (w > 16) {
            g.strokeStyle = `rgba(${B.ink},.5)`; g.lineWidth = Math.max(0.8, w / 48);
            for (let k = 0; k < (w > 34 ? 4 : 2); k++) { let a = x + (r() - 0.5) * w * 0.7, b = y - h * (0.2 + r() * 0.55); g.beginPath(); g.moveTo(a, b); for (let q = 0; q < 3; q++) { a += (r() - 0.35) * w * 0.12; b += h * (0.05 + r() * 0.09); g.lineTo(a, b); } g.stroke(); }
            g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + w * 0.07, y - h * 0.18); g.stroke();
        }
        if (B.snowy) {
            g.fillStyle = B.cap; g.beginPath(); g.moveTo(x - w * 0.7, y - h * 1.2); g.lineTo(x + w * 0.7, y - h * 1.2); g.lineTo(x + w * 0.42, y - h * 0.62); for (let k = 0; k <= 6; k++) g.lineTo(x + w * (0.4 - k * 0.14), y - h * (k % 2 ? 0.58 : 0.74) - h * 0.06 * r()); g.fill();
            g.fillStyle = 'rgba(150,180,214,.55)'; g.beginPath(); g.ellipse(x + w * 0.24, y - h * 0.76, w * 0.2, h * 0.07, 0.2, 0, SCENERY_TAU); g.fill();
        } else if (w > 14) for (let k = 0; k < w * 0.7; k++) { const a = r() * Math.PI, q = Math.sqrt(r()); g.fillStyle = k % 3 ? B.cap : `rgb(${B.tuft[1]})`; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(x - w * 0.1 + Math.cos(a) * q * w * 0.36, y - h * 0.98 + Math.sin(a) * q * h * 0.26, 1 + r() * w * 0.035, 0.8 + r() * w * 0.022, 0, 0, SCENERY_TAU); g.fill(); }
        g.globalAlpha = 1;
        g.restore();
        g.strokeStyle = `rgba(${B.ink},.95)`; g.lineJoin = 'round'; g.lineWidth = Math.min(2.6, 1.1 + w / 42); g.stroke(path);
    },

    /* Bụi lá: lõi tối, nhiều lớp lá nhọn sáng dần lên phía trái trên */
    bush(g, x, y, w, B, r) {
        const v = B.shrub && r() < 0.6 ? B.shrub : [0, 0, 2, 1][Math.floor(r() * 4)], im = sceneryScaled('shrub', v, Math.round(w / 6) * 8, Math.max(1, this.res), r() < 0.5, sceneryFilter('shrub', B));
        if (im) { const W = Math.round(w / 6) * 8, h = W * im.height / im.width; sceneryShadow(g, x + W * 0.08, y, W * 1.35, W * 0.42, 0.55); g.drawImage(im, x - W / 2, y - h * 0.93, W, h); return; }
        sceneryShadow(g, x + w * 0.1, y, w * 1.5, w * 0.5, 0.5);
        const leaf = (cx, cy, l, a, fill, line) => { g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.3, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.3, 0, 0); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } g.restore(); };
        const dome = (k, a) => [x + Math.cos(a) * w * 0.42 * k, y - w * 0.2 + Math.sin(a) * w * 0.24 * k];
        const line = `rgba(${B.ink},.9)`, mid = B.bush[0].split(',').map(v => Math.round(v * 0.68)).join(',');
        for (let i = 0; i < 26; i++) { const a = i / 26 * SCENERY_TAU, p = dome(0.8, a); leaf(p[0], p[1], w * (0.17 + r() * 0.07), a + (r() - 0.5) * 0.7, `rgb(${mid})`, line); }
        g.fillStyle = `rgb(${mid})`; g.beginPath(); g.ellipse(x, y - w * 0.2, w * 0.4, w * 0.24, 0, 0, SCENERY_TAU); g.fill();
        const n = Math.round(30 + w);
        for (let i = 0; i < n; i++) { const t = i / n, a = r() * SCENERY_TAU, p = dome(Math.sqrt(r()) * (1 - t * 0.35), a); leaf(p[0] - w * 0.05 * t, p[1] - w * 0.07 * t, w * (0.13 + r() * 0.07), a * 0.6 - 0.9 + r() * 1.2 - Math.PI * 0.25, `rgb(${B.bush[t < 0.35 ? 0 : t < 0.74 ? 1 : 2]})`, t < 0.35 ? null : `rgba(${B.ink},.35)`); }
        if (!B.bare && r() < 0.5) { const col = B.petals[Math.floor(r() * B.petals.length)]; for (let i = 0; i < 8; i++) { const p = dome(Math.sqrt(r()) * 0.85, r() * SCENERY_TAU); for (let q = 0; q < 5; q++) { const a = q * 1.257; g.fillStyle = col; g.beginPath(); g.arc(p[0] + Math.cos(a) * 1.9, p[1] - w * 0.06 + Math.sin(a) * 1.6, 1.5, 0, SCENERY_TAU); g.fill(); } g.fillStyle = '#c98f2e'; g.beginPath(); g.arc(p[0], p[1] - w * 0.06, 1.1, 0, SCENERY_TAU); g.fill(); } }
    },

    tuft(g, x, y, s, B, r) {
        const n = 4 + Math.floor(r() * 4);
        for (let i = 0; i < n; i++) {
            const k = (i / (n - 1) - 0.5) * 2, h = s * (1 - Math.abs(k) * 0.35) * (0.8 + r() * 0.4), tx = x + k * s * 0.62, bx = x + k * s * 0.16, w = 1.5 + s * 0.05;
            g.beginPath(); g.moveTo(bx - w / 2, y); g.quadraticCurveTo(x + k * s * 0.22, y - h * 0.6, tx, y - h); g.quadraticCurveTo(x + k * s * 0.36, y - h * 0.5, bx + w / 2, y); g.closePath();
            g.fillStyle = `rgb(${B.tuft[i % 2]})`; g.fill(); g.strokeStyle = `rgba(${B.ink},.6)`; g.lineWidth = 0.8; g.stroke();
        }
    },

    /* Bỉ ngạn: cọng trần, cánh cong ngược, nhị dài */
    spiderLily(g, x, y, h, B, r) {
        g.strokeStyle = `rgb(${B.tuft[1]})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
        for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI, l = h * (0.42 + r() * 0.12), cx = Math.cos(a), cy = Math.sin(a); for (const [col, w] of [['rgba(60,6,14,.9)', 3], [B.petals[i % B.petals.length], 1.9]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + cx * l * 0.9, y - h + cy * l * 0.9 - 3, x + cx * l * 1.1, y - h + cy * l * 0.35 + 2); g.stroke(); } }
        g.strokeStyle = 'rgba(255,170,150,.85)'; g.lineWidth = 0.8; for (let i = 0; i < 6; i++) { const a = -2.7 + i * 0.45; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + Math.cos(a) * h * 0.4, y - h * 1.3, x + Math.cos(a) * h * 0.72, y - h + Math.sin(a) * h * 0.62); g.stroke(); }
    },

    /* Cỏ, hoa, sỏi rải theo cụm; tránh đường, sân, ao, vườn */
    scatter(g, ci, cj, B, X, Y) {
        const S = SCENERY_CELL, r = sceneryRand(this.seed + ci * 15485863 % 99991 + cj * 32452843 % 99989 + 3), T = terrainActive();
        const seen = (x, y, p) => x > X - p && x < X + S + p && y > Y - p && y < Y + S + p;
        const inside = (x, y) => T?.massifs?.some(m => Math.hypot(m.x - x, m.y - y) < m.R * 1.25 || Math.hypot(m.x - x, m.y + m.rings[0].face * 0.5 - y) < m.R * 1.08 + m.rings[0].face * 0.5);
        for (let c = 0; c < 15; c++) {
            const gx = (ci + r()) * S, gy = (cj + r()) * S, type = r(), n = 3 + Math.floor(r() * 6), col = B.petals[Math.floor(r() * B.petals.length)];
            for (let i = 0; i < n; i++) {
                const x = gx + (r() - 0.5) * 120, y = gy + (r() - 0.5) * 66, s = r(), one = sceneryRand(x * 13 + y * 7);
                if (!seen(x, y, 60) || this.isBusy(x, y) || inside(x, y)) continue;
                if (type < 0.5) this.tuft(g, x, y, 9 + s * 13, B, one);
                else if (type < 0.72 && (!B.bare || B.flower)) {
                    if (s < 0.4) this.tuft(g, x, y, 9 + s * 8, B, one);
                    if (B.flower === 'spider') { this.spiderLily(g, x, y, 15 + s * 9, B, one); continue; }
                    for (let k = 0; k < 3; k++) { const fx = x + (one() - 0.5) * 22, fy = y + (one() - 0.5) * 12; g.fillStyle = `rgba(${B.ink},.35)`; g.beginPath(); g.arc(fx + 0.6, fy + 0.8, 2.7, 0, SCENERY_TAU); g.fill(); g.fillStyle = col; for (let q = 0; q < 5; q++) { const a = q * 1.257; g.beginPath(); g.arc(fx + Math.cos(a) * 1.6, fy + Math.sin(a) * 1.3, 1.2, 0, SCENERY_TAU); g.fill(); } g.fillStyle = '#c99a3a'; g.beginPath(); g.arc(fx, fy, 0.9, 0, SCENERY_TAU); g.fill(); }
                } else if (type < 0.88) { if (i < 4) this.rock(g, x, y, 7 + s * s * 26, B, one); }
                else if (i < 2) this.bush(g, x, y, 28 + s * 26, B, one);
            }
        }
    },

    /* Cỏ mọc lấn mép đường và đá cuội rơi dọc lề */
    fringe(g, roads, B, X, Y) {
        const S = SCENERY_CELL;
        roads.forEach((q, n) => q.pts.forEach((p, i) => {
            if (p[0] < X - 120 || p[0] > X + S + 120 || p[1] < Y - 120 || p[1] > Y + S + 120) return;
            const r = sceneryRand(p[0] * 3 + p[1] * 11 + n);
            for (const s of [-1, 1]) {
                const o = s * (q.w / 2 + (q.stone ? 15 : 3) + r() * 8), x = p[0] + q.nm[i][0] * o, y = p[1] + q.nm[i][1] * o, k = r(), z = r();
                if (this.roads.some(t => t !== q && t.box[0] < x && t.box[2] > x && t.box[1] < y && t.box[3] > y && t.pts.some(v => Math.hypot(v[0] - x, v[1] - y) < t.w / 2 + 8))) continue;
                if (this.court && Math.hypot((x - this.court.x) / (this.court.rx + 14), (y - this.court.y) / (this.court.ry + 14)) < 1) continue;
                if (k < 0.4) this.tuft(g, x, y + 3, 7 + z * 10, B, r); else if (k < 0.5) this.rock(g, x, y, 6 + z * 13, B, r); else if (k < 0.53) this.bush(g, x + s * q.nm[i][0] * 14, y + s * q.nm[i][1] * 14, 26 + z * 20, B, r);
            }
        }));
    },

    pond(g, f, B, r) {
        const shore = sceneryBlob(f.x, f.y, f.rx + 14, f.ry + 12, f.s, 0.07), water = sceneryBlob(f.x, f.y, f.rx, f.ry, f.s, 0.07);
        g.fillStyle = `rgba(${B.ink},.3)`; g.fill(shore);
        g.fillStyle = sceneryTile(g, B, 'water'); g.fill(water);
        /* Bọt trắng men bờ và bóng đá đổ xuống nước */
        g.save(); g.clip(water);
        g.strokeStyle = `rgba(${B.snowy ? '60,104,150' : B === SCENERY_BASE ? '18,58,66' : B.ink},.45)`; g.lineWidth = 26; g.stroke(water);
        for (const [d, w, a] of [[0.955, 2.4, 0.9], [0.9, 1.3, 0.55]]) { g.strokeStyle = `rgba(${B.lava ? '255,236,150' : '240,252,250'},${a})`; g.lineWidth = w; g.setLineDash(d > 0.92 ? [70, 9, 34, 14] : [26, 30, 12, 44]); g.stroke(sceneryBlob(f.x, f.y + 3, f.rx * d - 6, f.ry * d - 7, f.s, 0.075, 64)); }
        g.setLineDash([]); g.restore();
        g.save(); g.clip(water);
        if (B.starry) for (let i = 0; i < 40; i++) { const a = r() * SCENERY_TAU, k = Math.sqrt(r()), q = 0.6 + r() * 1.6; g.fillStyle = ['#ffffff', '#cfc4ff', '#a4f0ff'][i % 3]; g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(f.x + Math.cos(a) * f.rx * k, f.y + Math.sin(a) * f.ry * k, q, 0, SCENERY_TAU); g.fill(); } g.globalAlpha = 1;
        const shade = g.createLinearGradient(0, f.y - f.ry, 0, f.y + f.ry); shade.addColorStop(0, `rgba(${B.snowy ? '70,110,150' : B.ink},.45)`); shade.addColorStop(0.35, `rgba(${B.ink},0)`); shade.addColorStop(1, `rgba(${B.light},.2)`);
        g.fillStyle = shade; g.fillRect(f.x - f.rx * 1.3, f.y - f.ry * 1.3, f.rx * 2.6, f.ry * 2.6);
        if (B.snowy) {
            g.strokeStyle = 'rgba(250,254,255,.85)'; g.lineWidth = 1.3;
            for (let i = 0; i < 6; i++) { let x = f.x + (r() - 0.5) * f.rx * 1.5, y = f.y + (r() - 0.5) * f.ry * 1.4, a = r() * 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 20; y += Math.sin(a) * 11; g.lineTo(x, y); } g.stroke(); }
        } else if (!B.bare && !B.starry && (!B.waterRamp || B.lily)) for (let i = 0; i < 9; i++) {
            /* Lá súng: phiến dẹt có khía, viền mảnh; thỉnh thoảng một bông sen */
            const a = r() * SCENERY_TAU, k = 0.45 + r() * 0.42, x = f.x + Math.cos(a) * f.rx * k, y = f.y + Math.sin(a) * f.ry * k, w = 12 + r() * 13, n = r() * SCENERY_TAU;
            g.fillStyle = 'rgba(20,56,58,.35)'; g.beginPath(); g.ellipse(x + 2, y + 3, w, w * 0.55, 0, 0, SCENERY_TAU); g.fill();
            g.beginPath(); g.moveTo(x, y); g.ellipse(x, y, w, w * 0.55, 0, n, n + 5.75); g.closePath(); g.fillStyle = i % 3 ? '#5f8a44' : '#7ba04e'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(196,214,122,.45)'; g.beginPath(); g.ellipse(x - w * 0.25, y - w * 0.18, w * 0.7, w * 0.3, 0, 0, SCENERY_TAU); g.fill(); g.strokeStyle = 'rgba(40,66,30,.4)'; g.lineWidth = 0.8; for (let q = 0; q < 7; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q * 0.9) * w, y + Math.sin(q * 0.9) * w * 0.55); g.stroke(); } g.restore(); g.beginPath(); g.moveTo(x, y); g.ellipse(x, y, w, w * 0.55, 0, n, n + 5.75); g.closePath(); g.strokeStyle = 'rgba(28,42,20,.95)'; g.lineWidth = 1.6; g.stroke();
            if (r() < 0.4) for (const [n2, l, c] of [[7, 7, '#d991a8'], [5, 4.6, '#f3cdd6']]) for (let q = 0; q < n2; q++) { const b = -Math.PI * (0.04 + 0.92 * q / (n2 - 1)); g.beginPath(); g.ellipse(x + Math.cos(b) * l * 0.6, y - 2 + Math.sin(b) * l * 0.7, l * 0.62, l * 0.3, b, 0, SCENERY_TAU); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(120,52,72,.55)'; g.lineWidth = 0.6; g.stroke(); }
        }
        g.restore();
        g.strokeStyle = `rgba(${B.ink},.9)`; g.lineWidth = 2; g.stroke(water);
        /* Đá kè quanh bờ, to nhỏ xen kẽ: vẽ từ trên xuống để viên gần che viên xa */
        const n = Math.round((f.rx + f.ry) / 12.5), ring = [];
        for (let i = 0; i < n; i++) { const a = (i + r() * 0.4) / n * SCENERY_TAU, big = r() < 0.3; ring.push([f.x + Math.cos(a) * (f.rx + 9), f.y + Math.sin(a) * (f.ry + 7) + (big ? 14 : 9), big ? 58 + r() * 30 : 30 + r() * 20]); if (r() < 0.45) ring.push([f.x + Math.cos(a + 0.12) * (f.rx + 34), f.y + Math.sin(a + 0.12) * (f.ry + 26) + 10, 14 + r() * 16]); if (r() < 0.34) ring.push([f.x + Math.cos(a) * (f.rx + 32), f.y + Math.sin(a) * (f.ry + 24) + 8, 40 + r() * 26, 1]); }
        ring.sort((a, b) => a[1] - b[1]).forEach(p => (p[3] ? this.bush(g, p[0], p[1], p[2], B, r) : this.rock(g, p[0], p[1], p[2], B, r)));
        for (let i = 0; i < 6; i++) { const a = r() * SCENERY_TAU; this.tuft(g, f.x + Math.cos(a) * (f.rx + 24), f.y + Math.sin(a) * (f.ry + 20) + 6, 16 + r() * 12, B, r); }
        if (!B.snowy && !B.bare && !B.starry && (!B.waterRamp || B.lily)) for (const [k, m] of [[-0.82, 5], [0.7, 4]]) for (let i = 0; i < m; i++) {
            const x = f.x + f.rx * k + (r() - 0.5) * 30, y = f.y - f.ry * 0.42 + (r() - 0.5) * 16, h = 44 + r() * 26, l = (r() - 0.5) * 12;
            g.strokeStyle = '#6f8240'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.3, y - h * 0.6, x + l, y - h); g.stroke();
            g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - l, y - h * 0.5, x - l * 2 - 6, y - h * 0.72); g.stroke();
            g.save(); g.translate(x + l, y - h); g.rotate(l * 0.02); g.fillStyle = '#6e4a2c'; g.strokeStyle = 'rgba(50,32,18,.9)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 3.2, 9, 0, 0, SCENERY_TAU); g.fill(); g.stroke(); g.restore();
        }
    },

    /* Luống thuốc: ô đất xới có viền, hàng mầm; lối giữa lát ván */
    garden(g, f, B, r) {
        const W = f.cols * (f.w + f.gx) - f.gx, H = f.rows * (f.h + f.gy) - f.gy, x0 = f.x - W / 2, y0 = f.y - H / 2;
        for (let i = 0; i < f.cols; i++) for (let j = 0; j < f.rows; j++) {
            const x = x0 + i * (f.w + f.gx), y = y0 + j * (f.h + f.gy), p = new Path2D();
            for (let k = 0; k <= 36; k++) {
                const a = k / 36 * SCENERY_TAU, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.pow(Math.abs(c), 7) + Math.pow(Math.abs(s), 7), 1 / 7), z = 1 + Math.sin(k * 2.1 + i * 3 + j) * 0.018;
                const px = x + f.w / 2 + c * q * f.w / 2 * z, py = y + f.h / 2 + s * q * f.h / 2 * z; if (k) p.lineTo(px, py); else p.moveTo(px, py);
            }
            g.fillStyle = 'rgba(70,48,28,.4)'; g.save(); g.translate(1, 5); g.fill(p); g.restore();
            g.fillStyle = '#84603c'; g.fill(p); g.save(); g.clip(p);
            for (let k = 0; k < 46; k++) { g.fillStyle = k % 2 ? 'rgba(66,44,26,.35)' : 'rgba(176,138,92,.35)'; g.beginPath(); g.ellipse(x + r() * f.w, y + r() * f.h, 3 + r() * 7, 1.6 + r() * 2.4, 0, 0, SCENERY_TAU); g.fill(); }
            for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(58,38,22,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 6, y + f.h * (k + 0.75) / 3.2); g.lineTo(x + f.w - 6, y + f.h * (k + 0.75) / 3.2 + 1); g.stroke(); }
            g.restore(); g.strokeStyle = 'rgba(62,42,26,.9)'; g.lineWidth = 2; g.stroke(p);
            const herb = (i + j * 2) % 4;
            if (herb < 3) for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) {
                const hx = x + 13 + a * (f.w - 26) / 4 + (r() - 0.5) * 4, hy = y + f.h * (b + 0.95) / 3.2, o = { ...B, tuft: [['88,116,50', '128,152,66'], ['70,110,72', '122,160,96'], ['116,120,46', '168,164,76']][herb] };
                this.tuft(g, hx, hy, 14 + r() * 7, o, r);
                if (r() < 0.35) { g.fillStyle = ['#d8786a', '#c9b6e6', '#efd274'][herb]; g.strokeStyle = 'rgba(70,40,40,.6)'; g.lineWidth = 0.6; g.beginPath(); g.arc(hx, hy - 15, 2.8, 0, SCENERY_TAU); g.fill(); g.stroke(); }
            }
            if (j < f.rows - 1) for (let k = 0; k < 4; k++) { const px = x + 9 + k * (f.w - 18) / 4, py = y + f.h + 9; g.fillStyle = '#ab8353'; g.strokeStyle = 'rgba(62,42,26,.85)'; g.lineWidth = 1.4; g.beginPath(); g.rect(px, py, (f.w - 18) / 4 - 4, f.gy - 17); g.fill(); g.stroke(); g.strokeStyle = 'rgba(74,48,28,.35)'; g.beginPath(); g.moveTo(px + 5, py + 2); g.lineTo(px + 5, py + f.gy - 20); g.stroke(); }
        }
    },

    /* Ảnh thu nhỏ có màu của địa hình thật, dùng cho minimap */
    paintMini(g, F) {
        if (sceneState.decor?.layout?.paintMini) { sceneState.decor.layout.paintMini(g, F); return; }
        const B = sceneryBiome(F.locId), M = B.mini, W = F.W, H = F.H, T = terrainActive(), r = sceneryRand(hashText(F.locId));
        g.fillStyle = M.ground; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 70; i++) fieldBlot(g, r() * W, r() * H, W * (0.03 + r() * 0.08), H * (0.03 + r() * 0.08), i % 2 ? B.light : B.dark, 0.28);
        if (sceneState.decor?.layout?.hall) { g.fillStyle = M.stone; g.fillRect(0, 0, W, H); g.strokeStyle = M.rock; g.lineWidth = 40; g.strokeRect(0, 0, W, H); g.lineWidth = 12; for (const k of [330, 210, 90]) { g.beginPath(); g.ellipse(W / 2, H / 2 + 40, k, k * 0.58, 0, 0, SCENERY_TAU); g.stroke(); } return; }
        if (T?.dungeon) { const C = sceneryDark(B), ruot = ruotOf(F.locId); if (ruot) { C.rock = [0, { may: '#cfe2f0', may_som: '#f6d9b6', may_chieu: '#d4a8c4', may_lanh: '#9ab4d4', trang: '#e4e4e0', thai: '#a47cc0', rung: B.mini.ground, bien: '#1d6f88', lua: '#6a1c10', vuc: '#1c1220', sao: '#17143a' }[ruot.nen]]; C.edge = ruot.san[0]; } g.fillStyle = C.rock[1]; g.fillRect(0, 0, W, H); g.fillStyle = C.edge; T.dungeon.rects.forEach(q => g.fillRect(q.x - 26, q.y - 26, q.w + 52, q.h + 52)); g.fillStyle = C.floor[1]; T.dungeon.rects.forEach(q => g.fillRect(q.x, q.y, q.w, q.h)); g.fillStyle = C.sigil; const b = T.dungeon.bossRoom; g.beginPath(); g.ellipse(b.x + b.w / 2, b.y + b.h / 2, 160, 100, 0, 0, SCENERY_TAU); g.fill(); return; }
        const L = sceneState.decor?.layout, road = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
        (T?.streams || []).forEach(s => road(s.pts, 90, M.water));
        F.paths.forEach(q => road(sceneryCurve(q, 1), 104, M.road));
        L?.flats.forEach(f => { if (f.t === 'clear') { g.fillStyle = M.road; g.beginPath(); g.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, SCENERY_TAU); g.fill(); } });
        L?.roads.forEach(q => road(q.pts, q.w + 20, q.stone ? M.stone : M.road));
        (T?.ravines || []).forEach(s => road(s.pts, 90, '#2e2a26'));
        (T?.massifs || []).forEach(m => m.rings.forEach((ring, k) => { g.fillStyle = M.rock; g.beginPath(); g.ellipse(m.x, m.y + ring.face, m.R * ring.f, m.R * ring.f, 0, 0, SCENERY_TAU); g.fill(); g.fillStyle = M.ground; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(m.x, m.y, m.R * ring.f * 0.94, m.R * ring.f * 0.94, 0, 0, SCENERY_TAU); g.fill(); g.globalAlpha = 1; }));
        L?.flats.forEach(f => {
            if (f.t === 'pond' || f.t === 'lake' || f.t === 'abyss') { g.fillStyle = f.t === 'abyss' ? `rgb(${B.air.shade})` : M.water; g.beginPath(); g.ellipse(f.x, f.y, f.rx * 1.1, f.ry * 1.15, 0, 0, SCENERY_TAU); g.fill(); }
            if (f.t === 'river') road(f.pts, f.w + 20, M.water);
            if (f.t === 'ridge') road(f.pts, f.w + 30, M.rock);
            if (f.t === 'bridge') { g.fillStyle = M.stone; g.beginPath(); g.arc(f.x, f.y, 80, 0, SCENERY_TAU); g.fill(); }
            if (f.t === 'terrace') f.segs.forEach(([a, b]) => road([[a, f.y], [b, f.y]], 40, M.stone));
            if (f.t === 'wall') road([[f.x0, f.y0], [f.x1, f.y1]], 46, M.rock);
            if (f.t === 'garden') { g.fillStyle = '#84603c'; g.fillRect(f.x - f.cols * f.w * 0.6, f.y - f.rows * f.h * 0.7, f.cols * f.w * 1.2, f.rows * f.h * 1.4); }
        });
        (sceneState.decor || []).forEach(d => {
            if (d.kind === 'block') return;
            if (['hall', 'house', 'gate', 'pagoda', 'paifang', 'tower', 'pavilion', 'citygate', 'turret', 'stall'].includes(d.kind)) { const w = d.w || d.r * 3; g.fillStyle = '#6b4a30'; g.fillRect(d.x - w / 2, d.y - w * 0.5, w, w * 0.6); g.fillStyle = '#93704a'; g.fillRect(d.x - w / 2, d.y - w * 0.5, w, w * 0.3); return; }
            const rock = ['taihu', 'stones', 'snowrock', 'crystal', 'crag', 'basalt', 'sandrock', 'stele', 'grave', 'pillar', 'orb', 'ribs', 'icespire', 'icefall', 'sword'].includes(d.kind || fieldDecorKind(d.k, d.wild, B));
            g.fillStyle = rock ? M.rock : M.tree; g.beginPath(); g.arc(d.x, d.y - d.r, d.r * (rock ? 1.4 : 2), 0, SCENERY_TAU); g.fill();
        });
    }
};

/* ---------- không khí: chuyển động nhỏ và ánh sáng của từng quần xã ----------
   Mọi thứ tính thẳng từ thời gian (không giữ trạng thái), dùng vài ảnh mềm nướng sẵn nên rất rẻ */
const SceneryAir = {
    soft: {},

    puff(color) {
        let c = this.soft[color];
        if (c) return c;
        c = document.createElement('canvas'); c.width = c.height = 128;
        const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        d.addColorStop(0, `rgba(${color},1)`); d.addColorStop(0.45, `rgba(${color},.45)`); d.addColorStop(1, `rgba(${color},0)`);
        g.fillStyle = d; g.fillRect(0, 0, 128, 128);
        return (this.soft[color] = c);
    },

    of(F) {
        if (!SceneryGround.layout || SceneryGround.id !== F.locId) return null;
        if (OpenWorld.active()) return OpenGround.air(F);
        return SceneryGround.layout.biome.air;
    },

    /* Dưới chân nhân vật: bóng mây trôi, gợn nước và ánh lấp lánh trên ao */
    ground(F, g, now) {
        const A = this.of(F);
        if (!A) return;
        const Q = sceneryQuality(), t = now / 1000, span = 1900, cam = F.cam, cloud = A.cloud && this.puff(A.cloud);
        g.globalAlpha = 0.17;
        /* Có lớp Thiên Quang thì bóng mây, sương và nắng do GPU lo */
        const lit = typeof ThienQuang !== 'undefined' && ThienQuang.active;
        for (let i = 0; !lit && cloud && i < Q.cloud; i++) {
            const w = 620 + i * 130, x = (((i * 830 + t * (13 + i * 2) - cam.x) % span) + span) % span - 420, y = (((i * 610 + t * 5 - cam.y) % 1400) + 1400) % 1400 - 320;
            g.drawImage(cloud, cam.x + x - w / 2, cam.y + y - w * 0.27, w, w * 0.54);
        }
        g.globalAlpha = 1;
        SceneryGround.layout.flats.forEach(f => {
            if (Q.ripple && f.t === 'river') { terrainStreamFlow(g, f, now, F); return; }
            if (Q.ripple && f.t === 'abyss' && F.inView(f.x, f.y, f.rx + 60)) { const m = this.puff(A.mist || '226,236,240'); for (let i = 0; i < 6; i++) { const k = (t * 0.02 + i / 6) % 1, w = f.rx * 0.7; g.globalAlpha = 0.34 * Math.sin(Math.PI * k); g.drawImage(m, f.x - f.rx * 0.8 + k * f.rx * 1.6 - w / 2, f.y + f.ry * (0.05 + (i % 3) * 0.26) - w * 0.16, w, w * 0.32); } g.globalAlpha = 1; return; }
            if (!Q.ripple || (f.t !== 'pond' && f.t !== 'lake') || !F.inView(f.x, f.y, f.rx + 60)) return;
            const snowy = SceneryGround.layout.biome.snowy;
            if (!snowy) for (let i = 0; i < 4; i++) {
                const k = (t * 0.28 + i * 0.27) % 1, a = Math.floor(t * 0.28 + i * 0.27) * 2.4 + i * 1.7, x = f.x + Math.cos(a) * f.rx * 0.5, y = f.y + Math.sin(a) * f.ry * 0.45;
                g.strokeStyle = `rgba(232,250,244,${0.5 * (1 - k)})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, 5 + k * 32, 2.6 + k * 16, 0, 0, SCENERY_TAU); g.stroke();
            }
            g.fillStyle = '#ffffff';
            for (let i = 0; i < 12; i++) {
                const a = i * 2.39 + f.s, k = 0.2 + (i * 0.137 % 0.6), s = Math.sin(t * 1.7 + i * 1.9);
                if (s < 0.35) continue;
                const x = f.x + Math.cos(a) * f.rx * k + Math.sin(t * 0.5 + i) * 5, y = f.y + Math.sin(a) * f.ry * k, w = snowy ? 1.6 : 5 + i % 4 * 2;
                g.globalAlpha = (s - 0.35) * (snowy ? 1.3 : 0.75); g.beginPath(); g.ellipse(x, y, w, snowy ? w : 0.9, 0, 0, SCENERY_TAU); g.fill();
            }
            g.globalAlpha = 1;
        });
    },

    /* Trên đầu nhân vật: quầng đèn, khói hương, sương, cánh hoa hoặc tuyết rơi, nắng xiên từ góc trái */
    air(F, g, now) {
        const A = this.of(F);
        if (!A) return;
        const Q = sceneryQuality(), t = now / 1000, cam = F.cam, W = F.viewWorldW, H = F.viewWorldH;
        g.save();
        g.globalCompositeOperation = 'lighter';
        const L = SceneryGround.layout, glow = this.puff('255,176,84'), ice = this.puff(L.biome.glow || '120,206,255');
        if (L.dungeon && !L.sang) { const D = terrainActive()?.dungeon; D?.lanterns.forEach(l => { if (!F.inView(l.x, l.y, 160)) return; g.globalAlpha = 0.4 + 0.08 * Math.sin(t * 4.3 + l.x); g.drawImage(glow, l.x - 80, l.y - 108, 160, 150); }); }
        SceneryGround.layout.solids.forEach(d => {
            if (!['lantern', 'icefall', 'icespire', 'ding', 'crystal', 'orb', 'lotusbig', 'portal', 'planet', 'coil', 'brazier', 'volcano', 'moongate', 'wheel'].includes(d.kind) || !F.inView(d.x, d.y, 260)) return;
            const f = 0.82 + 0.18 * Math.sin(t * 2.3 + d.x) * Math.sin(t * 5.1 + d.y);
            if (d.kind === 'lantern') { g.globalAlpha = 0.34 * f; g.drawImage(glow, d.x - 62, d.y - 78, 124, 116); }
            else if (d.kind === 'ding') { g.globalAlpha = 0.3 * f; g.drawImage(glow, d.x - 90, d.y - 190, 180, 120); }
            else if (d.kind === 'lotusbig' || d.kind === 'brazier' || d.kind === 'volcano') { g.globalAlpha = 0.4 * f; g.drawImage(glow, d.x - d.w * 0.6, d.y - d.w * 0.8, d.w * 1.2, d.w * 1.1); }
            else { const w = d.w * (d.kind === 'crystal' ? 0.8 : 1.15), p = 0.75 + 0.25 * Math.sin(t * 1.1 + d.x); g.globalAlpha = 0.3 * p; g.drawImage(ice, d.x - w / 2, d.y - w * 0.72, w, w); }
        });
        g.globalCompositeOperation = 'source-over';
        SceneryGround.layout.solids.forEach(d => {
            if (d.kind !== 'ding' || !F.inView(d.x, d.y, 260)) return;
            const s = this.puff('244,240,232');
            for (let i = 0; i < (Q.light ? 0 : 9); i++) { const k = (t * 0.16 + i / 9) % 1, w = 16 + k * 62; g.globalAlpha = 0.42 * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k * 0.5); g.drawImage(s, d.x + Math.sin(k * 5 + t * 0.6 + i) * (4 + k * 22) - w / 2, d.y - 150 - k * 150 - w / 2, w, w); }
        });
        const lit = typeof ThienQuang !== 'undefined' && ThienQuang.active;
        if (A.mist && !lit) {
            const m = this.puff(A.mist);
            for (let i = 0; i < Q.mist; i++) { const w = 700 + i * 90, x = (((i * 530 + t * (16 + i * 5) - cam.x * 1.08) % (W + 900)) + W + 900) % (W + 900) - 450, y = (((i * 337 - cam.y * 1.08) % (H + 300)) + H + 300) % (H + 300) - 150; g.globalAlpha = 0.2; g.drawImage(m, cam.x + x - w / 2, cam.y + y - w * 0.13, w, w * 0.26); }
        }
        g.globalAlpha = 1;
        const bits = Math.round(A.n * Q.bits);
        for (let i = 0; i < bits; i++) {
            const a = i * 0.618034 % 1, b = i * 0.754878 % 1, z = 0.6 + (i * 0.569840 % 1) * 0.8;
            const float = A.bits === 'firefly' || A.bits === 'mote', vx = float ? Math.cos(i) * 9 : A.bits === 'bubble' ? 0 : A.bits === 'dust' ? 90 : A.bits === 'snow' ? -16 - 18 * a : -22 * z, vy = float ? -6 * a : A.bits === 'bubble' ? -40 * z : A.bits === 'ember' ? -34 * z : A.bits === 'snow' ? 34 + 44 * (z - 0.6) : A.bits === 'dust' ? 5 : 26 * z;
            const PW = W + 80, PH = H + 80, wob = Math.sin(t * (0.7 + a) + i) * (A.bits === 'snow' ? 14 : 24);
            const x = cam.x + ((((a * PW * 7 + vx * t + wob - cam.x * z) % PW) + PW) % PW) - 40, y = cam.y + ((((b * PH * 5 + vy * t - cam.y * z) % PH) + PH) % PH) - 40;
            if (A.bits === 'snow') { g.globalAlpha = 0.55 + 0.4 * a; g.fillStyle = i % 3 ? '#ffffff' : '#c4daf0'; g.beginPath(); g.arc(x, y, 1.3 + (z - 0.6) * 3, 0, SCENERY_TAU); g.fill(); }
            else if (float) { const p = 0.5 + 0.5 * Math.sin(t * (1.2 + a) + i * 2), q = (A.bits === 'firefly' ? 9 : 6) * z, c = A.colors[i % A.colors.length]; g.globalAlpha = p * 0.55; g.drawImage(this.puff([1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)).join()), x - q, y - q, q * 2, q * 2); g.globalAlpha = p; g.fillStyle = c; g.beginPath(); g.arc(x, y, 1.4 * z, 0, SCENERY_TAU); g.fill(); }
            else if (A.bits === 'bubble') { g.globalAlpha = 0.55; g.strokeStyle = '#e4fffb'; g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, 2 + z * 3, 0, SCENERY_TAU); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - z, y - z, 0.9, 0, SCENERY_TAU); g.fill(); }
            else if (A.bits === 'ember') { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + i); g.fillStyle = i % 2 ? '#ffb14e' : '#ff7a35'; g.beginPath(); g.arc(x, y, 1 + z * 0.8, 0, SCENERY_TAU); g.fill(); }
            else if (A.bits === 'dust') { g.globalAlpha = 0.3; g.fillStyle = '#fff0c8'; g.beginPath(); g.ellipse(x, y, 5 * z, 0.8, 0, 0, SCENERY_TAU); g.fill(); }
            else { const r = t * (0.8 + a) + i, w = 2.7 + z * 1.5; g.globalAlpha = 0.95; g.save(); g.translate(x, y); g.rotate(r); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(r * 1.7))); g.fillStyle = A.colors[i % A.colors.length]; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -w * 1.1, w, 0); g.quadraticCurveTo(0, w * 1.1, -w, 0); g.fill(); g.strokeStyle = 'rgba(120,70,80,.4)'; g.lineWidth = 0.5; g.stroke(); g.restore(); }
        }
        g.globalAlpha = 1;
        /* Nắng góc trái và bóng rìa vẽ sẵn trên một tấm nhỏ rồi phủ một lần, nhẹ hơn hai lớp gradient toàn màn hình */
        const key = `${A.sun}|${A.sunA}|${A.shade}|${A.shadeA}|${(W / H).toFixed(2)}`;
        if (this.moodKey !== key) {
            const c = this.mood = document.createElement('canvas'), w = 256, h = Math.max(64, Math.round(256 * H / W)); c.width = w; c.height = h; this.moodKey = key;
            const m = c.getContext('2d'), sun = m.createRadialGradient(0, 0, 0, 0, 0, w * 0.95);
            sun.addColorStop(0, `rgba(${A.sun},${A.sunA})`); sun.addColorStop(1, `rgba(${A.sun},0)`); m.fillStyle = sun; m.fillRect(0, 0, w, h);
            const big = Math.max(w, h), low = m.createRadialGradient(w * 0.42, h * 0.42, Math.min(w, h) * 0.5, w * 0.5, h * 0.5, big * 0.72);
            low.addColorStop(0, `rgba(${A.shade},0)`); low.addColorStop(1, `rgba(${A.shade},${A.shadeA})`); m.fillStyle = low; m.fillRect(0, 0, w, h);
        }
        if (!lit) g.drawImage(this.mood, cam.x, cam.y, W, H);
        g.restore();
    }
};
