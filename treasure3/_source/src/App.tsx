import { useEffect, useState } from 'react';
import type { Bank, Question, Settings, Student } from './types';
import { loadBank, pickFinal, pickStage } from './bank';
import { applyResult, emptyProgress, isFinal, semOfIsland, loadCurrent, loadSettings, loadStudents, saveCurrent, saveSettings, saveStudents, stageKey, uid, type StageResult } from './store';
import { confetti, setSound, sfx } from './fx';
import { AR, Btn, Stars, TopBar } from './ui';
import { AvatarPick, Certificate, FinalIsland, IslandView, SemesterPick, Welcome, WorldMap } from './Screens';
import { Play } from './Play';
import { RunnerStage } from './Runner';
import { webglOK } from './runner3d';
import { Teacher } from './Teacher';

type Screen =
  | { s: 'welcome' } | { s: 'avatar' } | { s: 'semester' } | { s: 'map' } | { s: 'island'; id: number } | { s: 'teacher' }
  | { s: 'play'; island: number; stage: number; qs: Question[] }
  | { s: 'result'; island: number; stage: number; r: StageResult; out: ReturnType<typeof applyResult> };

interface BIPEvent extends Event { prompt: () => Promise<void> }

export default function App() {
  const [bank, setBank] = useState<Bank | null>(null);
  const [err, setErr] = useState('');
  const [students, setStudents] = useState<Student[]>(loadStudents);
  const [curId, setCurId] = useState<string | null>(loadCurrent);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [screen, setScreen] = useState<Screen>({ s: 'welcome' });
  const [install, setInstall] = useState<BIPEvent | null>(null);
  const [sem, setSem] = useState<number>(() => { try { return +(localStorage.getItem('tr3.sem') || 1); } catch { return 1; } });
  const pickSem = (n: number) => { setSem(n); try { localStorage.setItem('tr3.sem', String(n)); } catch { /* */ } setScreen({ s: 'map' }); };

  useEffect(() => { loadBank().then(setBank).catch(e => setErr(String(e.message || e))); }, []);
  useEffect(() => { setSound(settings.sound); saveSettings(settings); }, [settings]);
  useEffect(() => { const h = (e: Event) => { e.preventDefault(); setInstall(e as BIPEvent); }; addEventListener('beforeinstallprompt', h); return () => removeEventListener('beforeinstallprompt', h); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen.s, (screen as { id?: number }).id]);

  const st = students.find(s => s.id === curId);
  const update = (list: Student[]) => { setStudents(list); saveStudents(list); };
  const saveSt = (s: Student) => update(students.map(x => (x.id === s.id ? s : x)));
  const choose = (id: string) => { setCurId(id); saveCurrent(id); const s = students.find(x => x.id === id); setScreen(s?.avatar ? { s: 'semester' } : { s: 'avatar' }); };
  const toggleSound = () => setSettings(s => ({ ...s, sound: !s.sound }));
  const can3d = webglOK();
  const toggleMode = () => setSettings(s => ({ ...s, mode3d: !s.mode3d }));

  if (err) return <div className="min-h-full ocean grid place-items-center p-6 text-center text-white text-xl font-bold">⚠️ {err}<br />أعدْ تحميلَ الصفحة.</div>;
  if (!bank) return <div className="min-h-full ocean grid place-items-center text-white"><div className="text-center"><div className="text-7xl spin-slow">🧭</div><p className="text-2xl font-extrabold mt-3">نجهّزُ السفينة…</p></div></div>;

  if (screen.s === 'teacher')
    return <Teacher bank={bank} students={students} settings={settings} onStudents={update} onSettings={setSettings} onExit={() => setScreen({ s: 'welcome' })} />;

  if (screen.s === 'welcome' || !st)
    return <Welcome students={students} onPick={choose} onTeacher={() => setScreen({ s: 'teacher' })}
      onInstall={install ? () => { install.prompt(); setInstall(null); } : undefined}
      onNew={name => {
        const ex = students.find(s => s.name === name && !s.demo);
        if (ex) return choose(ex.id);
        const s: Student = { id: uid(), name, avatar: '', created: Date.now(), progress: emptyProgress() };
        const list = [...students, s]; update(list); setCurId(s.id); saveCurrent(s.id); setScreen({ s: 'avatar' });
      }} />;

  if (screen.s === 'avatar')
    return <AvatarPick name={st.name} current={st.avatar || undefined} onDone={a => { saveSt({ ...st, avatar: a }); setScreen({ s: 'semester' }); }} />;

  const startStage = (island: number, stage: number) =>
    setScreen({ s: 'play', island, stage, qs: isFinal(island) ? pickFinal(bank, semOfIsland(island)) : pickStage(bank, island, stage) });

  if (screen.s === 'play') {
    const isl = bank.islands.find(i => i.id === screen.island);
    const stg = bank.stages.find(s => s.id === screen.stage)!;
    const P = settings.mode3d && can3d ? RunnerStage : Play;
    return <P key={screen.qs.map(q => q.id).join()} bank={bank} questions={screen.qs} theme={isl?.theme ?? 'final'} avatar={st.avatar} title={isl ? `${isl.emoji} ${isl.name} • ${stg.emoji} ${stg.name}` : `💎 التحدّي النهائي – الفصل ${semOfIsland(screen.island) === 1 ? 'الأول' : 'الثاني'}`}
      onQuit={() => { if (confirm('هل تريدُ الخروجَ من المرحلة؟ لن تُحفظَ نتيجتُها.')) setScreen(isl ? { s: 'island', id: screen.island } : { s: 'map' }); }}
      onFinish={r => {
        const copy: Student = structuredClone(st);
        const out = applyResult(copy, screen.island, screen.stage, r);
        saveSt(copy);
        if (out.pass) { sfx.win(); confetti(220); if (out.gotKey || out.gotTitle) setTimeout(() => { sfx.key(); confetti(260); }, 900); } else sfx.bad();
        setScreen({ s: 'result', island: screen.island, stage: screen.stage, r, out });
      }} />;
  }

  const back = screen.s === 'semester' ? () => setScreen({ s: 'welcome' }) : screen.s === 'map' ? () => setScreen({ s: 'semester' }) : () => setScreen({ s: 'map' });
  return (
    <div className="min-h-full flex flex-col">
      <TopBar st={st} sem={screen.s === 'semester' ? undefined : sem} sound={settings.sound} onSound={toggleSound} mode3d={settings.mode3d} onMode={can3d ? toggleMode : undefined} onBack={back}
        backLabel={screen.s === 'semester' ? 'تغيير المستكشف' : screen.s === 'map' ? 'الفصل الدراسي' : 'الخريطة'} />
      <div className="flex-1">
        {screen.s === 'semester' && <SemesterPick bank={bank} st={st} onPick={pickSem} />}
        {screen.s === 'map' && <WorldMap bank={bank} st={st} sem={sem} onAvatar={() => setScreen({ s: 'avatar' })} onIsland={id => setScreen({ s: 'island', id })} />}
        {screen.s === 'island' && (isFinal(screen.id)
          ? <FinalIsland st={st} sem={semOfIsland(screen.id)} onStart={() => startStage(screen.id, 1)} />
          : <IslandView bank={bank} st={st} island={screen.id} onStage={s => startStage(screen.id, s)} />)}
        {screen.s === 'result' && <Result bank={bank} st={st} scr={screen} onRetry={() => startStage(screen.island, screen.stage)}
          onNext={() => {
            if (isFinal(screen.island)) return setScreen({ s: 'island', id: screen.island });
            if (screen.out.gotKey) return setScreen({ s: 'map' });
            if (screen.out.pass && screen.stage < 5) return startStage(screen.island, screen.stage + 1);
            setScreen({ s: 'island', id: screen.island });
          }} onIsland={() => setScreen({ s: 'island', id: screen.island })} />}
      </div>
    </div>
  );
}

