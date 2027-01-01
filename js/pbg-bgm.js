/* 배경음악·효과음 엔진 (PhoneBoardGame 공통)
   - 40개 게임에 똑같이 들어 있던 부분. 곡 고르기(BS)·효과음(sfx)·게임별 곡(BGMID)은 각 게임 파일에 있음.
   - window에 붙여서, 게임이 같은 이름을 따로 가지고 있으면 게임 쪽이 쓰임.
   - 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
window.AC=null;
window.bgmT=null;
window.bgmStep=0;
window.ac=function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC};
window.tone=function tone(f,t,d,o){o=o||{};const c=ac();if(!c)return;const g=c.createGain(),os=c.createOscillator();os.type=o.type||'triangle';os.frequency.setValueAtTime(f,t);
  if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+(o.tt||d));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol||.15,t+(o.att||.012));g.gain.exponentialRampToValueAtTime(.0005,t+d);
  os.connect(g);g.connect(c.destination);os.start(t);os.stop(t+d+.05)};
window.noise=function noise(t,d,f,vol){const c=ac();const b=c.createBuffer(1,Math.floor(c.sampleRate*d),c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,2);
  const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=f;g.gain.value=vol;s.buffer=b;s.connect(bp);bp.connect(g);g.connect(c.destination);s.start(t)};
window.BSC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],phr:[0,1,3,5,7,8,10],hij:[0,1,4,5,7,8,10],
  hm:[0,2,3,5,7,8,11],pM:[0,2,4,7,9],pm:[0,3,5,7,10],ins:[0,1,5,7,8],yo:[0,2,5,7,9],blu:[0,3,5,6,7,10],lyd:[0,2,4,6,7,9,11]};
window.BGMS={
 _:{ms:260,key:52,sc:'min',pr:[0,6,5,4],b:'x...x...',a:'..1..2..',md:.25,mt:'sine',p:{h:'.x.x.x.x'}},
 hanamikoji:{ms:300,key:64,sc:'ins',pr:[0,0,3,1],b:'x.......',bt:'triangle',a:'0.2.1.3.',at:'triangle',ad:.5,ao:0,md:.45,mt:'triangle',mdur:.6,mo:0,p:{w:'x.....x.',wf:900}},
 century:{ms:230,key:50,sc:'hij',pr:[0,0,6,0],b:'x..x.x..',bt:'triangle',a:'.2..1.3.',at:'triangle',ad:.18,md:.5,mt:'triangle',mdur:.22,dr:1,drt:'sawtooth',p:{k:'x..x....',kf:150,w:'..x...x.',wf:520,h:'....x...',hf:3500}},
 thecrew:{ms:330,key:45,sc:'lyd',pr:[0,1,5,4],b:'x.......',bt:'sine',a:'0123432.',at:'sine',ad:.5,ao:1,av:.7,md:.15,mt:'sine',mdur:1,pad:1,p:{h:'.......x',hf:9000}},
 wonders:{ms:300,key:50,sc:'dor',pr:[0,6,3,0],b:'x...o...',bt:'triangle',a:'0..1..2.',at:'triangle',ad:.35,md:.35,mt:'square',mv:.5,mdur:.35,pad:.8,p:{k:'x.....x.',kf:90,s:'....x...',sf:600}},
 carcassonne:{ms:250,key:55,sc:'mix',pr:[0,6,3,0],b:'x..o.x..',bt:'triangle',a:'0.12.1.2',at:'triangle',ad:.22,md:.45,mt:'square',mv:.45,mdur:.25,dr:1,drt:'triangle',p:{w:'x...x...',wf:700}},
 kingdomino:{ms:240,key:55,sc:'maj',pr:[0,3,4,0],b:'x.o.x.o.',bt:'triangle',a:'0.1.2.1.',at:'square',av:.5,ad:.15,md:.4,mt:'square',mv:.55,mdur:.2,p:{k:'x...x...',s:'..x...xx',sf:2200}},
 azul:{ms:280,key:52,sc:'phr',pr:[0,6,5,1],b:'x..x..x.',bt:'triangle',a:'0120120.',at:'triangle',ad:.3,md:.3,mt:'sine',mdur:.4,p:{w:'...x...x',wf:1400}},
 yacht:{ms:210,key:60,sc:'pM',pr:[0,3,1,2],b:'x..h.o..',bt:'triangle',a:'.0.1.2.1',at:'triangle',ad:.12,md:.4,mt:'sine',mdur:.25,sw:.18,p:{w:'x..x..x.',wf:1800,h:'.x.x.x.x',hf:6000}},
 blokus:{ms:200,key:60,sc:'maj',pr:[0,5,3,4],b:'x.x.o.o.',bt:'square',a:'0213',at:'square',av:.35,ad:.08,md:.35,mt:'square',mv:.45,mdur:.12,p:{k:'x...x...',h:'..x...x.'}},
 lostcities:{ms:260,key:50,sc:'min',pr:[0,5,6,4],b:'x.xo.x.o',bt:'triangle',a:'0...1...',at:'sine',ad:.4,md:.35,mt:'triangle',mdur:.3,dr:1,drt:'triangle',p:{k:'x..x..x.',kf:130,w:'....x...',wf:600}},
 spyfall:{ms:240,key:50,sc:'dor',pr:[0,0,3,4],b:'xoxhxoxh',bt:'triangle',bd:.22,a:'.2...3..',at:'sine',md:.3,mt:'triangle',mdur:.25,sw:.22,p:{h:'x.xxx.xx',hf:8000,s:'....x...',sf:3000}},
 scout:{ms:220,key:57,sc:'maj',pr:[0,4,0,4],b:'x.o.x.o.',bt:'triangle',a:'..12..12',at:'square',av:.4,ad:.1,md:.45,mt:'square',mv:.5,mdur:.15,p:{k:'x...x...',s:'..x...x.',sf:2400}},
 skull:{ms:280,key:45,sc:'pm',pr:[0,0,3,2],b:'x..x..x.',bt:'sawtooth',bd:.3,a:'........',md:.25,mt:'sawtooth',mv:.4,mdur:.35,p:{k:'x..x..x.',kf:90,s:'....x...',sf:900}},
 saboteur:{ms:270,key:45,sc:'min',pr:[0,6,5,6],b:'x...x.o.',bt:'triangle',a:'0..2..1.',at:'triangle',md:.3,mt:'triangle',mdur:.3,p:{w:'x...x...',wf:2600,k:'x.......',kf:80}},
 werewolf:{ms:340,key:45,sc:'hm',pr:[0,5,3,4],b:'x.......',bt:'sine',a:'0.1.2.1.',at:'sine',ad:.5,av:.8,md:.2,mt:'triangle',mdur:.6,pad:1,p:{h:'......x.',hf:4000}},
 rummikub:{ms:280,key:53,sc:'maj',pr:[0,5,1,4],b:'x...o...',bt:'triangle',a:'0123',at:'sine',ad:.3,md:.3,mt:'sine',mdur:.4,pad:.6,sw:.15,p:{h:'.x.x.x.x',hf:9000}},
 roach:{ms:200,key:52,sc:'blu',pr:[0,0,2,0],b:'x.x.x.x.',bt:'square',bd:.1,a:'........',md:.35,mt:'square',mv:.4,mdur:.08,p:{w:'.x...x..',wf:1600,s:'....x...',sf:2600}},
 splendor:{ms:230,key:60,sc:'maj',pr:[0,3,4,0],b:'x...o...',bt:'triangle',a:'02130213',at:'square',av:.3,ad:.12,md:.25,mt:'triangle',mdur:.3,p:{}},
 codenames:{ms:250,key:48,sc:'dor',pr:[0,3,0,4],b:'x..x..o.',bt:'sawtooth',bd:.25,a:'..2...3.',at:'sine',md:.25,mt:'square',mv:.4,mdur:.2,p:{k:'x...x...',h:'.xx..xx.',hf:8000}},
 bang:{ms:220,key:52,sc:'min',pr:[0,6,5,4],b:'x.ox.ox.',bt:'triangle',a:'0..1..2.',at:'sawtooth',av:.3,ad:.12,md:.35,mt:'square',mv:.45,mdur:.25,p:{w:'x.xx.xx.',wf:1000}},
 avalon:{ms:320,key:50,sc:'min',pr:[0,5,6,0],b:'x...o...',bt:'triangle',a:'0.1.2...',at:'triangle',ad:.4,md:.3,mt:'square',mv:.4,mdur:.45,dr:1,drt:'triangle',p:{k:'x.......',kf:70}},
 citadels:{ms:280,key:55,sc:'dor',pr:[0,6,3,4],b:'x..o..x.',bt:'triangle',a:'01.21.2.',at:'triangle',ad:.25,md:.35,mt:'square',mv:.4,mdur:.3,p:{s:'x...x.x.',sf:1400}},
 mind:{ms:380,key:57,sc:'pM',pr:[0,3,1,3],b:'x.......',bt:'sine',a:'0...2...',at:'sine',ad:1,md:.2,mt:'sine',mdur:1.2,pad:.8,p:{}},
 sushi:{ms:210,key:62,sc:'yo',pr:[0,2,3,0],b:'x.o.x.o.',bt:'triangle',a:'.1.2.1.0',at:'triangle',ad:.12,md:.45,mt:'square',mv:.45,mdur:.15,p:{w:'x.x...x.',wf:1100,h:'...x...x'}},
 incan:{ms:260,key:57,sc:'pm',pr:[0,0,3,2],b:'x..x.x..',bt:'triangle',a:'........',md:.55,mt:'sine',mdur:.35,mo:1,dr:1,drt:'triangle',p:{k:'x..x....',kf:120,w:'..x..xx.',wf:800}},
 coyote:{ms:240,key:50,sc:'pm',pr:[0,0,2,3],b:'x...x...',bt:'triangle',a:'........',md:.45,mt:'sine',mdur:.3,mo:1,p:{k:'x..xx..x',kf:110,w:'.x...x..',wf:650}},
 lasvegas:{ms:220,key:50,sc:'dor',pr:[0,3,0,4],b:'xoxhxoxh',bt:'triangle',bd:.2,a:'..2...3.',at:'square',av:.35,md:.35,mt:'triangle',mdur:.2,sw:.25,p:{h:'x.xxx.xx',hf:8000,s:'....x...',sf:2600}},
 flip7:{ms:190,key:60,sc:'maj',pr:[0,5,3,4],b:'x.x.x.x.',bt:'square',bd:.12,a:'0.1.2.1.',at:'square',av:.35,md:.35,mt:'square',mv:.5,mdur:.12,p:{k:'x...x...',s:'..x...x.',h:'xxxxxxxx',hf:9000}},
 mahe:{ms:230,key:60,sc:'pM',pr:[0,3,1,4],b:'x..h.o..',bt:'triangle',a:'.0.1.2.1',at:'triangle',ad:.15,md:.4,mt:'sine',mdur:.2,sw:.15,p:{w:'x..x..x.',wf:1300}},
 liars:{ms:250,key:50,sc:'min',pr:[0,6,5,4],b:'x.ox.ox.',bt:'triangle',a:'0.12.12.',at:'triangle',ad:.18,md:.4,mt:'square',mv:.45,mdur:.2,p:{k:'x..x..x.',kf:100,w:'.x..x..x',wf:900}},
 skullking:{ms:260,key:50,sc:'dor',pr:[0,6,3,4],b:'x..o..x.',bt:'triangle',a:'0.1.2.1.',at:'triangle',ad:.2,md:.4,mt:'square',mv:.45,mdur:.25,sw:.12,p:{k:'x.....x.',kf:90,w:'...x...x',wf:800}},
 hanabi:{ms:300,key:62,sc:'yo',pr:[0,3,2,0],b:'x...o...',bt:'triangle',a:'0.1.2.3.',at:'sine',ad:.4,md:.35,mt:'triangle',mdur:.45,p:{w:'x.......',wf:1000}},
 coup:{ms:290,key:45,sc:'hm',pr:[0,3,4,0],b:'x..x..o.',bt:'triangle',a:'.1..2..3',at:'sine',md:.25,mt:'triangle',mdur:.35,p:{k:'x...x...',kf:80,h:'..x...x.',hf:5000}},
 davinci:{ms:320,key:50,sc:'min',pr:[0,5,3,4],b:'x...x...',bt:'triangle',a:'0123',at:'sine',ad:.35,md:.2,mt:'sine',mdur:.5,pad:.6,p:{}},
 nothanks:{ms:240,key:57,sc:'maj',pr:[0,5,1,4],b:'x.o.x.o.',bt:'triangle',a:'.1.2.1.2',at:'sine',md:.3,mt:'triangle',mdur:.25,sw:.2,p:{h:'.x.x.x.x',hf:7000}},
 sixnimmt:{ms:220,key:55,sc:'maj',pr:[0,3,4,0],b:'x.o.x.o.',bt:'triangle',a:'..12..12',at:'triangle',ad:.12,md:.4,mt:'square',mv:.45,mdur:.15,p:{w:'x.x.x.x.',wf:1500}},
 loveletter:{ms:330,key:62,sc:'maj',pr:[0,5,3,4],b:'x.....o.',bt:'triangle',a:'.12.12.1',at:'sine',ad:.3,md:.35,mt:'triangle',mdur:.5,pad:.5,p:{}},
 kraken:{ms:250,key:50,sc:'dor',pr:[0,6,3,4],b:'x..o..x.',bt:'triangle',a:'0.1.2.1.',at:'triangle',ad:.2,md:.4,mt:'square',mv:.45,mdur:.25,sw:.15,p:{k:'x.....x.',kf:80,w:'...x...x',wf:700}},
 celestia:{ms:270,key:60,sc:'lyd',pr:[0,4,5,1],b:'x...o...',bt:'sine',a:'01234321',at:'sine',av:.6,ad:.25,ao:1,md:.3,mt:'triangle',mdur:.4,pad:.6,p:{h:'..x...x.',hf:9000}},
 surv:{ms:125,key:38,sc:'hm',pr:[0],b:'',a:'',surv:1},
 ciao:{ms:200,key:60,sc:'pM',pr:[0,3,1,2],b:'x.x.o.o.',bt:'square',bd:.1,a:'0.2.1.2.',at:'square',av:.35,md:.4,mt:'square',mv:.45,mdur:.12,p:{k:'x...x...',h:'..x...x.'}},
};
window.bgmRng=1;
window.bR=function bR(){bgmRng=(bgmRng*16807)%2147483647;return bgmRng/2147483647};
window.bDeg=function bDeg(d){const s=BS._sc,n=s.length,o=Math.floor(d/n);return BS.key+s[((d%n)+n)%n]+12*o};
/* 서바이벌 예능풍 배경음악. 게임마다 window.SVP로 분위기를 바꿈
   int 0: 메인매치(머리 쓰는 분위기, 잔잔한 펼침화음) · 1: 감옥 매치(어둡고 묵직) · 2: 데스매치(몰아치는 16분음표)
   key: 으뜸음 · prog: 마디별 [근음 이동, 단3(0)/장3(1)] 8마디 · mot: 가락 종류 · ms: 16분음표 길이 */
