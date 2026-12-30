/* Đang chơi bằng cảm ứng: lời chỉ dẫn nói theo nút trên màn hình, không nhắc phím hay chuột */
function touchUI() {
    if (typeof document !== 'undefined' && document.body?.classList?.contains('touch')) return true;
    return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
}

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
    Object.assign(I, {
        trash: `<path d="M15 20h34l-3 38H18z" ${G}/><path d="M10 13h44v7H10z" ${G}/><path d="M25 6h14v7H25z" ${C}/><path d="M25 28v22M32 28v22M39 28v22"/>`,
        copy: `<path d="M20 6h34v42H20z" ${W}/><path d="M9 17h34v42H9z" ${G}/><path d="M17 29h18M17 38h18M17 47h11"/>`,
        warn: `<path d="M32 5l28 51H4z" ${G}/><path d="M32 22v17" stroke="#7a1d15" stroke-width="6.5"/><circle cx="32" cy="47.500" r="3.600" fill="#7a1d15" stroke="none"/>`,
        clock: `<path d="M14 5h36v8H14zM14 51h36v8H14z" ${G}/><path d="M18 13h28c0 12-9 14-9 19s9 7 9 19H18c0-12 9-14 9-19s-9-7-9-19z" ${W}/><path d="M23 48c2-7 7-8 9-13 2 5 7 6 9 13zM26 22h12l-6 7z" ${J}/>`,
        gift: `<path d="M9 28h46v30H9z" ${C}/><path d="M5 18h54v11H5z" ${C}/><path d="M27 18h10v40H27z" ${G}/><path d="M32 17C22 20 13 14 18 7c6-5 13 2 14 10 1-8 8-15 14-10 5 7-4 13-14 10z" ${G}/>`,
        cup: `<path d="M17 12H6c0 13 5 19 14 20M47 12h11c0 13-5 19-14 20" fill="none" stroke-width="8"/><path d="M17 12H6c0 13 5 19 14 20M47 12h11c0 13-5 19-14 20" stroke="url(#uig)" stroke-width="3.600"/><path d="M15 6h34c0 20-5 31-17 34C20 37 15 26 15 6z" ${G}/><path d="M28 39h8v10h-8z" ${G}/><path d="M18 49h28v9H18z" ${C}/>`,
        crown: `<path d="M8 50L4 18l15 12L32 8l13 22 15-12-4 32z" ${G}/><path d="M8 48h48v9H8z" ${C}/><circle cx="32" cy="34" r="5" ${J}/>`,
        pill: `<path d="M22 6h20v11c10 5 14 13 14 23 0 14-10 19-24 19S8 54 8 40c0-10 4-18 14-23z" ${J}/><path d="M19 4h26v9H19z" ${C}/><path d="M16 36h32v14H16z" ${W}/><circle cx="32" cy="43" r="4" ${C}/>`,
        skull: `<path d="M32 5c17 0 26 11 26 25 0 9-4 14-10 17v12H16V47C10 44 6 39 6 30 6 16 15 5 32 5z" ${W}/><circle cx="21" cy="31" r="6.500" fill="#2a180c"/><circle cx="43" cy="31" r="6.500" fill="#2a180c"/><path d="M32 38l4 7h-8zM25 50v8M32 50v8M39 50v8" fill="#2a180c"/>`,
        drop: `<path d="M32 4c9 14 20 24 20 36 0 13-9 20-20 20s-20-7-20-20C12 28 23 18 32 4z" ${C}/>${HI('M21 41c0 6 3 10 8 12')}`,
        water: `<path d="M32 4c9 14 20 24 20 36 0 13-9 20-20 20s-20-7-20-20C12 28 23 18 32 4z" fill="#4aa3e0"/>${HI('M21 41c0 6 3 10 8 12')}`,
        heart: `<path d="M32 57C10 42 3 29 7 18 12 6 27 7 32 18 37 7 52 6 57 18c4 11-3 24-25 39z" ${C}/>${HI('M13 25c0-6 4-9 8-9')}`,
        eye: `<path d="M3 32C14 13 50 13 61 32 50 51 14 51 3 32z" ${W}/><circle cx="32" cy="32" r="11" ${J}/><circle cx="32" cy="32" r="4.500" fill="#1f1008"/>`,
        hammer: `<path d="M28 26l8-3 14 33-8 4z" ${C}/><path d="M8 12L38 3l10 18-30 11z" ${G}/>`,
        ore: `<path d="M7 48l6-22 17-14 20 6 8 24-14 15H18z" fill="#9a8468"/><path d="M24 24l10-8 9 8-4 14-13 2z" ${J}/>`,
        sun: `<path d="M32 2l6 11 12-4-2 12 13 3-9 8 9 9-13 2 2 12-12-4-6 11-6-11-12 4 2-12-13-2 9-9-9-8 13-3-2-12 12 4z" ${G}/><circle cx="32" cy="32" r="10" ${W}/>`,
        moon: `<path d="M42 6C21 8 12 24 17 40c5 15 23 22 38 12-15 1-26-7-27-20-1-11 5-20 14-26z" ${W}/>`,
        snow: `<path d="M32 4v56M8 18l48 28M56 18L8 46" stroke-width="9"/><path d="M32 4v56M8 18l48 28M56 18L8 46" stroke="#bfe8ff" stroke-width="4.500"/><circle cx="32" cy="32" r="6" ${W}/>`,
        paw: `<path d="M32 32c10 0 18 9 18 18 0 8-9 9-18 7-9 2-18 1-18-7 0-9 8-18 18-18z" ${G}/><circle cx="12" cy="29" r="6.500" ${G}/><circle cx="25" cy="15" r="7" ${G}/><circle cx="40" cy="15" r="7" ${G}/><circle cx="52" cy="29" r="6.500" ${G}/>`,
        dice: `<path d="M9 9h46v46H9z" ${W}/><g ${C}><circle cx="20" cy="20" r="4.500"/><circle cx="44" cy="20" r="4.500"/><circle cx="32" cy="32" r="4.500"/><circle cx="20" cy="44" r="4.500"/><circle cx="44" cy="44" r="4.500"/></g>`,
        help: `<circle cx="32" cy="32" r="27" ${J}/><path d="M23 25c0-13 19-12 19-1 0 8-10 8-10 15" stroke-width="10"/><path d="M23 25c0-13 19-12 19-1 0 8-10 8-10 15" stroke="#fffdf2" stroke-width="5"/><circle cx="32" cy="49" r="4" fill="#fffdf2"/>`,
        talisman: `<path d="M17 4h30v56H17z" fill="#f3cf63"/><path d="M17 4h30v9H17z" ${C}/><path d="M24 22h16M32 22v14M24 36h16M27 44c4 8 6 8 10 0" stroke="#a82a1c" stroke-width="3"/>`,
        pearl: `<path d="M14 50c4 10 32 10 36 0l4 10H10z" ${G}/><circle cx="32" cy="29" r="23" fill="#7d6bd6"/><path d="M20 34c0-12 20-14 22-4 1 8-12 10-13 2" stroke="#e9e2ff" stroke-width="3"/>${HI('M17 22c3-6 8-9 13-9')}`,
        array: `<circle cx="32" cy="32" r="27" fill="#2a4a5c"/><path d="M32 7l22 38H10zM32 57L10 19h44z" stroke="#1f1008" stroke-width="7"/><path d="M32 7l22 38H10zM32 57L10 19h44z" stroke="url(#uig)" stroke-width="3.400"/><circle cx="32" cy="32" r="6" ${J}/>`,
        taiji: `<circle cx="32" cy="32" r="27" ${W}/><path d="M32 5a27 27 0 0 1 0 54 13.500 13.500 0 0 1 0-27 13.500 13.500 0 0 0 0-27z" fill="#2a180c"/><circle cx="32" cy="18.500" r="4" fill="#2a180c" stroke="none"/><circle cx="32" cy="45.500" r="4" fill="#fffdf2" stroke="none"/>`,
        exit: `<path d="M8 5h31v54H8z" ${C}/><circle cx="31" cy="33" r="3" ${G}/><path d="M34 24h12V13l16 19-16 19V40H34z" ${J}/>`
    });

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

    /* ---------- emoji trong chữ của các bảng: đổi thành icon tương ứng, không có thì bỏ ---------- */
    const EMOJI = Object.fromEntries(Object.entries({
        quest: '📜📃📄📝📋📨📬', log: '📘📖📕📚📔', attack: '⚔️🤺', skill: '🗡️🪓', fire: '🔥🌋☄️💥', star: '🌟⭐🏵️🎖️', bolt: '⚡🌩️', shield: '',
        parry: '🛡️🔰', gem: '💎🔷💠', lock: '🔒🔐⛔', heal: '🌿🌱🍀🌾🍃🌲🌳🎋🌵', water: '💧', wave: '🌊', mount: '🏔️⛰️🗻🗿🏜️', warn: '⚠️❗🚧', drop: '🩸',
        gift: '🎁📦', crown: '👑🔱', taiji: '☯️', friend: '🤝👥👤🧑🙏', swirl: '🌀💫🌌🕳️🌪️', check: '✅✔️☑️✓', close: '❌✕✖️', cup: '🏆🥇🥈🥉🎴', body: '💪🧬🧘',
        shop: '💰🏦🪙🏪🛒', hammer: '🔨⛏️', ore: '🪨🧱', sect: '⛩️🏛️🏯🏰🛕', clock: '⏳⌛⏱️🕯️', sun: '☀️🌅🔆', moon: '🌙🌑🌕', snow: '❄️🧊', map: '🧭🗺️📍🛤️🌉🌐🌍',
        trash: '🗑️🧹', copy: '📇', chat: '💬🗨️📣', skull: '💀☠️👻⚰️🪦', lotus: '🌸🪷🌺💮', pill: '💊🧪⚗️🍑🏺', pearl: '🔮', gate: '🚪🏠🏡', heart: '❤️💖💔💚💙', eye: '👁️🔍', array: '🧿',
        dice: '🎲🎯', help: '❓❔', talisman: '🏮🪔', paw: '🐾🐉🐲🦊🐯🐍🐒🐺🐋🦅', auto: '🔄🔁🤖', exit: '🏃🚶↩️', system: '⚙️', hero: '🧙🥋', bag: '🎒', root: '🌈', zone: '🗼', fly: '🪶🕊️'
    }).flatMap(([name, list]) => [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(list)].map(x => [[...x.segment.replace(/\uFE0F/g, '')][0], name])));
    /* Chỉ bắt hình màu và vài dấu dùng như icon; mũi tên, dấu cộng, ký hiệu ◇ ▸ vẫn là chữ */
    const EMOJI_RX = /(?:[\u{1F000}-\u{1FAFF}\u2600-\u26FF\u2702-\u27BF\u2B50\u2B55\u23E9-\u23FA\u231A\u231B\u21A9]\uFE0F?(?:\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)+\s?/gu;
    const SKIP = '#combatHud, script, style, textarea, input, svg, .keep-emoji';

    function cleanText(node) {
        const text = node.nodeValue;
        EMOJI_RX.lastIndex = 0;
        if (!text || !EMOJI_RX.test(text)) return;
        const parent = node.parentElement;
        if (!parent || parent.closest(SKIP)) return;
        const box = document.createDocumentFragment();
        let at = 0;
        text.replace(EMOJI_RX, (m, i) => {
            if (i > at) box.append(text.slice(at, i));
            /* Nhiều hình liền nhau: chỉ giữ hình đầu có icon */
            const name = [...m.replace(/[\uFE0F\u200D\s]/g, '')].map(ch => EMOJI[ch]).find(Boolean);
            if (name && I[name]) {
                const span = document.createElement('span');
                span.className = 'ui-em';
                span.innerHTML = svg(name);
                box.append(span);
            }
            at = i + m.length;
            return m;
        });
        if (at < text.length) box.append(text.slice(at));
        node.replaceWith(box);
    }

    function clean(root) {
        if (root.nodeType === 3) { cleanText(root); return; }
        if (root.nodeType !== 1 || root.closest(SKIP)) return;
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
        while (walk.nextNode()) list.push(walk.currentNode);
        list.forEach(cleanText);
    }

    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
        clean(document.body);
        new MutationObserver(records => {
            for (const r of records) {
                if (r.target.closest?.('#combatHud')) continue;
                r.addedNodes.forEach(clean);
            }
        }).observe(document.body, { childList: true, subtree: true });
    }

    return { svg, fill, clean, has: name => !!I[name], names: () => Object.keys(I) };
})();

