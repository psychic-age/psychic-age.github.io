/* Human gaze and complete-frame action timing. This module never draws or
   modifies eyes: the renderer may select only genuinely authored full frames. */
(function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(v,f=0)=>typeof v==='number'&&Number.isFinite(v)?v:f;
const directions=new Set(['left','right','up','down','forward','closed']);
function eyes(seed=1,delay=4.3){return {seed:Math.floor(finite(seed,1))>>>0,until:clamp(finite(delay,4.3),2.5,8),elapsed:0,duration:.16,active:false};}
function random(clock){clock.seed=(Math.imul(clock.seed,1664525)+1013904223)>>>0;return clock.seed/4294967296;}
function gaze(actor,intent,dt,clock,still=false){
 const source=intent&&typeof intent==='object'?intent:{},eyeY=actor.y-(source.eyeHeight||190);
 const x=finite(source.x,actor.x+(actor.facing||1)*100),y=finite(source.y,eyeY),dx=x-actor.x,dy=y-eyeY;
 let direction=directions.has(source.direction)?source.direction:null;
 if(!direction){
  if(source.resting)direction='closed';
  else if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)*.7)direction=dx<0?'left':'right';
  else if(dy>18)direction='down';else if(dy<-18)direction='up';else direction='forward';
 }
 const elapsed=clamp(finite(dt),0,.12);
 if(!still&&direction!=='closed'){
  if(clock.active){clock.elapsed+=elapsed;if(clock.elapsed>=clock.duration){clock.active=false;clock.elapsed=0;clock.until=4.2+random(clock)*3.2;}}
  else{clock.until-=elapsed;if(clock.until<=0){clock.active=true;clock.elapsed=0;clock.duration=.13+random(clock)*.05;}}
 }
 if(still||direction==='closed'){clock.active=false;clock.elapsed=0;}
 actor.gaze={target:typeof source.target==='string'?source.target:'partner',direction,x,y,blink:clock.active,
  blinkProgress:clock.active?clamp(clock.elapsed/clock.duration,0,1):0};
 return actor.gaze;
}
function setMotion(actor,value,duration=3){
 const raw=typeof value==='string'?{type:value}:value;
 if(!raw||typeof raw.type!=='string'||!raw.type){actor.motion=null;return;}
 const t=actor.transition,from=t?.fromPose,to=actor.pose,wasSeated=from==='sit'||from==='seated',seated=to==='sit'||to==='seated';
 const posture=!!window.CityWardStories?.nativeMotionRevision&&t&&finite(t.progress,1)<1&&from!==to&&
  (from==='sleep'&&to!=='sleep'||seated&&!wasSeated||wasSeated&&!seated&&to!=='sleep');
 const preparation=posture?Math.max(0,finite(t.duration,.55)-finite(t.elapsed)):0;
 actor.motion={type:raw.type,phase:preparation?'prepare':'perform',preparation,elapsed:0,duration:clamp(finite(duration,3),.2,30),progress:0,frame:0,frameCount:frameCount(raw.type),loop:raw.loop===true,loopDuration:clamp(finite(raw.loopDuration,1),.3,8)};
}
function frameCount(type){
 const kind=typeof type==='string'&&type.startsWith('ed_')?'eddie':'one';
 // Manifests load after the controller scripts, so read them at action time.
 // The declared count also lets the simulation run before image metadata arrives.
 const native=window.CityWardStories?.nativeMotionRevision?window.CityWardNativeSoloFrames?.[kind]?.clips?.[type]?.frames?.length:undefined;
 const illustrated=native??(window.CityWardOriginalFrames||window.CityActorSpriteFrames)?.[kind]?.clips?.[type]?.frames?.length;
 const declared=window.CityWardStories?.actorMotionFrameCounts?.[type];
 return Math.floor(clamp(finite(illustrated,finite(declared,4)),1,64));
}
function motion(actor,dt,still=false){
 const clip=actor.motion;if(!clip)return;
 const count=frameCount(clip.type);clip.frameCount=count;
 if(still){clip.phase='perform';clip.elapsed=clip.duration*.55;clip.progress=.55;clip.frame=Math.min(count-1,Math.floor(count*.55));clip.loop=false;return;}
 if(clip.phase==='prepare'){
  if(actor.transition&&finite(actor.transition.progress)<1)return;
  clip.phase='perform';clip.elapsed=0;clip.progress=0;clip.frame=0;
 }
 clip.elapsed=Math.min(clip.duration,clip.elapsed+clamp(finite(dt),0,.12));clip.progress=clamp(clip.elapsed/clip.duration,0,1);
 clip.frame=clip.loop?Math.floor(clip.elapsed/clip.loopDuration*count)%count:Math.min(count-1,Math.floor(clip.progress*count));
}
window.CityHumanBehavior={revision:2,eyes,gaze,setMotion,motion,frameCount};
})();
