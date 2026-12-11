'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function setup(){
 const sandbox={window:{},Date,Math,console};vm.createContext(sandbox);
 for(const name of ['companion-world-core.js','companion-ward-stories.js','companion-ward-world.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),sandbox,{filename:name});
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
 assert.ok(World.wardStories.length>=72,'expanded catalogue is loaded');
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
 assert.equal(w.hit(-1,30),null);assert.equal(w.hit(NaN,30),null);
});
