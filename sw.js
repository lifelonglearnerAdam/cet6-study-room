/* Cache the static study material only, never external audio, PDFs or user input. */
'use strict';
const prefix = 'cet6-study-room-shell-';
const cacheName = prefix + 'daily-practice-1';
const assets = ["assets/daily.js", "assets/daily.css", "assets/app.js", "assets/handbook.js", "assets/hosted.js", "assets/library.js", "assets/long.js", "assets/objective.js", "assets/phone-qr.png", "assets/studios.js", "assets/style.css", "assets/supplement.css", "assets/tips.js", "assets/transcripts.js", "assets/urban-chart.png", "assets/workspace.css", "assets/workspace.js", "data/archive-notes.js", "data/archive.js", "data/archive.json", "data/corpus.json", "data/cues.js", "data/exam-pack-1.js", "data/exam-pack-2.js", "data/exam-pack-3.js", "data/exam-pack-4.js", "data/exam-pack-5.js", "data/listening-topics.js", "data/notes.js", "data/practice.js", "data/scripts-1.js", "data/scripts-2.js", "data/techniques.js", "data/translation-more.js", "data/translation.js", "data/vocab.js", "data/writing-forms.js", "data/writing-more.js", "data/writing.js", "index.html"];
const base = self.registration.scope;
const allowed = new Set(assets.map(p => new URL(p,base).href));
const shell = new URL('index.html',base).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName)
    .then(c => c.addAll([...allowed].map(url => new Request(url,{cache:'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(n => n.startsWith(prefix) && n !== cacheName).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const u = new URL(event.request.url); u.hash = ''; u.search = '';
  const key = (u.href === base && event.request.mode === 'navigate') ? shell : u.href;
  if (!allowed.has(key)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith((async () => {
      const c = await caches.open(cacheName);
      try {
        const response = await fetch(event.request, {cache:'no-cache',signal:AbortSignal.timeout(4500)});
        if (response.ok) return response;
      } catch {}
      return await c.match(key) || fetch(event.request);
    })());
    return;
  }
  event.respondWith(caches.open(cacheName).then(c => c.match(key))
    .then(hit => hit || fetch(event.request)));
});
