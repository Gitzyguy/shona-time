'use strict';
// Everything is kept in this device's own storage (IndexedDB). Only family.js sends anything, and only once a parent sets it up.
const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const State = { items: [], children: [], cfg: {}, childId: null };
const Store = (() => {
  let db, edits = 0; const mend = async () => { db = await open(); db.onversionchange = () => db.close(); };
  // An iPad can drop the link to its storage while the app is in the background. Open it again and try once more.
  const sure = async fn => { try { return await fn(); } catch (e) { if (!e || !(e.name === 'InvalidStateError' || /connection|closing/i.test(e.message || ''))) throw e; await mend(); return fn(); } };
  const urls = new Map();
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('shona-time', 1);
    r.onupgradeneeded = () => { const d = r.result;
      d.createObjectStore('items', { keyPath: 'id' }); d.createObjectStore('children', { keyPath: 'id' });
      d.createObjectStore('media', { keyPath: 'key' }); d.createObjectStore('cfg', { keyPath: 'k' }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  // Run several writes as one all-or-nothing step.
  const tx = (stores, fn) => sure(() => new Promise((ok, no) => {
    const t = db.transaction(stores, 'readwrite'); t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error || new Error('save failed'));
    try { fn(n => t.objectStore(n)); } catch (e) { t.abort(); no(e); }
  }));
  const get = (s, key) => sure(() => new Promise((ok, no) => { const o = db.transaction(s).objectStore(s), r = key === undefined ? o.getAll() : o.get(key); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const forget = key => { const u = urls.get(key); if (u) { URL.revokeObjectURL(u); urls.delete(key); } };
  const forgetAll = () => [...urls.keys()].forEach(forget);
  const place = n => { const i = GROUPS.findIndex(g => g.n === n); return i < 0 ? 999 : i; };
  const sort = () => State.items.sort((a, b) => place(a.lesson) - place(b.lesson) || a.order - b.order);
  // Any change to the words on this device: noted, so it can be sent to the family, or not overwritten by them.
  const touched = o => { edits++; o('cfg').put({ k: 'unsent', v: true }); State.cfg.unsent = true; };
  const S = {
    edits: () => edits,
    async init() {
      await mend();
      State.items = await get('items'); State.children = await get('children');
      for (const c of await get('cfg')) State.cfg[c.k] = c.v;
      await S.seed(); sort();
    },
    // Adds draft words for any group this device has not had yet.
    async seed() {
      const done = State.cfg.seeded || [], fresh = GROUPS.map(l => l.n).filter(n => !done.includes(n));
      if (fresh.length) {
        const add = SEED.filter(s => fresh.includes(s.lesson)).map((s, i) => ({ ...s, order: i, checked: false, hasAudio: false, hasPhoto: false }));
        const seeded = [...done, ...fresh];
        await tx(['items', 'cfg'], o => { add.forEach(i => o('items').put(i)); o('cfg').put({ k: 'seeded', v: seeded }); });
        State.items.push(...add); State.cfg.seeded = seeded;
      }
      if (!State.cfg.seeded.includes(BACK.mark)) {
        const add = SEED.filter(s => BACK.ids.includes(s.id) && !State.items.some(i => i.id === s.id)).map((s, i) => ({ ...s, order: 10 + i, checked: false, hasAudio: false, hasPhoto: false })), seeded = [...State.cfg.seeded, BACK.mark];
        await tx(['items', 'cfg'], o => { add.forEach(i => o('items').put(i)); o('cfg').put({ k: 'seeded', v: seeded }); });
        State.items.push(...add); State.cfg.seeded = seeded;
      }
      const stale = State.items.filter(i => !i.hasAudio && !i.checked && (WAS[i.id] || []).includes(i.shona));
      if (stale.length) {
        const now = i => ({ ...SEED.find(x => x.id === i.id), order: i.order, checked: false, hasAudio: false, hasPhoto: i.hasPhoto });
        await tx(['items'], o => stale.forEach(i => o('items').put(now(i))));
        State.items = State.items.map(i => stale.includes(i) ? now(i) : i);
      }
      // Notes whose question has since been settled. One the parent has changed is left alone.
      const settled = State.items.filter(i => [].concat(OLD_NOTES[i.id] ?? []).includes(i.note));
      if (settled.length) {
        const now = i => ({ ...i, note: SEED.find(x => x.id === i.id).note });
        await tx(['items'], o => settled.forEach(i => o('items').put(now(i))));
        State.items = State.items.map(i => settled.includes(i) ? now(i) : i);
      }
      // A piece no phrase uses any more. One that was recorded is kept.
      const gone = State.items.filter(i => GONE.includes(i.id) && !i.hasAudio && !i.checked);
      if (gone.length) { await tx(['items'], o => gone.forEach(i => o('items').delete(i.id))); State.items = State.items.filter(i => !gone.includes(i)); }
      // Phrases for elders that were first sent out as "for anyone". Done once, so a parent can still change it.
      if (!State.cfg.seeded.includes(ELDERS.mark)) {
        const now = i => ELDERS.ids.includes(i.id) && i.who === 'any' && SEED.some(x => x.id === i.id && x.shona === i.shona) ? { ...i, who: 'elder' } : i, seeded = [...State.cfg.seeded, ELDERS.mark], next = State.items.map(now);
        await tx(['items', 'cfg'], o => { next.filter((i, k) => i !== State.items[k]).forEach(i => o('items').put(i)); o('cfg').put({ k: 'seeded', v: seeded }); });
        State.items = next; State.cfg.seeded = seeded;
      }
    },
    async cfg(k, v) { await tx(['cfg'], o => o('cfg').put({ k, v })); State.cfg[k] = v; },
    async saveItem(it) {
      await tx(['items', 'cfg'], o => { o('items').put(it); touched(o); });
      const i = State.items.findIndex(x => x.id === it.id); if (i < 0) State.items.push(it); else State.items[i] = it; sort();
    },
    async deleteItem(id) {
      await tx(['items', 'media', 'cfg'], o => { touched(o); o('items').delete(id); o('media').delete('a:' + id); o('media').delete('p:' + id); });
      forget('a:' + id); forget('p:' + id); State.items = State.items.filter(x => x.id !== id);
    },
    // kind: 'a' (audio) or 'p' (photo). blob null removes it.
    async setMedia(it, kind, blob) {
      const key = kind + ':' + it.id, buf = blob && await blob.arrayBuffer(), next = { ...it, [kind === 'a' ? 'hasAudio' : 'hasPhoto']: !!blob }; if (kind === 'a') delete next.unheard;
      await tx(['items', 'media', 'cfg'], o => { touched(o); blob ? o('media').put({ key, type: blob.type, buf }) : o('media').delete(key); o('items').put(next); });
      forget(key); State.items[State.items.findIndex(x => x.id === it.id)] = next; return next;
    },
    async url(key) {
      if (urls.has(key)) return urls.get(key);
      const m = await get('media', key); if (!m) return null;
      if (!urls.has(key)) urls.set(key, URL.createObjectURL(new Blob([m.buf], { type: m.type })));
      return urls.get(key);
    },
    async blob(key) { const m = await get('media', key); return m ? new Blob([m.buf], { type: m.type }) : null; },
    async saveChild(c) {
      await tx(['children'], o => o('children').put(c));
      const i = State.children.findIndex(x => x.id === c.id); if (i < 0) State.children.push(c); else State.children[i] = c;
    },
    async deleteChild(id) { await tx(['children'], o => o('children').delete(id)); State.children = State.children.filter(c => c.id !== id); },

    async wordsData() {
      const media = {};
      for (const m of await get('media')) media[m.key] = { type: m.type, data: await b64(new Blob([m.buf])) };
      return { seeded: State.cfg.seeded, items: State.items, media };
    },
    async exportFile(full) {
      const out = { app: 'shona-time', version: 1, kind: full ? 'full' : 'words', made: today(), ...await S.wordsData() };
      if (full) out.children = State.children;
      return new File([JSON.stringify(out)], `shona-time-${full ? 'backup' : 'words'}-${today()}.json`, { type: 'application/json' });
    },
    // Reads and checks a file without changing anything.
    async readFile(file) {
      let d; try { d = JSON.parse(await file.text()); } catch { throw new Error('This file is not complete, or is not a Shona Time file. Try downloading it again.'); }
      if (d && d.app === 'shona-time' && d.kind === 'setup') return { setup: { key: String(d.key || ''), lock: String(d.lock || '') } };
      return S.check(d);
    },
    check(d) {
      if (!d || d.app !== 'shona-time' || !Array.isArray(d.items)) throw new Error('This is not a Shona Time file.');
      if (d.version !== 1) throw new Error('This file was made by a newer version of the app. Close and reopen the app, then try again.');
      const str = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '', okId = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v), num = v => Number.isFinite(v) ? v : 0;
      const media = [];
      for (const [key, m] of Object.entries(d.media || {})) {
        if (!/^[ap]:[\w-]{1,60}$/.test(key) || !m || !(key[0] === 'a' ? /^audio\/[\w.+-]+/ : /^image\/(jpeg|png|webp)$/).test(m.type)) continue;
        try { const bin = atob(m.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); media.push({ key, type: m.type, buf: u.buffer }); }
        catch { throw new Error('This file is damaged, so nothing was changed.'); }
      }
      const keys = new Set(media.map(m => m.key));
      const items = d.items.filter(i => i && okId(i.id)).map((i, n) => ({ id: i.id, lesson: Number.isInteger(i.lesson) ? i.lesson : 1, ...(VOWELS.includes(i.vowel) && ['sound', 'word'].includes(i.role) ? { vowel: i.vowel, role: i.role } : {}), order: Number.isFinite(i.order) ? i.order : n, shona: str(i.shona), english: str(i.english), when: str(i.when), note: str(i.note, 1000),
        who: ['friend', 'elder'].includes(i.who) ? i.who : 'any', art: ART.has(i.art) ? i.art : '', emoji: str(i.emoji, 16), clap: !!i.clap, checked: !!i.checked, ...(i.unheard ? { unheard: true } : {}), hasAudio: keys.has('a:' + i.id), hasPhoto: keys.has('p:' + i.id) }));
      const cleanResume = o => Object.fromEntries(Object.entries(o || {}).filter(([k, r]) => /^(l\d{1,2}|s|p|b)$/.test(k) && r && Array.isArray(r.steps)).map(([k, r]) => {
        const steps = r.steps.slice(0, 200).filter(s => s && typeof s.t === 'string').map(s => ({ t: s.t.slice(0, 8), ...(okId(s.id) ? { id: s.id } : {}), ...(Array.isArray(s.pool) ? { pool: s.pool.filter(okId) } : {}), ...(Number.isInteger(s.n) ? { n: s.n } : {}) }));
        return [k, { at: str(r.at, 10), i: Math.max(0, Math.min(steps.length, num(r.i) | 0)), won: Math.max(0, num(r.won) | 0), steps }]; }));
      const dates = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => /^[\w-]{1,20}$/.test(k)));
      const children = d.kind === 'full' ? (d.children || []).filter(c => c && okId(c.id)).map(c => ({ id: c.id, name: str(c.name, 30), avatar: str(c.avatar, 16), ball: str(c.ball, 16), days: dates(c.days), lessons: dates(c.lessons), challenges: dates(c.challenges), ...(Number.isFinite(c.stars) ? { stars: Math.max(0, c.stars | 0) } : {}), ...(c.resume ? { resume: cleanResume(c.resume) } : {}), ...(c.words ? { words: true } : {}), ...(c.adult ? { adult: true } : {}), ...(['boy', 'girl'].includes(c.look) ? { look: c.look } : {}), ...(/^book\w{0,10}$/.test(c.book) ? { book: c.book } : {}), ...(c.open ? { open: dates(c.open) } : {}), ...(c.weekly && Number.isInteger(c.weekly.n) ? { weekly: { n: c.weekly.n, at: str(c.weekly.at, 10), ...(c.weekly.done ? { done: str(c.weekly.done, 10) } : {}) } } : {}), ...(c.prizes ? { prizes: Object.fromEntries(Object.entries(c.prizes).filter(([k, p]) => /^\d{1,3}$/.test(k) && p && typeof p.text === 'string').map(([k, p]) => [k, { text: str(p.text, 80), ...(p.given ? { given: str(p.given, 10) } : {}) }])) } : {}), ...(c.ticks ? { ticks: Object.fromEntries(Object.entries(c.ticks).filter(([k, v]) => /^\d{1,3}$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, v.filter(Number.isInteger).slice(0, 9)])) } : {}),
        ...(c.stick ? { stick: Object.fromEntries(Object.entries(c.stick).filter(([k, v]) => /^\d{1,3}-\d$/.test(k) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)).map(([k, v]) => [k, v.map(x => Math.max(0, Math.min(1, x)))])) } : {}),
        prog: Object.fromEntries(Object.entries(c.prog || {}).filter(([k, p]) => okId(k) && p).map(([k, p]) => [k, { box: Math.max(0, Math.min(5, num(p.box) | 0)), due: /^\d{4}-\d\d-\d\d$/.test(p.due) ? p.due : '', ok: num(p.ok), miss: num(p.miss), said: num(p.said), ...(p.knew ? { knew: 1 } : {}), recent: (Array.isArray(p.recent) ? p.recent : []).slice(-6).map(x => x ? 1 : 0) }])) })) : null;
      return { full: d.kind === 'full', made: str(d.made, 10), items, media, children, seeded: (Array.isArray(d.seeded) ? d.seeded : [1]).filter(Number.isInteger) };
    },
    async restore(d) {
      const old = State.cfg.seeded || [], seeded = [...new Set([...d.seeded, ...(d.full ? [] : old.filter(n => d.seeded.includes(n)))])];
      await tx(['items', 'media', 'children', 'cfg'], o => {
        touched(o);
        o('items').clear(); o('media').clear(); d.items.forEach(i => o('items').put(i)); d.media.forEach(m => o('media').put(m));
        if (d.full) { o('children').clear(); d.children.forEach(c => o('children').put(c)); }
        o('cfg').put({ k: 'seeded', v: seeded });
      });
      forgetAll(); State.items = d.items; if (d.full) State.children = d.children; State.cfg.seeded = seeded; await S.seed(); sort();
    },
  };
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  return S;
})();

