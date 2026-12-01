// ===== ما الذي تحتاجُ إليه المخلوقاتُ الحيّةُ لكي تعيش؟ — العلوم · الصف الخامس · ص ٨٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, glassMaterial, waterMaterial, lumpGeo, soilTex, makeSnail, makeWaterPlant, makeGrass, makeWorm, AR } from '../../engine/ui.js';

const W = 16, H = 12, D = 11;
function tank(x) {
  const g = new THREE.Group(); const gm = glassMaterial(0x00110a, 0.07);
  [[W, 0.3, D, 0, 0.15, 0], [W, H, 0.3, 0, H / 2, D / 2], [W, H, 0.3, 0, H / 2, -D / 2], [0.3, H, D, W / 2, H / 2, 0], [0.3, H, D, -W / 2, H / 2, 0]].forEach(([a, b, c, px, py, pz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), gm); m.position.set(px, py, pz); m.renderOrder = 6; g.add(m); });
  g.position.x = x; scene.add(g); blob(g, 11, 0.4, false); return g;
}
function gravel(parent, n = 260) {
  const geo = lumpGeo(0.45, 0.25, 3, 10); const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n); const o = new THREE.Object3D(); const c = new THREE.Color();
  for (let i = 0; i < n; i++) { o.position.set(R(-W / 2 + 0.6, W / 2 - 0.6), R(0.5, 1.4), R(-D / 2 + 0.6, D / 2 - 0.6)); o.rotation.set(R(0, 3), R(0, 3), 0); o.scale.setScalar(R(0.6, 1.3)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(R(0.06, 0.12), R(0.05, 0.25), R(0.35, 0.7))); }
  m.scale.setScalar(0.001); m.castShadow = true; parent.add(m); return m;
}
let aq, te, gA, gT, pond, plants = [], snails = [], soil1, soil2, seeds, grass, worms = [], lids = [], jug, pondJar;
startLab({
  short: 'بيئة مائية وبيئة يابسة', title: 'ما الذي تحتاجُ إليه المخلوقاتُ الحيّةُ لكي تعيش؟', page: 85, grade: 'الخامس',
  materials: ['حصى', 'وعاءين مع أغطيتهما', 'ماء بركة', 'نباتات مائية', 'حلزونات مائية', 'تراب', 'بذور أعشاب', 'ديدان'],
  safety: 'أتعاملُ مع المخلوقاتِ الحيّةِ برفق، وأغسلُ يديَّ بعدَ لمسِ ماءِ البركةِ والتراب.',
  hyp: { lead: 'ما الذي تحتاجُ إليه المخلوقاتُ الحيّةُ لكي تعيش؟', q: 'أتوقّعُ أنّ المخلوقاتِ الحيّةَ في البيئتينِ تحتاجُ إلى …',
    opts: [{ k: 'all', t: 'ماءٍ وهواءٍ وغذاءٍ ومأوى، ويعتمدُ بعضُها على بعض' }, { k: 'water', t: 'الماءِ فقط' }, { k: 'none', t: 'لا شيء؛ تعيشُ وحدَها' }], good: 'all' },
  overview: [[0, 36, 58], [0, 5, 0]],
  build() {
    aq = tank(-12); te = tank(12); gA = gravel(aq); gT = gravel(te);
    pond = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 1, D - 0.4), waterMaterial()); pond.material.color.set(0xe4f0d8); pond.material.attenuationColor.set(0x6a8a3a); pond.material.attenuationDistance = 18;
    pond.geometry.translate(0, 0.5, 0); pond.position.y = 0.35; pond.scale.y = 0.001; pond.visible = false; aq.add(pond);
    for (let i = 0; i < 5; i++) { const p = makeWaterPlant(R(7, 10)); p.position.set(R(-6, 6), 1.1, R(-3.5, 3.5)); p.scale.setScalar(0.001); aq.add(p); plants.push(p); }
    for (let i = 0; i < 3; i++) { const s = makeSnail(0.5); s.position.set(-24 + i * 3.5, 0, 16); scene.add(s); snails.push(s); }
    const sm = new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 1 });
    soil1 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 2.2, D - 0.4), sm); soil1.geometry.translate(0, 1.1, 0); soil1.position.y = 1.4; soil1.scale.y = 0.001; soil1.visible = false; te.add(soil1);
    soil2 = soil1.clone(); soil2.scale.y = 0.001; soil2.visible = false; te.add(soil2); soil2.position.y = 3.6;
    seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.6 }), 90); { const o = new THREE.Object3D(); for (let i = 0; i < 90; i++) { o.position.set(R(-7, 7), 3.65, R(-4.6, 4.6)); o.scale.set(1, 0.6, 1.8); o.rotation.y = R(0, 3); o.updateMatrix(); seeds.setMatrixAt(i, o.matrix); } } seeds.visible = false; te.add(seeds);
    grass = makeGrass(W - 1.5, D - 1.5, 320); grass.position.y = 5.8; grass.visible = false; te.add(grass);
    for (let i = 0; i < 2; i++) { const w = makeWorm({ len: 5, r: 0.2, seg: 16 }); w.place(24 + i * 2, 16 + i, 0.4); scene.add(w.mesh); worms.push(w); }
    jug = new Beaker({ r: 4.6, h: 13, max: 600 }); jug.setMl(450); jug.waterMat.color.set(0xe4f0d8); jug.waterMat.attenuationColor.set(0x6a8a3a); jug.waterMat.attenuationDistance = 18; jug.group.position.set(-30, 0, 2); scene.add(jug.group); blob(jug.group, 6.5, 0.55); pondJar = jug;
    for (const t of [aq, te]) { const lid = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.35, D + 0.6), glassMaterial(0x0a1a22, 0.18)); lid.position.set(t.position.x + (t === aq ? -6 : 6), 0.18, -20); lid.renderOrder = 7; scene.add(lid); lids.push(lid); }
  },
  steps: [
    {
      title: 'أعملُ نموذجًا لبيئةٍ مائية', hint: 'الوعاء الأوّل', target: () => aq, cam: [[-12, 26, 34], [-12, 5, 2]],
      text: 'أضعُ الحصى في أحدِ الوعاءين، ثم أملأُه بماءِ البركة، وأضيفُ النباتاتِ المائيةَ والحلزونات.',
      async run() {
        sfx('sand', 1.2); await tween(900, (t) => gA.scale.setScalar(Math.max(0.001, t)));
        await carry(jug.group, [-20.5, 10, 0], [0, 0, 0], { h: 6, ms: 1000 }); await moveTo(jug.group, [-20.5, 10, 0], 400, [0, 0, -1.1]); pond.visible = true; sfx('pour', 2.5);
        const m0 = jug.ml; await tween(2500, (t) => { pond.scale.y = Math.max(0.001, 9 * t); jug.setMl(m0 - 400 * t); }); await moveTo(jug.group, [-20.5, 10, 0], 300, [0, 0, 0]); await carry(jug.group, [-30, 0, 2], [0, 0, 0], { h: 2, ms: 800 });
        for (const p of plants) { sfx('tap'); await tween(350, (t) => p.scale.setScalar(Math.max(0.001, t))); }
        for (let i = 0; i < 3; i++) { await carry(snails[i], [-12 - 5 + i * 5, 1.4, -2 + i * 2], [0, R(0, 6), 0], { h: 10, ms: 900 }); }
        addNote('البيئة المائية', 'حصى + ماء بركة + نباتات مائية + حلزونات');
      }
    },
    {
      title: 'أعملُ نموذجًا لبيئةٍ يابسة', hint: 'الوعاء الثاني', target: () => te, cam: [[12, 26, 34], [12, 5, 2]],
      text: 'أضعُ الحصى في الوعاءِ الآخر، وأغطّيه بطبقةٍ من التراب، وأضيفُ بذورَ الأعشابِ والديدان، ثم أغطّيها بطبقةٍ أخرى من التراب، وأسقي البذور.',
      async run() {
        sfx('sand', 1); await tween(800, (t) => gT.scale.setScalar(Math.max(0.001, t)));
        soil1.visible = true; sfx('sand', 1.2); await tween(1000, (t) => soil1.scale.y = Math.max(0.001, t));
        seeds.visible = true; sfx('sand', 0.8); await wait(500);
        for (const w of worms) { const p0 = w.pts.map((p) => p.clone()); await tween(900, (t) => { w.pts.forEach((p, i) => { p.lerpVectors(p0[i], V3(12 + (p0[i].x - 24) * 0.6, 3.9 + Math.sin(t * Math.PI) * 8, (p0[i].z - 16) * 0.6), t); }); w.place ? 0 : 0; w.mesh.geometry.dispose(); w.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w.pts), 48, 0.2, 10); }); }
        soil2.visible = true; sfx('sand', 1.2); await tween(1000, (t) => soil2.scale.y = Math.max(0.001, t * 0.9));
        const wc = new Beaker(); wc.setMl(120); wc.group.position.set(28, 0, 4); scene.add(wc.group);
        await carry(wc.group, [18, 13, 0], [0, 0, 0], { h: 2, ms: 800 }); await moveTo(wc.group, [18, 13, 0], 350, [0, 0, 1.0]); sfx('pour', 1.2); await tween(1200, (t) => wc.setMl(120 - 80 * t)); await moveTo(wc.group, [18, 13, 0], 300, [0, 0, 0]); await carry(wc.group, [28, 0, 4], [0, 0, 0], { h: 2, ms: 700 });
        soil2.material = soil2.material.clone(); soil2.material.color.setScalar(0.75);
        addNote('البيئة اليابسة', 'حصى + تراب + بذور أعشاب + ديدان + تراب، ثم سقيُ البذور');
      }
    },
    {
      title: 'أغطّي الوعاءين', hint: 'الأغطية', target: () => lids[0], cam: [[0, 30, 46], [0, 6, -4]],
      text: 'أغطّي الوعاءين، وأضعُهما في مكانٍ جيّدِ التهويةِ بعيدًا عن ضوءِ الشمسِ المباشر.',
      async run() { for (let i = 0; i < 2; i++) { const t = [aq, te][i]; await carry(lids[i], [t.position.x, H + 0.2, 0], [0, 0, 0], { h: 4, ms: 1000 }); sfx('clink'); } }
    },
    {
      title: 'ألاحظُ مدّةَ أسبوع', hint: 'الوعاءان', target: () => te, cam: [[0, 22, 40], [0, 6, 0]],
      text: 'أتفحّصُ الوعاءينِ كلَّ يومٍ مدّةَ أسبوع لأتعرّفَ التغيّراتِ التي تحدث. هل تفاعلتِ المخلوقاتُ الحيةُ معًا في كلِّ بيئة؟',
      async run() {
        grass.visible = true; const ff = document.querySelector('#ff'); ff.classList.add('on');
        const sp = snails.map((s) => ({ p: s.position.clone(), a: R(0, 6) }));
        await tween(12000, (t) => { const d = 1 + t * 6; document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(Math.floor(d));
          grass.userData.grow(THREE.MathUtils.smoothstep(t, 0.15, 1));
          snails.forEach((s, i) => { const a = sp[i].a + t * 3; s.position.set(sp[i].p.x + Math.sin(a) * 2.5, s.position.y, sp[i].p.z + Math.cos(a) * 1.5); s.rotation.y = -a; });
          plants.forEach((p, i) => p.scale.setScalar(1 + 0.15 * t)); }, (t) => t);
        ff.classList.remove('on');
        addNote('بعد أسبوع', 'نبتت البذور وظهر العشب، وتحرّكت الحلزونات بين النباتات المائية وتغذّت عليها');
      },
      q: [
        { p: 'ما العواملُ الحيويةُ في البيئتين؟', o: ['النباتاتُ المائيةُ والحلزونات، وبذورُ الأعشابِ والديدان', 'الماءُ والحصى والتراب', 'الهواءُ والضوء'], a: 0, ex: 'العواملُ الحيويةُ هي المخلوقاتُ الحيّة: النباتاتُ المائيةُ والحلزونات، وبذورُ الأعشابِ والديدان. أمّا اللاحيويةُ فهي الماءُ والحصى والترابُ والهواءُ والضوء.' },
        { p: 'أستنتج: كيف ساعدتِ النباتاتُ الحيواناتِ على العيشِ في البيئتين؟', o: ['وفّرتْ لها الغذاءَ والأكسجينَ والمأوى', 'لم تساعدْها بشيء', 'أخذتْ منها الماء'], a: 0, ex: 'وفّرتِ النباتاتُ للحيواناتِ الغذاءَ والأكسجينَ والمأوى.' },
        { p: 'ماذا يحدثُ لكلٍّ من البيئتينِ إذا أُزيلتِ النباتاتُ أو الحيواناتُ منهما؟', o: ['يختلُّ التوازن: لا تجدُ الحيواناتُ غذاءً، أو تتراكمُ الموادُّ دونَ تحلّل', 'لا يتغيّرُ شيء', 'تنمو النباتاتُ أسرع'], a: 0, ex: 'يختلُّ التوازن: فلا تجدُ الحيواناتُ غذاءً، أو لا تتحلّلُ الموادُّ وتتراكم.' }
      ]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> تحتاجُ المخلوقاتُ الحيّةُ إلى الماءِ والهواءِ والغذاءِ والمأوى. وفي كلِّ بيئةٍ تتفاعلُ العواملُ الحيويةُ مع العواملِ اللاحيوية، ويعتمدُ بعضُ المخلوقاتِ على بعض.</p>',
  more: 'ما العواملُ الأخرى التي تؤثّرُ في بقاءِ المخلوقِ الحيّ؟ أجرّبُ إضافةَ نباتاتٍ وحيواناتٍ أخرى، أو وضعَ البيئاتِ في مكانٍ مظلمٍ عدّةَ أيام.'
});
