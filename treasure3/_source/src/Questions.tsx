import { useMemo, useState } from 'react';
import type { Question } from './types';
import { shuffle } from './bank';
import { sfx } from './fx';
import { AR } from './ui';

export interface QProps { q: Question; done: boolean; reveal: boolean; locked: boolean; onSubmit: (ok: boolean) => void }

const TYPE_LABEL: Record<string, string> = {
  pic: '📷 لاحظِ الصورة', tf: '✅ صح أم خطأ؟', mcq: '🎯 اختر الإجابة الصحيحة', fill: '✍️ أكمل العبارة',
  error: '🔎 اكتشف الخطأ', order: '🔢 رتّب المراحل', sort: '🗂️ صنّف العناصر', match: '🔗 صِل بين العمودين',
};
export const typeLabel = (q: Question) => (q.stage === 4 && q.type === 'mcq' ? '🧠 موقف يحتاج تفكيرًا' : TYPE_LABEL[q.type]);

const optBase = 'w-full text-right rounded-2xl border-4 px-4 py-3 text-lg font-bold transition btn3d';
const optState = (sel: boolean, correct: boolean, show: boolean, locked = show) =>
  show && correct ? 'bg-green-100 border-green-500 text-green-900'
    : locked && sel && !correct ? 'bg-red-100 border-red-400 text-red-900'
      : sel ? 'bg-amber-100 border-amber-500' : 'bg-white border-amber-200 hover:border-amber-400';

/* اختيار من متعدد / اكتشف الخطأ / أكمل العبارة */
export function Choice({ q, done, reveal, locked, onSubmit }: QProps) {
  const [sel, setSel] = useState<number | null>(null);
  const show = done || reveal;
  return (
    <div className="grid gap-3">
      {q.type === 'fill' && <p className="text-sm text-amber-900/70 font-bold">اختر الكلمةَ المناسبةَ للفراغ:</p>}
      {q.o!.map((o, i) => (
        <button key={i} disabled={locked} onClick={() => { sfx.tap(); setSel(i); onSubmit(i === q.a); }}
          className={`${optBase} ${optState(sel === i, i === q.a, show, locked)}`}>
          <span className="inline-grid place-items-center w-8 h-8 ml-2 rounded-full bg-amber-200 text-amber-900 text-base">{'أبجد'[i] ?? AR(i + 1)}</span>{o}
        </button>
      ))}
    </div>
  );
}

/* صح أو خطأ */
export function TrueFalse({ q, done, reveal, locked, onSubmit }: QProps) {
  const [sel, setSel] = useState<boolean | null>(null);
  const show = done || reveal;
  return (
    <div className="grid grid-cols-2 gap-4">
      {[true, false].map(v => (
        <button key={String(v)} disabled={locked} onClick={() => { sfx.tap(); setSel(v); onSubmit(v === q.a); }}
          className={`${optBase} text-center text-2xl py-6 ${optState(sel === v, v === q.a, show, locked)}`}>{v ? '✔️ صح' : '✖️ خطأ'}</button>
      ))}
    </div>
  );
}

/* سؤال الصورة: قد يكون فيه أكثر من إجابة صحيحة */
export function Picture({ q, done, reveal, locked, onSubmit }: QProps) {
  const [sel, setSel] = useState<number[]>([]);
  const ok = q.a as number[];
  const show = done || reveal;
  return (
    <div className="grid gap-3">
      <figure className="rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-sky-100">
        <img src={q.img} alt={q.caption} className="w-full max-h-72 object-cover object-top" loading="lazy" />
        <figcaption className="bg-white/90 px-3 py-1 text-sm font-bold">{q.caption} — من كتاب الطالب ص {AR(q.p ?? '')}</figcaption>
      </figure>
      <p className="text-sm font-bold text-amber-900/80">اختر كلَّ الإجاباتِ الصحيحة ثم اضغط «تحقّق»</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {q.o!.map((o, i) => (
          <button key={i} disabled={locked} onClick={() => { sfx.tap(); setSel(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]); }}
            className={`${optBase} ${optState(sel.includes(i), ok.includes(i), show)}`}>{sel.includes(i) ? '☑️ ' : '⬜ '}{o}</button>
        ))}
      </div>
      {!locked && <button disabled={!sel.length} onClick={() => onSubmit(sel.length === ok.length && sel.every(i => ok.includes(i)))}
        className="btn3d rounded-2xl bg-sky-600 text-white font-extrabold text-xl py-3 disabled:opacity-40">تحقّق ✔</button>}
    </div>
  );
}

