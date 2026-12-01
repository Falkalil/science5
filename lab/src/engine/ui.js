// ===== محرّك المعمل: الحركة، الصوت، الكاميرا، الخطوات، الأسئلة، المجهر، الدفتر =====
import * as THREE from 'three';
import { renderer, scene, camera, controls, initRenderer, buildRoom, quality, applyQuality, V3, R, blobs, placeBlob } from './core.js';
export * from './core.js';
export * from './props.js';
export * from './bio.js';
export * from './kids.js';
export { THREE };

export const $ = (s) => document.querySelector(s);
export const AR = (v) => String(v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const clock = new THREE.Clock();
const FAST = /fast/.test(location.search);
export let T = 0;
const tweens = [];
export const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const lin = (t) => t;
export function tween(ms, fn, e = ease) { return new Promise((res) => tweens.push({ t0: T, d: ms / 1000, fn, e, res })); }
export const wait = (ms) => tween(ms, () => { });
export function moveTo(o, p, ms = 900, rot, e = ease) {
  const p0 = o.position.clone(), p1 = Array.isArray(p) ? V3(...p) : p.clone();
  const q0 = o.quaternion.clone(), q1 = rot ? new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], o.rotation.order)) : q0.clone();
  return tween(ms, (t) => { o.position.lerpVectors(p0, p1, t); o.quaternion.slerpQuaternions(q0, q1, t); }, e);
}
export async function carry(o, p, rot, { h = 10, ms = 1500 } = {}) {
  const p1 = Array.isArray(p) ? V3(...p) : p.clone(); const top = Math.max(o.position.y, p1.y) + h;
  await moveTo(o, [o.position.x, top, o.position.z], ms * 0.3, rot);
  await moveTo(o, [p1.x, top, p1.z], ms * 0.45, rot);
  await moveTo(o, p1, ms * 0.35, rot);
}

// ---------- الصوت ----------
const audio = { ctx: null, on: true };
export function ac() { if (!audio.ctx) { try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return audio.ctx; }
function noiseBuf(c, sec) { const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
export function sfx(kind, dur = 1) {
  const c = ac(); if (!c || !audio.on) return; const t = c.currentTime;
  const g = c.createGain(); g.connect(c.destination);
  const tone = (f, a, d, type = 'sine') => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; const gg = c.createGain(); gg.gain.setValueAtTime(a, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(gg).connect(c.destination); o.start(t); o.stop(t + d + 0.05); };
  if (kind === 'clink') { [2350, 3420, 5100].forEach((f, i) => tone(f, 0.08 / (i + 1), 0.9)); return; }
  if (kind === 'tap') { tone(900, 0.05, 0.08); return; }
  if (kind === 'click') { tone(1800, 0.06, 0.05, 'square'); return; }
  if (kind === 'beep') { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 2600; g.gain.setValueAtTime(0.03, t); g.gain.setValueAtTime(0, t + 0.09); g.gain.setValueAtTime(0.03, t + 0.16); g.gain.setValueAtTime(0, t + 0.25); o.connect(g); o.start(t); o.stop(t + 0.3); return; }
  const src = c.createBufferSource(); src.buffer = noiseBuf(c, dur + 0.2); const f = c.createBiquadFilter();
  if (kind === 'pour') { f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1500, t + dur); f.Q.value = 1.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.15); g.gain.setValueAtTime(0.22, t + dur - 0.2); g.gain.linearRampToValueAtTime(0, t + dur); }
  if (kind === 'sand' || kind === 'foil') { f.type = 'highpass'; f.frequency.value = kind === 'foil' ? 2500 : 4000; g.gain.setValueAtTime(0, t); for (let i = 0; i < dur * 8; i++) g.gain.linearRampToValueAtTime(Math.random() * (kind === 'foil' ? 0.25 : 0.08), t + i / 8); g.gain.linearRampToValueAtTime(0, t + dur); }
  if (kind === 'drip') { tone(1300, 0.08, 0.12); return; }
  src.connect(f).connect(g); src.start(t); src.stop(t + dur + 0.1);
}

