// ===== أدواتٌ مشتركةٌ لتجاربِ الصفوفِ الأولية =====
import * as THREE from 'three';
import { scene, canvasTex, noise, R, V3, shadowAll, glassMaterial } from './core.js';
import { makeLeaf, makePot, lumpGeo, makeCard } from './props.js';
import { sfx } from './ui.js';

// سؤالُ اختيارٍ بلا إجابةٍ صحيحة (رأي الطالب أو اختياره)
export function choose(prompt, opts) {
  return new Promise((res) => { const box = document.querySelector('#sQ'); document.querySelector('#go').style.display = 'none';
    box.innerHTML = `<div class="qp">${prompt}</div>` + opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('');
    box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { sfx('click'); box.innerHTML = ''; res(+b.dataset.i); }); });
}
export const emoji = (x, e, X, Y, sz) => { x.font = `${sz}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, X, Y); };
// بطاقةُ صورةٍ واسم
export function picCard(name, emo, { w = 6, h = 6.6, color = '#ffffff', font = 64 } = {}) { return makeCard({ w, h, t: 0.06, color, text: name, font, draw: (x, cw, ch) => emoji(x, emo, cw / 2, ch * 0.42, ch * 0.5) }); }

// نباتٌ في أصيص: grow(k) يضيفُ أوراقًا، wilt(k) يُذبلُه
export function makePlant({ r = 4, h = 6, leaves = 8, flower = false, roots = false, pot = true } = {}) {
  const g = new THREE.Group(); const p = pot ? makePot({ r, h }) : null; if (p) g.add(p);
  const plant = new THREE.Group(); plant.position.y = pot ? h * 0.86 : 0; g.add(plant);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 9, 10), new THREE.MeshStandardMaterial({ color: 0x4f7f2f, roughness: 0.5 })); stem.geometry.translate(0, 4.5, 0); plant.add(stem);
  const L = [];
  for (let i = 0; i < leaves + 4; i++) { const lf = makeLeaf({ w: 3, l: 4.4, curl: 0.25, droop: 0.15, color: '#3f8f3a', vein: '#9fd38a' }); const pv = new THREE.Group(); pv.position.y = 2 + Math.min(i, leaves + 3) * 0.75; pv.rotation.y = i * 2.4; pv.add(lf); lf.rotation.x = -0.9; plant.add(pv); L.push({ pv, lf }); if (i >= leaves) pv.scale.setScalar(0.001); }
  let fl = null; if (flower) { fl = new THREE.Group(); for (let k = 0; k < 6; k++) { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xf06292, roughness: 0.4, sheen: 1 })); pt.scale.set(1, 0.2, 0.5); const a = k / 6 * 6.28; pt.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65); pt.rotation.y = -a; fl.add(pt); } const c = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshStandardMaterial({ color: 0xf2c230 })); fl.add(c); fl.position.y = 9.1; plant.add(fl); }
  if (roots) { for (let i = 0; i < 12; i++) { const a = R(0, 6.28), rr = R(0.5, 2); const rt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(Math.cos(a) * rr * 0.5, -1.2, Math.sin(a) * rr * 0.5), V3(Math.cos(a) * rr, -2.6, Math.sin(a) * rr), V3(Math.cos(a + 0.5) * rr * 1.3, -3.6, Math.sin(a + 0.5) * rr * 1.3)]), 16, 0.07, 5), new THREE.MeshStandardMaterial({ color: 0xd9c49a, roughness: 0.9 })); plant.add(rt); } }
  g.userData = { plant, pot: p, leaves: L, flower: fl, n: leaves,
    grow(k) { L.forEach((o, i) => { if (i >= leaves) o.pv.scale.setScalar(Math.max(0.001, THREE.MathUtils.clamp(k * 4 - (i - leaves), 0, 1))); }); stem.scale.y = 1 + 0.25 * k; },
    wilt(k) { L.forEach((o, i) => { o.lf.rotation.x = -0.9 - k * (1.4 + (i % 3) * 0.15); o.lf.material.color.setRGB(1 + k * 1.2, 1 - k * 0.35, 1 - k * 0.8); }); plant.rotation.z = k * 0.18; if (fl) fl.rotation.x = k * 1.2; } };
  shadowAll(g); return g;
}
export function makeRock(s = 3, col = 0x8a8070) { const m = new THREE.Mesh(lumpGeo(s, 0.22, s * 7, 40), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9a9080'; c.fillRect(0, 0, w, h); noise(c, w, h, 6000, '#5a5048', 0.1, 0.4, 1, 3); noise(c, w, h, 3000, '#d0c8b8', 0.1, 0.3, 1, 2); }) })); m.scale.y = 0.7; m.castShadow = true; m.receiveShadow = true; return m; }
// سمكةٌ ذهبيّة
export function makeFish(col = 0xf08a24) {
  const g = new THREE.Group(); const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 1, iridescence: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); body.scale.set(1.6, 1, 0.55); g.add(body);
  const finM = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const ts = new THREE.Shape(); ts.moveTo(0, 0); ts.quadraticCurveTo(-1.2, 1.3, -1.8, 1.2); ts.quadraticCurveTo(-1.2, 0, -1.8, -1.2); ts.quadraticCurveTo(-1.2, -1.3, 0, 0);
  const tail = new THREE.Mesh(new THREE.ShapeGeometry(ts, 10), finM); tail.position.x = -1.4; g.add(tail); g.userData.tail = tail;
  const ds = new THREE.Shape(); ds.moveTo(-0.8, 0); ds.quadraticCurveTo(0, 1.1, 0.7, 0); const dor = new THREE.Mesh(new THREE.ShapeGeometry(ds, 8), finM); dor.position.y = 0.8; g.add(dor);
  [-1, 1].forEach((s) => { const pf = new THREE.Mesh(new THREE.CircleGeometry(0.45, 12, 0, Math.PI), finM); pf.position.set(0.3, -0.35, s * 0.5); pf.rotation.set(s * 0.6, 0, -1.6); g.add(pf);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.05 })); e.position.set(1.05, 0.25, s * 0.42); g.add(e);
    const gill = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 16, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: 0xa04a10 })); gill.position.set(0.6, 0, s * 0.5); gill.rotation.set(0, s > 0 ? 0 : Math.PI, Math.PI / 2 + 0.6); g.add(gill); });
  shadowAll(g); return g;
}
// وعاءٌ شفّافٌ عامّ (مخروطيّ)
export function makeBowl(r = 5, h = 5) { const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r * 0.8, 0], [r, h], [r - 0.2, h], [r * 0.78, 0.3], [0, 0.3]].map((p) => new THREE.Vector2(...p)), 48), glassMaterial()); m.renderOrder = 5; return m; }
