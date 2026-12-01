# python3 build_grade.py <grade 1-6> <exp_dir> <out_dir>
import subprocess,base64,glob,os,re,sys,io,json
sys.path.insert(0,'/home/claude/crop'); from detect import crops_for
from PIL import Image
g,src,out=int(sys.argv[1]),sys.argv[2],sys.argv[3]
F='/home/claude/science5/fonts/'; PG='/home/claude/science5/'+('pages' if g==5 else f'grade{g}/pages')
css=''
for sub in ['arabic','latin']:
    rng = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC,U+0660-0669" if sub=='arabic' else "U+0000-00FF,U+2000-206F,U+2212"
    for w in [500,700,800]:
        b=base64.b64encode(open(F+f'tajawal-{sub}-{w}-normal.woff2','rb').read()).decode()
        css+=f"@font-face{{font-family:'Tajawal';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{rng}}}\n"
tpl=open('/home/claude/lab/src/engine/index.html').read().replace('/*FONTS*/',css)
os.makedirs(out,exist_ok=True)
for p in sorted(glob.glob(f'{src}/*.js')):
    n=os.path.basename(p)[:-3]; code=open(p,encoding='utf-8').read()
    m=re.search(r'page:\s*(\d+)',code); book=''
    if m and os.path.exists(f'{PG}/{int(m.group(1)):03d}.webp'):
        im=Image.open(f'{PG}/{int(m.group(1)):03d}.webp').convert('RGB'); im.thumbnail((1000,1400)); bio=io.BytesIO(); im.save(bio,'WEBP',quality=74)
        book='<script>window.__BOOK="data:image/webp;base64,'+base64.b64encode(bio.getvalue()).decode()+'";window.__CROPS='+json.dumps(crops_for(g,int(m.group(1))))+'</script>\n'
    r=subprocess.run(['npx','esbuild',p,'--bundle','--minify','--format=iife','--target=es2020',f'--outfile={out}/{n}.js','--log-level=error'],capture_output=True,text=True)
    if r.returncode: print('FAIL',n,r.stderr[:300]); continue
    js=open(f'{out}/{n}.js').read(); os.remove(f'{out}/{n}.js'); i=tpl.index('<script>/*APP*/')
    open(f'{out}/{n}.html','w').write(tpl[:i]+book+'<script>'+js+tpl[i+len('<script>/*APP*/'):]); print('ok',n,'book' if book else 'no-book')
