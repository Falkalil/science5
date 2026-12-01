import * as __E from '../../engine/ui.js';
const { $, AR, Beaker, Particles, R, RoundedBoxGeometry, T, THREE, V3, ac, addNote, applyQuality, askQ, blackPlastic, blob, blobs, buildRoom, camTo, camera, canvasTex, carry, controls, ease, easeOut, fitPos, glassMaterial, initRenderer, isMobile, lab, lcdTex, lensPose, lenses, lin, makeDropper, makeMagnifier, makeMicroscope, moveTo, noise, objs, openMicro, placeBlob, quality, renderer, rnd, scene, sfx, shadowAll, startLab, steel, sun, tween, wait, waterMaterial, whitePaint } = __E;

// ===== تجربة: كيف تعملُ العضلات؟ — العلوم · الصف السادس · ص ١٢١ =====
function makeStrawTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f8fafb';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#14a89a';
    for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 18, h);
  });
}

function makePaperclip() {
  const g = new THREE.Group();
  const pts = [
    V3(-0.22, 0.0, 0),
    V3(-0.22, 2.2, 0),
    V3(0.0, 2.55, 0),
    V3(0.26, 2.2, 0),
    V3(0.26, 0.4, 0),
    V3(0.05, 0.15, 0),
    V3(-0.1, 0.45, 0),
    V3(-0.1, 1.85, 0)
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.085, 10, false), steel);
  g.add(mesh);
  shadowAll(g);
  return g;
}

function makeScissors() {
  const g = new THREE.Group();
  const b1 = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.12, 0.52, 1, 0.03), steel);
  b1.position.set(1.7, 0.18, 0.1);
  b1.rotation.y = 0.14;
  const b2 = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.12, 0.52, 1, 0.03), steel);
  b2.position.set(1.7, 0.08, -0.1);
  b2.rotation.y = -0.14;
  const hMat = new THREE.MeshStandardMaterial({ color: 0xc93b2b, roughness: 0.4 });
  const l1 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.15, 12, 24), hMat);
  l1.rotation.x = Math.PI / 2; l1.position.set(-1.6, 0.16, 0.68);
  const l2 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.15, 12, 24), hMat);
  l2.rotation.x = Math.PI / 2; l2.position.set(-1.6, 0.12, -0.68);
  g.add(b1, b2, l1, l2);
  g.position.set(-13, 0.15, 16);
  g.rotation.y = 0.35;
  shadowAll(g);
  scene.add(g);
  blob(g, 2.4, 0.35, true);
  return { group: g, b1, b2 };
}

