// 자동으로 만든 파일 — sermon/build.py (주찬양 플레이어 app.js 에서 예배·설교 부분)
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const IC={play:'<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
 pause:'<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
 prev:'<path d="M6 5v14"/><path d="M19 5.5 9 12l10 6.5z" fill="currentColor"/>',
 next:'<path d="M18 5v14"/><path d="M5 5.5 15 12 5 18.5z" fill="currentColor"/>',
 shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
 repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
 repeat1:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/><path d="M11 10.5h1.2v4.5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.01"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
 note:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 lyrics:'<path d="M4 5h16M4 10h16M4 15h11M4 20h7"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
 box:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>',
 back:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
 fwd:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',up:'<path d="m18 15-6-6-6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
 download:'<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
 parts:'<path d="M4 20V10M9 20V4M14 20v-8M19 20V7"/>',
 save:'<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><rect x="3" y="17" width="18" height="4" rx="1.5"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.2v.01"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>',
 radio:'<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="m7 8 10-5"/><circle cx="15.5" cy="14" r="2.8"/><path d="M6.5 12h3M6.5 16h3"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
 book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/><path d="M12 6v7M9 8.5h6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" class="i" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]||''}</svg>`;
function easterOf(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),1800)}
function sheet(h){$('#sheetIn').innerHTML=h;$('#sheet').classList.add('open')}
function askYes(msg,yes='예',no='아니요'){return new Promise(res=>{sheet(`<p style="line-height:1.6;margin:.4rem 0 1rem">${esc(msg)}</p><div class="bar"><button class="pill" data-askyes>${esc(yes)}</button><button class="ghost" data-askno>${esc(no)}</button></div>`);
 const done=v=>{document.removeEventListener('click',h,true);$('#sheet').classList.remove('open');res(v)};
 const h=e=>{if(e.target.closest('[data-askyes]')){e.stopPropagation();done(true)}else if(e.target.closest('[data-askno],[data-sheetclose],[data-close]')){e.stopPropagation();done(false)}};document.addEventListener('click',h,true)})}
function askCode(){sheet(`<h3>목사님 코드</h3><label class="wevl">코드를 넣어 주세요<input id="wownin" type="password" autocomplete="off"></label><div class="bar"><button class="pill" data-wownok>확인</button><button class="ghost" data-sheetclose>닫기</button></div>`);setTimeout(()=>{const i=$('#wownin');if(i)i.focus()},50)}
async function ownKey(c){const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(c).trim())))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h===OWNER_H){LS.set('owner',1);return true}return false}
// ---------- 렉셔너리(RCL) A·B·C — 이번 주일 본문 ----------
let RCL=LS.get('rcl',null);
// 52주 절기찬송가 배치표(A·B·C 3년 날짜 확정) — 주일마다 52주 곡·짝 시편·아하
let WK=LS.get('wk52',null);
async function loadWk(isWeb){const urls=isWeb?['../wk52.json']:['https://raw.githubusercontent.com/j63cho/Chanyang-media/main/wk52.json?t='+Date.now(),'wk52.json'];
 for(const u of urls){try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});
  if(r.ok){const j=await r.json();if(j&&j.y&&j.s){WK=j;LS.set('wk52',j);return}}}catch(e){}}}
// 설교 노트(날짜별): Chanyang-media sermons.json — 「교회력 A·B·C 주일 계획표」에서 옮김
let SERM=LS.get('owner',0)?LS.get('sermons',null):null;
async function loadSermons(isWeb){const urls=isWeb?['../sermons.json']:['https://raw.githubusercontent.com/j63cho/Chanyang-media/main/sermons.json?t='+Date.now(),'sermons.json'];
 for(const u of urls){try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});
  if(r.ok){const j=await r.json();if(j&&j.days){SERM=j;LS.set('sermons',j);return}}}catch(e){}}}
async function loadRcl(isWeb){const urls=isWeb?['../rcl.json']:['https://raw.githubusercontent.com/j63cho/Chanyang-media/main/rcl.json?t='+Date.now(),'rcl.json'];
 for(const u of urls){try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});
  if(r.ok){const j=await r.json();if(j&&j.A&&j.B&&j.C){RCL=j;LS.set('rcl',j);return}}}catch(e){}}}
const ORD=['','첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째','열째','열한째','열두째','열셋째','열넷째','열다섯째','열여섯째','열일곱째','열여덟째','열아홉째','스무째','스물한째','스물두째','스물셋째','스물넷째','스물다섯째','스물여섯째','스물일곱째','스물여덟째'];
const RCL_NAME={xmaseve:'성탄 전야',xmas:'성탄절',chr1:'성탄 후 첫째 주일',chr2:'성탄 후 둘째 주일',epiph:'주현절',epi1:'주님의 세례 주일',transf:'산상변모 주일',ash:'재의 수요일',palm:'종려·수난 주일',maundy:'성목요일',goodfri:'성금요일',easter:'부활절',ascen:'주님의 승천일',pent:'성령강림절',trinity:'삼위일체 주일',p29:'그리스도 왕 주일',allsaints:'모든 성도의 날',thanks:'추수감사절'};
function rclDate(y,m,d){return new Date(y,m,d)}
function rclAdv1(y){const x=rclDate(y,10,27);x.setDate(27+(7-x.getDay())%7);return x}
const rclDays=(a,b)=>Math.round((a-b)/864e5);
// 날짜 하나의 렉셔너리 자리: {y:'A'|'B'|'C', key, name}
function rclKey(day){const d=rclDate(day.getFullYear(),day.getMonth(),day.getDate());
 let Y=d.getFullYear();if(d<rclAdv1(Y))Y--;const y='ABC'[((Y-2025)%3+3)%3];
 const A1=rclAdv1(Y),E=easterOf(Y+1),dE=rclDays(d,E),m=d.getMonth(),dd=d.getDate(),sun=d.getDay()===0;
 const nm=(key,name)=>({y,key,name:name||RCL_NAME[key]});
 // 정해진 날
 if(m===11&&dd===24)return nm('xmaseve');if(m===11&&dd===25)return nm('xmas');if(m===0&&dd===6)return nm('epiph');
 if(dE===-46)return nm('ash');if(dE===-3)return nm('maundy');if(dE===-2)return nm('goodfri');if(dE===39)return nm('ascen');
 if(m===10&&dd===1&&!sun)return nm('allsaints');
 if(m===10&&d.getDay()===4&&dd>=22&&dd<=28)return nm('thanks');
 if(!sun)return null;
 const w=rclDays(d,A1)/7;if(w>=0&&w<4)return nm('adv'+(w+1),`대강절 ${ORD[w+1]} 주일`);
 if((m===11&&dd>=26)||(m===0&&dd===1))return nm('chr1');
 if(m===0&&dd>=2&&dd<=5)return nm('chr2');
 const ep=rclDate(Y+1,0,6),b1=rclDate(Y+1,0,6+((7-ep.getDay())%7||7));
 if(dE===-49)return nm('transf');
 if(d>=b1&&dE<-49){const n=rclDays(d,b1)/7+1;return n===1?nm('epi1'):nm('epi'+n,`주현 후 ${ORD[n]} 주일`)}
 if(dE>=-42&&dE<=-14)return nm('lent'+(dE/7+7),`사순절 ${ORD[dE/7+7]} 주일`);
 if(dE===-7)return nm('palm');if(dE===0)return nm('easter');
 if(dE>=7&&dE<=42)return nm('east'+(dE/7+1),`부활절 ${ORD[dE/7+1]} 주일`);
 if(dE===49)return nm('pent');if(dE===56)return nm('trinity');
 if(dE>56){const p=d<rclDate(Y+1,4,29)?3:4+Math.floor(rclDays(d,rclDate(Y+1,4,29))/7);
  return nm('p'+p,p===29?RCL_NAME.p29:`성령강림 후 ${ORD[(dE-49)/7]} 주일`)}
 return null}
// 오늘이 절기 날이면 오늘, 아니면 다가오는 주일
function rclNext(now=new Date()){const d=rclDate(now.getFullYear(),now.getMonth(),now.getDate());
 for(let i=0;i<8;i++){const x=new Date(d);x.setDate(d.getDate()+i);const k=rclKey(x);if(k&&(i===0||x.getDay()===0))return {...k,date:x,today:i===0}}return null}
function rclEntry(k){return k&&RCL&&RCL[k.y]&&RCL[k.y][k.key]}
// 곡과 본문 잇기: 곡의 rcl 표시(예 "B:adv1") 또는 앨범 책(book)·곡 구절(장:절)이 본문 범위와 겹치면
function rclRefs(e){const out=[];for(const s of [e.o,e.p,e.o2,e.p2,e.e,e.g].filter(Boolean))for(const part of s.split(/ 또는 |; /)){const m=part.match(/^([가-힣]+)(?:\([^)]*\))? (\d+)(?::([\d,\s\-a-c()]+))?/);if(m)out.push({b:m[1],c:+m[2],v:m[3]||''})}return out}
// 52주 교회력 찬송가: 해(A·B·C)별 날짜표에서 '그날 이전의 가장 가까운 주일(또는 그 주간 예배)'의 곡 (2026-12-07 목사님 규칙)
const wkP2=n=>String(n).padStart(2,'0');
function wkPick(d){if(!WK||!WK.y||!d)return null;const x=rclDate(d.getFullYear(),d.getMonth(),d.getDate());let Y=x.getFullYear();if(x<rclAdv1(Y))Y--;
 const y='ABC'[((Y-2025)%3+3)%3],T=WK.y[y];if(!T)return null;const b=rclAdv1(T.base),t=new Date(b);t.setDate(b.getDate()+rclDays(x,rclAdv1(Y)));
 const key=t.getFullYear()+'-'+wkP2(t.getMonth()+1)+'-'+wkP2(t.getDate());let last=null;for(const e of T.l){if(e[0]<=key)last=e[0];else break}
 if(!last)return null;return {y,date:last,entries:T.l.filter(e=>e[0]===last),T}}
function wkRefTrack(r){const s=WK&&WK.s&&WK.s[String(r)];if(!s||!s[2])return null;const a=album(s[2]);if(!a)return null;
 const t=String(s[3]).startsWith('wk-')?a.tracks.find(z=>z.id===s[3]):a.tracks.find(z=>String(z.n)===String(s[3]));return t&&(t.src||a.media)?{...t,album:a}:null}
function wkSongs(d){const p=wkPick(d);if(!p)return [];const out=[];for(const e of p.entries)for(const r of e[2]){const t=wkRefTrack(r);if(t&&!out.some(o=>o.id===t.id&&o.album.id===t.album.id))out.push(t)}return out}
function rclSongs(k){const e=rclEntry(k);if(!e)return [];const refs=rclRefs(e),tag=k.y+':'+k.key,out=[];
 for(const a of CAT.albums)for(const t of a.tracks){if(!(t.src||a.media))continue;
  if((t.rcl||[]).includes(tag)||(t.rcl||[]).includes('*:'+k.key)){out.push({...t,album:a});continue}
  if(!a.book||!t.verse)continue;const m=String(t.verse).match(/\((\d+):(\d+)/);if(!m)continue;const c=+m[1],v=+m[2];
  if(refs.some(r=>r.b===a.book&&r.c===c&&(()=>{const nums=(r.v.match(/\d+/g)||[]).map(Number);return !nums.length||(v>=Math.min(...nums)-1&&v<=Math.max(...nums)+1)})()))out.push({...t,album:a})}
 return out.filter((t,i)=>out.findIndex(u=>u.album.id===t.album.id&&String(u.n)===String(t.n))===i)}
function rclHtml(){const k=rclNext();const e=rclEntry(k);if(!e)return '';
 const dt=k.date,ds=`${dt.getMonth()+1}월 ${dt.getDate()}일`,songs=rclSongs(k);
 const row=(l,r)=>r?`<li><small>${l}</small><button class="bref" data-bref="${esc(r)}" data-btitle="${esc(k.name+' · '+l.replace(/ [①②]/,''))}">${esc(r)}</button></li>`:'';
 const two=e.o2?`<li class="rtrack"><small>본문 선택</small><span>이어 읽기 본문과 복음에 맞춘 본문 가운데 하나를 고릅니다.</span></li>${row('구약 ①',e.o)}${row('시편 ①',e.p)}${row('구약 ②',e.o2)}${row('시편 ②',e.p2)}`:`${row(/^사도행전/.test(e.o)?'첫째 본문':'구약',e.o)}${row('시편',e.p)}`;
 return `<div class="rcl"><div class="rclh"><span class="chip">${k.today?'오늘':'이번 주일'} · ${ds}</span><span class="chip soft">${k.y}해</span></div>
 <h3>${esc(k.name)}</h3><ul>${two}${row('서신',e.e)}${row('복음',e.g)}</ul>
 ${songs.length?`<div class="rclsongs"><small>이 본문과 이어지는 곡</small>${songs.slice(0,4).map(t=>`<button class="rsong" data-rclplay="${esc(t.album.id)}|${esc(t.n)}">${svg('play')}${esc(label(t))}</button>`).join('')}</div>`:''}
 <p class="rclsrc">교회력 본문(RCL) · 본문 목록 밴더빌트 신학대학 도서관</p></div>`}
// 주인(목사님) 표시: 링크 ?owner=… 로 한 번 열면 이 기기에 기억. 코드 대신 해시만 둠
const OWNER_H='bcab81cf3616572e6dda3fde078504ae7b3c3f44f1dc54f58eb71c9e72b5dc5a';
async function ownerCheck(){try{const u=new URL(location.href),t=u.searchParams.get('owner');if(!t)return;
 const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(h===OWNER_H){LS.set('owner',1);toast('이 기기를 목사님 기기로 기억했습니다')}u.searchParams.delete('owner');history.replaceState(null,'',u.toString());try{render()}catch(e){}}catch(e){}}
ownerCheck();
const isOwner=()=>!!LS.get('owner',0);
// ---------- 예배·설교 도우미 ----------
// 주일 고르기 → 절기·교회력 본문·이어지는 곡 → 설교 노트 → 「내 AI에게 설교 개요 맡기기」(앱 안에 AI 없음: 질문을 채워 Claude 창을 엶)
function worSunday(d){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+((7-x.getDay())%7));return x}
function worDate(){const s=LS.get('worDate',null);let d=s?new Date(s):worSunday(new Date());if(isNaN(d)||d<new Date(Date.now()-864e5*400))d=worSunday(new Date());return d}
function litColor(key){if(!key)return ['초록','#2e7d32'];if(/^adv|^lent|^ash|^maundy/.test(key))return ['보라','#6a3fa0'];if(/^palm|^goodfri|^pent$/.test(key))return ['빨강','#c62828'];
 if(/^(xmas|xmaseve|chr|epiph|epi1|transf|easter|east|ascen|trinity|p29|allsaints)/.test(key))return ['흰색','#c9a227'];return ['초록','#2e7d32']}
const WOR_ORDER=['예배의 부름','찬송','신앙고백 (사도신경)','기도','성경 봉독','찬양','설교','기도','찬송','봉헌','교회 소식','찬송','축도'];
const worKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
// 예배 종류 (2026-12-15 목사님 결정): 주일·새벽·수요·금요·특별
const WSVC=[['sun','주일'],['dawn','새벽'],['wed','수요'],['fri','금요'],['sp','특별']];
const wSvc=()=>{const v=LS.get('worSvc','sun');return WSVC.some(x=>x[0]===v)?v:'sun'};
const wSvcName=v=>(WSVC.find(x=>x[0]===(v||wSvc()))||WSVC[0])[1];
const wKey=d=>{const v=wSvc();return v==='sun'?worKey(d):v+'-'+worKey(d)};
const BIB=[['창세기',50],['출애굽기',40],['레위기',27],['민수기',36],['신명기',34],['여호수아',24],['사사기',21],['룻기',4],['사무엘상',31],['사무엘하',24],['열왕기상',22],['열왕기하',25],['역대상',29],['역대하',36],['에스라',10],['느헤미야',13],['에스더',10],['욥기',42],['시편',150],['잠언',31],['전도서',12],['아가',8],['이사야',66],['예레미야',52],['예레미야애가',5],['에스겔',48],['다니엘',12],['호세아',14],['요엘',3],['아모스',9],['오바댜',1],['요나',4],['미가',7],['나훔',3],['하박국',3],['스바냐',3],['학개',2],['스가랴',14],['말라기',4],['마태복음',28],['마가복음',16],['누가복음',24],['요한복음',21],['사도행전',28],['로마서',16],['고린도전서',16],['고린도후서',13],['갈라디아서',6],['에베소서',6],['빌립보서',4],['골로새서',4],['데살로니가전서',5],['데살로니가후서',3],['디모데전서',6],['디모데후서',4],['디도서',3],['빌레몬서',1],['히브리서',13],['야고보서',5],['베드로전서',5],['베드로후서',3],['요한일서',5],['요한이서',1],['요한삼서',1],['유다서',1],['요한계시록',22]];
const WFRI=[['repent','회개',['시 51:1-12','요일 1:5-10','대하 7:14']],['heal','치유',['약 5:13-16','사 53:4-6','막 5:25-34']],['home','가정',['엡 5:21-6:4','수 24:14-15','시 127']],['nation','나라와 민족',['딤전 2:1-4','렘 29:7','느 1:4-11']],['church','교회',['엡 3:14-21','행 2:42-47','골 1:9-12']],['spirit','성령 충만',['행 1:8','엡 5:18-21','갈 5:16-25']],['thanks','감사',['살전 5:16-18','시 103:1-5','빌 4:4-7']],['mission','선교',['마 28:18-20','롬 10:13-15','행 13:1-3']],['hope','위로와 소망',['롬 8:26-28','사 40:28-31','시 46']],['own','직접 쓰기',[]]];
const WSP=[['newyeareve','교회 절기·행사','송구영신',['시 90:1-12','빌 3:12-14','애 3:22-23'],20,'지난 한 해를 감사로 돌아보고 새해의 약속 말씀으로 마무리'],
 ['newyear','교회 절기·행사','신년',['수 1:1-9','사 43:18-21','고후 5:17'],25,'새해를 여는 약속과 결단'],
 ['harvest','교회 절기·행사','추수감사',['신 8:7-18','시 65:9-13','눅 17:11-19'],25,'감사의 이유를 구체적으로, 받은 은혜를 헤아리게'],
 ['founding','교회 절기·행사','창립 기념',['삼상 7:12','행 2:42-47','엡 2:19-22'],25,'교회를 세우신 하나님께 감사하고 교회의 사명을 새롭게'],
 ['revival','교회 절기·행사','부흥회',['행 2:1-21','겔 37:1-14','합 3:2'],40,'회개와 새 힘, 성령의 역사를 사모하게'],
 ['retreat','교회 절기·행사','수련회',['막 6:30-32','사 40:31','행 1:8'],30,'쉼과 재충전, 다시 보내심'],
 ['ordain','직분·예식','임직',['딤전 3:1-13','행 6:1-7','벧전 5:1-4'],20,'직분의 의미와 섬김, 교회에 주는 권면'],
 ['install','직분·예식','취임',['수 1:5-9','딤후 4:1-5','행 20:24'],20,'맡은 사명과 함께하시는 약속'],
 ['retire','직분·예식','은퇴',['딤후 4:6-8','행 20:17-32','시 71:17-18'],20,'지나온 사역에 대한 감사와 다음 세대에 주는 말'],
 ['baptism','직분·예식','세례·입교',['롬 6:3-11','마 28:19-20','갈 3:26-27'],15,'세례의 의미(그리스도와 연합)와 새 삶'],
 ['supper','직분·예식','성찬',['고전 11:23-29','눅 22:14-20','요 6:53-58'],15,'주의 죽으심을 기념하고 자신을 살피게'],
 ['wedding','가정·인생','결혼',['창 2:18-25','엡 5:22-33','고전 13:4-7'],12,'두 사람에게 주는 권면과 가정의 언약, 하객에게도 복음이 들리게'],
 ['coffin','가정·인생','장례 — 입관',['요 11:25-26','시 23','고후 5:1-8'],10,'유가족 위로와 부활 소망. 고인을 미화하지 말고 고인 이야기 자리는 [고인 이야기]로 표시'],
 ['funeral','가정·인생','장례 — 발인',['살전 4:13-18','요 14:1-3','계 21:1-4'],12,'유가족 위로와 부활 소망. 고인을 미화하지 말고 고인 이야기 자리는 [고인 이야기]로 표시'],
 ['burial','가정·인생','장례 — 하관',['고전 15:42-58','욥 19:25-27','계 14:13'],8,'흙으로 돌아가나 부활로 일어남. 짧고 분명하게'],
 ['memorial','가정·인생','추도',['시 90:10-12','히 11:13-16','딤후 4:7-8'],12,'고인을 기억하며 남은 가족의 믿음과 소망을 세움'],
 ['birthday','가정·인생','돌·회갑·칠순',['시 92:12-15','신 34:7','시 128'],12,'지켜 주신 은혜에 감사하고 남은 날을 축복'],
 ['business','가정·인생','개업·이사 감사',['시 127:1-2','신 28:1-6','잠 16:3'],12,'하나님이 세우시는 집과 일터'],
 ['own','직접 쓰기','직접 쓰기',[],20,'예식의 목적에 맞게']];
function wSeq(v,d){const s=LS.get('worSeq_'+v,null)||{b:'로마서',c:1,from:worKey(d)};const b=BIB.find(x=>x[0]===s.b)||BIB[44];
 const f=new Date(s.from+'T12:00:00'),dd=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)-f)/864e5),step=v==='wed'?Math.floor(dd/7):dd;
 const ch=s.c+step;return {s,b:b[0],max:b[1],ch,step,ok:dd>=0&&ch<=b[1],before:dd<0}}
// 예배 종류마다: 머리말, 본문 목록, 고른 본문, 분량, AI 안내, 평가 기준
function wSvcInfo(d){const v=wSvc(),k=wKey(d),cust=String(LS.get('worTxt_'+k,'')||'').trim(),pick=LS.get('worText','복음'),pk=rd=>(rd.find(x=>x[0]===pick)||rd.find(x=>x[0]==='복음')||rd[0]||['',''])[1];
 const I={v,list:[],txt:'',head:'',len:'25~35분',guide:'',crit:'',tie:'',kind:{sun:'주일',dawn:'새벽 기도회',wed:'수요 예배'}[v]||wSvcName(v),det:String(LS.get('worDet_'+k,'')||'').trim()};
 if(v==='sun'){const rk=rclKey(d)||{y:'',name:''};I.list=worReadings(rk);I.txt=pk(I.list);I.head=`${rk.name||''}${rk.y?' (교회력 '+rk.y+'해)':''}`;I.tie=rk.name||'';I.rcl=1;if(cust)I.txt=cust;return I}
 if(v==='dawn'){I.len='10~15분';I.guide='새벽 기도회 설교입니다. 짧게, 한 가지 깨달음에 집중하고, 오늘 하루의 적용과 짧은 기도로 마치게. 아하·반전 같은 후보도 각각 한 줄로 간단히';I.crit='짧고 분명한가 (한 가지 메시지)';
  if(LS.get('worDawnMode','rcl')==='rcl'){const dw=d.getDay(),sn=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(dw<=3?-dw:7-dw),12),rk=rclKey(sn)||{name:''};I.list=worReadings(rk);I.txt=pk(I.list);I.head=`새벽 · ${rk.name||''} 말씀 묵상`;I.tie=rk.name||'';I.rcl=1}
  else{const q=wSeq('dawn',d);I.txt=q.ok?`${q.b} ${q.ch}장`:'';I.head=`새벽 · ${q.b} 연속 읽기${q.ok?' '+(q.step+1)+'일째':''}`;I.seq=q}}
 else if(v==='wed'){const q=wSeq('wed',d);I.txt=q.ok?`${q.b} ${q.ch}장`:'';I.head=`수요 · ${q.b} 강해${q.ok?' '+(q.step+1)+'강':''}`;I.seq=q;I.len='30~40분';I.guide='수요 예배(성경공부) 설교입니다. 본문 흐름을 따라 강해하고, 지난주 본문과 이어지는 점을 짚고, 적용 끝에 나눔 질문 2~3개를 넣어 주세요';I.crit='본문 이해를 돕는가 (강해의 충실함)'}
 else if(v==='fri'){const t=WFRI.find(x=>x[0]===LS.get('worTopic_'+k,'repent'))||WFRI[0];I.topic=t;I.list=t[2].map((r,i)=>['본문 '+(i+1),r]);I.txt=(I.list[+LS.get('worRef_'+k,0)]||I.list[0]||['',''])[1];I.head=`금요 기도회 · ${t[0]==='own'?'기도회':t[1]}`;I.kind='금요 기도회';I.len='15~20분';I.guide=`금요 기도회 설교입니다${t[0]==='own'?'':' (기도 주제: '+t[1]+')'}. 말씀이 기도로 이어지게 하고, 적용에는 기도 제목 3~5개, 고백에는 통성기도를 인도하는 문장을 넣어 주세요`;I.crit='기도로 잘 이어지는가'}
 else{const e=WSP.find(x=>x[0]===LS.get('worEv_'+k,'wedding'))||WSP[0];I.ev=e;I.list=e[3].map((r,i)=>['본문 '+(i+1),r]);I.txt=(I.list[+LS.get('worRef_'+k,0)]||I.list[0]||['',''])[1];const nm=e[0]==='own'?(String(LS.get('worEvName_'+k,'')||'').trim()||'특별 예배'):e[2];I.head=`특별 · ${nm}`;I.kind=nm;const mn=+LS.get('worMin_'+k,0)||e[4];I.min=mn;I.len=`약 ${mn}분`;I.guide=`${nm} 예배 설교입니다. ${e[5]}`;I.crit='예식의 목적에 맞는가'}
 if(cust)I.txt=cust;return I}
// 예배 종류에 맞춘 본문 고르기 칸
function wSvcPick(d,I){const v=I.v,k=wKey(d),pick=LS.get('worText','복음');
 const rclRow=()=>`<div class="wpick">${I.list.map(([l])=>`<button class="${(l===pick||(!I.list.find(x=>x[0]===pick)&&l==='복음'))?'on':''}" data-wtext="${esc(l)}">${esc(l)}</button>`).join('')}</div>`;
 const refRow=()=>I.list.length?`<div class="wpick">${I.list.map(([l,r],i)=>`<button class="${(+LS.get('worRef_'+k,0)===i)?'on':''}" data-wref="${i}">${esc(r)}</button>`).join('')}</div>`:'';
 const seqRow=q=>`<div class="wseq"><select data-wseqb aria-label="성경">${BIB.map(([b])=>`<option${b===q.b?' selected':''}>${b}</option>`).join('')}</select><label>시작 장<input type="number" min="1" max="${q.max}" data-wseqc value="${q.s.c}"></label><button class="ghost" data-wseqstart>이 날부터 시작</button></div>
  <p class="wsoft">${q.before?'아직 시작 전입니다. 「이 날부터 시작」을 누르세요.':q.ok?`시작 ${q.s.from.slice(5).replace('-','/')} · ${v==='wed'?'한 주에 한 장':'하루에 한 장'}씩 이어집니다.`:`${q.b}을 다 마쳤습니다. 다음 책을 고르고 「이 날부터 시작」을 누르세요.`}</p>`;
 const cust=`<label>본문 직접 적기 <small>(적으면 위 본문 대신 이것을 씁니다)</small><input data-wcust value="${esc(String(LS.get('worTxt_'+k,'')||''))}" placeholder="예: 롬 8:28-39"></label>`;
 if(v==='sun')return rclRow()+cust;
 if(v==='dawn'){const m=LS.get('worDawnMode','rcl');return `<div class="wpick wseg"><button class="${m==='rcl'?'on':''}" data-wdawn="rcl">교회력 본문</button><button class="${m==='seq'?'on':''}" data-wdawn="seq">성경 연속 읽기</button></div>${m==='rcl'?`<p class="wsoft">${d.getDay()<=3?'지난':'다가오는'} 주일의 교회력 본문으로 묵상합니다.</p>`+rclRow():seqRow(I.seq)}${cust}`}
 if(v==='wed')return seqRow(I.seq)+cust;
 if(v==='fri')return `<p class="wsoft" style="margin:.2rem 0">기도 주제</p><div class="wpick">${WFRI.map(t=>`<button class="${t===I.topic?'on':''}" data-wtopic="${t[0]}">${t[1]}</button>`).join('')}</div>${refRow()}${cust}`;
 const grp=[...new Set(WSP.map(x=>x[1]))];
 return `<label>특별 예배 종류<select data-wev>${grp.map(g=>`<optgroup label="${g}">${WSP.filter(x=>x[1]===g).map(x=>`<option value="${x[0]}"${x===I.ev?' selected':''}>${x[2]}</option>`).join('')}</optgroup>`).join('')}</select></label>
 ${I.ev[0]==='own'?`<label>예배 이름<input data-wevname value="${esc(String(LS.get('worEvName_'+k,'')||''))}" placeholder="예: 권사 취임 감사예배"></label>`:''}
 ${I.list.length?'<p class="wsoft" style="margin:.4rem 0 .2rem">추천 본문</p>':''}${refRow()}${cust}
 <label>예식 정보 <small>(이 기기에만 저장)</small><textarea data-wdet rows="2" placeholder="${/장례|추도/.test(I.ev[2])?'예: 고인 이름, 나이, 신앙의 삶 한두 줄':I.ev[0]==='wedding'?'예: 신랑·신부 이름':/임직|취임|은퇴/.test(I.ev[2])?'예: 직분과 이름':'예: 누구를 위한 예배인지'}">${esc(I.det)}</textarea></label>
 <label>설교 분량(분)<input type="number" min="3" max="90" data-wmin value="${I.min}"></label>`}
// 그날 설교 노트(sermons.json) — 누구에게나 보임(2026-12-15 목사님 결정)
const WNF=[['outline','설교 개요 (고른 방법론·구조대로)'],['context','문맥과 흐름'],['aha','아하'],['twist','반전'],['insight','인사이트'],['moved','감동'],['apply','적용'],['confess','고백']];
const wnMine=d=>LS.get('worNote_'+wKey(d),null)||{};
const wnNew=d=>!!LS.get('worNew_'+wKey(d),0);
const sermOf=d=>{const E=SERM&&SERM.days&&wSvc()==='sun'?SERM.days[worKey(d)]||null:null;if(E&&!wnNew(d))return E;const n=wnMine(d);
 if(!(n.title||WNF.some(f=>n[f[0]])))return null;const I=wSvcInfo(d);
 return {_mine:1,name:I.head||'',title:n.title||'',outline:String(n.outline||'').split('\n').map(x=>x.trim().replace(/^[-*·•]\s*/,'')).filter(Boolean),text:n.text||I.txt||'',context:n.context||'',aha:n.aha||'',twist:n.twist||'',insight:n.insight||'',moved:n.moved||'',apply:String(n.apply||'').split('\n').map(x=>x.trim().replace(/^\d+\s*[.)]\s*/,'')).filter(Boolean),confess:n.confess||''}};
// AI 답을 붙여 넣으면 아하·반전 같은 제목을 보고 칸으로 나눔
function wnSplit(t){const map={'문맥':'context','문맥과 흐름':'context','아하':'aha','반전':'twist','인사이트':'insight','감동':'moved','적용':'apply','고백':'confess','예화':'x1','절기와 이어지는 점':'x2','제목 후보':'titlec','설교 개요':'outline','개요':'outline'},out={};let cur=null;
 for(const raw of String(t).split(/\r?\n/)){const m=raw.match(/^\s*[#*\[「【\d.\s)]*(설교 개요|개요|문맥과 흐름|문맥|아하|반전|인사이트|감동|적용|고백|예화|절기와 이어지는 점|제목 후보)\s*[\]」】*:：\-—)]*\s*(.*)$/);
  if(m&&(m[2]===''||/^[#*\[「【\d.\s)]*(설교 개요|개요|문맥과 흐름|문맥|아하|반전|인사이트|감동|적용|고백|예화|절기와 이어지는 점|제목 후보)\s*[\]」】*:：]/.test(raw))){cur=map[m[1]];out[cur]=(out[cur]?out[cur]+'\n':'')+m[2].trim();continue}
  if(cur)out[cur]+=(out[cur]?'\n':'')+raw.replace(/^\s*[*·•-]\s*/,'').trim()}
 for(const k in out){if(k!=='titlec'&&k!=='x1'&&k!=='x2'&&!WNF.some(f=>f[0]===k))delete out[k];else out[k]=out[k].trim()}return out}
// 순서지 자동 채우기: 성경 봉독·찬송·설교
function worAutoItems(d,E){const k=rclKey(d)||{name:''},rd=worReadings(k),W=wkPick(d),sv=[];
 if(W)for(const e of W.entries)for(const r of e[2]){const t=wkRefTrack(r),sx=WK.s[String(r)];sv.push(t?label(t):(sx?sx[0]:String(r)))}
 const read=(rd.find(x=>x[0]==='복음')||rd[0]||['',''])[1],stxt=(E&&E.text)||read,ttl=(E&&E.title)?'「'+E.title+'」':'';let used=0;
 return WOR_ORDER.map(t=>{let v='';if(t==='성경 봉독')v=read;else if(t==='설교')v=[ttl,stxt].filter(Boolean).join(' · ');else if(t==='찬송'){v=sv[used]||'';used++}else if(t==='찬양'&&sv.length>3)v=sv[3];return {t,v}})}
const sermItems=E=>E.order.map(([t,v])=>({t,v:v||''}));
function worState(){const d=worDate(),k=worKey(d),E=sermOf(d),s=LS.get('worOrder',null);
 // 설교 노트가 있는 날: 그날 순서지를 불러옴(이 기기에서 고친 것이 있으면 그것)
 if(E&&E.order&&(!s||!s.items||s.date!==k))return {church:(s&&s.church)||'',preacher:(s&&s.preacher)||'',title:E.title||'',focus:'',date:k,items:sermItems(E)};
 // 설교 노트 날의 순서지를 다른 날에 끌고 가지 않음
 const ch=(s&&s.church)||'',pr=(s&&s.preacher)||'';
 if(s&&s.items&&s.date===k)return s;
 return {church:ch,preacher:pr,title:(E&&E.title)||'',focus:'',date:k,items:worAutoItems(worDate(),E)}}
function worSave(s){s.date=worKey(worDate());LS.set('worOrder',s)}
// 설교 노트 틀(2026-12-14 목사님 결정): 문맥 → 아하·반전·인사이트·감동·적용·고백 → 예화(실화만) → 절기 → 찬송 잇기
const WN_SECS=[['outline','설교 개요'],['context','문맥과 흐름'],['aha','아하'],['twist','반전'],['insight','인사이트'],['moved','감동']];
const wnArr=v=>Array.isArray(v)?v.filter(Boolean):(v?[v]:[]);
const wnHtml=v=>{const a=wnArr(v);return a.length>1?`<ul class="wul">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:a.length?`<p>${esc(a[0])}</p>`:''};
const wnTxt=v=>{const a=wnArr(v);return a.length>1?a.map(x=>'· '+x).join('\n'):(a[0]||'')};
function worNoteText(E){const ap=(E.apply||[]).map((a,i)=>`${i+1}. ${a}`).join('\n');
 const il=(E.illus||[]).map((x,i)=>`${i+1}) [${x.kind||'실화'}] ${x.title}\n${x.body}${x.point?'\n→ '+x.point:''}${x.src?'\n출처: '+x.src:''}`).join('\n\n');
 return [`${E.name} — 「${E.title}」`,`설교 본문: ${E.text}${E.with?' (함께: '+E.with+')':''}`,'',
  ...[...WN_SECS.map(([f,l])=>[l,wnTxt(E[f])]),['적용',ap],['고백',E.confess],['예화',il],['절기와 이어지는 점',wnTxt(E.season)],['찬송 잇기',E.hymns]].filter(x=>x[1]).map(([l,v])=>`[${l}]\n${v}\n`)].join('\n')}
