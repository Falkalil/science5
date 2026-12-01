// ===== ما بعضُ الصفاتِ التي يرثُها الإنسان؟ — العلوم · الصف السادس · ص ٦٣ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, askQ, blob, makeSheet, makePencil, makeCard, shadowAll, AR } from '../../engine/ui.js';

const TR = [
  { k: 'thumb', n: 'الإبهام', a: 'مستقيم', b: 'مقوّسٌ إلى الخلف', cls: [14, 8] },
  { k: 'ear', n: 'شحمة الأذن', a: 'غيرُ ملتحمة', b: 'ملتحمة', cls: [15, 7] },
  { k: 'tongue', n: 'اللسان', a: 'يلتفّ', b: 'لا يلتفّ', cls: [16, 6] }
];
const SKIN = '#e8b48f', LINE = '#6b4126';
function drawTrait(x, w, h, k, v) {
  x.save(); x.translate(w / 2, h * 0.46); const s = Math.min(w, h) / 300; x.scale(s, s);
  x.lineWidth = 5; x.strokeStyle = LINE; x.fillStyle = SKIN; x.lineJoin = 'round';
  if (k === 'thumb') {
    x.beginPath(); x.roundRect(-50, -10, 100, 110, 30); x.fill(); x.stroke();
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-30 + i * 28, 30); x.lineTo(-30 + i * 28, 60); x.stroke(); }
    x.beginPath(); x.moveTo(-45, 15);
    if (v === 0) { x.lineTo(-62, -60); x.quadraticCurveTo(-48, -95, -30, -62); x.lineTo(-18, -5); }
    else { x.quadraticCurveTo(-62, -40, -95, -78); x.quadraticCurveTo(-92, -108, -62, -86); x.quadraticCurveTo(-35, -50, -18, -5); }
    x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#f6d6c4'; x.beginPath(); x.ellipse(v ? -80 : -46, v ? -88 : -78, 10, 7, v ? -0.9 : 0.2, 0, 7); x.fill();
  }
  if (k === 'ear') {
    x.beginPath(); x.moveTo(20, -110); x.bezierCurveTo(-70, -120, -80, 10, -30, 40);
    if (v === 0) { x.bezierCurveTo(-25, 75, -5, 105, 18, 95); x.bezierCurveTo(32, 88, 30, 60, 30, 50); }
    else { x.bezierCurveTo(-12, 62, 12, 78, 30, 50); }
    x.lineTo(30, -100); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(5, -80); x.bezierCurveTo(-45, -80, -45, 0, -10, 20); x.stroke();
    x.strokeStyle = 'rgba(107,65,38,.4)'; x.beginPath(); x.moveTo(30, -110); x.lineTo(30, 130); x.stroke();
    x.fillStyle = 'rgba(14,90,80,.9)'; x.font = '800 26px Tajawal'; x.textAlign = 'center'; x.fillText(v === 0 ? 'شحمة حرّة' : 'شحمة ملتصقة', -20, 135);
  }
  if (k === 'tongue') {
    x.beginPath(); x.ellipse(0, 0, 110, 70, 0, 0, 7); x.fillStyle = '#c95a5a'; x.fill(); x.stroke();
    x.fillStyle = '#e88a8a'; x.beginPath();
    if (v === 0) { x.moveTo(-50, -10); x.quadraticCurveTo(0, 90, 50, -10); x.quadraticCurveTo(30, 40, 0, 45); x.quadraticCurveTo(-30, 40, -50, -10); }
    else { x.ellipse(0, 20, 60, 35, 0, 0, 7); }
    x.fill(); x.stroke();
    if (v === 0) { x.strokeStyle = '#a84040'; x.beginPath(); x.moveTo(-30, 0); x.quadraticCurveTo(0, 50, 30, 0); x.stroke(); }
  }
  x.restore();
}
function choose(prompt, opts) {
  return new Promise((res) => {
    const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none';
    box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('');
    box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); });
  });
}

