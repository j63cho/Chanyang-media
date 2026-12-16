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
function goTab(t){tab=t;LS.set('sTab',t);render();scrollTo(0,0)}

// ---------- 1~3단계(core) + 원고 내보내기·강단용 보기 + 4 찬송·순서지 + 5 설교 후 기록 ----------
function prepHtml(){let h=worShell();const d=worDate(),k=wKey(d);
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
장 번호나 제목이 확실하지 않으면 그 줄 끝에 「확인 필요」라고 쓰세요. 한국어로.`}
function hymnParse(t){const out=[];for(const ln of String(t||'').split('\n')){const m=ln.match(/(\d{1,3})\s*장\s*[「『"“]?([^」』"”—\-\n]+?)[」』"”]?\s*(?:—|-|$)/);if(m&&+m[1]>=1&&+m[1]<=645)out.push(`${+m[1]}장 ${m[2].trim()}`)}return out}
function step4Html(d){const k=wKey(d),s=worState(),hy=String(LS.get('worHymn_'+k,'')||'');
 const rows=s.items.map((it,i)=>`<div class="sord"><input data-wi="${i}" data-wk="t" value="${esc(it.t)}" aria-label="순서"><input data-wi="${i}" data-wk="v" value="${esc(it.v||'')}" placeholder="${/찬송/.test(it.t)?'예: 9장 하늘에 가득 찬 영광의 하나님':''}" aria-label="내용"><button class="ghost" data-wdel="${i}" aria-label="빼기">✕</button></div>`).join('');
 return `<div data-ws="4"><h2 class="wh w3h" id="ws4"><b>4</b>찬송 고르기와 예배 순서지</h2>
 <div class="rcl wcard"><p class="wsoft"><b>찬송 추천</b> — 본문과 제목에 맞는 새찬송가를 연결한 AI가 골라 줍니다. 장 번호는 찬송가에서 꼭 확인하세요.</p>
 <div class="bar"><button class="pill" data-shymn>찬송 추천 받기</button>${hy?'<button class="ghost" data-shymnfill>순서지 찬송 칸에 넣기</button><button class="ghost" data-shymndel>추천 지우기</button>':''}</div>
 ${hy?`<div class="wnote shy">${esc(hy).replace(/\n/g,'<br>')}</div>`:''}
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
const audList=(k)=>{k=k||wKey(worDate());const a=(LS.get('worAud_'+k,[])||[]).map(id=>WAUD.find(x=>x[0]===id)).filter(Boolean).map(x=>x[1]),x=String(LS.get('worAudX_'+k,'')||'').trim();if(x)a.push(x);return a};
function audRow(){const k=wKey(worDate()),cur=LS.get('worAud_'+k,[])||[],L=audList(k);
 return `<details class="wrow"${LS.get('sAudOpen',0)?' open':''}><summary><span class="wrl">대상</span><span class="wrv${L.length?'':' none'}">${L.length?esc(L.join(' · ')):'정하지 않음'}</span></summary><div class="wopts"><p class="wogrp">여러 개 고를 수 있습니다</p>${WAUD.map(f=>`<button class="wopt${cur.includes(f[0])?' on':''}" data-saud="${f[0]}"><b>${esc(f[1])}</b><small>${esc(f[2])}</small></button>`).join('')}
 <label class="saudx">직접 쓰기<input data-saudx value="${esc(LS.get('worAudX_'+k,'')||'')}" placeholder="예: 장례 유가족, 군인, 병원 환우"></label></div></details>`}
function audAsk(){const k=wKey(worDate()),ids=LS.get('worAud_'+k,[])||[],L=audList(k);if(!L.length)return '';const g=ids.map(id=>(WAUD.find(x=>x[0]===id)||[])[3]).filter(Boolean);
 return `- 설교 대상: ${L.join(', ')} — 낱말 수준, 예화 종류, 적용을 이 대상에 맞추기${g.length?' ('+g.join('; ')+')':''}\n`}
const audLine=()=>{const L=audList();return L.length?'설교 대상: '+L.join(', ')+'\n':''};
const audCrit=()=>audList().length?' / 대상에 맞는가(낱말·예화·적용이 '+audList().join(', ')+'에게 닿는가)':'';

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
function pulTarget(){const I=wSvcInfo(worDate());const m=String(I.len||'').match(/(\d+)\s*~\s*(\d+)/);return +LS.get('worMin_'+wKey(worDate()),0)||(m?+m[2]:30)}
function pulHtml(){const M=msData(),mode=LS.get('sPulMode','ms'),fs=+LS.get('sPulFs',30);
 const body=mode==='ol'?(M.outline.length?`<ol>${M.outline.map(x=>`<li>${esc(x.replace(/^\d+\s*[.)]\s*/,''))}</li>`).join('')}</ol>`:'<p>(개요가 없습니다)</p>'):(paras(M.ms).map(x=>`<p>${esc(x)}</p>`).join('')||'<p>(원고가 비어 있습니다. 2단계에서 원고를 쓰세요)</p>');
 return `<div class="pbar"><button data-pulx>닫기</button><button data-pulmode>${mode==='ol'?'원고 보기':'개요만'}</button><button data-pulfs="-3">가-</button><button data-pulfs="3">가+</button><span class="ptime" id="ptime">0:00</span><button data-pulrun id="prun">▶</button><button data-pulreset>↺</button></div>
 <div class="pbody" style="font-size:${fs}px"><h1>${esc(M.title)}</h1><p class="pm">${esc(M.text)} · 목표 ${pulTarget()}분</p>${body}</div>`}
