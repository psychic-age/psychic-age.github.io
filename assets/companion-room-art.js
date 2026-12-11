/* CITYNET companion rooms. Native, deterministic Canvas2D pixel art; no image or font dependencies. */
(function(){
'use strict';
const width=400,height=232,TAU=Math.PI*2;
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
 if(!c){c=surface();if(c){const b=c.getContext('2d',{alpha:false});if(b){(kind==='omega'?sewerBackground:wardBackground)(brush(b));backgrounds.set(kind,c);}else c=null;}}
 if(c)ctx.drawImage(c,0,0);else (kind==='omega'?sewerBackground:wardBackground)(brush(ctx));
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
 r(0,0,400,232,'#c9d2cf');r(0,0,400,8,'#9caca8');r(0,8,400,2,'#e4e9df');
 for(let x=0;x<400;x+=80){r(x,11,1,145,'#bac6c1');r(x+1,11,1,145,'#d7dfd6');}
 r(0,142,400,14,'#aabbb1');r(0,154,400,4,'#6d8881');r(0,158,400,74,'#a6b8aa');
 for(const y of [169,189,214]){r(0,y,400,1,'#91a79a');r(0,y+1,400,1,'#c1cdbb');}
 for(let i=-3;i<7;i++)line(195+i*38,158,195+i*62,232,'#95aa9c');
 // Deep city window with two glazing planes and a sill.
 frame(16,22,164,106,'#8ea4a6','#7a9295','#e9eee3');r(22,28,152,92,'#c2d5d4');
 r(22,28,152,29,'#bfd5d8');r(22,57,152,32,'#d4e0da');r(22,89,152,31,'#bbcfc9');
 for(const [x,y,w] of [[29,40,30],[79,34,23],[123,48,36]]){r(x,y,w,2,'#e5ebe1');r(x+7,y-2,w-13,2,'#e5ebe1');}
 for(let i=0;i<13;i++){
  const x=24+i*12,h=14+(i*13)%40,c=i%3===0?'#819d9f':'#96b0af';r(x,120-h,10,h,c);
  if(i%4===1)r(x+3,117-h,2,3,c);
  for(let y=125-h;y<118;y+=7){r(x+2,y,2,2,'#c4d4c7');r(x+6,y,2,2,'#adc4bf');}
 }
 r(100,28,4,92,'#8da5a7');r(101,28,1,92,'#dce6dc');r(22,74,152,3,'#91a9aa');
 r(12,126,172,4,'#dce3d5');r(15,130,166,3,'#7f9992');r(15,20,168,2,'#697f7d');
 // Low patient bed. A tucked sheet, seams, rail sockets and wheels remain visible behind Ai.
 r(21,197,134,4,'#8a9e91');r(23,154,129,28,'#b8c7b8');r(26,151,124,25,'#e8ecdf');
 r(29,153,118,20,'#f0f0e5');r(72,155,73,18,'#dce4d6');r(74,156,69,2,'#eff0e5');
 r(29,153,36,12,'#f4f1e5');r(31,151,32,2,'#e7e7d9');r(32,163,31,2,'#c8d2c2');
 r(25,174,126,10,'#9fafa0');r(26,175,124,2,'#d0dbc9');r(30,183,5,16,'#718b80');r(141,183,5,16,'#718b80');
 r(27,199,11,4,'#566f67');r(138,199,11,4,'#566f67');r(29,199,4,2,'#a7b7a5');r(140,199,4,2,'#a7b7a5');
 r(20,139,3,42,'#779187');r(20,139,43,3,'#91a89a');r(60,139,3,12,'#779187');r(21,140,40,1,'#d7e2d1');
 // Bedside cabinet and small table for cake, water and personal objects.
 frame(280,154,41,45,'#bacbbd','#7f988d','#e8ecde');r(281,171,39,2,'#8ea69a');r(297,163,9,2,'#6c887f');r(297,183,9,2,'#6c887f');
 r(282,199,4,5,'#70897e');r(315,199,4,5,'#70897e');
 r(274,151,52,4,'#dae2d3');r(286,139,13,11,'#eeeede');r(286,139,13,2,'#c2d0bc');r(299,141,4,7,'#b4c6b7');r(300,143,1,3,'#d3ddce');
 r(306,145,15,5,'#a19ca7');r(308,143,11,2,'#d7d0c7');r(309,146,10,1,'#e5ddd0');
 r(146,165,44,4,'#b1bdb0');r(148,169,3,34,'#7c9588');r(185,169,3,34,'#7c9588');r(144,164,48,2,'#e0e5d5');
 // ECG monitor and wall controls, never a flashing emergency signal.
 frame(315,42,68,47,'#4e6669','#667e7c','#d3ded3');r(320,47,58,34,'#263f42');
 r(323,50,52,1,'#355354');r(323,57,52,1,'#355354');r(323,64,52,1,'#355354');r(323,71,52,1,'#355354');r(323,78,52,1,'#355354');
 for(let x=326;x<376;x+=10)r(x,49,1,30,'#314e50');
 r(322,84,4,2,'#bfd3b8');r(329,84,3,2,'#a7bdb6');r(369,84,6,2,'#839e99');
 r(347,90,4,30,'#6d8580');r(339,118,20,3,'#94a89b');
 frame(343,108,35,26,'#c6d5c7','#8aa297','#e3eadd');r(349,115,9,4,'#8aa39c');r(363,115,7,4,'#9cac9d');
 r(350,125,19,2,'#9ab1a2');
 // IV stand and bag. The thin line is a visible room object, not attached without an action.
 r(268,76,2,126,'#748d84');r(263,75,13,2,'#79938b');r(257,201,25,3,'#718b80');r(259,204,4,3,'#516d63');r(277,204,4,3,'#516d63');
 line(264,77,264,82,'#79938b');line(274,77,274,82,'#79938b');
 frame(257,83,15,25,'#c7dfd7','#8aa69c','#e7f0e4');r(259,94,11,11,'#a8ccc6');r(259,87,7,2,'#e4eade');r(262,108,5,3,'#8daaa0');
 line(264,111,264,128,'#d7e4d4');line(264,128,259,137,'#d7e4d4');line(259,137,260,159,'#d7e4d4');
 // Door, little clock and wall shelf make a usable room without covering the character.
 frame(350,147,34,47,'#b6c4b7','#879e90','#dce4d5');r(353,151,28,36,'#c1cec0');r(356,164,3,9,'#839d91');r(354,190,26,2,'#96ad9c');
 frame(202,17,22,18,'#e4e9dc','#879c92','#f4f1e5');r(212,21,1,7,'#667e75');r(213,26,5,1,'#667e75');r(205,21,1,1,'#93a599');r(220,21,1,1,'#93a599');
 r(234,37,58,4,'#9bada1');r(238,27,9,10,'#b7b4b0');r(248,24,7,13,'#a0b9b0');r(256,29,6,8,'#c7c4b1');r(266,32,21,5,'#e1e5d6');
 // Floor mat and restrained foreground texture.
 r(175,207,84,10,'#9db3a1');r(178,209,78,5,'#afc1aa');r(179,215,76,1,'#849f8d');
 for(let i=0;i<21;i++)r(5+(i*53)%389,219+(i*7)%11,2+(i%3),1,i%2?'#bdcbb7':'#96af9d');
}
function curtains(b,s,t,f){
 const {r}=b,target=s.curtainClosed?80:10,tug=f.action==='curtain'?Math.sin(f.age*2.2)*2*f.envelope:0;
 // The saved position is visible even when the caller freezes time for reduced motion.
 const close=Math.max(s.resting?26:10,target+tug),flutter=Math.sin(t*.7)*1.2;
 for(const side of [0,1]){
  const w=Math.round(close+(side?0:2)),x=side?178-w:18;
  r(x,23,w,111,'#9cb5ab');r(x+2,24,w-3,2,'#d8e1d0');
  for(let xx=0;xx<w;xx+=6){r(x+xx+1,26,2,106,'#b4c9ba');r(x+xx+3,29,1,102,'#8ca99f');}
  r(x+2,131+Math.round(flutter*(side?-1:1)),w-3,3,'#a6bfb0');
  for(let xx=2;xx<w;xx+=6)r(x+xx,21,2,3,'#607d74');
 }
 if(s.resting)alpha(b.ctx,.12,()=>r(22,28,152,92,'#7f9890'));
}
function wardMotion(b,s,t,f){
 const {r,line}=b;
 // Passing distant transit stays within the city window.
 clip(b.ctx,23,29,150,90,()=>{const x=22+(t*3.1)%192-31;r(x,109,28,3,'#cadacf');for(let i=0;i<5;i++)r(x+2+i*5,110,3,1,'#8faea9');});
 curtains(b,s,t,f);
 const speed=s.resting?7:10+(100-s.calm)*.04,offset=t*speed;
 clip(b.ctx,322,49,54,29,()=>{
  const sample=z=>{const u=((z%31)+31)%31;return u<10?0:u<13?-(u-10):u<15?-(15-u)*3:u<17?5+(u-15)*2:u<19?9-(u-17)*6:u<22?-(22-u):0;};
  for(let x=323;x<375;x++)line(x,65+sample(x+offset),x+1,65+sample(x+1+offset),'#c0d9b9');
  r(328,74,12,1,'#7fa79b');r(344,74,8,1,'#7fa79b');
 });
 const drip=(t*.65)%1;if(drip<.8)r(264,112+Math.floor(drip*16),1,2,'#86b8b1');
 // Afternoon dust in a narrow shaft, not a full-canvas bobbing effect.
 alpha(b.ctx,.36,()=>{for(let i=0;i<6;i++)r(78+(i*19)%70+Math.sin(t*.25+i)*2,42+(i*23+t*1.5)%85,1,1,'#f4f0d8');});
 if(s.actions>0){r(154,161,18,2,'#d6ddce');r(157,160,13,1,'#eae9d8');}
}
function sparkle(b,x,y,color,size=3){b.r(x,y-size,1,size*2+1,color);b.r(x-size,y,size*2+1,1,color);}
function cake(b,x,y,amount=1){
 const {r,p}=b;r(x-3,y+13,29,3,'#d8dfd0');r(x,y+12,23,2,'#eeeede');
 if(amount<=0)return;
 const w=amount<.45?12:20;r(x+2,y+3,w,9,'#dcc6a3');r(x+2,y+6,w,2,'#bf8990');r(x+2,y+9,w,2,'#ead8bc');r(x+2,y+2,w,3,'#f2ecdb');
 r(x+4,y+4,2,2,'#f2ecdb');r(x+w-2,y+3,2,2,'#f2ecdb');r(x+8,y,5,3,'#ac646b');r(x+9,y-1,2,2,'#718e67');
 if(amount<.45){r(x+16,y+11,2,2,'#cbb18b');r(x+21,y+12,1,1,'#cbb18b');}
}
function aiCharacter(b,s,t,f){
 const resting=s.resting,breath=Math.sin(t*(resting?.95:1.35))*(s.calm<35?.9:.5);
 const scale=1.66,x=resting?97:193,y=resting?48:54;
 const a=b.child(x,y+breath,scale),hair='#eee5ca',skin='#efd1b6',cloth='#f1f2ec',shade='#e2e7dc';
 const {r}=a,listen=f.action==='talk'?Math.sin(f.age*1.5)*(.25+s.trust*.006)*f.envelope:0;
 // The silhouette, large image-right fringe, sole green square eye and long white gown follow the reference.
 const head=a.child(listen,0);head.r(11,0,23,4,hair);head.r(7,2,28,6,hair);head.r(5,8,35,42,hair);
 head.r(10,15,25,27,skin);head.r(10,14,13,3,skin);head.r(31,11,4,4,skin);
 head.r(23,8,8,19,hair);head.r(23,13,8,14,hair);
 head.r(8,10,1,26,'#f3ecd6');head.r(38,14,1,33,'#e4dabe');head.r(6,42,2,7,'#e8dec2');
 const blink=resting||((t+(s.actions%7)*.3)%6.4>6.15)||s.energy<18&&(t%4.2>2.4);
 head.r(13,blink?24:21,4,blink?1:5,blink?'#7c9972':'#51975b');
 head.r(19+(f.action==='talk'?Math.round(Math.sin(f.age*2)*.5):0),33,8,3,'#a37b70');
 r(12,43,20,5,cloth);r(16,45,13,3,'#959d9f');
 const hem=resting?29:43;
 r(15,49,17,hem,cloth);r(30,58,2,hem-9,shade);r(16,49+hem-2,14,2,'#e7eadf');
 const lift=(f.action==='cake'?3:f.action==='play'?5:0)*f.envelope,sw=Math.sin(t*.8)*.55;
 const left=a.child(0,sw-lift),right=a.child(0,-sw-lift*.4);
 left.r(0,53,4,24,hair);left.r(4,49,11,28,cloth);left.r(5,75,9,2,shade);
 right.r(40,53,3,24,hair);right.r(32,49,8,28,cloth);right.r(32,75,7,2,shade);
 r(5,53,34,4,'#a5abad');
 if(resting){r(8,78,30,4,'#e9ede2');r(10,82,29,2,'#d2ddcf');}
 // Actions move objects and individual joints; the head never receives a second eye or teeth.
 if(f.action==='cake'){
  const float=Math.sin(f.age*1.6)*2,yy=149-12*f.envelope+float;
  cake(b,170,yy,f.progress>.65?.35:1);
  if(f.progress>.56&&f.progress<.88){b.r(204,149,2,2,'#dcc6a3');b.r(198,153,1,1,'#dcc6a3');}
 }else if(s.satiety>74&&s.actions>0)cake(b,153,148,0);
 if(f.action==='play'){
  for(let i=0;i<3;i++){
   const angle=f.age*.9+i*TAU/3,xx=174+Math.cos(angle)*(18+12*f.envelope),yy=112+Math.sin(angle)*(12+8*f.envelope);
   const c=['#b8a7bd','#9bbdb3','#cbbd99'][i];b.frame(xx,yy,8+i,8+i,c,'#879e94','#e5e7d7');
   if(i===1)sparkle(b,xx+14,yy-5,'#d9e7d2',2);
  }
  alpha(b.ctx,.35*f.envelope,()=>{b.r(161,143,9,1,'#a4c8c0');b.r(181,100,5,1,'#bed8ca');});
 }
 if(f.action==='talk'){
  const xx=resting?167:264,yy=resting?63:64;
  b.frame(xx,yy,33,19,'#eef0e3','#9bafa2','#f8f5e9');b.p([[xx+3,yy+18],[xx+3,yy+24],[xx+10,yy+18]],'#9bafa2');
  for(let i=0;i<3;i++)b.r(xx+8+i*7,yy+8+Math.round(Math.sin(f.age*2-i)*.7),3,3,'#a1b29f');
 }
}
function ward(ctx,s,t,f){
 background(ctx,'one');const b=brush(ctx);wardMotion(b,s,t,f);
 alpha(ctx,s.resting?.16:.1,()=>b.r(s.resting?93:189,s.resting?184:210,s.resting?78:84,5,'#557b68'));
 aiCharacter(b,s,t,f);
 if(s.curtainClosed)alpha(ctx,.07,()=>b.r(0,0,400,232,'#647e85'));
 if(s.resting)alpha(ctx,.13,()=>b.r(0,0,400,232,'#586e78'));
 // Foreground gives the room depth without obscuring the patient.
 b.r(0,228,400,4,'#8da695');b.r(0,228,400,1,'#b9cbb4');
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
 r(333,0,19,160,'#173641');r(335,0,3,157,'#4c6b6d');r(340,0,6,157,'#284d57');r(349,0,3,158,'#0f2c37');
 for(const y of [27,74,121]){r(329,y,27,7,'#2e5059');r(331,y+1,22,1,'#6d8880');r(331,y+4,2,2,'#91a295');r(351,y+4,2,2,'#91a295');}
 r(330,156,24,6,'#52716c');r(336,161,13,4,'#142f39');
 r(365,22,4,146,'#213f49');r(388,22,4,146,'#213f49');r(366,23,1,144,'#6c8379');r(389,23,1,144,'#6c8379');
 for(let y=30;y<167;y+=15){r(369,y,19,3,'#35545b');r(369,y,19,1,'#6c8379');}
 // Small warm, shielded maintenance lamp. No white beam or red emergency light.
 frame(26,19,17,13,'#425a5b','#1e3b44','#657a73');r(30,23,9,5,'#a69e79');r(31,23,7,1,'#c5ba94');r(29,28,11,2,'#253f47');
 alpha(b.ctx,.07,()=>p([[29,32],[41,32],[57,91],[13,91]],'#bcbb91'));
 // Stone banks meet a shallow foreground channel. Recessed drainage grate and sediment are visible.
 r(0,164,400,31,'#3c595b');r(0,164,400,3,'#647a71');r(0,167,400,2,'#223f47');
 for(let x=0;x<400;x+=47){r(x,168,2,20,'#27464d');r(x+3,170,40,2,'#58736c');r(x+8,183,24,1,'#2c4b50');}
 p([[0,185],[104,185],[126,198],[0,198]],'#29474d');p([[294,184],[400,184],[400,202],[278,202]],'#29474d');
 r(0,194,400,38,'#183841');r(0,194,400,2,'#597b71');r(0,196,400,1,'#2d5357');
 r(0,219,400,13,'#15323c');
 for(let i=0;i<28;i++){const x=8+(i*67)%385,y=170+(i*19)%20;r(x,y,2+i%3,1,i%2?'#708375':'#223f46');}
 frame(292,177,65,13,'#17323c','#526b67','#789084');for(let x=298;x<353;x+=7)r(x,180,2,7,'#3c595b');
 r(22,186,54,13,'#496466');r(25,184,49,3,'#829283');r(25,198,48,3,'#1c3c43');
 r(29,183,39,3,'#a3afa0');r(32,181,33,2,'#6a827c');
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
  const x=9+(i*53+Math.sin(t*.34+i)*6)%383,y=198+(i*13)%29,w=9+(i*7)%26;
  alpha(b.ctx,.24+.16*(.5+.5*Math.sin(t*.52+i)),()=>{r(x,y,w,1,'#8ea69b');if(i%3===0)r(x+5,y+2,w-7,1,'#4c7371');});
 }
 for(let i=0;i<5;i++)r(186+(i*13)%42+Math.sin(t*.25+i)*3,138+i*7,8+i*2,1,i%2?'#31575b':'#416362');
 // Every falling drop has a separate impact ring; quiet/rest actions never produce flashing light.
 for(const [i,x,top,floor] of [[0,70,134,204],[1,343,165,213],[2,123,44,192]]){
  const phase=(t*(i===2?.13:.23)*speed+i*.31)%1;
  if(phase<.72){const yy=top+(floor-top)*(phase/.72)**1.7;alpha(b.ctx,i===2?.33:.65,()=>r(x,yy,1,phase>.4?3:2,'#9bb3a7'));}
  else alpha(b.ctx,(1-phase)/.28*.5,()=>ripple(b,x,floor,3+(phase-.72)*34,1+(phase-.72)*7,'#8aa899'));
 }
 alpha(b.ctx,.15,()=>{for(let i=0;i<5;i++)r(114+(i*37)%178+Math.sin(t*.2+i)*3,69+(i*29+t*.45)%94,1,1,'#afc2ac');});
 if(f.action==='feed'){
  const eaten=f.progress>.68,n=eaten?2:6;
  for(let i=0;i<n;i++){const x=35+(i*7)%25,y=176+(i*3)%5;r(x,y,6,5,i%2?'#827967':'#9b8872');r(x+1,y,4,1,'#b2a287');}
 }else if(s.satiety>75&&s.actions>0){r(39,181,3,1,'#837d68');r(56,182,2,1,'#837d68');}
 if(f.action==='explore'){
  alpha(b.ctx,.18*f.envelope,()=>{for(let i=0;i<4;i++){r(95+i*14,201+i%2*4,6,2,'#98aa96');r(96+i*14,199+i%2*4,1,2,'#98aa96');}});
 }
}
function omegaBody(b,s,t,f){
 const rest=s.resting,feeding=f.action==='feed',calling=f.action==='call',explore=f.action==='explore';
 const vigour=.28+s.energy/140,walk=rest?0:Math.sin(t*.145)*12*vigour+(explore?Math.sin(f.age*.8)*9*f.envelope:0);
 const sy=rest?1.36:1.6,ground=207,oy=ground-112*sy,p=b.child(-9+walk,oy,1.6,sy);
 const dark='#0b1b24',plate='#182d36',rim='#38545b',black='#061720',hi='#526e6d';
 const breathe=Math.sin(t*(rest?.85:1.08)+(s.calm<25?t*.25:0)),step=rest?0:Math.sin(t*(explore?1.55:.92))*vigour;
 alpha(b.ctx,.22,()=>{b.r(36+walk,205,282,6,'#061f2b');b.r(58+walk,211,233,3,'#0a2832');});
 // Far limbs alternate before the body. Small contact movements accompany a real, slow traverse.
 let far=p.child(-step*1.7,-Math.max(0,-step)*1.5);
 far.path('M128 72h25v14h-7v14h14v7h-27v-8h-4v-13h-7z',black);
 far.path('M83 65h15v19h-9v13h-7v10H62v-6h11v-9h5V77z',black);
 far.r(66,106,11,1,'#294951');far.r(143,106,14,1,'#294951');
 // A thick counterbalancing tail. Only the distal curve moves; its root remains connected.
 const tailWarp=(x,y)=>{const w=clamp((x-148)/81,0,1);return[x,y+Math.sin(t*(rest?.48:.72)-w*1.9)*(rest?2.1:3.8)*w*w+(rest?4*w:0)];};
 p.path('M141 66h19v6h13v5h15v2h12v-4h9v-5h7v-8h5V51h4V40h5v18h-3v12h-5v9h-7v8h-10v7h-15v1h-18v-4h-14v-6h-16z',dark,tailWarp);
 p.path('M153 73h8v5h13v5h16v3h12v-4h10v-6h7v-7h4v-7h2v10h-5v9h-7v7h-11v4h-17v-2h-13v-4h-14z',plate,tailWarp);
 p.path('M159 75l4-10 4 12 10-8-1 13 11-9-2 13 13-8-3 12 13-8-4 9h-19l-22-8z',black,tailWarp);
 for(const [x,y,w] of [[159,79,5],[173,85,6],[188,89,8],[203,84,5],[215,75,4],[223,61,2]]){
  const at=tailWarp(x,y);p.r(at[0],at[1],w,1,rim);p.r(at[0]+w,at[1]+1,1,2,rim);
 }
 p.path('M215 78h3v-7h3v-9h2v-9h2v-9h1v12h-2v10h-3v10h-3v6z','#426168',tailWarp);
 // Breath expands the rib plates around a stable lower chest, rather than moving the whole sprite.
 const chest=p.child(0,79,1,1+breathe*(rest?.008:.014)).child(0,-79);
 chest.path('M74 55h13v-8h24v5h16v8h15v7h15v15h-7v11h-23v-7h-15v-8H91v-6H78z',dark);
 chest.path('M85 57h23v1h13v7h14v6h11v12h-11v-5h-17v-6H99v-7H87z',plate);
 chest.path('M111 70h19v5h14v8h-7v9h-17v-7h-10z',plate);
 const quills=chest.child(105,64,1,1,Math.sin(t*(rest?.65:1.08))*.006).child(-105,-64);
 quills.path('M74 58l9-24 2 16 15-30-4 28 24-35-14 38 31-38-22 41 37-31-27 37 40-25-28 33 40-16-34 25 42-6-35 16 31 6-37 3-13-11-16-9-13-4z',black);
 quills.path('M87 49l13-29-8 30zM99 48l21-35-16 37zM111 52l26-39-20 41zM122 57l30-34-24 36zM134 65l31-30-26 33zM144 71l33-20-26 23z',rim);
 quills.path('M99 46l21-33-18 34zM113 49l24-36-21 38zM135 62l30-27-27 29z','#4a686c');
 chest.path('M81 56h16v-3h13v6h12v6h12v7h11v11h-8v-7h-13v-6h-14v-6H93v4H80z',plate);
 for(const [x,y,w] of [[84,59,6],[94,61,7],[102,66,6],[111,69,8],[120,73,8],[130,76,6],[138,82,5],[118,80,5],[126,85,5]]){
  chest.r(x,y,w,1,rim);chest.r(x+w,y+1,1,2,rim);chest.r(x+2,y+2,w-3,1,'#223c45');
 }
 chest.path('M97 70h7v3h9v4h-2v1h-8v-3h-6z','#29444d');
 // The front hand is large and clawed. Its wrist moves a few pixels while the contact feet stay readable.
 const fore=p.child(step*1.6,-Math.max(0,step)*2.2);
 fore.path('M83 63h18v9h-3v16h-9v10h-8v10H55v-5h9v-7h11V85h4V71z',dark);
 fore.path('M84 69h9v13h-6v12h-9v7H67v-3h9V86h5z',plate);
 fore.path('M58 104h5v7h-7v-3h-4v-3zM66 104h5v7h-7v-3h-3zM74 103h5v7h-7v-3h-3z','#304d55');
 fore.r(84,75,5,1,rim);fore.r(81,86,4,1,rim);fore.r(76,95,4,1,rim);
 fore.r(54,110,7,2,'#9ba89b');fore.r(63,110,7,2,'#9ba89b');fore.r(72,109,7,2,'#9ba89b');
 const hind=p.child(-step*1.2,-Math.max(0,-step)*1.7);
 hind.path('M134 77h18v7h6v13h-7v7h17v7h-33v-8h7v-9h-10z',dark);
 hind.path('M138 80h10v7h5v7h-7v10h-7v-3h4V89h-6z',plate);
 hind.r(140,84,6,1,rim);hind.r(146,91,5,1,rim);hind.r(153,108,6,3,'#9ba89b');hind.r(162,108,7,3,'#9ba89b');
 // A smooth, elongated, eyeless dome. No humanoid face, pupils, eye glow or talking mouth.
 const hunger=clamp((42-s.satiety)/42,0,1),lower=feeding?17*f.envelope:(rest?6:hunger*3+breathe*.5),listen=calling?-(1.5+s.trust*.025)*f.envelope:0;
 if(lower>3)p.path('M81 61h11v15l-6 14-15-8 1-13z',dark);
 const head=p.child(81,65+lower+listen,1,1,calling?.035*f.envelope:Math.sin(t*.55)*.01).child(-81,-65);
 head.path('M43 51h10v-5h18v4h11v7h7v15h-6v11H69v7H55v-6H43v-8h-7V62h3V55h4z',dark);
 head.path('M45 53h9v-4h16v4h9v5h5v9H43V61h-3v-4h5z',plate);
 head.r(49,51,18,2,rim);head.r(43,56,5,2,rim);head.r(68,53,8,2,rim);head.r(76,58,4,2,rim);
 head.r(52,54,16,1,'#203b44');head.r(42,65,30,1,'#203b44');head.r(79,65,4,4,'#122a34');
 const jawOpen=feeding?(1.2+Math.sin(f.age*2.1)*.7)*f.envelope:hunger*(.6+.5*Math.sin(t*1.3));
 const jaw=head.child(0,jawOpen);
 jaw.path('M43 73h12v4h11v-3h12v6H66v5H54v-4H43z',black);
 jaw.r(47,76,8,2,'#5a3b43');jaw.r(56,79,9,2,'#67414a');jaw.r(67,77,7,2,'#5d3b45');
 for(const [x,y] of [[48,75],[52,77],[56,78],[61,78],[66,77],[70,76]])jaw.r(x,y,1,2,'#b3bba7');jaw.r(58,82,2,1,'#8b9c90');
 jaw.r(53,85,11,1,'#203b45');head.r(74,82,4,1,rim);
 if(calling){
  const at=22+walk,yy=143+listen*1.6,phase=(f.age*.45)%1;
  alpha(b.ctx,.45*f.envelope*(1-phase),()=>{b.line(at-8-phase*13,yy-7,at-11-phase*13,yy,'#90aca0');b.line(at-11-phase*13,yy,at-8-phase*13,yy+7,'#90aca0');b.line(at-2-phase*7,yy-4,at-4-phase*7,yy,'#8aa59a');});
 }
 if(s.calm<18&&!rest){
  for(const [i,x,y] of [[0,22,187],[1,283,192],[2,312,183]]){
   const lift=2+Math.sin(t*.9+i)*2;b.r(x,y-lift,5+i,3,'#74877b');b.r(x+1,y-lift,3,1,'#9aab93');
  }
 }
}
function omega(ctx,s,t,f){
 background(ctx,'omega');const b=brush(ctx);sewerMotion(b,s,t,f);
 const fade=f.action==='quiet'?1-.24*f.envelope:1;
 alpha(ctx,fade,()=>omegaBody(b,s,t,f));
 // Shallow water crosses the nearest planted claws without hiding the silhouette.
 alpha(ctx,.34,()=>{for(let i=0;i<6;i++){const x=32+i*61+Math.sin(t*.4+i)*4;b.r(x,212+i%2*5,23,1,'#6d948b');b.r(x+7,214+i%2*5,11,1,'#426e6d');}});
 b.r(0,229,400,3,'#102d38');b.r(0,228,400,1,'#284d52');
 if(s.resting)alpha(ctx,.1,()=>b.r(0,0,400,232,'#0d2534'));
}
function draw(ctx,kind,state,time,feedback){
 if(!ctx)return;
 const src=state||{},s={satiety:stat(src.satiety),energy:stat(src.energy),trust:stat(src.trust,30),calm:stat(src.calm),actions:stat(src.actions,0),resting:!!src.resting,curtainClosed:!!src.curtainClosed},t=finite(time,0),f=reaction(feedback,t);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;ctx.clearRect(0,0,width,height);
 (kind==='omega'?omega:ward)(ctx,s,t,f);ctx.restore();
}
window.CityCompanionArt={width,height,draw,revision:1};
})();
