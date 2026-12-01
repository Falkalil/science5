// ===== تجربة ١: كيف تبدو الخلايا؟ — العلوم · الصف السادس · ص ٢٣ =====
import {
  startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx,
  addNote, openMicro, makeMicroscope, makeMagnifier, lenses, lensPose, blob,
  canvasTex, noise, glassMaterial, shadowAll, RoundedBoxGeometry
} from '../../engine/ui.js';

function buildCorkTextures() {
  const colorMap = canvasTex(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#c69a67');
    g.addColorStop(0.5, '#b68652');
    g.addColorStop(1, '#9e6f3e');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 35000, '#6e4722', 0.06, 0.24, 1, 3);
    noise(c, w, h, 24000, '#e3be8f', 0.05, 0.2, 1, 2.5);
    for (let i = 0; i < 420; i++) {
      c.globalAlpha = R(0.06, 0.22);
      c.fillStyle = R(0, 1) > 0.45 ? '#7c5129' : '#d8b182';
      c.beginPath();
      c.ellipse(R(0, w), R(0, h), R(4, 22), R(2, 10), R(-0.3, 0.3), 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 950; i++) {
      const x = R(0, w), y = R(0, h);
      c.globalAlpha = R(0.28, 0.72);
      c.fillStyle = '#3f240e';
      c.beginPath();
      c.ellipse(x, y, R(1.5, 9), R(0.8, 3.2), R(-0.25, 0.25), 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.16;
      c.strokeStyle = '#efd2aa';
      c.lineWidth = 1;
      c.stroke();
    }
    c.globalAlpha = 1;
  });

  const bumpMap = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 22000, '#444444', 0.1, 0.35, 1, 2.5);
    noise(c, w, h, 18000, '#bbbbbb', 0.08, 0.28, 1, 2);
    for (let i = 0; i < 650; i++) {
      c.globalAlpha = R(0.3, 0.8);
      c.fillStyle = '#1b1b1b';
      c.beginPath();
      c.ellipse(R(0, w), R(0, h), R(1, 5.5), R(0.6, 2.2), R(-0.2, 0.2), 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }, false);

  return { colorMap, bumpMap };
}

function buildCorkSpecimen() {
  const { colorMap, bumpMap } = buildCorkTextures();
  const dish = new THREE.Group();
  const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.6, 0.22, 64), glassMaterial(0xd8ecea, 0.12));
  dishBase.position.y = 0.11;
  dish.add(dishBase);
  const dishRim = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.9, 64, 1, true), glassMaterial(0xd8ecea, 0.22));
  dishRim.position.y = 0.45;
  dish.add(dishRim);
  scene.add(dish);
  objs.dish = dish;

  const geo = new THREE.CylinderGeometry(2.35, 2.55, 2.1, 72, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x), r = Math.hypot(x, z);
    if (r > 0.2) {
      const wobble = 1 + 0.065 * Math.sin(a * 5 + y * 1.7) + 0.045 * Math.cos(a * 9 - y * 2.3) + 0.025 * Math.sin(a * 17);
      pos.setX(i, x * wobble);
      pos.setZ(i, z * wobble);
    }
    if (Math.abs(y) > 0.95) pos.setY(i, y + 0.05 * Math.sin(x * 2.4) * Math.cos(z * 2.4));
  }
  geo.computeVertexNormals();

  const cork = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: colorMap, bumpMap, bumpScale: 0.18, roughnessMap: bumpMap, roughness: 0.88, metalness: 0.02
  }));
  cork.position.set(0, 1.28, 0);
  shadowAll(cork);
  scene.add(cork);
  objs.cork = cork;
  blob(cork, 3.1, 0.45, true);
}

