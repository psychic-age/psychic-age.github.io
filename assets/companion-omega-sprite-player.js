/* Complete Omega drawings. Native pairs retain their source pixels and authored
   direction; the preexisting solo catalogue keeps its original rendering mode. */
(function(){
'use strict';
const sheets=new Map(),definitions=new Map();
const WIDTH=800,HEIGHT=464;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const number=(n,f=0)=>typeof n==='number'&&Number.isFinite(n)?n:f;
const pairTypes=new Set(['feed_offer','feed_toss','feed_guard','feed_tease','ai_push','ai_burst','omega_dodge','standoff','chase','chase_reverse','corner_escape','leap_evade','scent_ai','inspect_claw','sit_near','farewell','ai_float_food','ai_shield','ai_redirect','splash_duel']);
// Omega-v4 originally centered its common anchor on the silhouette, including
// the curled tail. These immutable [sheet cell w,h,feet X0..X3] aliases were
// measured once from the lower 16% of each source body, excluding its outer tail.
// The native hybrid uses them to meet the new pair feet without moving source
// pixels, changing scale, or scanning pixels while animating. Legacy mode keeps
// its original anchors and all 24 complete PNGs remain untouched.
const nativeSoloFeet={
 idle_breathe:[381,241,152.5,153,153,152.5],
 sniff:[384,227,154.5,153.5,153,153.5],
 listen:[385,238,154.5,154.5,154.5,154],
 roar:[382,294,152.5,152.5,187,152.5],
 claw_scrape:[369,240,145,153.5,148,144.5],
 tail_sweep:[366,239,143,149.5,139.5,139.5],
 shake:[358,243,139,143,143,138.5],
 stretch:[397,246,163.5,159.5,159.5,158.5],
 eat:[373,225,149.5,150.5,150.5,149.5],
 drink:[381,237,153,153.5,153.5,153.5],
 curl_sleep:[338,225,137,140,136.5,136.5],
 wake:[350,220,142.5,141.5,140.5,140.5],
 pounce:[385,271,157,154,171.5,147],
 stalk:[386,197,157.5,154.5,154.5,154],
 climb:[369,271,153,182,225.5,234.5],
 swim:[399,201,160,169,167,149.5],
 yawn:[406,267,171,170.5,162,169.5],
 scratch_side:[364,246,151.5,152,152,151.5],
 dig_debris:[417,248,167.5,166.5,166,166.5],
 listen_wall:[394,244,169.5,178.5,179.5,176],
 roll_recover:[444,249,179.5,197,186,182],
 pipe_inspect:[458,265,233.5,232.5,256,235],
 drag_crate:[482,255,194,196,193.5,193],
 tail_catch:[412,249,165.5,172.5,172.5,166.5]
};
let manifestSeen=null,nativeManifestSeen=null,nativeModeSeen=null,manifestError=null,pairManifestError=null,sourceRevision=null,scriptURL='';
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
function overlaps(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;}
function actorCrop(raw,type,index,kind){
 if(!raw||![raw.x,raw.y,raw.w,raw.h].every(Number.isInteger)||raw.x<0||raw.y<0||raw.w<=0||raw.h<=0||![raw.anchorX,raw.anchorY].every(Number.isFinite)||raw.anchorX<0||raw.anchorX>raw.w||raw.anchorY<0||raw.anchorY>raw.h)throw new Error('Invalid complete '+kind+' crop for '+type+'/'+index+'.');
 if(raw.sourceScale!==undefined||raw.scale!==undefined)throw new Error('Complete actor crops cannot have per-frame scales.');
 return {x:raw.x,y:raw.y,w:raw.w,h:raw.h,anchorX:raw.anchorX,anchorY:raw.anchorY,
  body:box(raw.body,{x:0,y:0,width:raw.w,height:raw.h}),head:point(raw.head,{x:raw.w*.5,y:raw.h*(kind==='ai'?.14:.2)})};
}
function replacementActors(raw,type,cropMode){
 if(raw.actorReplacement===undefined)return null;
 const replacements=raw.actorReplacement,ai=replacements?.ai;
 if(!cropMode||!replacements||Array.isArray(replacements)||Object.keys(replacements).length!==1||Object.keys(replacements)[0]!=='ai'||!ai)throw new Error('Only a complete native Ai source can replace a paired actor.');
 if(!Array.isArray(ai.frames)||ai.frames.length!==8)throw new Error('A complete Ai replacement requires eight chronological frames.');
 const scalesBySource=new Map();
 const source=(value)=>{
  if(!(Number.isFinite(value?.sourceScale)&&value.sourceScale>0&&value.sourceScale<=8)||value.pixelGrid!==undefined&&value.pixelGrid!==1)throw new Error('A complete Ai replacement needs one constant source scale and pixel grid 1.');
  const src=sourceURL(value.src);
  if(src===sourceURL(raw.src))throw new Error('A complete Ai replacement must use its separate source image.');
  if(scalesBySource.has(src)&&scalesBySource.get(src)!==value.sourceScale)throw new Error('Every replacement source image must retain one constant scale.');
  scalesBySource.set(src,value.sourceScale);return {src,sourceScale:value.sourceScale};
 };
 // Neutral frames may reuse the original ward Ai. Every PNG has one fixed
 // scale, and a frame can only select that source; it cannot resize itself.
 const primary=source(ai),sources={};
 if(ai.sources!==undefined){
  if(!ai.sources||typeof ai.sources!=='object'||Array.isArray(ai.sources))throw new Error('Complete Ai source alternatives need named source metadata.');
  for(const [key,value]of Object.entries(ai.sources)){
   if(!/^[a-zA-Z0-9_-]+$/.test(key)||['__proto__','constructor','prototype'].includes(key))throw new Error('Invalid complete Ai source key.');
   sources[key]=source(value);
  }
 }
 const frames=ai.frames.map((frame,index)=>{
  if(frame?.actorScales!==undefined)throw new Error('A complete Ai replacement cannot have per-frame scales.');
  if(frame?.sourceKey!==undefined&&(typeof frame.sourceKey!=='string'||!Object.prototype.hasOwnProperty.call(sources,frame.sourceKey)))throw new Error('A complete Ai frame references an unavailable source key.');
  const crop=actorCrop(frame,type,index,'replacement Ai'),body=crop.body,head=crop.head;
  if(body.x<0||body.y<0||body.x+body.width>crop.w||body.y+body.height>crop.h||head.x<0||head.y<0||head.x>crop.w||head.y>crop.h)throw new Error('Replacement Ai body and head bounds must remain inside its whole-body crop.');
  return {...crop,sourceKey:frame.sourceKey||null};
 });
 return {ai:{...primary,sources,frames}};
}
function actorCropAt(def,index,kind){return def.actorReplacement?.[kind]?.frames[index]||def.frames[index].fullActorCrops?.[kind]||null;}
function actorSourceAt(def,index,kind){
 const replacement=def.actorReplacement?.[kind];if(!replacement)return {src:def.src,sourceScale:def.actorScales?.[kind]??def.scale};
 const key=replacement.frames[index].sourceKey;return key?replacement.sources[key]:replacement;
}
function actorScalesAt(def,index){return def.actorScales?{ai:actorSourceAt(def,index,'ai').sourceScale,omega:actorSourceAt(def,index,'omega').sourceScale}:null;}
function actorSourcesAt(def,index){return def.actorReplacement?{omega:actorSourceAt(def,index,'omega').src,ai:actorSourceAt(def,index,'ai').src}:null;}
function actorRect(def,index,kind){
 const crop=actorCropAt(def,index,kind),offset=def.frames[index].actorOffsets[kind],actorScale=actorSourceAt(def,index,kind).sourceScale;
 return {x:offset.x*def.scale-crop.anchorX*actorScale,y:offset.y*def.scale-crop.anchorY*actorScale,w:crop.w*actorScale,h:crop.h*actorScale};
}
function nativePairMode(){return !!(window.CityOmegaScenes?.nativePairRevision||window.CityOmegaNativePairFrames);}
function normalize(type,raw,native=false,nativeContext=false){
 if(!raw||!Array.isArray(raw.frames)||!raw.frames.length)throw new Error('No complete Omega frames for '+type+'.');
 const mode=raw.mode==='pair'?'pair':'solo',cropMode=native&&raw.renderMode==='fullActorCrops';
 if(raw.renderMode==='fullActorCrops'&&!native)throw new Error('Full actor crops require native Omega source metadata.');
 if(cropMode&&raw.mirrorWithFacing===true)throw new Error('Complete source actors must retain their authored direction.');
 const actorScales=cropMode?{ai:raw.actorScales?.ai,omega:raw.actorScales?.omega}:null;
 if(cropMode&&!Object.values(actorScales).every(value=>Number.isFinite(value)&&value>0&&value<=8))throw new Error('Native Omega full actor crops need two constant source scales.');
 if(native&&(mode!=='pair'||raw.frames.length!==8))throw new Error('Native Omega pair '+type+' requires eight complete frames.');
 const actorReplacement=replacementActors(raw,type,cropMode);
 const candidateFeet=!native&&nativeContext&&mode==='solo'&&raw.src?.endsWith('/omega-v4/'+type+'.png')?nativeSoloFeet[type]:null;
 const sourceFeet=candidateFeet&&raw.frames.length===4&&raw.frames.every(f=>f.w===candidateFeet[0]&&f.h===candidateFeet[1])?candidateFeet:null;
 const frames=raw.frames.map((f,index)=>{
  if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.x<0||f.y<0||f.w<=0||f.h<=0)throw new Error('Invalid complete Omega frame '+type+'/'+index+'.');
  const omega=box(f.omega,{x:mode==='pair'?f.w*.3:0,y:0,width:mode==='pair'?f.w*.7:f.w,height:f.h});
  const ai=mode==='pair'?box(f.ai,{x:0,y:0,width:f.w*.35,height:f.h}):null;
  if(native&&(!point(f.aiAnchor,null)||!point(f.omegaAnchor,null)))throw new Error('Native Omega pair '+type+'/'+index+' needs both authored foot anchors.');
  let fullActorCrops=null,actorOffsets=null;
  if(cropMode){
   fullActorCrops={ai:actorCrop(f.fullActorCrops?.ai,type,index,'ai'),omega:actorCrop(f.fullActorCrops?.omega,type,index,'omega')};
   if(overlaps(fullActorCrops.ai,fullActorCrops.omega))throw new Error('Complete actor source rectangles overlap for '+type+'/'+index+'.');
   actorOffsets={ai:point(f.actorOffsets?.ai,null),omega:point(f.actorOffsets?.omega,null)};
   if(!actorOffsets.ai||!actorOffsets.omega)throw new Error('Complete actor crops require both source-space foot offsets.');
   if(f.actorScales!==undefined)throw new Error('Complete actor scales must remain constant across the source sheet.');
  }
  const anchorX=sourceFeet?sourceFeet[index+2]:number(f.anchorX,f.w/2),anchorY=number(f.anchorY,f.h);
  return {x:f.x,y:f.y,w:f.w,h:f.h,anchorX,anchorY,omega,ai,fullActorCrops,actorOffsets,
   omegaAnchor:sourceFeet?{x:anchorX,y:anchorY}:point(f.omegaAnchor,{x:omega.x+omega.width/2,y:omega.y+omega.height}),
   aiAnchor:ai?point(f.aiAnchor,{x:ai.x+ai.width/2,y:ai.y+ai.height}):null,
   omegaHead:point(f.omegaHead,{x:omega.x+omega.width*.2,y:omega.y+omega.height*.2}),
   aiHead:ai?point(f.aiHead,{x:ai.x+ai.width/2,y:ai.y+ai.height*.14}):null};
 });
 const referenceHeight=number(raw.referenceHeight,Math.max(...frames.map(f=>f.omega.height)));
 const pixelScale=native?undefined:raw.logicalPixelScale;
 if(pixelScale!==undefined&&(!Number.isInteger(pixelScale)||pixelScale<1||pixelScale>8))throw new Error('Invalid Omega logical pixel scale for '+type+'.');
 let scale=native?raw.sourceScale:pixelScale||(Number.isFinite(raw.scale)&&raw.scale>0?raw.scale:number(raw.targetHeight,260)/Math.max(1,referenceHeight));
 if(native&&!(Number.isFinite(scale)&&scale>0&&scale<=8))throw new Error('Invalid native Omega source scale for '+type+'.');
 const grid=native?number(raw.pixelGrid,1):pixelScale||1;
 if(!Number.isInteger(grid)||grid<1||grid>8)throw new Error('Invalid Omega position grid for '+type+'.');
 // Fit the entire illustrated action at one consistent scale, including tails,
 // extended claws and airborne frames. No source pixels are cropped for fitting.
 if(pixelScale||native){if(frames.some(f=>!Number.isInteger(f.w)||!Number.isInteger(f.h)||(!cropMode&&(f.w*scale>WIDTH-12||f.h*scale>HEIGHT-12))))throw new Error('Complete Omega pixel action '+type+' does not fit at its authored scale.');}
 else scale=Math.min(scale,(WIDTH-12)/Math.max(...frames.map(f=>f.w)),(HEIGHT-12)/Math.max(...frames.map(f=>f.h)));
 let extents=null;
 if(native){
  const actors={frames,scale,actorScales,actorReplacement};
  const rects=cropMode?frames.flatMap((f,index)=>['ai','omega'].map(kind=>actorRect(actors,index,kind))):frames.map(f=>({x:-f.anchorX*scale,y:-f.anchorY*scale,w:f.w*scale,h:f.h*scale}));
  extents={left:Math.max(...rects.map(r=>-r.x)),right:Math.max(...rects.map(r=>r.x+r.w)),above:Math.max(...rects.map(r=>-r.y)),below:Math.max(...rects.map(r=>r.y+r.h))};
  if(extents.left+extents.right>WIDTH-12||extents.above+extents.below>HEIGHT-12)throw new Error('Native Omega sequence '+type+' cannot retain one common room anchor.');
  // A reviewed sheet may bring two intact drawings together at the destination
  // for contact. This never relaxes source isolation or changes either scale.
  if(cropMode&&raw.allowDestinationContact!==true&&frames.some((f,index)=>overlaps(actorRect(actors,index,'ai'),actorRect(actors,index,'omega'))))throw new Error('Unreviewed complete actor destination overlap in '+type+'.');
 }
 const entryFrame=clamp(Math.floor(number(raw.entryFrame,0)),0,frames.length-1),exitFrame=clamp(Math.floor(number(raw.exitFrame,frames.length-1)),0,frames.length-1);
 return {type,src:sourceURL(raw.src),mode,frames,native,renderMode:cropMode?'fullActorCrops':'wholeFrame',allowDestinationContact:cropMode&&raw.allowDestinationContact===true,groundAnchor:sourceFeet?'measured-source-feet':'authored',actorScales,actorReplacement,extents,scale:native?scale:clamp(scale,.02,8),pixelScale:grid,logical:pixelScale!==undefined,fps:clamp(number(raw.fps,4),.2,16),entryFrame,exitFrame,
  mirrorWithFacing:native?raw.mirrorWithFacing===true:true,
  loop:raw.loop===true,nativeFacing:raw.nativeFacing===1?1:-1,omegaSide:raw.omegaSide==='left'||raw.aiSide==='right'?'left':'right',
  travelAligned:raw.travelAligned===true||['chase','chase_reverse'].includes(type)};
}
function refresh(){
 const manifest=window.CityOmegaSpriteFrames,nativeManifest=window.CityOmegaNativePairFrames,native=nativePairMode();
 if(manifest===manifestSeen&&nativeManifest===nativeManifestSeen&&native===nativeModeSeen)return;
 manifestSeen=manifest;nativeManifestSeen=nativeManifest;nativeModeSeen=native;definitions.clear();manifestError=null;pairManifestError=null;sourceRevision=null;
 if(!manifest||typeof manifest!=='object')manifestError=new Error('Omega sprite metadata is not loaded.');
 else try{const source=manifest.types&&typeof manifest.types==='object'?manifest.types:manifest;
  for(const [type,raw] of Object.entries(source))if(raw&&typeof raw==='object'&&Array.isArray(raw.frames)&&!(native&&(raw.mode==='pair'||pairTypes.has(type))))definitions.set(type,normalize(type,raw,false,native));}
 catch(e){manifestError=e;definitions.clear();}
 if(native)try{
  if(!nativeManifest||typeof nativeManifest.sourceRevision!=='string'||!nativeManifest.sourceRevision.trim()||!nativeManifest.types||typeof nativeManifest.types!=='object')throw new Error('Native Omega paired sprite metadata and source revision are not loaded.');
  sourceRevision=nativeManifest.sourceRevision;const pairs=[];
  for(const [type,raw]of Object.entries(nativeManifest.types)){if(!pairTypes.has(type))throw new Error('Unknown native Omega pair '+type+'.');pairs.push([type,normalize(type,raw,true)]);}
  if(!pairs.length)throw new Error('The native Omega pair catalogue is empty.');
  for(const [type,def]of pairs)definitions.set(type,def);
 }catch(e){pairManifestError=e;}
 if(!definitions.size&&!manifestError&&!pairManifestError)manifestError=new Error('The Omega sprite catalogue is empty.');
}
function definitionError(type){return manifestError||(!type||pairTypes.has(type)?pairManifestError:null);}
function asset(src){
 if(!sheets.has(src))sheets.set(src,{src,status:'idle',image:null,error:null,promise:null,attempt:0});
 return sheets.get(src);
}
function sourceAssets(def){return [...new Set([def.src,...Object.keys(def.actorReplacement||{}).flatMap(kind=>def.frames.map((frame,index)=>actorSourceAt(def,index,kind).src))])].map(asset);}
function assetsReady(def){return sourceAssets(def).every(s=>s.status==='ready');}
function assetStatus(assets){return assets.every(s=>s.status==='ready')?'ready':assets.some(s=>s.status==='error')?'error':assets.some(s=>s.status==='loading')?'loading':'idle';}
function validateSheet(s){
 const width=s.image?.naturalWidth||s.image?.width,height=s.image?.naturalHeight||s.image?.height;
 if(!(width>0&&height>0))throw new Error('An Omega sprite sheet contains no image pixels.');
 for(const def of definitions.values()){
  if(def.src===s.src)for(const f of def.frames){
   if(f.x+f.w>width||f.y+f.h>height)throw new Error('Frame '+def.type+' extends outside its Omega sprite sheet.');
   if(f.fullActorCrops)for(const crop of Object.values(f.fullActorCrops))if(crop.x+crop.w>width||crop.y+crop.h>height)throw new Error('A complete actor crop extends outside its Omega sprite sheet.');
  }
  for(const [kind,replacement]of Object.entries(def.actorReplacement||{}))for(const [index,crop]of replacement.frames.entries())
   if(actorSourceAt(def,index,kind).src===s.src&&(crop.x+crop.w>width||crop.y+crop.h>height))throw new Error('A complete Ai replacement crop extends outside its source image.');
 }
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
 refresh();const error=definitionError(type);if(error)return Promise.reject(error);
 if(type&&!definitions.has(type))return Promise.reject(new Error('No individually drawn Omega frames for '+type+'.'));
 const selected=type?[definitions.get(type)]:[...definitions.values()];
 return Promise.all([...new Set(selected.flatMap(d=>sourceAssets(d).map(s=>s.src)))].map(loadSheet)).then(()=>true);
}
function ready(type){
 refresh();if(definitionError(type))return false;
 if(type)return definitions.has(type)&&assetsReady(definitions.get(type));
 return definitions.size>0&&[...definitions.values()].every(assetsReady);
}
function status(type){
 refresh();const error=definitionError(type),provenance=nativeModeSeen?{source:'native-pairs',sourceRevision}:{};if(error)return {status:'error',error:error.message,...provenance};
 if(type){const def=definitions.get(type);if(!def)return {status:'missing',error:'No drawn Omega frames for '+type+'.',...provenance};const assets=sourceAssets(def);return {status:assetStatus(assets),src:def.src,actorSources:actorSourcesAt(def,def.entryFrame),mode:def.mode,renderMode:def.renderMode,actorScales:actorScalesAt(def,def.entryFrame),frames:def.frames.length,attempt:Math.max(...assets.map(s=>s.attempt)),error:assets.find(s=>s.error)?.error.message||null,...provenance};}
 const defs=[...definitions.values()],unique=[...new Set(defs.flatMap(d=>sourceAssets(d).map(s=>s.src)))].map(asset);
 return {status:ready()?'ready':unique.some(s=>s.status==='error')?'error':unique.some(s=>s.status==='loading')?'loading':'idle',
  types:defs.length,frames:defs.reduce((n,d)=>n+d.frames.length,0),soloTypes:defs.filter(d=>d.mode==='solo').length,pairTypes:defs.filter(d=>d.mode==='pair').length,
  sheets:unique.length,readySheets:unique.filter(s=>s.status==='ready').length,
  errors:unique.filter(s=>s.status==='error').map(s=>({src:s.src,error:s.error?.message||'Image failed to load.'})),...provenance};
}
function frameIndex(def,sprite){
 if(Number.isFinite(sprite.frame))return clamp(Math.floor(sprite.frame),0,def.frames.length-1);
 if(sprite.loop===true||(sprite.loop!==false&&def.loop))return Math.floor(Math.max(0,number(sprite.age,number(sprite.elapsed)))*def.fps)%def.frames.length;
 const progress=clamp(number(sprite.progress,number(sprite.elapsed)/Math.max(.001,number(sprite.duration,1))),0,1);
 return Math.min(def.frames.length-1,Math.floor(progress*def.frames.length));
}
function geometry(def,index,anchorX,ground,flip){
 const frame=def.frames[index],scale=def.scale,grid=def.pixelScale,snap=n=>Math.round(n/grid)*grid;
 if(def.native){
  const leftExtent=flip===1?def.extents.left:def.extents.right,rightExtent=flip===1?def.extents.right:def.extents.left;
  const above=def.extents.above,below=def.extents.below;
  anchorX=clamp(snap(anchorX),6+leftExtent,WIDTH-6-rightExtent);ground=clamp(snap(ground),6+above,HEIGHT-6-below);
  if(def.renderMode==='fullActorCrops'){const rects=['ai','omega'].map(kind=>actorRect(def,index,kind)),left=Math.min(...rects.map(r=>r.x)),top=Math.min(...rects.map(r=>r.y));
   return {def,index,frame,scale,flip,anchorX,ground,left:anchorX+left,top:ground+top,width:Math.max(...rects.map(r=>r.x+r.w))-left,height:Math.max(...rects.map(r=>r.y+r.h))-top,scaleX:scale,scaleY:scale};}
  return {def,index,frame,scale,flip,anchorX,ground,left:anchorX-(flip===1?frame.anchorX:frame.w-frame.anchorX)*scale,top:ground-frame.anchorY*scale,
   width:frame.w*scale,height:frame.h*scale,scaleX:scale,scaleY:scale};
 }
 const width=Math.round(frame.w*scale),height=Math.round(frame.h*scale);
 let left=anchorX-(flip===1?frame.anchorX:frame.w-frame.anchorX)*scale,top=ground-frame.anchorY*scale;
 left=clamp(snap(left),Math.ceil(6/grid)*grid,Math.floor((WIDTH-width-6)/grid)*grid);top=clamp(snap(top),Math.ceil(6/grid)*grid,Math.floor((HEIGHT-height-6)/grid)*grid);
 return {def,index,frame,scale,flip,anchorX,ground,left:Math.round(left),top:Math.round(top),width,height,scaleX:width/frame.w,scaleY:height/frame.h};
}
function selected(world){
 refresh();const sprite=world?.sprite;if(!sprite||definitionError(sprite.type)||!definitions.has(sprite.type)||sprite.phase==='approach')return null;
 const def=definitions.get(sprite.type);
 if(def.mode==='pair'&&(!world.ai?.present||!['perform','release'].includes(sprite.phase)))return null;
 const omegaX=number(world.x,455),omegaY=number(world.y,408),aiX=number(world.ai?.x,260),aiY=number(world.ai?.y,408);
 const pair=def.mode==='pair';
 const travelFacing=def.travelAligned?number(sprite.travelFacing):0;
 const flip=!def.mirrorWithFacing?1:pair?(travelFacing?((travelFacing<0?-1:1)===def.nativeFacing?1:-1):((def.omegaSide==='right')===(omegaX>=aiX)?1:-1)):
  ((number(world.facing,-1)<0?-1:1)===def.nativeFacing?1:-1);
 const anchor=sprite.pairAnchor||sprite.anchor;
 const anchorX=number(sprite.anchorX,number(anchor?.x,pair?(omegaX+aiX)/2:omegaX));
 const ground=number(sprite.anchorY,number(anchor?.y,pair?Math.max(omegaY,aiY):omegaY-number(world.lift)));
 return geometry(def,frameIndex(def,sprite),anchorX,ground,flip);
}
function placement(world,time=0){
 const p=selected(world);if(!p||!assetsReady(p.def))return null;return {...p,s:asset(p.def.src),time};
}
function draw(ctx,world,time=0){
 const p=placement(world,time);if(!p||!ctx)return false;
 const f=p.frame;ctx.save();ctx.imageSmoothingEnabled=false;
 if(p.def.renderMode==='fullActorCrops'){
  for(const kind of ['omega','ai']){const a=actorPlacement(p,kind),c=a.crop;ctx.drawImage(asset(a.src).image,c.x,c.y,c.w,c.h,a.left,a.top,a.width,a.height);}
 }else if(p.flip===-1){ctx.translate(p.left+p.width,p.top);ctx.scale(-1,1);ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,0,0,p.width,p.height);}
 else ctx.drawImage(p.s.image,f.x,f.y,f.w,f.h,p.left,p.top,p.width,p.height);
 ctx.restore();return true;
}
function screenPoint(p,v){
 if(p.def.native)return {x:p.anchorX+(v.x-p.frame.anchorX)*p.scale*(p.flip===1?1:-1),y:p.ground+(v.y-p.frame.anchorY)*p.scale};
 return {x:p.left+(p.flip===1?v.x:p.frame.w-v.x)*p.scaleX,y:p.top+v.y*p.scaleY};
}
function screenBox(p,b){const q=screenPoint(p,{x:p.flip===1?b.x:b.x+b.width,y:b.y});return {x:Math.round(q.x),y:Math.round(q.y),width:Math.ceil(b.width*p.scaleX),height:Math.ceil(b.height*p.scaleY)};}
function actorPlacement(p,kind){
 const crop=actorCropAt(p.def,p.index,kind);if(!crop)return null;
 const offset=p.frame.actorOffsets[kind],source=actorSourceAt(p.def,p.index,kind),scale=source.sourceScale,feet={x:p.anchorX+offset.x*p.scale,y:p.ground+offset.y*p.scale};
 return {crop,scale,src:source.src,feet,left:feet.x-crop.anchorX*scale,top:feet.y-crop.anchorY*scale,width:crop.w*scale,height:crop.h*scale};
}
function actorFoot(p,kind){const a=actorPlacement(p,kind);return a?a.feet:screenPoint(p,p.frame[kind+'Anchor']);}
function actorHead(p,kind){const a=actorPlacement(p,kind);return a?{x:a.left+a.crop.head.x*a.scale,y:a.top+a.crop.head.y*a.scale}:screenPoint(p,p.frame[kind+'Head']);}
function actorBox(p,kind){const a=actorPlacement(p,kind);if(!a)return screenBox(p,p.frame[kind]);const b=a.crop.body;
 return {x:Math.round(a.left+b.x*a.scale),y:Math.round(a.top+b.y*a.scale),width:Math.ceil(b.width*a.scale),height:Math.ceil(b.height*a.scale)};
}
function actorBounds(world,time=0){const p=placement(world,time);if(!p)return null;return {omega:actorBox(p,'omega'),...(p.frame.ai?{ai:actorBox(p,'ai')}:{})};}
function interactionPoints(world,time=0){const p=placement(world,time);if(!p)return null;return {omega:actorHead(p,'omega'),...(p.frame.aiHead?{ai:actorHead(p,'ai')}:{})};}
function actorAnchors(world){const p=selected(world);return p?{omega:actorFoot(p,'omega'),...(p.frame.aiAnchor?{ai:actorFoot(p,'ai')}:{})}:null;}
function layout(type,options={}){
 refresh();const def=definitions.get(type);if(!def||definitionError(type))return null;
 const index=clamp(Math.floor(number(options.frame,def.entryFrame)),0,def.frames.length-1),side=options.omegaSide==='left'?'left':options.omegaSide==='right'?'right':def.omegaSide;
 const flip=def.mirrorWithFacing&&side!==def.omegaSide?-1:1,p=geometry(def,index,number(options.x,number(options.anchor?.x,400)),number(options.y,number(options.anchor?.y,402)),flip);
 const omegaSide=flip===1?def.omegaSide:def.omegaSide==='left'?'right':'left',anchor={x:p.anchorX,y:p.ground};
 return {type,frame:index,native:def.native,renderMode:def.renderMode,actorScales:actorScalesAt(def,index),actorSources:actorSourcesAt(def,index),scale:p.scale,flip:p.flip,omegaSide,aiSide:omegaSide==='left'?'right':'left',entryFrame:def.entryFrame,exitFrame:def.exitFrame,
  anchor,pairAnchor:{...anchor},omega:actorFoot(p,'omega'),...(p.frame.aiAnchor?{ai:actorFoot(p,'ai')}:{}),
  bounds:{omega:actorBox(p,'omega'),...(p.frame.ai?{ai:actorBox(p,'ai')}:{})}};
}
function selection(world){const p=selected(world);return p?{type:p.def.type,frame:p.index,native:p.def.native,mode:p.def.mode,renderMode:p.def.renderMode,groundAnchor:p.def.groundAnchor,actorScales:actorScalesAt(p.def,p.index),actorSources:actorSourcesAt(p.def,p.index),src:p.def.src,scale:p.scale,flip:p.flip,anchor:{x:p.anchorX,y:p.ground},entryFrame:p.def.entryFrame,exitFrame:p.def.exitFrame}:null;}
function pixelMode(){refresh();return definitions.size>0&&[...definitions.values()].every(d=>d.logical||d.native);}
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
window.CityOmegaSpritePlayer={revision:5,load,ready,status,draw,actorBounds,actorAnchors,interactionPoints,layout,selection,frameCounts,frameCount,
 pixelMode,nativePairMode,drawFallback,fallbackBounds,fallbackPoints,
 supports:type=>{refresh();return !definitionError(type)&&definitions.has(type);},isPair:type=>{refresh();return pairTypes.has(type)||definitions.get(type)?.mode==='pair';},
 entryFrame:type=>{refresh();return definitions.get(type)?.entryFrame??null;},exitFrame:type=>{refresh();return definitions.get(type)?.exitFrame??null;},
 frameIndex:(type,sprite)=>{refresh();return definitions.has(type)?frameIndex(definitions.get(type),sprite||{}):null;}};
})();
