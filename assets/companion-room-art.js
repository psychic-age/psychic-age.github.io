/* CITYNET companion rooms v2. Approved pose atlases, deterministic world-space rendering. */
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
 r(0,0,400,232,'#c4cecd');r(0,0,400,7,'#7f9397');r(0,7,400,3,'#dce3df');
 for(let x=10;x<400;x+=57){r(x,11,1,139,'#adbdbb');r(x+1,11,1,139,'#d8e1da');}
 r(0,145,400,7,'#a9bbb7');r(0,151,400,3,'#718c88');r(0,154,400,78,'#a5bab2');
 for(const y of [165,182,204,230]){r(0,y,400,1,'#809e98');r(0,y+1,400,1,'#c6d5c9');}
 for(let i=-4;i<7;i++)line(200+i*31,154,200+i*63,232,'#8ba79f');
 alpha(b.ctx,.18,()=>p([[39,154],[169,154],[218,232],[1,232]],'#e9eedc'));
 // Recessed clinical window: matches the window hotspot at (70,50,280,170).
 frame(33,23,144,89,'#7f9b9e','#6d898e','#e6eee8');r(36,26,138,83,'#c3d6d7');
 r(36,26,138,35,'#b9d1d6');r(36,61,138,48,'#d2ded8');
 for(const [x,y,w] of [[43,38,28],[99,31,31],[137,47,25]]){r(x,y,w,2,'#e4ece5');r(x+6,y-2,w-12,2,'#e4ece5');}
 for(let i=0;i<13;i++){
  const x=37+i*11,h=13+(i*17)%37;if(x>170)continue;r(x,109-h,8,h,i%2?'#95afb1':'#829fa4');
  if(i%4===1)r(x+3,106-h,1,3,'#829fa4');
  for(let y=113-h;y<107;y+=7){r(x+2,y,1,2,'#c9d8cf');r(x+5,y,1,2,'#b0c9c2');}
 }
 r(103,26,3,83,'#8ba5a8');r(104,26,1,83,'#dce6df');r(36,64,138,2,'#8fa9ac');
 r(30,112,150,4,'#dbe5dc');r(33,116,144,2,'#7f9b96');r(31,21,148,2,'#657d81');
 for(let y=27;y<36;y+=3)r(37,y,135,1,'#d9e5de');
 // Ward fittings, ceiling panels, a clock and a low wall socket.
 r(36,13,106,3,'#dfe9e5');r(40,16,98,1,'#eef1e8');r(241,13,107,3,'#dfe9e5');
 frame(199,22,21,19,'#dbe4dc','#7c9591','#f2f1e6');r(209,26,1,8,'#607f7b');r(210,33,5,1,'#607f7b');
 frame(228,105,25,16,'#cbd9cf','#95afa4','#e6ede0');r(233,110,4,4,'#748f86');r(242,110,4,4,'#748f86');
 // Bed: the mattress, rails and dangling feet all fit the world bed hotspot.
 r(30,177,131,4,'#8ea79a');r(33,140,125,26,'#aabeb7');r(33,137,125,23,'#e5e9e3');
 r(36,135,120,3,'#f4f3e9');r(39,137,35,12,'#f2f2e8');r(41,134,31,3,'#e3e6dd');r(41,148,31,2,'#c0d0c5');
 r(78,138,77,21,'#d0dcd5');r(80,138,73,2,'#e9eee5');r(94,140,2,16,'#bacbc3');r(121,140,2,16,'#bacbc3');r(148,141,2,16,'#b6c9bf');
 r(32,159,127,8,'#a1b4af');r(33,160,125,2,'#d4dfd5');r(35,167,5,10,'#6d8882');r(151,167,5,10,'#6d8882');
 r(32,177,11,4,'#506f68');r(148,177,11,4,'#506f68');r(34,177,4,2,'#aac0b0');r(150,177,4,2,'#aac0b0');
 r(30,127,3,39,'#7e9992');r(30,127,44,3,'#9fb5ab');r(71,127,3,10,'#7e9992');r(31,128,41,1,'#e1eade');
 r(158,139,3,27,'#78958e');r(142,139,18,3,'#91aaa1');r(143,140,16,1,'#d9e4d7');
 // IV stand, kept separate from the patient's sprite and movement.
 r(205,60,2,105,'#6d8b86');r(199,59,15,2,'#8ba69d');r(198,165,18,2,'#6b8780');r(197,167,4,3,'#506d68');r(213,167,4,3,'#506d68');
 line(201,61,201,66,'#7e9a92');line(211,61,211,66,'#7e9a92');
 frame(195,66,14,25,'#c8dfd8','#8ba89f','#ecf1e5');r(197,78,10,10,'#a9cbc8');r(198,71,6,2,'#e9ede2');r(200,91,4,3,'#8aa89d');
 line(202,94,202,116,'#d4e6d8');line(202,116,198,126,'#d4e6d8');line(198,126,199,143,'#d4e6d8');
 // ECG and its trolley. The waveform is rendered separately below.
 frame(268,40,66,43,'#516d73','#67858a','#dce7df');r(272,44,58,31,'#284a4f');
 for(let y=47;y<74;y+=6)r(274,y,54,1,'#385d60');for(let x=278;x<328;x+=9)r(x,46,1,28,'#345659');
 r(274,78,4,2,'#b5cdb7');r(281,78,3,2,'#9bbab1');r(320,78,7,2,'#819f99');
 r(298,84,3,38,'#6d8783');r(289,121,22,3,'#8aa298');r(287,124,5,3,'#4f6d66');r(309,124,5,3,'#4f6d66');
 // Tea trolley at (550,265,80,80); books at (640,190,110,110).
 r(274,149,41,3,'#b3c8bc');r(276,152,3,22,'#78948b');r(310,152,3,22,'#78948b');r(276,166,36,2,'#a6beb0');
 r(280,144,19,3,'#dde5d7');r(283,136,11,9,'#f0eee0');r(283,136,11,2,'#c1d2c2');r(294,138,4,5,'#b1c7b5');r(295,139,1,3,'#e5e9dc');
 r(302,144,9,3,'#c7b6a1');r(303,142,7,2,'#e4d1b5');r(304,141,4,1,'#b88c87');
 frame(320,96,55,54,'#b5c9bf','#7c9d91','#e1eade');r(322,117,51,2,'#92ad9f');r(322,139,51,2,'#91aa9e');
 for(let i=0;i<8;i++){const x=325+i*6,h=10+(i*7)%8;r(x,116-h,4,h,['#a8b4b9','#b9b7c2','#92b2ae','#bcbda9'][i%4]);r(x+1,118-h,1,h-4,'#d4dfd2');}
 r(327,128,35,9,'#c8d3c7');r(330,126,29,2,'#e4e8dc');r(331,131,27,1,'#a5beb0');r(324,150,4,4,'#688b7b');r(369,150,4,4,'#688b7b');
 // A hanging plant, a shallow cupboard and personal bedside objects.
 r(351,49,32,3,'#9eb6a8');r(357,40,17,9,'#acb9a2');r(359,39,13,2,'#ced5bf');
 line(366,41,367,24,'#779979');
 for(const [x,y,w,h]of[[355,34,8,4],[366,29,9,5],[359,25,7,4],[370,37,9,4],[352,39,7,6],[375,44,5,10],[371,52,5,8]]){r(x,y,w,h,'#779980');r(x+1,y,w-2,1,'#a7bc92');}
 frame(380,119,17,37,'#b2c7b9','#88a796','#dbe7d5');r(383,123,11,27,'#c5d4c1');r(384,133,2,5,'#7e9f8b');
 // Foreground tile wear and a modest play mat leave the entire floor walkable.
 r(173,194,75,17,'#98b5a2');r(175,196,71,13,'#b3c9ae');r(176,209,69,1,'#839f8b');
 for(let i=0;i<27;i++)r(5+(i*53)%389,217+(i*7)%13,2+(i%3),1,i%2?'#c1d0bd':'#94b0a0');
}
function curtains(b,s,t,f){
 const target=s.curtainClosed?70:9,tug=f.action==='curtain'?Math.sin(f.age*2.2)*1.2*f.envelope:0,w=Math.max(9,target+tug);
 for(const side of[0,1]){const x=side?175-w:35;b.r(x,24,w,87,'#9db7ae');b.r(x+2,25,w-3,2,'#dae5d5');for(let xx=1;xx<w-1;xx+=6){b.r(x+xx,27,2,82,'#b8cebd');b.r(x+xx+3,29,1,80,'#88a89d');}b.r(x+2,109+Math.sin(t*.65+side)*.5,w-3,2,'#a9c3ae');}
}
function wardMotion(b,s,t,f){
 clip(b.ctx,72,52,276,166,()=>{const x=36+(t*2.7)%174-31;b.r(x,102,28,3,'#d2dfd3');for(let i=0;i<5;i++)b.r(x+2+i*5,103,3,1,'#8caaa7');});
 curtains(b,s,t,f);
 clip(b.ctx,548,90,108,56,()=>{const sample=z=>{const u=((z%31)+31)%31;return u<10?0:u<13?-(u-10):u<15?-(15-u)*3:u<17?5+(u-15)*2:u<19?9-(u-17)*6:u<22?-(22-u):0;};for(let x=274;x<328;x++)b.line(x,59+sample(x+t*(s.resting?7:10)),x+1,59+sample(x+1+t*(s.resting?7:10)),'#c8ddbc');b.r(278,69,11,1,'#82aaa1');b.r(294,69,9,1,'#82aaa1');});
 const drip=t*.6%1;if(drip<.85)b.r(202,95+Math.floor(drip*18),1,2,'#86b6b1');
 alpha(b.ctx,.32,()=>{for(let i=0;i<7;i++)b.r(67+(i*19)%88+Math.sin(t*.2+i)*2,38+(i*23+t*.8)%78,1,1,'#f4efda');});
 for(let i=0;i<3;i++)b.r(374+i,53+i*4+Math.sin(t*.45+i)*.6,3,5,'#86a58b');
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
 omega:['idle','walk1','walk2','walk3','walk4','listen','pounce','climb','swim','eat','roar','sleep','turn','coil','stalk','shake']
};
const measured={
 one:[[102,21,115,283],[80,21,153,283],[86,21,126,283],[81,19,154,285],[76,21,133,279],[81,54,147,252],[42,125,229,138],[95,21,122,282],[96,21,124,282],[81,21,155,281],[83,25,140,277],[85,21,137,283],[96,22,125,281],[93,22,117,280],[57,22,202,280],[102,21,114,282]],
 omega:[[30,78,275,184],[13,78,290,183],[27,86,268,176],[9,86,288,174],[34,69,274,183],[26,66,270,187],[3,66,306,179],[4,20,280,271],[18,81,296,138],[17,66,284,174],[13,37,288,200],[3,74,293,168],[22,49,286,206],[47,47,237,205],[2,94,307,137],[16,53,280,187]]
};
const footlines={one:[304,304,304,304,300,306,263,303,303,302,302,304,303,302,302,303],omega:[262,261,262,260,252,253,245,238,219,240,237,242,255,252,231,240]};
let scriptURL='';try{scriptURL=typeof document!=='undefined'&&document.currentScript?document.currentScript.src:'';}catch(e){}
function sourceURL(kind){
 const filename=(kind==='one'?'ai':'omega')+'-shimeji-v2.png';
 try{if(scriptURL)return new URL('companions/'+filename,scriptURL).href;if(typeof document!=='undefined'&&document.baseURI)return new URL('assets/companions/'+filename,document.baseURI).href;}catch(e){}
 return 'assets/companions/'+filename;
}
const atlases={one:{src:sourceURL('one'),image:null,status:'idle',error:null,promise:null,frames:null,attempt:0},omega:{src:sourceURL('omega'),image:null,status:'idle',error:null,promise:null,frames:null,attempt:0}};
function atlasFrames(kind,img){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 if(!iw||!ih||iw<100||ih<100)throw new Error('Companion atlas has no usable pixels.');
 return measured[kind].map((box,index)=>{
  const col=index%4,row=Math.floor(index/4),cx=Math.round(col*iw/4),cy=Math.round(row*ih/4),cw=Math.round((col+1)*iw/4)-cx,ch=Math.round((row+1)*ih/4)-cy;
  // All authored metadata is local to the original 1254px atlas cell; no pixel image is rewritten.
  const ratioX=cw/(Math.round((col+1)*1254/4)-Math.round(col*1254/4));
  const ratioY=ch/(Math.round((row+1)*1254/4)-Math.round(row*1254/4));
  const left=Math.max(0,Math.floor((box[0]-2)*ratioX)),top=Math.max(0,Math.floor((box[1]-2)*ratioY));
  const right=Math.min(cw,Math.ceil((box[0]+box[2]+2)*ratioX)),bottom=Math.min(ch,Math.ceil((box[1]+box[3]+2)*ratioY));
  const ax=(kind==='one'?156:146)*ratioX,ay=footlines[kind][index]*ratioY;
  return {x:cx+left,y:cy+top,w:right-left,h:bottom-top,anchorX:ax-left,anchorY:ay-top,scale:(kind==='one'?.45:.70)/ratioY,pose:poseNames[kind][index]};
 });
}
function loadOne(kind){
 const a=atlases[kind];if(a.status==='ready')return Promise.resolve(true);if(a.promise)return a.promise;
 a.status='loading';a.error=null;a.attempt++;
 a.promise=new Promise((resolve,reject)=>{
  if(typeof Image==='undefined'){a.status='error';a.error=new Error('Image loading is unavailable.');reject(a.error);return;}
  const img=new Image();img.decoding='async';
  img.onload=()=>{try{a.frames=atlasFrames(kind,img);a.image=img;a.status='ready';a.error=null;resolve(true);}catch(err){a.status='error';a.error=err;reject(err);}};
  img.onerror=()=>{a.status='error';a.error=new Error('Could not load '+a.src);reject(a.error);};
  img.src=a.src;
 });
 // Clear both fulfilled and rejected requests so another load call can retry a failed asset.
 const p=a.promise;p.then(()=>{if(a.promise===p)a.promise=null;},()=>{if(a.promise===p)a.promise=null;});return p;
}
function load(kind){return kind==='one'||kind==='omega'?loadOne(kind):Promise.all([loadOne('one'),loadOne('omega')]).then(()=>true);}
function ready(kind){return kind==='one'||kind==='omega'?atlases[kind].status==='ready':atlases.one.status==='ready'&&atlases.omega.status==='ready';}
function setAtlasSource(kind,src){
 if(!atlases[kind]||!src)return false;const a=atlases[kind];a.src=String(src);a.image=null;a.frames=null;a.error=null;a.status='idle';a.promise=null;return true;
}
function atlasStatus(kind){const a=atlases[kind];return a?{status:a.status,src:a.src,attempt:a.attempt,error:a.error?String(a.error.message||a.error):null}:null;}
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
 worldObjects(ctx,kind,w,t,false);drawAtlasActor(ctx,kind,s,t,f,w);worldObjects(ctx,kind,w,t,true);
 if(kind==='one'&&(s.curtainClosed||s.resting))alpha(ctx,s.resting?.08:.035,()=>{ctx.fillStyle='#385a61';ctx.fillRect(0,0,width,height);});
 ctx.restore();
}
window.CityCompanionArt={width,height,draw,load,ready,setAtlasSource,status:atlasStatus,poseNames,revision:2};
})();
