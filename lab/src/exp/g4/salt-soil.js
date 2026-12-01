// ===== كيف يؤثّرُ تغيّرُ النظامِ البيئيِّ في المخلوقاتِ الحيّة؟ — العلوم · الصف الرابع · ص ١٢١ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makePot, makeLeaf, makeSheet, Beaker, lcdTex, RoundedBoxGeometry, steel, shadowAll, canvasTex, AR } from '../../engine/ui.js';

let pots = [], plants = [], saltPile, scale, sTex, can, tbl, win;
const obs = [];
function plant() { const g = new THREE.Group(); const leaves = []; const st = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 10, 10), new THREE.MeshStandardMaterial({ color: 0x4f7f2f, roughness: 0.5 })); st.position.y = 5; g.add(st);
  for (let i = 0; i < 9; i++) { const lf = makeLeaf({ w: 3.4, l: 5, curl: 0.25, droop: 0.15, color: '#3f8f3a', vein: '#9fd38a' }); const pv = new THREE.Group(); pv.position.y = 2.5 + i * 0.9; pv.rotation.y = i * 2.4; pv.add(lf); lf.rotation.x = -0.9; g.add(pv); leaves.push({ pv, lf, base: -0.9 }); }
  g.userData.leaves = leaves; shadowAll(g); return g; }
