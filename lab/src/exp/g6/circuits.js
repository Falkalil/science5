import * as __E from '../../engine/ui.js';
const { $, AR, Beaker, Particles, R, RoundedBoxGeometry, T, THREE, V3, ac, addNote, applyQuality, askQ, blackPlastic, blob, blobs, buildRoom, camTo, camera, canvasTex, carry, controls, ease, easeOut, fitPos, glassMaterial, initRenderer, isMobile, lab, lcdTex, lensPose, lenses, lin, makeDropper, makeMagnifier, makeMicroscope, moveTo, noise, objs, openMicro, placeBlob, quality, renderer, rnd, scene, sfx, shadowAll, startLab, steel, sun, tween, wait, waterMaterial, whitePaint } = __E;

// ===== تجربة: هل تُهدرُ بعضُ المصابيحِ الكهربائيةِ طاقةً أقلَّ من مصابيحَ أخرى؟ — العلوم · الصف السادس · ص ١٧٧ =====
function makeTowel() {
  const tex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#f6f7f5';
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 8000, '#dfe3df', 0.12, 0.32, 2, 3);
    c.strokeStyle = '#d4dad6';
    c.lineWidth = 6;
    c.strokeRect(18, 18, w - 36, h - 36);
  });
  const mesh = new THREE.Mesh(
    new RoundedBoxGeometry(24, 0.35, 11.5, 2, 0.12),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.94 })
  );
  mesh.position.set(0, 0.18, 11);
  mesh.receiveShadow = true;
  shadowAll(mesh);
  scene.add(mesh);
  return mesh;
}

function makePowerStrip() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(7.2, 0.8, 2.5, 2, 0.14), whitePaint);
  body.position.y = 0.4;
  g.add(body);
  [-1.8, 0, 1.8].forEach((sx) => {
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.15, 20), new THREE.MeshStandardMaterial({ color: 0x222629, roughness: 0.6 }));
    sock.position.set(sx, 0.8, 0);
    g.add(sock);
  });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x551111, emissive: 0xff2222, emissiveIntensity: 0.2 });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.18, 0.45), ledMat);
  led.position.set(2.9, 0.85, 0);
  g.add(led);

  // قابس السلك الكهربائي (غير متّصل بدايةً)
  const plug = new THREE.Group();
  const pHead = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.95, 1.1, 2, 0.15), blackPlastic);
  const pin1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 10), steel);
  pin1.position.set(-0.22, -0.65, 0);
  const pin2 = pin1.clone(); pin2.position.x = 0.22;
  plug.add(pHead, pin1, pin2);
  plug.position.set(-14.5, 0.75, 4.5);
  shadowAll(plug);
  scene.add(plug);

  g.position.set(-15.5, 0, 2.0);
  shadowAll(g);
  scene.add(g);
  blob(g, 3.8, 0.4, false);
  return { group: g, plug, ledMat };
}

function makeLampHolder() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.85, 32), blackPlastic);
  base.position.y = 0.42;
  const swMat = new THREE.MeshStandardMaterial({ color: 0xcc3322, roughness: 0.4 });
  const swBtn = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.45, 0.65, 1, 0.08), swMat);
  swBtn.position.set(1.4, 0.95, 1.0);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.2, 16), steel);
  arm.position.set(0, 3.6, 0);

  // رأس الحامل القابل للتوجيه نحو مقياس الحرارة
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 6.7, 0);
  const socketCup = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 1.9, 28), blackPlastic);
  socketCup.rotation.z = -Math.PI / 2;
  socketCup.position.set(0.9, 0, 0);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 1.15, 2.8, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.45, roughness: 0.35, side: THREE.DoubleSide })
  );
  shade.rotation.z = -Math.PI / 2;
  shade.position.set(2.2, 0, 0);
  headPivot.add(socketCup, shade);

  // موضع تثبيت المصباح داخل الحامل
  const bulbMount = new THREE.Group();
  bulbMount.position.set(1.85, 0, 0);
  headPivot.add(bulbMount);

  // ضوء ساقط من المصباح نحو مقياس الحرارة
  const light = new THREE.PointLight(0xffcb66, 0, 38, 1.5);
  light.position.set(3.8, 0, 0);
  headPivot.add(light);

  g.add(base, swBtn, arm, headPivot);
  g.position.set(-8.6, 0.35, 11);
  shadowAll(g);
  scene.add(g);
  blob(g, 3.0, 0.4, false);
  return { group: g, headPivot, bulbMount, swBtn, light };
}

