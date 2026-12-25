/* 서바이벌 예능 게임 공통 모듈: surv.js
   - 플레이어 그림(아바타) 12가지, 게임 화폐 그림 4가지
   - 생존 모드: 로비(survival.html) ↔ 게임 페이지 사이에 '이번 경기' 정보와 결과를 이 휴대폰 저장소로 주고받음
   여러 페이지가 같이 쓰는 파일. 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
(function(){
'use strict';
function ld(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function sv(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

/* ---------- 플레이어 그림 ----------
   [배경색, 피부, 머리색, 머리 모양, 소품] — 머리 모양: 0 짧은 머리 1 단발 2 긴 머리 3 뾰족 4 올림머리 5 민머리
   소품: 0 없음 1 안경 2 모자 3 리본 4 머리띠 5 콧수염 6 선글라스 7 귀걸이 */
var AVS=[
  ['#d94b4b','#f3cfb0','#2b1d16',0,1],['#3d7fd9','#f0c8a4','#4a2e1c',1,3],['#2f9d6a','#e9b98f','#1a1a1a',3,0],['#c9902a','#f5d6bb','#7a4a20',2,7],
  ['#8a55c9','#dca782','#151515',5,5],['#d9608f','#f3cfb0','#c76b2a',4,4],['#2aa6b8','#c98f66','#1d1410',0,6],['#5f6b7a','#f0c8a4','#d8c08a',1,1],
  ['#e07a2e','#f5d6bb','#3a2218',3,2],['#4c5fd1','#e2ae86','#5a3424',2,0],['#7a9a2e','#f3cfb0','#222',0,5],['#b23a6e','#dca782','#2a1a14',1,7]];
var AVN=['빨강','파랑','초록','노랑','보라','분홍','청록','회색','주황','남색','연두','자주'];
function hair(s,c){
  if(s===0)return '<path d="M11 18c0-7 4-10 9-10s9 3 9 10c-2-3-5-4-9-4s-7 1-9 4z" fill="'+c+'"/>';
  if(s===1)return '<path d="M10 22c-1-9 3-14 10-14s11 5 10 14l-2 2c0-5-1-8-2-9-3 2-8 2-12 0-1 1-2 4-2 9z" fill="'+c+'"/>';
  if(s===2)return '<path d="M9 30c-2-14 2-22 11-22s13 8 11 22l-4-1c1-6 0-11-1-13-3 2-9 2-12 0-1 2-2 7-1 13z" fill="'+c+'"/>';
  if(s===3)return '<path d="M11 18l1-6 3 3 2-6 3 5 3-5 2 6 3-3 1 6c-3-2-6-3-9-3s-6 1-9 3z" fill="'+c+'"/>';
  if(s===4)return '<circle cx="20" cy="6.5" r="4" fill="'+c+'"/><path d="M11 18c0-7 4-10 9-10s9 3 9 10c-2-3-5-4-9-4s-7 1-9 4z" fill="'+c+'"/>';
  return '';
}
function acc(a){
  if(a===1)return '<g fill="none" stroke="#1c1c1c" stroke-width="1.3"><circle cx="16.3" cy="20.5" r="2.6"/><circle cx="23.7" cy="20.5" r="2.6"/><path d="M18.9 20.5h2.2"/></g>';
  if(a===2)return '<path d="M9.5 15.5c1-6 5-9 10.5-9s9.5 3 10.5 9z" fill="#20242e"/><path d="M8 15.5h24v2.2H8z" fill="#20242e"/>';
  if(a===3)return '<path d="M25 9l5-3v6zM25 9l-5-3v6z" fill="#ff5d8f"/><circle cx="25" cy="9" r="1.6" fill="#ffd1e0"/>';
  if(a===4)return '<path d="M11.5 14c3-3 14-3 17 0" stroke="#ffd23f" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  if(a===5)return '<path d="M15.5 26.2c2-1.6 3.4-1 4.5 0 1.1-1 2.5-1.6 4.5 0-2 .6-3 .3-4.5-.2-1.5.5-2.5.8-4.5.2z" fill="#2a1a12"/>';
  if(a===6)return '<path d="M13 19h6v3.2c0 1-1 1.6-3 1.6s-3-.6-3-1.6zM21 19h6v3.2c0 1-1 1.6-3 1.6s-3-.6-3-1.6z" fill="#14161c"/><path d="M19 19.6h2" stroke="#14161c" stroke-width="1.2"/>';
  if(a===7)return '<circle cx="11.4" cy="25" r="1.4" fill="#ffd23f"/><circle cx="28.6" cy="25" r="1.4" fill="#ffd23f"/>';
  return '';
}
function avSVG(i){
  var a=AVS[((i%AVS.length)+AVS.length)%AVS.length];
  var eyes=a[4]===6?'':'<circle cx="16.4" cy="20.6" r="1.25" fill="#1c1c1c"/><circle cx="23.6" cy="20.6" r="1.25" fill="#1c1c1c"/>';
  return '<svg viewBox="0 0 40 40" class="sv-av" aria-hidden="true"><rect width="40" height="40" rx="11" fill="'+a[0]+'"/>'
    +'<path d="M6 40c1-7 7-10 14-10s13 3 14 10z" fill="rgba(0,0,0,.28)"/>'
    +(a[3]===2?hair(2,a[2]):'')
    +'<rect x="17" y="26" width="6" height="5" fill="'+a[1]+'"/><ellipse cx="20" cy="20" rx="9" ry="10" fill="'+a[1]+'"/>'
    +'<ellipse cx="11.2" cy="21" rx="1.6" ry="2.2" fill="'+a[1]+'"/><ellipse cx="28.8" cy="21" rx="1.6" ry="2.2" fill="'+a[1]+'"/>'
    +(a[3]!==2?hair(a[3],a[2]):'<path d="M11 17c1-5 4-8 9-8s8 3 9 8c-3-2-6-3-9-3s-6 1-9 3z" fill="'+a[2]+'"/>')
    +eyes+'<path d="M17.6 25.2c1.4 1.1 3.4 1.1 4.8 0" stroke="#7a3a2a" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
    +acc(a[4])+'</svg>';
}
/* ---------- 게임 화폐 ---------- */
var COINS={
  garnet:{n:'가넷',svg:'<svg viewBox="0 0 24 24" class="sv-cn" aria-hidden="true"><path d="M7 3h10l5 6-10 12L2 9z" fill="#c2213a"/><path d="M7 3l5 6 5-6M2 9h20M12 9v12" stroke="#ff8aa0" stroke-width=".9" fill="none"/><path d="M7 3l-5 6h5z" fill="#e8455d"/></svg>'},
  gold:{n:'금화',svg:'<svg viewBox="0 0 24 24" class="sv-cn" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#d9a521"/><circle cx="12" cy="12" r="7.6" fill="#f4cc4a" stroke="#b8861a" stroke-width="1"/><path d="M12 7.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#b8861a"/></svg>'},
  chip:{n:'칩',svg:'<svg viewBox="0 0 24 24" class="sv-cn" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2a64c9"/><g fill="#fff"><rect x="10.6" y="2" width="2.8" height="4" rx=".6"/><rect x="10.6" y="18" width="2.8" height="4" rx=".6"/><rect x="2" y="10.6" width="4" height="2.8" rx=".6"/><rect x="18" y="10.6" width="4" height="2.8" rx=".6"/></g><circle cx="12" cy="12" r="5.6" fill="#1b4796" stroke="#fff" stroke-width="1"/></svg>'},
  piece:{n:'피스',svg:'<svg viewBox="0 0 24 24" class="sv-cn" aria-hidden="true"><path d="M4 7h4.2a2.6 2.6 0 1 1 5 0H18v4.4a2.6 2.6 0 1 1 0 5V21H4v-4.6a2.6 2.6 0 1 0 0-5z" fill="#7c4fd6" stroke="#c9b2ff" stroke-width="1"/></svg>'}
};
var CK=['garnet','gold','chip','piece'];

