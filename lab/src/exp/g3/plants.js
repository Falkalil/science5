// ===== فيمَ تتشابهُ النباتات؟ — العلوم · الصف الثالث · ص ٣٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makePot, makeLeaf, makeMagnifier, lenses, lensPose, shadowAll } from '../../engine/ui.js';
// نباتٌ بأوراقٍ وجذورٍ مختلفة: tap = جذرٌ وتديّ، وإلّا جذورٌ ليفيّة
function plant({ leaf, n, h, tap, stem = 0x4f7f2f, rot = 2.4, tilt = -0.9 }) {
  const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, h, 10), new THREE.MeshStandardMaterial({ color: stem, roughness: 0.5 })); st.position.y = h / 2; g.add(st);
  for (let i = 0; i < n; i++) { const pv = new THREE.Group(); pv.position.y = 1 + i * (h - 1.5) / n; pv.rotation.y = i * rot; const lf = makeLeaf(leaf); lf.rotation.x = tilt; pv.add(lf); g.add(pv); }
  const rm = new THREE.MeshStandardMaterial({ color: 0xd9c49a, roughness: 0.9 });
  if (tap) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.45, 5, 12), rm); t.rotation.x = Math.PI; t.position.y = -2.5; g.add(t); for (let i = 0; i < 8; i++) { const a = R(0, 6.28), y = -R(0.8, 4); const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, y, 0), V3(Math.cos(a) * 1, y - 0.4, Math.sin(a) * 1), V3(Math.cos(a) * 1.8, y - 1, Math.sin(a) * 1.8)]), 8, 0.05, 4), rm); g.add(r); } }
  else for (let i = 0; i < 22; i++) { const a = R(0, 6.28), rr = R(0.6, 2.2); const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(Math.cos(a) * rr * 0.4, -1, Math.sin(a) * rr * 0.4), V3(Math.cos(a) * rr, -2.4, Math.sin(a) * rr), V3(Math.cos(a + 0.4) * rr * 1.2, -3.4, Math.sin(a + 0.4) * rr * 1.2)]), 14, 0.06, 4), rm); g.add(r); }
  shadowAll(g); return g;
}
const P = [
  { name: 'نباتُ الفاصولياء', o: { leaf: { w: 3.4, l: 4.2, curl: 0.2, droop: 0.15, color: '#3f8f3a' }, n: 7, h: 9, tap: true }, leaf: 'عريضةٌ بيضيّة', root: 'جذرٌ رئيسٌ وتديّ تتفرّعُ منه جذورٌ صغيرة' },
  { name: 'نباتُ القمح', o: { leaf: { w: 0.6, l: 9, curl: 0.05, droop: 0.5, color: '#6aa63a', vein: '#b8d88a' }, n: 9, h: 6, tap: false, rot: 0.7, tilt: -0.35, stem: 0x7aa64a }, leaf: 'طويلةٌ رفيعةٌ شريطيّة', root: 'جذورٌ ليفيّةٌ كثيرةٌ متشابهة' },
  { name: 'نباتُ النعناع', o: { leaf: { w: 2.4, l: 3, curl: 0.3, droop: 0.1, color: '#2f7d3a', serrate: 0.12 }, n: 10, h: 8, tap: false, rot: Math.PI / 2 }, leaf: 'صغيرةٌ مسنّنةُ الحافّة', root: 'جذورٌ ليفيّةٌ رفيعة' }];