function buildMuscleModel() {
  const matStraw = new THREE.MeshPhysicalMaterial({ map: makeStrawTex(), roughness: 0.35, clearcoat: 0.3 });

  // مجموعة النموذج الكامل
  const root = new THREE.Group();
  root.position.set(0, 2.2, 10);
  scene.add(root);

  // النصف الأيسر من ماصّة العصير (الثابت مع الكرة الكبيرة)
  const leftStraw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 9.2, 28), matStraw);
  leftStraw.rotation.z = Math.PI / 2;
  leftStraw.position.set(-4.6, 0, 0);
  root.add(leftStraw);

  // مفصل المنتصف (موضع الشقّ العرضي)
  const pivot = new THREE.Group();
  pivot.position.set(0, 0, 0);
  root.add(pivot);

  const rightStraw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 9.2, 28), matStraw);
  rightStraw.rotation.z = Math.PI / 2;
  rightStraw.position.set(4.6, 0, 0);
  pivot.add(rightStraw);

  // الشقّ العرضي الصغير في منتصف الماصّة (يظهر بعد القصّ)
  const notch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.36, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e2528, roughness: 0.9 })
  );
  notch.rotation.z = Math.PI / 2;
  notch.position.set(0, 0.12, 0);
  notch.visible = false;
  root.add(notch);

  // معجون الأطفال: قطعة كبيرة وقطعة أصغر حجمًا (موضوعة بدايةً على الطاولة)
  const bigClay = new THREE.Mesh(
    new THREE.SphereGeometry(2.05, 32, 24),
    new THREE.MeshStandardMaterial({ color: 0xe07b39, roughness: 0.85 })
  );
  bigClay.scale.set(1.05, 0.95, 1.0);
  bigClay.position.set(-3.2, 2.0, 17);

  const smallClay = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 32, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.85 })
  );
  smallClay.scale.set(1.05, 0.95, 1.0);
  smallClay.position.set(2.5, 1.25, 17);

  shadowAll(bigClay);
  shadowAll(smallClay);
  scene.add(bigClay, smallClay);
  blob(bigClay, 2.2, 0.45, true);
  blob(smallClay, 1.5, 0.4, true);

  // مشبكا الورق (موضوعان بدايةً على الطاولة)
  const clipBig = makePaperclip();
  clipBig.position.set(8.5, 0.25, 16.5);
  clipBig.rotation.x = Math.PI / 2;
  scene.add(clipBig);

  const clipSmall = makePaperclip();
  clipSmall.position.set(10.5, 0.25, 16.5);
  clipSmall.rotation.x = Math.PI / 2;
  scene.add(clipSmall);

  // بكرة الخيط على الطاولة
  const spool = new THREE.Group();
  const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.2, 24), new THREE.MeshStandardMaterial({ color: 0xcf3830, roughness: 0.7 }));
  const flange1 = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0xb88b5a, roughness: 0.6 }));
  flange1.position.y = 1.1;
  const flange2 = flange1.clone(); flange2.position.y = -1.1;
  spool.add(spoolCore, flange1, flange2);
  spool.position.set(14.5, 1.22, 14);
  shadowAll(spool);
  scene.add(spool);
  blob(spool, 1.6, 0.4, false);

  // الخيط الديناميكي (الجزء الأول بين المشبكين، والجزء الثاني المسحوب للخارج)
  const strMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.65 });
  const strSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 12), strMat);
  const strSeg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 12), strMat);
  const pullHandle = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.45 }));
  strSeg1.visible = false;
  strSeg2.visible = false;
  pullHandle.visible = false;
  scene.add(strSeg1, strSeg2, pullHandle);

  // دعامة سفلية صغيرة تثبّت الطرف الأيسر للماصّة
  const cradle = new THREE.Mesh(new RoundedBoxGeometry(2.2, 2.0, 2.4, 2, 0.15), new THREE.MeshStandardMaterial({ color: 0x3b444b, roughness: 0.6 }));
  cradle.position.set(-4.6, 1.0, 10);
  shadowAll(cradle);
  scene.add(cradle);

  shadowAll(root);
  blob(root, 7.5, 0.4, false);

  objs.root = root;
  objs.pivot = pivot;
  objs.notch = notch;
  objs.bigClay = bigClay;
  objs.smallClay = smallClay;
  objs.clipBig = clipBig;
  objs.clipSmall = clipSmall;
  objs.spool = spool;
  objs.strSeg1 = strSeg1;
  objs.strSeg2 = strSeg2;
  objs.pullHandle = pullHandle;
}

function alignCylinderBetween(mesh, a, b) {
  const dir = b.clone().sub(a);
  const len = dir.length();
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.scale.set(1, Math.max(len, 0.01), 1);
  mesh.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize());
}

function setStrawFlex(k, showThroughBig = true) {
  // k = 0 (مستقيمة) -> k = 1 (منثنية للأعلى عند الشقّ)
  const angle = k * 1.12;
  objs.pivot.rotation.z = angle;

  // حساب موقعي عيني المشبكين في الإحداثيات العالمية
  objs.root.updateMatrixWorld(true);
  const pSmall = objs.pivot.localToWorld(V3(9.2, 3.1, 0));
  const pBig = objs.root.localToWorld(V3(-9.2, 3.9, 0));

  if (objs.strSeg1.visible) {
    if (showThroughBig) {
      alignCylinderBetween(objs.strSeg1, pSmall, pBig);
      const restDist = 18.42;
      const curDist = pSmall.distanceTo(pBig);
      const pulledExtra = Math.max(0, restDist - curDist);
      const pPull = pBig.clone().add(V3(-4.2 - pulledExtra, -0.4, 0));
      alignCylinderBetween(objs.strSeg2, pBig, pPull);
      objs.pullHandle.position.copy(pPull);
    } else {
      // قبل تمرير الخيط في المشبك الكبير: يتدلّى من المشبك الصغير فقط
      const pLoose = pSmall.clone().add(V3(-6.5, -2.2, 1.5));
      alignCylinderBetween(objs.strSeg1, pSmall, pLoose);
      objs.pullHandle.position.copy(pLoose);
    }
  }
}

