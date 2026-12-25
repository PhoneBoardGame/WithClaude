/* PhoneBoardGame 공통 모듈: pbgs.js
   승률·전적·종합 결산·공유(PBGS). 게임은 PBGS.reg(게임id, PBGS.T({...}))로 자기 어댑터를 등록(아직 HTML로 옮기지 않은 게임의 어댑터는 8번 칸에 남아 있음).
   여러 게임이 같이 쓰는 파일. 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
/* ===== 공통 승률·전적·결산·공유 (PBGS) =====
   [러브레터 ver2 시험판] 이 블록은 다른 게임과 달리 안정성 개선을 먼저 넣어 본 버전이다.
   순서: 1 저장소 도구(저장 실패 처리·만료 기록 정리) → 2 방 키 → 3 결과 정리·기록 → 4 집계 → 5 화면(시트) → 6 공유 → 7 게임 연결(폴링) → 8 게임별 어댑터 → 9 로비
   - 게임이 끝나면 결과를 이 휴대폰(localStorage)에 기록
   - 솔로: 게임별 내 전적(최근 10판 / 오늘)
   - 멀티: 같은 방(로비 방 코드 + 방장, 없으면 게임 방 코드 + 방장)의 판 기록. 마지막 판 뒤 6시간이 지나면 새로 시작
   - 로비: 방에 있을 때 종합 결산(게임별 순위 점수 × 플레이 시간 가중치) */
/* ===== 로비로 돌아가기 (pbgToLobby) =====
   게임 페이지 아래에는 항상 로비 기록이 있음(로비에서 들어왔으면 진짜 로비, 주소로 바로 들어왔으면 게임 코드가 넣어 둔 가짜 로비 기록 pbgHub).
   '게임 목록'을 누르면 새로 쌓지 않고 그 로비 기록으로 되돌아감 → 로비에서 뒤로가기를 누르면 이전 게임이 아니라 사이트 밖으로 나감. */
(function(){
  var isLobby=/\/(index\.html)?$/.test(location.pathname);
  /* 계산해서 한 번에 뛰지 않고(메뉴·뒤로가기 방지 기록이 열리고 닫히며 칸 수가 어긋남), 게임 페이지를 벗어날 때까지 한 칸씩 뒤로 감.
     게임 기록 바로 아래는 언제나 로비 기록(진짜 로비, 또는 주소로 바로 들어왔을 때 넣어 둔 가짜 로비 pbgHub → 그 처리기가 로비로 바꿔 줌) */
  window.pbgToLobby=function(){
    if(isLobby||window.__pbgLeaving)return;window.__pbgLeaving=true;
    var n=0,t=setTimeout(function(){location.replace('index.html')},2500);
    addEventListener('pagehide',function(){clearTimeout(t)},{once:true});
    function back(){if(++n>30){location.replace('index.html');return}history.back()}
    addEventListener('popstate',function(e){if(e.state&&e.state.pbgHub)return;setTimeout(back,0)});
    back()};
  if(!isLobby)addEventListener('click',function(e){if(e.defaultPrevented)return;var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(h!=='index.html'&&h!=='./'&&h!=='./index.html')return;if(a.target&&a.target!=='_self')return;e.preventDefault();window.pbgToLobby()});
})();
(function(){
'use strict';
var EXPIRE=6*3600e3, KS='pbgs:s:', KR='pbgs:r:', KSEEN='pbgs:seen';
var LVN=['하','중','상']; // AI 난이도 (게임 화면에서는 게임마다 이름이 다르고, 기록에는 하·중·상으로 남김)
var GN={marble:['부루마블','🎲'],llama:['라마','🦙'],thegame:['더 게임','🔥'],dalmuti:['위대한 달무티','👑'],loveletter_ver2:['러브레터 ver2','💌'],kraken_ver2:['노터치 크라켄 ver2','🐙'],celestia_ver2:['셀레스티아 ver2','🎈'],darkhorse_ver2:['다크호스 ver2','🐎'],hanamikoji:['하나미코지','🌸'],century:['센추리','🐫'],haenyeo:['해녀','🤿'],secrethitler:['시크릿 히틀러','🦅'],hanami:['하나미','🌸'],feedkraken:['피드 더 크라켄','🦑'],clue:['클루','🔎'],winners:['위너스 서클','🏇'],highsociety:['하이 소사이어티','🎩'],thecrew:['더 크루','🚀'],wonders:['세븐 원더스','🏛️'],yacht:['요트 다이스','🎲'],azul:['아줄','🟦'],kingdomino:['킹도미노','👑'],carcassonne:['카르카손','🏰'],kraken:['노 터치 크라켄','🐙'],loveletter:['러브레터','💌'],celestia:['셀레스티아','🎈'],darkhorse:['다크호스','🐎'],davinci:['다빈치 코드','🔢'],ciao:['챠오챠오','🐊'],skullking:['스컬킹','💀'],coyote:['코요테','🐺'],coup:['쿠','⚜️'],lasvegas:['라스베가스','🎰'],flip7:['플립 7','🃏'],mahe:['마헤','🐢'],hanabi:['하나비','🎆'],nothanks:['노 땡스!','🙅'],sixnimmt:['젝스님트','🐮'],liars:['라이어스 다이스','🎲'],incan:['잉카의 황금','💎'],sushi:['스시 고!','🍣'],mind:['더 마인드','🧠'],citadels:['시타델','🏰'],avalon:['레지스탕스 아발론','🛡'],bang:['뱅!','🤠'],codenames:['코드네임','🕵️'],splendor:['스플렌더','💠'],roach:['바퀴벌레 포커','🪳'],rummikub:['루미큐브','🀄'],werewolf:['한밤의 늑대인간','🌕'],saboteur:['사보타지','⛏️'],skull:['스컬','💀'],scout:['스카우트','🃏'],lostcities:['로스트 시티','🗺️'],blokus:['블로커스','🧩'],spyfall:['스파이폴','🗺️']};
function gname(id){return (GN[id]||[id])[0]}
function gico(id){return (GN[id]||['','🎲'])[1]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ld(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
/* ---------- 1. 저장소 도구 ---------- */
// 저장 실패(용량 초과 등): 만료 기록 정리 → 오래된 기록 줄이기 → 다시 저장. 그래도 안 되면 한 번만 짧게 알림
var WARNED=false;
function sv(k,v){var t;try{t=JSON.stringify(v)}catch(e){return false}
  try{localStorage.setItem(k,t);return true}catch(e){}
  cleanup();trim();
  try{localStorage.setItem(k,t);return true}catch(e){}
  warn();return false}
function warn(){if(WARNED)return;WARNED=true;try{css();toast('저장 공간이 부족해 기록을 저장하지 못했습니다')}catch(e){}}
// 만료된 방 기록(pbgs:r:*) 지우기: 마지막 판 뒤 EXPIRE가 지나면 어차피 새로 시작하므로 남길 필요가 없음
function cleanup(){var now=Date.now(),gone=0,dead=[];
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!k||k.indexOf(KR)!==0)continue;
    var r=null;try{r=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
    if(!r||typeof r!=='object'||now-(r.at||0)>EXPIRE)dead.push(k)}}catch(e){}
  dead.forEach(function(k){try{localStorage.removeItem(k);gone++}catch(e){}});return gone}
// 공간이 모자랄 때만: 중복 방지 목록과 솔로 전적을 화면에 쓰는 범위(최근 10판·오늘)보다 넉넉히 남기고 줄임
function trim(){
  try{var s=ld(KSEEN,[]);if(s.length>200)localStorage.setItem(KSEEN,JSON.stringify(s.slice(-200)))}catch(e){}
  try{var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(KS)===0)ks.push(k)}
    ks.forEach(function(k){var L=ld(k,[]);if(Array.isArray(L)&&L.length>100)try{localStorage.setItem(k,JSON.stringify(L.slice(-100)))}catch(e){}})}catch(e){}}
