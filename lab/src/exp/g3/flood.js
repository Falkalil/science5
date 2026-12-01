// ===== كيف يؤثّرُ الفيضانُ في النباتات؟ — العلوم · الصف الثالث · ص ١١٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makePlant, makeCard, makeRuler, AR } from '../../engine/ui.js';
let P = [], cyl, ruler, pools = [];
const ML = [60, 60, 120], LB = ['أ', 'ب', 'ج'];
startLab({
  short: 'الفيضان والنبات', title: 'كيف يؤثّرُ الفيضانُ في النباتات؟', page: 117, grade: 'الثالث',
  materials: ['٣ نباتات متشابهة', 'مخبار مدرّج', 'ماء', 'مسطرة'], safety: 'أمسحُ الماءَ إذا انسكب، وأغسلُ يديَّ بعدَ لمسِ التربة.',
  hyp: { lead: 'ماذا يحدثُ للنباتِ إذا زوّدتُه بكميّةٍ كبيرةٍ من الماء؟', q: 'أتوقّعُ أنّ النباتَ الذي ينمو أكثرَ هو …', opts: [{ k: 'b', t: 'النباتُ (ب): ٦٠ مل يوميًّا' }, { k: 'c', t: 'النباتُ (ج): ١٢٠ مل يوميًّا' }, { k: 'a', t: 'النباتُ (أ): ٦٠ مل أسبوعيًّا' }], good: 'b' },
  overview: [[0, 22, 40], [0, 6, 0]],
  build() { for (let i = 0; i < 3; i++) { const p = makePlant({ leaves: 6 }); p.position.set(12 - i * 12, 0, 0); scene.add(p); blob(p, 6, 0.5, false); P.push(p); const lb = makeCard({ w: 3, h: 3, text: LB[i], font: 260, color: '#fffde7' }); lb.position.set(12 - i * 12, 3, 4.2); lb.rotation.x = -0.15; scene.add(lb);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshPhysicalMaterial({ color: 0x8aa0a8, roughness: 0.02, transparent: true, opacity: 0, clearcoat: 1 })); pool.rotation.x = -Math.PI / 2; pool.position.set(12 - i * 12, 5.25, 0); scene.add(pool); pools.push(pool); }
    cyl = new Beaker({ r: 1.6, h: 14, max: 150 }); cyl.setMl(120); cyl.group.position.set(24, 0, 8); scene.add(cyl.group); blob(cyl.group, 3, 0.5);
    ruler = makeRuler(30); ruler.position.set(-20, 0.15, 12); scene.add(ruler); },
  steps: [
    { title: 'أسقي النباتاتِ الثلاثة', hint: 'المخبار المدرّج', target: () => cyl.group, cam: [[0, 20, 36], [0, 5, 0]], text: 'أسقي النباتَ (أ) ٦٠ مل مرّةً في الأسبوع، و(ب) ٦٠ مل يوميًّا، و(ج) ١٢٠ مل يوميًّا.',
      async run() { for (let i = 0; i < 3; i++) { const x = 12 - i * 12; cyl.setMl(ML[i]); await carry(cyl.group, [x - 3, 11, 0], [0, 0, 0], { h: 3, ms: 700 }); await moveTo(cyl.group, [x - 3, 11, 0], 300, [0, 0, -1.3]); sfx('pour', ML[i] / 60); await tween(500 * ML[i] / 60, () => cyl.setMl(cyl.ml - 3)); await moveTo(cyl.group, [x - 3, 11, 0], 250, [0, 0, 0]); addNote('النبات (' + LB[i] + ')', AR(ML[i]) + ' مل ' + (i ? 'يوميًّا' : 'مرّة في الأسبوع')); }
        await carry(cyl.group, [24, 0, 8], [0, 0, 0], { h: 2, ms: 600 }); } },
    { title: 'أراقبُ وأقيس', hint: 'النباتات', target: () => P[1], cam: [[0, 18, 34], [0, 6, 0]], text: 'أراقبُ نموَّ النباتاتِ بضعةَ أيّام، وأقيسُ طولَ كلٍّ منها، وأسجّلُ ملاحظاتي.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on');
        await tween(9000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 9)); P[0].userData.wilt(Math.max(0, t - 0.35) * 0.9); P[1].userData.grow(t * 0.8); P[1].userData.plant.scale.y = 1 + t * 0.2;
          P[2].userData.wilt(t * 0.55); P[2].userData.plant.scale.y = 1 - t * 0.05; pools[2].material.opacity = Math.min(0.75, t * 2); pools[1].material.opacity = Math.sin(t * 60) > 0.6 ? 0.3 : 0; }, (t) => t); ff.classList.remove('on');
        for (let i = 0; i < 3; i++) { const x = 12 - i * 12; await moveTo(ruler, [x + 4.6, 0.15, 3], 500, [0, 0, Math.PI / 2]); sfx('tap'); await wait(400); }
        await moveTo(ruler, [-20, 0.15, 12], 500, [0, 0, 0]); addNote('(أ) قليل الماء', 'ذبل قليلًا وطوله لم يزد'); addNote('(ب) ماء مناسب', 'الأطول والأكثر نضارة'); addNote('(ج) ماء كثير', 'تجمّع الماء فوق التربة واصفرّت أوراقه'); },
      q: [{ p: 'أفسّرُ البيانات: أيُّ النباتاتِ صارَ أطولَ وأكثرَ نضارة؟', o: ['النباتُ (ب) الذي سُقيَ كميّةً مناسبة', 'النباتُ (ج) الذي سُقيَ كميّةً كبيرة', 'النباتُ (أ) الذي سُقيَ مرّةً في الأسبوع'], a: 0, ex: 'النباتُ (ب) الذي سُقيَ كميّةً مناسبةً كان أطولَ وأكثرَ نضارة، أمّا (أ) فذبلَ لقلّةِ الماء، و(ج) تضرّرَ من كثرةِ الماء.' },
        { p: 'أستنتج: ما أثرُ الفيضانِ في بعضِ النباتات؟', o: ['كثرةُ الماءِ تضرُّ النباتاتِ وقد تقتلُها، وتجرفُ التربةَ من حولِها', 'يجعلُها تنمو أسرعَ دائمًا', 'لا يؤثّرُ فيها'], a: 0, ex: 'كثرةُ الماءِ تضرُّ النباتاتِ وقد تقتلُها، وتجرفُ التربةَ من حولِها.' }] }
  ],
  concl: '<p><b>أستنتج:</b> يحتاجُ النباتُ إلى كميّةٍ مناسبةٍ من الماء؛ فقلّةُ الماءِ تُذبلُه، وكثرتُه كما في الفيضانِ تضرُّه وقد تقتلُه وتجرفُ التربةَ من حولِه.</p>',
  more: 'أجرّب: أتوقّفُ عن ريِّ النباتِ (ج) مدّةَ أسبوع. ماذا يحدثُ للنبات؟ كيف يتغيّر؟'
});
