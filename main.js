'use strict';
(async () => {
  try { await Store.init(); } catch (e) { console.error(e); return show(h('div.empty', null, h('h1', null, 'The app could not open its storage'), h('p', null, 'If this is a private browsing window, open it in a normal one. Otherwise close the app and open it again.'))); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
  const only = State.children.length === 1 && State.children[0];
  // A phone with just one grown-up on it goes straight to their page.
  if (only && only.adult) { State.childId = only.id; homeScreen(); } else State.children.length ? whoScreen() : welcomeScreen();
  Family.start();
})();
