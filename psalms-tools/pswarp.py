import sys,os,glob,numpy as np,librosa,mido
A='/mnt/user-data/uploads/시편 150 노래/ACE 합창/'
HB=0.0625
def midi_notes(n):
    f=A+f'ps{n:03d}_ace2.mid'
    if not os.path.exists(f): f=glob.glob(A+f'ps{n:03d}/*ace2.mid')[0] if glob.glob(A+f'ps{n:03d}/*ace2.mid') else None
    m=mido.MidiFile(f);out=[]
    for t in m.tracks:
        tk=0;act={}
        for x in t:
            tk+=x.time
            if x.type=='note_on' and x.velocity>0: act[x.note]=tk
            elif x.type in('note_off','note_on') and x.note in act:
                out.append((act.pop(x.note)/480,tk/480,x.note))
    return out
def ref_feat(notes,pad_b=2.0,tail_b=2.0):
    tot=max(e for _,e,_ in notes)
    nf=int(np.ceil((tot+pad_b+tail_b)/HB))
    X=np.zeros((13,nf))
    for s,e,p in notes:
        a=int(round((s+pad_b)/HB));b=max(a+1,int(round((e+pad_b)/HB)))
        X[p%12,a:b]+=1
    nz=X[:12].sum(0)>0
    X[:12]/= (np.linalg.norm(X[:12],axis=0)+1e-9)
    X[12,~nz]=1
    return X,pad_b
def audio_feat(n,hop=1024):
    f=f'/home/claude/media/psalms/P{n:03d}.mp3'
    y,sr=librosa.load(f,sr=22050)
    ch=librosa.feature.chroma_cqt(y=y,sr=sr,hop_length=hop,n_chroma=12)
    rms=librosa.feature.rms(y=y,hop_length=hop)[0][:ch.shape[1]]
    ch=ch[:,:len(rms)]
    ch=ch/(np.linalg.norm(ch,axis=0)+1e-9)
    sil=rms<0.15*np.percentile(rms,95)
    X=np.vstack([ch,np.zeros((1,ch.shape[1]))]);X[:12,sil]=0;X[12,sil]=1
    act=np.where(~sil)[0];a=max(0,act[0]-int(1.5*sr/hop));b=min(X.shape[1],act[-1]+int(1.5*sr/hop))
    return X[:,a:b],hop/sr,a*hop/sr
def warp(n):
    notes=midi_notes(n)
    R,pad=ref_feat(notes);Y,dt,aoff=audio_feat(n)
    D,wp=librosa.sequence.dtw(X=R,Y=Y,metric='cosine',step_sizes_sigma=np.array([[1,1],[1,2],[2,1]]),weights_mul=np.array([1.0,1.2,1.2]))
    wp=wp[::-1]
    # ref frame -> mean audio time
    nf=R.shape[1];tm=np.full(nf,np.nan)
    for i in range(nf):
        j=wp[wp[:,0]==i,1]
        if len(j): tm[i]=j.mean()*dt+aoff
    ok=~np.isnan(tm);beats=np.arange(nf)*HB-pad
    tm=np.maximum.accumulate(np.interp(beats,beats[ok],tm[ok]))
    cost=D[-1,-1]/len(wp)
    return (lambda b: float(np.interp(b,beats,tm))),cost,notes
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        f,c,notes=warp(n)
        print(n,'cost',round(c,3),[round(f(b),2) for b in (0,1,5,32,64,65,100,128)])
