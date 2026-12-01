// ===== ماذا تأكلُ الحيوانات؟ — العلوم · الصف الثاني · ص ٨٥ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makePencil, emoji, AR } from '../../engine/ui.js';
const S = [['الشمس', '#ffd54f', '☀️'], ['الأعشاب', '#81c784', '🌿'], ['الجرادة', '#a1887f', '🦗'], ['الطائر', '#e57373', '🐦']];
let strips = [], rings = [], pen;
function ring(col, emo) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 1024, 128); for (let i = 0; i < 4; i++) emoji(x, emo, 128 + i * 256, 64, 96); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.8, 48, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = true; return m; }
startLab({
  short: 'السلسلة الغذائية', title: 'ماذا تأكلُ الحيوانات؟', page: 85, grade: 'الثاني',
  materials: ['أشرطةٌ ورقيّةٌ ملوّنة', 'أقلامُ تلوين', 'مادّةٌ لاصقة'], safety: 'أستعملُ المادّةَ اللاصقةَ بحذرٍ وأغسلُ يديَّ بعدَها.',
  hyp: { lead: 'أكوّنُ سلسلةً غذائيّةً وأرتّبُ مخلوقاتِها.', q: 'أتوقّعُ أنّ أوّلَ السلسلةِ الغذائيّةِ هو …', opts: [{ k: 'sun', t: 'الشمس' }, { k: 'bird', t: 'الطائر' }, { k: 'grass', t: 'الجرادة' }], good: 'sun' },
  overview: [[0, 26, 28], [0, 0, 0]],
  build() { S.forEach(([n, c], i) => { const s = makeCard({ w: 15, h: 2, t: 0.03, text: '', color: c }); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.05, -8 + i * 3.4); scene.add(s); strips.push(s); });
    pen = makePencil(0x333333, 12); pen.position.set(14, 0.5, 6); pen.rotation.set(0, 0.4, Math.PI / 2); scene.add(pen); },
  steps: [
    { title: 'أفكّر', hint: 'الأشرطة', target: () => strips[0], cam: [[0, 24, 22], [0, 0, -3]], text: 'تساعدُ الشمسُ النباتاتِ على النموّ. أيُّ الحيواناتِ تأكلُ النباتات، وأيُّها يأكلُ الحيواناتِ التي تأكلُ النباتات؟', async run() { await wait(300); },
      q: [{ p: 'أيُّ الحيوانينِ يأكلُ الأعشاب؟', o: ['الجرادة', 'الطائر'], a: 0, ex: 'الجرادةُ تأكلُ الأعشاب، والطائرُ يأكلُ الجرادة.' }] },
    { title: 'أرسمُ على الأشرطة', hint: 'القلم', target: () => pen, cam: [[0, 24, 22], [0, 0, -3]], text: 'أرسمُ الشمسَ على الشريطِ الأصفر، والأعشابَ على الأخضر، وجرادةً على البنّيّ، وطائرًا على الأحمر.',
      async run() { for (const [i, s] of strips.entries()) { await carry(pen, [4, 2, -8 + i * 3.4], [0, 0.4, 0.7], { h: 1.5, ms: 400 }); sfx('foil', 0.6); await tween(600, (k) => { pen.position.x = 4 - k * 8; }); s.userData.paint('', (x, w, h) => { for (let j = 0; j < 4; j++) emoji(x, S[i][2], w * (0.14 + j * 0.24), h / 2, h * 0.75); x.fillStyle = '#123'; }); }
        await carry(pen, [14, 0.5, 6], [0, 0.4, Math.PI / 2], { h: 2, ms: 500 }); } },
    { title: 'أعملُ السلسلة', hint: 'الأشرطة', target: () => strips[0], cam: [[0, 16, 26], [0, 4, 0]], text: 'التتابع: أعملُ سلسلةً من الأشرطة، وألصقُها بحسبِ ترتيبِها في سلسلةِ الغذاء.',
      async run() { for (const [i, s] of strips.entries()) { const r = ring(S[i][1], S[i][2]); r.position.copy(s.position); r.scale.set(0.01, 1, 0.01); scene.add(r); rings.push(r);
          await tween(500, (k) => { s.scale.x = 1 - k; r.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); }); s.visible = false; sfx('tap', 0.5);
          await carry(r, [9 - i * 4.4, 2.7, 0], [0, i % 2 ? 0 : Math.PI / 2, Math.PI / 2], { h: 3, ms: 700 }); }
        addNote('ترتيب السلسلة', S.map((s) => s[0]).join(' ← ')); },
      q: [{ p: 'ما ترتيبُ الأشرطةِ في سلسلتي؟', o: ['الشمس ← الأعشاب ← الجرادة ← الطائر', 'الطائر ← الشمس ← الجرادة ← الأعشاب', 'الأعشاب ← الطائر ← الشمس ← الجرادة'], a: 0, ex: 'الشمس (أصفر) ← الأعشاب (أخضر) ← الجرادة (بنّيّ) ← الطائر (أحمر).' }] },
    { title: 'أتواصل', hint: 'السلسلة', target: () => rings[0], cam: [[0, 10, 18], [2, 3, 0]], text: 'أصفُ ترتيبَ السلسلةِ الغذائيّةِ التي كوّنتُها.', async run() { for (const r of rings) { await moveTo(r, [r.position.x, 4, r.position.z], 250); await moveTo(r, [r.position.x, 2.7, r.position.z], 250); } },
      q: [{ p: 'لماذا تأتي الشمسُ أوّلًا؟', o: ['لأنّها تساعدُ النباتاتِ على النموِّ وصنعِ غذائِها، والنباتاتُ غذاءُ الحيوانات', 'لأنّها أكبرُ شيء', 'لأنّ الطائرَ يأكلُها'], a: 0, ex: 'لأنّ الشمسَ تساعدُ النباتاتِ على النموِّ وصنعِ غذائِها، والنباتاتُ غذاءُ الحيوانات.' }] }
  ],
  concl: '<p><b>أستنتج:</b> السلسلةُ الغذائيّةُ تبيّنُ مَن يأكلُ مَن: تبدأُ بالشمسِ التي تساعدُ النباتاتِ على النموّ، ثم حيوانٍ يأكلُ النباتات (الجرادة)، ثم حيوانٍ يأكلُ ذلك الحيوان (الطائر).</p>',
  more: 'أكرّرُ النشاطَ مع ثلاثةِ حيواناتٍ أخرى، وأبيّنُ كيف أرتّبُ الحيواناتِ في السلسلةِ الغذائيّة.'
});
