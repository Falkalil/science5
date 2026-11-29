// ===== المعمل الافتراضي — مشهد ثلاثي الأبعاد واقعي =====
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (() => { let a = 1234567; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
export const R = (a, b) => a + (b - a) * rnd();

// ---------- المحرّك ----------
export const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (matchMedia('(pointer:coarse)').matches && innerWidth < 1000);
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 600);
export let controls;

export function initRenderer(host) {
  host.appendChild(renderer.domElement);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.7;
  scene.background = new THREE.Color(0xd9dcd8);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 10; controls.maxDistance = 150;
  controls.maxPolarAngle = 1.48; controls.enablePan = true;
  controls.panSpeed = 0.6; controls.rotateSpeed = 0.6;
}

export const quality = { level: isMobile ? 'medium' : 'high' };
export function applyQuality() {
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(quality.level === 'high' ? Math.min(dpr, 2) : Math.min(dpr, 1.35));
  sun.shadow.mapSize.set(quality.level === 'high' ? 2048 : 1024, quality.level === 'high' ? 2048 : 1024);
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
}

// ---------- الإضاءة ----------
export const sun = new THREE.DirectionalLight(0xfff4e6, 2.9);
sun.position.set(-30, 80, 45);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 50, bottom: -40, near: 10, far: 220 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
scene.add(sun);
scene.add(new THREE.HemisphereLight(0xf3f6ff, 0x3a3530, 0.35));
const fill = new THREE.DirectionalLight(0xdfe9ff, 0.5); fill.position.set(50, 30, 60); scene.add(fill);

// ---------- خامات وقوامات ----------
export function canvasTex(w, h, draw, srgb = true, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
export function noise(ctx, w, h, n, col, a0, a1, s0 = 1, s1 = 2) {
  for (let i = 0; i < n; i++) { ctx.globalAlpha = R(a0, a1); ctx.fillStyle = col; const s = R(s0, s1); ctx.fillRect(R(0, w), R(0, h), s, s); }
  ctx.globalAlpha = 1;
}

// زجاج واقعي: شفافية تعتمد على زاوية النظر (فرينل) + انعكاسات
export function glassMaterial(tint = 0x000000, base = 0.05) {
  const m = new THREE.MeshPhysicalMaterial({
    color: tint, metalness: 0, roughness: 0.03, transparent: true, side: THREE.DoubleSide,
    depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4, specularIntensity: 1, ior: 1.5
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBase = { value: base };
    sh.fragmentShader = 'uniform float uBase;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      float fres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.2);
      float spec = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b);
      diffuseColor.a = clamp(uBase + fres * 0.75 + spec * 0.55, 0.0, 0.96);
      #include <opaque_fragment>`);
  };
  return m;
}
export function waterMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf2fbff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 5, ior: 1.33,
    attenuationColor: new THREE.Color(0xd8f0ff), attenuationDistance: 40, envMapIntensity: 1.3, specularIntensity: 1
  });
}
export const steel = new THREE.MeshStandardMaterial({ color: 0xd6d9dc, metalness: 1, roughness: 0.2 });
export const blackPlastic = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.45 });
export const whitePaint = new THREE.MeshPhysicalMaterial({ color: 0xf1f0ec, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 });
export const shadowAll = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

