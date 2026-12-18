/* Released ward only. AGI remains mounted; the sewer is owned by room-access.js. */
(function(){
'use strict';
const host=document.getElementById('mewbot-agent'),Care=window.CityCompanionCare,World=window.CityCompanionWorld,Art=window.CityCompanionArt;
if(!host||!Care||!World||!Art)return;
const kinds=['agi','one'],roomKinds=['one'],tabs=[...host.querySelectorAll('[data-companion-tab]')],tablist=host.querySelector('.citynet-room-menu');
const panels=Object.fromEntries(kinds.map(k=>[k,document.getElementById('companion-'+k+'-panel')]));
if(tabs.length!==2||!tablist||kinds.some(k=>!panels[k]))return;
const UI_KEY='citynet-companion-ui-v1',key=k=>'citynet-companion-'+k+'-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const savedUI=read(UI_KEY)||{},reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let motion=typeof savedUI.motion==='boolean'?savedUI.motion:true;
const motionEnabled=()=>motion&&!reduced.matches;
let active=window.location?.hash==='#ward'?'one':kinds.includes(savedUI.active)?savedUI.active:'agi',visible=true,raf=0,lastFrame=0,lastPaint=0,lastSave=0,agiActive=true;
const assetStates=Object.fromEntries(roomKinds.map(k=>[k,{painted:false,requested:false,error:false,errorKey:null,promise:null}]));
let prefetching=null;const failedPrefetch=new Set();
const models={},worlds={},logs={},views={},feedbacks={};
const announce=document.getElementById('companion-room-announcement'),resetButton=document.getElementById('mew-reset');
const config={one:{title:'더 원의 병실'}};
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
 ['clock','일과에 맞춰 함께하기',410,40,44,44],['plant','화분 곁에서 함께 쉬기',638,174,40,44],
 ['radio','함께 음악 듣기',690,186,52,40],['desk','에디와 함께 진료받기',478,216,80,58],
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
 afternoon:{label:'오후의 병실',description:'종이를 주고받거나 손장난을 하고, 함께 몸을 움직입니다.'},
 evening:{label:'저녁과 음악',description:'음악에 귀를 기울이고, 손을 잡거나 가볍게 춤을 춥니다.'},
 bedtime:{label:'취침 준비',description:'머리를 빗고 조용히 이야기하며 잠들 준비를 합니다.'},
 night:{label:'조용한 밤',description:'곁에 기대거나 이마를 맞대며 조용히 함께 쉽니다.'}
});
const wardRoutineFallback=[['dawn',5,7],['morning',7,9],['rounds',9,12],['lunch',12,14],['afternoon',14,17],['evening',17,20],['bedtime',20,23],['night',23,5]];
const wardRoutines=wardRoutineFallback.map(([id,from,to])=>Object.assign({id,from,to},(World.wardRoutines||[]).find(r=>r.id===id)||{},wardRoutineDetails[id]));
const wardRoutineRange=r=>String(r.from).padStart(2,'0')+':00–'+String(r.to).padStart(2,'0')+':00';
const soloDescriptions={
 dawn:'기지개를 켜고 창밖을 내다봅니다.',
 morning:'머리를 빗고 화분에 물을 줍니다.',
 rounds:'책을 정리하며 회진을 기다립니다.',
 lunch:'케이크를 한 입 먹고 그림을 그립니다.',
 afternoon:'종이를 접거나 염동력으로 물건을 띄웁니다.',
 evening:'책장을 넘기며 음악에 귀를 기울입니다.',
 bedtime:'책을 정리하고 잠자리에 들 준비를 합니다.',
 night:'베개를 끌어안고 조용히 쉽니다.'
};
const soloLabels={bed:'침대에서 쉬기',window:'창가에서 쉬기',books:'책 읽기',tea:'간식 먹기',clock:'일과 보기',plant:'화분 돌보기',radio:'음악 듣기'};
function wardScheduleMarkup(){return '<section class="companion-ward-schedule" aria-labelledby="companion-ward-schedule-title">'+
 '<div class="companion-ward-schedule-heading"><div><h4 id="companion-ward-schedule-title">더 원의 하루</h4><p class="companion-ward-schedule-status" data-ward-schedule-status></p></div><button type="button" class="companion-ward-now" data-ward-now hidden>현재 시간으로</button></div>'+
 '<p class="companion-ward-schedule-hint">시간대를 누르면 그 일과로 이동합니다. <span>한국 시간 기준</span></p>'+
 '<ol class="companion-ward-routines">'+wardRoutines.map(r=>'<li><button type="button" class="companion-ward-routine" data-ward-routine="'+r.id+'" aria-pressed="false" aria-controls="companion-ward-scene">'+
 '<span class="companion-ward-routine-time">'+wardRoutineRange(r)+'</span><span class="companion-ward-routine-copy"><span class="companion-ward-routine-title"><strong>'+r.label+'</strong><span class="companion-ward-routine-marker" data-ward-routine-marker hidden>선택</span></span><span class="companion-ward-routine-description">'+r.description+'</span></span></button></li>').join('')+'</ol></section>';}
