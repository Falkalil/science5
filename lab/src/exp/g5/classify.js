// ===== كيفَ يمكنُ تصنيفُ المخلوقاتِ الحيّة؟ — العلوم · الصف الخامس · ص ٢٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeLeaf, makePot, makeCard, lumpGeo, canvasTex, noise, shadowAll, glassMaterial } from '../../engine/ui.js';

const M = (c, r = 0.5, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
function fern() { const g = makePot({ r: 3, h: 4.5 }); for (let f = 0; f < 6; f++) { const fr = new THREE.Group(); const L = R(7, 9); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, L, 6), M(0x4a6b2a)); st.geometry.translate(0, L / 2, 0); fr.add(st);
  for (let k = 1; k < 12; k++) [-1, 1].forEach((s) => { const lf = makeLeaf({ w: 0.6, l: 1.9 * (1 - k / 14), curl: 0.1, droop: 0.1, color: '#3f8f3a', vein: '#6fb85a' }); lf.position.y = k * L / 12.5; lf.rotation.set(0, 0, s * 1.25); fr.add(lf); });
  fr.position.y = 3.9; fr.rotation.set(R(0.4, 0.8), f / 6 * Math.PI * 2, 0); g.add(fr); } shadowAll(g); return g; }
function moss() { const g = new THREE.Group(); const rock = new THREE.Mesh(lumpGeo(2.4, 0.2, 2), M(0x857c6c, 0.9)); rock.scale.y = 0.5; g.add(rock);
  const mt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4f7a2a'; c.fillRect(0, 0, w, h); noise(c, w, h, 9000, '#8fbf4a', 0.2, 0.6, 1, 2); noise(c, w, h, 5000, '#26401a', 0.2, 0.5, 1, 2); });
  const mo = new THREE.Mesh(lumpGeo(2.2, 0.12, 7), new THREE.MeshStandardMaterial({ map: mt, bumpMap: mt, bumpScale: 3, roughness: 1 })); mo.scale.set(1, 0.42, 1); mo.position.y = 0.5; g.add(mo); g.position.y = 0.6; shadowAll(g); return g; }
function flower() { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 9, 8), M(0x4f8a35)); st.position.y = 4.5; g.add(st);
  [2.5, 4.5].forEach((y, i) => { const lf = makeLeaf({ w: 1.6, l: 3, color: '#4c9a3c' }); lf.position.y = y; lf.rotation.set(-1, i * Math.PI, 0); g.add(lf); });
  for (let p = 0; p < 6; p++) { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 10), M(0xe8508a, 0.4, { sheen: 1, sheenColor: new THREE.Color(0xffc0d8) })); pt.scale.set(1, 0.18, 0.5); const a = p / 6 * Math.PI * 2; pt.position.set(Math.cos(a) * 0.75, 9.1, Math.sin(a) * 0.75); pt.rotation.y = -a; g.add(pt); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), M(0xf2c230, 0.7)); c.position.y = 9.2; g.add(c);
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1, 3, 32), glassMaterial(0x001a10, 0.1)); vase.position.y = 1.5; vase.renderOrder = 5; g.add(vase); shadowAll(g); return g; }
function mushrooms() { const g = new THREE.Group(); const capT = canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#6b4a2a'); gr.addColorStop(1, '#b8875a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); noise(c, w, h, 3000, '#3a2414', 0.05, 0.2, 1, 3); });
  [[0, 0, 1], [1.8, 0.6, 0.7], [-1.3, 0.9, 0.55]].forEach(([x, z, s]) => { const m = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.6, 16), M(0xefe4cc, 0.7)); stem.position.y = 1.3; m.add(stem);
    const cap = new THREE.Mesh(new THREE.LatheGeometry([[0, 1.0], [0.9, 0.85], [1.5, 0.45], [1.6, 0.1], [1.4, 0], [0.3, 0.15]].map((p) => new THREE.Vector2(...p)), 40), new THREE.MeshStandardMaterial({ map: capT, roughness: 0.6, side: THREE.DoubleSide }));
    cap.position.y = 2.5; m.add(cap); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.z = R(-0.15, 0.15); g.add(m); }); shadowAll(g); return g; }
