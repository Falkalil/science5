// ===== ماذا يحدثُ عندما يتغيّرُ النظامُ البيئيّ؟ — العلوم · الصف الخامس · ص ١٢٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeRuler, makeSheet, makeMagnifier, lenses, lensPose, canvasTex, noise, AR } from '../../engine/ui.js';

// سُمكُ الحلقاتِ بالملّيمتر (من المركزِ إلى الخارج) — ١٢ سنة
const RING = [9, 8, 9, 4, 3, 8, 9, 5, 8, 9, 4, 8];
const FIRE = 7, DISEASE = 10; // فهرسُ الحلقة (٠-مبدوء): الثامنة فيها ندبةٌ سوداء، والحادية عشرة ندبةٌ طويلة
const RMAX = RING.reduce((a, b) => a + b, 0) + 4;
let cookie, ruler, sheet, mag, L, hiRing = -1, measured = [];
function drawCookie(c, w, h) {
  const cx = w / 2, cy = h / 2, k = (w / 2 - 20) / (RMAX + 8);
  c.fillStyle = '#4a3020'; c.fillRect(0, 0, w, h);
  const bark = (RMAX + 8) * k; const g = c.createRadialGradient(cx, cy, 0, cx, cy, bark); g.addColorStop(0, '#e8c898'); g.addColorStop(1, '#d4a670'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, bark - 2, 0, 7); c.fill();
  let r = 3;
  const wob = (a, rr, i) => rr * (1 + 0.025 * Math.sin(a * 3 + i) + 0.015 * Math.sin(a * 7 - i * 2));
  RING.forEach((mm, i) => { const r0 = r, r1 = r + mm; r = r1;
    c.beginPath(); for (let s = 0; s <= 120; s++) { const a = s / 120 * Math.PI * 2; const rr = wob(a, r1, i) * k; s ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + rr, cy); }
    c.strokeStyle = 'rgba(120,72,30,.95)'; c.lineWidth = Math.max(2.5, k * 1.4); c.stroke();
    c.strokeStyle = 'rgba(150,100,50,.35)'; c.lineWidth = Math.max(1.5, (r1 - r0) * k * 0.45); c.beginPath(); for (let s = 0; s <= 120; s++) { const a = s / 120 * Math.PI * 2; const rr = wob(a, r1 - (r1 - r0) * 0.35, i) * k; s ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + rr, cy); } c.stroke();
    if (i === FIRE) { c.fillStyle = '#1a120c'; c.beginPath(); c.ellipse(cx + Math.cos(-0.6) * (r0 + mm / 2) * k, cy + Math.sin(-0.6) * (r0 + mm / 2) * k, mm * k * 1.1, mm * k * 0.6, -0.6 + Math.PI / 2, 0, 7); c.fill(); }
    if (i === DISEASE) { c.strokeStyle = '#3a2416'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, (r0 + mm / 2) * k, 2.2, 3.1); c.stroke(); }
    if (i === hiRing) { c.strokeStyle = 'rgba(214,40,40,.9)'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, r1 * k, 0, 7); c.stroke(); }
  });
  noise(c, w, h, 9000, '#6a4020', 0.03, 0.1, 1, 2);
  for (let i = 0; i < 40; i++) { const a = R(0, 6.28); c.strokeStyle = 'rgba(90,50,20,.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * bark * 0.95, cy + Math.sin(a) * bark * 0.95); c.stroke(); }
}
const drawSheet = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.07}px Tajawal`; x.fillText('سُمكُ الحلقات (ملّيمتر)', w / 2, h * 0.08);
  RING.forEach((mm, i) => { const col = i % 6, row = Math.floor(i / 6); const X = w * (0.92 - col * 0.165), Y = h * (0.3 + row * 0.38); x.fillStyle = '#555'; x.font = `700 ${h * 0.05}px Tajawal`; x.fillText('السنة ' + AR(i + 1), X, Y); if (measured[i]) { x.fillStyle = mm <= 5 ? '#b4232c' : '#0d6b62'; x.font = `800 ${h * 0.085}px Tajawal`; x.fillText(AR(mm), X, Y + h * 0.13); } }); };
startLab({
  short: 'حلقات ساق الشجرة', title: 'ماذا يحدثُ عندما يتغيّرُ النظامُ البيئيّ؟', page: 127, grade: 'الخامس',
  materials: ['مسطرة', 'نموذج ساق شجرة'],
  safety: 'أتعاملُ مع نموذجِ الساقِ بحذرٍ فقد تكونُ حوافُّه خشنة.',
  hyp: { lead: 'يُضافُ إلى ساقِ الشجرةِ حلقةٌ جديدةٌ من الخشبِ كلَّ عام. كيف تغيّرتِ الأنظمةُ البيئيةُ للأشجار؟', q: 'أتوقّعُ أنّ حلقاتِ الشجرة …',
    opts: [{ k: 'vary', t: 'يختلفُ سُمكُها باختلافِ ظروفِ كلِّ سنة' }, { k: 'same', t: 'متساويةُ السُّمكِ دائمًا' }], good: 'vary' },
  overview: [[0, 34, 40], [0, 0, 2]],
  build() {
    const tex = canvasTex(1024, 1024, drawCookie); objs.tex = tex;
    const barkT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#4a3020'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { c.fillStyle = `rgba(${R(20, 60) | 0},${R(12, 40) | 0},8,.8)`; c.fillRect(x, 0, R(2, 5), h); } noise(c, w, h, 3000, '#8a6a4a', 0.1, 0.3, 1, 3); }, true, [6, 1]);
    cookie = new THREE.Mesh(new THREE.CylinderGeometry(12, 12.3, 3, 96, 1), [new THREE.MeshStandardMaterial({ map: barkT, bumpMap: barkT, bumpScale: 3, roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 })]);
    cookie.position.set(0, 1.5, 0); cookie.castShadow = true; cookie.receiveShadow = true; scene.add(cookie); blob(cookie, 14, 0.5, false);
    ruler = makeRuler(30); ruler.position.set(0, 0.13, 18); scene.add(ruler);
    sheet = makeSheet(24, 9, drawSheet); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-26, 0.05, 8); scene.add(sheet);
    const info = makeSheet(20, 12, (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.09}px Tajawal`; x.fillText('جدولُ تفسيرِ الحلقات', w * 0.95, h * 0.1);
      [['حلقةٌ سميكة', 'ظروفُ نموٍّ جيّدة'], ['حلقةٌ رقيقة', 'ظروفُ نموٍّ غيرُ مناسبة'], ['ندبٌ سوداء', 'حريق'], ['ندبٌ طويلةٌ رقيقة', 'أمراضٌ أو حشرات']].forEach(([a, b], i) => { x.fillStyle = '#0d5f57'; x.font = `800 ${h * 0.075}px Tajawal`; x.fillText(a, w * 0.95, h * (0.3 + i * 0.19)); x.fillStyle = '#333'; x.font = `600 ${h * 0.07}px Tajawal`; x.fillText('← ' + b, w * 0.55, h * (0.3 + i * 0.19)); }); });
    info.rotation.x = -Math.PI / 2; info.position.set(26, 0.05, 6); scene.add(info);
    mag = makeMagnifier(); mag.group.position.set(18, 0.75, 18); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 3, 0), dist: 7, fov: 30, k: 0 }; lenses.push(L);
  },
  steps: [
    {
      title: 'أعدُّ الحلقات', hint: 'نموذج الساق', target: () => cookie, cam: [[0, 30, 14], [0, 3, 0]],
      text: 'أعدُّ الحلقاتِ في النموذج. ما عمرُ هذه الشجرة؟',
      async run() { for (let i = 0; i < RING.length; i++) { hiRing = i; objs.tex.image.getContext('2d') && (drawCookie(objs.tex.image.getContext('2d'), 1024, 1024), objs.tex.needsUpdate = true); sfx('tap'); await wait(420); } hiRing = -1; drawCookie(objs.tex.image.getContext('2d'), 1024, 1024); objs.tex.needsUpdate = true; },
      q: [{ p: 'كم حلقةً عددتُ؟ وما عمرُ الشجرة؟', o: [`${AR(12)} حلقة؛ فعمرُها ${AR(12)} سنة`, `${AR(6)} حلقات؛ فعمرُها ${AR(6)} سنوات`, `${AR(24)} حلقة؛ فعمرُها ${AR(24)} سنة`], a: 0, ex: 'تُضافُ حلقةٌ واحدةٌ كلَّ عام؛ فعددُ الحلقاتِ يساوي عمرَ الشجرة: ١٢ سنة.' }]
    },
    {
      title: 'أقيسُ سُمكَ كلِّ حلقة', hint: 'المسطرة', target: () => ruler, cam: [[-6, 24, 24], [-6, 1, 4]],
      text: 'أستخدمُ المسطرةَ لقياسِ سُمكِ كلِّ حلقة، وأسجّلُ قياساتي.',
      async run() {
        await moveTo(ruler, [15.65, 3.15, -1.6], 900, [0, 0, 0]);
        const tgt = V3(6, 3.1, 0); L.target.copy(tgt); const ps = lensPose(tgt, [-6, 24, 24], 0.35); await carry(mag.group, ps.p, ps.r, { h: 4, ms: 1000 }); await tween(500, (t) => { L.k = t; });
        for (let i = 0; i < RING.length; i++) { hiRing = i; drawCookie(objs.tex.image.getContext('2d'), 1024, 1024); objs.tex.needsUpdate = true; measured[i] = 1; sheet.userData.redraw(drawSheet); sfx('tap'); await wait(380); }
        hiRing = -1; drawCookie(objs.tex.image.getContext('2d'), 1024, 1024); objs.tex.needsUpdate = true;
        await tween(400, (t) => { L.k = 1 - t; }); await carry(mag.group, [18, 0.75, 18], [-Math.PI / 2, 0, -0.6], { h: 3, ms: 800 });
        await camTo([-22, 18, 22], [-24, 0, 8], 1000);
        addNote('سُمك الحلقات (مم)', RING.map((m, i) => `${AR(i + 1)}: ${AR(m)}`).join('، '));
      }
    },
    {
      title: 'أفسّرُ البيانات', hint: 'جدول التفسير', target: () => cookie, cam: [[10, 26, 24], [8, 1, 4]],
      text: 'أستعملُ المعلوماتِ في الجدول (حلقةٌ سميكة: ظروفُ نموٍّ جيّدة – حلقةٌ رقيقة: ظروفٌ غيرُ مناسبة – ندبٌ سوداء: حريق – ندبٌ طويلةٌ رقيقة: أمراضٌ أو حشرات) لأفسّرَ الحلقات.',
      async run() { hiRing = FIRE; drawCookie(objs.tex.image.getContext('2d'), 1024, 1024); objs.tex.needsUpdate = true; await camTo([2, 20, 10], [2, 3, 0], 1200); await wait(800);
        addNote('تفسيري', 'السنتان ٤ و٥ و٨ و١١ حلقات رقيقة (ظروف غير مناسبة)، وفي الحلقة الثامنة ندبة سوداء (حريق)، وفي الحلقة الحادية عشرة ندبة طويلة (مرض أو حشرات)'); },
      q: [
        { p: 'في أيِّ السنواتِ كانتِ الحلقاتُ أكثرَ سُمكًا؟ وفي أيِّها كانتْ أقلَّ سُمكًا؟', o: ['السميكةُ في سنواتِ الدفءِ والأمطارِ الجيّدة، والرقيقةُ في سنواتِ البردِ والجفاف', 'السميكةُ في سنواتِ الجفاف', 'كلُّها متساوية'], a: 0, ex: 'الحلقاتُ السميكةُ (٨–٩ مم) في سنواتِ الدفءِ والأمطارِ الجيّدة، والرقيقةُ (٣–٥ مم) في سنواتِ البردِ والجفاف، مثلَ السنتينِ الرابعةِ والخامسة.' },
        { p: 'أتوقّع: ماذا حدثَ للشجرةِ عندما كان عمرُها ثمانيَ سنوات؟', o: ['تعرّضتْ لحريق؛ ففي الحلقةِ الثامنةِ ندبةٌ سوداء', 'نمتْ نموًّا ممتازًا', 'أصابتْها حشراتٌ فقط'], a: 0, ex: 'في الحلقةِ الثامنةِ ندبةٌ سوداء، وهي رقيقةٌ أيضًا؛ فقد تعرّضتِ الشجرةُ لحريقٍ في تلك السنة.' },
        { p: 'أستنتج: ما التغيّراتُ البيئيةُ التي شهدتْها الشجرة؟ وكيف أعرفُ ذلك؟', o: ['سنواتُ جفافٍ وسنواتٌ جيّدة وحريقٌ ومرض؛ أعرفُها من سُمكِ الحلقاتِ والندب', 'لم تتغيّرْ بيئتُها أبدًا', 'أعرفُ ذلك من لونِ اللحاءِ فقط'], a: 0, ex: 'شهدتْ سنواتِ جفافٍ وسنواتٍ جيّدة، وحريقًا في عمرِ ٨ سنوات، ومرضًا أو حشراتٍ في عمرِ ١١ سنة؛ وأعرفُ ذلك من سُمكِ الحلقاتِ ووجودِ الندب.' }
      ]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> تحفظُ حلقاتُ ساقِ الشجرةِ سجلًّا لتغيّراتِ النظامِ البيئيّ؛ فالحلقاتُ السميكةُ تدلُّ على ظروفٍ جيّدة، والرقيقةُ على الجفافِ أو البرد، والندبُ على الحرائقِ أو الأمراض.</p>',
  more: 'أبحثُ في الإنترنت أو الصحفِ عن أخبارِ حرائقَ كبيرةٍ حدثتْ في مكانٍ ما. أيُّ أجزاءِ النظامِ البيئيِّ عادَ إلى وضعِه الطبيعيِّ بمعدّلٍ أسرع؟ ولماذا؟'
});
