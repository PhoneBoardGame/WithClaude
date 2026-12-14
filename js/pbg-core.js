/* PhoneBoardGame 공통 모듈: pbg-core.js
   화면을 벗어나면 소리 멈춤, 긴 이름 흘러가기, 뒤로가기 확인, 혼자 하기 저장 12시간 만료, 규칙 보기 필터. 다른 공통 파일보다 먼저 불러옴.
   여러 게임이 같이 쓰는 파일. 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
/* 공통 반복 타이머: 공통 js들(도전과제 버튼·전적·채팅·뒤로가기 막기)이 각자 돌리던 0.5~0.7초 타이머를 0.5초 하나로 묶음.
   화면이 안 보일 때는 쉬고, 다시 보이면 바로 한 번 돎 */
(function(){var L=[];
  function run(){if(document.hidden)return;for(var i=0;i<L.length;i++){try{L[i]()}catch(e){setTimeout(function(){throw e})}}}
  setInterval(run,500);document.addEventListener('visibilitychange',function(){if(!document.hidden)run()});
  window.PBGTick={add:function(f){if(typeof f==='function')L.push(f)}};
})();
/* 화면을 벗어나면(홈 키, 다른 앱, 탭 전환) 모든 소리 멈춤 → 돌아오면 다시.
   창이 여러 개면 마지막으로 누르거나 앞으로 가져온 창만 소리를 냄(다른 창은 멈춤) */
(function(){
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC||AC.__pxw)return;var all=[];
  var own=true;function W(a){var c=a===undefined?new AC():new AC(a);all.push(c);if(document.hidden||!own){try{c.suspend()}catch(e){}c.__pxWas=true}return c}
  W.prototype=AC.prototype;W.__pxw=true;window.AudioContext=W;if(window.webkitAudioContext)window.webkitAudioContext=W;
  function hide(){all.forEach(function(c){if(c.state==='running'){c.__pxWas=true;c.suspend().catch(function(){})}});
    document.querySelectorAll('audio,video').forEach(function(a){if(!('__pxM' in a)){a.__pxM=a.muted;a.muted=true}})}
  function show(){all.forEach(function(c){if(c.__pxWas){c.__pxWas=false;c.resume().catch(function(){})}});
    document.querySelectorAll('audio,video').forEach(function(a){if('__pxM' in a){a.muted=a.__pxM;delete a.__pxM}})}
  var ID=Math.random().toString(36).slice(2),bc=null;try{bc=new BroadcastChannel('pbg-audio')}catch(e){}
  function upd(){(document.hidden||!own)?hide():show()}
  function claim(){own=true;if(bc)try{bc.postMessage({t:'claim',id:ID})}catch(e){}upd()}
  if(bc)bc.onmessage=function(e){var d=e.data||{};if(d.t==='claim'&&d.id!==ID){own=false;upd()}};
  addEventListener('pointerdown',claim,true);addEventListener('focus',claim);
  document.addEventListener('visibilitychange',function(){document.hidden?hide():claim()});
  addEventListener('pagehide',hide);addEventListener('pageshow',function(){if(!document.hidden)claim()});
  claim();
})();