function pulTick(){const el=$('#ptime');if(!el)return;const s=Math.floor((PUL.acc+(PUL.run?Date.now()-PUL.t0:0))/1000),T=pulTarget()*60;
 el.textContent=`${Math.floor(s/60)}:${P2(s%60)} / ${pulTarget()}:00`;el.className='ptime'+(s>T?' over':s>T-120?' near':'');const r=$('#prun');if(r)r.textContent=PUL.run?'⏸':'▶'}
async function pulOpen(){const p=$('#pulpit');p.innerHTML=pulHtml();p.hidden=false;document.body.classList.add('pulon');PUL.on=1;pulTick();clearInterval(PUL.iv);PUL.iv=setInterval(pulTick,500);
 try{PUL.wl=await navigator.wakeLock.request('screen')}catch(e){}}
function pulClose(){const p=$('#pulpit');p.hidden=true;p.innerHTML='';document.body.classList.remove('pulon');PUL.on=0;clearInterval(PUL.iv);try{PUL.wl&&PUL.wl.release()}catch(e){}PUL.wl=null}
function pulRedraw(){const p=$('#pulpit'),y=(p.querySelector('.pbody')||{}).scrollTop||0;p.innerHTML=pulHtml();const b=p.querySelector('.pbody');if(b)b.scrollTop=y;pulTick()}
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
 <div class="bar bnavbar"><button class="ghost" data-sbstep="-1">◀ 앞 장</button><button class="ghost" data-sbstep="1">다음 장 ▶</button></div></section>`}
async function bibleFind(q){const X=await bIndex();if(!X)return false;q=String(q).trim().replace(/[.,]/g,' ');const m=q.match(/^(.+?)\s*(\d+)\s*(?:장|편)?\s*(?:[:：]\s*(\d+))?\s*(?:절)?\s*$/)||q.match(/^(\D+)$/);if(!m)return false;
 const nm=m[1].replace(/\s/g,''),full=BABR[nm]||nm;let i=X.books.findIndex(b=>b[0]===full||b[1]===nm);if(i<0){const c=X.books.map((b,k)=>b[0].startsWith(full)?k:-1).filter(k=>k>=0);if(c.length===1)i=c[0]}
 if(i<0)return false;const c=Math.max(1,Math.min(X.books[i][2],+(m[2]||1)));bpos={i,c};LS.set('bpos',bpos);if(m[3])window._shl={i,c,v:+m[3]};return true}

// ---------- 계획표 ----------
function planDates(){const v=wSvc(),n=+LS.get('sPlanN',13),base=new Date();let d=new Date(base.getFullYear(),base.getMonth(),base.getDate(),12);const out=[];
 if(v==='sun')d=worSunday(d);else if(v==='wed'||v==='fri'){const wd=v==='wed'?3:5;d.setDate(d.getDate()+((wd-d.getDay()+7)%7))}
 const step=v==='dawn'?1:7;for(let i=0;i<n;i++){out.push(new Date(d));d.setDate(d.getDate()+step)}return out}
function planRow(d){const k=wKey(d),I=wSvcInfo(d),rk=rclKey(d)||{key:'',name:''},[,cc]=litColor(rk.key),E=sermOf(d),ms=String(LS.get('worMs_'+k,'')||'').trim(),ev=worEvalParse(LS.get('worEval_'+k,'')),p=postOf(k),t=LS.get('worPlanT_'+k,'')||(E&&E.title)||'';
 const badge=(on,txt)=>`<span class="pbadge${on?' on':''}">${txt}</span>`;
 return `<div class="plrow" style="--lc:${cc}"><button class="pldate" data-splgo="${isoOf(d)}"><b>${dLabel(d)}</b><small>${esc(I.v==='sun'?rk.name:I.head||I.kind)}</small></button>
 <div class="plmain"><input data-splant="${k}" value="${esc(t)}" placeholder="설교 제목 (미정)"><small>${esc(I.txt||'본문 미정')}${audList(k).length?' · 대상 '+esc(audList(k).join(', ')):''}</small>
 <div>${badge(!!(E&&(E.outline||E.title)),'개요')}${badge(!!ms,'원고')}${badge(!!ev.score,ev.score?'평점 '+ev.score:'평가')}${badge(!!(p.resp||p.place),'기록')}</div></div></div>`}
function planHtml(){const v=wSvc(),n=+LS.get('sPlanN',13);
 return `<section class="wor splan"><h2 class="wh">설교 계획표</h2><div class="rcl wcard">
 <div class="wpick wsvc">${WSVC.filter(x=>x[0]!=='sp').map(([id,nm])=>`<button class="${id===v?'on':''}" data-splsvc="${id}">${nm}</button>`).join('')}</div>
 <p class="wsoft">${v==='sun'?'교회력 본문이 자동으로 나옵니다.':v==='dawn'?'새벽 기도회 본문 방식은 준비 화면에서 정합니다.':'연속 강해·주제는 준비 화면에서 정합니다.'} 제목을 미리 적어 두면 AI 질문에도 들어갑니다. 날짜를 누르면 그날 준비 화면으로 갑니다. 특별 예배는 준비 화면에서 날짜를 고르세요.</p>
 <div class="wpick">${[[13,'석 달'],[26,'반 년'],[52,'한 해']].map(([x,nm])=>`<button class="${x===n?'on':''}" data-splan="${x}">${nm}</button>`).join('')}<button data-splprint>계획표 인쇄·PDF</button></div></div>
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
 try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i),m=key.match(/^worPost_(.+)$/);if(m){const p=LS.get(key,{});if(p&&(p.resp||p.place||p.fix))posts.push([m[1],p])}}}catch(e){}
 posts.sort((a,b)=>a[0].slice(-10)<b[0].slice(-10)?1:-1);
 return `<section class="wor">${worArcHtml(d)}
 <h2 class="wh">설교 후 기록</h2>${posts.length?posts.map(([k,p])=>{const n=LS.get('worNote_'+k,null)||{};return `<div class="rcl wcard"><button class="wk52row" data-wk52go="${esc(k)}"><small>${esc(p.date||k.slice(-10))}</small> ${esc(n.title||LS.get('worPlanT_'+k,'')||k)}${p.place?' · '+esc(p.place):''}${p.min?' · '+esc(p.min)+'분':''}</button>${p.resp?`<p class="wsoft"><b>반응</b> ${esc(p.resp)}</p>`:''}${p.fix?`<p class="wsoft"><b>고칠 점</b> ${esc(p.fix)}</p>`:''}</div>`}).join(''):'<div class="rcl wcard"><p class="wsoft">아직 없습니다. 설교 준비 화면 5단계에서 남깁니다.</p></div>'}</section>`}

