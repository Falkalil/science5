// ===== ما الغابة؟ — العلوم · الصف الثاني · ص ١٠٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, glassMaterial, soilTex, makePlant, makeRock, makeSheet, Beaker, AR } from '../../engine/ui.js';
const JR = 8, JH = 18; let jar, soil, plant, rocks = [], spoon, bug, cup, film, drops = [], board, crawl = false;
startLab({
  short: 'نموذج الغابة', title: 'ما الغابة؟', page: 105, grade: 'الثاني',
  materials: ['تربة', 'نبات', 'ورقُ تغليفٍ بلاستيكيّ', 'صخورٌ صغيرة', 'ملعقةٌ بلاستيكيّة', 'حشرةٌ صغيرة', 'ماء', 'وعاءٌ زجاجيٌّ عميقٌ شفّاف'], safety: 'أتعاملُ مع الحشرةِ برفق، وأغسلُ يديَّ بعدَ لمسِ التربة.',
  hyp: { lead: 'أعملُ نموذجًا للغابةِ وألاحظُ كيف يتغيّر.', q: 'أتوقّعُ أنّه بعدَ أيّامٍ سأرى على جدارِ الوعاءِ من الداخل …', opts: [{ k: 'drops', t: 'قطراتِ ماء' }, { k: 'dust', t: 'غبارًا' }, { k: 'none', t: 'لا شيء' }], good: 'drops' },
  overview: [[0, 26, 40], [0, 8, 0]],
  build() { jar = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [JR - 0.4, 0], [JR, 0.4], [JR, JH], [JR - 0.25, JH], [JR - 0.25, 0.4], [0, 0.35]].map((p) => new THREE.Vector2(...p)), 72), glassMaterial()); jar.renderOrder = 5; scene.add(jar); blob(jar, 10, 0.4, false);
    soil = new THREE.Mesh(new THREE.CylinderGeometry(JR - 0.3, JR - 0.3, 1, 48), new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 1 })); soil.geometry.translate(0, 0.5, 0); soil.position.y = 0.35; soil.scale.y = 0.001; scene.add(soil);
    const sb = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 12, 0, 6.28, 0, 1.4), new THREE.MeshStandardMaterial({ map: soilTex(), roughness: 1 })); sb.scale.y = 0.5; sb.position.set(-20, 0, 6); scene.add(sb); objs.pile = sb;
    plant = makePlant({ leaves: 8, pot: false }); plant.scale.setScalar(0.85); plant.position.set(-22, 0, -8); scene.add(plant);
    for (let i = 0; i < 4; i++) { const r = makeRock(R(0.9, 1.4)); r.position.set(20 + i * 2.4, 0.8, -6); scene.add(r); rocks.push(r); }
    spoon = new THREE.Group(); const sm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 1 }); const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 12, 0, 6.28, Math.PI / 2, Math.PI / 2), sm); bowl.scale.set(1, 0.4, 0.7); spoon.add(bowl); const hd = new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 0.6), sm); hd.position.x = 4.3; spoon.add(hd); spoon.position.set(-12, 0.6, 14); scene.add(spoon);
    bug = new THREE.Group(); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 12, 0, 6.28, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xd32f2f, roughness: 0.2, clearcoat: 1 })); bug.add(sh); const hdb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshStandardMaterial({ color: 0x111111 })); hdb.position.x = 0.6; bug.add(hdb);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.1, 8), new THREE.MeshBasicMaterial({ color: 0x111111 })); const a = R(0, 6.28), b = R(0.3, 1.2); s.position.set(Math.cos(a) * Math.sin(b) * 0.61, Math.cos(b) * 0.61, Math.sin(a) * Math.sin(b) * 0.61); s.lookAt(s.position.clone().multiplyScalar(2)); bug.add(s); }
    bug.position.set(18, 0, 10); scene.add(bug);
    cup = new Beaker(); cup.setMl(200); cup.group.position.set(24, 0, 4); scene.add(cup.group); blob(cup.group, 5, 0.5);
    film = new THREE.Mesh(new THREE.CircleGeometry(JR + 0.8, 48), new THREE.MeshPhysicalMaterial({ color: 0xf2f8ff, roughness: 0.1, transparent: true, opacity: 0.4, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); film.rotation.x = -Math.PI / 2; film.position.set(20, 0.05, 16); scene.add(film);
    for (let i = 0; i < 160; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(R(0.08, 0.22), 8, 6), glassMaterial()); const a = R(0, 6.28), y = R(3, JH - 1); d.position.set(Math.cos(a) * (JR - 0.35), y, Math.sin(a) * (JR - 0.35)); d.scale.set(1, 1.3, 0.5); d.lookAt(0, y, 0); d.visible = false; d.userData.t = Math.random(); scene.add(d); drops.push(d); }
    board = makeSheet(16, 11, null); board.rotation.x = -Math.PI / 2; board.position.set(-22, 0.05, 20); scene.add(board);
    lab.hooks.push((dt, T) => { if (!crawl) return; bug.position.set(Math.cos(T * 0.4) * 4, 3.2, Math.sin(T * 0.4) * 4); bug.rotation.y = -T * 0.4 - Math.PI; }); },
  steps: [
    { title: 'أضعُ التربة', hint: 'الملعقة', target: () => spoon, cam: [[0, 24, 34], [0, 4, 0]], text: 'أعملُ نموذجًا للغابة: أضعُ التربةَ في الوعاءِ الزجاجيّ بالملعقة.',
      async run() { for (let k = 0; k < 4; k++) { await carry(spoon, [-20, 2, 6], null, { h: 2, ms: 400 }); sfx('sand', 0.3); await carry(spoon, [-2, JH + 2, 0], [0, 0, 0], { h: 2, ms: 500 }); await moveTo(spoon, [-2, JH + 2, 0], 200, [0.9, 0, 0]); sfx('sand', 0.4); await tween(300, (t) => soil.scale.y = Math.max(0.001, (k + t) / 4 * 3)); objs.pile.scale.multiplyScalar(0.9); await moveTo(spoon, [-2, JH + 2, 0], 150, [0, 0, 0]); }
        await carry(spoon, [-12, 0.6, 14], null, { h: 2, ms: 500 }); } },
    { title: 'أضعُ النباتَ والصخور', hint: 'النبات', target: () => plant, cam: [[0, 26, 30], [0, 6, 0]], text: 'أضعُ النباتَ والصخورَ في الوعاء.',
      async run() { await carry(plant, [-1.5, 3.3, -1.5], null, { h: JH + 4, ms: 1200 }); sfx('sand', 0.4); for (const [i, r] of rocks.entries()) await carry(r, [3 + Math.cos(i * 1.6) * 2.6, 3.8, 2 + Math.sin(i * 1.6) * 2.6], null, { h: JH, ms: 600 }); } },
    { title: 'أروي وأضعُ الحشرة', hint: 'كأس الماء', target: () => cup.group, cam: [[0, 26, 30], [0, 6, 0]], text: 'أروي التربةَ بالماء، ثم أضعُ فيها الحشرة.',
      async run() { await carry(cup.group, [-4, JH + 6, 3], [0, 0, 0], { h: 2, ms: 800 }); await moveTo(cup.group, [-4, JH + 6, 3], 300, [0, 0, -1.1]); sfx('pour', 1); await tween(900, () => cup.setMl(cup.ml - 1.5)); soil.material.color.setHex(0xb0a090); await moveTo(cup.group, [-4, JH + 6, 3], 250, [0, 0, 0]); await carry(cup.group, [24, 0, 4], [0, 0, 0], { h: 2, ms: 600 });
        await carry(bug, [4, 3.2, 0], null, { h: JH, ms: 1000 }); crawl = true; } },
    { title: 'أغطّي الوعاء', hint: 'ورق التغليف', target: () => film, cam: [[0, 30, 26], [0, 10, 0]], text: 'أغطّي الوعاءَ بورقِ التغليفِ البلاستيكيّ، ثم أعملُ ثقوبًا صغيرةً فيه، وأضعُه بالقربِ من النافذة.',
      async run() { await carry(film, [0, JH + 0.05, 0], null, { h: 22, ms: 1000 }); sfx('foil', 0.8); for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), new THREE.MeshBasicMaterial({ color: 0x334455 })); h.position.set(R(-4, 4), 0.01, R(-4, 4)); h.rotation.x = 0; film.add(h); h.position.set(h.position.x, h.position.z, 0.02); sfx('tap', 0.3); await wait(200); } } },
    { title: 'ألاحظُ وأسجّل', hint: 'الوعاء', target: () => jar, cam: [[0, 14, 22], [0, 9, 0]], text: 'ألاحظُ النموذجَ الذي كوّنتُه، وأسجّلُ على لوحةٍ كيف يتغيّر.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); await tween(8000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 4)); drops.forEach((d) => d.visible = d.userData.t < t); plant.userData.grow(t * 0.5); }, (t) => t); ff.classList.remove('on');
        sfx('foil', 1); board.userData.redraw((x, w, h) => { x.fillStyle = '#123'; x.font = `800 ${h * 0.08}px Tajawal`; x.textAlign = 'right'; x.fillText('ما لاحظتُه:', w * 0.95, h * 0.14); x.font = `700 ${h * 0.065}px Tajawal`; ['اليوم ١: التربةُ رطبةٌ والحشرةُ تتحرّك', 'اليوم ٢: ظهرتْ قطراتُ ماءٍ على الجدار', 'اليوم ٤: نما النباتُ وبقيَ الجوُّ رطبًا'].forEach((s, i) => x.fillText(s, w * 0.95, h * (0.35 + i * 0.2))); });
        addNote('جدار الوعاء', 'ظهرت عليه قطرات ماء من الداخل'); },
      q: [{ p: 'ماذا لاحظتُ على جدارِ الوعاءِ من الداخل؟', o: ['قطراتٍ من الماء؛ لأنّ الماءَ يتبخّرُ من التربةِ والنباتِ ثم يتكثّفُ على الجدار', 'غبارًا', 'لا شيء'], a: 0, ex: 'قطراتٍ من الماء؛ لأنّ الماءَ يتبخّرُ من التربةِ والنباتِ ثم يتكثّفُ على الجدار، فيبقى الجوُّ رطبًا كما في الغابة.' },
        { p: 'لماذا وضعنا الوعاءَ قربَ النافذة؟', o: ['لأنّ النباتَ يحتاجُ إلى ضوءِ الشمسِ لكي ينمو', 'لكي تخرجَ الحشرة', 'لكي يبردَ الوعاء'], a: 0, ex: 'لأنّ النباتَ يحتاجُ إلى ضوءِ الشمسِ لكي ينمو.' }] }
  ],
  concl: '<p><b>أستنتج:</b> الغابةُ مكانٌ فيه أشجارٌ ونباتاتٌ كثيرةٌ وحيوانات، وجوُّها رطب. وفي النموذجِ يتبخّرُ الماءُ من التربةِ والنباتِ ثم يتكثّفُ على الجدار، فيبقى الجوُّ رطبًا.</p>',
  more: 'أعملُ نموذجًا للغابةِ في فصلِ الشتاء، وأرسمُ صورةً أوضّحُ فيها كيف سيتغيّرُ شكلُها.'
});