function wardMarkup(){return '<div class="companion-room-top companion-ward-top"><div class="companion-ward-heading"><h3 class="companion-room-title">더 원의 병실</h3><span class="companion-ward-clock" data-ward-clock></span></div><div class="companion-ward-toolbar"><button type="button" class="companion-ward-next" data-ward-visit aria-controls="companion-ward-scene">어사일럼 국장 호출</button><button type="button" class="companion-ward-next" data-ward-next aria-label="다른 행동 보기">다른 행동</button><button type="button" class="companion-motion" data-room-motion aria-pressed="true">멈춤</button></div></div>'+
 '<div class="companion-scene companion-ward-scene" id="companion-ward-scene" tabindex="0" role="group" aria-label="더 원의 병실"><canvas width="'+World.width+'" height="'+World.height+'" aria-hidden="true"></canvas>'+
 '<div class="companion-ward-objects">'+wardHotspots.map(([id,label,x,y,w,h])=>'<button type="button" class="companion-ward-hotspot" data-ward-trigger="'+id+'" aria-label="'+label+'" style="left:'+x/8+'%;top:'+y/4.64+'%;width:'+w/8+'%;height:'+h/4.64+'%"></button>').join('')+'</div>'+
 '<button type="button" class="companion-ward-actor" data-ward-trigger="ai" aria-label="아이에게 말 걸기"></button><button type="button" class="companion-ward-actor" data-ward-trigger="eddie" aria-label="에디에게 말 걸기"></button>'+
 (originalOnlyWard?'':'<button type="button" class="companion-ward-contact" data-ward-trigger="hug" aria-label="에디와 포옹하기" title="포옹하기"></button><button type="button" class="companion-ward-contact" data-ward-trigger="hand" aria-label="아이와 에디 손잡기" title="손잡기"></button>')+
 '<div class="companion-ward-bubbles" aria-hidden="true"><div class="companion-ward-bubble" data-ward-bubble="ai" hidden></div><div class="companion-ward-bubble" data-ward-bubble="eddie" hidden></div></div>'+
 '<div class="companion-loading" data-room-loading><span>도트를 불러오는 중</span><button type="button" data-room-reload hidden>다시 불러오기</button></div></div>'+wardScheduleMarkup();}