// Dates are local calendar days, written 2026-01-31.
const dayStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dayStr(new Date());
const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); };
const weekDays = () => { const d = new Date(), back = (d.getDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => plusDays(i - back)); };

// ---- What children may see, and when each word comes back ----
const hasPicture = i => !!(i.role === 'sound' || i.hasPhoto || i.art || i.emoji);
const isReady = i => i.checked && i.hasAudio && hasPicture(i);
const readyItems = lesson => State.items.filter(i => isReady(i) && (lesson === undefined || i.lesson === lesson));
const GAP_DAYS = [0, 1, 2, 4, 8, 16];
const blankProg = () => ({ box: 0, due: '', ok: 0, miss: 0, said: 0, recent: [] });
const progOf = (c, id) => c.prog[id] || (c.prog[id] = blankProg());
// Known means right on two different days. Once earned it stays, so one slip never takes a star away.
const knows = p => !!p && (!!p.knew || p.box >= 2);
function mark(child, id, right) {
  if (State.gate && !State.gate()) return; // a question gone back to is not counted twice
  const p = progOf(child, id), keep = () => { if (knows(p)) p.knew = 1; }; keep(); p.recent = [...p.recent, right ? 1 : 0].slice(-6);
  if (right) { p.ok++; if (!p.due || p.due <= today()) { p.box = Math.min(5, p.box + 1); p.due = plusDays(GAP_DAYS[p.box]); } }
  // A miss moves the word back one step, not to the start, and brings it back tomorrow (today if it is brand new).
  else { p.miss++; p.box = Math.max(0, p.box - 1); p.due = p.box ? plusDays(1) : today(); }
  keep();
}
// Children who played before stars existed start with one for each thing they already did.
const starsOf = c => Number.isFinite(c.stars) ? c.stars : Object.values(c.prog).reduce((n, p) => n + p.ok + p.said, 0);
const isHard = p => !!p && p.recent.filter(x => !x).length >= 2;
