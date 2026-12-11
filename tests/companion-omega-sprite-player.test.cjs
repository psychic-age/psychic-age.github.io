const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const playerSource=fs.readFileSync(path.join(__dirname,'../assets/companion-omega-sprite-player.js'),'utf8');
const artSource=fs.readFileSync(path.join(__dirname,'../assets/companion-room-art.js'),'utf8');
function definition(mode='solo',src='assets/companions/omega.png'){
 const width=mode==='pair'?500:400;
 return {src,mode,scale:1,nativeFacing:-1,omegaSide:'right',fps:4,loop:true,frames:Array.from({length:4},(_,i)=>({
  x:i*width,y:0,w:width,h:260,anchorX:mode==='pair'?215:180,anchorY:250,
  omega:mode==='pair'?{x:170,y:0,width:320,height:250}:{x:10,y:0,width:380,height:250},
  ...(mode==='pair'?{ai:{x:10,y:35,width:90,height:215}}:{})
 }))};
}
function harness(manifest,options={}){
 const loads=[],failures=new Set(options.failures||[]);
 class Image{
  constructor(){this.width=options.width||4096;this.height=options.height||2048;this.naturalWidth=this.width;this.naturalHeight=this.height;}
  set src(value){this.url=value;loads.push(value);queueMicrotask(()=>failures.has(value)?this.onerror?.():this.onload?.());}
 }
 const sandbox={window:{},Image,URL,console,document:{currentScript:{src:'https://psychic-age.test/assets/companion-omega-sprite-player.js'},baseURI:'https://psychic-age.test/index.html'}};
 if(manifest)sandbox.window.CityOmegaSpriteFrames=manifest;
 vm.createContext(sandbox);vm.runInContext(playerSource,sandbox);
 return {player:sandbox.window.CityOmegaSpritePlayer,loads,failures,sandbox,loadArt(){vm.runInContext(artSource,sandbox);return sandbox.window.CityCompanionArt;}};
}
function world(overrides={}){return {x:500,y:410,facing:-1,lift:0,sprite:{type:'idle_breathe',phase:'perform',frame:2,age:2,loop:true},ai:{present:false,x:250,y:410},...overrides};}
function context(){const calls=[];return {calls,save(){},restore(){},clearRect(){},fillRect(){},beginPath(){},rect(){},clip(){},translate(...a){calls.push(['translate',...a]);},scale(...a){calls.push(['scale',...a]);},drawImage(...a){calls.push(['image',...a]);}};}

