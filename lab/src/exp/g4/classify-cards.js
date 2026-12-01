// ===== كيف أصنّفُ المخلوقاتِ الحيّة؟ — العلوم · الصف الرابع · ص ٣٩ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makeScissors, makePencil, makeSheet, AR } from '../../engine/ui.js';

const ORG = [
  ['حمامة', '🕊️', 'a', { w: 1, b: 1, t: 1 }], ['نسر', '🦅', 'a', { w: 1, b: 1, t: 1 }], ['قطّة', '🐈', 'a', { t: 1 }], ['جمل', '🐪', 'a', { t: 1 }], ['سمكة', '🐟', 'a', { t: 1 }],
  ['نخلة', '🌴', 'p', { s: 1 }], ['وردة', '🌹', 'p', { f: 1, s: 1 }], ['عبّاد الشمس', '🌻', 'p', { f: 1, s: 1 }], ['صبّار', '🌵', 'p', { f: 1 }], ['قمح', '🌾', 'p', { s: 1 }]
];
const FE = [['w', 'أجنحة'], ['b', 'منقار'], ['t', 'ذيل'], ['f', 'أزهار'], ['s', 'بذور']];
const emo = (x, e, X, Y, sz) => { x.font = `${sz}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, X, Y); };
let cards = [], table, sciss, pens = [], filled = 0;
const drawTable = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.06}px Tajawal`; x.fillText('جدولُ الخصائص', w / 2, h * 0.05);
  const cw = w / 6.4; FE.forEach(([k, t], i) => { x.font = `800 ${h * 0.042}px Tajawal`; x.fillText(t, w - cw * (1.7 + i), h * 0.13); });
  ORG.forEach(([n, e, g, f], r) => { const y = h * (0.2 + r * 0.078); x.font = `700 ${h * 0.04}px Tajawal`; x.fillStyle = '#123'; x.fillText(n, w - cw * 0.6, y); x.strokeStyle = '#ccc'; x.beginPath(); x.moveTo(10, y + h * 0.039); x.lineTo(w - 10, y + h * 0.039); x.stroke();
    if (r < filled) FE.forEach(([k], i) => { x.fillStyle = f[k] ? '#0d7c4a' : '#b4232c'; x.font = `800 ${h * 0.045}px Tajawal`; x.fillText(f[k] ? '✓' : '✗', w - cw * (1.7 + i), y); }); }); };
