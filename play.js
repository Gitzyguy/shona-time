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
// One voice for each finish, taking turns: the parent, Gogo, Sekuru, whoever has recorded.
let praiseTurn = 0; const praiseItem = () => { const all = [...readyItems(90), ...readyItems(89)]; return all[praiseTurn++ % all.length]; };
const bigTick = () => h('span.bigtick', { 'aria-hidden': 'true' }, '✓');
const lockBtn = () => h('button.lock', { onclick: () => askPin(parentHome), 'aria-label': 'Grown-ups' }, '🔒 Grown-ups');

function whoScreen() {
  State.childId = null; document.body.classList.remove('grown');
  show(h('div.who', null, h('h1', null, 'Who is playing?'),
    h('div.faces', null, State.children.map(c => h('button.face', { onclick: () => { State.childId = c.id; homeScreen(); } }, h('span', null, c.avatar), c.name, h('small', null, c.adult ? plural(Object.keys(c.prog).length, 'phrase') : `⭐ ${starsOf(c)}`)))), lockBtn()));
  Family.resting(whoScreen);
}

// ---- Which lessons a child can see, and when the next one opens ----
const lessonNo = l => LESSONS.indexOf(l) + 1;
const begun = (c, l) => !!(c.lessons[l.n] || (c.resume && c.resume['l' + l.n]) || (c.open && c.open[l.n]));
// A new lesson waits until every word in it is recorded and checked, so nobody gets half a lesson.
const complete = l => { const all = State.items.filter(i => i.lesson === l.n); return all.length >= 2 && all.every(isReady); };
const lessonsFor = c => LESSONS.filter(l => begun(c, l) ? readyItems(l.n).length >= 2 : complete(l));
const known = (c, i) => knows(c.prog[i.id]); // right on two different days
// What still has to happen before this lesson opens. Null means it is open.
function waitingFor(c, l) {
  if (begun(c, l)) return null;
  const list = lessonsFor(c), last = list[list.indexOf(l) - 1]; if (!last) return null;
  const its = readyItems(last.n), need = Math.ceil(its.length * .75), have = its.filter(i => known(c, i)).length, did = !!c.challenges[last.n];
  return c.lessons[last.n] && have >= need && did ? null : { last, need, have: Math.min(have, need), did };
}
const nextLesson = c => lessonsFor(c).find(l => !c.lessons[l.n]);
// Remember the day a lesson opened. True if one has just opened.
function justOpened(c) { const l = nextLesson(c); if (!l || begun(c, l) || waitingFor(c, l)) return false; c.open = { ...c.open, [l.n]: today() }; return true; }
// Every lesson and challenge done: one old family challenge comes back each week, with fresh boxes and a star.
function weeklyOf(c) {
  if (!LESSONS.every(l => c.lessons[l.n] && c.challenges[l.n])) return null; const at = weekDays()[0];
  if (!c.weekly || c.weekly.at !== at) { const l = LESSONS[(LESSONS.findIndex(x => c.weekly && x.n === c.weekly.n) + 1) % LESSONS.length]; c.weekly = { n: l.n, at }; c.ticks = { ...c.ticks, [l.n]: [] }; saveKid(); }
  return c.weekly.done ? null : LESSONS.find(l => l.n === c.weekly.n);
}
const progBar = key => { const r = key && savedPlan(key); return r && h('span.prog', { 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(6, 100 * r.i / r.steps.length)}%` })); };
const icon = t => h('div.icon', null, t);
const tile = (pic, label, fn, cls = '', key = '') => { const bar = progBar(key); return h('button.tile' + cls, { onclick: fn }, pic, bar, h('b', null, bar && cls === '.main' ? 'Keep going' : label)); };
const backTop = (...more) => h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), h('div.pitch.blank'), ...more);

function homeScreen() {
  document.getElementById('toast').className = '';
  const c = kid(); if (!c) return whoScreen(); document.body.classList.toggle('grown', !!c.adult); if (c.adult) return adultHome(); if (!c.look) return lookScreen(); c.stars = starsOf(c);
  const lessons = lessonsFor(c), week = weekDays(), n = week.filter(d => c.days[d]).length;
  const top = h('header.top', null, h('button.me', { onclick: whoScreen, 'aria-label': `${c.name}. Change player` }, h('span', null, c.avatar), c.name), h('button.round.mine', { onclick: meScreen, 'aria-label': 'All about me' }, '🎨'), prizeBtn(c),
    h('div.week', { role: 'img', 'aria-label': `${n} practice days this week` }, Array.from({ length: Math.max(5, n) }, (_, i) => h(i < n ? 'span.on' : 'span', null, c.ball))), starPill(c.stars), lockBtn());
  if (justOpened(c)) saveKid(); // once a lesson has opened it stays open
  if (!lessons.length && readySounds().length < 2) return show(top, h('div.empty', null, drawing('gogo'), h('h1', null, 'Not ready yet'), h('p', null, 'Ask your grown-up to record the words.')));
  const tiles = [], done = lessons.filter(l => c.lessons[l.n]), next = nextLesson(c), shut = next && waitingFor(c, next), todo = done.find(l => !c.challenges[l.n]) || weeklyOf(c), games = gameTiles(c);
  if (next && !shut) tiles.push(tile(drawing(next.art), `Lesson ${lessonNo(next)}`, () => runLesson(next), '.main', 'l' + next.n));
  else if (done.length) tiles.push(tile(drawing('dkutamba'), 'Play today', runPractice, '.main', 'p'));
  if (todo) tiles.push(tile(icon('🏡'), 'Family challenge', () => challengeScreen(todo), '.gold'));
  if (shut) tiles.push(tile(h('div.icon.shut', null, '🔒'), `Lesson ${lessonNo(next)}`, () => shutScreen(next)));
  if (games.length > 1) tiles.push(tile(icon('🎮'), 'Games', gamesScreen)); else tiles.push(...games);
  if (done.length) tiles.push(tile(icon('📒'), 'Stickers', stickerScreen), done.length > 1 ? tile(icon('📚'), 'Lessons again', () => againScreen(done)) : tile(drawing(done[0].art), `Lesson ${lessonNo(done[0])} again`, () => runLesson(done[0]), '', 'l' + done[0].n));
  show(top, h('div.tiles', null, tiles));
  Family.resting(homeScreen);
}
// Asked once, so the child in the pictures is the child who is playing. A grown-up can change it under Children.
function lookScreen() {
  const c = kid(), say = () => Sound.english('Which one is you?');
  show(h('div.who', null, h('h1', null, 'Which one is you?'), h('div.faces', null, LOOKS.map(([k, name]) => h('button.tile.look', { 'aria-label': name, onclick: async () => { c.look = k; await saveKid(); homeScreen(); } }, drawing('look', k)))), h('button.round', { onclick: say, 'aria-label': 'Hear it again' }, '🔊'))); say();
}
// The child's own choices, no PIN needed. The name and removing a child stay with the grown-ups.
function meScreen() {
  const c = kid(), row = (cls, name, key, list, face) => { const d = h('div.choices' + cls, { role: 'group', 'aria-label': name }), draw = () => d.replaceChildren(...list.map(([v, label]) => h('button', { 'aria-label': label, 'aria-pressed': String(c[key] === v), onclick: () => { c[key] = v; saveKid(); draw(); Sound.chime(); } }, face(v)))); draw(); return d; };
  show(h('div.session', null, backTop(starPill(starsOf(c))), h('div.stage', null, h('h1', null, 'All about me'),
    row('.looks', 'Which one is you?', 'look', LOOKS, v => drawing('look', v)), row('', 'My picture', 'avatar', AVATARS.map(a => [a, a]), v => v), row('', 'What moves along the top', 'ball', BALLS.map(b => [b, b]), v => v), h('button.go', { onclick: homeScreen, 'aria-label': 'Done' }, '✓'))));
}
// ---- Prizes a grown-up has typed in, one for a lesson. With none typed in, a child sees nothing about prizes at all. ----
const prizesOf = c => LESSONS.filter(l => c.prizes && c.prizes[l.n] && c.prizes[l.n].text).map(l => ({ l, text: c.prizes[l.n].text, won: !!c.lessons[l.n], given: !!c.prizes[l.n].given }));
// What there is to show: prizes won and not handed over yet, then the one for the next lesson.
const prizeShelf = c => { const all = prizesOf(c), next = nextLesson(c); return { won: all.filter(p => p.won && !p.given), next: all.find(p => !p.won && p.l === next) }; };
function prizeBtn(c) { const { won, next } = prizeShelf(c); return won.length || next ? h('button.round.prize' + (won.length ? '.won' : ''), { onclick: prizeScreen, 'aria-label': 'My prizes' }, '🎁') : null; }
function prizeScreen() {
  const { won, next } = prizeShelf(kid()), say = () => Sound.english([...won.map(p => `You won: ${p.text}.`), next ? `Finish lesson ${lessonNo(next.l)} to win: ${next.text}.` : ''].join(' ')); if (!won.length && !next) return homeScreen();
  show(h('div.session', null, backTop(h('button.round', { onclick: say, 'aria-label': 'Hear it again' }, '🔊')), h('div.stage', null, h('h1', null, 'My prizes'),
    h('div.needs', null, won.map(p => h('div.need.ok', null, h('span.e', { 'aria-hidden': 'true' }, '🎁'), h('span', null, h('b', null, p.text), h('small', null, 'You won it! Show a grown-up.')))), next && h('div.need.later', null, h('span.e', { 'aria-hidden': 'true' }, '🔒'), h('span', null, h('b', null, next.text), h('small', null, `Finish Lesson ${lessonNo(next.l)} to win this.`))))))); say();
}
function gameTiles(c) {
  const done = lessonsFor(c).filter(l => c.lessons[l.n]), pool = done.flatMap(l => readyItems(l.n)), out = [], next = nextLesson(c);
  if (readySounds().length >= 2) out.push(tile(h('div.icon.abc', null, 'a e i'), 'Sounds', soundsScreen, '', 's'));
  if (chatsFor(c).length) out.push(tile(icon('💬'), 'Little chats', runChat));
  if (buildsFor(c).length) out.push(tile(icon('🧩'), 'Build it', runBuild, '', 'b'));
  if (scenesFor(c).length) out.push(tile(icon('🔎'), 'Picture hunt', runHunt));
  if (drawsFor(c).length) out.push(tile(icon('🖍️'), 'Listen and draw', runDraw));
  if (pool.length >= 2) out.push(tile(icon('🃏'), 'Pairs', () => runSession([{ t: 'mem', pool: ids(pool) }])));
  if (pool.length) out.push(tile(icon('🎤'), 'Say it', () => runSession(shuffle(pool.filter(sayable)).slice(0, 4).map(i => ({ t: 'say', id: i.id })))));
  if (pool.length >= 2 && next && !waitingFor(c, next)) out.push(tile(icon('⭐'), 'Practise', runPractice, '', 'p'));
  return out;
}
function gamesScreen() { show(h('div.session', null, backTop(), h('div.stage', null, h('h1', null, 'Games'), h('div.tiles', null, gameTiles(kid()))))); }
// The next lesson is not open yet: show how close it is, and what to do.
function shutScreen(l) {
  const c = kid(), w = waitingFor(c, l); if (!w) return runLesson(l);
  const its = readyItems(w.last.n), waiting = its.some(i => !known(c, i) && c.prog[i.id] && c.prog[i.id].due > today()), left = its.some(i => !known(c, i) && !(c.prog[i.id] && c.prog[i.id].due > today()));
  const half = Math.min(w.need - w.have, its.filter(i => !known(c, i) && c.prog[i.id] && c.prog[i.id].box > 0).length), rest = w.need - w.have - half;
  const say = [w.have < w.need ? (left || !waiting ? 'You still have words to practise today. Tap the stars to play.' : `Great practice! ${w.have ? `You know ${w.have} of ${w.need} words. ` : ''}Come back tomorrow for more stars.`) : '', w.did ? '' : 'Do your family challenge.'].filter(Boolean).join(' ');
  show(h('div.session', null, backTop(h('button.round', { onclick: () => Sound.english(say), 'aria-label': 'Hear it again' }, '🔊')), h('div.stage', null, h('h1', null, `Lesson ${lessonNo(l)} opens when...`),
    h('div.needs', null, h('button.need' + (w.have >= w.need ? '.ok' : ''), { onclick: runPractice }, h('span.box', null, w.have >= w.need ? '✓' : ''), h('span', null, 'Learn your words', h('small', null, 'Half a star today, the other half another day'), h('span.dots', { role: 'img', 'aria-label': `${w.have} of ${w.need} words` }, '⭐'.repeat(w.have), Array.from({ length: half }, () => h('span.half', null, h('i', null, '⭐'), h('b', null, '⭐'))), h('i', null, '⭐'.repeat(rest))))),
      h('button.need' + (w.did ? '.ok' : ''), { onclick: () => w.did ? 0 : challengeScreen(w.last) }, h('span.box', null, w.did ? '✓' : ''), h('span', null, '🏡 You did your challenge'))), h('p.cap', null, say))));
  Sound.english(say);
}

// Finished lessons, kept on one screen so the home screen stays small.
function againScreen(done) {
  show(h('div.session', null, backTop(),
    h('div.stage', null, h('h1', null, 'Play a lesson again'), h('div.tiles' + (done.length > 6 ? '.many' : ''), null, done.map(l => tile(drawing(l.art), `Lesson ${lessonNo(l)}`, () => runLesson(l), '', 'l' + l.n))))));
}

// ---- Sessions: a list of small steps with a ball rolling to the goal ----
// Each step is plain data, so the child's place can be saved and picked up again later.
const ids = list => list.map(i => i.id);
const MAKE = {
  learn: s => learnStep(readyId(s.id)), find: s => findStep(readyId(s.id), s.pool.map(readyId).filter(Boolean), s.n), who: s => whoStep(readyId(s.id)),
  mem: s => memoryStep(s.pool.map(readyId).filter(Boolean)), say: s => sayStep(readyId(s.id)), clap: s => clapStep(readyId(s.id)),
  chal: s => challengeStep(LESSONS.find(l => l.n === s.n)), snd: s => soundStep(readyId(s.id)), start: s => startStep(readyId(s.id), readySounds()),
  apart: s => apartStep(readyId(s.id)), build: s => buildStep(readyId(s.id), s.n),
  meet: s => meetStep(readyId(s.id)), mean: s => meanStep(readyId(s.id), s.pool.map(readyId).filter(Boolean)), how: s => howStep(readyId(s.id)),
  hunt: s => huntStep(readyId(s.id), SCENES[s.n]), draw: s => drawStep(readyId(s.id)), talk: s => talkStep(TALK[s.n]),
};
const sayable = i => isAdult() || !HEAR_ONLY.includes(i.id);
// A step can only run if its words are still there: a parent may have changed them since.
function canRun(s) {
  const it = s.id ? readyId(s.id) : null; if (!MAKE[s.t] || (s.id && !it) || (s.pool && s.pool.filter(readyId).length < 2)) return false;
  if (s.t === 'apart' || s.t === 'build') return readyBuilds().some(b => b.whole === s.id);
  if (s.t === 'hunt') return !!SCENES[s.n] && SCENES[s.n].spots.includes(s.id);
  if (s.t === 'talk') return !!TALK[s.n] && TALK[s.n].reply === s.id && talkOk(TALK[s.n]);
  if (s.t === 'say' && !sayable(it)) return false;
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
  const c = kid(), saved = key && savedPlan(key), steps = saved ? saved.steps : fresh; let i = saved ? saved.i : 0, won = saved ? saved.won : 0, sitting = 0; const missed = new Set(), hadStickers = new Set(stickersOf(c).map(x => x.id));
  // The learner can go back. "top" is the furthest place reached, and is what gets saved. "counted" holds how many
  // answers (m) and stars (s) each step has already given, so doing one again adds nothing.
  let top = i, now = { m: 0, s: 0 }, was = now, counts = true, leave = () => {}; const counted = new Map(steps.slice(0, i).map(s => [s, { m: 1e9, s: 1e9 }]));
  const place = () => { top = Math.max(top, i); if (key) (c.resume = c.resume || {})[key] = { at: today(), i: Math.min(top, steps.length - 1), won, steps }; }; // never past the last step, or leaving there would lose the lesson
  const insert = step => { const at = Math.min(steps.length, i + 3); steps.splice(at, 0, step); if (at < top) top++; };
  const ctx = {
    told: {}, // instructions already spoken in full
    requeue(it, pool) { if (!counts || missed.has(it.id)) return; missed.add(it.id); insert({ t: 'find', id: it.id, pool: ids(pool) }); },
    again(step) { const k = step.t + step.id; if (!counts || missed.has(k)) return; missed.add(k); insert(step); }, // asked once more a little later
    drop(id) { for (let k = steps.length - 1; k >= i; k--) if (steps[k].id === id && steps[k].t !== 'talk') { steps.splice(k, 1); if (k < top) top--; } }, // the learner knows it already
    // A star for every right answer, saved at once. "passed" means this step need not be repeated.
    star(text, passed) { if (++now.s <= was.s) return; was.s = now.s; won++; if (c.adult) { if (passed) place(); return saveKid(); } c.stars = starsOf(c) + 1; pill.replaceWith(pill = starPill(c.stars)); pill.classList.add('pop'); if (passed) place(); saveKid(); praise(text); },
    async cheer() { if (!c.adult) await Sound.chime(); }, // the parent's own praise is kept for the finish screen, so it stays special
  };
  let pill = starPill(starsOf(c));
  const ball = h('span.ball' + (FACES_LEFT.includes(c.ball) ? '.turn' : ''), null, c.ball), bar = h('div.pitch', { 'aria-hidden': 'true' }, ball, h('span.goal', null, MOVERS[c.ball] || '🥅'));
  if (c.adult) { bar.className = 'abar'; bar.replaceChildren(h('i')); }
  if (c.ball === '🏀') bar.lastChild.replaceChildren(h('i.hoop'));
  const stage = h('div.stage'), hear = h('button.round', { 'aria-label': 'Hear it again' }, '🔊'), back = h('button.round.back', { 'aria-label': 'Go back one', hidden: true, onclick: () => { if (i < 2 || !live()) return; leave(); i -= 2; const p = document.getElementById('praise'); if (p) p.className = ''; next(); } }, '⬅');
  const me = show(h('div.session', null, h('header.top', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), back, bar, ...(c.adult ? [] : [pill, wordsBtn()]), hear), stage));
  document.body.classList.toggle('words', !!(c.words || c.adult));
  const live = () => me === screenNo;
  const next = async () => {
    if (!live()) return; if (c.adult) bar.firstChild.style.width = `${100 * i / steps.length}%`; ball.style.left = `calc(${100 * i / steps.length}% - ${38 * i / steps.length}px)`;
    if (i >= steps.length) { c.days[today()] = (c.days[today()] || 0) + 1; if (key && c.resume) delete c.resume[key]; const had = prizeShelf(c).won.map(p => p.l.n); if (onFinish) onFinish(c); const prize = prizeShelf(c).won.find(p => !had.includes(p.l.n)); await saveKid(); return live() && c.adult ? adultDone(won, key) : live() && finishScreen(won, stickersOf(c).filter(x => !hadStickers.has(x.id)), prize); }
    if (i >= top && ++sitting === 6 && !c.days[today()]) c.days[today()] = 1; // five steps done counts as a practice day
    place(); saveKid();
    const step = steps[i++]; let used = false; if (!counted.has(step)) counted.set(step, { m: 0, s: 0 }); was = counted.get(step); now = { m: 0, s: 0 }; counts = true; back.hidden = i < 2; leave = () => { used = true; };
    State.gate = () => { counts = ++now.m > was.m; if (counts) was.m = now.m; return counts; }; const replay = was.s > 0; Sound.stop(); Sound.cancel(); stage.replaceChildren();
    MAKE[step.t](step)(stage, () => { if (used) return; used = true; next(); }, { ...ctx, replay, live: () => live() && !used, hear: f => { hear.onclick = f; } });
  };
  next();
}
// The pairs game has no word to hear first, only the English instruction.
// The English, then the Shona. If the child taps something meanwhile, the rest is left out, so two sounds never overlap.
async function intro(ctx, words, it, play = () => Sound.item(it)) { if (await Sound.english(words) !== false && ctx.live() && it) return play(); }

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
  let first = true, over = false, wrongs = 0, ready = false; const open = () => { ready = true; box.classList.remove('notyet'); }, hear = () => { open(); return Sound.item(it); }; // answers count once the word has started, so guessing early gives nothing
  const els = cards.map(cd => { const el = h('button.card', { 'aria-label': cd.label, onclick: async () => {
    if (over || !ready || el.disabled) return;
    if (cd.right) { over = true; el.classList.add('right'); el.append(bigTick()); if (first) onFirst(true); ctx.star('', true); await Promise.all([ctx.cheer().then(() => ctx.live() && Sound.item(it)), wait(1500)]); done(); }
    else { el.disabled = true; el.classList.add('no'); if (first) { first = false; onFirst(false); } if (++wrongs >= 2 || cards.length === 2) els[cards.findIndex(x => x.right)].classList.add('hint'); await wait(250); if (!over && ctx.live()) hear(); }
  } }, cd.pic, cd.cap && h('span.cap', null, cd.cap)); return el; });
  const box = h(`div.cards.n${cards.length}.notyet`, null, els);
  stage.append(h('h1', null, title), word ? sn(it) : '', box); ctx.hear(hear); intro(ctx, say, it, hear).then(open);
}

// 2a. Match the sound to the picture
const findStep = (it, pool, n = 4) => (stage, done, ctx) => {
  const snd = it.role === 'sound';
  // Up to two of the wrong pictures come from the same lesson, so the start of the sentence alone does not give it away.
  const all = shuffle(pool.filter(x => x.id !== it.id && x.english !== it.english && !twins(x, it))), near = all.filter(x => x.lesson === it.lesson).slice(0, 2);
  const opts = shuffle([it, ...[...near, ...all.filter(x => !near.includes(x))].slice(0, n - 1)]);
  askCards(stage, ctx, done, { title: snd ? 'Which sound?' : 'Find it', say: snd ? 'Listen. Which one do you hear?' : 'Listen. Find the picture.', it, word: !snd, cards: opts.map(o => ({ right: o.id === it.id, pic: picture(o), cap: snd ? '' : o.english, label: snd ? o.shona : o.english })),
    onFirst: ok => { mark(kid(), it.id, ok); saveKid(); if (!ok) ctx.requeue(it, pool); } });
};
// 2b. Respect: is this for a friend, or for Gogo or Sekuru?
const whoStep = it => (stage, done, ctx) => askCards(stage, ctx, done, { title: 'Who is it for?', say: 'Listen. Who do you say it to?', it, word: true,
  cards: shuffle([{ right: it.who === 'friend', pic: drawing('friend'), cap: 'Friend', label: 'Friend' }, (g => ({ right: it.who === 'elder', pic: drawing(g), cap: g === 'gogo' ? 'Gogo' : 'Sekuru', label: g }))(Math.random() < .5 ? 'gogo' : 'sekuru')]),
  onFirst: ok => { mark(kid(), it.id, ok); saveKid(); if (!ok) ctx.again({ t: 'who', id: it.id }); } });
// 2c. Pairs: a sound card and its picture card
const memoryStep = pool => (stage, done, ctx) => {
  const some = shuffle(pool).reduce((l, x) => l.some(y => twins(x, y)) ? l : [...l, x], []), set = (some.length > 1 ? some : pool).slice(0, 4); let open = [], busy = false, left = set.length, last = null;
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
  async function begin() { set('wait'); try { await Sound.start(8000, finish); if (!ctx.live()) return; set('rec'); msg.textContent = 'Say it now!'; } catch (e) { if (ctx.live()) { set('idle'); msg.textContent = micMessage(e) + ' You can still say it out loud!'; ready(); Sound.english('The microphone is not working. You can still say it out loud!'); } } }
  async function finish() {
    if (state !== 'rec') return; set('wait'); let b; try { b = await Sound.finishRec(); } catch (e) { if (ctx.live()) { set('idle'); msg.textContent = micMessage(e); Sound.english('I did not hear you. Tap the microphone and try again.'); } return; }
    if (!b || !ctx.live()) return; drop(); mine = URL.createObjectURL(b); me.disabled = false; ready(); if (!ctx.replay) progOf(kid(), it.id).said++; const first = !starred; starred = true; if (first) ctx.star('You said it!', true); else saveKid(); msg.textContent = 'Listen to both!'; go.classList.add('hint');
    set('idle'); if (first) await ctx.cheer(); if (ctx.live() && state === 'idle' && await Sound.item(it) && ctx.live() && state === 'idle') Sound.playUrl(mine);
  }
  // Small and grey until they have had a go, so it is not tapped by accident. It still works, for a day without a microphone.
  const born = Date.now(), go = nextBtn(() => { if (Date.now() - born < 450) return; done(); drop(); }), ready = () => go.classList.remove('skip'); go.classList.add('skip');
  stage.append(h('h1', null, 'Say it'), h('div.say', null, picture(it), it.role === 'sound' ? null : h('p.shona', { lang: 'sn' }, it.shona)), msg, h('div.row.voices', null, grown, mic, me, go));
  ctx.hear(() => state === 'idle' && Sound.item(it)); intro(ctx, ctx.told.say ? 'Now you say it.' : 'Now you say it. Tap the microphone, say it, then tap it again.', it); ctx.told.say = true;
};
// Thank-you clap
const clapStep = it => (stage, done, ctx) => {
  stage.append(h('h1', null, 'Clap to say thank you'), h('div.cards.n2', null, h('div.card', null, drawing('clapBoy'), h('span.cap', null, 'Boys')), h('div.card', null, drawing('clapGirl'), h('span.cap', null, 'Girls'))), sn(it), h('p.cap', null, 'Make your hands a little cup.'), h('div.row', null, nextBtn(done)));
  ctx.hear(() => Sound.item(it)); intro(ctx, 'Make your hands a little cup, and clap when you say thank you.', it);
};
// 4. Family challenge: things to say or do away from the screen. The child comes back and ticks each one.
const challengeText = l => l.challenge.steps.map(x => x[1]).join(' ');
const challengeWords = l => h('div.row.voices', null, l.challenge.items.map(readyId).filter(Boolean).map(i => h('button.voice.wide', { onclick: () => Sound.item(i) }, h('span', null, '🔊'), i.english, sn(i))));
const doneTicks = l => l.challenge.steps.every((_, k) => ((kid().ticks || {})[l.n] || []).includes(k));
// The boxes to tick. "all" runs once, when the last one is ticked. again: the challenge had been done before.
function tickRows(l, all) {
  const c = kid(); let over = false; const ticked = () => (c.ticks || {})[l.n] || [];
  const rows = l.challenge.steps.map(([e, t], k) => { const box = h('span.box'), b = h('button.need', { role: 'checkbox', onclick: async () => {
    if (over) return; const on = ticked(), next = on.includes(k) ? on.filter(x => x !== k) : [...on, k]; c.ticks = { ...c.ticks, [l.n]: next }; draw();
    if (doneTicks(l)) { over = true; const week = c.weekly && c.weekly.n === l.n && !c.weekly.done, again = c.challenges[l.n] && !week; c.challenges[l.n] = c.challenges[l.n] || today(); if (week) c.weekly.done = today(); await all(!!again); } else { saveKid(); if (next.includes(k)) { praise('Well done!'); Sound.chime(); } } } }, box, h('span.e', { 'aria-hidden': 'true' }, e), h('span', null, t));
    return { b, draw1: () => { const on = ticked().includes(k); b.classList.toggle('ok', on); b.setAttribute('aria-checked', String(on)); box.textContent = on ? '✓' : ''; } }; });
  const draw = () => rows.forEach(r => r.draw1()); draw(); return rows.map(r => r.b);
}
const challengeStep = l => (stage, done, ctx) => {
  const say = () => Sound.english(`${challengeText(l)} Tick the box when you have done it. If you cannot do it now, tap later.`), did = doneTicks(l);
  const go = did ? nextBtn(done) : h('button.go.text.skip', { onclick: done }, 'Later ➜');
  stage.append(h('h1', null, '🏡 Family challenge'), h('p.cap', null, 'Go and do it. Then tick the box.'), h('div.needs', null, tickRows(l, async again => { if (!again) ctx.star('You did it!', true); else { praise('You did it!'); saveKid(); } await ctx.cheer(); await wait(700); done(); })), challengeWords(l), h('div.row', null, go));
  ctx.hear(say); say();
};
function challengeScreen(l) {
  const c = kid(), say = () => Sound.english(`${challengeText(l)} Tick the box when you have done it.`), had = new Set(stickersOf(c).map(x => x.id));
  const rows = tickRows(l, async again => { if (!again) c.stars = starsOf(c) + 1; await saveKid(); praise('You did it!'); const me = screenNo; await Sound.chime(); await wait(500); if (me === screenNo) finishScreen(again ? 0 : 1, stickersOf(c).filter(x => !had.has(x.id))); });
  show(h('div.session', null, backTop(wordsBtn(), h('button.round', { onclick: say, 'aria-label': 'Hear it again' }, '🔊')),
    h('div.stage', null, h('h1', null, '🏡 Family challenge'), h('p.cap', null, 'Did you do it? Tick the box.'), h('div.needs', null, rows), challengeWords(l)))); say();
}

// ---- Stickers: for finishing a lesson, and one more for its challenge. Each stands for a phrase in the lesson, heard on a tap. ----
const stickersOf = c => LESSONS.flatMap(l => l.stickers.map(([e, word], k) => ({ id: `${l.n}-${k}`, e, word, has: k !== 2 ? c.lessons[l.n] : c.challenges[l.n] }))).filter(x => x.has);
const stickerPic = x => { const s = h('span.stk'); if (ART.isSticker(x.e)) s.innerHTML = ART.sticker(x.e, look()); else s.textContent = x.e; return s; }; // fixed drawings only
const stickerName = x => { const i = State.items.find(i => i.id === x.word); return i ? i.english : 'sticker'; };
const BOOKS = [['book', 'Home'], ['bookPitch', 'Football pitch'], ['bookSea', 'Under the sea'], ['bookSpace', 'On the moon'], ['bookWild', 'The wild'], ['bookRoom', 'Bedroom']];
function stickerScreen() {
  const c = kid(), scene = () => BOOKS.some(b => b[0] === c.book) ? c.book : 'book', places = h('div.places'); let pic = drawing(scene()); const hear = x => { const i = readyId(x.word); if (i) Sound.item(i); };
  const choose = () => places.replaceChildren(...BOOKS.map(([k, name]) => h('button.place', { 'aria-label': 'Picture: ' + name, 'aria-pressed': String(k === scene()), onclick: () => { c.book = k; pic = drawing(k); saveKid(); choose(); draw(); } }, drawing(k))));
  const page = h('div.book', null, pic), tray = h('div.tray'); let picked = null; c.stick = c.stick || {};
  const putBack = id => { delete c.stick[id]; picked = null; saveKid(); draw(); };
  const draw = () => {
    const mine = stickersOf(c), out = mine.filter(x => c.stick[x.id]), left = mine.filter(x => !c.stick[x.id]);
    page.replaceChildren(pic, ...out.map(x => { const [px, py] = c.stick[x.id], b = h('button.stuck' + (x.id === picked ? '.picked' : ''), { style: `left:${px * 100}%;top:${py * 100}%`, 'aria-label': 'Sticker: ' + stickerName(x) }, stickerPic(x)); drag(b, x); return b; }));
    const pick = out.find(x => x.id === picked);
    tray.replaceChildren(...(pick ? [h('button.putback', { onclick: () => putBack(pick.id) }, stickerPic(pick), ' ⬇ Put it back')] : []), ...(left.length ? left.map(x => h('button.peel', { 'aria-label': 'Put on sticker: ' + stickerName(x), onclick: () => { hear(x); c.stick[x.id] = [.3 + Math.random() * .4, .4 + Math.random() * .3]; saveKid(); draw(); } }, stickerPic(x))) : [h('p.cap', null, pick ? '' : mine.length ? 'Tap a sticker to hear it. Drag it to move it. Drag it down here to put it back. Finish a lesson or a challenge to win more.' : 'Finish a lesson to win stickers.')]));
  };
  function drag(b, x) {
    b.onclick = e => { if (!e.detail) { hear(x); picked = picked === x.id ? null : x.id; draw(); } }; // from a keyboard
    b.onpointerdown = e => { const from = [e.clientX, e.clientY], home = c.stick[x.id]; let moved = false, out = false; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} const r = page.getBoundingClientRect(); b.classList.add('held');
      b.onpointermove = m => { if (!moved && Math.hypot(m.clientX - from[0], m.clientY - from[1]) < 8) return; moved = true; out = m.clientY > r.bottom; tray.classList.toggle('drop', out); b.classList.toggle('off', out); c.stick[x.id] = [Math.max(.03, Math.min(.97, (m.clientX - r.left) / r.width)), Math.max(.05, Math.min(.95, (m.clientY - r.top) / r.height))]; b.style.left = c.stick[x.id][0] * 100 + '%'; b.style.top = c.stick[x.id][1] * 100 + '%'; };
      b.onpointerup = b.onpointercancel = () => { b.onpointermove = b.onpointerup = b.onpointercancel = null; b.classList.remove('held'); tray.classList.remove('drop'); if (out) return putBack(x.id); picked = moved || picked === x.id ? null : x.id; if (!moved) { c.stick[x.id] = home; hear(x); } saveKid(); draw(); }; };
  }
  choose(); draw(); show(h('div.session', null, backTop(starPill(starsOf(c))), h('div.stage', null, h('h1', null, 'My stickers'), places, page, tray)));
}

// ---- Picture hunt: hear a word, find it in one big picture ----
const lessonOf = n => n > 90 ? n - 90 : n > 70 && n < 90 ? n - 70 : n; // lesson 4: pieces are group 94, chat questions 74
const learnt = (c, id) => { const i = readyId(id); return i && c.lessons[lessonOf(i.lesson)] ? i : null; };
const scenesFor = c => SCENES.map((s, n) => ({ n, its: s.spots.map(id => learnt(c, id)).filter(Boolean) })).filter(s => s.its.length >= 3);
const IN = { 'b5-musoro': ['b5-mhuno', 'b5-muromo', 'b5-nzeve'] }; // the nose is on the head, so it is a right answer for it
const huntStep = (it, scene) => (stage, done, ctx) => {
  const box = drawing(scene.art); box.classList.add('hunt'); let over = false, ready = false, first = true, wrongs = 0; const hear = () => { ready = true; return Sound.item(it); }, mine = () => box.querySelectorAll(`[data-w="${it.id}"]`);
  box.onclick = async e => {
    const g = e.target.closest('.spot'); if (over || !ready || !g) return;
    if (g.dataset.w === it.id || (IN[it.id] || []).includes(g.dataset.w)) { over = true; mine().forEach(x => x.classList.add('found')); if (first) mark(kid(), it.id, true); ctx.star('You found it!', true); await Promise.all([ctx.cheer().then(() => ctx.live() && Sound.item(it)), wait(1500)]); done(); }
    else { if (first) { first = false; mark(kid(), it.id, false); ctx.again({ t: 'hunt', id: it.id, n: SCENES.indexOf(scene) }); saveKid(); } if (++wrongs >= 2) mine().forEach(x => x.classList.add('here')); g.classList.add('miss'); await wait(300); g.classList.remove('miss'); if (!over && ctx.live()) hear(); }
  };
  stage.append(h('h1', null, 'Find it in the picture'), box, sn(it)); ctx.hear(hear); intro(ctx, 'Listen. Find it in the picture.', it, hear).then(() => { ready = true; });
};
let lastScene = -1;
function runHunt() {
  const all = scenesFor(kid()); if (!all.length) return homeScreen(); const s = shuffle(all.filter(x => all.length < 2 || x.n !== lastScene))[0]; lastScene = s.n;
  runSession(shuffle(s.its).slice(0, 5).map(i => ({ t: 'hunt', id: i.id, n: s.n })));
}

// ---- Listen and draw: the picture stays hidden until the child has drawn. Drawings are never saved. ----
const drawsFor = c => DRAW.map(id => learnt(c, id)).filter(Boolean);
const INKS = [['#17264a', 'Dark blue'], ['#d9252b', 'Red'], ['#f7b500', 'Yellow'], ['#2f9e44', 'Green'], ['#1c6fd6', 'Blue'], ['#8a5532', 'Brown']];
const drawStep = it => (stage, done, ctx) => {
  const cv = h('canvas.paper', { width: 1200, height: 900, role: 'img', 'aria-label': 'Drawing paper' }), g = cv.getContext('2d'); let ink = INKS[0][0], drew = false, shown = false; const at = new Map();
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = 20;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1200 / r.width, (e.clientY - r.top) * 900 / r.height]; };
  const line = (a, b) => { g.strokeStyle = ink; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); drew = true; go.disabled = false; };
  cv.onpointerdown = e => { if (shown) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} const p = pos(e); at.set(e.pointerId, p); line(p, p); };
  cv.onpointermove = e => { const p = at.get(e.pointerId); if (!p || shown) return; const q = pos(e); line(p, q); at.set(e.pointerId, q); };
  cv.onpointerup = cv.onpointercancel = e => at.delete(e.pointerId);
  const pens = INKS.map(([c, name], i) => h('button.pen', { style: `background:${c}`, 'aria-label': name, 'aria-pressed': String(!i), onclick: e => { ink = c; pens.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget))); } }));
  const clear = h('button.pen.wipe', { 'aria-label': 'Start again', onclick: () => { g.clearRect(0, 0, 1200, 900); drew = false; go.disabled = true; } }, '🧽');
  const go = h('button.go', { 'aria-label': 'Show the picture', onclick: async () => { if (shown) return done(); if (!drew) return; shown = true; at.clear(); tools.hidden = true; go.disabled = true; go.textContent = '➜'; go.setAttribute('aria-label', 'Next'); title.textContent = 'Did you draw it?';
    side.append(h('div.real', null, picture(it), h('p.cap', null, it.english))); side.classList.add('two'); ctx.star('Lovely drawing!', true); await ctx.cheer(); if (ctx.live()) await Sound.item(it); go.disabled = false; } }, '👀'); go.disabled = true;
  const title = h('h1', null, 'Listen and draw'), tools = h('div.row.pens', null, pens, clear), side = h('div.easel', null, cv);
  stage.append(title, side, sn(it), tools, h('div.row', null, go)); ctx.hear(() => Sound.item(it)); intro(ctx, 'Listen. Draw what you hear.', it);
};
function runDraw() { const all = shuffle(drawsFor(kid())), rank = i => (kid().prog[i.id] || { box: 9 }).box; if (!all.length) return homeScreen(); runSession(all.sort((a, b) => rank(a) - rank(b)).slice(0, 8).sort(() => Math.random() - .5).slice(0, 3).map(i => ({ t: 'draw', id: i.id }))); }

// ---- Little chats: a real moment, sometimes a question in Shona, and the child picks what to say. ----
// The answers are only heard. Their picture and English stay hidden until one is chosen, so the Shona does the work.
const talkOk = t => [t.reply, ...t.others].every(readyId) && (!t.hear || !!readyId(t.hear));
const talksOf = n => TALK.map((t, i) => ({ t: 'talk', id: t.reply, n: i })).filter(x => TALK[x.n].l === n && talkOk(TALK[x.n]));
const chatsFor = c => LESSONS.filter(l => c.lessons[l.n] && talksOf(l.n).length);
let chatHelp = 0;
const talkStep = t => (stage, done, ctx) => {
  const it = readyId(t.reply), ask = t.hear ? readyId(t.hear) : null, opts = shuffle([it, ...t.others.map(readyId)]), help = chatHelp++ < 2; let at = -1, turn = 0, first = true, wrongs = 0, over = false;
  // Plays one answer with its card lit up. False if something else was tapped meanwhile.
  const say = async k => { const n = ++turn; els.forEach((e, i) => e.classList.toggle('talk', i === k)); await Sound.item(opts[k]); if (n !== turn || !ctx.live()) return false; els[k].classList.remove('talk'); return true; };
  const quiet = () => { els.forEach(e => e.classList.remove('talk')); return ++turn; };
  const question = () => { quiet(); return ask ? Sound.item(ask) : Sound.english(t.say); };
  const all = async () => { let n = quiet(); const go = async p => { await p; return n === turn && ctx.live(); };
    if (!await go(Sound.english(t.say)) || (ask && !await go(Sound.item(ask))) || (help && !await go(Sound.english('Listen. Tap the one you would say, then tap the tick.')))) return;
    for (const k of els.keys()) { if (els[k].disabled) continue; if (!await go(wait(300)) || !await say(k)) return; n = turn; } };
  const pick = k => { if (over || els[k].disabled) return; at = k; els.forEach((e, i) => e.setAttribute('aria-pressed', String(i === k))); ok.disabled = false; ok.classList.add('hint'); say(k); };
  const reveal = k => { els[k].replaceChildren(picture(opts[k]), sn(opts[k]), h('span.cap', null, opts[k].english)); els[k].setAttribute('aria-label', opts[k].english); };
  const ok = h('button.go', { disabled: true, 'aria-label': 'Say this one', onclick: async () => {
    if (over || at < 0) return; const k = at; quiet(); reveal(k); ok.classList.remove('hint'); ok.disabled = true;
    if (opts[k] === it) { over = true; els[k].classList.add('right'); els[k].append(bigTick()); if (first) mark(kid(), it.id, true); ctx.star('', true);
      // A grown-up now sees what was asked, and moves on when ready.
      if (isAdult()) { tip.replaceChildren(...(ask ? [h('b', { lang: 'sn' }, ask.shona), ' ' + ask.english] : [])); ok.replaceWith(small('Next', done, '.primary')); return Sound.item(it); }
      await Promise.all([ctx.cheer().then(() => ctx.live() && Sound.item(it)), wait(1800)]); return done(); }
    at = -1; els[k].disabled = true; els[k].setAttribute('aria-pressed', 'false'); els[k].classList.add('no'); if (first) { first = false; mark(kid(), it.id, false); ctx.again({ t: 'talk', id: it.id, n: TALK.indexOf(t) }); saveKid(); } if (++wrongs >= 2) els[opts.indexOf(it)].classList.add('hint');
    const n = turn; await wait(700); if (n === turn && ctx.live()) question(); } }, '✓');
  const els = opts.map((o, k) => h('button.card.ans', { 'aria-label': `Answer ${k + 1}`, 'aria-pressed': 'false', onclick: () => pick(k) }, h('div.art.emoji', { 'aria-hidden': 'true' }, '🔊'), sn(o), h('span.cap', null, String(k + 1))));
  const tip = h('p.cap.asked', null, isAdult() && help ? 'Tap an answer to hear it. Tap ✓ to choose it.' : ''), pic = drawing(t.art), show = ask ? h('button.moment', { 'aria-label': 'Hear the question again', onclick: () => over || question() }, pic, h('span.badge', null, '🔊')) : h('div.moment', null, pic);
  stage.append(h('h1', null, ask ? 'What do you say back?' : 'What do you say?'), h('div.scene', null, show, h('p.cap', null, t.say)), isAdult() ? tip : '', h('div.cards.n3', null, els), h('div.row', null, ok)); ctx.hear(() => over || all()); all();
};
let lastChat = 0;
function runChat() {
  const all = chatsFor(kid()); if (!all.length) return homeScreen(); const l = shuffle(all.filter(x => all.length < 2 || x.n !== lastChat))[0]; lastChat = l.n;
  // Finish by saying two of the answers aloud.
  const steps = talksOf(l.n); runSession([...steps, ...[...new Set(steps.map(s => s.id))].slice(0, 2).map(id => ({ t: 'say', id }))]);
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
  if (await Sound.english('Listen.') !== false && ctx.live()) await play(); go.disabled = false;
};
const startStep = (w, sounds) => (stage, done, ctx) => {
  const right = sounds.find(s => s.vowel === w.vowel);
  askCards(stage, ctx, done, { title: 'What does it start with?', say: 'Listen. Which sound does it start with?', it: w, cards: shuffle([right, ...shuffle(sounds.filter(s => s !== right)).slice(0, 2)]).map(s => ({ right: s === right, pic: picture(s), label: s.shona })),
    onFirst: ok => { mark(kid(), w.id, ok); saveKid(); } });
};
function runSounds() {
  const all = readySounds(), steps = [], S = (t, id, pool, n) => steps.push({ t, ...(id && { id }), ...(pool && { pool: ids(pool) }), ...(n != null && { n }) }); if (all.length < 2) return homeScreen();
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
const brokenBuilds = n => BUILDS.filter(b => !joins(b) && (SEED.find(s => s.id === b.parts[b.parts.length - 1]) || {}).lesson === n).map(b => State.items.find(i => i.id === b.whole).shona);
const readyBuilds = () => BUILDS.filter(b => readyId(b.whole) && b.parts.every(readyId) && joins(b));
const buildsFor = c => readyBuilds().filter(b => c.lessons[readyId(b.whole).lesson]);
const apartStep = w => async (stage, done, ctx) => {
  const go = nextBtn(done); go.disabled = true; let n = 0;
  const say = async (it, el) => { const t = ++n; for (const x of els) x.classList.toggle('right', x === el); await Sound.item(it); if (t !== n || !ctx.live()) return false; el.classList.remove('right'); return true; };
  const its = [...partsOf(w.id), w], els = its.map(it => h('button.card', { 'aria-label': it.english, onclick: () => say(it, els[its.indexOf(it)]) }, picture(it), sn(it), h('span.cap', null, it.english)));
  const last = els.length - 1, play = async () => { for (const i of [last, ...els.keys()]) { if (!await say(its[i], els[i])) return; const t = n; await wait(350); if (t !== n || !ctx.live()) return; } };
  stage.append(h('h1', null, 'Listen'), h('div.eq', null, els.flatMap((e, i) => i ? [h('span.sign', { 'aria-hidden': 'true' }, i === last ? '=' : '+'), e] : [e])), h('div.row', null, go)); ctx.hear(play);
  if (await Sound.english('Listen.') !== false && ctx.live()) await play(); go.disabled = false;
};
// n: how many cards to choose from. With 3, one belongs to a different phrase.
// Two words that mean the same (vangu and yangu) are never offered together, as their cards look alike.
const buildStep = (w, n = 2) => (stage, done, ctx) => {
  const parts = partsOf(w.id), extra = shuffle(readyItems(parts[parts.length - 1].lesson).filter(i => !parts.some(p => p.english === i.english))).slice(0, Math.max(0, n - parts.length)), hear = () => Sound.item(w);
  let at = 0, clean = true, over = false; const slots = parts.map((_, i) => h('div.slot', null, String(i + 1)));
  const opts = shuffle([...parts, ...extra]), els = opts.map(o => { const el = h('button.card', { 'aria-label': o.english, onclick: async () => {
    if (over || el.disabled) return;
    if (o !== parts[at]) { clean = false; el.classList.add('nudge'); els[opts.indexOf(parts[at])].classList.add('hint'); await wait(300); el.classList.remove('nudge'); if (!over && ctx.live()) hear(); return; }
    slots[at].replaceChildren(picture(o), sn(o)); slots[at].classList.add('full'); el.disabled = true; el.classList.add('used'); el.classList.remove('hint');
    if (++at < parts.length) return Sound.item(o);
    over = true; mark(kid(), w.id, clean); if (!clean) ctx.again({ t: 'build', id: w.id, n }); ctx.star('You built it!', true); slots.forEach(s => s.classList.add('done'));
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
  const items = readyItems(l.n), steps = [], S = (t, id, pool, n) => steps.push({ t, ...(id && { id }), ...(pool && { pool: ids(pool) }), ...(n != null && { n }) });
  // A new lesson opens with up to three old words that have waited longest, so a new lesson never means no review.
  const c = kid(), met = LESSONS.filter(x => x !== l && c.lessons[x.n]).flatMap(x => readyItems(x.n)), late = c.lessons[l.n] || met.length < 4 ? [] : shuffle(met.filter(i => c.prog[i.id] && c.prog[i.id].due <= today())).sort((a, b) => c.prog[a.id].due < c.prog[b.id].due ? -1 : c.prog[a.id].due > c.prog[b.id].due ? 1 : 0).slice(0, 3);
  late.forEach(i => S('find', i.id, met));
  items.forEach((it, i) => { S('learn', it.id); // after every two new words, a quick easy check
    if (i % 2 === 1) S('find', items[i - (Math.random() * 2 | 0)].id, items.slice(0, i + 1), Math.min(3, i + 1)); });
  for (const b of readyBuilds().filter(b => (l.apart || []).includes(b.whole))) { S('apart', b.whole); S('build', b.whole, null, 2); }
  const thanks = items.find(i => i.clap); if (thanks) S('clap', thanks.id);
  if (items.some(i => i.who === 'friend') && items.some(i => i.who === 'elder')) shuffle([items.find(i => i.who === 'friend'), items.find(i => i.who === 'elder')]).forEach(i => S('who', i.id));
  if (l.n !== 1) steps.push(...talksOf(l.n)); // the children had finished lesson 1 before chats existed
  // Every word is asked at least once, so they can all be known on the second day.
  const asked = steps.filter(s => s.t === 'find' || s.t === 'who').map(s => s.id), left = shuffle(items.filter(i => !asked.includes(i.id)));
  S('mem', '', items); [...left, ...shuffle(items.filter(i => asked.includes(i.id)))].slice(0, Math.max(3, left.length)).forEach(i => S('find', i.id, items));
  items.filter(sayable).forEach(i => S('say', i.id)); S('chal', '', null, l.n);
  runSession(steps, 'l' + l.n, c => { c.lessons[l.n] = c.lessons[l.n] || today(); });
}
// Daily practice: five words that need it most, and four that have waited longest. Without the second kind,
// new lessons would push the words from the first ones out for weeks.
function runPractice() {
  // A word added to a finished lesson is shown before it is asked, two a day.
  const c = kid(), met = LESSONS.filter(l => c.lessons[l.n]).flatMap(l => readyItems(l.n)), added = met.filter(i => !c.prog[i.id]), pool = met.filter(i => !added.slice(2).includes(i)); if (pool.length < 2) return homeScreen();
  // Words that are holding up the next lesson come before other words that are due.
  const next = nextLesson(c), shut = next && waitingFor(c, next), first = i => shut && i.lesson === shut.last.n && !known(c, i);
  const prog = i => c.prog[i.id] || blankProg(), due = i => !prog(i).due || prog(i).due <= today();
  const rank = i => (due(i) ? (first(i) ? -50 : 0) : 100) + prog(i).box * 5 - Math.min(4, prog(i).recent.filter(x => !x).length);
  const need = shuffle(pool).sort((a, b) => rank(a) - rank(b)), weak = need.slice(0, 5), old = need.slice(5).filter(due).sort((a, b) => prog(a).due < prog(b).due ? -1 : prog(a).due > prog(b).due ? 1 : 0).slice(0, 4);
  const more = [...old, ...need.slice(5).filter(i => !old.includes(i))].slice(0, 4), words = weak.flatMap((w, k) => more[k] ? [w, more[k]] : [w]); // the two kinds take turns
  const steps = [], S = (t, id, pool, n) => steps.push({ t, ...(id && { id }), ...(pool && { pool: ids(pool) }), ...(n != null && { n }) });
  words.filter(i => added.includes(i)).forEach(i => S('learn', i.id));
  words.slice(0, 6).forEach(i => i.who !== 'any' && Math.random() < .4 ? S('who', i.id) : S('find', i.id, pool));
  S('mem', '', words.slice(0, 4)); weak.filter(sayable).slice(0, 3).forEach(i => S('say', i.id)); [...words.slice(6), ...words].slice(0, 3).forEach(i => S('find', i.id, pool));
  // Once a phrase has been built in the game, the least known one is built again in daily practice.
  const built = buildsFor(c).filter(b => b.parts.every(id => c.prog[id])).sort((a, b) => progOf(c, a.whole).box - progOf(c, b.whole).box)[0]; if (built) steps.push({ t: 'build', id: built.whole, n: 3 });
  const chat = shuffle(chatsFor(c).flatMap(l => talksOf(l.n)))[0]; if (chat) steps.push(chat);
  // Once the sounds game has been played, a couple of due vowels join daily practice.
  if (c.lessons[0]) { const all = readySounds(); if (all.length >= 2) shuffle(all).filter(s => { const p = c.prog[s.id]; return !p || !p.due || p.due <= today(); }).slice(0, 2).forEach(s => S('find', s.id, all)); }
  runSession(steps, 'p');
}
function finishScreen(won, got = [], prize) {
  const c = kid(), said = praiseItem(), from = said && { 'x-gogo': 'gogoWave', 'x-sekuru': 'sekuruWave' }[said.id], bits = Array.from({ length: 24 }, (_, i) => h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.5}s` }, [c.ball, '⭐', c.avatar][i % 3]));
  const me = show(h('div.confetti', { 'aria-hidden': 'true' }, bits), h('div.finish' + (prize ? '.packed' : ''), null, from ? h('div.icon.from', null, stickerPic({ e: from })) : h('div.icon', null, c.avatar), h('h1', null, said ? said.shona : 'Well done!'), won ? h('p.won', null, `You won ${won} ${won === 1 ? 'star' : 'stars'}!`) : null, won ? h('div.starrow', { 'aria-hidden': 'true' }, '⭐'.repeat(Math.min(won, 20))) : null, got.length ? h('button.gotit', { onclick: stickerScreen, 'aria-label': 'New stickers' }, got.map(stickerPic), h('b', null, got.length > 1 ? 'New stickers!' : 'New sticker!')) : null, prize && h('button.gotit.prizecard', { onclick: prizeScreen }, h('span', { 'aria-hidden': 'true' }, '🎁'), h('b', null, 'You won: ' + prize.text)), h('button.go', { onclick: homeScreen, 'aria-label': 'Home' }, '🏠')));
  (async () => { await (said ? Sound.item(said) : Sound.english('Well done!')); if (prize && me === screenNo) Sound.english(`You won: ${prize.text}`); })();
}
