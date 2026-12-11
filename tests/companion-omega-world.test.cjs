'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function setup(overrides={}){
 const context={window:{...overrides},Date,Math,console};vm.createContext(context);
 for(const file of ['companion-world-core.js','companion-human-behavior.js','companion-ward-stories.js','companion-ward-scenes-extra.js','companion-ward-daily-scenes.js','companion-ward-world.js','companion-omega-scenes.js','companion-omega-world.js'])
  vm.runInContext(fs.readFileSync(path.join(root,'assets',file),'utf8'),context,{filename:file});
 return context.window.CityCompanionWorld;
}
const World=setup(),data=World.omegaScenes;
function make(saved={}){return World.create('omega',{kind:'omega',rng:133719,...saved});}
function advance(w,seconds,options={}){for(let i=0;i<Math.ceil(seconds*10);i++)w.tick(.1,{resting:true,energy:0},options);}
function finite(w){
 for(const actor of [w.state,w.state.ai]){
  for(const key of ['x','y','tx','ty','poseTime','frame','velocityX','velocityY','lift'])assert.ok(Number.isFinite(actor[key]),key+' is finite');
  assert.ok(actor.x>=(actor===w.state?160:90)&&actor.x<=(actor===w.state?640:710));assert.ok(actor.y>=338&&actor.y<=425);
 }
 assert.ok(w.state.sprite.frameCount>=1&&w.state.sprite.frameCount<=64);assert.ok(w.state.sprite.frame>=0&&w.state.sprite.frame<w.state.sprite.frameCount);assert.ok(w.state.sprite.progress>=0&&w.state.sprite.progress<=1);
}
test('the catalogue has 120 physically distinct sequences and all 44 raster motion types',()=>{
 assert.equal(data.length,120);assert.equal(data.filter(s=>s.paired).length,60);assert.equal(data.filter(s=>!s.paired).length,60);
 assert.equal(World.omegaMotionTypes.length,44);assert.equal(World.omegaMotionStats.beats,376);
 const unique=new Set(data.map(s=>JSON.stringify(s.steps.map(b=>({type:b.type,omega:b.omega,ai:b.ai,path:b.path})))));
 assert.equal(unique.size,data.length,'labels or speech alone never create a new scene');
 assert.equal(new Set(data.flatMap(s=>s.steps.map(b=>b.type))).size,44);
 for(const s of data){assert.ok(s.steps.length>=3);assert.ok(s.focus>=0&&s.focus<s.steps.length);for(const b of s.steps){assert.ok(Number.isFinite(b.duration)&&b.duration>0);assert.ok(World.omegaMotionTypes.includes(b.type));}}
});
test('every scene completes every beat without teleporting, invalid positions or a stuck approach',()=>{
 let performed=0;
 for(const scene of data){
  const w=make();w.setAuto(false);assert.equal(w.command(scene.id).accepted,true,scene.id);
  let turns=0;const beats=new Set(),frames=new Map();
  while(w.state.story&&turns++<1200){
   const before=[w.state.x,w.state.y,w.state.ai.x,w.state.ai.y];w.tick(.1);finite(w);
   assert.ok(Math.hypot(w.state.x-before[0],w.state.y-before[1])<=19.1,scene.id+' Omega moves continuously');
   assert.ok(Math.hypot(w.state.ai.x-before[2],w.state.ai.y-before[3])<=19.1,scene.id+' Ai moves continuously');
   if(w.state.story?.phase==='perform'){const index=w.state.story.step;beats.add(index);if(!frames.has(index))frames.set(index,new Set());frames.get(index).add(w.state.sprite.frame);}
   if(!w.state.ai.present)assert.equal(w.state.sprite.paired,false);
  }
  assert.equal(w.state.story,null,scene.id+' completes');assert.equal(beats.size,scene.steps.length,scene.id+' performs all authored beats');
  for(const [index,seen] of frames)assert.equal(seen.size,World.omegaFrameCount(scene.steps[index].type),scene.id+' beat '+index+' uses every drawn frame');performed+=beats.size;
  assert.ok(w.drain().some(e=>e.type==='storyComplete'&&e.id===scene.id));
 }
 assert.equal(performed,376);
});
test('solo autonomy stays solo, varies all motion families, and does not need care meters',()=>{
 const w=make(),ids=[],types=new Set();
 for(let i=0;i<22000;i++){
  w.tick(.1,{resting:true,energy:0,hunger:0});types.add(w.state.sprite.type);
  assert.equal(w.state.ai.present,false);assert.equal(w.state.sprite.paired,false);
  for(const e of w.drain())if(e.type==='storyStart'){ids.push(e.id);assert.equal(data.find(s=>s.id===e.id).paired,false);}
 }
 assert.ok(ids.length>70);assert.ok(new Set(ids).size>=38);assert.equal(types.size,24);
 for(let i=1;i<ids.length;i++)assert.notEqual(ids[i],ids[i-1]);
 assert.equal(w.state.resting,false);
});
test('a visit produces feeding, psychic duels, real chases and quiet company automatically',()=>{
 const w=make();w.summonAi();const seen=new Set(),ids=[];
 for(let i=0;i<18000;i++){w.tick(.1);seen.add(w.state.sprite.type);for(const e of w.drain())if(e.type==='storyStart')ids.push(e.id);}
 for(const type of ['feed_offer','feed_toss','feed_guard','feed_tease','ai_push','ai_burst','chase','chase_reverse','scent_ai','sit_near','ai_float_food','ai_shield','ai_redirect','splash_duel'])assert.ok(seen.has(type),type+' appears autonomously');
 assert.ok(new Set(ids).size>=38);assert.ok(w.state.coverage.motionTypes>=37);assert.equal(w.state.ai.present,true);
});
test('direct actions vary while guaranteeing the requested physical interaction',()=>{
 const tests={feed:s=>s.steps.some(b=>/^feed_/.test(b.type)||b.type==='ai_float_food'),attack:s=>s.steps.some(b=>['ai_push','ai_burst','ai_redirect'].includes(b.type)),chase:s=>s.steps.some(b=>['chase','chase_reverse'].includes(b.type)),together:s=>['scent_ai','inspect_claw','sit_near','farewell'].includes(s.primary)};
 for(const [action,check] of Object.entries(tests)){
  const w=make();w.setAuto(false);const selected=[];
  for(let i=0;i<20;i++){const response=w.command(action,{resting:true,energy:0});assert.equal(response.accepted,true);assert.equal(w.state.ai.present,true);const scene=data.find(s=>s.id===w.state.story.id);assert.ok(check(scene),action+' chooses a matching visual sequence');selected.push(scene.id);}
  assert.ok(new Set(selected).size>=5,action+' has meaningful variety');
  for(let i=1;i<selected.length;i++)assert.notEqual(selected[i],selected[i-1],action+' never immediately repeats even after its small pool is exhausted');
 }
});
test('summoning and dismissal are idempotent and safely cancel a paired scene',()=>{
 const w=make();w.setAuto(false);assert.equal(w.state.ai.present,false);
 assert.equal(w.command('summon').accepted,true);assert.equal(w.state.ai.present,true);const id=w.state.story.id;
 assert.equal(w.command('summon').changed,false);assert.equal(w.state.story.id,id);
 w.command('attack');advance(w,6);assert.equal(w.state.sprite.paired,true);
 assert.equal(w.command('dismiss').accepted,true);assert.equal(w.state.ai.present,false);assert.equal(w.state.story,null);assert.equal(w.state.sprite.paired,false);assert.equal(w.state.ai.moving,false);assert.equal(w.state.bubbles.length,0);
 assert.equal(w.command('dismiss').changed,false);advance(w,30);assert.equal(w.state.story,null);
 w.command('toggleAi');assert.equal(w.state.ai.present,true);w.command('toggleAi');assert.equal(w.state.ai.present,false);
});
test('chase translates a complete pair together, reverses direction and cycles actual frames',()=>{
 const w=make();w.setAuto(false);w.command('chase_long_passage');const directions=new Set(),frames=new Set();let samples=0,turns=0;
 while(w.state.story&&turns++<800){
  const before={x:w.state.x,aiX:w.state.ai.x,type:w.state.sprite.type,phase:w.state.story.phase};w.tick(.1);
  if(w.state.sprite.type!=='chase'||w.state.story?.phase!=='perform'||before.type!=='chase'||before.phase!=='perform')continue;
  assert.ok(Math.abs((w.state.x-before.x)-(w.state.ai.x-before.aiX))<1e-8);assert.ok(Math.abs(w.state.x-w.state.ai.x-160)<1e-8);
  if(w.state.sprite.travelFacing)directions.add(w.state.sprite.travelFacing);frames.add(w.state.sprite.frame);samples++;
 }
 assert.ok(samples>35);assert.equal(directions.size,2);assert.equal(frames.size,8);
});
test('motion pause freezes state and explicit actions show one relevant still frame',()=>{
 const w=make();w.command('chase');advance(w,5);w.tick(0,null,{motion:false});const paused=JSON.stringify(w.state);
 for(let i=0;i<30;i++)w.tick(.1,null,{motion:false});assert.equal(JSON.stringify(w.state),paused);
 for(const [action,match] of [['feed',type=>/^feed_/.test(type)||type==='ai_float_food'],['attack',type=>['ai_push','ai_burst','ai_redirect'].includes(type)],['chase',type=>['chase','chase_reverse'].includes(type)]]){
  w.command(action);assert.equal(w.state.story.phase,'perform');assert.ok(match(w.state.sprite.type));assert.equal(w.state.sprite.frame,4);assert.equal(w.state.sprite.frameCount,8);assert.equal(w.state.moving,false);assert.equal(w.state.ai.moving,false);
  const still=JSON.stringify(w.state);for(let i=0;i<30;i++)w.tick(.1,null,{motion:false});assert.equal(JSON.stringify(w.state),still);
 }
 w.command('dismiss');assert.equal(w.state.ai.present,false);assert.equal(w.state.sprite.paired,false);
 w.command('summon');assert.equal(w.state.ai.present,true);assert.equal(w.state.moving,false);assert.equal(w.state.ai.moving,false);
});
test('manual override, movement and automatic stop do not leave old queues running',()=>{
 const w=make();advance(w,3);assert.equal(w.state.story.explicit,false);w.setAuto(false);assert.equal(w.state.story,null);
 w.command('attack');const old=w.state.story.id;advance(w,.5);w.command('feed');assert.notEqual(w.state.story.id,old);assert.equal(w.state.queue.length,0);
 const stable=JSON.stringify(w.state);assert.equal(w.command('not-an-action').accepted,false);assert.equal(w.moveTo(NaN,400),false);assert.equal(JSON.stringify(w.state),stable);
 assert.equal(w.moveTo(600,410),true);advance(w,10);assert.equal(w.state.story,null);assert.equal(w.state.x,600);assert.equal(w.state.y,410);
 w.command('together');w.setAuto(false);assert.ok(w.state.story,'explicit scene survives disabling autonomy');
});
test('saved visits and variety migrate safely without replaying an interrupted scene',()=>{
 const malformed=[null,[],{kind:'omega',version:1,x:50,y:99999,auto:false,resting:true,task:{action:'rest'}},{kind:'omega',x:NaN,y:Infinity,time:Infinity,rng:-Infinity,ai:{present:'true',x:'bad',y:-1e9},sceneVisits:{missing:Infinity},motionVisits:{unknown:999999}}, {kind:'one',ai:{present:true}}];
 for(const saved of malformed){const w=World.create('omega',saved);finite(w);assert.equal(w.state.story,null);assert.equal(w.state.auto,true);assert.equal(w.state.resting,false);assert.equal(w.state.ai.present,false);assert.doesNotThrow(()=>JSON.stringify(w.snapshot()));}
 const w=make();w.command('attack');advance(w,6);const saved=w.snapshot(),restored=World.create('omega',saved);
 assert.equal(restored.state.ai.present,true);assert.equal(restored.state.story,null);assert.equal(restored.state.sprite.paired,false);assert.ok(restored.state.coverage.seen>=1);
 assert.deepEqual(JSON.parse(JSON.stringify(restored.snapshot().sceneVisits)),JSON.parse(JSON.stringify(saved.sceneVisits)));
 assert.equal(restored.snapshot().task,undefined);assert.equal(restored.snapshot().sprite,undefined);
 const time=restored.state.time;restored.tick(86400,null,{now:Date.now()+86400000});assert.ok(restored.state.time-time<=.100001,'there is no offline action backlog');
});
test('Omega taps are finite, Ai disappears from hit testing, and ward APIs remain unchanged',()=>{
 const w=make();assert.equal(w.hit(NaN,100),null);assert.equal(w.hit(-1,100),null);assert.equal(w.hit(800,500),null);
 assert.equal(w.hit(w.state.x,w.state.y-100).action,'random');w.summonAi();assert.equal(w.hit(w.state.ai.x,w.state.ai.y-90).action,'together');assert.notEqual(w.hit(w.state.ai.x,w.state.ai.y-150)?.id,'ai','the half-height visitor has no invisible tall hitbox');w.summonAi(false);assert.notEqual(w.hit(w.state.ai.x,w.state.ai.y-90)?.id,'ai');
 w.state.x=610;w.state.y=402;assert.equal(w.tap(270,350).action,'eat','the empty feeding place cannot summon Ai');w.command(w.tap(270,350).action);assert.equal(w.state.ai.present,false);
 assert.equal(w.hit(100,60).action,'echo');assert.equal(w.hit(700,150).action,'climb');
 const ward=World.create('one');assert.equal(ward.state.kind,'one');assert.equal(typeof ward.setRoutine,'function');assert.equal(ward.summonAi,undefined);
 assert.equal(ward.setRoutine('night').accepted,true);assert.equal(ward.state.routine.id,'night');assert.equal(ward.command('hug').accepted,true);assert.ok(ward.state.eddie);assert.equal(ward.state.ai,undefined);
});
test('Omega uses late actual frame metadata and leaves the four new solo actions at four frames',()=>{
 const manifest={},custom=setup({CityOmegaSpriteFrames:manifest});
 assert.equal(custom.omegaFrameCount('feed_offer'),8);assert.equal(custom.omegaFrameCount('sit_near'),4);
 manifest.feed_offer={frames:Array.from({length:6},()=>({}))};assert.equal(custom.omegaFrameCount('feed_offer'),6);
 const w=custom.create('omega');w.setAuto(false);w.tick(0,null,{motion:false});w.command('feed_offer');
 assert.equal(w.state.sprite.type,'feed_offer');assert.equal(w.state.sprite.frameCount,6);assert.equal(w.state.sprite.frame,3);
 for(const type of ['roll_recover','pipe_inspect','drag_crate','tail_catch']){
  w.command(type);assert.equal(w.state.ai.present,true,'a previously summoned visit persists through solo play');assert.equal(w.state.sprite.paired,false);
  assert.equal(w.state.sprite.type,type);assert.equal(w.state.sprite.frameCount,4);assert.equal(w.state.sprite.frame,2);assert.equal(w.state.gaze,undefined);
 }
});
test('Ai gazes at elevated food and sensed partners while Omega remains eyeless',()=>{
 const w=make();w.setAuto(false);assert.equal(w.state.gaze,undefined);assert.equal(w.state.ai.gaze.blink,false);
 w.command('float_food_level');let turns=0;while(w.state.sprite.type!=='ai_float_food'&&turns++<300)w.tick(.1);
 assert.equal(w.state.ai.gaze.target,'floating');assert.equal(w.state.ai.gaze.direction,'up');assert.equal(w.state.gaze,undefined);assert.equal(w.state.attention.target,'ai');
 w.tick(0,null,{motion:false});w.command('redirect_after_dodge');assert.equal(w.state.ai.gaze.target,'partner');assert.equal(w.state.ai.gaze.blink,false);assert.equal(w.state.gaze,undefined);
 const still=JSON.stringify(w.state);for(let i=0;i<50;i++)w.tick(.1,null,{motion:false});assert.equal(JSON.stringify(w.state),still);
 w.command('dismiss');assert.equal(w.state.ai.present,false);assert.equal(w.state.ai.gaze.target,'rest');assert.equal(w.state.ai.gaze.blink,false);assert.equal(w.state.gaze,undefined);
});
