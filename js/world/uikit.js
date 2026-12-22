/* Bộ icon giao diện "Vân Mộc": tự vẽ bằng SVG, nét ở mọi cỡ màn hình. Dùng UiIcons.svg('bag'). */
const UiIcons = (() => {
    const G='fill="url(#uig)"',J='fill="url(#uij)"',C='fill="url(#uic)"',W='fill="url(#uip)"',N='fill="none"';
    const HI=d=>`<path d="${d}" fill="none" stroke="#fff6d6" stroke-opacity=".75" stroke-width="1.6"/>`;
    const LN=(d,w=2.4,c='#1f1008')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
    const GL=(d,w=4)=>LN(d,w+3.4)+LN(d,w,'url(#uig)');
    const sword=(t,s=1)=>`<g transform="${t}"><path d="M28 7l4-6 4 6v33h-8z" ${W}/><path d="M32 4v36" stroke-width="1.2" stroke-opacity=".55" fill="none"/><path d="M20 38c5 3 19 3 24 0l-3 8H23z" ${G}/><path d="M29.500 46h5v10h-5z" ${C}/><circle cx="32" cy="58.500" r="3.600" ${J}/></g>`;
    const roof=(y,w,h=8)=>`<path d="M${32-w} ${y+h}C${32-w+4} ${y+h-1} ${32-w*.45} ${y+3} 32 ${y}C${32+w*.45} ${y+3} ${32+w-4} ${y+h-1} ${32+w} ${y+h}L${32+w-5} ${y+h+3.500}H${32-w+5}Z" ${G}/>`;
    let gear='';{const p=[];for(let i=0;i<8;i++)for(const[a,r]of[[-13,19],[-9,27],[9,27],[13,19]]){const t=(i*45+a)*Math.PI/180;p.push((32+r*Math.cos(t)).toFixed(1)+','+(32+r*Math.sin(t)).toFixed(1))}gear=p.join(' ')}
    const I = {
    hero:`<path d="M8 59c0-15 10-21 24-21s24 6 24 21z" ${G}/><path d="M23 39l9 12 9-12" ${W}/><path d="M32 51v8"/><path d="M20 27c0-10 5-15 12-15s12 5 12 15c0 3 1 7 3 9H17c2-2 3-6 3-9z" ${C} style="fill:#6d4630"/><path d="M23.500 25c0 8 4 13 8.500 13s8.500-5 8.500-13c-5 0-9-2-11-5-1 3-3 5-6 5z" ${W}/><circle cx="32" cy="8" r="6.500" ${G}/><path d="M20 10l24-4" stroke="#1f1008" stroke-width="5.500"/><path d="M21 9.800l22-3.600" stroke="#7fe0bf" stroke-width="2.600"/><path d="M27 29.500h3M34 29.500h3" stroke-width="1.800"/>`,
    bag:`<path d="M20 23C6 35 6 58 21 58.500h22C58 58 58 35 44 23z" ${G}/><path d="M20 23L15 9c7 4 11-3 17 1 6-4 10 3 17-1l-5 14z" ${G}/><path d="M17.500 21.500h29v5h-29z" ${C}/><path d="M43 26c5 4 3 9 6 13" stroke="#c8402f" stroke-width="3"/><circle cx="32" cy="42" r="8" ${J}/><path d="M29 39h6v6h-6z" fill="#1f1008" stroke="none"/>`+HI('M16 40c1-5 4-9 7-12'),
    skill:`<path d="M53 14C61 31 52 53 32 55 14 56 6 42 9 29" fill="none" stroke-width="7"/><path d="M53 14C61 31 52 53 32 55 14 56 6 42 9 29" fill="none" stroke="url(#uij)" stroke-width="3.600"/>`+sword("translate(-6 -6) rotate(40 32 32) scale(1.16) translate(-2 -2)"),
    quest:`<path d="M15 13h34v38H15z" ${W}/><path d="M22 21h20M22 27h20" stroke="#8a5f2c"/><circle cx="32" cy="39" r="6.500" ${C}/><path d="M32 35.500l3.500 3.500-3.500 3.500-3.500-3.500z" fill="#fbe6a6" stroke="none"/><path d="M8 7h48v8H8zM8 49h48v8H8z" ${G}/><path d="M4 8h5v6H4zM55 8h5v6h-5zM4 50h5v6H4zM55 50h5v6h-5z" ${C}/>`,
    map:`<path d="M6 14l17-6 18 6 17-6v42l-17 6-18-6-17 6z" ${W}/><path d="M23 8v42M41 14v42" stroke="#8a5f2c" stroke-width="1.800"/><path d="M12 46c6-9 11-2 16-10s8-8 13-6" stroke="#2f7a66" stroke-width="3" stroke-dasharray="5 4"/><path d="M45 22l8 8M53 22l-8 8" stroke="#1f1008" stroke-width="6.500"/><path d="M45 22l8 8M53 22l-8 8" stroke="#d9503c" stroke-width="3.400"/>`,
    zone:`<path d="M20 50h24v8H20zM22 34h20v10H22zM25 20h14v7H25z" ${C}/><path d="M29 50h6v8h-6z" fill="#1f1008"/><path d="M30 9l2-7 2 7z" ${J}/>${roof(43,26)}${roof(26,21)}${roof(9,15)}`,
    sect:`<path d="M12 24h7v35h-7zM45 24h7v35h-7z" ${C}/><path d="M9 30h46v6H9z" ${G}/><path d="M24 26h16v14H24z" ${J}/><path d="M9 56h13v5H9zM42 56h13v5H42z" ${G}/>${roof(8,30,11)}`,
    friend:`<path d="M30 57c0-13 6-19 15-19s15 6 15 19z" ${J}/><circle cx="45" cy="27" r="9" ${W}/><path d="M35 26c0-9 4-12 10-12s10 3 10 12c-6 0-10-2-12-5-2 3-4 5-8 5z" style="fill:#6d4630"/><path d="M4 59c0-15 7-21 17-21s17 6 17 21z" ${G}/><path d="M15 39l6 9 6-9" ${W}/><circle cx="21" cy="26" r="10" ${W}/><path d="M10 25c0-10 5-13 11-13s11 3 11 13c-6 0-11-2-13-6-2 4-5 6-9 6z" style="fill:#6d4630"/><circle cx="21" cy="9.500" r="4" style="fill:#6d4630"/>`,
    log:`<path d="M12 8h38c4 0 4 4 4 4v44H16c-6 0-6-7-6-7V11s0-3 2-3z" ${G}/><path d="M12 49c0-3 3-4 5-4h37v8H17c-3 0-5-1-5-4z" ${W}/><path d="M19 8v37" stroke-width="2"/><path d="M27 15h17v18H27z" ${C}/><path d="M31 20h9M31 25h9" stroke="#fbe6a6"/>`,
    system:`<polygon points="${gear}" ${G}/><circle cx="32" cy="32" r="12" fill="#2a180c"/><circle cx="32" cy="32" r="7" ${J}/>`,
    shop:`<circle cx="32" cy="32" r="26" ${G}/><circle cx="32" cy="32" r="20.500" fill="none" stroke-width="1.500"/><path d="M24 24h16v16H24z" fill="#2a180c"/><path d="M32 13v6M32 45v6M13 32h6M45 32h6" stroke-width="3.400"/>`+HI('M11 27c2-8 8-14 15-16'),
    fly:`<g transform="translate(-2 -8) rotate(68 32 32) translate(3 0) scale(.95)">${sword('')}</g><path d="M14 57c-8 0-10-10-2-12 1-8 12-9 15-3 5-6 15-3 15 4 9-3 15 11 5 11z" ${W}/><path d="M17 51c3-5 9-3 8 1M35 52c3-5 9-3 8 1" stroke="#8a5f2c" stroke-width="1.800"/>`,
    auto:`<path d="M12 36A21 21 0 0 1 47 17" fill="none" stroke-width="9"/><path d="M12 36A21 21 0 0 1 47 17" fill="none" stroke="url(#uig)" stroke-width="5"/><path d="M52 28A21 21 0 0 1 17 47" fill="none" stroke-width="9"/><path d="M52 28A21 21 0 0 1 17 47" fill="none" stroke="url(#uig)" stroke-width="5"/><path d="M41 6l17 9-13 12z" ${G}/><path d="M23 58L6 49l13-12z" ${G}/><circle cx="32" cy="32" r="8" ${J}/>`,
    attack:sword('rotate(-42 32 32) translate(0 1)')+sword('rotate(42 32 32) translate(0 1)'),
    dodge:GL('M6 24h30c12 0 11-15 1-14-4 0-6 4-4 7')+GL('M4 35h44c12 0 12 16 1 15-5-1-6-5-4-8')+GL('M12 46h16c8 0 7 11 0 10-3 0-4-3-3-5',3),
    parry:`<path d="M32 4c8 6 15 7 23 7 1 24-6 40-23 49C15 51 8 35 9 11c8 0 15-1 23-7z" ${G}/><path d="M32 12c6 4 11 5 16 5.500 0 17-5 28-16 35-11-7-16-18-16-35 5-.5 10-1.500 16-5.500z" ${J}/><path d="M32 22l8 9-8 10-8-10z" ${W}/>`,
    chat:`<path d="M8 10h48c3 0 4 2 4 4v26c0 3-2 4-4 4H34L20 57l2-13H8c-3 0-4-2-4-4V14c0-2 1-4 4-4z" ${W}/><g ${C}><circle cx="19" cy="27" r="3.600"/><circle cx="32" cy="27" r="3.600"/><circle cx="45" cy="27" r="3.600"/></g>`,
    more:[[32,13],[13,32],[51,32],[32,51]].map(([x,y],i)=>`<path d="M${x} ${y-10}l10 10-10 10-10-10z" ${i%2?J:G}/>`).join('')+`<circle cx="32" cy="32" r="4" ${C}/>`,
    gem:`<path d="M20 10h24l12 14-24 34L8 24z" ${J}/><path d="M8 24h48M20 10l5 14 7 34 7-34 5-14" fill="none" stroke-width="1.600" stroke-opacity=".6"/><path d="M22 13h10l-6 8H14z" fill="#fff" fill-opacity=".6" stroke="none"/>`,
    lock:`<path d="M20 29V20c0-16 24-16 24 0v9" fill="none" stroke-width="9"/><path d="M20 29V20c0-16 24-16 24 0v9" fill="none" stroke="url(#uig)" stroke-width="4.600"/><path d="M12 28h40v29H12z" ${G}/><circle cx="32" cy="40" r="4.500" fill="#1f1008"/><path d="M30.500 41h3v9h-3z" fill="#1f1008" stroke="none"/>`,
    close:LN('M16 16l32 32M48 16L16 48',12)+LN('M16 16l32 32M48 16L16 48',6.500,'url(#uig)'),
    check:LN('M11 34l14 14 29-32',13)+LN('M11 34l14 14 29-32',7,'url(#uig)'),
    root:[['#f2d06b',0],['#6fb8f0',72],['#7bd48a',144],['#ef6b55',216],['#c79a63',288]].map(([c,a])=>`<g transform="rotate(${a} 32 32)"><path d="M32 3c9 9 9 17 0 25-9-8-9-16 0-25z" fill="${c}"/></g>`).join('')+`<circle cx="32" cy="32" r="6.500" ${G}/>`,
    body:`<path d="M32 3C52 8 62 26 57 42c-3 11-13 18-25 19C20 60 10 53 7 42 2 26 12 8 32 3z" ${J}/><path d="M32 10c14 5 21 18 18 30-3 9-10 14-18 15-8-1-15-6-18-15C11 28 18 15 32 10z" fill="#143c34"/><circle cx="32" cy="22" r="6" ${G}/><path d="M12 45c5-3 9-5 11-13 3-4 15-4 18 0 2 8 6 10 11 13-6 7-34 7-40 0z" ${G}/><circle cx="32" cy="38" r="3" ${C}/>`,
    break:`<path d="M32 2l12 15h-7v14h-10V17h-7z" ${J}/><path d="M32 25c8 8 9 20 0 32-9-12-8-24 0-32z" ${W}/><path d="M12 29c10 1 17 11 18 28C17 57 9 45 12 29zM52 29c-10 1-17 11-18 28 13 0 21-12 18-28z" ${G}/><path d="M3 43c9-1 19 4 26 15-13 4-23-3-26-15zM61 43c-9-1-19 4-26 15 13 4 23-3 26-15z" ${C}/>`,
    gate:`<path d="M10 60V28C10 4 54 4 54 28v32z" ${G}/><path d="M18 60V30c0-15 28-15 28 0v30z" ${J}/><path d="M32 19v41" stroke-width="1.600"/><circle cx="28" cy="42" r="2" ${G}/><circle cx="36" cy="42" r="2" ${G}/>`,
    star:`<path d="M32 4l8 18 20 2-15 13 4 20-17-10-17 10 4-20L4 24l20-2z" ${G}/>`,
    fire:`<path d="M33 2c4 12 20 19 20 37 0 13-9 22-21 22S11 52 11 39c0-9 5-13 8-20 3 4 4 7 5 10 6-7 10-15 9-27z" ${C}/><path d="M33 24c2 8 11 12 11 22 0 8-5 13-12 13s-12-5-12-12c0-6 4-9 6-13 2 2 3 4 3 6 3-4 5-9 4-16z" fill="#ffb347"/><path d="M32 41c2 4 6 6 6 11 0 4-3 7-6 7s-6-3-6-7 4-6 6-11z" fill="#fff0b8" stroke="none"/>`,
    lotus:`<path d="M32 8c10 11 10 27 0 41-10-14-10-30 0-41z" fill="#ffd9e0"/><path d="M12 19c13 3 20 15 19 33C15 49 8 35 12 19zM52 19c-13 3-20 15-19 33 16-3 23-17 19-33z" fill="#f39ab0"/><path d="M2 36c12-1 23 5 29 18-14 5-26-2-29-18zM62 36c-12-1-23 5-29 18 14 5 26-2 29-18z" fill="#d95f80"/>`,
    mount:`<path d="M2 57l16-30 8 10L38 8l24 49z" fill="#8f7a5c"/><path d="M38 8l9 18-7-3-4 6-5-4z" ${W}/><path d="M18 27l5 9-5-1-4 5-2-2z" ${W}/><path d="M26 37l6 20M46 36l-4 21" stroke-width="1.600" stroke-opacity=".5"/>`,
    wave:`<path d="M3 48C10 20 30 6 46 14c10 5 11 18 2 21-7 2-11-4-8-9-10-1-14 9-9 16 6 8 20 9 30 3-4 11-16 15-30 15-13 0-24-4-28-12z" fill="#4aa3e0"/><path d="M12 45c5-14 15-23 27-24" stroke="#dff4ff" stroke-width="3"/>`,
    bolt:`<path d="M38 2L12 36h16L22 62l30-37H35z" fill="#c9a4ff"/><path d="M35 8L18 33h14" stroke="#fff" stroke-width="2"/>`,
    heal:`<path d="M30 60C28 44 14 42 6 26c16-2 25 5 28 16 1-14 8-26 25-30 0 20-7 30-23 34-3 3-3 8-2 14z" fill="#7bd48a"/><path d="M31 46C27 38 20 33 13 30M36 41c4-9 10-16 17-22" stroke="#1f5a3c" stroke-width="2"/>`,
    swirl:GL('M32 32c4-6-6-9-9-2-4 9 7 17 16 12 13-7 8-28-8-29C10 12 2 36 16 50c10 10 27 10 37 1',4.500)
    };

    /* Dải màu dùng chung cho mọi icon, chèn một lần vào trang */
    function mountDefs() {
        if (typeof document === 'undefined' || document.getElementById('uiIconDefs')) return;
        const box = document.createElement('div');
        box.innerHTML = `<svg id="uiIconDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
        <linearGradient id="uig" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".45" stop-color="#e3b85c"/><stop offset="1" stop-color="#9a6428"/></linearGradient>
        <linearGradient id="uij" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#c9ffe9"/><stop offset=".45" stop-color="#4fb693"/><stop offset="1" stop-color="#1b5c4d"/></linearGradient>
        <linearGradient id="uic" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#f58a70"/><stop offset=".5" stop-color="#c8402f"/><stop offset="1" stop-color="#7a1d15"/></linearGradient>
        <linearGradient id="uip" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fffdf2"/><stop offset=".6" stop-color="#f0dfb6"/><stop offset="1" stop-color="#c8a56c"/></linearGradient>
        </defs></svg>`;
        document.body.prepend(box.firstElementChild);
    }
    mountDefs();

    function svg(name, cls = '') {
        return I[name] ? `<svg class="ui-ic ${cls}" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#1f1008" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">${I[name]}</g></svg>` : '';
    }

    /* Điền icon vào mọi thẻ có data-ui-icon trong một khối HTML vừa dựng */
    function fill(root = document) {
        root.querySelectorAll('[data-ui-icon]').forEach(el => {
            if (el.__uiIcon === el.dataset.uiIcon) return;
            el.__uiIcon = el.dataset.uiIcon;
            el.querySelector(':scope > .ui-ic')?.remove();
            el.insertAdjacentHTML('afterbegin', svg(el.dataset.uiIcon));
        });
    }

    return { svg, fill, has: name => !!I[name], names: () => Object.keys(I) };
})();

if (typeof window !== 'undefined') window.UiIcons = UiIcons;
