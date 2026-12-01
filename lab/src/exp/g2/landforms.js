// ===== فيمَ تتشابهُ أجزاءُ سطحِ الأرض، وفيمَ تختلف؟ — العلوم · الصف الثاني · ص ١١٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, AR } from '../../engine/ui.js';
// رسمُ مشهدٍ لكلِّ شكلٍ من أشكالِ سطحِ الأرض
const sky = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ec2ef'); g.addColorStop(1, '#d6eefc'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const SC = {
  'سهل': (x, w, h) => { sky(x, w, h); x.fillStyle = '#8bc34a'; x.fillRect(0, h * 0.55, w, h); x.strokeStyle = '#6a9a2a'; x.lineWidth = 3; for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(0, h * 0.6 + i * 9); x.lineTo(w, h * 0.6 + i * 9 + 4); x.stroke(); } },
  'جبلٌ مثلج': (x, w, h) => { sky(x, w, h); x.fillStyle = '#6d6a75'; x.beginPath(); x.moveTo(0, h); x.lineTo(w * 0.5, h * 0.12); x.lineTo(w, h); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.36, h * 0.37); x.lineTo(w * 0.5, h * 0.12); x.lineTo(w * 0.64, h * 0.37); x.lineTo(w * 0.56, h * 0.32); x.lineTo(w * 0.5, h * 0.38); x.lineTo(w * 0.44, h * 0.32); x.fill(); },
  'صخور': (x, w, h) => { sky(x, w, h); x.fillStyle = '#d9c9a3'; x.fillRect(0, h * 0.7, w, h); [[0.3, 0.62, 0.22], [0.62, 0.66, 0.17], [0.82, 0.72, 0.1]].forEach(([a, b, r]) => { x.fillStyle = '#8d7b68'; x.beginPath(); x.ellipse(w * a, h * b, w * r, h * r * 0.9, 0, Math.PI, 0); x.lineTo(w * (a + r), h * 0.75); x.lineTo(w * (a - r), h * 0.75); x.fill(); }); },
  'وادٍ': (x, w, h) => { sky(x, w, h); x.fillStyle = '#7a9a4a'; x.beginPath(); x.moveTo(0, h * 0.3); x.lineTo(w * 0.4, h * 0.85); x.lineTo(w * 0.6, h * 0.85); x.lineTo(w, h * 0.3); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.fillStyle = '#4fa3d9'; x.beginPath(); x.moveTo(w * 0.42, h * 0.86); x.lineTo(w * 0.58, h * 0.86); x.lineTo(w * 0.62, h); x.lineTo(w * 0.38, h); x.fill(); },
  'تلّ': (x, w, h) => { sky(x, w, h); x.fillStyle = '#7cb342'; x.beginPath(); x.moveTo(0, h); x.quadraticCurveTo(w * 0.5, h * 0.2, w, h); x.fill(); },
  'سهلٌ ساحليّ': (x, w, h) => { sky(x, w, h); x.fillStyle = '#4fa3d9'; x.fillRect(0, h * 0.55, w * 0.35, h); x.fillStyle = '#e8d6a8'; x.fillRect(w * 0.35, h * 0.55, w, h); }
};
const N = Object.keys(SC); const HIGH = { 'جبلٌ مثلج': 1, 'تلّ': 1, 'صخور': 1 }; const G3 = { 'جبلٌ مثلج': 0, 'تلّ': 0, 'صخور': 0, 'سهل': 1, 'سهلٌ ساحليّ': 1, 'وادٍ': 2 };
let cards = [], heads = [];
const header = (t, x, z, c) => { const h = makeCard({ w: 9, h: 2, text: t, font: 80, color: c }); h.rotation.x = -Math.PI / 2; h.position.set(x, 0.06, z); scene.add(h); heads.push(h); };
startLab({
  short: 'أشكال سطح الأرض', title: 'فيمَ تتشابهُ أجزاءُ سطحِ الأرض، وفيمَ تختلف؟', page: 117, grade: 'الثاني',
  materials: ['صورٌ لسهلٍ وجبلٍ مثلج وصخورٍ وأودية'], safety: 'أتعاونُ مع زملائي وأحترمُ آراءَهم.',
  hyp: { lead: 'أصنّفُ صورًا لأشكالٍ مختلفةٍ من سطحِ الأرض.', q: 'أتوقّعُ أنّني أستطيعُ تصنيفَ أشكالِ سطحِ الأرضِ حسبَ …', opts: [{ k: 'h', t: 'ارتفاعِها وشكلِها' }, { k: 'c', t: 'لونِ الصورةِ فقط' }], good: 'h' },
  overview: [[0, 32, 28], [0, 0, 0]],
  build() { N.forEach((n, i) => { const c = makeCard({ w: 7, h: 6.2, text: n, font: 70, draw: (x, w, h) => { x.save(); x.beginPath(); x.rect(14, 14, w - 28, h * 0.68); x.clip(); x.translate(14, 14); SC[n](x, w - 28, h * 0.68); x.restore(); } }); c.rotation.x = -Math.PI / 2; c.position.set(19 - i * 7.6, 0.1, -9); scene.add(c); cards.push(c); }); },
  steps: [
    { title: 'ألاحظ', hint: 'الصور', target: () => cards[0], cam: [[0, 22, 10], [0, 0, -9]], text: 'ألاحظ: فيمَ تتشابهُ هذه الصور، وفيمَ تختلف؟ أتحدّثُ عن الصورِ مع زملائي.', async run() { for (const c of cards) { await moveTo(c, [c.position.x, 1.5, c.position.z], 200); await moveTo(c, [c.position.x, 0.1, c.position.z], 200); } },
      q: [{ p: 'فيمَ يختلفُ الجبلُ عن السهل؟', o: ['الجبلُ مرتفعٌ جدًّا، والسهلُ أرضٌ منبسطة', 'لا فرقَ بينهما', 'السهلُ أعلى من الجبل'], a: 0, ex: 'الجبلُ أرضٌ مرتفعةٌ جدًّا، أمّا السهلُ فأرضٌ منبسطة.' }] },
    { title: 'أصنّفُ في مجموعتين', hint: 'الصور', target: () => cards[1], cam: [[0, 32, 30], [0, 0, 4]], text: 'أصنّف: أضعُ الصورَ في مجموعتين، وأبيّنُ كيف صنّفتُها.',
      async run() { header('أماكنُ مرتفعة', 8, -1, '#ffe0b2'); header('أماكنُ منخفضةٌ أو منبسطة', -8, -1, '#c8e6c9'); const k = [0, 0]; for (const [i, c] of cards.entries()) { const g = HIGH[N[i]] ? 0 : 1; await carry(c, [(g ? -8 : 8) + (k[g] % 2 ? -3.8 : 3.8), 0.1, 4 + Math.floor(k[g]++ / 2) * 7], [-Math.PI / 2, 0, 0], { h: 2, ms: 500 }); } addNote('مجموعتان', 'مرتفعة: جبل، تلّ، صخور — منخفضة/منبسطة: سهل، وادٍ، سهل ساحلي'); },
      q: [{ p: 'كيف صنّفتُ الصورَ في مجموعتين؟', o: ['أماكنُ مرتفعة (جبال، تلال)، وأماكنُ منخفضةٌ أو منبسطة (سهول، وديان)', 'صورٌ جميلةٌ وصورٌ غيرُ جميلة', 'لا يمكنُ تصنيفُها'], a: 0, ex: 'مثال: أماكنُ مرتفعةٌ (جبال، تلال)، وأماكنُ منخفضةٌ أو منبسطة (سهول، وديان).' }] },
    { title: 'أصنّفُ في ثلاثِ مجموعات', hint: 'الصور', target: () => cards[2], cam: [[0, 34, 30], [0, 0, 4]], text: 'أصنّف: أعيدُ تصنيفَ الصورِ في ثلاثِ مجموعات.',
      async run() { heads.forEach((h) => scene.remove(h)); heads = []; header('جبالٌ وتلال', 12, -1, '#ffe0b2'); header('سهولٌ منبسطة', 0, -1, '#c8e6c9'); header('وديانٌ منخفضة', -12, -1, '#bbdefb'); const k = [0, 0, 0];
        for (const [i, c] of cards.entries()) { const g = G3[N[i]]; await carry(c, [12 - g * 12 + (k[g] % 2 ? -2 : 2) * 0, 0.1 + k[g] * 0.05, 4 + k[g]++ * 6.8], [-Math.PI / 2, 0, 0], { h: 2, ms: 500 }); } addNote('ثلاث مجموعات', 'جبال وتلال — سهول منبسطة — وديان منخفضة'); },
      q: [{ p: 'كيف صنّفتُها في ثلاثِ مجموعات؟', o: ['جبالٌ وتلال، وسهولٌ منبسطة، ووديانٌ منخفضة', 'صخورٌ فقط', 'كلُّها في مجموعةٍ واحدة'], a: 0, ex: 'مثال: جبالٌ وتلال، وسهولٌ منبسطة، ووديانٌ منخفضة.' }] }
  ],
  concl: '<p><b>أستنتج:</b> لسطحِ الأرضِ أشكالٌ مختلفة: منها المرتفعُ كالجبالِ والتلال، ومنها المنبسطُ كالسهول، ومنها المنخفضُ كالأودية، ويمكنُ تصنيفُها بطرقٍ مختلفة.</p>',
  more: 'أتوقّع: كيف يمكنُ أن تتغيّرَ اليابسةُ خلالَ سنة؟'
});
