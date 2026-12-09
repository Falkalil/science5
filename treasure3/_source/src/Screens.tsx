import { useState } from 'react';
import type { Bank, Student } from './types';
import { AR, AVATARS, Avatar, Btn, Stars } from './ui';
import { finalOf, hasTitle, isFinal, isIslandOpen, isStageOpen, overallPercent, SEM_ISLANDS, stageKey, totalPoints } from './store';
import { sfx } from './fx';

/* ───── الشاشة الافتتاحية واختيار المستكشف ───── */
export function Welcome({ students, onPick, onNew, onTeacher, onInstall }:
  { students: Student[]; onPick: (id: string) => void; onNew: (name: string) => void; onTeacher: () => void; onInstall?: () => void }) {
  const [name, setName] = useState('');
  const [q, setQ] = useState('');
  const list = students.filter(s => !s.demo && s.name.includes(q.trim()));
  return (
    <div className="min-h-full ocean relative overflow-hidden">
      <div className="wave" />
      <div className="relative max-w-3xl mx-auto px-4 py-6 text-center text-white">
        <img src="img/explorers.webp" alt="مستكشفون صغار يحملون عدسة مكبّرة ودورقًا ومنظارًا" className="mx-auto w-full max-w-sm drop-shadow-xl bob" />
        <h1 className="text-4xl sm:text-5xl font-extrabold drop-shadow-lg mt-2">رحلة صائدي الكنز</h1>
        <p className="text-xl font-bold text-amber-200 mt-1">مغامرة علماء المستقبل – علوم الصف الثالث الابتدائي</p>
        <div className="h-4" />

        <div className="card text-amber-950 p-5 text-right">
          <h2 className="text-2xl font-extrabold mb-3">👋 مَن المستكشفُ اليوم؟</h2>
          {students.filter(s => !s.demo).length > 6 && <input value={q} onChange={e => setQ(e.target.value)} placeholder="🔍 ابحث عن اسمك" className="w-full mb-3 rounded-xl border-2 border-amber-300 px-3 py-2 text-lg" />}
          {list.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-auto p-1">
              {list.map(s => (
                <button key={s.id} onClick={() => { sfx.tap(); onPick(s.id); }} className="btn3d flex items-center gap-2 rounded-2xl bg-amber-100 hover:bg-amber-200 p-2 text-right">
                  <Avatar id={s.avatar} size={44} />
                  <span className="min-w-0"><b className="block truncate">{s.name}</b><span className="text-sm">💰 {AR(totalPoints(s.progress))} • 🗝️ {AR(s.progress.keys.length)}</span></span>
                </button>
              ))}
            </div>
          ) : <p className="text-amber-900/70 font-bold">{q ? 'لا يوجد اسمٌ مطابق.' : 'لا يوجدُ مستكشفون بعد. اكتبْ اسمَك لتبدأ!'}</p>}
          <form className="mt-4 flex gap-2" onSubmit={e => { e.preventDefault(); if (name.trim()) { onNew(name.trim()); setName(''); } }}>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={40} placeholder="✏️ اكتبِ اسمَك الثلاثي" aria-label="اسم المستكشف الجديد"
              className="flex-1 min-w-0 rounded-xl border-2 border-amber-300 px-3 py-2 text-lg" />
            <Btn color="bg-green-600 text-white" disabled={!name.trim()}>ابدأ ⬅</Btn>
          </form>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Btn onClick={onTeacher} color="bg-white/90 text-sky-900">👩‍🏫 لوحة المعلم</Btn>
          {onInstall && <Btn onClick={onInstall} color="bg-white/90 text-sky-900">📲 ثبّت اللعبة</Btn>}
        </div>
        <p className="mt-6 text-sm text-white/80">تصميم: أ. فهد الشيخي • الأسئلة من كتاب الطالب – العلوم – الصف الثالث (الفصلان الأول والثاني)</p>
      </div>
    </div>
  );
}

export function AvatarPick({ name, current, onDone }: { name: string; current?: string; onDone: (a: string) => void }) {
  const [sel, setSel] = useState(current ?? '');
  return (
    <div className="min-h-full ocean relative">
      <div className="wave" />
      <div className="relative max-w-3xl mx-auto px-4 py-6">
        <div className="card p-5 text-center">
          <h2 className="text-3xl font-extrabold">أهلًا {name}! 🎒</h2>
          <p className="text-lg font-bold text-amber-900/80 mt-1">اخترْ شخصيّتَك للمغامرة</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {AVATARS.map(a => (
              <button key={a.id} onClick={() => { sfx.tap(); setSel(a.id); }}
                className={`btn3d rounded-3xl p-3 border-4 ${sel === a.id ? 'border-amber-500 bg-amber-100 glow' : 'border-transparent bg-white'}`}>
                <Avatar id={a.id} size={80} /><div className="font-extrabold mt-2">{a.name}</div>
              </button>
            ))}
          </div>
          <Btn className="mt-5 w-full text-2xl" color="bg-green-600 text-white" disabled={!sel} onClick={() => onDone(sel)}>🚢 أبحرْ إلى الجزر</Btn>
        </div>
      </div>
    </div>
  );
}

