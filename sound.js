'use strict';
// Shona is only ever played from a parent's recording. The device's own voice is
// used for short English instructions only, and can be turned off.
const Sound = (() => {
  const el = new Audio(); el.preload = 'auto';
  let finish = null, unlocked = false, rec = null, recToken = 0;
  const SILENT = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAAAAAA';
  // iPads only allow sound after a touch, so the first touch wakes the player.
  addEventListener('pointerup', () => { if (unlocked) return; unlocked = true; if (el.paused && !finish) { el.src = SILENT; el.play().catch(() => { unlocked = false; }); }
    try { if ('speechSynthesis' in window && State.cfg.readAloud !== false) speechSynthesis.speak(new SpeechSynthesisUtterance('')); } catch {} }, true);
  function stop() { if (finish) finish(false); el.pause(); try { speechSynthesis.cancel(); } catch {} }
  function playUrl(url, rate = 1) {
    stop(); if (!url) return Promise.resolve(false);
    return new Promise(ok => {
      const end = r => { if (finish !== end) return; finish = null; clearTimeout(t); el.onended = el.onerror = el.onpause = null; ok(r); };
      const t = setTimeout(() => { el.pause(); end(false); }, 30000);
      finish = end; el.onended = () => end(true); el.onerror = () => end(false);
      el.onpause = () => { if (el.paused && !el.ended) end(false); }; // a call or Siri stopped it: carry on, rather than wait
      el.src = url; el.defaultPlaybackRate = el.playbackRate = rate; el.play().catch(() => end(false));
    });
  }
  // Gives false if something else cut it off, so what was to follow it is left out.
  function english(text) {
    stop(); if (State.cfg.readAloud === false || isAdult() || !('speechSynthesis' in window)) return Promise.resolve();
    const v = speechSynthesis.getVoices().filter(v => v.localService && /^en/i.test(v.lang)); if (!v.length) return Promise.resolve();
    return new Promise(ok => {
      const u = new SpeechSynthesisUtterance(text); u.voice = v.find(x => /US/i.test(x.lang) && x.default) || v.find(x => /US/i.test(x.lang)) || v[0]; u.lang = u.voice.lang; u.rate = .95;
      const end = r => { if (finish !== end) return; finish = null; clearTimeout(t); ok(r !== false); };
      const t = setTimeout(end, Math.max(5000, text.length * 110)); finish = end; u.onend = u.onerror = end; speechSynthesis.speak(u);
    });
  }
  const RATE = 24000;
  async function decode(blob) { const ac = new (window.AudioContext || window.webkitAudioContext)(); try { return await ac.decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error('badfile'); } finally { ac.close().catch(() => {}); } }
  // One channel, 24000 samples a second. lowCut leaves out the rumble below a voice, which can hide a pause.
  async function samples(buf, lowCut) {
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * RATE)), RATE), src = off.createBufferSource(); src.buffer = buf; let from = src;
    if (lowCut) { from = off.createBiquadFilter(); from.type = 'highpass'; from.frequency.value = 150; src.connect(from); }
    from.connect(off.destination); src.start(); return (await off.startRendering()).getChannelData(0);
  }
  // Stretches of a recording, joined, evened out in loudness and written as a WAV file, so every device can play it.
  function clip(x, parts) {
    const n = parts.reduce((t, p) => t + p.b - p.a, 0), dv = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    let peak = 0, o = 44; for (const p of parts) for (let i = p.a; i < p.b; i++) peak = Math.max(peak, Math.abs(x[i])); const g = Math.min(8, .89 / (peak || 1));
    s(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, RATE, true); dv.setUint32(28, RATE * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); s(36, 'data'); dv.setUint32(40, n * 2, true);
    for (const p of parts) for (let i = p.a; i < p.b; i++, o += 2) dv.setInt16(o, Math.max(-1, Math.min(1, x[i] * g)) * 32767, true);
    return new Blob([dv.buffer], { type: 'audio/wav' });
  }
  // Tidy one recording: trim the silence at both ends.
  async function tidy(blob, uploaded) {
    let buf; try { buf = await decode(blob); } catch (e) { if (uploaded) throw e; return blob; }
    if (uploaded && buf.duration > 20) throw new Error('toolong');
    const x = await samples(buf); let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
    if (peak < .004) throw new Error('silent');
    const th = Math.max(.004, peak * .04); let a = 0, b = x.length - 1;
    while (a < b && Math.abs(x[a]) < th) a++; while (b > a && Math.abs(x[b]) < th) b--;
    return clip(x, [{ a: Math.max(0, a - RATE * .15 | 0), b: Math.min(x.length, b + RATE * .3 | 0) }]);
  }
  // Bring up a start that fades in. The boost is largest at the first sound, only ever goes down, and ends where the
  // voice first reaches its usual loudness. Null if the start is fine already.
  async function lift(blob) {
    const x = await samples(await decode(blob)), H = RATE / 100, n = Math.floor(x.length / H), e = [];
    for (let i = 0; i < n; i++) { let t = 0; for (let k = i * H; k < (i + 1) * H; k++) t += x[k] * x[k]; e.push(Math.sqrt(t / H)); }
    const loud = i => Math.max(...e.slice(Math.max(0, i - 4), i + 7)), top = [...e].sort((a, b) => b - a)[Math.floor(n * .1)] || 0; if (top < .001) return null;
    const first = e.findIndex(v => v > top * .06); let g = 5, end = first; const gain = [];
    for (let i = first; i < Math.min(n, first + 250); i++) { g = Math.min(g, Math.max(1, top * .95 / (loud(i) || 1e-9))); gain.push(g); end = i; if (g === 1) break; }
    if (!gain.length || gain[0] < 1.4) return null;
    const at = p => { const i = p / H - first; if (i <= 0) return gain[0]; if (i >= gain.length - 1) return p / H > end ? 1 : gain[gain.length - 1]; const k = i | 0; return gain[k] + (gain[k + 1] - gain[k]) * (i - k); };
    if (gain[gain.length - 1] > 1) for (let k = 0; k < gain.length; k++) gain[k] = 1 + (gain[k] - 1) * Math.min(1, (gain.length - 1 - k) / 20);
    const y = x.map((v, p) => v * at(p)); return clip(y, [{ a: 0, b: y.length }]);
  }
  // Cut one long recording into the lines that were read out, at the pauses between them. n: how many lines there should be.
  // It may find more or fewer than n. The parent then listens and puts that right.
  async function split(blob, n) {
    const buf = await decode(blob); if (buf.duration > 600) throw new Error('verylong');
    const x = await samples(buf), y = await samples(buf, true), HOP = RATE / 100, db = [];
    for (let i = 0; i + HOP * 2 <= y.length; i += HOP) { let e = 0; for (let k = i; k < i + HOP * 2; k++) e += y[k] * y[k]; db.push(10 * Math.log10(e / HOP / 2 + 1e-9)); }
    const parts = pieces(db, n); if (!parts.length) throw new Error('silent');
    // Leave a little room around each piece, but never reach into the next one.
    return { x, parts: parts.map((p, i) => ({ a: Math.max(i ? (parts[i - 1].b + p.a) / 2 : 0, p.a - 15) * HOP | 0, b: Math.min(i < parts.length - 1 ? (p.b + parts[i + 1].a) / 2 * HOP : x.length, (p.b + 30) * HOP) | 0 })) };
  }
  // db: loudness every hundredth of a second. The right level to call "voice" depends on the room and the phone, so
  // many are tried, and the answer that stays the same over the widest range wins. Finding n pieces counts extra.
  function pieces(db, n) {
    const order = [...db].sort((a, b) => a - b), at = q => order[Math.min(order.length - 1, order.length * q | 0)], top = at(.97), low = Math.max(at(.1) + 5, top - 42); if (!order.length || top < -58) return [];
    const tries = []; for (let t = low; t <= top - 7; t += 1.5) { const r = lines(db, t, n), last = tries[tries.length - 1]; if (last && last.count === r.length) last.all.push(r); else tries.push({ count: r.length, all: [r] }); }
    const score = g => g.count ? g.all.length * (g.count === n ? 1.6 : 1 / (1 + Math.abs(g.count - n) / 2)) : 0, best = tries.sort((a, b) => score(b) - score(a))[0];
    return best && best.count ? best.all[best.all.length / 3 | 0] : [];
  }
  function lines(db, level, n) {
    let runs = [], s = -1;
    for (let i = 0; i <= db.length; i++) { const on = i < db.length && db[i] > level; if (on && s < 0) s = i; if (!on && s >= 0) { const l = runs[runs.length - 1]; if (l && s - l.b < 12) l.b = i; else runs.push({ a: s, b: i }); s = -1; } }
    // Drop clicks, taps and breaths: short or quiet, and on their own.
    const loud = r => { let m = -99; for (let i = r.a; i < r.b; i++) m = Math.max(m, db[i]); return m; }, best = Math.max(...runs.map(loud)), near = (r, q) => q && Math.max(q.a - r.b, r.a - q.b) < 25;
    runs = runs.filter((r, i) => (r.b - r.a >= 9 && loud(r) > best - 20) || near(r, runs[i - 1]) || near(r, runs[i + 1])); if (runs.length < 2) return runs;
    // A pause inside a phrase is short. The pauses between lines are the longest ones, and much alike.
    const gaps = runs.slice(1).map((r, i) => r.a - runs[i].b), long = [...gaps].sort((a, b) => b - a), k = Math.min(n - 1, long.length), usual = long[(k - 1) >> 1] || 0, kth = long[k - 1] || 0, after = long[k] || 0;
    const cut = kth >= Math.max(45, usual * .35) && kth >= after * 1.3 && after < usual * .5 ? kth : Math.max(45, usual * .5), out = [runs[0]];
    gaps.forEach((g, i) => { if (g >= cut) out.push({ ...runs[i + 1] }); else out[out.length - 1] = { a: out[out.length - 1].a, b: runs[i + 1].b }; });
    return out;
  }
  async function start(maxMs, onAuto) {
    stop(); cancel(); const token = ++recToken;
    if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('nomic');
    // Android phones clean up the voice, and need a moment to settle: the first words can come out quiet, as if fading in.
    // So there the plain microphone is used. clip() evens out the loudness afterwards. iPads are left as they were.
    const android = /Android/.test(navigator.userAgent), clean = !android;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: clean, noiseSuppression: clean, autoGainControl: clean } });
    if (token !== recToken) { stream.getTracks().forEach(t => t.stop()); throw new Error('cancelled'); }
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
    let mr; try { mr = new MediaRecorder(stream, type ? { mimeType: type } : {}); } catch (e) { stream.getTracks().forEach(t => t.stop()); throw e; }
    const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise(ok => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); ok(new Blob(chunks, { type: mr.mimeType || type || 'audio/mp4' })); }; });
    mr.start(); rec = { mr, done, timer: setTimeout(onAuto, maxMs) }; if (android) await new Promise(ok => setTimeout(ok, 350)); // the microphone wakes up before anyone is told to speak
    if (token !== recToken) throw new Error('cancelled');
  }
  async function finishRec(whole) { const r = rec; if (!r) return null; rec = null; clearTimeout(r.timer); if (r.mr.state !== 'inactive') r.mr.stop(); const b = await r.done; return whole ? b : tidy(b); }
  function cancel() { recToken++; const r = rec; rec = null; if (r) { clearTimeout(r.timer); if (r.mr.state !== 'inactive') r.mr.stop(); } }
  // A short happy two-note chime for right answers, made here so it goes through the same player.
  let chimeUrl; function chime() {
    if (!chimeUrl) {
      const r = 24000, n = r * .5 | 0, dv = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      s(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, r, true); dv.setUint32(28, r * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); s(36, 'data'); dv.setUint32(40, n * 2, true);
      const note = (t, f) => t < 0 ? 0 : Math.sin(2 * Math.PI * f * t) * Math.min(1, t * 200) * Math.exp(-t * 9);
      for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, (note(i / r, 784) + note(i / r - .13, 1175)) * 9000 * Math.min(1, (n - i) / 1200), true);
      chimeUrl = URL.createObjectURL(new Blob([dv.buffer], { type: 'audio/wav' }));
    }
    return playUrl(chimeUrl);
  }
  return { chime, lift, fromFile: f => tidy(f, true), split, clip, pieces, stop, playUrl, english, item: async (i, rate) => playUrl(await Store.url('a:' + i.id), rate), start, finishRec, cancel, recording: () => !!rec };
})();
