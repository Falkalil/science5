# يبني APK المعمل الافتراضي من قالب APK كتاب العلوم (نفس مشغّل WebView) باسم حزمة مستقل
import sys, struct, zipfile, io, os, glob
sys.path.insert(0, '/home/claude/apkref')
from axml import replace_pool, read_pool
from PIL import Image

REF = '/home/claude/apkref/science5.apk'
OUT = '/home/claude/apkbuild/lab-unsigned.apk'
PKG, NAME = 'sa.scilab.app', 'معمل العلوم'
ICON = Image.open('/home/claude/science5/lab/icon-512.png').convert('RGBA')

z = zipfile.ZipFile(REF)
man, old = replace_pool(z.read('AndroidManifest.xml'), 8, {'sa.sci5.book': PKG, '.MainActivity': 'sa.sci5.book.MainActivity', '1.7': '1.0'})
arsc, olds = replace_pool(z.read('resources.arsc'), 12, {'علوم الخامس': NAME})
arsc = bytearray(arsc)
# اسم الحزمة داخل جدول الموارد
p = 12 + read_pool(bytes(arsc), 12)[3]
t, hs, size, pid = struct.unpack_from('<HHII', arsc, p); assert t == 0x200
arsc[p + 12:p + 12 + 256] = PKG.encode('utf-16-le').ljust(256, b'\0')

with zipfile.ZipFile(OUT, 'w') as o:
    o.writestr(zipfile.ZipInfo('AndroidManifest.xml', (1980, 1, 1, 0, 0, 0)), man, zipfile.ZIP_DEFLATED)
    zi = zipfile.ZipInfo('resources.arsc', (1980, 1, 1, 0, 0, 0)); o.writestr(zi, bytes(arsc), zipfile.ZIP_STORED)
    o.writestr(zipfile.ZipInfo('classes.dex', (1980, 1, 1, 0, 0, 0)), z.read('classes.dex'), zipfile.ZIP_DEFLATED)
    for n in [i.filename for i in z.infolist() if i.filename.startswith('res/')]:
        s = Image.open(io.BytesIO(z.read(n))).size[0]; b = io.BytesIO(); ICON.resize((s, s), Image.LANCZOS).save(b, 'PNG', optimize=True)
        o.writestr(zipfile.ZipInfo(n, (1980, 1, 1, 0, 0, 0)), b.getvalue(), zipfile.ZIP_STORED)
    A = '/home/claude/apkbuild/assets'
    for f in sorted(glob.glob(A + '/**/*.html', recursive=True)):
        o.write(f, 'assets/' + os.path.relpath(f, A), zipfile.ZIP_DEFLATED)
print('ok', os.path.getsize(OUT) // 1048576, 'MB')
