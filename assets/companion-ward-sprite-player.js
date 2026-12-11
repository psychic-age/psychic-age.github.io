/* Complete, individually drawn PNG frames for Ai and Edwin's paired actions.
   A frame is drawn once as a single image. No body parts are synthesized or warped. */
(function(){
'use strict';
const sheets=new Map(),definitions=new Map();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(v,f=0)=>typeof v==='number'&&Number.isFinite(v)?v:f;
const WIDTH=800,HEIGHT=464;
let manifestSeen=null,manifestError=null;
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
function normalize(type,raw){
 if(!raw||!Array.isArray(raw.frames)||!raw.frames.length)throw new Error('No complete frames for '+type+'.');
 const frames=raw.frames.map((f,index)=>{
  if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.x<0||f.y<0||f.w<=0||f.h<=0)throw new Error('Invalid complete frame '+type+'/'+index+'.');
  const ax=finite(f.anchorX,f.w/2),ay=finite(f.anchorY,f.h);
  return {x:f.x,y:f.y,w:f.w,h:f.h,anchorX:ax,anchorY:ay,
   ai:box(f.ai,{x:0,y:0,width:f.w/2,height:f.h}),
   eddie:box(f.eddie,{x:f.w/2,y:0,width:f.w/2,height:f.h}),
   hands:point(f.hands,{x:ax,y:ay-f.h*.27}),hug:point(f.hug,null)};
 });
 const referenceHeight=finite(raw.referenceHeight,Math.max(...frames.flatMap(f=>[f.ai.height,f.eddie.height])));
 const pixelScale=raw.logicalPixelScale;
 if(pixelScale!==undefined&&(!Number.isInteger(pixelScale)||pixelScale<1||pixelScale>8))throw new Error('Invalid logical pixel scale for '+type+'.');
 const scale=pixelScale||(Number.isFinite(raw.scale)&&raw.scale>0?raw.scale:finite(raw.targetHeight,256)/Math.max(1,referenceHeight));
 if(pixelScale&&frames.some(f=>!Number.isInteger(f.w)||!Number.isInteger(f.h)||f.w*scale>WIDTH-8||f.h*scale>HEIGHT-8))throw new Error('Complete pixel pair '+type+' does not fit at its authored integer scale.');
 return {type,src:sourceURL(raw.src),frames,scale:clamp(scale,.02,8),pixelScale:pixelScale||1,fps:clamp(finite(raw.fps,2.5),.2,12),phaseMap:raw.phaseMap&&typeof raw.phaseMap==='object'?raw.phaseMap:{},authoredAiSide:raw.aiSide==='right'?'right':'left'};
}
function refresh(){
 const manifest=window.CityWardSpriteFrames;
 if(manifest===manifestSeen&&definitions.size)return;
 manifestSeen=manifest;definitions.clear();manifestError=null;
 if(!manifest||typeof manifest!=='object'){manifestError=new Error('Paired sprite metadata is not loaded.');return;}
 const source=manifest.types&&typeof manifest.types==='object'?manifest.types:manifest;
 try{for(const [type,raw] of Object.entries(source)){if(raw&&typeof raw==='object'&&Array.isArray(raw.frames))definitions.set(type,normalize(type,raw));}}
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
 for(const def of definitions.values())if(def.src===s.src)for(const f of def.frames)if(f.x+f.w>iw||f.y+f.h>ih)throw new Error('Frame '+def.type+' extends outside its paired sprite sheet.');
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
 return Promise.all([...new Set(selected.map(d=>d.src))].map(loadSheet)).then(()=>true);
}
function ready(type){
 refresh();if(manifestError)return false;
 if(type)return definitions.has(type)&&asset(definitions.get(type).src).status==='ready';
 return definitions.size>0&&[...definitions.values()].every(d=>asset(d.src).status==='ready');
}
function status(type){
 refresh();if(manifestError)return {status:'error',error:manifestError.message};
 if(type){const d=definitions.get(type);if(!d)return {status:'missing',error:'No drawn frames for '+type+'.'};const s=asset(d.src);return {status:s.status,src:s.src,frames:d.frames.length,attempt:s.attempt,error:s.error?.message||null};}
 const defs=[...definitions.values()],unique=[...new Set(defs.map(d=>d.src))].map(asset);
 return {status:ready()?'ready':unique.some(s=>s.status==='error')?'error':unique.some(s=>s.status==='loading')?'loading':'idle',
  types:defs.length,frames:defs.reduce((n,d)=>n+d.frames.length,0),sheets:unique.length,readySheets:unique.filter(s=>s.status==='ready').length,
  errors:unique.filter(s=>s.status==='error').map(s=>({src:s.src,error:s.error?.message||'Image failed to load.'}))};
}
function frameIndex(def,contact){
 const phase=contact.phase||'hold',count=def.frames.length;
 const defaults=count>=8?{prepare:0,support:1,tourniquet:1,clean:2,insert:3,draw:4,withdraw:5,press:6,wrap:7,release:7,reach:0,touch:1,hold:4}:
  {reach:0,touch:1,hold:2,squeeze:[1,2],sway:[1,2],release:3,prepare:0,support:1,clean:1,insert:1,draw:2,withdraw:2,press:2,wrap:3};
 const selection=Object.prototype.hasOwnProperty.call(def.phaseMap,phase)?def.phaseMap[phase]:defaults[phase]??2;
 if(Array.isArray(selection)&&selection.length){
  const valid=selection.filter(Number.isFinite);if(!valid.length)return 0;
  // Reaching and releasing run through their drawn sequence once. Only an explicitly
  // held action can cycle; the last release image must never jump back to its first.
  const loop=['hold','squeeze','sway','support'].includes(phase);
  const progress=clamp(finite(contact.progress,finite(contact.elapsed)/Math.max(.001,finite(contact.duration,1))),0,1);
  const index=loop?Math.floor(Math.max(0,finite(contact.age,finite(contact.elapsed)))*def.fps)%valid.length:Math.min(valid.length-1,Math.floor(progress*valid.length));
  return clamp(Math.floor(valid[index]),0,count-1);
 }
 return clamp(Math.floor(finite(selection,0)),0,count-1);
}
function placement(world,time=0){
 refresh();const contact=world?.contact;
 // Walking to a shared position uses the original complete walking sprites.
 if(!contact||world?.story?.phase!=='perform'||!definitions.has(contact.type))return null;
 const def=definitions.get(contact.type),s=asset(def.src);
 if(s.status!=='ready')return null;
 const index=frameIndex(def,contact),f=def.frames[index],scale=def.scale;
 const aiX=finite(world.x,350),edX=finite(world.eddie?.x,490),aiY=finite(world.y,395),edY=finite(world.eddie?.y,400);
 const authoredLeft=def.authoredAiSide==='left',actualLeft=aiX<=edX,flip=authoredLeft===actualLeft?1:-1;
 const anchorX=(aiX+edX)/2,ground=Math.max(aiY,edY),dw=f.w*scale,dh=f.h*scale;
 let left=anchorX-(flip===1?f.anchorX:f.w-f.anchorX)*scale,top=ground-f.anchorY*scale;
 const grid=def.pixelScale,snap=n=>Math.round(n/grid)*grid;
 left=clamp(snap(left),Math.ceil(4/grid)*grid,Math.max(Math.ceil(4/grid)*grid,Math.floor((WIDTH-dw-4)/grid)*grid));top=Math.max(Math.ceil(4/grid)*grid,snap(top));
 return {def,s,frame:f,index,scale,flip,left:Math.round(left),top:Math.round(top),width:Math.round(dw),height:Math.round(dh),scaleX:Math.round(dw)/f.w,scaleY:Math.round(dh)/f.h,world,time};
}
function draw(ctx,world,time=0){
 const p=placement(world,time);if(!p||!ctx)return false;
 const f=p.frame;ctx.save();ctx.imageSmoothingEnabled=false;
 if(p.flip===-1){ctx.translate(p.left+p.width,p.top);ctx.scale(-1,1);ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,0,0,p.width,p.height);}
 else ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,p.left,p.top,p.width,p.height);
 ctx.restore();return true;
}
function screenPoint(p,point){return {x:p.left+(p.flip===1?point.x:p.frame.w-point.x)*p.scaleX,y:p.top+point.y*p.scaleY};}
function screenBox(p,b){const point=screenPoint(p,{x:p.flip===1?b.x:b.x+b.width,y:b.y});return {x:Math.round(point.x),y:Math.round(point.y),width:Math.ceil(b.width*p.scaleX),height:Math.ceil(b.height*p.scaleY)};}
function actorBounds(world,time=0){const p=placement(world,time);return p?{one:screenBox(p,p.frame.ai),eddie:screenBox(p,p.frame.eddie)}:null;}
function interactionPoints(world,time=0){
 const p=placement(world,time);if(!p)return null;
 const e=p.frame.eddie,hug=p.frame.hug||{x:e.x+e.width/2,y:e.y+e.height*.62};
 return {hug:screenPoint(p,hug),hand:screenPoint(p,p.frame.hands)};
}
function frameCounts(){refresh();return Object.fromEntries([...definitions].map(([type,def])=>[type,def.frames.length]));}
function frameCount(type){return frameCounts()[type]||0;}
window.CityWardSpritePlayer={revision:2,load,ready,status,draw,actorBounds,interactionPoints,frameCounts,frameCount,frameIndex:(type,contact)=>{refresh();return definitions.has(type)?frameIndex(definitions.get(type),contact||{}):null;}};
})();
