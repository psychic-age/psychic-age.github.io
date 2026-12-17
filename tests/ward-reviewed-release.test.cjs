'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const metadata=['companion-ward-original-frames.js','companion-ward-native-solo-frames.js','companion-ward-native-pair-frames.js','companion-ward-eddie-appearance.js','companion-ward-art-restoration.js'];
const worldFiles=['companion-care-core.js','companion-world-core.js','companion-ward-stories.js','companion-ward-scenes-extra.js','companion-ward-daily-scenes.js','companion-ward-original-scenes.js','companion-ward-reviewed-scenes.js','companion-human-behavior.js','companion-ward-world.js'];
function setup({reviewed=true,failures=new Set()}={}){
 const loads=[];
 class Image{
  set src(value){
   this.url=value;loads.push(value);
   try{
    if(failures.has(new URL(value).pathname))throw Error('fixture download failure');
    const bytes=fs.readFileSync(path.join(root,new URL(value).pathname));
    this.width=this.naturalWidth=bytes.readUInt32BE(16);this.height=this.naturalHeight=bytes.readUInt32BE(20);
    queueMicrotask(()=>this.onload?.());
   }catch(error){queueMicrotask(()=>this.onerror?.());}
  }
 }
 const s={window:{},Image,URL,console,document:{baseURI:'https://psychic-age.test/index.html',currentScript:{src:''}}};
 vm.createContext(s);
 const run=name=>vm.runInContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),s,{filename:name});
 for(const name of worldFiles)run(name);
 for(const name of metadata)run(name);
 const baseline=JSON.parse(JSON.stringify(s.window.CityWardNativePairFrames));
 if(reviewed)run('companion-ward-reviewed-frames.js');
 run('companion-actor-sprite-player.js');
 run('companion-ward-sprite-player.js');
 return {s,run,loads,failures,baseline,player:s.window.CityWardSpritePlayer};
}
const plain=value=>JSON.parse(JSON.stringify(value));
function context(){const calls=[];return {calls,save(){},restore(){},translate(){},scale(){},drawImage(...args){calls.push(args);}};}
function world(type,phase='hold',extra={}){return {x:490,y:400,eddie:{x:330,y:400},story:{phase:'perform'},contact:{type,phase,progress:.5,...extra}};}

test('the released catalogue covers all 160 source cells exactly and preserves choreography',()=>{
 const h=setup(),actual=h.s.window.CityWardNativePairFrames,seen=new Set();
 assert.equal(h.s.window.CityWardReviewedFrames.status,'ready');
 assert.equal(Object.keys(actual.types).length,40);
 for(const [name,clip]of Object.entries(actual.types)){
  const old=h.baseline.types[name];
  for(const key of ['phaseMap','fps','loopPhases','mirrorWithFacing','aiSide','ownedEffects'])assert.deepEqual(plain(clip[key]??null),plain(old[key]??null),name+' '+key);
  assert.deepEqual(plain(clip.frames.map(f=>f.sourceFrame)),old.frames.map(f=>f.sourceFrame));
  assert.equal(clip.frames.length,4);
  for(const frame of clip.frames){assert.ok(!seen.has(frame.number));seen.add(frame.number);assert.equal(frame.x,0);assert.equal(frame.y,0);assert.match(frame.src,/\/ward-reviewed\//);}
 }
 assert.deepEqual([...seen].sort((a,b)=>a-b),Array.from({length:160},(_,i)=>i+1));
});

test('all deployed PNG bytes match their approved hashes, dimensions and source identities',()=>{
 const audit=JSON.parse(fs.readFileSync(path.join(root,'docs/ward-reviewed-release.json')));
 assert.equal(audit.files.length,160);assert.equal(audit.pngPixelsChanged,false);
 for(const row of audit.files){const bytes=fs.readFileSync(path.join(root,row.src));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),row.sha256,row.src);assert.equal(bytes.readUInt32BE(16),row.width);assert.equal(bytes.readUInt32BE(20),row.height);}
});

