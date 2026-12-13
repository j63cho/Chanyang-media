import sys,json;sys.path.insert(0,'.')
import numpy as np
import pstime,pswarp
from pstime import verse_beats
from ps_data import D
def gapof(notes):
    notes=sorted(notes);end=0
    for s,e,p in notes:
        if s>end+0.5 and end>0: return round(s-end)
        end=max(end,e)
    return 4
import psparse
def newtimes(n):
    ms,_=psparse.parse(n)
    nv=sum(1 for v in range(4) if any(m['syl'].get(v) for m in ms))
    f,c,notes=pswarp.warp(n);g=gapof(notes)
    tot=sum(m['len'] for m in ms)
    vs=D[n];res=[];mt=[]
    for v,(rep,lines) in enumerate(vs):
        B,starts,totb=verse_beats(ms,v);k=0;off=v*(tot+g)
        for r in range(rep):
            for ko,en in lines:
                res.append(round(float(f(off+B[k][0])),2));k+=len(ko.replace(' ',''))
        mt+= [round(float(f(off+x)),2) for x in starts]
    return res,mt,c,g
if __name__=='__main__':
    import os
    for n in map(int,sys.argv[1:]):
        if not os.path.exists(f'/home/claude/media/psalms/P{n:03d}.mp3'): print(n,'noaudio');continue
        try: res,mt,c,g=newtimes(n)
        except Exception as e: print(n,'ERR',repr(e)[:80]);continue
        old=json.load(open(f'/home/claude/chanyang-media/psalms-meta/{n:03d}.json'))['lyt']
        sj=json.load(open(f'/home/claude/media/psalms/score/{n:02d}/s.json'))
        om=[x[0] for x in sj['m']]
        d=np.array(res)-np.array(old);dm=np.array(mt[:len(om)])-np.array(om)
        print(n,'cost',round(c,2),'gap',g,'lyt max|d|',round(abs(d).max(),2),'mean',round(abs(d).mean(),2),'| meas max|d|',round(abs(dm).max(),2),'mean',round(abs(dm).mean(),2),len(mt),len(om))
