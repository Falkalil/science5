import type { Bank, Question } from './types';

let cache: Promise<Bank> | null = null;
export const loadBank = () => (cache ??= fetch('data/bank.json').then(r => { if (!r.ok) throw new Error('تعذّر تحميل بنك الأسئلة'); return r.json(); }));

export const shuffle = <T,>(a: T[]): T[] => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** يختار أسئلة موزّعةً بالتساوي على الدروس (تدويرًا) */
function roundRobin(pools: Question[][], n: number): Question[] {
  const ps = shuffle(pools.map(p => shuffle(p)).filter(p => p.length));
  const out: Question[] = [];
  let i = 0;
  while (out.length < n && ps.some(p => p.length)) { const p = ps[i++ % ps.length]; const q = p.shift(); if (q) out.push(q); }
  return out;
}

export const STAGE_SIZE: Record<number, number> = { 1: 8, 2: 8, 3: 6, 4: 8, 5: 10 };
export const FINAL_SIZE = 15;

export function pickStage(bank: Bank, island: number, stage: number): Question[] {
  const isl = bank.islands.find(i => i.id === island)!;
  const byLesson = (filter: (q: Question) => boolean) => isl.lessons.map(l => bank.questions.filter(q => q.lesson === l && filter(q)));
  if (stage === 1) {
    // سؤال صورة واحد على الأقل، ثم صح أو خطأ
    const pics = shuffle(bank.questions.filter(q => isl.lessons.includes(q.lesson) && q.type === 'pic')).slice(0, 3);
    return [...pics, ...roundRobin(byLesson(q => q.stage === 1 && q.type !== 'pic'), STAGE_SIZE[1] - pics.length)];
  }
  if (stage === 5) {
    // الكنز: أكمل العبارة + خليط صعب من بقية المراحل
    const a = roundRobin(byLesson(q => q.stage === 5), 6);
    const b = roundRobin(byLesson(q => q.stage === 3 || q.stage === 4 || (q.stage === 2 && !!q.book)), STAGE_SIZE[5] - a.length);
    return shuffle([...a, ...b]);
  }
  return roundRobin(byLesson(q => q.stage === stage), STAGE_SIZE[stage]);
}

export function pickFinal(bank: Bank, sem: number): Question[] {
  const out: Question[] = [];
  for (const isl of bank.islands.filter(i => i.sem === sem)) {
    const pool = shuffle(bank.questions.filter(q => isl.lessons.includes(q.lesson) && q.type !== 'pic'));
    const seenT = new Set<string>();
    for (const q of pool) { if (out.filter(x => isl.lessons.includes(x.lesson)).length >= 5) break; if (!seenT.has(q.type + q.lesson)) { seenT.add(q.type + q.lesson); out.push(q); } }
  }
  return shuffle(out).slice(0, FINAL_SIZE);
}