test('all 160 paired PNGs load and each selected frame draws its complete independent image once',async()=>{
 const h=setup();await h.player.load();assert.equal(h.player.ready(),true);assert.equal(h.loads.length,160);
 assert.ok(h.loads.every(url=>url.includes('/ward-reviewed/')));
 assert.equal(h.player.status().readySheets,160);
 for(const [name,clip]of Object.entries(h.s.window.CityWardNativePairFrames.types)){
  // Select a dedicated fixture phase for each existing complete frame. The
  // native player still executes normalization, loading, geometry and drawing.
  clip.phaseMap={...clip.phaseMap};for(let i=0;i<4;i++)clip.phaseMap['review'+i]=i;
 }
 // A manifest replacement invalidates cached normalized definitions.
 h.s.window.CityWardNativePairFrames={...h.s.window.CityWardNativePairFrames};
 for(const [name,clip]of Object.entries(h.s.window.CityWardNativePairFrames.types))for(let i=0;i<4;i++){
  const w=world(name,'review'+i),ctx=context();assert.equal(h.player.draw(ctx,w),true,name+'/'+i);assert.equal(ctx.calls.length,1);assert.equal(ctx.imageSmoothingEnabled,false);
  const call=ctx.calls[0],f=clip.frames[i];assert.equal(new URL(call[0].url).pathname,'/'+f.src);assert.deepEqual(call.slice(1,5),[0,0,f.w,f.h]);
  assert.ok(Math.abs(call[7]/f.w-call[8]/f.h)<1e-12,'uniform scale');
  const bounds=h.player.actorBounds(w);for(const b of Object.values(bounds))assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=801&&b.y+b.height<=465,name+' is in view');
 }
});

test('missing individual PNG blocks readiness and a retry restores the same frame, without legacy art',async()=>{
 const h=setup(),clip=Object.values(h.s.window.CityWardNativePairFrames.types)[0],type=Object.keys(h.s.window.CityWardNativePairFrames.types)[0];
 const file='/'+clip.frames[2].src;h.failures.add(file);
 await assert.rejects(h.player.load(type),/Could not load paired sprites/);assert.equal(h.player.ready(type),false);assert.equal(h.player.status(type).status,'error');
 h.failures.delete(file);await h.player.load(type);assert.equal(h.player.ready(type),true);
 assert.ok(h.loads.every(url=>url.includes('/ward-reviewed/')));
});

test('individual actions use the restored sheets and character taps select the correct actor',async()=>{
 const h=setup(),W=h.s.window.CityCompanionWorld,P=h.s.window.CityActorSpritePlayer;
 await Promise.all(['one','eddie'].map(k=>P.load(k)));
 assert.equal(new Set(h.loads).size,14);
 assert.ok(h.loads.every(url=>url.includes('/ward-art-restoration/')));
 h.run('companion-room-art.js');
 const A=h.s.window.CityCompanionArt,w=W.create('one'),seen=new Set();
 w.setEddiePresent(true);w.setAuto(false);
 for(const s of W.wardStories.filter(s=>!s.steps.some(b=>b.contact))){
  const resting=s.soloActor==='ai'?w.state.eddie:w.state;
  const {x,y}=resting;
  assert.ok(w.command(s.id).accepted,s.id);
  for(let t=0;t<500&&w.state.story;t++){
   w.tick(.1,null);assert.ok(A.readyForWorld(w.state),s.id);
   assert.ok(resting.x===x&&resting.y===y&&!resting.moving&&!resting.motion,s.id+' moved the other character');
   for(const [k,a] of [['one',w.state],['eddie',w.state.eddie]]){
    if(a.motion?.phase==='perform')seen.add(a.motion.type);
    assert.ok(P.actorBounds(k,a,w.state.time),s.id);
   }
  }
  assert.equal(w.state.story,null,s.id);
 }
 assert.equal(seen.size,39);
 for(const r of W.wardRoutines){
  w.setRoutine(r.id);
  assert.match(w.command('ai').action,/^(daily|native_solo)_ai_/);
  assert.match(w.command('eddie').action,/^(daily|native_solo)_ed_/);
 }
});

test('entry loads only the two base sheets and a pair loads its four frames',async()=>{
 const h=setup();h.run('companion-room-art.js');const Art=h.s.window.CityCompanionArt;
 const idle={x:490,y:400,pose:'idle',motion:null,eddie:{x:330,y:400,pose:'idle',motion:null}};
 assert.equal(Art.readyForWorld(idle),false);await Art.loadForWorld(idle);assert.equal(Art.readyForWorld(idle),true);
 assert.equal(h.loads.length,2);assert.ok(h.loads.every(url=>url.includes('-base-')));
 const type=Object.keys(h.s.window.CityWardNativePairFrames.types)[0],paired=world(type);
 assert.equal(Art.readyForWorld(paired),false);await Art.loadForWorld(paired);assert.equal(Art.readyForWorld(paired),true);
 assert.equal(h.loads.length,6);assert.equal(h.loads.filter(url=>url.includes('/ward-reviewed/')).length,4);
 assert.equal(h.player.ready(),false,'unvisited actions stay unloaded');
 await Art.loadForWorld(idle);await Art.loadForWorld(paired);assert.equal(h.loads.length,6,'cached actions never download again');
});

