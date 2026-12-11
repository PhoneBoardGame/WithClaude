/* PhoneBoardGame 공통 모듈: px.js
   채팅·음성 채팅(PX)과 게임 내 메뉴(PXM). 게임은 PX.init(어댑터), PXM.open(옵션)으로 연결. CSS는 아직 HTML의 PX-BEGIN 안 style에 있음.
   여러 게임이 같이 쓰는 파일. 고치면 이 파일을 쓰는 HTML의 ?v= 번호를 올릴 것. */
/* ===== PX: 채팅·음성 채팅 (모든 게임 공통, 각자 휴대폰 모드에서만) =====
   게임마다 PX.init(어댑터)로 연결한다.
   어댑터: active()  지금 여러 휴대폰으로 하는 중인가
           me()      내 아이디, isHost() 방장인가, name(id) 이름
           up(b)     참가자 → 방장으로 보내기
           to(id,b)  방장 → 참가자 한 명에게, all(b) 방장 → 모든 참가자에게
           seat(id)  (선택) 게임 화면에서 그 사람 칸(요소)을 돌려줌. {el, sides:['right','left','below','above']}로 놓을 쪽 순서도 정할 수 있음
   말풍선은 그 사람 칸 바깥 옆(기본 순서: 오른쪽 → 왼쪽 → 아래 → 위)에 떠서 이름을 가리지 않는다.
   seat가 없거나 칸이 안 보이면 data-px="아이디"가 붙은 요소(대기실 줄 등)를 쓰고, 그것도 없으면 위쪽 가운데에 쌓인다.
   채팅 내역(📜)은 이번 방에서 오간 채팅을 보여 준다(새로고침해도 이 탭에서는 남음, 방을 나가면 지움). */
