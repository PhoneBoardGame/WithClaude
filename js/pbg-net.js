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
};
window.netErr=function netErr(seat,msg){const P=G&&G.players[seat];if(P&&P.pid)mpub('to/'+P.pid,{t:'err',m:msg})};
window.netSend=function netSend(o){o.pid=NET.pid;mpub('in',o)};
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