/* ───── خريطة الجزر ───── */
/* ───── اختيار الفصل الدراسي ───── */
export function SemesterPick({ bank, st, onPick }: { bank: Bank; st: Student; onPick: (sem: number) => void }) {
  const p = st.progress;
  return (
    <div className="min-h-full ocean relative overflow-hidden pb-12">
      <div className="wave" />
      <div className="relative max-w-3xl mx-auto px-4 pt-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white drop-shadow">🧭 اخترِ الفصلَ الدراسيّ</h2>
        <p className="text-lg font-bold text-amber-200 mt-1">لكلِّ فصلٍ خريطةُ كنزٍ خاصّةٌ به</p>
        <div className="grid sm:grid-cols-2 gap-5 mt-6">
          {[1, 2].map(sem => {
            const isl = bank.islands.filter(i => i.sem === sem);
            const keys = SEM_ISLANDS[sem].filter(i => p.keys.includes(i)).length;
            return (
              <button key={sem} onClick={() => { sfx.tap(); onPick(sem); }}
                className={`btn3d card p-5 text-right hover:scale-[1.02] transition border-8 ${sem === 1 ? 'border-lime-400' : 'border-sky-400'}`}>
                <div className="flex items-center gap-3">
                  <span className={`grid place-items-center w-20 h-20 rounded-3xl text-4xl font-extrabold text-white shrink-0 ${sem === 1 ? 'bg-lime-600' : 'bg-sky-600'}`}>{sem === 1 ? '١' : '٢'}</span>
                  <span><b className="block text-2xl">الفصل الدراسي {sem === 1 ? 'الأول' : 'الثاني'}</b>
                    <span className="text-sm font-bold text-amber-900/70">{AR(isl.reduce((a, i) => a + i.lessons.length, 0))} درسًا، و٣ جزر وجزيرة الكنز</span></span>
                </div>
                <ul className="mt-3 grid gap-1 font-bold">{isl.map(i => <li key={i.id}>{p.keys.includes(i.id) ? '🗝️' : i.emoji} {i.name}</li>)}<li>💎 جزيرة كنز الفصل {sem === 1 ? 'الأول' : 'الثاني'}</li></ul>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-3 flex-1 rounded-full bg-amber-100 overflow-hidden"><div className="h-full bg-gradient-to-l from-amber-400 to-lime-500" style={{ width: overallPercent(p, sem) + '%' }} /></div>
                  <span className="text-sm font-extrabold">{AR(overallPercent(p, sem))}٪</span><span className="text-sm">🗝️ {AR(keys)}/٣</span>{hasTitle(p, sem) && <span title="العالم الصغير">🎓</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { WorldMap, IslandView } from './Maps';

/* ───── جزيرة الكنز الأعظم ───── */
export function FinalIsland({ st, sem, onStart }: { st: Student; sem: number; onStart: () => void }) {
  const rec = st.progress.stages[stageKey(finalOf(sem), 1)];
  const won = hasTitle(st.progress, sem);
  return (
    <div className="min-h-full theme-final pb-12">
      <div className="max-w-2xl mx-auto px-3 pt-6 text-center">
        <img src="img/chest.webp" alt="صندوق الكنز" className="mx-auto w-56 chest-open drop-shadow-2xl" />
        <div className="card p-5 mt-3">
          <h2 className="text-3xl font-extrabold">جزيرةُ كنزِ الفصلِ {sem === 1 ? 'الأوّل' : 'الثاني'}</h2>
          <p className="text-lg font-bold mt-2">فتحتَ البوّابةَ بالمفاتيحِ الثلاثة! 🗝️×٣<br />أمامَك التحدّي الأخير: أسئلةٌ من جزرِ هذا الفصلِ كلِّها. أجبْ عن ٧٠٪ منها لتفوزَ بالكنزِ ولقبِ «العالم الصغير».</p>
          {rec && <p className="mt-2 font-bold">أفضلُ نتيجة: {AR(rec.best)}٪ <Stars n={rec.stars} size="text-lg" /></p>}
          {won && <Certificate st={st} sem={sem} />}
          <Btn className="mt-4 w-full text-2xl" color="bg-amber-500 text-amber-950" onClick={onStart}>{won ? '🔁 العب التحدّي مرّةً أخرى' : '⚔️ ابدأ التحدّي النهائي'}</Btn>
        </div>
      </div>
    </div>
  );
}

export function Certificate({ st, sem }: { st: Student; sem: number }) {
  return (
    <div className="mt-4 rounded-3xl border-8 border-double border-amber-500 bg-gradient-to-b from-amber-50 to-yellow-100 p-5 pop">
      <img src="img/chest.webp" alt="" className="mx-auto w-28" />
      <div className="text-xl font-bold">شهادةُ تقدير</div>
      <div className="text-3xl font-extrabold text-amber-800 my-1">العالم الصغير</div>
      <div className="flex justify-center items-center gap-2 text-2xl font-extrabold"><Avatar id={st.avatar} size={44} />{st.name}</div>
      <p className="font-bold mt-1">أنهى رحلةَ صائدي الكنزِ وراجعَ جميعَ دروسِ العلومِ للصفِّ الثالث – الفصل الدراسي {sem === 1 ? 'الأول' : 'الثاني'} 🎉</p>
      <p className="text-sm mt-1">💰 {AR(totalPoints(st.progress))} نقطة • 🗝️ ٣ مفاتيح ذهبيّة</p>
    </div>
  );
}
