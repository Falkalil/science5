// ===== ممَّ تتكوّنُ المخلوقاتُ الحيّة؟ — العلوم · الصف الرابع · ص ٢٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, openMicro, makeMicroscope, makeMagnifier, lenses, lensPose, makeLeaf, makeCard, makeSheet, glassMaterial, canvasTex, noise, shadowAll, steel } from '../../engine/ui.js';

const PROF = [[0, 0], [1.2, 0.2], [3.2, 1.4], [4.4, 3.4], [4.6, 5], [4.0, 6.8], [2.6, 8.4], [1.2, 9.6], [0.5, 10.6], [0.3, 11.4]];
const skinT = () => canvasTex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c98a4a'); g.addColorStop(1, '#8a4a22'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 5) { c.strokeStyle = `rgba(90,40,15,${R(0.1, 0.35)})`; c.lineWidth = R(1, 3); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + R(-10, 10), h); c.stroke(); } });
function cutFace() { return canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#f6f1dc'; c.fillRect(0, 0, w, h); const sx = w / 10, sy = h / 12;
  for (let k = 9; k >= 1; k--) { const s = k / 9; c.beginPath(); PROF.forEach(([x, y], i) => { const X = w / 2 + x * s * sx, Y = h - (y * (0.25 + 0.75 * s) + 0.4) * sy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); for (let i = PROF.length - 1; i >= 0; i--) { const [x, y] = PROF[i]; c.lineTo(w / 2 - x * s * sx, h - (y * (0.25 + 0.75 * s) + 0.4) * sy); } c.closePath(); c.fillStyle = k % 2 ? '#f8f4e4' : '#efe8cc'; c.fill(); c.strokeStyle = 'rgba(170,150,100,.6)'; c.lineWidth = 2; c.stroke(); }
  c.fillStyle = '#e9e0b8'; c.fillRect(w / 2 - 30, h - 0.6 * sy, 60, 0.6 * sy); c.fillStyle = '#9fc46a'; c.beginPath(); c.moveTo(w / 2 - 10, h * 0.25); c.lineTo(w / 2, h * 0.06); c.lineTo(w / 2 + 10, h * 0.25); c.fill(); }); }
function onion(half) {
  const g = new THREE.Group(); const prof = PROF.map(([x, y]) => new THREE.Vector2(x, y));
  const sk = new THREE.Mesh(new THREE.LatheGeometry(prof, 48, half ? -Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2), new THREE.MeshPhysicalMaterial({ map: skinT(), roughness: 0.5, clearcoat: 0.4, side: THREE.DoubleSide })); g.add(sk);
  if (half) { const sh = new THREE.Shape(); PROF.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); for (let i = PROF.length - 1; i >= 0; i--) sh.lineTo(-PROF[i][0], PROF[i][1]); const geo = new THREE.ShapeGeometry(sh, 8); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 10 + 0.5, (p.getY(i) + 0.4) / 12); const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: cutFace(), roughness: 0.6, side: THREE.DoubleSide })); g.add(f); }
  for (let i = 0; i < 14; i++) { const a = R(0, 6.28), r = R(0.2, 1.1); const rt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(Math.cos(a) * r * 0.3, 0.1, Math.sin(a) * r * 0.3), V3(Math.cos(a) * r, -0.6, Math.sin(a) * r), V3(Math.cos(a) * r * 1.6, -1.4, Math.sin(a) * r * 1.6)]), 10, 0.05, 5), new THREE.MeshStandardMaterial({ color: 0xe8dcb8, roughness: 0.8 })); if (!half || Math.cos(a) > 0) g.add(rt); }
  for (let i = 0; i < 4; i++) { const lf = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, R(7, 10), 10), new THREE.MeshStandardMaterial({ color: 0x5f9a3a, roughness: 0.5 })); lf.geometry.translate(0, 4, 0); lf.position.set(R(-0.2, 0.2), 10.6, R(-0.2, 0.2)); lf.rotation.set(R(-0.25, 0.25), 0, R(-0.25, 0.25)); if (!half || i < 2) g.add(lf); }
  shadowAll(g); return g;
}
function drawOnion(x, S, mag) { x.fillStyle = '#f1ecf3'; x.fillRect(0, 0, S, S); const cw = mag === 10 ? S / 6 : S / 2.2, ch = cw * 0.32; let k = 0;
  for (let r = -1; r * ch < S + ch; r++) for (let c = -1; c * cw < S + cw; c++) { const off = (r % 2) * cw * 0.45; const X = c * cw + off, Y = r * ch; k++;
    x.fillStyle = 'rgba(228,214,236,.8)'; x.strokeStyle = 'rgba(110,80,140,.8)'; x.lineWidth = mag === 10 ? 1.6 : 3.5; x.beginPath(); x.rect(X, Y, cw - 2, ch - 2); x.fill(); x.stroke();
    x.fillStyle = 'rgba(120,70,150,.75)'; x.beginPath(); x.ellipse(X + cw * (0.3 + (k % 5) * 0.08), Y + ch * 0.5, ch * 0.18, ch * 0.13, 0, 0, 7); x.fill(); } }
