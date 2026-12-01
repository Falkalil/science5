// ===== كيف يمكنُ عملُ نموذجٍ لسلسلةٍ غذائية؟ — العلوم · الصف السادس · ص ١٣٧ =====
import { startLab, THREE, V3, R, scene, objs, lab, carry, moveTo, tween, wait, camTo, sfx, addNote, blob, makeCard, makeScissors, makeBottle, makeString, cardboardTex, shadowAll, steel } from '../../engine/ui.js';

const LV = [
  { n: 'نبات', col: '#e4f4d8', ink: '#2e6b1f', items: [['عشب', '🌿'], ['قمح', '🌾'], ['ذرة', '🌽'], ['برسيم', '☘️'], ['شجيرة', '🌳'], ['طحالب', '🪴'], ['زهرة', '🌼'], ['تفاح', '🍎']] },
  { n: 'آكل نبات', col: '#fff4cf', ink: '#7a5b00', items: [['جرادة', '🦗'], ['فأر', '🐭'], ['أرنب', '🐰'], ['دودة', '🐛'], ['غزال', '🦌'], ['سنجاب', '🐿️']] },
  { n: 'آكل لحوم', col: '#ffe3cc', ink: '#8a3d00', items: [['ضفدع', '🐸'], ['أفعى', '🐍'], ['ثعلب', '🦊'], ['طائر', '🐦']] },
  { n: 'مفترس أعلى', col: '#ffd6d6', ink: '#8a1010', items: [['صقر', '🦅'], ['ذئب', '🐺']] }
];
// كل بطاقة تتعلّق تحت أيّ بطاقة في المستوى السابق (بحسب الكتاب: ٨ ← ٦ ← ٤ ← ٢)
const PARENT = [null, [0, 1, 2, 5, 4, 3], [0, 1, 2, 3], [1, 2]];
const cards = []; // {m, lv, i, str, home, hang}
let disk, bottle, sciss, punch, sway = 0, drought = [0, 0, 0, 0];

