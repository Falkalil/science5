// ===== هل تحتاجُ البذورُ إلى الماءِ لتنبتَ وتنمو؟ — العلوم · الصف الثالث · ص ٥٣ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makeMagnifier, lenses, lensPose, makeCard, canvasTex, noise, AR } from '../../engine/ui.js';
let bags = [], towels = [], seeds = [], mag, L, spoon, cup;
function bean() { const g = new THREE.SphereGeometry(0.55, 24, 16); g.scale(1.6, 0.7, 1); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xe9dcc0, roughness: 0.4, clearcoat: 0.6 })); m.castShadow = true;
  const root = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.3, -0.2, 0.6), V3(0.2, -0.3, 1.4), V3(0.5, -0.3, 2.4)]), 16, 0.12, 6), new THREE.MeshStandardMaterial({ color: 0xf4efd8, roughness: 0.6 })); root.position.set(0.6, 0, 0.2); root.scale.setScalar(0.001); m.add(root); m.userData.root = root;
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.08), new THREE.MeshBasicMaterial({ color: 0x8a7a5a })); crack.rotation.x = -Math.PI / 2; crack.position.y = 0.39; crack.visible = false; m.add(crack); m.userData.crack = crack; return m; }
startLab({
  short: 'البذور والماء', title: 'هل تحتاجُ البذورُ إلى الماءِ لتنبتَ وتنمو؟', page: 53, grade: 'الثالث',
  materials: ['٦ بذور سريعة الإنبات', 'عدسة مكبّرة', 'منشفتان ورقيّتان', 'ماء', 'كيسان بلاستيكيّان', 'ملعقة طعام'], safety: 'لا أضعُ البذورَ في فمي، وأغسلُ يديَّ بعدَ النشاط.',
  hyp: { lead: 'أكوّنُ فرضيّة: هل تحتاجُ البذورُ إلى الماءِ لتنبتَ وتنمو؟', q: 'إذا لم تحصلِ البذورُ على الماءِ فإنّها …', opts: [{ k: 'no', t: 'لا تنبت' }, { k: 'yes', t: 'تنبتُ بسرعةٍ أكبر' }, { k: 'same', t: 'تنبتُ مثلَ البذورِ المبلّلة' }], good: 'no' },
  overview: [[0, 26, 30], [0, 0, 2]],
  build() { for (let i = 0; i < 6; i++) { const s = bean(); s.position.set(-4 + (i % 3) * 2.6, 0.4, 12 + Math.floor(i / 3) * 2); s.rotation.y = R(0, 6); scene.add(s); seeds.push(s); }
    for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 11), new THREE.MeshPhysicalMaterial({ color: 0xf4f8ff, roughness: 0.1, transparent: true, opacity: 0.25, clearcoat: 1, depthWrite: false })); b.position.set(i ? -9 : 9, 0.3, -4); scene.add(b);
      const zip = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 0.4), new THREE.MeshStandardMaterial({ color: i ? 0x1e88e5 : 0xe53935 })); zip.position.set(0, 0.15, -5.3); b.add(zip);
      const lb = makeCard({ w: 4, h: 1.8, text: i ? 'جاف' : 'رطب', font: 120, color: '#fffde7' }); lb.rotation.x = -Math.PI / 2; lb.position.set(4, 0.3, -3.6); b.add(lb); bags.push(b);
      const t = new THREE.Mesh(new THREE.BoxGeometry(11, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fafafa'; c.fillRect(0, 0, w, h); noise(c, w, h, 1500, '#ccc', 0.05, 0.25, 1, 2); }) })); t.position.set(i ? -9 : 9, 0.2, 10); t.castShadow = true; scene.add(t); towels.push(t); }
    spoon = new THREE.Group(); const sm = new THREE.MeshPhysicalMaterial({ color: 0xcfd3d6, metalness: 1, roughness: 0.25 }); const bw = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, 6.28, Math.PI / 2, Math.PI / 2), sm); bw.scale.set(1, 0.4, 0.7); spoon.add(bw); const hd = new THREE.Mesh(new THREE.BoxGeometry(6, 0.2, 0.5), sm); hd.position.x = 3.6; spoon.add(hd); spoon.position.set(20, 0.5, 6); scene.add(spoon);
    cup = new Beaker(); cup.setMl(180); cup.group.position.set(24, 0, -6); scene.add(cup.group); blob(cup.group, 5, 0.5);
    mag = makeMagnifier(); mag.group.position.set(10, 0.75, 18); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(), dist: 3, fov: 30, k: 0 }; lenses.push(L); },
  steps: [
    { title: 'ألاحظُ البذور', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 14, 22], [-1, 0, 12]], text: 'أنظرُ إلى البذورِ بالعدسةِ المكبّرة، وأرسمُ ما أشاهدُه.',
      async run() { L.target.copy(seeds[1].position); const ps = lensPose(L.target, [0, 14, 22], 0.45); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 800 }); await tween(500, (t) => L.k = t); await wait(1800); await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [10, 0.75, 18], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 600 }); addNote('البذور', 'صلبة، ملساء، بيضاء مائلة إلى الصفرة، لها غلاف'); } },
    { title: 'أبلّلُ منشفةً واحدة', hint: 'الملعقة', target: () => spoon, cam: [[0, 22, 30], [0, 0, 4]], text: 'أثني المنشفتين، وأضعُ ملعقتينِ من الماءِ على إحداهما، ثم أضعُ كلَّ منشفةٍ في كيس: رطب، وجاف.',
      async run() { await Promise.all(towels.map((t) => tween(500, (k) => t.scale.set(1, 1, 1 - k * 0.45)))); for (let k = 0; k < 2; k++) { await carry(spoon, [24, 4.5, -6], null, { h: 4, ms: 500 }); cup.setMl(cup.ml - 15); await carry(spoon, [9, 2.5, 10], null, { h: 3, ms: 500 }); await moveTo(spoon, [9, 2.5, 10], 250, [1, 0, 0]); sfx('drip', 0.4); await moveTo(spoon, [9, 2.5, 10], 200, [0, 0, 0]); }
        towels[0].material = towels[0].material.clone(); towels[0].material.color.setRGB(0.82, 0.86, 0.9); await carry(spoon, [20, 0.5, 6], null, { h: 3, ms: 500 });
        await carry(towels[0], [9, 0.62, -4], null, { h: 3, ms: 700 }); await carry(towels[1], [-9, 0.62, -4], null, { h: 3, ms: 700 }); addNote('الكيسان', 'رطب: منشفة مبلّلة — جاف: منشفة جافّة'); } },
    { title: 'أضعُ البذورَ وأغلقُ الكيسين', hint: 'البذور', target: () => seeds[0], cam: [[0, 22, 26], [0, 0, -2]], text: 'أضعُ ثلاثَ بذورٍ في كلِّ كيس، وأغلقُ الكيسين، ثم أضعُهما في مكانٍ دافئ.',
      async run() { for (const [i, s] of seeds.entries()) { const bx = i < 3 ? 9 : -9; await carry(s, [bx - 3 + (i % 3) * 3, 1, -4], null, { h: 3, ms: 450 }); } sfx('foil', 0.6); objs.warm = true; } },
    { title: 'أراقبُ مدّةَ أسبوع', hint: 'الكيسان', target: () => bags[0], cam: [[0, 18, 18], [0, 0, -4]], text: 'أراقبُ البذورَ كلَّ يومٍ مدّةَ أسبوع، وأسجّلُ ما أشاهدُه. إذا جفّتِ المنشفةُ أضيفُ ملعقتينِ من الماء.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); let day = 0;
        await tween(9000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; const d = 1 + Math.floor(t * 6.99); document.querySelector('#ffTime').textContent = 'اليوم ' + AR(d);
          seeds.slice(0, 3).forEach((s, i) => { const sw = Math.min(1, t * 2.5); s.scale.setScalar(1 + sw * 0.35); s.userData.crack.visible = t > 0.35; const r = Math.max(0.001, (t - 0.45 - i * 0.04) * 2); s.userData.root.scale.setScalar(Math.min(1, r)); });
          if (d !== day) { day = d; if (d === 2 || d === 4 || d === 7) addNote('اليوم ' + AR(d), d === 2 ? 'البذور الرطبة انتفخت، والجافّة لم تتغيّر' : d === 4 ? 'تكسّر غلاف البذور الرطبة وخرج جذر صغير' : 'الجذور طالت في الكيس الرطب، والبذور الجافّة كما هي'); } }, (t) => t); ff.classList.remove('on');
        await camTo([9, 10, 6], [9, 0, -4], 900); await wait(800); await camTo([-9, 10, 6], [-9, 0, -4], 900); },
      q: [{ p: 'أفسّرُ البيانات: ما البذورُ التي تغيّرت؟ وكيف تغيّرت؟', o: ['البذورُ في الكيسِ الرطبِ انتفختْ وتكسّرَ غلافُها وخرجَ منها جذرٌ صغير', 'البذورُ في الكيسِ الجافِّ نبتت', 'لم تتغيّرْ أيُّ بذرة'], a: 0, ex: 'البذورُ في الكيسِ الرطبِ انتفختْ وتكسّرَ غلافُها وخرجَ منها جذرٌ صغير، أمّا البذورُ في الكيسِ الجافِّ فلم تتغيّر.' },
        { p: 'هل نتائجي تدعمُ فرضيتي؟', o: ['نعم؛ إذا لم تحصلِ البذورُ على الماءِ فإنّها لا تنبت', 'لا؛ البذورُ لا تحتاجُ إلى الماء'], a: 0, ex: 'نعم؛ إذا لم تحصلِ البذورُ على الماءِ فإنّها لا تنبت.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تحتاجُ البذورُ إلى الماءِ لتنبت؛ فالبذورُ التي حصلتْ على الماءِ انتفختْ وتكسّرَ غلافُها وخرجَ منها جذر، أمّا البذورُ الجافّةُ فلم تتغيّر.</p>',
  more: 'أجرّب: ماذا يحدثُ إذا بلّلتُ المنشفةَ الورقيّةَ بمادّةٍ أخرى غيرِ الماءِ مثلِ الزيتِ والخلّ؟ أضعُ خطّة، ثم أجرّبُها عمليًّا.'
});
