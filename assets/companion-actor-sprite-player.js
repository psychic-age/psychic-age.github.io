/* Authored Ai and Edwin pixel sprites. Gaze, blinks and actions select complete
   drawings; no eyes, heads, clothing or limbs are composited onto another body. */
(function(){
'use strict';
const WIDTH=800,HEIGHT=464,sheets=new Map(),actors=new Map(),wardActors=new Map(),omegaActors=new Map();
const finite=(n,f=0)=>typeof n==='number'&&Number.isFinite(n)?n:f;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const baseNames=['idle_forward','idle_left','idle_right','idle_blink','walk1','walk2','walk3','walk4','sit_forward','sit_left','sit_right','sit_blink','idle_up','idle_down','sit_down','sleep'];
const defaultAliases={one:{read:'ai_book_turn',drink:'ai_drink',cake:'ai_cake_bite',paper:'ai_paper_fold',float:'ai_float_object',stretch:'ai_stretch'},eddie:{read:'ed_book_turn',write:'ed_chart_write',carry:'ed_tray_carry',adjust:'ed_coat_adjust'}};
const defaultProps={ai_book_turn:['book','page','bookmark'],ai_drink:['tea','water','water_glass','spoon','steam'],ai_cake_bite:['cake','crumbs','strawberry','fork','spoon'],ai_paper_fold:['paper','crane','plane'],ai_brush_hair:['comb','ribbon','hairclip','mirror'],ai_stretch:[],ai_water_plant:['water','flowers','leaf'],ai_float_object:['paper','crane','plane','ball','blocks'],ed_chart_write:['chart','pen'],ed_book_turn:['book','page','bookmark'],ed_make_tea:['tea','pour','steam','spoon','water_glass'],ed_coat_adjust:['button','ribbon'],ed_tray_carry:['medical_tray','tea','water_glass','cake'],ed_tidy_bed:['blanket','pillow','clean','dust'],ed_wash_hands:['water','bubble','towel'],ed_seated_rest:['pillow','blanket'],ai_draw_sketch:['paper','pen','chart'],ai_hug_pillow:['pillow'],ai_tidy_books:['book','page','bookmark'],ai_roll_ball:['ball'],ed_check_watch:['clock'],ed_pick_up_pen:['pen','chart'],ed_polish_stethoscope:['stethoscope','tissue','clean'],ed_adjust_lamp:['lantern']};
let manifestSeen=null,wardManifestSeen=null,nativeManifestSeen=null,nativeModeSeen=null,omegaModeSeen=null,omegaProfileSeen=null,manifestError=null,wardError=null,omegaError=null,scriptURL='';
try{scriptURL=document.currentScript?.src||'';}catch(e){}
function sourceURL(src){
 if(typeof src!=='string'||!src.trim())throw new Error('A complete actor sprite source is missing.');
 try{return new URL(src,/^companions\//.test(src)&&scriptURL?scriptURL:document.baseURI||scriptURL).href;}catch(e){return src;}
}
function point(value,fallback){return value&&Number.isFinite(value.x)&&Number.isFinite(value.y)?{x:value.x,y:value.y}:fallback;}
function box(value,fallback){return value&&[value.x,value.y,value.width,value.height].every(Number.isFinite)&&value.width>0&&value.height>0?{x:value.x,y:value.y,width:value.width,height:value.height}:fallback;}
function normalizeClip(key,raw,isBase){
 if(!raw||!Array.isArray(raw.frames)||!raw.frames.length)throw new Error('No complete actor frames for '+key+'.');
 const native=Object.prototype.hasOwnProperty.call(raw,'sourceScale'),scale=native?raw.sourceScale:finite(raw.logicalPixelScale,2);
 if(native?!(Number.isFinite(scale)&&scale>0&&scale<=8):(!Number.isInteger(scale)||scale<1||scale>8))throw new Error('Invalid actor source scale for '+key+'.');
 const pixelGrid=native?finite(raw.pixelGrid,1):scale;
 if(!Number.isInteger(pixelGrid)||pixelGrid<1||pixelGrid>8)throw new Error('Invalid actor position grid for '+key+'.');
 const frames=raw.frames.map((f,index)=>{
  if(!f||![f.x,f.y,f.w,f.h].every(Number.isInteger)||f.x<0||f.y<0||f.w<=0||f.h<=0)throw new Error('Invalid logical pixel frame '+key+'/'+index+'.');
  if(f.w*scale>WIDTH-12||f.h*scale>HEIGHT-12)throw new Error('Complete actor frame '+key+'/'+index+' exceeds the scene at its pixel scale.');
  const body=box(f.body,{x:0,y:0,width:f.w,height:f.h});
  return {x:f.x,y:f.y,w:f.w,h:f.h,anchorX:Math.round(finite(f.anchorX,f.w/2)),anchorY:Math.round(finite(f.anchorY,f.h)),body,
   head:point(f.head,{x:body.x+body.width*.5,y:body.y+body.height*.15}),hands:point(f.hands,{x:body.x+body.width*.65,y:body.y+body.height*.62})};
 });
 const poseMap=isBase?{...Object.fromEntries(baseNames.map((name,index)=>[name,index])),...(raw.poseMap||{})}:null;
 return {key,src:sourceURL(raw.src),frames,scale,pixelGrid,native,poseMap,fps:clamp(finite(raw.fps,4),.2,16),loop:raw.loop!==false,
  mirrorWithFacing:raw.mirrorWithFacing===true,nativeFacing:raw.nativeFacing===-1?-1:1,
  ownedEffects:Array.isArray(raw.ownedEffects)?raw.ownedEffects:defaultProps[key]||[]};
}
function nativeWard(){return !!window.CityWardStories?.nativeMotionRevision;}
function nativeOmega(){return !!(window.CityOmegaScenes?.nativePairRevision||window.CityOmegaNativePairFrames);}
function sourceWard(){return !!(window.CityWardOriginalFrames||window.CityWardStories?.originalSourceRevision||nativeWard());}
function readProfiles(source,target){
 for(const kind of ['one','eddie']){
  const raw=source?.[kind];if(!raw)continue;
  const base=normalizeClip(kind+':base',raw.base,true),clips=new Map(),transitions=new Map();
  for(const [key,value]of Object.entries(raw.clips||{}))clips.set(key,normalizeClip(key,value,false));
  for(const [key,value]of Object.entries(raw.transitions||{}))transitions.set(key,normalizeClip(key,value,false));
  target.set(kind,{kind,base,clips,transitions,aliases:{...defaultAliases[kind],...(raw.aliases||{})}});
 }
}
function refresh(){
 const manifest=window.CityActorSpriteFrames,wardManifest=window.CityWardOriginalFrames,nativeManifest=window.CityWardNativeSoloFrames,native=nativeWard(),omega=nativeOmega();
 const omegaProfile=window.CityWardArtRestoration?.status==='ready'?window.CityWardArtRestoration.originalAiProfile:wardManifest?.one;
 if(manifest===manifestSeen&&wardManifest===wardManifestSeen&&nativeManifest===nativeManifestSeen&&native===nativeModeSeen&&omega===omegaModeSeen&&omegaProfile===omegaProfileSeen&&(actors.size||wardActors.size||omegaActors.size||manifestError||wardError||omegaError))return;
 manifestSeen=manifest;wardManifestSeen=wardManifest;nativeManifestSeen=nativeManifest;nativeModeSeen=native;omegaModeSeen=omega;omegaProfileSeen=omegaProfile;actors.clear();wardActors.clear();omegaActors.clear();manifestError=null;wardError=null;omegaError=null;
 if(!manifest||typeof manifest!=='object')manifestError=new Error('Actor pixel sprite metadata is not loaded.');
 else try{readProfiles(manifest,actors);}catch(e){manifestError=e;actors.clear();}
 if(!actors.size&&!manifestError)manifestError=new Error('The actor pixel sprite catalogue is empty.');
 // Each room keeps its own profile even if the other room's extension is
 // missing or malformed. New clips extend only the canonical ward actors.
 try{
  if(wardManifest)readProfiles(wardManifest,wardActors);
  if(native){
   if(!wardActors.has('one')||!wardActors.has('eddie'))throw new Error('Missing complete original ward sprites for native motions.');
   if(!nativeManifest||typeof nativeManifest!=='object'||typeof nativeManifest.sourceRevision!=='string'||!nativeManifest.sourceRevision.trim())throw new Error('Native solo sprite metadata and source revision are not loaded.');
   for(const [kind,actor]of wardActors){
    for(const [key,raw]of Object.entries(nativeManifest[kind]?.clips||{})){
     if(key==='ed_tidy_bed')continue;
     if(!Object.prototype.hasOwnProperty.call(raw||{},'sourceScale'))throw new Error('Native solo clip '+key+' must retain its calibrated source scale.');
     actor.clips.set(key,normalizeClip(key,raw,false));
    }
    actor.clips.delete('ed_tidy_bed');
   }
  }
 }catch(e){wardError=e;wardActors.clear();}
 // The sewer uses the identical original Ai cells at half the ward scale.
 // Keep this profile separate so neither room's size nor error state can leak.
 if(omega)try{
  const raw=omegaProfile;if(!raw?.base||!(Number.isFinite(raw.base.sourceScale)&&raw.base.sourceScale>0))throw new Error('The original Ai source is required for native Omega pairs.');
  const smaller=value=>({...value,sourceScale:value.sourceScale*.5,pixelGrid:1});
  const base=normalizeClip('one:base',smaller(raw.base),true),transitions=new Map();
  for(const [key,value]of Object.entries(raw.transitions||{}))transitions.set(key,normalizeClip(key,smaller(value),false));
  omegaActors.set('one',{kind:'one',base,clips:new Map(),transitions,aliases:{}});
 }catch(e){omegaError=e;omegaActors.clear();}
}
function asset(src){if(!sheets.has(src))sheets.set(src,{src,status:'idle',image:null,promise:null,error:null,attempt:0});return sheets.get(src);}
function profile(kind,options={}){
 if(options.room==='omega')return (nativeOmega()?omegaActors:actors).get(kind);
 // A failed original catalogue load must never bring back an unrelated face.
 return sourceWard()?wardActors.get(kind):actors.get(kind);
}
function profileError(options={}){return options.room==='omega'?(nativeOmega()?omegaError:manifestError):sourceWard()?wardError:manifestError;}
function profileKinds(options={}){return [...(options.room==='omega'?(nativeOmega()?omegaActors:actors):sourceWard()?wardActors:actors).keys()];}
function profileClips(actor,options={}){return actor?(options.baseOnly?[actor.base]:[actor.base,...actor.clips.values(),...actor.transitions.values()]):[];}
function allClips(kind,options={}){return profileClips(profile(kind,options),options);}
function validateSheet(s){
 const width=s.image?.naturalWidth||s.image?.width,height=s.image?.naturalHeight||s.image?.height;
 if(!(width>0&&height>0))throw new Error('An actor sprite sheet has no usable pixels.');
 for(const source of [actors,wardActors,omegaActors])for(const actor of source.values())for(const clip of profileClips(actor))if(clip.src===s.src)for(const frame of clip.frames)
  if(frame.x+frame.w>width||frame.y+frame.h>height)throw new Error('Actor frame '+clip.key+' extends outside its source image.');
}
function loadSheet(src){
 const s=asset(src);if(s.status==='ready')return Promise.resolve(true);if(s.promise)return s.promise;
 s.status='loading';s.error=null;s.attempt++;
 s.promise=new Promise((resolve,reject)=>{
  if(typeof Image==='undefined'){s.status='error';s.error=new Error('Image loading is unavailable.');reject(s.error);return;}
  const image=new Image();image.decoding='async';
  image.onload=()=>{try{s.image=image;validateSheet(s);s.status='ready';resolve(true);}catch(e){s.error=e;s.status='error';reject(e);}};
  image.onerror=()=>{s.error=new Error('Could not load actor pixels: '+src);s.status='error';reject(s.error);};image.src=src;
 });
 const promise=s.promise;promise.then(()=>{if(s.promise===promise)s.promise=null;},()=>{if(s.promise===promise)s.promise=null;});return promise;
}
function load(kind,options={}){
 refresh();const error=profileError(options);if(error)return Promise.reject(error);
 const kinds=kind?[kind]:profileKinds(options);if(!kinds.length||kinds.some(k=>!profile(k,options)))return Promise.reject(new Error('Missing complete pixel sprites for '+kind+'.'));
 return Promise.all([...new Set(kinds.flatMap(k=>allClips(k,options).map(c=>c.src)))].map(loadSheet)).then(()=>true);
}
function ready(kind,options={}){refresh();if(profileError(options))return false;const kinds=kind?[kind]:profileKinds(options);return kinds.length>0&&kinds.every(k=>profile(k,options)&&allClips(k,options).every(c=>asset(c.src).status==='ready'));}
function status(kind,options={}){
 refresh();const error=profileError(options);if(error)return {status:'error',error:error.message};
 const kinds=kind?[kind]:profileKinds(options),clips=kinds.flatMap(k=>allClips(k,options)),unique=[...new Set(clips.map(c=>c.src))].map(asset);
 if(!clips.length)return {status:'missing',error:'No complete pixel actor sprites for '+kind+'.'};
 return {status:ready(kind,options)?'ready':unique.some(s=>s.status==='error')?'error':unique.some(s=>s.status==='loading')?'loading':'idle',actors:kinds.length,
  clips:clips.length,frames:clips.reduce((n,c)=>n+c.frames.length,0),sheets:unique.length,readySheets:unique.filter(s=>s.status==='ready').length,
  errors:unique.filter(s=>s.status==='error').map(s=>({src:s.src,error:s.error?.message||'Image failed to load.'}))};
}
function select(kind,state,time=0,options={}){
 refresh();const actor=profile(kind,options);if(!actor)return null;const pose=typeof state?.pose==='string'?state.pose:'idle',motion=state?.motion;
 let clip=null;
 if(motion?.type&&(!motion.phase||motion.phase==='perform')&&actor.clips.has(motion.type))clip=actor.clips.get(motion.type);
 // A present motion:null explicitly selects the authored base/gaze drawing.
 // Legacy pose aliases are only for callers predating the motion contract.
 else if(!Object.prototype.hasOwnProperty.call(state||{},'motion')&&!state?.moving&&pose!=='walk'&&actor.clips.has(actor.aliases[pose]))clip=actor.clips.get(actor.aliases[pose]);
 if(motion?.type&&(!motion.phase||motion.phase==='perform')&&!clip&&options.room!=='omega'&&nativeWard())return null;
 if(clip){
  let index;if(Number.isFinite(motion?.frame)&&motion?.type===clip.key)index=Math.floor(motion.frame);
  else if(motion?.loop===false&&motion?.type===clip.key)index=Math.floor(clamp(finite(motion.progress),0,1)*clip.frames.length);
  else index=Math.floor(Math.max(0,finite(motion?.elapsed,finite(state?.poseTime,time)))*clip.fps)%clip.frames.length;
  return {clip,index:clamp(index,0,clip.frames.length-1),name:clip.key,flip:clip.mirrorWithFacing&&(finite(state?.facing,1)<0?-1:1)!==clip.nativeFacing?-1:1};
 }
 const gaze=state?.gaze||{},direction=gaze.direction||'forward',sitting=pose==='sit'||pose==='seated',sleep=pose==='sleep'||(state?.resting===true&&direction==='closed');
 const transition=state?.transition;
 if(!state?.moving&&pose!=='walk'&&transition&&typeof transition.fromPose==='string'&&Number.isFinite(transition.elapsed)&&Number.isFinite(transition.duration)&&transition.duration>0&&transition.elapsed<transition.duration&&finite(transition.progress,1)<1&&transition.fromPose!==pose){
  const from=transition.fromPose,wasSitting=from==='sit'||from==='seated';
  const type=from==='sleep'&&!sleep?'wake_up':sitting&&!wasSitting?'sit_down':wasSitting&&!sitting&&!sleep?'stand_up':null;
  const drawn=type&&actor.transitions.get(type);
  if(drawn){const progress=clamp(finite(transition.elapsed)/Math.max(.01,finite(transition.duration,.55)),0,1);
   return {clip:drawn,index:Math.min(drawn.frames.length-1,Math.floor(progress*drawn.frames.length)),name:type,flip:1};}
 }
 let name='idle_forward',flip=1;
 if(sleep){name='sleep';flip=finite(state?.facing,1)<0?-1:1;}
 else if(state?.moving||pose==='walk'||pose==='stalk'){
  name='walk'+(1+clamp(Math.floor(finite(state?.frame,Math.floor(finite(state?.poseTime,time)*7)%4)),0,3));flip=finite(state?.facing,1)<0?-1:1;
 }else if(gaze.blink===true||direction==='closed'||pose==='blink')name=sitting?'sit_blink':'idle_blink';
 else if(sitting)name=direction==='left'?'sit_left':direction==='right'?'sit_right':direction==='down'?'sit_down':'sit_forward';
 else name=direction==='left'?'idle_left':direction==='right'?'idle_right':direction==='up'?'idle_up':direction==='down'?'idle_down':'idle_forward';
 const index=actor.base.poseMap[name];return {clip:actor.base,index:clamp(Math.floor(finite(index)),0,actor.base.frames.length-1),name,flip};
}
function placement(kind,state,time=0,options={}){
 const selection=select(kind,state,time,options);if(!selection)return null;const {clip,index,flip}=selection,s=asset(clip.src);if(s.status!=='ready')return null;
 const frame=clip.frames[index],smallLegacy=kind==='one'&&options.room==='omega'&&!clip.native,scale=smallLegacy?1:clip.scale,width=frame.w*scale,height=frame.h*scale;
 const x=finite(state?.x,kind==='one'?350:535),ground=finite(state?.y,400)-finite(state?.lift);
 const mattress=options.room!=='omega'&&kind==='one'&&selection.name==='sleep'&&x>=65&&x<=320&&ground<370?28:0;
 const grid=smallLegacy?1:clip.pixelGrid,snap=n=>Math.round(n/grid)*grid;
 const sourceLeft=snap(x-(flip===1?frame.anchorX:frame.w-frame.anchorX)*scale),exiting=kind==='one'&&options.room==='omega'&&nativeOmega()&&state?.exiting===true;
 const left=exiting?sourceLeft:clamp(sourceLeft,Math.ceil(6/grid)*grid,Math.floor((WIDTH-width-6)/grid)*grid);
 const top=clamp(snap(ground-mattress-frame.anchorY*scale),Math.ceil(6/grid)*grid,Math.floor((HEIGHT-height-6)/grid)*grid);
 return {...selection,s,frame,scale,left,top,width,height};
}
function draw(ctx,kind,state,time=0,options={}){
 const p=placement(kind,state,time,options);if(!p||!ctx)return false;const f=p.frame;ctx.save();ctx.imageSmoothingEnabled=false;
 if(p.flip===-1){ctx.translate(p.left+p.width,p.top);ctx.scale(-1,1);ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,0,0,p.width,p.height);}
 else ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,p.left,p.top,p.width,p.height);ctx.restore();return true;
}
function screenPoint(p,v){return {x:p.left+(p.flip===1?v.x:p.frame.w-v.x)*p.scale,y:p.top+v.y*p.scale};}
function actorBounds(kind,state,time=0,options={}){const p=placement(kind,state,time,options);if(!p)return null;const b=p.frame.body,q=screenPoint(p,{x:p.flip===1?b.x:b.x+b.width,y:b.y});return {x:q.x,y:q.y,width:b.width*p.scale,height:b.height*p.scale};}
function interactionPoints(kind,state,time=0,options={}){const p=placement(kind,state,time,options);return p?{head:screenPoint(p,p.frame.head),hands:screenPoint(p,p.frame.hands)}:null;}
function ownedEffects(kind,state,time=0,options={}){return select(kind,state,time,options)?.clip.ownedEffects||[];}
function frameCounts(kind,options={}){refresh();const counts=k=>{const a=profile(k,options);return a?{base:a.base.frames.length,...Object.fromEntries([...a.clips,...a.transitions].map(([name,clip])=>[name,clip.frames.length]))}:{}};return kind?counts(kind):Object.fromEntries(profileKinds(options).map(k=>[k,counts(k)]));}
function frameCount(kind,type,options={}){return frameCounts(kind,options)[type==='base'||type===kind+':base'?'base':type]||0;}
function loadSelection(kind,state,time,options={}){
 const item=select(kind,state,time,options);
 return item?loadSheet(item.clip.src):Promise.reject(profileError(options)||new Error('Missing ward drawing: '+kind));
}
function readySelection(kind,state,time,options={}){
 const item=select(kind,state,time,options);
 return !!item&&asset(item.clip.src).status==='ready';
}
window.CityActorSpritePlayer={revision:6,loadSelection,readySelection,load,ready,status,draw,actorBounds,interactionPoints,ownedEffects,frameCounts,frameCount,
 selection:(kind,state,time=0,options={})=>{const s=select(kind,state,time,options);return s?{clip:s.clip.key,frame:s.index,name:s.name,flip:s.flip}:null;}};
})();

