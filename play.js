'use strict';
const kid = () => State.children.find(c => c.id === State.childId);
const saveKid = () => guard(() => Store.saveChild(kid()));
const lockBtn = () => h('button.lock', { onclick: () => askPin(parentHome), 'aria-label': 'Grown-ups' }, '🔒 Grown-ups');

function whoScreen() {
  State.childId = null;
  show(h('div.who', null, h('h1', null, 'Who is playing?'),
    h('div.faces', null, State.children.map(c => h('button.face', { onclick: () => { State.childId = c.id; homeScreen(); } }, h('span', null, c.avatar), c.name))), lockBtn()));
}

function homeScreen() {
  document.getElementById('toast').className = '';
  const c = kid(); if (!c) return whoScreen();
  const lesson = LESSONS.filter(l => readyItems(l.n).length >= 2);
  const week = weekDays(), n = week.filter(d => c.days[d]).length;
  const top = h('header.top', null, h('button.me', { onclick: whoScreen, 'aria-label': `${c.name}. Change player` }, h('span', null, c.avatar), c.name),
    h('div.week', { role: 'img', 'aria-label': `${n} practice days this week` }, Array.from({ length: Math.max(5, n) }, (_, i) => h(i < n ? 'span.on' : 'span', null, c.ball))), lockBtn());
  const sounds = readySounds();
  if (!lesson.length && sounds.length < 2) return show(top, h('div.empty', null, drawing('gogo'), h('h1', null, 'Not ready yet'), h('p', null, 'Ask your grown-up to record the words.')));
  const tiles = [], add = (pic, label, fn, cls = '') => tiles.push(h('button.tile' + cls, { onclick: fn }, pic, h('b', null, label)));
  const done = lesson.filter(l => c.lessons[l.n]), icon = t => h('div.icon', null, t);
  const next = lesson.find(l => !c.lessons[l.n]);
  if (next) add(drawing(next.art), `Lesson ${next.n}`, () => runLesson(next), '.main');
  else if (lesson.length) add(drawing('friend'), 'Play today', runPractice, '.main');
  if (sounds.length >= 2) add(h('div.icon.abc', null, 'a e i'), 'Sounds', soundsScreen);
  for (const l of lesson) { if (c.lessons[l.n] && !c.challenges[l.n]) add(icon('🏡'), 'Family challenge', () => challengeScreen(l), '.gold'); }
  if (done.length) { const pool = done.flatMap(l => readyItems(l.n));
    if (pool.length >= 2) add(icon('🃏'), 'Pairs', () => runSession([{ run: memoryStep(pool) }], 'home'));
    add(icon('🎤'), 'Say it', () => runSession(shuffle(pool).slice(0, 4).map(i => ({ run: sayStep(i) })), 'home'));
    if (next) add(icon('⭐'), 'Practise', runPractice);
    for (const l of done) add(drawing(l.art), `Lesson ${l.n} again`, () => runLesson(l)); }
  show(top, h('div.tiles', null, tiles));
}

// ---- Sessions: a list of small steps with a ball rolling to the goal ----
function runSession(steps, kind, onFinish) {
  const c = kid(); let i = 0; const missed = new Set();
  const ctx = { requeue(it, pool) { if (missed.has(it.id)) return; missed.add(it.id); steps.splice(Math.min(steps.length, i + 3), 0, { run: findStep(it, pool) }); } };
  const ball = h('span.ball', null, c.ball), bar = h('div.pitch', { 'aria-hidden': 'true' }, ball, h('span.goal', null, c.ball === '🏀' ? '🗑️' : '🥅'));
  if (c.ball === '🏀') bar.lastChild.replaceChildren(h('i.hoop'));
  const stage = h('div.stage'), hear = h('button.round', { 'aria-label': 'Hear it again' }, '🔊');
  const me = show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), bar, hear), stage));
  const live = () => me === screenNo;
  const next = async () => {
    if (!live()) return; ball.style.left = `calc(${100 * i / steps.length}% - ${38 * i / steps.length}px)`;
    if (i >= steps.length) { c.days[today()] = (c.days[today()] || 0) + 1; if (onFinish) onFinish(c); await saveKid(); return live() && finishScreen(); }
    const step = steps[i++]; let used = false; Sound.stop(); Sound.cancel(); stage.replaceChildren();
    step.run(stage, () => { if (used) return; used = true; next(); }, { ...ctx, live: () => live() && !used, hear: f => { hear.onclick = f; } });
  };
  next();
}
async function intro(ctx, words, it) { await Sound.english(words); if (ctx.live() && it) return Sound.item(it); }

