// ===== أحدّدُ أكثرَ النواقلِ الحيويةِ خطورة — العلوم · الصف الرابع · ص ١٥١ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makeSheet, RoundedBoxGeometry, canvasTex, noise, shadowAll } from '../../engine/ui.js';

const A = [['الفأر', '🐀', 'الطاعون، وداءُ البريميّات'], ['الكلب', '🐕', 'داءُ الكَلَب'], ['الخفّاش', '🦇', 'داءُ الكَلَب']];
const B = [['البعوض', '🦟', 'الملاريا، وحمّى الضنك'], ['الذبابة المنزلية', '🪰', 'الكوليرا، والتيفوئيد'], ['ذبابة الرمل', '🦟', 'داءُ الليشمانيات']];
const emo = (x, e, X, Y, sz) => { x.font = `${sz}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, X, Y); };
let board, laptop, screenTex, cards = [], tA, tB, rA = 0, rB = 0;
const drawTable = (title, list, n) => (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.09}px Tajawal`; x.fillText(title, w / 2, h * 0.09);
  x.font = `800 ${h * 0.065}px Tajawal`; x.fillStyle = '#0d5f57'; x.fillText(title.includes('حشرات') ? 'اسمُ الحشرة' : 'اسمُ الحيوان', w * 0.75, h * 0.24); x.fillText('المرضُ المنقول', w * 0.3, h * 0.24);
  x.strokeStyle = '#aaa'; x.beginPath(); x.moveTo(w * 0.55, h * 0.18); x.lineTo(w * 0.55, h * 0.95); x.stroke();
  list.slice(0, n).forEach(([a, e, d], i) => { const y = h * (0.42 + i * 0.18); x.fillStyle = '#123'; x.font = `700 ${h * 0.065}px Tajawal`; x.fillText(a, w * 0.75, y); x.fillStyle = '#b4232c'; x.font = `700 ${h * 0.05}px Tajawal`; x.fillText(d, w * 0.3, y); }); };