function buildPreparedSlide() {
  const tray = new THREE.Mesh(
    new RoundedBoxGeometry(7.6, 0.28, 3.4, 2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x2f353b, roughness: 0.55 })
  );
  tray.position.set(13.5, 0.14, 11.5);
  tray.rotation.y = -0.22;
  shadowAll(tray);
  scene.add(tray);

  const slide = new THREE.Group();
  slide.add(new THREE.Mesh(new RoundedBoxGeometry(6.5, 0.12, 2.3, 1, 0.04), glassMaterial(0xdcf5f2, 0.3)));

  const lblTex = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#faf7ef';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#14a89a';
    c.lineWidth = 8;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#113a36';
    c.font = 'bold 34px Tajawal, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('مقطع فلّين', w / 2, h / 2 - 12);
    c.fillStyle = '#555';
    c.font = '600 22px Tajawal, sans-serif';
    c.fillText('شريحة جاهزة', w / 2, h / 2 + 24);
  });
  const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.95), new THREE.MeshStandardMaterial({ map: lblTex, roughness: 0.75 }));
  labelMesh.rotation.x = -Math.PI / 2;
  labelMesh.position.set(2.15, 0.068, 0);
  slide.add(labelMesh);

  const sliceTex = canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(182, 134, 74, 0.72)';
    c.beginPath();
    c.ellipse(w / 2, h / 2, w * 0.36, h * 0.32, 0.2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(110, 68, 28, 0.55)';
    c.lineWidth = 2;
    for (let y = h * 0.24; y < h * 0.76; y += 11) {
      for (let x = w * 0.2; x < w * 0.8; x += 14) {
        if (Math.hypot(x - w / 2, y - h / 2) < w * 0.31) c.strokeRect(x + ((y / 11) % 2) * 5, y, 12, 9);
      }
    }
  });
  const sampleSlice = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: sliceTex, transparent: true, roughness: 0.6 }));
  sampleSlice.rotation.x = -Math.PI / 2;
  sampleSlice.position.set(-0.35, 0.066, 0);
  slide.add(sampleSlice);

  const coverSlip = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.03, 1.75), glassMaterial(0xffffff, 0.24));
  coverSlip.position.set(-0.35, 0.082, 0);
  slide.add(coverSlip);

  slide.position.set(13.5, 0.35, 11.5);
  slide.rotation.y = -0.22;
  shadowAll(slide);
  scene.add(slide);
  objs.slide = slide;
  blob(slide, 2.8, 0.35, true);
}