const PX=(()=>{
  const MAX=30;
  const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
  let A=null,was=false,built=false;
  const S={stream:null,latched:false,talking:false,pcs:{},pend:{},auds:{},talkers:{},last:0,bubs:{},dragged:0};
  const M={pressed:false,down:0,wasOn:false}; // 마이크 버튼 누름 상태
  let dock,chatB,micB,histB,bar,inp,cnt,pill,stack,tip,hov=null;
  const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.innerHTML=x;return e};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ok=()=>{try{return !!(A&&A.active())}catch(e){return false}};
  const nm=id=>{try{return A.name(id)||'?'}catch(e){return '?'}};

  function build(){
    if(built)return;built=true;
    dock=h('div','px-dock');
    chatB=h('button','px-b','💬');chatB.setAttribute('aria-label','채팅');
    micB=h('button','px-b px-mic','🎤');micB.setAttribute('aria-label','음성 채팅');
    histB=h('button','px-b px-hb','📜<span class="px-dot"></span>');histB.setAttribute('aria-label','채팅 내역');
    dock.append(chatB,histB,micB);css2();loadLog();
    pill=h('div','px-pill');stack=h('div','px-stack');tip=h('div','px-tip');
    bar=h('div','px-bar',`<input class="px-in" maxlength="${MAX}" enterkeyhint="send" autocomplete="off" placeholder="메시지 (최대 ${MAX}자)"><span class="px-cnt">0/${MAX}</span><button class="px-send" aria-label="보내기">➤</button><button class="px-x" aria-label="닫기">✕</button>`);
    inp=bar.querySelector('.px-in');cnt=bar.querySelector('.px-cnt');
    document.body.append(dock,pill,stack,tip,bar);
    chatB.onclick=()=>{if(Date.now()-S.dragged<400)return;openBar()};
    histB.onclick=()=>{if(Date.now()-S.dragged<400)return;openHist()};
    dragEvents();
    inp.oninput=()=>{if(inp.value.length>MAX)inp.value=inp.value.slice(0,MAX);cnt.textContent=inp.value.length+'/'+MAX;cnt.classList.toggle('full',inp.value.length>=MAX)};
    inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();sendChat()}};
    inp.onblur=()=>setTimeout(()=>{if(document.activeElement!==inp)closeBar()},180);
    // 보내기·닫기를 눌러도 키보드가 내려가지 않게
    bar.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>e.preventDefault()));
    bar.querySelector('.px-send').onclick=()=>{sendChat();inp.focus()};
    bar.querySelector('.px-x').onclick=()=>{inp.blur();closeBar()};
    micEvents();
    if(window.visualViewport){visualViewport.addEventListener('resize',place);visualViewport.addEventListener('scroll',place)}
    addEventListener('resize',place);
    // 소리 재생이 막혔으면 아무 데나 눌렀을 때 다시 재생
    document.addEventListener('pointerdown',()=>{for(const k in S.auds){const a=S.auds[k];if(a.paused)a.play().catch(()=>{})}},true);
  }

  /* ---------- 버튼 묶음 끌어서 옮기기 (자리는 게임마다 기억) ---------- */
  const PKEY='px-pos:'+location.pathname;
  function setPos(l,t,save){
    const w=dock.offsetWidth||42,hh=dock.offsetHeight||92;
    l=Math.max(2,Math.min(innerWidth-w-2,l));t=Math.max(46,Math.min(innerHeight-hh-4,t));
    dock.style.left=l+'px';dock.style.top=t+'px';dock.style.right='auto';dock.style.transform='none';
    if(save)try{localStorage.setItem(PKEY,JSON.stringify({x:l/innerWidth,y:t/innerHeight}))}catch(e){}
    pillPos();
  }
  function pillPos(){
    if(!dock.classList.contains('on'))return;
    const r=dock.getBoundingClientRect();pill.style.transform='none';pill.style.top=(r.top+r.height/2-12)+'px';
    if(r.left>innerWidth/2){pill.style.right=(innerWidth-r.left+6)+'px';pill.style.left='auto'}else{pill.style.left=(r.right+6)+'px';pill.style.right='auto'}
  }
  function loadPos(){try{const v=JSON.parse(localStorage.getItem(PKEY)||'null');if(v)setPos(v.x*innerWidth,v.y*innerHeight)}catch(e){}}
  function dragEvents(){
    let d=null;
    dock.addEventListener('pointerdown',e=>{const r=dock.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:r.left,t:r.top,on:false};try{e.target.closest('button').setPointerCapture(e.pointerId)}catch(_){}},true);
    dock.addEventListener('pointermove',e=>{
      if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.on&&Math.hypot(dx,dy)>10){d.on=true;dock.classList.add('drag');
        if(M.pressed){M.cancel=true;if(!M.wasOn&&S.talking)talk(false)}} // 마이크를 끌면 말하기 취소
      if(d.on)setPos(d.l+dx,d.t+dy);
    },true);
    const end=()=>{if(d&&d.on){S.dragged=Date.now();setPos(parseFloat(dock.style.left),parseFloat(dock.style.top),true);dock.classList.remove('drag')}d=null};
    dock.addEventListener('pointerup',end,true);dock.addEventListener('pointercancel',end,true);
    addEventListener('resize',()=>{if(dock.style.left)loadPos()});
  }

  /* ---------- 채팅 입력창: 키보드가 올라와도 게임 화면은 그대로, 입력창만 키보드 위로 ---------- */
  function openBar(){
    if(!ok())return;
    bar.classList.add('on','pre');clearTimeout(bar._pre);bar._pre=setTimeout(()=>{place();bar.classList.remove('pre')},650);
    // 처음엔 화면 위쪽(키보드에 가리지 않는 곳)에 두고 포커스 → 브라우저가 화면을 밀어 올리지 않음
    const vv=window.visualViewport;bar.style.top=((vv?vv.offsetTop:0)+64)+'px';
    inp.focus({preventScroll:true});histFit();
    setTimeout(place,60);setTimeout(place,350);setTimeout(place,700);
  }
  function closeBar(){if(!bar)return;bar.classList.remove('on','pre');if(document.activeElement===inp)inp.blur();histFit()}
  function place(){
    if(!bar||!bar.classList.contains('on'))return;
    if(scrollY||document.documentElement.scrollTop)scrollTo(0,0);
    const vv=window.visualViewport,H=innerHeight,bh=bar.offsetHeight||52;
    if(vv&&vv.height<H*0.86){bar.style.top=Math.max(4,vv.offsetTop+vv.height-bh-6)+'px';bar.classList.remove('pre')} // 키보드 바로 위
    else bar.style.top=(H-bh-12)+'px';
    histFit();
  }
  function sendChat(){
    const t=inp.value.replace(/\s+/g,' ').trim().slice(0,MAX);if(!t)return;
    const now=Date.now();if(now-S.last<600)return;S.last=now;
    inp.value='';inp.oninput();
    send({k:'chat',x:t});
  }

  /* ---------- 말풍선: 그 사람 칸 바깥 옆에 (이름을 가리지 않게) ---------- */
  function seatOf(from){
    const vis=e=>{if(!e||!e.getBoundingClientRect)return null;const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&q.bottom>40&&q.top<innerHeight-40?q:null};
    let r=null,sides=null;
    try{if(A&&A.seat){const x=A.seat(from);if(x){if(x.nodeType===1)r=vis(x);else{r=vis(x.el);sides=x.sides||null}}}}catch(e){}
    if(!r)for(const a of document.querySelectorAll('[data-px="'+CSS.escape(String(from))+'"]')){r=vis(a);if(r)break}
    return r?{r,sides}:null;
  }
  function lowEdge(){ // 말풍선이 내려갈 수 있는 맨 아래(키보드·입력창 위)
    const vv=window.visualViewport;let b=vv?vv.offsetTop+vv.height:innerHeight;
    if(bar&&bar.classList.contains('on')&&!bar.classList.contains('pre')){const q=bar.getBoundingClientRect();if(q.height)b=Math.min(b,q.top)}
    return b-6;
  }
  function fit(el,r,sides){
    const pad=6,gap=8,top0=46,lim=lowEdge();
    const dk=dock&&dock.classList.contains('on')?dock.getBoundingClientRect():null;
    const hit=(x,y,w,hh)=>!!dk&&x<dk.right&&x+w>dk.left&&y<dk.bottom&&y+hh>dk.top;
    const cx=r.left+r.width/2,cy=r.top+r.height/2;
    el.style.maxWidth='';const w0=el.offsetWidth;
    for(const sd of (sides&&sides.length?sides:['right','left','below','above'])){
      el.className='px-bub';el.style.maxWidth='';
      if(sd==='right'||sd==='left'){
        const sp=Math.floor(sd==='right'?innerWidth-r.right-gap-pad:r.left-gap-pad);
        if(sp<Math.min(w0,96))continue;
        el.style.maxWidth=Math.min(190,sp)+'px';
        const w=el.offsetWidth,hh=el.offsetHeight,x=sd==='right'?r.right+gap:r.left-gap-w;
        const y=Math.max(top0,Math.min(lim-hh,cy-hh/2));
        if(y+hh>lim+1||hit(x,y,w,hh))continue;
        el.classList.add(sd==='right'?'lf':'rt');el.style.left=x+'px';el.style.top=y+'px';
        el.style.setProperty('--ty',Math.max(10,Math.min(hh-10,cy-y))+'px');return true;
      }else{
        const w=el.offsetWidth,hh=el.offsetHeight,y=sd==='below'?r.bottom+gap:r.top-gap-hh;
        if(y<top0||y+hh>lim)continue;
        const x=Math.max(pad,Math.min(innerWidth-w-pad,cx-w/2));
        if(hit(x,y,w,hh))continue;
        if(sd==='below')el.classList.add('dn');el.style.left=x+'px';el.style.top=y+'px';
        el.style.setProperty('--tx',Math.max(10,Math.min(w-10,cx-x))+'px');return true;
      }
    }
    return false;
  }
  // 자리 옆에 뜨면 누구 말인지 자리로 알 수 있으니 이름 없이 메시지만, 자리를 못 찾아 위쪽에 모일 때만 이름을 붙임
  function bubble(from,body,ms,key){
    key=key||('c'+from);
    const old=S.bubs[key];if(old){old.el.remove();clearTimeout(old.t)}
    const st=seatOf(from);let el=h('div','px-bub',body);
    if(st){document.body.append(el);if(!fit(el,st.r,st.sides)){el.remove();el=null}}else el=null;
    if(!el){el=h('div','px-bub px-flat','<i>'+esc(nm(from))+'</i>'+body);stack.append(el)}
    const t=setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300);if(S.bubs[key]&&S.bubs[key].el===el)delete S.bubs[key]},ms);
    S.bubs[key]={el,t};
  }

  /* ---------- 채팅 내역 ---------- */
  const LKEY='px-log:'+location.pathname;S.log=[];S.unread=0;
  function loadLog(){try{const v=JSON.parse(sessionStorage.getItem(LKEY)||'null');if(Array.isArray(v))S.log=v.slice(-100)}catch(e){}}
  function saveLog(){try{sessionStorage.setItem(LKEY,JSON.stringify(S.log.slice(-100)))}catch(e){}}
  function clearLog(){S.log=[];S.unread=0;try{sessionStorage.removeItem(LKEY)}catch(e){}if(histB)histB.classList.remove('new')}
  function logChat(from,text){
    let me=false;try{me=from===A.me()}catch(e){}
    S.log.push({t:Date.now(),f:String(from),n:nm(from),x:text,me});if(S.log.length>100)S.log.splice(0,S.log.length-100);saveLog();
    if(hov)drawHist();else if(!me){S.unread++;histB.classList.add('new')}
  }
  const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
  function drawHist(){
    if(!hov)return;const L=hov.querySelector('.px-hl');
    L.innerHTML=S.log.length?S.log.map(m=>`<div class="px-hr${m.me?' me':''}"><span class="px-hn">${m.me?'나':esc(m.n)}<small>${hm(m.t)}</small></span><span class="px-hx">${esc(m.x)}</span></div>`).join(''):'<p class="px-he">아직 채팅이 없어요.</p>';
    L.scrollTop=L.scrollHeight;
  }
  function openHist(){
    if(hov)return;closeBar();
    hov=h('div','px-hov',`<div class="px-hs" role="dialog" aria-modal="true" aria-label="채팅 내역"><div class="px-hh"><b>💬 채팅 내역</b><button class="px-hc" aria-label="닫기">✕</button></div><div class="px-hl"></div><button class="px-hw">메시지 보내기</button></div>`);
    document.body.append(hov);S.unread=0;histB.classList.remove('new');drawHist();
    hov.addEventListener('click',e=>{if(e.target===hov||e.target.closest('.px-hc'))closeHist();else if(e.target.closest('.px-hw'))openBar()});
  }
  function closeHist(){if(hov){hov.remove();hov=null;if(bar&&bar.classList.contains('on'))closeBar()}}
  // 내역을 띄운 채 입력창을 열면: 입력창은 내역 위에, 내역 창은 입력창 바로 위까지 올라가 최근 메시지가 보이게
  function histFit(){
    if(!hov)return;const hs=hov.querySelector('.px-hs'),on=bar&&bar.classList.contains('on');
    hov.classList.toggle('typing',!!on);
    if(on&&!bar.classList.contains('pre')){const top=parseFloat(bar.style.top)||innerHeight;hov.style.paddingBottom=Math.max(0,innerHeight-top+6)+'px';hs.style.maxHeight=Math.max(120,top-16)+'px'}
    else{hov.style.paddingBottom='';hs.style.maxHeight=''}
    const L=hov.querySelector('.px-hl');if(L)L.scrollTop=L.scrollHeight;
  }
  document.addEventListener('keydown',e=>{if(hov&&(e.key==='Escape'||e.key==='Esc')){e.stopPropagation();e.preventDefault();closeHist()}},true);
  function css2(){ // 말풍선 꼬리 방향·채팅 내역 (px.js에서 새로 생긴 모양)
    if(document.getElementById('px-css2'))return;const st=document.createElement('style');st.id='px-css2';st.textContent=
    '.px-bub.lf::after,.px-bub.rt::after{bottom:auto;top:var(--ty,50%);transform:translateY(-50%);border:6px solid transparent}'+
    '.px-bub.lf::after{left:-6px;border-right-color:#fff;border-left:0}.px-bub.rt::after{left:auto;right:-6px;border-left-color:#fff;border-right:0}'+
    '.px-hb{position:relative;font-size:17px}.px-hb .px-dot{position:absolute;top:2px;right:2px;width:10px;height:10px;border-radius:50%;background:#ff4d5e;border:2px solid rgba(20,20,28,.9);display:none}.px-hb.new .px-dot{display:block}'+
    '.px-hov{position:fixed;inset:0;z-index:960;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}'+
    '.px-hs{width:100%;max-width:520px;max-height:70vh;display:flex;flex-direction:column;background:rgba(18,18,26,.97);color:#fff;border:1px solid rgba(255,255,255,.2);border-bottom:0;border-radius:18px 18px 0 0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.5);animation:pxin .18s ease-out}'+
    '.px-hh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:15px}.px-hc{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:15px;cursor:pointer}'+
    '.px-hl{overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:2px 2px 8px;min-height:80px;overscroll-behavior:contain}'+
    '.px-hr{align-self:flex-start;max-width:85%;display:flex;flex-direction:column;gap:2px}.px-hr.me{align-self:flex-end;align-items:flex-end}'+
    '.px-hn{font-size:11.5px;font-weight:800;color:#ffb37a}.px-hr.me .px-hn{color:#ffd23f}.px-hn small{font-weight:600;color:rgba(255,255,255,.5);margin-left:6px;font-size:10.5px}'+
    '.px-hx{background:#fff;color:#1b1b1b;border-radius:12px;padding:6px 10px;font-size:13.5px;font-weight:700;line-height:1.35;word-break:break-all}.px-hr.me .px-hx{background:#ffd23f}'+
    '.px-he{color:rgba(255,255,255,.6);text-align:center;font-size:13px;margin:18px 0}'+
    '.px-hov.typing .px-hw{display:none}.px-hov.typing .px-hs{border-radius:18px;border-bottom:1px solid rgba(255,255,255,.2);padding-bottom:10px}body .px-bar{z-index:970}'+
    '.px-hw{margin-top:6px;height:42px;border-radius:12px;border:0;background:#ffd23f;color:#1b1b1b;font-weight:800;font-size:14px;cursor:pointer}';
    document.head.appendChild(st);
  }

  /* ---------- 보내기·중계 ---------- */
  function send(b){if(!ok())return;if(A.isHost())route(A.me(),b);else A.up(b)}
  function route(from,b){ // 방장만
    if(!b||typeof b!=='object')return;
    b.from=from;
    if(b.k==='chat'){b.x=String(b.x||'').replace(/\s+/g,' ').trim().slice(0,MAX);if(!b.x)return}
    if(b.to!=null){if(b.to===A.me())recv(b);else A.to(b.to,b);return}
    A.all(b);recv(b);
  }
  function recv(b){
    if(!b||!built)return;
    if(b.k==='chat'){bubble(b.from,esc(b.x),3200+b.x.length*120);logChat(b.from,b.x);return}
    if(b.k==='vc')vc(b);
  }

  /* ---------- 음성 채팅 ---------- */
  const say=x=>{tip.textContent=x;tip.classList.add('on');clearTimeout(tip._t);tip._t=setTimeout(()=>tip.classList.remove('on'),2600)};
  function micEvents(){
    micB.addEventListener('contextmenu',e=>e.preventDefault());
    micB.addEventListener('pointerdown',async e=>{
      e.preventDefault();if(!ok())return;
      M.pressed=true;M.down=Date.now();M.wasOn=S.latched;M.cancel=false;
      try{micB.setPointerCapture(e.pointerId)}catch(_){}
      if(!S.stream){const g=await getMic();if(!g){M.pressed=false;return}
        if(!M.pressed){if(!M.cancel){S.latched=true;talk(true);say('🎤 마이크 켜짐 · 다시 누르면 꺼져요')}return}} // 권한 묻는 사이 손을 뗐으면 '켜기'로
      if(!M.wasOn&&M.pressed&&!M.cancel)talk(true);
    });
    const up=()=>{
      if(!M.pressed)return;M.pressed=false;const held=Date.now()-M.down;
      if(!S.stream||M.cancel)return;
      if(!M.wasOn){if(held<350){S.latched=true;say('🎤 마이크 켜짐 · 다시 누르면 꺼져요')}else talk(false)}
      else{S.latched=false;talk(false);say('마이크 꺼짐')}
      paint();
    };
    micB.addEventListener('pointerup',up);micB.addEventListener('pointercancel',up);
  }
  async function getMic(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.RTCPeerConnection){say('이 브라우저는 음성 채팅을 지원하지 않아요');return false}
    try{S.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
    catch(e){say('마이크를 쓸 수 없어요. 브라우저에서 마이크 권한을 허용해 주세요');return false}
    S.stream.getAudioTracks().forEach(t=>t.enabled=false);
    say('짧게 누르면 켜기·끄기, 길게 누르면 누르는 동안만 말해요');
    send({k:'vc',t:'hi'}); // 나 이제 말할 수 있어요 → 다들 연결 요청
    return true;
  }
  function talk(on){
    if(!S.stream)return;S.talking=on;
    S.stream.getAudioTracks().forEach(t=>t.enabled=on);
    send({k:'vc',t:'talk',on});paint();
  }
  function paint(){
    micB.classList.toggle('live',S.talking);micB.classList.toggle('latched',S.latched);
    micB.textContent=S.talking?'🎙️':'🎤';
    micB.classList.toggle('none',!S.stream);
    const ts=Object.keys(S.talkers).filter(k=>S.talkers[k]&&k!==String(A&&A.me()));
    pill.innerHTML=ts.length?'🔊 '+ts.map(k=>esc(nm(k))).join(', '):'';
    pill.classList.toggle('on',ts.length>0);
  }
  function pcClose(key){const p=S.pcs[key];if(p){try{p.close()}catch(e){}delete S.pcs[key]}delete S.pend[key];
    if(key[0]==='i'){const a=S.auds[key.slice(1)];if(a){a.srcObject=null;a.remove();delete S.auds[key.slice(1)]}}}
  function newPc(key,peer,dir){
    pcClose(key);
    const pc=new RTCPeerConnection(ICE);S.pcs[key]=pc;S.pend[key]=[];
    pc.onicecandidate=e=>{if(e.candidate)send({k:'vc',t:'ice',to:peer,d:dir,c:e.candidate})};
    pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'&&key[0]==='i'&&S.pcs[key]===pc)say('🔇 '+nm(peer)+'님과 음성 연결이 안 됐어요. 두 기기를 같은 와이파이에 연결해 보세요');
      if(['failed','closed'].includes(pc.connectionState)&&S.pcs[key]===pc)pcClose(key)};
    return pc;
  }
  async function flush(key){const pc=S.pcs[key],q=S.pend[key]||[];S.pend[key]=[];for(const c of q){try{await pc.addIceCandidate(c)}catch(e){}}}
  async function vc(b){
    const me=A.me(),f=b.from;if(f===me&&b.t!=='talk')return;
    try{
      if(b.t==='talk'){S.talkers[f]=!!b.on;paint();if(b.on&&f!==me)bubble(f,'🔊 말하는 중',60000,'v'+f);else{const o=S.bubs['v'+f];if(o){o.el.remove();clearTimeout(o.t);delete S.bubs['v'+f]}}return}
      if(b.t==='who'){if(S.stream)send({k:'vc',t:'hi',to:f});return}
      if(b.t==='hi'){if(window.RTCPeerConnection)send({k:'vc',t:'req',to:f});return}
      if(b.t==='req'){ // 내가 말하는 쪽: 연결 만들기
        if(!S.stream)return;
        const pc=newPc('o'+f,f,'o');
        S.stream.getAudioTracks().forEach(t=>pc.addTrack(t,S.stream));
        const off=await pc.createOffer();await pc.setLocalDescription(off);
        send({k:'vc',t:'offer',to:f,sdp:pc.localDescription});return}
      if(b.t==='offer'){ // 듣는 쪽
        const pc=newPc('i'+f,f,'a');
        pc.ontrack=e=>{let a=S.auds[f];if(!a){a=h('audio','px-aud');a.autoplay=true;a.setAttribute('playsinline','');document.body.append(a);S.auds[f]=a}
          a.srcObject=e.streams[0]||new MediaStream([e.track]);a.play().catch(()=>say('🔈 화면을 한 번 누르면 상대 목소리가 들려요'))};
        await pc.setRemoteDescription(b.sdp);await flush('i'+f);
        const ans=await pc.createAnswer();await pc.setLocalDescription(ans);
        send({k:'vc',t:'ans',to:f,sdp:pc.localDescription});return}
      if(b.t==='ans'){const pc=S.pcs['o'+f];if(pc){await pc.setRemoteDescription(b.sdp);await flush('o'+f)}return}
      if(b.t==='ice'){const key=(b.d==='o'?'i':'o')+f,pc=S.pcs[key];
        if(pc&&pc.remoteDescription)await pc.addIceCandidate(b.c);else(S.pend[key]=S.pend[key]||[]).push(b.c);return}
    }catch(e){}
  }
  function stopVoice(){
    for(const k in S.pcs)pcClose(k);
    if(S.stream){S.stream.getTracks().forEach(t=>t.stop());S.stream=null}
    S.latched=false;S.talking=false;S.talkers={};if(built)paint();
  }

  document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.stream&&(S.talking||S.latched)){S.latched=false;talk(false)}});
  function tick(){
    const on=ok();
    if(on&&!was){build();dock.classList.add('on');loadPos();pillPos();paint();send({k:'vc',t:'who'})}
    if(!on&&was&&built){dock.classList.remove('on');closeBar();closeHist();stopVoice();stack.innerHTML='';clearLog()}
    was=on;
  }
  return {
    init(ad){A=ad;if(!PX._iv)PX._iv=setInterval(tick,700)},
    route,recv,
    leave(id){pcClose('o'+id);pcClose('i'+id);delete S.talkers[id];if(built)paint()},
    MAX
  };
})();

