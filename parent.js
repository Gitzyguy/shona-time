'use strict';
const AVATARS = ['🐶', '🦁', '🐘', '🦒', '🦓', '🐆', '🐒', '🦉', '🐢', '🎨', '🦋'], // What rolls along the top of a lesson, and where it is going.
  MOVERS = { '⚽': '🥅', '🏀': '🥅', '🏈': '🏆', '🎾': '🏆', '🏐': '🏆', '⚾': '🧢', '🏊': '🏁', '🚲': '🏁', '🏎️': '🏁', '🚀': '🌙', '🐝': '🌻', '🦋': '🌸', '🐇': '🥕', '🐒': '🍌', '🦄': '🌈', '🧁': '🎂' }, BALLS = Object.keys(MOVERS), FACES_LEFT = ['🏊', '🚲', '🏎️', '🐝', '🐇', '🐒', '🦄'],
  LOOKS = [['boy', 'The boy, number 34'], ['girl', 'The girl, number 5']], GROWN = ['🌻', '🌺', '🦋', '🌍', '📖', '🎧', '☕', '🌙'];
let tab = 'words';
function askPin(then) {
  if (!State.cfg.pin) return setPin(then);
  const inp = h('input.pin', { type: 'password', inputmode: 'numeric', maxlength: 4, autocomplete: 'off', 'aria-label': 'PIN' }), msg = h('p.err', { role: 'status' });
  inp.oninput = () => { if (inp.value.length === 4) { if (inp.value === State.cfg.pin) { closeSheet(); then(); } else { inp.value = ''; msg.textContent = 'That is not the PIN.'; } } };
  sheet('Grown-ups: enter your PIN', [inp, msg, h('div.row', null, h('button.btn', { onclick: () => closeSheet() }, 'Cancel'), h('button.btn', { onclick: () => {
    const a = h('input', { type: 'text', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Answer' });
    sheet('Forgot PIN', [h('p', null, 'What is the Shona word for Thursday?'), a, h('div.row', null, h('button.btn', { onclick: () => closeSheet() }, 'Cancel'), h('button.btn.primary', { onclick: () => a.value.trim().toLowerCase() === 'china' ? setPin(then) : toast('Not quite.') }, 'Check'))]); } }, 'Forgot PIN'))]);
}
function setPin(then) {
  const inp = h('input.pin', { type: 'text', inputmode: 'numeric', maxlength: 4, autocomplete: 'off', 'aria-label': 'New PIN' });
  sheet('Choose a 4 digit PIN', [h('p', null, 'This keeps children out of the grown-ups area. Do not reuse a bank or phone PIN.'), inp, h('div.row', null, h('button.btn', { onclick: () => closeSheet() }, 'Cancel'), h('button.btn.primary', { onclick: () => /^\d{4}$/.test(inp.value) ? guard(async () => { await Store.cfg('pin', inp.value); closeSheet(); then(); }) : toast('Please type 4 digits.') }, 'Save PIN'))]);
}
function welcomeScreen() { show(h('div.empty', null, drawing('mhoroi'), h('h1', null, 'Shona Time'), h('p', null, 'Grown-ups: set up the app and record your voice first.'), h('button.btn.primary', { onclick: () => askPin(parentHome) }, 'Set up'))); }

function parentHome() {
  const tabs = { words: ['Words', wordsTab], kids: ['Children', kidsTab], backup: ['Backup', backupTab], settings: ['Settings', settingsTab] };
  show(h('div.parent', null, h('header.ptop', null, h('h1', null, 'Grown-ups'), h('button.btn', { onclick: () => State.children.length ? whoScreen() : welcomeScreen() }, 'Close')),
    h('nav.tabs', null, Object.entries(tabs).map(([k, [t]]) => h('button', { 'aria-current': k === tab ? 'page' : null, onclick: () => { tab = k; parentHome(); } }, t))), tabs[tab][1]()));
}
const refresh = () => { const y = scrollY; parentHome(); scrollTo(0, y); };

// The main phrases open a lesson. The extras, Build it pieces and chat questions, only add games and practice.
const mainOf = l => State.items.filter(i => i.lesson === l.n), extrasOf = l => State.items.filter(i => i.lesson === 90 + l.n || i.lesson === 70 + l.n);
const unready = its => its.filter(i => !isReady(i));
// What is left to do for these words: "3 to record, 2 to tick as Checked".
const leftFor = its => [[i => !i.hasAudio, 'to record'], [i => i.hasAudio && !i.checked, 'to tick as Checked'], [i => !hasPicture(i), 'without a picture']].map(([f, t]) => [its.filter(f).length, t]).filter(x => x[0]).map(x => x.join(' ')).join(', ') || 'two or more are needed';
// A yellow warning only where the parent has something to decide, or to watch for while recording.
const asks = i => ASK.has(i.id) && !i.checked;
const noteOf = i => i.note ? h('small' + (asks(i) ? '.note' : ''), null, (asks(i) ? '⚠️ ' : 'Note: ') + i.note) : null;
// Two ways to record whatever is missing from a list. lead: the one main button at the top of the page.
function recBtns(its, title, lead) {
  if (Family.following()) return []; const ids = its.filter(i => !i.hasAudio).map(i => i.id), n = ids.length, cls = 'button.btn' + (lead ? '.primary' : ''); if (!n) return [];
  if (n === 1) return [h(cls, { onclick: () => recordQueue(ids) }, `🎤 Record ${lead || 'it'} (1)`)];
  return [h(cls, { onclick: () => batchScreen(title, ids) }, `🎙️ Record ${lead || 'all'} in one go (${n})`), h('button.btn', { onclick: () => recordQueue(ids) }, '🎤 One at a time')];
}
function tickBtn(its) {
  if (Family.following()) return null; const left = its.filter(i => i.hasAudio && !i.checked), tick = left.filter(i => !i.unheard), not = left.filter(i => i.unheard);
  return [not.length ? h('button.btn', { onclick: () => hearAll(not) }, `▶ Hear ${not.length} not played yet`) : null, tick.length ? h('button.btn', { onclick: () => confirmSheet(`Tick ${tick.length} as Checked?`, 'Do this once you are happy with the Shona, the English and your recording for: ' + tick.map(i => i.shona).join(', ') + '.', 'Tick them', async () => { for (const i of tick) await Store.saveItem({ ...itemById(i.id), checked: true }); refresh(); }) }, `✓ Tick all recorded (${tick.length})`) : null].filter(Boolean);
}
// Saved from one long recording without being played, so it cannot be ticked until someone has heard it.
const heardIt = id => { const { unheard, ...it } = itemById(id); return unheard ? guard(() => Store.saveItem(it)) : null; };
async function hearAll(its) { const me = screenNo; for (const i of its) { toast(`This should say: ${i.shona} (${i.english})`); if (!await Sound.item(i) || me !== screenNo) break; await heardIt(i.id); await wait(500); if (me !== screenNo) return; } if (me === screenNo) refresh(); }
let openParts = null;
const fold = (key, cls, head, ...kids) => h('details.' + cls, { open: openParts.has(key), 'data-n': String(key), ontoggle: e => { e.currentTarget.open ? openParts.add(key) : openParts.delete(key); } }, h('summary', null, head), ...kids);
const count = (text, ok) => h('span.count' + (ok ? '.ok' : ''), null, text);
function wordsTab() {
  const done = LESSONS.filter(complete).length, next = LESSONS.find(l => !complete(l)), core = unready(LESSONS.flatMap(mainOf)).length, more = unready(LESSONS.flatMap(extrasOf)).length, name = l => `Lesson ${lessonNo(l)}`;
  // The first unfinished lesson starts open.
  if (!openParts) { const f = next || LESSONS.find(l => unready(extrasOf(l)).length); openParts = new Set(f ? [f.n] : []); }
  const out = [Family.sending() && sendBar(), Family.following() && h('p.note', null, 'This device follows the one you record on, so words are changed there, not here.'), stuckNote(), h('div.status', null, h('p', null, h('b', null, `${done} of ${LESSONS.length} lessons ${done === 1 ? 'is' : 'are'} ready for the children.`)),
    h('p', null, next ? `Next: ${name(next)}, ${next.title}. Its main phrases: ${leftFor(mainOf(next))}.` : 'Every lesson can be played.'),
    core + more ? h('p', null, h('small', null, `Left in all: ${core} main phrases and ${more} extras. The extras can wait, they only add games and practice.`)) : null,
    h('p', null, h('small', null, 'A phrase shows only when it has a picture, your recording and a Checked tick.')))];
  if (!State.children.length) out.push(h('button.btn.primary', { onclick: () => { tab = 'kids'; parentHome(); } }, 'Next: add the children'));
  out.push(h('div.row.left', null, next && recBtns(mainOf(next), `${name(next)}: ${next.title}`, name(next)), next && !mainOf(next).some(i => !i.hasAudio) && tickBtn(mainOf(next)), !Family.following() && h('button.btn', { onclick: () => editScreen(null) }, '＋ Add a word')));
  // One folding section for each lesson: its main phrases, then the extras folded inside.
  for (const l of LESSONS) {
    const main = mainOf(l), extra = extrasOf(l), left = unready(extra).length, ok = main.filter(isReady).length, pieces = PIECES.find(p => p.n === 90 + l.n), chat = CHATS.find(p => p.n === 70 + l.n), of = p => extra.filter(i => i.lesson === p.n), title = `${name(l)}: ${l.title}`;
    out.push(fold(l.n, 'part', [h('h2', null, title), complete(l) ? count('✓ ready', true) : count(`${ok} of ${main.length} ready`)],
      h('div.row.left', null, recBtns(main, title), tickBtn([...main, ...extra])), h('div.list', null, main.map(wordRow)),
      extra.length ? fold('x' + l.n, 'extra', [h('h3', null, 'Extras'), left ? count(`${extra.length - left} of ${extra.length} ready`) : count('✓ ready', true)], h('p', null, 'The lesson opens without these. They add games and practice.'),
        pieces && of(pieces).length ? [h('h3', null, pieces.title), h('p', null, 'Record these the way you would say each word on its own. They are for the Build it game.', brokenBuilds(pieces.n).map(t => h('small.note', null, `⚠️ The pieces no longer match "${t}", so that one is hidden from the children.`))), h('div.row.left', null, recBtns(of(pieces), `${title}, the pieces`)), h('div.list', null, of(pieces).map(wordRow))] : null,
        chat && of(chat).length ? [h('h3', null, chat.title), h('p', null, 'The children hear these questions and pick an answer. They do not have to say them. Another grown-up could record them, so it sounds like a real chat.'), h('div.row.left', null, recBtns(of(chat), `${title}, the chat`)), h('div.list', null, of(chat).map(wordRow))] : null) : null));
  }
  const said = VOICES.flatMap(v => v.ids).map(itemById).filter(Boolean);
  if (said.length && !Family.following()) out.push(fold('voices', 'part', [h('h2', null, 'Lines for Gogo and Sekuru'), count(`${said.filter(i => i.hasAudio).length} of ${said.length} recorded`)], h('p', null, 'Ask each of them for one voice note: their lines in this order, with a pause after each one. Save it on this device, then load it here.'),
    VOICES.map(v => { const its = v.ids.map(itemById).filter(Boolean); return its.length ? h('div.voicelist', null, h('h3', null, v.who), h('ol.lines', null, its.map(lineRow)), h('div.row.left', null, h('button.btn', { onclick: () => batchScreen(`${v.who}'s lines`, its.map(i => i.id)) }, `🎙️ Load or record ${v.who}'s lines`), h('button.btn', { onclick: () => sendLines(v.who, its) }, `📨 Send ${v.who} the list`))) : null; })));
  for (const l of [SOUNDS, PRAISE, ELDER_PRAISE]) { const all = mainOf(l), ok = all.filter(isReady).length; out.push(fold(l.n, 'part', [h('h2', null, l.title), ok === all.length ? count('✓ ready', true) : count(`${ok} of ${all.length} ready`)], h('div.row.left', null, recBtns(all, l.title), tickBtn(all)), h('div.list', null, all.map(wordRow)))); }
  return h('section', null, out);
}
// The lines as a plain message, without the notes for the recording parent.
async function sendLines(who, its) {
  const text = [`Shona lines for ${who}. Please record them in one voice note, in this order. Wait two seconds after each one.`, '', ...its.map((i, k) => `${k + 1}. ${i.shona} (${i.english.replace(/ \(.* says\)$/, '')})`)].join('\n');
  if (navigator.share) try { return await navigator.share({ text }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into a message.'); } catch { sheet(`Lines for ${who}`, [h('p', null, 'Copy this into a message.'), h('textarea', { value: text, rows: 10, readonly: true }), h('div.row', null, h('button.btn', { onclick: () => closeSheet() }, 'Close'))]); }
}
function wordRow(it) {
  if (Family.following()) return h('article.word', null, h('div.thumb', null, picture(it)), h('div.txt', null, h('b', { lang: 'sn' }, it.shona), h('span', null, it.english), h('small', null, it.when)), h('div.acts', null, it.hasAudio && h('button.btn', { onclick: () => Sound.item(it), 'aria-label': `Play ${it.shona}` }, '▶'), h('small', null, isReady(it) ? '✓ ready' : 'not ready yet')));
  return h('article.word', null, h('div.thumb', null, picture(it)), h('div.txt', null, h('b', { lang: 'sn' }, it.shona), h('span', null, it.english), h('small', null, it.when), noteOf(it), it.unheard && h('small.note', null, 'Not played yet. Play it before you tick it.')),
    h('div.acts', null, it.hasAudio && h('button.btn', { onclick: async () => { const me = screenNo; if (await Sound.item(it) && it.unheard && me === screenNo) { await heardIt(it.id); refresh(); } }, 'aria-label': `Play ${it.shona}` }, '▶'), h('button.btn' + (it.hasAudio ? '' : '.primary'), { onclick: () => recordSheet(it.id, refresh) }, it.hasAudio ? '🎤 Redo' : '🎤 Record'), h('button.btn', { onclick: () => editScreen(it.id) }, 'Edit'),
      h('label.check', null, h('input', { type: 'checkbox', checked: it.checked, onchange: e => { const v = e.target.checked; if (v && it.unheard) { e.target.checked = false; return toast('Please play it first.'); } guard(() => Store.saveItem({ ...it, checked: v })).then(refresh); } }), 'Checked')));
}
const lineRow = (it, k) => h('li.line', null, h('span.lineno', null, String(k + 1)), h('div.txt', null, h('b', { lang: 'sn' }, it.shona), h('span', null, it.english), noteOf(it), it.hasAudio && h('small', null, 'Recorded already. A new recording replaces it.')));

// ---- A whole list in one go: read the lines with a pause after each, or load one long voice note.
// The app cuts it at the pauses. Nothing is saved until the parent has checked it. ----
function batchScreen(title, ids) {
  const its = ids.map(itemById).filter(Boolean); let state = 'idle', from = 0, clock = 0, lock = null;
  const live = () => me === screenNo, awake = async on => { try { if (on) lock = await navigator.wakeLock.request('screen'); else if (lock) { const l = lock; lock = null; await l.release(); } } catch {} }; // an old tablet may sleep in the middle otherwise
  const mic = h('button.mic', { 'aria-label': 'Record', onclick: () => state === 'rec' ? finish() : state === 'idle' ? begin() : 0 }, '🎤'), msg = h('p', { role: 'status' }, 'Tap to start. Tap again after the last line.');
  const file = chooser(AUDIO, f => { if (live() && state === 'idle') cut(async () => f); }), load = h('button.btn', { onclick: () => state === 'idle' && file.open() }, '📁 Load a voice note');
  const set = s => { state = s; mic.classList.toggle('rec', s === 'rec'); mic.textContent = s === 'rec' ? '⏹' : s === 'wait' ? '…' : '🎤'; mic.setAttribute('aria-label', s === 'rec' ? 'Stop' : 'Record'); load.disabled = s !== 'idle'; };
  const tick = () => { if (!live()) return clearInterval(clock); const t = (Date.now() - from) / 1000 | 0; msg.textContent = `Recording ${t / 60 | 0}:${String(t % 60).padStart(2, '0')}. Pause after each line.`; };
  async function begin() { set('wait'); try { await Sound.start(300000, finish); if (!live()) return; set('rec'); awake(true); from = Date.now(); tick(); clock = setInterval(tick, 500); } catch (e) { if (live()) { set('idle'); msg.textContent = micMessage(e); } } }
  function finish() { if (state !== 'rec') return; clearInterval(clock); awake(false); cut(() => Sound.finishRec(true)); }
  async function cut(get) { set('wait'); msg.textContent = 'Finding the lines…'; try { const b = await get(); if (!b) return; const got = await Sound.split(b, its.length); if (live()) checkScreen(title, its, got); } catch (e) { if (live()) { set('idle'); msg.textContent = e.message === 'silent' ? 'I could not pick out any lines. Try again, a little closer or somewhere quieter.' : micMessage(e); } } }
  const leave = () => { awake(false); parentHome(); };
  const me = show(h('div.parent', null, h('header.ptop', null, h('h1', null, 'Record in one go'), h('button.btn', { onclick: () => state === 'rec' ? confirmSheet('Throw this recording away?', 'It has not been saved.', 'Throw it away', leave) : leave() }, 'Back')),
    h('section', null, h('h2', null, title), h('p', null, 'Read the lines below in order, and ', h('b', null, 'pause for two seconds after each one'), '. If you slip, pause and say that line again. The app cuts the recording into lines, then you check them.'),
      h('ol.lines', null, its.map(lineRow)), h('div.bar', null, mic, h('div.grow', null, msg, load), file.input))));
}
// Each line beside the sound the app matched to it. One wrong cut would teach the wrong word, so ticking waits until every line has been heard.
function checkScreen(title, its, take) {
  // flow: the sounds in the order they were said. own: lines recorded again on their own.
  let flow = take.parts.map(p => ({ parts: [p] })), own = {}, past = [], fix = -1, turn = 0, busy = false, rows = []; const heard = {}, urls = [], n = its.length, found = flow.length;
  const at = k => own[k] || flow[k] || null, ok = k => !!at(k) && heard[k] === at(k), blob = c => c.blob || (c.blob = Sound.clip(take.x, c.parts)), url = c => { if (!c.url) urls.push(c.url = URL.createObjectURL(blob(c))); return c.url; };
  const list = h('ol.lines'), msg = h('p', { role: 'status' }), undo = h('button.btn', { onclick: () => { ({ flow, own } = past.pop()); fix = -1; hush(); draw(); } }, '↩ Undo'), all = h('button.btn.primary', { onclick: () => playAll() }, '▶ Play all'), tick = h('button.btn.primary', { onclick: () => save(true) }, '✓ Save and tick'), later = h('button.btn', { onclick: () => save(false) }, 'Save, tick later');
  const hush = () => { turn++; Sound.stop(); rows.forEach(r => r.classList.remove('now')); };
  const foot = () => { const have = its.filter((_, k) => at(k)).length, todo = its.filter((_, k) => at(k) && !ok(k)).length, extra = flow.slice(n).filter(Boolean).length;
    msg.textContent = [todo ? `${todo} still to hear.` : have ? 'All heard.' : '', have < n ? `${n - have} without a sound.` : '', extra && !todo ? `${extra} extra at the end, not used.` : ''].filter(Boolean).join(' '); tick.disabled = !have || !!todo; later.disabled = !have; undo.hidden = !past.length; all.textContent = todo && todo < have ? '▶ Play the rest' : '▶ Play all'; all.classList.toggle('primary', !!todo); };
  const play = async k => { hush(); const t = turn, c = at(k); if (!c) return false; rows[k].classList.add('now'); rows[k].scrollIntoView({ block: 'center' }); const done = await Sound.playUrl(url(c)); if (t !== turn || !live()) return false; rows[k].classList.remove('now'); if (done) { heard[k] = c; rows[k].classList.add('heard'); rows[k].querySelector('.lineno').textContent = '✓'; foot(); } return done; };
  const playAll = async () => { for (let k = Math.max(0, its.findIndex((_, i) => at(i) && !ok(i))); k < n; k++) { if (!at(k)) continue; if (!await play(k)) return; const t = turn; await wait(400); if (t !== turn || !live()) return; } };
  const change = (k, fn) => { past.push({ flow, own }); flow = [...flow]; own = { ...own }; fn(); fix = -1; hush(); draw(); play(k); };
  const again = k => { hush(); recordSheet(its[k].id, () => {}, '', b => change(k, () => { own[k] = { blob: b }; })); };
  const draw = () => { rows = its.map((it, k) => h('li.line' + (ok(k) ? '.heard' : ''), null, h('span.lineno', null, ok(k) ? '✓' : String(k + 1)), h('div.txt', null, h('b', { lang: 'sn' }, it.shona), h('span', null, it.english), asks(it) && noteOf(it)),
      at(k) ? h('button.btn', { onclick: () => play(k), 'aria-label': `Play ${it.shona}` }, '▶') : h('button.btn.primary', { onclick: () => again(k) }, '🎤 Say it'), h('button.btn', { 'aria-expanded': String(fix === k), onclick: () => { fix = fix === k ? -1 : k; hush(); draw(); if (fix === k) rows[k].scrollIntoView({ block: 'nearest' }); } }, 'Wrong?'),
      fix === k && h('div.fix', null, !own[k] && flow[k] && h('button.btn', { onclick: () => change(k, () => flow.splice(k, 1)) }, 'Extra sound, take it out'), !own[k] && flow[k] && h('button.btn', { onclick: () => change(k, () => flow.splice(k, 0, null)) }, 'This line was missed out'),
        !own[k] && flow[k] && flow[k + 1] && h('button.btn', { onclick: () => change(k, () => flow.splice(k, 2, { parts: [...flow[k].parts, ...flow[k + 1].parts] })) }, 'Cut short, add the next sound'), h('button.btn', { onclick: () => again(k) }, '🎤 Say this line again'))));
    list.replaceChildren(...rows); foot(); };
  const done = () => { urls.forEach(u => URL.revokeObjectURL(u)); };
  const save = yes => busy || guard(async () => { busy = true; hush(); let c = 0; try { for (let k = 0; k < n; k++) { const it = itemById(its[k].id); if (!at(k) || !it) continue; const heardK = ok(k); await Store.saveItem({ ...await Store.setMedia(it, 'a', blob(at(k))), checked: yes, ...(heardK ? {} : { unheard: true }) }); c++; } } finally { busy = false; } done(); openParts = null; parentHome(); toast(`${c} saved${yes ? ' and ticked' : '. Tick them once you have checked them'}.`); });
  const live = () => me === screenNo, me = show(h('div.parent', null, h('header.ptop', null, h('h1', null, 'Check each line'), h('button.btn', { onclick: () => confirmSheet('Leave without saving?', 'This recording will be thrown away.', 'Leave', () => { done(); batchScreen(title, its.map(i => i.id)); }) }, 'Back')),
    h('section', null, h('h2', null, title), h('p.status', null, h('b', null, `I heard ${found} ${found === 1 ? 'sound' : 'sounds'} for ${n} lines. `), found === n ? 'Play them all. The number can match even when one is wrong, such as a cough and a missed line.' : found > n ? 'Something was said twice, or there was a noise. Play them all, and at the first wrong one tap Wrong?' : 'A line may be missing, or two ran together. Play them all, and at the first wrong one tap Wrong?'),
      list, h('div.bar', null, msg, undo, all, h('div.row.left', null, tick, later)))));
  draw();
}
const itemById = id => State.items.find(i => i.id === id);
function recordQueue(ids) { const step = n => n < ids.length ? recordSheet(ids[n], () => step(n + 1), `${n + 1} of ${ids.length}`) : (toast('All recorded.'), refresh()); step(0); }
// keep: takes the recording instead of saving it.
function recordSheet(id, after, count, keep) {
  const it = itemById(id); let blob = null, url = null, state = 'idle', moving = false;
  const alive = () => document.contains(big);
  const big = h('button.mic', { 'aria-label': 'Record', onclick: () => state === 'rec' ? finish() : state === 'idle' ? begin() : 0 }, '🎤'), msg = h('p', { role: 'status' }, 'Tap to record. Tap again to stop.');
  const play = h('button.btn', { disabled: true, onclick: () => state === 'idle' && Sound.playUrl(url) }, '▶ Play'), lift = h('button.btn', { disabled: !it.hasAudio, onclick: liftIt }, '🔊 Make the start louder'), use = h('button.btn.primary', { disabled: true, onclick: async () => {
    if (state !== 'idle') return; use.disabled = true; if (keep) { moving = true; closeSheet(); return keep(blob); } const r = await guard(() => Store.setMedia(itemById(id), 'a', blob)); if (r) { moving = true; closeSheet(); after(); } else use.disabled = false; } }, 'Use this');
  const set = s => { state = s; big.classList.toggle('rec', s === 'rec'); big.textContent = s === 'rec' ? '⏹' : s === 'wait' ? '…' : '🎤'; big.setAttribute('aria-label', s === 'rec' ? 'Stop' : 'Record'); play.disabled = use.disabled = !blob || s !== 'idle'; lift.disabled = s !== 'idle' || !(blob || it.hasAudio); };
  const file = chooser(AUDIO, async x => { if (!alive() || state !== 'idle') return; set('wait'); msg.textContent = 'Opening…'; try { const b = await Sound.fromFile(x); if (alive()) take(b); } catch (e) { if (alive()) { set('idle'); msg.textContent = e.message === 'silent' ? 'That file sounds empty.' : micMessage(e); } } });
  function take(b) { blob = b; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); set('idle'); msg.textContent = 'Happy with it? If not, just record again.'; Sound.playUrl(url); }
  // For a recording that fades in. Works on the new one, or on the one already saved. Nothing is saved until "Use this".
  async function liftIt() { if (state !== 'idle') return; set('wait'); try { const r = await Sound.lift(blob || await Store.blob('a:' + id)); if (!alive()) return; if (r) { take(r); msg.textContent = 'The start is louder now. Tap "Use this" to keep it.'; } else { set('idle'); msg.textContent = 'The start is already as loud as the rest.'; } } catch (e) { if (alive()) { set('idle'); msg.textContent = 'That did not work. Please record it again.'; } } }
  async function begin() { set('wait'); try { await Sound.start(15000, finish); if (!alive()) return; set('rec'); msg.textContent = 'Recording…'; } catch (e) { if (alive()) { set('idle'); msg.textContent = micMessage(e); } } }
  async function finish() { if (state !== 'rec') return; set('wait'); try { const b = await Sound.finishRec(); if (!b || !alive()) return; take(b); } catch (e) { if (alive()) { set('idle'); msg.textContent = micMessage(e); } } }
  sheet((count ? count + ': ' : '') + 'Record your voice', [h('p.shona', { lang: 'sn' }, it.shona), h('p', null, it.english), it.when && h('small', null, it.when), noteOf(it), big, msg, h('div.row', null, play, use), h('div.row', null, lift), file.input, h('div.row', null, h('button.btn', { onclick: () => state === 'idle' && file.open() }, '📁 Upload audio'), count && h('button.btn', { onclick: () => { moving = true; closeSheet(); after(); } }, 'Skip'), h('button.btn', { onclick: () => { closeSheet(); } }, 'Close'))],
    () => { Sound.stop(); Sound.cancel(); if (url) URL.revokeObjectURL(url); if (count && !moving) setTimeout(refresh); });
}
function editScreen(id) {
  const it = id ? itemById(id) : { id: 'w-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), lesson: 1, order: 1 + Math.max(0, ...State.items.map(i => i.order)), shona: '', english: '', when: '', note: '', who: 'any', art: '', emoji: '', checked: false, hasAudio: false, hasPhoto: false };
  const f = {}, pickLesson = id ? null : h('select', null, LESSONS.map(l => h('option', { value: String(l.n) }, `Lesson ${lessonNo(l)}: ${l.title}`))), field = (k, label, hint, tag = 'input') => h('label.field', null, label, f[k] = h(tag, { value: it[k] || '', maxlength: k === 'note' ? 1000 : 300, autocorrect: 'off', autocapitalize: 'sentences', spellcheck: 'false' }), hint && h('small', null, hint));
  f.who = h('select', null, [['any', 'Anyone'], ['friend', 'A friend'], ['elder', 'An elder, or several people']].map(([v, t]) => h('option', { value: v }, t))); f.who.value = it.who;
  const collect = () => { const n = { ...itemByIdOr(it) }; for (const k of ['shona', 'english', 'when', 'note']) n[k] = f[k].value.trim(); n.who = f.who.value; if (pickLesson) n.lesson = Number(pickLesson.value); n.emoji = f.emoji.value.trim().slice(0, 16); if (n.emoji && n.emoji !== it.emoji) n.art = ''; return n; };
  const save = async () => { const n = collect(); if (!n.shona || !n.english) { toast('Please fill in the Shona and the English.'); return null; }
    if (id && it.checked && (n.shona !== it.shona || n.english !== it.english)) { n.checked = false; toast('The words changed, so the Checked tick was removed. Check the recording still matches.'); }
    return await guard(async () => { await Store.saveItem(n); return n; }); };
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => guard(async () => { const x = file.files[0]; if (!x) return; const b = await shrink(x); const n = await save(); if (n) { await Store.setMedia(n, 'p', b); editScreen(n.id); } }) });
  show(h('div.parent', null, h('header.ptop', null, h('h1', null, id ? 'Edit word' : 'Add a word'), h('button.btn', { onclick: parentHome }, 'Back')),
    h('section.form', null, pickLesson && h('label.field', null, 'Which lesson?', pickLesson), field('shona', 'Shona'), field('english', 'English', 'Children see this under the picture. Keep it short.'), field('when', 'When to use it'), h('label.field', null, 'Who do you say it to?', f.who), field('note', 'My notes, or things to check', 'Children never see this.', 'textarea'),
      it.role === 'sound' ? h('div.field', { hidden: true }, field('emoji', '')) : h('div.field', null, 'Picture', h('div.thumb.large', null, picture(it)), field('emoji', 'Use an emoji as the picture'), h('div.row.left', null, h('button.btn', { onclick: () => file.click() }, '📷 Use a photo or drawing'), it.hasPhoto && h('button.btn', { onclick: () => guard(async () => { const n = await save(); if (n) { await Store.setMedia(n, 'p', null); editScreen(n.id); } }) }, 'Remove photo')), file),
      h('div.row.left', null, h('button.btn.primary', { onclick: async () => { const n = await save(); if (!n) return; if (n.hasAudio) parentHome(); else { parentHome(); recordSheet(n.id, refresh); } } }, it.hasAudio ? 'Save' : 'Save, then record'),
        id && h('button.btn.danger', { onclick: () => confirmSheet(`Delete "${it.shona}"?`, 'This also deletes its recording and picture from this device.', 'Delete', async () => { await Store.deleteItem(id); parentHome(); }) }, 'Delete')))));
}
const itemByIdOr = it => itemById(it.id) || it;
async function shrink(file) {
  const u = URL.createObjectURL(file); try { const img = new Image(); img.src = u; try { await img.decode(); } catch { throw new Error('That picture could not be opened.'); }
    const s = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, img.naturalWidth * s | 0); c.height = Math.max(1, img.naturalHeight * s | 0); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('That picture could not be opened.')), 'image/jpeg', .85)); } finally { URL.revokeObjectURL(u); }
}

