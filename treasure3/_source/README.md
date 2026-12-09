# رحلة صائدي الكنز – علوم الصف الثالث (مصدر اللعبة)

- React + TypeScript + Tailwind CSS، تطبيق PWA يعمل دون إنترنت.
- بنك الأسئلة منفصل عن الواجهة: `public/data/bank.json` (في النسخة المنشورة: `treasure3/data/bank.json`).
- يُولَّد البنك من بيانات الكتابين التفاعليين: `node scripts/build-bank.mjs <science5> <science-s2>`.
- البناء: `npm install && npm run build` ثم انسخ محتوى `dist/` إلى `treasure3/` (والصور والخطوط من النسخة المنشورة).
