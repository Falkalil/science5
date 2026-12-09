import { useEffect, useState } from 'react';
import type { Bank, Question } from './types';
import type { StageResult } from './store';
import { QuestionView, typeLabel } from './Questions';
import { confetti, sfx } from './fx';
import { AR } from './ui';

const CHEERS = ['أحسنت يا بطل! 🎉', 'رائع! أنت عالمٌ صغير 🔬', 'إجابةٌ ذهبية! 🏅', 'ممتاز! اقتربتَ من الكنز 💎', 'عبقري! 🌟', 'برافو! 🦜'];

/** سؤال واحد: محاولة أولى، تلميح ومحاولة ثانية، ثم التفسير */
export function QuestionCard({ bank, q, index, total, onDone, compact = false }:
  { bank: Bank; q: Question; index: number; total: number; onDone: (firstOk: boolean, ok: boolean) => void; compact?: boolean }) {
  const [attempt, setAttempt] = useState(1);
  const [phase, setPhase] = useState<'ask' | 'wrong' | 'right' | 'reveal'>('ask');
  const [firstOk, setFirstOk] = useState(false);
  const [cheer, setCheer] = useState('');
  const lesson = bank.lessons.find(l => l.id === q.lesson)!;
  useEffect(() => { setAttempt(1); setPhase('ask'); setFirstOk(false); }, [q.id]);

  const submit = (ok: boolean) => {
    if (attempt === 1) setFirstOk(ok);
    if (ok) { setCheer(CHEERS[(Math.random() * CHEERS.length) | 0]); sfx.good(); confetti(60); setPhase('right'); }
    else { sfx.bad(); setPhase(attempt === 1 ? 'wrong' : 'reveal'); }
  };
  return (
    <div key={q.id + attempt} className={`card p-4 sm:p-6 fade-in ${phase === 'wrong' || phase === 'reveal' ? 'shake' : ''} ${compact ? 'max-h-[82vh] overflow-y-auto' : ''}`}>
      <div className="flex flex-wrap items-center gap-2 mb-2 text-sm">
        <span className="rounded-full bg-sky-100 text-sky-900 px-3 py-1 font-extrabold">{typeLabel(q)}</span>
        <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 font-bold">{lesson.title.replace(/^الدرس [^:]+:\s*/, '')}</span>
        <span className="mr-auto text-amber-900/60 font-bold">سؤال {AR(index + 1)} / {AR(total)}</span>
      </div>
      <h2 className="text-xl sm:text-2xl font-extrabold leading-relaxed mb-4">{q.q}</h2>
      <QuestionView q={q} done={phase === 'right'} reveal={phase === 'reveal'} locked={phase !== 'ask'} onSubmit={submit} />
      {phase === 'right' && (
        <div className="mt-4 rounded-2xl bg-green-50 border-4 border-green-400 p-4 pop">
          <div className="text-2xl font-extrabold text-green-800">{cheer} <span className="text-amber-600">+١٠</span></div>
          <p className="mt-1 leading-relaxed text-green-950">📘 {q.exp}</p>
        </div>
      )}
      {phase === 'wrong' && (
        <div className="mt-4 rounded-2xl bg-amber-50 border-4 border-amber-400 p-4 pop">
          <div className="text-xl font-extrabold text-amber-800">لا بأس، حاول مرّةً أخرى! 💪</div>
          <p className="mt-1 leading-relaxed">💡 {q.hint}</p>
        </div>
      )}
      {phase === 'reveal' && (
        <div className="mt-4 rounded-2xl bg-sky-50 border-4 border-sky-400 p-4 pop">
          <div className="text-xl font-extrabold text-sky-800">تعلّمْ معي 🦉 الإجابةُ الصحيحةُ ظاهرةٌ باللونِ الأخضر</div>
          <p className="mt-1 leading-relaxed">📘 {q.exp}</p>
        </div>
      )}
      <div className="mt-4 flex gap-3">
        {phase === 'wrong' && <button onClick={() => { setAttempt(2); setPhase('ask'); }} className="btn3d flex-1 rounded-2xl bg-amber-400 text-amber-950 font-extrabold text-xl py-3">🔁 أعِدِ المحاولة</button>}
        {(phase === 'right' || phase === 'reveal') && <button onClick={() => onDone(firstOk, phase === 'right')} autoFocus className="btn3d flex-1 rounded-2xl bg-green-600 text-white font-extrabold text-xl py-3">{index + 1 >= total ? '🏁 النتيجة' : compact ? '🏃 تابعِ الركض' : 'التالي ⬅'}</button>}
      </div>
    </div>
  );
}

/** يجمع نتيجة المرحلة */
export function useStageScore(total: number) {
  const [res, setRes] = useState<StageResult>({ correctFirst: 0, total, points: 0, perLesson: {} });
  const record = (q: Question, firstOk: boolean, ok: boolean) => setRes(r => {
    const pl = { ...r.perLesson }; const cur = pl[q.lesson] ?? { c: 0, w: 0 };
    pl[q.lesson] = firstOk ? { ...cur, c: cur.c + 1 } : { ...cur, w: cur.w + 1 };
    return { ...r, perLesson: pl, correctFirst: r.correctFirst + (firstOk ? 1 : 0), points: r.points + (ok ? 10 : 0) };
  });
  return [res, record, setRes] as const;
}

/* الوضع الكلاسيكي (بدون حركة) */
export function Play({ bank, questions, title, onFinish, onQuit }:
  { bank: Bank; questions: Question[]; title: string; theme?: string; avatar?: string; onFinish: (r: StageResult) => void; onQuit: () => void }) {
  const [i, setI] = useState(0);
  const [res, record] = useStageScore(questions.length);
  const [pending, setPending] = useState<StageResult | null>(null);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [i]);
  useEffect(() => { if (pending) onFinish(res); }, [pending]); // eslint-disable-line
  const q = questions[i];
  return (
    <div className="min-h-full ocean relative pb-10">
      <div className="wave" />
      <div className="relative max-w-3xl mx-auto px-3 pt-3">
        <div className="flex items-center gap-2 text-white mb-3">
          <button onClick={onQuit} className="rounded-xl bg-white/20 px-3 py-2 font-bold text-sm">✖ خروج</button>
          <div className="flex-1 font-extrabold truncate">{title}</div>
          <div className="rounded-xl bg-amber-400 text-amber-950 px-3 py-1 font-extrabold">💰 {AR(res.points)}</div>
        </div>
        <div className="flex gap-1 mb-3" aria-label={`السؤال ${i + 1} من ${questions.length}`}>
          {questions.map((_, k) => <div key={k} className={`h-3 flex-1 rounded-full ${k < i ? 'bg-lime-400' : k === i ? 'bg-amber-300 animate-pulse' : 'bg-white/30'}`} />)}
        </div>
        <QuestionCard bank={bank} q={q} index={i} total={questions.length} onDone={(f, ok) => {
          record(q, f, ok);
          if (i + 1 >= questions.length) setPending(res); else setI(i + 1);
        }} />
      </div>
    </div>
  );
}
