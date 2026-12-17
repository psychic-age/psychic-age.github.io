/* The One's living ward: scheduled, interruptible two-character scenes.
   Independent of the legacy care meters; Omega continues to use its original world. */
(function(){
'use strict';
const World=window.CityCompanionWorld,Data=window.CityWardStories,Human=window.CityHumanBehavior;
if(!World||!Data||!Array.isArray(Data.stories)||!Human)return;
const originalCreate=World.create,VERSION=9,W=800,H=464,nativeMotion=!!Data.nativeMotionRevision;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const number=(v,f,a=-1e9,b=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,a,b):f;
const text=(v,f='',limit=180)=>typeof v==='string'?v.slice(0,limit):f;
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const copy=v=>JSON.parse(JSON.stringify(v));
const smooth=v=>{const n=clamp(v,0,1);return n*n*(3-2*n)};
const RECENT=number(Data.selection?.recentStories,24,12,60),FAMILIES=number(Data.selection?.recentFamilies,4,3,10);
const aiPoses=['idle','blink','walk','sit','sleep','read','cake','float','stretch','wave','drink','paper','dance'];
const eddiePoses=['idle','walk','read','check','offer','sit','reach','blink','turn','listen','write','carry','adjust'];
const stories=Data.stories.filter(s=>s&&typeof s.id==='string'&&Array.isArray(s.steps)&&s.steps.length);
const byId=new Map(stories.map(s=>[s.id,s]));
const medicalTypes=new Set(['blood_draw','bandage','forehead_check','stethoscope']);
const hugTypes=new Set(['hug','side_hug','back_hug','shoulder_lean','arm_link']);
const handTypes=new Set(['hand_hold','pinky','wrist','hand_warm','thumb_rub','palm_trace','two_hand_hold','high_five']);
const embraceTriggers=new Set(['hug','side_hug','back_hug']);
const handTriggers=new Set(['hand_hold','pinky','hand_warm','thumb_rub','palm_trace','two_hand_hold']);
const contactPhases=new Set(['reach','touch','hold','squeeze','sway','release','prepare','support','clean','tourniquet','insert','draw','withdraw','press','wrap']);
const typesByStory=new Map(stories.map(s=>[s.id,[...new Set(s.steps.map(b=>b.contact?.type).filter(v=>typeof v==='string'))]]));
const allContactTypes=[...new Set([...typesByStory.values()].flat())];
const actorMotionTypes=[...(Data.actorMotionTypes?.ai||[]),...(Data.actorMotionTypes?.eddie||[])],actorMotionSet=new Set(actorMotionTypes);
const motionsByStory=new Map(stories.map(s=>[s.id,[...new Set(s.steps.filter(b=>!b.contact).flatMap(b=>[b.ai?.motion,b.eddie?.motion]).map(v=>typeof v==='string'?v:v?.type).filter(v=>actorMotionSet.has(v)))]]));
function category(s){
 const types=typesByStory.get(s.id)||[];
 if(nativeMotion&&types.length&&/^clinical/.test(s.family||''))return 'medical';
 if(types.some(t=>medicalTypes.has(t)))return 'medical';
 if(types.some(t=>hugTypes.has(t)))return 'hug';
 if(types.some(t=>handTypes.has(t)))return 'hand';
 if(types.length)return 'contact';
 if(motionsByStory.get(s.id)?.length)return 'daily_motion';
 return /play|paper|dance|psychic|mischief/.test(s.family||'')?'play':/sleep|quiet|night/.test(s.family||'')?'quiet':'daily';
}
const routines=Array.isArray(Data.routines)&&Data.routines.length?Data.routines:[
 {id:'dawn',label:'새벽의 병실',from:5,to:7},{id:'morning',label:'느긋한 아침',from:7,to:9},
 {id:'rounds',label:'오전 회진',from:9,to:12},{id:'lunch',label:'점심 시간',from:12,to:14},
 {id:'afternoon',label:'오후의 여유',from:14,to:17},{id:'evening',label:'저녁 시간',from:17,to:20},
 {id:'bedtime',label:'잠들기 전',from:20,to:23},{id:'night',label:'조용한 밤',from:23,to:5}
];
const aliases={talk:'ai',wave:'ai',stretch:'ai',dance:'ai',play:'ai',paper:'ai',listen:'ai',
 eddieTalk:'eddie',eddieCake:'tea',eddieTug:'eddie',eddieCheck:'eddie',eddiePaper:'desk',eddieSit:'bed',
 sit:'bed',rest:'bed',read:'books',cake:'tea',curtain:'window',tidy:'desk',blood_draw:'blooddraw',handhold:'hand',embrace:'hug'};
const hotspots=[
 {id:'bed',label:'침대',rect:[48,248,284,110]},
 {id:'window',label:'창가',rect:[60,42,296,188]},
 {id:'clock',label:'시계',rect:[410,40,44,44]},
 {id:'plant',label:'화분',rect:[638,168,40,66]},
 {id:'radio',label:'라디오',rect:[688,180,62,50]},
 {id:'tea',label:'차와 케이크',rect:[548,262,90,70]},
 {id:'books',label:'책장',rect:[640,236,110,86]},
 {id:'blooddraw',label:'에디에게 채혈을 맡기기',rect:[686,344,70,40]},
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
function routineOverride(id,value){
 const r=routines.find(r=>r.id===id);if(!r)return null;
 const live=routineAt(value),minutes=Math.round(number(r.from,0,0,24)*60)%1440,hour=Math.floor(minutes/60),minute=minutes%60;
 return {...live,id:r.id,label:r.label,hour,minute,night:hour>=23||hour<5,period:r.id,light:r.light||r.id,clockMode:'routine',overridden:true};
}
function createWard(saved){
 const state={};let current=null,step=null,events=[],paths={ai:[],eddie:[]},motion=true,lastClockMinute=null,blends=null,pendingFollowup=null,pendingScene=null;
 let history=[],families=[],played={},visits={},completed={},contactVisits={},motionVisits={},categoryHistory=[],commandSerial=0,stillSerial=-1,pendingStill=false,eyeClocks=null;
 function random(){state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;return state.rng/4294967296}
 function actor(raw,defaultX,defaultY,poses){
  const s=object(raw),x=number(s.x,defaultX,90,710),y=number(s.y,defaultY,330,425);
  return {x,y,tx:x,ty:y,facing:s.facing===-1?-1:1,pose:'idle',gesture:'',poseTime:0,gestureTime:0,frame:0,
   moving:false,velocityX:0,velocityY:0,lift:0,mode:'idle',phase:'idle',interaction:null,transition:null,departure:false,motion:null,gaze:null};
 }
 function initialize(raw){
  const s=object(raw),valid=s.kind==='one',source=valid?s:{};
  const liveRoutine=routineAt(Date.now()),restoredOverride=source.clockMode==='routine'?routineOverride(object(source.timeOverride).routineId,Date.now()):null;
  const clockMode=restoredOverride?'routine':'live',routine=restoredOverride||{...liveRoutine,clockMode:'live',overridden:false};
  for(const key of Object.keys(state))delete state[key];
  Object.assign(state,actor(source,380,400,aiPoses),{
   version:VERSION,kind:'one',width:W,height:H,time:number(source.time,0,0,1e9),
   rng:Math.floor(number(source.rng,17011+Math.floor(Math.random()*1e6),0,4294967295)),
   // The new room's visible pause control is motion. A removed legacy auto toggle must not strand it.
   auto:true,autoIn:1.2,resting:false,curtainClosed:routine.night||routine.id==='bedtime',action:null,story:null,task:null,pair:null,
   game:null,collectibles:[],particles:[],queue:[],effects:[],effectTime:0,effectProgress:0,bubbles:[],contact:null,transition:null,positionTransition:null,followup:null,
   lastInput:0,routine,liveRoutine,clockMode,timeOverride:restoredOverride?{routineId:routine.id,hour:routine.hour,minute:routine.minute}:null,eddie:actor(source.eddie,535,400,eddiePoses)
  });
  state.eddie.facing=-1;
  // Visits are local to the current page. Never resume a visitor from a save.
  state.eddie.present=false;
  history=Array.isArray(source.recentStories)?source.recentStories.filter(id=>byId.has(id)).slice(-RECENT):[];
  families=Array.isArray(source.recentFamilies)?source.recentFamilies.filter(v=>typeof v==='string').slice(-FAMILIES):[];
  categoryHistory=Array.isArray(source.recentCategories)?source.recentCategories.filter(v=>typeof v==='string').slice(-5):[];
  played={};
  for(const [id,at] of Object.entries(object(source.lastPlayed)).slice(-stories.length))if(byId.has(id)&&Number.isFinite(at))played[id]=clamp(at,0,state.time);
  visits={};completed={};contactVisits={};motionVisits={};
  for(const [id,n] of Object.entries(object(source.storyVisits)).slice(-stories.length))if(byId.has(id))visits[id]=Math.floor(number(n,0,0,1e6));
  for(const [id,n] of Object.entries(object(source.completedStories)).slice(-stories.length))if(byId.has(id))completed[id]=Math.floor(number(n,0,0,1e6));
  for(const [id,n] of Object.entries(object(source.contactVisits)).slice(-allContactTypes.length))if(allContactTypes.includes(id))contactVisits[id]=Math.floor(number(n,0,0,1e6));
  for(const [id,n] of Object.entries(object(source.motionVisits)).slice(-actorMotionTypes.length))if(actorMotionSet.has(id))motionVisits[id]=Math.floor(number(n,0,0,1e6));
  current=null;step=null;events=[];paths={ai:[],eddie:[]};blends=null;pendingFollowup=null;pendingScene=null;lastClockMinute=null;commandSerial=0;stillSerial=-1;pendingStill=false;
  eyeClocks={ai:Human.eyes(state.rng^0x72a1,3.9),eddie:Human.eyes(state.rng^0xa613,5.4)};updateHumans(0);updateCoverage();
 }
 function setPose(a,pose,gesture=''){
  const allowed=a===state?aiPoses:eddiePoses,p=allowed.includes(pose)?pose:'idle';
  if(a.pose!==p||a.gesture!==gesture){a.transition={fromPose:a.pose,fromGesture:a.gesture,progress:0,elapsed:0,duration:.55};a.poseTime=0;a.gestureTime=0;a.frame=0;}
  a.pose=p;a.gesture=text(gesture,'',32);
 }
 function updateCoverage(){state.coverage={seen:Object.keys(visits).filter(id=>visits[id]>0).length,completed:Object.keys(completed).filter(id=>completed[id]>0).length,
  contactTypes:Object.keys(contactVisits).filter(id=>contactVisits[id]>0).length,actorMotionTypes:Object.keys(motionVisits).filter(id=>motionVisits[id]>0).length,totalActorMotionTypes:actorMotionTypes.length,totalStories:stories.length,totalMotionPhases:stories.reduce((n,s)=>n+s.steps.length,0)};}
 function gazeIntent(a,key){
  const partner=key==='ai'?state.eddie:state,eyeHeight=key==='ai'?190:210,d=object(step?.[key]),explicit=d.gaze;
  if(a.pose==='sleep')return {target:'rest',x:a.x,y:a.y-eyeHeight,resting:true,eyeHeight};
  if(a.moving)return {target:'travel',x:a.tx,y:a.ty-eyeHeight,eyeHeight};
  if(explicit&&typeof explicit==='object'&&(Number.isFinite(explicit.x)||Number.isFinite(explicit.y)))return {...explicit,eyeHeight};
  let target=typeof explicit==='string'?explicit:typeof explicit?.target==='string'?explicit.target:null;const type=a.motion?.type||'',contact=state.contact?.type||'';
  if(!target&&state.story?.phase==='perform'&&contact){
   target=contact==='share_book'||contact==='paper_pass'?'book':['serve_tea','cup_clink'].includes(contact)?'cup':contact==='shared_cake'?'food':
    ['blood_draw','bandage','wrist','hand_hold','pinky','two_hand_hold','hand_warm','thumb_rub','palm_trace','button_fix','help_up'].includes(contact)?'hands':'partner';
  }
  if(!target&&!type&&state.story?.phase==='perform'){
   const fx=state.effects||[];
   if(fx.some(v=>['curtain','rain','sunbeam'].includes(v)))target='window';
   else if(fx.includes('clock'))target='clock';
   else if(fx.some(v=>['music','notes'].includes(v)))target='radio';
   else if(fx.some(v=>['flowers','leaf'].includes(v)))target='plant';
   else if(partner.motion&&/book|chart|paper|tea|tray/.test(partner.motion.type))return {target:'hands',x:partner.x+partner.facing*18,y:partner.y-125,eyeHeight};
  }
  if(!state.eddie.present&&key==='ai'&&!type&&!target)return {target:'room',direction:'forward',eyeHeight};
  if(!target)target=/book/.test(type)?'book':/drink|make_tea/.test(type)?'cup':/cake/.test(type)?'food':/water_plant/.test(type)?'plant':/float_object/.test(type)?'floating':/tidy_bed/.test(type)?'bed':/draw_sketch/.test(type)?'paper':/hug_pillow/.test(type)?'pillow':/roll_ball/.test(type)?'ball':/pick_up_pen/.test(type)?'pen':/adjust_lamp/.test(type)?'lamp':/paper|chart|coat|wash|tray|brush|check_watch|polish_stethoscope/.test(type)?'hands':'partner';
  const shared=!!contact&&state.story?.phase==='perform',mid=(state.x+state.eddie.x)/2,ground=Math.max(state.y,state.eddie.y);
  const targets={partner:{x:partner.x,y:partner.y-(key==='ai'?210:190)},hands:{x:shared?mid:a.x+a.facing*18,y:shared?ground-115:a.y-115},
   book:{x:shared?mid:a.x+a.facing*15,y:shared?ground-130:a.y-128},cup:{x:shared?mid:a.x+a.facing*20,y:shared?ground-138:a.y-142},
   food:{x:shared?mid:a.x+a.facing*20,y:shared?ground-130:a.y-130},paper:{x:a.x+20,y:a.y-90},pillow:{x:a.x,y:a.y-125},ball:{x:a.x+70,y:a.y-12},pen:{x:a.x+55,y:a.y-8},lamp:{x:a.x+85,y:a.y-95},
   plant:{x:658,y:210},bed:{x:205,y:330},window:{x:215,y:150},clock:{x:432,y:62},radio:{x:716,y:205},floating:{x:a.x+a.facing*20,y:a.y-265},rest:{x:a.x,y:a.y-eyeHeight}};
  return {target,...(targets[target]||targets.partner),...object(explicit),eyeHeight,...(target==='rest'?{resting:true}:{}),...(type==='ai_hug_pillow'&&a.motion?.progress>=.5&&a.motion.progress<.75?{direction:'closed'}:{})};
 }
 function updateHumans(dt,still=false){
  if(!eyeClocks)return;
  for(const [a,key] of [[state,'ai'],[state.eddie,'eddie']]){Human.motion(a,dt,still);Human.gaze(a,gazeIntent(a,key),dt,eyeClocks[key],still);}
 }
 function stopActor(a){a.tx=a.x;a.ty=a.y;a.moving=false;a.velocityX=0;a.velocityY=0;a.lift=0;a.mode='idle';a.phase='idle';a.interaction=null;}
 function updateClock(now,force=false){
  const stamp=Math.floor(number(now,Date.now(),-8e15,8e15)/60000);
  if(stamp===lastClockMinute&&!force)return;
  const previousStamp=lastClockMinute;
  lastClockMinute=stamp;const previous=state.routine?.id;state.liveRoutine=routineAt(now);
  const selected=state.clockMode==='routine'?routineOverride(state.timeOverride?.routineId,now):null;
  if(selected)state.routine=selected;
  else{state.clockMode='live';state.timeOverride=null;state.routine={...state.liveRoutine,clockMode:'live',overridden:false};}
  if(previous&&previous!==state.routine.id){
   state.curtainClosed=state.routine.night||state.routine.id==='bedtime';
   // A resumed tab gets the present routine, never a backlog of missed actions.
   if(current&&!current.explicit&&!matchesRoutine(current.definition,state.routine.id)&&previousStamp!==null&&Math.abs(stamp-previousStamp)>2)cancel(false);
   if(!current){state.autoIn=state.auto?Math.min(state.autoIn,1.2):state.autoIn;if(state.pose==='sleep'&&!state.routine.night)setPose(state,'stretch');}
  }
 }
 function routineOpening(){
  const themes={dawn:/^sleep|night_watch/,morning:/^meal|food_|tea|room/,rounds:/^clinical|care/,
   lunch:/^meal|food_|tea/,afternoon:/^game_|play|psychic|paper_|study/,evening:/^meal|food_|tea|music_|affection_reunion/,
   bedtime:/^sleep|night_watch|affection_lean/,night:/^night|sleep|edwin_routine/};
  let list=candidates();const theme=themes[state.routine.id],themed=theme?list.filter(s=>theme.test(s.family||'')):[];
  if(themed.length)list=themed;
  if(!list.length)return null;
  return weighted(list,s=>number(s.weight,1,.05,20)*(1+4/Math.max(1,s.routines?.length||8))/(1+(visits[s.id]||0)*.3));
 }
 function changeClock(mode,id,options={}){
  const now=object(options).now===undefined?Date.now():options.now;
  const selected=mode==='routine'?routineOverride(id,now):null;
  if(mode!=='live'&&!selected)return {accepted:false,clockMode:state.clockMode,routine:{...state.routine}};
  // Jump the room's clock, not the browser's Date or the animation clock.
  cancel();state.clockMode=mode;state.timeOverride=selected?{routineId:selected.id,hour:selected.hour,minute:selected.minute}:null;
  updateClock(now,true);state.curtainClosed=state.routine.night||state.routine.id==='bedtime';
  const opening=routineOpening();if(opening)start(opening,false);
  commandSerial++;pendingStill=true;state.lastInput=state.time;
  if(!motion)stillFrame(true);
  events.push({type:'clockChange',clockMode:state.clockMode,routineId:state.routine.id,hour:state.routine.hour,minute:state.routine.minute});if(events.length>12)events.shift();
  return {accepted:true,clockMode:state.clockMode,routine:{...state.routine}};
 }
 function setRoutine(id,options={}){return id===null?changeClock('live',null,options):changeClock('routine',id,options)}
 function setClockMode(mode,options={}){return mode==='live'?changeClock('live',null,options):{accepted:false,clockMode:state.clockMode,routine:{...state.routine}}}
 function matchesRoutine(s,id){return !Array.isArray(s.routines)||!s.routines.length||s.routines.includes(id)||s.routines.includes('*')}
 function available(s){
  if(!state.eddie.present&&s.soloActor!=='ai')return false;
  if(!nativeMotion)return true;
  const pairs=typesByStory.get(s.id)||[];
  if(pairs.length){const manifest=window.CityWardNativePairFrames?.types;if(!manifest||pairs.some(type=>!Array.isArray(manifest[type]?.frames)||manifest[type].frames.length<4))return false;}
  const source=window.CityWardOriginalFrames,native=window.CityWardNativeSoloFrames;
  return (motionsByStory.get(s.id)||[]).every(type=>{const kind=type.startsWith('ed_')?'eddie':'one',frames=(native?.[kind]?.clips?.[type]||source?.[kind]?.clips?.[type])?.frames;return Array.isArray(frames)&&frames.length>0;});
 }
 function matchesTrigger(s,trigger){
  const types=typesByStory.get(s.id)||[];
  if(trigger==='hug')return types.some(t=>embraceTriggers.has(t));
  if(trigger==='hand')return category(s)==='hand'&&!/^clinical/.test(s.family||'')&&types.some(t=>handTriggers.has(t));
  if(trigger==='medical')return types.some(t=>medicalTypes.has(t));
  if(trigger==='blooddraw')return types.includes('blood_draw')&&s.steps.length>=7;
  return Array.isArray(s.trigger)&&s.trigger.includes(trigger);
 }
 function candidates(trigger){
  let list=stories.filter(s=>available(s)&&matchesRoutine(s,state.routine.id));
  // During the night, only expressly nocturnal stories may start by themselves.
  if(!trigger&&state.routine.night)list=list.filter(s=>Array.isArray(s.routines)&&s.routines.includes('night'));
  if(trigger){
   const specific=list.filter(s=>matchesTrigger(s,trigger));
   if(specific.length)list=specific;
   else{
    const allSpecific=stories.filter(s=>available(s)&&matchesTrigger(s,trigger));
    if(allSpecific.length)list=allSpecific;
    else if(['hug','hand','medical','blooddraw'].includes(trigger))return [];
   }
  }
  if(!list.length)list=stories.filter(s=>available(s)&&matchesRoutine(s,state.routine.id));
  if(!list.length)list=stories.filter(available);
  const fresh=list.filter(s=>!history.includes(s.id));if(fresh.length)list=fresh;
  const different=list.filter(s=>!families.includes(s.family||s.id));if(different.length)list=different;
  const cool=list.filter(s=>played[s.id]===undefined||state.time-played[s.id]>=number(s.cooldown,60,0,3600));if(cool.length)list=cool;
  if(list.length>1&&history.length){const differentLast=list.filter(s=>s.id!==history[history.length-1]);if(differentLast.length)list=differentLast;}
  return list;
 }
 function weighted(list,weight){
  const weights=list.map(weight);let n=random()*weights.reduce((sum,v)=>sum+v,0);
  for(let i=0;i<list.length;i++){n-=weights[i];if(n<=0)return list[i];}
  return list[list.length-1];
 }
 function choose(trigger){
  let list=candidates(trigger);if(!list.length)return null;
  // Let the first daily scene play before prioritizing unvisited contacts.
  if(!trigger&&categoryHistory[categoryHistory.length-1]!=='daily_motion'){
   const solo=list.filter(s=>category(s)==='daily_motion');
   if(solo.length&&(!categoryHistory.length||random()<.48))list=solo;
  }
  const contactPools=new Map();
  for(const s of list)for(const type of typesByStory.get(s.id)||[]){if(!contactPools.has(type))contactPools.set(type,[]);contactPools.get(type).push(s);}
  // Give newly added physical interaction types real screen time; hundreds of everyday scenes cannot bury them.
  const primary=['hug','hand_hold','blood_draw'].filter(t=>contactPools.has(t)&&!contactVisits[t]);
  if(primary.length){const type=primary[Math.floor(random()*primary.length)];list=contactPools.get(type);}
  else{
   const groups=[...new Set(list.map(category))],base={hug:2.4,hand:2.4,medical:state.routine.id==='rounds'?2.4:1.1,contact:1.8,daily_motion:2.5,play:1.15,quiet:state.routine.night?2.8:1,daily:1.1};
   const group=weighted(groups,g=>(base[g]||1)/(1+categoryHistory.filter(v=>v===g).length*.7));
   list=list.filter(s=>category(s)===group);
   const groupTypes=[...new Set(list.flatMap(s=>typesByStory.get(s.id)||[]))];
   if(groupTypes.length){
    const minimum=Math.min(...groupTypes.map(t=>contactVisits[t]||0));
    const types=groupTypes.filter(t=>(contactVisits[t]||0)===minimum),chosen=types[Math.floor(random()*types.length)];
    list=list.filter(s=>(typesByStory.get(s.id)||[]).includes(chosen));
   }else if(group==='daily_motion'){
    const types=[...new Set(list.flatMap(s=>motionsByStory.get(s.id)||[]))],minimum=Math.min(...types.map(t=>motionVisits[t]||0));
    const unseen=types.filter(t=>(motionVisits[t]||0)===minimum),chosen=unseen[Math.floor(random()*unseen.length)];
    if(chosen)list=list.filter(s=>(motionsByStory.get(s.id)||[]).includes(chosen));
   }
  }
  // Draw unseen stories within the chosen category before recycling its familiar examples.
  const unseenStories=list.filter(s=>!visits[s.id]);if(unseenStories.length)list=unseenStories;
  return weighted(list,s=>number(s.weight,1,.05,20)*(Array.isArray(s.routines)&&s.routines.length&&s.routines.includes(state.routine.id)?4:1)/(1+(visits[s.id]||0)*.3));
 }
 function remember(def){
  history.push(def.id);history=history.slice(-RECENT);families.push(def.family||def.id);families=families.slice(-FAMILIES);played[def.id]=state.time;
  if(byId.has(def.id)){visits[def.id]=Math.min(1e6,(visits[def.id]||0)+1);categoryHistory.push(category(def));categoryHistory=categoryHistory.slice(-5);updateCoverage();}
 }
 function cancel(resetPose=true){
  current=null;step=null;state.story=null;state.task=null;state.pair=null;state.action=null;state.effects=[];state.bubbles=[];state.effectTime=0;state.effectProgress=0;state.contact=null;state.transition=null;state.positionTransition=null;state.followup=null;paths={ai:[],eddie:[]};blends=null;pendingFollowup=null;pendingScene=null;
  stopActor(state);stopActor(state.eddie);state.resting=false;
  state.motion=null;state.eddie.motion=null;state.departure=false;state.eddie.departure=false;
  if(resetPose){setPose(state,'idle');setPose(state.eddie,'idle');}
  updateHumans(0);
 }
 function route(a,definition){
  a.motion=null;
  const d=object(definition);a.tx=number(d.x,a.x,90,710);a.ty=number(d.y,a.y,330,425);
  const hasRoute=Math.hypot(a.tx-a.x,a.ty-a.y)>.7;
  if(hasRoute&&Math.abs(a.tx-a.x)>.35)a.facing=a.tx<a.x?-1:1;
  a.departure=nativeMotion&&hasRoute&&['sit','seated','sleep'].includes(a.pose);
  a.moving=hasRoute&&!a.departure;
  if(a.departure){a.mode='rise';a.phase='prepare';a.velocityX=0;a.velocityY=0;setPose(a,'idle');return [{x:a.tx,y:a.ty}];}
  if(a.moving){a.mode='walk';a.phase='approach';setPose(a,'walk');}else{a.velocityX=0;a.velocityY=0;setPose(a,d.pose||'idle',d.gesture||'');}
  return a.moving?[{x:a.tx,y:a.ty}]:[];
 }
 function pairLayout(type,anchor,frame=0){
  if(!nativeMotion)return null;
  try{return window.CityWardSpritePlayer?.layout?.(type,{x:anchor.x,y:anchor.y,...(anchor.aiSide?{aiSide:anchor.aiSide}:{}),frame})||null;}catch(e){return null;}
 }
 function alignReleasedPair(contact){
  if(!nativeMotion||!contact?.pairAnchor)return;
  const count=window.CityWardNativePairFrames?.types?.[contact.type]?.frames?.length||4,layout=pairLayout(contact.type,contact.pairAnchor,count-1);
  if(!layout)return;
  for(const [a,key] of [[state,'one'],[state.eddie,'eddie']]){const p=layout[key];if(!p)continue;a.x=a.tx=number(p.x,a.x,90,710);a.y=a.ty=number(p.y,a.y,330,425);a.departure=false;a.moving=false;a.velocityX=0;a.velocityY=0;}
 }
 function setContact(raw,previous=state.contact,transient=false){
  const c=object(raw);if(typeof c.type!=='string'||!c.type){state.contact=null;return;}
  const same=previous?.type===c.type,phase=contactPhases.has(c.phase)?c.phase:'hold';
  const startProgress=phase==='release'?number(c.startProgress,0,0,1):0,pairAnchor=object(c.pairAnchor||same&&previous?.pairAnchor);
  state.contact={type:text(c.type,'',40),phase,lead:c.lead==='ai'?'ai':'eddie',strength:number(c.strength,1,0,1),variant:Math.floor(number(c.variant,0,0,3)),
   progress:startProgress,startProgress,elapsed:0,age:same?number(previous.age,0,0,1e9):number(current?.contactAges?.[c.type],0,0,1e9),envelope:same?number(previous.envelope,0,0,1):phase==='release'?1:0,
   fromEnvelope:same?number(previous.envelope,0,0,1):phase==='release'?1:0,duration:transient?.5:state.story?.duration||2,transient,travel:false};
  if(Number.isFinite(pairAnchor.x)&&Number.isFinite(pairAnchor.y))state.contact.pairAnchor={x:pairAnchor.x,y:pairAnchor.y,aiSide:pairAnchor.aiSide==='right'?'right':'left'};
  if(!transient&&current&&!current.contactTypesSeen.has(c.type)){
   current.contactTypesSeen.add(c.type);contactVisits[c.type]=Math.min(1e6,(contactVisits[c.type]||0)+1);updateCoverage();
  }
 }
 function updateContact(dt){
  const c=state.contact;if(!c)return;c.elapsed+=dt;c.age+=dt;c.progress=c.startProgress+(1-c.startProgress)*clamp(c.elapsed/Math.max(.1,c.duration),0,1);
  if(current)current.contactAges[c.type]=c.age;
  if(c.phase==='release')c.envelope=c.fromEnvelope*(1-smooth(c.progress));
  else c.envelope=c.fromEnvelope+(1-c.fromEnvelope)*smooth(c.elapsed/(c.phase==='reach'?.75:.5));
  if(c.transient&&c.progress>=1)state.contact=null;
 }
 function blendPositions(dt){
  if(!blends)return;
  blends.elapsed+=dt;const progress=clamp(blends.elapsed/blends.duration,0,1),eased=smooth(progress);
  for(const [a,key] of [[state,'ai'],[state.eddie,'eddie']]){const b=blends[key],oldX=a.x,oldY=a.y;a.x=b.x+(a.tx-b.x)*eased;a.y=b.y+(a.ty-b.y)*eased;
   a.velocityX=dt?(a.x-oldX)/dt:0;a.velocityY=dt?(a.y-oldY)/dt:0;}
  const transition=nativeMotion?state.positionTransition:state.transition;if(transition)transition.progress=progress;
  if(progress>=1){blends=null;state.velocityX=0;state.velocityY=0;state.eddie.velocityX=0;state.eddie.velocityY=0;}
 }
 function beginStep(index){
  if(!current)return;
  step=current.definition.steps[index];if(!step){finish();return;}
  const solo=current.definition.soloActor;
  if(solo&&state.eddie.present){
   const who=solo==='ai'?state:state.eddie,other=solo==='ai'?state.eddie:state;
   const target=step[solo],gap=154;
   // Keep the destination on the free side of the resting character.
   const left=other.x-gap,right=other.x+gap;
   const stayLeft=right>710||(left>=90&&who.x<other.x);
   const x=stayLeft?Math.min(left,target.x??who.x):Math.max(right,target.x??who.x);
   step={...step,[solo]:{...target,x}};
  }
  let previousContact=state.contact;
  if(nativeMotion&&previousContact?.phase==='release'&&previousContact.progress>=1&&step.contact?.type!==previousContact.type){alignReleasedPair(previousContact);state.contact=null;previousContact=null;}
  if(nativeMotion&&step.contact){
   const a=object(step.ai),ed=object(step.eddie),anchor=previousContact?.type===step.contact.type&&previousContact.pairAnchor||step.contact.pairAnchor||
    {x:clamp((number(a.x,state.x)+number(ed.x,state.eddie.x))/2,230,570),y:400};
   // help_up starts standing, then lowers through its complete authored poses.
   // Keep this same entry position through all phases; the pair drawing owns the feet.
   const entry=step.contact.type==='help_up'?(window.CityWardSpritePlayer?.frameIndex?.('help_up',{phase:'reach',progress:0})??0):0;
   const layout=pairLayout(step.contact.type,anchor,entry);
   if(layout)step={...step,ai:{...a,...layout.one},eddie:{...ed,...layout.eddie},contact:{...step.contact,pairAnchor:layout.pairAnchor}};
  }
  const from={ai:{x:state.x,y:state.y},eddie:{x:state.eddie.x,y:state.eddie.y}};
  state.story={id:current.definition.id,label:current.definition.label||current.definition.id,family:current.definition.family||current.definition.id,
   step:index,total:current.definition.steps.length,phase:'approach',elapsed:0,duration:number(step.duration,2.8,.4,30),explicit:current.explicit};
  if(nativeMotion)state.story.baseDuration=state.story.duration;
  state.story.motionPhase=index+1;state.story.totalMotionPhases=current.definition.steps.length;
  state.action=current.definition.id;state.mode='act';state.task={action:state.action,mode:'move',explicit:current.explicit};
  state.effects=[];state.bubbles=[];state.effectTime=0;state.effectProgress=0;state.resting=false;blends=null;state.positionTransition=null;
  if(!nativeMotion)state.transition=null;
  const a=object(step.ai),ed=object(step.eddie),ax=number(a.x,state.x,90,710),ay=number(a.y,state.y,330,425),ex=number(ed.x,state.eddie.x,90,710),ey=number(ed.y,state.eddie.y,330,425);
  const distance=Math.max(Math.hypot(ax-state.x,ay-state.y),Math.hypot(ex-state.eddie.x,ey-state.eddie.y));
  if(index>0&&distance<=36&&!nativeMotion){
   state.tx=ax;state.ty=ay;state.eddie.tx=ex;state.eddie.ty=ey;paths={ai:[],eddie:[]};
   const duration=Math.max(number(step.transition,.65,.35,2),distance/80*1.5);state.story.duration=Math.max(state.story.duration,duration+.2);
   blends={...from,elapsed:0,duration};if(nativeMotion)state.positionTransition={progress:0,duration};else state.transition={progress:0,duration};perform(true);return;
  }
  paths.ai=solo==='eddie'?[]:route(state,step.ai);
  paths.eddie=solo==='ai'?[]:route(state.eddie,step.eddie);
  if(solo){
   const resting=solo==='ai'?state.eddie:state;
   if(resting.pose==='walk')setPose(resting,'idle');
  }
  state.resting=state.pose==='sleep'&&!state.moving;
  // If their paths swap sides, Eddie uses the other depth lane once, without oscillating.
  const e=state.eddie,swapping=(e.x-state.x)*(e.tx-state.tx)<0;
  if(e.moving&&swapping&&Math.abs(e.y-state.y)<62){const lane=state.y>=380?334:423;paths.eddie=[{x:e.x,y:lane},{x:e.tx,y:lane},{x:e.tx,y:e.ty}];}
  const walkingTogether=previousContact&&step.contact?.type===previousContact.type&&Math.hypot((ax-from.ai.x)-(ex-from.eddie.x),(ay-from.ai.y)-(ey-from.eddie.y))<30&&distance<=220&&!swapping;
  const closeEmbrace=previousContact&&step.contact?.type===previousContact.type&&embraceTriggers.has(previousContact.type)&&distance<=100&&Math.abs(ax-ex)<=150&&Math.abs(from.ai.x-from.eddie.x)<=200&&!swapping;
  if(previousContact&&step.contact?.type===previousContact.type&&step.contact.phase==='release'){
   setContact(step.contact,previousContact);state.contact.duration=Math.min(.9,state.story.duration);
  }
  else if(closeEmbrace){state.contact={...previousContact,travel:true,transient:false};}
  else if(walkingTogether){state.contact={...previousContact,travel:true,transient:false,envelope:1,fromEnvelope:1};}
  else if(previousContact)setContact({...previousContact,phase:'release'},previousContact,true);
  else state.contact=null;
  if(!paths.ai.length&&!paths.eddie.length)perform();
  else updateHumans(0);
 }
 function perform(blending=false){
  if(!state.story||!step)return;
  if(nativeMotion)state.story.duration=state.story.baseDuration||state.story.duration;
  state.story.phase='perform';state.story.elapsed=0;state.task.mode='pose';state.effectTime=0;state.effectProgress=0;
  let preparation=0;
  for(const [a,key] of [[state,'ai'],[state.eddie,'eddie']]){
   if(current.definition.soloActor&&current.definition.soloActor!==key)continue;
   const d=object(step[key]);if(!blending){a.x=a.tx;a.y=a.ty;}a.moving=false;a.velocityX=0;a.velocityY=0;a.mode='act';a.phase='perform';a.interaction=state.action;
   setPose(a,d.pose||'idle',d.gesture||'');
   if(d.facing===1||d.facing===-1)a.facing=d.facing;else a.facing=key==='ai'?(state.eddie.x>=state.x?1:-1):(state.x>=state.eddie.x?1:-1);
   a.lift=number(d.lift,0,0,45);
   const clip=typeof d.motion==='string'?d.motion:d.motion?.type;
   Human.setMotion(a,!step.contact&&actorMotionSet.has(clip)?d.motion:null,state.story.duration);
   preparation=Math.max(preparation,a.motion?.preparation||0);
   if(a.motion&&current&&!current.actorMotionSeen.has(clip)){current.actorMotionSeen.add(clip);motionVisits[clip]=Math.min(1e6,(motionVisits[clip]||0)+1);updateCoverage();}
  }
  if(nativeMotion&&preparation)state.story.duration+=preparation;
  state.resting=state.pose==='sleep';
  if(typeof step.curtain==='boolean')state.curtainClosed=step.curtain;
  state.effects=Array.isArray(step.effects)?step.effects.filter(v=>typeof v==='string').slice(0,12):[];
  const bubbles=Array.isArray(step.bubbles)?step.bubbles:step.bubble?[step.bubble]:[];
  state.bubbles=bubbles.filter(b=>b&&(b.who==='ai'||b.who==='eddie')&&typeof b.text==='string').slice(0,2).map(b=>({who:b.who,text:text(b.text)}));
  if(step.contact){
   // A release already happened while stepping apart; do not reattach their arms on arrival.
   if(!(step.contact.phase==='release'&&state.contact?.type===step.contact.type&&state.contact.phase==='release'))setContact(step.contact);
  }
  else if(state.contact&&!state.contact.transient)setContact({...state.contact,phase:'release'},state.contact,true);
  updateHumans(0);
 }
 function start(def,explicit=false,chainDepth=0,skipRelease=false){
  if(!def)return false;
  if(nativeMotion&&motion&&!skipRelease&&current?.handoff){pendingScene={def,explicit,chainDepth};return true;}
  if(nativeMotion&&motion&&!skipRelease&&state.contact?.pairAnchor){
   const prior={...state.contact,pairAnchor:{...state.contact.pairAnchor}},requested={def,explicit,chainDepth};
   const duration=Math.max(.25,.65*(1-(prior.phase==='release'?prior.progress:0))),release={id:'ward-release',label:'손을 놓고 돌아서기',family:'source_release',handoff:true,
    steps:[{duration,ai:{x:state.x,y:state.y,pose:state.pose},eddie:{x:state.eddie.x,y:state.eddie.y,pose:state.eddie.pose},effects:[],
     contact:{...prior,phase:'release',startProgress:prior.phase==='release'?prior.progress:0}}]};
   if(prior.type==='help_up'&&prior.phase!=='release'){
    // An interrupted crouch must finish rising from the drawing currently shown.
    const frame=window.CityWardSpritePlayer?.frameIndex?.('help_up',prior)??2,base=release.steps[0];
    const phases=frame===0?['prepare','touch']:frame===1?['touch']:[];
    release.steps=phases.map(phase=>({...base,duration:.4,contact:{...prior,phase}}));
    release.steps.push({...base,duration:frame===3?.4:.6,contact:{...prior,phase:'release',startProgress:frame===3?.5:0}});
   }
   start(release,true,0,true);pendingScene=requested;return true;
  }
  const previousContact=nativeMotion&&!motion?null:state.contact;cancel(false);state.contact=previousContact;current={definition:def,explicit,chainDepth,handoff:def.handoff===true,contactTypesSeen:new Set(),actorMotionSeen:new Set(),contactAges:{}};state.autoIn=2+random()*3;remember(def);
  events.push({type:'storyStart',id:def.id,label:def.label||def.id,explicit});if(events.length>12)events.shift();
  beginStep(0);return true;
 }
 function finish(){
  if(!current)return;
  if(nativeMotion&&current.handoff){const next=pendingScene;alignReleasedPair(state.contact);cancel(false);if(next)start(next.def,next.explicit,next.chainDepth,true);return;}
  const definition=current.definition,wasNight=state.routine.night,sleeping=state.pose==='sleep',depth=current.chainDepth,wasExplicit=current.explicit;
  if(byId.has(definition.id)){completed[definition.id]=Math.min(1e6,(completed[definition.id]||0)+1);updateCoverage();}
  const followups=Array.isArray(definition.followups)?definition.followups.map(id=>byId.get(id)).filter(s=>s&&available(s)&&matchesRoutine(s,state.routine.id)&&!history.includes(s.id)):[];
  const next=state.auto&&!wasExplicit&&depth<1&&followups.length&&random()<.45?followups[Math.floor(random()*followups.length)]:null;
  events.push({type:'storyComplete',id:definition.id,label:definition.label||definition.id});if(events.length>12)events.shift();
  if(nativeMotion)alignReleasedPair(state.contact);
  cancel(false);state.autoIn=wasNight?3+random()*2:2+random()*3;
  if(next){pendingFollowup={definition:next,depth:depth+1};state.followup={id:next.id,label:next.label};state.autoIn=1.2;}
  // Leave the last comfortable pose on screen between scenes; walking never sticks.
  if(sleeping&&wasNight){setPose(state,'sleep');state.resting=true;}else if(state.pose==='walk'||state.pose==='sleep')setPose(state,'idle');
  if(state.eddie.pose==='walk')setPose(state.eddie,'idle');
  state.gesture='';state.eddie.gesture='';
 }
 function walk(a,routeKey,dt){
  const path=paths[routeKey];if(!path.length){a.moving=false;a.velocityX=0;a.velocityY=0;return;}
  if(nativeMotion&&a.departure){
   if(a.transition&&a.transition.progress<1){a.moving=false;a.velocityX=0;a.velocityY=0;return;}
   a.departure=false;a.moving=true;setPose(a,'walk');
  }
  const target=path[0],dx=target.x-a.x,dy=target.y-a.y,distance=Math.hypot(dx,dy),speed=routeKey==='eddie'?124:116;
  const travel=Math.min(distance,speed*dt);
  if(Math.abs(dx)>.35)a.facing=dx<0?-1:1;
  if(distance>.001){a.x=clamp(a.x+dx/distance*travel,90,710);a.y=clamp(a.y+dy/distance*travel,330,425);a.velocityX=dx/distance*speed;a.velocityY=dy/distance*speed;}
  if(distance<=Math.max(.7,travel)){a.x=target.x;a.y=target.y;path.shift();}
  a.moving=path.length>0;a.mode=a.moving?'walk':'idle';
  if(a.moving)setPose(a,'walk');else{a.velocityX=0;a.velocityY=0;setPose(a,'idle');}
 }
 function updateFrames(dt){
  for(const a of [state,state.eddie]){
   a.poseTime+=dt;a.gestureTime=a.poseTime;a.frame=a.pose==='walk'?Math.floor(a.poseTime*8)%4:Math.floor(a.poseTime*3)%4;
   if(a.transition){a.transition.elapsed+=dt;a.transition.progress=smooth(a.transition.elapsed/a.transition.duration);}
  }
 }
 function stillFrame(force=false){
  if(!pendingStill||stillSerial===commandSerial)return;stillSerial=commandSerial;pendingStill=false;
  if(!current||(!current.explicit&&!force))return;
  // A deliberate interaction still has a useful result with reduced motion enabled.
  const keyPose=current.definition.steps.findIndex(b=>b.contact&&['hold','squeeze','sway','draw','press','touch'].includes(b.contact.phase));
  const index=keyPose>=0?keyPose:Math.min(1,current.definition.steps.length-1);beginStep(index);
  state.x=state.tx;state.y=state.ty;state.eddie.x=state.eddie.tx;state.eddie.y=state.eddie.ty;paths={ai:[],eddie:[]};perform();
  blends=null;if(state.positionTransition)state.positionTransition.progress=1;if(state.transition)state.transition.progress=1;
  for(const a of [state,state.eddie])if(a.transition&&typeof a.transition.fromPose==='string'){
   a.transition.elapsed=a.transition.duration;a.transition.progress=1;
  }
  if(nativeMotion&&!step?.contact)state.contact=null;
  if(state.contact){state.contact.envelope=1;state.contact.progress=.55;state.contact.elapsed=state.contact.duration*.55;}
  updateHumans(0,true);
 }
 function tick(dt,care,options={}){
  const opts=object(options);motion=opts.motion!==false;updateClock(opts.now===undefined?Date.now():opts.now);
  if(!motion){stillFrame();return state;}
  const elapsed=number(dt,0,0,.12);if(elapsed<=0)return state;pendingStill=false;
  state.time+=elapsed;updateFrames(elapsed);updateContact(elapsed);
  if(current&&state.story){
   state.story.elapsed+=elapsed;
   if(state.story.phase==='approach'){
    walk(state,'ai',elapsed);walk(state.eddie,'eddie',elapsed);
    if(!paths.ai.length&&!paths.eddie.length)perform();
    else if(state.story.elapsed>18){
     // Valid targets are always reachable in under 18 seconds. Recover corrupted routes at their current positions.
     state.tx=state.x;state.ty=state.y;state.eddie.tx=state.eddie.x;state.eddie.ty=state.eddie.y;paths={ai:[],eddie:[]};perform();
    }
   }else{
    blendPositions(elapsed);
    state.effectTime=state.story.elapsed;state.effectProgress=clamp(state.story.elapsed/state.story.duration,0,1);
    if(state.story.elapsed>=state.story.duration)beginStep(state.story.step+1);
   }
  }else if(state.auto){
   state.autoIn-=elapsed;if(state.autoIn<=0){
    const follow=pendingFollowup&&matchesRoutine(pendingFollowup.definition,state.routine.id)?pendingFollowup:null,def=follow?.definition||choose();
    if(def)start(def,false,follow?.depth||0);else state.autoIn=4;
   }
  }
  updateHumans(elapsed);
  return state;
 }
 function setEddiePresent(present){
  if(present===state.eddie.present)return false;
  cancel();state.eddie.present=present;
  commandSerial++;pendingStill=present;state.lastInput=state.time;state.autoIn=2;
  if(present){
   const side=state.x<=400?1:-1,e=state.eddie;
   e.x=e.tx=side===1?710:90;e.y=e.ty=400;e.facing=-side;
   const visit={id:'eddie-arrival',label:'에디가 병실에 들어옵니다.',soloActor:'eddie',
    steps:[{duration:1,ai:{},eddie:{x:state.x+side*190,y:400,pose:'idle'}}]};
   start(visit,true);
   if(!motion)stillFrame();
  }
  updateHumans(0,!motion);return true;
 }
 function command(action,care){
  if(typeof action!=='string')return {accepted:false,action:null};
  let name=action.startsWith('story:')?action.slice(6):action,def=byId.get(name);
  if(def&&!available(def))return {accepted:false,action:null};
  if(name==='walk')return {accepted:moveTo(120+random()*560,352+random()*65),action:'walk'};
  const trigger=aliases[name]||name;
  if(!state.eddie.present&&['eddie','hug','hand','desk','medical','blooddraw'].includes(trigger))return {accepted:false,action:null};
  if(!def&&(['ai','eddie','bed','window','books','tea','clock','plant','radio','desk','hug','hand','medical','blooddraw','next','surprise'].includes(trigger)))def=choose(trigger==='next'||trigger==='surprise'?null:trigger);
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
   if(actor.id==='eddie'&&!state.eddie.present)continue;
   const a=actor.a,b=actor.bounds||{x:a.x-64,y:a.y-(actor.id==='ai'?232:256),width:128,height:256};
   if(x>=b.x&&x<=b.x+b.width&&y>=b.y&&y<=b.y+b.height+6)return {type:actor.id==='ai'?'actor':'npc',id:actor.id,action:actor.id};
  }
  for(const h of hotspots){if(!state.eddie.present&&['desk','blooddraw'].includes(h.id))continue;const [xx,yy,w,hh]=h.rect;if(x>=xx&&x<=xx+w&&y>=yy&&y<=yy+hh)return {type:'hotspot',id:h.id,action:h.id};}
  return null;
 }
 function tap(x,y){return hit(x,y)}
 function drain(){const result=events;events=[];return result}
 function setAuto(enabled){
  state.auto=enabled===true;
  if(!state.auto&&current&&!current.explicit)cancel();
  if(!state.auto){pendingFollowup=null;state.followup=null;}
  state.autoIn=state.auto?1.2:4;return state.auto;
 }
 function snapshot(){
  return {version:VERSION,kind:'one',x:state.x,y:state.y,facing:state.facing,time:state.time,rng:state.rng,auto:state.auto,
   clockMode:state.clockMode,timeOverride:state.timeOverride?{...state.timeOverride}:null,
   eddie:{x:state.eddie.x,y:state.eddie.y,facing:state.eddie.facing},recentStories:history.filter(id=>byId.has(id)).slice(-RECENT),recentFamilies:families.slice(-FAMILIES),recentCategories:categoryHistory.slice(-5),
   lastPlayed:Object.fromEntries(Object.entries(played).filter(([id])=>byId.has(id)).slice(-stories.length)),
   storyVisits:{...visits},completedStories:{...completed},contactVisits:{...contactVisits},motionVisits:{...motionVisits}};
 }
 function reset(){initialize(null);return snapshot()}
 initialize(saved);
 return {state,tick,command,moveTo,hit,tap,drain,snapshot,reset,setEddiePresent,setAuto,setRoutine,setClockMode,cancelGame:()=>false};
}
World.create=function(kind,saved){return kind==='one'?createWard(saved):originalCreate(kind,saved)};
World.wardStories=stories;World.wardRoutines=routines;World.wardHotspots=hotspots;World.routineAt=routineAt;World.wardRevision=VERSION;
World.wardActorMotionTypes=actorMotionTypes.slice();
World.wardActorFrameCount=Human.frameCount;
World.wardMotionStats={stories:stories.length,phases:stories.reduce((n,s)=>n+s.steps.length,0),contactScenes:stories.filter(s=>typesByStory.get(s.id).length).length,
 contactPhases:stories.reduce((n,s)=>n+s.steps.filter(b=>b.contact?.type).length,0),contactTypes:allContactTypes.slice(),actorMotionTypes:actorMotionTypes.slice(),illustratedActorBeats:stories.reduce((n,s)=>n+s.steps.filter(b=>!b.contact&&(b.ai?.motion||b.eddie?.motion)).length,0),legacyIllustratedBeats:Data.legacyIllustratedBeats||0,legacyPairUpgrades:Data.legacyPairUpgrades||0,recentStories:RECENT,recentFamilies:FAMILIES};
World.actions.one=[...new Set([...World.actions.one,...stories.map(s=>s.id),...hotspots.map(h=>h.id),'ai','eddie','hug','hand','medical','blooddraw','blood_draw','next'])];
})();
