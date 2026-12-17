/* Complete, individually drawn PNG frames for Ai and Edwin's paired actions.
   A frame is drawn once as a single image. No body parts are synthesized or warped. */
(function(){
'use strict';
const sheets=new Map(),definitions=new Map();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(v,f=0)=>typeof v==='number'&&Number.isFinite(v)?v:f;
const WIDTH=800,HEIGHT=464;
let manifestSeen=null,manifestError=null,nativeSeen=null,sourceRevision=null;
let scriptURL='';try{scriptURL=document.currentScript?.src||'';}catch(e){}
function sourceURL(src){
 if(typeof src!=='string'||!src.trim())throw new Error('A paired sprite source is missing.');
 try{return new URL(src,/^companions\//.test(src)&&scriptURL?scriptURL:document.baseURI||scriptURL).href;}catch(e){return src;}
}
function point(p,fallback){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:fallback;}
function box(b,fallback){
 if(b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>0&&b.height>0)return {x:b.x,y:b.y,width:b.width,height:b.height};
 return fallback;
}
function nativeSource(){return !!(window.CityWardOriginalFrames||window.CityWardStories?.originalSourceRevision||window.CityWardStories?.nativeMotionRevision||window.CityActorSpriteFrames?.sourceRevision||window.CityWardNativePairFrames);}
function normalize(type,raw,native=false){
 if(!raw||!Array.isArray(raw.frames)||!raw.frames.length)throw new Error('No complete frames for '+type+'.');
 if(native&&raw.frames.length<4)throw new Error('A source-style pair needs complete preparation, contact, hold and release frames: '+type+'.');
 const frames=raw.frames.map((f,index)=>{
  if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.x<0||f.y<0||f.w<=0||f.h<=0)throw new Error('Invalid complete frame '+type+'/'+index+'.');
  const ax=finite(f.anchorX,f.w/2),ay=finite(f.anchorY,f.h);
  const ai=box(f.ai,{x:0,y:0,width:f.w/2,height:f.h}),eddie=box(f.eddie,{x:f.w/2,y:0,width:f.w/2,height:f.h});
  if(native&&(![f.x,f.y,f.w,f.h].every(Number.isInteger)||ax<0||ax>f.w||ay<0||ay>f.h||
   [ai,eddie].some(b=>b.x<0||b.y<0||b.x+b.width>f.w||b.y+b.height>f.h)))throw new Error('Invalid source geometry for '+type+'/'+index+'.');
  return {src:sourceURL(f.src||raw.src),x:f.x,y:f.y,w:f.w,h:f.h,anchorX:ax,anchorY:ay,
   ai,eddie,aiAnchor:point(f.aiAnchor,{x:ai.x+ai.width/2,y:ai.y+ai.height}),eddieAnchor:point(f.eddieAnchor,{x:eddie.x+eddie.width/2,y:eddie.y+eddie.height}),
   hands:point(f.hands,{x:ax,y:ay-f.h*.27}),hug:point(f.hug,null)};
 });
 const referenceHeight=finite(raw.referenceHeight,Math.max(...frames.flatMap(f=>[f.ai.height,f.eddie.height])));
 const pixelScale=raw.logicalPixelScale;
 if(pixelScale!==undefined&&(!Number.isInteger(pixelScale)||pixelScale<1||pixelScale>8))throw new Error('Invalid logical pixel scale for '+type+'.');
 const scale=native?finite(raw.sourceScale,finite(raw.scale,finite(raw.targetHeight,256)/Math.max(1,referenceHeight))):pixelScale||(Number.isFinite(raw.scale)&&raw.scale>0?raw.scale:finite(raw.targetHeight,256)/Math.max(1,referenceHeight));
 if(native&&(!(scale>0)||scale>8||frames.some(f=>f.w*scale>WIDTH-8||f.h*scale>HEIGHT-8)))throw new Error('Complete source pair '+type+' does not fit at its calibrated scale.');
 if(native&&(Math.max(...frames.map(f=>f.anchorX))+Math.max(...frames.map(f=>f.w-f.anchorX))>(WIDTH-8)/scale||
  Math.max(...frames.map(f=>f.anchorY))+Math.max(...frames.map(f=>f.h-f.anchorY))>(HEIGHT-8)/scale))throw new Error('Source pair '+type+' cannot keep its common anchor inside the room.');
 if(pixelScale&&frames.some(f=>!Number.isInteger(f.w)||!Number.isInteger(f.h)||f.w*scale>WIDTH-8||f.h*scale>HEIGHT-8))throw new Error('Complete pixel pair '+type+' does not fit at its authored integer scale.');
 const grid=native?finite(raw.pixelGrid,1):pixelScale||1;
 if(!Number.isInteger(grid)||grid<1||grid>8)throw new Error('Invalid pair position grid for '+type+'.');
 const phaseMap=raw.phaseMap&&typeof raw.phaseMap==='object'?raw.phaseMap:{};
 if(native)for(const sequence of Object.values(phaseMap)){
  const indices=Array.isArray(sequence)?sequence:[sequence];
  if(!indices.length||indices.some(i=>!Number.isInteger(i)||i<0||i>=frames.length))throw new Error('Invalid source pair phase sequence for '+type+'.');
 }
 return {type,native,src:frames[0].src,frames,scale:native?scale:clamp(scale,.02,8),pixelScale:grid,fps:clamp(finite(raw.fps,2.5),.2,12),phaseMap,
  loopPhases:new Set(Array.isArray(raw.loopPhases)?raw.loopPhases:[]),mirrorWithFacing:native?raw.mirrorWithFacing===true:raw.mirrorWithFacing!==false,
  ownedEffects:Array.isArray(raw.ownedEffects)?raw.ownedEffects:[],authoredAiSide:raw.aiSide==='right'?'right':'left'};
}
function refresh(){
 const native=nativeSource(),manifest=native?window.CityWardNativePairFrames:window.CityWardSpriteFrames;
 if(manifest===manifestSeen&&native===nativeSeen&&(definitions.size||manifestError))return;
 manifestSeen=manifest;nativeSeen=native;definitions.clear();manifestError=null;sourceRevision=manifest?.sourceRevision||null;
 if(!manifest||typeof manifest!=='object'){manifestError=new Error((native?'Source-style paired':'Paired')+' sprite metadata is not loaded.');return;}
 if(native&&(typeof sourceRevision!=='string'||!sourceRevision.trim())){manifestError=new Error('Source-style paired sprites must identify their source revision.');return;}
 const source=manifest.types&&typeof manifest.types==='object'?manifest.types:manifest;
 try{for(const [type,raw] of Object.entries(source)){if(raw&&typeof raw==='object'&&Array.isArray(raw.frames))definitions.set(type,normalize(type,raw,native));}}
 catch(e){manifestError=e;definitions.clear();}
 if(!definitions.size&&!manifestError)manifestError=new Error('The paired sprite catalogue is empty.');
}
function asset(src){
 if(!sheets.has(src))sheets.set(src,{src,status:'idle',image:null,error:null,promise:null,attempt:0});
 return sheets.get(src);
}
function validateSheet(s){
 const iw=s.image?.naturalWidth||s.image?.width,ih=s.image?.naturalHeight||s.image?.height;
 if(!(iw>0&&ih>0))throw new Error('A paired sprite sheet contains no image pixels.');
 for(const def of definitions.values())for(const f of def.frames)if(f.src===s.src&&(f.x+f.w>iw||f.y+f.h>ih))throw new Error('Frame '+def.type+' extends outside its paired sprite image.');
}
function loadSheet(src){
 const s=asset(src);if(s.status==='ready')return Promise.resolve(true);if(s.promise)return s.promise;
 s.status='loading';s.error=null;s.attempt++;
 s.promise=new Promise((resolve,reject)=>{
  if(typeof Image==='undefined'){s.status='error';s.error=new Error('Image loading is unavailable.');reject(s.error);return;}
  const img=new Image();img.decoding='async';
  img.onload=()=>{try{s.image=img;validateSheet(s);s.status='ready';resolve(true);}catch(e){s.status='error';s.error=e;reject(e);}};
  img.onerror=()=>{s.status='error';s.error=new Error('Could not load paired sprites: '+src);reject(s.error);};
  img.src=src;
 });
 const promise=s.promise;promise.then(()=>{if(s.promise===promise)s.promise=null;},()=>{if(s.promise===promise)s.promise=null;});return promise;
}
function load(type){
 refresh();if(manifestError)return Promise.reject(manifestError);
 if(type&&!definitions.has(type))return Promise.reject(new Error('No individually drawn sprite frames for '+type+'.'));
 const selected=type?[definitions.get(type)]:[...definitions.values()];
 return Promise.all([...new Set(selected.flatMap(d=>d.frames.map(f=>f.src)))].map(loadSheet)).then(()=>true);
}
function ready(type){
 refresh();if(manifestError)return false;
 if(type)return definitions.has(type)&&definitions.get(type).frames.every(f=>asset(f.src).status==='ready');
 return definitions.size>0&&[...definitions.values()].every(d=>d.frames.every(f=>asset(f.src).status==='ready'));
}
function loadFrame(type,index){
 refresh();if(manifestError)return Promise.reject(manifestError);
 const frame=definitions.get(type)?.frames[index];
 return frame?loadSheet(frame.src):Promise.reject(new Error('No approved complete frame '+type+'/'+index+'.'));
}
function readyFrame(type,index){refresh();const frame=definitions.get(type)?.frames[index];return !manifestError&&!!frame&&asset(frame.src).status==='ready';}
function status(type){
 refresh();const provenance=nativeSeen?{source:'native',sourceRevision}:{};
 if(manifestError)return {status:'error',error:manifestError.message,...provenance};
 if(type){const d=definitions.get(type);if(!d)return {status:'missing',error:'No drawn frames for '+type+'.',...provenance};const unique=[...new Set(d.frames.map(f=>f.src))].map(asset);return {status:ready(type)?'ready':unique.some(s=>s.status==='error')?'error':unique.some(s=>s.status==='loading')?'loading':'idle',src:d.src,frames:d.frames.length,sheets:unique.length,readySheets:unique.filter(s=>s.status==='ready').length,attempt:Math.max(...unique.map(s=>s.attempt)),error:unique.find(s=>s.error)?.error.message||null,...provenance};}
 const defs=[...definitions.values()],unique=[...new Set(defs.flatMap(d=>d.frames.map(f=>f.src)))].map(asset);
 return {status:ready()?'ready':unique.some(s=>s.status==='error')?'error':unique.some(s=>s.status==='loading')?'loading':'idle',
  types:defs.length,frames:defs.reduce((n,d)=>n+d.frames.length,0),sheets:unique.length,readySheets:unique.filter(s=>s.status==='ready').length,
  errors:unique.filter(s=>s.status==='error').map(s=>({src:s.src,error:s.error?.message||'Image failed to load.'})),...provenance};
}
function frameIndex(def,contact){
 const phase=contact.phase||'hold',count=def.frames.length;
 const defaults=def.native&&count===4?{reach:[0,1],touch:1,hold:2,squeeze:2,sway:2,release:[2,3],prepare:0,support:1,clean:1,tourniquet:1,insert:1,draw:2,withdraw:[2,3],press:3,wrap:3}:
  count>=8?{prepare:0,support:1,tourniquet:1,clean:2,insert:3,draw:4,withdraw:5,press:6,wrap:7,release:7,reach:0,touch:1,hold:4}:
  {reach:0,touch:1,hold:2,squeeze:[1,2],sway:[1,2],release:3,prepare:0,support:1,clean:1,insert:1,draw:2,withdraw:2,press:2,wrap:3};
 const selection=Object.prototype.hasOwnProperty.call(def.phaseMap,phase)?def.phaseMap[phase]:defaults[phase]??2;
 if(Array.isArray(selection)&&selection.length){
  const valid=selection.filter(Number.isFinite);if(!valid.length)return 0;
  // Reaching and releasing run through their drawn sequence once. Only an explicitly
  // held action can cycle; the last release image must never jump back to its first.
  const holdPhase=['hold','squeeze','sway','support'].includes(phase),loop=holdPhase&&(!def.native||def.loopPhases.has(phase));
  const progress=clamp(finite(contact.progress,finite(contact.elapsed)/Math.max(.001,finite(contact.duration,1))),0,1);
  const index=loop?Math.floor(Math.max(0,finite(contact.age,finite(contact.elapsed)))*def.fps)%valid.length:Math.min(valid.length-1,Math.floor(progress*valid.length));
  return clamp(Math.floor(valid[index]),0,count-1);
 }
 return clamp(Math.floor(finite(selection,0)),0,count-1);
}
function geometry(def,index,anchorX,ground,actualLeft){
 const f=def.frames[index],scale=def.scale,authoredLeft=def.authoredAiSide==='left',flip=def.mirrorWithFacing&&authoredLeft!==actualLeft?-1:1;
 const dw=f.w*scale,dh=f.h*scale;
 if(def.native){
  // Position the common ground anchor, not each differently cropped image. A
  // whole sequence then keeps the same size and ground even beside room edges.
  const leftExtent=Math.max(...def.frames.map(v=>(flip===1?v.anchorX:v.w-v.anchorX)*scale));
  const rightExtent=Math.max(...def.frames.map(v=>(flip===1?v.w-v.anchorX:v.anchorX)*scale));
  const above=Math.max(...def.frames.map(v=>v.anchorY*scale)),below=Math.max(...def.frames.map(v=>(v.h-v.anchorY)*scale));
  const grid=def.pixelScale,snap=n=>Math.round(n/grid)*grid;
  anchorX=clamp(snap(anchorX),4+leftExtent,WIDTH-4-rightExtent);ground=clamp(snap(ground),4+above,HEIGHT-4-below);
  return {def,frame:f,index,scale,flip,anchorX,ground,left:anchorX-(flip===1?f.anchorX:f.w-f.anchorX)*scale,top:ground-f.anchorY*scale,
   width:dw,height:dh,scaleX:scale,scaleY:scale};
 }
 let left=anchorX-(flip===1?f.anchorX:f.w-f.anchorX)*scale,top=ground-f.anchorY*scale;
 const grid=def.pixelScale,snap=n=>Math.round(n/grid)*grid;
 left=clamp(snap(left),Math.ceil(4/grid)*grid,Math.max(Math.ceil(4/grid)*grid,Math.floor((WIDTH-dw-4)/grid)*grid));top=Math.max(Math.ceil(4/grid)*grid,snap(top));
 return {def,frame:f,index,scale,flip,anchorX,ground,left:Math.round(left),top:Math.round(top),width:Math.round(dw),height:Math.round(dh),scaleX:Math.round(dw)/f.w,scaleY:Math.round(dh)/f.h};
}
function selected(world){
 refresh();const contact=world?.contact;if(!contact||!definitions.has(contact.type))return null;
 const def=definitions.get(contact.type),anchor=contact.pairAnchor;
 // A release that was started before routing away can finish at its captured
 // position. Other approach steps keep their separate original walk drawings.
 const continuingRelease=def.native&&contact.phase==='release'&&anchor&&Number.isFinite(anchor.x)&&Number.isFinite(anchor.y);
 if(world?.story?.phase!=='perform'&&!continuingRelease)return null;
 if(def.native&&(world.moving||world.eddie?.moving)&&!continuingRelease)return null;
 const index=frameIndex(def,contact),aiX=finite(world.x,350),edX=finite(world.eddie?.x,490),aiY=finite(world.y,395),edY=finite(world.eddie?.y,400);
 const side=anchor?.aiSide==='left'?true:anchor?.aiSide==='right'?false:aiX<=edX;
 return geometry(def,index,finite(anchor?.x,(aiX+edX)/2),finite(anchor?.y,Math.max(aiY,edY)),side);
}
function placement(world,time=0){
 const p=selected(world);if(!p)return null;const s=asset(p.frame.src);return s.status==='ready'?{...p,s,world,time}:null;
}
function draw(ctx,world,time=0){
 const p=placement(world,time);if(!p||!ctx)return false;
 const f=p.frame;ctx.save();ctx.imageSmoothingEnabled=false;
 if(p.flip===-1){ctx.translate(p.left+p.width,p.top);ctx.scale(-1,1);ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,0,0,p.width,p.height);}
 else ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,p.left,p.top,p.width,p.height);
 ctx.restore();return true;
}
function screenPoint(p,point){
 if(p.def.native)return {x:p.anchorX+(point.x-p.frame.anchorX)*p.scale*(p.flip===1?1:-1),y:p.ground+(point.y-p.frame.anchorY)*p.scale};
 return {x:p.left+(p.flip===1?point.x:p.frame.w-point.x)*p.scaleX,y:p.top+point.y*p.scaleY};
}
function screenBox(p,b){const point=screenPoint(p,{x:p.flip===1?b.x:b.x+b.width,y:b.y});return {x:Math.round(point.x),y:Math.round(point.y),width:Math.ceil(b.width*p.scaleX),height:Math.ceil(b.height*p.scaleY)};}
function actorBounds(world,time=0){const p=placement(world,time);return p?{one:screenBox(p,p.frame.ai),eddie:screenBox(p,p.frame.eddie)}:null;}
function interactionPoints(world,time=0){
 const p=placement(world,time);if(!p)return null;
 const e=p.frame.eddie,hug=p.frame.hug||{x:e.x+e.width/2,y:e.y+e.height*.62};
 return {hug:screenPoint(p,hug),hand:screenPoint(p,p.frame.hands)};
}
function actorAnchors(world,time=0){const p=placement(world,time);return p?{one:screenPoint(p,p.frame.aiAnchor),eddie:screenPoint(p,p.frame.eddieAnchor)}:null;}
function layout(type,options={}){
 refresh();const def=definitions.get(type);if(!def)return null;
 const index=clamp(Math.floor(finite(options.frame)),0,def.frames.length-1),side=options.aiSide==='right'?false:options.aiSide==='left'?true:def.authoredAiSide==='left';
 const p=geometry(def,index,finite(options.x,400),finite(options.y,400),side);
 return {type,frame:index,native:def.native,scale:p.scale,flip:p.flip,one:screenPoint(p,p.frame.aiAnchor),eddie:screenPoint(p,p.frame.eddieAnchor),
  pairAnchor:{x:p.anchorX,y:p.ground,aiSide:p.flip===1?def.authoredAiSide:def.authoredAiSide==='left'?'right':'left'},
  bounds:{one:screenBox(p,p.frame.ai),eddie:screenBox(p,p.frame.eddie)}};
}
function selection(world){const p=selected(world);return p?{type:p.def.type,frame:p.index,native:p.def.native,src:p.frame.src,scale:p.scale,flip:p.flip,anchor:{x:p.anchorX,y:p.ground}}:null;}
function ownedEffects(world){return selected(world)?.def.ownedEffects||[];}
function frameCounts(){refresh();return Object.fromEntries([...definitions].map(([type,def])=>[type,def.frames.length]));}
function frameCount(type){return frameCounts()[type]||0;}
window.CityWardSpritePlayer={revision:5,load,ready,loadFrame,readyFrame,status,draw,actorBounds,actorAnchors,interactionPoints,layout,selection,ownedEffects,nativeSource,frameCounts,frameCount,frameIndex:(type,contact)=>{refresh();return definitions.has(type)?frameIndex(definitions.get(type),contact||{}):null;}};
})();
