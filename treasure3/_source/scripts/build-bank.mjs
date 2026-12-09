// يبني بنك الأسئلة (public/data/bank.json) من بيانات كتاب العلوم – الصف الثالث (الفصلان الأول والثاني)
// المصدر: ملفات الدروس في الكتاب التفاعلي Falkalil/science5/grade3 و Falkalil/science-s2/grade3-s2
// كل سؤال مأخوذ من نصّ الكتاب أو أسئلته، ومعه رقم الصفحة في كتاب الطالب.
// الاستخدام: node scripts/build-bank.mjs <مسار science5> <مسار science-s2>
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const S1 = resolve(process.argv[2] || '../science5');
const S2 = resolve(process.argv[3] || '../falkalil/science-s2');

const src = [
  ...['a', 'b', 'c', 'd'].map(x => ({ f: `${S1}/grade3/js/lessons3${x}.js`, sem: 1 })),
  ...['a', 'b', 'c', 'd'].map(x => ({ f: `${S2}/grade3-s2/js/lessonsS2${x}.js`, sem: 2 })),
];

const ISLANDS = [
  { id: 1, unit: 'الوحدة الأولى: المخلوقات الحية', name: 'جزيرة المخلوقات الحية', emoji: '🌿', theme: 'forest', sem: 1 },
  { id: 2, unit: 'الوحدة الثانية: النظام البيئي', name: 'جزيرة النظام البيئي', emoji: '🦁', theme: 'jungle', sem: 1 },
  { id: 3, unit: 'الوحدة الثالثة: الأرض ومواردها', name: 'جزيرة الأرض ومواردها', emoji: '🌋', theme: 'volcano', sem: 1 },
  { id: 4, unit: 'الوحدة الرابعة: الطقس والمناخ', name: 'جزيرة الطقس والمناخ', emoji: '⛈️', theme: 'sky', sem: 2 },
  { id: 5, unit: 'الوحدة الخامسة: المادة', name: 'جزيرة المادة', emoji: '🧪', theme: 'lab', sem: 2 },
  { id: 6, unit: 'الوحدة السادسة: الشغل والطاقة', name: 'جزيرة الشغل والطاقة', emoji: '⚡', theme: 'energy', sem: 2 },
];

const STAGES = [
  { id: 1, key: 'discover', name: 'مرحلة الاكتشاف', emoji: '🔍', desc: 'أسئلة مصوّرة وسهلة' },
  { id: 2, key: 'challenge', name: 'مرحلة التحدّي', emoji: '⚔️', desc: 'اختيار من متعدد' },
  { id: 3, key: 'explore', name: 'مرحلة الاستكشاف', emoji: '🧭', desc: 'رتّب وصنّف وصِل' },
  { id: 4, key: 'secret', name: 'المهمة السرّية', emoji: '🕵️', desc: 'فكّر واستنتج واكتشف الخطأ' },
  { id: 5, key: 'treasure', name: 'مرحلة الكنز', emoji: '🗝️', desc: 'التحدّي النهائي للمفتاح الذهبي' },
];

const strip = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const bare = s => strip(s).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const pg = p => (p ? ` (كتاب الطالب ص ${AR(p)})` : '');
const SCEN = /(عندما|إذا|اذا|لماذا|ماذا يحدث|ماذا يحدثُ|ماذا سيحدث|يحدثُ|أفضلُ|السبب|بسبب|لو )/;

