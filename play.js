'use strict';
const kid = () => State.children.find(c => c.id === State.childId);
const saveKid = () => guard(() => Store.saveChild(kid()));
const readyId = id => { const i = State.items.find(x => x.id === id); return i && isReady(i) ? i : null; };
const starPill = n => h('div.stars', { role: 'img', 'aria-label': `${n} stars` }, '⭐ ', h('b', null, String(n)));
// Praise for a right answer: a chime and a green banner. Text is picked at random.
let praiseT; function praise(text) {
  let p = document.getElementById('praise'); if (!p) document.body.append(p = h('div', { id: 'praise', role: 'status' }));
  p.replaceChildren(h('span.tick', { 'aria-hidden': 'true' }, '✓'), text || shuffle(['Yes!', 'Well done!', 'You got it!', 'Great listening!'])[0], h('span', { 'aria-hidden': 'true' }, '⭐'));
  p.className = ''; void p.offsetWidth; p.className = 'on'; clearTimeout(praiseT); praiseT = setTimeout(() => { p.className = ''; }, 1700);
}
// The written Shona. Hidden unless the child has turned words on with the Aa button.
const sn = it => h('span.shona.sn', { lang: 'sn' }, it.shona);
function wordsBtn() {
  const b = h('button.round.aa', { 'aria-label': 'Show the Shona words', onclick: () => { const c = kid(); c.words = !c.words; set(); saveKid(); } }, 'Aa');
  const set = () => { b.setAttribute('aria-pressed', String(!!kid().words)); document.body.classList.toggle('words', !!kid().words); }; set(); return b;
}
const praiseItem = () => readyItems(90)[0];
const bigTick = () => h('span.bigtick', { 'aria-hidden': 'true' }, '✓');
const lockBtn = () => h('button.lock', { onclick: () => askPin(parentHome), 'aria-label': 'Grown-ups' }, '🔒 Grown-ups');

function whoScreen() {
  State.childId = null;
  show(h('div.who', null, h('h1', null, 'Who is playing?'),
    h('div.faces', null, State.children.map(c => h('button.face', { onclick: () => { State.childId = c.id; homeScreen(); } }, h('span', null, c.avatar), c.name, h('small', null, `⭐ ${starsOf(c)}`)))), lockBtn()));
}