function moldBread() { const tex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#e8cf9a'; c.fillRect(0, 0, w, h); noise(c, w, h, 5000, '#b48a52', 0.1, 0.3, 1, 3);
    for (let i = 0; i < 14; i++) { const x = R(60, w - 60), y = R(60, h - 60), r = R(20, 60); const gr = c.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, '#2f4a3a'); gr.addColorStop(0.6, '#6f8a6a'); gr.addColorStop(1, 'rgba(200,210,190,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.strokeStyle = '#7a4a1e'; c.lineWidth = 26; c.strokeRect(13, 13, w - 26, h - 26); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(6, 0.9, 6, 1, 1, 1), [M(0x9a5a22, 0.8), M(0x9a5a22, 0.8), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2, roughness: 0.95 }), M(0x9a5a22, 0.8), M(0x9a5a22, 0.8), M(0x9a5a22, 0.8)]);
  b.position.y = 0.45; shadowAll(b); const g = new THREE.Group(); g.add(b); return g; }
function snail() { const g = new THREE.Group(); const pts = []; for (let t = 0; t < 1; t += 0.02) { const a = t * Math.PI * 5.5, r = 0.15 + t * 1.2; pts.push(V3(Math.cos(a) * r, Math.sin(a) * r + 1.6, t * 0.5)); }
  const shT = canvasTex(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 8) { c.fillStyle = (x / 8) % 2 ? '#8a5a2a' : '#c48a4a'; c.fillRect(x, 0, 8, h); } noise(c, w, h, 1500, '#3a2010', 0.1, 0.3, 1, 2); });
  const sh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.62, 16), new THREE.MeshPhysicalMaterial({ map: shT, roughness: 0.35, clearcoat: 0.8 })); sh.scale.set(1, 1, 1.2); sh.rotation.y = Math.PI / 2; sh.position.set(-0.3, 0, 0); g.add(sh);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 3.2, 8, 16), M(0x9a8a6a, 0.3, { clearcoat: 1 })); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.8); body.position.set(0.6, 0.45, 0); g.add(body);
  [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.4, 8), M(0x8a7a5a, 0.4)); t.position.set(2.3, 1.2, s * 0.25); t.rotation.z = -0.5; g.add(t); const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M(0x222222, 0.2)); e.position.set(2.65, 1.8, s * 0.3); g.add(e); });
  shadowAll(g); return g; }
function ladybug() { const g = new THREE.Group(); const spT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d0241c'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.fillRect(w / 2 - 3, 0, 6, h); [[60, 70], [190, 70], [90, 160], [170, 170], [128, 230], [40, 200], [215, 200]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); }); });
  const sh = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: spT, roughness: 0.15, clearcoat: 1 })); sh.scale.set(1, 0.75, 1.2); sh.position.y = 0.4; g.add(sh);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), M(0x111111, 0.3)); hd.position.set(0, 0.45, 1.35); g.add(hd);
  for (let i = 0; i < 3; i++) [-1, 1].forEach((s) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), M(0x111111)); l.position.set(s * 1.1, 0.2, (i - 1) * 0.7); l.rotation.z = s * 1.1; g.add(l); });
  g.scale.setScalar(1.3); shadowAll(g); return g; }
function worm() { const pts = []; for (let i = 0; i < 12; i++) pts.push(V3(i * 0.7 - 4, 0.35, Math.sin(i * 0.8) * 1.0));
  const wt = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#b8736a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { c.fillStyle = 'rgba(90,40,40,.35)'; c.fillRect(x, 0, 2, h); } c.fillStyle = '#d99a8a'; c.fillRect(w * 0.22, 0, w * 0.07, h); });
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.33, 12), new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.25, clearcoat: 1 })); m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; }

