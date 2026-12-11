'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function setup(overrides={}){
 const sandbox={window:{...overrides},Date,Math,console};vm.createContext(sandbox);
 for(const name of ['companion-world-core.js','companion-human-behavior.js','companion-ward-stories.js','companion-ward-scenes-extra.js','companion-ward-daily-scenes.js','companion-ward-world.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),sandbox,{filename:name});
 return sandbox.window.CityCompanionWorld;
}
const World=setup(),morning=Date.parse('2026-12-11T01:00:00Z'),night=Date.parse('2026-12-11T15:10:00Z');
function world(now=morning,saved={}){const w=World.create('one',{kind:'one',rng:12235,...saved});w.tick(0,null,{now});w.drain();return w;}
function tick(w,seconds,now=morning){for(let i=0;i<Math.ceil(seconds*10);i++)w.tick(.1,null,{now});}
function finiteActors(w){
 for(const a of [w.state,w.state.eddie])for(const key of ['x','y','tx','ty','poseTime','frame','velocityX','velocityY','lift'])assert.ok(Number.isFinite(a[key]),key+' remains finite');
 for(const a of [w.state,w.state.eddie]){assert.ok(a.x>=90&&a.x<=710);assert.ok(a.y>=330&&a.y<=425);}
}
test('Seoul routines cover all hours and roll over dates independently of the machine zone',()=>{
 const cases=[[0,'night'],[4,'night'],[5,'dawn'],[6,'dawn'],[7,'morning'],[8,'morning'],[9,'rounds'],[11,'rounds'],[12,'lunch'],[13,'lunch'],[14,'afternoon'],[16,'afternoon'],[17,'evening'],[19,'evening'],[20,'bedtime'],[22,'bedtime'],[23,'night']];
 for(const [h,id] of cases){const r=World.routineAt(Date.UTC(2026,11,11,h-9,0));assert.equal(r.id,id);assert.equal(r.hour,h);assert.equal(r.dateKey,'2026-12-11');}
 const midnight=World.routineAt(Date.parse('2026-12-11T15:00:00Z'));assert.equal(midnight.hour,0);assert.equal(midnight.dateKey,'2026-12-12');
});
test('every authored story reaches its last beat and finishes with finite, bounded actors',()=>{
 assert.ok(World.wardStories.length>=336,'expanded choreography catalogue is loaded');
 for(const story of World.wardStories){
  const w=world();w.setAuto(false);assert.equal(w.command(story.id).accepted,true,story.id);
  let turns=0,seen=new Set();
  while(w.state.story&&turns++<2000){
   const before=[w.state.x,w.state.y,w.state.eddie.x,w.state.eddie.y];w.tick(.1,null,{now:morning});finiteActors(w);
   if(w.state.story?.phase==='perform')seen.add(w.state.story.step);
   const after=[w.state.x,w.state.y,w.state.eddie.x,w.state.eddie.y];
   assert.ok(Math.hypot(after[0]-before[0],after[1]-before[1])<=12.5,story.id+' Ai does not teleport');
   assert.ok(Math.hypot(after[2]-before[2],after[3]-before[3])<=13,story.id+' Edwin does not teleport');
  }
  assert.equal(w.state.story,null,story.id+' finishes');assert.equal(seen.size,story.steps.length,story.id+' performs every step');
  assert.ok(w.drain().some(e=>e.type==='storyComplete'&&e.id===story.id));
 }
});
test('autoplay changes stories and uses the current routine without clicking',()=>{
 const w=world(),seen=[];
 for(let i=0;i<18000;i++){w.tick(.1,null,{now:morning});for(const e of w.drain())if(e.type==='storyStart')seen.push(e.id);}
 assert.ok(seen.length>30);assert.ok(new Set(seen).size>=12);
 for(let i=1;i<seen.length;i++)assert.notEqual(seen[i],seen[i-1]);
 for(const id of seen){const s=World.wardStories.find(s=>s.id===id);assert.ok(!s.routines?.length||s.routines.includes('rounds')||s.routines.includes('*'),id+' fits the time');}
});
test('night autoplay uses expressly nocturnal scenes and resumes the present routine',()=>{
 const w=world(night),seen=[];
 for(let i=0;i<6000;i++){w.tick(.1,null,{now:night});for(const e of w.drain())if(e.type==='storyStart')seen.push(e.id);}
 assert.ok(seen.length>10);
 for(const id of seen)assert.ok(World.wardStories.find(s=>s.id===id).routines.includes('night'));
 const time=w.state.time;w.tick(0,null,{now:morning+86400000});assert.equal(w.state.routine.id,'rounds');assert.equal(w.state.time,time,'no overnight simulation catch-up');
 tick(w,30,morning+86400000);assert.equal(w.state.routine.id,'rounds');finiteActors(w);
});
test('morning curtain scenes open the room and evening scenes close it',()=>{
 for(const [id,closed,now] of [['curtain_pair',false,morning],['remote_curtain',false,morning],['ai_curtain',false,morning],['eddie_close_curtain',true,night]]){
  const w=world(now);w.setAuto(false);w.state.curtainClosed=!closed;w.command(id);
  let steps=0;while(w.state.story&&steps++<600)w.tick(.1,null,{now});
  assert.equal(w.state.story,null,id+' finishes');assert.equal(w.state.curtainClosed,closed,id+' sets the intended lighting');
 }
});
test('a manual command replaces a running story and repeated character taps vary',()=>{
 const w=world();w.setAuto(false);const [a,b]=World.wardStories;
 w.command(a.id);tick(w,.8);w.command(b.id);assert.equal(w.state.story.id,b.id);assert.equal(w.state.story.step,0);
 const choices=[];for(let i=0;i<12;i++)choices.push(w.command('eddie').action);
 assert.ok(new Set(choices).size>2);assert.equal(w.state.queue.length,0);assert.equal(w.state.story.explicit,true);
 assert.equal(w.command('missing-action').accepted,false);assert.equal(w.moveTo(NaN,400),false);
 assert.equal(w.moveTo(600,400),true);tick(w,20);assert.ok(Math.abs(w.state.x-600)<1);finiteActors(w);
});
test('pausing freezes an existing scene and a deliberate paused click produces one still result',()=>{
 const w=world();w.setAuto(false);w.command(World.wardStories[0].id);tick(w,1);
 w.tick(0,null,{motion:false,now:morning});const before=JSON.stringify(w.state);
 for(let i=0;i<100;i++)w.tick(.1,null,{motion:false,now:morning});assert.equal(JSON.stringify(w.state),before);
 const result=w.command('eddie');assert.equal(result.accepted,true);assert.equal(w.state.story.phase,'perform');assert.equal(w.state.moving,false);assert.equal(w.state.eddie.moving,false);
 const still=JSON.stringify(w.state);for(let i=0;i<100;i++)w.tick(.1,null,{motion:false,now:morning});assert.equal(JSON.stringify(w.state),still);
});
test('automatic activity can stop cleanly while explicit interactions remain usable',()=>{
 const w=world();tick(w,3);assert.ok(w.state.story);assert.equal(w.state.story.explicit,false);
 w.setAuto(false);assert.equal(w.state.story,null);tick(w,30);assert.equal(w.state.story,null);
 w.command('eddie');assert.ok(w.state.story);w.setAuto(false);assert.ok(w.state.story,'manual story remains');
});
test('legacy and malformed saves are bounded and do not replay incomplete scenes',()=>{
 for(const saved of [null,[],{kind:'one',version:1,x:130,y:345,task:{action:'rest'},resting:true,auto:false},
  {kind:'one',x:'bad',y:Infinity,rng:NaN,time:-999,eddie:{x:-Infinity,y:999999},recentStories:['missing'],lastPlayed:{bad:Infinity},story:{id:'missing'}}]){
  const w=World.create('one',saved);assert.equal(w.state.story,null);finiteActors(w);
  w.tick(0,{resting:true,energy:0},{now:morning});assert.equal(w.state.resting,false,'old hunger/sleep state never traps the new room');
  assert.doesNotThrow(()=>JSON.stringify(w.snapshot()));
 }
 const w=world();w.command('eddie');tick(w,2);const restored=World.create('one',w.snapshot());assert.equal(restored.state.story,null);assert.ok(restored.snapshot().recentStories.length);finiteActors(restored);
 const formerlyPaused=world(morning,{kind:'one',version:1,auto:false});assert.equal(formerlyPaused.state.auto,true);tick(formerlyPaused,3);assert.ok(formerlyPaused.state.story,'legacy auto=false cannot suppress the new autonomous room');
});
test('Omega still uses the original world and hotspot actions remain reachable',()=>{
 const omega=World.create('omega');assert.equal(omega.state.kind,'omega');assert.equal(omega.command('feed',{resting:false}).accepted,true);assert.equal(omega.state.story,undefined);
 const w=world();w.state.x=100;w.state.eddie.x=200;
 assert.equal(w.hit(432,62).action,'clock');assert.equal(w.hit(658,198).action,'plant');assert.equal(w.hit(716,208).action,'radio');
 assert.equal(w.hit(721,364).action,'blooddraw','the medical trolley has its own reachable floor target');
 assert.equal(w.hit(-1,30),null);assert.equal(w.hit(NaN,30),null);
});
test('hug beats expose stable contact phases with a gradual envelope and continuous contact age',()=>{
 const w=world();w.setAuto(false);w.command('aff_front_hug');let samples=[],frames=0;
 while(w.state.story&&frames++<1000){w.tick(.1,null,{now:morning});const c=w.state.contact;if(c)samples.push({...c,step:w.state.story?.step});}
 for(const phase of ['reach','touch','squeeze','release'])assert.ok(samples.some(c=>c.phase===phase),phase+' appears');
 assert.ok(samples.some(c=>c.envelope>0&&c.envelope<.9),'arms actually transition');
 assert.ok(samples.some(c=>c.envelope>.99),'contact reaches a firm hold');
 for(let i=1;i<samples.length;i++)assert.ok(samples[i].age>=samples[i-1].age,'contact age never restarts between beats');
 for(const c of samples){assert.ok(Number.isFinite(c.progress)&&c.progress>=0&&c.progress<=1);assert.ok(c.envelope>=0&&c.envelope<=1);}
 const release=samples.filter(c=>c.phase==='release'&&!c.transient);assert.ok(release.at(-1).envelope<release[0].envelope);
});
test('the blood draw command reaches all seven clinical beats with a stable seated patient',()=>{
 const w=world();w.setAuto(false);assert.equal(w.command('blooddraw').accepted,true);
 const definition=World.wardStories.find(s=>s.id===w.state.story.id);assert.ok(definition.steps.length>=7);assert.ok(definition.steps.some(b=>b.contact?.type==='blood_draw'));
 let phaseOrder=[],frames=0,station=null;
 while(w.state.story&&frames++<1600){
  w.tick(.1,null,{now:morning});const c=w.state.contact;
  if(w.state.story?.phase==='perform'&&c?.type==='blood_draw'){
   if(phaseOrder.at(-1)!==c.phase)phaseOrder.push(c.phase);
   if(['insert','draw','withdraw','press','wrap'].includes(c.phase)){
    if(!station)station={x:w.state.x,y:w.state.y};assert.equal(w.state.x,station.x);assert.equal(w.state.y,station.y);assert.equal(w.state.pose,'sit');assert.equal(w.state.moving,false);
   }
  }
 }
 assert.equal(w.state.story,null);for(const phase of ['prepare','clean','insert','draw','withdraw','press','wrap'])assert.ok(phaseOrder.includes(phase),phase+' performed');
});
test('local hug and hand triggers choose matching contact families and paused poses show physical contact',()=>{
 const w=world();w.setAuto(false);
 for(const trigger of ['hug','hand','medical','blood_draw']){
  assert.equal(w.command(trigger).accepted,true);const s=World.wardStories.find(s=>s.id===w.state.story.id),types=s.steps.map(b=>b.contact?.type);
  if(trigger==='hug')assert.ok(types.some(t=>['hug','side_hug','back_hug'].includes(t)));
  if(trigger==='hand')assert.ok(types.some(t=>['hand_hold','pinky','hand_warm','thumb_rub','palm_trace','two_hand_hold'].includes(t)));
  if(trigger==='blood_draw')assert.ok(types.includes('blood_draw'));
 }
 w.tick(0,null,{now:morning,motion:false});w.command('hug');assert.ok(w.state.contact);assert.equal(w.state.contact.envelope,1);
 const snapshot=JSON.stringify(w.state);for(let i=0;i<20;i++)w.tick(.1,null,{now:morning,motion:false});assert.equal(JSON.stringify(w.state),snapshot);
});
test('the handhold target never substitutes clinical wrist handling and hug target always embraces',()=>{
 const w=world();w.setAuto(false);
 for(let i=0;i<40;i++){
  w.command('hand');let scene=World.wardStories.find(s=>s.id===w.state.story.id),types=scene.steps.map(b=>b.contact?.type);
  assert.ok(!/^clinical/.test(scene.family));assert.ok(!types.some(t=>['blood_draw','bandage','forehead_check','stethoscope'].includes(t)));
  assert.ok(types.some(t=>['hand_hold','pinky','hand_warm','thumb_rub','palm_trace','two_hand_hold'].includes(t)));
  w.command('hug');scene=World.wardStories.find(s=>s.id===w.state.story.id);assert.ok(scene.steps.some(b=>['hug','side_hug','back_hug'].includes(b.contact?.type)));
 }
});
test('new primary physical interactions surface early and coverage survives reloads',()=>{
 const w=world(),types=new Set(),first=[];
 for(let i=0;i<2400;i++){w.tick(.1,null,{now:morning});if(w.state.contact&&!w.state.contact.transient)types.add(w.state.contact.type);for(const e of w.drain())if(e.type==='storyStart')first.push(e.id);}
 for(const type of ['hug','hand_hold','blood_draw'])assert.ok(types.has(type),type+' is not buried in the catalogue');
 assert.ok(new Set(first).size>=5);assert.ok(w.state.coverage.contactTypes>=3);
 const saved=w.snapshot(),restored=World.create('one',saved);assert.deepEqual(JSON.parse(JSON.stringify(restored.snapshot().contactVisits)),JSON.parse(JSON.stringify(saved.contactVisits)));
 assert.equal(restored.state.story,null);assert.equal(restored.state.contact,null);assert.equal(restored.state.coverage.seen,w.state.coverage.seen);
 assert.equal(World.wardMotionStats.stories,World.wardStories.length);assert.ok(World.wardMotionStats.phases>World.wardStories.length*3);assert.equal(World.wardMotionStats.recentStories,24);
});
test('each schedule selection jumps to its start time and begins a matching scene immediately',()=>{
 const w=world();w.command('blooddraw');tick(w,.8);const simulationTime=w.state.time;
 for(const routine of World.wardRoutines){
  const result=w.setRoutine(routine.id,{now:morning});assert.equal(result.accepted,true);assert.equal(w.state.clockMode,'routine');assert.equal(w.state.routine.id,routine.id);
  assert.equal(w.state.routine.hour,Math.floor(routine.from)%24);assert.equal(w.state.routine.minute,Math.round(routine.from%1*60));assert.equal(w.state.timeOverride.routineId,routine.id);
  assert.equal(w.state.liveRoutine.id,'rounds');assert.equal(w.state.time,simulationTime,'selection never backfills the simulation clock');
  assert.ok(w.state.story,'scene starts in the same call');assert.equal(w.state.story.explicit,false);assert.equal(w.state.story.step,0);assert.equal(w.state.followup,null);
  const scene=World.wardStories.find(s=>s.id===w.state.story.id);assert.ok(scene.routines.includes(routine.id));
  if(routine.id==='night')assert.ok(scene.routines.includes('night'));
  assert.equal(w.state.curtainClosed,['bedtime','night'].includes(routine.id));finiteActors(w);
 }
});
test('schedule time remains fixed across clock changes until the live-time control is used',()=>{
 const w=world();w.setRoutine('night',{now:morning});tick(w,45,morning+3600000*9);
 assert.equal(w.state.routine.id,'night');assert.equal(w.state.routine.hour,23);assert.equal(w.state.routine.minute,0);assert.equal(w.state.liveRoutine.hour,19);
 w.tick(0,null,{now:morning+86400000});assert.equal(w.state.routine.dateKey,'2026-12-12');assert.equal(w.state.routine.hour,23,'selected time survives the new day');
 const returnToLive=w.setClockMode('live',{now:morning});assert.equal(returnToLive.accepted,true);assert.equal(w.state.clockMode,'live');assert.equal(w.state.timeOverride,null);assert.equal(w.state.routine.id,'rounds');assert.equal(w.state.routine.hour,10);
 assert.ok(w.state.story);assert.ok(World.wardStories.find(s=>s.id===w.state.story.id).routines.includes('rounds'));assert.equal(w.state.curtainClosed,false);
 w.setRoutine('lunch',{now:morning});w.setRoutine(null,{now:night});assert.equal(w.state.clockMode,'live');assert.equal(w.state.routine.id,'night');assert.equal(w.state.routine.hour,0);
});
test('schedule selection while paused shows one appropriate still and keeps the pause',()=>{
 const w=world();w.tick(0,null,{motion:false,now:morning});const simulationTime=w.state.time;
 w.setRoutine('bedtime',{now:morning});assert.equal(w.state.clockMode,'routine');assert.ok(w.state.story);assert.equal(w.state.story.phase,'perform');assert.equal(w.state.moving,false);assert.equal(w.state.eddie.moving,false);
 const still=JSON.stringify(w.state);for(let i=0;i<50;i++)w.tick(.1,null,{motion:false,now:morning});assert.equal(JSON.stringify(w.state),still);assert.equal(w.state.time,simulationTime);
 w.setClockMode('live',{now:morning});assert.equal(w.state.routine.id,'rounds');assert.equal(w.state.story.phase,'perform');assert.equal(w.state.moving,false);
});
test('clock overrides persist safely and old or malformed saves retain the live clock',()=>{
 const w=world();w.setRoutine('afternoon',{now:morning});const saved=w.snapshot(),restored=World.create('one',saved);
 restored.tick(0,null,{now:night});assert.equal(restored.state.clockMode,'routine');assert.equal(restored.state.routine.id,'afternoon');assert.equal(restored.state.routine.hour,14);assert.equal(restored.state.liveRoutine.id,'night');
 assert.equal(restored.state.story,null,'no half-finished scene is replayed');assert.ok(restored.snapshot().recentStories.length,'time jumps preserve variety history');
 for(const source of [{kind:'one',version:5},{kind:'one',clockMode:'routine',timeOverride:{routineId:'missing',hour:99}},{kind:'one',clockMode:'danger',timeOverride:{routineId:'night'}},{kind:'one',clockMode:'routine',timeOverride:null}]){
  const live=World.create('one',source);live.tick(0,null,{now:morning});assert.equal(live.state.clockMode,'live');assert.equal(live.state.timeOverride,null);assert.equal(live.state.routine.id,'rounds');
 }
 const before=JSON.stringify(w.state);assert.equal(w.setRoutine('missing',{now:morning}).accepted,false);assert.equal(w.setClockMode('invalid',{now:morning}).accepted,false);assert.equal(JSON.stringify(w.state),before);
 const omega=World.create('omega');assert.equal(omega.setRoutine,undefined);assert.equal(omega.command('feed',{resting:false}).accepted,true);
});
test('daily expansion adds 24 real actor clips and eight illustrated shared actions',()=>{
 assert.equal(World.wardStories.length,464);assert.equal(World.wardMotionStats.phases,1769);assert.equal(World.wardActorMotionTypes.length,24);
 assert.equal(World.wardMotionStats.contactTypes.length,40);assert.equal(World.wardMotionStats.legacyIllustratedBeats,462);assert.equal(World.wardMotionStats.illustratedActorBeats,814);assert.equal(World.wardMotionStats.legacyPairUpgrades,24);
 const daily=World.wardStories.filter(s=>s.id.startsWith('daily_'));assert.equal(daily.length,128);
 const physical=new Set(daily.map(s=>JSON.stringify(s.steps.map(b=>({ai:b.ai,eddie:b.eddie,contact:b.contact})))));assert.equal(physical.size,128,'new scenes differ in actual body actions or travel');
 for(const type of World.wardActorMotionTypes){
  const w=world();w.setAuto(false);w.command('daily_'+type+'_1');const frames=new Set();let turns=0;
  while(w.state.story&&turns++<1000){w.tick(.1,null,{now:morning});for(const actor of [w.state,w.state.eddie])if(actor.motion?.type===type){frames.add(actor.motion.frame);assert.ok(actor.motion.progress>=0&&actor.motion.progress<=1);}}
  assert.equal(frames.size,World.wardActorFrameCount(type),type+' plays every individually drawn frame');assert.ok(w.snapshot().motionVisits[type]>=1);
 }
 for(const id of ['pulse_check','stethoscope_check','high_five','hair_tidy','blanket_cover','cake_share','read_together']){
  const scene=World.wardStories.find(s=>s.id===id);assert.equal(scene.steps.length,5);assert.equal(scene.steps.slice(0,4).map(b=>b.contact.phase).join(','),'reach,touch,hold,release');assert.equal(scene.steps[4].contact,undefined,'the original cleanup remains a separate action');
 }
});
test('human gaze follows books, hands, elevated objects, partners and travel without looking through props',()=>{
 const w=world();w.setAuto(false);
 for(const [id,who,clip,target,direction] of [
  ['daily_ai_book_turn_1','ai','ai_book_turn','book','down'],['daily_ed_chart_write_1','eddie','ed_chart_write','hands','down'],
  ['daily_ai_float_object_1','ai','ai_float_object','floating','up'],
  ['daily_ai_draw_sketch_1','ai','ai_draw_sketch','paper','down'],['daily_ai_roll_ball_1','ai','ai_roll_ball','ball','down'],
  ['daily_ed_check_watch_1','eddie','ed_check_watch','hands','down'],['daily_ed_pick_up_pen_1','eddie','ed_pick_up_pen','pen','down'],
  ['daily_ed_adjust_lamp_1','eddie','ed_adjust_lamp','lamp','right']]){
  w.command(id);let turns=0;while((who==='ai'?w.state:w.state.eddie).motion?.type!==clip&&turns++<500)w.tick(.1,null,{now:morning});
  const actor=who==='ai'?w.state:w.state.eddie;assert.equal(actor.gaze.target,target);assert.equal(actor.gaze.direction,direction);assert.ok(Number.isFinite(actor.gaze.x)&&Number.isFinite(actor.gaze.y));
 }
 w.moveTo(110,400);assert.equal(w.state.gaze.target,'travel');assert.equal(w.state.gaze.direction,'left');
 const idle=world();idle.setAuto(false);assert.equal(idle.state.gaze.target,'partner');assert.equal(idle.state.gaze.direction,'right');assert.equal(idle.state.eddie.gaze.direction,'left');
 idle.command('window_watch');let windows=0;while(idle.state.story?.phase!=='perform'&&windows++<300)idle.tick(.1,null,{now:morning});assert.equal(idle.state.gaze.target,'window');
 const asleep=world(night);asleep.setAuto(false);asleep.tick(0,null,{motion:false,now:night});asleep.command('daily_ed_seated_rest_2');assert.equal(asleep.state.gaze.target,'rest');assert.equal(asleep.state.gaze.direction,'closed');
});
test('calm blinks use independent clocks and cannot advance while paused or alter scene randomness',()=>{
 const w=world();w.setAuto(false);const rng=w.state.rng,starts={ai:[],eddie:[]},was={ai:false,eddie:false};
 for(let i=0;i<1750;i++){
  w.tick(.04,null,{now:morning});for(const [who,a] of [['ai',w.state],['eddie',w.state.eddie]]){if(a.gaze.blink&&!was[who])starts[who].push(w.state.time);was[who]=a.gaze.blink;}
 }
 assert.equal(w.state.rng,rng,'blinks do not consume the scene RNG');
 for(const times of Object.values(starts)){assert.ok(times.length>=8&&times.length<=16);for(let i=1;i<times.length;i++)assert.ok(times[i]-times[i-1]>=4.2&&times[i]-times[i-1]<=7.7);}
 assert.notEqual(starts.ai[0],starts.eddie[0],'the two humans do not blink in lockstep');
 w.tick(0,null,{motion:false,now:morning});w.command('daily_ai_book_turn_1');assert.equal(w.state.motion.frame,4);assert.equal(w.state.motion.frameCount,8);assert.equal(w.state.gaze.blink,false);
 const paused=JSON.stringify(w.state);for(let i=0;i<100;i++)w.tick(.1,null,{motion:false,now:morning});assert.equal(JSON.stringify(w.state),paused);
});
test('human timing reads late manifest counts, preserves duration, and visits every loop frame',()=>{
 const manifest={},custom=setup({CityActorSpriteFrames:manifest});
 assert.equal(custom.wardActorFrameCount('ai_book_turn'),8,'declared count works before the manifest arrives');
 manifest.one={clips:{ai_book_turn:{frames:Array.from({length:6},()=>({}))}}};
 assert.equal(custom.wardActorFrameCount('ai_book_turn'),6,'actual drawn metadata takes precedence at runtime');
 const w=custom.create('one',{kind:'one',rng:12});w.tick(0,null,{now:morning,motion:false});w.command('daily_ai_book_turn_2');
 assert.equal(w.state.motion.type,'ai_book_turn');assert.equal(w.state.motion.frameCount,6);assert.equal(w.state.motion.frame,3);assert.equal(w.state.motion.duration,4);
 const c={window:{CityWardStories:{actorMotionFrameCounts:{ai_book_turn:8,ai_roll_ball:4}}}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'assets/companion-human-behavior.js'),'utf8'),c);
 const human=c.window.CityHumanBehavior;
 for(const [type,count] of [['ai_book_turn',8],['ai_roll_ball',4]])for(const loop of [true,false]){
  const actor={},seen=new Set();human.setMotion(actor,{type,loop,loopDuration:1},2.4);seen.add(actor.motion.frame);
  for(let i=0;i<48;i++){human.motion(actor,.05);seen.add(actor.motion.frame);assert.ok(actor.motion.frame<count);}
  assert.equal(seen.size,count);assert.equal(actor.motion.duration,2.4);assert.ok(actor.motion.elapsed<=2.4);
  human.motion(actor,0,true);assert.equal(actor.motion.frame,Math.floor(count*.55));
 }
});
test('new paired actions use the authored contact phases and appropriate gaze',()=>{
 for(const type of ['forehead_rest','back_to_back','help_up','cup_clink']){
  const w=world();w.setAuto(false);w.command('daily_pair_'+type+'_1');const phases=new Set();let turns=0;
  while(w.state.story&&turns++<1200){w.tick(.1,null,{now:morning});if(w.state.story?.phase!=='perform'||w.state.contact?.type!==type)continue;
   phases.add(w.state.contact.phase);
   if(type==='cup_clink')assert.equal(w.state.gaze.target,'cup');
   if(type==='help_up'&&w.state.contact.phase==='hold')assert.equal(w.state.pose,'idle','Ai has risen by the held frame');
   if(['forehead_rest','back_to_back'].includes(type)&&w.state.contact.phase==='hold'){assert.equal(w.state.gaze.direction,'closed');assert.equal(w.state.eddie.gaze.direction,'closed');}
  }
  assert.deepEqual([...phases],['reach','touch','hold','release']);assert.equal(w.state.story,null);
 }
});
