'use strict';
// h('button.big', {onclick}, 'text', child...) builds elements. Text is always plain text, never HTML.
function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split('.'), el = document.createElement(tag || 'div'); if (cls.length) el.className = cls.join(' ');
  if (tag === 'button') el.type = 'button';
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) el[k] = v; else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v; else el.setAttribute(k, v === true ? '' : v); }
  el.append(...kids.flat().filter(k => k != null && k !== false)); return el;
}
const look = () => { const c = State.children.find(x => x.id === State.childId); return c && c.look; }; // which child the pictures show
const drawing = (name, who = look()) => { const d = h('div.art'); d.innerHTML = ART.svg(name, who); return d; }; // fixed drawings only
function picture(it) {
  if (it.role === 'sound') return h('div.art.letter', { role: 'img', 'aria-label': it.shona }, it.shona);
  if (it.hasPhoto) { const img = h('img', { alt: it.english }), d = h('div.art', null, img); Store.url('p:' + it.id).then(u => { if (u) img.src = u; }); return d; }
  if (it.art && ART.has(it.art)) return drawing(it.art);
  return h('div.art.emoji', { role: 'img', 'aria-label': it.english }, it.emoji || '❔');
}
const $app = () => document.getElementById('app');
let screenNo = 0;
// Every screen change stops sound and recording, so nothing carries over.
function show(...kids) { screenNo++; State.gate = null; const p = document.getElementById('praise'); if (p) p.className = ''; Sound.stop(); Sound.cancel(); closeSheet(); $app().replaceChildren(...kids.flat().filter(Boolean)); scrollTo(0, 0); return screenNo; }
const wait = ms => new Promise(r => setTimeout(r, ms));
let toastT; function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 4500); }
let sheetClose = null;
function sheet(title, kids, onclose) {
  closeSheet(); const layer = document.getElementById('layer');
  const box = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('h2', null, title), ...kids); layer.replaceChildren(h('div.shade', null, box));
  $app().inert = true; sheetClose = onclose || (() => {}); (box.querySelector('input,button') || box).focus?.({ preventScroll: true });
}
function closeSheet() { const f = sheetClose; sheetClose = null; document.getElementById('layer').replaceChildren(); $app().inert = false; if (f) f(); }
const confirmSheet = (title, text, yes, fn) => sheet(title, [h('p', null, text), h('div.row', null, h('button.btn', { onclick: () => closeSheet() }, 'Cancel'), h('button.btn.danger', { onclick: () => { closeSheet(); guard(fn); } }, yes))]);
// Runs something that saves; tells the parent plainly if it failed.
async function guard(fn) { try { return await fn(); } catch (e) { console.error(e); toast(/quota/i.test(e && e.name) ? 'This device is out of space, so that was not saved.' : (e && e.message) || 'That did not save. Please try again.'); } }
const micMessage = e => e.message === 'badfile' ? 'That file could not be opened as audio. Try an m4a, mp3 or wav file.' : e.message === 'toolong' ? 'That is longer than 20 seconds. If it holds several lines, load it with "All in one go" instead.' : e.message === 'verylong' ? 'That is longer than 10 minutes. Please use a shorter one.' : /NotAllowed|Security/.test(e.name) ? 'The microphone is switched off for this app. Allow it in Settings, then try again.' : e.message === 'silent' ? 'I could not hear anything. Try again, a little closer.' : 'The microphone did not start. Please try again.';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