const nextBtn = fn => h('button.go', { onclick: fn, 'aria-label': 'Next' }, '➜');

// 1. Hear and see a new word
const learnStep = it => async (stage, done, ctx) => {
  const go = nextBtn(done); go.disabled = true; let busy = 0;
  const play = async () => { const b = ++busy; pic.classList.add('talk'); await Sound.item(it); if (b === busy) pic.classList.remove('talk'); };
  const pic = h('button.big-pic', { onclick: play, 'aria-label': 'Hear it: ' + it.english }, picture(it), h('span.badge', null, '🔊'));
  stage.append(h('h1', null, 'Listen'), pic, h('p.cap', null, it.english), h('div.row', null, go)); ctx.hear(play);
  const b = ++busy; pic.classList.add('talk'); await intro(ctx, 'Listen.', it); if (b === busy) pic.classList.remove('talk'); go.disabled = false;
};

// Tapping cards: right answers glow, wrong ones just fade and the word plays again.
function askCards(stage, ctx, done, { title, say, it, cards, onFirst }) {
  let first = true, over = false, wrongs = 0; const hear = () => Sound.item(it);
  const els = cards.map(cd => { const el = h('button.card', { 'aria-label': cd.label, onclick: async () => {
    if (over || el.disabled) return;
    if (cd.right) { over = true; el.classList.add('right'); el.append(h('span.badge', null, kid().ball)); if (first) onFirst(true); await Promise.all([Sound.item(it), wait(1100)]); done(); }
    else { el.disabled = true; el.classList.add('no'); if (first) { first = false; onFirst(false); } if (++wrongs >= 2 || cards.length === 2) els[cards.findIndex(x => x.right)].classList.add('hint'); await wait(250); if (!over && ctx.live()) hear(); }
  } }, cd.pic, cd.cap && h('span.cap', null, cd.cap)); return el; });
  stage.append(h('h1', null, title), h(`div.cards.n${cards.length}`, null, els)); ctx.hear(hear); intro(ctx, say, it);
}

// 2a. Match the sound to the picture
const findStep = (it, pool, n = 4) => (stage, done, ctx) => {
  const snd = it.role === 'sound';
  const opts = shuffle([it, ...shuffle(pool.filter(x => x.id !== it.id)).slice(0, n - 1)]);
  askCards(stage, ctx, done, { title: snd ? 'Which sound?' : 'Find it', say: snd ? 'Listen. Which one do you hear?' : 'Listen. Find the picture.', it, cards: opts.map(o => ({ right: o.id === it.id, pic: picture(o), cap: snd ? '' : o.english, label: snd ? o.shona : o.english })),
    onFirst: ok => { mark(kid(), it.id, ok); saveKid(); if (!ok) ctx.requeue(it, pool); } });
};
// 2b. Respect: is this for a friend, or for Gogo or Sekuru?
const whoStep = it => (stage, done, ctx) => askCards(stage, ctx, done, { title: 'Who is it for?', say: 'Listen. Who do you say it to?', it,
  cards: shuffle([{ right: it.who === 'friend', pic: drawing('friend'), cap: 'Friend', label: 'Friend' }, (g => ({ right: it.who === 'elder', pic: drawing(g), cap: g === 'gogo' ? 'Gogo' : 'Sekuru', label: g }))(Math.random() < .5 ? 'gogo' : 'sekuru')]),
  onFirst: ok => { mark(kid(), it.id, ok); saveKid(); } });
