#!/usr/bin/env node
/* 공통 js 버전 번호 자동 맞추기 (PhoneBoardGame)
   쓰는 법: 저장소 맨 위 폴더에서  node tools/bump-version.js
   - js/ 안 파일(js/vendor 포함) 내용으로 짧은 번호를 만들어, 모든 html의 src="js/…?v=…" 를 그 번호로 바꿈.
   - 내용이 바뀐 파일만 번호가 바뀌므로, 휴대폰에 예전 js가 남아 섞이는 일을 막음.
   - 바꾼 html 수를 알려 주고, 바뀐 게 없으면 아무것도 안 함. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const files=[];(function walk(d){for(const f of fs.readdirSync(path.join(root,d))){const p=d+'/'+f;if(fs.statSync(path.join(root,p)).isDirectory())walk(p);else if(f.endsWith('.js'))files.push(p)}})('js');
const ver={};for(const f of files)ver[f]=crypto.createHash('sha1').update(fs.readFileSync(path.join(root,f))).digest('hex').slice(0,8);
let changed=0,refs=0;
for(const h of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){
  const p=path.join(root,h),s=fs.readFileSync(p,'utf8');
  const t=s.replace(/(src=["'])(js\/[^"'?#]+\.js)(\?v=[^"'#]*)?(["'])/g,(m,a,f,q,b)=>{if(!ver[f])return m;refs++;return a+f+'?v='+ver[f]+b});
  if(t!==s){fs.writeFileSync(p,t);changed++}
}
console.log('js '+files.length+'개, html 속 참조 '+refs+'곳, 바뀐 html '+changed+'개');
for(const f of files)console.log('  '+f+'  v='+ver[f]);