// ---------- الكاميرا ----------
const isPortrait = () => innerWidth / innerHeight < 0.95;
const panelH = () => isPortrait() ? ($('#panel')?.offsetHeight || 0) : 0;
export function fitPos(pos, look) {
  const a = innerWidth / Math.max(1, innerHeight - panelH() * 0.6);
  const f = a < 1.3 ? Math.pow(Math.min(2.6, 1.3 / a), 0.9) : 1;
  return look.clone().add(pos.clone().sub(look).multiplyScalar(f));
}
let camGoal = null;
export function camTo(pos, look, ms = 1600) {
  camGoal = { pos: V3(...pos), look: V3(...look) };
  const p0 = camera.position.clone(), l0 = controls.target.clone();
  const p1 = fitPos(camGoal.pos, camGoal.look), l1 = camGoal.look.clone();
  return tween(ms, (t) => { camera.position.lerpVectors(p0, p1, t); controls.target.lerpVectors(l0, l1, t); });
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h); camera.aspect = w / h;
  const ph = panelH(); const pw = isPortrait() ? 0 : ($('#panel')?.offsetWidth || 0);
  if (ph) camera.setViewOffset(w, h, 0, ph * 0.42, w, h); else if (pw) camera.setViewOffset(w, h, pw * 0.42, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}

// ---------- العدسات المكبّرة ----------
// lab.lenses: [{ m: makeMagnifier(), target: V3, dist, fov, k (0..1), dim }]
export const lenses = [];
function renderLenses() {
  for (const L of lenses) {
    L.m.lens.material.opacity = L.k;
    if (L.k < 0.001) continue;
    const mp = L.m.group.getWorldPosition(new THREE.Vector3());
    const dir = mp.clone().sub(camera.position).normalize();
    L.m.cam.fov = L.fov || 22; L.m.cam.updateProjectionMatrix();
    L.m.cam.position.copy(L.target).addScaledVector(dir, -(L.dist || 4)); L.m.cam.lookAt(L.target);
    L.m.lens.material.color.setScalar(L.dim || 1);
    const hide = lenses.map((x) => x.m.group.visible); lenses.forEach((x) => (x.m.group.visible = false));
    renderer.setRenderTarget(L.m.rt); renderer.render(scene, L.m.cam); renderer.setRenderTarget(null);
    lenses.forEach((x, i) => (x.m.group.visible = hide[i]));
  }
}
// يضع العدسة بين الكاميرا والهدف ويوجّهها نحو الكاميرا
export function lensPose(target, camPos, frac = 0.33) {
  const camP = fitPos(V3(...camPos), target); const lp = target.clone().lerp(camP, frac);
  const m = new THREE.Matrix4().lookAt(lp, camP, V3(0, 1, 0)); const q = new THREE.Quaternion().setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI));
  const e = new THREE.Euler().setFromQuaternion(q); return { p: lp, r: [e.x, e.y, e.z] };
}

// ---------- الحالة ----------
export const lab = { note: { hyp: '', rows: [] }, busy: false, si: -1, cfg: null, hooks: [] };
export const addNote = (a, b) => lab.note.rows.push([a, b]);

