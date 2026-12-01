// ===== كيف تعيشُ النباتاتُ والحيواناتُ في الماء؟ — العلوم · الصف الأول · ص ٧٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, glassMaterial, makeMagnifier, lenses, lensPose, makeWaterPlant, makeFish, makeSheet, lumpGeo, Particles } from '../../engine/ui.js';
const W = 24, D = 12, Hh = 14; let tank, water, gravel = [], plant, fish, net, mag, L, sheet, swim = false, bag;
startLab({
  short: 'حوض الماء', title: 'كيف تعيشُ النباتاتُ والحيواناتُ في الماء؟', page: 77, grade: 'الأول',
  materials: ['حوضٌ شفّاف', 'عدسةٌ مكبّرة', 'حصى', 'نبات', 'ماء', 'سمكة'], safety: 'أتعاملُ مع السمكةِ برفق، ولا أُخرجُها من الماء.',
  hyp: { lead: 'أعملُ نموذجًا لحوضِ ماءٍ وألاحظُ السمكة.', q: 'أتوقّعُ أنّ السمكةَ تسبحُ بـ …', opts: [{ k: 'fins', t: 'الزعانفِ والذيل' }, { k: 'legs', t: 'الأرجل' }], good: 'fins' },
  overview: [[0, 22, 40], [0, 6, 0]],
  build() { tank = new THREE.Group(); const gm = glassMaterial(); [[W, Hh, 0.3, 0, Hh / 2, D / 2], [W, Hh, 0.3, 0, Hh / 2, -D / 2], [0.3, Hh, D, W / 2, Hh / 2, 0], [0.3, Hh, D, -W / 2, Hh / 2, 0], [W, 0.4, D, 0, 0.2, 0]].forEach(([a, b, c, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), gm); m.position.set(x, y, z); m.renderOrder = 5; tank.add(m); });
    scene.add(tank); blob(tank, 16, 0.35, false);
    water = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 1, D - 0.4), new THREE.MeshPhysicalMaterial({ color: 0x7cc4e4, transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false })); water.geometry.translate(0, 0.5, 0); water.position.y = 0.4; water.scale.y = 0.001; water.renderOrder = 4; tank.add(water);
    bag = new THREE.Group(); for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(lumpGeo(R(0.35, 0.6), 0.3, i, 12), new THREE.MeshStandardMaterial({ color: [0x9a8a78, 0xd8cfc0, 0x6a5e52, 0xb8a98c][i % 4], roughness: 0.6 })); s.position.set(R(-W / 2 + 1, W / 2 - 1), 0.7, R(-D / 2 + 1, D / 2 - 1)); s.userData.home = s.position.clone(); s.position.set(-24 + R(-2, 2), 1 + R(0, 1.5), 12 + R(-2, 2)); s.castShadow = true; scene.add(s); gravel.push(s); }
    plant = makeWaterPlant(10); plant.position.set(-28, 0, 0); scene.add(plant);
    fish = makeFish(); fish.scale.setScalar(1.2); fish.position.set(28, 6, 8); scene.add(fish);
    net = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 12, 0, 6.28, 0, 1.6), new THREE.MeshPhysicalMaterial({ color: 0x7ec8e3, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); net.position.set(28, 4, 8); scene.add(net);
    mag = makeMagnifier(); mag.group.position.set(18, 0.75, 16); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 6, 0), dist: 5, fov: 26, k: 0 }; lenses.push(L);
    sheet = makeSheet(16, 11, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-20, 0.05, 18); scene.add(sheet);
    lab.hooks.push((dt, T) => { if (!swim) return; const a = T * 0.5; fish.position.set(Math.sin(a) * 7, 6 + Math.sin(T * 1.3), Math.sin(a * 2) * 2.5); fish.rotation.y = Math.atan2(-Math.cos(a) * 7, Math.cos(a * 2) * 5) + Math.PI / 2; fish.userData.tail.rotation.y = Math.sin(T * 12) * 0.5; plant.rotation.z = Math.sin(T * 0.8) * 0.05; }); },
  steps: [
    { title: 'أضعُ الحصى', hint: 'الحصى', target: () => gravel[0], cam: [[0, 24, 34], [0, 3, 0]], text: 'أعملُ نموذجًا: أضعُ الحصى في قاعِ الحوض.',
      async run() { sfx('sand', 1.5); await Promise.all(gravel.map((s, i) => wait(i * 18).then(() => carry(s, s.userData.home, null, { h: 4, ms: 700 })))); } },
    { title: 'أضعُ النبات', hint: 'النبات', target: () => plant, cam: [[0, 22, 34], [0, 5, 0]], text: 'أغرسُ النباتَ في الحصى.', async run() { await carry(plant, [-6, 0.8, -1.5], null, { h: 16, ms: 1300 }); sfx('sand', 0.5); } },
    { title: 'أملأُ الحوضَ بالماء', hint: 'الحوض', target: () => tank, cam: [[0, 20, 34], [0, 6, 0]], text: 'أصبُّ الماءَ في الحوضِ برفق.', async run() { sfx('pour', 2.5); await tween(2500, (t) => water.scale.y = Math.max(0.001, t * 11.5)); } },
    { title: 'أضعُ السمكة', hint: 'الشبكة', target: () => net, cam: [[0, 20, 34], [0, 6, 0]], text: 'أنقلُ السمكةَ برفقٍ إلى الحوض.',
      async run() { net.add(fish); fish.position.set(0, 0, 0); fish.scale.setScalar(1); await carry(net, [0, 10, 0], null, { h: 10, ms: 1200 }); scene.attach(fish); sfx('drip', 0.5); await moveTo(fish, [0, 6, 0], 600); await carry(net, [28, 4, 8], null, { h: 6, ms: 700 }); swim = true; } },
    { title: 'ألاحظُ السمكةَ بالعدسة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[4, 12, 26], [0, 6, 0]], text: 'أنظرُ إلى السمكةِ بالعدسةِ المكبّرة: كيف تساعدُها أجزاءُ جسمِها على العيشِ في الماء؟',
      async run() { L.target = fish.position; const ps = lensPose(V3(0, 6, 0), [4, 12, 26], 0.45); await carry(mag.group, [ps.p.x, ps.p.y, ps.p.z + 6], ps.r, { h: 3, ms: 900 }); await tween(500, (t) => L.k = t); await wait(4000); addNote('السمكة', 'لها زعانف وذيل للسباحة، وخياشيم للتنفس'); await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [18, 0.75, 16], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 700 }); },
      q: [{ p: 'كيف تساعدُ أجزاءُ جسمِ السمكةِ على العيشِ في الماء؟', o: ['الزعانفُ والذيلُ تساعدُها على السباحة، والخياشيمُ على التنفّس', 'الأرجلُ تساعدُها على المشي', 'الريشُ يساعدُها على الطيران'], a: 0, ex: 'الزعانفُ والذيلُ تساعدُها على السباحة، والخياشيمُ تساعدُها على التنفّسِ في الماء.' },
        { p: 'أتوقّع: هل تستطيعُ السمكةُ العيشَ خارجَ الماء؟', o: ['لا؛ لأنّها تتنفّسُ بالخياشيمِ التي تعملُ في الماءِ فقط', 'نعم، تعيشُ على اليابسة'], a: 0, ex: 'لا؛ لأنّها تتنفّسُ بالخياشيمِ التي تعملُ في الماءِ فقط.' }] },
    { title: 'أرسمُ الحوض', hint: 'الورقة', target: () => sheet, cam: [[-18, 22, 30], [-20, 0, 18]], text: 'أتواصل: أرسمُ صورةً للحوضِ وما يوجدُ فيه.',
      async run() { sfx('foil', 2); await tween(2200, (k) => sheet.userData.redraw((x, w, h) => { x.save(); x.beginPath(); x.rect(0, h * (1 - k), w, h * k); x.clip(); x.fillStyle = '#d6eef8'; x.fillRect(w * 0.1, h * 0.2, w * 0.8, h * 0.7); x.strokeStyle = '#457'; x.lineWidth = 6; x.strokeRect(w * 0.1, h * 0.2, w * 0.8, h * 0.7);
          x.fillStyle = '#9a8a78'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(w * 0.12 + (i * 37) % (w * 0.76), h * 0.86 - (i % 3) * 8, 9, 0, 7); x.fill(); } x.strokeStyle = '#2e7d32'; x.lineWidth = 7; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(w * 0.25 + i * 12, h * 0.85); x.quadraticCurveTo(w * 0.2 + i * 20, h * 0.55, w * 0.27 + i * 10, h * 0.35); x.stroke(); }
          x.fillStyle = '#f08a24'; x.beginPath(); x.ellipse(w * 0.62, h * 0.5, 50, 28, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(w * 0.62 - 45, h * 0.5); x.lineTo(w * 0.62 - 85, h * 0.5 - 28); x.lineTo(w * 0.62 - 85, h * 0.5 + 28); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(w * 0.62 + 30, h * 0.47, 5, 0, 7); x.fill(); x.restore(); }), (t) => t); } }
  ],
  concl: '<p><b>أستنتج:</b> تعيشُ النباتاتُ والحيواناتُ في الماء؛ فللسمكةِ زعانفُ وذيلٌ تساعدُها على السباحة، وخياشيمُ تساعدُها على التنفّسِ في الماء، لذلك لا تستطيعُ العيشَ خارجَه.</p>',
  more: 'أتوقّع: هل تستطيعُ السمكةُ العيشَ خارجَ الماء؟ لماذا؟'
});
