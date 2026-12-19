{
// 찬양 듣기 — 앨범(catalog.json) + 내 곡(휴대폰 안 저장) + 재생 목록. 차 버튼·잠금 화면은 Media Session.
const $=s=>document.querySelector(s), au=$('#au');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=t=>{t=Math.max(0,t|0);return (t/60|0)+':'+String(t%60).padStart(2,'0')};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// ---------- 문제 기록: 에러가 나면 이 기기 안에만 적어 둠 (자동으로 보내지 않음) — 설정 → 문제 알리기 ----------
const ERR={list:LS.get('errlog',[]),add(m){this.list.push({t:new Date().toISOString().slice(0,19),b:String(window.BUILD||''),m:String(m).slice(0,300)});this.list=this.list.slice(-30);LS.set('errlog',this.list)}};
addEventListener('error',e=>ERR.add((e.message||'오류')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||'')));
addEventListener('unhandledrejection',e=>ERR.add('처리 안 된 오류: '+((e.reason&&e.reason.message)||e.reason)));
// 곡마다 rel(공개 시각, 예: 2026-11-29T07:00-05:00)이 있으면 그 시각 전에는 숨김
function relCut(){const now=Date.now();for(const a of CAT.albums||[])a.tracks=(a.tracks||[]).filter(t=>!t.rel||Date.parse(t.rel)<=now)}
let CAT={albums:[]}, tab='album', albumId=LS.get('album',null), openDesc=null;
let queue=[], qi=-1, repeat=LS.get('repeat','all'), shuf=LS.get('shuf',false), ver=LS.get('ver','B'), pick=null, mine=[], lists=LS.get('lists',[]), openList=null;
const urls={};
// ---------- 아이콘 (선 그림) ----------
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
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',svg(e.dataset.ic)));
const EQ='<span class="eq" aria-label="재생 중"><i></i><i></i><i></i></span>';

// ---------- 내 곡: IndexedDB (이 휴대폰 안에만) ----------
const DB={db:null,
 // 판 번호를 정하지 않고 열어, 저장 칸이 빠졌을 때만 판을 하나 올림. 늦게 열려도 내 곡을 다시 읽음(late)
 open(){return new Promise(r=>{let done=false;const fin=v=>{if(!done){done=true;r(v)}};setTimeout(()=>fin(false),6000);
  const go=ver=>{let q;try{q=ver?indexedDB.open('chanyang',ver):indexedDB.open('chanyang')}catch(e){return fin(false)}
   q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('songs'))d.createObjectStore('songs',{keyPath:'id'});if(!d.objectStoreNames.contains('off'))d.createObjectStore('off',{keyPath:'url'})};
   q.onblocked=()=>{try{toast('주찬양이 열린 다른 탭을 모두 닫고 이 탭을 새로고침해 주세요')}catch(e){}};
   q.onsuccess=()=>{const d=q.result;if(!d.objectStoreNames.contains('songs')||!d.objectStoreNames.contains('off')){const v=d.version+1;d.close();return go(v)}
    this.db=d;d.onversionchange=()=>{try{d.close()}catch(e){}this.db=null};const late=done;fin(true);if(late&&this.late)this.late()};
   q.onerror=()=>fin(false)};go(0)})},
 tx(m){return this.db.transaction('songs',m).objectStore('songs')},
 all(){return new Promise(r=>{if(!this.db)return r([]);const q=this.tx('readonly').getAll();q.onsuccess=()=>r((q.result||[]).map(o=>o.buf&&!o.blob?{...o,blob:new Blob([o.buf],{type:o.type||'audio/mpeg'})}:o));q.onerror=()=>r([])})},
 err:'',
 put1(o){return new Promise(r=>{try{const q=this.tx('readwrite').put(o);q.onsuccess=()=>r(true);q.onerror=()=>{this.err=(q.error&&q.error.name)||'error';r(false)}}catch(e){this.err=e.name||'error';r(false)}})},
 // 아이폰 사파리는 Blob을 그대로 못 넣는 때가 있어, 안 되면 바이트(ArrayBuffer)로 바꿔 다시 넣음
 async put(o){if(!this.db)await this.open();if(!this.db){this.err='nodb';return false}
  if(await this.put1(o))return true;
  try{if(o.blob){const buf=await o.blob.arrayBuffer();const {blob,...rest}=o;if(await this.put1({...rest,buf,type:o.blob.type||'audio/mpeg'}))return true}}catch(e){this.err=e.name||this.err}
  return false},
 del(id){return new Promise(r=>{if(!this.db)return r();const q=this.tx('readwrite').delete(id);q.onsuccess=q.onerror=()=>r()})}};

// ---------- 인터넷 없이 듣기: 앨범 음원·악보를 이 기기에 저장 ----------
const OFF={map:new Map(),job:null,
 key(u){try{return new URL(u,location.href).href}catch(e){return u}},
 has(u){return this.map.has(this.key(u))},
 url(u){if(!u)return u;const k=this.key(u),b=this.map.get(k);if(!b)return u;if(!urls['off:'+k])urls['off:'+k]=URL.createObjectURL(b);return urls['off:'+k]},
 ok(){return !!(DB.db&&DB.db.objectStoreNames.contains('off'))},
 load(){return new Promise(r=>{if(!this.ok())return r();const q=DB.db.transaction('off').objectStore('off').getAll();q.onsuccess=()=>{for(const o of q.result||[])this.map.set(o.url,o.blob);r()};q.onerror=()=>r()})},
 put(url,blob,tag){return new Promise(r=>{if(!this.ok())return r(false);const k=this.key(url);const q=DB.db.transaction('off','readwrite').objectStore('off').put({url:k,blob,tag});q.onsuccess=()=>{this.map.set(k,blob);r(true)};q.onerror=()=>r(false)})},
 del(url){return new Promise(r=>{if(!this.ok())return r();const k=this.key(url);const q=DB.db.transaction('off','readwrite').objectStore('off').delete(k);q.onsuccess=q.onerror=()=>{this.map.delete(k);if(urls['off:'+k]){URL.revokeObjectURL(urls['off:'+k]);delete urls['off:'+k]}r()}})},
 async json(u){try{const r=await fetch(u,{cache:'no-cache'});if(r.ok)return await r.json()}catch(e){}if(this.has(u))return JSON.parse(await this.map.get(this.key(u)).text());return (await fetch(u)).json()}};
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
// 앱 안에 이미 들어 있는 반주(local)는 앱에서는 저장할 필요 없음
const offNeeds=(a,v)=>!!(v&&(!v.local||!NATIVE)&&(a.media||v.local));
function offAudio(a,v){return a.tracks.map(t=>rawSrc({...t,album:a},v)).filter(Boolean)}
function offCount(a,v){const l=offAudio(a,v);return {n:l.filter(u=>OFF.has(u)).length,all:l.length}}
async function offPages(u,files){try{const S=JSON.parse(await OFF.map.get(OFF.key(u)).text());const np=Math.max(0,...S.m.map(q=>q[1]))+1;const base=u.slice(0,-6);
 for(let p=1;p<=np;p++){const f=base+'p'+p+'.webp';if(!files.includes(f)){files.push(f);OFF.job.total++}}}catch(e){}}
async function offSave(a,v){if(OFF.job)return;if(!OFF.ok()){if(DB.db){try{DB.db.close()}catch(e){}DB.db=null}await DB.open();await OFF.load()}if(!OFF.ok()){toast('이 기기에서는 저장할 수 없습니다 — 사파리는 설정 → Safari → Block All Cookies를 끄고 새로고침하세요');return}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 const tag=a.id+':'+v.id, files=offAudio(a,v);
 if(a.scores&&a.media)for(const t of a.tracks)if(a.scores===true||t.sc)files.push(`${a.media}/score/${String(t.n).padStart(2,'0')}/s.json`);
 OFF.job={tag,done:0,total:files.length,stop:false};render();
 const get=async u=>{for(let k=0;k<2;k++){try{const r=await fetch(u,{cache:'no-store'});if(r.ok)return await r.blob()}catch(e){}}return null};
 let fail=0;
 for(let i=0;i<files.length;i++){if(OFF.job.stop)break;const u=files[i];
  if(!OFF.has(u)){const b=await get(u);if(!b){fail++;ERR.add('저장 실패: '+u.slice(-40));if(fail>=3)break;continue}await OFF.put(u,b,tag)}
  if(u.endsWith('/s.json'))await offPages(u,files);
  OFF.job.done=i+1;const el=$('#offst');if(el)el.textContent=`저장하는 중… ${OFF.job.done} / ${OFF.job.total}`}
 const stopped=OFF.job.stop;OFF.job=null;render();
 toast(stopped?'저장을 멈췄습니다 (다시 누르면 이어서)':fail?'인터넷이 끊겨 일부를 못 받았습니다. 다시 누르면 이어서 저장합니다':`「${v.name}」 저장 끝 — 이제 인터넷 없이 들을 수 있습니다`)}
async function offDel(a,v){const tag=a.id+':'+v.id;const ks=[];
 await new Promise(r=>{const q=DB.db.transaction('off').objectStore('off').getAll();q.onsuccess=()=>{for(const o of q.result||[])if(o.tag===tag)ks.push(o.url);r()};q.onerror=()=>r()});
 for(const k of ks)await OFF.del(k);render();toast(`「${v.name}」 저장본을 지웠습니다`)}
const eulReul=w=>{const c=String(w).charCodeAt(String(w).length-1)-0xAC00;return c>=0&&c<11172&&c%28?'을':'를'};
function offBar(a){const v=verOf(a);if(a.nodl||!v||!offNeeds(a,v))return '';
 if(OFF.job&&OFF.job.tag===a.id+':'+v.id)return `<div class="offrow">${svg('save')}<span id="offst">저장하는 중… ${OFF.job.done} / ${OFF.job.total}</span><button class="ghost" data-offstop>그만</button></div>`;
 const c=offCount(a,v);
 if(c.n&&c.n===c.all)return `<div class="offrow on">${svg('save')}<span><b>「${esc(v.name)}」 저장됨</b><small>인터넷 없이 들을 수 있습니다</small></span><button class="ghost" data-offdel>지우기</button></div>`;
 return `<div class="offrow">${svg('save')}<span><b>인터넷 없이 듣기</b><small>「${esc(v.name)}」${eulReul(v.name)} 이 기기에 저장${c.n?` · ${c.n}/${c.all}곡 저장됨`:''} · 와이파이에서 · 약 ${Math.round(a.tracks.length*2.6)}MB</small></span><button class="pill" data-offsave ${OFF.job?'disabled':''}>저장하기</button></div>`}

// 내 앨범: 내 곡마다 앨범 이름(alb)을 붙여 묶음. 앨범 안은 파일 이름 차례(01, 02 … 10)로.
const NOALB='앨범 없는 곡';
let mineAlb=LS.get('mineAlb',null), addTo=null;
const byTitle=(a,b)=>a.title.localeCompare(b.title,'ko',{numeric:true});
const albOf=s=>s.alb||NOALB;
function mineAlbums(){const m=new Map();for(const s of mine){const k=albOf(s);if(!m.has(k))m.set(k,[]);m.get(k).push(s)}
 for(const l of m.values())l.sort(byTitle);
 if(m.has(NOALB)){const l=m.get(NOALB);m.delete(NOALB);m.set(NOALB,l)} return m}
function mineList(s){return mineAlbums().get(albOf(s))||[s]}

const album=id=>CAT.albums.find(a=>a.id===id);
function allTracks(){const m={};for(const a of CAT.albums)for(const t of a.tracks)m[t.id]={...t,album:a};for(const s of mine)m[s.id]=s;return m}
function verOf(a){return (a&&a.versions||[]).find(v=>v.id===ver)||(a&&a.versions||[])[0]}
function rawSrc(t,v){const a=t.album;v=v||(t.rv&&a&&(a.versions||[]).find(x=>x.id===t.rv&&(x.local||a.media)))||verOf(a);if(a&&v&&!v.local&&!v.own&&a.media) return `${a.media}/2ch/${String(t.n).padStart(2,'0')}_${v.id}.${a.ext||'m4a'}${t.av&&t.av[v.id]?'?v='+t.av[v.id]:''}`; return t.src}
function trackSrc(t){if(t.blob){if(!urls[t.id])urls[t.id]=URL.createObjectURL(t.blob);return urls[t.id]}
 if(partOn(t))return partUrl(t,'acc');
 return OFF.url(rawSrc(t))} // 기기에 저장된 곡이면 저장본으로 (인터넷 없이)
// 내려받기(웹 앱만): 곡 하나 = 지금 고른 반주 파일, 앨범 전체 = catalog의 zip
const canDL=a=>window.BUILD==='웹'&&!(a&&a.nodl);
function dlName(t,a){const v=verOf(a),src=rawSrc({...t,album:a}),ext=(src.split('?')[0].match(/\.(\w+)$/)||[])[1]||'m4a';
 return `${String(t.no||t.n).padStart(2,'0')} ${t.kind?t.kind+' ':''}${t.title}${v?' ('+v.name+')':''}.${ext}`.replace(/[\\/:*?"<>|]/g,'')}
function verBar(a){const vs=(a.versions||[]).filter(v=>v.local||a.media); if(vs.length<2)return '';
 return `<div class="verrow"><span class="lbl">반주 고르기</span><div class="seg" role="group" aria-label="반주 고르기">${vs.map(v=>`<button data-ver="${v.id}" aria-pressed="${verOf(a).id===v.id}">${esc(v.name)}</button>`).join('')}</div></div>`}
function shuffled(l,keep){const r=l.filter((_,i)=>i!==keep);for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return keep>=0?[l[keep],...r]:r}
function label(t){return t.album?`${String(t.no||t.n).padStart(2,'0')}. ${t.kind?t.kind+' ':''}「${t.title}」`:t.title}
function sub(t){if(t.rp){const v=t.album&&rawVer(t);return `주찬양 라디오 · ${t.rp}${v?' · '+v.name:''}`}
 if(!t.album)return t.alb?'내 곡 · '+t.alb:'내 곡';const v=verOf(t.album);return `${t.part||''} · ${partOn(t)?'성부 듣기 · ':v&&(t.album.versions||[]).length>1?v.name+' · ':''}${t.album.title}`}
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),1800)}

// ---------- 화면 ----------
function render(){ pickBar(); if(tab!=='bible'&&BREAD.on)bStop();
 navSel();
 const v=$('#view'); const cur=queue[qi];
 albTint(tab==='album'&&!lyrOpen?(album(albumId)||CAT.albums[0]):null);
 if(tab==='radio'){v.innerHTML=RMORE?radioMoreHtml():radioHtml();if(!RMORE)rsubTick();return}
 if(tab==='bible'){if(LS.get('bmode','bible')==='wor'){v.innerHTML=worShell();return}if(LS.get('bmode','bible')==='book'){v.innerHTML=bookShell();bookLoad();return}v.innerHTML=bibleShell();bibleLoad();return}
 if(tab==='album'){
  const AV=CAT.albums.filter(x=>!x.hidden),a=AV.find(x=>x.id===albumId)||AV[0]; if(!a){v.innerHTML='<p class="empty">앨범이 없습니다.</p>';return}
  albumId=a.id; let h=''; if(!cur&&a.cover){const pi=$('#pimg');if(pi&&pi.getAttribute('src')!==a.cover)pi.src=a.cover}
  if(AV.length>1) h+=`<div class="albwrap"><button class="albarr l" data-albarr="-1" aria-label="앞 앨범" hidden>‹</button><div class="albums" role="tablist">${AV.map(x=>`<button data-alb="${x.id}" role="tab" aria-pressed="${x.id===a.id}" title="${esc(x.title)}" style="--c:${albColor(x)}">${esc(x.badge||x.title.replace(/^(오라토리오|칸타타)\s*/,'').slice(0,2))}</button>`).join('')}</div><button class="albarr r" data-albarr="1" aria-label="더 많은 앨범" hidden>›</button></div>`;
  const total=a.tracks.reduce((s,t)=>s+(t.dur||0),0);
  h+=`<section class="hero"><img src="${esc(a.cover)}" alt="${esc(a.title)} 표지"><div><h1 class="atitle">${esc(a.title)}</h1><p>${esc(a.sub||'')}</p><p>${esc(a.artist||'')} · ${a.tracks.length}곡 · ${Math.round(total/60)}분</p><div class="bar" style="margin:0"><button class="pill" data-playalb="${a.id}">${svg('play')}차례로</button><button class="ghost" data-shufalb="${a.id}">${svg('shuffle')}섞어서</button>${canDL(a)&&a.zip?`<a class="ghost dlall" href="${esc(a.zip)}" download>${svg('download')}앨범 전체 내려받기</a>`:''}</div>${canDL(a)&&a.zip?`<p class="dlnote">${esc(a.zipNote||'')}</p>`:''}</div></section>${verBar(a)}${offBar(a)}`;
  if(a.lock&&!albOpen(a.id))h+=`<div class="bkbuy"><p>앞 ${a.lock.free}곡은 누구나 들을 수 있습니다. 나머지 곡은 구입하신 분이 <b>열쇠 코드</b>를 넣으면 열립니다. 주찬양 라디오에서는 모든 곡이 자유롭게 나옵니다.</p><div class="row">${a.lock.buy?`<a class="bkbuyb" href="${esc(a.lock.buy)}" target="_blank" rel="noopener">구입하기</a>`:''}<button class="ghost" data-albcode="${a.id}">열쇠 코드 넣기</button></div></div>`;
  let part=null; let GL=null;
  if(a.groups){const gm=LS.get('gmode','book');h+=`<div class="verrow"><span class="lbl">분류</span><div class="seg" role="group" aria-label="분류 보기">${a.groups.map(m=>`<button data-gmode="${m.key}" aria-pressed="${gm===m.key}">${esc(m.name)}</button>`).join('')}</div></div>`;
   const M=a.groups.find(m=>m.key===gm); if(M){const num=t=>+String(t.n||t.no).replace(/\D/g,''),used=new Set();M.groups.forEach(g=>g.nums&&g.nums.forEach(n=>used.add(n)));
    GL=M.groups.map(g=>({name:g.name,tr:a.tracks.filter(t=>g.rest?!used.has(num(t)):g.nums.includes(num(t)))})).filter(g=>g.tr.length)}}
  if(GL){const gm0=LS.get('gmode','book'),col=new Set(LS.get('gcol',[]));h+=`<div class="verrow"><button class="ghost" data-gall="1">모두 접기</button><button class="ghost" data-gall="0">모두 펼치기</button></div>`;
   GL.forEach((g,gi)=>{const ck=gm0+':'+g.name,cl=col.has(ck);h+=`<h2 class="part"><button data-gtog="${esc(ck)}" aria-expanded="${!cl}" style="text-align:left;font:inherit;color:inherit;flex:1;padding:6px 0">${cl?'▸':'▾'} ${esc(g.name)} · ${g.tr.length}곡</button><button class="partplay" data-playgrp="${gi}" data-from="${a.id}" aria-label="${esc(g.name)} 듣기">${svg('play')}듣기</button></h2>`;
    if(cl)return;
    for(const t of g.tr){const now=cur&&cur.id===t.id;h+=`<div class="row${now?' now':''}">${numCell(t.id,t.no||t.n)}<button class="t" data-play="${t.id}" data-from="${a.id}"><b>${t.kind?esc(t.kind)+' ':''}「${esc(t.title)}」</b><small>${fmt(t.dur)}</small></button><button class="icon" data-desc="${t.id}" aria-label="곡 설명">${svg('info')}</button><button class="icon" data-add="${t.id}" aria-label="재생 목록에 넣기">${svg('plus')}</button>`;if(openDesc===t.id)h+=descHtml(t);h+='</div>'}});v.innerHTML=h;albArrows();return}
  const PC={};a.tracks.forEach(t=>{if(t.part)PC[t.part]=(PC[t.part]||0)+1});const PN=Object.keys(PC);
  const pcol=new Set(LS.get('pcol',[])),PK=p=>a.id+'|'+p;let hid=false;
  if(PN.length>1)h+=`<div class="verrow"><button class="ghost" data-pall="1">모두 접기</button><button class="ghost" data-pall="0">모두 펼치기</button></div>`;
  for(const t of a.tracks){
   if(t.part&&t.part!==part){part=t.part;hid=PN.length>1&&pcol.has(PK(part));h+=`<h2 class="part">${PN.length>1?`<button data-ptog="${esc(PK(part))}" aria-expanded="${!hid}" style="text-align:left;font:inherit;color:inherit;flex:1;padding:6px 0">${hid?'▸':'▾'} ${esc(part)} · ${PC[part]}곡</button>`:`<span>${esc(part)}</span>`}<button class="partplay" data-playpart="${esc(part)}" data-from="${a.id}" aria-label="${esc(part)} 듣기">${svg('play')}${esc(((part.match(/^\s*(\d+\s*부)/)||[])[1]||part.replace(/^\s*\d+\.\s*/,'').split('—')[0].trim()||'이 부').replace(/(\d)\s+부/,'$1부'))} 듣기</button></h2>`}
   if(hid)continue;
   const now=cur&&cur.id===t.id;
   h+=`<div class="row${now?' now':''}">${numCell(t.id,t.no||t.n)}<button class="t" data-play="${t.id}" data-from="${a.id}"><b>${t.kind?esc(t.kind)+' ':''}「${esc(t.title)}」</b><small>${tLock({...t,album:a})?'🔒 ':''}${fmt(t.dur)}</small></button><button class="icon" data-desc="${t.id}" aria-label="곡 설명">${svg('info')}</button><button class="icon" data-add="${t.id}" aria-label="재생 목록에 넣기">${svg('plus')}</button>${canDL(a)&&t.src?`<a class="icon" href="${esc(rawSrc({...t,album:a}))}" download="${esc(dlName(t,a))}" aria-label="이 곡 내려받기" title="이 곡 내려받기">${svg('download')}</a>`:''}`;
   if(openDesc===t.id) h+=descHtml(t);
   h+='</div>';
  }
  v.innerHTML=h;albArrows();
 } else if(tab==='mine'){
  const A=mineAlbums(); if(mineAlb&&!A.has(mineAlb))mineAlb=null;
  let h='';
  if(/iPhone|iPad|iPod/i.test(navigator.userAgent)&&!navigator.standalone)h+='<p class="hint" style="margin:0 4px 10px;padding:10px 12px;border-radius:12px;background:var(--gold2);color:var(--gold);font-size:14px;line-height:1.5"><b>곡이 사라지지 않게:</b> 사파리 아래 공유 버튼 → 「홈 화면에 추가」 후, 홈 화면의 주찬양 아이콘으로 여세요. 주소창으로 열면 일주일쯤 안 쓸 때 넣은 곡이 지워집니다.</p>';
  if(!mineAlb){
   const nb=`<button class="pill" id="addf">${svg('plus')}곡 넣기</button>${/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?'':`<button class="ghost" id="adddir">${svg('plus')}폴더 넣기</button>`}<button class="ghost" id="newalb">${svg('disc')}새 앨범 만들기</button>`;
   const pc=!/iPhone|iPad|iPod|Android/i.test(navigator.userAgent);h= A.size?`<div class="bar">${nb}</div>${pc?'<p class="hint" style="margin:-4px 4px 10px;color:var(--muted,#777);font-size:14px">컴퓨터에서는 음악 파일이나 폴더를 이 창에 끌어다 놓아도 들어갑니다. 폴더 이름이 앨범 이름이 됩니다.</p>':''}`:'';
   h+= A.size? [...A].map(([n,l])=>`<div class="row"><span class="num">${svg('disc')}</span><button class="t" data-malb="${esc(n)}"><b>${esc(n)}</b><small>${l.length}곡 · ${Math.round(l.reduce((s,x)=>s+(x.dur||0),0)/60)}분</small></button><button class="icon" data-mplay="${esc(n)}" aria-label="${esc(n)} 듣기">${svg('play')}</button><span></span></div>`).join('')
    : ecard('note','내 곡이 아직 없습니다','휴대폰에 있는 음악 파일(MP3 등)을 넣으면 여기서 들을 수 있습니다. 「곡 넣기」로 바로 넣거나, 「새 앨범 만들기」로 이름을 붙여 묶을 수 있습니다. 넣은 곡은 이 휴대폰 안에만 저장됩니다.'+(pc?' 컴퓨터에서는 음악 파일이나 폴더를 이 창에 끌어다 놓아도 됩니다(폴더 이름이 앨범 이름).':''),`<div class="bar">${nb}</div>`);
  } else {
   const l=A.get(mineAlb), total=l.reduce((s,x)=>s+(x.dur||0),0);
   h=`<div class="bar"><button class="ghost" data-mback>${svg('left')}내 곡</button><b class="serif" style="font-size:20px">${esc(mineAlb)}</b></div>`;
   h+=`<p class="empty" style="padding:0 0 6px;text-align:left">${l.length}곡 · ${Math.round(total/60)}분</p>`;
   h+=`<div class="bar"><button class="pill" data-mplay="${esc(mineAlb)}">${svg('play')}차례로</button><button class="ghost" data-mmix="${esc(mineAlb)}">${svg('shuffle')}섞어서</button><button class="ghost" data-maddto>${svg('plus')}곡 더 넣기</button><button class="ghost" data-mdelalb>앨범 지우기</button></div>`;
   h+= l.map((s,i)=>`<div class="row${cur&&cur.id===s.id?' now':''}">${numCell(s.id,i+1)}<button class="t" data-play="${s.id}" data-from="mine"><b>${esc(s.title)}</b><small>${s.dur?fmt(s.dur):''}</small></button><button class="icon" data-add="${s.id}" aria-label="재생 목록에 넣기">${svg('plus')}</button><button class="icon" data-delmine="${s.id}" aria-label="지우기">${svg('x')}</button></div>`).join('');
  }
  v.innerHTML=h;
 } else {
  const m=allTracks();
  if(openList!==null&&lists[openList]){
   const L=lists[openList];
   let h=`<div class="bar"><button class="ghost" data-back>${svg('left')}목록</button><b class="serif" style="font-size:20px">${esc(L.name)}</b></div><div class="bar">${L.ids.length?`<button class="pill" data-playlist="${openList}">${svg('play')}듣기</button>`:''}<button class="ghost" data-dellist="${openList}">목록 지우기</button></div>`;
   h+= L.ids.length? L.ids.map((id,i)=>{const t=m[id];if(!t)return '';return `<div class="row${cur&&cur.id===id&&queue.src==='list'+openList?' now':''}"><span class="num">${i+1}</span><button class="t" data-playat="${i}"><b>${esc(label(t))}</b><small>${esc(sub(t))}</small></button><button class="icon" data-up="${i}" aria-label="위로">${svg('up')}</button><button class="icon" data-rm="${i}" aria-label="빼기">${svg('x')}</button></div>`}).join('')
    : '<p class="empty">앨범이나 내 곡에서 ＋ 를 눌러 곡을 넣으세요.</p>';
   v.innerHTML=h;
  } else {
   const fm=`<form class="bar" id="newl"><input type="text" id="lname" placeholder="새 재생 목록 이름" maxlength="40"><button class="pill">만들기</button></form>`;
   let h= lists.length?fm:'';
   h+= lists.length? lists.map((L,i)=>`<div class="row"><span class="num">${svg('list')}</span><button class="t" data-openlist="${i}"><b>${esc(L.name)}</b><small>${L.ids.length}곡</small></button><button class="icon" data-playlist="${i}" aria-label="듣기">${svg('play')}</button><span></span></div>`).join('')
    : ecard('list','재생 목록이 아직 없습니다','좋아하는 곡을 모아 나만의 목록을 만들어 보세요. 이름을 쓰고 「만들기」를 누른 뒤, 앨범에서 곡 옆의 ＋를 누르면 들어갑니다.',fm);
   v.innerHTML=h;
  }
 }
}
function ecard(ic,t,p,act){return `<div class="ecard"><span class="eic">${svg(ic)}</span><h3>${t}</h3><p>${p}</p>${act||''}</div>`}
function numCell(id,n){const c=queue[qi];return pick?`<button class="num chk${pick.has(id)?' on':''}" data-pick="${esc(id)}" aria-label="고르기" aria-pressed="${pick.has(id)}">${svg(pick.has(id)?'check':'box')}</button>`:`<span class="num">${c&&c.id===id?EQ:n}</span>`}
function pickBar(){const b=$('#pickbar');document.body.classList.toggle('picking',!!pick);$('#bpick').classList.toggle('on',!!pick);if(!pick){b.hidden=true;fitPad();return}b.hidden=false;
 fitPad();$('#pickn').textContent=pick.size?`${pick.size}곡 골랐습니다`:'앨범·내 곡에서 곡을 고르세요'}
