// ===== ما معالمُ سطحِ الأرض؟ — العلوم · الصف الخامس · ص ١٤٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, waterMaterial, canvasTex, noise } from '../../engine/ui.js';

const S = [
  { n: 'شاطئُ شمالِ ينبع', t: 'coast', f: ['شاطئٌ رمليّ', 'بحر'] },
  { n: 'وادي حنيفة (الرياض)', t: 'wadi', f: ['وادٍ', 'مجرى سيل', 'نخيل'] },
  { n: 'جبالُ طويق (الرياض)', t: 'mount', f: ['جبالٌ وحافّاتٌ صخرية', 'سهل'] },
  { n: 'وادي لجب (جازان)', t: 'canyon', f: ['وادٍ ضيّقٌ عميق', 'ماءٌ جارٍ', 'جدرانٌ صخرية'] }
];
const hf = (t, x, z) => {
  const n = (a, b) => Math.sin(a * 0.9 + b * 0.4) * 0.5 + Math.sin(a * 2.3 - b * 1.7) * 0.25 + Math.sin(a * 5.1 + b * 3.3) * 0.1;
  if (t === 'coast') return Math.max(-1.2, 1.8 + z * 0.35 + n(x, z) * 0.4 + (z < -2 ? (z + 2) * 0.5 : 0));
  if (t === 'wadi') { const d = Math.abs(x - Math.sin(z * 0.35) * 2); return 0.4 + Math.min(3.2, d * d * 0.12) + n(x, z) * 0.35; }
  if (t === 'mount') { const e = 1 / (1 + Math.exp(-(z + 1) * 2.2)); return 0.3 + (1 - e) * (6 + n(x, z) * 1.2) + Math.max(0, n(x * 1.3, z) * 0.3); }
  const d = Math.abs(x - Math.sin(z * 0.5) * 1.2); return d < 1.4 ? -0.6 + d * 0.2 : Math.min(7, 2.5 + (d - 1.4) * 4 + n(x, z) * 0.6);
};
const pal = { coast: [[-9, '#d9c49a'], [0.5, '#e6d2a6'], [3, '#c9b48a']], wadi: [[0, '#b99a6a'], [1, '#c8a878'], [3, '#a67c52']], mount: [[0, '#d6b88a'], [2, '#b5835a'], [5, '#8a5a3a']], canyon: [[-9, '#8a7a6a'], [2, '#7a6a5a'], [5, '#5e4e40']] };
function diorama(s, x0, z0) {
  const g = new THREE.Group(); const geo = new THREE.PlaneGeometry(18, 14, 90, 70); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = []; const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = hf(s.t, x, z); if (Math.abs(x) > 8.6 || Math.abs(z) > 6.6) y = Math.min(y, 0.2); p.setY(i, y);
    const P = pal[s.t]; let k = P[0][1]; for (const [h, cc] of P) if (y >= h) k = cc; c.set(k); c.offsetHSL(0, 0, R(-0.04, 0.04)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const rock = canvasTex(256, 256, (cx, w, h) => { cx.fillStyle = '#808080'; cx.fillRect(0, 0, w, h); noise(cx, w, h, 9000, '#fff', 0.05, 0.25, 1, 3); noise(cx, w, h, 6000, '#000', 0.05, 0.25, 1, 3); }, false, [6, 5]);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: rock, bumpScale: 1.2 })); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const base = new THREE.Mesh(new THREE.BoxGeometry(18.4, 1.6, 14.4), new THREE.MeshStandardMaterial({ color: 0x3a2e24, roughness: 0.7 })); base.position.y = -0.8; g.add(base);
  if (s.t === 'coast' || s.t === 'canyon') { const w = new THREE.Mesh(new THREE.BoxGeometry(s.t === 'coast' ? 18 : 18, 0.1, s.t === 'coast' ? 4.5 : 14), waterMaterial()); w.material.color.set(0xdff4f2); w.material.attenuationColor.set(s.t === 'coast' ? 0x1f8a9a : 0x4a7a5a); w.material.attenuationDistance = 3; w.position.set(0, s.t === 'coast' ? 0.2 : -0.2, s.t === 'coast' ? -4.8 : 0); g.add(w); }
  if (s.t === 'wadi') for (let i = 0; i < 6; i++) { const z = -5 + i * 2, x = Math.sin(z * 0.35) * 2 + R(1.5, 2.5) * (i % 2 ? 1 : -1); const tr = new THREE.Group(); const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x7a5a3a })); tk.position.y = 1.3; tr.add(tk); for (let f = 0; f < 7; f++) { const fr = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.6, 4), new THREE.MeshStandardMaterial({ color: 0x3f7a2a })); fr.position.y = 2.6; fr.rotation.set(1.1, f / 7 * 6.28, 0); fr.translateY(0.7); tr.add(fr); } tr.position.set(x, hf('wadi', x, z), z); tr.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.add(tr); }
  g.position.set(x0, 0.8, z0); scene.add(g); blob(g, 13, 0.4, false);
  const lab = makeCard({ w: 12, h: 2, t: 0.06, color: '#fffdf2', text: s.n, font: 44 }); lab.rotation.x = -Math.PI / 2 + 0.3; lab.position.set(x0, 0.6, z0 + 9); scene.add(lab);
  return g;
}
const D = [];
startLab({
  short: 'معالم سطح الأرض', title: 'ما معالمُ سطحِ الأرض؟', page: 145, grade: 'الخامس',
  materials: ['صور شاطئ شمال ينبع', 'صور وادي حنيفة', 'صور جبال طويق', 'صور وادي لجب'],
  safety: 'عندَ زيارةِ الأوديةِ أبتعدُ عن مجاري السيولِ وقتَ الأمطار.',
  hyp: { lead: 'أتفحّصُ معالمَ سطحِ الأرضِ في أربعةِ أماكنَ من المملكة، وأصنّفُها.', q: 'أتوقّعُ أنّ معالمَ سطحِ الأرضِ يمكنُ تصنيفُها إلى …',
    opts: [{ k: 'lw', t: 'معالمَ يابسةٍ ومعالمَ مائية' }, { k: 'one', t: 'نوعٍ واحدٍ فقط' }], good: 'lw' },
  overview: [[0, 44, 56], [0, 0, 2]],
  build() { [[-11, -6], [11, -6], [-11, 14], [11, 14]].forEach(([x, z], i) => D.push(diorama(S[i], x, z))); },
  steps: [
    { title: 'ألاحظ', hint: 'المجسّمات', target: () => D[0], cam: [[0, 40, 50], [0, 0, 2]], text: 'أنظرُ إلى المجسّماتِ التي تمثّلُ صورَ الأماكنِ الأربعة.',
      async run() { for (let i = 0; i < 4; i++) { const p = D[i].position; await camTo([p.x + 6, 14, p.z + 18], [p.x, 1.5, p.z], 1400); sfx('tap'); await wait(900); } await camTo([0, 40, 50], [0, 0, 2], 1200); } },
    { title: 'أعدُّ قائمةً بالمعالم', hint: 'المجسّمات', target: () => D[1], cam: [[0, 40, 50], [0, 0, 2]], text: 'أعدُّ قائمةً بمعالمِ سطحِ الأرضِ الظاهرةِ في الصور.',
      async run() { for (const s of S) { addNote(s.n, s.f.join('، ')); sfx('foil', 0.3); await wait(400); } },
      q: [{ p: 'ما المَعلمُ الذي يظهرُ في وادي لجب؟', o: ['وادٍ ضيّقٌ عميقٌ بينَ جدرانٍ صخريةٍ يجري فيه الماء', 'شاطئٌ رمليٌّ واسع', 'سهلٌ منبسطٌ بلا صخور'], a: 0, ex: 'وادي لجب شقٌّ ضيّقٌ عميقٌ بينَ جدرانٍ صخريةٍ عالية، يجري فيه الماء.' }] },
    { title: 'أتواصل', hint: 'المجسّمات', target: () => D[2], cam: [[0, 30, 40], [0, 0, 4]], text: 'فيمَ تتشابهُ هذه المعالم؟ وفيمَ تختلف؟',
      async run() { await wait(300); },
      q: [
        { p: 'أصنّف: ما المجموعاتُ التي أستطيعُ تصنيفَ هذه المعالمِ فيها؟', o: ['معالمُ يابسة (الجبال، الوديان) ومعالمُ مائية (الشاطئ، البحر، مجرى الوادي)', 'معالمُ حارّةٌ ومعالمُ باردة', 'معالمُ صغيرةٌ فقط'], a: 0, ex: 'معالمُ يابسة (الجبال، الوديان) ومعالمُ مائية (الشاطئ، البحر، مجرى الوادي).' },
        { p: 'أستنتج: ما العملياتُ التي نتجَ عنها بعضُ هذه المعالم؟', o: ['جريانُ المياهِ مدّةً طويلةً يحفرُ الوديان، وحركةُ القشرةِ الأرضيةِ تكوّنُ الجبال', 'الرياحُ تبني الجبالَ في يومٍ واحد', 'لم تتغيّرْ هذه المعالمُ أبدًا'], a: 0, ex: 'جريانُ المياهِ مدّةً طويلةً يحفرُ الصخورَ ويشكّلُ الوديان، وحركةُ القشرةِ الأرضيةِ تكوّنُ الجبال.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> لسطحِ الأرضِ معالمُ مختلفة؛ منها معالمُ يابسةٌ كالجبالِ والوديانِ والسهول، ومعالمُ مائيةٌ كالبحارِ والشواطئِ ومجاري الأودية. وتتشكّلُ هذه المعالمُ بفعلِ الماءِ وحركةِ القشرةِ الأرضيةِ عبرَ زمنٍ طويل.</p>',
  more: 'أجدُ صورًا لوادٍ سحيق، وأتوقّعُ ما يحدثُ للصخورِ عندما تتدفّقُ عليها المياهُ فترةً طويلة. أكوّنُ فرضيةً حولَ دورِ المياهِ في تشكّلِ الوادي، وأصمّمُ تجربةً أختبرُ فيها فرضيّتي.'
});