setTimeout(cleanup,3000);setInterval(cleanup,30*60e3);
function hhmm(t){var d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function dayKey(t){var d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function whenTxt(t){return dayKey(t)===dayKey(Date.now())?hhmm(t):(dayKey(t)===dayKey(Date.now()-864e5)?'어제':(new Date(t).getMonth()+1)+'/'+new Date(t).getDate())}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function pageId(){if(window.PBGS_ID)return window.PBGS_ID;var m=(location.pathname.split('/').pop()||'').replace(/(_web)?\.html$/,'');return m||'index'}

/* ---------- 2. 방 키 ---------- */
// 로비에서 들어온 탭(pbgs-hub)은 로비 방 코드를 이 탭에 고정(pbgs-hub-code)해 둔다.
// - 로비 세션이 오래돼(시간 만료) 사라져도 같은 방이면 계속 같은 키 → 판 기록이 둘로 갈라지지 않음
// - 로비 방을 나갔거나(세션 없음) 다른 방으로 옮기면 고정을 풀거나 바꿈
var KPIN='pbgs-hub-code';
try{if(new URLSearchParams(location.search).get('pbg'))sessionStorage.setItem('pbgs-hub','1')}catch(e){}
function hubSess(){var s=ld('pbg-hub-session',null);if(s&&s.code&&Date.now()-(s.t||0)<EXPIRE)return s;return null}
function ssGet(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function ssSet(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}
function roomKey(m){// m: {code, host, local}
  if(m.local)return 'l:'+dayKey(Date.now());
  var code=null;
  if(ssGet('pbgs-hub')==='1'){var raw=ld('pbg-hub-session',null),hs=hubSess(),pin=ssGet(KPIN);
    if(!raw||!raw.code){ssSet(KPIN,null);ssSet('pbgs-hub',null)}          // 로비 방을 나감
    else if(hs){code=hs.code;if(pin!==code)ssSet(KPIN,code)}              // 살아 있는 로비 방
    else if(pin&&raw.code===pin)code=pin}                                  // 세션은 만료됐지만 같은 방
  if(code)return 'h:'+code+':'+(m.host||'');
  return 'g:'+(m.code||'')+':'+(m.host||'');
}
function loadRoom(key){var r=ld(KR+key,null);
  if(r&&(typeof r!=='object'||!Array.isArray(r.games)||Date.now()-(r.at||0)>EXPIRE)){try{localStorage.removeItem(KR+key)}catch(e){}r=null}
  if(!r)r={key:key,at:0,games:[]};return r}

/* ---------- 3. 결과 정리·기록 ---------- */
function ranksFrom(order,keyFn,n){var r=new Array(n);order.forEach(function(p,i){if(i>0&&keyFn){var q=order[i-1];var a=keyFn(p),b=keyFn(q);if(a!=null&&a===b){r[p]=r[q];return}}r[p]=i+1});return r}
function aiLabel(seats){var ai=seats.filter(function(s){return s.ai});if(!ai.length)return '';var lv=ai.map(function(s){return s.lv});var u=lv.filter(function(v,i){return lv.indexOf(v)===i});
  if(u.length===1&&u[0]!=null&&LVN[u[0]])return 'AI '+LVN[u[0]];if(u.every(function(v){return v==null}))return 'AI '+ai.length+'명';return 'AI 혼합'}
function build(A){
  var seats=A.seats(),res=A.result(),n=seats.length,ranks=res.ranks,wins=res.wins;
  if(res.order)ranks=ranksFrom(res.order,res.key,n);
  if(!wins)wins=ranks.map(function(r){return r===1});
  var aiN=0;
  var ps=seats.map(function(s,i){var o={nm:s.name||('P'+(i+1)),ai:!!s.ai,lv:s.lv==null?null:s.lv,w:!!wins[i]};
    if(ranks)o.r=ranks[i];
    if(s.ai){aiN++;o.k='a:'+aiN+':'+(o.lv==null?'-':o.lv)}else o.k='u:'+o.nm;
    try{if(A.detail){var d=A.detail(i);if(d!=null&&d!==''){d=String(d).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();if(d)o.d=d}}}catch(e){}
    try{if(A.team){var t=A.team(i);if(t)o.tm=t}}catch(e){}
    return o});
  var setp=[n+'명'];var al=aiLabel(seats);if(al)setp.push(al);try{var x=A.opt&&A.opt();if(x)setp.push(x)}catch(e){}
  return {g:RID(A),t:Date.now(),n:n,set:setp.join(' · '),kind:ranks?'rank':'win',ps:ps};
}
var LAST=null;
var EDGE={was:null,key:null};
function record(A){
  var mode=A.mode(),gid;try{gid=A.gid()}catch(e){}
  var seen=ld(KSEEN,[]);
  if(gid!=null&&seen.indexOf(A.id+':'+gid)>=0)return;
  if(gid==null&&EDGE.key)return;
  var rec=build(A);
  if(gid==null){var base=hash(JSON.stringify(rec.ps.map(function(p){return [p.nm,p.r,p.w,p.d]}))+(A.salt?A.salt():''));
    gid=(EDGE.was===false&&seen.indexOf(A.id+':'+base)>=0)?base+'-'+Date.now():base;EDGE.key=gid}
  var sk=A.id+':'+gid;if(seen.indexOf(sk)>=0){return}
  seen.push(sk);if(seen.length>400)seen=seen.slice(-400);sv(KSEEN,seen);
  if(mode==='solo'){var me=A.me(),P=rec.ps[me];if(!P)return;
    var L=ld(KS+RID(A),[]);L.push({t:rec.t,n:rec.n,set:rec.set,r:P.r,w:P.w,d:P.d,tm:P.tm,kind:rec.kind});if(L.length>300)L=L.slice(-300);sv(KS+RID(A),L)}
  else{var m=A.multi()||{};var key=roomKey(mode==='local'?{local:true}:m);var R=loadRoom(key);
    rec.me=mode==='local'?null:(rec.ps[A.me()]||{}).k;rec.host=m.host||'';rec.code=m.code||'';
    R.games.push(rec);if(R.games.length>200)R.games=R.games.slice(-200);R.at=rec.t;sv(KR+key,R);LAST={key:key}}
}

/* ---------- 4. 집계 ---------- */
function soloSel(id,tab){var L=ld(KS+id,[]).slice().reverse();if(tab==='today'){var dk=dayKey(Date.now());return L.filter(function(x){return dayKey(x.t)===dk})}return L.slice(0,10)}
function tableOf(games,mergeAI){// 사람별 집계: 승률 높은 순
  var M={},order=[];
  games.forEach(function(gm,gi){var seenAI=false;gm.ps.forEach(function(p){
    var k=mergeAI&&p.ai?'ai':p.k;
    if(mergeAI&&p.ai){if(seenAI){var e0=M.ai;if(p.w&&!e0.hist[e0.hist.length-1].w){e0.hist[e0.hist.length-1].w=true;e0.w++}if(p.r&&p.r<e0.hist[e0.hist.length-1].r)e0.hist[e0.hist.length-1].r=p.r;return}seenAI=true}
    var e=M[k];if(!e){e=M[k]={k:k,ai:p.ai,names:[],w:0,n:0,rs:0,rn:0,hist:[]};order.push(k)}
    var nm=mergeAI&&p.ai?'AI':p.nm;if(e.names.indexOf(nm)<0)e.names.push(nm);
    e.n++;if(p.w)e.w++;if(p.r){e.rs+=p.r;e.rn++}
    e.hist.push({gi:gi,t:gm.t,r:p.r,w:p.w,d:p.d,n:gm.n,kind:gm.kind,g:gm.g})})});
  var rows=order.map(function(k){var e=M[k];e.rate=e.n?e.w/e.n:0;e.avg=e.rn?e.rs/e.rn:9;e.name=(e.ai?'🤖 ':'')+e.names.join('·');return e});
  rows.sort(function(a,b){return (b.rate-a.rate)||(b.w-a.w)||(a.avg-b.avg)});
  rows.forEach(function(e,i){var q=rows[i-1];e.rank=q&&q.rate===e.rate&&q.w===e.w&&q.avg===e.avg?q.rank:i+1});
  return rows;
}
function weightOf(id){var M=window.GMETA&&window.GMETA[id];var t=M?(M.t1+M.t2)/2:20;return Math.round(t/15*10)/10}
function overall(R){
  var by={},gl=[];R.games.forEach(function(gm){if(!by[gm.g]){by[gm.g]=[];gl.push(gm.g)}by[gm.g].push(gm)});
  var T={},tord=[],per=[];
  gl.forEach(function(g){var rows=tableOf(by[g],true),w=weightOf(g);per.push({g:g,n:by[g].length,w:w,rows:rows,kind:by[g][0].kind});
    rows.forEach(function(e){var k=e.ai?'ai':e.k;var t=T[k];if(!t){t=T[k]={k:k,name:e.ai?'🤖 AI':e.names.join('·'),pts:0,w:0,n:0,chips:[]};tord.push(k)}
      var pt=e.rank===1?3:e.rank===2?2:e.rank===3?1:0;t.pts+=pt*w;t.w+=e.w;t.n+=e.n;t.chips.push({g:g,rank:e.rank,pt:pt,w:w})})});
  var rows=tord.map(function(k){var t=T[k];t.pts=Math.round(t.pts*10)/10;return t});
  rows.sort(function(a,b){return (b.pts-a.pts)||(b.w-a.w)});
  rows.forEach(function(e,i){var q=rows[i-1];e.rank=q&&q.pts===e.pts&&q.w===e.w?q.rank:i+1});
  return {rows:rows,per:per,games:R.games.length};
}

/* ---------- 5. 화면(시트) ---------- */
// CSS_OV: 게임 위에 띄우는 덮개 전용 / CSS_SH: 시트 내용(공유 html에도 그대로 씀). 정규식으로 잘라내지 않고 따로 조립
var CSS_OV='\
#pbgs-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;font-family:inherit;color:#eef4f6;-webkit-tap-highlight-color:transparent}\
#pbgs-ov *{box-sizing:border-box}\
html.pbgs-lock,html.pbgs-lock body{overflow:hidden}\
#pbgs-ov .pbgs-sh{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}';
var CSS_SH='\
.pbgs-sh{position:relative;width:100%;max-width:520px;max-height:92vh;max-height:92%;overflow:auto;background:#241d33;border-radius:22px 22px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,.2);animation:pbgsup .18s ease}\
.pbgs-sh.still{animation:none}\
.pbgs-sh.hashd{padding-top:0}.pbgs-hd{position:sticky;top:0;z-index:3;margin:0 -14px 4px;padding:16px 14px 6px;background:#241d33}.pbgs-hd h2{margin:0}.pbgs-hd .pbgs-x{top:12px}\
@keyframes pbgsup{from{transform:translateY(30px);opacity:.5}to{transform:none;opacity:1}}\
.pbgs-sh h2{margin:0 0 2px;font-size:17px;padding-right:36px}\
.pbgs-sub{color:#c9bfae;font-size:12px;margin:0 0 10px;line-height:1.5}\
.pbgs-x{position:absolute;right:12px;top:12px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:15px}\
.pbgs-btn{display:flex;align-items:center;justify-content:center;gap:5px;height:44px;border-radius:13px;font-weight:800;font-size:14.5px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);color:inherit;font-family:inherit;width:100%;cursor:pointer}\
.pbgs-btn.pri{background:linear-gradient(#ffe07a,#f4b93a);color:#3a2600;border:0}\
.pbgs-btn.acc{background:#3b3470;border:1px solid #8f86e0;color:#fff}\
.pbgs-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}\
.pbgs-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 2px;width:100%}\
.pbgs-seg{display:grid;grid-template-columns:1fr 1fr;background:rgba(255,255,255,.07);border-radius:11px;padding:3px;margin:4px 0 12px}\
.pbgs-seg button{border:0;background:none;color:#c9bfae;padding:8px 0;border-radius:9px;font-weight:800;font-size:13px;font-family:inherit}\
.pbgs-seg button.on{background:rgba(255,255,255,.16);color:#fff}\
.pbgs-big{display:flex;align-items:center;gap:14px;background:rgba(255,255,255,.05);border-radius:16px;padding:12px 14px;margin-bottom:10px}\
.pbgs-ring{width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}\
.pbgs-ring b{width:66px;height:66px;border-radius:50%;background:#241d33;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:900}\
.pbgs-kv{font-size:13px;line-height:1.75;color:#e8e2f3}.pbgs-kv b{color:#fff}\
.pbgs-lh{font-size:12px;color:#c9bfae;font-weight:800;margin:4px 2px;display:flex;justify-content:space-between}\
.pbgs-rec{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:11px;background:rgba(255,255,255,.05);margin-top:4px;font-size:12.5px}\
.pbgs-rec .t{width:40px;color:#c9bfae;font-size:11.5px;flex:none}\
.pbgs-rec .s{flex:1;color:#e6e0f0;min-width:0}.pbgs-rec .s small{display:block;color:#c9bfae;font-size:11px}\
.pbgs-pill{min-width:54px;text-align:center;padding:3px 8px;border-radius:9px;font-weight:900;font-size:12px;background:rgba(255,255,255,.1);color:#b9b0c8;flex:none}\
.pbgs-pill.w{background:rgba(255,210,63,.22);color:#ffd23f}\
.pbgs-note{font-size:11px;color:#c9bfae;text-align:center;margin-top:8px}\
.pbgs-empty{text-align:center;color:#c9bfae;padding:26px 0;font-size:13px}\
.pbgs-p{display:flex;align-items:center;gap:7px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.06);margin-top:5px;font-size:13.5px;width:100%;border:0;color:inherit;font-family:inherit;text-align:left}\
.pbgs-p.me{box-shadow:inset 0 0 0 1.5px rgba(255,210,63,.55)}\
.pbgs-p .n{width:28px;font-weight:900;font-size:15px;flex:none;text-align:center}\
.pbgs-p .nm{width:78px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:none}\
.pbgs-p .hist{flex:1;display:flex;gap:3px;flex-wrap:wrap;min-width:0}\
.pbgs-d{width:19px;height:19px;border-radius:6px;font-size:11px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.12);color:#d6cfe3}\
.pbgs-d.g{background:#f4c23a;color:#3a2600}.pbgs-d.W{background:#2f8a57;color:#fff}.pbgs-d.L{background:#6a3440;color:#ffd7dd}\
.pbgs-p .pc{width:44px;text-align:right;font-weight:900;color:#ffd23f;flex:none}\
.pbgs-p.open{border-radius:12px 12px 0 0;background:rgba(255,255,255,.11)}\
.pbgs-drop{background:rgba(255,255,255,.05);border-radius:0 0 12px 12px;padding:2px 10px 6px}\
.pbgs-drop .pbgs-rec{background:none;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.06);margin:0;border-radius:0}\
.pbgs-drop .pbgs-rec:last-child{border:0}\
.pbgs-tabs{display:flex;gap:5px;margin:2px 0 8px;overflow-x:auto;scrollbar-width:none}\
.pbgs-tabs button{padding:6px 11px;border-radius:10px;background:rgba(255,255,255,.07);font-size:12.5px;font-weight:800;color:#c9bfae;white-space:nowrap;border:0;font-family:inherit}\
.pbgs-tabs button.on{background:rgba(255,210,63,.2);color:#ffd23f}\
.pbgs-tot{display:flex;align-items:center;gap:7px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.06);margin-top:5px}\
.pbgs-tot .n{width:28px;font-size:16px;font-weight:900;text-align:center;flex:none}\
.pbgs-tot .nm{width:64px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:none}\
.pbgs-tot .chips{flex:1;display:flex;gap:3px;flex-wrap:wrap;min-width:0}\
.pbgs-chip{font-size:10.5px;padding:2px 6px;border-radius:7px;background:rgba(255,255,255,.1);color:#e5def0;white-space:nowrap}\
.pbgs-tot .r{text-align:right;font-size:11.5px;line-height:1.3;flex:none;color:#c9bfae}.pbgs-tot .r b{color:#ffd23f;font-size:14px}\
.pbgs-gs{margin-top:8px;background:rgba(255,255,255,.04);border-radius:14px;padding:8px 10px}\
.pbgs-gs h4{margin:0 0 5px;font-size:13px;display:flex;justify-content:space-between}.pbgs-gs h4 small{color:#c9bfae;font-weight:600}\
.pbgs-gl{display:flex;gap:4px;flex-wrap:wrap;font-size:12px}.pbgs-gl span{padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.08)}\
.pbgs-gl span.f{background:rgba(255,210,63,.2);color:#ffd23f;font-weight:800}\
.pbgs-prev{background:#fff;color:#222;border-radius:14px;padding:10px 12px;font-size:12px;line-height:1.6;white-space:pre-wrap;margin:4px 0 10px;max-height:38vh;overflow:auto;font-family:inherit}\
.pbgs-s{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);margin-top:6px;width:100%;color:inherit;font-family:inherit;text-align:left}\
.pbgs-s .i{font-size:22px;width:30px;text-align:center}.pbgs-s b{display:block;font-size:14px}.pbgs-s small{color:#c9bfae;font-size:11.5px}\
.pbgs-s.k{background:#fee500;color:#191600;border:0}.pbgs-s.k small{color:#5b5200}\
.pbgs-hub{display:flex;align-items:center;gap:8px;margin-top:8px}\
.pbgs-hub span{flex:1;font-size:12.5px;color:#d9f5e4}\
.pbgs-hub button{padding:8px 12px;border-radius:12px;background:linear-gradient(#ffe07a,#f4b93a);color:#3a2600;font-weight:900;font-size:13px;border:0;font-family:inherit}\
.pbgs-played{display:inline-block;font-size:11px;background:rgba(255,210,63,.25);color:#ffd23f;padding:1px 6px;border-radius:7px;font-weight:800;margin-left:5px;vertical-align:2px}\
.pbgs-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483001;background:rgba(20,16,30,.95);color:#fff;padding:10px 16px;border-radius:12px;font-size:13.5px;font-weight:700}';
var CSS=CSS_OV+CSS_SH;
function css(){if(document.getElementById('pbgs-css'))return;var s=document.createElement('style');s.id='pbgs-css';s.textContent=CSS;document.head.appendChild(s)}
// 시트가 열려 있는 동안 배경 스크롤 막기(덮개가 모두 닫히면 풂)
function lock(on){try{var h=document.documentElement;if(on)h.classList.add('pbgs-lock');else if(!document.getElementById('pbgs-ov'))h.classList.remove('pbgs-lock')}catch(e){}}
function toast(t){var d=document.createElement('div');d.className='pbgs-toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
var OV=null,VIEW=null;
function close(){if(OV){OV.remove();OV=null;VIEW=null}lock(false)}
document.addEventListener('keydown',function(e){if(OV&&(e.key==='Escape'||e.key==='Esc')){e.stopPropagation();e.preventDefault();close()}},true);
function open(html,center){css();if(!OV){OV=document.createElement('div');OV.id='pbgs-ov';OV.setAttribute('role','dialog');OV.setAttribute('aria-modal','true');document.body.appendChild(OV);lock(true);
  OV.addEventListener('click',function(e){if(e.target===OV){close();return}var b=e.target.closest('[data-pa]');if(b){e.stopPropagation();act(b.dataset.pa,b.dataset.v,b)}})}
  OV.style.alignItems=center?'center':'flex-end';var o=OV.querySelector('.pbgs-sh'),top=o&&KEEP?o.scrollTop:0;OV.innerHTML='<div class="pbgs-sh'+(o?' still':'')+'">'+html+'</div>';/* 제목·닫기 버튼은 위에 고정, 아래만 스크롤 */var hs=OV.querySelector('.pbgs-sh');if(hs){var hh=hs.querySelector(':scope>h2');if(hh){var hd=document.createElement('div');hd.className='pbgs-hd';var hx=hs.querySelector(':scope>.pbgs-x');hs.insertBefore(hd,hs.firstChild);if(hx)hd.appendChild(hx);hd.appendChild(hh);hs.classList.add('hashd')}}if(top)OV.querySelector('.pbgs-sh').scrollTop=top;KEEP=false}
var KEEP=false;
function ring(p){var d=Math.round(p*100);return '<div class="pbgs-ring" style="background:conic-gradient(#ffd23f 0 '+d+'%,rgba(255,255,255,.12) '+d+'% 100%)"><b>'+d+'%</b></div>'}
function pill(x){if(x.kind==='rank'||(x.r&&x.kind!=='win'))return '<span class="pbgs-pill '+(x.w?'w':'')+'">'+(x.w?'🏆 ':'')+x.r+'등</span>';return '<span class="pbgs-pill '+(x.w?'w':'')+'">'+(x.w?'🏆 승리':'패배')+'</span>'}
function dot(h){if(h.kind==='rank'&&h.r)return '<span class="pbgs-d '+(h.w?'g':'')+'">'+h.r+'</span>';return '<span class="pbgs-d '+(h.w?'W':'L')+'">'+(h.w?'승':'패')+'</span>'}
var X='<button class="pbgs-x" data-pa="close" aria-label="닫기">✕</button>';

function soloHTML(id,tab){var L=soloSel(id,tab),all=ld(KS+id,[]),dk=dayKey(Date.now()),todayN=all.filter(function(x){return dayKey(x.t)===dk}).length;
  var h=X+'<h2>📊 '+esc(gname(id))+' 내 전적</h2><p class="pbgs-sub">이 휴대폰에만 저장됩니다</p>'+
    '<div class="pbgs-seg"><button data-pa="tab" data-v="10" class="'+(tab!=='today'?'on':'')+'">최근 10판</button><button data-pa="tab" data-v="today" class="'+(tab==='today'?'on':'')+'">오늘 ('+todayN+'판)</button></div>';
  if(!L.length)return h+'<div class="pbgs-empty">아직 기록이 없습니다</div><div class="pbgs-acts"><button class="pbgs-btn" data-pa="close">닫기</button><button class="pbgs-btn pri" data-pa="close">확인</button></div>';
  var w=L.filter(function(x){return x.w}).length,rk=L.filter(function(x){return x.r}),avg=rk.length?(rk.reduce(function(a,x){return a+x.r},0)/rk.length):null,st=0;for(var i=0;i<L.length&&L[i].w;i++)st++;
  var tm={};L.forEach(function(x){if(x.tm){var t=tm[x.tm]||(tm[x.tm]=[0,0]);t[x.w?0:1]++}});
  var kv='<b>'+w+'승 '+(L.length-w)+'패</b> · '+L.length+'판';
  if(avg!=null&&L.some(function(x){return x.kind!=='win'}))kv+='<br>평균 <b>'+avg.toFixed(1)+'등</b>';
  Object.keys(tm).slice(0,3).forEach(function(k){kv+='<br>'+esc(k)+' <b>'+tm[k][0]+'승 '+tm[k][1]+'패</b>'});
  if(st>=2)kv+='<br>최근 연승 <b>🔥 '+st+'</b>';
  h+='<div class="pbgs-big">'+ring(w/L.length)+'<div class="pbgs-kv">'+kv+'</div></div><div class="pbgs-lh"><span>전적 (최근 순)</span><span>결과</span></div>';
  h+=L.map(function(x){return '<div class="pbgs-rec"><span class="t">'+whenTxt(x.t)+'</span><span class="s">'+esc(x.set)+(x.d?'<small>'+esc(x.d)+'</small>':'')+'</span>'+pill(x)+'</div>'}).join('');
  if(tab==='today')h+='<p class="pbgs-note">오늘 기록은 자정(24시)에 초기화됩니다</p>';
  return h+'<div class="pbgs-acts"><button class="pbgs-btn" data-pa="share">📤 공유</button><button class="pbgs-btn pri" data-pa="close">닫기</button></div>'}
function roomHTML(key,id,openK){var R=loadRoom(key),games=R.games.filter(function(g){return g.g===id});
  var h=X+'<h2>📊 이 방 전적 · '+esc(gname(id))+'</h2>';
  var last=games[games.length-1];
  h+='<p class="pbgs-sub">'+(key[0]==='l'?'한 대로 함께 하기':'방 '+esc(key.split(':')[1]||'')+(last&&last.host?' · 방장 '+esc(last.host):''))+' · '+games.length+'판</p>';
  if(!games.length)return h+'<div class="pbgs-empty">아직 기록이 없습니다</div>'+'<div class="pbgs-acts"><button class="pbgs-btn" data-pa="close">닫기</button><button class="pbgs-btn pri" data-pa="close">확인</button></div>';
  var rows=tableOf(games,false),me=last&&last.me,medal=['🥇','🥈','🥉'];
  h+='<div class="pbgs-lh"><span>순위 · 닉네임 · 전적(왼쪽부터 순서대로) · 승률</span></div>';
  rows.forEach(function(e){var op=openK===e.k;
    h+='<button class="pbgs-p '+(op?'open ':'')+(e.k===me?'me':'')+'" data-pa="exp" data-v="'+esc(e.k)+'"><span class="n">'+(medal[e.rank-1]||e.rank)+'</span><span class="nm">'+esc(e.name)+(op?' ▴':' ▾')+'</span><span class="hist">'+e.hist.slice(-10).map(dot).join('')+'</span><span class="pc">'+Math.round(e.rate*100)+'%</span></button>';
    if(op)h+='<div class="pbgs-drop">'+e.hist.slice().reverse().map(function(x){return '<div class="pbgs-rec"><span class="t">'+(x.gi+1)+'판</span><span class="s">'+hhmm(x.t)+' · '+x.n+'명'+(x.d?' · '+esc(x.d):'')+'</span>'+pill(x)+'</div>'}).join('')+'</div>'});
  h+='<p class="pbgs-note">닉네임을 누르면 그 사람의 판별 전적이 펼쳐집니다 · 마지막 판 뒤 6시간이 지나면 새로 시작합니다</p>';
  return h+'<div class="pbgs-acts"><button class="pbgs-btn" data-pa="share">📤 공유</button><button class="pbgs-btn pri" data-pa="close">닫기</button></div>'}
function sumHTML(key,tab){var R=loadRoom(key),O=overall(R),medal=['🥇','🥈','🥉'];
  var h=X+'<h2>🏆 종합 결산</h2><p class="pbgs-sub">방 '+esc(key.split(':')[1]||'')+' · '+O.per.length+'게임 '+O.games+'판</p>';
  if(!O.games)return h+'<div class="pbgs-empty">아직 이 방에서 끝낸 게임이 없습니다</div>';
  h+='<div class="pbgs-tabs"><button data-pa="stab" data-v="" class="'+(!tab?'on':'')+'">종합</button>'+O.per.map(function(p){return '<button data-pa="stab" data-v="'+p.g+'" class="'+(tab===p.g?'on':'')+'">'+esc(gname(p.g))+' '+p.n+'</button>'}).join('')+'</div>';
  if(tab){var P=O.per.filter(function(p){return p.g===tab})[0];var rows=tableOf(R.games.filter(function(g){return g.g===tab}),false);
    h+='<div class="pbgs-lh"><span>'+gico(tab)+' '+esc(gname(tab))+' · '+P.n+'판 · 가중치 ×'+P.w+'</span></div>';
    rows.forEach(function(e){h+='<div class="pbgs-p"><span class="n">'+(medal[e.rank-1]||e.rank)+'</span><span class="nm">'+esc(e.name)+'</span><span class="hist">'+e.hist.slice(-10).map(dot).join('')+'</span><span class="pc">'+Math.round(e.rate*100)+'%</span></div>'});}
  else{
    O.rows.forEach(function(t){h+='<div class="pbgs-tot"><span class="n">'+(medal[t.rank-1]||t.rank)+'</span><span class="nm">'+esc(t.name)+'</span><span class="chips">'+t.chips.filter(function(c){return c.pt}).map(function(c){return '<span class="pbgs-chip">'+gico(c.g)+' '+c.rank+'등×'+c.w+'</span>'}).join('')+'</span><span class="r"><b>'+t.pts+'점</b><br>'+t.w+'승/'+t.n+'판</span></div>'});
    O.per.forEach(function(p){h+='<div class="pbgs-gs"><h4>'+gico(p.g)+' '+esc(gname(p.g))+' <small>'+p.n+'판 · ×'+p.w+'</small></h4><div class="pbgs-gl">'+p.rows.map(function(e){return '<span class="'+(e.rank===1?'f':'')+'">'+e.rank+' '+esc(e.name)+' '+Math.round(e.rate*100)+'%</span>'}).join('')+'</div></div>'});
    h+='<p class="pbgs-note">게임별 순위 1등 3점 · 2등 2점 · 3등 1점 × 플레이 시간 가중치(15분 = ×1) · AI는 하나로 묶어 계산</p>'}
  return h+'<div class="pbgs-acts"><button class="pbgs-btn" data-pa="share">📤 공유</button><button class="pbgs-btn pri" data-pa="close">닫기</button></div>'}

/* ---------- 6. 공유 ---------- */
var SITE='https://phoneboardgame.github.io/WithClaude/';
function today(){var d=new Date();return (d.getMonth()+1)+'/'+d.getDate()}
function shareText(){var v=VIEW;if(!v)return '';var t;
  if(v.k==='solo'){var L=soloSel(v.id,v.tab),w=L.filter(function(x){return x.w}).length;
    t='📊 '+gname(v.id)+' 내 전적 ('+(v.tab==='today'?'오늘':'최근 '+L.length+'판')+')\n'+w+'승 '+(L.length-w)+'패 · 승률 '+(L.length?Math.round(w/L.length*100):0)+'%\n\n'+
      L.map(function(x){return whenTxt(x.t)+' '+x.set+' — '+(x.r&&x.kind!=='win'?x.r+'등':(x.w?'승리':'패배'))+(x.w?' 🏆':'')}).join('\n')}
  else if(v.k==='room'){var R=loadRoom(v.key),games=R.games.filter(function(g){return g.g===v.id}),rows=tableOf(games,false);
    t='📊 '+gname(v.id)+' 방 전적 ('+today()+') · '+games.length+'판\n\n'+rows.map(function(e){return e.rank+'위 '+e.name+' '+Math.round(e.rate*100)+'% ('+e.hist.map(function(h){return h.kind==='rank'&&h.r?h.r:(h.w?'승':'패')}).join(h0(e))+')'}).join('\n')}
  else{var O=overall(loadRoom(v.key));
    t='🏆 보드게임 종합 결산 ('+today()+')\n'+O.per.length+'게임 '+O.games+'판\n\n'+O.rows.map(function(e){return e.rank+'위 '+e.name+' '+e.pts+'점 ('+e.w+'승/'+e.n+'판)'}).join('\n')+'\n\n'+
      O.per.map(function(p){return gico(p.g)+' '+gname(p.g)+' '+p.n+'판: '+p.rows.map(function(e){return e.name}).join(' › ')}).join('\n')}
  return t+'\n\n'+SITE}
function h0(e){return e.hist.some(function(h){return h.kind==='rank'&&h.r})?'·':''}
function shareHTML(){var txt=shareText(),body=OV?OV.querySelector('.pbgs-sh').innerHTML:'';
  body=body.replace(/<button class="pbgs-x"[^>]*>.*?<\/button>/,'').replace(/<div class="pbgs-acts">[\s\S]*$/,'').replace(/<div class="pbgs-seg">[\s\S]*?<\/div>/,'').replace(/<div class="pbgs-tabs">[\s\S]*?<\/div>/,'');
  return '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>보드게임 결과</title><style>body{margin:0;background:#120e1c;font-family:system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#eef4f6;display:flex;justify-content:center}'+'*{box-sizing:border-box}'+CSS_SH+'.pbgs-sh{border-radius:0;max-height:none;min-height:100vh}.pbgs-p,.pbgs-tot{pointer-events:none}a{color:#ffd23f}</style></head><body><div class="pbgs-sh">'+body+'<p class="pbgs-note"><a href="'+SITE+'">'+SITE+'</a></p></div><!--\n'+txt.replace(/--/g,'—')+'\n--></body></html>'}
function shareSheet(){var t=shareText();var back=OV.querySelector('.pbgs-sh').innerHTML;
  open(X+'<h2>📤 결과 공유</h2><p class="pbgs-sub">보낼 내용 미리보기</p><div class="pbgs-prev">'+esc(t)+'</div>'+
    '<button class="pbgs-s k" data-pa="sh-native"><span class="i">💬</span><span><b>카톡·메시지로 보내기</b><small>휴대폰 공유 창이 열립니다</small></span></button>'+
    '<button class="pbgs-s" data-pa="sh-copy"><span class="i">📋</span><span><b>텍스트 복사</b><small>붙여넣기로 어디든 보내기</small></span></button>'+
    '<button class="pbgs-s" data-pa="sh-html"><span class="i">📄</span><span><b>결과 페이지(html) 보내기</b><small>순위표·전적이 담긴 파일 한 개</small></span></button>'+
    '<div class="pbgs-acts" style="grid-template-columns:1fr"><button class="pbgs-btn" data-pa="back">‹ 돌아가기</button></div>');
  VIEW.back=back;VIEW.text=t}
function copy(t){try{navigator.clipboard.writeText(t).then(function(){toast('복사했습니다')},function(){fallbackCopy(t)})}catch(e){fallbackCopy(t)}}
function fallbackCopy(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('복사했습니다')}catch(e){toast('복사하지 못했습니다')}a.remove()}
function act(a,v,b){
  if(a==='close')return close();
  if(a==='tab'){VIEW.tab=v==='today'?'today':'10';KEEP=true;return render()}
  if(a==='exp'){VIEW.open=VIEW.open===v?null:v;KEEP=true;return render()}
  if(a==='stab'){VIEW.tab=v||'';return render()}
  if(a==='share')return shareSheet();
  if(a==='back')return render();
  if(a==='sh-copy')return copy(VIEW.text);
  if(a==='sh-native'){if(navigator.share){navigator.share({text:VIEW.text}).catch(function(){})}else{copy(VIEW.text);toast('복사했습니다. 카톡·메시지에 붙여넣어 주세요')}return}
  if(a==='sh-html'){var back=document.createElement('div');render();var html=shareHTML();shareSheet();
    var name='boardgame-result-'+new Date().toISOString().slice(0,10)+'.html';
    try{var f=new File([html],name,{type:'text/html'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'보드게임 결과'}).catch(function(){});return}}catch(e){}
    var u=URL.createObjectURL(new Blob([html],{type:'text/html'}));var l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast('파일을 저장했습니다');return}
}
function render(){var v=VIEW;if(!v)return;
  if(v.k==='solo')open(soloHTML(v.id,v.tab));else if(v.k==='room')open(roomHTML(v.key,v.id,v.open));else open(sumHTML(v.key,v.tab))}
function showFor(A){var mode=A.mode();
  if(mode==='solo')VIEW={k:'solo',id:RID(A),tab:'10'};
  else{var key=LAST&&LAST.key||roomKey(mode==='local'?{local:true}:(A.multi()||{}));VIEW={k:'room',id:RID(A),key:key,open:null}}
  render()}

/* ---------- 7. 게임 연결(600ms 폴링) ---------- */
var ADS={};
function reg(id,a){a.id=id;ADS[id]=a}
function RID(A){return String(A.id).replace('_ver2','')}
function cur(){var id=pageId();return ADS[id]||null}
var EP=null;// 끝난 판 하나에 대한 기록·결과 캐시: 끝난 화면에 머무는 동안 매번 다시 기록·계산하지 않음
function tick(){var A=cur();if(!A)return;var on=false;try{on=!!A.ended()}catch(e){}
  if(!on){EDGE.was=false;EDGE.key=null;EP=null;try{window.PBGA&&PBGA.run(A,false)}catch(e){}return}
  var ek;try{ek=A.gid()}catch(e){}ek=String(ek);
  var rc=EP&&EP.k===ek?EP.rec:null;
  if(!rc){var ok=true;try{record(A)}catch(e){ok=false;console.warn('pbgs',e)}
    try{rc=build(A)}catch(e){ok=false}
    if(ok)EP={k:ek,rec:rc}}                       // 실패하면 다음 폴링에서 다시 시도
  try{window.PBGA&&rc&&PBGA.run(A,true,rc)}catch(e){}
  EDGE.was=true;
  try{var an=A.anchor&&A.anchor();if(an&&an.el&&!an.el.querySelector('.pbgs-row')){css();var r=document.createElement('div');r.className='pbgs-row';if(an.style)r.style.cssText=an.style;
    r.innerHTML='<button class="pbgs-btn acc" type="button">📊 승률·전적</button><button class="pbgs-btn" type="button">📤 공유</button>';
    r.children[0].addEventListener('click',function(e){e.stopPropagation();e.preventDefault();showFor(A)});
    r.children[1].addEventListener('click',function(e){e.stopPropagation();e.preventDefault();showFor(A);shareSheet()});
    if(an.before&&an.before.parentNode===an.el)an.el.insertBefore(r,an.before);else an.el.appendChild(r)}}catch(e){}
}
if(window.PBGTick)PBGTick.add(tick);else setInterval(tick,600);

/* ---------- 8. 게임별 어댑터 ---------- */
function hasG(){return typeof G!=='undefined'&&G&&G.players}
function gv(){return hasG()?G:null}
function netOn(){return typeof NET!=='undefined'&&!!NET&&!!NET.role}
function hostName(){try{var p=NET.room&&NET.room.players&&NET.room.players.filter(function(x){return x.host})[0];return p?p.name:''}catch(e){return ''}}
function sheetAnchor(){var el=document.querySelector('#sheet .endbox');if(!el)return null;var b=el.querySelector('.acts')||el.querySelector('.sub')||el.querySelector('p.sh-sub:last-of-type');while(b&&b.parentNode!==el)b=b.parentNode;return {el:el,before:b}}
function T(o){// 템플릿 게임 공통
  var a={ended:function(){return hasG()&&G.phase==='end'},gid:function(){return G.startAt||G.gid},
    seats:function(){return G.players.map(function(P){return {name:P.name,ai:!!P.ai,lv:P.lv}})},
    me:function(){return ME},mode:function(){return netOn()?'multi':'solo'},
    multi:function(){return {code:NET.code,host:hostName()}},anchor:sheetAnchor};
  for(var k in o)a[k]=o[k];return a}
function byKey(f,desc){return function(){var o=G.players.map(function(_,i){return i});o.sort(function(a,b){return desc?f(b)-f(a):f(a)-f(b)});return {order:o,key:f}}}
var num=function(x){return typeof x==='number'?x:(x&&typeof x==='object'?(x.total!=null?x.total:x.t!=null?x.t:x.sum):null)};

reg('avalon',T({result:function(){return {wins:G.players.map(function(P){return isEvil(P.role)===(G.winner==='evil')})}},
  detail:function(i){return RN[G.players[i].role]},team:function(i){return isEvil(G.players[i].role)?'악':'선'},
  opt:function(){var o=G.opts||{},r=[];if(o.perc)r.push('퍼시벌');if(o.mord)r.push('모드레드');if(o.ober)r.push('오베론');return r.length?r.join('·'):''}}));
reg('hanami',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){var r=G.result.sc.rows[i],t=G.players[i].tok;return '큰 승점 '+r.v+' · 벚꽃 '+t.S+' · 제등 '+t.C+' · 주먹밥 '+t.O},opt:function(){return G.opts&&G.opts.sp?'특수 타일':''}}));
reg('clue',T({result:function(){var w=G.result.w;return {wins:G.players.map(function(P,i){return i===w})}},
  detail:function(i){var P=G.players[i];return SUS[P.sus][0]+(P.out?' · 지목 실패':'')},opt:function(){return G.result.w<0?'미제 사건':''}}));
