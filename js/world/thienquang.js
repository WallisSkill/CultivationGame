/* ===========================================================
   THIÊN QUANG — lớp ánh sáng phủ lên cánh đồng và sàn đấu, vẽ bằng GPU.
   Khung 2D vẽ xong (cảnh vẽ tay, nhân vật pixel) thì đưa sang đây làm ảnh gốc, rồi:
     - ngày đêm theo 12 canh giờ, bóng mây trôi trên đất, nắng hoặc trăng xiên từ góc trái, sương theo quần xã;
     - đèn thật: vòng linh quang của người chơi, lồng đèn, pha lê, chiêu đang bay hắt màu lên cảnh quanh nó;
     - chỗ sáng thì tỏa (bloom), mép trên dưới nhòe nhẹ như nhìn mô hình, sắc độ tối ngả lam, sáng ngả ấm;
     - thủy mặc: vùng mới hiện ra như tranh mực trên giấy, màu loang dần từ chân nhân vật; ngã xuống thì cảnh về lại mực;
     - sóng chấn: gợn khúc xạ lan từ một điểm (đột phá, chiêu nặng).
   Nhiễu lấy từ một ảnh nướng sẵn; ánh sáng và sương tính ở 1/4 cỡ nên nhẹ. Mức Thấp, máy không có WebGL hoặc mất ngữ cảnh: tắt hẳn, trò chơi như cũ.
=========================================================== */
const THIEN_QUANG = {
    dayMs: 24 * 60000,          /* một ngày đêm trong game; tính theo giờ thật nên ai cũng cùng canh giờ */
    lights: 20, shocks: 4,
    inkMs: 3600, inkWaitMs: 500, deathMs: 900,
    pixels: { cao: 4.2e6, vua: 2.4e6 },
    /* giờ: [ánh sáng nhân vào cảnh], [màu tia xiên], độ mạnh tia, sương, tỏa sáng, đậm màu */
    hours: [
        [0, [0.46, 0.56, 0.94], [0.55, 0.72, 1.0], 0.34, 0.55, 1.0, 0.94],
        [4.4, [0.5, 0.56, 0.9], [0.6, 0.7, 1.0], 0.3, 0.75, 0.95, 0.94],
        [5.7, [0.98, 0.83, 0.92], [1.0, 0.62, 0.5], 0.75, 1.0, 0.85, 1.06],
        [7.2, [1.07, 1.0, 0.94], [1.0, 0.84, 0.6], 0.95, 0.7, 0.72, 1.1],
        [10, [1.06, 1.05, 1.02], [1.0, 0.95, 0.8], 0.6, 0.3, 0.6, 1.1],
        [14, [1.07, 1.05, 1.0], [1.0, 0.94, 0.76], 0.55, 0.25, 0.6, 1.1],
        [16.6, [1.1, 0.99, 0.88], [1.0, 0.8, 0.5], 0.9, 0.4, 0.72, 1.12],
        [18.2, [1.2, 0.94, 0.88], [1.0, 0.58, 0.36], 1.3, 0.6, 0.95, 1.12],
        [19.4, [0.86, 0.72, 1.0], [0.95, 0.5, 0.7], 0.55, 0.7, 1.0, 1.05],
        [20.8, [0.5, 0.58, 0.95], [0.55, 0.72, 1.0], 0.36, 0.55, 1.05, 0.96],
        [24, [0.46, 0.56, 0.94], [0.55, 0.72, 1.0], 0.34, 0.55, 1.0, 0.94]
    ],
    canh: ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']
};