function worNotePrintHtml(E){const d=worDate();
 const sec=WN_SECS.filter(([f])=>wnArr(E[f]).length).map(([f,l])=>`<h2>${l}</h2>${wnHtml(E[f])}`).join('')
  +((E.apply||[]).length?`<h2>적용</h2><ol>${E.apply.map(a=>`<li>${esc(a)}</li>`).join('')}</ol>`:'')+(E.confess?`<h2>고백</h2><p>${esc(E.confess)}</p>`:'')
  +((E.illus||[]).length?`<h2>예화</h2>${E.illus.map(x=>`<h3>${esc(x.kind||'실화')} — ${esc(x.title)}</h3><p>${esc(x.body)}</p>${x.point?`<p>→ ${esc(x.point)}</p>`:''}${x.src?`<p class="s">출처: ${esc(x.src)}</p>`:''}`).join('')}`:'')
  +(wnArr(E.season).length?`<h2>절기와 이어지는 점</h2>${wnHtml(E.season)}`:'')+(E.hymns?`<h2>찬송 잇기</h2><p>${esc(E.hymns)}</p>`:'');
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc('설교 노트 — '+E.title)}</title><style>body{font-family:"Noto Serif KR",serif;max-width:680px;margin:32px auto;padding:0 20px;color:#222;line-height:1.75}h1{font-size:26px;margin:0 0 4px}p.c{color:#555;margin:0 0 18px}h2{font-size:17px;margin:20px 0 4px;color:#5b3a9e}h3{font-size:16px;margin:12px 0 2px}p,li{font-size:16px}p{margin:0 0 6px}ul{padding-left:20px;margin:0}p.s{color:#666;font-size:14px}.f{text-align:center;color:#777;font-size:13px;margin-top:26px}</style>
 <h1>「${esc(E.title)}」</h1><p class="c">${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 · ${esc(E.name||'')} · ${esc(E.text)}${E.with?' · 함께 읽는 본문 '+esc(E.with):''}</p>${sec}<p class="f">주찬양 플레이어 · 설교 노트</p><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}
function worReadings(k){const e=rclEntry(k);if(!e)return [];const r=[];
 if(e.o2){r.push(['구약 ①',e.o],['시편 ①',e.p],['구약 ②',e.o2],['시편 ②',e.p2])}else{r.push(['구약',e.o],['시편',e.p])}
 r.push(['서신',e.e],['복음',e.g]);return r.filter(x=>x[1])}
const wkPs=p=>{p=String(p||'').trim();return !p?'':/^[시(]/.test(p)?p:'시 '+p};
function wkCardHtml(P){const es=P.entries,e0=es.find(e=>e[3]||e[4])||es[0];let aha='';
 const rows=es.map(e=>`<div class="wkent"><b>${esc(e[1])}</b><div class="rclsongs">${e[2].map(r=>{const s=WK.s[String(r)],t=wkRefTrack(r);if(t&&!aha&&WK.aha&&WK.aha[t.id])aha=WK.aha[t.id];
  return t?`<button class="rsong" data-rclplay="${esc(t.album.id)}|${esc(t.n)}">${svg('play')}${esc(label(t))}</button>`:`<span class="rsong soon">${esc(s?s[0]:r)} · 준비 중</span>`}).join('')}</div></div>`).join('');
 return `<h2 class="wh">52주 교회력 찬송가</h2><div class="rcl wcard wk52"><div class="rclh"><span class="chip soft">${P.y}해 · ${esc(P.T.term)}</span></div>${rows}
 ${aha?`<p class="wsoft"><b>아하</b> ${esc(aha)}</p>`:''}
 <ul>${e0&&e0[3]?`<li><small>짝 시편 노래</small><span>${esc(wkPs(e0[3]))}</span></li>`:''}${e0&&e0[4]?`<li><small>본문과 맞춤</small><span>${esc(e0[4])}</span></li>`:''}</ul>
 <div class="bar"><button class="ghost" data-wk52all>52주 전체 보기</button></div></div>`}
function wkAllSheet(){const P=wkPick(worDate());if(!P)return;
 const rows=P.T.l.map(e=>{const dt=new Date(e[0]+'T12:00:00'),sun=dt.getDay()===0;const ts=e[2].map(r=>{const t=wkRefTrack(r),s=WK.s[String(r)];return t?label(t):(s?s[0]:r)+'(준비 중)'}).join(' · ');
  const inner=`<small>${dt.getMonth()+1}/${dt.getDate()}${sun?'':' · 주중'}</small><b>${esc(e[1])}</b><span>${esc(ts)}</span>`;
  return sun?`<button class="wk52row${e[0]===P.date?' on':''}" data-wk52go="${e[0]}">${inner}</button>`:`<div class="wk52row${e[0]===P.date?' on':''}">${inner}</div>`}).join('');
 sheet(`<h3>52주 교회력 찬송가 · ${P.y}해 ${esc(P.T.term)}</h3><p class="bsrc">날짜를 누르면 그 주일로 갑니다. 라디오는 오늘 이전의 가장 가까운 주일(또는 그 주간)의 곡을 틉니다.</p><div class="wk52list">${rows}</div><div style="margin-top:10px"><button class="ghost" data-sheetclose>닫기</button></div>`)}
document.addEventListener('click',async e=>{let b;if(e.target.closest('[data-sheetclose]')){$('#sheet').classList.remove('open');return}
 if(e.target.closest('[data-wowner]')){askCode();return}
 if(e.target.closest('[data-wownok]')){const t=(($('#wownin')||{}).value||'').trim();if(!t)return;$('#sheet').classList.remove('open');const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h===OWNER_H){LS.set('owner',1);toast('이 기기를 목사님 기기로 기억했습니다');render()}else toast('코드가 맞지 않습니다');return}
 if(b=e.target.closest('[data-wk52all]')){wkAllSheet();return}
 if(b=e.target.closest('[data-wk52go]')){const g=b.dataset.wk52go,gm=g.match(/^(?:(dawn|wed|fri|sp)-)?(\d{4}-\d\d-\d\d)$/);if(gm)LS.set('worSvc',gm[1]||'sun');const d=new Date(g.slice(-10)+'T12:00:00');LS.set('worDate',d.toISOString());$('#sheet').classList.remove('open');render();return}});
// 고른 주일과 그 주간의 주중 절기(성탄 전야·재의 수요일 등) — 위 「이번 주일」 줄에서 바로 고름
function worWeekHtml(d){const W='일월화수목금토',k0=worKey(d),sun=new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay(),12),l=[];
 for(let i=0;i<7;i++){const x=new Date(sun);x.setDate(sun.getDate()+i);const kk=rclKey(x);if(kk&&(i===0||x.getDay()!==0))l.push([worKey(x),x,kk.name])}
 if(l.length<2)return '';
 return `<div class="wdays">${l.map(([kx,x,nm])=>`<button class="${kx===k0?'pill':'ghost'}" data-wk52go="${kx}">${x.getMonth()+1}/${x.getDate()}(${W[x.getDay()]}) ${esc(nm)}</button>`).join('')}</div>`}
