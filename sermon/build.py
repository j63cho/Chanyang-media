# 설교 동역자: 주찬양 플레이어 app.js 의 예배·설교 부분을 뽑아 core.js 로 만듦
# 쓰는 법: python3 sermon/build.py  (chanyang-media 폴더에서)
import re,sys,os
here=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(here,'..','app.js'),encoding='utf-8').read().split('\n')
def idx(pred,start=0):
    for i in range(start,len(src)):
        if pred(src[i]):return i
    sys.exit('못 찾음')
def line(prefix):return src[idx(lambda l:l.startswith(prefix))]
def span(a,b):
    i=idx(lambda l:l.startswith(a));j=idx(lambda l:l.startswith(b),i+1);return src[i:j]
out=['// 자동으로 만든 파일 — sermon/build.py (주찬양 플레이어 app.js 에서 예배·설교 부분)']
out+=[line('const $=s=>').replace(", au=$('#au')",''),line('const esc='),line('const LS={')]
i=idx(lambda l:l.startswith('const IC={'));j=idx(lambda l:l.startswith('const svg='),i);out+=src[i:j+1]
out+=[line('function easterOf('),line('function toast('),line('function sheet(h)')]
out+=span('function askYes(','async function albHash')
out+=span('// ---------- 렉셔너리(RCL)','function bmodeBar(')
i=idx(lambda l:l.startswith("document.addEventListener('paste',e=>{if(e.target.closest&&e.target.closest('[data-wnpaste]')"))
j=len(src)-1
while src[j].strip()!='}':j-=1
out+=src[i:j]
s='\n'.join(out)
P=[("tab!=='bible'||LS.get('bmode','bible')!=='wor'","tab!=='prep'"),
   ("let SERM=LS.get('sermons',null);","let SERM=LS.get('owner',0)?LS.get('sermons',null):null;"),
   ("['wk52.json']","['../wk52.json']"),("['sermons.json']","['../sermons.json']"),("['rcl.json']","['../rcl.json']"),
   ("fetch('bible/index.json')","fetch('../bible/index.json')"),("fetch(`bible/","fetch(`../bible/"),
   ("${bmodeBar('wor')}",""),
   ("${isOwner()?`<div class=\"wpick wsvc\">","${1?`<div class=\"wpick wsvc\">"),
   ("if(!isOwner())return `<section class=\"bible wor","if(0)return `<section class=\"bible wor"),
   ("${s.title?'설교 제목: '+s.title+'\\n':''}","${(s.title||LS.get('worPlanT_'+wKey(d),''))?'설교 제목: '+(s.title||LS.get('worPlanT_'+wKey(d),''))+'\\n':''}"),
   ("주찬양 플레이어 · 예배·설교 도우미","설교 동역자"),
   ("for(const k in out){if(k!=='titlec'&&!WNF.some(","for(const k in out){if(k!=='titlec'&&k!=='x1'&&k!=='x2'&&!WNF.some("),
   ("<h1>${esc(s.church||'')} 주일 예배</h1>","<h1>${esc(s.church||'')} ${wSvcName()} 예배</h1>"),
   ("`${s.church||''} 주일 예배 — ","`${s.church||''} ${wSvcName()} 예배 — "),
]
for a,b in P:
    n=s.count(a)
    if not n:sys.exit('바꿀 곳 없음: '+a)
    s=s.replace(a,b)
open(os.path.join(here,'core.js'),'w',encoding='utf-8').write(s+'\n')
print('core.js',len(s))

# 바탕 모양(CSS)은 플레이어 index.html 의 것을 그대로 가져옴
h=open(os.path.join(here,'..','index.html'),encoding='utf-8').read()
css=h[h.index('<style>')+7:h.index('</style>')]
open(os.path.join(here,'base.css'),'w',encoding='utf-8').write('/* 자동으로 만든 파일 — sermon/build.py (플레이어 index.html 모양) */\n'+css)
print('base.css',len(css))
