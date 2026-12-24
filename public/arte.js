// Todos os desenhos do jogo, feitos em SVG. Cada um vira um <symbol> usado por <use>.
const raios = cor => Array.from({ length: 14 }, (_, i) => {
  const a = i * Math.PI / 7, b = a + Math.PI / 14, p = t => `${(100 + 230 * Math.cos(t)).toFixed(0)} ${(104 + 230 * Math.sin(t)).toFixed(0)}`;
  return `<path fill="${cor}" d="M100 104 ${p(a)} ${p(b)}z"/>`;
}).join('');
const fundo = (c, r) => `<rect width="200" height="240" fill="${c}"/><g opacity=".5">${raios(r)}</g><circle cx="100" cy="104" r="82" fill="${r}" opacity=".55"/>`;
const olhos = (cor, y = 102) => [84, 116].map(x => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4.6" fill="#fffaf0"/><circle cx="${x + 1}" cy="${y}" r="3.7" fill="${cor}"/><circle cx="${x + 2.2}" cy="${y - 1.4}" r="1.1" fill="#fff"/>`).join('');
const rosto = (pele, sombra) => `<path fill="${sombra}" d="M86 134h28v36q-14 12-28 0z"/><path fill="${pele}" d="M66 92c0-34 68-34 68 0 0 30-12 55-34 57-22-2-34-27-34-57z"/><path fill="${sombra}" opacity=".55" d="M112 68c15 3 22 12 22 24 0 30-12 55-34 57 17-15 22-46 12-81z"/>`;

const DESENHOS = {
  Duque: fundo('#4a2350', '#7a4380') + `
    <path fill="#cfc8c0" d="M62 74c-10 22-10 52 0 72h76c10-20 10-50 0-72z"/>
    <path fill="#5e2a68" d="M12 240c0-46 34-62 74-72h28c40 10 74 26 74 72z"/>
    <path fill="#47204f" d="M130 172c36 12 58 28 58 68h-46z"/>
    ${rosto('#e9b98f', '#c98f66')}
    <path fill="#fbf5e6" d="M50 176q50 34 100 0l16 22q-66 44-132 0z"/>
    <path fill="#e2d8c2" d="M118 188q18-3 32-12l16 22q-18 13-38 18z"/>
    <g fill="#2a1c2c"><path d="M58 190l3 9-6-1zM78 200l3 9-6-1zM100 204l3 9-6 0zM122 200l3 9-6 0zM143 190l4 8-7 1z"/></g>
    <path fill="#f4efe6" d="M66 108c1 26 6 40 16 52 6 8 12 20 18 26 6-6 12-18 18-26 10-12 15-26 16-52-4 12-12 17-20 17-6-4-22-4-28 0-8 0-16-5-20-17z"/>
    <path fill="#d5cdbf" d="M114 125c8 0 16-5 20-17-1 26-6 40-16 52-6 8-12 20-18 26 6-20 14-34 14-61z"/>
    <path fill="#8d3b3b" d="M91 134q9 6 18 0-9-4-18 0z"/>
    <path fill="#fffaf0" d="M100 124c-8-6-22-3-28 6 12 4 22 3 28-3 6 6 16 7 28 3-6-9-20-12-28-6z"/>
    <path fill="#d59a72" d="M96 104l-4 17q8 5 16 0l-4-17z"/>
    <path fill="#e5b04a" d="M62 90q20-9 38 3 18-12 38-3 3 23-18 26-13 0-20-11-7 11-20 11-21-3-18-26z"/>
    <path fill="#b57d28" d="M100 93q18-12 38-3 3 23-18 26-13 0-20-11z" opacity=".55"/>
    <path fill="#3a1b1f" d="M73 102q11-10 22 1-11 9-22-1zM105 103q11-11 22-1-11 10-22 1z"/>${olhos('#5b3b1c')}
    <path fill="#8e2438" d="M66 76q-2-26 34-34 36 8 34 34-34-12-68 0z"/>
    <path fill="#efbf57" d="M62 80l-7-38 21 17 24-31 24 31 21-17-7 38q-38-14-76 0z"/>
    <path fill="#b9812b" d="M100 28l24 31 21-17-7 38q-18-7-38-7z" opacity=".5"/>
    <path fill="#fbe19a" d="M62 80q38-14 76 0l-1 7q-37-13-74 0z"/>
    <g fill="#c33b4a"><circle cx="100" cy="62" r="5"/><circle cx="79" cy="67" r="3.4"/><circle cx="121" cy="67" r="3.4"/></g>
    <g fill="#fff4cf"><circle cx="55" cy="41" r="4.5"/><circle cx="100" cy="27" r="5.5"/><circle cx="145" cy="41" r="4.5"/></g>`,

  Assassino: fundo('#1f2836', '#3d4b61') + `
    <path fill="#2b3444" d="M8 240c2-46 20-64 34-82C30 70 62 28 100 16c38 12 70 54 58 142 14 18 32 36 34 82z"/>
    <path fill="#1c2330" d="M100 16c38 12 70 54 58 142 14 18 32 36 34 82h-70c22-62 26-150-22-224z"/>
    <path fill="#3d4a60" d="M42 158C32 80 60 34 100 16 72 44 56 90 62 150z"/>
    <path fill="#0c0f16" d="M60 106c0-36 18-58 40-64 22 6 40 28 40 64 0 34-18 52-40 60-22-8-40-26-40-60z"/>
    <path fill="#c99a78" d="M68 92q32-16 64 0l2 22q-34 10-68 0z"/>
    <path fill="#7f5840" d="M104 85q18 1 28 7l2 22q-14 4-28 5z" opacity=".6"/>
    <path fill="#0c0f16" d="M68 92q32-18 64 0-14-3-26 4l-6 4-6-4q-12-7-26-4z" opacity=".75"/>
    <path fill="#17110f" d="M74 95l21 7-1 4-20-7zM126 95l-21 7 1 4 20-7z"/>
    <path fill="#fffaf0" d="M75 102l19 5q-9 7-19-5zM125 102l-19 5q9 7 19-5z"/>
    <circle cx="86" cy="106" r="3" fill="#3f8f7a"/><circle cx="114" cy="106" r="3" fill="#3f8f7a"/>
    <path fill="#a62b34" d="M64 112q36 12 72 0c2 30-16 48-36 58-20-10-38-28-36-58z"/>
    <path fill="#771c26" d="M100 118q20 0 36-6c2 30-16 48-36 58 14-18 10-36 0-52z"/>
    <path fill="none" stroke="#771c26" stroke-width="2.4" stroke-linecap="round" d="M70 126q16 8 32 4M74 140q12 8 26 6M84 154q8 4 16 2"/>
    <path fill="#a62b34" d="M66 160q34 26 68 0l8 14q-42 32-84 0z"/><path fill="#771c26" d="M104 178q18-3 30-18l8 14q-14 12-32 15z"/>
    <path fill="#8b2029" d="M70 178l-14 52 14-6 10 10 8-48z"/>
    <path fill="#dfe6ea" d="M150 84l9 17v70h-18v-70z"/><path fill="#9aa9b3" d="M150 84l9 17v70h-9z"/>
    <path fill="#e2ac49" d="M130 170h40l4 9h-48z"/><path fill="#a8752a" d="M150 170h20l4 9h-24z"/>
    <path fill="#5a3522" d="M144 179h12v40h-12z"/><circle cx="150" cy="222" r="7" fill="#e2ac49"/>
    <path fill="#11151e" d="M128 186q22-8 40 0 7 5 3 11 4 6-1 11 1 8-8 11-16 5-30-2-10-8-4-31z"/>
    <path fill="none" stroke="#323c4e" stroke-width="2.4" stroke-linecap="round" d="M140 197h28M140 208h27"/>`,

  'Capitão': fundo('#174a5c', '#2f7d94') + `
    <path fill="#17120f" d="M60 80c-8 30-8 56 0 78h80c8-22 8-48 0-78z"/>
    <path fill="#1d3557" d="M12 240c0-46 34-62 74-72h28c40 10 74 26 74 72z"/>
    <path fill="#14263f" d="M130 172c36 12 58 28 58 68h-50z"/>
    ${rosto('#a56a3f', '#7c4a28')}
    <path fill="#f6efdd" d="M80 164q20 16 40 0l8 16-18 6 6 30-16 10-16-10 6-30-18-6z"/>
    <path fill="#d8ccb0" d="M100 172q12 0 20-8l8 16-18 6 6 30-16 10z"/>
    <path fill="#b23a3a" d="M62 172l22-6 16 74H74zM138 172l-22-6-16 74h26z"/><path fill="#852a2d" d="M138 172l-22-6-16 74h26z"/>
    <path fill="#e8b34c" d="M14 212q4-28 34-34 10 6 8 18-20 0-30 18zM186 212q-4-28-34-34-10 6-8 18 20 0 30 18z"/>
    <path stroke="#e8b34c" stroke-width="4" stroke-linecap="round" d="M16 212v10M24 208v10M32 202v10M184 212v10M176 208v10M168 202v10"/>
    <path fill="#1c1410" d="M65 100c0 38 14 60 35 66 21-6 35-28 35-66-3 14-10 22-20 22-8-6-22-6-30 0-10 0-17-8-20-22z"/>
    <path fill="#fffaf0" d="M88 133q12 4 24 0-3 11-12 11t-12-11z"/><path fill="#1c1410" d="M100 122c-9-4-20-2-26 6 12 5 21 4 26 0 5 4 14 5 26 0-6-8-17-10-26-6z"/>
    <path fill="#8a5430" d="M97 102l-6 17q9 6 18 0l-6-17z"/>
    <ellipse cx="117" cy="102" rx="7.5" ry="4.8" fill="#fffaf0"/><circle cx="118" cy="102" r="3.8" fill="#3b2413"/><circle cx="119.200" cy="100.600" r="1.100" fill="#fff"/>
    <path fill="#17120f" d="M106 93q11-8 22 0l-1 3q-10-5-20 0z"/>
    <path stroke="#0f0c0a" stroke-width="3.500" d="M64 86l72 6"/><path fill="#0f0c0a" d="M70 92h26v8c-1 10-7 14-13 14s-12-5-13-14z"/><path fill="none" stroke="#3b332c" stroke-width="1.600" d="M74 96h18v5c-1 6-5 9-9 9"/>
    <circle cx="137" cy="124" r="6" fill="none" stroke="#efbf57" stroke-width="3"/>
    <path fill="#d6503f" d="M130 52c12-34 38-40 52-26-6 2-8 6-8 10 6 0 9 3 11 8-16-2-34 6-44 24z"/><path fill="none" stroke="#f3a08c" stroke-width="2" d="M134 58c10-20 24-30 42-32"/>
    <path fill="#1a2c49" d="M24 74c22-2 32-18 38-34 24-18 52-18 76 0 6 16 16 32 38 34-16 20-44 18-76 10-32 8-60 10-76-10z"/>
    <path fill="#101d33" d="M100 27c13 0 26 4 38 13 6 16 16 32 38 34-16 20-44 18-76 10z"/>
    <path fill="none" stroke="#e8b34c" stroke-width="5" stroke-linecap="round" d="M24 74c18 18 46 16 76 9 30 7 58 9 76-9"/>
    <g fill="none" stroke="#e8b34c" stroke-width="3" stroke-linecap="round"><circle cx="100" cy="44" r="3.500"/><path d="M100 48v20M93 53h14M88 60c1 7 6 9 12 9s11-2 12-9"/></g>`,

  Embaixador: fundo('#2c5235', '#54875a') + `
    <path fill="#e9e2d2" d="M120 44c10-34 52-40 66-10 8 20-2 42-24 48 6-8 8-14 6-20-8 12-22 16-38 14z"/>
    <path fill="none" stroke="#b9ae95" stroke-width="2.500" stroke-linecap="round" d="M128 62c16-28 34-36 50-24M146 46l6 14M158 38l8 14"/>
    <path fill="#4a2c1a" d="M60 76c-10 28-8 56 2 76h76c10-20 12-48 2-76z"/>
    <path fill="#2f6b43" d="M14 240c0-44 32-58 72-68h28c40 10 72 24 72 68z"/><path fill="#214f31" d="M130 176c34 10 56 24 56 64h-50z"/>
    <path fill="#d9a441" d="M94 190h12v50H94z"/><g fill="#7a4d16"><circle cx="100" cy="204" r="3"/><circle cx="100" cy="220" r="3"/></g>
    <path stroke="#e5b04a" stroke-width="3" d="M52 188l-8 52M150 188l8 52"/>
    <g fill="#fbf7ec">${Array.from({ length: 11 }, (_, i) => `<ellipse cx="${45 + i * 11}" cy="${(170 + 16 * Math.sin(i / 10 * Math.PI)).toFixed(0)}" rx="8.500" ry="15"/>`).join('')}</g>
    <g fill="none" stroke="#c9bfa7" stroke-width="2">${Array.from({ length: 10 }, (_, i) => `<path d="M${50.500 + i * 11} ${(160 + 16 * Math.sin((i + .5) / 10 * Math.PI)).toFixed(0)}v22"/>`).join('')}</g>
    ${rosto('#dba377', '#b77b50')}
    <path fill="#4a2c1a" d="M66 78c-3 14-2 26 2 34 2-12 4-20 10-28zM134 78c3 14 2 26-2 34-2-12-4-20-10-28z"/>
    <path fill="#4a2c1a" d="M75 92q9-8 19-2l-1 3q-9-4-17 1zM106 88q10-6 19 4l-1 2q-9-6-17-3z"/>${olhos('#386b45', 101)}
    <path fill="#c08458" d="M97 104l-5 16q8 5 16 0l-5-16z"/>
    <path fill="#4a2c1a" d="M100 123c-8-5-18 1-24 6-5 3-10 0-9-5-5 6 0 14 9 13 10-1 17-5 24-9 7 4 14 8 24 9 9 1 14-7 9-13 1 5-4 8-9 5-6-5-16-11-24-6z"/>
    <path fill="#a34c40" d="M90 133q10 9 20 0-10 2-20 0z"/><path fill="#4a2c1a" d="M93 142q7 4 14 0-1 16-7 21-6-5-7-21z"/>
    <path fill="#3a7d50" d="M46 66c-4-30 30-44 62-40 32 2 52 20 46 40-4 12-18 14-32 10-18-6-34-4-48 2-14 4-26 0-28-12z"/>
    <path fill="#265c39" d="M112 26c30 3 48 20 42 40-4 12-18 14-32 10 6-18 2-38-10-50z"/>
    <path fill="none" stroke="#e5b04a" stroke-width="4" stroke-linecap="round" d="M64 78c20-10 42-10 66 0"/><circle cx="126" cy="66" r="7" fill="#e5b04a"/><circle cx="126" cy="66" r="3.500" fill="#c33b4a"/>
    <g transform="rotate(-9 52 208)"><path fill="#f7ecd0" d="M16 184h72v46H16z"/><path fill="#ddcca2" d="M16 184l36 26 36-26v5l-36 27-36-27z"/><circle cx="52" cy="212" r="9.500" fill="#b72f3c"/><circle cx="52" cy="212" r="5.500" fill="#8c1f2c"/></g>
    <path fill="#dba377" d="M74 214q14-6 22 2 4 6-2 9l-16 3q-8-6-4-14z"/><path fill="#fbf7ec" d="M92 212l22 6-2 22-22-8z"/>`,

  Condessa: fundo('#7b2130', '#b34a4d') + `
    <path fill="#f6ecd6" d="M100 176L22 150q-8-34 14-54 20 10 30 34h68q10-24 30-34 22 20 14 54z"/>
    <path fill="none" stroke="#d6c39b" stroke-width="2.500" d="M100 172L30 140M100 172L38 112M100 172l70-32M100 172l62-60"/>
    <path fill="#8a3318" d="M58 122c-20-20-18-54 4-70 0-26 20-40 38-40s38 14 38 40c22 16 24 50 4 70 4 10 0 22-10 24H68c-10-2-14-14-10-24z"/>
    <path fill="#6b2411" d="M100 12c18 0 38 14 38 40 22 16 24 50 4 70 4 10 0 22-10 24h-18c22-40 14-100-14-134z"/>
    <path fill="none" stroke="#b9512a" stroke-width="3" stroke-linecap="round" d="M74 50c2-16 12-24 24-26M66 62c-10 12-12 28-6 44M84 46c4-8 10-12 18-12"/>
    <path fill="#a02838" d="M14 240c2-36 26-50 58-56l28 20 28-20c32 6 56 20 58 56z"/><path fill="#751a29" d="M128 184c32 6 56 20 58 56h-54l-32-36z"/>
    <path fill="#f2cba8" d="M84 148h32c0 18 8 24 30 32l-18 10-28 26-28-26-18-10c22-8 30-14 30-32z"/><path fill="#d9a07c" d="M104 148h12c0 18 8 24 30 32l-18 10-28 26c14-22 14-46 4-68z" opacity=".6"/>
    ${rosto('#f6d3b2', '#dba783')}
    <path fill="#8a3318" d="M64 104C58 76 74 60 100 58c26 2 42 18 36 46-4-16-14-28-36-30-22 2-32 14-36 30z"/>
    <path fill="#8a3318" d="M60 104c-8 14 6 18 2 32-2 8 8 14 10 4 2-14-8-18-6-36zM140 104c8 14-6 18-2 32 2 8-8 14-10 4-2-14 8-18 6-36z"/>
    <path fill="#251219" d="M64 88q20-7 36 6 16-13 36-6 3 25-17 28-13 0-19-11-6 11-19 11-20-3-17-28z"/>
    <path fill="none" stroke="#e5b04a" stroke-width="2" d="M66 90q18-6 34 7 16-13 34-7"/><path fill="#f6d3b2" d="M73 102q11-11 22 1-11 10-22-1zM105 103q11-12 22-1-11 11-22 1z"/>${olhos('#2f6f6a')}
    <path stroke="#251219" stroke-width="2.200" stroke-linecap="round" d="M75 98q9-6 17 0M108 98q9-6 17 0" fill="none"/>
    <path fill="#e0ab88" d="M98 108l-4 12q6 4 12 0l-4-12z"/>
    <path fill="#b52435" d="M89 131q6-6 11-3 5-3 11 3-5 9-11 9t-11-9z"/><path stroke="#7d1524" stroke-width="1.500" d="M90 131q10 3 20 0" fill="none"/><circle cx="117" cy="126" r="1.700" fill="#3a1b14"/>
    <path fill="#efbf57" d="M70 62l6-18 9 10 15-22 15 22 9-10 6 18q-30-12-60 0z"/><circle cx="100" cy="50" r="5" fill="#4db0a4"/><g fill="#fff4cf"><circle cx="76" cy="43" r="3"/><circle cx="100" cy="31" r="4"/><circle cx="124" cy="43" r="3"/></g>
    <g fill="#fffaf0"><circle cx="63" cy="140" r="4"/><circle cx="137" cy="140" r="4"/>${[[78, 164], [84, 170], [92, 174], [100, 176], [108, 174], [116, 170], [122, 164]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.200"/>`).join('')}</g><path fill="#4db0a4" d="M100 180l6 8-6 10-6-10z"/>
    <g transform="translate(150 236) rotate(-14)">${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${-62 + i * 17})" fill="${i % 2 ? '#f6ecd6' : '#d8453f'}" d="M0 0L-11-70q11-9 22 0z"/>`).join('')}${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${-62 + i * 17})" stroke="#e5b04a" stroke-width="1.800" d="M0 0v-70"/>`).join('')}<circle r="7" fill="#e5b04a"/></g>`,
};

