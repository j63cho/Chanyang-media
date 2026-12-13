"""끝 무음 자르기 + 혼자 튀는 숨소리 줄이기. 사용: psaudio.py in.mp3 out.mp3  (제자리 가능: in==out)"""
import sys,subprocess,os,numpy as np,librosa,soundfile as sf
def process(src,dst,tail=1.5,breath_db=-20,verbose=True):
    y,sr=librosa.load(src,sr=None,mono=False)
    if y.ndim==1:y=y[None,:]
    m=y.mean(0);hop=int(sr*0.01)
    rms=librosa.feature.rms(y=m,frame_length=int(sr*0.04)|1,hop_length=hop)[0]
    fl=librosa.feature.spectral_flatness(y=m,n_fft=1024,hop_length=hop)[0]
    db=20*np.log10(rms+1e-9);ref=np.percentile(db[db>-60],80)
    rel=db-ref
    # 끝 무음: 마지막 소리(-45dB 위)에서 tail 초 뒤로 자름
    act=np.where(rel>-45)[0];end=(act[-1]*hop)/sr if len(act) else len(m)/sr
    cut=min(len(m)/sr,end+tail)
    # 숨소리: 소리 사이(앞뒤로 큰 소리) 에서 납작하지 않은 소리(flatness 높음)가 0.2초 이상, 노래보다 작음
    cand=(fl>0.06)&(rel<-12)&(rel>-50)
    segs=[];i=0;n=len(cand)
    while i<n:
        if cand[i]:
            j=i
            while j<n and cand[j]:j+=1
            if (j-i)*0.01>=0.12 and i*hop/sr<end-0.5: segs.append((i*hop/sr,j*hop/sr))
            i=j
        else:i+=1
    g=np.ones(y.shape[1])
    for a,b in segs:
        ia,ib=int(a*sr),int(b*sr);f=int(0.03*sr)
        env=np.ones(ib-ia)*10**(breath_db/20)
        r=min(f,len(env)//2);env[:r]=np.linspace(1,env[0],r);env[-r:]=np.linspace(env[-1],1,r)
        g[ia:ib]=np.minimum(g[ia:ib],env)
    y=y*g[None,:]
    y=y[:,:int(cut*sr)]
    fo=int(0.6*sr);y[:,-fo:]*=np.linspace(1,0,fo)[None,:]
    tmp=dst+'.tmp.wav';sf.write(tmp,y.T,sr)
    subprocess.run(['ffmpeg','-y','-v','error','-i',tmp,'-c:a','libmp3lame','-q:a','2',dst+'.tmp.mp3'],check=True)
    os.remove(tmp);os.replace(dst+'.tmp.mp3',dst)
    if verbose:print(os.path.basename(dst),'자른 끝',round(len(m)/sr-cut,1),'초; 숨소리 줄인 곳',[(round(a,1),round(b,1)) for a,b in segs])
    return segs,len(m)/sr-cut
if __name__=='__main__':process(sys.argv[1],sys.argv[2])
