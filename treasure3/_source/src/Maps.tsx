import { useState } from 'react';
import type { Bank, Student } from './types';
import { AR, Avatar, Stars, avatarOf } from './ui';
import { finalOf, hasTitle, isFinal, isIslandOpen, isStageOpen, SEM_ISLANDS, stageKey } from './store';
import { sfx } from './fx';
import { Balloon, Bush, Cloud, Compass, IslandShape, Node, Palm, Rock, Ship, Waves } from './MapArt';

const THEME_ART: Record<string, { grass: string; dark: string; deco: string[] }> = {
  forest: { grass: '#7ed957', dark: '#3f9b3a', deco: ['🌳', '🌻', '🐞', '🍄'] },
  jungle: { grass: '#a9d65a', dark: '#6d9b2e', deco: ['🦁', '🦒', '🌴', '🐍'] },
  volcano: { grass: '#c7b38a', dark: '#8d6e4a', deco: ['🌋', '🪨', '🦴', '🐚'] },
  sky: { grass: '#8fd3a8', dark: '#4f9a75', deco: ['⛅', '🌧️', '🌈', '🌡️'] },
  lab: { grass: '#b8d98a', dark: '#7aa050', deco: ['🧪', '🧊', '🧲', '⚖️'] },
  energy: { grass: '#c9e07a', dark: '#8ca83a', deco: ['⚡', '💡', '🔔', '🔦'] },
};

