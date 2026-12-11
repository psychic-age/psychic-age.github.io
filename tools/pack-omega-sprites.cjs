#!/usr/bin/env node
'use strict';

// Package complete, individually illustrated PNG frames without repainting,
// part extraction, interpolation, recolouring or resizing source pixels.
// Usage: node tools/pack-omega-sprites.cjs --source-dir ../generated_images
// Use --allow-partial while the eight source sheets are still arriving.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function dependency(name){try{return require(name);}catch(error){return require(require.resolve(name,{paths:[process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean)}));}}
const {PNG}=dependency('pngjs'),sharp=dependency('sharp');
const args=process.argv.slice(2),option=(key,fallback)=>{const i=args.indexOf(key);return i<0?fallback:args[i+1];};
const project=path.resolve(__dirname,'..');
const sourceDir=path.resolve(option('--source-dir',path.join(project,'..','generated_images')));
const outputDir=path.resolve(option('--out-dir',path.join(project,'assets/companions/omega-v3')));
const manifestPath=path.resolve(option('--manifest',path.join(project,'assets/companion-omega-sprite-frames.js')));
const configPath=path.resolve(option('--source-map',path.join(__dirname,'omega-sprite-sources.json')));
const config=JSON.parse(fs.readFileSync(configPath,'utf8')),partial=args.includes('--allow-partial');
const SOURCES=[
 {name:'solo-presence',mode:'solo',rows:['idle_breathe','sniff','listen','roar']},
 {name:'solo-motion',mode:'solo',rows:['claw_scrape','tail_sweep','shake','stretch']},
 {name:'solo-care',mode:'solo',rows:['eat','drink','curl_sleep','wake']},
 {name:'solo-travel',mode:'solo',rows:['pounce','stalk','climb','swim']},
 {name:'pair-feed',mode:'pair',rows:['feed_offer','feed_toss','feed_guard','feed_tease']},
 {name:'pair-duel',mode:'pair',rows:['ai_push','ai_burst','omega_dodge','standoff']},
 {name:'pair-chase',mode:'pair',rows:['chase','chase_reverse','corner_escape','leap_evade']},
 {name:'pair-social',mode:'pair',rows:['scent_ai','inspect_claw','sit_near','farewell']}
];
const HEIGHTS={idle_breathe:260,sniff:252,listen:260,roar:325,claw_scrape:252,tail_sweep:255,shake:260,stretch:290,
 eat:235,drink:225,curl_sleep:185,wake:255,pounce:215,stalk:215,climb:330,swim:210};
const LOOP=new Set(['idle_breathe','sniff','listen','stalk','swim','chase','chase_reverse','scent_ai','sit_near']);