// ---------- 설정·백업·처음 안내 ----------
function setSheet(){const th=LS.get('theme','light'),own=!!LS.get('owner',0);
 sheet(`<h3>설정</h3><div class="wor">
 <p class="wsoft"><b>화면</b></p><div class="wpick">${[['light','밝게'],['dark','어둡게'],['auto','기기 따라']].map(([v,n])=>`<button class="${v===th?'on':''}" data-sth="${v}">${n}</button>`).join('')}</div>
 <p class="wsoft"><b>내 AI 연결</b> — 키는 이 기기 안에만 저장됩니다.</p><div class="wpick">${['claude','chatgpt','gemini'].map(id=>`<button data-wconn="${id}">${WAPI[id].n}${wapiKey(id)?' ✓':''}</button>`).join('')}</div>
 <p class="wsoft"><b>내 자료 보관</b> — 설교 노트·원고·평가·계획표·예화·기록을 파일 하나로 내보내고, 다른 기기에서 가져옵니다. (AI 키는 넣지 않습니다)</p>
 <div class="bar"><button class="pill" data-sexport>내보내기 (백업 파일)</button><button class="ghost" data-simport>가져오기</button></div>
 <p class="wsoft"><b>도움말</b></p><div class="bar"><button class="ghost" data-sintro>처음 안내 다시 보기</button>${own?'<span class="chip soft">목사님 ✓</span>':'<button class="ghost" data-wowner>목사님 코드</button>'}</div>
 <p class="wsoft">주찬양 플레이어와 같은 기기·같은 브라우저에서 쓰면 설교 노트를 함께 씁니다. <a href="../" target="_blank" rel="noopener">주찬양 플레이어 열기</a></p></div>
 <div class="bar"><button class="ghost" data-sheetclose>닫기</button></div>`)}