let sheet, board, pencil, picCards = [], bars = [], mine = [], partner = [];
const drawSheet = (x, w, h) => {
  x.fillStyle = '#1c2b3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.075}px Tajawal`; x.fillText('جدولُ الصفات', w / 2, h * 0.09);
  const cw = [0.4, 0.3, 0.3], cx = [0.8, 0.45, 0.15]; x.font = `700 ${h * 0.055}px Tajawal`;
  ['الصفة', 'أنا', 'زميلي'].forEach((t, i) => x.fillText(t, w * cx[i], h * 0.22));
  x.strokeStyle = '#555'; x.lineWidth = 2; for (let r = 0; r <= 4; r++) { x.beginPath(); x.moveTo(w * 0.04, h * (0.16 + r * 0.17)); x.lineTo(w * 0.96, h * (0.16 + r * 0.17)); x.stroke(); }
  TR.forEach((t, r) => { const y = h * (0.37 + r * 0.17); x.fillStyle = '#1c2b3a'; x.fillText(t.n, w * cx[0], y); x.fillStyle = '#1238a0'; x.font = `700 ${h * 0.045}px Tajawal`;
    if (mine[r] !== undefined) x.fillText(mine[r] ? t.b : t.a, w * cx[1], y); if (partner[r] !== undefined) x.fillText(partner[r] ? t.b : t.a, w * cx[2], y); x.font = `700 ${h * 0.055}px Tajawal`; });
};
const counts = () => TR.map((t, r) => { const c = t.cls.slice(); if (mine[r] !== undefined) c[mine[r]]++; if (partner[r] !== undefined) c[partner[r]]++; return c; });
const drawBoard = (x, w, h, k = 1) => {
  x.fillStyle = '#f8f9f6'; x.fillRect(0, 0, w, h); x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `800 ${h * 0.08}px Tajawal`; x.fillText('لوحةُ الصفّ — ٢٤ طالبًا', w / 2, h * 0.1);
  const C = counts();
  TR.forEach((t, r) => { const y0 = h * (0.25 + r * 0.25); x.font = `800 ${h * 0.06}px Tajawal`; x.fillStyle = '#0d6b62'; x.fillText(t.n, w * 0.86, y0);
    [t.a, t.b].forEach((lab, j) => { const y = y0 + (j - 0.4) * h * 0.09; x.fillStyle = '#123'; x.font = `700 ${h * 0.05}px Tajawal`; x.fillText(lab, w * 0.62, y);
      const n = Math.round(C[r][j] * k); x.strokeStyle = '#1238a0'; x.lineWidth = 4;
      for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), m = i % 5, bx = w * 0.42 - g * w * 0.075 - m * w * 0.012; if (m === 4) { x.beginPath(); x.moveTo(bx + w * 0.052, y - h * 0.03); x.lineTo(bx - w * 0.002, y + h * 0.03); x.stroke(); } else { x.beginPath(); x.moveTo(bx, y - h * 0.03); x.lineTo(bx, y + h * 0.03); x.stroke(); } }
      if (k >= 1) { x.fillStyle = '#b4232c'; x.font = `800 ${h * 0.05}px Tajawal`; x.fillText(AR(C[r][j]), w * 0.06, y); } });
  });
};

