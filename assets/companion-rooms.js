/* CITYNET companion rooms v6: direct interactions and a selectable ward day. */
(function(){
'use strict';
const host=document.getElementById('mewbot-agent'),Care=window.CityCompanionCare,World=window.CityCompanionWorld,Art=window.CityCompanionArt;
if(!host||!Care||!World||!Art)return;
const kinds=['agi','one','omega'],roomKinds=['one','omega'],tabs=[...host.querySelectorAll('[data-companion-tab]')],tablist=host.querySelector('.companion-tabs');
const panels=Object.fromEntries(kinds.map(k=>[k,document.getElementById('companion-'+k+'-panel')]));
if(tabs.length!==3||!tablist||kinds.some(k=>!panels[k]))return;
const UI_KEY='citynet-companion-ui-v1',key=k=>'citynet-companion-'+k+'-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const savedUI=read(UI_KEY)||{},reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let motion=typeof savedUI.motion==='boolean'?savedUI.motion:true;
const motionEnabled=()=>motion&&!reduced.matches;
let active=kinds.includes(savedUI.active)?savedUI.active:'agi',visible=true,raf=0,lastFrame=0,lastPaint=0,lastSave=0,agiActive=true,assetsLoading=false;
const models={},worlds={},logs={},views={},feedbacks={},groups={};
const announce=document.getElementById('companion-room-announcement'),resetButton=document.getElementById('mew-reset');
const stats=[['satiety','포만감'],['energy','기력'],['trust','신뢰'],['calm','안정']],groupNames={care:'돌보기',play:'함께 놀기',explore:'둘러보기',eddie:'에디와 함께'};
const config={
 one:{title:'더 원의 병실',eyebrow:'ASYLUM / PRIVATE WARD',who:'아이 · 에드윈',bond:'유대',game:'별 조각 맞추기',gameHint:'아이의 염동력을 따라 떠오른 별 조각 다섯 개를 눌러 주세요.',hint:'바닥을 누르면 아이가 걸어갑니다. 아이나 에디를 누르면 말을 걸고, 가구를 누르면 가까이 가서 행동합니다.',
  actions:{care:[['cake','딸기 케이크'],['tea','차 마시기'],['talk','말 걸기'],['rest','쉬게 하기'],['curtain','커튼 정리'],['sit','침대에 앉기']],play:[['play','별 조각 놀이'],['paper','종이접기'],['dance','작은 춤'],['wave','손 흔들기'],['listen','함께 듣기']],explore:[['walk','병실 산책'],['read','책 읽기'],['window','창밖 보기'],['stretch','기지개'],['tidy','물건 정리']],eddie:[['eddieTalk','에디에게 말 걸기'],['eddieCake','케이크 나눠 먹기'],['eddieTug','가운 붙잡기'],['eddieCheck','손목 내밀기'],['eddiePaper','차트 띄우기'],['eddieSit','곁에 앉기']]},
  poses:{idle:'잠깐의 여유',blink:'눈 깜빡',walk:'걸어가는 중',sit:'걸터앉기',sleep:'쉬는 중',read:'책 읽는 중',cake:'케이크 한입',float:'염동력 놀이',stretch:'기지개',wave:'손 흔들기',drink:'차 한 모금',paper:'종이를 접는 중',dance:'작은 춤'}},
 omega:{title:'오메가의 하수도',eyebrow:'CROSS CITY / UNDERGROUND',who:'맨 이터 · OMEGA',bond:'적응',game:'돌아오는 음파 찾기',gameHint:'수로에 퍼진 울림 다섯 곳을 눌러 소리의 위치를 짚어 주세요.',hint:'빈 통로를 누르면 이동합니다. 사다리·물길·배관에 반응하고, 탐색하다 반짝이는 물건을 발견합니다.',
  actions:{care:[['feed','먹이 놓기'],['call','소리로 부르기'],['quiet','주변 진정시키기'],['rest','휴식 지켜주기'],['scent','냄새 살피기'],['coil','꼬리 감고 앉기']],play:[['echo','음파 찾기'],['pounce','짧게 도약'],['shake','물기 털기'],['guard','영역 살피기']],explore:[['walk','통로 산책'],['explore','수로 탐색'],['climb','사다리 타기'],['swim','물길 헤엄치기'],['stalk','몸 낮춰 잠행'],['dig','바닥 파헤치기']]},
  poses:{idle:'주변을 느끼는 중',walk:'통로를 걷는 중',listen:'울림을 듣는 중',pounce:'짧은 도약',climb:'사다리를 타는 중',swim:'물길을 헤엄치는 중',eat:'먹이를 먹는 중',roar:'영역을 살피는 중',sleep:'마른 턱에서 휴식',turn:'방향 바꾸기',coil:'꼬리를 감고 앉기',stalk:'몸을 낮춰 잠행',shake:'물기 털기'}}
};
function timeLabel(at){try{return new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'}).format(at)}catch{return ''}}
function speak(text){if(announce)announce.textContent=text}
function saveUI(){write(UI_KEY,{active,motion,groups})}
function save(k){return write(key(k),{version:2,model:models[k].snapshot(),world:worlds[k].snapshot(),log:logs[k]})}
function cue(name){window.AGIPet?.playCompanionCue?.(name)}
function setLog(k){
 if(k==='one')return;
 const list=views[k].log;list.replaceChildren();
 for(const entry of logs[k]){const li=document.createElement('li'),time=document.createElement('time'),p=document.createElement('span');time.textContent=timeLabel(entry.at);time.dateTime=new Date(entry.at).toISOString();p.textContent=entry.caption;li.append(time,p);list.append(li)}
 if(!logs[k].length){const li=document.createElement('li');li.textContent='이곳에서 함께 보낸 시간이 기록됩니다.';list.append(li)}
}
function remember(k,result){
 const caption=result?.caption||models[k].state.caption||'';
 if(caption){logs[k].unshift({at:Date.now(),caption});logs[k]=logs[k].slice(0,8);setLog(k);speak(caption)}
 const xp=Number(result?.xpGained)||0,achieved=Array.isArray(result?.achievements)?result.achievements.length:0;
 if(xp||achieved){views[k].toast.textContent=(achieved?'함께할 일 완료 · ':'')+(xp?'경험 +'+xp:'');views[k].toast.hidden=false;views[k].toastUntil=Date.now()+2800}
}
function actionMarkup(k,group){return (config[k].actions[group]||[]).map(([action,label])=>'<button type="button" class="companion-action" data-room-action="'+action+'"'+(action==='rest'?' aria-pressed="false"':'')+'><span class="companion-action-pip" aria-hidden="true"></span><span>'+label+'</span></button>').join('')}
const wardHotspots=[
 ['bed','침대에서 함께 쉬기',60,260,260,100],['window','창가에서 함께 시간 보내기',70,50,280,170],
 ['books','책을 함께 읽기',640,230,110,80],['tea','차와 케이크 나누기',550,265,80,80],
 ['clock','일과에 맞춰 함께하기',410,40,44,44],['plant','화분 돌보기',638,174,40,44],
 ['radio','함께 음악 듣기',690,186,52,40],['desk','에디의 차트를 함께 보기',478,216,80,58],
 ['blooddraw','의료용 트레이: 채혈받기',686,344,70,40]
];
const wardRoutineDetails={
 dawn:{label:'기상 준비',description:'기지개와 세면. 커튼을 걷고 아침빛을 맞습니다.'},
 morning:{label:'아침 식사',description:'아침을 먹고 물을 마시며, 에디와 하루를 시작합니다.'},
 rounds:{label:'오전 회진',description:'맥박과 체온 확인, 채혈과 진료. 에디가 상태를 살핍니다.'},
 lunch:{label:'점심과 낮잠',description:'점심 뒤에는 책을 읽거나, 곁에 앉아 잠깐 쉽니다.'},
 afternoon:{label:'차와 케이크',description:'간식, 종이접기, 장난과 염동력 놀이를 함께합니다.'},
 evening:{label:'저녁과 음악',description:'저녁 식사와 창가의 대화. 음악에 맞춰 움직이기도 합니다.'},
 bedtime:{label:'취침 준비',description:'책을 덮고 머리를 빗은 뒤, 이불과 잠자리를 정돈합니다.'},
 night:{label:'수면과 야간 돌봄',description:'아이가 잠든 동안 에디가 곁을 지키고 조용히 돌봅니다.'}
};
const wardRoutineFallback=[['dawn',5,7],['morning',7,9],['rounds',9,12],['lunch',12,14],['afternoon',14,17],['evening',17,20],['bedtime',20,23],['night',23,5]];
const wardRoutines=wardRoutineFallback.map(([id,from,to])=>Object.assign({id,from,to},(World.wardRoutines||[]).find(r=>r.id===id)||{},wardRoutineDetails[id]));
const wardRoutineRange=r=>String(r.from).padStart(2,'0')+':00–'+String(r.to).padStart(2,'0')+':00';
function wardScheduleMarkup(){return '<section class="companion-ward-schedule" aria-labelledby="companion-ward-schedule-title">'+
 '<div class="companion-ward-schedule-heading"><div><h4 id="companion-ward-schedule-title">더 원의 하루</h4><p class="companion-ward-schedule-status" data-ward-schedule-status></p></div><button type="button" class="companion-ward-now" data-ward-now hidden>현재 시간으로</button></div>'+
 '<p class="companion-ward-schedule-hint">시간대를 누르면 그 일과로 이동합니다. <span>한국 시간 기준</span></p>'+
 '<ol class="companion-ward-routines">'+wardRoutines.map(r=>'<li><button type="button" class="companion-ward-routine" data-ward-routine="'+r.id+'" aria-pressed="false" aria-controls="companion-ward-scene">'+
 '<span class="companion-ward-routine-time">'+wardRoutineRange(r)+'</span><span class="companion-ward-routine-copy"><span class="companion-ward-routine-title"><strong>'+r.label+'</strong><span class="companion-ward-routine-marker" data-ward-routine-marker hidden>선택</span></span><span class="companion-ward-routine-description">'+r.description+'</span></span></button></li>').join('')+'</ol></section>';}
function wardMarkup(){return '<div class="companion-room-top companion-ward-top"><h3 class="companion-room-title">아이와 에디의 병실</h3><div class="companion-ward-toolbar"><span class="companion-ward-clock" data-ward-clock></span><button type="button" class="companion-motion" data-room-motion aria-pressed="true">멈춤</button></div></div>'+
 '<div class="companion-scene companion-ward-scene" id="companion-ward-scene" tabindex="0" role="group" aria-label="아이와 에디가 함께 지내는 병실. 에디의 몸을 누르면 포옹, 아이의 손을 누르면 손잡기, 의료용 트레이를 누르면 채혈 장면이 이어집니다. 방향키로 이동하고 Enter 키로 말을 걸 수 있습니다."><canvas width="'+World.width+'" height="'+World.height+'" aria-hidden="true"></canvas>'+
 '<div class="companion-ward-objects">'+wardHotspots.map(([id,label,x,y,w,h])=>'<button type="button" class="companion-ward-hotspot" data-ward-trigger="'+id+'" aria-label="'+label+'" style="left:'+x/8+'%;top:'+y/4.64+'%;width:'+w/8+'%;height:'+h/4.64+'%"></button>').join('')+'</div>'+
 '<button type="button" class="companion-ward-actor" data-ward-trigger="ai" aria-label="아이에게 말 걸기"></button><button type="button" class="companion-ward-actor" data-ward-trigger="eddie" aria-label="에디 부르기"></button>'+
 '<button type="button" class="companion-ward-contact" data-ward-trigger="hug" aria-label="에디와 포옹하기" title="포옹하기"></button><button type="button" class="companion-ward-contact" data-ward-trigger="hand" aria-label="아이와 에디 손잡기" title="손잡기"></button>'+
 '<div class="companion-ward-bubbles" aria-hidden="true"><div class="companion-ward-bubble" data-ward-bubble="ai" hidden></div><div class="companion-ward-bubble" data-ward-bubble="eddie" hidden></div></div>'+
 '<div class="companion-loading" data-room-loading><span>도트를 불러오는 중</span><button type="button" data-room-reload hidden>다시 불러오기</button></div></div>'+wardScheduleMarkup();}
for(const k of roomKinds){
 const saved=read(key(k));models[k]=Care.create(k,saved?.model||null,Date.now());worlds[k]=World.create(k,saved?.world||null);worlds[k].tick(0,models[k].state,{motion:motionEnabled()});
 logs[k]=Array.isArray(saved?.log)?saved.log.filter(x=>x&&typeof x.caption==='string'&&x.caption.length<=1800&&Number.isFinite(x.at)&&x.at>0&&x.at<8640000000000000).slice(0,8):[];
 groups[k]=Object.hasOwn(config[k].actions,savedUI.groups?.[k])?savedUI.groups[k]:'care';
 const c=config[k],p=panels[k];p.dataset.kind=k;
 p.innerHTML=k==='one'?wardMarkup():'<div class="companion-room-top"><div><p class="companion-room-label">'+c.eyebrow+'</p><h3 class="companion-room-title">'+c.title+'</h3></div><div class="companion-world-toggles"><button type="button" class="companion-auto" data-room-auto aria-pressed="true">자유 산책 ON</button><button type="button" class="companion-motion" data-room-motion aria-pressed="true">움직임 ON</button></div></div>'+
 '<div class="companion-room-grid"><div class="companion-room-scene"><div class="companion-scene" tabindex="0" role="group" aria-label="'+c.title+' 게임 화면. 바닥을 눌러 이동하거나 방향키로 움직일 수 있습니다. Enter 키로 말을 겁니다.'+(k==='one'?' 에디를 누르거나 아래의 에디 부르기 버튼으로 상호작용할 수 있습니다.':'')+'"><canvas width="'+World.width+'" height="'+World.height+'" aria-hidden="true"></canvas><span class="companion-pose" data-room-pose></span><span class="companion-scene-hint" aria-hidden="true">바닥을 눌러 이동</span><span class="companion-reward-toast" data-room-toast hidden></span><div class="companion-scene-targets" data-room-targets></div><div class="companion-loading" data-room-loading><span>도트를 불러오는 중</span><button type="button" data-room-reload hidden>다시 불러오기</button></div></div>'+
 '<div class="companion-game" data-room-game hidden><div><strong>'+c.game+'</strong><span data-room-game-count>0 / 5</span></div><p>'+c.gameHint+'</p><button type="button" data-room-game-cancel>놀이 마치기</button></div>'+
 '<div class="companion-places" aria-label="공간과 가구">'+World.areas[k].map(a=>'<button type="button" data-room-action="'+a.action+'">'+a.label+'</button>').join('')+'</div>'+
 (k==='one'?'<div class="companion-npc"><div><strong>에드윈</strong><span data-room-npc-status>병실에 함께 있습니다.</span></div><button type="button" data-room-action="eddieTalk" aria-label="에드윈에게 말 걸기">에디 부르기</button></div>':'')+
 '<div class="companion-room-console"><div class="companion-room-readout"><strong data-room-mood></strong><span>'+c.who+'</span></div><p class="companion-room-caption" data-room-caption></p></div><p class="companion-room-hint">'+c.hint+' <span>방향키 이동 · Enter 상호작용</span></p></div>'+
 '<div class="companion-room-care"><div class="companion-stats">'+stats.map(([stat,label])=>'<div class="companion-stat" data-stat="'+stat+'"><div class="companion-stat-title"><span>'+label+'</span><b>0</b></div><div class="companion-meter" role="progressbar" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="companion-meter-fill"></span></div></div>').join('')+'</div>'+
 '<div class="companion-progress"><div class="companion-progress-heading"><strong data-room-level></strong><span data-room-xp></span></div><p data-room-bond></p><div class="companion-objective-heading"><span>함께할 일</span><span data-room-objective-count></span></div><strong class="companion-objective-title" data-room-objective-title></strong><p data-room-objective-text></p><div class="companion-objective-track"><span data-room-objective-fill></span></div><span class="companion-objective-value" data-room-objective-value></span></div>'+
 '<div class="companion-action-groups" role="group" aria-label="행동 분류">'+Object.keys(c.actions).map(id=>'<button type="button" data-room-group="'+id+'" aria-pressed="'+(id===groups[k])+'">'+groupNames[id]+'</button>').join('')+'</div>'+Object.keys(c.actions).map(id=>'<div class="companion-actions" data-room-action-panel="'+id+'"'+(id===groups[k]?'':' hidden')+'>'+actionMarkup(k,id)+'</div>').join('')+
 '<details class="companion-collection"><summary>발견한 물건 <span data-room-collection-count>0 / 8</span></summary><div class="companion-collection-grid" data-room-collection></div></details><details class="companion-notes"><summary>최근에 있었던 일</summary><ol></ol></details></div></div>';
 const canvas=p.querySelector('canvas');
 views[k]={canvas,ctx:canvas.getContext('2d',{alpha:false}),scene:p.querySelector('.companion-scene'),caption:p.querySelector('[data-room-caption]'),mood:p.querySelector('[data-room-mood]'),pose:p.querySelector('[data-room-pose]'),npc:p.querySelector('[data-room-npc-status]'),log:p.querySelector('.companion-notes ol'),rest:p.querySelector('.companion-actions [data-room-action="rest"]'),stats:[...p.querySelectorAll('[data-stat]')],auto:p.querySelector('[data-room-auto]'),toast:p.querySelector('[data-room-toast]'),toastUntil:0,loading:p.querySelector('[data-room-loading]'),game:p.querySelector('[data-room-game]'),gameCount:p.querySelector('[data-room-game-count]'),targets:p.querySelector('[data-room-targets]'),targetKey:'',collection:p.querySelector('[data-room-collection]'),collectionKey:'',progressKey:''};
 if(k==='one')Object.assign(views[k],{clock:p.querySelector('[data-ward-clock]'),actors:{ai:p.querySelector('[data-ward-trigger="ai"]'),eddie:p.querySelector('[data-ward-trigger="eddie"]')},contacts:{hug:p.querySelector('[data-ward-trigger="hug"]'),hand:p.querySelector('[data-ward-trigger="hand"]')},bubbles:{ai:p.querySelector('[data-ward-bubble="ai"]'),eddie:p.querySelector('[data-ward-bubble="eddie"]')},scheduleStatus:p.querySelector('[data-ward-schedule-status]'),scheduleButtons:[...p.querySelectorAll('[data-ward-routine]')],scheduleNow:p.querySelector('[data-ward-now]'),scheduleKey:'',bubbleKey:'',clockKey:''});
 setLog(k);update(k);
 p.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button||!p.contains(button))return;
  if(button.hasAttribute('data-room-motion')){motion=!motion;saveUI();updateMotion();syncAnimation();return}
  if(button.hasAttribute('data-room-auto')){worlds[k].setAuto(!worlds[k].state.auto);updateWorld(k);save(k);speak(worlds[k].state.auto?'자유 산책을 시작합니다.':'직접 지시한 행동만 합니다.');return}
  if(button.hasAttribute('data-room-reload')){loadArt();return}
  if(k==='one'&&button.dataset.wardRoutine){selectWardRoutine(button.dataset.wardRoutine);return}
  if(k==='one'&&button.hasAttribute('data-ward-now')){if(selectWardRoutine(null)){views.one.scheduleButtons.find(b=>b.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true})}return}
  if(button.dataset.wardTrigger){act(k,button.dataset.wardTrigger);return}
  if(button.hasAttribute('data-room-game-cancel')){worlds[k].cancelGame();updateWorld(k);paint(k);save(k);speak('놀이를 마쳤습니다.');return}
  if(button.dataset.roomGroup){chooseGroup(k,button.dataset.roomGroup);return}
  if(button.dataset.worldTarget){
   const w=worlds[k].state,target=button.dataset.worldTarget==='game'?w.game?.targets.find(t=>t.id===button.dataset.targetId):w.collectibles.find(t=>t.id===button.dataset.targetId);
   if(target){worlds[k].tap(target.x,target.y);processEvents(k);updateWorld(k);paint(k);save(k);cue('soft')}return;
  }
  if(button.dataset.roomAction)act(k,button.dataset.roomAction);
 });
 const scene=views[k].scene;
 scene.addEventListener('click',e=>{
  if(e.target.closest('button')||active!==k)return;
  const rect=scene.getBoundingClientRect();if(rect.width<=0||rect.height<=0)return;
  const x=(e.clientX-rect.left)/rect.width*World.width,y=(e.clientY-rect.top)/rect.height*World.height,hit=worlds[k].tap(x,y);
  if(hit?.consumed){processEvents(k);updateWorld(k);paint(k);save(k);cue('soft');return}
  if(hit?.action){act(k,hit.action);return}
  if(worlds[k].moveTo(x,y)){worlds[k].tick(0,models[k].state,{motion:motionEnabled()});updateWorld(k);paint(k);save(k)}
  else if(models[k].state.resting)speak('지금은 쉬는 중입니다. 휴식 버튼을 눌러 깨울 수 있습니다.');
 });
 scene.addEventListener('keydown',e=>{
  if(e.target!==scene||active!==k)return;
  const directions={ArrowLeft:[-65,0],ArrowRight:[65,0],ArrowUp:[0,-30],ArrowDown:[0,30]};
  if(directions[e.key]){e.preventDefault();const w=worlds[k].state,[dx,dy]=directions[e.key];if(worlds[k].moveTo(w.x+dx,w.y+dy)){worlds[k].tick(0,models[k].state,{motion:motionEnabled()});updateWorld(k);paint(k);save(k)}return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();act(k,k==='one'?'talk':'call')}
 });
}
function chooseGroup(k,group){
 if(!Object.hasOwn(config[k].actions,group))return;groups[k]=group;
 for(const b of panels[k].querySelectorAll('[data-room-group]'))b.setAttribute('aria-pressed',String(b.dataset.roomGroup===group));
 for(const p of panels[k].querySelectorAll('[data-room-action-panel]'))p.hidden=p.dataset.roomActionPanel!==group;saveUI();
}
function updateProgress(k){
 const p=models[k].progress(),panel=panels[k],v=views[k],signature=JSON.stringify(p);
 if(signature!==v.progressKey){
  v.progressKey=signature;panel.querySelector('[data-room-level]').textContent=config[k].bond+' '+p.level+'단계';panel.querySelector('[data-room-xp]').textContent=p.xp+' 경험';panel.querySelector('[data-room-bond]').textContent=p.title||'';
  panel.querySelector('[data-room-objective-count]').textContent=p.completed+' / '+p.totalObjectives;
  const o=p.objective;panel.querySelector('[data-room-objective-title]').textContent=o?.title||'함께 보내는 시간';panel.querySelector('[data-room-objective-text]').textContent=o?.text||'';
  panel.querySelector('[data-room-objective-fill]').style.width=Math.min(100,Math.max(0,(o?.current||0)/(o?.total||1)*100))+'%';panel.querySelector('[data-room-objective-value]').textContent=o?(o.done?'완료':o.current+' / '+o.total):'';
 }
 const found=new Set((p.collection||[]).map(x=>x.id)),collectionKey=[...found].sort().join('|');
 if(v.collectionKey!==collectionKey||!v.collection.children.length){
  v.collectionKey=collectionKey;v.collection.replaceChildren();
  for(const item of Care.collections[k]){const cell=document.createElement('div'),icon=document.createElement('span'),name=document.createElement('strong'),description=document.createElement('p'),owned=found.has(item.id);cell.className='companion-collection-item'+(owned?' is-found':'');icon.className='companion-collection-icon';icon.setAttribute('aria-hidden','true');icon.textContent=owned?'◆':'?';name.textContent=owned?item.name:'아직 찾지 못한 물건';description.textContent=owned?item.description:'산책하거나 주변을 살펴보세요.';cell.append(icon,name,description);v.collection.append(cell)}
  panel.querySelector('[data-room-collection-count]').textContent=found.size+' / '+(p.totalCollection||8);
 }
}
function update(k){
 if(k==='one'){updateWard();return;}
 const s=models[k].state,v=views[k];if(v.caption.textContent!==s.caption)v.caption.textContent=s.caption||'';
 v.mood.textContent=s.mood||(s.resting?'쉬는 중':k==='one'?'병실에서 기다리는 중':'수로를 살피는 중');
 for(const row of v.stats){const n=Math.max(0,Math.min(100,Math.round(Number(s[row.dataset.stat])||0)));row.querySelector('b').textContent=String(n);row.querySelector('[role="progressbar"]').setAttribute('aria-valuenow',String(n));row.querySelector('.companion-meter-fill').style.width=n+'%'}
 v.rest.setAttribute('aria-pressed',String(!!s.resting));v.rest.querySelector('span:last-child').textContent=s.resting?(k==='one'?'조용히 깨우기':'휴식 마치기'):(k==='one'?'쉬게 하기':'휴식 지켜주기');updateProgress(k);updateWorld(k);
}
function updateWorld(k){
 if(k==='one'){updateWard();return;}
 const w=worlds[k].state,v=views[k],playing=!!w.game&&!w.game.completed;
 const pairLabels={eddieTalk:'에디와 이야기하는 중',eddieCake:'케이크를 나누는 중',eddieTug:'에디의 가운을 붙잡는 중',eddieCheck:'손목을 내미는 중',eddiePaper:'차트를 띄우는 중',eddieSit:'에디 곁에 앉는 중'};
 const poseLabel=w.pair?(w.pair.phase==='approach'?'에디에게 다가가는 중':pairLabels[w.pair.action]||'에디와 함께'):(config[k].poses[w.pose]||'주변을 살피는 중');
 if(v.pose.textContent!==poseLabel)v.pose.textContent=poseLabel;
 if(v.npc){
  const e=w.eddie,labels={idle:'조용히 곁을 지킵니다.',walk:'병실을 오가는 중',read:'차트를 살피는 중',check:'맥박을 확인하는 중',offer:'케이크를 받는 중',sit:'아이 곁에 앉아 있습니다.',reach:'떠오른 차트를 붙잡는 중',blink:'잠시 눈을 감습니다.'};
  const status=w.pair?.phase==='approach'?'아이에게 다가가는 중':w.pair?pairLabels[w.pair.action]||'아이와 함께 있습니다.':labels[e?.pose]||'병실에 함께 있습니다.';
  if(v.npc.textContent!==status)v.npc.textContent=status;
 }

 v.auto.setAttribute('aria-pressed',String(w.auto));v.auto.textContent='자유 산책 '+(w.auto?'ON':'OFF');v.game.hidden=!playing;if(playing)v.gameCount.textContent=(w.game.total-w.game.remaining)+' / '+w.game.total;
 const targets=[];if(playing)for(const t of w.game.targets)if(!t.collected)targets.push({type:'game',...t});for(const t of w.collectibles)targets.push({type:'collectible',...t});
 const signature=targets.map(t=>t.type+':'+t.id+':'+t.x+':'+t.y).join('|');
 if(signature!==v.targetKey){
  const focused=document.activeElement?.dataset?.targetId;v.targetKey=signature;v.targets.replaceChildren();
  for(const t of targets){const b=document.createElement('button');b.type='button';b.className='companion-world-target';b.dataset.worldTarget=t.type;b.dataset.targetId=t.id;const item=Care.collections[k].find(i=>i.id===t.id),index=(w.game?.targets.findIndex(i=>i.id===t.id)??0)+1;b.setAttribute('aria-label',t.type==='game'?(k==='one'?'별 조각 ':'음파 ')+index+' 맞추기':(item?.name||'발견한 물건')+' 줍기');b.style.left=(t.x/World.width*100)+'%';b.style.top=(t.y/World.height*100)+'%';v.targets.append(b)}
  if(focused&&active===k){const next=[...v.targets.children].find(b=>b.dataset.targetId===focused)||v.targets.firstElementChild;if(next)next.focus({preventScroll:true});else v.scene.focus({preventScroll:true})}
 }
 if(!v.toast.hidden&&Date.now()>v.toastUntil)v.toast.hidden=true;
}
function selectWardRoutine(id){
 if(active!=='one')return false;
 const world=worlds.one,result=id===null?world.setClockMode?.('live'):world.setRoutine?.(id);
 if(!result||result.accepted===false)return false;
 world.tick(0,models.one.state,{motion:motionEnabled()});updateWard();paint('one');save('one');cue('soft');
 const chosen=wardRoutines.find(r=>r.id===world.state.routine?.id);
 speak(id===null?'현재 한국 시간의 일과로 돌아왔습니다.':(chosen?wardRoutineRange(chosen)+' '+chosen.label:'선택한 시간대')+'로 이동했습니다.');
 return true;
}
function updateWardSchedule(w,v,routine){
 const override=w.clockMode==='routine',chosen=wardRoutines.find(r=>r.id===routine.id),clock=Number.isFinite(routine.hour)?String(routine.hour).padStart(2,'0')+':'+String(routine.minute||0).padStart(2,'0'):timeLabel(Date.now());
 const signature=[override,routine.id,clock].join('|');if(v.scheduleKey===signature)return;v.scheduleKey=signature;
 v.scheduleNow.hidden=!override;
 v.scheduleStatus.textContent=override?(chosen?wardRoutineRange(chosen)+' · '+chosen.label:'선택한 시간대')+' 선택 중':'현재 '+clock+' · '+(chosen?.label||'병실의 하루');
 for(const button of v.scheduleButtons){
  const selected=button.dataset.wardRoutine===routine.id,marker=button.querySelector('[data-ward-routine-marker]');button.setAttribute('aria-pressed',String(selected));
  if(selected&&!override)button.setAttribute('aria-current','time');else button.removeAttribute('aria-current');
  marker.hidden=!selected;marker.textContent=override?'선택':'지금';
 }
}
function updateWard(){
 const w=worlds.one.state,v=views.one;if(!v)return;
 const routine=w.routine||{},override=w.clockMode==='routine',clock=(override?'선택 ':'')+(Number.isFinite(routine.hour)?String(routine.hour).padStart(2,'0')+':'+String(routine.minute||0).padStart(2,'0'):timeLabel(Date.now()))+' · '+(routine.label||'병실의 하루');
 if(v.clockKey!==clock){v.clockKey=clock;v.clock.textContent=clock;v.clock.title=override?'선택한 시간대의 병실':'한국 시간 · Asia/Seoul';}
 panels.one.dataset.clockMode=override?'routine':'live';updateWardSchedule(w,v,routine);
 panels.one.dataset.routine=routine.id||'';panels.one.dataset.story=w.story?.id||'';panels.one.dataset.contact=w.contact?.type||'';panels.one.dataset.contactPhase=w.contact?.phase||'';
 const bounds=Art.actorBounds?.('one',w,w.time)||{},fallback={one:{x:w.x-65,y:w.y-232,width:130,height:232},eddie:{x:(w.eddie?.x||535)-65,y:(w.eddie?.y||400)-256,width:130,height:256}};
 for(const who of ['ai','eddie']){
  const box=bounds[who==='ai'?'one':'eddie']||fallback[who==='ai'?'one':'eddie'],button=v.actors[who];
  button.style.left=(box.x/World.width*100)+'%';button.style.top=(box.y/World.height*100)+'%';button.style.width=(box.width/World.width*100)+'%';button.style.height=(box.height/World.height*100)+'%';button.style.zIndex=(who==='ai'?(w.y>=(w.eddie?.y||400)):((w.eddie?.y||400)>w.y))?'4':'3';
  const message=(w.bubbles||[]).find(b=>b.who===who),bubble=v.bubbles[who];
  bubble.hidden=!message?.text;
  if(message?.text){if(bubble.textContent!==message.text)bubble.textContent=message.text;bubble.style.left=Math.max(24,Math.min(76,(box.x+box.width/2)/World.width*100))+'%';bubble.style.top=Math.max(23,(box.y-8)/World.height*100)+'%';}
 }
 const points=Art.wardInteractionPoints?.(w,w.time)||{hug:{x:w.eddie?.x||535,y:(w.eddie?.y||400)-115},hand:{x:w.x+(w.facing||1)*42,y:w.y-105}};
 for(const [id,size] of [['hug',[84,72]],['hand',[68,58]]]){
  const point=points[id],button=v.contacts[id];if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)){button.hidden=true;continue;}
  button.hidden=false;button.style.left=Math.max(0,Math.min(World.width-size[0],point.x-size[0]/2))/World.width*100+'%';button.style.top=Math.max(0,Math.min(World.height-size[1],point.y-size[1]/2))/World.height*100+'%';button.style.width=size[0]/World.width*100+'%';button.style.height=size[1]/World.height*100+'%';
 }
 const text=(w.bubbles||[]).map(b=>(b.who==='eddie'?'에디: ':'아이: ')+b.text).join(' ');
 if(text!==v.bubbleKey){v.bubbleKey=text;if(text&&active==='one')speak(text);}
}
function processEvents(k){
 if(k==='one'){worlds[k].drain();updateWard();return;}
 for(const event of worlds[k].drain()){const type=event.type==='gameComplete'?'minigame':event.type==='collect'?'collect':null;if(!type)continue;const result=models[k].reward(type,event.id,Date.now());if(result)remember(k,result)}
 update(k);
}
function act(k,action){
 if(k==='one'){
  if(active!==k)return;const result=worlds[k].command(action,models[k].state);if(result?.accepted===false)return;
  worlds[k].tick(0,models[k].state,{motion:motionEnabled()});updateWard();paint(k);save(k);cue('soft');return;
 }
 if(active!==k)return;const result=models[k].act(action,Date.now());if(!result)return;
 const visual=result.visualAction||result.action||action;
 if(action!==(k==='one'?'play':'echo')&&worlds[k].state.game)worlds[k].cancelGame();
 worlds[k].command(visual,models[k].state);worlds[k].tick(0,models[k].state,{motion:motionEnabled()});
 feedbacks[k]={action:visual,started:worlds[k].state.time,until:worlds[k].state.time+6,expires:Date.now()+6000};remember(k,result);update(k);paint(k);save(k);
 cue(action==='rest'?(models[k].state.resting?'sleep':'wake'):(action==='cake'||action==='feed'||action==='eddieCake')?'feed':action==='play'||action==='echo'?'play':k==='omega'?'charge':'soft');
}
function updateMotion(){for(const k of roomKinds){const b=panels[k].querySelector('[data-room-motion]');b.setAttribute('aria-pressed',String(motionEnabled()));b.textContent=k==='one'?(reduced.matches?'고요히 보기':motion?'멈춤':'재생'):(reduced.matches?'움직임 줄임':'움직임 '+(motion?'ON':'OFF'));b.disabled=reduced.matches;b.title=reduced.matches?'기기의 동작 줄이기 설정을 따릅니다.':'장면의 움직임을 켜거나 끕니다.';b.setAttribute('aria-label',motionEnabled()?'병실 애니메이션 멈추기':'병실 애니메이션 재생하기');}}
function paint(k){if(!views[k]?.ctx)return;const f=feedbacks[k],w=worlds[k].state;Art.draw(views[k].ctx,k,models[k].state,w.time,f&&Date.now()<f.expires?f:null,w)}
function canRender(){return active!=='agi'&&!document.hidden&&visible&&!document.body.classList.contains('reader-active')}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0;lastPaint=0}
function frame(now){
 raf=0;if(!canRender()||!motionEnabled())return;
 const dt=lastFrame?Math.min(.12,(now-lastFrame)/1000):0;lastFrame=now;worlds[active].tick(dt,models[active].state,{motion:true});
 if(now-lastPaint>=33){paint(active);updateWorld(active);lastPaint=now}raf=requestAnimationFrame(frame);
}
function syncAnimation(){
 stop();const nextAGI=active==='agi'&&!document.hidden&&visible&&!document.body.classList.contains('reader-active');
 if(nextAGI!==agiActive){agiActive=nextAGI;window.AGIPet?.setRoomActive?.(agiActive)}
 if(canRender()){worlds[active].tick(0,models[active].state,{motion:motionEnabled()});updateWorld(active);paint(active);if(motionEnabled())raf=requestAnimationFrame(frame)}
}
function select(k,{announceChange=true}={}){
 if(!kinds.includes(k))return;if(active!=='agi'&&models[active])save(active);stop();active=k;host.dataset.companionRoom=k;
 for(const tab of tabs){const selected=tab.dataset.companionTab===k;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1}
 for(const name of kinds)panels[name].hidden=name!==k;
 if(resetButton){resetButton.hidden=k==='one';const label=k==='agi'?'대화 초기화':(k==='one'?'더 원':'오메가')+' 돌봄 초기화';resetButton.title=label;resetButton.setAttribute('aria-label',label)}
 if(k!=='agi'){models[k].tick(Date.now());worlds[k].tick(0,models[k].state,{motion:motionEnabled()});processEvents(k);update(k);save(k);paint(k)}
 if(announceChange)speak(k==='agi'?'AGI 관리실을 열었습니다.':config[k].title+(k==='one'?'을':'를')+' 열었습니다.');saveUI();syncAnimation();
}
function updateAssets(){for(const k of roomKinds){const v=views[k],ready=Art.ready(k);v.loading.hidden=ready;if(!ready&&!assetsLoading){v.loading.querySelector('span').textContent='도트를 불러오지 못했습니다.';v.loading.querySelector('button').hidden=false}paint(k)}}
function loadArt(){
 if(assetsLoading)return;assetsLoading=true;
 for(const k of roomKinds){views[k].loading.querySelector('span').textContent='도트를 불러오는 중';views[k].loading.querySelector('button').hidden=true}
 Promise.resolve().then(()=>Art.load()).catch(()=>{}).finally(()=>{assetsLoading=false;updateAssets()});
}
tablist.addEventListener('click',e=>{const tab=e.target.closest('[data-companion-tab]');if(tab)select(tab.dataset.companionTab)});
tablist.addEventListener('keydown',e=>{
 if(!e.target.closest('[data-companion-tab]'))return;const current=kinds.indexOf(active);let next;
 if(e.key==='ArrowRight')next=(current+1)%3;else if(e.key==='ArrowLeft')next=(current+2)%3;else if(e.key==='Home')next=0;else if(e.key==='End')next=2;else return;
 e.preventDefault();select(kinds[next]);tabs[next].focus({preventScroll:true});
});
resetButton?.addEventListener('click',e=>{
 if(active==='agi')return;e.preventDefault();e.stopImmediatePropagation();const k=active,name=k==='one'?'더 원':'오메가';
 if(!window.confirm(name+'의 돌봄 상태, 수집품, 진행도와 최근 기록을 처음으로 되돌릴까요?'))return;
 models[k].reset(Date.now());worlds[k].reset();logs[k]=[];feedbacks[k]=null;update(k);setLog(k);save(k);paint(k);speak(name+'의 돌봄 기록을 초기화했습니다.');
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k of roomKinds)save(k)}else if(active!=='agi'){models[active].tick(Date.now());update(active)}syncAnimation()});
window.addEventListener('pagehide',()=>{stop();for(const k of roomKinds)save(k);saveUI()});window.addEventListener('pageshow',syncAnimation);window.addEventListener('hashchange',()=>setTimeout(syncAnimation,0));
if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);syncAnimation()},{rootMargin:'120px'});observer.observe(host)}
if(typeof MutationObserver==='function'){const observer=new MutationObserver(syncAnimation);observer.observe(document.body,{attributes:true,attributeFilter:['class']})}
if(reduced.addEventListener)reduced.addEventListener('change',()=>{updateMotion();syncAnimation()});
setInterval(()=>{
 if(!canRender())return;models[active].tick(Date.now());processEvents(active);update(active);
 if(!motionEnabled()){worlds[active].tick(0,models[active].state,{motion:false});paint(active)}
 if(Date.now()-lastSave>15000){save(active);lastSave=Date.now()}
},1000);
host.classList.add('companion-rooms-ready');updateMotion();select(active,{announceChange:false});loadArt();
})();