function homeScreen() {
  document.getElementById('toast').className = '';
  const c = kid(); if (!c) return whoScreen(); c.stars = starsOf(c);
  const lesson = LESSONS.filter(l => readyItems(l.n).length >= 2);
  const week = weekDays(), n = week.filter(d => c.days[d]).length;
  const top = h('header.top', null, h('button.me', { onclick: whoScreen, 'aria-label': `${c.name}. Change player` }, h('span', null, c.avatar), c.name),
    h('div.week', { role: 'img', 'aria-label': `${n} practice days this week` }, Array.from({ length: Math.max(5, n) }, (_, i) => h(i < n ? 'span.on' : 'span', null, c.ball))), starPill(c.stars), lockBtn());
  const sounds = readySounds();
  if (!lesson.length && sounds.length < 2) return show(top, h('div.empty', null, drawing('gogo'), h('h1', null, 'Not ready yet'), h('p', null, 'Ask your grown-up to record the words.')));
  const tiles = [], add = (pic, label, fn, cls = '', key = '') => { const r = key && savedPlan(key); tiles.push(h('button.tile' + cls, { onclick: fn }, pic, r && h('span.prog', { 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(6, 100 * r.i / r.steps.length)}%` })), h('b', null, r && cls === '.main' ? 'Keep going' : label))); };
  const done = lesson.filter(l => c.lessons[l.n]), icon = t => h('div.icon', null, t);
  const next = lesson.find(l => !c.lessons[l.n]);
  if (next) add(drawing(next.art), `Lesson ${next.n}`, () => runLesson(next), '.main', 'l' + next.n);
  else if (lesson.length) add(drawing('friend'), 'Play today', runPractice, '.main', 'p');
  if (sounds.length >= 2) add(h('div.icon.abc', null, 'a e i'), 'Sounds', soundsScreen, '', 's');
  if (buildsFor(c).length) add(icon('🧩'), 'Build it', runBuild, '', 'b');
  const todo = done.find(l => !c.challenges[l.n]); if (todo) add(icon('🏡'), 'Family challenge', () => challengeScreen(todo), '.gold');
  if (done.length) { const pool = done.flatMap(l => readyItems(l.n));
    if (pool.length >= 2) add(icon('🃏'), 'Pairs', () => runSession([{ t: 'mem', pool: ids(pool) }]));
    add(icon('🎤'), 'Say it', () => runSession(shuffle(pool).slice(0, 4).map(i => ({ t: 'say', id: i.id }))));
    if (next) add(icon('⭐'), 'Practise', runPractice, '', 'p');
    if (done.length > 1) add(icon('📚'), 'Lessons again', () => againScreen(done)); else add(drawing(done[0].art), `Lesson ${done[0].n} again`, () => runLesson(done[0]), '', 'l' + done[0].n); }
  show(top, h('div.tiles', null, tiles));
}

// Finished lessons, kept on one screen so the home screen stays small.
function againScreen(done) {
  show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕')),
    h('div.stage', null, h('h1', null, 'Play a lesson again'), h('div.tiles', null, done.map(l => h('button.tile', { onclick: () => runLesson(l) }, drawing(l.art), h('b', null, `Lesson ${l.n}`)))))));
}

// ---- Sessions: a list of small steps with a ball rolling to the goal ----
// Each step is plain data, so the child's place can be saved and picked up again later.
const ids = list => list.map(i => i.id);
const MAKE = {
  learn: s => learnStep(readyId(s.id)), find: s => findStep(readyId(s.id), s.pool.map(readyId).filter(Boolean), s.n), who: s => whoStep(readyId(s.id)),
  mem: s => memoryStep(s.pool.map(readyId).filter(Boolean)), say: s => sayStep(readyId(s.id)), clap: s => clapStep(readyId(s.id)),
  chal: s => challengeStep(LESSONS.find(l => l.n === s.n)), snd: s => soundStep(readyId(s.id)), start: s => startStep(readyId(s.id), readySounds()),
  apart: s => apartStep(readyId(s.id)), build: s => buildStep(readyId(s.id), s.n),
};
// A step can only run if its words are still there: a parent may have changed them since.
function canRun(s) {
  const it = s.id ? readyId(s.id) : null; if (!MAKE[s.t] || (s.id && !it) || (s.pool && s.pool.filter(readyId).length < 2)) return false;
  if (s.t === 'apart' || s.t === 'build') return readyBuilds().some(b => b.whole === s.id);
  return s.t === 'who' ? it.who !== 'any' : s.t === 'chal' ? LESSONS.some(l => l.n === s.n) : s.t === 'start' ? readySounds().length > 1 && readySounds().some(x => x.vowel === it.vowel) : true;
}
// The unfinished game saved under this key, if any. Daily practice starts fresh each day.
function savedPlan(key) {
  const r = (kid().resume || {})[key]; if (!r || !r.i || (key === 'p' && r.at !== today())) return null;
  const before = r.steps.slice(0, r.i).filter(canRun), after = r.steps.slice(r.i).filter(canRun);
  return after.length && before.length ? { i: before.length, won: r.won, steps: [...before, ...after] } : null;
}
// key: where to save the child's place ('l1', 's', 'p', 'b'). Short games have none.
function runSession(fresh, key, onFinish) {
  const c = kid(), saved = key && savedPlan(key), steps = saved ? saved.steps : fresh; let i = saved ? saved.i : 0, won = saved ? saved.won : 0, sitting = 0; const missed = new Set();
  const place = () => { if (key) (c.resume = c.resume || {})[key] = { at: today(), i, won, steps }; };
  const ctx = {
    requeue(it, pool) { if (missed.has(it.id)) return; missed.add(it.id); steps.splice(Math.min(steps.length, i + 3), 0, { t: 'find', id: it.id, pool: ids(pool) }); },
    // A star for every right answer, saved at once. "passed" means this step need not be repeated.
    star(text, passed) { won++; c.stars = starsOf(c) + 1; pill.replaceWith(pill = starPill(c.stars)); pill.classList.add('pop'); if (passed) place(); saveKid();
      cheerWord = won % 3 === 1 ? praiseItem() : null; praise(cheerWord ? cheerWord.shona : text); },
    // The chime, and for every third star the parent's own praise.
    async cheer() { const w = cheerWord; await Sound.chime(); if (w && live()) await Sound.item(w); },
  };
  let pill = starPill(starsOf(c)), cheerWord = null;
  const ball = h('span.ball', null, c.ball), bar = h('div.pitch', { 'aria-hidden': 'true' }, ball, h('span.goal', null, c.ball === '🏀' ? '🗑️' : '🥅'));
  if (c.ball === '🏀') bar.lastChild.replaceChildren(h('i.hoop'));
  const stage = h('div.stage'), hear = h('button.round', { 'aria-label': 'Hear it again' }, '🔊');
  const me = show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), bar, pill, wordsBtn(), hear), stage));
  const live = () => me === screenNo;
  const next = async () => {
    if (!live()) return; ball.style.left = `calc(${100 * i / steps.length}% - ${38 * i / steps.length}px)`;
    if (i >= steps.length) { c.days[today()] = (c.days[today()] || 0) + 1; if (key && c.resume) delete c.resume[key]; if (onFinish) onFinish(c); await saveKid(); return live() && finishScreen(won); }
    if (++sitting === 6 && !c.days[today()]) c.days[today()] = 1; // five steps done counts as a practice day
    place(); saveKid();
    const step = steps[i++]; let used = false; Sound.stop(); Sound.cancel(); stage.replaceChildren();
    MAKE[step.t](step)(stage, () => { if (used) return; used = true; next(); }, { ...ctx, live: () => live() && !used, hear: f => { hear.onclick = f; } });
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
  stage.append(h('h1', null, 'Listen'), pic, sn(it), h('p.cap', null, it.english), h('div.row', null, go)); ctx.hear(play);
  const b = ++busy; pic.classList.add('talk'); await intro(ctx, 'Listen.', it); if (b === busy) pic.classList.remove('talk'); go.disabled = false;
};

// Tapping cards: right answers glow, wrong ones just fade and the word plays again.
function askCards(stage, ctx, done, { title, say, it, cards, onFirst, word }) {
  let first = true, over = false, wrongs = 0; const hear = () => Sound.item(it);
  const els = cards.map(cd => { const el = h('button.card', { 'aria-label': cd.label, onclick: async () => {
    if (over || el.disabled) return;
    if (cd.right) { over = true; el.classList.add('right'); el.append(bigTick()); if (first) onFirst(true); ctx.star('', true); await Promise.all([ctx.cheer().then(() => ctx.live() && Sound.item(it)), wait(1500)]); done(); }
    else { el.disabled = true; el.classList.add('no'); if (first) { first = false; onFirst(false); } if (++wrongs >= 2 || cards.length === 2) els[cards.findIndex(x => x.right)].classList.add('hint'); await wait(250); if (!over && ctx.live()) hear(); }
  } }, cd.pic, cd.cap && h('span.cap', null, cd.cap)); return el; });
  stage.append(h('h1', null, title), word ? sn(it) : '', h(`div.cards.n${cards.length}`, null, els)); ctx.hear(hear); intro(ctx, say, it);
}

// 2a. Match the sound to the picture
const findStep = (it, pool, n = 4) => (stage, done, ctx) => {
  const snd = it.role === 'sound';
  const opts = shuffle([it, ...shuffle(pool.filter(x => x.id !== it.id && x.english !== it.english)).slice(0, n - 1)]);
  askCards(stage, ctx, done, { title: snd ? 'Which sound?' : 'Find it', say: snd ? 'Listen. Which one do you hear?' : 'Listen. Find the picture.', it, word: !snd, cards: opts.map(o => ({ right: o.id === it.id, pic: picture(o), cap: snd ? '' : o.english, label: snd ? o.shona : o.english })),
    onFirst: ok => { mark(kid(), it.id, ok); saveKid(); if (!ok) ctx.requeue(it, pool); } });
};
// 2b. Respect: is this for a friend, or for Gogo or Sekuru?
const whoStep = it => (stage, done, ctx) => askCards(stage, ctx, done, { title: 'Who is it for?', say: 'Listen. Who do you say it to?', it, word: true,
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
      if (a.it.id === b.it.id) { a.el.classList.add('right'); b.el.classList.add('right'); for (const x of [a, b]) x.el.append(bigTick()); last = cd.it; ctx.star('A pair!', left === 1); await ctx.cheer(); if (!ctx.live()) return; if (!cd.s) await Sound.item(cd.it); if (!--left) { await wait(500); return done(); } }
      else { await wait(700); for (const x of [a, b]) { x.up = false; x.el.classList.remove('up'); x.el.setAttribute('aria-label', 'Hidden card'); } }
      busy = false; } }, h('span.back', null, '⭐'), h('span.front', null, cd.s ? h('div.art.emoji', null, '🔊', sn(cd.it)) : picture(cd.it))); return cd; });
  stage.append(h('h1', null, 'Find the pairs'), h(`div.cards.mem.m${cards.length}`, null, cards.map(c => c.el))); ctx.hear(() => last && !busy && Sound.item(last)); intro(ctx, 'Find the pairs. Match the sound to the picture.');
};
// 3. Say it, then hear both voices. The child's recording is never saved.
const sayStep = it => (stage, done, ctx) => {
  let mine = null, state = 'idle', starred = false; const drop = () => { if (mine) URL.revokeObjectURL(mine); mine = null; };
  const grown = h('button.voice', { onclick: () => state === 'idle' && Sound.item(it) }, h('span', null, '🔊'), 'Listen');
  const mic = h('button.mic', { 'aria-label': 'Record', onclick: () => state === 'rec' ? finish() : state === 'idle' ? begin() : 0 }, '🎤');
  const me = h('button.voice', { disabled: true, onclick: () => state === 'idle' && mine && Sound.playUrl(mine) }, h('span', null, kid().avatar), 'Me');
  const msg = h('p.cap', { role: 'status' }, 'Tap the microphone. Say it. Tap again.');
  const set = s => { state = s; mic.classList.toggle('rec', s === 'rec'); mic.textContent = s === 'rec' ? '⏹' : s === 'wait' ? '…' : '🎤'; mic.setAttribute('aria-label', s === 'rec' ? 'Stop' : 'Record'); };
  async function begin() { set('wait'); try { await Sound.start(8000, finish); if (!ctx.live()) return; set('rec'); msg.textContent = 'Say it now!'; } catch (e) { if (ctx.live()) { set('idle'); msg.textContent = micMessage(e) + ' You can still say it out loud!'; } } }
  async function finish() {
    if (state !== 'rec') return; set('wait'); let b; try { b = await Sound.finishRec(); } catch (e) { if (ctx.live()) { set('idle'); msg.textContent = micMessage(e); } return; }
    if (!b || !ctx.live()) return; drop(); mine = URL.createObjectURL(b); me.disabled = false; progOf(kid(), it.id).said++; const first = !starred; starred = true; if (first) ctx.star('You said it!', true); else saveKid(); msg.textContent = 'Listen to both!'; go.classList.add('hint');
    set('idle'); if (first) await ctx.cheer(); if (ctx.live() && state === 'idle' && await Sound.item(it) && ctx.live() && state === 'idle') Sound.playUrl(mine);
  }
  const go = nextBtn(() => { done(); drop(); });
  stage.append(h('h1', null, 'Say it'), h('div.say', null, picture(it), it.role === 'sound' ? null : h('p.shona', { lang: 'sn' }, it.shona)), msg, h('div.row.voices', null, grown, mic, me, go));
  ctx.hear(() => state === 'idle' && Sound.item(it)); intro(ctx, 'Now you say it.', it);
};
// Thank-you clap
const clapStep = it => (stage, done, ctx) => {
  stage.append(h('h1', null, 'Clap to say thank you'), h('div.cards.n2', null, h('div.card', null, drawing('clapBoy'), h('span.cap', null, 'Boys')), h('div.card', null, drawing('clapGirl'), h('span.cap', null, 'Girls'))), sn(it), h('p.cap', null, 'Make your hands a little cup.'), h('div.row', null, nextBtn(done)));
  ctx.hear(() => Sound.item(it)); intro(ctx, 'Make your hands a little cup, and clap when you say thank you.', it);
};
// 4. Family challenge
function challengeCard(l) {
  const items = l.challenge.items.map(id => State.items.find(i => i.id === id)).filter(i => i && isReady(i));
  return [h('h1', null, '🏡 Family challenge'), h('p.challenge', null, l.challenge.text), h('div.row.voices', null, items.map(i => h('button.voice.wide', { onclick: () => Sound.item(i) }, h('span', null, '🔊'), i.english, sn(i))))];
}
const challengeStep = l => (stage, done, ctx) => { stage.append(...challengeCard(l), h('div.row', null, nextBtn(done))); const say = () => Sound.english(l.challenge.text); ctx.hear(say); say(); };
function challengeScreen(l) {
  show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), h('div.pitch.blank'), wordsBtn(), h('button.round', { onclick: () => Sound.english(l.challenge.text), 'aria-label': 'Hear it again' }, '🔊')),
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
    h('div.stage', null, h('h1', null, 'Tap a sound'), board, h('div.row', null, h('button.go.text', { onclick: runSounds }, savedPlan('s') ? 'Keep going ➜' : 'Play ➜')))));
  Sound.english('Tap a sound to hear it.');
}
// Hear the vowel, then a word that starts with it
const soundStep = s => async (stage, done, ctx) => {
  const w = wordFor(s), go = nextBtn(done); go.disabled = true; let n = 0;
  const say = async (it, el) => { const t = ++n; for (const x of [big, wc]) if (x) x.classList.toggle('right', x === el); await Sound.item(it); if (t !== n) return false; el.classList.remove('right'); return true; };
  const play = async () => { if (await say(s, big) && w && ctx.live()) { const t = n; await wait(250); if (t === n && ctx.live()) await say(w, wc); } };
  const big = h('button.card', { onclick: play, 'aria-label': 'Hear the sound ' + s.shona }, picture(s)), wc = w && h('button.card', { onclick: () => say(w, wc), 'aria-label': w.english }, picture(w), sn(w), h('span.cap', null, w.english));
  stage.append(...[h('h1', null, 'Listen'), h('div.cards.n2', null, big, wc), h('div.row', null, go)]); ctx.hear(play);
  await Sound.english('Listen.'); if (ctx.live()) await play(); go.disabled = false;
};
const startStep = (w, sounds) => (stage, done, ctx) => {
  const right = sounds.find(s => s.vowel === w.vowel);
  askCards(stage, ctx, done, { title: 'What does it start with?', say: 'Listen. Which sound does it start with?', it: w, cards: shuffle([right, ...shuffle(sounds.filter(s => s !== right)).slice(0, 2)]).map(s => ({ right: s === right, pic: picture(s), label: s.shona })),
    onFirst: ok => { mark(kid(), w.id, ok); saveKid(); } });
};
function runSounds() {
  const all = readySounds(), steps = [], S = (t, id, pool, n) => steps.push({ t, ...(id && { id }), ...(pool && { pool: ids(pool) }), ...(n && { n }) }); if (all.length < 2) return homeScreen();
  all.forEach((s, i) => { S('snd', s.id); if (i % 2 === 1) S('find', all[i - (Math.random() * 2 | 0)].id, all.slice(0, i + 1), Math.min(3, i + 1)); });
  shuffle(all).forEach(s => S('find', s.id, all));
  shuffle(all.filter(wordFor)).slice(0, 3).forEach(s => S('start', wordFor(s).id));
  all.forEach(s => S('say', s.id));
  runSession(steps, 's', c => { c.lessons[0] = c.lessons[0] || today(); });
}

// ---- Build it: a known phrase is heard whole, taken apart, then put back together ----
const partsOf = id => ((BUILDS.find(b => b.whole === id) || {}).parts || []).map(readyId).filter(Boolean);
const plain = t => t.toLowerCase().replace(/[^\p{L}' ]/gu, '').replace(/\s+/g, ' ').trim();
// If a parent rewords the phrase or a piece, they may no longer join up, so check the words themselves.
const joins = b => { const its = [b.whole, ...b.parts].map(id => State.items.find(i => i.id === id)); return !its.every(Boolean) || plain(its[0].shona) === plain(its.slice(1).map(i => i.shona).join(' ')); };
const brokenBuilds = n => BUILDS.filter(b => !joins(b) && (SEED.find(s => s.id === b.parts[0]) || {}).lesson === n).map(b => State.items.find(i => i.id === b.whole).shona);
const readyBuilds = () => BUILDS.filter(b => readyId(b.whole) && b.parts.every(readyId) && joins(b));
const buildsFor = c => readyBuilds().filter(b => c.lessons[readyId(b.whole).lesson]);
const apartStep = w => async (stage, done, ctx) => {
  const go = nextBtn(done); go.disabled = true; let n = 0;
  const say = async (it, el) => { const t = ++n; for (const x of els) x.classList.toggle('right', x === el); await Sound.item(it); if (t !== n || !ctx.live()) return false; el.classList.remove('right'); return true; };
  const its = [...partsOf(w.id), w], els = its.map(it => h('button.card', { 'aria-label': it.english, onclick: () => say(it, els[its.indexOf(it)]) }, picture(it), sn(it), h('span.cap', null, it.english)));
  const last = els.length - 1, play = async () => { for (const i of [last, ...els.keys()]) { if (!await say(its[i], els[i])) return; const t = n; await wait(350); if (t !== n || !ctx.live()) return; } };
  stage.append(h('h1', null, 'Listen'), h('div.eq', null, els.flatMap((e, i) => i ? [h('span.sign', { 'aria-hidden': 'true' }, i === last ? '=' : '+'), e] : [e])), h('div.row', null, go)); ctx.hear(play);
  await Sound.english('Listen.'); if (ctx.live()) await play(); go.disabled = false;
};
// n: how many cards to choose from. With 3, one belongs to a different phrase.
// Two words that mean the same (vangu and yangu) are never offered together, as their cards look alike.
const buildStep = (w, n = 2) => (stage, done, ctx) => {
  const parts = partsOf(w.id), extra = shuffle(readyItems(parts[0].lesson).filter(i => !parts.some(p => p.english === i.english))).slice(0, Math.max(0, n - parts.length)), hear = () => Sound.item(w);
  let at = 0, clean = true, over = false; const slots = parts.map((_, i) => h('div.slot', null, String(i + 1)));
  const opts = shuffle([...parts, ...extra]), els = opts.map(o => { const el = h('button.card', { 'aria-label': o.english, onclick: async () => {
    if (over || el.disabled) return;
    if (o !== parts[at]) { clean = false; el.classList.add('nudge'); els[opts.indexOf(parts[at])].classList.add('hint'); await wait(300); el.classList.remove('nudge'); if (!over && ctx.live()) hear(); return; }
    slots[at].replaceChildren(picture(o), sn(o)); slots[at].classList.add('full'); el.disabled = true; el.classList.add('used'); el.classList.remove('hint');
    if (++at < parts.length) return Sound.item(o);
    over = true; mark(kid(), w.id, clean); ctx.star('You built it!', true); slots.forEach(s => s.classList.add('done'));
    await Sound.item(o); if (ctx.live()) await ctx.cheer(); if (ctx.live()) await Sound.item(w); if (ctx.live()) { await wait(500); done(); }
  } }, picture(o), sn(o), h('span.cap', null, o.english)); return el; });
  stage.append(h('h1', null, 'Build it'), h('div.slots', null, slots), h(`div.cards.pieces.n${opts.length}`, null, els)); ctx.hear(hear); intro(ctx, 'Listen. Tap the words in order.', w);
};
function runBuild() {
  const c = kid(), all = buildsFor(c), steps = []; if (!all.length) return homeScreen();
  // Three phrases a game: ones never built first, then the least known.
  const rank = b => b.parts.every(id => c.prog[id]) ? 1 + progOf(c, b.whole).box : 0;
  const list = all.length > 3 ? shuffle(all).sort((a, b) => rank(a) - rank(b)).slice(0, 3) : all, pool = [...new Set(list.flatMap(b => b.parts))], asked = new Set();
  for (const b of list) { steps.push({ t: 'apart', id: b.whole }); shuffle(b.parts).filter(id => !asked.has(id) && asked.add(id)).forEach(id => steps.push({ t: 'find', id, pool, n: Math.min(3, pool.length) })); steps.push({ t: 'build', id: b.whole, n: 2 }); }
  shuffle(list).forEach(b => steps.push({ t: 'build', id: b.whole, n: 3 })); list.forEach(b => steps.push({ t: 'say', id: b.whole }));
  runSession(steps, 'b');
}

function runLesson(l) {
  const items = readyItems(l.n), steps = [], S = (t, id, pool, n) => steps.push({ t, ...(id && { id }), ...(pool && { pool: ids(pool) }), ...(n && { n }) });
  items.forEach((it, i) => { S('learn', it.id); // after every two new words, a quick easy check
    if (i % 2 === 1) S('find', items[i - (Math.random() * 2 | 0)].id, items.slice(0, i + 1), Math.min(3, i + 1)); });
  for (const b of readyBuilds().filter(b => (l.apart || []).includes(b.whole))) { S('apart', b.whole); S('build', b.whole, null, 2); }
  const thanks = items.find(i => i.clap); if (thanks) S('clap', thanks.id);
  if (items.some(i => i.who === 'friend') && items.some(i => i.who === 'elder')) shuffle([items.find(i => i.who === 'friend'), items.find(i => i.who === 'elder')]).forEach(i => S('who', i.id));
  S('mem', '', items); shuffle(items).slice(0, 3).forEach(i => S('find', i.id, items));
  items.forEach(i => S('say', i.id)); S('chal', '', null, l.n);
  runSession(steps, 'l' + l.n, c => { c.lessons[l.n] = c.lessons[l.n] || today(); });
}
// Daily practice: words that are due first, then the ones missed most.
function runPractice() {
  const c = kid(), pool = LESSONS.filter(l => c.lessons[l.n]).flatMap(l => readyItems(l.n)); if (pool.length < 2) return homeScreen();
  const rank = i => { const p = c.prog[i.id] || blankProg(); return (!p.due || p.due <= today() ? 0 : 100) + p.box * 5 - Math.min(4, p.recent.filter(x => !x).length); };
  const pick = shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, 6), steps = [], S = (t, id, pool, n) => steps.push({ t, ...(id && { id }), ...(pool && { pool: ids(pool) }), ...(n && { n }) });
  pick.forEach(i => i.who !== 'any' && Math.random() < .4 ? S('who', i.id) : S('find', i.id, pool));
  S('mem', '', [...pick, ...pool.filter(i => !pick.includes(i))].slice(0, 4)); pick.slice(0, 3).forEach(i => S('say', i.id)); pick.slice(0, 3).forEach(i => S('find', i.id, pool));
  // Once a phrase has been built in the game, the least known one is built again in daily practice.
  const built = buildsFor(c).filter(b => b.parts.every(id => c.prog[id])).sort((a, b) => progOf(c, a.whole).box - progOf(c, b.whole).box)[0]; if (built) steps.push({ t: 'build', id: built.whole, n: 3 });
  // Once the sounds game has been played, a couple of due vowels join daily practice.
  if (c.lessons[0]) { const all = readySounds(); if (all.length >= 2) shuffle(all).filter(s => { const p = c.prog[s.id]; return !p || !p.due || p.due <= today(); }).slice(0, 2).forEach(s => S('find', s.id, all)); }
  runSession(steps, 'p');
}
function finishScreen(won) {
  const c = kid(), bits = Array.from({ length: 24 }, (_, i) => h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.5}s` }, [c.ball, '⭐', c.avatar][i % 3]));
  show(h('div.confetti', { 'aria-hidden': 'true' }, bits), h('div.finish', null, h('div.icon', null, c.avatar), h('h1', null, praiseItem() ? praiseItem().shona : 'Well done!'), won ? h('p.won', null, `You won ${won} ${won === 1 ? 'star' : 'stars'}!`) : null, won ? h('div.starrow', { 'aria-hidden': 'true' }, '⭐'.repeat(Math.min(won, 20))) : null, h('button.go', { onclick: homeScreen, 'aria-label': 'Home' }, '🏠'))); praiseItem() ? Sound.item(praiseItem()) : Sound.english('Well done!');
}
