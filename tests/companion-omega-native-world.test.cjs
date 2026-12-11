'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function runtime({assets=true}={}){
 const sandbox={window:{},Math,Date,console};vm.createContext(sandbox);
 const run=file=>vm.runInContext(fs.readFileSync(path.join(root,'assets',file),'utf8'),sandbox,{filename:file});
 for(const file of ['companion-world-core.js','companion-human-behavior.js','companion-omega-scenes.js'])run(file);
 const original=JSON.parse(JSON.stringify(sandbox.window.CityOmegaScenes));
 run('companion-omega-native-scenes.js');run('companion-omega-world.js');
 const Data=sandbox.window.CityOmegaScenes,World=sandbox.window.CityCompanionWorld;
 function install(){
  sandbox.window.CityOmegaNativePairFrames={sourceRevision:'native-test',types:Object.fromEntries(Data.pairTypes.map(type=>[type,{entryFrame:0,exitFrame:7,frames:Array.from({length:8},()=>({}))}]))};
  const supports=type=>Data.soloTypes.includes(type)||!!sandbox.window.CityOmegaNativePairFrames.types[type];
  const layout=(type,{x=400,y=402,frame=0}={})=>{
   if(!sandbox.window.CityOmegaNativePairFrames.types[type])return null;
   x=Math.max(230,Math.min(570,x));y=Math.max(338,Math.min(425,y));
   const reverse=type==='chase_reverse',sign=reverse?-1:1,delta=frame===7?6:frame===0?0:3;
   return {native:true,type,frame,scale:1,flip:1,aiSide:reverse?'right':'left',omegaSide:reverse?'left':'right',
    anchor:{x,y},pairAnchor:{x,y},omega:{x:x+sign*(80+delta),y:y-1},ai:{x:x-sign*(100+delta),y}};
  };
  sandbox.window.CityOmegaSpritePlayer={supports,layout,frameCount:type=>supports(type)?Data.pairTypes.includes(type)?8:4:0,
   entryFrame:()=>0,exitFrame:()=>7,selection:state=>Data.pairTypes.includes(state.sprite.type)&&['perform','release'].includes(state.sprite.phase)?
    {type:state.sprite.type,frame:state.sprite.frame,anchor:{x:state.sprite.anchorX,y:state.sprite.anchorY}}:null};
 }
 if(assets)install();
 const make=()=>{const w=World.create('omega',{kind:'omega',rng:133719});w.setAuto(false);return w;};
 return {sandbox,Data,World,original,install,make,player:()=>sandbox.window.CityOmegaSpritePlayer};
}
function advanceTo(w,condition,limit=2000){let i=0;while(!condition()&&i++<limit)w.tick(.05);assert.ok(condition(),'the expected animation state is reached');}
function near(a,b,label){assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-7,label);}
test('native choreography preserves all 120 scene identities, dialogue and actions while fixing authored sides',()=>{
 const h=runtime(),{Data,original}=h;assert.equal(Data.nativePairRevision,1);assert.equal(Data.scenes.length,120);
 for(let i=0;i<Data.scenes.length;i++){
  const a=Data.scenes[i],b=original.scenes[i];for(const key of ['id','label','family','primary','triggers'])assert.deepEqual(JSON.parse(JSON.stringify(a[key])),b[key]);
  assert.deepEqual([...a.steps].map(x=>x.type),b.steps.map(x=>x.type));
  for(let j=0;j<a.steps.length;j++){
   assert.equal(JSON.stringify(a.steps[j].bubble),JSON.stringify(b.steps[j].bubble));
   if(Data.pairTypes.includes(a.steps[j].type))assert.equal(a.steps[j].ai[0]>a.steps[j].omega[0],a.steps[j].type==='chase_reverse');
  }
 }
});
test('every native scene finishes all authored beats, with real entry and exit feet at each pair boundary',()=>{
 const h=runtime();let completed=0;
 for(const scene of h.Data.scenes){
  const w=h.make();assert.equal(w.command(scene.id).accepted,true,scene.id);
  const seen=new Set(),frames=new Map();let turns=0,prior=null;
  while(w.state.story&&turns++<6000){
   w.tick(.05);const s=w.state,selection=h.player().selection(s);
   if(s.story?.phase==='perform'||s.story?.phase==='release')seen.add(s.story.step);
   if(selection){
    assert.ok(Number.isFinite(selection.anchor.x)&&Number.isFinite(selection.anchor.y));
    assert.equal(s.moving,false);assert.equal(s.ai.moving,false);
    const key=s.story.step;if(!frames.has(key))frames.set(key,new Set());frames.get(key).add(selection.frame);
    if(!prior){
     assert.equal(selection.frame,0,scene.id+' enters at the neutral drawing');
     const p=h.player().layout(selection.type,{...selection.anchor,frame:0});near(s,p.omega,'Omega enters at its authored feet');near(s.ai,p.ai,'Ai enters at her authored feet');
    }
   }else if(prior){
    assert.equal(prior.frame,7,scene.id+' completes the release drawing');
    const p=h.player().layout(prior.type,{...prior.anchor,frame:7});near(s,p.omega,'Omega leaves from displayed feet');near(s.ai,p.ai,'Ai leaves from displayed feet');
   }
   prior=selection;
  }
  assert.equal(w.state.story,null,scene.id+' completes');assert.equal(seen.size,scene.steps.length,scene.id+' keeps every beat');
  for(const [index,used] of frames)assert.equal(used.size,8,scene.id+' pair beat '+index+' displays all eight source drawings');
  assert.ok(w.drain().some(e=>e.type==='storyComplete'&&e.id===scene.id));completed++;
 }
 assert.equal(completed,120);
});
test('chase directions select authored opposite-side drawings and walk through a neutral turn instead of mirroring Ai',()=>{
 const h=runtime(),w=h.make();w.command('chase_long_passage');const directions=new Set();let last=null,turns=0,turnApproach=false;
 while(w.state.story&&turns++<2000){
  const old={...w.state.sprite};w.tick(.05);const s=w.state,q=h.player().selection(s);
  if(q&&['chase','chase_reverse'].includes(q.type)){
   const layout=h.player().layout(q.type,{...q.anchor,frame:q.frame});assert.equal(layout.flip,1);
   assert.equal(layout.ai.x>layout.omega.x,q.type==='chase_reverse');
   if(old.type===q.type&&Number.isFinite(old.anchorX)&&Math.abs(q.anchor.x-old.anchorX)>.001){assert.equal(Math.sign(q.anchor.x-old.anchorX),q.type==='chase'?-1:1);directions.add(q.type);}
   if(last&&q.type!==last)assert.equal(q.frame,0);last=q.type;
  }else if(last&&s.story?.phase==='approach')turnApproach=true;
 }
 assert.deepEqual([...directions].sort(),['chase','chase_reverse']);assert.equal(turnApproach,true);
});
test('a command at each of the eight pair drawings preserves that drawing and anchor before completing release',()=>{
 for(let frame=0;frame<8;frame++){
  const h=runtime(),w=h.make();w.command('offer_at_dish');
  advanceTo(w,()=>h.player().selection(w.state)?.frame===frame);
  const before=h.player().selection(w.state);assert.equal(w.command('tail_catch_pause').accepted,true);
  const immediately=h.player().selection(w.state);assert.equal(immediately.frame,before.frame);assert.deepEqual(immediately.anchor,before.anchor);
  const order=[];let last=null,turns=0;
  while(w.state.story?.id!=='tail_catch_pause'&&turns++<200){
   const q=h.player().selection(w.state);if(q){order.push(q.frame);last=q;}w.tick(.05);
  }
  assert.ok(order.every((value,index)=>index===0||value>=order[index-1]));assert.equal(last.frame,7);assert.equal(w.state.story.id,'tail_catch_pause');
  const exit=h.player().layout(last.type,{...last.anchor,frame:7});near(w.state,exit.omega,'interrupted Omega exits at source feet');near(w.state.ai,exit.ai,'interrupted Ai exits at source feet');
 }
});
test('dismissal finishes the current native drawing, then Ai walks offscreen before disappearing',()=>{
 const h=runtime(),w=h.make();w.command('claw_careful_check');advanceTo(w,()=>h.player().selection(w.state)?.frame===3);
 const before=h.player().selection(w.state);assert.equal(w.command('dismiss').accepted,true);assert.equal(w.state.ai.present,true);assert.deepEqual(h.player().selection(w.state),before);
 advanceTo(w,()=>w.state.ai.exiting===true);assert.equal(w.state.ai.present,true);assert.equal(w.state.sprite.paired,false);
 let lastX=w.state.ai.x;while(w.state.ai.present){w.tick(.05);assert.ok(w.state.ai.x>=lastX);lastX=w.state.ai.x;}
 assert.equal(w.state.ai.x,850);assert.equal(w.state.story,null);assert.ok(w.drain().some(e=>e.type==='aiPresence'&&e.present===false));
});
test('late native assets enable commands, absent pairs fail closed, and reduced motion remains fixed',()=>{
 const h=runtime({assets:false}),w=h.make();assert.equal(w.command('offer_at_dish').accepted,false);assert.equal(w.state.ai.present,false);
 h.install();assert.equal(w.command('offer_at_dish').accepted,true);
 delete h.sandbox.window.CityOmegaNativePairFrames.types.feed_offer;assert.equal(w.command('offer_at_dish').accepted,false);
 w.tick(0,null,{motion:false});assert.equal(w.command('shield_then_redirect').accepted,true);assert.equal(w.state.sprite.frame,4);assert.equal(w.state.sprite.paired,true);
 const before=JSON.stringify(w.state);for(let i=0;i<20;i++)w.tick(.1,null,{motion:false});assert.equal(JSON.stringify(w.state),before);
 assert.equal(w.command('dismiss').accepted,true);assert.equal(w.state.ai.present,false);assert.equal(w.state.sprite.paired,false);
});
