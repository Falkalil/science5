// ===== ما التغيّراتُ التي تحدثُ في جسمِك عندما تركض؟ — العلوم · الصف الرابع · ص ١٦٥ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeSheet, makePencil, RoundedBoxGeometry, lcdTex, steel, shadowAll, AR } from '../../engine/ui.js';

const BPM = { rest: 76, walk: 98, run: 132 };
let ox, oxCv, oxTex, watch, wTex, tbl, bars = [], hand, cur = 0, beat = 0, rows = {};
function drawOx(bpm, t) { const c = oxCv.getContext('2d'), w = oxCv.width, h = oxCv.height; c.fillStyle = '#0a1418'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#3fe08a'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x < w * 0.62; x += 2) { const ph = ((x / (w * 0.62)) * 3 + t * bpm / 60) % 1; const y = h * 0.55 - (ph > 0.42 && ph < 0.46 ? h * 0.35 : ph > 0.46 && ph < 0.5 ? -h * 0.12 : Math.sin(ph * 30) * 2); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.fillStyle = '#ffd34a'; c.font = 'bold 120px "Courier New",monospace'; c.textAlign = 'right'; c.fillText(bpm ? String(Math.round(bpm)) : '--', w - 20, h * 0.62); c.font = 'bold 34px sans-serif'; c.fillStyle = '#9fd'; c.fillText('BPM ♥', w - 22, h * 0.9); oxTex.needsUpdate = true; }
const drawT = (x, w, h) => { x.fillStyle = '#123'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${h * 0.09}px Tajawal`; x.fillText('نبضاتُ القلبِ في الدقيقة', w / 2, h * 0.1);
  [['rest', 'بدونِ حركة'], ['walk', 'بعدَ المشي'], ['run', 'بعدَ الركض']].forEach(([k, n], i) => { const X = w * (0.8 - i * 0.3); x.fillStyle = '#0d5f57'; x.font = `800 ${h * 0.07}px Tajawal`; x.fillText(n, X, h * 0.3); x.fillStyle = '#b4232c'; x.font = `800 ${h * 0.14}px Tajawal`; if (rows[k]) x.fillText(AR(rows[k]), X, h * 0.6); }); };
function choose(prompt, opts) { return new Promise((res) => { const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none'; box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join(''); box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); }); }); }
async function measure(k) {
  await carry(ox, [0, 4.5, 6], [0, 0, 0], { h: 3, ms: 700 }); await moveTo(hand, [-1.5, 2.2, 6], 600); sfx('beep');
  const ff = document.querySelector('#ff'); ff.querySelector('span').textContent = 'قياسُ النبض'; ff.classList.add('on');
  await tween(4000, (t) => { cur = THREE.MathUtils.lerp(60, BPM[k], Math.min(1, t * 1.4)) + Math.sin(t * 20) * (1 - t) * 4; document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = AR(Math.round(cur)); }, (t) => t);
  cur = BPM[k]; ff.classList.remove('on'); ff.querySelector('span').textContent = 'تسريعُ الزمن'; rows[k] = BPM[k]; tbl.userData.redraw(drawT); sfx('beep');
  await moveTo(hand, [-16, 2.2, 14], 500); await carry(ox, [10, 0.9, 12], [0, 0, 0], { h: 3, ms: 600 });
}
async function activity(name, secs, speed) { const ff = document.querySelector('#ff'); ff.querySelector('span').textContent = name; ff.classList.add('on');
  await tween(5000, (t) => { const s = Math.floor(t * secs); wTex.write(`00:${String(s).padStart(2, '0')}`, ''); document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = AR(s) + ' ث'; beat += speed * 0.05; if (Math.floor(beat) % 2 === 0 && Math.random() < 0.08) sfx('tap'); }, (t) => t);
  wTex.write('01:00', ''); ff.classList.remove('on'); ff.querySelector('span').textContent = 'تسريعُ الزمن'; sfx('beep'); }
startLab({
  short: 'النبض والرياضة', title: 'ما التغيّراتُ التي تحدثُ في جسمِك عندما تركض؟', page: 165, grade: 'الرابع',
  materials: ['أوراق بيضاء', 'أقلام رصاص', 'ساعة إيقاف', 'مقياس النبض الإلكتروني'],
  safety: 'أركضُ في مكانٍ آمنٍ بعيدًا عن العوائق، وأتوقّفُ إذا شعرتُ بتعبٍ شديد.',
  hyp: { lead: 'أستكشفُ أثرَ ممارسةِ الرياضةِ في نبضاتِ القلب.', q: 'أتوقّعُ أنّه عندَ ممارسةِ التمارينِ الرياضيةِ فإنّ نبضاتِ قلبي …', opts: [{ k: 'up', t: 'تزدادُ، وتزدادُ أكثرَ مع الركض' }, { k: 'down', t: 'تقلّ' }, { k: 'same', t: 'لا تتغيّر' }], good: 'up' },
  overview: [[0, 24, 40], [0, 4, 4]],
  build() {
    ox = new THREE.Group(); const sh = new THREE.Mesh(new RoundedBoxGeometry(7, 4, 5, 4, 1), new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.25, clearcoat: 1 })); ox.add(sh);
    const top = new THREE.Mesh(new RoundedBoxGeometry(6.4, 1.6, 4.6, 3, 0.6), new THREE.MeshPhysicalMaterial({ color: 0x2a6fd8, roughness: 0.3, clearcoat: 1 })); top.position.y = 2.4; ox.add(top);
    oxCv = document.createElement('canvas'); oxCv.width = 512; oxCv.height = 256; oxTex = new THREE.CanvasTexture(oxCv); oxTex.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.7), new THREE.MeshStandardMaterial({ map: oxTex, emissive: 0xffffff, emissiveMap: oxTex, emissiveIntensity: 0.8 })); scr.position.set(0, 3.25, 0.4); scr.rotation.x = -Math.PI / 2; ox.add(scr);
    ox.position.set(10, 0.9, 12); shadowAll(ox); scene.add(ox); blob(ox, 5, 0.5);
    hand = new THREE.Group(); const skin = new THREE.MeshPhysicalMaterial({ color: 0xd9a27a, roughness: 0.5, sheen: 0.5 }); const palm = new THREE.Mesh(new RoundedBoxGeometry(6, 1.8, 7, 4, 0.8), skin); palm.position.set(-6, 0, 0); hand.add(palm);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 4.6, 6, 12), skin); f.rotation.z = Math.PI / 2; f.position.set(i === 1 ? 0.3 : -0.6, 0.1, -2.4 + i * 1.5); hand.add(f); }
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 3, 6, 12), skin); th.rotation.set(0, 0.7, Math.PI / 2); th.position.set(-5, 0.2, 4.2); hand.add(th);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 14, 24), skin); arm.rotation.z = Math.PI / 2; arm.position.set(-15, 0, 0); hand.add(arm);
    hand.position.set(-16, 2.2, 14); shadowAll(hand); scene.add(hand);
    watch = new THREE.Group(); const wb = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.4, 40), new THREE.MeshPhysicalMaterial({ color: 0xe04a3a, roughness: 0.3, clearcoat: 1 })); wb.position.y = 0.7; watch.add(wb);
    wTex = lcdTex(['#c9d3b6', '#aab792'], '#1b2316'); wTex.write('00:00', ''); const ws = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ map: wTex })); ws.rotation.x = -Math.PI / 2; ws.position.y = 1.42; watch.add(ws);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 12), steel); btn.position.set(0, 0.7, -3.6); btn.rotation.x = Math.PI / 2; watch.add(btn); watch.position.set(-6, 0, 20); shadowAll(watch); scene.add(watch); blob(watch, 4, 0.5);
    tbl = makeSheet(24, 11, drawT); tbl.rotation.x = -Math.PI / 2; tbl.position.set(22, 0.05, -2); scene.add(tbl);
    const p = makePencil(); p.rotation.set(0, 0, Math.PI / 2); p.position.set(28, 0.3, 8); scene.add(p);
    lab.hooks.push((dt, T) => drawOx(cur, T));
  },
  steps: [
    { title: 'أقيسُ النبضَ بدونِ حركة', hint: 'مقياس النبض', target: () => ox, cam: [[0, 18, 26], [0, 3, 6]], text: 'أتعاونُ مع زميلي في قياسِ نبضاتِ قلبي بمقياسِ النبضِ الإلكترونيّ، وأسجّلُها في الجدولِ في خانةِ «بدونِ حركة».',
      async run() { await measure('rest'); addNote('بدون حركة', `${AR(BPM.rest)} نبضة في الدقيقة`); } },
    { title: 'أتوقّع', hint: 'الجدول', target: () => tbl, cam: [[16, 20, 18], [20, 0, -2]], text: 'ما التغيّرُ الذي قد يحدثُ في جسمي عندَ ممارستي التمارينَ الرياضية؟',
      async run() { const i = await choose('أتوقّعُ أنّ نبضي بعدَ الركض…', ['يزداد', 'يقلّ', 'لا يتغيّر']); addNote('توقّعي', ['يزداد', 'يقلّ', 'لا يتغيّر'][i]); } },
    { title: 'أمشي دقيقةً ثم أقيسُ نبضي', hint: 'ساعة الإيقاف', target: () => watch, cam: [[0, 18, 34], [0, 2, 12]], text: 'أمشي مدّةَ دقيقةٍ واحدة (أشغّلُ ساعةَ الإيقاف)، ثم أقيسُ نبضي وأسجّلُه في الجدول.',
      async run() { sfx('click'); await activity('🚶 أمشي', 60, 1); await measure('walk'); addNote('بعد المشي', `${AR(BPM.walk)} نبضة في الدقيقة`); } },
    { title: 'أركضُ دقيقةً ثم أقيسُ نبضي', hint: 'ساعة الإيقاف', target: () => watch, cam: [[0, 18, 34], [0, 2, 12]], text: 'بعدَ استراحةٍ قصيرة، أركضُ مدّةَ دقيقةٍ واحدة، ثم أقيسُ نبضي وأسجّلُه في الجدول.',
      tip: 'أركضُ في مكانٍ آمن، وأتوقّفُ إذا شعرتُ بتعبٍ شديد.',
      async run() { sfx('click'); await activity('🏃 أركض', 60, 3); await measure('run'); addNote('بعد الركض', `${AR(BPM.run)} نبضة في الدقيقة`);
        await camTo([16, 22, 20], [20, 0, -2], 900);
        const cols = [0x2a9d8f, 0xe9c46a, 0xe76f51]; ['rest', 'walk', 'run'].forEach((k, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 3), new THREE.MeshPhysicalMaterial({ color: cols[i], roughness: 0.3, clearcoat: 0.6 })); b.geometry.translate(0, 0.5, 0); b.position.set(29 - i * 7, 0, 8); b.scale.y = 0.001; b.castShadow = true; scene.add(b); bars.push([b, BPM[k]]); });
        await tween(1500, (t) => bars.forEach(([b, v]) => b.scale.y = Math.max(0.001, v / 10 * t))); },
      q: [{ p: 'أستنتج: هل اختلفَ عددُ نبضاتِ قلبي عندَ تغييرِ التمرين؟ ولماذا؟', o: ['نعم؛ زادَ مع المشي وزادَ أكثرَ مع الركض، لأنّ العضلاتِ تحتاجُ إلى أكسجينٍ وغذاءٍ أكثر', 'لا؛ بقيَ كما هو', 'نعم؛ قلَّ مع الركض'], a: 0, ex: 'نعم؛ تزدادُ النبضاتُ عندَ المشي، وتزدادُ أكثرَ عندَ الركض؛ لأنّ العضلاتِ تحتاجُ إلى أكسجينٍ وغذاءٍ أكثر، فيضخُّ القلبُ الدمَ أسرع.' }] }
  ],
  concl: '<p><b>الاستنتاج:</b> عندما أمارسُ الرياضةَ يزدادُ عددُ نبضاتِ قلبي، ويزدادُ أكثرَ كلّما كان التمرينُ أشدّ؛ لأنّ العضلاتِ تحتاجُ إلى أكسجينٍ وغذاءٍ أكثر، فيضخُّ القلبُ الدمَ بسرعةٍ أكبر.</p>',
  more: 'هل يختلفُ معدّلُ نبضِ القلبِ باختلافِ عمرِ الإنسان؟ أضعُ خطّةً للإجابةِ عن ذلك، ثم أجرّبُها عمليًّا.'
});