test('missing Omega metadata reports failure and never fabricates a replacement image',async()=>{
 const {player}=harness();const ctx=context();assert.equal(player.ready(),false);assert.equal(player.draw(ctx,world()),false);
 assert.equal(ctx.calls.length,0);await assert.rejects(player.load(),/metadata/);assert.equal(player.status().status,'error');
});
test('shared authored sheets load once and report real solo and pair frame counts',async()=>{
 const {player,loads}=harness({idle_breathe:definition(),feed_offer:definition('pair')});await player.load();
 assert.equal(loads.length,1);assert.equal(player.ready(),true);
 const status=player.status();assert.equal(status.types,2);assert.equal(status.frames,8);assert.equal(status.soloTypes,1);assert.equal(status.pairTypes,1);assert.equal(status.readySheets,1);
});
test('one complete PNG draw uses the engine-selected frame without part slicing',async()=>{
 const {player}=harness({idle_breathe:definition()});await player.load();const ctx=context();assert.equal(player.draw(ctx,world()),true);
 const images=ctx.calls.filter(call=>call[0]==='image');assert.equal(images.length,1);assert.deepEqual(images[0].slice(2,6),[800,0,400,260]);
 assert.equal(player.frameIndex('idle_breathe',{frame:3,age:0,progress:0}),3);
});
test('paired art needs a present Ai and starts only after the approach finishes',async()=>{
 const {player}=harness({feed_offer:definition('pair')});await player.load();
 for(const phase of ['approach','idle'])assert.equal(player.draw(context(),world({ai:{present:true,x:250,y:410},sprite:{type:'feed_offer',phase,frame:1}})),false);
 assert.equal(player.draw(context(),world({sprite:{type:'feed_offer',phase:'perform',frame:1}})),false);
 for(const phase of ['perform','release']){const ctx=context();assert.equal(player.draw(ctx,world({ai:{present:true,x:250,y:410},sprite:{type:'feed_offer',phase,frame:1}})),true);assert.equal(ctx.calls.filter(c=>c[0]==='image').length,1);}
});
test('whole-image travel reversal mirrors both actor hitboxes in a chase',async()=>{
 const {player}=harness({chase:definition('pair')});await player.load();
 const normal=world({ai:{present:true,x:250,y:410},sprite:{type:'chase',phase:'perform',frame:1,travelFacing:-1}});
 const forward=player.actorBounds(normal),back=player.actorBounds({...normal,sprite:{...normal.sprite,travelFacing:1}});
 assert.ok(forward.ai.x<forward.omega.x);assert.ok(back.ai.x>back.omega.x);
 assert.equal(forward.omega.width,back.omega.width);assert.equal(forward.ai.height,back.ai.height);
});
test('recoil never swaps confrontation actors while reverse chase uses its authored direction',async()=>{
 const reverse=definition('pair');reverse.nativeFacing=1;
 const {player}=harness({ai_push:definition('pair'),ai_burst:definition('pair'),chase_reverse:reverse});await player.load();
 for(const type of ['ai_push','ai_burst']){
  const state=world({ai:{present:true,x:250,y:410},sprite:{type,phase:'perform',frame:1,travelFacing:1}});
  const b=player.actorBounds(state);assert.ok(b.ai.x<b.omega.x,'recoil keeps Ai on the left');
 }
 const state=world({ai:{present:true,x:250,y:410},sprite:{type:'chase_reverse',phase:'perform',frame:1,travelFacing:1}});
 assert.ok(player.actorBounds(state).ai.x<player.actorBounds(state).omega.x);
 state.sprite.travelFacing=-1;assert.ok(player.actorBounds(state).ai.x>player.actorBounds(state).omega.x);
});
test('enlarged complete frames stay inside every canvas edge, including tails and jumps',async()=>{
 const def=definition();def.scale=2;const {player}=harness({idle_breathe:def});await player.load();
 for(const x of [-100,0,800,900])for(const y of [-100,0,464,700]){
  const ctx=context();player.draw(ctx,world({x,y,lift:100}));const image=ctx.calls.find(c=>c[0]==='image');
  const [left,top,width,height]=image.slice(6,10);assert.ok(left>=6&&top>=6);assert.ok(left+width<=794&&top+height<=458);
 }
});
test('loop clock stays continuous and paused engine frames never advance independently',async()=>{
 const {player}=harness({idle_breathe:definition()});await player.load();
 assert.deepEqual([0,.25,.5,.75,1].map(age=>player.frameIndex('idle_breathe',{age,loop:true})),[0,1,2,3,0]);
 assert.equal(player.frameIndex('idle_breathe',{frame:1,age:100}),1);assert.equal(player.frameIndex('idle_breathe',{frame:1,age:100}),1);
 assert.equal(player.frameIndex('idle_breathe',{loop:false,progress:1.2}),3);
});
test('a failed PNG remains unavailable until an explicit retry succeeds',async()=>{
 const url='https://psychic-age.test/assets/companions/omega.png';const {player,failures}=harness({idle_breathe:definition()},{failures:[url]});
 await assert.rejects(player.load(),/Could not load/);assert.equal(player.ready(),false);assert.equal(player.draw(context(),world()),false);
 failures.clear();await player.load();assert.equal(player.ready(),true);assert.equal(player.status('idle_breathe').attempt,2);
});
test('an out-of-sheet source rectangle fails validation instead of clipping the monster',async()=>{
 const {player}=harness({idle_breathe:definition()},{width:1200});await assert.rejects(player.load(),/outside/);assert.equal(player.ready(),false);
});
test('Omega load failures do not prevent the unchanged ward from becoming ready',async()=>{
 const h=harness();h.sandbox.window.CityWardSpritePlayer={load:()=>Promise.resolve(true),ready:()=>true};const art=h.loadArt();
 await assert.rejects(art.load(),/metadata/);assert.equal(art.ready('one'),true);assert.equal(art.ready('omega'),false);
});
test('approach fallback draws original whole Omega and Ai once each with no body bands',async()=>{
 const h=harness({feed_offer:definition('pair')}),art=h.loadArt();await art.load('omega');
 const ctx=context(),state=world({ai:{present:true,x:250,y:410,pose:'idle'},sprite:{type:'feed_offer',phase:'approach',frame:0}});
 art.draw(ctx,'omega',{},1,null,state);
 const actors=ctx.calls.filter(c=>c[0]==='image'&&/shimeji/.test(c[1].url));assert.equal(actors.length,2);
 assert.equal(actors.filter(c=>/omega-shimeji/.test(c[1].url)).length,1);assert.equal(actors.filter(c=>/ai-shimeji/.test(c[1].url)).length,1);
 const boxes=art.actorBounds('omega',state,1);assert.ok(boxes.omega.width>300);assert.ok(boxes.ai.width>80);
});
