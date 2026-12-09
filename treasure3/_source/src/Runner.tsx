import { useEffect, useRef, useState } from 'react';
import type { Bank, Question } from './types';
import type { StageResult } from './store';
import { Runner as Engine } from './runner3d';
import { QuestionCard, useStageScore } from './Play';
import { sfx } from './fx';
import { AR, avatarOf } from './ui';

/** مرحلة الركض ثلاثية الأبعاد: الأسئلة داخل صناديق الكنز على الطريق */
export function RunnerStage({ bank, questions, title, theme, avatar, onFinish, onQuit }:
  { bank: Bank; questions: Question[]; title: string; theme: string; avatar: string; onFinish: (r: StageResult) => void; onQuit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const eng = useRef<Engine | null>(null);
  const [qi, setQi] = useState<number | null>(null);
  const [coins, setCoins] = useState(0);
  const [prog, setProg] = useState(0);
  const [hit, setHit] = useState(0);
  const [done, setDone] = useState(false);
  const [help, setHelp] = useState(true);
  const [res, record] = useStageScore(questions.length);
  const resRef = useRef(res); resRef.current = res;
  const coinsRef = useRef(0); coinsRef.current = coins;

  useEffect(() => {
    const e = new Engine(canvas.current!, {
      theme, color: avatarOf(avatar).bg, crates: questions.length,
      onCrate: i => { sfx.tap(); setQi(i); },
      onCoin: n => { setCoins(c => { if (n > c) sfx.tap(); return n; }); },
      onHit: () => { sfx.bad(); setHit(h => h + 1); },
      onProgress: setProg,
      onFinish: () => { sfx.win(); setDone(true); },
    });
    eng.current = e;
    const t = setTimeout(() => setHelp(false), 4500);
    return () => { clearTimeout(t); e.dispose(); eng.current = null; };
  }, []); // eslint-disable-line

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => { const r = resRef.current; onFinish({ ...r, points: r.points + coinsRef.current }); }, 1800);
    return () => clearTimeout(t);
  }, [done]); // eslint-disable-line

  const answered = Object.values(res.perLesson).reduce((a, v) => a + v.c + v.w, 0);
  return (
    <div className="fixed inset-0 bg-sky-300 overflow-hidden select-none">
      <div className="absolute inset-0"><canvas ref={canvas} className="w-full h-full block" aria-label="مرحلة الركض: حرّكِ المستكشفَ يمينًا ويسارًا واقفزْ" /></div>

      {/* الشريط العلوي */}
      <div className="absolute top-0 inset-x-0 p-2 flex items-center gap-2 text-white">
        <button onClick={onQuit} className="rounded-xl bg-black/35 px-3 py-2 font-bold text-sm backdrop-blur">✖ خروج</button>
        <div className="flex-1 min-w-0">
          <div className="font-extrabold truncate drop-shadow text-sm sm:text-base">{title}</div>
          <div className="h-2.5 rounded-full bg-black/25 overflow-hidden mt-1"><div className="h-full bg-gradient-to-l from-amber-300 to-lime-400 transition-all" style={{ width: prog * 100 + '%' }} /></div>
        </div>
        <div className={`rounded-xl bg-amber-400 text-amber-950 px-3 py-1.5 font-extrabold ${hit ? 'shake' : ''}`} key={hit}>🪙 {AR(coins)}</div>
        <div className="rounded-xl bg-white/90 text-sky-900 px-3 py-1.5 font-extrabold">❓ {AR(answered)}/{AR(questions.length)}</div>
      </div>

      {help && qi === null && !done && (
        <div className="absolute top-20 inset-x-0 flex justify-center pointer-events-none">
          <div className="rounded-2xl bg-black/55 text-white px-4 py-2 font-bold text-center fade-in">
            🏃 اسحبْ يمينًا أو يسارًا لتغيّرَ الطريق، واسحبْ للأعلى أو المسْ لتقفز<br />
            <span className="text-amber-300">اجمعِ العملات 🪙 وافتحْ صناديقَ الكنزِ بالإجابة!</span>
          </div>
        </div>
      )}

      {/* أزرار التحكم */}
      {qi === null && !done && (
        <div className="ctl absolute bottom-4 inset-x-0 flex justify-between items-end px-4 pointer-events-none">
          <div className="flex gap-3 pointer-events-auto" dir="ltr">
            <button aria-label="يسار" onPointerDown={e => { e.preventDefault(); eng.current?.left(); }} className="btn3d w-16 h-16 rounded-full bg-white/85 text-3xl font-black text-sky-900">◀</button>
            <button aria-label="يمين" onPointerDown={e => { e.preventDefault(); eng.current?.right(); }} className="btn3d w-16 h-16 rounded-full bg-white/85 text-3xl font-black text-sky-900">▶</button>
          </div>
          <button aria-label="قفز" onPointerDown={e => { e.preventDefault(); eng.current?.jump(); }} className="pointer-events-auto btn3d w-20 h-20 rounded-full bg-amber-400 text-amber-950 text-xl font-black">⤒<br /><span className="text-sm">قفز</span></button>
        </div>
      )}

      {/* السؤال داخل صندوق الكنز */}
      {qi !== null && qi < questions.length && (
        <div className="absolute inset-0 bg-black/35 flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-2xl pop">
            <div className="text-center text-white font-extrabold text-lg drop-shadow mb-1">🧰 صندوقُ كنز! أجبْ لتفتحَه</div>
            <QuestionCard compact bank={bank} q={questions[qi]} index={qi} total={questions.length} onDone={(f, ok) => {
              record(questions[qi], f, ok); setQi(null); eng.current?.resume();
            }} />
          </div>
        </div>
      )}

      {done && (
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center pop"><img src="img/chest.webp" alt="" className="w-56 mx-auto chest-open drop-shadow-2xl" /><div className="text-4xl font-extrabold text-white drop-shadow-lg">وصلتَ إلى الكنز! 🎉</div></div>
        </div>
      )}
    </div>
  );
}
