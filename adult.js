'use strict';
// The grown-up side: the same phrases and recordings, with the written words, notes, more new phrases at a time
// and saying them from memory. No stickers, challenges or locked lessons.
const isAdult = () => !!(kid() && kid().adult);

// ---- What to show next to a phrase ----
// Tips are for the wording in content.js only. If the parent has reworded a phrase, its tip is left out.
const tipOf = it => { const s = SEED.find(x => x.id === it.id); return s ? (s.shona === it.shona && TIPS[it.id]) || '' : it.note || ''; };
const FOR = { friend: 'To a friend', elder: 'To an elder, or to several people' };
const whenOf = it => it.lesson > 90 || it.lesson === 0 || it.when === FOR[it.who] + '.' ? '' : WHEN[it.id] || it.when; // single words only have notes for the recording parent
const whoChip = it => FOR[it.who] && h('span.chip.' + it.who, null, FOR[it.who]);
const hearBtn = (it, slow) => h('button.hear', { 'aria-label': (slow ? 'Hear it slowly: ' : 'Hear it: ') + it.shona, onclick: () => Sound.item(it, slow ? .65 : 1) }, slow ? '🐢' : '🔊');
const madeOf = it => { const b = readyBuilds().find(x => x.whole === it.id); return b ? b.parts.map(readyId) : null; };
const small = (label, fn, cls = '') => h('button.btn' + cls, { onclick: fn }, label);
let backTo = null; // where to go after saying just one phrase from a list
// One phrase in a list: play, Shona, English. Tap the words for the rest.
function phraseRow(it, back, extra) {
  const more = h('div.more', { hidden: true }), tip = tipOf(it), when = whenOf(it), parts = madeOf(it);
  const btn = h('button.ptxt', { 'aria-expanded': 'false', onclick: () => { const open = more.hidden; if (open && !more.children.length) more.append(...[whoChip(it), when && h('p', null, when), tip && h('p.tip', null, tip), parts && h('p', null, 'Made of ', parts.flatMap((p, k) => [k ? ' + ' : '', h('b', { lang: 'sn' }, p.shona), ` (${p.english})`])), h('div.row.left', null, small('🐢 Slowly', () => Sound.item(it, .65)), small('🎤 Say it', () => { backTo = back; runSession([{ t: 'say', id: it.id }]); }))].filter(Boolean)); more.hidden = !open; btn.setAttribute('aria-expanded', String(open)); } },
    h('b', { lang: 'sn' }, it.role === 'sound' ? `“${it.shona}”` : it.shona), h('span', null, it.english));
  return h('li.phrase', null, hearBtn(it), btn, extra, more);
}

