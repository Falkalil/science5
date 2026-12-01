// ===== كيف تغيّرُ الديدانُ بيئاتِها؟ — العلوم · الصف الثالث · ص ١٠٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, glassMaterial, soilTex, canvasTex, noise, lumpGeo, makeLeaf, makeWorm, Beaker, AR } from '../../engine/ui.js';
const W = 20, D = 10, H = 10; let box, soil, front, tun, tcv, worms = [], gl, rocks = [], leaves = [], cup, wig = false, prog = 0;
function drawFront() { const x = tcv.getContext('2d'), w = tcv.width, h = tcv.height; x.drawImage(objs.base, 0, 0); x.strokeStyle = 'rgba(35,22,12,.85)'; x.lineCap = 'round'; x.lineWidth = 14;
  objs.paths.forEach((p) => { const n = Math.floor(p.length * prog); if (n < 2) return; x.beginPath(); x.moveTo(p[0][0] * w, p[0][1] * h); for (let i = 1; i < n; i++) x.lineTo(p[i][0] * w, p[i][1] * h); x.stroke(); });
  x.globalAlpha = prog * 0.5; noise(x, w, h, 600, '#2a1a0a', 0.2, 0.5, 2, 5); x.globalAlpha = 1; tun.needsUpdate = true; }
startLab({
  short: 'الديدان وبيئتها', title: 'كيف تغيّرُ الديدانُ بيئاتِها؟', page: 107, grade: 'الثالث',
  materials: ['قفازان', 'تربة رطبة', 'وعاء بلاستيكي', 'حصى', 'أوراق شجر', 'ديدان أرضية'], safety: 'ألبسُ القفّازين، وأتعاملُ مع الديدانِ برفق، وأغسلُ يديَّ بعدَ النشاط.',
  hyp: { lead: 'أتعرّفُ كيف تغيّرُ الديدانُ بيئاتِها.', q: 'أتوقّعُ أنّ الديدانَ ستقوم بـ …', opts: [{ k: 'dig', t: 'حفرِ أنفاقٍ في التربةِ وأكلِ الأوراق' }, { k: 'nothing', t: 'البقاءِ فوقَ التربةِ دونَ حركة' }, { k: 'leave', t: 'الخروجِ من الوعاء' }], good: 'dig' },
  overview: [[0, 20, 34], [0, 5, 0]],
  build() { box = new THREE.Group(); const gm = glassMaterial(); [[W, H, 0.2, 0, H / 2, D / 2], [W, H, 0.2, 0, H / 2, -D / 2], [0.2, H, D, W / 2, H / 2, 0], [0.2, H, D, -W / 2, H / 2, 0], [W, 0.2, D, 0, 0.1, 0]].forEach(([a, b, c, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), gm); m.position.set(x, y, z); m.renderOrder = 5; box.add(m); }); scene.add(box); blob(box, 12, 0.35, false);
    const base = document.createElement('canvas'); base.width = 1024; base.height = 512; const bx = base.getContext('2d'); bx.fillStyle = '#5a3d25'; bx.fillRect(0, 0, 1024, 512); for (let i = 0; i < 3000; i++) { bx.fillStyle = `rgba(${R(40, 120) | 0},${R(25, 75) | 0},${R(10, 40) | 0},${R(0.4, 0.9)})`; bx.beginPath(); bx.arc(R(0, 1024), R(0, 512), R(1, 6), 0, 7); bx.fill(); } noise(bx, 1024, 512, 3000, '#c9b08a', 0.1, 0.3, 1, 2); objs.base = base;
    objs.paths = [0, 1, 2].map((k) => { const p = []; let x = 0.2 + k * 0.3, y = 0.02; for (let i = 0; i < 40; i++) { x += R(-0.03, 0.03); y += R(0.005, 0.025); p.push([Math.min(0.97, Math.max(0.03, x)), Math.min(0.97, y)]); } return p; });
    tcv = document.createElement('canvas'); tcv.width = 1024; tcv.height = 512; tun = new THREE.CanvasTexture(tcv); tun.colorSpace = THREE.SRGBColorSpace;
    soil = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 1, D - 0.4), [new THREE.MeshStandardMaterial({ map: soilTex('#5a3d25'), roughness: 1 }), new THREE.MeshStandardMaterial({ map: soilTex('#5a3d25'), roughness: 1 }), new THREE.MeshStandardMaterial({ map: soilTex('#4a3322'), roughness: 1 }), new THREE.MeshStandardMaterial({ roughness: 1, color: 0x5a3d25 }), new THREE.MeshStandardMaterial({ map: tun, roughness: 1 }), new THREE.MeshStandardMaterial({ map: soilTex('#5a3d25'), roughness: 1 })]);
    soil.geometry.translate(0, 0.5, 0); soil.position.y = 0.2; soil.scale.y = 0.001; scene.add(soil); drawFront();
    for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(lumpGeo(R(0.4, 0.7), 0.3, i + 70, 12), new THREE.MeshStandardMaterial({ color: [0x9a8a78, 0xc8bba8, 0x6a5e52][i % 3], roughness: 0.7 })); r.position.set(-22 + R(-2, 2), 0.5, 10 + R(-2, 2)); r.castShadow = true; scene.add(r); rocks.push(r); }
    for (let i = 0; i < 6; i++) { const lf = makeLeaf({ w: 3, l: 4.4, color: i % 2 ? '#8a5a2a' : '#6a8a3a', vein: '#c8a46a' }); lf.rotation.set(-Math.PI / 2, 0, R(0, 6)); lf.position.set(22 + R(-2, 2), 0.2 + i * 0.05, 10 + R(-2, 2)); scene.add(lf); leaves.push(lf); }
    gl = new THREE.Group(); [-1, 1].forEach((k) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(1.2, 2.8, 6, 16), new THREE.MeshPhysicalMaterial({ color: 0x29b6f6, roughness: 0.35, clearcoat: 0.6 })); g.scale.z = 0.5; g.rotation.z = Math.PI / 2; g.position.set(0, 1, k * 2.4); gl.add(g); }); gl.position.set(-6, 0, 16); scene.add(gl);
    for (let i = 0; i < 3; i++) { const w = makeWorm({ len: 6, r: 0.24, seg: 18 }); w.place(16 + i * 2, 18, 0.4); scene.add(w.mesh); worms.push(w); }
    cup = new Beaker(); cup.setMl(180); cup.group.position.set(24, 0, -6); scene.add(cup.group); blob(cup.group, 5, 0.5);
    lab.hooks.push((dt, T) => { if (wig) worms.forEach((w, i) => w.step(dt, T + i, null)); }); },
  steps: [
    { title: 'أعملُ نموذجًا لأرضِ الغابة', hint: 'الحصى', target: () => rocks[0], cam: [[0, 22, 34], [0, 4, 0]], text: 'أضعُ قليلًا من التربةِ في الوعاء، ثم أضعُ حصًى وأوراقَ أشجارٍ فوقَ التربة.',
      async run() { sfx('sand', 1.5); await tween(1500, (t) => soil.scale.y = Math.max(0.001, t * 6)); for (const [i, r] of rocks.entries()) await carry(r, [R(-8, 8), 6.6, R(-3, 3)], null, { h: 8, ms: 300 }); for (const lf of leaves) await carry(lf, [R(-7, 7), 6.4, R(-3, 3)], null, { h: 8, ms: 350 }); } },
    { title: 'ألبسُ القفّازين وأضعُ الديدان', hint: 'القفّازان', target: () => gl, cam: [[0, 20, 30], [0, 5, 0]], text: 'ألبسُ القفّازين، ثم أضعُ ديدانَ الأرضِ الحيّةَ على نموذجِ أرضِ الغابة.',
      async run() { await carry(gl, [0, 14, 12], null, { h: 3, ms: 700 }); await carry(gl, [-6, 0, 16], null, { h: 3, ms: 500 }); for (const [i, w] of worms.entries()) { await carry(w.mesh, [-4 + i * 4 - (16 + i * 2) + 3, 6.2, -18 + R(-2, 2)], null, { h: 8, ms: 700 }); sfx('tap', 0.3); } } },
    { title: 'أتوقّعُ وأراقب', hint: 'الوعاء', target: () => box, cam: [[0, 12, 22], [0, 4, 0]], text: 'أتوقّعُ ماذا ستفعلُ الديدان، ثم أفحصُها كلَّ ٣ أو ٤ أيّام، وأبقي التربةَ رطبة، وأسجّلُ ملاحظاتي.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); let last = 0;
        await tween(10000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; const d = 1 + Math.floor(t * 14); document.querySelector('#ffTime').textContent = 'اليوم ' + AR(d); prog = t; drawFront();
          worms.forEach((w) => { w.mesh.visible = t < 0.25; }); leaves.forEach((l, i) => { const k = Math.max(0, 1 - t * (1 + i * 0.25)); l.scale.setScalar(Math.max(0.001, k)); });
          if (d >= last + 4) { last = d; addNote('اليوم ' + AR(d), d < 6 ? 'دخلت الديدان التربة وظهرت أنفاق على الجدار' : d < 10 ? 'بدأت الأوراق تتقطّع وتصغر' : 'اختفت معظم الأوراق واختلطت التربة، وكثرت الأنفاق'); } }, (t) => t); ff.classList.remove('on'); },
      q: [{ p: 'أستنتج: ماذا حدثَ لأوراقِ الأشجارِ بمرورِ الوقت؟', o: ['تحلّلتْ وأصبحتْ قطعًا صغيرةً واختفى بعضُها؛ لأنّ الديدانَ أكلتْها', 'كبرتْ وأصبحتْ أكثرَ خضرة', 'لم يتغيّرْ شيء'], a: 0, ex: 'تحلّلتْ وأصبحتْ قطعًا صغيرةً واختفى بعضُها؛ لأنّ الديدانَ أكلتْها وحلّلتْها.' },
        { p: 'أتواصل: كيف غيّرتِ الديدانُ البيئةَ التي تعيشُ فيها؟', o: ['حفرتْ أنفاقًا وقلّبتِ التربة، وحلّلتِ الأوراقَ فأضافتْ موادَّ مغذّية', 'جعلتِ التربةَ جافّةً وصلبة', 'لم تغيّرْ شيئًا'], a: 0, ex: 'حفرتْ أنفاقًا في التربةِ وقلّبتْها، وحلّلتِ الأوراقَ فأضافتْ موادَّ مغذّيةً للتربة.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تغيّرُ الديدانُ بيئتَها؛ فهي تحفرُ أنفاقًا في التربةِ وتقلّبُها فيدخلُها الهواءُ والماء، وتأكلُ الأوراقَ وتحلّلُها فتضيفُ موادَّ مغذّيةً للتربة.</p>',
  more: 'أجرّب: كيف تغيّرُ المخلوقاتُ الحيّةُ الأخرى بيئاتِها؟ أضعُ خطّةً لاختبارِ أفكاري، ثم أجرّبُها.'
});