const SP = [
  { n: 'سرخس', k: 'plant', mv: 0, f: fern }, { n: 'حزاز', k: 'plant', mv: 0, f: moss }, { n: 'نبات زهري', k: 'plant', mv: 0, f: flower },
  { n: 'فطر عيش الغراب', k: 'fungi', mv: 0, f: mushrooms }, { n: 'عفن الخبز', k: 'fungi', mv: 0, f: moldBread },
  { n: 'حلزون', k: 'animal', mv: 1, f: snail }, { n: 'دعسوقة', k: 'animal', mv: 1, f: ladybug }, { n: 'دودة أرض', k: 'animal', mv: 1, f: worm }
];
const objsS = [], trays = [];
function choose(prompt, opts) { return new Promise((res) => { const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none'; box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join(''); box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); }); }); }
startLab({
  short: 'تصنيف المخلوقات الحيّة', title: 'كيفَ يمكنُ تصنيفُ المخلوقاتِ الحيّة؟', page: 25, grade: 'الخامس',
  materials: ['عينات نباتات مختلفة', 'عينات فطر', 'عينات أو مجسّمات لحيوانات صغيرة'],
  safety: 'لا ألمسُ الفطرَ بيدي العاريتين، وأغسلُ يديَّ بعدَ التجربة.',
  hyp: { lead: 'يصنّفُ العلماءُ المخلوقاتِ الحيةَ في مجموعاتٍ وفقًا لتشابهِ خواصِّها.', q: 'أتوقّعُ أنّ أفضلَ طريقةٍ لتصنيفِ العيناتِ هي بحسبِ …',
    opts: [{ k: 'traits', t: 'خواصِّها، مثلِ طريقةِ حصولِها على الغذاءِ وحركتِها' }, { k: 'size', t: 'حجمِها فقط' }, { k: 'color', t: 'لونِها فقط' }], good: 'traits' },
  overview: [[0, 36, 60], [0, 3, 0]],
  build() {
    SP.forEach((s, i) => { const o = s.f(); const x = -24 + (i % 4) * 16, z = i < 4 ? -6 : 8; o.position.x = x; o.position.z = z; o.rotation.y = R(-0.5, 0.5); scene.add(o); blob(o, 4.5, 0.45); objsS.push(o);
      const c = makeCard({ w: 6, h: 1.8, t: 0.05, color: '#fffdf2', text: s.n, font: 50 }); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.05, z + 4.8); scene.add(c); s.card = c; });
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 12), M(0xf4f6f6, 0.5)); t.position.set(-20 + i * 20, -0.31, 30); t.receiveShadow = true; scene.add(t); trays.push(t); }
  },
  steps: [
    { title: 'ألاحظُ العيّنات', hint: 'العيّنات', target: () => objsS[0], cam: [[0, 26, 40], [0, 2, 1]], text: 'أنظرُ إلى العيناتِ التي زوّدني بها معلّمي.',
      async run() { for (const i of [0, 3, 5, 7]) { const p = objsS[i].position; await camTo([p.x, 10, p.z + 14], [p.x, 2, p.z], 1100); await wait(600); } addNote('العيّنات', SP.map((s) => s.n).join('، ')); } },
    { title: 'أقارنُ كلَّ عيّنتين', hint: 'الفطر', target: () => objsS[3], cam: [[-12, 14, 14], [-14, 2, -6]], text: 'أفحصُ كلَّ عيّنتينِ معًا وأقارنُ بينهما: فيمَ تتشابهان، وفيمَ تختلفان؟ ثم أسجّلُ نتائجي في لوحة.',
      async run() { const a = objsS[3], b = objsS[2]; await carry(a, [-6, 0, 18], null, { h: 4, ms: 900 }); await carry(b, [6, 0, 18], null, { h: 4, ms: 900 }); await camTo([0, 14, 34], [0, 4, 18], 900); },
      q: [{ p: 'أقارنُ الفطرَ بالنباتِ الزهريّ: فيمَ يختلفان؟', o: ['النباتُ أخضرُ يصنعُ غذاءَه، والفطرُ ليس أخضرَ ويمتصُّ غذاءَه', 'كلاهما يصنعُ غذاءَه بنفسِه', 'الفطرُ يتحرّكُ من مكانٍ إلى آخر'], a: 0, ex: 'كلاهما لا يتحرّك، لكنّ النباتَ الأخضرَ يصنعُ غذاءَه بنفسِه، أمّا الفطرُ فيمتصُّ غذاءَه ممّا ينمو عليه.' }],
      async after() { addNote('مقارنة الفطر والنبات', 'يتشابهان في أنّهما لا يتحرّكان، ويختلفان في طريقة الحصول على الغذاء'); await carry(objsS[3], [-8, 0, -6], null, { h: 3, ms: 800 }); await carry(objsS[2], [8, 0, -6], null, { h: 3, ms: 800 }); } },
    { title: 'أصنّفُ العيّنات', hint: 'الصواني', target: () => trays[1], cam: [[0, 40, 56], [0, 0, 18]], text: 'أجدُ طرائقَ لتصنيفِ العيناتِ تبعًا لخواصِّها؛ مثلًا بناءً على طريقةِ حركتِها، أو طريقةِ حصولِها على طعامِها.',
      async run() {
        const c = await choose('على أيِّ أساسٍ أصنّفُ العيّنات؟', ['طريقةِ الحصولِ على الغذاء', 'الحركة']);
        const G = c === 0 ? [['تصنعُ غذاءَها', 'plant'], ['تمتصُّ غذاءَها', 'fungi'], ['تأكلُ غذاءَها', 'animal']] : [['لا تتحرّك', 0], ['تتحرّك', 1]];
        G.forEach(([t], i) => { const lab = makeCard({ w: 12, h: 2.2, t: 0.05, color: '#e3f4ef', text: t, font: 56 }); lab.rotation.x = -Math.PI / 2; lab.position.set(-20 + i * 20, 0.05, 37.5); scene.add(lab); });
        const cnt = [0, 0, 0];
        for (let i = 0; i < SP.length; i++) { const s = SP[i]; const gi = c === 0 ? G.findIndex((g) => g[1] === s.k) : s.mv; const k = cnt[gi]++; const tp = V3(-25 + gi * 20 + (k % 3) * 5.5, 0, 26 + Math.floor(k / 3) * 6); await carry(objsS[i], tp, null, { h: 6, ms: 700 }); s.card.visible = false; sfx('tap'); }
        addNote('تصنيفي', c === 0 ? 'تصنع غذاءها: السرخس والحزاز والنبات الزهري — تمتصّ غذاءها: الفطر والعفن — تأكل غذاءها: الحلزون والدعسوقة ودودة الأرض' : 'لا تتحرّك: النباتات والفطريات — تتحرّك: الحلزون والدعسوقة ودودة الأرض');
      },
      q: [{ p: 'أيُّ العيناتِ أكثرُ تشابهًا أو ارتباطًا؟', o: ['التي تشتركُ في أكبرِ عددٍ من الصفات، كالنباتاتِ الخضراءِ معًا', 'التي لها اللونُ نفسُه فقط', 'التي وضعتُها متجاورةً على الطاولة'], a: 0, ex: 'العيناتُ التي تشتركُ في أكبرِ عددٍ من الصفات، مثلُ النباتاتِ الخضراءِ معًا، أو الحيواناتِ التي تتحرّكُ بطريقةٍ متشابهة.' }] },
    { title: 'أتواصل', hint: 'الصواني', target: () => trays[0], cam: [[0, 30, 50], [0, 0, 24]], text: 'أقارنُ تصنيفي للعيناتِ بتصنيفِ زملائي.',
      async run() { await wait(400); },
      q: [{ p: 'أستنتج: كيف يساعدُ تصنيفُ المخلوقاتِ الحيةِ العلماءَ في أبحاثِهم؟', o: ['يساعدُهم على تعرُّفِها ودراستِها وتسميتِها وتنظيمِ ملايينِ الأنواعِ ومقارنتِها', 'يجعلُ المخلوقاتِ تنمو أسرع', 'لا فائدةَ منه'], a: 0, ex: 'يساعدُهم على تعرُّفِ المخلوقاتِ الحيةِ ودراستِها وتسميتِها ووضعِها في مجموعات، فيسهلُ تنظيمُ ملايينِ الأنواعِ ومقارنتُها.' }] }
  ],
  concl: '<p><b>الاستنتاج:</b> أصنّفُ المخلوقاتِ الحيةَ في مجموعاتٍ تبعًا لخواصِّها المشتركة، مثلِ طريقةِ حصولِها على الغذاءِ أو حركتِها. فالنباتاتُ تصنعُ غذاءَها، والفطرياتُ تمتصُّ غذاءَها، والحيواناتُ تتحرّكُ وتأكلُ غذاءَها.</p>',
  more: 'ما الموادُّ والمخلوقاتُ الحيةُ الأخرى التي يمكنُني تصنيفُها؟ ألاحظُ المخلوقاتِ الحيةَ القريبةَ من بيتي أو مدرستي، وأصنّفُها في مجموعات.'
});