function cardDraw(lv, i) {
  const L = LV[lv], [name, emo] = L.items[i];
  return (x, w, h) => {
    x.fillStyle = L.col; x.fillRect(10, 10, w - 20, h - 20);
    x.font = `${h * 0.36}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emo, w / 2, h * 0.43);
    x.fillStyle = L.ink; x.font = `800 ${h * 0.17}px Tajawal`; x.fillText(name, w / 2, h * 0.8);
    x.font = `700 ${h * 0.09}px Tajawal`; x.globalAlpha = 0.7; x.fillText(L.n, w / 2, h * 0.16); x.globalAlpha = 1;
  };
}

startLab({
  short: 'نموذج السلسلة الغذائية', title: 'كيف يمكنُ عملُ نموذجٍ لسلسلةٍ غذائية؟', page: 137,
  materials: ['مقصّات', 'ورق مقوّى', 'مثقب', 'خيوط (لفّة)', 'قارورة بلاستيكية سعتها لتران'],
  safety: 'أحذرُ عندَ استعمالِ المقصِّ والمثقب.',
  hyp: { lead: 'أتوقّع: «إذا كان نموذجُ السلسلةِ الغذائيةِ يتضمّنُ ٢٠ مخلوقًا حيًّا فإنّه سيبدو …»', q: 'إذا كان نموذجُ السلسلةِ الغذائيةِ يتضمّنُ ٢٠ مخلوقًا حيًّا فإنّه سيبدو …',
    opts: [{ k: 'pyr', t: 'هرمًا: يقلُّ العددُ كلّما ابتعدْنا عن الشمس' }, { k: 'col', t: 'عمودًا: العددُ نفسُه في كلِّ مستوى' }, { k: 'inv', t: 'هرمًا مقلوبًا: يزيدُ العددُ كلّما ابتعدْنا عن الشمس' }], good: 'pyr' },
  overview: [[0, 42, 88], [0, 14, 0]],
  build() {
    bottle = makeBottle({ r: 5, h: 30 }); bottle.position.set(0, 0, 0); scene.add(bottle); blob(bottle, 7, 0.5);
    // قرص الشمس من الورق المقوّى بثمانية ثقوب
    const dt = document.createElement('canvas'); dt.width = dt.height = 512; const x = dt.getContext('2d');
    const g = x.createRadialGradient(256, 256, 30, 256, 256, 256); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#f59a1b'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#7a3d00'; x.font = '800 70px Tajawal'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('الشمس', 256, 256);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; x.fillStyle = '#333'; x.beginPath(); x.arc(256 + Math.cos(a) * 205, 256 + Math.sin(a) * 205, 13, 0, 7); x.fill(); }
    const tex = new THREE.CanvasTexture(dt); tex.colorSpace = THREE.SRGBColorSpace;
    disk = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 0.25, 64), [new THREE.MeshStandardMaterial({ color: 0xd99a3a, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })]);
    disk.position.set(-26, 0.13, 10); shadowAll(disk); scene.add(disk); blob(disk, 11, 0.35);
    // لوح ورق مقوّى كبير تُقصّ منه البطاقات
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(34, 0.15, 22), new THREE.MeshStandardMaterial({ map: cardboardTex(), roughness: 0.85 }));
    sheet.position.set(24, 0.08, 6); sheet.receiveShadow = true; scene.add(sheet); objs.sheet = sheet;
    sciss = makeScissors(); sciss.position.set(8, 0.3, 18); sciss.rotation.y = 0.6; scene.add(sciss);
    // مثقب ورق
    punch = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(6, 1.4, 4), new THREE.MeshPhysicalMaterial({ color: 0x2a5bb0, roughness: 0.35, clearcoat: 0.6 })); base.position.y = 0.7; punch.add(base);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.5, 3.4), steel); lever.position.set(0, 1.9, -0.2); lever.rotation.x = -0.12; punch.add(lever); punch.userData.lever = lever;
    punch.position.set(-14, 0, 18); shadowAll(punch); scene.add(punch); blob(punch, 5, 0.5, false);
    // لفّة خيط
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.6, 32), new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.95 })); spool.position.set(-22, 1.3, 20); spool.castShadow = true; scene.add(spool);
    lab.hooks.push((dt, T) => {
      sway = Math.min(1, sway + dt * 0.5);
      cards.forEach((c, k) => {
        if (!c.hang) return; const p = c.hang();
        const s = Math.sin(T * 1.1 + k) * 0.12 * sway; c.m.position.copy(p); c.m.rotation.set(0, s + c.ry, Math.sin(T * 0.9 + k * 2) * 0.03);
        c.str.userData.set(c.top(), p.clone().add(V3(0, 1.5, 0)));
        const d = drought[c.lv]; if (d > 0) { c.m.material.forEach((mm) => mm.color && mm.color.setRGB(1 - d * 0.55, 1 - d * 0.55, 1 - d * 0.5)); }
      });
    });
  },
  steps: [
    {
      title: 'أقصُّ البطاقاتِ وأكتبُ الأسماء', hint: 'المقصّ', target: () => sciss, cam: [[18, 30, 42], [16, 1, 6]],
      text: 'أقصُّ ٢٠ بطاقةً من الورقِ المقوّى، وأكتبُ على كلِّ بطاقةٍ اسمَ مخلوقٍ حيّ: ٨ نباتات، و٦ حيواناتٍ تأكلُ النباتات، و٤ حيواناتٍ تأكلُ آكلاتِ النباتات، وحيوانينِ يأكلانِ آكلاتِ اللحوم. ثم أثقبُ كلَّ بطاقةٍ وأربطُ فيها خيطًا.',
      tip: 'أحذرُ عندَ استعمالِ المقصّ.',
      async run() {
        await carry(sciss, [24, 0.5, 6], [0, 0.3, 0], { h: 5, ms: 1100 });
        let k = 0;
        for (let lv = 0; lv < 4; lv++) for (let i = 0; i < LV[lv].items.length; i++) {
          const m = makeCard({ w: 4.4, h: 3.2, t: 0.12, color: '#c9a26b', draw: cardDraw(lv, i), text: '' });
          const col = k % 5, row = Math.floor(k / 5); const home = V3(16 + col * 4.8, 0.25, -1 + row * 4);
          m.position.copy(home); m.rotation.x = -Math.PI / 2; m.scale.setScalar(0.01); scene.add(m);
          cards.push({ m, lv, i, home, ry: R(-0.3, 0.3) });
          sciss.position.set(home.x - 2, 0.6, home.z); sfx('foil', 0.25);
          await tween(170, (t) => m.scale.setScalar(Math.max(0.01, t)));
          k++;
        }
        objs.sheet.visible = false;
        // الثقب والخيط
        await carry(sciss, [8, 0.3, 18], [0, 0.6, 0], { h: 3, ms: 800 });
        const lever = punch.userData.lever;
        for (const c of cards) { sfx('click'); c.m.userData.paint('', (x, w, h) => { cardDraw(c.lv, c.i)(x, w, h); x.fillStyle = '#2b2b2b'; x.beginPath(); x.arc(w / 2, h * 0.07, 9, 0, 7); x.fill(); }); }
        await tween(500, (t) => { lever.rotation.x = -0.12 + Math.sin(t * Math.PI) * 0.14; });
        addNote('البطاقات', '٢٠ بطاقة: ٨ نباتات، ٦ آكلات نبات، ٤ آكلات لحوم، ٢ مفترسان أعلى');
      },
      q: [{ p: 'كم بطاقةً أحتاجُ في كلِّ مستوى بحسبِ الكتاب؟', o: ['٨ نباتات، ٦ آكلاتُ نبات، ٤ آكلاتُ لحوم، ٢ مفترسان', '٥ في كلِّ مستوى', '٢ نباتان، ٤، ٦، ٨ مفترسات'], a: 0, ex: 'يقلُّ العددُ في كلِّ مستوى: ٨ ثم ٦ ثم ٤ ثم ٢، ومجموعُها ٢٠ بطاقة.' }]
    },
    {
      title: 'أعملُ نموذجًا', hint: 'القارورة', target: () => bottle, cam: [[0, 36, 70], [0, 22, 0]],
      text: 'أثبّتُ قرصَ الورقِ المقوّى فوقَ القارورةِ ليمثّلَ الشمس، وأعلّقُ بطاقاتِ النباتاتِ الثماني في ثقوبِه، ثم أعلّقُ تحتَها آكلاتِ النباتات، ثم آكلاتِ اللحوم، ثم المفترسَينِ الأعلى.',
      async run() {
        await carry(disk, [0, 30.8, 0], [0, 0, 0], { h: 16, ms: 1600 }); sfx('tap');
        const D = () => disk.position;
        const lvCards = [0, 1, 2, 3].map((lv) => cards.filter((c) => c.lv === lv));
        for (let lv = 0; lv < 4; lv++) {
          for (let i = 0; i < lvCards[lv].length; i++) {
            const c = lvCards[lv][i]; let top;
            if (lv === 0) { const a = i / 8 * Math.PI * 2; top = () => V3(D().x + Math.cos(a) * 8.2, D().y - 0.1, D().z + Math.sin(a) * 8.2); }
            else { const par = lvCards[lv - 1][PARENT[lv][i]]; top = () => par.m.position.clone().add(V3(0, -1.6, 0)); }
            c.top = top; c.str = makeString();
            const target = () => top().add(V3(0, -4.8, 0));
            const p0 = c.m.position.clone(), q0 = c.m.quaternion.clone(), q1 = new THREE.Quaternion();
            c.str.userData.set(top(), p0);
            await tween(520, (t) => { c.m.position.lerpVectors(p0, target(), t); c.m.quaternion.slerpQuaternions(q0, q1, t); c.str.userData.set(top(), c.m.position.clone().add(V3(0, 1.5, 0))); });
            c.hang = target; sfx('tap');
          }
          await wait(300);
        }
        addNote('النموذج', 'الشمس في الأعلى، ثم ٨ ← ٦ ← ٤ ← ٢ بطاقة في المستويات المتتالية');
      },
      q: [{ p: 'ألاحظ: ما عددُ المستوياتِ في نموذجي؟ وماذا يحدثُ لعددِ المخلوقاتِ كلّما ابتعدْنا عن الشمس؟', o: ['أربعةُ مستويات، ويقلُّ العددُ: ٨ ← ٦ ← ٤ ← ٢', 'مستويان، ويزيدُ العدد', 'أربعةُ مستويات، والعددُ ثابت'], a: 0, ex: 'أربعةُ مستويات؛ ويقلُّ عددُ المخلوقاتِ في كلِّ مستوى كلّما ابتعدْنا عن الشمس، فيشبهُ النموذجُ الهرم.' }]
    },
    {
      title: 'أستنتج: ماذا لو حدثَ جفاف؟', hint: 'قرص الشمس', target: () => disk, cam: [[0, 32, 64], [0, 20, 0]],
      text: 'أفترضُ أنّ جفافًا دمّرَ جميعَ النباتات. أراقبُ ما يحدثُ لبقيّةِ المستوياتِ في النموذج.',
      async run() {
        const ff = document.querySelector('#ff'); ff.querySelector('span').textContent = 'جفاف'; ff.classList.add('on'); sfx('sand', 3);
        for (let lv = 0; lv < 4; lv++) {
          await tween(1500, (t) => { drought[lv] = t; document.querySelector('#ffBar').style.width = ((lv + t) / 4 * 100) + '%'; document.querySelector('#ffTime').textContent = ['النباتات', 'آكلات النبات', 'آكلات اللحوم', 'المفترسات'][lv]; });
        }
        // تسقطُ البطاقاتُ الذابلة
        for (const c of cards.slice().reverse()) { const h = c.hang; c.hang = null; c.str.visible = false; const p0 = c.m.position.clone(); const p1 = V3(p0.x * 1.3, 0.2, p0.z * 1.3 + 4); await tween(160, (t) => c.m.position.lerpVectors(p0, p1, t)); c.m.rotation.set(-Math.PI / 2, R(-1, 1), 0); }
        ff.classList.remove('on'); ff.querySelector('span').textContent = 'تسريعُ الزمن';
        addNote('بعد الجفاف', 'ماتت النباتات، فلم يجد آكلو النبات غذاءً، ثم تبعتهم آكلات اللحوم والمفترسات');
      },
      q: [{ p: 'أستنتج: ماذا يمكنُ أن يحدثَ لجماعاتِ الحيواناتِ لو حدثَ جفافٌ دمّرَ جميعَ النباتات؟', o: ['تموتُ آكلاتُ النباتاتِ أو تهاجر، ثم يتبعُها موتُ آكلاتِ اللحوم', 'لا يتأثّرُ إلا النبات', 'تزدادُ أعدادُ الحيوانات'], a: 0, ex: 'تموتُ آكلاتُ النباتاتِ أو تهاجرُ لعدمِ وجودِ غذاء، ثم يتبعُها موتُ آكلاتِ اللحومِ التي تعتمدُ عليها؛ فكلُّ مستوى يعتمدُ على المستوى الذي قبلَه.' }]
    }
  ],
  concl: '<p><b>الاستنتاج:</b> تنتقلُ الطاقةُ من الشمسِ إلى النباتات (المنتجات)، ثم إلى آكلاتِ النبات، ثم إلى آكلاتِ اللحوم. ويقلُّ عددُ المخلوقاتِ في كلِّ مستوى كلّما ابتعدْنا عن الشمس، فيشبهُ النموذجُ الهرم.</p>',
  more: 'ما التغيّراتُ التي تحدثُ في نظامٍ بيئيّ، وتجعلُ الحيواناتِ الجديدةَ تتركُه؟ أضعُ توقّعًا، وأصمّمُ طريقةً لاختبارِه، وأشاركُ زملائي في الأفكارِ التي توصّلتُ إليها.'
});
