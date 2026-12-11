/* Omega's autonomous sewer and Ai visits. Complete raster motions are selected
   here; the renderer draws each actor/pair as one image, never synthetic limbs. */
(function(){
'use strict';
const World=window.CityCompanionWorld,Data=window.CityOmegaScenes,Human=window.CityHumanBehavior;
if(!World||!Data||!Array.isArray(Data.scenes)||!Human)return;
const previousCreate=World.create,VERSION=5,W=800,H=464,nativePairs=!!Data.nativePairRevision;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const num=(v,f,min=-1e9,max=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,min,max):f;
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const clone=v=>JSON.parse(JSON.stringify(v));
const soloTypes=new Set(Data.soloTypes),pairTypes=new Set(Data.pairTypes),allTypes=[...soloTypes,...pairTypes];
const knownTypes=new Set(allTypes),scenes=Data.scenes.filter(s=>s&&typeof s.id==='string'&&Array.isArray(s.steps)&&s.steps.length&&s.steps.every(b=>knownTypes.has(b.type)));
function frameCount(type){return Math.floor(num(nativePairs?window.CityOmegaSpritePlayer?.frameCount?.(type):undefined,window.CityOmegaSpriteFrames?.[type]?.frames?.length||Data.motionFrameCounts?.[type]||4,1,64));}
function nativeAvailable(type){return window.CityOmegaNativePairFrames?.types?.[type]?.frames?.length>=8&&window.CityOmegaSpritePlayer?.supports?.(type)===true;}
function available(scene){return !nativePairs||scene.steps.every(beat=>!pairTypes.has(beat.type)||
 (nativeAvailable(beat.type)&&(!['chase','chase_reverse'].includes(beat.type)||nativeAvailable('chase')&&nativeAvailable('chase_reverse'))));}
const byId=new Map(scenes.map(s=>[s.id,s]));
const RECENT=18,FAMILIES=3,MAX_DT=.1,RELEASE=.32;
const poseFor={idle_breathe:'idle',sniff:'listen',listen:'listen',roar:'roar',claw_scrape:'pounce',tail_sweep:'turn',shake:'shake',stretch:'coil',eat:'eat',drink:'swim',curl_sleep:'sleep',wake:'coil',pounce:'pounce',stalk:'stalk',climb:'climb',swim:'swim',feed_offer:'eat',feed_toss:'pounce',feed_guard:'eat',feed_tease:'listen',ai_push:'coil',ai_burst:'shake',omega_dodge:'turn',standoff:'roar',chase:'stalk',chase_reverse:'stalk',corner_escape:'turn',leap_evade:'pounce',scent_ai:'listen',inspect_claw:'idle',sit_near:'coil',farewell:'listen',yawn:'roar',scratch_side:'coil',dig_debris:'pounce',listen_wall:'listen',ai_float_food:'listen',ai_shield:'pounce',ai_redirect:'turn',splash_duel:'shake'};
const aiPoseFor={feed_offer:'cake',feed_toss:'wave',feed_guard:'sit',feed_tease:'cake',ai_push:'float',ai_burst:'float',omega_dodge:'wave',standoff:'idle',chase:'walk',chase_reverse:'walk',corner_escape:'walk',leap_evade:'float',scent_ai:'idle',inspect_claw:'wave',sit_near:'sit',farewell:'wave',ai_float_food:'float',ai_shield:'float',ai_redirect:'float',splash_duel:'wave'};
Object.assign(poseFor,{roll_recover:'coil',pipe_inspect:'climb',drag_crate:'stalk',tail_catch:'coil'});
const aliases={feeding:'feed',play:'random',call:'listen',quiet:'rest',guard:'roar',scent:'sniff',dig:'dig_debris',coil:'curl_sleep',echo:'listen',ladder:'climb',pool:'swim',pipe:'echo',arch:'explore',resting:'rest',ai:'together',omega:'random',summon_ai:'summon',dismiss_ai:'dismiss'};
const hotspots=[
 {id:'pipe',label:'배관의 울림 듣기',action:'echo',rect:[60,30,180,100]},
 {id:'arch',label:'아치 아래 돌아보기',action:'explore',rect:[290,140,190,170]},
 {id:'ladder',label:'사다리 기어오르기',action:'climb',rect:[670,80,60,250]},
 {id:'pool',label:'물길에서 헤엄치기',action:'swim',rect:[30,360,200,85]},
 {id:'feeding',label:'아이와 먹이 주기',action:'feed',rect:[240,335,65,35]},
 {id:'resting',label:'마른 턱에서 쉬기',action:'rest',rect:[560,315,100,70]}
];
function group(scene){
 if(!scene.paired)return 'solo';
 if(/^feed_/.test(scene.primary)||scene.primary==='ai_float_food')return 'feeding';
 if(['ai_push','ai_burst','omega_dodge','standoff','ai_shield','ai_redirect','splash_duel'].includes(scene.primary))return 'duel';
 if(['chase','chase_reverse','corner_escape','leap_evade'].includes(scene.primary))return 'chase';
 return 'company';
}
function createOmega(saved){
 const state={};let current=null,beat=null,events=[],motion=true,pendingStill=false,history=[],families=[],visits={},typesSeen={},completions={},groupVisits={};
 let trajectory=null,routeLength=0,performDuration=0,manualSerial=0,stillSerial=-1,eyeClock=null,nativeRun=null,pendingNative=null,departing=false;
 function random(){state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;return state.rng/4294967296;}
 function push(event){events.push(event);if(events.length>24)events.shift();}
 function point(raw,fallback,ai=false){const r=Array.isArray(raw)?raw:[];return {x:num(r[0],fallback.x,ai?90:160,ai?710:640),y:num(r[1],fallback.y,338,425)};}
 function actor(raw,x,y,ai=false){const s=obj(raw),p=point([s.x,s.y],{x,y},ai);return {x:p.x,y:p.y,tx:p.x,ty:p.y,facing:s.facing===-1?-1:1,pose:'idle',poseTime:0,frame:0,lift:0,moving:false,velocityX:0,velocityY:0,mode:'idle',phase:'idle'};}
 function coverage(){state.coverage={seen:Object.keys(visits).length,completed:Object.keys(completions).length,motionTypes:Object.keys(typesSeen).length,totalScenes:scenes.length,totalMotionTypes:allTypes.length,totalBeats:scenes.reduce((n,s)=>n+s.steps.length,0)};}
 function initialize(raw){
  const input=obj(raw),s=input.kind==='omega'?input:{};
  for(const key of Object.keys(state))delete state[key];
  Object.assign(state,actor(s,435,402),{version:VERSION,kind:'omega',width:W,height:H,time:num(s.time,0,0,1e9),rng:Math.floor(num(s.rng,85973+Math.floor(Math.random()*1e6),0,4294967295)),
   auto:true,autoIn:1.4,resting:false,action:null,story:null,task:null,queue:[],game:null,collectibles:[],particles:[],effects:[],effectTime:0,effectProgress:0,bubbles:[],lastInput:0,
   ai:{...actor(s.ai,680,402,true),present:obj(s.ai).present===true,motion:null,gaze:null},attention:null,sprite:{type:'idle_breathe',phase:'idle',elapsed:0,age:0,duration:3,progress:0,frame:0,frameCount:frameCount('idle_breathe'),loop:true,paired:false,travelFacing:0}});
  state.ai.facing=-1;
  history=Array.isArray(s.recentScenes)?s.recentScenes.filter(id=>byId.has(id)).slice(-RECENT):[];
  families=Array.isArray(s.recentFamilies)?s.recentFamilies.filter(v=>typeof v==='string').slice(-FAMILIES):[];
  visits={};typesSeen={};completions={};groupVisits={};
  for(const [id,count] of Object.entries(obj(s.sceneVisits)).slice(-scenes.length))if(byId.has(id)&&num(count,0,0,1e6)>0)visits[id]=Math.floor(num(count,0,0,1e6));
  for(const [id,count] of Object.entries(obj(s.completedScenes)).slice(-scenes.length))if(byId.has(id)&&num(count,0,0,1e6)>0)completions[id]=Math.floor(num(count,0,0,1e6));
  for(const [id,count] of Object.entries(obj(s.motionVisits)).slice(-allTypes.length))if(knownTypes.has(id)&&num(count,0,0,1e6)>0)typesSeen[id]=Math.floor(num(count,0,0,1e6));
  for(const id of ['solo','feeding','duel','chase','company'])groupVisits[id]=Math.floor(num(obj(s.groupVisits)[id],0,0,1e6));
  current=null;beat=null;trajectory=null;routeLength=0;performDuration=0;events=[];manualSerial=0;stillSerial=-1;pendingStill=false;nativeRun=null;pendingNative=null;departing=false;eyeClock=Human.eyes(state.rng^0x32f1,4.7);updateGaze(0);coverage();
 }
 function updateGaze(dt,still=false){
  if(!eyeClock)return;
  const a=state.ai,type=state.sprite.type,eyeHeight=95,eyeY=a.y-eyeHeight;let intent;
  if(!a.present)intent={target:'rest',x:a.x,y:eyeY,direction:'forward'};
  else if(a.moving)intent={target:'travel',x:a.tx,y:a.ty-eyeHeight};
  else if(type==='ai_float_food')intent={target:'floating',x:a.x+a.facing*12,y:a.y-170};
  else if(/^feed_/.test(type))intent={target:'food',x:(a.x+state.x)/2,y:Math.max(a.y,state.y)-115};
  else if(type==='inspect_claw')intent={target:'hands',x:state.x-state.facing*55,y:state.y-75};
  else if(type==='splash_duel')intent={target:'water',x:(a.x+state.x)/2,y:Math.max(a.y,state.y)-45};
  else intent={target:'partner',x:state.x,y:state.y-155};
  Human.gaze(a,{...intent,eyeHeight},dt,eyeClock,still||!a.present);
  // Omega has no visible eyes. Attention records sensed sound/heat and body
  // heading only; no blink or pupil intent is ever attached to this actor.
  const target=state.moving?'travel':a.present?'ai':type==='pipe_inspect'?'pipe':type==='drag_crate'?'crate':type==='tail_catch'?'tail':/eat|sniff/.test(type)?'food':/listen/.test(type)?'sound':'rest';
  const x=state.moving?state.tx:a.present?a.x:/listen|pipe_inspect/.test(type)?220:state.x,y=state.moving?state.ty:a.present?a.y:state.y;
  state.attention={target,x,y,direction:Math.abs(x-state.x)>1?(x<state.x?-1:1):state.facing};
 }
 function stop(a){a.tx=a.x;a.ty=a.y;a.moving=false;a.velocityX=0;a.velocityY=0;a.lift=0;a.mode='idle';a.phase='idle';}
 function pose(a,name){if(a.pose!==name){a.pose=name;a.poseTime=0;a.frame=0;}}
 function idle(){
  stop(state);stop(state.ai);pose(state,'idle');pose(state.ai,'idle');state.action=null;state.story=null;state.task=null;state.effects=[];state.bubbles=[];state.effectTime=0;state.effectProgress=0;
  state.sprite={type:'idle_breathe',phase:'idle',elapsed:0,age:0,duration:3,progress:0,frame:0,frameCount:frameCount('idle_breathe'),loop:true,paired:false,travelFacing:0};
  updateGaze(0);
 }
 function cancel(){current=null;beat=null;trajectory=null;routeLength=0;pendingStill=false;nativeRun=null;pendingNative=null;departing=false;state.ai.exiting=false;idle();}
 function weighted(items,weight){let total=0;const ws=items.map(v=>{const w=Math.max(.001,weight(v));total+=w;return w;});let pick=random()*total;for(let i=0;i<items.length;i++){pick-=ws[i];if(pick<=0)return items[i];}return items[items.length-1]||null;}
 function choose(trigger){
  let pool=scenes.filter(s=>(!s.paired||state.ai.present)&&available(s));
  if(trigger){
   if(trigger==='rest')pool=pool.filter(s=>s.primary==='curl_sleep');
   else if(trigger==='explore'||trigger==='walk')pool=pool.filter(s=>['stalk','climb','sniff'].includes(s.primary)&&!s.paired);
   else pool=pool.filter(s=>s.primary===trigger||s.triggers.includes(trigger));
   if(trigger==='attack')pool=pool.filter(s=>s.steps.some(b=>['ai_push','ai_burst','ai_redirect'].includes(b.type)));
   if(trigger==='chase')pool=pool.filter(s=>s.steps.some(b=>b.type==='chase'||b.type==='chase_reverse'));
   if(trigger==='feed')pool=pool.filter(s=>s.steps.some(b=>/^feed_/.test(b.type)||b.type==='ai_float_food'));
   if(trigger==='together')pool=pool.filter(s=>group(s)==='company');
  }else if(state.ai.present){
   const paired=pool.filter(s=>s.paired),solo=pool.filter(s=>!s.paired);
   pool=nativePairs&&!paired.length?solo:random()<.78?paired:solo;
   if(pool===paired){
    const buckets=[...new Set(pool.map(group))],selected=weighted(buckets,g=>1/(1+groupVisits[g]));
    pool=pool.filter(s=>group(s)===selected);
   }
  }
  if(!pool.length)return null;
  const different=pool.filter(s=>s.id!==history[history.length-1]);if(different.length)pool=different;
  const fresh=pool.filter(s=>!history.includes(s.id));if(fresh.length)pool=fresh;
  const varied=pool.filter(s=>!families.includes(s.family));if(varied.length)pool=varied;
  const priorities=[...new Set(pool.map(s=>s.primary))];
  const type=weighted(priorities,t=>(typesSeen[t]?1/(1+typesSeen[t]*.35):6));
  return weighted(pool.filter(s=>s.primary===type),s=>num(s.weight,1,.1,10)/(1+(visits[s.id]||0)*.7));
 }
 function move(a,dt,speed){
  const dx=a.tx-a.x,dy=a.ty-a.y,dist=Math.hypot(dx,dy),step=Math.min(dist,speed*dt);
  if(dist<=.001){stop(a);return true;}
  const vx=dx/dist*step,vy=dy/dist*step;a.x+=vx;a.y+=vy;
  if(Math.abs(vx)>.01)a.facing=vx<0?-1:1;
  a.velocityX=dt?vx/dt:0;a.velocityY=dt?vy/dt:0;a.moving=dist-step>.001;a.mode=a.moving?'walk':'idle';
  if(!a.moving){a.x=a.tx;a.y=a.ty;a.velocityX=0;a.velocityY=0;}
  return !a.moving;
 }
 function facePair(){if(!state.ai.present)return;state.facing=state.ai.x<state.x?-1:1;state.ai.facing=-state.facing;}
 function setSprite(type,phase,duration,loop=false){
  const prior=state.sprite;state.sprite={type,phase,elapsed:0,age:prior?.type===type?prior.age:0,duration,progress:0,frame:0,frameCount:frameCount(type),loop,paired:pairTypes.has(type)&&state.ai.present,travelFacing:0};
 }
 function nativeLayout(type,anchor,frame){
  const layout=window.CityOmegaSpritePlayer?.layout?.(type,{x:anchor.x,y:anchor.y,frame});
  return layout&&layout.ai&&layout.omega&&(layout.anchor||layout.pairAnchor)?layout:null;
 }
 function nativeAnchor(layout){return {...(layout.anchor||layout.pairAnchor)};}
 function beatAnchor(value){
  const o=point(value.omega,state),a=point(value.ai,state.ai,true);
  return {x:(o.x+a.x)/2,y:Math.max(o.y,a.y)};
 }
 function nativeRoute(a,points,omega=false){
  const list=points.filter(p=>Math.hypot(p.x-a.x,p.y-a.y)>.01).map(p=>({...p}));
  const p=list[0]||{x:a.x,y:a.y};a.tx=p.x;a.ty=p.y;a.moving=list.length>0;
  if(Math.abs(a.tx-a.x)>.01)a.facing=a.tx<a.x?-1:1;
  a.velocityX=0;a.velocityY=0;pose(a,a.moving?(omega?'stalk':'walk'):'idle');return list;
 }
 function moveNativeRoute(a,points,dt,omega=false){
  if(!points.length){stop(a);return true;}
  if(move(a,dt,omega?145:138)){
   points.shift();const next=points[0];
   if(next){a.tx=next.x;a.ty=next.y;a.moving=true;if(Math.abs(a.tx-a.x)>.01)a.facing=a.tx<a.x?-1:1;}
  }
  pose(a,points.length?(omega?'stalk':'walk'):'idle');return points.length===0;
 }
 function alignNative(frame=7){
  if(!nativeRun)return null;
  const layout=nativeLayout(nativeRun.type,nativeRun.anchor,frame);if(!layout)return null;
  for(const [a,key] of [[state,'omega'],[state.ai,'ai']]){a.x=layout[key].x;a.y=layout[key].y;stop(a);pose(a,'idle');}
  return layout;
 }
 function nativeSegments(){
  const start=beatAnchor(beat),chase=['chase','chase_reverse'].includes(beat.type);
  if(!chase)return [{type:beat.type,start,end:start,duration:num(beat.duration,3,.5,12),chase:false}];
  const points=[start,...(Array.isArray(beat.path)?beat.path.slice(0,8).map(beatAnchor):[])],segments=[];let total=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],distance=Math.hypot(b.x-a.x,b.y-a.y);if(distance<.01)continue;
   const type=Math.abs(b.x-a.x)>.01?(b.x<a.x?'chase':'chase_reverse'):beat.type;
   segments.push({type,start:a,end:b,distance,chase:true});total+=distance;
  }
  if(!segments.length)segments.push({type:beat.type,start,end:start,distance:0,chase:true});
  for(const segment of segments)segment.duration=.5+Math.max(.7,num(beat.duration,3,.5,12)*(total?segment.distance/total:1),segment.distance/190);
  return segments;
 }
 function beginNativeSegment(segments,index){
  const segment=segments[index],layout=nativeLayout(segment.type,segment.start,0);
  if(!layout){push({type:'storyCancelled',kind:'omega',id:current.definition.id,reason:'missing-native-pair'});cancel();return;}
  const end=nativeLayout(segment.type,segment.end,7),wasSleeping=state.sprite.type==='curl_sleep';
  nativeRun={segments,index,type:segment.type,anchor:nativeAnchor(layout),start:nativeAnchor(layout),end:nativeAnchor(end||layout),
   duration:segment.duration,chase:segment.chase,elapsed:0,phase:'approach',routes:{omega:[],ai:[]}};
  const swapping=(state.x-state.ai.x)*(layout.omega.x-layout.ai.x)<0;
  const aiPoints=swapping&&Math.abs(state.y-state.ai.y)<45?
   [{x:state.ai.x,y:338},{x:layout.ai.x,y:338},layout.ai]:[layout.ai];
  nativeRun.routes.omega=nativeRoute(state,[layout.omega],true);nativeRun.routes.ai=nativeRoute(state.ai,aiPoints);
  state.story.phase='approach';state.story.elapsed=0;state.story.duration=nativeRun.duration;state.effects=[];state.bubbles=[];
  setSprite(state.moving?'stalk':'idle_breathe','approach',3,true);
  if(wasSleeping){nativeRun.phase='wake';nativeRun.wakeTime=0;stop(state);stop(state.ai);setSprite('wake','perform',.8,false);}
  else if(!nativeRun.routes.omega.length&&!nativeRun.routes.ai.length)enterNativePerform();
  updateGaze(0);
 }
 function beginNativeBeat(){
  state.story={id:current.definition.id,label:current.definition.label,family:current.definition.family,step:current.index,total:current.definition.steps.length,
   phase:'approach',elapsed:0,duration:num(beat.duration,3,.5,12),explicit:current.explicit};
  state.action=current.definition.id;state.task={action:state.action,explicit:current.explicit};state.effectTime=0;state.effectProgress=0;
  beginNativeSegment(nativeSegments(),0);
 }
 function enterNativePerform(){
  if(!nativeRun)return;
  stop(state);stop(state.ai);nativeRun.phase='perform';nativeRun.elapsed=0;
  state.story.phase='perform';state.story.elapsed=0;state.story.duration=nativeRun.duration;
  pose(state,poseFor[nativeRun.type]||'idle');pose(state.ai,aiPoseFor[nativeRun.type]||'idle');facePair();
  setSprite(nativeRun.type,'perform',nativeRun.duration,false);state.sprite.anchorX=nativeRun.anchor.x;state.sprite.anchorY=nativeRun.anchor.y;
  // Complete new drawings include the physical action and its effects.
  state.effects=[];
  const b=obj(beat.bubble);state.bubbles=typeof b.text==='string'&&['ai','omega'].includes(b.who)?[{who:b.who,text:b.text.slice(0,100)}]:[];
  typesSeen[nativeRun.type]=Math.min(1e6,(typesSeen[nativeRun.type]||0)+1);coverage();updateGaze(0);
 }
 function beginNativeRelease(request){
  if(!nativeRun)return false;
  if(request)pendingNative=request;
  if(nativeRun.phase==='release')return true;
  if(nativeRun.phase!=='perform')return false;
  const frame=Math.floor(num(state.sprite.frame,0,0,7));
  nativeRun.phase='release';nativeRun.elapsed=0;nativeRun.releaseFrames=Array.from({length:8-frame},(_,i)=>frame+i);
  nativeRun.releaseDuration=Math.max(.32,nativeRun.releaseFrames.length*.14);
  stop(state);stop(state.ai);state.story.phase='release';state.story.elapsed=0;state.story.duration=nativeRun.releaseDuration;
  state.sprite.phase='release';state.sprite.elapsed=0;state.sprite.progress=0;state.sprite.duration=nativeRun.releaseDuration;state.sprite.loop=false;
  return true;
 }
 function beginDeparture(){
  cancel();departing=true;state.ai.exiting=true;state.ai.tx=850;state.ai.ty=402;state.ai.moving=true;state.ai.facing=1;pose(state.ai,'walk');
  state.story={id:'omega-departure',label:'아이 돌려보내기',family:'departure',step:0,total:1,phase:'departure',elapsed:0,duration:5,explicit:true};
  state.action='omega-departure';state.task={action:state.action,explicit:true};updateGaze(0);
 }
 function finishNativeRelease(){
  const completed=nativeRun;alignNative(7);const request=pendingNative;pendingNative=null;
  if(request){
   nativeRun=null;
   if(request.kind==='dismiss'){beginDeparture();return;}
   if(request.kind==='cancel'){cancel();return;}
   if(!start(request.definition,request.explicit,true))cancel();return;
  }
  if(completed.index+1<completed.segments.length){beginNativeSegment(completed.segments,completed.index+1);return;}
  if(!completed.chase&&Array.isArray(beat.path)&&beat.path.length){
   const last=beat.path[beat.path.length-1];completed.phase='depart';completed.elapsed=0;
   completed.routes.omega=nativeRoute(state,[point(last.omega,state)],true);completed.routes.ai=nativeRoute(state.ai,[point(last.ai,state.ai,true)]);
   state.story.phase='approach';state.story.elapsed=0;setSprite(state.moving?'stalk':'idle_breathe','approach',3,true);
   if(completed.routes.omega.length||completed.routes.ai.length)return;
  }
  nativeRun=null;beginBeat(current.index+1);
 }
 function tickNative(dt){
  const n=nativeRun;if(!n)return;
  n.elapsed+=dt;state.story.elapsed=n.elapsed;
  if(n.phase==='wake'){
   n.wakeTime+=dt;state.sprite.frame=Math.min(3,Math.floor(n.wakeTime/.8*4));
   if(n.wakeTime>=.8){n.phase='approach';n.elapsed=0;for(const [a,key] of [[state,'omega'],[state.ai,'ai']]){const p=n.routes[key][0];if(p){a.tx=p.x;a.ty=p.y;a.moving=true;}}setSprite(state.moving?'stalk':'idle_breathe','approach',3,true);}
  }else if(n.phase==='approach'||n.phase==='depart'){
   const o=moveNativeRoute(state,n.routes.omega,dt,true),a=moveNativeRoute(state.ai,n.routes.ai,dt);
   state.sprite.type=o?'idle_breathe':'stalk';state.sprite.frameCount=frameCount(state.sprite.type);state.sprite.age+=dt;
   state.sprite.frame=Math.floor(state.sprite.age*state.sprite.frameCount*1.25)%state.sprite.frameCount;state.ai.frame=Math.floor(state.ai.poseTime*6)%4;
   if(o&&a){if(n.phase==='depart'){nativeRun=null;beginBeat(current.index+1);}else enterNativePerform();}
  }else if(n.phase==='release'){
   const progress=clamp(n.elapsed/n.releaseDuration,0,1);state.sprite.elapsed=n.elapsed;state.sprite.progress=progress;
   state.sprite.frame=n.releaseFrames[Math.min(n.releaseFrames.length-1,Math.floor(progress*n.releaseFrames.length))];
   if(progress>=1)finishNativeRelease();
  }else{
   const progress=clamp(n.elapsed/n.duration,0,1);state.sprite.elapsed=n.elapsed;state.sprite.age+=dt;state.sprite.progress=progress;
   if(n.chase){
    state.sprite.frame=n.elapsed<.5?Math.min(1,Math.floor(n.elapsed/.25)):2+Math.floor((n.elapsed-.5)*5)%4;
    const travel=clamp((n.elapsed-.5)/Math.max(.1,n.duration-.5),0,1);
    const x=n.start.x+(n.end.x-n.start.x)*travel,y=n.start.y+(n.end.y-n.start.y)*travel;
    const dx=x-n.anchor.x,dy=y-n.anchor.y;n.anchor={x,y};
    for(const a of [state,state.ai]){a.x+=dx;a.y+=dy;a.tx=a.x;a.ty=a.y;a.velocityX=dt?dx/dt:0;a.velocityY=dt?dy/dt:0;a.moving=false;}
    state.sprite.anchorX=x;state.sprite.anchorY=y;state.sprite.travelFacing=n.type==='chase'?-1:1;
   }else state.sprite.frame=Math.min(6,Math.floor(progress*7));
   state.effectTime=n.elapsed;state.effectProgress=progress;
   if(progress>=1){if(n.chase)state.sprite.frame=6;beginNativeRelease();}
  }
  state.frame=state.sprite.frame;updateGaze(dt);
 }
 function beginBeat(index){
  if(!current)return;
  if(index>=current.definition.steps.length){finish();return;}
  beat=current.definition.steps[index];current.index=index;current.elapsed=0;current.approach=0;current.release=0;
  if(nativePairs&&pairTypes.has(beat.type)){beginNativeBeat();return;}
  const dest=point(beat.omega,state),aiDest=point(beat.ai,state.ai,true);
  state.tx=dest.x;state.ty=dest.y;state.ai.tx=aiDest.x;state.ai.ty=aiDest.y;
  state.moving=Math.hypot(state.tx-state.x,state.ty-state.y)>.01;state.ai.moving=state.ai.present&&Math.hypot(state.ai.tx-state.ai.x,state.ai.ty-state.ai.y)>.01;
  state.story={id:current.definition.id,label:current.definition.label,family:current.definition.family,step:index,total:current.definition.steps.length,phase:'approach',elapsed:0,duration:num(beat.duration,3,.5,12),explicit:current.explicit};
  state.action=current.definition.id;state.task={action:state.action,explicit:current.explicit};state.effects=[];state.bubbles=[];state.effectTime=0;state.effectProgress=0;
  trajectory=null;routeLength=0;pose(state,state.moving?'stalk':'idle');pose(state.ai,state.ai.moving?'walk':'idle');setSprite(state.moving?'stalk':'idle_breathe','approach',3,true);
  if(!state.moving&&!state.ai.moving)enterPerform();
  else updateGaze(0);
 }
 function makeTrajectory(){
  const start={omega:{x:state.x,y:state.y},ai:{x:state.ai.x,y:state.ai.y},length:0};
  trajectory=[start];routeLength=0;
  for(const raw of Array.isArray(beat.path)?beat.path.slice(0,8):[]){
   const previous=trajectory[trajectory.length-1],omega=point(raw.omega,previous.omega),ai=point(raw.ai,previous.ai,true);
   const distance=Math.max(Math.hypot(omega.x-previous.omega.x,omega.y-previous.omega.y),state.ai.present?Math.hypot(ai.x-previous.ai.x,ai.y-previous.ai.y):0);
   if(distance<.001)continue;routeLength+=distance;trajectory.push({omega,ai,length:routeLength});
  }
  performDuration=Math.max(num(beat.duration,3,.5,12),routeLength/190);
 }
 function enterPerform(){
  if(!current||!beat)return;
  stop(state);stop(state.ai);makeTrajectory();current.elapsed=0;
  state.story.phase='perform';state.story.elapsed=0;state.story.duration=performDuration;
  pose(state,poseFor[beat.type]||'idle');pose(state.ai,aiPoseFor[beat.type]||'idle');
  if(pairTypes.has(beat.type))facePair();
  setSprite(beat.type,'perform',performDuration,beat.loop===true);
  state.effects=Array.isArray(beat.effects)?beat.effects.filter(v=>typeof v==='string').slice(0,4):[];
  const b=obj(beat.bubble);state.bubbles=typeof b.text==='string'&&['ai','omega'].includes(b.who)&&(b.who!=='ai'||state.ai.present)?[{who:b.who,text:b.text.slice(0,100)}]:[];
  typesSeen[beat.type]=Math.min(1e6,(typesSeen[beat.type]||0)+1);coverage();
  updateGaze(0);
 }
 function applyTrajectory(progress,dt){
  if(!trajectory||trajectory.length<2||routeLength<=0){stop(state);stop(state.ai);return;}
  const distance=routeLength*progress;let i=1;
  while(i<trajectory.length-1&&trajectory[i].length<distance)i++;
  const a=trajectory[i-1],b=trajectory[i],fraction=clamp((distance-a.length)/(b.length-a.length),0,1);
  const apply=(actor,key)=>{const x=a[key].x+(b[key].x-a[key].x)*fraction,y=a[key].y+(b[key].y-a[key].y)*fraction,dx=x-actor.x,dy=y-actor.y;
   actor.x=x;actor.y=y;actor.tx=b[key].x;actor.ty=b[key].y;actor.velocityX=dt?dx/dt:0;actor.velocityY=dt?dy/dt:0;actor.moving=progress<1&&(Math.abs(dx)+Math.abs(dy)>.001);actor.mode=actor.moving?'walk':'act';
   if(Math.abs(dx)>.01)actor.facing=dx<0?-1:1;
  };
  apply(state,'omega');if(state.ai.present)apply(state.ai,'ai');
  state.sprite.travelFacing=Math.abs(state.velocityX)>.5?(state.velocityX<0?-1:1):0;
 }
 function start(definition,explicit,skipNative=false){
  if(!definition||definition.paired&&!state.ai.present||!available(definition))return false;
  if(nativePairs&&motion&&!skipNative&&nativeRun&&['perform','release'].includes(nativeRun.phase)){
   beginNativeRelease({kind:'scene',definition,explicit:explicit===true});return true;
  }
  cancel();current={definition,index:0,elapsed:0,approach:0,release:0,explicit:explicit===true};
  if(byId.has(definition.id)){
   history.push(definition.id);history=history.slice(-RECENT);families.push(definition.family);families=families.slice(-FAMILIES);
   visits[definition.id]=Math.min(1e6,(visits[definition.id]||0)+1);const g=group(definition);groupVisits[g]=Math.min(1e6,(groupVisits[g]||0)+1);coverage();
  }
  beginBeat(0);push({type:'storyStart',kind:'omega',id:definition.id,label:definition.label,paired:definition.paired,explicit:explicit===true});return true;
 }
 function finish(){
  const ended=current;if(!ended)return;
  const id=ended.definition.id;if(byId.has(id))completions[id]=Math.min(1e6,(completions[id]||0)+1);
  cancel();state.autoIn=2.2+random()*2.6;coverage();push({type:'storyComplete',kind:'omega',id,paired:ended.definition.paired});
 }
 function stillFrame(){
  if(!current||!pendingStill||stillSerial===manualSerial)return;
  stillSerial=manualSerial;pendingStill=false;
  const focus=Math.floor(num(current.focus,num(current.definition.focus,0),0,current.definition.steps.length-1));
  if(nativePairs&&pairTypes.has(current.definition.steps[focus].type)){
   beginBeat(focus);if(!nativeRun)return;
   const layout=nativeLayout(nativeRun.type,nativeRun.anchor,4);if(!layout)return;
   state.x=layout.omega.x;state.y=layout.omega.y;state.ai.x=layout.ai.x;state.ai.y=layout.ai.y;
   enterNativePerform();nativeRun.start={...nativeRun.anchor};nativeRun.end={...nativeRun.anchor};
   nativeRun.elapsed=nativeRun.chase?.9:nativeRun.duration*4.1/7;
   state.story.elapsed=nativeRun.elapsed;state.sprite.elapsed=nativeRun.elapsed;state.sprite.progress=nativeRun.elapsed/nativeRun.duration;state.sprite.frame=4;
   state.frame=4;state.ai.frame=4;updateGaze(0,true);return;
  }
  beat=current.definition.steps[focus];current.index=focus;
  const dest=point(beat.omega,state),aiDest=point(beat.ai,state.ai,true);state.x=dest.x;state.y=dest.y;state.ai.x=aiDest.x;state.ai.y=aiDest.y;
  stop(state);stop(state.ai);
  state.story={id:current.definition.id,label:current.definition.label,family:current.definition.family,step:focus,total:current.definition.steps.length,phase:'perform',elapsed:0,duration:num(beat.duration,3,.5,12),explicit:true};
  enterPerform();current.elapsed=performDuration*.55;state.story.elapsed=current.elapsed;state.sprite.elapsed=current.elapsed;state.sprite.progress=.55;
  const stillIndex=Math.min(state.sprite.frameCount-1,Math.floor(state.sprite.frameCount*.55));state.sprite.frame=stillIndex;state.sprite.loop=false;state.frame=stillIndex;state.ai.frame=stillIndex;
  // Keep a paused travelling scene at this displayed location when resumed.
  if(trajectory?.length>1){trajectory=[{omega:{x:state.x,y:state.y},ai:{x:state.ai.x,y:state.ai.y},length:0}];routeLength=0;}
  updateGaze(0,true);
 }
 function activateAi(present,startGreeting){
  const next=present===true;if(state.ai.present===next)return false;
  cancel();state.ai.present=next;stop(state.ai);
  if(next){state.ai.x=680;state.ai.y=402;state.ai.tx=680;state.ai.ty=402;state.ai.facing=-1;if(startGreeting)start(choose('arrival'),true);}
  state.autoIn=next?1.2:2.2;updateGaze(0,!next||!motion);push({type:'aiPresence',present:next});return true;
 }
 function summonAi(present=true){
  if(nativePairs&&motion&&present===false&&state.ai.present){
   if(departing||pendingNative?.kind==='dismiss')return {accepted:true,present:true,changed:false,pending:true};
   if(!beginNativeRelease({kind:'dismiss'}))beginDeparture();
   state.lastInput=state.time;manualSerial++;pendingStill=false;return {accepted:true,present:true,changed:true,pending:true};
  }
  const changed=activateAi(present,true);state.lastInput=state.time;
  if(changed){manualSerial++;pendingStill=!!current;if(!motion)stillFrame();}
  return {accepted:true,present:state.ai.present,changed};
 }
 function command(action){
  if(typeof action!=='string')return {accepted:false,action:null};
  if(action==='toggleAi')return {...summonAi(!state.ai.present),action:state.ai.present?'summon':'dismiss'};
  action=aliases[action]||action;
  if(action==='summon'||action==='dismiss')return {...summonAi(action==='summon'),action};
  let selected=byId.get(action)||null;
  if(selected&&!available(selected))return {accepted:false,action:null};
  const needsAi=selected?.paired||['feed','attack','chase','together'].includes(action)||pairTypes.has(action);
  if(nativePairs&&needsAi&&!selected&&!scenes.some(s=>s.paired&&available(s)&&(s.primary===action||s.triggers.includes(action))))return {accepted:false,action:null};
  if(needsAi&&!state.ai.present)activateAi(true,false);
  if(!selected)selected=choose(action==='random'?null:action);
  if(!selected)return {accepted:false,action:null};
  if(!start(selected,true))return {accepted:false,action:null};
  const requestedFocus={feed:b=>/^feed_/.test(b.type)||b.type==='ai_float_food',attack:b=>['ai_push','ai_burst','ai_redirect'].includes(b.type),chase:b=>b.type==='chase'||b.type==='chase_reverse'}[action];
  if(requestedFocus&&!pendingNative)current.focus=Math.max(0,selected.steps.findIndex(requestedFocus));
  state.lastInput=state.time;manualSerial++;pendingStill=!pendingNative;if(!motion)stillFrame();
  return {accepted:true,action:selected.id,requested:action,paired:selected.paired};
 }
 function moveTo(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return false;
  const dest=point([x,y],state),definition={id:'manual_walk',label:'통로를 따라 이동',family:'patrol',primary:'stalk',paired:false,focus:0,steps:[{type:'stalk',omega:[dest.x,dest.y],duration:.55,loop:true}]};
  start(definition,true);state.lastInput=state.time;manualSerial++;pendingStill=!pendingNative;if(!motion)stillFrame();return true;
 }
 function tick(dt,care,options={}){
  const opts=obj(options);motion=opts.motion!==false;
  if(!motion){if(pendingStill)stillFrame();return state;}
  pendingStill=false;const elapsed=num(dt,0,0,MAX_DT);if(!elapsed)return state;
  state.time=Math.min(1e9,state.time+elapsed);state.poseTime+=elapsed;if(state.ai.present)state.ai.poseTime+=elapsed;
  if(nativePairs&&departing){
   state.story.elapsed+=elapsed;const arrived=move(state.ai,elapsed,138);state.ai.frame=Math.floor(state.ai.poseTime*6)%4;
   if(arrived){cancel();state.ai.present=false;state.autoIn=2.2;push({type:'aiPresence',present:false});}
   updateGaze(elapsed);return state;
  }
  if(!current){
   const count=frameCount(state.sprite.type);state.sprite.frameCount=count;state.sprite.elapsed+=elapsed;state.sprite.age+=elapsed;state.sprite.progress=state.sprite.elapsed%3/3;state.sprite.frame=Math.floor(state.sprite.age*count*.5)%count;state.frame=state.sprite.frame;
   if(state.auto){state.autoIn-=elapsed;if(state.autoIn<=0){const next=choose();if(next)start(next,false);else state.autoIn=3;}}
   updateGaze(elapsed);
   return state;
  }
  if(current.definition.paired&&!state.ai.present){cancel();return state;}
  if(nativePairs&&nativeRun){tickNative(elapsed);return state;}
  const phase=state.story.phase;
  if(phase==='approach'){
   current.approach+=elapsed;const arrived=move(state,elapsed,145),aiArrived=!state.ai.present||move(state.ai,elapsed,138);
   pose(state,arrived?'idle':'stalk');pose(state.ai,aiArrived?'idle':'walk');
   state.sprite.type=arrived?'idle_breathe':'stalk';const count=frameCount(state.sprite.type);state.sprite.frameCount=count;state.sprite.elapsed+=elapsed;state.sprite.age+=elapsed;state.sprite.frame=Math.floor(state.sprite.age*count*1.25)%count;state.frame=state.sprite.frame;state.ai.frame=Math.floor(state.ai.poseTime*6)%4;
   if(arrived&&aiArrived)enterPerform();
   else if(current.approach>12){push({type:'storyCancelled',kind:'omega',id:current.definition.id,reason:'approach-timeout'});cancel();state.autoIn=2;}
   updateGaze(elapsed);
   return state;
  }
  if(phase==='release'){
   current.release+=elapsed;state.sprite.elapsed=current.release;state.sprite.age+=elapsed;state.sprite.progress=clamp(current.release/RELEASE,0,1);state.sprite.frameCount=frameCount(state.sprite.type);state.sprite.frame=state.sprite.frameCount-1;state.story.elapsed=current.release;
   if(current.release>=RELEASE)beginBeat(current.index+1);updateGaze(elapsed);return state;
  }
  current.elapsed=Math.min(performDuration,current.elapsed+elapsed);const progress=clamp(current.elapsed/performDuration,0,1);
  state.story.elapsed=current.elapsed;state.sprite.elapsed=current.elapsed;state.sprite.age+=elapsed;state.sprite.progress=progress;
  const count=frameCount(state.sprite.type);state.sprite.frameCount=count;state.sprite.frame=state.sprite.loop?Math.floor(state.sprite.age*count*1.25)%count:Math.min(count-1,Math.floor(progress*count));state.frame=state.sprite.frame;state.ai.frame=state.sprite.frame;
  state.effectTime=current.elapsed;state.effectProgress=progress;applyTrajectory(progress,elapsed);
  if(progress>=1){stop(state);stop(state.ai);state.story.phase='release';state.story.elapsed=0;state.story.duration=RELEASE;state.sprite.phase='release';state.sprite.elapsed=0;state.sprite.progress=0;state.sprite.duration=RELEASE;state.sprite.frame=count-1;state.sprite.loop=false;current.release=0;}
  updateGaze(elapsed);
  return state;
 }
 function hit(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>W||y<0||y>H)return null;
  const drawn=nativePairs&&state.sprite.paired?window.CityOmegaSpritePlayer?.actorBounds?.(state):null;
  if(drawn?.omega&&drawn?.ai){
   for(const id of ['ai','omega']){const b=drawn[id];if(x>=b.x&&x<=b.x+b.width&&y>=b.y&&y<=b.y+b.height)return {type:id==='ai'?'npc':'actor',id,action:id==='ai'?'together':'random'};}
  }else{
   const actors=[{a:state,half:165,height:245,type:'actor',id:'omega',action:'random'}];
   if(state.ai.present)actors.push({a:state.ai,half:30,height:116,type:'npc',id:'ai',action:'together'});
   actors.sort((a,b)=>b.a.y-a.a.y||(a.id==='ai'?-1:1));
   for(const item of actors)if(x>=item.a.x-item.half&&x<=item.a.x+item.half&&y>=item.a.y-item.height&&y<=item.a.y+9)return {type:item.type,id:item.id,action:item.action};
  }
  for(const area of hotspots){const r=area.rect;if(x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3])return {type:'hotspot',id:area.id,action:area.id==='feeding'&&!state.ai.present?'eat':area.action};}
  return null;
 }
 function tap(x,y){return hit(x,y);}
 function setAuto(enabled){state.auto=enabled===true;if(!state.auto&&current&&!current.explicit&&!pendingNative?.explicit){if(!nativePairs||!motion||!beginNativeRelease({kind:'cancel'}))cancel();}state.autoIn=Math.max(1.5,state.autoIn);return state.auto;}
 function cancelGame(){const had=state.game!==null;state.game=null;return had;}
 function drain(){const batch=events;events=[];return batch;}
 function snapshot(){return {version:VERSION,kind:'omega',x:state.x,y:state.y,facing:state.facing,time:state.time,rng:state.rng,ai:{present:state.ai.present,x:state.ai.x,y:state.ai.y,facing:state.ai.facing},
  recentScenes:history.slice(),recentFamilies:families.slice(),sceneVisits:{...visits},completedScenes:{...completions},motionVisits:{...typesSeen},groupVisits:{...groupVisits}};}
 function reset(){initialize(null);return snapshot();}
 initialize(saved);
 return {state,tick,command,moveTo,hit,tap,drain,snapshot,reset,setAuto,cancelGame,summonAi};
}
World.create=function(kind,saved){return kind==='omega'?createOmega(saved):previousCreate.apply(this,arguments);};
World.omegaRevision=VERSION;World.omegaScenes=scenes;World.omegaMotionTypes=allTypes.slice();World.omegaHotspots=hotspots;
World.omegaFrameCount=frameCount;
World.omegaMotionStats={scenes:scenes.length,soloScenes:scenes.filter(s=>!s.paired).length,pairScenes:scenes.filter(s=>s.paired).length,types:allTypes.length,beats:scenes.reduce((n,s)=>n+s.steps.length,0),recentScenes:RECENT};
})();
