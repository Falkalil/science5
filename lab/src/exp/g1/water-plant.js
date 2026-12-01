// ===== ماذا يحدثُ للنباتِ إذا لم يحصلْ على الماء؟ — العلوم · الصف الأول · ص ٣٧ =====
import { startLab, THREE, V3, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makePlant, makeSheet, makeCard, AR } from '../../engine/ui.js';
let A, B, cup, sheet, tagA, tagB;
startLab({
  short: 'النبات والماء', title: 'ماذا يحدثُ للنباتِ إذا لم يحصلْ على الماء؟', page: 37, grade: 'الأول',
  materials: ['نباتان', 'ماء'], safety: 'أمسحُ الماءَ إذا انسكبَ على الأرضِ حتى لا أنزلق.',
  hyp: { lead: 'أضعُ نباتينِ في مكانٍ مشمس، وأروي أحدَهما وأتركُ الآخرَ دونَ ماء.', q: 'أتوقّع: النباتُ الذي لا أرويه …', opts: [{ k: 'wilt', t: 'يذبلُ وتتدلّى أوراقُه' }, { k: 'grow', t: 'ينمو أكثرَ من الآخر' }, { k: 'same', t: 'يبقى كما هو' }], good: 'wilt' },
  overview: [[0, 22, 38], [0, 6, 0]],
  build() { A = makePlant({ leaves: 7 }); A.position.set(-8, 0, 0); scene.add(A); blob(A, 6, 0.5, false); B = makePlant({ leaves: 7 }); B.position.set(8, 0, 0); scene.add(B); blob(B, 6, 0.5, false);
    tagA = makeCard({ w: 6, h: 2.4, text: 'أرويه', font: 110, color: '#e3f2fd' }); tagA.position.set(-8, 1.2, 5); tagA.rotation.x = -0.5; scene.add(tagA);
    tagB = makeCard({ w: 6, h: 2.4, text: 'بلا ماء', font: 110, color: '#fff3e0' }); tagB.position.set(8, 1.2, 5); tagB.rotation.x = -0.5; scene.add(tagB);
    cup = new Beaker(); cup.setMl(230); cup.group.position.set(20, 0, 6); scene.add(cup.group); blob(cup.group, 5, 0.5);
    sheet = makeSheet(20, 11, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-26, 0.05, 6); scene.add(sheet); },
  steps: [
    { title: 'أروي نباتًا واحدًا', hint: 'كأس الماء', target: () => cup.group, cam: [[0, 20, 34], [0, 5, 0]], text: 'أضعُ النباتينِ في مكانٍ مشمس، وأروي أحدَهما بالماء، وأتركُ الآخرَ دونَ ماء.',
      async run() { await carry(cup.group, [-12, 12, 0], [0, 0, 0], { h: 3, ms: 800 }); await moveTo(cup.group, [-12, 12, 0], 300, [0, 0, -1]); sfx('pour', 1); await tween(900, () => cup.setMl(cup.ml - 1.5)); await moveTo(cup.group, [-12, 12, 0], 250, [0, 0, 0]); await carry(cup.group, [20, 0, 6], [0, 0, 0], { h: 2, ms: 600 }); } },
    { title: 'أراقبُ مدّةَ أسبوع', hint: 'النباتان', target: () => B, cam: [[0, 18, 32], [0, 6, 0]], text: 'أراقبُ النباتينِ مدّةَ أسبوع: أروي الأوّلَ كلَّ يوم، ولا أروي الثاني.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); await tween(9000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 6)); A.userData.grow(t * 0.6); B.userData.wilt(t); }, (t) => t); ff.classList.remove('on');
        await camTo([0, 14, 26], [0, 5, 0], 1000); addNote('النبات الذي أرويه', 'بقي أخضر ونما'); addNote('النبات بلا ماء', 'ذبل وتدلّت أوراقه وتغيّر لونها'); },
      q: [{ p: 'ماذا حدثَ للنباتِ الذي لم يحصلْ على الماء؟', o: ['ذبلَ وتدلّتْ أوراقُه وتغيّرَ لونُها', 'نما أكثر', 'ظهرتْ له أزهارٌ جديدة'], a: 0, ex: 'النباتُ الذي لم يحصلْ على الماءِ ذبلَ وتدلّتْ أوراقُه وتغيّرَ لونُها.' }] },
    { title: 'أرسمُ ما حدث', hint: 'الورقة', target: () => sheet, cam: [[-24, 22, 20], [-26, 0, 6]], text: 'أسجّلُ البيانات: أرسمُ ما يحدثُ للنباتين.',
      async run() { sfx('foil', 2); await tween(2200, (t) => sheet.userData.redraw((x, w, h) => { x.save(); x.beginPath(); x.rect(0, 0, w * t, h); x.clip();
          const pl = (cx, wl, lab) => { x.fillStyle = '#a0522d'; x.beginPath(); x.moveTo(cx - 70, h * 0.68); x.lineTo(cx + 70, h * 0.68); x.lineTo(cx + 55, h * 0.92); x.lineTo(cx - 55, h * 0.92); x.fill(); x.strokeStyle = wl ? '#8d8a3a' : '#2e7d32'; x.lineWidth = 8; x.beginPath(); x.moveTo(cx, h * 0.68); x.quadraticCurveTo(cx + (wl ? 50 : 0), h * 0.4, cx + (wl ? 80 : 0), h * (wl ? 0.4 : 0.22)); x.stroke();
            x.fillStyle = wl ? '#b5a642' : '#43a047'; for (let i = 0; i < 4; i++) { const y = h * (0.6 - i * 0.09); x.beginPath(); x.ellipse(cx + (i % 2 ? 36 : -36) + (wl ? i * 12 : 0), y + (wl ? 40 : 0), 34, 13, (i % 2 ? 1 : -1) * (wl ? -1.2 : 0.5), 0, 7); x.fill(); }
            x.fillStyle = '#123'; x.font = `800 ${h * 0.08}px Tajawal`; x.textAlign = 'center'; x.fillText(lab, cx, h * 0.1); };
          pl(w * 0.72, false, 'أرويه'); pl(w * 0.28, true, 'بلا ماء'); x.restore(); }), (t) => t); } },
    { title: 'أصنّف', hint: 'النباتان', target: () => A, cam: [[0, 16, 30], [0, 5, 0]], text: 'أيُّ النباتاتِ يعيشُ في الأماكنِ الجافّة، وأيُّها يعيشُ في الأماكنِ الرطبة؟', async run() { await wait(300); },
      q: [{ p: 'أصنّف: أيُّ النباتاتِ يعيشُ في الأماكنِ الجافّة؟', o: ['الصبّارُ والنباتاتُ الشوكيّة', 'أشجارُ الغابةِ ذاتُ الأوراقِ الكبيرة', 'نباتُ الأرزّ'], a: 0, ex: 'الصبّارُ والنباتاتُ الشوكيّةُ تعيشُ في الأماكنِ الجافّة، وأشجارُ الغابةِ ذاتُ الأوراقِ الكبيرةِ تعيشُ في الأماكنِ الرطبة.' }] }
  ],
  concl: '<p><b>أستنتج:</b> يحتاجُ النباتُ إلى الماءِ ليعيشَ وينمو؛ والنباتُ الذي لا يحصلُ على الماءِ يذبلُ وتتدلّى أوراقُه ويتغيّرُ لونُها.</p>',
  more: 'أصنّف: أيُّ النباتاتِ يعيشُ في الأماكنِ الجافّة، وأيُّها يعيشُ في الأماكنِ الرطبة؟'
});
