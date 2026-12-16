/* 각자 휴대폰 방(MQTT) 공통 도구 (PhoneBoardGame 공통)
   - 40개 게임에 똑같이 들어 있던 방 코드 부분을 모은 것. 게임마다 다른 부분은 각 게임 파일에 그대로 있음.
   - window에 붙여서, 게임이 같은 이름을 따로 가지고 있으면 게임 쪽이 쓰임.
   - 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것.
   - 연결 도구(mqtt.js 5.17.0)는 방을 만들거나 들어갈 때만 불러옴. */
(function(){
  var cs=document.currentScript,base=cs&&cs.src?cs.src.replace(/[^\/]*$/,''):'js/';
  var SRC=[base+'vendor/mqtt.min.js?v=5.17.0','https://cdn.jsdelivr.net/npm/mqtt@5.17.0/dist/mqtt.min.js','https://unpkg.com/mqtt@5.17.0/dist/mqtt.min.js'];
  var P=null;
  function has(){return !!(window.mqtt&&window.mqtt.connect)}
  function one(u){return new Promise(function(res){var s=document.createElement('script'),done=false;
    var t=setTimeout(function(){fin()},12000);
    function fin(){if(done)return;done=true;clearTimeout(t);res(has())}
    s.src=u;s.async=true;s.onload=fin;s.onerror=function(){s.remove();fin()};document.head.appendChild(s)})}
  /* 연결 도구가 준비되면 true. 처음 부를 때 불러오고, 실패하면 다음에 다시 시도 */
  window.libReady=function(){if(has())return Promise.resolve(true);if(P)return P;
    P=SRC.reduce(function(p,u){return p.then(function(ok){return ok||one(u)})},Promise.resolve(false)).then(function(ok){if(!ok)P=null;return ok});
    return P};
  window.PBGNet={lib:window.libReady};

/* 게임 목록(로비)으로 가기: 방장이면 참가자들에게 알려서 함께 로비로 돌아가게 한 뒤 이동 */
window.pbgHubGo=function(nav){var h=false;try{if(typeof NET!=='undefined'&&NET&&NET.role==='host'&&NET.code){mpub('all',{t:'closed',hub:1});lsSet('ct-host-'+NET.code,null);h=true}}catch(e){}
  if(h)setTimeout(nav,350);else nav()};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.hubback');if(!a)return;
  try{if(typeof NET!=='undefined'&&NET&&NET.role==='host'){e.preventDefault();window.pbgHubGo(function(){var h=a.getAttribute('href')||'index.html';if(/^(\.\/)?(index\.html)?$/.test(h)&&window.pbgToLobby)window.pbgToLobby();else location.href=h})}}catch(x){}},true);
