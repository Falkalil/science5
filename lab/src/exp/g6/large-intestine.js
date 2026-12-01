import * as __E from '../../engine/ui.js';
const { $, AR, Beaker, Particles, R, RoundedBoxGeometry, T, THREE, V3, ac, addNote, applyQuality, askQ, blackPlastic, blob, blobs, buildRoom, camTo, camera, canvasTex, carry, controls, ease, easeOut, fitPos, glassMaterial, initRenderer, isMobile, lab, lcdTex, lensPose, lenses, lin, makeDropper, makeMagnifier, makeMicroscope, moveTo, noise, objs, openMicro, placeBlob, quality, renderer, rnd, scene, sfx, shadowAll, startLab, steel, sun, tween, wait, waterMaterial, whitePaint } = __E;

// ===== تجربة: كيف تساعدُ الأمعاءُ الغليظةُ على عمليةِ الهضم؟ — العلوم · الصف السادس · ص ١٠٩ =====
const PAPERS = [
  { key: 'fiber', name: 'مناشف ورقية من الألياف', short: 'مناشف ألياف', x: -12.5, col: '#f7f3e8', wetCol: '#d9d2bf', rough: 0.96, absorb: 16, dots: true },
  { key: 'regular', name: 'مناشف ورقية عادية', short: 'مناشف عادية', x: -6.5, col: '#ffffff', wetCol: '#dfe4e8', rough: 0.9, absorb: 11, dots: true },
  { key: 'print', name: 'ورق طباعة خاص بالحاسوب', short: 'ورق طباعة', x: 6.5, col: '#fcfdff', wetCol: '#e4eaf0', rough: 0.55, absorb: 4, dots: false },
  { key: 'cover', name: 'ورق تجليد', short: 'ورق تجليد', x: 12.5, col: '#4a8ec2', wetCol: '#3f7fb0', rough: 0.16, absorb: 1, dots: false }
];

function makeGraduatedCylinder() {
  const g = new THREE.Group();
  const r = 1.65, h = 15.5, rin = 1.48, baseH = 0.55;

  // قاعدة سداسية زجاجية
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 3.0, baseH, 6),
    glassMaterial(0xdaf0ee, 0.22)
  );
  base.position.y = baseH / 2;
  g.add(base);

  // جسم المخبار الزجاجي
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h, 48, 1, true),
    glassMaterial(0xeef8f7, 0.12)
  );
  body.position.y = baseH + h / 2;
  body.renderOrder = 6;
  g.add(body);

  // فوهة علوية
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 12, 48), glassMaterial(0xffffff, 0.25));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = baseH + h;
  g.add(rim);

  // تدريج المخبار (0 - 100 مل)
  const scaleTex = canvasTex(512, 1024, (c, w, hh) => {
    c.clearRect(0, 0, w, hh);
    c.strokeStyle = '#ffffff';
    c.fillStyle = '#ffffff';
    for (let ml = 5; ml <= 100; ml += 5) {
      const py = (1 - (ml / 100) * 0.88 - 0.05) * hh;
      const major = ml % 10 === 0;
      c.lineWidth = major ? 6 : 3;
      c.beginPath();
      c.moveTo(w * 0.34, py);
      c.lineTo(w * (major ? 0.58 : 0.48), py);
      c.stroke();
      if (major) {
        c.font = 'bold 42px sans-serif';
        c.textAlign = 'left';
        c.fillText(String(ml), w * 0.62, py + 14);
      }
    }
    c.font = 'bold 40px sans-serif';
    c.fillText('100 ml', w * 0.34, hh * 0.06);
  });
  const gradMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(r + 0.02, r + 0.02, h, 48, 1, true, -0.7, 1.4),
    new THREE.MeshStandardMaterial({ map: scaleTex, transparent: true, roughness: 0.4, depthWrite: false })
  );
  gradMesh.position.y = baseH + h / 2;
  gradMesh.renderOrder = 7;
  g.add(gradMesh);

  // الماء داخل المخبار
  const wGeo = new THREE.CylinderGeometry(rin, rin, 1, 48);
  wGeo.translate(0, 0.5, 0);
  const wMat = waterMaterial();
  wMat.color.setHex(0xb8e6ff);
  const liquid = new THREE.Mesh(wGeo, wMat);
  liquid.position.y = baseH + 0.05;
  liquid.visible = false;
  liquid.renderOrder = 3;
  g.add(liquid);

  // لوحة قراءة رقمية جانبية توضّح مستوى الماء بدقة
  const readScreen = lcdTex(['#0d2624', '#081a18'], '#6fffe8');
  readScreen.write('0 ml', 'المستوى');
  const readBoard = new THREE.Group();
  const readFrame = new THREE.Mesh(new RoundedBoxGeometry(5.6, 2.5, 0.3, 2, 0.08), blackPlastic);
  const readFace = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.0), new THREE.MeshBasicMaterial({ map: readScreen }));
  readFace.position.z = 0.16;
  readBoard.add(readFrame, readFace);
  readBoard.position.set(0, 1.4, 3.6);
  readBoard.rotation.x = -0.45;
  g.add(readBoard);

  const cyl = {
    group: g,
    ml: 0,
    setMl(ml) {
      this.ml = Math.max(0, Math.min(100, ml));
      const fillH = (this.ml / 100) * (h * 0.88);
      liquid.visible = fillH > 0.04;
      liquid.scale.y = Math.max(fillH, 0.001);
      readScreen.write(`${Math.round(this.ml)} ml`, 'المستوى');
    }
  };

  g.position.set(0, 0, 9);
  shadowAll(g);
  scene.add(g);
  blob(g, 3.2, 0.5, false);
  return cyl;
}

