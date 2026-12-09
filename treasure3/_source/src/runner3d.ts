// محرّك مرحلة الركض ثلاثية الأبعاد: مستكشف يركض في ممرٍّ بثلاث حارات، يقفز ويجمع العملات،
// ويتوقف عند صناديق الكنز ليجيب عن الأسئلة. كل المجسّمات مبنيّة بالكود (بلا ملفات رسوم).
import * as THREE from 'three';

export interface RunnerOpts {
  theme: string; color: string; crates: number;
  onCrate: (i: number) => void; onCoin: (total: number) => void; onHit: () => void; onFinish: () => void; onProgress: (f: number) => void;
}

const LANES = [-2.3, 0, 2.3];
const SPEED = 9.5;
const GAP = 46;          // المسافة بين صناديق الأسئلة
const START = 26;

type Thing = { mesh: THREE.Object3D; z: number; lane: number; kind: 'coin' | 'rock' | 'log' | 'crate'; alive: boolean; idx?: number };

const THEMES: Record<string, { sky: number; fog: number; ground: number; path: number; edge: number }> = {
  forest: { sky: 0x9be7ff, fog: 0xc8f1ff, ground: 0x5cbf45, path: 0xe8c88a, edge: 0x3f9b3a },
  jungle: { sky: 0xffe3a3, fog: 0xffefc8, ground: 0xa6c94e, path: 0xe9cf8f, edge: 0x6d9b2e },
  volcano: { sky: 0xffb38a, fog: 0xffd2b8, ground: 0x8d6e4a, path: 0xc9a77a, edge: 0x5d4037 },
  sky: { sky: 0x8ccff7, fog: 0xd6efff, ground: 0x7cc79a, path: 0xdfe8ee, edge: 0x4f9a75 },
  lab: { sky: 0xd9c2f2, fog: 0xeee2fb, ground: 0x9fc77a, path: 0xe6e0f0, edge: 0x6f5aa0 },
  energy: { sky: 0xffe08a, fog: 0xfff0c2, ground: 0xb5cf5a, path: 0xf0d79a, edge: 0xd9822b },
  final: { sky: 0xffd54f, fog: 0xffeab0, ground: 0xe0b84a, path: 0xfff1c4, edge: 0xb8862b },
};

const lam = (c: number, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });

export class Runner {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam: THREE.PerspectiveCamera;
  private player = new THREE.Group(); private parts: Record<string, THREE.Object3D> = {}; private shadow: THREE.Mesh;
  private things: Thing[] = []; private particles: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
  private z = 0; private lane = 1; private x = 0; private y = 0; private vy = 0; private t = 0;
  private state: 'intro' | 'run' | 'question' | 'done' = 'intro';
  private slow = 0; private blink = 0; private coins = 0; private nextCrate = 0; private finishZ: number;
  private raf = 0; private last = 0; private o: RunnerOpts; private ro: ResizeObserver; private finishGroup = new THREE.Group();
  private onKey = (e: KeyboardEvent) => {
    if (['ArrowLeft', 'a', 'A', 'ش'].includes(e.key)) { this.left(); e.preventDefault(); }      // يسار الشاشة
    else if (['ArrowRight', 'd', 'D', 'ي'].includes(e.key)) { this.right(); e.preventDefault(); }
    else if ([' ', 'ArrowUp', 'w', 'W', 'ص'].includes(e.key)) { this.jump(); e.preventDefault(); }
  };
  private touch: { x: number; y: number } | null = null;

  constructor(private canvas: HTMLCanvasElement, opts: RunnerOpts) {
    this.o = opts;
    const th = THEMES[opts.theme] ?? THEMES.forest;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.scene.background = new THREE.Color(th.sky);
    this.scene.fog = new THREE.Fog(th.fog, 28, 80);
    this.cam = new THREE.PerspectiveCamera(60, 1, 0.1, 140);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x6b8e4e, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-4, 10, 6); this.scene.add(sun);
    this.finishZ = -(START + opts.crates * GAP + 10);