const BKEY=k=>/^(wor|sIllus|sPlan|bpos|theme$|sPul)/.test(k)&&!/^wapiK_/.test(k);
function exportData(){const data={};let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(BKEY(k)){data[k]=localStorage.getItem(k);n++}}}catch(e){}
 const j={app:'설교 동역자',v:1,at:new Date().toISOString(),n,data};download(new Blob([JSON.stringify(j)],{type:'application/json'}),`설교동역자-백업-${isoOf(new Date())}.json`);LS.set('sBackupAt',isoOf(new Date()));toast(`${n}개 항목을 내보냈습니다`)}
async function importData(f){let j=null;try{j=JSON.parse(await f.text())}catch(e){}if(!j||j.app!=='설교 동역자'||!j.data){toast('설교 동역자 백업 파일이 아닙니다');return}
 const ks=Object.keys(j.data).filter(BKEY);if(!(await askYes(`${j.at?j.at.slice(0,10)+'에 만든 ':''}백업에서 ${ks.length}개 항목을 가져올까요? 같은 날짜의 자료는 백업 파일의 것으로 바뀝니다.`,'가져오기','그만두기')))return;
 for(const k of ks)try{localStorage.setItem(k,j.data[k])}catch(e){}toast('가져왔습니다');themeApply();render()}