function makeScissors() {
  const g = new THREE.Group();
  const blade1 = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.12, 0.55, 1, 0.03), steel);
  blade1.position.set(1.8, 0.18, 0.12);
  blade1.rotation.y = 0.12;
  const blade2 = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.12, 0.55, 1, 0.03), steel);
  blade2.position.set(1.8, 0.08, -0.12);
  blade2.rotation.y = -0.12;
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.35, 14), steel);
  pivot.position.set(-0.2, 0.14, 0);

  const hMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 });
  const loop1 = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.16, 12, 28), hMat);
  loop1.rotation.x = Math.PI / 2;
  loop1.position.set(-1.7, 0.18, 0.72);
  const loop2 = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.16, 12, 28), hMat);
  loop2.rotation.x = Math.PI / 2;
  loop2.position.set(-1.7, 0.12, -0.72);

  g.add(blade1, blade2, pivot, loop1, loop2);
  g.position.set(-16.5, 0.15, 16);
  g.rotation.y = 0.3;
  shadowAll(g);
  scene.add(g);
  blob(g, 2.5, 0.35, true);
  return { group: g, blade1, blade2 };
}

function makeStopwatch() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.4, 0.9, 36), blackPlastic);
  body.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.16, 14, 36), steel);
  rim.position.z = 0.42;
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 16), steel);
  btn.position.set(0, 2.65, 0);

  const scr = lcdTex(['#c7d4c0', '#b2c2aa'], '#16241a');
  scr.write('00:00', 'ساعة إيقاف');
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.95, 36), new THREE.MeshBasicMaterial({ map: scr }));
  face.position.z = 0.46;

  g.add(body, rim, btn, face);
  g.position.set(9.5, 2.3, 4.5);
  g.rotation.y = -0.35;
  shadowAll(g);
  scene.add(g);
  blob(g, 2.3, 0.4, false);
  return { group: g, scr };
}

