// ===== كيف تكيّفتْ دودةُ الأرضِ للعيشِ في بيئتِها؟ — العلوم · الصف الخامس · ص ٩٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, glassMaterial, makeWorm, soilTex, makeSheet, canvasTex, noise, shadowAll } from '../../engine/ui.js';

let box, towels, worm, paper, lamp, gloves, dark = false, cx = 0, cz = 4;
startLab({
  short: 'دودة الأرض والضوء', title: 'كيف تكيّفتْ دودةُ الأرضِ للعيشِ في بيئتِها؟', page: 97, grade: 'الخامس',
  materials: ['دودة أرض', 'مناديل ورقية سميكة', 'وعاء بلاستيكي', 'تربة طينية', 'ورقة سوداء', 'قفازات'],
  safety: 'ألبسُ القفّازات، وأتعاملُ مع دودةِ الأرضِ برفق، وأُبقيها رطبة، وأعيدُها إلى التربةِ بعدَ التجربة.',
  hyp: { lead: 'تعيشُ ديدانُ الأرضِ تحتَ سطحِ التربةِ حيث الظلمةُ والرطوبة. تُرى كيف تستجيبُ دودةُ الأرضِ للضوء؟', q: 'إذا وُضعتْ دودةُ الأرضِ في منطقةٍ مضيئةٍ فإنّها تتحرّكُ …',
    opts: [{ k: 'dark', t: 'نحوَ المنطقةِ المظلمة' }, { k: 'light', t: 'نحوَ الضوء' }, { k: 'stay', t: 'لا تتحرّكُ أبدًا' }], good: 'dark' },
  overview: [[0, 30, 46], [0, 3, 2]],
  build() {
    // وعاءٌ بلاستيكيٌّ شفّاف
    box = new THREE.Group(); const gm = glassMaterial(0x05080a, 0.1); const Wd = 26, Dp = 16, Ht = 6;
    [[Wd, 0.3, Dp, 0, 0.15, 0], [Wd, Ht, 0.3, 0, Ht / 2, Dp / 2], [Wd, Ht, 0.3, 0, Ht / 2, -Dp / 2], [0.3, Ht, Dp, Wd / 2, Ht / 2, 0], [0.3, Ht, Dp, -Wd / 2, Ht / 2, 0]].forEach(([a, b, c, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), gm); m.position.set(x, y, z); m.renderOrder = 6; box.add(m); });
    box.position.set(cx, 0, cz); scene.add(box); blob(box, 16, 0.35, false);
    // مناديلُ ورقيةٌ مبلّلة
    const tt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, w, h); noise(c, w, h, 6000, '#c9c0aa', 0.05, 0.2, 1, 3); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(150,140,115,.12)'; c.beginPath(); c.ellipse(R(0, w), R(0, h), R(30, 90), R(20, 60), R(0, 3), 0, 7); c.fill(); } });
    towels = new THREE.Mesh(new THREE.PlaneGeometry(25, 15, 40, 24), new THREE.MeshPhysicalMaterial({ map: tt, bumpMap: tt, bumpScale: 1.5, roughness: 0.55, clearcoat: 0.3 }));
    { const p = towels.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 0.9) * Math.cos(p.getY(i) * 1.1) * 0.12); towels.geometry.computeVertexNormals(); }
    towels.rotation.x = -Math.PI / 2; towels.position.set(cx, 0.4, cz); towels.receiveShadow = true; towels.visible = false; scene.add(towels);
    worm = makeWorm({ len: 8, r: 0.3, seg: 22 }); worm.place(-26, 16, 0.3); scene.add(worm.mesh);
    // كوب تربة طينية فيه الدودة
    const soilCup = new THREE.Mesh(new THREE.CylinderGeometry(4, 3.4, 4, 40), new THREE.MeshStandardMaterial({ map: soilTex('#5a3f2a'), roughness: 1 })); soilCup.position.set(-26, 2, 6); soilCup.castShadow = true; scene.add(soilCup); blob(soilCup, 5, 0.5, false);
    // الورقةُ السوداء
    paper = makeSheet(12.6, 15.6, null, { px: 256, color: '#141414' }); paper.material.roughness = 0.7; paper.rotation.x = -Math.PI / 2; paper.position.set(26, 0.06, 4); scene.add(paper);
    // مصباحُ مكتب
    lamp = new THREE.Group(); const lm = new THREE.MeshPhysicalMaterial({ color: 0x2a2d30, roughness: 0.3, clearcoat: 0.6, metalness: 0.4 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, 0.8, 40), lm); base.position.y = 0.4; lamp.add(base);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0.8, 0), V3(0, 14, -1), V3(6, 20, 0), V3(12, 18, 0)]), 30, 0.35, 10), lm); lamp.add(arm);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(3, 4, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x2a2d30, roughness: 0.3, metalness: 0.4, side: THREE.DoubleSide })); shade.position.set(12.5, 17, 0); shade.rotation.z = 0.5; lamp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d0, emissiveIntensity: 2 })); bulb.position.set(12.0, 16.0, 0); lamp.add(bulb);
    const L = new THREE.SpotLight(0xfff2d6, 0, 60, 0.75, 0.6, 1.2); L.position.set(12, 16, 0); L.target.position.set(13, 0, 0); L.castShadow = true; lamp.add(L); lamp.add(L.target); lamp.userData.L = L;
    lamp.position.set(-14, 0, -8); shadowAll(lamp); scene.add(lamp); blob(lamp, 4, 0.5, false);
    // قفّازات
    gloves = new THREE.Group(); [-1, 1].forEach((s) => { const h = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 3, 8, 16), new THREE.MeshPhysicalMaterial({ color: 0x3b7bd8, roughness: 0.4, clearcoat: 0.6 })); h.rotation.x = Math.PI / 2; h.scale.y = 0.45; h.position.set(s * 2.6 + 16, 0.6, 16); gloves.add(h); }); shadowAll(gloves); scene.add(gloves);
    lab.hooks.push((dt, T) => {
      if (!worm.speed) return;
      const h = worm.pts[0]; let goal;
      if (dark) goal = Math.atan2((cz + R(-2, 2)) - h.z, (cx + 7.5) - h.x);
      else if (Math.abs(h.x - cx) > 9 || Math.abs(h.z - cz) > 5) goal = Math.atan2(cz - h.z, cx - h.x);
      worm.step(dt, T, goal);
      if (dark && h.x > cx + 6.5) worm.speed = Math.max(0.6, worm.speed - dt * 0.5);
    });
  },
  steps: [
    {
      title: 'ألاحظُ حركةَ الدودة', hint: 'المناديل', target: () => box, cam: [[0, 26, 30], [0, 1, 4]],
      text: 'ألبسُ القفّازين، وأضعُ مناديلَ ورقيةً سميكةً ومبلّلةً في قاعِ الوعاءِ البلاستيكيّ، ثم أضعُ دودةَ الأرضِ في وسطِها. ماذا تفعلُ الدودة؟ كيف تتحرّك؟',
      tip: 'ألبسُ القفّازات، وأتعاملُ مع الدودةِ برفقٍ وأُبقيها رطبة.',
      async run() {
        await moveTo(gloves, [-8, 3, 8], 600); await moveTo(gloves, [0, -10, 16], 400); gloves.visible = false;
        towels.visible = true; sfx('foil', 0.8); towels.scale.setScalar(0.01); await tween(700, (t) => towels.scale.setScalar(Math.max(0.01, t)));
        await tween(500, (t) => towels.material.color.setScalar(1 - 0.18 * t));
        const p0 = worm.pts.map((p) => p.clone()); await tween(1200, (t) => { worm.pts.forEach((p, i) => { p.lerpVectors(p0[i], V3(cx + 3 - i * 0.36, 0.7 + Math.sin(t * Math.PI) * 9, cz), t); }); worm.mesh.geometry.dispose(); worm.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(worm.pts), 66, 0.3, 10); });
        worm.heading = 0; worm.speed = 1.4; lamp.userData.L.intensity = 900; sfx('click');
        await moveTo(lamp, [-4, 0, -12], 900, [0, -0.6, 0]);
        await wait(5000);
        addNote('حركة الدودة', 'تتحرّك بانقباض وانبساط حلقات جسمها، وتزحف هنا وهناك على المناديل الرطبة');
      },
      q: [{ p: 'كيف تتحرّكُ دودةُ الأرض؟', o: ['تنقبضُ حلقاتُ جسمِها وتنبسطُ فتزحف', 'تقفزُ بأرجلِها', 'تطيرُ بجناحين'], a: 0, ex: 'لا أرجلَ لدودةِ الأرض؛ فهي تزحفُ بانقباضِ حلقاتِ جسمِها وانبساطِها، وتساعدُها شعيراتٌ صغيرةٌ على الإمساكِ بالسطح.' }]
    },
    {
      title: 'أجرّب: أغطّي نصفَ الوعاء', hint: 'الورقة السوداء', target: () => paper, cam: [[0, 30, 26], [0, 1, 4]],
      text: 'أضعُ ورقةً سوداءَ على نصفِ قاعِ الوعاءِ البلاستيكيّ. ألاحظُ كيف تستجيبُ دودةُ الأرضِ لهذا التغيّر، وأسجّلُ ملاحظاتي.',
      async run() {
        await carry(paper, [cx + 6.5, 6.6, cz], [-Math.PI / 2, 0, 0], { h: 6, ms: 1300 }); sfx('foil', 0.4);
        dark = true; worm.speed = 1.6; await wait(9000);
        addNote('بعد وضع الورقة السوداء', 'اتّجهت الدودة إلى الجزء المظلم تحت الورقة السوداء وبقيت فيه');
      },
      q: [{ p: 'أفسّرُ البيانات: هل تدعمُ التجربةُ فرضيّتي حولَ استجابةِ دودةِ الأرضِ للضوء؟', o: ['تتحرّكُ الدودةُ نحو المنطقةِ المظلمة؛ لأنّها تكيّفتْ للعيشِ في الظلامِ والرطوبة', 'تتحرّكُ نحو الضوءِ لأنّها تحبُّ الدفء', 'لا تتأثّرُ الدودةُ بالضوء'], a: 0, ex: 'تتحرّكُ الدودةُ نحو المنطقةِ المظلمةِ تحتَ الورقةِ السوداء؛ لأنّها تكيّفتْ للعيشِ في الظلامِ والرطوبةِ تحتَ التربة، والضوءُ والجفافُ يضرّانِ جلدَها.' }]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> تكيّفتْ دودةُ الأرضِ للعيشِ في الظلامِ والرطوبةِ تحتَ سطحِ التربة؛ فهي تبتعدُ عن الضوءِ وتتّجهُ إلى المكانِ المظلم، وتحتاجُ إلى أن يبقى جلدُها رطبًا.</p>',
  more: 'هل تختلفُ استجابةُ دودةِ الأرضِ باختلافِ لونِ الإضاءة؟ أضعُ خطّةً لاختبارِ أثرِ لونِ الضوءِ الأبيضِ في دودةِ الأرض.'
});