reg('feedkraken',T({result:function(){var w=G.result.win;return {wins:G.players.map(function(P,i){return w.indexOf(i)>=0})}},
  detail:function(i){var P=G.players[i];return FAC[P.fac][0]+(P.f0!==P.fac?' (처음 '+FAC[P.f0][0]+')':'')+(P.out?' · 탈락':'')},team:function(i){return TNM[TEAM(G.players[i].fac)]},opt:function(){return G.opts&&G.opts.long?'긴 항해':''}}));
reg('secrethitler',T({result:function(){var t=G.result.team;return {wins:G.players.map(function(P){return PARTY(P.role)===t})}},
  detail:function(i){return ROLE[G.players[i].role][0]+(G.players[i].dead?' · 처형됨':'')},team:function(i){return PARTY(G.players[i].role)==='L'?'자유당':'파시스트'}}));
reg('bang',T({result:function(){var w=G.winner;return {wins:G.players.map(function(P){return (w==='S'&&'SD'.indexOf(P.role)>=0)||P.role===w})}},
  detail:function(i){return RO[G.players[i].role].n},team:function(i){var r=G.players[i].role;return r==='D'||r==='S'?'보안관 편':RO[r].n}}));
reg('ciao',T({gid:function(){return null},result:function(){var o=G.players.map(function(_,p){return p});o.sort(function(a,b){return (G.winners.indexOf(b)>=0)-(G.winners.indexOf(a)>=0)||score(G,b)-score(G,a)||podiumOf(G,b).length-podiumOf(G,a).length});
  var r=new Array(G.n);o.forEach(function(p,i){r[p]=G.winners.indexOf(p)>=0?1:i+1});return {ranks:r}},detail:function(i){return score(G,i)+'점'},salt:function(){return (G.hist||[]).length}}));
