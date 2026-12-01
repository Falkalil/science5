// ===== ما مقدارُ الطاقةِ التي تستهلكُها المخلوقاتُ الحيّة؟ — العلوم · الصف الرابع · ص ١٠٩ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makeScissors, makeRuler, paperTex, AR } from '../../engine/ui.js';

const ROLE = [['الشمس', '☀️', '#ffe39a'], ['نبات', '🌱', '#d8f0c8'], ['آكلُ النبات', '🐇', '#fff0c8'], ['آكلُ اللحوم', '🦊', '#ffd8c8']];
const X = [-30, -10, 10, 30];
let cards = [], strip, piece1, piece2, sciss, len = [0, 0, 0, 0];
const emo = (x, e, X0, Y, sz) => { x.font = `${sz}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, X0, Y); };
function stripMesh(cm) { // شريطُ ورقٍ بطولِ cm (١ سم = ٠٫٤٥ وحدة في المشهد)
  const L = Math.max(0.2, cm * 0.45); const cv = document.createElement('canvas'); cv.width = Math.max(16, Math.round(cm * 20)); cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = '#f6e7a8'; c.fillRect(0, 0, cv.width, 64); c.fillStyle = '#7a5a00'; for (let k = 10; k < cm; k += 10) { const x = k / cm * cv.width; c.fillRect(x - 2, 0, 4, 40); } c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; for (let k = 10; k < cm; k += 10) c.fillText(String(k), k / cm * cv.width, 60);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.06, 2.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.castShadow = true; m.receiveShadow = true; m.userData.cm = cm; return m; }
const lbl = (i) => { const c = makeCard({ w: 7, h: 1.6, t: 0.04, color: '#ffffff', text: `${AR(len[i])} سم`, font: 70 }); c.rotation.x = -Math.PI / 2; c.position.set(X[i], 0.05, 16); scene.add(c); return c; };
startLab({
  short: 'انتقال الطاقة', title: 'ما مقدارُ الطاقةِ التي تستهلكُها المخلوقاتُ الحيّة؟', page: 109, grade: 'الرابع',
  materials: ['قلم تخطيط', 'أقلام تلوين', 'مقص', 'بطاقات', 'مسطرة مترية', 'شريط ورقي'],
  safety: 'أحذرُ عندَ استعمالِ المقصّ.',
  hyp: { lead: 'أعملُ نموذجًا يوضّحُ انتقالَ الطاقةِ من مخلوقٍ حيٍّ إلى آخرَ في النظامِ البيئيّ.', q: 'أتوقّعُ أنّ الطاقةَ التي تنتقلُ من مخلوقٍ إلى الذي يتغذّى عليه …',
    opts: [{ k: 'less', t: 'تقلُّ كثيرًا في كلِّ مرّة' }, { k: 'same', t: 'تبقى كما هي' }, { k: 'more', t: 'تزداد' }], good: 'less' },
  overview: [[0, 34, 52], [0, 2, 6]],
  build() {
    ROLE.forEach(([n, e, col], i) => { const c = makeCard({ w: 9, h: 7, t: 0.15, color: col, text: n, font: 72, draw: (x, w, h) => emo(x, e, w / 2, h * 0.38, h * 0.45) }); c.position.set(X[i], 3.6, -6); c.rotation.x = -0.25; scene.add(c); cards.push(c);
      const st = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 2), new THREE.MeshStandardMaterial({ color: 0x555b60, roughness: 0.5 })); st.position.set(X[i], 0.3, -5.6); scene.add(st); blob(st, 3, 0.4, false); });
    sciss = makeScissors(); sciss.position.set(0, 0.3, 24); scene.add(sciss);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 32), new THREE.MeshStandardMaterial({ map: paperTex('#f6e7a8'), roughness: 0.8 })); roll.rotation.x = Math.PI / 2; roll.position.set(-34, 1.6, 22); roll.castShadow = true; scene.add(roll); objs.roll = roll;
    const r = makeRuler(30); r.scale.x = 1.5; r.position.set(-8, 0.13, 30); scene.add(r);
  },
  steps: [
    { title: 'أكتبُ البطاقات', hint: 'البطاقات', target: () => cards[0], cam: [[0, 22, 34], [0, 3, -6]], text: 'أعملُ في مجموعةٍ من أربعةِ طلاب، وأكتبُ على البطاقاتِ: الشمس، نبات، آكلُ النبات، آكلُ اللحوم. ويأخذُ كلُّ طالبٍ بطاقة.',
      async run() { for (const c of cards) { await tween(300, (t) => c.position.y = 3.6 + Math.sin(t * Math.PI) * 1.5); sfx('tap'); } } },
    { title: 'أقيسُ شريطَ الطاقة', hint: 'لفّة الورق', target: () => objs.roll, cam: [[-4, 30, 40], [-4, 0, 16]], text: 'أقصُّ شريطًا من ورقِ التجليدِ طولُه مترٌ واحد ليمثّلَ كميّةَ الطاقة، وأضعُ علامةً عندَ كلِّ ١٠ سم.',
      async run() { strip = stripMesh(100); strip.position.set(-34 + 22.5, 0.1, 22); strip.scale.x = 0.01; scene.add(strip); sfx('foil', 1.5); await tween(1500, (t) => { strip.scale.x = Math.max(0.01, t); strip.position.x = -34 + 22.5 * t; }); await moveTo(sciss, [-34 + 45, 0.6, 22], 500); sfx('click'); await moveTo(sciss, [0, 0.3, 24], 400); addNote('شريط الطاقة', '١٠٠ سم، عليه علامة كلّ ١٠ سم'); } },
    { title: 'تمرّرُ الشمسُ الطاقةَ إلى النبات', hint: 'بطاقة الشمس', target: () => cards[0], cam: [[0, 34, 40], [0, 0, 8]], text: 'يمرّرُ الطالبُ الذي يحملُ بطاقةَ (الشمس) شريطَ الطاقةِ كاملًا إلى الطالبِ الذي يحملُ بطاقةَ (النبات).',
      async run() { await carry(strip, [X[0], 0.1, 8], null, { h: 4, ms: 800 }); len[0] = 100; await wait(300); await carry(strip, [X[1], 0.1, 8], null, { h: 4, ms: 900 }); len = [0, 100, 0, 0]; objs.l1 = lbl(1); addNote('النبات', 'حصل على الشريط كاملًا: ١٠٠ سم'); } },
    { title: 'يعطي النباتُ ١٠ سم لآكلِ النبات', hint: 'بطاقة النبات', target: () => cards[1], cam: [[0, 34, 40], [0, 0, 8]], text: 'يقطعُ الطالبُ الذي يحملُ بطاقةَ (النبات) ١٠ سم من الشريط، ويعطيه الطالبَ الذي يحملُ بطاقةَ (آكلِ النبات)، ويبقي الجزءَ الأكبرَ لديه.',
      async run() { await carry(sciss, [X[1] + 22.5 - 4.5, 0.6, 8], [0, 0, 0], { h: 3, ms: 700 }); sfx('click');
        scene.remove(strip); strip = stripMesh(90); strip.position.set(X[1] - 2.25, 0.1, 8); scene.add(strip); piece1 = stripMesh(10); piece1.position.set(X[1] + 20.25, 0.1, 8); scene.add(piece1);
        await carry(sciss, [0, 0.3, 24], [0, 0, 0], { h: 2, ms: 500 }); await carry(piece1, [X[2], 0.1, 8], null, { h: 4, ms: 900 }); len = [0, 90, 10, 0]; scene.remove(objs.l1); objs.l1 = lbl(1); objs.l2 = lbl(2); addNote('آكل النبات', 'حصل على ١٠ سم فقط، وبقي ٩٠ سم عند النبات'); } },
    { title: 'يعطي آكلُ النباتِ ١ سم لآكلِ اللحوم', hint: 'بطاقة آكل النبات', target: () => cards[2], cam: [[18, 22, 26], [18, 0, 8]], text: 'يقطعُ الطالبُ الذي يحملُ بطاقةَ (آكلِ النبات) ١ سم من الشريط، ويمرّرُه إلى الطالبِ الذي يحملُ بطاقةَ (آكلِ اللحوم)، ويبقي الجزءَ الأكبر.',
      async run() { await carry(sciss, [X[2] + 1.8, 0.6, 8], [0, 0, 0], { h: 3, ms: 700 }); sfx('click');
        scene.remove(piece1); piece1 = stripMesh(9); piece1.position.set(X[2] - 0.22, 0.1, 8); scene.add(piece1); piece2 = stripMesh(1); piece2.position.set(X[2] + 2.0, 0.1, 8); scene.add(piece2);
        await carry(sciss, [0, 0.3, 24], [0, 0, 0], { h: 2, ms: 500 }); await carry(piece2, [X[3], 0.1, 8], null, { h: 4, ms: 900 }); len = [0, 90, 9, 1]; scene.remove(objs.l2); objs.l2 = lbl(2); lbl(3); addNote('آكل اللحوم', 'حصل على ١ سم فقط'); await camTo([0, 34, 40], [0, 0, 8], 900); },
      q: [
        { p: 'أستنتج: لماذا يُقطعُ شريطُ الطاقةِ قبلَ تمريرِه؟', o: ['لأنّ كلَّ مخلوقٍ يستخدمُ معظمَ الطاقةِ في حياتِه ويفقدُ بعضَها حرارة، فلا ينتقلُ إلّا جزءٌ صغير', 'لأنّ الشريطَ طويلٌ جدًّا', 'لأنّ الحيواناتِ لا تحتاجُ إلى طاقة'], a: 0, ex: 'لأنّ كلَّ مخلوقٍ يستخدمُ معظمَ الطاقةِ في حياتِه ويفقدُ بعضَها حرارة، فلا ينتقلُ إلّا جزءٌ صغيرٌ منها إلى المخلوقِ التالي.' },
        { p: 'أستخدمُ الأرقام: كم حصلَ آكلُ اللحومِ مقارنةً بالنباتِ وآكلِ النبات؟', o: ['١ سم فقط، بينما حصلَ آكلُ النباتِ على ١٠ سم، والنباتُ على ١٠٠ سم', '١٠٠ سم مثلَ النبات', '١٠ سم مثلَ آكلِ النبات'], a: 0, ex: 'آكلُ اللحومِ حصلَ على ١ سم فقط، بينما آكلُ النباتِ حصلَ على ١٠ سم، والنباتُ على ١٠٠ سم.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> تنتقلُ الطاقةُ من الشمسِ إلى النبات، ثم إلى آكلِ النبات، ثم إلى آكلِ اللحوم. وفي كلِّ انتقالٍ لا يصلُ إلّا جزءٌ صغيرٌ من الطاقة (نحوُ العُشر)، لأنّ كلَّ مخلوقٍ يستهلكُ معظمَ طاقتِه في حياتِه.</p>',
  more: 'ما الذي أتوقّعُ حدوثَه إذا لم يصنعِ النباتُ الغذاء؟ أصمّمُ تجربةً لأستكشفَ ذلك.'
});
