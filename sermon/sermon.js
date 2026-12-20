// 설교 동역자 — 설교의 완성을 돕는 앱 (2026-12-16)
// core.js = 주찬양 플레이어의 예배·설교 부분(build.py 로 뽑음). 이 파일 = 새 앱의 틀과 새 기능.
// 자료는 모두 이 기기(브라우저) 안에 저장됩니다. 같은 주소(j63cho.github.io)의 주찬양 플레이어와 설교 노트를 함께 씁니다.

let tab=LS.get('sTab','prep');
const CAT={albums:[]};
const album=id=>CAT.albums.find(a=>a.id===id);
function label(t){return t.album?`${String(t.no||t.n).padStart(2,'0')}. ${t.kind?t.kind+' ':''}「${t.title}」`:t.title}
const P2=n=>String(n).padStart(2,'0');
const isoOf=d=>`${d.getFullYear()}-${P2(d.getMonth()+1)}-${P2(d.getDate())}`;
const dLabel=d=>`${d.getMonth()+1}/${d.getDate()}(${'일월화수목금토'[d.getDay()]})`;
const nowHM=()=>{const t=new Date();return P2(t.getHours())+':'+P2(t.getMinutes())};
function themeApply(){const v=LS.get('theme','light'),th=v==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):v;document.documentElement.dataset.theme=th;
 const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',th==='dark'?'#18130d':'#faf6ef')}
themeApply();

