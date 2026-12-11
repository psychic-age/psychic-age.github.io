/* Omega v3: every animation frame is one complete, individually illustrated PNG.
   Whole images can translate or mirror; character parts are never rebuilt or warped. */
(function(){
'use strict';
const sheets=new Map(),definitions=new Map();
const WIDTH=800,HEIGHT=464;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const number=(n,f=0)=>typeof n==='number'&&Number.isFinite(n)?n:f;
let manifestSeen=null,manifestError=null,scriptURL='';
try{scriptURL=document.currentScript?.src||'';}catch(e){}
function sourceURL(src){
 if(typeof src!=='string'||!src.trim())throw new Error('An Omega sprite source is missing.');
 try{return new URL(src,/^companions\//.test(src)&&scriptURL?scriptURL:document.baseURI||scriptURL).href;}catch(e){return src;}
}
function box(value,fallback){
 return value&&[value.x,value.y,value.width,value.height].every(Number.isFinite)&&value.width>0&&value.height>0?
  {x:value.x,y:value.y,width:value.width,height:value.height}:fallback;
}
function point(value,fallback){return value&&Number.isFinite(value.x)&&Number.isFinite(value.y)?{x:value.x,y:value.y}:fallback;}
function normalize(type,raw){
 if(!raw||!Array.isArray(raw.frames)||!raw.frames.length)throw new Error('No complete Omega frames for '+type+'.');
 const mode=raw.mode==='pair'?'pair':'solo';
 const frames=raw.frames.map((f,index)=>{
  if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.x<0||f.y<0||f.w<=0||f.h<=0)throw new Error('Invalid complete Omega frame '+type+'/'+index+'.');
  const omega=box(f.omega,{x:mode==='pair'?f.w*.3:0,y:0,width:mode==='pair'?f.w*.7:f.w,height:f.h});
  const ai=mode==='pair'?box(f.ai,{x:0,y:0,width:f.w*.35,height:f.h}):null;
  return {x:f.x,y:f.y,w:f.w,h:f.h,anchorX:number(f.anchorX,f.w/2),anchorY:number(f.anchorY,f.h),omega,ai,
   omegaHead:point(f.omegaHead,{x:omega.x+omega.width*.2,y:omega.y+omega.height*.2}),
   aiHead:ai?point(f.aiHead,{x:ai.x+ai.width/2,y:ai.y+ai.height*.14}):null};
 });
 const referenceHeight=number(raw.referenceHeight,Math.max(...frames.map(f=>f.omega.height)));
 const pixelScale=raw.logicalPixelScale;
 if(pixelScale!==undefined&&(!Number.isInteger(pixelScale)||pixelScale<1||pixelScale>8))throw new Error('Invalid Omega logical pixel scale for '+type+'.');
 let scale=pixelScale||(Number.isFinite(raw.scale)&&raw.scale>0?raw.scale:number(raw.targetHeight,260)/Math.max(1,referenceHeight));
 // Fit the entire illustrated action at one consistent scale, including tails,
 // extended claws and airborne frames. No source pixels are cropped for fitting.
 if(pixelScale){if(frames.some(f=>!Number.isInteger(f.w)||!Number.isInteger(f.h)||f.w*scale>WIDTH-12||f.h*scale>HEIGHT-12))throw new Error('Complete Omega pixel action '+type+' does not fit at its authored integer scale.');}
 else scale=Math.min(scale,(WIDTH-12)/Math.max(...frames.map(f=>f.w)),(HEIGHT-12)/Math.max(...frames.map(f=>f.h)));
 return {type,src:sourceURL(raw.src),mode,frames,scale:clamp(scale,.02,8),pixelScale:pixelScale||1,logical:pixelScale!==undefined,fps:clamp(number(raw.fps,4),.2,16),
  loop:raw.loop===true,nativeFacing:raw.nativeFacing===1?1:-1,omegaSide:raw.omegaSide==='left'?'left':'right',
  travelAligned:raw.travelAligned===true||['chase','chase_reverse'].includes(type)};
}
function refresh(){
 const manifest=window.CityOmegaSpriteFrames;
 if(manifest===manifestSeen&&definitions.size)return;
 manifestSeen=manifest;definitions.clear();manifestError=null;
 if(!manifest||typeof manifest!=='object'){manifestError=new Error('Omega sprite metadata is not loaded.');return;}
 const source=manifest.types&&typeof manifest.types==='object'?manifest.types:manifest;
 try{for(const [type,raw] of Object.entries(source))if(raw&&typeof raw==='object'&&Array.isArray(raw.frames))definitions.set(type,normalize(type,raw));}
 catch(e){manifestError=e;definitions.clear();}
 if(!definitions.size&&!manifestError)manifestError=new Error('The Omega sprite catalogue is empty.');
}
function asset(src){
 if(!sheets.has(src))sheets.set(src,{src,status:'idle',image:null,error:null,promise:null,attempt:0});
 return sheets.get(src);
}
function validateSheet(s){
 const width=s.image?.naturalWidth||s.image?.width,height=s.image?.naturalHeight||s.image?.height;
 if(!(width>0&&height>0))throw new Error('An Omega sprite sheet contains no image pixels.');
 for(const def of definitions.values())if(def.src===s.src)for(const f of def.frames)
  if(f.x+f.w>width||f.y+f.h>height)throw new Error('Frame '+def.type+' extends outside its Omega sprite sheet.');
}
function loadSheet(src){
 const s=asset(src);if(s.status==='ready')return Promise.resolve(true);if(s.promise)return s.promise;
 s.status='loading';s.error=null;s.attempt++;
 s.promise=new Promise((resolve,reject)=>{
  if(typeof Image==='undefined'){s.status='error';s.error=new Error('Image loading is unavailable.');reject(s.error);return;}
  const image=new Image();image.decoding='async';
  image.onload=()=>{try{s.image=image;validateSheet(s);s.status='ready';resolve(true);}catch(e){s.status='error';s.error=e;reject(e);}};
  image.onerror=()=>{s.status='error';s.error=new Error('Could not load Omega sprites: '+src);reject(s.error);};
  image.src=src;
 });
 const promise=s.promise;promise.then(()=>{if(s.promise===promise)s.promise=null;},()=>{if(s.promise===promise)s.promise=null;});return promise;
}
function load(type){
 refresh();if(manifestError)return Promise.reject(manifestError);
 if(type&&!definitions.has(type))return Promise.reject(new Error('No individually drawn Omega frames for '+type+'.'));
 const selected=type?[definitions.get(type)]:[...definitions.values()];
 return Promise.all([...new Set(selected.map(d=>d.src))].map(loadSheet)).then(()=>true);
}
function ready(type){
 refresh();if(manifestError)return false;
 if(type)return definitions.has(type)&&asset(definitions.get(type).src).status==='ready';
 return definitions.size>0&&[...definitions.values()].every(def=>asset(def.src).status==='ready');
}
function status(type){
 refresh();if(manifestError)return {status:'error',error:manifestError.message};
 if(type){const def=definitions.get(type);if(!def)return {status:'missing',error:'No drawn Omega frames for '+type+'.'};const s=asset(def.src);return {status:s.status,src:s.src,mode:def.mode,frames:def.frames.length,attempt:s.attempt,error:s.error?.message||null};}
 const defs=[...definitions.values()],unique=[...new Set(defs.map(d=>d.src))].map(asset);
 return {status:ready()?'ready':unique.some(s=>s.status==='error')?'error':unique.some(s=>s.status==='loading')?'loading':'idle',
  types:defs.length,frames:defs.reduce((n,d)=>n+d.frames.length,0),soloTypes:defs.filter(d=>d.mode==='solo').length,pairTypes:defs.filter(d=>d.mode==='pair').length,
  sheets:unique.length,readySheets:unique.filter(s=>s.status==='ready').length,
  errors:unique.filter(s=>s.status==='error').map(s=>({src:s.src,error:s.error?.message||'Image failed to load.'}))};
}
function frameIndex(def,sprite){
 if(Number.isFinite(sprite.frame))return clamp(Math.floor(sprite.frame),0,def.frames.length-1);
 if(sprite.loop===true||(sprite.loop!==false&&def.loop))return Math.floor(Math.max(0,number(sprite.age,number(sprite.elapsed)))*def.fps)%def.frames.length;
 const progress=clamp(number(sprite.progress,number(sprite.elapsed)/Math.max(.001,number(sprite.duration,1))),0,1);
 return Math.min(def.frames.length-1,Math.floor(progress*def.frames.length));
}
function placement(world,time=0){
 refresh();const sprite=world?.sprite;if(!sprite||!definitions.has(sprite.type)||sprite.phase==='approach')return null;
 const def=definitions.get(sprite.type);
 if(def.mode==='pair'&&(!world.ai?.present||!['perform','release'].includes(sprite.phase)))return null;
 const s=asset(def.src);if(s.status!=='ready')return null;
 const frame=def.frames[frameIndex(def,sprite)],scale=def.scale;
 const omegaX=number(world.x,455),omegaY=number(world.y,408),aiX=number(world.ai?.x,260),aiY=number(world.ai?.y,408);
 const pair=def.mode==='pair';
 const travelFacing=def.travelAligned?number(sprite.travelFacing):0;
 const flip=pair?(travelFacing?((travelFacing<0?-1:1)===def.nativeFacing?1:-1):((def.omegaSide==='right')===(omegaX>=aiX)?1:-1)):
  ((number(world.facing,-1)<0?-1:1)===def.nativeFacing?1:-1);
 const anchorX=number(sprite.anchorX,pair?(omegaX+aiX)/2:omegaX);
 const ground=number(sprite.anchorY,pair?Math.max(omegaY,aiY):omegaY-number(world.lift));
 const width=Math.round(frame.w*scale),height=Math.round(frame.h*scale);
 let left=anchorX-(flip===1?frame.anchorX:frame.w-frame.anchorX)*scale,top=ground-frame.anchorY*scale;
 const grid=def.pixelScale,snap=n=>Math.round(n/grid)*grid;
 left=clamp(snap(left),Math.ceil(6/grid)*grid,Math.floor((WIDTH-width-6)/grid)*grid);top=clamp(snap(top),Math.ceil(6/grid)*grid,Math.floor((HEIGHT-height-6)/grid)*grid);
 return {def,s,frame,scale,flip,left:Math.round(left),top:Math.round(top),width,height,scaleX:width/frame.w,scaleY:height/frame.h,time};
}
function draw(ctx,world,time=0){
 const p=placement(world,time);if(!p||!ctx)return false;
 const f=p.frame;ctx.save();ctx.imageSmoothingEnabled=false;
 if(p.flip===-1){ctx.translate(p.left+p.width,p.top);ctx.scale(-1,1);ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,0,0,p.width,p.height);}
 else ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,p.left,p.top,p.width,p.height);
 ctx.restore();return true;
}
function screenPoint(p,v){return {x:p.left+(p.flip===1?v.x:p.frame.w-v.x)*p.scaleX,y:p.top+v.y*p.scaleY};}
function screenBox(p,b){const q=screenPoint(p,{x:p.flip===1?b.x:b.x+b.width,y:b.y});return {x:Math.round(q.x),y:Math.round(q.y),width:Math.ceil(b.width*p.scaleX),height:Math.ceil(b.height*p.scaleY)};}
function actorBounds(world,time=0){const p=placement(world,time);if(!p)return null;return {omega:screenBox(p,p.frame.omega),...(p.frame.ai?{ai:screenBox(p,p.frame.ai)}:{})};}
function interactionPoints(world,time=0){const p=placement(world,time);if(!p)return null;return {omega:screenPoint(p,p.frame.omegaHead),...(p.frame.aiHead?{ai:screenPoint(p,p.frame.aiHead)}:{})};}
function pixelMode(){refresh();return definitions.size>0&&[...definitions.values()].every(d=>d.logical);}
function fallbackWorld(world,time=0){
 if(!pixelMode())return null;
 const type=world?.resting||world?.pose==='sleep'?'curl_sleep':world?.moving||world?.pose==='walk'||world?.pose==='stalk'?'stalk':'idle_breathe';
 const def=definitions.get(type);if(!def)return null;
 return {...world,ai:{...(world?.ai||{}),present:false},sprite:{type,phase:'idle',loop:true,age:number(world?.poseTime,time)}};
}
function drawFallback(ctx,world,time=0){const w=fallbackWorld(world,time);return w?draw(ctx,w,time):false;}
function fallbackBounds(world,time=0){const w=fallbackWorld(world,time);return w?actorBounds(w,time):null;}
function fallbackPoints(world,time=0){const w=fallbackWorld(world,time);return w?interactionPoints(w,time):null;}
function frameCounts(){refresh();return Object.fromEntries([...definitions].map(([type,def])=>[type,def.frames.length]));}
function frameCount(type){return frameCounts()[type]||0;}
window.CityOmegaSpritePlayer={revision:2,load,ready,status,draw,actorBounds,interactionPoints,frameCounts,frameCount,
 pixelMode,drawFallback,fallbackBounds,fallbackPoints,
 frameIndex:(type,sprite)=>{refresh();return definitions.has(type)?frameIndex(definitions.get(type),sprite||{}):null;}};
})();
