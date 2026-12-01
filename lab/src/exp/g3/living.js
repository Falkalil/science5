// ===== ما أوجهُ الاختلافِ بينَ المخلوقاتِ الحيّةِ والأشياءِ غيرِ الحيّة؟ — العلوم · الصف الثالث · ص ٢٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeGrass, makeWorm, makeSnail, makeLeaf, makeMagnifier, lenses, lensPose, makeString, makeSheet, makeRuler, lumpGeo, soilTex, steel, AR } from '../../engine/ui.js';

const Q = 24; // نصفُ ضلعِ المربّعِ في النموذج (يمثّلُ ١م × ١م)
let patch, coils = [], strings = [], mag, L, tbl, finds = [], seen = [];
const LIV = [['عشب', 'g'], ['نملة', 'ant'], ['دودة أرض', 'worm'], ['حلزون', 'snail'], ['زهرة برّية', 'flower'], ['خنفساء', 'beetle']];
const NON = [['تربة', 'soil'], ['حصى', 'rock'], ['أوراقٌ جافّة', 'leaf'], ['ماء (ندى)', 'drop']];
function ant() { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: 0x1a0f0a, roughness: 0.3, clearcoat: 1 }); [[0, 0.25, 0.28], [0.5, 0.22, 0.18], [0.9, 0.25, 0.22]].forEach(([x, y, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m); s.position.set(x, y, 0); s.scale.x = 1.3; g.add(s); }); for (let i = 0; i < 3; i++) [-1, 1].forEach((s) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), m); l.position.set(0.4 + i * 0.12, 0.15, s * 0.25); l.rotation.x = s * 1.1; g.add(l); }); return g; }
function beetle() { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x1f4a2a, roughness: 0.15, clearcoat: 1, metalness: 0.4 })); s.scale.set(1.4, 0.7, 1); s.position.y = 0.15; g.add(s); return g; }
function flower() { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3, 6), new THREE.MeshStandardMaterial({ color: 0x4f8a35 })); st.position.y = 1.5; g.add(st); for (let p = 0; p < 6; p++) { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4e04a, roughness: 0.5 })); pt.scale.set(1, 0.2, 0.5); const a = p / 6 * 6.28; pt.position.set(Math.cos(a) * 0.32, 3, Math.sin(a) * 0.32); pt.rotation.y = -a; g.add(pt); } return g; }
const drawTbl = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.08}px Tajawal`; x.fillText('جدولُ البيانات', w / 2, h * 0.08);
  x.font = `800 ${h * 0.06}px Tajawal`; x.fillStyle = '#0d6b62'; x.fillText('مخلوقاتٌ حيّة', w * 0.73, h * 0.2); x.fillStyle = '#8a4a1a'; x.fillText('أشياءُ غيرُ حيّة', w * 0.27, h * 0.2);
  x.strokeStyle = '#999'; x.beginPath(); x.moveTo(w / 2, h * 0.15); x.lineTo(w / 2, h * 0.95); x.stroke();
  let a = 0, b = 0; seen.forEach(([n, liv]) => { x.fillStyle = '#1238a0'; x.font = `700 ${h * 0.055}px Tajawal`; if (liv) x.fillText('• ' + n, w * 0.73, h * (0.31 + a++ * 0.1)); else x.fillText('• ' + n, w * 0.27, h * (0.31 + b++ * 0.1)); }); };
startLab({
  short: 'الحيّ وغير الحيّ', title: 'ما أوجهُ الاختلافِ بينَ المخلوقاتِ الحيّةِ والأشياءِ غيرِ الحيّة؟', page: 27, grade: 'الثالث',
  materials: ['٤ خيوط، طولُ كلٍّ منها متر'],
  safety: 'لا ألمسُ الحشراتِ بيدي، وأغسلُ يديَّ بعدَ العملِ في الحديقة.',
  hyp: { lead: 'أميّزُ بينَ المخلوقاتِ الحيّةِ والأشياءِ غيرِ الحيّة.', q: 'أتوقّعُ أنّ جميعَ المخلوقاتِ الحيّةِ تتشابهُ في أنّها …',
    opts: [{ k: 'grow', t: 'تنمو وتحتاجُ إلى الغذاءِ والماءِ وتتكاثر' }, { k: 'color', t: 'لها اللونُ نفسُه' }, { k: 'move', t: 'لا تتحرّكُ أبدًا' }], good: 'grow' },
  overview: [[0, 46, 50], [0, 0, 2]],
  build() {
    patch = new THREE.Group(); const ground = new THREE.Mesh(new THREE.BoxGeometry(70, 2, 60), new THREE.MeshStandardMaterial({ map: soilTex('#6b4e32'), roughness: 1 })); ground.position.y = 1; ground.receiveShadow = true; patch.add(ground);
    const gr = makeGrass(66, 56, 1400); gr.position.y = 2; gr.userData.grow(1); patch.add(gr);
    for (let i = 0; i < 26; i++) { const r = new THREE.Mesh(lumpGeo(R(0.5, 1.4), 0.3, i, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.08, 0.1, R(0.4, 0.65)), roughness: 0.9 })); r.position.set(R(-30, 30), 2.2, R(-25, 25)); r.scale.y = 0.6; r.castShadow = true; patch.add(r); }
    const put = (o, x, z, key, name, liv) => { o.position.set(x, 2.1, z); o.rotation.y = R(0, 6); patch.add(o); finds.push({ o, key, name, liv }); };
    for (let i = 0; i < 5; i++) put(ant(), R(-18, 18), R(-16, 16), 'ant', 'نملة', 1);
    const w = makeWorm({ len: 6, r: 0.25, seg: 16 }); w.place(6, -6, 1); w.mesh.position.y = 2; patch.add(w.mesh); finds.push({ o: w.mesh, key: 'worm', name: 'دودة أرض', liv: 1, p: V3(4, 2.3, -6) });
    put(makeSnail(0.45), -12, 8, 'snail', 'حلزون', 1); put(beetle(), 10, 10, 'beetle', 'خنفساء', 1);
    for (let i = 0; i < 4; i++) put(flower(), R(-20, 20), R(-18, 18), 'flower', 'زهرة برّية', 1);
    for (let i = 0; i < 6; i++) { const lf = makeLeaf({ w: 2.4, l: 3.6, color: '#9a6a2a', vein: '#c8a46a' }); lf.rotation.set(-Math.PI / 2 + R(-0.3, 0.3), 0, R(0, 6)); put(lf, R(-20, 20), R(-18, 18), 'leaf', 'أوراقٌ جافّة', 0); lf.position.y = 2.3; }
    patch.scale.setScalar(0.62); scene.add(patch);
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.35, 10, 28), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })); c.rotation.x = -Math.PI / 2; c.position.set(28 + i * 3.4, 0.35, 20); c.castShadow = true; scene.add(c); coils.push(c); }
    mag = makeMagnifier(); mag.group.position.set(-32, 0.75, 20); mag.group.rotation.set(-Math.PI / 2, 0, 0.6); L = { m: mag, target: V3(0, 2, 0), dist: 5, fov: 30, k: 0 }; lenses.push(L);
    tbl = makeSheet(18, 14, drawTbl); tbl.rotation.x = -Math.PI / 2; tbl.position.set(-34, 0.05, -4); scene.add(tbl);
    lab.hooks.push((dt, T) => finds.forEach((f, i) => { if (f.key === 'ant') { f.o.position.x += Math.cos(T * 0.7 + i * 2) * dt * 1.4; f.o.position.z += Math.sin(T * 0.5 + i) * dt * 1.4; f.o.rotation.y = -(T * 0.7 + i * 2); } }));
  },
  steps: [
    { title: 'أتوقّع', hint: 'الحديقة', target: () => patch, cam: [[0, 40, 46], [0, 0, 2]], text: 'أتوقّع: فيمَ تتشابهُ جميعُ المخلوقاتِ الحيّة؟ وفيمَ تتشابهُ الأشياءُ غيرُ الحيّة؟', async run() { await wait(300); },
      q: [{ p: 'فيمَ تتشابهُ الأشياءُ غيرُ الحيّة؟', o: ['لا تنمو ولا تستجيبُ ولا تتكاثر', 'تأكلُ وتشرب', 'تنمو بسرعة'], a: 0, ex: 'الأشياءُ غيرُ الحيّةِ لا تنمو ولا تستجيبُ ولا تتكاثر، ولا تحتاجُ إلى الغذاء.' }] },
    { title: 'أرسمُ جدولًا', hint: 'الورقة', target: () => tbl, cam: [[-30, 26, 18], [-32, 0, -4]], text: 'أرسمُ جدولًا فيه عمودان: المخلوقاتُ الحيّة، والأشياءُ غيرُ الحيّة.', async run() { sfx('foil', 1); tbl.userData.redraw(drawTbl); await wait(600); } },
    { title: 'أعملُ مربّعًا بالخيوط', hint: 'الخيوط', target: () => coils[0], cam: [[0, 40, 40], [0, 0, 2]], text: 'أستخدمُ الخيوطَ الأربعةَ لعملِ مربّعٍ في حديقةِ المدرسة.',
      async run() { const s = Q * 0.62; const C = [[-s, -s], [s, -s], [s, s], [-s, s]];
        for (let i = 0; i < 4; i++) { const a = V3(C[i][0], 1.5, C[i][1]), b = V3(C[(i + 1) % 4][0], 1.5, C[(i + 1) % 4][1]); await carry(coils[i], [a.x, 1.6, a.z], null, { h: 4, ms: 500 }); const st = makeString(0xffffff); st.scale.set(2.4, 1, 2.4); sfx('foil', 0.4);
          await tween(500, (t) => { const p = a.clone().lerp(b, Math.max(0.01, t)); st.userData.set(a, p); coils[i].position.set(p.x, 1.6, p.z); coils[i].scale.setScalar(1 - t * 0.85); }); coils[i].visible = false; strings.push(st); }
        addNote('المربّع', 'صنعتُه بأربعة خيوط، طول كلٍّ منها متر'); } },
    { title: 'ألاحظُ وأسجّل', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 22, 28], [0, 1.5, 2]], text: 'ألاحظ: أبحثُ عن المخلوقاتِ الحيّةِ في المربّع، وأكتبُ أسماءها في عمودِها، ثم أكتبُ أسماءَ الأشياءِ غيرِ الحيّةِ في عمودِها.',
      async run() { const order = ['ant', 'worm', 'snail', 'flower', 'beetle', 'leaf'];
        for (const k of order) { const f = finds.find((q) => q.key === k); const p = (f.p ? f.p.clone() : f.o.position.clone()).multiplyScalar(0.62); const camP = [p.x + 3, 12, p.z + 14]; camTo(camP, [p.x, 1.4, p.z], 900); L.target.set(p.x, 1.4, p.z); const ps = lensPose(L.target, camP, 0.4); await carry(mag.group, ps.p, ps.r, { h: 3, ms: 900 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(700); seen.push([f.name, f.liv]); tbl.userData.redraw(drawTbl); sfx('tap'); }
        seen.push(['عشب', 1], ['تربة', 0], ['حصى', 0], ['ماء (ندى)', 0]); tbl.userData.redraw(drawTbl);
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [-32, 0.75, 20], [-Math.PI / 2, 0, 0.6], { h: 3, ms: 800 }); await camTo([-30, 26, 18], [-32, 0, -4], 900);
        addNote('مخلوقات حيّة', seen.filter((s) => s[1]).map((s) => s[0]).join('، ')); addNote('أشياء غير حيّة', seen.filter((s) => !s[1]).map((s) => s[0]).join('، ')); },
      q: [{ p: 'أفسّرُ البيانات: ما الخصائصُ المشتركةُ بينَ المخلوقاتِ الحيّة؟', o: ['تنمو وتستجيبُ وتتكاثرُ وتحتاجُ إلى الغذاءِ والماء', 'كلُّها خضراءُ اللون', 'كلُّها صلبةٌ لا تتغيّر'], a: 0, ex: 'المخلوقاتُ الحيّةُ تنمو وتستجيبُ وتتكاثرُ وتحتاجُ إلى الغذاءِ والماء، أمّا الأشياءُ غيرُ الحيّةِ فلا تنمو ولا تستجيبُ ولا تتكاثر.' },
        { p: 'أستنتج: كيف تختلفُ المخلوقاتُ الحيّةُ عن الأشياءِ غيرِ الحيّة؟', o: ['تستخدمُ الطاقةَ لتنمو، وتستجيبُ لما حولَها، وتتكاثر', 'لا تختلفُ عنها', 'هي أكبرُ حجمًا دائمًا'], a: 0, ex: 'المخلوقاتُ الحيّةُ تستخدمُ الطاقةَ لتنمو، وتستجيبُ لما حولَها، وتتكاثر.' }] }
  ],
  concl: '<p><b>أستنتج:</b> المخلوقاتُ الحيّةُ تنمو وتستجيبُ لما حولَها وتتكاثر، وتحتاجُ إلى الغذاءِ والماءِ والطاقة، أمّا الأشياءُ غيرُ الحيّةِ كالتربةِ والحصى فلا تنمو ولا تستجيبُ ولا تتكاثر.</p>',
  more: 'أجرّب: هل يتأثّرُ عددُ المخلوقاتِ الحيّةِ في منطقةٍ معيّنةٍ بكميّةِ ضوءِ الشمس؟ أضعُ خطّةً للإجابةِ عن ذلك، ثم أجرّبُها عمليًّا.'
});
