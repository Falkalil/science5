// ===== كيف تساعدُني أسناني على تناولِ الأطعمةِ المختلفة؟ — العلوم · الصف الأول · ص ٥٧ =====
import { startLab, THREE, V3, R, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, canvasTex, lumpGeo, shadowAll, AR } from '../../engine/ui.js';
let mirror, mtex, mcv, carrot, fruit, corn = [], plate, hl = null, bite = 0;
// رسمُ الأسنانِ في المرآة: hl = 'front' | 'canine' | 'back'
function drawMouth() { const x = mcv.getContext('2d'), w = mcv.width, h = mcv.height; const gr = x.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#eaf2f6'); gr.addColorStop(1, '#a9bcc6'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.fillStyle = '#f2c9a8'; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.42, h * 0.42, 0, 0, 7); x.fill(); const o = 0.08 + bite * 0.08;
  x.fillStyle = '#d4626a'; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.3, h * (0.1 + o), 0, 0, 7); x.fill(); x.fillStyle = '#5a1620'; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.26, h * o * 0.9, 0, 0, 7); x.fill();
  const N = 12; for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const u = (i + 0.5) / N - 0.5; const kind = Math.abs(u) < 0.17 ? 'front' : Math.abs(u) < 0.26 ? 'canine' : 'back'; const X = w / 2 + u * w * 0.54, tw = w * 0.54 / N - 3, th = (kind === 'back' ? 0.07 : 0.09) * h; const Y = h / 2 + s * (h * o * 0.9 + th / 2 - 4);
    x.fillStyle = hl === kind ? '#fff36b' : '#fbfbf4'; x.strokeStyle = hl === kind ? '#e3a000' : '#c9c9bb'; x.lineWidth = 3; x.beginPath(); if (kind === 'canine') { x.moveTo(X - tw / 2, Y - s * th / 2); x.lineTo(X + tw / 2, Y - s * th / 2); x.lineTo(X, Y + s * th / 2 + s * 6); } else x.roundRect(X - tw / 2, Y - th / 2, tw, th, kind === 'back' ? 8 : 3); x.fill(); x.stroke(); }
  if (hl) { x.fillStyle = '#123'; x.font = `800 ${h * 0.07}px Tajawal`; x.textAlign = 'center'; x.fillText({ front: 'الأسنانُ الأماميّةُ: تقطع', canine: 'الأنيابُ: تمزّق', back: 'الأسنانُ الخلفيّةُ: تطحنُ وتمضغ' }[hl], w / 2, h * 0.93); }
  mtex.needsUpdate = true; }
