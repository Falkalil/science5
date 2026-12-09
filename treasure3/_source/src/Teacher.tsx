import { useMemo, useState } from 'react';
import type { Bank, Settings, Student } from './types';
import { AR, Avatar, AVATARS, Btn, Stars } from './ui';
import { emptyProgress, FINAL_ISLAND, FINAL_ISLAND_2, hasTitle, overallPercent, stageKey, starsFor, totalPoints, totalStars, uid } from './store';

type Tab = 'students' | 'rank' | 'lessons' | 'reports';
const pct = (c: number, w: number) => (c + w ? Math.round((c / (c + w)) * 100) : 0);
const fmtDate = (t: number) => (t ? new Date(t).toLocaleDateString('ar-SA-u-nu-arab', { day: 'numeric', month: 'short' }) : '—');

export function Teacher({ bank, students, settings, onStudents, onSettings, onExit }:
  { bank: Bank; students: Student[]; settings: Settings; onStudents: (s: Student[]) => void; onSettings: (s: Settings) => void; onExit: () => void }) {
  const [ok, setOk] = useState(false);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  if (!ok) return (
    <div className="min-h-full ocean grid place-items-center p-4">
      <form className="card p-6 w-full max-w-sm text-center" onSubmit={e => { e.preventDefault(); if (pin.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))) === settings.pin) setOk(true); else { setErr(true); setPin(''); } }}>
        <div className="text-5xl">👩‍🏫</div>
        <h2 className="text-2xl font-extrabold mt-2">لوحة المعلم</h2>
        <p className="text-sm font-bold text-amber-900/70">أدخلِ الرمزَ السرّيّ (الافتراضي ١٢٣٤ – غيّرْه من «التقارير والإعدادات»)</p>
        <input autoFocus value={pin} onChange={e => { setPin(e.target.value); setErr(false); }} inputMode="numeric" type="password" aria-label="الرمز السري"
          className={`mt-3 w-full text-center text-2xl tracking-widest rounded-xl border-4 px-3 py-2 ${err ? 'border-red-400 shake' : 'border-amber-300'}`} />
        {err && <p className="text-red-700 font-bold mt-1">الرمزُ غيرُ صحيح</p>}
        <div className="flex gap-2 mt-4"><Btn className="flex-1" color="bg-sky-700 text-white">دخول</Btn><Btn onClick={onExit} color="bg-gray-200 text-gray-800">رجوع</Btn></div>
      </form>
    </div>
  );
  return <Dashboard bank={bank} students={students} settings={settings} onStudents={onStudents} onSettings={onSettings} onExit={onExit} />;
}

