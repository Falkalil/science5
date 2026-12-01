// ===== كيف تتغيّرُ الصخورُ بفعلِ المياهِ الجارية؟ — العلوم · الصف الثالث · ص ١٤٣ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, glassMaterial, canvasTex, noise, lumpGeo, makeCard, makeMagnifier, lenses, lensPose, lcdTex, Beaker, AR } from '../../engine/ui.js';
const LB = ['أ', 'ب', 'ج'], MIN = [0, 2, 5]; let jars = [], rocks = [], silt = [], water = [], murk = [], mag, L, watch, lcd, cup;
const sandTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c98f56'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(${170 + i * 8},${110 + i * 5},60,.3)`; c.fillRect(0, i * 32, w, 14); } noise(c, w, h, 9000, '#7a4a20', 0.1, 0.4, 1, 2); noise(c, w, h, 5000, '#f0d0a0', 0.1, 0.3, 1, 2); });
function rockGeo(seed, amp) { const g = lumpGeo(0.8, amp, seed, 24); return g; }
startLab({
  short: 'الصخور والماء', title: 'كيف تتغيّرُ الصخورُ بفعلِ المياهِ الجارية؟', page: 143, grade: 'الثالث',
  materials: ['كأس مدرّجة', 'صخور رملية', 'ثلاثة أوعية بلاستيكية مغطّاة', 'ساعة إيقاف', 'عدسة مكبّرة'], safety: 'أُحكمُ إغلاقَ الأوعيةِ قبلَ رجِّها، وأمسحُ الماءَ إذا انسكب.',
  hyp: { lead: 'ماذا يحدثُ للصخورِ عندما تتحرّكُ في الماء؟', q: 'إذا حرّكتُ الصخورَ بقوّةٍ في الماءِ فإنّ …', opts: [{ k: 'small', t: 'أطرافَها تتكسّرُ فتصبحُ أصغرَ وأنعم' }, { k: 'big', t: 'حجمَها يزداد' }, { k: 'none', t: 'شيئًا لا يحدث' }], good: 'small' },
  overview: [[0, 22, 34], [0, 5, 0]],
  build() { for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const j = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [3.6, 0], [3.8, 0.3], [3.8, 10], [3.6, 10], [3.6, 0.3], [0, 0.25]].map((p) => new THREE.Vector2(...p)), 56), glassMaterial()); j.renderOrder = 5; g.add(j);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 1, 40), new THREE.MeshPhysicalMaterial({ color: [0xe53935, 0x1e88e5, 0x43a047][i], roughness: 0.4, clearcoat: 0.6 })); lid.position.y = 10.4; g.add(lid);
      const lb = makeCard({ w: 2.6, h: 2.6, text: LB[i], font: 240, color: '#fffde7' }); lb.position.set(0, 6, 3.85); g.add(lb);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 1, 48), new THREE.MeshPhysicalMaterial({ color: 0xbfe3f2, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false })); w.geometry.translate(0, 0.5, 0); w.position.y = 0.3; w.scale.y = 0.001; w.renderOrder = 4; g.add(w); water.push(w);
      const mk = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 7.5, 40), new THREE.MeshStandardMaterial({ color: 0xb08a5a, transparent: true, opacity: 0, depthWrite: false })); mk.position.y = 4.1; g.add(mk); murk.push(mk);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 1, 40), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1, color: 0xd8b080 })); st.geometry.translate(0, 0.5, 0); st.position.y = 0.3; st.scale.y = 0.001; g.add(st); silt.push(st);
      g.position.set(12 - i * 12, 0, 0); scene.add(g); blob(g, 5, 0.45, false); jars.push(g); lid.position.set(0, 0.5, 7); lid.userData.home = true; g.userData.lid = lid;
      const rs = []; for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(rockGeo(i * 10 + k, 0.35), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 })); r.position.set(12 - i * 12 + R(-3, 3), 0.8, 12 + R(-1.5, 1.5)); r.castShadow = true; scene.add(r); rs.push(r); } rocks.push(rs); }
    cup = new Beaker({ r: 3, h: 10, max: 600 }); cup.setMl(600); cup.group.position.set(24, 0, 8); scene.add(cup.group); blob(cup.group, 4, 0.5);
    watch = new THREE.Group(); const wb = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1, 40), new THREE.MeshPhysicalMaterial({ color: 0x1e88e5, roughness: 0.3, clearcoat: 1 })); watch.add(wb); lcd = lcdTex(['#c9d3b6', '#aab792'], '#1b2316'); const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshBasicMaterial({ map: lcd })); sc.rotation.x = -Math.PI / 2; sc.position.y = 0.52; watch.add(sc); watch.position.set(-22, 0.5, 10); scene.add(watch); lcd.write('0:00');
    mag = makeMagnifier(); mag.group.position.set(-22, 0.75, -4); mag.group.rotation.set(-Math.PI / 2, 0, 0.6); L = { m: mag, target: V3(), dist: 5, fov: 30, k: 0 }; lenses.push(L); },
  steps: [
    { title: 'أضعُ الصخورَ والماء', hint: 'الكأس المدرّجة', target: () => cup.group, cam: [[0, 22, 34], [0, 4, 2]], text: 'أضعُ ملصقًا على كلِّ وعاء (أ، ب، ج)، وأضعُ فيها قطعًا متساويةً من الصخر، وأملؤُها بالكميّةِ نفسِها من الماء، ثم أغطّيها.',
      async run() { for (let i = 0; i < 3; i++) { const x = 12 - i * 12; for (const r of rocks[i]) await carry(r, [x + R(-1.8, 1.8), 1.1, R(-1.8, 1.8)], null, { h: 12, ms: 380 }); sfx('clink', 0.4); }
        for (let i = 0; i < 3; i++) { const x = 12 - i * 12; await carry(cup.group, [x - 4.5, 15, 0], [0, 0, 0], { h: 2, ms: 600 }); await moveTo(cup.group, [x - 4.5, 15, 0], 300, [0, 0, -1.4]); sfx('pour', 1); await tween(800, (t) => { cup.setMl(600 - (i + t) * 200); water[i].scale.y = Math.max(0.001, t * 8); }); await moveTo(cup.group, [x - 4.5, 15, 0], 250, [0, 0, 0]); }
        await carry(cup.group, [24, 0, 8], [0, 0, 0], { h: 2, ms: 500 }); for (const j of jars) { await carry(j.userData.lid, [0, 10.4, 0], null, { h: 4, ms: 400 }); sfx('click'); } } },
    { title: 'أرجُّ الوعاءينِ (ب) و(ج)', hint: 'ساعة الإيقاف', target: () => watch, cam: [[-4, 18, 34], [-4, 5, 0]], text: 'أتركُ الوعاءَ (أ) ولا أحرّكُه. أرجُّ (ب) بقوّةٍ دقيقتين، و(ج) خمسَ دقائق، ثم أتركُهما حتى يصفوا.',
      async run() { for (const i of [1, 2]) { const j = jars[i], x0 = j.position.x; await moveTo(j, [x0, 5, 0], 400); sfx('beep'); sfx('fizz', MIN[i] * 0.8);
          await tween(1200 * MIN[i], (t) => { j.position.set(x0 + Math.sin(t * 90 * MIN[i]) * 1.2, 5 + Math.abs(Math.sin(t * 70 * MIN[i])) * 1.2, 0); j.rotation.z = Math.sin(t * 90 * MIN[i]) * 0.3; const m = Math.floor(t * MIN[i] * 60); lcd.write(Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'));
            rocks[i].forEach((r, k) => { const sc = 1 - t * 0.12 * MIN[i] / 5 * 2.2; r.scale.setScalar(Math.max(0.6, sc)); r.position.set(x0 + Math.sin(t * 40 + k) * 1.8 + j.position.x - x0, 3 + Math.sin(t * 55 + k * 2) * 2.2, Math.cos(t * 47 + k) * 1.8); r.rotation.set(t * 30 + k, t * 25, 0); }); murk[i].material.opacity = Math.min(0.55, t * 0.6); }, (t) => t);
          sfx('beep'); j.rotation.z = 0; await moveTo(j, [x0, 0, 0], 400); rocks[i].forEach((r) => r.position.set(x0 + R(-1.8, 1.8), 1.1, R(-1.8, 1.8)));
          const lump = MIN[i] / 5; rocks[i].forEach((r, k) => { r.geometry.dispose(); r.geometry = rockGeo(i * 10 + k, 0.35 - lump * 0.3); }); addNote('الوعاء (' + LB[i] + ')', 'رجّ ' + AR(MIN[i]) + ' دقائق'); }
        addNote('الوعاء (أ)', 'لم يُحرَّك'); const ff = document.querySelector('#ff'); ff.classList.add('on'); document.querySelector('#ffTime').textContent = 'أتركُها حتى تصفو';
        await tween(3000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; [1, 2].forEach((i) => { murk[i].material.opacity = 0.55 * (1 - t); silt[i].scale.y = Math.max(0.001, t * (i === 1 ? 0.4 : 0.9)); }); }); ff.classList.remove('on'); } },
    { title: 'ألاحظُ بالعدسةِ المكبّرة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 14, 24], [0, 2, 0]], text: 'ألاحظ: أستخدمُ العدسةَ المكبّرة، وألاحظُ الصخورَ في الأوعيةِ كلِّها. ماذا حدث؟',
      async run() { for (let i = 0; i < 3; i++) { const x = 12 - i * 12; L.target.set(x, 1.2, 0); const cp = [x, 8, 14]; camTo(cp, [x, 1.5, 0], 700); const ps = lensPose(L.target, cp, 0.42); await carry(mag.group, ps.p, ps.r, { h: 3, ms: 700 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(1300); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [-22, 0.75, -4], [-Math.PI / 2, 0, 0.6], { h: 3, ms: 700 });
        addNote('(أ)', 'الصخور بأطراف حادّة كما هي'); addNote('(ب)', 'الأطراف أنعم قليلًا، وفتات قليل في القاع'); addNote('(ج)', 'الصخور أصغر وأنعم، وفتات أكثر في القاع'); },
      q: [{ p: 'أستنتج: كيف تتغيّرُ الصخورُ بفعلِ المياهِ الجارية؟', o: ['تتكسّرُ أطرافُها وتصبحُ أصغرَ وأنعم، وكلّما زادتْ مدّةُ الرجِّ زادَ التفتّت', 'تكبرُ وتصبحُ أخشن', 'لا تتغيّرُ أبدًا'], a: 0, ex: 'تتكسّرُ أطرافُها وتصبحُ أصغرَ وأنعم، ويتجمّعُ فتاتٌ صغيرٌ في قاعِ الوعاء، وكلّما زادتْ مدّةُ الرجِّ زادَ التفتّت.' }] }
  ],
  concl: '<p><b>أستنتج:</b> عندما تحرّكُ المياهُ الجاريةُ الصخور، تصطدمُ ببعضِها فتتكسّرُ أطرافُها وتصبحُ أصغرَ وأنعم، ويتكوّنُ فتاتٌ صغير. وكلّما طالتِ المدّةُ زادَ التفتّت.</p>',
  more: 'أجرّب: هل أحصلُ على النتائجِ نفسِها لو استخدمتُ أنواعًا أخرى من الصخور؟ أضعُ خطّةً للإجابةِ عن ذلك، ثم أجرّبُها عمليًّا.'
});