startLab({
  short: 'أسناني', title: 'كيف تساعدُني أسناني على تناولِ الأطعمةِ المختلفة؟', page: 57, grade: 'الأول',
  materials: ['جزر', 'فاكهةٌ مجفّفة', 'فشار', 'مرآة'], safety: 'أسألُ عن الطعامِ الذي لا أعرفُه قبلَ أن أتناولَه.',
  hyp: { lead: 'أتناولُ أطعمةً مختلفةً وأنا أنظرُ في المرآة.', q: 'أتوقّعُ أنّني أقطعُ الجزرَ بـ …', opts: [{ k: 'front', t: 'الأسنانِ الأماميّة' }, { k: 'back', t: 'الأسنانِ الخلفيّة' }], good: 'front' },
  overview: [[0, 18, 34], [0, 8, 0]],
  build() { mcv = document.createElement('canvas'); mcv.width = mcv.height = 768; mtex = new THREE.CanvasTexture(mcv); mtex.colorSpace = THREE.SRGBColorSpace;
    mirror = new THREE.Group(); const fr = new THREE.Mesh(new THREE.TorusGeometry(9, 0.7, 16, 64), new THREE.MeshPhysicalMaterial({ color: 0xc89b3c, metalness: 1, roughness: 0.3 })); mirror.add(fr);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(8.6, 64), new THREE.MeshPhysicalMaterial({ map: mtex, roughness: 0.05, clearcoat: 1, metalness: 0.1 })); mirror.add(gl);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.6, 4, 24), new THREE.MeshPhysicalMaterial({ color: 0xc89b3c, metalness: 1, roughness: 0.3 })); st.position.y = -10; mirror.add(st); mirror.position.set(0, 12, -14); shadowAll(mirror); scene.add(mirror); blob(mirror, 7, 0.4, false, [0, 0]); drawMouth();
    plate = new THREE.Mesh(new THREE.CylinderGeometry(9, 7.5, 0.8, 64), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1 })); plate.position.set(0, 0.4, 8); plate.receiveShadow = true; scene.add(plate); blob(plate, 10, 0.4, false);
    const cg = new THREE.ConeGeometry(0.9, 9, 24); cg.rotateZ(Math.PI / 2); carrot = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0xf07818, roughness: 0.6, map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f08020'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,60,0,.4)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, i * 9 + R(0, 4)); c.lineTo(w, i * 9 + R(0, 4)); c.stroke(); } }) }));
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x3f8f3a })); top.rotation.z = -Math.PI / 2; top.position.x = 5.4; carrot.add(top); carrot.position.set(-4, 1.7, 6); carrot.castShadow = true; scene.add(carrot);
    fruit = new THREE.Group(); for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(lumpGeo(0.9, 0.25, i + 3, 24), new THREE.MeshStandardMaterial({ color: [0x7a3a1a, 0xc87a2a][i % 2], roughness: 0.7 })); d.scale.set(1.3, 0.6, 0.9); d.position.set((i % 3) * 1.8, 0, Math.floor(i / 3) * 1.6); fruit.add(d); } fruit.position.set(2, 1.3, 9); shadowAll(fruit); scene.add(fruit);
    for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(lumpGeo(0.55, 0.4, i + 11, 20), new THREE.MeshStandardMaterial({ color: 0xfff4d6, roughness: 0.9 })); p.position.set(-2 + R(-1.8, 1.8), 1.3, 11 + R(-1.2, 1.2)); p.castShadow = true; scene.add(p); corn.push(p); } },
  steps: [
    { title: 'آكلُ الجزرَ أمامَ المرآة', hint: 'الجزرة', target: () => carrot, cam: [[0, 14, 22], [0, 10, -6]], text: 'أتناولُ الجزرَ وأنا أنظرُ في المرآة؛ لأعرفَ أيَّ أسناني أستخدم.',
      async run() { await carry(carrot, [0, 12, -4], [0, Math.PI / 2, 0], { h: 2, ms: 900 }); hl = 'front'; for (let k = 0; k < 2; k++) { await tween(250, (t) => { bite = 1 - t; drawMouth(); }); sfx('tap', 0.6); carrot.scale.y = carrot.scale.z = 1; carrot.position.z -= 0; await tween(250, (t) => { bite = t; drawMouth(); }); }
        addNote('الجزر', 'قطعتُه بالأسنان الأمامية'); hl = 'back'; for (let k = 0; k < 4; k++) { await tween(180, (t) => { bite = Math.abs(Math.sin(t * Math.PI)) * 0.5; drawMouth(); }); sfx('sand', 0.15); } addNote('الجزر', 'طحنتُه بالأسنان الخلفية'); await carry(carrot, [-4, 1.7, 6], [0, 0, 0], { h: 2, ms: 600 }); },
      q: [{ p: 'أيَّ الأسنانِ استخدمتُ لقطعِ الجزر؟ وأيَّها لطحنِه؟', o: ['الأماميّةُ الحادّةُ تقطع، والخلفيّةُ العريضةُ تطحن', 'الخلفيّةُ تقطع، والأماميّةُ تطحن', 'لم أستخدمْ أسناني'], a: 0, ex: 'الأسنانُ الأماميّةُ الحادّةُ تقطع، والأسنانُ الخلفيّةُ العريضةُ تطحنُ وتمضغ.' }] },
    { title: 'آكلُ الفاكهةَ المجفّفةَ والفشار', hint: 'الفشار', target: () => corn[0], cam: [[0, 14, 22], [0, 10, -6]], text: 'أتناولُ الفاكهةَ المجفّفةَ والفشار. ما الأسنانُ التي استخدمتُها؟',
      async run() { for (const o of [fruit, corn[0]]) { const b = o.position.clone(); await carry(o, [0, 12, -4], null, { h: 2, ms: 800 }); o.visible = false; hl = 'back'; for (let k = 0; k < 5; k++) { await tween(170, (t) => { bite = Math.abs(Math.sin(t * Math.PI)) * 0.5; drawMouth(); }); sfx('sand', 0.12); } } hl = null; bite = 0; drawMouth();
        addNote('الفاكهة المجففة والفشار', 'مضغتُها بالأسنان الخلفية العريضة'); } },
    { title: 'أقارنُ شكلَ أسناني', hint: 'المرآة', target: () => mirror, cam: [[0, 12, 12], [0, 12, -14]], text: 'أقارن: أنظرُ إلى شكلِ أسناني. لماذا يختلفُ بعضُها عن بعض؟',
      async run() { for (const k of ['front', 'canine', 'back']) { hl = k; bite = 0.6; drawMouth(); sfx('tap', 0.3); await wait(1400); } },
      q: [{ p: 'أتوقّع: أيَّ الأسنانِ أستخدمُ لأكلِ قطعةٍ من اللحم؟', o: ['الأسنانَ الحادّة (الأنياب)؛ لأنّها تقطّعُ اللحمَ وتمزّقُه', 'الأسنانَ الخلفيّةَ فقط', 'لا أستخدمُ الأسنان'], a: 0, ex: 'أستخدمُ الأسنانَ الحادّة (الأنياب)؛ لأنّها تقطّعُ اللحمَ وتمزّقُه.' }] }
  ],
  concl: '<p><b>أستنتج:</b> لأسناني أشكالٌ مختلفة: الأسنانُ الأماميّةُ الحادّةُ تقطعُ الطعام، والأنيابُ تمزّقُه، والأسنانُ الخلفيّةُ العريضةُ تطحنُه وتمضغُه.</p>',
  more: 'أتوقّع: أيَّ الأسنانِ أستخدمُ لأكلِ قطعةٍ من اللحم؟ لماذا؟'
});
