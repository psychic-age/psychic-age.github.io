/* CITYNET companion rooms v3. White ward, large chibi companions and neutral Edwin. */
(function(){
'use strict';
const width=800,height=464,TAU=Math.PI*2;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const stat=(v,f=65)=>clamp(finite(v,f),0,100);
const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
const backgrounds=new Map(),paths=new Map();

/* Scan-converted polygons and Bresenham lines keep every edge on the native pixel grid. */
function pixels(ctx,pts,color){
 if(pts.length<3)return;
 const p=pts.map(v=>[Math.round(v[0]),Math.round(v[1])]);
 let min=Infinity,max=-Infinity;for(const v of p){min=Math.min(min,v[1]);max=Math.max(max,v[1]);}
 min=Math.max(0,min);max=Math.min(height,max);ctx.fillStyle=color;
 for(let y=min;y<max;y++){
  const hits=[],scan=y+.5;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const a=p[j],b=p[i];
   if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))hits.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  hits.sort((a,b)=>a-b);
  for(let i=0;i+1<hits.length;i+=2){const x=Math.round(hits[i]),w=Math.round(hits[i+1])-x;if(w>0)ctx.fillRect(x,y,w,1);}
 }
}
function pixelLine(ctx,x0,y0,x1,y1,color,w=1){
 x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy;
 ctx.fillStyle=color;for(let n=0;n<1600;n++){
  ctx.fillRect(x0,y0,w,w);if(x0===x1&&y0===y1)break;const e=err*2;
  if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}
 }
}
function parsePath(d){
 if(paths.has(d))return paths.get(d);
 const t=d.match(/[a-zA-Z]|-?(?:\d*\.)?\d+/g)||[],out=[];let pts=[],x=0,y=0,sx=0,sy=0,cmd='',i=0;
 const push=()=>{if(pts.length){out.push(pts);pts=[];}};
 while(i<t.length){
  if(/[a-zA-Z]/.test(t[i])){cmd=t[i++];if(cmd==='z'||cmd==='Z'){x=sx;y=sy;push();continue;}}
  const rel=cmd===cmd.toLowerCase(),op=cmd.toUpperCase();
  if(op==='M'||op==='L'){const a=Number(t[i++]),b=Number(t[i++]);x=rel?x+a:a;y=rel?y+b:b;if(op==='M'){push();sx=x;sy=y;cmd=rel?'l':'L';}pts.push([x,y]);}
  else if(op==='H'){const a=Number(t[i++]);x=rel?x+a:a;pts.push([x,y]);}
  else if(op==='V'){const a=Number(t[i++]);y=rel?y+a:a;pts.push([x,y]);}
  else break;
 }
 push();paths.set(d,out);return out;
}
function brush(ctx,m=[1,0,0,1,0,0]){
 const point=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
 const p=(a,c)=>pixels(ctx,a.map(v=>point(v[0],v[1])),c);
 const r=(x,y,w,h,c)=>{
  if(!(w>0&&h>0))return;
  if(m[1]===0&&m[2]===0){const a=point(x,y),b=point(x+w,y+h);ctx.fillStyle=c;ctx.fillRect(Math.round(a[0]),Math.round(a[1]),Math.round(b[0])-Math.round(a[0]),Math.round(b[1])-Math.round(a[1]));}
  else p([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c);
 };
 const line=(x,y,xx,yy,c,w=1)=>{const a=point(x,y),b=point(xx,yy);pixelLine(ctx,a[0],a[1],b[0],b[1],c,Math.max(1,Math.round(w*Math.abs(m[0]))));};
 const path=(d,c,warp)=>{for(const a of parsePath(d))p(warp?a.map(v=>warp(v[0],v[1])):a,c);};
 const child=(x=0,y=0,sx=1,sy=sx,angle=0)=>{
  const c=Math.cos(angle),s=Math.sin(angle),a=c*sx,b=s*sx,cc=-s*sy,dd=c*sy;
  return brush(ctx,[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*cc+m[2]*dd,m[1]*cc+m[3]*dd,m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]);
 };
 const frame=(x,y,w,h,fill,border,hi)=>{r(x,y,w,h,border);r(x+1,y+1,w-2,h-2,fill);if(hi){r(x+1,y+1,w-2,1,hi);r(x+1,y+1,1,h-2,hi);}};
 return {ctx,r,p,line,path,child,frame};
}
function alpha(ctx,a,fn){ctx.save();ctx.globalAlpha=clamp(a,0,1);fn();ctx.restore();}
function clip(ctx,x,y,w,h,fn){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fn();ctx.restore();}
function surface(){
 try{if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(width,height);if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=width;c.height=height;return c;}}catch(e){}
 return null;
}
function background(ctx,kind){
 let c=backgrounds.get(kind);
 if(!c){c=surface();if(c){const b=c.getContext('2d',{alpha:false});if(b){(kind==='omega'?sewerBackground:wardBackground)(brush(b,[2,0,0,2,0,0]));backgrounds.set(kind,c);}else c=null;}}
 if(c)ctx.drawImage(c,0,0);else (kind==='omega'?sewerBackground:wardBackground)(brush(ctx,[2,0,0,2,0,0]));
}
function reaction(f,t){
 if(!f||!f.action)return {action:'',age:0,progress:0,envelope:0};
 const start=finite(f.started,t),until=finite(f.until,start+5);
 if(t<start||t>until)return {action:'',age:0,progress:0,envelope:0};
 const age=Math.max(0,t-start),duration=Math.max(.2,until-start),progress=clamp(age/duration,0,1);
 return {action:String(f.action),age,progress,envelope:smooth(age/.65)*smooth((until-t)/.75)};
}
function wardBackground(b){
 const {r,p,line,frame}=b;
 // A shallow, ordinary-height room. The white wall starts at the top edge; there is no ceiling plane.
 r(0,0,400,232,'#fbfcfc');r(0,0,400,3,'#b4bdc5');r(0,3,400,2,'#ffffff');
 r(0,165,400,5,'#e2e6e9');r(0,170,400,2,'#bcc5cd');r(0,172,400,60,'#e9edf0');
 for(const y of [191,213,231])r(0,y,400,1,'#c9d1d8');
 for(const x of [0,80,160,240,320,399])r(x,172,1,60,'#d0d7dd');
 // One compact window with broad, quiet shapes instead of a wall of distant detail.
 frame(31,22,146,89,'#eef4f7','#a7b3bf','#ffffff');r(35,26,138,79,'#dce7ee');
 r(35,76,138,29,'#e6eef2');
 for(const [x,y,w] of [[48,42,30],[115,34,29]]){r(x,y,w,4,'#f9fcfd');r(x+6,y-3,w-12,3,'#f9fcfd');}
 for(const [x,h,w] of [[40,24,18],[63,35,20],[89,19,16],[110,42,22],[139,28,21]]){
  r(x,105-h,w,h,'#b9c9d3');r(x+4,109-h,4,5,'#e8f0f3');r(x+w-7,118-h,3,5,'#e8f0f3');
 }
 r(101,26,4,79,'#b2bdc6');r(102,26,1,79,'#ffffff');r(35,63,138,3,'#b8c4cd');
 r(28,110,152,4,'#d3dbe2');r(29,110,150,1,'#ffffff');
 // White hospital bed. The mattress is at a believable height beside the larger sprites.
 r(18,178,151,4,'#c1cad2');r(22,137,142,29,'#c1cad2');r(22,134,142,25,'#f4f6f7');
 r(25,131,136,5,'#ffffff');r(25,136,136,3,'#e7ebee');
 r(28,135,37,14,'#ffffff');r(30,149,33,2,'#dbe1e6');
 r(69,137,93,25,'#ffffff');r(69,157,93,5,'#e0e5e9');
 r(81,139,3,17,'#e4e9ec');r(126,139,3,18,'#e4e9ec');
 r(22,161,142,7,'#b7c1cb');r(23,161,140,2,'#eef2f4');
 for(const x of [24,154]){r(x,167,5,12,'#9ca9b5');r(x-2,178,10,4,'#7b8997');r(x,178,5,1,'#d8dfe5');}
 r(18,122,4,43,'#98a6b3');r(20,122,37,4,'#aebbc6');r(21,123,34,1,'#ffffff');r(54,125,3,10,'#98a6b3');
 r(163,142,4,25,'#98a6b3');r(146,141,20,4,'#aebbc6');r(147,142,17,1,'#ffffff');
 // Three small toys keep the ward personal without filling every surface.
 const toy=(x,y,c,ears)=>{
  r(x+2,y+3,12,11,'#929da8');r(x+1,y+6,14,7,c);r(x+3,y+3,10,11,c);
  if(ears==='rabbit'){r(x+3,y-5,3,10,c);r(x+10,y-5,3,10,c);r(x+4,y-3,1,5,'#d4b9c1');r(x+11,y-3,1,5,'#d4b9c1');}
  else {r(x+1,y+1,4,5,c);r(x+10,y+1,4,5,c);}
  r(x+4,y+7,2,2,'#69747d');r(x+10,y+7,2,2,'#69747d');r(x+7,y+10,2,1,'#a18e90');r(x+2,y+14,12,5,c);
 };
 toy(94,115,'#ece5e8','rabbit');toy(114,117,'#d8c9bb','bear');
 r(137,127,16,10,'#ded5b0');r(140,123,10,14,'#e9e2c3');r(141,127,2,2,'#75818a');r(148,127,2,2,'#75818a');r(144,131,3,2,'#b9a17c');
 // A low white visitor stool serves Eddie's seated interaction.
 r(156,166,27,5,'#aab6c0');r(157,164,25,4,'#f8fafb');r(158,171,3,18,'#a5b1bd');r(178,171,3,18,'#a5b1bd');r(156,188,7,2,'#8998a6');r(176,188,7,2,'#8998a6');
 // IV and ECG have their own small silhouettes; the waveform and drip animate separately.
 r(193,57,2,110,'#9aa8b6');r(185,56,19,3,'#aebbc5');r(186,59,2,6,'#b8c3cc');r(201,59,2,6,'#b8c3cc');
 frame(181,65,16,25,'#f6fafb','#aebbc6','#ffffff');r(184,78,10,9,'#d6e6eb');r(184,69,8,2,'#ffffff');r(187,90,4,4,'#a6b9c4');
 line(189,94,189,121,'#b8ced7');line(189,121,183,139,'#b8ced7');
 r(184,167,20,3,'#a4b1bd');r(182,170,5,3,'#7e8c9a');r(202,170,5,3,'#7e8c9a');
 frame(237,34,64,43,'#e0e7eb','#99a8b5','#ffffff');r(242,39,54,29,'#52636c');
 r(243,50,51,1,'#667780');r(243,60,51,1,'#667780');r(247,40,1,27,'#667780');r(270,40,1,27,'#667780');
 r(243,72,4,2,'#99b3ae');r(250,72,4,2,'#c3d0d4');r(287,72,8,2,'#b5c0c8');
 r(266,78,4,40,'#a1afb9');r(253,118,29,3,'#b2bec6');r(251,121,6,3,'#8494a2');r(280,121,6,3,'#8494a2');
 // A small white table and a few personal items retain the interactive tea/books locations.
 r(273,147,43,4,'#b3bec8');r(274,147,41,1,'#ffffff');r(277,151,3,24,'#a4b1bd');r(310,151,3,24,'#a4b1bd');
 r(280,142,18,3,'#e6ebee');r(284,132,10,11,'#ffffff');r(284,133,10,2,'#d6dfe5');r(294,135,4,6,'#adbcc8');r(295,136,1,4,'#ffffff');
 cake(b,300,131,.35);
 frame(320,110,54,49,'#eef1f3','#a6b4c1','#ffffff');r(322,134,50,2,'#c1cbd4');r(326,159,4,5,'#9baab7');r(367,159,4,5,'#9baab7');
 for(const [i,c] of ['#b6c6cf','#c8c7d1','#c5d1cc','#d7d1c7'].entries()){r(327+i*8,118-i%2*3,6,16+i%2*3,c);r(328+i*8,121-i%2*3,4,1,'#f5f7f8');}
 r(326,142,41,10,'#ffffff');r(342,145,9,2,'#abb8c4');
 // Two garments on a low rack, drawn in a few blocks.
 r(344,51,3,57,'#a5b3c0');r(388,51,3,115,'#a5b3c0');r(344,50,47,3,'#a5b3c0');r(383,166,12,3,'#a5b3c0');
 for(const [x,c] of [[350,'#f3f5f7'],[371,'#e4e9ee']]){
  line(x+8,55,x+2,62,'#a7b4c0');line(x+8,55,x+14,62,'#a7b4c0');r(x+2,62,12,2,'#a7b4c0');
  p([[x+1,64],[x+5,64],[x+8,68],[x+11,64],[x+15,64],[x+18,75],[x+14,78],[x+13,103],[x+3,103],[x+2,78],[x-2,75]],'#aab7c2');
  p([[x+2,65],[x+5,65],[x+8,69],[x+11,65],[x+14,65],[x+16,74],[x+12,77],[x+12,101],[x+4,101],[x+4,77],[x,74]],c);r(x+4,82,8,2,'#cad2d9');
 }
}
function curtains(b,s,t,f){
 const target=s.curtainClosed?68:10,tug=f.action==='curtain'?Math.sin(f.age*2.2)*f.envelope:0,w=Math.max(10,target+tug);
 for(const side of[0,1]){
  const x=side?173-w:35;b.r(x,25,w,82,'#e3e8ec');b.r(x+2,26,w-3,79,'#f8fafb');
  for(let xx=4;xx<w-1;xx+=12)b.r(x+xx,29,2,76,'#d8dfe5');
  b.r(x+2,105,w-3,2,'#c6d0d9');
 }
}
function wardMotion(b,s,t,f){
 curtains(b,s,t,f);
 clip(b.ctx,484,78,108,58,()=>{
  const sample=z=>{const u=((z%29)+29)%29;return u<11?0:u<13?-(u-11):u<15?-(15-u)*3:u<17?5+(u-15)*2:u<19?9-(u-17)*6:u<22?-(22-u):0;};
  for(let x=243;x<295;x++)b.line(x,53+sample(x+t*(s.resting?7:10)),x+1,53+sample(x+1+t*(s.resting?7:10)),'#b6d5c9');
 });
 const drip=t*.6%1;if(drip<.85)b.r(189,97+Math.floor(drip*20),1,2,'#8eaebc');
}
function sparkle(b,x,y,color,size=3){b.r(x,y-size,1,size*2+1,color);b.r(x-size,y,size*2+1,1,color);}
function cake(b,x,y,amount=1){
 const {r,p}=b;r(x-3,y+13,29,3,'#d8dfd0');r(x,y+12,23,2,'#eeeede');
 if(amount<=0)return;
 const w=amount<.45?12:20;r(x+2,y+3,w,9,'#dcc6a3');r(x+2,y+6,w,2,'#bf8990');r(x+2,y+9,w,2,'#ead8bc');r(x+2,y+2,w,3,'#f2ecdb');
 r(x+4,y+4,2,2,'#f2ecdb');r(x+w-2,y+3,2,2,'#f2ecdb');r(x+8,y,5,3,'#ac646b');r(x+9,y-1,2,2,'#718e67');
 if(amount<.45){r(x+16,y+11,2,2,'#cbb18b');r(x+21,y+12,1,1,'#cbb18b');}
}
function sewerBackground(b){
 const {r,p,line,frame}=b;
 r(0,0,400,232,'#29474f');r(0,0,400,17,'#172e36');r(0,17,400,3,'#536b6d');r(0,20,400,146,'#38595c');
 // Damp dressed stone: mortar, recessed joints, mineral streaks and old repairs.
 for(let row=0;row<11;row++){
  const y=21+row*13;r(0,y,400,1,'#213f47');r(0,y+1,400,1,'#49676a');
  for(let x=(row%2?-23:0);x<400;x+=43){
   r(x,y+1,2,12,'#28484e');r(x+2,y+2,39,1,'#416267');
   if((row+Math.floor(x/43)+50)%5===0)r(x+6,y+5,23,5,'#325157');
   if((row*7+Math.floor(x/43)+60)%11===0){r(x+29,y+6,7,1,'#688078');r(x+34,y+7,2,4,'#566f69');}
  }
 }
 for(const [x,y,h] of [[24,66,63],[91,29,92],[310,27,108],[386,51,94],[52,136,29]]){
  r(x,y,3,h,'#294c4d');r(x+3,y+7,2,h-10,'#41645b');r(x-1,y+h-7,7,3,'#486857');
 }
 // Receding tunnel, large archstones, a second arch and a narrow far-water reflection.
 p([[91,171],[91,82],[96,82],[96,64],[106,64],[106,49],[122,49],[122,37],[142,37],[142,28],[270,28],[270,37],[290,37],[290,49],[306,49],[306,64],[316,64],[316,82],[321,82],[321,171]],'#1c3941');
 p([[104,169],[104,83],[110,83],[110,67],[121,67],[121,54],[138,54],[138,44],[155,44],[155,39],[256,39],[256,44],[276,44],[276,54],[291,54],[291,67],[302,67],[302,83],[308,83],[308,169]],'#112c36');
 for(const [x,y,w,h] of [[92,82,11,28],[98,65,11,16],[108,50,12,14],[123,38,15,14],[143,29,21,12],[166,28,27,10],[195,28,25,10],[222,28,25,10],[249,29,20,12],[272,38,16,14],[290,51,13,14],[304,65,11,16],[310,82,10,28]]){
  r(x,y,w,h,'#4a6869');r(x+1,y+1,w-2,1,'#68817b');r(x+w-2,y+2,1,h-2,'#294a50');
 }
 r(93,112,10,58,'#39585b');r(310,112,10,58,'#39585b');r(95,114,2,53,'#55716b');r(311,115,2,51,'#55716b');
 p([[142,170],[142,94],[148,94],[148,78],[161,78],[161,66],[179,66],[179,60],[232,60],[232,66],[249,66],[249,78],[261,78],[261,94],[267,94],[267,170]],'#1d3c44');
 p([[151,169],[151,95],[158,95],[158,82],[170,82],[170,73],[185,73],[185,68],[226,68],[226,73],[241,73],[241,82],[252,82],[252,95],[258,95],[258,169]],'#102b35');
 p([[180,168],[180,104],[187,104],[187,94],[224,94],[224,104],[232,104],[232,168]],'#0a222d');
 r(189,101,34,2,'#26434a');r(190,115,29,1,'#294e53');r(193,122,24,1,'#3a6062');
 p([[192,133],[220,133],[260,183],[153,183]],'#25464d');line(195,137,166,177,'#436361');line(216,137,246,177,'#375a5a');
 // Left service pipe: flanges, brackets, a turned outlet and a damp drip lip.
 r(0,39,73,19,'#183944');r(0,41,69,3,'#5b7778');r(0,45,69,6,'#365860');r(0,55,68,3,'#102e3a');
 r(61,43,18,85,'#193a45');r(62,45,3,79,'#5b7778');r(66,49,5,75,'#32565e');r(76,54,3,70,'#102e3a');
 for(const x of [14,43]){r(x,36,6,25,'#2b4e57');r(x+1,37,1,23,'#73908a');r(x+3,39,2,2,'#9aada0');r(x+3,56,2,2,'#9aada0');}
 r(57,90,26,8,'#284b54');r(58,91,24,1,'#617d79');r(59,95,3,2,'#829a8b');r(78,95,3,2,'#829a8b');
 r(59,124,23,7,'#496b6b');r(61,128,19,5,'#112f3b');r(65,132,10,2,'#789087');
 // Right vertical pipe and old inspection ladder.
 r(373,0,19,160,'#173641');r(375,0,3,157,'#4c6b6d');r(380,0,6,157,'#284d57');r(389,0,3,158,'#0f2c37');
 for(const y of [27,74,121]){r(369,y,27,7,'#2e5059');r(371,y+1,22,1,'#6d8880');r(371,y+4,2,2,'#91a295');r(391,y+4,2,2,'#91a295');}
 r(370,156,24,6,'#52716c');r(376,161,13,4,'#142f39');
 r(338,40,4,125,'#213f49');r(361,40,4,125,'#213f49');r(339,41,1,123,'#6c8379');r(362,41,1,123,'#6c8379');
 for(let y=48;y<165;y+=15){r(342,y,19,3,'#35545b');r(342,y,19,1,'#6c8379');}
 // Small warm, shielded maintenance lamp. No white beam or red emergency light.
 frame(26,19,17,13,'#425a5b','#1e3b44','#657a73');r(30,23,9,5,'#a69e79');r(31,23,7,1,'#c5ba94');r(29,28,11,2,'#253f47');
 alpha(b.ctx,.07,()=>p([[29,32],[41,32],[57,91],[13,91]],'#bcbb91'));
 // Stone banks meet a shallow foreground channel. Recessed drainage grate and sediment are visible.
 r(0,164,400,31,'#3c595b');r(0,164,400,3,'#647a71');r(0,167,400,2,'#223f47');
 for(let x=0;x<400;x+=47){r(x,168,2,20,'#27464d');r(x+3,170,40,2,'#58736c');r(x+8,183,24,1,'#2c4b50');}
 p([[0,185],[104,185],[126,198],[0,198]],'#29474d');p([[294,184],[400,184],[400,202],[278,202]],'#29474d');
 r(0,194,400,38,'#183841');r(0,194,400,2,'#597b71');r(0,196,400,1,'#2d5357');
 r(0,219,400,13,'#15323c');
 // The broad stone walkway carries ordinary walking; only the left pool and bottom gutter are water.
 p([[118,177],[400,177],[400,223],[118,223],[118,190],[105,180]],'#415d5d');
 r(119,177,281,2,'#6c8175');r(119,179,281,1,'#334f53');r(119,221,281,2,'#233f47');
 for(const y of [190,205,220]){r(120,y,280,1,'#29474e');r(121,y+1,279,1,'#5b756c');}
 for(let row=0;row<3;row++)for(let x=125+(row%2?23:0);x<400;x+=48){r(x,180+row*14,1,11,'#29474e');r(x+1,181+row*14,1,9,'#5c766e');}
 for(let i=0;i<37;i++){const x=126+(i*43)%269,y=183+(i*19)%35;r(x,y,2+i%5,1,i%3?'#506d64':'#819080');}
 r(119,223,281,2,'#779081');r(119,225,281,1,'#244b50');
 p([[366,207],[383,204],[395,207],[391,211],[370,212]],'#35565b');
 p([[119,190],[127,188],[136,191],[131,194],[121,194]],'#35575b');
 for(let i=0;i<28;i++){const x=8+(i*67)%385,y=170+(i*19)%20;r(x,y,2+i%3,1,i%2?'#708375':'#223f46');}
 frame(292,177,65,13,'#17323c','#526b67','#789084');for(let x=298;x<353;x+=7)r(x,180,2,7,'#3c595b');
 r(120,170,33,12,'#496466');r(121,168,31,3,'#829283');r(122,181,29,2,'#1c3c43');r(123,167,27,2,'#a3afa0');r(125,165,23,2,'#6a827c');
 r(284,164,43,14,'#3f5b5a');r(286,162,40,3,'#61786c');r(291,160,30,3,'#6c8271');
 p([[15,180],[105,180],[118,190],[118,224],[15,224]],'#163741');r(16,180,89,2,'#698477');r(15,181,2,43,'#739082');r(16,224,104,2,'#0d2b36');
 r(72,39,51,18,'#193a45');r(72,41,50,3,'#597779');r(72,47,50,5,'#335962');r(72,55,51,2,'#102e3a');r(107,36,6,25,'#2b4e57');r(108,37,1,23,'#73908a');
 r(275,207,73,3,'#2b5054');r(282,210,57,2,'#21464d');
 for(const [x,y] of [[8,178],[113,187],[265,174],[372,188]]){r(x,y,8,4,'#60736a');r(x+1,y-1,5,2,'#7b8978');r(x+6,y+3,4,2,'#304c4d');}
}
function ripple(b,x,y,rx,ry,c){
 const points=[[x-rx,y],[x-rx+3,y-ry],[x+rx-3,y-ry],[x+rx,y],[x+rx-3,y+ry],[x-rx+3,y+ry],[x-rx,y]];
 for(let i=1;i<points.length;i++)b.line(...points[i-1],...points[i],c);
}
function sewerMotion(b,s,t,f){
 const {r}=b,quiet=f.action==='quiet',speed=quiet?.6:1;
 // Ripples scroll independently across near and far water, while their bank stays still.
 for(let i=0;i<15;i++){
  const near=i%3===0,x=near?9+(i*53+Math.sin(t*.34+i)*6)%365:18+(i*23+Math.sin(t*.34+i)*4)%72,y=near?226+i%5:185+(i*13)%35,w=near?12+(i*7)%26:8+(i*7)%18;
  alpha(b.ctx,.24+.16*(.5+.5*Math.sin(t*.52+i)),()=>{r(x,y,w,1,'#8ea69b');if(i%3===0)r(x+5,y+2,w-7,1,'#4c7371');});
 }
 for(let i=0;i<5;i++)r(186+(i*13)%42+Math.sin(t*.25+i)*3,138+i*7,8+i*2,1,i%2?'#31575b':'#416362');
 // Every falling drop has a separate impact ring; quiet/rest actions never produce flashing light.
 for(const [i,x,top,floor] of [[0,70,134,204],[1,383,165,213],[2,123,44,192]]){
  const phase=(t*(i===2?.13:.23)*speed+i*.31)%1;
  if(phase<.72){const yy=top+(floor-top)*(phase/.72)**1.7;alpha(b.ctx,i===2?.33:.65,()=>r(x,yy,1,phase>.4?3:2,'#9bb3a7'));}
  else alpha(b.ctx,(1-phase)/.28*.5,()=>ripple(b,x,floor,3+(phase-.72)*34,1+(phase-.72)*7,'#8aa899'));
 }
 alpha(b.ctx,.15,()=>{for(let i=0;i<5;i++)r(114+(i*37)%178+Math.sin(t*.2+i)*3,69+(i*29+t*.45)%94,1,1,'#afc2ac');});
 if(f.action==='feed'){
  const eaten=f.progress>.68,n=eaten?2:6;
  for(let i=0;i<n;i++){const x=126+(i*7)%18,y=161+(i*3)%5;r(x,y,6,5,i%2?'#827967':'#9b8872');r(x+1,y,4,1,'#b2a287');}
 }else if(s.satiety>75&&s.actions>0){r(129,166,3,1,'#837d68');r(145,167,2,1,'#837d68');}
 if(f.action==='explore'){
  alpha(b.ctx,.18*f.envelope,()=>{for(let i=0;i<4;i++){r(95+i*14,201+i%2*4,6,2,'#98aa96');r(96+i*14,199+i%2*4,1,2,'#98aa96');}});
 }
}