function drawLeaf(x, S, mag) { x.fillStyle = '#eef3e6'; x.fillRect(0, 0, S, S); const n = mag === 10 ? 9 : 3.2, cs = S / n;
  for (let r = 0; r < n + 1; r++) for (let c = 0; c < n + 1; c++) { const X = c * cs + (r % 2) * cs * 0.5, Y = r * cs * 0.9; x.strokeStyle = 'rgba(70,110,50,.8)'; x.lineWidth = mag === 10 ? 1.5 : 3; x.beginPath();
    for (let a = 0; a <= 6.3; a += 0.15) { const rr = cs * 0.48 * (1 + 0.12 * Math.sin(a * 6 + r + c)); a ? x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr * 0.85) : x.moveTo(X + rr, Y); } x.stroke();
    if ((r * 3 + c) % 4 === 0) { [-1, 1].forEach((s) => { x.fillStyle = 'rgba(80,150,60,.85)'; x.beginPath(); x.ellipse(X + s * cs * 0.09, Y, cs * 0.08, cs * 0.17, 0, 0, 7); x.fill(); for (let q = 0; q < 4; q++) { x.fillStyle = '#2f7a2a'; x.beginPath(); x.arc(X + s * cs * 0.09, Y - cs * 0.1 + q * cs * 0.07, cs * 0.022, 0, 7); x.fill(); } }); } } }
