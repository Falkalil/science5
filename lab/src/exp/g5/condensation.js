// ===== كيف تتشكّلُ قطراتُ الماء؟ — العلوم · الصف الخامس · ص ١١٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, glassMaterial, waterMaterial, RoundedBoxGeometry, canvasTex, noise, steel, shadowAll, AR } from '../../engine/ui.js';

let G1, G2, ice = [], dye, spoon, salt, plates = [], drops, dropData = [], pitcher, saltWet = [];
function plate(x) { const p = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [5, 0], [6.8, 0.6], [7, 0.8], [6.6, 0.8], [4.8, 0.25], [0, 0.25]].map((q) => new THREE.Vector2(...q)), 64), new THREE.MeshPhysicalMaterial({ color: 0xf7f7f4, roughness: 0.15, clearcoat: 1 })); p.position.set(x, 0, 14); p.castShadow = true; p.receiveShadow = true; scene.add(p); blob(p, 8, 0.4, false);
  const sl = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(255,255,255,${R(0.5, 1)})`; const r = Math.sqrt(Math.random()) * 120, a = R(0, 6.28); c.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2, 2); } }), transparent: true, roughness: 0.3 }));
  sl.rotation.x = -Math.PI / 2; sl.position.set(x, 0.27, 14); sl.visible = false; scene.add(sl);
  const wet = new THREE.Mesh(new THREE.RingGeometry(3.3, 4.3, 48), new THREE.MeshPhysicalMaterial({ color: 0x9fb4c0, transparent: true, opacity: 0, roughness: 0.05, clearcoat: 1 })); wet.rotation.x = -Math.PI / 2; wet.position.set(x, 0.29, 14); scene.add(wet); saltWet.push(wet);
  return { p, sl }; }
startLab({
  short: 'تكوّن قطرات الماء', title: 'كيف تتشكّلُ قطراتُ الماء؟', page: 115, grade: 'الخامس',
  materials: ['كأسين زجاجيتين', 'مكعبات جليد', 'ملوّن طعام', 'ماء', 'ملعقة', 'ملح', 'طبقين'],
  safety: 'أمسحُ الماءَ المنسكبَ فورًا حتى لا ينزلقَ أحد، ولا أتذوّقُ الملحَ أو الملوّن.',
  hyp: { lead: 'تتكوّنُ قطراتُ الماءِ عندما يتحوّلُ بخارُ الماءِ إلى ماءٍ سائل. هل تؤثّرُ درجةُ الحرارةِ في تكوّنِ القطرات؟', q: 'إذا انخفضتْ درجةُ حرارةِ الكأسِ فإنّ …',
    opts: [{ k: 'drops', t: 'قطراتِ ماءٍ تتكوّنُ على جوانبِها من الخارج' }, { k: 'none', t: 'شيئًا لا يتغيّرُ على جوانبِها' }, { k: 'colored', t: 'قطراتٍ ملوّنةً تتسرّبُ من داخلِها' }], good: 'drops' },
  overview: [[0, 26, 50], [0, 6, 4]],
  build() {
    G1 = new Beaker({ r: 3.6, h: 11, max: 300 }); G1.group.position.set(-8, 0, 2); scene.add(G1.group); blob(G1.group, 5, 0.55);
    G2 = new Beaker({ r: 3.6, h: 11, max: 300 }); G2.group.position.set(8, 0, 2); scene.add(G2.group); blob(G2.group, 5, 0.55);
    pitcher = new Beaker({ r: 4.6, h: 13, max: 600 }); pitcher.setMl(500); pitcher.group.position.set(26, 0, -4); scene.add(pitcher.group); blob(pitcher.group, 6.5, 0.55);
    const im = glassMaterial(0x6a8aa0, 0.35);
    for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new RoundedBoxGeometry(2.1, 2.1, 2.1, 3, 0.35), im); c.position.set(-28 + (i % 4) * 2.6, 1.1 + Math.floor(i / 8) * 2.1, -6 + Math.floor((i % 8) / 4) * 2.6); c.rotation.y = R(0, 1); c.renderOrder = 7; scene.add(c); ice.push(c); }
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [5.5, 0], [6.5, 3.5], [6.3, 3.5], [5.3, 0.3], [0, 0.3]].map((q) => new THREE.Vector2(...q)), 48), glassMaterial()); bowl.position.set(-24, 0, -3.5); bowl.renderOrder = 5; scene.add(bowl); blob(bowl, 7, 0.4, false);
    dye = new THREE.Group(); const bt = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4.2, 24), glassMaterial(0x3a0010, 0.4)); bt.position.y = 2.1; dye.add(bt); const lq = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.2, 24), new THREE.MeshStandardMaterial({ color: 0xc8182e, roughness: 0.2 })); lq.position.y = 1.7; dye.add(lq); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 20), new THREE.MeshStandardMaterial({ color: 0xffffff })); tp.position.y = 5.1; dye.add(tp); dye.position.set(18, 0, 10); shadowAll(dye); scene.add(dye); blob(dye, 2, 0.5);
    spoon = new THREE.Group(); const sh = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.12, 12, 2, 0.05), steel); sh.position.z = 6; spoon.add(sh); const bw = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd6d9dc, metalness: 1, roughness: 0.2, side: THREE.DoubleSide })); bw.scale.set(0.7, 0.35, 0.9); bw.position.y = 0.3; spoon.add(bw); spoon.position.set(4, 0.15, 20); spoon.rotation.y = 0.8; shadowAll(spoon); scene.add(spoon);
    salt = new THREE.Group(); const sb = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 6, 32), new THREE.MeshPhysicalMaterial({ color: 0x2f6fb0, roughness: 0.4, clearcoat: 0.5 })); sb.position.y = 3; salt.add(sb); const st = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.6, 32), steel); st.position.y = 6.3; salt.add(st); salt.position.set(-18, 0, 16); shadowAll(salt); scene.add(salt); blob(salt, 2.4, 0.5);
    plates.push(plate(-8)); plates.push(plate(8));
    drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: 0.2, ior: 1.33, envMapIntensity: 2.2 }), 700); drops.count = 0; drops.frustumCulled = false; scene.add(drops);
    for (let i = 0; i < 700; i++) dropData.push({ a: R(0, 6.28), y: R(0.6, 7), s: R(0.04, 0.13), t: Math.random(), run: Math.random() < 0.08 });
  },
  steps: [
    {
      title: 'أُعدُّ الكأسَ الباردة', hint: 'مكعّبات الجليد', target: () => ice[0], cam: [[-12, 24, 34], [-12, 4, 0]],
      text: 'أملأُ إحدى الكأسينِ حتى حافّتِها بمكعّباتِ الجليد، ثم أملأُ الكأسَ الأخرى بالماءِ البارد وأضيفُ إليها بضعَ قطراتٍ من ملوّنِ الطعامِ وأحرّكُه، ثم أسكبُ الماءَ الملوّنَ كلَّه في كأسِ الجليد.',
      async run() {
        for (let i = 0; i < ice.length; i++) { const c = ice[i]; await carry(c, [-8 + R(-1.4, 1.4), 1.6 + Math.floor(i / 3) * 2.0, 2 + R(-1.4, 1.4)], [R(0, 1), R(0, 3), R(0, 1)], { h: 6, ms: 420 }); sfx('clink'); G1.group.attach(c); }
        const j = pitcher; await carry(j.group, [2, 13, 2], [0, 0, 0], { h: 3, ms: 900 }); await moveTo(j.group, [2, 13, 2], 350, [0, 0, -1.0]); sfx('pour', 1.4); const m0 = j.ml; await tween(1400, (t) => { G2.setMl(180 * t); j.setMl(m0 - 180 * t); }); await moveTo(j.group, [2, 13, 2], 300, [0, 0, 0]); await carry(j.group, [26, 0, -4], [0, 0, 0], { h: 2, ms: 800 });
        await carry(dye, [8.5, 15, 2], [Math.PI * 0.95, 0, 0], { h: 3, ms: 700 }); for (let d = 0; d < 4; d++) { sfx('drip'); await wait(220); }
        await tween(800, (t) => { G2.waterMat.color.set(0xf2fbff).lerp(new THREE.Color(0xff6a7a), t * 0.85); G2.waterMat.attenuationColor.set(0xd8f0ff).lerp(new THREE.Color(0xb01828), t); G2.waterMat.attenuationDistance = 40 - 36 * t; });
        await carry(dye, [18, 0, 10], [0, 0, 0], { h: 2, ms: 700 });
        await carry(spoon, [8, 3, 2], [0, 0, 0.1], { h: 6, ms: 800 }); sfx('clink'); await tween(1500, (t) => { const a = t * 25; spoon.position.set(8 + Math.cos(a) * 1.3, 3, 2 + Math.sin(a) * 1.3); }); await carry(spoon, [4, 0.15, 20], [0, 0.8, 0], { h: 6, ms: 700 });
        // السكبُ في كأسِ الجليد
        await carry(G2.group, [-2.4, 13, 2], [0, 0, 0], { h: 2, ms: 900 }); await moveTo(G2.group, [-2.4, 13, 2], 400, [0, 0, 1.2]); sfx('pour', 1.6);
        G1.waterMat.color.copy(G2.waterMat.color); G1.waterMat.attenuationColor.copy(G2.waterMat.attenuationColor); G1.waterMat.attenuationDistance = 4;
        await tween(1600, (t) => { G1.setMl(170 * t); G2.setMl(180 * (1 - t)); }); await moveTo(G2.group, [-2.4, 13, 2], 300, [0, 0, 0]); await carry(G2.group, [8, 0, 2], [0, 0, 0], { h: 2, ms: 900 });
        G2.waterMat.color.set(0xf2fbff); G2.waterMat.attenuationColor.set(0xd8f0ff); G2.waterMat.attenuationDistance = 40;
        addNote('الكأس الباردة', 'مكعّبات جليد + ماء بارد ملوّن');
      }
    },
    {
      title: 'أُعدُّ الكأسَ الأخرى', hint: 'دورق الماء', target: () => pitcher.group, cam: [[10, 22, 32], [8, 5, 2]],
      text: 'أملأُ الكأسَ الفارغةَ بماءٍ في درجةِ حرارةِ الغرفة، وأضيفُ الكميةَ نفسَها من ملوّنِ الطعامِ وأحرّكُه.',
      async run() {
        const j = pitcher; await carry(j.group, [2, 13, 2], [0, 0, 0], { h: 3, ms: 900 }); await moveTo(j.group, [2, 13, 2], 350, [0, 0, -1.0]); sfx('pour', 1.5); const m0 = j.ml; await tween(1500, (t) => { G2.setMl(170 * t); j.setMl(m0 - 170 * t); }); await moveTo(j.group, [2, 13, 2], 300, [0, 0, 0]); await carry(j.group, [26, 0, -4], [0, 0, 0], { h: 2, ms: 800 });
        await carry(dye, [8.5, 15, 2], [Math.PI * 0.95, 0, 0], { h: 3, ms: 700 }); for (let d = 0; d < 4; d++) { sfx('drip'); await wait(220); }
        await tween(800, (t) => { G2.waterMat.color.set(0xf2fbff).lerp(new THREE.Color(0xff6a7a), t * 0.85); G2.waterMat.attenuationColor.set(0xd8f0ff).lerp(new THREE.Color(0xb01828), t); G2.waterMat.attenuationDistance = 40 - 36 * t; });
        await carry(dye, [18, 0, 10], [0, 0, 0], { h: 2, ms: 700 });
        addNote('الكأس الثانية', 'ماء بدرجة حرارة الغرفة + الكمية نفسها من الملوّن');
      },
      q: [{ p: 'لماذا أستعملُ الكميةَ نفسَها من الماءِ والملوّنِ في الكأسين؟', o: ['ليكونَ الفرقُ الوحيدُ بينهما درجةَ الحرارة', 'لأنّ الملوّنَ يُبرّدُ الماء', 'لا يهمُّ ذلك'], a: 0, ex: 'أُثبّتُ كلَّ المتغيّراتِ الأخرى حتى يكونَ المتغيّرُ الوحيدُ هو درجةَ حرارةِ الكأس، فأعرفَ أثرَه.' }]
    },
    {
      title: 'أجرّب: الطبقانِ والملح', hint: 'علبة الملح', target: () => salt, cam: [[0, 24, 34], [0, 3, 10]],
      text: 'أرشُّ الملحَ في كلٍّ من الطبقين، ثم أضعُ الكأسينِ فيهما، وأتركُهما مدّةَ ٣٠ دقيقة.',
      async run() {
        for (const pl of plates) { await carry(salt, [pl.p.position.x + 1.5, 9, 14], [Math.PI * 0.8, 0, 0], { h: 3, ms: 700 }); sfx('sand', 0.9); pl.sl.visible = true; pl.sl.scale.setScalar(0.01); await tween(700, (t) => pl.sl.scale.setScalar(Math.max(0.01, t))); }
        await carry(salt, [-18, 0, 16], [0, 0, 0], { h: 3, ms: 700 });
        for (const [g, x] of [[G1, -8], [G2, 8]]) { await carry(g.group, [x, 0.3, 14], null, { h: 4, ms: 1000 }); sfx('clink'); }
        const ff = document.querySelector('#ff'); ff.classList.add('on');
        await tween(10000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = AR(Math.floor(t * 30)) + ' دقيقة';
          const n = Math.floor(THREE.MathUtils.smoothstep(t, 0.05, 0.9) * dropData.length); const o = new THREE.Object3D(); const c = G1.group.position;
          for (let i = 0; i < n; i++) { const d = dropData[i]; const yy = d.run ? Math.max(0.5, d.y - t * 5 * d.t) : d.y; const g = Math.min(1, (t - d.t * 0.5) * 2 + 0.3); o.position.set(c.x + Math.cos(d.a) * 3.64, c.y + yy, c.z + Math.sin(d.a) * 3.64); o.scale.set(d.s * g, d.s * g * (d.run ? 1.6 : 1.1), d.s * g * 0.6); o.lookAt(c.x, c.y + yy, c.z); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); }
          drops.count = n; drops.instanceMatrix.needsUpdate = true; saltWet[0].material.opacity = 0.7 * THREE.MathUtils.smoothstep(t, 0.5, 1);
          ice.forEach((c) => c.scale.setScalar(1 - 0.35 * t)); }, (t) => t);
        ff.classList.remove('on'); await camTo([-6, 10, 26], [-8, 5, 14], 1200);
        addNote('بعد ٣٠ دقيقة', 'تكوّنت قطرات ماء عديمة اللون على جوانب الكأس الباردة، وابتلّ الملح حولها؛ ولم يتكوّن شيء على الكأس الأخرى');
      }
    },
    {
      title: 'ألاحظ', hint: 'الكأس الباردة', target: () => G1.group, cam: [[-6, 10, 26], [-8, 5, 14]],
      text: 'ماذا أرى على جوانبِ كلِّ كأس؟',
      async run() { await camTo([6, 10, 26], [8, 5, 14], 1200); await wait(600); await camTo([-6, 10, 26], [-8, 5, 14], 1200); },
      q: [
        { p: 'ما مصدرُ الماءِ المتكثّفِ على جوانبِ الكأس؟ ألاحظُ لونَ القطرات.', o: ['بخارُ الماءِ في الهواء؛ فالقطراتُ عديمةُ اللون', 'الماءُ الملوّنُ تسرّبَ من داخلِ الكأس', 'الملحُ الذي في الطبق'], a: 0, ex: 'مصدرُه بخارُ الماءِ الموجودُ في الهواء؛ فالقطراتُ عديمةُ اللونِ وليست ملوّنةً كالماءِ الذي في الكأس.' },
        { p: 'ما المتغيّرُ المستقلُّ والمتغيّرُ التابعُ في التجربة؟', o: ['المستقلّ: درجةُ حرارةِ الكأس — التابع: تكوّنُ القطراتِ على جوانبِها', 'المستقلّ: لونُ الماء — التابع: كميةُ الملح', 'المستقلّ: الوقت — التابع: لونُ القطرات'], a: 0, ex: 'المستقلّ: درجةُ حرارةِ الكأس. التابع: تكوّنُ قطراتِ الماءِ على جوانبِها. المتحكَّمُ فيه: كميةُ الماءِ وملوّنُ الطعامِ والملحُ والوقت.' },
        { p: 'أستنتج: لماذا تشكّلتْ قطراتُ الماءِ على جوانبِ كأسِ الثلج؟', o: ['لأنّ الكأسَ باردة، فيبردُ بخارُ الماءِ الملامسُ لها ويتكثّف', 'لأنّ الثلجَ يخرجُ من الكأس', 'لأنّ الملحَ يجذبُ الماء'], a: 0, ex: 'لأنّ الكأسَ باردة، فيبردُ بخارُ الماءِ الملامسُ لها ويتكثّفُ على شكلِ قطرات.' }
      ]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> تتكوّنُ قطراتُ الماءِ عندما يبردُ بخارُ الماءِ الموجودُ في الهواءِ ويتحوّلُ إلى ماءٍ سائل (التكثّف). ولذلك ظهرتْ قطراتٌ عديمةُ اللونِ على الكأسِ الباردةِ فقط.</p>',
  more: 'ماذا حدثَ للملحِ في قاعِ الكأسِ التي تشكّلتْ عليها القطرات؟ أضعُ مخطّطَ تجربةٍ توضّحُ ذلك.'
});