function makePaperItems() {
  objs.papers = [];
  for (const cfg of PAPERS) {
    const tex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = cfg.col;
      c.fillRect(0, 0, w, h);
      if (cfg.dots) noise(c, w, h, 3500, '#c2baa8', 0.12, 0.35, 2, 4);
    });
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: cfg.rough, side: THREE.DoubleSide });

    // الورقة قبل التقطيع
    const sheet = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.08, 5.4, 1, 0.02), mat);
    sheet.position.set(cfg.x, 0.06, 15.5);
    shadowAll(sheet);
    scene.add(sheet);

    // شريط الورق المثني بعد التقطيع (يدخل داخل المخبار المدرّج)
    const strip = new THREE.Group();
    const sMat = mat.clone();
    const fold1 = new THREE.Mesh(new RoundedBoxGeometry(1.35, 9.2, 0.14, 1, 0.03), sMat);
    fold1.position.set(-0.22, 4.6, 0);
    fold1.rotation.y = 0.25;
    const fold2 = new THREE.Mesh(new RoundedBoxGeometry(1.35, 9.2, 0.14, 1, 0.03), sMat);
    fold2.position.set(0.22, 4.6, 0);
    fold2.rotation.y = -0.25;
    strip.add(fold1, fold2);
    strip.position.set(cfg.x, 0.12, 15.5);
    strip.rotation.x = Math.PI / 2;
    strip.visible = false;
    shadowAll(strip);
    scene.add(strip);

    // بطاقة اسم نوع الورق
    const lblTex = canvasTex(256, 76, (c, w, h) => {
      c.fillStyle = '#f5f3ec'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#14a89a'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#103733'; c.font = 'bold 30px Tajawal, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cfg.short, w / 2, h / 2);
    });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.3), new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.7 }));
    lbl.position.set(cfg.x, 0.7, 19.2);
    lbl.rotation.x = -0.45;
    scene.add(lbl);

    objs.papers.push({ ...cfg, sheet, strip, sMat });
  }
}

async function testPaperStrip(p, index) {
  // حمل الشريط وإدخاله بحيث ينغمر نصفه في الماء
  await carry(p.strip, [0, 18.2, 9], [0, 0, 0], { h: 4, ms: 900 });
  await moveTo(p.strip, [0, 4.2, 9], 700, [0, 0, 0]);
  sfx('drip');

  // تشغيل ساعة الإيقاف لمدة دقيقة واحدة
  $('#ff').classList.add('on');
  const startMl = 50;
  const endMl = startMl - p.absorb;
  const cDry = new THREE.Color(p.col);
  const cWet = new THREE.Color(p.wetCol);

  await tween(index === 0 ? 2200 : 1400, (t) => {
    const sec = Math.round(t * 60);
    const mm = sec === 60 ? '01' : '00';
    const ss = String(sec % 60).padStart(2, '0');
    objs.stopwatch.scr.write(`${mm}:${ss}`, 'دقيقة واحدة');
    $('#ffBar').style.width = (t * 100) + '%';
    $('#ffTime').textContent = `${AR(sec)} ث`;
    objs.cyl.setMl(startMl - p.absorb * t);
    p.sMat.color.lerpColors(cDry, cWet, t);
  });
  sfx('beep');
  $('#ff').classList.remove('on');

  if (index > 0) {
    // إخراج الشريط وإعادته إلى مكانه
    await moveTo(p.strip, [0, 18.2, 9], 650, [0, 0, 0]);
    await carry(p.strip, [p.x, 0.25, 15.5], [Math.PI / 2, 0, 0], { h: 4, ms: 800 });
  }
  return endMl;
}

async function refillCylinderTo50() {
  const need = 50 - objs.cyl.ml;
  if (need <= 0.5) return;
  const curWater = objs._waterObj.ml;
  await carry(objs.water, [3.5, 17.5, 9], [0, 0, 0.72], { h: 4, ms: 750 });
  sfx('pour', 0.65);
  const startCyl = objs.cyl.ml;
  await tween(600, (t) => {
    objs.cyl.setMl(startCyl + need * t);
    objs._waterObj.setMl(Math.max(40, curWater - need * t));
  });
  await carry(objs.water, [-16, 0, 7.5], [0, 0, 0], { h: 4, ms: 700 });
}

