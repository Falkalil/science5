export type QType = 'pic' | 'tf' | 'mcq' | 'sort' | 'order' | 'match' | 'error' | 'fill';

export interface Question {
  id: string; lesson: string; stage: number; type: QType; q: string;
  o?: string[]; a?: number | number[] | boolean;
  img?: string; caption?: string;
  steps?: string[]; cats?: string[]; items?: [string, number][]; pairs?: [string, string][];
  exp: string; hint: string; p?: number; book?: boolean;
}
export interface Lesson {
  id: string; island: number; sem: number; unit: string; chapter: string; title: string;
  pages: [number, number]; essential: string; objectives: string[];
  vocab: { w: string; d: string; p?: number }[]; summary: string[];
}
export interface Island { id: number; unit: string; name: string; emoji: string; theme: string; sem: number; lessons: string[]; chapters: string[] }
export interface Stage { id: number; key: string; name: string; emoji: string; desc: string }
export interface Bank { meta: { title: string; source: string; lessons: number; questions: number; built: string }; stages: Stage[]; islands: Island[]; lessons: Lesson[]; questions: Question[] }

export interface StageRec { best: number; stars: number; points: number; attempts: number; done: boolean }
export interface Progress {
  stages: Record<string, StageRec>;          // "island-stage" مثل "1-3"، والجزيرتان النهائيتان "7-1" (ف١) و"8-1" (ف٢)
  keys: number[];
  lessons: Record<string, { c: number; w: number }>;
  correct: number; wrong: number; titles: number[]; last: number;
}
export interface Student { id: string; name: string; avatar: string; created: number; demo?: boolean; progress: Progress }
export interface Settings { sound: boolean; pin: string; mode3d: boolean }