// 교회력 본문 + 52주 교회력 찬송가를 한 카드로 (2026-12-15 목사님 요청)
const BABR={'창':'창세기','출':'출애굽기','레':'레위기','민':'민수기','신':'신명기','수':'여호수아','삿':'사사기','룻':'룻기','삼상':'사무엘상','삼하':'사무엘하','왕상':'열왕기상','왕하':'열왕기하','대상':'역대상','대하':'역대하','스':'에스라','느':'느헤미야','에':'에스더','욥':'욥기','시':'시편','잠':'잠언','전':'전도서','아':'아가','사':'이사야','렘':'예레미야','애':'예레미야애가','겔':'에스겔','단':'다니엘','호':'호세아','욜':'요엘','암':'아모스','옵':'오바댜','욘':'요나','미':'미가','나':'나훔','합':'하박국','습':'스바냐','학':'학개','슥':'스가랴','말':'말라기','마':'마태복음','막':'마가복음','눅':'누가복음','요':'요한복음','행':'사도행전','롬':'로마서','고전':'고린도전서','고후':'고린도후서','갈':'갈라디아서','엡':'에베소서','빌':'빌립보서','골':'골로새서','살전':'데살로니가전서','살후':'데살로니가후서','딤전':'디모데전서','딤후':'디모데후서','딛':'디도서','몬':'빌레몬서','히':'히브리서','약':'야고보서','벧전':'베드로전서','벧후':'베드로후서','요일':'요한일서','요이':'요한이서','요삼':'요한삼서','유':'유다서','계':'요한계시록'};
function worDayCard(d,k,rd,cn,cc,ds,songs,W){const seen=new Set(),hy=[];let aha='',m=null,mtxt='';
 if(W){for(const e of W.entries)for(const r of e[2]){const t=wkRefTrack(r),sx=WK.s[String(r)];
   if(t){seen.add(t.album.id+'|'+t.n);if(!aha&&WK.aha&&WK.aha[t.id])aha=WK.aha[t.id]}
   hy.push(t?`<button class="rsong" data-rclplay="${esc(t.album.id)}|${esc(t.n)}">${svg('play')}${esc(label(t))}</button>`:`<span class="rsong soon">${esc(sx?sx[0]:r)} · 준비 중</span>`)}
  const e0=W.entries.find(e=>e[4])||W.entries[0],x=String(e0&&e0[4]||'').match(/✅\s*([가-힣]+)\s*(\d+)(?::(\d+))?/);
  if(x){const b=BABR[x[1]]||x[1];m={b,c:+x[2],v:x[3]?+x[3]:0};mtxt=`${b} ${x[2]}${x[3]?':'+x[3]:''}`}}
 const same=r=>{if(!m)return false;const y=String(r).match(/^([가-힣]+)\s+(\d+)(?::(\d+)(?:-(\d+))?)?/);if(!y||y[1]!==m.b||+y[2]!==m.c)return false;
  if(!m.v||!y[3])return true;return m.v>=+y[3]&&m.v<=+(y[4]||y[3])};
 const PA=album('psalms-150');
 const rows=rd.map(([l,r])=>{const ps=/시편/.test(l);let h=`<li><small>${l}</small><button class="bref" data-bref="${esc(r)}" data-btitle="${esc(k.name+' · '+l)}">${esc(r)}</button>${!ps&&same(r)?'<span class="wmatch">찬송과 같은 본문</span>':''}</li>`;
  if(ps&&PA){const ns=[...new Set([...String(r).matchAll(/시편 (\d+)/g)].map(z=>+z[1]))];
   if(ns.length)h+=`<li><small></small><div class="rclsongs">${ns.map(n=>{const t=PA.tracks.find(t=>+t.n===n&&(t.src||PA.media));if(t)seen.add('psalms-150|'+t.n);
    return t?`<button class="rsong" data-rclplay="psalms-150|${esc(t.n)}">${svg('play')}시편 ${n}편 찬양</button>`:`<span class="rsong soon">시편 ${n}편 찬양 · 준비 중</span>`}).join('')}</div></li>`}
  return h}).join('');
 const more=songs.filter(t=>!seen.has(t.album.id+'|'+t.n));
 return `<div class="rcl wcard"><div class="rclh"><span class="chip">${ds}</span><span class="chip soft">${esc(k.y)}해</span><span class="chip wcol" style="--lc:${cc}">절기색 ${cn}</span></div>
  <h3>${esc(k.name||'')}</h3>
  ${hy.length?`<small class="wlab">이 주일의 찬송 · 52주 교회력 찬송가${W.date!==worKey(d)?' ('+esc(W.entries[0][1])+')':''}</small><div class="rclsongs">${hy.join('')}</div>
  ${mtxt?`<p class="wsoft">${esc(mtxt)}과 같은 장면을 노래합니다.</p>`:''}${aha?`<p class="wsoft"><b>아하</b> ${esc(aha)}</p>`:''}`:''}
  <small class="wlab">교회력 본문</small>${rd.length?`<ul>${rows}</ul>`:'<p class="wsoft">이 날은 교회력 본문이 없습니다.</p>'}
  ${more.length?`<div class="rclsongs"><small>이 본문과 이어지는 곡 (앱 앨범)</small>${more.slice(0,6).map(t=>`<button class="rsong" data-rclplay="${esc(t.album.id)}|${esc(t.n)}">${svg('play')}${esc(label(t))}</button>`).join('')}</div>`:''}
  ${W?`<div class="bar"><button class="ghost" data-wk52all>52주 전체 보기</button></div>`:''}
  <p class="rclsrc">본문을 누르면 성경(개역한글)이 열립니다 · 교회력 본문(RCL)</p></div>`}