startLab({
  short: 'الأمعاء الغليظة',
  title: 'كيف تساعدُ الأمعاءُ الغليظةُ على عمليةِ الهضم؟',
  page: 109,
  materials: [
    'مقص',
    'مناشف ورقية من الألياف',
    'مناشف ورقية عادية',
    'ورق تجليد',
    'ورق طباعة خاص بالحاسوب',
    'مخبار مدرّج',
    'ماء',
    'ساعة إيقاف'
  ],
  safety: 'أحذرُ عندَ استخدامِ المقصِّ لتقطيعِ الأوراق، وأحافظُ على نظافةِ طاولةِ المختبر.',
  hyp: {
    lead: 'أتوقّع: إذا استخدمتُ الورقَ لعملِ نموذجٍ يبيّنُ كيف تقومُ الأمعاءُ الغليظةُ بامتصاصِ الماء، فأيُّ أنواعِ الورقِ أختارُ ليقومَ بامتصاصِ ماءٍ أكثر؟ كيف يمكنُ تمثيلُ نموذجٍ للأمعاءِ الغليظة؟ أكتبُ توقّعي.',
    q: 'أختارُ … ليقومَ بامتصاصِ ماءٍ أكثرَ لتمثيلِ الأمعاءِ الغليظة',
    opts: [
      { k: 'a', t: 'المناشفَ الورقيةَ من الألياف' },
      { k: 'b', t: 'ورقَ التجليدِ أو ورقَ الطباعة' }
    ],
    good: 'a'
  },
  overview: [[0, 32, 58], [0, 6, 11]],
  build() {
    objs.cyl = makeGraduatedCylinder();
    objs.scissors = makeScissors();
    objs.stopwatch = makeStopwatch();
    makePaperItems();

    const water = new Beaker({ r: 3.1, h: 8.6, max: 250 });
    water.group.position.set(-16, 0, 7.5);
    water.setMl(220);
    scene.add(water.group);
    blob(water.group, 3.5, 0.45, true);
    objs.water = water.group;
    objs._waterObj = water;
  },
  steps: [
    {
      title: 'أقطعُ أنواعَ الورقِ إلى أشرطةٍ وأثنيها',
      text: '⚠️ أحذر. أقطعُ كلَّ نوعٍ من الورقِ إلى أشرطةٍ بالحجمِ نفسِه، ثم أثني هذه الأشرطةَ بحيث يمكنُ إدخالُها في المخبارِ المدرّج.',
      tip: 'أحذرُ عندَ استخدامِ المقصِّ لتقطيعِ الورق.',
      hint: 'المقصّ',
      cam: [[0, 26, 44], [0, 3, 15]],
      target: () => objs.scissors.group,
      async run() {
        for (const p of objs.papers) {
          await carry(objs.scissors.group, [p.x - 1.5, 1.2, 15.5], [0, 0, 0], { h: 3, ms: 550 });
          sfx('click');
          await tween(260, (t) => {
            const a = 0.25 * Math.sin(t * Math.PI);
            objs.scissors.blade1.rotation.y = 0.12 + a;
            objs.scissors.blade2.rotation.y = -0.12 - a;
          });
          p.sheet.visible = false;
          p.strip.visible = true;
        }
        await carry(objs.scissors.group, [-16.5, 0.15, 16], [0, 0.3, 0], { h: 3, ms: 650 });
        addNote('١. تجهيز الأشرطة الورقية', 'قُطّعت الأنواع الأربعة من الورق إلى أشرطة متساوية الحجم وثُنيت لتناسب المخبار المدرّج.');
      }
    },
    {
      title: 'أملأُ المخبارَ المدرّجَ إلى منتصفِه بالماء',
      text: 'أملأُ المخبارَ المدرّجَ إلى منتصفِه بالماء، وأدوّنُ في الجدولِ الرقمَ الذي يشيرُ إلى مستوى الماءِ فيه.',
      hint: 'كأسِ الماء',
      cam: [[-3, 21, 36], [-2, 8, 9]],
      target: () => objs.water,
      async run() {
        await carry(objs.water, [3.6, 17.5, 9], [0, 0, 0.72], { h: 5, ms: 1000 });
        sfx('pour', 1.1);
        await tween(1000, (t) => {
          objs.cyl.setMl(50 * t);
          objs._waterObj.setMl(220 - 50 * t);
        });
        await carry(objs.water, [-16, 0, 7.5], [0, 0, 0], { h: 5, ms: 850 });
        addNote('٢. مستوى الماء الابتدائي', 'مُلئ المخبار المدرّج إلى منتصفه: ٥٠ مل.');
      }
    },
    {
      title: 'أُدخلُ شريطَ الورقِ في المخبارِ مدّةَ دقيقة',
      text: 'أُدخلُ أحدَ أشرطةِ الورقِ إلى المخبارِ المدرّج، بحيث ينغمرُ نصفُه في الماء، وأتركُه فيه مدّةَ دقيقة.',
      hint: 'شريطِ المناشفِ الورقيةِ من الألياف',
      cam: [[2, 20, 34], [1, 8, 9]],
      target: () => objs.papers[0].strip,
      async run() {
        await testPaperStrip(objs.papers[0], 0);
        addNote('٣. غمر مناشف الألياف (دقيقة واحدة)', 'انغمر نصف الشريط في ٥٠ مل ماء مدّة دقيقة كاملة.');
      }
    },
    {
      title: 'أُخرجُ الشريطَ وأحسبُ الامتصاصَ وأكرّرُ للأنواعِ الأخرى',
      text: 'بعدَ مرورِ الدقيقة، أُخرجُ شريطَ الورقِ من الماء، وأسجّلُ المستوى النهائيَّ للماءِ في المخبار، وأحسبُ كميةَ الماءِ التي تمَّ امتصاصُها، ثم أكرّرُ التجربةَ مع كلِّ نوعٍ من الورق.',
      hint: 'شريطِ الورقِ داخلَ المخبار',
      cam: [[1, 22, 38], [0, 8, 10]],
      target: () => objs.papers[0].strip,
      async run() {
        // إخراج الشريط الأول وتسجيله
        const p0 = objs.papers[0];
        await moveTo(p0.strip, [0, 18.2, 9], 700, [0, 0, 0]);
        await carry(p0.strip, [p0.x, 0.25, 15.5], [Math.PI / 2, 0, 0], { h: 4, ms: 850 });
        addNote('مناشف ورقية من الألياف', 'المستوى الابتدائي: ٥٠ مل ← النهائي: ٣٤ مل ← الماء الممتصّ: ١٦ مل.');

        // تكرار التجربة مع الأنواع الثلاثة المتبقية
        for (let i = 1; i < objs.papers.length; i++) {
          await refillCylinderTo50();
          const p = objs.papers[i];
          const endMl = await testPaperStrip(p, i);
          addNote(p.name, `المستوى الابتدائي: ٥٠ مل ← النهائي: ${AR(endMl)} مل ← الماء الممتصّ: ${AR(p.absorb)} مل.`);
        }
        objs.stopwatch.scr.write('00:00', 'انتهى القياس');
      },
      q: [{
        p: 'أستنتج: أيُّ أنواعِ الورقِ امتصَّ أكبرَ كميةٍ من الماء؟ أفسّرُ سببَ ذلك حسبَ اعتقادي. ما الخصائصُ التي يشتركُ فيها الورقُ مع الأمعاءِ الغليظة؟',
        o: [
          'غالبًا المناشفُ الورقيةُ من الألياف؛ لأنّ سطحَها كبيرٌ ومليءٌ بالفراغاتِ والألياف، كما أنّ جدرانَ الأمعاءِ الغليظةِ ذاتُ سطحٍ واسعٍ يمتصُّ الماء.',
          'ورقُ التجليد؛ لأنّ سطحَه أملسٌ وغيرُ مساميٍّ فيمنعُ نفاذَ الماء.',
          'ورقُ الطباعةِ الخاصّ بالحاسوب؛ لأنّه سميكٌ وصلبٌ جدًّا.'
        ],
        a: 0,
        ex: 'المناشفُ الورقيةُ من الأليافِ ذاتُ سطحٍ كبيرٍ ومليءٍ بالفراغاتِ والألياف، وتشتركُ مع جدرانِ الأمعاءِ الغليظةِ في امتلاكِ سطحٍ واسعٍ يمتصُّ الماء.'
      }]
    }
  ],
  concl: '<p><b>أستنتج:</b> أيُّ أنواعِ الورقِ امتصَّ أكبرَ كميةٍ من الماء؟ أفسّرُ سببَ ذلك حسبَ اعتقادي. ما الخصائصُ التي يشتركُ فيها الورقُ مع الأمعاءِ الغليظة؟</p><p>غالبًا المناشفُ الورقيةُ من الألياف؛ لأنّ سطحَها كبيرٌ ومليءٌ بالفراغاتِ والألياف، كما أنّ جدرانَ الأمعاءِ الغليظةِ ذاتُ سطحٍ واسعٍ يمتصُّ الماء.</p>',
  more: 'ما العواملُ الأخرى التي تؤثّرُ في عمليةِ الهضمِ ويمكنُ اختبارُها؟ أصمّمُ تجربةً وأنفّذُها، ثم أشاركُ زملائي في النتائج.'
});


