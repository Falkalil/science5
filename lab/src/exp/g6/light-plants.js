// ===== تجربة ٣: كيف يؤثّرُ الضوءُ في النباتات؟ — العلوم · الصف السادس · ص ٧٩ =====
import {
  startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx,
  addNote, Beaker, blob, $, AR,
  canvasTex, steel, shadowAll, RoundedBoxGeometry
} from '../../engine/ui.js';

function buildPottedPlant() {
  const plantGroup = new THREE.Group();

  // أصيص فخاري
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb55a36, roughness: 0.78 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.2, 6.2, 40), potMat);
  pot.position.y = 3.1;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.75, 4.75, 0.85, 40), potMat);
  rim.position.y = 6.0;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.5, 32), new THREE.MeshStandardMaterial({ color: 0x382516, roughness: 0.95 }));
  soil.position.y = 5.95;
  plantGroup.add(pot, rim, soil);

  // ساق النبات
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f752b, roughness: 0.6 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 12, 16), stemMat);
  stem.position.y = 11.5;
  plantGroup.add(stem);

  // أوراق النبات العادية
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x278a2e, roughness: 0.45, side: THREE.DoubleSide });
  const leafGeo = new THREE.PlaneGeometry(3.4, 6.2, 8, 8);
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const widthScale = Math.cos((y / 6.2) * Math.PI * 0.85);
    pos.setX(i, x * Math.max(0.15, widthScale));
    pos.setZ(i, -0.25 * Math.sin((y / 6.2 + 0.5) * Math.PI));
  }
  leafGeo.computeVertexNormals();

  [
    [-2.4, 9.5, 1.2, 0.65, 0.3],
    [2.3, 10.5, -1.1, 0.7, -0.4],
    [-1.8, 13.5, -1.5, 0.6, 0.2],
    [1.6, 14.5, 1.4, 0.55, -0.2],
    [0, 16.5, 0.3, 0.4, 0]
  ].forEach(([x, y, z, rx, rz]) => {
    const lf = new THREE.Mesh(leafGeo, leafMat);
    lf.position.set(x, y, z);
    lf.rotation.set(rx, 0, rz);
    plantGroup.add(lf);
  });

  // الورقة المستهدفة للاختبار (مقسمة إلى جزء معرّض للضوء وجزء يُغطّى بالألومنيوم)
  const testLeafTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#278a2e';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1b6320';
    c.lineWidth = 6;
    c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  });
  const testLeafMat = new THREE.MeshStandardMaterial({ map: testLeafTex, roughness: 0.45, side: THREE.DoubleSide });
  const testLeaf = new THREE.Mesh(leafGeo.clone(), testLeafMat);
  testLeaf.position.set(0.2, 12.2, 2.8);
  testLeaf.rotation.set(1.18, 0, 0);
  plantGroup.add(testLeaf);

  // رقاقة الألومنيوم التي ستُلفّ حول منتصف الورقة
  const foilWrap = new THREE.Mesh(
    new RoundedBoxGeometry(3.2, 0.35, 2.3, 2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xdce2e8, metalness: 0.92, roughness: 0.22 })
  );
  foilWrap.position.set(0.2, 12.25, 2.85);
  foilWrap.rotation.set(0.35, 0, 0);
  foilWrap.visible = false;
  plantGroup.add(foilWrap);

  plantGroup.position.set(-2, 0, 10);
  shadowAll(plantGroup);
  scene.add(plantGroup);
  blob(plantGroup, 5.2, 0.55, false);

  objs.plant = plantGroup;
  objs.testLeaf = testLeaf;
  objs.testLeafTex = testLeafTex;
  objs.foilWrap = foilWrap;
}

function buildFoilAndWater() {
  // رقاقة ألومنيوم مسطّحة على الطاولة
  const foilSheet = new THREE.Mesh(
    new RoundedBoxGeometry(5.5, 0.06, 4.0, 1, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xe2e7ec, metalness: 0.92, roughness: 0.24 })
  );
  foilSheet.position.set(10, 0.05, 14);
  foilSheet.rotation.y = 0.25;
  shadowAll(foilSheet);
  scene.add(foilSheet);
  blob(foilSheet, 3.0, 0.35, true);
  objs.foilSheet = foilSheet;

  // كأس ماء لريّ النبات
  const beaker = new Beaker({ r: 3.1, h: 8.5, max: 250 });
  beaker.group.position.set(-12, 0, 14);
  beaker.setMl(200);
  scene.add(beaker.group);
  blob(beaker.group, 3.5, 0.45, true);
  objs.waterBeaker = beaker.group;
  objs._waterBeakerObj = beaker;
}