reg('citadels',T({result:function(){return {order:G.rank,key:function(p){return num(G.scores[p])}}},detail:function(i){var s=num(G.scores[i]);return s!=null?s+'점':''}}));
reg('codenames',T({result:function(){return {wins:G.players.map(function(P){return P.team===G.winner})}},team:function(i){return TN[G.players[i].team]+' 팀'},detail:function(i){var P=G.players[i];return TN[P.team]+' 팀'+(P.spy||P.role==='spy'?' 정보원':'')}}));
reg('coup',T({result:function(){return {order:[G.winner].concat((G.outs||[]).slice().reverse()).filter(function(p){return p!=null})}}}));
reg('coyote',T({result:function(){return {order:[G.winner].concat((G.outs||[]).slice().reverse()).filter(function(p){return p!=null})}}}));
reg('davinci',T({gid:function(){return null},result:function(){return {order:[G.winner].concat(G.outOrder.slice().reverse())}},salt:function(){return G.turnNo}}));
reg('flip7',T({result:function(){return {order:G.rank||rankOf(G),key:function(p){return G.players[p].total}}},detail:function(i){return G.players[i].total+'점'},opt:function(){return G.opts&&G.opts.spicy?'매운맛':''}}));
reg('hanabi',T({result:function(){var ok=G.fuse<MAX_FUSE;return {wins:G.players.map(function(){return ok})}},detail:function(){return score(G)+'점'+(G.fuse>=MAX_FUSE?' (폭발)':'')},opt:function(){return G.opts&&G.opts.rain?'무지개':''}}));
reg('incan',T({result:function(){return {order:G.rank||rankOf(G),key:function(p){var P=G.players[p];return P.tent*100+(P.arts?P.arts.length:0)}}},detail:function(i){return G.players[i].tent+'💎'},opt:function(){return G.opts&&G.opts.art?'유물':''}}));
reg('lasvegas',T({result:function(){return {order:G.rank||rankOf(G),key:function(p){return G.players[p].money}}},detail:function(i){return G.players[i].money+'만원'}}));
reg('liars',T({result:function(){return {order:G.rank||rankOf(G)}},opt:function(){return G.opts&&G.opts.wild?'1 와일드':''}}));
reg('mahe',T({result:function(){return {order:G.rank||rankOf(G)}}}));
reg('mind',T({ended:function(){return hasG()&&(G.phase==='win'||G.phase==='over')},result:function(){var ok=G.phase==='win';return {wins:G.players.map(function(){return ok})}},detail:function(){return '레벨 '+(G.phase==='win'?G.level:G.level-1)}}));
reg('nothanks',T({result:function(){return {order:G.rank||rankOf(G),key:function(p){return score(G.players[p])}}},detail:function(i){return score(G.players[i])+'점'}}));
reg('sixnimmt',T({result:function(){return {order:G.rank||rankOf(G),key:function(p){return G.players[p].score}}},detail:function(i){return '🐮 '+G.players[i].score}}));
reg('sushi',T({result:function(){return {order:G.rank||rankOf(G),key:function(p){var P=G.players[p];return P.score*100+(P.pud||0)}}},detail:function(i){return G.players[i].score+'점'}}));
reg('roach',T({result:function(){return {wins:G.players.map(function(_,p){return p!==G.loser})}}}));
reg('rummikub',T({result:function(){return {order:G.rank}}}));
reg('splendor',T({result:function(){return {order:G.rank}}}));
reg('spyfall',T({result:function(){var R=G.result;return {wins:G.players.map(function(_,p){return (p===G.spy)===!!R.spyWin})}},team:function(i){return i===G.spy?'스파이':'시민'},detail:function(i){return i===G.spy?'스파이':'시민'}}));
reg('werewolf',T({result:function(){return {wins:G.result.wins.slice()}},team:function(i){var t=RL[G.players[i].card].t;return t==='w'?'늑대 팀':t==='t'?'무두장이':'마을 팀'},
  detail:function(i){var P=G.players[i];return RL[P.start].n+' → '+RL[P.card].n}}));
