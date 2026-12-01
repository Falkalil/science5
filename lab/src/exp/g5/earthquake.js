// ===== كيف تتحرّكُ الأرضُ في أثناءِ حدوثِ الزلزال؟ — العلوم · الصف الخامس · ص ١٥٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, soilTex, canvasTex, noise, shadowAll } from '../../engine/ui.js';

const EDGE = 45; // حافّةُ الطاولةِ الأمامية (z)
let tray, corks = [], soil, block, crack = 0, quake = 0, soilY = 0, fall;
const corkTex = () => canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c69a67'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${R(80, 140) | 0},${R(50, 90) | 0},${R(20, 50) | 0},${R(0.3, 0.8)})`; c.beginPath(); c.arc(R(0, w), R(0, h), R(1, 4), 0, 7); c.fill(); } });
function soilGeo() { const g = new THREE.PlaneGeometry(19, 13, 95, 65); g.rotateX(-Math.PI / 2); g.userData.base = g.attributes.position.array.slice(); return g; }
function deform() {
  const g = soil.geometry, p = g.attributes.position, b = g.userData.base;
  for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2]; let y = 0.35 * Math.sin(x * 0.8 + z * 0.5) * 0.3 + Math.sin(x * 2.1 - z * 1.3) * 0.08;
    const side = x < 0 ? -1 : 1, d = Math.abs(x - Math.sin(z * 0.9) * 0.35);
    const dx = side * crack * 0.9; y += side > 0 ? crack * 0.55 : -crack * 0.2;
    if (d < 0.25 + crack * 0.9) y -= crack * 2.2 * (1 - d / (0.25 + crack * 0.9));
    p.setXYZ(i, x + dx * Math.min(1, d / 2), y, z); }
  p.needsUpdate = true; g.computeVertexNormals();
}
startLab({
  short: 'نموذج الزلزال', title: 'كيف تتحرّكُ الأرضُ في أثناءِ حدوثِ الزلزال؟', page: 155, grade: 'الخامس',
  materials: ['قطع من الفلّين', 'وعاء', 'تربة', 'قطعة خشبية'],
  safety: 'أطرقُ بلطفٍ أسفلَ الوعاءِ وأحذرُ من سقوطِه عن الطاولة.',
  hyp: { lead: 'أعملُ نموذجًا يوضّحُ حركةَ الأرضِ في أثناءِ حدوثِ الزلزال.', q: 'أتوقّعُ أنّه عندَ طرقِ الوعاءِ فإنّ قطعتي الفلّين …',
    opts: [{ k: 'move', t: 'تتحرّكانِ وتتشقّقُ التربةُ بينهما' }, { k: 'stay', t: 'تبقيانِ ثابتتينِ دونَ أيِّ تغيّر' }], good: 'move' },
  overview: [[18, 28, 74], [0, 2, 30]],
  build() {
    tray = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.7, map: canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#9a6a3a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(60,35,15,${R(0.1, 0.35)})`; c.beginPath(); const y = R(0, h); c.moveTo(0, y); c.bezierCurveTo(w / 3, y + R(-8, 8), 2 * w / 3, y + R(-8, 8), w, y); c.stroke(); } }) });
    [[20, 0.6, 14, 0, 0.3, 0], [20, 4, 0.6, 0, 2, 7], [20, 4, 0.6, 0, 2, -7], [0.6, 4, 14, 10, 2, 0], [0.6, 4, 14, -10, 2, 0]].forEach(([a, b, c, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), wm); m.position.set(x, y, z); tray.add(m); });
    tray.position.set(0, 0, 26); shadowAll(tray); scene.add(tray); blob(tray, 15, 0.5);
    const ct = corkTex();
    for (let i = 0; i < 2; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2, 12.6), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 })); c.position.set(-20 - i * 11, 1, 6); c.rotation.y = R(-0.2, 0.2); c.castShadow = true; scene.add(c); corks.push(c); }
    soil = new THREE.Mesh(soilGeo(), new THREE.MeshStandardMaterial({ map: soilTex('#6a4a30'), roughness: 1 })); soil.position.y = 2.7; soil.visible = false; soil.receiveShadow = true; tray.add(soil); deform();
    const bag = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.6, 6, 32), new THREE.MeshStandardMaterial({ map: soilTex('#6a4a30'), roughness: 1 })); bag.position.set(24, 3, 4); bag.castShadow = true; scene.add(bag); objs.bag = bag; blob(bag, 5.5, 0.5, false);
    block = new THREE.Mesh(new THREE.BoxGeometry(8, 3, 3), wm); block.position.set(26, 1.5, 16); block.castShadow = true; scene.add(block); blob(block, 4.5, 0.5);
    fall = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshStandardMaterial({ color: 0x5a3f28, roughness: 1 }), 200); fall.count = 0; tray.add(fall); fall.userData.p = [];
    lab.hooks.push((dt, T) => {
      if (quake > 0) { const a = quake * 0.35; tray.position.x = Math.sin(T * 70) * a; tray.position.y = Math.abs(Math.sin(T * 55)) * a * 0.6; } else if (tray.position.y !== 0) { tray.position.x = 0; tray.position.y = 0; }
      const P = fall.userData.p; const o = new THREE.Object3D(); P.forEach((q) => { q.v -= dt * 30; q.y = Math.max(q.floor, q.y + q.v * dt); });
      P.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.updateMatrix(); fall.setMatrixAt(i, o.matrix); }); fall.count = P.length; fall.instanceMatrix.needsUpdate = true;
    });
  },
  steps: [
    { title: 'أضعُ قطعتي الفلّين', hint: 'قطع الفلّين', target: () => corks[0], cam: [[0, 26, 50], [0, 2, 26]], text: 'أضعُ قطعتي الفلّينِ إحداهما إلى جوارِ الأخرى في الوعاء.',
      async run() { for (let i = 0; i < 2; i++) { await carry(corks[i], [(i ? 4.7 : -4.7), 1.6, 26], [0, 0, 0], { h: 6, ms: 1000 }); tray.attach(corks[i]); sfx('tap'); } } },
    { title: 'أغطّيهما بالتراب', hint: 'التراب', target: () => objs.bag, cam: [[0, 24, 46], [0, 2, 26]], text: 'أغطّي قطعتي الفلّينِ بالتراب.',
      async run() { soil.visible = true; sfx('sand', 2); await tween(1800, (t) => { soil.scale.set(1, Math.max(0.01, t), 1); soil.position.y = 0.6 + 2.1 * t; }); await tween(500, (t) => objs.bag.scale.y = 1 - 0.4 * t); addNote('النموذج', 'قطعتا فلّين متجاورتان مغطّاتان بطبقة من التراب'); } },
    { title: 'أسحبُ الوعاءَ إلى الحافّة', hint: 'الوعاء', target: () => tray, cam: [[30, 14, 60], [0, 0, 38]], text: 'أسحبُ الوعاءَ حوالي ٥ سم بعيدًا عن حافّةِ الطاولة.',
      tip: 'لا أسحبُ الوعاءَ أكثرَ من ٥ سم حتى لا يسقط.',
      async run() { sfx('foil', 0.8); await moveTo(tray, [0, 0, EDGE - 7 + 5], 1400); addNote('موضع الوعاء', 'يبرز ٥ سم عن حافّة الطاولة'); } },
    { title: 'ألاحظ: أطرقُ أسفلَ الوعاء', hint: 'القطعة الخشبية', target: () => block, cam: [[26, 10, 64], [0, 1, 40]], text: 'أطرقُ بلطفٍ أسفلَ الوعاءِ بالقطعةِ الخشبية. ماذا حدثَ للتربةِ وقطعتي الفلّين؟',
      tip: 'أطرقُ بلطف.',
      async run() {
        await carry(block, [0, -2.2, EDGE + 0.5], [0, 0, 0], { h: 4, ms: 1000 });
        for (let k = 0; k < 4; k++) { await moveTo(block, [0, -0.6, EDGE + 0.5], 120); sfx('click'); quake = 0.5; crack = Math.min(0.35, crack + 0.09); deform(); corks[1].position.y = 1.6 + crack * 0.5; corks[1].position.x = 4.7 + crack * 0.9; corks[0].position.x = -4.7 - crack * 0.2;
          for (let i = 0; i < 12; i++) fall.userData.p.push({ x: R(-0.3, 0.3), y: 2.8, z: R(-6, 6), v: 0, floor: 1.2 }); await moveTo(block, [0, -2.2, EDGE + 0.5], 220); quake = 0; await wait(250); }
        await camTo([6, 14, 52], [0, 2, 40], 1000);
        addNote('بعد الطرق اللطيف', 'اهتزّ الوعاء، وتحرّكت قطعتا الفلّين، وظهر شقّ في التربة بينهما');
      },
      q: [{ p: 'ماذا حدثَ للتربةِ وقطعتي الفلّين؟', o: ['تحرّكتْ قطعتا الفلّين وظهرَ شقٌّ في التربةِ بينهما', 'لم يحدثْ شيء', 'اختفتِ التربةُ كلُّها'], a: 0, ex: 'اهتزّتِ التربة، وتحرّكتْ قطعتا الفلّينِ إحداهما بالنسبةِ إلى الأخرى، فظهرَ شقٌّ في التربةِ فوقَ مكانِ التقائِهما.' }] },
    { title: 'ماذا لو واصلتُ الطرق؟', hint: 'القطعة الخشبية', target: () => block, cam: [[6, 14, 52], [0, 2, 40]], text: 'ماذا يحدثُ إذا واصلتُ طرقَ الوعاءِ بقوّةٍ أكبر؟',
      async run() {
        for (let k = 0; k < 6; k++) { await moveTo(block, [0, -0.6, EDGE + 0.5], 90); sfx('click'); quake = 1; crack = Math.min(1, crack + 0.11); deform(); corks[1].position.y = 1.6 + crack * 0.5; corks[1].position.x = 4.7 + crack * 0.9; corks[0].position.x = -4.7 - crack * 0.2;
          for (let i = 0; i < 18; i++) fall.userData.p.push({ x: R(-0.6, 0.6), y: 2.9, z: R(-6, 6), v: 0, floor: 1.0 }); await moveTo(block, [0, -2.2, EDGE + 0.5], 160); quake = 0; await wait(150); }
        await carry(block, [26, 1.5, 16], [0, 0, 0], { h: 3, ms: 900 });
        addNote('بعد الطرق الأشدّ', 'ارتفعت إحدى القطعتين، واتّسع الشقّ، وسقطت التربة فيه');
      },
      q: [
        { p: 'أستنتج: ماذا يحدثُ لو طرقتُ الوعاءَ طرقًا أشدّ؟', o: ['تتحرّكُ قطعتا الفلّينِ أكثر، ويتّسعُ الشقُّ بينهما', 'تعودُ التربةُ كما كانت', 'تتحرّكُ القطعتانِ أقلّ'], a: 0, ex: 'تتحرّكُ قطعتا الفلّينِ أكثر، ويزدادُ تشقّقُ التربةِ واتّساعُ الشقِّ بينهما.' },
        { p: 'ماذا تمثّلُ قطعتا الفلّين، والشقُّ الذي نتجَ بينهما؟', o: ['صفيحتين من القشرةِ الأرضية، والشقُّ يمثّلُ الصدع', 'جبلين، والشقُّ نهر', 'بيتين، والشقُّ طريق'], a: 0, ex: 'تمثّلانِ صفيحتين من القشرةِ الأرضية، والشقُّ يمثّلُ الصدعَ الذي تتحرّكُ عندَه الصخورُ في أثناءِ الزلزال.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> في أثناءِ الزلزالِ تتحرّكُ أجزاءُ القشرةِ الأرضيةِ بعضُها بالنسبةِ إلى بعضٍ عندَ الصدوع، فتهتزُّ الأرضُ وتتشقّق. وكلّما كانت الهزّةُ أقوى كانت الحركةُ والتشقّقُ أكبر.</p>',
  more: 'للصدعِ الذي يفصلُ بينَ قطعتي الفلّينِ زاويةٌ محدّدة. ماذا أتوقّعُ أن يحدثَ لو اختلفتِ الزاوية؟ أكوّنُ فرضيةً حولَ الزاويةِ التي تسبّبُ سقوطَ كميةٍ أكبرَ من التربةِ في الصدع، وأختبرُها.'
});
