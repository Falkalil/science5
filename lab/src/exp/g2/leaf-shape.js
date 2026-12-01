// ===== كيف يساعدُ شكلُ الورقةِ على نموِّ النبات؟ — العلوم · الصف الثاني · ص ٩٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeScissors, makeTape, Beaker, canvasTex, noise, AR } from '../../engine/ui.js';
let towel, wrap, sc, tape, cup, open, rolled, wetO = 0, wetR = 0;
const towelMat = () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide, map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fafafa'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } noise(c, w, h, 2000, '#ccc', 0.05, 0.25, 1, 2); }) });
function leafGeo() { const s = new THREE.Shape(); s.moveTo(0, -4); s.bezierCurveTo(3, -2, 3, 2, 0, 4.5); s.bezierCurveTo(-3, 2, -3, -2, 0, -4); return new THREE.ShapeGeometry(s, 24); }
const tint = (m, k) => m.color.setRGB(1 - k * 0.28, 1 - k * 0.24, 1 - k * 0.16);
startLab({
  short: 'شكل الورقة', title: 'كيف يساعدُ شكلُ الورقةِ على نموِّ النبات؟', page: 97, grade: 'الثاني',
  materials: ['مناشفُ ورقيّة', 'مقصّ', 'ماء', 'شريطٌ لاصق', 'ورقُ تغليفٍ بلاستيكيّ'], safety: 'أستعملُ المقصَّ بحذر، وأمسحُ الماءَ إذا انسكب.',
  hyp: { lead: 'أقارنُ بينَ ورقةٍ مفتوحةٍ وورقةٍ ملفوفةٍ في الاحتفاظِ بالماء.', q: 'أتوقّعُ أنّ الورقةَ التي تبقى رطبةً مدّةً أطولَ هي …', opts: [{ k: 'rolled', t: 'الورقةُ الملفوفة' }, { k: 'open', t: 'الورقةُ المفتوحة' }, { k: 'same', t: 'تجفّانِ معًا' }], good: 'rolled' },
  overview: [[0, 24, 28], [0, 0, 0]],
  build() { towel = new THREE.Mesh(new THREE.BoxGeometry(16, 0.1, 11), towelMat()); towel.position.set(-14, 0.06, -6); towel.receiveShadow = true; scene.add(towel);
    wrap = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), new THREE.MeshPhysicalMaterial({ color: 0xeef6ff, roughness: 0.1, transparent: true, opacity: 0.35, clearcoat: 1, side: THREE.DoubleSide })); wrap.rotation.x = -Math.PI / 2; wrap.position.set(6, 0.04, 2); scene.add(wrap);
    sc = makeScissors(); sc.position.set(-4, 0.4, 10); sc.rotation.set(-Math.PI / 2, 0, 0.6); scene.add(sc); blob(sc, 4, 0.4); tape = makeTape(); tape.position.set(20, 0, -10); scene.add(tape);
    cup = new Beaker(); cup.setMl(200); cup.group.position.set(22, 0, 8); scene.add(cup.group); blob(cup.group, 5, 0.5); },
  steps: [
    { title: 'أقصُّ ورقتين', hint: 'المقصّ', target: () => sc, cam: [[-12, 20, 14], [-14, 0, -6]], text: 'أقصُّ المناشفَ الورقيّةَ على شكلِ ورقتيْ نبات.',
      async run() { for (const [i, x] of [-18, -10].entries()) { for (let k = 0; k <= 8; k++) { const a = k / 8 * 6.28; await moveTo(sc, [x + Math.sin(a) * 2.6, 0.6, -6 + Math.cos(a) * 4], 90); if (k % 2) sfx('tap', 0.25); }
          const lf = new THREE.Mesh(leafGeo(), towelMat()); lf.rotation.x = -Math.PI / 2; lf.position.set(x, 0.2, -6); lf.castShadow = true; scene.add(lf); if (i) open = lf; else rolled = lf; }
        towel.material = towel.material.clone(); towel.visible = false; await carry(sc, [-4, 0.4, 10], [-Math.PI / 2, 0, 0.6], { h: 2, ms: 400 }); } },
    { title: 'ألفُّ إحداهما', hint: 'الشريط اللاصق', target: () => tape, cam: [[-14, 14, 12], [-16, 1, -4]], text: 'ألفُّ واحدةً من الورقتين، وألصقُ نهايتَيها لتبقى مغلقة.',
      async run() { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 8.5, 32, 1, true), rolled.material); r.rotation.x = Math.PI / 2; r.position.copy(rolled.position); r.position.y = 0.95; r.scale.set(2.8, 1, 0.05); r.castShadow = true; scene.add(r);
        rolled.visible = false; sfx('foil', 0.8); await tween(900, (k) => r.scale.set(2.8 - k * 1.8, 1, 0.05 + k * 0.95)); rolled = r;
        await carry(tape, [-18, 2, -6], null, { h: 3, ms: 600 }); sfx('foil', 0.4); const band = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 1.2, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.2, side: THREE.DoubleSide })); band.position.y = 0; r.add(band); await carry(tape, [20, 0, -10], null, { h: 3, ms: 600 }); } },
    { title: 'أبلّلُ الورقتين', hint: 'كأس الماء', target: () => cup.group, cam: [[6, 18, 20], [6, 0, 2]], text: 'أضعُ الورقتينِ على ورقِ التغليف، وأبلّلُهما بالماء.',
      async run() { await carry(open, [10, 0.12, 2], null, { h: 2, ms: 600 }); await carry(rolled, [2, 0.95, 2], null, { h: 2, ms: 600 });
        for (const [o, x] of [[open, 10], [rolled, 2]]) { await carry(cup.group, [x - 3.5, 9, 2], [0, 0, 0], { h: 2, ms: 600 }); await moveTo(cup.group, [x - 3.5, 9, 2], 300, [0, 0, -1]); sfx('pour', 0.7); await tween(600, (k) => { cup.setMl(cup.ml - 0.8); tint(o.material, k); }); await moveTo(cup.group, [x - 3.5, 9, 2], 250, [0, 0, 0]); }
        wetO = wetR = 1; await carry(cup.group, [22, 0, 8], [0, 0, 0], { h: 2, ms: 600 }); } },
    { title: 'أتفحّصُ كلَّ ١٥ دقيقة', hint: 'الورقتان', target: () => open, cam: [[6, 14, 16], [6, 0, 2]], text: 'ألاحظ: أتفحّصُ الورقتينِ كلَّ ١٥ دقيقة. أيُّهما بقيتْ رطبةً مدّةً أطول؟',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); let last = -1;
        await tween(9000, (t) => { const m = Math.floor(t * 120); document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'بعدَ ' + AR(m) + ' دقيقة'; wetO = Math.max(0, 1 - t * 1.8); wetR = Math.max(0.15, 1 - t * 0.7); tint(open.material, wetO); tint(rolled.material, wetR);
          const q = Math.floor(m / 15); if (q !== last && q > 0) { last = q; addNote(AR(q * 15) + ' دقيقة', `المفتوحة: ${wetO > 0.05 ? 'رطبة' : 'جافّة'} — الملفوفة: رطبة`); } }, (t) => t); ff.classList.remove('on'); },
      q: [{ p: 'أيُّ الورقتينِ بقيتْ رطبةً مدّةً أطول؟', o: ['الورقةُ الملفوفة؛ لأنّ الجزءَ المعرَّضَ منها للهواءِ والشمسِ أقلّ', 'الورقةُ المفتوحة', 'جفّتا في الوقتِ نفسِه'], a: 0, ex: 'الورقةُ الملفوفة؛ لأنّ الجزءَ المعرَّضَ منها للهواءِ والشمسِ أقلّ، فيتبخّرُ منها الماءُ ببطء.' },
        { p: 'كيف يفيدُ ذلك نباتاتِ الصحراء؟', o: ['الأوراقُ الملفوفةُ أو الصغيرةُ تحتفظُ بالماءِ مدّةً أطولَ في الجوِّ الحارِّ الجافّ', 'تجعلُ النباتَ أطول', 'لا فائدةَ له'], a: 0, ex: 'الأوراقُ الملفوفةُ أو الصغيرةُ تحتفظُ بالماءِ مدّةً أطولَ في الجوِّ الحارِّ الجافّ.' }] }
  ],
  concl: '<p><b>أستنتج:</b> شكلُ الورقةِ يساعدُ النباتَ على العيشِ في بيئتِه؛ فالأوراقُ الملفوفةُ أو الصغيرةُ يقلُّ ما يتبخّرُ منها من ماء، فتحتفظُ بالماءِ مدّةً أطول، وهذا يفيدُ نباتاتِ الصحراء.</p>',
  more: 'أستخلصُ النتائج: أيُّ أنواعِ الأوراقِ يمكنُ أن أجدَها في الصحراءِ أو المواطنِ الجافّة؟'
});
