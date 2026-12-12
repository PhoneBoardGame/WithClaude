/* PhoneBoardGame 공통 소리 설정: pbg-sound.js
   배경음악·효과음·진동 켜기/끄기를 모든 페이지(메인 로비, 게임)가 같은 저장 키 'pbg-snd'로 나눠 씀.
   한 곳에서 음소거하면 다른 게임이나 로비에 들어가도 그대로 유지됨. 화면 보호 장치가 많은 pbg-core.js와 달리 로비에서도 안전하게 쓸 수 있게 따로 뺌.
   쓰는 법: PBGSnd.get(기본값) → {bgm,sfx,vib}   (공통 설정이 아직 없으면 그 페이지의 예전 설정을 기본값으로)
            PBGSnd.set({sfx:false,...})          (바꾼 것만 넘겨도 됨)
            PBGSnd.on(function(v){...})          (다른 페이지에서 바꾼 뒤 이 페이지로 돌아왔을 때 불림)
   여러 게임이 같이 쓰는 파일. 고친 뒤에는 node tools/bump-version.js 로 ?v= 번호를 맞출 것. */
(function(){
  var KEY='pbg-snd',fns=[];
  function rd(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&typeof v==='object'?v:null}catch(e){return null}}
  function norm(v,d){v=v||{};d=d||{};var o={};['bgm','sfx','vib'].forEach(function(k){o[k]=(k in v)?v[k]!==false:d[k]!==false});return o}
  var last=JSON.stringify(rd());
  window.PBGSnd={
    get:function(d){return norm(rd(),d)},
    has:function(){return !!rd()},
    set:function(o){var v=norm(rd(),o);for(var k in o)if(k in v)v[k]=o[k]!==false;try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}last=JSON.stringify(v);return v},
    on:function(f){fns.push(f)}
  };
  function chk(){var v=rd(),s=JSON.stringify(v);if(s===last)return;last=s;if(v){var n=norm(v);fns.forEach(function(f){try{f(n)}catch(e){}})}}
  addEventListener('storage',function(e){if(e.key===KEY)chk()});
  addEventListener('pageshow',chk);addEventListener('focus',chk);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)chk()});
})();
