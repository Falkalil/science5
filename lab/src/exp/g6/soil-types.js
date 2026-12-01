import * as __E from '../../engine/ui.js';
const { $, AR, Beaker, Particles, R, RoundedBoxGeometry, T, THREE, V3, ac, addNote, applyQuality, askQ, blackPlastic, blob, blobs, buildRoom, camTo, camera, canvasTex, carry, controls, ease, easeOut, fitPos, glassMaterial, initRenderer, isMobile, lab, lcdTex, lensPose, lenses, lin, makeDropper, makeMagnifier, makeMicroscope, moveTo, noise, objs, openMicro, placeBlob, quality, renderer, rnd, scene, sfx, shadowAll, startLab, steel, sun, tween, wait, waterMaterial, whitePaint } = __E;

// ===== تجربة: فيمَ تختلفُ أنواعُ التربةِ بعضُها عن بعض؟ — العلوم · الصف السادس · ص ١٦٧ =====
function makeSoilTex(baseHex, darkHex, lightHex, grainCount, minS, maxS, humusBits = false) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = baseHex;
    c.fillRect(0, 0, w, h);
    noise(c, w, h, grainCount, darkHex, 0.18, 0.65, minS, maxS);
    noise(c, w, h, grainCount, lightHex, 0.15, 0.55, minS, maxS);
    if (humusBits) {
      for (let i = 0; i < 65; i++) {
        c.fillStyle = i % 2 ? '#23160c' : '#5e4a2b';
        c.save();
        c.translate((i * 73) % w, (i * 97) % h);
        c.rotate(i * 0.4);
        c.fillRect(-8, -2, 16, 4);
        c.restore();
      }
    }
  });
}

const SOILS = [
  {
    key: 'sand', name: 'تربة رمليّة', x: -14,
    base: '#d8be85', dark: '#9e7f47', light: '#f4e3b8', n: 15000, minS: 2.2, maxS: 5.0, humus: false,
    // كمية الماء المتسرّب (من ٥٠ مل) كل دقيقة مدّة ٥ دقائق
    curve: [0, 22, 34, 39, 41, 42],
    colorChart: '#e2b659'
  },
  {
    key: 'loam', name: 'تربة دباليّة', x: 0,
    base: '#4a3524', dark: '#24170e', light: '#735741', n: 11000, minS: 1.5, maxS: 3.8, humus: true,
    curve: [0, 6, 14, 20, 24, 26],
    colorChart: '#4fe3c9'
  },
  {
    key: 'clay', name: 'تربة طينيّة', x: 14,
    base: '#9b5a39', dark: '#66341c', light: '#c07f5d', n: 4500, minS: 1.0, maxS: 2.2, humus: false,
    curve: [0, 1, 3, 6, 8, 10],
    colorChart: '#d96b43'
  }
];

function interpCurve(curve, minFloat) {
  const m = Math.max(0, Math.min(5, minFloat));
  const i = Math.floor(m);
  const f = m - i;
  if (i >= 5) return curve[5];
  return curve[i] + (curve[i + 1] - curve[i]) * f;
}

function makePencil() {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 7.6, 6),
    new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.45 })
  );
  shaft.position.y = 4.6;
  const woodTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.1, 6),
    new THREE.MeshStandardMaterial({ color: 0xe3c396, roughness: 0.7 })
  );
  woodTip.rotation.x = Math.PI;
  woodTip.position.y = 0.25;
  const lead = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 })
  );
  lead.rotation.x = Math.PI;
  lead.position.y = -0.22;
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.55, 16), steel);
  ferrule.position.y = 8.65;
  const eraser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.65, 16),
    new THREE.MeshStandardMaterial({ color: 0xe88ca5, roughness: 0.75 })
  );
  eraser.position.y = 9.2;
  g.add(shaft, woodTip, lead, ferrule, eraser);
  g.position.set(-21.5, 0.3, 15.5);
  g.rotation.z = Math.PI / 2;
  g.rotation.y = 0.25;
  shadowAll(g);
  scene.add(g);
  blob(g, 2.2, 0.3, true);
  return g;
}