function makeYellowBulb() {
  const g = new THREE.Group();
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 1.05, 24), steel);
  screw.rotation.z = -Math.PI / 2;
  screw.position.x = 0.52;

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff3cc, roughness: 0.08, transparent: true, opacity: 0.48, clearcoat: 1,
    emissive: new THREE.Color(0xffb833), emissiveIntensity: 0
  });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1.42, 32, 24), glassMat);
  globe.scale.set(1.18, 1, 1);
  globe.position.x = 2.25;

  const filMat = new THREE.MeshStandardMaterial({ color: 0x555555, emissive: 0xffaa00, emissiveIntensity: 0 });
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 24), filMat);
  filament.rotation.y = Math.PI / 2;
  filament.position.x = 2.15;

  g.add(screw, globe, filament);
  g.position.set(-6.5, 1.45, 19);
  shadowAll(g);
  scene.add(g);
  blob(g, 1.8, 0.35, true);
  return { group: g, glassMat, filMat };
}

function makeFluorescentBulb() {
  const g = new THREE.Group();
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 1.05, 24), steel);
  screw.rotation.z = -Math.PI / 2;
  screw.position.x = 0.52;

  const ballast = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 1.05, 24), whitePaint);
  ballast.rotation.z = -Math.PI / 2;
  ballast.position.x = 1.48;

  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0xf4fbff, roughness: 0.25,
    emissive: new THREE.Color(0xdcf4ff), emissiveIntensity: 0
  });
  // أنابيب الفلورسنت البيضاء
  const tubes = new THREE.Group();
  [-0.4, 0.4].forEach((dz) => {
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 16), tubeMat);
    t1.rotation.z = -Math.PI / 2;
    t1.position.set(3.0, 0.32, dz);
    const t2 = t1.clone();
    t2.position.y = -0.32;
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.24, 12, 20, Math.PI), tubeMat);
    cap.rotation.z = -Math.PI / 2;
    cap.position.set(4.1, 0, dz);
    tubes.add(t1, t2, cap);
  });

  g.add(screw, ballast, tubes);
  g.position.set(1.5, 1.2, 19);
  shadowAll(g);
  scene.add(g);
  blob(g, 1.9, 0.35, true);
  return { group: g, tubeMat };
}

function makeThermometer() {
  const g = new THREE.Group();
  // جسم مقياس الحرارة ممدود ومثبّت على الطرف الآخر من المنشفة
  const plate = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.25, 7.6, 2, 0.08), whitePaint);
  plate.position.y = 0.14;

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.2 }));
  bulb.position.set(0, 0.45, -2.9);

  const glassTube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.8, 20), glassMaterial(0xffffff, 0.25));
  glassTube.rotation.x = Math.PI / 2;
  glassTube.position.set(0, 0.45, 0.1);

  const colGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 14);
  colGeo.rotateX(Math.PI / 2);
  colGeo.translate(0, 0, 0.5);
  const col = new THREE.Mesh(colGeo, new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.25 }));
  col.position.set(0, 0.45, -2.75);

  // شاشة قراءة واضحة لدرجة الحرارة بجوار المقياس
  const scr = lcdTex(['#11242b', '#0a171c'], '#ffcf6e');
  const dispFrame = new THREE.Mesh(new RoundedBoxGeometry(5.6, 2.5, 0.35, 2, 0.08), blackPlastic);
  const dispFace = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.0), new THREE.MeshBasicMaterial({ map: scr }));
  dispFace.position.z = 0.18;
  const disp = new THREE.Group();
  disp.add(dispFrame, dispFace);
  disp.position.set(1.5, 2.2, -3.2);
  disp.rotation.y = -0.35;

  g.add(plate, bulb, glassTube, col, disp);
  g.position.set(8.2, 0.35, 11);
  shadowAll(g);
  scene.add(g);

  const th = {
    group: g,
    temp: 24.0,
    setTemp(cVal) {
      this.temp = cVal;
      const frac = Math.max(0.08, Math.min(1, (cVal - 15) / 35));
      col.scale.z = 5.4 * frac;
      scr.write(`${cVal.toFixed(1)}°C`, 'مقياس الحرارة');
    }
  };
  th.setTemp(24.0);
  return th;
}

