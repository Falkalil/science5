// ===== تجربة ٢: فيمَ تختلفُ الخلايا النباتيةُ عن الحيوانية؟ — العلوم · الصف السادس · ص ٣٣ =====
import {
  startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx,
  addNote, openMicro, makeMicroscope, makeDropper, Beaker, blob,
  canvasTex, glassMaterial, steel, blackPlastic, shadowAll, RoundedBoxGeometry
} from '../../engine/ui.js';

function makeSlide(label, x, z) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(6.5, 0.12, 2.3, 1, 0.04), glassMaterial(0xdcf5f2, 0.28)));
  const tex = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#faf7ef'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#14a89a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#113a36'; c.font = 'bold 34px Tajawal, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, w / 2, h / 2);
  });
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.95), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
  lbl.rotation.x = -Math.PI / 2; lbl.position.set(2.15, 0.068, 0); g.add(lbl);

  const dropWater = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    glassMaterial(0x88d4ff, 0.35)
  );
  dropWater.scale.set(1.2, 0.22, 1.2);
  dropWater.position.set(-0.35, 0.062, 0);
  dropWater.visible = false;
  g.add(dropWater);

  const specimen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x3b8c3e, roughness: 0.5, transparent: true, opacity: 0.9 })
  );
  specimen.rotation.x = -Math.PI / 2;
  specimen.position.set(-0.35, 0.068, 0);
  specimen.visible = false;
  g.add(specimen);

  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.03, 1.75), glassMaterial(0xffffff, 0.24));
  cover.position.set(-0.35, 0.085, 0);
  cover.visible = false;
  g.add(cover);

  g.position.set(x, 0.12, z);
  shadowAll(g);
  scene.add(g);
  blob(g, 2.7, 0.32, true);
  return { group: g, dropWater, specimen, cover };
}

function buildElodeaBeaker() {
  const b = new Beaker({ r: 3.4, h: 9.2, max: 250 });
  b.group.position.set(13, 0, 10);
  b.setMl(180);
  scene.add(b.group);
  blob(b.group, 3.8, 0.45, false);

  // أغصان نبات الإلوديا داخل الماء
  const plant = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f8a36, roughness: 0.45, side: THREE.DoubleSide });
  for (let s = 0; s < 3; s++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 10), leafMat);
    stem.position.set((s - 1) * 0.75, 3.5, (s % 2 - 0.5) * 0.7);
    stem.rotation.z = (s - 1) * 0.12;
    plant.add(stem);
    for (let y = 1.2; y <= 6.2; y += 0.55) {
      for (let k = 0; k < 3; k++) {
        const a = y * 1.4 + k * (Math.PI * 2 / 3);
        const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 1.15), leafMat);
        lf.position.set(stem.position.x + Math.cos(a) * 0.42, y, stem.position.z + Math.sin(a) * 0.42);
        lf.rotation.set(0.6, -a, 0);
        plant.add(lf);
      }
    }
  }
  plant.position.set(13, 0.4, 10);
  scene.add(plant);
  objs.elodeaBeaker = b.group;

  // ورقة إلوديا منفصلة قابلة للنقل
  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.3), leafMat);
  leaf.rotation.x = -Math.PI / 2;
  leaf.position.set(13, 5.2, 10);
  scene.add(leaf);
  objs.elodeaLeaf = leaf;
}

function buildTools() {
  // ملقط معدني
  const tweezers = new THREE.Group();
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 6.5), steel);
  arm1.position.set(0.16, 0, 0); arm1.rotation.y = -0.04;
  const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 6.5), steel);
  arm2.position.set(-0.16, 0, 0); arm2.rotation.y = 0.04;
  tweezers.add(arm1, arm2);
  tweezers.position.set(8.2, 0.2, 14.5);
  tweezers.rotation.y = 0.5;
  shadowAll(tweezers);
  scene.add(tweezers);
  blob(tweezers, 2.5, 0.3, true);
  objs.tweezers = tweezers;

  // قطّارة الماء
  const dropW = makeDropper();
  dropW.group.position.set(4.5, 0.3, 16.5);
  dropW.group.rotation.z = Math.PI / 2;
  dropW.liquid.material = new THREE.MeshPhysicalMaterial({ color: 0x9ce0ff, roughness: 0.2 });
  dropW.liquid.visible = true;
  objs.dropWater = dropW.group;
  objs._dropWaterParts = dropW;

  // زجاجة صبغة أزرق الميثيلين
  const stainBottle = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.25, 3.6, 32), glassMaterial(0x123e8a, 0.55));
  body.position.y = 1.8;
  const blueLiquid = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.5, 28), new THREE.MeshStandardMaterial({ color: 0x1557c0, roughness: 0.25 }));
  blueLiquid.position.y = 1.4;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.1, 24), blackPlastic);
  cap.position.y = 4.1;
  stainBottle.add(body, blueLiquid, cap);
  stainBottle.position.set(-4.5, 0, 16.5);
  shadowAll(stainBottle);
  scene.add(stainBottle);
  blob(stainBottle, 1.8, 0.4, false);
  objs.stainBottle = stainBottle;

  // مسحة قطنية لخلايا الخد
  const swab = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.2, 12), new THREE.MeshStandardMaterial({ color: 0xe6d3b3, roughness: 0.7 }));
  stick.rotation.z = Math.PI / 2;
  const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 6, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
  tip.rotation.z = Math.PI / 2; tip.position.x = 3.1;
  swab.add(stick, tip);
  swab.position.set(-1.0, 0.25, 17.5);
  swab.rotation.y = -0.35;
  shadowAll(swab);
  scene.add(swab);
  blob(swab, 2.4, 0.28, true);
  objs.swab = swab;
}

