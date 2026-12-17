/* Compile the approved 160 independent PNGs; never decode or alter artwork. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifestPath=path.resolve(process.argv[2]||path.join(root,'../assembled_assets/manifest.json'));
const input=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const rows=Array.isArray(input)?input:input.records||input.frames;
if(!Array.isArray(rows)||rows.length!==160)throw new Error('Exactly 160 approved paired frames are required.');
const revision='ward-reviewed-40-batches-2026-12-17';
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const sandbox={window:{}};
for(const name of ['companion-ward-original-frames.js','companion-ward-native-solo-frames.js','companion-ward-native-pair-frames.js','companion-ward-eddie-appearance.js','companion-ward-art-restoration.js'])
 vm.runInNewContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),sandbox,{filename:name});
const baseline=sandbox.window.CityWardNativePairFrames;
if(sandbox.window.CityWardArtRestoration.status!=='ready')throw new Error('The ward baseline did not resolve.');
const byCell=new Map(),numbers=new Set(),used=new Set(),files=[];
for(const row of rows){
 if(!Number.isInteger(row.number)||row.number<1||row.number>160||numbers.has(row.number))throw new Error('Duplicate or invalid global frame number.');
 numbers.add(row.number);
 if(!/^pair-[a-z0-9-]+$/.test(row.sourceId)||!Number.isInteger(row.sourceFrame)||row.sourceFrame<0||row.sourceFrame>15)throw new Error('Invalid source frame identity.');
 const key=row.sourceId+':'+row.sourceFrame;
 if(byCell.has(key))throw new Error('Duplicate source cell '+key);
 const filename=path.resolve(path.dirname(manifestPath),row.file);
 if(!filename.startsWith(path.dirname(manifestPath)+path.sep))throw new Error('A frame escapes its approved input directory.');
 const bytes=fs.readFileSync(filename),sha256=hash(bytes);
 if(sha256!==row.sha256)throw new Error('Approved PNG hash mismatch: '+row.file);
 if(!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error('Not a PNG: '+row.file);
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
 if(width!==row.width||height!==row.height||width<1||height<1)throw new Error('PNG dimensions mismatch: '+row.file);
 const target='assets/companions/ward-reviewed/'+String(row.number).padStart(3,'0')+'-'+sha256.slice(0,12)+'.png';
 byCell.set(key,{...row,width,height,src:target,bytes});
 files.push({number:row.number,sourceId:row.sourceId,sourceFrame:row.sourceFrame,src:target,sha256,width,height});
}
const types={};
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const validBox=b=>b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>0&&b.height>0;
for(const [type,raw]of Object.entries(baseline.types)){
 const dimensions=new Set();
 const frames=raw.frames.map(frame=>{
  const id=frame.sourceCell.split(':')[0],key=id+':'+frame.sourceFrame,row=byCell.get(key);
  if(!row)throw new Error('Missing approved source cell '+key);
  if(used.has(key))throw new Error('A source cell is mapped into more than one action: '+key);
  used.add(key);dimensions.add(row.width+'x'+row.height);
  // The source review placed every native cell in a 314-pixel slot before
  // authoring the larger drawing. Metadata conversion is not image resampling.
  const ratio=row.height/314,col=frame.sourceFrame%4,line=Math.floor(frame.sourceFrame/4);
  const cellX=Math.round(col*1254/4),cellY=Math.round(line*1254/4);
  const dx=frame.x-cellX,dy=frame.y-cellY;
  const p=point=>({x:(point.x+dx)*ratio,y:(point.y+dy)*ratio});
  const b=box=>{
   const x=Math.max(0,(box.x+dx)*ratio),y=Math.max(0,(box.y+dy)*ratio);
   return {x,y,width:Math.max(1,Math.min(row.width-x,box.width*ratio)),height:Math.max(1,Math.min(row.height-y,box.height*ratio))};
  };
  const originalAnchor=p({x:frame.anchorX,y:frame.anchorY});
  const anchorX=Number.isFinite(row.anchorX)?row.anchorX:originalAnchor.x;
  const anchorY=Number.isFinite(row.anchorY)?row.anchorY:originalAnchor.y;
  if(anchorX<0||anchorX>row.width||anchorY<0||anchorY>row.height)throw new Error('Anchor outside approved frame '+row.number);
  const result={sourceCell:frame.sourceCell,sourceFrame:frame.sourceFrame,number:row.number,src:row.src,sourceSha256:row.sha256,
   x:0,y:0,w:row.width,h:row.height,anchorX,anchorY,
   ai:validBox(row.ai)?row.ai:b(frame.ai),eddie:validBox(row.eddie)?row.eddie:b(frame.eddie),
   aiAnchor:validPoint(row.aiAnchor)?row.aiAnchor:p(frame.aiAnchor),eddieAnchor:validPoint(row.eddieAnchor)?row.eddieAnchor:p(frame.eddieAnchor),
   hands:validPoint(row.hands)?row.hands:p(frame.hands)};
  if(frame.hug)result.hug=validPoint(row.hug)?row.hug:p(frame.hug);
  return result;
 });
 if(dimensions.size!==1)throw new Error('Each action must use one calibrated native canvas size: '+type);
 const ratio=frames[0].h/314,scale=raw.sourceScale/ratio;
 types[type]={...raw,src:frames[0].src,sourceFile:path.basename(frames[0].src),sourceSha256:frames[0].sourceSha256,
  sourceScale:scale,scale,referenceHeight:raw.referenceHeight*ratio,sourceReferenceHeight:raw.sourceReferenceHeight*ratio,frames};
}
if(Object.keys(types).length!==40||used.size!==160)throw new Error('The reviewed release must cover all 40 actions and 160 cells.');
const catalogue={sourceRevision:revision,baselineRevision:baseline.sourceRevision,types};
const prologue=`/* Approved complete pairs, compiled without pixel, palette or alpha changes. */
(function(catalogue){
'use strict';
const previous=window.CityWardNativePairFrames;
const state=window.CityWardReviewedFrames={revision:catalogue.sourceRevision,status:'error',frames:160,actions:40,pairedOnly:true,idle:{type:'forehead_rest',frame:3,number:160}};
// Fail closed: an incomplete manifest must never bring the old paired sheets back.
window.CityWardNativePairFrames={sourceRevision:catalogue.sourceRevision,types:{}};
try{
 if(!previous||previous.sourceRevision!==catalogue.baselineRevision||window.CityWardArtRestoration?.status!=='ready')throw new Error('Reviewed ward baseline is unavailable.');
 const entries=Object.entries(catalogue.types),numbers=new Set();
 if(entries.length!==40)throw new Error('Reviewed ward action count is incomplete.');
 for(const [name,clip]of entries){
  const old=previous.types[name];
  if(!old||clip.frames.length!==4||JSON.stringify(old.phaseMap)!==JSON.stringify(clip.phaseMap)||old.fps!==clip.fps)throw new Error('Reviewed ward choreography mismatch: '+name);
  for(const frame of clip.frames){
   if(numbers.has(frame.number)||!frame.src.startsWith('assets/companions/ward-reviewed/'))throw new Error('Reviewed ward frame is duplicated or outside its release.');
   numbers.add(frame.number);
  }
 }
 if(numbers.size!==160)throw new Error('Reviewed ward frame count is incomplete.');
 window.CityWardNativePairFrames=catalogue;state.status='ready';
}catch(error){state.error=String(error.message||error);throw error;}
})(`;
const output=prologue+JSON.stringify(catalogue,null,1)+');\n';
const audit={revision,frames:160,actions:40,manifestSha256:hash(fs.readFileSync(manifestPath)),pngPixelsChanged:false,
 coordinatePolicy:'Full individual native PNG, x=0/y=0. Already-applied review offsets are never repeated. Optional measured anchors use final PNG coordinates.',files:files.sort((a,b)=>a.number-b.number)};
const targetDir=path.join(root,'assets/companions/ward-reviewed');
fs.mkdirSync(targetDir,{recursive:true});
for(const row of byCell.values())fs.writeFileSync(path.join(root,row.src),row.bytes);
fs.writeFileSync(path.join(root,'assets/companion-ward-reviewed-frames.js'),output);
fs.mkdirSync(path.join(root,'docs'),{recursive:true});
fs.writeFileSync(path.join(root,'docs/ward-reviewed-release.json'),JSON.stringify(audit,null,2)+'\n');
console.log(JSON.stringify({manifest:manifestPath,frames:files.length,actions:Object.keys(types).length,outputBytes:Buffer.byteLength(output)}));
