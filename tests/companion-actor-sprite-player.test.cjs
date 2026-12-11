const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,'assets',file),'utf8');
function clip(src,count=4){return {src,logicalPixelScale:2,fps:4,frames:Array.from({length:count},(_,i)=>({x:i%4*80,y:Math.floor(i/4)*132,w:80,h:132,anchorX:40,anchorY:129,body:{x:12,y:3,width:56,height:126},head:{x:40,y:22},hands:{x:58,y:80}}))};}
function catalogue(){return {one:{base:clip('assets/companions/actors-v8/ai-base.png',16),clips:{ai_book_turn:clip('assets/companions/actors-v8/ai_book_turn.png'),ai_drink:clip('assets/companions/actors-v8/ai_drink.png')}},eddie:{base:clip('assets/companions/actors-v8/ed-base.png',16),clips:{ed_coat_adjust:clip('assets/companions/actors-v8/ed_coat_adjust.png'),ed_tray_carry:clip('assets/companions/actors-v8/ed_tray_carry.png')}}};}
function harness(manifest=catalogue(),options={}){
 const loads=[],failures=new Set(options.failures||[]);
 class Image{constructor(){this.width=options.width||4096;this.height=options.height||2048;this.naturalWidth=this.width;this.naturalHeight=this.height;}set src(value){this.url=value;loads.push(value);queueMicrotask(()=>failures.has(value)?this.onerror?.():this.onload?.());}}
 const s={window:{},Image,URL,console,document:{currentScript:{src:'https://psychic-age.test/assets/companion-actor-sprite-player.js'},baseURI:'https://psychic-age.test/index.html'}};
 if(manifest)s.window.CityActorSpriteFrames=manifest;vm.createContext(s);vm.runInContext(read('companion-actor-sprite-player.js'),s);
 return {player:s.window.CityActorSpritePlayer,loads,failures,s,run(file){s.document.currentScript.src='https://psychic-age.test/assets/'+file;vm.runInContext(read(file),s);return s.window;}};
}
function context(){const calls=[];return {calls,save(){},restore(){},clearRect(){},fillRect(){},beginPath(){},rect(){},clip(){},translate(...a){calls.push(['translate',...a]);},scale(...a){calls.push(['scale',...a]);},drawImage(...a){calls.push(['image',...a]);}};}
const state=(extra={})=>({x:350,y:400,pose:'idle',facing:1,frame:0,motion:null,gaze:{direction:'forward'},...extra});
test('authored gaze and blink select different full-body cells without mirroring hair or clothing',()=>{
 const {player}=harness();
 for(const [direction,index]of [['forward',0],['left',1],['right',2],['up',12],['down',13],['closed',3]]){
  const s=player.selection('one',state({facing:-1,gaze:{direction}}));assert.equal(s.frame,index);assert.equal(s.flip,1);
 }
 assert.equal(player.selection('eddie',state({gaze:{direction:'right',blink:true}})).frame,3);
 for(const [direction,index]of [['forward',8],['left',9],['right',10],['down',14],['closed',11]])assert.equal(player.selection('one',state({pose:'sit',gaze:{direction}})).frame,index);
 assert.equal(player.selection('eddie',state({pose:'sleep',gaze:{direction:'closed'}})).frame,15);
});
test('explicit cleared motion cannot turn a curtain or radio adjustment into a coat action',()=>{
 const {player}=harness();
 assert.equal(player.selection('eddie',state({pose:'adjust'})).name,'idle_forward');
 assert.equal(player.selection('eddie',state({pose:'carry',gaze:{direction:'left'}})).name,'idle_left');
 const legacy={...state({pose:'adjust'})};delete legacy.motion;assert.equal(player.selection('eddie',legacy).name,'ed_coat_adjust');
});
test('actual motion frame remains authoritative when animation is paused',()=>{
 const {player}=harness();const s=state({motion:{type:'ai_book_turn',phase:'perform',frame:2,elapsed:1,progress:.1}});
 assert.equal(player.selection('one',s,1).frame,2);assert.equal(player.selection('one',s,100).frame,2);
 s.motion.phase='approach';assert.equal(player.selection('one',s,100).name,'idle_forward');
});
test('authored8frame counts are exposed without image loads and the eighth frame is selectable',()=>{
 const m=catalogue();m.one.clips.ai_book_turn=clip('assets/companions/actors-v8/ai_book_turn.png',8);const {player,loads}=harness(m);
 assert.equal(player.frameCount('one','ai_book_turn'),8);assert.equal(player.frameCounts('one').base,16);assert.equal(player.frameCounts().eddie.ed_tray_carry,4);assert.equal(loads.length,0);
 assert.equal(player.selection('one',state({motion:{type:'ai_book_turn',phase:'perform',frame:7}})).frame,7);
});
test('the same complete Ai base draws at1x in the sewer and2x in the ward',async()=>{
 const {player}=harness();await player.load('one',{baseOnly:true});const a=context(),b=context();player.draw(a,'one',state(),1,{room:'one'});player.draw(b,'one',state(),1,{room:'omega'});
 const ward=a.calls.find(c=>c[0]==='image'),sewer=b.calls.find(c=>c[0]==='image');assert.equal(ward[8],sewer[8]*2);assert.equal(ward[9],sewer[9]*2);
 assert.equal(player.actorBounds('one',state(),1,{room:'one'}).height,player.actorBounds('one',state(),1,{room:'omega'}).height*2);
});
test('walking uses all four complete drawings and only walking follows facing',()=>{
 const {player}=harness();for(let frame=0;frame<4;frame++){const s=player.selection('one',state({moving:true,frame,facing:-1}));assert.equal(s.frame,frame+4);assert.equal(s.flip,-1);}
});
test('the complete actor PNG draws once at exactly 2x on integer logical-grid coordinates',async()=>{
 const {player}=harness();await player.load('one');
 for(const x of [-100,123.7,801])for(const y of [-100,399.1,600]){
  const ctx=context();assert.equal(player.draw(ctx,'one',state({x,y})),true);
  const images=ctx.calls.filter(c=>c[0]==='image');assert.equal(images.length,1);
  const [left,top,width,height]=images[0].slice(6);assert.equal(width,160);assert.equal(height,264);assert.equal(left%2,0);assert.equal(top%2,0);assert.ok(left>=6&&top>=6&&left+width<=794&&top+height<=458);
  const b=player.actorBounds('one',state({x,y}));assert.equal(b.x,left+24);assert.equal(b.y,top+6);assert.equal(b.width,112);
 }
});
test('new clips ignore procedural gesture bobbing and retain their authored whole-frame silhouettes',async()=>{
 const {player}=harness();await player.load('one');const s=state({gesture:'hop',poseTime:0,motion:{type:'ai_drink',phase:'perform',frame:2}});
 const a=context(),b=context();player.draw(a,'one',s,0);player.draw(b,'one',{...s,poseTime:17},17);
 assert.deepEqual(a.calls.filter(c=>c[0]==='image')[0].slice(2),b.calls.filter(c=>c[0]==='image')[0].slice(2));
 assert.ok(player.ownedEffects('one',s).includes('tea'));assert.ok(player.ownedEffects('one',state()).length===0);
});
test('per-actor and base-only loads stay independent and bounds never start background downloads',async()=>{
 const {player,loads}=harness();assert.equal(player.actorBounds('one',state()),null);assert.equal(loads.length,0);
 await player.load('one',{baseOnly:true});assert.equal(loads.length,1);assert.equal(player.ready('one',{baseOnly:true}),true);assert.equal(player.ready('one'),false);assert.equal(player.ready('eddie'),false);
 await player.load('one');assert.equal(loads.length,3);assert.equal(player.ready('one'),true);assert.ok(loads.every(s=>!s.includes('ed-')&&!s.includes('ed_')));
});
test('unavailable images never fall back to another drawing and explicit retry recovers',async()=>{
 const url='https://psychic-age.test/assets/companions/actors-v8/ai-base.png',h=harness(catalogue(),{failures:[url]});
 await assert.rejects(h.player.load('one',{baseOnly:true}),/Could not load/);assert.equal(h.player.draw(context(),'one',state()),false);assert.equal(h.player.status('one').status,'error');
 h.failures.clear();await h.player.load('one',{baseOnly:true});assert.equal(h.player.draw(context(),'one',state()),true);
});
test('bad metadata reports an error instead of clipping or fractionally shrinking a body',async()=>{
 const a=catalogue();a.one.base.frames[0].w=400;const h=harness(a);await assert.rejects(h.player.load('one'),/exceeds/);
 const b=harness(catalogue(),{width:300});await assert.rejects(b.player.load('one'),/outside/);
 await assert.rejects(harness(null).player.load('one'),/metadata/);
});
test('ward Art routes draw both new full-body actors and never request old soft atlases',async()=>{
 const h=harness();h.s.window.CityWardSpritePlayer={load:()=>Promise.resolve(true),ready:()=>true,draw:()=>false,status:()=>({status:'ready'})};h.run('companion-room-art.js');
 const art=h.s.window.CityCompanionArt;await art.load('one');assert.equal(art.ready('one'),true);assert.ok(h.loads.every(url=>url.includes('/actors-v8/')));
 const ctx=context();art.draw(ctx,'one',{},2,null,{...state(),eddie:state({x:500,facing:-1})});
 const draws=ctx.calls.filter(c=>c[0]==='image'&&c[1].url);assert.equal(draws.length,2);assert.ok(draws.every(c=>c[1].url.includes('/actors-v8/')));
});
test('Omega approach uses new pixel Omega and shared Ai base without loading ward or Edwin clips',async()=>{
 const h=harness();const omega=clip('assets/companions/omega-v4/idle_breathe.png');omega.mode='solo';omega.nativeFacing=-1;
 for(const f of omega.frames)f.omega={...f.body};h.s.window.CityOmegaSpriteFrames={idle_breathe:omega};h.run('companion-omega-sprite-player.js');h.run('companion-room-art.js');
 const art=h.s.window.CityCompanionArt;await art.load('omega');assert.equal(art.ready('omega'),true);assert.equal(art.ready('one'),false);
 assert.equal(h.loads.length,2);assert.ok(h.loads.some(x=>x.endsWith('/ai-base.png')));assert.ok(h.loads.some(x=>x.includes('/omega-v4/')));assert.ok(h.loads.every(x=>!x.includes('shimeji')&&!x.includes('ward-v')&&!x.includes('/ed')));
 const w={...state({x:500}),ai:{...state({x:250}),present:true},sprite:{type:'feed_offer',phase:'approach',frame:0}};const ctx=context();art.draw(ctx,'omega',{},2,null,w);
 assert.equal(ctx.calls.filter(c=>c[0]==='image'&&c[1].url).length,2);assert.ok(art.actorBounds('omega',w).ai);assert.ok(art.actorBounds('omega',w).omega);
});
