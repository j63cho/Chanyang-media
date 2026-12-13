import sys,glob,numpy as np,librosa,json
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from psparse import parse
A='/mnt/user-data/uploads/시편 150 노래/ACE 합창/'
def verse_beats(ms,v):
    # absolute beat of each syllable for verse index v (0-based), and starts of each measure
    out=[];b=0;starts=[]
    for m in ms:
        starts.append(b)
        for p,t in m['syl'].get(v,[]): out.append((b+p,t))
        b+=m['len']
    return out,starts,b
def audio(n):
    f=glob.glob(A+f'시편 {n:03d}편 *.mp3')[0]
    y,sr=librosa.load(f,sr=22050)
    oenv=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256)
    on=librosa.onset.onset_detect(onset_envelope=oenv,sr=sr,hop_length=256,backtrack=False,units='time',delta=0.08)
    rms=librosa.feature.rms(y=y,hop_length=512)[0];tt=librosa.frames_to_time(range(len(rms)),sr=sr,hop_length=512)
    act=tt[rms>0.02]
    return on,(act[0],act[-1]),len(y)/sr
def fit(n,V=None):
    ms,_=parse(n)
    nv=sum(1 for v in range(4) if any(m['syl'].get(v) for m in ms))
    B0,st,tot=verse_beats(ms,0)
    on,(a0,a1),dur=audio(n)
    exp=np.array([b for b,_ in B0])
    def sc(t0,spb,exp=exp):
        te=t0+exp*spb
        d=np.abs(te[:,None]-on[None,:]).min(1)
        return (d<0.10).sum()
    best=(-1,None,None)
    for spb in np.arange(0.30,1.3,0.01):
        for t0 in np.arange(max(0,a0-1.0),a0+6,0.03):
            s=sc(t0,spb)
            if s>best[0]: best=(s,t0,spb)
    return nv,tot,best,len(exp),(a0,a1,dur),ms
if __name__=='__main__':
    for n in [int(x) for x in sys.argv[1:]]:
        nv,tot,b,ne,act,ms=fit(n)
        print(n,'verses',nv,'beats/verse',tot,'syl',ne,'fit(score,t0,spb)',b,'active',[round(x,1) for x in act],'verse_len_s',round(tot*b[2],1))

def fit_all(n):
    nv,tot,(s,t0,spb),ne,act,ms=fit(n)
    on,_,dur=audio(n)
    out=[]
    cur_t0=t0;cur_spb=spb
    for v in range(nv):
        B,st,tot=verse_beats(ms,v)
        exp=np.array([b for b,_ in B])
        pred=t0+v*tot*spb
        best=(-1,pred,spb)
        for sp in np.arange(spb*0.96,spb*1.04,0.004):
            for t in np.arange(pred-3,pred+3,0.03):
                te=t+exp*sp
                d=np.abs(te[:,None]-on[None,:]).min(1)
                sc=(d<0.10).sum()-0.02*abs(t-pred)
                if sc>best[0]: best=(sc,t,sp)
        out.append((best[1],best[2],len(exp)))
    return nv,tot,out,ms,act
if __name__=='__main__':
    pass