// ---------- عرض المجهر العامّ ----------
let micro = null;
export function openMicro(samples, { title = 'أنظرُ عبرَ العدسةِ العينيّة', need = 'all' } = {}) {
  return new Promise((res) => {
    micro = { samples, k: samples[0].k, mag: 10, focus: 0.35, labels: false, seen: new Set(), res, cache: {} };
    $('#microTitle').textContent = title;
    $('#microS').innerHTML = samples.map((s) => `<button data-s="${s.k}">${s.name}</button>`).join('');
    $('#microS').style.display = samples.length > 1 ? '' : 'none';
    $('#microS').querySelectorAll('button').forEach((b) => b.onclick = () => { micro.k = b.dataset.s; sync(); sfx('click'); });
    $('#focus').value = 35; $('#lblT').checked = false;
    $('#micro').classList.add('on'); sync(); drawLoop();
  });
}
function sync() {
  const m = micro; m.seen.add(m.k + '-' + m.mag);
  document.querySelectorAll('#microS button').forEach((b) => b.classList.toggle('sel', b.dataset.s === m.k));
  document.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('sel', +b.dataset.m === m.mag));
  const s = m.samples.find((x) => x.k === m.k);
  $('#microLbl').textContent = `${s.name} — قوّةُ التكبيرِ ${m.mag === 10 ? 'الصغرى (١٠×)' : 'الكبرى (٤٠×)'}`;
  const need = m.samples.length * 2, ok = m.seen.size >= need;
  $('#microClose').disabled = !ok; $('#microClose').textContent = ok ? 'أنهيتُ الفحص' : `أفحصُ ${m.samples.length > 1 ? 'العيّنات' : 'العيّنة'} بالقوّتين (${AR(m.seen.size)}/${AR(need)})`;
}
function drawLoop() {
  if (!micro || !$('#micro').classList.contains('on')) return;
  const cv = $('#microCv'), x = cv.getContext('2d'), S = cv.width, cx = S / 2, m = micro;
  const s = m.samples.find((q) => q.k === m.k); const key = s.k + m.mag;
  x.save(); x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.beginPath(); x.arc(cx, cx, S * 0.47, 0, 7); x.clip();
  const blur = Math.abs(m.focus - 0.62) * 22; x.filter = blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : 'none';
  if (!s.live) { if (!m.cache[key]) { const c = document.createElement('canvas'); c.width = c.height = S; s.draw(c.getContext('2d'), S, m.mag, 0); m.cache[key] = c; } x.drawImage(m.cache[key], 0, 0); }
  else s.draw(x, S, m.mag, performance.now() / 1000, m.cache, key);
  x.filter = 'none';
  const vg = x.createRadialGradient(cx, cx, S * 0.3, cx, cx, S * 0.47); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); x.fillStyle = vg; x.fillRect(0, 0, S, S);
  x.restore();
  const lb = m.labels && s.labels && s.labels[m.mag];
  if (lb && blur < 3) lb.forEach(([px, py, tx, ty, t]) => {
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(px * S, py * S); x.lineTo(tx * S, ty * S); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(px * S, py * S, 6, 0, 7); x.fill();
    x.font = '800 30px Tajawal'; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(t).width + 24;
    x.fillStyle = 'rgba(10,60,56,.88)'; x.beginPath(); x.roundRect(tx * S - w / 2, ty * S - 22, w, 44, 22); x.fill(); x.fillStyle = '#fff'; x.fillText(t, tx * S, ty * S + 1);
  });
  requestAnimationFrame(drawLoop);
}

// ---------- الخطوات ----------
const step = () => lab.cfg.steps[lab.si];
function stepTarget() { const s = step(); return s && s.target ? s.target() : null; }
function renderStep() {
  const s = step(); const n = lab.cfg.steps.length;
  $('#prog').style.width = (lab.si / n * 100) + '%';
  $('#sNum').textContent = `الخطوة ${AR(lab.si + 1)} من ${AR(n)}`;
  $('#sTitle').textContent = s.title; $('#sText').textContent = s.text;
  $('#sTip').style.display = s.tip ? '' : 'none'; $('#sTip').textContent = s.tip ? '⚠️ ' + s.tip : '';
  $('#sQ').innerHTML = ''; $('#go').style.display = ''; $('#go').disabled = false; $('#go').textContent = `نفّذ — اضغطْ على ${s.hint}`;
  resize();
}
async function doStep() {
  if (lab.busy || !step()) return; const s = step(); lab.busy = true; $('#go').disabled = true; sfx('tap');
  try { await s.run(); if (s.q) await askQ(s.q); if (s.after) await s.after(); } catch (e) { console.error(e); }
  lab.busy = false; next();
}
export function askQ(qs) {
  return new Promise((res) => {
    let k = 0; $('#go').style.display = 'none';
    const show = () => {
      const q = qs[k]; const box = $('#sQ'); box.dataset.done = '';
      box.innerHTML = `<div class="qp">${q.p}</div>` + q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('') + '<div class="ex"></div>';
      box.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
        if (box.dataset.done === '1') return; const i = +b.dataset.i;
        if (i === q.a) {
          box.dataset.done = '1'; b.classList.add('ok'); sfx('clink');
          box.querySelector('.ex').innerHTML = `<b>أحسنت! ✔</b> ${q.ex}<button class="nx">${k < qs.length - 1 ? 'السؤال التالي' : 'متابعة'}</button>`;
          addNote(q.p.replace(/[؟?]$/, ''), q.o[q.a]);
          box.querySelector('.nx').onclick = () => { k++; if (k < qs.length) show(); else { box.innerHTML = ''; res(); } };
        } else { b.classList.add('no'); sfx('tap'); box.querySelector('.ex').innerHTML = '<b>حاولْ مرّةً أخرى.</b> فكّرْ فيما شاهدتَه في التجربة.'; }
      });
    };
    show();
  });
}
function next() {
  lab.si++; const s = step();
  if (!s) return renderEnd();
  if (s.cam) camTo(s.cam[0], s.cam[1], 1700);
  renderStep();
}
function renderEnd() {
  const c = lab.cfg; const ok = lab.note.hyp === c.hyp.good; const h = c.hyp.opts.find((o) => o.k === lab.note.hyp);
  $('#prog').style.width = '100%';
  camTo(c.overview[0], c.overview[1], 1800);
  $('#sNum').textContent = 'النتيجة'; $('#sTitle').textContent = 'أستنتج';
  $('#sText').innerHTML = (h ? `<div class="hyp ${ok ? 'y' : 'n'}">فرضيّتي: «${c.hyp.q.replace('…', h.t)}» — ${ok ? 'النتائجُ تدعمُ فرضيّتي ✔' : 'النتائجُ لا تدعمُ فرضيّتي، وهذا جزءٌ طبيعيٌّ من العلم: أعدّلُ فرضيّتي.'}</div>` : '') + c.concl + `<p class="more">🔎 <b>أستكشفُ أكثر:</b> ${c.more}</p>`;
  $('#sTip').style.display = 'none'; $('#sQ').innerHTML = '';
  $('#go').style.display = ''; $('#go').disabled = false; $('#go').textContent = '📓 دفترُ الملاحظات'; $('#go').onclick = openNote;
  resize();
}
function openNote() {
  const c = lab.cfg; const h = c.hyp.opts.find((o) => o.k === lab.note.hyp);
  $('#noteBody').innerHTML = (h ? `<tr><th>فرضيّتي</th><td>${c.hyp.q.replace('…', h.t)}</td></tr>` : '') + lab.note.rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('');
  $('#note').classList.add('on');
}