function inside(cell,x,y){return !cell?.leftByY||(x>=cell.leftByY[y-cell.y]&&x<cell.rightByY[y-cell.y]);}
function bounds(image,threshold,region,owner){
 const r=region||{x:0,y:0,w:image.width,h:image.height};let left=r.x+r.w,right=-1,top=r.y+r.h,bottom=-1,count=0;
 for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){
  if(!inside(owner||r,x,y))continue;
  if(image.data[(y*image.width+x)*4+3]<=threshold)continue;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++;
 }
 if(!count)throw new Error('A source cell has no complete visible drawing.');
 return {x:left,y:top,w:right-left+1,h:bottom-top+1,right,bottom,count};
}
function gutterCuts(image,axis,region){
 const n=axis==='x'?image.width:image.height,occupancy=new Uint32Array(n);
 const firstY=region?.y||0,lastY=region?region.y+region.h:image.height;
 for(let y=firstY;y<lastY;y++)for(let x=0;x<image.width;x++)if(image.data[(y*image.width+x)*4+3]>32)occupancy[axis==='x'?x:y]++;
 const gaps=[];
 for(let start=0;start<n;){
  if(occupancy[start]){start++;continue;}
  let end=start+1;while(end<n&&!occupancy[end])end++;
  if(end-start>=3)gaps.push({start,end,center:Math.round((start+end)/2)});start=end;
 }
 const cuts=[0];
 for(let i=1;i<4;i++){
  const target=n*i/4,candidates=gaps.filter(g=>Math.abs(g.center-target)<=n/4*.32);
  candidates.sort((a,b)=>Math.abs(a.center-target)-Math.abs(b.center-target));
  if(!candidates.length)throw new Error(`No safe transparent ${axis} gutter near cell ${i}; inspect this source before cutting.`);
  cuts.push(candidates[0].center);
 }
 cuts.push(n);if(cuts.some((x,i)=>i&&x<=cuts[i-1]))throw new Error('Invalid source gutter order.');return cuts;
}
function transparentSeam(image,y,h,target){
 const radius=Math.ceil(image.width/4*.26),lo=Math.max(2,Math.floor(target-radius)),hi=Math.min(image.width-2,Math.ceil(target+radius)),n=hi-lo+1;
 const parents=new Int16Array(n*h);parents.fill(-1);let previous=new Float64Array(n);previous.fill(Infinity);
 const clear=(x,yy)=>image.data[(yy*image.width+x-1)*4+3]<=16&&image.data[(yy*image.width+x)*4+3]<=16;
 for(let row=0;row<h;row++){
  const current=new Float64Array(n);current.fill(Infinity);
  for(let i=0;i<n;i++){
   if(!clear(lo+i,y+row))continue;
   const centerCost=Math.abs(lo+i-target)*.015;
   if(row===0){current[i]=centerCost;continue;}
   for(let from=Math.max(0,i-1);from<=Math.min(n-1,i+1);from++){
    const cost=previous[from]+Math.abs(i-from)*.15+centerCost;
    if(cost<current[i]){current[i]=cost;parents[row*n+i]=from;}
   }
  }
  previous=current;
 }
 let index=0;for(let i=1;i<n;i++)if(previous[i]<previous[index])index=i;
 if(!Number.isFinite(previous[index]))throw new Error('No continuous transparent gutter near x='+target+' in source row '+y+'.');
 const seam=new Int32Array(h);
 for(let row=h-1;row>=0;row--){seam[row]=lo+index;if(row)index=parents[row*n+index];}
 return seam;
}
function rowCells(image,row,yCuts,entry){
 const y=yCuts[row],h=yCuts[row+1]-y;let xCuts=entry.xCutsByRow?.[row]||entry.xCuts;
 if(!xCuts){try{xCuts=gutterCuts(image,'x',{y,h});}catch(error){}}
 const boundaries=xCuts?xCuts.map(x=>new Int32Array(h).fill(x)):
  [new Int32Array(h),...Array.from({length:3},(_,i)=>transparentSeam(image,y,h,image.width*(i+1)/4)),new Int32Array(h).fill(image.width)];
 const cells=[];
 for(let col=0;col<4;col++){
  const leftByY=boundaries[col],rightByY=boundaries[col+1];
  for(let yy=0;yy<h;yy++)if(leftByY[yy]>=rightByY[yy])throw new Error('Transparent source gutters crossed.');
  const x=Math.min(...leftByY),right=Math.max(...rightByY);
  cells.push({x,y,w:right-x,h,leftByY,rightByY});
 }
 return {cells,report:xCuts||boundaries.map(b=>({min:Math.min(...b),max:Math.max(...b),transparentSeam:true}))};
}
function completeBodyBounds(image,cell){
 // Measurement only: the complete pair image is still copied intact. Separated
 // airborne Ai must not borrow the grounded monster's claws for her hit box.
 const seen=new Uint8Array(image.width*cell.h),components=[];
 const visible=(x,y)=>x>=cell.x&&x<cell.x+cell.w&&y>=cell.y&&y<cell.y+cell.h&&inside(cell,x,y)&&image.data[(y*image.width+x)*4+3]>32;
 for(let y=cell.y;y<cell.y+cell.h;y++)for(let x=cell.x;x<cell.x+cell.w;x++){
  const key=(y-cell.y)*image.width+x;if(seen[key]||!visible(x,y))continue;
  const queue=[key];seen[key]=1;let left=x,right=x,top=y,bottom=y,count=0;
  for(let i=0;i<queue.length;i++){
   const current=queue[i],xx=current%image.width,yy=Math.floor(current/image.width)+cell.y;
   left=Math.min(left,xx);right=Math.max(right,xx);top=Math.min(top,yy);bottom=Math.max(bottom,yy);count++;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue;const nx=xx+dx,ny=yy+dy,nkey=(ny-cell.y)*image.width+nx;
    if(visible(nx,ny)&&!seen[nkey]){seen[nkey]=1;queue.push(nkey);}
   }
  }
  if(count>200)components.push({x:left,y:top,w:right-left+1,h:bottom-top+1,right,bottom,count});
 }
 return components.sort((a,b)=>b.count-a.count);
}
function extract(source,image,row,col,cell){
 const visible=bounds(image,32,cell),soft=bounds(image,16,cell),padding=6;
 const crop={x:Math.max(cell.x,soft.x-padding),y:Math.max(cell.y,soft.y-padding)};
 crop.w=Math.min(cell.x+cell.w,soft.right+1+padding)-crop.x;
 crop.h=Math.min(cell.y+cell.h,soft.bottom+1+padding)-crop.y;
 const anchor={x:Math.round(visible.x+visible.w/2),y:visible.bottom+1};
 let ai=null,omega=visible;
 if(source.mode==='pair'){
  // The authored human is on the left, the much wider monster on the right.
  // Overlapping hit boxes retain extended offering hands without cutting images.
  const split=Math.round(visible.x+visible.w*.35),overlap=Math.round(visible.w*.05);
  ai=bounds(image,32,{x:visible.x,y:visible.y,w:split+overlap-visible.x,h:visible.h},cell);
  omega=bounds(image,32,{x:split-overlap,y:visible.y,w:visible.right+1-split+overlap,h:visible.h},cell);
  if(source.rows[row]==='leap_evade'){
   const bodies=completeBodyBounds(image,cell),human=bodies.find(b=>b.x+b.w/2<visible.x+visible.w*.48),monster=bodies.find(b=>b!==human&&b.x+b.w/2>visible.x+visible.w*.38);
   if(!human||!monster)throw new Error('Could not measure the two complete leap-evade bodies safely.');
   ai=human;omega=monster;
  }
  // The monster is much wider than the human. Actor-center midpoint preserves
  // their world positions; the union midpoint would shift Ai into the left pool.
  anchor.x=Math.round((ai.x+ai.w/2+omega.x+omega.w/2)/2);
 }
 return {source:source.name,mode:source.mode,image,row,col,cell,visible,crop,anchor,ai,omega};
}
function localBox(b,crop,offset){return {x:b.x-crop.x+offset.x,y:b.y-crop.y+offset.y,width:b.w,height:b.h};}
async function packType(type,cells){
 if(['pounce','chase','chase_reverse'].includes(type)){
  // This row already contains a genuinely airborne drawing. Keep its original
  // distance above the shared source ground rather than dropping it to the floor.
  const ground=Math.max(...cells.map(f=>f.visible.bottom+1));
  for(const cell of cells)cell.anchor.y=ground;
 }
 const left=Math.max(...cells.map(f=>f.anchor.x-f.crop.x)),right=Math.max(...cells.map(f=>f.crop.x+f.crop.w-f.anchor.x));
 const above=Math.max(...cells.map(f=>f.anchor.y-f.crop.y)),below=Math.max(...cells.map(f=>f.crop.y+f.crop.h-f.anchor.y));
 const fw=left+right,fh=above+below,packed={width:fw*cells.length,height:fh,data:Buffer.alloc(fw*cells.length*fh*4)},frames=[],hashes=new Set();
 let clipped=0;
 for(const [i,f]of cells.entries()){
  const px=i*fw,offset={x:left-(f.anchor.x-f.crop.x),y:above-(f.anchor.y-f.crop.y)},raw=Buffer.alloc(f.crop.w*f.crop.h*4);
  for(let y=0;y<f.crop.h;y++)for(let x=0;x<f.crop.w;x++){
   const sourceX=f.crop.x+x,sourceY=f.crop.y+y,si=(sourceY*f.image.width+sourceX)*4,di=((offset.y+y)*packed.width+px+offset.x+x)*4,ri=(y*f.crop.w+x)*4;
   if(!inside(f.cell,sourceX,sourceY))continue;
   const alpha=f.image.data[si+3];
   for(let c=0;c<4;c++)packed.data[di+c]=raw[ri+c]=alpha===0&&c<3?0:f.image.data[si+c];
  }
  for(let y=f.cell.y;y<f.cell.y+f.cell.h;y++)for(let x=f.cell.x;x<f.cell.x+f.cell.w;x++){
   if(!inside(f.cell,x,y))continue;
   if(x>=f.crop.x&&x<f.crop.x+f.crop.w&&y>=f.crop.y&&y<f.crop.y+f.crop.h)continue;
   if(f.image.data[(y*f.image.width+x)*4+3]>16)clipped++;
  }
  const hash=crypto.createHash('sha256').update(raw).digest('hex');
  if(hashes.has(hash))throw new Error('Repeated source art in '+type+' frame '+i);hashes.add(hash);
  const omega=localBox(f.omega,f.crop,offset),ai=f.ai?localBox(f.ai,f.crop,offset):null;
  frames.push({sourceCell:f.source+':'+f.row+':'+f.col,x:px,y:0,w:fw,h:fh,anchorX:left,anchorY:above,omega,
   omegaHead:{x:Math.round(omega.x+omega.width*(type==='chase_reverse'?.75:.25)),y:Math.round(omega.y+omega.height*.28)},
   ...(ai?{ai,aiHead:{x:Math.round(ai.x+ai.width*.40),y:Math.round(ai.y+ai.height*.17)}}:{})});
 }
 if(clipped)throw new Error('Clipped visible Omega source pixels: '+type);
 const mode=cells[0].mode,referenceHeight=Math.max(...cells.map(f=>f.omega.h));
 const aiReferenceHeight=mode==='pair'?Math.max(...cells.map(f=>f.ai.h)):null;
 let scale=mode==='pair'?224/aiReferenceHeight:(HEIGHTS[type]||260)/referenceHeight;
 scale=Math.min(scale,(mode==='pair'?650:440)/fw,420/fh);
 const png=await sharp(packed.data,{raw:{width:packed.width,height:packed.height,channels:4}}).png({compressionLevel:9,adaptiveFiltering:true,palette:false}).toBuffer();
 const decoded=PNG.sync.read(png);
 if(decoded.width!==packed.width||decoded.height!==packed.height||!decoded.data.equals(packed.data))throw new Error('Lossless pixel verification failed for '+type);
 fs.writeFileSync(path.join(outputDir,type+'.png'),png);
 return {definition:{src:'assets/companions/omega-v3/'+type+'.png',mode,scale,targetHeight:referenceHeight*scale,referenceHeight,
  ...(aiReferenceHeight?{aiReferenceHeight}:{}),nativeFacing:type==='chase_reverse'?1:-1,omegaSide:'right',fps:mode==='pair'?4:3.5,loop:LOOP.has(type),frames},
  report:{type,mode,frames:cells.length,width:packed.width,height:packed.height,referenceHeight,aiReferenceHeight,scale,
   renderedWidth:fw*scale,renderedHeight:fh*scale,omegaHeight:referenceHeight*scale,aiHeight:aiReferenceHeight?aiReferenceHeight*scale:null,
   bytes:png.length,sha256:crypto.createHash('sha256').update(png).digest('hex')}};
}
async function main(){
 fs.mkdirSync(outputDir,{recursive:true});const grouped=new Map(),sources=[],missing=[];
 for(const source of SOURCES){
  const setting=config[source.name],entry=typeof setting==='string'?{file:setting}:setting;
  if(!entry?.file){missing.push(source.name);continue;}
  const file=path.isAbsolute(entry.file)?entry.file:path.join(sourceDir,entry.file);
  if(!fs.existsSync(file)){missing.push(source.name);continue;}
  const image=PNG.sync.read(fs.readFileSync(file)),yCuts=entry.yCuts||gutterCuts(image,'y'),xCutsByRow=[];
  if(yCuts.length!==5||yCuts[4]!==image.height)throw new Error('Source dimensions changed: '+source.name);
  for(let row=0;row<4;row++){
   const cuts=rowCells(image,row,yCuts,entry);xCutsByRow.push(cuts.report);
   for(let col=0;col<4;col++){
    const type=source.rows[row];if(!grouped.has(type))grouped.set(type,[]);grouped.get(type).push(extract(source,image,row,col,cuts.cells[col]));
   }
  }
  sources.push({source:source.name,width:image.width,height:image.height,xCutsByRow,yCuts});
 }
 if(missing.length&&!partial)throw new Error('Missing Omega source sheets: '+missing.join(', '));
 const manifest={},reports=[];
 for(const [type,cells]of grouped){const result=await packType(type,cells);manifest[type]=result.definition;reports.push(result.report);}
 const sourceCells=Object.values(manifest).flatMap(def=>def.frames.map(frame=>frame.sourceCell));
 if(new Set(sourceCells).size!==sourceCells.length)throw new Error('A generated Omega source cell was reused.');
 if(!partial&&(reports.length!==32||sourceCells.length!==128))throw new Error('Expected32 complete Omega actions and128 distinct source frames.');
 fs.writeFileSync(manifestPath,'/* Complete illustrated Omega frames; losslessly cropped at transparent gutters.\n'+
  '   Every frame is one intact source drawing. Generated by tools/pack-omega-sprites.cjs. */\n'+
  '(function(){\n\'use strict\';\nwindow.CityOmegaSpriteFrames='+JSON.stringify(manifest,null,1)+';\n})();\n');
 process.stdout.write(JSON.stringify({sources,types:reports.length,frames:sourceCells.length,bytes:reports.reduce((n,r)=>n+r.bytes,0),missing,reports},null,2)+'\n');
}
main().catch(error=>{process.stderr.write(error.stack+'\n');process.exitCode=1;});
