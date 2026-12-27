const CACHE = 'mohaya-v3';
const F = 'https://www.gstatic.com/firebasejs/11.0.2/firebase-';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-180.png', F + 'app.js', F + 'auth.js', F + 'firestore.js',
  'https://cdnjs.cloudflare.com/ajax/libs/Sortable/1.15.2/Sortable.min.js'];
const CDN = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url), own = url.origin === location.origin;
  if (req.method !== 'GET' || !(own || CDN.includes(url.hostname))) return;
  const net = () => fetch(req, own ? { cache: 'no-cache' } : {}).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.respondWith(own ? net().catch(() => caches.match(req, { ignoreSearch: true })) : caches.match(req).then(hit => hit || net()));
});
