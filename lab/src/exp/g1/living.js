// ===== ما المخلوقاتُ الحيّة؟ وما الأشياءُ غيرُ الحيّة؟ — العلوم · الصف الأول · ص ١٥ =====
import { startLab, THREE, V3, scene, objs, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, Beaker, makePlant, makeRock, makeBowl, AR } from '../../engine/ui.js';
let plant, rock, bowl, cup;
startLab({
  short: 'الحيّ وغير الحيّ', title: 'ما المخلوقاتُ الحيّة؟ وما الأشياءُ غيرُ الحيّة؟', page: 15, grade: 'الأول',
  materials: ['حجر', 'نبات', 'ماء', 'وعاءٌ شفّاف'], safety: 'أغسلُ يديَّ بعدَ لمسِ التربةِ والحجر.',
  hyp: { lead: 'أقارنُ بينَ نباتٍ وحجرٍ أرويهما مدّةَ أسبوع.', q: 'أتوقّعُ أنّه بعدَ أسبوعٍ من الريّ …', opts: [{ k: 'plant', t: 'ينمو النباتُ ويبقى الحجرُ كما هو' }, { k: 'both', t: 'ينمو النباتُ والحجرُ معًا' }, { k: 'none', t: 'لا يتغيّرُ أيٌّ منهما' }], good: 'plant' },
  overview: [[0, 24, 40], [0, 5, 0]],
  build() { plant = makePlant({ leaves: 6 }); plant.position.set(-8, 0, 0); scene.add(plant); blob(plant, 6, 0.5, false);
    bowl = makeBowl(5, 4); bowl.position.set(8, 0, 0); scene.add(bowl); blob(bowl, 6, 0.4, false); rock = makeRock(2.4); rock.position.set(8, 1.9, 0); scene.add(rock);
    cup = new Beaker(); cup.setMl(220); cup.group.position.set(22, 0, 8); scene.add(cup.group); blob(cup.group, 5, 0.5); },
  steps: [
    { title: 'أقارن', hint: 'النبات والحجر', target: () => plant, cam: [[0, 16, 30], [0, 5, 0]], text: 'أنظرُ إلى النباتِ وإلى الحجر. فيمَ يتشابهان، وفيمَ يختلفان؟',
      async run() { await camTo([-8, 12, 18], [-8, 6, 0], 1000); await wait(700); await camTo([8, 10, 16], [8, 2, 0], 1000); await wait(700); },
      q: [{ p: 'فيمَ يختلفُ النباتُ عن الحجر؟', o: ['النباتُ له أوراقٌ وساقٌ ويحتاجُ إلى الماء، والحجرُ صلبٌ لا ينمو', 'لا فرقَ بينهما', 'الحجرُ له أوراق'], a: 0, ex: 'النباتُ له أجزاءٌ كالأوراقِ والساق، ويحتاجُ إلى الماءِ لينمو. أمّا الحجرُ فصلبٌ ولا ينمو.' }] },
    { title: 'أروي النباتَ والحجر', hint: 'كأس الماء', target: () => cup.group, cam: [[0, 20, 34], [0, 5, 0]], text: 'أروي كلًّا من النباتِ والحجرِ بالماء.',
      async run() { for (const x of [-8, 8]) { await carry(cup.group, [x - 4, 12, 0], [0, 0, 0], { h: 3, ms: 700 }); await moveTo(cup.group, [x - 4, 12, 0], 300, [0, 0, -1]); sfx('pour', 0.8); await tween(700, (t) => cup.setMl(cup.ml - 1.2)); await moveTo(cup.group, [x - 4, 12, 0], 250, [0, 0, 0]); } await carry(cup.group, [22, 0, 8], [0, 0, 0], { h: 2, ms: 600 }); } },
    { title: 'ألاحظُ مدّةَ أسبوع', hint: 'النبات', target: () => plant, cam: [[0, 18, 32], [0, 6, 0]], text: 'أروي النباتَ والحجرَ كلَّ يومٍ مدّةَ أسبوع. ماذا يحدث؟',
      async run() { const ff = document.querySelector('#ff'); ff.classList.add('on'); await tween(9000, (t) => { document.querySelector('#ffBar').style.width = t * 100 + '%'; document.querySelector('#ffTime').textContent = 'اليوم ' + AR(1 + Math.floor(t * 6)); plant.userData.grow(t); }, (t) => t); ff.classList.remove('on');
        addNote('بعد أسبوع', 'نما النبات وظهرت له أوراق جديدة، والحجر بقي كما هو'); },
      q: [{ p: 'ماذا حدثَ للنبات؟ وماذا حدثَ للحجر؟', o: ['نما النباتُ وظهرتْ له أوراقٌ جديدة، والحجرُ بقيَ كما هو', 'كبرَ الحجر', 'لم يتغيّرْ أيٌّ منهما'], a: 0, ex: 'النباتُ نما وظهرتْ له أوراقٌ جديدة، أمّا الحجرُ فبقيَ كما هو لم يتغيّر.' }] },
    { title: 'أستنتج', hint: 'النبات', target: () => plant, cam: [[0, 16, 28], [0, 5, 0]], text: 'هل هذا الشيءُ مخلوقٌ حيٌّ أم غيرُ حيّ؟ كيف أعرفُ ذلك؟', async run() { await wait(300); },
      q: [{ p: 'أيُّهما مخلوقٌ حيّ؟', o: ['النبات؛ لأنّه يحتاجُ إلى الماءِ وينمو', 'الحجر', 'كلاهما'], a: 0, ex: 'النباتُ مخلوقٌ حيّ؛ لأنّه يحتاجُ إلى الماءِ وينمو، والحجرُ شيءٌ غيرُ حيّ.' }] }
  ],
  concl: '<p><b>أستنتج:</b> المخلوقُ الحيُّ يحتاجُ إلى الماءِ والغذاءِ وينمو ويتغيّر، مثلَ النبات. والشيءُ غيرُ الحيِّ لا ينمو، مثلَ الحجر.</p>',
  more: 'أبحثُ في ساحةِ مدرستي عن أشياءَ حيّةٍ وأشياءَ غيرِ حيّة، وأرسمُها.'
});
