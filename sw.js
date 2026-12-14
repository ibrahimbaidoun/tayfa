// Offline support. Tayfa's own files load from the network first, so updates arrive,
// and fall back to the cache when there is no connection. Fonts and the Supabase
// library are cached after first use. Supabase API calls are never cached.
const CACHE = 'tayfa-v9';
const SHELL = ['./', 'index.html', 'config.js', 'real.js', 'live.js', 'i18n.js', 'admin.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'];
const RUNTIME = ['fonts.googleapis.com', 'fonts.gstatic.com', 'esm.sh'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))));
    return;
  }

  if (RUNTIME.includes(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});

// Tapping a notification opens Tayfa on the screen it is about.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const hash = '#' + (e.notification.data?.hash || 'notifs');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.registration.scope));
    if (open) { open.navigate(self.registration.scope + hash).catch(() => {}); return open.focus(); }
    return self.clients.openWindow(self.registration.scope + hash);
  }));
});
