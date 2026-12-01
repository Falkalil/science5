// ===== ما الأنشطةُ التي أستخدمُ فيها الماءَ كلَّ يوم؟ — العلوم · الصف الأول · ص ٩٥ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeSheet, makePencil, emoji, AR } from '../../engine/ui.js';
const ACT = [['شربُ الماء', '🥤'], ['غسلُ الأيدي', '🧼'], ['تنظيفُ الأسنان', '🪥'], ['الوضوء', '🕌']];
const DAY = [0, 3, 1, 2, 0, 3, 1, 0, 3, 0, 1, 2, 0, 3, 1, 0, 3, 1]; // أحداثُ يومٍ كامل
let board, pen, cnt = [0, 0, 0, 0], prog = 0;
function paint(x, w, h) { x.fillStyle = '#fffef6'; x.fillRect(0, 0, w, h); x.fillStyle = '#1565c0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.075}px Tajawal`; x.fillText('استعمالاتُنا للماءِ خلالَ اليوم', w / 2, h * 0.08);
  ACT.forEach(([n, e], i) => { const Y = h * (0.24 + i * 0.2); if (i / ACT.length > prog) return; x.fillStyle = i % 2 ? '#f1f8ff' : '#e3f2fd'; x.fillRect(w * 0.03, Y - h * 0.09, w * 0.94, h * 0.18); emoji(x, e, w * 0.92, Y, h * 0.11); x.fillStyle = '#123'; x.font = `800 ${h * 0.06}px Tajawal`; x.textAlign = 'right'; x.fillText(n, w * 0.85, Y);
    const c = cnt[i]; x.strokeStyle = '#c62828'; x.lineWidth = 6; x.lineCap = 'round'; for (let k = 0; k < c; k++) { const g = Math.floor(k / 5), j = k % 5, X0 = w * 0.48 - g * w * 0.13; if (j < 4) { x.beginPath(); x.moveTo(X0 - j * 16, Y - 26); x.lineTo(X0 - j * 16, Y + 26); x.stroke(); } else { x.beginPath(); x.moveTo(X0 + 8, Y - 20); x.lineTo(X0 - 56, Y + 20); x.stroke(); } }
    x.fillStyle = '#c62828'; x.font = `800 ${h * 0.07}px Tajawal`; x.textAlign = 'center'; if (c) x.fillText(AR(c), w * 0.08, Y); }); }
startLab({
  short: 'استعمالات الماء', title: 'ما الأنشطةُ التي أستخدمُ فيها الماءَ كلَّ يوم؟', page: 95, grade: 'الأول',
  materials: ['ورقة', 'أقلامُ تلوين'], safety: 'أغلقُ الصنبورَ جيّدًا بعدَ استعمالِ الماء.',
  hyp: { lead: 'أسجّلُ عددَ مرّاتِ استعمالِ الماءِ في اليوم.', q: 'أتوقّعُ أنّ أكثرَ نشاطٍ أستعملُ فيه الماءَ هو …', opts: [{ k: 'drink', t: 'شربُ الماءِ والوضوء' }, { k: 'teeth', t: 'تنظيفُ الأسنان' }], good: 'drink' },
  overview: [[0, 30, 26], [0, 0, 0]],
  build() { board = makeSheet(30, 22, paint); board.rotation.x = -Math.PI / 2; board.position.set(0, 0.05, 0); scene.add(board); pen = makePencil(0xc62828, 12); pen.position.set(18, 0.5, 10); pen.rotation.set(0, 0.4, Math.PI / 2); scene.add(pen); },
  steps: [
    { title: 'أحدّدُ الأنشطة', hint: 'اللوحة', target: () => board, cam: [[0, 30, 22], [0, 0, 0]], text: 'أستقصي: أحدّدُ الأنشطةَ التي أستعملُ فيها الماء.',
      async run() { await tween(2000, (t) => { prog = t; board.userData.redraw(paint); }, (t) => t); prog = 1; board.userData.redraw(paint); },
      q: [{ p: 'أيُّ هذه الأنشطةِ أستعملُ فيه الماء؟', o: ['غسلُ الأيدي', 'القراءة', 'النوم'], a: 0, ex: 'أستعملُ الماءَ في غسلِ الأيدي، وتنظيفِ الأسنان، والوضوء، وشربِ الماء.' }] },
    { title: 'أسجّلُ بإشاراتِ العدّ', hint: 'القلم', target: () => pen, cam: [[0, 30, 22], [0, 0, 0]], text: 'أسجّلُ البيانات: أستخدمُ إشاراتِ العدِّ لتسجيلِ عددِ مرّاتِ استعمالِ الماءِ خلالَ اليوم.',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); const hrs = ['٦ صباحًا', '٨', '١٠', '١٢ ظهرًا', '٢', '٤', '٦ مساءً', '٨', '٩ ليلًا'];
        for (const [k, a] of DAY.entries()) { const t = (k + 1) / DAY.length; document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'الساعة ' + hrs[Math.floor(t * 8.99)];
          const Y = -11 + 22 * (0.24 + a * 0.2); await moveTo(pen, [3 - Math.floor(cnt[a] / 5) * 4, 2.2, Y - 11 + 11], 220, [0, 0.4, 0.7]); cnt[a]++; sfx('tap', 0.3); board.userData.redraw(paint); }
        ff.classList.remove('on'); await carry(pen, [18, 0.5, 10], [0, 0.4, Math.PI / 2], { h: 2, ms: 500 }); ACT.forEach(([n], i) => addNote(n, AR(cnt[i]) + ' مرّات')); },
      q: [{ p: 'ما أكثرُ نشاطٍ استعملتُ فيه الماء؟', o: ['شربُ الماءِ والوضوء', 'تنظيفُ الأسنان', 'غسلُ الأيدي'], a: 0, ex: 'مثال: شربُ الماءِ والوضوء؛ لأنّ إشاراتِ العدِّ فيهما أكثر.' }] },
    { title: 'أستنتج', hint: 'اللوحة', target: () => board, cam: [[0, 26, 24], [0, 0, 0]], text: 'ما الأشياءُ التي يمكنني أن أستعملَ فيها كمّيّةَ ماءٍ أقلّ؟', async run() { await wait(300); },
      q: [{ p: 'كيف أوفّرُ الماء؟', o: ['أغلقُ الصنبورَ أثناءَ تنظيفِ أسناني، ولا أتركُ الماءَ يجري أثناءَ غسلِ يديّ', 'أتركُ الصنبورَ مفتوحًا', 'أغسلُ يديَّ مرّاتٍ كثيرةً بلا حاجة'], a: 0, ex: 'أغلقُ الصنبورَ أثناءَ تنظيفِ أسناني، ولا أتركُ الماءَ يجري أثناءَ غسلِ يديّ.' }] }
  ],
  concl: '<p><b>أستنتج:</b> أستعملُ الماءَ كلَّ يومٍ في أنشطةٍ كثيرة: الشرب، وغسلِ الأيدي، وتنظيفِ الأسنان، والوضوء. ويجبُ أن أحافظَ على الماءِ ولا أُسرفَ فيه.</p>',
  more: 'أستنتج: ما الأشياءُ التي يمكنني أن أستعملَ فيها كمّيّةَ ماءٍ أقلّ؟'
});
