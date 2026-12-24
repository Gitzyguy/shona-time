'use strict';
const AVATARS = ['🐶', '🦁', '🐘', '🦒', '🦓', '🐆', '🐒', '🦉', '🐢', '🎨', '🦋'], BALLS = ['⚽', '🏀'];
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

function wordsTab() {
  const its = State.items, missing = its.filter(i => !i.hasAudio), ready = its.filter(isReady).length;
  const out = [h('p.status', null, h('b', null, `${ready} of ${its.length} words are ready for the children. `), 'A word shows only when it has a picture, your recording, and a Checked tick.')];
  if (!State.children.length) out.push(h('button.btn.primary', { onclick: () => { tab = 'kids'; parentHome(); } }, 'Next: add the children'));
  out.push(h('div.row.left', null, missing.length ? h('button.btn' + (missing.length < 20 ? '.primary' : ''), { onclick: () => recordQueue(missing.map(i => i.id)) }, `🎤 Record ${missing.length} missing`) : null, h('button.btn', { onclick: () => editScreen(null) }, '＋ Add a word')));
  // One folding section for each lesson, with its Build it pieces inside. The first unfinished one starts open.
  const parts = [...LESSONS.map(l => ({ l, name: `Lesson ${lessonNo(l)}: ${l.title}`, pieces: PIECES.find(p => p.n === 90 + l.n), chat: CHATS.find(p => p.n === 70 + l.n) })), ...[SOUNDS, PRAISE].map(l => ({ l, name: l.title }))];
  const inPart = p => its.filter(i => i.lesson === p.l.n || (p.pieces && i.lesson === p.pieces.n) || (p.chat && i.lesson === p.chat.n));
  if (!openParts) { const f = parts.find(p => !inPart(p).every(isReady)); openParts = new Set(f ? [f.l.n] : []); }
  for (const p of parts) { const all = inPart(p), ok = all.filter(isReady).length, miss = all.filter(i => !i.hasAudio), tick = all.filter(i => i.hasAudio && !i.checked);
    out.push(h('details.part', { open: openParts.has(p.l.n), 'data-n': String(p.l.n), ontoggle: e => { e.currentTarget.open ? openParts.add(p.l.n) : openParts.delete(p.l.n); } }, h('summary', null, h('h2', null, p.name), h('span.count' + (ok === all.length ? '.ok' : ''), null, ok === all.length ? '✓ ready' : `${ok} of ${all.length} ready`)),
      h('div.row.left', null, miss.length ? h('button.btn.primary', { onclick: () => recordQueue(miss.map(i => i.id)) }, `🎤 Record this lesson (${miss.length})`) : null, tick.length ? h('button.btn', { onclick: () => confirmSheet(`Tick ${tick.length} as Checked?`, 'Do this once you are happy with the Shona, the English and your recording for: ' + tick.map(i => i.shona).join(', ') + '.', 'Tick them', async () => { for (const i of tick) await Store.saveItem({ ...itemById(i.id), checked: true }); refresh(); }) }, `✓ Tick all recorded (${tick.length})`) : null),
      h('div.list', null, all.filter(i => i.lesson === p.l.n).map(wordRow)),
      p.pieces && h('div', null, h('h3', null, p.pieces.title), h('p', null, 'Record these the way you would say each word on its own. They are for the Build it game.', brokenBuilds(p.pieces.n).map(t => h('small.note', null, `⚠️ The pieces no longer match "${t}", so that one is hidden from the children.`)))),
      p.pieces && h('div.list', null, all.filter(i => i.lesson === p.pieces.n).map(wordRow)),
      p.chat && h('div', null, h('h3', null, p.chat.title), h('p', null, 'The children hear these questions and pick an answer. They do not have to say them. Another grown-up could record them, so it sounds like a real chat.')),
      p.chat && h('div.list', null, all.filter(i => i.lesson === p.chat.n).map(wordRow)))); }
  return h('section', null, out);
}
let openParts = null;
function wordRow(it) {
  return h('article.word', null, h('div.thumb', null, picture(it)), h('div.txt', null, h('b', { lang: 'sn' }, it.shona), h('span', null, it.english), h('small', null, it.when), it.note && h('small.note', null, '⚠️ ' + it.note)),
    h('div.acts', null, it.hasAudio && h('button.btn', { onclick: () => Sound.item(it), 'aria-label': `Play ${it.shona}` }, '▶'), h('button.btn' + (it.hasAudio ? '' : '.primary'), { onclick: () => recordSheet(it.id, refresh) }, it.hasAudio ? '🎤 Redo' : '🎤 Record'), h('button.btn', { onclick: () => editScreen(it.id) }, 'Edit'),
      h('label.check', null, h('input', { type: 'checkbox', checked: it.checked, onchange: e => { const v = e.target.checked; guard(() => Store.saveItem({ ...it, checked: v })).then(refresh); } }), 'Checked')));
}
const itemById = id => State.items.find(i => i.id === id);
function recordQueue(ids) { const step = n => n < ids.length ? recordSheet(ids[n], () => step(n + 1), `${n + 1} of ${ids.length}`) : (toast('All recorded.'), refresh()); step(0); }
function recordSheet(id, after, count) {
  const it = itemById(id); let blob = null, url = null, state = 'idle', moving = false;
  const alive = () => document.contains(big);
  const big = h('button.mic', { 'aria-label': 'Record', onclick: () => state === 'rec' ? finish() : state === 'idle' ? begin() : 0 }, '🎤'), msg = h('p', { role: 'status' }, 'Tap to record. Tap again to stop.');
  const play = h('button.btn', { disabled: true, onclick: () => state === 'idle' && Sound.playUrl(url) }, '▶ Play'), use = h('button.btn.primary', { disabled: true, onclick: async () => {
    if (state !== 'idle') return; use.disabled = true; const r = await guard(() => Store.setMedia(itemById(id), 'a', blob)); if (r) { moving = true; closeSheet(); after(); } else use.disabled = false; } }, 'Use this');
  const set = s => { state = s; big.classList.toggle('rec', s === 'rec'); big.textContent = s === 'rec' ? '⏹' : s === 'wait' ? '…' : '🎤'; big.setAttribute('aria-label', s === 'rec' ? 'Stop' : 'Record'); play.disabled = use.disabled = !blob || s !== 'idle'; };
  const file = h('input', { type: 'file', accept: 'audio/*,.m4a,.mp3,.wav,.aac,.ogg,.opus', hidden: true, onchange: async () => { const x = file.files[0]; if (!x || state !== 'idle') return; set('wait'); msg.textContent = 'Opening…'; try { const b = await Sound.fromFile(x); if (alive()) take(b); } catch (e) { if (alive()) { set('idle'); msg.textContent = e.message === 'silent' ? 'That file sounds empty.' : micMessage(e); } } file.value = ''; } });
  function take(b) { blob = b; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); set('idle'); msg.textContent = 'Happy with it? If not, just record again.'; Sound.playUrl(url); }
  async function begin() { set('wait'); try { await Sound.start(15000, finish); if (!alive()) return; set('rec'); msg.textContent = 'Recording…'; } catch (e) { if (alive()) { set('idle'); msg.textContent = micMessage(e); } } }
  async function finish() { if (state !== 'rec') return; set('wait'); try { const b = await Sound.finishRec(); if (!b || !alive()) return; take(b); } catch (e) { if (alive()) { set('idle'); msg.textContent = micMessage(e); } } }
  sheet((count ? count + ': ' : '') + 'Record your voice', [h('p.shona', { lang: 'sn' }, it.shona), h('p', null, it.english), big, msg, h('div.row', null, play, use), file, h('div.row', null, h('button.btn', { onclick: () => state === 'idle' && file.click() }, '📁 Upload audio'), count && h('button.btn', { onclick: () => { moving = true; closeSheet(); after(); } }, 'Skip'), h('button.btn', { onclick: () => { closeSheet(); } }, 'Close'))],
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

function kidsTab() {
  return h('section', null, State.children.map(c => { const wk = weekDays().filter(d => c.days[d]).length, its = State.items.filter(i => c.prog[i.id]), hard = its.filter(i => isHard(c.prog[i.id]));
    return h('article.kid', null, h('div.row.left', null, h('span.icon', null, c.avatar), h('h2', null, c.name), h('button.btn', { onclick: () => childSheet(c) }, 'Edit')),
      h('p', null, `Practised ${wk} ${wk === 1 ? 'day' : 'days'} this week, ${Object.keys(c.days).length} in all. Lessons finished: ${Object.keys(c.lessons).filter(k => k !== '0').length}. Family challenges done: ${Object.keys(c.challenges).length}.`), nextLine(c),
      h('p', null, h('b', null, 'Finding hard: '), hard.length ? hard.map(i => i.role === 'sound' ? `the sound ${i.shona}` : i.shona).join(' · ') : its.length ? 'nothing right now' : 'no practice yet'),
      its.length ? h('div.scroll', null, h('table', null, h('thead', null, h('tr', null, ['Word', 'How well known', 'Right first try', 'Missed', 'Said aloud', 'Comes back'].map(t => h('th', null, t)))), h('tbody', null, its.map(i => { const p = c.prog[i.id]; return h('tr', null, h('td', null, i.role === 'sound' ? `Sound: ${i.shona}` : i.shona), h('td', { 'aria-label': `${p.box} of 5` }, '●'.repeat(p.box) + '○'.repeat(5 - p.box)), h('td', null, String(p.ok)), h('td', null, String(p.miss)), h('td', null, String(p.said)), h('td', null, !p.due || p.due <= today() ? 'Today' : p.due)); })))) : null); }),
    h('button.btn.primary', { onclick: () => childSheet(null) }, '＋ Add a child'));
}
// What the child needs before the next lesson, and a way for a grown-up to open it now.
function nextLine(c) {
  const l = nextLesson(c), wait = LESSONS.find(x => !c.lessons[x.n]); if (!l) return h('p', null, h('b', null, 'Next lesson: '), wait ? `Lesson ${lessonNo(wait)}, ${wait.title}, is waiting for you to record and check its words.` : 'all lessons finished.');
  const w = waitingFor(c, l), name = `Lesson ${lessonNo(l)}, ${l.title}`; if (!w) return h('p', null, h('b', null, 'Next lesson: '), `${name}. It is open now.`);
  return h('div', null, h('p', null, h('b', null, 'Next lesson: '), `${name}. Opens when ${w.need} words from Lesson ${lessonNo(w.last)} are known (${w.have} so far, each needs a right answer on two different days) and the family challenge is ticked (${w.did ? 'done' : 'not yet'}).`),
    h('button.btn', { onclick: () => guard(async () => { await Store.saveChild({ ...c, open: { ...c.open, [l.n]: today() } }); refresh(); }) }, `Open Lesson ${lessonNo(l)} now`));
}
function childSheet(c) {
  const name = h('input', { type: 'text', maxlength: 30, value: c ? c.name : '', autocomplete: 'off' }); let av = c ? c.avatar : AVATARS[State.children.length % AVATARS.length], ball = c ? c.ball : BALLS[State.children.length % 2];
  const pick = (list, get, set) => { const row = h('div.row.pick'); const draw = () => row.replaceChildren(...list.map(a => h('button', { 'aria-pressed': String(a === get()), onclick: () => { set(a); draw(); } }, a))); draw(); return row; };
  sheet(c ? 'Edit child' : 'Add a child', [h('label.field', null, 'Name or initials', name, h('small', null, 'Stays on this device.')), pick(AVATARS, () => av, v => av = v), pick(BALLS, () => ball, v => ball = v),
    h('div.row', null, c && h('button.btn.danger', { onclick: () => confirmSheet(`Remove ${c.name}?`, 'This deletes their progress from this device.', 'Remove', async () => { await Store.deleteChild(c.id); refresh(); }) }, 'Remove'), h('button.btn', { onclick: () => closeSheet() }, 'Cancel'),
      h('button.btn.primary', { onclick: () => { const n = name.value.trim(); if (!n) return toast('Please type a name or initials.'); guard(async () => { await Store.saveChild(c ? { ...c, name: n, avatar: av, ball } : { id: 'c-' + Date.now().toString(36), name: n, avatar: av, ball, prog: {}, days: {}, lessons: {}, challenges: {} }); refresh(); }); } }, 'Save'))]);
}

function backupTab() {
  const out = h('div'), make = full => guard(async () => { out.replaceChildren(h('p', null, 'Getting the file ready…')); let f; try { f = await Store.exportFile(full); } catch (e) { out.replaceChildren(); throw e; }
    const done = () => { if (full) guard(() => Store.cfg('lastBackup', today())); }, size = `${f.name} (${(f.size / 1048576).toFixed(1)} MB)`; let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch {}
    const url = URL.createObjectURL(f), dl = h('a.btn' + (can ? '' : '.primary'), { href: url, download: f.name, onclick: done }, 'Download');
    out.replaceChildren(h('p', null, size), h('div.row.left', null, can && h('button.btn.primary', { onclick: async () => { try { await navigator.share({ files: [f] }); done(); } catch (e) { if (e.name !== 'AbortError') toast('Sharing did not work. Try Download.'); } } }, 'AirDrop or save'), dl)); });
  const file = h('input', { type: 'file', hidden: true, onchange: () => guard(async () => { const x = file.files[0]; file.value = ''; if (!x) return; const d = await Store.readFile(x), a = d.items.filter(i => i.hasAudio).length;
    confirmSheet(d.full ? 'Restore this full backup?' : 'Load these words?', `Made ${d.made}: ${d.items.length} words, ${a} recordings${d.full ? `, ${d.children.length} children` : ''}. ` + (d.full ? 'It replaces ALL words, recordings, children and progress on this device.' : 'It replaces the words and recordings on this device. Children and their progress here are kept.'), 'Replace', async () => { await Store.restore(d); toast('Done.'); refresh(); }); }) });
  return h('section', null, h('article.kid', null, h('h2', null, 'Copy words and my voice to the other iPad'), h('p', null, 'Record on one iPad, then send this file to the other. It leaves each child\'s progress alone.'), h('button.btn.primary', { onclick: () => make(false) }, 'Make a words file')),
    h('article.kid', null, h('h2', null, 'Back up everything'), h('p', null, `Words, pictures, recordings, children and progress. Last backup: ${State.cfg.lastBackup || 'never'}.`), h('button.btn.primary', { onclick: () => make(true) }, 'Make a full backup')), out,
    h('article.kid', null, h('h2', null, 'Load a file'), h('p', null, 'For either kind of file. You will see what is in it before anything changes.'), h('button.btn', { onclick: () => file.click() }, 'Choose a file'), file),
    h('p', null, 'These files hold your recordings and are not locked, so keep them somewhere private.'));
}
function settingsTab() {
  return h('section', null, h('article.kid', null, h('label.check', null, h('input', { type: 'checkbox', checked: State.cfg.readAloud !== false, onchange: e => guard(() => Store.cfg('readAloud', e.target.checked)) }), 'Read the short English instructions aloud'), h('p', null, 'This uses the device\'s own English voice, for English only. Shona is always your recording.')),
    h('article.kid', null, h('h2', null, 'PIN'), h('button.btn', { onclick: () => setPin(refresh) }, 'Change PIN')),
    h('article.kid', null, h('h2', null, 'On an iPad'), h('p', null, 'In Safari tap Share, then Add to Home Screen, and always open the app from that icon. Do this before recording, because the icon and Safari keep separate storage.')));
}