function Result({ bank, st, scr, onRetry, onNext, onIsland }:
  { bank: Bank; st: Student; scr: Extract<Screen, { s: 'result' }>; onRetry: () => void; onNext: () => void; onIsland: () => void }) {
  const { r, out } = scr;
  const isl = bank.islands.find(i => i.id === scr.island);
  const stg = bank.stages.find(s => s.id === scr.stage)!;
  const weak = Object.entries(r.perLesson).filter(([, v]) => v.w > 0).sort((a, b) => b[1].w - a[1].w).slice(0, 2)
    .map(([id]) => bank.lessons.find(l => l.id === id)!);
  const rec = st.progress.stages[stageKey(scr.island, scr.stage)];
  return (
    <div className={`min-h-full ${isl ? 'theme-' + isl.theme : 'theme-final'} pb-12`}>
      <div className="max-w-xl mx-auto px-3 pt-6 text-center">
        <div className="card p-5">
          <div className={`text-8xl ${out.pass ? 'chest-open' : ''}`}>{out.gotTitle ? '🏆' : out.gotKey ? '🗝️' : out.pass ? '🎉' : '🧭'}</div>
          <h2 className="text-3xl font-extrabold mt-2">{out.gotTitle ? 'وجدتَ الكنزَ الأعظم!' : out.gotKey ? 'حصلتَ على المفتاحِ الذهبيّ!' : out.pass ? 'اجتزتَ المرحلة!' : 'اقتربتَ… حاولْ مرّةً أخرى!'}</h2>
          <p className="font-bold text-amber-900/80">{isl ? `${isl.name} • ${stg.name}` : 'التحدّي النهائي'}</p>
          <div className="my-3"><Stars n={out.stars} size="text-5xl" /></div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-green-50 p-2"><div className="text-2xl font-extrabold text-green-700">{AR(r.correctFirst)}/{AR(r.total)}</div><div className="text-xs font-bold">من المحاولة الأولى</div></div>
            <div className="rounded-2xl bg-amber-50 p-2"><div className="text-2xl font-extrabold text-amber-700">+{AR(r.points)}</div><div className="text-xs font-bold">نقطة</div></div>
            <div className="rounded-2xl bg-sky-50 p-2"><div className="text-2xl font-extrabold text-sky-700">{AR(Math.round(out.ratio * 100))}٪</div><div className="text-xs font-bold">النتيجة</div></div>
          </div>
          {!out.pass && <p className="mt-3 font-bold">تحتاجُ إلى {isFinal(scr.island) ? '٧٠٪' : '٦٠٪'} على الأقلّ من المحاولةِ الأولى لتفتحَ ما بعدَها. ستظهرُ لك أسئلةٌ جديدة!</p>}
          {rec && rec.points > r.points && <p className="mt-2 text-sm">تُحسَبُ لك أفضلُ نتيجةٍ في هذه المرحلة: {AR(rec.points)} نقطة.</p>}
          {weak.length > 0 && (
            <div className="mt-3 rounded-2xl bg-sky-50 p-3 text-right">
              <b>📖 راجعْ في كتابك:</b>
              <ul className="list-disc pr-5">{weak.map(l => <li key={l.id}>{l.title} (ص {AR(l.pages[0])}–{AR(l.pages[1])})</li>)}</ul>
            </div>
          )}
          {out.gotTitle && <Certificate st={st} sem={semOfIsland(scr.island)} />}
          <div className="grid gap-2 mt-4">
            {out.pass && <Btn onClick={onNext} color="bg-green-600 text-white" className="text-xl">{out.gotKey ? '🗺️ إلى الجزيرة التالية' : scr.stage < 5 && isl ? '⬅ المرحلة التالية' : '🏝️ العودة'}</Btn>}
            <Btn onClick={onRetry} color="bg-amber-400 text-amber-950">🔁 {out.pass ? 'العب المرحلة مرّة أخرى' : 'أعِدِ المحاولة'}</Btn>
            {isl && <Btn onClick={onIsland} color="bg-white text-sky-900 border-2 border-sky-200">🏝️ مراحل الجزيرة</Btn>}
          </div>
        </div>
      </div>
    </div>
  );
}
