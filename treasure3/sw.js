// رحلة صائدي الكنز – عامل الخدمة (عمل دون إنترنت)
const CACHE = 'treasure3-103da4875c';
const FILES = ["./","./assets/index-BQ1p5i_Z.js","./assets/index-DLGa4-pb.css","./assets/xlsx-DFCGu4-A.js","./data/bank.json","./fonts/tajawal-arabic-400-normal.woff2","./fonts/tajawal-arabic-500-normal.woff2","./fonts/tajawal-arabic-700-normal.woff2","./fonts/tajawal-arabic-800-normal.woff2","./fonts/tajawal-latin-400-normal.woff2","./fonts/tajawal-latin-500-normal.woff2","./fonts/tajawal-latin-700-normal.woff2","./fonts/tajawal-latin-800-normal.woff2","./fonts/tajawal.css","./icon-192.png","./icon-512.png","./img/chest.webp","./img/explorers.webp","./img/s1-026.webp","./img/s1-036.webp","./img/s1-052.webp","./img/s1-062.webp","./img/s1-080.webp","./img/s1-090.webp","./img/s1-106.webp","./img/s1-116.webp","./img/s1-134.webp","./img/s1-142.webp","./img/s1-156.webp","./img/s1-166.webp","./img/s2-012.webp","./img/s2-022.webp","./img/s2-036.webp","./img/s2-046.webp","./img/s2-064.webp","./img/s2-076.webp","./img/s2-092.webp","./img/s2-102.webp","./img/s2-120.webp","./img/s2-130.webp","./img/s2-146.webp","./img/s2-156.webp","./img/s2-168.webp","./index.html","./manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('treasure3-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // بنك الأسئلة: الشبكة أولًا (لتصل التحديثات) ثم النسخة المحفوظة
  if (url.pathname.endsWith('/data/bank.json')) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)));
});
