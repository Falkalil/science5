// ===== ما أجزاءُ النبات؟ — العلوم · الصف الأول · ص ٢١ =====
import { startLab, THREE, V3, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makePlant, makeMagnifier, lenses, lensPose, makeSheet } from '../../engine/ui.js';
let pot, mag, L, sheet;
const parts = [['الأزهار', 9.5, '#c2185b'], ['الأوراق', 6.5, '#2e7d32'], ['الساق', 3.5, '#6d4c41'], ['الجذور', -1.5, '#8d6e63']];
startLab({
  short: 'أجزاء النبات', title: 'ما أجزاءُ النبات؟', page: 21, grade: 'الأول',
  materials: ['نبات', 'عدسةٌ مكبّرة'], safety: 'أسحبُ النباتَ برفقٍ حتى لا تنقطعَ جذورُه، وأغسلُ يديَّ بعدَ ذلك.',
  hyp: { lead: 'ألاحظُ أجزاءَ النباتِ بالعدسةِ المكبّرة.', q: 'أتوقّعُ أنّ للنباتِ أجزاءً، منها …', opts: [{ k: 'parts', t: 'الجذورُ والساقُ والأوراقُ والأزهار' }, { k: 'one', t: 'جزءٌ واحدٌ فقط' }], good: 'parts' },
  overview: [[0, 22, 36], [0, 6, 0]],
  build() { pot = makePlant({ leaves: 8, flower: true, roots: true }); pot.position.set(-6, 0, 0); scene.add(pot); blob(pot, 6, 0.5, false);
    mag = makeMagnifier(); mag.group.position.set(10, 0.75, 12); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 0, 0), dist: 4, fov: 30, k: 0 }; lenses.push(L);
    sheet = makeSheet(14, 16, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(18, 0.05, 0); scene.add(sheet); },
  steps: [
    { title: 'أسحبُ النباتَ برفق', hint: 'النبات', target: () => pot, cam: [[0, 18, 30], [0, 6, 0]], text: 'أسحبُ النباتَ من التربةِ برفق.',
      async run() { const pl = pot.userData.plant; const wp = pl.getWorldPosition(V3(0, 0, 0)); scene.attach(pl); sfx('sand', 1); await moveTo(pl, [wp.x, wp.y + 10, wp.z], 1200); await carry(pl, [4, 4, 2], [0, 0, 0], { h: 1, ms: 900 }); objs.pl = pl; } },
    { title: 'ألاحظُ بالعدسةِ المكبّرة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[4, 14, 24], [4, 6, 2]], text: 'أستخدمُ العدسةَ المكبّرة، وأنظرُ إلى ساقِ النباتِ وأوراقِه وجذوره.',
      async run() { for (const [n, y] of [['الجذور', 1.5], ['الساق', 7], ['الأوراق', 10], ['الأزهار', 13.1]]) { L.target.set(4, y, 2); const ps = lensPose(L.target, [4, 14, 24], 0.4); camTo([4, y + 6, 22], [4, y, 2], 800); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 800 }); if (L.k < 1) await tween(400, (t) => L.k = t); sfx('tap'); await wait(900); addNote(n, 'رأيتُه بالعدسة المكبّرة'); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [10, 0.75, 12], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 700 }); },
      q: [{ p: 'ما الأجزاءُ التي رأيتُها؟', o: ['الجذور، والساق، والأوراق، والأزهار', 'العيونُ والأرجل', 'الأجنحةُ والريش'], a: 0, ex: 'للنباتِ جذورٌ وساقٌ وأوراقٌ وأزهار.' }] },
    { title: 'أرسمُ النبات', hint: 'الورقة', target: () => sheet, cam: [[16, 22, 16], [18, 0, 0]], text: 'أرسمُ شكلًا للنباتِ بأجزائه المختلفة.',
      async run() { sfx('foil', 2.5); await tween(2600, (t) => sheet.userData.redraw((x, w, h) => { x.save(); x.beginPath(); x.rect(0, h * (1 - t), w, h * t); x.clip(); const cx = w * 0.32;
          x.strokeStyle = '#6d4c41'; x.lineWidth = 6; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(cx, h * 0.78); x.quadraticCurveTo(cx + i * 15, h * 0.86, cx + i * 25, h * 0.95); x.stroke(); }
          x.strokeStyle = '#4e7d2e'; x.lineWidth = 10; x.beginPath(); x.moveTo(cx, h * 0.78); x.lineTo(cx, h * 0.18); x.stroke();
          x.fillStyle = '#43a047'; [[0.6, -1], [0.48, 1], [0.38, -1], [0.3, 1]].forEach(([y, s]) => { x.beginPath(); x.ellipse(cx + s * 40, h * y, 40, 16, s * -0.5, 0, 7); x.fill(); });
          x.fillStyle = '#ec407a'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(cx + Math.cos(k) * 22, h * 0.14 + Math.sin(k) * 22, 16, 9, k, 0, 7); x.fill(); } x.fillStyle = '#fdd835'; x.beginPath(); x.arc(cx, h * 0.14, 10, 0, 7); x.fill();
          x.font = `800 ${h * 0.05}px Tajawal`; x.textAlign = 'left'; [['الزهرة', 0.15, '#c2185b'], ['الأوراق', 0.45, '#2e7d32'], ['الساق', 0.68, '#6d4c41'], ['الجذور', 0.9, '#8d6e63']].forEach(([n, y, c]) => { x.fillStyle = c; x.fillText('← ' + n, w * 0.55, h * y); }); x.restore(); }), (t) => t); },
      q: [{ p: 'أستنتج: لماذا خلقَ اللهُ النباتَ مكوّنًا من أجزاءٍ مختلفة؟', o: ['لأنّ لكلِّ جزءٍ عملًا يساعدُ النباتَ على البقاءِ حيًّا', 'لكي يكونَ جميلًا فقط', 'لا يوجدُ سبب'], a: 0, ex: 'لكلِّ جزءٍ عمل: الجذورُ تثبّتُ النباتَ وتأخذُ الماء، والساقُ تنقلُ الماء، والأوراقُ تصنعُ الغذاء.' }] }
  ],
  concl: '<p><b>أستنتج:</b> للنباتِ أجزاءٌ: الجذورُ تثبّتُه وتمتصُّ الماء، والساقُ تحملُه وتنقلُ الماء، والأوراقُ تصنعُ الغذاء، والأزهارُ تكوّنُ البذور.</p>',
  more: 'أقارنُ بينَ أجزاءِ نباتين مختلفين، وأرسمُ ما ألاحظُه.'
});