/* Hình nhân vật trong các bảng: vẽ bằng đúng bộ pixel ngoài cánh đồng. html() trả về thẻ canvas, ảnh tải xong thì tự vẽ lại. */
const UiFigure = (() => {
    const looks = new Map();
    const EVERY_MS = 350;
    const TRIES = 40;
    let seq = 0;

    /* bust: đầu và vai; không thì cả người */
    function html(look, { bust = false, cls = '', facing = Math.PI / 2 } = {}) {
        const id = ++seq;
        looks.set(id, { look, bust, facing, tries: 0 });
        if (looks.size > 60) looks.delete(looks.keys().next().value);
        return `<canvas class="ui-fig ${bust ? 'bust' : ''} ${cls}" width="${bust ? 240 : 300}" height="${bust ? 280 : 400}" data-fig="${id}"></canvas>`;
    }

    /* Ảnh gốc tải chưa xong thì khung vẽ vẫn trống: soi một cột ở giữa để biết */
    function drawn(c) {
        const px = c.getContext('2d').getImageData(c.width >> 1, 0, 1, c.height).data;
        for (let i = 3; i < px.length; i += 4) if (px[i]) return true;
        return false;
    }

    /* Chân dung vẽ riêng cho hội thoại (assets/chars/bust). null: đang tải; false: người này không có hoặc tải hỏng */
    const portraits = {};
    function portraitOf(look) {
        const id = look.portrait;
        if (!id) return false;
        if (!portraits[id]) {
            const img = portraits[id] = new Image();
            img.onerror = () => { img.failed = true; };
            img.src = `assets/chars/bust/${id}.webp?v=${document.body.dataset.gameVersion || ''}`;
        }
        const img = portraits[id];
        return img.failed ? false : img.complete && img.naturalWidth ? img : null;
    }

    function paint(c, rec) {
        if (typeof ActionPainter === 'undefined') return;
        const g = c.getContext('2d'), k = rec.bust ? 5 : 4, pose = { state: 'idle', facing: rec.facing, t: 0, scale: k, force: true, rim: '' };
        const fig = ActionPainter.frame(rec.look, pose), H = fig.height;
        g.clearRect(0, 0, c.width, c.height);
        g.imageSmoothingEnabled = false;
        /* Chừa chỗ cho mũ cao; trẻ con và người còng đầu thấp hơn thì nhấc lên cho mặt vào giữa khung */
        const low = Math.max(0, (fig.headY ?? -67.5) + 67.5), foot = rec.bust ? 46 + H * k - low * 3 : c.height - 28;
        if (typeof LinhQuang !== 'undefined') LinhQuang.behind(g, rec.look, fig, c.width / 2, foot, k, 0);
        const face = rec.bust && portraitOf(rec.look);
        if (face === null) { c.__fig = ++rec.tries; if (rec.tries <= TRIES) return; }
        if (face) {
            g.drawImage(face, (c.width - face.width * 2) / 2, c.height - face.height * 2, face.width * 2, face.height * 2);
            rec.done = typeof LinhQuang === 'undefined' || LinhQuang.ready(rec.look) || ++rec.tries > TRIES;
            c.__fig = rec.tries;
            return;
        }
        const f = ActionPainter.draw(g, rec.look, c.width / 2, foot, pose);
        /* Tranh hay vòng còn đang tải thì đây mới là hình tạm (có khi là dáng quay lưng): lát nữa vẽ lại */
        const ready = !f?.pending && (typeof LinhQuang === 'undefined' || LinhQuang.ready(rec.look));
        rec.done = (!!f?.pixel && ready && drawn(c)) || ++rec.tries > TRIES;
        c.__fig = rec.tries;
    }

    function tick() {
        if (document.hidden) return;
        document.querySelectorAll('canvas[data-fig]').forEach(c => {
            const rec = looks.get(Number(c.dataset.fig));
            if (rec && (!rec.done || c.__fig == null)) paint(c, rec);
        });
    }
    if (typeof document !== 'undefined') setInterval(tick, EVERY_MS);
    return { html, tick, drawn };
})();

if (typeof window !== 'undefined') Object.assign(window, { UiIcons, UiFigure });