// 2c. Pairs: a sound card and its picture card
const memoryStep = pool => (stage, done, ctx) => {
  const set = shuffle(pool).slice(0, 4); let open = [], busy = false, left = set.length, last = null;
  const cards = shuffle(set.flatMap(it => [{ it, s: 1 }, { it, s: 0 }])).map(cd => {
    cd.el = h('button.card.flip', { 'aria-label': 'Hidden card', onclick: async () => {
      if (busy || cd.up) return; cd.up = true; cd.el.classList.add('up'); cd.el.setAttribute('aria-label', cd.s ? 'Sound card' : cd.it.english); open.push(cd); const pair = open.length === 2; if (pair) busy = true;
      if (cd.s) { last = cd.it; await Sound.item(cd.it); } else await wait(pair ? 700 : 0);
      if (!pair || !ctx.live()) return; const [a, b] = open; open = [];
      if (a.it.id === b.it.id) { a.el.classList.add('right'); b.el.classList.add('right'); last = cd.it; if (!cd.s) await Sound.item(cd.it); if (!--left) { await wait(500); return done(); } }
      else { await wait(700); for (const x of [a, b]) { x.up = false; x.el.classList.remove('up'); x.el.setAttribute('aria-label', 'Hidden card'); } }
      busy = false; } }, h('span.back', null, '⭐'), h('span.front', null, cd.s ? h('div.art.emoji', null, '🔊') : picture(cd.it))); return cd; });
  stage.append(h('h1', null, 'Find the pairs'), h(`div.cards.mem.m${cards.length}`, null, cards.map(c => c.el))); ctx.hear(() => last && !busy && Sound.item(last)); intro(ctx, 'Find the pairs. Match the sound to the picture.');
};
// 3. Say it, then hear both voices. The child's recording is never saved.
const sayStep = it => (stage, done, ctx) => {
  let mine = null, state = 'idle'; const drop = () => { if (mine) URL.revokeObjectURL(mine); mine = null; };
  const grown = h('button.voice', { onclick: () => state === 'idle' && Sound.item(it) }, h('span', null, '🔊'), 'Listen');
  const mic = h('button.mic', { 'aria-label': 'Record', onclick: () => state === 'rec' ? finish() : state === 'idle' ? begin() : 0 }, '🎤');
  const me = h('button.voice', { disabled: true, onclick: () => state === 'idle' && mine && Sound.playUrl(mine) }, h('span', null, kid().avatar), 'Me');
  const msg = h('p.cap', { role: 'status' }, 'Tap the microphone. Say it. Tap again.');
  const set = s => { state = s; mic.classList.toggle('rec', s === 'rec'); mic.textContent = s === 'rec' ? '⏹' : s === 'wait' ? '…' : '🎤'; mic.setAttribute('aria-label', s === 'rec' ? 'Stop' : 'Record'); };
  async function begin() { set('wait'); try { await Sound.start(8000, finish); if (!ctx.live()) return; set('rec'); msg.textContent = 'Say it now!'; } catch (e) { if (ctx.live()) { set('idle'); msg.textContent = micMessage(e) + ' You can still say it out loud!'; } } }
  async function finish() {
    if (state !== 'rec') return; set('wait'); let b; try { b = await Sound.finishRec(); } catch (e) { if (ctx.live()) { set('idle'); msg.textContent = micMessage(e); } return; }
    if (!b || !ctx.live()) return; drop(); mine = URL.createObjectURL(b); me.disabled = false; progOf(kid(), it.id).said++; saveKid(); msg.textContent = 'Listen to both!'; go.classList.add('hint');
    set('idle'); if (await Sound.item(it) && ctx.live() && state === 'idle') Sound.playUrl(mine);
  }
  const go = nextBtn(() => { done(); drop(); });
  stage.append(h('h1', null, 'Say it'), h('div.say', null, picture(it), it.role === 'sound' ? null : h('p.shona', { lang: 'sn' }, it.shona)), msg, h('div.row.voices', null, grown, mic, me, go));
  ctx.hear(() => state === 'idle' && Sound.item(it)); intro(ctx, 'Now you say it.', it);
};
// Thank-you clap
const clapStep = it => (stage, done, ctx) => {
  stage.append(h('h1', null, 'Clap to say thank you'), h('div.cards.n2', null, h('div.card', null, drawing('clapBoy'), h('span.cap', null, 'Boys')), h('div.card', null, drawing('clapGirl'), h('span.cap', null, 'Girls'))), h('div.row', null, nextBtn(done)));
  ctx.hear(() => Sound.item(it)); intro(ctx, 'Clap your hands when you say thank you.', it);
};
// 4. Family challenge
function challengeCard(l) {
  const items = l.challenge.items.map(id => State.items.find(i => i.id === id)).filter(i => i && isReady(i));
  return [h('h1', null, '🏡 Family challenge'), h('p.challenge', null, l.challenge.text), h('div.row.voices', null, items.map(i => h('button.voice.wide', { onclick: () => Sound.item(i) }, h('span', null, '🔊'), i.english)))];
}
const challengeStep = l => (stage, done, ctx) => { stage.append(...challengeCard(l), h('div.row', null, nextBtn(done))); const say = () => Sound.english(l.challenge.text); ctx.hear(say); say(); };
function challengeScreen(l) {
  show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), h('div.pitch.blank'), h('button.round', { onclick: () => Sound.english(l.challenge.text), 'aria-label': 'Hear it again' }, '🔊')),
    h('div.stage', null, ...challengeCard(l), h('div.row', null, h('button.go.text', { onclick: async () => { kid().challenges[l.n] = today(); await saveKid(); finishScreen(); } }, 'We did it!')))));
  Sound.english(l.challenge.text);
}

