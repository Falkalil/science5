// ===== أدوات مشتركة واقعية تُعاد في التجارب =====
import * as THREE from 'three';
import { scene, canvasTex, noise, R, V3, shadowAll, steel, glassMaterial, RoundedBoxGeometry } from './core.js';

// قوام ورق مقوّى
export const cardboardTex = () => canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c9a26b'; c.fillRect(0, 0, w, h); noise(c, w, h, 9000, '#8a6a3e', 0.08, 0.25, 1, 3); noise(c, w, h, 4000, '#e6c690', 0.08, 0.2, 1, 2); });
export const paperTex = (col = '#fbfaf6') => canvasTex(256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); noise(c, w, h, 2500, '#d9d4c4', 0.05, 0.15, 1, 2); });

// بطاقة مكتوب عليها (ورق مقوّى أو بطاقة فهرسة) — draw(ctx,w,h) اختياري
export function makeCard({ w = 5, h = 3.2, t = 0.08, text = '', color = '#fffdf7', ink = '#1c2b3a', hole = false, draw, font = 64 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const paint = (txt = text, fn = draw) => {
    const x = cv.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, cv.width, cv.height);
    noise(x, cv.width, cv.height, 1500, '#000', 0.02, 0.05, 1, 2);
    x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 4; x.strokeRect(2, 2, cv.width - 4, cv.height - 4);
    if (fn) fn(x, cv.width, cv.height);
    if (txt) { x.fillStyle = ink; x.font = `800 ${font}px Tajawal`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cv.width / 2, cv.height * (fn ? 0.84 : 0.55)); }
    if (hole) { x.fillStyle = '#333'; x.beginPath(); x.arc(cv.width / 2, cv.height * 0.1, 12, 0, 7); x.fill(); }
    tex.needsUpdate = true;
  };
  paint();
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, t, 1, 0.03), [
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color, roughness: 0.85 })]);
  m.castShadow = true; m.receiveShadow = true; m.userData.paint = paint; return m;
}

// مقصّ
export function makeScissors(col = 0xd23a2a) {
  const g = new THREE.Group(); const hm = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.6 });
  [-1, 1].forEach((s) => {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 5.2), steel); blade.geometry.translate(0, 0, -2.6); blade.rotation.y = s * 0.12; blade.position.y = s > 0 ? 0.05 : 0; g.add(blade);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.22, 12, 32), hm); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1.35, 1); ring.position.set(s * 0.75, 0.05, 1.4); g.add(ring);
  });
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12), steel); pin.position.y = 0.05; g.add(pin);
  shadowAll(g); return g;
}

// بكرة شريط لاصق شفاف
export function makeTape() {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.45, 16, 40), new THREE.MeshPhysicalMaterial({ color: 0xf3f0e4, roughness: 0.2, transmission: 0.4, thickness: 0.5, clearcoat: 1 }));
  roll.rotation.x = Math.PI / 2; roll.scale.z = 1.8; roll.position.y = 0.8; g.add(roll);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.5, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9a26b, roughness: 0.9, side: THREE.DoubleSide })); core.position.y = 0.8; g.add(core);
  shadowAll(g); return g;
}

// قلم رصاص / قلم تلوين
export function makePencil(col = 0xf2c230, len = 9) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, len, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })); g.add(body);
  const wood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6), new THREE.MeshStandardMaterial({ color: 0xe3c08d, roughness: 0.8 })); wood.position.y = -len / 2 - 0.45; wood.rotation.x = Math.PI; g.add(wood);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 6), new THREE.MeshStandardMaterial({ color: col === 0xf2c230 ? 0x333333 : col, roughness: 0.5 })); tip.position.y = -len / 2 - 0.85; tip.rotation.x = Math.PI; g.add(tip);
  const er = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0xe88a9a, roughness: 0.7 })); er.position.y = len / 2 + 0.3; if (col === 0xf2c230) g.add(er);
  shadowAll(g); return g;
}

// قارورة بلاستيكية شفافة (لتران)
export function makeBottle({ r = 5, h = 30, cap = 0x2b7bd6 } = {}) {
  const g = new THREE.Group();
  const pts = [[0, 0], [r * 0.7, 0], [r, 1.2], [r, h * 0.62], [r * 0.95, h * 0.7], [r * 0.4, h * 0.88], [r * 0.32, h * 0.92], [r * 0.32, h]].map((p) => new THREE.Vector2(...p));
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), glassMaterial(0x0a1a24, 0.07)); b.renderOrder = 5; g.add(b);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.22, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x3aa0d8, roughness: 0.5, side: THREE.DoubleSide })); label.position.y = h * 0.35; g.add(label);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.36, r * 0.36, 1.2, 24), new THREE.MeshStandardMaterial({ color: cap, roughness: 0.4 })); c.position.y = h + 0.5; g.add(c);
  shadowAll(g); return g;
}

// ورقة كبيرة/لوحة يُرسم عليها لاحقًا (draw يُستدعى بـ ctx)
export function makeSheet(w, h, draw, { px = 1024, color = '#fbfaf6' } = {}) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  m.receiveShadow = true;
  m.userData.redraw = (fn = draw) => { const x = cv.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, cv.width, cv.height); noise(x, cv.width, cv.height, 3000, '#cfc9b8', 0.04, 0.12, 1, 2); fn && fn(x, cv.width, cv.height); tex.needsUpdate = true; };
  m.userData.redraw(); return m;
}

