/* CITYNET companion rooms: direct scenes, a selectable ward day, and Omega's visitor. */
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
let active=kinds.includes(savedUI.active)?savedUI.active:'agi',visible=true,raf=0,lastFrame=0,lastPaint=0,lastSave=0,agiActive=true;
const assetStates=Object.fromEntries(roomKinds.map(k=>[k,{requested:false,loading:false,error:false,promise:null}]));
const models={},worlds={},logs={},views={},feedbacks={};
const announce=document.getElementById('companion-room-announcement'),resetButton=document.getElementById('mew-reset');
const config={one:{title:'더 원의 병실'},omega:{title:'오메가의 하수도'}};
const originalWard=!!(window.CityWardOriginalFrames||window.CityWardStories?.originalSourceRevision);
const nativeWard=!!window.CityWardStories?.nativeMotionRevision;
const originalOnlyWard=originalWard&&!nativeWard;
function timeLabel(at){try{return new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'}).format(at)}catch{return ''}}
function speak(text){if(announce)announce.textContent=text}
function saveUI(){write(UI_KEY,{...savedUI,active,motion})}
function save(k){return write(key(k),{version:2,model:models[k].snapshot(),world:worlds[k].snapshot(),log:logs[k]})}
function cue(name){window.AGIPet?.playCompanionCue?.(name)}
const wardHotspots=[
 ['bed','침대에서 함께 쉬기',60,260,260,100],['window','창가에서 함께 시간 보내기',70,50,280,170],
 ['books','책을 함께 읽기',640,230,110,80],['tea','차와 케이크 나누기',550,265,80,80],
 ['clock','일과에 맞춰 함께하기',410,40,44,44],['plant','화분 돌보기',638,174,40,44],
 ['radio','함께 음악 듣기',690,186,52,40],['desk','에디의 차트를 함께 보기',478,216,80,58],
 ['blooddraw','의료용 트레이: 채혈받기',686,344,70,40]
].filter(([id])=>!originalOnlyWard||id!=='radio').map(row=>{
 if(!originalOnlyWard)return row;
 const [id,label,...rect]=row;
 return [id==='blooddraw'?'desk':id,({bed:'침대에서 쉬기',books:'책 읽기',tea:'차와 케이크',clock:'에디가 시계 확인하기',desk:'에디의 진료 기록',blooddraw:'의료용 트레이: 진료 기록 보기'})[id]||label,...rect];
});
const wardRoutineDetails={
 dawn:{label:'기상 준비',description:'기지개와 세면. 커튼을 걷고 아침빛을 맞습니다.'},
 morning:{label:'아침 식사',description:'아침을 먹고 물을 마시며, 에디와 하루를 시작합니다.'},
 rounds:{label:'오전 회진',description:'맥박과 체온 확인, 채혈과 진료. 에디가 상태를 살핍니다.'},
 lunch:{label:'점심과 낮잠',description:'점심 뒤에는 책을 읽거나, 곁에 앉아 잠깐 쉽니다.'},
 afternoon:{label:'차와 케이크',description:'간식, 종이접기, 장난과 염동력 놀이를 함께합니다.'},
 evening:{label:'저녁과 음악',description:'저녁 식사와 창가의 대화. 음악에 맞춰 움직이기도 합니다.'},
 bedtime:{label:'취침 준비',description:'책을 덮고 머리를 빗은 뒤, 조명을 낮추고 쉽니다.'},
 night:{label:'수면과 야간 돌봄',description:'아이가 잠든 동안 에디가 곁을 지키고 조용히 돌봅니다.'}
};
if(originalWard)Object.assign(wardRoutineDetails,{
 dawn:{label:'기상 준비',description:'기지개를 켜고, 에디는 조명을 살피며 아침을 준비합니다.'},
 morning:{label:'아침',description:'물을 마시고 머리를 빗으며, 화분과 책을 돌봅니다.'},
 rounds:{label:'오전 회진',description:'에디가 차트를 쓰고 청진기와 진료 도구를 정돈합니다.'},
 lunch:{label:'간식과 휴식',description:'차와 케이크를 즐긴 뒤 책을 읽거나 잠깐 쉽니다.'},
 afternoon:{label:'오후의 병실',description:'그림, 종이접기, 공놀이와 염동력 놀이를 합니다.'},
 evening:{label:'저녁',description:'책과 그림을 정리하고 차를 마시며 쉽니다.'},
 bedtime:{label:'취침 준비',description:'책을 읽고 머리를 빗은 뒤, 조명을 낮추고 쉽니다.'},
 night:{label:'조용한 밤',description:'아이가 쉬는 동안 에디가 기록과 조명을 살핍니다.'}
});
if(nativeWard)Object.assign(wardRoutineDetails,{
 dawn:{label:'기상 준비',description:'기지개를 켜고 손을 내밀어 일으켜 주며 아침을 맞습니다.'},
 morning:{label:'아침',description:'차를 건네고 머리를 빗으며, 오늘의 이야기를 나눕니다.'},
 rounds:{label:'오전 회진',description:'맥박과 체온 확인, 청진과 채혈. 에디가 상태를 살핍니다.'},
 lunch:{label:'간식과 휴식',description:'차와 케이크를 나누고, 함께 책을 보거나 기대어 쉽니다.'},
 afternoon:{label:'오후의 병실',description:'종이접기, 손장난과 염동력 놀이를 함께합니다.'},
 evening:{label:'저녁과 음악',description:'음악에 귀를 기울이고, 손을 잡거나 가볍게 춤을 춥니다.'},
 bedtime:{label:'취침 준비',description:'머리를 빗고 조용히 이야기하며 잠들 준비를 합니다.'},
 night:{label:'조용한 밤',description:'에디가 기록과 조명을 살피고, 곁에서 조용히 돌봅니다.'}
});
const wardRoutineFallback=[['dawn',5,7],['morning',7,9],['rounds',9,12],['lunch',12,14],['afternoon',14,17],['evening',17,20],['bedtime',20,23],['night',23,5]];
const wardRoutines=wardRoutineFallback.map(([id,from,to])=>Object.assign({id,from,to},(World.wardRoutines||[]).find(r=>r.id===id)||{},wardRoutineDetails[id]));
const wardRoutineRange=r=>String(r.from).padStart(2,'0')+':00–'+String(r.to).padStart(2,'0')+':00';
function wardScheduleMarkup(){return '<section class="companion-ward-schedule" aria-labelledby="companion-ward-schedule-title">'+
 '<div class="companion-ward-schedule-heading"><div><h4 id="companion-ward-schedule-title">더 원의 하루</h4><p class="companion-ward-schedule-status" data-ward-schedule-status></p></div><button type="button" class="companion-ward-now" data-ward-now hidden>현재 시간으로</button></div>'+
 '<p class="companion-ward-schedule-hint">시간대를 누르면 그 일과로 이동합니다. <span>한국 시간 기준</span></p>'+
 '<ol class="companion-ward-routines">'+wardRoutines.map(r=>'<li><button type="button" class="companion-ward-routine" data-ward-routine="'+r.id+'" aria-pressed="false" aria-controls="companion-ward-scene">'+
 '<span class="companion-ward-routine-time">'+wardRoutineRange(r)+'</span><span class="companion-ward-routine-copy"><span class="companion-ward-routine-title"><strong>'+r.label+'</strong><span class="companion-ward-routine-marker" data-ward-routine-marker hidden>선택</span></span><span class="companion-ward-routine-description">'+r.description+'</span></span></button></li>').join('')+'</ol></section>';}
function wardMarkup(){return '<div class="companion-room-top companion-ward-top"><div class="companion-ward-heading"><h3 class="companion-room-title">아이와 에디의 병실</h3><span class="companion-ward-clock" data-ward-clock></span></div><div class="companion-ward-toolbar"><button type="button" class="companion-ward-next" data-ward-next aria-label="아이와 에디의 다른 행동 보기">다른 행동</button><button type="button" class="companion-motion" data-room-motion aria-pressed="true">멈춤</button></div></div>'+
 '<div class="companion-scene companion-ward-scene" id="companion-ward-scene" tabindex="0" role="group" aria-label="'+(originalOnlyWard?'아이와 에디가 함께 지내는 병실. 인물을 눌러 부르거나 책장, 찻잔, 침대와 진료 기록을 눌러 일과를 볼 수 있습니다.':'아이와 에디가 함께 지내는 병실. 에디의 몸을 누르면 포옹, 아이의 손을 누르면 손잡기, 의료용 트레이를 누르면 채혈 장면이 이어집니다.')+' 방향키로 이동하고 Enter 키로 말을 걸 수 있습니다."><canvas width="'+World.width+'" height="'+World.height+'" aria-hidden="true"></canvas>'+
 '<div class="companion-ward-objects">'+wardHotspots.map(([id,label,x,y,w,h])=>'<button type="button" class="companion-ward-hotspot" data-ward-trigger="'+id+'" aria-label="'+label+'" style="left:'+x/8+'%;top:'+y/4.64+'%;width:'+w/8+'%;height:'+h/4.64+'%"></button>').join('')+'</div>'+
 '<button type="button" class="companion-ward-actor" data-ward-trigger="ai" aria-label="아이에게 말 걸기"></button><button type="button" class="companion-ward-actor" data-ward-trigger="eddie" aria-label="에디 부르기"></button>'+
 (originalOnlyWard?'':'<button type="button" class="companion-ward-contact" data-ward-trigger="hug" aria-label="에디와 포옹하기" title="포옹하기"></button><button type="button" class="companion-ward-contact" data-ward-trigger="hand" aria-label="아이와 에디 손잡기" title="손잡기"></button>')+
 '<div class="companion-ward-bubbles" aria-hidden="true"><div class="companion-ward-bubble" data-ward-bubble="ai" hidden></div><div class="companion-ward-bubble" data-ward-bubble="eddie" hidden></div></div>'+
 '<div class="companion-loading" data-room-loading><span>도트를 불러오는 중</span><button type="button" data-room-reload hidden>다시 불러오기</button></div></div>'+wardScheduleMarkup();}
function omegaMarkup(){return '<div class="companion-room-top companion-omega-top"><h3 class="companion-room-title">오메가의 하수도</h3><button type="button" class="companion-motion" data-room-motion aria-pressed="true">멈춤</button></div>'+
 '<div class="companion-scene companion-omega-scene" id="companion-omega-scene" tabindex="0" role="group" aria-label="오메가가 지내는 하수도. 오메가와 아이, 배관과 사다리 등 장면 속 대상을 누를 수 있습니다. 방향키로 이동하고 Enter 키로 다른 행동을 시작합니다."><canvas width="'+World.width+'" height="'+World.height+'" aria-hidden="true"></canvas>'+
 '<div class="companion-omega-objects">'+(World.areas.omega||[]).map(a=>'<button type="button" class="companion-omega-hotspot" data-omega-trigger="'+a.action+'" aria-label="'+a.label+'" style="left:'+a.x/World.width*100+'%;top:'+a.y/World.height*100+'%;width:'+a.w/World.width*100+'%;height:'+a.h/World.height*100+'%"></button>').join('')+'</div>'+
 '<button type="button" class="companion-omega-actor" data-omega-actor="omega" data-omega-trigger="random" aria-label="오메가의 다른 행동 보기"></button><button type="button" class="companion-omega-actor" data-omega-actor="ai" data-omega-trigger="together" aria-label="아이와 오메가 함께 있기" hidden></button>'+
 '<span class="companion-omega-status" data-omega-status aria-hidden="true"></span><div class="companion-omega-bubbles" aria-hidden="true"><div class="companion-omega-bubble" data-omega-bubble="omega" hidden></div><div class="companion-omega-bubble" data-omega-bubble="ai" hidden></div></div>'+
 '<div class="companion-loading" data-room-loading><span>도트를 불러오는 중</span><button type="button" data-room-reload hidden>다시 불러오기</button></div></div>'+
 '<div class="companion-omega-controls"><div class="companion-omega-main-actions"><button type="button" class="companion-omega-summon" data-omega-toggle aria-pressed="false" aria-expanded="false" aria-controls="companion-omega-pair-actions">더 원 부르기</button><button type="button" class="companion-omega-random" data-omega-action="random">다른 행동</button></div>'+
 '<div class="companion-omega-pair-actions" id="companion-omega-pair-actions" role="group" aria-label="아이와 오메가의 행동" hidden>'+[['feed','밥 주기'],['attack','공격하기'],['chase','쫓고 쫓기기'],['together','함께 있기']].map(([id,label])=>'<button type="button" data-omega-action="'+id+'">'+label+'</button>').join('')+'</div></div>';}
for(const k of roomKinds){
 const saved=read(key(k));models[k]=Care.create(k,saved?.model||null,Date.now());worlds[k]=World.create(k,saved?.world||null);worlds[k].tick(0,models[k].state,{motion:motionEnabled()});
 logs[k]=Array.isArray(saved?.log)?saved.log.filter(x=>x&&typeof x.caption==='string'&&x.caption.length<=1800&&Number.isFinite(x.at)&&x.at>0&&x.at<8640000000000000).slice(0,8):[];
 const p=panels[k];p.dataset.kind=k;p.innerHTML=k==='one'?wardMarkup():omegaMarkup();
 const canvas=p.querySelector('canvas');
 // Keep the original drawings detailed while the room and its hit targets retain
 // their 800 x 464 logical coordinates. Omega keeps its existing pixel buffer.
 if(k==='one'&&originalWard){canvas.width=World.width*2;canvas.height=World.height*2;}
 const ctx=canvas.getContext('2d',{alpha:false});
 if(ctx&&k==='one'&&originalWard)ctx.setTransform(2,0,0,2,0,0);
 views[k]={canvas,ctx,scene:p.querySelector('.companion-scene'),loading:p.querySelector('[data-room-loading]')};
 if(k==='one')Object.assign(views[k],{clock:p.querySelector('[data-ward-clock]'),actors:{ai:p.querySelector('[data-ward-trigger="ai"]'),eddie:p.querySelector('[data-ward-trigger="eddie"]')},contacts:{hug:p.querySelector('[data-ward-trigger="hug"]'),hand:p.querySelector('[data-ward-trigger="hand"]')},bubbles:{ai:p.querySelector('[data-ward-bubble="ai"]'),eddie:p.querySelector('[data-ward-bubble="eddie"]')},scheduleStatus:p.querySelector('[data-ward-schedule-status]'),scheduleButtons:[...p.querySelectorAll('[data-ward-routine]')],scheduleNow:p.querySelector('[data-ward-now]'),scheduleKey:'',bubbleKey:'',clockKey:''});
 if(k==='omega')Object.assign(views[k],{summon:p.querySelector('[data-omega-toggle]'),pairActions:p.querySelector('.companion-omega-pair-actions'),status:p.querySelector('[data-omega-status]'),actors:{omega:p.querySelector('[data-omega-actor="omega"]'),ai:p.querySelector('[data-omega-actor="ai"]')},bubbles:{omega:p.querySelector('[data-omega-bubble="omega"]'),ai:p.querySelector('[data-omega-bubble="ai"]')},bubbleKey:'',presence:null});
 update(k);
 p.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button||!p.contains(button))return;
  if(button.hasAttribute('data-room-motion')){motion=!motion;saveUI();updateMotion();syncAnimation();return}
  if(button.hasAttribute('data-room-reload')){loadArt(k);return}
  if(k==='one'&&button.dataset.wardRoutine){selectWardRoutine(button.dataset.wardRoutine);return}
  if(k==='one'&&button.hasAttribute('data-ward-now')){if(selectWardRoutine(null)){views.one.scheduleButtons.find(b=>b.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true})}return}
  if(k==='one'&&button.hasAttribute('data-ward-next')){act(k,'next');return}
  if(button.dataset.wardTrigger){act(k,button.dataset.wardTrigger);return}
  if(k==='omega'&&button.hasAttribute('data-omega-toggle')){act(k,worlds.omega.state.ai?.present?'dismiss':'summon');return}
  if(k==='omega'&&(button.dataset.omegaAction||button.dataset.omegaTrigger)){const action=button.dataset.omegaTrigger==='feed'&&!worlds.omega.state.ai?.present?'eat':button.dataset.omegaAction||button.dataset.omegaTrigger;act(k,action);return}
 });
 const scene=views[k].scene;
 scene.addEventListener('click',e=>{
  if(e.target.closest('button')||active!==k)return;
  const rect=scene.getBoundingClientRect();if(rect.width<=0||rect.height<=0)return;
  const x=(e.clientX-rect.left)/rect.width*World.width,y=(e.clientY-rect.top)/rect.height*World.height,hit=worlds[k].tap(x,y);
  if(hit?.consumed){processEvents(k);updateWorld(k);paint(k);save(k);cue('soft');return}
  if(hit?.action){act(k,hit.action);return}
  if(worlds[k].moveTo(x,y)){worlds[k].tick(0,models[k].state,{motion:motionEnabled()});updateWorld(k);paint(k);save(k)}
 });
 scene.addEventListener('keydown',e=>{
  if(e.target!==scene||active!==k)return;
  const directions={ArrowLeft:[-65,0],ArrowRight:[65,0],ArrowUp:[0,-30],ArrowDown:[0,30]};
  if(directions[e.key]){e.preventDefault();const w=worlds[k].state,[dx,dy]=directions[e.key];if(worlds[k].moveTo(w.x+dx,w.y+dy)){worlds[k].tick(0,models[k].state,{motion:motionEnabled()});updateWorld(k);paint(k);save(k)}return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();act(k,k==='one'?'talk':'random')}
 });
}
function update(k){if(k==='one')updateWard();else updateOmega();}
function updateWorld(k){if(k==='one')updateWard();else updateOmega();}
function updateOmega(){
 const w=worlds.omega.state,v=views.omega;if(!v)return;
 const present=!!w.ai?.present,panel=panels.omega;
 if(v.presence!==present){
  if(!present&&(v.pairActions.contains(document.activeElement)||document.activeElement===v.actors.ai))v.summon.focus({preventScroll:true});
  v.presence=present;v.summon.textContent=present?'아이 돌려보내기':'더 원 부르기';v.summon.setAttribute('aria-pressed',String(present));v.summon.setAttribute('aria-expanded',String(present));v.pairActions.hidden=!present;
 }
 panel.dataset.aiPresent=String(present);panel.dataset.story=w.story?.id||'';panel.dataset.motion=w.sprite?.type||w.pose||'';
 const status=w.story?.label||(present?'아이와 함께':'수로의 울림을 듣는 중');if(v.status.textContent!==status)v.status.textContent=status;
 const bounds=(Art.ready('omega')?Art.actorBounds?.('omega',w,w.time):null)||{},fallback={omega:{x:w.x-150,y:w.y-240,width:300,height:240},ai:{x:(w.ai?.x||540)-55,y:(w.ai?.y||400)-205,width:110,height:205}};
 for(const who of ['omega','ai']){
  const button=v.actors[who],bubble=v.bubbles[who],shown=who==='omega'||present;button.hidden=!shown;
  if(!shown){bubble.hidden=true;bubble.textContent='';continue}
  const box=bounds[who]||fallback[who];
  button.style.left=Math.max(0,box.x)/World.width*100+'%';button.style.top=Math.max(0,box.y)/World.height*100+'%';button.style.width=Math.min(World.width-Math.max(0,box.x),box.width)/World.width*100+'%';button.style.height=Math.min(World.height-Math.max(0,box.y),box.height)/World.height*100+'%';
  button.style.zIndex=who==='ai'?'4':'3';
  const message=(w.bubbles||[]).find(b=>b.who===who);bubble.hidden=!message?.text;
  if(message?.text){if(bubble.textContent!==message.text)bubble.textContent=message.text;bubble.style.left=Math.max(24,Math.min(76,(box.x+box.width/2)/World.width*100))+'%';bubble.style.top=Math.max(20,(box.y-10)/World.height*100)+'%'}
 }
 const text=(w.bubbles||[]).filter(b=>b.who!=='ai'||present).map(b=>(b.who==='ai'?'아이: ':'오메가: ')+b.text).join(' ');
 if(text!==v.bubbleKey){v.bubbleKey=text;if(text&&active==='omega')speak(text);}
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
 const bounds=(Art.ready('one')?Art.actorBounds?.('one',w,w.time):null)||{},fallback={one:{x:w.x-65,y:w.y-232,width:130,height:232},eddie:{x:(w.eddie?.x||535)-65,y:(w.eddie?.y||400)-256,width:130,height:256}};
 for(const who of ['ai','eddie']){
  const box=bounds[who==='ai'?'one':'eddie']||fallback[who==='ai'?'one':'eddie'],button=v.actors[who];
  button.style.left=(box.x/World.width*100)+'%';button.style.top=(box.y/World.height*100)+'%';button.style.width=(box.width/World.width*100)+'%';button.style.height=(box.height/World.height*100)+'%';button.style.zIndex=(who==='ai'?(w.y>=(w.eddie?.y||400)):((w.eddie?.y||400)>w.y))?'4':'3';
  const message=(w.bubbles||[]).find(b=>b.who===who),bubble=v.bubbles[who];
  bubble.hidden=!message?.text;
  if(message?.text){if(bubble.textContent!==message.text)bubble.textContent=message.text;bubble.style.left=Math.max(24,Math.min(76,(box.x+box.width/2)/World.width*100))+'%';bubble.style.top=Math.max(23,(box.y-8)/World.height*100)+'%';}
 }
 const points=(Art.ready('one')?Art.wardInteractionPoints?.(w,w.time):null)||{hug:{x:w.eddie?.x||535,y:(w.eddie?.y||400)-115},hand:{x:w.x+(w.facing||1)*42,y:w.y-105}};
 for(const [id,size] of [['hug',[84,72]],['hand',[68,58]]]){
 const point=points[id],button=v.contacts[id];if(!button)continue;if(originalOnlyWard||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)){button.hidden=true;continue;}
  button.hidden=false;button.style.left=Math.max(0,Math.min(World.width-size[0],point.x-size[0]/2))/World.width*100+'%';button.style.top=Math.max(0,Math.min(World.height-size[1],point.y-size[1]/2))/World.height*100+'%';button.style.width=size[0]/World.width*100+'%';button.style.height=size[1]/World.height*100+'%';
 }
 const text=(w.bubbles||[]).map(b=>(b.who==='eddie'?'에디: ':'아이: ')+b.text).join(' ');
 if(text!==v.bubbleKey){v.bubbleKey=text;if(text&&active==='one')speak(text);}
}
function processEvents(k){worlds[k].drain();updateWorld(k);}
function act(k,action){
 if(active!==k)return;
 if(k==='one'&&originalOnlyWard){if(action==='blooddraw')action='desk';if(action==='radio')return;}
 const result=worlds[k].command(action,models[k].state);if(result?.accepted===false)return;
 worlds[k].tick(0,models[k].state,{motion:motionEnabled()});processEvents(k);paint(k);save(k);cue(k==='omega'&&action==='feed'?'feed':'soft');
 if(k==='omega'&&(action==='summon'||action==='dismiss'))speak(action==='summon'?'아이가 하수도에 왔습니다.':'아이가 병실로 돌아갔습니다.');
 if(k==='one'&&action==='next')speak(worlds.one.state.story?.label||'다른 행동을 시작합니다.');
}
function updateMotion(){for(const k of roomKinds){const b=panels[k].querySelector('[data-room-motion]');b.setAttribute('aria-pressed',String(motionEnabled()));b.textContent=reduced.matches?'고요히 보기':motion?'멈춤':'재생';b.disabled=reduced.matches;b.title=reduced.matches?'기기의 동작 줄이기 설정을 따릅니다.':'장면의 움직임을 켜거나 끕니다.';b.setAttribute('aria-label',(k==='one'?'병실':'오메가')+(motionEnabled()?' 애니메이션 멈추기':' 애니메이션 재생하기'));}}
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
 if(resetButton){resetButton.hidden=k!=='agi';const label=k==='agi'?'대화 초기화':(k==='one'?'더 원':'오메가')+' 돌봄 초기화';resetButton.title=label;resetButton.setAttribute('aria-label',label)}
 if(k!=='agi'){models[k].tick(Date.now());worlds[k].tick(0,models[k].state,{motion:motionEnabled()});processEvents(k);update(k);save(k);paint(k);loadArt(k)}
 if(announceChange)speak(k==='agi'?'AGI 관리실을 열었습니다.':config[k].title+(k==='one'?'을':'를')+' 열었습니다.');saveUI();syncAnimation();
}
function updateAssets(k){
 const v=views[k],request=assetStates[k],ready=Art.ready(k);v.loading.hidden=ready;
 if(!ready){const failed=request.requested&&!request.loading&&request.error;v.loading.querySelector('span').textContent=failed?'도트를 불러오지 못했습니다.':'도트를 불러오는 중';v.loading.querySelector('button').hidden=!failed;}
 if(active===k){updateWorld(k);paint(k)}
}
function loadArt(k){
 if(!roomKinds.includes(k))return Promise.resolve(false);
 const request=assetStates[k];if(request.loading)return request.promise;
 if(Art.ready(k)){request.requested=true;request.error=false;updateAssets(k);return Promise.resolve(true)}
 request.requested=true;request.loading=true;request.error=false;updateAssets(k);
 request.promise=Promise.resolve().then(()=>Art.load(k)).then(()=>{request.error=!Art.ready(k);return !request.error;},()=>{request.error=true;return false;}).finally(()=>{request.loading=false;request.promise=null;updateAssets(k)});
 return request.promise;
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
 models[k].reset(Date.now());worlds[k].reset();logs[k]=[];feedbacks[k]=null;update(k);save(k);paint(k);speak(name+'의 돌봄 기록을 초기화했습니다.');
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
host.classList.add('companion-rooms-ready');updateMotion();select(active,{announceChange:false});
})();
