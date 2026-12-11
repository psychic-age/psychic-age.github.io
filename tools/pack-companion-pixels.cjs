#!/usr/bin/env node
'use strict';
// Newly authored pixel-cluster sheets are measured once per source sheet, sampled
// once with nearest-neighbor into a logical pixel grid: ward2x, sewer1x.
// No old illustrations, body parts, eye patches, palettes or synthetic poses are used.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function dependency(name){try{return require(name);}catch(e){return require(require.resolve(name,{paths:[process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean)}));}}
const {PNG}=dependency('pngjs'),sharp=dependency('sharp');
const project=path.resolve(__dirname,'..'),args=process.argv.slice(2),option=(key,fallback)=>{const i=args.indexOf(key);return i<0?fallback:args[i+1];};
const outputProject=path.resolve(option('--output',project));
const sourceConfig=JSON.parse(fs.readFileSync(option('--sources',path.join(__dirname,'companion-pixel-refresh-sources.json')),'utf8'));
const sourceDir=path.resolve(project,sourceConfig.sourceDir||'../generated_images');
const partial=args.includes('--allow-partial');
const overridesFile=path.join(__dirname,'companion-pixel-pack-overrides.json');
const overrides=fs.existsSync(overridesFile)?JSON.parse(fs.readFileSync(overridesFile,'utf8')):{};
const baseNames=['idle_forward','idle_left','idle_right','idle_blink','walk1','walk2','walk3','walk4','sit_forward','sit_left','sit_right','sit_blink','idle_up','idle_down','sit_down','sleep'];
const loops=new Set(['idle_breathe','sniff','listen','stalk','swim','chase','chase_reverse','scent_ai','sit_near','listen_wall']);
const dirs={ward:'ward-v8',omega:'omega-v4',actors:'actors-v8'};
const median=values=>{const a=[...values].sort((x,y)=>x-y);return a[Math.floor(a.length/2)];};
function phaseMap(type,count){
 const map={reach:0,touch:1,hold:2,squeeze:2,sway:2,release:3,prepare:0,support:1,tourniquet:1,clean:1,insert:1,draw:2,withdraw:2,press:2,wrap:2};
 if(type==='blood_draw')return {...map,prepare:0,support:1,tourniquet:1,clean:2,insert:3,draw:4,withdraw:5,press:6,wrap:7,hold:7,squeeze:7,sway:7,release:7};
 if(type==='bandage')return {...map,press:1};
 if(type==='balance_support')return {...map,reach:[0,1,2,3],touch:[4,5,6,7],hold:[8,9,10,11],support:[8,9,10,11],squeeze:[8,9,10,11],sway:[8,9,10,11],release:[12,13,14,15]};
 if(count===8)return {reach:[0,1],touch:[2,3],hold:4,squeeze:4,sway:4,release:[5,6,7],prepare:0,support:2,tourniquet:2,clean:2,insert:2,draw:4,withdraw:4,press:4,wrap:4};
 return map;
}
function inside(cell,x,y){return (!cell?.leftByY||(x>=cell.leftByY[y-cell.y]&&x<cell.rightByY[y-cell.y]))&&(!cell?.topByX||(y>=cell.topByX[x]&&y<cell.bottomByX[x]));}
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
 for(let y=firstY;y<lastY;y++)for(let x=0;x<image.width;x++)if(inside(region,x,y)&&image.data[(y*image.width+x)*4+3]>32)occupancy[axis==='x'?x:y]++;
 const gaps=[];
 for(let start=0;start<n;){
  if(occupancy[start]){start++;continue;}
  let end=start+1;while(end<n&&!occupancy[end])end++;
  if(end-start>=2)gaps.push({start,end,center:Math.round((start+end)/2)});start=end;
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
function transparentSeam(image,y,h,target,owner){
 const radius=Math.ceil(image.width/4*.26),lo=Math.max(2,Math.floor(target-radius)),hi=Math.min(image.width-2,Math.ceil(target+radius)),n=hi-lo+1;
 const parents=new Int16Array(n*h);parents.fill(-1);let previous=new Float64Array(n);previous.fill(Infinity);
 const clear=(x,yy)=>(!inside(owner,x-1,yy)||image.data[(yy*image.width+x-1)*4+3]<=16)&&(!inside(owner,x,yy)||image.data[(yy*image.width+x)*4+3]<=16);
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
function rowBands(image,entry){
 let cuts=entry.yCuts;
 if(!cuts){try{cuts=gutterCuts(image,'y');}catch(error){}}
 let boundaries;
 if(cuts)boundaries=cuts.map(y=>new Int32Array(image.width).fill(y));
 else{
  // A short shoe and the next row's hair can overlap in Y while remaining
  // separated in X. Transpose only the analysis buffer to find a transparent
  // seam; original source RGBA is still sampled without any pixel edits.
  const transposed={width:image.height,height:image.width,data:Buffer.alloc(image.data.length)};
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++)transposed.data[(x*image.height+y)*4+3]=image.data[(y*image.width+x)*4+3];
  boundaries=[new Int32Array(image.width),...Array.from({length:3},(_,i)=>transparentSeam(transposed,0,transposed.height,image.height*(i+1)/4)),new Int32Array(image.width).fill(image.height)];
 }
 const bands=[];
 for(let row=0;row<4;row++){
  const topByX=boundaries[row],bottomByX=boundaries[row+1];for(let x=0;x<image.width;x++)if(topByX[x]>=bottomByX[x])throw new Error('Transparent row gutters crossed.');
  const y=Math.min(...topByX),bottom=Math.max(...bottomByX);bands.push({y,h:bottom-y,topByX,bottomByX});
 }
 return {bands,report:cuts||boundaries.map(b=>({min:Math.min(...b),max:Math.max(...b),transparentSeam:true}))};
}
function rowCells(image,row,rows,entry){
 const owner=Array.isArray(rows)?{y:rows[row],h:rows[row+1]-rows[row]}:rows.bands[row],{y,h}=owner;let xCuts=entry.xCutsByRow?.[row]||entry.xCuts;
 if(!xCuts){try{xCuts=gutterCuts(image,'x',owner);}catch(error){}}
 const boundaries=xCuts?xCuts.map(x=>new Int32Array(h).fill(x)):
  [new Int32Array(h),...Array.from({length:3},(_,i)=>transparentSeam(image,y,h,image.width*(i+1)/4,owner)),new Int32Array(h).fill(image.width)];
 const cells=[];
 for(let col=0;col<4;col++){
  const leftByY=boundaries[col],rightByY=boundaries[col+1];
  for(let yy=0;yy<h;yy++)if(leftByY[yy]>=rightByY[yy])throw new Error('Transparent source gutters crossed.');
  const x=Math.min(...leftByY),right=Math.max(...rightByY);
  cells.push({x,y,w:right-x,h,leftByY,rightByY,topByX:owner.topByX,bottomByX:owner.bottomByX});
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
function measuredColorBounds(image,cell,region,predicate,padding=3){
 // Hitbox/anchor measurement only. These labels never mask, recolor, slice or
 // render a character. Every production frame still contains its complete PNG.
 let left=Infinity,right=-1,top=Infinity,bottom=-1,count=0;
 for(let y=region.y;y<region.y+region.h;y++)for(let x=region.x;x<region.x+region.w;x++){
  if(!inside(cell,x,y))continue;const i=(y*image.width+x)*4;
  if(image.data[i+3]<=32||!predicate(image.data[i],image.data[i+1],image.data[i+2]))continue;
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++;
 }
 if(count<30)return null;
 left=Math.max(region.x,left-padding);right=Math.min(region.x+region.w-1,right+padding);top=Math.max(region.y,top-padding);bottom=Math.min(region.y+region.h-1,bottom+padding);
 return {x:left,y:top,w:right-left+1,h:bottom-top+1,right,bottom,count};
}
function extract(source,image,row,col,cell){
 const visible=bounds(image,32,cell),soft=bounds(image,16,cell),padding=6;
 const crop={x:Math.max(cell.x,soft.x-padding),y:Math.max(cell.y,soft.y-padding)};
 crop.w=Math.min(cell.x+cell.w,soft.right+1+padding)-crop.x;
 crop.h=Math.min(cell.y+cell.h,soft.bottom+1+padding)-crop.y;
 const anchor={x:Math.round(visible.x+visible.w/2),y:visible.bottom+1};
 let ai=null,omega=visible,aiMeasured=false;
 if(source.mode==='pair'){
  // The authored human is on the left, the much wider monster on the right.
  // Overlapping hit boxes retain extended offering hands without cutting images.
  const split=Math.round(visible.x+visible.w*(source.group==='ward'?.50:.35)),overlap=Math.round(visible.w*.05);
  ai=bounds(image,32,{x:visible.x,y:visible.y,w:split+overlap-visible.x,h:visible.h},cell);
  omega=bounds(image,32,{x:split-overlap,y:visible.y,w:visible.right+1-split+overlap,h:visible.h},cell);
  if(source.group==='omega-pair'){
   const bodies=completeBodyBounds(image,cell),human=bodies.find(b=>b.x+b.w/2<visible.x+visible.w*.35&&b.h>visible.h*.15),monster=bodies.find(b=>b!==human&&(human||b.x>=visible.x+visible.w*.15)&&b.x+b.w/2>visible.x+visible.w*.4);
   const aiRegion={x:visible.x,y:visible.y,w:Math.max(1,Math.round(visible.w*.25)),h:visible.h},monsterX=Math.round(visible.x+visible.w*.18),monsterRegion={x:monsterX,y:visible.y,w:visible.right+1-monsterX,h:visible.h};
   if(human){ai=human;aiMeasured=true;}else ai=measuredColorBounds(image,cell,aiRegion,(r,g,b)=>r>135&&g>118&&r>=b-8)||bounds(image,32,aiRegion,cell);
   if(monster)omega=monster;else omega=measuredColorBounds(image,cell,monsterRegion,(r,g,b)=>r<195&&g>=r-6&&b>=r-4&&b>=g-8,6)||omega;
   if(source.rows?.[row]==='leap_evade'&&(!human||!monster))throw new Error('Could not measure the two complete leap-evade bodies safely.');
  }
  // The monster is much wider than the human. Actor-center midpoint preserves
  // their world positions; the union midpoint would shift Ai into the left pool.
  anchor.x=Math.round((ai.x+ai.w/2+omega.x+omega.w/2)/2);
 }
 return {source:source.name,mode:source.mode,image,row,col,cell,visible,crop,anchor,ai,omega,aiMeasured};
}
function localBox(b,crop,offset){return {x:b.x-crop.x+offset.x,y:b.y-crop.y+offset.y,width:b.w,height:b.h};}

function reference(source,cells,setting){
 const group=source.group;let height,target;
 if(group==='ai-base'||group==='ed-base'){
  height=median(cells.slice(0,4).map(c=>c.body.h));target=group==='ai-base'?116:128;
 }else if(group==='ai-solo'||group==='ed-solo'){
  height=median(cells.slice(0,4).map(c=>c.body.h));target=group==='ai-solo'?116:128;
 }else if(group==='ward'){
  const heights=cells.map(c=>c.omega.h).sort((a,b)=>a-b);height=heights[Math.floor(heights.length*.70)];target=128;
 }else if(group==='omega-pair'){
  const measured=cells.slice(0,4).filter(c=>c.aiMeasured);height=median((measured.length?measured:cells.slice(0,4)).map(c=>c.ai.h));target=112;
 }else{
  height=median(cells.slice(0,4).map(c=>c.body.h));target=source.name==='omega-travel'?190:source.name==='omega-care'?207:224;
 }
 if(Number.isInteger(setting.referenceCell)){
  const cell=cells[setting.referenceCell];if(!cell)throw new Error('Invalid reviewed referenceCell for '+source.name);
  height=cell.body?.h||cell.ai?.h||cell.omega.h;
 }
 height=setting.referenceHeight||height;target=setting.logicalHeight||target;
 if(!(height>0&&target>0))throw new Error('No trustworthy body-size reference for '+source.name);
 return {height,target,factor:target/height};
}
function mappedBox(box,anchor,left,above,factor){
 const x=Math.floor(left+(box.x-anchor.x)*factor),y=Math.floor(above+(box.y-anchor.y)*factor);
 return {x,y,width:Math.ceil(left+(box.x+box.w-anchor.x)*factor)-x,height:Math.ceil(above+(box.y+box.h-anchor.y)*factor)-y};
}
function humanHead(cell){
 const b=cell.body;
 return bounds(cell.image,64,{x:b.x,y:b.y,w:b.w,h:Math.max(1,Math.ceil(b.h*.30))},cell.cell);
}
function alignHumanAnchors(source,cells,ref,biases){
 if(!['ai-base','ed-base','ai-solo','ed-solo'].includes(source.group))return;
 const kind=source.group.startsWith('ai-')?'one':'eddie';
 if(source.group.endsWith('-base')){
  // Keep the approved base stance as the reference for later complete-body
  // clips. Tables, sinks and carried linen must not push the actor sideways.
  biases[kind]=median(cells.slice(0,4).map(c=>{const head=humanHead(c);return (c.anchor.x-head.x-head.w/2)*ref.factor;}));
  return;
 }
 for(const c of cells){
  const head=humanHead(c),center=head.x+head.w/2;
  c.anchor.x=Math.round(center+(biases[kind]||0)/ref.factor);
  // This box is interaction metadata only. The full PNG, including its props,
  // is sampled and drawn intact. Do not let a nearby table become a body button.
  const left=Math.max(c.body.x,Math.floor(center-head.w*.8)),right=Math.min(c.body.right+1,Math.ceil(center+head.w*.8));
  c.body={...c.body,x:left,w:right-left,right:right-1};
  c.head={x:center,y:head.y+head.h*.6};
 }
}
async function pack(type,cells){
 const source=cells[0].record,group=source.group,ref=cells[0].ref,isBase=group.endsWith('-base'),isHuman=isBase||group==='ai-solo'||group==='ed-solo',isWard=group==='ward',isOmega=group.startsWith('omega-'),pixelScale=isOmega?1:2;
 if(['pounce','chase','chase_reverse','leap_evade'].includes(type)){
  const grounds=new Map();for(const c of cells)grounds.set(c.source,Math.max(grounds.get(c.source)||0,c.visible.bottom+1-c.cell.y));
  for(const c of cells)c.anchor.y=c.cell.y+grounds.get(c.source);
 }
 const left=Math.ceil(Math.max(...cells.map(c=>(c.anchor.x-c.crop.x)*c.ref.factor))),right=Math.ceil(Math.max(...cells.map(c=>(c.crop.x+c.crop.w-c.anchor.x)*c.ref.factor)));
 const above=Math.ceil(Math.max(...cells.map(c=>(c.anchor.y-c.crop.y)*c.ref.factor))),below=Math.ceil(Math.max(...cells.map(c=>(c.crop.y+c.crop.h-c.anchor.y)*c.ref.factor)));
 const fw=left+right,fh=above+below,cols=Math.min(4,cells.length),rows=Math.ceil(cells.length/cols);
 if(fw*pixelScale>788||fh*pixelScale>452)throw new Error('Logical frame '+type+' is too large at'+pixelScale+'x ('+fw+'x'+fh+'); inspect sheet reference rather than fractionally shrinking it.');
 const output={width:fw*cols,height:fh*rows,data:Buffer.alloc(fw*cols*fh*rows*4)},frames=[],hashes=[];
 let sampled=0;
 for(const[i,c]of cells.entries()){
  const px=i%cols*fw,py=Math.floor(i/cols)*fh,raw=Buffer.alloc(fw*fh*4),factor=c.ref.factor;
  for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
   const sx=Math.floor(c.anchor.x+(x-left+.5)/factor),sy=Math.floor(c.anchor.y+(y-above+.5)/factor);
   if(sx<c.crop.x||sx>=c.crop.x+c.crop.w||sy<c.crop.y||sy>=c.crop.y+c.crop.h||!inside(c.cell,sx,sy))continue;
   const si=(sy*c.image.width+sx)*4,di=((py+y)*output.width+px+x)*4,ri=(y*fw+x)*4,alpha=c.image.data[si+3];
   for(let channel=0;channel<4;channel++)raw[ri+channel]=output.data[di+channel]=alpha===0&&channel<3?0:c.image.data[si+channel];
   if(alpha>16)sampled++;
  }
  hashes.push(crypto.createHash('sha256').update(raw).digest('hex'));
  const frame={sourceCell:c.source+':'+c.row+':'+c.col,sourceFrame:c.order,sourceSamplingFactor:factor,x:px,y:py,w:fw,h:fh,anchorX:left,anchorY:above};
  if(isHuman){
   frame.body=mappedBox(c.body,c.anchor,left,above,factor);
   frame.head=c.head?{x:Math.round(left+(c.head.x-c.anchor.x)*factor),y:Math.round(above+(c.head.y-c.anchor.y)*factor)}:{x:Math.round(frame.body.x+frame.body.width*.52),y:Math.round(frame.body.y+frame.body.height*.18)};
   frame.hands={x:Math.round(frame.body.x+frame.body.width*.66),y:Math.round(frame.body.y+frame.body.height*.63)};
   if(isBase)frame.pose=baseNames[i];
  }else{
   const other=mappedBox(c.omega,c.anchor,left,above,factor);
   if(c.ai)frame.ai=mappedBox(c.ai,c.anchor,left,above,factor);
   if(isWard){frame.eddie=other;frame.hands={x:Math.round((frame.ai.x+frame.ai.width+other.x)/2),y:Math.round(above-other.height*.38)};frame.hug={x:Math.round(other.x+other.width*.45),y:Math.round(other.y+other.height*.62)};}
   else{frame.omega=other;frame.omegaHead={x:Math.round(other.x+other.width*(type==='chase_reverse'?.75:.25)),y:Math.round(other.y+other.height*.27)};if(frame.ai)frame.aiHead={x:Math.round(frame.ai.x+frame.ai.width*.45),y:Math.round(frame.ai.y+frame.ai.height*.17)};}
  }
  frames.push(frame);
 }
 const directory=isHuman?dirs.actors:isWard?dirs.ward:dirs.omega;
 const filename=isBase?(group==='ai-base'?'ai-base':'ed-base'):type;
 const relative='assets/companions/'+directory+'/'+filename+'.png',absolute=path.join(outputProject,relative);
 fs.mkdirSync(path.dirname(absolute),{recursive:true});
 const png=await sharp(output.data,{raw:{width:output.width,height:output.height,channels:4}}).png({compressionLevel:9,adaptiveFiltering:true,palette:false}).toBuffer();
 const decoded=PNG.sync.read(png);if(!decoded.data.equals(output.data))throw new Error('Logical PNG pixels changed during lossless encoding.');fs.writeFileSync(absolute,png);
 const sourceSampling=Object.fromEntries(cells.map(c=>[c.source,{sourceReferenceHeight:c.ref.height,logicalReferenceHeight:c.ref.target,factor:c.ref.factor,...(c.ref.referenceSheet?{referenceSheet:c.ref.referenceSheet}:{})}]));
 const definition={src:relative,logicalPixelScale:pixelScale,sourceReferenceHeight:ref.height,logicalReferenceHeight:ref.target,sourceSamplingFactor:ref.factor,sourceSampling,frames};
 if(isHuman){definition.nativeFacing=1;definition.fps=cells.length>4&&!isBase?8:4;definition.loop=true;if(isBase)definition.poseMap=Object.fromEntries(baseNames.map((name,index)=>[name,index]));}
 else if(isWard){definition.aiSide='left';definition.fps=cells.length===8&&type!=='blood_draw'?5:2.5;definition.phaseMap=phaseMap(type,cells.length);}
 else{definition.mode=group==='omega-pair'?'pair':'solo';definition.nativeFacing=type==='chase_reverse'?1:-1;definition.omegaSide='right';definition.loop=loops.has(type);definition.fps=cells.length>4?8:4;}
 return {definition,report:{type,source:source.name,sources:Object.keys(sourceSampling),group,frames:frames.length,logicalFrame:[fw,fh],pixelScale,reference:ref,sourceSampling,bytes:png.length,decodedRGBABytes:output.width*output.height*4,visibleLogicalPixels:sampled,uniqueSampledFrames:new Set(hashes).size,sha256:crypto.createHash('sha256').update(png).digest('hex')}};
}
async function main(){
 const records=sourceConfig.images||[],ward={},omega={},humans={},reports=[],sourceReports=[],seenCells=new Set(),actorAnchorBias={},prepared=[],groups=new Map();
 for(const entry of records){
  const file=path.isAbsolute(entry.path)?entry.path:path.join(sourceDir,entry.path);if(!fs.existsSync(file)){if(partial)continue;throw new Error('Missing new authored source '+entry.name);}
  if(entry.cells&&(!Array.isArray(entry.cells)||entry.cells.length!==16))throw new Error(entry.name+': cells must describe all16 row-major source drawings.');
  if(entry.frameOrder&&(!Array.isArray(entry.frameOrder)||![4,16].includes(entry.frameOrder.length)))throw new Error(entry.name+': frameOrder must contain4 or16 final indices.');
  const setting=overrides[entry.name]||{},image=PNG.sync.read(fs.readFileSync(file)),source={...entry,mode:entry.group==='ward'||entry.group==='omega-pair'?'pair':'solo'};
  let rows;try{rows=rowBands(image,setting);}catch(error){throw new Error(entry.name+': '+error.message);}
  const cells=[],cutReports=[],localIndices=new Map();
  for(let row=0;row<4;row++){
   const cut=rowCells(image,row,rows,setting);cutReports.push(cut.report);
   for(let col=0;col<4;col++){
    const cell=extract(source,image,row,col,cut.cells[col]);cell.record=source;
    cell.body=source.mode==='solo'?(completeBodyBounds(image,cell.cell)[0]||cell.visible):null;
    const spec=entry.cells?.[row*4+col],isBase=source.group.endsWith('-base'),type=isBase?source.name:spec?.type||source.rows?.[row];
    if(typeof type!=='string'||!/^[a-z][a-z0-9_-]*$/.test(type))throw new Error(entry.name+': missing or unsafe action type for cell '+row+','+col);
    const automatic=localIndices.get(type)||0;
    const order=isBase?row*4+col:spec?.frame??entry.frameOrder?.[entry.frameOrder.length===4?col:row*4+col]??automatic;
    if(!Number.isInteger(order)||order<0)throw new Error(entry.name+': final frame numbers must be nonnegative integers.');
    cell.type=type;cell.order=order;localIndices.set(type,automatic+1);
    cells.push(cell);const key=source.name+':'+row+':'+col;if(seenCells.has(key))throw new Error('A source drawing was reused.');seenCells.add(key);
   }
  }
  prepared.push({source,entry,setting,image,cells,ref:reference(source,cells,setting),yCuts:rows.report,xCutsByRow:cutReports});
 }
 // Intermediate sheets inherit the base sheet's physical pixel magnification.
 // This keeps a kneeling or airborne in-between from being normalized upright.
 for(const item of prepared){
  const {entry,source,setting}=item,odd=entry.frameOrder?.length===4&&entry.frameOrder.every((n,i)=>n===i*2+1);
  const base=entry.referenceSheet?prepared.find(p=>p.source.name===entry.referenceSheet):odd?prepared.find(p=>p!==item&&p.source.group===source.group&&JSON.stringify(p.source.rows)===JSON.stringify(source.rows)&&p.entry.frameOrder?.every((n,i)=>n===i*2)):null;
  if(entry.referenceSheet&&!base)throw new Error(entry.name+': missing referenceSheet '+entry.referenceSheet);
  if(base&&!setting.referenceHeight&&!setting.logicalHeight&&!Number.isInteger(setting.referenceCell)){const ratio=item.image.height/base.image.height;item.ref={height:base.ref.height*ratio,target:base.ref.target,factor:base.ref.factor/ratio,referenceSheet:base.source.name};}
 }
 for(const item of [...prepared].sort((a,b)=>Number(b.source.group.endsWith('-base'))-Number(a.source.group.endsWith('-base')))){
  const {source,entry,image,cells,ref}=item;alignHumanAnchors(source,cells,ref,actorAnchorBias);
  for(const cell of cells){
   cell.ref=ref;const category=source.group==='ward'?'ward':source.group.startsWith('omega-')?'omega':source.group.startsWith('ai-')?'one':'eddie';
   const key=category+':'+(source.group.endsWith('-base')?'base':cell.type);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(cell);
  }
  sourceReports.push({name:source.name,group:source.group,path:entry.path,size:[image.width,image.height],reference:ref,yCuts:item.yCuts,xCutsByRow:item.xCutsByRow});
 }
 const expected=sourceConfig.expected||{};
 if(!partial&&((expected.sourceSheets&&prepared.length!==expected.sourceSheets)||(expected.sourceFrames&&seenCells.size!==expected.sourceFrames)))throw new Error('Expected '+expected.sourceSheets+' authored source sheets /'+expected.sourceFrames+' complete drawings; received '+prepared.length+'/'+seenCells.size+'.');
 if(!prepared.length)throw new Error('No authored source sheets were supplied.');
 for(const cells of groups.values()){
  cells.sort((a,b)=>a.order-b.order);const type=cells[0].type;
  for(let i=0;i<cells.length;i++){
   if(i&&cells[i].order===cells[i-1].order)throw new Error(type+': duplicate final frame '+cells[i].order+'.');
   if(!partial&&cells[i].order!==i)throw new Error(type+': missing final frame '+i+'.');
  }
 }
 for(const cells of groups.values()){
   const type=cells[0].type,source=cells[0].record,result=await pack(type,cells);reports.push(result.report);
   if(source.group==='ward')ward[type]=result.definition;
   else if(source.group.startsWith('omega-'))omega[type]=result.definition;
   else{const kind=source.group.startsWith('ai-')?'one':'eddie';if(!humans[kind])humans[kind]={clips:{}};if(source.group.endsWith('-base'))humans[kind].base=result.definition;else humans[kind].clips[type]=result.definition;}
 }
 const manifests=[['companion-actor-sprite-frames.js','CityActorSpriteFrames',humans],['companion-ward-sprite-frames.js','CityWardSpriteFrames',ward],['companion-omega-sprite-frames.js','CityOmegaSpriteFrames',omega]];
 fs.mkdirSync(path.join(outputProject,'assets'),{recursive:true});
 for(const[file,key,value]of manifests)fs.writeFileSync(path.join(outputProject,'assets',file),'/* Authored complete pixel drawings. Ward2x, sewer1x; intermediate cells preserve source physical scale. */\n(function(){\n\'use strict\';\nwindow.'+key+'='+JSON.stringify(value,null,1)+';\n})();\n');
 const report={version:sourceConfig.version||9,sources:sourceReports,sourceSheets:sourceReports.length,sourceFrames:seenCells.size,wardTypes:Object.keys(ward).length,omegaTypes:Object.keys(omega).length,actorClips:Object.values(humans).reduce((n,a)=>n+(a.base?1:0)+Object.keys(a.clips).length,0),pngs:reports.length,bytes:reports.reduce((n,r)=>n+r.bytes,0),decodedRGBABytes:reports.reduce((n,r)=>n+r.decodedRGBABytes,0),reports};
 if(option('--report',''))fs.writeFileSync(option('--report',''),JSON.stringify(report,null,2));process.stdout.write(JSON.stringify(report,null,2)+'\n');
}
main().catch(error=>{process.stderr.write(error.stack+'\n');process.exitCode=1;});