/* 내 자리 이름: AI 연습에서는 '나', 각자 휴대폰 방에서는 내가 정한 닉네임 */
window.meNm=function(){try{
  if(typeof NET==='undefined'||!NET)return '나';
  var V=(typeof UI!=='undefined'&&UI&&UI.view)||(typeof G!=='undefined'?G:null),P=V&&V.players&&V.players[typeof ME!=='undefined'?ME:-1];
  var n=P&&P.name!=null?String(P.name).replace(/[<>&"']/g,'').trim():'';return n||'나'}catch(e){return '나'}};
})();

window.BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
window.rid=n=>{const a='abcdefghijkmnpqrstuvwxyz23456789';let s='';for(let i=0;i<(n||10);i++)s+=a[Math.floor(Math.random()*a.length)];return s};
window.code4=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s};
window.pageURL=()=>location.href.split('#')[0].split('?')[0];
window.lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
window.lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

window.dec=p=>{try{return JSON.parse(typeof p==='string'?p:new TextDecoder().decode(p))}catch(e){return null}};
window.mpub=function mpub(topic,obj){if(!NET||!NET.mq)return;try{NET.mq.publish(NETP+NET.code+'/'+topic,JSON.stringify(obj),{qos:1})}catch(e){}};
window.roomPub=()=>({code:NET.code,players:NET.room.players.map(p=>({pid:p.pid,name:p.name,ai:!!p.ai,lv:p.lv,host:!!p.host,on:p.ai||p.host?true:p.on!==false})),opts:NET.room.opts,phase:G?'game':'room'});
window.seatOf=function seatOf(pid){return G?G.players.findIndex(p=>p.pid===pid):-1};
/* beat=4초마다 확인용으로 부를 때: 참가자에게 보낸 판이 그대로면 작은 신호만 보냄(12초마다 한 번은 전체). 보내는 양을 줄여 중계 서버가 밀리지 않게 */
window.netBroadcast=function netBroadcast(beat){
  if(!NET||NET.role!=='host')return;
  const ts=Date.now(),room=roomPub();NET.lastK=NET.lastK||{};NET.beatN=(NET.beatN||0)+1;
  const full=!beat||NET.beatN%3===0;
  NET.room.players.forEach(p=>{if(p.ai||p.host)return;
    const seat=seatOf(p.pid);
    const m=G&&seat>=0?{t:'state',v:viewFor(seat),seat,room}:{t:'room',room,watch:!!G};
    const k=JSON.stringify(m);
    if(!full&&NET.lastK[p.pid]===k){mpub('to/'+p.pid,{t:'beat',ts});return}
    NET.lastK[p.pid]=k;m.ts=ts;mpub('to/'+p.pid,m);
  });
  if(full&&window.NETTK)netBackup();
};
window.netErr=function netErr(seat,msg){const P=G&&G.players[seat];if(P&&P.pid)mpub('to/'+P.pid,{t:'err',m:msg})};
window.netSend=function netSend(o){o.pid=NET.pid;
  if(o.t==='act'&&!o.aid){o.aid=rid(6);NET.pend=NET.pend||{};NET.pend[o.aid]={o:o,n:0,at:Date.now()}}// 행동은 방장이 '받았음'을 보낼 때까지 다시 보냄
  mpub('in',o)};
/* ---------- 멀티 안정성 (모든 게임 공통) ----------
   1) 행동 재전송: 참가자 행동마다 번호(aid). 방장은 받으면 ack, 같은 번호는 한 번만 처리. 참가자는 ack가 올 때까지 1.5초마다 다시 보냄(최대 5번).
      방장 쪽이 ack를 아는 버전일 때만(한 번이라도 ack를 받은 뒤) 다시 보냄 → 예전 버전 방장과 섞여도 두 번 처리되지 않음.
   2) 판 순번: 판(state/room)은 보낸 시각(ts) 순서로만 적용. 늦게 도착한 예전 판은 버림.
   3) 화면 복귀: 방장이 돌아오면 바로 판 전체를 다시 보내고, 참가자가 돌아오면 최신 판을 요청. 방장 신호가 끊기면 참가자 화면에 '방장 연결 대기 중'. */
/* ---------- 방장 이어받기 (게임이 window.NETTK={hostKey,pidKey,open,join}을 주면 켜짐) ----------
   방장은 판 전체를 암호로 잠가 '다음 방장'(첫 번째 사람 참가자)에게 맡기고, 여는 열쇠는 다른 사람 참가자들에게 맡김(사람이 둘뿐이면 다음 방장이 둘 다 가짐).
   다음 방장은 방장 신호가 20초 넘게 없으면 모두에게 열쇠를 부탁(방장이 살아 있으면 방장이 바로 판을 다시 보냄)하고, 4초 뒤에도 없으면 판을 열어 방장이 됨.
   원래 방장 자리는 AI가 대신 두고, 원래 방장이 돌아오면 참가자로 다시 들어와 자기 자리를 되찾음. */
var TK={};
function b64e(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function b64d(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function tkKey(raw){return crypto.subtle.importKey('raw',b64d(raw),'AES-GCM',false,['encrypt','decrypt'])}
window.netBackup=function netBackup(){try{
  if(!window.NETTK||!NET||NET.role!=='host'||typeof G==='undefined'||!G||!window.crypto||!crypto.subtle)return;
  if(!NET.bkRaw)NET.bkRaw=b64e(crypto.getRandomValues(new Uint8Array(32)));
  var hum=NET.room.players.filter(function(p){return !p.ai&&!p.host&&p.on!==false});if(!hum.length)return;
  var succ=hum[0],hold=hum.length>1?hum.slice(1):[succ],raw=NET.bkRaw,body=JSON.stringify({G:G,room:NET.room,from:NET.pid});
  var iv=crypto.getRandomValues(new Uint8Array(12));
  tkKey(raw).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(body))}).then(function(ct){
    if(!NET||NET.role!=='host')return;
    mpub('to/'+succ.pid,{t:'bk',d:b64e(new Uint8Array(ct)),iv:b64e(iv),ts:Date.now()});
    hold.forEach(function(p){mpub('to/'+p.pid,{t:'bkk',k:raw})})}).catch(function(){})}catch(e){}};
