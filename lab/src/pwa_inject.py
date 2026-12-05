# يجعل المعمل قابلًا للتثبيت ويعمل دون إنترنت. شغّله بعد أي بناء جديد للتجارب أو الفهارس:
#   python3 lab/src/pwa_inject.py        (من جذر المستودع أو من أي مكان)
# يضيف إلى كل صفحة HTML في lab/: رابط manifest + أيقونة آيفون + pwa.js، ويولّد offline.json والأيقونات.
import os, re, json, glob
from PIL import Image, ImageDraw, ImageFilter

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {1: 'الأول', 2: 'الثاني', 3: 'الثالث', 4: 'الرابع', 5: 'الخامس', 6: 'السادس'}
MARK = '<!--PWA-->'

def inject(path, rel, ui):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<!--PWA-->.*?<!--/PWA-->', '', s, flags=re.S)
    head = (f'{MARK}<link rel="manifest" href="{rel}manifest.webmanifest"><meta name="theme-color" content="#0d6b62">'
            f'<link rel="apple-touch-icon" href="{rel}apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes">'
            f'<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="معمل العلوم">'
            f'<script src="{rel}pwa.js" data-ui="{ui}" defer></script><!--/PWA-->')
    i = s.index('</head>'); s = s[:i] + head + s[i:]
    open(path, 'w', encoding='utf-8').write(s)

grades = {}
inject(f'{LAB}/index.html', '', 'hub')
for g in range(1, 7):
    d = f'{LAB}/grade{g}'
    files = sorted(os.path.basename(p) for p in glob.glob(f'{d}/*.html'))
    for f in files:
        inject(f'{d}/{f}', '../', 'grade' if f == 'index.html' else 'none')
    size = sum(os.path.getsize(f'{d}/{f}') for f in files)
    grades[str(g)] = {'name': NAMES[g], 'mb': round(size / 1048576), 'files': [f'grade{g}/' if f == 'index.html' else f'grade{g}/{f}' for f in files]}
total = round(sum(sum(os.path.getsize(f'{LAB}/{f}') for f in v['files'] if not f.endswith('/')) for v in grades.values()) / 1048576)
json.dump({'grades': grades, 'totalMB': total}, open(f'{LAB}/offline.json', 'w', encoding='utf-8'), ensure_ascii=False)

json.dump({'name': 'المعمل الافتراضي للعلوم', 'short_name': 'معمل العلوم', 'description': 'تجارب كتاب العلوم للصفوف ١–٦ بمحاكاة ثلاثية الأبعاد — تعمل دون إنترنت',
           'lang': 'ar', 'dir': 'rtl', 'id': './', 'start_url': './index.html', 'scope': './', 'display': 'standalone', 'orientation': 'any',
           'background_color': '#0f1d22', 'theme_color': '#0d6b62',
           'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
                     {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                     {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
          open(f'{LAB}/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False)

def icon(n):
    S = 1024; im = Image.new('RGB', (S, S)); px = im.load()
    for y in range(S):  # تدرّج المعمل
        t = y / S; c = tuple(int(a + (b - a) * t) for a, b in zip((13, 107, 98), (18, 60, 72)))
        for x in range(S): px[x, y] = c
    d = ImageDraw.Draw(im); W = (255, 255, 255)
    # دورق مخروطي داخل المنطقة الآمنة (٦٠٪ الوسطى)
    neck = [(452, 250), (572, 250), (572, 450), (742, 742), (282, 742), (452, 450)]
    d.rounded_rectangle((420, 222, 604, 262), 18, fill=W)
    d.polygon(neck, fill=W)
    liquid = [(370, 600), (654, 600), (742, 742), (282, 742)]
    d.polygon(liquid, fill=(127, 240, 220))
    for cx, cy, r in [(470, 560, 22), (540, 520, 15), (505, 470, 10)]:
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(127, 240, 220))
    return im.resize((n, n), Image.LANCZOS)

for n, name in [(192, 'icon-192.png'), (512, 'icon-512.png'), (180, 'apple-touch-icon.png')]:
    icon(n).save(f'{LAB}/{name}', optimize=True)
print('PWA ok —', sum(len(v['files']) for v in grades.values()), 'pages,', total, 'MB')
