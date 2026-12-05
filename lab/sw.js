// المعمل الافتراضي يعمل دون إنترنت: الواجهات تُحفظ عند التثبيت، والتجارب تُحفظ عند فتحها أو عند «التنزيل للعمل دون إنترنت»
const CACHE = 'sci-lab-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './pwa.js', './offline.json',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './grade1/', './grade2/', './grade3/', './grade4/', './grade5/', './grade6/'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('sci-lab-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// «grade1/» و«grade1/index.html» نفس الصفحة
const key = url => { const u = new URL(url); u.search = ''; u.hash = ''; if (u.pathname.endsWith('/index.html')) u.pathname = u.pathname.slice(0, -10); return u.href; };

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const k = key(r.url);
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(k);
    // تحديث في الخلفية عند توفر الإنترنت (طلب شرطي خفيف إن لم يتغيّر الملف)
    const net = fetch(r.url, { cache: 'no-cache' }).then(res => { if (res && res.ok) c.put(k, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(async () => (r.mode === 'navigate' && (await c.match(key(new URL('./', self.registration.scope).href)))) || Response.error());
  }));
});