const INTRO2=[['설교 동역자','이 앱은 설교를 대신 써 주지 않습니다. 본문을 깊이 보고, 뼈대를 세우고, 원고를 다듬는 일을 곁에서 돕는 <b>동역자</b>입니다.'],
 ['다섯 걸음','<b>1</b> 본문과 설교 설계(방법론·구조)를 고르면 AI가 개요와 자료 후보를 만듭니다.<br><b>2</b> 그것을 바탕으로 원고를 직접 씁니다.<br><b>3</b> AI가 원고를 평가하고 평점을 줍니다.<br><b>4</b> 찬송을 고르고 순서지를 만듭니다.<br><b>5</b> 설교 후 기록을 남깁니다.'],
 ['내 AI 연결','Claude·ChatGPT·Gemini 중 하나의 키를 한 번 넣으면 버튼 한 번으로 실행됩니다. AI가 처음이면 Gemini가 시작하기 쉽습니다(무료 한도). 연결하지 않아도 「질문만 복사」로 쓸 수 있습니다.'],
 ['자료는 이 기기에','쓰신 것은 모두 이 기기 안에 저장됩니다. 기기를 바꾸거나 함께 쓰려면 <b>설정 → 내보내기</b>로 백업 파일을 만들어 두세요.']];
function introSheet(i=0){const [h,b]=INTRO2[i],last=i===INTRO2.length-1;
 sheet(`<div class="intro"><p class="step">${i+1} / ${INTRO2.length}</p><h3>${h}</h3><p style="line-height:1.7">${b}</p><div class="bar">${last?'<button class="pill" data-sintrodone>시작하기</button>':`<button class="pill" data-sintro="${i+1}">다음</button><button class="ghost" data-sintrodone>건너뛰기</button>`}${last?'<button class="ghost" data-sconn1>AI 연결하기</button>':''}</div></div>`)}

