'use strict';
// All pictures are drawn here, so nothing is loaded from the internet.
const ART = (() => {
  const SK = '#8a5532', SK2 = '#744526', INK = '#2b1a12';
  const KID = '#d6a06e', KID2 = '#bd8452'; // the children are lighter than the grandparents
  const ELDER = SK, ELDER2 = SK2;
  // Curly hair: a cluster of round curls, each with a small highlight.
  const curls = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`).join('') + list.map(([x, y, r]) => `<path d="M${x - r * .5} ${y + r * .1}a${r * .5} ${r * .5} 0 1 1 ${r * .8} ${r * .35}" fill="none" stroke="#6b4632" stroke-width="2" stroke-linecap="round"/>`).join('');
  // Shirt numbers, chosen by the family. person() turns the number back the right way round when a child faces left.
  const number = (n, ink) => `<text y="22" text-anchor="middle" font-size="30" font-weight="800" fill="${ink}" font-family="sans-serif">${n}</text>`;
  const K = {
    boy: { kid: 1, ear: 29.5, head: 'M-30-78C-30-94-18-102 0-102S30-94 30-78C30-54 19-34 0-34S-30-54-30-78z', top: '#e8452c', hair: `<path d="M-30-78C-30-94-18-102 0-102S30-94 30-78L29.5-70 26-83H-26L-29.5-70z" fill="${INK}" opacity=".45"/><path d="M-27-86q0-17 27-18 27 1 27 18z" fill="${INK}"/>${[[-21, -93], [-11, -100], [0, -102], [11, -100], [21, -93]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${INK}"/>`).join('')}`, extra: number(34, '#fff') },
    girl: { kid: 1, top: '#f7b500', hair: `<path d="M-33-72a33 33 0 0 1 66 0q-12-16-33-16t-33 16z" fill="${INK}"/>${curls([[-26,-88,8],[-14,-95,8],[0,-98,8],[14,-95,8],[26,-88,8],...[-1,1].flatMap(m => [[m*30,-106,11],[m*42,-104,9],[m*21,-114,9],[m*33,-119,10],[m*44,-114,8]])])}<circle cx="-23" cy="-95" r="5" fill="#ff5c8a"/><circle cx="23" cy="-95" r="5" fill="#ff5c8a"/>`, extra: number(5, '#17264a') },
    gogo: { top: '#1c8c84', hair: '<path d="M-35-76q-4-38 35-40 39 2 35 40-14-16-35-16t-35 16z" fill="#8e3b8c"/><path d="M-34-84q34-20 68 0" stroke="#ffd34d" stroke-width="6" fill="none"/><circle cx="26" cy="-112" r="12" fill="#a94fa6"/>', extra: '<path d="M-30-30q30 26 60 0" stroke="#ffd34d" stroke-width="6" fill="none"/>', glasses: 1 },
    amai: { top: '#c2417c', skin: '#f3cba8', skin2: '#dcab84', ear: 31, back: '<circle cy="-112" r="14" fill="#6b4226"/>', hair: '<path d="M-33-68Q-37-106 0-106T33-68Q26-90 0-91T-33-68z" fill="#6b4226"/>', extra: '<path d="M-22-32q22 24 44 0" stroke="#ffd34d" stroke-width="5" fill="none"/>' },
    baba: { top: '#2f7d4f', hair: `<path d="M-32-72q-5-34 32-34t32 34q-5-14-12-17-20-6-40 0-7 3-12 17z" fill="${INK}"/>`, extra: '<path d="M-15-38L0-20 15-38" stroke="#fff" stroke-width="6" stroke-linejoin="round" fill="none"/><circle cy="-4" r="3" fill="#fff"/><circle cy="14" r="3" fill="#fff"/>' },
    sekuru: { top: '#3b5b92', hair: '<path d="M-38-84h76v-7h-76z" fill="#5e3d22"/><path d="M-27-90q0-32 27-30 27-2 27 30z" fill="#7b5230"/><path d="M-27-92h54v-7h-54z" fill="#f0c36a"/>', extra: '<path d="M0-34V90" stroke="#fff" stroke-width="5"/>', beard: 1 },
  };
  // arm can also be a point [x, y] for the hand to reach. mood: 'sad' or 'tired' changes only the face.
  function person(kind, x, y, s, arm = 'down', flip, mood) {
    const k = K[kind], SK = k.skin || (k.kid ? KID : ELDER), SK2 = k.skin2 || (k.kid ? KID2 : ELDER2), sl = `stroke="${k.top}" stroke-width="20" stroke-linecap="round" fill="none"`, sk = `stroke="${SK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
    const down = m => `<path d="M${m * 28}-20L${m * 42} 45" ${sk}/><path d="M${m * 28}-20L${m * 35} 10" ${sl}/>`;
    const arms = {
      down: down(1) + down(-1),
      wave: down(-1) + `<g class="wave"><path d="M28-18L52-8 64-58" ${sk}/><circle cx="65" cy="-66" r="12" fill="${SK}"/></g><path d="M28-18L46-10" ${sl}/>`,
      give: `<path d="M-24-14L20 22 60 12" ${sk}/><path d="M26-16L62 6" ${sk}/><circle cx="66" cy="8" r="11" fill="${SK}"/><path d="M26-16L40-6" ${sl}/>`,
      me: down(-1) + `<path d="M28-16L40 24 6 6" ${sk}/><path d="M28-16L37 10" ${sl}/><circle cx="2" cy="4" r="11" fill="${SK2}"/>`,
      clap: `<path d="M-28-16L-34 26-6 8" ${sk}/><path d="M28-16L34 26 6 8" ${sk}/><path d="M-28-16L-33 10M28-16L33 10" ${sl}/><rect x="-14" y="-18" width="13" height="32" rx="6" fill="${SK2}"/><rect x="1" y="-18" width="13" height="32" rx="6" fill="${SK}"/>`,
    }[arm] || down(-1) + `<path d="M28-16L52 ${Math.max(-10, arm[1] + 24)} ${arm[0]} ${arm[1]}" ${sk}/><path d="M28-16L42 -8" ${sl}/><circle cx="${arm[0]}" cy="${arm[1]}" r="9" fill="${SK2}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${k.back || ''}
      <path d="M-34 130V-10q0-28 34-28t34 28v140z" fill="${k.top}"/>${flip ? k.extra.replace('<text ', '<text transform="scale(-1 1)" ') : k.extra}
      <rect x="-10" y="-48" width="20" height="18" fill="${SK2}"/>
      <circle cx="${-(k.ear || 32)}" cy="-68" r="7" fill="${SK}"/><circle cx="${k.ear || 32}" cy="-68" r="7" fill="${SK}"/>
      ${k.head ? `<path d="${k.head}" fill="${SK}"/>` : `<circle cy="-70" r="32" fill="${SK}"/>`}
      ${k.beard ? '<path d="M-29-60q4 25 29 26 25-1 29-26-12 8-29 7t-29-7z" fill="#e9e9e9"/>' : ''}
      ${k.hair}
      ${mood === 'tired' ? `<path d="M-17-69q6 5 12 0M5-69q6 5 12 0" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/>` : `<circle cx="-11" cy="-70" r="4" fill="${INK}"/><circle cx="11" cy="-70" r="4" fill="${INK}"/>`}
      ${k.glasses ? '<g fill="none" stroke="#f5f5f5" stroke-width="3"><circle cx="-12" cy="-70" r="9"/><circle cx="12" cy="-70" r="9"/><path d="M-3-70h6"/></g>' : ''}
      <path d="${mood === 'sad' ? 'M-10-48q10-11 20 0' : mood === 'tired' ? 'M-7-51h14' : 'M-11-56q11 12 22 0'}" stroke="${k.beard || k.kid || k.skin ? '#8c3b32' : '#fff'}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      ${arms}</g>`;
  }
  const bubble = (x, y, w, txt, tx, ty) => `<path d="M${x - 14} ${y + 20}L${tx} ${ty}L${x + 14} ${y + 20}z" fill="#fff"/><rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="66" rx="30" fill="#fff"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="42">${txt}</text>`;
  const svg = (bg, floor, body, label) => `<svg viewBox="0 0 400 300" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="${bg}"/><ellipse cx="200" cy="310" rx="290" ry="75" fill="${floor}"/>${body}</svg>`;
  const glass = (x, y) => `<path d="M${x - 15} ${y - 24}h30l-4 46h-22z" fill="#eafaff" stroke="#4a90b8" stroke-width="3"/><path d="M${x - 13} ${y - 8}h26l-3 28h-20z" fill="#2fa4e7"/>`;
  const arrow = (x, y) => `<path d="M${x} ${y - 13}h70v-24l48 37-48 37v-24h-70z" fill="#17264a"/>`;
  const heart = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 22C-34 0-26-24-11-24-3-24 0-17 0-13 0-17 3-24 11-24 26-24 34 0 0 22z" fill="#e8395b" stroke="#fff" stroke-width="3"/>`;
  const sun = (x, y, r) => `<g stroke="#ffb000" stroke-width="8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<path transform="rotate(${d} ${x} ${y})" d="M${x} ${y - r - 12}v-14"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/>`;
  const house = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80-10h160v120H-80z" fill="#f3d9a4"/><path d="M-110 0L0-100 110 0z" fill="#b5532a"/><path d="M-20 40h40v70h-40z" fill="#6d3f20"/></g>`;
  const arrow2 = (x, y) => `<path transform="translate(${x} ${y}) scale(-.7 .7)" d="M0-13h70v-24l48 37-48 37v-24H0z" fill="#17264a"/>`;
  const emo = (e, x, y, z) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}">${e}</text>`;
  const food = {
    sadza: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="16" rx="46" ry="15" fill="#d6483b"/><ellipse cy="12" rx="38" ry="10" fill="#f2b8a8"/><path d="M-28 12q-4-36 28-36t28 36q-28 9-56 0z" fill="#fffdf5" stroke="#d9d2bd" stroke-width="2"/><path d="M-14-10q12-9 24-3" stroke="#d9d2bd" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`,
    nyama: (x, y, s) => emo('🍖', x, y + 18 * s, 56 * s), muriwo: (x, y, s) => emo('🥬', x, y + 18 * s, 56 * s), chingwa: (x, y, s) => emo('🍞', x, y + 18 * s, 56 * s),
    mukaka: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20-32h40l-5 60h-30z" fill="#eafaff" stroke="#7f9fb5" stroke-width="3"/><path d="M-18-18h36l-4 44h-28z" fill="#fffef8"/></g>`,
    mvura: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s * 1.15})">${glass(0, 0)}</g>`,
  };
  const asks = (f, kid) => svg('#c4ecc9', '#7fb97f', person(kid, 105, 235, 1.1, 'give') + `<rect x="195" y="25" width="190" height="150" rx="40" fill="#fff"/><path d="M205 120L150 150 235 165z" fill="#fff"/>` + food[f](290, 98, 1.6), 'A child asking for ' + { sadza: 'sadza', nyama: 'meat', muriwo: 'vegetables', chingwa: 'bread', mukaka: 'milk' }[f]);
  const car = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-52-14L-34-48h58l26 34z" fill="${c}" stroke="#17264a" stroke-width="3"/><path d="M-40-16l11-24h22v24zM0-16v-24h20l18 24z" fill="#dff3ff" stroke="#17264a" stroke-width="2"/><rect x="-80" y="-16" width="160" height="40" rx="16" fill="${c}" stroke="#17264a" stroke-width="3"/><circle cx="73" cy="0" r="5" fill="#ffe58a"/><g fill="#2b2f3a" stroke="#fff" stroke-width="3"><circle cx="-44" cy="26" r="17"/><circle cx="44" cy="26" r="17"/></g></g>`;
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
    // ---- Lessons after Family ----
    hongu: () => svg('#c4ecc9', '#7fb97f', person('girl', 130, 220, 1.35) + bubble(285, 80, 100, '✅', 190, 120), 'A child saying yes'),
    aiwa: () => svg('#ffc4d3', '#e98ba4', person('boy', 130, 220, 1.35) + bubble(285, 80, 100, '❌', 190, 120), 'A child saying no'),
    mangwanani: () => svg('#ffd9a0', '#7fb97f', sun(290, 215, 46) + '<ellipse cx="200" cy="310" rx="290" ry="75" fill="#7fb97f"/>' + person('girl', 115, 225, 1.2, 'wave'), 'The sun coming up in the morning'),
    masikati: () => svg('#8fd3fb', '#6cc070', sun(300, 70, 42) + person('boy', 130, 225, 1.2, 'wave'), 'The sun high in the afternoon'),
    manheru: () => svg('#2c3a78', '#24452f', '<path d="M320 40a42 42 0 1 0 22 72 50 50 0 0 1-22-72z" fill="#fff3b8"/><g fill="#fff3b8"><circle cx="60" cy="50" r="4"/><circle cx="185" cy="35" r="4"/><circle cx="235" cy="90" r="3"/><circle cx="370" cy="150" r="4"/><circle cx="35" cy="130" r="3"/></g>' + person('girl', 130, 225, 1.2, 'wave'), 'The moon and stars in the evening'),
    asksadza: () => asks('sadza', 'girl'), asknyama: () => asks('nyama', 'boy'), askmuriwo: () => asks('muriwo', 'girl'), askchingwa: () => asks('chingwa', 'boy'), askmukaka: () => asks('mukaka', 'girl'),
    sadza: () => svg('#ffd2ad', '#c98a4e', food.sadza(200, 175, 2.2), 'Sadza on a plate'), nyama: () => svg('#fff0a8', '#e8c64f', food.nyama(200, 160, 2.2), 'Meat'), muriwo: () => svg('#ffe0ec', '#e59ab8', food.muriwo(200, 160, 2.2), 'Vegetables'), chingwa: () => svg('#a9dcf5', '#6cc070', food.chingwa(200, 160, 2.2), 'Bread'), mukaka: () => svg('#dccbf7', '#a98bd6', food.mukaka(200, 160, 2.2), 'A glass of milk'),
    zitarangu: () => svg('#fff0a8', '#e8c64f', person('girl', 130, 220, 1.35, 'me') + bubble(285, 80, 100, '📛', 190, 120), 'A child saying their name'),
    zitarako: () => svg('#a9dcf5', '#6cc070', person('boy', 95, 225, 1.15, 'give') + person('girl', 310, 225, 1.15) + bubble(160, 55, 140, '📛❓', 110, 115), 'A child asking a friend their name'),
    sara: () => svg('#a9dcf5', '#6cc070', house(320, 175, .55) + person('girl', 250, 250, .9) + person('boy', 85, 230, 1.15, 'wave') + arrow2(150, 60), 'A child leaving and waving to a friend'),
    sarai: () => svg('#ffd2ad', '#e79a5b', house(320, 165, .6) + person('gogo', 255, 240, .95) + person('girl', 85, 235, 1.05, 'wave') + arrow2(150, 60), 'A child leaving and waving to Gogo'),
    pamusoroi: () => svg('#c4ecc9', '#7fb97f', person('baba', 85, 200, 1.15) + person('amai', 325, 200, 1.15) + person('boy', 205, 250, .95, 'wave') + bubble(205, 48, 84, '🙏', 205, 118), 'A child getting past two grown-ups politely'),
    urombo: () => svg('#dccbf7', '#a98bd6', person('boy', 130, 220, 1.35, 'me', 0, 'sad') + bubble(285, 80, 100, '😔', 190, 120), 'A child saying sorry'),
    pstay: () => svg('#ffd2ad', '#e79a5b', house(130, 165, .8) + person('gogo', 290, 225, 1.2), 'Someone staying at home'), pwell: () => svg('#c4ecc9', '#7fb97f', sun(320, 70, 34) + person('girl', 200, 225, 1.4) + '<text x="80" y="110" font-size="60">👍</text>', 'All is well'),
    bata: () => svg('#fff0a8', '#e8c64f', person('boy', 175, 230, 1.5, [75, -60]) + '<g fill="none" stroke="#e8590c" stroke-width="7" stroke-linecap="round"><path d="M322 120l24-14M326 150h28M308 96l8-26"/></g>', 'A child reaching out to touch'),
    ndinoona: () => svg('#c4ecc9', '#7fb97f', person('boy', 130, 220, 1.35) + bubble(285, 80, 100, '👀', 190, 120), 'A child seeing something'),
    motokari: () => svg('#ffe0ec', '#b9a9c9', car(200, 175, 1.5, '#ffd34d'), 'A car'),
    ndiri: () => svg('#a9dcf5', '#6cc070', person('boy', 200, 225, 1.45, 'me'), 'A child pointing to themself'), ndine: () => svg('#dccbf7', '#a98bd6', person('girl', 200, 225, 1.45, 'me'), 'A child with a hand on their chest'),
    ndinofara: () => svg('#fff0a8', '#e8c64f', person('girl', 140, 225, 1.4, 'wave') + sun(325, 75, 36), 'A happy child'), ndasuwa: () => svg('#b9c8dc', '#8497b3', person('boy', 200, 225, 1.45, 'down', 0, 'sad') + '<path d="M222 142q8 14 0 18-8-4 0-18z" fill="#3aa0e8"/>', 'A sad child'), ndaneta: () => svg('#cfd6f5', '#8d97cc', person('girl', 150, 225, 1.4, 'down', 0, 'tired') + '<text x="235" y="110" font-size="56">💤</text>', 'A tired child'),
    fnzara: () => svg('#ffd2ad', '#e79a5b', person('boy', 130, 220, 1.35, 'me', 0, 'sad') + bubble(285, 80, 100, '🍽️', 190, 120), 'A hungry child'), fnyota: () => svg('#ffe9b0', '#e8b04f', person('girl', 130, 220, 1.35, 'me', 0, 'sad') + bubble(285, 80, 100, '💧', 190, 120), 'A thirsty child'),
    nzara: () => svg('#ffd2ad', '#e79a5b', '<ellipse cx="200" cy="165" rx="105" ry="62" fill="#fff" stroke="#9fb3c4" stroke-width="5"/><ellipse cx="200" cy="165" rx="66" ry="36" fill="#eef3f7"/><path d="M65 105v120M50 105v32q15 14 30 0v-32M335 105q-24 40 0 62v58" stroke="#8a97a3" stroke-width="8" fill="none" stroke-linecap="round"/>', 'An empty plate'), nyota: () => svg('#ffe9b0', '#e8b04f', '<path d="M140 75h120l-16 160h-88z" fill="#eafaff" stroke="#4a90b8" stroke-width="7"/>', 'An empty glass'),
    gmakadii: () => svg('#ffd2ad', '#e79a5b', person('girl', 95, 240, 1.05, 'wave') + person('gogo', 305, 215, 1.2) + bubble(135, 52, 130, '🙂❓', 105, 118), 'A child asking Gogo how she is'), gwakadiiwo: () => svg('#dccbf7', '#a98bd6', person('girl', 85, 245, 1) + person('gogo', 285, 215, 1.25) + bubble(210, 45, 140, '👍❓', 270, 100), 'Gogo saying she is fine, and asking the child'), gndiripo: () => svg('#c4ecc9', '#7fb97f', person('girl', 105, 235, 1.1) + person('gogo', 315, 215, 1.2) + bubble(145, 50, 84, '👍', 115, 112), 'A child telling Gogo they are fine'),
    gndafara: () => svg('#fff0a8', '#e8c64f', person('girl', 140, 235, 1.1, 'me') + person('gogo', 270, 210, 1.2) + heart(200, 55, 1.2), 'A child happy to see Gogo'), gsarai: () => svg('#a9dcf5', '#6cc070', house(330, 160, .6) + person('gogo', 270, 235, 1) + person('girl', 80, 235, 1.05, 'wave') + arrow2(140, 60), 'A child leaving and saying goodbye to Gogo'), gfamba: () => svg('#c4ecc9', '#7fb97f', person('gogo', 120, 215, 1.25, 'wave') + person('girl', 330, 250, .85) + arrow(205, 90), 'Gogo waving as a child leaves'),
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
  // ---- Sets that follow one pattern ----
  const NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  NUM.forEach((name, i) => { const n = i + 1, per = n > 5 ? 5 : n, z = n > 5 ? 54 : n > 3 ? 60 : 76, gap = n > 5 ? 62 : n > 3 ? 68 : 92;
    S['n' + n] = () => svg(['#a9dcf5', '#fff0a8', '#c4ecc9', '#ffd2ad', '#dccbf7'][i % 5], '#6cc070', Array.from({ length: n }, (_, k) => { const row = k / 5 | 0, inRow = row ? n - 5 : per; return emo(i % 2 ? '🏀' : '⚽', 200 + (k % 5 - (inRow - 1) / 2) * gap, (n > 5 ? 160 : 190) + row * 72, z); }).join('') + `<circle cx="52" cy="50" r="36" fill="#17264a"/><text x="52" y="66" text-anchor="middle" font-size="${n > 9 ? 38 : 46}" font-weight="800" fill="#fff" font-family="sans-serif">${n}</text>`, name + (n > 1 ? ' balls' : ' ball')); });
  const ANI = { imbwa: ['🐕', 'dog', '#fff0a8'], katsi: ['🐈', 'cat', '#ffe0ec'], mombe: ['🐄', 'cow', '#c4ecc9'], huku: ['🐓', 'chicken', '#ffd2ad'], nzou: ['🐘', 'elephant', '#a9dcf5'], shumba: ['🦁', 'lion', '#dccbf7'] };
  for (const [k, [e, name, bg]] of Object.entries(ANI)) { S[k] = () => svg(bg, '#6cc070', emo(e, 200, 225, 190), 'Animal: ' + name); S['e' + k] = () => svg(bg, '#6cc070', person('nzou huku imbwa'.includes(k) ? 'girl' : 'boy', 85, 240, 1.05, 'give') + bubble(100, 60, 90, '👀', 90, 118) + emo(e, 280, 235, 150), 'A child seeing a ' + name); }
  const COL = { tsvuku: ['#d9252b', 'red'], nhema: ['#1d1d22', 'black'], chena: ['#ffffff', 'white'], yegirini: ['#2f9e44', 'green'], yebhuruu: ['#1c6fd6', 'blue'] };
  for (const [k, [c, name]] of Object.entries(COL)) { S['c' + k] = () => svg('#d3e4ee', '#9aa5b1', car(200, 175, 1.5, c), 'Car: ' + name); S['p' + k] = () => svg('#efe6d8', '#efe6d8', `<path d="M200 55c55-25 120 10 112 70-6 40 22 60-20 92-40 28-70 2-105 12-50 14-100-6-98-60 1-36-22-50 12-86 30-30 62-14 99-28z" fill="${c}" stroke="#17264a" stroke-width="4"/>`, 'Colour: ' + name); }
  // Body: one big child, with a ring round the part (piece) or a hand on it (whole phrase).
  const BODY = { musoro: [0, -98, 32, 'head'], mhuno: [0, -62, 11, 'nose'], nzeve: [31, -68, 14, 'ears'], muromo: [0, -50, 15, 'mouth'] }, ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8590c" stroke-width="7"/><circle cx="${x}" cy="${y}" r="${r + 5}" fill="none" stroke="#fff" stroke-width="3"/>`;
  const nose = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-3-66q-5 7 0 8h6" fill="none" stroke="#a86c3e" stroke-width="2.5" stroke-linecap="round"/>`;
  for (const [k, [x, y, r, name]] of Object.entries(BODY)) { const kid = k === 'mhuno' || k === 'musoro' ? 'boy' : 'girl', X = 200, Y = 285, Z = 2.1;
    S['b' + k] = () => svg('#a9dcf5', '#6cc070', person(kid, X, Y, Z) + nose(X, Y, Z) + ring(X + x * Z, Y + y * Z, r * Z) + (k === 'nzeve' ? ring(X - x * Z, Y + y * Z, r * Z) : ''), 'Body: ' + name);
    S['t' + k] = () => svg('#fff0a8', '#e8c64f', person(kid, X, Y, Z, [x + (k === 'nzeve' ? 4 : 5), k === 'muromo' ? y + 3 : k === 'musoro' ? y - 8 : y + 4]) + nose(X, Y, Z), 'A child touching: ' + name); }
  const legs = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-38-60h76v40h-32L0-6-6-20h-32z" fill="#1c6fd6"/><g stroke="${KID}" stroke-width="20" stroke-linecap="round"><path d="M-22-14V62M22-14V62"/></g><path d="M-32 52v14h20V52zM12 52v14h20V52z" fill="#fff"/><path d="M-34 66h26v14h-36q0-12 10-14zM8 66h26q10 2 10 14H8z" fill="#e8452c"/></g>`;
  S.bgumbo = () => svg('#a9dcf5', '#6cc070', legs(200, 150, 1.6) + `<ellipse cx="235" cy="190" rx="34" ry="78" fill="none" stroke="#fff" stroke-width="12"/><ellipse cx="235" cy="190" rx="34" ry="78" fill="none" stroke="#e8590c" stroke-width="7"/>`, 'Body: leg');
  S.tgumbo = () => svg('#fff0a8', '#e8c64f', legs(200, 150, 1.6) + `<path d="M385 60L300 130 247 175" stroke="${KID}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="245" cy="177" r="19" fill="${KID2}"/>`, 'A child touching: leg');
  const DO = { kudya: ['🍽️', 'eating', 'girl', '#ffd2ad'], kutamba: ['⚽', 'playing', 'boy', '#c4ecc9'], kumhanya: ['👟', 'running', 'girl', '#a9dcf5'], kuverenga: ['📖', 'reading', 'boy', '#fff0a8'], kudhirowa: ['🖍️', 'drawing', 'girl', '#ffe0ec'], kurara: ['🛏️', 'sleeping', 'boy', '#cfd6f5'] };
  // Full-length child, for things done with the whole body.
  const runner = (kid, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g stroke="${KID}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-8 60L-34 84-62 78M10 60L36 78 30 108"/></g><path d="M-68 70l12 0 2 16-12 4zM20 104h26v12H20z" fill="#e8452c"/></g>` + person2(kid, x, y, s);
  const person2 = (kid, x, y, s) => `<svg x="${x - 100 * s}" y="${y - 160 * s}" width="${200 * s}" height="${222 * s}" viewBox="0 0 200 222">${person(kid, 100, 160, 1, 'give')}</svg>`;
  const act = k => ({
    kudya: () => person('girl', 200, 200, 1.25, [8, -44]) + '<path d="M60 250h280v60H60z" fill="#a8693a"/>' + food.sadza(200, 232, 1.2),
    kutamba: () => runner('boy', 165, 165, 1.05) + emo('⚽', 290, 270, 70), kumhanya: () => runner('girl', 210, 165, 1.05) + '<path d="M40 120h70M25 160h70M45 200h60" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
    kuverenga: () => person('boy', 200, 205, 1.3) + '<path d="M200 205q-45-22-90-6v82q45-14 90 8 45-22 90-8v-82q-45-16-90 6z" fill="#fff" stroke="#17264a" stroke-width="5"/><path d="M200 205v84" stroke="#17264a" stroke-width="4"/>',
    kudhirowa: () => person('girl', 180, 205, 1.25, [60, 18]) + '<path d="M60 255h290v60H60z" fill="#a8693a"/><path d="M205 238h110l14 26H190z" fill="#fff" stroke="#9fb3c4" stroke-width="3"/><path d="M226 254l12-10 12 10h-24z" fill="#e8452c"/><path d="M256 226l28 24" stroke="#1c6fd6" stroke-width="10" stroke-linecap="round"/>',
    kurara: () => `<path d="M40 120v160M40 220h320v60" stroke="#7b5230" stroke-width="16" fill="none"/><rect x="50" y="165" width="100" height="50" rx="20" fill="#fff"/><g transform="translate(215 185) rotate(-90)">${person('boy', 0, 0, 1, 'down', 0, 'tired')}</g><path d="M165 150q100-22 195 10v80H165z" fill="#1c6fd6"/>${emo('💤', 150, 95, 54)}`,
  }[k])();
  for (const [k, [e, name, , bg]] of Object.entries(DO)) { S['d' + k] = () => svg(bg, '#7fb97f', act(k), 'A child ' + name); S['k' + k] = () => svg('#eef5fb', '#d6e6f2', emo(e, 200, 215, 170), 'Doing: ' + name); }

  // ---- Big pictures for the picture hunt. data-w is the word each part belongs to. ----
  const spot = (id, x, y, w, ht, body) => `<g class="spot" data-w="${id}">${body}<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="26" fill="transparent"/></g>`;
  const scene = (body, label) => `<svg viewBox="0 0 800 500" role="img" aria-label="${label}">${body}</svg>`, land = (sky, floor) => `<rect width="800" height="500" fill="${sky}"/><path d="M0 230q200-70 420-20t380-10v300H0z" fill="${floor}"/>`;
  S.sFamily = () => scene('<rect width="800" height="500" fill="#ffe9c9"/><rect y="370" width="800" height="130" fill="#c98a4e"/><rect x="330" y="40" width="150" height="110" fill="#a9dcf5" stroke="#8a5532" stroke-width="10"/><path d="M405 40v110M330 95h150" stroke="#8a5532" stroke-width="6"/>' +
    spot('b2-gogo', 30, 105, 125, 300, person('gogo', 92, 270, 1.15)) + spot('b2-sekuru', 175, 105, 125, 300, person('sekuru', 238, 270, 1.15)) + spot('b2-baba', 500, 95, 130, 310, person('baba', 565, 265, 1.2)) + spot('b2-amai', 650, 85, 130, 320, person('amai', 715, 265, 1.2)) +
    spot('b2-hanzvadzi', 90, 330, 230, 165, person('boy', 145, 430, .9) + person('girl', 260, 430, .9)) + '<path d="M390 355h170v18H390zM405 373h14v95h-14zM531 373h14v95h-14z" fill="#7b5230"/>' + spot('b-mvura', 425, 262, 100, 100, `<g transform="translate(475 318) scale(1.5)">${glass(0, 0)}</g>`), 'A family at home');
  S.sTeam = () => scene(land('#a9dcf5', '#58b368') + NUM.map((_, i) => { const n = i + 1, x = 85 + (i % 5) * 157, y = 160 + (i / 5 | 0) * 215, c = ['#e8452c', '#1c6fd6', '#f7b500', '#8e3b8c', '#1c8c84'][i % 5]; return spot((n > 5 ? 'l13-' : 'l3-') + n, x - 72, y - 75, 144, 165, `<path d="M${x - 34} ${y - 62}q34 22 68 0l36 26-20 32-14-8v82h-72v-82l-14 8-20-32z" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><text x="${x}" y="${y + 32}" text-anchor="middle" font-size="62" font-weight="800" fill="#fff" font-family="sans-serif">${n}</text>`); }).join(''), 'Ten football shirts');
  S.sTable = () => scene('<rect width="800" height="500" fill="#fff0c2"/><rect y="150" width="800" height="350" fill="#b9713c"/><rect x="40" y="185" width="720" height="285" rx="30" fill="#e8452c"/><rect x="58" y="203" width="684" height="249" rx="22" fill="#fff6e6"/>' + [['b4-sadza', 'sadza', 165, 265], ['b4-nyama', 'nyama', 400, 262], ['b4-mukaka', 'mukaka', 640, 262], ['b4-muriwo', 'muriwo', 165, 388], ['b-mvura', 'mvura', 400, 392], ['b4-chingwa', 'chingwa', 640, 388]].map(([id, f, x, y]) => spot(id, x - 90, y - 60, 180, 120, food[f](x, y, 1.45))).join(''), 'A table with food');
  S.sBody = () => { const X = 400, Y = 215, Z = 1.75, at = (x, y) => [X + x * Z, Y + y * Z], sp = (id, x, y, w, ht) => { const [a, b] = at(x, y); return spot(id, a - w / 2, b - ht / 2, w, ht, ''); };
    return scene(land('#a9dcf5', '#58b368') + legs(400, 360, 1.55) + `<svg x="200" y="0" width="400" height="300" viewBox="200 0 400 300">${person('boy', X, Y, Z)}</svg>` + nose(X, Y, Z) + sp('b5-musoro', 0, -100, 150, 62) + sp('b5-nzeve', -37, -70, 52, 70) + sp('b5-nzeve', 37, -70, 52, 70) + sp('b5-mhuno', 0, -66, 60, 34) + sp('b5-muromo', 0, -47, 76, 34) + spot('b5-gumbo', 330, 330, 66, 160, '') + spot('b5-gumbo', 404, 330, 66, 160, ''), 'A child'); };
  S.sFarm = () => scene(land('#a9dcf5', '#7cc576') + sun(720, 70, 34) + house(130, 150, .8) + '<path d="M560 60q-60 0-60 55 0 45 60 45t60-45q0-55-60-55z" fill="#3f9e4d"/><path d="M550 150h20v80h-20z" fill="#7b5230"/>' + [['b6-nzou', '🐘', 390, 290, 150], ['b6-mombe', '🐄', 660, 335, 140], ['b6-imbwa', '🐕', 95, 370, 110], ['b6-shumba', '🦁', 560, 465, 115], ['b6-katsi', '🐈', 265, 455, 100], ['b6-huku', '🐓', 400, 440, 90]].map(([id, e, x, y, z]) => spot(id, x - z * .6, y - z * .9, z * 1.2, z * 1.08, emo(e, x, y, z))).join(''), 'A farm with animals');
  S.sCars = () => scene('<rect width="800" height="500" fill="#bfe3a8"/><rect y="60" width="800" height="170" fill="#7c8794"/><rect y="290" width="800" height="170" fill="#7c8794"/><path d="M0 145h800M0 375h800" stroke="#fff" stroke-width="7" stroke-dasharray="46 34"/>' + [['tsvuku', 180, 135], ['nhema', 560, 150], ['chena', 135, 365], ['yegirini', 400, 385], ['yebhuruu', 665, 365]].map(([k, x, y]) => spot('l7-' + k, x - 120, y - 80, 240, 145, car(x, y, 1.35, COL[k][0]))).join(''), 'Cars on a road');
  S.sPark = () => scene(land('#a9dcf5', '#7cc576') + Object.keys(DO).map((k, i) => { const x = 30 + (i % 3) * 255, y = 20 + (i / 3 | 0) * 240; return spot('l8-' + k, x, y, 230, 220, `<svg x="${x}" y="${y}" width="230" height="220" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" rx="40" fill="${DO[k][3]}"/>${act(k)}</svg>`); }).join(''), 'Children doing different things');
  // The sticker book: an empty place to fill.
  S.book = () => scene(land('#a9dcf5', '#7cc576') + sun(80, 75, 34) + house(650, 170, .85) + '<path d="M250 80q-56 0-56 52 0 42 56 42t56-42q0-52-56-52z" fill="#3f9e4d"/><path d="M241 165h18v75h-18z" fill="#7b5230"/><path d="M0 420q180-60 330-10t470-30v120H0z" fill="#58b8e8"/><path d="M420 270h230l40 80H385z" fill="#58b368" stroke="#fff" stroke-width="5"/><path d="M535 270l3 80" stroke="#fff" stroke-width="4"/>', 'A home with trees, water and a football pitch');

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
