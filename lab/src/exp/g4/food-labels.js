// ===== كيف تساعدُنا ملصقاتُ المنتجاتِ الغذائيةِ على اختيارِ الغذاءِ المتوازن؟ — العلوم · الصف الرابع · ص ١٧٣ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeSheet, makeMagnifier, lenses, lensPose, RoundedBoxGeometry, canvasTex, shadowAll, AR } from '../../engine/ui.js';

// لكلِّ ١٠٠ جم: كربوهيدرات، دهون، بروتين، أملاح، ماء، فيتامينات
const P = [
  { n: 'حبوبُ شوفانٍ كاملة', col: '#c98a3a', v: [60, 7, 13, '٠٫٠٢ جم', '١٠ جم', 'ب١، ب٦، هـ'], good: true },
  { n: 'عصيرٌ محلًّى', col: '#e85a2a', v: [12, 0, 0.5, '٠٫٠١ جم', '٨٧ جم', 'ج (قليل)'], good: false },
  { n: 'رقائقُ بطاطس', col: '#d6b12a', v: [53, 34, 6, '١٫٥ جم', '٢ جم', 'لا يوجد'], good: false }
];
const K = ['الكربوهيدرات', 'الدهون', 'البروتين', 'الأملاح', 'الماء', 'الفيتامينات'];
let packs = [], mag, L, tbl, shown = 0;
function labelTex(p) { return canvasTex(512, 720, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = '#111'; c.textAlign = 'right'; c.font = '800 46px Tajawal'; c.fillText('الحقائقُ الغذائية', w - 30, 70); c.font = '600 28px Tajawal'; c.fillText('لكلِّ ١٠٠ جم', w - 30, 110); c.fillRect(24, 125, w - 48, 8);
  K.forEach((k, i) => { const y = 185 + i * 82; c.font = '700 34px Tajawal'; c.textAlign = 'right'; c.fillText(k, w - 30, y); c.textAlign = 'left'; const v = p.v[i]; c.fillText(typeof v === 'number' ? AR(v) + ' جم' : v, 30, y); c.fillRect(24, y + 22, w - 48, 2); }); }); }
function pack(p, i) {
  const g = new THREE.Group(); const art = canvasTex(512, 768, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, p.col); gr.addColorStop(1, '#222'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 64px Tajawal'; c.textAlign = 'center'; c.fillText(p.n, w / 2, h * 0.4); c.font = '600 34px Tajawal'; c.fillText('منتجٌ غذائيّ', w / 2, h * 0.5); });
  const lab = labelTex(p);
  const mats = [new THREE.MeshPhysicalMaterial({ map: art, roughness: 0.4, clearcoat: 0.4 }), new THREE.MeshPhysicalMaterial({ map: art, roughness: 0.4, clearcoat: 0.4 }), new THREE.MeshStandardMaterial({ color: p.col }), new THREE.MeshStandardMaterial({ color: p.col }), new THREE.MeshPhysicalMaterial({ map: art, roughness: 0.4, clearcoat: 0.4 }), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.6 })];
  const shapes = [[9, 13, 3.2], [6, 14, 6], [11, 14, 2]];
  const b = new THREE.Mesh(new RoundedBoxGeometry(...shapes[i], 3, i === 2 ? 0.9 : 0.25), mats); b.position.y = shapes[i][1] / 2; g.add(b);
  if (i === 1) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.2, 20), new THREE.MeshStandardMaterial({ color: 0xffffff })); cap.position.set(1.5, 14.6, 1.5); g.add(cap); }
  g.position.set(-20 + i * 20, 0, -2); g.rotation.y = Math.PI + R(-0.2, 0.2); shadowAll(g); scene.add(g); blob(g, 7, 0.5, false); return g; }