startLab({
  short: 'كيف تعمل العضلات؟',
  title: 'كيف تعملُ العضلات؟',
  page: 121,
  materials: ['ماصّة عصير', 'مقص', 'معجون أطفال', 'مشابك ورق', 'خيط'],
  safety: 'أحذرُ عندَ استخدامِ المقصِّ لعملِ الشقِّ العرضيِّ في منتصفِ ماصّةِ العصير.',
  hyp: {
    lead: 'أتوقّع: كيف تساعدُني العضلاتُ على الحركة؟ ماذا يحدثُ عندما تنقبضُ عضلةٌ مرتبطةٌ مع عظم؟ أكتبُ توقّعي.',
    q: 'عندما تنقبضُ عضلةٌ مرتبطةٌ مع عظم فإنّها …',
    opts: [
      { k: 'a', t: 'تقصُرُ وتسحبُ العظمَ فيتحرّكُ المفصل' },
      { k: 'b', t: 'تطولُ وتدفعُ العظمَ بعيدًا عنها' }
    ],
    good: 'a'
  },
  overview: [[0, 26, 50], [0, 5, 10]],
  build() {
    objs.scissors = makeScissors();
    buildMuscleModel();
  },
  steps: [
    {
      title: 'أعملُ نموذجًا: أعملُ شقًّا عرضيًّا في ماصّةِ العصير',
      text: 'أعملُ نموذجًا: أعملُ شقًّا عرضيًّا صغيرًا في منتصفِ ماصّةِ العصير، بحيث يسهلُ ثنيُها في اتّجاهٍ واحد.',
      tip: 'أحذرُ عندَ استخدامِ المقصّ.',
      hint: 'المقصّ',
      cam: [[0, 18, 34], [0, 3, 10]],
      target: () => objs.scissors.group,
      async run() {
        await carry(objs.scissors.group, [0, 3.2, 11.2], [0, -Math.PI / 2, 0], { h: 4, ms: 900 });
        sfx('click');
        await tween(350, (t) => {
          const a = 0.25 * Math.sin(t * Math.PI);
          objs.scissors.b1.rotation.y = 0.14 + a;
          objs.scissors.b2.rotation.y = -0.14 - a;
        });
        objs.notch.visible = true;
        // اختبار ثني سريع للماصّة
        await tween(600, (t) => { objs.pivot.rotation.z = 0.35 * Math.sin(t * Math.PI); });
        objs.pivot.rotation.z = 0;
        await carry(objs.scissors.group, [-13, 0.15, 16], [0, 0.35, 0], { h: 4, ms: 750 });
        addNote('١. عمل الشقّ في الماصّة', 'أُحدث شقّ عرضي صغير في منتصف ماصّة العصير لتمثيل المفصل وتسهيل ثنيها في اتّجاه واحد.');
      }
    },
    {
      title: 'أثبّتُ قطعتَي المعجونِ على طرفَي الماصّة',
      text: 'أثبّتُ قطعةَ معجونٍ كبيرةً على أحدِ طرفَي الماصّة، وقطعةً أخرى أصغرَ حجمًا على الطرفِ الآخر.',
      hint: 'معجونِ الأطفال',
      cam: [[0, 20, 38], [0, 3, 11]],
      target: () => objs.bigClay,
      async run() {
        await carry(objs.bigClay, [-9.2, 2.2, 10], [0, 0, 0], { h: 5, ms: 900 });
        sfx('tap');
        // إلحاق الكرة الكبيرة بالجذر
        objs.root.attach(objs.bigClay);

        await carry(objs.smallClay, [9.2, 2.2, 10], [0, 0, 0], { h: 5, ms: 900 });
        sfx('tap');
        // إلحاق الكرة الصغيرة بالطرف المتحرّك
        objs.pivot.attach(objs.smallClay);
        addNote('٢. تثبيت المعجون', 'ثُبّتت قطعة معجون كبيرة على أحد طرفَي الماصّة، وقطعة أصغر حجمًا على الطرف الآخر.');
      }
    },
    {
      title: 'أغرسُ مشابكَ الورقِ وأربطُ الخيطَ بالقطعةِ الصغيرة',
      text: 'أغرسُ مشابكَ ورقٍ في كلِّ قطعةٍ وبشكلٍ عموديٍّ كما في الصورة، وأربطُ خيطًا في المشبكِ الورقيِّ المثبّتِ في القطعةِ الصغيرة.',
      hint: 'مشابكِ الورق',
      cam: [[1, 20, 36], [1, 4, 10]],
      target: () => objs.clipBig,
      async run() {
        await carry(objs.clipBig, [-9.2, 4.1, 10], [0, 0, 0], { h: 5, ms: 850 });
        sfx('tap');
        await moveTo(objs.clipBig, [-9.2, 3.6, 10], 300, [0, 0, 0]);
        objs.root.attach(objs.clipBig);

        await carry(objs.clipSmall, [9.2, 3.4, 10], [0, 0, 0], { h: 5, ms: 850 });
        sfx('tap');
        await moveTo(objs.clipSmall, [9.2, 2.9, 10], 300, [0, 0, 0]);
        objs.pivot.attach(objs.clipSmall);

        // ربط الخيط بالمشبك الصغير
        sfx('click');
        objs.strSeg1.visible = true;
        objs.pullHandle.visible = true;
        setStrawFlex(0, false);
        await wait(600);
        addNote('٣. مشابك الورق والخيط', 'غُرست مشابك الورق عموديًّا في قطعتَي المعجون، ورُبط الخيط بالمشبك المثبّت في القطعة الصغيرة.');
      }
    },
    {
      title: 'أسحبُ الخيطَ ليمرَّ عبرَ مشبكِ الكرةِ الكبيرة',
      text: 'أسحبُ الخيطَ ليمرَّ من خلالِ مشبكِ الورقِ المغروسِ في الكرةِ الكبيرة.',
      hint: 'الخيط',
      cam: [[-1, 19, 36], [-1, 5, 10]],
      target: () => objs.pullHandle,
      async run() {
        sfx('tap');
        objs.root.updateMatrixWorld(true);
        const pSmall = objs.pivot.localToWorld(V3(9.2, 3.1, 0));
        const pBig = objs.root.localToWorld(V3(-9.2, 3.9, 0));
        const pStart = pSmall.clone().add(V3(-6.5, -2.2, 1.5));
        await tween(900, (t) => {
          const cur = pStart.clone().lerp(pBig, t);
          alignCylinderBetween(objs.strSeg1, pSmall, cur);
          objs.pullHandle.position.copy(cur);
          objs.strSeg2.visible = false;
        });
        sfx('click');
        objs.strSeg2.visible = true;
        await tween(700, (t) => {
          const pOut = pBig.clone().add(V3(-4.2 * t, -0.4 * t, 0));
          alignCylinderBetween(objs.strSeg1, pSmall, pBig);
          alignCylinderBetween(objs.strSeg2, pBig, pOut);
          objs.pullHandle.position.copy(pOut);
        });
        addNote('٤. تمرير الخيط', 'مُرّر الخيط من خلال مشبك الورق المغروس في الكرة الكبيرة ليصبح النموذج جاهزًا للتجربة.');
      }
    },
    {
      title: 'أجرّب: أسحبُ الخيطَ وألاحظُ حركةَ النموذج',
      text: 'أجرّب: أسحبُ الخيطَ لأمثّلَ كيف تعملُ العضلة، وماذا يحدثُ عندما تنقبض، وماذا يحدثُ عندما تعودُ إلى وضعِها الأصليّ؟',
      hint: 'طرفِ الخيطِ لسحبِه',
      cam: [[-1, 19, 36], [0, 6, 10]],
      target: () => objs.pullHandle,
      async run() {
        // سحب الخيط (انقباض)
        sfx('tap');
        await tween(1300, (t) => setStrawFlex(t, true));
        await wait(700);
        // إرخاء الخيط (انبساط والعودة للوضع الأصلي)
        await tween(1200, (t) => setStrawFlex(1 - t, true));
        await wait(450);
        // سحبة ثانية واضحة للتأكيد
        sfx('tap');
        await tween(1100, (t) => setStrawFlex(t, true));
        await wait(600);
        await tween(1100, (t) => setStrawFlex(1 - t, true));
        addNote('٥. تجربة السحب والإرخاء', 'عند سحب الخيط (انقباض العضلة) يقصر الخيط ويسحب الماصّة فتنثني عند الشقّ، وعند إرخائه (الانبساط) تعود الماصّة إلى وضعها الأصليّ.');
      },
      q: [
        {
          p: 'أيُّ أجزاءِ النموذجِ يمثّلُ العظام، وأيُّها يمثّلُ العضلات؟',
          o: [
            'الماصّةُ تمثّلُ العظام، والخيطُ يمثّلُ العضلة (والمشابكُ تمثّلُ الأوتار).',
            'الخيطُ يمثّلُ العظام، والماصّةُ تمثّلُ العضلة.',
            'المعجونُ يمثّلُ العضلات، والماصّةُ تمثّلُ الأوتار.'
          ],
          a: 0,
          ex: 'الماصّةُ تمثّلُ العظام، والخيطُ يمثّلُ العضلة (والمشابكُ تمثّلُ الأوتار).'
        },
        {
          p: 'أستنتج: أيُّ عضلاتِ الجسمِ تشبهُ هذا النموذج؟ أوضّحُ ذلك.',
          o: [
            'عضلاتُ الذراعِ أو الرِّجل؛ فعندما تنقبضُ العضلةُ تقصرُ وتسحبُ العظمَ فينثني المفصل، وعندما تنبسطُ يعودُ.',
            'عضلةُ القلبِ فقط لأنّها لا ترتبطُ بعظام.',
            'العضلاتُ الملساءُ في المعدةِ والأمعاء.'
          ],
          a: 0,
          ex: 'عضلاتُ الذراعِ أو الرِّجل؛ فعندما تنقبضُ العضلةُ تقصرُ وتسحبُ العظمَ فينثني المفصل، وعندما تنبسطُ يعودُ.'
        },
        {
          p: 'كيف تعملُ العضلات؟ وماذا يحدثُ عندما تنقبضُ العضلاتُ وعندما تنبسط؟',
          o: [
            'العضلاتُ تسحبُ ولا تدفع؛ عندَ الانقباضِ تقصرُ وتسحبُ العظم، وعندَ الانبساطِ ترتخي فتعيدُه عضلةٌ مقابلة.',
            'العضلاتُ تدفعُ العظامَ عندَ الانقباضِ وتسحبُها عندَ الانبساط.',
            'العضلاتُ لا تغيّرُ طولَها أثناءَ الحركة.'
          ],
          a: 0,
          ex: 'العضلاتُ تسحبُ ولا تدفع؛ عندَ الانقباضِ تقصرُ وتسحبُ العظم، وعندَ الانبساطِ ترتخي فتعيدُه عضلةٌ مقابلة.'
        }
      ]
    }
  ],
  concl:
    '<p><b>أيُّ أجزاءِ النموذجِ يمثّلُ العظام، وأيُّها يمثّلُ العضلات؟</b><br>الماصّةُ تمثّلُ العظام، والخيطُ يمثّلُ العضلة (والمشابكُ تمثّلُ الأوتار).</p>' +
    '<p><b>أستنتج: أيُّ عضلاتِ الجسمِ تشبهُ هذا النموذج؟ أوضّحُ ذلك.</b><br>عضلاتُ الذراعِ أو الرِّجل؛ فعندما تنقبضُ العضلةُ تقصرُ وتسحبُ العظمَ فينثني المفصل، وعندما تنبسطُ يعودُ.</p>' +
    '<p><b>كيف تعملُ العضلات؟ وماذا يحدثُ عندما تنقبضُ العضلاتُ وعندما تنبسط؟</b><br>العضلاتُ تسحبُ ولا تدفع؛ عندَ الانقباضِ تقصرُ وتسحبُ العظم، وعندَ الانبساطِ ترتخي فتعيدُه عضلةٌ مقابلة.</p>',
  more: 'ماذا يحدثُ إذا لم أعملْ شقًّا في الماصّة؟ أكتبُ توقّعًا، وأخطّطُ تجربةً لاختبارِ ذلك.'
});


