// ===== كيف يمكنُ أن نصنّفَ الحيوانات؟ — العلوم · الصف الثاني · ص ٥٣ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, picCard, choose, makeCard, AR } from '../../engine/ui.js';
const A = [['أرنب', '🐇', { c: 'شعر', l: 4, w: 'اليابسة' }], ['ضفدع', '🐸', { c: 'جلدٌ رطب', l: 4, w: 'الماء واليابسة' }], ['هدهد', '🐦', { c: 'ريش', l: 2, w: 'اليابسة' }], ['ذبابة', '🪰', { c: 'جسمٌ صلب', l: 6, w: 'اليابسة' }], ['ثعبان', '🐍', { c: 'قشور', l: 0, w: 'اليابسة' }], ['سمكة', '🐟', { c: 'قشور', l: 0, w: 'الماء' }]];
let cards = [], heads = [];
startLab({
  short: 'تصنيف الحيوانات', title: 'كيف يمكنُ أن نصنّفَ الحيوانات؟', page: 53, grade: 'الثاني',
  materials: ['صورُ حيوانات: أرنب، ضفدع، هدهد، ذبابة، ثعبان، سمكة'], safety: 'أتعاملُ مع البطاقاتِ بهدوءٍ وأتعاونُ مع زملائي.',
  hyp: { lead: 'أصنّفُ الحيواناتِ في مجموعاتٍ حسبَ صفاتِها.', q: 'أتوقّعُ أنّني أصنّفُ الحيواناتِ حسبَ …', opts: [{ k: 'traits', t: 'غطاءِ الجسمِ وعددِ الأرجلِ ومكانِ العيش' }, { k: 'none', t: 'لا يمكنُ تصنيفُها' }], good: 'traits' },
  overview: [[0, 30, 26], [0, 0, 0]],
  build() { A.forEach(([n, e], i) => { const c = picCard(n, e, { w: 6, h: 6.6, font: 76 }); c.rotation.x = -Math.PI / 2; c.position.set(17.5 - i * 7, 0.1, -10); c.userData.t = A[i][2]; scene.add(c); cards.push(c); }); },
  steps: [
    { title: 'أصنّفُ الحيوانات', hint: 'صور الحيوانات', target: () => cards[0], cam: [[0, 30, 26], [0, 0, 0]], text: 'أنظرُ إلى صورِ الحيوانات، وأضعُها في مجموعات، وأبيّنُ كيف أصنّفُها.',
      async run() { const c = await choose('حسبَ أيِّ صفةٍ أصنّف؟', ['غطاءُ الجسم', 'عددُ الأرجل', 'مكانُ العيش']); const f = ['c', 'l', 'w'][c];
        const lab = (v) => f === 'l' ? (v ? AR(v) + ' أرجل' : 'بلا أرجل') : v; const keys = [...new Set(cards.map((cd) => cd.userData.t[f]))]; heads.forEach((h) => scene.remove(h)); heads = [];
        keys.forEach((k, g) => { const hd = makeCard({ w: 6.5, h: 2, text: lab(k), font: 90, color: ['#e3f2fd', '#e8f5e9', '#fff3e0', '#fce4ec', '#ede7f6'][g] }); hd.rotation.x = -Math.PI / 2; hd.position.set((keys.length - 1) * 3.75 - g * 7.5, 0.06, -1.5); scene.add(hd); heads.push(hd); });
        const cnt = {}; for (const cd of cards) { const g = keys.indexOf(cd.userData.t[f]); const k = cnt[g] = (cnt[g] || 0) + 1; await carry(cd, [(keys.length - 1) * 3.75 - g * 7.5, 0.1, 3 + (k - 1) * 7.2], [-Math.PI / 2, 0, 0], { h: 2, ms: 500 }); }
        keys.forEach((k) => addNote('مجموعة: ' + lab(k), cards.filter((cd) => cd.userData.t[f] === k).map((cd) => A[cards.indexOf(cd)][0]).join('، '))); await camTo([0, 34, 30], [0, 0, 6], 800); } },
    { title: 'أتحدّثُ إلى زميلي', hint: 'المجموعات', target: () => cards[2], cam: [[0, 34, 30], [0, 0, 6]], text: 'أتحدّثُ إلى زميلي عن مجموعاتِ الحيوانات. ما المجموعاتُ التي صنّفَ زميلي فيها الحيوانات؟', async run() { await wait(300); },
      q: [{ p: 'ما الصفاتُ التي يمكنُ استخدامُها في التصنيف؟', o: ['غطاءُ الجسم، وعددُ الأرجل، ومكانُ العيش، وطريقةُ الحركة', 'اسمُ الحيوانِ فقط', 'لونُ البطاقة'], a: 0, ex: 'غطاءُ الجسم (شعر، ريش، قشور)، وعددُ الأرجل، ومكانُ العيش (الماءُ أو اليابسة)، وطريقةُ الحركة.' }] },
    { title: 'أقارن', hint: 'الهدهد', target: () => cards[2], cam: [[0, 30, 26], [0, 0, 4]], text: 'أقارن: فيمَ تتشابهُ مجموعاتي ومجموعاتُ زملائي، وفيمَ تختلف؟', async run() { const h = cards[2]; await moveTo(h, [h.position.x, 3, h.position.z], 400); await moveTo(h, [h.position.x, 0.1, h.position.z], 400); },
      q: [{ p: 'في أيِّ مجموعةٍ أضعُ الهدهد؟ ولماذا؟', o: ['الطيور؛ لأنّ جسمَه مغطًّى بالريشِ وله جناحانِ ومنقار', 'الأسماك؛ لأنّه يسبح', 'الحشرات؛ لأنّ له ستَّ أرجل'], a: 0, ex: 'في مجموعةِ الطيور؛ لأنّ جسمَه مغطًّى بالريشِ وله جناحانِ ومنقار.' }] }
  ],
  concl: '<p><b>أستنتج:</b> يمكنُ تصنيفُ الحيواناتِ في مجموعاتٍ حسبَ صفاتِها، مثلَ: غطاءِ الجسم (شعر، ريش، قشور)، وعددِ الأرجل، ومكانِ العيش، وطريقةِ الحركة.</p>',
  more: 'أصنّف: أفكّرُ في الحيواناتِ التي تعيشُ على اليابسة. كيف يمكنُ أن أصنّفَها؟'
});