function descHtml(t){
 return `<div class="desc"><div class="meta">${esc(t.info||'')}</div><dl>${(t.listen||[]).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>`;
}

// ---------- 재생 ----------
// ---------- 앨범 잠금: 앞 몇 곡만 듣기 (라디오는 잠그지 않음) ----------
function albOpen(id){return window.BUILD==='웹'||!!LS.get('albkey_'+id,'')||!!LS.get('owner',0)} // 2026-12-19 웹판은 모든 앨범 잠금 없음(목사님 결정)
function tLock(t){const a=t&&t.album;const L=a&&a.lock;if(!L||albOpen(a.id))return false;const k=(a.tracks||[]).findIndex(x=>x.id===t.id);return k>=L.free}
// 옆 화면(아티팩트)에서는 prompt·confirm 창이 막혀 있어 앱 안 창으로 묻기
function askYes(msg,yes='예',no='아니요'){return new Promise(res=>{sheet(`<p style="line-height:1.6;margin:.4rem 0 1rem">${esc(msg)}</p><div class="bar"><button class="pill" data-askyes>${esc(yes)}</button><button class="ghost" data-askno>${esc(no)}</button></div>`);
 const done=v=>{document.removeEventListener('click',h,true);$('#sheet').classList.remove('open');res(v)};
 const h=e=>{if(e.target.closest('[data-askyes]')){e.stopPropagation();done(true)}else if(e.target.closest('[data-askno],[data-sheetclose],[data-close]')){e.stopPropagation();done(false)}};document.addEventListener('click',h,true)})}
function askCode(){sheet(`<h3>목사님 코드</h3><label class="wevl">코드를 넣어 주세요<input id="wownin" type="password" autocomplete="off"></label><div class="bar"><button class="pill" data-wownok>확인</button><button class="ghost" data-sheetclose>닫기</button></div>`);setTimeout(()=>{const i=$('#wownin');if(i)i.focus()},50)}
async function ownKey(c){const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(c).trim())))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h===OWNER_H){LS.set('owner',1);return true}return false}
async function albHash(code){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('jcy-album:'+String(code).toUpperCase().replace(/[^A-Z0-9]/g,'')));return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function albLockSheet(id){const a=album(id);if(!a||!a.lock)return;
 sheet(`<h3>🔒 ${a.lock.free+1}곡부터는 열쇠 코드가 필요합니다</h3><p class="bsrc">「${esc(a.title)}」은 앞 ${a.lock.free}곡을 누구나 들을 수 있습니다. 나머지는 구입하신 분이 받은 <b>열쇠 코드</b>를 넣으면 열립니다. (주찬양 라디오에서는 모든 곡이 자유롭게 나옵니다.)</p>
 <input id="albin" class="bkin" placeholder="열쇠 코드 (예: XMAS-…)" autocapitalize="characters" autocomplete="off">
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bkbuyb" style="border:0;min-width:96px;justify-content:center" data-albok="${id}">열기</button>${a.lock.buy?`<a class="bkbuyb" href="${esc(a.lock.buy)}" target="_blank" rel="noopener">구입하기</a>`:''}</div>
 <p id="albmsg" class="bsrc" style="margin-top:8px"></p>`)}
// 앨범마다 고유 색 — 앨범 화면 강조색을 그 앨범 색으로
const ALBC={'revelation':'#5b3a9e','advent-cantata':'#b3263c','classic-world':'#24609e','weekly-52':'#2f7a5c','john-oratorio':'#b7791f'};
// 52주 앨범 단추는 교회력(이번 주일) 색을 따름 — 대강절·사순절 보라, 성탄·부활 흰색(금색), 성령강림 빨강, 연중 녹색
function albColor(a){if(a&&a.id==='weekly-52'){try{const k=rclNext();if(k&&k.key)return (k.key==='easter'&&!k.today)?'#c62828':litColor(k.key)[1]}catch(e){}return '#2e7d32'}return (a&&(a.color||ALBC[a.id]))||'#6b3fa6'}
function albTint(a){const st=document.body.style;if(!a){st.removeProperty('--gold');st.removeProperty('--gold2');return}
 const dark=document.documentElement.dataset.theme==='dark',c=albColor(a);
 st.setProperty('--gold',dark?`color-mix(in srgb, ${c} 55%, white)`:c);st.setProperty('--gold2',`color-mix(in srgb, ${c} ${dark?22:12}%, var(--card))`)}
function albArrows(){const r=$('.albums');if(!r)return;const w=r.parentNode,L=w.querySelector('.albarr.l'),R=w.querySelector('.albarr.r');
 const f=()=>{const m=r.scrollWidth-r.clientWidth;L.hidden=r.scrollLeft<4;R.hidden=m<4||r.scrollLeft>m-4};
 if(!r._a){r._a=1;r.addEventListener('scroll',f,{passive:true});addEventListener('resize',f)}
 const on=r.querySelector('[aria-pressed=true]');if(on&&!r._s){r._s=1;const x=on.offsetLeft-r.clientWidth/2+on.offsetWidth/2;r.scrollLeft=Math.max(0,x)}f()}
function setQueue(list,i,src,mix){const ck=list[i];if(ck&&tLock(ck)){albLockSheet(ck.album.id);return}list=list.filter(t=>!tLock(t));if(!list.length)return;i=Math.max(0,list.indexOf(ck));const o=list.slice();let l=o;if(mix||shuf){l=shuffled(o,mix?-1:i);i=0;l.orig=o;o.src=src}queue=l;queue.src=src;qi=i;load(true)}
function load(play){
 const t=queue[qi]; if(!t)return;
 setSrc(t); partsSetup(t); LS.set('last',{id:t.id,src:queue.src,ids:queue.map(x=>x.id)});
 $('#ptitle').textContent=label(t); $('#psub').textContent=sub(t);
 $('#pimg').src=t.album?t.album.cover:(t.cover||CAT.albums[0]?.cover||'');
 meta(t); if(play) au.play().catch(()=>{}); render(); if(lyrOpen)showLyr(); syncNP();
}
function next(auto){ if(!queue.length)return; if(auto&&repeat==='one'){au.currentTime=0;au.play();return}
 if(qi<queue.length-1){qi++;load(true)} else if(repeat==='all'||!auto||endV==='again'){qi=0;load(true)} else if(endV==='radio'){radioTune(true)} }
// 설정 「다 들으면」: stop 멈춤 · again 처음부터 다시(기본) · radio 라디오로 이어서
let endV=LS.get('endV','again'), wakeV=LS.get('wakeV','off');
function prev(){ if(au.currentTime>4){au.currentTime=0;return} if(qi>0){qi--;load(true)} else {au.currentTime=0} }
// 안드로이드 앱(Capacitor)에서는 기기 미디어 세션 플러그인 — 잠금 화면·알림·차 버튼·블루투스
const CAP=window.Capacitor, NMS=(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform()&&CAP.registerPlugin)?CAP.registerPlugin('MediaSession'):null;
function meta(t){
 const m={title:label(t),artist:t.rp?'주찬양 라디오 · '+t.rp:t.album?(t.part||t.album.artist):'내 곡',album:t.album?t.album.title:(t.alb||'내 곡'),
  artwork:[{src:new URL(t.album?t.album.cover:(t.cover||CAT.albums[0]?.cover||''),location.href).href,sizes:'600x600',type:'image/jpeg'}]};
 if(NMS){NMS.setMetadata(m).catch(()=>{});return}
 const ms=navigator.mediaSession; if(!ms)return;
 try{ms.metadata=new MediaMetadata(m)}catch(e){}
}
const ACT={play:()=>au.play(),pause:()=>au.pause(),stop:()=>au.pause(),previoustrack:prev,nexttrack:()=>next(false),seekto:d=>{if(d&&d.seekTime!=null)au.currentTime=d.seekTime}};
if(NMS){for(const a in ACT)NMS.setActionHandler({action:a},ACT[a]).catch(()=>{})}
else try{const ms=navigator.mediaSession;if(ms)for(const a in ACT){try{ms.setActionHandler(a,ACT[a])}catch(e){}}}catch(e){}
function pstate(s){if(NMS)NMS.setPlaybackState({playbackState:s}).catch(()=>{});else try{navigator.mediaSession.playbackState=s}catch(e){}}
au.addEventListener('play',()=>{$('#bplay').innerHTML=svg('pause');document.body.classList.remove('paused');$('#bplay').setAttribute('aria-label','멈춤');pstate('playing')});
au.addEventListener('pause',()=>{$('#bplay').innerHTML=svg('play');document.body.classList.add('paused');$('#bplay').setAttribute('aria-label','재생');pstate('paused')});
au.addEventListener('timeupdate',()=>{if(window.__pbDrag&&window.__pbDrag())return;const d=au.duration||0;$('#pfill').style.width=d?(au.currentTime/d*100)+'%':'0'});
// 곡 끝: 녹음 끝 0.6초는 소리 없는 부분(측정함)이라, 0.4초 남으면 다음 곡으로 넘어가 곡 사이를 잇는다 (성부 듣기·한 곡 반복 때는 그대로)
function onEnd(){if(sleepEnd){sleepEnd=false;au.pause();syncNP();toast('잠들기 타이머: 곡이 끝나 멈췄습니다');return}
 if(queue.src==='radio'){const P=progAt(new Date());if(P.id!==queue.prog||qi>=queue.length-1)radioTune(true);else{qi++;load(true)}return}
 if(queue.src==='radio-mix'&&qi>=queue.length-1){radioMix();return}
 const last=String(queue.src||'').startsWith('album:')&&qi===queue.length-1&&queue.length>=10;
 next(true); if(last)askRate()}
au.addEventListener('ended',()=>{if(au._early){au._early=false;return}onEnd()});
au.addEventListener('timeupdate',()=>{const d=au.duration||0,t=queue[qi];if(!d||au.paused||au._early||!t||partOn(t)||repeat==='one')return;
 if(d-au.currentTime<0.4&&d>5){au._early=true;onEnd()}});
au.addEventListener('loadstart',()=>{au._early=false});
// 인터넷이 잠깐 끊겨 멈추면 같은 자리에서 다시 이어 틀기 (최대 3번)
let wantPlay=false,lastPos=0,retryN=0,stallT=0;
au.addEventListener('play',()=>{wantPlay=true;wakeOn()});au.addEventListener('playing',()=>{retryN=0;clearTimeout(stallT)});
au.addEventListener('pause',()=>{if(!au.ended&&!au._early){wantPlay=false;wakeOff()}});
au.addEventListener('timeupdate',()=>{if(au.currentTime>0)lastPos=au.currentTime});
function revive(why){const t=queue[qi];if(!wantPlay||!t||retryN>=3||String(au.currentSrc).startsWith('blob:'))return;retryN++;ERR.add('다시 이어 틀기('+why+') '+retryN);
 const p=lastPos;setSrc(t);au.addEventListener('loadedmetadata',()=>{if(p>1&&p<(au.duration||0)-1)au.currentTime=p},{once:true});au.play().catch(()=>{})}
au.addEventListener('stalled',()=>{clearTimeout(stallT);stallT=setTimeout(()=>{if(wantPlay&&au.readyState<3)revive('stalled')},8000)});
au.addEventListener('waiting',()=>{clearTimeout(stallT);stallT=setTimeout(()=>{if(wantPlay&&au.readyState<3)revive('waiting')},12000)});
addEventListener('online',()=>{if(wantPlay&&au.paused)revive('online')});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(wantPlay&&(au.paused||au.readyState<3)&&!au.ended)revive('visible');if(wakeV==='on'&&!au.paused)wakeOn()}});
// 설정 「듣는 동안 화면 켜 두기」 (Screen Wake Lock — 아이폰 사파리 16.4+, 안드로이드 크롬)
let WL=null;async function wakeOn(){if(wakeV!=='on'||WL||!navigator.wakeLock)return;try{WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}catch(e){WL=null}}
function wakeOff(){if(WL){WL.release().catch(()=>{});WL=null}}
au.addEventListener('seeked',()=>{if((au.duration||0)-au.currentTime>1)au._early=false});
au.addEventListener('timeupdate',()=>{const d=au.duration||0;$('#tcur').textContent=fmt(au.currentTime);$('#tdur').textContent=fmt(d);if(d&&!seeking)$('#pos').value=au.currentTime/d*1000;
 if((au.currentTime|0)%5===0)LS.set('pos',au.currentTime);
 const ps={duration:d,position:Math.min(au.currentTime,d),playbackRate:1};
 if(d&&NMS){if((au.currentTime|0)!==au._lp){au._lp=au.currentTime|0;NMS.setPositionState(ps).catch(()=>{})}}
 else try{if(d&&navigator.mediaSession?.setPositionState)navigator.mediaSession.setPositionState(ps)}catch(e){}});
let seeking=false;
$('#pos').addEventListener('input',()=>{seeking=true});
$('#pos').addEventListener('change',()=>{if(au.duration)au.currentTime=$('#pos').value/1000*au.duration;seeking=false});
$('#bplay').onclick=()=>{if(!queue.length){const a=album(albumId)||CAT.albums[0];if(a)setQueue(a.tracks.map(t=>({...t,album:a})),0,'album:'+a.id);return}au.paused?au.play():au.pause()};
$('#bnext').onclick=()=>next(false); $('#bprev').onclick=prev;
const repTxt={all:'⟳ 전체',one:'⟳ 한 곡',off:'⟳ 끔'};
function showRep(){$('#brep').textContent=repTxt[repeat];$('#brep').classList.toggle('on',repeat!=='off')}
$('#brep').onclick=()=>{repeat={all:'one',one:'off',off:'all'}[repeat];LS.set('repeat',repeat);showRep();toast('반복: '+repTxt[repeat].slice(2))};
$('#binfo').onclick=()=>{const t=queue[qi];if(!t)return;sheet(`<h3>${esc(label(t))}</h3>${t.album?descHtml(t):'<p>내 곡입니다.</p>'}<button class="pill" data-close>닫기</button>`)};

function setVer(id){if(ver===id)return;ver=id;LS.set('ver',ver);const t=queue[qi];
 if(t&&t.album){const pos=au.currentTime,pl=!au.paused;setSrc(t);au.addEventListener('loadedmetadata',()=>{au.currentTime=pos;if(pl)au.play().catch(()=>{})},{once:true});$('#psub').textContent=sub(t)}
 render();toast('반주: '+(verOf(album(albumId))?.name||''))}
au.addEventListener('error',()=>{const t=queue[qi];if(t&&t.rv&&t.rv!=='B'){ERR.add('라디오: '+t.rv+' 못 불러 앙상블로');t.rv='B';const p=au.currentTime;setSrc(t);au.addEventListener('loadedmetadata',()=>{au.currentTime=p},{once:true});au.play().catch(()=>{});return}ERR.add('재생 오류 '+(au.error?au.error.code:'')+': '+String(au.currentSrc||'').slice(-50));if(au.error&&au.error.code===2&&wantPlay&&retryN<3){setTimeout(()=>revive('error'),2000);return}if(t&&t.album&&!String(au.currentSrc).startsWith('blob:'))toast(navigator.onLine===false?'인터넷이 없습니다 — 이 곡은 저장되어 있지 않습니다':'이 곡을 불러오지 못했습니다 (인터넷 확인)')});
$('#bshuf').onclick=()=>{shuf=!shuf;LS.set('shuf',shuf);$('#bshuf').classList.toggle('on',shuf);
 if(queue.length){const t=queue[qi];const base=queue.orig||queue;if(shuf){const o=queue.slice();const l=shuffled(queue,qi);l.src=queue.src;l.orig=o;queue=l;qi=0}else if(queue.orig){const l=queue.orig;l.src=queue.src;qi=l.findIndex(x=>x.id===t.id);queue=l}}
 toast(shuf?'섞어서 듣기':'차례로 듣기')};
$('#bshuf').classList.toggle('on',shuf);
// ---------- 가사 ----------
let lyrOpen=false, lmode=LS.get('lmode','lyr'); const SC={};
function hasScore(t){const a=t&&t.album;return !!(a&&a.media&&a.scores&&(a.scores===true||t.sc))}
async function scoreOf(t){const k=t.id;if(SC[k]!==undefined)return SC[k];SC[k]=null;
 try{const nn=String(t.n).padStart(2,'0');const j=await OFF.json(`${t.album.media}/score/${nn}/s.json`);j.base=`${t.album.media}/score/${nn}/`;SC[k]=j}catch(e){SC[k]=null}return SC[k]}
