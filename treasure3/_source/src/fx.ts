// مؤثرات صوتية مولّدة (بدون ملفات) + قصاصات احتفالية
let ctx: AudioContext | null = null;
let enabled = true;
export const setSound = (on: boolean) => { enabled = on; };

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
}
function ready() {
  if (!enabled) return false;
  try { ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return true; } catch { return false; }
}
export const sfx = {
  tap() { if (ready()) tone(660, 0, 0.08, 'triangle', 0.08); },
  good() { if (ready()) [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle')); },
  bad() { if (ready()) { tone(220, 0, 0.25, 'sawtooth', 0.07); tone(180, 0.12, 0.3, 'sawtooth', 0.06); } },
  win() { if (ready()) [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.16)); },
  key() { if (ready()) [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.1, 0.4, 'sine', 0.2)); },
};

export function confetti(amount = 140) {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(c);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  const g = c.getContext('2d')!; g.scale(dpr, dpr);
  const colors = ['#ffd54f', '#ff7043', '#4fc3f7', '#81c784', '#ba68c8', '#f06292'];
  const ps = Array.from({ length: amount }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4,
    r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, col: colors[(Math.random() * colors.length) | 0], star: Math.random() < 0.25,
  }));
  let frame = 0;
  const step = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.col;
      if (p.star) { g.font = `${p.r * 3}px serif`; g.fillText('⭐', -p.r, p.r); } else g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      g.restore();
    }
    if (++frame < 160) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}
