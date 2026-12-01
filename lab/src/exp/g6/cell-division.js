// ===== كيف تصبحُ الخليةُ الواحدةُ عدّةَ خلايا؟ — العلوم · الصف السادس · ص ٥١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, openMicro, makeMicroscope, blob, makeCard, makeScissors, makeTape, makePencil, makeSheet, cardboardTex, glassMaterial, shadowAll } from '../../engine/ui.js';

const ST = ['النواةُ واضحة', 'الكروموسوماتُ مرئية', 'تصطفُّ في الوسط', 'تنفصلُ نحو الطرفين', 'خليتانِ جديدتان'];
// رسم خلية في مرحلة معيّنة. style: 'stain' (صبغة المجهر) أو 'pencil' (رسم الطالب)
function drawCell(x, cx, cy, w, h, st, style, seed = 1) {
  const pen = style === 'pencil'; const r = (k) => { const v = Math.sin(seed * 91.7 + k * 13.3) * 43758.5; return v - Math.floor(v); };
  x.save(); x.translate(cx, cy);
  x.lineWidth = pen ? 4 : Math.max(1.5, w * 0.05); x.strokeStyle = pen ? '#3a3a3a' : 'rgba(120,40,90,.75)';
  x.fillStyle = pen ? 'rgba(0,0,0,0)' : 'rgba(246,214,232,.9)';
  x.beginPath(); x.rect(-w / 2, -h / 2, w, h); x.fill(); x.stroke();
  const ink = pen ? '#222' : 'rgba(70,10,70,.92)', soft = pen ? 'rgba(0,0,0,.15)' : 'rgba(150,60,140,.45)';
  const chrom = (px, py, ang, L) => { x.save(); x.translate(px, py); x.rotate(ang); x.strokeStyle = ink; x.lineCap = 'round'; x.lineWidth = Math.max(2, w * 0.045); x.beginPath(); x.moveTo(-L / 2, 0); x.quadraticCurveTo(0, L * 0.25, L / 2, 0); x.stroke(); x.restore(); };
  const nuc = (px, py, rr) => { x.fillStyle = soft; x.strokeStyle = ink; x.lineWidth = Math.max(1.5, w * 0.03); x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(px + rr * 0.25, py - rr * 0.2, rr * 0.22, 0, 7); x.fill(); };
  const L = Math.min(w, h) * 0.22;
  if (st === 0) nuc(0, 0, Math.min(w, h) * 0.24);
  if (st === 1) { for (let k = 0; k < 7; k++) chrom((r(k) - 0.5) * w * 0.35, (r(k + 9) - 0.5) * h * 0.35, r(k + 20) * 6, L); }
  if (st === 2) { for (let k = 0; k < 7; k++) chrom(0, (k - 3) * h * 0.08, Math.PI / 2 + (r(k) - 0.5) * 0.5, L * 0.7); }
  if (st === 3) { for (let k = 0; k < 6; k++) { const yy = (k - 2.5) * h * 0.08; chrom(-w * 0.28, yy, Math.PI / 2 + 0.35, L * 0.6); chrom(w * 0.28, yy, Math.PI / 2 - 0.35, L * 0.6); } }
  if (st === 4) { x.strokeStyle = pen ? '#3a3a3a' : 'rgba(120,40,90,.6)'; x.lineWidth = Math.max(1.5, w * 0.035); x.setLineDash([w * 0.05, w * 0.03]); x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(0, h / 2); x.stroke(); x.setLineDash([]); nuc(-w * 0.25, 0, Math.min(w, h) * 0.15); nuc(w * 0.25, 0, Math.min(w, h) * 0.15); }
  x.restore();
}
// خريطة نسيج قمّة جذر البصل: أغلب الخلايا في مرحلة النواة الواضحة
function tissue(n) { const cells = []; let s = 7; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < n; i++) { const v = rr(); cells.push(v < 0.62 ? 0 : v < 0.74 ? 1 : v < 0.83 ? 2 : v < 0.92 ? 3 : 4); } return cells; }
const T10 = tissue(500), T40 = [0, 1, 0, 2, 0, 0, 3, 0, 0, 4, 0, 1, 0, 0, 2, 0, 0, 0, 3, 0, 4, 0, 0, 1, 0];
function drawRoot(x, S, mag, animal) {
  x.fillStyle = animal ? '#f6e7ef' : '#f3dde8'; x.fillRect(0, 0, S, S);
  if (mag === 10) {
    const cols = 22, cw = S / cols, ch = cw * (animal ? 1 : 0.78); let k = 0;
    for (let row = 0; row * ch < S + ch; row++) for (let c = 0; c < cols + 1; c++) {
      const off = (row % 2) * cw * 0.4; const st = T10[k++ % T10.length];
      if (animal) { x.save(); x.beginPath(); x.arc(c * cw + off, row * ch, cw * 0.47, 0, 7); x.clip(); drawCell(x, c * cw + off, row * ch, cw * 0.95, cw * 0.95, st, 'stain', k); x.restore(); }
      else drawCell(x, c * cw + off + cw / 2, row * ch, cw * 0.96, ch * 0.94, st, 'stain', k);
    }
  } else {
    const cols = 5, cw = S / cols, ch = cw * 0.78; let k = 0;
    for (let row = 0; row < 7; row++) for (let c = 0; c < cols; c++) { const off = (row % 2) * cw * 0.3; drawCell(x, c * cw + off + cw * 0.35, row * ch + ch * 0.3, cw * 0.96, ch * 0.94, T40[k % T40.length], 'stain', k); k++; }
  }
}
// مواقع خلايا ٤٠× لتسميات الأجزاء
const lbl40 = (() => { const S = 1, cols = 5, cw = S / cols, ch = cw * 0.78, out = []; const want = { 0: 0, 1: 1, 3: 2, 6: 3, 9: 4 }; for (const k in want) { const row = Math.floor(k / cols), c = k % cols; const off = (row % 2) * cw * 0.3; const px = c * cw + off + cw * 0.35, py = row * ch + ch * 0.3; out.push([px, py, Math.min(0.85, Math.max(0.15, px)), Math.min(0.9, py + 0.1 + (want[k] % 2) * 0.05), ST[want[k]]]); } return out; })();

let mic, slideBox, cardsList = [], sciss, pencil, tape, poster;
startLab({
  short: 'الانقسام الخلوي', title: 'كيف تصبحُ الخليةُ الواحدةُ عدّةَ خلايا؟', page: 51,
  materials: ['شرائح جاهزة تبيّن الانقسام الخلوي', 'مجهر مركّب', 'لوحة كرتونية', 'مقص', 'شريط لاصق شفاف', 'بطاقات فهرس بيضاء'],
  safety: 'أحذرُ عندما أقصُّ أشكالَ الخلايا، وأتعاملُ مع الشرائحِ الزجاجيةِ بحذر.',
  hyp: { lead: 'أتوقّع: كيف تصبحُ خليةٌ واحدةٌ مخلوقًا حيًّا مكتملَ النموّ؟', q: 'تصبحُ الخليةُ الواحدةُ عدّةَ خلايا لأنّها …',
    opts: [{ k: 'div', t: 'تنقسمُ إلى خليتين، وتتكرّرُ الانقسامات' }, { k: 'grow', t: 'تكبرُ وحدَها دونَ أن تنقسم' }, { k: 'join', t: 'تندمجُ مع خلايا أخرى' }], good: 'div' },
  overview: [[-10, 40, 80], [-10, 6, 0]],
  build() {
    const m = makeMicroscope(); mic = m.group; mic.position.set(-26, 0, -4); mic.rotation.y = 0.4; objs.mic = m; blob(mic, 9.5, 0.55, false, [0, 1]);
    // علبة الشرائح الجاهزة
    slideBox = new THREE.Group();
    const bx = new THREE.Mesh(new THREE.BoxGeometry(9, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.6 })); bx.position.y = 0.8; slideBox.add(bx);
    for (let i = 0; i < 2; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.12, 2.5), glassMaterial(0x000000, 0.3)); sl.position.set(0, 1.7 + i * 0.13, -1.3 + i * 2.6); sl.renderOrder = 6; slideBox.add(sl);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.2), new THREE.MeshStandardMaterial({ color: i ? 0xf2d0e0 : 0xfff3c4 })); lab.rotation.x = -Math.PI / 2; lab.position.set(-2.4, 1.78 + i * 0.13, -1.3 + i * 2.6); slideBox.add(lab);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshStandardMaterial({ color: 0xa04a8a })); dot.rotation.x = -Math.PI / 2; dot.position.set(1, 1.78 + i * 0.13, -1.3 + i * 2.6); slideBox.add(dot); }
    slideBox.position.set(-8, 0, 10); shadowAll(slideBox); scene.add(slideBox); blob(slideBox, 6, 0.45, false);
    // بطاقات الفهرسة البيضاء (رزمة)
    for (let i = 0; i < 5; i++) { const c = makeCard({ w: 5, h: 3.4, t: 0.05, color: '#ffffff' }); c.rotation.x = -Math.PI / 2; c.position.set(8, 0.05 + i * 0.06, 12); scene.add(c); cardsList.push(c); }
    pencil = makePencil(); pencil.rotation.set(0, 0, Math.PI / 2); pencil.position.set(15, 0.3, 15); scene.add(pencil);
    sciss = makeScissors(); sciss.position.set(20, 0.3, 8); sciss.rotation.y = -0.5; scene.add(sciss);
    tape = makeTape(); tape.position.set(28, 0, 14); scene.add(tape); blob(tape, 3, 0.4, false);
    // اللوحة الكرتونية
    poster = new THREE.Mesh(new THREE.BoxGeometry(34, 0.2, 13), new THREE.MeshStandardMaterial({ map: cardboardTex(), roughness: 0.85 })); poster.position.set(14, 0.1, -10); poster.receiveShadow = true; scene.add(poster);
  },
  steps: [
    {
      title: 'ألاحظُ الشرائحَ بالمجهر', hint: 'علبة الشرائح', target: () => slideBox, cam: [[-14, 26, 34], [-22, 9, -4]],
      text: 'أفحصُ الشريحةَ الأولى بقوّةِ التكبيرِ الصغرى، وأستخدمُ الضابطَ الكبيرَ ثم الضابطَ الصغيرَ لرؤيةِ الخلايا بوضوح. ثم أكرّرُ ذلك بقوّةِ تكبيرٍ أكبر، ومع الشريحةِ الثانية.',
      tip: 'أمسكُ الشريحةَ الزجاجيةَ من حوافّها.',
      async run() {
        const sl = slideBox.children[1]; const wp = sl.getWorldPosition(V3(0, 0, 0)); slideBox.remove(sl); scene.add(sl); sl.position.copy(wp);
        const mp = mic.localToWorld(V3(0, 9.4, 1.2));
        await carry(sl, [mp.x, mp.y, mp.z], [0, 0.4, 0], { h: 6, ms: 1500 }); sfx('clink'); sl.visible = false; objs.mic.slide.visible = true;
        await openMicro([
          { k: 'root', name: 'الشريحة ١: قمّةُ جذرِ البصل', draw: (x, S, mag) => drawRoot(x, S, mag, false), labels: { 40: lbl40 } },
          { k: 'fish', name: 'الشريحة ٢: خلايا جنينِ سمكة', draw: (x, S, mag) => drawRoot(x, S, mag, true) }
        ], { title: 'أفحصُ الشرائحَ: الضابطُ الكبير ثم الضابطُ الصغير' });
        addNote('بالمجهر', 'معظم الخلايا نواتها واضحة، وبعضها تظهر فيه الكروموسومات في مراحل مختلفة من الانقسام');
      },
      q: [{ p: 'ماذا لاحظتُ في الشريحة؟', o: ['خلايا متشابهة، لكنّ بعضَها في مراحلَ مختلفةٍ من الانقسام', 'خلايا فارغةٌ لا شيءَ داخلَها', 'خليةً واحدةً كبيرةً فقط'], a: 0, ex: 'تظهرُ خلايا كثيرة؛ معظمُها نواتُه واضحة، وبعضُها تظهرُ فيه الكروموسوماتُ وهي تصطفُّ أو تنفصلُ أثناءَ الانقسام.' }]
    },
    {
      title: 'أرسمُ الخلايا على البطاقات', hint: 'قلم الرصاص', target: () => pencil, cam: [[10, 22, 34], [10, 0, 10]],
      text: 'أسجّلُ التفاصيلَ وأرسمُ عيّناتٍ من الخلايا على بطاقاتِ الفهرسة: خليةً في كلِّ مرحلةٍ شاهدتُها.',
      async run() {
        const order = [3, 0, 4, 1, 2];
        for (let i = 0; i < 5; i++) {
          const c = cardsList[i], st = order[i]; c.userData.st = st;
          await moveTo(c, [-2 + i * 6, 0.08, 14], 380, [-Math.PI / 2, 0, R(-0.1, 0.1)]);
          await moveTo(pencil, [-2 + i * 6 + 1.5, 1.2, 14], 300, [0.5, 0, 0.5]); sfx('foil', 0.6);
          await tween(600, (t) => c.userData.paint('', (x, w, h) => { x.save(); x.beginPath(); x.rect(0, 0, w * t, h); x.clip(); drawCell(x, w / 2, h * 0.45, w * 0.55, h * 0.6, st, 'pencil', i + 3); x.restore(); }));
        }
        await carry(pencil, [15, 0.3, 15], [0, 0, Math.PI / 2], { h: 2, ms: 700 });
        addNote('رسوماتي', '٥ بطاقات، كلٌّ منها تمثّل مرحلة مختلفة');
      },
      q: [{ p: 'أتواصل: أيُّ الخلايا تبدو في المرحلةِ نفسِها؟', o: ['الخلايا التي تتشابهُ في شكلِ النواةِ والكروموسومات', 'الخلايا التي لها الحجمُ نفسُه فقط', 'الخلايا المتجاورةُ فقط'], a: 0, ex: 'أقارنُ شكلَ النواةِ والكروموسوماتِ وموقعَها في الخلية؛ فالخلايا المتشابهةُ في ذلك تكونُ في المرحلةِ نفسِها.' }]
    },
    {
      title: 'أصنّفُ وأرتّبُ المراحل', hint: 'المقصّ', target: () => sciss, cam: [[12, 30, 30], [12, 0, 0]],
      text: 'أقصُّ أشكالَ الخلايا التي رسمتُها، ثم أختارُ رسمًا لكلِّ مرحلةٍ وألصقُها بالتسلسلِ على اللوحةِ الكرتونيةِ لأعملَ مخطّطًا يبيّنُ مراحلَ الانقسام.',
      tip: 'أحذرُ عندما أقصُّ أشكالَ الخلايا.',
      async run() {
        for (const c of cardsList) { await moveTo(sciss, [c.position.x - 2.5, 0.6, c.position.z], 220); sfx('foil', 0.2); await tween(160, (t) => c.scale.set(1 - 0.2 * t, 1 - 0.2 * t, 1)); }
        await carry(sciss, [20, 0.3, 8], [0, -0.5, 0], { h: 2, ms: 600 });
      },
      q: [{ p: 'ما الترتيبُ الصحيحُ لمراحلِ الانقسام؟', o: ['النواةُ واضحة ← الكروموسوماتُ مرئية ← تصطفُّ في الوسط ← تنفصلُ نحو الطرفين ← خليتانِ جديدتان', 'تصطفُّ في الوسط ← النواةُ واضحة ← خليتانِ جديدتان ← تنفصلُ نحو الطرفين', 'خليتانِ جديدتان ← تنفصلُ نحو الطرفين ← تصطفُّ في الوسط ← النواةُ واضحة'], a: 0, ex: 'النواةُ واضحةٌ وتتضاعفُ الكروموسومات ← تصبحُ الكروموسوماتُ مرئيةً ويتلاشى غلافُ النواة ← تصطفُّ في وسطِ الخلية ← تنفصلُ وتتّجهُ إلى طرفَي الخلية ← يتكوّنُ غلافانِ نوويّانِ وينقسمُ السيتوبلازم.' }],
      async after() {
        await camTo([14, 26, 14], [14, 0, -10], 1000);
        for (let st = 0; st < 5; st++) {
          const c = cardsList.find((k) => k.userData.st === st);
          await carry(c, [14 + (2 - st) * 6.3, 0.3, -10], [-Math.PI / 2, 0, 0], { h: 4, ms: 700 }); sfx('foil', 0.3);
          const lab = makeSheet(5.6, 1.4, (x, w, h) => { x.fillStyle = '#1c2b3a'; x.font = `800 ${h * 0.5}px Tajawal`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${'١٢٣٤٥'[st]}. ${ST[st]}`, w / 2, h / 2); }, { px: 512, color: '#fffdf2' });
          lab.rotation.x = -Math.PI / 2; lab.position.set(14 + (2 - st) * 6.3, 0.25, -5.5); scene.add(lab);
        }
        addNote('المخطّط', ST.join(' ← '));
      }
    }
  ],
  concl: '<p><b>الاستنتاج:</b> تصبحُ الخليةُ الواحدةُ عدّةَ خلايا بالانقسامِ الخلويّ؛ إذ تتضاعفُ الكروموسوماتُ ثم تصطفُّ وتنفصلُ إلى طرفَي الخلية، فتتكوّنُ نواتانِ وتنقسمُ الخليةُ إلى خليتينِ متماثلتين. ويتكرّرُ ذلك فينمو المخلوقُ الحيّ.</p>',
  more: 'هل يمكنُ ملاحظةُ المراحلِ نفسِها في الخلايا النباتيةِ والخلايا الحيوانية؟ تُرى، في أيِّ أجزاءِ النباتِ تحدث؟ أصمّمُ استقصاءً لاختبارِ توقّعي، وأجرّبُ ذلك.'
});
