import type { ReactNode } from 'react';
import type { Student } from './types';
import { hasTitle, overallPercent, totalPoints, totalStars } from './store';

export const AVATARS = [
  { id: 'sci-b', emoji: '🧑🏻‍🔬', name: 'العالِم الصغير', bg: '#4fc3f7' },
  { id: 'sci-g', emoji: '👩🏻‍🔬', name: 'العالِمة الصغيرة', bg: '#f48fb1' },
  { id: 'adv', emoji: '🤠', name: 'المغامر', bg: '#ffb74d' },
  { id: 'exp-g', emoji: '🧕🏻', name: 'المستكشفة', bg: '#ce93d8' },
  { id: 'astro', emoji: '🧑🏻‍🚀', name: 'رائد الفضاء', bg: '#90a4ae' },
  { id: 'pirate', emoji: '🦜', name: 'الببغاء الذكي', bg: '#81c784' },
  { id: 'detective', emoji: '🕵🏻', name: 'المحقّق', bg: '#a1887f' },
  { id: 'robot', emoji: '🤖', name: 'الروبوت', bg: '#64b5f6' },
];
export const avatarOf = (id: string) => AVATARS.find(a => a.id === id) ?? AVATARS[0];
export const AR = (n: number | string) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);

export function Avatar({ id, size = 48, ring = false }: { id: string; size?: number; ring?: boolean }) {
  const a = avatarOf(id);
  return (
    <span className={`inline-grid place-items-center rounded-full shrink-0 ${ring ? 'ring-4 ring-white shadow-lg' : ''}`}
      style={{ width: size, height: size, background: a.bg, fontSize: size * 0.6 }} aria-label={a.name} role="img">{a.emoji}</span>
  );
}

export function Btn({ children, onClick, color = 'bg-amber-400 text-amber-950', className = '', disabled, ...rest }:
  { children: ReactNode; onClick?: () => void; color?: string; className?: string; disabled?: boolean; 'aria-label'?: string; title?: string }) {
  return <button {...rest} disabled={disabled} onClick={onClick}
    className={`btn3d rounded-2xl px-5 py-3 font-extrabold text-lg disabled:opacity-50 ${color} ${className}`}>{children}</button>;
}

export function TopBar({ st, onBack, backLabel = 'رجوع', sound, onSound, title, sem, mode3d, onMode }:
  { st?: Student; onBack?: () => void; backLabel?: string; sound: boolean; onSound: () => void; title?: string; sem?: number; mode3d?: boolean; onMode?: () => void }) {
  const p = st?.progress;
  return (
    <header className="sticky top-0 z-30 bg-sky-950/80 backdrop-blur text-white px-3 py-2 flex items-center gap-2 shadow-lg">
      {onBack && <button onClick={onBack} className="rounded-xl bg-white/15 px-3 py-2 font-bold text-sm" aria-label={backLabel}>➜ {backLabel}</button>}
      {st && <Avatar id={st.avatar} size={38} />}
      <div className="min-w-0 flex-1">
        <div className="font-extrabold truncate leading-tight">{title ?? st?.name}{p && sem && hasTitle(p, sem) && <span className="mr-1 text-amber-300 text-xs">🎓 العالم الصغير</span>}{sem && <span className="mr-1 text-sky-200 text-xs">• الفصل {sem === 1 ? 'الأول' : 'الثاني'}</span>}</div>
        {p && (
          <div className="flex items-center gap-2 mt-1" title="نسبة إنجاز المغامرة">
            <div className="h-2.5 flex-1 rounded-full bg-white/20 overflow-hidden max-w-56">
              <div className="h-full bg-gradient-to-l from-amber-300 to-lime-400 transition-all" style={{ width: overallPercent(p, sem) + '%' }} />
            </div>
            <span className="text-xs font-bold">{AR(overallPercent(p, sem))}٪</span>
          </div>
        )}
      </div>
      {p && (
        <div className="flex gap-1.5 text-sm font-extrabold">
          <span className="rounded-xl bg-white/15 px-2 py-1" title="النقاط">💰 {AR(totalPoints(p))}</span>
          <span className="rounded-xl bg-white/15 px-2 py-1" title="النجوم">⭐ {AR(totalStars(p))}</span>
          <span className="rounded-xl bg-white/15 px-2 py-1" title="المفاتيح الذهبية">🗝️ {AR(p.keys.length)}</span>
        </div>
      )}
      {onMode && <button onClick={onMode} className="rounded-xl bg-white/15 h-10 px-2 text-sm font-bold" aria-label={mode3d ? 'التبديل إلى وضع الأسئلة فقط' : 'التبديل إلى المغامرة ثلاثية الأبعاد'} title={mode3d ? 'مغامرة ثلاثية الأبعاد (اضغط لوضع الأسئلة فقط)' : 'وضع الأسئلة فقط (اضغط للمغامرة ثلاثية الأبعاد)'}>{mode3d ? '🎮 3D' : '📝'}</button>}
      <button onClick={onSound} className="rounded-xl bg-white/15 w-10 h-10 text-lg" aria-label={sound ? 'إيقاف الصوت' : 'تشغيل الصوت'}>{sound ? '🔊' : '🔇'}</button>
    </header>
  );
}

export function Stars({ n, size = 'text-2xl' }: { n: number; size?: string }) {
  return <span className={size} aria-label={`${n} نجوم`}>{[0, 1, 2].map(i => <span key={i} className={i < n ? '' : 'opacity-25 grayscale'}>⭐</span>)}</span>;
}
