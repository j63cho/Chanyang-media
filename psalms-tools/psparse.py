import xml.etree.ElementTree as ET,re,glob,json,sys
D='/mnt/user-data/uploads/시편 150 노래/악보 (4부)/'
DUR={'whole':4,'half':2,'quarter':1,'eighth':.5,'16th':.25,'32nd':.125,'64th':.0625}
def parse(n):
    f=glob.glob(D+f'시편 {n:03d}편 *.mscx')[0]
    r=ET.parse(f).getroot();sc=r.find('Score')
    st=sc.findall('Staff')[0]
    tempo=None
    ms=[];sig=(4,4)
    for m in st.findall('Measure'):
        ts=m.find('.//TimeSig')
        if ts is not None: sig=(int(ts.findtext('sigN')),int(ts.findtext('sigD')))
        ln=m.get('len')
        if ln: a,b=ln.split('/');L=4*int(a)/int(b)
        else: L=4*sig[0]/sig[1]
        # lyrics of voice 1 first, with beat offsets
        pos=0;syl={0:[],1:[],2:[],3:[]}
        for v in m.findall('voice'):
            pos=0
            for e in v:
                if e.tag in('Chord','Rest'):
                    dt=e.findtext('durationType');d=DUR.get(dt,0) if dt!='measure' else L
                    dots=int(e.findtext('dots') or 0);dd=d*(2-0.5**dots)
                    if e.tag=='Chord':
                        for ly in e.findall('Lyrics'):
                            vs=int(ly.findtext('no') or 0);t=re.sub(r'^\d+\.\s*','',ly.findtext('text') or '')
                            sy=ly.findtext('syllabic');syl.setdefault(vs,[]).append((pos,t+(' ' if sy in (None,'end') else '')))
                    pos+=dd  # tuplets ignored
                elif e.tag=='Tuplet': pass
            break
        lb=m.find('LayoutBreak');br=lb is not None
        rp=[x.tag for x in m if x.tag in('startRepeat','endRepeat')]+[x.tag for x in m.iter() if x.tag in('endRepeat','startRepeat','Volta','Jump','Marker')]
        ms.append({'len':L,'syl':syl,'br':br,'rep':rp})
    for e in sc.iter('tempo'): tempo=e.text;break
    return ms,tempo
if __name__=='__main__':
    for n in [int(x) for x in sys.argv[1:]]:
        ms,t=parse(n)
        print(f'== {n} measures={len(ms)} beats={[m["len"] for m in ms][:3]} tempo={t} rep={[ (i,m["rep"]) for i,m in enumerate(ms) if m["rep"]]}')
        lines=[];cur=[]
        for i,m in enumerate(ms):
            cur.append(i)
            if m['br'] or i==len(ms)-1: lines.append(cur);cur=[]
        for ln in lines:
            for v in (0,1,2,3):
                s=''.join(t for i in ln for _,t in ms[i]['syl'].get(v,[])).strip()
                if s: print(f'  m{ln[0]+1}-{ln[-1]+1} v{v+1}: {s}')