// ---------- الغرفة وطاولة المختبر ----------
export function buildRoom() {
  const top = canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#222629'; c.fillRect(0, 0, w, h);
    noise(c, w, h, 26000, '#596066', 0.05, 0.25); noise(c, w, h, 9000, '#111315', 0.1, 0.3);
  }, true, [3, 1.5]);
  const rough = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a5a5a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.globalAlpha = R(.04, .12); c.fillStyle = rnd() > .5 ? '#9a9a9a' : '#3a3a3a'; c.beginPath(); c.ellipse(R(0, w), R(0, h), R(20, 90), R(10, 50), R(0, 3), 0, 7); c.fill(); }
  }, false, [3, 1.5]);
  const benchMat = new THREE.MeshPhysicalMaterial({ map: top, roughnessMap: rough, roughness: 0.55, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.8 });
  const bench = new THREE.Mesh(new RoundedBoxGeometry(190, 4, 86, 3, 0.8), benchMat);
  bench.position.set(-5, -2, 2); bench.receiveShadow = true; scene.add(bench);
  // خزائن
  const cab = new THREE.MeshStandardMaterial({ color: 0xe4e1da, roughness: 0.6 });
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(186, 80, 76), cab); cabinet.position.set(-5, -44, 0); scene.add(cabinet);
  for (let i = 0; i < 6; i++) {
    const door = new THREE.Mesh(new RoundedBoxGeometry(29.5, 72, 1, 2, 0.4), cab);
    door.position.set(-95 + 15.5 + i * 31, -44, 38.6); door.receiveShadow = true; scene.add(door);
    const handle = new THREE.Mesh(new RoundedBoxGeometry(10, 1, 1.4, 2, 0.4), steel);
    handle.position.set(door.position.x, -12, 39.6); scene.add(handle);
  }
  // جدار البلاط
  const tiles = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#c2c3bd'; c.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const g = c.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
      const v = 238 + R(-5, 5) | 0; g.addColorStop(0, `rgb(${v},${v},${v - 3})`); g.addColorStop(1, `rgb(${v - 10},${v - 10},${v - 12})`);
      c.fillStyle = g; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    }
  }, true, [12, 8]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshPhysicalMaterial({ map: tiles, bumpMap: tiles, bumpScale: 0.6, roughness: 0.25, clearcoat: 0.6 }));
  wall.position.set(0, 60, -41); wall.receiveShadow = true; scene.add(wall);
  // رفّ وزجاجات
  const wood = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#8a6440'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.globalAlpha = R(.05, .2); c.strokeStyle = rnd() > .5 ? '#5e4129' : '#a37d55'; c.beginPath(); const y = R(0, h); c.moveTo(0, y); c.bezierCurveTo(w / 3, y + R(-6, 6), 2 * w / 3, y + R(-6, 6), w, y + R(-4, 4)); c.stroke(); } });
  const shelf = new THREE.Mesh(new RoundedBoxGeometry(120, 2, 14, 2, 0.5), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55 }));
  shelf.position.set(-10, 42, -33); shadowAll(shelf); scene.add(shelf);
  const amber = glassMaterial(0x2a1204, 0.35);
  const labelTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f7f3e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f6e'; c.fillRect(0, 0, w, 22); c.fillStyle = '#333'; c.font = 'bold 30px sans-serif'; c.fillText('NaCl', 20, 70); c.font = '18px sans-serif'; c.fillText('500 g', 20, 100); });
  [[-56, 7, 0], [-44, 6, 1], [-33, 8, 0], [-4, 6.5, 1], [8, 7.5, 0], [22, 6, 1], [34, 7, 0]].forEach(([x, hh, kind]) => {
    const g = new THREE.Group();
    const r = hh * 0.42;
    const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r, 0], [r, hh], [r * 0.45, hh + r * 0.6], [r * 0.4, hh + r * 0.9]].map(p => new THREE.Vector2(...p)), 40), kind ? amber : glassMaterial(0x000000, 0.08));
    g.add(body);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, hh * 0.6, 32), new THREE.MeshStandardMaterial({ color: kind ? 0x3a1c06 : [0xe9eef0, 0x7fb6d6, 0xd9c27a][Math.abs(x) % 3], roughness: kind ? 0.3 : 0.8 }));
    inner.position.y = hh * 0.31; g.add(inner);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.48, r * 0.48, r * 0.6, 24), blackPlastic); cap.position.y = hh + r * 1.05; g.add(cap);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, hh * 0.4, 32, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8 })); lab.position.y = hh * 0.45; g.add(lab);
    g.position.set(x, 43, -33 + R(-2, 2)); shadowAll(g); scene.add(g);
  });
}

