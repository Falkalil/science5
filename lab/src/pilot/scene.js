// ===== المعمل الافتراضي — مشهد ثلاثي الأبعاد واقعي =====
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (() => { let a = 1234567; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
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
function canvasTex(w, h, draw, srgb = true, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function noise(ctx, w, h, n, col, a0, a1, s0 = 1, s1 = 2) {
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
const steel = new THREE.MeshStandardMaterial({ color: 0xd6d9dc, metalness: 1, roughness: 0.2 });
const blackPlastic = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.45 });
const whitePaint = new THREE.MeshPhysicalMaterial({ color: 0xf1f0ec, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 });
const shadowAll = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

// ---------- الغرفة وطاولة المختبر ----------
function buildRoom() {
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

function lcdTex(bg, fg) {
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

function buildTools() {
  // ===== الكأسان =====
  objs.warm = new Beaker(); objs.warm.group.position.set(-3, 0, 5); scene.add(objs.warm.group);
  objs.cold = new Beaker(); objs.cold.group.position.set(5.5, 0, 5); scene.add(objs.cold.group);
  objs.warm.group.rotation.y = 0.1; objs.cold.group.rotation.y = -0.1;
  // ===== دورق الماء الدافئ =====
  const jug = new Beaker({ r: 4.6, h: 13, max: 600 });
  const pivot = new THREE.Group(); pivot.add(jug.group); jug.group.position.set(-4.6, -13.2, 0);
  pivot.position.set(31 + 4.6, 13.2, -3); scene.add(pivot);
  jug.setMl(300); objs.jug = jug; objs.jugPivot = pivot;
  jug.waterMat.attenuationColor.set(0xe3f2ff);
  // بخار خفيف فوق الدورق
  // ===== مقياس الحرارة الرقمي =====
  const th = new THREE.Group();
  const tb = new THREE.Mesh(new RoundedBoxGeometry(2.4, 6.4, 1.2, 4, 0.45), new THREE.MeshPhysicalMaterial({ color: 0xf4f4f1, roughness: 0.3, clearcoat: 0.7 }));
  tb.position.y = 3.2; th.add(tb);
  const band = new THREE.Mesh(new RoundedBoxGeometry(2.45, 1.2, 1.25, 3, 0.4), new THREE.MeshStandardMaterial({ color: 0x0f7f8a, roughness: 0.5 })); band.position.y = 0.6; th.add(band);
  const tTex = lcdTex(['#c9d3b6', '#aab792'], '#1b2316'); tTex.write('24.0', '°C');
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.85), new THREE.MeshStandardMaterial({ map: tTex, roughness: 0.25, emissive: 0x222a1a, emissiveMap: tTex, emissiveIntensity: 0.35 }));
  scr.position.set(0, 4.6, 0.61); th.add(scr);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 24), new THREE.MeshStandardMaterial({ color: 0xd94a3a, roughness: 0.4 })); btn.rotation.x = Math.PI / 2; btn.position.set(0, 2.9, 0.62); th.add(btn);
  const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 12, 20), steel); probe.position.y = -6; th.add(probe);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 20), steel); tip.rotation.x = Math.PI; tip.position.y = -12.25; th.add(tip);
  th.position.set(38, 0.62, 11); th.rotation.set(-Math.PI / 2, 0, 0.5); shadowAll(th); scene.add(th);
  objs.thermo = th; objs.thermoTex = tTex;
  // ===== الميزان الرقمي =====
  const sc = new THREE.Group();
  const sb = new THREE.Mesh(new RoundedBoxGeometry(10, 2.4, 11, 4, 0.6), new THREE.MeshPhysicalMaterial({ color: 0x2d3034, roughness: 0.35, clearcoat: 0.6 })); sb.position.y = 1.2; sc.add(sb);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.3, 64), steel); plate.position.set(0, 2.55, -1); sc.add(plate);
  const sTex = lcdTex(['#123a52', '#0b2738'], '#8fe3ff'); sTex.write('0.0', 'g');
  const sscr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), new THREE.MeshStandardMaterial({ map: sTex, emissive: 0xffffff, emissiveMap: sTex, emissiveIntensity: 0.6 }));
  sscr.rotation.x = -0.9; sscr.position.set(0, 2.25, 4.4); sc.add(sscr);
  [-2.6, 2.6].forEach(x => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 20), new THREE.MeshStandardMaterial({ color: 0x888c90, metalness: .5, roughness: .3 })); b.rotation.x = -0.9 + Math.PI / 2; b.position.set(x, 2.25, 4.45); sc.add(b); });
  sc.position.set(-15, 0, -3); shadowAll(sc); scene.add(sc);
  objs.scaleTex = sTex; objs.scale = sc;
  // طبق وزن + سكّر
  const boat = new THREE.Group();
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, side: THREE.DoubleSide });
  const bwall = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.8, 0.7, 4, 1, true), bm); bwall.rotation.y = Math.PI / 4; bwall.position.y = 0.35; boat.add(bwall);
  const bbot = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), bm); bbot.rotation.x = -Math.PI / 2; bbot.position.y = 0.02; boat.add(bbot);
  const sugarMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transmission: 0.3, thickness: 0.1, envMapIntensity: 2 });
  const sugar = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), sugarMat, 700);
  const d = new THREE.Object3D();
  for (let i = 0; i < 700; i++) { const a = R(0, 6.283), rr = Math.sqrt(rnd()) * 1.15; const hh = 0.55 * (1 - rr / 1.2); d.position.set(Math.cos(a) * rr, 0.08 + R(0, hh), Math.sin(a) * rr); d.rotation.set(R(0, 3), R(0, 3), R(0, 3)); d.updateMatrix(); sugar.setMatrixAt(i, d.matrix); }
  sugar.visible = false; boat.add(sugar);
  boat.position.set(-15, 2.72, -4); shadowAll(boat); scene.add(boat);
  objs.boat = boat; objs.sugarPile = sugar; objs.sugarMat = sugarMat;
  // علبة السكّر
  const jar = new THREE.Group();
  const jg = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [3, 0], [3.1, 0.3], [3.1, 8], [2.6, 8.4], [2.6, 9]].map(p => new THREE.Vector2(...p)), 48), glassMaterial()); jar.add(jg);
  const sfill = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 2.95, 5.5, 48), new THREE.MeshStandardMaterial({ color: 0xf8f8f6, roughness: 0.95, bumpMap: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#888'; c.fillRect(0, 0, w, h); noise(c, w, h, 9000, '#fff', .3, .9, 1, 2); noise(c, w, h, 5000, '#000', .2, .6, 1, 2); }, false), bumpScale: 2 }));
  sfill.position.y = 3.0; jar.add(sfill);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.9, 48), new THREE.MeshStandardMaterial({ color: 0x1f6f9a, roughness: 0.4 })); lid.position.y = 9.4; jar.add(lid);
  jar.position.set(-24, 0, -9); shadowAll(jar); jg.castShadow = false; scene.add(jar);
  // ===== الخميرة في طبق بتري =====
  const dish = new THREE.Group();
  const dg = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [4.5, 0], [4.5, 1], [4.38, 1], [4.38, 0.12], [0, 0.12]].map(p => new THREE.Vector2(...p)), 72), glassMaterial());
  dish.add(dg);
  const yeastMat = new THREE.MeshStandardMaterial({ color: 0xc19657, roughness: 0.75 });
  const gran = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.045, 0.09, 3, 8), yeastMat, 2600);
  for (let i = 0; i < 2600; i++) { const a = R(0, 6.283), rr = Math.pow(rnd(), 0.7) * 3.3; d.position.set(Math.cos(a) * rr + 0.3, 0.17 + R(0, 0.75 * (1 - rr / 3.4)), Math.sin(a) * rr); d.rotation.set(R(0, 3), R(0, 3), R(0, 3)); d.scale.setScalar(R(0.7, 1.3)); d.updateMatrix(); gran.setMatrixAt(i, d.matrix); }
  gran.castShadow = true; gran.receiveShadow = true; dish.add(gran);
  dish.position.set(-27, 0, 6); scene.add(dish); objs.dish = dish;
  // كيس الخميرة
  const pack = new THREE.Mesh(new RoundedBoxGeometry(5, 0.5, 6.5, 2, 0.2), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(256, 330, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c8371f'); g.addColorStop(1, '#8d2010'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.font = 'bold 54px Tajawal'; c.fillText('خميرة', w / 2, 120); c.font = 'bold 40px Tajawal'; c.fillText('فورية جافة', w / 2, 175); c.font = '28px Tajawal'; c.fillText('١١ جم', w / 2, 290); }) }));
  pack.position.set(-35, 0.25, 0); pack.rotation.y = 0.35; shadowAll(pack); scene.add(pack); objs.pack = pack;
  // ملعقة
  const spoon = new THREE.Group();
  const sh = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.12, 9, 2, 0.05), steel); sh.position.z = 5; spoon.add(sh);
  const bowlG = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); bowlG.scale(0.85, 0.45, 1.15);
  const sbowl = new THREE.Mesh(bowlG, new THREE.MeshStandardMaterial({ color: 0xd6d9dc, metalness: 1, roughness: 0.18, side: THREE.DoubleSide })); sbowl.position.y = 0.42; spoon.add(sbowl);
  const heap = new THREE.InstancedMesh(gran.geometry, yeastMat, 220);
  for (let i = 0; i < 220; i++) { const a = R(0, 6.283), rr = Math.sqrt(rnd()) * 0.75; d.position.set(Math.cos(a) * rr * 0.9, 0.12 + R(0, 0.35 * (1 - rr)), Math.sin(a) * rr * 1.2); d.rotation.set(R(0, 3), R(0, 3), R(0, 3)); d.scale.setScalar(1); d.updateMatrix(); heap.setMatrixAt(i, d.matrix); }
  heap.visible = false; spoon.add(heap);
  spoon.position.set(-20, 0.1, 12); spoon.rotation.y = 0.9; shadowAll(spoon); scene.add(spoon);
  objs.spoon = spoon; objs.spoonHeap = heap; objs.yeastMat = yeastMat; objs.granGeo = gran.geometry;
  // ===== العدسة المكبّرة =====
  const mag = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.28, 20, 72), new THREE.MeshStandardMaterial({ color: 0x222326, metalness: 0.6, roughness: 0.3 })); mag.add(ring);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 6.5, 24), new THREE.MeshPhysicalMaterial({ color: 0x5b2e14, roughness: 0.35, clearcoat: 0.8 })); handle.position.y = -6.4; mag.add(handle);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 1.2, 20), steel); neck.position.y = -3.4; mag.add(neck);
  const lensRT = new THREE.WebGLRenderTarget(512, 512, { samples: 4 }); lensRT.texture.colorSpace = THREE.SRGBColorSpace;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(2.85, 64), new THREE.MeshBasicMaterial({ map: lensRT.texture, transparent: true, opacity: 0 }));
  lens.position.z = 0.02; mag.add(lens);
  const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(6, 48, 16, 0, Math.PI * 2, 0, 0.5), glassMaterial(0x000000, 0.02)); lensGlass.rotation.x = Math.PI / 2; lensGlass.position.z = -5.25; lensGlass.scale.set(1, 1, 1); mag.add(lensGlass);
  mag.position.set(-33, 0.75, 14); mag.rotation.set(-Math.PI / 2, 0, -0.6); shadowAll(mag); lens.castShadow = false; scene.add(mag);
  objs.mag = mag; objs.lens = lens; objs.lensRT = lensRT;
  objs.lensCam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  // ===== ساق التحريك الزجاجية =====
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 17, 20), glassMaterial(0x000000, 0.25));
  rod.geometry.translate(0, 8.5, 0); rod.rotation.set(0, 0, Math.PI / 2); rod.position.set(-6.5, 0.24, 15.5); rod.renderOrder = 7; rod.castShadow = true; scene.add(rod);
  objs.rod = rod;
  // ===== شريط لاصق وقلم =====
  const tape = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.75, 16, 48), new THREE.MeshStandardMaterial({ color: 0xe8dcb5, roughness: 0.85 })); tr.rotation.x = Math.PI / 2; tr.scale.z = 1.6; tr.position.y = 1.15; tape.add(tr);
  tape.position.set(13, 0, 15); shadowAll(tape); scene.add(tape);
  const marker = new THREE.Group();
  const mb = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 9, 24), new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 })); marker.add(mb);
  const mc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 3, 24), new THREE.MeshStandardMaterial({ color: 0x1745a8, roughness: 0.35 })); mc.position.y = 5.5; marker.add(mc);
  const mt = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 20), new THREE.MeshStandardMaterial({ color: 0x1745a8, roughness: 0.5 })); mt.rotation.x = Math.PI; mt.position.y = -5.1; marker.add(mt);
  marker.position.set(18, 0.6, 14); marker.rotation.set(0, 0, Math.PI / 2); marker.rotation.order = 'YXZ'; shadowAll(marker); scene.add(marker);
  objs.marker = marker;
  // ===== وعاء ماء الثلج =====
  const bowl = new THREE.Group();
  const bg = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [7.7, 0], [8, 0.3], [8, 7], [8.15, 7.1], [7.85, 7.1], [7.85, 0.45], [0, 0.45]].map(p => new THREE.Vector2(...p)), 96), glassMaterial());
  bg.renderOrder = 5; bowl.add(bg);
  const bwMat = glassMaterial(0x5d8597, 0.16); bwMat.roughness = 0.02;
  const bwDisc = new THREE.Mesh(new THREE.CylinderGeometry(7.82, 7.82, 4, 96), bwMat); bwDisc.position.y = 0.45 + 2; bowl.add(bwDisc);
  const bwRing = new THREE.Mesh(new THREE.LatheGeometry([[3.62, 0], [7.82, 0], [7.82, 4.5], [3.62, 4.5], [3.62, 0]].map(p => new THREE.Vector2(...p)), 96), bwMat); bwRing.position.y = 0.45; bwRing.visible = false; bowl.add(bwRing);
  const iceMat = glassMaterial(0xb9d6e4, 0.32); Object.assign(iceMat, { roughness: 0.14, bumpMap: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; for (let i = 0; i < 30; i++) { c.globalAlpha = R(.1, .5); c.lineWidth = R(.5, 2); c.beginPath(); c.moveTo(R(0, w), R(0, h)); c.lineTo(R(0, w), R(0, h)); c.stroke(); } }, false), bumpScale: 0.4 });
  objs.ice = [];
  for (let i = 0; i < 9; i++) {
    const s = R(1.7, 2.2);
    const cube = new THREE.Mesh(new RoundedBoxGeometry(s, s * R(.85, 1), s, 3, 0.35), iceMat);
    const a = i / 9 * 6.283 + R(-.2, .2), rr = R(5.2, 6.0);
    cube.position.set(Math.cos(a) * rr, 4.0 + R(-0.4, 0.3), Math.sin(a) * rr); cube.rotation.set(R(-.4, .4), R(0, 3), R(-.4, .4));
    cube.userData.base = cube.position.clone(); cube.castShadow = true; bowl.add(cube); objs.ice.push(cube);
  }
  bowl.position.set(16, 0, 4); scene.add(bowl);
  objs.bowl = bowl; objs.bwDisc = bwDisc; objs.bwRing = bwRing;
  // قطرات تكاثف
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: 0.15, ior: 1.33, envMapIntensity: 2 });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), dropMat, 900);
  objs.drops = []; for (let i = 0; i < 900; i++) { const a = R(-1.6, 1.6) + Math.PI * (i % 3 === 0 ? 1 : 0); const y = R(0.7, 6.6); objs.drops.push({ a, y, s: R(0.03, 0.11), t: R(0, 1) }); }
  drops.count = 0; bowl.add(drops); objs.dropMesh = drops;
  // ===== المؤقّت =====
  const timer = new THREE.Group();
  const tmb = new THREE.Mesh(new RoundedBoxGeometry(6.5, 5, 2.4, 4, 0.8), new THREE.MeshPhysicalMaterial({ color: 0xf5f3ee, roughness: 0.3, clearcoat: 0.8 })); tmb.position.y = 2.5; timer.add(tmb);
  const tmTex = lcdTex(['#1a1d1f', '#0e1011'], '#ff6a3d'); tmTex.write('00:00', '');
  const tms = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshStandardMaterial({ map: tmTex, emissive: 0xffffff, emissiveMap: tmTex, emissiveIntensity: 0.8 }));
  tms.position.set(0, 3.1, 1.22); timer.add(tms);
  [-1.6, 0, 1.6].forEach(x => { const b = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.5, 0.4, 2, 0.15), new THREE.MeshStandardMaterial({ color: x ? 0x9aa0a6 : 0x16a085, roughness: .5 })); b.position.set(x, 1.1, 1.25); timer.add(b); });
  timer.position.set(25, 0, 12); timer.rotation.y = -0.35; shadowAll(timer); scene.add(timer);
  objs.timer = timer; objs.timerTex = tmTex;
  // ===== القطّارة =====
  const drop = new THREE.Group();
  const dt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 7, 16), glassMaterial(0x000000, 0.2)); dt.position.y = 3.5; drop.add(dt);
  const db = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.6, 6, 16), new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: 0.55 })); db.position.y = 7.9; drop.add(db);
  const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 1, 12), new THREE.MeshPhysicalMaterial({ color: 0xe3cfa0, roughness: .3, transmission: .5, thickness: .2 })); dl.position.y = 0.9; dl.visible = false; drop.add(dl);
  drop.position.set(-38, 0.6, 15); drop.rotation.set(0, 0.4, Math.PI / 2); drop.rotation.order = 'YXZ'; shadowAll(drop); scene.add(drop);
  objs.dropper = drop; objs.dropperLiquid = dl;
  // ===== المجهر المركّب =====
  const mic = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(11, 2.2, 14, 4, 0.8), whitePaint); base.position.y = 1.1; mic.add(base);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d0, emissiveIntensity: 1.5 })); lamp.position.set(0, 2.3, 1.5); mic.add(lamp);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 2, -5), V3(0, 8, -5.6), V3(0, 15, -4.6), V3(0, 19, -2.2)]), 32, 1.3, 24), whitePaint); mic.add(arm);
  const stage = new THREE.Mesh(new RoundedBoxGeometry(8.5, 0.6, 8.5, 2, 0.2), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 })); stage.position.set(0, 9, 1.2); mic.add(stage);
  const clipM = steel; [-2.4, 2.4].forEach(x => { const cl = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.15, 3.4, 1, .05), clipM); cl.position.set(x, 9.36, 1.8); mic.add(cl); });
  const slide = new THREE.Mesh(new RoundedBoxGeometry(6.5, 0.12, 2.3, 1, 0.04), glassMaterial(0x000000, 0.3)); slide.position.set(0, 9.37, 1.2); slide.visible = false; mic.add(slide); objs.slide = slide;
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
  mic.position.set(-45, 0, -8); mic.rotation.y = 0.45; shadowAll(mic); scene.add(mic);
  objs.mic = mic;
}

