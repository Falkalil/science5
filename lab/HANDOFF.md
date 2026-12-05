# المعمل الافتراضي للعلوم — ملف التسليم

تصميم: أ. فهد الشيخي · العلوم · الصف السادس · الفصل الدراسي الأول

## الهدف
معمل افتراضي ثلاثي الأبعاد واقعي جدًّا لتجارب كتاب العلوم (Three.js)، كل تجربة ملف HTML واحد يعمل بدون إنترنت على الجوال والكمبيوتر، بالعربية (RTL)، بخطوات الكتاب نفسها وأسئلته.

## الحالة الحالية
| التجربة | الصفحة | الحالة |
|---|---|---|
| ما درجاتُ الحرارةِ التي تحفّزُ نموَّ الخميرة؟ | ٩٣ | ✅ منشورة: `lab/grade6/yeast.html` |
| كيف تبدو الخلايا؟ (الفلّين) | ٢٣ | ⏳ لم تُبنَ |
| فيمَ تختلفُ الخلايا النباتيةُ عن الحيوانية؟ (الإلوديا وخلايا الخدّ) | ٣٣ | ⏳ لم تُبنَ |
| كيف يؤثّرُ الضوءُ في النباتات؟ (رقائق الألومنيوم) | ٧٩ | ⏳ لم تُبنَ |
| تجارب أخرى مناسبة للمعمل: الأمعاء الغليظة، العضلات، أنواع التربة، المصابيح | — | ⏳ |

نصوص الخطوات والأسئلة والإجابات لكل تجربة موجودة في `grade6/js/lessons6a.js … lessons6f.js` داخل الحقل `explore` لكل درس.

## بنية الكود (`lab/src`)
```
pilot/            تجربة الخميرة الأصلية (تعمل ومُختبرة)
  scene.js        المشهد والأدوات والجسيمات
  main.js         الخطوات والحركة والواجهة
  index.html      القالب
engine/           المحرّك المشترك (مفصول من التجربة الأولى، لم يُختبر بعد)
  core.js         المحرّك، الإضاءة، الغرفة والطاولة، زجاج بفرينل، ماء شفّاف،
                  Beaker، Particles، ظلال التلامس blob، makeMagnifier،
                  makeMicroscope، makeDropper، lcdTex، canvasTex
  ui.js           tween/moveTo/carry، الصوت sfx، camTo، العدسات المكبّرة،
                  نظام الخطوات والأسئلة، المجهر العامّ openMicro، الدفتر، startLab(cfg)
  index.html      قالب عامّ يُملأ من cfg
exp/              ملف لكل تجربة جديدة (فارغ حاليًّا)
build.py          يبني تجربة الخميرة
buildx.py         يبني أي تجربة: python3 buildx.py cells → dist/cells.html
```

### البناء
```
npm i three@0.170.0 esbuild
python3 buildx.py <اسم_التجربة>
```
يحتاج إلى خطوط Tajawal من مجلد `fonts/` في المستودع (المسار داخل buildx.py).

### شكل ملف التجربة `exp/<name>.js`
```js
import { startLab, THREE, V3, scene, objs, carry, moveTo, tween, wait, camTo, sfx,
         addNote, openMicro, makeMicroscope, makeMagnifier, lenses, lensPose, blob } from '../engine/ui.js';
startLab({
  short: 'شكل الخلايا', title: 'كيف تبدو الخلايا؟', page: 23,
  materials: ['قطعة فلّين', 'عدستان مكبّرتان', 'شريحة جاهزة', 'مجهر مركّب'],
  safety: 'أتعاملُ مع الأدواتِ الزجاجيّةِ بحذر.',
  hyp: { lead: '«…»', q: 'نصّ الفرضيّة مع … مكان الاختيار', opts: [{k:'a',t:'…'},{k:'b',t:'…'}], good: 'a' },
  overview: [[0, 40, 82], [-3, 4, 0]],
  build() { /* إنشاء الأدوات في المشهد وتخزينها في objs */ },
  steps: [{ title, text, hint, tip?, target: () => objs.x, cam: [[pos],[look]],
            async run() {…}, q?: [{ p, o: [...], a: 0, ex }], async after?() {…} }],
  concl: '<p>…</p>', more: '…'
});
```
عيّنات المجهر: `openMicro([{ k, name, draw(ctx, S, mag, t), live?, labels?: {40: [[px,py,tx,ty,'اسم'],…]} }])`.

## قواعد الجودة
- واقعية عالية: إضاءة ACES وظلال ناعمة، زجاج بفرينل (`glassMaterial`)، ماء بالـ transmission، ظلال تلامس تحت الأدوات.
- لا تضع جسمًا شفافًا بالـ transmission داخل جسم آخر بالـ transmission (يظهر إزاحة خاطئة). للماء داخل وعاء آخر استخدم `glassMaterial` بلون.
- النص العربي على CanvasTexture لا يُعكس (بدون scale(-1,1)).
- كل خطوة: الطالب يضغط الأداة أو زر «نفّذ»، تتحرك الأداة بحركة واقعية، ثم سؤال من الكتاب مع تغذية راجعة.
- الاختبار: `?fast` في الرابط يسرّع الزمن للاختبار الآلي.
- الحقوق: «تصميم: أ. فهد الشيخي».
- النشر: `science5/lab/grade6/<name>.html` ونسخة للتنزيل في `download/lab6-<name>.html`.

## تحديث: الصفوف ١–٦ مكتملة (الفصل الأول)
- الصف الأول (١١) `lab/grade1/` — المصادر `lab/src/exp/g1/`
- الصف الثاني (١٢) `lab/grade2/` — المصادر `lab/src/exp/g2/`
- الصف الثالث (١٢) `lab/grade3/` — المصادر `lab/src/exp/g3/`
- أدوات الصفوف الأولية المشتركة في `lab/src/engine/kids.js` (choose, picCard, makePlant, makeRock, makeFish, makeBowl).
- البناء: `python3 build_grade.py <g> src/exp/g<g>n dist/g<g>` ثم `python3 make_hub.py <g> src/exp/g<g>n dist/g<g>`.

## التثبيت والعمل دون إنترنت (PWA)
- `lab/manifest.webmanifest` + `lab/sw.js` (ذاكرة `sci-lab-v1`) + `lab/pwa.js` + الأيقونات + `lab/offline.json`.
- الواجهات تُحفظ عند أول زيارة، وكل تجربة تُحفظ عند فتحها؛ وفي الصفحة الرئيسية وصفحة كل صف أزرار «تنزيل … للعمل دون إنترنت».
- **بعد أي بناء جديد لتجربة أو فهرس** شغّل: `python3 lab/src/pwa_inject.py` (يعيد حقن الروابط ويحدّث offline.json والأيقونات).
- عند تغيير ملفات CORE في sw.js ارفع رقم النسخة `sci-lab-vN` في sw.js و pwa.js معًا.

## تطبيق أندرويد (sciencelab.apk)
- يُبنى من قالب APK كتاب العلوم (نفس مشغّل WebView) باسم حزمة مستقل `sa.scilab.app` واسم «معمل العلوم» — السكربتات في `lab/src/apk/`.
- الأصول = صفحات المعمل بلا كتلة PWA، وروابط `gradeN/` تصبح `gradeN/index.html`.
- التوقيع: v1 بـ jarsigner ثم محاذاة + v2 بـ `sign_apk.py`. مفتاح التوقيع `lab.p12` عند أ. فهد (لا يُرفع للمستودع)؛ أي تحديث للتطبيق يجب أن يوقَّع بالمفتاح نفسه وبرقم versionCode أعلى.
- يُرفع إلى فرع `downloads`.
