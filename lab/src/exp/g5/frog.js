// ===== ما المراحلُ التي تمرُّ بها دورةُ حياةِ الحيوان؟ — العلوم · الصف الخامس · ص ٦٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makeSheet, glassMaterial, waterMaterial, lumpGeo, canvasTex, noise, shadowAll, AR } from '../../engine/ui.js';

const STG = [
  { n: 'بيوضٌ مخصّبة', d: '١/٤', desc: 'بيوضٌ سوداءُ داخلَ مادّةٍ هلاميةٍ شفّافة' },
  { n: 'أبو ذنيبة', d: '٥/٤', desc: 'رأسٌ وذيلٌ طويل، بلا أرجل، يعيشُ في الماء' },
  { n: 'أبو ذنيبة', d: '٢٣/٦', desc: 'أكبرُ حجمًا، ظهرتْ له رِجلانِ خلفيّتان' },
  { n: 'ضفدعٌ غيرُ بالغ', d: '٧/٧', desc: 'أربعُ أرجل، وذيلٌ قصيرٌ يختفي تدريجيًّا' },
  { n: 'ضفدعٌ بالغ', d: '٢١/٧', desc: 'أربعُ أرجلٍ قويّة، بلا ذيل، يعيشُ في الماءِ واليابسة' }
];
const skin = () => canvasTex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4f7d2f'); g.addColorStop(1, '#a9c46a'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(40,60,20,${R(0.3, 0.7)})`; c.beginPath(); c.ellipse(R(0, w), R(0, h * 0.6), R(6, 22), R(5, 16), R(0, 3), 0, 7); c.fill(); } noise(c, w, h, 5000, '#203010', 0.05, 0.2, 1, 2); });
const tadTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3b3326'; c.fillRect(0, 0, w, h); noise(c, w, h, 3000, '#7a6a48', 0.1, 0.4, 1, 3); });
function eye(r) { const g = new THREE.Group(); const e = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xc9a23a, roughness: 0.1, clearcoat: 1 })); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 16, 10), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.05 })); p.position.z = r * 0.55; p.scale.z = 0.6; g.add(p); return g; }
function limb(mat, pts, r) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), 16, r, 8), mat); }
function tail(len, w, mat) { const s = new THREE.Shape(); s.moveTo(0, -w); s.quadraticCurveTo(len * 0.5, -w * 1.1, len, 0); s.quadraticCurveTo(len * 0.5, w * 1.1, 0, w); s.closePath(); const g = new THREE.ShapeGeometry(s, 10); const m = new THREE.Mesh(g, mat); m.rotation.x = Math.PI / 2; m.userData.wig = true; return m; }
function frog(scale, tailLen) {
  const g = new THREE.Group(); const mat = new THREE.MeshPhysicalMaterial({ map: skin(), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const body = new THREE.Mesh(lumpGeo(1, 0.05, 3, 40), mat); body.scale.set(1.15, 0.7, 1.5); body.position.y = 0.8; body.rotation.x = -0.25; g.add(body);
  const head = new THREE.Mesh(lumpGeo(1, 0.03, 5, 32), mat); head.scale.set(1.05, 0.55, 0.9); head.position.set(0, 1.05, 1.3); g.add(head);
  [-1, 1].forEach((s) => { const e = eye(0.32); e.position.set(s * 0.6, 1.5, 1.45); g.add(e);
    g.add(limb(mat, [[s * 0.9, 0.7, -0.9], [s * 1.9, 0.5, -0.6], [s * 1.2, 0.2, 0.2], [s * 2.0, 0.12, 0.6]], 0.26));
    g.add(limb(mat, [[s * 0.7, 0.7, 0.9], [s * 1.0, 0.35, 1.3], [s * 1.1, 0.1, 1.6]], 0.16)); });
  if (tailLen) { const t = tail(tailLen, 0.25, new THREE.MeshStandardMaterial({ color: 0x4f6a2a, roughness: 0.5, side: THREE.DoubleSide })); t.position.set(0, 0.7, -1.4); t.rotation.z = -Math.PI / 2; g.add(t); }
  g.scale.setScalar(scale); shadowAll(g); return g;
}
function tadpole(scale, legs) {
  const g = new THREE.Group(); const mat = new THREE.MeshPhysicalMaterial({ map: tadTex(), roughness: 0.3, clearcoat: 0.8 });
  const b = new THREE.Mesh(lumpGeo(1, 0.03, 2, 32), mat); b.scale.set(0.8, 0.65, 1.1); g.add(b);
  [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.1 })); e.position.set(s * 0.45, 0.25, 0.75); g.add(e); });
  const t = tail(2.8, 0.5, new THREE.MeshPhysicalMaterial({ color: 0x6b5e44, roughness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); t.rotation.set(0, Math.PI / 2, 0); t.position.z = -0.9; g.add(t);
  if (legs) [-1, 1].forEach((s) => g.add(limb(mat, [[s * 0.4, -0.2, -0.7], [s * 0.9, -0.3, -0.9], [s * 1.0, -0.35, -1.4]], 0.09)));
  g.scale.setScalar(scale); shadowAll(g); return g;
}
function eggs() {
  const g = new THREE.Group(); const jelly = glassMaterial(0x0a1810, 0.12);
  for (let i = 0; i < 36; i++) { const p = V3(R(-1.6, 1.6), R(0, 0.9), R(-1.2, 1.2)); const s = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), jelly); s.position.copy(p); s.renderOrder = 6; g.add(s); const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 })); d.position.copy(p); g.add(d); }
  return g;
}
let models = [], dishes = [], cards = [], table;
const rows = [];
const drawTable = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.06}px Tajawal`; x.fillText('جدولُ مراحلِ دورةِ حياةِ الضفدع', w / 2, h * 0.07);
  const cx = [0.88, 0.72, 0.4, 0.1]; x.font = `800 ${h * 0.042}px Tajawal`; ['المرحلة', 'التاريخ', 'تركيبُ الجسم', 'المدّة'].forEach((t, i) => x.fillText(t, w * cx[i], h * 0.16));
  x.strokeStyle = '#666'; x.lineWidth = 2; for (let r = 0; r <= 5; r++) { x.beginPath(); x.moveTo(w * 0.02, h * (0.2 + r * 0.155)); x.lineTo(w * 0.98, h * (0.2 + r * 0.155)); x.stroke(); }
  rows.forEach((r, i) => { const y = h * (0.28 + i * 0.155); x.fillStyle = '#1238a0'; x.font = `700 ${h * 0.036}px Tajawal`; x.fillText(`${AR(i + 1)}. ${STG[i].n}`, w * cx[0], y); x.fillText(STG[i].d, w * cx[1], y); x.font = `600 ${h * 0.03}px Tajawal`; x.fillText(STG[i].desc, w * cx[2], y); if (r.dur) { x.fillStyle = '#b4232c'; x.font = `800 ${h * 0.036}px Tajawal`; x.fillText(r.dur, w * cx[3], y); } }); };

startLab({
  short: 'دورة حياة الضفدع', title: 'ما المراحلُ التي تمرُّ بها دورةُ حياةِ الحيوان؟', page: 67, grade: 'الخامس',
  materials: ['صورُ مراحلِ دورةِ حياةِ الضفدع', 'جدولٌ لتسجيلِ البيانات'],
  safety: 'أتعاملُ مع المخلوقاتِ الحيّةِ برفق، وأغسلُ يديَّ بعدَ ملامسةِ ماءِ البِركة.',
  hyp: { lead: 'أعتبرُ نفسي عضوًا في فريقٍ يدرسُ دورةَ حياةِ الضفادع. أيُّ المراحلِ أتوقّعُ أنّها الأطول؟', q: 'أتوقّعُ أنّ أطولَ مرحلةٍ في دورةِ حياةِ الضفدعِ هي …',
    opts: [{ k: 'tad', t: 'مرحلةُ أبي ذنيبة' }, { k: 'egg', t: 'مرحلةُ البيوض' }, { k: 'young', t: 'مرحلةُ الضفدعِ غيرِ البالغ' }], good: 'tad' },
  overview: [[0, 30, 56], [0, 2, 2]],
  build() {
    const items = [eggs(), tadpole(0.45, false), tadpole(0.85, true), frog(0.75, 1.2), frog(1.1, 0)];
    items.forEach((m, i) => {
      const x = 20 - i * 10;
      const dish = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [4, 0], [4.2, 0.2], [4.2, 1.6], [4.05, 1.6], [4.05, 0.25], [0, 0.25]].map((p) => new THREE.Vector2(...p)), 64), glassMaterial());
      dish.position.set(x, 0, 0); dish.renderOrder = 5; scene.add(dish); dishes.push(dish); blob(dish, 5, 0.45, false);
      if (i < 3) { const w = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 1.1, 64), waterMaterial()); w.position.set(x, 0.8, 0); scene.add(w); }
      else { const rock = new THREE.Mesh(lumpGeo(1.6, 0.2, i), new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 0.9 })); rock.scale.y = 0.5; rock.position.set(x + 1.5, 0.6, -1.2); rock.castShadow = true; scene.add(rock); }
      m.position.set(x, i < 3 ? 0.9 : 0.3, 0); m.rotation.y = R(-0.6, 0.6) + Math.PI; scene.add(m); models.push(m);
      const c = makeCard({ w: 6.5, h: 2.6, t: 0.06, color: '#fffdf2', text: `${AR(i + 1)}. ${STG[i].n} (${STG[i].d})`, font: 40 }); c.rotation.x = -Math.PI / 2 + 0.3; c.position.set(x, 0.8, 6); scene.add(c); cards.push(c);
    });
    table = makeSheet(34, 18, drawTable); table.rotation.x = -Math.PI / 2; table.position.set(0, 0.05, 16); scene.add(table);
    lab.hooks.push((dt, T) => models.forEach((m, i) => { m.traverse((o) => { if (o.userData.wig) o.rotation.x = Math.PI / 2 + Math.sin(T * 6 + i) * 0.25; }); if (i === 1 || i === 2) { m.position.x = 20 - i * 10 + Math.sin(T * 0.7 + i) * 1.2; m.rotation.y = Math.PI + Math.cos(T * 0.7 + i) * 0.5; } }));
  },
  steps: [
    {
      title: 'ألاحظُ مراحلَ دورةِ الحياة', hint: 'البيوض', target: () => dishes[0], cam: [[20, 10, 14], [20, 1, 0]],
      text: 'أنظرُ بتمعّنٍ إلى المراحلِ التي تمرُّ بها دورةُ حياةِ الضفدع، وإلى تاريخِ كلِّ مرحلة.',
      async run() { for (let i = 0; i < 5; i++) { const x = 20 - i * 10; await camTo([x, 9, 13], [x, 1, 0], 1300); sfx('tap'); await wait(900); } await camTo([0, 30, 56], [0, 2, 2], 1200); },
      q: [{ p: 'كيف يختلفُ الحيوانُ في المرحلةِ ٢ عنه في المرحلةِ ٤؟', o: ['في المرحلةِ ٢ له ذيلٌ ولا أرجلَ له ويعيشُ في الماء، وفي المرحلةِ ٤ له أرجل', 'لا فرقَ بينهما', 'في المرحلةِ ٢ له أربعُ أرجل'], a: 0, ex: 'في المرحلةِ ٢ يكونُ أبا ذنيبةٍ له ذيلٌ ولا أرجلَ له ويعيشُ في الماء، وفي المرحلةِ ٤ يكونُ ضفدعًا له أرجل.' }]
    },
    {
      title: 'أعملُ جدولًا', hint: 'الجدول', target: () => table, cam: [[0, 26, 30], [0, 0, 14]],
      text: 'أعملُ جدولًا أسجّلُ فيه التغيُّراتِ التي تطرأُ على تركيبِ جسمِ الضفدعِ خلالَ كلِّ مرحلة.',
      async run() { for (let i = 0; i < 5; i++) { rows.push({}); sfx('foil', 0.5); table.userData.redraw(drawTable); await wait(700); } STG.forEach((s, i) => addNote(`المرحلة ${AR(i + 1)} (${s.d})`, s.desc)); }
    },
    {
      title: 'أفسّرُ البيانات', hint: 'الجدول', target: () => table, cam: [[0, 24, 28], [0, 0, 14]],
      text: 'أستخدمُ التواريخَ لتحديدِ الفترةِ التي تمرُّ بها كلُّ مرحلة، وأسجّلُ البياناتِ في الجدول.',
      async run() { const D = ['٤ أيام', '≈ ٩٣ يومًا', '(ضمن أبي ذنيبة)', '١٤ يومًا', '—']; for (let i = 0; i < 5; i++) { rows[i].dur = D[i]; sfx('tap'); table.userData.redraw(drawTable); await wait(500); } addNote('المدد', 'البيوض ٤ أيام، أبو ذنيبة نحو ٩٣ يومًا، الضفدع غير البالغ ١٤ يومًا'); },
      q: [
        { p: 'ما أقصرُ مرحلةٍ في دورةِ حياةِ الضفدع؟ وما أطولُها؟', o: ['أقصرُها البيوض (٤ أيام)، وأطولُها أبو ذنيبة', 'أقصرُها أبو ذنيبة، وأطولُها البيوض', 'كلُّ المراحلِ متساوية'], a: 0, ex: 'أقصرُها مرحلةُ البيوض (٤ أيام: من ١/٤ إلى ٥/٤)، وأطولُها مرحلةُ أبي ذنيبة (من ٥/٤ إلى ٧/٧ تقريبًا).' },
        { p: 'أستنتج: متى كان التغيُّرُ الأكبرُ للحيوان؟', o: ['في مرحلةِ أبي ذنيبة؛ تنمو الأرجلُ ويختفي الذيلُ تدريجيًّا', 'في مرحلةِ البيوض', 'بعدَ أن أصبحَ ضفدعًا بالغًا'], a: 0, ex: 'في مرحلةِ أبي ذنيبة؛ حيث تنمو الأرجلُ ويختفي الذيلُ تدريجيًّا ويتحوّلُ إلى ضفدع.' }
      ]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> يمرُّ الضفدعُ بدورةِ حياةٍ فيها تحوّلٌ كامل: بيوضٌ مخصّبة ← أبو ذنيبة ← ضفدعٌ غيرُ بالغ ← ضفدعٌ بالغ. وأطولُ المراحلِ مرحلةُ أبي ذنيبة، وفيها يحدثُ التغيّرُ الأكبر.</p>',
  more: 'كيف تنمو بيضةُ الضفدعِ المخصّبةُ إلى أبي ذنيبة؟ أبحثُ عن صورٍ تمثّلُ الأيامَ الأربعةَ الأولى من حياتِه.'
});