function tkTake(){if(TK.busy||!NET||!NET.bk||!NET.bkk)return;TK.busy=1;var bk=NET.bk;
  tkKey(NET.bkk).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(bk.iv)},k,b64d(bk.d))}).then(function(pt){
    var o=JSON.parse(new TextDecoder().decode(pt)),code=NET.code,name=NET.name,me=NET.pid,room=o.room,g=o.G;
    if(!NET||NET.role!=='guest'||Date.now()-(NET.got||0)<15000){TK.busy=0;return}
    room.players.forEach(function(p){if(p.host){p.host=false;p.on=false;p.seen=0;p.wasHost=1}});
    var mine=room.players.find(function(p){return p.pid===me});if(!mine){TK.busy=0;return}
    room.players=[mine].concat(room.players.filter(function(p){return p!==mine}));mine.host=true;mine.on=true;
    (g.players||[]).forEach(function(P){var r=room.players.find(function(p){return p.pid===P.pid});if(r&&r.wasHost&&!P.ai){P.ai=true;P.tk=1;if(P.lv==null)P.lv=1}});
    try{clearInterval(NET.timer)}catch(e){}var mq=NET.mq;try{mq&&mq.end(true)}catch(e){}
    lsSet(NETTK.hostKey+code,{room:room,G:g,pid:me,t:Date.now(),f:typeof NETP!=='undefined'?NETP:''});
    NET=null;G=null;
    try{if(typeof toast==='function')toast('방장 연결이 끊겨 내가 방장을 이어받았어요')}catch(e){}
    NETTK.open(code,name,{pid:me,room:room,G:g});if(NET)NET.took=1;TK.busy=0}).catch(function(){TK.busy=0})}
function tkDemote(newPid){var code=NET.code,name=NET.name,pid=NET.pid;
  lsSet(NETTK.hostKey+code,null);lsSet(NETTK.pidKey+code,pid);
  try{clearInterval(NET.timer)}catch(e){}var mq=NET.mq;try{mq&&mq.end(true)}catch(e){}
  NET=null;G=null;try{if(typeof toast==='function')toast('다른 참가자가 방장을 이어받았어요. 참가자로 다시 들어가요')}catch(e){}
  NETTK.join(code,name)}
/* ---------- 한 판 더: 사람 모두가 눌러야 다음 판 (다음 라운드처럼, 1명 빼고 모두 누르면 5초 뒤 자동) ----------
   누른 사람은 모두에게 직접 알리고(방장에게도 한 부), 방장이 모두 모였을 때 다음 판을 시작. 게임 결과 창의 '한 판 더'와 참가자 안내 문구를 자동으로 바꿔 씀. */
var AG={k:null,s:[],at:0};
function agKey(){try{return String(G&&(G.gid||G.startAt)||'')}catch(e){return ''}}
function agSync(){var k=agKey();if(AG.k!==k){AG={k:k,s:[],at:0}}}
function agHum(){return ((NET&&NET.room&&NET.room.players)||[]).filter(function(p){return !p.ai&&p.on!==false}).map(function(p){return p.pid})}
function agAdd(pid){agSync();if(AG.s.indexOf(pid)<0)AG.s.push(pid);var H=agHum(),left=H.filter(function(x){return AG.s.indexOf(x)<0});
  if(H.length>=2&&left.length===1&&!AG.at)AG.at=Date.now()+5000;agPaint()}
function agInfo(){agSync();var H=agHum();return {n:H.filter(function(x){return AG.s.indexOf(x)>=0}).length,t:H.length,me:NET&&AG.s.indexOf(NET.pid)>=0,at:AG.at}}
function agLabel(){var x=agInfo(),s=x.at?Math.max(0,Math.ceil((x.at-Date.now())/1000)):0;if(x.t<=1)return '한 판 더';
  if(x.me)return x.at?'⏳ '+s+'초 뒤 시작 '+x.n+'/'+x.t:'⏳ 기다리는 중 '+x.n+'/'+x.t;
  return '한 판 더 <small style="opacity:.8">'+(x.at?s+'초':x.n+'/'+x.t)+'</small>'}