/* The generated images remain untouched: each draw uses a measured alpha crop from one cell.
   Cell edges are rounded independently because the 1254px source is not divisible by four. */
const poseNames={
 one:['idle','walk1','walk2','walk3','walk4','sit','sleep','read','cake','float','stretch','wave','drink','paper','dance','blink'],
 eddie:['idle','walk1','walk2','walk3','walk4','read','check','offer','sit','reach','blink','turn','listen','write','carry','adjust'],
 omega:['idle','walk1','walk2','walk3','walk4','listen','pounce','climb','swim','eat','roar','sleep','turn','coil','stalk','shake']
};
const measured={
 one:[[84,13,157,289],[64,14,176,288],[61,14,168,288],[50,13,183,289],[76,14,164,287],[64,26,164,282],[-3,115,294,144],[60,15,165,288],[70,12,165,284],[56,15,199,281],[49,12,200,284],[53,12,179,284],[73,12,170,287],[54,12,194,287],[38,11,204,288],[64,12,162,287]],
 eddie:[[63,32,169,302],[61,32,170,303],[62,32,169,303],[58,32,173,302],[62,33,170,299],[55,31,171,302],[23,38,206,295],[11,33,219,300],[60,47,172,288],[22,39,227,295],[63,33,169,301],[56,31,173,303],[64,46,170,287],[59,33,171,300],[61,33,170,300],[58,33,170,300]],
 omega:[[30,78,275,184],[13,78,290,183],[27,86,268,176],[9,86,288,174],[34,69,274,183],[26,66,270,187],[3,66,306,179],[4,20,280,271],[18,81,296,138],[17,66,284,174],[13,37,288,200],[3,74,293,168],[22,49,286,206],[47,47,237,205],[2,94,307,137],[16,53,280,187]]
};
const footlines={"one":[302,302,302,302,301,308,259,303,296,296,296,296,299,299,299,299],"eddie":[334,335,335,334,332,333,333,333,335,334,334,334,333,333,333,333],"omega":[262,261,262,260,252,253,245,238,219,240,237,242,255,252,231,240]};
const layouts={
 one:{sourceWidth:1243,sourceHeight:1265,columns:4,rows:4,boxes:measured.one,feet:footlines.one,anchors:[169,160,154,153,161,181,144,155,168,152,151,148,169,153,161,155],targetHeight:232,standingHeight:289,nativeFacing:1},
 eddie:{sourceWidth:1086,sourceHeight:1448,columns:4,rows:4,boxes:measured.eddie,feet:footlines.eddie,anchors:[152,137,131,126,139,140,160,154,164,139,151,135,140,140,149,141],targetHeight:256,standingHeight:302,nativeFacing:1,facings:[1,1,1,1,1,1,-1,-1,1,-1,1,-1,1,1,1,1]},
 omega:{sourceWidth:1254,sourceHeight:1254,columns:4,rows:4,boxes:measured.omega,feet:footlines.omega,anchors:null,scale:.70,anchorX:146,nativeFacing:-1}
};
let scriptURL='';try{scriptURL=typeof document!=='undefined'&&document.currentScript?document.currentScript.src:'';}catch(e){}
function sourceURL(kind){
 const filename=kind==='one'?'ai-shimeji-v3.png':kind==='eddie'?'eddie-shimeji-v1.png':'omega-shimeji-v2.png';
 try{if(scriptURL)return new URL('companions/'+filename,scriptURL).href;if(typeof document!=='undefined'&&document.baseURI)return new URL('assets/companions/'+filename,document.baseURI).href;}catch(e){}
 return 'assets/companions/'+filename;
}
const atlases=Object.fromEntries(['one','eddie','omega'].map(kind=>[kind,{src:sourceURL(kind),image:null,status:'idle',error:null,promise:null,frames:null,attempt:0}]));
function atlasFrames(kind,img){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,l=layouts[kind];
 if(!iw||!ih||iw<100||ih<100)throw new Error('Companion atlas has no usable pixels.');
 return l.boxes.map((box,index)=>{
  const col=index%l.columns,row=Math.floor(index/l.columns),cx=Math.round(col*iw/l.columns),cy=Math.round(row*ih/l.rows),cw=Math.round((col+1)*iw/l.columns)-cx,ch=Math.round((row+1)*ih/l.rows)-cy;
  const originalCW=Math.round((col+1)*l.sourceWidth/l.columns)-Math.round(col*l.sourceWidth/l.columns);
  const originalCH=Math.round((row+1)*l.sourceHeight/l.rows)-Math.round(row*l.sourceHeight/l.rows);
  const ratioX=cw/originalCW,ratioY=ch/originalCH;
  const left=Math.max(box[0]<0?-cx:0,Math.floor((box[0]-2)*ratioX)),top=Math.max(0,Math.floor((box[1]-2)*ratioY));
  const right=Math.min(cw,Math.ceil((box[0]+box[2]+2)*ratioX)),bottom=Math.min(ch,Math.ceil((box[1]+box[3]+2)*ratioY));
  const authoredAnchor=l.anchors&&Number.isFinite(l.anchors[index])?l.anchors[index]:Number.isFinite(l.anchorX)?l.anchorX:originalCW/2;
  const ax=authoredAnchor*ratioX,ay=l.feet[index]*ratioY;
  const scale=Number.isFinite(l.scale)?l.scale:l.targetHeight/l.standingHeight;
  return {x:cx+left,y:cy+top,w:right-left,h:bottom-top,anchorX:ax-left,anchorY:ay-top,scale:scale/ratioY,pose:poseNames[kind][index]};
 });
}
function loadOne(kind){
 const a=atlases[kind];if(!a)return Promise.reject(new Error('Unknown companion atlas.'));if(a.status==='ready')return Promise.resolve(true);if(a.promise)return a.promise;
 a.status='loading';a.error=null;a.attempt++;
 a.promise=new Promise((resolve,reject)=>{
  if(typeof Image==='undefined'){a.status='error';a.error=new Error('Image loading is unavailable.');reject(a.error);return;}
  const img=new Image();img.decoding='async';
  img.onload=()=>{try{a.frames=atlasFrames(kind,img);a.image=img;a.status='ready';a.error=null;resolve(true);}catch(err){a.status='error';a.error=err;reject(err);}};
  img.onerror=()=>{a.status='error';a.error=new Error('Could not load '+a.src);reject(a.error);};
  img.src=a.src;
 });
 const p=a.promise;p.then(()=>{if(a.promise===p)a.promise=null;},()=>{if(a.promise===p)a.promise=null;});return p;
}
function load(kind){
 if(kind==='one')return Promise.all([loadOne('one'),loadOne('eddie')]).then(()=>true);
 if(kind==='omega'||kind==='eddie')return loadOne(kind);
 return Promise.all([loadOne('one'),loadOne('eddie'),loadOne('omega')]).then(()=>true);
}
function ready(kind){
 if(kind==='one')return atlases.one.status==='ready'&&atlases.eddie.status==='ready';
 if(kind==='omega'||kind==='eddie')return atlases[kind].status==='ready';
 return ready('one')&&ready('omega');
}
function setAtlasSource(kind,src,metadata){
 if(!atlases[kind]||!src)return false;const a=atlases[kind];
 if(metadata&&typeof metadata==='object'){
  const old=layouts[kind];
  const boxes=Array.isArray(metadata.boxes)?metadata.boxes:old.boxes,feet=Array.isArray(metadata.feet)?metadata.feet:old.feet;
  if(boxes.length!==poseNames[kind].length||feet.length!==boxes.length)return false;
  layouts[kind]={...old,...metadata,boxes,feet};
 }
 a.src=String(src);a.image=null;a.frames=null;a.error=null;a.status='idle';a.promise=null;return true;
}
function atlasStatus(kind){const a=atlases[kind];return a?{status:a.status,src:a.src,attempt:a.attempt,error:a.error?String(a.error.message||a.error):null,...(kind==='one'?{companion:atlases.eddie.status}:{})}:null;}
function actorPose(kind,s,w,t,f){
 let pose=typeof w.pose==='string'?w.pose:(s.resting?'sleep':'idle');
 // The world moves to the bed/ledge before sleeping. Care state remains the authority on waking.
 if(s.resting&&!w.moving&&w.pose!=='walk'&&w.pose!=='stalk')pose='sleep';
 if(!s.resting&&pose==='sleep')pose='idle';
 if(pose==='walk')return {pose,index:1+Math.floor(clamp(finite(w.frame,Math.floor(finite(w.poseTime,t)*8)%4),0,3))};
 if(pose==='stalk'&&w.moving)return {pose,index:1+Math.floor(clamp(finite(w.frame),0,3))};
 if(kind==='one'&&pose==='idle'&&t%6.1>5.94)pose='blink';
 const index=poseNames[kind].indexOf(pose);return {pose:index<0?'idle':pose,index:index<0?0:index};
}
function drawShadow(ctx,kind,x,y,pose,lift){
 const b=brush(ctx),wide=kind==='omega'?126:pose==='sleep'?90:40,tall=kind==='omega'?10:5;
 alpha(ctx,(kind==='omega'?.22:.14)*clamp(1-lift/120,.25,1),()=>{
  b.p([[x-wide/2,y-2],[x-wide/2+8,y-tall],[x+wide/2-8,y-tall],[x+wide/2,y-2],[x+wide/2-8,y+3],[x-wide/2+8,y+3]],kind==='omega'?'#061c26':'#4b6c68');
 });
}
function drawAtlasActor(ctx,kind,s,t,f,w){
 const a=atlases[kind],x=Math.round(finite(w.x,kind==='one'?390:435)),groundY=Math.round(finite(w.y,400)),lift=finite(w.lift);
 const choice=actorPose(kind,s,w,t,f),pose=choice.pose;
 const mattress=kind==='one'&&pose==='sleep'&&x>=65&&x<=320&&groundY<370?28:0,y=Math.round(groundY-lift-mattress);
 drawShadow(ctx,kind,x,groundY-mattress,pose,lift);
 if(a.status!=='ready'){
  if(a.status==='idle')loadOne(kind).catch(()=>{});
  const b=brush(ctx);alpha(ctx,.5,()=>{for(let i=0;i<3;i++)b.r(x-10+i*9,y-21+(a.status==='loading'?Math.round(Math.sin(t*2+i)*2):0),4,4,kind==='one'?'#708e88':'#7b9e99');});return;
 }
 const frame=a.frames[choice.index],nativeFacing=kind==='one'?1:-1,facing=finite(w.facing,nativeFacing)<0?-1:1;
 const flip=facing!==nativeFacing?-1:1,sc=frame.scale;
 const sleep=pose==='sleep',moving=pose==='walk'||(pose==='stalk'&&w.moving),phase=t*(kind==='one'?1.75:1.25);
 const breath=Math.sin(phase)*(sleep?.30:moving?.16:.48),sway=kind==='one'&&pose==='dance'?Math.sin(finite(w.poseTime,t)*4)*1.4:0;
 const ox=-frame.anchorX*sc,oy=-frame.anchorY*sc,dw=frame.w*sc,dh=frame.h*sc;
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.imageSmoothingEnabled=false;
 // Source rows move around the planted feet: chest/hair breathe, while the atlas supplies articulated poses.
 const bands=12;
 for(let band=0;band<bands;band++){
  const sy0=Math.round(frame.h*band/bands),sy1=Math.round(frame.h*(band+1)/bands),u0=sy0/frame.h,u1=sy1/frame.h;
  const warp=u=>{const aboveFoot=(frame.anchorY-u*frame.h)*sc;return -breath*clamp(aboveFoot/(kind==='one'?90:80),0,1);};
  const y0=Math.round(oy+sy0*sc+warp(u0)),y1=Math.round(oy+sy1*sc+warp(u1));
  const chest=Math.sin(Math.PI*(band+.5)/bands),extra=(!moving&&!sleep?breath*chest*.6:0);
  const hair=kind==='one'&&band>2&&band<9?Math.sin(t*1.45+band*.13)*.3:0;
  if(y1>y0)ctx.drawImage(a.image,frame.x,frame.y+sy0,frame.w,sy1-sy0,Math.round(ox-extra/2+sway*chest+hair),y0,Math.round(dw+extra),y1-y0);
 }
 ctx.restore();
 const b=brush(ctx);
 if(kind==='one'&&(pose==='float'||pose==='paper')){
  const k=finite(w.poseTime,t);for(let i=0;i<3;i++){
   const px=x+(i-1)*36+Math.sin(k*1.3+i)*7,py=y-90-Math.sin(k*1.5+i)*11;
   alpha(ctx,.78,()=>{b.p([[px-5,py],[px+3,py-5],[px+8,py],[px,py+5]],'#edf0df');b.line(px-2,py,px+5,py,'#aebfb9');});
  }
 }
 if(kind==='omega'&&pose==='swim'){
  for(let i=0;i<3;i++)alpha(ctx,.55-i*.13,()=>ripple(b,x-54+i*45,y-5,24+Math.sin(t*2+i)*3,3,'#789c91'));
 }
 if(kind==='omega'&&(pose==='listen'||pose==='roar')){
  const p=finite(w.poseTime,t)%2,dir=facing,range=14+p*17;
  if(p<1.5)alpha(ctx,(1-p/1.5)*(pose==='roar'?.38:.21),()=>{
   const xx=x+dir*(kind==='omega'?65:20),yy=y-57;
   for(let i=0;i<2;i++){const rr=range+i*8;b.line(xx+dir*rr,yy-9-i*3,xx+dir*(rr+4),yy,'#89b6ac');b.line(xx+dir*(rr+4),yy,xx+dir*rr,yy+9+i*3,'#89b6ac');}
  });
 }
}
function wardPose(kind,s,w,t){
 if(kind==='one')return actorPose(kind,s,w,t,null);
 let pose=typeof w.pose==='string'?w.pose:'idle';
 if(w.moving||pose==='walk')return {pose:'walk',index:1+Math.floor(clamp(finite(w.frame,Math.floor(finite(w.poseTime,t)*7)%4),0,3))};
 if(pose==='idle'&&t%7.3>7.14)pose='blink';
 const index=poseNames.eddie.indexOf(pose);return {pose:index<0?'idle':pose,index:index<0?0:index};
}
function wardPlacement(kind,s,w,t){
 const a=atlases[kind],choice=wardPose(kind,s,w,t),frame=a.frames&&a.frames[choice.index];
 const rawX=finite(w.x,kind==='one'?390:535),groundY=Math.round(finite(w.y,400));
 const lift=kind==='one'?finite(w.lift):0,mattress=kind==='one'&&choice.pose==='sleep'&&rawX>=65&&rawX<=320&&groundY<370?28:0;
 const y=Math.round(groundY-lift-mattress),nativeFacing=layouts[kind].facings?.[choice.index]||layouts[kind].nativeFacing||1;
 const facing=finite(w.facing,nativeFacing)<0?-1:1,flip=facing===nativeFacing?1:-1;
 const fallbackH=kind==='one'?232:256,fallbackW=kind==='one'?120:132;
 const localLeft=frame?(flip>0?-frame.anchorX*frame.scale:(frame.anchorX-frame.w)*frame.scale):-fallbackW/2;
 const drawnWidth=frame?frame.w*frame.scale:fallbackW,drawnHeight=frame?frame.h*frame.scale:fallbackH;
 const top=frame?-frame.anchorY*frame.scale:-fallbackH;
 // Reaching arms and flowing hair remain fully visible even at the walkable area's edge.
 const x=Math.round(clamp(rawX,8-localLeft,width-8-localLeft-drawnWidth));
 return {kind,a,choice,frame,x,y,groundY,mattress,lift,flip,localLeft,width:drawnWidth,height:drawnHeight,top};
}
function drawWardActor(ctx,kind,s,t,w){
 const q=wardPlacement(kind,s,w,t),{a,frame,x,y,choice,groundY,mattress,lift,flip}=q;
 const b=brush(ctx),sleep=choice.pose==='sleep';
 alpha(ctx,.16*clamp(1-lift/120,.25,1),()=>{
  const wide=sleep?124:kind==='eddie'?80:84;
  b.p([[x-wide/2,groundY-mattress],[x-wide/2+9,groundY-mattress-6],[x+wide/2-9,groundY-mattress-6],[x+wide/2,groundY-mattress],[x+wide/2-8,groundY-mattress+4],[x-wide/2+8,groundY-mattress+4]],'#82909c');
 });
 if(a.status!=='ready'||!frame){
  if(a.status==='idle')loadOne(kind).catch(()=>{});
  alpha(ctx,.6,()=>{for(let i=0;i<3;i++)b.r(x-12+i*10,y-24+(a.status==='loading'?Math.round(Math.sin(t*2+i)*2):0),4,4,'#9caab5');});return;
 }
 const sc=frame.scale,moving=choice.pose==='walk',phase=finite(w.poseTime,t);
 const breathing=Math.sin(t*(kind==='one'?1.7:1.45))*(sleep?.55:moving?.2:.8);
 const sway=kind==='one'&&choice.pose==='dance'?Math.round(Math.sin(phase*4)*3):0;
 const bob=moving?Math.round(Math.sin(phase*14)*.7):0;
 ctx.save();ctx.translate(x,y+bob);ctx.scale(flip,1);ctx.imageSmoothingEnabled=false;
 // The atlas supplies real articulated poses; only a one-pixel breathing displacement is layered over them.
 const bands=8,ox=-frame.anchorX*sc,oy=-frame.anchorY*sc;
 for(let band=0;band<bands;band++){
  const sy0=Math.round(frame.h*band/bands),sy1=Math.round(frame.h*(band+1)/bands);
  const warp=sy=>-breathing*clamp((frame.anchorY-sy)*sc/180,0,1);
  const y0=Math.round(oy+sy0*sc+warp(sy0)),y1=Math.round(oy+sy1*sc+warp(sy1));
  if(y1>y0)ctx.drawImage(a.image,frame.x,frame.y+sy0,frame.w,sy1-sy0,Math.round(ox+sway*Math.sin(Math.PI*(band+.5)/bands)),y0,Math.round(frame.w*sc),y1-y0);
 }
 ctx.restore();
 if(kind==='one'&&(choice.pose==='float'||choice.pose==='paper')&&!(w.pair&&w.pair.phase==='interact')){
  for(let i=0;i<3;i++){
   const px=x+(i-1)*35+Math.sin(phase*1.3+i)*6,py=y-153-Math.sin(phase*1.5+i)*10;
   b.frame(px-6,py-8,13,16,'#ffffff','#b2bec9');b.r(px-3,py-4,7,1,'#b2bec9');b.r(px-3,py,5,1,'#b2bec9');
  }
 }
}
function wardPairEffects(ctx,w,t){
 const pair=w.pair,e=w.eddie;if(!pair||pair.phase!=='interact'||!e)return;
 if(pair.action==='eddiePaper'){
  const b=brush(ctx),x=(finite(w.x,365)+finite(e.x,515))/2,y=Math.min(finite(w.y,400),finite(e.y,400))-170;
  for(let i=0;i<2;i++){
   const xx=x+(i?20:-22)+Math.sin(t*1.7+i*2)*7,yy=y+(i?-16:5)+Math.sin(t*2+i)*8;
   b.frame(xx-8,yy-11,17,22,'#ffffff','#9dabb8');b.r(xx-5,yy-6,10,2,'#b6c1cb');b.r(xx-5,yy,8,2,'#b6c1cb');b.r(xx-5,yy+5,10,2,'#b6c1cb');
  }
 }
}
function actorBounds(kind,worldState,time=0){
 if(kind!=='one')return null;const w=worldState||{},s={resting:w.resting===true},t=Math.max(0,finite(time));
 const bounds=q=>({x:Math.round(q.x+q.localLeft),y:Math.round(q.y+q.top),width:Math.ceil(q.width),height:Math.ceil(q.height)});
 return {one:bounds(wardPlacement('one',s,w,t)),eddie:bounds(wardPlacement('eddie',{resting:false},w.eddie||{},t))};
}
function diamond(b,x,y,r,c,light){
 b.p([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c);b.line(x,y-r+2,x-r+2,y,light||c);b.r(x-1,y-2,2,4,light||c);
}
function worldObjects(ctx,kind,w,t,foreground){
 const b=brush(ctx),targets=w.game&&Array.isArray(w.game.targets)?w.game.targets:[],items=Array.isArray(w.collectibles)?w.collectibles:[];
 if(!foreground){
  const x=finite(w.x,390),y=finite(w.y,400),tx=finite(w.tx,x),ty=finite(w.ty,y);
  if(w.moving&&Math.hypot(tx-x,ty-y)>14)alpha(ctx,.26,()=>{
   ripple(b,tx,ty,11,4,kind==='one'?'#698c82':'#a5c3ac');b.r(tx-1,ty-1,3,3,kind==='one'?'#f1f0db':'#9cc5b0');
  });
  for(const obj of items){
   if(!obj||!Number.isFinite(obj.x)||!Number.isFinite(obj.y))continue;
   const bob=Math.sin(t*1.7+finite(obj.age))*.9,x=obj.x,y=obj.y+bob;
   alpha(ctx,.2,()=>ripple(b,x,obj.y+9,12,3,kind==='one'?'#61867c':'#9ab0a1'));
   if(kind==='one'){
    b.p([[x-9,y+2],[x-4,y-6],[x+6,y-8],[x+11,y-1],[x+4,y+8],[x-5,y+7]],'#c4d2b5');b.line(x-4,y-4,x+5,y-6,'#eff1d7');b.r(x-3,y-1,8,3,'#879f8d');sparkle(b,x+13,y-10,'#eceacd',2);
   }else{
    b.p([[x-12,y+2],[x-5,y-8],[x+9,y-5],[x+12,y+4],[x+3,y+8],[x-8,y+7]],'#80918b');b.p([[x-8,y],[x-3,y-5],[x+8,y-3],[x+3,y+2]],'#b0b6a0');b.line(x-4,y+3,x+6,y+1,'#455e61');
   }
  }
  for(const obj of targets){
   if(!obj||obj.collected||!Number.isFinite(obj.x)||!Number.isFinite(obj.y))continue;
   const x=obj.x,y=obj.y,seed=String(obj.id||'').length,pulse=.5+.5*Math.sin(t*1.6+seed);
   alpha(ctx,.13+.08*pulse,()=>ripple(b,x,y+8,19,6,kind==='one'?'#607c75':'#97b6a0'));
   if(kind==='one'){
    b.p([[x,y-17],[x+5,y-6],[x+16,y-4],[x+8,y+4],[x+10,y+15],[x,y+9],[x-10,y+15],[x-8,y+4],[x-16,y-4],[x-5,y-6]],'#b7a49a');
    b.p([[x,y-13],[x+4,y-4],[x+12,y-3],[x+6,y+3],[x+7,y+11],[x,y+6],[x-7,y+11],[x-6,y+3],[x-12,y-3],[x-4,y-4]],'#ede0b6');b.r(x-3,y-5,2,5,'#fff0cf');
   }else{
    const ring=14+pulse*4;alpha(ctx,.45,()=>{ripple(b,x,y,ring,ring*.6,'#93bca9');ripple(b,x,y,ring+7,ring*.6+4,'#567f79');});diamond(b,x,y,7,'#8eaa93','#ccd5b6');
   }
  }
 }else{
  for(const p of Array.isArray(w.particles)?w.particles:[]){
   const life=clamp(finite(p.life)/Math.max(.01,finite(p.maxLife,1)),0,1);if(!life||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
   alpha(ctx,life,()=>{const c=p.kind==='stars'?'#fff0c4':p.kind==='echo'?'#98c3b1':'#d4dfbd';if(p.kind==='echo')b.r(p.x,p.y,3,2,c);else sparkle(b,p.x,p.y,c,p.kind==='stars'?2:1);});
  }
 }
}
function draw(ctx,kind,state,time,feedback,worldState){
 if(!ctx)return;kind=kind==='omega'?'omega':'one';const src=state||{},s={satiety:stat(src.satiety),energy:stat(src.energy),trust:stat(src.trust,30),calm:stat(src.calm),actions:Math.max(0,finite(src.actions)),resting:src.resting===true,curtainClosed:src.curtainClosed===true};
 const t=Math.max(0,finite(time)),f=reaction(feedback,t),w=worldState&&typeof worldState==='object'?worldState:{};
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,width,height);background(ctx,kind);
 const b=brush(ctx,[2,0,0,2,0,0]);(kind==='omega'?sewerMotion:wardMotion)(b,s,t,f);
 if(kind==='one'){
  const eddie=w.eddie&&typeof w.eddie==='object'?w.eddie:{x:535,y:400,facing:-1,pose:'idle'};
  const actors=[{kind:'eddie',world:eddie,state:{resting:false}},{kind:'one',world:w,state:s}].sort((a,b)=>finite(a.world.y,400)-finite(b.world.y,400));
  for(const actor of actors)drawWardActor(ctx,actor.kind,actor.state,t,actor.world);
  // Interactive stars and collectibles stay visible in front of both enlarged characters.
  worldObjects(ctx,kind,w,t,false);wardPairEffects(ctx,w,t);worldObjects(ctx,kind,w,t,true);
 }else{worldObjects(ctx,kind,w,t,false);drawAtlasActor(ctx,kind,s,t,f,w);worldObjects(ctx,kind,w,t,true);}
 if(kind==='one'&&(s.curtainClosed||s.resting))alpha(ctx,s.resting?.08:.035,()=>{ctx.fillStyle='#414b56';ctx.fillRect(0,0,width,height);});
 ctx.restore();
}
window.CityCompanionArt={width,height,draw,load,ready,setAtlasSource,status:atlasStatus,poseNames,actorBounds,revision:3};
})();
