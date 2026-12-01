// ===== كيف يمكنُ مقارنةُ المناطقِ الحيوية؟ — العلوم · الصف السادس · ص ١٤٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeSheet, makeCard, makeTape, makePencil, shadowAll } from '../../engine/ui.js';

const B = [
  { n: 'التايجا', sky: ['#9fb9d3', '#dfe8ef'], gnd: '#3e5b3a', clim: 'شتاءٌ باردٌ طويل، وصيفٌ قصير', soil: 'حمضيةٌ فقيرة', pl: [['صنوبر', '🌲'], ['تنّوب', '🌲']], an: [['الموظ', '🫎'], ['الذئب', '🐺']], loc: 'شمالُ كندا وروسيا وإسكندنافيا', reg: [[-100, 57, 30, 7], [60, 60, 55, 7], [20, 63, 12, 4]] },
  { n: 'التندرا', sky: ['#c9d6e2', '#eef3f7'], gnd: '#8c8f7a', clim: 'باردٌ جدًّا وجاف', soil: 'متجمّدةٌ معظمَ العام', pl: [['الأشنات', '🍂'], ['الطحالب', '🌱']], an: [['الرنّة', '🦌'], ['الثعلب القطبي', '🦊']], loc: 'أقصى الشمالِ قربَ القطب', reg: [[-100, 70, 35, 4], [70, 72, 60, 4]] },
  { n: 'الغاباتُ الاستوائيةُ المطيرة', sky: ['#7fa88a', '#cfe3c8'], gnd: '#244d24', clim: 'حارٌّ ورطب، والأمطارُ طوالَ العام', soil: 'رقيقةٌ فقيرة', pl: [['أشجارٌ عالية', '🌴'], ['السراخس', '🌿']], an: [['القرد', '🐒'], ['الببغاء', '🦜']], loc: 'حوضُ الأمازون ووسطُ أفريقيا وجنوبُ شرقِ آسيا', reg: [[-62, -4, 14, 9], [20, 0, 10, 6], [110, 0, 14, 6]] },
  { n: 'الغاباتُ المتساقطةُ الأوراق', sky: ['#a9c3dc', '#e9eef2'], gnd: '#6b5a2e', clim: 'أربعةُ فصولٍ معتدلة', soil: 'خصبة', pl: [['البلّوط', '🌳'], ['القيقب', '🍁']], an: [['الغزال', '🦌'], ['السنجاب', '🐿️']], loc: 'شرقُ أمريكا الشمالية وأوروبا وشرقُ آسيا', reg: [[-80, 40, 10, 7], [10, 50, 15, 5], [120, 38, 10, 6]] },
  { n: 'الصحارى', sky: ['#e8c98f', '#f7ecd6'], gnd: '#d9b26c', clim: 'حارٌّ جافّ، والأمطارُ قليلةٌ جدًّا', soil: 'رمليةٌ فقيرة', pl: [['الصبّار', '🌵'], ['النخيل', '🌴']], an: [['الجمل', '🐪'], ['الضبّ', '🦎']], loc: 'الصحراءُ الكبرى وشبهُ الجزيرةِ العربية', reg: [[10, 24, 25, 7], [47, 23, 9, 6], [133, -25, 12, 6]] },
  { n: 'الأراضي العشبية', sky: ['#b7cfe0', '#f1eedd'], gnd: '#a8a54a', clim: 'صيفٌ حارّ، وشتاءٌ بارد، وأمطارٌ متوسّطة', soil: 'خصبةٌ عميقة', pl: [['الأعشاب', '🌾'], ['أزهارٌ برّية', '🌼']], an: [['الحمار الوحشي', '🦓'], ['البيسون', '🦬']], loc: 'السافانا الأفريقية وسهولُ أمريكا الشمالية', reg: [[-100, 42, 10, 6], [25, -8, 12, 8], [-60, -32, 8, 6]] }
];
// قارّاتٌ مبسّطة (خطّ الطول، خطّ العرض)
const CONT = [
  [[-165, 68], [-140, 70], [-95, 72], [-75, 64], [-55, 52], [-80, 25], [-97, 18], [-83, 9], [-105, 22], [-118, 33], [-125, 48], [-165, 60]],
  [[-80, 10], [-60, 8], [-35, -7], [-40, -22], [-58, -38], [-70, -54], [-75, -40], [-72, -18], [-81, -3]],
  [[-10, 36], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -30], [19, -34], [12, -16], [9, 4], [-17, 14], [-17, 21]],
  [[-10, 36], [-9, 43], [0, 50], [8, 57], [22, 70], [60, 70], [100, 77], [140, 72], [180, 66], [160, 58], [135, 45], [122, 30], [108, 18], [104, 2], [95, 18], [78, 8], [70, 22], [57, 25], [50, 30], [35, 37], [28, 41], [14, 45], [3, 43]],
  [[114, -22], [130, -12], [143, -11], [153, -28], [146, -39], [130, -32], [116, -35]]
];
function drawMap(x, X, Y, W, H, b) {
  x.fillStyle = '#cfe6f5'; x.fillRect(X, Y, W, H); x.strokeStyle = '#7aa3c0'; x.lineWidth = 3; x.strokeRect(X, Y, W, H);
  const P = (lo, la) => [X + (lo + 180) / 360 * W, Y + (90 - la) / 180 * H];
  x.fillStyle = '#e9e2cf'; x.strokeStyle = '#a08f6a'; x.lineWidth = 2;
  CONT.forEach((poly) => { x.beginPath(); poly.forEach(([lo, la], i) => { const [px, py] = P(lo, la); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); x.stroke(); });
  if (b) { x.fillStyle = 'rgba(220,40,40,.65)'; b.reg.forEach(([lo, la, rx, ry]) => { const [px, py] = P(lo, la); x.beginPath(); x.ellipse(px, py, rx / 360 * W, ry / 180 * H, 0, 0, 7); x.fill(); }); }
  x.fillStyle = '#123'; x.font = `800 ${H * 0.09}px Tajawal`; x.textAlign = 'center'; x.fillText('خريطةُ العالم', X + W / 2, Y + H * 0.1);
}
function emoji(x, e, px, py, sz) { x.font = `${sz}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, px, py); }
function drawMural(x, w, h, b, k) {
  if (!b) return;
  const a = Math.min(1, k * 2.5);
  x.globalAlpha = a; const g = x.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, b.sky[0]); g.addColorStop(1, b.sky[1]); x.fillStyle = g; x.fillRect(w * 0.03, h * 0.12, w * 0.6, h * 0.5);
  x.fillStyle = b.gnd; x.beginPath(); x.moveTo(w * 0.03, h * 0.5); x.bezierCurveTo(w * 0.2, h * 0.44, w * 0.4, h * 0.54, w * 0.63, h * 0.47); x.lineTo(w * 0.63, h * 0.62); x.lineTo(w * 0.03, h * 0.62); x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#123'; x.font = `800 ${h * 0.075}px Tajawal`; x.textAlign = 'center'; x.fillText(b.n, w / 2, h * 0.075);
  const items = [...b.pl.map((p) => [...p, 'نبات']), ...b.an.map((p) => [...p, 'حيوان'])];
  items.forEach(([name, e], i) => { if (k < 0.3 + i * 0.12) return; const px = w * (0.1 + i * 0.145), py = h * (i < 2 ? 0.36 : 0.47); emoji(x, e, px, py, h * 0.13); x.fillStyle = '#fff'; x.strokeStyle = '#123'; x.lineWidth = 6; x.font = `800 ${h * 0.04}px Tajawal`; x.strokeText(name, px, py + h * 0.1); x.fillText(name, px, py + h * 0.1); x.fillStyle = '#123'; });
  if (k > 0.82) drawMap(x, w * 0.66, h * 0.12, w * 0.31, h * 0.32, b);
}
function choose(prompt, opts) {
  return new Promise((res) => { const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none';
    box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('');
    box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); }); });
}

let paper, roll, info = [], cur = null, mural;
startLab({
  short: 'المناطق الحيوية', title: 'كيف يمكنُ مقارنةُ المناطقِ الحيوية؟', page: 147,
  materials: ['شريط لاصق', 'ورق رسم كبير', 'مصادر معلومات (كتب ومراجع، إنترنت)', 'أقلام تلوين', 'بطاقات من الورق المقوّى', 'خريطة العالم'],
  safety: 'أتعاونُ مع مجموعتي، وأذكرُ مصادرَ معلوماتي.',
  hyp: { lead: 'أتوقّع: هل يوجدُ في كلِّ المناطقِ الحيويةِ الأنواعُ نفسُها من النباتاتِ والحيوانات؟', q: 'أتوقّعُ أنّ المناطقَ الحيويةَ …',
    opts: [{ k: 'diff', t: 'تختلفُ في أنواعِ نباتاتِها وحيواناتِها بحسبِ مناخِها' }, { k: 'same', t: 'تتشابهُ في كلِّ نباتاتِها وحيواناتِها' }], good: 'diff' },
  overview: [[0, 34, 70], [0, 22, -20]],
  build() {
    paper = makeSheet(60, 34, null, { color: '#fffdf6' }); paper.rotation.x = -Math.PI / 2; paper.scale.setScalar(0.4); paper.position.set(-18, 0.1, 10); scene.add(paper);
    roll = makeTape(); roll.position.set(8, 0, 16); scene.add(roll); blob(roll, 3, 0.4, false);
    const books = new THREE.Group(); [0xb03a2e, 0x1f6f9a, 0x2e7d32].forEach((c, i) => { const bk = new THREE.Mesh(new THREE.BoxGeometry(9, 1.6, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })); bk.position.y = 0.8 + i * 1.62; bk.rotation.y = R(-0.1, 0.1); books.add(bk); }); books.position.set(22, 0, 4); shadowAll(books); scene.add(books); objs.books = books; blob(books, 8, 0.5, false);
    [0xd62828, 0x2a9d8f, 0xf4a261, 0x264653].forEach((c, i) => { const p = makePencil(c, 8); p.rotation.set(0, 0.2 * i, Math.PI / 2); p.position.set(30, 0.3, 12 + i * 1.1); scene.add(p); });
    const wmap = makeSheet(18, 10, (x, w, h) => drawMap(x, 0, 0, w, h, null)); wmap.rotation.x = -Math.PI / 2; wmap.position.set(4, 0.06, 2); scene.add(wmap);
  },
  steps: [
    {
      title: 'نختارُ منطقةً حيوية', hint: 'الخريطة', target: () => objs.books, cam: [[6, 26, 30], [6, 0, 4]],
      text: 'أعملُ مع زملائي في مجموعةٍ من خمسةِ طلابٍ أو ستّة، وتختارُ مجموعتُنا منطقةً حيويةً لدراستِها.',
      async run() { const i = await choose('أيَّ منطقةٍ حيويةٍ تختارُ مجموعتُك؟', B.map((b) => b.n)); cur = B[i]; addNote('المنطقة الحيوية', cur.n); }
    },
    {
      title: 'ألصقُ الورقَ على الحائط', hint: 'ورق الرسم', target: () => paper, cam: [[0, 36, 30], [0, 30, -40]],
      text: 'ألصقُ ورقَ الرسمِ الكبيرَ على حائطِ غرفةِ الصفّ.',
      async run() {
        await moveTo(paper, [-18, 12, 10], 600, [0, 0, 0]);
        await tween(500, (t) => paper.scale.setScalar(0.4 + 0.6 * t));
        await moveTo(paper, [0, 30, -40.6], 1200, [0, 0, 0]);
        for (const [dx, dy] of [[-29, 16], [29, 16], [-29, -16], [29, -16]]) { const tp = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.4), new THREE.MeshPhysicalMaterial({ color: 0xf3efe0, roughness: 0.25, transparent: true, opacity: 0.75 })); tp.position.set(dx, 30 + dy, -40.5); tp.rotation.z = dx * dy > 0 ? 0.6 : -0.6; scene.add(tp); sfx('foil', 0.3); await wait(200); }
        mural = paper;
      }
    },
    {
      title: 'أبحثُ في المنطقةِ الحيوية', hint: 'الكتب والمراجع', target: () => objs.books, cam: [[14, 26, 30], [14, 0, 6]],
      text: 'أبحثُ في المنطقةِ الحيويةِ التي اختارتْها مجموعتي، من حيث الموقعُ والمناخُ والتربةُ والنباتاتُ والحيوانات، وأكتبُ المعلوماتِ على بطاقات.',
      async run() {
        const top = objs.books.children[2]; await tween(600, (t) => { top.rotation.z = -t * 0.25; top.position.x = -t * 3; });
        const rows = [['الموقع', cur.loc], ['المناخ', cur.clim], ['التربة', cur.soil], ['النباتات', cur.pl.map((p) => p[0]).join('، ')], ['الحيوانات', cur.an.map((p) => p[0]).join('، ')]];
        for (let i = 0; i < rows.length; i++) {
          const [k, v] = rows[i]; const c = makeCard({ w: 9, h: 4.4, t: 0.1, color: '#e9d2a6', draw: (x, w, h) => { x.fillStyle = '#0d5f57'; x.font = `800 ${h * 0.2}px Tajawal`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k, w / 2, h * 0.24); x.fillStyle = '#1c2b3a'; x.font = `700 ${h * (v.length > 26 ? 0.12 : 0.15)}px Tajawal`; x.fillText(v, w / 2, h * 0.62); } });
          c.rotation.x = -Math.PI / 2; c.position.set(-6 + (i % 3) * 10, 0.1, 12 + Math.floor(i / 3) * 5.4); c.scale.setScalar(0.01); scene.add(c); info.push(c); sfx('foil', 0.3);
          await tween(300, (t) => c.scale.setScalar(Math.max(0.01, t)));
          addNote(k, v);
        }
        this.q[0].o = [cur.clim, ...B.filter((b) => b !== cur).slice(0, 2).map((b) => b.clim)].sort(() => Math.random() - 0.5);
        this.q[0].a = this.q[0].o.indexOf(cur.clim); this.q[0].p = `ما مناخُ ${cur.n}؟`; this.q[0].ex = `مناخُ ${cur.n}: ${cur.clim}، وهذا يحدّدُ أنواعَ النباتاتِ والحيواناتِ التي تعيشُ فيها.`;
      },
      q: [{ p: '', o: [], a: 0, ex: '' }]
    },
    {
      title: 'أعملُ نموذجًا: لوحةَ الحائط', hint: 'أقلام التلوين', target: () => paper, cam: [[0, 32, 20], [0, 30, -40]],
      text: 'أرسمُ لوحةَ حائطٍ تمثّلُ المنطقةَ الحيوية، وأبيّنُ نوعينِ من النباتاتِ ونوعينِ من الحيوانات، وأضيفُ خارطةً للعالمِ تبيّنُ مواقعَ هذه المنطقة.',
      async run() { sfx('foil', 4); await tween(5000, (t) => mural.userData.redraw((x, w, h) => drawMural(x, w, h, cur, t)), (t) => t); addNote('لوحة الحائط', `نباتان: ${cur.pl.map((p) => p[0]).join(' و')} — حيوانان: ${cur.an.map((p) => p[0]).join(' و')} — خريطة المواقع`); }
    },
    {
      title: 'أتواصل', hint: 'البطاقات', target: () => info[0], cam: [[0, 30, 22], [0, 26, -40]],
      text: 'أعلّقُ بطاقاتِ المعلوماتِ على لوحةِ الحائط، وأشيرُ إلى مصادرِ المعلومات.',
      async run() {
        for (let i = 0; i < info.length; i++) { const c = info[i]; await carry(c, [-24 + i * 9.6, 17.5, -40.3], [0, 0, R(-0.05, 0.05)], { h: 6, ms: 700 }); c.scale.setScalar(0.95); sfx('tap'); }
        const src = makeCard({ w: 22, h: 2.6, t: 0.06, color: '#ffffff', text: 'المصادر: كتابُ العلوم، موسوعةٌ علمية، موقعٌ تعليميٌّ موثوق', font: 30 }); src.position.set(18, 45, -40.3); scene.add(src);
      },
      q: [{ p: 'أقارنُ لوحتي بلوحاتِ المجموعاتِ الأخرى: بماذا تتشابهُ المناطقُ الحيويةُ وبماذا تختلف؟', o: ['في كلٍّ منها منتجاتٌ ومستهلكات، لكنّ أنواعَها تختلفُ بحسبِ المناخ', 'كلُّها فيها النباتاتُ والحيواناتُ نفسُها', 'لا توجدُ حيواناتٌ إلا في الغابات'], a: 0, ex: 'تتشابهُ في أنّ لكلِّ منطقةٍ منتجاتٍ ومستهلكات، وتختلفُ في أنواعِها؛ فالصبّارُ والجملُ في الصحراء، والطحالبُ والأشناتُ والوعولُ في التندرا، والأشجارُ الكثيفةُ والقردةُ في الغاباتِ الاستوائية.' }]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> يقسّمُ المناخُ اليابسةَ إلى مناطقَ حيويةٍ مختلفة. ولكلِّ منطقةٍ نباتاتٌ وحيواناتٌ تكيّفتْ مع مناخِها وتربتِها، فلا تتشابهُ أنواعُها في المناطقِ المختلفة.</p>',
  more: 'أقارنُ بينَ السلاسلِ الغذائيةِ في المناطقِ الحيويةِ المختلفة. ما المنتجاتُ الرئيسةُ في كلِّ منطقة؟ وما المستهلكاتُ الرئيسةُ في كلٍّ منها؟'
});