// ---------- الأدوات ----------
function gradTex(maxMl, rin, h, base) {
  return canvasTex(1024, 1024, (c, w, hh) => {
    c.clearRect(0, 0, w, hh); c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff';
    const step = maxMl >= 500 ? 50 : 25; const area = Math.PI * rin * rin;
    for (let v = step; v <= maxMl; v += step) {
      const y = base + v / area; const py = (1 - y / h) * hh;
      const major = v % (step * 2) === 0;
      c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.42, py); c.lineTo(w * (major ? 0.62 : 0.54), py); c.stroke();
      if (major) { c.font = 'bold 54px sans-serif'; c.textAlign = 'left'; c.fillText(String(v), w * 0.64, py + 18); }
    }
    c.font = 'bold 50px sans-serif'; c.fillText(maxMl + ' ml', w * 0.42, hh * 0.08);
    c.font = '38px sans-serif'; c.fillText('PYREX®', w * 0.42, hh * 0.97);
  });
}
export class Beaker {
  constructor({ r = 3.5, h = 9.5, max = 250 } = {}) {
    this.r = r; this.h = h; this.wall = 0.16; this.rin = r - 0.16; this.base = 0.38;
    const g = this.group = new THREE.Group();
    const pts = [[0, 0], [r - 0.35, 0], [r - 0.08, 0.07], [r, 0.35], [r, h], [r + 0.15, h + 0.06], [r + 0.13, h + 0.18], [r - 0.03, h + 0.18], [this.rin, h], [this.rin, this.base + 0.3], [this.rin - 0.25, this.base], [0, this.base]];
    this.glass = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 80), glassMaterial());
    this.glass.renderOrder = 5; this.glass.castShadow = true; g.add(this.glass);
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.012, h, 48, 1, true, -0.55, 1.1), new THREE.MeshStandardMaterial({ map: gradTex(max, this.rin, h, this.base), transparent: true, roughness: 0.5, depthWrite: false }));
    gr.position.y = h / 2; gr.renderOrder = 6; g.add(gr);
    this.waterMat = waterMaterial();
    const lg = new THREE.CylinderGeometry(this.rin - 0.03, this.rin - 0.06, 1, 72, 1); lg.translate(0, 0.5, 0);
    this.liquid = new THREE.Mesh(lg, this.waterMat); this.liquid.position.y = this.base; this.liquid.visible = false; this.liquid.renderOrder = 3;
    g.add(this.liquid);
    this.ml = 0;
    shadowAll(this.glass);
  }
  level(ml = this.ml) { return ml / (Math.PI * this.rin * this.rin); }
  setMl(ml) { this.ml = Math.max(0, ml); const l = this.level(); this.liquid.visible = l > 0.02; this.liquid.scale.y = Math.max(l, 0.001); }
  surfaceY() { return this.group.position.y + this.base + this.level(); }
  world(v) { return this.group.localToWorld(v.clone()); }
}

export const objs = {};

export function lcdTex(bg, fg) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 112;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.write = (txt, sub = '') => {
    const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 112); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]);
    x.fillStyle = g; x.fillRect(0, 0, 256, 112);
    x.fillStyle = fg; x.font = 'bold 66px "Courier New", monospace'; x.textAlign = 'right'; x.fillText(txt, 236, 80);
    x.font = 'bold 26px sans-serif'; x.textAlign = 'left'; x.fillText(sub, 14, 34);
    t.needsUpdate = true;
  };
  return t;
}