function drawCorkUnderMicroscope(ctx, S, mag) {
  const cx = S / 2;
  const bg = ctx.createRadialGradient(cx, cx, S * 0.05, cx, cx, S * 0.5);
  bg.addColorStop(0, '#f5e1b8');
  bg.addColorStop(0.7, '#dfb97c');
  bg.addColorStop(1, '#a97a3e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const scale = mag === 10 ? 1 : 3.2;
  const cellW = 46 * scale, cellH = 34 * scale;
  const cols = Math.ceil(S / cellW) + 3, rows = Math.ceil(S / cellH) + 3;
  let seed = 4219;
  const nextR = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  for (let r = -1; r < rows; r++) {
    const rowShift = (r % 2) * (cellW * 0.48);
    for (let c = -1; c < cols; c++) {
      const x = c * cellW + rowShift + (nextR() - 0.5) * 7 * scale;
      const y = r * cellH + (nextR() - 0.5) * 5 * scale;
      const w = cellW * (0.9 + nextR() * 0.18), h = cellH * (0.88 + nextR() * 0.2);

      const lum = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 2, x + w * 0.5, y + h * 0.5, w * 0.65);
      lum.addColorStop(0, '#faedd0');
      lum.addColorStop(0.72, '#e6c286');
      lum.addColorStop(1, '#b68344');

      ctx.fillStyle = lum;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8 * scale);
      ctx.fill();

      ctx.strokeStyle = '#5e3916';
      ctx.lineWidth = mag === 10 ? 3.2 : 8.5;
      ctx.stroke();

      if (mag === 40) {
        ctx.strokeStyle = 'rgba(255, 240, 205, 0.55)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 18);
        ctx.stroke();
      }
    }
  }
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = nextR() > 0.5 ? 'rgba(85,48,16,0.12)' : 'rgba(255,250,235,0.16)';
    ctx.beginPath();
    ctx.arc(nextR() * S, nextR() * S, 1 + nextR() * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

const corkMicroSample = {
  k: 'cork',
  name: 'مقطع من الفلّين',
  draw: drawCorkUnderMicroscope,
  labels: {
    10: [
      [0.34, 0.36, 0.22, 0.22, 'خلايا متراصّة'],
      [0.64, 0.52, 0.78, 0.38, 'جدار الخليّة'],
      [0.50, 0.66, 0.66, 0.80, 'تجويف الخليّة']
    ],
    40: [
      [0.39, 0.33, 0.23, 0.20, 'جدار الخليّة'],
      [0.52, 0.49, 0.73, 0.35, 'تجويف الخليّة (فراغ)'],
      [0.34, 0.64, 0.24, 0.79, 'خلايا متراصّة']
    ]
  }
};

const POS = {
  cork: [0, 1.28, 12],
  dish: [0, 0, 12],
  mag1: [6.8, 0.35, 16.5],
  rotMag1: [-Math.PI / 2, 0, 0.45],
  mag2: [-5.5, 0.35, 17.5],
  rotMag2: [-Math.PI / 2, 0, -0.55],
  slide: [13.5, 0.35, 11.5],
  mic: [-11.5, 0, 5.5]
};

startLab({
  short: 'كيف تبدو الخلايا؟',
  title: 'كيف تبدو الخلايا؟',
  page: 23,
  materials: ['قطعةٌ من الفلّين', 'عدستان مكبّرتان', 'شريحةٌ جاهزةٌ لمقطعٍ من الفلّين', 'مجهرٌ مركّب'],
  safety: 'أتعاملُ مع الشريحةِ الزجاجيّةِ والعدساتِ المكبّرةِ والمجهرِ المركّبِ بحذرٍ ولطف.',
  hyp: {
    lead: '«الخلايا هي وحداتُ البناءِ في المخلوقاتِ الحيّةِ جميعِها، والفلّينُ مادّةٌ نباتيّةٌ مأخوذةٌ من لحاءِ شجرةِ البلوط.»',
    q: 'عندَ فحصِ قطعةِ الفلّينِ بالمجهرِ المركّبِ سألاحظُ أنَّها تتكوّنُ من …',
    opts: [
      { k: 'a', t: 'صناديقَ وحجراتٍ صغيرةٍ متراصّةٍ (خلايا)' },
      { k: 'b', t: 'كتلةٍ ملساءَ مصمتةٍ لا تحتوي على وحدات' }
    ],
    good: 'a'
  },
  overview: [[2, 34, 62], [0, 6, 10]],
  build() {
    buildCorkSpecimen();
    objs.dish.position.set(...POS.dish);
    objs.cork.position.set(...POS.cork);

    const m1 = makeMagnifier();
    m1.group.position.set(...POS.mag1);
    m1.group.rotation.set(...POS.rotMag1);
    objs.mag1 = m1.group;
    blob(m1.group, 3.2, 0.4, true);

    const m2 = makeMagnifier();
    m2.group.position.set(...POS.mag2);
    m2.group.rotation.set(...POS.rotMag2);
    objs.mag2 = m2.group;
    blob(m2.group, 3.2, 0.4, true);

    const L1 = { m: m1, target: V3(...POS.cork), dist: 4.5, fov: 20, k: 0, dim: 1 };
    const L2 = { m: m2, target: V3(...POS.cork), dist: 4.2, fov: 11, k: 0, dim: 0.94 };
    lenses.push(L1, L2);
    objs._L1 = L1;
    objs._L2 = L2;

    buildPreparedSlide();

    const mic = makeMicroscope();
    mic.group.position.set(...POS.mic);
    mic.group.rotation.y = 0.34;
    objs.mic = mic.group;
    blob(mic.group, 7.2, 0.62, false);
  },
  steps: [
    {
      title: 'ألاحظُ قطعةَ الفلّينِ بالعينِ المجرّدة',
      text: 'أتفحّصُ قطعةَ الفلّينِ بالعينِ المجرّدة، وألاحظُ شكلَها وملمسَها ولونَها. هل يبدو مصدرُ الفلّينِ حيوانًا أم نباتًا؟',
      hint: 'قطعةِ الفلّين',
      cam: [[1, 14, 28], [0, 1.5, 12]],
      target: () => objs.cork,
      async run() {
        sfx('tap');
        await moveTo(objs.cork, [0, 3.2, 12], 700, [0.28, 0.4, 0]);
        await moveTo(objs.cork, [0, 3.2, 12], 1200, [0.22, Math.PI * 1.15, -0.1]);
        await moveTo(objs.cork, POS.cork, 750, [0, Math.PI * 2, 0]);
        objs.cork.rotation.set(0, 0, 0);
        addNote('١. العين المجرّدة (قطعة الفلّين)', 'قطعةٌ خفيفةٌ بنيّةُ اللونِ، ذاتُ ملمسٍ خشنٍ ومسامَّ دقيقةٍ، مصدرُها نباتيٌّ (لحاءُ شجرةِ البلوط).');
      },
      q: [{
        p: 'بناءً على ملاحظتِك لشكلِ قطعةِ الفلّينِ وملمسِها ولونِها، هل يبدو مصدرُ الفلّينِ حيوانًا أم نباتًا؟',
        o: ['نباتًا (يُستخرجُ من لحاءِ شجرةِ البلوط)', 'حيوانًا (يتكوّنُ من أليافٍ حيوانيّة)', 'صخرًا معدنيًّا غيرَ حيّ'],
        a: 0,
        ex: 'الفلّينُ مادّةٌ نباتيّةٌ تُؤخذُ من لحاءِ شجرةِ البلوط، ولونُه البنيُّ وملمسُه الخشنُ المساميُّ يدلّانِ على مصدرِه النباتيّ.'
      }]
    },
    {
      title: 'ألاحظُ بالعدسةِ المكبّرةِ ثمّ بالعدستينِ معًا',
      text: 'أتفحّصُ قطعةَ الفلّينِ باستخدامِ عدسةٍ مكبّرةٍ واحدةٍ، ثمّ أستخدمُ العدستينِ المكبّرتينِ معًا لمحاولةِ تكبيرِ الصورةِ بقدرٍ أكبر، وأحدّدُ الصعوباتِ التي تواجهُني.',
      hint: 'العدسةِ المكبّرة',
      cam: [[2, 16, 30], [0, 1.6, 12]],
      target: () => objs.mag1,
      async run() {
        const corkTarget = V3(0, 1.8, 12), camPos = [2, 16, 30];
        const pose1 = lensPose(corkTarget, camPos, 0.34);
        objs._L1.target.copy(corkTarget); objs._L1.dist = 4.6; objs._L1.fov = 21;
        await carry(objs.mag1, pose1.p, pose1.r, { h: 5, ms: 1100 });
        await tween(450, (t) => { objs._L1.k = t; });
        await wait(1100);

        const poseBack = lensPose(corkTarget, camPos, 0.24), poseFront = lensPose(corkTarget, camPos, 0.45);
        objs._L2.target.copy(corkTarget); objs._L2.dist = 4.2; objs._L2.fov = 11.5;
        await moveTo(objs.mag1, poseBack.p, 650, poseBack.r);
        await carry(objs.mag2, poseFront.p, poseFront.r, { h: 5, ms: 1000 });
        await tween(400, (t) => { objs._L2.k = t; });
        await tween(1400, (t) => {
          objs.mag2.position.x = poseFront.p.x + Math.sin(t * Math.PI * 6) * 0.22;
          objs.mag2.position.y = poseFront.p.y + Math.cos(t * Math.PI * 5) * 0.16;
          objs._L2.dim = 0.85 + 0.12 * Math.sin(t * Math.PI * 4);
        });
        addNote('٢أ. عدسة مكبّرة واحدة', 'ظهرتْ مسامُّ وتجاويفُ وفجواتٌ صغيرةٌ بوضوحٍ أكبر، لكنّها لم تصلْ لرؤيةِ الخلايا الفرديّة.');
        addNote('٢ب. عدستان مكبّرتان معًا', 'زادَ التكبيرُ قليلًا، لكن واجهتُ صعوبةً في تثبيتِ العدستينِ وضبطِ وضوحِ الصورةِ وضيقِ مجالِ الرؤية.');
      },
      q: [
        {
          p: 'ما التفاصيلُ التي شاهدتَها في قطعةِ الفلّينِ عندَ استخدامِ العدسةِ المكبّرةِ الواحدة؟',
          o: ['مسامُّ وتجاويفُ وتعرّجاتٌ دقيقةٌ أكثرُ وضوحًا من العينِ المجرّدة', 'خلايا واضحةُ الجدرانِ والنّوى بدقّةٍ عالية', 'سطحٌ أملسُ تمامًا خالٍ من أيِّ فجوات'],
          a: 0,
          ex: 'تُظهرُ العدسةُ المكبّرةُ المسامَّ والفجواتِ الدقيقةَ في الفلّينِ بوضوحٍ أكبر، لكنّ قوّةَ تكبيرِها محدودة.'
        },
        {
          p: 'ما الصعوباتُ التي تواجهُك عندَ استخدامِ العدستينِ المكبّرتينِ معًا لمحاولةِ زيادةِ التكبير؟',
          o: ['صعوبةُ تثبيتِهما وضبطِ البُعدِ البؤريِّ ممّا يسبّبُ تشوّشَ الصورةِ وضيقَ مجالِ الرؤية', 'اختفاءُ الضوءِ من المختبرِ تمامًا', 'تغيّرُ لونِ الفلّينِ إلى الأزرق'],
          a: 0,
          ex: 'تثبيتُ عدستينِ باليدِ وضبطُ المسافةِ بينهما صعبٌ، فتصبحُ الصورةُ مشوّشةً وغيرَ مستقرّة.'
        }
      ],
      async after() {
        await tween(350, (t) => { objs._L1.k = 1 - t; objs._L2.k = 1 - t; });
        await Promise.all([
          carry(objs.mag1, POS.mag1, POS.rotMag1, { h: 5, ms: 900 }),
          carry(objs.mag2, POS.mag2, POS.rotMag2, { h: 5, ms: 900 })
        ]);
      }
    },
    {
      title: 'أقارنُ الشريحةَ الجاهزةَ بقطعةِ الفلّين',
      text: 'أتفحّصُ الشريحةَ الجاهزةَ لمقطعٍ من الفلّينِ باستخدامِ العدسةِ المكبّرة، وأقارنُها بقطعةِ الفلّينِ السابقة، وأبيّنُ الفرقَ بينهما.',
      hint: 'الشريحةِ الجاهزة',
      cam: [[14.5, 14, 25], [13.2, 0.5, 11.5]],
      target: () => objs.slide,
      async run() {
        const slideTarget = V3(13.15, 0.45, 11.5), camPos = [14.5, 14, 25];
        const pose = lensPose(slideTarget, camPos, 0.35);
        objs._L1.target.copy(slideTarget); objs._L1.dist = 4.2; objs._L1.fov = 20;
        await carry(objs.mag1, pose.p, pose.r, { h: 5, ms: 1000 });
        await tween(450, (t) => { objs._L1.k = t; });
        await wait(1200);
        addNote('٣. الشريحة الجاهزة بالعدسة المكبّرة', 'الشريحةُ الجاهزةُ مقطعٌ رقيقٌ جدًّا من الفلّينِ ينفذُ عبرَه الضوءُ، بخلافِ قطعةِ الفلّينِ السميكةِ المعتمة.');
      },
      q: [{
        p: 'ما الفرقُ بينَ الشريحةِ الجاهزةِ لمقطعِ الفلّينِ وقطعةِ الفلّينِ السابقةِ عندَ فحصِهما بالعدسةِ المكبّرة؟',
        o: ['الشريحةُ الجاهزةُ مقطعٌ رقيقٌ جدًّا ينفذُ عبرَه الضوءُ، بينما قطعةُ الفلّينِ سميكةٌ ومعتمة', 'الشريحةُ الجاهزةُ مأخوذةٌ من حيوانٍ، بينما القطعةُ من نبات', 'قطعةُ الفلّينِ شفّافةٌ أكثرُ من الشريحةِ الجاهزة'],
        a: 0,
        ex: 'تُحضَّرُ الشريحةُ الجاهزةُ بتقطيعِ الفلّينِ إلى شريحةٍ رقيقةٍ جدًّا تسمحُ بمرورِ الضوءِ لرؤيةِ بنيتِها الداخليّة.'
      }],
      async after() {
        await tween(350, (t) => { objs._L1.k = 1 - t; });
        await carry(objs.mag1, POS.mag1, POS.rotMag1, { h: 5, ms: 900 });
      }
    },
    {
      title: 'ألاحظُ الشريحةَ الجاهزةَ بالمجهرِ المركّب',
      text: 'أضعُ الشريحةَ الجاهزةَ على مسرحِ المجهرِ المركّب، وأتفحّصُها بقوّةِ التكبيرِ الصغرى (١٠×) ثمّ بقوّةِ التكبيرِ الكبرى (٤٠×)، وأصفُ ما أرى.',
      hint: 'المجهرِ المركّب',
      cam: [[-3, 24, 34], [-9, 10, 7]],
      target: () => objs.mic,
      async run() {
        const stageWorld = objs.mic.localToWorld(V3(0, 9.43, 1.2));
        await carry(objs.slide, stageWorld, [0, objs.mic.rotation.y, 0], { h: 9, ms: 1400 });
        sfx('clink');
        await wait(300);
        await camTo([-7.5, 29.5, 16.5], [-11, 21.5, 7], 1100);
        await openMicro([corkMicroSample], { title: 'فحصُ شريحةِ مقطعِ الفلّينِ بالمجهرِ المركّب' });
        addNote('٤. المجهر المركّب (١٠× و ٤٠×)', 'تظهرُ خلايا الفلّينِ على هيئةِ صناديقَ وحجراتٍ صغيرةٍ متراصّةٍ تشبهُ قرصَ العسلِ ولها جدرانٌ واضحةٌ وتجاويفُ فارغة.');
      },
      q: [{
        p: 'ماذا شاهدتَ في شريحةِ الفلّينِ عندَ فحصِها بالمجهرِ المركّبِ بقوّةِ التكبيرِ الصغرى ثمّ الكبرى؟',
        o: ['صناديقَ وحجراتٍ صغيرةً متراصّةً ذاتَ جدرانٍ واضحةٍ تُسمّى الخلايا', 'خيوطًا طويلةً تسبحُ وتتحرّكُ باستمرار', 'أليافًا معدنيّةً لامعةً غيرَ منتظمة'],
        a: 0,
        ex: 'تُظهرُ قوّةُ التكبيرِ الصغرى شبكةً من الصناديقِ المتراصّة، وتكشفُ قوّةُ التكبيرِ الكبرى تفاصيلَ جدرانِ الخلايا وتجاويفِها بوضوح.'
      }]
    }
  ],
  concl: '<p><b>أفسّرُ البيانات:</b> ما المعلوماتُ التي كنتُ أستغني عنها مقابلَ رؤيةِ تفاصيلَ أكثرَ تحتَ المجهرِ المركّبِ عندَ تكبيرِ عيّنةِ الفلّينِ أكثرَ فأكثر؟</p><p>كلّما زادَ التكبيرُ رأيتُ تفاصيلَ الخلايا (صناديقَ صغيرةً متراصّةً ذاتَ جدرانٍ واضحة) بوضوحٍ أكبر، لكنّني أرى جزءًا أصغرَ من العيّنةِ وأفقدُ رؤيةَ الشكلِ العامِّ للقطعة.</p>',
  more: 'هل يمكنُني استخدامُ المجهرِ المركّبِ للتعرّفِ على خلايا عيّناتٍ أخرى؟ أعيدُ الاستقصاءَ باستخدامِ عيّناتٍ مختلفةٍ وشرائحَ جاهزةٍ مختلفة (مثل خلايا البصل أو ورق النبات أو خلايا الخدّ)، وأقارنُ بين مشاهداتي.'
});