// 예배·설교 첫 화면: 교회력 본문 목록 대신 그날 설교 노트 (2026-12-14 목사님 요청)
function worNoteCard(d,k,E,cn,cc,ds,W){const hy=[];
 if(W)for(const e of W.entries)for(const r of e[2]){const t=wkRefTrack(r),sx=WK.s[String(r)];
  hy.push(t?`<button class="rsong" data-rclplay="${esc(t.album.id)}|${esc(t.n)}">${svg('play')}${esc(label(t))}</button>`:`<span class="rsong soon">${esc(sx?sx[0]:r)} · 준비 중</span>`)}
 const head=`<div class="rclh"><span class="chip">${ds}</span>${worFormOf(wKey(d))?`<span class="chip soft">${worFormOf(wKey(d))[1]}</span>`:''}${worStrOf(wKey(d))?`<span class="chip soft">${worStrOf(wKey(d))[1]}</span>`:''}<span class="chip soft">${esc((E&&E.name)||k.name||'')}</span><span class="chip wcol" style="--lc:${cc}">절기색 ${cn}</span></div>`;
 if(!E)return `<h2 class="wh" id="ws3">설교 노트</h2><div class="rcl wcard wserm">${head}<p class="wsoft">${d.getMonth()+1}월 ${d.getDate()}일은 아직 설교 노트가 없습니다.</p></div>`;
 const sec=([f,l])=>wnArr(E[f]).length?`<div class="wnote"><b>${l}</b>${wnHtml(E[f])}</div>`:'';
 return `<h2 class="wh" id="ws3">설교 노트</h2><div class="rcl wcard wserm">${head}
  <h3>「${esc(E.title)}」</h3>
  <ul><li><small>설교 본문</small><button class="bref" data-bref="${esc(E.text)}" data-btitle="${esc(E.title)}">${esc(E.text)}</button></li>${E.with?`<li><small>함께 읽는 본문</small><button class="bref" data-bref="${esc(E.with)}" data-btitle="${esc(E.title)}">${esc(E.with)}</button></li>`:''}</ul>
  ${WN_SECS.map(sec).join('')}
  ${(E.apply||[]).length?`<div class="wnote"><b>적용</b><ol>${E.apply.map((a,i)=>`<li>${i+1}. ${esc(a)}</li>`).join('')}</ol></div>`:''}
  ${E.confess?`<div class="wnote"><b>고백</b><p>${esc(E.confess)}</p></div>`:''}
  ${(E.illus||[]).length?`<div class="wnote"><b>예화</b>${E.illus.map(x=>`<div class="wil"><i>${esc(x.kind||'실화')}</i> <strong>${esc(x.title)}</strong><p>${esc(x.body)}</p>${x.point?`<p class="wpt">→ ${esc(x.point)}</p>`:''}${x.src?`<p class="wsrc">출처: ${esc(x.src)}</p>`:''}</div>`).join('')}</div>`:''}
  ${sec(['season','절기와 이어지는 점'])}
  ${E.hymns||hy.length?`<div class="wnote"><b>찬송 잇기</b>${E.hymns?`<p>${esc(E.hymns)}</p>`:''}${hy.length?`<div class="rclsongs">${hy.join('')}</div>`:''}</div>`:''}
  <div class="bar"><button class="pill" data-wnprint>${svg('book')}설교 노트 인쇄·PDF</button><button class="ghost" data-wncopy>설교 노트 복사</button></div></div>`}

// 설교 방법론 (2026-12-15): 형식 10가지 + 이름 있는 방법 5가지
const WFORM=[['exp','강해설교','본문을 절·단락 차례대로 풀어 갑니다. 문맥 → 관찰 → 뜻 → 적용.','본문의 순서를 따라 절·단락별로 풀이하고, 단락마다 뜻과 적용을 짧게 잇는 강해설교 형식'],
['txt','본문설교','본문이 말하는 중심 한 가지를 잡고 그것을 두세 대지로 펼칩니다.','본문의 중심 사상을 한 문장으로 먼저 세우고, 두세 개의 대지로 전개하는 본문설교 형식'],
['top','주제설교','한 주제를 잡고 본문에서 시작해 다른 본문으로 넓혀 갑니다.','주제를 한 문장으로 세우고 설교 본문을 중심에 두되, 다른 성경 본문으로 보강하는 주제설교 형식'],
['nar','이야기설교','본문 이야기의 줄거리를 따라가며 반전을 살립니다. 발단 → 갈등 → 반전 → 해소.','본문 이야기의 흐름(발단·갈등·반전·해소)을 따라 듣는 이가 이야기 속에 들어가게 하는 내러티브 설교 형식'],
['ind','귀납적 설교','사례·질문에서 시작해 마지막에 결론에 닿습니다. 아하를 끝에 둡니다.','삶의 사례나 질문에서 시작해 본문으로 들어가고, 결론(아하)을 마지막에 드러내는 귀납적 설교 형식'],
['ded','연역적 설교','결론(명제)을 먼저 말하고 뒤에 이유와 본문 근거로 풉니다.','첫머리에 명제(결론)를 분명히 말하고, 이어서 본문 근거와 이유, 적용으로 푸는 연역적 설교 형식'],
['per','인물설교','본문 인물의 삶을 따라가며 오늘의 나를 비춥니다.','본문 인물의 처지·선택·변화를 따라가며 듣는 이가 자기 삶을 비춰 보게 하는 인물설교 형식'],
['doc','교리설교','교리 한 가지(구원·성령 등)를 본문 근거로 쉽게 풉니다.','본문에서 드러나는 교리 한 가지를 성경 근거로 쉽게 풀고 삶으로 잇는 교리설교 형식'],
['sea','절기설교','교회력 절기의 뜻을 본문으로 풉니다.','이 주일의 교회력 절기 뜻과 본문을 하나로 묶어 푸는 절기설교 형식'],
['dlg','문답설교','질문을 던지고 본문으로 답하는 식으로 나아갑니다.','듣는 이의 질문을 하나씩 던지고 본문으로 답하는 문답·대화식 설교 형식'],
['big','큰 개념 (로빈슨)','해돈 로빈슨 방법: 본문의 큰 개념을 「주제 + 보충」 한 문장으로 세우고 그것만 전개합니다.','해돈 로빈슨의 「큰 개념」 방법. 본문의 중심을 주제와 보충으로 이루어진 한 문장으로 먼저 세우고, 설교 전체를 그 한 문장을 설명·증명·적용하는 데 쓰는 방법론'],
['low','올가미 (라우리)','유진 라우리 방법: 평형 깨기 → 갈등 분석 → 복음의 열쇠 → 복음 경험 → 앞으로의 길.','유진 라우리의 「설교 올가미(Lowry Loop)」 방법. 평형을 깨는 문제 제기, 갈등의 원인 분석, 복음의 열쇠, 복음의 경험, 앞으로의 길 순서로 이야기를 이끄는 방법론'],
['pw','네 페이지 (윌슨)','폴 윌슨 방법: 본문의 문제 → 세상의 문제 → 본문 속 하나님의 행하심 → 세상 속 하나님의 행하심.','폴 스콧 윌슨의 「네 페이지 설교」 방법. 본문 속 문제, 오늘 세상의 문제, 본문에서 하나님이 하시는 일, 오늘 세상에서 하나님이 하시는 일의 네 쪽으로 구성하는 방법론'],
['me','ME-WE-GOD-YOU-WE','앤디 스탠리 방법: 내 이야기 → 우리 → 하나님의 말씀 → 너(적용) → 우리 함께.','앤디 스탠리의 「ME-WE-GOD-YOU-WE」 방법. 나의 이야기로 시작해 우리의 문제로 넓히고, 하나님의 말씀으로 풀고, 듣는 이에게 적용하고, 함께 결단하며 맺는 방법론'],
['mine','내 틀 (아하·반전)','문맥 → 아하 → 반전 → 인사이트 → 감동 → 적용 → 고백.','목사님의 설교 틀. 문맥과 흐름을 잡고, 아하·반전·인사이트·감동을 차례로 드러낸 뒤, 적용과 고백으로 맺는 방법론']];
const worForm=(k)=>LS.get('worForm_'+(k||wKey(worDate())),'');
const worFormOf=k=>WFORM.find(f=>f[0]===worForm(k));
// 설교 구조 (2026-12-15): 뼈대를 어떻게 세우는가
const WSTR=[['d3','삼대지형','서론 → 대지 셋 → 결론. 대지마다 한 문장 제목.','서론, 세 개의 대지(대지마다 한 문장 제목과 설명·적용), 결론으로 세우는 삼대지 구조'],
['one','단일 중심형','한 문장을 세우고 설명 → 증명 → 적용으로 파 들어갑니다.','본문의 중심을 한 문장으로 세우고, 설명·증명·적용으로 그 한 문장만 파 들어가는 단일 중심 구조'],
['pr','문제-해결형','문제 제기 → 원인 → 복음의 해결 → 적용.','듣는 이의 문제를 제기하고, 원인을 짚고, 본문의 복음으로 해결을 보이고, 적용으로 맺는 문제-해결 구조'],
['qa','질문-답변형','질문 셋 안팎을 차례로 던지고 본문으로 답합니다.','질문 서너 개를 차례로 던지고 각각을 본문으로 답하는 질문-답변 구조'],
['cmp','비교·대조형','두 가지를 맞세워 차이를 드러냅니다. 반전에 알맞습니다.','두 인물·두 길·두 태도를 맞세워 차이를 드러내고 선택으로 이끄는 비교·대조 구조'],
['clm','점층형','작은 데서 큰 데로 올라가 마지막에 절정에 이릅니다.','작은 것에서 점점 큰 것으로 올라가 마지막에 절정(감동·결단)에 이르는 점층 구조'],
['seq','본문 순서형','본문의 흐름 그대로 따라가며 단락마다 멈춰 풉니다.','본문의 순서를 그대로 따라 단락마다 멈추어 풀고 잇는 본문 순서 구조'],
['plt','이야기 플롯형','발단 → 전개 → 위기 → 절정 → 결말.','이야기의 플롯(발단·전개·위기·절정·결말)을 뼈대로 삼는 구조'],
['ref','후렴 반복형','같은 한 문장을 되풀이하며 변주합니다. 처음과 끝이 같은 문장.','핵심 한 문장을 단락마다 되풀이하며 조금씩 달리하고, 처음과 끝을 같은 문장으로 맺는 후렴·수미상관 구조'],
['chi','교차대칭형','본문의 A-B-C-B′-A′ 짜임을 따라 중심을 드러냅니다.','본문의 교차대칭(A-B-C-B′-A′) 짜임을 따라가며 가운데 중심을 드러내는 구조']];
const worStr=k=>LS.get('worStr_'+(k||wKey(worDate())),'');
const worStrOf=k=>WSTR.find(f=>f[0]===worStr(k));
function worPickRow(label,items,cur,attr,groups){const c=items.find(x=>x[0]===cur);let h='';
 items.forEach((f,i)=>{const g=groups&&groups.find(x=>x[0]===i);if(g)h+=`<p class="wogrp">${g[1]}</p>`;h+=`<button class="wopt${f[0]===cur?' on':''}" ${attr}="${f[0]}"><b>${esc(f[1])}</b><small>${esc(f[2])}</small></button>`});
 return `<details class="wrow"><summary><span class="wrl">${label}</span><span class="wrv${c?'':' none'}">${c?esc(c[1]):'정하지 않음'}</span></summary><div class="wopts">${h}</div></details>`}
