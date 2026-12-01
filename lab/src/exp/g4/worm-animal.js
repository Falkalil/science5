// ===== كيف نعرفُ أنّ دودةَ الأرضِ حيوان؟ — العلوم · الصف الرابع · ص ٥٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, glassMaterial, makeWorm, makeLeaf, soilTex, canvasTex, noise, AR } from '../../engine/ui.js';

let jar, soilTop, leaves = [], worm, towel, swab, castings, touchK = 0, mode = 'idle';
startLab({
  short: 'دودة الأرض حيوان', title: 'كيف نعرفُ أنّ دودةَ الأرضِ حيوان؟', page: 57, grade: 'الرابع',
  materials: ['دودة أرض حيّة', 'تربة خصبة', 'أوراق نبات', 'مناشف وورقة رطبة'],
  safety: 'ألمسُ الدودةَ بلطف، وأُبقيها رطبة، وأغسلُ يديَّ بعدَ التجربة.',
  hyp: { lead: 'ما الصفاتُ التي تجعلُ من دودةِ الأرضِ حيوانًا؟', q: 'أتوقّعُ أنّ دودةَ الأرضِ حيوانٌ لأنّها …',
    opts: [{ k: 'animal', t: 'تتحرّكُ وتتغذّى وتستجيبُ للّمس' }, { k: 'plant', t: 'تصنعُ غذاءَها من ضوءِ الشمس' }, { k: 'none', t: 'لا تتحرّكُ ولا تتغذّى' }], good: 'animal' },
  overview: [[0, 30, 46], [0, 6, 2]],
  build() {
    jar = new THREE.Group(); const g = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 16, 48, 1, true), glassMaterial(0x000a08, 0.08)); g.position.y = 8; g.renderOrder = 6; jar.add(g);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(7, 48), glassMaterial(0, 0.1)); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.05; jar.add(bot);
    const layers = ['#3e2a1c', '#c9a46a', '#4a3322', '#b89058', '#3a2618']; layers.forEach((c, i) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(6.85, 6.85, 2.2, 48), new THREE.MeshStandardMaterial({ map: soilTex(c), roughness: 1 })); l.position.y = 1.1 + i * 2.2; jar.add(l); l.userData.c = c; });
    soilTop = jar.children[jar.children.length - 1];
    for (let i = 0; i < 8; i++) { const lf = makeLeaf({ w: 2.6, l: 4, curl: 0.15, droop: 0.05, color: i % 2 ? '#6a8a2a' : '#8a7a2a', vein: '#c4c47a' }); lf.rotation.set(-Math.PI / 2 + R(-0.2, 0.2), 0, R(0, 6)); lf.position.set(R(-4, 4), 11.2, R(-4, 4)); jar.add(lf); leaves.push(lf); }
    castings = new THREE.InstancedMesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshStandardMaterial({ color: 0x2f2014, roughness: 1 }), 60); castings.count = 0; { const o = new THREE.Object3D(); for (let i = 0; i < 60; i++) { o.position.set(R(-5, 5), 11.15, R(-5, 5)); o.scale.set(1, 0.6, 1.6); o.rotation.y = R(0, 3); o.updateMatrix(); castings.setMatrixAt(i, o.matrix); } } jar.add(castings);
    jar.position.set(-16, 0, -2); scene.add(jar); blob(jar, 8.5, 0.5, false);
    const tt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, w, h); noise(c, w, h, 6000, '#bfb5a0', 0.05, 0.2, 1, 3); });
    towel = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), new THREE.MeshPhysicalMaterial({ map: tt, bumpMap: tt, bumpScale: 1.2, roughness: 0.55, color: 0xd8d2c4 })); towel.rotation.x = -Math.PI / 2; towel.position.set(10, 0.06, 4); towel.receiveShadow = true; scene.add(towel);
    worm = makeWorm({ len: 8, r: 0.3, seg: 22 }); worm.place(-16, 9, 0); worm.mesh.visible = false; scene.add(worm.mesh);
    swab = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 8, 10), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 })); swab.add(st); const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.8, 6, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })); tip.position.y = -4.2; swab.add(tip); swab.rotation.z = Math.PI / 2; swab.position.set(24, 0.4, 14); scene.add(swab);
    lab.hooks.push((dt, T) => {
      if (mode === 'free') { const h = worm.pts[0]; const goal = (Math.abs(h.x - 10) > 7 || Math.abs(h.z - 4) > 5) ? Math.atan2(4 - h.z, 10 - h.x) : undefined; worm.step(dt, T, goal); }
      if (mode === 'recoil') { touchK = Math.max(0, touchK - dt * 0.6); worm.speed = 3.2; worm.step(dt, T, worm.heading); }
    });
  },
  steps: [
    { title: 'ألاحظُ حركةَ الدودة', hint: 'المربى', target: () => jar, cam: [[0, 22, 34], [4, 2, 4]], text: 'أُخرجُ دودةَ الأرضِ من المربى، وأضعُها على منشفةٍ ورقيّةٍ رطبة، ثم ألاحظُ كيف تتحرّك.',
      async run() { worm.mesh.visible = true; const p0 = worm.pts.map((p) => p.clone()); await tween(1500, (t) => { worm.pts.forEach((p, i) => p.lerpVectors(p0[i], V3(12 - i * 0.36, 0.4 + Math.sin(t * Math.PI) * 14, 4), t)); worm.mesh.geometry.dispose(); worm.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(worm.pts), 66, 0.3, 10); });
        worm.heading = Math.PI; worm.speed = 1.4; mode = 'free'; await wait(5000); addNote('حركة الدودة', 'تزحف ببطء بانقباض حلقات جسمها وانبساطها، دون أرجل'); } },
    { title: 'ألمسُ الدودةَ بلطف', hint: 'عود القطن', target: () => swab, cam: [[10, 16, 24], [10, 1, 4]], text: 'ألمسُ دودةَ الأرضِ بلطفٍ وألاحظُ حركتَها. ماذا حدث؟',
      async run() { mode = 'idle'; const h = worm.pts[0]; await carry(swab, [h.x + 4.4 * Math.cos(worm.heading), 1.5, h.z + 4.4 * Math.sin(worm.heading)], [0, -worm.heading, Math.PI / 2 + 0.3], { h: 3, ms: 900 }); sfx('tap');
        const p0 = worm.pts.map((p) => p.clone()); await tween(350, (t) => { worm.pts.forEach((p, i) => { p.lerpVectors(p0[i], p0[0].clone().lerp(p0[i], 0.55), t); }); worm.mesh.geometry.dispose(); worm.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(worm.pts), 66, 0.38, 10); });
        worm.heading += Math.PI; mode = 'recoil'; await carry(swab, [24, 0.4, 14], [0, 0, Math.PI / 2], { h: 2, ms: 700 }); await wait(2500); mode = 'free'; worm.speed = 1.2;
        addNote('عند اللمس', 'انكمشت الدودة بسرعة، ثم تحرّكت مبتعدة عن مكان اللمس'); },
      q: [{ p: 'أتواصل: كيف استجابتْ دودةُ الأرضِ عندَ لمسِها؟', o: ['انكمشتْ وتحرّكتْ مبتعدة؛ فهي تستجيبُ للمؤثّرات', 'لم تتحرّكْ أبدًا', 'اقتربتْ من العود'], a: 0, ex: 'انكمشتْ وتحرّكتْ مبتعدة؛ فهي تستجيبُ للمؤثّرات، وهذه من صفاتِ الحيوانات.' },
        { p: 'أستنتج: هل لدودةِ الأرضِ هيكلٌ دعاميّ؟ كيف أستدلُّ على ذلك؟', o: ['لا؛ فجسمُها ليّنٌ ينكمشُ وينثني بسهولة، ولا عظامَ فيه', 'نعم؛ لها عمودٌ فقريٌّ قويّ', 'نعم؛ لها صدفةٌ صلبة'], a: 0, ex: 'لا؛ فجسمُها ليّنٌ يتمدّدُ وينكمشُ وينثني بسهولة، ولا يوجدُ فيه عظامٌ أو عمودٌ فقريّ.' }],
      async after() { mode = 'idle'; const p0 = worm.pts.map((p) => p.clone()); await tween(1400, (t) => { worm.pts.forEach((p, i) => p.lerpVectors(p0[i], V3(-14 - i * 0.2, 11.4 + Math.sin(t * Math.PI) * 6 - (t > 0.9 ? (t - 0.9) * 30 : 0), -2), t)); worm.mesh.geometry.dispose(); worm.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(worm.pts), 66, 0.3, 10); }); worm.mesh.visible = false; } },
    { title: 'ألاحظُ المربى بعدَ أيّام', hint: 'المربى', target: () => jar, cam: [[-10, 22, 26], [-16, 8, -2]], text: 'بعدَ بضعةِ أيّامٍ ألاحظُ المربى. ما التغيّراتُ التي لاحظتُها في بيئةِ الدودة؟',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on');
        await tween(10000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 6));
          leaves.forEach((l, i) => { const k = THREE.MathUtils.clamp(t * 1.6 - i * 0.08, 0, 1); l.scale.setScalar(Math.max(0.01, 1 - k * 0.85)); l.position.y = 11.2 - k * 0.6; }); castings.count = Math.floor(t * 60);
          jar.children.forEach((c) => { if (c.userData.c) c.material.color.setRGB(1 - 0.25 * t, 1 - 0.3 * t, 1 - 0.3 * t); }); }, (t) => t);
        ff.classList.remove('on'); addNote('بعد أيّام', 'قلّت الأوراق على سطح التربة، واختلطت طبقات التربة، وظهرت فضلات الدودة على السطح'); },
      q: [{ p: 'ما صفاتُ دودةِ الأرضِ التي تجعلُها من الحيوانات؟', o: ['تتحرّكُ وحدَها، وتتغذّى بالأوراقِ والتربة، وتستجيبُ للّمس، وتُخرجُ فضلات', 'تصنعُ غذاءَها من الضوء', 'تنمو في التربةِ مثلَ الجذور'], a: 0, ex: 'تتحرّكُ وحدَها، وتتغذّى بالأوراقِ والتربة، وتستجيبُ للّمس، وتتخلّصُ من الفضلاتِ فتتغيّرُ بيئتُها.' }] }
  ],
  concl: '<p><b>الاستنتاج:</b> دودةُ الأرضِ حيوان؛ فهي تتحرّكُ وحدَها، وتتغذّى بالأوراقِ والتربة، وتستجيبُ للّمس، وتُخرجُ فضلات. وهي من اللافقاريات؛ فجسمُها ليّنٌ ليس له هيكلٌ عظميّ.</p>',
  more: 'ألاحظُ حيواناتٍ أخرى، هل لها صفاتُ دودةِ الأرضِ نفسُها؟'
});
