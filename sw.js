const ROOT = new URL('./', self.location.href);
const PREFIX = 'sproutcare:' + ROOT.pathname + ':';
const CACHE = PREFIX + '5.3-responsive-v1';
const INDEX = new URL('index.html', ROOT).href;
const ASSETS = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname)) return;
  if (e.request.mode === 'navigate' && (u.pathname === ROOT.pathname || u.pathname === new URL(INDEX).pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(e.request);
        if (!r.ok) throw new Error('Network response unavailable');
        try { await c.put(INDEX, r.clone()); } catch (_) {}
        return r;
      } catch (_) { return (await c.match(INDEX)) || Response.error(); }
    })());
    return;
  }
  if (ASSETS.some(a => new URL(a, ROOT).pathname === u.pathname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch:true})).then(r => r || fetch(e.request)));
  }
});