/* ===== 긴 이름: 칸보다 길어 "…"으로 잘린 글자는 천천히 흘러가며 전체를 보여 줌 (모든 게임 공통) ===== */
(function(){
  let t=null;
  function marquee(el,over){
    const txt=el.textContent;el.__pxmq=txt;
    const dur=(4+over/18).toFixed(1);
    el.innerHTML='<span class="pxmq" style="--d:-'+(over+6)+'px;animation-duration:'+dur+'s"></span>';
    el.firstChild.textContent=txt;el.style.textOverflow='clip';
  }
  function scan(){
    t=null;
    const all=document.body?document.body.getElementsByTagName('*'):[];
    for(let i=0;i<all.length;i++){
      const el=all[i];
      if(el.childElementCount||el.__pxmq===el.textContent||!el.textContent.trim()||el.closest('.pxm-back,.px-bar'))continue;
      if(el.scrollWidth-el.clientWidth<=2)continue;
      const cs=getComputedStyle(el);if(cs.whiteSpace!=='nowrap'||(cs.textOverflow!=='ellipsis'&&cs.overflowX!=='hidden'))continue;
      marquee(el,el.scrollWidth-el.clientWidth);
    }
  }
  const go=()=>{if(!t)t=setTimeout(scan,160)};
  const start=()=>{new MutationObserver(go).observe(document.body,{childList:true,subtree:true,characterData:true});go();addEventListener('resize',go)};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
/* 뒤로가기 확인: 게임 중에 뒤로가기를 누르면 바로 나가지 않고 확인 창을 띄움 */
(()=>{
  if(window.__pbgBack)return;window.__pbgBack=1;
  const web=()=>{try{return typeof BUILD==='undefined'||BUILD==='web'}catch(e){return true}};
  const inGame=()=>{try{if(window.PBG_inGame)return !!window.PBG_inGame()}catch(e){}
    try{if(typeof G!=='undefined')return !!G}catch(e){}
    const g=document.getElementById('game');return !!(g&&!g.classList.contains('hidden'))};
  let armed=false,dlg=null,leaving=false;
  try{const rs=history.replaceState.bind(history);history.replaceState=function(st,t,u){if(history.state&&history.state.pbgGuard&&!(st&&st.pbgGuard))st=Object.assign({},st||{},{pbgGuard:1});return rs(st,t,u)}}catch(e){}
  const arm=()=>{if(armed||leaving||!web())return;if(history.state&&history.state.pxm)return;try{history.pushState({pbgGuard:1},'');armed=true}catch(e){}};
  const hide=()=>{if(dlg){dlg.remove();dlg=null}};
  const leave=()=>{leaving=true;hide();const go=()=>{if(window.pbgToLobby){window.pbgToLobby();return}const t=setTimeout(()=>{location.replace('index.html')},900);addEventListener('pagehide',()=>clearTimeout(t),{once:true});history.back()};if(window.pbgHubGo)window.pbgHubGo(go);else go()};
  const show=()=>{hide();
    dlg=document.createElement('div');dlg.className='pxm-back';dlg.style.zIndex=10000;
    dlg.innerHTML='<div class="pxm-sheet pxm-ask" role="dialog"><h2>로비로 돌아가시겠습니까?</h2><p class="pxm-info">게임을 눌러 방으로 재진입할 수 있습니다.</p><button class="pxm-item" data-bg="yes" style="justify-content:center">로비로</button><button class="pxm-close" data-bg="no">취소</button></div>';
    dlg.addEventListener('click',e=>{const b=e.target.closest('[data-bg]');if(e.target===dlg||(b&&b.dataset.bg==='no')){hide();return}if(b&&b.dataset.bg==='yes')leave()});
    document.body.appendChild(dlg)};
  addEventListener('popstate',()=>{
    if(leaving||window.__pbgLeaving||!armed)return;
    if(history.state&&history.state.pbgGuard)return; // 메뉴 등 위에 쌓인 창이 닫힘
    if(history.state&&history.state.pxm)return;
    armed=false;
    if(dlg){hide();arm();return}            // 확인 창이 떠 있을 때 뒤로가기 = 취소
    if(inGame()){show();arm()}else history.back();
  });
  PBGTick.add(()=>{if(!armed&&inGame())arm()});
})();

/* AI와 한 방(혼자 하기 저장)은 마지막 플레이 후 12시간이 지나면 새로 시작 */
(function(){var TTL=12*36e5,RX=/-solo-v\d+$/,LS;try{LS=window.localStorage}catch(e){return}if(!LS)return;
  var T=function(k){return k+':t'},dead=false;
  function sweep(){var now=Date.now(),gone=0;try{for(var i=LS.length-1;i>=0;i--){var k=LS.key(i);if(!k||!RX.test(k))continue;var t=+LS.getItem(T(k))||0;if(now-t>TTL){LS.removeItem(k);LS.removeItem(T(k));gone++}}}catch(e){}return gone}
  /* 전역 래핑은 한 번만(스크립트가 두 번 실행돼도 이중으로 감싸지 않음) */
  try{var sp=Storage.prototype;if(!sp.setItem.__pbgsTtl){var si=sp.setItem,ri=sp.removeItem;
    sp.setItem=function(k,v){if(dead&&this===LS&&RX.test(k))return;si.call(this,k,v);if(this===LS&&RX.test(k))try{si.call(this,T(k),String(Date.now()))}catch(e){}};
    sp.setItem.__pbgsTtl=1;
    if(!ri.__pbgsTtl){sp.removeItem=function(k){ri.call(this,k);if(this===LS&&RX.test(k))try{ri.call(this,T(k))}catch(e){}};sp.removeItem.__pbgsTtl=1}}}catch(e){}
  sweep();
  /* 화면을 오래 켜 둔 채 돌아온 경우: 저장이 만료됐으면 새로 불러오기 */
  var hid=0;document.addEventListener('visibilitychange',function(){if(document.hidden){hid=Date.now();return}
    if(!hid)return;var had=false;try{for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k&&RX.test(k)&&Date.now()-(+LS.getItem(T(k))||0)>TTL)had=true}}catch(e){}
    if(had&&sweep()&&!/[#&]room=/.test(location.hash))(dead=true,location.reload())});
})();

/* 규칙 보기: 게임 중 위쪽 ? = 이번 판 규칙, ☰ 메뉴·로비의 게임 규칙 = 전체 규칙
   규칙 HTML에서 조건부 부분은 data-rc="n:2-3 o:exp o:!rain o:ed=v2019" 로 표시 */
(function(){
  let FULL=true;
  const gG=()=>{try{return typeof G!=='undefined'&&G&&G.players?G:null}catch(e){return null}};
  document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-pxm="rules"],[data-a="rules"],[data-a="rule"],[data-a="help"],#rulesBtn,.rulesBtn');
    if(!b)return;FULL=!(gG()&&b.closest('.top,.topbar,#top,.hdr,header'))},true);
  function test(c,g){return c.trim().split(/\s+/).every(t=>t.includes('|')?t.split('|').some(u=>test(u,g)):tok(t,g))}
  function tok(t,g){if(t==='full')return false;if(t==='ingame')return true;const i=t.indexOf(':');if(i<0)return true;const k=t.slice(0,i),v=t.slice(i+1);
    if(k==='n'){const n=g.n||g.players.length;if(v.endsWith('+'))return n>=+v.slice(0,-1);if(v.endsWith('-'))return n<=+v.slice(0,-1);const [a,b]=v.split('-');return n>=+a&&n<=+(b==null?a:b)}
    if(k==='o'){const neg=v[0]==='!',x=neg?v.slice(1):v,j=x.indexOf('='),key=j<0?x:x.slice(0,j),val=j<0?null:x.slice(j+1),o=g.opts||{};
      const ov=key.split('.').reduce((a,k2)=>a==null?a:a[k2],o);let r=val!=null?String(ov)===val:!!ov&&ov!=='0';return neg?!r:r}
    return true}
  window.rcTest=c=>{const g=gG();return !g||test(c,g)};
  function fix(sh){if(sh.__rc)return;const g=gG();const els=sh.querySelectorAll('[data-rc]');
    if(FULL||!g){sh.__rc=1;sh.querySelectorAll('[data-rc~="ingame"]').forEach(e=>e.remove());if(g&&els.length){const h=sh.querySelector('h2');if(h&&!sh.querySelector('.rcx'))h.insertAdjacentHTML('afterend','<p class="rcx" style="font-size:11.5px;opacity:.75;margin:-2px 0 8px">전체 규칙입니다 · 이번 판에 맞춘 규칙은 게임 화면 위쪽 ?</p>')}return}
    sh.__rc=1;els.forEach(el=>{if(!el.isConnected||test(el.dataset.rc,g))return;if(/^H[3-4]$/.test(el.tagName)){let n=el.nextSibling;while(n&&!(n.nodeType===1&&/^H[2-4]$/.test(n.tagName))){const x=n.nextSibling;n.remove();n=x}}el.remove()});
    const h=sh.querySelector('h2');if(h&&!sh.querySelector('.rcx'))h.insertAdjacentHTML('afterend',`<p class="rcx" style="font-size:11.5px;opacity:.75;margin:-2px 0 8px">이번 판(${g.n||g.players.length}명${g.opts&&Object.keys(g.opts).length?' · 고른 설정':''})에 맞춘 규칙입니다 · 전체 규칙은 ☰ 메뉴 → 규칙 보기</p>`)}
  function scan(){document.querySelectorAll('.sheet,.modal,.rules,#rulesBox,.ss-rbody').forEach(sh=>{if(/규칙/.test((sh.querySelector('h2,h3')||{}).textContent||'')||sh.querySelector('[data-rc]'))fix(sh)})}
  const mo=new MutationObserver(()=>scan());
  const start=()=>mo.observe(document.body,{childList:true,subtree:true});
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

/* 화면 꺼짐 방지: 방에 있거나 게임 중이면 휴대폰 화면이 꺼지지 않게 함 (방장 화면이 꺼지면 방 전체가 멈추기 때문)
   지원하지 않는 브라우저에서는 아무 일도 하지 않음 */
(function(){
  if(!('wakeLock' in navigator))return;
  var lock=null,busy=false;
  function want(){
    try{if(typeof NET!=='undefined'&&NET)return true}catch(e){}
    try{if(typeof G!=='undefined'&&G&&G.players&&G.phase!=='end'&&G.phase!=='over')return true}catch(e){}
    return false}
  function on(){if(lock||busy||document.hidden)return;busy=true;
    navigator.wakeLock.request('screen').then(function(l){lock=l;l.addEventListener('release',function(){if(lock===l)lock=null})}).catch(function(){}).then(function(){busy=false})}
  function off(){if(!lock)return;var l=lock;lock=null;try{l.release().catch(function(){})}catch(e){}}
  function sync(){want()?on():off()}
  document.addEventListener('visibilitychange',sync);
  addEventListener('pointerdown',sync,{capture:true,passive:true});
  setInterval(sync,3000);
  window.PBGWake={sync:sync,held:function(){return !!lock}};
})();

/* 오류 알림: 휴대폰에서 스크립트 오류가 나면 작은 알림을 띄우고, 내용을 복사해 Claude에게 붙여 넣을 수 있게 함 */
(function(){
  if(window.__pbgErr)return;window.__pbgErr=1;
  var seen={},shown=0,box=null;
  var IGN=/ResizeObserver loop|^Script error\.?$|NotAllowedError|AbortError|play\(\) request was interrupted/i;
  function short(u){return String(u||'').split(/[?#]/)[0].split('/').pop()}
  function stackOf(s){return String(s||'').split('\n').slice(0,6).map(function(l){return l.trim().replace(/https?:\/\/[^\s)]*\/([^\/\s)?#]+)(\?[^\s):]*)?/g,'$1')}).join('\n')}
  function state(){var a=[];
    try{if(typeof NET!=='undefined'&&NET)a.push(NET.role==='host'?'방장':'손님')}catch(e){}
    try{if(typeof G!=='undefined'&&G){a.push('단계 '+G.phase);if(G.n)a.push(G.n+'명')}}catch(e){}
    return a.join(' · ')||'게임 밖'}
  function text(r){var d=new Date();
    return '[보드게임 오류] '+short(location.pathname)+' · '+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()+' '+d.getHours()+':'+('0'+d.getMinutes()).slice(-2)+'\n'+
      r.msg+'\n위치: '+(r.at||'알 수 없음')+'\n상태: '+state()+(r.stack?'\n'+r.stack:'')+'\n기기: '+navigator.userAgent}
  function copy(s,btn){
    function done(){btn.textContent='복사됨'}
    try{navigator.clipboard.writeText(s).then(done,fb)}catch(e){fb()}
    function fb(){try{var t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();done()}catch(e){}}}
  function show(r){
    if(!document.body){document.addEventListener('DOMContentLoaded',function(){show(r)});return}
    if(box)box.remove();
    box=document.createElement('div');box.className='pbg-err';box.setAttribute('role','alert');
    box.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%);z-index:100000;display:flex;align-items:center;gap:6px;padding:6px 8px 6px 12px;border-radius:12px;background:rgba(40,10,10,.94);color:#fff;font:13px/1.3 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);max-width:92vw';
    var bs='border:0;border-radius:8px;padding:6px 9px;font:inherit;cursor:pointer;background:rgba(255,255,255,.16);color:#fff';
    box.innerHTML='<span>⚠️ 오류가 생겼어요</span><button type="button" data-e="c" style="'+bs+'">복사</button><button type="button" data-e="r" style="'+bs+'">새로고침</button><button type="button" data-e="x" aria-label="닫기" style="'+bs+';background:none">✕</button>';
    box.addEventListener('click',function(e){var b=e.target.closest('[data-e]');if(!b)return;e.stopPropagation();
      if(b.dataset.e==='c')copy(text(r),b);else if(b.dataset.e==='r')location.reload();else{box.remove();box=null}},true);
    document.body.appendChild(box)}
  function report(msg,at,stack){
    msg=String(msg||'').replace(/^Uncaught\s+/,'');
    if(!msg||IGN.test(msg))return;
    var key=msg+'|'+at;if(seen[key])return;seen[key]=1;
    var r={msg:msg,at:at,stack:stack};window.PBGLastError=r;
    if(shown>=3)return;shown++;show(r)}
  addEventListener('error',function(e){
    if(!e||e.target&&e.target!==window&&e.target.tagName)return; // 이미지·스크립트 파일 못 받은 경우는 제외
    var at=e.filename?short(e.filename)+':'+e.lineno+':'+e.colno:'';
    if(e.filename&&location.origin!=='null'&&e.filename.indexOf(location.origin)!==0)return; // 외부 라이브러리(연결 도구 등) 안 오류는 제외
    report(e.message||(e.error&&e.error.message),at,stackOf(e.error&&e.error.stack))});
  addEventListener('unhandledrejection',function(e){var x=e&&e.reason;
    if(!x)return;if(x&&x.name&&IGN.test(x.name))return;
    report(x&&x.message?(x.name&&x.name!=='Error'?x.name+': ':'')+x.message:String(x),'',stackOf(x&&x.stack))});
  window.PBGErr={report:report,text:function(){return window.PBGLastError?text(window.PBGLastError):''}};
})();