/* ترتيب المراحل: اضغط العناصر بالترتيب الصحيح */
export function Order({ q, done, reveal, locked, onSubmit }: QProps) {
  const steps = q.steps!;
  const pool = useMemo(() => { let s = shuffle(steps.map((_, i) => i)); if (s.every((v, i) => v === i)) s = s.reverse(); return s; }, [q.id]);
  const [seq, setSeq] = useState<number[]>([]);
  const show = done || reveal;
  const list = reveal && !done ? steps.map((_, i) => i) : seq;
  return (
    <div className="grid gap-3">
      <p className="text-sm font-bold text-amber-900/80">اضغطِ البطاقاتِ بالترتيبِ الصحيح (من الأوّلِ إلى الأخير). للتراجع اضغطْ على بطاقةٍ في القائمة.</p>
      <ol className="grid gap-2 min-h-16 rounded-2xl border-4 border-dashed border-amber-300 p-2 bg-amber-50">
        {list.map((s, k) => (
          <li key={s}><button disabled={locked} onClick={() => setSeq(q2 => q2.filter(x => x !== s))}
            className={`w-full text-right rounded-xl px-3 py-2 font-bold ${show ? (s === k ? 'bg-green-100 border-2 border-green-500' : 'bg-red-100 border-2 border-red-400') : 'bg-white border-2 border-amber-300'}`}>
            <b className="inline-grid place-items-center w-7 h-7 ml-2 rounded-full bg-amber-400 text-amber-950">{AR(k + 1)}</b>{steps[s]}</button></li>
        ))}
        {!list.length && <li className="text-center text-amber-800/60 py-3">هنا يظهرُ ترتيبُك</li>}
      </ol>
      {!locked && (
        <div className="grid gap-2">
          {pool.filter(i => !seq.includes(i)).map(i => (
            <button key={i} onClick={() => { sfx.tap(); setSeq(s => [...s, i]); }} className={`${optBase} bg-white border-sky-200 hover:border-sky-400 text-base`}>{steps[i]}</button>
          ))}
        </div>
      )}
      {!locked && <button disabled={seq.length !== steps.length} onClick={() => onSubmit(seq.every((v, i) => v === i))}
        className="btn3d rounded-2xl bg-sky-600 text-white font-extrabold text-xl py-3 disabled:opacity-40">تحقّق ✔</button>}
    </div>
  );
}