// 설교 구성 평가 (2026-12-15): 칸 점검 + 내 AI에게 점수표 맡기기
function worEvalParse(t){t=t||'';const m=t.match(/전체\s*평점[^\d]{0,15}(\d+(?:\.\d+)?)/)||t.match(/평점[^\d\n]{0,12}(\d+(?:\.\d+)?)\s*\/\s*10/);
 const sec=(a,b)=>{const r=new RegExp('(?:^|\\n)[#*\\s「]*'+a+'[」*:：\\s]*\\n([\\s\\S]*?)(?=\\n[#*\\s「]*(?:'+b+')[^\\n]{0,12}\\n|$)');const x=t.match(r);return x?x[1].trim():''};
 return {score:m?+m[1]:0,pro:sec('장점','단점|먼저 고칠'),con:sec('단점','먼저 고칠|장점')}}
function worEvalRes(t){const r=worEvalParse(t);return {avg:r.score?'평점 '+r.score+' / 10'+(r.score>=9?' · 목표 달성':' · 목표 9점까지 '+(9-r.score).toFixed(1)):'평점 — (AI 평가를 붙이면 채워집니다)',
 html:(r.pro||r.con)?`${r.pro?`<div class="wnote"><b>장점</b><p>${esc(r.pro).replace(/\n/g,'<br>')}</p></div>`:''}${r.con?`<div class="wnote"><b>단점</b><p>${esc(r.con).replace(/\n/g,'<br>')}</p></div>`:''}`:''}}
function worMsCheck(d,ms){ms=String(ms||'');if(!ms.trim())return '<p class="wsoft">원고를 붙여 넣으면 분량과 개요 반영을 점검합니다.</p>';
 const E=sermOf(d)||{},ch=ms.replace(/\s/g,'').length,rows=[];
 {const I=wSvcInfo(d),mm=String(I.len).match(/(\d+)(?:~(\d+))?/),lo=mm?+mm[1]:0,hi=mm?+(mm[2]||mm[1]):0,mn=Math.max(1,Math.round(ch/(typeof myCPM==='function'?myCPM():350))),okk=!lo||(mn>=lo*0.8&&mn<=hi*1.2);rows.push(['분량',ch.toLocaleString()+'자(공백 뺀 수) · 말로 약 '+mn+'분 (분당 '+(typeof myCPM==='function'?myCPM():350)+'자로 어림) · 목표 '+I.len,okk?'ok':'warn'])}
 const bk=String(E.text||'').match(/^[가-힣]+/);if(bk)rows.push(['본문 언급',ms.includes(bk[0])?'본문 책 이름이 원고에 나옵니다':'원고에 본문 책 이름이 없습니다 (「'+bk[0]+'」)',ms.includes(bk[0])?'ok':'warn']);
 const ol=wnArr(E.outline).map(x=>x.replace(/^\d+\s*[.)]\s*/,'').split(/\s*[—–-]\s*/)[0].trim()).filter(x=>x.length>=2);
 if(ol.length){const n=ol.filter(x=>ms.includes(x)).length;rows.push(['개요 반영','개요 단계 이름 '+n+'/'+ol.length+'개가 원고에 나옵니다 (이름을 바꿨다면 괜찮습니다)',n===ol.length?'ok':'warn'])}
 return `<table class="wevt"><tbody>${rows.map(([a,b,c])=>`<tr class="${c}"><th>${a}</th><td><b>${c==='ok'?'✓':'△'}</b> ${esc(b)}</td></tr>`).join('')}</tbody></table>`}
function worEvalHtml(d){const k=wKey(d),ms=LS.get('worMs_'+k,''),saved=LS.get('worEval_'+k,''),R=worEvalRes(saved);
 return `<h2 class="wh w3h" id="ws3"><b>3</b>작성된 설교 평가하기</h2><div class="rcl wcard wev">
  <p class="wsoft">2단계에서 쓴 원고를, 고른 방법론·구조에 맞게 내 AI가 점검하고 평가합니다. 원고를 대신 고쳐 쓰지는 않습니다.${ms?'':' <b>먼저 2단계에 원고를 쓰세요.</b>'}</p>
  <p class="wevsum"><span id="wevavg" class="wbadge">${R.avg}</span></p>
  <div id="wevres">${R.html}</div>
  <div class="bar"><button class="pill" data-wevai>${svg('search')}AI에게 평가 받기</button><button class="ghost" data-wevcopy>평가 질문만 복사</button></div>
  ${worAIStatus()}
  <details class="wdet"${saved?' open':''}><summary>AI 평가 답 붙여 넣기 (평점·장점·단점이 위에 나옵니다)</summary>
   <textarea data-wevsave rows="8" placeholder="AI가 준 평가표를 여기 붙이면 이 날 기록으로 남습니다">${esc(saved)}</textarea></details></div>`}
function worEvalPrompt(){const d=worDate(),k=wKey(d),ms=String(LS.get('worMs_'+k,'')||'').trim();if(!ms)return '';
 const E=sermOf(d)||{},I=wSvcInfo(d),f=worFormOf(),t=worStrOf(),ol=wnArr(E.outline);
 return `[설교 평가] ${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 · ${I.head}
예배: ${I.kind} · 목표 분량 ${I.len}
아래는 은퇴한 장로교 목사가 직접 완성한 설교 원고입니다. 원고를 평가해 주세요.
${E.text?'설교 본문: '+E.text+'\n':''}${E.title?'설교 제목: '+E.title+'\n':''}${f?'방법론: 「'+f[1]+'」 — '+f[3]+'\n':''}${t?'구조: 「'+t[1]+'」 — '+t[3]+'\n':''}${audLine()}${ol.length?'준비한 개요:\n'+ol.map(x=>'· '+x).join('\n')+'\n':''}
평가 기준 ${(I.crit?9:8)+(audList().length?1:0)}가지: 본문 충실도 / 구조(${t?'「'+t[1]+'」가 뼈대로 서 있는가':'원고 스스로의 구조가 분명한가'}) / 방법론(${f?'「'+f[1]+'」의 흐름을 따랐는가':'일관된 방식이 있는가'}) / 아하·반전 / 인사이트·감동 / 적용 / 고백 / 문장·전달(쉬운 말, 숨 쉬는 자리, 군더더기)${audCrit()}${I.crit?' / '+I.kind+' 예배에 맞음('+I.crit+', 분량 '+I.len+')':''}.
표로: 기준 | 평점(10점) | 장점 | 단점 | 개선 방안.
표 아래에 다음 제목을 한 줄에 하나씩 단독으로 쓰고 그 아래에 내용을 쓰세요(앱이 읽어 평점과 장단점을 채웁니다): 전체 평점 (이 제목 줄 바로 다음 줄에 8.5/10 같은 숫자 하나) / 장점 (이 설교 전체의 장점 두세 가지) / 단점 (단점 두세 가지) / 먼저 고칠 한 가지.
조건: 9점 이상을 목표로 솔직하게 점수를 매기고, 칭찬만 하지 말고 약한 곳을 구체적으로 짚어 주세요. 원고를 대신 고쳐 써서 돌려주지 말고 점검과 제안만 해 주세요. 제안은 목사의 문장 느낌과 뜻을 바꾸지 말고 「원래 → 제안」으로 보여 주세요. 성경 근거가 약한 곳이 있으면 짚어 주세요. 구원은 '받는' 것, 성경 인용 밖에서는 '떡' 대신 '빵', 「대림절」 대신 「대강절」로 씁니다. 한국어로.

[설교 원고]
${ms}`}
const WAI=[{id:'claude',n:'Claude',u:'https://claude.ai/new?q=',q:1},{id:'chatgpt',n:'ChatGPT',u:'https://chatgpt.com/?q=',q:1},{id:'gemini',n:'Gemini',u:'https://gemini.google.com/app',q:0},{id:'copilot',n:'Copilot',u:'https://copilot.microsoft.com/?q=',q:1},{id:'perplexity',n:'Perplexity',u:'https://www.perplexity.ai/search?q=',q:1},{id:'grok',n:'Grok',u:'https://grok.com/?q=',q:1}];
// 내 AI 연결 (2026-12-15): 키를 한 번 넣어 두면 앱에서 바로 실행
const WAPI={
 claude:{n:'Claude',url:'https://console.anthropic.com/settings/keys',model:'claude-sonnet-5-5',paid:1,steps:['아래 「키 만드는 곳 열기」를 눌러 Anthropic 콘솔에 로그인합니다. (Claude 구독과 별개의 계정 설정입니다)','「Create Key」를 누르고 이름을 아무거나 적습니다.','결제(크레딧) 설정을 하라고 나오면 설정합니다. 쓴 만큼만 요금이 나옵니다.','나온 긴 글자(키)를 복사해서 아래 칸에 붙여 넣고 「저장」을 누릅니다.']},
 chatgpt:{n:'ChatGPT',url:'https://platform.openai.com/api-keys',model:'gpt-4o',paid:1,steps:['아래 「키 만드는 곳 열기」를 눌러 OpenAI 플랫폼에 로그인합니다. (ChatGPT 구독과 별개입니다)','「Create new secret key」를 누릅니다.','결제 설정을 하라고 나오면 설정합니다. 쓴 만큼만 요금이 나옵니다.','나온 긴 글자(키)를 복사해서 아래 칸에 붙여 넣고 「저장」을 누릅니다. (키는 이때만 보입니다)']},
 gemini:{n:'Gemini',url:'https://aistudio.google.com/apikey',model:'gemini-2.5-flash',paid:0,steps:['아래 「키 만드는 곳 열기」를 눌러 구글 계정으로 로그인합니다.','「API 키 만들기(Create API key)」를 누릅니다.','나온 긴 글자(키)를 복사합니다.','아래 칸에 붙여 넣고 「저장」을 누릅니다.']}};
const wapiKey=id=>String(LS.get('wapiK_'+id,'')||'');
const wapiModel=id=>String(LS.get('wapiM_'+id,'')||(WAPI[id]||{}).model||'');
const ART=/claudeusercontent\.com$/.test(location.hostname);
const worConnected=id=>ART?id==='claude':!!(WAPI[id]&&wapiKey(id));
async function worRunAI(id,q){if(ART){let sm=null;try{sm=window.claude&&window.claude.use?await window.claude.use('sample'):null}catch(e){}
  if(!sm)throw new Error('이 화면에서 Claude를 부를 수 없습니다. 새로고침해 보거나 폰·j63cho.github.io/Chanyang-media 에서 해 주세요');
  try{const r=await sm(q,{modelTier:'complex',cache:false});if(!r||!r.text)throw new Error('Claude가 빈 답을 보냈습니다');return r.text}catch(e){throw new Error(e&&e.code==='not_granted'?'Claude 사용 허락이 필요합니다. 다시 누르고 허락해 주세요':e&&e.code==='rate_limited'?'잠시 뒤 다시 눌러 주세요 (사용 한도)':(e&&e.message)||'Claude 호출 실패')}}const key=wapiKey(id),model=wapiModel(id),ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),150000);let r;
 try{
  if(id==='claude')r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:16000,messages:[{role:'user',content:q}]})});
  else if(id==='chatgpt')r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json','authorization':'Bearer '+key},body:JSON.stringify({model,messages:[{role:'user',content:q}]})});
  else r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:q}]}]})});
 }catch(e){throw new Error(e.name==='AbortError'?'시간이 너무 오래 걸렸습니다. 다시 눌러 주세요':'AI에 닿지 못했습니다. 인터넷을 확인하고, 오른쪽 미리보기 화면이면 폰이나 배포 사이트에서 해 보세요')}finally{clearTimeout(tm)}
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const m=j&&j.error?(j.error.message||j.error):r.status;throw new Error((r.status===401||r.status===403?'키가 맞지 않거나 권한이 없습니다. ':r.status===404?'모델 이름을 확인해 주세요. ':r.status===429?'사용 한도나 잔액을 확인해 주세요. ':'')+String(m).slice(0,160))}
 const txt=id==='claude'?(j.content||[]).filter(x=>x.type==='text').map(x=>x.text||'').join(''):id==='chatgpt'?(((j.choices||[])[0]||{}).message||{}).content:((((j.candidates||[])[0]||{}).content||{}).parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join('');
 if(!txt){const why=id==='claude'?j.stop_reason:id==='chatgpt'?(((j.choices||[])[0]||{}).finish_reason||(((j.choices||[])[0]||{}).message||{}).refusal):((((j.candidates||[])[0]||{}).finishReason)||((j.promptFeedback||{}).blockReason));
  throw new Error('AI가 빈 답을 보냈습니다 ('+(WAPI[id]||{}).n+' · '+model+' · 이유: '+(why||'모름')+') '+JSON.stringify(j).slice(0,160))}
 return txt}
function worConnSheet(id){const a=WAPI[id];if(!a)return;const has=!!wapiKey(id);
 sheet(`<h3>${a.n} 연결하기</h3>
 <p class="wsoft">처음 한 번만 하면 됩니다. 연결하면 버튼 한 번으로 설교 노트에 개요와 자료가 채워집니다. ${id==='gemini'?'AI가 아직 없다면 Gemini가 시작하기 쉽습니다(무료 한도가 있습니다).':''}</p>
 <p><a class="pill" href="${a.url}" target="_blank" rel="noopener">키 만드는 곳 열기</a></p>
 <ol class="wconn">${a.steps.map(x=>`<li>${x}</li>`).join('')}</ol>
 <label class="wevl">키 붙여 넣기<input id="wkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${has?'이미 저장되어 있습니다 (바꾸려면 새로 붙여 넣기)':'여기에 붙여 넣기'}"></label>
 <label class="wevl">모델 이름 (보통 그대로 두세요)<input id="wmodel" value="${esc(wapiModel(id))}"></label>
 <p class="wsoft">${a.paid?'API는 구독과 별도로, 쓴 만큼 요금이 나옵니다. ':'무료 한도가 있고 넘으면 안내가 나옵니다. '}키는 이 기기에만 저장되고 앱 서버로 보내지 않습니다. 질문 내용은 ${a.n} 쪽으로 바로 갑니다. 키를 남에게 보이지 마세요.</p>
 <div class="bar"><button class="pill" data-wconnsave="${id}">저장</button>${has?`<button class="ghost" data-wconnoff="${id}">연결 끊기</button>`:''}<button class="ghost" data-close>닫기</button></div>`)}
