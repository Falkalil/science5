import base64, subprocess, sys
F='../../fonts/'
subprocess.run(['npx','esbuild','pilot/main.js','--bundle','--minify','--format=iife','--target=es2020','--outfile=dist/app.js'],check=True)
css=''
for sub in ['arabic','latin']:
    rng = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC,U+0660-0669" if sub=='arabic' else "U+0000-00FF,U+2000-206F,U+2212"
    for w in [500,700,800]:
        b=base64.b64encode(open(F+f'tajawal-{sub}-{w}-normal.woff2','rb').read()).decode()
        css+=f"@font-face{{font-family:'Tajawal';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{rng}}}\n"
html=open('pilot/index.html').read()
js=open('dist/app.js').read()
assert '</script' not in js
html=html.replace('/*FONTS*/',lambda m:css) if False else html.replace('/*FONTS*/',css)
i=html.index('/*APP*/'); html=html[:i]+js+html[i+7:]
open('dist/index.html','w').write(html)
print(len(html)//1024,'KB')
