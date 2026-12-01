// ===== كيف تنمو اليرقةُ وتتغيّر؟ — العلوم · الصف الثالث · ص ٦٣ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeMagnifier, lenses, lensPose, makeRuler, makeLeaf, makeSheet, glassMaterial, AR } from '../../engine/ui.js';
let cat, segs = [], box, mag, L, ruler, sheet, pupa, fly, crawl = 0, leaves = [], len = 2.5;
function makeCat() { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: 0x7cb342, roughness: 0.45, sheen: 0.6 }); const st = new THREE.MeshStandardMaterial({ color: 0x1b1b1b });
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(i === 11 ? 0.42 : 0.38, 16, 12), i === 11 ? new THREE.MeshPhysicalMaterial({ color: 0x8d6e43, roughness: 0.4 }) : m); s.position.x = i * 0.5; s.scale.set(0.9, 1, 1); g.add(s); segs.push(s);
    if (i < 11 && i % 1 === 0) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfdd835 })); d.position.set(0, 0.2, 0.36); s.add(d); const d2 = d.clone(); d2.position.z = -0.36; s.add(d2); }
    if (i < 3 || (i > 5 && i < 10)) [-1, 1].forEach((k) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 6), i < 3 ? st : m); l.position.set(0, -0.35, k * 0.22); s.add(l); }); }
  [-1, 1].forEach((k) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), st); e.position.set(0.32, 0.1, k * 0.2); segs[11].add(e); }); g.scale.setScalar(0.85); return g; }
