import sys,os,json,subprocess,warnings;warnings.filterwarnings('ignore')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,mido
import pswarp,psparse
from pstime import verse_beats
from ps_data2 import D2
import psbuild,glob,pdfplumber
def systems(n):
    f=glob.glob(f'/mnt/user-data/uploads/시편 150 노래/악보 (4부)/시편 {n:03d}편*.pdf')[0]
    sysl=[]
    for pi,p in enumerate(pdfplumber.open(f).pages):
        sysl+=_sys(p,pi)
    return f,p.width,p.height,sysl
def _sys(p,pi):
    V=[l for l in p.lines if abs(l['x0']-l['x1'])<0.8]
    conn=sorted([l for l in V if (l['bottom']-l['top'])>60 and l['x0']<25],key=lambda l:l['top'])
    sysl=[]
    for c in conn:
        xs=[c['x0']]+[l['x0'] for l in V if 15<(l["bottom"]-l["top"])<27 and abs(l['top']-c['top'])<1.5 and l['x0']>c['x0']+5 and any(abs(q['x0']-l['x0'])<0.6 and abs(q['top']-c['bottom'])<2.5 and 15<(q["bottom"]-q["top"])<27 for q in V)]
        xs=sorted(xs);cl=[]
        for x in xs:
            if cl and x-cl[-1]<8: cl[-1]=x
            else: cl.append(x)
        sysl.append((pi,c['top'],c['bottom'],[round(x,1) for x in cl]))
    return sysl
from PIL import Image
SH=0.13
OUT='/home/claude/media/psalms/score'
def sop(n):
    mid=mido.MidiFile(pswarp.A+f'ps{n:03d}_ace2.mid');t=0;ev=[]
    for m in mid.tracks[0]:
        t+=m.time
        if m.type=='lyrics' and m.text!='-': ev.append(t/480)
    return ev
def build(n,write=True):
    ms,_=psparse.parse(n)
    vs=D2[n];ev=sop(n)
    f,c,notes=pswarp.warp(n)
    nv=len(vs)
    f_,pw,ph,sysl=systems(n)
    boxes=[]
    npg=max(x[0] for x in sysl)+1;crop={};off=0
    for pi in range(npg):
        ss=[x for x in sysl if x[0]==pi]
        a0=max(0,min(x[1] for x in ss)-20);a1=min(ph,max(x[2] for x in ss)+75)
        crop[pi]=(a0,a1,off);off+=a1-a0
    H=off
    for pi,top,bot,xs in sysl:
        for a,b in zip(xs[:-1],xs[1:]): boxes.append((a,top+crop[pi][2]-crop[pi][0],b,bot+crop[pi][2]-crop[pi][0]))
    assert len(boxes)==len(ms),(n,len(boxes),len(ms))
    rects=[[round(a/pw,4),round(t/H,4),round((b-a)/pw,4),round((bt-t)/H,4)] for a,t,b,bt in boxes]
    lyr=[];lyt=[];m=[];k=0
    for vi,ent in enumerate(vs):
        rep,lines=ent[0],ent[1]
        v,m0,m1=(ent[2] if len(ent)>2 else (vi,0,999))
        lab=ent[3] if len(ent)>3 else f'{v+1}절'
        B,starts,_=verse_beats(ms,v)
        sung=[i for i,mm in enumerate(ms) if mm['syl'].get(v) and m0<=i<m1]
        i0=sung[0];p0=ms[i0]['syl'][v][0][0]
        nsyl=sum(len(l[0].replace(' ','')) for l in lines)
        sc=sum(len(x.strip()) for i,mm in enumerate(ms) if m0<=i<m1 for p,x in mm['syl'].get(v,[]))
        passes=rep if sc*rep==nsyl*rep and sc==nsyl and rep>1 else 1
        k0=k
        for r in range(rep):
            for ko,en in lines:
                lyt.append(round(float(f(ev[k]))-SH,2));lyr.append([lab,ko,en]);k+=len(ko.replace(' ',''))
        per=(k-k0)//passes
        for q in range(passes):
            base=ev[k0+q*per]-p0
            for i in sung:
                m.append([round(float(f(base+starts[i]-starts[i0]))-SH,2),0]+rects[i])
    assert k==len(ev),(n,k,len(ev))
    sj={'pages':1,'ratio':round(H/pw,4),'m':m};meta={'lyr':lyr,'lyt':lyt}
    if write:
        d=f'{OUT}/{n:02d}';os.makedirs(d,exist_ok=True)
        subprocess.run(['pdftoppm','-r','150','-png',f_,'/tmp/_pg'],check=True)
        pgs=sorted(glob.glob('/tmp/_pg*.png'))
        parts=[]
        for pi in range(npg):
            im=Image.open(pgs[pi]);s=im.width/pw;a0,a1,_=crop[pi]
            parts.append(im.crop((0,int(a0*s),im.width,int(a1*s))))
        out=Image.new('RGB',(parts[0].width,sum(q.height for q in parts)),'white');y=0
        for q in parts: out.paste(q,(0,y));y+=q.height
        out.save(f'{d}/p1.webp','WEBP',quality=88)
        for g in pgs: os.remove(g)
        json.dump(sj,open(f'{d}/s.json','w'),separators=(',',':'))
        json.dump(meta,open(f'/home/claude/chanyang-media/psalms-meta/{n:03d}.json','w'),ensure_ascii=False,separators=(',',':'))
    return sj,meta,c
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        sj,meta,c=build(n)
        dur=float(os.popen(f"ffprobe -v error -show_entries format=duration -of csv=p=0 /home/claude/media/psalms/P{n:03d}.mp3").read())
        print(n,'cost',round(c,2),'lyt',meta['lyt'][:3],'..',meta['lyt'][-1],'meas',len(sj['m']),sj['m'][-1][0],'dur',round(dur,1),'mono',all(np.diff(meta['lyt'])>=0) and all(np.diff([x[0] for x in sj['m']])>=0))
