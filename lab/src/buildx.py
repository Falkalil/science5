import base64, subprocess, sys
F='../../fonts/'
css=''
for sub in ['arabic','latin']:
    rng = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC,U+0660-0669" if sub=='arabic' else "U+0000-00FF,U+2000-206F,U+2212"
    for w in [500,700,800]:
        b=base64.b64encode(open(F+f'tajawal-{sub}-{w}-normal.woff2','rb').read()).decode()
        css+=f"@font-face{{font-family:'Tajawal';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{rng}}}\n"
tpl=open('engine/index.html').read()
for name in sys.argv[1:]:
    subprocess.run(['npx','esbuild',f'exp/{name}.js','--bundle','--minify','--format=iife','--target=es2020',f'--outfile=dist/{name}.js','--log-level=warning'],check=True)
    js=open(f'dist/{name}.js').read(); assert '</script' not in js
    h=tpl.replace('/*FONTS*/',css); i=h.index('/*APP*/'); h=h[:i]+js+h[i+7:]
    open(f'dist/{name}.html','w').write(h); print(name, len(h)//1024,'KB')