let curPg=-1,curM=-1;
let busy=false;async function scoreTick(){if(busy)return;busy=true;try{await scoreTick2()}finally{busy=false}}
async function scoreTick2(){if(!lyrOpen||lmode!=='score')return;const t=queue[qi];if(!hasScore(t))return;const S=await scoreOf(t);if(!S){$('#scoreBox').innerHTML='<p class="empty">악보를 불러오지 못했습니다 (인터넷 연결 확인).</p>';return}
 const tm=au.currentTime+0.1;let i=0;for(let j=0;j<S.m.length;j++){if(S.m[j][0]<=tm)i=j;else break}
 const [_,p,x,y,w,h]=S.m[i]||[0,0,0,0,0,0];
 // 악보 줄(단) 묶기: 화면에 지금 줄 + 다음 2줄 = 3줄
 if(!S.sys){S.sys=[];for(let j=0;j<S.m.length;j++){const q=S.m[j];const L=S.sys[S.sys.length-1];
   if(L&&L.p===q[1]&&Math.abs(L.y-q[3])<0.01){L.x1=Math.max(L.x1,q[2]+q[4]);L.h=Math.max(L.h,q[5])}
   else S.sys.push({p:q[1],y:q[3],h:q[5],x0:q[2],x1:q[2]+q[4],j})}
  for(const L of S.sys){L.top=Math.max(0,L.y-(S.pt??0.07));L.bot=Math.min(1,L.y+L.h+(S.pb??0.03));L.l=Math.max(0,Math.min(L.x0-0.12,0.03));L.r=Math.min(1,L.x1+0.01)}}
 let si=0;for(let j=0;j<S.sys.length;j++){if(S.sys[j].j<=i)si=j}
 const first=si; // 위 줄 = 언제나 지금 부르는 줄
 const key=t.id+':'+first;
 const strip=(L,k)=>{const cw=L.r-L.l,ch=L.bot-L.top;return `<div class="sys" id="sys${k}" style="aspect-ratio:${cw}/${(ch*S.ratio).toFixed(4)}"><img src="${OFF.url(S.base+'p'+(L.p+1)+'.webp'+(S.v?'?v='+S.v:''))}" alt="" style="width:${100/cw}%;left:${-L.l/cw*100}%;top:${-L.top/ch*100}%"></div>`};
 if($('#scoreBox').dataset.key!==key){const box=$('#scoreBox');box.dataset.key=key;
  const two=S.sys.slice(first,first+2);box.innerHTML=two.map((L,k)=>strip(L,first+k)).join('');$('#sys'+first)?.classList.add('cur');
  const pg=$('#scpg');if(pg)pg.textContent=`${si+1} / ${S.sys.length}줄`;fitScore(two,S)}
 const L=S.sys[si],cw=L.r-L.l,ch=L.bot-L.top,host=$('#sys'+si);
 let hi=$('#scHi'),bar=$('#scBar');if(host&&(!hi||hi.parentNode!==host)){if(hi)hi.remove();if(bar)bar.remove();host.insertAdjacentHTML('beforeend','<div id="scHi"></div><div id="scBar"></div>');hi=$('#scHi');bar=$('#scBar')}
 const X=v=>(v-L.l)/cw*100+'%';
 if(hi){hi.style.left=X(x);hi.style.width=w/cw*100+'%';hi.style.top=(y-L.top)/ch*100+'%';hi.style.height=h/ch*100+'%'}curM=i;
 // 진행 막대: 마디 안 음표 자리 사이를 시간에 맞춰 이동
 const ts=S.m[i]?S.m[i][0]:0, te=S.m[i+1]?S.m[i+1][0]:(ts+2);
 const G=(S.g||[]).filter(q=>q[2]===p&&q[1]>=x-0.002&&q[1]<=x+w&&q[0]>=ts-0.01&&q[0]<te);
 let pts=G.map(q=>[q[0],q[1]]); if(!pts.length||pts[0][0]>ts+0.01)pts.unshift([ts,x+0.004]); const nm=S.m[i+1],ng=nm&&nm[1]===p&&Math.abs(nm[3]-y)<0.01&&(S.g||[]).find(q=>q[0]===nm[0]&&q[2]===p);pts.push([te,ng?ng[1]-0.002:x+w-0.003]);
 let bx=pts[0][1];for(let k=0;k<pts.length-1;k++){const [t0,x0]=pts[k],[t1,x1]=pts[k+1];if(tm>=t0&&tm<=t1){bx=x0+(x1-x0)*((tm-t0)/Math.max(0.01,t1-t0));break}if(tm>t1)bx=x1}
 if(bar){bar.style.left=X(bx);bar.style.top=(y-L.top)/ch*100+'%';bar.style.height=h/ch*100+'%'}}
// 악보 두 줄이 화면 높이에 꼭 맞게 가장 크게
function fitScore(two,S){const box=$('#scoreBox');if(!box||!two.length)return;
 const z=zoomV||1,avail=($('#lyr').clientHeight-$('.lyrtop').offsetHeight*z-$('.sctitle').offsetHeight*z-40)/z;
 const sum=(two.length<2?two.concat(two):two).reduce((s,L)=>s+((L.bot-L.top)*S.ratio)/(L.r-L.l),0);
 box.style.maxWidth=Math.max(240,avail/sum-4)+'px'}
addEventListener('resize',()=>{const b=$('#scoreBox');if(b)b.dataset.key=''});
function scoreLoop(){if(lyrOpen&&lmode==='score'&&!au.paused)scoreTick();requestAnimationFrame(scoreLoop)}requestAnimationFrame(scoreLoop);
au.addEventListener('timeupdate',scoreTick);
function lyrHtml(t){if(!t)return ecard('lyrics','아직 고른 곡이 없습니다','곡을 틀면 여기에 지금 부르는 가사와 악보가 나옵니다.',`<button class="pill" data-golib>${svg('disc')}앨범에서 곡 고르기</button>`);
 let h=`<p class="lnum">${esc(t.album?(t.part||''):'내 곡')}</p><h2>${esc(label(t))}</h2>`;
 if(!t.album)return h+'<p class="empty">내 곡에는 가사가 없습니다.</p>';
 if(t.verse)h+=`<blockquote>${esc(t.verse)}</blockquote>`;
 const L=t.lyr||[]; if(!L.length)return h+'<p class="empty">가사가 없는 곡입니다 (관현악).</p>';
 let r=null; L.forEach(([who,line,en],i)=>{if(who!==r){r=who;if(who)h+=`<h3>${esc(who)}</h3>`}h+=`<p data-li="${i}">${esc(line)}${en?`<small class="len">${esc(en)}</small>`:''}</p>`});
 return h}
// 지금 부르는 가사 줄: 곡 자료에 줄마다 시작 시간(lyt)이 있으면 강조하고 따라 내려감
let lyrCur=-1;
function lyrTick(){if(!lyrOpen||lmode==='score')return;const t=queue[qi];if(!t||!t.lyt)return;
 const tm=au.currentTime+0.15;let i=-1;for(let j=0;j<t.lyt.length;j++){if(t.lyt[j]!=null&&t.lyt[j]<=tm)i=j}
 if(i===lyrCur)return;lyrCur=i;document.querySelectorAll('#lyrIn p.cur').forEach(p=>p.classList.remove('cur'));
 const p=$(`#lyrIn p[data-li="${i}"]`);if(p){p.classList.add('cur');p.scrollIntoView({block:'center',behavior:'smooth'})}}
au.addEventListener('timeupdate',lyrTick);
// 가사 보기 아래 시간 표시 (0.1초까지 — 발음 고칠 곳을 적어 두기 좋게)
function lyrClock(){const el=$('#lytime');if(!el||!lyrOpen)return;const c=lySeeking?lySeekT:(au.currentTime||0),d=au.duration||0;if(d&&!lySeeking)$('#lyPos').value=c/d*1000;el.textContent=`${fmt(c)}.${Math.floor(c*10)%10} / ${fmt(d)}`;const p=$('#lyplay');if(p)p.innerHTML=svg(au.paused?'play':'pause')}
let lySeeking=false,lySeekT=0;
// 아래 재생 줄의 진행선: 끌거나 눌러서 앞뒤로 옮기기 (앨범·가사·악보 어디서나)
(()=>{const pb=$('.player .prog');let drag=false;const frac=e=>{const r=pb.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))};
 const show=f=>{$('#pfill').style.width=(f*100)+'%';const d=au.duration||0;pb.dataset.t=d?fmt(f*d)+' / '+fmt(d):''};
 pb.addEventListener('pointerdown',e=>{if(!au.duration)return;e.preventDefault();e.stopPropagation();drag=true;pb.classList.add('drag');try{pb.setPointerCapture(e.pointerId)}catch(_){}show(frac(e))});
 pb.addEventListener('pointermove',e=>{if(drag)show(frac(e))});
 const end=e=>{if(!drag)return;drag=false;pb.classList.remove('drag');if(au.duration)au.currentTime=frac(e)*au.duration;lyrCur=-1;lyrTick();lyrClock()};
 pb.addEventListener('pointerup',end);pb.addEventListener('pointercancel',()=>{drag=false;pb.classList.remove('drag')});
 pb.addEventListener('click',e=>e.stopPropagation());
 au.addEventListener('timeupdate',()=>{if(drag)return});window.__pbDrag=()=>drag})();
au.addEventListener('timeupdate',lyrClock);au.addEventListener('play',lyrClock);au.addEventListener('pause',lyrClock);
// 라디오 화면 가사 자막: 지금 부르는 줄(크게) + 영어 + 다음 줄(흐리게)
function rsubTick(){const el=$('#rsub');if(!el)return;const t=queue[qi];if(!t||!t.lyt||!t.lyr){el.innerHTML='';return}
 const tm=au.currentTime+0.15;let i=-1;for(let j=0;j<t.lyt.length;j++){if(t.lyt[j]!=null&&t.lyt[j]<=tm)i=j}
 const key=t.id+'|'+i;if(el.dataset.k===key)return;el.dataset.k=key;
 const L=k=>t.lyr[k]||[],nk=(()=>{for(let k=i+1;k<t.lyr.length;k++)if(t.lyr[k]&&t.lyr[k][1])return k;return -1})();
 if(i<0){el.innerHTML=nk>=0?`<p class="rsk wait">♪ ${esc(L(nk)[1])}</p>`:'';return}
 const c=L(i);el.innerHTML=`${c[0]?`<small class="rlab">${esc(c[0])}</small>`:''}<p class="rsk">${esc(c[1]||'')}</p>${c[2]?`<p class="rse">${esc(c[2])}</p>`:''}${nk>=0?`<p class="rsn">${esc(L(nk)[1])}</p>`:''}`}
au.addEventListener('timeupdate',rsubTick);
function showLyr(){setTimeout(lyrClock,0);const t=queue[qi];const sc=hasScore(t);if(!sc&&lmode==='score')lmode='lyr';
 $('#lmodes').innerHTML=sc?`<div class="seg"><button data-lmode="lyr" aria-pressed="${lmode==='lyr'}">가사</button><button data-lmode="score" aria-pressed="${lmode==='score'}">악보</button></div>`:'';
 $('#lyrIn').classList.toggle('wide',lmode==='score');$('#lyrIn').classList.toggle('timed',lmode!=='score'&&!!(t&&t.lyt));lyrCur=-1;
 if(lmode==='score'){$('#lyrIn').innerHTML=`<p class="sctitle">${esc(label(t))} · <span id="scpg"></span>${t.mv?`<small class="mv">${esc(t.mv)}</small>`:''}</p><div id="scoreBox"><p class="empty">악보 불러오는 중…</p></div>`;scoreTick()}
 else{$('#lyrIn').innerHTML=lyrHtml(t)+(t&&t.mv?`<p class="mv">${esc(t.mv)}</p>`:'');lyrTick()}
 $('#lyr').scrollTop=0}
const PAGE={album:['앨범','disc'],mine:['내 곡','note'],lists:['재생 목록','list'],radio:['라디오','radio'],bible:['성경','book'],lyr:['가사·악보','lyrics']};
function navSel(){document.querySelectorAll('.bnav button').forEach(b=>b.setAttribute('aria-selected',lyrOpen?b.id==='navLyr':b.dataset.tab===tab));
 // 화면마다 이름·색을 바꿔서 지금 어디에 있는지 바로 보이게
 const pg=lyrOpen?'lyr':tab;if(document.body.dataset.tab!==pg){document.body.dataset.tab=pg;const P=PAGE[pg]||PAGE.album;$('#pgTitle').innerHTML=svg(P[1])+'<b>'+P[0]+'</b>';$('#bpick').hidden=!(pg==='album'||pg==='mine')}
 // 라디오·성경 화면에서는 아래 플레이어를 숨기고 메뉴만 (보라색이 겹쳐 헷갈리지 않게)
 const hide=!lyrOpen&&(tab==='radio'||tab==='bible');if(document.body.classList.contains('noplayer')!==hide){document.body.classList.toggle('noplayer',hide);try{fitPad()}catch(e){}}}
function openLyr(){lyrOpen=true;fitPad();showLyr();$('#lyr').classList.add('open');navSel()}
function closeLyr(){lyrOpen=false;$('#lyr').classList.remove('open');navSel()}
$('#blyr').onclick=openLyr;$('#lyrClose').onclick=closeLyr;
// ---------- 시트(재생 목록에 넣기) ----------
function sheet(h){$('#sheetIn').innerHTML=h;$('#sheet').classList.add('open')}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'||e.target.closest('[data-close]'))$('#sheet').classList.remove('open');
 const b=e.target.closest('[data-tolist]'); if(b){const [i,id]=b.dataset.tolist.split('|');lists[i].ids.push(id);LS.set('lists',lists);$('#sheet').classList.remove('open');toast(`「${lists[i].name}」에 넣었습니다`)}
 const n=e.target.closest('[data-newwith]'); if(n){const name=($('#sheetName').value||'').trim()||'새 목록';lists.push({name,ids:[n.dataset.newwith]});LS.set('lists',lists);$('#sheet').classList.remove('open');toast(`「${name}」을 만들었습니다`)}});

// ---------- 누르기 ----------
document.addEventListener('click',async e=>{
 const g=k=>e.target.closest('['+k+']'); let b;
 if(e.target.closest('#navLyr')){closeNP();openLyr();return}
 if(b=e.target.closest('.tabs button[data-tab]')){tab=b.dataset.tab;RMORE=false;openList=null;closeNP();closeLyr();render();scrollTo(0,0);return}
 if(b=g('data-alb')){albumId=b.dataset.alb;LS.set('album',albumId);openDesc=null;render();return}
 if(e.target.closest('[data-offsave]')){const al=album(albumId);if(al)offSave(al,verOf(al));return}
 if(e.target.closest('[data-offstop]')){if(OFF.job)OFF.job.stop=true;return}
 if(e.target.closest('[data-offdel]')){const al=album(albumId);if(al)offDel(al,verOf(al));return}
 if(b=g('data-playalb')){const a=album(b.dataset.playalb);shuf=false;LS.set('shuf',false);$('#bshuf').classList.remove('on');setQueue(a.tracks.map(t=>({...t,album:a})),0,'album:'+a.id);return}
 if(b=g('data-gtog')){const c=new Set(LS.get('gcol',[])),k=b.dataset.gtog;c.has(k)?c.delete(k):c.add(k);LS.set('gcol',[...c]);const y=scrollY;render();scrollTo(0,y);return}
 if(b=g('data-gall')){const a=album(albumId),gm=LS.get('gmode','book'),M=a.groups.find(m=>m.key===gm),c=new Set(LS.get('gcol',[]));M.groups.forEach(x=>{b.dataset.gall==='1'?c.add(gm+':'+x.name):c.delete(gm+':'+x.name)});LS.set('gcol',[...c]);render();return}
 if(b=g('data-ptog')){const c=new Set(LS.get('pcol',[])),k=b.dataset.ptog;c.has(k)?c.delete(k):c.add(k);LS.set('pcol',[...c]);const y=scrollY;render();scrollTo(0,y);return}
 if(b=g('data-pall')){const a=album(albumId),c=new Set(LS.get('pcol',[]));new Set(a.tracks.map(t=>t.part).filter(Boolean)).forEach(p=>{b.dataset.pall==='1'?c.add(a.id+'|'+p):c.delete(a.id+'|'+p)});LS.set('pcol',[...c]);render();return}
 if(b=g('data-gmode')){const k=b.dataset.gmode;LS.set('gmode',k);render();return}
 if(b=g('data-playgrp')){const a=album(b.dataset.from),gm=LS.get('gmode','book'),M=a.groups.find(m=>m.key===gm);if(M){const num=t=>+String(t.n||t.no).replace(/\D/g,''),used=new Set();M.groups.forEach(g=>g.nums&&g.nums.forEach(n=>used.add(n)));const GL=M.groups.map(g=>({name:g.name,tr:a.tracks.filter(t=>g.rest?!used.has(num(t)):g.nums.includes(num(t)))})).filter(g=>g.tr.length),gr=GL[+b.dataset.playgrp];if(gr){setQueue(gr.tr.map(t=>({...t,album:a})),0,'grp:'+a.id);toast(gr.name+' 듣기')}}return}
 if(b=g('data-playpart')){const a=album(b.dataset.from);const l=a.tracks.filter(t=>t.part===b.dataset.playpart).map(t=>({...t,album:a}));setQueue(l,0,'part:'+a.id);toast(b.dataset.playpart.split(' —')[0]+' 듣기');return}
 if(b=g('data-shufalb')){const a=album(b.dataset.shufalb);setQueue(a.tracks.map(t=>({...t,album:a})),0,'album:'+a.id,true);toast('섞어서 듣기');return}
 if(b=g('data-ver')){setVer(b.dataset.ver);return}
 if(b=g('data-lmode')){lmode=b.dataset.lmode;LS.set('lmode',lmode);showLyr();return}
 // 가사 보기: 앞뒤로 움직이기·가사 줄 누르면 그 줄로 (발음 점검용)
 if(b=g('data-lseek')){if(!queue.length)return;au.currentTime=Math.max(0,Math.min((au.duration||1e9)-0.5,au.currentTime+(+b.dataset.lseek)));lyrCur=-1;lyrTick();lyrClock();return}
 if(b=g('data-lplay')){$('#bplay').click();return}
 if(b=e.target.closest('#lyrIn p[data-li]')){const t=queue[qi],s=t&&t.lyt&&t.lyt[+b.dataset.li];if(s!=null){au.currentTime=Math.max(0,s-0.3);if(au.paused)au.play();lyrCur=-1;lyrTick();lyrClock()}return}
 if(b=g('data-pick')){const id=b.dataset.pick;pick.has(id)?pick.delete(id):pick.add(id);render();return}
 if(e.target.id==='bpick'){pick=pick?null:new Set();if(pick&&tab==='lists')tab='album';render();return}
 if(e.target.id==='pickcancel'){pick=null;render();return}
 if(e.target.id==='pickplay'||e.target.id==='pickmix'){if(!pick||!pick.size){toast('곡을 먼저 고르세요');return}const m=allTracks();const l=[...pick].map(id=>m[id]).filter(Boolean);setQueue(l,0,'pick',e.target.id==='pickmix');return}
 if(e.target.id==='picksave'){if(!pick||!pick.size){toast('곡을 먼저 고르세요');return}sheet(`<h3>고른 ${pick.size}곡을 재생 목록으로</h3><div class="bar"><input type="text" id="sheetName" placeholder="목록 이름" maxlength="40"><button class="pill" id="picksave2">저장</button></div><button class="ghost" data-close>닫기</button>`);return}
 if(e.target.id==='picksave2'){const name=($('#sheetName').value||'').trim()||'고른 곡';lists.push({name,ids:[...pick]});LS.set('lists',lists);pick=null;$('#sheet').classList.remove('open');render();toast(`「${name}」을 만들었습니다`);return}
 if(pick&&(b=g('data-play'))){const id=b.dataset.play;pick.has(id)?pick.delete(id):pick.add(id);render();return}
 if(b=g('data-play')){const from=b.dataset.from;
  if(from==='mine'){const s=mine.find(x=>x.id===b.dataset.play);if(!s)return;const l=mineList(s);setQueue(l,l.indexOf(s),'mine:'+albOf(s))}
  else{const a=album(from);const l=a.tracks.map(t=>({...t,album:a}));setQueue(l,l.findIndex(t=>t.id===b.dataset.play),'album:'+a.id)} return}
 if(b=g('data-desc')){openDesc=openDesc===b.dataset.desc?null:b.dataset.desc;render();return}
 if(b=g('data-add')){const id=b.dataset.add;
  sheet(`<h3>재생 목록에 넣기</h3>${lists.map((L,i)=>`<button class="opt" data-tolist="${i}|${esc(id)}">${esc(L.name)} <small>(${L.ids.length}곡)</small></button>`).join('')}<div class="bar"><input type="text" id="sheetName" placeholder="새 목록 이름" maxlength="40"><button class="pill" data-newwith="${esc(id)}">새로 만들기</button></div><button class="ghost" data-close>닫기</button>`);return}
 if(b=g('data-playmine')){setQueue(mine,0,'mine');return}
 if(b=g('data-delmine')){const id=b.dataset.delmine;const s=mine.find(x=>x.id===id);delPending(s);return}
 if(b=g('data-openlist')){openList=+b.dataset.openlist;render();return}
 if(b=g('data-back')){openList=null;render();return}
 if(b=g('data-playlist')){const L=lists[+b.dataset.playlist];const m=allTracks();const l=L.ids.map(id=>m[id]).filter(Boolean);if(l.length)setQueue(l,0,'list'+b.dataset.playlist);return}
 if(b=g('data-playat')){const L=lists[openList];const m=allTracks();const l=L.ids.map(id=>m[id]).filter(Boolean);setQueue(l,+b.dataset.playat,'list'+openList);return}
 if(b=g('data-up')){const L=lists[openList],i=+b.dataset.up;if(i>0){[L.ids[i-1],L.ids[i]]=[L.ids[i],L.ids[i-1]];LS.set('lists',lists);render()}return}
 if(b=g('data-rm')){lists[openList].ids.splice(+b.dataset.rm,1);LS.set('lists',lists);render();return}
 if(b=g('data-dellist')){const i=+b.dataset.dellist;sheet(`<h3>「${esc(lists[i].name)}」 목록을 지울까요?</h3><p>곡 파일은 지워지지 않습니다.</p><div class="bar"><button class="pill" data-yesdel="${i}">지우기</button><button class="ghost" data-close>그만두기</button></div>`);return}
 if(b=g('data-yesdel')){lists.splice(+b.dataset.yesdel,1);LS.set('lists',lists);openList=null;$('#sheet').classList.remove('open');render();return}
 if(b=g('data-yesdelmine')){const id=b.dataset.yesdelmine;await DB.del(id);mine=mine.filter(x=>x.id!==id);$('#sheet').classList.remove('open');render();toast('지웠습니다');return}
 if(e.target.closest('#addf')){addTo=null;$('#pick').click();return}
 if(e.target.closest('#adddir')){$('#pickdir').click();return}
 // ----- 내 앨범 -----
 if(b=g('data-malb')){mineAlb=b.dataset.malb;LS.set('mineAlb',mineAlb);render();scrollTo(0,0);return}
 if(b=g('data-mback')){mineAlb=null;LS.set('mineAlb',null);render();return}
 if(b=g('data-mplay')){const l=mineAlbums().get(b.dataset.mplay)||[];if(l.length){shuf=false;LS.set('shuf',false);$('#bshuf').classList.remove('on');setQueue(l,0,'mine:'+b.dataset.mplay)}return}
 if(b=g('data-mmix')){const l=mineAlbums().get(b.dataset.mmix)||[];if(l.length){setQueue(l,0,'mine:'+b.dataset.mmix,true);toast('섞어서 듣기')}return}
 if(e.target.closest('#newalb')){sheet(`<h3>새 앨범</h3><p>앨범 이름을 쓰고 「곡 고르기」를 누르세요. (이름은 비워 두어도 됩니다)<br>그 폴더의 곡을 모두 골라 주세요. (첫 곡을 길게 누르면 여러 곡을 고를 수 있습니다)</p><p class="hint">☁ <b>구글 드라이브·Dropbox</b>에 있는 곡은 파일 창 <b>왼쪽 위 ☰</b>를 누르고 「Drive」나 「Dropbox」를 고르세요. 고른 곡은 이 휴대폰 안에 저장되어 인터넷 없이도 들립니다.</p><div class="bar"><input type="text" id="albName" placeholder="앨범 이름 (예: 꼭 알아야 할 교향곡)" maxlength="60"><button class="pill" id="albgo">곡 고르기</button></div><button class="ghost" data-close>그만두기</button>`);return}
 if(e.target.id==='albgo'){const n=($('#albName').value||'').trim();if(!n){addTo=null;$('#sheet').classList.remove('open');$('#pick').click();return}if(n===NOALB){toast('다른 이름을 써 주세요');return}
  addTo=n;$('#sheet').classList.remove('open');$('#pick').click();return}
 if(b=g('data-maddto')){addTo=mineAlb===NOALB?null:mineAlb;$('#pick').click();return}
 if(b=g('data-mdelalb')){const l=mineAlbums().get(mineAlb)||[];sheet(`<h3>「${esc(mineAlb)}」 앨범을 지울까요?</h3><p>앨범 안의 ${l.length}곡이 이 앱에서 지워집니다. 휴대폰의 원래 파일은 그대로입니다.</p><div class="bar"><button class="pill" data-myesdelalb>지우기</button><button class="ghost" data-close>그만두기</button></div>`);return}
 if(b=g('data-myesdelalb')){const l=mineAlbums().get(mineAlb)||[];for(const s of l)await DB.del(s.id);const ids=new Set(l.map(s=>s.id));mine=mine.filter(x=>!ids.has(x.id));mineAlb=null;LS.set('mineAlb',null);$('#sheet').classList.remove('open');render();toast(`${l.length}곡을 지웠습니다`);return}
});
function delPending(s){sheet(`<h3>「${esc(s.title)}」을 지울까요?</h3><p>이 앱에서만 지워집니다. 휴대폰의 원래 파일은 그대로입니다.</p><div class="bar"><button class="pill" data-yesdelmine="${esc(s.id)}">지우기</button><button class="ghost" data-close>그만두기</button></div>`)}
document.addEventListener('submit',e=>{if(e.target.id!=='newl')return;e.preventDefault();const n=$('#lname').value.trim();if(!n)return;lists.push({name:n,ids:[]});LS.set('lists',lists);render();toast(`「${n}」을 만들었습니다`)});
const isAud=f=>/\.(mp3|m4a|aac|wav|flac|ogg|opus|wma|aif|aiff)$/i.test(f.name)||/^audio\//.test(f.type||'');
const byName=(x,y)=>(x.alb||'').localeCompare(y.alb||'','ko',{numeric:true})||x.f.name.localeCompare(y.f.name,'ko',{numeric:true});
$('#pick').addEventListener('change',async e=>{const to=addTo;addTo=null;const fs=[...e.target.files];e.target.value='';if(fs.length)await addSongs(fs.map(f=>({f,alb:to})).sort(byName),to)});
// 폴더 넣기 (컴퓨터): 폴더 이름이 앨범 이름이 됨
$('#pickdir').addEventListener('change',async e=>{const fs=[...e.target.files].filter(isAud);e.target.value='';if(!fs.length){toast('이 폴더에 음악 파일이 없습니다');return}
 await addSongs(fs.map(f=>{const p=(f.webkitRelativePath||'').split('/');return {f,alb:p.length>1?p[p.length-2]:null}}).sort(byName),null)});