// خيط بين نقطتين (يُحدَّث)
export function makeString(col = 0xf4efe2) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }));
  m.userData.set = (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };
  scene.add(m); return m;
}

// ورقة نبات حقيقية الشكل: محيطٌ وعروقٌ وانحناء
export function leafTex(base = '#3f8f3a', vein = '#9fd38a', tint) {
  return canvasTex(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, base); g.addColorStop(0.5, tint || base); g.addColorStop(1, base); c.fillStyle = g; c.fillRect(0, 0, w, h);
    noise(c, w, h, 3000, '#000', 0.03, 0.08, 1, 3); c.strokeStyle = vein; c.lineCap = 'round';
    c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2, h); c.lineTo(w / 2, 10); c.stroke();
    c.lineWidth = 3; for (let i = 1; i < 9; i++) { const y = h - i * h / 9.5; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + s * w * 0.25, y - 30, w / 2 + s * w * 0.46, y - 70); c.stroke(); }); }
  });
}
export function makeLeaf({ w = 3, l = 6, curl = 0.25, droop = 0.2, color = '#3f8f3a', vein = '#9fd38a', serrate = 0 } = {}) {
  const sh = new THREE.Shape(); const N = 24;
  sh.moveTo(0, 0);
  for (let i = 1; i <= N; i++) { const t = i / N; const x = Math.sin(Math.PI * t) * (w / 2) * (1 - 0.25 * t) * (1 + (serrate && i % 2 ? serrate : 0)); sh.lineTo(x, t * l); }
  for (let i = N - 1; i >= 0; i--) { const t = i / N; const x = -Math.sin(Math.PI * t) * (w / 2) * (1 - 0.25 * t) * (1 + (serrate && i % 2 ? serrate : 0)); sh.lineTo(x, t * l); }
  const g = new THREE.ShapeGeometry(sh, 6); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x / w + 0.5, y / l); p.setZ(i, -curl * (x * x) / (w * 0.5) - droop * (y / l) * (y / l) * l * 0.5); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: leafTex(color, vein), roughness: 0.55, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; return m;
}
// أصيص فخّاري بتربة
export function makePot({ r = 4, h = 6, soil = true } = {}) {
  const g = new THREE.Group();
  const pts = [[0, 0], [r * 0.72, 0], [r * 0.95, h * 0.85], [r * 1.08, h * 0.88], [r * 1.08, h], [r * 0.98, h], [r * 0.9, h * 0.9], [r * 0.68, h * 0.12], [0, h * 0.12]].map((p) => new THREE.Vector2(...p));
  const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: 0xb8643c, roughness: 0.85, map: canvasTex(256, 256, (c, w, hh) => { c.fillStyle = '#b8643c'; c.fillRect(0, 0, w, hh); noise(c, w, hh, 3000, '#7a3a1c', 0.05, 0.15, 1, 3); noise(c, w, hh, 2000, '#d9895e', 0.05, 0.12, 1, 2); }) }));
  g.add(pot);
  if (soil) { const s = new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 40), new THREE.MeshStandardMaterial({ roughness: 1, map: soilTex() })); s.rotation.x = -Math.PI / 2; s.position.y = h * 0.86; g.add(s); g.userData.soil = s; }
  shadowAll(g); return g;
}
export const soilTex = (base = '#4a3322') => canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { const r = R(1, 5); c.fillStyle = `rgba(${R(30, 110) | 0},${R(20, 70) | 0},${R(10, 40) | 0},${R(0.4, 0.9)})`; c.beginPath(); c.arc(R(0, w), R(0, h), r, 0, 7); c.fill(); } noise(c, w, h, 4000, '#c9b08a', 0.1, 0.3, 1, 2); });
// مسطرة مدرّجة (سم)
export function makeRuler(len = 30) {
  const tex = canvasTex(2048, 128, (c, w, h) => { c.fillStyle = '#f4e9b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center';
    for (let mm = 0; mm <= len * 10; mm++) { const x = 20 + mm / (len * 10) * (w - 40); const L = mm % 10 === 0 ? 54 : mm % 5 === 0 ? 38 : 22; c.fillRect(x - 1.5, 0, 3, L); if (mm % 10 === 0) c.fillText(String(mm / 10), x, 96); } });
  const m = new THREE.Mesh(new THREE.BoxGeometry(len + 1.3, 0.25, 3), [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }) : new THREE.MeshStandardMaterial({ color: 0xe8dca6, roughness: 0.4 })));
  m.castShadow = true; m.receiveShadow = true; return m;
}
// جسمٌ عضويّ ناعم بإزاحة ضوضائية (حجر، فطر، كتل)
export function lumpGeo(r = 1, amp = 0.15, seed = 1, seg = 32) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 - seed) * Math.sin(v.z * 3.7 + seed * 2) + 0.5 * Math.sin(v.x * 7 + v.z * 5 + seed); v.multiplyScalar(1 + amp * n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
