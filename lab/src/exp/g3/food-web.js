// ===== كيف أصمّمُ نموذجًا لشبكةٍ غذائية؟ — العلوم · الصف الثالث · ص ٨١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, picCard, makeSheet, makeScissors, emoji, AR } from '../../engine/ui.js';
const CH = [['عشب', '🌿'], ['جرادة', '🦗'], ['ضفدع', '🐸'], ['ثعبان', '🐍']];
const WEB = { n: [['عشب', '🌿', 0.5, 0.88], ['جرادة', '🦗', 0.2, 0.62], ['أرنب', '🐇', 0.5, 0.62], ['فأر', '🐁', 0.8, 0.62], ['ضفدع', '🐸', 0.2, 0.36], ['ثعبان', '🐍', 0.5, 0.36], ['صقر', '🦅', 0.65, 0.1]], e: [[0, 1], [0, 2], [0, 3], [1, 4], [4, 5], [3, 5], [2, 6], [5, 6], [3, 6]] };
let cards = [], board, big, sc;
const arrow = (x, a, b, col = '#c62828') => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 7; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); const an = Math.atan2(b[1] - a[1], b[0] - a[0]); x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(b[0] - 26 * Math.cos(an - 0.45), b[1] - 26 * Math.sin(an - 0.45)); x.lineTo(b[0] - 26 * Math.cos(an + 0.45), b[1] - 26 * Math.sin(an + 0.45)); x.fill(); };
startLab({
  short: 'الشبكة الغذائية', title: 'كيف أصمّمُ نموذجًا لشبكةٍ غذائية؟', page: 81, grade: 'الثالث',
  materials: ['مجلّات علمية', 'أقلام تلوين', '٤ بطاقات', 'مقص', 'مادة لاصقة'], safety: 'أستعملُ المقصَّ بحذر.',
  hyp: { lead: 'أصمّمُ نموذجًا لسلسلةٍ وشبكةٍ غذائية.', q: 'أتوقّعُ أنّ السهمَ في السلسلةِ الغذائيّةِ يشيرُ …', opts: [{ k: 'eater', t: 'من الغذاءِ إلى المخلوقِ الذي يأكلُه' }, { k: 'food', t: 'من المخلوقِ إلى غذائِه' }], good: 'eater' },
  overview: [[0, 32, 30], [0, 0, 2]],
  build() { CH.forEach(([n, e], i) => { const c = picCard(n, e, { w: 5, h: 5.4, font: 70 }); c.rotation.x = -Math.PI / 2; c.position.set(16 - i * 6, 0.1, -14); c.visible = false; scene.add(c); cards.push(c); });
    board = makeSheet(28, 10, (x, w, h) => { x.fillStyle = '#d7b98a'; x.fillRect(0, 0, w, h); }, { color: '#d7b98a' }); board.rotation.x = -Math.PI / 2; board.position.set(0, 0.05, -2); scene.add(board);
    big = makeSheet(26, 20, (x, w, h) => { x.fillStyle = '#fffef6'; x.fillRect(0, 0, w, h); }); big.rotation.x = -Math.PI / 2; big.position.set(0, 0.04, 18); big.visible = false; scene.add(big);
    sc = makeScissors(); sc.position.set(20, 0.4, -4); sc.rotation.set(-Math.PI / 2, 0, 0.6); scene.add(sc); blob(sc, 4, 0.4); },
  steps: [
    { title: 'أحدّدُ المخلوقات', hint: 'البطاقات', target: () => sc, cam: [[0, 26, 10], [2, 0, -12]], text: 'أحدّدُ حيوانًا يتغذّى على نبات، ثم حيوانًا ثانيًا يتغذّى عليه، ثم حيوانًا ثالثًا يتغذّى على الحيوانِ الثاني.',
      async run() { addNote('النبات', 'عشب'); addNote('حيوان يأكل النبات', 'جرادة'); addNote('حيوان يأكل الجرادة', 'ضفدع'); addNote('حيوان يأكل الضفدع', 'ثعبان'); await wait(400); },
      q: [{ p: 'أيُّ هذه الحيواناتِ يتغذّى على الجرادة؟', o: ['الضفدع', 'العشب', 'الأرنب'], a: 0, ex: 'الضفدعُ يتغذّى على الجرادة، والثعبانُ يتغذّى على الضفدع.' }] },
    { title: 'أجمعُ الصورَ على بطاقات', hint: 'المقصّ', target: () => sc, cam: [[0, 26, 10], [2, 0, -12]], text: 'أجمعُ صورًا للنباتِ والحيواناتِ الثلاثة، كلًّا على بطاقةٍ منفصلة، وأسجّلُ أسماءها عليها.',
      async run() { for (const c of cards) { await moveTo(sc, [c.position.x + 2, 0.6, c.position.z + 2.5], 250); sfx('tap', 0.3); await moveTo(sc, [c.position.x - 2, 0.6, c.position.z - 2.5], 250); c.visible = true; sfx('foil', 0.3); } await carry(sc, [20, 0.4, -4], [-Math.PI / 2, 0, 0.6], { h: 2, ms: 400 }); } },
    { title: 'ألصقُها بالترتيب', hint: 'الورقة المقوّاة', target: () => board, cam: [[0, 24, 18], [0, 0, -2]], text: 'ألصقُ البطاقاتِ الأربعَ على ورقةٍ مقوّاةٍ بالترتيبِ الذي يبيّنُ كيف يحصلُ كلُّ مخلوقٍ حيٍّ على غذائه.',
      async run() { for (const [i, c] of cards.entries()) { await carry(c, [10.5 - i * 7, 0.12, -2], [-Math.PI / 2, 0, 0], { h: 3, ms: 600 }); sfx('tap', 0.5); } } },
    { title: 'أرسمُ الأسهم', hint: 'الورقة المقوّاة', target: () => board, cam: [[0, 22, 14], [0, 0, -2]], text: 'أصلُ بينَ كلِّ مخلوقٍ حيٍّ وغذائه بسهم. هذا الترتيبُ يسمّى السلسلةَ الغذائيّة.',
      async run() { sfx('foil', 1.5); await tween(1800, (k) => board.userData.redraw((x, w, h) => { x.fillStyle = '#d7b98a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { if (k * 3 < i) break; const X1 = w * (0.875 - i * 0.25) - w * 0.1, X2 = X1 - w * 0.05 * Math.min(1, k * 3 - i); arrow(x, [X1, h * 0.5], [X2, h * 0.5]); } }), (t) => t);
        addNote('السلسلة الغذائية', 'عشب ← جرادة ← ضفدع ← ثعبان'); },
      q: [{ p: 'إلى أينَ يشيرُ السهمُ في السلسلةِ الغذائيّة؟', o: ['من الغذاءِ إلى المخلوقِ الذي يأكلُه', 'من المفترسِ إلى الفريسة', 'لا يهمّ اتّجاهُه'], a: 0, ex: 'يشيرُ السهمُ من الغذاءِ إلى المخلوقِ الذي يأكلُه، فيبيّنُ مسارَ الطاقة.' }] },
    { title: 'أعملُ شبكةً غذائيّة', hint: 'اللوحة الكبيرة', target: () => big, cam: [[0, 30, 34], [0, 0, 16]], text: 'أتعاونُ مع زملائي في عملِ لوحةٍ أكبرَ من سلاسلِنا الغذائيّة، ونرسمُ أسهمًا بينَ كلِّ مخلوقٍ وغذائه. هذا يسمّى الشبكةَ الغذائيّة.',
      async run() { big.visible = true; sfx('foil', 2); await tween(3000, (k) => big.userData.redraw((x, w, h) => { x.fillStyle = '#fffef6'; x.fillRect(0, 0, w, h); x.fillStyle = '#123'; x.font = `800 ${h * 0.045}px Tajawal`; x.textAlign = 'center';
          const ne = Math.floor(k * (WEB.e.length + 1)); WEB.e.slice(0, ne).forEach(([a, b]) => { const A = WEB.n[a], B = WEB.n[b]; const ax = A[2] * w, ay = A[3] * h, bx = B[2] * w, by = B[3] * h; const d = Math.hypot(bx - ax, by - ay); arrow(x, [ax + (bx - ax) * 70 / d, ay + (by - ay) * 70 / d], [bx - (bx - ax) * 75 / d, by - (by - ay) * 75 / d], '#2e7d32'); });
          WEB.n.forEach(([n, e, X, Y]) => { x.fillStyle = '#fff'; x.strokeStyle = '#90a4ae'; x.lineWidth = 3; x.beginPath(); x.arc(X * w, Y * h, 62, 0, 7); x.fill(); x.stroke(); emoji(x, e, X * w, Y * h - 8, 64); x.fillStyle = '#123'; x.fillText(n, X * w, Y * h + 48); }); }), (t) => t);
        addNote('الشبكة الغذائية', 'عدّة سلاسل غذائية متداخلة في لوحة واحدة'); },
      q: [{ p: 'أتوقّع: ماذا يحدثُ إذا اختفى حيوانٌ ما من شبكةٍ غذائيّة؟', o: ['تتأثّرُ الحيواناتُ التي تتغذّى عليه، وقد تزدادُ أعدادُ ما كان يتغذّى عليه', 'لا يتأثّرُ أيُّ مخلوق', 'تختفي الشبكةُ كلُّها فورًا'], a: 0, ex: 'تتأثّرُ الحيواناتُ التي تتغذّى عليه فتقلُّ أعدادُها أو تبحثُ عن غذاءٍ آخر، وقد تزدادُ أعدادُ المخلوقاتِ التي كان يتغذّى عليها.' }] }
  ],
  concl: '<p><b>أستنتج:</b> السلسلةُ الغذائيّةُ تبيّنُ كيف تنتقلُ الطاقةُ من مخلوقٍ حيٍّ إلى آخر، والشبكةُ الغذائيّةُ مجموعةُ سلاسلَ غذائيّةٍ متداخلة، وإذا اختفى مخلوقٌ منها تأثّرتِ المخلوقاتُ الأخرى.</p>',
  more: 'أستخدمُ الإنترنتَ أو أحدَ المجلّاتِ العلميةِ للحصولِ على معلوماتٍ عن حيواناتٍ تعيشُ في منطقتي. أعملُ نموذجًا لشبكةٍ غذائيةٍ أبيّنُ فيها مسارَ الطاقةِ من مخلوقٍ حيٍّ إلى آخر.'
});