// ---- Home ----
const adultLessons = c => LESSONS.filter(l => begun(c, l) ? readyItems(l.n).length >= 2 : complete(l));
const asksOf = l => readyItems(70 + l.n); // what other people ask, in the little chats
const learntOf = c => adultLessons(c).flatMap(l => [...readyItems(l.n), ...asksOf(l)]).filter(i => c.prog[i.id]);
const dueOf = c => learntOf(c).filter(i => !c.prog[i.id].due || c.prog[i.id].due <= today());
// The lesson to go on with: one left half done, or the first not finished.
const nextFor = c => { const list = adultLessons(c).filter(l => !c.lessons[l.n]); return list.find(l => savedPlan('l' + l.n)) || list[0]; };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const bigBtn = (title, sub, fn, cls = '') => h('button.big' + cls, { onclick: fn }, h('b', null, title), sub && h('span', null, sub));
const adultTop = title => h('header.atop', null, h('button.round', { onclick: homeScreen, 'aria-label': 'Go home' }, '✕'), h('h1', null, title));
function adultHome() {
  backTo = null;
  const c = kid(), list = adultLessons(c), next = nextFor(c), due = learntOf(c).length > 1 ? dueOf(c) : [], some = Math.min(12, due.length), n = weekDays().filter(d => c.days[d]).length, all = State.items.filter(isReady), later = LESSONS.length - list.length, going = next && savedPlan('l' + next.n), chats = list.filter(l => c.lessons[l.n] && talksOf(l.n).length);
  show(h('div.adult', null, h('header.atop', null, h('button.me', { onclick: whoScreen, 'aria-label': `${c.name}. Change player` }, h('span', null, c.avatar), c.name), h('span.days', null, n ? `${plural(n, 'day')} this week` : ''), h('button.lock', { onclick: () => askPin(parentHome), 'aria-label': 'Grown-ups' }, '🔒')),
    !list.length && h('p.info', null, 'The first lesson will be here once its phrases are recorded.'),
    due.length ? bigBtn(`Review ${plural(some, 'phrase')}`, due.length > some ? `${due.length} are waiting. A few a day is fine.` : 'Due today, so you do not forget them', runReview, next ? '.second' : '') : null,
    next ? bigBtn(going ? 'Keep going' : `Lesson ${lessonNo(next)}: ${next.title}`, going ? `Lesson ${lessonNo(next)}: ${next.title}` : plural(readyItems(next.n).length, 'phrase'), () => going ? adultLesson(next) : lessonPage(next)) : null,
    !due.length && !next && learntOf(c).length > 1 ? bigBtn('Practise', later ? 'You are up to date. More lessons are on the way.' : 'You have finished every lesson', runReview) : null,
    h('div.links', null, bigBtn('📖 Phrasebook', plural(all.length, 'phrase and word', 'phrases and words'), bookScreen, '.link'), chats.length ? bigBtn('💬 Little chats', 'Hear it, choose your answer', runAdultChat, '.link') : null,
      learntOf(c).length ? bigBtn('🎤 Say it aloud', 'Record yourself and compare', () => runSession(shuffle(learntOf(c)).slice(0, 6).map(i => ({ t: 'say', id: i.id }))), '.link') : null),
    list.length ? h('h2', null, 'Lessons') : null, h('ul.plain', null, list.map(l => { const its = readyItems(l.n), k = its.filter(i => known(c, i)).length; return h('li', null, h('button.lrow', { onclick: () => lessonPage(l) }, h('span.lno' + (c.lessons[l.n] ? '.ok' : ''), null, c.lessons[l.n] ? '✓' : String(lessonNo(l))), h('b', null, l.title), h('small', null, c.lessons[l.n] ? `${k} of ${its.length} known` : savedPlan('l' + l.n) ? 'Keep going' : plural(its.length, 'phrase')))); })),
    later && list.length ? h('p.quiet', null, `${plural(later, 'more lesson is', 'more lessons are')} waiting to be recorded.`) : null));
  Family.resting(homeScreen);
}
// One lesson at a glance: how it works, then every phrase.
function lessonPage(l) {
  const c = kid(), its = readyItems(l.n), going = savedPlan('l' + l.n);
  show(h('div.adult', null, adultTop(`${lessonNo(l)}. ${l.title}`), HOW[l.n] && h('p.info', null, HOW[l.n]), bigBtn(going ? 'Keep going' : c.lessons[l.n] ? 'Do it again' : 'Start', '', () => adultLesson(l)),
    h('ul.plain', null, [...its, ...asksOf(l)].map(i => phraseRow(i, () => lessonPage(l), known(c, i) && h('span.got', { role: 'img', 'aria-label': 'Known' }, '✓'))))));
}

