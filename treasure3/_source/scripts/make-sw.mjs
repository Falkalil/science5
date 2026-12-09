// يولّد sw.js بقائمة كل ملفات البناء ليعمل التطبيق دون إنترنت بعد أول تحميل
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
const dist = new URL('../dist/', import.meta.url).pathname;
const files = [];
const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(relative(dist, p)); } };
walk(dist);
const list = files.filter(f => f !== 'sw.js').map(f => './' + f.split('\\').join('/'));
const hash = createHash('md5'); for (const f of files) hash.update(readFileSync(join(dist, f))); const v = hash.digest('hex').slice(0, 10);
writeFileSync(join(dist, 'sw.js'), `// رحلة صائدي الكنز – عامل الخدمة (عمل دون إنترنت)
const CACHE = 'treasure3-${v}';
const FILES = ${JSON.stringify(['./', ...list])};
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
`);
console.log('sw.js:', list.length + 1, 'ملفًا، الإصدار', v);