// رسم خلايا الإلوديا النباتية (مع حركة انسياب البلاستيدات الخضراء)
function drawElodea(ctx, S, mag, t) {
  const cx = S / 2;
  const bg = ctx.createRadialGradient(cx, cx, S * 0.05, cx, cx, S * 0.5);
  bg.addColorStop(0, '#eefae8');
  bg.addColorStop(1, '#bde0b4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const scale = mag === 10 ? 1 : 2.8;
  const cellW = 74 * scale, cellH = 38 * scale;
  const cols = Math.ceil(S / cellW) + 2, rows = Math.ceil(S / cellH) + 2;

  for (let r = -1; r < rows; r++) {
    const shift = (r % 2) * (cellW * 0.35);
    for (let c = -1; c < cols; c++) {
      const x = c * cellW + shift;
      const y = r * cellH;

      // السيتوبلازم والفجوة العصارية
      ctx.fillStyle = '#dff5d8';
      ctx.beginPath();
      ctx.roundRect(x, y, cellW, cellH, 6 * scale);
      ctx.fill();

      // الجدار الخلوي السميك والغشاء البلازمي
      ctx.strokeStyle = '#2d662e';
      ctx.lineWidth = mag === 10 ? 3.5 : 8;
      ctx.stroke();

      ctx.strokeStyle = '#6db56e';
      ctx.lineWidth = mag === 10 ? 1.4 : 3.2;
      ctx.beginPath();
      ctx.roundRect(x + 3 * scale, y + 3 * scale, cellW - 6 * scale, cellH - 6 * scale, 4 * scale);
      ctx.stroke();

      // الفجوة العصارية المركزية الكبيرة
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.roundRect(x + cellW * 0.18, y + cellH * 0.22, cellW * 0.64, cellH * 0.56, 10 * scale);
      ctx.fill();

      // البلاستيدات الخضراء تتحرك بانسياب سيتوبلازمي حول حواف الخلية
      const count = 11;
      for (let k = 0; k < count; k++) {
        const phase = (k / count + t * 0.08 + (r + c) * 0.13) % 1;
        let px, py;
        if (phase < 0.35) {
          px = x + cellW * (0.12 + (phase / 0.35) * 0.76);
          py = y + cellH * 0.16;
        } else if (phase < 0.5) {
          px = x + cellW * 0.88;
          py = y + cellH * (0.16 + ((phase - 0.35) / 0.15) * 0.68);
        } else if (phase < 0.85) {
          px = x + cellW * (0.88 - ((phase - 0.5) / 0.35) * 0.76);
          py = y + cellH * 0.84;
        } else {
          px = x + cellW * 0.12;
          py = y + cellH * (0.84 - ((phase - 0.85) / 0.15) * 0.68);
        }
        ctx.fillStyle = '#1f8a2c';
        ctx.beginPath();
        ctx.ellipse(px, py, 5.2 * scale, 3.4 * scale, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // النواة
      ctx.fillStyle = '#8fa856';
      ctx.beginPath();
      ctx.arc(x + cellW * 0.24, y + cellH * 0.5, 5.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// رسم خلايا الخدّ الحيوانية الملوّنة بأزرق الميثيلين
function drawCheekCells(ctx, S, mag) {
  const cx = S / 2;
  const bg = ctx.createRadialGradient(cx, cx, S * 0.05, cx, cx, S * 0.5);
  bg.addColorStop(0, '#eef5ff');
  bg.addColorStop(1, '#c8dcf5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const scale = mag === 10 ? 1 : 2.6;
  const cells = [
    [0.32, 0.34, 62, 48, 0.3],
    [0.56, 0.30, 58, 52, -0.4],
    [0.72, 0.52, 64, 46, 0.8],
    [0.44, 0.55, 68, 54, -0.2],
    [0.26, 0.64, 56, 48, 0.5],
    [0.60, 0.74, 60, 50, -0.6],
    [0.48, 0.42, 60, 50, 0.15]
  ];

  for (const [fx, fy, rx0, ry0, rot] of cells) {
    const x = fx * S, y = fy * S;
    const rx = rx0 * scale, ry = ry0 * scale;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // شكل غير منتظم للخلية الحيوانية (بدون جدار خلوي صلب)
    ctx.fillStyle = 'rgba(130, 178, 238, 0.45)';
    ctx.strokeStyle = '#2b5ca8';
    ctx.lineWidth = mag === 10 ? 2.4 : 5.5;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.25) {
      const mod = 1 + 0.12 * Math.sin(a * 3) + 0.08 * Math.cos(a * 5);
      const px = Math.cos(a) * rx * mod;
      const py = Math.sin(a) * ry * mod;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // حبيبات السيتوبلازم
    ctx.fillStyle = 'rgba(43, 92, 168, 0.25)';
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, d = (i % 5) * rx * 0.14;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 1.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // النواة الواضحة المصبوغة بالأزرق الداكن
    ctx.fillStyle = '#183c7a';
    ctx.beginPath();
    ctx.arc(rx * 0.1, -ry * 0.05, 11 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

const elodeaSample = {
  k: 'elodea',
  name: 'خلايا نبات الإلوديا',
  live: true,
  draw: drawElodea,
  labels: {
    10: [
      [0.32, 0.36, 0.20, 0.22, 'جدار خلوي'],
      [0.54, 0.48, 0.74, 0.34, 'بلاستيدات خضراء'],
      [0.44, 0.62, 0.64, 0.78, 'فجوة عصارية']
    ],
    40: [
      [0.28, 0.33, 0.18, 0.19, 'جدار خلوي'],
      [0.62, 0.42, 0.78, 0.28, 'بلاستيدات خضراء'],
      [0.48, 0.52, 0.74, 0.66, 'فجوة عصارية كبيرة'],
      [0.36, 0.54, 0.20, 0.74, 'نواة']
    ]
  }
};

const cheekSample = {
  k: 'cheek',
  name: 'خلايا الخدّ (حيوانية)',
  draw: drawCheekCells,
  labels: {
    10: [
      [0.46, 0.54, 0.24, 0.32, 'نواة'],
      [0.54, 0.58, 0.76, 0.44, 'غشاء بلازمي'],
      [0.42, 0.60, 0.26, 0.76, 'سيتوبلازم']
    ],
    40: [
      [0.50, 0.41, 0.26, 0.24, 'نواة'],
      [0.64, 0.46, 0.80, 0.34, 'غشاء بلازمي'],
      [0.42, 0.48, 0.24, 0.68, 'سيتوبلازم']
    ]
  }
};

startLab({
  short: 'الخلايا النباتية والحيوانية',
  title: 'فيمَ تختلفُ الخلايا النباتيةُ عن الحيوانية؟',
  page: 33,
  materials: ['ورقةُ نباتِ الإلوديا', 'قطّارةٌ وماء', 'صبغةُ أزرقِ الميثيلين', 'مسحةٌ قطنيّة لخلايا الخدّ', 'شريحتان زجاجيّتان وأغطية', 'مجهرٌ مركّب'],
  safety: 'أتخلّصُ من المسحةِ القطنيّةِ فورَ استخدامِها، وأتعاملُ مع الشرائحِ الزجاجيّةِ والصبغةِ بحذر.',
  hyp: {
    lead: '«تحتوي الخلايا النباتيةُ على تراكيبَ تساعدُ النباتَ على صنعِ غذائِه ودعمِ جسمِه لا توجدُ في الخلايا الحيوانية.»',
    q: 'تتميّزُ الخليّةُ النباتيّةُ عن الخليّةِ الحيوانيّةِ بوجودِ …',
    opts: [
      { k: 'a', t: 'جدارٍ خلويٍّ وبلاستيداتٍ خضراءَ وفجوةٍ عصاريةٍ كبيرة' },
      { k: 'b', t: 'نواةٍ وغشاءٍ بلازميٍّ وسيتوبلازم فقط' }
    ],
    good: 'a'
  },
  overview: [[2, 35, 62], [0, 6, 10]],
  build() {
    buildElodeaBeaker();
    buildTools();
    objs._sPlant = makeSlide('إلوديا (نبات)', 4.5, 11.5);
    objs._sAnimal = makeSlide('خدّ (حيوان)', -2.0, 11.5);
    objs._sAnimal.specimen.material = new THREE.MeshStandardMaterial({ color: 0x3b78d8, roughness: 0.4, transparent: true, opacity: 0.75 });

    const mic = makeMicroscope();
    mic.group.position.set(-12, 0, 5.5);
    mic.group.rotation.y = 0.34;
    objs.mic = mic.group;
    blob(mic.group, 7.2, 0.62, false);
  },
  steps: [
    {
      title: 'أُحضّرُ شريحةَ الخليّةِ النباتيّة (الإلوديا)',
      text: 'أضعُ قطرةَ ماءٍ على الشريحةِ الأولى، ثمّ أستخدمُ الملقطَ لوضعِ ورقةٍ صغيرةٍ من نباتِ الإلوديا فوقَها وأغطّيها بغطاءِ الشريحة.',
      hint: 'ورقةِ الإلوديا',
      cam: [[8, 16, 26], [8, 1.5, 11.5]],
      target: () => objs.elodeaBeaker,
      async run() {
        await carry(objs.dropWater, [4.15, 3.2, 11.5], [0, 0, 0], { h: 5, ms: 900 });
        sfx('drip');
        objs._sPlant.dropWater.visible = true;
        await carry(objs.dropWater, [4.5, 0.3, 16.5], [0, 0, Math.PI / 2], { h: 4, ms: 700 });

        await carry(objs.tweezers, [13, 6.2, 10], [0.4, 0, 0], { h: 6, ms: 900 });
        await Promise.all([
          moveTo(objs.tweezers, [4.15, 2.2, 11.5], 1000, [0.4, 0, 0]),
          moveTo(objs.elodeaLeaf, [4.15, 0.19, 11.5], 1000, [-Math.PI / 2, 0, 0.2])
        ]);
        objs.elodeaLeaf.visible = false;
        objs._sPlant.specimen.visible = true;
        objs._sPlant.cover.visible = true;
        sfx('tap');
        await carry(objs.tweezers, [8.2, 0.2, 14.5], [0, 0.5, 0], { h: 4, ms: 750 });
        addNote('١. تحضير عيّنة الإلوديا', 'وُضعت ورقة إلوديا خضراء رقيقة في قطرة ماء على الشريحة الزجاجية.');
      },
      q: [{
        p: 'لماذا نضعُ قطرةَ ماءٍ على الشريحةِ الزجاجيّةِ قبلَ وضعِ ورقةِ الإلوديا؟',
        o: ['للحفاظِ على رطوبةِ الخلايا الحيّةِ وتسهيلِ نفاذِ الضوءِ عبرَ الشريحة', 'لإذابةِ الجدارِ الخلويِّ للنبات', 'لتغييرِ لونِ البلاستيداتِ إلى الأحمر'],
        a: 0,
        ex: 'الماءُ يحافظُ على حيويّةِ خلايا الإلوديا ويقلّلُ انكسارَ الضوءِ فتظهرُ التراكيبُ بوضوح.'
      }]
    },
    {
      title: 'أُحضّرُ شريحةَ الخليّةِ الحيوانيّة (خلايا الخدّ)',
      text: 'أمسحُ باطنَ الخدّ بلطفٍ بالمسحةِ القطنيّةِ وأنشرُ العيّنةَ على الشريحةِ الثانية، ثمّ أضيفُ قطرةً من صبغةِ أزرقِ الميثيلين لتلوينِ أجزاءِ الخليّة.',
      hint: 'المسحةِ القطنيّة',
      cam: [[-2, 15, 26], [-2, 1.5, 12]],
      target: () => objs.swab,
      async run() {
        await carry(objs.swab, [-2.35, 1.4, 11.5], [0, 0, -0.4], { h: 4, ms: 900 });
        await moveTo(objs.swab, [-1.9, 1.4, 11.5], 500, [0, 0, -0.4]);
        objs._sAnimal.dropWater.visible = true;
        await carry(objs.swab, [-1.0, 0.25, 17.5], [0, -0.35, 0], { h: 4, ms: 700 });

        await carry(objs.stainBottle, [-2.35, 3.8, 11.5], [0, 0, 2.5], { h: 6, ms: 1000 });
        sfx('drip');
        objs._sAnimal.specimen.visible = true;
        objs._sAnimal.cover.visible = true;
        await carry(objs.stainBottle, [-4.5, 0, 16.5], [0, 0, 0], { h: 5, ms: 850 });
        addNote('٢. تحضير خلايا الخدّ', 'لُوِّنت خلايا الخدّ بصبغة أزرق الميثيلين لإظهار النواة والغشاء البلازمي بوضوح.');
      },
      q: [{
        p: 'ما فائدةُ إضافةِ صبغةِ أزرقِ الميثيلينِ إلى شريحةِ خلايا الخدّ؟',
        o: ['تلوينُ النواةِ والغشاءِ البلازميِّ لتمييزِهما بوضوحٍ تحتَ المجهر', 'تزويدُ الخلايا بالغذاءِ لتنمو', 'تحويلُ الخليّةِ الحيوانيّةِ إلى نباتيّة'],
        a: 0,
        ex: 'خلايا الخدّ شفّافةٌ وعديمةُ اللون، فتصبغُ أزرقُ الميثيلين النواةَ بلونٍ داكنٍ يسهلُ رؤيتُه.'
      }]
    },
    {
      title: 'أفحصُ الشريحتينِ بالمجهرِ المركّبِ وأقارنُ بينهما',
      text: 'أضعُ الشريحتينِ على مسرحِ المجهرِ المركّب، وأفحصُ خلايا الإلوديا وخلايا الخدّ بقوّتَي التكبيرِ الصغرى (١٠×) والكبرى (٤٠×)، وأفعّلُ «أسماء الأجزاء» للمقارنة.',
      hint: 'المجهرِ المركّب',
      cam: [[-4, 24, 34], [-9, 10, 7]],
      target: () => objs.mic,
      async run() {
        const stageWorld = objs.mic.localToWorld(V3(0, 9.43, 1.2));
        await carry(objs._sPlant.group, stageWorld, [0, objs.mic.rotation.y, 0], { h: 9, ms: 1200 });
        sfx('clink');
        await camTo([-8, 29.5, 16.5], [-11.5, 21.5, 7], 1000);
        await openMicro([elodeaSample, cheekSample], {
          title: 'مقارنةُ الخلايا النباتيّةِ (الإلوديا) بالخلايا الحيوانيّةِ (الخدّ)'
        });
        addNote('٣. المقارنة تحت المجهر', 'خلايا الإلوديا منتظمة الشكل ولها جدار خلوي وبلاستيدات خضراء وفجوة عصارية كبيرة، بينما خلايا الخدّ غير منتظمة وتفتقر للجدار الخلوي والبلاستيدات.');
      },
      q: [
        {
          p: 'أيُّ التراكيبِ التاليةِ شاهدتَه في خلايا نباتِ الإلوديا ولم تشاهدْه في خلايا الخدّ؟',
          o: ['الجدارُ الخلويُّ والبلاستيداتُ الخضراءُ والفجوةُ العصاريّةُ الكبيرة', 'النواةُ والسيتوبلازمُ والغشاءُ البلازمي', 'الأهدابُ والأسواطُ المتحركة'],
          a: 0,
          ex: 'تتميّزُ الخليّةُ النباتيّةُ بوجودِ الجدارِ الخلويِّ الصلبِ والبلاستيداتِ الخضراءِ للقيامِ بالبناءِ الضوئيّ.'
        },
        {
          p: 'ما التراكيبُ المشتركةُ التي توجدُ في كلٍّ من الخليّةِ النباتيّةِ والخليّةِ الحيوانيّة؟',
          o: ['النواةُ والغشاءُ البلازميُّ والسيتوبلازم', 'البلاستيداتُ الخضراءُ والجدارُ الخلوي', 'الكلوروفيلُ فقط'],
          a: 0,
          ex: 'تشتركُ الخلايا النباتيّةُ والحيوانيّةُ في وجودِ النواةِ والغشاءِ البلازميِّ والسيتوبلازم.'
        }
      ]
    }
  ],
  concl: '<p><b>أستنتجُ:</b> تختلفُ الخلايا النباتيّةُ عن الخلايا الحيوانيّةِ في أنَّ للخليّةِ النباتيّةِ <b>جدارًا خلويًّا</b> يمنحُها شكلًا ثابتًا، و<b>بلاستيداتٍ خضراءَ</b> لصنعِ الغذاءِ، و<b>فجوةً عصاريّةً كبيرةً</b> لتخزينِ الماءِ والغذاء، بينما تفتقرُ الخليّةُ الحيوانيّةُ إلى هذه التراكيبِ الثلاثة.</p>',
  more: 'أفحصُ شرائحَ جاهزةً لخلايا نباتيّةٍ وحيوانيّةٍ أخرى (مثل بشرةِ البصلِ وخلايا الدمِ أو العضلات) وأقارنُ أشكالَها بوظائفِها.'
});
