import sys,os,json,glob,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from ps_data import D
import pstime
from pstime import verse_beats
import pdfplumber
from PIL import Image
OUT='/home/claude/media/psalms/score'
def systems(n):
    f=glob.glob(f'/mnt/user-data/uploads/시편 150 노래/악보 (4부)/시편 {n:03d}편*.pdf')[0]
    p=pdfplumber.open(f).pages[0]
    V=[l for l in p.lines if abs(l['x0']-l['x1'])<0.8]
    conn=sorted([l for l in V if (l['bottom']-l['top'])>100 and (l.get('linewidth') or 0)>0.85],key=lambda l:l['top'])
    sysl=[]
    for c in conn:
        xs=[c['x0']]+[l['x0'] for l in V if 20<(l['bottom']-l['top'])<27 and abs(l['top']-c['top'])<1.5 and l['x0']>c['x0']+5]
        xs=sorted(xs);cl=[]
        for x in xs:
            if cl and x-cl[-1]<8: cl[-1]=x
            else: cl.append(x)
        sysl.append((c['top'],c['bottom'],[round(x,1) for x in cl]))
    return f,p.width,p.height,sysl
def build(n,write=True):
    nv,tot,out,ms,act=pstime.fit_all(n)
    vs=D[n]; assert nv==len(vs),(n,nv,len(vs))
    f,pw,ph,sysl=systems(n)
    # measure boxes
    boxes=[]
    for top,bot,xs in sysl:
        for a,b in zip(xs[:-1],xs[1:]): boxes.append((a,top,b,bot))
    assert len(boxes)==len(ms),(n,len(boxes),len(ms))
    cy0=max(0,min(t for t,_,_ in sysl)-20); cy1=min(ph,max(b for _,b,_ in sysl)+75)
    H=cy1-cy0
    rects=[[round(a/pw,4),round((t-cy0)/H,4),round((b-a)/pw,4),round((bt-t)/H,4)] for a,t,b,bt in boxes]
    lyr=[];lyt=[];m=[]
    for v,(rep,lines) in enumerate(vs):
        t0,spb,_=out[v]
        B,starts,totb=verse_beats(ms,v)
        k=0
        for r in range(rep):
            for ko,en in lines:
                cnt=len(ko.replace(' ',''))
                lyt.append(round(float(t0+B[k][0]*spb),2));k+=cnt
                lyr.append([f'{v+1}절',ko,en])
        for i,r in enumerate(rects):
            m.append([round(float(t0+starts[i]*spb),2),0]+r)
    sj={'pages':1,'ratio':round(H/pw,4),'m':m}
    meta={'lyr':lyr,'lyt':lyt}
    if write:
        d=f'{OUT}/{n:02d}';os.makedirs(d,exist_ok=True)
        subprocess.run(['pdftoppm','-r','150','-png','-singlefile',f,'/tmp/_pg'],check=True)
        im=Image.open('/tmp/_pg.png');s=im.width/pw
        im=im.crop((0,int(cy0*s),im.width,int(cy1*s)))
        im.save(f'{d}/p1.webp','WEBP',quality=88)
        json.dump(sj,open(f'{d}/s.json','w'),separators=(',',':'))
        os.makedirs('/home/claude/chanyang-media/psalms-meta',exist_ok=True)
        json.dump(meta,open(f'/home/claude/chanyang-media/psalms-meta/{n:03d}.json','w'),ensure_ascii=False,separators=(',',':'))
    return sj,meta,out
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        sj,meta,out=build(n)
        print(n,len(sj['m']),'ratio',sj['ratio'],'lyt',meta['lyt'][:3],'...',meta['lyt'][-1],'rect0',sj['m'][0])