/* ===== PXM: 게임 내 메뉴 (모든 게임 같은 모양) =====
   PXM.open({
     info:'한 줄 정보', sound:{get:()=>({bgm,sfx,vib}), set:(k,on)=>{}},
     settings:[{label,sub,type:'toggle',get:()=>bool,set:on=>{}} | {label,sub,type:'seg',options:[[값,글자]],get:()=>값,set:v=>{}}],
     rules:()=>{}, room:[{icon,label,sub,danger,fn}], hub:()=>{} }) */
const PXM=(()=>{
  let el=null,opts=null,hist=false,skip=0,ask=null; // ask: 확인을 묻는 중인 항목
  const CPY='이 사이트는 보드게임을 좋아하는 개인이 만든 비상업적 팬 제작물이며, 각 게임의 규칙과 이름 등 모든 권리는 원작자와 출판사에 있습니다.';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function html(){
    const o=opts,sd=o.sound?o.sound.get():null;
    if(ask)return `<div class="pxm-sheet pxm-ask" role="dialog"><h2>${ask.confirm}</h2>${ask.confirmSub?`<p class="pxm-info">${ask.confirmSub}</p>`:''}
      <button class="pxm-item ${ask.danger?'danger':''}" data-pxm="yes" style="justify-content:center">${ask.yes||ask.label}</button><button class="pxm-close" data-pxm="no">취소</button></div>`;
    const chip=(k,ic,l)=>`<button class="pxm-snd ${sd[k]?'on':''}" data-pxm="snd" data-k="${k}"><span>${ic}</span>${l}<b>${sd[k]?'ON':'OFF'}</b></button>`;
    const sets=(o.settings||[]).map((st,i)=>{
      const lab=`<span class="pxm-l">${st.label}${st.sub?`<small>${st.sub}</small>`:''}</span>`;
      if(st.type==='seg'){const v=st.get();return `<div class="pxm-row">${lab}<span class="pxm-seg">${st.options.map(([val,t])=>`<button data-pxm="seg" data-i="${i}" data-v="${esc(val)}" class="${String(v)===String(val)?'on':''}">${t}</button>`).join('')}</span></div>`}
      return `<div class="pxm-row" data-pxm="tog" data-i="${i}">${lab}<span class="pxm-tog ${st.get()?'on':''}"></span></div>`;
    }).join('');
    const room=(o.room||[]).map((r,i)=>`<button class="pxm-item ${r.danger?'danger':''}" data-pxm="room" data-i="${i}"><span>${r.icon||''} ${r.label}${r.sub?`<small>${r.sub}</small>`:''}</span><i>›</i></button>`).join('');
    return `<div class="pxm-sheet" role="dialog" aria-label="메뉴"><button class="pxm-x" data-pxm="close" aria-label="닫기">✕</button><h2>메뉴</h2>
      ${o.info?`<p class="pxm-info">${o.info}</p>`:''}
      ${sd?`<div class="pxm-h">소리</div><div class="pxm-sndrow">${chip('bgm','🎵','배경음악')}${chip('sfx','🔊','효과음')}${chip('vib','📳','진동')}</div>`:''}
      ${sets?`<div class="pxm-h">게임 설정</div>${sets}`:''}
      <div class="pxm-h">게임</div>
      ${o.rules?`<button class="pxm-item" data-pxm="rules"><span>📖 규칙 보기</span><i>›</i></button>`:''}
      ${room}
      ${o.hub?`<button class="pxm-item" data-pxm="hub"><span>🏠 게임 목록으로 나가기${o.hubSub?`<small>${o.hubSub}</small>`:''}</span><i>›</i></button>`:''}
      <button class="pxm-close" data-pxm="close">닫기</button><p class="pxm-cpy">${CPY}</p></div>`;
  }
  function draw(){if(!el)return;const sc=el.querySelector('.pxm-sheet');const t=sc?sc.scrollTop:0;el.innerHTML=html();el.querySelector('.pxm-sheet').scrollTop=t}
  function open(o){
    opts=o;ask=null;
    if(!el){el=document.createElement('div');el.className='pxm-back';document.body.appendChild(el);
      el.addEventListener('click',onClick);
      try{history.pushState({pxm:1},'');hist=true}catch(e){hist=false}}
    draw();
  }
  function close(fromPop){
    if(!el)return;el.remove();el=null;
    if(hist&&!fromPop){hist=false;skip++;window.__pxPop=true;history.back()}hist=false;
  }
  addEventListener('popstate',()=>{
    if(skip){skip--;return}
    if(el){window.__pxPop=true;close(true)}
  });
  function onClick(e){
    if(e.target===el){close();return}
    const b=e.target.closest('[data-pxm]');if(!b)return;
    const a=b.dataset.pxm,o=opts,i=+b.dataset.i;
    if(a==='close'){close();return}
    if(a==='no'){ask=null;draw();return}
    if(a==='yes'){const r=ask;ask=null;close();setTimeout(()=>r.fn(),30);return}
    if(a==='snd'){const k=b.dataset.k,cur=o.sound.get()[k];o.sound.set(k,!cur);draw();return}
    if(a==='tog'){const st=o.settings[i];st.set(!st.get());draw();return}
    if(a==='seg'){const st=o.settings[i];st.set(b.dataset.v);draw();return}
    if(a==='rules'){close();setTimeout(()=>o.rules(),30);return}
    if(a==='room'){const r=o.room[i];if(r.confirm){ask=r;draw();return}close();setTimeout(()=>r.fn(),30);return}
    if(a==='hub'){if(o.hubConfirm){ask={confirm:o.hubConfirm,confirmSub:o.hubSub,yes:'게임 목록으로',fn:o.hub};draw();return}close();setTimeout(()=>o.hub(),30);return}
  }
  return {open,close,isOpen:()=>!!el,redraw:draw};
})();