function agPaint(){var sh=document.getElementById('sheet');if(!sh||typeof NET==='undefined'||!NET||typeof G==='undefined'||!G)return;
  sh.querySelectorAll('[data-a="restart"]').forEach(function(b){b.setAttribute('data-a','again');b.setAttribute('data-ag','1')});
  sh.querySelectorAll('p.sh-sub').forEach(function(p){if(/방장이 다(음 판을|시) 시작하면/.test(p.textContent)){var d=document.createElement('div');d.className='acts';
    d.innerHTML='<button class="sec" data-a="sheetx">판 보기</button><button class="pri" data-a="again" data-ag="1"></button>';p.replaceWith(d);
    sh.querySelectorAll('button.sub[data-a="sheetx"]').forEach(function(x){x.remove()})}});
  var x=agInfo(),l=agLabel();sh.querySelectorAll('[data-ag]').forEach(function(b){if(b.innerHTML!==l)b.innerHTML=l;b.disabled=!!x.me})}
function agPress(){if(!NET)return;agSync();mpub('all',{t:'ag',pid:NET.pid,k:AG.k});if(NET.role==='guest')netSend({t:'ag',k:AG.k});agAdd(NET.pid);agCheck()}
function agCheck(){if(!NET||NET.role!=='host'||typeof G==='undefined'||!G)return;var H=agHum(),left=H.filter(function(x){return AG.s.indexOf(x)<0});
  if(!H.length||!(left.length===0||(AG.at&&Date.now()>=AG.at)))return;AG={k:'started',s:[],at:0};var b=document.createElement('button');b.setAttribute('data-a','restart');b.style.display='none';document.body.appendChild(b);b.click();b.remove()}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-a="again"]');if(!b)return;e.stopPropagation();e.preventDefault();if(!b.disabled)agPress()},true);
setInterval(function(){try{if(typeof NET!=='undefined'&&NET){agPaint();agCheck()}}catch(e){}},300);
window.netHostPre=function netHostPre(d){
  if(d.t==='ag'){agAdd(d.pid);agCheck();return false}
  if(window.NETTK){
    if(d.t==='newhost'){if(d.pid!==NET.pid)tkDemote(d.pid);return false}
    if(d.t==='tk?'){NET.lastK={};setTimeout(function(){try{netBroadcast()}catch(e){}},0);return false}// 방장이 살아 있음 → 판을 다시 보내 이어받기를 멈춤
    if(typeof G!=='undefined'&&G&&(d.t==='hello'||d.t==='ping'||d.t==='sync')){var P=G.players.find(function(x){return x.pid===d.pid});if(P&&P.tk){P.ai=false;delete P.tk;setTimeout(function(){try{netBroadcast()}catch(e){}},0)}}// 원래 방장이 돌아오면 자리 되찾기
  }
  if(d.t==='sync'){if(NET.lastK)NET.lastK[d.pid]=null;setTimeout(function(){try{netBroadcast()}catch(e){}},0);return true}
  if(d.t==='act'&&d.aid){NET.aids=NET.aids||{};var L=NET.aids[d.pid]||(NET.aids[d.pid]=[]);
    mpub('to/'+d.pid,{t:'ack',aid:d.aid});
    if(L.indexOf(d.aid)>=0)return false;L.push(d.aid);if(L.length>60)L.splice(0,L.length-60)}
  return true};
window.netGuestPre=function netGuestPre(d){
  if(d.t==='ag'){if(d.pid)agAdd(d.pid);return false}
  if(d.t==='bk'){NET.bk=d;return false}
  if(d.t==='bkk'){NET.bkk=d.k;return false}
  if(d.t==='tk?'){if(d.pid!==NET.pid&&NET.bkk&&Date.now()-(NET.got||0)>8000)mpub('to/'+d.pid,{t:'tkk',k:NET.bkk});return false}
  if(d.t==='tkk'){NET.bkk=d.k;return false}
  if(d.t==='newhost'){NET.got=Date.now();NET.bk=null;NET.bkk=null;return false}
  if(d.t==='ack'){NET.ackOK=1;if(NET.pend)delete NET.pend[d.aid];NET.got=Date.now();return false}
  if((d.t==='state'||d.t==='room')&&d.ts){var L=NET.lastTs||0;if(d.ts<L&&L-d.ts<30000)return false;NET.lastTs=Math.max(L,d.ts)}
  return true};