reg('lostcities',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.players[i].total+'점'},opt:function(){return G.opts&&G.opts.rounds===1?'1라운드':''}}));
reg('yacht',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i]+'점'}}));
reg('azul',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i]+'점'}}));
reg('kingdomino',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i]+'점'},opt:function(){return G.opts&&G.opts.bonus?'보너스 규칙':''}}));
reg('carcassonne',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i]+'점'},opt:function(){return G.opts&&G.opts.farm===0?'농부 없음':''}}));
reg('hanamikoji',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.s[i].c+'점 · 게이샤 '+G.result.s[i].n+'명'}}));
reg('century',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i]+'점 · 점수 카드 '+G.players[i].pts.length+'장'}}));
reg('haenyeo',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){var P=G.players[i];return G.result.tot[i]+'점 · 카드 '+P.sc.join('·')+' · 쓰레기 '+trashScore(P)+' · 진주 '+pearlScore(P)},opt:function(){return G.opts&&G.opts.turtle?'바다거북의 부탁':''}}));
reg('winners',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return '💰'+G.result.mo[i]+' · 경주별 '+G.hist.map(function(R){return (R.gain[i]>0?'+':'')+R.gain[i]}).join(' / ')}}));
reg('highsociety',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){var R=G.result;return (R.out[i]?'탈락':R.sc[i]+'점')+' · 남은 돈 '+R.mo[i]}}));
reg('thecrew',T({result:function(){var ok=G.result.win;return {wins:G.players.map(function(){return ok})}},detail:function(){return '미션 '+G.opts.mis+(G.result.win?' 성공':' 실패')}}));
reg('marble',T({result:function(){return {order:G.rank.slice(),key:function(p){return G.players[p].out?-1:assetOf(G,p)}}},detail:function(i){var P=G.players[i];return P.out?'파산':'총자산 '+assetOf(G,i)+'만'},opt:function(){return G.opts.laps+'바퀴'}}));
reg('llama',T({result:function(){return {order:G.rank.slice(),key:function(p){return scoreOf(G.players[p])}}},detail:function(i){var P=G.players[i];return scoreOf(P)+'점 · 칩 흰'+P.w+' 검'+P.k}}));
reg('thegame',T({result:function(){var ok=G.result&&G.result.win;return {wins:G.players.map(function(){return ok})}},detail:function(){return G.result.win?'98장 모두 성공':'남은 카드 '+G.result.rem+'장'}}));
reg('dalmuti',T({result:function(){var r=G.rank||rankOf(G);return {order:r.slice(),key:function(p){return G.players[p].pts}}},detail:function(i){return G.players[i].pts+'점'},opt:function(){return G.opts&&G.opts.rounds?G.opts.rounds+'라운드':''}}));
reg('wonders',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i].total+'점 · '+WDEF[G.players[i].w].n}}));
reg('kraken_ver2',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.players[i].role==='E'?'탐험대':'해적'}}));
reg('darkhorse_ver2',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i].total+'점'}}));
reg('celestia_ver2',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.result.sc[i].total+'점'}}));
reg('blokus',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){var v=G.result.sc[i];return (v>0?'+':'')+v+'점'}}));
reg('scout',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.players[i].total+'점'},opt:function(){return G.opts&&G.opts.rounds===1?'1라운드':''}}));
reg('skull',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){var P=G.players[i];return (P.wins?'⭐'.repeat(P.wins):'')+(P.out?' 탈락':' 받침 '+(P.f+P.s))}}));
reg('saboteur',T({result:function(){return {ranks:G.result.rank.slice()}},detail:function(i){return G.players[i].gold+'💰'},opt:function(){return G.opts&&G.opts.rounds===1?'1라운드':''}}));
reg('skullking',T({result:function(){return byKey(function(p){return G.players[p].score},true)()},detail:function(i){return G.players[i].score+'점'}}));
/* 예전 단일 파일 게임: 내부 변수를 window.__PBG()로 꺼냄 */
function P(){try{return window.__PBG?window.__PBG():null}catch(e){return null}}
reg('kraken',{ended:function(){var p=P();return !!(p&&p.S&&p.S.phase==='over'&&p.S.winner)},gid:function(){return null},
  seats:function(){return P().S.players.map(function(x){return {name:x.name,ai:x.ctrl==='ai',lv:x.lv}})},me:function(){return P().ME},
  mode:function(){return P().NET?'multi':'solo'},multi:function(){var p=P();return {code:p.NET.code,host:p.S.players[0].name}},
  result:function(){var S=P().S;return {wins:S.players.map(function(x){return x.role===S.winner})}},team:function(i){return P().S.players[i].role==='E'?'탐험대':'해적'},detail:function(i){return P().S.players[i].role==='E'?'탐험대':'해적'},
  salt:function(){var S=P().S;return S.round+':'+S.found+':'+S.reason+':'+S.players.map(function(x){return x.role}).join('')},
  anchor:function(){var el=document.querySelector('.modal.result');return el?{el:el,before:el.querySelector('.btns')}:null}});
