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
        <div className="text-7xl bob" aria-hidden>🏴‍☠️</div>
        <h1 className="text-4xl sm:text-5xl font-extrabold drop-shadow-lg mt-2">رحلة صائدي الكنز</h1>
        <p className="text-xl font-bold text-amber-200 mt-1">مغامرة علماء المستقبل – علوم الصف الثالث الابتدائي</p>
        <div className="flex justify-center gap-3 text-5xl my-4" aria-hidden><span className="bob">🏝️</span><span className="bob" style={{ animationDelay: '.4s' }}>🗝️</span><span className="bob" style={{ animationDelay: '.8s' }}>💎</span></div>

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

export function WorldMap({ bank, st, sem, onIsland, onAvatar }: { bank: Bank; st: Student; sem: number; onIsland: (id: number) => void; onAvatar: () => void }) {
  const p = st.progress;
  const FINAL = finalOf(sem);
  const semName = sem === 1 ? 'الأول' : 'الثاني';
  const all = [...bank.islands.filter(i => i.sem === sem).map(i => ({ id: i.id, name: i.name, emoji: i.emoji, unit: i.unit, sem: i.sem })),
    { id: FINAL, name: `جزيرة كنز الفصل ${semName}`, emoji: '💎', unit: `التحدّي النهائي – وحدات الفصل ${semName}`, sem: 0 }];
  const current = all.find(i => isIslandOpen(p, i.id) && !(isFinal(i.id) ? hasTitle(p, sem) : p.keys.includes(i.id)))?.id ?? FINAL;
  return (
    <div className="min-h-full ocean relative overflow-hidden pb-16">
      <div className="wave" />
      <div className="relative max-w-3xl mx-auto px-3 pt-4">
        <div className="card p-3 flex items-center gap-3 mb-4">
          <button onClick={onAvatar} title="تغيير الشخصية"><Avatar id={st.avatar} size={56} ring /></button>
          <div className="flex-1">
            <b className="text-lg">🗺️ خريطةُ الكنز</b>
            <p className="text-sm font-bold text-amber-900/80">الفصل الدراسي {semName}: اجمعِ المفاتيحَ الذهبيّةَ الثلاثة لتفتحَ جزيرةَ الكنز!</p>
            <div className="flex gap-1 mt-1" aria-label="المفاتيح الذهبية">{SEM_ISLANDS[sem].map(k => <span key={k} className={`text-2xl ${p.keys.includes(k) ? '' : 'opacity-25 grayscale'}`}>🗝️</span>)}</div>
          </div>
        </div>

        <div className="relative">
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 700" preserveAspectRatio="none" aria-hidden>
            <path d="M70 60 C 20 140, 20 200, 30 250 S 80 380, 70 440 S 30 560, 50 660"
              fill="none" stroke="#fff8e1" strokeWidth="1.6" className="trail" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 6 }} />
          </svg>
          <div className="relative grid gap-6">
            {all.map((isl, k) => {
              const open = isIslandOpen(p, isl.id);
              const done = isFinal(isl.id) ? hasTitle(p, sem) : p.keys.includes(isl.id);
              const stars = [1, 2, 3, 4, 5].reduce((a, s) => a + (p.stages[stageKey(isl.id, s)]?.stars ?? 0), 0);
              const left = k % 2 === 1;
              return (
                <div key={isl.id} className={`flex ${left ? 'justify-start' : 'justify-end'} ${isFinal(isl.id) ? '!justify-center' : ''}`}>
                  <button disabled={!open} onClick={() => { sfx.tap(); onIsland(isl.id); }} aria-label={`${isl.name}${open ? '' : ' (مقفلة)'}`}
                    className={`relative w-60 sm:w-72 aspect-[4/3] island-blob ${open ? 'hover:scale-105' : 'locked'} transition`}>
                    <div className="absolute inset-0 grid place-items-center content-center">
                      <div className={`text-6xl sm:text-7xl ${isl.id === current ? 'bob' : ''}`}>{open ? isl.emoji : '🔒'}</div>
                      <div className="mt-1 rounded-xl bg-white/90 px-3 py-1 shadow font-extrabold text-amber-950">{isl.name}</div>
                      <div className="text-xs font-bold text-white drop-shadow mt-1">{isl.sem ? `الفصل الدراسي ${isl.sem === 1 ? 'الأول' : 'الثاني'}` : isl.unit}</div>
                    </div>
                    {!isFinal(isl.id) && open && <div className="absolute -bottom-2 inset-x-0 text-center text-sm font-extrabold text-white drop-shadow">⭐ {AR(stars)} / {AR(15)}</div>}
                    {done && <div className="absolute top-2 left-4 text-4xl pop" title="تمّ الحصول على المفتاح">{isFinal(isl.id) ? '🏆' : '🗝️'}</div>}
                    {isl.id === current && <div className="absolute -top-3 right-6 pop"><Avatar id={st.avatar} size={46} ring /></div>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───── الجزيرة ومراحلها الخمس ───── */
export function IslandView({ bank, st, island, onStage }: { bank: Bank; st: Student; island: number; onStage: (s: number) => void }) {
  const isl = bank.islands.find(i => i.id === island)!;
  const p = st.progress;
  const [showLessons, setShowLessons] = useState(false);
  const lessons = bank.lessons.filter(l => l.island === island);
  return (
    <div className={`min-h-full theme-${isl.theme} pb-12`}>
      <div className="max-w-3xl mx-auto px-3 pt-4">
        <div className="card p-4 text-center">
          <div className="text-6xl bob">{isl.emoji}</div>
          <h2 className="text-3xl font-extrabold mt-1">{isl.name}</h2>
          <p className="font-bold text-amber-900/80">{isl.unit} • الفصل الدراسي {isl.sem === 1 ? 'الأول' : 'الثاني'}</p>
          <button onClick={() => setShowLessons(v => !v)} className="mt-2 text-sky-800 font-extrabold underline">📚 دروسُ الجزيرة ({AR(lessons.length)}) {showLessons ? '▲' : '▼'}</button>
          {showLessons && (
            <div className="mt-2 text-right grid gap-2 fade-in">
              {isl.chapters.map(ch => (
                <div key={ch} className="rounded-xl bg-amber-50 p-2">
                  <b>{ch}</b>
                  <ul className="list-disc pr-5">{lessons.filter(l => l.chapter === ch).map(l => <li key={l.id}>{l.title} <span className="text-xs text-amber-800">(ص {AR(l.pages[0])}–{AR(l.pages[1])})</span></li>)}</ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <ol className="relative mt-6 grid gap-5">
          {bank.stages.map((s, k) => {
            const rec = p.stages[stageKey(island, s.id)];
            const open = isStageOpen(p, island, s.id);
            const isNext = open && !rec?.done;
            return (
              <li key={s.id} className={`flex ${k % 2 ? 'justify-start' : 'justify-end'}`}>
                <button disabled={!open} onClick={() => { sfx.tap(); onStage(s.id); }}
                  className={`btn3d w-72 max-w-full rounded-3xl p-3 flex items-center gap-3 text-right ${open ? 'bg-white' : 'bg-white/60 locked'} ${isNext ? 'glow' : ''}`}>
                  <span className={`grid place-items-center w-16 h-16 rounded-full text-4xl shrink-0 ${s.id === 5 ? 'bg-amber-300' : 'bg-sky-100'}`}>{open ? (s.id === 5 && rec?.done ? '🧰' : s.emoji) : '🔒'}</span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-lg">{AR(s.id)}. {s.name}</b>
                    <span className="block text-sm text-amber-900/80">{s.desc}</span>
                    {rec ? <span className="flex items-center gap-2"><Stars n={rec.stars} size="text-lg" /><span className="text-xs font-bold">أفضل نتيجة {AR(rec.best)}٪</span></span>
                      : <span className="text-xs font-bold text-sky-800">{open ? 'ابدأ الآن!' : 'أكملِ المرحلةَ السابقة'}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="text-center mt-6">
          <div className={`inline-block text-7xl ${p.keys.includes(island) ? 'chest-open' : 'locked'}`}>{p.keys.includes(island) ? '🗝️' : '🧰'}</div>
          <p className="font-extrabold text-white drop-shadow">{p.keys.includes(island) ? 'حصلتَ على المفتاحِ الذهبيّ لهذه الجزيرة!' : 'اجتزْ مرحلةَ الكنزِ لتحصلَ على المفتاحِ الذهبيّ'}</p>
        </div>
      </div>
    </div>
  );
}

/* ───── جزيرة الكنز الأعظم ───── */
export function FinalIsland({ st, sem, onStart }: { st: Student; sem: number; onStart: () => void }) {
  const rec = st.progress.stages[stageKey(finalOf(sem), 1)];
  const won = hasTitle(st.progress, sem);
  return (
    <div className="min-h-full theme-final pb-12">
      <div className="max-w-2xl mx-auto px-3 pt-6 text-center">
        <div className="text-8xl chest-open">💎</div>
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
      <div className="text-5xl">🏆</div>
      <div className="text-xl font-bold">شهادةُ تقدير</div>
      <div className="text-3xl font-extrabold text-amber-800 my-1">العالم الصغير</div>
      <div className="flex justify-center items-center gap-2 text-2xl font-extrabold"><Avatar id={st.avatar} size={44} />{st.name}</div>
      <p className="font-bold mt-1">أنهى رحلةَ صائدي الكنزِ وراجعَ جميعَ دروسِ العلومِ للصفِّ الثالث – الفصل الدراسي {sem === 1 ? 'الأول' : 'الثاني'} 🎉</p>
      <p className="text-sm mt-1">💰 {AR(totalPoints(st.progress))} نقطة • 🗝️ ٣ مفاتيح ذهبيّة</p>
    </div>
  );
}