// 끌어다 놓기 (컴퓨터): 파일이나 폴더를 창에 끌어다 놓으면 내 곡에 들어감
document.addEventListener('dragover',e=>{if([...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files')){e.preventDefault();document.body.classList.add('dropping')}});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dropping')});
document.addEventListener('drop',async e=>{const dt=e.dataTransfer;if(!dt||![...dt.types].includes('Files'))return;e.preventDefault();document.body.classList.remove('dropping');
 const ens=[...dt.items].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean),plain=[...dt.files],out=[];
 const walk=(en,alb)=>new Promise(res=>{if(en.isFile)en.file(f=>{if(isAud(f))out.push({f,alb});res()},()=>res());else if(en.isDirectory){const rd=en.createReader(),all=[];const step=()=>rd.readEntries(async es=>{if(es.length){all.push(...es);step()}else{for(const c of all)await walk(c,en.name);res()}},()=>res());step()}else res()});
 if(ens.length){for(const en of ens)await walk(en,null)}else for(const f of plain)if(isAud(f))out.push({f,alb:null});
 if(!out.length){toast('끌어다 놓은 것에 음악 파일이 없습니다');return}
 await addSongs(out.sort(byName),null)});
async function addSongs(items,to){const fs=items;let ok=0;
 for(const [i,{f,alb}] of fs.entries()){const id='my-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  if(fs.length>3)toast(`넣는 중… ${i+1} / ${fs.length}`);
  const dur=await new Promise(r=>{const a=new Audio();a.preload='metadata';a.onloadedmetadata=()=>{r(a.duration||0);URL.revokeObjectURL(a.src)};a.onerror=()=>r(0);a.src=URL.createObjectURL(f)});
  // 구글 드라이브·Dropbox 곡도 지금 휴대폰 안으로 받아 저장 (나중에 인터넷 없이도 들리게)
  let blob=f;try{blob=new Blob([await f.arrayBuffer()],{type:f.type||'audio/mpeg'})}catch(err){}
  const s={id,title:f.name.replace(/\.[^.]+$/,''),blob,dur,added:Date.now()};
  if(alb)s.alb=alb;
  if(await DB.put(s)){mine.push(s);ok++}}
 const als=[...new Set(items.map(x=>x.alb).filter(Boolean))];
 if(ok){mineAlb=to||(als.length===1?als[0]:NOALB);LS.set('mineAlb',mineAlb);tab='mine'}
 render();if(ok){toast(to?`「${to}」에 ${ok}곡을 넣었습니다`:als.length>1?`앨범 ${als.length}개에 ${ok}곡을 넣었습니다`:als.length?`「${als[0]}」에 ${ok}곡을 넣었습니다`:`${ok}곡을 넣었습니다`)}else{const er=DB.err;sheet(`<h3>곡을 넣지 못했습니다</h3><p>${er==='QuotaExceededError'?'이 휴대폰에 앱이 쓸 저장 공간이 모자랍니다. 곡 수를 줄이거나 다른 곡을 지운 뒤 다시 넣어 보세요.':er==='nodb'?'이 브라우저가 저장 공간을 막고 있습니다. 사파리 「개인정보 보호 브라우징」(검은 주소창) 탭이면 일반 탭으로 바꿔서 다시 해 보세요. 설정 → Safari → 「모든 쿠키 차단」이 켜져 있어도 저장이 막힙니다.':'이 기기에서 곡을 저장하지 못했습니다. 사파리 일반 탭인지, 파일이 휴대폰으로 다 받아졌는지 확인해 보세요.'}</p><p><small>오류: ${esc(er||'알 수 없음')}</small></p><div class="bar"><button class="ghost" data-close>닫기</button></div>`)}
}


// ---------- 성부 듣기 (연습) ----------
// catalog 곡에 parts가 있으면: 반주 파일을 au(기준 시계)로 틀고, 성부 파일들은 따로 틀면서 au에 박자를 맞춤.
// 성부마다 끔·작게·보통. 파일: {media}/parts/{곡번호}_{k}.m4a
let partsOn=LS.get('partsOn',false), PL=LS.get('partLv',{}), PX=[], fadeF=1;
// 아이폰·아이패드는 소리 크기(volume)를 바꿀 수 없으므로, 「작게」가 필요할 때만 Web Audio 볼륨 조절(GainNode)로 돌림
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let AC=null; const GN=new Map();
function gainFor(el){if(GN.has(el))return GN.get(el);
 try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();el.crossOrigin='anonymous';const g=AC.createGain();AC.createMediaElementSource(el).connect(g).connect(AC.destination);GN.set(el,g);return g}catch(e){return null}}
function setVol(el,v){v=Math.max(0,Math.min(1,v));el.muted=v===0;
 // 아이폰은 화면이 꺼지면 Web Audio가 멈춰 소리가 끊김 → 기본 재생(au)은 성부 듣기 때만 Web Audio로 돌림
 if(el===au&&IOS&&!GN.has(el)&&!partOn(queue[qi])){try{el.volume=v}catch(e){}return}
 if(GN.has(el)||(IOS&&v>0&&v<1)){const g=gainFor(el);if(g){try{el.volume=1}catch(e){}g.gain.value=v;if(AC.state!=='running')AC.resume().catch(()=>{});return}}
 try{el.volume=v}catch(e){}}
function setSrc(t){const s=trackSrc(t);if(partOn(t)||GN.has(au))au.crossOrigin='anonymous';else au.removeAttribute('crossorigin');au.src=s}
au.addEventListener('play',()=>{if(AC&&AC.state!=='running')AC.resume().catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(AC&&!au.paused&&AC.state!=='running')AC.resume().catch(()=>{})});
const LV={0:'끔',1:'작게',2:'보통'}, LVV=[0,0.3,1];
const hasParts=t=>!!(t&&t.album&&t.album.media&&Array.isArray(t.parts)&&t.parts.length);
const partOn=t=>partsOn&&hasParts(t);
const partUrl=(t,k)=>`${t.album.media}/parts/${String(t.n).padStart(2,'0')}_${k}.${t.album.partExt||'m4a'}`;
const lvOf=(t,k)=>{const v=(PL[t.id]||{})[k];return v==null?2:v};
function accVol(t){return LVV[lvOf(t,'acc')]}
function applyPartVols(){const t=queue[qi];
 setVol(au,partOn(t)?accVol(t)*fadeF:fadeF);
 for(const x of PX)setVol(x.el,LVV[lvOf(t,x.k)]*fadeF)}
function partsStop(){for(const x of PX){try{x.el.pause();x.el.removeAttribute('src');x.el.load()}catch(e){}}PX=[]}
function partsSetup(t){partsStop();if(!partOn(t))return;
 for(const p of t.parts){if(p.k==='acc')continue;const el=new Audio();el.preload='auto';el.crossOrigin='anonymous';el.src=partUrl(t,p.k);
  el.addEventListener('playing',()=>partSync());PX.push({k:p.k,el})}
 applyPartVols()}
function partSync(force){if(!PX.length)return;const c=au.currentTime;
 for(const x of PX){const el=x.el;
  if(au.paused){if(!el.paused)el.pause();continue}
  if(el.paused&&!el.ended){try{el.currentTime=c}catch(e){}el.play().catch(()=>{});continue}
  const d=el.currentTime-c, ad=Math.abs(d);
  if(ad>(force?0.15:0.3)){el.playbackRate=1;try{el.currentTime=c+0.03}catch(e){}}   // 많이 어긋나면 그 자리로 옮김
  else el.playbackRate=ad>0.02?Math.max(0.94,Math.min(1.06,1-d*0.6)):1}}            // 조금 어긋나면 살짝 빠르게·느리게 해서 소리 끊김 없이 맞춤
au.addEventListener('play',()=>partSync(true));au.addEventListener('pause',()=>partSync());
au.addEventListener('seeked',()=>partSync(true));au.addEventListener('timeupdate',()=>partSync());
au.addEventListener('ended',()=>{for(const x of PX)x.el.pause()});
setInterval(()=>{if(!au.paused)partSync()},250);
function setPartsOn(v){const t=queue[qi];partsOn=v;LS.set('partsOn',v);
 if(t&&t.album&&hasParts(t)){const pos=au.currentTime,pl=!au.paused;setSrc(t);partsSetup(t);
  au.addEventListener('loadedmetadata',()=>{au.currentTime=pos;if(pl)au.play().catch(()=>{})},{once:true});$('#psub').textContent=sub(t)}
 applyPartVols();syncNP();partsSheet();toast(v?'성부 듣기: 켬':'성부 듣기: 끔 (보통 듣기)')}
function setLv(k,v){const t=queue[qi];if(!t)return;PL[t.id]=PL[t.id]||{};PL[t.id][k]=v;LS.set('partLv',PL);applyPartVols();partsSheet()}
function soloPart(k){const t=queue[qi];if(!t)return;const o={};for(const p of t.parts)o[p.k]=p.k===k||p.k==='acc'?2:1;PL[t.id]=o;LS.set('partLv',PL);applyPartVols();partsSheet();
 toast(`「${t.parts.find(p=>p.k===k).name}」 크게, 다른 성부는 작게`)}
function partsSheet(){const t=queue[qi];if(!hasParts(t)){if($('#sheet').classList.contains('open')&&$('#partsBox'))$('#sheet').classList.remove('open');return}
 const rows=t.parts.map(p=>{const v=lvOf(t,p.k);return `<div class="prow"><button class="pname" data-psolo="${p.k}"${p.k==='acc'||!partsOn?' disabled':''}>${esc(p.name)}</button><div class="seg" role="group" aria-label="${esc(p.name)} 소리">${[0,1,2].map(i=>`<button data-plv="${p.k}|${i}" aria-pressed="${v===i}"${partsOn?'':' disabled'}>${LV[i]}</button>`).join('')}</div></div>`}).join('');
 const h=`<div id="partsBox"><h3>성부 듣기 · ${esc(label(t))}</h3>
 <div class="seg wide" role="group" aria-label="성부 듣기"><button data-pon="1" aria-pressed="${partsOn}">성부 듣기 켜기</button><button data-pon="0" aria-pressed="${!partsOn}">보통 듣기</button></div>
 <p class="phelp">${partsOn?'성부 이름을 누르면 그 성부만 크게, 다른 성부는 작게 들립니다.':'켜면 성부마다 끄고 켜며 들을 수 있습니다 (인터넷 연결 필요).'}</p>${rows}
 <div class="bar"><button class="ghost" data-pall="1"${partsOn?'':' disabled'}>모두 보통으로</button><button class="pill" data-close>닫기</button></div></div>`;
 if($('#sheet').classList.contains('open')&&$('#partsBox'))$('#sheetIn').innerHTML=h;else sheet(h)}
$('#sheet').addEventListener('click',e=>{const t=queue[qi];
 const on=e.target.closest('[data-pon]');if(on){const v=on.dataset.pon==='1';if(v!==partsOn)setPartsOn(v);return}
 const lv=e.target.closest('[data-plv]');if(lv){const [k,v]=lv.dataset.plv.split('|');setLv(k,+v);return}
 const so=e.target.closest('[data-psolo]');if(so){soloPart(so.dataset.psolo);return}
 if(e.target.closest('[data-pall]')&&t){delete PL[t.id];LS.set('partLv',PL);applyPartVols();partsSheet()}});
$('#npParts').onclick=()=>partsSheet();

// ---------- 큰 재생 화면 ----------
let npOpen=false;
function syncNP(){if(!npOpen)return;const t=queue[qi];
 $('#npTitle').textContent=$('#ptitle').textContent;$('#npSub').textContent=$('#psub').textContent;
 const img=$('#pimg').getAttribute('src')||'';if($('#npImg').getAttribute('src')!==img)$('#npImg').src=img;
 $('#npSrc').textContent=queue.length&&t?`${qi+1} / ${queue.length}`:'';
 const d=au.duration||0;$('#npCur').textContent=fmt(au.currentTime);$('#npDur').textContent=fmt(d);if(d&&!npSeeking)$('#npPos').value=au.currentTime/d*1000;
 $('#npPlay').innerHTML=svg(au.paused?'play':'pause');$('#npPlay').setAttribute('aria-label',au.paused?'재생':'멈춤');
 $('#npShuf').classList.toggle('on',shuf);$('#npRep').innerHTML=svg(repeat==='one'?'repeat1':'repeat')+({all:'전체 반복',one:'한 곡 반복',off:'반복 끔'})[repeat];$('#npRep').classList.toggle('on',repeat!=='off');
 const hp=hasParts(t);$('#npParts').hidden=!hp;if(hp){$('#npParts').innerHTML=svg('parts')+(partsOn?'성부 켬':'성부');$('#npParts').classList.toggle('on',partsOn)}
 $('#npSleep').innerHTML=svg('moon')+(sleepAt?`${Math.max(1,Math.ceil((sleepAt-Date.now())/60000))}분 뒤`:sleepEnd?'곡 끝나면':'타이머');$('#npSleep').classList.toggle('on',!!(sleepAt||sleepEnd))}
function openNP(){closeLyr();npOpen=true;$('#np').classList.add('open');syncNP()}
function closeNP(){npOpen=false;$('#np').classList.remove('open')}
$('#ptOpen').onclick=openNP;$('#ptOpen').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openNP()}};
$('#npClose').onclick=closeNP;
let npSeeking=false;
$('#npPos').addEventListener('input',()=>{npSeeking=true;if(au.duration)$('#npCur').textContent=fmt($('#npPos').value/1000*au.duration)});
$('#npPos').addEventListener('change',()=>{if(au.duration)au.currentTime=$('#npPos').value/1000*au.duration;npSeeking=false});
function skip(s){if(au.duration)au.currentTime=Math.max(0,Math.min(au.duration-0.5,au.currentTime+s));syncNP()}
$('#npBack').onclick=()=>skip(-10);$('#npFwd').onclick=()=>skip(10);
$('#npPlay').onclick=()=>$('#bplay').click();$('#npPrev').onclick=prev;$('#npNext').onclick=()=>next(false);
$('#npShuf').onclick=()=>{$('#bshuf').click();syncNP()};$('#npRep').onclick=()=>{$('#brep').click();syncNP()};
$('#npLyr').onclick=()=>{closeNP();openLyr()};$('#npInfo').onclick=()=>$('#binfo').click();
for(const ev of ['play','pause','timeupdate','loadedmetadata','emptied'])au.addEventListener(ev,syncNP);

// ---------- 잠들기 타이머 ----------
let sleepAt=0,sleepEnd=false;
function setSleep(m){sleepEnd=m==='end';sleepAt=typeof m==='number'?Date.now()+m*60000:0;fadeF=1;applyPartVols();
 $('#sheet').classList.remove('open');syncNP();toast(m==='end'?'이 곡이 끝나면 멈춥니다':m?`${m}분 뒤에 멈춥니다`:'잠들기 타이머를 껐습니다')}
function sleepTick(){if(!sleepAt)return;const left=sleepAt-Date.now();
 if(left<=0){sleepAt=0;au.pause();fadeF=1;applyPartVols();syncNP();toast('잠들기 타이머: 멈췄습니다');return}
 fadeF=left<10000?Math.max(0,left/10000):1;applyPartVols();} // 마지막 10초는 소리를 천천히 줄임
setInterval(sleepTick,1000);au.addEventListener('timeupdate',sleepTick);
au.addEventListener('play',()=>{if(!sleepAt){fadeF=1;applyPartVols()}});
$('#npSleep').onclick=()=>sheet(`<h3>잠들기 타이머</h3><p>정한 때가 되면 소리를 천천히 줄이고 멈춥니다.</p>${[15,30,45,60,90].map(m=>`<button class="opt" data-sleep="${m}">${m}분 뒤</button>`).join('')}<button class="opt" data-sleep="end">이 곡이 끝나면</button>${sleepAt||sleepEnd?'<button class="opt" data-sleep="0">타이머 끄기</button>':''}<button class="ghost" data-close style="margin-top:10px">닫기</button>`);
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-sleep]');if(!b)return;const v=b.dataset.sleep;setSleep(v==='end'?'end':+v);if(tab==='radio')render()});

// ---------- 설정: 글자 크기 · 화면 밝기 ----------
let zoomV=LS.get('zoom',1),themeV=LS.get('theme','light'),fontV=LS.get('font','sans');
const FONTS={sans:'"Noto Sans KR"',serif:'"Noto Serif KR",serif',sys:'system-ui'};
function applySet(){document.documentElement.style.setProperty('--z',zoomV);document.documentElement.style.setProperty('--font',FONTS[fontV]||FONTS.sans);
 const th=themeV==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):themeV;document.documentElement.dataset.theme=th;
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',th==='dark'?'#120e22':'#f7f4fc');fitPad()}
$('#bset').onclick=()=>{const seg=(k,cur,opts)=>`<div class="seg">${opts.map(([v,n])=>`<button data-set="${k}:${v}" aria-pressed="${String(cur)===String(v)}">${n}</button>`).join('')}</div>`;
 sheet(`<h3>설정</h3><p class="setrow">글자 크기</p>${seg('zoom',zoomV,[[1,'보통'],[1.15,'크게'],[1.3,'아주 크게']])}<p class="setrow">글꼴</p>${seg('font',fontV,[['sans','고딕'],['serif','명조'],['sys','휴대폰 글꼴']])}<p class="setrow">화면</p>${seg('theme',themeV,[['light','밝게'],['dark','어둡게'],['auto','휴대폰 따라']])}
 <p class="setrow">다 들으면</p>${seg('end',endV,[['again','처음부터 다시'],['radio','라디오로'],['stop','멈추기']])}<p class="setrow">듣는 동안 화면</p>${seg('wake',wakeV,[['off','저절로 꺼짐'],['on','켜 두기']])}<button class="opt" data-bghelp>${svg('help')}화면을 꺼도 계속 들으려면</button>
 <p class="setrow">도움</p><button class="opt" data-help>${svg('help')}도움말</button><button class="opt" data-intro>${svg('play')}처음 안내 다시 보기</button>${reportBtn()}${isOwner()?'':'<button class="linkish" data-wowner style="margin-top:10px">목사님 코드 넣기</button>'}
 <p class="setver">주찬양 플레이어 · 판 ${esc(window.BUILD||'')}</p><button class="pill" data-close style="margin-top:14px">닫기</button>`)};
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;const [k,v]=b.dataset.set.split(':');
 if(k==='zoom'){zoomV=+v;LS.set('zoom',zoomV)}else if(k==='font'){fontV=v;LS.set('font',fontV)}else if(k==='end'){endV=v;LS.set('endV',v)}else if(k==='wake'){wakeV=v;LS.set('wakeV',v);if(v==='on'&&!au.paused)wakeOn();else wakeOff()}else{themeV=v;LS.set('theme',themeV)}applySet();
 b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
// 화면을 꺼도 계속 듣는 법 (휴대폰 설정 안내)
$('#sheet').addEventListener('click',e=>{if(!e.target.closest('[data-bghelp]'))return;
 sheet(`<h3>화면을 꺼도 계속 들으려면</h3>
 <p><b>앱에서</b><br>· 설정 → 다 들으면 「처음부터 다시」 또는 「라디오로」<br>· 잠들기 타이머가 켜져 있으면 정한 때에 멈춥니다</p>
 <p><b>아이폰</b><br>· 사파리 탭에서 들으세요 (홈 화면에 추가한 앱보다 잠금 화면에서 잘 이어집니다)<br>· 설정 → 배터리 → <b>저전력 모드 끄기</b> (켜 있으면 화면이 꺼질 때 멈출 수 있음)<br>· 사파리 탭을 닫거나 다른 소리 앱을 틀면 멈춥니다<br>· 화면이 빨리 꺼지는 게 싫으면: 설정 → 디스플레이 및 밝기 → 자동 잠금</p>
 <p><b>안드로이드</b><br>· 설정 → 애플리케이션 → 크롬(또는 주찬양) → 배터리 → <b>제한 없음</b></p>
 <button class="pill" data-close style="margin-top:14px">닫기</button>`)});

// 재생 막대 높이에 맞춰 아래 여백 맞추기 (글자 크기를 바꿔도 가리지 않게)
function fitPad(){const h=$('#dock').offsetHeight,pb=pick?$('#pickbar').offsetHeight:0;document.documentElement.style.setProperty('--hh',$('header.top').offsetHeight+'px');
 document.body.style.paddingBottom=(h+pb+24)+'px';$('#pickbar').style.bottom=h+'px';$('#toast').style.bottom=(h+pb+16)+'px';$('#lyr').style.bottom=Math.max(0,h-14)+'px'}
addEventListener('resize',fitPad);