startLab({
  short: 'نموّ اليرقة', title: 'كيف تنمو اليرقةُ وتتغيّر؟', page: 63, grade: 'الثالث',
  materials: ['يرقة', 'عدسة مكبّرة', 'مسطرة', 'وعاء بلاستيكي'], safety: 'أتعاملُ مع الحيواناتِ برفق.',
  hyp: { lead: 'أتوقّع: ما التغيّراتُ التي تحدثُ لليرقةِ في أثناءِ نموّها؟', q: 'أتوقّعُ أنّ اليرقةَ في أثناءِ نموّها …', opts: [{ k: 'meta', t: 'يزدادُ طولُها ثم تتحوّلُ إلى عذراءَ ثم فراشة' }, { k: 'same', t: 'تبقى كما هي' }, { k: 'small', t: 'يصغرُ حجمُها' }], good: 'meta' },
  overview: [[0, 20, 28], [0, 1, 0]],
  build() { cat = makeCat(); cat.position.set(-3, 0.3, 4); scene.add(cat); blob(cat, 3, 0.4);
    box = new THREE.Group(); const gm = glassMaterial(); [[18, 8, 0.2, 0, 4, 5], [18, 8, 0.2, 0, 4, -5], [0.2, 8, 10, 9, 4, 0], [0.2, 8, 10, -9, 4, 0], [18, 0.2, 10, 0, 0.1, 0]].forEach(([a, b, c, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), gm); m.position.set(x, y, z); m.renderOrder = 5; box.add(m); }); box.position.set(16, 0, -10); scene.add(box); blob(box, 11, 0.3, false);
    for (let i = 0; i < 5; i++) { const lf = makeLeaf({ w: 3.4, l: 4.6, color: '#4f9a3a' }); lf.rotation.set(-Math.PI / 2, 0, R(0, 6)); lf.position.set(12 + i * 2, 0.3 + i * 0.03, -10 + R(-2, 2)); scene.add(lf); leaves.push(lf); }
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 12, 8), new THREE.MeshStandardMaterial({ color: 0x6d4c41 })); twig.rotation.z = Math.PI / 2 - 0.25; twig.position.set(16, 5, -10); scene.add(twig);
    pupa = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0x8a9a5a, roughness: 0.4, sheen: 0.6 })); pupa.scale.set(1, 2.2, 1); pupa.position.set(15, 3.6, -10); pupa.visible = false; scene.add(pupa);
    fly = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 2, 8), new THREE.MeshStandardMaterial({ color: 0x222 })); body.rotation.z = Math.PI / 2; fly.add(body);
    const wm = new THREE.MeshPhysicalMaterial({ color: 0xff9800, roughness: 0.5, side: THREE.DoubleSide, sheen: 1 }); [-1, 1].forEach((k) => { const w = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), wm); w.scale.set(1, 1.3, 1); w.position.set(0.2, 0, k * 1.2); w.rotation.x = Math.PI / 2; const wp = new THREE.Group(); wp.add(w); fly.add(wp); fly.userData[k] = wp; });
    fly.position.set(15, 4, -10); fly.visible = false; scene.add(fly);
    ruler = makeRuler(30); ruler.position.set(-6, 0.15, 9); scene.add(ruler);
    mag = makeMagnifier(); mag.group.position.set(-18, 0.75, 10); mag.group.rotation.set(-Math.PI / 2, 0, 0.6); L = { m: mag, target: V3(), dist: 3.5, fov: 30, k: 0 }; lenses.push(L);
    sheet = makeSheet(16, 11, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-18, 0.05, -6); scene.add(sheet);
    lab.hooks.push((dt, T) => { if (crawl) segs.forEach((s, i) => s.position.y = Math.max(0, Math.sin(T * 6 - i * 0.6)) * 0.18); if (fly.visible && fly.userData.f) { fly.userData[-1].rotation.x = Math.sin(T * 14) * 0.6; fly.userData[1].rotation.x = -Math.sin(T * 14) * 0.6; } }); },
  steps: [
    { title: 'ألاحظُ اليرقةَ وأرسمُها', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[-1, 9, 12], [-1, 0.5, 4]], text: 'أنظرُ إلى اليرقة، ثم أرسمُها، وأعيّنُ على الرسمِ الأجزاءَ التي أراها. أتعاملُ مع الحيواناتِ برفق.',
      async run() { crawl = 1; L.target.set(1, 0.5, 4); const ps = lensPose(L.target, [-1, 9, 12], 0.45); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 800 }); await tween(500, (t) => L.k = t); await wait(2000); await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [-18, 0.75, 10], [-Math.PI / 2, 0, 0.6], { h: 2, ms: 600 });
        sfx('foil', 1.5); sheet.userData.redraw((x, w, h) => { x.fillStyle = '#7cb342'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(w * 0.2 + i * w * 0.05, h * 0.5, h * 0.07, 0, 7); x.fill(); } x.fillStyle = '#123'; x.font = `700 ${h * 0.06}px Tajawal`; x.textAlign = 'center'; x.fillText('الرأس', w * 0.8, h * 0.3); x.fillText('أرجلٌ حقيقيّة', w * 0.7, h * 0.75); x.fillText('أرجلٌ كاذبة', w * 0.4, h * 0.75); x.fillText('بقعٌ صفراء', w * 0.35, h * 0.28); });
        addNote('أجزاء اليرقة', 'رأس، جسم من حلقات، أرجل حقيقية وأرجل كاذبة، بقع على الجسم'); } },
    { title: 'أقيسُ طولَ اليرقة', hint: 'المسطرة', target: () => ruler, cam: [[0, 10, 12], [0, 0, 6]], text: 'أجدُ طولَ اليرقة، وأسجّلُ القياسَ على الرسم.',
      async run() { crawl = 0; await moveTo(ruler, [-3.6, 0.15, 5.6], 800); sfx('tap'); await wait(1200); addNote('الطول يوم ١', '٥ سم تقريبًا'); await moveTo(ruler, [-6, 0.15, 9], 600); } },
    { title: 'أضعُ اليرقةَ في الوعاء', hint: 'اليرقة', target: () => cat, cam: [[8, 18, 22], [10, 2, -4]], text: 'أضعُ اليرقةَ في الوعاءِ البلاستيكيّ مع أوراقِ نبات.', async run() { crawl = 1; await carry(cat, [13, 0.6, -9], null, { h: 10, ms: 1300 }); } },
    { title: 'أراقبُها يوميًّا', hint: 'الوعاء', target: () => box, cam: [[16, 12, 12], [16, 3, -10]], text: 'أراقبُ اليرقةَ يوميًّا، وأقيسُ طولَها من دونِ إزعاجِها، ثم أرسمُها، وأحدّدُ أيَّ تغيّرات.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); let ph = 0;
        await tween(12000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 24));
          if (t < 0.4) { cat.scale.setScalar(0.85 * (1 + t * 2)); cat.position.x = 11 + t * 6; leaves.forEach((l, i) => l.scale.setScalar(Math.max(0.2, 1 - t * 2 * (i % 2 ? 1 : 0.6)))); if (ph < 1 && t > 0.2) { ph = 1; addNote('اليوم ٨', 'أكلت كثيرًا من الأوراق وزاد طولها إلى ٧ سم'); } }
          else if (t < 0.65) { if (ph < 2) { ph = 2; cat.visible = false; pupa.visible = true; crawl = 0; addNote('اليوم ١٠', 'توقّفت عن الأكل وأصبحت عذراء داخل غلاف'); } }
          else { if (ph < 3) { ph = 3; pupa.material.color.setHex(0x5a4a3a); fly.visible = true; fly.userData.f = 1; addNote('اليوم ٢٠', 'خرجت من العذراء فراشة لها أجنحة'); } fly.position.set(15 + Math.sin(t * 20) * 4, 6 + (t - 0.65) * 8, -10 + Math.cos(t * 14) * 2); fly.rotation.y = t * 20; } }, (t) => t);
        ff.classList.remove('on'); },
      q: [{ p: 'أفسّرُ البيانات: ما التغيّراتُ التي تمرُّ بها اليرقة؟', o: ['يزدادُ طولُها، ثم تصبحُ عذراء، ثم تخرجُ منها فراشة', 'تصغرُ ثم تختفي', 'لا تتغيّرُ أبدًا'], a: 0, ex: 'يزدادُ طولُها وحجمُها، ثم تتوقّفُ عن الأكلِ وتصبحُ عذراءَ داخلَ غلاف، ثم تخرجُ منها فراشةٌ لها أجنحة.' },
        { p: 'أستنتج: ما مراحلُ دورةِ حياةِ الفراشة؟', o: ['البيضة ← اليرقة ← العذراء ← الفراشة', 'اليرقة ← البيضة ← الفراشة', 'الفراشة ← العذراء ← البيضة'], a: 0, ex: 'البيضة ← اليرقة ← العذراء ← الفراشةُ المكتملةُ النموّ.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تنمو اليرقةُ فيزدادُ طولُها وحجمُها، ثم تتحوّلُ إلى عذراء، ثم تخرجُ منها فراشةٌ مكتملةُ النموّ. ومراحلُ دورةِ حياةِ الفراشة: البيضة ← اليرقة ← العذراء ← الفراشة.</p>',
  more: 'أجرّب: كيف يتغيّرُ أبو ذنيبة في أثناءِ نموّه؟ أحاولُ أن أضعَ خطّةً للإجابةِ عن ذلك.'
});
