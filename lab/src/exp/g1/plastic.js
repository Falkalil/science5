// ===== ماذا يحدثُ لكيسِ البلاستيكِ إذا ألقيناه في الشارع؟ — العلوم · الصف الأول · ص ١٠١ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, glassMaterial, canvasTex, noise, AR } from '../../engine/ui.js';
let c1, c2, tissue, plastic, bits = [], lbl1, lbl2;
function sheetMesh(w, h, mat, seg = 16) { const g = new THREE.PlaneGeometry(w, h, seg, seg); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, R(-0.05, 0.05)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
startLab({
  short: 'الورق والبلاستيك', title: 'ماذا يحدثُ لكيسِ البلاستيكِ إذا ألقيناه في الشارع؟', page: 101, grade: 'الأول',
  materials: ['ورقُ تنشيف', 'أكياسٌ بلاستيكيّة', 'كأسا ماء'], safety: 'أمسحُ الماءَ إذا انسكب، وأغسلُ يديَّ بعدَ النشاط.',
  hyp: { lead: 'أقارنُ بينَ ورقِ التنشيفِ والبلاستيكِ في الماء.', q: 'أتوقّعُ أنّه بعدَ ليلةٍ في الماء …', opts: [{ k: 'tissue', t: 'يتفكّكُ ورقُ التنشيفِ ويبقى البلاستيكُ كما هو' }, { k: 'plastic', t: 'يتفكّكُ البلاستيكُ ويبقى الورق' }, { k: 'none', t: 'لا يتغيّرُ أيٌّ منهما' }], good: 'tissue' },
  overview: [[0, 20, 32], [0, 6, 0]],
  build() { c1 = new Beaker({ r: 4, h: 11 }); c1.setMl(200); c1.group.position.set(-7, 0, 0); scene.add(c1.group); blob(c1.group, 6, 0.5, false); c2 = new Beaker({ r: 4, h: 11 }); c2.setMl(200); c2.group.position.set(7, 0, 0); scene.add(c2.group); blob(c2.group, 6, 0.5, false);
    tissue = sheetMesh(5, 5, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide, map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fbfbfb'; c.fillRect(0, 0, w, h); noise(c, w, h, 2000, '#ccc', 0.05, 0.3, 1, 2); }) })); tissue.rotation.x = -Math.PI / 2; tissue.position.set(-12, 0.1, 12); scene.add(tissue);
    plastic = sheetMesh(5, 5, new THREE.MeshPhysicalMaterial({ color: 0xdde8ff, roughness: 0.15, transparent: true, opacity: 0.6, side: THREE.DoubleSide, clearcoat: 1 })); plastic.rotation.x = -Math.PI / 2; plastic.position.set(12, 0.1, 12); scene.add(plastic); },
  steps: [
    { title: 'أضعُ الورقَ والبلاستيكَ في الماء', hint: 'ورق التنشيف', target: () => tissue, cam: [[0, 20, 30], [0, 6, 0]], text: 'أضعُ قطعةً من ورقِ التنشيفِ في كأسٍ فيها ماء، وقطعةً من كيسٍ بلاستيكيٍّ في كأسٍ أخرى.',
      async run() { await carry(tissue, [-7, 7, 0], [-Math.PI / 2, 0, 0.3], { h: 10, ms: 1000 }); sfx('drip', 0.4); tissue.scale.setScalar(0.6); await moveTo(tissue, [-7, 5, 0], 700, [-1.2, 0.4, 0.3]); tissue.material.color.setHex(0xe8eef2);
        await carry(plastic, [7, 7.6, 0], [-Math.PI / 2, 0, -0.3], { h: 10, ms: 1000 }); plastic.scale.setScalar(0.6); sfx('drip', 0.4); await moveTo(plastic, [7, 7.5, 0], 400); } },
    { title: 'أتركُهما ليلةً كاملة', hint: 'الكأسان', target: () => c1.group, cam: [[0, 16, 24], [0, 6, 0]], text: 'ألاحظ: أتركُ الكأسينِ ليلةً كاملة. ماذا حدثَ لكلٍّ منهما؟',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); const n0 = tissue.geometry.attributes.position.array.slice();
        for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(R(0.3, 0.9), R(0.3, 0.9)), tissue.material); b.position.set(-7 + R(-1, 1), 5, R(-1, 1)); b.rotation.set(R(0, 6), R(0, 6), 0); b.visible = false; scene.add(b); bits.push(b); }
        await tween(8000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = t < 0.5 ? 'المساء' : t < 0.85 ? 'منتصفُ الليل' : 'الصباح'; scene.background && 0;
          const p = tissue.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, n0[i * 3 + 2] + Math.sin(i * 1.7 + t * 3) * t * 0.8); p.needsUpdate = true; tissue.scale.setScalar(0.6 * (1 - t * 0.7)); tissue.position.y = 5 - t * 3.6; tissue.material.opacity = 1;
          bits.forEach((b, i) => { b.visible = t > i / 60; b.position.y = Math.max(0.8, 5 - t * 4.5 * (0.5 + (i % 5) / 8)); b.rotation.z += 0.002; }); c1.liquid.material.color && c1.liquid.material.color.lerp(new THREE.Color(0xe7ecee), 0.002); }, (t) => t);
        ff.classList.remove('on'); await camTo([0, 12, 16], [0, 4, 0], 1000); addNote('ورق التنشيف', 'تفكّك وتقطّع في الماء'); addNote('البلاستيك', 'بقي كما هو لم يتغيّر'); },
      q: [{ p: 'ماذا حدثَ لورقِ التنشيف؟ وماذا حدثَ للبلاستيك؟', o: ['تفكّكَ ورقُ التنشيفِ وذابَ في الماء، وبقيَ البلاستيكُ كما هو', 'ذابَ البلاستيكُ وبقيَ الورق', 'لم يتغيّرْ أيٌّ منهما'], a: 0, ex: 'تفكّكَ ورقُ التنشيفِ وذابَ في الماء، أمّا البلاستيكُ فبقيَ كما هو لم يتغيّر.' }] },
    { title: 'أستنتج', hint: 'كيس البلاستيك', target: () => c2.group, cam: [[0, 14, 22], [0, 5, 0]], text: 'ماذا يحدثُ لكلٍّ من ورقةِ التنشيفِ وقطعةِ البلاستيكِ إذا وضعناهما على الأرضِ خارجَ المنزلِ في يومٍ مطير؟', async run() { await wait(300); },
      q: [{ p: 'لماذا يجبُ ألّا نلقيَ الأكياسَ البلاستيكيّةَ في الشارع؟', o: ['لأنّها لا تتحلّلُ وتبقى مدّةً طويلةً فتلوّثُ الأرض', 'لأنّها تذوبُ بسرعة', 'لأنّها مفيدةٌ للتربة'], a: 0, ex: 'لأنّها لا تتحلّلُ وتبقى مدّةً طويلةً فتلوّثُ الأرض.' }] }
  ],
  concl: '<p><b>أستنتج:</b> ورقُ التنشيفِ يتفكّكُ في الماءِ ويتحلّل، أمّا البلاستيكُ فيبقى مدّةً طويلةً دونَ أن يتغيّر؛ لذلك لا ألقي الأكياسَ البلاستيكيّةَ في الشارع، بل أضعُها في المكانِ المخصّصِ لها.</p>',
  more: 'أستقصي: أعيدُ إجراءَ النشاطِ مستخدمًا موادَّ أخرى.'
});
