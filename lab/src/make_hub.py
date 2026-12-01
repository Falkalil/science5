# python3 make_hub.py <grade> <exp_dir> <out_dir> [extra:file|title|page ...]
import sys,os,re,glob,io,base64,json
from PIL import Image
sys.path.insert(0,'/home/claude/crop'); from detect import crops_for, page_path
NAMES={1:'الأول',2:'الثاني',3:'الثالث',4:'الرابع',5:'الخامس',6:'السادس'}
AR=lambda s: str(s).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
g,src,out=int(sys.argv[1]),sys.argv[2],sys.argv[3]
items=[]
for p in sorted(glob.glob(f'{src}/*.js')):
    s=open(p,encoding='utf-8').read(); n=os.path.basename(p)[:-3]
    t=re.search(r"title:\s*'([^']*)'",s).group(1); pg=int(re.search(r'page:\s*(\d+)',s).group(1)); items.append((n+'.html',t,pg))
for e in sys.argv[4:]: f,t,pg=e.split('|'); items.append((f,t,int(pg)))
items.sort(key=lambda x:x[2])
def thumb(pg):
    im=Image.open(page_path(g,pg)).convert('RGB'); W,H=im.size; c=crops_for(g,pg)
    box=c.get('group') or (c.get('items') or [None])[0]
    if box: x,y,w,h=box; im=im.crop((int(x*W),int(y*H),int((x+w)*W),int((y+h)*H)))
    else: im=im.crop((0,int(H*0.05),W,int(H*0.45)))
    bg=Image.new('RGB',(480,300),'white'); im.thumbnail((460,280)); bg.paste(im,((480-im.width)//2,(300-im.height)//2))
    b=io.BytesIO(); bg.save(b,'WEBP',quality=70); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
cards=''.join(f'<a class="c" href="{f}"><img src="{thumb(pg)}" alt=""><div class="b"><span class="pg">ص {AR(pg)}</span><h2>{t}</h2><span class="go">ابدأ التجربة ←</span></div></a>' for f,t,pg in items)
F='/home/claude/science5/fonts/'
font=''.join(f"@font-face{{font-family:'Tajawal';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(F+f'tajawal-arabic-{w}-normal.woff2','rb').read()).decode()}) format('woff2')}}" for w in [500,800])
html=f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>المعمل الافتراضي — العلوم — الصف {NAMES[g]}</title>
<style>{font}
*{{box-sizing:border-box;margin:0}}body{{font-family:Tajawal,system-ui,sans-serif;background:#0f1d22;color:#eef4f5;min-height:100vh}}
header{{padding:38px 18px 26px;text-align:center;background:linear-gradient(160deg,#0d6b62,#123c48 70%)}}
header small{{color:#9ff3e4;font-weight:800;font-size:14px}}h1{{font-size:clamp(26px,5vw,40px);font-weight:800;margin:6px 0}}header p{{opacity:.85;font-size:15px}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;max-width:1180px;margin:22px auto;padding:0 16px}}
.c{{display:flex;flex-direction:column;background:#172a31;border:1px solid rgba(255,255,255,.08);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .2s,box-shadow .2s}}
.c:hover{{transform:translateY(-4px);box-shadow:0 14px 30px rgba(0,0,0,.35)}}.c img{{width:100%;aspect-ratio:480/300;object-fit:contain;background:#fff;display:block}}
.b{{padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px;flex:1}}.pg{{font-size:12.5px;color:#7ff0dc;font-weight:800}}h2{{font-size:16.5px;line-height:1.55;font-weight:800;flex:1}}.go{{font-size:13.5px;color:#9fe6da;font-weight:800}}
footer{{text-align:center;padding:20px;opacity:.7;font-size:13px}}</style></head><body>
<header><small>العلوم · الفصل الدراسي الأول</small><h1>المعمل الافتراضي — الصف {NAMES[g]}</h1><p>{AR(len(items))} تجربة من كتاب الطالب بمحاكاةٍ ثلاثيةِ الأبعاد، تعمل بدون إنترنت</p></header>
<main class="g">{cards}</main><footer>تصميم: أ. فهد الشيخي</footer></body></html>'''
os.makedirs(out,exist_ok=True); open(f'{out}/index.html','w',encoding='utf-8').write(html); print(len(items),'cards',len(html)//1024,'KB')
