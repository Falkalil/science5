import type { Progress, Settings, Student, StageRec } from './types';

const K = { students: 'tr3.students', current: 'tr3.current', settings: 'tr3.settings' };
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين ممتلئ أو غير متاح */ } };

export const emptyProgress = (): Progress => ({ stages: {}, keys: [], lessons: {}, correct: 0, wrong: 0, titles: [], last: 0 });
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

export const loadStudents = (): Student[] => read<Student[]>(K.students, []);
export const saveStudents = (s: Student[]) => write(K.students, s);
export const loadCurrent = () => read<string | null>(K.current, null);
export const saveCurrent = (id: string | null) => write(K.current, id);
export const loadSettings = (): Settings => ({ sound: true, pin: '1234', mode3d: true, ...read<Partial<Settings>>(K.settings, {}) });
export const saveSettings = (s: Settings) => write(K.settings, s);

export const totalPoints = (p: Progress) => Object.values(p.stages).reduce((a, s) => a + s.points, 0);
export const totalStars = (p: Progress) => Object.values(p.stages).reduce((a, s) => a + s.stars, 0);
export const stageKey = (island: number, stage: number) => `${island}-${stage}`;

export const STAGES_PER_ISLAND = 5;
export const ISLANDS = 6;
export const FINAL_ISLAND = 7; // نهائي الفصل الأول
export const FINAL_ISLAND_2 = 8; // نهائي الفصل الثاني
export const SEM_ISLANDS: Record<number, number[]> = { 1: [1, 2, 3], 2: [4, 5, 6] };
export const finalOf = (sem: number) => (sem === 1 ? FINAL_ISLAND : FINAL_ISLAND_2);
export const isFinal = (island: number) => island === FINAL_ISLAND || island === FINAL_ISLAND_2;
export const semOfIsland = (island: number) => (island === FINAL_ISLAND || island <= 3 ? 1 : 2);
export const hasTitle = (p: Progress, sem: number) => (p.titles ?? []).includes(sem);
export const PASS = 0.6;          // نسبة اجتياز المرحلة
export const FINAL_PASS = 0.7;    // نسبة اجتياز التحدّي النهائي

export function isStageOpen(p: Progress, island: number, stage: number) {
  if (!isIslandOpen(p, island)) return false;
  if (isFinal(island)) return true;
  return stage === 1 || !!p.stages[stageKey(island, stage - 1)]?.done;
}
export function isIslandOpen(p: Progress, island: number) {
  if (island === 1 || island === 4) return true;
  if (isFinal(island)) return SEM_ISLANDS[semOfIsland(island)].every(i => p.keys.includes(i));
  return p.keys.includes(island - 1);
}
export function overallPercent(p: Progress, sem?: number) {
  const isl = sem ? [...SEM_ISLANDS[sem], finalOf(sem)] : [1, 2, 3, 4, 5, 6, FINAL_ISLAND, FINAL_ISLAND_2];
  const total = isl.filter(i => !isFinal(i)).length * STAGES_PER_ISLAND + isl.filter(isFinal).length;
  const done = Object.entries(p.stages).filter(([k, s]) => s.done && isl.includes(+k.split('-')[0])).length;
  return Math.round((Math.min(done, total) / total) * 100);
}
export function starsFor(ratio: number) { return ratio >= 1 ? 3 : ratio >= 0.8 ? 2 : ratio >= PASS ? 1 : 0; }

export interface StageResult { correctFirst: number; total: number; points: number; perLesson: Record<string, { c: number; w: number }> }

/** يسجّل نتيجة مرحلة ويعيد ما الذي تحقّق (نجمة/مفتاح/لقب) */
export function applyResult(st: Student, island: number, stage: number, r: StageResult) {
  const p = st.progress;
  const key = stageKey(island, stage);
  const ratio = r.total ? r.correctFirst / r.total : 0;
  const pass = ratio >= (isFinal(island) ? FINAL_PASS : PASS);
  const prev: StageRec = p.stages[key] ?? { best: 0, stars: 0, points: 0, attempts: 0, done: false };
  const stars = starsFor(ratio);
  const wasDone = prev.done;
  p.stages[key] = {
    best: Math.max(prev.best, Math.round(ratio * 100)), stars: Math.max(prev.stars, stars),
    points: Math.max(prev.points, r.points), attempts: prev.attempts + 1, done: prev.done || pass,
  };
  for (const [l, v] of Object.entries(r.perLesson)) {
    const cur = p.lessons[l] ?? { c: 0, w: 0 };
    p.lessons[l] = { c: cur.c + v.c, w: cur.w + v.w };
  }
  p.correct += r.correctFirst; p.wrong += r.total - r.correctFirst; p.last = Date.now();
  let gotKey = false, gotTitle = false;
  p.titles ??= [];
  if (pass && !isFinal(island) && stage === STAGES_PER_ISLAND && !p.keys.includes(island)) { p.keys.push(island); gotKey = true; }
  const sem = semOfIsland(island);
  if (pass && isFinal(island) && !p.titles.includes(sem)) { p.titles.push(sem); gotTitle = true; }
  return { pass, stars, ratio, gotKey, gotTitle, firstPass: pass && !wasDone };
}
