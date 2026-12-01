// ===== فيمَ يستعملُ الناسُ الماء؟ — العلوم · الصف الثاني · ص ١٢٥ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, picCard, makeCard, makeSheet, AR } from '../../engine/ui.js';
const U = [['الشرب', '🥤', 0, 6], ['الوضوء', '🕌', 0, 5], ['الاستحمام', '🚿', 0, 1], ['الطبخ', '🍲', 1, 3], ['غسلُ الصحون', '🍽️', 1, 2], ['سقيُ النباتات', '🪴', 1, 1], ['السباحة', '🏊', 2, 1]];
const CAT = [['للجسم', '#e3f2fd'], ['في المنزل', '#fff3e0'], ['للترفيه', '#e8f5e9']];
let cards = [], heads = [], chart;
startLab({
  short: 'استعمالات الماء', title: 'فيمَ يستعملُ الناسُ الماء؟', page: 125, grade: 'الثاني',
  materials: ['ورقةٌ وقلم', 'جدولُ عددِ مرّاتِ استعمالِ الماء'], safety: 'أحافظُ على الماءِ ولا أُسرفُ فيه.',
  hyp: { lead: 'أصنّفُ استعمالاتِ الماءِ اليوميّة.', q: 'أتوقّعُ أنّ الناسَ يستعملونَ الماءَ في …', opts: [{ k: 'many', t: 'أشياءَ كثيرة: الشرب، والطبخ، والنظافة' }, { k: 'one', t: 'الشربِ فقط' }], good: 'many' },
  overview: [[0, 32, 28], [0, 0, 0]],
  build() { U.forEach(([n, e], i) => { const c = picCard(n, e, { w: 5, h: 5.4, font: 64 }); c.rotation.x = -Math.PI / 2; c.position.set(16 - i * 5.4, 0.1, -12); c.visible = false; scene.add(c); cards.push(c); });
    chart = makeSheet(20, 13, null); chart.rotation.x = -Math.PI / 2; chart.position.set(-12, 0.05, 18); scene.add(chart); },
  steps: [
    { title: 'أعملُ قائمة', hint: 'البطاقات', target: () => cards[0], cam: [[0, 26, 12], [0, 0, -10]], text: 'ألاحظ: فيمَ أستخدمُ الماءَ يوميًّا؟ أعملُ قائمةً بهذه الاستعمالات.', async run() { for (const c of cards.slice(0, 4)) { c.visible = true; sfx('foil', 0.3); await moveTo(c, [c.position.x, 0.1, c.position.z], 300); } } },
    { title: 'أضيفُ استعمالاتٍ أخرى', hint: 'البطاقات', target: () => cards[4], cam: [[0, 26, 12], [0, 0, -10]], text: 'أتواصل: أتناقشُ مع زملائي، وأضيفُ استخداماتٍ أخرى للماء.', async run() { for (const c of cards.slice(4)) { c.visible = true; c.position.y = 5; sfx('tap', 0.4); await moveTo(c, [c.position.x, 0.1, c.position.z], 400); } addNote('استعمالات الماء', U.map((u) => u[0]).join('، ')); },
      q: [{ p: 'أيُّ هذه من استعمالاتِ الماءِ اليوميّة؟', o: ['الشربُ والطبخُ والوضوءُ والاستحمام', 'القراءةُ والكتابة', 'النومُ والمشي'], a: 0, ex: 'الشرب، وغسلُ الصحون، والوضوء، والسباحة، والطبخ، والاستحمام، وسقيُ النباتات.' }] },
    { title: 'أصنّف', hint: 'البطاقات', target: () => cards[0], cam: [[0, 32, 30], [0, 0, 2]], text: 'أصنّف: كيف يمكنُني تصنيفُ المجالاتِ المختلفةِ التي يستخدمُ فيها الناسُ الماء؟',
      async run() { CAT.forEach(([t, c], g) => { const h = makeCard({ w: 8, h: 2, text: t, font: 90, color: c }); h.rotation.x = -Math.PI / 2; h.position.set(11 - g * 11, 0.06, -4); scene.add(h); heads.push(h); }); const k = [0, 0, 0];
        for (const [i, c] of cards.entries()) { const g = U[i][2]; await carry(c, [11 - g * 11 + (k[g] % 2 ? -2.7 : 2.7), 0.1, 0.5 + Math.floor(k[g]++ / 2) * 5.8], [-Math.PI / 2, 0, 0], { h: 2, ms: 500 }); }
        CAT.forEach(([t], g) => addNote(t, U.filter((u) => u[2] === g).map((u) => u[0]).join('، '))); },
      q: [{ p: 'كيف صنّفتُ هذه الاستعمالات؟', o: ['للجسم (الشرب، الوضوء، الاستحمام)، وفي المنزل (الطبخ، غسلُ الصحون)، وللترفيه (السباحة)', 'حسبَ لونِ الماء', 'لا يمكنُ تصنيفُها'], a: 0, ex: 'مثال: استعمالاتٌ للجسم (الشرب، الوضوء، الاستحمام)، واستعمالاتٌ في المنزل (الطبخ، غسلُ الصحون)، واستعمالاتٌ للترفيه (السباحة).' }] },
    { title: 'أستقصي: رسمٌ بالأعمدة', hint: 'الورقة', target: () => chart, cam: [[-10, 24, 32], [-12, 0, 18]], text: 'كم مرّةً أستعملُ فيها الماءَ يوميًّا؟ أسجّلُها في جدول، ثم أعملُ رسمًا بيانيًّا بالأعمدة.',
      async run() { const D = [U[0], U[4], U[1], U[6]]; sfx('foil', 2); await tween(2400, (k) => chart.userData.redraw((x, w, h) => { x.fillStyle = '#123'; x.font = `800 ${h * 0.07}px Tajawal`; x.textAlign = 'center'; x.fillText('عددُ مرّاتِ استعمالِ الماءِ في اليوم', w / 2, h * 0.08); x.strokeStyle = '#123'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * 0.92, h * 0.15); x.lineTo(w * 0.92, h * 0.8); x.lineTo(w * 0.06, h * 0.8); x.stroke();
          D.forEach((d, i) => { const X = w * (0.8 - i * 0.2), bh = d[3] / 6 * h * 0.58 * Math.min(1, k * 1.3 - i * 0.1); x.fillStyle = ['#42a5f5', '#ffa726', '#66bb6a', '#ab47bc'][i]; if (bh > 0) x.fillRect(X - w * 0.06, h * 0.8 - bh, w * 0.12, bh); x.fillStyle = '#123'; x.font = `700 ${h * 0.05}px Tajawal`; x.fillText(d[0], X, h * 0.88); if (k > 0.9) x.fillText(AR(d[3]), X, h * 0.76 - d[3] / 6 * h * 0.58); }); }), (t) => t); } }
  ],
  concl: '<p><b>أستنتج:</b> يستعملُ الناسُ الماءَ في مجالاتٍ كثيرة: لأجسامِهم (الشرب، الوضوء، الاستحمام)، وفي المنزل (الطبخ، غسلُ الصحون، سقيُ النباتات)، وللترفيه (السباحة).</p>',
  more: 'أستقصي: كم مرّةً أستعملُ فيها الماءَ يوميًّا؟ أسجّلُها في جدول (في الشرب، في غسلِ الصحون، في الوضوء، في السباحة)، ثم أعملُ رسمًا بيانيًّا بالأعمدة.'
});