function wilt(p, k) { p.userData.leaves.forEach(({ pv, lf, base }, i) => { lf.rotation.x = base - k * (0.9 + i * 0.04); lf.material.color.setRGB(1 + k * 0.25, 1 - k * 0.05, 1 - k * 0.75); lf.scale.set(1 - k * 0.25, 1 - k * 0.1, 1); }); p.rotation.z = k * 0.12; }
const drawT = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.075}px Tajawal`; x.fillText('جدولُ الملاحظات', w / 2, h * 0.07);
  x.font = `800 ${h * 0.055}px Tajawal`; x.fillText('اليوم', w * 0.9, h * 0.18); x.fillText('النبتةُ دونَ ملح', w * 0.6, h * 0.18); x.fillText('النبتةُ مع الملح', w * 0.22, h * 0.18);
  obs.forEach(([a, b], i) => { const y = h * (0.32 + i * 0.16); x.fillStyle = '#123'; x.font = `800 ${h * 0.055}px Tajawal`; x.fillText(AR(i + 1), w * 0.9, y); x.font = `600 ${h * 0.042}px Tajawal`; x.fillStyle = '#0d6b62'; x.fillText(a, w * 0.6, y); x.fillStyle = '#b4232c'; x.fillText(b, w * 0.22, y); }); };
startLab({
  short: 'تغيّر التربة والنبات', title: 'كيف يؤثّرُ تغيّرُ النظامِ البيئيِّ في المخلوقاتِ الحيّة؟', page: 121, grade: 'الرابع',
  materials: ['أصيصان فيهما نباتان متماثلان', 'ملح طعام', 'ماء'],
  safety: 'لا أتذوّقُ الملح، وأغسلُ يديَّ بعدَ لمسِ التربة.',
  hyp: { lead: 'ما تأثيرُ تغيّرِ خصائصِ التربةِ في النباتاتِ المزروعةِ فيها؟', q: 'إذا تغيّرتْ خصائصُ التربةِ في النظامِ البيئيِّ فإنّ النباتاتِ المزروعةَ فيها …',
    opts: [{ k: 'harm', t: 'تتأثّرُ وقد تذبلُ وتموت' }, { k: 'better', t: 'تنمو أفضل' }, { k: 'none', t: 'لا تتأثّرُ أبدًا' }], good: 'harm' },
  overview: [[0, 30, 50], [0, 10, -6]],
  build() {
    win = new THREE.Group(); const glass = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), new THREE.MeshBasicMaterial({ map: canvasTex(512, 340, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb6e8'); g.addColorStop(1, '#e8f4ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#c9e0a8'; c.fillRect(0, h * 0.78, w, h); }) })); win.add(glass);
    const fm = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.5 }); [[42, 1.6, 0, 13.6], [42, 1.6, 0, -13.6], [1.6, 28, 20.6, 0], [1.6, 28, -20.6, 0], [1, 26, 0, 0]].forEach(([w, h, x, y]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.2), fm); f.position.set(x, y, 0.4); win.add(f); });
    win.position.set(0, 34, -40.3); scene.add(win);
    const sunL = new THREE.DirectionalLight(0xfff2d8, 1.2); sunL.position.set(0, 34, -38); sunL.target.position.set(0, 0, 0); scene.add(sunL, sunL.target);
    for (let i = 0; i < 2; i++) { const p = makePot({ r: 5, h: 7 }); p.position.set(-24 + i * 6, 0, 18); scene.add(p); pots.push(p); blob(p, 7, 0.55); const pl = plant(); pl.position.set(0, 6, 0); p.add(pl); plants.push(pl); }
    scale = new THREE.Group(); const sb = new THREE.Mesh(new RoundedBoxGeometry(10, 2.4, 11, 4, 0.6), new THREE.MeshPhysicalMaterial({ color: 0x2d3034, roughness: 0.35 })); sb.position.y = 1.2; scale.add(sb);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.3, 48), steel); plate.position.set(0, 2.55, -1); scale.add(plate);
    sTex = lcdTex(['#123a52', '#0b2738'], '#8fe3ff'); sTex.write('0', 'g'); const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), new THREE.MeshStandardMaterial({ map: sTex, emissive: 0xffffff, emissiveMap: sTex, emissiveIntensity: 0.6 })); sc.rotation.x = -0.9; sc.position.set(0, 2.25, 4.4); scale.add(sc);
    scale.position.set(20, 0, 14); shadowAll(scale); scene.add(scale); blob(scale, 8, 0.55, false);
    saltPile = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); saltPile.position.set(20, 3.8, 13); saltPile.scale.setScalar(0.01); scene.add(saltPile);
    can = new Beaker({ r: 3.5, h: 9.5, max: 250 }); can.setMl(220); can.group.position.set(30, 0, 4); scene.add(can.group); blob(can.group, 5, 0.5);
    tbl = makeSheet(22, 13, drawT); tbl.rotation.x = -Math.PI / 2; tbl.position.set(6, 0.05, 30); scene.add(tbl);
  },
  steps: [
    { title: 'أضعُ النبتتينِ قربَ النافذة', hint: 'الأصيصان', target: () => pots[0], cam: [[0, 26, 34], [0, 10, -20]], text: 'أضعُ نبتتينِ متماثلتينِ في أصيصينِ متماثلينِ قربَ النافذة.',
      async run() { await carry(pots[0], [-9, 0, -30], [0, 0, 0], { h: 6, ms: 1300 }); await carry(pots[1], [9, 0, -30], [0, 0, 0], { h: 6, ms: 1300 }); addNote('البداية', 'نبتتان متماثلتان في أصيصين متماثلين قرب النافذة'); } },
    { title: 'أضيفُ الملحَ إلى أحدِ الأصيصين', hint: 'الميزان', target: () => scale, cam: [[10, 26, 30], [12, 4, 0]], text: 'أضيفُ إلى سطحِ التربةِ في أحدِ الأصيصين ١٠٠ جرامٍ من ملحِ الطعام، وأتركُ الآخرَ من دونِ ملح.',
      async run() { sfx('sand', 1.5); await tween(1500, (t) => { saltPile.scale.setScalar(Math.max(0.01, t)); sTex.write(String(Math.round(100 * t)), 'g'); }); await wait(400);
        await camTo([4, 24, 0], [6, 6, -28], 900); await carry(saltPile, [9, 7.2, -30], [0, 0, 0], { h: 6, ms: 1200 }); sTex.write('0', 'g'); await tween(800, (t) => saltPile.scale.set(1 + t * 0.6, 1 - t * 0.8, 1 + t * 0.6)); sfx('sand', 0.6);
        const lab2 = makeSheet(6, 1.6, (x, w, h) => { x.fillStyle = '#b4232c'; x.font = `800 ${h * 0.6}px Tajawal`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('مع ملح', w / 2, h / 2); }, { px: 256 }); lab2.position.set(9, 3.5, -24.6); scene.add(lab2);
        const lab1 = makeSheet(6, 1.6, (x, w, h) => { x.fillStyle = '#0d6b62'; x.font = `800 ${h * 0.6}px Tajawal`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('دونَ ملح', w / 2, h / 2); }, { px: 256 }); lab1.position.set(-9, 3.5, -24.6); scene.add(lab1);
        addNote('المتغيّر', '١٠٠ جم ملح على تربة أحد الأصيصين فقط'); } },
    { title: 'أروي النبتتينِ وألاحظُ ٤ أيّام', hint: 'كأس الماء', target: () => can.group, cam: [[0, 24, 24], [0, 10, -28]], text: 'أروي النبتتينِ بكميّاتٍ متساويةٍ من الماءِ مدّةَ ٤ أيّام، وألاحظُ التغيّراتِ في شكلِ الأوراقِ ولونِها كلَّ يوم، وأسجّلُها في الجدول.',
      async run() { const D = [['خضراءُ نضرة', 'خضراءُ نضرة'], ['خضراءُ نضرة', 'بدأتْ تذبل'], ['خضراءُ نضرة', 'ذابلةٌ ويصفرُّ لونُها'], ['خضراءُ نضرة', 'ذابلةٌ جدًّا وصفراء']];
        const ff = document.querySelector('#ff'); ff.querySelector('span').textContent = 'الأيّام';
        for (let d = 0; d < 4; d++) { for (const x of [-9, 9]) { await carry(can.group, [x - 4, 12, -30], [0, 0, 0], { h: 3, ms: 600 }); await moveTo(can.group, [x - 4, 12, -30], 250, [0, 0, -1.0]); sfx('pour', 0.6); await tween(500, (t) => can.setMl(220 - (d * 2 + (x > 0 ? 1 : 0)) * 25 - 25 * t)); await moveTo(can.group, [x - 4, 12, -30], 200, [0, 0, 0]); }
          ff.classList.add('on'); await tween(1600, (t) => { document.querySelector('#ffTime').textContent = 'اليوم ' + AR(d + 1); document.querySelector('#ffBar').style.width = ((d + t) / 4 * 100) + '%'; wilt(plants[1], (d + t) / 4); });
          obs.push(D[d]); tbl.userData.redraw(drawT); }
        ff.classList.remove('on'); ff.querySelector('span').textContent = 'تسريعُ الزمن'; await carry(can.group, [30, 0, 4], [0, 0, 0], { h: 3, ms: 700 }); await camTo([0, 18, 6], [0, 10, -28], 900);
        addNote('بعد ٤ أيّام', 'النبتة دون ملح خضراء نضرة، والنبتة مع الملح ذابلة وأوراقها صفراء'); },
      q: [
        { p: 'أقارن: ما الفرقُ بينَ أوراقِ النبتتين؟', o: ['أوراقُ النبتةِ في التربةِ المالحةِ ذبلتْ واصفرّت، والأخرى بقيتْ خضراءَ نضرة', 'النبتتانِ متشابهتانِ تمامًا', 'النبتةُ المالحةُ أكثرُ خضرة'], a: 0, ex: 'أوراقُ النباتِ في التربةِ المالحةِ تذبلُ ويصفرُّ لونُها، أمّا الأخرى فتبقى خضراءَ نضرة.' },
        { p: 'أستنتج: هل تأثّرتِ النباتاتُ بتغيّرِ خصائصِ التربة؟', o: ['نعم؛ فزيادةُ ملوحةِ التربةِ أضرّتْ بالنبات', 'لا؛ لم تتأثّر'], a: 0, ex: 'نعم؛ فتغيّرُ خصائصِ التربةِ (زيادةُ الملوحة) أضرَّ بالنبات؛ لأنّ الملحَ يمنعُ الجذورَ من امتصاصِ الماء.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> يؤثّرُ تغيّرُ النظامِ البيئيِّ في المخلوقاتِ الحيّة؛ فعندما زادتْ ملوحةُ التربةِ ذبلتِ النبتةُ واصفرّتْ أوراقُها، بينما بقيتِ النبتةُ الأخرى نضرة.</p>',
  more: 'هل يمكنُ أن يؤثّرَ تغيّرُ خصائصِ التربةِ في الحيواناتِ التي تعيشُ في النظامِ البيئيّ؟ أكتبُ توقّعي، وأصمّمُ تجربةً لاختبارِه وأنفّذُها.'
});