// جمل نصّ الكتاب للبحث عن تفسير قصير
function sentencesOf(L) {
  const out = [];
  for (const s of L.sections || []) for (const b of s.body || []) {
    for (const sent of strip(b).split(/(?<=[.؛!؟])\s+/)) if (sent.length > 12) out.push(sent);
  }
  for (const v of L.vocab || []) out.push(`${strip(v.w)}: ${strip(v.d)}`);
  for (const s of L.summary || []) out.push(strip(s.t));
  return out;
}
function explain(L, answer, page) {
  const a = bare(answer);
  const v = (L.vocab || []).find(v => bare(v.w) === a);
  if (v) return `«${strip(v.w)}» ${strip(v.d)}${pg(v.p || page)}`;
  if (a.length >= 3) {
    const key = a.replace(/^ال/, '');
    const hit = sentencesOf(L).filter(s => bare(s).includes(key)).sort((x, y) => x.length - y.length)[0];
    if (hit) { const h = hit.replace(/^[وف](?=ال|إ|أ|ا)/, ''); return `${h.length > 220 ? h.slice(0, 217) + '…' : h}${pg(page)}`; }
    if (false) return `${hit.length > 220 ? hit.slice(0, 217) + '…' : hit}${pg(page)}`;
  }
  return `الإجابة الصحيحة: «${strip(answer)}»${pg(page)}`;
}
function hintFor(L, page) {
  const objs = (L.objectives || []).filter(o => o.p);
  let best = objs[0];
  if (page) for (const o of objs) if (Math.abs(o.p - page) < Math.abs((best?.p ?? 1e9) - page)) best = o;
  return `راجعْ درسَ «${strip(L.title).replace(/^الدرس [^:]+:\s*/, '')}»${page ? ' – صفحة ' + AR(page) : ''}${best ? '. الهدف: ' + strip(best.t) : ''}`;
}
const shuffle = (a, seed) => { a = a.slice(); let s = seed; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const lessons = [], questions = [];
let n = 0;
const add = (L, stage, q) => questions.push({ id: `${L.id}-${++n}`, lesson: L.id, stage, ...q });

for (const { f, sem } of src) {
  const mod = await import(f);
  const list = Object.values(mod).find(Array.isArray);
  for (const L of list) {
    const isl = ISLANDS.find(i => i.unit === L.unit);
    if (!isl) throw new Error('وحدة غير معروفة: ' + L.unit);
    lessons.push({
      id: L.id, island: isl.id, sem, unit: L.unit, chapter: L.chapter, title: strip(L.title),
      pages: [L.from, L.to], essential: strip(L.essential),
      objectives: (L.objectives || []).map(o => strip(o.t)),
      vocab: (L.vocab || []).map(v => ({ w: strip(v.w), d: strip(v.d), p: v.p })),
      summary: (L.summary || []).map(s => strip(s.t)),
    });
    const Q = L.quiz;
    const img = `img/s${sem}-${String(L.engage.page).padStart(3, '0')}.webp`;

    // ١) الاكتشاف: سؤال صورة الكتاب (اختيار أكثر من إجابة) + صح أو خطأ
    const e = L.engage;
    add(L, 1, { type: 'pic', img, caption: strip(e.caption), q: strip(e.question), o: e.choices.map(strip), a: e.ok,
      exp: strip(e.reveal) || `الإجابات الصحيحة: ${e.ok.map(i => strip(e.choices[i])).join('، ')}${pg(e.page)}`, hint: 'تأمّلِ الصورةَ جيدًا، وقد تكونُ هناك أكثرُ من إجابةٍ صحيحة.', p: e.page });
    const tfTrue = Q.tf.filter(t => t.a), tfFalse = Q.tf.filter(t => !t.a);
    for (const t of Q.tf) add(L, 1, { type: 'tf', q: strip(t.q), a: t.a,
      exp: t.a ? `صحيح ✔ ${strip(t.q)}${pg(t.p)}` : `خطأ ✘ والصواب: ${strip(t.fix)}${pg(t.p)}`, hint: hintFor(L, t.p), p: t.p });

    // ٢) التحدّي و٤) المهمة السرّية: اختيار من متعدد (المواقف والاستنتاج تذهب إلى المهمة السرّية)
    for (const m of Q.mcq) {
      const scen = SCEN.test(strip(m.q));
      add(L, scen ? 4 : 2, { type: 'mcq', q: strip(m.q), o: m.o.map(strip), a: m.a,
        exp: explain(L, m.o[m.a], m.p), hint: hintFor(L, m.p), p: m.p, ...(m.book ? { book: true } : {}) });
    }

    // ٣) الاستكشاف: ترتيب وتصنيف من أنشطة الدرس + صِل بين العمودين من المفردات
    let gi = 0;
    for (const s of L.sections || []) {
      const g = s.game; if (!g) continue; gi++;
      const page = s.pages?.[0];
      if (g.type === 'order') add(L, 3, { type: 'order', q: strip(g.title), steps: g.steps.map(strip),
        exp: `الترتيبُ الصحيح: ${g.steps.map((x, i) => AR(i + 1) + '- ' + strip(x)).join('  ')}${pg(page)}`, hint: hintFor(L, page), p: page });
      if (g.type === 'sort') {
        const items = shuffle(g.items, gi * 7 + n);
        const pick = [];
        for (let c = 0; c < g.cats.length; c++) pick.push(...items.filter(i => i[1] === c).slice(0, g.cats.length > 2 ? 2 : 3));
        add(L, 3, { type: 'sort', q: strip(g.title), cats: g.cats.map(strip), items: pick.map(([t, c]) => [strip(t), c]),
          exp: g.cats.map((c, ci) => `${strip(c)}: ${pick.filter(i => i[1] === ci).map(i => strip(i[0])).join('، ')}`).join(' • ') + pg(page),
          hint: hintFor(L, page), p: page });
      }
    }
    const voc = (L.vocab || []).filter(v => strip(v.d).length < 140);
    if (voc.length >= 3) {
      const pairs = voc.slice(0, 4);
      add(L, 3, { type: 'match', q: 'صِلْ كلَّ مصطلحٍ بمعناه', pairs: pairs.map(v => [strip(v.w), strip(v.d)]),
        exp: pairs.map(v => `${strip(v.w)}: ${strip(v.d)}`).join(' • '), hint: 'ابدأْ بالمصطلحِ الذي تعرفُه جيدًا.', p: pairs[0].p });
      if (voc.length > 4) { const p2 = voc.slice(-4); add(L, 5, { type: 'match', q: 'صِلْ كلَّ مصطلحٍ بمعناه', pairs: p2.map(v => [strip(v.w), strip(v.d)]),
        exp: p2.map(v => `${strip(v.w)}: ${strip(v.d)}`).join(' • '), hint: 'ابدأْ بالمصطلحِ الذي تعرفُه جيدًا.', p: p2[0].p }); }
    }

    // ٤) المهمة السرّية: اكتشفِ الخطأ (عبارةٌ خاطئةٌ بين عباراتٍ صحيحة من الدرس)
    const truths = [...tfTrue.map(t => strip(t.q)), ...(L.summary || []).map(s => strip(s.t))].filter(s => s.length < 150);
    tfFalse.forEach((t, k) => {
      if (truths.length < 2) return;
      const others = shuffle(truths, k * 13 + 5).slice(0, 2);
      const opts = shuffle([strip(t.q), ...others], k + 3);
      add(L, 4, { type: 'error', q: '🔎 اكتشفِ العبارةَ الخاطئة:', o: opts, a: opts.indexOf(strip(t.q)),
        exp: `العبارةُ الخاطئة: «${strip(t.q)}» والصواب: ${strip(t.fix)}${pg(t.p)}`, hint: hintFor(L, t.p), p: t.p });
    });

    // ٥) الكنز: أكمل العبارة (من بنك الكلمات)
    const bank = Q.fill.bank.map(strip);
    Q.fill.items.forEach((it, k) => {
      const ans = strip(it.a);
      const opts = shuffle([ans, ...shuffle(bank.filter(b => b !== ans), k + 11).slice(0, 3)], k + 17);
      add(L, 5, { type: 'fill', q: strip(it.q), o: opts, a: opts.indexOf(ans), exp: explain(L, ans, it.p), hint: hintFor(L, it.p), p: it.p, ...(it.book ? { book: true } : {}) });
    });
  }
}

// تحقّق: لا يسقط أي درس، ولكل درس ٨ أسئلة على الأقل، ولكل مرحلة أسئلة
const report = [];
for (const L of lessons) {
  const qs = questions.filter(q => q.lesson === L.id);
  const st = [1, 2, 3, 4, 5].map(s => qs.filter(q => q.stage === s).length);
  const types = [...new Set(qs.map(q => q.type))];
  report.push(`${L.title.padEnd(45)} ${qs.length} سؤالًا | مراحل ${st.join('/')} | ${types.join(',')}`);
  if (qs.length < 8) throw new Error('أقل من ٨ أسئلة: ' + L.title);
}
for (const isl of ISLANDS) for (const s of [1, 2, 3, 4, 5]) {
  const c = questions.filter(q => q.stage === s && lessons.find(l => l.id === q.lesson).island === isl.id).length;
  if (c < 6) console.warn(`⚠️ ${isl.name} المرحلة ${s}: ${c} أسئلة فقط`);
}
for (const q of questions) {
  if (['mcq', 'error', 'fill'].includes(q.type) && !(q.a >= 0 && q.a < q.o.length)) throw new Error('إجابة غير صالحة ' + q.id);
}

const out = {
  meta: {
    title: 'رحلة صائدي الكنز – علوم الصف الثالث الابتدائي',
    source: 'كتاب الطالب – العلوم – الصف الثالث الابتدائي – الفصلان الدراسيان الأول والثاني (المملكة العربية السعودية)',
    lessons: lessons.length, questions: questions.length, built: new Date().toISOString().slice(0, 10),
  },
  stages: STAGES,
  islands: ISLANDS.map(i => ({ ...i, lessons: lessons.filter(l => l.island === i.id).map(l => l.id),
    chapters: [...new Set(lessons.filter(l => l.island === i.id).map(l => l.chapter))] })),
  lessons, questions,
};
writeFileSync(new URL('../public/data/bank.json', import.meta.url), JSON.stringify(out));
console.log(report.join('\n'));
console.log(`\nالدروس: ${lessons.length} • الأسئلة: ${questions.length}`);
const byType = {}; for (const q of questions) byType[q.type] = (byType[q.type] || 0) + 1; console.log(byType);