function worApplyAI(t){const o=wnSplit(t);if(!Object.keys(o).length)return false;const k='worNote_'+wKey(worDate()),old=LS.get(k,null)||{},n=old.text?{text:old.text}:{};const tc=o.titlec;delete o.titlec;Object.assign(n,o);
 if(tc&&!n.title){const x=(tc.split('\n').map(y=>y.trim()).find(Boolean)||'').replace(/^[\d.)\s·-]+/,'').replace(/^[「『"“]|[」』"”]$/g,'').trim();if(x)n.title=x}
 LS.set(k,n);try{wvSave(k.slice(8),1)}catch(x){}return true}
const worAIStatus=()=>{if(ART)return `<p class="wsoft">이 화면에서는 목사님의 Claude 계정으로 바로 실행됩니다 ✓ (키 필요 없음)</p>`;const id=worAI(),a=WAPI[id],nm=(WAI.find(x=>x.id===id)||{}).n||id;
 if(!a)return `<p class="wsoft">${nm}는 앱에서 바로 실행되지 않아, 열어서 붙여 넣는 방식으로 씁니다. Claude·ChatGPT·Gemini를 연결하면 버튼 한 번으로 실행됩니다. <button class="lnk" data-wconn="gemini">AI가 없으신가요? 연결 안내</button></p>`;
 return worConnected(id)?`<p class="wsoft">${a.n} 연결됨 ✓ <button class="lnk" data-wconn="${id}">설정</button> · <button class="lnk" data-waiopen>다른 AI로 바꾸기</button></p>`:`<p class="wsoft">${a.n}는 아직 연결되지 않았습니다. <button class="lnk" data-wconn="${id}">${a.n} 연결하기</button> <button class="lnk" data-wconn="gemini">AI가 없으신가요?</button></p>`};
const worAI=()=>{if(typeof ART!=='undefined'&&ART)return 'claude';const v=worAI0();return WAPI[v]?v:'claude'};
const worAI0=()=>LS.get('worAI','claude');
// 이번 주 카드 + 4단계 띠 (2026-12-15 목사님 선택 1·2)
function worTop(d,k,E,rd,cn,cc,ds,W){const st=worState(),own=isOwner();
 const title=(E&&E.title)||st.title||'',txt=(E&&E.text)||((rd.find(x=>x[0]==='복음')||rd[0]||['',''])[1]);
 const hy=[];if(W)for(const e of W.entries)for(const r of e[2]){const t=wkRefTrack(r),sx=WK.s[String(r)];
  hy.push(t?`<button class="rsong" data-rclplay="${esc(t.album.id)}|${esc(t.n)}">${svg('play')}${esc(label(t))}</button>`:`<span class="rsong soon">${esc(sx?sx[0]:r)} · 준비 중</span>`)}
 const hasOrd=!!(E&&E.order&&E.order.length)||(st.items||[]).some(x=>x.v);
 const steps=[['ws1','① 본문',rd.length>0,'scroll']];
 if(own)steps.push(['ws2','② 설교 준비',!!(st.title||st.focus||E),'scroll']);
 steps.push(['ws3',own?'③ 설교 노트':'② 설교 노트',!!E,'scroll']);if(own)steps.push(['ws4','④ 설교 평가',!!LS.get('worMs_'+worKey(d),''),'scroll']);steps.push(['wp',own?'⑤ 순서지':'③ 순서지',hasOrd,'print'],['ws5','기록',false,'scroll']);
 const done=steps.filter(x=>x[2]).length,all=steps.length-1;
 const badge=done===all?'준비 완료':done?`준비 중 ${done}/${all}`:'시작 전';
 return `<div class="rcl wcard wsum" id="ws1"><div class="rclh"><span class="chip">${ds}</span><span class="chip soft">${esc(k.name||'')}</span><span class="chip wcol" style="--lc:${cc}">절기색 ${cn}</span><span class="chip wbadge ${done===all?'ok':''}">${badge}</span></div>
  <h3>${title?'「'+esc(title)+'」':'설교 제목 미정'}</h3>
  <ul>${txt?`<li><small>설교 본문</small><button class="bref" data-bref="${esc(txt)}" data-btitle="${esc(title||k.name||'')}">${esc(txt)}</button></li>`:''}
  ${(()=>{const pk=worPas(txt),cur=wKey(d),o=pk?worArchive().find(x=>x.k!==cur&&worPas(x.text)===pk):null;return o?`<li><small>같은 본문 지난 설교</small><button class="bref" data-wk52go="${o.k}">${o.k.slice(-5).replace('-','/')} ${o.title?'「'+esc(o.title)+'」':''}</button></li>`:''})()}
  ${hy.length?`<li><small>찬송</small><div class="rclsongs">${hy.slice(0,3).join('')}</div></li>`:''}</ul></div>
 <div class="wsteps">${steps.map(([id,l,ok,m])=>`<button class="${ok?'ok':''}${LS.get('worFocusOn',0)&&id!=='wp'&&id.slice(2)===String(LS.get('worStep','1'))?' cur':''}" ${m==='print'?'data-wprint':'data-wsgo="'+id+'"'}>${ok?'✓ ':''}${l.replace(/^[①②③④⑤] /,'')}</button>`).join('')}</div>`}
// 개요 여러 개 저장·불러오기·삭제 (방법론·구조마다 다른 개요)
const wvList=k=>LS.get('worVers_'+k,[])||[];
function wvSave(k,auto){const n=LS.get('worNote_'+k,null);if(!n||!(n.title||WNF.some(f=>n[f[0]])))return false;const L=wvList(k),js=JSON.stringify(n);
 if(L.some(v=>JSON.stringify(v.n)===js))return 'same';L.unshift({id:Date.now().toString(36),at:Date.now(),form:worForm(k),str:worStr(k),n:JSON.parse(js),auto:auto?1:0});LS.set('worVers_'+k,L.slice(0,30));return true}
function worVerHtml(d){const k=wKey(d),L=wvList(k),cur=JSON.stringify(LS.get('worNote_'+k,null));if(!L.length)return '';
 const fm=v=>{const t=new Date(v.at);return `${t.getMonth()+1}/${t.getDate()} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`};
 return `<details class="wdet wver" open><summary>저장한 개요 ${L.length}개</summary>${L.map(v=>{const f=WFORM.find(x=>x[0]===v.form),t=WSTR.find(x=>x[0]===v.str),on=JSON.stringify(v.n)===cur;
  return `<div class="wvrow${on?' on':''}"><div class="wvt"><b>${esc(v.n.title||'제목 없음')}</b>${on?' <small>· 지금 보는 개요</small>':''}<br><small>${esc([f&&f[1],t&&t[1]].filter(Boolean).join(' · ')||'방법론·구조 없음')} · ${fm(v)}</small></div><div class="wvb">${on?'':`<button class="ghost" data-wvload="${v.id}">불러오기</button>`}<button class="ghost" data-wvdel="${v.id}">삭제</button></div></div>`}).join('')}</details>`}
function worWriteForm(d,E,note){const hasS=!!(SERM&&SERM.days&&wSvc()==='sun'&&SERM.days[worKey(d)]),n=wnMine(d),mine=!!(n.title||WNF.some(f=>n[f[0]]));
 if(E&&!E._mine)return `<p class="wsoft wresh">아래는 이 날 원래 써 둔 설교 노트입니다. 위 「개요·자료 만들기」를 누르면 원래 노트는 그대로 두고 새 개요가 여기에 나옵니다.${mine?' <button class="lnk" data-wnnew>내 새 개요 보기</button>':''}</p>${note}${worVerHtml(d)}`;
 const v=x=>esc(n[x]||'');
 const bar=`<div class="bar">${mine?`<button class="pill" data-wvsave>이 개요 저장</button><button class="ghost" data-wndel>화면 비우기</button>`:''}${hasS?`<button class="ghost" data-wnorig>원래 노트 보기</button>`:''}</div>`;
 return `${mine?note:`<p class="wsoft wresh">아직 개요가 없습니다. 위 「개요·자료 만들기」를 누르면 여기에 개요와 자료가 나옵니다.</p>`}
 ${mine||hasS?bar:''}${worVerHtml(d)}
 ${mine?`<details class="wdet"><summary>개요 직접 고치기</summary>
 <label>설교 제목<input data-wn="title" value="${v('title')}" placeholder="예: 구름 타고 오실 인자"></label>
 <label>설교 본문 (비우면 복음 본문)<input data-wn="text" value="${v('text')}" placeholder="예: 눅 21:25-36"></label>
 ${WNF.map(([f,l])=>`<label>${l}${f==='apply'?' (줄마다 하나씩)':''}<textarea data-wn="${f}" rows="${f==='apply'||f==='outline'?4:2}">${v(f)}</textarea></label>`).join('')}</details>`:''}
 ${worConnected(worAI())?'':`<details class="wdet"><summary>AI를 연결하지 않고 쓰기 (답 붙여 넣기)</summary><p class="wsoft">「질문만 복사」로 AI에게 물은 뒤, 받은 답을 여기 붙여 넣으면 위처럼 정리됩니다.</p><textarea data-wnpaste rows="5" placeholder="AI가 준 답을 붙여 넣으세요"></textarea><div class="bar"><button class="pill" data-wnsplit>정리하기</button></div></details>`}`}
// 설교 기록·검색 (2026-12-15 목사님 선택 5): 설교 노트(sermons.json) + 이 기기에서 쓴 노트
function worArchive(){const m={};
 if(SERM&&SERM.days)for(const k in SERM.days){const E=SERM.days[k];m[k]={k,title:E.title||'',text:E.text||'',name:E.name||''}}
 try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i),mm=key.match(/^worNote_((?:dawn|wed|fri|sp)-)?(\d{4}-\d\d-\d\d)$/);if(!mm)continue;const dk=(mm[1]||'')+mm[2];let n=null;try{n=LS.get('worNote_'+dk,null)}catch(e){}
  if(n&&(n.title||n.text)&&!m[dk])m[dk]={k:dk,title:n.title||'',text:n.text||'',name:(mm[1]?wSvcName(mm[1].slice(0,-1))+' · ':'')+'내 노트'}}}catch(e){}
 return Object.values(m).sort((a,b)=>a.k.slice(-10)<b.k.slice(-10)?1:-1)}
const worPas=t=>{const m=String(t||'').match(/^([가-힣]+)\s*(\d+)/);return m?m[1]+m[2]:''};
function worArcList(q){const a=worArchive(),f=String(q||'').trim().toLowerCase();
 const r=f?a.filter(x=>(x.title+' '+x.text+' '+x.name+' '+x.k).toLowerCase().includes(f)):a;
 return r.length?r.map(x=>{const dt=new Date(x.k.slice(-10)+'T12:00:00');return `<button class="wk52row" data-wk52go="${x.k}"><small>${dt.getMonth()+1}/${dt.getDate()}</small><b>${x.title?'「'+esc(x.title)+'」':'(제목 없음)'}</b><span>${esc(x.text)}${x.name?' · '+esc(x.name):''}</span></button>`}).join(''):'<p class="wsoft">찾는 설교가 없습니다.</p>'}
function worArcHtml(d){const n=worArchive().length;
 return `<h2 class="wh" id="ws5">설교 기록</h2><div class="rcl wcard"><p class="wsoft">설교 노트 ${n}편 · 제목, 본문, 날짜로 찾습니다. 누르면 그 주일로 갑니다.</p>
 <input data-wsearch placeholder="예: 누가복음, 인자, 12/20" style="width:100%;padding:10px;font:inherit;border:1px solid var(--line,#ccc);border-radius:10px;background:transparent;color:inherit">
 <div class="wk52list" id="wslist" style="margin-top:8px">${worArcList('')}</div>
 <div class="bar"><button class="ghost" data-wlistprint>설교 목록 인쇄·PDF</button></div></div>`}
