// يعمل الكتاب دون إنترنت: كلُّ ملفٍّ يُحفظ في الذاكرة المؤقتة ويُقدَّم منها
const CACHE = 'sci6-v25';
const CORE = ['./js/pen.js', './', './index.html', './manifest.webmanifest', './fonts/tajawal.css', './js/app.js', './js/data.js', './js/kit.js', './js/lesson.js', './js/nafes.js', './js/practice.js', './js/vlab.js', './js/assist.js', './js/assistant.js', './js/lessons6a.js', './js/lessons6b.js', './js/lessons6c.js', './js/lessons6d.js', './js/lessons6e.js', './js/lessons6f.js', './js/models1.js', './js/models2.js', './js/models4.js', './js/models6a.js', './js/models6b.js', './js/three.module.min.js', './js/addons/controls/OrbitControls.js', './js/offline.js', './precache.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(CACHE.replace(/v\d+$/, '')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res && res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