const drawT = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.065}px Tajawal`; x.fillText('جدولُ المقارنة (لكلِّ ١٠٠ جم)', w / 2, h * 0.06);
  const cw = w / 4.2; x.font = `800 ${h * 0.045}px Tajawal`; P.forEach((p, j) => x.fillText(p.n, w - cw * (1.6 + j), h * 0.15));
  K.forEach((k, i) => { const y = h * (0.26 + i * 0.12); x.fillStyle = '#0d5f57'; x.font = `800 ${h * 0.045}px Tajawal`; x.fillText(k, w - cw * 0.55, y);
    P.slice(0, shown).forEach((p, j) => { const v = p.v[i]; x.fillStyle = (i === 1 && v > 20) || (i === 3 && j === 2) ? '#b4232c' : '#123'; x.font = `700 ${h * 0.042}px Tajawal`; x.fillText(typeof v === 'number' ? AR(v) + ' جم' : v, w - cw * (1.6 + j), y); }); }); };
startLab({
  short: 'ملصقات المنتجات الغذائية', title: 'كيف تساعدُنا ملصقاتُ المنتجاتِ الغذائيةِ على اختيارِ الغذاءِ المتوازن؟', page: 173, grade: 'الرابع',
  materials: ['ثلاث ملصقات لثلاث موادَّ غذائية مختلفة'],
  safety: 'لا أتذوّقُ الأطعمةَ في المختبرِ دونَ إذنِ المعلّم.',
  hyp: { lead: 'أحدّدُ الأطعمةَ التي تشكّلُ غذاءً متوازنًا من خلالِ ملصقاتِ المنتجاتِ الغذائية.', q: 'أتوقّعُ أنّ الغذاءَ المتوازنَ هو الذي …', opts: [{ k: 'bal', t: 'يحتوي على موادَّ غذائيةٍ متنوّعة، وقليلُ الدهونِ والسكّرِ والأملاح' }, { k: 'sweet', t: 'طعمُه أحلى' }, { k: 'fat', t: 'فيه دهونٌ أكثر' }], good: 'bal' },
  overview: [[0, 24, 46], [0, 8, 0]],
  build() { P.forEach((p, i) => packs.push(pack(p, i))); tbl = makeSheet(30, 18, drawT); tbl.rotation.x = -Math.PI / 2; tbl.position.set(0, 0.05, 20); scene.add(tbl);
    mag = makeMagnifier(); mag.group.position.set(24, 0.75, 16); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 7, 0), dist: 9, fov: 34, k: 0 }; lenses.push(L); },
  steps: [
    { title: 'ألاحظُ الملصقات', hint: 'المنتجات', target: () => packs[0], cam: [[0, 16, 34], [0, 8, 0]], text: 'أفحصُ الملصقاتِ الثلاثة، وأقرأُ معلوماتِها الغذائية، وأسجّلُ ملاحظاتي في جدول: الكربوهيدرات، الدهون، البروتين، الأملاح، الماء، الفيتامينات.',
      async run() { for (let i = 0; i < 3; i++) { const g = packs[i]; await tween(700, (t) => g.rotation.y = Math.PI * (1 - t) + R(-0.01, 0.01)); const tg = g.localToWorld(V3(0, 7.5, 0)); tg.z += (i === 1 ? 3 : i === 2 ? 1 : 1.6); L.target.copy(tg); const camP = [g.position.x + 2, 12, 22]; camTo(camP, [g.position.x, 7, 0], 900); const ps = lensPose(tg, camP, 0.35); await carry(mag.group, ps.p, ps.r, { h: 3, ms: 900 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(1400); shown = i + 1; tbl.userData.redraw(drawT); sfx('tap'); addNote(P[i].n, K.map((k, j) => `${k}: ${typeof P[i].v[j] === 'number' ? AR(P[i].v[j]) + ' جم' : P[i].v[j]}`).join('، ')); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [24, 0.75, 16], [-Math.PI / 2, 0, -0.6], { h: 3, ms: 700 }); await camTo([0, 26, 34], [0, 0, 18], 900); } },
    { title: 'أتواصلُ مع زملائي', hint: 'الجدول', target: () => tbl, cam: [[0, 26, 34], [0, 0, 18]], text: 'أناقشُ زملائي حولَ ما قرأتُه في ملصقاتِ المنتجاتِ الغذائية.', async run() { await wait(300); },
      q: [
        { p: 'أيُّ المنتجاتِ فيه أكثرُ كميّةٍ من الدهونِ والأملاح؟', o: ['رقائقُ البطاطس', 'حبوبُ الشوفان', 'العصيرُ المحلّى'], a: 0, ex: 'رقائقُ البطاطسِ فيها ٣٤ جم دهونًا و١٫٥ جم أملاحًا في كلِّ ١٠٠ جم، وهي كميّاتٌ كبيرة.' },
        { p: 'أستنتج: أيُّ هذه الأطعمةِ أقربُ إلى الغذاءِ المتوازن؟ ولماذا؟', o: ['حبوبُ الشوفانِ الكاملة؛ فيها كربوهيدراتٌ وبروتينٌ وفيتامينات، وقليلةُ الدهونِ والأملاح', 'رقائقُ البطاطس؛ لأنّ طعمَها لذيذ', 'العصيرُ المحلّى؛ لأنّ فيه ماءً كثيرًا'], a: 0, ex: 'الأطعمةُ التي تحتوي على كميّاتٍ مناسبةٍ من الموادِّ الغذائيةِ المختلفة، وقليلةُ الدهونِ والسكّرياتِ والأملاح، مثلُ حبوبِ الشوفانِ الكاملة.' }
      ] }
  ],
  concl: '<p><b>الاستنتاج:</b> تساعدُني ملصقاتُ المنتجاتِ الغذائيةِ على معرفةِ ما في الطعامِ من كربوهيدراتٍ ودهونٍ وبروتينٍ وأملاحٍ وماءٍ وفيتامينات، فأختارُ الأطعمةَ المتنوّعةَ القليلةَ الدهونِ والسكّرِ والأملاحِ لغذاءٍ متوازن.</p>',
  more: 'أختارُ ثلاثَ موادَّ غذائيةٍ في منزلي وأتفحّصُ محتوى ملصقاتِ المنتجاتِ الغذائيةِ الموجودةِ عليها.'
});