(function(){
  var ban=null,warnUntil=0;
  function show(t){if(!t){if(ban){ban.remove();ban=null}return}
    if(!ban){ban=document.createElement('div');ban.id='pbg-netban';ban.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 6px);transform:translateX(-50%);z-index:9999;padding:6px 14px;border-radius:999px;background:rgba(20,20,24,.88);color:#ffd27a;font:800 12.5px/1.3 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.4);pointer-events:none;white-space:nowrap';document.body.appendChild(ban)}
    if(ban.textContent!==t)ban.textContent=t}
  setInterval(function(){
    if(typeof NET==='undefined'||!NET){show('');return}
    var now=Date.now();
    if(NET.role==='guest'&&NET.pend){for(var k in NET.pend){var P=NET.pend[k];if(now-P.at<1500)continue;
      if(!NET.ackOK||P.n>=5){delete NET.pend[k];if(NET.ackOK)warnUntil=now+3500;continue}
      P.n++;P.at=now;mpub('in',P.o)}}
    if(window.NETTK&&NET.mq&&NET.mq.connected){
      if(NET.role==='host'){if(NET.subAll!==NET.mq){NET.subAll=NET.mq;try{NET.mq.subscribe(NETP+NET.code+'/all')}catch(e){}}
        if(NET.took&&now-(NET.tookAt||0)>4000){NET.tookAt=now;mpub('all',{t:'newhost',pid:NET.pid})}}
      else if(typeof G!=='undefined'&&G&&NET.bk&&NET.got&&now-NET.got>20000){
        if(!NET.tkAsk||now-NET.tkAsk>8000){NET.tkAsk=now;mpub('all',{t:'tk?',pid:NET.pid})}
        else if(NET.bkk&&now-NET.tkAsk>4000)tkTake()}
      else NET.tkAsk=0}
    var t='';
    if(NET.mq&&NET.mq.connected===false)t='📶 연결이 끊겨 다시 연결하는 중…';
    else if(NET.role==='guest'&&typeof G!=='undefined'&&G&&NET.got&&now-NET.got>9000)t='⏸ 방장 연결 대기 중…';
    else if(now<warnUntil)t='⚠️ 연결이 불안정해요. 반영되지 않았으면 다시 눌러 주세요';
    show(t)},1000);
  function back(){if(document.hidden||typeof NET==='undefined'||!NET)return;
    try{if(NET.mq&&NET.mq.connected===false&&NET.mq.reconnect)NET.mq.reconnect()}catch(e){}
    try{if(NET.role==='host'){NET.lastK={};netBroadcast()}else if(NET.mq)netSend({t:'sync',name:NET.name})}catch(e){}}
  document.addEventListener('visibilitychange',back);window.addEventListener('pageshow',back);window.addEventListener('online',back);
})();
window.setHash=function setHash(){try{history.replaceState(null,'',location.pathname+'#room-'+NET.code)}catch(e){}};
window.qrSvg=function qrSvg(text){
  try{const q=new QRLib.QRCode(-1,QRLib.ECL.M);q.addData(text);q.make();const n=q.getModuleCount(),m=2;let p='';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+='M'+(c+m)+' '+(r+m)+'h1v1h-1z';
    return '<svg viewBox="0 0 '+(n+m*2)+' '+(n+m*2)+'" shape-rendering="crispEdges" style="width:180px;height:180px;display:block;margin:0 auto;border-radius:12px"><rect width="100%" height="100%" fill="#fff"/><path d="'+p+'" fill="#0b1d2b"/></svg>'}catch(e){return ''}
};
window.netInput=function netInput(e){
  const i=e.target.dataset.rai;if(i==null||NET.role!=='host')return false;
  const p=NET.room.players[+i];if(p&&p.ai){p.name=e.target.value.trim().slice(0,8)||'AI';netSave();clearTimeout(NET.nameT);NET.nameT=setTimeout(netBroadcast,400)}
  return true;
};
window.setupMultiCard=function setupMultiCard(){
  if(BUILD!=='web')return `<div class="card"><h3>각자 휴대폰으로 함께하기</h3><p style="color:var(--mute);font-size:13px;margin:0 0 10px;line-height:1.5">친구들과 각자 휴대폰으로 하려면 게임 사이트에서 방을 만들어요.</p><a class="sub" style="text-align:center;text-decoration:none;color:inherit" href="${MULTI_URL}" target="_blank" rel="noopener">🌐 게임 사이트에서 열기</a></div>`;
  return `<div class="card"><h3>각자 휴대폰으로 함께하기</h3>
    <div class="acts" style="margin:0"><button class="pri" data-a="mkroom">방 만들기</button><button class="sec" data-a="joinask">코드로 입장</button></div>
    <div id="joinbox" style="display:none;margin-top:10px" class="prow"><input id="jcode" maxlength="4" placeholder="방 코드 4글자" style="text-transform:uppercase;letter-spacing:3px;text-align:center"><button class="xbtn" style="width:auto;padding:0 14px" data-a="joincode">입장</button></div></div>`;
};
