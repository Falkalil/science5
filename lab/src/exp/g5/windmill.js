// ===== كيف تحرّكُ الرياحُ الأجسام؟ — العلوم · الصف الخامس · ص ١٧٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makePencil, makeTape, makeString, paperTex, steel, AR } from '../../engine/ui.js';

const MAXC = 4; // أقصى عددٍ من المشابكِ يُرفعُ بالنفخ
let pencil, tube, blades = [], wheel, clips = [], spare = [], str, tape, angle = 0, spin = 0, lift = 0, wind, puffs = [];
function clipMesh() { const pts = [[0, 0], [0, 3], [0.9, 3], [0.9, 0.5], [0.3, 0.5], [0.3, 2.4], [0.6, 2.4], [0.6, 1]].map(([x, y]) => V3(x - 0.45, y, 0));
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 60, 0.06, 6), steel); m.castShadow = true; return m; }
startLab({
  short: 'نموذج المروحة والرياح', title: 'كيف تحرّكُ الرياحُ الأجسام؟', page: 175, grade: 'الخامس',
  materials: ['قطعة ورق ٨ سم × ١٥ سم', 'قلم رصاص غير مستعمل', 'شريط لاصق', 'أربع قطع من الورق ٨ سم × ٥ سم', 'مشابك ورق', 'خيط'],
  safety: 'أنفخُ برفقٍ، ولا أوجّهُ النفخَ نحو وجهِ زميلي.',
  hyp: { lead: 'كم مشبكَ ورقٍ يمكنُ أن أحرّكَ إذا نفختُ على نموذجِ مروحة؟', q: 'كلّما زادتْ سرعةُ الرياحِ المؤثّرةِ في المروحةِ فإنّ …',
    opts: [{ k: 'more', t: 'عددَ المشابكِ التي ترفعُها يزداد' }, { k: 'less', t: 'عددَ المشابكِ التي ترفعُها يقلّ' }, { k: 'same', t: 'عددَ المشابكِ لا يتغيّر' }], good: 'more' },
  overview: [[0, 26, 50], [0, 8, 4]],
  build() {
    pencil = makePencil(0xf2c230, 18); pencil.rotation.set(0, 0, Math.PI / 2); pencil.position.set(-4, 0.3, 14); scene.add(pencil);
    const pm = new THREE.MeshStandardMaterial({ map: paperTex('#fbfaf6'), roughness: 0.85, side: THREE.DoubleSide });
    tube = new THREE.Mesh(new THREE.PlaneGeometry(15, 8), pm); tube.rotation.x = -Math.PI / 2; tube.position.set(-18, 0.05, 2); tube.receiveShadow = true; scene.add(tube);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(5, 8), new THREE.MeshStandardMaterial({ map: paperTex(['#f7d6d0', '#d6e8f7', '#e0f2d8', '#fbefc8'][i]), roughness: 0.85, side: THREE.DoubleSide })); b.rotation.x = -Math.PI / 2; b.position.set(-6 + i * 6, 0.06, -4); b.castShadow = true; scene.add(b); blades.push(b); }
    tape = makeTape(); tape.position.set(16, 0, 14); scene.add(tape);
    for (let i = 0; i < 6; i++) { const c = clipMesh(); c.rotation.set(-Math.PI / 2, 0, R(-0.5, 0.5)); c.position.set(18 + (i % 3) * 1.6, 0.1, 2 + Math.floor(i / 3) * 3.6); scene.add(c); spare.push(c); }
    str = makeString(); str.visible = false;
    wind = new THREE.Group(); scene.add(wind);
    for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0 })); s.rotation.z = Math.PI / 2; s.userData = { t: Math.random(), y: R(-2.6, 2.6), z: R(-2.6, 2.6) }; wind.add(s); puffs.push(s); }
    lab.hooks.push((dt, T) => {
      if (wheel) { angle += spin * dt; wheel.rotation.x = angle; }
      puffs.forEach((p) => { p.userData.t = (p.userData.t + dt * 0.9) % 1; const t = p.userData.t; p.position.set(-14 + t * 10, 18 + p.userData.y, 2 + p.userData.z); p.material.opacity = spin > 0.5 ? Math.sin(t * Math.PI) * 0.75 : 0; });
      if (str.visible) { const top = V3(4.5, 18 - 0.95, 2.6); const y = 18 - 14 + lift; str.userData.set(top, V3(4.5, y + 3, 2.6)); clips.forEach((c, i) => c.position.set(4.5, y - i * 0.5, 2.6)); }
    });
  },
  steps: [
    { title: 'أصنعُ الأنبوب', hint: 'الورقة الكبيرة', target: () => tube, cam: [[-8, 22, 30], [-10, 2, 6]], text: 'ألفُّ قطعةَ الورقِ (٨ × ١٥ سم) حولَ قلمِ الرصاص، وألصقُ الأطرافَ لتأخذَ الورقةُ شكلَ الأنبوب.',
      async run() {
        await carry(pencil, [-6, 18, 2], [0, 0, Math.PI / 2], { h: 4, ms: 1100 });
        scene.remove(tube); tube = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 15, 32, 1, true), new THREE.MeshStandardMaterial({ map: paperTex('#fbfaf6'), roughness: 0.85, side: THREE.DoubleSide })); tube.rotation.z = Math.PI / 2; tube.position.set(-2, 18, 2); tube.scale.set(0.01, 1, 0.01); tube.castShadow = true; scene.add(tube);
        sfx('foil', 1); await tween(900, (t) => tube.scale.set(Math.max(0.01, t), 1, Math.max(0.01, t)));
        await carry(tape, [-2, 21, 2], [0, 0, 0], { h: 2, ms: 600 }); sfx('foil', 0.4); await carry(tape, [16, 0, 14], [0, 0, 0], { h: 2, ms: 600 });
        addNote('الأنبوب', 'ورقة ٨ × ١٥ سم ملفوفة حول القلم ومثبّتة بالشريط اللاصق');
      } },
    { title: 'أثبّتُ الريشات', hint: 'قطع الورق الصغيرة', target: () => blades[0], cam: [[-12, 24, 22], [-10, 16, 2]], text: 'ألصقُ قطعةَ ورقٍ (٥ × ٨ سم) على بُعدِ ٥ سم من طرفِ القلمِ لتكونَ ريشةً، وأثبّتُ بقيةَ القطعِ بالطريقةِ نفسِها على أبعادٍ متساوية.',
      async run() {
        wheel = new THREE.Group(); wheel.position.set(-9.5, 18, 2); scene.add(wheel);
        for (let i = 0; i < 4; i++) { const b = blades[i]; const a = i * Math.PI / 2; await carry(b, [-9.5, 18 + Math.cos(a) * 3.2, 2 + Math.sin(a) * 3.2], [a, Math.PI / 2, 0], { h: 6, ms: 700 }); wheel.attach(b); b.rotateY(0.35); sfx('foil', 0.3); }
        addNote('الريشات', '٤ ريشات على أبعاد متساوية حول الأنبوب');
      } },
    { title: 'أربطُ المشبكَ بالخيط', hint: 'مشابك الورق', target: () => spare[0], cam: [[10, 18, 28], [2, 10, 2]], text: 'أربطُ المشبكَ بخيطٍ وأُلصقُ طرفَه الآخرَ بالأنبوبِ في الجهةِ البعيدةِ عن ريشاتِ العجلة.',
      async run() { const c = spare.shift(); await carry(c, [4.5, 4, 2.6], [0, 0, 0], { h: 4, ms: 900 }); clips.push(c); str.visible = true; sfx('tap'); } },
    { title: 'أنفخُ على الريشات', hint: 'العجلة', target: () => wheel, cam: [[-2, 16, 34], [-2, 12, 2]], text: 'أمسكُ قلمَ الرصاصِ من طرفيه، وأنفخُ على ريشاتِ العجلة. ماذا حدثَ لمشبكِ الورق؟',
      async run() { sfx('sand', 3); await tween(500, (t) => spin = t * 9); await tween(3000, (t) => lift = 12 * t, (t) => t); await tween(500, (t) => spin = 9 * (1 - t)); spin = 0; await wait(400); await tween(1200, (t) => lift = 12 * (1 - t)); addNote('النفخ (مشبك واحد)', 'دارت العجلة والتفّ الخيط حول الأنبوب فارتفع المشبك'); },
      q: [{ p: 'كيف رفعَ الهواءُ الناتجُ عن النفخِ مشبكَ الورق؟', o: ['دفعَ الهواءُ الريشاتِ فدارتِ العجلة، فالتفَّ الخيطُ حولَ الأنبوبِ وارتفعَ المشبك', 'سحبَ الهواءُ المشبكَ مباشرة', 'لم يرتفعِ المشبك'], a: 0, ex: 'يدفعُ الهواءُ الريشاتِ فتدورُ العجلة، فيلتفُّ الخيطُ حولَ الأنبوبِ ويرتفعُ المشبك. فطاقةُ الرياحِ تتحوّلُ إلى حركة.' }] },
    { title: 'أجرّب: أزيدُ المشابك', hint: 'مشابك الورق', target: () => spare[0], cam: [[-2, 16, 34], [-2, 12, 2]], text: 'كم مشبكًا يمكنُ أن أضيفَ حتى يصبحَ من غيرِ الممكنِ رفعُها بالنفخِ على الريشات؟',
      async run() {
        const ff = document.querySelector('#ff'); ff.querySelector('span').textContent = 'عددُ المشابك';
        while (spare.length) {
          const c = spare.shift(); await carry(c, [4.5, 4 - clips.length * 0.5, 2.6], [0, 0, 0], { h: 4, ms: 600 }); clips.push(c); sfx('tap');
          const n = clips.length; ff.classList.add('on'); document.querySelector('#ffTime').textContent = AR(n); document.querySelector('#ffBar').style.width = Math.min(100, n / 6 * 100) + '%';
          const ok = n <= MAXC; const maxLift = ok ? 12 : 0.8; const sp = ok ? 9 - n * 1.2 : 1.5;
          sfx('sand', 2); await tween(400, (t) => spin = t * sp); await tween(2200, (t) => lift = maxLift * t, (t) => t); await tween(400, (t) => spin = sp * (1 - t)); spin = 0; await tween(800, (t) => lift = maxLift * (1 - t));
          addNote(`${AR(n)} مشابك`, ok ? 'ارتفعت بالنفخ' : 'لم ترتفع؛ الحِمل أكبر من قدرة النفخ'); if (!ok) break;
        }
        ff.classList.remove('on'); ff.querySelector('span').textContent = 'تسريعُ الزمن';
      },
      q: [{ p: 'أستنتج: ما تأثيرُ عرضِ ريشاتِ العجلةِ في عددِ المشابكِ التي تستطيعُ المروحةُ رفعَها؟', o: ['كلّما زادَ عرضُ الريشاتِ زادتْ كميةُ الهواءِ المؤثّرةِ فيها، فترفعُ مشابكَ أكثر', 'الريشاتُ العريضةُ ترفعُ مشابكَ أقلّ', 'لا علاقةَ لعرضِ الريشات'], a: 0, ex: 'كلّما زادَ عرضُ الريشاتِ زادتْ كميةُ الهواءِ المؤثّرةِ فيها، فتستطيعُ رفعَ عددٍ أكبرَ من المشابك.' }] }
  ],
  concl: `<p><b>الاستنتاج:</b> تدفعُ الرياحُ الأجسام؛ فالهواءُ المتحرّكُ يُديرُ ريشاتِ المروحة، وتتحوّلُ طاقتُه إلى حركةٍ ترفعُ الأثقال. ورفعتِ المروحةُ بالنفخِ حتى ${AR(MAXC)} مشابك، ويزدادُ العددُ كلّما زادتْ سرعةُ الرياحِ أو عرضُ الريشات.</p>`,
  more: 'ما النتائجُ التي يمكنني الحصولُ عليها إذا استعملتُ ريشاتٍ ذاتَ شكلٍ مختلف؟ أفكّرُ في أشكالٍ أخرى وأختبرُها لأرى ما إذا كانت تعطي نتائجَ أفضل.'
});
