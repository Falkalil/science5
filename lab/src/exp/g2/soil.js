// ===== ماذا يوجدُ في التربة؟ — العلوم · الصف الثاني · ص ١٤٧ =====
import { startLab, lab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, canvasTex, soilTex, lumpGeo, makeMagnifier, lenses, lensPose, makeSheet, makeLeaf, Particles } from '../../engine/ui.js';
let sieve, p1, p2, pile, coarse = [], fine, mag, L, sheet, shake = 0;
function plate(x) { const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [5.5, 0], [6.5, 0.9], [6.7, 1], [6.4, 1], [5.3, 0.25], [0, 0.25]].map((p) => new THREE.Vector2(...p)), 64), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1 })); m.position.set(x, 0, 2); m.receiveShadow = true; m.castShadow = true; scene.add(m); blob(m, 7, 0.4, false); return m; }
function sheetAdd(lbl, side, draw) { const prev = sheet.userData.parts || []; prev.push([lbl, side, draw]); sheet.userData.parts = prev; sheet.userData.redraw((x, w, h) => prev.forEach(([l, s, d]) => { const X = s ? w * 0.25 : w * 0.75; x.fillStyle = '#123'; x.font = `800 ${h * 0.07}px Tajawal`; x.textAlign = 'center'; x.fillText(l, X, h * 0.1); x.strokeStyle = '#999'; x.lineWidth = 3; x.beginPath(); x.arc(X, h * 0.55, h * 0.33, 0, 7); x.stroke(); d(x, X, h * 0.55, h * 0.3); })); }
startLab({
  short: 'مكوّنات التربة', title: 'ماذا يوجدُ في التربة؟', page: 147, grade: 'الثاني',
  materials: ['تربة', 'طبقان', 'مصفاة', 'عدسةٌ مكبّرة'], safety: 'أغسلُ يديَّ بعدَ لمسِ التربة، ولا أفركُ عينيَّ.',
  hyp: { lead: 'ألاحظُ مكوّناتِ التربة.', q: 'أتوقّعُ أنّ التربةَ تحتوي على …', opts: [{ k: 'mix', t: 'حبيباتٍ صغيرةٍ وحصًى وبقايا نباتات' }, { k: 'one', t: 'نوعٍ واحدٍ من الحبيبات' }], good: 'mix' },
  overview: [[0, 24, 30], [0, 3, 2]],
  build() { p1 = plate(-8); p2 = plate(8);
    sieve = new THREE.Group(); const rim = new THREE.Mesh(new THREE.CylinderGeometry(5, 4.6, 2.2, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xc0c4c8, metalness: 1, roughness: 0.3, side: THREE.DoubleSide })); sieve.add(rim);
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.4, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, map: canvasTex(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < w; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }) })); mesh.rotation.x = -Math.PI / 2; mesh.position.y = -1.1; sieve.add(mesh);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 8, 12), new THREE.MeshStandardMaterial({ color: 0x2b5aa8, roughness: 0.4 })); hd.rotation.z = Math.PI / 2; hd.position.x = 8.6; sieve.add(hd); sieve.position.set(-22, 1.1, -8); scene.add(sieve); blob(sieve, 6, 0.4);
    pile = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16, 0, 6.28, 0, 1.5), new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 1 })); pile.scale.y = 0.5; pile.position.set(20, 0, -8); scene.add(pile);
    const mats = [0x8a7a68, 0x6a5e52, 0xb0a08a]; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(lumpGeo(R(0.35, 0.6), 0.3, i + 40, 12), new THREE.MeshStandardMaterial({ color: mats[i % 3], roughness: 0.8 })); s.castShadow = true; coarse.push(s); }
    for (let i = 0; i < 3; i++) { const lf = makeLeaf({ w: 1, l: 1.6, color: '#6b4b2a', vein: '#3a2a18' }); lf.rotation.x = -Math.PI / 2; coarse.push(lf); }
    for (let i = 0; i < 4; i++) { const rt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.6, 0, 0.3), V3(1.2, 0, -0.2), V3(1.8, 0, 0.1)]), 12, 0.06, 5), new THREE.MeshStandardMaterial({ color: 0xd9c49a })); coarse.push(rt); }
    coarse.forEach((o) => { o.visible = false; scene.add(o); });
    fine = new Particles(new THREE.SphereGeometry(0.09, 5, 4), new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 }), 2500); lab.hooks.push((dt) => fine.update(dt));
    mag = makeMagnifier(); mag.group.position.set(22, 0.75, 12); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(), dist: 3.5, fov: 30, k: 0 }; lenses.push(L);
    sheet = makeSheet(18, 11, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-14, 0.05, 18); scene.add(sheet); },
  steps: [
    { title: 'أهزُّ التربةَ في المصفاة', hint: 'المصفاة', target: () => sieve, cam: [[-6, 18, 22], [-8, 4, 2]], text: 'أضعُ قليلًا من التربةِ في مصفاة، ثم أهزُّها برفقٍ فوقَ طبق.',
      async run() { await carry(sieve, [-8, 6, 2], null, { h: 3, ms: 800 }); const hill = pile.clone(); hill.scale.set(0.9, 0.35, 0.9); hill.position.set(0, -1.1, 0); sieve.add(hill); pile.scale.multiplyScalar(0.6); sfx('sand', 0.6);
        coarse.forEach((o) => { o.visible = true; sieve.attach(o); o.position.set(R(-3.5, 3.5), -0.8, R(-3.5, 3.5)); }); sfx('sand', 3);
        await tween(3500, (t) => { sieve.position.x = -8 + Math.sin(t * 60) * 0.5; sieve.position.z = 2 + Math.cos(t * 47) * 0.3; hill.scale.y = 0.35 * (1 - t * 0.9); for (let k = 0; k < 10; k++) { const a = R(0, 6.28), r = Math.sqrt(Math.random()) * 4.2; const P = V3(sieve.position.x + Math.cos(a) * r, 4.8, 2 + Math.sin(a) * r); const vy = { v: 0 };
          fine.add({ pos: P, s: 1, step(p, dt) { if (p.pos.y > (p.top = p.top || R(0.4, 0.9))) { vy.v -= 30 * dt; p.pos.y = Math.max(p.top, p.pos.y + vy.v * dt); } return true; } }); } }, (t) => t);
        sieve.remove(hill); await carry(sieve, [-22, 1.1, -8], null, { h: 3, ms: 800 }); } },
    { title: 'ألاحظُ الطبقَ الأوّل', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[-6, 14, 14], [-8, 1, 2]], text: 'ألاحظ: أنظرُ إلى التربةِ في الطبقِ بالعدسةِ المكبّرة، وأرسمُ ما أراه.',
      async run() { L.target.set(-8, 0.8, 2); const ps = lensPose(L.target, [-6, 14, 14], 0.42); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 800 }); await tween(500, (t) => L.k = t); await wait(1800); await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [22, 0.75, 12], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 600 });
        sfx('foil', 1); sheetAdd('الطبقُ الأوّل', 0, (x, X, Y, r) => { x.fillStyle = '#5a4030'; for (let i = 0; i < 500; i++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r; x.beginPath(); x.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, 2.5, 0, 7); x.fill(); } }); addNote('الطبق الأول', 'حبيبات صغيرة ناعمة من فتات الصخور'); },
      q: [{ p: 'ماذا رأيتُ في الطبقِ الأوّل؟', o: ['حبيباتٍ صغيرةً ناعمةً من فتاتِ الصخور', 'صخورًا كبيرة', 'أوراقًا خضراء'], a: 0, ex: 'حبيباتٍ صغيرةً ناعمةً من فتاتِ الصخور.' }] },
    { title: 'أفرغُ المصفاة', hint: 'المصفاة', target: () => sieve, cam: [[8, 16, 18], [8, 2, 2]], text: 'أضعُ ما تبقّى من التربةِ في المصفاةِ على طبقٍ آخر، ثم ألاحظُه وأرسمُ ما أراه.',
      async run() { await carry(sieve, [8, 7, 2], null, { h: 3, ms: 800 }); await moveTo(sieve, [8, 7, 2], 400, [0, 0, 2.2]); sfx('sand', 1); coarse.forEach((o) => { scene.attach(o); }); await Promise.all(coarse.map((o, i) => moveTo(o, [8 + R(-3.5, 3.5), 0.55 + (i % 3) * 0.15, 2 + R(-3.5, 3.5)], 700))); await moveTo(sieve, [8, 7, 2], 300, [0, 0, 0]); await carry(sieve, [-22, 1.1, -8], null, { h: 3, ms: 700 });
        L.target.set(8, 0.8, 2); const ps = lensPose(L.target, [8, 16, 18], 0.42); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 800 }); await tween(500, (t) => L.k = t); await wait(1800); await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [22, 0.75, 12], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 600 });
        sfx('foil', 1); sheetAdd('ما بقيَ في المصفاة', 1, (x, X, Y, r) => { for (let i = 0; i < 14; i++) { x.fillStyle = ['#8a7a68', '#6a5e52', '#b0a08a'][i % 3]; x.beginPath(); x.ellipse(X + Math.cos(i * 2.3) * r * 0.6, Y + Math.sin(i * 2.3) * r * 0.6, 16, 12, i, 0, 7); x.fill(); } x.fillStyle = '#6b4b2a'; x.beginPath(); x.ellipse(X, Y, 22, 9, 0.5, 0, 7); x.fill(); x.strokeStyle = '#c9b48a'; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 40, Y + 30); x.quadraticCurveTo(X, Y + 10, X + 40, Y + 40); x.stroke(); });
        addNote('ما بقي في المصفاة', 'حصى وقطع صخور أكبر، وبقايا أوراق وجذور صغيرة'); },
      q: [{ p: 'ماذا بقيَ في المصفاة؟', o: ['حصًى وقطعًا أكبرَ من الصخور، وبقايا أوراقٍ وجذورٍ صغيرة', 'ماء', 'لا شيء'], a: 0, ex: 'حصًى وقطعًا أكبرَ من الصخور، وبقايا أوراقٍ وجذورٍ صغيرة.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تتكوّنُ التربةُ من حبيباتٍ صغيرةٍ من فتاتِ الصخور، وحصًى وقطعٍ أكبر، وبقايا نباتاتٍ وحيواناتٍ مثلَ الأوراقِ والجذور.</p>',
  more: 'أتواصل: أكرّرُ النشاطَ مستخدمًا تربةً مختلفة.'
});