function worArcPrintHtml(){const a=worArchive().slice().reverse();
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>설교 목록</title><style>body{font-family:"Noto Serif KR",serif;max-width:680px;margin:32px auto;padding:0 20px;color:#222;line-height:1.7}h1{font-size:24px}table{width:100%;border-collapse:collapse}td{padding:7px 6px;border-bottom:1px solid #ddd;vertical-align:top}td:first-child{white-space:nowrap;width:70px;color:#555}.f{color:#888;font-size:12px;margin-top:24px}</style>
 <h1>설교 목록</h1><table>${a.map(x=>{const dt=new Date(x.k.slice(-10)+'T12:00:00');return `<tr><td>${dt.getFullYear()}.${dt.getMonth()+1}.${dt.getDate()}</td><td><b>${x.title?'「'+esc(x.title)+'」':'(제목 없음)'}</b><br>${esc(x.text)}${x.name?' · '+esc(x.name):''}</td></tr>`}).join('')}</table><p class="f">설교 동역자</p><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}
function worShell(){const d=worDate(),k0=rclKey(d)||{y:'?',key:'',name:'평일'},I=wSvcInfo(d),v=I.v,k=v==='sun'?k0:Object.assign({},k0,{name:I.head}),[cn,cc]=litColor(k0.key),s=worState(),E=sermOf(d);
 const ds=`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`,W=wkPick(d);
 const txt=I.txt;
 const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const dbar=`<div class="rcl wcard wdbar">${1?`<div class="wpick wsvc">${WSVC.map(([id,n])=>`<button class="${id===v?'on':''}" data-wsvc="${id}">${n}</button>`).join('')}</div>`:''}<div class="wdrow"><button class="ghost" data-wgo="${v==='dawn'||v==='sp'?-1:-7}" aria-label="앞으로">◀</button><input type="date" data-wdate value="${iso}" aria-label="날짜 고르기"><button class="ghost" data-wgo="${v==='dawn'||v==='sp'?1:7}" aria-label="뒤로">▶</button><button class="ghost" data-wgo="0">${{sun:'이번 주일',dawn:'오늘',wed:'이번 수요일',fri:'이번 금요일',sp:'오늘'}[v]}</button></div>
 <div class="wdrow"><b>${ds}</b><span class="chip soft">${esc(k.name||'')}</span><span class="chip wcol" style="--lc:${cc}">절기색 ${cn}</span><span class="wdsp"></span><button class="ghost" data-wfont="-1" aria-label="글자 작게">가-</button><button class="ghost" data-wfont="1" aria-label="글자 크게">가+</button></div></div>`;
 const note=worNoteCard(d,k,E,cn,cc,ds,W).replace('<h2 class="wh" id="ws3">설교 노트</h2>','');
 if(0)return `<section class="bible wor wf${LS.get('worFont',0)}">${dbar}${note}</section>`;
 return `<section class="bible wor wf${LS.get('worFont',0)}">${dbar}
 <nav class="w3nav"><button data-wjump="ws1"><b>1</b>개요·자료 만들기</button><button data-wjump="ws2"><b>2</b>설교 작성하기</button><button data-wjump="ws3"><b>3</b>설교 평가하기</button></nav>
 <div data-ws="1"><h2 class="wh w3h" id="ws1"><b>1</b>${v==='sun'?'':esc(I.kind)+' '}설교 준비 — 개요·자료 만들기</h2>
 <div class="rcl wcard">
  <p class="wsoft">이 앱은 설교를 대신 만들지 않고, 설교의 완성을 돕습니다. 본문과 설교 설계(방법론·구조)를 고르고 「개요·자료 만들기」를 누르면 연결한 내 AI가 개요와 자료(후보와 재료)를 만들어 아래 노트에 넣습니다.</p>
  ${wSvcPick(d,I)}
  <p class="wsel">${esc(txt||'(본문을 정해 주세요)')}${v!=='sun'?` <small class="wsoft">· ${esc(I.kind)} · ${esc(I.len)}</small>`:''}</p>
  <label>강조하고 싶은 점 (있으면)<textarea data-wf="focus" rows="2" placeholder="예: 기다림이 아니라 오심 — 강림의 기쁨">${esc(s.focus||'')}</textarea></label>
  <p class="wsoft" style="margin:.6rem 0 .3rem">설교 설계 <small>(고르면 AI 질문과 평가에 반영됩니다)</small></p>
  <div class="wdesign">${worPickRow('방법론',WFORM,worForm(),'data-wform',[[0,'형식'],[10,'이름 있는 방법']])}${worPickRow('구조',WSTR,worStr(),'data-wstr')}${audRow()}</div>
  ${worConnected(worAI())&&!LS.get('worAIOpen',0)?'':`<p class="wsoft" style="margin:.6rem 0 .3rem">사용할 AI 연결 <small>(한 번만 연결하면 됩니다)</small></p>
  <div class="wpick">${WAI.filter(a=>WAPI[a.id]).map(a=>`<button class="${a.id===worAI()?'on':''}" data-wai="${a.id}">${a.n}${worConnected(a.id)?' ✓':''}</button>`).join('')}</div>`}
  ${worAIStatus()}
  <div class="bar"><button class="pill" data-wclaude>${svg('search')}개요·자료 만들기</button>${worConnected(worAI())?'':'<button class="ghost" data-wcopy>질문만 복사</button>'}</div>${(()=>{const r=LS.get('worRun_'+wKey(d),null);return r?`<p id="wrunmsg" class="wrun ${r.ok?'ok':'bad'}">${r.ok?'✓':'✗'} ${esc(r.m)}${r.ok?' <button class="lnk" data-wjump="wsnote">보러 가기 ↓</button>':''}</p>`:''})()}</div>
 <div id="wsnote" class="wres">${worWriteForm(d,E,note)}</div></div>
 <div data-ws="2"><h2 class="wh w3h" id="ws2"><b>2</b>개요·자료로 설교 작성하기</h2>${worMsHtml(d,E)}</div>
 <div data-ws="3">${worEvalHtml(d)}</div>
 <details class="wdet warc"><summary>지난 설교 기록 보기</summary>${worArcHtml(d)}</details>
 </section>`}
function worMsHtml(d,E){const k=wKey(d),ms=LS.get('worMs_'+k,''),ol=wnArr(E&&E.outline);
 return `<div class="rcl wcard"><p class="wsoft">1단계의 개요와 자료를 바탕으로 설교를 직접 쓰세요. 다른 곳(워드 등)에서 쓴 원고를 붙여 넣어도 됩니다. 쓰는 대로 이 기기에 저장됩니다.</p>
 ${ol.length?`<div class="wolbox"><p class="wsoft"><b>${esc(E.title?'「'+E.title+'」 개요':'개요')}</b></p><ol>${ol.map(x=>`<li>${esc(x.replace(/^\d+\s*[.)]\s*/,''))}</li>`).join('')}</ol></div>`:`<p class="wsoft">아직 개요가 없습니다. 먼저 1단계에서 개요·자료를 만드세요.</p>`}
 <label class="wevl">내 설교 원고<textarea data-wms rows="14" placeholder="여기에 설교를 쓰거나 붙여 넣으세요">${esc(ms)}</textarea></label>
 <div id="wmsinfo">${worMsCheck(d,ms)}</div></div>`}
function worOutlineAsk(){const f=worFormOf(),t=worStrOf();
 return '설교 개요: '+(t?'「'+t[1]+'」 구조의 뼈대 순서대로 단계 이름과 한 문장씩(예: 「1. 단계 이름 — 그 단계의 핵심 한 문장」), ':'본문에 맞는 뼈대를 세워 단계마다 한 문장씩, ')+(f?'「'+f[1]+'」 방법론의 흐름을 따르게, ':'')+'5~7줄로 써 주세요.\n'}
function worPrompt(){const d=worDate(),I=wSvcInfo(d),rd=I.rcl?I.list:[],s=worState(),txt=I.txt;
 return `[설교 준비] ${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 · ${I.head}
설교 본문: ${txt}
${rd.length?'함께 읽는 본문: '+rd.map(x=>(x[1].startsWith(x[0].replace(/ [①②]/,''))?x[1]:x[0]+' '+x[1])).join(' / ')+'\n':''}${I.det?'예식 정보: '+I.det+'\n':''}${(s.title||LS.get('worPlanT_'+wKey(d),''))?'설교 제목: '+(s.title||LS.get('worPlanT_'+wKey(d),''))+'\n':''}${s.focus?'강조하고 싶은 점: '+s.focus+'\n':''}
위 본문으로 ${I.kind} 설교의 개요와 자료를 준비해 주세요. 설교 분량은 ${I.len} 기준입니다.${I.guide?' '+I.guide+'.':''} 설교는 제가 직접 완성합니다. 완성된 설교문이나 원고를 대신 써 주지 말고, 제가 고를 수 있는 뼈대와 재료(후보)만 주세요. 아하·반전·인사이트·감동·적용·고백은 완성된 문장이 아니라 후보와 재료로 한두 줄씩 주세요.
- 먼저 본문의 문맥(앞뒤 장)과 흐름을 짧게
- 아하·반전·인사이트·감동·적용·고백 여섯 단계로 전개: 아하(본문에서 새롭게 보이는 점), 반전(뜻밖에 뒤집히는 장면), 인사이트(함께 읽는 본문과 만나는 깊은 뜻, 성경 근거 구절과 함께), 감동(듣는 이의 삶에 닿는 자리), 적용(이번 주 실천 세 가지), 고백(짧은 기도)
- 예화 2~3개: 실화만 쓰고 출처를 밝히기 (지어낸 예화는 쓰지 않음, 사실인지 확실하지 않으면 「확인 필요」라고 표시)
- 여러 견해를 다 늘어놓지 말고, 구분이 필요하면 성경 근거로 분명하게
${I.tie?'- 절기('+I.tie+')와 이어지는 점\n':''}${worFormOf()?'- 설교 방법론: '+worFormOf()[3]+'으로 구성\n':''}${worStrOf()?'- 설교 구조: '+worStrOf()[3]+'\n':''}${audAsk()}- 설교 제목 후보 세 가지
${(()=>{const pk=worPas(txt),cur=wKey(d),o=pk?worArchive().find(x=>x.k!==cur&&worPas(x.text)===pk):null;return o?'- 같은 본문으로 한 지난 설교 「'+(o.title||'제목 없음')+'」('+o.k+')와 겹치지 않는 새 각도로\n':''})()}- 표현: 구원은 '받는' 것, 성경 인용 밖에서는 '떡' 대신 '빵', 「대림절」 대신 「대강절」
은퇴한 장로교 목사의 설교 준비를 돕는 형식으로, 한국어로.
${worOutlineAsk()}형식: 아래 제목을 한 줄에 하나씩 단독으로 쓰고 그 아래에 내용을 써 주세요(앱이 제목을 보고 칸에 나눕니다): 제목 후보 / 설교 개요 / 문맥과 흐름 / 아하 / 반전 / 인사이트 / 감동 / 적용 / 고백 / 예화${I.tie?' / 절기와 이어지는 점':''}. 적용은 1. 2. 3. 번호로.`}
function worOrderText(){const d=worDate(),k=rclKey(d)||{name:''},rd=worReadings(k),s=worState();
 const read=rd.filter(x=>!/시편/.test(x[0])||!rd.some(y=>/구약/.test(y[0]))).filter(x=>!/②/.test(x[0])).map(x=>x[1]).join(' · ');
 return {d,k,s,rows:s.items.map(it=>[it.t,it.v||(it.t.includes('봉독')?read:it.t==='설교'?(s.title||''):'')])}}
function worPrintHtml(){const {d,k,s,rows}=worOrderText();
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc((s.church||'주일')+' 예배 순서')}</title><style>body{font-family:"Noto Serif KR",serif;max-width:640px;margin:32px auto;padding:0 20px;color:#222}h1{text-align:center;font-size:26px;margin:0}p.c{text-align:center;color:#555;margin:6px 0 22px}table{width:100%;border-collapse:collapse;font-size:17px}td{padding:9px 6px;border-bottom:1px dotted #bbb;vertical-align:top}td:first-child{width:38%;font-weight:700}.f{text-align:center;color:#777;font-size:13px;margin-top:26px}@media print{body{margin:0 auto}}</style>
 <h1>${esc(s.church||'')} ${wSvcName()} 예배</h1><p class="c">${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 · ${esc(k.name||'')}${s.preacher?' · 설교 '+esc(s.preacher):''}</p>
 <table>${rows.map(([t,v])=>`<tr><td>${esc(t)}</td><td>${esc(v)}</td></tr>`).join('')}</table><p class="f">설교 동역자</p><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}
function worShareText(){const {d,k,s,rows}=worOrderText();return `${s.church||''} ${wSvcName()} 예배 — ${d.getMonth()+1}월 ${d.getDate()}일 ${k.name||''}\n`+rows.map(([t,v])=>`· ${t}${v?' — '+v:''}`).join('\n')}
async function worCopy(t){try{await navigator.clipboard.writeText(t);toast('복사했습니다');return true}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');toast('복사했습니다')}catch(_){toast('복사하지 못했습니다')}x.remove();return false}}
// ---------- 성경 읽기 (개역한글) ----------
let BIDX=null;const BCACHE={};let bpos=LS.get('bpos',{i:0,c:1});
async function bIndex(){if(BIDX)return BIDX;try{BIDX=await (await fetch('../bible/index.json')).json()}catch(e){}return BIDX}
async function bBook(i){if(BCACHE[i])return BCACHE[i];const r=await fetch(`../bible/${String(i+1).padStart(2,'0')}.json`);if(!r.ok)throw new Error('bible '+i);return BCACHE[i]=await r.json()}
// "이사야 58:1-9a, (9b-12)" "시편 42·43" "창세기 2:15-17; 3:1-7" "마가복음 11:1-11 또는 요한복음 12:12-16"
function bParse(s){const out=[];
 for(const opt of String(s).split(/ 또는 |; (?=[가-힣])/)){
  const m=opt.trim().match(/^([가-힣]+)(\([^)]*\))?(?: (.+))?$/);if(!m)continue;
  const i=BIDX.books.findIndex(b=>b[0]===m[1]);if(i<0){out.push({label:opt.trim(),missing:true});continue}
  const spec=(m[3]||'').replace(/[()]/g,'').replace(/(\d)[a-c]\b/g,'$1').replace(/\s+/g,' ').trim();
  const segs=[];let ch=null;
  if(spec&&!spec.includes(':')){for(const c of spec.split(/[·,]\s*/))if(+c)segs.push([+c,1,+c,999])}
  else for(let part of spec.split(/[;,]\s*/)){part=part.trim();if(!part)continue;
   let r=part.match(/^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/);
   if(r){ch=+r[1];const c2=r[3]?+r[3]:ch,v2=r[4]?+r[4]:+r[2];segs.push([ch,+r[2],c2,v2]);ch=c2;continue}
   r=part.match(/^(\d+)(?:-(\d+))?$/);
   if(r&&ch){segs.push([ch,+r[1],ch,r[2]?+r[2]:+r[1]]);continue}}
  if(segs.length)out.push({label:opt.trim(),i,segs})}
 return out}
function bVerses(B,segs){const multi=new Set(segs.flatMap(s=>[s[0],s[2]])).size>1,seen=new Set();let h='';
 for(const [c1,v1,c2,v2] of segs)for(let c=c1;c<=c2;c++){const vs=B.c[c-1]||[];const a=c===c1?v1:1,z=Math.min(c===c2?v2:vs.length,vs.length);
  for(let v=a;v<=z;v++){if(seen.has(c+':'+v))continue;seen.add(c+':'+v);h+=`<p class="bv"><sup>${multi?c+':':''}${v}</sup>${esc(vs[v-1])}</p>`}}
 return h}
async function bShow(ref,title){if(!await bIndex()){toast('성경을 열 수 없습니다');return}
 const ps=bParse(ref);let h=`<div class="bsheet"><h3>${esc(title||ref)}</h3>`;
 for(const p of ps){if(p.missing){h+=`<p class="bmiss">${esc(p.label)} — 개역한글(정경 66권)에는 없는 책입니다.</p>`;continue}
  try{const B=await bBook(p.i);h+=`<section class="bpass"><h4>${esc(p.label)}</h4>${bVerses(B,p.segs)}
  <button class="ghost bmore" data-bread="${p.i}|${p.segs[0][0]}">${svg('book')}${esc(B.n)} ${p.segs[0][0]}장 전체 읽기</button></section>`}catch(e){h+=`<p class="bmiss">${esc(p.label)} — 불러오지 못했습니다.</p>`}}
 h+=`<p class="bsrc">성경전서 개역한글판</p><button class="pill" data-close>닫기</button></div>`;sheet(h);$('#sheetIn').scrollTop=0}
document.addEventListener('paste',e=>{if(e.target.closest&&e.target.closest('[data-wnpaste]'))setTimeout(()=>{const b=document.querySelector('[data-wnsplit]');if(b&&wnSplit(e.target.value)&&Object.keys(wnSplit(e.target.value)).length)b.click()},120)});
document.addEventListener('input',e=>{const ms=e.target.closest&&e.target.closest('[data-wms]');if(ms){LS.set('worMs_'+wKey(worDate()),ms.value);const el=document.getElementById('wmsinfo');if(el)el.innerHTML=worMsCheck(worDate(),ms.value);return}const ev=e.target.closest&&e.target.closest('[data-wevsave]');if(ev){LS.set('worEval_'+wKey(worDate()),ev.value);const R=worEvalRes(ev.value),a=document.getElementById('wevavg'),h=document.getElementById('wevres');if(a)a.textContent=R.avg;if(h)h.innerHTML=R.html;return}const q=e.target.closest&&e.target.closest('[data-wsearch]');if(q){const l=document.getElementById('wslist');if(l)l.innerHTML=worArcList(q.value);return}const t=e.target.closest&&e.target.closest('[data-wn]');if(!t)return;const k='worNote_'+worKey(worDate()),n=LS.get(k,null)||{};n[t.dataset.wn]=t.value;LS.set(k,n)});
document.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-wconnsave]')){const id=b.dataset.wconnsave,kv=($('#wkey')||{}).value||'',mv=(($('#wmodel')||{}).value||'').trim();if(kv.trim())LS.set('wapiK_'+id,kv.trim());LS.set('wapiM_'+id,mv&&mv!==WAPI[id].model?mv:'');if(!wapiKey(id)){toast('키를 붙여 넣어 주세요');return}LS.set('worAI',id);$('#sheet').classList.remove('open');toast(WAPI[id].n+' 연결됨 ✓');try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wconnoff]')){const id=b.dataset.wconnoff;LS.set('wapiK_'+id,'');$('#sheet').classList.remove('open');toast(WAPI[id].n+' 연결을 끊었습니다');try{render()}catch(x){}return}
});
document.addEventListener('change',e=>{const g=e.target.closest&&e.target.closest('[data-wseqb],[data-wseqc],[data-wev],[data-wevname],[data-wdet],[data-wmin],[data-wcust]');if(g){const d=worDate(),k=wKey(d),v=wSvc();
  if(g.matches('[data-wseqb],[data-wseqc]')){const q=wSeq(v,d),nb=g.matches('[data-wseqb]')?g.value:q.s.b,nc=g.matches('[data-wseqc]')?Math.max(1,+g.value||1):(g.matches('[data-wseqb]')?1:q.s.c);LS.set('worSeq_'+v,{b:nb,c:nc,from:q.s.from})}
  else if(g.matches('[data-wev]')){LS.set('worEv_'+k,g.value);LS.set('worRef_'+k,0)}
  else if(g.matches('[data-wevname]'))LS.set('worEvName_'+k,g.value.trim());
  else if(g.matches('[data-wdet]'))LS.set('worDet_'+k,g.value.trim());
  else if(g.matches('[data-wmin]'))LS.set('worMin_'+k,+g.value||0);
  else if(g.matches('[data-wcust]'))LS.set('worTxt_'+k,g.value.trim());
  try{render()}catch(x){}return}
 const t=e.target.closest&&e.target.closest('[data-wdate]');if(!t||!t.value)return;const [y,m,dd]=t.value.split('-').map(Number);LS.set('worDate',new Date(y,m-1,dd,12).toISOString());try{render()}catch(x){}});
