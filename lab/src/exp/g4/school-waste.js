// ===== أين تُجمَعُ النفاياتُ في مدرستك؟ — العلوم · الصف الرابع · ص ١٤١ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makeSheet, makePencil, canvasTex, noise, shadowAll } from '../../engine/ui.js';

const F = [{ n: 'المقصف', lv: 'كثيرة', k: 0.95, col: 0xe9c46a, x: -24 }, { n: 'الساحة', lv: 'متوسطة', k: 0.6, col: 0x9ccf7a, x: 0 }, { n: 'المكتبة', lv: 'قليلة', k: 0.18, col: 0x8fb6e0, x: 24 }];
let bins = [], tbl, pencil, rows = [];
function trash(n) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const t = i % 3; let m;
  if (t === 0) { m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.4, 16), new THREE.MeshStandardMaterial({ color: [0xd62828, 0x2a9d8f, 0xf4a261][i % 3], metalness: 0.6, roughness: 0.3 })); m.rotation.z = Math.PI / 2; }
  else if (t === 1) { m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9, flatShading: true })); m.scale.setScalar(R(0.6, 1)); }
  else { m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 2.2), new THREE.MeshStandardMaterial({ color: 0xc8a46a, roughness: 0.8 })); }
  m.position.set(R(-4, 4), R(0, 1.2), R(-3, 3)); m.rotation.y = R(0, 6); m.castShadow = true; g.add(m); } return g; }
function area(f) { const g = new THREE.Group(); const floor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.6, 18), new THREE.MeshStandardMaterial({ color: f.col, roughness: 0.8 })); floor.position.y = 0.3; floor.receiveShadow = true; g.add(floor);
  const sign = makeCard({ w: 10, h: 2.6, t: 0.12, color: '#ffffff', text: f.n, font: 80 }); sign.position.set(0, 7, -8); g.add(sign); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 6, 8), new THREE.MeshStandardMaterial({ color: 0x777777 })); post.position.set(0, 3, -8.2); g.add(post);
  const bin = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.6, 8, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x2f6f4a, roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide })); body.position.y = 4.6; bin.add(body);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), body.material); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.62; bin.add(bot);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.6, 1, 32), new THREE.MeshStandardMaterial({ color: 0x8a7a6a, roughness: 1, map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8a7a6a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = ['#f4f1ea', '#d62828', '#2a9d8f', '#c8a46a', '#555'][i % 5]; c.fillRect(R(0, w), R(0, h), R(6, 24), R(4, 14)); } }) }));
  fill.geometry.translate(0, 0.5, 0); fill.position.y = 0.62; fill.scale.y = 0.001; bin.add(fill); bin.userData.fill = fill; bin.position.set(5, 0, -2); g.add(bin);
  const litter = trash(Math.round(f.k * 10)); litter.position.set(-3, 0.6, 3); g.add(litter);
  g.position.set(f.x, 0, -6); shadowAll(g); scene.add(g); blob(g, 14, 0.35, false); return { g, bin }; }
