const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(ROOT,'assets',file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const near=(a,b,message)=>assert.ok(Math.abs(a-b)<1e-9,message||`${a} differs from ${b}`);
function legacy(mode='solo',src='assets/companions/omega-v4/idle_breathe.png'){
 return {src,mode,logicalPixelScale:1,nativeFacing:-1,omegaSide:'right',loop:true,frames:Array.from({length:4},(_,i)=>({x:i*400,y:0,w:400,h:260,anchorX:180,anchorY:250,
  omega:{x:80,y:10,width:310,height:240},...(mode==='pair'?{ai:{x:10,y:120,width:60,height:130}}:{})}))};
}
function native(type='feed_offer'){
 const reversed=type==='chase_reverse';
 return {mode:'pair',src:`assets/companions/omega-native/source/${type}.png`,sourceScale:.8736123,pixelGrid:1,entryFrame:0,exitFrame:7,
  mirrorWithFacing:false,nativeFacing:reversed?1:-1,aiSide:reversed?'right':'left',omegaSide:reversed?'left':'right',fps:4,loop:false,
  frames:Array.from({length:8},(_,i)=>{const ground=266+i%2,aiX=reversed?415:100,omegaX=reversed?150:320;
   return {x:i%2*630,y:Math.floor(i/2)*310,w:506+i*2,h:280+i,anchorX:180+i%3*2,anchorY:ground,
    ai:{x:aiX-27,y:ground-132,width:54,height:132},omega:{x:reversed?12:175,y:ground-256,width:320,height:256},
    aiAnchor:{x:aiX,y:ground},omegaAnchor:{x:omegaX,y:ground},aiHead:{x:aiX,y:ground-110},omegaHead:{x:omegaX-80,y:ground-195}};})};
}
function separated(type='standoff'){
 const raw=native(type),reverse=type==='chase_reverse';raw.renderMode='fullActorCrops';raw.sourceScale=.875;raw.actorScales={ai:115.615/150,omega:224/256};
 raw.frames.forEach((f,i)=>{const ah=150+(i>0&&i<7?i%3:0),oh=256+(i>0&&i<7?i%2:0);
  f.fullActorCrops={ai:{x:f.x+(reverse?430:20),y:f.y+100,w:74,h:ah,anchorX:37,anchorY:ah,head:{x:37,y:20}},omega:{x:f.x+(reverse?10:160),y:f.y+3,w:330,h:oh,anchorX:145,anchorY:oh,head:{x:60,y:70}}};
  f.actorOffsets={ai:{x:reverse?195:-80,y:0},omega:{x:reverse?-55:140,y:0}};
 });return raw;
}
function replaced(type='standoff',originalNeutral=false){
 const raw=separated(type),sourceScale=115.615/300;
 const frames=Array.from({length:8},(_,i)=>({sourceFrame:i,x:i%4*440+20,y:Math.floor(i/4)*440+80,w:120,h:330,anchorX:60,anchorY:315,
  body:{x:10,y:15,width:100,height:300+(i>0&&i<7?i%3:0)},head:{x:60,y:44}}));
 raw.actorReplacement={ai:{src:`assets/companions/omega-native/source/${type}-ai.png`,sourceSha256:'a'.repeat(64),sourceScale,pixelGrid:1,frames}};
 if(originalNeutral){
  raw.actorReplacement.ai.sources={wardOriginal:{src:'assets/companions/ward-originals/source/ai-original.png',sourceScale:.3853820598006645}};
  for(const i of [0,7])frames[i]={sourceKey:'wardOriginal',sourceFrame:0,x:111,y:1,w:149,h:312,anchorX:76,anchorY:306,body:{x:6,y:6,width:137,height:300},head:{x:76,y:81}};
 }
 return raw;
}
function manifest(types={feed_offer:native()}){return {sourceRevision:'omega-ward-style-2026-12-12',types};}
function harness(nativeManifest=manifest(),options={}){
 const loads=[],failures=new Set(options.failures||[]);
 class Image{constructor(){this.width=this.naturalWidth=options.width||4096;this.height=this.naturalHeight=options.height||4096;}set src(url){this.url=url;loads.push(url);queueMicrotask(()=>failures.has(url)?this.onerror?.():this.onload?.());}}
 const s={window:{},Image,URL,console,document:{baseURI:'https://omega.test/index.html',currentScript:{src:''}}};vm.createContext(s);
 const run=file=>{s.document.currentScript.src='https://omega.test/assets/'+file;vm.runInContext(read(file),s,{filename:file});};
 s.window.CityOmegaSpriteFrames=options.legacy||{idle_breathe:legacy(),stalk:legacy('solo','assets/companions/omega-v4/stalk.png'),curl_sleep:legacy('solo','assets/companions/omega-v4/curl_sleep.png'),feed_offer:legacy('pair','assets/companions/omega-v4/feed_offer.png'),standoff:legacy('pair','assets/companions/omega-v4/standoff.png')};
 if(options.expected!==false)s.window.CityOmegaScenes={nativePairRevision:1};
 if(nativeManifest)s.window.CityOmegaNativePairFrames=nativeManifest;
 run('companion-omega-sprite-player.js');
 return {s,run,loads,failures,player:s.window.CityOmegaSpritePlayer};
}
function context(){const calls=[];return {calls,save(){},restore(){},clearRect(){},fillRect(){},beginPath(){},rect(){},clip(){},translate(...args){calls.push(['translate',...args]);},scale(...args){calls.push(['scale',...args]);},drawImage(...args){calls.push(['image',...args]);}};}
function world(extra={}){return {x:500,y:402,facing:-1,lift:0,pose:'idle',ai:{present:true,x:250,y:402,pose:'idle',motion:null,gaze:{direction:'forward'}},sprite:{type:'feed_offer',phase:'perform',frame:0,paired:true,anchorX:400,anchorY:402},...extra};}
function actorState(extra={}){return {x:350,y:402,facing:1,pose:'idle',frame:0,motion:null,gaze:{direction:'forward'},...extra};}
function loadActors(h){h.run('companion-actor-sprite-frames.js');h.run('companion-ward-original-frames.js');h.run('companion-actor-sprite-player.js');return h.s.window.CityActorSpritePlayer;}

test('native activation preserves solo definitions but cannot load an old pair when new metadata is missing',async()=>{
 const h=harness(null);assert.equal(h.player.nativePairMode(),true);assert.equal(h.player.supports('feed_offer'),false);assert.equal(h.player.frameCount('feed_offer'),0);
 await assert.rejects(h.player.load('feed_offer'),/Native Omega paired sprite metadata/);await assert.rejects(h.player.load(),/Native Omega/);
 await h.player.load('idle_breathe');assert.equal(h.player.ready('idle_breathe'),true);assert.equal(h.player.pixelMode(),true);
 assert.equal(h.player.draw(context(),world()),false);assert.ok(h.loads.every(src=>!src.endsWith('/feed_offer.png')));
 assert.equal(h.player.drawFallback(context(),world()),true);
});

test('native overlay loads only new pairs and existing solos, with late metadata and eight source frames',async()=>{
 const h=harness(null);assert.equal(h.player.supports('feed_offer'),false);h.s.window.CityOmegaNativePairFrames=manifest();
 assert.equal(h.player.supports('feed_offer'),true);assert.equal(h.player.supports('standoff'),false);assert.equal(h.player.frameCount('feed_offer'),8);
 assert.equal(h.player.entryFrame('feed_offer'),0);assert.equal(h.player.exitFrame('feed_offer'),7);assert.equal(h.player.frameCount('idle_breathe'),4);
 await h.player.load();const status=h.player.status();assert.equal(status.soloTypes,3);assert.equal(status.pairTypes,1);assert.equal(status.frames,20);
 assert.equal(h.loads.length,4);assert.ok(h.loads.some(src=>src.includes('/omega-native/')));assert.ok(h.loads.every(src=>!src.includes('/omega-v4/feed_offer')&&!src.includes('/omega-v4/standoff')));
});

test('an already loaded legacy pair cannot substitute for a failed native PNG',async()=>{
 const h=harness(null,{expected:false});await h.player.load('feed_offer');assert.equal(h.player.draw(context(),world()),true);
 const src='https://omega.test/assets/companions/omega-native/source/feed_offer.png';h.failures.add(src);h.s.window.CityOmegaNativePairFrames=manifest();
 await assert.rejects(h.player.load('feed_offer'),/Could not load/);assert.equal(h.player.draw(context(),world()),false);
 h.failures.delete(src);await h.player.load('feed_offer');assert.equal(h.player.draw(context(),world()),true);
 assert.equal(h.player.status('feed_offer').attempt,2);
});

test('source layout is available before downloads and exposes exact per-actor entry and exit feet',()=>{
 const raw=native(),h=harness(manifest({feed_offer:raw}));
 for(const frame of [0,7]){const layout=h.player.layout('feed_offer',{x:400,y:402,frame}),f=raw.frames[frame];
  near(layout.ai.x,layout.anchor.x+(f.aiAnchor.x-f.anchorX)*raw.sourceScale);near(layout.omega.x,layout.anchor.x+(f.omegaAnchor.x-f.anchorX)*raw.sourceScale);
  near(layout.ai.y,layout.anchor.y+(f.aiAnchor.y-f.anchorY)*raw.sourceScale);assert.equal(layout.aiSide,'left');assert.equal(layout.native,true);
  const w=world({sprite:{type:'feed_offer',phase:'perform',frame,anchor:layout.anchor}});assert.deepEqual(plain(h.player.actorAnchors(w)),{omega:plain(layout.omega),ai:plain(layout.ai)});
 }
 assert.equal(h.loads.length,0);
});

test('all eight variable source crops keep one fractional scale and stable common anchor at every edge',async()=>{
 const raw=native(),h=harness(manifest({feed_offer:raw}));await h.player.load();
 for(const x of [-100,400,900])for(const y of [-100,402,700]){let anchor=null;
  for(let frame=0;frame<8;frame++){const w=world({sprite:{type:'feed_offer',phase:'perform',frame,anchorX:x,anchorY:y}}),ctx=context();assert.equal(h.player.draw(ctx,w),true);
   const images=ctx.calls.filter(c=>c[0]==='image');assert.equal(images.length,1);const f=raw.frames[frame],draw=images[0];
   assert.deepEqual(draw.slice(2,6),[f.x,f.y,f.w,f.h]);near(draw[8]/f.w,raw.sourceScale);near(draw[9]/f.h,raw.sourceScale);
   assert.ok(draw[6]>=6-1e-9&&draw[7]>=6-1e-9&&draw[6]+draw[8]<=794+1e-9&&draw[7]+draw[9]<=458+1e-9);
   const current=plain(h.player.selection(w).anchor);if(anchor)assert.deepEqual(current,anchor);else anchor=current;
  }
 }
});

test('airborne feet remain above the common source ground instead of being snapped down',()=>{
 const raw=native();raw.frames[3].anchorY=310;const h=harness(manifest({feed_offer:raw}));
 const layout=h.player.layout('feed_offer',{frame:3,x:400,y:402});near(layout.ai.y,layout.anchor.y+(raw.frames[3].aiAnchor.y-310)*raw.sourceScale);
 assert.ok(layout.ai.y<layout.anchor.y-30);
});

test('authored left and reverse-chase sides never mirror asymmetric Ai art or follow the clock while paused',async()=>{
 const h=harness(manifest({chase:native('chase'),chase_reverse:native('chase_reverse')}));await h.player.load();
 for(const type of ['chase','chase_reverse'])for(const facing of [-1,1]){
  const w=world({x:facing<0?250:500,facing,ai:{present:true,x:facing<0?500:250,y:402},sprite:{type,phase:'perform',frame:5,travelFacing:facing,anchorX:400,anchorY:402}});
  const ctx=context();h.player.draw(ctx,w,0);assert.equal(ctx.calls.filter(c=>c[0]==='scale').length,0);assert.equal(h.player.selection(w).flip,1);
  assert.equal(h.player.selection(w).frame,5);assert.equal(h.player.frameIndex(type,{frame:5,age:1000}),5);
  const feet=h.player.actorAnchors(w);assert.equal(feet.ai.x<feet.omega.x,type==='chase');
 }
 assert.equal(h.player.frameIndex('chase',{loop:false,progress:1}),7);
});

test('invalid native contracts fail before drawing rather than shrinking, clipping or falling back',async()=>{
 for(const mutate of [m=>{m.sourceRevision='';},m=>{m.types.feed_offer.frames.pop();},m=>{delete m.types.feed_offer.frames[0].aiAnchor;},m=>{m.types.feed_offer.sourceScale=2;},m=>{m.types.feed_offer.pixelGrid=1.5;},m=>{m.types.feed_offer.frames[0].anchorX=500;m.types.feed_offer.frames[7].anchorX=0;}]){
  const m=manifest();mutate(m);const h=harness(m);await assert.rejects(h.player.load());assert.equal(h.player.draw(context(),world()),false);
  await h.player.load('idle_breathe');assert.equal(h.player.ready('idle_breathe'),true);
 }
});

test('native sewer Ai uses original cells at exactly half the ward size without mutating either source',async()=>{
 const h=harness(),actor=loadActors(h),original=h.s.window.CityWardOriginalFrames,before=JSON.stringify(original);
 await actor.load('one',{room:'omega'});await actor.load('one',{baseOnly:true,room:'one'});
 const a=context(),b=context();actor.draw(a,'one',actorState(),0,{room:'omega'});actor.draw(b,'one',actorState(),0,{room:'one'});
 const sewer=a.calls.find(c=>c[0]==='image'),ward=b.calls.find(c=>c[0]==='image');assert.ok(sewer[1].url.includes('/ward-originals/source/'));
 assert.deepEqual(sewer.slice(2,6),ward.slice(2,6));near(sewer[8]*2,ward[8]);near(sewer[9]*2,ward[9]);near(actor.actorBounds('one',actorState(),0,{room:'omega'}).height,115.61461794019934);
 assert.equal(JSON.stringify(original),before);assert.ok(h.loads.every(src=>!src.includes('/actors-v8/')));
 const seated=actorState({pose:'sit',transition:{fromPose:'idle',elapsed:.3,duration:.55,progress:.55}});assert.equal(actor.selection('one',seated,0,{room:'omega'}).name,'sit_down');assert.equal(actor.draw(context(),'one',seated,0,{room:'omega'}),true);
});

test('native Ai can walk fully offscreen only for an explicit sewer exit',async()=>{
 const h=harness(),actor=loadActors(h);await actor.load('one',{room:'omega'});await actor.load('one',{baseOnly:true,room:'one'});
 const exiting=actorState({x:850,pose:'walk',moving:true,exiting:true});
 assert.ok(actor.actorBounds('one',exiting,0,{room:'omega'}).x>800);
 const held=actor.actorBounds('one',{...exiting,exiting:false},0,{room:'omega'});assert.ok(held.x+held.width<800);
 const ward=actor.actorBounds('one',exiting,0,{room:'one'});assert.ok(ward.x+ward.width<800);
});

test('native sewer source failures and ward extension failures stay isolated',async()=>{
 const h=harness(),actor=loadActors(h);delete h.s.window.CityWardOriginalFrames;
 await assert.rejects(actor.load('one',{room:'omega'}),/original Ai/);assert.equal(actor.draw(context(),'one',actorState(),0,{room:'omega'}),false);
 assert.ok(h.loads.every(src=>!src.includes('/actors-v8/')));
 h.run('companion-ward-original-frames.js');h.s.window.CityWardStories={originalSourceRevision:1,nativeMotionRevision:1};
 await actor.load('one',{room:'omega'});await assert.rejects(actor.load('one',{room:'one'}),/Native solo/);
 assert.equal(actor.ready('one',{room:'omega'}),true);
});

test('room loads native pairs and small source Ai, draws one pair, and fails closed during unavailable pairs',async()=>{
 const h=harness();loadActors(h);h.run('companion-room-art.js');const art=h.s.window.CityCompanionArt;await art.load('omega');assert.equal(art.ready('omega'),true);
 assert.ok(h.loads.every(src=>!src.includes('/actors-v8/')&&!src.includes('shimeji')&&!src.includes('/omega-v4/feed_offer')));
 const ctx=context();art.draw(ctx,'omega',{},0,null,world());const draws=ctx.calls.filter(c=>c[0]==='image'&&c[1].url);
 assert.equal(draws.length,1);assert.ok(draws[0][1].url.includes('/omega-native/'));assert.ok(art.actorBounds('omega',world()).ai);
 const approach=context();art.draw(approach,'omega',{},0,null,world({sprite:{type:'feed_offer',phase:'approach',frame:0}}));
 const actors=approach.calls.filter(c=>c[0]==='image'&&c[1].url);assert.equal(actors.length,2);assert.ok(actors.some(c=>c[1].url.includes('/ward-originals/source/')));assert.ok(actors.some(c=>c[1].url.includes('/omega-v4/')));
 delete h.s.window.CityOmegaNativePairFrames;await assert.rejects(art.load('omega'),/Native Omega/);assert.equal(art.ready('omega'),false);
 const blocked=context();art.draw(blocked,'omega',{},0,null,world());assert.equal(blocked.calls.filter(c=>c[0]==='image'&&c[1].url).length,0);assert.deepEqual(plain(art.actorBounds('omega',world())),{});
 await art.load('one');assert.equal(art.ready('one'),true);
});


test('separable actors use exactly two intact source crops with constant per-sheet scales and accurate feet',async()=>{
 const raw=separated(),before=JSON.stringify(raw),h=harness(manifest({standoff:raw,feed_offer:native()}));await h.player.load();
 for(let frame=0;frame<8;frame++){
  const w=world({sprite:{type:'standoff',phase:'perform',frame,anchorX:400,anchorY:402}}),ctx=context();assert.equal(h.player.draw(ctx,w),true);
  const draws=ctx.calls.filter(c=>c[0]==='image');assert.equal(draws.length,2);assert.equal(ctx.calls.filter(c=>c[0]==='scale').length,0);
  const anchors=h.player.actorAnchors(w),layout=h.player.layout('standoff',{x:400,y:402,frame});assert.equal(layout.renderMode,'fullActorCrops');
  for(const [index,kind]of ['omega','ai'].entries()){
   const crop=raw.frames[frame].fullActorCrops[kind],draw=draws[index],scale=raw.actorScales[kind];assert.deepEqual(draw.slice(2,6),[crop.x,crop.y,crop.w,crop.h]);near(draw[8]/crop.w,scale);near(draw[9]/crop.h,scale);
   near(draw[6]+crop.anchorX*scale,anchors[kind].x);near(draw[7]+crop.anchorY*scale,anchors[kind].y);near(anchors[kind].y,402);
   assert.deepEqual(plain(layout[kind]),plain(anchors[kind]));
   const head=h.player.interactionPoints(w)[kind];near(head.x,draw[6]+crop.head.x*scale);near(head.y,draw[7]+crop.head.y*scale);
  }
 }
 assert.equal(JSON.stringify(raw),before);const ctx=context();h.player.draw(ctx,world());assert.equal(ctx.calls.filter(c=>c[0]==='image').length,1);
});

test('separated actor offsets preserve authored gaps, airborne lift and one shared anchor at canvas edges',async()=>{
 const raw=separated();for(const f of raw.frames){const crop=f.fullActorCrops.ai;f.actorOffsets.ai.x+=(crop.w-crop.anchorX)*(raw.sourceScale-raw.actorScales.ai)/raw.sourceScale;}
 raw.frames[3].actorOffsets.ai.y=-44;const h=harness(manifest({standoff:raw}));await h.player.load();
 for(const x of [-200,400,1000])for(const y of [-200,402,700]){let anchor=null;
  for(let frame=0;frame<8;frame++){
   const w=world({sprite:{type:'standoff',phase:'perform',frame,anchorX:x,anchorY:y}}),ctx=context();h.player.draw(ctx,w);const selected=h.player.selection(w),feet=h.player.actorAnchors(w);
   if(anchor)assert.deepEqual(plain(selected.anchor),anchor);else anchor=plain(selected.anchor);
   near(feet.ai.y,selected.anchor.y+(frame===3?-44*raw.sourceScale:0));near(feet.omega.y,selected.anchor.y);
   const draws=ctx.calls.filter(c=>c[0]==='image');for(const d of draws)assert.ok(d[6]>=6-1e-9&&d[7]>=6-1e-9&&d[6]+d[8]<=794+1e-9&&d[7]+d[9]<=458+1e-9);
   const ai=draws[1],crop=raw.frames[frame].fullActorCrops.ai;near(ai[6]+ai[8],selected.anchor.x+(-80+crop.w-crop.anchorX)*raw.sourceScale);
  }
 }
 const reverse=harness(manifest({chase_reverse:separated('chase_reverse')}));await reverse.player.load();const layout=reverse.player.layout('chase_reverse',{x:400,y:402});assert.ok(layout.ai.x>layout.omega.x);assert.equal(layout.flip,1);
});

test('unsafe or per-frame full actor crop transforms are rejected without loading old pair sprites',async()=>{
 for(const change of [r=>{delete r.actorScales.ai;},r=>{r.actorScales.omega=0;},r=>{r.mirrorWithFacing=true;},r=>{r.frames[4].fullActorCrops.ai.x=r.frames[4].fullActorCrops.omega.x;},r=>{r.frames[4].fullActorCrops.ai.scale=.9;},r=>{r.frames[4].actorScales={ai:1,omega:1};},r=>{r.frames[4].fullActorCrops.ai.anchorY=-1;},r=>{r.frames[4].fullActorCrops.ai.w=3.5;},r=>{delete r.frames[4].actorOffsets.ai;},r=>{r.frames[4].actorOffsets.ai.x=150;}]){
  const raw=separated();change(raw);const h=harness(manifest({standoff:raw}));await assert.rejects(h.player.load('standoff'));assert.equal(h.player.supports('standoff'),false);assert.equal(h.player.draw(context(),world({sprite:{type:'standoff',phase:'perform',frame:4}})),false);assert.equal(h.loads.length,0);
 }
 const raw=separated();raw.frames[0].fullActorCrops.ai.x=4090;const h=harness(manifest({standoff:raw}));await assert.rejects(h.player.load('standoff'),/outside its Omega sprite sheet/);
});

test('native hybrid aligns all original Omega solo feet without changing any legacy pixels, scale or legacy placement',async()=>{
 const source={window:{}};vm.createContext(source);vm.runInContext(read('companion-omega-sprite-frames.js'),source);
 const original=plain(source.window.CityOmegaSpriteFrames),before=JSON.stringify(original),native=harness(manifest({standoff:separated()}),{legacy:original}),old=harness(null,{legacy:original,expected:false});
 await native.player.load();await old.player.load();
 let count=0;
 for(const [type,def]of Object.entries(original))if(def.mode==='solo'){
  count++;for(let frame=0;frame<4;frame++){
   const state=world({x:400,y:402,facing:def.nativeFacing,sprite:{type,phase:'perform',frame,paired:false}}),a=context(),b=context();native.player.draw(a,state);old.player.draw(b,state);
   const actual=a.calls.find(c=>c[0]==='image'),legacy=b.calls.find(c=>c[0]==='image');assert.deepEqual(actual.slice(2,6),legacy.slice(2,6));assert.deepEqual(actual.slice(8),legacy.slice(8));assert.equal(actual[1].url,legacy[1].url);
   assert.equal(native.player.selection(state).groundAnchor,'measured-source-feet');assert.equal(old.player.selection(state).groundAnchor,'authored');
   const feet=native.player.actorAnchors(state).omega;assert.ok(Math.abs(feet.x-state.x)<=.50001);near(feet.y,state.y);
  }
 }
 assert.equal(count,24);assert.equal(JSON.stringify(original),before);
 const state=world({x:400,y:402,sprite:{type:'idle_breathe',phase:'perform',frame:0,paired:false}}),a=context(),b=context();native.player.draw(a,state);old.player.draw(b,state);
 const actual=a.calls.find(c=>c[0]==='image'),legacy=b.calls.find(c=>c[0]==='image');assert.equal(actual[6]-legacy[6],39);assert.equal(actual[8],381);assert.equal(actual[9],241);
});


test('isolated complete source actors may meet onscreen without slicing or changing either scale',async()=>{
 const raw=separated();raw.allowDestinationContact=true;for(const f of raw.frames){const ai=f.fullActorCrops.ai,omega=f.fullActorCrops.omega;f.actorOffsets.ai.x=f.actorOffsets.omega.x-omega.anchorX*raw.actorScales.omega/raw.sourceScale-(ai.w-ai.anchorX)*raw.actorScales.ai/raw.sourceScale+2/raw.sourceScale;}
 const h=harness(manifest({standoff:raw}));await h.player.load('standoff');const ctx=context(),state=world({sprite:{type:'standoff',phase:'perform',frame:3,anchorX:400,anchorY:402}});
 assert.equal(h.player.draw(ctx,state),true);const draws=ctx.calls.filter(c=>c[0]==='image');assert.equal(draws.length,2);near(draws[1][6]+draws[1][8]-draws[0][6],2);
 for(const [index,kind]of ['omega','ai'].entries()){const crop=raw.frames[3].fullActorCrops[kind];assert.deepEqual(draws[index].slice(2,6),[crop.x,crop.y,crop.w,crop.h]);near(draws[index][8]/crop.w,raw.actorScales[kind]);near(draws[index][9]/crop.h,raw.actorScales[kind]);}
});


test('reviewed destination contact can never permit one source crop to contain the other actor',async()=>{
 const raw=separated();raw.allowDestinationContact=true;raw.frames[3].fullActorCrops.ai.x=raw.frames[3].fullActorCrops.omega.x;const h=harness(manifest({standoff:raw}));await assert.rejects(h.player.load('standoff'),/source rectangles overlap/);assert.equal(h.player.draw(context(),world({sprite:{type:'standoff',phase:'perform',frame:3}})),false);
});

test('separate Ai art replaces only that whole actor while preserving all eight Omega crops and world feet',async()=>{
 const raw=replaced(),before=JSON.stringify(raw),base=harness(manifest({standoff:separated()})),h=harness(manifest({standoff:raw}));
 await h.player.load('standoff');assert.equal(h.player.ready('standoff'),true);assert.equal(h.loads.length,2);
 const replacement=raw.actorReplacement.ai;
 for(let frame=0;frame<8;frame++){
  const state=world({sprite:{type:'standoff',phase:'perform',frame,anchorX:400,anchorY:402}}),ctx=context(),layout=h.player.layout('standoff',{x:400,y:402,frame});
  assert.equal(h.player.draw(ctx,state),true);const draws=ctx.calls.filter(c=>c[0]==='image');assert.equal(draws.length,2);
  const omega=raw.frames[frame].fullActorCrops.omega,ai=replacement.frames[frame];
  assert.equal(draws[0][1].url,'https://omega.test/'+raw.src);assert.equal(draws[1][1].url,'https://omega.test/'+replacement.src);
  assert.deepEqual(draws[0].slice(2,6),[omega.x,omega.y,omega.w,omega.h]);assert.deepEqual(draws[1].slice(2,6),[ai.x,ai.y,ai.w,ai.h]);
  near(draws[0][8]/omega.w,raw.actorScales.omega);near(draws[0][9]/omega.h,raw.actorScales.omega);near(draws[1][8]/ai.w,replacement.sourceScale);near(draws[1][9]/ai.h,replacement.sourceScale);
  const feet=h.player.actorAnchors(state);assert.deepEqual(plain(feet),plain(base.player.actorAnchors(state)));assert.deepEqual(plain(layout.ai),plain(feet.ai));
  near(draws[1][6]+ai.anchorX*replacement.sourceScale,feet.ai.x);near(draws[1][7]+ai.anchorY*replacement.sourceScale,feet.ai.y);
  const bounds=h.player.actorBounds(state).ai,head=h.player.interactionPoints(state).ai;
  assert.equal(bounds.x,Math.round(draws[1][6]+ai.body.x*replacement.sourceScale));assert.equal(bounds.y,Math.round(draws[1][7]+ai.body.y*replacement.sourceScale));assert.equal(bounds.height,Math.ceil(ai.body.height*replacement.sourceScale));
  near(head.x,draws[1][6]+ai.head.x*replacement.sourceScale);near(head.y,draws[1][7]+ai.head.y*replacement.sourceScale);
  near(layout.actorScales.ai,replacement.sourceScale);assert.equal(h.player.selection(state).actorSources.ai,draws[1][1].url);
 }
 assert.equal(JSON.stringify(raw),before);
});

test('original neutral Ai and generated action frames use fixed source scales without changing leap playback or airborne feet',async()=>{
 const raw=replaced('leap_evade',true),order=[0,2,3,6,4,1,5,7];raw.frames.forEach((frame,i)=>{frame.sourceFrame=order[i];});raw.frames[3].actorOffsets.ai.y=-44;
 const h=harness(manifest({leap_evade:raw}));await h.player.load('leap_evade');assert.equal(h.loads.length,3);assert.equal(h.player.status().sheets,6);
 for(let frame=0;frame<8;frame++){
  const state=world({sprite:{type:'leap_evade',phase:'perform',frame,anchorX:400,anchorY:402}}),ctx=context();h.player.draw(ctx,state);
  const draws=ctx.calls.filter(c=>c[0]==='image'),crop=raw.actorReplacement.ai.frames[frame],source=crop.sourceKey?raw.actorReplacement.ai.sources[crop.sourceKey]:raw.actorReplacement.ai;
  assert.equal(draws.length,2);assert.equal(draws[1][1].url,'https://omega.test/'+source.src);assert.deepEqual(draws[1].slice(2,6),[crop.x,crop.y,crop.w,crop.h]);
  near(draws[1][8]/crop.w,source.sourceScale);near(draws[1][9]/crop.h,source.sourceScale);assert.equal(h.player.selection(state).frame,frame);
  near(h.player.actorAnchors(state).ai.y,402+(frame===3?-44*raw.sourceScale:0));
  const layout=h.player.layout('leap_evade',{frame,x:400,y:402});near(layout.actorScales.ai,source.sourceScale);assert.equal(layout.actorSources.ai,draws[1][1].url);
 }
});

test('a failed Ai replacement cannot reveal the already loaded original pair or draw a partial pair in the room',async()=>{
 const h=harness(manifest({standoff:separated()}));await h.player.load('standoff');const state=world({sprite:{type:'standoff',phase:'perform',frame:3,anchorX:400,anchorY:402}});
 assert.equal(h.player.draw(context(),state),true);const raw=replaced(),replacementURL='https://omega.test/'+raw.actorReplacement.ai.src;h.failures.add(replacementURL);h.s.window.CityOmegaNativePairFrames=manifest({standoff:raw});
 await assert.rejects(h.player.load('standoff'),/Could not load Omega sprites/);assert.equal(h.player.ready('standoff'),false);assert.equal(h.player.status('standoff').status,'error');assert.ok(h.player.status('standoff').error.includes('-ai.png'));
 const blocked=context();assert.equal(h.player.draw(blocked,state),false);assert.equal(blocked.calls.length,0);assert.equal(h.player.actorBounds(state),null);
 loadActors(h);h.run('companion-room-art.js');const art=h.s.window.CityCompanionArt;await assert.rejects(art.load('omega'),/Could not load Omega sprites/);const room=context();art.draw(room,'omega',{},0,null,state);assert.equal(room.calls.filter(c=>c[0]==='image'&&c[1].url).length,0);
 h.failures.delete(replacementURL);await art.load('omega');const recovered=context();art.draw(recovered,'omega',{},0,null,state);const draws=recovered.calls.filter(c=>c[0]==='image'&&c[1].url);assert.equal(draws.length,2);assert.equal(draws[1][1].url,replacementURL);
});

test('replacement source mistakes fail closed without accepting frame scaling, missing source keys or nonisolated original actors',async()=>{
 const changes=[
  r=>{r.actorReplacement={};},r=>{r.actorReplacement.omega=r.actorReplacement.ai;},r=>{r.actorReplacement.ai.sourceScale=0;},r=>{r.actorReplacement.ai.pixelGrid=2;},r=>{r.actorReplacement.ai.frames.pop();},
  r=>{r.actorReplacement.ai.frames[3].sourceScale=.4;},r=>{r.actorReplacement.ai.frames[3].scale=.4;},r=>{r.actorReplacement.ai.frames[3].actorScales={ai:.4};},r=>{r.actorReplacement.ai.frames[3].sourceKey='missing';},
  r=>{r.actorReplacement.ai.frames[3].body.width=999;},r=>{r.actorReplacement.ai.src=r.src;},r=>{r.actorReplacement.ai.sources={duplicate:{src:r.actorReplacement.ai.src,sourceScale:.9}};},
  r=>{r.frames[3].fullActorCrops.ai.x=r.frames[3].fullActorCrops.omega.x;}
 ];
 for(const change of changes){const raw=replaced();change(raw);const h=harness(manifest({standoff:raw}));await assert.rejects(h.player.load('standoff'));assert.equal(h.loads.length,0);assert.equal(h.player.draw(context(),world({sprite:{type:'standoff',phase:'perform',frame:3}})),false);}
 for(const original of [false,true]){const raw=replaced('standoff',original);raw.actorReplacement.ai.frames[0].x=4090;const h=harness(manifest({standoff:raw}));await assert.rejects(h.player.load('standoff'),/replacement crop extends outside/);assert.equal(h.player.ready('standoff'),false);}
});
