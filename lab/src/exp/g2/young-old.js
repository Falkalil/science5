// ===== ما أوجهُ التشابهِ بينَ الصغارِ والكبار، وما أوجهُ الاختلاف؟ — العلوم · الصف الثاني · ص ٦١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeSheet, picCard, makePencil, AR } from '../../engine/ui.js';
const Y = [['يحبو', '👶'], ['يرضع', '🍼']], O = [['يمشي', '🚶'], ['يعمل', '👷'], ['يعتني بغيره', '🤲']], B = [['يأكل', '🍎'], ['يشرب', '🥛'], ['ينام', '😴'], ['يلعب', '⚽']];
let venn, pen, cards = [];
const drawVenn = (x, w, h) => { x.lineWidth = 8; x.fillStyle = 'rgba(66,165,245,.14)'; x.strokeStyle = '#1e88e5'; x.beginPath(); x.arc(w * 0.62, h * 0.55, h * 0.4, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,167,38,.14)'; x.strokeStyle = '#fb8c00'; x.beginPath(); x.arc(w * 0.38, h * 0.55, h * 0.4, 0, 7); x.fill(); x.stroke();
  x.font = `800 ${h * 0.065}px Tajawal`; x.textAlign = 'center'; x.fillStyle = '#1565c0'; x.fillText('الصغار', w * 0.75, h * 0.08); x.fillStyle = '#e65100'; x.fillText('الكبار', w * 0.25, h * 0.08); x.fillStyle = '#2e7d32'; x.fillText('كلاهما', w * 0.5, h * 0.08); };
startLab({
  short: 'الصغار والكبار', title: 'ما أوجهُ التشابهِ بينَ الصغارِ والكبار، وما أوجهُ الاختلاف؟', page: 61, grade: 'الثاني',
  materials: ['ورقة', 'قلم', 'رسمٌ تخطيطيٌّ (دائرتانِ متداخلتان)'], safety: 'أحترمُ آراءَ زملائي عندَ المناقشة.',
  hyp: { lead: 'أقارنُ بينَ ما يقومُ به الصغارُ وما يقومُ به الكبار.', q: 'أتوقّعُ أنّ الصغارَ والكبارَ …', opts: [{ k: 'both', t: 'يتشابهونَ في أشياءَ ويختلفونَ في أخرى' }, { k: 'same', t: 'يقومونَ بالأشياءِ نفسِها تمامًا' }], good: 'both' },
  overview: [[0, 36, 26], [0, 0, 2]],
  build() { venn = makeSheet(40, 24, drawVenn); venn.rotation.x = -Math.PI / 2; venn.position.set(0, 0.05, 0); scene.add(venn);
    [...Y.map((a) => [...a, 'y']), ...O.map((a) => [...a, 'o']), ...B.map((a) => [...a, 'b'])].forEach(([n, e, k], i) => { const c = picCard(n, e, { w: 4.4, h: 4.8, font: 80 }); c.rotation.x = -Math.PI / 2; c.position.set(-20 + i * 4.6, 0.1, 17); c.userData.k = k; scene.add(c); cards.push(c); });
    pen = makePencil(0x1e88e5, 12); pen.position.set(24, 0.5, 8); pen.rotation.set(0, 0.4, Math.PI / 2); scene.add(pen); },
  steps: [
    { title: 'ما يقومُ به الصغار', hint: 'البطاقات', target: () => cards[0], cam: [[6, 34, 30], [6, 0, 4]], text: 'ما الأشياءُ التي يقومُ بها الصغار؟ أضعُها في دائرةِ الصغار.',
      async run() { let k = 0; for (const c of cards.filter((c) => c.userData.k === 'y')) await carry(c, [14, 0.12, -3 + k++ * 6], [-Math.PI / 2, 0, 0], { h: 2, ms: 600 }); addNote('الصغار', 'يحبو، يرضع'); } },
    { title: 'ما يقومُ به الكبار', hint: 'البطاقات', target: () => cards[2], cam: [[-6, 34, 30], [-6, 0, 4]], text: 'ما الأشياءُ التي يقومُ بها الكبار؟ أضعُها في دائرةِ الكبار.',
      async run() { let k = 0; for (const c of cards.filter((c) => c.userData.k === 'o')) await carry(c, [-14, 0.12, -6 + k++ * 5.6], [-Math.PI / 2, 0, 0], { h: 2, ms: 600 }); addNote('الكبار', 'يمشي، يعمل، يعتني بغيره'); },
      q: [{ p: 'ما الذي يستطيعُ الكبارُ فعلَه ولا يستطيعُه الصغار؟', o: ['يمشونَ ويتكلّمونَ ويعتنونَ بأنفسِهم وبغيرِهم ويعملون', 'يأكلونَ ويشربون', 'ينامون'], a: 0, ex: 'الكبارُ يمشونَ ويتكلّمونَ ويعتنونَ بأنفسِهم وبغيرِهم، ويعملون.' }] },
    { title: 'أقارنُ بالرسمِ التخطيطيّ', hint: 'منطقة التشابه', target: () => venn, cam: [[0, 34, 24], [0, 0, 2]], text: 'أقارن: أضعُ ما يقومُ به الصغارُ والكبارُ معًا في منطقةِ التشابه.',
      async run() { let k = 0; for (const c of cards.filter((c) => c.userData.k === 'b')) { await carry(c, [(k % 2 ? -2.4 : 2.4), 0.12, -3.5 + Math.floor(k / 2) * 5.4], [-Math.PI / 2, 0, 0], { h: 2, ms: 600 }); k++; } addNote('التشابه', 'يأكلون، يشربون، ينامون، يلعبون'); },
      q: [{ p: 'ماذا كتبتُ في منطقةِ التشابه؟', o: ['يأكلونَ ويشربونَ ويتنفّسونَ وينامونَ ويلعبون', 'يحبونَ ويرضعون', 'يعملونَ ويقودونَ السيّارة'], a: 0, ex: 'الصغارُ والكبارُ يأكلونَ ويشربونَ ويتنفّسونَ وينامونَ ويلعبون.' }] }
  ],
  concl: '<p><b>أستنتج:</b> يتشابهُ الصغارُ والكبارُ في حاجاتِهم الأساسيّة: الأكلِ والشربِ والتنفّسِ والنوم، ويختلفونَ في أنّ الكبارَ يستطيعونَ أن يعتنوا بأنفسِهم وبغيرِهم ويعملوا.</p>',
  more: 'فيمَ تتشابهُ صغارُ الإنسانِ وصغارُ النمور، وفيمَ تختلف؟'
});