const drawT = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.09}px Tajawal`; x.fillText('جدولُ النفايات', w / 2, h * 0.1);
  x.font = `800 ${h * 0.07}px Tajawal`; x.fillText('المرفق', w * 0.75, h * 0.27); x.fillText('مستوى كميّةِ النفايات', w * 0.3, h * 0.27); x.strokeStyle = '#999'; x.beginPath(); x.moveTo(w * 0.5, h * 0.2); x.lineTo(w * 0.5, h * 0.95); x.stroke();
  rows.forEach((r, i) => { x.fillStyle = '#123'; x.font = `700 ${h * 0.07}px Tajawal`; x.fillText(r[0], w * 0.75, h * (0.45 + i * 0.17)); if (r[1]) { x.fillStyle = r[1] === 'كثيرة' ? '#b4232c' : r[1] === 'متوسطة' ? '#b8860b' : '#0d7c4a'; x.fillText(r[1], w * 0.3, h * (0.45 + i * 0.17)); } }); };
function choose(prompt, opts) { return new Promise((res) => { const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none'; box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join(''); box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); }); }); }
startLab({
  short: 'النفايات في مدرستي', title: 'أين تُجمَعُ النفاياتُ في مدرستك؟', page: 141, grade: 'الرابع',
  materials: ['ورقة بيضاء', 'قلم رصاص'],
  safety: 'لا ألمسُ النفاياتِ بيدي، وأغسلُ يديَّ جيّدًا بعدَ الجولة.',
  hyp: { lead: 'أحدّدُ الأماكنَ (المرافق) التي تُجمَعُ فيها النفاياتُ في مدرستي.', q: 'أتوقّعُ أنّ أكثرَ المرافقِ نفاياتٍ في مدرستي هو …', opts: [{ k: 'canteen', t: 'المقصف' }, { k: 'yard', t: 'الساحة' }, { k: 'lib', t: 'المكتبة' }], good: 'canteen' },
  overview: [[0, 40, 50], [0, 2, 0]],
  build() { F.forEach((f) => bins.push(area(f))); tbl = makeSheet(20, 12, drawT); tbl.rotation.x = -Math.PI / 2; tbl.position.set(0, 0.05, 22); scene.add(tbl); pencil = makePencil(); pencil.rotation.set(0, 0, Math.PI / 2); pencil.position.set(14, 0.3, 24); scene.add(pencil); },
  steps: [
    { title: 'أتوقّع', hint: 'المرافق', target: () => bins[0].g, cam: [[0, 40, 50], [0, 2, 0]], text: 'ما الأماكنُ الأكثرُ نفاياتٍ في مدرستي؟',
      async run() { const i = await choose('أيُّ المرافقِ أتوقّعُ أن تكونَ فيه نفاياتٌ أكثر؟', F.map((f) => f.n)); addNote('توقّعي', `أكثر المرافق نفايات: ${F[i].n}`); } },
    { title: 'أرسمُ جدولًا', hint: 'الورقة', target: () => tbl, cam: [[0, 26, 40], [0, 0, 20]], text: 'أرسمُ جدولًا فيه عمودان: المرفق، ومستوى كميّةِ النفايات.',
      async run() { await moveTo(pencil, [4, 1.2, 22], 500, [0.5, 0, 0.5]); sfx('foil', 1.2); F.forEach((f) => rows.push([f.n, ''])); tbl.userData.redraw(drawT); await wait(800); await moveTo(pencil, [14, 0.3, 24], 400, [0, 0, Math.PI / 2]); } },
    { title: 'أقارنُ بينَ ثلاثةِ مرافق', hint: 'سلّة المقصف', target: () => bins[0].bin, cam: [[0, 40, 50], [0, 2, 0]], text: 'أختارُ ثلاثةَ مرافقَ في مدرستي، وأقارنُ بينَها من حيثُ كميّةُ النفاياتِ التي جُمعتْ فيها.',
      async run() { for (let i = 0; i < 3; i++) { const f = F[i], b = bins[i]; await camTo([f.x + 8, 16, 14], [f.x + 4, 3, -6], 1100); sfx('sand', 1); await tween(1300, (t) => b.bin.userData.fill.scale.y = Math.max(0.001, 7.6 * f.k * t)); rows[i][1] = f.lv; tbl.userData.redraw(drawT); addNote(f.n, `كميّة النفايات: ${f.lv}`); await wait(400); } await camTo([0, 40, 50], [0, 2, 6], 1000); },
      q: [{ p: 'أفسّرُ البيانات: ما سببُ الاختلافِ في كميّةِ النفاياتِ بينَ المرافق؟', o: ['يختلفُ عددُ الأشخاصِ في كلِّ مرفقٍ ونوعُ النشاطِ فيه؛ فالمقصفُ والساحةُ أكثرُ نفاياتٍ من المكتبة', 'لا يوجدُ أيُّ اختلاف', 'السبب لونُ سلّةِ النفايات'], a: 0, ex: 'يختلفُ عددُ الأشخاصِ الذين يستخدمونَ كلَّ مرفقٍ ونوعُ النشاطِ فيه؛ فالمقصفُ والساحةُ أكثرُ نفاياتٍ من المكتبة.' }] },
    { title: 'أقارنُ نتائجي بنتائجِ زملائي', hint: 'الجدول', target: () => tbl, cam: [[0, 26, 40], [0, 0, 20]], text: 'أقارنُ نتائجي بنتائجِ زملائي.', async run() { await wait(300); },
      q: [{ p: 'أتوقّع: كيف يؤدّي تراكمُ النفاياتِ إلى انتقالِ الأمراض؟', o: ['تتكاثرُ فيها البكتيريا وتجذبُ الذبابَ والحشراتِ التي تنقلُ مسبّباتِ الأمراض', 'لا علاقةَ للنفاياتِ بالأمراض', 'تجعلُ الهواءَ أنظف'], a: 0, ex: 'تتكاثرُ فيها البكتيريا والفطرياتُ وتجذبُ الذبابَ والحشراتِ التي تنقلُ مسبّباتِ الأمراضِ إلى الطعامِ والإنسان.' }] }
  ],
  concl: '<p><b>الاستنتاج:</b> تختلفُ كميّةُ النفاياتِ بينَ مرافقِ المدرسةِ بحسبِ عددِ مستخدميها ونوعِ النشاطِ فيها؛ فالمقصفُ أكثرُها نفاياتٍ والمكتبةُ أقلُّها. وتراكمُ النفاياتِ يساعدُ على انتقالِ الأمراض، فعلينا وضعُها في أماكنِها والمحافظةُ على النظافة.</p>',
  more: 'هل تتأثّرُ كميّةُ النفاياتِ في المرافقِ المختارةِ بعددِ الأشخاص؟ أكتبُ فرضيتي، وأخطّطُ لتجربتي وأختبرُها.'
});
