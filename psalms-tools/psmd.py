import re,glob
U='/mnt/user-data/uploads/시편 150 노래/'
def load():
    d={}
    for f in glob.glob(U+'시편150노래_한글영어가사_*.md'):
        cur=None
        for ln in open(f,encoding='utf-8'):
            ln=ln.rstrip('\n')
            m=re.match(r'## 시편 (\d+)편',ln)
            if m: cur=int(m.group(1));d[cur]=[];continue
            if cur is None: continue
            m=re.match(r'\*\*(.+?)\*\*',ln)
            if m: d[cur].append([m.group(1),[]]);continue
            if ' — ' in ln and d[cur]:
                ko,en=ln.strip().rstrip(' ').split(' — ',1);d[cur][-1][1].append((ko.strip(),en.strip()))
    return d
if __name__=='__main__':
    d=load()
    for n in sorted(d): print(n,[(l,len(x)) for l,x in d[n]])