/* ───── خريطة الفصل: ٣ جزر + جزيرة الكنز ───── */
export function WorldMap({ bank, st, sem, onIsland, onAvatar }: { bank: Bank; st: Student; sem: number; onIsland: (id: number) => void; onAvatar: () => void }) {
  const p = st.progress;
  const FINAL = finalOf(sem);
  const semName = sem === 1 ? 'الأول' : 'الثاني';
  const isl = bank.islands.filter(i => i.sem === sem);
  const all = [...isl.map(i => ({ id: i.id, name: i.name, emoji: i.emoji, theme: i.theme })), { id: FINAL, name: `جزيرة كنز الفصل ${semName}`, emoji: '💎', theme: 'final' }];
  const pos = [[255, 175, 110, 78, 1], [130, 405, 105, 80, 2.4], [275, 630, 110, 78, 4.1], [150, 865, 120, 84, 5.3]] as const;
  const current = all.find(i => isIslandOpen(p, i.id) && !(isFinal(i.id) ? hasTitle(p, sem) : p.keys.includes(i.id)))?.id ?? FINAL;
  return (
    <div className="min-h-full bg-[#38c5e0] pb-10">
      <div className="max-w-xl mx-auto px-2 pt-3">
        <div className="card p-3 flex items-center gap-3 mb-2">
          <button onClick={onAvatar} title="تغيير الشخصية"><Avatar id={st.avatar} size={54} ring /></button>
          <div className="flex-1">
            <b className="text-lg">🗺️ خريطةُ كنزِ الفصلِ {semName}</b>
            <p className="text-sm font-bold text-amber-900/80">اجتزْ مراحلَ كلِّ جزيرةٍ لتجمعَ مفاتيحَها الذهبيّة!</p>
          </div>
          <div className="flex gap-0.5" aria-label="المفاتيح الذهبية">{SEM_ISLANDS[sem].map(k => <span key={k} className={`text-2xl ${p.keys.includes(k) ? '' : 'opacity-25 grayscale'}`}>🗝️</span>)}</div>
        </div>
        <svg viewBox="0 0 400 1000" className="w-full h-auto select-none" role="group" aria-label={`خريطة الفصل الدراسي ${semName}`}>
          <rect width="400" height="1000" fill="#38c5e0" />
          <Waves w={400} h={1000} />
          <Compass x={48} y={52} />
          <g className="float-slow"><Whale2 /></g>
          <Ship x={340} y={330} s={0.9} />
          <Rock x={40} y={560} s={1.3} /><Rock x={360} y={790} s={1.1} /><Rock x={58} y={250} s={0.9} />
          {/* المسار المتقطّع بين الجزر */}
          <path d="M255,205 C200,280 140,300 130,375 S240,540 275,600 S170,790 150,830" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />
          {all.map((it, k) => {
            const [x, y, rx, ry, seed] = pos[k];
            const open = isIslandOpen(p, it.id);
            const done = isFinal(it.id) ? hasTitle(p, sem) : p.keys.includes(it.id);
            const art = THEME_ART[it.theme];
            const stars = [1, 2, 3, 4, 5].reduce((a, s) => a + (p.stages[stageKey(it.id, s)]?.stars ?? 0), 0);
            return (
              <g key={it.id}>
                <IslandShape cx={x} cy={y} rx={rx} ry={ry} seed={seed} grass={art?.grass ?? '#ffd76a'} dark={art?.dark ?? '#d9a63a'} dim={!open} />
                <Palm x={x - rx * 0.7} y={y + 10} s={1.1} /><Palm x={x + rx * 0.72} y={y - 5} s={0.9} /><Bush x={x - rx * 0.35} y={y + ry * 0.55} /><Bush x={x + rx * 0.45} y={y + ry * 0.45} s={0.8} />
                {art?.deco.map((d, j) => <text key={j} x={x + [-50, 48, -20, 30][j]} y={y + [-26, -30, 30, 28][j]} fontSize="20" textAnchor="middle" opacity={open ? 1 : 0.5}>{d}</text>)}
                {isFinal(it.id)
                  ? <image href="img/chest.webp" x={x - 46} y={y - 62} width="92" height="87" opacity={open ? 1 : 0.55} className={open && !done ? 'bob' : ''} />
                  : <text x={x} y={y + 2} fontSize="46" textAnchor="middle" className={it.id === current ? 'bob' : ''}>{open ? it.emoji : '🔒'}</text>}
                <g transform={`translate(${x} ${y + ry + 26})`}>
                  <rect x={-78} y={-15} width="156" height="28" rx="14" fill="#fff" stroke="#e9bd62" strokeWidth="2.5" />
                  <text y="5" textAnchor="middle" fontFamily="Tajawal" fontWeight="800" fontSize="14" fill="#5a3a10">{it.name}</text>
                  {!isFinal(it.id) && open && <text y="32" textAnchor="middle" fontFamily="Tajawal" fontWeight="800" fontSize="12" fill="#fff">⭐ {AR(stars)}/{AR(15)}</text>}
                </g>
                <Node x={x + (k % 2 ? rx * 0.55 : -rx * 0.55)} y={y + ry * 0.15} state={done ? 'done' : !open ? 'locked' : it.id === current ? 'current' : 'open'}
                  label={`${it.name}${open ? '' : ' (مقفلة)'}`} onClick={() => { sfx.tap(); onIsland(it.id); }} />
                {/* الجزيرة كلّها قابلة للضغط */}
                {open && <path d={`M${x - rx},${y - ry}h${rx * 2}v${ry * 2}h${-rx * 2}z`} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => { sfx.tap(); onIsland(it.id); }} aria-hidden />}
                {it.id === current && <text x={x + (k % 2 ? -rx * 0.2 : rx * 0.2)} y={y - ry * 0.55} fontSize="30" textAnchor="middle" className="bob">{avatarOf(st.avatar).emoji}</text>}
              </g>
            );
          })}
          <Balloon x={330} y={520} s={1.1} />
          <Cloud x={-10} y={975} s={1.6} /><Cloud x={120} y={985} s={1.3} /><Cloud x={260} y={970} s={1.7} />
        </svg>
      </div>
    </div>
  );
}
const Whale2 = () => <g transform="translate(120 105) scale(.9)"><WhaleShape /></g>;
function WhaleShape() {
  return (
    <g>
      <path d="M-26,4 Q-24,-16 0,-16 Q22,-16 26,0 Q30,8 38,2 Q36,12 26,10 Q14,18 -10,16 Q-26,14 -26,4Z" fill="#4a6fa5" />
      <path d="M-22,8 Q0,18 22,8 Q8,14 -10,14Z" fill="#c9dcf0" /><circle cx="-12" cy="-2" r="2.4" fill="#fff" />
      <path d="M-4,-17 q-2,-10 -8,-12 M-4,-17 q2,-10 8,-12" stroke="#a5d8ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

/* ───── الجزيرة: خريطة كبيرة بخمس محطات على مسار متقطّع ───── */
export function IslandView({ bank, st, island, onStage }: { bank: Bank; st: Student; island: number; onStage: (s: number) => void }) {
  const isl = bank.islands.find(i => i.id === island)!;
  const p = st.progress;
  const [showLessons, setShowLessons] = useState(false);
  const lessons = bank.lessons.filter(l => l.island === island);
  const art = THEME_ART[isl.theme];
  const nodes = [[110, 520], [270, 455], [140, 340], [285, 235], [175, 120]] as const;
  const got = p.keys.includes(island);
  return (
    <div className="min-h-full bg-[#38c5e0] pb-12">
      <div className="max-w-xl mx-auto px-2 pt-3">
        <div className="card p-3 text-center">
          <h2 className="text-2xl font-extrabold">{isl.emoji} {isl.name}</h2>
          <p className="font-bold text-amber-900/80 text-sm">{isl.unit} • الفصل الدراسي {isl.sem === 1 ? 'الأول' : 'الثاني'}</p>
          <button onClick={() => setShowLessons(v => !v)} className="mt-1 text-sky-800 font-extrabold underline text-sm">📚 دروسُ الجزيرة ({AR(lessons.length)}) {showLessons ? '▲' : '▼'}</button>
          {showLessons && (
            <div className="mt-2 text-right grid gap-2 fade-in text-sm">
              {isl.chapters.map(ch => (
                <div key={ch} className="rounded-xl bg-amber-50 p-2"><b>{ch}</b>
                  <ul className="list-disc pr-5">{lessons.filter(l => l.chapter === ch).map(l => <li key={l.id}>{l.title} <span className="text-xs text-amber-800">(ص {AR(l.pages[0])}–{AR(l.pages[1])})</span></li>)}</ul>
                </div>
              ))}
            </div>
          )}
        </div>
        <svg viewBox="0 0 400 640" className="w-full h-auto select-none mt-1" role="group" aria-label={`مراحل ${isl.name}`}>
          <rect width="400" height="640" fill="#38c5e0" /><Waves w={400} h={640} />
          <IslandShape cx={200} cy={320} rx={170} ry={265} seed={isl.id * 1.3} grass={art.grass} dark={art.dark} />
          <IslandShape cx={360} cy={80} rx={34} ry={24} seed={2} grass={art.grass} dark={art.dark} />
          <IslandShape cx={40} cy={600} rx={30} ry={20} seed={4} grass={art.grass} dark={art.dark} />
          <Palm x={355} y={82} /><Palm x={38} y={600} s={0.8} />
          {[[70, 420], [320, 560], [330, 360], [80, 220], [250, 90], [60, 300], [210, 560]].map(([x, y], i) => i % 2 ? <Palm key={i} x={x} y={y} s={1.2} /> : <Bush key={i} x={x} y={y} s={1.3} />)}
          {art.deco.map((d, j) => <text key={j} x={[210, 330, 70, 220][j]} y={[400, 150, 160, 290][j]} fontSize="34" textAnchor="middle">{d}</text>)}
          <path d={`M${nodes.map(([x, y]) => `${x},${y}`).join(' L')}`} fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="2 14" strokeLinecap="round" strokeLinejoin="round" />
          <image href="img/chest.webp" x={130} y={20} width="92" height="87" className={got ? 'chest-open' : ''} opacity={got ? 1 : 0.85} />
          {bank.stages.map((s, k) => {
            const rec = p.stages[stageKey(island, s.id)];
            const open = isStageOpen(p, island, s.id);
            const state = rec?.done ? 'done' : !open ? 'locked' : 'current';
            const [x, y] = nodes[k];
            const right = x < 200;
            return (
              <g key={s.id}>
                <Node x={x} y={y} state={state} label={`${s.name}${open ? '' : ' (مقفلة)'}`} onClick={() => { sfx.tap(); onStage(s.id); }} />
                <g transform={`translate(${right ? x + 26 : x - 26} ${y})`} style={{ pointerEvents: 'none' }}>
                  <rect x={right ? 0 : -132} y={-22} width="132" height={rec ? 44 : 30} rx="10" fill="#fff" opacity=".93" />
                  <text x={right ? 66 : -66} y={-2} textAnchor="middle" fontFamily="Tajawal" fontWeight="800" fontSize="13" fill="#3b2a12">{s.emoji} {s.name}</text>
                  {rec && <text x={right ? 66 : -66} y={16} textAnchor="middle" fontSize="12">{'⭐'.repeat(rec.stars)}{'☆'.repeat(3 - rec.stars)}</text>}
                </g>
                {state === 'current' && <text x={x} y={y + 44} fontSize="28" textAnchor="middle" className="bob">{avatarOf(st.avatar).emoji}</text>}
              </g>
            );
          })}
        </svg>
        <p className="text-center font-extrabold text-white drop-shadow -mt-1">{got ? '🗝️ حصلتَ على المفتاحِ الذهبيّ لهذه الجزيرة!' : 'اضغطِ الدبّوسَ الأحمر «العب» لتبدأ المرحلة'}</p>
        <div className="grid grid-cols-5 gap-1 mt-2">
          {bank.stages.map(s => { const rec = p.stages[stageKey(island, s.id)]; return (
            <div key={s.id} className="rounded-xl bg-white/85 p-1 text-center text-[11px] font-bold">{s.emoji}<br />{rec ? <Stars n={rec.stars} size="text-[10px]" /> : '—'}</div>); })}
        </div>
      </div>
    </div>
  );
}
