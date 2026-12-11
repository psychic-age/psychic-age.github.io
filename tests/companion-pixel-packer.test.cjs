const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
let PNG;try{PNG=require(require.resolve('pngjs',{paths:[process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean)})).PNG;}catch(e){}
const packer=path.resolve(__dirname,'../tools/pack-companion-pixels.cjs');
function fixture(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'companion-frame-order-'));
 function sheet(name,scale,short){const p=new PNG({width:160*scale,height:160*scale});for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const height=short?24:24*scale,bottom=(row*40+32)*scale;for(let y=bottom-height;y<bottom;y++)for(let x=(col*40+8)*scale;x<(col*40+28)*scale;x++){const i=(y*p.width+x)*4;p.data[i]=60+row*30;p.data[i+1]=60+col*30;p.data[i+2]=name==='base'?55:195;p.data[i+3]=255;}
 }fs.writeFileSync(path.join(dir,name+'.png'),PNG.sync.write(p));}
 sheet('base',1,false);sheet('between',2,true);
 const rows=Array.from({length:4},(_,i)=>'ai_test_'+i),images=[{name:'base',group:'ai-solo',rows,path:'base.png',frameOrder:[0,2,4,6]},{name:'between',group:'ai-solo',rows,path:'between.png',frameOrder:[1,3,5,7]}];
 return {dir,images,run(images,extra={}){const source=path.join(dir,'sources.json');fs.writeFileSync(source,JSON.stringify({version:9,sourceDir:dir,images,...extra}));const result=spawnSync(process.execPath,[packer,'--sources',source,'--output',path.join(dir,'out')],{encoding:'utf8',timeout:15000});return result;},manifest(){const s={window:{}};vm.runInNewContext(fs.readFileSync(path.join(dir,'out/assets/companion-actor-sprite-frames.js'),'utf8'),s);return s.window.CityActorSpriteFrames;},close(){fs.rmSync(dir,{recursive:true,force:true});}};
}
test('two complete source sheets interleave into8 actualframes without overwriting the first four',{skip:!PNG},()=>{
 const f=fixture();try{const r=f.run(f.images,{expected:{sourceSheets:2,sourceFrames:32}});assert.equal(r.status,0,r.stderr);const clips=f.manifest().one.clips;
 for(const clip of Object.values(clips)){assert.equal(clip.frames.length,8);assert.deepEqual(Array.from(clip.frames,x=>x.sourceCell.split(':')[0]),['base','between','base','between','base','between','base','between']);
  for(let i=0;i<8;i++)assert.equal(clip.frames[i].sourceFrame,i);
  assert.ok(clip.frames[1].body.height<clip.frames[0].body.height*.6,'a low in-between was normalized to standing height');
  assert.equal(clip.frames[1].sourceSamplingFactor,clip.frames[0].sourceSamplingFactor/2);
 }
 }finally{f.close();}
});
test('irregular row-major cells explicitly select finalframes',{skip:!PNG},()=>{
 const f=fixture();try{delete f.images[1].frameOrder;f.images[1].referenceSheet='base';f.images[1].cells=Array.from({length:16},(_,i)=>({type:'ai_test_'+Math.floor(i/4),frame:(i%4)*2+1}));const r=f.run(f.images);assert.equal(r.status,0,r.stderr);assert.equal(f.manifest().one.clips.ai_test_3.frames[7].sourceCell,'between:3:3');}finally{f.close();}
});
test('duplicate and missing frame numbers fail instead of silently duplicating or inventing poses',{skip:!PNG},()=>{
 const f=fixture();try{f.images[1].frameOrder=[0,2,4,6];const duplicate=f.run(f.images);assert.notEqual(duplicate.status,0);assert.match(duplicate.stderr,/duplicate final frame/);const missing=f.run([f.images[0]]);assert.notEqual(missing.status,0);assert.match(missing.stderr,/missing final frame/);}finally{f.close();}
});
