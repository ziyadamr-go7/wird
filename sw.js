const V = 'wird-v10';
const SHELL = ['./', 'index.html', 'styles.css', 'i18n.js', 'app.js', 'manifest.webmanifest','adhkar.json', 'asma.json', 'quiz.json', 'stories-index.json', 'themes.json', 'shaarawy.json', 'shaarawy.js',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'rec-minshawi.jpg', 'rec-yasser.jpg', 'rec-nuaina.jpg', 'mosque.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('wird-v') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'api.alquran.cloud' || u.hostname === 'api.aladhan.com' || u.hostname === 'cdn.islamic.network') return; // app handles its own data cache
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
    return;
  }
  if (u.hostname.endsWith('googleapis.com') || u.hostname.endsWith('gstatic.com')) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
  }
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./'))); });
