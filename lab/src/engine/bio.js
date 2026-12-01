// ===== مخلوقاتٌ حيّةٌ مشتركة: حلزون، دودةُ أرض، نباتٌ مائيّ، عشب =====
import * as THREE from 'three';
import { canvasTex, noise, R, V3, shadowAll } from './core.js';
import { makeLeaf } from './props.js';

export function makeSnail(scale = 1) {
  const g = new THREE.Group(); const pts = []; for (let t = 0; t < 1; t += 0.02) { const a = t * Math.PI * 5.5, r = 0.15 + t * 1.2; pts.push(V3(Math.cos(a) * r, Math.sin(a) * r + 1.6, t * 0.5)); }
  const shT = canvasTex(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 8) { c.fillStyle = (x / 8) % 2 ? '#8a5a2a' : '#c48a4a'; c.fillRect(x, 0, 8, h); } noise(c, w, h, 1500, '#3a2010', 0.1, 0.3, 1, 2); });
  const sh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.62, 16), new THREE.MeshPhysicalMaterial({ map: shT, roughness: 0.35, clearcoat: 0.8 })); sh.scale.set(1, 1, 1.2); sh.rotation.y = Math.PI / 2; sh.position.x = -0.3; g.add(sh);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 3.2, 8, 16), new THREE.MeshPhysicalMaterial({ color: 0x9a8a6a, roughness: 0.3, clearcoat: 1 })); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.8); body.position.set(0.6, 0.45, 0); g.add(body);
  [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.4 })); t.position.set(2.3, 1.2, s * 0.25); t.rotation.z = -0.5; g.add(t); });
  g.scale.setScalar(scale); shadowAll(g); return g;
}

// دودةُ أرضٍ تزحف: head يتحرّك والجسمُ يتبعُه
export function makeWorm({ len = 9, r = 0.32, seg = 22 } = {}) {
  const wt = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#b8736a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 9) { c.fillStyle = 'rgba(90,40,40,.35)'; c.fillRect(x, 0, 2, h); } c.fillStyle = '#d99a8a'; c.fillRect(w * 0.22, 0, w * 0.07, h); });
  const mat = new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.25, clearcoat: 1 });
  const pts = Array.from({ length: seg }, (_, i) => V3(-i * len / seg, r, 0));
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.castShadow = true;
  const rebuild = () => { mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg * 3, r, 10); };
  const api = { mesh, pts, heading: 0, speed: 0,
    place(x, z, h = 0) { api.heading = h; pts.forEach((p, i) => p.set(x - Math.cos(h) * i * len / seg, r, z - Math.sin(h) * i * len / seg)); rebuild(); },
    step(dt, T, turnTo) { if (!api.speed) return; if (turnTo !== undefined) { let d = turnTo - api.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); api.heading += THREE.MathUtils.clamp(d, -dt * 1.2, dt * 1.2); }
      api.heading += Math.sin(T * 2.3) * dt * 0.6; const head = pts[0]; head.x += Math.cos(api.heading) * api.speed * dt; head.z += Math.sin(api.heading) * api.speed * dt;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const d = b.clone().sub(a); const L = len / seg * (1 + 0.12 * Math.sin(T * 6 - i * 0.6)); d.setLength(L); b.copy(a).add(d); b.y = r; }
      rebuild(); } };
  return api;
}

// نباتٌ مائيّ (إلوديا): ساقٌ وأوراقٌ صغيرةٌ في دوائر
export function makeWaterPlant(h = 10) {
  const g = new THREE.Group(); const curve = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(R(-0.6, 0.6), h * 0.35, R(-0.5, 0.5)), V3(R(-1, 1), h * 0.7, R(-0.8, 0.8)), V3(R(-1.4, 1.4), h, R(-1, 1))]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.07, 6), new THREE.MeshStandardMaterial({ color: 0x4f8a2a, roughness: 0.5 })));
  for (let k = 0; k < 18; k++) { const p = curve.getPoint(k / 18 + 0.03); for (let j = 0; j < 3; j++) { const lf = makeLeaf({ w: 0.35, l: 1.1, curl: 0.1, droop: 0.05, color: '#3f9a3a', vein: '#7fcf6a' }); lf.castShadow = false; lf.position.copy(p); lf.rotation.set(-0.9, j / 3 * Math.PI * 2 + k, 0); g.add(lf); } }
  return g;
}

// رقعةُ عشبٍ تنمو: grow(t) من 0 إلى 1
export function makeGrass(w = 10, d = 8, n = 260) {
  const blade = new THREE.PlaneGeometry(0.12, 1, 1, 4); blade.translate(0, 0.5, 0); const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y)); p.setZ(i, y * y * 0.25); }
  blade.computeVertexNormals();
  const m = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0x5aa83a, roughness: 0.6, side: THREE.DoubleSide }), n); m.castShadow = true;
  const items = Array.from({ length: n }, () => ({ x: R(-w / 2, w / 2), z: R(-d / 2, d / 2), h: R(1.5, 3.2), ry: R(0, 6.28), lag: R(0, 0.35) }));
  const o = new THREE.Object3D();
  m.userData.grow = (t) => { items.forEach((it, i) => { const k = THREE.MathUtils.clamp((t - it.lag) / (1 - it.lag), 0, 1); o.position.set(it.x, 0, it.z); o.rotation.y = it.ry; o.scale.set(1, Math.max(0.001, it.h * k), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
  m.userData.grow(0); return m;
}
