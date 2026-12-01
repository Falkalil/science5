// ===== كيف ينتقلُ الماءُ في النباتاتِ الوعائية؟ — العلوم · الصف الخامس · ص ٣٩ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makeLeaf, makeRuler, canvasTex, noise, glassMaterial, shadowAll, AR } from '../../engine/ui.js';

const DIST = [4, 7, 12]; // سم: بلا أوراق، ورقة واحدة، كلّ الأوراق
const cups = [], stalks = [];
let dye, ruler;
function makeStalk(nLeaves) {
  const g = new THREE.Group(); const H = 22;
  const geo = new THREE.CylinderGeometry(0.85, 1.0, H, 28, 30); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x *= 1.35; if (z > 0.2) z -= 0.55 * Math.exp(-(x * x) / 0.5); const y = p.getY(i); x += Math.sin((y + H / 2) / H * 1.2) * 0.6; p.setXYZ(i, x, y, z); }
  geo.computeVertexNormals(); geo.translate(0, H / 2, 0);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 1024; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const paint = (f) => { const c = cv.getContext('2d'); const gr = c.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#a9d27a'); gr.addColorStop(1, '#d9edb0'); c.fillStyle = gr; c.fillRect(0, 0, 256, 1024);
    for (let k = 0; k < 14; k++) { c.fillStyle = k % 2 ? 'rgba(90,140,50,.35)' : 'rgba(255,255,255,.18)'; c.fillRect(k * 18.3, 0, 7, 1024); }
    if (f > 0) { const y0 = 1024 * (1 - f / H); const bg = c.createLinearGradient(0, y0 - 30, 0, 1024); bg.addColorStop(0, 'rgba(40,90,210,0)'); bg.addColorStop(0.08, 'rgba(40,90,210,.55)'); bg.addColorStop(1, 'rgba(30,70,190,.35)');
      c.fillStyle = bg; for (let k = 0; k < 14; k++) c.fillRect(k * 18.3 + 2, y0, 4, 1024 - y0); }
    tex.needsUpdate = true; };
  paint(0);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3 })); m.castShadow = true; g.add(m);
  const leaves = [];
  for (let i = 0; i < 5; i++) { const lf = makeLeaf({ w: 3.2, l: 4.6, curl: 0.2, droop: 0.35, color: '#4f9a3a', vein: '#b6dc8f', serrate: 0.35 });
    const piv = new THREE.Group(); piv.position.set(0.6 + (i - 2) * 0.15, H - 0.2 - (i % 2) * 1.2, 0); piv.rotation.set(R(-0.6, -0.2), i / 5 * Math.PI * 2, (i - 2) * 0.35); piv.add(lf); lf.rotation.x = -0.3; g.add(piv); leaves.push(piv); }
  g.userData = { paint, leaves, H, keep: nLeaves };
  shadowAll(g); return g;
}
startLab({
  short: 'انتقال الماء في الكرفس', title: 'كيف ينتقلُ الماءُ في النباتاتِ الوعائيةِ؟', page: 39, grade: 'الخامس',
  materials: ['ثلاث كؤوس', 'ماء', 'ملوّن (صبغة) طعام أزرق', 'ثلاث سيقان من نبات الكرفس مع أوراقها', 'مسطرة'],
  safety: 'لا أتذوّقُ ملوّنَ الطعام، وأغسلُ يديَّ بعدَ التجربة.',
  hyp: { lead: 'كيف يؤثّرُ عددُ أوراقِ النباتِ في حركةِ الماءِ عبرَ ساقِه؟', q: 'إذا قلَّ عددُ أوراقِ النباتِ فإنَّ …',
    opts: [{ k: 'less', t: 'الماءَ ينتقلُ في الساقِ مسافةً أقلَّ' }, { k: 'more', t: 'الماءَ ينتقلُ في الساقِ مسافةً أكبرَ' }, { k: 'none', t: 'عددَ الأوراقِ لا يؤثّرُ في انتقالِ الماءِ' }], good: 'less' },
  overview: [[0, 34, 66], [0, 10, 0]],
  build() {
    [-9, 0, 9].forEach((x, i) => { const b = new Beaker(); b.group.position.set(x, 0, 4); scene.add(b.group); blob(b.group, 5, 0.55); cups.push(b); });
    const jug = new Beaker({ r: 4.6, h: 13, max: 600 }); jug.setMl(500); jug.group.position.set(26, 0, -2); scene.add(jug.group); blob(jug.group, 6.5, 0.55); objs.jug = jug;
    // زجاجة الملوّن الأزرق
    dye = new THREE.Group();
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 4.5, 24), glassMaterial(0x001a55, 0.4)); bt.position.y = 2.25; dye.add(bt);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3.4, 24), new THREE.MeshStandardMaterial({ color: 0x1846c8, roughness: 0.2 })); liq.position.y = 1.8; dye.add(liq);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); tip.position.y = 5.5; dye.add(tip);
    dye.position.set(18, 0, 12); shadowAll(dye); scene.add(dye); blob(dye, 2.2, 0.5);
    for (let i = 0; i < 3; i++) { const s = makeStalk(i === 0 ? 0 : i === 1 ? 1 : 5); s.rotation.set(-Math.PI / 2 + 0.02, 0, Math.PI / 2); s.position.set(-24, 1.0, -6 + i * 4.2); scene.add(s); stalks.push(s); }
    ruler = makeRuler(30); ruler.position.set(4, 0.13, 17); scene.add(ruler); blob(ruler, 4, 0.3, false);
  },
  steps: [
    {
      title: 'أملأُ الكؤوسَ وأضيفُ الملوّن', hint: 'دورق الماء', target: () => objs.jug.group, cam: [[6, 26, 40], [6, 5, 4]],
      text: 'أملأُ الكؤوسَ الثلاثَ بكمياتٍ متساويةٍ من الماء، وأضعُ ثلاثَ نقاطٍ من ملوّنِ الطعامِ الأزرقِ في كلِّ كأس.',
      async run() {
        const j = objs.jug;
        for (const c of cups) { const p = c.group.position; await carry(j.group, [p.x - 6, 6, p.z], [0, 0, 0], { h: 4, ms: 900 }); await moveTo(j.group, [p.x - 6, 6, p.z], 350, [0, 0, -0.9]); sfx('pour', 1.2); const m0 = j.ml; await tween(1200, (t) => { c.setMl(150 * t); j.setMl(m0 - 150 * t); }); await moveTo(j.group, [p.x - 6, 6, p.z], 300, [0, 0, 0]); }
        await carry(j.group, [26, 0, -2], [0, 0, 0], { h: 2, ms: 900 });
        for (const c of cups) {
          const p = c.group.position; await carry(dye, [p.x + 0.5, 15, p.z], [Math.PI * 0.95, 0, 0], { h: 3, ms: 700 });
          for (let d = 0; d < 3; d++) { const drop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), new THREE.MeshStandardMaterial({ color: 0x1846c8 })); drop.position.set(p.x + 0.5, 9.5, p.z); scene.add(drop); sfx('drip'); await tween(300, (t) => { drop.position.y = 9.5 - (9.5 - c.surfaceY()) * t * t; }); scene.remove(drop); }
          await tween(700, (t) => { c.waterMat.color.set(0xf2fbff).lerp(new THREE.Color(0x4f86ff), t * 0.8); c.waterMat.attenuationColor.set(0xd8f0ff).lerp(new THREE.Color(0x1a3fb8), t); c.waterMat.attenuationDistance = 40 - 36 * t; });
        }
        await carry(dye, [18, 0, 12], [0, 0, 0], { h: 2, ms: 800 });
        addNote('الكؤوس', '١٥٠ مل ماء + ٣ نقاط ملوّن أزرق في كلٍّ منها');
      }
    },
    {
      title: 'أُعدُّ السيقانَ الثلاث', hint: 'سيقان الكرفس', target: () => stalks[1], cam: [[-14, 28, 30], [-20, 1, -2]],
      text: 'أزيلُ جميعَ الأوراقِ عن الساقِ الأولى، وأتركُ ورقةً واحدةً فقط على الساقِ الثانية، أمّا الساقُ الثالثةُ فأتركُها كما هي.',
      async run() {
        for (const s of stalks) { const L = s.userData.leaves; for (let i = s.userData.keep; i < L.length; i++) { const lf = L[i]; const wp = lf.getWorldPosition(V3(0, 0, 0)); s.remove(lf); scene.add(lf); lf.position.copy(wp); sfx('foil', 0.25); await moveTo(lf, [R(-34, -28), 0.4, R(-12, 6)], 380, [-Math.PI / 2, R(0, 6), 0]); } }
        // وضع السيقان في الكؤوس
        await camTo([0, 30, 46], [0, 10, 4], 900);
        for (let i = 0; i < 3; i++) { const p = cups[i].group.position; await carry(stalks[i], [p.x, 0.5, p.z], [0, R(-0.4, 0.4), 0.08], { h: 20, ms: 1300 }); sfx('clink'); }
        addNote('السيقان', 'الأولى بلا أوراق، والثانية بورقة واحدة، والثالثة بكلّ أوراقها');
      },
      q: [{ p: 'ما المتغيّرُ المستقلُّ والمتغيّرُ التابعُ في هذه التجربة؟', o: ['المستقلّ: عددُ الأوراق — التابع: المسافةُ التي ينتقلُها الماءُ الملوّن', 'المستقلّ: لونُ الماء — التابع: طولُ الكأس', 'المستقلّ: المسافة — التابع: عددُ الأوراق'], a: 0, ex: 'المتغيّرُ المستقلّ: عددُ الأوراقِ على الساق. المتغيّرُ التابع: المسافةُ التي ينتقلُها الماءُ الملوّنُ في الساق.' }]
    },
    {
      title: 'ألاحظُ في اليومِ التالي', hint: 'الكؤوس', target: () => cups[1].group, cam: [[0, 22, 38], [0, 12, 4]],
      text: 'في اليومِ التالي أتفحّصُ الكؤوس. ماذا حدثَ للماء؟',
      async run() {
        const ff = document.querySelector('#ff'); ff.classList.add('on');
        await tween(9000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = AR(Math.floor(t * 24)) + ' ساعة';
          stalks.forEach((s, i) => s.userData.paint(DIST[i] * t)); cups.forEach((c, i) => c.setMl(150 - (6 + i * 10) * t));
          stalks[2].userData.leaves.slice(0, 5).forEach((lf) => lf.children[0].material.color.setRGB(1 - 0.35 * t, 1 - 0.2 * t, 1)); }, (t) => t);
        ff.classList.remove('on'); addNote('بعد يوم', 'انخفض الماء قليلًا في الكؤوس، وصعد اللون الأزرق في السيقان، وأكثرها الساق ذات الأوراق الكثيرة');
      },
      q: [{ p: 'ماذا حدثَ للماءِ في الكؤوس؟', o: ['قلَّ الماءُ قليلًا، وصعدَ الماءُ الملوّنُ في السيقان', 'زادَ الماءُ في الكؤوس', 'تحوّلَ لونُ الماءِ إلى الأخضر'], a: 0, ex: 'امتصّتِ السيقانُ الماءَ عبرَ أوعيةِ الخشب، فقلَّ الماءُ في الكؤوس وظهرَ اللونُ الأزرقُ داخلَ السيقان، وكان النقصُ أكبرَ في كأسِ الساقِ ذاتِ الأوراقِ الكثيرة.' }]
    },
    {
      title: 'أقيسُ', hint: 'المسطرة', target: () => ruler, cam: [[-6, 18, 34], [-6, 8, 4]],
      text: 'أُخرجُ كلَّ ساقٍ وأستخدمُ المسطرةَ لأقيسَ المسافةَ التي انتقلَها الماءُ الملوّنُ فيها.',
      async run() {
        for (let i = 0; i < 3; i++) {
          const s = stalks[i]; await carry(s, [-18 + i * 7, 0.9, 14], [-Math.PI / 2, 0, 0], { h: 6, ms: 900 });
        }
        for (let i = 0; i < 3; i++) {
          const s = stalks[i]; await moveTo(ruler, [-18 + i * 7 + 2.4, 0.15, 14 - 15.65], 600, [0, Math.PI / 2, 0]); sfx('tap');
          const mk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.25), new THREE.MeshStandardMaterial({ color: 0xd62828 })); mk.position.set(-18 + i * 7, 1.6, 14 - DIST[i]); scene.add(mk);
          await wait(500);
          addNote(['الساق بلا أوراق', 'الساق بورقة واحدة', 'الساق بكلّ الأوراق'][i], `انتقل الماء ${AR(DIST[i])} سم`);
        }
        await camTo([-11, 30, 22], [-11, 0, 6], 900);
      },
      q: [
        { p: 'أفسّرُ البيانات: هل أثّرَ عددُ الأوراقِ في نقلِ الماء؟', o: ['نعم؛ كلّما زادَ عددُ الأوراقِ زادتِ المسافةُ التي انتقلَها الماء', 'لا؛ انتقلَ الماءُ المسافةَ نفسَها', 'نعم؛ الساقُ بلا أوراقٍ نقلتِ الماءَ أكثر'], a: 0, ex: 'كلّما زادَ عددُ الأوراقِ زادتِ المسافة، لأنّ الأوراقَ تفقدُ الماءَ من ثغورِها (النتح) فتسحبُ ماءً أكثرَ عبرَ الخشب.' },
        { p: 'هل تدعمُ النتائجُ الفرضيّةَ: «إذا قلَّ عددُ الأوراقِ انتقلَ الماءُ مسافةً أقلّ»؟', o: ['نعم، تدعمُها', 'لا، تعارضُها'], a: 0, ex: 'الساقُ بلا أوراقٍ نقلتِ الماءَ ٤ سم فقط، وبورقةٍ واحدة ٧ سم، وبكلِّ الأوراق ١٢ سم.' }
      ]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> ينتقلُ الماءُ في النباتاتِ الوعائيةِ عبرَ أنابيبَ (الخشب) من الأسفلِ إلى الأعلى. وكلّما زادَ عددُ الأوراقِ زادَ فقدُ الماءِ منها بالنتح، فينتقلُ الماءُ في الساقِ مسافةً أكبر.</p>',
  more: 'ما المتغيّراتُ الأخرى التي تؤثّرُ في انتقالِ الماءِ في النبات؟ كيف تؤثّرُ إضافةُ السكّرِ أو الملحِ في انتقالِ الماءِ في النبات؟'
});