let whole, h1, h2, leaf, mic, mag, L, knife, sketch, slides;
startLab({
  short: 'ممَّ تتكوّن المخلوقات الحيّة', title: 'ممَّ تتكوّنُ المخلوقاتُ الحيّة؟', page: 27, grade: 'الرابع',
  materials: ['بصلة', 'ورقة نبات', 'عدسة مكبّرة', 'مجهر', 'شرائح محضّرة لبشرة ساق البصل وورقة نبات'],
  safety: 'المعلّمُ وحدَه يقطعُ البصلة، وأتعاملُ مع الشرائحِ الزجاجيةِ بحذر.',
  hyp: { lead: 'أستخدمُ أساليبَ ملاحظةٍ مختلفةً لاستكشافِ أجزاءِ النبات.', q: 'أتوقّعُ أنّني عندما أكبّرُ أجزاءَ النباتِ بالمجهرِ سأرى …',
    opts: [{ k: 'cells', t: 'وحداتٍ صغيرةً متلاصقةً تشبهُ الصناديق' }, { k: 'same', t: 'الشكلَ نفسَه الذي أراهُ بعيني' }, { k: 'nothing', t: 'لا شيء' }], good: 'cells' },
  overview: [[0, 30, 52], [0, 6, 0]],
  build() {
    whole = onion(false); whole.position.set(-10, 1.4, 2); scene.add(whole); blob(whole, 5.5, 0.5);
    leaf = makeLeaf({ w: 6, l: 10, curl: 0.15, droop: 0.05, color: '#3f8f3a' }); leaf.rotation.x = -Math.PI / 2; leaf.position.set(2, 0.3, 8); scene.add(leaf);
    knife = new THREE.Group(); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 11), steel); bl.position.z = -5.5; knife.add(bl); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 6), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 })); hd.position.z = 3; knife.add(hd); knife.position.set(-24, 0.8, 14); knife.rotation.set(0, 0.4, Math.PI / 2); shadowAll(knife); scene.add(knife);
    const m = makeMicroscope(); mic = m.group; mic.position.set(22, 0, -6); mic.rotation.y = -0.45; objs.mic = m; blob(mic, 9.5, 0.55, false, [0, 1]);
    mag = makeMagnifier(); mag.group.position.set(10, 0.75, 16); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 0, 0), dist: 3, fov: 24, k: 0 }; lenses.push(L);
    sketch = makeSheet(14, 10, null); sketch.rotation.x = -Math.PI / 2; sketch.position.set(-22, 0.05, -8); scene.add(sketch);
    slides = new THREE.Group(); for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.12, 2.5), glassMaterial(0, 0.3)); s.position.z = i * 3; s.renderOrder = 6; slides.add(s); const d = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), new THREE.MeshStandardMaterial({ color: i ? 0x6aa84a : 0xb89acb })); d.rotation.x = -Math.PI / 2; d.position.set(1, 0.07, i * 3); slides.add(d); } slides.position.set(10, 0.1, 2); scene.add(slides);
  },
  steps: [
    { title: 'أرسمُ نباتَ البصلِ وأجزاءَه', hint: 'البصلة', target: () => whole, cam: [[-12, 22, 26], [-14, 4, -2]], text: 'أرسمُ نباتَ البصل، وأكتبُ أجزاءَه عليه، وأبيّنُ كيف يساعدُ كلُّ جزءٍ منها النباتَ على العيش.',
      async run() { sfx('foil', 2.5); await tween(2600, (t) => sketch.userData.redraw((x, w, h) => { x.save(); x.beginPath(); x.rect(0, 0, w, h * t); x.clip(); x.strokeStyle = '#333'; x.lineWidth = 4; const cx = w * 0.38; x.beginPath(); x.ellipse(cx, h * 0.62, w * 0.16, h * 0.2, 0, 0, 7); x.stroke(); for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx + i * 10, h * 0.42); x.lineTo(cx + i * 30, h * 0.08); x.stroke(); } for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(cx + i * 8, h * 0.82); x.lineTo(cx + i * 16, h * 0.95); x.stroke(); }
        x.fillStyle = '#1238a0'; x.font = `800 ${h * 0.07}px Tajawal`; x.textAlign = 'left'; [['أوراق: تصنعُ الغذاء', 0.18], ['ساقٌ مختزنة (البصلة): تخزّنُ الغذاء', 0.6], ['جذور: تمتصُّ الماء', 0.92]].forEach(([s, y]) => x.fillText(s, w * 0.58, h * y)); x.restore(); }), (t) => t);
        addNote('أجزاء نبات البصل', 'أوراق تصنع الغذاء، وساق مختزنة (البصلة) تخزّن الغذاء، وجذور تمتصّ الماء'); } },
    { title: 'يقطعُ المعلّمُ البصلةَ طوليًّا', hint: 'السكين', target: () => knife, cam: [[-10, 16, 22], [-10, 6, 2]], text: 'أطلبُ إلى معلّمي أن يقطعَ البصلةَ طوليًّا، وأرسمُ الأجزاءَ كما أشاهدُها، وأكتبُ أسماءَها.',
      tip: 'المعلّمُ وحدَه يستعملُ السكّين.',
      async run() { await carry(knife, [-10, 14, 2], [0, Math.PI / 2, 0], { h: 4, ms: 900 }); sfx('foil', 0.8); await moveTo(knife, [-10, 2, 2], 900); scene.remove(whole);
        h1 = onion(true); h2 = onion(true); h1.position.set(-10, 1.4, 2); h2.position.set(-10, 1.4, 2); h2.rotation.y = Math.PI; scene.add(h1, h2);
        await carry(knife, [-24, 0.8, 14], [0, 0.4, Math.PI / 2], { h: 3, ms: 700 });
        await tween(900, (t) => { h1.position.x = -10 - 4 * t; h2.position.x = -10 + 4 * t; h1.rotation.set(0, -Math.PI / 2 * t, -Math.PI / 2 * t * 0.0); h2.rotation.set(0, Math.PI - Math.PI / 2 * t, 0); });
        await tween(700, (t) => { h1.rotation.x = -Math.PI / 2 * t * 0.9; h2.rotation.x = -Math.PI / 2 * t * 0.9; h1.position.y = 1.4 - 1.0 * t; h2.position.y = 1.4 - 1.0 * t; });
        await camTo([-10, 20, 12], [-10, 0, 0], 900);
        addNote('المقطع الطولي', 'طبقات (أوراق مختزنة) متراكبة حول برعم صغير في الوسط، وقرص صغير تخرج منه الجذور'); },
      q: [{ p: 'ماذا أرى داخلَ البصلةِ بعدَ قطعِها طوليًّا؟', o: ['طبقاتٍ متراكبةً تخزّنُ الغذاءَ حولَ برعمٍ في الوسط', 'بذورًا كثيرة', 'تجويفًا فارغًا'], a: 0, ex: 'البصلةُ ساقٌ قصيرةٌ تحيطُ بها أوراقٌ لحميّةٌ متراكبةٌ تخزّنُ الغذاء، وفي وسطِها برعمٌ ينمو منه نباتٌ جديد.' }] },
    { title: 'ألاحظُ بالعدسةِ المكبّرة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[4, 12, 22], [2, 0.3, 8]], text: 'أستخدمُ العدسةَ المكبّرةَ لمشاهدةِ بشرةِ ساقِ البصلِ والورقة، ثم أرسمُ ما أشاهدُه.',
      async run() { L.target.set(2, 0.3, 7); const ps = lensPose(L.target, [4, 12, 22], 0.35); await carry(mag.group, ps.p, ps.r, { h: 4, ms: 1100 }); await tween(600, (t) => L.k = t); await wait(1500);
        L.target.set(-14, 0.4, 2.5); const ps2 = lensPose(L.target, [-12, 12, 18], 0.35); camTo([-12, 12, 18], [-14, 0.4, 2], 900); await moveTo(mag.group, ps2.p, 900, ps2.r); await wait(1500);
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [10, 0.75, 16], [-Math.PI / 2, 0, -0.6], { h: 3, ms: 800 });
        addNote('بالعدسة المكبّرة', 'تظهر عروق الورقة وسطحها بوضوح أكبر، لكن لا تظهر الخلايا'); } },
    { title: 'أشاهدُ الشريحتينِ بالمجهر', hint: 'الشرائح', target: () => slides, cam: [[14, 26, 30], [20, 9, -6]], text: 'أشاهدُ شريحةَ بشرةِ ساقِ البصلِ وشريحةَ ورقةِ النباتِ تحتَ المجهر، وأرسمُ ما أشاهدُه بالقوّتينِ الصغرى والكبرى.',
      async run() { const mp = mic.localToWorld(V3(0, 9.4, 1.2)); await carry(slides, [mp.x, mp.y, mp.z], [0, -0.45, 0], { h: 6, ms: 1300 }); slides.visible = false; objs.mic.slide.visible = true;
        await openMicro([
          { k: 'onion', name: 'بشرةُ ساقِ البصل', draw: drawOnion, labels: { 40: [[0.32, 0.4, 0.25, 0.18, 'جدارُ الخلية'], [0.5, 0.53, 0.66, 0.74, 'النواة']] } },
          { k: 'leaf', name: 'بشرةُ ورقةِ النبات', draw: drawLeaf, labels: { 40: [[0.5, 0.45, 0.72, 0.2, 'خلايا البشرة'], [0.31, 0.0, 0.3, 0.83, 'ثغر']] } }
        ], { title: 'أشاهدُ الشريحتينِ بالقوّتينِ الصغرى والكبرى' });
        addNote('بالمجهر', 'خلايا البصل مستطيلة متراصّة كالطوب ولكلّ منها نواة، وخلايا بشرة الورقة متعرّجة الجدران وبينها ثغور خضراء'); },
      q: [
        { p: 'كيف تغيّرتْ ملاحظاتي عندَ استعمالِ القوّةِ الكبرى للمجهر؟', o: ['ظهرتْ تفاصيلُ أكثر: صناديقُ صغيرةٌ متراصّة (خلايا) لكلٍّ منها جدارٌ ونواة', 'لم يتغيّرْ شيء', 'صارتِ الصورةُ أصغر'], a: 0, ex: 'ظهرتْ تفاصيلُ أكثر، فرأيتُ صناديقَ صغيرةً متراصّةً (خلايا) لكلٍّ منها جدار، ورأيتُ النواة.' },
        { p: 'ممَّ تتركّبُ بشرةُ ساقِ البصلِ وبشرةُ ورقةِ النبات؟', o: ['من خلايا كثيرةٍ صغيرةٍ متلاصقة، وفي خلايا الورقةِ أجزاءٌ خضراء', 'من مادّةٍ واحدةٍ بلا أجزاء', 'من عظامٍ صغيرة'], a: 0, ex: 'تتركّبُ كلٌّ منهما من خلايا كثيرةٍ صغيرةٍ متلاصقة، وفي خلايا الورقةِ أجزاءٌ خضراء.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> تتكوّنُ المخلوقاتُ الحيّةُ من خلايا. ولا أرى الخلايا بالعينِ أو بالعدسةِ المكبّرة، لكنّني أراها بالمجهرِ صناديقَ صغيرةً متلاصقةً لكلٍّ منها جدارٌ ونواة.</p>',
  more: 'ماذا يمكنُ أن أشاهدَ إذا فحصتُ جذورَ البصل؟ أضعُ خطّةً للتحقّقِ من ذلك، ثم أجرّبُها.'
});
