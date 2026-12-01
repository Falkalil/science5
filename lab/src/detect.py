import numpy as np, sys, json
from PIL import Image, ImageDraw
from scipy import ndimage as nd
def page_path(g,p): return f'/home/claude/science5/{"pages" if g==5 else f"grade{g}/pages"}/{p:03d}.webp'
def detect(g,p):
    im=Image.open(page_path(g,p)).convert('RGB'); W0,H0=im.size
    s=400/W0; sm=im.resize((400,int(H0*s))); a=np.asarray(sm).astype(int); H,W=a.shape[:2]
    white=(a.min(2)>228)
    lab,n=nd.label(nd.binary_opening(white,iterations=2))
    best=None
    for i,sl in enumerate(nd.find_objects(lab),1):
        y,x=sl; h=y.stop-y.start; w=x.stop-x.start
        if h<0.25*H or w<0.1*W or w>0.45*W or x.start>0.5*W: continue
        area=(lab[sl]==i).sum()
        if best is None or area>best[0]: best=(area,x.start,y.start,x.stop,y.stop)
    if not best: return None,[]
    _,x0,y0,x1,y1=best
    reg=~white[y0:y1,x0:x1]
    rows=reg.sum(1)>2
    blocks=[];st=None
    for i,r in enumerate(list(rows)+[False]):
        if r and st is None: st=i
        if not r and st is not None:
            blocks.append([st,i]); st=None
    # merge blocks separated by tiny gaps
    m=[]
    for b in blocks:
        if m and b[0]-m[-1][1]<3: m[-1][1]=b[1]
        else: m.append(b)
    out=[]
    for b0,b1 in m:
        h=b1-b0
        if h<0.03*H: continue   # labels / header text
        cols=reg[b0:b1].sum(0)>1; xs=np.where(cols)[0]
        if len(xs)==0: continue
        out.append([ (x0+xs[0])/W, (y0+b0)/H, (xs[-1]-xs[0]+1)/W, h/H ])
    return [x0/W,y0/H,(x1-x0)/W,(y1-y0)/H], out
def crops_for(g,p):
    try: box,c=detect(g,p)
    except Exception: return {}
    if not box or not c: return {}
    if g>=5: return {'group': c[0]}
    return {'items': c, 'group': box}
if __name__=='__main__':
    sheets=[]
    for gp in sys.argv[1:]:
        g,p=map(int,gp.split(':')); box,crops=detect(g,p)
        im=Image.open(page_path(g,p)).convert('RGB'); im.thumbnail((300,420)); d=ImageDraw.Draw(im); W,H=im.size
        if box: d.rectangle([box[0]*W,box[1]*H,(box[0]+box[2])*W,(box[1]+box[3])*H],outline='blue',width=2)
        for c in crops: d.rectangle([c[0]*W,c[1]*H,(c[0]+c[2])*W,(c[1]+c[3])*H],outline='red',width=2)
        d.text((5,5),f'{g}:{p} n={len(crops)}',fill='black'); sheets.append(im)
    W=sum(i.width for i in sheets[:4]); rows=[sheets[i:i+4] for i in range(0,len(sheets),4)]
    out=Image.new('RGB',(4*300,420*len(rows)),'white')
    for r,row in enumerate(rows):
        for c,i in enumerate(row): out.paste(i,(c*300,r*420))
    out.save('/home/claude/shots/crops.png')