// ---- Vowel sounds ----
const readySounds = () => readyItems(0).filter(i => i.role === 'sound');
const wordFor = s => readyItems(0).find(i => i.role === 'word' && i.vowel === s.vowel);
function soundsScreen() {
  let turn = 0;
  const board = h('div.cards.board', null, readySounds().map(s => { const b = h('button.card', { 'aria-label': s.shona, onclick: async () => { const t = ++turn; for (const x of board.children) x.classList.toggle('right', x === b); await Sound.item(s); if (t === turn) b.classList.remove('right'); } }, picture(s)); return b; }));
  show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕')),
    h('div.stage', null, h('h1', null, 'Tap a sound'), board, h('div.row', null, h('button.go.text', { onclick: runSounds }, 'Play ➜')))));
  Sound.english('Tap a sound to hear it.');
}
// Hear the vowel, then a word that starts with it
const soundStep = s => async (stage, done, ctx) => {
  const w = wordFor(s), go = nextBtn(done); go.disabled = true; let n = 0;
  const say = async (it, el) => { const t = ++n; for (const x of [big, wc]) if (x) x.classList.toggle('right', x === el); await Sound.item(it); if (t !== n) return false; el.classList.remove('right'); return true; };
  const play = async () => { if (await say(s, big) && w && ctx.live()) { const t = n; await wait(250); if (t === n && ctx.live()) await say(w, wc); } };
  const big = h('button.card', { onclick: play, 'aria-label': 'Hear the sound ' + s.shona }, picture(s)), wc = w && h('button.card', { onclick: () => say(w, wc), 'aria-label': w.english }, picture(w), h('span.cap', null, w.english));
  stage.append(...[h('h1', null, 'Listen'), h('div.cards.n2', null, big, wc), h('div.row', null, go)]); ctx.hear(play);
  await Sound.english('Listen.'); if (ctx.live()) await play(); go.disabled = false;
};
const startStep = (w, sounds) => (stage, done, ctx) => {
  const right = sounds.find(s => s.vowel === w.vowel);
  askCards(stage, ctx, done, { title: 'What does it start with?', say: 'Listen. Which sound does it start with?', it: w, cards: shuffle([right, ...shuffle(sounds.filter(s => s !== right)).slice(0, 2)]).map(s => ({ right: s === right, pic: picture(s), label: s.shona })),
    onFirst: ok => { mark(kid(), w.id, ok); saveKid(); } });
};
function runSounds() {
  const all = readySounds(), steps = [], S = run => steps.push({ run }); if (all.length < 2) return homeScreen();
  all.forEach((s, i) => { S(soundStep(s)); if (i % 2 === 1) S(findStep(all[i - (Math.random() * 2 | 0)], all.slice(0, i + 1), Math.min(3, i + 1))); });
  shuffle(all).forEach(s => S(findStep(s, all)));
  shuffle(all.filter(wordFor)).slice(0, 3).forEach(s => S(startStep(wordFor(s), all)));
  all.forEach(s => S(sayStep(s)));
  runSession(steps, 'sounds', c => { c.lessons[0] = c.lessons[0] || today(); });
}

