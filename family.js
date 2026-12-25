'use strict';
// Family sharing. One device records and sends. The others look for something new when they open, and follow it.
// It is all kept in one private GitHub repository. This is the only place the app ever talks to, and only once a
// parent has set it up. Everything is locked on this device before it leaves (AES-GCM), so what GitHub holds cannot be read.
// The GitHub key and the lock stay in this device's cfg and in the setup file, and never go into a backup file.
const BUILD = 22; // the number in sw.js. A device that has just updated looks again, in case it was too old for some of the words.
const Family = (() => {
  const API = 'https://api.github.com/repos/Gitzyguy/shona-family/', README = 'Recordings for Shona Time, written by the app. They are locked and only open on the family\'s own devices.\n';
  let branch = 'main', pending = null, running = null, last = 0, waiting = null;
  const cfg = () => State.cfg.share || null, sending = () => !!cfg() && cfg().role === 'send', following = () => !!cfg() && cfg().role === 'get';
  const save = more => Store.cfg('share', { ...cfg(), ...more });
  const fail = (code, msg) => Object.assign(new Error(msg), { code }), damaged = () => fail('bad', 'The shared recordings could not be read. Send them again from the device you record on.');
  async function call(key, path, { body, method, raw } = {}) {
    let r; try { r = await fetch(API + path, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { Authorization: 'Bearer ' + key, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }); if (r.ok) return raw ? await r.arrayBuffer() : await r.json(); }
    catch { throw fail('offline', 'There is no internet right now. Please try again later.'); }
    if (r.status === 401) throw fail('key', 'The family key no longer works. It may have run out or been cancelled, so make a new one.');
    if (r.status === 429 || (r.status === 403 && (r.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(await r.text().catch(() => ''))))) throw fail('slow', 'GitHub asked the app to slow down. Please try again in a few minutes.');
    if (r.status === 403) throw fail('readonly', 'This key can only read. The device you record on needs the key that can also write.');
    if (r.status === 404) throw fail('missing', 'This key cannot open the family storage. Check that it was made for shona-family.');
    if (r.status === 409 || r.status === 422) throw fail('raced', 'Another device was sending at the same moment. Please try again.');
    throw fail('server', 'GitHub is having trouble right now. Please try again later.');
  }

  // ---- The lock ----
  const to64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, from64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const newLock = () => to64(crypto.getRandomValues(new Uint8Array(32))), lockOk = t => typeof t === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(t);
  const lockKey = t => crypto.subtle.importKey('raw', from64(t), 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function shut(lock, text) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lockKey(lock), new TextEncoder().encode(text))), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return to64(out); }
  async function unlock(lock, buf) { try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, await lockKey(lock), buf.slice(12))); } catch { throw fail('lock', 'This device has a different lock from the one that sent the recordings. Make a new setup file on the device you record on, and load it here.'); } }
  const print = async text => to64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))); // equal prints mean nothing new

  // The recordings and photos on this device, one bundle for each group of words. Always written in the same order.
  async function bundles() {
    const f = await Store.wordsData(), of = new Map(f.items.map(i => [i.id, i.lesson])), sets = {}, out = [];
    for (const k of Object.keys(f.media).sort()) { const g = of.get(k.slice(2)); if (g !== undefined) (sets[g] = sets[g] || {})[k] = { type: f.media[k].type, data: f.media[k].data }; }
    for (const m of Object.values(sets)) { const text = JSON.stringify(m); out.push({ text, print: await print(text) }); }
    return { f, out };
  }
  const head = async key => (await call(key, `git/ref/heads/${branch}`)).object.sha;
  async function packAt({ key, lock }, rev) {
    let t; try { t = await call(key, `contents/pack.bin?ref=${rev}`, { raw: true }); } catch (e) { if (e.code === 'missing') return null; throw e; }
    const text = await unlock(lock, t); let p; try { p = JSON.parse(text); } catch { throw damaged(); }
    if (!p || p.app !== 'shona-time' || p.kind !== 'pack' || !Array.isArray(p.parts) || !Array.isArray(p.items)) throw damaged();
    if (p.version !== 1) throw fail('old', 'The recordings were sent by a newer version of the app. Close and reopen the app, then try again.');
    return p;
  }
  // Sends everything new in one step, so the other devices never see half of it.
  async function send(say = () => {}, force) {
    const { key, lock, rev } = cfg(), edits = Store.edits(); say('Looking at what is new…');
    const from = await head(key); let old = null; try { old = await packAt(cfg(), from); } catch (e) { if (e.code !== 'lock' && e.code !== 'bad') throw e; if (!force) throw fail('newer', 'Recordings are already there that this device cannot open.'); }
    if (old && from !== rev && !force) throw fail('newer', `Something else was sent on ${old.made}, with ${old.items.filter(i => i.hasAudio).length} recordings.`);
    const count = l => l.filter(i => i.hasAudio).length, mine = count(State.items); if (old && !force && mine < count(old.items)) throw fail('fewer', `The family has ${count(old.items)} recordings now. This device has only ${mine}.`);
    const { f, out } = await bundles(), have = new Map((old ? old.parts : []).map(p => [p.print, p.sha])), fresh = out.filter(b => !have.has(b.print)); let n = 0;
    const put = async text => (await call(key, 'git/blobs', { body: { content: await shut(lock, text), encoding: 'base64' } })).sha;
    for (const b of fresh) { say(`Sending ${++n} of ${fresh.length}…`); have.set(b.print, await put(b.text)); }
    say('Finishing…');
    const parts = out.map(b => ({ print: b.print, sha: have.get(b.print) })), pack = await put(JSON.stringify({ app: 'shona-time', kind: 'pack', version: 1, made: today(), seeded: f.seeded, items: f.items, parts })), file = (path, sha) => ({ path, mode: '100644', type: 'blob', sha });
    const tree = await call(key, 'git/trees', { body: { tree: [{ path: 'README.md', mode: '100644', type: 'blob', content: README }, file('pack.bin', pack), ...parts.map(p => file(`media/${p.sha}.bin`, p.sha))] } });
    const c = await call(key, 'git/commits', { body: { message: 'Update from the app', tree: tree.sha, parents: [from] } });
    await call(key, `git/refs/heads/${branch}`, { method: 'PATCH', body: { sha: c.sha, force: false } });
    await save({ rev: c.sha, at: today() }); if (Store.edits() === edits) await Store.cfg('unsent', false);
    return { bundles: fresh.length, recordings: f.items.filter(i => i.hasAudio).length };
  }
  // What the recording device sent last, if this device does not have it yet. Only the bundles that changed are fetched.
  async function fetchNew(at, rev, build) {
    const now = await head(at.key); if (now === rev && build === BUILD) return null;
    const p = await packAt(at, now); if (!p) return { rev: now, none: true };
    const mine = new Map((await bundles()).out.map(b => [b.print, b.text])), media = {};
    for (const x of p.parts) {
      if (!x || !/^[0-9a-f]{40}$/.test(x.sha)) throw damaged(); let text = mine.get(x.print);
      if (text === undefined) { text = await unlock(at.lock, await call(at.key, `git/blobs/${x.sha}`, { raw: true })); if (await print(text) !== x.print) throw damaged(); }
      Object.assign(media, JSON.parse(text));
    }
    return { rev: now, d: Store.check({ ...p, kind: 'words', media }) };
  }
  async function put(got) { if (got.d) await Store.restore(got.d); await save({ rev: got.rev, build: BUILD, ...(got.d ? { at: today() } : {}), error: '' }); await Store.cfg('unsent', false); }
  // Looks quietly, and gives back what went wrong, if anything. The children can always carry on with what is here.
  function look() {
    if (!following()) return Promise.resolve(''); if (running) return running; last = Date.now();
    return running = (async () => { try { const c = cfg(), got = await fetchNew(c, c.rev, c.build); if (!following() || cfg().key !== c.key) return '';
      if (got && got.none) await save({ rev: got.rev, build: BUILD }); else if (got) { pending = got; settle(); } if (cfg().error) await save({ error: '' }); return ''; }
      catch (e) { if (e.code !== 'offline' && following()) await save({ error: e.message }).catch(() => {}); return e.message; } finally { running = null; } })();
  }
  // New words go in only on a resting screen, never in the middle of a game. Changes made on this device by hand are not overwritten unasked.
  async function settle() {
    if (!pending || !waiting || waiting.no !== screenNo || State.cfg.unsent) return; const got = pending, w = waiting; pending = null; $app().inert = true;
    try { await put(got); if (w.no === screenNo) w.draw(); toast('New words have arrived.'); } catch (e) { console.error(e); } finally { $app().inert = !!document.querySelector('.sheet'); }
  }
  const canWrite = key => call(key, 'git/blobs', { body: { content: '', encoding: 'utf-8' } }); // an empty note that belongs to nothing
  return {
    cfg, sending, following, send, look, save, lockOk, blocked: () => !!pending && !!State.cfg.unsent,
    // Called by the screens where new words may be put in.
    resting(draw) { waiting = { no: screenNo, draw, day: today() }; settle(); },
    async take() { const got = pending; pending = null; if (got) await put(got); return !!got; },
    // The device that records. One that was following keeps the same lock, so the others need nothing new.
    async startSending(key) { await head(key); await canWrite(key); const c = cfg(); pending = null; await Store.cfg('share', { role: 'send', key, lock: c && c.lock || newLock(), rev: c && c.rev || '', ...(c && c.role === 'send' ? { at: c.at, readKey: c.readKey || '' } : {}) }); },
    // A full backup was put back on a device that follows: fetch what was sent last on top of it.
    async again() { await save({ rev: '' }); await Store.cfg('unsent', false); const bad = await look(); await this.take(); return bad; },
    peek: at => fetchNew(at, '', 0),
    async startFollowing(at, got) { pending = null; await Store.cfg('share', { role: 'get', key: at.key, lock: at.lock }); await put(got); },
    // The key for the other devices must not be able to change anything.
    async readOnly(key) { await head(key); try { await canWrite(key); } catch (e) { if (e.code === 'readonly') return true; throw e; } return false; },
    stop: () => { pending = null; return Store.cfg('share', null); }, keyOk: k => /^github_pat_\w{20,}$/.test(k), test: b => { branch = b; },
    // Also draws a home screen again if it was left open overnight.
    start() { look(); document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (waiting && waiting.no === screenNo && waiting.day !== today()) waiting.draw(); if (Date.now() - last > 300000) look(); }); addEventListener('online', look); },
  };
})();