startLab({
  short: 'الصفات الموروثة', title: 'ما بعضُ الصفاتِ التي يرثُها الإنسان؟', page: 63,
  materials: ['أوراق بيضاء', 'أقلام رصاص'],
  safety: 'أحترمُ زملائي، وأتعاملُ مع الصفاتِ المختلفةِ بلطف؛ فكلُّها طبيعية.',
  hyp: { lead: 'أتوقّع: هل هناك صفاتٌ تظهرُ عندَ عددٍ أكبرَ من الطلاب؟', q: 'أتوقّعُ أنّ الصفاتِ في الصفّ …',
    opts: [{ k: 'some', t: 'بعضُها أكثرُ تكرارًا من غيرِه' }, { k: 'equal', t: 'تتساوى في عددِ الطلاب' }, { k: 'none', t: 'لا يشتركُ فيها أيُّ طالبين' }], good: 'some' },
  overview: [[0, 30, 70], [0, 14, -10]],
  build() {
    sheet = makeSheet(16, 12, drawSheet); sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, 0.05, 8); scene.add(sheet);
    pencil = makePencil(); pencil.rotation.set(0, 0, Math.PI / 2); pencil.position.set(11, 0.3, 12); scene.add(pencil);
    TR.forEach((t, r) => [0, 1].forEach((v) => { const c = makeCard({ w: 7, h: 6, t: 0.06, color: '#ffffff', text: v ? t.b : t.a, font: 52, draw: (x, w, h) => drawTrait(x, w, h * 0.85, t.k, v) });
      c.rotation.x = -Math.PI / 2 + 0.25; c.position.set(-20 + r * 7.8 + (v ? 0 : 0), 0.6, -6 + v * 7); c.userData.k = [r, v]; scene.add(c); picCards.push(c); }));
    picCards.forEach((c) => { c.rotation.x = -Math.PI / 2; c.position.y = 0.06; c.position.x = -26 + Math.floor(picCards.indexOf(c) / 2) * 7.6; c.position.z = -2 + (picCards.indexOf(c) % 2) * 7; });
    board = makeSheet(64, 36, (x, w, h) => drawBoard(x, w, h, 0), { color: '#f8f9f6' }); board.position.set(0, 34, -40.5); scene.add(board);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(66, 38, 0.8), new THREE.MeshStandardMaterial({ color: 0x9aa3a8, metalness: 0.6, roughness: 0.35 })); frame.position.set(0, 34, -41); scene.add(frame);
    // أعمدة الرسم البياني (تظهر لاحقًا)
    const cols = [0x2a9d8f, 0xe9c46a];
    TR.forEach((t, r) => [0, 1].forEach((j) => { const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, 2.6), new THREE.MeshPhysicalMaterial({ color: cols[j], roughness: 0.35, clearcoat: 0.6 })); b.geometry.translate(0, 0.5, 0); b.position.set(-10 + r * 9 + j * 3, 0, -16); b.scale.y = 0.001; b.castShadow = true; scene.add(b); bars.push(b); }));
  },
  steps: [
    {
      title: 'زميلي يتأمّلُ صفاتي', hint: 'جدول الصفات', target: () => sheet, cam: [[-6, 30, 26], [-8, 0, 3]],
      text: 'أطلبُ إلى أحدِ زملائي أن يتأمّلَني ليتعرّفَ أيَّ الصفاتِ الظاهرةِ في الصورِ موجودةٌ لديّ، ثم أسجّلُ الصفةَ التي أتّصفُ بها في الجدول.',
      async run() {
        for (let r = 0; r < 3; r++) {
          const t = TR[r]; const pair = picCards.filter((c) => c.userData.k[0] === r);
          for (const c of pair) await moveTo(c, [c.position.x, 2.5, c.position.z], 250, [-Math.PI / 2 + 0.6, 0, 0]);
          mine[r] = await choose(`صفتي: ${t.n} — أيُّ الصورتينِ تشبهُني؟`, [t.a, t.b]);
          for (const c of pair) await moveTo(c, [c.position.x, 0.06, c.position.z], 200, [-Math.PI / 2, 0, 0]);
          await moveTo(pencil, [-1, 1.2, 5 + r * 2], 300, [0.5, 0, 0.5]); sfx('foil', 0.5); sheet.userData.redraw(drawSheet);
        }
        await carry(pencil, [11, 0.3, 12], [0, 0, Math.PI / 2], { h: 2, ms: 600 });
        addNote('صفاتي', TR.map((t, r) => `${t.n}: ${mine[r] ? t.b : t.a}`).join('، '));
      }
    },
    {
      title: 'أتبادلُ الأدوارَ مع زميلي', hint: 'جدول الصفات', target: () => sheet, cam: [[-8, 26, 22], [-14, 0, 2]],
      text: 'الآن أتأمّلُ صفاتِ زميلي في الصورِ التي أمامي، وأسجّلُها في الجدول.',
      async run() {
        partner = [1, 0, 0];
        for (let r = 0; r < 3; r++) { const c = picCards.find((k) => k.userData.k[0] === r && k.userData.k[1] === partner[r]); await moveTo(c, [c.position.x, 2.5, c.position.z], 300, [-Math.PI / 2 + 0.6, 0, 0]); }
      },
      q: [
        { p: 'أتأمّلُ صورةَ إبهامِ زميلي المرفوعة: كيف هو؟', o: ['مقوّسٌ إلى الخلف', 'مستقيم'], a: 0, ex: 'إبهامُ زميلي ينحني طرفُه إلى الخلف، فهو مقوّس.' },
        { p: 'وشحمةُ أذنِه؟', o: ['غيرُ ملتحمة (حرّة)', 'ملتحمة'], a: 0, ex: 'شحمةُ أذنِه تتدلّى حرّةً تحتَ نقطةِ اتّصالِ الأذنِ بالوجه.' },
        { p: 'ولسانُه؟', o: ['يلتفُّ على شكلِ حرفِ U', 'لا يلتفّ'], a: 0, ex: 'يستطيعُ زميلي ثنيَ جانبَي لسانِه إلى أعلى.' }
      ],
      async after() {
        sheet.userData.redraw(drawSheet);
        for (const c of picCards) await moveTo(c, [c.position.x, 0.06, c.position.z], 120, [-Math.PI / 2, 0, 0]);
        addNote('صفات زميلي', TR.map((t, r) => `${t.n}: ${partner[r] ? t.b : t.a}`).join('، '));
      }
    },
    {
      title: 'أتواصلُ مع الصفّ', hint: 'لوحة الصفّ', target: () => board, cam: [[0, 36, 18], [0, 34, -40]],
      text: 'أعرضُ نتائجي على الصفّ، وأقارنُها بنتائجِ زملائي، وأسجّلُ النتائجَ في لوحةِ الصفّ.',
      async run() { sfx('foil', 2); await tween(3000, (t) => board.userData.redraw((x, w, h) => drawBoard(x, w, h, t)), (t) => t); addNote('لوحة الصفّ', counts().map((c, r) => `${TR[r].n}: ${TR[r].a} ${AR(c[0])} — ${TR[r].b} ${AR(c[1])}`).join('؛ ')); }
    },
    {
      title: 'أفسّرُ البيانات', hint: 'لوحة الصفّ', target: () => board, cam: [[0, 22, 26], [0, 6, -16]],
      text: 'أستعملُ بياناتِ لوحةِ الصفّ، وأمثّلُها برسمٍ بيانيٍّ بالأعمدة.',
      async run() {
        const C = counts(); const n = C[2][0];
        this.q[0].o = [`${AR(n)}/${AR(24)}`, `${AR(24 - n)}/${AR(24)}`, `${AR(n)}/${AR(24 - n)}`];
        await tween(2200, (t) => bars.forEach((b, i) => { b.scale.y = Math.max(0.001, C[Math.floor(i / 2)][i % 2] * 0.9 * t); }));
        TR.forEach((t, r) => { const lab = makeSheet(6.5, 2.4, (x, w, h) => { x.fillStyle = '#123'; x.font = `800 ${h * 0.42}px Tajawal`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.n, w / 2, h * 0.32); x.font = `700 ${h * 0.26}px Tajawal`; x.fillStyle = '#2a9d8f'; x.fillText(t.a, w * 0.75, h * 0.75); x.fillStyle = '#b8860b'; x.fillText(t.b, w * 0.25, h * 0.75); }, { px: 512 }); lab.rotation.x = -Math.PI / 2; lab.position.set(-8.5 + r * 9, 0.05, -12); scene.add(lab); });
      },
      q: [
        { p: `أستخدمُ الأرقام: ما الكسرُ الذي يمثّلُ الطلابَ ذوي اللسانِ الذي يلتفّ؟`, o: [], a: 0, ex: 'أقسمُ عددَ الطلابِ الذين يحملونَ الصفةَ على عددِ طلابِ الصفّ (٢٤)، والصفةُ ذاتُ الكسرِ الأكبرِ هي الأكثرُ تكرارًا.' },
        { p: 'أستنتج: هل هناك صفاتٌ شائعةٌ أكثرُ من غيرِها؟ ولماذا؟', o: ['نعم؛ لأنّ بعضَ الصفاتِ سائدةٌ فتكونُ أكثرَ انتشارًا', 'لا؛ كلُّ الصفاتِ متساوية', 'نعم؛ لأنّ الطلابَ اختاروا صفاتِهم'], a: 0, ex: 'نعم؛ لأنّ بعضَ الصفاتِ سائدةٌ تظهرُ بتأثيرِ جينٍ واحد، فتكونُ أكثرَ انتشارًا من الصفاتِ المتنحّية.' }
      ]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> يرثُ الإنسانُ صفاتِه من والديه. ويشتركُ كثيرٌ من الطلابِ في بعضِ الصفات، وبعضُ الصفاتِ أكثرُ تكرارًا من غيرِها لأنّها صفاتٌ سائدة.</p>',
  more: 'كيف أقارنُ نتائجي بنتائجِ مجموعاتِ التلاميذ؟ أضعُ مخطّطَ تجربةٍ لأتمكّنَ من الإجابةِ عن هذا السؤال.'
});
