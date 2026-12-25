'use strict';
// Keeps a copy of the app files so it works with no internet. Change V on every release.
const V = 'shona-time-v19', FILES = ['./', 'index.html', 'style.css', 'content.js', 'art.js', 'store.js', 'sound.js', 'ui.js', 'family.js', 'play.js', 'adult.js', 'parent.js', 'main.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Only this app's old copies are removed; other apps on the same address are left alone.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('shona-time-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