// ---------- 곡 사이 끊김 줄이기: 다음 곡을 미리 받아 둠 ----------
const pre=new Audio();pre.preload='auto';pre.muted=true;
function warmNext(){const n=queue[qi+1]||(repeat==='all'?queue[0]:null);if(!n||n.blob||n===queue[qi])return;const s=trackSrc(n);if(s&&pre.src!==new URL(s,location.href).href){pre.src=s;try{pre.load()}catch(e){}}}
au.addEventListener('canplaythrough',warmNext);

// ---------- 처음 안내 · 도움말 · 문제 알리기 · 별점 ----------
const INTRO=[
 ['듣기',`앨범에서 곡을 누르거나 <b>「차례로」</b>를 누르세요.<br>아래 재생 막대를 누르면 <b>큰 재생 화면</b>이 열립니다. 화면을 꺼도, 차에서도 계속 들립니다.`],
 ['반주 · 가사 · 악보',`<b>반주 고르기</b>에서 앙상블·피아노·관현악을 바꿀 수 있습니다.<br>아래 메뉴 <b>「가사·악보」</b>를 누르면 지금 부르는 줄이 보입니다.`],
 ['인터넷 없이 · 내 곡',`앨범 위 <b>「저장하기」</b>를 누르면 인터넷 없이 들을 수 있습니다.<br><b>「내 곡」</b>에는 휴대폰의 음악 파일을 넣어 들을 수 있습니다.`]];
function intro(i=0){const [h,b]=INTRO[i];sheet(`<div class="intro"><p class="step">${i+1} / ${INTRO.length}</p><h3>${h}</h3><p>${b}</p>
 <div class="bar">${i<INTRO.length-1?`<button class="pill" data-introgo="${i+1}">다음</button><button class="ghost" data-introend>건너뛰기</button>`:`<button class="pill" data-introend>시작하기</button>`}</div></div>`)}
const HELP=[['곡이 안 나와요','인터넷을 확인하세요. 앨범 위 「저장하기」를 해 두면 인터넷 없이 들립니다.'],
 ['차에서 다음 곡으로 넘기기','블루투스로 연결하면 운전대의 다음·이전 단추가 그대로 됩니다.'],
 ['반주를 바꾸면?','지금 듣던 자리에서 그대로 이어집니다.'],
 ['성부 듣기','큰 재생 화면의 「성부」를 누르면 소프라노·알토·테너·베이스를 따로 켜고 끄며 연습할 수 있습니다 (준비된 곡부터).'],
 ['잠들기 타이머','큰 재생 화면의 「타이머」 — 정한 시간이 되면 소리를 천천히 줄이고 멈춥니다.'],
 ['글자가 작아요','오른쪽 위 설정 → 글자 크기 「크게」·「아주 크게」.'],
 ['내 곡은 어디에 저장되나요?','이 기기 안에만 저장됩니다. 다른 사람에게 보이지 않습니다.']];
function help(){sheet(`<h3>도움말</h3>${HELP.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}<button class="pill" data-close style="margin-top:14px">닫기</button>`)}
function reportText(){const L=ERR.list.slice(-15).map(e=>`${e.t} [판 ${e.b}] ${e.m}`).join('\n')||'(기록된 문제 없음)';
 return `어떤 문제가 있었는지 적어 주세요:\n\n\n---- 자동으로 붙는 정보 ----\n판: ${window.BUILD||''}\n기기: ${navigator.userAgent}\n듣던 곡: ${queue[qi]?label(queue[qi]):''}\n최근 문제 기록:\n${L}`}
// 받는 주소는 곡 목록(catalog.json)의 contact — 앱 업데이트 없이 바꿀 수 있음. 없으면 기록 복사 단추
function reportBtn(){const c=CAT.contact;return c?`<a class="opt" href="mailto:${esc(c)}?subject=${encodeURIComponent('주찬양 플레이어 문제 알림')}&body=${encodeURIComponent(reportText())}">${svg('mail')}문제 알리기 (메일)</a>`:`<button class="opt" data-copyerr>${svg('mail')}문제 기록 복사하기</button>`}
const PLAY_URL='https://play.google.com/store/apps/details?id=org.eshel.chanyang';
function askRate(){if(!NATIVE||LS.get('rated',false))return;const n=LS.get('rateAsk',0);if(n>=2)return;LS.set('rateAsk',n+1);
 setTimeout(()=>sheet(`<h3>앨범을 끝까지 들으셨네요</h3><p>은혜가 되셨다면 별점과 한 줄 평을 남겨 주세요. 다른 분들이 이 음악을 찾는 데 큰 힘이 됩니다.</p>
 <div class="bar"><a class="pill" href="${PLAY_URL}" target="_blank" rel="noopener" data-rated>${svg('star')}별점 남기기</a><button class="ghost" data-close>나중에</button></div>`),800)}
$('#sheet').addEventListener('click',e=>{
 const g=e.target.closest('[data-introgo]');if(g){intro(+g.dataset.introgo);return}
 if(e.target.closest('[data-introend]')){LS.set('intro1',true);$('#sheet').classList.remove('open');return}
 if(e.target.closest('[data-intro]')){intro(0);return}
 if(e.target.closest('[data-help]')){help();return}
 if(e.target.closest('[data-copyerr]')){const s=reportText();(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>toast('문제 기록을 복사했습니다 — 메일·문자에 붙여 넣어 보내 주세요')).catch(()=>toast('복사하지 못했습니다'));return}
 if(e.target.closest('[data-rated]')){LS.set('rated',true);$('#sheet').classList.remove('open')}});

// ---------- 주찬양 라디오 ----------
// 1단계 「끝없이 섞어 듣기」 / 2단계 「시간표 라디오」: 시간대마다 프로그램, 같은 지역(시간대)에서는 모두 같은 시각에 같은 곡
// 날마다 새 방송표: radio.json(저장소)의 days[날짜] → 없으면 교회력·주제 돌림으로 앱이 스스로
let RADIO=LS.get('radio',null);
const RADIO_DEF={themes:[{id:'comfort',name:'위로',tracks:[4,9,10,22,23,21],verse:4},{id:'hope',name:'소망',tracks:[21,22,23,25,12],verse:21},{id:'victory',name:'이김',tracks:[6,15,16,24,13,18],verse:24},{id:'worship',name:'예배와 찬양',tracks:[8,10,11,18,16,13],verse:8},{id:'wait',name:'기다림',tracks:[25,19,14,3,7],verse:25},{id:'repent',name:'처음 사랑',tracks:[5,2,17,20],verse:5},{id:'kingdom',name:'하나님의 나라',tracks:[13,20,21,24],verse:13},{id:'thanks',name:'감사',tracks:[18,10,12,8,13,24],verse:18}],
 seasons:{advent:'wait',christmas:'worship',lent:'repent',easter:'victory',thanksgiving:'thanks'},ordinary:['comfort','worship','hope','victory','kingdom','repent'],days:{}};
const RD=()=>RADIO&&RADIO.themes?RADIO:RADIO_DEF;
function easterOf(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function seasonOf(d){const y=d.getFullYear(),day=new Date(y,d.getMonth(),d.getDate()),DAY=864e5;
 const xmas=new Date(y,11,25),adv1=new Date(xmas.getTime()-((xmas.getDay()||7)+21)*DAY);
 if(day>=adv1&&day<new Date(y,11,24))return 'advent';
 if(day>=new Date(y,11,24)||day<=new Date(y,0,6))return 'christmas';
 const E=easterOf(y);if(day>=new Date(E.getTime()-46*DAY)&&day<E)return 'lent';
 if(day>=E&&day<new Date(E.getTime()+49*DAY))return 'easter';
 if(d.getMonth()===10&&d.getDay()===4&&d.getDate()>=22&&d.getDate()<=28)return 'thanksgiving';
 return ''}
const SEASON_NAME={advent:'대강절',christmas:'성탄절',lent:'사순절',easter:'부활절기',thanksgiving:'추수감사절'};
function radioDay(d){const x=new Date(d);if(x.getHours()<5)x.setDate(x.getDate()-1);return x}
function dayKey(d){const x=radioDay(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`}
function dayPlan(d=new Date()){const R=RD(),k=dayKey(d),x=radioDay(d),D=(R.days||{})[k],th=id=>R.themes.find(t=>t.id===id);
 const s=seasonOf(x);let T=D&&th(D.theme);
 if(!T&&s&&R.seasons&&R.seasons[s])T=th(R.seasons[s]);
 if(!T){const o=R.ordinary||R.themes.map(t=>t.id);T=th(o[Math.floor(x.getTime()/864e5)%o.length])||R.themes[0]}
 return {key:k,theme:T,title:(D&&D.title)||SEASON_NAME[s]||'',greeting:(D&&D.greeting)||'',verse:(D&&D.verse)||T.verse,order:(D&&D.order)||T.tracks,notes:(D&&D.notes)||{},fresh:!!D}}
async function loadRadio(isWeb){try{const u=isWeb?'radio.json':'https://raw.githubusercontent.com/j63cho/Chanyang-media/main/radio.json?t='+Date.now();
 const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.themes){RADIO=j;LS.set('radio',j)}}}catch(e){}}
const PROGS=[
 {id:'sun',name:'주일 예배 준비',desc:'예배 전, 마음을 여는 찬양',days:[0],from:6,to:11,ver:'B',order:'album'},
 {id:'morn-x',name:'성탄 아침',desc:'새 성탄 찬양 피아노 — 1번부터 차례대로, 그다음은 주제별로 섞어서',from:5,to:9,ver:'A',order:'seq-mix',album:'advent-cantata',until:'2026-12-26'},
 {id:'morn',name:'아침 말씀',desc:'곡마다 말씀 한 구절과 함께 여는 아침',from:5,to:9,ver:'B',order:'album',after:'2026-12-26'},
 {id:'amsong',name:'오전의 찬양',desc:'새 성탄 찬양 60곡 관현악 — 처음 한 번(약 2시간 44분 소요됨)은 차례대로, 그다음은 주제별로 섞어서',from:9,to:12,ver:'C',album:'advent-cantata',order:'seq-mix',until:'2026-12-26'},
 {id:'rest0',name:'낮의 쉼',desc:'잔잔한 피아노 반주로 듣는 한낮',from:9,to:12,ver:'A',order:'mix',after:'2026-12-26'},
 {id:'rest-x',name:'성탄 한낮',desc:'새 성탄 찬양 앙상블 — 주제별로 섞어서',from:12,to:15,ver:'B',order:'theme-mix',album:'advent-cantata',until:'2026-12-26'},
 {id:'rest',name:'낮의 쉼',desc:'잔잔한 피아노 반주로 듣는 한낮',from:12,to:15,ver:'A',order:'mix',after:'2026-12-26'},
 {id:'john',name:'요한의 생명 복음',desc:'오라토리오 「요한의 생명 복음」 — 처음 한 번은 1번부터 차례대로, 그다음은 부별로 섞어서',from:15,to:17,order:'seq-mix',album:'john-oratorio'},
 {id:'eve-x',name:'성탄 저녁',desc:'새 성탄 찬양 관현악 — 주제별로 섞어서',from:17,to:22,ver:'C',order:'theme-mix',album:'advent-cantata',until:'2026-12-26'},
 {id:'eve',name:'위로와 소망',desc:'하루를 마치며 듣는 관현악 오라토리오',from:17,to:22,ver:'C',order:'album',after:'2026-12-26'},
 {id:'night',name:'밤의 평안',desc:'새 성탄 찬양 60곡 — 처음 한 번(약 2시간 44분 소요됨)은 피아노로 차례대로, 그다음은 노래 없는 반주를 주제별로 섞어서',from:22,to:29,ver:'A',ver2:'M',album:'advent-cantata',order:'seq-mix',until:'2026-12-26'},
 {id:'night0',name:'밤의 평안',desc:'조용히 잠드는 시간 — 잠들기 타이머와 함께',from:22,to:29,ver:'A',order:'mix',after:'2026-12-26'}];
// 기간이 정해진 편성(until 전날까지, after 날부터) — 방송일(새벽 5시 기준)로 셈
const progLive=(P,d)=>{const k=dayKey(d);return (!P.until||k<P.until)&&(!P.after||k>=P.after)};
// 낭독 방송(talks.json): 정해진 시각에 그날 회차를 먼저 틀고, 남은 시간은 찬양
const TPROGS=[
 {id:'t-medit',talk:'medit',name:'아침 묵상',desc:'하루 한 편, 책을 읽어 드립니다',from:7,to:8,ver:'B',order:'album'},
 {id:'t-story',talk:'story',name:'밤의 이야기',desc:'하루 한 장, 이야기를 들려 드립니다',from:21,to:22,ver:'A',order:'mix'}];
let TALKS=LS.get('talks',null);
const MEDIA='https://raw.githubusercontent.com/j63cho/Chanyang-media/main/';
async function loadTalks(isWeb){try{const u=isWeb?'talks.json':MEDIA+'talks.json?t='+Date.now();
 const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.medit){TALKS=j;LS.set('talks',j)}}}catch(e){}}
const TCOV={medit:'rev-med',story:'rev-story'},TBUY={medit:'nLoSEgAAQBAJ',story:'NQ0WEgAAQBAJ'};
const tbuy=T=>{const b=BKX&&BKX.find(x=>x.title===T.book);return b&&b.buy||(TBUY[T.id]?'https://play.google.com/store/books/details?id='+TBUY[T.id]:'')};
const tbuyBtn=T=>tbuy(T)?`<a class="ghost tbuy" href="${esc(tbuy(T))}" target="_blank" rel="noopener">${svg('book')}책 보기</a>`:'';
const tcov=T=>T.cover||(BKX&&bkCov(BKX.find(x=>x.title===T.book)))||(TCOV[T.id]?BKBASE+'covers/'+TCOV[T.id]+'.jpg?v=1204':'');
const talkOf=id=>TALKS&&TALKS[id]&&TALKS[id].eps?TALKS[id]:null;
function talkN(T,d=new Date()){const x=radioDay(d),[y,m,dd]=T.start.split('-').map(Number);return Math.round((new Date(x.getFullYear(),x.getMonth(),x.getDate())-new Date(y,m-1,dd))/864e5)}
const talkReady=(T,n)=>!!(T&&n>=0&&n<T.eps.length&&T.eps[n].src);
function talkIntro(T){return T.intro&&!(T.noIntro||[]).includes(-1)?{id:`talk-${T.id}-intro`,title:'주찬양 라디오 · '+T.name,src:T.intro,rp:T.name,talk:T.id,cover:tcov(T)}:null}
function talkList2(T,n){const e=talkTrack(T,n),i=talkIntro(T);return i&&!(T.noIntro||[]).includes(n)?[i,e]:[e]}
function talkTrack(T,n){const e=T.eps[n];return {id:`talk-${T.id}-${n}`,title:e.t,src:/^https?:/.test(e.src)?e.src:(window.BUILD==='웹'?'':MEDIA)+e.src,rp:T.name,talk:T.id,ep:n,cover:tcov(T),dur:e.dur}}
function progAt(d){const h=d.getHours(),hh=h<5?h+24:h,day=(h<5?(d.getDay()+6)%7:d.getDay());
 const tp=TPROGS.find(P=>hh>=P.from&&hh<P.to);if(tp){const T=talkOf(tp.talk);if(T&&talkReady(T,talkN(T,d)))return tp}
 return PROGS.find(P=>P.days&&P.days.includes(day)&&hh>=P.from&&hh<P.to&&progLive(P,d))||PROGS.find(P=>!P.days&&hh>=P.from&&hh<P.to&&progLive(P,d))||PROGS.find(P=>P.id==='rest')}
function progStart(P,d){const s=new Date(d);if(d.getHours()<5)s.setDate(s.getDate()-1);s.setHours(P.from%24,0,0,0);if(P.from>=24)s.setDate(s.getDate()+1);return s.getTime()}
function seeded(seed){let x=seed|0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)%100000)/100000}}
function progPool(P,d){const l=progPool0(P,d);return LS.get('rmine',false)&&mine.length?mixMine(l,P,d):l}
// 내 곡도 섞기(이 휴대폰에서만): 앨범 곡 3곡마다 내 곡 1곡을 끼움. 낭독은 건드리지 않음
function mixMine(l,P,d){const s=new Date(progStart(P,d)),r=seeded(s.getFullYear()*10000+(s.getMonth()+1)*100+s.getDate()+P.from+7);const m=mine.filter(x=>x.blob).map(x=>({...x,rp:P.name}));for(let i=m.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[m[i],m[j]]=[m[j],m[i]]}if(!m.length)return l;const out=[];let c=0,k=0;for(const t of l){out.push(t);if(!t.talk&&++c%3===0)out.push(m[k++%m.length])}return out}
function progPool0(P,d){
 // 한 앨범만: 처음 한 번은 차례대로, 그다음은 섞어서 (시간이 다 찰 때까지)
 if(P.album){const A=album(P.album);if(A){const base=A.tracks.filter(t=>t.src||A.media).map(t=>({...t,album:A,rv:P.ver,rp:P.name}));if(base.length){
  const s=new Date(progStart(P,d)),r=seeded(s.getFullYear()*10000+(s.getMonth()+1)*100+s.getDate()+P.from),out=P.order==='theme-mix'?[]:[...base];let tot=out.reduce((x,t)=>x+durOf(t),0);const need=(P.to-P.from)*3600+600;
  if(P.order==='seq-mix'||P.order==='theme-mix')while(tot<need){const g={};for(const t of base)(g[t.part||'']=g[t.part||'']||[]).push({...t,rv:P.ver2||P.ver});const m=[];
  // 주제별로 섞기: 주제 안의 곡 순서는 그대로, 주제 순서만 섞음
  const ks=Object.keys(g);for(let i=ks.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}for(const k of ks)m.push(...g[k]);
  if(out.length&&m[0].n===out[out.length-1].n)m.push(m.shift());out.push(...m);tot+=m.reduce((x,t)=>x+durOf(t),0)}
  return out}}}
 let l=[];for(const a of CAT.albums)if(!a.noradio)for(const t of a.tracks)if(t.src||a.media)l.push({...t,album:a,rv:P.ver,rp:P.name});
 if(P.order==='mix'){const s=new Date(progStart(P,d));const r=seeded(s.getFullYear()*10000+(s.getMonth()+1)*100+s.getDate()+P.from);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}}
 // 오늘의 주제 곡을 앞에 (첫 앨범 기준 곡 번호)
 const D=dayPlan(d),first=CAT.albums[0]&&CAT.albums[0].id,top=[];
 for(const n of D.order){const [ai,nn]=String(n).includes(':')?String(n).split(':'):[first,String(n)];const i=l.findIndex(t=>t.album.id===ai&&String(t.n)===nn);if(i>=0)top.push(l.splice(i,1)[0])}
 // 이번 주일 렉셔너리 본문과 이어지는 곡을 맨 앞에
 try{const rs=[...wkSongs(d),...rclSongs(rclNext(d))].filter((t,i,a)=>a.findIndex(u=>u.album.id===t.album.id&&String(u.n)===String(t.n))===i);for(const r of rs.reverse()){const i=l.findIndex(t=>t.album.id===r.album.id&&String(t.n)===String(r.n));if(i>=0)top.unshift(l.splice(i,1)[0])}}catch(e){}
 if(P.talk){const T=talkOf(P.talk),n=T?talkN(T,d):-1;if(talkReady(T,n))top.unshift(...talkList2(T,n))}
 return top.concat(l)}
const durOf=t=>parseFloat(t.dur)||120;
function radioNow(d=new Date()){const P=progAt(d),pool=progPool(P,d);if(!pool.length)return null;
 const total=pool.reduce((s,t)=>s+durOf(t),0);let off=((d.getTime()-progStart(P,d))/1000)%total;let i=0;
 while(i<pool.length-1&&off>=durOf(pool[i])){off-=durOf(pool[i]);i++}return {P,pool,i,off}}
const rawVer=t=>{const a=t.album;return t.rv&&a&&(a.versions||[]).find(x=>x.id===t.rv&&(x.local||a.media))||verOf(a)};
function radioTune(play){const R=radioNow();if(!R){toast('라디오에 틀 곡이 없습니다');return}
 const l=[...R.pool.slice(R.i),...R.pool.slice(0,R.i)];l.src='radio';l.prog=R.P.id;queue=l;qi=0;
 const off=R.off;au.addEventListener('loadedmetadata',()=>{if(off>2&&off<(au.duration||0)-3)au.currentTime=off},{once:true});
 load(play!==false);toast(`주찬양 라디오 — 「${R.P.name}」`)}
function radioMix(){const l=[];for(const a of CAT.albums)if(!a.noradio)for(const t of a.tracks)if(t.src||a.media)l.push({...t,album:a,rp:'끝없이 섞어 듣기'});
 const s=shuffled(l,-1);s.src='radio-mix';queue=s;qi=0;load(true)}
// ---------- 렉셔너리(RCL) A·B·C — 이번 주일 본문 ----------
let RCL=LS.get('rcl',null);
// 52주 절기찬송가 배치표(A·B·C 3년 날짜 확정) — 주일마다 52주 곡·짝 시편·아하
let WK=LS.get('wk52',null);
async function loadWk(isWeb){const urls=isWeb?['wk52.json']:['https://raw.githubusercontent.com/j63cho/Chanyang-media/main/wk52.json?t='+Date.now(),'wk52.json'];
 for(const u of urls){try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});
  if(r.ok){const j=await r.json();if(j&&j.y&&j.s){WK=j;LS.set('wk52',j);return}}}catch(e){}}}
// 설교 노트(날짜별): Chanyang-media sermons.json — 「교회력 A·B·C 주일 계획표」에서 옮김
let SERM=LS.get('sermons',null);
async function loadSermons(isWeb){const urls=isWeb?['sermons.json']:['https://raw.githubusercontent.com/j63cho/Chanyang-media/main/sermons.json?t='+Date.now(),'sermons.json'];
 for(const u of urls){try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(u,{signal:ctl.signal,cache:'no-store'});
  if(r.ok){const j=await r.json();if(j&&j.days){SERM=j;LS.set('sermons',j);return}}}catch(e){}}}
async function loadRcl(isWeb){const urls=isWeb?['rcl.json']:['https://raw.githubusercontent.com/j63cho/Chanyang-media/main/rcl.json?t='+Date.now(),'rcl.json'];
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
 if(v==='sun'){const rk=rclKey(d)||{y:'',name:''};I.list=worReadings(rk);I.txt=pk(I.list);I.head=`${rk.name||''}${rk.y?' (교회력 '+rk.y+'해)':''}`;I.tie=rk.name||'';I.rcl=1;return I}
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
 if(v==='sun')return rclRow();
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
 for(const k in out){if(k!=='titlec'&&!WNF.some(f=>f[0]===k))delete out[k];else out[k]=out[k].trim()}return out}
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
 {const I=wSvcInfo(d),mm=String(I.len).match(/(\d+)(?:~(\d+))?/),lo=mm?+mm[1]:0,hi=mm?+(mm[2]||mm[1]):0,mn=Math.max(1,Math.round(ch/350)),okk=!lo||(mn>=lo*0.8&&mn<=hi*1.2);rows.push(['분량',ch.toLocaleString()+'자(공백 뺀 수) · 말로 약 '+mn+'분 (분당 350자로 어림) · 목표 '+I.len,okk?'ok':'warn'])}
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
${E.text?'설교 본문: '+E.text+'\n':''}${E.title?'설교 제목: '+E.title+'\n':''}${f?'방법론: 「'+f[1]+'」 — '+f[3]+'\n':''}${t?'구조: 「'+t[1]+'」 — '+t[3]+'\n':''}${ol.length?'준비한 개요:\n'+ol.map(x=>'· '+x).join('\n')+'\n':''}
평가 기준 ${I.crit?9:8}가지: 본문 충실도 / 구조(${t?'「'+t[1]+'」가 뼈대로 서 있는가':'원고 스스로의 구조가 분명한가'}) / 방법론(${f?'「'+f[1]+'」의 흐름을 따랐는가':'일관된 방식이 있는가'}) / 아하·반전 / 인사이트·감동 / 적용 / 고백 / 문장·전달(쉬운 말, 숨 쉬는 자리, 군더더기)${I.crit?' / '+I.kind+' 예배에 맞음('+I.crit+', 분량 '+I.len+')':''}.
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
 <h1>설교 목록</h1><table>${a.map(x=>{const dt=new Date(x.k.slice(-10)+'T12:00:00');return `<tr><td>${dt.getFullYear()}.${dt.getMonth()+1}.${dt.getDate()}</td><td><b>${x.title?'「'+esc(x.title)+'」':'(제목 없음)'}</b><br>${esc(x.text)}${x.name?' · '+esc(x.name):''}</td></tr>`}).join('')}</table><p class="f">주찬양 플레이어 · 예배·설교 도우미</p><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}
function worShell(){const d=worDate(),k0=rclKey(d)||{y:'?',key:'',name:'평일'},I=wSvcInfo(d),v=I.v,k=v==='sun'?k0:Object.assign({},k0,{name:I.head}),[cn,cc]=litColor(k0.key),s=worState(),E=sermOf(d);
 const ds=`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`,W=wkPick(d);
 const txt=I.txt;
 const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const dbar=`<div class="rcl wcard wdbar">${isOwner()?`<div class="wpick wsvc">${WSVC.map(([id,n])=>`<button class="${id===v?'on':''}" data-wsvc="${id}">${n}</button>`).join('')}</div>`:''}<div class="wdrow"><button class="ghost" data-wgo="${v==='dawn'||v==='sp'?-1:-7}" aria-label="앞으로">◀</button><input type="date" data-wdate value="${iso}" aria-label="날짜 고르기"><button class="ghost" data-wgo="${v==='dawn'||v==='sp'?1:7}" aria-label="뒤로">▶</button><button class="ghost" data-wgo="0">${{sun:'이번 주일',dawn:'오늘',wed:'이번 수요일',fri:'이번 금요일',sp:'오늘'}[v]}</button></div>
 <div class="wdrow"><b>${ds}</b><span class="chip soft">${esc(k.name||'')}</span><span class="chip wcol" style="--lc:${cc}">절기색 ${cn}</span><span class="wdsp"></span><button class="ghost" data-wfont="-1" aria-label="글자 작게">가-</button><button class="ghost" data-wfont="1" aria-label="글자 크게">가+</button></div></div>`;
 const note=worNoteCard(d,k,E,cn,cc,ds,W).replace('<h2 class="wh" id="ws3">설교 노트</h2>','');
 if(!isOwner())return `<section class="bible wor wf${LS.get('worFont',0)}">${bmodeBar('wor')}${dbar}${note}</section>`;
 return `<section class="bible wor wf${LS.get('worFont',0)}">${bmodeBar('wor')}${dbar}
 <nav class="w3nav"><button data-wjump="ws1"><b>1</b>개요·자료 만들기</button><button data-wjump="ws2"><b>2</b>설교 작성하기</button><button data-wjump="ws3"><b>3</b>설교 평가하기</button></nav>
 <div data-ws="1"><h2 class="wh w3h" id="ws1"><b>1</b>${v==='sun'?'':esc(I.kind)+' '}설교 준비 — 개요·자료 만들기</h2>
 <div class="rcl wcard">
  <p class="wsoft">이 앱은 설교를 대신 만들지 않고, 설교의 완성을 돕습니다. 본문과 설교 설계(방법론·구조)를 고르고 「개요·자료 만들기」를 누르면 연결한 내 AI가 개요와 자료(후보와 재료)를 만들어 아래 노트에 넣습니다.</p>
  ${wSvcPick(d,I)}
  <p class="wsel">${esc(txt||'(본문을 정해 주세요)')}${v!=='sun'?` <small class="wsoft">· ${esc(I.kind)} · ${esc(I.len)}</small>`:''}</p>
  <label>강조하고 싶은 점 (있으면)<textarea data-wf="focus" rows="2" placeholder="예: 기다림이 아니라 오심 — 강림의 기쁨">${esc(s.focus||'')}</textarea></label>
  <p class="wsoft" style="margin:.6rem 0 .3rem">설교 설계 <small>(고르면 AI 질문과 평가에 반영됩니다)</small></p>
  <div class="wdesign">${worPickRow('방법론',WFORM,worForm(),'data-wform',[[0,'형식'],[10,'이름 있는 방법']])}${worPickRow('구조',WSTR,worStr(),'data-wstr')}</div>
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
${rd.length?'함께 읽는 본문: '+rd.map(x=>(x[1].startsWith(x[0].replace(/ [①②]/,''))?x[1]:x[0]+' '+x[1])).join(' / ')+'\n':''}${I.det?'예식 정보: '+I.det+'\n':''}${s.title?'설교 제목: '+s.title+'\n':''}${s.focus?'강조하고 싶은 점: '+s.focus+'\n':''}
위 본문으로 ${I.kind} 설교의 개요와 자료를 준비해 주세요. 설교 분량은 ${I.len} 기준입니다.${I.guide?' '+I.guide+'.':''} 설교는 제가 직접 완성합니다. 완성된 설교문이나 원고를 대신 써 주지 말고, 제가 고를 수 있는 뼈대와 재료(후보)만 주세요. 아하·반전·인사이트·감동·적용·고백은 완성된 문장이 아니라 후보와 재료로 한두 줄씩 주세요.
- 먼저 본문의 문맥(앞뒤 장)과 흐름을 짧게
- 아하·반전·인사이트·감동·적용·고백 여섯 단계로 전개: 아하(본문에서 새롭게 보이는 점), 반전(뜻밖에 뒤집히는 장면), 인사이트(함께 읽는 본문과 만나는 깊은 뜻, 성경 근거 구절과 함께), 감동(듣는 이의 삶에 닿는 자리), 적용(이번 주 실천 세 가지), 고백(짧은 기도)
- 예화 2~3개: 실화만 쓰고 출처를 밝히기 (지어낸 예화는 쓰지 않음, 사실인지 확실하지 않으면 「확인 필요」라고 표시)
- 여러 견해를 다 늘어놓지 말고, 구분이 필요하면 성경 근거로 분명하게
${I.tie?'- 절기('+I.tie+')와 이어지는 점\n':''}${worFormOf()?'- 설교 방법론: '+worFormOf()[3]+'으로 구성\n':''}${worStrOf()?'- 설교 구조: '+worStrOf()[3]+'\n':''}- 설교 제목 후보 세 가지
${(()=>{const pk=worPas(txt),cur=wKey(d),o=pk?worArchive().find(x=>x.k!==cur&&worPas(x.text)===pk):null;return o?'- 같은 본문으로 한 지난 설교 「'+(o.title||'제목 없음')+'」('+o.k+')와 겹치지 않는 새 각도로\n':''})()}- 표현: 구원은 '받는' 것, 성경 인용 밖에서는 '떡' 대신 '빵', 「대림절」 대신 「대강절」
은퇴한 장로교 목사의 설교 준비를 돕는 형식으로, 한국어로.
${worOutlineAsk()}형식: 아래 제목을 한 줄에 하나씩 단독으로 쓰고 그 아래에 내용을 써 주세요(앱이 제목을 보고 칸에 나눕니다): 제목 후보 / 설교 개요 / 문맥과 흐름 / 아하 / 반전 / 인사이트 / 감동 / 적용 / 고백 / 예화${I.tie?' / 절기와 이어지는 점':''}. 적용은 1. 2. 3. 번호로.`}
function worOrderText(){const d=worDate(),k=rclKey(d)||{name:''},rd=worReadings(k),s=worState();
 const read=rd.filter(x=>!/시편/.test(x[0])||!rd.some(y=>/구약/.test(y[0]))).filter(x=>!/②/.test(x[0])).map(x=>x[1]).join(' · ');
 return {d,k,s,rows:s.items.map(it=>[it.t,it.v||(it.t.includes('봉독')?read:it.t==='설교'?(s.title||''):'')])}}
function worPrintHtml(){const {d,k,s,rows}=worOrderText();
 return `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc((s.church||'주일')+' 예배 순서')}</title><style>body{font-family:"Noto Serif KR",serif;max-width:640px;margin:32px auto;padding:0 20px;color:#222}h1{text-align:center;font-size:26px;margin:0}p.c{text-align:center;color:#555;margin:6px 0 22px}table{width:100%;border-collapse:collapse;font-size:17px}td{padding:9px 6px;border-bottom:1px dotted #bbb;vertical-align:top}td:first-child{width:38%;font-weight:700}.f{text-align:center;color:#777;font-size:13px;margin-top:26px}@media print{body{margin:0 auto}}</style>
 <h1>${esc(s.church||'')} 주일 예배</h1><p class="c">${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 · ${esc(k.name||'')}${s.preacher?' · 설교 '+esc(s.preacher):''}</p>
 <table>${rows.map(([t,v])=>`<tr><td>${esc(t)}</td><td>${esc(v)}</td></tr>`).join('')}</table><p class="f">주찬양 플레이어 · 예배·설교 도우미</p><script>onload=()=>setTimeout(()=>print(),300)<\/script></html>`}
function worShareText(){const {d,k,s,rows}=worOrderText();return `${s.church||''} 주일 예배 — ${d.getMonth()+1}월 ${d.getDate()}일 ${k.name||''}\n`+rows.map(([t,v])=>`· ${t}${v?' — '+v:''}`).join('\n')}
async function worCopy(t){try{await navigator.clipboard.writeText(t);toast('복사했습니다');return true}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');toast('복사했습니다')}catch(_){toast('복사하지 못했습니다')}x.remove();return false}}
// ---------- 성경 읽기 (개역한글) ----------
let BIDX=null;const BCACHE={};let bpos=LS.get('bpos',{i:0,c:1});
async function bIndex(){if(BIDX)return BIDX;try{BIDX=await (await fetch('bible/index.json')).json()}catch(e){}return BIDX}
async function bBook(i){if(BCACHE[i])return BCACHE[i];const r=await fetch(`bible/${String(i+1).padStart(2,'0')}.json`);if(!r.ok)throw new Error('bible '+i);return BCACHE[i]=await r.json()}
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
function bmodeBar(m){return `<div class="bmode"><button data-bmode="bible" class="${m==='bible'?'on':''}">성경</button><button data-bmode="wor" class="${m==='wor'?'on':''}">예배·설교</button><button data-bmode="book" class="${m==='book'?'on':''}">조재원 목사 저서</button></div>`}
function bibleShell(){return `<section class="bible">${bmodeBar('bible')}<div class="btop"><button class="ghost" data-bpick="book" id="bBookBtn">${svg('book')}<b>…</b></button><button class="ghost" data-bpick="ch" id="bChBtn">…장</button><button class="ghost bsrch" data-bsearch aria-label="성경 검색">${svg('search')}찾기</button><span class="bver">개역한글</span><button class="ghost bread" id="bRead" data-blisten aria-label="본문 듣기">${svg('play')}듣기</button><button class="ghost brate" data-brate aria-label="읽는 빠르기">${bRateLabel()}</button><button class="ghost brate" data-bvoice aria-label="목소리 고르기">목소리</button><button class="ghost bfont" data-bset aria-label="글꼴과 글자 크기">가</button></div><div id="btext" class="btext"><p class="empty">불러오는 중…</p></div>
 <div class="bar bnavbar"><button class="ghost" data-bgo="-1">◀ 앞 장</button><button class="ghost" data-bgo="1">다음 장 ▶</button></div></section>`}
async function bibleLoad(){const X=await bIndex();const t=$('#btext');if(!t)return;if(!X){t.innerHTML='<p class="empty">성경 파일을 열 수 없습니다.</p>';return}
 let {i,c}=bpos;i=Math.max(0,Math.min(65,i|0));c=Math.max(1,Math.min(X.books[i][2],c|0));bpos={i,c};LS.set('bpos',bpos);
 const B=await bBook(i);if(tab!=='bible')return;
 $('#bBookBtn b').textContent=B.n;$('#bChBtn').textContent=c+'장';
 t.innerHTML=`<h2 class="bch">${esc(B.n)} ${c}장</h2>`+bVerses(B,[[c,1,c,999]]);if(BHL&&BHL.i===i&&BHL.c===c){const p=t.querySelectorAll('.bv')[BHL.v-1];BHL=null;if(p){p.classList.add('hit');setTimeout(()=>p.scrollIntoView({block:'center',behavior:'smooth'}),60)}}}
// ---------- 성경 찾기: 구절 바로 가기 + 낱말 검색 ----------
let BHL=null;
function bFindBook(s){s=s.replace(/\s/g,'').replace(/1서$/,'일서').replace(/2서$/,'이서').replace(/3서$/,'삼서').replace(/^요(\d)/,(m,d)=>'요'+'일이삼'[d-1]);
 const B=BIDX.books;let i=B.findIndex(b=>b[0]===s||b[1]===s);if(i>=0)return i;
 const c=B.map((b,k)=>b[0].startsWith(s)?k:-1).filter(k=>k>=0);return c.length===1?c[0]:-1}
function bRef(q){q=q.trim().replace(/[.,]/g,' ');let m=q.match(/^(.+?)\s*(\d+)\s*(?:장|편|:)?\s*(?:(\d+)\s*절?)?\s*$/);
 if(m){const i=bFindBook(m[1]);if(i>=0){const c=Math.min(+m[2]||1,BIDX.books[i][2]);return {i,c,v:m[3]?+m[3]:0}}}
 const i=bFindBook(q);return i>=0?{i,c:1,v:0}:null}
let BSR={q:'',scope:LS.get('bscope','all'),hits:[],shown:0};
function bSearchSheet(){const sc=BSR.scope;sheet(`<h3>성경 찾기</h3><form id="bsForm" class="bsform"><input id="bsQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="요 3:16 · 시편 23편 · 사랑" value="${esc(BSR.q)}"><button class="pill" type="submit">찾기</button></form>
 <div class="bscope">${[['all','전체'],['ot','구약'],['nt','신약'],['book','이 책만']].map(([k,l])=>`<button data-bscope="${k}" class="${k===sc?'on':''}">${l}</button>`).join('')}</div>
 <p class="bshelp">구절은 「요 3:16」, 「요한복음 3장 16절」, 「시 23」처럼, 낱말은 「사랑」, 「목자 양」처럼 넣으세요. 띄어 쓴 낱말은 모두 들어 있는 구절을 찾습니다.</p>
 <div id="bsRes" class="bsres">${BSR.hits.length?'':''}</div><button class="ghost" data-close>닫기</button>`);
 if(BSR.hits.length)bsRender();setTimeout(()=>{const q=$('#bsQ');if(q&&!BSR.hits.length)q.focus()},120)}
async function bSearch(q){q=q.trim();BSR.q=q;const R=$('#bsRes');if(!q||!R)return;
 const ref=/\d/.test(q)||bFindBook(q)>=0?bRef(q):null;
 if(ref){BHL=ref.v?ref:null;bGo(ref.i,ref.c);return}
 const words=q.split(/\s+/).filter(Boolean);if(words.join('').length<1)return;
 const X=BIDX,sc=BSR.scope;let ids=[...Array(66).keys()];if(sc==='ot')ids=ids.slice(0,39);else if(sc==='nt')ids=ids.slice(39);else if(sc==='book')ids=[bpos.i];
 const run=BSR.run=(BSR.run||0)+1;BSR.hits=[];BSR.shown=0;R.innerHTML='<p class="empty">찾는 중… 0%</p>';
 for(let k=0;k<ids.length;k++){const i=ids[k];let B;try{B=await bBook(i)}catch(e){continue}if(run!==BSR.run)return;
  B.c.forEach((vs,ci)=>vs.forEach((t,vi)=>{if(words.every(w=>t.includes(w)))BSR.hits.push([i,ci+1,vi+1])}));
  if(k%6===5){const p=R.querySelector('.empty');if(p)p.textContent=`찾는 중… ${Math.round((k+1)/ids.length*100)}%`}}
 bsRender()}
function bsMark(t,words){let h=esc(t);for(const w of words){const e=esc(w);if(e)h=h.split(e).join(`<mark>${e}</mark>`)}return h}
function bsRender(more){const R=$('#bsRes');if(!R)return;const H=BSR.hits,words=BSR.q.split(/\s+/).filter(Boolean),X=BIDX;
 if(!H.length){R.innerHTML=`<p class="empty">「${esc(BSR.q)}」이(가) 들어 있는 구절이 없습니다.</p>`;return}
 const cnt={};for(const h of H)cnt[h[0]]=(cnt[h[0]]||0)+1;
 if(!more){BSR.shown=0;R.innerHTML=`<p class="bscount">「${esc(BSR.q)}」 ${H.length.toLocaleString()}구절 · ${Object.keys(cnt).length}권</p><div class="bsbooks">${Object.entries(cnt).map(([i,n])=>`<button data-bsjump="${i}">${esc(X.books[i][1])} ${n}</button>`).join('')}</div><div id="bsList"></div>`}
 const L=$('#bsList');const a=BSR.shown,z=Math.min(H.length,a+150);let h='',last=a?H[a-1][0]:-1;
 for(let k=a;k<z;k++){const [i,c,v]=H[k];if(i!==last){h+=`<h4 class="bsbk" id="bsb${i}">${esc(X.books[i][0])}</h4>`;last=i}
  h+=`<button class="bshit" data-bhit="${i}|${c}|${v}"><b>${esc(X.books[i][1])} ${c}:${v}</b> ${bsMark(BCACHE[i].c[c-1][v-1],words)}</button>`}
 BSR.shown=z;const old=$('#bsMore');if(old)old.remove();L.insertAdjacentHTML('beforeend',h+(z<H.length?`<button id="bsMore" class="ghost" data-bsmore>더 보기 (${(H.length-z).toLocaleString()}구절 남음)</button>`:''))}
document.addEventListener('submit',e=>{if(e.target.id==='bsForm'){e.preventDefault();bSearch($('#bsQ').value)}});
document.addEventListener('click',e=>{let b;
 if(e.target.closest('[data-bsearch]')){bIndex().then(X=>X?bSearchSheet():toast('성경을 열 수 없습니다'));return}
 if(b=e.target.closest('[data-bscope]')){BSR.scope=b.dataset.bscope;LS.set('bscope',BSR.scope);document.querySelectorAll('[data-bscope]').forEach(x=>x.classList.toggle('on',x===b));if(BSR.q&&BSR.hits.length)bSearch(BSR.q);return}
 if(b=e.target.closest('[data-bhit]')){const [i,c,v]=b.dataset.bhit.split('|').map(Number);BHL={i,c,v};bGo(i,c);return}
 if(e.target.closest('[data-bsmore]')){bsRender(true);return}
 if(b=e.target.closest('[data-bsjump]')){const i=+b.dataset.bsjump;let el=$('#bsb'+i);while(!el&&BSR.shown<BSR.hits.length){bsRender(true);el=$('#bsb'+i)}if(el)el.scrollIntoView({block:'start',behavior:'smooth'});return}
});
function bPicker(kind){const X=BIDX;if(!X)return;
 if(kind==='book'){const g=(a,z)=>X.books.slice(a,z).map((b,k)=>`<button class="bpk${a+k===bpos.i?' on':''}" data-bbook="${a+k}" title="${esc(b[0])}">${esc(b[1])}</button>`).join('');
  sheet(`<h3>성경 고르기</h3><h4 class="bgh">구약</h4><div class="bgrid">${g(0,39)}</div><h4 class="bgh">신약</h4><div class="bgrid">${g(39,66)}</div><button class="ghost" data-close>닫기</button>`)}
 else{const n=X.books[bpos.i][2];sheet(`<h3>${esc(X.books[bpos.i][0])} — 장 고르기</h3><div class="bgrid">${Array.from({length:n},(_,k)=>`<button class="bpk${k+1===bpos.c?' on':''}" data-bch="${k+1}">${k+1}</button>`).join('')}</div><button class="ghost" data-close>닫기</button>`)}}
function bGo(i,c){bStop();bpos={i,c};LS.set('bpos',bpos);$('#sheet').classList.remove('open');if(tab!=='bible'){tab='bible';closeNP();closeLyr();render()}else bibleLoad();scrollTo(0,0)}
document.addEventListener('click',e=>{let b;
 if(e.target.closest('[data-golib]')){closeLyr();tab='album';render();scrollTo(0,0);return}
 if(e.target.closest('[data-bset]')){$('#bset').click();return}
 if(b=e.target.closest('[data-bref]')){bShow(b.dataset.bref,b.dataset.btitle);return}
 if(b=e.target.closest('[data-bread]')){const [i,c]=b.dataset.bread.split('|').map(Number);bGo(i,c);return}
 if(b=e.target.closest('[data-bpick]')){bPicker(b.dataset.bpick);return}
 if(b=e.target.closest('[data-bbook]')){bpos={i:+b.dataset.bbook,c:1};LS.set('bpos',bpos);bPicker('ch');return}
 if(b=e.target.closest('[data-bch]')){bGo(bpos.i,+b.dataset.bch);return}
 if(b=e.target.closest('[data-bgo]')){const X=BIDX;if(!X)return;let {i,c}=bpos;c+=+b.dataset.bgo;
  if(c<1){if(i>0){i--;c=X.books[i][2]}else c=1}else if(c>X.books[i][2]){if(i<65){i++;c=1}else c=X.books[i][2]}
  bGo(i,c)}});
// ---------- 조재원 목사 저서 — 조재원 목사 책 읽기·듣기 (앞 20% 무료, 나머지는 열쇠 코드로 엶) ----------
const BKBASE='https://raw.githubusercontent.com/j63cho/Chanyang-media/main/books/';
const bkCov=x=>x&&x.cover?BKBASE+x.cover+'?v=1204':'';
var BKX=null,BKF={},BKL={};
function bkPos(){return LS.get('bkpos',{id:null,n:null})}
function bkSetPos(p){LS.set('bkpos',p)}
async function bkIndex(){if(BKX)return BKX;try{BKX=await (await fetch(BKBASE+'index.json?t='+Date.now(),{cache:'no-store'})).json()}catch(e){BKX=null}return BKX}
function bkBook(id){return (BKX||[]).find(b=>b.id===id)}
function bkCode(id){return LS.get('bkcode_'+id,'')}
async function bkKey(code){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('jcy-book:'+String(code).toUpperCase().replace(/[^A-Z0-9]/g,'')));return crypto.subtle.importKey('raw',d,'AES-GCM',false,['decrypt'])}
async function bkUnlock(id,code){const buf=new Uint8Array(await (await fetch(BKBASE+id+'/locked.bin?v='+((bkBook(id)||{}).v||''))).arrayBuffer());
 const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},await bkKey(code),buf.slice(12));BKL[id]=JSON.parse(new TextDecoder().decode(p));return true}
async function bkChapter(id,n){const b=bkBook(id);if(!b)return null;
 if(n<b.free){if(!BKF[id])BKF[id]=await (await fetch(BKBASE+id+'/free.json?v='+b.v)).json();return BKF[id][n]}
 if(!BKL[id]){const c=bkCode(id);if(!c)return 'locked';try{await bkUnlock(id,c)}catch(e){LS.set('bkcode_'+id,'');return 'locked'}}
 return BKL[id][n-b.free]||null}
function bookShell(){return `<section class="bible">${bmodeBar('book')}<div id="bkbody"><p class="empty">책장을 여는 중…</p></div></section>`}
async function bookLoad(){const X=await bkIndex();const w=$('#bkbody');if(!w)return;
 if(!X){w.innerHTML='<p class="empty">책 목록을 열 수 없습니다. 인터넷을 확인해 주세요.</p>';return}
 const p=bkPos();const b=p.id&&bkBook(p.id);
 if(!b){const last=LS.get('bklast',null),lb=last&&bkBook(last.id);
  w.innerHTML=(lb?`<button class="bkcard bkcont" data-bkopen="${lb.id}" data-bkn="${last.n}"><b>▶ 이어 읽기</b><span>${esc(lb.title)} · ${esc(lb.chapters[last.n]||'')}</span></button>`:'')+
   '<h2 class="bkshelf">조재원 목사 저서</h2>'+X.map(x=>`<button class="bkcard${x.cover?' hascov':''}" data-bkopen="${x.id}">${x.cover?`<img class="bkcov" src="${esc(bkCov(x))}" alt="" loading="lazy">`:''}<div><b>${esc(x.title)}</b><span>${esc(x.sub)} · ${esc(x.author)}</span><span class="bkmeta">${x.chapters.length}개 장 · ${bkCode(x.id)?'전체 열림 ✓':'앞 '+x.free+'개 장 무료'}</span></div></button>`).join('');return}
 if(p.n==null){const open=!!bkCode(b.id);
  w.innerHTML=`<div class="bktop"><button class="ghost" data-bkhome>‹ 책장</button></div>${b.cover?`<img class="bkhero" src="${esc(bkCov(b))}" alt="">`:''}<h2 class="bch">${esc(b.title)}</h2><p class="bksub">${esc(b.sub)} · ${esc(b.author)}</p>
   ${open?'':`<div class="bkbuy"><p>앞 ${b.free}개 장은 누구나 읽고 들을 수 있습니다. 나머지는 책을 사신 분이 책 맨 끝에 있는 <b>열쇠 코드</b>를 넣으면 열립니다.</p><div class="row"><a class="bkbuyb" href="${esc(b.buy)}" target="_blank" rel="noopener">구글 플레이에서 사기</a><button class="ghost" data-bkcode="${b.id}">열쇠 코드 넣기</button></div></div>`}
   <div class="bktoc">${b.chapters.map((t,k)=>`<button class="bpk" data-bkch="${k}">${k>=b.free&&!open?'🔒 ':''}${esc(t)}</button>`).join('')}</div>`;return}
 const c=await bkChapter(b.id,p.n);if(tab!=='bible'||LS.get('bmode','bible')!=='book')return;
 if(c==='locked'){bkSetPos({id:b.id,n:null});bookLoad();bkLockSheet(b.id);return}
 if(!c){bkSetPos({id:b.id,n:null});bookLoad();return}
 LS.set('bklast',{id:b.id,n:p.n});
 w.innerHTML=`<div class="btop"><button class="ghost" data-bktoc>‹ 목차</button><button class="ghost bread" id="bRead" data-blisten aria-label="본문 듣기">${svg('play')}듣기</button><button class="ghost brate" data-brate aria-label="읽는 빠르기">${bRateLabel()}</button><button class="ghost brate" data-bvoice aria-label="목소리 고르기">목소리</button></div>
  <div id="btext" class="btext bktext">${c.sub?`<p class="bksub">${esc(c.sub)}</p>`:''}<h2 class="bch">${esc(c.title)}</h2>${c.html}</div>
  <div class="bar bnavbar"><button class="ghost" data-bkgo="-1"${p.n>0?'':' disabled'}>◀ 앞 장</button><button class="ghost" data-bkgo="1"${p.n<b.chapters.length-1?'':' disabled'}>다음 장 ▶</button></div>`}
function bkLockSheet(id){const b=bkBook(id);if(!b)return;
 sheet(`<h3>🔒 여기부터는 열쇠 코드가 필요합니다</h3><p class="bsrc">「${esc(b.title)}」을 구글 플레이 북스에서 사시면, 책 맨 끝에 앱 열쇠 코드가 있습니다.</p>
 <input id="bkin" class="bkin" placeholder="열쇠 코드 (예: ABCD-1234-…)" autocapitalize="characters" autocomplete="off">
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="bkbuyb" style="border:0;min-width:96px;justify-content:center" data-bkok="${id}">열기</button><a class="bkbuyb" href="${esc(b.buy)}" target="_blank" rel="noopener">구글 플레이에서 사기</a></div>
 <p id="bkmsg" class="bsrc"></p><button class="ghost" data-close>닫기</button>`)}
async function bkNext(auto){const p=bkPos(),b=p.id&&bkBook(p.id);if(!b||p.n==null)return false;const n=p.n+1;if(n>=b.chapters.length){toast('책의 마지막 장입니다');return false}
 if(n>=b.free&&!bkCode(b.id)){bkLockSheet(b.id);return false}
 bkSetPos({id:b.id,n});await bookLoad();scrollTo(0,0);return true}
document.addEventListener('click',async e=>{let b;
 if(b=e.target.closest('[data-bmode]')){bStop();LS.set('bmode',b.dataset.bmode);render();scrollTo(0,0);return}
 if(b=e.target.closest('[data-albarr]')){const r=$('.albums');r.scrollBy({left:+b.dataset.albarr*r.clientWidth*.7,behavior:'smooth'});return}
 if(b=e.target.closest('[data-albcode]')){albLockSheet(b.dataset.albcode);return}
 if(b=e.target.closest('[data-albok]')){const id=b.dataset.albok,a=album(id),code=($('#albin').value||'').trim();if(!code){$('#albmsg').textContent='열쇠 코드를 넣어 주세요';return}
  if(a&&a.lock&&(await albHash(code)===a.lock.h||await ownKey(code))){LS.set('albkey_'+id,code);$('#sheet').classList.remove('open');toast('앨범 전체가 열렸습니다');render()}else $('#albmsg').textContent='열쇠 코드가 맞지 않습니다. 대문자·숫자를 다시 확인해 주세요.';return}
 if(e.target.closest('[data-bkhome]')){bkSetPos({id:null,n:null});bookLoad();scrollTo(0,0);return}
 if(e.target.closest('[data-bktoc]')){bStop();const p=bkPos();bkSetPos({id:p.id,n:null});bookLoad();scrollTo(0,0);return}
 if(b=e.target.closest('[data-bkopen]')){bkSetPos({id:b.dataset.bkopen,n:b.dataset.bkn!=null?+b.dataset.bkn:null});bookLoad();scrollTo(0,0);return}
 if(b=e.target.closest('[data-bkch]')){const p=bkPos(),bk=bkBook(p.id),n=+b.dataset.bkch;if(n>=bk.free&&!bkCode(bk.id)){window.open(bk.buy,'_blank','noopener');return}bkSetPos({id:p.id,n});bookLoad();scrollTo(0,0);return}
 if(b=e.target.closest('[data-bkgo]')){bStop();const p=bkPos(),bk=bkBook(p.id),n=p.n+(+b.dataset.bkgo);if(n<0||n>=bk.chapters.length)return;if(n>=bk.free&&!bkCode(bk.id)){bkLockSheet(bk.id);return}bkSetPos({id:p.id,n});bookLoad();scrollTo(0,0);return}
 if(b=e.target.closest('[data-bkcode]')){bkLockSheet(b.dataset.bkcode);return}
 if(b=e.target.closest('[data-bkok]')){const id=b.dataset.bkok,code=($('#bkin').value||'').trim();if(!code){$('#bkmsg').textContent='열쇠 코드를 넣어 주세요';return}
  $('#bkmsg').textContent='확인하는 중…';try{await bkUnlock(id,code);LS.set('bkcode_'+id,code);$('#sheet').classList.remove('open');toast('책 전체가 열렸습니다');bookLoad()}catch(err){$('#bkmsg').textContent='열쇠 코드가 맞지 않습니다. 대문자·숫자를 다시 확인해 주세요.'}return}});
// ---------- 성경 듣기 — 본문을 소리 내어 읽기 (웹: 브라우저 음성 · 앱: 기기 음성 TextToSpeech) ----------
const NTTS=(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform()&&CAP.registerPlugin)?CAP.registerPlugin('TextToSpeech'):null;
var BRATES=[[0.8,'느리게'],[0.95,'보통'],[1.15,'빠르게']];
var BREAD={on:false,run:0};
var BKEEP=[],BUNLOCK=false;const BSIL='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
// 아이폰: 무음 스위치가 켜져 있어도 들리게, 첫 누름 때 소리 없는 짧은 음을 한 번 틀어 소리 통로를 엶
function bUnlock(){if(BUNLOCK||NTTS)return;BUNLOCK=true;try{const a=new Audio(BSIL);a.setAttribute('playsinline','');a.volume=0.01;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function bRateLabel(){const r=LS.get('brate',0.95);return (BRATES.find(x=>x[0]===r)||BRATES[1])[1]}
function bVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang));const want=LS.get('bvoice',null);return vs.find(v=>(v.voiceURI||v.name)===want)||vs.find(v=>v.name===want)||vs.find(v=>/premium|enhanced|고급/i.test(v.name+' '+(v.voiceURI||'')))||vs[0]||null}catch(e){return null}}
async function bVoices(){if(NTTS){try{const r=await NTTS.getSupportedVoices();return (r.voices||[]).map((v,k)=>({id:k,name:v.name||v.voiceURI||('목소리 '+(k+1)),lang:v.lang||''})).filter(v=>/^ko/i.test(v.lang))}catch(e){return []}}
 let vs=[];try{vs=speechSynthesis.getVoices();if(!vs.length){await new Promise(r=>setTimeout(r,600));vs=speechSynthesis.getVoices()}}catch(e){}
 return vs.filter(v=>/^ko/i.test(v.lang)).map(v=>({id:v.voiceURI||v.name,name:v.name+(/enhanced|premium/i.test(v.voiceURI||'')&&!/enhanced|premium|고급/i.test(v.name)?' (고급)':''),lang:v.lang}))}
function bVoiceName(n){return String(n).replace(/\s*\(.*?\)\s*/g,' ').replace(/ko-?kr|korean|한국어/ig,'').replace(/\s+/g,' ').trim()||String(n)}
async function bVoicePick(){const vs=await bVoices();const cur=LS.get('bvoice',null);
 if(!vs.length){sheet(`<h3>목소리 고르기</h3><p class="empty">이 기기에서 한국어 목소리를 찾지 못했습니다.<br>아이폰: 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성 → 한국어에서 목소리를 받아 주세요.</p><button class="ghost" data-close>닫기</button>`);return}
 const dv=NTTS?null:bVoice();const def=dv?(dv.voiceURI||dv.name):null;
 sheet(`<h3>목소리 고르기</h3><p class="bsrc">누르면 한 구절을 읽어 들려 드립니다.</p><div class="bvlist">${vs.map(v=>`<button class="bpk${(cur!==null?String(cur)===String(v.id):String(v.id)===def)?' on':''}" data-bv="${esc(String(v.id))}">${esc(bVoiceName(v.name))}${/premium|enhanced|고급/i.test(v.name)?' ★':''}</button>`).join('')}</div>
 <p class="bsrc">아이폰은 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성 → 한국어에서 「고급」 목소리를 받으면 여기에 더 나옵니다.</p><button class="ghost" data-close>닫기</button>`)}
function bSay(text){const rate=LS.get('brate',0.95);
 if(NTTS){const o={text,lang:'ko-KR',rate,pitch:1,volume:1,category:'playback'};const v=LS.get('bvoice',null);if(v!==null&&v!==''&&!isNaN(+v))o.voice=+v;return NTTS.speak(o)}
 return new Promise((res,rej)=>{const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';u.rate=rate;const v=bVoice();if(v){u.voice=v;u.lang=v.lang}BKEEP.push(u);if(BKEEP.length>5)BKEEP.shift();try{if(speechSynthesis.paused)speechSynthesis.resume()}catch(e){}
  u.onstart=()=>{BREAD.started=true};u.onend=()=>res();u.onerror=e=>(e.error==='interrupted'||e.error==='canceled')?res():rej(e);speechSynthesis.speak(u)})}
function bBtn(){const b=$('#bRead');if(b)b.innerHTML=BREAD.on?svg('pause')+'멈춤':svg('play')+'듣기'}
function bStop(){if(!BREAD.on)return;BREAD.on=false;BREAD.run++;try{NTTS?NTTS.stop():speechSynthesis.cancel()}catch(e){}
 document.querySelectorAll('#btext .bv.reading').forEach(p=>p.classList.remove('reading'));bBtn()}
function bVerseText(p){return [...p.childNodes].filter(n=>n.nodeName!=='SUP').map(n=>n.textContent).join('').trim()}
// 귀로 듣기 좋게: 2:12–17 → 2장 12절부터 17절, 목록 기호 빼기
function bSpk(t){return String(t).replace(/(\d+):(\d+)\s*[–-]\s*(\d+):(\d+)/g,'$1장 $2절부터 $3장 $4절').replace(/(\d+):(\d+)\s*[–-]\s*(\d+)/g,'$1장 $2절부터 $3절').replace(/(\d+):(\d+)/g,'$1장 $2절').replace(/^[•·]\s*/,'').replace(/[「」『』]/g,'')}
async function bRead(from){
 if(!NTTS&&!('speechSynthesis' in window)){toast('이 기기에서는 읽어 주기를 쓸 수 없습니다');return}
 try{if(!au.paused)au.pause()}catch(e){}
 bUnlock();try{if(!NTTS&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel()}catch(e){}
 const run=++BREAD.run;BREAD.on=true;BREAD.started=false;bBtn();
 if(!NTTS)setTimeout(()=>{if(run===BREAD.run&&BREAD.on&&!BREAD.started&&!speechSynthesis.speaking)toast('소리가 안 나면: 무음 스위치를 끄고 소리 크기를 올린 뒤 다시 눌러 주세요')},3500);
 const ps=[...document.querySelectorAll('#btext .bv')];
 if(!from){const h=$('#btext .bch');if(h){try{await bSay(bSpk(h.textContent)+'.')}catch(e){}if(run!==BREAD.run)return}}
 for(let k=from||0;k<ps.length;k++){if(run!==BREAD.run)return;const p=ps[k];
  ps.forEach(q=>q.classList.remove('reading'));p.classList.add('reading');try{p.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}
  try{await bSay(bSpk(bVerseText(p)))}catch(e){if(run===BREAD.run){bStop();toast('읽기를 멈췄습니다')}return}}
 if(run!==BREAD.run)return;
 if(LS.get('bmode','bible')==='book'){const ok=await bkNext(true);if(ok&&run===BREAD.run&&tab==='bible')bRead(0);else bStop();return}
 const X=BIDX;let {i,c}=bpos;if(!X){bStop();return}
 if(c<X.books[i][2])c++;else if(i<65){i++;c=1}else{bStop();return}
 bpos={i,c};LS.set('bpos',bpos);await bibleLoad();scrollTo(0,0);
 if(run===BREAD.run&&tab==='bible')bRead(0);else bStop()}
document.addEventListener('click',e=>{let b;
 if(e.target.closest('[data-blisten]')){BREAD.on?bStop():bRead(0);return}
 if(e.target.closest('[data-bvoice]')){bStop();bVoicePick();return}
 if(b=e.target.closest('[data-bv]')){LS.set('bvoice',b.dataset.bv);document.querySelectorAll('[data-bv]').forEach(x=>x.classList.toggle('on',x===b));bUnlock();try{NTTS?NTTS.stop():((speechSynthesis.speaking||speechSynthesis.pending)&&speechSynthesis.cancel())}catch(e){}bSay('태초에 하나님이 천지를 창조하시니라').catch(()=>{});return}
 if(e.target.closest('[data-brate]')){const r=LS.get('brate',0.95);const k=BRATES.findIndex(x=>x[0]===r);const n=BRATES[(k+1)%BRATES.length];LS.set('brate',n[0]);
  document.querySelectorAll('[data-brate]').forEach(x=>x.textContent=n[1]);if(BREAD.on){const ps=[...document.querySelectorAll('#btext .bv')];const k2=ps.findIndex(p=>p.classList.contains('reading'));bRead(Math.max(0,k2))}return}
 if(BREAD.on&&(b=e.target.closest('#btext .bv'))){const ps=[...document.querySelectorAll('#btext .bv')];bRead(ps.indexOf(b))}});
au.addEventListener('play',()=>{if(BREAD.on)bStop()});
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}
// ---------- 오늘 읽을 말씀 — 「교회력으로 읽는 1년 성경」(우리 읽기표, RCL 대신) ----------
const CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 12.5 4 4 9-9"/></svg>';
let RPLAN=null,rdone=LS.get('rdone',{}),rpart=LS.get('rpart',{});
// 날짜 열쇠(YYYY-MM-DD)와 날짜 — k번째 날
function rKey(k){const s=new Date(RPLAN.start+'T00:00:00'),x=new Date(s);x.setDate(s.getDate()+k);return [`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`,x]}
function rPartOn(key,i){return !!rdone[key]||!!(rpart[key]&&rpart[key][i])}
// 한 부분(구약1·신약2·시편잠언3) 체크; 셋 다 되면 그날 다 읽음
function rSetPart(key,i,on){const p=rpart[key]||{};if(rdone[key]&&!on){p[1]=p[2]=p[3]=1;delete rdone[key]}p[i]=on?1:0;rpart[key]=p;
 if(p[1]&&p[2]&&p[3]){rdone[key]=1;toast('이날 말씀을 다 읽었습니다')}else delete rdone[key];LS.set('rpart',rpart);LS.set('rdone',rdone)}
function rSetDay(key,on){if(on){rdone[key]=1;rpart[key]={1:1,2:1,3:1}}else{delete rdone[key];delete rpart[key]}LS.set('rpart',rpart);LS.set('rdone',rdone)}
function rCount(){let n=0;for(let k=0;k<RPLAN.days.length;k++)if(rdone[rKey(k)[0]])n++;return n}
function planTable(){if(!RPLAN)return;const W='일월화수목금토',today=planDay();let h=`<div class="bsheet"><h3>교회력으로 읽는 1년 성경 · 읽기표</h3><p class="rtsum">${rCount()} / ${RPLAN.days.length}일 읽음</p><ul class="rtab">`,m=-1;
 RPLAN.days.forEach((d,k)=>{const [key,x]=rKey(k);if(x.getMonth()!==m){m=x.getMonth();h+=`<li class="rtm">${x.getFullYear()}년 ${m+1}월</li>`}
  const on=!!rdone[key],part=[1,2,3].filter(i=>rPartOn(key,i)).length;
  h+=`<li class="rtd${today&&today.k===k?' now':''}" id="rt${k}"><button class="rchk${on?' on':''}" data-rtday="${key}" aria-label="다 읽음">${on?CK:part?`<i>${part}/3</i>`:''}</button><button class="rtgo" data-rtgo="${k}"><b>${x.getMonth()+1}/${x.getDate()} (${W[x.getDay()]})</b><span>${esc(d[1][0])} · ${esc(d[2][0])} · ${esc(d[3][0])}</span></button></li>`});
 sheet(h+`</ul><div class="bar"><button class="ghost" data-close>닫기</button></div></div>`);const t=today&&$('#rt'+today.k);if(t)t.scrollIntoView({block:'center'});else $('#sheetIn').scrollTop=0}
async function loadPlan(){try{const r=await fetch('reading.json');if(r.ok)RPLAN=await r.json()}catch(e){}}
function planDay(now=new Date()){if(!RPLAN)return null;const s=new Date(RPLAN.start+'T00:00:00'),d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 let k=Math.round((d-s)/864e5),before=false;if(k<0){before=true;k=0}if(k>=RPLAN.days.length)return {over:true};
 const x=new Date(s);x.setDate(s.getDate()+k);const key=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
 return {k,key,date:x,before,day:RPLAN.days[k]}}
function readHtml(){const P=planDay();if(!P)return '';
 if(P.over)return `<div class="rcl"><h3>올해 읽기표를 다 마쳤습니다</h3><p class="rclsrc">새 교회력 읽기표가 곧 들어옵니다.</p></div>`;
 const [si,ot,nt,ps,lc]=P.day,sp=RPLAN.special[P.key]||RPLAN.seasons[si],ds=`${P.date.getMonth()+1}월 ${P.date.getDate()}일`,done=!!rdone[P.key];
 const row=(l,r,i)=>{const on=rPartOn(P.key,i);return `<li>${P.before?'':`<button class="rchk${on?' on':''}" data-rpart="${P.key}|${i}" aria-label="${l} 읽음">${on?CK:''}</button>`}<small>${l}</small><button class="bref" data-rplan="${P.k}|${i}">${esc(r[0])}</button></li>`};
 return `<div class="rcl"><div class="rclh"><span class="chip">${P.before?'시작하는 날':'오늘 읽을 말씀'} · ${ds}</span><span class="chip soft">${lc&&RPLAN.colors?`<i class="lcd" style="background:${RPLAN.colors[lc]}" title="교회력 색 ${lc}"></i>`:''}${esc(sp)}${lc?` · ${lc}`:''}</span></div>
 <h3>${P.before?ds+'부터 시작합니다':'교회력으로 읽는 1년 성경'}</h3><ul>${row('구약',ot,1)}${row('신약',nt,2)}${row('시편·잠언',ps,3)}</ul>
 ${P.before?'':`<div class="bar rdone"><button class="${done?'pill':'ghost'}" data-rdone="${P.key}">${svg('check')}${done?'오늘 다 읽었습니다':'다 읽으면 누르세요'}</button><button class="ghost" data-rtab>${svg('list')}1년 읽기표 ›</button></div>`}
 <p class="rclsrc">교회력으로 읽는 1년 성경 · 구약과 신약을 절기에 맞춰 함께 · 성경전서 개역한글판</p></div>`}
async function showPlan(k,i){if(!await bIndex()){toast('성경을 열 수 없습니다');return}const d=RPLAN.days[k],part=d[i],L=['','구약','신약','시편·잠언'];
 let h=`<div class="bsheet"><h3>${L[i]} · ${esc(part[0])}</h3>`;
 for(const [b,c1,v1,c2,v2] of part[1]){const B=await bBook(b);h+=`<section class="bpass"><h4>${esc(B.n)}</h4>${bVerses(B,[[c1,v1,c2,v2]])}</section>`}
 const rk=rKey(k)[0],ron=rPartOn(rk,i);h+=`<div class="bar"><button class="${ron?'pill':'ghost'}" data-rpart="${rk}|${i}" data-rpk="${k}">${svg('check')}${ron?'읽었음 ✓':'읽었음 표시'}</button>${i<3?`<button class="pill" data-rplan="${k}|${i+1}">다음 · ${L[i+1]} 읽기</button>`:''}<button class="ghost" data-close>닫기</button></div><p class="bsrc">성경전서 개역한글판</p></div>`;
 sheet(h);$('#sheetIn').scrollTop=0}
document.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-rplan]')){const [k,i]=b.dataset.rplan.split('|').map(Number);showPlan(k,i);return}
 if(b=e.target.closest('[data-rmore]')){RMORE=b.dataset.rmore==='1';if(RMORE&&!BKX)bkIndex().then(()=>{if(tab==='radio')render()});render();scrollTo(0,0);return}
 if(b=e.target.closest('[data-rdone]')){const key=b.dataset.rdone,on=!rdone[key];rSetDay(key,on);if(on)toast('오늘 말씀을 다 읽었습니다');if(tab==='radio')render();return}
 if(b=e.target.closest('[data-rpart]')){const [key,i]=b.dataset.rpart.split('|');rSetPart(key,+i,!rPartOn(key,+i));if(b.dataset.rpk!=null)showPlan(+b.dataset.rpk,+i);if(tab==='radio'&&!RMORE)render();return}
 if(b=e.target.closest('[data-rtab]')){planTable();return}
 if(b=e.target.closest('[data-rtday]')){const key=b.dataset.rtday,on=!rdone[key];rSetDay(key,on);b.classList.toggle('on',on);b.innerHTML=on?CK:'';const s=$('.rtsum');if(s)s.textContent=`${rCount()} / ${RPLAN.days.length}일 읽음`;if(tab==='radio'&&!RMORE)render();return}
 if(b=e.target.closest('[data-rtgo]')){showPlan(+b.dataset.rtgo,1);return}});
const hm=h=>`${String(h%24).padStart(2,'0')}:00`;
function talkCard(tp){const T=talkOf(tp.talk);if(!T)return '';
 const n=talkN(T),N=T.eps.length,ic=tp.talk==='medit'?'sun':'moon';
 if(n<0){const [y,m,d]=T.start.split('-').map(Number);
  return `<div class="tcard soon">${tcov(T)?`<img class="tcov" src="${esc(tcov(T))}" alt="">`:`<div class="tico">${svg(ic)}</div>`}<div class="tbody"><small>매일 ${hm(tp.from)} · ${esc(tp.name)}</small><b>${esc(T.book)}</b><span>${y}년 ${m}월 ${d}일 첫 방송 · 모두 ${N}회</span></div>${tbuy(T)?`<div class="tbtn">${tbuyBtn(T)}</div>`:''}</div>`}
 if(n>=N)return `<div class="tcard">${tcov(T)?`<img class="tcov" src="${esc(tcov(T))}" alt="">`:`<div class="tico">${svg(ic)}</div>`}<div class="tbody"><small>매일 ${hm(tp.from)} · ${esc(tp.name)}</small><b>${esc(T.book)}</b><span>방송을 모두 마쳤습니다 · 다음 책을 준비 중입니다</span></div><div class="tbtn"><button class="ghost" data-talk="list|${tp.talk}">${svg('list')}지난 회</button>${tbuyBtn(T)}</div></div>`;
 const e=T.eps[n],ok=talkReady(T,n),on=queue.src==='talk'&&queue.some(x=>x.id===`talk-${tp.talk}-${n}`)&&!au.paused;
 return `<div class="tcard">${tcov(T)?`<img class="tcov" src="${esc(tcov(T))}" alt="">`:`<div class="tico">${svg(ic)}</div>`}<div class="tbody"><small>매일 ${hm(tp.from)} · ${esc(tp.name)} · ${n+1}/${N}회</small><b>${esc(e.t)}</b><span>${esc(T.book)}</span></div>
 <div class="tbtn">${ok?`<button class="pill" data-talk="play|${tp.talk}|${n}">${svg(on?'pause':'play')}${on?'멈춤':'오늘 회 듣기'}</button>`:''}${n>0?`<button class="ghost" data-talk="list|${tp.talk}">${svg('list')}지난 회</button>`:''}${tbuyBtn(T)}</div></div>`}
var RMORE=false;
function radioMoreHtml(){const X=BKX||[],on=new Set(Object.values(TALKS||{}).map(T=>T.book));
 const L=X.filter(x=>!on.has(x.title));
 return `<section class="radio"><div class="bktop"><button class="ghost" data-rmore="0">‹ 라디오</button></div><h2 class="part"><span>다른 낭독</span></h2>
 <p class="rnote"><small>안내</small>조재원 목사 저서를 차례로 라디오에서 읽어 드릴 예정입니다. 지금은 낭독을 준비하고 있습니다.</p>
 ${X.length?'':'<p class="empty">책 목록을 불러오는 중…</p>'}<div class="tcards">${L.map(x=>`<div class="tcard soon">${x.cover?`<img class="tcov" src="${esc(bkCov(x))}" alt="" loading="lazy">`:''}<div class="tbody"><small>낭독 준비 중</small><b>${esc(x.title)}</b><span>${esc(x.sub)} · ${x.chapters.length}회</span></div><div class="tbtn">${x.buy?`<a class="ghost tbuy" href="${esc(x.buy)}" target="_blank" rel="noopener">${svg('book')}책 보기</a>`:''}</div></div>`).join('')}</div></section>`}
function radioHtml(){const R=radioNow();if(!R)return '<p class="empty">라디오에 틀 곡이 아직 없습니다.</p>';
 const on=queue.src==='radio'&&!au.paused,cur=on?queue[qi]:R.pool[R.i],nx=on?queue[qi+1]:R.pool[(R.i+1)%R.pool.length];
 const v=cur.album?rawVer(cur):null,day=new Date().getDay();
 const rows=[...PROGS.filter(P=>(!P.days||P.days.includes(day))&&progLive(P,new Date())),...TPROGS.filter(P=>talkOf(P.talk))].sort((a,b)=>a.from-b.from||(a.talk?1:-1));
 const lst=rows.map(P=>{const T=P.talk&&talkOf(P.talk),n=T?talkN(T):0,soon=T&&n<0,done=T&&n>=T.eps.length;
  return `<li class="${P.id===R.P.id?'cur':''}${P.talk?' talk':''}"><b>${hm(P.from)}–${hm(P.to)}</b><span>${P.talk?`<i class="tag">낭독</i>`:''}${esc(P.name)}<small>${T?esc(soon?`${T.book} · ${+T.start.split('-')[1]}월 ${+T.start.split('-')[2]}일 시작`:done?'방송을 마쳤습니다':`${T.book} · ${n+1}회 「${T.eps[n].t}」`):esc(P.desc)}</small></span></li>`}).join('');
 const D=dayPlan(),dn=cur.album?D.notes[cur.album.id===CAT.albums[0]?.id?String(cur.n):cur.album.id+':'+cur.n]||'':'';
 const vt=(CAT.albums[0]?.tracks||[]).find(t=>String(t.n)===String(D.verse));
 const note=dn||cur.talk?'':(()=>{if(!(cur.listen&&cur.listen[0]))return '';const ss=String(cur.listen[0][1]).split(/(?<=다\.)\s*/);let o='';for(const x of ss){if((o+x).length>170)break;o+=x+' '}return o.trim()||ss[0]})();
 const now=new Date(),clock=`${now.getHours()<12?'오전':'오후'} ${now.getHours()%12||12}:${String(now.getMinutes()).padStart(2,'0')}`;
 const cv=cur.album?cur.album.cover:(cur.cover||CAT.albums[0]?.cover||'');
 return `<section class="radio">
 <div class="rhead"><div class="onair"><i></i>지금 방송 중</div><span class="rclock">${clock}</span></div>
 <div class="rprog"><small>${hm(R.P.from)}–${hm(R.P.to)}</small><b>${esc(R.P.name)}</b><small>${esc(R.P.desc)}</small></div>
 <div class="nowcard"><img src="${esc(cv)}" alt=""><div><small>${cur.talk?'지금 읽는 글':on?'지금 나오는 곡':'지금 방송 중인 곡'}</small><b>${esc(label(cur))}</b><small>${cur.talk?esc(talkOf(cur.talk)?.book||''):esc(cur.part||'')+(v?' · '+esc(v.name):'')}</small></div></div>
 ${dn?`<p class="rnote"><small>진행자의 말</small>${esc(dn)}</p>`:R.P.id==='morn'&&cur.verse?`<blockquote class="rverse"><small>이 곡의 말씀</small>${esc(cur.verse)}</blockquote>`:note?`<p class="rnote"><small>이 곡에서 들을 것</small>${esc(note)}</p>`:''}
 ${on&&cur.lyt&&cur.lyr?'<div class="rsub" id="rsub" aria-live="polite"></div>':''}${nx?`<p class="nextup">다음 · ${esc(label(nx))}</p>`:''}
 <div class="bar"><button class="pill big" data-radio="live">${svg(on?'pause':'play')}${on?'라디오 멈춤':'라디오 듣기'}</button><button class="ghost" data-radio="mix">${svg('shuffle')}섞어 듣기</button>${mine.length?`<button class="rmine ${LS.get('rmine',false)?'on':'off'}" data-radio="mine" aria-pressed="${LS.get('rmine',false)}">${svg('disc')}내 곡 섞기 · ${LS.get('rmine',false)?'켬':'끔'}</button>`:''}<button class="ghost${sleepAt||sleepEnd?' on':''}" data-radio="sleep">${svg('moon')}${sleepAt?Math.max(1,Math.ceil((sleepAt-Date.now())/60000))+'분 뒤 멈춤':sleepEnd?'곡 끝나면 멈춤':'타이머'}</button></div>
 ${TPROGS.some(P=>talkOf(P.talk))?`<h2 class="part"><span>오늘의 낭독</span></h2><div class="tcards">${TPROGS.map(talkCard).join('')}</div><button class="ghost rmore" data-rmore="1">다른 낭독 보기 ›</button>`:''}
 <h2 class="part"><span>오늘의 말씀</span></h2>
 <div class="today"><span class="chip">오늘의 주제 · ${esc(D.theme.name)}</span>${D.title?`<span class="chip soft">${esc(D.title)}</span>`:''}${D.greeting?`<p>${esc(D.greeting)}</p>`:''}${vt&&vt.verse?`<blockquote><small>오늘의 말씀</small>${esc(vt.verse)}</blockquote>`:''}</div>${pastDays().length?`<button class="ghost rpastbtn" data-rpast>${svg('left')}지난 방송 다시 보기</button>`:''}
 ${readHtml()}
 <h2 class="part"><span>오늘 방송표</span></h2><ul class="sched">${lst}</ul>
 <p class="rhelp">같은 시간에는 모두 같은 방송을 함께 듣습니다. 낭독은 정해진 시각에 먼저 나오고, 놓친 회는 「지난 회」에서 제목을 확인할 수 있습니다.</p></section>`}
// 지난 방송 다시 보기: radio.json days 가운데 오늘 전 날짜(최근 7일)
function pastDays(){const k=dayKey(new Date()),D=RD().days||{};return Object.keys(D).filter(x=>x<k).sort().reverse().slice(0,7)}
function pastList(){const R=RD(),T=CAT.albums[0]?.tracks||[],tr=n=>{const s=String(n);if(s.includes(':')){const[ai,k]=s.split(':'),al=CAT.albums.find(x=>x.id===ai),t=al&&al.tracks.find(t=>String(t.n)===k);return t&&{...t,_al:al}}return T.find(t=>String(t.n)===s)},W='일월화수목금토';
 let h=`<div class="tlist rpast"><h3>지난 방송 다시 보기</h3><p class="rclsrc">최근 ${pastDays().length}일의 인사·말씀·진행자의 말</p>`;
 for(const k of pastDays()){const d=R.days[k],[y,m,dd]=k.split('-').map(Number),th=R.themes.find(t=>t.id===d.theme),vt=tr(d.verse);
  h+=`<details><summary><b>${m}월 ${dd}일 (${W[new Date(y,m-1,dd).getDay()]})</b> ${esc(d.title||'')}${th?` <small>${esc(th.name)}</small>`:''}</summary>`
   +(d.greeting?`<p>${esc(d.greeting)}</p>`:'')+(vt&&vt.verse?`<blockquote><small>그날의 말씀</small>${esc(vt.verse)}</blockquote>`:'')
   +`<ol>${(d.order||[]).map(n=>{const t=tr(n);return `<li><b>${t?esc(label({...t,album:t._al||CAT.albums[0]})):n}</b>${d.notes&&d.notes[String(n)]?`<span>${esc(d.notes[String(n)])}</span>`:''}</li>`}).join('')}</ol></details>`}
 sheet(h+`<button class="pill" data-close>닫기</button></div>`)}
document.addEventListener('click',e=>{if(e.target.closest('[data-rpast]'))pastList()});
function talkList(id){const T=talkOf(id);if(!T)return;const n=Math.min(talkN(T),T.eps.length-1);
 let h=`<div class="tlist"><h3>${esc(T.book)}</h3><p class="rclsrc">${esc(T.name)} · 지난 회</p><ol>`;
 for(let i=n;i>=0;i--)if(talkReady(T,i))h+=`<li><small>${i+1}회</small> ${esc(T.eps[i].t)}</li>`;
 sheet(h+`</ol><button class="pill" data-close>닫기</button></div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-talk]');if(!b)return;const [k,id,n]=b.dataset.talk.split('|');
 if(k==='list'){talkList(id);return}
 const T=talkOf(id);if(!T)return;const tid=`talk-${id}-${n}`;
 if(queue.src==='talk'&&queue.some(x=>x.id===tid)){if(au.paused)au.play();else au.pause();render();return}
 $('#sheet').classList.remove('open');const l=talkList2(T,+n);l.src='talk';queue=l;qi=0;load(true);toast(`${T.name} — ${+n+1}회`)});
$('#view').addEventListener('click',e=>{const r=e.target.closest('[data-rclplay]');if(r){const [aid,n]=r.dataset.rclplay.split('|');const a=album(aid);const l=a.tracks.map(t=>({...t,album:a}));const i=l.findIndex(t=>String(t.n)===n);if(i>=0)setQueue(l,i,'album:'+a.id);return}});
$('#view').addEventListener('click',e=>{const b=e.target.closest('[data-radio]');if(!b)return;
 if(b.dataset.radio==='sleep'){$('#npSleep').click();return}
 if(b.dataset.radio==='mine'){const v=!LS.get('rmine',false);LS.set('rmine',v);toast(v?'내 곡도 섞어 틉니다 (이 휴대폰에서만)':'내 곡 섞기를 껐습니다');if(queue.src==='radio')radioTune(!au.paused);render();return}
 if(b.dataset.radio==='live'){if(queue.src==='radio'&&!au.paused){au.pause();render();return}radioTune(true)}else radioMix()});
setInterval(()=>{if(tab==='radio'&&!npOpen&&!lyrOpen&&!$('#sheet').classList.contains('open'))render()},20000);
au.addEventListener('play',()=>{if(tab==='radio')render()});au.addEventListener('pause',()=>{if(tab==='radio')render()});

// ---------- 이 곡 링크 보내기 (성가대 연습 안내용) ----------
// 링크: 친구용 웹판 주소 + ?s=곡&t=초&v=반주&p=성부&m=화면 → 누르면 그 곡·그 자리·그 성부가 바로 준비됨
const SHARE_BASE='https://j63cho.github.io/Chanyang-media/';
function shareSheet(){const t=queue[qi];if(!t||!t.album){toast('앨범 곡을 틀고 눌러 주세요');return}
 const v=verOf(t.album),now=Math.floor(au.currentTime||0),hp=hasParts(t);
 const parts=hp?t.parts.filter(x=>x.k!=='acc'):[];
 sheet(`<h3>${svg('share')} 이 곡 링크 보내기</h3><p>${esc(label(t))}</p>
 <p class="setrow">어디부터</p><div class="seg" id="shT"><button data-sh="t:0" aria-pressed="${now<5}">처음부터</button><button data-sh="t:${now}" aria-pressed="${now>=5}">지금 자리 ${fmt(now)}부터</button></div>
 ${hp?`<p class="setrow">크게 들을 성부</p><div class="seg wrap" id="shP"><button data-sh="p:" aria-pressed="true">없음</button>${parts.map(x=>`<button data-sh="p:${x.k}" aria-pressed="false">${esc(x.name)}</button>`).join('')}</div>`:''}
 <p class="setrow">함께 열 화면</p><div class="seg" id="shM"><button data-sh="m:" aria-pressed="true">없음</button><button data-sh="m:lyr" aria-pressed="false">가사</button>${hasScore(t)?`<button data-sh="m:score" aria-pressed="false">악보</button>`:''}</div>
 <p class="phelp">반주는 지금 고른 「${esc(v?v.name:'')}」로 열립니다.</p>
 <div class="bar"><button class="pill" data-shgo>${svg('share')}링크 보내기</button><button class="ghost" data-close>닫기</button></div>`)}
function shareUrl(){const t=queue[qi],q=new URLSearchParams();const sel=id=>{const b=document.querySelector(`#${id} [aria-pressed="true"]`);return b?b.dataset.sh.split(':')[1]:''};
 q.set('s',t.id);const tt=sel('shT');if(tt&&tt!=='0')q.set('t',tt);const v=verOf(t.album);if(v)q.set('v',v.id);
 if($('#shP')){const pp=sel('shP');if(pp)q.set('p',pp)}const m=sel('shM');if(m)q.set('m',m);return SHARE_BASE+'?'+q.toString()}
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(b){b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
 if(e.target.closest('[data-shgo]')){const u=shareUrl(),t=queue[qi],txt=`${label(t)} — 주찬양 플레이어에서 들어 보세요`;
  if(navigator.share)navigator.share({title:'주찬양 플레이어',text:txt,url:u}).catch(()=>{});
  else (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('링크를 복사했습니다 — 문자·카톡에 붙여 넣으세요')).catch(()=>sheet(`<h3>링크</h3><p style="word-break:break-all">${esc(u)}</p><button class="pill" data-close>닫기</button>`))}});
$('#npShare').onclick=()=>shareSheet();
// 받은 링크로 열었을 때
function openShared(){const q=new URLSearchParams(location.search);const s=q.get('s');if(!s)return false;
 try{history.replaceState(null,'',location.pathname)}catch(e){}
 let A=null,i=-1;for(const a of CAT.albums){const k=a.tracks.findIndex(t=>t.id===s);if(k>=0){A=a;i=k;break}}if(!A){toast('링크의 곡을 찾지 못했습니다');return false}
 const v=q.get('v');if(v&&(A.versions||[]).some(x=>x.id===v)){ver=v;LS.set('ver',v)}
 const p=q.get('p'),T=A.tracks[i];if(p&&Array.isArray(T.parts)&&T.parts.some(x=>x.k===p)){partsOn=true;LS.set('partsOn',true);const o={};for(const x of T.parts)o[x.k]=x.k===p||x.k==='acc'?2:1;PL[T.id]=o;LS.set('partLv',PL)}
 albumId=A.id;tab='album';if(tLock({...A.tracks[i],album:A})){setTimeout(()=>albLockSheet(A.id),300);return false}const l=A.tracks.map(t=>({...t,album:A})).filter(t=>!tLock(t));i=Math.max(0,l.findIndex(t=>t.id===s));l.src='album:'+A.id;queue=l;qi=i;
 const tt=+q.get('t')||0;au.addEventListener('loadedmetadata',()=>{if(tt>0&&tt<(au.duration||0)-2)au.currentTime=tt},{once:true});
 load(false);applyPartVols();
 const m=q.get('m');if(m==='lyr'||m==='score'){lmode=m;LS.set('lmode',m)}
 const pn=p&&T.parts?T.parts.find(x=>x.k===p):null;
 sheet(`<div class="intro"><p class="step">받은 링크</p><h3>${esc(label(T))}</h3><p>${[verOf(A)?.name+' 반주',pn?pn.name+' 크게':'',tt?fmt(tt)+'부터':''].filter(Boolean).join(' · ')}</p>
 <div class="bar"><button class="pill big" data-shplay="${m||''}">${svg('play')}듣기</button><button class="ghost" data-close>닫기</button></div></div>`);
 return true}
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-shplay]');if(!b)return;$('#sheet').classList.remove('open');au.play().catch(()=>{});if(b.dataset.shplay)openLyr();else openNP()});

// ---------- 시작 ----------
(async()=>{
 $('#bplay').innerHTML=svg('play');$('#npPlay').innerHTML=svg('play'); applySet(); showRep(); $('#bver').textContent='주찬양 플레이어'+(window.BUILD?' · 판 '+window.BUILD:''); DB.late=async()=>{await OFF.load();mine=(await DB.all()).sort((a,b)=>a.added-b.added);render()}; await DB.open(); await OFF.load(); mine=(await DB.all()).sort((a,b)=>a.added-b.added);
 bkIndex().then(()=>{if(tab==='radio')render()});
 // 곡 목록: 저장소(인터넷)에서 새로 받고, 안 되면 마지막에 받은 것, 그것도 없으면 앱 안의 것
 const REMOTE='https://raw.githubusercontent.com/j63cho/Chanyang-media/main/catalog.json';
 let local=null; try{local=await (await fetch((window.CATALOG||'catalog.json')+(window.BUILD==='웹'?'?t='+Date.now():''),{cache:'no-store'})).json()}catch(e){}
 const isWeb=window.BUILD==='웹'; // 웹 앱(링크)은 바깥 주소를 막으므로 자기 안의 곡 목록만 씀
 CAT=(isWeb?local:LS.get('cat',null)||local)||{albums:[]};
 if(!isWeb)try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);const r=await fetch(REMOTE+'?t='+Date.now(),{signal:ctl.signal,cache:'no-store'});
  if(r.ok){const j=await r.json();if(j&&Array.isArray(j.albums)&&j.albums.length){CAT=j;LS.set('cat',j)}}}catch(e){}
 relCut();
 await loadRadio(isWeb&&!!window.CATALOG);
 await loadRcl(isWeb&&!!window.CATALOG);
 await loadWk(isWeb&&!!window.CATALOG);
 loadSermons(isWeb&&!!window.CATALOG).then(()=>{if(tab==='bible')render()});
 await loadPlan();
 await loadTalks(isWeb&&!!window.CATALOG);
 if(!album(albumId))albumId=CAT.albums[0]?.id;
 const last=LS.get('last',null);
 if(last){const m=allTracks();const l=(last.ids||[]).map(id=>m[id]).filter(Boolean);const i=l.findIndex(t=>t.id===last.id);
  if(i>=0){queue=l;queue.src=last.src;qi=i;const t=l[i];setSrc(t);partsSetup(t);$('#ptitle').textContent=label(t);$('#psub').textContent=sub(t);$('#pimg').src=t.album?t.album.cover:'';meta(t);
   const p=LS.get('pos',0);au.addEventListener('loadedmetadata',()=>{if(p<(au.duration||0)-3)au.currentTime=p},{once:true})}}
 if(!$('#pimg').getAttribute('src'))$('#pimg').src=CAT.albums[0]?.cover||'';
 render();
 const shared=openShared();
 if(!shared&&!LS.get('intro1',false))setTimeout(()=>{if(!$('#sheet').classList.contains('open'))intro(0)},600);
})();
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
$('#view').addEventListener('click',async e=>{if(tab!=='bible'||LS.get('bmode','bible')!=='wor')return;let b;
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
$('#view').addEventListener('input',e=>{if(tab!=='bible'||LS.get('bmode','bible')!=='wor')return;const t=e.target;const s=worState();
 if(t.dataset.wf){s[t.dataset.wf]=t.value;worSave(s);return}
 if(t.dataset.wi!=null){const it=s.items[+t.dataset.wi];if(it){it[t.dataset.wk]=t.value;worSave(s)}}});
}
