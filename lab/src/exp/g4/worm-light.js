// ===== كيف تستجيبُ دودةُ الأرضِ للضوء؟ — العلوم · الصف الرابع · ص ٧٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeWorm, makeMagnifier, lenses, lensPose, makeSheet, canvasTex, noise, AR } from '../../engine/ui.js';

let paper, worm, torch, beam, spot, mag, L, mode = 'idle', light = null, trial = 0;
const rows = [];
const drawT = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.09}px Tajawal`; x.fillText('جدولُ الملاحظات', w / 2, h * 0.09);
  x.font = `800 ${h * 0.065}px Tajawal`; x.fillText('المحاولة', w * 0.85, h * 0.23); x.fillText('استجابةُ الدودةِ للضوء', w * 0.42, h * 0.23);
  rows.forEach((r, i) => { x.fillStyle = '#1238a0'; x.font = `700 ${h * 0.06}px Tajawal`; x.fillText(AR(i + 1), w * 0.85, h * (0.38 + i * 0.15)); x.fillText(r, w * 0.42, h * (0.38 + i * 0.15)); }); };
startLab({
  short: 'دودة الأرض والضوء', title: 'كيف تستجيبُ دودةُ الأرضِ للضوء؟', page: 77, grade: 'الرابع',
  materials: ['ورق تنشيف', 'دودة الأرض', 'عدسة مكبّرة', 'مصباح يدوي'],
  safety: 'أتعاملُ مع الدودةِ برفق، وأُبقي ورقةَ التنشيفِ رطبة، ولا أوجّهُ الضوءَ إليها مدّةً طويلة.',
  hyp: { lead: 'أكوّنُ فرضية: كيف تستجيبُ دودةُ الأرضِ للضوء؟', q: 'إذا سلّطتُ الضوءَ على دودةِ الأرضِ فإنّها …',
    opts: [{ k: 'away', t: 'تتحرّكُ مبتعدةً عنه نحوَ المكانِ المظلم' }, { k: 'toward', t: 'تتحرّكُ نحوَه' }, { k: 'stay', t: 'تبقى ساكنة' }], good: 'away' },
  overview: [[0, 30, 44], [0, 2, 2]],
  build() {
    const tt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#f2e6e6'; c.fillRect(0, 0, w, h); noise(c, w, h, 7000, '#c9b0b0', 0.05, 0.2, 1, 3); });
    paper = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshPhysicalMaterial({ map: tt, bumpMap: tt, bumpScale: 1, roughness: 0.6, color: 0xd9cccc })); paper.rotation.x = -Math.PI / 2; paper.position.set(0, 0.06, 2); paper.receiveShadow = true; scene.add(paper);
    worm = makeWorm({ len: 8, r: 0.3, seg: 22 }); worm.place(-24, 14, 0.2); scene.add(worm.mesh);
    torch = new THREE.Group(); const bm = new THREE.MeshPhysicalMaterial({ color: 0x2a2a2e, roughness: 0.3, metalness: 0.5, clearcoat: 0.5 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 9, 24), bm); body.rotation.z = Math.PI / 2; torch.add(body);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.1, 2.4, 24), bm); head.rotation.z = Math.PI / 2; head.position.x = 5.6; torch.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(1.55, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d0, emissiveIntensity: 0 })); lens.rotation.y = Math.PI / 2; lens.position.x = 6.82; torch.add(lens); torch.userData.lens = lens;
    spot = new THREE.SpotLight(0xfff3d8, 0, 60, 0.35, 0.5, 1.2); spot.position.set(6.8, 0, 0); spot.target.position.set(20, 0, 0); spot.castShadow = true; torch.add(spot); torch.add(spot.target);
    torch.position.set(22, 1, 16); torch.rotation.y = -0.5; scene.add(torch); blob(torch, 5, 0.4);
    mag = makeMagnifier(); mag.group.position.set(-18, 0.75, 16); mag.group.rotation.set(-Math.PI / 2, 0, 0.6); L = { m: mag, target: V3(0, 0.3, 2), dist: 5, fov: 28, k: 0 }; lenses.push(L);
    const tbl = makeSheet(16, 10, drawT); tbl.rotation.x = -Math.PI / 2; tbl.position.set(-24, 0.05, -10); scene.add(tbl); objs.tbl = tbl;
    lab.hooks.push((dt, T) => { if (mode !== 'free') return; const h = worm.pts[0]; let goal;
      if (light) { const d = h.clone().sub(light); goal = Math.atan2(d.z, d.x); worm.speed = 2.2; }
      if (Math.abs(h.x) > 13 || Math.abs(h.z - 2) > 8.5) goal = Math.atan2(2 - h.z, -h.x);
      worm.step(dt, T, goal); });
  },
  steps: [
    { title: 'أضعُ الدودةَ برفق', hint: 'ورقة التنشيف', target: () => paper, cam: [[0, 26, 30], [0, 1, 2]], text: 'أضعُ برفقٍ دودةَ الأرضِ فوقَ ورقةِ تنشيفٍ رطبة.',
      async run() { const p0 = worm.pts.map((p) => p.clone()); await tween(1300, (t) => { worm.pts.forEach((p, i) => p.lerpVectors(p0[i], V3(3 - i * 0.36, 0.4 + Math.sin(t * Math.PI) * 9, 2), t)); worm.mesh.geometry.dispose(); worm.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(worm.pts), 66, 0.3, 10); }); worm.heading = 0; worm.speed = 1.1; mode = 'free'; } },
    { title: 'ألاحظُ بالعدسةِ المكبّرة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 16, 22], [0, 0.5, 2]], text: 'أستخدمُ العدسةَ المكبّرةَ لمشاهدتِها بضعَ دقائق. ماذا تفعل؟ هل تبقى ساكنةً أم تتحرّك؟',
      async run() { L.target.copy(worm.pts[3]); const ps = lensPose(L.target, [0, 16, 22], 0.35); await carry(mag.group, ps.p, ps.r, { h: 4, ms: 1000 }); await tween(600, (t) => L.k = t); for (let i = 0; i < 40; i++) { L.target.lerp(worm.pts[3], 0.3); await wait(100); } await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [-18, 0.75, 16], [-Math.PI / 2, 0, 0.6], { h: 3, ms: 800 });
        addNote('بالعدسة', 'تتحرّك الدودة ببطء، وتظهر حلقات جسمها وتنقبض وتنبسط'); } },
    { title: 'أجرّب: أسلّطُ الضوء', hint: 'المصباح اليدوي', target: () => torch, cam: [[0, 26, 30], [0, 1, 2]], text: 'أسلّطُ ضوءَ المصباحِ اليدويِّ على الدودةِ بضعَ دقائق، وأراقبُ استجابتَها، وأسجّلُ ملاحظاتي في جدول. ثم أعيدُ ذلك ثلاثَ مرّاتٍ أخرى.',
      async run() {
        for (trial = 0; trial < 4; trial++) {
          const h = worm.pts[0].clone(); const a = R(0, 6.28); const tp = V3(h.x + Math.cos(a) * 12, 7, h.z + Math.sin(a) * 9);
          await carry(torch, tp, [0, 0, 0], { h: 2, ms: 800 }); torch.lookAt(h); torch.rotateY(-Math.PI / 2);
          spot.target.position.set(h.distanceTo(tp) + 6, 0, 0); spot.intensity = 1200; torch.userData.lens.material.emissiveIntensity = 2.5; sfx('click'); light = tp.clone().setY(0);
          await wait(3500); spot.intensity = 0; torch.userData.lens.material.emissiveIntensity = 0; light = null; worm.speed = 1.0; sfx('click');
          rows.push('تحرّكتْ مبتعدةً عن الضوء'); objs.tbl.userData.redraw(drawT); await wait(500);
        }
        await carry(torch, [22, 1, 16], [0, -0.5, 0], { h: 2, ms: 800 });
        addNote('في المحاولات الأربع', 'في كلّ مرّة تحرّكت الدودة مبتعدة عن ضوء المصباح');
      },
      q: [
        { p: 'أفسّرُ البيانات: ماذا حدثَ لدودةِ الأرضِ عندَ تعرّضِها للضوء؟ وهل يدعمُ ذلك فرضيّتي؟', o: ['تحرّكتْ مبتعدةً عن الضوءِ نحوَ المكانِ المظلم', 'تحرّكتْ نحوَ الضوء', 'بقيتْ ساكنةً تمامًا'], a: 0, ex: 'في المحاولاتِ الأربعِ تحرّكتِ الدودةُ مبتعدةً عن الضوءِ نحوَ المكانِ المظلم.' },
        { p: 'كيف يمكنُ أن تحسَّ دودةُ الأرضِ بالضوءِ وليس لها عيون؟', o: ['بجهازِها العصبيِّ البسيطِ وخلايا حسّاسةٍ للضوءِ في جلدِها', 'بأذنيها', 'لا تحسُّ به أبدًا'], a: 0, ex: 'بجهازِها العصبيِّ البسيطِ وخلايا حسّاسةٍ للضوءِ في جلدِها.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> تستجيبُ دودةُ الأرضِ للضوءِ فتبتعدُ عنه نحوَ المكانِ المظلم؛ فهي تحسُّ به بخلايا في جلدِها، وقد تكيّفتْ للعيشِ في ظلامِ التربةِ ورطوبتِها.</p>',
  more: 'هل يمكنُ أن تحسَّ دودةُ الأرضِ بالضوءِ وهي في باطنِ الأرض؟ أضعُ فرضيةً وأصمّمُ تجربةً لاختبارِها.'
});
