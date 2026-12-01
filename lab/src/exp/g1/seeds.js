// ===== كيف أصنّفُ البذور؟ — العلوم · الصف الأول · ص ٣١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeMagnifier, lenses, lensPose, makeSheet, choose, AR } from '../../engine/ui.js';
const S = [
  { n: 'فاصوليا', col: 0x7a2a1a, sz: 'كبيرة', sh: 'كُلويّة', geo: () => { const g = new THREE.SphereGeometry(0.9, 20, 14); g.scale(1.5, 0.7, 0.9); return g; } },
  { n: 'ذُرة', col: 0xf2c230, sz: 'متوسّطة', sh: 'مثلّثة', geo: () => { const g = new THREE.SphereGeometry(0.6, 12, 8); g.scale(1, 0.6, 1.2); return g; } },
  { n: 'دوّار الشمس', col: 0x2a2a2a, sz: 'متوسّطة', sh: 'بيضيّة مخطّطة', geo: () => { const g = new THREE.SphereGeometry(0.5, 12, 8); g.scale(0.7, 0.5, 1.6); return g; } },
  { n: 'عدس', col: 0xd47a2a, sz: 'صغيرة', sh: 'دائريّة', geo: () => { const g = new THREE.SphereGeometry(0.4, 14, 8); g.scale(1, 0.4, 1); return g; } },
  { n: 'قرع', col: 0xf2ead0, sz: 'كبيرة', sh: 'بيضيّة مسطّحة', geo: () => { const g = new THREE.SphereGeometry(0.8, 16, 10); g.scale(0.8, 0.3, 1.4); return g; } }
];
let pile, mag, L, sheet, items = [], trays = [], grouped = [];
startLab({
  short: 'تصنيف البذور', title: 'كيف أصنّفُ البذور؟', page: 31, grade: 'الأول',
  materials: ['بذورٌ متنوّعة', 'عدسةٌ مكبّرة', 'مادّةٌ لاصقة'], safety: 'لا أضعُ البذورَ في فمي أو أنفي.',
  hyp: { lead: 'أصنّفُ بذورًا متنوّعةً في مجموعات.', q: 'أتوقّعُ أنّني أستطيعُ تصنيفَ البذورِ حسبَ …', opts: [{ k: 'traits', t: 'اللونِ أو الحجمِ أو الشكل' }, { k: 'no', t: 'لا يمكنُ تصنيفُها' }], good: 'traits' },
  overview: [[0, 26, 34], [0, 0, 4]],
  build() { const dish = new THREE.Mesh(new THREE.CylinderGeometry(9, 8.5, 1, 48), new THREE.MeshPhysicalMaterial({ color: 0xf4f4f0, roughness: 0.2, clearcoat: 1 })); dish.position.set(0, 0.5, 0); dish.receiveShadow = true; scene.add(dish); blob(dish, 10, 0.4, false);
    S.forEach((s, i) => { for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(s.geo(), new THREE.MeshPhysicalMaterial({ color: s.col, roughness: 0.35, clearcoat: 0.5 })); const a = R(0, 6.28), r = Math.sqrt(Math.random()) * 7; m.position.set(Math.cos(a) * r, 1.3, Math.sin(a) * r); m.rotation.set(R(-0.2, 0.2), R(0, 6), R(-0.2, 0.2)); m.castShadow = true; m.userData.s = i; scene.add(m); items.push(m); } });
    for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.2, 0.6, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); t.position.set(-20 + i * 10, 0.3, 18); t.receiveShadow = true; scene.add(t); trays.push(t); }
    mag = makeMagnifier(); mag.group.position.set(16, 0.75, 4); mag.group.rotation.set(-Math.PI / 2, 0, -0.6); L = { m: mag, target: V3(0, 1.3, 0), dist: 4, fov: 30, k: 0 }; lenses.push(L);
    sheet = makeSheet(22, 12, null); sheet.rotation.x = -Math.PI / 2; sheet.position.set(-22, 0.05, 2); scene.add(sheet); },
  steps: [
    { title: 'ألاحظُ البذورَ بالعدسة', hint: 'العدسة المكبّرة', target: () => mag.group, cam: [[0, 14, 20], [0, 1, 0]], text: 'أنظرُ إلى البذورِ باستخدامِ العدسةِ المكبّرة.',
      async run() { for (const s of [0, 2, 3]) { const m = items.find((q) => q.userData.s === s); L.target.copy(m.position); const ps = lensPose(m.position, [0, 14, 20], 0.4); await carry(mag.group, ps.p, ps.r, { h: 2, ms: 700 }); if (L.k < 1) await tween(400, (t) => L.k = t); await wait(900); sfx('tap'); }
        await tween(400, (t) => L.k = 1 - t); await carry(mag.group, [16, 0.75, 4], [-Math.PI / 2, 0, -0.6], { h: 2, ms: 600 }); addNote('البذور', S.map((s) => s.n).join('، ')); } },
    { title: 'أصنّفُ البذور', hint: 'البذور', target: () => items[0], cam: [[0, 30, 34], [0, 0, 10]], text: 'أضعُ البذورَ في مجموعات. كيف أصنّفُها؟',
      async run() { const c = await choose('كيف أصنّفُ البذور؟', ['حسبَ النوع (الشكلِ واللون)', 'حسبَ الحجم']);
        const key = c === 0 ? (s) => s : (s) => ['كبيرة', 'متوسّطة', 'صغيرة'].indexOf(S[s].sz); const names = c === 0 ? S.map((s) => s.n) : ['كبيرة', 'متوسّطة', 'صغيرة'];
        const cnt = Array(5).fill(0); for (const m of items) { const g = key(m.userData.s); const k = cnt[g]++; const a = k * 1.1; await moveTo(m, [-20 + g * 10 + Math.cos(a) * (0.6 + k * 0.12), 1, 18 + Math.sin(a) * (0.6 + k * 0.12)], 110); }
        sfx('sand', 0.8); grouped = names.map((n, g) => [n, cnt[g]]).filter((q) => q[1]); grouped.forEach(([n, k]) => addNote('مجموعة: ' + n, AR(k) + ' بذور')); objs.byType = c === 0; } },
    { title: 'أسجّلُ البيانات', hint: 'الورقة', target: () => sheet, cam: [[-20, 22, 18], [-22, 0, 2]], text: 'أعملُ جدولًا يبيّنُ كيف صنّفتُ البذور، ثم ألصقُ البذورَ على الجدول.',
      async run() { sfx('foil', 1.5); sheet.userData.redraw((x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.1}px Tajawal`; x.fillText('جدولُ تصنيفِ البذور', w / 2, h * 0.1); grouped.forEach(([n, k], i) => { const X = w * (0.9 - i * 0.2); x.font = `800 ${h * 0.07}px Tajawal`; x.fillText(n, X, h * 0.3); x.font = `800 ${h * 0.12}px Tajawal`; x.fillStyle = '#b4232c'; x.fillText(AR(k), X, h * 0.8); x.fillStyle = '#123'; }); });
        const byG = {}; items.forEach((m) => { const g = objs.byType ? m.userData.s : ['كبيرة', 'متوسّطة', 'صغيرة'].indexOf(S[m.userData.s].sz); (byG[g] = byG[g] || []).push(m); });
        let gi = 0; for (const g in byG) { for (const [k, m] of byG[g].slice(0, 3).entries()) await carry(m, [-22 + 8.8 - gi * 4.4 + (k - 1) * 1.2, 0.3, 2.5], null, { h: 2, ms: 300 }); gi++; } },
      q: [{ p: 'أقارن: أيُّ المجموعاتِ فيها أكبرُ عددٍ من البذور؟', o: ['أعدُّ البذورَ في كلِّ مجموعةٍ وأقارنُ الأعداد', 'أختارُ المجموعةَ الأجمل', 'لا يمكنُ معرفةُ ذلك'], a: 0, ex: 'أعدُّ البذورَ في كلِّ مجموعة، وأقارنُ الأعداد؛ فالمجموعةُ ذاتُ العددِ الأكبرِ هي الأكثر.' }] }
  ],
  concl: '<p><b>أستنتج:</b> البذورُ مختلفةٌ في اللونِ والحجمِ والشكل، وأستطيعُ تصنيفَها في مجموعاتٍ بحسبِ هذه الصفات.</p>',
  more: 'أجمعُ بذورًا من فواكهَ أتناولُها في البيت، وأصنّفُها.'
});