reg('darkhorse',{ended:function(){var p=P();return !!(p&&p.S&&p.S.phase==='over'&&document.querySelector('#fend .btns'))},gid:function(){return null},
  seats:function(){return P().S.players.map(function(x){return {name:x.name,ai:x.ctrl==='ai',lv:x.lv}})},me:function(){return P().ME},
  mode:function(){return P().NET?'multi':'solo'},multi:function(){var p=P();return {code:p.NET.code,host:p.S.players[0].name}},
  result:function(){var S=P().S,t=function(id){return DH.scoreOf(S,id).total};var o=S.players.map(function(x){return x.id});o.sort(function(a,b){return t(b)-t(a)});return {order:o,key:t}},
  detail:function(i){var S=P().S;return DH.scoreOf(S,S.players[i].id).total+'점'},salt:function(){var S=P().S;return S.turnNo+':'+JSON.stringify(S.players.map(function(x){return x.token}))},
  anchor:function(){var el=document.querySelector('#fend');return el&&el.querySelector('.btns')?{el:el,before:el.querySelector('.btns')}:null}});
reg('celestia',{ended:function(){return hasG()&&G.phase==='end'&&!!document.querySelector('#ePeek')},gid:function(){return null},
  seats:function(){return G.players.map(function(x){return {name:x.name,ai:!!x.isAI,lv:x.lv}})},me:function(){return G.me},
  mode:function(){return NET.role!=='local'?'multi':(G.players.filter(function(x){return !x.isAI}).length>1?'local':'solo')},multi:function(){return {code:NET.code,host:G.players[0].name}},
  result:function(){var t=function(i){var p=G.players[i];return score(p)-2*p.hand.filter(function(c){return c.t==='help'}).length};var o=G.players.map(function(_,i){return i});o.sort(function(a,b){return t(b)-t(a)});return {order:o,key:t}},
  detail:function(i){var p=G.players[i];return (score(p)-2*p.hand.filter(function(c){return c.t==='help'}).length)+'점'},opt:function(){return G.exp&&(G.exp.length||G.exp===true)?'확장':''},
  salt:function(){return G.players.map(function(p){return p.tr.length}).join(',')},
  anchor:function(){var b=document.querySelector('#ePeek');if(!b)return null;var m=b.closest('.modal');return m?{el:m,before:b.parentNode}:null}});
