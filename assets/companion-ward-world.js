/* The One's living ward: scheduled, interruptible two-character scenes.
   Independent of the legacy care meters; Omega continues to use its original world. */
(function(){
'use strict';
const World=window.CityCompanionWorld,Data=window.CityWardStories;
if(!World||!Data||!Array.isArray(Data.stories))return;
const originalCreate=World.create,VERSION=4,W=800,H=464;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const number=(v,f,a=-1e9,b=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,a,b):f;
const text=(v,f='',limit=180)=>typeof v==='string'?v.slice(0,limit):f;
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const copy=v=>JSON.parse(JSON.stringify(v));
const aiPoses=['idle','blink','walk','sit','sleep','read','cake','float','stretch','wave','drink','paper','dance'];
const eddiePoses=['idle','walk','read','check','offer','sit','reach','blink','turn','listen','write','carry','adjust'];
const stories=Data.stories.filter(s=>s&&typeof s.id==='string'&&Array.isArray(s.steps)&&s.steps.length);
const byId=new Map(stories.map(s=>[s.id,s]));
const routines=Array.isArray(Data.routines)&&Data.routines.length?Data.routines:[
 {id:'dawn',label:'새벽의 병실',from:5,to:7},{id:'morning',label:'느긋한 아침',from:7,to:9},
 {id:'rounds',label:'오전 회진',from:9,to:12},{id:'lunch',label:'점심 시간',from:12,to:14},
 {id:'afternoon',label:'오후의 여유',from:14,to:17},{id:'evening',label:'저녁 시간',from:17,to:20},
 {id:'bedtime',label:'잠들기 전',from:20,to:23},{id:'night',label:'조용한 밤',from:23,to:5}
];
const aliases={talk:'ai',wave:'ai',stretch:'ai',dance:'ai',play:'ai',paper:'ai',listen:'ai',
 eddieTalk:'eddie',eddieCake:'tea',eddieTug:'eddie',eddieCheck:'eddie',eddiePaper:'desk',eddieSit:'bed',
 sit:'bed',rest:'bed',read:'books',cake:'tea',curtain:'window',tidy:'desk'};
const hotspots=[
 {id:'bed',label:'침대',rect:[48,248,284,110]},
 {id:'window',label:'창가',rect:[60,42,296,188]},
 {id:'clock',label:'시계',rect:[410,40,44,44]},
 {id:'plant',label:'화분',rect:[638,168,40,66]},
 {id:'radio',label:'라디오',rect:[688,180,62,50]},
 {id:'tea',label:'차와 케이크',rect:[548,262,90,70]},
 {id:'books',label:'책장',rect:[640,236,110,86]},
 {id:'desk',label:'차트',rect:[478,216,80,58]}
];
// Seoul currently uses UTC+09:00 throughout the year. UTC fields avoid the viewer's time zone.
function routineAt(value){
 const now=number(value,Date.now(),-8e15,8e15),local=new Date(now+9*3600000);
 const hour=local.getUTCHours(),minute=local.getUTCMinutes(),clock=hour+minute/60;
 const r=routines.find(r=>{const from=number(r.from,0,0,24),to=number(r.to,24,0,24);return from>to?clock>=from||clock<to:clock>=from&&clock<to})||routines[0];
 const dateKey=local.getUTCFullYear()+'-'+String(local.getUTCMonth()+1).padStart(2,'0')+'-'+String(local.getUTCDate()).padStart(2,'0');
 return {id:r.id,label:r.label,hour,minute,dateKey,night:hour>=23||hour<5,period:r.id,light:r.light||r.id};
}
function createWard(saved){
 const state={};let current=null,step=null,events=[],paths={ai:[],eddie:[]},motion=true,lastClockMinute=null;
 let history=[],families=[],played={},commandSerial=0,stillSerial=-1,pendingStill=false;
 function random(){state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;return state.rng/4294967296}
 function actor(raw,defaultX,defaultY,poses){
  const s=object(raw),x=number(s.x,defaultX,90,710),y=number(s.y,defaultY,330,425);
  return {x,y,tx:x,ty:y,facing:s.facing===-1?-1:1,pose:'idle',gesture:'',poseTime:0,gestureTime:0,frame:0,
   moving:false,velocityX:0,velocityY:0,lift:0,mode:'idle',phase:'idle',interaction:null};
 }
 function initialize(raw){
  const s=object(raw),valid=s.kind==='one',source=valid?s:{};
  const routine=routineAt(Date.now());
  for(const key of Object.keys(state))delete state[key];
  Object.assign(state,actor(source,380,400,aiPoses),{
   version:VERSION,kind:'one',width:W,height:H,time:number(source.time,0,0,1e9),
   rng:Math.floor(number(source.rng,17011+Math.floor(Math.random()*1e6),0,4294967295)),
   // The new room's visible pause control is motion. A removed legacy auto toggle must not strand it.
   auto:true,autoIn:1.2,resting:false,curtainClosed:routine.night||routine.id==='bedtime',action:null,story:null,task:null,pair:null,
   game:null,collectibles:[],particles:[],queue:[],effects:[],effectTime:0,effectProgress:0,bubbles:[],
   lastInput:0,routine,eddie:actor(source.eddie,535,400,eddiePoses)
  });
  state.eddie.facing=-1;
  history=Array.isArray(source.recentStories)?source.recentStories.filter(id=>byId.has(id)).slice(-12):[];
  families=Array.isArray(source.recentFamilies)?source.recentFamilies.filter(v=>typeof v==='string').slice(-3):[];
  played={};
  for(const [id,at] of Object.entries(object(source.lastPlayed)).slice(-stories.length))if(byId.has(id)&&Number.isFinite(at))played[id]=clamp(at,0,state.time);
  current=null;step=null;events=[];paths={ai:[],eddie:[]};lastClockMinute=null;commandSerial=0;stillSerial=-1;pendingStill=false;
 }
 function setPose(a,pose,gesture=''){
  const allowed=a===state?aiPoses:eddiePoses,p=allowed.includes(pose)?pose:'idle';
  if(a.pose!==p||a.gesture!==gesture){a.poseTime=0;a.gestureTime=0;a.frame=0;}
  a.pose=p;a.gesture=text(gesture,'',32);
 }
 function stopActor(a){a.tx=a.x;a.ty=a.y;a.moving=false;a.velocityX=0;a.velocityY=0;a.lift=0;a.mode='idle';a.phase='idle';a.interaction=null;}
 function updateClock(now){
  const stamp=Math.floor(number(now,Date.now(),-8e15,8e15)/60000);
  if(stamp===lastClockMinute)return;
  const previousStamp=lastClockMinute;
  lastClockMinute=stamp;const previous=state.routine?.id;state.routine=routineAt(now);
  if(previous&&previous!==state.routine.id){
   state.curtainClosed=state.routine.night||state.routine.id==='bedtime';
   // A resumed tab gets the present routine, never a backlog of missed actions.
   if(current&&!current.explicit&&!matchesRoutine(current.definition,state.routine.id)&&previousStamp!==null&&Math.abs(stamp-previousStamp)>2)cancel(false);
   if(!current){state.autoIn=state.auto?Math.min(state.autoIn,1.2):state.autoIn;if(state.pose==='sleep'&&!state.routine.night)setPose(state,'stretch');}
  }
 }
 function matchesRoutine(s,id){return !Array.isArray(s.routines)||!s.routines.length||s.routines.includes(id)||s.routines.includes('*')}
 function candidates(trigger){
  let list=stories.filter(s=>matchesRoutine(s,state.routine.id));
  // During the night, only expressly nocturnal stories may start by themselves.
  if(!trigger&&state.routine.night)list=list.filter(s=>Array.isArray(s.routines)&&s.routines.includes('night'));
  if(trigger){
   const specific=list.filter(s=>Array.isArray(s.trigger)&&s.trigger.includes(trigger));
   if(specific.length)list=specific;
   else{
    const allSpecific=stories.filter(s=>Array.isArray(s.trigger)&&s.trigger.includes(trigger));
    if(allSpecific.length)list=allSpecific;
   }
  }
  if(!list.length)list=stories.filter(s=>matchesRoutine(s,state.routine.id));
  if(!list.length)list=stories;
  const fresh=list.filter(s=>!history.includes(s.id));if(fresh.length)list=fresh;
  const different=list.filter(s=>!families.includes(s.family||s.id));if(different.length)list=different;
  const cool=list.filter(s=>played[s.id]===undefined||state.time-played[s.id]>=number(s.cooldown,60,0,3600));if(cool.length)list=cool;
  if(list.length>1&&history.length){const differentLast=list.filter(s=>s.id!==history[history.length-1]);if(differentLast.length)list=differentLast;}
  return list;
 }
 function choose(trigger){
  const list=candidates(trigger);if(!list.length)return null;
  const weights=list.map(s=>number(s.weight,1,.05,20)*(Array.isArray(s.routines)&&s.routines.length&&s.routines.includes(state.routine.id)?4:1));
  let n=random()*weights.reduce((sum,v)=>sum+v,0);
  for(let i=0;i<list.length;i++){n-=weights[i];if(n<=0)return list[i];}
  return list[list.length-1];
 }
 function remember(def){
  history.push(def.id);history=history.slice(-12);families.push(def.family||def.id);families=families.slice(-3);played[def.id]=state.time;
 }
 function cancel(resetPose=true){
  current=null;step=null;state.story=null;state.task=null;state.pair=null;state.action=null;state.effects=[];state.bubbles=[];state.effectTime=0;state.effectProgress=0;paths={ai:[],eddie:[]};
  stopActor(state);stopActor(state.eddie);state.resting=false;
  if(resetPose){setPose(state,'idle');setPose(state.eddie,'idle');}
 }
 function route(a,definition){
  const d=object(definition);a.tx=number(d.x,a.x,90,710);a.ty=number(d.y,a.y,330,425);
  a.moving=Math.hypot(a.tx-a.x,a.ty-a.y)>.7;
  if(a.moving){a.mode='walk';a.phase='approach';setPose(a,'walk');}else{a.velocityX=0;a.velocityY=0;setPose(a,d.pose||'idle');}
  return a.moving?[{x:a.tx,y:a.ty}]:[];
 }
 function beginStep(index){
  if(!current)return;
  step=current.definition.steps[index];if(!step){finish();return;}
  state.story={id:current.definition.id,label:current.definition.label||current.definition.id,family:current.definition.family||current.definition.id,
   step:index,total:current.definition.steps.length,phase:'approach',elapsed:0,duration:number(step.duration,2.8,.4,30),explicit:current.explicit};
  state.action=current.definition.id;state.mode='act';state.task={action:state.action,mode:'move',explicit:current.explicit};
  state.effects=[];state.bubbles=[];state.effectTime=0;state.effectProgress=0;state.resting=false;
  paths.ai=route(state,step.ai);paths.eddie=route(state.eddie,step.eddie);
  state.resting=state.pose==='sleep'&&!state.moving;
  // If their paths swap sides, Eddie uses the other depth lane once, without oscillating.
  const e=state.eddie,swapping=(e.x-state.x)*(e.tx-state.tx)<0;
  if(e.moving&&swapping&&Math.abs(e.y-state.y)<62){const lane=state.y>=380?334:423;paths.eddie=[{x:e.x,y:lane},{x:e.tx,y:lane},{x:e.tx,y:e.ty}];}
  if(!state.moving&&!e.moving)perform();
 }
 function perform(){
  if(!state.story||!step)return;
  state.story.phase='perform';state.story.elapsed=0;state.task.mode='pose';state.effectTime=0;state.effectProgress=0;
  for(const [a,key] of [[state,'ai'],[state.eddie,'eddie']]){
   const d=object(step[key]);a.x=a.tx;a.y=a.ty;a.moving=false;a.velocityX=0;a.velocityY=0;a.mode='act';a.phase='perform';a.interaction=state.action;
   setPose(a,d.pose||'idle',d.gesture||'');a.poseTime=0;a.gestureTime=0;
   if(d.facing===1||d.facing===-1)a.facing=d.facing;else a.facing=key==='ai'?(state.eddie.x>=state.x?1:-1):(state.x>=state.eddie.x?1:-1);
   a.lift=number(d.lift,0,0,45);
  }
  state.resting=state.pose==='sleep';
  if(typeof step.curtain==='boolean')state.curtainClosed=step.curtain;
  state.effects=Array.isArray(step.effects)?step.effects.filter(v=>typeof v==='string').slice(0,12):[];
  const bubbles=Array.isArray(step.bubbles)?step.bubbles:step.bubble?[step.bubble]:[];
  state.bubbles=bubbles.filter(b=>b&&(b.who==='ai'||b.who==='eddie')&&typeof b.text==='string').slice(0,2).map(b=>({who:b.who,text:text(b.text)}));
 }
 function start(def,explicit=false){
  if(!def)return false;cancel(false);current={definition:def,explicit};state.autoIn=2+random()*3;remember(def);
  events.push({type:'storyStart',id:def.id,label:def.label||def.id,explicit});if(events.length>12)events.shift();
  beginStep(0);return true;
 }
 function finish(){
  if(!current)return;
  const definition=current.definition,wasNight=state.routine.night,sleeping=state.pose==='sleep';
  events.push({type:'storyComplete',id:definition.id,label:definition.label||definition.id});if(events.length>12)events.shift();
  cancel(false);state.autoIn=wasNight?3+random()*2:2+random()*3;
  // Leave the last comfortable pose on screen between scenes; walking never sticks.
  if(sleeping&&wasNight){setPose(state,'sleep');state.resting=true;}else if(state.pose==='walk'||state.pose==='sleep')setPose(state,'idle');
  if(state.eddie.pose==='walk')setPose(state.eddie,'idle');
  state.gesture='';state.eddie.gesture='';
 }
 function walk(a,routeKey,dt){
  const path=paths[routeKey];if(!path.length){a.moving=false;a.velocityX=0;a.velocityY=0;return;}
  const target=path[0],dx=target.x-a.x,dy=target.y-a.y,distance=Math.hypot(dx,dy),speed=routeKey==='eddie'?124:116;
  const travel=Math.min(distance,speed*dt);
  if(Math.abs(dx)>.35)a.facing=dx<0?-1:1;
  if(distance>.001){a.x=clamp(a.x+dx/distance*travel,90,710);a.y=clamp(a.y+dy/distance*travel,330,425);a.velocityX=dx/distance*speed;a.velocityY=dy/distance*speed;}
  if(distance<=Math.max(.7,travel)){a.x=target.x;a.y=target.y;path.shift();}
  a.moving=path.length>0;a.mode=a.moving?'walk':'idle';
  if(a.moving)setPose(a,'walk');else{a.velocityX=0;a.velocityY=0;setPose(a,'idle');}
 }
 function updateFrames(dt){
  for(const a of [state,state.eddie]){a.poseTime+=dt;a.gestureTime=a.poseTime;a.frame=a.pose==='walk'?Math.floor(a.poseTime*8)%4:Math.floor(a.poseTime*3)%4;}
 }
 function stillFrame(){
  if(!pendingStill||stillSerial===commandSerial)return;stillSerial=commandSerial;pendingStill=false;
  if(!current||!current.explicit)return;
  // A deliberate interaction still has a useful result with reduced motion enabled.
  const index=Math.min(1,current.definition.steps.length-1);beginStep(index);
  state.x=state.tx;state.y=state.ty;state.eddie.x=state.eddie.tx;state.eddie.y=state.eddie.ty;paths={ai:[],eddie:[]};perform();
 }
 function tick(dt,care,options={}){
  const opts=object(options);motion=opts.motion!==false;updateClock(opts.now===undefined?Date.now():opts.now);
  if(!motion){stillFrame();return state;}
  const elapsed=number(dt,0,0,.12);if(elapsed<=0)return state;pendingStill=false;
  state.time+=elapsed;updateFrames(elapsed);
  if(current&&state.story){
   state.story.elapsed+=elapsed;
   if(state.story.phase==='approach'){
    walk(state,'ai',elapsed);walk(state.eddie,'eddie',elapsed);
    if(!state.moving&&!state.eddie.moving)perform();
    else if(state.story.elapsed>18){
     // Valid targets are always reachable in under 18 seconds. Recover corrupted routes at their current positions.
     state.tx=state.x;state.ty=state.y;state.eddie.tx=state.eddie.x;state.eddie.ty=state.eddie.y;paths={ai:[],eddie:[]};perform();
    }
   }else{
    state.effectTime=state.story.elapsed;state.effectProgress=clamp(state.story.elapsed/state.story.duration,0,1);
    if(state.story.elapsed>=state.story.duration)beginStep(state.story.step+1);
   }
  }else if(state.auto){state.autoIn-=elapsed;if(state.autoIn<=0){const def=choose();if(def)start(def,false);else state.autoIn=4;}}
  return state;
 }
 function command(action,care){
  if(typeof action!=='string')return {accepted:false,action:null};
  let name=action.startsWith('story:')?action.slice(6):action,def=byId.get(name);
  if(name==='walk')return {accepted:moveTo(120+random()*560,352+random()*65),action:'walk'};
  const trigger=aliases[name]||name;
  if(!def&&(['ai','eddie','bed','window','books','tea','clock','plant','radio','desk','next','surprise'].includes(trigger)))def=choose(trigger==='next'||trigger==='surprise'?null:trigger);
  if(!def)return {accepted:false,action:null};
  commandSerial++;pendingStill=true;state.lastInput=state.time;const accepted=start(def,true);if(!motion)stillFrame();return {accepted,action:def.id,label:def.label,queued:state.story?.phase==='approach'};
 }
 function moveTo(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return false;
  const target={x:clamp(x,90,710),y:clamp(y,330,425)};
  const def={id:'ward-walk',label:'병실을 걷는 중',family:'walk',steps:[{duration:.6,ai:{...target,pose:'idle'},eddie:{pose:'idle'}}]};
  commandSerial++;pendingStill=true;state.lastInput=state.time;const accepted=start(def,true);if(!motion)stillFrame();return accepted;
 }
 function hit(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>W||y>H)return null;
  let bounds=null;try{bounds=window.CityCompanionArt?.actorBounds?.('one',state,state.time)}catch(e){}
  const actors=[{id:'ai',a:state,bounds:bounds?.one},{id:'eddie',a:state.eddie,bounds:bounds?.eddie}].sort((a,b)=>b.a.y-a.a.y);
  for(const actor of actors){
   const a=actor.a,b=actor.bounds||{x:a.x-64,y:a.y-(actor.id==='ai'?232:256),width:128,height:256};
   if(x>=b.x&&x<=b.x+b.width&&y>=b.y&&y<=b.y+b.height+6)return {type:actor.id==='ai'?'actor':'npc',id:actor.id,action:actor.id};
  }
  for(const h of hotspots){const [xx,yy,w,hh]=h.rect;if(x>=xx&&x<=xx+w&&y>=yy&&y<=yy+hh)return {type:'hotspot',id:h.id,action:h.id};}
  return null;
 }
 function tap(x,y){return hit(x,y)}
 function drain(){const result=events;events=[];return result}
 function setAuto(enabled){
  state.auto=enabled===true;
  if(!state.auto&&current&&!current.explicit)cancel();
  state.autoIn=state.auto?1.2:4;return state.auto;
 }
 function snapshot(){
  return {version:VERSION,kind:'one',x:state.x,y:state.y,facing:state.facing,time:state.time,rng:state.rng,auto:state.auto,
   eddie:{x:state.eddie.x,y:state.eddie.y,facing:state.eddie.facing},recentStories:history.filter(id=>byId.has(id)).slice(-12),recentFamilies:families.slice(-3),
   lastPlayed:Object.fromEntries(Object.entries(played).filter(([id])=>byId.has(id)).slice(-stories.length))};
 }
 function reset(){initialize(null);return snapshot()}
 initialize(saved);
 return {state,tick,command,moveTo,hit,tap,drain,snapshot,reset,setAuto,cancelGame:()=>false};
}
World.create=function(kind,saved){return kind==='one'?createWard(saved):originalCreate(kind,saved)};
World.wardStories=stories;World.wardRoutines=routines;World.wardHotspots=hotspots;World.routineAt=routineAt;World.wardRevision=VERSION;
World.actions.one=[...new Set([...World.actions.one,...stories.map(s=>s.id),...hotspots.map(h=>h.id),'ai','eddie','next'])];
})();