    this.buildWorld(th);
    this.buildPlayer(opts.color);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25 }));
    this.shadow.rotation.x = -Math.PI / 2; this.scene.add(this.shadow);
    this.populate();

    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement!); this.resize();
    addEventListener('keydown', this.onKey);
    canvas.addEventListener('touchstart', this.ts, { passive: true });
    canvas.addEventListener('touchend', this.te, { passive: true });
    canvas.addEventListener('pointerdown', this.pd);
    this.last = performance.now(); this.loop();
    setTimeout(() => { if (this.state === 'intro') this.state = 'run'; }, 900);
  }

  /* ───── التحكم ───── */
  left() { if (this.state === 'run' && this.lane > 0) this.lane--; }
  right() { if (this.state === 'run' && this.lane < 2) this.lane++; }
  jump() { if (this.state === 'run' && this.y <= 0.001) this.vy = 9.2; }
  resume() {
    const c = this.things.find(t => t.kind === 'crate' && t.idx === this.nextCrate);
    if (c) { this.burst(c.mesh.position, [0xffc107, 0x8d5524, 0xffe082], 26); this.scene.remove(c.mesh); c.alive = false; }
    this.nextCrate++; this.state = 'run';
  }
  private ts = (e: TouchEvent) => { const t = e.touches[0]; this.touch = { x: t.clientX, y: t.clientY }; };
  private te = (e: TouchEvent) => {
    if (!this.touch) return; const t = e.changedTouches[0]; const dx = t.clientX - this.touch.x, dy = t.clientY - this.touch.y; this.touch = null;
    if (Math.abs(dx) < 25 && Math.abs(dy) < 25) return this.jump();
    if (Math.abs(dx) > Math.abs(dy)) { if (dx < 0) this.left(); else this.right(); } else if (dy < 0) this.jump();
  };
  private pd = (e: PointerEvent) => { if (e.pointerType === 'mouse') this.jump(); };

  /* ───── بناء العالم ───── */
  private buildWorld(th: (typeof THEMES)[string]) {
    const len = -this.finishZ + 70;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, len + 60), lam(th.ground)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -len / 2 + 20); this.scene.add(ground);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(7.6, len + 30), lam(th.path)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0, -len / 2 + 10); this.scene.add(path);
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, len + 30), lam(th.edge)); e.position.set(s * 3.95, 0.12, -len / 2 + 10); this.scene.add(e);
    }
    // خطوط الحارات المتقطّعة
    const dash = new THREE.BoxGeometry(0.1, 0.02, 1.2), dm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
    const dashes = new THREE.InstancedMesh(dash, dm, Math.ceil(len / 4) * 2); let k = 0; const m = new THREE.Matrix4();
    for (let z = 10; z > -len; z -= 4) for (const x of [-1.15, 1.15]) { m.makeTranslation(x, 0.01, z); dashes.setMatrixAt(k++, m); }
    dashes.count = k; this.scene.add(dashes);
    this.scenery(len);
    // خط النهاية: قوس وصندوق كنز كبير
    const g = this.finishGroup; g.position.set(0, 0, this.finishZ - 4);
    const post = new THREE.CylinderGeometry(0.25, 0.3, 4.4, 10), pm = lam(0xc0392b);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(post, pm); p.position.set(s * 3.6, 2.2, 0); g.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.8, 0.4), lam(0xffc107)); top.position.y = 4.4; g.add(top);
    for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), lam([0xe03131, 0x1c7ed6, 0x40c057, 0xfab005][i % 4])); f.position.set(-3.1 + i * 0.9, 3.75, 0.1); f.rotation.z = Math.PI; g.add(f); }
    const big = this.makeChest(2.2); big.position.set(0, 0, -5); big.rotation.y = Math.PI; g.add(big);
    this.scene.add(g);
  }

  private scenery(len: number) {
    const th = this.o.theme; const rnd = mulberry(th.length * 97 + this.o.crates);
    const add = (o: THREE.Object3D, x: number, z: number) => { o.position.set(x, 0, z); o.rotation.y = rnd() * 6.28; this.scene.add(o); };
    for (let z = 12; z > -len; z -= 5.5) for (const side of [-1, 1]) {
      if (rnd() < 0.25) continue;
      const x = side * (6 + rnd() * 9);
      add(this.prop(th, rnd), x, z - rnd() * 3);
    }
    // معالم بعيدة
    if (th === 'volcano') for (const s of [-1, 1]) { const v = this.volcano(); v.position.set(s * 26, 0, -60); this.scene.add(v); }
    if (th === 'sky') { const rb = new THREE.Mesh(new THREE.TorusGeometry(30, 1.2, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.45 })); rb.position.set(0, 0, -95); this.scene.add(rb); }
    for (let i = 0; i < 10; i++) { const c = this.cloud(); c.position.set((rnd() - 0.5) * 70, 14 + rnd() * 8, -rnd() * len); this.scene.add(c); }
  }

  private prop(th: string, rnd: () => number): THREE.Object3D {
    const g = new THREE.Group(); const r = rnd();
    const trunk = (h: number) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 6), lam(0x8d5a2b)); t.position.y = h / 2; g.add(t); };
    if (th === 'forest' || (th === 'final' && r < 0.5)) {
      if (r < 0.5) { trunk(1.4); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.3 - i * 0.3, 1.6, 7), lam(0x2f9e44)); c.position.y = 1.8 + i * 0.8; g.add(c); } }
      else { trunk(1.2); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), lam(0x51cf66, { flatShading: true })); b.position.y = 2.2; g.add(b); if (rnd() < 0.5) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), lam(0xffd43b)); f.position.set(1.4, 0.3, 0); g.add(f); } }
    } else if (th === 'jungle') {
      if (r < 0.55) this.palm(g); else { trunk(2.2); const c = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.6, 0.5, 9), lam(0x6d9b2e, { flatShading: true })); c.position.y = 2.5; g.add(c); }
    } else if (th === 'volcano') {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + r * 1.2, 0), lam(r < 0.3 ? 0x5d4037 : 0x8d7b6a, { flatShading: true })); rock.position.y = 0.4; g.add(rock);
      if (r < 0.2) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff6b00 })); l.position.y = 1.2; g.add(l); }
    } else if (th === 'sky') {
      if (r < 0.5) this.palm(g); else { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), lam(0x888888)); pole.position.y = 1.3; g.add(pole); const vane = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.9, 4), lam(0xe03131)); vane.rotation.z = Math.PI / 2; vane.position.y = 2.6; g.add(vane); }
    } else if (th === 'lab') {
      const col = [0x9775fa, 0x4dabf7, 0x63e6be, 0xf783ac][(r * 4) | 0];
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.6 + r, 0), new THREE.MeshPhongMaterial({ color: col, shininess: 90, flatShading: true, transparent: true, opacity: 0.85 })); cr.position.y = 0.9 + r; cr.scale.y = 1.6; g.add(cr);
    } else if (th === 'energy') {
      if (r < 0.45) { // طاحونة هواء
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 4, 6), lam(0xf1f3f5)); t.position.y = 2; g.add(t);
        const blades = new THREE.Group(); blades.position.set(0, 4, 0.3); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 0.05), lam(0xffffff)); b.position.y = 0.9; const h = new THREE.Group(); h.rotation.z = i * 2.09; h.add(b); blades.add(h); }
        blades.userData.spin = true; g.add(blades);
      } else { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3, 6), lam(0x495057)); pole.position.y = 1.5; g.add(pole); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })); bulb.position.y = 3.1; g.add(bulb); }
    } else { this.palm(g); }
    return g;
  }
  private palm(g: THREE.Group) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 3, 6), lam(0x8d5a2b)); t.position.y = 1.5; t.rotation.z = 0.12; g.add(t);
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 4), lam(0x2e9d4a, { flatShading: true })); l.position.set(0.2, 3, 0); l.rotation.set(0, i * 1.05, 1.9); l.translateY(1); g.add(l); }
  }
  private volcano() {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.ConeGeometry(14, 16, 9, 1, true), lam(0x6d4c41, { flatShading: true })); m.position.y = 8; g.add(m);
    const lava = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.6, 9), new THREE.MeshBasicMaterial({ color: 0xff5722 })); lava.position.y = 15.4; g.add(lava);
    return g;
  }
  private cloud() {
    const g = new THREE.Group(); const m = lam(0xffffff, { transparent: true, opacity: 0.9 });
    for (const [x, y, s] of [[0, 0, 1.6], [1.6, 0.3, 1.3], [-1.5, 0.2, 1.2]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), m); c.position.set(x, y, 0); g.add(c); }
    return g;
  }

  /* ───── الشخصية: مستكشف كرتوني بقبّعة وحقيبة ───── */
  private buildPlayer(color: string) {
    const P = this.player, col = new THREE.Color(color);
    const skin = lam(0xf2c49b), cloth = lam(col.getHex()), dark = lam(col.clone().multiplyScalar(0.6).getHex()), pants = lam(0x3d5a80), boot = lam(0x5d3a1a);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.5, 4, 10), cloth); body.position.y = 1.15; P.add(body);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.1, 12), lam(0x5d3a1a)); belt.position.y = 0.88; P.add(belt);
    const head = new THREE.Group(); head.position.y = 1.92; P.add(head); this.parts.head = head;
    head.add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), skin));
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), lam(0x1d1d1d)); eye.position.set(s * 0.13, 0.04, -0.32); head.add(eye);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); sh.position.set(s * 0.13 + 0.025, 0.07, -0.39); head.add(sh);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), lam(0xff8f8f)); ch.position.set(s * 0.22, -0.08, -0.27); head.add(ch);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), lam(0x7a2e1a)); smile.position.set(0, -0.1, -0.33); smile.rotation.z = Math.PI; head.add(smile);
    // قبّعة المستكشف
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 20), lam(0xd9b77a)); brim.position.y = 0.2; head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.3, 16), lam(0xd9b77a)); crown.position.y = 0.36; head.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.08, 16), dark); band.position.y = 0.26; head.add(band);
    // حقيبة الظهر
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.3), lam(0xa0612b)); bag.position.set(0, 1.2, 0.38); P.add(bag);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 10), lam(0x2f9e44)); roll.rotation.z = Math.PI / 2; roll.position.set(0, 1.55, 0.4); P.add(roll);
    // الأطراف (محاور الدوران عند الكتف والورك)
    const limb = (x: number, y: number, len: number, mat: THREE.Material, end: THREE.Material, name: string) => {
      const pivot = new THREE.Group(); pivot.position.set(x, y, 0);
      const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, len, 4, 8), mat); l.position.y = -len / 2 - 0.05; pivot.add(l);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), end); e.position.y = -len - 0.12; e.scale.set(1, 0.8, 1.3); pivot.add(e);
      P.add(pivot); this.parts[name] = pivot;
    };
    limb(-0.46, 1.45, 0.45, cloth, skin, 'armL'); limb(0.46, 1.45, 0.45, cloth, skin, 'armR');
    limb(-0.18, 0.82, 0.42, pants, boot, 'legL'); limb(0.18, 0.82, 0.42, pants, boot, 'legR');
    this.scene.add(P);
  }

  private makeChest(s = 1) {
    const g = new THREE.Group();
    const wood = lam(0x1f6f6a), gold = lam(0xffc107, { emissive: 0x332200 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4 * s, 0.85 * s, 0.95 * s), wood); base.position.y = 0.43 * s; g.add(base);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * s, 0.48 * s, 1.4 * s, 12, 1, false, 0, Math.PI), wood); lid.rotation.z = Math.PI / 2; lid.position.y = 0.86 * s; g.add(lid);
    for (const x of [-0.55, 0, 0.55]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12 * s, 0.9 * s, 1.0 * s), gold); b.position.set(x * s, 0.45 * s, 0); g.add(b); const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * s, 0.5 * s, 0.12 * s, 12, 1, false, 0, Math.PI), gold); bl.rotation.z = Math.PI / 2; bl.position.set(x * s, 0.86 * s, 0); g.add(bl); }
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.28 * s, 0.32 * s, 0.08 * s), gold); lock.position.set(0, 0.7 * s, -0.5 * s); g.add(lock);
    const q = this.textSprite('؟', '#ffffff', 'rgba(0,0,0,0)', 90); q.position.set(0, 1.9 * s, 0); q.scale.setScalar(0.9 * s); g.add(q); g.userData.q = q;
    return g;
  }
  private textSprite(text: string, fg: string, bg: string, size = 64) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!;
    x.fillStyle = bg; x.fillRect(0, 0, 128, 128); x.font = `900 ${size}px Tajawal, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 10; x.strokeStyle = '#e67700'; x.strokeText(text, 64, 70); x.fillStyle = fg; x.fillText(text, 64, 70);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false })); return sp;
  }

  /* ───── وضع العملات والعوائق والصناديق ───── */
  private populate() {
    const rnd = mulberry(this.o.crates * 31 + this.o.theme.length);
    const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), coinMat = lam(0xffd43b, { emissive: 0x664400 });
    const rockGeo = new THREE.DodecahedronGeometry(0.55, 0), rockMat = lam(0x868e96, { flatShading: true });
    const logGeo = new THREE.CylinderGeometry(0.32, 0.32, 7.2, 10), logMat = lam(0x8d5a2b);
    for (let i = 0; i < this.o.crates; i++) {
      const cz = -(START + i * GAP);
      const c = this.makeChest(1); c.position.set(0, 0, cz); c.rotation.y = Math.PI; this.scene.add(c);
      this.things.push({ mesh: c, z: cz, lane: 1, kind: 'crate', alive: true, idx: i });
      // بين الصندوق السابق وهذا: عوائق وعملات
      const from = i === 0 ? -8 : -(START + (i - 1) * GAP) - 7;
      for (let z = from; z > cz + 7; z -= 7 + rnd() * 3) {
        const r = rnd();
        if (r < 0.22 && i > 0) { // جذع يقطع الحارات: يجب القفز
          const l = new THREE.Mesh(logGeo, logMat); l.rotation.z = Math.PI / 2; l.position.set(0, 0.32, z); this.scene.add(l);
          this.things.push({ mesh: l, z, lane: -1, kind: 'log', alive: true });
          for (let k = 0; k < 3; k++) this.coin(coinGeo, coinMat, 1, z, 2.2 - Math.abs(k - 1) * 0.5 + 0.2, k - 1);
        } else if (r < 0.62) { // صخرة في حارة، وعملات في حارة أخرى
          const lane = (rnd() * 3) | 0; const rk = new THREE.Mesh(rockGeo, rockMat); rk.position.set(LANES[lane], 0.45, z); rk.rotation.set(rnd(), rnd(), 0); this.scene.add(rk);
          this.things.push({ mesh: rk, z, lane, kind: 'rock', alive: true });
          const cl = (lane + 1 + ((rnd() * 2) | 0)) % 3; for (let k = 0; k < 4; k++) this.coin(coinGeo, coinMat, cl, z + 1.5 - k * 1.3, 0.75, 0);
        } else { const cl = (rnd() * 3) | 0; for (let k = 0; k < 5; k++) this.coin(coinGeo, coinMat, cl, z - k * 1.3, 0.75, 0); }
      }
    }
  }
  private coin(geo: THREE.BufferGeometry, mat: THREE.Material, lane: number, z: number, y: number, dzOff: number) {
    const m = new THREE.Mesh(geo, mat); m.rotation.x = Math.PI / 2; m.position.set(LANES[lane], y, z + dzOff * 0.9); this.scene.add(m);
    this.things.push({ mesh: m, z: m.position.z, lane, kind: 'coin', alive: true });
  }
  private burst(at: THREE.Vector3, colors: number[], n: number) {
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })); m.position.copy(at).add(new THREE.Vector3(0, 0.8, 0));
      this.scene.add(m); this.particles.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 8, Math.random() * 7 + 2, (Math.random() - 0.5) * 8), life: 1 });
    }
  }

  /* ───── الحلقة ───── */
  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now(); const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt;
    if (this.state === 'run') this.step(dt);
    this.animate(dt);
    this.r.render(this.scene, this.cam);
  };
  private step(dt: number) {
    const sp = SPEED * (this.slow > 0 ? 0.45 : 1); this.slow = Math.max(0, this.slow - dt); this.blink = Math.max(0, this.blink - dt);
    this.z -= sp * dt;
    this.vy -= 26 * dt; this.y = Math.max(0, this.y + this.vy * dt); if (this.y === 0) this.vy = 0;
    // الوصول إلى صندوق السؤال
    const crate = this.things.find(t => t.kind === 'crate' && t.idx === this.nextCrate);
    if (crate && this.z <= crate.z + 2.1) { this.z = crate.z + 2.1; this.state = 'question'; this.lane = 1; this.o.onCrate(this.nextCrate); }
    else if (!crate && this.z <= this.finishZ - 4) { this.state = 'done'; this.burst(new THREE.Vector3(0, 1, this.finishZ - 9), [0xffd43b, 0xff6b6b, 0x4dabf7, 0x69db7c], 60); this.o.onFinish(); }
    for (const t of this.things) {
      if (!t.alive || t.kind === 'crate' || Math.abs(t.z - this.z) > 0.7) continue;
      const sameLane = t.lane === -1 || Math.abs(LANES[t.lane] - this.x) < 0.9;
      if (!sameLane) continue;
      if (t.kind === 'coin' && Math.abs(t.mesh.position.y - (this.y + 0.9)) < 1.1) { t.alive = false; this.scene.remove(t.mesh); this.coins++; this.o.onCoin(this.coins); }
      else if ((t.kind === 'rock' && this.y < 0.75) || (t.kind === 'log' && this.y < 0.55)) {
        if (this.blink <= 0) { this.slow = 0.8; this.blink = 1.1; this.coins = Math.max(0, this.coins - 3); this.o.onCoin(this.coins); this.o.onHit(); this.burst(t.mesh.position, [0xadb5bd, 0x868e96], 10); }
        if (t.kind === 'rock') { t.alive = false; this.scene.remove(t.mesh); }
      }
    }
    this.o.onProgress(Math.min(1, -this.z / -this.finishZ));
  }
  private animate(dt: number) {
    this.x += (LANES[this.lane] - this.x) * Math.min(1, dt * 12);
    const P = this.player; P.position.set(this.x, this.y, this.z);
    P.rotation.y = (LANES[this.lane] - this.x) * -0.3;
    const running = this.state === 'run', ph = this.t * 13;
    const swing = running && this.y === 0 ? Math.sin(ph) * 0.9 : this.y > 0 ? 0.5 : Math.sin(this.t * 2) * 0.08;
    (this.parts.armL as THREE.Group).rotation.x = swing; (this.parts.armR as THREE.Group).rotation.x = -swing;
    (this.parts.legL as THREE.Group).rotation.x = this.y > 0 ? -0.7 : -swing * 0.9; (this.parts.legR as THREE.Group).rotation.x = this.y > 0 ? 0.3 : swing * 0.9;
    if (this.state === 'done') { (this.parts.armL as THREE.Group).rotation.z = -2.6; (this.parts.armR as THREE.Group).rotation.z = 2.6; P.position.y = Math.abs(Math.sin(this.t * 6)) * 0.6; P.rotation.y = this.t * 3; }
    if (this.state === 'question') { (this.parts.armR as THREE.Group).rotation.x = -2.4; (this.parts.head as THREE.Group).rotation.z = Math.sin(this.t * 3) * 0.15; } else (this.parts.head as THREE.Group).rotation.z = 0;
    P.position.y += running && this.y === 0 ? Math.abs(Math.sin(ph)) * 0.08 : 0;
    P.visible = this.blink <= 0 || Math.floor(this.blink * 12) % 2 === 0;
    this.shadow.position.set(this.x, 0.02, this.z); this.shadow.scale.setScalar(1 - Math.min(0.5, this.y * 0.2));
    // الكاميرا خلف المستكشف
    const ct = new THREE.Vector3(this.x * 0.45, 3.6 + this.y * 0.3, this.z + 7);
    this.cam.position.lerp(ct, Math.min(1, dt * 6)); this.cam.lookAt(this.x * 0.5, 1.3, this.z - 7);
    for (const t of this.things) if (t.alive) {
      if (t.kind === 'coin') t.mesh.rotation.z += dt * 4;
      if (t.kind === 'crate') { const q = t.mesh.userData.q as THREE.Sprite; q.position.y = 1.9 + Math.sin(this.t * 3) * 0.15; }
    }
    this.scene.traverse(o => { if (o.userData.spin) o.rotation.z += dt * 1.5; });
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]; p.v.y -= 18 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 8; p.life -= dt * 0.9;
      if (p.life <= 0 || p.m.position.y < -1) { this.scene.remove(p.m); this.particles.splice(i, 1); }
    }
  }
  private resize() {
    const el = this.canvas.parentElement!; const w = el.clientWidth, h = el.clientHeight;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 0.8 ? 72 : 60; this.cam.updateProjectionMatrix();
  }
  dispose() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); removeEventListener('keydown', this.onKey);
    this.canvas.removeEventListener('touchstart', this.ts); this.canvas.removeEventListener('touchend', this.te); this.canvas.removeEventListener('pointerdown', this.pd);
    this.scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; if (Array.isArray(mat)) mat.forEach(x => x.dispose()); else mat?.dispose(); });
    this.r.dispose();
  }
}

function mulberry(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }
