/* 설교 동역자 — 자료 저장소 (2026-12-20)
   같은 주소(j63cho.github.io)의 주찬양 플레이어·골프앱과 작은 저장 칸(localStorage, 약 5MB)을
   나눠 쓰면 칸이 차서 저장이 안 될 수 있음 → 이 앱만의 큰 저장소(IndexedDB 「sermon-partner」)에 저장.
   core.js·sermon.js·i18n.js 는 localStorage 대신 SPS 를 씀 (같은 쓰는 법: getItem·setItem·removeItem·key·length).
   처음 한 번, 예전에 작은 칸에 있던 설교 동역자 자료를 옮겨 옴 (작은 칸의 것은 지우지 않음).
   IndexedDB 를 못 쓰는 브라우저면 작은 칸에 「sp:」를 붙여 저장. */
(function(){
const DBN='sermon-partner',ST='kv',MIG='__migrated_v1';
const MINE=/^(wor|s[A-Z]|wapi[KM]_|albkey_|theme$|owner$|bpos$|lang$|rcl$|wk52$|sermons$)/;
const M=new Map();let db=null,mode='mem',warned=0;
function warn(){if(warned)return;warned=1;setTimeout(()=>{try{const e=document.getElementById('toast');if(e){e.textContent='저장하지 못했습니다. 설정 → 내보내기로 백업해 두세요.';e.classList.add('show');setTimeout(()=>e.classList.remove('show'),7000)}}catch(x){}warned=0},0)}
function put(k,v){
 if(mode==='idb'){try{const tx=db.transaction(ST,'readwrite'),os=tx.objectStore(ST);v===null?os.delete(k):os.put(v,k);tx.onerror=tx.onabort=warn}catch(e){warn()}}
 else if(mode==='ls'){try{v===null?localStorage.removeItem('sp:'+k):localStorage.setItem('sp:'+k,v)}catch(e){warn()}}}
window.SPS={
 getItem(k){k=String(k);return M.has(k)?M.get(k):null},
 setItem(k,v){k=String(k);v=String(v);M.set(k,v);put(k,v)},
 removeItem(k){k=String(k);if(M.delete(k))put(k,null)},
 key(i){return Array.from(M.keys())[i]??null},
 get length(){return M.size},
 clear(){for(const k of Array.from(M.keys()))this.removeItem(k)},
 get kind(){return mode}};
function migrate(){if(M.has(MIG))return;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&MINE.test(k)&&!M.has(k)){const v=localStorage.getItem(k);if(v!=null){M.set(k,v);put(k,v)}}}}catch(e){}M.set(MIG,'1');put(MIG,'1')}
function lsMode(){mode='ls';try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('sp:'))M.set(k.slice(3),localStorage.getItem(k))}}catch(e){mode='mem'}migrate()}
const me=document.currentScript;let done=0;
function go(){if(done)return;done=1;const srcs=(me&&me.dataset.app||'').split(',').filter(Boolean);let i=0;(function next(){if(i>=srcs.length)return;const s=document.createElement('script');s.src=srcs[i++];s.onload=next;s.onerror=next;document.body.appendChild(s)})()}
const t=setTimeout(()=>{if(!done){lsMode();go()}},4000);
try{const r=indexedDB.open(DBN,1);
 r.onupgradeneeded=()=>{r.result.createObjectStore(ST)};
 r.onerror=r.onblocked=()=>{clearTimeout(t);if(!done){lsMode();go()}};
 r.onsuccess=()=>{if(done)return;db=r.result;const tx=db.transaction(ST,'readonly'),os=tx.objectStore(ST),ks=os.getAllKeys(),vs=os.getAll();
  tx.oncomplete=()=>{clearTimeout(t);if(done)return;ks.result.forEach((k,j)=>M.set(String(k),String(vs.result[j])));mode='idb';migrate();go()};
  tx.onerror=()=>{clearTimeout(t);if(!done){lsMode();go()}}};
}catch(e){clearTimeout(t);lsMode();go()}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
})();
