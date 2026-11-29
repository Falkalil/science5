import * as THREE from 'three';
import { renderer, scene, camera, controls, initRenderer, buildScene, objs, fx, quality, applyQuality, isMobile, V3, R, sun, blobs, placeBlob } from './scene.js';

const $ = (s) => document.querySelector(s);
const AR = (v) => String(v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const clock = new THREE.Clock();
const FAST = /fast/.test(location.search);
let T = 0; // الزمن الحالي بالثواني
const tweens = [];
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
function tween(ms, fn, e = ease) { return new Promise((res) => tweens.push({ t0: T, d: ms / 1000, fn, e, res })); }
const wait = (ms) => tween(ms, () => { });
function moveTo(o, p, ms = 900, rot, e = ease) {
  const p0 = o.position.clone(), p1 = Array.isArray(p) ? V3(...p) : p.clone();
  const q0 = o.quaternion.clone(), q1 = rot ? new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], o.rotation.order)) : q0.clone();
  return tween(ms, (t) => { o.position.lerpVectors(p0, p1, t); o.quaternion.slerpQuaternions(q0, q1, t); }, e);
}
async function carry(o, p, rot, { h = 10, ms = 1500 } = {}) {
  const p1 = V3(...p); const top = Math.max(o.position.y, p1.y) + h;
  await moveTo(o, [o.position.x, top, o.position.z], ms * 0.3, rot);
  await moveTo(o, [p1.x, top, p1.z], ms * 0.45, rot);
  await moveTo(o, p1, ms * 0.35, rot);
}

// ---------- الصوت ----------
const audio = { ctx: null, on: true };
function ac() { if (!audio.ctx) { try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return audio.ctx; }
function noiseBuf(c, sec) { const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function sfx(kind, dur = 1) {
  const c = ac(); if (!c || !audio.on) return; const t = c.currentTime;
  const g = c.createGain(); g.connect(c.destination);
  if (kind === 'clink') {
    [2350, 3420, 5100].forEach((f, i) => { const o = c.createOscillator(); o.frequency.value = f; const gg = c.createGain(); gg.gain.setValueAtTime(0.08 / (i + 1), t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(gg).connect(c.destination); o.start(t); o.stop(t + 1); });
    return;
  }
  if (kind === 'tap') { const o = c.createOscillator(); o.frequency.value = 900; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(g); o.start(t); o.stop(t + 0.1); return; }
  if (kind === 'beep') { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 2600; g.gain.setValueAtTime(0.03, t); g.gain.setValueAtTime(0, t + 0.09); g.gain.setValueAtTime(0.03, t + 0.16); g.gain.setValueAtTime(0, t + 0.25); o.connect(g); o.start(t); o.stop(t + 0.3); return; }
  const src = c.createBufferSource(); src.buffer = noiseBuf(c, dur + 0.2);
  const f = c.createBiquadFilter();
  if (kind === 'pour') { f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1500, t + dur); f.Q.value = 1.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.15); g.gain.setValueAtTime(0.22, t + dur - 0.2); g.gain.linearRampToValueAtTime(0, t + dur); }
  if (kind === 'sand') { f.type = 'highpass'; f.frequency.value = 4000; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.1); g.gain.linearRampToValueAtTime(0, t + dur); }
  if (kind === 'fizz') { f.type = 'highpass'; f.frequency.value = 6000; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 1); g.gain.linearRampToValueAtTime(0, t + dur); }
  if (kind === 'stir') { f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 4; g.gain.setValueAtTime(0, t); for (let i = 0; i < dur * 3; i++) { g.gain.linearRampToValueAtTime(0.05, t + i / 3 + 0.12); g.gain.linearRampToValueAtTime(0.005, t + i / 3 + 0.3); } }
  src.connect(f).connect(g); src.start(t); src.stop(t + dur + 0.1);
}

