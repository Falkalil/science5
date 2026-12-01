// ===== ما الذي تحتاجُ إليه أوراقُ النباتاتِ لكي تعيش؟ — العلوم · الصف الثاني · ص ٣١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makePlant, makeCard, canvasTex, noise, AR } from '../../engine/ui.js';
let A, B, cup, roll, foilMat, orig = [];
startLab({
  short: 'الأوراق والضوء', title: 'ما الذي تحتاجُ إليه أوراقُ النباتاتِ لكي تعيش؟', page: 31, grade: 'الثاني',
  materials: ['نبتتان', 'ورقُ ألومنيوم'], safety: 'أتعاملُ مع أوراقِ النباتِ برفقٍ حتى لا تتمزّق.',
  hyp: { lead: 'أغطّي أوراقَ إحدى النبتتينِ بورقِ الألومنيوم، وأتركُ الأخرى في ضوءِ الشمس.', q: 'أتوقّعُ أنّه بعدَ أسبوعٍ فإنّ النبتةَ المغطّاةَ أوراقُها …', opts: [{ k: 'wilt', t: 'تذبلُ أوراقُها ويتغيّرُ لونُها' }, { k: 'grow', t: 'تنمو أكثرَ من الأخرى' }, { k: 'same', t: 'تبقى مثلَ الأخرى' }], good: 'wilt' },
  overview: [[0, 22, 38], [0, 6, 0]],
  build() { A = makePlant({ leaves: 7 }); A.position.set(-8, 0, 0); scene.add(A); blob(A, 6, 0.5, false); B = makePlant({ leaves: 7 }); B.position.set(8, 0, 0); scene.add(B); blob(B, 6, 0.5, false);
    foilMat = new THREE.MeshPhysicalMaterial({ color: 0xd8dade, metalness: 1, roughness: 0.32, side: THREE.DoubleSide, map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ddd'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '90,90,90'},.5)`; c.lineWidth = R(1, 3); c.beginPath(); c.moveTo(R(0, w), R(0, h)); c.lineTo(R(0, w), R(0, h)); c.stroke(); } }) });
    roll = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 12, 32), foilMat); roll.rotation.z = Math.PI / 2; roll.position.set(22, 1.2, 8); roll.castShadow = true; scene.add(roll); blob(roll, 6, 0.4);
    cup = new Beaker(); cup.setMl(230); cup.group.position.set(-22, 0, 8); scene.add(cup.group); blob(cup.group, 5, 0.5);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(2.5, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffe066 })); sun.position.set(0, 30, -38); scene.add(sun); },
  steps: [
    { title: 'أغطّي أوراقَ نبتة', hint: 'ورق الألومنيوم', target: () => roll, cam: [[10, 16, 26], [8, 7, 0]], text: 'أضعُ النبتتينِ في مكانٍ مشمس، ثم أغطّي أوراقَ إحداهما بورقِ الألومنيوم.',
      async run() { await carry(roll, [14, 6, 4], null, { h: 3, ms: 700 }); for (const o of B.userData.leaves) { if (o.pv.scale.x < 0.1) continue; orig.push([o.lf, o.lf.material]); sfx('foil', 0.3); await tween(220, (t) => o.lf.scale.setScalar(1 + t * 0.12)); o.lf.material = foilMat; }
        await carry(roll, [22, 1.2, 8], null, { h: 3, ms: 600 }); addNote('النبتة الثانية', 'غطّيتُ أوراقها بورق الألومنيوم'); } },
    { title: 'أحافظُ على التربةِ رطبة', hint: 'كأس الماء', target: () => cup.group, cam: [[0, 20, 34], [0, 5, 0]], text: 'أحافظُ على التربةِ رطبةً في الأصيصين.',
      async run() { for (const x of [-8, 8]) { await carry(cup.group, [x - 4, 12, 0], [0, 0, 0], { h: 3, ms: 700 }); await moveTo(cup.group, [x - 4, 12, 0], 300, [0, 0, -1]); sfx('pour', 0.8); await tween(700, () => cup.setMl(cup.ml - 1)); await moveTo(cup.group, [x - 4, 12, 0], 250, [0, 0, 0]); } await carry(cup.group, [-22, 0, 8], [0, 0, 0], { h: 2, ms: 600 }); } },
    { title: 'أسجّلُ مدّةَ أسبوع', hint: 'النبتتان', target: () => B, cam: [[0, 18, 32], [0, 6, 0]], text: 'أتوقّع، ثم أكتبُ ما ألاحظُه خلالَ أسبوع.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); await tween(8000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 6)); A.userData.grow(t * 0.6); }, (t) => t); ff.classList.remove('on');
        await camTo([8, 13, 18], [8, 7, 0], 900); sfx('foil', 1); for (const [lf, m] of orig) { lf.material = m; lf.scale.setScalar(1); } B.userData.wilt(0.85); await wait(800);
        addNote('النبتة في الضوء', 'بقيت خضراء ونمت'); addNote('النبتة المغطّاة', 'ذبلت أوراقها وتغيّر لونها'); },
      q: [{ p: 'ماذا حدثَ للنبتةِ المغطّاةِ أوراقُها بورقِ الألومنيوم؟', o: ['ذبلتْ أوراقُها وتغيّرَ لونُها؛ لأنّها لم تحصلْ على ضوءِ الشمس', 'نمتْ أكثرَ من الأخرى', 'لم يحدثْ لها شيء'], a: 0, ex: 'ذبلتْ أوراقُها وتغيّرَ لونُها؛ لأنّها لم تحصلْ على ضوءِ الشمس.' },
        { p: 'ما الذي تحتاجُ إليه الأوراقُ لكي تعيش؟', o: ['ضوءُ الشمسِ والهواءُ لتصنعَ الغذاءَ للنبات', 'ورقُ الألومنيوم', 'الظلامُ فقط'], a: 0, ex: 'تحتاجُ الأوراقُ إلى ضوءِ الشمسِ والهواءِ لتصنعَ الغذاءَ للنبات.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تحتاجُ أوراقُ النباتِ إلى ضوءِ الشمسِ والهواءِ لتصنعَ الغذاءَ للنبات؛ فإذا غُطّيتْ عن الضوءِ ذبلتْ وتغيّرَ لونُها.</p>',
  more: 'أتوقّع: ماذا يحدثُ إذا رفعتُ ورقَ الألومنيومِ عن أوراقِ النبتةِ المغطّاة؟ ألاحظُ النبتةَ مدّةَ أسبوع. هل كانَ توقّعي صحيحًا؟'
});
