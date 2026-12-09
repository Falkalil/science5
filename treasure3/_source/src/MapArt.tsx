// رسومات الخريطة الكرتونية (SVG): جزر بشواطئ بيضاء، مسار متقطّع، علامات مراحل، بوصلة، سفينة، حوت، غيوم
import type { ReactNode } from 'react';

/** شكل جزيرة عضوي ناعم */
export function blobPath(cx: number, cy: number, rx: number, ry: number, seed: number, n = 12) {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.13 * Math.sin(a * 3 + seed) + 0.08 * Math.cos(a * 5 + seed * 1.7);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

export function IslandShape({ cx, cy, rx, ry, seed, grass = '#7ed957', dark = '#4caf50', dim = false }:
  { cx: number; cy: number; rx: number; ry: number; seed: number; grass?: string; dark?: string; dim?: boolean }) {
  return (
    <g style={dim ? { filter: 'grayscale(.75) brightness(.95)' } : undefined}>
      <path d={blobPath(cx, cy + 6, rx + 14, ry + 12, seed)} fill="#7fe3ea" opacity=".7" />
      <path d={blobPath(cx, cy, rx + 7, ry + 6, seed)} fill="#fff" />
      <path d={blobPath(cx, cy + 3, rx + 2, ry + 1, seed)} fill="#f6d68f" />
      <path d={blobPath(cx, cy + 6, rx - 2, ry - 4, seed)} fill={dark} />
      <path d={blobPath(cx, cy, rx - 4, ry - 7, seed)} fill={grass} />
      <ellipse cx={cx - rx * 0.3} cy={cy - ry * 0.35} rx={rx * 0.35} ry={ry * 0.18} fill="#fff" opacity=".18" />
    </g>
  );
}

export const Palm = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 C2,-10 3,-18 1,-26" stroke="#8d5a2b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
    {[-60, -20, 20, 60, 160, 200].map(r => <path key={r} d="M1,-26 q9,-6 17,1 q-9,-2 -17,-1" fill="#2e9d4a" transform={`rotate(${r} 1 -26)`} />)}
  </g>
);
export const Bush = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cx="-6" cy="0" r="7" fill="#2f9e44" /><circle cx="5" cy="-2" r="8" fill="#37b24d" /><circle cx="0" cy="-7" r="6" fill="#40c057" /></g>
);
export const Rock = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-14,6 Q-16,-6 -4,-10 Q8,-14 14,-2 Q18,6 10,8 Z" fill="#9aa5b1" /><path d="M-4,-10 Q8,-14 14,-2 Q4,-6 -4,-10Z" fill="#c3ccd5" /></g>
);
export const Cloud = ({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="#fff"><circle cx="0" cy="0" r="16" /><circle cx="18" cy="-8" r="20" /><circle cx="40" cy="0" r="15" /><rect x="0" y="-2" width="40" height="17" /></g>
);
export const Compass = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} fontFamily="Tajawal" fontWeight="800" fontSize="11" fill="#2b5876" textAnchor="middle">
    <circle r="22" fill="none" stroke="#2b5876" strokeWidth="2.5" /><path d="M-30,0H30M0,-30V30" stroke="#2b5876" strokeWidth="2" />
    <path d="M0,0 L14,-14 L4,-4Z" fill="#e8590c" /><path d="M0,0 L-14,14 L-4,4Z" fill="#2b5876" />
    <text y="-34">ش</text><text y="44">ج</text>
  </g>
);
export const Whale = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26,4 Q-24,-16 0,-16 Q22,-16 26,0 Q30,8 38,2 Q36,12 26,10 Q14,18 -10,16 Q-26,14 -26,4Z" fill="#4a6fa5" />
    <path d="M-22,8 Q0,18 22,8 Q8,14 -10,14Z" fill="#c9dcf0" /><circle cx="-12" cy="-2" r="2.4" fill="#fff" /><circle cx="-12" cy="-2" r="1.2" fill="#1d3557" />
    <path d="M-4,-17 q-2,-10 -8,-12 M-4,-17 q2,-10 8,-12" stroke="#a5d8ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </g>
);
export const Ship = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-32,0 L32,0 L22,16 L-24,16Z" fill="#8b5a2b" /><path d="M-32,0 L32,0 L30,4 L-30,4Z" fill="#6d4420" />
    <path d="M0,0V-46M-16,0V-34" stroke="#5d3a1a" strokeWidth="2.5" />
    <path d="M2,-44 Q20,-34 2,-12Z" fill="#fff8e1" /><path d="M-14,-32 Q-2,-24 -14,-8Z" fill="#fff8e1" />
    <path d="M0,-46 l10,3 l-10,3Z" fill="#e03131" />
  </g>
);
export const Balloon = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="0" rx="13" ry="15" fill="#4dabf7" /><path d="M-5,-14 Q-8,0 -4,13 M5,-14 Q8,0 4,13" stroke="#fff" strokeWidth="3" fill="none" />
    <path d="M-6,13 L-4,20 M6,13 L4,20" stroke="#8d5a2b" /><rect x="-5" y="20" width="10" height="7" rx="2" fill="#a0612b" />
  </g>
);
export function Waves({ w, h }: { w: number; h: number }) {
  const out: ReactNode[] = [];
  for (let y = 30; y < h; y += 70) for (let x = (y / 70) % 2 ? 20 : 60; x < w; x += 90)
    out.push(<path key={`${x}-${y}`} d={`M${x},${y} q6,-6 12,0 q6,6 12,0`} stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" />);
  return <g>{out}</g>;
}

/** علامة مرحلة: منجزة ✓ / الحالية (مع دبوس «العب») / مقفلة */
export function Node({ x, y, state, label, onClick, children }:
  { x: number; y: number; state: 'done' | 'current' | 'locked' | 'open'; label: string; onClick?: () => void; children?: ReactNode }) {
  const clickable = state !== 'locked' && !!onClick;
  return (
    <g transform={`translate(${x} ${y})`} role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined} aria-label={label}
      aria-disabled={!clickable || undefined} onClick={clickable ? onClick : undefined}
      onKeyDown={e => { if (clickable && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClick!(); } }}
      style={{ cursor: clickable ? 'pointer' : 'default', outline: 'none' }} className="map-node">
      <ellipse cx="0" cy="9" rx="17" ry="6" fill="#000" opacity=".15" />
      <circle r="17" fill="#fff" />
      <circle r="13" fill={state === 'done' ? '#40c057' : state === 'current' ? '#1c7ed6' : state === 'open' ? '#74c0fc' : '#ced4da'} />
      {state === 'done' && <path d="M-6,0 l4,4.5 l8,-9" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {state === 'locked' && <g fill="#868e96"><rect x="-5.5" y="-2" width="11" height="9" rx="2" /><path d="M-3.5,-2 v-3 a3.5,3.5 0 0 1 7,0 v3" stroke="#868e96" strokeWidth="2" fill="none" /></g>}
      {(state === 'current' || state === 'open') && <circle r="5" fill="#fff" />}
      {state === 'current' && (
        <g className="pin-bob">
          <path d="M0,-18 l-6,-8 h12z" fill="#e03131" />
          <rect x="-24" y="-46" width="48" height="22" rx="11" fill="#e03131" />
          <text y="-30.5" textAnchor="middle" fill="#fff" fontFamily="Tajawal" fontWeight="800" fontSize="13">العب</text>
        </g>
      )}
      {children}
    </g>
  );
}
