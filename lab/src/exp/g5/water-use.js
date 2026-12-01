// ===== ما كميةُ الماءِ العذبِ التي أستعملُها؟ — العلوم · الصف الخامس · ص ١٨٣ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, waterMaterial, glassMaterial, steel, RoundedBoxGeometry, shadowAll, AR } from '../../engine/ui.js';

const LPM = 4; // لتر في الدقيقة من الصنبور
const MIN = 2; // دقيقتا تنظيف
let sink, tub, tubW, faucet, handle, stream, brush, paste, cup, flow = 0, level = 0, litres = 0, splash = [];
function tubVol(l) { tubW.visible = l > 0.05; tubW.scale.y = Math.max(0.001, l / 10 * 8.5); }
startLab({
  short: 'استهلاك الماء العذب', title: 'ما كميةُ الماءِ العذبِ التي أستعملُها؟', page: 183, grade: 'الخامس',
  materials: ['معجون أسنان', 'فرشاة أسنان', 'وعاء', 'مغسلة', 'كوب قياس'],
  safety: 'أمسحُ أيَّ ماءٍ ينسكبُ على الأرض، وأُعيدُ الماءَ المجمّعَ لسقيِ النباتات.',
  hyp: { lead: 'أتوقّع: ما كميةُ الماءِ العذبِ التي أستهلكُها في تنظيفِ أسناني مرّةً واحدةً والصنبورُ مفتوح؟', q: 'أتوقّعُ أنّ تنظيفَ أسناني والصنبورُ مفتوحٌ يستهلكُ …',
    opts: [{ k: 'lot', t: 'عدّةَ لتراتٍ من الماء' }, { k: 'cup', t: 'كوبًا صغيرًا فقط' }, { k: 'none', t: 'لا يستهلكُ ماءً تقريبًا' }], good: 'lot' },
  overview: [[0, 34, 52], [0, 10, -10]],
  build() {
    sink = new THREE.Group(); const cer = new THREE.MeshPhysicalMaterial({ color: 0xf7f8f8, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    const back = new THREE.Mesh(new RoundedBoxGeometry(30, 3, 6, 3, 0.8), cer); back.position.set(0, 14.5, -9); sink.add(back);
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [8, 0], [12, 5], [13.5, 9], [14.2, 9.2], [14.2, 9.8], [13.2, 9.8], [11.6, 5.4], [7.6, 0.6], [0, 0.6]].map((p) => new THREE.Vector2(...p)), 64), cer); bowl.scale.z = 0.7; bowl.position.y = 6; sink.add(bowl);
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.2, 24), steel); drain.position.y = 6.7; sink.add(drain);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.6, 6.2, 40), cer); ped.position.y = 3.1; sink.add(ped);
    faucet = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 2, 32), steel); base.position.y = 1; faucet.add(base);
    const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 1.5, 0), V3(0, 9, 0), V3(0, 11, 2), V3(0, 9.6, 6)]), 30, 0.7, 16), steel); faucet.add(neck);
    handle = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 4), steel); handle.position.set(0, 3, -2); faucet.add(handle);
    faucet.position.set(0, 15.5, -9); sink.add(faucet);
    sink.position.set(0, 0, -8); shadowAll(sink); scene.add(sink);
    // الوعاء داخلَ المغسلة
    tub = new THREE.Group(); const tg = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [5.5, 0], [6.5, 9], [6.2, 9], [5.2, 0.4], [0, 0.4]].map((p) => new THREE.Vector2(...p)), 48), glassMaterial(0x001018, 0.12)); tg.renderOrder = 6; tub.add(tg);
    tubW = new THREE.Mesh(new THREE.CylinderGeometry(6.1, 5.2, 1, 48), waterMaterial()); tubW.geometry.translate(0, 0.5, 0); tubW.position.y = 0.4; tubW.visible = false; tub.add(tubW);
    tub.position.set(-26, 0, 10); scene.add(tub); blob(tub, 7, 0.5);
    stream = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 1, 16, 4, true), waterMaterial()); stream.geometry.translate(0, -0.5, 0); stream.visible = false; scene.add(stream);
    brush = new THREE.Group(); const hd = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.5, 14, 2, 0.25), new THREE.MeshPhysicalMaterial({ color: 0x2a8fd0, roughness: 0.3, clearcoat: 1 })); hd.position.z = 6; brush.add(hd);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 2.4), new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.9 })); br.position.set(0, 0.6, 0.6); brush.add(br); brush.position.set(14, 0.3, 14); brush.rotation.y = -0.4; shadowAll(brush); scene.add(brush); blob(brush, 3, 0.4);
    paste = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 9, 8, 20), new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, roughness: 0.3, clearcoat: 0.6 })); paste.rotation.z = Math.PI / 2; paste.scale.y = 0.6; paste.position.set(22, 0.9, 12); paste.castShadow = true; scene.add(paste);
    cup = new Beaker({ r: 4.6, h: 13, max: 1000 }); cup.group.position.set(-34, 0, 22); scene.add(cup.group); blob(cup.group, 6, 0.5);
    lab.hooks.push((dt) => {
      if (flow > 0) { const tip = faucet.localToWorld(V3(0, 9.0, 6)); stream.visible = true; stream.position.copy(tip); const bottom = sink.position.y + 6.5 + (tub.parent === sink ? 0.4 + tubW.scale.y : 0); stream.scale.set(flow, Math.max(0.1, tip.y - (tub.position.y + 0.4 + tubW.scale.y)), flow); }
      else stream.visible = false;
    });
  },
  steps: [
    { title: 'أضعُ الوعاءَ في المغسلة', hint: 'الوعاء', target: () => tub, cam: [[0, 36, 30], [0, 8, -8]], text: 'أضعُ الوعاءَ في المغسلةِ ليجمعَ كلَّ الماءِ الذي يخرجُ من الصنبور.',
      async run() { await carry(tub, [0, 6.7, -8 + 4.2], [0, 0, 0], { h: 14, ms: 1500 }); sfx('clink'); } },
    { title: 'أنظّفُ أسناني والصنبورُ مفتوح', hint: 'فرشاة الأسنان', target: () => brush, cam: [[10, 30, 30], [0, 10, -6]], text: 'أفتحُ صنبورَ المياهِ وأنظّفُ أسناني، ثم أغلقُ الصنبورَ بعدَ الانتهاء.',
      async run() {
        await carry(brush, [18, 3, 6], [0, -0.4, 0], { h: 3, ms: 700 }); await moveTo(paste, [18, 4.5, 4.5], 500, [0, 0, Math.PI / 2 + 0.3]); sfx('foil', 0.5);
        const ps = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.6, 6, 12), new THREE.MeshStandardMaterial({ color: 0x9fe6f0, roughness: 0.3 })); ps.rotation.x = Math.PI / 2; ps.position.set(0, 1.2, 0.6); brush.add(ps);
        await moveTo(paste, [22, 0.9, 12], 400, [0, 0, Math.PI / 2]);
        sfx('click'); await tween(500, (t) => { handle.rotation.y = t * 0.9; flow = t; });
        const ff = document.querySelector('#ff'); ff.classList.add('on'); sfx('pour', 8);
        const t0 = 0; await tween(9000, (t) => { const sec = t * MIN * 60; document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = `${AR(Math.floor(sec / 60))}:${AR(String(Math.floor(sec % 60)).padStart(2, '0'))}`;
          litres = LPM * MIN * t; tubVol(litres); brush.position.set(18 + Math.sin(t * 90) * 0.8, 3 + Math.sin(t * 160) * 0.3, 6); }, (t) => t);
        ff.classList.remove('on'); await tween(400, (t) => { handle.rotation.y = 0.9 * (1 - t); flow = 1 - t; }); flow = 0; sfx('click');
        await carry(brush, [14, 0.3, 14], [0, -0.4, 0], { h: 2, ms: 600 });
        addNote('مدّة التنظيف', `${AR(MIN)} دقيقتان والصنبور مفتوح`);
      } },
    { title: 'أقيسُ كميةَ الماء', hint: 'كوب القياس', target: () => cup.group, cam: [[-18, 30, 34], [-16, 6, 2]], text: 'أقيسُ بكوبِ القياسِ كميةَ المياهِ التي استهلكتُها لتنظيفِ أسناني.',
      async run() {
        await carry(tub, [-12, 0, 6], [0, 0, 0], { h: 6, ms: 1200 }); await carry(cup.group, [-22, 0, 6], [0, 0, 0], { h: 4, ms: 800 });
        const n = Math.round(litres); const lbl = document.querySelector('#ff'); lbl.querySelector('span').textContent = 'لترات مقيسة'; lbl.classList.add('on');
        for (let k = 1; k <= n; k++) {
          await moveTo(tub.children[0].parent, [-14, 6, 6], 250, [0, 0, 0.95]); sfx('pour', 0.6); await tween(450, (t) => { cup.setMl(1000 * t); tubVol(litres - (k - 1) - t); }); await moveTo(tub, [-12, 0, 6], 250, [0, 0, 0]);
          document.querySelector('#ffTime').textContent = AR(k) + ' لتر'; document.querySelector('#ffBar').style.width = k / n * 100 + '%';
          await moveTo(cup.group, [-22, 6, 0], 220, [0, 0, -1.2]); sfx('pour', 0.4); await tween(300, (t) => cup.setMl(1000 * (1 - t))); await moveTo(cup.group, [-22, 0, 6], 220, [0, 0, 0]);
        }
        lbl.classList.remove('on'); lbl.querySelector('span').textContent = 'تسريعُ الزمن';
        addNote('الكمية المستهلكة', `${AR(n)} لترات في مرّة تنظيف واحدة والصنبور مفتوح`);
      },
      q: [
        { p: `أستخدمُ الأرقام: إذا كنتُ أنظّفُ أسناني مرّتينِ يوميًّا وأستهلكُ ${AR(LPM * MIN)} لتراتٍ في كلِّ مرّة، فكم لترًا أستهلكُ في الأسبوع؟`, o: [`${AR(LPM * MIN * 2 * 7)} لترًا`, `${AR(LPM * MIN * 7)} لترًا`, `${AR(LPM * MIN * 2)} لترًا`], a: 0, ex: `${AR(LPM * MIN)} × ٢ مرّة = ${AR(LPM * MIN * 2)} لترًا في اليوم، × ٧ = ${AR(LPM * MIN * 14)} لترًا في الأسبوع، و× ٣٠ = ${AR(LPM * MIN * 60)} لترًا في الشهر، و× ٣٦٥ = ${AR(LPM * MIN * 2 * 365)} لترًا في السنة.` },
        { p: 'أتواصل: كيف أقلّلُ كميةَ الماءِ التي أستعملُها في تنظيفِ أسناني؟', o: ['أُغلقُ الصنبورَ في أثناءِ التنظيف، وأستعملُ كوبًا للمضمضة', 'أتركُ الصنبورَ مفتوحًا مدّةً أطول', 'أستعملُ ماءً ساخنًا'], a: 0, ex: 'غالبًا تكونُ الكميةُ أكبرَ من التوقّع؛ وإغلاقُ الصنبورِ في أثناءِ التنظيفِ واستعمالُ كوبٍ يوفّرانِ معظمَ هذا الماء.' }
      ] }
  ],
  concl: `<p><b>الاستنتاج:</b> يستهلكُ تنظيفُ الأسنانِ والصنبورُ مفتوحٌ نحوَ ${AR(LPM * MIN)} لتراتٍ في المرّةِ الواحدة، أي آلافَ اللتراتِ في السنة. والماءُ العذبُ موردٌ محدود، فعليَّ أن أرشّدَ استهلاكَه بإغلاقِ الصنبورِ عندَ عدمِ الحاجة.</p>`,
  more: 'أفكّرُ في طريقةٍ لتقليلِ كميةِ الماءِ المستعملة، وأتوقّعُ كميةَ الماءِ التي يمكنُ توفيرُها، ثم أكرّرُ النشاطَ متّبعًا الطريقةَ الجديدةَ وأناقشُ نتائجي.'
});