for(const k of roomKinds){
 const saved=read(key(k));models[k]=Care.create(k,saved?.model||null,Date.now());worlds[k]=World.create(k,saved?.world||null);worlds[k].tick(0,models[k].state,{motion:motionEnabled()});
 logs[k]=Array.isArray(saved?.log)?saved.log.filter(x=>x&&typeof x.caption==='string'&&x.caption.length<=1800&&Number.isFinite(x.at)&&x.at>0&&x.at<8640000000000000).slice(0,8):[];
 const p=panels[k];p.dataset.kind=k;p.innerHTML=wardMarkup();
 const canvas=p.querySelector('canvas');
 // Keep the original drawings detailed while the room and its hit targets retain
 // their 800 x 464 logical coordinates. Omega keeps its existing pixel buffer.
 if(k==='one'&&originalWard){canvas.width=World.width*2;canvas.height=World.height*2;}
 const ctx=canvas.getContext('2d',{alpha:false});
 if(ctx&&k==='one'&&originalWard)ctx.setTransform(2,0,0,2,0,0);
 views[k]={canvas,ctx,scene:p.querySelector('.companion-scene'),loading:p.querySelector('[data-room-loading]')};
 if(k==='one')Object.assign(views[k],{clock:p.querySelector('[data-ward-clock]'),actors:{ai:p.querySelector('[data-ward-trigger="ai"]'),eddie:p.querySelector('[data-ward-trigger="eddie"]')},contacts:{hug:p.querySelector('[data-ward-trigger="hug"]'),hand:p.querySelector('[data-ward-trigger="hand"]')},bubbles:{ai:p.querySelector('[data-ward-bubble="ai"]'),eddie:p.querySelector('[data-ward-bubble="eddie"]')},scheduleStatus:p.querySelector('[data-ward-schedule-status]'),scheduleButtons:[...p.querySelectorAll('[data-ward-routine]')],scheduleNow:p.querySelector('[data-ward-now]'),scheduleKey:'',bubbleKey:'',clockKey:''});
 update(k);
 p.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button||!p.contains(button))return;
  if(button.hasAttribute('data-ward-visit')){
   const world=worlds[k],present=!world.state.eddie.present;
   world.setEddiePresent(present);world.tick(0,models[k].state,{motion:motionEnabled()});
   processEvents(k);paint(k);save(k);cue('soft');
   speak(present?'에디를 호출했습니다.':'에디가 병실을 나갔습니다.');return;
  }
  if(button.hasAttribute('data-room-motion')){motion=!motion;saveUI();updateMotion();syncAnimation();return}
  if(button.hasAttribute('data-room-reload')){loadArt(k,true);return}
  if(k==='one'&&button.dataset.wardRoutine){selectWardRoutine(button.dataset.wardRoutine);return}
  if(k==='one'&&button.hasAttribute('data-ward-now')){if(selectWardRoutine(null)){views.one.scheduleButtons.find(b=>b.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true})}return}
  if(k==='one'&&button.hasAttribute('data-ward-next')){act(k,'next');return}
  if(button.dataset.wardTrigger){act(k,button.dataset.wardTrigger);return}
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
function update(){updateWard();}
function updateWorld(){updateWard();}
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
function updateVisit(v,present){
 if(v.visiting===present)return;
 v.visiting=present;
 panels.one.querySelector('[data-ward-visit]').textContent=present?'어사일럼 국장 보내기':'어사일럼 국장 호출';
 v.actors.eddie.hidden=!present;
 v.scene.setAttribute('aria-label',(present?'에디와 함께 있습니다. 에디의 몸을 누르면 포옹, 아이의 손을 누르면 손잡기, 의료용 트레이를 누르면 채혈 장면이 이어집니다.':'아이의 병실입니다. 어사일럼 국장 호출 버튼으로 국장을 부를 수 있습니다.')+' 방향키로 이동하고 Enter 키로 말을 걸 수 있습니다.');
 for(const [id,label] of wardHotspots){
  const button=v.scene.querySelector('[data-ward-trigger="'+id+'"]');
  button.hidden=!present&&!soloLabels[id];
  button.setAttribute('aria-label',present?label:soloLabels[id]||label);
 }
 for(const button of v.scheduleButtons){
  const id=button.dataset.wardRoutine;
  button.querySelector('.companion-ward-routine-description').textContent=present?wardRoutineDetails[id].description:soloDescriptions[id];
 }
}
function updateWard(){
 const w=worlds.one.state,v=views.one;if(!v)return;
 updateVisit(v,w.eddie.present);
 const routine=w.routine||{},override=w.clockMode==='routine',clock=(override?'선택 ':'')+(Number.isFinite(routine.hour)?String(routine.hour).padStart(2,'0')+':'+String(routine.minute||0).padStart(2,'0'):timeLabel(Date.now()))+' · '+(routine.label||'병실의 하루');
 if(v.clockKey!==clock){v.clockKey=clock;v.clock.textContent=clock;v.clock.title=override?'선택한 시간대의 병실':'한국 시간 · Asia/Seoul';}
 panels.one.dataset.clockMode=override?'routine':'live';updateWardSchedule(w,v,routine);
 panels.one.dataset.routine=routine.id||'';panels.one.dataset.story=w.story?.id||'';panels.one.dataset.contact=w.contact?.type||'';panels.one.dataset.contactPhase=w.contact?.phase||'';
 const bounds=(Art.readyForWorld(w)?Art.actorBounds?.('one',w,w.time):null)||{},fallback={one:{x:w.x-65,y:w.y-232,width:130,height:232},eddie:{x:(w.eddie?.x||535)-65,y:(w.eddie?.y||400)-256,width:130,height:256}};
 for(const who of ['ai','eddie']){
  const box=bounds[who==='ai'?'one':'eddie']||fallback[who==='ai'?'one':'eddie'],button=v.actors[who];
  button.style.left=(box.x/World.width*100)+'%';button.style.top=(box.y/World.height*100)+'%';button.style.width=(box.width/World.width*100)+'%';button.style.height=(box.height/World.height*100)+'%';button.style.zIndex=(who==='ai'?(w.y>=(w.eddie?.y||400)):((w.eddie?.y||400)>w.y))?'4':'3';
  const message=(w.bubbles||[]).find(b=>b.who===who),bubble=v.bubbles[who];
  bubble.hidden=!message?.text;
  if(message?.text){if(bubble.textContent!==message.text)bubble.textContent=message.text;bubble.style.left=Math.max(24,Math.min(76,(box.x+box.width/2)/World.width*100))+'%';bubble.style.top=Math.max(23,(box.y-8)/World.height*100)+'%';}
 }
 const points=(Art.readyForWorld(w)?Art.wardInteractionPoints?.(w,w.time):null)||{hug:{x:w.eddie?.x||535,y:(w.eddie?.y||400)-115},hand:{x:w.x+(w.facing||1)*42,y:w.y-105}};
 for(const [id,size] of [['hug',[84,72]],['hand',[68,58]]]){
 const point=points[id],button=v.contacts[id];if(!button)continue;if(!w.eddie.present||originalOnlyWard||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)){button.hidden=true;continue;}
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
 if(k==='one'&&action==='next')speak(worlds.one.state.story?.label||'다른 행동을 시작합니다.');
}
function updateMotion(){for(const k of roomKinds){const b=panels[k].querySelector('[data-room-motion]');b.setAttribute('aria-pressed',String(motionEnabled()));b.textContent=reduced.matches?'고요히 보기':motion?'멈춤':'재생';b.disabled=reduced.matches;b.title=reduced.matches?'기기의 동작 줄이기 설정을 따릅니다.':'장면의 움직임을 켜거나 끕니다.';b.setAttribute('aria-label',(k==='one'?'병실':'오메가')+(motionEnabled()?' 애니메이션 멈추기':' 애니메이션 재생하기'));}}
function artworkKey(k){
 const w=worlds[k].state,pair=window.CityWardSpritePlayer?.selection(w);
 if(pair)return 'pair:'+pair.type;
 if(window.CityWardReviewedFrames?.pairedOnly)return 'pair:forehead_rest:3';
 return (w.eddie.present?['one','eddie']:['one']).map(kind=>kind+':'+(window.CityActorSpritePlayer?.selection(kind,kind==='one'?w:w.eddie,w.time)?.clip||'missing')).join('|');
}
let warmedStory=null;
function warmActors(w,story){
 if(!story||warmedStory===w.story?.id)return;
 warmedStory=story.id;
 const player=window.CityActorSpritePlayer;
 if(!player)return;
 // Warm only this scene's sheets. The shared loader coalesces identical requests.
 for(const [key,kind] of [['ai','one'],['eddie','eddie']]){
  if(story.soloActor&&story.soloActor!==key)continue;
  const types=new Set();
  for(const beat of story.steps){
   const clip=beat[key]?.motion;
   if(clip)types.add(typeof clip==='string'?clip:clip.type);
  }
  const warm=actor=>player.loadSelection(kind,actor,0,{room:'one'}).catch(()=>{});
  const a=key==='ai'?w:w.eddie;
  if(a.pose==='sit'||a.pose==='sleep'||story.steps.some(b=>b[key]?.pose==='sit'))
   warm({pose:'sit',transition:{fromPose:'idle',elapsed:0,duration:.55,progress:0}});
  for(const type of types)warm({motion:{type,phase:'perform'}});
 }
}
function prefetchCurrentStory(){
 if(active!=='one')return;
 const w=worlds.one.state,story=World.wardStories?.find(value=>value.id===w.story?.id);
 warmActors(w,story);
 if(prefetching)return;
 const type=story?.steps?.slice(Math.max(0,w.story?.step||0)).find(step=>step.contact)?.contact?.type;
 const player=window.CityWardSpritePlayer;
 if(!type||!player||player.ready(type)||failedPrefetch.has(type))return;
 // At most one upcoming four-frame action is fetched. Never queue the catalogue.
 prefetching=type;player.load(type).catch(()=>{failedPrefetch.add(type);}).finally(()=>{prefetching=null;});
}
function paint(k){
 if(!views[k]?.ctx)return;
 if(active===k)prefetchCurrentStory();
 if(!Art.readyForWorld(worlds[k].state)){if(active===k)loadArt(k);return;}
 const f=feedbacks[k],w=worlds[k].state;Art.draw(views[k].ctx,k,models[k].state,w.time,f&&Date.now()<f.expires?f:null,w);
 assetStates[k].painted=true;
 views[k].loading.hidden=true;
}
function canRender(){return active!=='agi'&&!document.hidden&&visible&&!document.body.classList.contains('reader-active')}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0;lastPaint=0}
function frame(now){
 raf=0;if(!canRender()||!motionEnabled())return;
 // Download time must not advance choreography or skip an unseen contact frame.
 if(!Art.readyForWorld(worlds[active].state)){lastFrame=0;prefetchCurrentStory();loadArt(active);raf=requestAnimationFrame(frame);return;}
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
 for(const tab of tabs){const selected=tab.dataset.companionTab===k;tab.setAttribute('aria-pressed',String(selected));tab.tabIndex=0}
 for(const name of kinds)panels[name].hidden=name!==k;
 if(resetButton){resetButton.hidden=k!=='agi';const label=k==='agi'?'대화 초기화':(k==='one'?'더 원':'오메가')+' 돌봄 초기화';resetButton.title=label;resetButton.setAttribute('aria-label',label)}
 if(k!=='agi'){models[k].tick(Date.now());worlds[k].tick(0,models[k].state,{motion:motionEnabled()});processEvents(k);update(k);save(k);paint(k);loadArt(k)}
 if(announceChange)speak(k==='agi'?'AGI 세계망 관제실을 열었습니다.':config[k].title+(k==='one'?'을':'를')+' 열었습니다.');saveUI();syncAnimation();
}
function updateAssets(k){
 const v=views[k],request=assetStates[k],ready=Art.readyForWorld(worlds[k].state);
 // Keep the last complete canvas visible during a cache miss.
 const failed=!ready&&!request.loading&&request.error&&request.errorKey===artworkKey(k);
 v.loading.hidden=ready||(request.painted&&!failed);
 if(!ready){v.loading.querySelector('span').textContent=failed?'도트를 불러오지 못했습니다.':'도트를 불러오는 중';v.loading.querySelector('button').hidden=!failed;}
 if(active===k){updateWorld(k);paint(k)}
}
function loadArt(k,retry=false){
 if(!roomKinds.includes(k))return Promise.resolve(false);
 const request=assetStates[k];if(request.loading)return request.promise;
 const key=artworkKey(k);
 if(request.error&&request.errorKey===key&&!retry)return Promise.resolve(false);
 if(Art.readyForWorld(worlds[k].state)){request.requested=true;request.error=false;request.errorKey=null;updateAssets(k);return Promise.resolve(true)}
 request.requested=true;request.loading=true;request.error=false;updateAssets(k);
 request.promise=Promise.resolve().then(()=>Art.loadForWorld(worlds[k].state)).then(()=>true,()=>{request.error=true;request.errorKey=key;return false;}).finally(()=>{request.loading=false;request.promise=null;updateAssets(k)});
 return request.promise;
}
tablist.addEventListener('click',e=>{const tab=e.target.closest('[data-companion-tab]');if(tab)select(tab.dataset.companionTab)});
resetButton?.addEventListener('click',e=>{
 if(active==='agi')return;e.preventDefault();e.stopImmediatePropagation();const k=active,name=k==='one'?'더 원':'오메가';
 if(!window.confirm(name+'의 돌봄 상태, 수집품, 진행도와 최근 기록을 처음으로 되돌릴까요?'))return;
 models[k].reset(Date.now());worlds[k].reset();logs[k]=[];feedbacks[k]=null;update(k);save(k);paint(k);speak(name+'의 돌봄 기록을 초기화했습니다.');
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k of roomKinds)save(k)}else if(active!=='agi'){models[active].tick(Date.now());update(active)}syncAnimation()});
window.addEventListener('pagehide',()=>{stop();for(const k of roomKinds)save(k);saveUI()});window.addEventListener('pageshow',syncAnimation);
window.addEventListener('hashchange',()=>setTimeout(()=>{
 if(window.location?.hash==='#ward'){select('one');panels.one.scrollIntoView({block:'start'});}else syncAnimation();
},0));
if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);syncAnimation()},{rootMargin:'120px'});observer.observe(host)}
if(typeof MutationObserver==='function'){const observer=new MutationObserver(syncAnimation);observer.observe(document.body,{attributes:true,attributeFilter:['class']})}
if(reduced.addEventListener)reduced.addEventListener('change',()=>{updateMotion();syncAnimation()});
setInterval(()=>{
 if(!canRender())return;models[active].tick(Date.now());processEvents(active);update(active);
 if(!motionEnabled()){worlds[active].tick(0,models[active].state,{motion:false});paint(active)}
 if(Date.now()-lastSave>15000){save(active);lastSave=Date.now()}
},1000);
for(const tab of tabs)tab.disabled=false;
window.CityWardRoom=Object.freeze({status:()=>({active,ready:Art.readyForWorld(worlds.one.state),loading:assetStates.one.loading,error:assetStates.one.error,story:worlds.one.state.story?.id||null,prefetching})});
host.classList.add('companion-rooms-ready');updateMotion();select(active,{announceChange:false});
if(window.location?.hash==='#ward')requestAnimationFrame(()=>panels.one.scrollIntoView({block:'start'}));
})();