let tableOpen = null; const lastDay = c => { const d = Object.keys(c.days).sort().pop(); return !d ? 'not yet' : d === today() ? 'today' : d === plusDays(-1) ? 'yesterday' : new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
function kidsTab() {
  const grownLine = c => { const all = learntOf(c); return h('p', null, `Learning from the grown-up lessons. Lessons finished: ${Object.keys(c.lessons).length}. Phrases met: ${all.length}, known: ${all.filter(i => known(c, i)).length}. Due for review: ${dueOf(c).length}.`); };
  return h('section', null, State.children.map(c => { const wk = weekDays().filter(d => c.days[d]).length, its = State.items.filter(i => c.prog[i.id]), hard = its.filter(i => isHard(c.prog[i.id]));
    return h('article.kid', null, h('div.row.left', null, h('span.icon', null, c.avatar), h('h2', null, c.name), h('button.btn', { onclick: () => childSheet(c) }, 'Edit')),
      c.adult ? grownLine(c) : h('p', null, `Practised ${wk} ${wk === 1 ? 'day' : 'days'} this week, ${Object.keys(c.days).length} in all. Lessons finished: ${Object.keys(c.lessons).filter(k => k !== '0').length}. Family challenges done: ${Object.keys(c.challenges).length}.`), h('p', null, h('b', null, 'Last practised: '), lastDay(c)), !c.adult && nextLine(c), !c.adult && prizeList(c),
      h('p', null, h('b', null, 'Finding hard: '), hard.length ? h('span.hardrow', null, hard.map(i => h('button.btn', { disabled: !i.hasAudio, onclick: () => Sound.item(i) }, `▶ ${i.role === 'sound' ? 'the sound ' : ''}${i.shona}`))) : its.length ? 'nothing right now' : 'no practice yet'),
      its.length ? h('details.extra', { open: tableOpen === c.id, ontoggle: e => { if (e.target.open) tableOpen = c.id; else if (tableOpen === c.id) tableOpen = null; } }, h('summary', null, h('h3', null, `All ${its.length} words, weakest first`)), h('div.scroll', null, h('table', null, h('thead', null, h('tr', null, ['Word', 'How well known', 'Missed'].map(t => h('th', null, t)))), h('tbody', null, [...its].sort((a, b) => c.prog[a.id].box - c.prog[b.id].box || c.prog[b.id].miss - c.prog[a.id].miss).map(i => { const p = c.prog[i.id]; return h('tr', null, h('td', null, i.role === 'sound' ? `Sound: ${i.shona}` : i.shona), h('td', { 'aria-label': `${p.box} of 5` }, '●'.repeat(p.box) + '○'.repeat(5 - p.box)), h('td', null, String(p.miss))); }))))) : null); }),
    h('div.row.left', null, h('button.btn.primary', { onclick: () => childSheet(null) }, '＋ Add a child'), h('button.btn', { onclick: () => childSheet(null, true) }, '＋ Add a grown-up')),
    h('p', null, h('small', null, 'A grown-up gets the same recordings with the written words, notes and a phrasebook.')));
}
// Prizes: an empty box means no prize, and the child sees nothing about it. The text is read aloud in an English voice.
const PRIZE_IDEAS = { 1: 'Video call Gogo and Sekuru', 2: 'Choose a family photo to frame', 11: 'Family question game', 12: 'Show a favourite toy to the family', 4: 'Choose dinner and help cook', 14: 'Treasure hunt at home', 9: 'Choose the family movie', 8: 'Charades night', 10: 'A long call with Gogo', 3: 'Shootout with a grown-up', 13: 'Basketball game with a grown-up', 6: 'Trip to the zoo', 5: 'You are the boss for an hour', 7: 'Car spotting drive and a treat' };
let prizesOpen = null, kidQueue = Promise.resolve();
// Changes to a child are saved one after another, each on top of the last, so two quick ones cannot undo each other.
const editKid = (id, change) => kidQueue = kidQueue.then(() => guard(async () => { const c = State.children.find(x => x.id === id); if (c) await Store.saveChild({ ...c, ...change(c) }); }));
function prizeList(c) {
  const now = () => State.children.find(x => x.id === c.id), save = async (n, change) => { await editKid(c.id, k => { const p = { ...(k.prizes || {}) }, next = change(p[n] || {}); if (next.text) p[n] = next; else delete p[n]; return { prizes: p }; }); sum.textContent = tally(); };
  const tally = () => { const all = prizesOf(now()), owed = all.filter(p => p.won && !p.given).length; return all.length ? `${all.length} set${owed ? `, ${owed} to give` : ''}` : 'none set'; }, sum = h('span', null, tally());
  return h('details.prizes', { open: prizesOpen === c.id, ontoggle: e => { if (e.target.open) prizesOpen = c.id; else if (prizesOpen === c.id) prizesOpen = null; } }, h('summary', null, h('b', null, '🎁 Prizes'), ' ', sum),
    h('p', null, h('small', null, 'Type a prize for any lesson. An empty box means no prize, and nothing shows for the child. The words in grey are only ideas. The prize is read aloud in English.')),
    LESSONS.map(l => { const p = (c.prizes || {})[l.n] || {}, won = !!c.lessons[l.n];
      return h('div.prizerow', null, h('label.field', null, `Lesson ${lessonNo(l)}, ${l.title}`, h('input', { type: 'text', maxlength: 80, value: p.text || '', placeholder: 'Idea: ' + PRIZE_IDEAS[l.n], autocomplete: 'off', onchange: async e => { const t = e.target.value.trim(); await save(l.n, old => ({ ...(old.text === t ? old : {}), text: t })); if (won) refresh(); } })),
        won && p.text ? h('label.given', null, h('input', { type: 'checkbox', checked: !!p.given, onchange: async e => { const on = e.target.checked; await save(l.n, old => ({ text: old.text, ...(on ? { given: today() } : {}) })); refresh(); } }), ' Given') : null); }));
}
// What the child needs before the next lesson, and a way for a grown-up to open it now.
function nextLine(c) {
  const l = nextLesson(c), wait = LESSONS.find(x => !c.lessons[x.n]); if (!l) return h('p', null, h('b', null, 'Next lesson: '), wait ? `Lesson ${lessonNo(wait)}, ${wait.title}, is waiting for you. Its main phrases: ${leftFor(mainOf(wait))}.` : 'all lessons finished.');
  const w = waitingFor(c, l), name = `Lesson ${lessonNo(l)}, ${l.title}`; if (!w) return h('p', null, h('b', null, 'Next lesson: '), `${name}. It is open now.`);
  return h('div', null, h('p', null, h('b', null, 'Next lesson: '), `${name}. Opens when ${w.need} words from Lesson ${lessonNo(w.last)} are known (${w.have} so far, each needs a right answer on two different days) and the family challenge is ticked (${w.did ? 'done' : 'not yet'}).`), w.did ? null : h('p', null, h('b', null, 'Family challenge to do: '), challengeText(w.last)),
    h('button.btn', { onclick: async () => { await editKid(c.id, k => ({ open: { ...k.open, [l.n]: today() } })); refresh(); } }, `Open Lesson ${lessonNo(l)} now`));
}
function childSheet(c, adult = !!(c && c.adult)) {
  const name = h('input', { type: 'text', maxlength: 30, value: c ? c.name : '', autocomplete: 'off' }); const faces = adult ? GROWN : AVATARS; let av = c ? c.avatar : faces[State.children.length % faces.length], ball = c ? c.ball : BALLS[State.children.length % 2];
  const pick = (list, get, set) => { const row = h('div.row.pick'); const draw = () => row.replaceChildren(...list.map(a => h('button', { 'aria-pressed': String(a === get()), onclick: () => { set(a); draw(); } }, a))); draw(); return row; };
  let face = (c && c.look) || ''; const looks = h('div.row.pick.looks'), drawLooks = () => looks.replaceChildren(...LOOKS.map(([k, t]) => h('button', { 'aria-label': t, 'aria-pressed': String(k === face), onclick: () => { face = k; drawLooks(); } }, drawing('look', k)))); drawLooks();
  sheet(adult ? (c ? 'Edit grown-up' : 'Add a grown-up') : c ? 'Edit child' : 'Add a child', [h('label.field', null, 'Name or initials', name, h('small', null, 'Stays on this device.')), pick(faces, () => av, v => av = v), !adult && h('p', null, h('b', null, 'What moves along the top')), !adult && pick(BALLS, () => ball, v => ball = v), !adult && h('p', null, h('b', null, 'Which child is in the pictures')), !adult && looks,
    h('div.row', null, c && h('button.btn.danger', { onclick: () => confirmSheet(`Remove ${c.name}?`, 'This deletes their progress from this device.', 'Remove', async () => { await Store.deleteChild(c.id); refresh(); }) }, 'Remove'), h('button.btn', { onclick: () => closeSheet() }, 'Cancel'),
      h('button.btn.primary', { onclick: () => { const n = name.value.trim(); if (!n) return toast('Please type a name or initials.'); guard(async () => { if (c) await editKid(c.id, () => ({ name: n, avatar: av, ball, ...(face ? { look: face } : {}) })); else await Store.saveChild({ id: 'c-' + Date.now().toString(36), name: n, avatar: av, ball, prog: {}, days: {}, lessons: {}, challenges: {}, ...(face ? { look: face } : {}), ...(adult ? { adult: true } : {}) }); refresh(); }); } }, 'Save'))]);
}

// ---- A folder picked once (Chrome only, iPads do not offer it). The browser keeps it in cfg, so it never goes into a backup file. ----
const AUDIO = 'audio/*,.m4a,.mp3,.wav,.aac,.ogg,.opus', canFolder = () => typeof window.showDirectoryPicker === 'function';
const folder = () => { const f = canFolder() && State.cfg.folder; return f && f.kind === 'directory' && typeof f.queryPermission === 'function' ? f : null; };
async function pickFolder() {
  let f; try { f = await window.showDirectoryPicker({ id: 'shona-time', mode: 'readwrite' }); } catch (e) { if (e.name !== 'AbortError') toast('That folder cannot be used. Try another one, like Documents.'); return; }
  await guard(async () => { await Store.cfg('folder', f); refresh(); toast(`Recordings and backups now save to ${f.name}.`); });
}
// Asked before the file is made, because the browser only allows the question straight after a tap.
async function folderAllowed(f) { try { return await f.queryPermission({ mode: 'readwrite' }) === 'granted' || await f.requestPermission({ mode: 'readwrite' }) === 'granted'; } catch { return false; } }
async function saveInFolder(f, file) { try { const w = await (await f.getFileHandle(file.name, { create: true })).createWritable(); await w.write(file); await w.close(); return true; } catch (e) { console.warn(e); return false; } }
// A file chooser that opens in the chosen folder where the browser can do that.
function chooser(accept, use) {
  const input = h('input', { type: 'file', accept, hidden: true, onchange: () => { const x = input.files[0]; input.value = ''; if (x) use(x); } });
  return { input, async open() {
    const f = folder(); if (!f || !window.showOpenFilePicker) return input.click();
    let x; try { x = await (await window.showOpenFilePicker({ startIn: f }))[0].getFile(); } catch (e) { if (e.name !== 'AbortError') input.click(); return; }
    use(x);
  } };
}
// ---- Family sharing ----
const keyField = (label, hint) => { const i = h('input', { type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'github_pat_…' }); return { i, get: () => i.value.trim(), el: h('label.field', null, label, i, h('small', null, hint)) }; };
// A button that checks something first. What went wrong is said next to it.
const tryBtn = (label, msg, fn) => h('button.btn.primary', { onclick: async e => { const b = e.currentTarget; b.disabled = true; msg.textContent = 'Checking…'; try { msg.textContent = await fn() || ''; } catch (x) { if (!x.code) console.error(x); msg.textContent = x.code ? x.message : 'That did not work. Please try again.'; } finally { b.disabled = false; } } }, label);
const badKey = 'That does not look right. The key starts with github_pat_';
let sendingNow = false;
// The Send button, with what it is doing. Shown on the Words and Backup tabs of the device that records.
function sendBar() {
  const s = Family.cfg(), left = State.cfg.unsent || !s.at, msg = h('p', { role: 'status' }, sendingNow ? 'Still sending…' : left ? 'You have changes that are not sent yet.' : `✓ Everything is sent. Last sent: ${s.at}.`);
  const btn = h('button.btn' + (left ? '.primary' : ''), { disabled: sendingNow, onclick: () => go(false) }, '📤 Send to the family');
  const go = async force => { if (sendingNow) return; sendingNow = true; btn.disabled = true;
    try { const r = await Family.send(t => { msg.textContent = t; }, force); toast(`Sent. ${r.recordings} recordings are ready for the other devices.`); sendingNow = false; if (btn.isConnected) refresh(); }
    catch (e) { sendingNow = false; btn.disabled = false; if (!e.code) console.error(e); msg.textContent = e.code === 'newer' || e.code === 'fewer' ? 'Nothing was sent.' : e.code ? e.message : 'That did not work. Please try again.';
      if (e.code === 'key') msg.textContent += ' Then put it in on the Backup tab, under "Use a new key on this device".';
      if (e.code === 'newer' || e.code === 'fewer') confirmSheet(e.code === 'fewer' ? 'Send fewer recordings?' : 'Replace what is there?', `${e.message} Sending now replaces it on every device with the ${State.items.filter(i => i.hasAudio).length} recordings on this one.`, 'Replace it', () => { go(true); }); } };
  return h('div.sendbar', null, btn, msg);
}
// Turning on sending needs the key that can write.
const recordHere = (title, more, yes = 'Turn it on') => { const k = keyField('Key for this device', 'The one that can read and write.'), msg = h('p.err', { role: 'status' });
  return fold('share-' + yes, 'extra', [h('h3', null, title)], more && h('p', null, more), k.el, msg, tryBtn(yes, msg, async () => { if (!Family.keyOk(k.get())) return badKey; await Family.startSending(k.get()); refresh(); toast('Family sharing is on.'); })); };
// Changed by hand while following: new recordings wait, so say so and offer the way back.
const stuckNote = () => Family.following() && State.cfg.unsent ? h('div.status', null, h('p.err', null, 'Words were changed on this device by hand, so new recordings are not put in by themselves.'), h('button.btn.primary', { onclick: () => confirmSheet('Use the recordings that were sent?', 'The words changed by hand on this device are replaced. Children and progress are kept.', 'Use them', async () => { const bad = await Family.again(); refresh(); toast(bad || 'Done.'); }) }, 'Go back to the sent recordings')) : null;
function familyCard() {
  const s = Family.cfg(), stop = () => h('button.btn', { onclick: () => confirmSheet('Stop family sharing here?', 'The words and recordings stay on this device. It just stops sending or fetching new ones.' + (Family.sending() ? ' If you turn it on again later, every other device will need a new setup file. If your key has run out, use "Use a new key on this device" instead.' : ''), 'Stop', async () => { await Family.stop(); refresh(); }) }, 'Stop sharing here');
  if (!s) return h('article.kid', null, h('h2', null, 'Family sharing'), h('p', null, 'Record on one device, tap Send, and the others fetch the new recordings by themselves. Recordings are locked before they leave this device.'),
    h('p', null, h('b', null, 'On an iPad or phone that only follows: '), 'use Load a file below, and choose the setup file.'), recordHere('This is the device I record on'));
  if (Family.following()) return h('article.kid', null, h('h2', null, 'Family sharing'), h('p', null, `This device follows the one you record on. Last new recordings: ${s.at || 'none yet'}.`), s.error && h('p.err', null, s.error),
    stuckNote(),
    h('div.row.left', null, !State.cfg.unsent && h('button.btn', { onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Looking…'; await guard(async () => { const bad = await Family.look(), got = await Family.take(); refresh(); toast(bad || (got ? 'New words have arrived.' : 'Nothing new right now.')); }); } }, 'Look now'), stop()), recordHere('Record on this device instead', 'Do this only if it takes over from the device you record on now.'));
  const k = keyField('Key for the other devices', 'The one that can only read. All the other devices use the same one.'), msg = h('p.err', { role: 'status' }), out = h('div');
  return h('article.kid', null, h('h2', null, 'Family sharing'), sendBar(), fold('share-add', 'extra', [h('h3', null, 'Add another device')], s.readKey ? h('p', null, 'The key for the other devices is saved here.') : k.el, msg,
    h('div.row.left', null, tryBtn('Make the setup file', msg, async () => { const key = s.readKey || k.get(); if (!Family.keyOk(key)) return badKey; if (!await Family.readOnly(key)) return 'That key can also change things. For the other devices, make one that can only read.';
      await Family.save({ readKey: key }); out.replaceChildren(h('p', null, 'Load this file once on each device, then delete it from wherever you sent it. Anyone who has it could hear the recordings.'), handOver(new File([JSON.stringify({ app: 'shona-time', kind: 'setup', version: 1, key, lock: s.lock })], 'shona-time-setup.json', { type: 'application/json' }))); }),
      s.readKey && h('button.btn', { onclick: () => guard(async () => { await Family.save({ readKey: '' }); refresh(); }) }, 'Use a different key')), out), recordHere('Use a new key on this device', 'For when the old one has run out. The other devices need nothing new.', 'Use this key'), h('div.row.left', null, stop()));
}
// Send or download buttons for one file.
function handOver(f, done = () => {}) {
  let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch {}
  return h('div.row.left', null, can && h('button.btn.primary', { onclick: async () => { try { await navigator.share({ files: [f] }); done(); } catch (e) { if (e.name !== 'AbortError') toast('Sharing did not work. Try Download.'); } } }, 'AirDrop or save'), h('a.btn' + (can ? '' : '.primary'), { href: URL.createObjectURL(f), download: f.name, onclick: done }, 'Download'));
}
// A setup file was loaded: see what is there, then follow it.
async function follow(at) {
  if (!Family.keyOk(at.key) || !Family.lockOk(at.lock)) throw new Error('This setup file is not complete. Make a new one.');
  toast('Fetching the recordings…'); const got = await Family.peek(at), n = got.d ? got.d.items.filter(i => i.hasAudio).length : 0;
  confirmSheet('Follow the family recordings?', `${got.d ? `There are ${n} recordings, sent on ${got.d.made}. They replace the words and recordings on this device.` : 'Nothing has been sent yet. It will arrive once you do.'} Children and their progress here are kept. From now on, new recordings arrive by themselves.`, 'Follow', async () => { await Family.startFollowing(at, got); refresh(); toast('Done. Now delete the setup file from this device, and the message it came in.'); });
}

function backupTab() {
  const out = h('div'), dir = folder(), make = full => guard(async () => { const into = dir && await folderAllowed(dir); out.replaceChildren(h('p', null, 'Getting the file ready…')); let f; try { f = await Store.exportFile(full); } catch (e) { out.replaceChildren(); throw e; }
    if (into && await saveInFolder(dir, f)) { if (full) await Store.cfg('lastBackup', today()); out.replaceChildren(h('p', { role: 'status' }, `✓ Saved ${f.name} in ${dir.name}.`)); return toast(`Saved in ${dir.name}.`); }
    if (dir) toast(`Could not save in ${dir.name}. Use the buttons this time.`);
    const done = () => { if (full) guard(() => Store.cfg('lastBackup', today())); }, size = `${f.name} (${(f.size / 1048576).toFixed(1)} MB)`;
    out.replaceChildren(h('p', null, size), handOver(f, done)); });
  const file = chooser(null, x => guard(async () => { const d = await Store.readFile(x); if (d.setup) return follow(d.setup); const a = d.items.filter(i => i.hasAudio).length, now = State.items.filter(i => i.hasAudio).length;
    if (!d.full && Family.following()) throw new Error('This device gets its words from the one you record on, so it does not need a words file.');
    confirmSheet(d.full ? 'Restore this full backup?' : 'Load these words?', `Made ${d.made}: ${d.items.length} words, ${a} recordings${d.full ? `, ${d.children.length} children` : ''}. ` + (d.full ? 'It replaces ALL words, recordings, children and progress on this device.' : 'It replaces the words and recordings on this device. Children and their progress here are kept.') + ` This device has ${now} recordings now.` + (a < now ? ` ⚠️ You would lose ${now - a} or more recordings. Make a full backup first if you are not sure.` : ''), 'Replace', async () => { await Store.restore(d); const bad = Family.following() ? await Family.again() : ''; refresh(); toast(bad || 'Done.'); }); }));
  return h('section', null, familyCard(), canFolder() && h('article.kid', null, h('h2', null, 'Folder for recordings'), h('p', null, dir ? ['Files save straight to ', h('b', null, dir.name), '. Load buttons open there too.'] : 'Choose a folder once. Your recordings file and backups then save straight into it.'), h('small', null, 'Saving twice in one day replaces that day\'s file. The device may ask you to allow the folder again.'),
      h('div.row.left', null, h('button.btn' + (dir ? '' : '.primary'), { onclick: pickFolder }, dir ? 'Change folder' : '📁 Choose a folder'), dir && h('button.btn', { onclick: () => guard(async () => { await Store.cfg('folder', null); refresh(); }) }, 'Stop using it'))),
    !Family.cfg() && h('article.kid', null, h('h2', null, 'Copy words and my voice to the other iPad'), h('p', null, 'Record on one iPad, then send this file to the other. It leaves each child\'s progress alone.'), h('button.btn.primary', { onclick: () => make(false) }, 'Make a words file')),
    h('article.kid', null, h('h2', null, 'Back up everything'), h('p', null, `Words, pictures, recordings, children and progress. Last backup: ${State.cfg.lastBackup || 'never'}.`), h('button.btn.primary', { onclick: () => make(true) }, 'Make a full backup')), out,
    h('article.kid', null, h('h2', null, 'Load a file'), h('p', null, 'For any of these files, and for a setup file. You will see what is in it before anything changes.'), h('button.btn', { onclick: () => file.open() }, 'Choose a file'), file.input),
    h('p', null, 'These files hold your recordings and are not locked, so keep them somewhere private.'));
}
function settingsTab() {
  return h('section', null, h('article.kid', null, h('label.check', null, h('input', { type: 'checkbox', checked: State.cfg.readAloud !== false, onchange: e => guard(() => Store.cfg('readAloud', e.target.checked)) }), 'Read the short English instructions aloud'), h('p', null, 'This uses the device\'s own English voice, for English only. Shona is always your recording.')),
    h('article.kid', null, h('h2', null, 'PIN'), h('button.btn', { onclick: () => setPin(refresh) }, 'Change PIN')),
    h('article.kid', null, h('h2', null, 'On an iPad'), h('p', null, 'In Safari tap Share, then Add to Home Screen, and always open the app from that icon. Do this before recording, because the icon and Safari keep separate storage.')));
}
