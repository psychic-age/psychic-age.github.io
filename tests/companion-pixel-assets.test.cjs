const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),asset=name=>path.join(root,'assets',name);
function runtime(){
 const loads=[];
 class Image{
  set src(url){this.url=url;loads.push(url);const file=new URL(url).pathname;const data=fs.readFileSync(file);this.width=this.naturalWidth=data.readUInt32BE(16);this.height=this.naturalHeight=data.readUInt32BE(20);queueMicrotask(()=>this.onload?.());}
 }
 const s={console,window:{},Image,URL,document:{baseURI:'file://'+root+'/index.html',currentScript:{src:''}}};vm.createContext(s);
 for(const file of ['companion-actor-sprite-frames.js','companion-ward-sprite-frames.js','companion-omega-sprite-frames.js','companion-actor-sprite-player.js','companion-ward-sprite-player.js','companion-omega-sprite-player.js','companion-room-art.js']){
  s.document.currentScript.src='file://'+asset(file);vm.runInContext(fs.readFileSync(asset(file),'utf8'),s,{filename:file});
 }
 return {s,loads,art:s.window.CityCompanionArt};
}
test('production pixel catalogues contain110 complete PNG atlases and688 distinct authored source cells',()=>{
 const {s}=runtime(),actors=s.window.CityActorSpriteFrames,ward=s.window.CityWardSpriteFrames,omega=s.window.CityOmegaSpriteFrames;
 assert.equal(Object.keys(ward).length,40);assert.equal(Object.keys(omega).length,44);
 assert.equal(Object.keys(actors.one.clips).length,12);assert.equal(Object.keys(actors.eddie.clips).length,12);
 const definitions=[...Object.values(actors).flatMap(a=>[a.base,...Object.values(a.clips)]),...Object.values(ward),...Object.values(omega)],cells=new Set(),sheets=new Set(),references=new Map();
 assert.equal(definitions.length,110);
 for(const d of definitions){
  assert.match(d.src,/^assets\/companions\/(actors-v8|ward-v8|omega-v4)\//);assert.equal(d.logicalPixelScale,d.mode?1:2);sheets.add(d.src);
  const png=fs.readFileSync(path.join(root,d.src));assert.equal(png.subarray(1,4).toString(),'PNG');const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  for(const f of d.frames){
   assert.ok(!cells.has(f.sourceCell),'source cell reused: '+f.sourceCell);cells.add(f.sourceCell);
   for(const n of [f.x,f.y,f.w,f.h,f.anchorX,f.anchorY])assert.ok(Number.isInteger(n));
   assert.ok(f.x>=0&&f.y>=0&&f.x+f.w<=width&&f.y+f.h<=height,'frame exceeds its actualPNG');
   assert.ok(f.w*d.logicalPixelScale<=788&&f.h*d.logicalPixelScale<=452,'fixed integer frame does not fit');
   const source=f.sourceCell.split(':')[0],sampling=f.sourceSamplingFactor||d.sourceSamplingFactor;
   if(references.has(source))assert.equal(references.get(source),sampling,'a pose was independently resized');else references.set(source,sampling);
  }
 }
 assert.equal(sheets.size,110);assert.equal(cells.size,688);assert.equal(references.size,43);
 assert.equal(ward.blood_draw.frames.length,8);assert.equal(ward.balance_support.frames.length,16);
 assert.deepEqual(Array.from(ward.balance_support.phaseMap.hold),[8,9,10,11]);
});
test('real Omega catalogue becomes ready using only its44 PNGs and the shared Ai base',async()=>{
 const {s,loads,art}=runtime();assert.equal(loads.length,0);art.actorBounds('omega',{x:455,y:410,ai:{present:false},sprite:{type:'idle_breathe',phase:'perform',frame:0}});assert.equal(loads.length,0);
 await art.load('omega');assert.equal(art.ready('omega'),true);assert.equal(art.ready('one'),false);assert.equal(loads.length,45);
 assert.equal(s.window.CityActorSpritePlayer.ready('one',{baseOnly:true}),true);assert.equal(s.window.CityActorSpritePlayer.ready('one'),false);assert.equal(s.window.CityActorSpritePlayer.ready('eddie'),false);
 assert.ok(loads.every(url=>url.includes('/omega-v4/')||url.endsWith('/actors-v8/ai-base.png')));
 assert.equal(s.window.CityOmegaSpritePlayer.status().frames,240);
});
test('real ward catalogue becomes ready independently of every Omega image',async()=>{
 const {s,loads,art}=runtime();await art.load('one');assert.equal(art.ready('one'),true);assert.equal(art.ready('omega'),false);assert.equal(loads.length,66);
 assert.ok(loads.every(url=>url.includes('/actors-v8/')||url.includes('/ward-v8/')));
 assert.equal(s.window.CityActorSpritePlayer.status().frames,192);assert.equal(s.window.CityWardSpritePlayer.status().frames,256);
 for(const a of Object.values(s.window.CityActorSpriteFrames))for(const type of Object.keys(a.clips)){
  const kind=type.startsWith('ai_')?'one':'eddie';for(let frame=0;frame<a.clips[type].frames.length;frame++)assert.equal(s.window.CityActorSpritePlayer.selection(kind,{pose:'idle',motion:{type,phase:'perform',frame}}).frame,frame);
 }
});