test('every paired action remains reachable through a complete world story',()=>{
 const h=setup(),World=h.s.window.CityCompanionWorld,now=Date.parse('2026-12-17T05:00:00Z');
 for(const type of Object.keys(h.s.window.CityWardNativePairFrames.types)){
  const story=World.wardStories.find(s=>s.steps.some(step=>step.contact?.type===type));assert.ok(story,type+' has choreography');
  const w=World.create('one',{kind:'one',rng:12235});w.tick(0,null,{now});w.setEddiePresent(true);w.setAuto(false);assert.equal(w.command(story.id).accepted,true);
  let count=0,seen=false;
  while(w.state.story&&count++<2500){w.tick(.1,null,{now});if(w.state.story?.phase==='perform'&&w.state.contact?.type===type)seen=true;for(const actor of [w.state,w.state.eddie])assert.ok(Number.isFinite(actor.x)&&Number.isFinite(actor.y));}
  assert.ok(seen,type+' performs');assert.equal(w.state.story,null,type+' completes');
 }
 assert.equal(World.wardStories.length,316);
 assert.equal(World.wardMotionStats.contactScenes,160);
});

test('incomplete reviewed metadata fails closed instead of exposing the pre-review pairs',()=>{
 const h=setup({reviewed:false});h.s.window.CityWardArtRestoration.status='error';
 assert.throws(()=>h.run('companion-ward-reviewed-frames.js'),/baseline/);
 assert.equal(Object.keys(h.s.window.CityWardNativePairFrames.types).length,0);
 assert.equal(h.player.ready(),false);assert.equal(h.player.draw(context(),world('hug')),false);
});

test('the public script order installs approved frames before the ward can render',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const scripts=[...html.matchAll(/<script\s+src="([^"?]+)/g)].map(m=>m[1]);
 assert.ok(scripts.indexOf('assets/companion-ward-art-restoration.js')<scripts.indexOf('assets/companion-ward-reviewed-frames.js'));
 assert.ok(scripts.indexOf('assets/companion-ward-reviewed-frames.js')<scripts.indexOf('assets/companion-ward-sprite-player.js'));
 assert.ok(scripts.indexOf('assets/companion-ward-sprite-player.js')<scripts.indexOf('assets/companion-rooms.js'));
 const css=fs.readFileSync(path.join(root,'assets/companion-ward.css'),'utf8');assert.match(css,/image-rendering:pixelated/);assert.doesNotMatch(css,/filter\s*:/);
 const art=fs.readFileSync(path.join(root,'assets/companion-room-art.js'),'utf8');
 assert.ok(art.indexOf("ctx.fillStyle='#738294'")<art.indexOf('const paired=wardPairPlayer()?.draw?.(ctx,'));
 assert.ok(scripts.includes('assets/companion-actor-sprite-player.js'));
 assert.equal(fs.existsSync(path.join(root,'assets/companions/ward-art-restoration')),true,'restored solo PNGs are published');
});

test('Eddie visits only on request, including after restore and routine changes',async()=>{
 const h=setup(),W=h.s.window.CityCompanionWorld,w=W.create('one');
 h.run('companion-room-art.js');
 const A=h.s.window.CityCompanionArt;
 assert.equal(w.state.eddie.present,false);
 await A.loadForWorld(w.state);
 assert.equal(h.loads.length,1);
 assert.ok(!A.actorBounds('one',w.state).eddie);
 for(const r of W.wardRoutines){
  w.setRoutine(r.id);
  for(const action of ['eddie','hand','hug','blooddraw','desk','medical','native_pair_hug_1'])assert.equal(w.command(action).accepted,false);
  for(let j=0;j<800;j++){
   if(j%200===0)assert.ok(w.command('next').accepted);
   w.tick(.1,null);
   if(w.state.story)assert.match(w.state.story.id,/^(daily|native_solo)_ai_/);
   assert.ok(!w.state.contact&&!w.state.eddie.present);
  }
 }
 w.setEddiePresent(true);
 assert.ok(w.state.eddie.present);
 assert.ok(!W.create('one',w.snapshot()).state.eddie.present);
 for(let i=0;i<40;i++)w.tick(.1,null);
 assert.ok(w.command('hug').accepted);
 for(let i=0;i<250&&!w.state.contact;i++)w.tick(.1,null);
 assert.ok(w.state.contact);
 w.setEddiePresent(false);
 assert.ok(!w.state.contact&&!w.state.eddie.present&&!w.state.story);
 w.tick(0,null,{motion:false});
 for(let i=0;i<3;i++){
  w.setEddiePresent(true);assert.ok(w.command('eddie').accepted);
  w.setEddiePresent(false);assert.ok(w.command('ai').accepted);
  assert.equal(w.state.eddie.present,false);
 }
});
