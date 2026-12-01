// ===== كيف نصنّفُ الصخور؟ — العلوم · الصف الثاني · ص ١٣٩ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, canvasTex, noise, lumpGeo, makeMagnifier, lenses, lensPose, makeSheet, choose, AR } from '../../engine/ui.js';
const T = [ // [الاسم، اللون الأساسي، النقش، الحجم، الملمس، اللونُ للتصنيف]
  ['غرانيت', '#c9b8a8', 'speck', 1.6, 'خشن', 'فاتح'], ['بازلت', '#3a3a3e', 'pore', 1.4, 'خشن', 'داكن'], ['رخام', '#f2efe8', 'vein', 1.2, 'ناعم', 'فاتح'], ['حجرٌ رمليّ', '#d9a066', 'sand', 1.7, 'خشن', 'ملوّن'], ['حصى نهريّ', '#8a8f96', 'smooth', 0.9, 'ناعم', 'داكن'], ['حجرٌ جيريّ', '#e6dcc4', 'fossil', 1.3, 'ناعم', 'فاتح'], ['صخرٌ أحمر', '#a3472f', 'speck', 1.0, 'خشن', 'ملوّن'], ['حصى أسود', '#2a2a2a', 'smooth', 0.8, 'ناعم', 'داكن']];
function tex([, base, k]) { return canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); if (k === 'speck') { noise(c, w, h, 5000, '#222', 0.3, 0.8, 2, 5); noise(c, w, h, 4000, '#fff', 0.3, 0.8, 2, 5); noise(c, w, h, 2000, '#d88', 0.2, 0.5, 2, 4); }
  if (k === 'pore') { noise(c, w, h, 600, '#111', 0.5, 0.9, 2, 6); noise(c, w, h, 3000, '#666', 0.1, 0.3, 1, 2); } if (k === 'vein') { c.strokeStyle = 'rgba(120,120,130,.45)'; for (let i = 0; i < 9; i++) { c.lineWidth = R(1, 4); c.beginPath(); c.moveTo(R(0, w), 0); c.bezierCurveTo(R(0, w), h / 3, R(0, w), h * 2 / 3, R(0, w), h); c.stroke(); } }
  if (k === 'sand') { for (let i = 0; i < 10; i++) { c.fillStyle = `rgba(${150 + i * 6},${90 + i * 4},50,.25)`; c.fillRect(0, i * h / 10, w, h / 20); } noise(c, w, h, 20000, '#7a4a20', 0.1, 0.3, 1, 2); }
  if (k === 'smooth') noise(c, w, h, 3000, '#fff', 0.03, 0.12, 2, 8); if (k === 'fossil') { noise(c, w, h, 3000, '#a09070', 0.1, 0.3, 1, 2); c.strokeStyle = 'rgba(110,90,60,.6)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const X = R(60, w - 60), Y = R(60, h - 60); c.beginPath(); for (let a = 0; a < 12; a += 0.2) c.lineTo(X + Math.cos(a) * a * 3, Y + Math.sin(a) * a * 3); c.stroke(); } } }); }
let rocks = [], mag, L, sheet, groups = [];
startLab({
  short: 'تصنيف الصخور', title: 'كيف نصنّفُ الصخور؟', page: 139, grade: 'الثاني',
  materials: ['صخورٌ صغيرة', 'عدسةٌ مكبّرة'], safety: 'لا أرمي الصخور، وأغسلُ يديَّ بعدَ النشاط.',
  hyp: { lead: 'أصنّفُ الصخورَ حسبَ صفاتِها.', q: 'أتوقّعُ أنّني أستطيعُ تصنيفَ الصخورِ حسبَ …', opts: [{ k: 'traits', t: 'اللونِ والحجمِ والملمس' }, { k: 'no', t: 'لا يمكنُ تصنيفُها؛ فكلُّها متشابهة' }], good: 'traits' },
  overview: [[0, 24, 26], [0, 0, 0]],
  build() { T.forEach((t, i) => { const smooth = t[4] === 'ناعم'; const m = new THREE.Mesh(lumpGeo(t[3], smooth ? 0.1 : 0.28, i * 13 + 5, 48), new THREE.MeshPhysicalMaterial({ map: tex(t), roughness: smooth ? 0.35 : 0.9, clearcoat: smooth ? 0.4 : 0 })); m.scale.y = smooth ? 0.6 : 0.75; m.position.set(-12 + (i % 4) * 8, t[3] * 0.6, -6 + Math.floor(i / 4) * 8); m.rotation.y = R(0, 6); m.castShadow = m.receiveShadow = true; m.userData.t = t; scene.add(m); rocks.push(m); });
    mag = makeMagnifier(); mag.group.position.set(18, 0.75, 10); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(), dist: 3.5, fov: 30, k: 0 }; lenses.push(L);
    sheet = makeSheet(18, 12, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-18, 0.05, 16); scene.add(sheet); },
  steps: [
    { title: 'ألاحظُ بالعدسة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 16, 16], [0, 1, -2]], text: 'ألاحظ: أنظرُ إلى قطعِ الصخورِ بالعدسةِ المكبّرة، وأصفُ ما أراه.',
      async run() { for (const i of [0, 2, 3, 1]) { const r = rocks[i]; L.target.copy(r.position); const ps = lensPose(r.position, [0, 16, 16], 0.42); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 700 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(1000); addNote(r.userData.t[0], `${r.userData.t[5]}، ${r.userData.t[4]}`); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [18, 0.75, 10], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 600 }); },
      q: [{ p: 'فيمَ تختلفُ الصخور؟', o: ['في اللونِ والحجمِ والشكلِ والملمس', 'لا تختلفُ أبدًا', 'في رائحتِها فقط'], a: 0, ex: 'تختلفُ الصخورُ في اللونِ والحجمِ والشكلِ والملمس (ناعمٌ أو خشن).' }] },
    { title: 'أصنّفُ وأسجّل', hint: 'الصخور', target: () => rocks[0], cam: [[0, 28, 30], [0, 0, 4]], text: 'أصنّف: أضعُ الصخورَ في مجموعات، وأكتبُ أسماءَ المجموعاتِ في جدول، ثم أسجّلُ عددَ الصخورِ في كلِّ مجموعة.',
      async run() { const c = await choose('حسبَ أيِّ صفةٍ أصنّفُ الصخور؟', ['الملمس (ناعم / خشن)', 'اللون (فاتح / داكن / ملوّن)', 'الحجم (كبير / صغير)']);
        const key = [(t) => t[4], (t) => t[5], (t) => t[3] >= 1.3 ? 'كبير' : 'صغير'][c]; const ks = [...new Set(rocks.map((r) => key(r.userData.t)))]; const k = {};
        for (const r of rocks) { const g = ks.indexOf(key(r.userData.t)); const n = k[g] = (k[g] || 0) + 1; await carry(r, [(ks.length - 1) * 5 - g * 10, r.userData.t[3] * 0.6, -8 + n * 4.2], null, { h: 3, ms: 450 }); sfx('tap', 0.4); }
        groups = ks.map((s, g) => [s, k[g]]); sfx('foil', 1.5); sheet.userData.redraw((x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.font = `800 ${h * 0.08}px Tajawal`; x.fillText('جدولُ تصنيفِ الصخور', w / 2, h * 0.1); x.strokeStyle = '#123'; x.lineWidth = 3; x.strokeRect(w * 0.08, h * 0.2, w * 0.84, h * 0.7); x.beginPath(); x.moveTo(w * 0.5, h * 0.2); x.lineTo(w * 0.5, h * 0.9); x.stroke();
          x.font = `800 ${h * 0.065}px Tajawal`; x.fillText('المجموعة', w * 0.71, h * 0.28); x.fillText('العدد', w * 0.29, h * 0.28); groups.forEach(([s, n], i) => { x.font = `700 ${h * 0.065}px Tajawal`; x.fillText(s, w * 0.71, h * (0.45 + i * 0.15)); x.fillStyle = '#b4232c'; x.fillText(AR(n), w * 0.29, h * (0.45 + i * 0.15)); x.fillStyle = '#123'; }); });
        groups.forEach(([s, n]) => addNote('مجموعة: ' + s, AR(n) + ' صخور')); await camTo([-16, 22, 30], [-18, 0, 16], 900); },
      q: [{ p: 'ما الصفاتُ التي صنّفتُ بها الصخور؟', o: ['اللون، والحجم، والشكل، والملمس', 'الطعمُ والرائحة', 'الصوت'], a: 0, ex: 'اللون، والحجم، والشكل، والملمس (ناعمٌ أو خشن).' }] },
    { title: 'أتواصل', hint: 'الجدول', target: () => sheet, cam: [[0, 26, 30], [0, 0, 6]], text: 'أناقشُ أفرادَ مجموعتي في كيفيّةِ تصنيفِ الصخور.', async run() { await wait(300); },
      q: [{ p: 'هل صنّفَ زملائي الصخورَ بالطريقةِ نفسِها؟', o: ['ليسَ دائمًا؛ فيمكنُ تصنيفُ الصخورِ بطرقٍ مختلفة', 'نعم، توجدُ طريقةٌ واحدةٌ فقط'], a: 0, ex: 'ليسَ دائمًا؛ فيمكنُ تصنيفُ الصخورِ بطرقٍ مختلفة.' }] }
  ],
  concl: '<p><b>أستنتج:</b> الصخورُ مختلفةٌ في اللونِ والحجمِ والشكلِ والملمس، ويمكنُ تصنيفُها في مجموعاتٍ بطرقٍ مختلفةٍ بحسبِ هذه الصفات.</p>',
  more: 'كيف يمكنُني تصنيفُ الصخورِ بطرقٍ أخرى؟'
});
