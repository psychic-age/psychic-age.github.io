'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function runtime(){
 const sandbox={window:{},Date,Math,console};vm.createContext(sandbox);
 for(const name of ['companion-world-core.js','companion-human-behavior.js','companion-ward-stories.js','companion-ward-scenes-extra.js','companion-ward-daily-scenes.js','companion-ward-original-scenes.js','companion-ward-world.js']){
  vm.runInContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),sandbox,{filename:name});
 }
 return {World:sandbox.window.CityCompanionWorld,Data:sandbox.window.CityWardStories};
}
const {World,Data}=runtime(),morning=Date.parse('2026-12-12T01:00:00Z');
const sourceIds=new Set(Data.stories.map(s=>s.id));
const types=new Set([...Data.actorMotionTypes.ai,...Data.actorMotionTypes.eddie]);
const typeOf=actor=>typeof actor?.motion==='string'?actor.motion:actor?.motion?.type;
function make(now=morning){const w=World.create('one',{kind:'one',rng:12235});w.tick(0,null,{now});w.drain();return w;}
function validActors(w){
 assert.equal(w.state.contact,null,'source scenes never ask the renderer for absent pair art');
 for(const actor of [w.state,w.state.eddie]){
  for(const key of ['x','y','tx','ty','frame','poseTime'])assert.ok(Number.isFinite(actor[key]),key+' stays finite');
  assert.ok(actor.x>=90&&actor.x<=710&&actor.y>=330&&actor.y<=425);
  if(actor.motion)assert.ok(types.has(actor.motion.type));
 }
}
test('the supplied individual drawings have 96 supported scenes, 24 visible action types and no contact scenes',()=>{
 assert.equal(Data.originalSourceRevision,1);assert.equal(Data.stories.length,96);assert.equal(types.size,24);
 assert.equal(Data.originalSourceStats.contactScenes,0);
 const used=new Set();
 for(const scene of Data.stories){
  assert.ok(scene.steps.length>0);
  for(const step of scene.steps){
   assert.equal(step.contact,undefined);
   for(const actor of [step.ai,step.eddie]){
    const type=typeOf(actor);
    if(type){assert.ok(types.has(type),type);used.add(type);}
    else assert.ok(['idle','blink','walk','sit','sleep'].includes(actor.pose));
   }
  }
 }
 assert.deepEqual([...used].sort(),[...types].sort(),'every supplied daily action is reachable');
 assert.equal(World.wardMotionStats.contactTypes.length,0);
});
test('all original-source scenes perform every beat and finish without a fallback contact',()=>{
 for(const scene of Data.stories){
  const w=make();w.setAuto(false);assert.equal(w.command(scene.id).accepted,true,scene.id);
  const performed=new Set();let turns=0;
  while(w.state.story&&turns++<2000){
   w.tick(.1,null,{now:morning});validActors(w);
   if(w.state.story?.phase==='perform')performed.add(w.state.story.step);
  }
  assert.equal(w.state.story,null,scene.id+' completes');
  assert.equal(performed.size,scene.steps.length,scene.id+' performs every authored beat');
  assert.ok(w.drain().some(event=>event.type==='storyComplete'&&event.id===scene.id));
 }
});
test('every Seoul routine autoplays supported scenes for that time without a click',()=>{
 for(const routine of Data.routines){
  const now=Date.UTC(2026,11,12,routine.from-9,15),w=make(now),started=[];
  assert.equal(w.state.routine.id,routine.id);
  for(let i=0;i<1600;i++){
   w.tick(.1,null,{now});validActors(w);
   for(const event of w.drain())if(event.type==='storyStart')started.push(event.id);
  }
  assert.ok(started.length>=2,routine.id+' continues automatically');
  for(const id of started){
   assert.ok(sourceIds.has(id));assert.ok(Data.stories.find(s=>s.id===id).routines.includes(routine.id),id+' matches '+routine.id);
  }
 }
});
test('every retained character and object action works in each routine, while unavailable contact commands are rejected',()=>{
 const actions=['ai','eddie','bed','window','books','tea','clock','plant','desk','next','talk'];
 for(const routine of Data.routines){
  const now=Date.UTC(2026,11,12,routine.from-9,15),w=make(now);w.setAuto(false);
  for(const action of actions){
   const result=w.command(action);assert.equal(result.accepted,true,routine.id+'/'+action);assert.ok(sourceIds.has(result.action));
   const chosen=Data.stories.find(s=>s.id===result.action);
   if(action!=='next')assert.ok(chosen.trigger.includes(action==='talk'?'ai':action),action+' selects a matching scene');
  }
  for(const action of ['hug','hand','medical','blooddraw'])assert.equal(w.command(action).accepted,false,action+' requires unprovided paired drawings');
 }
});
test('pausing and deliberately choosing another supported action keeps an authored still frame',()=>{
 const w=make();w.setAuto(false);assert.equal(w.command(Data.stories[0].id).accepted,true);
 for(let i=0;i<60;i++)w.tick(.1,null,{now:morning});
 w.tick(0,null,{now:morning,motion:false});const before=JSON.stringify(w.state);
 for(let i=0;i<20;i++)w.tick(.1,null,{now:morning,motion:false});assert.equal(JSON.stringify(w.state),before);
 assert.equal(w.command('eddie').accepted,true);assert.equal(w.state.story.phase,'perform');validActors(w);
 const still=JSON.stringify(w.state);for(let i=0;i<20;i++)w.tick(.1,null,{now:morning,motion:false});assert.equal(JSON.stringify(w.state),still);
});