function runLesson(l) {
  const items = readyItems(l.n), steps = [], S = run => steps.push({ run });
  items.forEach((it, i) => { S(learnStep(it)); // after every two new words, a quick easy check
    if (i % 2 === 1) S(findStep(items[i - (Math.random() * 2 | 0)], items.slice(0, i + 1), Math.min(3, i + 1))); });
  const thanks = items.find(i => i.clap); if (thanks) S(clapStep(thanks));
  if (items.some(i => i.who === 'friend') && items.some(i => i.who === 'elder')) shuffle([items.find(i => i.who === 'friend'), items.find(i => i.who === 'elder')]).forEach(i => S(whoStep(i)));
  S(memoryStep(items)); shuffle(items).slice(0, 3).forEach(i => S(findStep(i, items)));
  items.forEach(i => S(sayStep(i))); S(challengeStep(l));
  runSession(steps, 'lesson', c => { c.lessons[l.n] = c.lessons[l.n] || today(); });
}
// Daily practice: words that are due first, then the ones missed most.
function runPractice() {
  const c = kid(), pool = LESSONS.filter(l => c.lessons[l.n]).flatMap(l => readyItems(l.n)); if (pool.length < 2) return homeScreen();
  const rank = i => { const p = c.prog[i.id] || blankProg(); return (!p.due || p.due <= today() ? 0 : 100) + p.box * 5 - Math.min(4, p.recent.filter(x => !x).length); };
  const pick = shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, 6), steps = [], S = run => steps.push({ run });
  pick.forEach(i => S(i.who !== 'any' && Math.random() < .4 ? whoStep(i) : findStep(i, pool)));
  S(memoryStep([...pick, ...pool.filter(i => !pick.includes(i))].slice(0, 4))); pick.slice(0, 3).forEach(i => S(sayStep(i))); pick.slice(0, 3).forEach(i => S(findStep(i, pool)));
  // Once the sounds game has been played, a couple of due vowels join daily practice.
  if (c.lessons[0]) { const all = readySounds(); if (all.length >= 2) shuffle(all).filter(s => { const p = c.prog[s.id]; return !p || !p.due || p.due <= today(); }).slice(0, 2).forEach(s => S(findStep(s, all))); }
  runSession(steps, 'practice');
}
function finishScreen() {
  const c = kid(), bits = Array.from({ length: 24 }, (_, i) => h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.5}s` }, [c.ball, '⭐', c.avatar][i % 3]));
  show(h('div.confetti', { 'aria-hidden': 'true' }, bits), h('div.finish', null, h('div.icon', null, c.avatar), h('h1', null, 'Well done!'), h('button.go', { onclick: homeScreen, 'aria-label': 'Home' }, '🏠'))); Sound.english('Well done!');
}
