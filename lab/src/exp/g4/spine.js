// ===== ما وظيفةُ العمودِ الفقريّ؟ — العلوم · الصف الرابع · ص ٦٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makePencil, canvasTex, noise, shadowAll, AR } from '../../engine/ui.js';

const CAP = [2, 6]; // عددُ الكراتِ قبلَ الانهيار: بلا عمود، بعمود
const clayT = (c0) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = c0; c.fillRect(0, 0, w, h); noise(c, w, h, 5000, '#000', 0.02, 0.07, 1, 3); noise(c, w, h, 3000, '#fff', 0.02, 0.06, 1, 2); for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(0,0,0,.05)'; c.beginPath(); c.arc(R(0, w), R(0, h), R(5, 20), R(0, 3), R(3, 6)); c.stroke(); } });
function animal(col) {
  const g = new THREE.Group(); const mat = new THREE.MeshPhysicalMaterial({ map: clayT(col), roughness: 0.55, clearcoat: 0.2 });
  const bodyG = new THREE.CylinderGeometry(1.5, 1.5, 12, 24, 24); bodyG.rotateZ(Math.PI / 2); const body = new THREE.Mesh(bodyG, mat); body.position.y = 6; body.userData.base = bodyG.attributes.position.array.slice(); g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.9, 24, 16), mat); head.position.set(7, 7, 0); g.add(head);
  const legs = []; [[-4.5, 1], [-4.5, -1], [4.5, 1], [4.5, -1]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 5.2, 16), mat); l.geometry.translate(0, 2.6, 0); l.position.set(x, 0, z * 1.1); g.add(l); legs.push(l); });
  g.userData = { body, head, legs, sag: 0 }; shadowAll(g); return g;
}
function setSag(a, s) { // s: مقدارُ الانحناء (٠ لا شيء)
  const { body, head, legs } = a.userData; const p = body.geometry.attributes.position, b = body.userData.base;
  for (let i = 0; i < p.count; i++) { const x = b[i * 3]; const d = 1 - (x / 6) * (x / 6); p.setY(i, b[i * 3 + 1] - s * 3.2 * d); } p.needsUpdate = true; body.geometry.computeVertexNormals();
  legs.forEach((l, i) => { const sx = i < 2 ? -1 : 1; l.rotation.z = sx * s * 0.35; l.scale.y = 1 - s * 0.35; });
  head.position.y = 7 - s * 1.6; a.userData.sag = s;
}
let A, B, pencil, balls = [], loads = [0, 0];
startLab({
  short: 'وظيفة العمود الفقريّ', title: 'ما وظيفةُ العمودِ الفقريّ؟', page: 67, grade: 'الرابع',
  materials: ['صلصال', 'قلم رصاص'],
  safety: 'أغسلُ يديَّ بعدَ استعمالِ الصلصال.',
  hyp: { lead: 'أيُّهما يستطيعُ أن يحملَ وزنًا أكبر: حيوانٌ له عمودٌ فقريٌّ أم حيوانٌ ليس له عمودٌ فقريّ؟', q: 'أتوقّعُ أنّ الحيوانَ الذي يحملُ وزنًا أكبرَ هو …',
    opts: [{ k: 'spine', t: 'الحيوانُ الذي له عمودٌ فقريّ' }, { k: 'none', t: 'الحيوانُ الذي ليس له عمودٌ فقريّ' }, { k: 'same', t: 'كلاهما يحملُ الوزنَ نفسَه' }], good: 'spine' },
  overview: [[0, 28, 50], [0, 5, 2]],
  build() {
    const lumpA = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 20), new THREE.MeshPhysicalMaterial({ map: clayT('#d9743a'), roughness: 0.55 })); lumpA.scale.y = 0.6; lumpA.position.set(-12, 2.4, 2); lumpA.castShadow = true; scene.add(lumpA); objs.lumpA = lumpA;
    const lumpB = lumpA.clone(); lumpB.material = new THREE.MeshPhysicalMaterial({ map: clayT('#3a8fc8'), roughness: 0.55 }); lumpB.position.x = 12; scene.add(lumpB); objs.lumpB = lumpB;
    pencil = makePencil(0xf2c230, 14); pencil.rotation.set(0, 0, Math.PI / 2); pencil.position.set(6, 0.3, 16); scene.add(pencil);
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.05, 24, 16), new THREE.MeshPhysicalMaterial({ map: clayT('#e8c84a'), roughness: 0.55 })); b.position.set(-8 + (i % 5) * 2.6, 1.05, 18 + Math.floor(i / 5) * 2.6); b.castShadow = true; scene.add(b); balls.push(b); }
  },
  steps: [
    { title: 'أعملُ نموذجًا بلا عمودٍ فقريّ', hint: 'الصلصال البرتقالي', target: () => objs.lumpA, cam: [[-12, 20, 28], [-12, 4, 2]], text: 'أعملُ نموذجًا من الصلصالِ لحيوانٍ له أربعُ أرجل، وليس له عمودٌ فقريّ.',
      async run() { sfx('foil', 1.2); await tween(900, (t) => objs.lumpA.scale.set(1 + t * 0.4, 0.6 - t * 0.3, 1 - t * 0.5)); objs.lumpA.visible = false; A = animal('#d9743a'); A.position.set(-12, 0, 2); A.scale.setScalar(0.01); scene.add(A); blob(A, 8, 0.5); await tween(700, (t) => A.scale.setScalar(Math.max(0.01, t))); addNote('النموذج الأوّل', 'حيوانٌ من الصلصال بأربع أرجل، بلا عمود فقري'); } },
    { title: 'أعملُ نموذجًا له عمودٌ فقريّ', hint: 'قلم الرصاص', target: () => pencil, cam: [[10, 20, 28], [10, 4, 2]], text: 'أعملُ نموذجًا مماثلًا للأوّلِ مع وجودِ عمودٍ فقريّ، بوضعِ الصلصالِ حولَ قلمِ الرصاص، وأتأكّدُ أنّ له حجمَ النموذجِ الأوّلِ وشكلَه.',
      async run() { await carry(pencil, [12, 6, 2], [0, 0, Math.PI / 2], { h: 4, ms: 900 }); sfx('foil', 1.2); await tween(900, (t) => objs.lumpB.scale.set(1 + t * 0.4, 0.6 - t * 0.3, 1 - t * 0.5)); objs.lumpB.visible = false;
        B = animal('#3a8fc8'); B.position.set(12, 0, 2); B.scale.setScalar(0.01); scene.add(B); blob(B, 8, 0.5); B.attach(pencil); pencil.position.set(-0.4, 6, 0); pencil.visible = true;
        B.userData.body.material.transparent = true; await tween(700, (t) => { B.scale.setScalar(Math.max(0.01, t)); B.userData.body.material.opacity = 1 - 0.55 * t; }); await wait(900); await tween(500, (t) => B.userData.body.material.opacity = 0.45 + 0.55 * t); B.userData.body.material.transparent = false;
        addNote('النموذج الثاني', 'الحجم والشكل نفسهما، وفي داخله قلم رصاص يمثّل العمود الفقري'); } },
    { title: 'ألاحظ: أزيدُ الوزن', hint: 'كرات الصلصال', target: () => balls[0], cam: [[0, 24, 40], [0, 5, 2]], text: 'أضعُ كراتٍ متساويةَ الحجمِ من الصلصالِ على كلِّ نموذجٍ لزيادةِ وزنِه. ما الوزنُ الإضافيُّ الذي يتحمّلُه كلُّ نموذجٍ قبلَ أن ينهار؟',
      async run() {
        const pile = [[], []]; const order = [0, 1, 0, 1, 0, 1, 1, 1, 1]; let used = 0;
        const put = async (who) => { const a = who ? B : A; const b = balls[used++]; const n = pile[who].length; await carry(b, [a.position.x + (n % 3 - 1) * 2, 8.2 + Math.floor(n / 3) * 1.9 - a.userData.sag * 3, a.position.z], null, { h: 4, ms: 650 }); pile[who].push(b); loads[who]++; sfx('tap'); };
        for (const who of order) {
          await put(who);
          if (who === 0) {
            if (loads[0] > CAP[0]) { sfx('sand', 0.8); await tween(800, (t) => { setSag(A, 0.6 + t * 0.7); pile[0].forEach((q) => q.position.y -= 0.12); }); for (const q of pile[0]) await moveTo(q, [q.position.x + R(-3, 3), 1.05, q.position.z + R(3, 5)], 220); }
            else await tween(500, (t) => setSag(A, A.userData.sag + (loads[0] * 0.3 - A.userData.sag) * t));
          } else await tween(400, (t) => setSag(B, A ? Math.min(0.1, loads[1] * 0.015) : 0));
        }
        addNote('النموذج بلا عمود', `تحمّل ${AR(CAP[0])} كرتين، وانهار عند وضع الكرة الثالثة`); addNote('النموذج بعمود فقري', `حمل ${AR(loads[1])} كرات دون أن ينهار`);
      },
      q: [
        { p: 'أيُّ النموذجينِ يحملُ وزنًا أكبر؟', o: ['النموذجُ الذي له عمودٌ فقريّ (القلم)', 'النموذجُ الذي ليس له عمودٌ فقريّ', 'يحملانِ الوزنَ نفسَه'], a: 0, ex: 'النموذجُ الذي له عمودٌ فقريّ (القلم) حملَ كراتٍ أكثرَ دونَ أن ينهار.' },
        { p: 'ما فائدةُ العمودِ الفقريِّ للحيواناتِ التي تعيشُ على اليابسة؟', o: ['يدعمُ الجسمَ ويحملُ وزنَه ويحافظُ على شكلِه', 'يساعدُها على التنفّسِ فقط', 'لا فائدةَ له'], a: 0, ex: 'يدعمُ الجسمَ ويحملُ وزنَه ويحافظُ على شكلِه.' },
        { p: 'أستنتج: ما فوائدُ العمودِ الفقريِّ لحيوانٍ يعيشُ تحتَ الماء؟', o: ['يدعمُ الجسمَ ويحمي الأعضاءَ ويساعدُ العضلاتِ على تحريكِ الجسمِ في السباحة', 'يجعلُه يطفو فقط', 'لا يحتاجُ إليه أبدًا'], a: 0, ex: 'يدعمُ الجسمَ ويحمي الأعضاءَ ويساعدُ العضلاتِ على تحريكِ الجسمِ في أثناءِ السباحة.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> العمودُ الفقريُّ يدعمُ جسمَ الحيوانِ ويحملُ وزنَه ويحافظُ على شكلِه؛ لذلك حملَ النموذجُ الذي فيه عمودٌ فقريٌّ وزنًا أكبرَ بكثيرٍ من النموذجِ الذي ليس فيه عمودٌ فقريّ.</p>',
  more: 'أعملُ نموذجًا ثالثًا مستخدمًا أقلامًا للأرجلِ والعمودِ الفقريّ. كيف يختلفُ النموذجُ الثالثُ عن النموذجينِ الآخرين؟ ماذا تمثّلُ الأقلامُ في الأرجل؟'
});