var KME='pbg-surv-me',KM='pbg-surv-match',KR='pbg-surv-res';
var SURV={
  AVN:AVN,N:AVS.length,COINS:COINS,CK:CK,
  av:function(i,cls){return '<span class="sv-avw '+(cls||'')+'">'+avSVG(i==null?0:i)+'</span>'},
  avSVG:avSVG,
  coin:function(k){return (COINS[k]||COINS.garnet).svg},
  coinName:function(k){return (COINS[k]||COINS.garnet).n},
  myAv:function(){var m=ld(KME,{});if(m.av==null){m.av=Math.floor(Math.random()*AVS.length);sv(KME,m)}return m.av},
  setAv:function(i){var m=ld(KME,{});m.av=i;sv(KME,m)},
  /* 아직 안 쓴 그림 하나 */
  freeAv:function(used){var u={};(used||[]).forEach(function(x){u[x]=1});var f=[];for(var i=0;i<AVS.length;i++)if(!u[i])f.push(i);return f.length?f[Math.floor(Math.random()*f.length)]:Math.floor(Math.random()*AVS.length)},
  /* 플레이어 목록에 그림 붙이기 (없는 사람만, 겹치지 않게) */
  assign:function(ps,meIdx){var used=[];ps.forEach(function(P){if(P.av!=null)used.push(P.av)});
    ps.forEach(function(P,i){if(P.av==null){P.av=i===meIdx?SURV.myAv():SURV.freeAv(used);if(used.indexOf(P.av)>=0&&i!==meIdx)P.av=SURV.freeAv(used);used.push(P.av)}})},
  /* 생존 모드 경기 정보: 로비가 게임으로 넘어가기 전에 남김 */
  setMatch:function(m){sv(KM,m)},
  match:function(){return ld(KM,null)},
  saveRes:function(r){r.at=Date.now();sv(KR,r)},
  res:function(){return ld(KR,null)},
  clearRes:function(){sv(KR,null)},
  /* 이 페이지가 생존 모드 경기인지: 주소의 surv=1 (새로고침해도 이어지게 sessionStorage에 남김) */
  inGame:function(){try{
    var q=new URLSearchParams(location.search),c=(q.get('code')||'').toUpperCase();
    if(q.get('surv')==='1'&&c)sessionStorage.setItem('pbg-surv-on',c);
    var on=sessionStorage.getItem('pbg-surv-on'),hc=((location.hash.match(/#room-([A-Za-z]{4})/)||[])[1]||c||'').toUpperCase();
    if(!on||(hc&&hc!==on))return null;
    var m=ld(KM,null);return m&&m.gcode===on?m:null}catch(e){return null}}
};
window.SURV=SURV;
/* 공통 모양 */
var st=document.createElement('style');
st.textContent='.sv-avw{display:inline-flex;width:28px;height:28px;flex:0 0 auto;border-radius:30%;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.35);vertical-align:middle}.sv-avw svg{width:100%;height:100%;display:block}'
  +'.sv-cn{width:1.05em;height:1.05em;vertical-align:-.16em;flex:0 0 auto;display:inline-block}';
(document.head||document.documentElement).appendChild(st);
})();