function choose(prompt, opts) { return new Promise((res) => { const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none'; box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join(''); box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); }); }); }
startLab({
  short: 'تصنيف المخلوقات بالبطاقات', title: 'كيف أصنّفُ المخلوقاتِ الحيّة؟', page: 39, grade: 'الرابع',
  materials: ['أوراق', 'مقص', 'أقلام تلوين'],
  safety: 'أحذرُ عندَ استعمالِ المقصّ.',
  hyp: { lead: 'أستكشفُ كيف تُصنَّفُ النباتاتُ والحيواناتُ في مجموعاتٍ بناءً على خصائصَ مختلفة.', q: 'أتوقّعُ أنّني أستطيعُ تصنيفَ المخلوقاتِ الحيّةِ بحسبِ …',
    opts: [{ k: 'traits', t: 'خصائصِها المشتركة، مثلِ الأجنحةِ أو الأزهار' }, { k: 'name', t: 'الحرفِ الأوّلِ من اسمِها' }], good: 'traits' },
  overview: [[0, 36, 46], [0, 0, 4]],
  build() {
    const stack = makeSheet(14, 10, null); stack.rotation.x = -Math.PI / 2; stack.position.set(-24, 0.05, 4); scene.add(stack); objs.stack = stack;
    sciss = makeScissors(); sciss.position.set(-14, 0.3, 14); scene.add(sciss);
    [0xd62828, 0x2a9d8f, 0xf4a261, 0x264653, 0x8338ec].forEach((c, i) => { const p = makePencil(c, 8); p.rotation.set(0, 0.15 * i, Math.PI / 2); p.position.set(-28 + i * 1.2, 0.3, 14); scene.add(p); pens.push(p); });
    table = makeSheet(22, 20, drawTable); table.rotation.x = -Math.PI / 2; table.position.set(22, 0.05, 4); scene.add(table);
  },
  steps: [
    { title: 'أعملُ بطاقةً لكلِّ مخلوق', hint: 'الأوراق والمقصّ', target: () => sciss, cam: [[-10, 30, 30], [-8, 0, 4]], text: 'أختارُ عشرةَ حيواناتٍ ونباتاتٍ من بيئتي، ثم أعملُ بطاقةً لكلِّ مخلوقٍ حيٍّ أختارُه وأرسمُه وألوّنُه.',
      async run() { for (let i = 0; i < ORG.length; i++) { const [n, e] = ORG[i]; const c = makeCard({ w: 5, h: 5.6, t: 0.05, color: '#ffffff', text: n, font: 70, draw: (x, w, h) => emo(x, e, w / 2, h * 0.42, h * 0.5) });
          c.rotation.x = -Math.PI / 2; c.position.set(-22 + (i % 5) * 6, 0.05, -6 + Math.floor(i / 5) * 7); c.scale.setScalar(0.01); scene.add(c); cards.push(c); await moveTo(sciss, [c.position.x - 2.5, 0.6, c.position.z], 160); sfx('foil', 0.2); await tween(220, (t) => c.scale.setScalar(Math.max(0.01, t))); }
        await carry(sciss, [-14, 0.3, 14], null, { h: 2, ms: 500 }); addNote('البطاقات', ORG.map((o) => o[0]).join('، ')); } },
    { title: 'ألاحظُ الخصائصَ وأسجّلُها', hint: 'جدول الخصائص', target: () => table, cam: [[18, 30, 26], [20, 0, 4]], text: 'فيمَ تتشابهُ المخلوقاتُ التي اخترتُها، وفيمَ تختلف؟ هل للحيوانِ أجنحةٌ أو منقارٌ أو ذيل؟ هل للنباتِ أزهارٌ أو بذور؟ أسجّلُ الخصائصَ في الجدول.',
      async run() { for (let r = 0; r < ORG.length; r++) { filled = r + 1; table.userData.redraw(drawTable); sfx('tap'); await wait(280); } },
      q: [{ p: 'أيُّ مخلوقينِ يشتركانِ في الأجنحةِ والمنقار؟', o: ['الحمامةُ والنسر', 'القطّةُ والجمل', 'الوردةُ والقمح'], a: 0, ex: 'الحمامةُ والنسرُ طائرانِ لهما أجنحةٌ ومنقارٌ وذيل.' }] },
    { title: 'أصنّفُ البطاقاتِ في مجموعات', hint: 'البطاقات', target: () => cards[0], cam: [[0, 40, 36], [0, 0, 6]], text: 'أضعُ بطاقاتِ المخلوقاتِ التي تحملُ خصائصَ متشابهةً في مجموعات.',
      async run() {
        const c = await choose('على أيِّ أساسٍ أصنّف؟', ['نباتاتٌ وحيوانات، ثم أقسّمُ كلًّا منها', 'لها أجنحة / ليس لها أجنحة', 'لها أزهار / ليس لها أزهار']);
        const key = c === 0 ? (o) => (o[2] === 'p' ? (o[3].f ? 0 : 1) : (o[3].w ? 2 : 3)) : c === 1 ? (o) => (o[3].w ? 0 : 1) : (o) => (o[3].f ? 0 : 1);
        const names = c === 0 ? ['نباتاتٌ لها أزهار', 'نباتاتٌ بلا أزهار ظاهرة', 'حيواناتٌ لها أجنحة', 'حيواناتٌ بلا أجنحة'] : c === 1 ? ['لها أجنحة', 'ليس لها أجنحة'] : ['لها أزهار', 'ليس لها أزهار'];
        const G = names.length; names.forEach((n, i) => { const l = makeCard({ w: 10, h: 2, t: 0.05, color: '#e3f4ef', text: n, font: 54 }); l.rotation.x = -Math.PI / 2; l.position.set(-27 + i * (54 / G) + 54 / G / 2 - 2, 0.05, 14); scene.add(l); });
        const cnt = Array(G).fill(0);
        for (let i = 0; i < ORG.length; i++) { const g = key(ORG[i]); const k = cnt[g]++; await carry(cards[i], [-27 + g * (54 / G) + 54 / G / 2 - 2 + (k % 2 - 0.5) * 5.6, 0.05, 20 + Math.floor(k / 2) * 6.4], [-Math.PI / 2, 0, 0], { h: 4, ms: 520 }); sfx('tap'); }
        addNote('تصنيفي', names.map((n, g) => `${n}: ${ORG.filter((o) => key(o) === g).map((o) => o[0]).join('، ')}`).join(' — '));
      },
      q: [
        { p: 'ألاحظ: ماذا يشتركُ فيه أفرادُ كلِّ مجموعة؟', o: ['صفاتٌ مشتركة، مثلُ الأجنحةِ أو الريشِ أو الأزهار', 'الحجمُ نفسُه دائمًا', 'لا يشتركونَ في شيء'], a: 0, ex: 'أفرادُ كلِّ مجموعةٍ يشتركونَ في صفات، مثلُ وجودِ الأجنحةِ أو الريشِ أو الأزهار.' },
        { p: 'أتوقّع: هل يمكنُ اعتمادُ هذا التصنيفِ لمخلوقاتٍ حيّةٍ أخرى؟', o: ['نعم؛ أضعُ كلَّ مخلوقٍ جديدٍ في المجموعةِ التي يشتركُ مع أفرادِها في الصفات', 'لا؛ يصلحُ لهذه البطاقاتِ فقط'], a: 0, ex: 'نعم؛ فكلُّ مخلوقٍ جديدٍ أضعُه في المجموعةِ التي يشتركُ مع أفرادِها في الصفاتِ نفسِها، فالعصفورُ مثلًا مع الطيور.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> أصنّفُ المخلوقاتِ الحيّةَ بوضعِ المخلوقاتِ التي تشتركُ في خصائصَ متشابهةٍ في مجموعةٍ واحدة، وهذه إحدى طرائقِ التصنيفِ التي اعتمدَها العلماء.</p>',
  more: 'أتعرّفُ طرائقَ التصنيفِ والخصائصَ التي اعتمدَها زملائي، ثم أقارنُ بينها وبينَ خصائصِ المخلوقِ الحيِّ الذي اخترتُه.'
});