function Dashboard({ bank, students, settings, onStudents, onSettings, onExit }:
  { bank: Bank; students: Student[]; settings: Settings; onStudents: (s: Student[]) => void; onSettings: (s: Settings) => void; onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('students');
  const [detail, setDetail] = useState<string | null>(null);
  const [names, setNames] = useState('');
  const [msg, setMsg] = useState('');
  const hasDemo = students.some(s => s.demo);
  const real = students.filter(s => !s.demo);
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 3500); };

  const addNames = () => {
    const list = [...new Set(names.split(/\n|،|,/).map(s => s.trim()).filter(Boolean))];
    const existing = new Set(students.map(s => s.name));
    const add = list.filter(n => !existing.has(n)).map((n, k) => ({ id: uid(), name: n, avatar: '', created: Date.now() + k, progress: emptyProgress() }));
    onStudents([...students, ...add]); setNames(''); flash(`أُضيف ${AR(add.length)} طالب${list.length > add.length ? ` (${AR(list.length - add.length)} اسم موجود مسبقًا)` : ''}`);
  };
  const reset = (id: string) => { const s = students.find(x => x.id === id)!; if (!confirm(`إعادة تعيين تقدّم «${s.name}»؟ ستُحذف نقاطه ونجومه ومفاتيحه.`)) return; onStudents(students.map(x => x.id === id ? { ...x, progress: emptyProgress() } : x)); flash('تمّت إعادة التعيين'); };
  const remove = (id: string) => { const s = students.find(x => x.id === id)!; if (!confirm(`حذف الطالب «${s.name}» نهائيًّا؟`)) return; onStudents(students.filter(x => x.id !== id)); setDetail(null); };

  const ranked = useMemo(() => [...students].sort((a, b) => totalPoints(b.progress) - totalPoints(a.progress) || totalStars(b.progress) - totalStars(a.progress)), [students]);
  const lessonStats = useMemo(() => bank.lessons.map(l => {
    let c = 0, w = 0, n = 0;
    for (const s of students) { const r = s.progress.lessons[l.id]; if (r) { c += r.c; w += r.w; n++; } }
    return { l, c, w, n, acc: pct(c, w) };
  }), [bank, students]);
  const islandsDone = (s: Student) => s.progress.keys.length;

  const exportExcel = async () => {
    const XLSX = await import('xlsx');
    const tag = (s: Student) => (s.demo && !s.name.includes('تجريبي') ? ' (تجريبي)' : '');
    const sheet1 = ranked.map((s, i) => ({
      'الترتيب': i + 1, 'اسم الطالب': s.name + tag(s), 'النقاط': totalPoints(s.progress), 'النجوم': totalStars(s.progress),
      'المفاتيح الذهبية': s.progress.keys.length, 'الجزر المكتملة': islandsDone(s), 'نسبة الإنجاز %': overallPercent(s.progress),
      'إجابات صحيحة': s.progress.correct, 'إجابات خاطئة': s.progress.wrong, 'نسبة الدقة %': pct(s.progress.correct, s.progress.wrong),
      'العالم الصغير – ف١': hasTitle(s.progress, 1) ? 'نعم' : 'لا', 'العالم الصغير – ف٢': hasTitle(s.progress, 2) ? 'نعم' : 'لا', 'آخر لعب': s.progress.last ? new Date(s.progress.last).toLocaleString('ar-SA') : '—',
      'نوع البيانات': s.demo ? 'تجريبية' : 'حقيقية',
    }));
    const sheet2 = students.map(s => {
      const row: Record<string, string | number> = { 'اسم الطالب': s.name + tag(s) };
      for (const isl of bank.islands) for (const st of bank.stages) { const r = s.progress.stages[stageKey(isl.id, st.id)]; row[`${isl.name} – ${st.name}`] = r ? `${r.best}% (${'★'.repeat(r.stars)})` : '—'; }
      const f = s.progress.stages[stageKey(FINAL_ISLAND, 1)]; row['كنز الفصل الأول (نهائي)'] = f ? `${f.best}%` : '—';
      const f2 = s.progress.stages[stageKey(FINAL_ISLAND_2, 1)]; row['كنز الفصل الثاني (نهائي)'] = f2 ? `${f2.best}%` : '—';
      return row;
    });
    const sheet3 = bank.lessons.map(l => {
      const row: Record<string, string | number> = { 'الجزيرة/الوحدة': l.unit, 'الدرس': l.title, 'الصفحات': `${l.pages[0]}-${l.pages[1]}` };
      const st = lessonStats.find(x => x.l.id === l.id)!; row['عدد الطلاب'] = st.n; row['صحيحة'] = st.c; row['خاطئة'] = st.w; row['نسبة الإتقان %'] = st.c + st.w ? st.acc : '—';
      for (const s of students) { const r = s.progress.lessons[l.id]; row[s.name + tag(s)] = r ? `${pct(r.c, r.w)}%` : '—'; }
      return row;
    });
    const wb = XLSX.utils.book_new();
    const add = (rows: object[], name: string) => { const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'ملاحظة': 'لا توجد بيانات بعد' }]); ws['!views'] = [{ RTL: true }] as never; (wb.Workbook ??= {}).Views = [{ RTL: true }]; XLSX.utils.book_append_sheet(wb, ws, name); };
    add(sheet1, 'ملخص الطلاب'); add(sheet2, 'تقدم الجزر'); add(sheet3, 'الدروس');
    XLSX.writeFile(wb, `نتائج-رحلة-صائدي-الكنز-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const backup = () => {
    const blob = new Blob([JSON.stringify({ app: 'treasure3', v: 1, students: real }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `نسخة-احتياطية-صائدي-الكنز-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  const restore = (f: File) => f.text().then(t => {
    try {
      const d = JSON.parse(t); if (d.app !== 'treasure3' || !Array.isArray(d.students)) throw 0;
      const byName = new Map(students.map(s => [s.name, s]));
      let added = 0, merged = 0;
      for (const s of d.students as Student[]) {
        const cur = byName.get(s.name);
        if (!cur) { byName.set(s.name, { ...s, demo: false }); added++; continue; }
        // نحتفظ بالأفضل لكل مرحلة
        const p = cur.progress, q = s.progress;
        for (const [k, r] of Object.entries(q.stages)) { const o = p.stages[k]; if (!o || r.points > o.points || r.best > o.best) p.stages[k] = { ...r, done: r.done || !!o?.done, attempts: r.attempts + (o?.attempts ?? 0) }; }
        p.keys = [...new Set([...p.keys, ...q.keys])]; p.titles = [...new Set([...(p.titles ?? []), ...(q.titles ?? [])])]; p.last = Math.max(p.last, q.last);
        if (q.correct + q.wrong > p.correct + p.wrong) { p.correct = q.correct; p.wrong = q.wrong; p.lessons = q.lessons; }
        if (!cur.avatar) cur.avatar = s.avatar; merged++;
      }
      onStudents([...byName.values()]); flash(`تمّ الاستيراد: ${AR(added)} طالبًا جديدًا، ودمج ${AR(merged)}`);
    } catch { flash('الملفُّ غيرُ صالح'); }
  });

  const addDemo = () => {
    const nm = ['محمد', 'عبدالله', 'فيصل', 'سلمان', 'خالد', 'سعود', 'تركي', 'يوسف', 'عمر', 'نواف'];
    const demo: Student[] = nm.map((n, i) => {
      const p = emptyProgress(); const lvl = Math.max(1, 31 - i * 3);
      let left = lvl;
      for (const isl of bank.islands) for (const st of bank.stages) {
        if (left-- <= 0) break;
        const best = 60 + ((i * 7 + isl.id * 3 + st.id * 5) % 41);
        p.stages[stageKey(isl.id, st.id)] = { best, stars: starsFor(best / 100), points: Math.round(best / 10) * 10, attempts: 1 + (i % 3), done: true };
        if (st.id === 5) p.keys.push(isl.id);
      }
      for (const l of bank.lessons) if (p.stages[stageKey(l.island, 1)]) { const hard = ['chemchg8', 'machines10', 'foodchain3', 'climate4'].includes(l.id); const c = 6 + ((i + l.pages[0]) % 5); const w = (hard ? 5 : 1) + (i % 3); p.lessons[l.id] = { c, w }; p.correct += c; p.wrong += w; }
      if (p.keys.length === 6 && i === 0) { p.stages[stageKey(FINAL_ISLAND, 1)] = { best: 87, stars: 2, points: 130, attempts: 1, done: true }; p.stages[stageKey(FINAL_ISLAND_2, 1)] = { best: 80, stars: 2, points: 120, attempts: 2, done: true }; p.titles = [1, 2]; }
      else if (p.keys.length >= 3 && i === 1) { p.stages[stageKey(FINAL_ISLAND, 1)] = { best: 73, stars: 1, points: 110, attempts: 1, done: true }; p.titles = [1]; }
      p.last = Date.now() - i * 36e5 * 7;
      return { id: 'demo-' + uid(), name: `${n} (تجريبي)`, avatar: AVATARS[i % AVATARS.length].id, created: Date.now(), demo: true, progress: p };
    });
    onStudents([...students.filter(s => !s.demo), ...demo]); flash('أُضيفت بياناتٌ تجريبيّة (مميّزة بكلمة «تجريبي») – احذفها قبل الاستخدام الفعلي');
  };

  const d = detail ? students.find(s => s.id === detail) : null;
  return (
    <div className="min-h-full bg-slate-100 pb-16">
      <header className="sticky top-0 z-20 bg-sky-900 text-white px-3 py-3 flex flex-wrap items-center gap-2 shadow">
        <b className="text-xl flex-1">👩‍🏫 لوحة المعلم – رحلة صائدي الكنز</b>
        <button onClick={onExit} className="rounded-xl bg-white/15 px-3 py-2 font-bold">خروج ➜</button>
      </header>
      {hasDemo && <div className="bg-amber-200 text-amber-950 font-bold text-center p-2">⚠️ تعرضُ اللوحةُ الآنَ بياناتٍ تجريبيّةً (غيرَ حقيقيّة) مميّزةً بكلمة «تجريبي». <button className="underline" onClick={() => onStudents(students.filter(s => !s.demo))}>حذف البيانات التجريبية</button></div>}
      {msg && <div role="status" className="bg-green-600 text-white font-bold text-center p-2">{msg}</div>}
      <nav className="flex gap-2 p-3 overflow-x-auto max-w-6xl mx-auto">
        {([['students', '👧 الطلاب'], ['rank', '🏆 الترتيب'], ['lessons', '📉 الدروس الصعبة'], ['reports', '📊 التقارير والإعدادات']] as [Tab, string][]).map(([k, t]) => (
          <button key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-xl px-4 py-2 font-extrabold ${tab === k ? 'bg-sky-700 text-white' : 'bg-white text-sky-900'}`}>{t}</button>
        ))}
      </nav>

      <main className="max-w-6xl mx-auto px-3 grid gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[['عدد الطلاب', students.length, '👥'], ['أكملوا كل الجزر', students.filter(s => s.progress.keys.length === 6).length, '🗝️'], ['لقب العالم الصغير', students.filter(s => s.progress.titles?.length).length, '🎓'],
            ['متوسط الدقة', `${AR(pct(students.reduce((a, s) => a + s.progress.correct, 0), students.reduce((a, s) => a + s.progress.wrong, 0)))}٪`, '🎯']].map(([t, v, e]) => (
            <div key={t as string} className="rounded-2xl bg-white p-3 shadow"><div className="text-2xl">{e}</div><div className="text-2xl font-extrabold">{typeof v === 'number' ? AR(v) : v}</div><div className="text-sm text-slate-600 font-bold">{t}</div></div>
          ))}
        </div>

        {tab === 'students' && (
          <>
            <section className="rounded-2xl bg-white p-4 shadow">
              <h3 className="font-extrabold text-lg mb-2">➕ إضافة أسماء الطلاب</h3>
              <textarea value={names} onChange={e => setNames(e.target.value)} rows={3} placeholder={'اكتبْ اسمًا في كلِّ سطر، أو الصقْ قائمةَ الفصل من Excel'} className="w-full rounded-xl border-2 border-slate-300 p-2" />
              <Btn onClick={addNames} disabled={!names.trim()} color="bg-green-600 text-white" className="mt-2">إضافة</Btn>
            </section>
            <section className="rounded-2xl bg-white p-2 sm:p-4 shadow overflow-x-auto">
              <table className="w-full text-sm sm:text-base">
                <thead><tr className="text-right text-slate-500 border-b">{['الطالب', 'الإنجاز', 'الجزر', 'النقاط', 'النجوم', 'صحيحة', 'خاطئة', 'آخر لعب', ''].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
                <tbody>
                  {students.length === 0 && <tr><td colSpan={9} className="p-4 text-center text-slate-500">لا يوجد طلابٌ بعد. أضفْ أسماءهم بالأعلى، أو جرّبِ اللوحةَ بالبياناتِ التجريبيّة من «التقارير والإعدادات».</td></tr>}
                  {students.map(s => (
                    <tr key={s.id} className={`border-b hover:bg-sky-50 ${s.demo ? 'bg-amber-50' : ''}`}>
                      <td className="p-2"><button onClick={() => setDetail(s.id)} className="flex items-center gap-2 font-bold text-sky-800 underline text-right">{s.avatar ? <Avatar id={s.avatar} size={30} /> : <span className="w-[30px] text-center">👤</span>}{s.name}{s.progress.titles?.length ? ' 🎓'.repeat(s.progress.titles.length) : ''}</button></td>
                      <td className="p-2 min-w-28"><div className="h-2.5 rounded-full bg-slate-200"><div className="h-full rounded-full bg-lime-500" style={{ width: overallPercent(s.progress) + '%' }} /></div><span className="text-xs">{AR(overallPercent(s.progress))}٪</span></td>
                      <td className="p-2">{AR(islandsDone(s))}/{AR(6)}</td>
                      <td className="p-2 font-bold">{AR(totalPoints(s.progress))}</td>
                      <td className="p-2">{AR(totalStars(s.progress))}</td>
                      <td className="p-2 text-green-700">{AR(s.progress.correct)}</td>
                      <td className="p-2 text-red-700">{AR(s.progress.wrong)}</td>
                      <td className="p-2 text-xs">{fmtDate(s.progress.last)}</td>
                      <td className="p-2 whitespace-nowrap"><button onClick={() => reset(s.id)} className="rounded-lg bg-amber-100 px-2 py-1 font-bold" title="إعادة تعيين التقدم">↺ إعادة</button> <button onClick={() => remove(s.id)} className="rounded-lg bg-red-100 px-2 py-1 font-bold" aria-label={`حذف ${s.name}`}>🗑</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {tab === 'rank' && (
          <section className="rounded-2xl bg-white p-4 shadow grid gap-2">
            <h3 className="font-extrabold text-lg">🏆 الترتيب العام للطلاب</h3>
            {ranked.map((s, i) => (
              <div key={s.id} className={`flex items-center gap-3 rounded-xl p-2 ${i < 3 ? 'bg-amber-50' : 'bg-slate-50'}`}>
                <span className="w-10 text-center text-2xl font-extrabold">{['🥇', '🥈', '🥉'][i] ?? AR(i + 1)}</span>
                {s.avatar ? <Avatar id={s.avatar} size={40} /> : <span className="text-3xl">👤</span>}
                <b className="flex-1">{s.name}{s.progress.titles?.length ? ' 🎓'.repeat(s.progress.titles.length) : ''}</b>
                <span className="font-extrabold">💰 {AR(totalPoints(s.progress))}</span><span>⭐ {AR(totalStars(s.progress))}</span><span>🗝️ {AR(s.progress.keys.length)}</span>
              </div>
            ))}
            {!ranked.length && <p className="text-slate-500">لا يوجد طلاب بعد.</p>}
          </section>
        )}

        {tab === 'lessons' && (
          <section className="rounded-2xl bg-white p-4 shadow">
            <h3 className="font-extrabold text-lg">📉 الدروس التي يواجه الطلابُ صعوبةً فيها</h3>
            <p className="text-sm text-slate-600 mb-3">مرتّبةٌ من الأقلِّ إتقانًا. النسبةُ = الإجاباتُ الصحيحةُ من المحاولةِ الأولى ÷ كلّ الإجابات.</p>
            <div className="grid gap-2">
              {[...lessonStats].sort((a, b) => (a.c + a.w ? a.acc : 101) - (b.c + b.w ? b.acc : 101)).map(({ l, c, w, n, acc }) => (
                <div key={l.id} className="rounded-xl bg-slate-50 p-2">
                  <div className="flex flex-wrap items-center gap-2"><b className="flex-1">{l.title}</b><span className="text-xs text-slate-500">{bank.islands.find(i => i.id === l.island)!.name} • ص {AR(l.pages[0])}–{AR(l.pages[1])}</span></div>
                  {c + w ? (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-3 flex-1 rounded-full bg-slate-200 overflow-hidden"><div className={`h-full ${acc < 60 ? 'bg-red-500' : acc < 80 ? 'bg-amber-400' : 'bg-green-500'}`} style={{ width: acc + '%' }} /></div>
                      <b className={acc < 60 ? 'text-red-700' : ''}>{AR(acc)}٪</b><span className="text-xs text-slate-500">{AR(n)} طالب • ✔ {AR(c)} ✘ {AR(w)}</span>
                    </div>
                  ) : <div className="text-xs text-slate-400">لم يُختبرْ فيه أحدٌ بعد</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'reports' && (
          <section className="rounded-2xl bg-white p-4 shadow grid gap-4">
            <div>
              <h3 className="font-extrabold text-lg">📊 تقرير Excel</h3>
              <p className="text-sm text-slate-600">ثلاث أوراق: ملخص الطلاب والترتيب، وتقدّم كلّ جزيرةٍ ومرحلة، وإتقان كلّ درس.</p>
              <Btn onClick={exportExcel} color="bg-green-700 text-white" className="mt-2">⬇️ تنزيل التقرير (Excel)</Btn>
            </div>
            <div>
              <h3 className="font-extrabold text-lg">🔄 نقل التقدّم بين الأجهزة</h3>
              <p className="text-sm text-slate-600">يُحفَظُ التقدّمُ على هذا الجهاز. إذا لعبَ الطلابُ على أجهزةٍ مختلفة: نزّلْ نسخةً احتياطيّةً من كلّ جهاز ثمّ استوردْها هنا لتُدمجَ النتائجُ حسبَ اسمِ الطالب.</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Btn onClick={backup} color="bg-sky-700 text-white">💾 تنزيل نسخة احتياطية</Btn>
                <label className="btn3d rounded-2xl px-5 py-3 font-extrabold text-lg bg-sky-100 text-sky-900 cursor-pointer">📂 استيراد ودمج<input type="file" accept=".json,application/json" className="hidden" onChange={e => e.target.files?.[0] && restore(e.target.files[0])} /></label>
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-lg">🧪 بيانات تجريبية</h3>
              <p className="text-sm text-slate-600">لتجربة اللوحة فقط: تضيفُ ١٠ طلابٍ وهميّين أسماؤهم مختومةٌ بـ«(تجريبي)» ولا تظهرُ في قائمةِ الطلابِ داخلَ اللعبة.</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Btn onClick={addDemo} color="bg-amber-400 text-amber-950">إضافة بيانات تجريبية</Btn>
                {hasDemo && <Btn onClick={() => onStudents(students.filter(s => !s.demo))} color="bg-red-100 text-red-900">حذف البيانات التجريبية</Btn>}
              </div>
            </div>
            <PinChange settings={settings} onSettings={s => { onSettings(s); flash('تمّ تغيير الرمز'); }} />
            <div className="text-sm text-slate-600 border-t pt-3">
              <b>مصدر الأسئلة:</b> {bank.meta.source} — {AR(bank.meta.lessons)} درسًا، {AR(bank.meta.questions)} سؤالًا.
            </div>
          </section>
        )}
      </main>

      {d && (
        <div className="fixed inset-0 z-40 bg-black/50 grid place-items-center p-3" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-3xl p-4 w-full max-w-3xl max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()} role="dialog" aria-label={`تفاصيل ${d.name}`}>
            <div className="flex items-center gap-3 mb-3">{d.avatar && <Avatar id={d.avatar} size={50} />}<b className="text-2xl flex-1">{d.name}</b><button onClick={() => setDetail(null)} className="text-2xl" aria-label="إغلاق">✖</button></div>
            <div className="grid gap-2">
              {bank.islands.map(isl => (
                <div key={isl.id} className="rounded-xl bg-slate-50 p-2">
                  <b>{isl.emoji} {isl.name} {d.progress.keys.includes(isl.id) && '🗝️'}</b>
                  <div className="grid grid-cols-5 gap-1 mt-1 text-center text-xs">
                    {bank.stages.map(st => { const r = d.progress.stages[stageKey(isl.id, st.id)]; return <div key={st.id} className={`rounded-lg p-1 ${r?.done ? 'bg-green-100' : r ? 'bg-red-50' : 'bg-white'}`}><div>{st.emoji}</div>{r ? <><Stars n={r.stars} size="text-[10px]" /><div>{AR(r.best)}٪</div></> : '—'}</div>; })}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1 text-xs">
                    {bank.lessons.filter(l => l.island === isl.id).map(l => { const r = d.progress.lessons[l.id]; const a = r ? pct(r.c, r.w) : -1; return <span key={l.id} className={`rounded-full px-2 py-0.5 ${a < 0 ? 'bg-slate-200' : a < 60 ? 'bg-red-200' : a < 80 ? 'bg-amber-200' : 'bg-green-200'}`}>{l.title.replace(/^الدرس [^:]+:\s*/, '')}: {a < 0 ? '—' : AR(a) + '٪'}</span>; })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3"><Btn onClick={() => reset(d.id)} color="bg-amber-300 text-amber-950">↺ إعادة تعيين التقدّم</Btn><Btn onClick={() => remove(d.id)} color="bg-red-600 text-white">🗑 حذف الطالب</Btn></div>
          </div>
        </div>
      )}
    </div>
  );
}

function PinChange({ settings, onSettings }: { settings: Settings; onSettings: (s: Settings) => void }) {
  const [v, setV] = useState('');
  return (
    <div>
      <h3 className="font-extrabold text-lg">🔐 الرمز السرّي للوحة المعلم</h3>
      <div className="flex gap-2 mt-2 max-w-sm">
        <input value={v} onChange={e => setV(e.target.value.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '').slice(0, 8))} inputMode="numeric" placeholder="رمز جديد (٤ أرقام أو أكثر)" className="flex-1 rounded-xl border-2 border-slate-300 px-3" />
        <Btn disabled={v.length < 4} onClick={() => { onSettings({ ...settings, pin: v }); setV(''); }} color="bg-slate-700 text-white">حفظ</Btn>
      </div>
    </div>
  );
}
