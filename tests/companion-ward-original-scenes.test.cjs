'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),now=Date.parse('2026-12-12T01:00:00Z');
function runtime({assets=true}={}){
 const sandbox={window:{},Date,Math,console};vm.createContext(sandbox);
 const run=name=>vm.runInContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),sandbox,{filename:name});
 for(const name of ['companion-world-core.js','companion-human-behavior.js','companion-ward-stories.js','companion-ward-scenes-extra.js','companion-ward-daily-scenes.js','companion-ward-original-scenes.js','companion-ward-world.js'])run(name);
 const Data=sandbox.window.CityWardStories,World=sandbox.window.CityCompanionWorld;
 function installAssets(){
  run('companion-ward-original-frames.js');
  const clip=()=>({frames:[{},{},{},{}]});
  sandbox.window.CityWardNativePairFrames={sourceRevision:'scene-fixture',types:Object.fromEntries(Data.nativePairTypes.map(type=>[type,clip()]))};
  sandbox.window.CityWardNativeSoloFrames={sourceRevision:'scene-fixture',one:{clips:{}},eddie:{clips:{}}};
  for(const [who,kind] of [['ai','one'],['eddie','eddie']])for(const type of Data.actorMotionTypes[who])if(!sandbox.window.CityWardOriginalFrames[kind].clips[type])sandbox.window.CityWardNativeSoloFrames[kind].clips[type]=clip();
  sandbox.window.CityWardSpritePlayer={layout(type,options={}){
   if(!sandbox.window.CityWardNativePairFrames.types[type])return null;
   const x=options.x??400,y=options.y??400,frame=options.frame??0,gap=frame===3?70:65;
   return {native:true,frame,one:{x:x+gap,y},eddie:{x:x-gap,y:y-2},pairAnchor:{x,y,aiSide:'right'}};
  }};
 }
 if(assets)installAssets();
 return {Data,World,sandbox,installAssets};
}
const main=runtime(),{Data,World}=main,ids=new Set(Data.stories.map(s=>s.id)),types=new Set([...Data.actorMotionTypes.ai,...Data.actorMotionTypes.eddie]);
const motionType=actor=>typeof actor?.motion==='string'?actor.motion:actor?.motion?.type;
function make(at=now,world=World){const w=world.create('one',{kind:'one',rng:12235});w.tick(0,null,{now:at});w.drain();return w;}
function tick(w,seconds,at=now){for(let i=0;i<Math.ceil(seconds/.1);i++)w.tick(.1,null,{now:at});}
function valid(w){for(const a of [w.state,w.state.eddie]){for(const key of ['x','y','tx','ty','frame','poseTime'])assert.ok(Number.isFinite(a[key]),key);assert.ok(a.x>=90&&a.x<=710&&a.y>=330&&a.y<=425);if(a.motion)assert.ok(types.has(a.motion.type));}if(w.state.contact)assert.ok(Data.nativePairTypes.includes(w.state.contact.type));}
test('the active catalogue has 92 source routines, 64 new solo scenes and only supported native contact art',()=>{
 assert.equal(Data.originalSourceRevision,1);assert.equal(Data.nativeMotionRevision,1);
 assert.equal(Data.originalSourceStats.baselineStories,92);assert.equal(Data.originalSourceStats.newSoloStories,64);assert.equal(Data.originalSourceStats.newContactStories,160);
 assert.equal(Data.originalSourceStats.restoredContactStories,212);assert.equal(Data.stories.length,528);assert.equal(types.size,39);assert.equal(Data.nativePairTypes.length,40);
 const motions=new Set(),contacts=new Set();
 for(const s of Data.stories)for(const step of s.steps){
  for(const actor of [step.ai,step.eddie]){const type=motionType(actor);assert.notEqual(type,'ed_tidy_bed');if(type){assert.ok(types.has(type));motions.add(type);}}
  if(step.contact){assert.ok(!['blanket_tuck','pillow_adjust'].includes(step.contact.type));assert.ok(Data.nativePairTypes.includes(step.contact.type));contacts.add(step.contact.type);}
 }
 assert.equal(motions.size,39);assert.equal(contacts.size,40);
});
test('all 528 authored scenes perform every beat, finish and keep each complete contact at a captured anchor',()=>{
 for(const scene of Data.stories){
  const w=make();w.setAuto(false);assert.equal(w.command(scene.id).accepted,true,scene.id);
  const beats=new Set();let turns=0,last=null;
  while(w.state.story&&turns++<3000){
   w.tick(.1,null,{now});valid(w);
   if(w.state.story?.phase==='perform'){
    beats.add(w.state.story.step);
    if(scene.id.startsWith('native_solo_')){
     assert.ok(w.state.x<w.state.eddie.x,scene.id+' keeps authored right-facing Ai left of left-facing Edwin');
     for(const [actor,direction] of [[w.state,1],[w.state.eddie,-1]])if(actor.gaze?.target==='partner')assert.ok((actor.gaze.x-actor.x)*direction>0,scene.id+' places the intended partner in the authored gaze direction');
    }
   }
   const c=w.state.contact;
   if(c){assert.ok(c.pairAnchor,scene.id+' captures pair layout');assert.equal(c.pairAnchor.aiSide,'right');assert.equal(w.state.moving,false,scene.id+' Ai stays still during contact');assert.equal(w.state.eddie.moving,false,scene.id+' Edwin stays still during contact');
    if(last&&last.type===c.type)assert.deepEqual({...c.pairAnchor},last.anchor,scene.id+' retains one anchor through its contact phases');last={type:c.type,anchor:{...c.pairAnchor}};
   }else last=null;
  }
  assert.equal(w.state.story,null,scene.id+' finishes');assert.equal(beats.size,scene.steps.length,scene.id+' shows every beat');assert.ok(w.drain().some(e=>e.type==='storyComplete'&&e.id===scene.id));
 }
});
test('every routine autoplays appropriate scenes and night never selects energetic pair actions',()=>{
 const energetic=new Set(['high_five','dance_pair','stretch_together','balance_support','cup_clink']);
 for(const routine of Data.routines){
  const at=Date.UTC(2026,11,12,routine.from-9,15),w=make(at),started=[];
  for(let i=0;i<1800;i++){w.tick(.1,null,{now:at});valid(w);for(const event of w.drain())if(event.type==='storyStart')started.push(event.id);}
  assert.ok(started.length>=2,routine.id+' autoplays');
  for(const id of started){const scene=Data.stories.find(s=>s.id===id);assert.ok(scene,id);assert.ok(scene.routines.includes(routine.id));if(routine.id==='night')assert.ok(scene.steps.every(b=>!energetic.has(b.contact?.type)));}
 }
});
test('asset capability lookup happens after world initialization and rejects missing native art',()=>{
 const h=runtime({assets:false}),w=make(now,h.World);w.setAuto(false);
 assert.equal(w.command('native_pair_hug_1').accepted,false);assert.equal(w.command('native_solo_ai_wave_1').accepted,false);
 h.installAssets();assert.equal(w.command('native_pair_hug_1').accepted,true);assert.equal(w.command('native_solo_ai_wave_1').accepted,true);
 delete h.sandbox.window.CityWardNativePairFrames.types.hug;assert.equal(w.command('native_pair_hug_1').accepted,false);
 delete h.sandbox.window.CityWardNativeSoloFrames.one.clips.ai_wave;assert.equal(w.command('native_solo_ai_wave_1').accepted,false);
 assert.equal(w.command('daily_ai_book_turn_1').accepted,true);
});
test('all visible character, object and contact triggers have a matching supported scene in every routine',()=>{
 for(const routine of Data.routines){
  const at=Date.UTC(2026,11,12,routine.from-9,15),w=make(at);w.setAuto(false);
  for(const action of ['ai','eddie','bed','window','books','tea','clock','plant','desk','radio','next','talk','hug','hand','medical','blooddraw']){
   const result=w.command(action);assert.equal(result.accepted,true,routine.id+'/'+action);assert.ok(ids.has(result.action));
  }
 }
});
test('a seated or sleeping actor completes a supplied rise pose before moving and faces the destination immediately',()=>{
 for(const pose of ['sit','sleep']){
  const w=make();w.setAuto(false);w.state.x=500;w.state.y=400;w.state.pose=pose;w.state.facing=1;
  assert.equal(w.moveTo(300,400),true);assert.equal(w.state.departure,true);assert.equal(w.state.moving,false);assert.equal(w.state.facing,-1);assert.equal(w.state.transition.fromPose,pose);
  tick(w,.4);assert.equal(w.state.x,500,'the rising actor does not slide');tick(w,.3);assert.ok(w.state.x<500);assert.equal(w.state.pose,'walk');
 }
});
test('the four authored window-looking scenes place the window above and right of Ai without mirroring her drawing',()=>{
 for(let i=1;i<=4;i++){
  const w=make();w.setAuto(false);assert.equal(w.command('native_solo_ai_look_window_'+i).accepted,true);
  const performed=new Set();let turns=0;
  while(w.state.story&&turns++<500){
   w.tick(.1,null,{now});if(w.state.story?.phase!=='perform')continue;
   performed.add(w.state.story.step);assert.equal(w.state.x,160);assert.equal(w.state.y,395);assert.equal(w.state.eddie.x,335);assert.equal(w.state.eddie.y,400);
   assert.equal(w.state.gaze.target,'window');assert.ok(w.state.gaze.x>w.state.x,'the authored rightward gaze faces the window');assert.ok(w.state.gaze.y<w.state.y-190,'the window is above eye level');
  }
  assert.equal(performed.size,3);assert.equal(w.state.story,null);
 }
});
test('solo clips wait for a posture transition and still-frame selection completes that preparation',()=>{
 const human=main.sandbox.window.CityHumanBehavior,actor={pose:'sit',transition:{fromPose:'idle',duration:.55,elapsed:0,progress:0}};
 human.setMotion(actor,'ai_draw_sketch',3);assert.equal(actor.motion.phase,'prepare');human.motion(actor,.1);assert.equal(actor.motion.elapsed,0);
 actor.transition.elapsed=.55;actor.transition.progress=1;human.motion(actor,.1);assert.equal(actor.motion.phase,'perform');assert.ok(actor.motion.elapsed>0);
 const paused={pose:'sit',transition:{fromPose:'idle',duration:.55,elapsed:0,progress:0}};human.setMotion(paused,'ai_draw_sketch',3);human.motion(paused,0,true);assert.equal(paused.motion.phase,'perform');assert.equal(paused.motion.frame,2);
});
test('interrupting a held interaction releases once before starting the requested action and uses final authored feet',()=>{
 const w=make();w.setAuto(false);assert.equal(w.command('native_pair_hug_1').accepted,true);
 let turns=0;while(w.state.contact?.phase!=='hold'&&turns++<300)w.tick(.1,null,{now});assert.equal(w.state.contact.phase,'hold');
 const anchor={...w.state.contact.pairAnchor};assert.equal(w.command('native_solo_ai_wave_1').accepted,true);assert.equal(w.state.story.id,'ward-release');assert.equal(w.state.contact.phase,'release');assert.deepEqual({...w.state.contact.pairAnchor},anchor);
 const progress=[];while(w.state.story?.id==='ward-release'&&turns++<350){progress.push(w.state.contact.progress);assert.equal(w.state.moving,false);assert.equal(w.state.eddie.moving,false);w.tick(.1,null,{now});}
 assert.ok(progress.every((p,i)=>i===0||p>=progress[i-1]));assert.equal(w.state.story.id,'native_solo_ai_wave_1');assert.equal(w.state.contact,null);
 assert.equal(w.state.x,anchor.x+70);assert.equal(w.state.eddie.x,anchor.x-70);
});
test('help_up enters standing and an interruption at any preparation drawing finishes rising without a pose jump',()=>{
 const h=runtime();
 for(const file of ['companion-ward-native-pair-frames.js','companion-ward-sprite-player.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',file),'utf8'),h.sandbox,{filename:file});
 const player=h.sandbox.window.CityWardSpritePlayer;
 for(const interruptAt of [null,3,2,1,0]){
  const w=make(now,h.World);w.setAuto(false);assert.equal(w.command('native_pair_help_up_1').accepted,true);
  let turns=0,first=true,interrupted=false,lastTop=null;const reach=[];
  while(w.state.story&&turns++<800){
   w.tick(.05,null,{now});
   const selected=player.selection(w.state);
   if(selected?.type==='help_up'){
    const layout=player.layout('help_up',{...w.state.contact.pairAnchor,frame:selected.frame});
    if(first){
     assert.equal(selected.frame,3,'the first paired drawing is standing');
     assert.ok(Math.hypot(w.state.x-layout.one.x,w.state.y-layout.one.y)<.01,'Ai arrives at the displayed entry feet');
     assert.ok(Math.hypot(w.state.eddie.x-layout.eddie.x,w.state.eddie.y-layout.eddie.y)<.01,'Edwin arrives at the displayed entry feet');
     first=false;
    }
    if(lastTop!==null)assert.ok(Math.abs(layout.bounds.one.y-lastTop)<=31,'the supplied intermediate poses separate crouching and standing');
    lastTop=layout.bounds.one.y;assert.equal(w.state.moving,false);assert.equal(w.state.eddie.moving,false);
    if(w.state.contact.phase==='reach'&&reach.at(-1)!==selected.frame)reach.push(selected.frame);
    if(interruptAt!==null&&!interrupted&&w.state.contact.phase==='reach'&&selected.frame===interruptAt){
     assert.equal(w.command('native_solo_ai_wave_1').accepted,true);interrupted=true;
     const resumed=player.selection(w.state);assert.equal(resumed.frame,selected.frame,'a new click retains the exact displayed drawing');
     assert.deepEqual({...resumed.anchor},{...selected.anchor},'a new click retains the exact feet and head position');
    }
   }
   if(interrupted&&w.state.story?.id==='native_solo_ai_wave_1')break;
  }
  assert.equal(first,false);
  if(interruptAt===null){assert.deepEqual(reach,[3,2,1,0]);assert.equal(w.state.story,null);}
  else{assert.equal(interrupted,true);assert.equal(w.state.story.id,'native_solo_ai_wave_1');assert.equal(w.state.contact,null);}
 }
});
test('reduced motion selects a complete held pose and does not leave a release queue or restart a rise',()=>{
 const w=make();w.setAuto(false);w.tick(0,null,{now,motion:false});assert.equal(w.command('native_pair_hug_1').accepted,true);assert.equal(w.state.story.phase,'perform');assert.ok(['touch','hold','draw','press'].includes(w.state.contact.phase));
 assert.equal(w.command('native_solo_ai_wave_1').accepted,true);assert.equal(w.state.story.phase,'perform');assert.equal(w.state.contact,null);
 const before=JSON.stringify(w.state);for(let i=0;i<20;i++)w.tick(.1,null,{now,motion:false});assert.equal(JSON.stringify(w.state),before);
});