const ThienQuang = (() => {
    const T = THIEN_QUANG;
    let gl = null, view = null, prog = {}, tex = {}, fbo = {}, quad = null, dead = false, size = '', host = null;
    let gale = { k: 0, c: [1, 1, 1], at: -1e9 };
    let sparks = [], dim = { at: -1e9, ms: 1, k: 0 };
    let shocks = [], ink = null, inkSeen = new Set(), inkLoc = null, walkAt = null, deadAt = 0, reviveAt = 0, forced = null, flare = { at: -1e9, power: 0, color: [1, 1, 1] };
    const inv = v => Math.max(0, Math.min(1, v)), smooth = v => { v = inv(v); return v * v * (3 - 2 * v); };
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
    const trio = s => String(s || '255,255,255').split(',').map(v => v / 255);

    /* ---------- giờ trong ngày: đêm đi nhanh hơn ngày ---------- */
    function hour() {
        if (forced != null) return forced;
        const p = (Date.now() % T.dayMs) / T.dayMs;
        /* 0..0.72 là 5 giờ tới 20 giờ, phần còn lại là đêm */
        return p < 0.72 ? 5 + p / 0.72 * 15 : (20 + (p - 0.72) / 0.28 * 9) % 24;
    }
    function sky(h = hour()) {
        let i = 0;
        while (i < T.hours.length - 2 && T.hours[i + 1][0] <= h) i++;
        const a = T.hours[i], b = T.hours[i + 1], k = smooth((h - a[0]) / (b[0] - a[0])), mix = (x, y) => (Array.isArray(x) ? x.map((v, n) => v + (y[n] - v) * k) : x + (y - x) * k);
        return { light: mix(a[1], b[1]), beam: mix(a[2], b[2]), beams: mix(a[3], b[3]), mist: mix(a[4], b[4]), bloom: mix(a[5], b[5]), sat: mix(a[6], b[6]), night: smooth((h > 12 ? h - 18.6 : 6.4 - h) / 1.6) };
    }
    const canhGio = () => T.canh[Math.floor(((hour() + 1) % 24) / 2)];

    /* ---------- chương trình ---------- */
    const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const HEAD = 'precision highp float;varying vec2 v;uniform sampler2D src,noise;uniform vec2 px;';
    const FBM = 'float n1(vec2 q){return texture2D(noise,q).r;}float fbm(vec2 q){return n1(q)*.5+texture2D(noise,q*2.03+.17).g*.27+texture2D(noise,q*4.1+.41).b*.15+n1(q*8.3+.7)*.08;}';
    const FS = {
        down: `${HEAD}void main(){vec3 c=texture2D(src,v).rgb*.25;c+=(texture2D(src,v+px*vec2(1.3,1.3)).rgb+texture2D(src,v+px*vec2(-1.3,1.3)).rgb+texture2D(src,v+px*vec2(1.3,-1.3)).rgb+texture2D(src,v+px*vec2(-1.3,-1.3)).rgb)*.1875;gl_FragColor=vec4(c,1.);}`,
        blur: `${HEAD}void main(){vec3 c=texture2D(src,v).rgb*.227;c+=(texture2D(src,v+px*1.385).rgb+texture2D(src,v-px*1.385).rgb)*.316;c+=(texture2D(src,v+px*3.231).rgb+texture2D(src,v-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,
        /* Chỗ sáng: vừa sáng vừa có màu, để nền đất nắng không bị cháy */
        bright: `${HEAD}uniform float knee;void main(){vec3 c=texture2D(src,v).rgb;float m=max(c.r,max(c.g,c.b)),k=smoothstep(knee,1.,m);gl_FragColor=vec4(c*k*k,1.);}`,
        /* Ánh sáng nhân vào cảnh, chia 2 để giữ được phần quá sáng */
        light: `${HEAD}${FBM}
            uniform vec2 cam,span;uniform vec3 amb;uniform float t,cloud,night,aspect,white;uniform vec4 lp[${T.lights}];uniform vec3 lc[${T.lights}];
            void main(){
                vec2 w=cam+vec2(v.x,1.-v.y)*span;
                float c=fbm(w/6400.+vec2(t*.0021,t*.0009));
                float shade=smoothstep(.44,.68,c);
                vec3 L=amb*mix(vec3(1.),vec3(.46,.6,.92),cloud*shade);
                L+=amb*cloud*.3*vec3(1.,.96,.84)*(1.-smoothstep(.36,.52,c));
                vec3 P=vec3(0.);
                for(int i=0;i<${T.lights};i++){vec4 q=lp[i];if(q.w<=0.)continue;vec2 d=(w-q.xy)*vec2(1.,1.45);float r=length(d)/q.z;float a=max(0.,1.-r);P+=lc[i]*q.w*a*a;}
                P*=1.-white*.5*(1.-night*.6);gl_FragColor=vec4((L+P/(1.+.8*dot(P,vec3(.333))))*.5,1.);
            }`,
        /* Phần cộng thêm: tia xiên và sương. rgb là màu đã nhân, a là độ che của sương */
        air: `${HEAD}${FBM}
            uniform vec2 cam,span;uniform vec3 beam,mistC;uniform float t,beams,mist,aspect,night;
            void main(){
                vec2 s=vec2(v.x*aspect,1.-v.y),w=cam+vec2(v.x,1.-v.y)*span;
                vec2 dir=normalize(vec2(.62,.78));
                float across=dot(s,vec2(dir.y,-dir.x))+dot(cam,vec2(dir.y,-dir.x))/span.y*.55,along=dot(s,dir);
                float b=n1(vec2(across*.33+t*.0016,t*.0009+.2)),b2=texture2D(noise,vec2(across*.9-t*.0024,.6+t*.0013)).g;
                float shaft=smoothstep(.5,.78,b*.68+b2*.42)*(1.-smoothstep(.15,1.35,along));
                float dust=.72+.5*fbm(w/900.+vec2(t*.006,-t*.004));
                vec3 add=beam*shaft*beams*.34*dust;
                add+=beam*beams*.1*pow(max(0.,1.-length(s-vec2(-.05,-.08))/1.15),2.);
                float m=fbm(w/2300.+vec2(t*.0052,t*.0011)),m2=fbm(w/1250.-vec2(t*.0068,-t*.0016));
                float edge=.45+.75*smoothstep(.62,0.,1.-v.y)+.4*smoothstep(.72,1.,1.-v.y);
                float a=mist*smoothstep(.42,.72,m*.62+m2*.44)*edge*.46;
                gl_FragColor=vec4(add+mistC*a,a);
            }`,
        final: `${HEAD}${FBM}
            uniform sampler2D soft,glow,wide,lightT,airT;uniform vec2 cam,span,res;uniform float hush,white,t,bloom,sat,dof,aspect,night,ink,inkR,vig,lowHp;
            uniform vec2 inkC;uniform vec4 map;uniform vec4 sh[${T.shocks}];uniform vec4 flare;
            float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
            void main(){
                vec2 uv=v,s=vec2(v.x*aspect,1.-v.y);
                float mapD=length(gl_FragCoord.xy-map.xy);
                if(mapD<map.z){gl_FragColor=vec4(texture2D(src,v).rgb,1.);return;}
                float ca=0.;
                for(int i=0;i<${T.shocks};i++){vec4 q=sh[i];if(q.w<=0.)continue;vec2 d=s-q.xy;float l=length(d)+1e-4,k=(l-q.z)/.075;float a=exp(-k*k)*q.w;uv-=d/l*vec2(1./aspect,-1.)*a*.045;ca+=a*.004;}
                vec3 c=texture2D(src,uv).rgb;
                if(ca>.0002){c.r=texture2D(src,uv+vec2(ca,0.)).r;c.b=texture2D(src,uv-vec2(ca,0.)).b;}
                float y=1.-v.y,far=max(smoothstep(.2,0.,y),smoothstep(.86,1.,y)*.8)*dof;
                vec3 sf=texture2D(soft,uv).rgb;
                c=mix(c,sf,far*.85);
                /* nổi khối: lấy chênh sáng theo hướng nắng */
                float e=lum(texture2D(src,uv+vec2(-1.6,1.6)*px).rgb)-lum(texture2D(src,uv+vec2(1.6,-1.6)*px).rgb);
                float l0=lum(c);
                /* đèn, chữ, vòng linh quang tự sáng: không bị bóng đêm đè */
                float self=smoothstep(.7,.95,max(c.r,max(c.g,c.b)))*.75*(1.-white);
                vec3 L=texture2D(lightT,v).rgb*2.;
                L=mix(L,max(L,vec3(1.)),self);
                c*=L*(1.-hush*.72*(1.-self));
                c+=clamp(e,-.3,.3)*-.16*(1.-far)*min(vec3(1.2),L);
                vec4 A=texture2D(airT,v);
                c=c*(1.-A.a)+A.rgb;
                vec3 g=texture2D(glow,uv).rgb*.62+texture2D(wide,uv).rgb*.85;
                c+=g*bloom*mix(vec3(1.),L,.35)*(1.-white*(.86-.12*night));
                /* sắc độ: cong nhẹ, tối ngả lam, sáng ngả ấm */
                /* cỏ cây bớt ngả vàng, xanh trong hơn */
                float leaf=clamp((c.g-c.r)*5.+.45,0.,1.)*clamp((c.g-c.b)*4.,0.,1.);
                c.r*=1.-.13*leaf*(1.-night);c.b+=.03*leaf*c.g;
                float l=lum(c);
                c=mix(vec3(l),c,sat);
                c+=vec3(-.012,.0,.03)*(1.-smoothstep(0.,.45,l))+vec3(.02,.01,-.012)*smoothstep(.45,1.,l)*(1.-night);
                c=c*(1.+.16*(c-.5)*(1.-c));
                c=mix(c,c*c*(3.-2.*c),.24);
                float r=length((v-.5)*vec2(1.05,1.12));
                c*=1.-vig*smoothstep(.36,.88,r);
                c=mix(c,vec3(.42,.02,.02),lowHp*smoothstep(.42,.85,r)*.6);
                c+=flare.rgb*flare.a*(.35+.65*exp(-3.5*length(s-inkC)));
                /* thủy mặc */
                if(ink>.001){
                    vec2 w=(cam+vec2(v.x,1.-v.y)*span)/900.;
                    float n=n1(w*.34),n2=fbm(w*1.1);
                    float edgeD=length((s-inkC)*vec2(1.,1.12))-inkR+(n-.5)*.8+(n2-.5)*.3;
                    float k=smoothstep(-.03,.13,edgeD)*ink;
                    float d0=lum(texture2D(src,v).rgb),ds=lum(sf);
                    float line=clamp((ds-d0)*3.6,0.,1.);
                    float wash=smoothstep(.04,.56,mix(ds,d0,.3));
                    wash=mix(wash,floor(wash*4.+n2*.8)/4.4,.45);
                    wash=mix(wash,1.,smoothstep(.12,.0,1.-v.y)*.7+smoothstep(.93,1.,1.-v.y)*.5);
                    vec3 paper=vec3(.945,.915,.845)*(.94+.1*n1(gl_FragCoord.xy/300.));
                    vec3 inkc=mix(vec3(.09,.095,.12),paper,clamp(wash*.95+.1,0.,1.));
                    inkc=mix(inkc,vec3(.07,.075,.1),line*.85);
                    /* dấu son còn giữ màu đỏ thắm */
                    vec3 o=texture2D(src,v).rgb;float red=smoothstep(.16,.34,o.r-max(o.g,o.b));
                    inkc=mix(inkc,vec3(.72,.13,.09)*(.6+.6*d0),red*.75);
                    float rim=smoothstep(.075,0.,abs(edgeD-.03))*ink;
                    c=mix(c,inkc,k);
                    c=mix(c,vec3(.12,.13,.17),rim*.2)+vec3(1.,.8,.42)*rim*rim*.3*step(.001,inkR);
                }
                /* vai sáng cong lại để vùng chói vẫn còn chi tiết */
                if(ink<.5||inkR<.001){float m=max(c.r,max(c.g,c.b)),q=min(m,.76)+.24*(1.-exp(-max(m-.76,0.)*4.));c*=q/max(m,.001);c=mix(c,vec3(q),smoothstep(1.5,3.2,m)*.55);}
                c+=(n1(gl_FragCoord.xy/256.+fract(t))-.5)*.016;
                gl_FragColor=vec4(c,1.);
            }`
    };

    function compile(name) {
        const p = gl.createProgram();
        [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS[name]]].forEach(([type, code]) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, code);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${gl.getShaderInfoLog(s)}`);
            gl.attachShader(p, s);
        });
        gl.bindAttribLocation(p, 0, 'p');
        gl.linkProgram(p);
        const u = {};
        for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const name2 = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[name2] = gl.getUniformLocation(p, name2); }
        return { p, u };
    }

    /* Nhiễu ghép viền được, ba kênh khác nhau; mềm vì phóng to từ lưới thô bằng nội suy bậc hai */
    function noiseImage() {
        const N = 256, data = new Uint8Array(N * N * 4), rnd = (s => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296))(20261228);
        for (let ch = 0; ch < 3; ch++) {
            const G = 16 << ch, grid = Array.from({ length: G * G }, rnd), at = (x, y) => grid[(y % G) * G + x % G];
            for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
                const fx = x / N * G, fy = y / N * G, ix = Math.floor(fx), iy = Math.floor(fy), a = smooth(fx - ix), b = smooth(fy - iy);
                data[(y * N + x) * 4 + ch] = 255 * ((at(ix, iy) * (1 - a) + at(ix + 1, iy) * a) * (1 - b) + (at(ix, iy + 1) * (1 - a) + at(ix + 1, iy + 1) * a) * b);
            }
        }
        for (let i = 3; i < data.length; i += 4) data[i] = 255;
        return { N, data };
    }

    function makeTex(w, h, data = null, repeat = false) {
        const x = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, x);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
        const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return x;
    }

    function start() {
        if (dead || typeof document === 'undefined') return false;
        if (gl) return true;
        try {
            view = document.createElement('canvas');
            view.id = 'thienQuang';
            view.setAttribute('aria-hidden', 'true');
            gl = view.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !window.__tqSoft });
            if (!gl) throw new Error('không có WebGL');
            view.addEventListener('webglcontextlost', ev => { ev.preventDefault(); drop(); });
            Object.keys(FS).forEach(k => { prog[k] = compile(k); });
            quad = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            const n = noiseImage();
            tex.noise = makeTex(n.N, n.N, n.data, true);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            return true;
        } catch (err) { console.warn('ThienQuang:', err.message); dead = true; drop(); return false; }
    }

    function drop() {
        view?.remove();
        gl = null; prog = {}; tex = {}; fbo = {}; size = ''; host = null; view = null;
    }

    function fit(w, h) {
        const key = `${w}x${h}`;
        if (size === key) return;
        size = key;
        view.width = w; view.height = h;
        ['src', 'a', 'b', 'c', 'd', 'e', 'f', 'lightT', 'airT'].forEach(k => { if (tex[k]) gl.deleteTexture(tex[k]); if (fbo[k]) gl.deleteFramebuffer(fbo[k].f); });
        tex.src = makeTex(w, h);
        const buf = (k, div) => {
            const bw = Math.max(2, Math.round(w / div)), bh = Math.max(2, Math.round(h / div)), f = gl.createFramebuffer();
            tex[k] = makeTex(bw, bh);
            gl.bindFramebuffer(gl.FRAMEBUFFER, f);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[k], 0);
            fbo[k] = { f, w: bw, h: bh };
        };
        buf('a', 4); buf('b', 4); buf('c', 8); buf('d', 8); buf('e', 20); buf('f', 20); buf('lightT', 6); buf('airT', 5);
    }

    function pass(name, to, from, set = {}) {
        const { p, u } = prog[name], out = to ? fbo[to] : { f: null, w: view.width, h: view.height };
        gl.bindFramebuffer(gl.FRAMEBUFFER, out.f);
        gl.viewport(0, 0, out.w, out.h);
        gl.useProgram(p);
        let unit = 0;
        const bind = (loc, t) => { if (!loc) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit++); };
        bind(u.src, tex[from]);
        bind(u.noise, tex.noise);
        Object.entries(set).forEach(([k, x]) => {
            const loc = u[k];
            if (!loc) return;
            if (typeof x === 'string') bind(loc, tex[x]);
            else if (typeof x === 'number') gl.uniform1f(loc, x);
            else if (x.length === 2) gl.uniform2f(loc, x[0], x[1]);
            else if (x.length === 3) gl.uniform3f(loc, x[0], x[1], x[2]);
            else if (x.each === 3) gl.uniform3fv(loc, x);
            else gl.uniform4fv(loc, x);
        });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* ---------- đèn trong cảnh ---------- */
    const lampP = new Float32Array(T.lights * 4), lampC = Object.assign(new Float32Array(T.lights * 3), { each: 3 });
    const RING_LIGHT = { 'trắng': [0.9, 0.95, 1], 'xanh biển': [0.4, 0.7, 1], 'vàng': [1, 0.82, 0.42], 'tím': [0.75, 0.45, 1], 'đỏ sắc vàng': [1, 0.36, 0.3], 'trắng sắc vàng': [1, 0.95, 0.8], 'đen sắc vàng trắng': [0.85, 0.7, 1] };
    const elementRgb = memo => el => (memo[el] ||= (() => { const c = typeof ActionFx !== 'undefined' && ActionFx.elementColor(el, '#ffe2a0'); return /^#[0-9a-f]{6}/i.test(c) ? hex(c) : [1, 0.88, 0.63]; })());
    const colorOf = elementRgb({});

    function lamps(F, now, night, dungeon) {
        const list = [], t = now / 1000, add = (x, y, r, c, k) => { if (k > 0.01 && F.inView(x, y, r)) list.push([x, y, r, c, k]); };
        const p = F.player, faint = 0.18 + 0.82 * night, real = performance.now(), high = typeof ActionFx !== 'undefined' && ActionFx.liftOf ? ActionFx.liftOf(p) : 0;
        /* Chớp của chiêu thức được ưu tiên trước đèn cảnh */
        sparks = sparks.filter(s => real - s.at < s.ms);
        sparks.slice(-9).forEach(s => add(s.x, s.y, s.r, s.c, s.k * Math.pow(1 - (real - s.at) / s.ms, 1.3) * (0.55 + 0.45 * night)));
        if (p && p.state !== 'dead') {
            const look = typeof playerLook === 'function' && !state.pham ? playerLook() : null, ring = look?.ringRealm;
            if (ring != null) { const st = backRingStyle(ring); add(p.x, p.y - 40 - high, 190 + Math.min(9, st.radii.length) * 26, RING_LIGHT[st.name] || [1, 1, 1], (0.62 + 0.05 * Math.sin(t * 1.6)) * faint); }
            else add(p.x, p.y - 30, 210, [1, 0.86, 0.66], 0.5 * night);
            if (state.autoTrain) add(p.x, p.y - 40, 330, [0.7, 0.55, 1], 0.55 + 0.12 * Math.sin(t * 1.1));
        }
        (F.projectiles || []).slice(0, 7).forEach(q => add(q.x, q.y, 170, colorOf(q.element || q.skill?.element), 0.75));
        (F.areas || []).slice(0, 4).forEach(a => add(a.x, a.y, Math.max(140, (a.radius || 80) * 1.7), colorOf(a.element || a.skill?.element), 0.45));
        const L = typeof SceneryGround !== 'undefined' && SceneryGround.layout;
        if (L && SceneryGround.id === F.locId) {
            const ice = trio(L.biome.glow || '120,206,255'), warm = [1, 0.62, 0.28];
            const D = L.dungeon && terrainActive()?.dungeon;
            D?.lanterns?.forEach(l => add(l.x, l.y - 40, 260, warm, 0.55 * (dungeon ? 1 : 0.1 + 0.9 * night)));
            const near = [];
            L.solids.forEach(d => { if (TQ_LAMP[d.kind] && F.inView(d.x, d.y, 420)) near.push(d); });
            near.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 9).forEach(d => {
                const [hot, r, k] = TQ_LAMP[d.kind], flick = hot ? 0.88 + 0.12 * Math.sin(t * 7.1 + d.x) * Math.sin(t * 3.7 + d.y) : 0.86 + 0.14 * Math.sin(t * 1.1 + d.x);
                add(d.x, d.y - 40, r, hot ? warm : ice, k * flick * (0.16 + 0.84 * night));
            });
            /* Nhà có người thì đêm về cửa sổ hắt sáng */
            if (night > 0.05 && !dungeon) L.solids.filter(d => TQ_HOME[d.kind] && F.inView(d.x, d.y, 420)).slice(0, 5).forEach(d => add(d.x, d.y - (d.w || 200) * 0.12, (d.w || 200) * 0.95, [1, 0.66, 0.34], 0.62 * night));
        }
        lampP.fill(0);
        list.slice(0, T.lights).forEach(([x, y, r, c, k], i) => {
            const [wx, wy] = place(F, x, y);
            lampP.set([wx, wy, r, k], i * 4);
            lampC.set(c, i * 3);
        });
    }
    /* Toạ độ trên bản đồ lớn, để mây và sương không giật khi đổi khu vực; gập lại cho số không quá to với GPU điện thoại */
    const WRAP = 6400 * 13;
    let base = [0, 0];
    function origin(F) {
        const w = typeof owOn === 'function' && owOn() && !OpenWorld.pocket ? OpenWorld.world(0, 0) : [0, 0];
        base = [((w[0] + F.cam.x) % WRAP + WRAP) % WRAP - F.cam.x, ((w[1] + F.cam.y) % WRAP + WRAP) % WRAP - F.cam.y];
    }
    const place = (F, x, y) => [x + base[0], y + base[1]];

    /* ---------- thủy mặc ---------- */
    function inkNow(F, now, real) {
        const p = F.player, fallen = p?.state === 'dead' || !!F.deadAt;
        if (fallen) { deadAt ||= real; reviveAt = 0; ink = null; return { ink: smooth((real - deadAt) / T.deathMs), r: 0 }; }
        if (deadAt) { deadAt = 0; ink = { at: real - T.inkWaitMs * 0.6, ms: T.inkMs * 0.6 }; }
        /* Đi bộ qua ranh giới thì chỉ hiện tên; vào game hay dịch chuyển tới mới có màn mực */
        const at = p ? place(F, p.x, p.y) : [0, 0], jumped = !walkAt || Math.hypot(at[0] - walkAt[0], at[1] - walkAt[1]) > 700;
        walkAt = at;
        if (inkLoc !== F.locId) {
            const first = !inkSeen.has(F.locId);
            inkLoc = F.locId;
            inkSeen.add(F.locId);
            if (first && !OpenWorld?.pocket) { if (jumped) ink = { at: real, ms: T.inkMs }; if (jumped || !F.anyEngaged()) nameCard(F.locId); }
        }
        if (!ink) return { ink: 0, r: 0 };
        const k = (real - ink.at - T.inkWaitMs) / ink.ms;
        if (k >= 1) { ink = null; return { ink: 0, r: 0 }; }
        return { ink: 1 - smooth((k - 0.82) / 0.18), r: k <= 0 ? 0.0001 : 0.05 + Math.pow(k, 1.7) * 2.7 };
    }

    /* Tên vùng viết trên vệt mực, đóng dấu son; hiện cùng lúc màu loang ra */
    function nameCard(id, tries = 12) {
        const loc = typeof LOCATIONS !== 'undefined' && LOCATIONS[id];
        if (!loc || !tries) return;
        if (document.body.classList.contains('pre-start')) { setTimeout(() => nameCard(id, tries - 1), 250); return; }
        document.getElementById('tqName')?.remove();
        const el = document.createElement('div'), world = typeof WORLD_TIERS !== 'undefined' && WORLD_TIERS.find(w => w.id === loc.world);
        el.id = 'tqName';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `<svg viewBox="0 0 620 155"><defs><filter id="tqDry" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".012 .16" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".006 .3" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5.200 0 0 3.500"/><feComposite in="d" operator="in"/></filter></defs><g filter="url(#tqDry)" fill="none" stroke="#120e0c" stroke-linecap="round"><path d="M58 88C170 70 420 66 566 74" stroke-width="82"/><path d="M96 126C250 122 400 118 520 116" stroke-width="16"/></g></svg><b></b><span></span><i>仙</i>`;
        el.querySelector('b').textContent = loc.name;
        el.querySelector('span').textContent = [world?.name, `giờ ${canhGio()}`].filter(Boolean).join(' · ');
        document.body.append(el);
        setTimeout(() => el.remove(), 5200);
    }

    /* Đột phá: đất trời chấn động quanh người. Tiểu kỳ một gợn; đại cảnh giới thì cả thế giới về lại mực rồi tái sinh từ chân người vừa phá cảnh */
    function dotPha(big) {
        const p = ActionField.player;
        if (!p || !on()) return;
        const look = typeof playerLook === 'function' ? playerLook() : null, tone = RING_LIGHT[backRingStyle(look?.ringRealm ?? state.realmIndex ?? 0).name] || [1, 0.9, 0.7];
        const wave = (delay, power, r, ms) => setTimeout(() => api.shock(p.x, p.y - 40, power, r, ms), delay);
        flare = { at: performance.now(), power: big ? 1.1 : 0.45, color: tone.map(v => v * 0.6 + 0.4) };
        wave(0, big ? 1.5 : 0.7, big ? 1.7 : 0.9, big ? 1300 : 900);
        if (!big) return;
        wave(260, 1.1, 1.7, 1400);
        wave(560, 0.8, 1.7, 1500);
        ink = { at: performance.now() + 250, ms: 3000 };
    }

    /* ---------- một khung hình ---------- */
    const on = () => !dead && (typeof GameQuality === 'undefined' || GameQuality.level() !== 'thap');

    const arenaRuns = () => typeof ActionArena !== 'undefined' && !!ActionArena.running && !!ActionArena.canvas?.isConnected;
    function field(F, now) {
        const c = F.canvas;
        if (!F.arena && arenaRuns()) return;
        if (!on() || !c || !c.width || !start()) { if (view) view.style.display = 'none'; return; }
        if (host !== c.parentNode || view.previousSibling !== c) { host = c.parentNode; c.after(view); view.style.cssText = getComputedStyle(c).position === 'fixed' ? 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none' : ''; }
        view.style.display = '';
        const real = performance.now(), t = real / 1000, W = c.width, H = c.height, k = F.dpr * F.scale, aspect = W / H;
        fit(W, H);
        origin(F);
        const A = typeof SceneryAir !== 'undefined' && SceneryAir.of(F), under = (!!SceneryGround.layout?.dungeon && !SceneryGround.layout.sang) || !!OpenWorld?.pocket;
        const S = sky(), dungeon = under;
        /* Quần xã tự có không khí riêng: U Minh, Hư Không vốn tối nên giờ giấc ảnh hưởng ít hơn */
        const gloom = A ? inv((A.shadeA - 0.2) / 0.26) : 0, sway = dungeon ? 0 : 1 - gloom * 0.55, sun = A ? trio(A.sun) : [1, 0.9, 0.7], shade = A ? trio(A.shade) : [0.2, 0.25, 0.3];
        /* Đất trắng (tuyết, mây, tiên cảnh sáng): bớt tỏa để không cháy */
        const ground = hex(SceneryGround.layout?.biome?.mini?.ground || '#808080'), white = dungeon ? 0 : inv(((ground[0] * 0.3 + ground[1] * 0.59 + ground[2] * 0.11) - 0.66) / 0.18);
        const amb = [0, 1, 2].map(i => { const day = 1 + (S.light[i] - 1) * sway; return dungeon ? 0.96 : day * (1 - white * 0.1 + white * S.night * (i < 2 ? 0.08 : 0.03)) + (shade[i] - 0.1) * gloom * 0.3; }).map(v => (F.arena ? v * 0.55 + 0.48 : v));
        /* Kiếp vân kéo tới: trời sập tối và ngả theo màu của kiếp */
        const wild = real - gale.at < 250 ? gale.k : 0;
        if (wild) amb.forEach((v, i) => { amb[i] = v + (0.13 + gale.c[i] * 0.3 - v) * wild; });
        const beam = [0, 1, 2].map(i => S.beam[i] * (0.55 + 0.45 * sun[i]));
        const mistC = [0, 1, 2].map(i => (A?.mist ? trio(A.mist)[i] : 0.88) * Math.min(1, S.light[i] * 0.82 + 0.1));
        const night = dungeon ? 0.55 : Math.max(S.night * sway, gloom * 0.5);
        lamps(F, now, night, dungeon);
        const span = [W / k, H / k], cam = place(F, F.cam.x, F.cam.y), calm = state.autoTrain ? 1 : 0;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex.src);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        const step = (key, x, y) => [x / fbo[key].w, y / fbo[key].h];
        pass('down', 'a', 'src', { px: [1.5 / W, 1.5 / H] });
        pass('bright', 'c', 'a', { knee: 0.6 });
        pass('blur', 'b', 'a', { px: step('a', 1, 0) });
        pass('blur', 'a', 'b', { px: step('a', 0, 1) });
        pass('blur', 'd', 'c', { px: step('c', 1, 0) });
        pass('blur', 'c', 'd', { px: step('c', 0, 1) });
        pass('down', 'e', 'c', { px: step('c', 1.4, 1.4) });
        pass('blur', 'f', 'e', { px: step('e', 1.3, 0) });
        pass('blur', 'e', 'f', { px: step('e', 0, 1.3) });
        pass('light', 'lightT', 'a', { cam, span, amb, t, cloud: dungeon ? 0 : 0.42 * (1 - S.night * 0.55), night, aspect, white, lp: lampP, lc: lampC });
        pass('air', 'airT', 'a', { cam, span, beam, mistC, t, beams: dungeon ? 0 : S.beams * (1 - gloom * 0.5) * (1 - wild), mist: dungeon ? 0.3 : S.mist * (A?.mist ? 1 : 0.62), aspect, night });

        shocks = shocks.filter(s => real - s.at < s.ms);
        const sh = new Float32Array(T.shocks * 4);
        shocks.forEach((s, i) => { const q = (real - s.at) / s.ms; sh.set([(s.x - F.cam.x) / span[0] * aspect, (s.y - F.cam.y) / span[1], Math.pow(q, 0.7) * s.r, s.power * (1 - q) * (1 - q)], i * 4); });
        const I = F.arena ? { ink: 0, r: 0 } : inkNow(F, now, real), p = F.player, ff = Math.max(0, 1 - (real - flare.at) / 1400), hp = p ? p.hp / p.maxHp : 1, m = F.minimapRing;
        pass('final', null, 'src', {
            soft: 'a', glow: 'c', wide: 'e', lightT: 'lightT', airT: 'airT', px: [1 / W, 1 / H], cam, span, res: [W, H], t: t % 600, aspect, night,
            hush: Math.sin(Math.PI * Math.pow(inv((real - dim.at) / dim.ms), 0.6)) * dim.k,
            bloom: S.bloom * (0.72 + night * 0.5), white, sat: S.sat * (1 - calm * 0.06), dof: (dungeon ? 0.55 : F.input?.touch ? 0.7 : 1) * (1 - wild * 0.85), vig: 0.24 + night * 0.16 + calm * 0.14,
            ink: I.ink, inkR: I.r, inkC: [(p.x - F.cam.x) / span[0] * aspect, (p.y - 40 - F.cam.y) / span[1]],
            lowHp: hp < 0.28 && p.state !== 'dead' ? (0.28 - hp) / 0.28 * (0.75 + 0.25 * Math.sin(t * 5)) : 0,
            map: new Float32Array([m ? m.cx * F.dpr : 0, m ? H - m.cy * F.dpr : 0, m ? m.r * F.dpr : 0, 0]),
            sh, flare: new Float32Array([...flare.color, ff * ff * flare.power])
        });
    }

    /* Sàn đấu riêng (boss, tỷ thí): cùng lớp sáng, khung nhìn suy từ độ lệch và tỉ lệ của sàn */
    const stage = { arena: true, inView: () => true, minimapRing: null };
    function arena(A, now) {
        const s = A.scale || 1;
        field(Object.assign(stage, { canvas: A.canvas, dpr: A.dpr || 1, scale: s, cam: { x: -(A.offX || 0) / s, y: -(A.offY || 0) / s }, player: A.player, projectiles: A.projectiles, areas: A.areas, locId: A.locId, input: A.input }), now);
    }

    const api = {
        arena, field, on, hour, dotPha, sky, canhGio,
        get active() { return on() && !!gl; },
        /* Bóng đổ: nắng từ trái, sớm và chiều thì dài, trưa ngắn, đêm mờ; hầm tối không có */
        shadow() {
            if ((SceneryGround.layout?.dungeon && !SceneryGround.layout.sang) || OpenWorld?.pocket) return null;
            const h = hour(), low = Math.min(1, Math.abs(h - 12.5) / 6), N = sky(h).night;
            return { kx: N > 0.5 ? 0.45 : 0.22 + low * low * 0.85, ky: N > 0.5 ? 0.34 : 0.3 + (1 - low) * 0.06, a: (0.36 - low * 0.08) * (1 - N) + 0.2 * N };
        },
        /* Sóng chấn từ (x, y) trong thế giới. power 0..1.5, r: bán kính lan theo chiều cao màn hình */
        shock(x, y, power = 0.7, r = 1, ms = 900) { shocks.push({ x, y, power, r, ms, at: performance.now() }); if (shocks.length > T.shocks) shocks.shift(); },
        /* Đèn chớp của một cú đánh; hush: trời đất tối đi một nhịp cho chiêu lớn */
        spark(x, y, color, r = 200, k = 1, ms = 400) { sparks.push({ x, y, c: hex(color).map(v => v * v), r, k: k * 0.75, ms, at: performance.now() }); if (sparks.length > 24) sparks.shift(); },
        storm(k, color) { gale = { k: inv(k), c: hex(color), at: performance.now() }; },
        hush(k = 0.5, ms = 1100) { dim = { at: performance.now(), ms, k }; },
        flare(color = '#fff0c0', power = 0.5) { flare = { at: performance.now(), power, color: hex(color) }; },
        /* Màu loang lại từ đầu tại chỗ đang đứng */
        bloomInk(ms = T.inkMs) { ink = { at: performance.now(), ms }; },
        /* Chỉ để xem thử: ép giờ (0..24), null là theo đồng hồ */
        force(h) { forced = h; }
    };
    return api;
})();

/* Vật phát sáng trong bố cục: [lửa ấm?, bán kính, độ sáng ban đêm] */
const TQ_LAMP = { lantern: [1, 300, 0.95], ding: [1, 260, 0.6], brazier: [1, 340, 1], volcano: [1, 460, 1.1], lotusbig: [1, 300, 0.7], icefall: [0, 300, 0.6], icespire: [0, 240, 0.55], crystal: [0, 260, 0.8], orb: [0, 280, 0.8], portal: [0, 380, 1], planet: [0, 320, 0.7], coil: [0, 280, 0.7], moongate: [0, 300, 0.7], wheel: [0, 280, 0.7] };
const TQ_HOME = { hall: 1, house: 1, pagoda: 1, tower: 1, pavilion: 1, stall: 1, turret: 1, citygate: 1 };
if (typeof window !== 'undefined') window.ThienQuang = ThienQuang;