$('#view').addEventListener('click',async e=>{if(tab!=='prep')return;let b;
 if(b=e.target.closest('[data-wgo]')){const n=+b.dataset.wgo,v=wSvc();let d;
  if(v==='sun'){d=n?worDate():worSunday(new Date());if(n){if(d.getDay())d=n>0?worSunday(d):new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay(),12);else d.setDate(d.getDate()+n)}}
  else if(v==='dawn'||v==='sp'){const x=n?worDate():new Date();d=new Date(x.getFullYear(),x.getMonth(),x.getDate()+n,12)}
  else{const wd=v==='wed'?3:5,x=n?worDate():new Date();d=new Date(x.getFullYear(),x.getMonth(),x.getDate(),12);if(!n)d.setDate(d.getDate()+((wd-d.getDay()+7)%7));else if(d.getDay()!==wd)d.setDate(d.getDate()+(n>0?((wd-d.getDay()+7)%7):-((d.getDay()-wd+7)%7)));else d.setDate(d.getDate()+n)}
  LS.set('worDate',d.toISOString());render();return}
 if(b=e.target.closest('[data-wsvc]')){const v=b.dataset.wsvc;LS.set('worSvc',v);const x=worDate();let d=new Date(x.getFullYear(),x.getMonth(),x.getDate(),12);
  if(v==='sun')d=worSunday(d);else if(v==='wed'||v==='fri'){const wd=v==='wed'?3:5;d.setDate(d.getDate()+((wd-d.getDay()+7)%7))}
  LS.set('worDate',d.toISOString());render();return}
 if(b=e.target.closest('[data-wdawn]')){LS.set('worDawnMode',b.dataset.wdawn);render();return}
 if(b=e.target.closest('[data-wseqstart]')){const v=wSvc(),d=worDate(),q=wSeq(v,d),bb=($('[data-wseqb]')||{}).value||q.b,cc=Math.max(1,+(($('[data-wseqc]')||{}).value||1));LS.set('worSeq_'+v,{b:bb,c:cc,from:worKey(d)});toast(bb+' '+cc+'장부터 시작합니다');render();return}
 if(b=e.target.closest('[data-wtopic]')){const k=wKey(worDate());LS.set('worTopic_'+k,b.dataset.wtopic);LS.set('worRef_'+k,0);render();return}
 if(b=e.target.closest('[data-wref]')){LS.set('worRef_'+wKey(worDate()),+b.dataset.wref);render();return}
 if(b=e.target.closest('[data-wtext]')){LS.set('worText',b.dataset.wtext);render();return}
 if(e.target.closest('[data-wadd]')){const s=worState();s.items.push({t:'',v:''});worSave(s);render();return}
 if(b=e.target.closest('[data-wdel]')){const s=worState();s.items.splice(+b.dataset.wdel,1);worSave(s);render();return}
 if(e.target.closest('[data-wreset]')){if(!(await askYes('예배 순서를 처음 모양으로 되돌릴까요? (교회 이름·설교 제목은 그대로)')))return;const s=worState(),E=sermOf(worDate());s.items=E&&E.order?sermItems(E):WOR_ORDER.map(t=>({t,v:''}));worSave(s);render();return}
 if(e.target.closest('[data-wprint]')){const w=window.open('','_blank');if(!w){toast('새 창이 막혔습니다. 팝업 허용 후 다시 눌러 주세요');return}w.document.open();w.document.write(worPrintHtml());w.document.close();return}
 if(e.target.closest('[data-wshare]')){const t=worShareText();if(navigator.share){try{await navigator.share({text:t});return}catch(err){if(err&&err.name==='AbortError')return}}worCopy(t);return}
 if(e.target.closest('[data-wnsplit]')){const ta=document.querySelector('[data-wnpaste]');if(!worApplyAI(ta?ta.value:'')){toast('설교 개요·아하·반전 같은 제목을 찾지 못했습니다');return}toast('설교 노트에 넣었습니다');try{render()}catch(x){}return}
 if(e.target.closest('[data-wlistprint]')){const w=window.open('','_blank');if(!w){toast('새 창이 막혔습니다. 팝업 허용 후 다시 눌러 주세요');return}w.document.open();w.document.write(worArcPrintHtml());w.document.close();return}
 if(b=e.target.closest('[data-wfont]')){const v=Math.max(0,Math.min(3,(+LS.get('worFont',0))+(+b.dataset.wfont)));LS.set('worFont',v);try{render()}catch(x){}return}
 if(e.target.closest('[data-wfocus]')){LS.set('worFocusOn',LS.get('worFocusOn',0)?0:1);LS.set('worStep','1');try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wsgo]')){if(LS.get('worFocusOn',0)){LS.set('worStep',b.dataset.wsgo.slice(2));try{render()}catch(x){}window.scrollTo({top:0});return}const el=document.getElementById(b.dataset.wsgo);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(e.target.closest('[data-wai]')){const id=e.target.closest('[data-wai]').dataset.wai;LS.set('worAI',id);LS.set('worAIOpen',0);try{render()}catch(x){}if(WAPI[id]&&!worConnected(id))worConnSheet(id);return}
 if(e.target.closest('[data-waiopen]')){LS.set('worAIOpen',LS.get('worAIOpen',0)?0:1);try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wjump]')){const el=(b.dataset.wjump==='wsnote'&&document.querySelector('[data-ws="1"] .wserm'))||document.getElementById(b.dataset.wjump);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(e.target.closest('[data-wvsave]')){const r=wvSave(wKey(worDate()));toast(r==='same'?'이미 저장된 개요입니다':r?'개요를 저장했습니다':'저장할 개요가 없습니다');try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wvload]')){const k=wKey(worDate()),v=wvList(k).find(x=>x.id===b.dataset.wvload);if(!v)return;const c=LS.get('worNote_'+k,null);if(c&&!wvList(k).some(x=>JSON.stringify(x.n)===JSON.stringify(c))&&!(await askYes('지금 개요는 저장되지 않았습니다. 그래도 바꿀까요?')))return;LS.set('worNote_'+k,v.n);if(v.form!==undefined)LS.set('worForm_'+k,v.form);if(v.str!==undefined)LS.set('worStr_'+k,v.str);LS.set('worNew_'+k,1);toast('불러왔습니다');try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wvdel]')){if(!(await askYes('이 저장한 개요를 삭제할까요? 되돌릴 수 없습니다.')))return;const k=wKey(worDate());LS.set('worVers_'+k,wvList(k).filter(x=>x.id!==b.dataset.wvdel));toast('삭제했습니다');try{render()}catch(x){}return}
 if(e.target.closest('[data-wnnew]')){LS.set('worNew_'+wKey(worDate()),1);try{render()}catch(x){}const h=document.getElementById('wsnote');if(h)h.scrollIntoView({block:'start'});return}
 if(e.target.closest('[data-wnorig]')){LS.set('worNew_'+wKey(worDate()),0);try{render()}catch(x){}return}
 if(e.target.closest('[data-wndel]')){if(!(await askYes('지금 보는 개요를 화면에서 비울까요? (저장한 개요 목록과 설교 원고·평가는 남습니다)')))return;const k=wKey(worDate());LS.set('worNote_'+k,null);try{localStorage.removeItem('worNote_'+k)}catch(x){}LS.set('worNew_'+k,0);toast('지웠습니다');try{render()}catch(x){}return}
 if(e.target.closest('[data-wconn]')){worConnSheet(e.target.closest('[data-wconn]').dataset.wconn);return}
 if(b=e.target.closest('[data-wclaude]')){const id=worAI(),a=WAI.find(x=>x.id===id)||WAI[0];
  if(!WAPI[id]){const q=worPrompt();if(a.q){window.open(a.u+encodeURIComponent(q),'_blank');toast('답을 받으면 「AI 답 붙여 넣기」에 붙이세요')}else{worCopy(q);toast(a.n+'에 붙여 넣으세요 — 질문을 복사했습니다');window.open(a.u,'_blank')}return}
  if(!worConnected(id)){worConnSheet(id);return}
  const E0=sermOf(worDate());if(E0&&!E0._mine){if(!(await askYes('원래 노트는 그대로 두고 새 노트를 만들까요?')))return;LS.set('worNew_'+wKey(worDate()),1)}
  const old=b.innerHTML;b.disabled=true;b.textContent='만드는 중… (30초~1분)';let txt='';
  const rk='worRun_'+wKey(worDate()),tm=()=>{const t=new Date();return String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')};
  try{txt=await worRunAI(id,worPrompt());if(worApplyAI(txt)){LS.set(rk,{ok:1,m:tm()+' 개요와 자료를 만들었습니다. 바로 아래에 있습니다.'});txt=''}else LS.set(rk,{ok:0,m:tm()+' 답은 왔지만 제목을 찾지 못했습니다. 아래 「AI 답 붙여 넣기」 칸에 넣어 두었으니 「노트에 넣기」를 누르세요.'})}catch(x){LS.set(rk,{ok:0,m:tm()+' 만들지 못했습니다: '+x.message});try{render()}catch(y){}const r=document.getElementById('wrunmsg');if(r)r.scrollIntoView({behavior:'smooth',block:'center'});return}
  try{render()}catch(x){}
  const ta=document.querySelector('[data-wnpaste]');if(ta&&txt)ta.value=txt;const h=document.querySelector('[data-ws="1"] .wserm')||document.getElementById('wsnote');if(h)window.scrollTo({top:h.getBoundingClientRect().top+scrollY-80,behavior:'smooth'});return}
 if(e.target.closest('[data-wcopy]')){worCopy(worPrompt());return}
 if(e.target.closest('[data-wnprint]')){const E=sermOf(worDate());if(!E)return;const w=window.open('','_blank');if(!w){toast('새 창이 막혔습니다. 팝업 허용 후 다시 눌러 주세요');return}w.document.open();w.document.write(worNotePrintHtml(E));w.document.close();return}
 if(b=e.target.closest('[data-wstr]')){const kk='worStr_'+wKey(worDate());LS.set(kk,LS.get(kk,'')===b.dataset.wstr?'':b.dataset.wstr);try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wform]')){const kk='worForm_'+wKey(worDate());LS.set(kk,LS.get(kk,'')===b.dataset.wform?'':b.dataset.wform);try{render()}catch(x){}return}
 if(b=e.target.closest('[data-wevai]')){const q=worEvalPrompt(),id=worAI(),a=WAI.find(x=>x.id===id)||WAI[0];if(!q){toast('먼저 2단계에 설교 원고를 쓰세요');return}
  if(WAPI[id]){if(!worConnected(id)){worConnSheet(id);return}
   const old=b.innerHTML;b.disabled=true;b.textContent='평가하는 중… (30초~1분)';
   try{const t=await worRunAI(id,q);LS.set('worEval_'+wKey(worDate()),t);toast('평가를 받았습니다')}catch(x){toast(x.message);b.disabled=false;b.innerHTML=old;return}
   try{render()}catch(x){}const h=document.getElementById('ws3');if(h)h.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(a.q&&encodeURIComponent(q).length<=6000){window.open(a.u+encodeURIComponent(q),'_blank');toast('평가표를 받으면 「AI 평가 답 붙여 넣기」에 붙이세요')}else{worCopy(q);toast(a.n+'에 붙여 넣으세요 — 평가 질문을 복사했습니다');window.open(a.u.split('?')[0],'_blank')}return}
 if(e.target.closest('[data-wevcopy]')){const q=worEvalPrompt();if(!q){toast('먼저 2단계에 설교 원고를 쓰세요');return}worCopy(q);toast('평가 질문을 복사했습니다');return}
 if(e.target.closest('[data-wncopy]')){const E=sermOf(worDate());if(E)worCopy(worNoteText(E));return}
});
$('#view').addEventListener('input',e=>{if(tab!=='prep')return;const t=e.target;const s=worState();
 if(t.dataset.wf){s[t.dataset.wf]=t.value;worSave(s);return}
 if(t.dataset.wi!=null){const it=s.items[+t.dataset.wi];if(it){it[t.dataset.wk]=t.value;worSave(s)}}});