startLab({
  short: 'النواقل الحيوية', title: 'أحدّدُ أكثرَ النواقلِ الحيويةِ خطورة', page: 151, grade: 'الرابع',
  materials: ['مواقع إلكترونية موثوقة ومصادر معلومات للبحث وجمع المعلومات'],
  safety: 'أبحثُ في مواقعَ موثوقةٍ بإشرافِ معلّمي، وأذكرُ مصادرَ معلوماتي.',
  hyp: { lead: 'أيُّهما أشدُّ خطورة: الحيواناتُ الناقلةُ للمرضِ أم الحشراتُ الناقلةُ للمرض؟', q: 'أتوقّعُ أنّ الأشدَّ خطورةً هي …', opts: [{ k: 'ins', t: 'الحشراتُ الناقلةُ للمرض' }, { k: 'ani', t: 'الحيواناتُ الناقلةُ للمرض' }], good: 'ins' },
  overview: [[0, 30, 48], [0, 12, -12]],
  build() {
    board = new THREE.Mesh(new THREE.BoxGeometry(70, 34, 1), new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#b98a58'; c.fillRect(0, 0, w, h); noise(c, w, h, 9000, '#6a4a2a', 0.1, 0.4, 1, 3); }), roughness: 0.95 }));
    board.position.set(0, 30, -40.3); scene.add(board);
    tA = makeSheet(30, 26, drawTable('المجموعة (أ): الحيواناتُ الناقلةُ للمرض', A, 0)); tA.position.set(16, 30, -39.7); scene.add(tA);
    tB = makeSheet(30, 26, drawTable('المجموعة (ب): الحشراتُ الناقلةُ للمرض', B, 0)); tB.position.set(-16, 30, -39.7); scene.add(tB);
    laptop = new THREE.Group(); const al = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3 });
    const base = new THREE.Mesh(new RoundedBoxGeometry(22, 1, 15, 3, 0.4), al); base.position.y = 0.5; laptop.add(base);
    const kb = new THREE.Mesh(new THREE.PlaneGeometry(19, 8), new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.6 })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 1.02, -0.8); laptop.add(kb);
    const lid = new THREE.Group(); const lb = new THREE.Mesh(new RoundedBoxGeometry(22, 15, 0.6, 3, 0.3), al); lb.position.y = 7.5; lid.add(lb);
    screenTex = canvasTex(1024, 640, (c, w, h) => { c.fillStyle = '#f4f7fa'; c.fillRect(0, 0, w, h); c.fillStyle = '#0d6b62'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; c.font = '800 36px Tajawal'; c.textAlign = 'center'; c.fillText('موسوعةٌ صحّيةٌ موثوقة', w / 2, 46); c.fillStyle = '#123'; c.font = '700 34px Tajawal'; c.fillText('ابحثْ: نواقلُ الأمراض', w / 2, 200); c.strokeStyle = '#0d6b62'; c.lineWidth = 4; c.strokeRect(w * 0.15, 240, w * 0.7, 70); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(20, 13), new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.5 })); scr.position.set(0, 7.6, 0.32); lid.add(scr); lid.position.set(0, 1, -7.2); lid.rotation.x = -0.25; laptop.add(lid);
    laptop.position.set(0, 0, 10); shadowAll(laptop); scene.add(laptop); blob(laptop, 14, 0.5, false);
  },
  steps: [
    { title: 'أرسمُ الجدولين', hint: 'لوحة الحائط', target: () => board, cam: [[0, 30, 24], [0, 30, -40]], text: 'أرسمُ جدولين: المجموعة (أ) الحيواناتُ الناقلةُ للمرض، والمجموعة (ب) الحشراتُ الناقلةُ للمرض (الاسم – المرضُ المنقول).',
      async run() { sfx('foil', 1.5); await wait(1200); } },
    { title: 'أبحثُ مع مجموعتي', hint: 'الحاسوب', target: () => laptop, cam: [[0, 22, 34], [0, 8, 6]], text: 'أتعاونُ مع أفرادِ مجموعتي، وأبحثُ عن أكثرِ الحيواناتِ والحشراتِ الناقلةِ للمرض.',
      async run() {
        const all = [...A.map((a) => [a, 'A']), ...B.map((b) => [b, 'B'])];
        for (const [[n, e, d], grp] of all) {
          screenTex.image.getContext('2d') && (() => { const c = screenTex.image.getContext('2d'), w = 1024, h = 640; c.fillStyle = '#f4f7fa'; c.fillRect(0, 70, w, h - 70); emo(c, e, w * 0.78, 300, 180); c.fillStyle = '#123'; c.font = '800 56px Tajawal'; c.textAlign = 'right'; c.fillText(n, w * 0.62, 240); c.font = '700 40px Tajawal'; c.fillStyle = '#b4232c'; c.fillText('ينقلُ: ' + d, w * 0.62, 330); c.fillStyle = '#556'; c.font = '600 28px Tajawal'; c.fillText('المصدر: وزارة الصحة — منظمة الصحة العالمية', w * 0.62, 420); screenTex.needsUpdate = true; })();
          sfx('click'); await wait(700);
          if (grp === 'A') { rA++; tA.userData.redraw(drawTable('المجموعة (أ): الحيواناتُ الناقلةُ للمرض', A, rA)); } else { rB++; tB.userData.redraw(drawTable('المجموعة (ب): الحشراتُ الناقلةُ للمرض', B, rB)); }
          addNote(n, d);
        }
        await camTo([0, 30, 24], [0, 30, -40], 1100);
      } },
    { title: 'أقارنُ نتائجَ المجموعات', hint: 'لوحة الحائط', target: () => board, cam: [[0, 30, 24], [0, 30, -40]], text: 'أقارنُ بينَ نتائجِ مجموعتي ونتائجِ المجموعاتِ الأخرى.', async run() { await wait(300); },
      q: [
        { p: 'أفسّرُ البيانات: أيُّهما أكثرُ نقلًا للمرضِ في نتائجي؟', o: ['الحشراتُ كالبعوضِ والذبابِ تنقلُ أمراضًا كثيرةً واسعةَ الانتشار', 'الحيواناتُ لا تنقلُ أيَّ مرض', 'لا تنقلُ الحشراتُ الأمراض'], a: 0, ex: 'تختلفُ حسبَ البحث؛ فالحشراتُ كالبعوضِ والذبابِ تنقلُ أمراضًا كثيرةً كالملاريا والكوليرا، والحيواناتُ كالفئرانِ والكلابِ تنقلُ أمراضًا أخرى كالطاعونِ وداءِ الكَلَب.' },
        { p: 'كيف أحمي نفسي من النواقلِ الحيوية؟', o: ['أحافظُ على النظافة، وأتخلّصُ من المياهِ الراكدة، وأغطّي الطعام، وأبتعدُ عن الحيواناتِ الضالّة', 'أتركُ الطعامَ مكشوفًا', 'ألمسُ الحيواناتِ الضالّة'], a: 0, ex: 'النظافةُ والتخلّصُ من المياهِ الراكدةِ وتغطيةُ الطعامِ والابتعادُ عن الحيواناتِ الضالّةِ تقلّلُ من انتقالِ الأمراض.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> تنقلُ بعضُ الحيواناتِ والحشراتِ الأمراضَ إلى الإنسان؛ فالبعوضُ ينقلُ الملاريا، والذبابُ ينقلُ الكوليرا، والفئرانُ تنقلُ الطاعون. وتُعدُّ الحشراتُ من أخطرِ النواقلِ لكثرتِها وانتشارِها، ونقي أنفسَنا منها بالنظافة.</p>',
  more: 'هل تتأثّرُ نواقلُ المرضِ الحيوية، وقدرتُها على نقلِ الأمراضِ بظروفِ البيئةِ التي تعيشُ فيها؟ أضعُ خطّةً للتحقّقِ من ذلك.'
});