// ---- Phrasebook ----
const plainText = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
let bookFind = '';
function bookScreen() {
  const groups = [...LESSONS.map(l => ({ title: l.title, its: [l.n, 90 + l.n, 70 + l.n].flatMap(n => readyItems(n)) })), { title: 'Praise', its: [...readyItems(90), ...readyItems(89)] }, { title: 'Vowel sounds', its: readyItems(0) }].filter(g => g.its.length);
  const out = h('div'), box = h('input', { type: 'search', value: bookFind, placeholder: 'Search Shona or English', 'aria-label': 'Search', autocomplete: 'off', autocapitalize: 'off', oninput: () => { bookFind = box.value; draw(); } });
  const draw = () => { const want = plainText(bookFind).split(' ').filter(Boolean), hit = i => { const t = plainText(`${i.shona} ${i.english} ${whenOf(i)}`); return want.every(w => t.includes(w)); }, found = groups.map(g => ({ ...g, its: g.its.filter(hit) })).filter(g => g.its.length);
    out.replaceChildren(...(found.length ? found.flatMap(g => [h('h2', null, g.title), h('ul.plain', null, g.its.map(i => phraseRow(i, bookScreen)))]) : [h('p.info', null, groups.length ? 'Nothing found. Try another word.' : 'Phrases will be here once they are recorded.')])); };
  draw(); show(h('div.adult', null, adultTop('Phrasebook'), h('div.find', null, box), out));
}

// ---- Lessons and review, as steps like the children's ----
const S2 = (t, it, pool) => ({ t, id: it.id, ...(pool && { pool: ids(pool) }) });
function adultLesson(l) {
  const c = kid(), its = readyItems(l.n), steps = [], pool = [...its, ...shuffle(learntOf(c).filter(i => i.lesson !== l.n)).slice(0, 4)];
  for (let k = 0; k < its.length; k += 3) { const three = its.slice(k, k + 3); three.forEach(i => steps.push(S2('meet', i))); shuffle(three).forEach(i => steps.push(S2('mean', i, pool))); }
  const pair = ['friend', 'elder'].map(w => its.find(i => i.who === w)); if (pair[0] && pair[1]) steps.push(...shuffle(pair).map(i => S2('who', i)));
  steps.push(...shuffle(its).map(i => S2('how', i)), ...asksOf(l).flatMap(i => [S2('meet', i), S2('mean', i, [i, ...its])]), ...talksOf(l.n), ...shuffle(its).slice(0, 2).map(i => S2('say', i)));
  runSession(steps, 'l' + l.n, x => { x.lessons[l.n] = x.lessons[l.n] || today(); });
}
// Up to twelve phrases, the least known first. New ones are tested by ear, better known ones from memory.
function runReview() {
  const c = kid(), all = learntOf(c), box = i => c.prog[i.id].box, due = dueOf(c); if (all.length < 2) return homeScreen();
  const its = shuffle(due.length ? due : all).sort((a, b) => box(a) - box(b)).slice(0, due.length ? 12 : 8), chat = shuffle(adultLessons(c).filter(l => c.lessons[l.n]).flatMap(l => talksOf(l.n)))[0];
  runSession([...shuffle(its).map(i => box(i) < 2 && all.length > 3 ? S2('mean', i, all) : S2('how', i)), ...(chat ? [chat] : []), S2('say', its[0])], 'p');
}
function runAdultChat() { const all = shuffle(LESSONS.filter(l => kid().lessons[l.n]).flatMap(l => talksOf(l.n))); all.length ? runSession(all.slice(0, 5)) : homeScreen(); }

