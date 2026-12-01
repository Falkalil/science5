// ===== ممَّ تتكوّنُ التربة؟ — العلوم · الصف الثالث · ص ١٥٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, soilTex, lumpGeo, makeLeaf, makeMagnifier, lenses, lensPose, makeWorm } from '../../engine/ui.js';
let plate, pile, spoon, mag, L, grains = [], spread = 0;
startLab({
  short: 'مكوّنات التربة', title: 'ممَّ تتكوّنُ التربة؟', page: 157, grade: 'الثالث',
  materials: ['ملعقة بلاستيكية', 'تربة', 'طبق ورقي', 'عدسة مكبّرة'], safety: 'أغسلُ يديَّ بعدَ لمسِ التربة، ولا أفركُ عينيَّ.',
  hyp: { lead: 'أستكشفُ مكوّناتِ التربةِ باستخدامِ العدسةِ المكبّرة.', q: 'أتوقّعُ أنّ التربةَ تتكوّنُ من …', opts: [{ k: 'mix', t: 'حبيباتٍ صخريّةٍ وبقايا نباتاتٍ وحيواناتٍ وماءٍ وهواء' }, { k: 'one', t: 'رملٍ فقط' }], good: 'mix' },
  overview: [[0, 22, 26], [0, 0, 0]],
  build() { plate = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [7, 0], [8.6, 0.9], [8.8, 1], [8.5, 1], [6.9, 0.2], [0, 0.2]].map((p) => new THREE.Vector2(...p)), 64), new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.9 })); plate.receiveShadow = true; scene.add(plate); blob(plate, 9, 0.4, false);
    pile = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16, 0, 6.28, 0, 1.5), new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 1 })); pile.scale.y = 0.5; pile.position.set(18, 0, -6); scene.add(pile);
    const cols = [0x6a4a30, 0x8a6a48, 0xb89a72, 0x3a2a1c, 0xd8c8a8, 0x9a8a78];
    for (let i = 0; i < 140; i++) { const s = R(0.12, 0.45); const g = new THREE.Mesh(lumpGeo(s, 0.3, i, 8), new THREE.MeshStandardMaterial({ color: cols[i % 6], roughness: 0.85 })); const a = R(0, 6.28), r = Math.sqrt(Math.random()) * 6.5; g.userData.p = V3(Math.cos(a) * r, 0.35, Math.sin(a) * r); g.position.set(0, 0.4, 0); g.scale.setScalar(0.001); g.castShadow = true; scene.add(g); grains.push(g); }
    for (let i = 0; i < 4; i++) { const lf = makeLeaf({ w: 0.8, l: 1.2, color: '#4a3220', vein: '#2a1a10' }); lf.rotation.x = -Math.PI / 2; lf.userData.p = V3(R(-5, 5), 0.4, R(-5, 5)); lf.scale.setScalar(0.001); scene.add(lf); grains.push(lf); }
    for (let i = 0; i < 3; i++) { const rt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.6, 0, 0.3), V3(1.3, 0, -0.2)]), 10, 0.05, 4), new THREE.MeshStandardMaterial({ color: 0xd9c49a })); rt.userData.p = V3(R(-5, 5), 0.4, R(-5, 5)); rt.scale.setScalar(0.001); scene.add(rt); grains.push(rt); }
    const w = makeWorm({ len: 2, r: 0.1, seg: 10 }); w.place(-2, 3, 0.6); w.mesh.position.y = 0.25; w.mesh.visible = false; scene.add(w.mesh); objs.w = w.mesh;
    spoon = new THREE.Group(); const sm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 1 }); const bw = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 12, 0, 6.28, Math.PI / 2, Math.PI / 2), sm); bw.scale.set(1, 0.4, 0.7); spoon.add(bw); const hd = new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 0.6), sm); hd.position.x = 4.3; spoon.add(hd); spoon.position.set(12, 0.6, 10); scene.add(spoon);
    mag = makeMagnifier(); mag.group.position.set(-16, 0.75, 8); mag.group.rotation.set(-Math.PI / 2, 0, 0.6); L = { m: mag, target: V3(), dist: 3, fov: 30, k: 0 }; lenses.push(L); },
  steps: [
    { title: 'أوزّعُ التربةَ في الطبق', hint: 'الملعقة', target: () => spoon, cam: [[0, 20, 22], [2, 0, 0]], text: 'أستعملُ الملعقةَ لتوزيعِ التربةِ في الطبق.',
      async run() { const per = Math.ceil(grains.length / 4); for (let k = 0; k < 4; k++) { await carry(spoon, [18, 2.2, -6], null, { h: 2, ms: 400 }); sfx('sand', 0.3); pile.scale.multiplyScalar(0.85); const tx = R(-3, 3), tz = R(-3, 3); await carry(spoon, [tx, 2.2, tz], null, { h: 3, ms: 500 }); sfx('sand', 0.5);
          await Promise.all(grains.slice(k * per, (k + 1) * per).map((g) => tween(500, (t) => { g.scale.setScalar(Math.max(0.001, t)); g.position.lerpVectors(V3(tx, 1.5, tz), g.userData.p, t); }))); }
        objs.w.visible = true; await carry(spoon, [12, 0.6, 10], null, { h: 2, ms: 500 }); } },
    { title: 'أتفحّصُ بالعدسة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 12, 14], [0, 0, 0]], text: 'أتفحّصُ التربةَ بالعدسةِ المكبّرة. ما شكلُ حبيباتِ التربة؟ وما لونُها؟ أسجّلُ مشاهداتي.',
      async run() { for (const p of [[2, 0.4, 1], [-3, 0.4, -2], [-2, 0.4, 3]]) { L.target.set(...p); const ps = lensPose(L.target, [0, 12, 14], 0.42); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 700 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(1200); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [-16, 0.75, 8], [-Math.PI / 2, 0, 0.6], { h: 2, ms: 600 });
        addNote('الحبيبات', 'مختلفة الأحجام والأشكال، ألوانها بنّيّة وسوداء ورمادية وفاتحة'); addNote('أشياء أخرى', 'بقايا أوراق وجذور، ودودة صغيرة'); },
      q: [{ p: 'ما شكلُ حبيباتِ التربةِ ولونُها؟', o: ['مختلفةُ الأحجامِ والأشكالِ والألوان', 'كلُّها متشابهةٌ تمامًا', 'كلُّها كبيرةٌ وبيضاء'], a: 0, ex: 'حبيباتُ التربةِ مختلفةُ الأحجامِ والأشكال، وألوانُها مختلفة: بنّيّةٌ وسوداءُ ورماديّةٌ وفاتحة.' }] },
    { title: 'أتواصل', hint: 'الطبق', target: () => plate, cam: [[0, 18, 20], [0, 0, 0]], text: 'أناقشُ زملائي في طبيعةِ الحبيبات.', async run() { await wait(300); },
      q: [{ p: 'أستنتج: ما مكوّناتُ التربة؟', o: ['حبيباتٌ صخريّة، وبقايا نباتاتٍ وحيوانات (دبال)، وماءٌ وهواء، ومخلوقاتٌ حيّةٌ صغيرة', 'ماءٌ فقط', 'رملٌ أبيضُ فقط'], a: 0, ex: 'حبيباتٌ صخريةٌ مختلفةُ الأحجامِ والألوان، وبقايا نباتاتٍ وحيوانات (دبال)، وماءٌ وهواء، وقد توجدُ مخلوقاتٌ حيّةٌ صغيرة.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تتكوّنُ التربةُ من حبيباتٍ صخريّةٍ مختلفةِ الأحجامِ والألوان، وبقايا نباتاتٍ وحيواناتٍ متحلّلة (الدبال)، وماءٍ وهواء، وقد تعيشُ فيها مخلوقاتٌ حيّةٌ صغيرة.</p>',
  more: 'أجرّب: هل أنواعُ التربةِ كلُّها متشابهة؟ أضعُ خطّةً للإجابة، وأجرّبُها عمليًّا.'
});
