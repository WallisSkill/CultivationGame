/* ===========================================================
   ẢNH KỸ NĂNG — mỗi chiêu một ô tranh thủy mặc: nền loang màu ngũ hành,
   hình chính theo mẫu chiêu (kiếm, cầu lửa, băng tiễn, sấm, sen, đầu rồng, bùa...),
   khung vàng đồng theo phẩm, Thánh bảo có ấn son. Biến thể cố định theo tên/uid.
=========================================================== */
const ACTION_ICON_CAP = 260;

const ActionIcons = (() => {
    const TAU = Math.PI * 2;
    const INK = '#1a1714';
    const cache = new Map();
    const urls = new Map();
    const ELEMENT_BG = { Kim: ['#e8d9a8', '#8a6a2a'], 'Mộc': ['#a8d49a', '#2f5d3f'], 'Thủy': ['#9fd0e8', '#1f4a6e'], 'Hỏa': ['#f2a070', '#7a2a1a'], 'Thổ': ['#d8bc88', '#5a4224'], 'Hỗn Nguyên': ['#e0a8d8', '#4a2458'] };
    const GRADE_FRAME = ['#8a7a5a', '#7be4a3', '#6db8ff', '#d59bff', '#ffc14d', '#ff6b5a'];
    const ALIAS = { 'Kim': 'Kim', kim: 'Kim', 'Mộc': 'Mộc', moc: 'Mộc', 'Thủy': 'Thủy', thuy: 'Thủy', 'Hỏa': 'Hỏa', hoa: 'Hỏa', 'Thổ': 'Thổ', tho: 'Thổ' };

    function hashStr(t) {
        let h = 2166136261;
        for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }

    function rnd(seed) {
        let s = seed || 1;
        return () => { s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909); s ^= s >>> 16; return (s >>> 0) / 4294967296; };
    }

    function rgb(c) {
        let h = String(c || '#888888').replace('#', '');
        if (h.length === 3) h = h.split('').map(x => x + x).join('');
        const n = parseInt(h.slice(0, 6), 16);
        return isNaN(n) ? [136, 136, 136] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function rgba(c, a) { const v = rgb(c); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; }

    function mix(a, b, t) {
        const x = rgb(a), y = rgb(b);
        const m = i => Math.round(x[i] + (y[i] - x[i]) * t);
        return '#' + ((1 << 24) + (m(0) << 16) + (m(1) << 8) + m(2)).toString(16).slice(1);
    }

    function elementOf(def) {
        const e = Array.isArray(def.element) ? def.element[0] : def.element;
        return ALIAS[e] || (ELEMENT_BG[e] ? e : 'Hỗn Nguyên');
    }

    /* Tất cả hệ của chiêu, bỏ trùng, chỉ giữ hệ có màu nền */
    function elementsOf(def) {
        const raw = Array.isArray(def.elements) && def.elements.length ? def.elements : (Array.isArray(def.element) ? def.element : [def.element]);
        const out = [];
        raw.forEach(e => { const k = ALIAS[e] || (ELEMENT_BG[e] ? e : null); if (k && !out.includes(k)) out.push(k); });
        return out;
    }

    function glow(g, x, y, r, c, a) {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0));
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }

    function ink(g, fill, lw = 1.6, a = 0.85) {
        g.fillStyle = fill; g.fill();
        if (lw) { g.strokeStyle = rgba(INK, a); g.lineWidth = lw; g.stroke(); }
    }

    function grad(g, c0, c1, y0 = -30, y1 = 30) {
        const gr = g.createLinearGradient(0, y0, 0, y1);
        gr.addColorStop(0, c0); gr.addColorStop(1, c1);
        return gr;
    }

    /* ---------- hình chính (trong khung -40..40, tâm 0,0) ---------- */
    const M = {
        sword(g, c) {
            g.beginPath(); g.moveTo(-4, 22); g.lineTo(-3, -30); g.lineTo(0, -38); g.lineTo(3, -30); g.lineTo(4, 22); g.closePath();
            ink(g, grad(g, '#ffffff', mix(c, '#6a7a88', 0.4), -38, 22));
            g.beginPath(); g.moveTo(0, -34); g.lineTo(0, 20); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; g.stroke();
            g.beginPath(); g.moveTo(-12, 22); g.quadraticCurveTo(0, 18, 12, 22); g.lineTo(12, 26); g.quadraticCurveTo(0, 22, -12, 26); g.closePath(); ink(g, '#d9b45a');
            g.beginPath(); g.rect(-2.6, 26, 5.2, 10); ink(g, '#3a2a1e');
            g.beginPath(); g.moveTo(0, 36); g.quadraticCurveTo(-6, 40, -4, 44); g.strokeStyle = '#b5332b'; g.lineWidth = 2; g.stroke();
        },
        swords(g, c) { for (const [a, s] of [[-0.5, 0.75], [0.5, 0.75], [0, 1]]) { g.save(); g.rotate(a); g.scale(s, s); M.sword(g, c); g.restore(); } },
        flame(g, c) {
            glow(g, 0, 4, 34, c, 0.6);
            g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(14, -18, 26, -2, 18, 16); g.bezierCurveTo(12, 30, -12, 30, -18, 16); g.bezierCurveTo(-26, 0, -8, -10, 0, -36); g.closePath();
            ink(g, grad(g, '#fff0b0', c, -36, 30));
            g.beginPath(); g.moveTo(0, -10); g.bezierCurveTo(8, 0, 12, 10, 6, 18); g.quadraticCurveTo(0, 24, -6, 18); g.bezierCurveTo(-10, 8, -4, 0, 0, -10); g.fillStyle = '#fffbe6'; g.fill();
        },
        orb(g, c) {
            glow(g, 0, 0, 36, c, 0.6);
            g.beginPath(); g.arc(0, 0, 20, 0, TAU);
            const gr = g.createRadialGradient(-7, -7, 2, 0, 0, 22); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, mix(c, '#ffffff', 0.3)); gr.addColorStop(1, mix(c, '#000000', 0.4));
            ink(g, gr);
            g.beginPath(); g.arc(0, 0, 28, -0.6, 1.4); g.strokeStyle = rgba(c, 0.7); g.lineWidth = 3; g.stroke();
            g.beginPath(); g.arc(0, 0, 28, 2.5, 4.4); g.stroke();
        },
        swirl(g, c) {
            glow(g, 0, 0, 36, c, 0.5);
            for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 8 + i * 7, i, i + 3.6); g.strokeStyle = rgba(i % 2 ? '#ffffff' : c, 0.85); g.lineWidth = 4 - i * 0.6; g.stroke(); }
            g.beginPath(); g.arc(0, 0, 6, 0, TAU); ink(g, '#0a0614', 1);
        },
        shard(g, c) {
            for (const [x, y, s, a] of [[0, 0, 1, 0], [-16, 10, 0.6, -0.5], [16, 12, 0.55, 0.5]]) {
                g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
                g.beginPath(); g.moveTo(0, -36); g.lineTo(9, -6); g.lineTo(5, 28); g.lineTo(-5, 28); g.lineTo(-9, -6); g.closePath();
                ink(g, grad(g, '#ffffff', c, -36, 28));
                g.beginPath(); g.moveTo(0, -34); g.lineTo(0, 26); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.stroke();
                g.restore();
            }
        },
        bolt(g, c) {
            glow(g, 0, 0, 36, c, 0.5);
            g.beginPath(); g.moveTo(6, -38); g.lineTo(-14, 2); g.lineTo(0, 2); g.lineTo(-8, 38); g.lineTo(16, -6); g.lineTo(2, -6); g.lineTo(12, -38); g.closePath();
            ink(g, grad(g, '#ffffff', c, -38, 38));
        },
        wave(g, c) {
            for (let i = 0; i < 3; i++) {
                const y = -16 + i * 14;
                g.beginPath(); g.moveTo(-36, y + 6); g.bezierCurveTo(-24, y - 14, -4, y - 14, 4, y); g.bezierCurveTo(10, y + 8, 22, y + 4, 22, y - 4); g.quadraticCurveTo(30, y - 2, 36, y + 6); g.lineTo(36, y + 14); g.lineTo(-36, y + 14); g.closePath();
                ink(g, grad(g, mix(c, '#ffffff', 0.5 - i * 0.12), mix(c, '#0a1a2a', i * 0.2), y - 10, y + 14), 1.4);
            }
        },
        leaf(g, c) {
            for (const [a, s] of [[-0.7, 0.8], [0.6, 0.8], [0, 1]]) {
                g.save(); g.rotate(a); g.scale(s, s);
                g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(-22, 0, 0, -34); g.quadraticCurveTo(22, 0, 0, 30); g.closePath();
                ink(g, grad(g, mix(c, '#ffffff', 0.4), mix(c, '#000000', 0.3), -34, 30));
                g.beginPath(); g.moveTo(0, 28); g.lineTo(0, -30); g.strokeStyle = rgba('#f4f0d8', 0.7); g.lineWidth = 1.2; g.stroke();
                g.restore();
            }
        },
        spikes(g, c) {
            for (const [x, h, w] of [[-18, 26, 9], [16, 30, 10], [0, 40, 12]]) {
                g.beginPath(); g.moveTo(x - w, 30); g.lineTo(x - w * 0.2, 30 - h * 1.4); g.lineTo(x + w, 30); g.closePath();
                ink(g, grad(g, mix(c, '#ffffff', 0.35), mix(c, '#000000', 0.4), 30 - h * 1.4, 30));
            }
            g.beginPath(); g.moveTo(-36, 30); g.lineTo(36, 30); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
        },
        palm(g, c) {
            glow(g, 0, 0, 38, '#ffd479', 0.5);
            g.beginPath(); g.moveTo(-18, 34); g.lineTo(-20, -2); for (let i = 0; i < 4; i++) { const x = -16 + i * 10; g.quadraticCurveTo(x - 2, -34 + Math.abs(i - 1.5) * 6, x + 4, -2 - (i === 0 ? 0 : 2)); }
            g.quadraticCurveTo(28, -10, 22, 10); g.lineTo(18, 34); g.closePath();
            ink(g, grad(g, '#fff4c8', '#d9a520', -34, 34));
        },
        sun(g, c) {
            glow(g, 0, 0, 40, '#fff0c0', 0.8);
            for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a + 0.12) * 36, Math.sin(a + 0.12) * 36); g.lineTo(Math.cos(a - 0.12) * 36, Math.sin(a - 0.12) * 36); g.closePath(); g.fillStyle = rgba('#ffe6a0', 0.8); g.fill(); }
            g.beginPath(); g.arc(0, 0, 14, 0, TAU); ink(g, '#fffbe6', 1.2);
        },
        meteor(g, c) {
            g.beginPath(); g.moveTo(-36, -36); g.lineTo(10, -4); g.lineTo(4, 10); g.closePath(); g.fillStyle = rgba(c, 0.6); g.fill();
            glow(g, 10, 10, 24, '#ffb070', 0.7);
            g.beginPath(); g.arc(10, 10, 13, 0, TAU); ink(g, grad(g, '#ffd9a0', '#5a2a14', -2, 22));
            for (const [x, y] of [[-24, 20], [24, -24], [-6, -26]]) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); }
        },
        lotus(g, c) {
            glow(g, 0, 4, 36, c, 0.4);
            for (let i = 0; i < 7; i++) {
                const a = -Math.PI / 2 + (i - 3) * 0.42;
                g.save(); g.translate(0, 18); g.rotate(a + Math.PI / 2);
                g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-10, -18, 0, -34 + Math.abs(i - 3) * 4); g.quadraticCurveTo(10, -18, 0, 0); g.closePath();
                ink(g, grad(g, '#fff4f8', mix(c, '#e88aa8', 0.5), -34, 0), 1.2);
                g.restore();
            }
        },
        bell(g, c) {
            g.beginPath(); g.moveTo(-22, 22); g.quadraticCurveTo(-20, -24, 0, -26); g.quadraticCurveTo(20, -24, 22, 22); g.closePath();
            ink(g, grad(g, '#fff0b0', '#a87a2a', -26, 22));
            g.beginPath(); g.ellipse(0, 22, 24, 5, 0, 0, TAU); ink(g, '#c9a046');
            g.beginPath(); g.arc(0, -30, 5, 0, TAU); ink(g, '#c9a046');
        },
        talisman(g, c) {
            g.save(); g.rotate(-0.15);
            g.beginPath(); g.rect(-15, -34, 30, 68); ink(g, grad(g, '#f4dc80', '#d4a840', -34, 34));
            g.strokeStyle = '#b5332b'; g.lineWidth = 2.6;
            g.beginPath(); g.moveTo(0, -26); g.lineTo(-8, -14); g.lineTo(8, -6); g.lineTo(-6, 6); g.lineTo(6, 14); g.lineTo(0, 26); g.stroke();
            g.beginPath(); g.arc(0, -26, 4, 0, TAU); g.stroke();
            g.restore();
        },
        dragon(g, c) {
            g.beginPath(); g.moveTo(-30, 10); g.quadraticCurveTo(-18, -20, 8, -18); g.lineTo(30, -6); g.quadraticCurveTo(34, 2, 28, 6); g.lineTo(6, 8); g.lineTo(26, 18); g.quadraticCurveTo(10, 26, -10, 22); g.closePath();
            ink(g, grad(g, mix(c, '#ffffff', 0.3), mix(c, '#0a2a20', 0.4), -20, 26));
            g.strokeStyle = '#f2d68a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6, -16); g.quadraticCurveTo(-14, -34, -28, -34); g.moveTo(2, -18); g.quadraticCurveTo(-2, -32, -10, -38); g.stroke();
            g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(28, 2); g.quadraticCurveTo(36, 20, 24, 34); g.moveTo(26, -4); g.quadraticCurveTo(40, -16, 34, -30); g.stroke();
            g.beginPath(); g.arc(12, -8, 3, 0, TAU); g.fillStyle = '#ffdc60'; g.fill();
            for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-26 + i * 4, 4 - i * 6, 3, 0, TAU); g.fillStyle = rgba('#ff9a6a', 0.8); g.fill(); }
        },
        feather(g, c) {
            glow(g, 0, 0, 36, c, 0.5);
            g.save(); g.rotate(0.5);
            g.beginPath(); g.moveTo(0, 36); g.quadraticCurveTo(-18, 0, 0, -38); g.quadraticCurveTo(18, 0, 0, 36); g.closePath();
            ink(g, grad(g, '#fff0b0', c, -38, 36));
            g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1;
            for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 28 - i * 10); g.lineTo(-12 + i, 18 - i * 10); g.moveTo(0, 28 - i * 10); g.lineTo(12 - i, 18 - i * 10); g.stroke(); }
            g.beginPath(); g.moveTo(0, 36); g.lineTo(0, -34); g.strokeStyle = '#7a2a1a'; g.lineWidth = 1.4; g.stroke();
            g.restore();
        },
        crescent(g, c) {
            for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-6 + i * 6, 0, 30 - i * 6, -1.1, 1.1); g.arc(-14 + i * 6, 0, 26 - i * 6, 1, -1, true); g.closePath(); ink(g, rgba(mix(c, '#ffffff', 0.3), 0.85 - i * 0.2), 1.2); }
        },
        fox(g, c) {
            glow(g, 0, 0, 36, c, 0.5);
            g.beginPath(); g.moveTo(-32, 12); g.quadraticCurveTo(-34, -10, -14, -8); g.lineTo(8, -10); g.lineTo(18, -26); g.lineTo(22, -10); g.lineTo(34, -2); g.lineTo(22, 6); g.quadraticCurveTo(0, 12, -32, 12); g.closePath();
            ink(g, grad(g, '#fff0c0', c, -26, 12));
            g.beginPath(); g.arc(20, -6, 2, 0, TAU); g.fillStyle = INK; g.fill();
        },
        crow(g, c) {
            g.beginPath(); g.moveTo(30, -2); g.lineTo(18, -6); g.quadraticCurveTo(6, -8, 0, -4); g.quadraticCurveTo(-18, -34, -36, -26); g.quadraticCurveTo(-20, -12, -14, 0); g.quadraticCurveTo(-22, 16, -36, 26); g.quadraticCurveTo(-16, 30, 0, 6); g.quadraticCurveTo(6, 8, 18, 6); g.closePath();
            ink(g, grad(g, '#5a6068', '#14181b', -30, 30));
            g.beginPath(); g.arc(16, -2, 1.8, 0, TAU); g.fillStyle = '#ff6a5a'; g.fill();
        },
        butterfly(g, c) {
            glow(g, 0, 0, 36, c, 0.5);
            for (const s of [-1, 1]) {
                g.beginPath(); g.moveTo(0, -2); g.bezierCurveTo(s * 8, -36, s * 36, -26, s * 26, -4); g.bezierCurveTo(s * 34, 14, s * 14, 30, 0, 4); g.closePath();
                ink(g, grad(g, '#ffffff', c, -36, 30), 1.2);
            }
            g.beginPath(); g.ellipse(0, 0, 2.6, 14, 0, 0, TAU); ink(g, INK, 0);
        },
        rock(g, c) {
            g.beginPath(); g.moveTo(-28, 14); g.lineTo(-20, -18); g.lineTo(4, -28); g.lineTo(26, -12); g.lineTo(28, 16); g.lineTo(0, 28); g.closePath();
            ink(g, grad(g, mix(c, '#ffffff', 0.3), mix(c, '#000000', 0.5), -28, 28));
            g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, -20); g.lineTo(0, 0); g.lineTo(18, 6); g.stroke();
        },
        mist(g, c) {
            for (let i = 0; i < 5; i++) glow(g, -18 + i * 9, Math.sin(i * 2) * 10, 20, c, 0.5);
            g.beginPath(); g.arc(0, -4, 12, 0, TAU); ink(g, '#e8e4d8', 1.4);
            g.fillStyle = INK; g.beginPath(); g.arc(-4, -6, 3, 0, TAU); g.arc(4, -6, 3, 0, TAU); g.fill();
            g.fillRect(-6, 4, 12, 6);
        },
        claw(g, c) {
            for (let i = 0; i < 3; i++) {
                g.beginPath(); g.moveTo(-26 + i * 14, -34); g.quadraticCurveTo(-14 + i * 14, 0, -26 + i * 14 + 8, 34); g.quadraticCurveTo(-18 + i * 14, 0, -26 + i * 14 + 3, -34); g.closePath();
                ink(g, grad(g, '#ffffff', c, -34, 34), 1);
            }
        },
        rift(g, c) {
            glow(g, 0, 0, 38, c, 0.6);
            g.beginPath(); g.moveTo(-4, -38); g.lineTo(6, -16); g.lineTo(-6, -2); g.lineTo(8, 14); g.lineTo(0, 38); g.lineTo(-10, 14); g.lineTo(2, -2); g.lineTo(-12, -16); g.closePath();
            ink(g, '#05020a', 1.6);
            g.strokeStyle = rgba('#e8d8ff', 0.9); g.lineWidth = 1.2; g.stroke();
        },
        axe(g, c) {
            g.save(); g.rotate(-0.75);
            g.beginPath(); g.rect(-34, -3, 56, 6); ink(g, '#4b3320');
            g.beginPath(); g.moveTo(10, -4); g.quadraticCurveTo(12, -30, 34, -34); g.quadraticCurveTo(26, -8, 36, 26); g.quadraticCurveTo(14, 24, 10, 4); g.closePath();
            ink(g, grad(g, '#ffffff', c, -34, 26));
            g.restore();
        },
        brush(g, c) {
            g.save(); g.rotate(0.6);
            g.beginPath(); g.rect(-3, -36, 6, 46); ink(g, '#6b4a2a');
            g.beginPath(); g.moveTo(-6, 10); g.quadraticCurveTo(0, 40, 6, 10); g.closePath(); ink(g, INK);
            g.restore();
            g.beginPath(); g.moveTo(-34, 24); g.quadraticCurveTo(0, 6, 30, 30); g.strokeStyle = rgba(INK, 0.8); g.lineWidth = 5; g.stroke();
        },
        heal(g, c) {
            glow(g, 0, 0, 38, '#c8f0b0', 0.7);
            g.beginPath(); g.rect(-6, -26, 12, 52); g.rect(-26, -6, 52, 12); ink(g, '#f4fff0', 1.4);
            M.leaf(g, c);
        },
        aura(g, c) {
            glow(g, 0, 0, 38, c, 0.6);
            for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 16, 28); g.lineTo(i * 16, -12); g.moveTo(i * 16 - 8, -4); g.lineTo(i * 16, -16); g.lineTo(i * 16 + 8, -4); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke(); }
        },
        rune(g, c) {
            glow(g, 0, 0, 38, c, 0.5);
            g.strokeStyle = rgba(c, 0.95); g.lineWidth = 2.4;
            g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke();
            g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; i ? g.lineTo(Math.cos(a) * 28, Math.sin(a) * 28) : g.moveTo(Math.cos(a) * 28, Math.sin(a) * 28); } g.stroke();
        },
        shield(g, c) {
            g.beginPath(); g.moveTo(0, -34); g.quadraticCurveTo(24, -28, 28, -20); g.quadraticCurveTo(28, 14, 0, 36); g.quadraticCurveTo(-28, 14, -28, -20); g.quadraticCurveTo(-24, -28, 0, -34); g.closePath();
            ink(g, grad(g, mix(c, '#ffffff', 0.5), mix(c, '#000000', 0.4), -34, 36));
            g.beginPath(); g.arc(0, -2, 9, 0, TAU); ink(g, '#d9b45a', 1.2);
        },
        staff(g, c) {
            g.save(); g.rotate(0.75);
            g.beginPath(); g.rect(-3.4, -40, 6.8, 80); ink(g, grad(g, '#c23a2a', '#7a1a12', -40, 40));
            for (const y of [-40, 32]) { g.beginPath(); g.rect(-4.4, y, 8.8, 8); ink(g, grad(g, '#fff0a0', '#c9a046', y, y + 8), 1.2); }
            g.restore();
        },
        cloud(g, c) {
            glow(g, 0, 4, 36, '#ffffff', 0.4);
            g.beginPath(); g.arc(-14, 6, 12, Math.PI * 0.5, Math.PI * 1.6); g.arc(0, -4, 15, Math.PI * 1.1, Math.PI * 1.95); g.arc(16, 6, 11, Math.PI * 1.4, Math.PI * 0.5); g.closePath();
            ink(g, grad(g, '#ffffff', mix(c, '#e8e4d8', 0.6), -20, 18), 1.4);
            g.strokeStyle = rgba(c, 0.8); g.lineWidth = 1.6; g.beginPath(); g.arc(-2, 6, 5, Math.PI, Math.PI * 2.6); g.stroke();
        },
        eye(g, c) {
            glow(g, 0, 0, 36, '#ffcf40', 0.5);
            g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(0, -24, 32, 0); g.quadraticCurveTo(0, 24, -32, 0); g.closePath(); ink(g, '#fbf6ec');
            g.beginPath(); g.arc(0, 0, 11, 0, TAU); ink(g, grad(g, '#ffe07a', '#c9801e', -11, 11), 1);
            g.beginPath(); g.ellipse(0, 0, 3, 9, 0, 0, TAU); g.fillStyle = INK; g.fill();
        },
        gourd(g, c) {
            g.beginPath(); g.arc(0, -14, 11, 0, TAU); ink(g, grad(g, '#f0c060', '#a8701e', -25, -3));
            g.beginPath(); g.arc(0, 12, 18, 0, TAU); ink(g, grad(g, '#f0c060', '#a8701e', -6, 30));
            g.beginPath(); g.moveTo(-12, -2); g.quadraticCurveTo(0, 2, 12, -2); g.strokeStyle = '#b5332b'; g.lineWidth = 3; g.stroke();
        },
        scroll(g, c) {
            g.beginPath(); g.rect(-22, -26, 44, 52); ink(g, grad(g, '#f4ead0', '#d8c8a0', -26, 26));
            for (const y of [-30, 26]) { g.beginPath(); g.rect(-26, y, 52, 6); ink(g, '#7a4a2a', 1.2); }
            g.strokeStyle = INK; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-14 + i * 9, -18); g.lineTo(-14 + i * 9, 18); g.stroke(); }
        },
        ring(g, c) {
            glow(g, 0, 0, 36, c, 0.5);
            g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.arc(0, 0, 17, 0, TAU, true); ink(g, grad(g, '#fff0a0', '#c9901e', -26, 26), 1.4);
        },
        ribbon(g, c) {
            g.beginPath(); g.moveTo(-34, 20); g.bezierCurveTo(-20, -30, 4, 30, 14, -10); g.bezierCurveTo(20, -30, 30, -20, 34, -30);
            g.strokeStyle = '#d8342a'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(255,200,180,.6)'; g.lineWidth = 2; g.stroke();
        },
        wheel(g, c) {
            glow(g, 0, 0, 38, '#ff7a2a', 0.6);
            g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.strokeStyle = '#ffcf40'; g.lineWidth = 5; g.stroke();
            for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); g.strokeStyle = '#c9482a'; g.lineWidth = 2.4; g.stroke(); }
            for (let i = 0; i < 10; i++) { const a = i * TAU / 10; g.beginPath(); g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); g.lineTo(Math.cos(a + 0.2) * 36, Math.sin(a + 0.2) * 36); g.strokeStyle = rgba('#ff9a3a', 0.8); g.lineWidth = 3; g.stroke(); }
        },
        trident(g, c) {
            g.beginPath(); g.rect(-2.4, -8, 4.8, 46); ink(g, '#3a2a1e');
            g.beginPath(); g.moveTo(-14, -12); g.lineTo(-14, -30); g.lineTo(-10, -22); g.lineTo(-4, -10); g.lineTo(0, -40); g.lineTo(4, -10); g.lineTo(10, -22); g.lineTo(14, -30); g.lineTo(14, -12); g.closePath();
            ink(g, grad(g, '#ffffff', c, -40, -8));
        },
        dog(g, c) {
            g.beginPath(); g.moveTo(-30, 18); g.quadraticCurveTo(-30, -6, -8, -4); g.lineTo(10, -8); g.lineTo(14, -24); g.lineTo(20, -10); g.lineTo(32, -6); g.lineTo(26, 4); g.quadraticCurveTo(6, 10, 4, 20); g.closePath();
            ink(g, grad(g, '#ffffff', '#c8c0b0', -24, 20));
            g.beginPath(); g.arc(20, -4, 2, 0, TAU); g.fillStyle = INK; g.fill();
        },
        banner(g, c) {
            g.beginPath(); g.rect(-20, -38, 4, 76); ink(g, '#3a2a1e');
            g.beginPath(); g.moveTo(-16, -34); g.lineTo(26, -28); g.lineTo(22, 6); g.lineTo(-16, 2); g.closePath(); ink(g, grad(g, '#ffe07a', '#d9a520', -34, 6));
        },
        mountain(g, c) {
            g.beginPath(); g.moveTo(-38, 30); g.lineTo(-14, -18); g.lineTo(-2, 0); g.lineTo(10, -32); g.lineTo(38, 30); g.closePath();
            ink(g, grad(g, mix(c, '#ffffff', 0.4), mix(c, '#000000', 0.5), -32, 30));
            g.beginPath(); g.moveTo(10, -32); g.lineTo(4, -18); g.lineTo(16, -18); g.closePath(); g.fillStyle = '#ffffff'; g.fill();
        },
        taiji(g, c) {
            g.beginPath(); g.arc(0, 0, 28, 0, TAU); ink(g, '#f4f0e8', 1.6);
            g.beginPath(); g.arc(0, 0, 28, -Math.PI / 2, Math.PI / 2); g.arc(0, 14, 14, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -14, 14, Math.PI / 2, -Math.PI / 2); g.closePath(); g.fillStyle = '#16141a'; g.fill();
            g.beginPath(); g.arc(0, -14, 4, 0, TAU); g.fillStyle = '#f4f0e8'; g.fill();
            g.beginPath(); g.arc(0, 14, 4, 0, TAU); g.fillStyle = '#16141a'; g.fill();
        },
        monkey(g, c) {
            g.beginPath(); g.arc(0, 0, 24, 0, TAU); ink(g, grad(g, '#d9a066', '#8a5a2a', -24, 24));
            g.beginPath(); g.ellipse(0, 6, 15, 13, 0, 0, TAU); ink(g, '#f2d6b0', 1.2);
            g.strokeStyle = '#ffcf40'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, -2, 26, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
            g.fillStyle = INK; g.beginPath(); g.arc(-6, 0, 2.4, 0, TAU); g.arc(6, 0, 2.4, 0, TAU); g.fill();
        },
        hook(g, c) {
            g.beginPath(); g.moveTo(0, -36); g.lineTo(0, 18); g.quadraticCurveTo(0, 30, 12, 26); g.strokeStyle = '#c8d4e0'; g.lineWidth = 4; g.stroke();
            g.beginPath(); g.moveTo(-30, -36); g.lineTo(0, -36); g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.stroke();
        },
        whisk(g, c) {
            g.save(); g.rotate(-0.6);
            g.beginPath(); g.rect(-2.4, -36, 4.8, 30); ink(g, '#6b4a2a');
            for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(i * 3, 12, i * 5, 38); g.strokeStyle = rgba('#ffffff', 0.9); g.lineWidth = 1.4; g.stroke(); }
            g.restore();
        }
    };

    const FX_MOTIF = {
        /* Thánh bảo: đúng pháp khí trong tên */
        taiji: 'taiji', tru_tien: 'swords', tam_bao: 'ruyi', chieu_yeu: 'fan', that_bao: 'jeweltree', tiep_dan: 'canopy',
        sword_qi: 'sword', flying_swords: 'swords', slash: 'crescent', blood_slash: 'claw', shadow_claw: 'claw', wind_blade: 'crescent',
        fireball: 'flame', spirit_fire: 'flame', flame_pillar: 'flame', phoenix_wing: 'feather',
        ice_shard: 'shard', frost_nova: 'shard', lightning: 'bolt', thunder_cloud: 'bolt', water_wave: 'wave', vortex_pull: 'swirl',
        wood_vine: 'leaf', thorn_aura: 'leaf', petal_storm: 'lotus', earth_spike: 'spikes', rock_throw: 'rock', golden_palm: 'palm',
        dark_orb: 'orb', qi_bolt: 'orb', chaos_vortex: 'swirl', void_rift: 'rift', holy_beam: 'sun', star_rain: 'meteor', meteor: 'meteor',
        lotus_shield: 'lotus', golden_bell: 'bell', talisman: 'talisman', dragon_head: 'dragon', fox_swarm: 'fox', ink_crow: 'crow',
        spirit_butterfly: 'butterfly', poison_mist: 'mist', ink_brush: 'brush', heal_light: 'heal', buff_aura: 'aura', summon_circle: 'rune'
    };
    const TYPE_MOTIF = { bolt: 'orb', fan: 'crescent', beam: 'sun', blast: 'spikes', dash: 'crescent', orbit: 'swords', summon: 'rune', chain: 'bolt', shield: 'shield', heal: 'heal', buff: 'aura', trap: 'talisman', vortex: 'swirl', nova: 'sun', rain: 'meteor', wave: 'wave', swarm: 'butterfly' };
    /* Chiêu nhập vai và tên có pháp bảo kinh điển: hình theo truyền thuyết */
    const NAME_MOTIF = [
        [/như ý|bổng/, 'staff'], [/cân đẩu|mây|vân\b/, 'cloud'], [/nhãn|mắt/, 'eye'], [/khai thiên phủ|phủ\b|rìu/, 'axe'], [/hồ lô/, 'gourd'],
        [/phất trần/, 'whisk'], [/bảng|kinh\b|quyển kinh/, 'scroll'], [/càn khôn quyển|vòng/, 'ring'], [/hỗn thiên lăng|lụa|lăng\b/, 'ribbon'],
        [/phong hỏa luân|luân\b/, 'wheel'], [/tam tiêm|thương|kích/, 'trident'], [/khuyển|chó/, 'dog'], [/kỳ\b|cờ/, 'banner'],
        [/lưỡi câu/, 'hook'], [/chưởng/, 'palm'], [/lôi|sấm/, 'bolt'], [/đạo pháp|âm dương|thái cực/, 'taiji'], [/thất thập nhị biến|hầu|khỉ/, 'monkey'],
        [/sơn|núi|đỉnh thiên|thân cao/, 'mountain'], [/sen|liên\b/, 'lotus'], [/tiên\b|roi/, 'staff'], [/hỗn độn/, 'swirl']
    ];

    function motifOf(def) {
        if (def.relicFx && FX_MOTIF[def.relicFx]) return FX_MOTIF[def.relicFx];
        const n = String(def.name || '').toLowerCase();
        if (def.roleSkill || def.relic) for (const [re, m] of NAME_MOTIF) if (re.test(n)) return m;
        if (FX_MOTIF[def.fx]) return FX_MOTIF[def.fx];
        for (const [re, m] of NAME_MOTIF) if (re.test(n)) return m;
        return TYPE_MOTIF[def.type] || (def.kind === 'swordRain' ? 'swords' : 'orb');
    }

    function gradeOf(def) {
        if (def.huVo) return 5;
        if (typeof def.grade === 'number' && def.grade > 0) return Math.min(5, Math.round(def.grade));
        if (typeof def.quality === 'number' && def.quality > 1) return Math.min(4, Math.round(def.quality));
        return Math.min(4, def.tier || 0);
    }

    /* Tranh AI: phủ kín ô, nhuộm nhẹ theo hệ, viền tối để khung nổi */
    /* Icon chuẩn mới: đồ vật đã tách nền (góc ảnh trong suốt) */
    const cutMemo = new WeakMap();
    function isCutout(im) {
        if (cutMemo.has(im)) return cutMemo.get(im);
        const t = document.createElement('canvas'); t.width = t.height = 1;
        const q = t.getContext('2d'); q.drawImage(im, 0, 0, 1, 1, 0, 0, 1, 1);
        const cut = q.getImageData(0, 0, 1, 1).data[3] < 128;
        cutMemo.set(im, cut);
        return cut;
    }

    /* Nền gỗ tối ấm, quầng sáng theo hệ, đồ vật nằm trọn trong khung */
    function paintObject(g, im, light, dark, els) {
        const bg = g.createRadialGradient(50, 46, 4, 50, 50, 72);
        bg.addColorStop(0, mix('#6a4a2c', light, 0.45)); bg.addColorStop(0.55, mix('#3a2616', dark, 0.4)); bg.addColorStop(1, '#170e08');
        g.fillStyle = bg; g.fillRect(0, 0, 100, 100);
        if (els.length > 1) els.forEach((e, i) => {
            const a = i * TAU / els.length - Math.PI / 4, x = 50 + Math.cos(a) * 38, y = 50 + Math.sin(a) * 38;
            const gr = g.createRadialGradient(x, y, 0, x, y, 32);
            gr.addColorStop(0, rgba(ELEMENT_BG[e][0], 0.45)); gr.addColorStop(1, rgba(ELEMENT_BG[e][0], 0));
            g.fillStyle = gr; g.fillRect(0, 0, 100, 100);
        });
        g.save();
        g.imageSmoothingQuality = 'high';
        g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
        g.drawImage(im, 11, 11, 78, 78);
        g.restore();
    }

    function paintArt(g, im, light, dark, els, R) {
        if (isCutout(im)) return paintObject(g, im, light, dark, els);
        const s = Math.min(im.width, im.height), crop = s * 0.86, ox = (im.width - crop) / 2, oy = (im.height - crop) / 2;
        g.drawImage(im, ox, oy, crop, crop, 0, 0, 100, 100);
        g.save();
        g.globalCompositeOperation = 'soft-light';
        g.fillStyle = rgba(light, 0.55); g.fillRect(0, 0, 100, 100);
        g.globalCompositeOperation = 'source-over';
        if (els.length > 1) els.forEach((e, i) => {
            const a = i * TAU / els.length - Math.PI / 4, x = 50 + Math.cos(a) * 40, y = 50 + Math.sin(a) * 40;
            const gr = g.createRadialGradient(x, y, 0, x, y, 34);
            gr.addColorStop(0, rgba(ELEMENT_BG[e][0], 0.4)); gr.addColorStop(1, rgba(ELEMENT_BG[e][0], 0));
            g.fillStyle = gr; g.fillRect(0, 0, 100, 100);
        });
        const v = g.createRadialGradient(50, 50, 30, 50, 50, 72);
        v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, rgba(mix(dark, '#0a0806', 0.5), 0.7));
        g.fillStyle = v; g.fillRect(0, 0, 100, 100);
        g.restore();
    }

    function paint(def, size) {
        if (def.created && typeof SangChieu !== 'undefined') return SangChieu.icon(def, size);
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        g.lineJoin = 'round'; g.lineCap = 'round';
        const seed = hashStr(String(def.uid || def.id || def.name || 'x') + '|' + (def.name || ''));
        const R = rnd(seed);
        const el = elementOf(def);
        const els = elementsOf(def);
        let [light, dark] = ELEMENT_BG[el];
        if (els.length > 1) {
            /* Đa hệ / hợp chiêu: pha màu nền của mọi hệ */
            light = els.slice(1).reduce((c, e, i) => mix(c, ELEMENT_BG[e][0], 1 / (i + 2)), ELEMENT_BG[els[0]][0]);
            dark = els.slice(1).reduce((c, e, i) => mix(c, ELEMENT_BG[e][1], 1 / (i + 2)), ELEMENT_BG[els[0]][1]);
        }
        const grade = gradeOf(def);
        const frame = def.relic ? '#b5332b' : GRADE_FRAME[grade];
        const motifCol = mix(light, '#ffffff', 0.15);
        g.scale(size / 100, size / 100);
        /* Tranh thủy mặc vẽ sẵn (assets/skills/icons) nếu đã tải; không thì vẽ thủ tục */
        const art = typeof ActionSkillArt !== 'undefined' ? ActionSkillArt.icon(motifOf(def)) : null;
        if (art) paintArt(g, art.img, light, dark, els, R);
        else {
            const bg = g.createRadialGradient(35 + R() * 30, 30 + R() * 30, 6, 50, 50, 70);
            bg.addColorStop(0, mix(light, '#ffffff', 0.25)); bg.addColorStop(0.55, mix(light, dark, 0.45)); bg.addColorStop(1, mix(dark, '#0a0806', 0.35));
            g.fillStyle = bg; g.fillRect(0, 0, 100, 100);
            for (let i = 0; i < 6; i++) {
                const x = R() * 100, y = R() * 100, r = 10 + R() * 26;
                const gr = g.createRadialGradient(x, y, 0, x, y, r);
                gr.addColorStop(0, rgba(R() < 0.5 ? '#0a0806' : '#ffffff', 0.18)); gr.addColorStop(1, 'rgba(0,0,0,0)');
                g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
            }
            if (def.huVo) { g.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(R() * 100, R() * 100, R() * 0.9 + 0.3, 0, TAU); g.fill(); } }
            if (els.length > 1) {
                els.forEach((e, i) => {
                    const a = i * TAU / els.length - Math.PI / 4, x = 50 + Math.cos(a) * 34, y = 50 + Math.sin(a) * 34;
                    const gr = g.createRadialGradient(x, y, 0, x, y, 40);
                    gr.addColorStop(0, rgba(ELEMENT_BG[e][0], 0.55)); gr.addColorStop(1, rgba(ELEMENT_BG[e][0], 0));
                    g.fillStyle = gr; g.fillRect(0, 0, 100, 100);
                });
            }
            const side = Math.floor(R() * 4);
            if (side < 2) {
                g.save(); g.globalAlpha = 0.5;
                g.translate(side ? 78 : 22, side ? 24 : 78); g.scale(0.32, 0.32); g.rotate(R() * TAU);
                (M[['cloud', 'lotus', 'leaf', 'rune'][Math.floor(R() * 4)]])(g, motifCol);
                g.restore();
            }
            g.save();
            g.translate(50 + (R() - 0.5) * 6, 52 + (R() - 0.5) * 6);
            g.rotate((R() - 0.5) * 0.7);
            const sc = 0.92 + R() * 0.14;
            g.scale(sc * (R() < 0.5 ? -1 : 1), sc);
            (M[motifOf(def)] || M.orb)(g, motifCol);
            g.restore();
        }
        g.strokeStyle = rgba('#0a0806', 0.9); g.lineWidth = 6; g.strokeRect(3, 3, 94, 94);
        const fr = g.createLinearGradient(0, 0, 100, 100);
        fr.addColorStop(0, mix(frame, '#ffffff', 0.45)); fr.addColorStop(0.5, frame); fr.addColorStop(1, mix(frame, '#000000', 0.45));
        g.strokeStyle = fr; g.lineWidth = 3.6; g.strokeRect(4.5, 4.5, 91, 91);
        g.strokeStyle = rgba(mix(frame, '#ffffff', 0.3), 0.7); g.lineWidth = 1; g.strokeRect(9, 9, 82, 82);
        for (const [x, y] of [[9, 9], [91, 9], [9, 91], [91, 91]]) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x, y - 4); g.lineTo(x + 4, y); g.lineTo(x, y + 4); g.closePath(); g.fillStyle = mix(frame, '#ffffff', 0.3); g.fill(); }
        if (els.length > 1) {
            /* hạt ngũ hành dọc mép trên, mỗi hạt một hệ */
            els.forEach((e, i) => {
                const x = 50 + (i - (els.length - 1) / 2) * 11, y = 14;
                g.beginPath(); g.moveTo(x, y - 4.5); g.lineTo(x + 4.5, y); g.lineTo(x, y + 4.5); g.lineTo(x - 4.5, y); g.closePath();
                g.fillStyle = mix(ELEMENT_BG[e][0], '#ffffff', 0.2); g.fill();
                g.strokeStyle = rgba('#0a0806', 0.8); g.lineWidth = 1.2; g.stroke();
            });
        }
        if (def.fused || def.fx2) {
            g.save(); g.translate(20, 80); g.rotate(0.08);
            g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fillStyle = '#2a2440'; g.fill();
            g.strokeStyle = '#f2d68a'; g.lineWidth = 1.4; g.stroke();
            g.fillStyle = '#f2d68a'; g.font = 'bold 13px "KaiTi", "STKaiti", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('合', 0, 1);
            g.restore();
        }
        if (def.relic) {
            g.save(); g.translate(78, 78); g.rotate(-0.08);
            g.fillStyle = '#b5332b'; g.fillRect(-12, -12, 24, 24);
            g.strokeStyle = '#f4e8d8'; g.lineWidth = 1.4; g.strokeRect(-9, -9, 18, 18);
            g.fillStyle = '#f4e8d8'; g.font = 'bold 14px "KaiTi", "STKaiti", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('聖', 0, 1);
            g.restore();
        }
        if (grade >= 4) {
            const sh = g.createLinearGradient(0, 0, 100, 100);
            sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.18)'); sh.addColorStop(0.65, 'rgba(255,255,255,0)');
            g.fillStyle = sh; g.fillRect(0, 0, 100, 100);
        }
        return c;
    }

    function keyOf(def, size) {
        return [def.uid || def.id || def.name, def.name, def.fx, def.type, def.element, (Array.isArray(def.elements) ? def.elements.join('+') : ''), def.fused || def.fx2 ? 1 : 0, gradeOf(def), def.relic ? 1 : 0, def.roleSkill ? 1 : 0, def.sig || '', size].join('|');
    }

    /* Nhận một chiêu (def) hoặc một món linh bảo / Thánh bảo */
    function asDef(x) {
        if (!x) return { name: '?' };
        if (x.type === 'linhbao' && typeof actionLbSkill === 'function') return actionLbSkill(x, 'active') || actionLbSkill(x, 'passive') || { name: x.name, uid: x.uid };
        if (x.type === 'relic' && typeof ActionSkills !== 'undefined' && typeof ActionSkills.relicSkill === 'function') return ActionSkills.relicSkill(x) || { name: x.name, relic: true };
        return x;
    }

    function forSkill(x, size = 64) {
        const def = asDef(x);
        const key = keyOf(def, size);
        let c = cache.get(key);
        if (c) return c;
        /* vẽ gấp đôi cỡ yêu cầu để sắc nét trên màn hình mật độ cao; nơi dùng luôn truyền khổ hiển thị */
        c = paint(def, size * 2);
        if (cache.size > ACTION_ICON_CAP) { cache.clear(); urls.clear(); }
        cache.set(key, c);
        return c;
    }

    function dataUrl(x, size = 64) {
        const def = asDef(x);
        const key = keyOf(def, size);
        let u = urls.get(key);
        if (!u) { u = forSkill(def, size).toDataURL(); urls.set(key, u); }
        return u;
    }

    /* Thẻ img dùng trong HTML; không có ảnh thì trả về biểu tượng chữ */
    function img(x, size = 64, cls = 'skill-icon') {
        if (!x) return '';
        try { return `<img class="${cls}" src="${dataUrl(x, size)}" width="${size / 2}" height="${size / 2}" alt="">`; } catch (err) { return x.icon || ''; }
    }

    return { forSkill, dataUrl, img, motifOf, clear() { cache.clear(); urls.clear(); } };
})();