// ---------- الكاميرا ----------
const panelH = () => isPortrait() ? ($('#panel')?.offsetHeight || 0) : 0;
const isPortrait = () => innerWidth / innerHeight < 0.95;
function fitPos(pos, look) {
  const a = innerWidth / Math.max(1, innerHeight - panelH() * 0.6);
  const f = a < 1.3 ? Math.pow(Math.min(2.6, 1.3 / a), 0.9) : 1;
  return look.clone().add(pos.clone().sub(look).multiplyScalar(f));
}
let camGoal = null;
function camTo(pos, look, ms = 1600) {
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
addEventListener('resize', () => { resize(); if (camGoal && !busy) { camera.position.copy(fitPos(camGoal.pos, camGoal.look)); controls.target.copy(camGoal.look); } });

// ---------- حالة التجربة ----------
const W = () => objs.warm, C = () => objs.cold;
const note = { hyp: '', rows: [] };
const sim = { warmT: 45, coldT: 45, warmFoam: 0, coldFoam: 0, warmSed: 0, coldSed: 0, cloud: 0, bubbleRate: [0, 0], drops: 0, melt: 0, steam: 1, lens: 0 };
let busy = false;

function setThermo(v) { objs.thermoTex.write(v.toFixed(1), '°C'); }
function setScale(v) { objs.scaleTex.write(v.toFixed(1), 'g'); }

// جسيمات تسقط داخل كأس
function dropInto(sys, b, n, from, { size = [0.08, 0.13], float = 0, key = 'dissolve' } = {}) {
  for (let i = 0; i < n; i++) {
    const p = { pos: from.clone().add(V3(R(-0.5, 0.5), R(-0.2, 0.2), R(-0.5, 0.5))), vel: V3(R(-3, 3), R(-2, 0), R(-3, 3)), s: R(size[0], size[1]), s0: 0, b, state: 'air', delay: R(0, 0.7), fl: float * R(0.5, 1.5), key };
    p.s0 = p.s;
    p.step = (p, dt) => {
      if (p.delay > 0) { p.delay -= dt; p.s = 0.0001; return; } const dv = p.b[p.key] || 0; p.s = p.s0 * (1 - dv);
      if (dv >= 1) return false;
      const top = p.b.surfaceY(), bot = p.b.group.position.y + p.b.base + 0.06;
      const c = p.b.group.position, rmax = p.b.rin - 0.4;
      if (p.state === 'air') { p.vel.y -= 900 * dt; p.pos.addScaledVector(p.vel, dt); if (p.pos.y < top) { p.state = p.fl > 0 ? 'float' : 'water'; p.vel.multiplyScalar(0.03); p.pos.y = top - 0.05; } }
      else if (p.state === 'float') { p.fl -= dt; p.pos.y = top - 0.04; p.pos.x += Math.sin(T * 2 + p.s0 * 99) * dt * 0.3; if (p.fl <= 0) p.state = 'water'; }
      else if (p.state === 'water') { p.pos.y -= dt * R(1.5, 3.5); p.pos.x += p.vel.x * dt * 3; p.pos.z += p.vel.z * dt * 3; if (p.pos.y <= bot) { p.pos.y = bot; p.state = 'rest'; } }
      else if (p.state === 'rest' && p.b.swirl) { const dx = p.pos.x - c.x, dz = p.pos.z - c.z; const a = Math.atan2(dz, dx) + dt * 4 * p.b.swirl, r = Math.hypot(dx, dz); p.pos.x = c.x + Math.cos(a) * r; p.pos.z = c.z + Math.sin(a) * r; }
      const dx = p.pos.x - c.x, dz = p.pos.z - c.z, r = Math.hypot(dx, dz);
      if (p.state !== 'air' && r > rmax) { p.pos.x = c.x + dx / r * rmax; p.pos.z = c.z + dz / r * rmax; }
    };
    sys.add(p);
  }
}

// تيار الماء المنسكب
function streamOn(from, toY) { fx.stream.visible = true; fx.stream.position.copy(from); fx.stream.scale.set(1, Math.max(0.1, from.y - toY), 1); }

// ---------- الخطوات ----------
const steps = [
  {
    id: 'mag', title: 'ألاحظُ الخميرةَ الجافّة', text: 'أفحصُ الخميرةَ الجافّةَ باستخدامِ العدسةِ المكبّرة. ماذا أشاهد؟', target: () => objs.mag, hint: 'العدسة المكبّرة',
    cam: [[-27, 19, 26], [-27, 1, 6]],
    async run() {
      const camP = fitPos(V3(-27, 19, 26), V3(-27, 1, 6));
      const lp = V3(-27, 1, 6).lerp(camP, 0.33);
      await carry(objs.mag, [lp.x, lp.y, lp.z], null, { h: 8, ms: 1600 });
      const q = new THREE.Quaternion(); const m = new THREE.Matrix4().lookAt(lp, camP, V3(0, 1, 0)); q.setFromRotationMatrix(m);
      const e = new THREE.Euler().setFromQuaternion(q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI)));
      await moveTo(objs.mag, lp, 600, [e.x, e.y, e.z]);
      await tween(900, (t) => { sim.lens = t; });
      note.rows.push(['الخميرة الجافّة بالعدسة', 'حبيبات صغيرة بنّية فاتحة، غير منتظمة الشكل']);
    },
    q: [{ p: 'ماذا شاهدتُ؟ وما الذي ساعدني على رؤيةِ تفاصيلَ أكثر؟', o: ['حبيباتٌ صغيرةٌ بنّيةٌ فاتحة، والعدسةُ كبّرتْ صورتَها', 'مسحوقٌ أبيضُ ناعم، ولم تُفِدِ العدسة', 'قطراتٌ سائلةٌ صفراء، والضوءُ ساعدَني'], a: 0, ex: 'الخميرةُ الجافّةُ حبيباتٌ صغيرةٌ بنّيةٌ فاتحة. والعدسةُ المكبّرةُ تكبّرُ صورةَ الجسمِ فتظهرُ تفاصيلُه بوضوح.' }],
    async after() { await tween(500, (t) => { sim.lens = 1 - t; }); await carry(objs.mag, [-33, 0.75, 14], [-Math.PI / 2, 0, -0.6], { h: 6, ms: 1400 }); }
  },
  {
    id: 'thermo', title: 'أتأكّدُ من درجةِ حرارةِ الماء', text: 'أغمسُ مقياسَ الحرارةِ في الدورقِ للتأكّدِ من أنّ درجةَ حرارةِ الماءِ الدافئِ ٤٥°س.', target: () => objs.thermo, hint: 'مقياس الحرارة',
    tip: 'الماءُ دافئٌ وليس ساخنًا. أتأكّدُ من درجةِ حرارتِه قبلَ استعمالِه.',
    cam: [[38, 22, 24], [31, 7, -3]],
    async run() {
      await carry(objs.thermo, [31, 19, -3], [0, 0.3, 0], { h: 12, ms: 1600 });
      await moveTo(objs.thermo, [31, 13.5, -3], 800);
      sfx('beep');
      await tween(2200, (t) => setThermo(24 + (45 - 24) * easeOut(t)), (t) => t);
      note.rows.push(['درجة حرارة الماء الدافئ', '٤٥°س']);
      await wait(700);
      await moveTo(objs.thermo, [31, 20, -3], 600);
      await carry(objs.thermo, [38, 0.62, 11], [-Math.PI / 2, 0, 0.5], { h: 2, ms: 1300 });
    }
  },
  {
    id: 'pour', title: 'أملأُ الكأسينِ بالماءِ الدافئ', text: 'أصبُّ ١٢٥ مل من الماءِ الدافئِ (٤٥°س) في كلِّ كأسٍ زجاجيّة.', target: () => objs.jugPivot, hint: 'دورق الماء الدافئ',
    cam: [[8, 22, 42], [6, 6, 2]],
    async run() {
      for (const b of [W(), C()]) {
        const bp = b.group.position; const sp = V3(bp.x - 1.6, b.h + 4.5, bp.z);
        await carry(objs.jugPivot, [sp.x, sp.y, sp.z], [0, 0, 0], { h: 4, ms: 1500 });
        await moveTo(objs.jugPivot, sp, 700, [0, 0, -1.05]);
        sfx('pour', 2.6);
        const j0 = objs.jug.ml;
        await tween(2600, (t) => {
          b.setMl(125 * t); objs.jug.setMl(j0 - 125 * t);
          const tilt = -1.05 - 0.35 * t; objs.jugPivot.rotation.z = tilt;
          const tipW = objs.jugPivot.localToWorld(V3(0.1, 0.1, 0));
          streamOn(tipW, b.surfaceY());
          fx.stream.scale.x = fx.stream.scale.z = t > 0.92 ? (1 - t) * 12 : Math.min(1, t * 8);
        }, (t) => t);
        fx.stream.visible = false;
        await moveTo(objs.jugPivot, sp, 500, [0, 0, 0]);
      }
      await carry(objs.jugPivot, [35.6, 13.2, -3], [0, 0, 0], { h: 2, ms: 1500 });
      note.rows.push(['حجم الماء في كلّ كأس', '١٢٥ مل عند ٤٥°س']);
    }
  },
  {
    id: 'sugar', title: 'أضيفُ السكّر', text: 'أزنُ ٤ جم من السكّرِ بالميزانِ الرقميّ، وأضيفُها إلى كلِّ كأس.', target: () => objs.scale, hint: 'الميزان والسكّر',
    cam: [[-4, 24, 34], [-6, 4, 0]],
    async run() {
      const home = objs.boat.position.clone();
      for (const b of [W(), C()]) {
        objs.sugarPile.visible = true; objs.sugarPile.scale.set(1, 0.01, 1); sfx('sand', 1.2);
        await tween(1300, (t) => { objs.sugarPile.scale.set(1, Math.max(0.01, t), 1); setScale(4 * t + (t > 0.98 ? 0 : Math.random() * 0.1 * (1 - t))); });
        setScale(4.0); await wait(600);
        const bp = b.group.position;
        await carry(objs.boat, [bp.x - 0.6, b.h + 3, bp.z], [0, 0, 0], { h: 6, ms: 1500 });
        setScale(0);
        sfx('sand', 1.4);
        await moveTo(objs.boat, [bp.x - 0.6, b.h + 3, bp.z], 500, [0, 0, -1.1]);
        objs.sugarPile.visible = false;
        dropInto(fx.sugar, b, 260, V3(bp.x + 0.6, b.h + 2.2, bp.z), { size: [0.08, 0.12] });
        await wait(900);
        await moveTo(objs.boat, [bp.x - 0.6, b.h + 3, bp.z], 400, [0, 0, 0]);
      }
      await carry(objs.boat, [home.x, home.y, home.z], [0, 0, 0], { h: 2, ms: 1300 });
      note.rows.push(['كتلة السكّر في كلّ كأس', '٤ جم']);
    }
  },
  {
    id: 'stir', title: 'أحرّكُ المزيج', text: 'أحرّكُ المزيجَ في كلِّ كأسٍ بالساقِ الزجاجيّةِ حتى يذوبَ السكّرُ تمامًا.', target: () => objs.rod, hint: 'ساق التحريك',
    cam: [[4, 22, 36], [1, 5, 4]],
    async run() { await stirBoth((b, t) => { b.dissolve = t; }); note.rows.push(['بعد التحريك', 'ذاب السكّر تمامًا، والمحلول شفّاف']); }
  },
  {
    id: 'label', title: 'أكتبُ العناوين', text: 'أكتبُ كلمةَ (دافئ) على إحدى الكأسين، وكلمةَ (بارد) على الأخرى.', target: () => objs.marker, hint: 'القلم والشريط',
    cam: [[1, 11, 25], [1, 4.5, 5]],
    async run() {
      for (const [b, word] of [[W(), 'دافئ'], [C(), 'بارد']]) {
        const lab = makeLabel(b, word);
        const bp = b.group.position;
        await carry(objs.marker, [bp.x + 2.6, 9.5, bp.z + 4.8], [0.5, 0, -0.35], { h: 4, ms: 1100 });
        await tween(500, (t) => lab.mesh.scale.set(1, t, 1));
        sfx('stir', 1.2);
        const mp = objs.marker.position.clone();
        await tween(1300, (t) => { lab.draw(t); objs.marker.position.set(mp.x - t * 2.4, mp.y + Math.sin(t * 40) * 0.15, mp.z); }, (t) => t);
      }
      await carry(objs.marker, [18, 0.6, 14], [0, 0, Math.PI / 2], { h: 3, ms: 1200 });
    }
  },
  {
    id: 'ice', title: 'أستعملُ المتغيّرات', text: 'أضعُ الكأسَ المعنونةَ بكلمةِ (بارد) في وعاءٍ فيه ماءُ ثلج.', target: () => objs.cold.group, hint: 'الكأس (بارد)',
    cam: [[14, 22, 38], [11, 4, 3]],
    async run() {
      const bp = objs.bowl.position;
      await carry(C().group, [bp.x, 8, bp.z], null, { h: 6, ms: 1500 });
      objs.bwDisc.visible = false; objs.bwRing.visible = true; objs.bwRing.scale.y = 4 / 4.5;
      sfx('clink');
      await tween(1300, (t) => { C().group.position.y = 8 - (8 - 0.45) * t; objs.bwRing.scale.y = (4 + 0.55 * t) / 4.5; objs.ice.forEach((c, i) => { c.position.y = c.userData.base.y + 0.5 * t + Math.sin(T * 3 + i) * 0.05 * t; }); });
      note.rows.push(['الكأس (بارد)', 'وُضِعت في وعاء ماء الثلج']);
      sim.coolStart = true;
    },
    q: [
      { p: 'ما المتغيّرُ المستقلُّ (الذي أغيّرُه) في هذه التجربة؟', o: ['درجةُ حرارةِ الماء', 'كمّيّةُ السكّر', 'حجمُ الكأس'], a: 0, ex: 'المتغيّرُ المستقلُّ هو درجةُ حرارةِ الماء: كأسٌ دافئةٌ وكأسٌ باردة، وكلُّ ما عداها ثابت.' },
      { p: 'وما المتغيّرُ التابعُ (الذي أقيسُه وألاحظُه)؟', o: ['نموُّ الخميرة (الفقاعاتُ والرغوة)', 'لونُ الكأس', 'كتلةُ السكّر'], a: 0, ex: 'المتغيّرُ التابعُ هو نموُّ الخميرة، ونستدلُّ عليه بالفقاعاتِ والرغوةِ وعددِ الخلايا.' }
    ]
  },
  {
    id: 'yeast', title: 'أضيفُ الخميرة', text: 'أضعُ ملعقةً صغيرةً من الخميرةِ الجافّةِ في كلِّ كأسٍ، ثم أحرّكُ المزيج.', target: () => objs.spoon, hint: 'الملعقة',
    cam: [[-4, 26, 44], [-4, 4, 3]],
    async run() {
      const dp = objs.dish.position;
      for (const b of [W(), C()]) {
        await carry(objs.spoon, [dp.x + 0.3, 1.3, dp.z - 3.5], [0.25, 0, 0], { h: 6, ms: 1400 });
        await moveTo(objs.spoon, [dp.x + 0.3, 0.55, dp.z - 3.2], 400, [0.05, 0, 0]);
        objs.spoonHeap.visible = true; sfx('sand', 0.6);
        await moveTo(objs.spoon, [dp.x + 0.3, 3, dp.z - 3.5], 400, [0.2, 0, 0]);
        const bp = b.group.position;
        await carry(objs.spoon, [bp.x, b.h + 2.5, bp.z - 5.2], [0.15, 0, 0], { h: 4, ms: 1500 });
        await moveTo(objs.spoon, [bp.x, b.h + 2.5, bp.z - 5.2], 500, [0.15, 0, 1.35]);
        objs.spoonHeap.visible = false; sfx('sand', 1);
        dropInto(fx.yeast, b, 380, V3(bp.x, b.h + 2, bp.z), { size: [0.9, 1.25], float: 0.8, key: 'ydis' });
        await wait(700);
        await moveTo(objs.spoon, [bp.x, b.h + 4, bp.z - 5.2], 400, [0.15, 0, 0]);
      }
      await carry(objs.spoon, [-20, 0.1, 12], [0, 0.9, 0], { h: 3, ms: 1400 });
      await wait(1500);
      await stirBoth((b, t) => { b.ydis = t; b.setCloud(t * 0.85); });
      note.rows.push(['بعد إضافة الخميرة والتحريك', 'أصبح المزيج عكرًا بلون بيج فاتح في الكأسين']);
    }
  },
  {
    id: 'wait', title: 'أنتظرُ ١٠ دقائق', text: 'أشغّلُ المؤقّت، وألاحظُ الكأسينِ خلالَ ١٠ دقائق.', target: () => objs.timer, hint: 'المؤقّت',
    cam: [[8, 17, 36], [7, 5, 4]],
    async run() {
      sfx('beep'); $('#ff').classList.add('on'); sfx('fizz', 14);
      await tween(14000, (t) => {
        const m = t * 10; const mm = Math.floor(m), ss = Math.floor((m - mm) * 60);
        objs.timerTex.write(`${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, '');
        $('#ffTime').textContent = AR(mm) + ' د';
        $('#ffBar').style.width = (t * 100) + '%';
        const g = THREE.MathUtils.smoothstep(t, 0.08, 1);
        sim.warmT = 45 - 6 * t; sim.coldT = 45 - 38 * easeOut(Math.min(1, t * 1.6));
        sim.warmFoam = 1.9 * g; sim.coldFoam = 0.06 * g; sim.coldSed = 0.22 * THREE.MathUtils.smoothstep(t, 0, 0.6); sim.warmSed = 0.04 * g;
        sim.bubbleRate = [5 + 120 * g, 2 + 4 * g]; sim.drops = Math.min(1, t * 1.4); sim.melt = t;
        W().setCloud(0.85 + 0.15 * g); C().setCloud(0.85 - 0.25 * g);
      }, (t) => t);
      sfx('beep'); $('#ff').classList.remove('on');
      sim.bubbleRate = [55, 2];
      note.rows.push(['بعد ١٠ دقائق — الكأس الدافئة', 'فقاعات كثيرة ورغوة سميكة (≈ ٢ سم) على السطح']);
      note.rows.push(['بعد ١٠ دقائق — الكأس الباردة', 'فقاعات قليلة جدًّا، والخميرة ترسّبت في القاع']);
    }
  },
  {
    id: 'observe', title: 'أصفُ ما أشاهد', text: 'أقيسُ درجةَ حرارةِ كلِّ كأس، ثمّ أقارنُ بينهما. أيُّ الكأسينِ حدثَ فيها تغيّرٌ أكثر؟', target: () => objs.thermo, hint: 'مقياس الحرارة',
    cam: [[6, 18, 36], [6, 6, 4]],
    async run() {
      for (const [b, key] of [[W(), 'warmT'], [C(), 'coldT']]) {
        const bp = b.group.position;
        await carry(objs.thermo, [bp.x + 1.2, b.group.position.y + 19, bp.z - 0.8], [0, 0.3, 0], { h: 6, ms: 1500 });
        await moveTo(objs.thermo, [bp.x + 1.2, b.group.position.y + 14.4, bp.z - 0.8], 700);
        sfx('beep');
        const v0 = parseFloat(objs.thermoTex.cur || 24);
        await tween(1800, (t) => setThermo(THREE.MathUtils.lerp(key === 'warmT' ? 24 : 24, sim[key], easeOut(t))), (t) => t);
        await wait(500);
        await moveTo(objs.thermo, [bp.x + 1.2, b.group.position.y + 20, bp.z - 0.8], 500);
      }
      await carry(objs.thermo, [38, 0.62, 11], [-Math.PI / 2, 0, 0.5], { h: 2, ms: 1400 });
      note.rows.push(['درجة الحرارة بعد ١٠ دقائق', `الدافئة ${AR(sim.warmT.toFixed(0))}°س — الباردة ${AR(sim.coldT.toFixed(0))}°س`]);
      await camTo([6, 15, 30], [6, 6, 4], 1200);
    },
    q: [{ p: 'أيُّ الكأسينِ حدثَ فيها تغيّرٌ أكثر؟', o: ['الكأسُ الدافئة', 'الكأسُ الباردة', 'لا يوجدُ فرقٌ بينهما'], a: 0, ex: 'في الكأسِ الدافئةِ تكوّنتْ فقاعاتٌ كثيرةٌ ورغوةٌ سميكة؛ لأنّ الخميرةَ نشِطتْ فحلّلتِ السكّرَ وأطلقتْ غازَ ثاني أكسيدِ الكربون. أمّا في الباردةِ فبقيتْ خاملةً تقريبًا.' }]
  },
  {
    id: 'micro', title: 'أقارنُ بالمجهرِ المركّب', text: 'أحصلُ على عيّنةٍ من وسطِ كلِّ كأسٍ بالقطّارة، وأفحصُها بقوّتَي التكبيرِ الصغرى والكبرى.', target: () => objs.dropper, hint: 'القطّارة',
    cam: [[-30, 26, 30], [-38, 9, -4]],
    async run() {
      await camTo([2, 20, 34], [4, 5, 4], 1100);
      for (const b of [W(), C()]) {
        const bp = b.group.position;
        await carry(objs.dropper, [bp.x, b.group.position.y + b.h + 2, bp.z], [0, 0, 0], { h: 6, ms: 1300 });
        await moveTo(objs.dropper, [bp.x, b.group.position.y + 1.8, bp.z], 600);
        objs.dropperLiquid.visible = true; await wait(400);
        await moveTo(objs.dropper, [bp.x, b.group.position.y + b.h + 3, bp.z], 500);
      }
      const mp = objs.mic.localToWorld(V3(0, 9.4, 1.2));
      camTo([-30, 26, 30], [-42, 10, -5], 1500);
      await carry(objs.dropper, [mp.x + 0.5, mp.y + 1.2, mp.z], [0, 0, 0.2], { h: 8, ms: 1600 });
      objs.slide.visible = true; objs.dropperLiquid.visible = false; await wait(300);
      await carry(objs.dropper, [-38, 0.6, 15], [0, 0.4, Math.PI / 2], { h: 3, ms: 1300 });
      openMicro();
      await new Promise((res) => { microDone = res; });
    },
    q: [{ p: 'أيُّ العيّنتينِ تحتوي على خلايا خميرةٍ أكثر؟', o: ['عيّنةُ الكأسِ الدافئة', 'عيّنةُ الكأسِ الباردة', 'العدد متساوٍ'], a: 0, ex: 'عيّنةُ الكأسِ الدافئة؛ لأنّ الدفءَ يحفّزُ نموَّ الخميرةِ وتكاثرَها بالتبرعم، فتزدادُ أعدادُ خلاياها.' }]
  },
  { id: 'end', title: 'أستنتج', text: '', target: null, cam: [[0, 40, 82], [-3, 4, 0]], async run() { } }
];
let microDone = null;

async function stirBoth(onT) {
  const home = { p: objs.rod.position.clone(), r: [0, 0, Math.PI / 2] };
  for (const b of [W(), C()]) {
    const bp = b.group.position, y0 = b.group.position.y + b.base + 0.4;
    await carry(objs.rod, [bp.x + 1, y0, bp.z], [0, 0, 0.18], { h: 12, ms: 1400 });
    sfx('stir', 2.8); sfx('clink');
    b.swirl = 1;
    await tween(2800, (t) => { const a = t * Math.PI * 2 * 4; objs.rod.position.set(bp.x + Math.cos(a) * 1.4, y0, bp.z + Math.sin(a) * 1.4); objs.rod.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); onT(b, t); }, (t) => t);
    b.swirl = 0;
    await moveTo(objs.rod, [bp.x, y0 + 14, bp.z], 600, [0, 0, 0]);
  }
  await carry(objs.rod, [home.p.x, home.p.y, home.p.z], home.r, { h: 2, ms: 1300 });
}

// ملصق الشريط مع الكتابة باليد
function makeLabel(b, word) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 200;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(b.r + 0.03, b.r + 0.03, 1.6, 40, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, transparent: true }));
  mesh.position.y = 7.2; mesh.scale.y = 0.001; mesh.renderOrder = 7; b.group.add(mesh);
  const draw = (t) => {
    const x = c.getContext('2d'); x.clearRect(0, 0, 512, 200);
    x.fillStyle = '#eadfbe'; x.beginPath(); x.moveTo(6, 14); for (let i = 0; i <= 20; i++) x.lineTo(6 + i * 25, 10 + (i % 2) * 6); x.lineTo(506, 190); for (let i = 20; i >= 0; i--) x.lineTo(6 + i * 25, 186 + (i % 2) * 6); x.closePath(); x.fill();
    x.globalAlpha = 0.18; for (let i = 0; i < 400; i++) { x.fillStyle = Math.random() > .5 ? '#fff' : '#a8996c'; x.fillRect(Math.random() * 512, Math.random() * 200, 2, 2); } x.globalAlpha = 1;
    x.save(); x.beginPath(); x.rect(512 * (1 - t), 0, 512 * t, 200); x.clip();
    x.fillStyle = '#1238a0'; x.font = '800 118px Tajawal'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.translate(256, 104); x.rotate(-0.03); x.fillText(word, 0, 0); x.restore();
    tex.needsUpdate = true;
  };
  draw(0);
  return { mesh, draw };
}

// ---------- عرض المجهر ----------
let microMag = 10, microSample = 'warm', microFocus = 0.35, microRaf = 0;
const cells = { warm: [], cold: [] };
function genCells() {
  const mk = (n, buds) => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: R(0.85, 1.15), e: R(1.05, 1.3), a: R(0, 3.14), bud: Math.random() < buds ? R(0.35, 0.6) : 0, ba: R(0, 6.28), v: R(0, 6.28), ph: R(0, 6.28) }));
  cells.warm = mk(230, 0.45); cells.cold = mk(34, 0.05);
}
function drawMicro() {
  const cv = $('#microCv'); const x = cv.getContext('2d'); const S = cv.width; const cx = S / 2;
  x.save(); x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
  x.beginPath(); x.arc(cx, cx, S * 0.47, 0, 7); x.clip();
  const bg = x.createRadialGradient(cx, cx, S * 0.05, cx, cx, S * 0.5); bg.addColorStop(0, '#fbf6e8'); bg.addColorStop(0.7, '#efe5cb'); bg.addColorStop(1, '#a99a75'); x.fillStyle = bg; x.fillRect(0, 0, S, S);
  const blur = Math.abs(microFocus - 0.62) * 22; x.filter = blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : 'none';
  const list = cells[microSample]; const zoom = microMag === 10 ? 1 : 4; const cr = (microMag === 10 ? 0.0085 : 0.034) * S; const tt = performance.now() / 1000;
  const n = microMag === 10 ? list.length : Math.ceil(list.length / 6);
  for (let i = 0; i < n; i++) {
    const c = list[i];
    let px = ((c.x - 0.5) * zoom + 0.5) * S + Math.sin(tt * 0.6 + c.ph) * 1.5, py = ((c.y - 0.5) * zoom + 0.5) * S + Math.cos(tt * 0.5 + c.v) * 1.5;
    if (microMag === 40) { px = (c.x) * S; py = (c.y) * S; }
    const draw1 = (X, Y, rr, e, a, alpha = 1) => {
      x.save(); x.translate(X, Y); x.rotate(a); x.scale(e, 1);
      const g = x.createRadialGradient(-rr * 0.2, -rr * 0.2, rr * 0.1, 0, 0, rr);
      g.addColorStop(0, `rgba(236,222,180,${0.9 * alpha})`); g.addColorStop(0.75, `rgba(205,182,128,${0.95 * alpha})`); g.addColorStop(1, `rgba(120,98,55,${alpha})`);
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, 7); x.fill();
      x.lineWidth = Math.max(1, rr * 0.09); x.strokeStyle = `rgba(92,72,38,${0.85 * alpha})`; x.stroke();
      if (rr > 10) { x.fillStyle = 'rgba(250,244,222,0.75)'; x.beginPath(); x.arc(rr * 0.18, -rr * 0.1, rr * 0.38, 0, 7); x.fill(); x.fillStyle = 'rgba(110,88,50,0.5)'; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(Math.cos(k * 2.3) * rr * 0.55, Math.sin(k * 1.7) * rr * 0.5, rr * 0.05, 0, 7); x.fill(); } }
      x.restore();
    };
    const rr = cr * c.r;
    draw1(px, py, rr, c.e, c.a);
    if (c.bud) draw1(px + Math.cos(c.ba) * rr * (c.e + c.bud * 0.7), py + Math.sin(c.ba) * rr * (1 + c.bud * 0.6), rr * c.bud, 1.05, c.ba);
  }
  x.filter = 'none';
  const vg = x.createRadialGradient(cx, cx, S * 0.3, cx, cx, S * 0.47); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); x.fillStyle = vg; x.fillRect(0, 0, S, S);
  x.restore();
  microRaf = requestAnimationFrame(drawMicro);
}
function openMicro() {
  genCells(); $('#micro').classList.add('on'); microSample = 'warm'; microMag = 10; microFocus = 0.35; $('#focus').value = 35;
  syncMicroBtns(); drawMicro();
  microSeen.clear(); microSeen.add('warm-10'); updateMicroDone();
}
const microSeen = new Set();
function syncMicroBtns() {
  document.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('sel', b.dataset.s === microSample));
  document.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('sel', +b.dataset.m === microMag));
  $('#microLbl').textContent = `عيّنةُ الكأسِ ${microSample === 'warm' ? 'الدافئة' : 'الباردة'} — قوّةُ التكبيرِ ${microMag === 10 ? 'الصغرى (١٠×)' : 'الكبرى (٤٠×)'}`;
}
function updateMicroDone() { const ok = microSeen.size >= 4; $('#microClose').disabled = !ok; $('#microClose').textContent = ok ? 'أنهيتُ الفحص' : `افحصْ العيّنتينِ بالقوّتين (${AR(microSeen.size)}/٤)`; }

// ---------- واجهة المستخدم ----------
let si = -1;
function stepTarget() { const s = steps[si]; return s && s.target ? s.target() : null; }
function renderStep() {
  const s = steps[si]; const n = steps.length - 1;
  $('#prog').style.width = (si / n * 100) + '%';
  if (s.id === 'end') return renderEnd();
  $('#sNum').textContent = `الخطوة ${AR(si + 1)} من ${AR(n)}`;
  $('#sTitle').textContent = s.title; $('#sText').textContent = s.text;
  $('#sTip').style.display = s.tip ? '' : 'none'; $('#sTip').innerHTML = s.tip ? '⚠️ ' + s.tip : '';
  $('#sQ').innerHTML = ''; $('#go').style.display = ''; $('#go').disabled = false; $('#go').textContent = `نفّذ — اضغطْ على ${s.hint}`;
  resize();
}
async function doStep() {
  if (busy) return; const s = steps[si]; busy = true; $('#go').disabled = true; $('#hint').classList.remove('on'); sfx('tap');
  try { await s.run(); } catch (e) { console.error(e); }
  if (s.q) await askQ(s.q);
  if (s.after) await s.after();
  busy = false; next();
}
function askQ(qs) {
  return new Promise((res) => {
    let k = 0; $('#go').style.display = 'none';
    const show = () => {
      const q = qs[k];
      $('#sQ').innerHTML = `<div class="qp">${q.p}</div>` + q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('') + '<div class="ex"></div>';
      $('#sQ').querySelectorAll('.opt').forEach((b) => b.onclick = () => {
        const i = +b.dataset.i; if ($('#sQ').dataset.done === '1') return;
        if (i === q.a) {
          $('#sQ').dataset.done = '1'; b.classList.add('ok'); sfx('clink');
          $('#sQ .ex').innerHTML = `<b>أحسنت! ✔</b> ${q.ex}<button class="nx">${k < qs.length - 1 ? 'السؤال التالي' : 'متابعة'}</button>`;
          $('#sQ .nx').onclick = () => { $('#sQ').dataset.done = ''; k++; if (k < qs.length) show(); else { $('#sQ').innerHTML = ''; res(); } };
          note.rows.push([q.p.replace(/[؟?]$/, ''), q.o[q.a]]);
        } else { b.classList.add('no'); sfx('tap'); $('#sQ .ex').innerHTML = '<b>حاولْ مرّةً أخرى.</b> فكّرْ فيما شاهدتَه في التجربة.'; }
      });
    };
    show();
  });
}
function next() {
  si++; const s = steps[si];
  if (s.cam) camTo(s.cam[0], s.cam[1], 1700);
  renderStep();
}
function renderEnd() {
  $('#prog').style.width = '100%';
  const ok = note.hyp === 'warm';
  $('#panel').classList.add('end');
  $('#sNum').textContent = 'النتيجة';
  $('#sTitle').textContent = 'أستنتج';
  $('#sText').innerHTML = `<div class="hyp ${ok ? 'y' : 'n'}">فرضيّتي: «أفضلُ نموٍّ للخميرةِ يكونُ في الماءِ ${note.hyp === 'warm' ? 'الدافئ' : 'البارد'}» — ${ok ? 'النتائجُ تدعمُ فرضيّتي ✔' : 'النتائجُ لا تدعمُ فرضيّتي، وهذا جزءٌ طبيعيٌّ من العلم: أعدّلُ فرضيّتي.'}</div>
  <p><b>الاستنتاج:</b> الماءُ الدافئُ (نحو ٤٥°س) يحفّزُ نموَّ الخميرةِ وتكاثرَها، فتحلّلُ السكّرَ وتطلقُ غازَ ثاني أكسيدِ الكربونِ الذي يكوّنُ الفقاعاتِ والرغوة. أمّا البرودةُ فتُبطئُ نشاطَها.</p>
  <p><b>المتغيّرُ المستقلّ:</b> درجةُ حرارةِ الماء. <b>المتغيّرُ التابع:</b> نموُّ الخميرة.</p>
  <p class="more">🔎 <b>أستكشفُ أكثر:</b> هل الخميرةُ قادرةٌ على إنتاجِ غذائِها، أم أنّها تمتصُّ الموادَّ الغذائيةَ من الوسطِ الذي تعيشُ فيه؟ أكوّنُ فرضيّة، وأصمّمُ تجربةً لاختبارِها.</p>`;
  $('#sTip').style.display = 'none'; $('#sQ').innerHTML = '';
  $('#go').style.display = ''; $('#go').disabled = false; $('#go').textContent = '📓 دفترُ الملاحظات';
  $('#go').onclick = openNote;
  resize();
}
function openNote() {
  $('#noteBody').innerHTML = `<tr><th>فرضيّتي</th><td>أفضلُ نموٍّ للخميرةِ يكونُ في الماءِ ${note.hyp === 'warm' ? 'الدافئ' : note.hyp === 'cold' ? 'البارد' : '—'}</td></tr>` + note.rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('');
  $('#note').classList.add('on');
}

// ---------- التفاعل باللمس ----------
const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2(); let down = null;
function pickAt(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const t = stepTarget(); if (!t || busy || $('#go').style.display === 'none') return;
  const box = new THREE.Box3().setFromObject(t).expandByScalar(1.2);
  if (ray.intersectObject(t, true).length || ray.ray.intersectsBox(box)) doStep();
}
function bindUI() {
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) pickAt(e); down = null; });
  $('#go').onclick = () => doStep();
  document.querySelectorAll('[data-h]').forEach((b) => b.onclick = () => { document.querySelectorAll('[data-h]').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); note.hyp = b.dataset.h; $('#start').disabled = false; });
  $('#start').onclick = () => { ac(); $('#intro').classList.remove('on'); next(); };
  $('#bSound').onclick = () => { audio.on = !audio.on; $('#bSound').textContent = audio.on ? '🔊' : '🔇'; };
  $('#bQ').onclick = () => { quality.level = quality.level === 'high' ? 'medium' : 'high'; $('#bQ').textContent = quality.level === 'high' ? 'جودة عالية' : 'جودة متوسطة'; applyQuality(); resize(); };
  $('#bQ').textContent = quality.level === 'high' ? 'جودة عالية' : 'جودة متوسطة';
  $('#bNote').onclick = openNote;
  $('#bReset').onclick = () => location.reload();
  $('#bView').onclick = () => { if (camGoal) camTo([camGoal.pos.x, camGoal.pos.y, camGoal.pos.z], [camGoal.look.x, camGoal.look.y, camGoal.look.z], 900); };
  $('#noteX').onclick = () => $('#note').classList.remove('on');
  document.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { microSample = b.dataset.s; microSeen.add(microSample + '-' + microMag); syncMicroBtns(); updateMicroDone(); sfx('tap'); });
  document.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { microMag = +b.dataset.m; microSeen.add(microSample + '-' + microMag); syncMicroBtns(); updateMicroDone(); sfx('tap'); });
  $('#focus').oninput = (e) => { microFocus = e.target.value / 100; };
  $('#microClose').onclick = () => { cancelAnimationFrame(microRaf); $('#micro').classList.remove('on'); note.rows.push(['بالمجهر', 'عيّنة الدافئة: خلايا كثيرة جدًّا وكثيرٌ منها يتبرعم — عيّنة الباردة: خلايا قليلة']); microDone && microDone(); };
}

// ---------- حلقة الرسم ----------
const tmpV = new THREE.Vector3();
function updateSim(dt) {
  // فقاعات
  [W(), C()].forEach((b, i) => {
    if (!b) return;
    const rate = sim.bubbleRate[i]; b.bAcc = (b.bAcc || 0) + rate * dt;
    while (b.bAcc > 1) {
      b.bAcc--; const a = R(0, 6.283), r = Math.sqrt(Math.random()) * (b.rin - 0.4);
      const c = b.group.position;
      fx.bubbles.add({ pos: V3(c.x + Math.cos(a) * r, c.y + b.base + R(0.1, b.level() * 0.8), c.z + Math.sin(a) * r), s: R(0.03, 0.1), sp: R(1.2, 3), w: R(0, 6), b, step: (p, dt) => { p.pos.y += p.sp * dt; p.pos.x += Math.sin(T * 6 + p.w) * dt * 0.3; p.s *= 1 + dt * 0.15; return p.pos.y < p.b.surfaceY() - 0.03; } });
    }
    b.setFoam && b.setFoam(i ? sim.coldFoam : sim.warmFoam);
    b.setSed && b.setSed(i ? sim.coldSed : sim.warmSed);
  });
  // ذوبان حبيبات الخميرة عند التحريك
  fx.sugar.update(dt); fx.yeast.update(dt); fx.bubbles.update(dt);
  // قطرات التكاثف وذوبان الثلج
  const n = Math.floor(sim.drops * objs.drops.length); const dm = objs.dropMesh; const dd = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const d = objs.drops[i]; const g = Math.min(1, sim.drops * 2 - d.t * 0.8); dd.position.set(Math.cos(d.a) * 8.04, d.y, Math.sin(d.a) * 8.04); dd.scale.set(d.s * g, d.s * g * 1.15, d.s * g * 0.6); dd.lookAt(0, d.y, 0); dd.updateMatrix(); dm.setMatrixAt(i, dd.matrix); }
  dm.count = n; dm.instanceMatrix.needsUpdate = true;
  objs.ice.forEach((c) => c.scale.setScalar(1 - 0.22 * sim.melt));
  // بخار الدورق
  const jp = objs.jug.group.getWorldPosition(tmpV);
  fx.steam.forEach((s) => { s.userData.t = (s.userData.t + dt * 0.12) % 1; const t = s.userData.t; s.position.set(jp.x + Math.sin(t * 9 + s.id) * 1.2, jp.y + objs.jug.base + objs.jug.level() + t * 9, jp.z + Math.cos(t * 7 + s.id) * 1.0); s.scale.setScalar(2 + t * 5); s.material.opacity = 0.16 * Math.sin(t * Math.PI) * (objs.jug.ml > 60 ? 1 : 0); });
}

let hintEl;
function updateHint() {
  const t = stepTarget();
  if (!t || busy || $('#intro').classList.contains('on') || $('#go').style.display === 'none') { hintEl.classList.remove('on'); return; }
  const box = new THREE.Box3().setFromObject(t); const c = box.getCenter(tmpV); c.y = box.max.y + 1.2;
  c.project(camera);
  if (c.z > 1) { hintEl.classList.remove('on'); return; }
  const x = (c.x * 0.5 + 0.5) * innerWidth, y = (-c.y * 0.5 + 0.5) * innerHeight;
  hintEl.style.transform = `translate(${x}px, ${y}px)`; hintEl.querySelector('span').textContent = 'اضغطْ هنا: ' + steps[si].hint; hintEl.classList.add('on');
}

function loop() {
  const dt = Math.min(clock.getDelta(), FAST ? 0.4 : 0.05); T += dt;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const k = Math.min(1, (T - tw.t0) / tw.d); tw.fn(tw.e(k)); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
  updateSim(dt);
  blobs.forEach((b) => b.dynamic && placeBlob(b));
  controls.update();
  // عدسة مكبّرة
  if (sim.lens > 0.001) {
    objs.lens.material.opacity = sim.lens;
    const dp = objs.dish.position; const lc = objs.lensCam;
    const mp = objs.mag.getWorldPosition(new THREE.Vector3());
    const dir = mp.clone().sub(camera.position).normalize();
    const look = V3(dp.x + 0.3, 0.55, dp.z);
    lc.position.copy(look).addScaledVector(dir, -4.2); lc.lookAt(look); lc.up.set(0, 1, 0);
    objs.mag.visible = false; renderer.setRenderTarget(objs.lensRT); renderer.render(scene, lc); renderer.setRenderTarget(null); objs.mag.visible = true;
  } else objs.lens.material.opacity = 0;
  renderer.render(scene, camera);
  updateHint();
  requestAnimationFrame(loop);
}

// ---------- البدء ----------
async function boot() {
  try { await Promise.all(['800 40px Tajawal', '700 20px Tajawal', '500 20px Tajawal'].map((f) => document.fonts.load(f, 'دافئ بارد'))); } catch (e) { }
  initRenderer($('#stage'));
  buildScene(); applyQuality();
  hintEl = $('#hint');
  camera.position.set(0, 40, 82); controls.target.set(-3, 4, 0); camGoal = { pos: V3(0, 40, 82), look: V3(-3, 4, 0) };
  resize(); camera.position.copy(fitPos(camGoal.pos, camGoal.look));
  bindUI();
  loop();
  setTimeout(() => $('#loading').classList.add('off'), 300);
  window.__lab = { steps, objs, sim, doStep, next, get si() { return si; }, openMicro, camTo };
}
boot();
