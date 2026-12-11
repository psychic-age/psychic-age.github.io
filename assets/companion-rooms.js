/* Home companions: independent care saves, persistent AGI DOM, active-room rendering. */
(function(){
'use strict';
const host=document.getElementById('mewbot-agent');
const Core=window.CityCompanionCare,Art=window.CityCompanionArt;
if(!host||!Core||!Art)return;
const kinds=['agi','one','omega'];
const tabs=[...host.querySelectorAll('[data-companion-tab]')];
const tablist=host.querySelector('.companion-tabs');
const panels=Object.fromEntries(kinds.map(k=>[k,document.getElementById('companion-'+k+'-panel')]));
if(tabs.length!==3||kinds.some(k=>!panels[k]))return;
const UI_KEY='citynet-companion-ui-v1';
const key=k=>'citynet-companion-'+k+'-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const savedUI=read(UI_KEY)||{};
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let motion=typeof savedUI.motion==='boolean'?savedUI.motion:true;
const motionEnabled=()=>motion&&!reduced.matches;
let active=kinds.includes(savedUI.active)?savedUI.active:'agi';
let visible=true,raf=0,lastFrame=0,lastPaint=0,lastSave=0,agiActive=true;
const clock={one:0,omega:0};
const models={},logs={},views={},feedbacks={};
const announce=document.getElementById('companion-room-announcement');
const resetButton=document.getElementById('mew-reset');
const svg=path=>'<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" shape-rendering="crispEdges" fill="currentColor"><path d="'+path+'"/></svg>';
const icons={
 food:'M3 9h14v2H3zM4 11h12v6H4zM5 7h3v2H5zM9 5h3v4H9zM13 7h2v2h-2z',
 talk:'M2 3h16v11h-8l-4 4v-4H2zM5 6v2h2V6zM9 6v2h2V6zM13 6v2h2V6z',
 play:'M9 1h2v5H9zM9 14h2v5H9zM1 9h5v2H1zM14 9h5v2h-5zM7 7h6v6H7z',
 curtain:'M2 2h16v2H2zM3 4h5v7H6v6H3zM12 4h5v13h-3v-6h-2zM9 5h2v12H9z',
 rest:'M2 8h2v5h12V9h2v9h-2v-3H4v3H2zM5 9h4v3H5zM10 8h5v4h-5zM11 2h6v2h-2v2h-4V4h2V3h-2z',
 call:'M3 8h3l5-4v12l-5-4H3zM13 5h2v3h-2zM15 8h2v4h-2zM13 12h2v3h-2z',
 quiet:'M4 7h4l4-3v12l-4-3H4zM15 6h2v8h-2z',
 explore:'M7 2h6v2h3v3h2v6h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3zM9 5v4H5v2h4v4h2v-4h4V9h-4V5z'
};
const config={
 one:{title:'더 원의 병실',eyebrow:'ASYLUM / PRIVATE WARD',who:'아이 · THE ONE',touch:'병실을 눌러 아이에게 말 걸기',hint:'케이크를 나누거나 작은 염동력 놀이를 해 보세요. 피곤할 때는 병실을 조용히 해 주세요.',actions:[['cake','딸기 케이크','food'],['talk','말 걸기','talk'],['play','염동력 놀이','play'],['curtain','커튼 정리','curtain'],['rest','쉬게 하기','rest']]},
 omega:{title:'오메가의 하수도',eyebrow:'CROSS CITY / UNDERGROUND',who:'맨 이터 · OMEGA',touch:'수로를 눌러 낮은 소리로 신호 보내기',hint:'발소리와 열기에 민감합니다. 낮은 신호와 익숙한 먹이로 천천히 거리를 좁혀 보세요.',actions:[['feed','먹이 놓기','food'],['call','소리로 부르기','call'],['quiet','주변 진정시키기','quiet'],['explore','수로 탐색','explore'],['rest','휴식 지켜주기','rest']]}
};
const stats=[['satiety','포만감'],['energy','기력'],['trust','신뢰'],['calm','안정']];
function timeLabel(at){try{return new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'}).format(at)}catch{return ''}}
function saveUI(){write(UI_KEY,{active,motion})}
function save(k){write(key(k),{version:1,model:models[k].snapshot(),log:logs[k]})}
function setLog(k){
 const list=views[k].log;list.replaceChildren();
 for(const entry of logs[k]){
  const li=document.createElement('li'),time=document.createElement('time'),p=document.createElement('span');
  time.textContent=timeLabel(entry.at);time.dateTime=new Date(entry.at).toISOString();p.textContent=entry.caption;
  li.append(time,p);list.append(li);
 }
 if(!logs[k].length){const li=document.createElement('li');li.textContent='아직 돌봄 기록이 없습니다. 먼저 다가가 보세요.';list.append(li)}
}
for(const k of ['one','omega']){
 const saved=read(key(k));models[k]=Core.create(k,saved?.model||null,Date.now());
 logs[k]=Array.isArray(saved?.log)?saved.log.filter(x=>x&&typeof x.caption==='string'&&x.caption.length<=1800&&Number.isFinite(x.at)&&x.at>0&&x.at<8640000000000000).slice(0,5):[];
 const c=config[k],p=panels[k];p.dataset.kind=k;
 p.innerHTML='<div class="companion-room-top"><div><p class="companion-room-label">'+c.eyebrow+'</p><h3 class="companion-room-title">'+c.title+'</h3></div><button type="button" class="companion-motion" data-room-motion aria-pressed="'+motion+'">움직임 '+(motion?'ON':'OFF')+'</button></div><div class="companion-room-grid"><div class="companion-room-scene"><button type="button" class="companion-scene" aria-label="'+c.touch+'" data-room-touch="'+k+'"><canvas width="'+Art.width+'" height="'+Art.height+'" aria-hidden="true"></canvas><span class="companion-scene-hint">'+(k==='one'?'아이에게 말 걸기':'낮은 소리로 신호 보내기')+'</span></button><div class="companion-room-console"><div class="companion-room-readout"><strong data-room-mood></strong><span>'+c.who+'</span></div><p class="companion-room-caption" data-room-caption></p></div></div><div class="companion-room-care"><div class="companion-stats">'+stats.map(([stat,label])=>'<div class="companion-stat" data-stat="'+stat+'"><div class="companion-stat-title"><span>'+label+'</span><b>0</b></div><div class="companion-meter" role="progressbar" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="companion-meter-fill"></span></div></div>').join('')+'</div><p class="companion-care-label">함께 보내는 시간</p><div class="companion-actions">'+c.actions.map(([action,label,icon])=>'<button type="button" class="companion-action" data-room-action="'+action+'"'+(action==='rest'?' aria-pressed="false"':'')+'>'+svg(icons[icon])+'<span>'+label+'</span></button>').join('')+'</div><p class="companion-room-hint">'+c.hint+'</p><details class="companion-notes"><summary>최근 돌봄 기록</summary><ol></ol></details></div></div>';
 const canvas=p.querySelector('canvas');
 views[k]={canvas,ctx:canvas.getContext('2d',{alpha:false}),caption:p.querySelector('[data-room-caption]'),mood:p.querySelector('[data-room-mood]'),log:p.querySelector('.companion-notes ol'),rest:p.querySelector('[data-room-action="rest"]'),stats:[...p.querySelectorAll('[data-stat]')]};
 setLog(k);update(k);
 p.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button||!p.contains(button))return;
  if(button.hasAttribute('data-room-motion')){motion=!motion;saveUI();updateMotion();syncAnimation();paint(k);return}
  const action=button.dataset.roomAction||(button.dataset.roomTouch?(k==='one'?'talk':'call'):null);
  if(action)act(k,action);
 });
}
function update(k){
 const s=models[k].state,v=views[k];
 if(v.caption.textContent!==s.caption)v.caption.textContent=s.caption||'';
 v.mood.textContent=s.mood||(s.resting?'쉬는 중':k==='one'?'병실에서 기다리는 중':'수로를 살피는 중');
 for(const row of v.stats){const n=Math.max(0,Math.min(100,Math.round(Number(s[row.dataset.stat])||0)));row.querySelector('b').textContent=String(n);row.querySelector('[role="progressbar"]').setAttribute('aria-valuenow',String(n));row.querySelector('.companion-meter-fill').style.width=n+'%'}
 v.rest.setAttribute('aria-pressed',String(!!s.resting));
 v.rest.querySelector('span').textContent=s.resting?(k==='one'?'조용히 깨우기':'휴식 마치기'):(k==='one'?'쉬게 하기':'휴식 지켜주기');
}
function act(k,action){
 if(active!==k)return;
 const result=models[k].act(action,Date.now());
 if(!result)return;
 const caption=result.caption||models[k].state.caption||'';
 logs[k].unshift({at:Date.now(),caption});logs[k]=logs[k].slice(0,5);
 feedbacks[k]={action:result.visualAction||result.action||action,started:clock[k],until:clock[k]+6,expires:Date.now()+6000};
 update(k);setLog(k);paint(k);save(k);
 if(announce)announce.textContent=caption;
 const cue=action==='rest'?(models[k].state.resting?'sleep':'wake'):(action==='cake'||action==='feed')?'feed':action==='play'?'play':k==='omega'?'charge':'soft';
 window.AGIPet?.playCompanionCue?.(cue);
}
function updateMotion(){
 for(const p of [panels.one,panels.omega]){const b=p.querySelector('[data-room-motion]');b.setAttribute('aria-pressed',String(motionEnabled()));b.textContent=reduced.matches?'움직임 줄임':'움직임 '+(motion?'ON':'OFF');b.disabled=reduced.matches;b.title=reduced.matches?'기기의 동작 줄이기 설정을 따르고 있습니다.':'장면의 움직임 켜기 또는 끄기'}
}
function paint(k){
 if(!views[k]?.ctx)return;
 const f=feedbacks[k];Art.draw(views[k].ctx,k,models[k].state,clock[k],f&&Date.now()<f.expires?f:null);
}
function canRender(){return active!=='agi'&&!document.hidden&&visible&&!document.body.classList.contains('reader-active')}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0}
function frame(now){
 raf=0;if(!canRender()||!motionEnabled())return;
 if(lastFrame)clock[active]+=Math.min(.12,(now-lastFrame)/1000);lastFrame=now;
 if(now-lastPaint>=33){paint(active);lastPaint=now}
 raf=requestAnimationFrame(frame);
}
function syncAnimation(){
 stop();
 const nextAGI=active==='agi'&&!document.hidden&&visible&&!document.body.classList.contains('reader-active');
 if(nextAGI!==agiActive){agiActive=nextAGI;window.AGIPet?.setRoomActive?.(agiActive)}
 if(canRender()){paint(active);if(motionEnabled())raf=requestAnimationFrame(frame)}
}
function select(k,{announceChange=true}={}){
 if(!kinds.includes(k))return;
 stop();active=k;host.dataset.companionRoom=k;
 for(const tab of tabs){const selected=tab.dataset.companionTab===k;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1}
 for(const name of kinds)panels[name].hidden=name!==k;
 if(resetButton){const label=k==='agi'?'대화 초기화':(k==='one'?'더 원':'오메가')+' 돌봄 초기화';resetButton.title=label;resetButton.setAttribute('aria-label',label)}
 if(k!=='agi'){models[k].tick(Date.now());update(k);save(k);paint(k)}
 if(announceChange&&announce)announce.textContent=k==='agi'?'AGI 관리실을 열었습니다.':config[k].title+(k==='one'?'을':'를')+' 열었습니다.';
 saveUI();syncAnimation();
}
tablist.addEventListener('click',e=>{const tab=e.target.closest('[data-companion-tab]');if(tab)select(tab.dataset.companionTab)});
tablist.addEventListener('keydown',e=>{
 if(!e.target.closest('[data-companion-tab]'))return;
 const current=kinds.indexOf(active);let next;
 if(e.key==='ArrowRight')next=(current+1)%3;else if(e.key==='ArrowLeft')next=(current+2)%3;else if(e.key==='Home')next=0;else if(e.key==='End')next=2;else return;
 e.preventDefault();select(kinds[next]);tabs[next].focus({preventScroll:true});
});
resetButton?.addEventListener('click',e=>{
 if(active==='agi')return;
 e.preventDefault();e.stopImmediatePropagation();
 const k=active,name=k==='one'?'더 원':'오메가';
 if(!window.confirm(name+'의 돌봄 상태와 최근 기록을 처음으로 되돌릴까요?'))return;
 models[k].reset(Date.now());logs[k]=[];feedbacks[k]=null;clock[k]=0;
 update(k);setLog(k);save(k);paint(k);
 if(announce)announce.textContent=name+'의 돌봄 기록을 초기화했습니다.';
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k of ['one','omega'])save(k)}else if(active!=='agi'){models[active].tick(Date.now());update(active)}syncAnimation()});
window.addEventListener('pagehide',()=>{stop();for(const k of ['one','omega'])save(k);saveUI()});
window.addEventListener('pageshow',syncAnimation);
window.addEventListener('hashchange',()=>setTimeout(syncAnimation,0));
if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);syncAnimation()},{rootMargin:'120px'});observer.observe(host)}
if(typeof MutationObserver==='function'){const observer=new MutationObserver(syncAnimation);observer.observe(document.body,{attributes:true,attributeFilter:['class']})}
if(reduced.addEventListener)reduced.addEventListener('change',()=>{updateMotion();syncAnimation()});
setInterval(()=>{
 if(!canRender())return;
 models[active].tick(Date.now());update(active);
 if(!motionEnabled())paint(active);
 if(Date.now()-lastSave>15000){save(active);lastSave=Date.now()}
},1000);
host.classList.add('companion-rooms-ready');
updateMotion();
select(active,{announceChange:false});
})();