export function makeMagnifier() {
  // ===== العدسة المكبّرة =====
  const mag = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.28, 20, 72), new THREE.MeshStandardMaterial({ color: 0x222326, metalness: 0.6, roughness: 0.3 })); mag.add(ring);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 6.5, 24), new THREE.MeshPhysicalMaterial({ color: 0x5b2e14, roughness: 0.35, clearcoat: 0.8 })); handle.position.y = -6.4; mag.add(handle);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 1.2, 20), steel); neck.position.y = -3.4; mag.add(neck);
  const lensRT = new THREE.WebGLRenderTarget(512, 512, { samples: 4 }); lensRT.texture.colorSpace = THREE.SRGBColorSpace;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(2.85, 64), new THREE.MeshBasicMaterial({ map: lensRT.texture, transparent: true, opacity: 0 }));
  lens.position.z = 0.02; mag.add(lens);
  const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(6, 48, 16, 0, Math.PI * 2, 0, 0.5), glassMaterial(0x000000, 0.02)); lensGlass.rotation.x = Math.PI / 2; lensGlass.position.z = -5.25; lensGlass.scale.set(1, 1, 1); mag.add(lensGlass);
  shadowAll(mag); lens.castShadow = false; scene.add(mag);
  return { group: mag, lens, rt: lensRT, cam: new THREE.PerspectiveCamera(22, 1, 0.1, 50) };
}
export function makeDropper() {
  // ===== القطّارة =====
  const drop = new THREE.Group();
  const dt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 7, 16), glassMaterial(0x000000, 0.2)); dt.position.y = 3.5; drop.add(dt);
  const db = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.6, 6, 16), new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: 0.55 })); db.position.y = 7.9; drop.add(db);
  const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 1, 12), new THREE.MeshPhysicalMaterial({ color: 0xe3cfa0, roughness: .3, transmission: .5, thickness: .2 })); dl.position.y = 0.9; dl.visible = false; drop.add(dl);
  drop.rotation.order = 'YXZ'; shadowAll(drop); scene.add(drop);
  return { group: drop, liquid: dl };
}
export function makeMicroscope() {
  // ===== المجهر المركّب =====
  const mic = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(11, 2.2, 14, 4, 0.8), whitePaint); base.position.y = 1.1; mic.add(base);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d0, emissiveIntensity: 1.5 })); lamp.position.set(0, 2.3, 1.5); mic.add(lamp);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 2, -5), V3(0, 8, -5.6), V3(0, 15, -4.6), V3(0, 19, -2.2)]), 32, 1.3, 24), whitePaint); mic.add(arm);
  const stage = new THREE.Mesh(new RoundedBoxGeometry(8.5, 0.6, 8.5, 2, 0.2), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 })); stage.position.set(0, 9, 1.2); mic.add(stage);
  const clipM = steel; [-2.4, 2.4].forEach(x => { const cl = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.15, 3.4, 1, .05), clipM); cl.position.set(x, 9.36, 1.8); mic.add(cl); });
  const slide = new THREE.Mesh(new RoundedBoxGeometry(6.5, 0.12, 2.3, 1, 0.04), glassMaterial(0x000000, 0.3)); slide.position.set(0, 9.37, 1.2); slide.visible = false; mic.add(slide);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 4.5, 32), whitePaint); head.position.set(0, 19.5, 0.6); head.rotation.x = -0.12; mic.add(head);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 6, 32), blackPlastic); tube.position.set(0, 23.5, 2.2); tube.rotation.x = 0.55; mic.add(tube);
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.6, 32), new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.7 })); eye.position.set(0, 26.4, 4.1); eye.rotation.x = 0.55; mic.add(eye);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, 1, 40), steel); nose.position.set(0, 16.9, 1.1); mic.add(nose);
  [[0, 1.15, '#d23b2f'], [2.094, 1.15, '#e8c33a'], [4.188, 1.15, '#2f6fd2']].forEach(([a, r, col], i) => {
    const o = new THREE.Group(); const obj = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 3 + i * 0.7, 24), steel); o.add(obj);
    const ringC = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.25, 24), new THREE.MeshStandardMaterial({ color: col, roughness: .4 })); ringC.position.y = 0.5; o.add(ringC);
    o.position.set(Math.cos(a) * r, 15.2 - i * 0.35, 1.1 + Math.sin(a) * r); o.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); mic.add(o);
  });
  [-1, 1].forEach(s => { const k = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.9, 32), blackPlastic); k.rotation.z = Math.PI / 2; k.position.set(s * 1.8, 6.5, -5); mic.add(k); const k2 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.8, 24), blackPlastic); k2.rotation.z = Math.PI / 2; k2.position.set(s * 2.6, 6.5, -5); mic.add(k2); });
  shadowAll(mic); scene.add(mic);
  return { group: mic, slide, lamp };
}
const dummy = new THREE.Object3D();
export class Particles {
  constructor(geo, mat, max, shadow = false) {
    this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.count = 0; this.mesh.frustumCulled = false;
    this.mesh.castShadow = shadow; this.items = []; this.max = max; scene.add(this.mesh);
  }
  add(p) { if (this.items.length < this.max) { p.q = p.q || new THREE.Quaternion().setFromEuler(new THREE.Euler(R(0, 3), R(0, 3), R(0, 3))); this.items.push(p); } }
  update(dt) {
    let n = 0;
    this.items = this.items.filter(p => p.step(p, dt) !== false);
    for (const p of this.items) { dummy.position.copy(p.pos); dummy.quaternion.copy(p.q); dummy.scale.setScalar(Math.max(p.s, 1e-4)); if (p.sv) dummy.scale.set(p.s * p.sv.x, p.s * p.sv.y, p.s * p.sv.z); dummy.updateMatrix(); this.mesh.setMatrixAt(n++, dummy.matrix); }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
}

const blobTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.55, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
export const blobs = [];
export function blob(obj, r, op = 0.55, dynamic = true, off = [0, 0]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: op }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; scene.add(m);
  const b = { m, obj, op, dynamic, off, y0: null }; blobs.push(b); placeBlob(b); return b;
}
const _bp = new THREE.Vector3();
export function placeBlob(b) {
  b.obj.getWorldPosition(_bp); if (b.y0 === null) b.y0 = _bp.y;
  const lift = Math.max(0, _bp.y - b.y0);
  b.m.position.set(_bp.x + b.off[0], (_bp.y > 0.3 && _bp.y < 1 ? _bp.y : 0) + 0.025, _bp.z + b.off[1]);
  b.m.material.opacity = b.op * Math.max(0, 1 - lift / 10); b.m.scale.setScalar(1 + lift * 0.04);
}
export { RoundedBoxGeometry };