// Uma mascara por jogador, sempre com forma e cor diferentes.
const base = c => `<path fill="${c}" d="M8 40q24-14 42 2 18-16 42-2 6 34-22 38-14 0-20-15-6 15-20 15Q2 74 8 40z"/>`;
const furos = '<path fill="#150d12" d="M20 54q12-13 24 1-12 11-24-1zM56 55q12-14 24-1-12 12-24 1z"/>';
const MASCARAS = [
  ['Gato', '#e08a3c', `<path fill="#e08a3c" d="M10 46L12 12l24 22zM90 46L88 12 64 34z"/><path fill="#f7d3a5" d="M16 36l1-14 11 12zM84 36l-1-14-11 12z"/>${base('#e08a3c')}${furos}<path fill="#7d3f12" d="M47 40l3-14 3 14zM36 38l1-11 5 12zM64 38l-1-11-5 12zM46 64h8l-4 6z"/>`],
  ['Sol', '#f0c14d', `<g fill="#f0c14d">${[-60, -36, -12, 12, 36, 60].map(a => `<path transform="rotate(${a} 50 52)" d="M43 22L50 2l7 20z"/>`).join('')}</g><g fill="#d8792f">${[-48, -24, 0, 24, 48].map(a => `<path transform="rotate(${a} 50 52)" d="M46 22l4-13 4 13z"/>`).join('')}</g>${base('#f0c14d')}${furos}<circle cx="50" cy="38" r="5" fill="#d8792f"/>`],
  ['Lua', '#a9b8e8', `${base('#a9b8e8')}${furos}<path fill="#f7f3da" d="M50 4a17 17 0 1 0 15 26A14 14 0 0 1 50 4z"/><g fill="#f7f3da"><circle cx="16" cy="46" r="2.500"/><circle cx="84" cy="46" r="2.500"/><circle cx="76" cy="18" r="2.500"/><circle cx="22" cy="20" r="2"/></g>`],
  ['Pavão', '#2f9e8f', `${[-50, -25, 0, 25, 50].map(a => `<g transform="rotate(${a} 50 50)"><path fill="#2f9e8f" d="M50 40Q34 14 50 0q16 14 0 40z"/><circle cx="50" cy="14" r="6" fill="#f0c14d"/><circle cx="50" cy="14" r="3" fill="#25306e"/></g>`).join('')}${base('#37b5a3')}${furos}<path fill="#f0c14d" d="M50 34l5 8-5 8-5-8z"/>`],
  ['Rosa', '#e0688a', `${base('#e0688a')}${furos}<g fill="#c43f66"><circle cx="22" cy="28" r="9"/><circle cx="34" cy="22" r="9"/><circle cx="33" cy="33" r="8"/></g><circle cx="29" cy="28" r="5" fill="#ffd0da"/><path fill="#4b8a55" d="M42 24q12-10 20 0-10 8-20 0zM16 36q-12-2-12-12 12 0 12 12z"/><path fill="none" stroke="#ffd0da" stroke-width="2" d="M56 46q14-10 30-2"/>`],
  ['Corvo', '#6f6a9c', `<path fill="#4a4672" d="M50 40Q40 12 20 6q4 18 14 30zM50 40q10-28 30-34-4 18-14 30zM50 38Q44 14 50 0q6 14 0 38z"/>${base('#6f6a9c')}${furos}<path fill="#e0a840" d="M42 58q8-8 16 0l-8 36z"/><path fill="#a8752a" d="M50 54q5 0 8 4l-8 36z"/>`],
];
const VERSO = `<rect width="200" height="240" fill="#5f1a29"/><g stroke="#8c3444" stroke-width="3">${Array.from({ length: 12 }, (_, i) => `<path d="M${-240 + i * 40} 0l240 240M${i * 40} 0L${i * 40 - 240} 240"/>`).join('')}</g><rect x="12" y="12" width="176" height="216" rx="8" fill="none" stroke="#e5b04a" stroke-width="4"/><ellipse cx="100" cy="120" rx="66" ry="52" fill="#431120" stroke="#e5b04a" stroke-width="4"/><g transform="translate(50 64) scale(1)"><path fill="#e5b04a" d="M8 40q24-14 42 2 18-16 42-2 6 34-22 38-14 0-20-15-6 15-20 15Q2 74 8 40z"/><path fill="#431120" d="M20 54q12-13 24 1-12 11-24-1zM56 55q12-14 24-1-12 12-24 1z"/></g>`;
const ICONES = {
  moeda: '<circle cx="12" cy="12" r="11" fill="#b77c25"/><circle cx="12" cy="11.200" r="10" fill="#efbf57"/><circle cx="12" cy="11.200" r="7.400" fill="none" stroke="#b77c25" stroke-width="1.300"/><path fill="#9a6518" d="M6.500 10q3-1.800 5.500.3Q14.500 8.200 17.500 10q.7 4.300-2.900 4.700-1.800 0-2.600-1.900-.8 1.900-2.600 1.900-3.600-.4-2.900-4.700z"/>',
  golpe: '<path fill="#efbf57" d="M3 9l6 4 5-9 3 10 6-2-4 9-14-3z"/><path stroke="#d6503f" stroke-width="2.600" stroke-linecap="round" d="M3 21L21 3"/>',
  escudo: '<path fill="currentColor" d="M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z"/>',
  som: '<path fill="currentColor" d="M3 9h4l6-5v16l-6-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9q3 3 0 6M19 6q5 6 0 12"/>',
  mudo: '<path fill="currentColor" d="M3 9h4l6-5v16l-6-5H3z"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9l6 6M22 9l-6 6"/>',
  livro: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 6Q8 3 3 4v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zM12 6v14"/>',
  sair: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M10 4H4v16h6M9 12h12M17 8l4 4-4 4"/>',
  lista: '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8 6h13M8 12h13M8 18h13M3.500 6h.1M3.500 12h.1M3.500 18h.1"/>',
  convite: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 14l5-5M8 11l-3 3a4 4 0 0 0 6 6l3-3M16 13l3-3a4 4 0 0 0-6-6l-3 3"/>',
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${
  Object.entries(DESENHOS).map(([k, v]) => `<symbol id="p-${k}" viewBox="0 0 200 240">${v}</symbol>`).join('')
}<symbol id="p-verso" viewBox="0 0 200 240">${VERSO}</symbol>${
  MASCARAS.map((m, i) => `<symbol id="m-${i}" viewBox="0 0 100 96">${m[2]}</symbol>`).join('')
}${Object.entries(ICONES).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`);

const retrato = r => `<svg class="ret" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#p-${r || 'verso'}" width="200" height="240"/></svg>`;
const medalha = r => `<svg class="med" viewBox="36 22 128 128" aria-hidden="true"><use href="#p-${r}" width="200" height="240"/></svg>`;
const mascara = i => `<svg class="masc" viewBox="0 0 100 96" aria-hidden="true"><use href="#m-${i % 6}"/></svg>`;
const icone = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${k}"/></svg>`;
