// ===== أينَ تعيشُ الحيوانات؟ — العلوم · الصف الأول · ص ٧١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeSheet, makeScissors, makePencil, picCard, emoji, AR } from '../../engine/ui.js';
const H = [['البحر', '#4fa3d9', '🌊'], ['الصحراء', '#e8c27a', '🏜️'], ['الغابة', '#5aa04a', '🌳'], ['القطبُ المتجمّد', '#e6f2fa', '🧊']];
const A = [['سمكة', '🐠', 0], ['أخطبوط', '🐙', 0], ['جمل', '🐪', 1], ['ضبّ', '🦎', 1], ['قرد', '🐒', 2], ['ببغاء', '🦜', 2], ['بطريق', '🐧', 3], ['دبٌّ قطبيّ', '🐻‍❄️', 3]];
let poster, sc, pen, cards = [], glue;
const drawPoster = (x, w, h, k = 1) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); H.forEach(([n, c, e], i) => { if (i >= k * 4) return; const X = (i % 2) * w / 2, Y = Math.floor(i / 2) * h / 2; x.fillStyle = c; x.fillRect(X + 8, Y + 8, w / 2 - 16, h / 2 - 16); x.globalAlpha = 0.25; emoji(x, e, X + w / 4, Y + h / 4, h * 0.2); x.globalAlpha = 1; x.fillStyle = '#123'; x.font = `800 ${h * 0.055}px Tajawal`; x.textAlign = 'center'; x.fillText(n, X + w / 4, Y + 46); }); };
startLab({
  short: 'أين تعيش الحيوانات', title: 'أينَ تعيشُ الحيوانات؟', page: 71, grade: 'الأول',
  materials: ['مجلّاتٌ متنوّعةٌ أو شبكةُ إنترنت', 'مقصّ', 'أقلامُ تلوين', 'مادّةٌ لاصقة'], safety: 'قد يكونُ المقصُّ حادًّا؛ أستعملُه بحذر.',
  hyp: { lead: 'أجمعُ صورًا لحيواناتٍ وأماكنِ عيشِها.', q: 'أتوقّعُ أنّ الحيواناتِ …', opts: [{ k: 'diff', t: 'تعيشُ في أماكنَ مختلفة' }, { k: 'same', t: 'تعيشُ كلُّها في مكانٍ واحد' }], good: 'diff' },
  overview: [[0, 34, 30], [0, 0, 2]],
  build() { poster = makeSheet(26, 20, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }); poster.rotation.x = -Math.PI / 2; poster.position.set(-8, 0.05, 0); scene.add(poster);
    A.forEach(([n, e], i) => { const c = picCard(n, e, { w: 4.6, h: 5, font: 64, color: '#fffdf7' }); c.rotation.x = -Math.PI / 2; c.position.set(22 - (i % 2) * 5.4, 0.1 + i * 0.01, -12 + Math.floor(i / 2) * 6); scene.add(c); cards.push(c); });
    sc = makeScissors(); sc.position.set(12, 0.4, 14); sc.rotation.set(-Math.PI / 2, 0, 0.6); scene.add(sc); blob(sc, 4, 0.4);
    pen = makePencil(0x2b7bd6, 12); pen.position.set(-26, 0.5, 12); pen.rotation.set(0, 0.4, Math.PI / 2); scene.add(pen);
    glue = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 5, 24), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 1 })); const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.4, 24), new THREE.MeshStandardMaterial({ color: 0xd23a2a })); cap.position.y = 3; glue.add(cap); glue.position.set(-24, 2.5, -10); glue.castShadow = true; scene.add(glue); blob(glue, 2, 0.5); },
  steps: [
    { title: 'ألاحظُ الصور', hint: 'صور الحيوانات', target: () => cards[0], cam: [[18, 22, 12], [19, 0, -3]], text: 'ألاحظ: أنظرُ إلى صورِ حيواناتٍ في المجلّاتِ وأماكنِ عيشِها.',
      async run() { for (const c of cards) { await moveTo(c, [c.position.x, 1.2, c.position.z], 160); await moveTo(c, [c.position.x, 0.1, c.position.z], 160); } },
      q: [{ p: 'أتواصل: أينَ يعيشُ الجمل؟', o: ['في الصحراء', 'في البحر', 'في القطبِ المتجمّد'], a: 0, ex: 'يعيشُ الجملُ في الصحراء، ويستطيعُ تحمّلَ الحرارةِ وقلّةِ الماء.' }] },
    { title: 'أرسمُ أماكنَ العيش', hint: 'أقلام التلوين', target: () => pen, cam: [[-8, 30, 18], [-8, 0, 0]], text: 'ألوّنُ على الورقةِ أماكنَ عيشِ الحيوانات: البحر، والصحراء، والغابة، والقطبَ المتجمّد.',
      async run() { await carry(pen, [-14, 2.5, -4], [0, 0.4, 0.6], { h: 2, ms: 600 }); sfx('foil', 2.5); await tween(2600, (k) => { pen.position.set(-8 + Math.sin(k * 40) * 6, 2.5, -5 + k * 10); poster.userData.redraw((x, w, h) => drawPoster(x, w, h, k)); }, (t) => t); await carry(pen, [-26, 0.5, 12], [0, 0.4, Math.PI / 2], { h: 2, ms: 600 }); } },
    { title: 'أقصُّ الصورَ وألصقُها', hint: 'المقصّ', target: () => sc, cam: [[0, 34, 26], [0, 0, 0]], text: 'أقصُّ صورَ الحيوانات، وألصقُ كلَّ حيوانٍ في المكانِ الذي يعيشُ فيه.',
      async run() { const cnt = [0, 0, 0, 0]; for (const [i, c] of cards.entries()) { const p = c.position; await moveTo(sc, [p.x + 2, 0.6, p.z + 2.6], 180); sfx('tap', 0.3); await moveTo(sc, [p.x - 2, 0.6, p.z - 2.6], 220); const hb = A[i][2], k = cnt[hb]++;
          const X = -8 + (hb % 2 ? -6.5 : 6.5) + (k ? -2.8 : 2.8), Z = (hb < 2 ? -5 : 5) + 0.6; await carry(c, [X, 0.12, Z], [-Math.PI / 2, 0, R(-0.12, 0.12)], { h: 2, ms: 500 }); sfx('tap', 0.5); }
        await carry(sc, [12, 0.4, 14], [-Math.PI / 2, 0, 0.6], { h: 2, ms: 400 }); H.forEach(([n], i) => addNote(n, A.filter((a) => a[2] === i).map((a) => a[0]).join(' و'))); },
      q: [{ p: 'ماذا لاحظتُ عن أماكنِ عيشِ الحيوانات؟', o: ['كلُّ حيوانٍ يعيشُ في مكانٍ يجدُ فيه طعامَه ومأواه', 'كلُّ الحيواناتِ تعيشُ في البحر', 'الحيواناتُ لا تحتاجُ إلى مكانٍ تعيشُ فيه'], a: 0, ex: 'كلُّ حيوانٍ يعيشُ في مكانٍ يجدُ فيه طعامَه ومأواه.' },
        { p: 'أستنتج: لماذا تعيشُ الحيواناتُ المختلفةُ في أماكنَ مختلفة؟', o: ['لأنّ لكلِّ حيوانٍ حاجاتٍ مختلفة، ويعيشُ في المكانِ الذي يلبّي حاجاتِه', 'لأنّها تحبُّ السفر', 'بلا سبب'], a: 0, ex: 'لأنّ لكلِّ حيوانٍ حاجاتٍ مختلفة، ويعيشُ في المكانِ الذي يلبّي حاجاتِه.' }] }
  ],
  concl: '<p><b>أستنتج:</b> تعيشُ الحيواناتُ في أماكنَ مختلفة؛ فكلُّ حيوانٍ يعيشُ في المكانِ الذي يجدُ فيه طعامَه ومأواه ويلبّي حاجاتِه.</p>',
  more: 'أستنتج: لماذا تعيشُ الحيواناتُ المختلفةُ في أماكنَ مختلفة؟'
});