// ---------- أنظمة الجسيمات ----------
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

export let fx = {};
function buildFx() {
  fx.sugar = new Particles(new THREE.BoxGeometry(1, 1, 1), objs.sugarMat, 1600);
  fx.yeast = new Particles(objs.granGeo, objs.yeastMat, 800);
  const bubMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.85, roughness: 0.08, transparent: true, opacity: 0.55, envMapIntensity: 2.5 });
  fx.bubbles = new Particles(new THREE.SphereGeometry(1, 12, 8), bubMat, 900);
  const streamMat = waterMaterial(); streamMat.thickness = 0.6;
  const sg = new THREE.CylinderGeometry(0.22, 0.3, 1, 20, 8, true); sg.translate(0, -0.5, 0);
  fx.stream = new THREE.Mesh(sg, streamMat); fx.stream.visible = false; scene.add(fx.stream);
  const steamTex = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  fx.steam = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })); s.userData.t = rnd(); scene.add(s); fx.steam.push(s); }
}

// رغوة وخميرة مترسّبة لكل كأس
const foamBump = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#9a9a9a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const r = R(2, 14); const x = R(0, w), y = R(0, h); const g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.75, '#bbb'); g.addColorStop(1, '#444'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }, false, [2, 2]);
export function addFoam(b) {
  const g = new THREE.CylinderGeometry(b.rin - 0.04, b.rin - 0.04, 1, 72, 3); g.translate(0, 0.5, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0.99) { const rr = Math.hypot(p.getX(i), p.getZ(i)) / b.rin; p.setY(i, 1 + 0.35 * (1 - rr * rr)); } }
  g.computeVertexNormals();
  const fb = foamBump.clone(); fb.repeat.set(7, 1); fb.needsUpdate = true;
  const m = new THREE.MeshPhysicalMaterial({ color: 0xead9ac, roughness: 0.6, bumpMap: fb, bumpScale: 2.5, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const fbm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0xf2e5c2, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 }), 650);
  fbm.count = 0; fbm.castShadow = false; b.group.add(fbm);
  const pts = Array.from({ length: 650 }, (_, i) => { const wall = i % 3 === 0; const a = R(0, 6.283); return { a, wall, r: wall ? b.rin - 0.12 : Math.sqrt(rnd()) * (b.rin - 0.2), s: R(0.05, 0.19), h: rnd() }; });
  const dmy = new THREE.Object3D();
  b.foam = new THREE.Mesh(g, m); b.foam.visible = false; b.foam.renderOrder = 4; b.foam.castShadow = true; b.group.add(b.foam);
  const sg = new THREE.CylinderGeometry(b.rin - 0.05, b.rin - 0.05, 1, 64); sg.translate(0, 0.5, 0);
  b.sed = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0xcaa064, roughness: 0.9, bumpMap: foamBump, bumpScale: 1 }));
  b.sed.position.y = b.base + 0.01; b.sed.visible = false; b.group.add(b.sed);
  b.setFoam = (t) => {
    b.foam.visible = t > 0.01; b.foam.scale.y = Math.max(t, 0.01); const y0 = b.base + b.level(); b.foam.position.y = y0;
    if (b._ft === t) return; b._ft = t;
    const k = Math.min(1, t / 0.35); let n = 0;
    if (t > 0.03) for (const p of pts) {
      const rr = p.r / b.rin; const top = y0 + t * (1 + 0.35 * (1 - rr * rr));
      const y = p.wall ? y0 + 0.1 + p.h * (top - y0 - 0.15) : top - p.s * 0.3;
      dmy.position.set(Math.cos(p.a) * p.r, y, Math.sin(p.a) * p.r); dmy.scale.setScalar(p.s * k * (p.wall ? 0.8 : 1)); dmy.updateMatrix(); fbm.setMatrixAt(n++, dmy.matrix);
    }
    fbm.count = n; fbm.instanceMatrix.needsUpdate = true;
  };
  b.setSed = (t) => { b.sed.visible = t > 0.005; b.sed.scale.y = Math.max(t, 0.001); };
  b.setCloud = (k) => {
    const m = b.waterMat; m.color.set(0xf2fbff).lerp(new THREE.Color(0xe3cc98), k);
    m.attenuationColor.set(0xd8f0ff).lerp(new THREE.Color(0xb98a45), k);
    m.attenuationDistance = THREE.MathUtils.lerp(40, 3.2, k); m.roughness = THREE.MathUtils.lerp(0.04, 0.35, k); m.transmission = THREE.MathUtils.lerp(1, 0.55, k);
  };
}

const blobTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.55, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
export const blobs = [];
function blob(obj, r, op = 0.55, dynamic = true, off = [0, 0]) {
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
function buildBlobs() {
  blob(objs.warm.group, 5.2, 0.6); blob(objs.cold.group, 5.2, 0.6); blob(objs.jug.group, 6.6, 0.55);
  blob(objs.bowl, 10.5, 0.5, false); blob(objs.scale, 8.5, 0.6, false); blob(objs.dish, 5.8, 0.4, false); blob(objs.timer, 5.5, 0.55, false);
  blob(objs.mic, 9.5, 0.55, false, [0, 1]); blob(objs.pack, 4.5, 0.4, false);
}
export function buildScene() { buildRoom(); buildTools(); buildFx(); addFoam(objs.warm); addFoam(objs.cold); buildBlobs(); }