function makeStopwatch() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.8, 36), blackPlastic);
  body.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.14, 14, 36), steel);
  rim.position.z = 0.38;
  const scr = lcdTex(['#c7d4c0', '#b2c2aa'], '#16241a');
  scr.write('00:00', '٥ دقائق');
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.78, 36), new THREE.MeshBasicMaterial({ map: scr }));
  face.position.z = 0.42;
  g.add(body, rim, face);
  g.position.set(24.5, 2.1, 8.5);
  g.rotation.y = -0.35;
  shadowAll(g);
  scene.add(g);
  blob(g, 2.0, 0.35, false);
  return { group: g, scr };
}

function makeChartBoard() {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 480;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const draw = (minuteLimit) => {
    const x = c.getContext('2d');
    x.fillStyle = '#0f1f24';
    x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = '#36c7b4';
    x.lineWidth = 4;
    x.strokeRect(6, 6, c.width - 12, c.height - 12);

    x.fillStyle = '#e8f7f5';
    x.font = 'bold 28px Tajawal, sans-serif';
    x.textAlign = 'center';
    x.fillText('الرسم البياني: كمية الماء المتسرّب (مل) كل دقيقة', c.width / 2, 46);

    const ox = 86, oy = 395, gw = 610, gh = 280;
    x.strokeStyle = 'rgba(255,255,255,0.35)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(ox, oy - gh); x.lineTo(ox, oy); x.lineTo(ox + gw, oy);
    x.stroke();

    // خطوط الشبكة الرأسية والأفقية
    x.font = 'bold 20px sans-serif';
    for (let ml = 0; ml <= 50; ml += 10) {
      const py = oy - (ml / 50) * gh;
      x.strokeStyle = 'rgba(255,255,255,0.12)';
      x.beginPath(); x.moveTo(ox, py); x.lineTo(ox + gw, py); x.stroke();
      x.fillStyle = '#bfe8e2'; x.textAlign = 'right';
      x.fillText(String(ml), ox - 12, py + 7);
    }
    for (let m = 0; m <= 5; m++) {
      const px = ox + (m / 5) * gw;
      x.fillStyle = '#bfe8e2'; x.textAlign = 'center';
      x.fillText(`${m} د`, px, oy + 28);
    }

    // رسم المنحنيات الثلاثة
    for (const s of SOILS) {
      x.strokeStyle = s.colorChart;
      x.fillStyle = s.colorChart;
      x.lineWidth = 5;
      x.beginPath();
      const steps = Math.max(1, Math.round(minuteLimit * 10));
      for (let k = 0; k <= steps; k++) {
        const m = k / 10;
        if (m > minuteLimit) break;
        const px = ox + (m / 5) * gw;
        const py = oy - (interpCurve(s.curve, m) / 50) * gh;
        if (k === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.stroke();
      for (let m = 1; m <= Math.floor(minuteLimit); m++) {
        const px = ox + (m / 5) * gw;
        const py = oy - (s.curve[m] / 50) * gh;
        x.beginPath(); x.arc(px, py, 6, 0, Math.PI * 2); x.fill();
      }
    }

    // مفتاح الرسم
    SOILS.forEach((s, i) => {
      const lx = 150 + i * 210;
      x.fillStyle = s.colorChart;
      x.fillRect(lx, 442, 24, 12);
      x.fillStyle = '#eef8f6';
      x.font = 'bold 21px Tajawal, sans-serif';
      x.textAlign = 'left';
      x.fillText(s.name, lx + 32, 455);
    });
    tex.needsUpdate = true;
  };
  draw(0);

  const board = new THREE.Mesh(
    new RoundedBoxGeometry(20, 12.5, 0.45, 2, 0.1),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
  );
  board.position.set(0, 23.5, -2);
  board.visible = false;
  shadowAll(board);
  scene.add(board);
  return { mesh: board, draw };
}

function buildSoilLab() {
  // صحن بلاستيكي فيه كمية صغيرة من كل نوع للفحص بالعدسة المكبّرة
  const plate = new THREE.Group();
  const dish = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 7.6, 0.45, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xf0f4f5, roughness: 0.3, clearcoat: 0.5 })
  );
  dish.position.y = 0.22;
  plate.add(dish);
  plate.position.set(0, 0, 21);
  shadowAll(plate);
  scene.add(plate);
  blob(plate, 8.2, 0.4, false);
  objs.plate = plate;

  objs.stations = [];
  SOILS.forEach((cfg, idx) => {
    const tex = makeSoilTex(cfg.base, cfg.dark, cfg.light, cfg.n, cfg.minS, cfg.maxS, cfg.humus);
    const soilMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 });

    // عينة الفحص الصغيرة على الصحن البلاستيكي
    const samplePile = new THREE.Mesh(new THREE.SphereGeometry(2.0, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), soilMat);
    samplePile.scale.set(1.1, 0.45, 1.1);
    const px = (idx - 1) * 4.8;
    samplePile.position.set(px, 0.42, 0);
    plate.add(samplePile);

    // حامل معدني (واحد لكل نوع)
    const stand = new THREE.Group();
    const standBase = new THREE.Mesh(new RoundedBoxGeometry(6.8, 0.4, 5.8, 2, 0.1), new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.5 }));
    standBase.position.y = 0.2;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 16.5, 14), steel);
    rod.position.set(-2.5, 8.25, -1.7);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.16, 12, 36), steel);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 11.2, 0);
    stand.add(standBase, rod, ring);
    stand.position.set(cfg.x, 0, 6);
    shadowAll(stand);
    scene.add(stand);

    // كأس ورقية (موضوعة أولاً أمام الحامل لثقبها بقلم الرصاص ثم ملئها وتثبيتها على الحامل)
    const cupGroup = new THREE.Group();
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf4efe3, roughness: 0.85, side: THREE.DoubleSide });
    const cupWall = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 1.85, 5.2, 36, 1, true), cupMat);
    cupWall.position.y = 2.6;
    const cupBottom = new THREE.Mesh(new THREE.CircleGeometry(1.85, 32), cupMat);
    cupBottom.rotation.x = Math.PI / 2;
    cupBottom.position.y = 0.04;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: 0x151515, side: THREE.DoubleSide }));
    hole.rotation.x = Math.PI / 2;
    hole.position.y = 0.01;
    hole.visible = false;

    // التربة داخل الكأس الورقية (تملأها إلى منتصفها في الخطوة ٣)
    const cupSoil = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.82, 2.6, 32), soilMat);
    cupSoil.position.y = 1.35;
    cupSoil.visible = false;

    cupGroup.add(cupWall, cupBottom, hole, cupSoil);
    cupGroup.position.set(cfg.x, 0, 13.5);
    shadowAll(cupGroup);
    scene.add(cupGroup);
    blob(cupGroup, 2.3, 0.35, true);

    // كأس قياس مدرّجة (موضوعة بجانب الحامل ثم تُوضع تحت الكأس الورقية في الخطوة ٣)
    const beaker = new Beaker({ r: 2.5, h: 7.4, max: 100 });
    beaker.group.position.set(cfg.x + 6.4, 0, 6);
    beaker.setMl(0);
    scene.add(beaker.group);
    blob(beaker.group, 2.6, 0.4, true);

    // لوحة اسم نوع التربة
    const lblTex = canvasTex(256, 76, (c, w, h) => {
      c.fillStyle = '#f5f2ea'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#14a89a'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#113a36'; c.font = 'bold 32px Tajawal, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cfg.name, w / 2, h / 2);
    });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.4), new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.7 }));
    lbl.position.set(cfg.x, 0.85, 9.6);
    lbl.rotation.x = -0.4;
    scene.add(lbl);

    objs.stations.push({ ...cfg, sampleWorld: V3(px, 0.9, 21), stand, cup: cupGroup, hole, cupSoil, beaker });
  });

  // إبريق الماء (١٥٠ مل لتوزيع ٥٠ مل على كل كأس)
  const water = new Beaker({ r: 3.1, h: 8.6, max: 250 });
  water.group.position.set(-22.5, 0, 7.5);
  water.setMl(150);
  scene.add(water.group);
  blob(water.group, 3.4, 0.45, true);
  objs.water = water.group;
  objs._waterObj = water;

  // العدسة المكبّرة
  const mag = makeMagnifier();
  mag.group.position.set(14.5, 0.45, 20.5);
  mag.group.rotation.set(Math.PI / 2, 0, -0.4);
  blob(mag.group, 3.0, 0.35, true);
  objs.mag = mag;
  objs.magLens = { m: mag, target: V3(0, 0.8, 21), dist: 3.2, fov: 22, k: 0, dim: 1 };
  lenses.push(objs.magLens);

  objs.pencil = makePencil();
  objs.stopwatch = makeStopwatch();
  objs.chart = makeChartBoard();
}