// ---------- 그리기 ----------
let sermLoading=0;
function render(){if(LS.get('owner',0)&&!SERM&&!sermLoading){sermLoading=1;loadSermons(true).then(()=>{if(SERM)render()})}
 if(!LS.get('owner',0))SERM=null;
 document.querySelectorAll('[data-stab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.stab===tab));
 const v=$('#view');
 if(tab==='prep'){v.innerHTML=prepHtml();return}
 if(tab==='bible'){v.innerHTML=bibleTabHtml();bibleTabLoad();return}
 if(tab==='plan'){v.innerHTML=planHtml();return}
 if(tab==='illus'){v.innerHTML=illusHtml();return}
 if(tab==='rec'){v.innerHTML=recHtml();return}}
function goTab(t){audOpenNow=0;tab=t;LS.set('sTab',t);render();scrollTo(0,0)}

// ---------- 1~3단계(core) + 원고 내보내기·강단용 보기 + 4 찬송·순서지 + 5 설교 후 기록 ----------
function prepHtml(){let h=worShell();const d=worDate(),k=wKey(d);
 h=h.replace('<div class="wdesign">',lenRow()+'<div class="wdesign">');
 h=h.replace('<div data-ws="1">',serCard()+'<div data-ws="1">');
 h=h.replace('</nav>','<button data-wjump="ws4"><b>4</b>찬송·순서지</button><button data-wjump="wsp5"><b>5</b>설교 후 기록</button></nav>');
 const ms=String(LS.get('worMs_'+k,'')||'').trim();
 const exp=`<div class="rcl wcard sexp"><p class="wsoft"><b>원고 쓰기를 마쳤으면</b> — 강단에서 보거나, 인쇄·PDF·워드 파일로 내보냅니다.${ms?'':' (원고를 먼저 써 주세요)'}</p>
 <div class="bar"><button class="pill" data-spulpit>강단용 보기</button><button class="ghost" data-sprint="big">인쇄·PDF (강단용 큰 글씨)</button><button class="ghost" data-sprint="std">인쇄·PDF (보통 글씨)</button><button class="ghost" data-sword>워드 파일(.docx)</button></div></div>`;
 h=h.replace('\n <div data-ws="3">',exp+'\n <div data-ws="3">');
 const n=wnMine(d),x1=String(n.x1||'').trim(),x2=String(n.x2||'').trim();
 if((x1||x2)&&(!SERM||!SERM.days||!SERM.days[worKey(d)]||wnNew(d)))h=h.replace('\n <div data-ws="2">',`<div class="rcl wcard">${x1?`<p class="wsoft"><b>예화 후보</b> (실화·출처 확인 필요)</p><p class="six">${esc(x1).replace(/\n/g,'<br>')}</p><div class="bar"><button class="ghost" data-sillfrom>예화 창고에 담기</button></div>`:''}${x2?`<p class="wsoft"><b>절기와 이어지는 점</b></p><p class="six">${esc(x2).replace(/\n/g,'<br>')}</p>`:''}</div>\n <div data-ws="2">`);
 h=h.replace('\n <details class="wdet warc">','\n'+step4Html(d)+step5Html(d)+'\n <details class="wdet warc">');
 return h}

// ----- 4. 찬송 추천 + 예배 순서지 -----
function hymnPrompt(){const d=worDate(),I=wSvcInfo(d),s=worState(),k=rclKey(d)||{name:''},t=s.title||LS.get('worPlanT_'+wKey(d),'');
 return `[찬송 추천] ${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 · ${I.head||k.name||''}
설교 본문: ${I.txt||'(미정)'}
${t?'설교 제목: '+t+'\n':''}${s.focus?'강조하고 싶은 점: '+s.focus+'\n':''}${audLine()}
한국 교회 「새찬송가」(2006년판, 1~645장)에서 이 ${I.kind} 예배에 맞는 찬송 5곡을 골라 주세요.
자리: 예배 시작 / 설교 전 / 설교 후(결단) / 봉헌 / 마침
형식(한 줄에 한 곡): 자리 — 000장 「제목」 — 고른 이유 한 줄
장 번호와 제목이 정확하다고 확신하는 곡만 고르세요. 다섯 줄만 쓰고, 앞뒤에 인사·설명·당부·주의 문구(예: 기억에 의존했다, 대조해 달라)는 쓰지 마세요. 한국어로.`}
function hymnParse(t){const out=[];for(const ln of String(t||'').split('\n')){const m=ln.match(/(\d{1,3})\s*장\s*[「『"“]?([^」』"”—\-\n]+?)[」』"”]?\s*(?:—|-|$)/);if(m&&+m[1]>=1&&+m[1]<=645)out.push(`${+m[1]}장 ${m[2].trim()}`)}return out}
function step4Html(d){const k=wKey(d),s=worState(),hy=String(LS.get('worHymn_'+k,'')||'');
 const rows=s.items.map((it,i)=>`<div class="sord"><input data-wi="${i}" data-wk="t" value="${esc(it.t)}" aria-label="순서"><input data-wi="${i}" data-wk="v" value="${esc(it.v||'')}" placeholder="${/찬송/.test(it.t)?'예: 9장 하늘에 가득 찬 영광의 하나님':''}" aria-label="내용"><button class="ghost" data-wdel="${i}" aria-label="빼기">✕</button></div>`).join('');
 return `<div data-ws="4"><h2 class="wh w3h" id="ws4"><b>4</b>찬송 고르기와 예배 순서지</h2>
 <div class="rcl wcard"><p class="wsoft"><b>찬송 추천</b> — 본문과 제목에 맞는 새찬송가를 연결한 AI가 골라 줍니다.</p>
 <div class="bar"><button class="pill" data-shymn>찬송 추천 받기</button><button class="ghost" data-sshop="hymn">찬송가 구입</button>${hy?'<button class="ghost" data-shymnfill>순서지 찬송 칸에 넣기</button><button class="ghost" data-shymndel>추천 지우기</button>':''}</div>
 ${hy?`<div class="wnote shy">${esc(hy).replace(/\n/g,'<br>')}</div>`:''}
 ${ownHtml(d)}
 <p class="wsoft" style="margin-top:14px"><b>예배 순서지</b> — 성경 봉독과 설교 제목은 비워 두면 자동으로 채워집니다.</p>
 <div class="worder"><label>교회 이름<input data-wf="church" value="${esc(s.church||'')}"></label><label>설교자<input data-wf="preacher" value="${esc(s.preacher||'')}"></label><label>설교 제목<input data-wf="title" value="${esc(s.title||'')}"></label></div>
 <div class="sords">${rows}</div>
 <div class="bar"><button class="ghost" data-wadd>＋ 순서 더하기</button><button class="ghost" data-wreset>처음 모양으로</button><button class="pill" data-wprint>순서지 인쇄·PDF</button><button class="ghost" data-wshare>보내기·복사</button></div></div></div>`}

// ----- 5. 설교 후 기록 -----
const postOf=k=>LS.get('worPost_'+k,null)||{};
function step5Html(d){const k=wKey(d),p=postOf(k);
 return `<div data-ws="5"><h2 class="wh w3h" id="wsp5"><b>5</b>설교 후 기록</h2>
 <div class="rcl wcard"><p class="wsoft">설교를 마친 뒤 남겨 두면, 같은 본문을 다시 설교할 때 참고가 됩니다. 쓰는 대로 저장됩니다.</p>
 <div class="worder"><label>설교한 날<input type="date" data-spost="date" value="${esc(p.date||isoOf(d))}"></label>
 <label>교회·장소<input data-spost="place" value="${esc(p.place||'')}" placeholder="예: 에셀교회 본당"></label>
 <label>실제 설교 시간(분)<input type="number" min="0" data-spost="min" value="${esc(p.min||'')}"></label></div>
 <label>듣는 이들의 반응<textarea data-spost="resp" rows="3" placeholder="예: 반전 부분에서 고개를 끄덕임, 예화가 길었다는 말">${esc(p.resp||'')}</textarea></label>
 <label>다음에 고칠 점<textarea data-spost="fix" rows="3">${esc(p.fix||'')}</textarea></label>
 ${p.at?`<p class="wsoft">마지막 저장 ${esc(p.at)}</p>`:''}</div></div>`}


// ---------- 설교 대상 (2026-12-16 목사님 요청): 여러 개 고르기 + 직접 쓰기 ----------
const WAUD=[['adult','장년','일반 회중','삶의 자리(가정·일터)에 닿는 적용, 성숙한 신앙의 언어'],['senior','노년','인생 후반의 성도','인생 회고와 소망, 천천히 분명한 말, 익숙한 찬송·성구와 잇기'],['young','청년','대학·직장 초년','진로·관계·정체성의 질문, 솔직한 언어, 오늘의 문화와 잇기'],['teen','청소년','중·고등부','짧고 분명한 요점, 또래 이야기, 질문으로 시작'],['child','어린이','초등부 이하','쉬운 낱말, 짧은 이야기, 하나의 핵심, 따라 말하기'],['new','새신자·구도자','처음 온 분','교회 용어를 풀어 쓰고, 복음의 기초를 분명히, 부담 없는 초대'],['en2','영어권 2세','한국어가 약한 세대','쉬운 한국어, 어려운 한자어 줄이기, 필요하면 영어 낱말 곁들이기'],['multi','연합(여러 세대)','온 가족 예배','세대마다 한 가지씩 닿는 예화, 어른과 아이가 함께 이해하는 말']];
const audIds=k=>{const v=LS.get('worAud_'+k,null);return Array.isArray(v)?v:['adult']}; // 고른 적 없으면 장년 (12/16 목사님)
let audOpenNow=0;try{SPS.removeItem('sAudOpen')}catch(e){}
const audList=(k)=>{k=k||wKey(worDate());const a=audIds(k).map(id=>WAUD.find(x=>x[0]===id)).filter(Boolean).map(x=>x[1]),x=String(LS.get('worAudX_'+k,'')||'').trim();if(x)a.push(x);return a};
function audRow(){const k=wKey(worDate()),cur=audIds(k),L=audList(k);
 return `<details class="wrow"${audOpenNow?' open':''}><summary><span class="wrl">대상</span><span class="wrv${L.length?'':' none'}">${L.length?esc(L.join(' · ')):'정하지 않음'}</span></summary><div class="wopts"><p class="wogrp">여러 개 고를 수 있습니다</p>${WAUD.map(f=>`<button class="wopt${cur.includes(f[0])?' on':''}" data-saud="${f[0]}"><b>${esc(f[1])}</b><small>${esc(f[2])}</small></button>`).join('')}
 <label class="saudx">직접 쓰기<input data-saudx value="${esc(LS.get('worAudX_'+k,'')||'')}" placeholder="예: 장례 유가족, 군인, 병원 환우"></label></div></details>`}
function audAsk(){return audAsk0()+serAsk()}
function audAsk0(){const k=wKey(worDate()),ids=audIds(k),L=audList(k);if(!L.length)return '';const g=ids.map(id=>(WAUD.find(x=>x[0]===id)||[])[3]).filter(Boolean);
 return `- 설교 대상: ${L.join(', ')} — 낱말 수준, 예화 종류, 적용을 이 대상에 맞추기${g.length?' ('+g.join('; ')+')':''}\n`}
const audLine=()=>{const L=audList();return (L.length?'설교 대상: '+L.join(', ')+'\n':'')+serLine()};
const audCrit=()=>audList().length?' / 대상에 맞는가(낱말·예화·적용이 '+audList().join(', ')+'에게 닿는가)':'';


// ---------- 성경·찬송가 구입 (2026-12-16 목사님 요청) — 가게 찾기 링크만, 결제는 가게에서 ----------
const PTX=['gen','exo','lev','num','deu','jos','jdg','rut','1sa','2sa','1ki','2ki','1ch','2ch','ezr','neh','est','job','psa','pro','ecc','sng','isa','jer','lam','ezk','dan','hos','jol','amo','oba','jnh','mic','nam','hab','zep','hag','zec','mal','mat','mrk','luk','jhn','act','rom','1co','2co','gal','eph','php','col','1th','2th','1ti','2ti','tit','phm','heb','jas','1pe','2pe','1jn','2jn','3jn','jud','rev'];
const bsUrl=(i,c)=>`https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=${PTX[i]||'gen'}&chap=${c||1}`;
const SHOP={bible:{t:'성경 구입',q:'개역개정 성경',en:'Korean Bible',off:['대한성서공회 성경 목록 (판·크기 보기)','https://www.bskorea.or.kr/prog/catalogue_list.php?cat1=1']},
 hymn:{t:'찬송가 구입',q:'새찬송가',en:'Korean hymnal',off:null}};
function shopSheet(kind){const S=SHOP[kind],q=encodeURIComponent(S.q),qq=encodeURIComponent(S.q+' '+S.en);
 const L=[['미국에서 — 아이북파크 (미주 한국 서점)',`https://ibookpark.com/search?q=${q}`],['미국에서 — 아마존',`https://www.amazon.com/s?k=${qq}`],['한국에서 — 알라딘',`https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=All&SearchWord=${q}`],['한국에서 — 예스24',`https://www.yes24.com/Product/Search?query=${q}`]];
 if(S.off)L.unshift(S.off);
 const dig=kind==='bible'?`<p class="wsoft" style="margin-top:14px"><b>다른 번역이 필요하면</b><br>이 앱의 성경은 「개역한글」입니다. 「개역개정」·「새번역」 등은 위 가게에서 구입하시거나, 대한성서공회 홈페이지에서 무료로 읽을 수 있습니다.</p><div class="sshop"><a class="ghost" href="${bsUrl(bpos.i,bpos.c)}" target="_blank" rel="noopener">개역개정으로 읽기 (대한성서공회, 무료) ↗</a><a class="ghost" href="https://www.bskorea.or.kr/prog/catalogue_list.php?cat1=11" target="_blank" rel="noopener">디지털 성경 안내 (대한성서공회) ↗</a></div>`:'';
 sheet(`<h3>${S.t}</h3><p class="wsoft">누르면 가게의 「${esc(S.q)}」 찾기 화면이 열립니다. 고르고 결제하는 것은 가게에서 직접 하세요. ${kind==='bible'?'성경과 찬송가를 한 권으로 묶은 「합본」도 있습니다.':'큰 글씨판, 성경과 묶은 「합본」도 있습니다.'}</p>
 <div class="sshop">${L.map(([n,u])=>`<a class="ghost" href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>${dig}<div class="bar"><button class="ghost" data-sheetclose>닫기</button></div>`)}

// ---------- 시리즈 설교 (2026-12-16 목사님 요청) ----------
// 시리즈: {id,name,svc,start(yyyy-mm-dd),n,scope,goal,items:[{t,ref,core}]}
const SER=()=>LS.get('sSeries',[])||[];const serSave=l=>LS.set('sSeries',l);
const serStep=v=>v==='dawn'?1:7;
function serDate(S,i){const [y,m,d]=S.start.split('-').map(Number);return new Date(y,m-1,d+i*serStep(S.svc),12)}
const serKey=(S,i)=>{const x=isoOf(serDate(S,i));return S.svc==='sun'?x:S.svc+'-'+x};
// 지금 고른 날이 어느 시리즈 몇 편인지
function serOfDay(){const k=wKey(worDate());for(const S of SER())for(let i=0;i<S.n;i++)if(serKey(S,i)===k)return {S,i};return null}
function serAsk(){const x=serOfDay();if(!x)return '';const {S,i}=x,it=S.items[i]||{},pv=S.items[i-1],nx=S.items[i+1];
 return `- 시리즈 설교: 「${S.name}」 ${S.n}편 중 ${i+1}편${S.scope?' (범위·주제: '+S.scope+')':''}${S.goal?' — 시리즈 목표: '+S.goal:''}${it.core?' — 이번 편의 핵심: '+it.core:''}${pv&&pv.t?' — 앞 편: 「'+pv.t+'」':''}${nx&&nx.t?' — 다음 편: 「'+nx.t+'」':''}. 앞뒤 편과 겹치지 않게, 시리즈 흐름 안에서 이번 편의 자리를 살리기\n`}
const serLine=()=>{const x=serOfDay();return x?`시리즈: 「${x.S.name}」 ${x.i+1}/${x.S.n}편\n`:''};
function serCard(){const x=serOfDay();if(!x)return '';const {S,i}=x,it=S.items[i]||{};
 return `<div class="rcl wcard sser"><p class="wsoft"><b>시리즈 「${esc(S.name)}」 ${i+1} / ${S.n}편</b>${it.core?' — '+esc(it.core):''}</p><div class="bar"><button class="ghost" data-sseropen="${S.id}">시리즈 보기</button></div></div>`}
function serListHtml(){const L=SER(),open=LS.get('sSerOpen','');
 return `<div class="rcl wcard"><p class="wsoft"><b>시리즈 설교</b> — 여러 주에 걸친 연속 설교를 한 번에 계획합니다. AI가 편마다 본문·제목·핵심을 제안하고, 「계획표에 넣기」를 누르면 날짜마다 들어갑니다.</p>
 <div class="bar"><button class="pill" data-sernew>＋ 새 시리즈</button></div>
 ${L.map(S=>`<button class="wk52row${S.id===open?' on':''}" data-sseropen="${S.id}"><small>${wSvcName(S.svc)} · ${S.start.slice(5).replace('-','/')}부터 · ${S.n}편</small> ${esc(S.name)}</button>`).join('')}</div>
 ${L.find(S=>S.id===open)?serDetail(L.find(S=>S.id===open)):''}`}
function serDetail(S){const rows=Array.from({length:S.n},(_,i)=>{const it=S.items[i]||{},d=serDate(S,i);
  return `<div class="serrow"><b>${i+1}편 · ${dLabel(d)}</b><input data-seri="${i}" data-serf="t" value="${esc(it.t||'')}" placeholder="제목"><input data-seri="${i}" data-serf="ref" value="${esc(it.ref||'')}" placeholder="본문 (예: 롬 1:1-17)"><input data-seri="${i}" data-serf="core" value="${esc(it.core||'')}" placeholder="핵심 한 문장"></div>`}).join('');
 return `<div class="rcl wcard sserd" data-serid="${S.id}"><h3 style="margin:0 0 6px">${esc(S.name)}</h3><p class="wsoft">${wSvcName(S.svc)} · ${S.start} 부터 ${S.n}편${S.scope?' · '+esc(S.scope):''}${S.goal?'<br>목표: '+esc(S.goal):''}</p>
 <div class="bar"><button class="pill" data-serai>AI에게 시리즈 계획 받기</button><button class="ghost" data-sercopy>질문만 복사</button></div>
 <details class="wdet"><summary>AI 답 붙여 넣기</summary><textarea data-serpaste rows="5" placeholder="1편 | 본문 | 제목 | 핵심 — 한 줄에 한 편"></textarea><div class="bar"><button class="ghost" data-serparse>표에 넣기</button></div></details>
 <div class="serrows">${rows}</div>
 <div class="bar"><button class="pill" data-serapply>계획표에 넣기</button><button class="ghost" data-serprint>시리즈 인쇄·PDF</button><button class="ghost" data-seredit>고치기</button><button class="ghost" data-serdel>삭제</button></div>
 <p class="wsoft">「계획표에 넣기」는 날짜마다 제목과 본문을 넣습니다. 주일 시리즈는 그날 교회력 본문 대신 시리즈 본문을 씁니다.</p></div>`}
function serSheet(id){const S=SER().find(x=>x.id===id)||{svc:wSvc()==='sp'?'sun':wSvc(),start:isoOf(worDate()),n:6};
 sheet(`<h3>${id?'시리즈 고치기':'새 시리즈'}</h3><div class="wor">
 <label>시리즈 이름<input id="serN" value="${esc(S.name||'')}" placeholder="예: 로마서 강해 — 복음의 능력"></label>
 <p class="wsoft" style="margin:6px 0 2px">예배</p><div class="wpick" id="serV">${WSVC.filter(x=>x[0]!=='sp').map(([v,n])=>`<button class="${v===S.svc?'on':''}" data-sersvc="${v}">${n}</button>`).join('')}</div>
 <label>시작 날짜<input type="date" id="serD" value="${esc(S.start)}"></label><label>몇 편<input type="number" id="serC" min="2" max="52" value="${S.n||6}"></label>
 <label>범위 또는 주제<input id="serS" value="${esc(S.scope||'')}" placeholder="예: 로마서 1~8장 / 주기도문 / 예수님의 비유"></label>
 <label>시리즈 목표 (있으면)<input id="serG" value="${esc(S.goal||'')}" placeholder="예: 복음의 기초를 새롭게 세우기"></label></div>
 <div class="bar"><button class="pill" data-sersave="${esc(id||'')}">저장</button><button class="ghost" data-sheetclose>닫기</button></div>`)}
function serPrompt(S){const L=audList();
 return `[시리즈 설교 계획] 시리즈 이름: ${S.name}
예배: ${wSvcName(S.svc)} · ${S.n}편 · ${S.start}부터 ${serStep(S.svc)===1?'매일':'매주'}
${S.scope?'범위·주제: '+S.scope+'\n':''}${S.goal?'시리즈 목표: '+S.goal+'\n':''}${L.length?'설교 대상: '+L.join(', ')+'\n':''}
위 시리즈를 ${S.n}편으로 나누어 계획해 주세요. 편마다 본문(성경 구절, 한국어 약자 예: 롬 1:1-17), 설교 제목, 핵심 한 문장을 주세요. 앞 편에서 다음 편으로 흐름이 이어지고, 마지막 편에서 시리즈가 마무리되게 해 주세요. 설교 원고는 쓰지 마세요.
형식(꼭 지키기): 한 줄에 한 편, 다른 말 없이
1편 | 본문 | 제목 | 핵심 한 문장
표현: 구원은 '받는' 것, 성경 인용 밖에서는 '떡' 대신 '빵'. 한국어로.`}
function serParse(t){const out=[];for(const ln of String(t||'').split('\n')){const m=ln.replace(/^[\s*#>-]+/,'').match(/^(\d+)\s*편?\s*[|｜:.)]\s*([^|｜]+)[|｜]\s*([^|｜]+?)\s*(?:[|｜]\s*(.+))?$/);if(m)out[+m[1]-1]={ref:m[2].trim(),t:m[3].trim().replace(/^[「『"“]|[」』"”]$/g,''),core:(m[4]||'').trim()}}return out}
function serPrintHtml(S){return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(S.name)}</title><style>body{font-family:"Noto Sans KR",sans-serif;margin:24px;color:#111}h1{font-size:20px;margin:0 0 4px}p{color:#555;margin:0 0 14px}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}th{background:#f1ece2}</style>
 <h1>${esc(S.name)}</h1><p>${wSvcName(S.svc)} · ${S.n}편${S.scope?' · '+esc(S.scope):''}${S.goal?' · 목표: '+esc(S.goal):''}</p><table><tr><th>편</th><th>날짜</th><th>본문</th><th>제목</th><th>핵심</th></tr>${Array.from({length:S.n},(_,i)=>{const it=S.items[i]||{};return `<tr><td>${i+1}</td><td>${dLabel(serDate(S,i))}</td><td>${esc(it.ref||'')}</td><td>${esc(it.t||'')}</td><td>${esc(it.core||'')}</td></tr>`}).join('')}</table><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}


// ---------- 설교 시간·분량 고르기 (2026-12-16 목사님 요청) — 모든 예배 종류에 ----------
const CPM0=350,CPP=1300;
// 나의 리듬·템포 (2026-12-16 목사님 요청): 강단용 보기에서 시간을 잰 설교마다 실제 속도를 기록 → 최근 5번의 가운데값을 내 속도로
const PACE=()=>LS.get('sPace',[])||[];
function myCPM(){const L=PACE().filter(x=>x.cpm>=120&&x.cpm<=700).slice(-5).map(x=>x.cpm).sort((a,b)=>a-b);return L.length?L[Math.floor(L.length/2)]:CPM0}
const paceN=()=>PACE().filter(x=>x.cpm>=120&&x.cpm<=700).length;
 // 말로 1분에 약 350자, A4 한 쪽(11pt)에 약 1,300자(공백 뺀 수) — 어림
const _wSvcInfo=wSvcInfo;
wSvcInfo=function(d){const I=_wSvcInfo(d),m=+LS.get('worLen_'+wKey(d),0);if(m){I.len=m+'분';I.min=m}return I};
function lenRow(){const d=worDate(),k=wKey(d),m=+LS.get('worLen_'+k,0),I=_wSvcInfo(d),mm=String(I.len).match(/(\d+)(?:~(\d+))?/),def=mm?+(mm[2]||mm[1]):30,cur=m||def,ch=cur*myCPM(),pg=ch/CPP;
 return `<div class="slen"><p class="wsoft" style="margin:.6rem 0 .3rem">설교 시간 <small>(기본: ${esc(I.len)})</small></p>
 <div class="wpick">${[0,10,15,20,25,30,35,40,45,50].map(x=>`<button class="${(x===0?!m:x===m)?'on':''}" data-slen="${x}">${x?x+'분':'기본'}</button>`).join('')}<label class="slenx">직접<input type="number" min="3" max="120" data-slenx value="${m&&![10,15,20,25,30,35,40,45,50].includes(m)?m:''}" placeholder="분"></label></div>
 <p class="wsoft" style="margin:.6rem 0 .3rem">원고 분량 <small>(A4 쪽수로 고르면 시간이 맞춰집니다)</small></p>
 <div class="wpick">${[1,2,3,4,5,6,8].map(x=>`<button class="${m&&Math.round(m*myCPM()/CPP)===x?'on':''}" data-slenp="${x}">${x}쪽</button>`).join('')}</div>
 <p class="wsoft slenv">목표 <b>${cur}분</b> · 원고 약 <b>${(Math.round(ch/100)*100).toLocaleString()}자</b>(공백 뺀 수) · A4 약 <b>${pg.toFixed(1)}쪽</b> <small>(${paceN()?`말 속도는 강단용 보기로 설교한 ${paceN()}번의 실제 속도, 분당 약 ${myCPM()}자`:`말로 1분에 약 ${CPM0}자로 어림 — 강단용 보기로 설교하면 내 속도로 바뀝니다`} · A4 한 쪽 11pt에 약 ${CPP.toLocaleString()}자)</small></p></div>`}


// ---------- 내 찬송가(조재원) — 찬송 추천 끝에 (2026-12-16 목사님 요청): 주찬양 플레이어 곡 목록에서 자동으로 ----------
function ownSongs(d){const out=[],add=t=>{if(t&&!out.some(o=>o.album.id===t.album.id&&String(o.n)===String(t.n)))out.push(t)};
 try{wkSongs(d).forEach(add)}catch(e){}
 const I=wSvcInfo(d);if(I.v==='sun'&&!LS.get('worTxt_'+wKey(d),''))try{rclSongs(rclKey(d)).forEach(add)}catch(e){}
 const m=String(I.txt||'').match(/^([가-힣]+)\s*(\d+)/);if(m){const b=BABR[m[1]]||m[1],c=+m[2];
  for(const a of CAT.albums)for(const t of a.tracks||[]){if(!(t.src||a.media))continue;
   if(a.book===b){const v=String(t.verse||'').match(/\((\d+):/);if(v&&+v[1]===c)add({...t,album:a})}
   if(b==='시편'&&a.id==='psalms-150'&&String(t.n)===String(c))add({...t,album:a})}}
 return out.slice(0,6)}
// 내 찬송가 듣기 — 설교 동역자에서 추천된 곡은 잠금 없이 누구나 들을 수 있음 (2026-12-16 목사님 결정)
const SAU=new Audio();SAU.preload='none';let sauKey='';
const tLocked=t=>{const a=t.album,L=a&&a.lock;if(!L||LS.get('owner',0)||LS.get('albkey_'+a.id,''))return false;return (a.tracks||[]).findIndex(x=>String(x.n)===String(t.n))>=L.free};
const tSrc=t=>{const s=String(t.src||'');return /^https?:/.test(s)?s:s?'../'+s:''};
function sauPlay(aid,n,btn){const a=album(aid),t=a&&(a.tracks||[]).find(x=>String(x.n)===String(n));if(!t)return;const T={...t,album:a},k=aid+'|'+n;
 if(sauKey===k&&!SAU.paused){SAU.pause();return}
 if(sauKey!==k){SAU.src=tSrc(T);sauKey=k}SAU.play().catch(()=>toast('재생하지 못했습니다'))}
function sauSync(){document.querySelectorAll('[data-splay]').forEach(b=>{const on=b.dataset.splay===sauKey&&!SAU.paused;b.textContent=on?'■ 멈춤':'▶ 듣기';b.classList.toggle('on',on)})}
['play','pause','ended'].forEach(ev=>SAU.addEventListener(ev,sauSync));
const hasScore0=t=>!!(t.album&&t.album.media&&(t.album.scores===true||t.sc||t.scp)); // scp: 맞춤(s.json) 없이 쪽 그림만 있는 악보 (52주 PDF 악보 2026-12-16)
// 같은 음원을 쓰는 다른 앨범 곡에 악보가 있으면 그 악보를 씀 (예: 52주 찬송가 곡 = 새 성탄 찬양집 곡)
function scoreTrack(t){if(hasScore0(t))return t;const k=String(t.src||'').split('?')[0];if(!k)return null;for(const a of CAT.albums)for(const x of a.tracks||[]){const y={...x,album:a};if(String(x.src||'').split('?')[0]===k&&hasScore0(y))return y}return null}
const hasScore=t=>!!scoreTrack(t);
function songSheet(aid,n){const a=album(aid),t=a&&(a.tracks||[]).find(x=>String(x.n)===String(n));if(!t){toast('곡을 찾지 못했습니다');return}const T={...t,album:a},k=aid+'|'+n;
 sheet(`<h3>${esc(label(T))}</h3><p class="wsoft">${esc(a.title||'')}${t.info?' · '+esc(t.info):''}</p>
 <div class="bar"><button class="pill" data-splay="${esc(k)}">${sauKey===k&&!SAU.paused?'■ 멈춤':'▶ 듣기'}</button>${(t.lyr&&t.lyr.length)||hasScore(T)?`<button class="ghost" data-svopen="${esc(k)}|${t.lyr&&t.lyr.length?'lyr':'sc'}">가사/악보</button>`:''}<button class="ghost" data-sownadd="${esc(a.title+' · '+(t.title||''))}">순서지에 넣기</button></div>
 <div class="bar"><button class="ghost" data-sheetclose>닫기</button></div>`)}
async function scoreSheet(aid,n){const a0=album(aid),t0=a0&&(a0.tracks||[]).find(x=>String(x.n)===String(n));if(!t0)return;const T=scoreTrack({...t0,album:a0});if(!T)return;const a=T.album,t=T,nn=String(t.n).padStart(2,'0'),base=`${a.media}/score/${nn}/`;
 const head=`<h3>${esc(label({...t,album:a}))}</h3><p class="wsoft">${esc(a.title||'')} · 악보</p>`;sheet(head+'<p class="empty">악보를 불러오는 중…</p>');
 // 주찬양 플레이어와 같은 방식: s.json 의 마디 위치로 악보 줄(단)만 잘라 차례로 보여 줌 (페이지 아래 남는 부분은 안 보임)
 let S=null;try{const r=await fetch(base+'s.json',{cache:'no-store'});if(r.ok)S=await r.json()}catch(e){}
 let body='';
 if(S&&Array.isArray(S.m)&&S.m.length){const sys=[];for(const q of S.m){const L=sys[sys.length-1];if(L&&L.p===q[1]&&Math.abs(L.y-q[3])<0.01){L.x1=Math.max(L.x1,q[2]+q[4]);L.h=Math.max(L.h,q[5])}else sys.push({p:q[1],y:q[3],h:q[5],x0:q[2],x1:q[2]+q[4]})}
  const v=S.v?'?v='+S.v:'';body=sys.map(L=>{const top=Math.max(0,L.y-(S.pt??0.07)),bot=Math.min(1,L.y+L.h+(S.pb??0.03)),l=Math.max(0,Math.min(L.x0-0.12,0.03)),r=Math.min(1,L.x1+0.01),cw=r-l,ch=bot-top;
   return `<div class="ssys" style="aspect-ratio:${cw}/${(ch*(S.ratio||1.414)).toFixed(4)}"><img src="${base}p${L.p+1}.webp${v}" alt="" style="width:${100/cw}%;left:${-l/cw*100}%;top:${-top/ch*100}%"></div>`}).join('')}
 else body=Array.from({length:t.scp||12},(_,i)=>`<img class="spage" src="${base}p${i+1}.webp" alt="악보 ${i+1}쪽" onerror="this.remove()">`).join('');
 sheet(head+`<div class="sscore">${body}</div><div class="bar"><button class="ghost" data-sheetclose>닫기</button></div>`);$('#sheetIn').scrollTop=0}
function ownHtml(d){const L=ownSongs(d);
 return `<div class="sown"><p class="wsoft"><b>내 찬송가 (조재원)</b> — 주찬양 플레이어에 있는 곡 가운데 이 날·이 본문과 이어지는 곡입니다. 들어 보고 악보도 볼 수 있습니다.</p>
 ${L.length?`<ul class="sownl">${L.map(t=>`<li><span>${esc(t.album.title||'')} · ${esc(label(t))}</span><span class="sownb">${(t.src||t.album.media)?`<button class="ghost" data-splay="${esc(t.album.id)}|${esc(t.n)}">${sauKey===t.album.id+'|'+t.n&&!SAU.paused?'■ 멈춤':'▶ 듣기'}</button>`:''}${(t.lyr&&t.lyr.length)||hasScore(t)?`<button class="ghost" data-svopen="${esc(t.album.id)}|${esc(t.n)}|${t.lyr&&t.lyr.length?'lyr':'sc'}">가사/악보</button>`:''}<button class="ghost" data-sownadd="${esc(t.album.title+' · '+(t.title||''))}">순서지에 넣기</button></span></li>`).join('')}</ul>`:'<p class="wsoft">이 날·본문과 이어지는 내 곡을 찾지 못했습니다.</p>'}</div>`}

// ---------- AI가 덧붙이는 말 걸러 내기 (2026-12-16 목사님 요청: 이런 말은 사용자에게 보이지 않게) ----------
const AIMETA=/(기억에\s*(의존|기대|의지)|대조해\s*(주|보)|한\s*번\s*더\s*(확인|대조)해|확인해\s*주(세요|시기)|확인하시기\s*바랍|참고하시기\s*바랍|도움이\s*되(셨|시|었)으면|더\s*필요하시면|말씀해\s*주시면|AI(로서|인\s*저)|정확하지\s*않을\s*수\s*있)/;
function cleanAI(t){return String(t||'').split('\n').filter(l=>!AIMETA.test(l)).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
// ---------- 웹판 내 AI 키 (2026-12-20 목사님 요청: 클로드 / 제미나이 / 챗GPT, 키 받는 안내 한 단계씩) ----------
// 순서: Claude → Gemini → ChatGPT (설정·AI 고르기·복사해서 붙여 넣기 목록 모두)
{const O=['claude','gemini','chatgpt'];WAI.sort((a,b)=>{const x=O.indexOf(a.id),y=O.indexOf(b.id);return (x<0?9:x)-(y<0?9:y)})}
// 기본 모델: 2026-12 확인 — gemini-2.5-flash 는 끝남(404), gpt-4o 는 2027-01-14 끝남. 안 되면 아래 후보·모델 목록에서 저절로 고름
WAPI.gemini.model='gemini-flash-latest';WAPI.chatgpt.model='gpt-6-luna';
const SPM={claude:['claude-sonnet-5-5','claude-opus-5-5','claude-sonnet-4-5'],gemini:['gemini-flash-latest','gemini-3.8-flash','gemini-3.6-flash','gemini-pro-latest'],chatgpt:['gpt-6-luna','gpt-6.1-terra','gpt-5.6-luna','gpt-4.1']};
WAPI.claude.steps=['「키 만드는 곳 열기」를 눌러 Anthropic 콘솔에 로그인합니다. Claude 구독과는 따로입니다.','「Create Key」를 누르고 이름을 아무거나 적습니다.','결제(Billing)에서 카드를 등록하고 크레딧을 조금(예: 5달러) 넣습니다. 쓴 만큼만 빠집니다.','나온 긴 글자(키)를 복사해 아래 칸에 붙여 넣고 「저장하고 시험」을 누릅니다.'];
WAPI.gemini.steps=['「키 만드는 곳 열기」를 눌러 구글 계정으로 로그인합니다. 카드는 필요 없습니다.','「API 키 만들기(Create API key)」를 누릅니다. 처음이면 약관 동의 창이 나옵니다.','나온 긴 글자(키) 옆의 복사 단추를 누릅니다.','아래 칸에 붙여 넣고 「저장하고 시험」을 누릅니다.'];
WAPI.chatgpt.steps=['「키 만드는 곳 열기」를 눌러 OpenAI 플랫폼에 로그인합니다. ChatGPT 구독과는 따로입니다.','결제(Billing)에서 카드를 등록하고 크레딧을 조금(예: 5달러) 넣습니다. 쓴 만큼만 빠집니다.','「Create new secret key」를 누릅니다. 키는 이때 한 번만 보입니다.','나온 긴 글자(키)를 복사해 아래 칸에 붙여 넣고 「저장하고 시험」을 누릅니다.'];
const SPC={claude:'카드 등록 · 쓴 만큼 요금',gemini:'무료 (구글 계정만 있으면 됨)',chatgpt:'카드 등록 · 쓴 만큼 요금'};
let spStep=0;
// 키 받는 방법 안내 — 한 화면, 큰 글씨, 한 단계씩
worConnSheet=function(id,step){const a=WAPI[id];if(!a)return;const has=!!wapiKey(id),n=a.steps.length;spStep=Math.max(0,Math.min(n-1,step==null?(has?n-1:0):step));const last=spStep===n-1;
 sheet(`<div class="spk"><div class="wpick spkai">${['claude','gemini','chatgpt'].map(x=>`<button class="${x===id?'on':''}" data-spai="${x}">${WAPI[x].n}${wapiKey(x)?' ✓':''}</button>`).join('')}</div>
 <h3>${a.n} 연결하기</h3><p class="spcost">${SPC[id]}${id==='gemini'?' — AI가 처음이면 이것을 권합니다':''}</p>
 <p class="spn">${spStep+1} / ${n} 단계</p><p class="spt">${esc(a.steps[spStep])}</p>
 ${spStep===0?`<p><a class="pill spbig" href="${a.url}" target="_blank" rel="noopener">키 만드는 곳 열기 ↗</a></p>`:''}
 ${last?`<input id="wkey" class="spin" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${has?'이미 저장되어 있습니다 (바꾸려면 새로 붙여 넣기)':'여기에 키 붙여 넣기'}">
  <details class="spadv"><summary>모델 이름 (보통 그대로 두세요)</summary><input id="wmodel" value="${esc(wapiModel(id))}"></details>
  <p id="spmsg" class="spmsg"></p>`:''}
 <div class="bar spnav">${spStep>0?`<button class="ghost spbig" data-spstep="${id}|${spStep-1}">◀ 이전</button>`:''}${last?`<button class="pill spbig" data-spsave="${id}">저장하고 시험</button>`:`<button class="pill spbig" data-spstep="${id}|${spStep+1}">다음 ▶</button>`}</div>
 <p class="spsm">키는 이 기기 안에만 저장되고 앱 만든 사람이나 다른 곳으로 가지 않습니다. 질문은 ${a.n}로 바로 갑니다. 키를 남에게 보이지 마세요.</p>
 <div class="bar">${has?`<button class="ghost" data-wconnoff="${id}">연결 끊기</button>`:''}<button class="ghost" data-close>닫기</button></div></div>`)};
// 키로 AI 부르기 — 모델이 없어졌으면(404 등) 다른 모델로 저절로 다시
async function spCall(id,key,model,q,signal){let r;
 if(id==='claude')r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:16000,messages:[{role:'user',content:q}]})});
 else if(id==='chatgpt')r=await fetch('https://api.openai.com/v1/responses',{method:'POST',signal,headers:{'content-type':'application/json','authorization':'Bearer '+key},body:JSON.stringify({model,input:q})});
 else r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',signal,headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:q}]}]})});
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const m=String(j&&j.error?(j.error.message||j.error.type||JSON.stringify(j.error)):r.status);const e=new Error(m);e.status=r.status;e.model=r.status===404||/model/i.test(m)&&(r.status===400||r.status===403&&!/key|auth|permission_denied/i.test(m));throw e}
 const txt=id==='claude'?(j.content||[]).filter(x=>x.type==='text').map(x=>x.text||'').join(''):id==='chatgpt'?(j.output_text||(j.output||[]).flatMap(o=>o.content||[]).filter(c=>c.type==='output_text').map(c=>c.text||'').join('')):((((j.candidates||[])[0]||{}).content||{}).parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join('');
 if(!txt){const why=id==='claude'?j.stop_reason:id==='chatgpt'?(j.status||(j.incomplete_details||{}).reason):((((j.candidates||[])[0]||{}).finishReason)||((j.promptFeedback||{}).blockReason));const e=new Error('AI가 빈 답을 보냈습니다 (이유: '+(why||'모름')+')');e.status=200;throw e}
 return txt}
// 그 키로 쓸 수 있는 모델 목록에서 알맞은 것 고르기
async function spFind(id,key){try{let r,j,ids=[];
 if(id==='claude'){r=await fetch('https://api.anthropic.com/v1/models?limit=100',{headers:{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}});j=await r.json();ids=(j.data||[]).map(x=>x.id);return ids.find(x=>/sonnet/.test(x))||ids.find(x=>/opus/.test(x))||ids[0]||''}
 if(id==='chatgpt'){r=await fetch('https://api.openai.com/v1/models',{headers:{authorization:'Bearer '+key}});j=await r.json();ids=(j.data||[]).map(x=>x.id).filter(x=>/^gpt-\d/.test(x)&&!/(audio|realtime|search|image|transcribe|tts|codex|instruct|nano|\d{4}-\d\d-\d\d)/.test(x)).sort().reverse();return ids.find(x=>/(luna|mini|terra)/.test(x))||ids[0]||''}
 r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':key}});j=await r.json();ids=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>String(m.name).replace(/^models\//,'')).filter(x=>/flash/.test(x)&&!/(lite|image|live|tts|audio|preview|exp|transcribe)/.test(x)).sort().reverse();return ids[0]||''}catch(e){return ''}}
async function spRun(id,q){const key=wapiKey(id);if(!key)throw new Error('키가 없습니다. 설정 → 내 AI 연결에서 키를 넣어 주세요');
 const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),150000);const tried=new Set();let list=[wapiModel(id),...SPM[id]],last=null;
 try{for(let i=0;i<list.length;i++){const m=list[i];if(!m||tried.has(m))continue;tried.add(m);
   try{const t=await spCall(id,key,m,q,ctl.signal);if(m!==wapiModel(id))LS.set('wapiM_'+id,m===WAPI[id].model?'':m);return t}
   catch(e){last=e;if(e.name==='AbortError')throw new Error('시간이 너무 오래 걸렸습니다. 다시 눌러 주세요');if(e instanceof TypeError)throw new Error('AI에 닿지 못했습니다. 인터넷을 확인해 주세요');if(!e.model)break;
    if(i===list.length-1){const f=await spFind(id,key);if(f&&!tried.has(f))list.push(f)}}}}
 finally{clearTimeout(tm)}
 const s=last&&last.status,m=String(last&&last.message||'');
 throw new Error((s===401||s===403||/api key|invalid.*key|permission/i.test(m)?'키가 맞지 않습니다. 키를 다시 복사해 붙여 넣어 주세요. ':s===429||/quota|credit|balance|billing/i.test(m)?'사용 한도나 잔액을 확인해 주세요. ':last&&last.model?'쓸 수 있는 모델을 찾지 못했습니다. ':'')+m.slice(0,160))}
{const _r=worRunAI;worRunAI=async function(id,q){return ART?_r(id,q):spRun(id,q)}}
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-spai]')){worConnSheet(b.dataset.spai);return}
 // 설정 창(시트) 안의 Claude·Gemini·ChatGPT 단추 — core 는 #view 안만 들어서 여기서 받음
 if((b=e.target.closest('[data-wconn]'))&&b.closest('#sheet')){worConnSheet(b.dataset.wconn);return}
 if(b=e.target.closest('[data-spstep]')){const [id,s]=b.dataset.spstep.split('|');worConnSheet(id,+s);return}
 if(b=e.target.closest('[data-spsave]')){const id=b.dataset.spsave,kv=(($('#wkey')||{}).value||'').trim(),mv=(($('#wmodel')||{}).value||'').trim(),msg=$('#spmsg');
  if(kv)LS.set('wapiK_'+id,kv.replace(/\s+/g,''));LS.set('wapiM_'+id,mv&&mv!==WAPI[id].model?mv:'');
  if(!wapiKey(id)){if(msg)msg.textContent='키를 붙여 넣어 주세요';return}
  b.disabled=true;b.textContent='시험하는 중…';if(msg){msg.className='spmsg';msg.textContent=''}
  try{await spRun(id,'한 낱말로만 답하세요: 좋음');LS.set('worAI',id);if(msg){msg.className='spmsg ok';msg.textContent='✓ 연결되었습니다. 이제 버튼 한 번으로 AI가 답합니다.'}b.textContent='연결됨 ✓';toast(WAPI[id].n+' 연결됨 ✓');try{render()}catch(x){}setTimeout(()=>{const s=$('#sheet');if(s&&s.querySelector('[data-spsave]'))s.classList.remove('open')},1600)}
  catch(x){if(msg){msg.className='spmsg bad';msg.textContent='✗ '+x.message}b.disabled=false;b.textContent='저장하고 시험'}
  return}
});

const _worRunAI=worRunAI;worRunAI=async function(id,q){return cleanAI(await _worRunAI(id,q))};


// ---------- 곡 보기 (2026-12-16): 주찬양 플레이어처럼 가사·악보를 소리에 맞춰 ----------
const SV={on:0,k:'',T:null,S:null,sys:null,tab:'lyr',iv:0,li:-1,si:-1,mi:-1};
const fmtT=x=>{x=Math.max(0,x|0);return (x/60|0)+':'+String(x%60).padStart(2,'0')};
async function svOpen(aid,n,tab){const a=album(aid),t=a&&(a.tracks||[]).find(x=>String(x.n)===String(n));if(!t)return;const T={...t,album:a},k=aid+'|'+n;
 SV.on=1;SV.k=k;SV.T=T;SV.S=null;SV.sys=null;SV.li=SV.si=SV.mi=-1;SV.tab=tab||(T.lyr&&T.lyr.length?'lyr':'sc');
 if(sauKey!==k){SAU.src=tSrc(T);sauKey=k}
 const ST=scoreTrack(T);if(ST){const nn=String(ST.n).padStart(2,'0'),base=`${ST.album.media}/score/${nn}/`;try{const r=await fetch(base+'s.json',{cache:'no-store'});if(r.ok){SV.S=await r.json();SV.S.base=base}}catch(e){}if(!SV.S)SV.S={base,pages:ST.scp||0}}
 svDraw();$('#songv').hidden=false;document.body.classList.add('pulon');clearInterval(SV.iv);SV.iv=setInterval(svTick,200);svTick()}
function svClose(){SV.on=0;clearInterval(SV.iv);$('#songv').hidden=true;$('#songv').innerHTML='';document.body.classList.remove('pulon');sauSync()}
function svLyrHtml(T){ // 주찬양 플레이어(폰) 가사 보기와 같은 모양
 let h=`<div class="lyrin serif${T.lyt?' timed':''}" id="lyrIn"><p class="lnum">${esc(T.part||T.album.title||'')}</p><h2>${esc(label(T))}</h2>`;
 if(T.verse)h+=`<blockquote>${esc(T.verse)}</blockquote>`;const L=T.lyr||[];if(!L.length)return h+'<p class="empty">가사가 없는 곡입니다.</p></div>';
 let r=null;L.forEach(([who,line,en],i)=>{if(who!==r){r=who;if(who)h+=`<h3>${esc(who)}</h3>`}h+=`<p data-li="${i}">${esc(line||'')}${en?`<small class="len">${esc(en)}</small>`:''}</p>`});return h+'</div>'}
function svScHtml(){const S=SV.S;if(!S)return '<p class="empty">이 곡은 아직 악보가 없습니다.</p>';
 if(Array.isArray(S.m)&&S.m.length){if(!SV.sys){const sys=[];S.m.forEach((q,j)=>{const L=sys[sys.length-1];if(L&&L.p===q[1]&&Math.abs(L.y-q[3])<0.01){L.x1=Math.max(L.x1,q[2]+q[4]);L.h=Math.max(L.h,q[5])}else sys.push({p:q[1],y:q[3],h:q[5],x0:q[2],x1:q[2]+q[4],j})});
   for(const L of sys){L.top=Math.max(0,L.y-(S.pt??0.07));L.bot=Math.min(1,L.y+L.h+(S.pb??0.03));L.l=Math.max(0,Math.min(L.x0-0.12,0.03));L.r=Math.min(1,L.x1+0.01)}SV.sys=sys}
  const v=S.v?'?v='+S.v:'';return SV.sys.map((L,k)=>{const cw=L.r-L.l,ch=L.bot-L.top;return `<div class="ssys svsys" id="svs${k}" style="aspect-ratio:${cw}/${(ch*(S.ratio||1.414)).toFixed(4)}"><img src="${S.base}p${L.p+1}.webp${v}" alt="" style="width:${100/cw}%;left:${-L.l/cw*100}%;top:${-L.top/ch*100}%"></div>`}).join('')}
 return Array.from({length:S.pages||12},(_,i)=>`<img class="spage" src="${S.base}p${i+1}.webp" alt="" onerror="this.remove()">`).join('')}
function svDraw(){const T=SV.T,el=$('#songv'),hasSc=!!SV.S;
 el.innerHTML=`<div class="svbar"><button data-svx aria-label="닫기">✕</button><div class="svt"><b>${esc(label(T))}</b><small>${esc(T.album.title||'')}</small></div></div>
 <div class="svtabs"><button class="${SV.tab==='lyr'?'on':''}" data-svtab="lyr">가사</button><button class="${SV.tab==='sc'?'on':''}" data-svtab="sc"${hasSc?'':' disabled'}>악보${hasSc?'':' (준비 중)'}</button></div>
 <div class="svbody" id="svbody">${SV.tab==='lyr'?svLyrHtml(T):svScHtml()}</div>
 <div class="svctl"><button data-svplay id="svplay">▶</button><span id="svcur">0:00</span><input type="range" id="svpos" min="0" max="1000" value="0" aria-label="위치"><span id="svdur">${fmtT(T.dur||0)}</span><button data-sownadd="${esc(T.album.title+' · '+(T.title||''))}">순서지에</button></div>`;SV.li=SV.si=SV.mi=-1}
function svTick(){if(!SV.on)return;const t=SAU.currentTime||0,d=SAU.duration||SV.T.dur||0,b=$('#svplay');if(b)b.textContent=SAU.paused?'▶':'⏸';
 const c=$('#svcur');if(c)c.textContent=fmtT(t);const pos=$('#svpos');if(pos&&!SV.seek&&d)pos.value=Math.round(t/d*1000);if(d){const e=$('#svdur');if(e)e.textContent=fmtT(d)}
 const body=$('#svbody');if(!body)return;
 if(SV.tab==='lyr'&&SV.T.lyt){let i=-1;SV.T.lyt.forEach((x,j)=>{if(x<=t+0.15)i=j});if(i!==SV.li){SV.li=i;body.querySelectorAll('#lyrIn p[data-li]').forEach(p=>p.classList.toggle('cur',+p.dataset.li===i));const p=body.querySelector(`#lyrIn p[data-li="${i}"]`);if(p&&!SAU.paused)p.scrollIntoView({block:'center',behavior:'smooth'})}}
 if(SV.tab==='sc'&&SV.sys&&SV.S.m){const M=SV.S.m;let i=0;for(let j=0;j<M.length;j++){if(M[j][0]<=t+0.1)i=j;else break}
  let si=0;SV.sys.forEach((L,k)=>{if(L.j<=i)si=k});
  if(si!==SV.si){SV.si=si;body.querySelectorAll('.svsys').forEach((x,k)=>x.classList.toggle('on',k===si));const h=$('#svs'+si);if(h&&!SAU.paused)h.scrollIntoView({block:'center',behavior:'smooth'})}
  if(i!==SV.mi){SV.mi=i;const L=SV.sys[si],q=M[i],host=$('#svs'+si);if(L&&q&&host){let hi=$('#svhi');if(!hi||hi.parentNode!==host){if(hi)hi.remove();host.insertAdjacentHTML('beforeend','<div id="svhi"></div>');hi=$('#svhi')}
   const cw=L.r-L.l,ch=L.bot-L.top;Object.assign(hi.style,{left:((q[2]-L.l)/cw*100)+'%',top:((q[3]-L.top)/ch*100)+'%',width:(q[4]/cw*100)+'%',height:(q[5]/ch*100)+'%'})}}}}

// ---------- 원고 내보내기 ----------
function msData(){const d=worDate(),k=wKey(d),I=wSvcInfo(d),E=sermOf(d),s=worState();
 return {d,k,I,title:s.title||(E&&E.title)||LS.get('worPlanT_'+k,'')||'설교 원고',text:I.txt||'',ms:String(LS.get('worMs_'+k,'')||''),outline:wnArr(E&&E.outline),church:s.church||'',preacher:s.preacher||''}}
const paras=t=>String(t).split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean);
function msPrintHtml(big){const M=msData(),sz=big?'21pt':'12pt',lh=big?'1.75':'1.7';
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(M.title)}</title><style>body{font-family:"Noto Serif KR","Batang",serif;max-width:${big?'760px':'680px'};margin:28px auto;padding:0 22px;color:#111}
 h1{font-size:${big?'28pt':'20pt'};text-align:center;margin:0 0 6px}p.m{text-align:center;color:#555;margin:0 0 24px;font-size:${big?'15pt':'11pt'}}p.b{font-size:${sz};line-height:${lh};margin:0 0 ${big?'16px':'10px'};word-break:keep-all}
 ol{font-size:${big?'16pt':'11pt'};line-height:1.6;border:1px solid #ccc;border-radius:8px;padding:10px 14px 10px 34px;margin:0 0 22px}@media print{body{margin:0 auto}}</style>
 <h1>${esc(M.title)}</h1><p class="m">${M.d.getFullYear()}년 ${M.d.getMonth()+1}월 ${M.d.getDate()}일 · ${esc(M.I.head||'')}${M.text?' · '+esc(M.text):''}${M.preacher?' · '+esc(M.preacher):''}</p>
 ${M.outline.length&&!big?`<ol>${M.outline.map(x=>`<li>${esc(x.replace(/^\d+\s*[.)]\s*/,''))}</li>`).join('')}</ol>`:''}
 ${paras(M.ms).map(x=>`<p class="b">${esc(x)}</p>`).join('')||'<p class="b">(원고가 비어 있습니다)</p>'}
 <script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}
function openPrint(html){const w=window.open('','_blank');if(!w){toast('새 창이 막혔습니다. 팝업 허용 후 다시 눌러 주세요');return}w.document.open();w.document.write(html);w.document.close()}
// 워드(.docx): 압축 없이 묶는 작은 zip 만들기
function crc32(u){let c=-1;for(let i=0;i<u.length;i++){c^=u[i];for(let k=0;k<8;k++)c=c&1?(c>>>1)^0xEDB88320:c>>>1}return (c^-1)>>>0}
function zipStore(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 for(const f of files){const nm=enc.encode(f.name),d=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(d);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,d);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  cd.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+d.length}
 const cs=cd.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
const xe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function wPara(t,sz,o={}){return `<w:p><w:pPr>${o.c?'<w:jc w:val="center"/>':''}<w:spacing w:after="${o.after||160}" w:line="${o.line||360}" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Malgun Gothic" w:hAnsi="Malgun Gothic" w:eastAsia="맑은 고딕"/>${o.b?'<w:b/>':''}${o.gray?'<w:color w:val="555555"/>':''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r></w:p>`}
function msDocx(){const M=msData();
 let body=wPara(M.title,40,{c:1,b:1,after:80})+wPara(`${M.d.getFullYear()}년 ${M.d.getMonth()+1}월 ${M.d.getDate()}일 · ${M.I.head||''}${M.text?' · '+M.text:''}${M.preacher?' · '+M.preacher:''}`,22,{c:1,gray:1,after:360});
 if(M.outline.length){body+=wPara('개요',24,{b:1,after:80});M.outline.forEach((x,i)=>body+=wPara(`${i+1}. ${x.replace(/^\d+\s*[.)]\s*/,'')}`,22,{after:60}));body+=wPara('',22)}
 for(const p of paras(M.ms))body+=wPara(p,24,{line:400});
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1300" w:bottom="1440" w:left="1300" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
 return zipStore([{name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
  {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
  {name:'word/document.xml',data:doc}])}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
const safeName=s=>String(s).replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim().slice(0,40)||'설교';

// ---------- 강단용 보기 ----------
const PUL={on:0,t0:0,acc:0,run:0,iv:null,wl:null};
function pulTarget(){const I=wSvcInfo(worDate());if(I.min)return +I.min;const m=String(I.len||'').match(/(\d+)\s*~\s*(\d+)/);return +LS.get('worMin_'+wKey(worDate()),0)||(m?+m[2]:30)}
const PFONT={sans:['고딕','system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif'],serif:['명조','"Noto Serif KR","Nanum Myeongjo","AppleMyungjo","Batang",serif'],round:['둥근 고딕','"Gowun Dodum","Nanum Square Round","Apple SD Gothic Neo",sans-serif']};
const PBG={black:['검정','#111','#f4f1ea'],white:['흰색','#ffffff','#111111'],paper:['미색','#f6efdf','#2a2118'],navy:['남색','#0f1e3a','#f3f0e6'],gray:['회색','#2b2b2b','#ffffff'],green:['초록','#11291f','#eef5ea']};
const PDEV={phone:['스마트폰',28,16,'100%',1.6],tablet:['태블릿',36,32,'900px',1.7],laptop:['노트북·컴퓨터',32,48,'1000px',1.75]};
const pulDev=()=>{const v=LS.get('sPulDev','');if(PDEV[v])return v;const w=Math.max(screen.width||0,innerWidth||0);return w>=1100?'laptop':w>=700?'tablet':'phone'};
function pulHtml(){const M=msData(),mode=LS.get('sPulMode','ms'),dv=pulDev(),D=PDEV[dv],fs=+LS.get('sPulFs_'+dv,D[1]),ff=PFONT[LS.get('sPulFont','sans')]||PFONT.sans,bold=LS.get('sPulBold',0),lh=+LS.get('sPulLh',D[4]);
 const body=mode==='ol'?(M.outline.length?`<ol>${M.outline.map(x=>`<li>${esc(x.replace(/^\d+\s*[.)]\s*/,''))}</li>`).join('')}</ol>`:'<p>(개요가 없습니다)</p>'):(paras(M.ms).map(x=>`<p>${esc(x)}</p>`).join('')||'<p>(원고가 비어 있습니다. 2단계에서 원고를 쓰세요)</p>');
 return `<div class="pbar pbar1"><button data-pulx aria-label="닫기">✕</button><button data-pulset class="${LS.get('sPulSet',0)?'on':''}" aria-label="보기 설정">⚙</button><button data-pulfs="-3">가-</button><button data-pulfs="3">가+</button><span class="ptime" id="ptime">0:00</span><button data-pulrun id="prun">▶</button><button data-pulreset aria-label="처음으로">↺</button><button data-pultts>🔊 읽어 주기</button><button data-pulauto class="${LS.get('sPulAuto',1)?'on':''}">자동 스크롤</button><button data-pulspd="-0.1" aria-label="느리게">−</button><span class="pspd" id="pspd">×${(+LS.get('sPulSpd',1)).toFixed(1)}</span><button data-pulspd="0.1" aria-label="빠르게">＋</button><button data-pulmode>${mode==='ol'?'원고 보기':'개요만'}</button><button data-pulhide aria-label="메뉴 숨기기">⤢</button></div>
 <div class="pbar pbar2"${LS.get('sPulSet',0)?'':' hidden'}><div class="p2h"><b>보기 설정</b><button data-pulset>완료</button></div><span class="plab">글꼴</span>${Object.entries(PFONT).map(([k,v])=>`<button class="${k===LS.get('sPulFont','sans')?'on':''}" data-pulfont="${k}" style="font-family:${v[1].replace(/"/g,"'")}">${v[0]}</button>`).join('')}<button class="${bold?'on':''}" data-pulbold>굵게</button><button data-pullh="-0.1">줄 좁게</button><button data-pullh="0.1">줄 넓게</button>
 <span class="plab">읽기</span><button data-ttsrate="-0.1">천천히</button><span class="pspd" id="ttsr">×${(+LS.get('sTtsRate',1)).toFixed(1)}</span><button data-ttsrate="0.1">빨리</button>${ttsVoices().length>1?`<select data-ttsvoice class="pvsel">${ttsVoices().map(v=>`<option${v.name===(ttsVoice()||{}).name?' selected':''}>${esc(v.name)}</option>`).join('')}</select>`:''}
 <span class="plab">표시</span>${[['bar','밑줄 바'],['bg','색칠'],['both','바+색']].map(([k,n])=>`<button class="${LS.get('sTtsMark','bar')===k?'on':''}" data-ttsmark="${k}">${n}</button>`).join('')}
 <span class="plab">스크롤</span><button class="${LS.get('sPulBase','time')==='time'?'on':''}" data-pulbase="time">설교 시간에 맞춰</button><button class="${LS.get('sPulBase','time')==='mine'?'on':''}" data-pulbase="mine">내 속도로${paceN()?' (분당 '+myCPM()+'자)':''}</button>
 <span class="plab">배경</span>${Object.entries(PBG).map(([k,v])=>`<button class="pbgb${k===LS.get('sPulBg','black')?' on':''}" data-pulbg="${k}" style="background:${v[1]};color:${v[2]}">${v[0]}</button>`).join('')}
 <span class="plab">기기</span>${Object.entries(PDEV).map(([k,v])=>`<button class="${k===dv?'on':''}" data-puldev="${k}">${v[0]}</button>`).join('')}</div>
 <button class="pshow" data-pulshow aria-label="메뉴 보이기">☰</button><div class="pbody mk-${LS.get('sTtsMark','bar')}" style="font-size:${fs}px;font-family:${ff[1].replace(/"/g,"'")};font-weight:${bold?700:400};line-height:${lh};padding:18px ${D[2]}px 60px"><div style="max-width:${D[3]};margin:0 auto"><h1>${esc(M.title)}</h1><p class="pm">${esc(M.text)} · 목표 ${pulTarget()}분</p>${body}</div></div>`}
function pulTick(){const el=$('#ptime');if(!el)return;const s=Math.floor((PUL.acc+(PUL.run?Date.now()-PUL.t0:0))/1000),T=pulTarget()*60;
 el.textContent=`${Math.floor(s/60)}:${P2(s%60)} / ${pulTarget()}:00`;el.className='ptime'+(s>T?' over':s>T-120?' near':'');const r=$('#prun');if(r)r.textContent=PUL.run?'⏸':'▶'}
// 자동 스크롤: 시간을 재는 동안, 목표 시간에 원고 끝에 닿는 속도로 (느리게·빠르게로 조절)
let pulRaf=0,pulLast=0,pulAcc=0;
function pulLoop(ts){pulRaf=requestAnimationFrame(pulLoop);const b=document.querySelector('#pulpit .pbody');if(!b||!PUL.run||!LS.get('sPulAuto',1)){pulLast=ts;return}
 const dt=pulLast?Math.min(0.2,(ts-pulLast)/1000):0;pulLast=ts;const T=pulTarget()*60,max=b.scrollHeight-b.clientHeight;if(max<=0)return;
 const ch=Math.max(1,msData().ms.replace(/\s/g,'').length),v=(LS.get('sPulBase','time')==='mine'&&paceN()&&LS.get('sPulMode','ms')!=='ol'?max/(ch/myCPM()*60):max/Math.max(60,T))*(+LS.get('sPulSpd',1));pulAcc+=v*dt;if(pulAcc>=1){const n=Math.floor(pulAcc);pulAcc-=n;b.scrollTop=Math.min(max,b.scrollTop+n)}}
// 읽어 주기 (2026-12-16): 기기의 한국어 목소리로 문단마다 읽고, 읽는 문단을 표시하며 따라 내려감
const TTS={on:0,i:0,ps:[],fail:0};
const ttsOK=()=>'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
const ttsVoices=()=>ttsOK()?speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang)):[];
const ttsVoice=()=>{const vs=ttsVoices(),n=LS.get('sTtsVoice','');return vs.find(v=>v.name===n)||vs[0]||null};
function ttsBtn(){const b=$('[data-pultts]');if(b){b.textContent=TTS.on?'■ 그만 읽기':'🔊 읽어 주기';b.classList.toggle('on',!!TTS.on)}}
function ttsStart(){if(!ttsOK()){toast('이 기기에서는 읽어 주기를 쓸 수 없습니다');return}
 const body=document.querySelector('#pulpit .pbody');TTS.ps=[...document.querySelectorAll('#pulpit .pbody p:not(.pm), #pulpit .pbody li')].filter(p=>p.textContent.trim());if(!TTS.ps.length)return;
 const top=body.getBoundingClientRect().top;let i=TTS.ps.findIndex(p=>p.getBoundingClientRect().bottom>top+10);TTS.i=Math.max(0,i);TTS.on=1;TTS.fail=0;speechSynthesis.cancel();ttsBtn();ttsNext()}
// 낱말 표시: 읽는 낱말에 바(밑줄) 또는 색이 따라 움직임 — 기기가 낱말 위치를 알려 주면 그대로, 안 알려 주면 시간으로 어림
function ttsWrap(p){if(p.dataset.tw)return [...p.querySelectorAll('.tw')];const t=p.textContent;let h='',pos=0;const re=/\S+/g;let m;
 while((m=re.exec(t))){h+=esc(t.slice(pos,m.index))+`<span class="tw" data-i="${m.index}" data-n="${m[0].length}">${esc(m[0])}</span>`;pos=m.index+m[0].length}h+=esc(t.slice(pos));p.innerHTML=h;p.dataset.tw=1;return [...p.querySelectorAll('.tw')]}
function ttsMark(ws,k){ws.forEach((w,j)=>w.classList.toggle('rw',j===k));const w=ws[k];if(w){const b=document.querySelector('#pulpit .pbody'),r=w.getBoundingClientRect(),br=b.getBoundingClientRect();if(r.bottom>br.bottom-60||r.top<br.top+40)b.scrollTop+=r.top-br.top-br.height*0.4}}
function ttsNext(){if(!TTS.on)return;TTS.ps.forEach(p=>p.classList.remove('reading'));document.querySelectorAll('#pulpit .rw').forEach(w=>w.classList.remove('rw'));clearInterval(TTS.iv);
 const p=TTS.ps[TTS.i];if(!p){ttsStop();return}
 p.classList.add('reading');const ws=ttsWrap(p),text=p.textContent;p.scrollIntoView({block:'center',behavior:'smooth'});
 const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';const v=ttsVoice();if(v)u.voice=v;const rate=+LS.get('sTtsRate',1);u.rate=rate;
 let real=0,k=0,t0=0;
 const at=ci=>{let j=ws.findIndex(w=>+w.dataset.i+ +w.dataset.n>ci);return j<0?ws.length-1:j};
 u.onboundary=e=>{if(e.name&&e.name!=='word')return;real=1;clearInterval(TTS.iv);k=at(e.charIndex);ttsMark(ws,k)};
 u.onstart=()=>{t0=Date.now();ttsMark(ws,0);const cps=myCPM()/60*rate; // 어림: 내 속도(없으면 분당 350자) × 읽기 속도
  TTS.iv=setInterval(()=>{if(real){clearInterval(TTS.iv);return}const ci=Math.floor((Date.now()-t0)/1000*cps*1.15);ttsMark(ws,at(Math.min(text.length-1,ci)))},120)};
 const ts=Date.now(); // 소리가 시작도 안 하고 바로 끝나면(컴퓨터 음성이 막힌 경우) 문단을 조용히 건너뛰지 말고 멈추고 알려 줌 (2026-12-16)
 const dead=()=>!t0&&Date.now()-ts<400;
 u.onend=()=>{clearInterval(TTS.iv);if(!TTS.on)return;if(dead()){if(++TTS.fail>=2){ttsStop();ttsFailMsg();return}}else TTS.fail=0;TTS.i++;ttsNext()};
 u.onerror=e=>{clearInterval(TTS.iv);if(!TTS.on)return;if(dead()||e.error==='not-allowed'||e.error==='synthesis-failed'||e.error==='audio-busy'){if(++TTS.fail>=2){ttsStop();ttsFailMsg();return}}TTS.i++;ttsNext()};speechSynthesis.speak(u)}
function ttsFailMsg(){const m=((window.__lang&&window.__lang())==='en')?'Read-aloud has no sound here (e.g. inside the Claude app). Open j63cho.github.io/Chanyang-media/sermon/ in Chrome, Edge or Whale.':'이 화면(클로드 앱 등)에서는 읽어 주기 소리가 나지 않습니다. 웨일·크롬·엣지에서 j63cho.github.io/Chanyang-media/sermon/ 로 열어 주세요.';const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),7000)}
function ttsStop(){TTS.on=0;clearInterval(TTS.iv);document.querySelectorAll('#pulpit .rw').forEach(w=>w.classList.remove('rw'));if(ttsOK())speechSynthesis.cancel();document.querySelectorAll('#pulpit .reading').forEach(p=>p.classList.remove('reading'));ttsBtn()}
if(ttsOK()&&speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=()=>{if(PUL.on&&LS.get('sPulSet',0)&&!TTS.on)pulRedraw()};
async function pulOpen(){$('#pulpit').classList.remove('pulhide');cancelAnimationFrame(pulRaf);pulLast=0;pulRaf=requestAnimationFrame(pulLoop);const p=$('#pulpit');p.innerHTML=pulHtml();pulBg();p.hidden=false;document.body.classList.add('pulon');PUL.on=1;pulTick();clearInterval(PUL.iv);PUL.iv=setInterval(pulTick,500);
 try{PUL.wl=await navigator.wakeLock.request('screen')}catch(e){}}
function paceSave(){const secs=Math.floor((PUL.acc+(PUL.run?Date.now()-PUL.t0:0))/1000);if(secs<60)return;const M=msData(),ch=M.ms.replace(/\s/g,'').length;if(ch<300)return;
 const b=document.querySelector('#pulpit .pbody'),max=b?b.scrollHeight-b.clientHeight:0,fr=LS.get('sPulMode','ms')==='ol'?1:(max>0?Math.min(1,Math.max(0.05,(b.scrollTop+b.clientHeight*0.5)/(max+b.clientHeight))):1),cpm=Math.round(ch*fr/(secs/60));
 const L=PACE();L.push({k:M.k,at:new Date().toLocaleDateString('ko-KR'),secs,ch:Math.round(ch*fr),cpm,spd:+LS.get('sPulSpd',1),mode:LS.get('sPulMode','ms')});LS.set('sPace',L.slice(-50));
 const p=postOf(M.k);if(!p.min){p.min=Math.round(secs/60);p.at=new Date().toLocaleString('ko-KR');LS.set('worPost_'+M.k,p)}
 toast(`이번 설교: ${Math.round(secs/60)}분 · 분당 약 ${cpm}자 — 기록했습니다`)}
function pulClose(){ttsStop();paceSave();PUL.acc=0;PUL.run=0;cancelAnimationFrame(pulRaf);const p=$('#pulpit');p.hidden=true;p.innerHTML='';document.body.classList.remove('pulon');PUL.on=0;clearInterval(PUL.iv);try{PUL.wl&&PUL.wl.release()}catch(e){}PUL.wl=null}
function pulBg(){const B=PBG[LS.get('sPulBg','black')]||PBG.black,p=$('#pulpit');if(p){p.style.background=B[1];p.style.color=B[2]}}
function pulRedraw(){ttsStop();pulBg();const p=$('#pulpit'),y=(p.querySelector('.pbody')||{}).scrollTop||0;p.innerHTML=pulHtml();const b=p.querySelector('.pbody');if(b)b.scrollTop=y;pulTick()}
document.addEventListener('visibilitychange',async()=>{if(PUL.on&&document.visibilityState==='visible'){try{PUL.wl=await navigator.wakeLock.request('screen')}catch(e){}}});

// ---------- 성경 ----------
async function bibleTabLoad(){const X=await bIndex(),t=$('#btext');if(!t)return;if(!X){t.innerHTML='<p class="empty">성경 파일을 열 수 없습니다.</p>';return}
 let {i,c}=bpos;i=Math.max(0,Math.min(65,i|0));c=Math.max(1,Math.min(X.books[i][2],c|0));bpos={i,c};LS.set('bpos',bpos);
 const sb=$('#sbB'),sc=$('#sbC');if(sb){sb.innerHTML=X.books.map((b,k)=>`<option value="${k}"${k===i?' selected':''}>${esc(b[0])}</option>`).join('');sc.innerHTML=Array.from({length:X.books[i][2]},(_,k)=>`<option value="${k+1}"${k+1===c?' selected':''}>${k+1}${i===18?'편':'장'}</option>`).join('')}
 const B=await bBook(i);if(tab!=='bible')return;const hl=window._shl;window._shl=null;
 t.innerHTML=`<h2 class="bch">${esc(B.n)} ${c}${i===18?'편':'장'}</h2>`+bVerses(B,[[c,1,c,999]]);
 if(hl&&hl.i===i&&hl.c===c){const p=t.querySelectorAll('.bv')[hl.v-1];if(p){p.classList.add('hit');setTimeout(()=>p.scrollIntoView({block:'center',behavior:'smooth'}),60)}}}
function bibleTabHtml(){const d=worDate(),I=wSvcInfo(d);
 return `<section class="bible sbib"><div class="btop"><select id="sbB" data-sbb aria-label="성경"></select><select id="sbC" data-sbc aria-label="장"></select>
 <input id="sbQ" placeholder="예: 요 3:16, 시편 23" aria-label="구절 찾기"><button class="ghost" data-sbgo>찾기</button><span class="bver">개역한글</span></div>
 ${I.txt?`<p class="wsoft sbtxt">준비 중인 설교 본문: <button class="bref" data-bref="${esc(I.txt)}" data-btitle="${esc(I.head||'')}">${esc(I.txt)}</button></p>`:''}
 <div id="btext" class="btext"><p class="empty">불러오는 중…</p></div>
 <div class="bar bnavbar"><button class="ghost" data-sbstep="-1">◀ 앞 장</button><button class="ghost" data-sbstep="1">다음 장 ▶</button></div>
 <div class="bar"><button class="ghost" data-sgae>이 장을 개역개정으로 보기 ↗</button><button class="ghost" data-sshop="bible">성경 구입·다른 번역</button><button class="ghost" data-sshop="hymn">찬송가 구입</button></div><p class="wsoft">앱 안의 성경은 개역한글입니다. 개역개정·새번역은 대한성서공회 홈페이지에서 열립니다.</p></section>`}
async function bibleFind(q){const X=await bIndex();if(!X)return false;q=String(q).trim().replace(/[.,]/g,' ');const m=q.match(/^(.+?)\s*(\d+)\s*(?:장|편)?\s*(?:[:：]\s*(\d+))?\s*(?:절)?\s*$/)||q.match(/^(\D+)$/);if(!m)return false;
 const nm=m[1].replace(/\s/g,''),full=BABR[nm]||nm;let i=X.books.findIndex(b=>b[0]===full||b[1]===nm);if(i<0){const c=X.books.map((b,k)=>b[0].startsWith(full)?k:-1).filter(k=>k>=0);if(c.length===1)i=c[0]}
 if(i<0)return false;const c=Math.max(1,Math.min(X.books[i][2],+(m[2]||1)));bpos={i,c};LS.set('bpos',bpos);if(m[3])window._shl={i,c,v:+m[3]};return true}

// ---------- 계획표 ----------
function planDates(){const v=wSvc(),n=+LS.get('sPlanN',13),base=new Date();let d=new Date(base.getFullYear(),base.getMonth(),base.getDate(),12);const out=[];
 if(v==='sun')d=worSunday(d);else if(v==='wed'||v==='fri'){const wd=v==='wed'?3:5;d.setDate(d.getDate()+((wd-d.getDay()+7)%7))}
 const step=v==='dawn'?1:7;for(let i=0;i<n;i++){out.push(new Date(d));d.setDate(d.getDate()+step)}return out}
function planRow(d){const k=wKey(d),I=wSvcInfo(d),rk=rclKey(d)||{key:'',name:''},[,cc]=litColor(rk.key),E=sermOf(d),ms=String(LS.get('worMs_'+k,'')||'').trim(),ev=worEvalParse(LS.get('worEval_'+k,'')),p=postOf(k),t=LS.get('worPlanT_'+k,'')||(E&&E.title)||'';
 const sx=(()=>{for(const S of SER())for(let i=0;i<S.n;i++)if(serKey(S,i)===k)return S.name+' '+(i+1)+'/'+S.n;return ''})(),badge=(on,txt)=>`<span class="pbadge${on?' on':''}">${txt}</span>`;
 return `<div class="plrow" style="--lc:${cc}"><button class="pldate" data-splgo="${isoOf(d)}"><b>${dLabel(d)}</b><small>${esc(I.v==='sun'?rk.name:I.head||I.kind)}</small></button>
 <div class="plmain"><input data-splant="${k}" value="${esc(t)}" placeholder="설교 제목 (미정)"><small>${esc(I.txt||'본문 미정')}${audList(k).length?' · 대상 '+esc(audList(k).join(', ')):''}</small>
 <div>${badge(!!(E&&(E.outline||E.title)),'개요')}${badge(!!ms,'원고')}${badge(!!ev.score,ev.score?'평점 '+ev.score:'평가')}${badge(!!(p.resp||p.place),'기록')}${sx?`<span class="pbadge on">시리즈 ${esc(sx)}</span>`:''}</div></div></div>`}
function planHtml(){const v=wSvc(),n=+LS.get('sPlanN',13);
 return `<section class="wor splan"><h2 class="wh">설교 계획표</h2><div class="rcl wcard">
 <div class="wpick wsvc">${WSVC.filter(x=>x[0]!=='sp').map(([id,nm])=>`<button class="${id===v?'on':''}" data-splsvc="${id}">${nm}</button>`).join('')}</div>
 <p class="wsoft">${v==='sun'?'교회력 본문이 자동으로 나옵니다.':v==='dawn'?'새벽 기도회 본문 방식은 준비 화면에서 정합니다.':'연속 강해·주제는 준비 화면에서 정합니다.'} 제목을 미리 적어 두면 AI 질문에도 들어갑니다. 날짜를 누르면 그날 준비 화면으로 갑니다. 특별 예배는 준비 화면에서 날짜를 고르세요.</p>
 <div class="wpick">${[[13,'석 달'],[26,'반 년'],[52,'한 해']].map(([x,nm])=>`<button class="${x===n?'on':''}" data-splan="${x}">${nm}</button>`).join('')}<button data-splprint>계획표 인쇄·PDF</button></div></div>
 ${serListHtml()}
 <div class="pllist">${planDates().map(planRow).join('')}</div></section>`}
function planPrintHtml(){const v=wSvc(),rows=planDates().map(d=>{const k=wKey(d),I=wSvcInfo(d),rk=rclKey(d)||{name:''},E=sermOf(d);return [dLabel(d),I.v==='sun'?rk.name:I.head||I.kind,I.txt||'',LS.get('worPlanT_'+k,'')||(E&&E.title)||'']});
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${wSvcName(v)} 설교 계획표</title><style>body{font-family:"Noto Sans KR",sans-serif;margin:24px;color:#111}h1{font-size:20px}table{width:100%;border-collapse:collapse;font-size:12.5px}td,th{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}th{background:#f1ece2}</style>
 <h1>${wSvcName(v)} 설교 계획표</h1><table><tr><th>날짜</th><th>절기·예배</th><th>본문</th><th>설교 제목</th></tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}

// ---------- 예화 창고 ----------
const ILL=()=>LS.get('sIllus',[])||[];
const illSave=l=>LS.set('sIllus',l);
function illusHtml(){const q=String(LS.get('sIllQ','')||''),L=ILL(),f=q.trim().toLowerCase(),hits=L.filter(x=>!f||[x.t,x.x,x.tags,x.src].join(' ').toLowerCase().includes(f));
 const tags=[...new Set(L.flatMap(x=>String(x.tags||'').split(/[,·\s]+/).filter(Boolean)))].slice(0,30);
 return `<section class="wor sill"><h2 class="wh">예화 창고</h2><div class="rcl wcard">
 <p class="wsoft">마음에 든 예화를 모아 두고 주제로 찾습니다. 실화만 쓰고, 출처를 확인한 것에는 ✓ 표시를 합니다.</p>
 <div class="bar"><button class="pill" data-silladd>＋ 예화 넣기</button><button class="ghost" data-sillfrom>지금 설교 노트의 예화 담기</button></div>
 <input data-sillq value="${esc(q)}" placeholder="찾기: 제목, 내용, 주제" class="sinput">
 ${tags.length?`<div class="stags">${tags.map(t=>`<button class="chip${t.toLowerCase()===f?' on':''}" data-silltag="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:''}</div>
 <div id="sillist">${illList(hits)}</div></section>`}
function illList(hits){return hits.length?hits.map(x=>`<div class="rcl wcard sicard"><div class="sih"><b>${esc(x.t||'(제목 없음)')}</b>${x.ok?'<span class="pbadge on">출처 확인 ✓</span>':'<span class="pbadge">확인 필요</span>'}</div>
 <p class="six">${esc(x.x||'').replace(/\n/g,'<br>')}</p>${x.src?`<p class="wsoft">출처: ${esc(x.src)}</p>`:''}${x.tags?`<p class="wsoft">주제: ${esc(x.tags)}</p>`:''}
 <div class="bar"><button class="ghost" data-sillcopy="${x.id}">복사</button><button class="ghost" data-silledit="${x.id}">고치기</button><button class="ghost" data-silldel="${x.id}">삭제</button></div></div>`).join(''):'<p class="empty">아직 예화가 없습니다.</p>'}
function illSheet(id){const x=ILL().find(y=>y.id===id)||{};
 sheet(`<h3>${id?'예화 고치기':'예화 넣기'}</h3><div class="wor"><label>제목<input id="silT" value="${esc(x.t||'')}"></label><label>내용<textarea id="silX" rows="7">${esc(x.x||'')}</textarea></label>
 <label>주제 (쉼표로)<input id="silG" value="${esc(x.tags||'')}" placeholder="예: 감사, 기도, 성탄"></label><label>출처<input id="silS" value="${esc(x.src||'')}" placeholder="책·기사·직접 겪은 일"></label>
 <label class="sck"><input type="checkbox" id="silO"${x.ok?' checked':''}> 출처를 확인했습니다 (실화)</label></div>
 <div class="bar"><button class="pill" data-sillsave="${esc(id||'')}">저장</button><button class="ghost" data-sheetclose>닫기</button></div>`)}

// ---------- 기록 ----------
function recHtml(){const d=worDate(),posts=[];
 try{for(let i=0;i<SPS.length;i++){const key=SPS.key(i),m=key.match(/^worPost_(.+)$/);if(m){const p=LS.get(key,{});if(p&&(p.resp||p.place||p.fix))posts.push([m[1],p])}}}catch(e){}
 posts.sort((a,b)=>a[0].slice(-10)<b[0].slice(-10)?1:-1);
 return `<section class="wor">${worArcHtml(d)}
 ${paceHtml()}
 <h2 class="wh">설교 후 기록</h2>${posts.length?posts.map(([k,p])=>{const n=LS.get('worNote_'+k,null)||{};return `<div class="rcl wcard"><button class="wk52row" data-wk52go="${esc(k)}"><small>${esc(p.date||k.slice(-10))}</small> ${esc(n.title||LS.get('worPlanT_'+k,'')||k)}${p.place?' · '+esc(p.place):''}${p.min?' · '+esc(p.min)+'분':''}</button>${p.resp?`<p class="wsoft"><b>반응</b> ${esc(p.resp)}</p>`:''}${p.fix?`<p class="wsoft"><b>고칠 점</b> ${esc(p.fix)}</p>`:''}</div>`}).join(''):'<div class="rcl wcard"><p class="wsoft">아직 없습니다. 설교 준비 화면 5단계에서 남깁니다.</p></div>'}</section>`}

function paceHtml(){const L=PACE().slice().reverse(),n=paceN();
 return `<h2 class="wh">나의 리듬과 템포</h2><div class="rcl wcard"><p class="wsoft">강단용 보기에서 시간을 재며 설교하면(1분 넘게) 실제 속도가 저절로 쌓입니다. 최근 5번의 가운데값이 「내 속도」가 되어 원고 분량 계산과 자동 스크롤(내 속도로)에 쓰입니다.</p>
 <p class="slenv">${n?`내 속도: <b>분당 약 ${myCPM()}자</b> (기록 ${n}번) · 30분 설교 원고 약 <b>${(Math.round(myCPM()*30/100)*100).toLocaleString()}자</b>, A4 약 <b>${(myCPM()*30/CPP).toFixed(1)}쪽</b>`:'아직 기록이 없습니다. 지금은 분당 350자로 어림합니다.'}</p>
 ${L.length?`<table class="wevt"><tbody>${L.slice(0,12).map(x=>`<tr><th>${esc(x.at)}</th><td>${Math.round(x.secs/60)}분 · ${x.ch.toLocaleString()}자 · <b>분당 ${x.cpm}자</b>${x.mode==='ol'?' · 개요만':''} · 스크롤 ×${(+x.spd).toFixed(1)}</td></tr>`).join('')}</tbody></table><div class="bar"><button class="ghost" data-spaceclr>속도 기록 지우기</button></div>`:''}</div>`}
// ---------- 설정·백업·처음 안내 ----------
function setSheet(){const th=LS.get('theme','light'),own=!!LS.get('owner',0);
 sheet(`<h3>설정</h3><div class="wor">
 <p class="wsoft"><b>화면</b></p><div class="wpick">${[['light','밝게'],['dark','어둡게'],['auto','기기 따라']].map(([v,n])=>`<button class="${v===th?'on':''}" data-sth="${v}">${n}</button>`).join('')}</div>
 <p class="wsoft"><b>내 AI 연결</b> — 키는 이 기기 안에만 저장됩니다.</p><div class="wpick">${['claude','gemini','chatgpt'].map(id=>`<button data-wconn="${id}">${WAPI[id].n}${wapiKey(id)?' ✓':''}</button>`).join('')}</div>
 <p class="wsoft"><b>내 자료 보관</b> — 설교 노트·원고·평가·계획표·예화·기록을 파일 하나로 내보내고, 다른 기기에서 가져옵니다. (AI 키는 넣지 않습니다)</p>
 <div class="bar"><button class="pill" data-sexport>내보내기 (백업 파일)</button><button class="ghost" data-simport>가져오기</button></div>
 <p class="wsoft"><b>성경·찬송가 구입</b></p><div class="bar"><button class="ghost" data-sshop="bible">성경 구입</button><button class="ghost" data-sshop="hymn">찬송가 구입</button></div>
 <p class="wsoft"><b>도움말</b></p><div class="bar"><button class="ghost" data-sintro>처음 안내 다시 보기</button>${own?'<span class="chip soft">목사님 ✓</span>':'<button class="ghost" data-wowner>목사님 코드</button>'}</div>
 <p class="wsoft">쓰신 자료는 이 기기·이 브라우저 안에만 있습니다. 다른 기기에서 쓰려면 내보내기·가져오기를 쓰세요. <a href="../" target="_blank" rel="noopener">주찬양 플레이어 열기</a></p></div>
 <div class="bar"><button class="ghost" data-sheetclose>닫기</button></div>`)}
const BKEY=k=>/^(wor|sIllus|sPlan|sSeries|sPace|sSer|bpos|theme$|sPul|sAud|sLen)/.test(k)&&!/^wapiK_/.test(k);
function exportData(){const data={};let n=0;try{for(let i=0;i<SPS.length;i++){const k=SPS.key(i);if(BKEY(k)){data[k]=SPS.getItem(k);n++}}}catch(e){}
 const j={app:'설교 동역자',v:1,at:new Date().toISOString(),n,data};download(new Blob([JSON.stringify(j)],{type:'application/json'}),`설교동역자-백업-${isoOf(new Date())}.json`);LS.set('sBackupAt',isoOf(new Date()));toast(`${n}개 항목을 내보냈습니다`)}
async function importData(f){let j=null;try{j=JSON.parse(await f.text())}catch(e){}if(!j||j.app!=='설교 동역자'||!j.data){toast('설교 동역자 백업 파일이 아닙니다');return}
 const ks=Object.keys(j.data).filter(BKEY);if(!(await askYes(`${j.at?j.at.slice(0,10)+'에 만든 ':''}백업에서 ${ks.length}개 항목을 가져올까요? 같은 날짜의 자료는 백업 파일의 것으로 바뀝니다.`,'가져오기','그만두기')))return;
 for(const k of ks)try{SPS.setItem(k,j.data[k])}catch(e){}toast('가져왔습니다');themeApply();render()}
const INTRO2=[['설교 동역자','이 앱은 설교를 대신 써 주지 않습니다. 본문을 깊이 보고, 뼈대를 세우고, 원고를 다듬는 일을 곁에서 돕는 <b>동역자</b>입니다.'],
 ['다섯 걸음','<b>1</b> 본문과 설교 설계(방법론·구조)를 고르면 AI가 개요와 자료 후보를 만듭니다.<br><b>2</b> 그것을 바탕으로 원고를 직접 씁니다.<br><b>3</b> AI가 원고를 평가하고 평점을 줍니다.<br><b>4</b> 찬송을 고르고 순서지를 만듭니다.<br><b>5</b> 설교 후 기록을 남깁니다.'],
 ['내 AI 연결','Claude·Gemini·ChatGPT 중 하나의 키를 한 번 넣으면 버튼 한 번으로 실행됩니다. AI가 처음이면 Gemini가 시작하기 쉽습니다(무료, 카드 필요 없음). 연결하지 않아도 「질문만 복사」로 쓸 수 있습니다.'],
 ['자료는 이 기기에','쓰신 것은 모두 이 기기 안에 저장됩니다. 기기를 바꾸거나 함께 쓰려면 <b>설정 → 내보내기</b>로 백업 파일을 만들어 두세요.']];
function introSheet(i=0){const [h,b]=INTRO2[i],last=i===INTRO2.length-1;
 sheet(`<div class="intro"><p class="step">${i+1} / ${INTRO2.length}</p><h3>${h}</h3><p style="line-height:1.7">${b}</p><div class="bar">${last?'<button class="pill" data-sintrodone>시작하기</button>':`<button class="pill" data-sintro="${i+1}">다음</button><button class="ghost" data-sintrodone>건너뛰기</button>`}${last?'<button class="ghost" data-sconn1>AI 연결하기</button>':''}</div></div>`)}

// ---------- 누르기 ----------
// 기록·계획표에서 날짜를 누르면 준비 화면으로 (core 의 data-wk52go 보다 먼저)
document.addEventListener('click',e=>{const b=e.target.closest('[data-wk52go]');if(b&&tab!=='prep'){tab='prep';LS.set('sTab','prep');setTimeout(()=>scrollTo(0,0),0)}},true);
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-stab]')){goTab(b.dataset.stab);return}
 if(b=e.target.closest('[data-sshop]')){shopSheet(b.dataset.sshop);return}
 if(e.target.closest('[data-sgae]')){window.open(bsUrl(bpos.i,bpos.c),'_blank','noopener');return}
 if(e.target.closest('[data-sernew]')){serSheet('');return}
 if(e.target.closest('[data-seredit]')){serSheet(LS.get('sSerOpen',''));return}
 if(b=e.target.closest('[data-sersvc]')){document.querySelectorAll('[data-sersvc]').forEach(x=>x.classList.toggle('on',x===b));return}
 if(b=e.target.closest('[data-sersave]')){const id=b.dataset.sersave||('s'+Date.now().toString(36)),L=SER(),old=L.find(x=>x.id===id)||{items:[]},v=(document.querySelector('[data-sersvc].on')||{}).dataset;
  const S={id,name:($('#serN').value||'').trim(),svc:(v&&v.sersvc)||'sun',start:$('#serD').value||isoOf(worDate()),n:Math.max(2,Math.min(52,+$('#serC').value||6)),scope:($('#serS').value||'').trim(),goal:($('#serG').value||'').trim(),items:old.items||[]};
  if(!S.name){toast('시리즈 이름을 써 주세요');return}const i=L.findIndex(x=>x.id===id);if(i>=0)L[i]=S;else L.unshift(S);serSave(L);LS.set('sSerOpen',id);$('#sheet').classList.remove('open');toast('저장했습니다');goTab('plan');return}
 if(b=e.target.closest('[data-sseropen]')){const id=b.dataset.sseropen;LS.set('sSerOpen',tab==='plan'&&LS.get('sSerOpen','')===id?'':id);goTab('plan');return}
 if(e.target.closest('[data-serdel]')){const id=LS.get('sSerOpen','');if(!(await askYes('이 시리즈 계획을 삭제할까요? (계획표에 이미 넣은 제목·본문은 남습니다)')))return;serSave(SER().filter(x=>x.id!==id));LS.set('sSerOpen','');render();return}
 if(e.target.closest('[data-serprint]')){const S=SER().find(x=>x.id===LS.get('sSerOpen',''));if(S)openPrint(serPrintHtml(S));return}
 if(e.target.closest('[data-sercopy]')){const S=SER().find(x=>x.id===LS.get('sSerOpen',''));if(S)worCopy(serPrompt(S));return}
 if(e.target.closest('[data-serparse]')){const id=LS.get('sSerOpen',''),L=SER(),S=L.find(x=>x.id===id),r=serParse(($('[data-serpaste]')||{}).value);if(!S)return;if(!r.filter(Boolean).length){toast('「1편 | 본문 | 제목 | 핵심」 줄을 찾지 못했습니다');return}r.forEach((x,i)=>{if(x&&i<S.n)S.items[i]=x});serSave(L);render();toast('표에 넣었습니다');return}
 if(b=e.target.closest('[data-serai]')){const id=LS.get('sSerOpen',''),L=SER(),S=L.find(x=>x.id===id);if(!S)return;const q=serPrompt(S),ai=worAI();
  if(!worConnected(ai)){await worCopy(q);toast('질문을 복사했습니다. 내 AI에 붙여 넣고 답을 「AI 답 붙여 넣기」에 넣으세요');return}
  const old=b.innerHTML;b.disabled=true;b.textContent='계획하는 중… (30초~1분)';
  try{const t=await worRunAI(ai,q),r=serParse(t);if(!r.filter(Boolean).length){b.disabled=false;b.innerHTML=old;const ta=$('[data-serpaste]');if(ta){ta.value=t;ta.closest('details').open=true}toast('답의 형식이 달라 붙여 넣기 칸에 두었습니다');return}r.forEach((x,i)=>{if(x&&i<S.n)S.items[i]=x});serSave(L);toast('시리즈 계획을 받았습니다')}catch(x){toast(x.message);b.disabled=false;b.innerHTML=old;return}
  render();return}
 if(e.target.closest('[data-serapply]')){const S=SER().find(x=>x.id===LS.get('sSerOpen',''));if(!S)return;let n=0;
  for(let i=0;i<S.n;i++){const it=S.items[i]||{},k=serKey(S,i);if(it.t){LS.set('worPlanT_'+k,it.t);n++}if(it.ref)LS.set('worTxt_'+k,it.ref)}
  LS.set('worSvc',S.svc);toast(n?`${n}편을 계획표에 넣었습니다`:'넣을 제목이 없습니다');render();return}

 if(b=e.target.closest('[data-saud]')){const kk=wKey(worDate()),a=audIds(kk),id=b.dataset.saud;LS.set('worAud_'+kk,a.includes(id)?a.filter(x=>x!==id):[...a,id]);audOpenNow=1;render();return}
 if(e.target.closest('[data-sset]')){setSheet();return}
 if(b=e.target.closest('[data-sth]')){LS.set('theme',b.dataset.sth);themeApply();setSheet();return}
 if(e.target.closest('[data-sexport]')){exportData();return}
 if(e.target.closest('[data-simport]')){$('#sImport').click();return}
 if(b=e.target.closest('[data-sintro]')){introSheet(+b.dataset.sintro||0);return}
 if(e.target.closest('[data-sintrodone]')){LS.set('sIntro',1);$('#sheet').classList.remove('open');return}
 if(e.target.closest('[data-sconn1]')){LS.set('sIntro',1);worConnSheet('gemini');return}
 if(b=e.target.closest('[data-bref]')){bShow(b.dataset.bref,b.dataset.btitle);return}
 if(b=e.target.closest('[data-bread]')){const [i,c]=b.dataset.bread.split('|').map(Number);bpos={i,c};LS.set('bpos',bpos);$('#sheet').classList.remove('open');goTab('bible');return}
 if(b=e.target.closest('[data-rclplay]')){const [a,n]=b.dataset.rclplay.split('|');songSheet(a,n);return}
 // 성경
 if(e.target.closest('[data-sbgo]')){const q=($('#sbQ')||{}).value||'';if(await bibleFind(q))bibleTabLoad();else toast('찾지 못했습니다. 예: 요 3:16');return}
 if(b=e.target.closest('[data-sbstep]')){const X=await bIndex();if(!X)return;let {i,c}=bpos;c+=+b.dataset.sbstep;if(c<1){i=Math.max(0,i-1);c=X.books[i][2]}else if(c>X.books[i][2]){i=Math.min(65,i+1);c=1}bpos={i,c};LS.set('bpos',bpos);bibleTabLoad();scrollTo(0,0);return}
 // 원고
 if(b=e.target.closest('[data-sprint]')){if(!msData().ms.trim()){toast('먼저 2단계에 원고를 쓰세요');return}openPrint(msPrintHtml(b.dataset.sprint==='big'));toast('인쇄 창에서 「PDF로 저장」을 고르면 PDF가 됩니다');return}
 if(e.target.closest('[data-sword]')){const M=msData();if(!M.ms.trim()){toast('먼저 2단계에 원고를 쓰세요');return}download(msDocx(),`${safeName(M.title)} ${isoOf(M.d)}.docx`);toast('워드 파일을 만들었습니다');return}
 if(e.target.closest('[data-spulpit]')){pulOpen();return}
 if(e.target.closest('[data-pulx]')){const y=scrollY;pulClose();if(tab==='prep'){render();scrollTo(0,y)}return}
 if(e.target.closest('[data-pulmode]')){LS.set('sPulMode',LS.get('sPulMode','ms')==='ol'?'ms':'ol');pulRedraw();return}
 if(b=e.target.closest('[data-pulfs]')){const dv=pulDev();LS.set('sPulFs_'+dv,Math.max(16,Math.min(80,+LS.get('sPulFs_'+dv,PDEV[dv][1])+(+b.dataset.pulfs))));pulRedraw();return}
 if(e.target.closest('[data-spaceclr]')){if(!(await askYes('속도 기록을 모두 지울까요? 되돌릴 수 없습니다.')))return;LS.set('sPace',[]);render();return}
 if(b=e.target.closest('[data-pulbase]')){if(b.dataset.pulbase==='mine'&&!paceN()){toast('아직 기록이 없습니다. 강단용 보기에서 시간을 재며 한 번 설교하면 내 속도가 생깁니다');return}LS.set('sPulBase',b.dataset.pulbase);pulRedraw();return}
 if(b=e.target.closest('[data-ttsmark]')){LS.set('sTtsMark',b.dataset.ttsmark);const pb=document.querySelector('#pulpit .pbody');if(pb){pb.classList.remove('mk-bar','mk-bg','mk-both');pb.classList.add('mk-'+b.dataset.ttsmark)}document.querySelectorAll('[data-ttsmark]').forEach(x=>x.classList.toggle('on',x===b));return}
 if(e.target.closest('[data-pultts]')){TTS.on?ttsStop():ttsStart();return}
 if(b=e.target.closest('[data-ttsrate]')){LS.set('sTtsRate',Math.max(0.5,Math.min(2,+(+LS.get('sTtsRate',1)+(+b.dataset.ttsrate)).toFixed(1))));const x=$('#ttsr');if(x)x.textContent='×'+(+LS.get('sTtsRate',1)).toFixed(1);if(TTS.on){const i=TTS.i;speechSynthesis.cancel();TTS.on=1;TTS.i=i;setTimeout(ttsNext,50)}return}
 if(e.target.closest('[data-pulauto]')){LS.set('sPulAuto',LS.get('sPulAuto',1)?0:1);pulRedraw();return}
 if(b=e.target.closest('[data-pulspd]')){LS.set('sPulSpd',Math.max(0.3,Math.min(3,+(+LS.get('sPulSpd',1)+(+b.dataset.pulspd)).toFixed(1))));const x=$('#pspd');if(x)x.textContent='×'+(+LS.get('sPulSpd',1)).toFixed(1);return}
 if(e.target.closest('[data-pulhide]')){$('#pulpit').classList.add('pulhide');return}
 if(e.target.closest('[data-pulshow]')){$('#pulpit').classList.remove('pulhide');return}
 if(e.target.closest('[data-pulset]')){LS.set('sPulSet',LS.get('sPulSet',0)?0:1);pulRedraw();return}
 if(b=e.target.closest('[data-pulbg]')){LS.set('sPulBg',b.dataset.pulbg);pulRedraw();return}
 if(b=e.target.closest('[data-pulfont]')){LS.set('sPulFont',b.dataset.pulfont);pulRedraw();return}
 if(e.target.closest('[data-pulbold]')){LS.set('sPulBold',LS.get('sPulBold',0)?0:1);pulRedraw();return}
 if(b=e.target.closest('[data-pullh]')){const dv=pulDev();LS.set('sPulLh',Math.max(1.2,Math.min(2.4,+(+LS.get('sPulLh',PDEV[dv][4])+(+b.dataset.pullh)).toFixed(2))));pulRedraw();return}
 if(b=e.target.closest('[data-puldev]')){LS.set('sPulDev',b.dataset.puldev);LS.set('sPulLh',PDEV[b.dataset.puldev][4]);pulRedraw();return}
 if(b=e.target.closest('[data-slen]')){LS.set('worLen_'+wKey(worDate()),+b.dataset.slen);render();return}
 if(b=e.target.closest('[data-slenp]')){LS.set('worLen_'+wKey(worDate()),Math.max(3,Math.round(+b.dataset.slenp*CPP/myCPM())));render();return}
 if(e.target.closest('[data-pulrun]')){if(PUL.run){PUL.acc+=Date.now()-PUL.t0;PUL.run=0}else{PUL.t0=Date.now();PUL.run=1}pulTick();return}
 if(e.target.closest('[data-pulreset]')){PUL.acc=0;PUL.run=0;pulTick();const bb=document.querySelector('#pulpit .pbody');if(bb)bb.scrollTop=0;return}
 // 찬송
 if(b=e.target.closest('[data-shymn]')){const q=hymnPrompt(),id=worAI(),k=wKey(worDate());
  if(!worConnected(id)){await worCopy(q);toast('질문을 복사했습니다. 내 AI에 붙여 넣으세요 (설정에서 AI를 연결하면 바로 실행됩니다)');return}
  const old=b.innerHTML;b.disabled=true;b.textContent='고르는 중… (30초쯤)';
  try{const t0=await worRunAI(id,q),ls=t0.split('\n').filter(l=>/\d{1,3}\s*장/.test(l)),t=ls.length?ls.join('\n'):t0;LS.set('worHymn_'+k,t.trim());toast('찬송 추천을 받았습니다')}catch(x){toast(x.message);b.disabled=false;b.innerHTML=old;return}
  render();const h=document.getElementById('ws4');if(h)h.scrollIntoView({block:'start'});return}
 if(b=e.target.closest('[data-splay]')){const [a,n]=b.dataset.splay.split('|');sauPlay(a,n);return}
 if(b=e.target.closest('[data-sscore]')){const [a,n]=b.dataset.sscore.split('|');$('#sheet').classList.remove('open');svOpen(a,n,'sc');return}
 if(b=e.target.closest('[data-svopen]')){const [a,n,tb]=b.dataset.svopen.split('|');$('#sheet').classList.remove('open');svOpen(a,n,tb);return}
 if(e.target.closest('[data-svx]')){svClose();return}
 if(SV.on&&(b=e.target.closest('#songv #lyrIn p[data-li]'))&&SV.T.lyt){const x=SV.T.lyt[+b.dataset.li];if(x!=null){SAU.currentTime=Math.max(0,x-0.05);SV.li=-2;if(SAU.paused)SAU.play().catch(()=>{});svTick()}return}
 if(b=e.target.closest('[data-svtab]')){SV.tab=b.dataset.svtab;svDraw();svTick();return}
 if(e.target.closest('[data-svplay]')){SAU.paused?SAU.play().catch(()=>toast('재생하지 못했습니다')):SAU.pause();svTick();return}
 if(b=e.target.closest('[data-sownadd]')){const s=worState(),v=b.dataset.sownadd;let it=s.items.find(x=>/찬양/.test(x.t)&&!String(x.v||'').trim())||s.items.find(x=>/찬송/.test(x.t)&&!String(x.v||'').trim());if(!it){toast('비어 있는 찬양·찬송 칸이 없습니다');return}it.v=v;worSave(s);render();toast('「'+it.t+'」 칸에 넣었습니다');const h=document.getElementById('ws4');if(h)h.scrollIntoView({block:'start'});return}
 if(e.target.closest('[data-shymndel]')){LS.set('worHymn_'+wKey(worDate()),'');render();return}
 if(e.target.closest('[data-shymnfill]')){const l=hymnParse(LS.get('worHymn_'+wKey(worDate()),''));if(!l.length){toast('장 번호를 찾지 못했습니다');return}
  const s=worState();let j=0;for(const it of s.items)if(/찬송/.test(it.t)&&j<l.length&&!String(it.v||'').trim())it.v=l[j++];
  if(!j){toast('비어 있는 찬송 칸이 없습니다');return}worSave(s);render();toast(`찬송 ${j}곡을 넣었습니다`);const h=document.getElementById('ws4');if(h)h.scrollIntoView({block:'start'});return}
 // 계획표
 if(b=e.target.closest('[data-splsvc]')){LS.set('worSvc',b.dataset.splsvc);render();return}
 if(b=e.target.closest('[data-splan]')){LS.set('sPlanN',+b.dataset.splan);render();return}
 if(e.target.closest('[data-splprint]')){openPrint(planPrintHtml());return}
 if(b=e.target.closest('[data-splgo]')){const [y,m,dd]=b.dataset.splgo.split('-').map(Number);LS.set('worDate',new Date(y,m-1,dd,12).toISOString());goTab('prep');return}
 // 예화
 if(e.target.closest('[data-silladd]')){illSheet('');return}
 if(b=e.target.closest('[data-silledit]')){illSheet(b.dataset.silledit);return}
 if(b=e.target.closest('[data-sillsave]')){const id=b.dataset.sillsave||('i'+Date.now().toString(36)),L=ILL(),x={id,t:($('#silT').value||'').trim(),x:($('#silX').value||'').trim(),tags:($('#silG').value||'').trim(),src:($('#silS').value||'').trim(),ok:$('#silO').checked,at:isoOf(new Date())};
  if(!x.t&&!x.x){toast('제목이나 내용을 써 주세요');return}const i=L.findIndex(y=>y.id===id);if(i>=0)L[i]=x;else L.unshift(x);illSave(L);$('#sheet').classList.remove('open');toast('저장했습니다');render();return}
 if(b=e.target.closest('[data-silldel]')){if(!(await askYes('이 예화를 삭제할까요? 되돌릴 수 없습니다.')))return;illSave(ILL().filter(x=>x.id!==b.dataset.silldel));render();return}
 if(b=e.target.closest('[data-sillcopy]')){const x=ILL().find(y=>y.id===b.dataset.sillcopy);if(x)worCopy(`${x.t}\n${x.x}${x.src?'\n(출처: '+x.src+')':''}`);return}
 if(b=e.target.closest('[data-silltag]')){const t=b.dataset.silltag;LS.set('sIllQ',String(LS.get('sIllQ','')).toLowerCase()===t.toLowerCase()?'':t);render();return}
 if(e.target.closest('[data-sillfrom]')){const d=worDate(),xs=String(wnMine(d).x1||'').split('\n').map(x=>x.trim().replace(/^[-*·•\d.)\s]+/,'')).filter(x=>x.length>4);if(!xs.length){toast('지금 설교 노트에 예화가 없습니다');return}
  const L=ILL(),I=wSvcInfo(d);let n=0;for(const t of xs){if(L.some(y=>y.x===t))continue;L.unshift({id:'i'+Date.now().toString(36)+n,t:t.slice(0,30).replace(/[:：].*$/,''),x:t,tags:(I.tie||I.kind||'').replace(/\s/g,''),src:(t.match(/출처[:：]?\s*([^)\n]+)/)||[])[1]||'',ok:false,at:isoOf(new Date())});n++}
  illSave(L);toast(n?`예화 ${n}개를 담았습니다 (확인 필요 표시)`:'이미 담겨 있습니다');render();return}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset&&t.dataset.spost){const k=wKey(worDate()),p=postOf(k);p[t.dataset.spost]=t.value;p.at=new Date().toLocaleString('ko-KR');LS.set('worPost_'+k,p);return}
 if(t.dataset&&t.dataset.saudx!==undefined){LS.set('worAudX_'+wKey(worDate()),t.value);return}
 if(t.dataset&&t.dataset.seri!==undefined){const L=SER(),S=L.find(x=>x.id===LS.get('sSerOpen',''));if(!S)return;const i=+t.dataset.seri;S.items[i]=Object.assign({},S.items[i]||{},{[t.dataset.serf]:t.value});serSave(L);return}
 if(t.dataset&&t.dataset.splant!==undefined){LS.set('worPlanT_'+t.dataset.splant,t.value.trim());return}
 if(t.matches&&t.matches('[data-sillq]')){LS.set('sIllQ',t.value);const f=t.value.trim().toLowerCase(),l=document.getElementById('sillist');if(l)l.innerHTML=illList(ILL().filter(x=>!f||[x.t,x.x,x.tags,x.src].join(' ').toLowerCase().includes(f)));return}});