let pots = [], plants = [], mag, L;
startLab({
  short: 'تراكيب النباتات', title: 'فيمَ تتشابهُ النباتات؟', page: 37, grade: 'الثالث',
  materials: ['عدسة مكبّرة', '٣ نباتات'], safety: 'أسحبُ النباتاتِ برفقٍ من التربة، وأغسلُ يديَّ بعدَ النشاط.',
  hyp: { lead: 'أقارنُ بينَ تراكيبِ نباتاتٍ مختلفة.', q: 'أتوقّعُ أنّ معظمَ النباتاتِ لها …', opts: [{ k: 'parts', t: 'جذورٌ وساقٌ وأوراق' }, { k: 'leaves', t: 'أوراقٌ فقط' }, { k: 'none', t: 'أجزاءٌ لا تتشابهُ أبدًا' }], good: 'parts' },
  overview: [[0, 22, 40], [0, 6, 0]],
  build() { P.forEach((p, i) => { const pot = makePot({ r: 4, h: 6 }); pot.position.set(-14 + i * 14, 0, 0); scene.add(pot); blob(pot, 6, 0.5, false); pots.push(pot); const pl = plant(p.o); pl.position.set(-14 + i * 14, 5.2, 0); scene.add(pl); plants.push(pl); });
    mag = makeMagnifier(); mag.group.position.set(18, 0.75, 14); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(), dist: 4, fov: 30, k: 0 }; lenses.push(L); },
  steps: [
    { title: 'ألاحظُ الأوراق', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 20, 36], [0, 8, 0]], text: 'أنظرُ بدقّةٍ إلى كلٍّ من النباتاتِ الثلاثة. هل جميعُها لها أوراق؟ أقارنُ بينَ أشكالِ الأوراق.',
      async run() { for (const [i, pl] of plants.entries()) { const x = -14 + i * 14; L.target.set(x + 2, 10, 1); const cp = [x + 2, 14, 20]; camTo(cp, [x, 9, 0], 800); const ps = lensPose(L.target, cp, 0.4); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 800 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(1200); addNote(P[i].name, 'الأوراق: ' + P[i].leaf); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [18, 0.75, 14], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 700 }); },
      q: [{ p: 'هل جميعُ النباتاتِ لها أوراق؟ وهل أشكالُها متشابهة؟', o: ['جميعُها لها أوراق، لكنّ أشكالَها مختلفة', 'بعضُها فقط له أوراق', 'جميعُ الأوراقِ لها الشكلُ نفسُه'], a: 0, ex: 'جميعُ النباتاتِ الثلاثةِ لها أوراقٌ خضراء، لكنّ أشكالَها مختلفة: عريضة، وطويلةٌ رفيعة، وصغيرةٌ مسنّنة.' }] },
    { title: 'أستنتج: ماذا تحتَ التربة؟', hint: 'النباتات', target: () => plants[0], cam: [[0, 18, 38], [0, 6, 0]], text: 'أيُّ أجزاءِ النباتِ ينمو تحتَ سطحِ التربة؟ أسحبُ النباتاتِ برفقٍ وأقارنُ بينها.',
      async run() { sfx('sand', 1.5); await Promise.all(plants.map((pl, i) => moveTo(pl, [-14 + i * 14, 12, 4], 1400))); await camTo([0, 14, 34], [0, 9, 2], 800); P.forEach((p) => addNote(p.name, 'الجذور: ' + p.root)); },
      q: [{ p: 'فيمَ تتشابهُ الجذورُ في النباتاتِ كلِّها؟ وفيمَ تختلف؟', o: ['كلُّها تنمو تحتَ التربةِ وتثبّتُ النبات، لكنّ بعضَها وتديٌّ وبعضَها ليفيّ', 'لا توجدُ جذورٌ لبعضِ النباتات', 'جميعُ الجذورِ متطابقة'], a: 0, ex: 'الجذورُ تنمو تحتَ سطحِ التربةِ في النباتاتِ كلِّها، وتثبّتُ النباتَ وتمتصُّ الماء، لكنّ شكلَها يختلف: جذرٌ وتديّ أو جذورٌ ليفيّة.' }] },
    { title: 'ألاحظُ مرّةً ثانية', hint: 'النباتات', target: () => plants[1], cam: [[0, 16, 34], [0, 9, 2]], text: 'أنظرُ إلى النباتاتِ مرّةً ثانية. ما الأجزاءُ الأخرى التي توجدُ في كلِّ نبات؟ أسجّلُ ملاحظاتي.',
      async run() { for (const pl of plants) { await tween(600, (t) => pl.rotation.y = t * 1.2); } addNote('السيقان', 'لكلّ نبات ساق تحمل الأوراق؛ بعضها أسمك وأطول من بعض'); },
      q: [{ p: 'أستنتج: ما الأجزاءُ التي توجدُ في معظمِ النباتات؟', o: ['الجذورُ والساقُ والأوراق', 'الأزهارُ فقط', 'الأشواك'], a: 0, ex: 'الجذورُ والساقُ والأوراق؛ فللنباتاتِ جذورٌ تنمو تحتَ التربة، وساقٌ، وأوراقٌ خضراء.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تتشابهُ معظمُ النباتاتِ في أنّ لها جذورًا تنمو تحتَ التربة، وساقًا، وأوراقًا خضراء، لكنّها تختلفُ في أشكالِ هذه الأجزاءِ وأحجامِها.</p>',
  more: 'أجرّب: هل يمكنُ أن تعيشَ النباتاتُ المختلفةُ الشكلِ في الظروفِ نفسِها؟ كيف يمكنُ أن أتحقّقَ من ذلك؟ أضعُ خطّةً وأجرّبُها.'
});