// ---------- 누르기 ----------
// 기록·계획표에서 날짜를 누르면 준비 화면으로 (core 의 data-wk52go 보다 먼저)
document.addEventListener('click',e=>{const b=e.target.closest('[data-wk52go]');if(b&&tab!=='prep'){tab='prep';LS.set('sTab','prep');setTimeout(()=>scrollTo(0,0),0)}},true);
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-stab]')){goTab(b.dataset.stab);return}
 if(b=e.target.closest('[data-saud]')){const k='worAud_'+wKey(worDate()),a=LS.get(k,[])||[],id=b.dataset.saud;LS.set(k,a.includes(id)?a.filter(x=>x!==id):[...a,id]);LS.set('sAudOpen',1);render();return}
 if(e.target.closest('[data-sset]')){setSheet();return}
 if(b=e.target.closest('[data-sth]')){LS.set('theme',b.dataset.sth);themeApply();setSheet();return}
 if(e.target.closest('[data-sexport]')){exportData();return}
 if(e.target.closest('[data-simport]')){$('#sImport').click();return}
 if(b=e.target.closest('[data-sintro]')){introSheet(+b.dataset.sintro||0);return}
 if(e.target.closest('[data-sintrodone]')){LS.set('sIntro',1);$('#sheet').classList.remove('open');return}
 if(e.target.closest('[data-sconn1]')){LS.set('sIntro',1);worConnSheet('gemini');return}
 if(b=e.target.closest('[data-bref]')){bShow(b.dataset.bref,b.dataset.btitle);return}
 if(b=e.target.closest('[data-bread]')){const [i,c]=b.dataset.bread.split('|').map(Number);bpos={i,c};LS.set('bpos',bpos);$('#sheet').classList.remove('open');goTab('bible');return}
 if(b=e.target.closest('[data-rclplay]')){window.open('../','_blank');toast('주찬양 플레이어에서 들으세요');return}
 // 성경
 if(e.target.closest('[data-sbgo]')){const q=($('#sbQ')||{}).value||'';if(await bibleFind(q))bibleTabLoad();else toast('찾지 못했습니다. 예: 요 3:16');return}
 if(b=e.target.closest('[data-sbstep]')){const X=await bIndex();if(!X)return;let {i,c}=bpos;c+=+b.dataset.sbstep;if(c<1){i=Math.max(0,i-1);c=X.books[i][2]}else if(c>X.books[i][2]){i=Math.min(65,i+1);c=1}bpos={i,c};LS.set('bpos',bpos);bibleTabLoad();scrollTo(0,0);return}
 // 원고
 if(b=e.target.closest('[data-sprint]')){if(!msData().ms.trim()){toast('먼저 2단계에 원고를 쓰세요');return}openPrint(msPrintHtml(b.dataset.sprint==='big'));toast('인쇄 창에서 「PDF로 저장」을 고르면 PDF가 됩니다');return}
 if(e.target.closest('[data-sword]')){const M=msData();if(!M.ms.trim()){toast('먼저 2단계에 원고를 쓰세요');return}download(msDocx(),`${safeName(M.title)} ${isoOf(M.d)}.docx`);toast('워드 파일을 만들었습니다');return}
 if(e.target.closest('[data-spulpit]')){pulOpen();return}
 if(e.target.closest('[data-pulx]')){pulClose();return}
 if(e.target.closest('[data-pulmode]')){LS.set('sPulMode',LS.get('sPulMode','ms')==='ol'?'ms':'ol');pulRedraw();return}
 if(b=e.target.closest('[data-pulfs]')){LS.set('sPulFs',Math.max(18,Math.min(60,+LS.get('sPulFs',30)+(+b.dataset.pulfs))));pulRedraw();return}
 if(e.target.closest('[data-pulrun]')){if(PUL.run){PUL.acc+=Date.now()-PUL.t0;PUL.run=0}else{PUL.t0=Date.now();PUL.run=1}pulTick();return}
 if(e.target.closest('[data-pulreset]')){PUL.acc=0;PUL.run=0;pulTick();return}
 // 찬송
 if(b=e.target.closest('[data-shymn]')){const q=hymnPrompt(),id=worAI(),k=wKey(worDate());
  if(!worConnected(id)){await worCopy(q);toast('질문을 복사했습니다. 내 AI에 붙여 넣으세요 (설정에서 AI를 연결하면 바로 실행됩니다)');return}
  const old=b.innerHTML;b.disabled=true;b.textContent='고르는 중… (30초쯤)';
  try{const t=await worRunAI(id,q);LS.set('worHymn_'+k,t.trim());toast('찬송 추천을 받았습니다')}catch(x){toast(x.message);b.disabled=false;b.innerHTML=old;return}
  render();const h=document.getElementById('ws4');if(h)h.scrollIntoView({block:'start'});return}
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
 if(t.dataset&&t.dataset.splant!==undefined){LS.set('worPlanT_'+t.dataset.splant,t.value.trim());return}
 if(t.matches&&t.matches('[data-sillq]')){LS.set('sIllQ',t.value);const f=t.value.trim().toLowerCase(),l=document.getElementById('sillist');if(l)l.innerHTML=illList(ILL().filter(x=>!f||[x.t,x.x,x.tags,x.src].join(' ').toLowerCase().includes(f)));return}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.matches('[data-sbb]')){bpos={i:+t.value,c:1};LS.set('bpos',bpos);bibleTabLoad();return}
 if(t.matches('[data-sbc]')){bpos={i:bpos.i,c:+t.value};LS.set('bpos',bpos);bibleTabLoad();return}
 if(t.id==='sImport'){const f=t.files&&t.files[0];t.value='';if(f)importData(f);return}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='sbQ'){e.preventDefault();const b=document.querySelector('[data-sbgo]');if(b)b.click()}if(e.key==='Escape'&&PUL.on)pulClose()});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-close]'))$('#sheet').classList.remove('open')});

// ---------- 시작 ----------
(async()=>{try{const c=await (await fetch('../catalog.json',{cache:'no-store'})).json();if(c&&c.albums)CAT.albums=c.albums}catch(e){}
 await loadRcl(true);await loadWk(true);if(LS.get('owner',0))await loadSermons(true);
 render();if(!LS.get('sIntro',0))setTimeout(()=>{if(!$('#sheet').classList.contains('open'))introSheet(0)},500)})();