reg('loveletter',{ended:function(){return hasG()&&G.screen==='gameEnd'&&!!G.champs},gid:function(){return null},
  seats:function(){return G.players.map(function(x){return {name:x.name,ai:!!x.bot,lv:x.bot?x.lv:null}})},
  me:function(){return (typeof O!=='undefined'&&O.me!=null)?O.me:0},
  mode:function(){return MODE==='online'?'multi':'solo'},multi:function(){return {code:(typeof O!=='undefined'?O.code:''),host:G.players[0].name}},
  result:function(){var t=function(i){return G.players[i].tokens};var o=G.players.map(function(_,i){return i});o.sort(function(a,b){return t(b)-t(a)});var r=ranksFrom(o,t,o.length);return {ranks:r,wins:G.players.map(function(_,i){return G.champs.indexOf(i)>=0})}},
  detail:function(i){return '♥ '+G.players[i].tokens},salt:function(){return G.roundNo},
  anchor:function(){if(UI&&UI.peekEnd)return null;var b=document.querySelector('[data-a="peekend"]')||document.querySelector('[data-a="home"]');return b?{el:b.parentNode,before:document.querySelector('[data-a="again"]')||b,style:'width:calc(100% - 32px);margin:12px 16px 4px'}:null}});

/* ---------- 9. 로비: 종합 결산 ---------- */
function lobby(){if(pageId()!=='index')return;
  setInterval(function(){var h=window.pbgHub&&window.pbgHub();var box=document.querySelector('#lobby .lob');
    document.querySelectorAll('.pbgs-played').forEach(function(x){if(!h)x.remove()});
    if(!h||!box)return;var key='h:'+h.code+':'+h.host,R=loadRoom(key);
    var cnt={};R.games.forEach(function(g){cnt[g.g]=(cnt[g.g]||0)+1});
    document.querySelectorAll('.game[data-game]').forEach(function(g){var b=g.querySelector('.hl b')||g.querySelector('b');if(!b)return;var s=b.querySelector('.pbgs-played'),c=cnt[g.dataset.game];
      if(c){if(!s){s=document.createElement('span');s.className='pbgs-played';b.appendChild(s)}if(s.textContent!==c+'판')s.textContent=c+'판'}else if(s)s.remove()});
    var ex=box.querySelector('.pbgs-hub');if(!R.games.length){if(ex)ex.remove();return}
    var gn=Object.keys(cnt).length,txt='오늘 '+gn+'게임 · '+R.games.length+'판 진행';
    if(!ex){css();ex=document.createElement('div');ex.className='pbgs-hub';ex.innerHTML='<span></span><button type="button">🏆 종합 결산</button>';
      ex.querySelector('button').addEventListener('click',function(){VIEW={k:'sum',key:key,tab:''};render()});var lh=box.querySelector('.lh');if(lh&&lh.nextSibling)box.insertBefore(ex,lh.nextSibling);else box.appendChild(ex)}
    if(ex.firstChild.textContent!==txt)ex.firstChild.textContent=txt},800)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lobby);else lobby();

window.PBGS={T:T,_cleanup:function(){var n=cleanup();trim();return n},_css:css,_gname:gname,_gico:gico,reg:reg,room:function(key,id){VIEW={k:'room',id:id,key:key,open:null};render()},solo:function(id){VIEW={k:'solo',id:id,tab:'10'};render()},open:function(){var A=cur();if(A)showFor(A)},summary:function(key){VIEW={k:'sum',key:key,tab:''};render()},_overall:overall,_table:tableOf};
})();