function makeRuler() {
  const tex = canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#e5c17b';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3b2a14';
    c.fillStyle = '#3b2a14';
    for (let cm = 0; cm <= 30; cm++) {
      const px = 20 + (cm / 30) * (w - 40);
      const major = cm % 5 === 0;
      c.lineWidth = major ? 3 : 2;
      c.beginPath(); c.moveTo(px, 0); c.lineTo(px, major ? 44 : 26); c.stroke();
      if (major) {
        c.font = 'bold 24px sans-serif';
        c.textAlign = 'center';
        c.fillText(String(cm), px, 74);
      }
    }
  });
  const mesh = new THREE.Mesh(
    new RoundedBoxGeometry(14, 0.18, 1.9, 1, 0.04),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })
  );
  mesh.position.set(0, 0.12, 19.5);
  shadowAll(mesh);
  scene.add(mesh);
  return mesh;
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
  g.position.set(14.5, 2.1, 5.5);
  g.rotation.y = -0.35;
  shadowAll(g);
  scene.add(g);
  blob(g, 2.0, 0.35, false);
  return { group: g, scr };
}

function setPower(on, kind) {
  objs.strip.ledMat.emissiveIntensity = on ? 2.2 : 0.2;
  objs.lamp.swBtn.position.y = on ? 0.78 : 0.95;

  if (kind === 'yellow') {
    objs.yellow.filMat.emissiveIntensity = on ? 8.0 : 0;
    objs.yellow.glassMat.emissiveIntensity = on ? 0.85 : 0;
    objs.lamp.light.color.setHex(0xffc65c);
    objs.lamp.light.intensity = on ? 32 : 0;
  } else if (kind === 'fl') {
    objs.fl.tubeMat.emissiveIntensity = on ? 1.8 : 0;
    objs.lamp.light.color.setHex(0xe8f7ff);
    objs.lamp.light.intensity = on ? 28 : 0;
  } else {
    objs.yellow.filMat.emissiveIntensity = 0;
    objs.yellow.glassMat.emissiveIntensity = 0;
    objs.fl.tubeMat.emissiveIntensity = 0;
    objs.lamp.light.intensity = 0;
  }
}

