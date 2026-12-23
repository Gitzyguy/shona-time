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
  function playUrl(url) {
    stop(); if (!url) return Promise.resolve(false);
    return new Promise(ok => {
      const end = r => { if (finish !== end) return; finish = null; clearTimeout(t); el.onended = el.onerror = null; ok(r); };
      const t = setTimeout(() => { el.pause(); end(false); }, 30000);
      finish = end; el.onended = () => end(true); el.onerror = () => end(false);
      el.src = url; el.play().catch(() => end(false));
    });
  }
  function english(text) {
    stop(); if (State.cfg.readAloud === false || !('speechSynthesis' in window)) return Promise.resolve();
    const v = speechSynthesis.getVoices().filter(v => v.localService && /^en/i.test(v.lang)); if (!v.length) return Promise.resolve();
    return new Promise(ok => {
      const u = new SpeechSynthesisUtterance(text); u.voice = v.find(x => /US/i.test(x.lang) && x.default) || v.find(x => /US/i.test(x.lang)) || v[0]; u.lang = u.voice.lang; u.rate = .95;
      const end = () => { if (finish !== end) return; finish = null; clearTimeout(t); ok(); };
      const t = setTimeout(end, 5000); finish = end; u.onend = u.onerror = end; speechSynthesis.speak(u);
    });
  }
  // Tidy a recording: trim silence, even out loudness, save as WAV so every device can play it.
  async function tidy(blob, uploaded) {
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); let buf;
    try { buf = await ac.decodeAudioData(await blob.arrayBuffer()); } catch { if (uploaded) throw new Error('badfile'); return blob; } finally { ac.close().catch(() => {}); }
    if (uploaded && buf.duration > 20) throw new Error('toolong');
    const rate = 24000, off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * rate)), rate), src = off.createBufferSource();
    src.buffer = buf; src.connect(off.destination); src.start();
    const x = (await off.startRendering()).getChannelData(0);
    let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
    if (peak < .004) throw new Error('silent');
    const th = Math.max(.004, peak * .04); let a = 0, b = x.length - 1;
    while (a < b && Math.abs(x[a]) < th) a++; while (b > a && Math.abs(x[b]) < th) b--;
    a = Math.max(0, a - rate * .15 | 0); b = Math.min(x.length, b + rate * .3 | 0);
    const n = b - a, g = Math.min(8, .89 / peak), dv = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); s(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[a + i] * g)) * 32767, true);
    return new Blob([dv.buffer], { type: 'audio/wav' });
  }
  async function start(maxMs, onAuto) {
    stop(); cancel(); const token = ++recToken;
    if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('nomic');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (token !== recToken) { stream.getTracks().forEach(t => t.stop()); throw new Error('cancelled'); }
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
    let mr; try { mr = new MediaRecorder(stream, type ? { mimeType: type } : {}); } catch (e) { stream.getTracks().forEach(t => t.stop()); throw e; }
    const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise(ok => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); ok(new Blob(chunks, { type: mr.mimeType || type || 'audio/mp4' })); }; });
    mr.start(); rec = { mr, done, timer: setTimeout(onAuto, maxMs) };
  }
  async function finishRec() { const r = rec; if (!r) return null; rec = null; clearTimeout(r.timer); if (r.mr.state !== 'inactive') r.mr.stop(); return tidy(await r.done); }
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
  return { chime, fromFile: f => tidy(f, true), stop, playUrl, english, item: async i => playUrl(await Store.url('a:' + i.id)), start, finishRec, cancel, recording: () => !!rec };
})();