startLab({
  short: 'أنواع التربة',
  title: 'فيمَ تختلفُ أنواعُ التربةِ بعضُها عن بعض؟',
  page: 167,
  materials: [
    'عدسة مكبّرة',
    '٣ عيّنات تربة مختلفة (٥٠ جرامًا من كلّ نوع)',
    'قلم رصاص',
    'صحن بلاستيكي',
    'كؤوس ورقية عدد ٣',
    'كؤوس مدرّجة عدد ٣',
    'حامل معدني عدد ٣',
    'ساعة إيقاف',
    'ماء'
  ],
  safety: 'أغسلُ يديَّ جيّدًا بالماءِ والصابونِ بعدَ التعاملِ مع عيّناتِ التربة، وأحذرُ عندَ ثقبِ الكؤوسِ الورقية.',
  hyp: {
    lead: 'الهدف: أقارنُ بينَ أنواعٍ مختلفةٍ من التربة.',
    q: 'أتوقّعُ أنَّ التربةَ التي تحتفظُ بالماءِ مدّةً أطولَ هي …',
    opts: [
      { k: 'a', t: 'التربةُ الطينيةُ أو الغنيّةُ بالدبال' },
      { k: 'b', t: 'التربةُ الرمليةُ ذاتُ الحبيباتِ الكبيرة' }
    ],
    good: 'a'
  },
  overview: [[0, 34, 66], [0, 8, 12]],
  build() {
    buildSoilLab();
  },
  steps: [
    {
      title: 'ألاحظُ عيّناتِ التربةِ بالعدسةِ المكبّرة',
      text: 'ألاحظ: أتفحّصُ كميةً صغيرةً من كلِّ نوعٍ من التربةِ بعدسةٍ مكبّرة، وألاحظُ حجمَ الحبيبات، واللون، وأيَّ موادَّ يمكنُني تعرّفُها، وأنظّمُ جدولًا أسجّلُ فيه ملاحظاتي.',
      hint: 'العدسةِ المكبّرة',
      cam: [[0, 17, 37], [0, 2, 21]],
      target: () => objs.mag.group,
      async run() {
        const camPos = [0, 17, 37];
        for (const st of objs.stations) {
          objs.magLens.target.copy(st.sampleWorld);
          const pose = lensPose(st.sampleWorld, camPos, 0.34);
          await moveTo(objs.mag.group, pose.p, 850, pose.r);
          sfx('sand', 0.45);
          await tween(350, (t) => { objs.magLens.k = t; });
          await wait(800);
          await tween(250, (t) => { objs.magLens.k = 1 - t; });
        }
        await moveTo(objs.mag.group, [14.5, 0.45, 20.5], 800, [Math.PI / 2, 0, -0.4]);
        addNote('١. فحص العيّنات بالعدسة المكبّرة', 'الرمليّة: حبيبات كبيرة فاتحة خشنة | الدباليّة: داكنة غنية ببقايا نباتية (دبال) | الطينيّة: بنية محمرّة حبيباتها دقيقة جدًّا ومتماسكة.');
      }
    },
    {
      title: 'أعملُ ثقبًا واحدًا في قاعِ كلِّ كأسٍ ورقيّة',
      text: 'أستخدمُ قلمَ الرصاصِ لعملِ ثقبٍ واحدٍ في منتصفِ القاعِ لكلِّ كأسٍ من الكؤوسِ الورقيةِ الثلاث.',
      hint: 'قلمِ الرصاص',
      cam: [[0, 20, 38], [0, 3, 13.5]],
      target: () => objs.pencil,
      async run() {
        for (const st of objs.stations) {
          // قلب الكأس للأسفل لثقب القاع
          await moveTo(st.cup, [st.x, 5.2, 13.5], 450, [Math.PI, 0, 0]);
          await carry(objs.pencil, [st.x, 6.4, 13.5], [0, 0, 0], { h: 4, ms: 600 });
          await moveTo(objs.pencil, [st.x, 5.3, 13.5], 220, [0, 0, 0]);
          sfx('tap');
          st.hole.visible = true;
          await moveTo(objs.pencil, [st.x, 7.0, 13.5], 220, [0, 0, 0]);
          // إعادة الكأس لوضعها الصحيح
          await moveTo(st.cup, [st.x, 0, 13.5], 450, [0, 0, 0]);
        }
        await carry(objs.pencil, [-21.5, 0.3, 15.5], [0, 0.25, Math.PI / 2], { h: 4, ms: 700 });
        addNote('٢. ثقب الكؤوس الورقية', 'عُمل ثقب واحد في منتصف القاع لكل كأس من الكؤوس الورقية الثلاث بقلم الرصاص.');
      }
    },
    {
      title: 'أملأُ الكؤوسَ بالتربةِ وأثبّتُها على الحواملِ فوقَ كؤوسِ القياس',
      text: 'أملأُ كلَّ كأسٍ إلى منتصفِها بنوعٍ واحدٍ من أنواعِ التربة، وأحرّكُه بلطفٍ ليصبحَ سطحُ التربةِ مستويًا، ثم أثبّتُ الكأسَ على الحاملِ المعدنيّ، وأضعُ تحتَها كأسَ قياس.',
      hint: 'الكؤوسِ الورقية',
      cam: [[0, 24, 46], [0, 8, 8]],
      target: () => objs.stations[1].cup,
      async run() {
        for (const st of objs.stations) {
          sfx('sand', 0.5);
          st.cupSoil.visible = true;
          st.cupSoil.scale.y = 0.05;
          await tween(450, (t) => { st.cupSoil.scale.y = 0.05 + 0.95 * t; });
          // تحريك لطيف لتسوية السطح
          await tween(350, (t) => { st.cup.position.x = st.x + Math.sin(t * Math.PI * 4) * 0.28; });
          st.cup.position.x = st.x;
          // تثبيت الكأس بإحكام داخل حلقة الحامل المعدني
          await carry(st.cup, [st.x, 8.8, 6], [0, 0, 0], { h: 4, ms: 700 });
          // وضع كأس القياس المدرّجة تحت الحامل
          await moveTo(st.beaker.group, [st.x, 0.4, 6], 550);
          sfx('clink');
        }
        addNote('٣. تجهيز الحوامل والكؤوس', 'مُلئت كل كأس إلى منتصفها بنوع تربة وسُوّي سطحها وثُبّتت على الحامل المعدني فوق كأس قياس مدرّجة.');
      }
    },
    {
      title: 'أقيسُ الماءَ المتسرّبَ كلَّ دقيقةٍ مدّةَ ٥ دقائقَ وأرسمُ رسمًا بيانيًّا',
      text: 'أقيس: أضيفُ ٥٠ مل من الماءِ إلى كلِّ كأس، وأقيسُ كميةَ الماءِ المتسرّبةِ كلَّ دقيقةٍ مدّةَ ٥ دقائق، وأسجّلُ نتائجي، ثم أرسمُ رسمًا بيانيًّا يمثّلُ العلاقةَ بينَ نوعِ التربةِ وكميةِ الماءِ المتسرّبةِ كلَّ دقيقة.',
      hint: 'كأسِ الماء',
      cam: [[0, 24, 52], [0, 11, 5]],
      target: () => objs.water,
      async run() {
        let rem = 150;
        for (const st of objs.stations) {
          await carry(objs.water, [st.x + 3.5, 16.0, 6], [0, 0, 0.72], { h: 4, ms: 750 });
          sfx('pour', 0.65);
          const sMl = rem;
          await tween(550, (t) => { objs._waterObj.setMl(sMl - 50 * t); });
          rem -= 50;
        }
        await carry(objs.water, [-22.5, 0, 7.5], [0, 0, 0], { h: 4, ms: 750 });

        // إظهار لوحة الرسم البياني والقياس كل دقيقة لمدة 5 دقائق
        objs.chart.mesh.visible = true;
        $('#ff').classList.add('on');
        let lastMin = 0;
        await tween(3400, (t) => {
          const minFloat = t * 5;
          const totalSec = Math.round(minFloat * 60);
          const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
          const ss = String(totalSec % 60).padStart(2, '0');
          objs.stopwatch.scr.write(`${mm}:${ss}`, '٥ دقائق');
          $('#ffBar').style.width = (t * 100) + '%';
          $('#ffTime').textContent = `${AR(Math.ceil(minFloat))} د`;

          for (const st of objs.stations) {
            st.beaker.setMl(interpCurve(st.curve, minFloat));
          }
          objs.chart.draw(minFloat);
          if (Math.floor(minFloat) > lastMin) {
            lastMin = Math.floor(minFloat);
            sfx('drip');
          }
        });
        sfx('beep');
        $('#ff').classList.remove('on');

        addNote('التربة الرملية (كل دقيقة / ٥ دقائق)', 'د١: ٢٢ مل · د٢: ٣٤ مل · د٣: ٣٩ مل · د٤: ٤١ مل · د٥: ٤٢ مل (احتفظت بـ ٨ مل).');
        addNote('التربة الدبالية (كل دقيقة / ٥ دقائق)', 'د١: ٦ مل · د٢: ١٤ مل · د٣: ٢٠ مل · د٤: ٢٤ مل · د٥: ٢٦ مل (احتفظت بـ ٢٤ مل).');
        addNote('التربة الطينية (كل دقيقة / ٥ دقائق)', 'د١: ١ مل · د٢: ٣ مل · د٣: ٦ مل · د٤: ٨ مل · د٥: ١٠ مل (احتفظت بـ ٤٠ مل).');
      },
      q: [
        {
          p: 'أقارن: فيمَ تختلفُ عيّناتُ التربةِ بعضُها عن بعض؟ أيُّ العيّناتِ احتفظتْ بالماءِ مدّةً أطول؟',
          o: [
            'تختلفُ في حجمِ الحبيباتِ ولونِها ومحتواها من الدبال، والتربةُ الغنيّةُ بالدبالِ أو ذاتُ الحبيباتِ الدقيقةِ (الطينية) تحتفظُ بالماءِ أطول، أمّا الرمليةُ فيتسرّبُ منها الماءُ بسرعة.',
            'تتشابهُ جميعُها في حجمِ الحبيباتِ وسرعةِ تسرّبِ الماءِ تمامًا.',
            'التربةُ الرمليةُ تحتفظُ بالماءِ مدّةً أطولَ من التربةِ الطينية.'
          ],
          a: 0,
          ex: 'تختلفُ في حجمِ الحبيباتِ ولونِها ومحتواها من الدبال، والتربةُ الغنيّةُ بالدبالِ أو ذاتُ الحبيباتِ الدقيقةِ (الطينية) تحتفظُ بالماءِ أطول، أمّا الرمليةُ فيتسرّبُ منها الماءُ بسرعة.'
        },
        {
          p: 'أستنتج: ما الخصائصُ التي يمكنُ استعمالُها للتمييزِ بينَ أنواعِ التربة؟',
          o: [
            'حجمُ الحبيبات، واللون، ومحتوى الدبال، وسرعةُ تسرّبِ الماءِ منها وقدرتُها على الاحتفاظِ به.',
            'درجةُ الحرارةِ فقط.',
            'شكلُ الكأسِ الورقيةِ المستخدمة.'
          ],
          a: 0,
          ex: 'حجمُ الحبيبات، واللون، ومحتوى الدبال، وسرعةُ تسرّبِ الماءِ منها وقدرتُها على الاحتفاظِ به.'
        }
      ]
    }
  ],
  concl:
    '<p><b>أقارن: فيمَ تختلفُ عيّناتُ التربةِ بعضُها عن بعض؟ أيُّ العيّناتِ احتفظتْ بالماءِ مدّةً أطول؟</b><br>تختلفُ في حجمِ الحبيباتِ ولونِها ومحتواها من الدبال، والتربةُ الغنيّةُ بالدبالِ أو ذاتُ الحبيباتِ الدقيقةِ (الطينية) تحتفظُ بالماءِ أطول، أمّا الرمليةُ فيتسرّبُ منها الماءُ بسرعة.</p>' +
    '<p><b>أستنتج: ما الخصائصُ التي يمكنُ استعمالُها للتمييزِ بينَ أنواعِ التربة؟</b><br>حجمُ الحبيبات، واللون، ومحتوى الدبال، وسرعةُ تسرّبِ الماءِ منها وقدرتُها على الاحتفاظِ به.</p>',
  more: 'هل يمكنُ لنوعٍ معيّنٍ من النباتِ أن ينموَ في أنواعِ التربةِ جميعِها بالقدرِ نفسِه؟'
});