startLab({
  short: 'المصابيح الكهربائية والطاقة',
  title: 'هل تُهدرُ بعضُ المصابيحِ الكهربائيةِ طاقةً أقلَّ من مصابيحَ أخرى؟',
  page: 177,
  materials: [
    'منشفة بيضاء',
    'حامل مصابيح',
    'وصلة كهربائية',
    'مقياس حرارة',
    'مصباح أصفر (متوهّج)',
    'مسطرة',
    'ساعة إيقاف',
    'مصباح فلورسنت'
  ],
  safety: 'أحذر: أتأكّدُ أنّ المصباحَ غيرُ متّصلٍ بمصدرِ الكهرباءِ قبلَ تثبيتِه أو فكِّه، ولا ألمسُ المصباحَ وهو ساخنٌ حتى يبرد.',
  hyp: {
    lead: 'أتوقّع: تُصدرُ المصابيحُ الكهربائيةُ ضوءًا وحرارة، فهل تُعطي بعضُ أنواعِ المصابيحِ حرارةً أكثر، وتستهلكُ طاقةً أكبرَ من مصابيحَ أخرى؟ «إذا كان هناك نوعٌ من المصابيحِ يعطي حرارةً أقلَّ من نوعٍ آخرَ فعندئذٍ …».',
    q: 'إذا كان هناك نوعٌ من المصابيحِ يعطي حرارةً أقلَّ من نوعٍ آخرَ فعندئذٍ …',
    opts: [
      { k: 'a', t: 'يهدرُ طاقةً أقلَّ في صورةِ حرارةٍ ويكونُ أكثرَ توفيرًا للطاقة' },
      { k: 'b', t: 'يستهلكُ طاقةً كهربائيةً أكبرَ من المصباحِ الساخن' }
    ],
    good: 'a'
  },
  overview: [[0, 28, 52], [0, 5, 11]],
  build() {
    objs.towel = makeTowel();
    objs.strip = makePowerStrip();
    objs.lamp = makeLampHolder();
    objs.yellow = makeYellowBulb();
    objs.fl = makeFluorescentBulb();
    objs.thermo = makeThermometer();
    objs.ruler = makeRuler();
    objs.stopwatch = makeStopwatch();
  },
  steps: [
    {
      title: 'أقيس: أُجهّزُ الأدواتِ وأُثبّتُ المصباحَ الأصفرَ وأُوجّهُه بالمسطرة',
      text: 'أقيس ⚠️ أحذر: أضعُ المنشفةَ البيضاءَ على الطاولة، وأضعُ حاملَ المصابيحِ الكهربائيةِ عندَ أحدِ طرفَي المنشفة، ومقياسَ الحرارةِ عندَ الطرفِ الآخرِ منها، وأدوّنُ درجةَ الحرارةِ التي يبيّنُها مقياسُ الحرارة. أتأكّدُ أنّ المصباحَ غيرُ متّصلٍ بمصدرِ الكهرباء، ثم أثبّتُ المصباحَ الأصفرَ في حاملِ المصابيح، وأستخدمُ المسطرةَ لتوجيهِ المصباحِ في زاويةٍ مناسبة، بحيث يسقطُ ضوؤُه على مقياسِ الحرارة.',
      tip: 'أحذر: أتأكّدُ أنّ المصباحَ غيرُ متّصلٍ بمصدرِ الكهرباءِ قبلَ تثبيتِ المصباح.',
      hint: 'المصباحِ الأصفر (المتوهّج)',
      cam: [[0, 20, 38], [0, 5, 11]],
      target: () => objs.yellow.group,
      async run() {
        // تثبيت المصباح الأصفر في الحامل (غير متّصل بالكهرباء)
        objs.lamp.group.updateMatrixWorld(true);
        const mountPos = objs.lamp.bulbMount.getWorldPosition(V3(0, 0, 0));
        await carry(objs.yellow.group, mountPos, [0, 0, 0], { h: 4, ms: 950 });
        sfx('click');
        objs.lamp.bulbMount.attach(objs.yellow.group);
        objs.yellow.group.position.set(0, 0, 0);
        objs.yellow.group.rotation.set(0, 0, 0);

        // استخدام المسطرة لتوجيه زاوية المصباح نحو مقياس الحرارة
        await carry(objs.ruler, [0, 3.8, 12.8], [0, 0, -0.32], { h: 3, ms: 850 });
        await tween(700, (t) => { objs.lamp.headPivot.rotation.z = -0.34 * t; });
        sfx('tap');
        await wait(400);
        await carry(objs.ruler, [0, 0.12, 19.5], [0, 0, 0], { h: 3, ms: 700 });

        addNote('١. الإعداد ودرجة الحرارة الابتدائية', 'وُضع حامل المصابيح ومقياس الحرارة عند طرفَي المنشفة البيضاء، وسُجّلت درجة الحرارة الابتدائية: ٢٤٫٠ °م، ثم ثُبّت المصباح الأصفر ووجّه نحو المقياس.');
      }
    },
    {
      title: 'أجرّب: أُشغّلُ المصباحَ الأصفرَ ٥ دقائقَ ثم أتركُه يبرد',
      text: 'أجرّب ⚠️ أحذر: أصلُ المصباحَ الكهربائيَّ بالكهرباء، وأضغطُ مفتاحَ التشغيل، وأتركُ الضوءَ مسلّطًا على مقياسِ الحرارةِ مدّةَ خمسِ دقائق، وأدوّنُ درجةَ الحرارة، ثم أطفئُ المصباح، وأفصلُه عن مصدرِ الكهرباءِ وأتركُه على الطاولةِ حتى يبرد، وتصلَ درجةُ حرارةِ مقياسِ الحرارةِ إلى الدرجةِ التي بدأتْ بها التجربة.',
      tip: 'أحذر: أفصلُ المصباحَ عن الكهرباءِ وأتركُه حتى يبردَ تمامًا قبلَ لمسِه.',
      hint: 'قابسِ الوصلةِ الكهربائية',
      cam: [[-1, 20, 40], [0, 5, 10]],
      target: () => objs.strip.plug,
      async run() {
        // توصيل القابس وتشغيل المفتاح
        await carry(objs.strip.plug, [-15.5, 1.35, 2.0], [0, 0, 0], { h: 2.5, ms: 750 });
        sfx('click');
        setPower(true, 'yellow');

        // 5 دقائق تسخين بالمصباح الأصفر المتوهّج (24.0 -> 38.5 °C)
        $('#ff').classList.add('on');
        await tween(2600, (t) => {
          const sec = Math.round(t * 300);
          const mm = String(Math.floor(sec / 60)).padStart(2, '0');
          const ss = String(sec % 60).padStart(2, '0');
          objs.stopwatch.scr.write(`${mm}:${ss}`, 'مصباح أصفر');
          $('#ffBar').style.width = (t * 100) + '%';
          $('#ffTime').textContent = `${AR(Math.ceil(t * 5))} د`;
          objs.thermo.setTemp(24.0 + 14.5 * t);
        });
        sfx('beep');
        $('#ff').classList.remove('on');
        addNote('٢. نتيجة المصباح الأصفر (المتوهّج)', 'ارتفعت درجة الحرارة بعد ٥ دقائق من ٢٤٫٠ °م إلى ٣٨٫٥ °م (زيادة بمقدار ١٤٫٥ °م).');

        // إطفاء المصباح وفصله عن الكهرباء وتركه حتى يبرد ويعود المقياس إلى 24.0 °C
        await wait(500);
        sfx('click');
        setPower(false, 'none');
        await carry(objs.strip.plug, [-14.5, 0.75, 4.5], [0, 0, 0], { h: 2.5, ms: 650 });

        $('#ff').classList.add('on');
        await tween(1500, (t) => {
          $('#ffBar').style.width = (t * 100) + '%';
          $('#ffTime').textContent = 'تبريد…';
          objs.thermo.setTemp(38.5 - 14.5 * t);
        });
        $('#ff').classList.remove('on');
        objs.stopwatch.scr.write('00:00', 'جاهز للتكرار');
        addNote('التبريد بعد المصباح الأصفر', 'فُصل المصباح وتُرك حتى برد وعاد مقياس الحرارة إلى ٢٤٫٠ °م.');
      }
    },
    {
      title: 'أكرّرُ الخطوةَ ٢ مستخدمًا مصباحَ الفلورسنت',
      text: 'أكرّرُ الخطوةَ ٢ مستخدمًا مصباحَ الفلورسنت.',
      hint: 'مصباحِ الفلورسنت',
      cam: [[0, 20, 40], [0, 5, 11]],
      target: () => objs.fl.group,
      async run() {
        // فك المصباح الأصفر البارد ووضعه على الطاولة
        scene.attach(objs.yellow.group);
        await carry(objs.yellow.group, [-6.5, 1.45, 19], [0, 0, 0], { h: 4, ms: 750 });

        // تثبيت مصباح الفلورسنت
        objs.lamp.group.updateMatrixWorld(true);
        const mountPos = objs.lamp.bulbMount.getWorldPosition(V3(0, 0, 0));
        await carry(objs.fl.group, mountPos, [0, 0, -0.34], { h: 4, ms: 850 });
        sfx('click');
        objs.lamp.bulbMount.attach(objs.fl.group);
        objs.fl.group.position.set(0, 0, 0);
        objs.fl.group.rotation.set(0, 0, 0);

        // التوصيل بالكهرباء وتشغيل المصباح 5 دقائق
        await carry(objs.strip.plug, [-15.5, 1.35, 2.0], [0, 0, 0], { h: 2.5, ms: 650 });
        sfx('click');
        setPower(true, 'fl');

        // 5 دقائق تسخين بمصباح الفلورسنت (24.0 -> 27.2 °C)
        $('#ff').classList.add('on');
        await tween(2600, (t) => {
          const sec = Math.round(t * 300);
          const mm = String(Math.floor(sec / 60)).padStart(2, '0');
          const ss = String(sec % 60).padStart(2, '0');
          objs.stopwatch.scr.write(`${mm}:${ss}`, 'فلورسنت');
          $('#ffBar').style.width = (t * 100) + '%';
          $('#ffTime').textContent = `${AR(Math.ceil(t * 5))} د`;
          objs.thermo.setTemp(24.0 + 3.2 * t);
        });
        sfx('beep');
        $('#ff').classList.remove('on');

        // إطفاء وفصل
        await wait(450);
        sfx('click');
        setPower(false, 'none');
        await carry(objs.strip.plug, [-14.5, 0.75, 4.5], [0, 0, 0], { h: 2.5, ms: 650 });
        addNote('٣. نتيجة مصباح الفلورسنت', 'ارتفعت درجة الحرارة بعد ٥ دقائق من ٢٤٫٠ °م إلى ٢٧٫٢ °م فقط (زيادة ٣٫٢ °م مقارنةً بـ ١٤٫٥ °م للأصفر).');
      },
      q: [
        {
          p: 'أستنتج: أيُّ أنواعِ المصابيحِ يهدرُ طاقةً أقلَّ في صورةِ حرارة؟',
          o: [
            'مصباحُ الفلورسنت؛ لأنّه يرفعُ درجةَ حرارةِ المقياسِ أقلَّ من المصباحِ الأصفرِ المتوهّج.',
            'المصباحُ الأصفرُ المتوهّج؛ لأنّه يرفعُ درجةَ الحرارةِ أكثر.',
            'كلا المصباحينِ يهدرانِ مقدارَ الحرارةِ نفسَه.'
          ],
          a: 0,
          ex: 'مصباحُ الفلورسنت؛ لأنّه يرفعُ درجةَ حرارةِ المقياسِ أقلَّ من المصباحِ الأصفرِ المتوهّج.'
        },
        {
          p: 'أتواصل: أيُّ أنواعِ المصابيحِ الكهربائيةِ يمكنُ التوصيةُ باستخدامِه لمن يرغبُ في توفيرِ الطاقة؟',
          o: [
            'مصباحُ الفلورسنت (أو المصابيحُ الموفّرةُ للطاقة)؛ لأنّه يحوّلُ جزءًا أكبرَ من الطاقةِ إلى ضوءٍ ويهدرُ حرارةً أقلّ.',
            'المصباحُ الأصفرُ المتوهّج؛ لأنّه يبعثُ حرارةً عاليةً جدًّا.',
            'لا يوجدُ فرقٌ بينَ أنواعِ المصابيحِ في استهلاكِ الطاقة.'
          ],
          a: 0,
          ex: 'مصباحُ الفلورسنت (أو المصابيحُ الموفّرةُ للطاقة)؛ لأنّه يحوّلُ جزءًا أكبرَ من الطاقةِ إلى ضوءٍ ويهدرُ حرارةً أقلّ.'
        }
      ]
    }
  ],
  concl:
    '<p><b>أستنتج: أيُّ أنواعِ المصابيحِ يهدرُ طاقةً أقلَّ في صورةِ حرارة؟</b><br>مصباحُ الفلورسنت؛ لأنّه يرفعُ درجةَ حرارةِ المقياسِ أقلَّ من المصباحِ الأصفرِ المتوهّج.</p>' +
    '<p><b>أتواصل: أيُّ أنواعِ المصابيحِ الكهربائيةِ يمكنُ التوصيةُ باستخدامِه لمن يرغبُ في توفيرِ الطاقة؟</b><br>مصباحُ الفلورسنت (أو المصابيحُ الموفّرةُ للطاقة)؛ لأنّه يحوّلُ جزءًا أكبرَ من الطاقةِ إلى ضوءٍ ويهدرُ حرارةً أقلّ.</p>',
  more: 'أيُّ المصابيحِ يُفضّلُ استخدامُه في المنازلِ التي تستخدمُ المكيّفاتِ الهوائية: الصفراءُ أم الفلورسنت؟ أكتبُ توقّعي، وأصمّمُ تجربةً لاختبارِ ذلك.'
});