window.survTick=function survTick(c){const P=window.SVP||{},I=P.int==null?2:P.int,i=bgmStep%16,bar=Math.floor(bgmStep/16),sp=(P.ms||BS.ms)/1000,t=c.currentTime+.05;
  const PG=P.prog||[[0,0],[0,0],[-4,1],[-5,1],[0,0],[0,0],[1,1],[-5,1]],ph=bar%PG.length,cd=PG[ph],off=cd[0],R=(P.key||BS.key)+off,m3=cd[1]?4:3;
  const ch=[R+24,R+24+m3,R+31],mot=P.mot||0;
  if(I===2){const acc=[0,3,6,8,11,14].includes(i);
    const bn=(i===6||i===14)?R+12:(i===10?R+7:R);tone(mf(bn),t,sp*.9,{vol:acc?.05:.028,type:'sawtooth',att:.004});
    if(acc)tone(mf(R-12),t,sp*1.6,{vol:.035,type:'triangle'});
    if(i===0||i===6||i===8||(i===11&&ph%2))tone(i===8?95:70,t,.22,{vol:.09,type:'sine',to:38,tt:.16});
    if(ph===7&&i>=12)tone(180-(i-12)*25,t,.14,{vol:.05,type:'sine',to:70,tt:.12});
    if(i%4===0)tone(i%8===0?2100:1650,t,.025,{vol:.03,type:'square'});
    noise(t,.02,8500,i%2?.012:.02);if(i===4||i===12)noise(t,.1,1600,.045);
    if(i===0)ch.forEach(m=>tone(mf(m),t,sp*16,{vol:.009,type:'triangle',att:sp*3}));
    if(i===0&&(ph%2===0))ch.forEach(m=>tone(mf(m+12),t,.32,{vol:.02,type:'sawtooth',att:.01}));
    if(i===10&&ph%2===1)ch.forEach(m=>tone(mf(m+12),t,.18,{vol:.016,type:'sawtooth',att:.01}));
    const MA=mot===1?{0:R+36,2:R+37,4:R+36,6:R+37,8:R+39,12:R+37}:{0:R+36,4:R+37,8:R+36,12:R+35},MB=mot===1?{0:R+43,4:R+41,8:R+39,12:R+37}:{0:R+41,3:R+39,6:R+38,8:R+37,12:R+36};
    if(ph===2||ph===6){if(MA[i]!=null)tone(mf(MA[i]),t,sp*3.6,{vol:.022,type:'triangle',att:.02})}
    if(ph===3||ph===7){if(MB[i]!=null)tone(mf(MB[i]),t,sp*2.6,{vol:.02,type:'square',att:.01})}
    if(ph===7&&i===0)tone(mf(R+24),t,sp*16,{vol:.012,type:'sawtooth',to:mf(R+36),tt:sp*15,att:sp*8});
    if(ph===7&&i>=8)noise(t,sp,1200+(i-8)*700,.006+(i-8)*.003);
    return}
  if(I===1){// 감옥: 8분음표 묵직한 베이스, 낮은 지속음, 쇠붙이 소리, 반음 가락
    if(i%2===0)tone(mf(i===8?R+7:R),t,sp*1.7,{vol:i%8===0?.05:.03,type:'sawtooth',att:.006});
    if(i===0)tone(mf(R-12),t,sp*16,{vol:.03,type:'triangle',att:sp*2});
    if(i===0||i===10)tone(62,t,.3,{vol:.1,type:'sine',to:34,tt:.24});
    if(i===4||i===12)noise(t,.14,900,.05);
    if(i%4===2)tone(3200,t,.04,{vol:.012,type:'square'});
    if(i===0)ch.forEach(m=>tone(mf(m-12),t,sp*16,{vol:.011,type:'sawtooth',att:sp*6}));
    const MA=mot===1?{0:R+31,6:R+32,12:R+31}:mot===2?{0:R+27,8:R+26}:{0:R+36,4:R+35,8:R+36,12:R+37};
    if(ph%4===2||ph%4===3){if(MA[i]!=null)tone(mf(MA[i]),t,sp*5,{vol:.02,type:'triangle',att:.04})}
    if(ph===7&&i>=12)noise(t,sp,600+(i-12)*500,.01);
    return}
  // 메인매치: 또각또각 생각하는 분위기. 펼침화음, 가벼운 베이스, 작은 초침
  const AR=mot===1?[0,1,2,1,0,1,2,3]:mot===2?[0,2,1,2,0,2,1,3]:[0,1,2,3,2,1,2,1],tones=[ch[0],ch[1],ch[2],ch[0]+12];
  if(i%2===0){const k=AR[(i/2)%8];tone(mf(tones[k]),t,sp*2.4,{vol:.018,type:'triangle',att:.005})}
  if(i===0||i===6||i===10)tone(mf(R+(i===10?7:0)),t,sp*3,{vol:.04,type:'triangle'});
  if(i===0||i===8)tone(80,t,.18,{vol:.05,type:'sine',to:45,tt:.12});
  if(i%4===2)noise(t,.02,8000,.012);
  if(i===12)noise(t,.05,2500,.012);
  if(i===0)ch.forEach(m=>tone(mf(m-12),t,sp*16,{vol:.008,type:'sine',att:sp*4}));
  if(ph===3||ph===7){const MB={0:ch[2]+12,4:ch[1]+12,8:ch[0]+12,12:ch[1]+12};if(MB[i]!=null)tone(mf(MB[i]),t,sp*3.5,{vol:.016,type:'sine',att:.02})}
};
window.bgmTick=function bgmTick(){const c=ac();if(!c||c.state!=='running'||!CFG.bgm)return;
  if(BS.surv){try{survTick(c)}catch(e){}bgmStep++;return}
  const i=bgmStep%8,bar=Math.floor(bgmStep/8),sp=BS.ms/1000,t=c.currentTime+.05+(i%2?(BS.sw||0)*sp:0);
  const root=BS.pr[bar%BS.pr.length],ch=[root,root+2,root+4].map(bDeg);
  try{
  if(i===0&&BS.pad)ch.forEach(m=>tone(mf(m),t,sp*8,{vol:.011*BS.pad,type:'sine',att:sp*2}));
  if(i===0&&BS.dr)tone(mf(BS.key-12),t,sp*8,{vol:.012,type:BS.drt||'triangle',att:sp*2});
  const b=BS.b[i];if(b&&b!=='.'){const m=(b==='o'?bDeg(root+4):b==='h'?bDeg(root)+12:bDeg(root))-12;tone(mf(m),t,BS.bd||sp*1.6,{vol:.045,type:BS.bt||'triangle'})}
  const a=BS.a[i%BS.a.length];if(a&&a!=='.'){const k=+a;tone(mf(ch[k%3]+12*Math.floor(k/3)+12*(BS.ao||0)),t,BS.ad||sp,{vol:.018*(BS.av||1),type:BS.at||'sine',att:.004})}
  if(BS.md){if(i===0||!BS._m){const ph=bar%4,sec=Math.floor(bar/16);bgmRng=1+ph*7919+sec*104729;let d=7;BS._m=[];
      for(let k=0;k<8;k++){if(bR()<BS.md){d+=Math.round((bR()-.5)*4);d=Math.max(4,Math.min(13,d));BS._m.push(d)}else BS._m.push(null)}
      if(ph===3){BS._m[5]=null;BS._m[6]=null;BS._m[7]=null;BS._m[4]=root+7}}
    const md=BS._m[i];if(md!=null)tone(mf(bDeg(md)+12*(BS.mo||0)),t,BS.mdur||sp*1.2,{vol:.02*(BS.mv||1),type:BS.mt||'triangle',att:.008})}
  const P=BS.p||{};
  if(P.k&&P.k[i]==='x')tone(P.kf||110,t,.2,{vol:.07,type:'sine',to:40,tt:.14});
  if(P.s&&P.s[i]==='x')noise(t,.09,P.sf||1800,.05);
  if(P.h&&P.h[i]==='x')noise(t,.025,P.hf||7000,.03);
  if(P.w&&P.w[i]==='x')tone(P.wf||1200,t,.05,{vol:.025,type:'square'});
  }catch(e){}
  bgmStep++};
window.bgmStart=function bgmStart(){if(bgmT)return;bgmT=setInterval(bgmTick,(BS.surv&&window.SVP&&SVP.ms)||BS.ms)};
window.unlock=function unlock(){const c=ac();if(c&&c.state==='suspended')c.resume().catch(()=>{});bgmStart()};