// Meet a phrase: hear it, read it, see when to use it.
const meetStep = it => (stage, done, ctx) => {
  const parts = madeOf(it), tip = tipOf(it), back = readyId(ANSWER_BACK[it.id]), hear = () => Sound.item(it), got = kid().prog[it.id];
  stage.append(h('div.meet', null, h('div.mpic', null, picture(it)), h('p.shona', { lang: 'sn' }, it.shona), h('p.eng', null, it.english), h('div.row', null, small('🔊 Listen', hear), small('🐢 Slowly', () => Sound.item(it, .65))), whoChip(it), whenOf(it) && h('p', null, whenOf(it)), tip && h('p.tip', null, tip), back && small('🔊 ' + back.shona, () => Sound.item(back)),
    parts && h('div.made', null, parts.flatMap((p, k) => [k ? h('span', null, '+') : null, h('button.btn', { onclick: () => Sound.item(p) }, h('span', null, '🔊 ', h('b', { lang: 'sn' }, p.shona)), h('small', null, p.english))]))),
    h('div.foot', null, !got && small('I know this', () => { const p = progOf(kid(), it.id); p.knew = 1; p.box = 3; p.due = plusDays(GAP_DAYS[3]); p.ok++; ctx.drop(it.id); saveKid(); done(); }), small('Next', done, '.primary')));
  ctx.hear(hear); hear();
};
// Hear it, pick the English. The written Shona comes with the answer.
const meanStep = (it, pool) => (stage, done, ctx) => {
  let over = false, first = true; const hear = () => Sound.item(it), others = shuffle(pool.filter((x, k) => x.english !== it.english && !twins(x, it) && pool.findIndex(y => y.english === x.english) === k)).slice(0, 3), word = h('p.shona', { lang: 'sn', hidden: true }, it.shona);
  const next = small('Next', done, '.primary'); next.disabled = true;
  const els = shuffle([it, ...others]).map(o => { const b = h('button.opt', { onclick: () => {
    if (over || b.disabled) return; const ok = o.id === it.id; if (first) { first = false; mark(kid(), it.id, ok); if (!ok) ctx.again(S2('mean', it, pool)); if (ok) ctx.star('', true); saveKid(); }
    if (ok) { over = true; b.classList.add('ok'); b.append(' ✓'); word.hidden = false; next.disabled = false; els.forEach(e => { e.disabled = e !== b; }); hear(); } else { b.classList.add('no'); b.disabled = true; hear(); } } }, o.english); return b; });
  stage.append(h('h1', null, 'What does it mean?'), h('button.earbtn', { 'aria-label': 'Hear it again', onclick: hear }, '🔊'), word, h('div.opts', null, els), h('div.foot', null, small('🐢 Slowly', () => Sound.item(it, .65)), next)); ctx.hear(hear); hear();
};
// See the English, say it from memory, then check.
const howStep = it => (stage, done, ctx) => {
  const hear = () => Sound.item(it), ans = h('div.answer', { hidden: true }, h('p.shona', { lang: 'sn' }, it.shona), h('div.row', null, small('🔊 Listen', hear), small('🐢 Slowly', () => Sound.item(it, .65))));
  const rate = ok => () => { mark(kid(), it.id, ok); if (ok) ctx.star('', true); else ctx.again(S2('how', it)); saveKid(); done(); };
  const foot = h('div.foot', null, small('Show me', () => { ans.hidden = false; foot.replaceChildren(small('Not yet', rate(false)), small('I had it', rate(true), '.primary')); ctx.hear(hear); hear(); }, '.primary'));
  stage.append(...[h('h1', null, 'How do you say it?'), h('p.eng.ask', null, it.english), whoChip(it), whenOf(it) && h('p', null, whenOf(it)), h('p.quiet', null, 'Say it out loud, then check.'), ans, foot].filter(Boolean));
};
// The end of any grown-up session.
function adultDone(won, key) {
  if (backTo) { const f = backTo; backTo = null; return f(); }
  const c = kid(), next = nextFor(c), more = key === 'p' ? dueOf(c).length : 0, hard = learntOf(c).filter(i => (c.prog[i.id].recent || []).slice(-1)[0] === 0);
  show(h('div.adult', null, adultTop('Well done!'), h('p.info', null, won ? `${plural(won, 'right answer')} today. ` : '', key && key[0] === 'l' ? 'These phrases come back tomorrow, then less and less often as you get them right.' : more > 1 ? `${more} more are waiting. That is enough for today, or carry on if you like.` : 'Come back tomorrow for a short review.'),
    hard.length ? [h('h2', null, 'Worth another listen'), h('ul.plain', null, hard.slice(0, 6).map(i => phraseRow(i)))] : null, bigBtn('Done', '', homeScreen), more > 1 ? bigBtn(`Do ${Math.min(12, more)} more`, '', runReview, '.second') : null, next && key ? bigBtn(`Next: ${next.title}`, plural(readyItems(next.n).length, 'phrase'), () => lessonPage(next), '.second') : null));
}
