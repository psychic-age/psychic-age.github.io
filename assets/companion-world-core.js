/* CITYNET shimeji world. Pure positions, activities and click games; no wall clock or DOM. */
(function(){
'use strict';
const VERSION=1,W=800,H=464;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(v,f,a=-1e9,b=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,a,b):f;
const copy=v=>JSON.parse(JSON.stringify(v));
const area=(id,label,action,rect,x,y)=>Object.freeze({id,label,action,rect:Object.freeze(rect),x:rect[0],y:rect[1],w:rect[2],h:rect[3],target:Object.freeze({x,y}),feet:Object.freeze([x,y])});
const areas=Object.freeze({
 one:Object.freeze([
  area('bed','침대','sit',[60,260,260,100],180,340),
  area('window','창가와 커튼','curtain',[70,50,280,170],230,370),
  area('books','책장','read',[640,190,110,110],660,380),
  area('tea','찻잔과 이동식 탁자','tea',[550,265,80,80],560,380)
 ]),
 omega:Object.freeze([
  area('pipe','울림이 돌아오는 관','echo',[60,30,180,100],170,355),
  area('arch','아치형 수로','explore',[290,140,190,170],385,345),
  area('ladder','벽의 사다리','climb',[670,80,60,250],690,390),
  area('pool','낮은 물웅덩이','swim',[30,360,200,85],130,416),
  area('feeding','먹이를 두는 자리','feed',[240,335,65,35],285,390),
  area('resting','안쪽의 마른 턱','rest',[560,315,100,70],600,395)
 ])
});
const collectionIds={
 one:['pressed_flower','blue_ribbon','paper_crane','star_button','glass_bead','leaf_bookmark','silver_bell','little_key'],
 omega:['smooth_stone','brass_token','old_brooch','dark_glass','iron_ring','pipe_tag','blue_shard','rusted_coin']
};
const poses={
 one:['idle','blink','walk','sit','sleep','read','cake','float','stretch','wave','drink','paper','dance'],
 omega:['idle','walk','listen','pounce','climb','swim','eat','roar','sleep','turn','coil','stalk','shake']
};
const actions={
 one:['cake','talk','play','curtain','rest','walk','read','tea','stretch','wave','dance','window','paper','tidy','listen','sit'],
 omega:['feed','call','quiet','explore','rest','walk','echo','climb','swim','stalk','pounce','scent','shake','guard','coil','dig']
};
const definitions={
 one:{
  cake:{at:[350,385],pose:'cake',duration:3.4},talk:{pose:'wave',duration:2.2},
  play:{at:[430,385],pose:'float',duration:1.2,game:'stars'},
  curtain:{at:[230,370],pose:'wave',duration:2},rest:{at:[180,340],pose:'sleep',duration:0},
  walk:{wander:true,pose:'idle',duration:.5},read:{at:[660,380],pose:'read',duration:6},
  tea:{at:[560,380],pose:'drink',duration:3.5},stretch:{pose:'stretch',duration:3},
  wave:{pose:'wave',duration:2.2},dance:{at:[425,390],pose:'dance',duration:4.5},
  window:{at:[230,370],pose:'idle',duration:4,facing:-1},
  paper:{at:[405,385],pose:'paper',duration:4},tidy:{at:[630,390],pose:'paper',duration:3,discover:.65},
  listen:{pose:'idle',duration:3.8},sit:{at:[180,340],pose:'sit',duration:5.2},
  wait:{pose:'sit',duration:2.8},blink:{pose:'blink',duration:.32}
 },
 omega:{
  feed:{at:[285,390],pose:'eat',duration:4},call:{pose:'listen',duration:2.6},
  quiet:{pose:'coil',duration:3.2},explore:{at:[385,345],pose:'stalk',duration:4,discover:1},
  rest:{at:[600,395],pose:'sleep',duration:0},walk:{wander:true,pose:'idle',duration:.6},
  echo:{at:[170,355],pose:'listen',duration:1.2,game:'echo'},
  climb:{at:[690,390],pose:'climb',duration:4.6},swim:{at:[130,416],pose:'swim',duration:5},
  stalk:{wander:true,travelPose:'stalk',pose:'stalk',duration:2.4},
  pounce:{near:true,travelPose:'pounce',pose:'pounce',duration:1.3},
  scent:{pose:'listen',duration:3.4,discover:.7},shake:{pose:'shake',duration:2.2},
  guard:{at:[385,345],pose:'roar',duration:3.2},coil:{at:[600,395],pose:'coil',duration:4.5},
  dig:{at:[515,405],pose:'pounce',duration:3.6,discover:1},wait:{pose:'listen',duration:2.8},
  turn:{pose:'turn',duration:1.4}
 }
};
function create(kind,saved=null){
 kind=kind==='omega'?'omega':'one';
 const limits={left:kind==='omega'?110:70,right:kind==='omega'?690:730,top:330,bottom:425};
 const state={};let events=[],care={resting:false,energy:70,calm:70,trust:30};
 function random(){state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;return state.rng/4294967296}
 function point(x,y){return {x:clamp(num(x,state.x),limits.left,limits.right),y:clamp(num(y,state.y),limits.top,limits.bottom)}}
 function validAction(action){return typeof action==='string'&&Object.prototype.hasOwnProperty.call(definitions[kind],action)}
 function gameFrom(raw){
  const id=kind==='one'?'stars':'echo';
  if(!raw||raw.id!==id||!Array.isArray(raw.targets)||raw.targets.length!==5||raw.targets.some(t=>!t||typeof t!=='object'))return null;
  const targets=raw.targets.map((t,i)=>({id:id+'-'+i,x:num(t.x,120+i*140,45,755),y:num(t.y,150,55,315),r:22,hitR:44,collected:t.collected===true}));
  const remaining=targets.filter(t=>!t.collected).length;
  return {kind,id,run:Math.floor(num(raw.run,1,1,1e9)),total:5,remaining,score:5-remaining,completed:remaining===0,completeEmitted:raw.completeEmitted===true,targets};
 }
 function eventFrom(e){
  if(e?.type==='collect'&&collectionIds[kind].includes(e.id))return {type:'collect',id:e.id};
  if(e?.type==='gameComplete'&&e.id===(kind==='one'?'stars':'echo'))return {type:'gameComplete',id:e.id,score:5,run:Math.floor(num(e.run,1,1,1e9))};
  return null;
 }
 function initialize(raw){
  const source=raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.version===VERSION&&raw.kind===kind?raw:{};
  for(const k of Object.keys(state))delete state[k];
  const x=num(source.x,kind==='one'?390:435,limits.left,limits.right),y=num(source.y,400,limits.top,limits.bottom);
  Object.assign(state,{version:VERSION,kind,width:W,height:H,x,y,tx:x,ty:y,facing:source.facing===-1?-1:1,
   pose:poses[kind].includes(source.pose)?source.pose:'idle',poseTime:num(source.poseTime,0,0,1e6),time:num(source.time,0,0,1e9),frame:0,
   auto:source.auto!==false,autoIn:num(source.autoIn,3,0,30),discoveryIn:num(source.discoveryIn,35,1,90),
   rng:Math.floor(num(source.rng,(kind==='one'?17391:85973)+Math.floor(Math.random()*1e6),0,4294967295)),
   moving:false,mode:'idle',action:null,task:null,queue:[],velocityX:0,velocityY:0,lift:0,
   game:gameFrom(source.game),gameRuns:Math.floor(num(source.gameRuns,0,0,1e9)),
   collectibles:[],particles:[],found:[],resting:false,lastInput:num(source.lastInput,0,0,1e9)});
  if(Array.isArray(source.found))state.found=[...new Set(source.found.filter(id=>collectionIds[kind].includes(id)))].slice(0,8);
  if(Array.isArray(source.collectibles)){
   const seen=new Set();
   for(const p of source.collectibles){if(!p||!collectionIds[kind].includes(p.id)||seen.has(p.id))continue;seen.add(p.id);state.collectibles.push({id:p.id,x:num(p.x,360,60,740),y:num(p.y,395,350,431),r:15,hitR:35,age:num(p.age,0,0,1e6)});if(state.collectibles.length===2)break}
  }
  const t=source.task;
  if(t&&validAction(t.action)&&(t.mode==='move'||t.mode==='pose')){
   const target=point(t.x,t.y),def=definitions[kind][t.action];
   state.task={action:t.action,mode:t.mode,x:target.x,y:target.y,explicit:t.explicit!==false,elapsed:num(t.elapsed,0,0,30),travel:num(t.travel,0,0,20),duration:num(t.duration,def.duration,0,12),pose:def.pose};
   state.tx=target.x;state.ty=target.y;state.action=t.action;state.mode=t.mode==='move'?'walk':'act';
  }
  if(state.pose==='sleep'&&!state.task)state.mode='sleep';
  if(state.game&&!state.game.completed&&!state.task)state.mode='game';
  events=Array.isArray(source.pendingEvents)?source.pendingEvents.map(eventFrom).filter(Boolean).slice(0,10):[];
  state.gameRuns=Math.max(state.gameRuns,state.game?.run||0);
  care={resting:false,energy:70,calm:70,trust:30};updateFrame();
 }
 function setPose(pose){if(state.pose!==pose){state.pose=pose;state.poseTime=0;state.frame=0}state.lift=0}
 function updateFrame(){state.frame=state.pose==='walk'||state.pose==='stalk'?Math.floor(state.poseTime*8)%4:Math.floor(state.poseTime*3)%4}
 function updateCare(next){if(next&&typeof next==='object')care={resting:next.resting===true,energy:num(next.energy,care.energy,0,100),calm:num(next.calm,care.calm,0,100),trust:num(next.trust,care.trust,0,100)};state.resting=care.resting;return care}
 function gameActive(){return !!state.game&&!state.game.completed}
 function scatter(x,y,kindName,count=8){
  for(let i=0;i<count;i++){const angle=random()*Math.PI*2,speed=15+random()*25,life=.65+random()*.55;state.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-18,life,maxLife:life,kind:kindName})}
  if(state.particles.length>40)state.particles.splice(0,state.particles.length-40);
 }
 function spawnDiscovery(){
  if(state.collectibles.length>=2)return null;
  const free=collectionIds[kind].filter(id=>!state.collectibles.some(p=>p.id===id));
  const unseen=free.filter(id=>!state.found.includes(id));const list=unseen.length?unseen:free;
  const id=list[Math.floor(random()*list.length)];if(!id)return null;
  const x=clamp(state.x+(random()<.5?-1:1)*(45+random()*65),65,735),y=374+random()*48;
  const p={id,x,y,r:15,hitR:35,age:0};state.collectibles.push(p);return p;
 }
 function startGame(id){
  if(gameActive())return state.game;
  state.gameRuns=Math.min(1e9,state.gameRuns+1);
  const row=kind==='one'?[145,205,115,190,150]:[245,180,265,200,250];
  const targets=row.map((y,i)=>({id:id+'-'+i,x:115+i*142+(random()-.5)*20,y:y+(random()-.5)*24,r:22,hitR:44,collected:false}));
  state.game={kind,id,run:state.gameRuns,total:5,remaining:5,score:0,completed:false,completeEmitted:false,targets};return state.game;
 }
 function request(action,target,explicit=true){
  const def=definitions[kind][action];if(!def)return false;
  let dest=target;
  if(!dest&&def.at)dest={x:def.at[0],y:def.at[1]};
  if(!dest&&def.wander)dest={x:limits.left+35+random()*(limits.right-limits.left-70),y:355+random()*60};
  if(!dest&&def.near)dest={x:state.x+(random()<.5?-1:1)*(100+random()*85),y:370+random()*40};
  dest=point(dest?.x??state.x,dest?.y??state.y);
  state.queue=[{action,x:dest.x,y:dest.y,explicit}];
  // There is at most one waiting intent: a new click replaces the older destination.
  consumeRequest();return true;
 }
 function consumeRequest(){
  const req=state.queue.pop();state.queue.length=0;if(!req)return;
  const def=definitions[kind][req.action];state.action=req.action;state.tx=req.x;state.ty=req.y;
  state.task={action:req.action,mode:'move',x:req.x,y:req.y,pose:def.pose,duration:def.duration,elapsed:0,travel:0,explicit:req.explicit};
  state.moving=Math.hypot(req.x-state.x,req.y-state.y)>2;state.mode=state.moving?'walk':'act';
  state.autoIn=4+random()*4;
  if(state.moving)setPose(def.travelPose||'walk');else arrive();
 }
 function arrive(){
  const t=state.task;if(!t)return;
  state.x=t.x;state.y=t.y;state.tx=t.x;state.ty=t.y;state.moving=false;state.velocityX=0;state.velocityY=0;
  const def=definitions[kind][t.action];t.mode='pose';t.elapsed=0;state.mode='act';setPose(t.pose);state.poseTime=0;
  if(def.facing)state.facing=def.facing;
  if(t.action==='rest'){
   if(care.resting){state.mode='sleep';state.task=null;setPose('sleep')}
   else{state.mode='idle';state.task=null;state.action=null;setPose(kind==='one'?'stretch':'turn')}
  }else if(def.game){startGame(def.game);state.mode='game'}
 }
 function finishTask(){
  const t=state.task;if(!t)return;
  const def=definitions[kind][t.action];
  if(t.explicit&&def.discover&&random()<def.discover)spawnDiscovery();
  state.task=null;state.action=null;state.moving=false;state.velocityX=0;state.velocityY=0;
  state.autoIn=4+random()*5;
  if(care.resting){state.mode='sleep';setPose('sleep')}
  else if(gameActive()){state.mode='game';setPose(kind==='one'?'float':'listen')}
  else{state.mode='idle';setPose('idle')}
 }
 function synchronizeRest(){
  if(care.resting){
   const playing=!!state.game||!!definitions[kind][state.task?.action]?.game;
   if(playing){cancelGame();request('rest',null,true);return}
   if(state.task?.action==='rest'||state.pose==='sleep')return;
   request('rest',null,true);
  }else if(state.pose==='sleep'||state.task?.action==='rest'){
   state.task=null;state.queue=[];state.action=null;state.moving=false;state.tx=state.x;state.ty=state.y;state.mode=gameActive()?'game':'idle';setPose(gameActive()?(kind==='one'?'float':'listen'):'idle');state.autoIn=4;
  }
 }
 function move(dt){
  const t=state.task;if(!t)return;
  const dx=t.x-state.x,dy=t.y-state.y,distance=Math.hypot(dx,dy);
  const base=kind==='one'?80:95;let speed=base+care.energy*.22;
  if(!t.explicit)speed*=.75;if(t.action==='stalk')speed*=.58;if(t.action==='pounce')speed=270;
  if(Math.abs(dx)>.5)state.facing=dx<0?-1:1;
  const step=speed*dt;t.travel+=dt;
  if(distance<=Math.max(1,step)||t.travel>18){arrive();return}
  state.velocityX=dx/distance*speed;state.velocityY=dy/distance*speed;
  state.x=clamp(state.x+dx/distance*step,limits.left,limits.right);state.y=clamp(state.y+dy/distance*step,limits.top,limits.bottom);
  state.moving=true;state.mode='walk';
  if(t.action==='pounce')state.lift=Math.sin(Math.min(1,t.travel/.7)*Math.PI)*25;
 }
 function autoActivity(){
  if(!state.auto||care.resting||state.task||gameActive())return;
  const roll=random();
  const action=kind==='one'?(roll<.52?'walk':roll<.66?'stretch':roll<.8?'sit':roll<.91?'listen':'blink'):(roll<.46?'walk':roll<.63?'scent':roll<.78?'coil':roll<.9?'turn':'quiet');
  request(action,null,false);
 }
 function tick(dt,careState,{motion=true}={}){
  updateCare(careState);synchronizeRest();
  const elapsed=num(dt,0,0,.12);
  if(!motion){
   if(state.task?.mode==='move')arrive();
   state.velocityX=0;state.velocityY=0;state.moving=false;state.lift=0;updateFrame();return state;
  }
  if(elapsed<=0){updateFrame();return state}
  state.time+=elapsed;state.poseTime+=elapsed;
  for(const p of state.particles){p.life-=elapsed;p.x+=p.vx*elapsed;p.y+=p.vy*elapsed;p.vy+=22*elapsed}
  state.particles=state.particles.filter(p=>p.life>0);for(const p of state.collectibles)p.age+=elapsed;
  if(state.task){
   if(state.task.mode==='move')move(elapsed);
   else{state.task.elapsed+=elapsed;if(state.task.elapsed>=state.task.duration)finishTask()}
  }else if(!care.resting&&!gameActive()){
   state.autoIn-=elapsed;if(state.autoIn<=0)autoActivity();
  }
  if(!care.resting){state.discoveryIn-=elapsed;if(state.discoveryIn<=0){spawnDiscovery();state.discoveryIn=32+random()*30}}
  if(state.pose==='climb'&&state.task?.mode==='pose')state.lift=Math.sin(Math.min(1,state.task.elapsed/state.task.duration)*Math.PI)*58;
  if(state.pose==='swim')state.lift=-5+Math.sin(state.poseTime*2)*3;
  updateFrame();return state;
 }
 function command(action,careState){
  if(!validAction(action))return {accepted:false,action:null};
  updateCare(careState);state.lastInput=state.time;
  if(care.resting){
   const playing=!!state.game||!!definitions[kind][state.task?.action]?.game;
   if(playing)cancelGame();
   if(action==='rest'||playing||(state.pose!=='sleep'&&state.task?.action!=='rest'))request('rest',null,true);
   return {accepted:true,action:'rest',resting:true};
  }
  if(action==='rest'){
   state.task=null;state.queue=[];state.action=null;state.moving=false;state.velocityX=0;state.velocityY=0;state.tx=state.x;state.ty=state.y;
   request(kind==='one'?'stretch':'turn',null,true);return {accepted:true,action:'wake'};
  }
  request(action,null,true);return {accepted:true,action,queued:state.task?.mode==='move'};
 }
 function moveTo(x,y){
  if(care.resting||!Number.isFinite(x)||!Number.isFinite(y))return false;
  state.lastInput=state.time;return request('walk',point(x,y),true);
 }
 function hit(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>W||y<0||y>H)return null;
  if(gameActive())for(const t of state.game.targets){if(!t.collected&&Math.hypot(x-t.x,y-t.y)<=t.hitR)return {type:'game',id:t.id,action:kind==='one'?'play':'echo',gameId:state.game.id}}
  for(let i=state.collectibles.length-1;i>=0;i--){const p=state.collectibles[i];if(Math.hypot(x-p.x,y-p.y)<=p.hitR)return {type:'collectible',id:p.id,action:'collect'}}
  const half=kind==='one'?38:105,height=kind==='one'?130:124;
  if(x>=state.x-half&&x<=state.x+half&&y>=state.y-height-state.lift&&y<=state.y+9-state.lift)return {type:'actor',id:kind,action:kind==='one'?'talk':'call'};
  for(const a of areas[kind]){if(x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)return {type:'hotspot',id:a.id,action:a.action}}
  return null;
 }
 function tap(x,y){
  const found=hit(x,y);if(!found)return null;
  if(found.type==='collectible'){
   const index=state.collectibles.findIndex(p=>p.id===found.id);if(index<0)return null;
   const item=state.collectibles.splice(index,1)[0];if(!state.found.includes(item.id))state.found.push(item.id);
   events.push({type:'collect',id:item.id});scatter(item.x,item.y,'collect',8);return {...found,consumed:true};
  }
  if(found.type==='game'){
   const g=state.game,t=g?.targets.find(t=>t.id===found.id);if(!t||t.collected)return null;
   t.collected=true;g.remaining=g.targets.filter(t=>!t.collected).length;g.score=g.total-g.remaining;scatter(t.x,t.y,g.id,7);
   if(g.remaining===0&&!g.completeEmitted){
    g.completed=true;g.completeEmitted=true;events.push({type:'gameComplete',id:g.id,score:g.score,run:g.run});
    if(!care.resting){state.task=null;state.action=null;state.moving=false;state.velocityX=0;state.velocityY=0;state.tx=state.x;state.ty=state.y;state.mode='idle';setPose(kind==='one'?'wave':'turn');state.autoIn=5}
   }
   return {...found,consumed:true,remaining:g.remaining,score:g.score};
  }
  return found;
 }
 function cancelGame(){
  const gameTask=!!definitions[kind][state.task?.action]?.game;
  const had=!!state.game||gameTask;state.game=null;
  if(gameTask||!state.task){
   state.task=null;state.queue=[];state.action=null;state.moving=false;state.velocityX=0;state.velocityY=0;state.tx=state.x;state.ty=state.y;state.mode=care.resting?'sleep':'idle';setPose(care.resting?'sleep':'idle');state.autoIn=4;
  }
  return had;
 }
 function setAuto(enabled){
  state.auto=enabled===true;
  if(!state.auto&&state.task&&!state.task.explicit){
   state.task=null;state.queue=[];state.action=null;state.moving=false;state.velocityX=0;state.velocityY=0;state.tx=state.x;state.ty=state.y;
   state.mode=care.resting?'sleep':gameActive()?'game':'idle';setPose(care.resting?'sleep':gameActive()?(kind==='one'?'float':'listen'):'idle');
  }
  state.autoIn=Math.max(2,state.autoIn);return state.auto;
 }
 function drain(){const batch=events;events=[];return batch}
 function snapshot(){return {...copy(state),particles:[],queue:[],pendingEvents:copy(events)}}
 function reset(){events=[];initialize(null);return snapshot()}
 initialize(saved);
 return {state,tick,command,moveTo,hit,tap,drain,snapshot,reset,setAuto,cancelGame};
}
window.CityCompanionWorld={revision:VERSION,width:W,height:H,areas,create,actions:{one:actions.one.slice(),omega:actions.omega.slice()},collectionIds:{one:collectionIds.one.slice(),omega:collectionIds.omega.slice()}};
})();