function updateLeafChlorophyll(yellowFactor) {
  const c = objs.testLeafTex.image.getContext('2d');
  const w = 512, h = 512;
  c.fillStyle = '#278a2e';
  c.fillRect(0, 0, w, h);

  // الشريط الأوسط المغطّى بالألومنيوم يتحول إلى أصفر باهت
  const r = Math.round(39 + (226 - 39) * yellowFactor);
  const g = Math.round(138 + (205 - 138) * yellowFactor);
  const b = Math.round(46 + (82 - 46) * yellowFactor);
  c.fillStyle = `rgb(${r},${g},${b})`;
  c.fillRect(0, h * 0.30, w, h * 0.38);

  c.strokeStyle = '#1b6320';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  objs.testLeafTex.needsUpdate = true;
}

startLab({
  short: 'تأثير الضوء في النباتات',
  title: 'كيف يؤثّرُ الضوءُ في النباتات؟',
  page: 79,
  materials: ['نباتٌ أخضرُ مورق', 'رقائقُ ألومنيوم', 'كأسُ ماءٍ للريّ'],
  safety: 'أغسلُ يديَّ بالماءِ والصابونِ بعدَ لمسِ التربةِ والنبات.',
  hyp: {
    lead: '«تحتاجُ أوراقُ النباتاتِ الخضراءُ إلى ضوءِ الشمسِ للقيامِ بعمليّةِ البناءِ الضوئيِّ وإنتاجِ الكلوروفيل.»',
    q: 'عندَ تغطيةِ جزءٍ من ورقةِ النباتِ برقائقِ الألومنيومِ لمدّةِ أسبوعٍ فإنَّ الجزءَ المغطّى …',
    opts: [
      { k: 'a', t: 'يصفرُّ ويذبلُ لعدمِ وصولِ الضوءِ إليه' },
      { k: 'b', t: 'يزدادُ اخضرارًا ونموًّا أكثرَ من بقيةِ الورقة' }
    ],
    good: 'a'
  },
  overview: [[0, 34, 62], [0, 8, 10]],
  build() {
    buildPottedPlant();
    buildFoilAndWater();
  },
  steps: [
    {
      title: 'أُغطّي جزءًا من ورقةِ النباتِ برقائقِ الألومنيوم',
      text: 'ألفُّ قطعةً من رقائقِ الألومنيومِ بإحكامٍ حولَ منتصفِ إحدى أوراقِ النباتِ الخضراء، وأتركُ بقيةَ الورقةِ والأوراقَ الأخرى معرّضةً للضوء.',
      hint: 'رقائقِ الألومنيوم',
      cam: [[3, 20, 34], [0, 10, 11]],
      target: () => objs.foilSheet,
      async run() {
        sfx('foil', 1.1);
        await carry(objs.foilSheet, [-1.8, 12.4, 12.85], [0.35, 0, 0], { h: 6, ms: 1100 });
        objs.foilSheet.visible = false;
        objs.foilWrap.visible = true;
        sfx('foil', 0.6);
        addNote('١. حجب الضوء عن جزء من الورقة', 'لُفّت رقاقة الألومنيوم حول منتصف الورقة الخضراء لمنع وصول ضوء الشمس إليه.');
      },
      q: [{
        p: 'ما الهدفُ من تغطيةِ جزءٍ من الورقةِ برقائقِ الألومنيومِ مع تركِ بقيةِ الأوراقِ مكشوفة؟',
        o: ['مقارنةُ الجزءِ المحجوبِ عن الضوءِ بالجزءِ المعرّضِ للضوءِ في النباتِ نفسِه', 'حمايةُ الورقةِ من الحشراتِ فقط', 'تدفئةُ الورقةِ لزيادةِ نموّها'],
        a: 0,
        ex: 'تعملُ بقيةُ الورقةِ المعرّضةُ للضوءِ بوصفِها مجموعةً ضابطةً للمقارنةِ المباشرة.'
      }]
    },
    {
      title: 'أروي النباتَ وأُعرّضُه لضوءِ الشمسِ لمدّةِ أسبوع',
      text: 'أسقي النباتَ بكمّيةٍ مناسبةٍ من الماءِ، وأتركُه في مكانٍ مشمسٍ لمدّةِ ٧ أيّام.',
      hint: 'كأسِ الماء',
      cam: [[-3, 22, 36], [-2, 9, 11]],
      target: () => objs.waterBeaker,
      async run() {
        await carry(objs.waterBeaker, [-6.5, 9.5, 10], [0, 0, -0.75], { h: 6, ms: 1000 });
        sfx('pour', 1.0);
        await tween(900, (t) => { objs._waterBeakerObj.setMl(200 - t * 120); });
        await carry(objs.waterBeaker, [-12, 0, 14], [0, 0, 0], { h: 5, ms: 850 });

        // تسريع الزمن لمدة 7 أيام
        $('#ff').classList.add('on');
        await tween(2400, (t) => {
          const days = Math.min(7, Math.ceil(t * 7));
          $('#ffBar').style.width = (t * 100) + '%';
          $('#ffTime').textContent = `${AR(days)} أيّام`;
          updateLeafChlorophyll(t);
        });
        await wait(300);
        $('#ff').classList.remove('on');
        addNote('٢. الريّ والتعرّض للضوء (٧ أيّام)', 'سُقي النبات بانتظام ووُضع في ضوء الشمس لمدة ٧ أيام.');
      },
      q: [{
        p: 'لماذا حرصنا على ريِّ النباتِ بالماءِ طوالَ أيّامِ التجربةِ السبعة؟',
        o: ['لأنَّ الماءَ ضروريٌّ لحياةِ النباتِ وعمليةِ البناءِ الضوئيّ، فنعزلُ أثرَ الضوءِ وحدَه', 'لإذابةِ رقائقِ الألومنيوم', 'لتبريدِ التربةِ فقط'],
        a: 0,
        ex: 'تثبيتُ العواملِ الأخرى كالماءِ يضمنُ أنَّ أيَّ تغيّرٍ يحدثُ للورقةِ سببه حجبُ الضوءِ فقط.'
      }]
    },
    {
      title: 'أُزيلُ رقائقَ الألومنيومِ وأقارنُ أجزاءَ الورقة',
      text: 'أنزعُ رقائقَ الألومنيومِ عن الورقة، وألاحظُ الفرقَ بين الجزءِ الذي كان مغطًّى والجزءِ الذي تعرّضَ للضوء.',
      hint: 'رقاقةِ الألومنيومِ الملفوفة',
      cam: [[-1.5, 17, 23], [-1.8, 12.2, 12.8]],
      target: () => objs.plant,
      async run() {
        sfx('foil', 0.9);
        objs.foilWrap.visible = false;
        objs.foilSheet.visible = true;
        objs.foilSheet.position.set(-1.8, 12.5, 13.5);
        await carry(objs.foilSheet, [10, 0.05, 14], [0, 0.25, 0], { h: 4, ms: 1000 });
        addNote('٣. النتيجة بعد إزالة الألومنيوم', 'اصفرَّ الجزءُ المغطّى من الورقةِ وبهتَ لونُه لغيابِ الضوء، بينما بقيَ الجزءُ المعرّضُ للضوءِ أخضرَ زاهيًا.');
      },
      q: [{
        p: 'ماذا لاحظتَ على الجزءِ المغطّى برقائقِ الألومنيومِ مقارنةً ببقيةِ الورقة؟',
        o: ['تحوّلَ لونُه إلى الأصفرِ الباهتِ لتوقّفِ البناءِ الضوئيِّ وتحلّلِ الكلوروفيل', 'بقيَ أخضرَ داكنًا مثلَ بقيةِ الورقة', 'تحوّلَ إلى اللونِ البنفسجي'],
        a: 0,
        ex: 'عندَ حجبِ الضوءِ تتوقّفُ عمليّةُ البناءِ الضوئيِّ وتفقدُ الورقةُ صبغةَ الكلوروفيلِ الخضراءَ فتصفرّ.'
      }]
    }
  ],
  concl: '<p><b>أستنتجُ:</b> ضوءُ الشمسِ ضروريٌّ للنباتاتِ للقيامِ بعمليّةِ <b>البناءِ الضوئيّ</b> وإنتاجِ صبغةِ الكلوروفيلِ الخضراءِ وصنعِ الغذاء؛ وعندَ حجبِ الضوءِ عن جزءٍ من الورقةِ يصفرُّ ويضعف.</p>',
  more: 'ماذا يحدثُ إذا أعدنا تعريضَ الجزءِ المصفرِّ من الورقةِ لضوءِ الشمسِ لعدّةِ أيّامٍ مع الاستمرارِ في ريِّ النبات؟'
});
