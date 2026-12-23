'use strict';
// All pictures are drawn here, so nothing is loaded from the internet.
const ART = (() => {
  const SK = '#8a5532', SK2 = '#744526', INK = '#2b1a12';
  const KID = '#d6a06e', KID2 = '#bd8452'; // the children are lighter than the grandparents
  const ELDER = SK, ELDER2 = SK2;
  // Curly hair: a cluster of round curls, each with a small highlight.
  const curls = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`).join('') + list.map(([x, y, r]) => `<path d="M${x - r * .5} ${y + r * .1}a${r * .5} ${r * .5} 0 1 1 ${r * .8} ${r * .35}" fill="none" stroke="#6b4632" stroke-width="2" stroke-linecap="round"/>`).join('');
  const K = {
    boy: { kid: 1, ear: 29.5, head: 'M-30-78C-30-94-18-102 0-102S30-94 30-78C30-54 19-34 0-34S-30-54-30-78z', top: '#e8452c', hair: `<path d="M-30-78C-30-94-18-102 0-102S30-94 30-78L29.5-70 26-83H-26L-29.5-70z" fill="${INK}" opacity=".45"/><path d="M-27-86q0-17 27-18 27 1 27 18z" fill="${INK}"/>${[[-21, -93], [-11, -100], [0, -102], [11, -100], [21, -93]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${INK}"/>`).join('')}`, extra: '<text y="22" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" font-family="sans-serif">10</text>' },
    girl: { kid: 1, top: '#f7b500', hair: `<path d="M-33-72a33 33 0 0 1 66 0q-12-16-33-16t-33 16z" fill="${INK}"/>${curls([[-26,-88,8],[-14,-95,8],[0,-98,8],[14,-95,8],[26,-88,8],...[-1,1].flatMap(m => [[m*30,-106,11],[m*42,-104,9],[m*21,-114,9],[m*33,-119,10],[m*44,-114,8]])])}<circle cx="-23" cy="-95" r="5" fill="#ff5c8a"/><circle cx="23" cy="-95" r="5" fill="#ff5c8a"/>`, extra: '<circle cx="0" cy="8" r="9" fill="#fff"/><circle cx="0" cy="8" r="4" fill="#ff5c8a"/>' },
    gogo: { top: '#1c8c84', hair: '<path d="M-35-76q-4-38 35-40 39 2 35 40-14-16-35-16t-35 16z" fill="#8e3b8c"/><path d="M-34-84q34-20 68 0" stroke="#ffd34d" stroke-width="6" fill="none"/><circle cx="26" cy="-112" r="12" fill="#a94fa6"/>', extra: '<path d="M-30-30q30 26 60 0" stroke="#ffd34d" stroke-width="6" fill="none"/>', glasses: 1 },
    amai: { top: '#c2417c', skin: '#f3cba8', skin2: '#dcab84', ear: 31, back: '<circle cy="-112" r="14" fill="#6b4226"/>', hair: '<path d="M-33-68Q-37-106 0-106T33-68Q26-90 0-91T-33-68z" fill="#6b4226"/>', extra: '<path d="M-22-32q22 24 44 0" stroke="#ffd34d" stroke-width="5" fill="none"/>' },
    baba: { top: '#2f7d4f', hair: `<path d="M-32-72q-5-34 32-34t32 34q-5-14-12-17-20-6-40 0-7 3-12 17z" fill="${INK}"/>`, extra: '<path d="M-15-38L0-20 15-38" stroke="#fff" stroke-width="6" stroke-linejoin="round" fill="none"/><circle cy="-4" r="3" fill="#fff"/><circle cy="14" r="3" fill="#fff"/>' },
    sekuru: { top: '#3b5b92', hair: '<path d="M-38-84h76v-7h-76z" fill="#5e3d22"/><path d="M-27-90q0-32 27-30 27-2 27 30z" fill="#7b5230"/><path d="M-27-92h54v-7h-54z" fill="#f0c36a"/>', extra: '<path d="M0-34V90" stroke="#fff" stroke-width="5"/>', beard: 1 },
  };
  function person(kind, x, y, s, arm = 'down', flip) {
    const k = K[kind], SK = k.skin || (k.kid ? KID : ELDER), SK2 = k.skin2 || (k.kid ? KID2 : ELDER2), sl = `stroke="${k.top}" stroke-width="20" stroke-linecap="round" fill="none"`, sk = `stroke="${SK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
    const down = m => `<path d="M${m * 28}-20L${m * 42} 45" ${sk}/><path d="M${m * 28}-20L${m * 35} 10" ${sl}/>`;
    const arms = {
      down: down(1) + down(-1),
      wave: down(-1) + `<g class="wave"><path d="M28-18L52-8 64-58" ${sk}/><circle cx="65" cy="-66" r="12" fill="${SK}"/></g><path d="M28-18L46-10" ${sl}/>`,
      give: `<path d="M-24-14L20 22 60 12" ${sk}/><path d="M26-16L62 6" ${sk}/><circle cx="66" cy="8" r="11" fill="${SK}"/><path d="M26-16L40-6" ${sl}/>`,
      me: down(-1) + `<path d="M28-16L40 24 6 6" ${sk}/><path d="M28-16L37 10" ${sl}/><circle cx="2" cy="4" r="11" fill="${SK2}"/>`,
      clap: `<path d="M-28-16L-34 26-6 8" ${sk}/><path d="M28-16L34 26 6 8" ${sk}/><path d="M-28-16L-33 10M28-16L33 10" ${sl}/><rect x="-14" y="-18" width="13" height="32" rx="6" fill="${SK2}"/><rect x="1" y="-18" width="13" height="32" rx="6" fill="${SK}"/>`,
    }[arm];
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${k.back || ''}
      <path d="M-34 130V-10q0-28 34-28t34 28v140z" fill="${k.top}"/>${flip ? k.extra.replace('<text ', '<text transform="scale(-1 1)" ') : k.extra}
      <rect x="-10" y="-48" width="20" height="18" fill="${SK2}"/>
      <circle cx="${-(k.ear || 32)}" cy="-68" r="7" fill="${SK}"/><circle cx="${k.ear || 32}" cy="-68" r="7" fill="${SK}"/>
      ${k.head ? `<path d="${k.head}" fill="${SK}"/>` : `<circle cy="-70" r="32" fill="${SK}"/>`}
      ${k.beard ? '<path d="M-29-60q4 25 29 26 25-1 29-26-12 8-29 7t-29-7z" fill="#e9e9e9"/>' : ''}
      ${k.hair}
      <circle cx="-11" cy="-70" r="4" fill="${INK}"/><circle cx="11" cy="-70" r="4" fill="${INK}"/>
      ${k.glasses ? '<g fill="none" stroke="#f5f5f5" stroke-width="3"><circle cx="-12" cy="-70" r="9"/><circle cx="12" cy="-70" r="9"/><path d="M-3-70h6"/></g>' : ''}
      <path d="M-11-56q11 12 22 0" stroke="${k.beard || k.kid || k.skin ? '#8c3b32' : '#fff'}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      ${arms}</g>`;
  }
  const bubble = (x, y, w, txt, tx, ty) => `<path d="M${x - 14} ${y + 20}L${tx} ${ty}L${x + 14} ${y + 20}z" fill="#fff"/><rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="66" rx="30" fill="#fff"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="42">${txt}</text>`;
  const svg = (bg, floor, body, label) => `<svg viewBox="0 0 400 300" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="${bg}"/><ellipse cx="200" cy="310" rx="290" ry="75" fill="${floor}"/>${body}</svg>`;
  const glass = (x, y) => `<path d="M${x - 15} ${y - 24}h30l-4 46h-22z" fill="#eafaff" stroke="#4a90b8" stroke-width="3"/><path d="M${x - 13} ${y - 8}h26l-3 28h-20z" fill="#2fa4e7"/>`;
  const arrow = (x, y) => `<path d="M${x} ${y - 13}h70v-24l48 37-48 37v-24h-70z" fill="#17264a"/>`;
  const heart = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 22C-34 0-26-24-11-24-3-24 0-17 0-13 0-17 3-24 11-24 26-24 34 0 0 22z" fill="#e8395b" stroke="#fff" stroke-width="3"/>`;
  // A child, hand on chest, beside someone in their family.
  const mine = (bg, floor, child, who, label) => svg(bg, floor, person(who, 270, 210, 1.3) + person(child, 105, 245, 1, 'me') + heart(180, 75, 1.3), label);
  const S = {
    family: () => svg('#fff0a8', '#e8c64f', person('baba', 125, 190, 1.1) + person('amai', 275, 190, 1.1) + person('boy', 60, 260, .85) + person('girl', 200, 265, .85) + heart(200, 60, 1.1), 'A family'),
    myamai: () => mine('#ffe0ec', '#e59ab8', 'boy', 'amai', 'A child with their mother'),
    mybaba: () => mine('#a9dcf5', '#6cc070', 'girl', 'baba', 'A child with their father'),
    mygogo: () => mine('#ffd2ad', '#e79a5b', 'boy', 'gogo', 'A child with their grandmother'),
    mysekuru: () => mine('#c4ecc9', '#7fb97f', 'girl', 'sekuru', 'A child with their grandfather'),
    mysibling: () => svg('#dccbf7', '#a98bd6', person('boy', 110, 220, 1.2, 'me') + person('girl', 290, 220, 1.2, 'me', 1) + heart(200, 60, 1.1), 'A brother and sister who love each other'),
    siblings: () => svg('#fff0a8', '#e8c64f', person('boy', 135, 220, 1.3) + person('girl', 270, 220, 1.3), 'A brother and sister'),
    amaiOne: () => svg('#ffe0ec', '#e59ab8', person('amai', 200, 225, 1.5), 'Mother'),
    baba: () => svg('#a9dcf5', '#6cc070', person('baba', 200, 225, 1.5), 'Father'),
    my: () => svg('#ffc4d3', '#e98ba4', person('girl', 200, 225, 1.45, 'me') + heart(325, 90, 1.5), 'A child pointing to themself'),
    mhoro: () => svg('#a9dcf5', '#6cc070', person('boy', 105, 215, 1.15, 'wave') + person('girl', 300, 215, 1.15, 'wave', 1) + bubble(200, 48, 84, '👋', 140, 100), 'Two friends waving'),
    mhoroi: () => svg('#ffd2ad', '#e79a5b', person('sekuru', 340, 185, 1.05) + person('gogo', 255, 200, 1.05) + person('girl', 85, 245, .95, 'wave') + bubble(105, 62, 84, '👋', 95, 122), 'A child waving to Gogo and Sekuru'),
    makadii: () => svg('#c4ecc9', '#7fb97f', person('sekuru', 295, 195, 1.2) + person('boy', 95, 240, 1) + bubble(130, 56, 130, '🙂❓', 105, 118), 'A child asking Sekuru how he is'),
    ndiripo: () => svg('#dccbf7', '#a98bd6', person('girl', 125, 220, 1.2) + person('gogo', 330, 225, 1.05) + bubble(262, 48, 150, '👍❓', 172, 108), 'A child saying I am fine, and you'),
    mvura: () => svg('#fff0a8', '#e8c64f', person('boy', 90, 235, 1.05, 'give') + person('gogo', 310, 205, 1.15, 'give', 1) + glass(220, 208) + bubble(130, 52, 84, '💧', 100, 120), 'A child asking Gogo for a glass of water'),
    maita: () => svg('#ffc4d3', '#e98ba4', person('girl', 95, 235, 1.05, 'clap') + person('sekuru', 310, 200, 1.15, 'give', 1) + '<text x="212" y="222" text-anchor="middle" font-size="58">🏀</text>' + bubble(120, 50, 84, '👏', 100, 112), 'A child clapping to thank Sekuru for a ball'),
    amai: () => svg('#ffe0ec', '#e59ab8', person('amai', 235, 215, 1.35) + person('girl', 105, 250, .9), 'A mother with her child'),
    enda: () => svg('#c4ecc9', '#7fb97f', person('boy', 120, 220, 1.2, 'wave') + arrow(225, 130), 'A child going away'),
    uya: () => svg('#ffd2ad', '#e79a5b', person('gogo', 85, 215, 1.15, 'wave') + person('girl', 335, 245, .95) + `<g transform="translate(400 0) scale(-1 1)">${arrow(125, 130)}</g>`, 'Gogo calling a child to come'),
    imba: () => svg('#a9dcf5', '#6cc070', '<path d="M110 140h180v130H110z" fill="#f3d9a4"/><path d="M80 148L200 48l120 100z" fill="#b5532a"/><path d="M178 190h46v80h-46z" fill="#6d3f20"/><circle cx="215" cy="232" r="4" fill="#ffd34d"/><path d="M130 168h34v34h-34zM240 168h34v34h-34z" fill="#eafaff" stroke="#6d3f20" stroke-width="5"/>', 'A house'),
    ona: () => svg('#fff0a8', '#e8c64f', person('girl', 130, 220, 1.3) + bubble(285, 90, 100, '👀', 190, 125), 'A child looking'),
    fine: () => svg('#dccbf7', '#a98bd6', person('girl', 130, 220, 1.35) + bubble(285, 80, 100, '👍', 190, 120), 'A child saying I am fine'),
    andyou: () => svg('#ffd2ad', '#e79a5b', person('girl', 100, 235, 1.05, 'give') + person('gogo', 310, 215, 1.2) + bubble(150, 52, 90, '❓', 112, 118), 'A child asking Gogo, and you'),
    ask: () => svg('#c4ecc9', '#7fb97f', person('boy', 130, 220, 1.35, 'give') + bubble(290, 80, 100, '🤲', 190, 120), 'A child asking politely'),
    water: () => svg('#a9dcf5', '#6cc070', `<g transform="translate(200 160) scale(3.6)">${glass(0, 0)}</g>`, 'A glass of water'),
    friend: () => svg('#a9dcf5', '#6cc070', person('boy', 200, 215, 1.5), 'A friend'),
    gogo: () => svg('#ffd2ad', '#e79a5b', person('gogo', 200, 225, 1.5), 'Gogo'),
    sekuru: () => svg('#c4ecc9', '#7fb97f', person('sekuru', 200, 225, 1.5), 'Sekuru'),
  };
  // Hands for the thank-you clap, slightly cupped. "side" is one hand seen edge-on, curved like a bracket.
  const side = c => `<g fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M-6-86C-34-70-52-34-50 4-49 34-40 58-34 84L-2 84C-6 62-14 46-16 26-20-8-14-40 6-68 13-79 5-91-6-86Z"/><path d="M-22 34C-38 22-40-4-30-26-25-37-10-33-13-21-17-6-14 8-8 18" /><path d="M-31-58l9 7M-46-22l8 2" fill="none"/></g>`;
  const cupped = `<g class="clapL"><g transform="translate(-8 0)">${side(KID2)}</g></g><g class="clapR"><g transform="translate(8 0) scale(-1 1)">${side(KID)}</g></g>`;
  // One hand seen from the back, fingers together and bent over a hollow palm.
  const back = c => { const f = [[-21, -44, -27], [-7, -58, -11], [7, -56, 6], [21, -42, 22]].map(([x, y, t]) => `M${x} 0Q${x * 1.25} ${y * .7} ${t} ${y}`);
    return `<g stroke-linecap="round" stroke-linejoin="round"><path d="M-24 30Q-52 16-46-12" fill="none" stroke="${INK}" stroke-width="22"/><path d="M-24 30Q-52 16-46-12" fill="none" stroke="${c}" stroke-width="15"/>${f.map(d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="22"/><path d="${d}" fill="none" stroke="${c}" stroke-width="15"/>`).join('')}<path d="M-31 0Q-38 34-20 56V84H20V56Q38 34 31 0Q0-14-31 0Z" fill="${c}" stroke="${INK}" stroke-width="3.5"/><path d="M-26-24q5-4 10-1M-11-31q5-4 10-1M4-30q5-4 10-1M19-22q5-3 9 0M-20 4q5-5 10 0M-6 1q6-5 11 0M10 4q5-5 10 0" fill="none" stroke="${INK}" stroke-width="3"/></g>`; };
  S.clapBoy = () => `<svg viewBox="0 0 300 260" role="img" aria-label="Cupped hands facing each other, fingers pointing the same way"><g transform="translate(150 132) scale(1.15)">${cupped}</g></svg>`;
  S.clapGirl = () => `<svg viewBox="0 0 300 260" role="img" aria-label="Cupped hands crossed over each other"><g transform="translate(125 125) scale(1.2)"><g class="clapL"><g transform="translate(-4 8) rotate(48) scale(-1 1)">${back(KID2)}</g></g><g class="clapR"><g transform="translate(6 2) rotate(-42)">${back(KID)}</g></g></g><circle cx="248" cy="207" r="45" fill="#fff6d6" stroke="#e8c64f" stroke-width="4"/><g transform="translate(248 207) scale(.36)">${cupped}</g></svg>`;
  return { has: n => n in S, svg: n => (S[n] || (() => ''))() };
})();
