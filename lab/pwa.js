// تثبيت المعمل الافتراضي كتطبيق + تنزيل التجارب للعمل دون إنترنت
(function () {
  var me = document.currentScript, BASE = new URL('./', me.src).href, UI = me.getAttribute('data-ui') || 'none';
  var CACHE = 'sci-lab-v1';
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var key = function (url) { var u = new URL(url, BASE); u.search = ''; u.hash = ''; if (/\/index\.html$/.test(u.pathname)) u.pathname = u.pathname.slice(0, -10); return u.href; };
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(function () {});
  }
  if (UI === 'none' || !('caches' in window)) return;

  var css = '.pwa{width:min(760px,92vw);margin:6px auto 4px;padding:14px 16px;border-radius:18px;background:#13262c;border:1px solid rgba(127,240,220,.25);display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;font-family:inherit;color:#eef4f5}' +
    '.pwa .t{flex:1 1 100%;text-align:center;font-size:14px;opacity:.9}' +
    '.pwa button{font-family:inherit;font-weight:800;font-size:14.5px;border:0;border-radius:12px;padding:10px 14px;cursor:pointer;background:#7ff0dc;color:#0f1d22}' +
    '.pwa button.o{background:transparent;color:#7ff0dc;border:1px solid #7ff0dc}.pwa button.ok{background:#1f4d44;color:#bff8ec;cursor:default}' +
    '.pwa .dl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;flex:1 1 100%}.pwa .dl .w{grid-column:1/-1}.pwa .dl button{padding:9px 6px;font-size:14px}' +
    '.pwa button:disabled{opacity:.75}.pwa .ios{flex:1 1 100%;font-size:13.5px;text-align:center;opacity:.85;display:none;line-height:1.8}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('section'); box.className = 'pwa';
  box.innerHTML = '<div class="t">📲 ثبّت المعمل على جهازك واستخدمه دون إنترنت</div>' +
    '<button class="inst" hidden>تثبيت المعمل</button><div class="dl"></div>' +
    '<div class="ios">على آيفون/آيباد: افتح الصفحة في Safari ← زر المشاركة <b>⬆︎</b> ← «إضافة إلى الشاشة الرئيسية»</div>';
  var main = document.querySelector('main'); main.parentNode.insertBefore(box, main);

  // زر التثبيت
  var inst = box.querySelector('.inst'), deferred = null;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (standalone) { box.querySelector('.t').textContent = '✅ المعمل مثبّت — نزّل التجارب لتعمل دون إنترنت'; }
  else if (isIOS) { box.querySelector('.ios').style.display = 'block'; }
  if (/android/i.test(navigator.userAgent) && !standalone) { var ap = document.createElement('a'); ap.href = 'https://github.com/Falkalil/science5/raw/downloads/sciencelab.apk'; ap.textContent = '🤖 أو حمّل تطبيق أندرويد (APK)'; ap.style.cssText = 'flex:1 1 100%;text-align:center;color:#7ff0dc;font-weight:800;font-size:14px'; box.appendChild(ap); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; inst.hidden = false; });
  inst.onclick = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; inst.hidden = true; }); };
  window.addEventListener('appinstalled', function () { inst.hidden = true; });

  // أزرار التنزيل دون إنترنت
  fetch(BASE + 'offline.json').then(function (r) { return r.json(); }).then(function (data) {
    var dl = box.querySelector('.dl'), grades = data.grades;
    var here = UI === 'grade' ? (location.pathname.match(/grade(\d)/) || [])[1] : null;
    var list = here ? [here] : Object.keys(grades).concat(['all']);
    list.forEach(function (g) {
      var files = g === 'all' ? [].concat.apply([], Object.keys(grades).map(function (k) { return grades[k].files; })) : grades[g].files;
      var mb = g === 'all' ? data.totalMB : grades[g].mb;
      var label = g === 'all' ? 'تنزيل المعمل كاملًا (' + AR(mb) + ' م.ب)' : here ? 'تنزيل تجارب هذا الصف للعمل دون إنترنت (' + AR(mb) + ' م.ب)' : 'الصف ' + grades[g].name;
      var b = document.createElement('button'); var W = g === 'all' || here ? ' w' : ''; b.className = (g === 'all' ? '' : 'o') + W; b.textContent = '⬇ ' + label; dl.appendChild(b);
      var done = function () { b.className = 'ok' + W; b.disabled = true; b.textContent = '✓ ' + (g === 'all' ? 'المعمل كامل جاهز دون إنترنت' : here ? 'تجارب هذا الصف جاهزة دون إنترنت' : 'الصف ' + grades[g].name); };
      caches.open(CACHE).then(function (c) { return Promise.all(files.map(function (f) { return c.match(key(f)); })); })
        .then(function (h) { if (h.every(Boolean)) done(); });
      b.onclick = function () {
        if (!navigator.onLine) { alert('يلزم الاتصال بالإنترنت مرة واحدة لتنزيل التجارب.'); return; }
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
        b.disabled = true; var n = 0, fail = 0;
        caches.open(CACHE).then(function (c) {
          return files.reduce(function (p, f) {
            return p.then(function () {
              return c.match(key(f)).then(function (hit) {
                return hit || fetch(new URL(f, BASE).href, { cache: 'no-cache' }).then(function (res) { if (!res.ok) throw 0; return c.put(key(f), res); });
              }).catch(function () { fail++; }).then(function () { n++; b.textContent = '⏳ جارٍ التنزيل ' + AR(n) + ' / ' + AR(files.length); });
            });
          }, Promise.resolve());
        }).then(function () {
          if (fail) { b.disabled = false; b.textContent = '↻ أعد المحاولة (تعذّر ' + AR(fail) + ' ملف)'; }
          else { done(); if (g === 'all') dl.querySelectorAll('button').forEach(function (x) { if (x !== b && !x.disabled) { x.className = 'ok'; x.disabled = true; x.textContent = '✓ ' + x.textContent.replace(/^⬇ /, ''); } }); }
        });
      };
    });
  }).catch(function () {});
})();
