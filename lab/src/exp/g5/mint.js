// ===== هل تستطيعُ بعضُ النباتاتِ الزهريةِ أن تتكاثرَ من دونِ بذور؟ — العلوم · الصف الخامس · ص ٥٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makeLeaf, makePot, makeScissors, makeMagnifier, lenses, lensPose, shadowAll, AR } from '../../engine/ui.js';

let pot, cutting, sciss, mag, cup, roots = [], L;
function mintStem(len, pairs) {
  const g = new THREE.Group();
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.32, len, 0.32, 1, 12, 1), new THREE.MeshStandardMaterial({ color: 0x5b7f3a, roughness: 0.5 })); st.geometry.translate(0, len / 2, 0); st.castShadow = true; g.add(st);
  const leaves = [];
  for (let i = 0; i < pairs; i++) { const y = len - 0.6 - i * (len / (pairs + 0.5)); const sz = 1 - i * 0.04;
    [-1, 1].forEach((s) => { const lf = makeLeaf({ w: 2.4 * sz, l: 3.8 * sz, curl: 0.25, droop: 0.25, color: '#3f8a3a', vein: '#8fcf7a', serrate: 0.12 }); const piv = new THREE.Group(); piv.position.y = y; piv.rotation.y = (i % 2) * Math.PI / 2 + (s > 0 ? 0 : Math.PI); piv.add(lf); lf.rotation.x = -1.0; g.add(piv); leaves.push(piv); }); }
  g.userData.leaves = leaves; g.userData.len = len; return g;
}
startLab({
  short: 'التكاثر بالساق', title: 'هل تستطيعُ بعضُ النباتاتِ الزهريةِ أن تتكاثرَ من دونِ بذور؟', page: 57, grade: 'الخامس',
  materials: ['نبات يتكاثر عن طريق الساق الجارية', 'مقص', 'عدسة مكبّرة', 'كأس', 'ماء'],
  safety: 'أحذرُ عندَ استعمالِ المقصّ.',
  hyp: { lead: 'هل يمكنُ لبعضِ النباتاتِ التكاثرُ من دونِ بذور؟ وهل أستطيعُ استعمالَ جزءٍ من النباتِ لإنتاجِ نباتٍ جديد؟', q: 'أتوقّعُ أنّ قطعةَ الساقِ في الماء …',
    opts: [{ k: 'yes', t: 'تنمو منها جذورٌ فتصبحُ نباتًا جديدًا' }, { k: 'no', t: 'تذبلُ ولا ينمو منها شيء' }], good: 'yes' },
  overview: [[0, 32, 62], [0, 10, 0]],
  build() {
    pot = makePot({ r: 6, h: 8 }); pot.position.set(-14, 0, -2); scene.add(pot); blob(pot, 8, 0.55, false);
    for (let k = 0; k < 7; k++) { const s = mintStem(R(14, 19), 5); const a = k / 7 * Math.PI * 2; s.position.set(-14 + Math.cos(a) * 2.6, 6.9, -2 + Math.sin(a) * 2.6); s.rotation.set(Math.sin(a) * 0.25, R(0, 3), -Math.cos(a) * 0.25); shadowAll(s); scene.add(s); if (k === 1) cutting = s; }
    sciss = makeScissors(); sciss.position.set(-2, 0.3, 14); sciss.rotation.y = 0.4; scene.add(sciss);
    cup = new Beaker(); cup.group.position.set(10, 0, 4); scene.add(cup.group); blob(cup.group, 5, 0.55);
    const jug = new Beaker({ r: 4.6, h: 13, max: 600 }); jug.setMl(400); jug.group.position.set(24, 0, -4); scene.add(jug.group); blob(jug.group, 6.5, 0.55); objs.jug = jug;
    mag = makeMagnifier(); mag.group.position.set(18, 0.75, 14); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 0, 0), dist: 2.4, fov: 26, k: 0 }; lenses.push(L);
  },
  steps: [
    {
      title: 'أقصُّ قطعةً من الساق', hint: 'المقصّ', target: () => sciss, cam: [[-8, 30, 34], [-12, 10, 0]],
      text: 'أقصُّ قطعةً طولُها ١٥ سم تقريبًا من ساقِ نباتِ النعناع، وأتركُ ورقتين فقط بالقربِ من قمّةِ الساق، وأزيلُ باقيَ الأوراق.',
      tip: 'أحذرُ عندَ استعمالِ المقصّ.',
      async run() {
        const base = cutting.localToWorld(V3(0, 1.2, 0));
        await carry(sciss, [base.x + 2, base.y, base.z], [0, 0.4, Math.PI / 2], { h: 6, ms: 1000 }); sfx('click'); await wait(200);
        const wp = cutting.getWorldPosition(V3(0, 0, 0)); scene.attach(cutting);
        await carry(cutting, [0, 0.5, 12], [-Math.PI / 2, 0, 0], { h: 6, ms: 1100 });
        await carry(sciss, [-2, 0.3, 14], [0, 0.4, 0], { h: 2, ms: 600 });
        await camTo([4, 18, 26], [2, 0, 6], 900);
        const lv = cutting.userData.leaves;
        for (let i = 2; i < lv.length; i++) { const lf = lv[i]; scene.attach(lf); sfx('foil', 0.2); await moveTo(lf, [R(-6, -2), 0.3, R(4, 10)], 260, [-Math.PI / 2, R(0, 6), 0]); }
        addNote('القطعة', 'ساق طولها نحو ١٥ سم، بقيت عليها ورقتان قرب القمّة');
      }
    },
    {
      title: 'ألاحظُ مكانَ القطعِ بالعدسة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[2, 12, 22], [0, 0.6, 12]],
      text: 'أتفحّصُ الجزءَ الذي قطعتُه من الساقِ باستعمالِ العدسةِ المكبّرة، وأسجّلُ ملاحظاتي.',
      async run() {
        const tgt = cutting.localToWorld(V3(0, 0.05, 0)); L.target.copy(tgt);
        const ps = lensPose(tgt, [2, 12, 22], 0.35); await carry(mag.group, ps.p, ps.r, { h: 4, ms: 1300 });
        await tween(700, (t) => { L.k = t; });
        addNote('مكان القطع (أول يوم)', 'ساقٌ مربّعةُ المقطع، خضراء، ولا توجد عليها جذور');
      },
      q: [{ p: 'ماذا ألاحظُ عندَ مكانِ القطع؟', o: ['مقطعٌ أخضرُ مربّعُ الشكل، ولا توجدُ جذور', 'جذورٌ طويلةٌ بيضاء', 'بذورٌ صغيرة'], a: 0, ex: 'ساقُ النعناعِ مربّعةُ المقطع، ولا توجدُ عليها جذورٌ في البداية.' }],
      async after() { await tween(400, (t) => { L.k = 1 - t; }); await carry(mag.group, [18, 0.75, 14], [-Math.PI / 2, 0, -0.6], { h: 3, ms: 900 }); }
    },
    {
      title: 'أضعُ الساقَ في الماء', hint: 'الكأس', target: () => cup.group, cam: [[14, 22, 36], [12, 6, 2]],
      text: 'أملأُ ثلاثةَ أرباعِ الكأسِ بالماء، وأضعُ الساقَ فيها.',
      async run() {
        const j = objs.jug, p = cup.group.position; await carry(j.group, [p.x - 6, 7, p.z], [0, 0, 0], { h: 4, ms: 900 }); await moveTo(j.group, [p.x - 6, 7, p.z], 350, [0, 0, -0.9]); sfx('pour', 1.5);
        const m0 = j.ml; await tween(1500, (t) => { cup.setMl(190 * t); j.setMl(m0 - 190 * t); }); await moveTo(j.group, [p.x - 6, 7, p.z], 300, [0, 0, 0]); await carry(j.group, [24, 0, -4], [0, 0, 0], { h: 2, ms: 800 });
        await carry(cutting, [p.x, 0.6, p.z], [0.12, 0.5, 0], { h: 16, ms: 1300 }); sfx('clink');
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const curve = new THREE.CatmullRomCurve3([V3(0, 0.6 + (i % 3) * 0.4, 0), V3(Math.cos(a) * 0.8, 0.3, Math.sin(a) * 0.8), V3(Math.cos(a) * 1.6, -0.2, Math.sin(a) * 1.5), V3(Math.cos(a + 0.4) * 2.3, -0.4, Math.sin(a + 0.4) * 2.0)]);
          const r = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0xf2eed8, roughness: 0.6 })); r.scale.setScalar(0.001); cutting.add(r); roots.push(r); }
        addNote('الكأس', 'ثلاثة أرباعها ماء، والساق فيها');
      }
    },
    {
      title: 'أفحصُ مكانَ القطعِ كلَّ يوم', hint: 'الكأس', target: () => cup.group, cam: [[14, 14, 26], [10, 3, 4]],
      text: 'أفحصُ مكانَ القطعِ كلَّ يومٍ باستعمالِ العدسةِ المكبّرة، وأسجّلُ ملاحظاتي حولَ التغيُّراتِ التي حدثت.',
      async run() {
        const ff = document.querySelector('#ff'); ff.classList.add('on');
        const notes = { 3: 'بروزاتٌ بيضاءُ صغيرةٌ عندَ مكانِ القطع', 6: 'جذورٌ قصيرةٌ بيضاء', 10: 'جذورٌ أطولُ وأكثرُ عددًا' };
        let shown = 0;
        await tween(12000, (t) => { const d = 1 + t * 9; document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(Math.floor(d));
          roots.forEach((r, i) => { const g = THREE.MathUtils.clamp((d - 2.5 - i * 0.3) / 6, 0, 1); r.scale.setScalar(Math.max(0.001, g)); });
          cup.setMl(190 - 25 * t); }, (t) => t);
        ff.classList.remove('on');
        Object.entries(notes).forEach(([d, n]) => addNote('اليوم ' + AR(d), n));
        const tgt = cutting.localToWorld(V3(0, 0.2, 0)); L.target.copy(tgt); const ps = lensPose(tgt, [14, 14, 26], 0.4); await carry(mag.group, ps.p, ps.r, { h: 4, ms: 1100 }); await tween(600, (t) => { L.k = t; }); await wait(1200);
      },
      q: [
        { p: 'أستنتج: ماذا يحدثُ لمكانِ قطعِ الساقِ في الكأسِ المليئةِ بالماء؟', o: ['تنمو منه جذورٌ صغيرةٌ بعدَ أيام', 'يتحوّلُ إلى بذور', 'لا يتغيّرُ أبدًا'], a: 0, ex: 'بعدَ أيامٍ ظهرتْ بروزاتٌ بيضاءُ عندَ مكانِ القطع، ثم نمتْ منها جذورٌ صغيرةٌ أخذتْ تطولُ يومًا بعدَ يوم.' },
        { p: 'هل يمكنُ أن ينموَ نباتٌ جديدٌ من دونِ زراعةِ بذرة؟', o: ['نعم؛ تنمو جذورٌ من قطعةِ الساقِ فتصبحُ نباتًا جديدًا (تكاثرٌ لاجنسيّ)', 'لا؛ النباتاتُ الزهريةُ تتكاثرُ بالبذورِ فقط'], a: 0, ex: 'نعم؛ تنمو جذورٌ من قطعةِ الساق، فتصبحُ نباتًا جديدًا. وهذا تكاثرٌ لاجنسيّ (خضريّ).' }
      ],
      async after() { await tween(400, (t) => { L.k = 1 - t; }); await carry(mag.group, [18, 0.75, 14], [-Math.PI / 2, 0, -0.6], { h: 3, ms: 800 }); }
    }
  ],
  concl: '<p><b>الاستنتاج:</b> بعضُ النباتاتِ الزهريةِ مثلُ النعناعِ تتكاثرُ من دونِ بذور؛ فقطعةُ الساقِ الموضوعةُ في الماءِ تنمو منها جذور، فتصبحُ نباتًا جديدًا. وهذا تكاثرٌ لاجنسيّ (خضريّ).</p>',
  more: 'هل هناك نباتاتٌ أخرى تنمو بطريقةٍ مشابهة؟ أعملُ استقصاءً لأجدَ جوابَ هذا السؤال، ثم أكتبُ تقريرًا بنتائجي.'
});