// ---------- اللمس والتلميح ----------
const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2(); let down = null; const tmpV = new THREE.Vector3();
function pickAt(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const t = stepTarget(); if (!t || lab.busy || $('#go').style.display === 'none') return;
  const box = new THREE.Box3().setFromObject(t).expandByScalar(1.2);
  if (ray.intersectObject(t, true).length || ray.ray.intersectsBox(box)) doStep();
}
function updateHint() {
  const el = $('#hint'); const t = stepTarget();
  if (!t || lab.busy || $('#intro').classList.contains('on') || $('#go').style.display === 'none') { el.classList.remove('on'); return; }
  const box = new THREE.Box3().setFromObject(t); const c = box.getCenter(tmpV); c.y = box.max.y + 1.2; c.project(camera);
  if (c.z > 1) { el.classList.remove('on'); return; }
  el.style.transform = `translate(${(c.x * 0.5 + 0.5) * innerWidth}px, ${(-c.y * 0.5 + 0.5) * innerHeight}px)`;
  el.querySelector('span').textContent = 'اضغطْ هنا: ' + step().hint; el.classList.add('on');
}

// ---------- الواجهة ----------
function fillIntro(c) {
  const G = c.grade || 'السادس';
  document.title = `المعمل الافتراضي — ${c.short} | العلوم — الصف ${G}`;
  $('#topT').textContent = 'المعمل الافتراضي — ' + c.short; $('#topS').textContent = `العلوم · الصف ${G} · ص ${AR(c.page)}`;
  $('#iTitle').textContent = c.title; $('#iSub').textContent = `العلوم · الصف ${G} · الفصل الدراسي الأول · ص ${AR(c.page)}`;
  // بطاقات الأدوات: نصّ، أو { t, crop: [x, y, w, h] } قصٌّ من صفحة الكتاب (إحداثيات نسبية 0..1)
  const BOOK = window.__BOOK, CR = window.__CROPS || {};
  const mats = c.materials.map((m) => typeof m === 'string' ? { t: m } : { ...m });
  if (BOOK && CR.items && CR.items.length === mats.length) mats.forEach((m, i) => { if (!m.crop) m.crop = CR.items[i]; });
  c.materials = mats;
  const grp = BOOK && CR.group && !mats.some((m) => m.crop) ? `<div class="grpw"><canvas id="grpCv" class="grp" width="560" height="300"></canvas></div>` : '';
  $('#iMats').innerHTML = grp + c.materials.map((m, i) => { const o = m; return o.crop && BOOK ? `<span class="card-m"><canvas data-i="${i}" width="160" height="120"></canvas><b>${o.t}</b></span>` : `<span>${o.t}</span>`; }).join('');
  if (BOOK) {
    const img = new Image(); img.onload = () => document.querySelectorAll('#iMats canvas').forEach((cv) => {
      const [x, y, w, h] = cv.id === 'grpCv' ? CR.group : c.materials[+cv.dataset.i].crop; const g = cv.getContext('2d'); const sw = w * img.width, sh = h * img.height;
      const k = Math.min(cv.width / sw, cv.height / sh); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(img, x * img.width, y * img.height, sw, sh, (cv.width - sw * k) / 2, (cv.height - sh * k) / 2, sw * k, sh * k);
    }); img.src = BOOK;
    $('#iBook').style.display = ''; $('#iBook').onclick = () => { $('#bookImg').src = BOOK; $('#book').classList.add('on'); };
    $('#bookX').onclick = () => $('#book').classList.remove('on');
  }
  $('#iHq').textContent = c.hyp.lead; $('#iHb').innerHTML = c.hyp.opts.map((o) => `<button data-h="${o.k}">${o.t}</button>`).join('');
  $('#iSafe').textContent = '⚠️ ' + c.safety;
}
function bindUI() {
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) pickAt(e); down = null; });
  $('#go').onclick = () => doStep();
  document.querySelectorAll('[data-h]').forEach((b) => b.onclick = () => { document.querySelectorAll('[data-h]').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); lab.note.hyp = b.dataset.h; $('#start').disabled = false; });
  $('#start').onclick = () => { ac(); $('#intro').classList.remove('on'); next(); };
  $('#bSound').onclick = () => { audio.on = !audio.on; $('#bSound').textContent = audio.on ? '🔊' : '🔇'; };
  const ql = () => { $('#bQ').textContent = quality.level === 'high' ? 'جودة عالية' : 'جودة متوسطة'; };
  $('#bQ').onclick = () => { quality.level = quality.level === 'high' ? 'medium' : 'high'; ql(); applyQuality(); resize(); }; ql();
  $('#bNote').onclick = openNote; $('#bReset').onclick = () => location.reload();
  $('#bView').onclick = () => { if (camGoal) camTo(camGoal.pos.toArray(), camGoal.look.toArray(), 900); };
  $('#noteX').onclick = () => $('#note').classList.remove('on');
  document.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { micro.mag = +b.dataset.m; sync(); sfx('click'); });
  $('#focus').oninput = (e) => { micro.focus = e.target.value / 100; };
  $('#lblT').onchange = (e) => { micro.labels = e.target.checked; };
  $('#microClose').onclick = () => { $('#micro').classList.remove('on'); const r = micro.res; micro = null; r(); };
  addEventListener('resize', () => { resize(); if (camGoal && !lab.busy) { camera.position.copy(fitPos(camGoal.pos, camGoal.look)); controls.target.copy(camGoal.look); } });
}

function loop() {
  const dt = Math.min(clock.getDelta(), FAST ? 0.4 : 0.05); T += dt;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const k = Math.min(1, (T - tw.t0) / tw.d); tw.fn(tw.e(k)); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
  lab.hooks.forEach((f) => f(dt, T));
  blobs.forEach((b) => b.dynamic && placeBlob(b));
  controls.update();
  renderLenses();
  renderer.render(scene, camera);
  updateHint();
  requestAnimationFrame(loop);
}

export async function startLab(cfg) {
  lab.cfg = cfg;
  try { await Promise.all(['800 40px Tajawal', '700 20px Tajawal', '500 20px Tajawal'].map((f) => document.fonts.load(f, 'أبجد'))); } catch (e) { }
  fillIntro(cfg);
  initRenderer($('#stage'));
  buildRoom(); cfg.build(); applyQuality();
  const [p, l] = cfg.overview; camera.position.set(...p); controls.target.set(...l); camGoal = { pos: V3(...p), look: V3(...l) };
  resize(); camera.position.copy(fitPos(camGoal.pos, camGoal.look));
  bindUI(); loop();
  setTimeout(() => $('#loading').classList.add('off'), 300);
  window.__lab = { lab, doStep, camTo, get si() { return lab.si; } };
}
