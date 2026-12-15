/* PhoneBoardGame 공통 모듈: px.js
   채팅(PX)과 게임 내 메뉴(PXM). 게임은 PX.init(어댑터), PXM.open(옵션)으로 연결. CSS는 아직 HTML의 PX-BEGIN 안 style에 있음.
   여러 게임이 같이 쓰는 파일. 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
/* ===== PX: 문자 채팅 (모든 게임 공통, 각자 휴대폰 모드에서만). 음성 채팅은 2026-12-11에 뺌 =====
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
  let A=null,was=false,built=false;
  const S={last:0,bubs:{},dragged:0};
  let dock,chatB,histB,bar,inp,cnt,stack,hov=null,rttE=null;
  /* 참가자 본인 응답 시간: 채팅 내역 버튼 밑에 작게 (버튼을 옮기면 같이 움직임). 방장은 기준이라 표시 없음 */
  function rttShow(){if(!rttE)return;let r=0;try{if(typeof NET!=='undefined'&&NET&&NET.role==='guest')r=NET.rtt||0}catch(e){}
    const t=r?'📶 '+(r/1000).toFixed(1)+'초':'';if(rttE.textContent!==t){rttE.textContent=t;rttE.style.display=t?'block':'none'}}
  const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.innerHTML=x;return e};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ok=()=>{try{return !!(A&&A.active())}catch(e){return false}};
  const nm=id=>{try{return A.name(id)||'?'}catch(e){return '?'}};

  function build(){
    if(built)return;built=true;
    dock=h('div','px-dock');
    chatB=h('button','px-b','💬');chatB.setAttribute('aria-label','채팅');
    histB=h('button','px-b px-hb','📜<span class="px-dot"></span>');histB.setAttribute('aria-label','채팅 내역');
    rttE=h('div','px-rtt','');rttE.setAttribute('aria-label','내 응답 시간');
    dock.append(chatB,histB,rttE);css2();loadLog();
    setInterval(rttShow,1000);
    stack=h('div','px-stack');
    bar=h('div','px-bar',`<input class="px-in" maxlength="${MAX}" enterkeyhint="send" autocomplete="off" placeholder="메시지 (최대 ${MAX}자)"><span class="px-cnt">0/${MAX}</span><button class="px-send" aria-label="보내기">➤</button><button class="px-x" aria-label="닫기">✕</button>`);
    inp=bar.querySelector('.px-in');cnt=bar.querySelector('.px-cnt');
    document.body.append(dock,stack,bar);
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
    if(window.visualViewport){visualViewport.addEventListener('resize',place);visualViewport.addEventListener('scroll',place)}
    addEventListener('resize',place);
  }

  /* ---------- 버튼 묶음 끌어서 옮기기 (자리는 게임마다 기억) ---------- */
  const PKEY='px-pos:'+location.pathname;
  function setPos(l,t,save){
    const w=dock.offsetWidth||42,hh=dock.offsetHeight||92;
    l=Math.max(2,Math.min(innerWidth-w-2,l));t=Math.max(46,Math.min(innerHeight-hh-4,t));
    dock.style.left=l+'px';dock.style.top=t+'px';dock.style.right='auto';dock.style.transform='none';
    if(save)try{localStorage.setItem(PKEY,JSON.stringify({x:l/innerWidth,y:t/innerHeight}))}catch(e){}
  }
  function loadPos(){try{const v=JSON.parse(localStorage.getItem(PKEY)||'null');if(v)setPos(v.x*innerWidth,v.y*innerHeight)}catch(e){}}
  function dragEvents(){
    let d=null;
    dock.addEventListener('pointerdown',e=>{const r=dock.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:r.left,t:r.top,on:false};try{e.target.closest('button').setPointerCapture(e.pointerId)}catch(_){}},true);
    dock.addEventListener('pointermove',e=>{
      if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.on&&Math.hypot(dx,dy)>10){d.on=true;dock.classList.add('drag')}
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
    S.bubs[key]={el,t,from,flat:el.classList.contains('px-flat')};
  }
  /* 대기실처럼 화면이 스크롤되면: 말풍선이 말한 사람 줄에 붙어 같이 움직이고, 그 줄이 화면 밖이면 잠깐 숨김 */
  let rq=0;
  function refit(){rq=0;for(const k in S.bubs){const b=S.bubs[k];if(!b||b.flat||!b.el.isConnected||b.el.classList.contains('out'))continue;
    const st=seatOf(b.from),cls=b.el.className;
    if(st&&fit(b.el,st.r,st.sides)){b.el.style.visibility='';if(/\bout\b/.test(cls))b.el.classList.add('out')}else b.el.style.visibility='hidden'}}
  document.addEventListener('scroll',()=>{if(!rq)rq=requestAnimationFrame(refit)},true);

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
    '.px-rtt{display:none;margin:-4px -6px 0;padding:2px 0;border-radius:8px;background:rgba(20,20,28,.62);color:#fff;font-size:10px;font-weight:800;text-align:center;white-space:nowrap;pointer-events:none;letter-spacing:-.3px}'+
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
  /* 공개 채팅은 참가자가 모두에게 직접 보냄(방장을 거치지 않아 방장이 느려도 바로 뜸). 방장에게도 한 부 보내고, 같은 번호(id)는 한 번만 띄움 */
  const seen=[];
  function send(b){if(!ok())return;b.id=Math.random().toString(36).slice(2,10);
    if(A.isHost()){route(A.me(),b);return}
    if(b.to==null&&b.k==='chat'&&A.all){b.from=A.me();b.x=String(b.x||'').replace(/\s+/g,' ').trim().slice(0,MAX);if(!b.x)return;b.dx=1;A.all(b);A.up(b);recv(b);return}
    A.up(b)}
  function route(from,b){ // 방장만
    if(!b||typeof b!=='object')return;
    if(b.k!=='chat')return; // 문자 채팅만 (예전 화면이 보내는 음성 신호는 버림)
    b.from=from;
    if(b.dx){recv(b);return} // 참가자가 모두에게 직접 보낸 채팅: 방장은 띄우기만
    if(b.k==='chat'){b.x=String(b.x||'').replace(/\s+/g,' ').trim().slice(0,MAX);if(!b.x)return}
    if(b.to!=null){if(b.to===A.me())recv(b);else A.to(b.to,b);return}
    A.all(b);recv(b);
  }
  function recv(b){
    if(!b||!built)return;
    if(b.id){if(seen.indexOf(b.id)>=0)return;seen.push(b.id);if(seen.length>200)seen.splice(0,100)}
    if(b.k==='chat'){bubble(b.from,esc(b.x),3200+b.x.length*120);logChat(b.from,b.x);return}
  }

  function tick(){
    const on=ok();
    if(on&&!was){build();dock.classList.add('on');loadPos()}
    if(!on&&was&&built){dock.classList.remove('on');closeBar();closeHist();stack.innerHTML='';clearLog()}
    was=on;
  }
  return {
    init(ad){A=ad;if(!PX._iv){if(window.PBGTick){PBGTick.add(tick);PX._iv=1}else PX._iv=setInterval(tick,700)}},
    route,recv,
    leave(id){}, // 예전 음성 연결 정리용, 이제 할 일 없음 (게임 쪽 호출은 그대로 둬도 됨)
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