/* التصنيف: اختر عنصرًا ثم اضغط على المجموعة */
const CAT_COLORS = ['bg-sky-100 border-sky-400', 'bg-lime-100 border-lime-500', 'bg-pink-100 border-pink-400', 'bg-violet-100 border-violet-400'];
export function Sort({ q, done, reveal, locked, onSubmit }: QProps) {
  const items = useMemo(() => shuffle(q.items!.map((it, i) => ({ t: it[0], c: it[1], i }))), [q.id]);
  const [place, setPlace] = useState<Record<number, number>>({});
  const [cur, setCur] = useState<number | null>(null);
  const show = done || reveal;
  const where = (i: number) => (reveal && !done ? q.items![i][1] : place[i]);
  const put = (c: number) => { if (cur === null) return; sfx.tap(); setPlace(p => ({ ...p, [cur]: c })); setCur(null); };
  const left = items.filter(x => where(x.i) === undefined);
  return (
    <div className="grid gap-3">
      <p className="text-sm font-bold text-amber-900/80">اضغطْ عنصرًا، ثمّ اضغطِ المجموعةَ التي ينتمي إليها.</p>
      <div className="flex flex-wrap gap-2 min-h-12">
        {left.map(x => (
          <button key={x.i} disabled={locked} onClick={() => { sfx.tap(); setCur(x.i); }}
            className={`rounded-full px-4 py-2 font-bold border-4 btn3d ${cur === x.i ? 'bg-amber-300 border-amber-600 scale-105' : 'bg-white border-amber-200'}`}>{x.t}</button>
        ))}
        {!left.length && !show && <span className="text-amber-800/70 font-bold">أحسنت! اضغطْ «تحقّق»</span>}
      </div>
      <div className={`grid gap-3 ${q.cats!.length > 2 ? 'sm:grid-cols-3' : 'grid-cols-2'}`}>
        {q.cats!.map((c, ci) => (
          <div key={ci} role="button" tabIndex={0} onClick={() => !locked && put(ci)} onKeyDown={e => e.key === 'Enter' && !locked && put(ci)}
            className={`rounded-2xl border-4 p-2 min-h-28 ${CAT_COLORS[ci % 4]} ${cur !== null ? 'ring-4 ring-amber-300 animate-pulse' : ''}`}>
            <div className="font-extrabold text-center mb-2">{c}</div>
            <div className="flex flex-wrap gap-1.5">
              {items.filter(x => where(x.i) === ci).map(x => (
                <button key={x.i} disabled={locked} onClick={e => { e.stopPropagation(); setPlace(p => { const n = { ...p }; delete n[x.i]; return n; }); }}
                  className={`rounded-full px-3 py-1 text-sm font-bold border-2 ${show ? (x.c === ci ? 'bg-green-200 border-green-600' : 'bg-red-200 border-red-500') : 'bg-white border-white'}`}>{x.t}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {!locked && <button disabled={left.length > 0} onClick={() => onSubmit(items.every(x => place[x.i] === x.c))}
        className="btn3d rounded-2xl bg-sky-600 text-white font-extrabold text-xl py-3 disabled:opacity-40">تحقّق ✔</button>}
    </div>
  );
}

/* صِل بين العمودين */
const PAIR_COLORS = ['#ffd54f', '#81d4fa', '#a5d6a7', '#f48fb1', '#ce93d8'];
export function Match({ q, done, reveal, locked, onSubmit }: QProps) {
  const pairs = q.pairs!;
  const right = useMemo(() => shuffle(pairs.map((_, i) => i)), [q.id]);
  const [links, setLinks] = useState<Record<number, number>>({}); // يسار -> يمين
  const [cur, setCur] = useState<number | null>(null);
  const show = done || reveal;
  const L = reveal && !done ? Object.fromEntries(pairs.map((_, i) => [i, i])) : links;
  const colorOf = (l: number) => PAIR_COLORS[Object.keys(L).map(Number).sort().indexOf(l) % PAIR_COLORS.length];
  const leftOfRight = (r: number) => Object.entries(L).find(([, v]) => v === r)?.[0];
  return (
    <div className="grid gap-3">
      <p className="text-sm font-bold text-amber-900/80">اضغطِ المصطلحَ ثمّ اضغطْ معناه.</p>
      <div className="grid grid-cols-[2fr_3fr] gap-3">
        <div className="grid gap-2 content-start">
          {pairs.map((p, i) => (
            <button key={i} disabled={locked} onClick={() => { sfx.tap(); setCur(i); setLinks(l => { const n = { ...l }; delete n[i]; return n; }); }}
              style={L[i] !== undefined ? { background: colorOf(i) } : undefined}
              className={`rounded-2xl border-4 px-2 py-3 font-extrabold btn3d ${cur === i ? 'border-amber-600 bg-amber-200' : 'border-white bg-white'} ${show && L[i] !== undefined ? (L[i] === i ? 'outline-4 outline-green-500' : 'outline-4 outline-red-500') : ''}`}>{p[0]}</button>
          ))}
        </div>
        <div className="grid gap-2 content-start">
          {right.map(r => {
            const l = leftOfRight(r);
            return (
              <button key={r} disabled={locked || cur === null} onClick={() => { if (cur === null) return; sfx.tap(); setLinks(x => { const n = Object.fromEntries(Object.entries(x).filter(([, v]) => v !== r)); return { ...n, [cur]: r }; }); setCur(null); }}
                style={l !== undefined ? { background: colorOf(Number(l)) } : undefined}
                className={`text-right rounded-2xl border-4 border-white bg-white px-3 py-2 text-sm font-bold leading-relaxed ${cur !== null && !show ? 'ring-2 ring-amber-400' : ''}`}>{pairs[r][1]}</button>
            );
          })}
        </div>
      </div>
      {!locked && <button disabled={Object.keys(links).length !== pairs.length} onClick={() => onSubmit(pairs.every((_, i) => links[i] === i))}
        className="btn3d rounded-2xl bg-sky-600 text-white font-extrabold text-xl py-3 disabled:opacity-40">تحقّق ✔</button>}
    </div>
  );
}

export function QuestionView(p: QProps) {
  switch (p.q.type) {
    case 'tf': return <TrueFalse {...p} />;
    case 'pic': return <Picture {...p} />;
    case 'order': return <Order {...p} />;
    case 'sort': return <Sort {...p} />;
    case 'match': return <Match {...p} />;
    default: return <Choice {...p} />;
  }
}