document.addEventListener('input',e=>{if(e.target.id==='svpos'){SV.seek=1;const d=SAU.duration||(SV.T&&SV.T.dur)||0;const c=$('#svcur');if(c)c.textContent=fmtT(e.target.value/1000*d)}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='svpos'){const d=SAU.duration||(SV.T&&SV.T.dur)||0;if(d)SAU.currentTime=t.value/1000*d;SV.seek=0;return}
 if(t.matches('[data-ttsvoice]')){LS.set('sTtsVoice',t.value);return}
 if(t.matches('[data-slenx]')){const v=Math.max(0,Math.min(120,+t.value||0));LS.set('worLen_'+wKey(worDate()),v);render();return}
 if(t.matches('[data-sbb]')){bpos={i:+t.value,c:1};LS.set('bpos',bpos);bibleTabLoad();return}
 if(t.matches('[data-sbc]')){bpos={i:bpos.i,c:+t.value};LS.set('bpos',bpos);bibleTabLoad();return}
 if(t.id==='sImport'){const f=t.files&&t.files[0];t.value='';if(f)importData(f);return}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SV.on){svClose();return}if(e.key==='Enter'&&e.target.id==='sbQ'){e.preventDefault();const b=document.querySelector('[data-sbgo]');if(b)b.click()}if(e.key==='Escape'&&PUL.on)pulClose()});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-close]'))$('#sheet').classList.remove('open')});

// ---------- 시작 ----------
(async()=>{try{const c=await (await fetch('../catalog.json',{cache:'no-store'})).json();if(c&&c.albums)CAT.albums=c.albums}catch(e){}
 await loadRcl(true);await loadWk(true);if(LS.get('owner',0))await loadSermons(true);
 render();if(!LS.get('sIntro',0))setTimeout(()=>{if(!$('#sheet').classList.contains('open'))introSheet(0)},500)})();
