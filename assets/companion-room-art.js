/* CITYNET companion rooms: ward v6 and Omega v3 use complete illustrated PNG frames. */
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
 const target=Number.isFinite(s.curtainExtent)?s.curtainExtent:s.curtainClosed?68:10,tug=f.action==='curtain'?Math.sin(f.age*2.2)*f.envelope:0,w=Math.max(10,target+tug);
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
const wardGestures=Object.freeze(['nod','shake','sway','hop','lean','bow','shiver','doze','tap','peek','reach','rock','stretch','nuzzle','cuddle','squeeze','pat','rub','brush','wipe','check','draw','press','wrap','offer','catch','toss','clap','shrug','sigh','giggle','yawn','tiptoe','kick','swing']);
const wardEffects=Object.freeze(['steam','cake','crumbs','tea','pour','blanket','pillow','sparkles','stars','paper','crane','plane','chart','pen','book','page','ribbon','comb','pulse','thermometer','stethoscope','flowers','water','music','notes','curtain','sunbeam','moon','zzz','question','exclaim','leaf','bubble','ball','blocks','cards','gift','clock','phone','photo','clean','dust','footsteps','rain','syringe','vial','cotton','bandage_strip','tourniquet','medical_tray','gloves','antiseptic','swab','plaster','gauze','sticker','water_glass','napkin','tissue','spoon','fork','strawberry','cookie','soup','toothbrush','towel','slippers','mirror','hairclip','bookmark','puzzle','dice','chess','snowglobe','lantern','umbrella']);
const wardContacts=Object.freeze(['hug','side_hug','back_hug','hand_hold','pinky','wrist','support','head_pat','hair_tuck','cheek_touch','shoulder_lean','arm_link','high_five','hand_warm','blood_draw','bandage','forehead_check','stethoscope','dance_pair','thumb_rub','palm_trace','two_hand_hold','shoulder_pat','coat_tug','sleeve_tug','blanket_tuck','pillow_adjust','hair_brush','face_wipe','button_fix','stretch_together','balance_support','share_book','serve_tea','shared_cake','paper_pass','forehead_rest','back_to_back','help_up','cup_clink']);
const wardAliases={
 one:{listen:'idle',write:'paper',offer:'cake',check:'wave',reach:'stretch',adjust:'wave',carry:'paper',turn:'idle',peek:'blink',doze:'sit',lean:'sit',comb:'wave'},
 eddie:{stretch:'adjust',drink:'carry',sleep:'listen',wave:'offer',paper:'write',cake:'offer',float:'reach',dance:'turn',doze:'listen',lean:'sit'}
};
function wholeSpriteOffset(w,t){
 const phase=Math.max(0,finite(w.poseTime,t)),dir=w.facing===-1?-1:1;
 let x=0,y=0;
 switch(w.gesture){
  case 'hop':y=-Math.max(0,Math.sin(phase*4.5))*7;break;
  case 'sway':case 'rock':case 'swing':x=Math.sin(phase*1.8)*2;break;
  case 'peek':x=dir*3*(.5+.5*Math.sin(phase*1.8));break;
  case 'shiver':x=Math.sin(phase*20);break;
  case 'tiptoe':y=-3*(.5+.5*Math.sin(phase*1.8));break;
 }
 return {x:Math.round(x),y:Math.round(y)};
}
function wardDaylight(ctx,w,t){
 const b=brush(ctx,[2,0,0,2,0,0]),hour=finite(w.routine?.hour,12),minute=finite(w.routine?.minute,0);
 const night=hour>=23||hour<5,late=hour>=20,evening=hour>=17&&hour<20,dawn=hour>=5&&hour<7;
 const sky=night?'#8192aa':late?'#a6b4c6':evening?'#ead9d4':dawn?'#e4e2ee':'#dce9f0';
 const city=night?'#6c7d94':late?'#8a9aad':evening?'#bdacb1':'#b9c9d3';
 b.r(35,26,138,79,sky);b.r(35,77,138,28,night?'#899aaf':evening?'#e8dedb':dawn?'#e9e6ef':'#e6eef2');
 for(const [x,h,ww] of [[40,24,18],[63,35,20],[89,19,16],[110,42,22],[139,28,21]]){
  b.r(x,105-h,ww,h,city);
  for(let yy=109-h;yy<102;yy+=10)for(let xx=x+4;xx<x+ww-2;xx+=8)b.r(xx,yy,3,4,night||late?'#dfd8b8':'#eaf1f4');
 }
 if(night||late){
  b.r(139,34,9,11,'#fff5d8');b.r(136,37,13,6,'#fff5d8');b.r(143,33,7,9,sky);
  for(const [i,x,y] of [[0,54,34],[1,83,45],[2,119,31],[3,156,57]])alpha(ctx,.5+.16*Math.sin(t*.7+i),()=>sparkle(b,x,y,'#eef0ec',1));
 }else{
  b.r(evening?145:51,evening?63:34,13,13,evening?'#f4d4b5':'#f8f1d5');
  for(const [i,x,y,ww] of [[0,73,40,24],[1,123,33,27]]){
   const drift=Math.sin(t*.025+i)*4;b.r(x+drift,y,ww,3,'#f6f9fa');b.r(x+drift+6,y-3,ww-12,3,'#f6f9fa');
  }
 }
 b.r(101,26,4,79,'#b2bdc6');b.r(102,26,1,79,'#ffffff');b.r(35,63,138,3,'#b8c4cd');
 // Keep the room white: shade the room architecture before painting the two companions.
 if(night||late||evening||dawn)alpha(ctx,night?.14:late?.08:evening?.045:.035,()=>{b.r(0,0,400,232,night?'#617289':evening?'#d8ad9d':'#9eafc4');});
 if(!w.curtainClosed&&!night&&!late)alpha(ctx,evening?.14:.10,()=>b.p([[43,111],[118,111],[264,232],[127,232]],evening?'#efd6b2':'#fffef1'));
 // Quiet wall clock and small personal objects, each with a real room hotspot.
 b.frame(207,22,18,18,'#f8fafb','#9aaab9','#ffffff');b.r(215,24,1,2,'#a0aebc');b.r(215,36,1,2,'#a0aebc');b.r(209,30,2,1,'#a0aebc');b.r(221,30,2,1,'#a0aebc');
 const mh=minute/60*TAU-Math.PI/2,hh=((hour%12)+minute/60)/12*TAU-Math.PI/2;
 b.line(216,31,216+Math.cos(mh)*6,31+Math.sin(mh)*6,'#6c7e8f');b.line(216,31,216+Math.cos(hh)*4,31+Math.sin(hh)*4,'#536573');b.r(215,30,2,2,'#536573');
 b.r(323,101,11,9,'#c8b6ae');b.r(321,100,15,3,'#decfc6');b.line(328,100,328,88,'#829689');
 b.p([[328,94],[321,86],[319,87],[320,93],[328,97]],'#a2b5a5');b.p([[328,91],[333,84],[336,85],[335,90],[328,95]],'#88a394');
 b.frame(349,99,19,11,'#e4e9ef','#9cabb9','#ffffff');b.r(352,102,5,5,'#8396a6');b.r(359,102,6,2,'#f8fafc');b.r(359,105,2,2,'#8495a5');b.line(362,99,366,91,'#9aabba');
 // A small rolling supply cart leaves the clinical interaction reachable beside both companions.
 // Its tray hotspot is native [686,344,70,40].
 b.frame(343,178,35,5,'#f7fafb','#a6b6c1','#ffffff');b.r(346,183,2,20,'#a5b5c0');b.r(373,183,2,20,'#a5b5c0');
 b.frame(343,194,35,4,'#edf1f4','#a6b6c1');b.r(344,203,6,3,'#8193a2');b.r(371,203,6,3,'#8193a2');
 for(let i=0;i<3;i++){b.frame(347+i*5,171,4,8,'#eaf3f6','#b4c4cd');b.r(347+i*5,169,4,3,i===1?'#b69aae':'#a6bdc9');}
 b.r(364,175,9,3,'#fbfbf7');b.r(366,172,4,4,'#e4ebec');b.r(350,189,18,3,'#e5eaf0');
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
 omega:{sourceWidth:1254,sourceHeight:1254,columns:4,rows:4,boxes:measured.omega,feet:footlines.omega,anchors:null,scale:1.4,anchorX:146,nativeFacing:-1}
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
function actorPlayer(){return window.CityActorSpritePlayer||null;}
function nativeWard(){return !!window.CityWardStories?.nativeMotionRevision;}
function originalWard(){return !!(window.CityWardOriginalFrames||window.CityWardStories?.originalSourceRevision||nativeWard());}
function usesWardPairs(){return nativeWard()||!originalWard();}
function wardPairPlayer(){
 if(!usesWardPairs())return null;
 const player=window.CityWardSpritePlayer;
 if(nativeWard()&&(!window.CityWardNativePairFrames||player?.nativeSource?.()!==true))return null;
 return player||null;
}
function pairStatus(){
 if(!usesWardPairs())return {status:'source-pack',types:0};
 return wardPairPlayer()?.status?.()||{status:'error',error:nativeWard()?'The source-style paired sprite metadata or player is not loaded.':'The paired PNG sprite player is not loaded.'};
}
function usesPixelActors(){return !!(actorPlayer()||window.CityActorSpriteFrames||nativeOmega());}
function loadActor(kind,baseOnly=false,room='one'){return actorPlayer()?actorPlayer().load(kind,{baseOnly,room}):usesPixelActors()?Promise.reject(new Error('The complete pixel actor player is not loaded.')):loadOne(kind);}
function actorReady(kind,baseOnly=false,room='one'){return actorPlayer()?actorPlayer().ready(kind,{baseOnly,room}):!usesPixelActors()&&atlases[kind]?.status==='ready';}
function nativeOmega(){return !!(window.CityOmegaScenes?.nativePairRevision||window.CityOmegaNativePairFrames);}
function omegaPlayer(){const player=window.CityOmegaSpritePlayer;return nativeOmega()&&player?.nativePairMode?.()!==true?null:player||null;}
function pixelOmega(){return nativeOmega()||omegaPlayer()?.pixelMode?.()===true;}
function nativeOmegaPairActive(w){return nativeOmega()&&w?.ai?.present&&['perform','release'].includes(w.sprite?.phase)&&(w.sprite?.paired||omegaPlayer()?.isPair?.(w.sprite?.type));}
function load(kind){
 const loadPairs=()=>!usesWardPairs()?Promise.resolve(true):wardPairPlayer()?wardPairPlayer().load():Promise.reject(new Error(pairStatus().error));
 if(kind==='one'&&window.CityWardReviewedFrames?.pairedOnly)return loadPairs();
 if(kind==='one')return Promise.all([loadActor('one'),loadActor('eddie'),loadPairs()]).then(()=>true);
 if(kind==='eddie')return loadActor(kind);
 if(kind==='omega'){const player=omegaPlayer(),animation=player?player.load():Promise.reject(new Error('The Omega PNG sprite player is not loaded.'));return Promise.all([...(pixelOmega()?[]:[loadOne('omega')]),loadActor('one',!nativeOmega(),'omega'),animation]).then(()=>true);}
 // Each room can finish loading even when the other room reports a missing image.
 return Promise.allSettled([load('one'),load('omega')]).then(results=>{const failed=results.find(r=>r.status==='rejected');if(failed)throw failed.reason;return true;});
}
function ready(kind){
 if(kind==='one'&&window.CityWardReviewedFrames?.pairedOnly)return window.CityWardReviewedFrames.status==='ready'&&wardPairPlayer()?.ready()===true;
 if(kind==='one')return actorReady('one')&&actorReady('eddie')&&(!usesWardPairs()||wardPairPlayer()?.ready()===true);
 if(kind==='eddie')return actorReady('eddie');
 if(kind==='omega')return (pixelOmega()||atlases.omega.status==='ready')&&actorReady('one',!nativeOmega(),'omega')&&omegaPlayer()?.ready()===true;
 return ready('one')&&ready('omega');
}
function reviewedRestWorld(world){
 const w=world||{},e=w.eddie||{};
 return {...w,moving:false,eddie:{...e,moving:false},story:{phase:'perform'},contact:{type:'forehead_rest',phase:'release',progress:1,
  pairAnchor:{x:(finite(w.x,490)+finite(e.x,310))/2,y:Math.max(finite(w.y,400),finite(e.y,400)),aiSide:'right'}}};
}
function reviewedDrawWorld(world){return wardPairPlayer()?.selection(world)?world:reviewedRestWorld(world);}
function loadForWorld(world){
 const w=world||{},pairs=wardPairPlayer(),pair=pairs?.selection(w),actor=actorPlayer();
 if(window.CityWardReviewedFrames?.pairedOnly){
  if(window.CityWardReviewedFrames.status!=='ready')return Promise.reject(new Error('The reviewed ward catalogue is unavailable.'));
  return pair?pairs.load(pair.type):pairs.loadFrame('forehead_rest',3);
 }
 if(pair)return pairs.load(pair.type);
 if(!actor?.loadSelection)return Promise.reject(new Error('The current ward drawing loader is unavailable.'));
 if(w.eddie?.present===false)return actor.loadSelection('one',w,w.time,{room:'one'});
 return Promise.all([actor.loadSelection('one',w,w.time,{room:'one'}),actor.loadSelection('eddie',w.eddie||{},w.time,{room:'one'})]).then(()=>true);
}
function readyForWorld(world){
 const w=world||{},pairs=wardPairPlayer(),pair=pairs?.selection(w),actor=actorPlayer();
 if(window.CityWardReviewedFrames?.pairedOnly)return window.CityWardReviewedFrames.status==='ready'&&(pair?pairs.ready(pair.type):pairs?.readyFrame('forehead_rest',3)===true);
 if(pair)return pairs.ready(pair.type);
 return !!actor?.readySelection('one',w,w.time,{room:'one'})&&(w.eddie?.present===false||actor.readySelection('eddie',w.eddie||{},w.time,{room:'one'}));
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
function atlasStatus(kind){
 if(kind==='one'&&window.CityWardReviewedFrames?.pairedOnly)return {...pairStatus(),mode:'reviewed-pairs',idleReady:wardPairPlayer()?.readyFrame('forehead_rest',3)===true};
 const actor=actorPlayer();
 if(actor&&(kind==='one'||kind==='eddie'))return {...actor.status(kind),...(kind==='one'?{companion:actor.status('eddie'),pairs:pairStatus()}:{})};
 if(usesPixelActors()&&!actor&&(kind==='one'||kind==='eddie'))return {status:'error',error:'The complete pixel actor player is not loaded.'};
 if(kind==='omega'&&pixelOmega())return {...(omegaPlayer()?.status()||{status:'error',error:'The Omega PNG sprite player is not loaded.'}),companion:actor?actor.status('one',{baseOnly:!nativeOmega(),room:'omega'}):{status:'error',error:'The original Ai sprite player is not loaded.'}};
 const a=atlases[kind];return a?{status:a.status,src:a.src,attempt:a.attempt,error:a.error?String(a.error.message||a.error):null,...(kind==='one'?{companion:atlases.eddie.status,pairs:window.CityWardSpritePlayer?.status()||{status:'missing'}}:kind==='omega'?{animation:window.CityOmegaSpritePlayer?.status()||{status:'missing'}}:{})}:null;
}
function actorPose(kind,s,w,t,f){
 let pose=typeof w.pose==='string'?w.pose:(s.resting?'sleep':'idle');
 // The autonomous ward owns its poses. The legacy care model still owns Omega's rest.
 if(kind!=='one'){
  if(s.resting&&!w.moving&&w.pose!=='walk'&&w.pose!=='stalk')pose='sleep';
  if(!s.resting&&pose==='sleep')pose='idle';
 }else pose=wardAliases.one[pose]||pose;
 if(pose==='walk')return {pose,index:1+Math.floor(clamp(finite(w.frame,Math.floor(finite(w.poseTime,t)*8)%4),0,3))};
 if(pose==='stalk'&&w.moving)return {pose,index:1+Math.floor(clamp(finite(w.frame),0,3))};
 if(kind==='one'&&pose==='idle'&&t%6.1>5.94)pose='blink';
 const index=poseNames[kind].indexOf(pose);return {pose:index<0?'idle':pose,index:index<0?0:index};
}
function drawShadow(ctx,kind,x,y,pose,lift){
 const b=brush(ctx),wide=kind==='omega'?246:pose==='sleep'?90:40,tall=kind==='omega'?16:5;
 alpha(ctx,(kind==='omega'?.22:.14)*clamp(1-lift/120,.25,1),()=>{
  b.p([[x-wide/2,y-2],[x-wide/2+8,y-tall],[x+wide/2-8,y-tall],[x+wide/2,y-2],[x+wide/2-8,y+3],[x-wide/2+8,y+3]],kind==='omega'?'#061c26':'#4b6c68');
 });
}
function omegaFallbackPlacement(kind,actor,t){
 const a=atlases[kind],s={resting:actor.resting===true},choice=kind==='one'?wardPose('one',s,actor,t):actorPose('omega',s,actor,t,null);
 const frame=a.frames&&a.frames[choice.index],nativeFacing=kind==='one'?1:-1,flip=(finite(actor.facing,nativeFacing)<0?-1:1)===nativeFacing?1:-1;
 const rawX=finite(actor.x,kind==='omega'?455:260),groundY=finite(actor.y,408),lift=finite(actor.lift);
 const sc=frame?Math.min(frame.scale,(width-12)/frame.w,(height-12)/frame.h):1;
 const dw=frame?Math.round(frame.w*sc):kind==='omega'?400:132,dh=frame?Math.round(frame.h*sc):kind==='omega'?260:232;
 const anchorX=frame?(flip===1?frame.anchorX:frame.w-frame.anchorX)*sc:dw/2,anchorY=frame?frame.anchorY*sc:dh;
 const left=Math.round(clamp(rawX-anchorX,6,width-dw-6)),top=Math.round(clamp(groundY-lift-anchorY,6,height-dh-6));
 return {a,choice,frame,sc,flip,left,top,width:dw,height:dh,groundY,lift,x:left+anchorX,y:top+anchorY};
}
function drawOmegaFallback(ctx,kind,actor,t){
 if(kind==='one'&&usesPixelActors()){
  drawShadow(ctx,kind,finite(actor.x,260),finite(actor.y,408),actor.pose||'idle',finite(actor.lift));
  actorPlayer()?.draw(ctx,kind,actor,t,{room:'omega'});return;
 }
 if(kind==='omega'&&pixelOmega()){
  drawShadow(ctx,kind,finite(actor.x,455),finite(actor.y,408),actor.pose||'idle',finite(actor.lift));
  omegaPlayer()?.drawFallback?.(ctx,actor,t);return;
 }
 const q=omegaFallbackPlacement(kind,actor,t),{a,frame,left,top,flip}=q;
 drawShadow(ctx,kind,q.x,q.groundY,q.choice.pose,q.lift);
 if(a.status!=='ready'||!frame){
  if(a.status==='idle')loadOne(kind).catch(()=>{});
  const b=brush(ctx);alpha(ctx,.5,()=>{for(let i=0;i<3;i++)b.r(q.x-10+i*9,q.y-21,4,4,'#7b9e99');});return;
 }
 ctx.save();ctx.imageSmoothingEnabled=false;
 // One whole original atlas image while a new illustrated action approaches or loads.
 if(flip===-1){ctx.translate(left+q.width,top);ctx.scale(-1,1);ctx.drawImage(a.image,frame.x,frame.y,frame.w,frame.h,0,0,q.width,q.height);}
 else ctx.drawImage(a.image,frame.x,frame.y,frame.w,frame.h,left,top,q.width,q.height);
 ctx.restore();
}
function drawOmegaActors(ctx,w,t){
 const player=omegaPlayer();
 if(nativeOmegaPairActive(w)){player?.draw?.(ctx,w,t);return;}
 const paired=player?.actorBounds?.(w,t)?.ai;
 if(paired&&player.draw(ctx,w,t))return;
 const actors=[{kind:'omega',world:w}];
 if(w.ai?.present)actors.push({kind:'one',world:w.ai});
 actors.sort((a,b)=>finite(a.world.y,408)-finite(b.world.y,408));
 for(const actor of actors){
  if(actor.kind==='omega'&&player?.draw?.(ctx,w,t))continue;
  drawOmegaFallback(ctx,actor.kind,actor.world,t);
 }
}
function omegaInteractionPoints(w,t=0){
 const points=omegaPlayer()?.interactionPoints?.(w,t),result=points?{...points}:{};
 if(nativeOmegaPairActive(w))return result;
 const original=(kind,actor)=>{const q=omegaFallbackPlacement(kind,actor,t);return {x:q.left+q.width*(kind==='omega'?(q.flip===1?.24:.76):.5),y:q.top+q.height*.2};};
 if(!result.omega)result.omega=pixelOmega()?omegaPlayer()?.fallbackPoints?.(w,t)?.omega:original('omega',w);
 if(w.ai?.present&&!result.ai)result.ai=actorPlayer()?actorPlayer().interactionPoints('one',w.ai,t,{room:'omega'})?.head:original('one',w.ai);
 return result;
}
function wardPose(kind,s,w,t){
 if(kind==='one')return actorPose(kind,s,w,t,null);
 let pose=typeof w.pose==='string'?w.pose:'idle';pose=wardAliases.eddie[pose]||pose;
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
 if(usesPixelActors()){
  drawShadow(ctx,kind,finite(w.x,kind==='one'?350:535),finite(w.y,400),w.pose||'idle',finite(w.lift));
  actorPlayer()?.draw(ctx,kind,w,t,{room:'one'});return;
 }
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
 const sc=frame.scale,phase=finite(w.poseTime,t),offset=wholeSpriteOffset(w,t);
 ctx.save();ctx.translate(x+offset.x,y+offset.y);ctx.scale(flip,1);ctx.imageSmoothingEnabled=false;
 // One complete atlas frame; no head slices, limb replacement, crossfade or body warping.
 ctx.drawImage(a.image,frame.x,frame.y,frame.w,frame.h,Math.round(-frame.anchorX*sc),Math.round(-frame.anchorY*sc),Math.round(frame.w*sc),Math.round(frame.h*sc));
 ctx.restore();
 if(kind==='one'&&(choice.pose==='float'||choice.pose==='paper')&&!w.story&&!(w.pair&&w.pair.phase==='interact')){
  for(let i=0;i<3;i++){
   const px=x+(i-1)*35+Math.sin(phase*1.3+i)*6,py=y-153-Math.sin(phase*1.5+i)*10;
   b.frame(px-6,py-8,13,16,'#ffffff','#b2bec9');b.r(px-3,py-4,7,1,'#b2bec9');b.r(px-3,py,5,1,'#b2bec9');
  }
 }
}
function drawMedicalProp(b,type,x,y,u=0){
 const ink='#8ea0ad',white='#fbfcfc',blue='#bfced6',skin='#e4ccb9',blood='#a86170';
 switch(type){
  case 'syringe':b.line(x+13,y,x+27,y,ink,1);b.frame(x-15,y-5,28,10,'#edf5f7',ink);b.r(x-12,y-3,Math.max(2,Math.round(u*21)),6,blood);b.r(x-18,y-9,3,18,ink);b.line(x-30,y,x-17,y,ink,3);b.r(x-32,y-6,3,12,ink);break;
  case 'vial':b.frame(x-6,y-16,12,29,'#edf4f6',ink);b.r(x-4,y+9-Math.round(u*19),8,Math.round(u*19)+2,blood);b.r(x-7,y-20,14,6,'#b39caf');b.r(x-5,y-8,10,7,'#fafbfa');b.r(x-2,y-6,4,2,blue);break;
  case 'cotton':case 'swab':case 'gauze':b.p([[x-10,y-6],[x-4,y-10],[x+8,y-7],[x+12,y+4],[x+6,y+9],[x-8,y+7]],'#d4dfdf');b.p([[x-8,y-5],[x-2,y-8],[x+7,y-5],[x+9,y+3],[x+5,y+7],[x-6,y+5]],white);if(type==='swab')b.line(x+6,y+3,x+28,y+13,blue,3);if(type==='gauze')for(let i=0;i<3;i++)b.line(x-6,y-3+i*4,x+6,y-3+i*4,'#e4e9e6');break;
  case 'bandage_strip':case 'plaster':b.frame(x-20,y-7,40,14,skin,'#c7a890');b.r(x-7,y-6,14,12,'#f7eee3');for(let i=0;i<3;i++)b.r(x-4+i*4,y-1,2,2,'#d1c9bc');break;
  case 'tourniquet':b.line(x-24,y-3,x+17,y+3,'#b29cbd',6);b.r(x+10,y-5,9,13,'#917b9e');b.line(x+14,y+5,x+24,y+18,'#b29cbd',4);break;
  case 'medical_tray':b.frame(x-34,y-6,68,19,'#edf2f4',ink);b.r(x-29,y-3,58,13,'#ffffff');b.r(x-26,y+2,19,5,'#dbe6e8');b.frame(x+8,y-1,15,9,'#ede3ef','#bdabbf');break;
  case 'gloves':for(const dx of [-10,9]){b.p([[x+dx-7,y-3],[x+dx-7,y-12],[x+dx-4,y-13],[x+dx-2,y-17],[x+dx+2,y-17],[x+dx+6,y-12],[x+dx+7,y+3],[x+dx+3,y+12],[x+dx-5,y+12],[x+dx-10,y+3]],'#d9e6ec');b.line(x+dx-4,y-9,x+dx-3,y+5,'#b0c7d2');}break;
  case 'antiseptic':b.frame(x-10,y-15,20,29,'#d8e2e7',ink);b.r(x-7,y-21,14,7,'#c0cdd5');b.r(x-5,y-24,15,4,ink);b.r(x-8,y-2,16,11,white);b.r(x-2,y,4,7,'#b1c4cd');break;
  default:return false;
 }
 return true;
}
function wardExtraEffect(ctx,w,type,phase,u){
 const b=brush(ctx),e=w.eddie||{},hand={x:(finite(w.x,350)+finite(e.x,490))/2,y:Math.max(finite(w.y,395),finite(e.y,400))-110};
 const x=hand.x,y=hand.y,ink='#899aa8',white='#f8fafb',blue='#b7cad6',rose='#cda4ae',gold='#d9c18f';
 // Medical contact phases own these props so that needles, cotton and tape stay attached to the hands.
 if(w.contact&&['syringe','vial','cotton','bandage_strip','tourniquet','medical_tray','gloves','antiseptic','swab','plaster','gauze'].includes(type))return;
 if(drawMedicalProp(b,type,x,y,u))return;
 switch(type){
  case 'sticker':b.frame(x-11,y-11,22,22,'#f6e6b7','#c8b480');sparkle(b,x,y,'#bb9a58',5);break;
  case 'water_glass':b.frame(x-11,y-15,22,31,'#e9f1f4',ink);b.r(x-8,y+2,16,12,'#b9d6e1');b.r(x-7,y-11,2,22,'#ffffff');break;
  case 'napkin':case 'tissue':b.p([[x-20,y-12],[x+19,y-15],[x+22,y+13],[x-17,y+16]],white);b.line(x-14,y+9,x+15,y+8,'#d5dfe5');if(type==='napkin')b.line(x-15,y-7,x+15,y-8,'#d5dfe5');break;
  case 'spoon':case 'fork':b.line(x-9,y+18,x+4,y-5,ink,3);if(type==='spoon'){b.p([[x+1,y-14],[x+8,y-17],[x+13,y-13],[x+10,y-6],[x+3,y-4]],'#bbc8d0');}else{b.line(x+1,y-6,x+12,y-15,ink,3);for(let i=0;i<3;i++)b.line(x+2+i*4,y-10,x+1+i*4,y-19,ink,2);}break;
  case 'strawberry':b.p([[x-11,y-6],[x-6,y-14],[x+8,y-13],[x+13,y-4],[x+8,y+9],[x,y+15],[x-9,y+5]],'#c88d98');b.p([[x-10,y-13],[x-2,y-9],[x+1,y-17],[x+5,y-10],[x+12,y-13],[x+5,y-5],[x-4,y-5]],'#8fa48f');for(const [dx,dy] of [[-5,-3],[5,1],[-1,7]])b.r(x+dx,y+dy,2,3,'#ead1ae');break;
  case 'cookie':b.p([[x-12,y-8],[x-5,y-14],[x+8,y-12],[x+14,y-3],[x+10,y+10],[x-1,y+14],[x-12,y+6]],'#d9bb8c');for(const [dx,dy] of [[-5,-5],[5,-3],[-3,6],[6,7]])b.r(x+dx,y+dy,4,3,'#a2836e');break;
  case 'soup':b.p([[x-24,y-4],[x+24,y-4],[x+17,y+15],[x-17,y+15]],'#e8ecee');b.r(x-22,y-7,44,7,'#d1bca0');b.r(x-28,y-4,56,3,'#c5cfd6');for(let i=0;i<4;i++)b.r(x-12+i*8,y-6,4,2,i%2?'#a8b69a':'#c9a58b');break;
  case 'toothbrush':b.line(x-18,y+16,x+9,y-11,blue,5);b.r(x+8,y-16,15,7,white);for(let i=0;i<4;i++)b.r(x+10+i*3,y-20,2,5,'#d1dce2');break;
  case 'towel':b.frame(x-28,y-14,56,29,'#edf1f2','#c2ced6');b.r(x-22,y+6,44,3,blue);for(let i=0;i<6;i++)b.r(x-23+i*9,y+14,3,4,'#d1dbe1');break;
  case 'slippers':for(const dx of [-16,14]){b.p([[x+dx-10,y-10],[x+dx+7,y-10],[x+dx+11,y+7],[x+dx+7,y+12],[x+dx-9,y+12],[x+dx-12,y+5]],'#bccbd5');b.r(x+dx-7,y-6,13,11,white);}break;
  case 'mirror':b.frame(x-18,y-22,36,34,'#d9e8ed','#baadbc');b.line(x-13,y+5,x+10,y-15,'#f6fafb',3);b.r(x-4,y+12,8,19,'#baadbc');break;
  case 'hairclip':b.line(x-16,y+3,x+15,y-4,rose,5);b.line(x-13,y+5,x+14,y-2,'#e5c5ce',2);b.r(x-3,y-8,7,9,gold);break;
  case 'bookmark':b.p([[x-8,y-23],[x+8,y-23],[x+8,y+22],[x,y+14],[x-8,y+22]],'#b3c9b8');b.line(x-4,y-14,x+4,y-14,'#e7eee5',2);break;
  case 'puzzle':for(let i=0;i<4;i++){const dx=x-22+(i%2)*23,dy=y-20+Math.floor(i/2)*22;b.frame(dx,dy,21,21,[blue,rose,gold,'#adc3b2'][i],ink);b.r(dx+8,dy-3,7,5,[blue,rose,gold,'#adc3b2'][i]);}break;
  case 'dice':{const q=b.child(x,y,1,1,Math.sin(phase*2)*.08);q.frame(-14,-14,28,28,white,ink);for(const [dx,dy] of [[-7,-7],[5,-7],[-1,-1],[-7,5],[5,5]])q.r(dx,dy,4,4,'#9eacc0');break;}
  case 'chess':b.r(x-13,y+10,27,5,'#a8b8c6');b.p([[x-8,y+9],[x-6,y-1],[x-11,y-10],[x-4,y-20],[x+7,y-17],[x+10,y-10],[x+5,y-3],[x+9,y+9]],'#ced9e2');b.r(x+3,y-14,3,3,'#8195a5');break;
  case 'snowglobe':ripple(b,x,y-5,22,23,blue);b.r(x-19,y+15,38,8,'#b7a7a9');b.p([[x-12,y+11],[x,y-8],[x+12,y+11]],'#b5c5bb');for(let i=0;i<7;i++)b.r(x-14+(i*7)%29,y-21+(phase*9+i*7)%35,2,2,white);break;
  case 'lantern':b.frame(x-14,y-16,28,34,'#f3e8ca','#b9b19f');b.r(x-3,y-10,6,21,'#dcc68f');b.r(x-17,y-20,34,5,'#a6b3bf');b.r(x-17,y+18,34,5,'#a6b3bf');b.line(x-6,y-20,x-6,y-29,'#a6b3bf',2);b.line(x-6,y-29,x+6,y-29,'#a6b3bf',2);b.line(x+6,y-29,x+6,y-20,'#a6b3bf',2);break;
  case 'umbrella':b.line(x,y-18,x,y+26,ink,3);b.line(x,y+26,x+8,y+31,ink,3);b.p([[x-33,y-12],[x-20,y-30],[x,y-39],[x+20,y-30],[x+33,y-12]],'#bbcad8');b.line(x,y-39,x-13,y-12,'#90a6ba');b.line(x,y-39,x+13,y-12,'#90a6ba');break;
 }
}
function wardInteractionPoints(w,t=0){
 if(w.eddie?.present===false)return {};
 if(window.CityWardReviewedFrames?.pairedOnly)return wardPairPlayer()?.interactionPoints?.(reviewedDrawWorld(w),t)||null;
 const points=wardPairPlayer()?.interactionPoints?.(w,t);if(points)return points;
 if(actorPlayer()){
  const ai=actorPlayer().interactionPoints('one',w,t),ed=actorPlayer().interactionPoints('eddie',w.eddie||{},t);
  if(ai&&ed)return {hug:{x:ed.head.x,y:(ed.head.y+ed.hands.y)/2},hand:ai.hands};
 }
 return {hug:{x:finite(w.eddie?.x,535),y:finite(w.eddie?.y,400)-110},hand:{x:finite(w.x,350)+(w.facing===-1?-42:42),y:finite(w.y,395)-105}};
}
function wardPairEffects(ctx,w,t){
 if(originalWard())return;
 const pair=w.pair,e=w.eddie;if(!pair||pair.phase!=='interact'||!e)return;
 if(pair.action==='eddiePaper'){
  const b=brush(ctx),x=(finite(w.x,365)+finite(e.x,515))/2,y=Math.min(finite(w.y,400),finite(e.y,400))-170;
  for(let i=0;i<2;i++){
   const xx=x+(i?20:-22)+Math.sin(t*1.7+i*2)*7,yy=y+(i?-16:5)+Math.sin(t*2+i)*8;
   b.frame(xx-8,yy-11,17,22,'#ffffff','#9dabb8');b.r(xx-5,yy-6,10,2,'#b6c1cb');b.r(xx-5,yy,8,2,'#b6c1cb');b.r(xx-5,yy+5,10,2,'#b6c1cb');
  }
 }
}
function wardStoryEffects(ctx,w,t,foreground=true){
 const effects=Array.isArray(w.effects)?w.effects:[];if(!effects.length)return;
 const player=actorPlayer(),owned=new Set([...(player?[...player.ownedEffects('one',w,t),...player.ownedEffects('eddie',w.eddie||{},t)]:[]),...(wardPairPlayer()?.ownedEffects?.(w,t)||[])]);
 const e=w.eddie||{},b=brush(ctx),u=clamp(finite(w.effectProgress),0,1),phase=finite(w.effectTime,t);
 const ax=finite(w.x,350),ay=finite(w.y,395),ex=finite(e.x,490),ey=finite(e.y,400);
 const dir=ex>=ax?1:-1,ah={x:ax+dir*44,y:ay-116},eh={x:ex-dir*44,y:ey-126};
 const mid={x:(ah.x+eh.x)/2,y:(ah.y+eh.y)/2},p=smooth(u),mix=(a,z,k=p)=>a+(z-a)*k;
 const pass={x:mix(ah.x,eh.x),y:mix(ah.y,eh.y)-Math.sin(u*Math.PI)*14};
 const border='#93a2b0',paper='#fbfcfd',ink='#63758a',rose='#cf9eaa',blue='#a9bccb',green='#9db6a7',gold='#dfca98';
 const cup=(x,y,fill='#fafafa')=>{b.r(x-12,y+10,29,3,'#c8d3da');b.frame(x-9,y-9,20,20,fill,border,'#ffffff');b.r(x-7,y-9,16,3,'#ad8c79');b.frame(x+10,y-6,7,12,paper,border);b.r(x+9,y-3,2,6,fill);};
 const sheet=(x,y,angle=0)=>{const q=b.child(x,y,1,1,angle);q.frame(-12,-17,24,34,paper,border,'#ffffff');q.r(-7,-9,14,2,blue);q.r(-7,-3,10,2,blue);q.r(-7,4,13,2,blue);};
 const note=(x,y,color=ink)=>{b.r(x,y-10,2,13,color);b.r(x+1,y-10,7,2,color);b.p([[x-5,y+2],[x-1,y],[x+2,y+1],[x+2,y+4],[x-3,y+5],[x-5,y+4]],color);};
 const star=(x,y,size=8)=>{b.p([[x,y-size],[x+3,y-3],[x+size,y-2],[x+4,y+3],[x+5,y+size],[x,y+5],[x-5,y+size],[x-4,y+3],[x-size,y-2],[x-3,y-3]],gold);b.r(x-2,y-3,2,4,'#fff4d2');};
 for(const type of effects){
  if(owned.has(type))continue;
  if((type==='rain'||type==='sunbeam')===foreground)continue;
  // Contact props belong to the authored complete paired frame. Only room ambience is layered over it.
  if(w.contact&&!['rain','sunbeam','music','notes','sparkles','zzz','moon','curtain','clock'].includes(type))continue;
  switch(type){
   case 'tea':cup(ah.x,ah.y+3);cup(eh.x,eh.y+3,'#eaf0f4');break;
   case 'steam':
    for(let i=0;i<3;i++){const a=(phase*.55+i/3)%1,x=mid.x-8+i*9+Math.sin(phase*2+i)*3,y=mid.y-13-a*24;alpha(ctx,(1-a)*.65,()=>{b.line(x,y,x+3,y-4,'#c2cad2',2);b.line(x+3,y-4,x,y-9,'#c2cad2',2);});}break;
   case 'pour':{
    const x=mid.x-26,y=mid.y-24,q=b.child(x,y,1,1,Math.sin(u*Math.PI)*.25);
    q.frame(-14,-11,26,24,'#eef2f5',border,'#ffffff');q.r(-8,-15,15,4,'#c5d0d8');q.r(-3,-18,5,3,border);q.p([[12,-4],[23,-10],[27,-6],[14,6]],'#bac7d0');q.frame(-21,-7,8,15,paper,border);q.r(-14,-4,2,9,'#eef2f5');
    cup(mid.x+17,mid.y+14);if(u>.16&&u<.82)b.line(x+23,y-5,mid.x+18,mid.y+3,'#c0a58b',2);break;
   }
   case 'cake':cake(b.child(pass.x-16,pass.y-12,1.3),0,0,u>.75?.35:1);break;
   case 'crumbs':
    for(let i=0;i<5;i++){const k=(u+i*.11)%1;b.r(ah.x+4+(i-2)*7+Math.sin(i)*k*9,ah.y-3+k*k*29,3,2,i%2?gold:rose);}break;
   case 'pillow':{
    const x=mix(eh.x,ax+27),y=mix(eh.y,ay-58)-Math.sin(u*Math.PI)*22,q=b.child(x,y,1,1,Math.sin(u*Math.PI)*-.15);
    q.frame(-29,-17,58,34,'#f8fafc','#b8c4cf','#ffffff');q.r(-24,-12,48,2,'#e6ecf0');q.line(-24,10,22,13,'#d3dce3');break;
   }
   case 'blanket':{
    const asleep=w.pose==='sleep',x=asleep?ax+dir*30:ax,y=asleep?ay-63:ay-83,ww=asleep?112:90;
    const q=b.child(x,y);q.p([[-ww/2,-14],[ww/2,-12],[ww/2+3,32],[-ww/2-3,33]],'#cbd8e4');q.r(-ww/2,-14,ww,7,'#eef3f7');
    for(let i=0;i<4;i++)q.line(-ww/2+12+i*23,-5,-ww/2+8+i*23,29,'#b6c6d5',2);q.r(-ww/2+2,30,ww-4,3,'#afc1d0');break;
   }
   case 'paper':case 'chart':
    if(type==='chart'){sheet(pass.x,pass.y,Math.sin(phase*1.6)*.08);b.r(pass.x-6,pass.y-20,12,5,ink);}
    else for(let i=0;i<3;i++){const a=phase*1.1+i*TAU/3;sheet(mid.x+Math.cos(a)*44,mid.y-36+Math.sin(a)*17,Math.sin(a)*.18);}break;
   case 'crane':{
    const x=pass.x,y=pass.y-Math.sin(phase*2)*4,q=b.child(x,y,1,1,Math.sin(phase)*.05);
    q.p([[-18,5],[-5,-9],[0,0],[7,-9],[22,-16],[11,0],[17,7],[2,3],[-6,12]],'#d9dbea');q.line(-5,-9,0,0,'#a6adc3');q.line(0,0,11,0,'#9eabc1');q.r(20,-16,4,2,'#a6adc3');break;
   }
   case 'plane':{
    const x=mix(ax+25,ex-15),y=mid.y-45-Math.sin(u*Math.PI)*60,q=b.child(x,y,dir,1,Math.sin(u*Math.PI)*-.18);
    q.p([[-25,1],[26,-7],[-1,15],[-6,5]],paper);q.line(-25,1,26,-7,border);q.line(-6,5,26,-7,border);q.line(-6,5,-1,15,border);
    alpha(ctx,.35,()=>{b.line(x-dir*36,y+7,x-dir*48,y+9,border);b.line(x-dir*55,y+12,x-dir*65,y+13,border);});break;
   }
   case 'pen':{
    const x=eh.x+Math.sin(phase*7)*5,y=eh.y+Math.sin(phase*11)*2;sheet(eh.x,eh.y+8,-.05);b.line(x-11,y+5,x+10,y-14,ink,3);b.line(x-13,y+8,x-11,y+5,gold,2);break;
   }
   case 'book':{
    const x=mid.x,y=mid.y+5;qBook(b,x,y,Math.sin(phase*.9)*1.5);break;
   }
   case 'page':{
    const x=mid.x,y=mid.y+5;qBook(b,x,y,0);const q=b.child(x,y,1,1,Math.sin(u*Math.PI)*-.1),ww=Math.cos(u*Math.PI)*25;q.p([[0,-19],[ww,-24],[ww,13],[0,18]],'#ffffff');q.line(0,-19,ww,-24,blue);break;
   }
   case 'ribbon':{
    const x=mix(eh.x,ax+dir*24),y=mix(eh.y,ay-208),q=b.child(x,y,1,1,Math.sin(phase*1.5)*.07);
    q.p([[-3,-1],[-18,-8],[-21,4],[-4,5]],rose);q.p([[3,-1],[17,-8],[20,4],[4,5]],'#ddb3bd');q.r(-3,-2,7,8,'#b78194');q.p([[-3,5],[-10,24],[-3,21],[1,8]],rose);q.p([[2,5],[10,24],[15,21],[5,6]],'#ddb3bd');break;
   }
   case 'comb':{
    const x=ax-dir*34,y=ay-190+Math.sin(phase*2.5)*20,q=b.child(x,y,1,1,.12*dir);
    q.r(-4,-18,8,36,'#ba9f97');q.r(-3,-17,6,31,'#d8c0b5');for(let i=0;i<6;i++)q.r(-10,-13+i*5,7,2,'#ab918a');q.r(-2,17,4,12,'#ba9f97');break;
   }
   case 'pulse':{
    const x=mid.x-30,y=mid.y-25;b.frame(x-4,y-18,68,35,'#eef4f3','#b8c9c5');
    const points=[[0,1],[13,1],[18,-3],[23,9],[27,-13],[31,4],[37,1],[57,1]];
    for(let i=1;i<points.length;i++){const [px,py]=points[i-1],[xx,yy]=points[i];b.line(x+px,y+py,x+xx,y+yy,'#739b91',2);}b.r(x+(phase*26)%55,y-13,2,24,'#c3d8d0');break;
   }
   case 'thermometer':{
    const x=ah.x+6,y=ah.y-15;b.frame(x-3,y-19,7,30,paper,border);b.r(x-1,y-12,3,19,rose);b.r(x-3,y+10,7,7,rose);for(let i=0;i<4;i++)b.r(x+3,y-12+i*6,3,1,ink);break;
   }
   case 'stethoscope':{
    const x=eh.x,y=eh.y-8;b.line(x-12,y-33,x-8,y-14,ink,3);b.line(x+12,y-33,x+8,y-14,ink,3);b.line(x-8,y-14,x,y-8,ink,3);b.line(x+8,y-14,x,y-8,ink,3);b.line(x,y-8,mid.x,mid.y+7,ink,3);ripple(b,mid.x,mid.y+10,7,5,ink);b.r(mid.x-4,mid.y+6,8,8,blue);break;
   }
   case 'flowers':{
    const x=pass.x,y=pass.y;b.p([[x-14,y-2],[x+15,y-3],[x+8,y+26],[x-8,y+26]],'#e6ddd4');
    for(let i=0;i<3;i++){const xx=x-12+i*12,yy=y-18-(i%2)*8;b.line(xx,yy,x,y+20,green,2);b.r(xx-5,yy-4,10,8,i%2?rose:'#e1cda9');b.r(xx-2,yy-7,5,14,i%2?rose:'#e1cda9');b.r(xx-2,yy-2,4,4,'#fff0cf');}break;
   }
   case 'water':{
    const x=650,y=179;b.frame(x-24,y-14,21,18,'#d3e1e8',border);b.r(x-22,y-18,17,4,blue);b.line(x-4,y-4,x+7,y-10,blue,3);
    for(let i=0;i<4;i++){const k=(phase*1.2+i*.22)%1;b.r(x+6+k*9,y-9+k*27,2,3,'#8bb6cc');}break;
   }
   case 'music':case 'notes':
    for(let i=0;i<3;i++){const a=(phase*.22+i*.31)%1,x=(type==='music'?716:mid.x)+Math.sin(a*4+i)*20,y=(type==='music'?198:mid.y-25)-a*45;alpha(ctx,1-a*.7,()=>note(x,y,i%2?'#a195b5':'#879db1'));}break;
   case 'sparkles':
    for(let i=0;i<5;i++){const a=(phase*.35+i*.19)%1;alpha(ctx,Math.sin(a*Math.PI)*.85,()=>sparkle(b,mid.x-60+(i*31)%115,mid.y-40-(i*23)%48,'#c9b989',3+i%2));}break;
   case 'stars':
    for(let i=0;i<4;i++){const a=phase*.8+i*TAU/4;star(mid.x+Math.cos(a)*58,mid.y-45+Math.sin(a)*24,7+i%2*2);}break;
   case 'moon':{
    const x=ax-35,y=ay-250-Math.sin(phase)*2;b.r(x-9,y-13,18,27,'#e3d6b4');b.r(x-13,y-8,24,17,'#e3d6b4');b.r(x-1,y-13,14,21,'#f7f8fa');break;
   }
   case 'zzz':
    for(let i=0;i<3;i++){const a=(phase*.18+i*.3)%1,x=ax-35+a*32,y=(w.pose==='sleep'?ay-135:ay-245)-a*25,sz=5+i;alpha(ctx,.75*(1-a),()=>{b.line(x,y,x+sz,y,ink,2);b.line(x+sz,y,x,y+sz,ink,2);b.line(x,y+sz,x+sz,y+sz,ink,2);});}break;
   case 'question':{
    const x=ex-12,y=ey-282+Math.sin(phase*2)*2;b.r(x-5,y,11,3,ink);b.r(x+5,y+2,3,7,ink);b.r(x-1,y+8,8,3,ink);b.r(x-1,y+10,3,6,ink);b.r(x-1,y+20,3,3,ink);break;
   }
   case 'exclaim':{
    const x=ax+40,y=ay-259-Math.max(0,Math.sin(phase*3))*3;b.r(x,y,4,14,'#b88b7c');b.r(x,y+19,4,4,'#b88b7c');break;
   }
   case 'leaf':{
    const x=mix(660,mid.x),y=203-Math.sin(u*Math.PI)*55+u*55,q=b.child(x,y,1,1,phase*1.2);q.p([[-11,0],[-4,-7],[9,-5],[11,2],[4,8],[-6,6]],green);q.line(-9,2,8,-3,'#6c9680');break;
   }
   case 'bubble':
    for(let i=0;i<4;i++){const a=(phase*.24+i*.23)%1,x=mid.x+(i-1.5)*24+Math.sin(a*5+i)*8,y=mid.y-8-a*70;alpha(ctx,(1-a)*.7,()=>{ripple(b,x,y,8+i%2*4,8+i%2*4,'#afc8d3');b.r(x-4,y-5,3,3,'#fdfdff');});}break;
   case 'ball':{
    const x=mix(ah.x,eh.x),y=mid.y+40+Math.abs(Math.sin(u*Math.PI*2))*65;ripple(b,x,y,13,12,border);b.p([[x-10,y-8],[x+9,y-8],[x+13,y],[x+8,y+10],[x-9,y+10],[x-13,y]],'#c7cedf');b.r(x-3,y-10,5,20,'#e4d3b0');b.r(x-10,y-2,20,4,'#e4d3b0');break;
   }
   case 'blocks':{
    for(let i=0;i<4;i++){const row=Math.floor(i/2),x=mid.x-21+(i%2)*22,y=Math.max(ay,ey)-25-row*21-Math.sin(phase+i)*2;b.frame(x,y,20,20,[blue,rose,gold,green][i],border);b.r(x+5,y+5,10,2,paper);b.r(x+5,y+5,2,9,paper);}break;
   }
   case 'cards':{
    for(let i=0;i<3;i++){const q=b.child(mid.x+(i-1)*22,mid.y+5,1,1,(i-1)*.17);q.frame(-10,-16,20,32,paper,border);q.r(-7,-12,3,4,rose);diamond(q,0,0,5,i%2?blue:rose);q.r(4,8,3,4,rose);}break;
   }
   case 'gift':{
    const x=pass.x,y=pass.y;b.frame(x-20,y-15,40,32,'#dfd4e0','#b5a9bd');b.r(x-22,y-19,44,8,'#ece4ed');b.r(x-3,y-19,7,36,'#b897aa');b.line(x,y-19,x-11,y-28,'#b897aa',3);b.line(x-11,y-28,x-15,y-21,'#b897aa',3);b.line(x,y-19,x+12,y-28,'#b897aa',3);b.line(x+12,y-28,x+15,y-21,'#b897aa',3);break;
   }
   case 'clock':{
    const x=432,y=62;alpha(ctx,.45+.2*Math.sin(phase*3),()=>{ripple(b,x,y,25,25,'#c3b28c');b.line(x-34,y-8,x-39,y-13,'#b7a68a',2);b.line(x+34,y-8,x+39,y-13,'#b7a68a',2);});break;
   }
   case 'phone':{
    const x=eh.x,y=eh.y-5,q=b.child(x,y,1,1,Math.sin(phase*14)*.025);q.frame(-10,-21,20,39,'#677889','#4b5d71');q.r(-7,-16,14,26,'#d5e2e9');q.r(-4,-12,8,2,'#94acb9');q.r(-4,-6,8,2,'#94acb9');q.r(-2,13,4,2,'#dbe3e8');break;
   }
   case 'photo':{
    const x=pass.x,y=pass.y,q=b.child(x,y,1,1,Math.sin(phase*.8)*.06);q.frame(-23,-21,46,43,paper,border);q.r(-18,-16,36,27,'#c7d7df');q.r(-12,-8,9,10,'#efe9de');q.r(5,-9,9,11,'#536170');q.r(-13,2,12,8,'#f7f7f4');q.r(3,2,14,8,'#f7f7f4');q.r(-12,15,23,2,'#d0d7df');break;
   }
   case 'clean':{
    const x=mid.x+Math.sin(phase*5)*24,y=mid.y+23;b.p([[x-16,y-8],[x+19,y-7],[x+16,y+9],[x-18,y+7]],'#dbe6ec');b.line(x-11,y+5,x+13,y+6,'#b4c7d4');if(u>.4)sparkle(b,mid.x-20,mid.y+10,'#a8bfc5',4);break;
   }
   case 'dust':
    for(let i=0;i<7;i++){const a=(phase*.38+i*.13)%1;alpha(ctx,(1-a)*.5,()=>b.r(mid.x-25+i*9+Math.sin(i)*a*12,mid.y+18-a*30,2+i%2,2,'#b8c2cb'));}break;
   case 'footsteps':
    for(const actor of [w,e])for(let i=0;i<3;i++){const x=finite(actor.x)-finite(actor.facing,1)*(15+i*17),y=finite(actor.y)+((i%2)*6)-2;alpha(ctx,.17*(1-i/3),()=>b.r(x,y,7,4,'#91a4b1'));}break;
   case 'rain':
    clip(ctx,70,52,276,158,()=>{for(let i=0;i<23;i++){const x=74+(i*37)%267,y=55+(i*23+phase*53)%150;b.line(x,y,x-3,y+9,'#a1b7c8',2);}});break;
   case 'sunbeam':
    alpha(ctx,.10+.03*Math.sin(phase),()=>b.p([[85,222],[186,222],[405,464],[260,464]],'#ffedba'));break;
   // Curtains are animated behind the actors using their actual room geometry.
   case 'curtain':break;
   default:wardExtraEffect(ctx,w,type,phase,u);break;
  }
 }
}
function qBook(b,x,y,tilt){
 const q=b.child(x,y,1,1,tilt*.012);q.p([[-31,-19],[-4,-15],[0,-11],[4,-15],[31,-19],[31,17],[5,20],[0,24],[-5,20],[-31,17]],'#a7b3c5');
 q.p([[-28,-17],[-4,-13],[0,-9],[4,-13],[28,-17],[28,14],[4,18],[0,21],[-4,18],[-28,14]],'#f9fafb');q.line(0,-9,0,20,'#c0cad5');
 for(let i=0;i<3;i++){q.line(-23,-7+i*7,-7,-4+i*7,'#bdc9d5');q.line(7,-4+i*7,23,-7+i*7,'#bdc9d5');}
}
function actorBounds(kind,worldState,time=0){
 const w=worldState||{},s={resting:w.resting===true},t=Math.max(0,finite(time));
 if(kind==='omega'){
  const paired=omegaPlayer()?.actorBounds?.(w,t),result=paired?{...paired}:{};
  if(nativeOmegaPairActive(w))return result;
  const original=(type,actor)=>{const q=omegaFallbackPlacement(type,actor,t);return {x:q.left,y:q.top,width:q.width,height:q.height};};
  if(!result.omega)result.omega=pixelOmega()?omegaPlayer()?.fallbackBounds?.(w,t)?.omega:original('omega',w);
  if(w.ai?.present&&!result.ai)result.ai=actorPlayer()?actorPlayer().actorBounds('one',w.ai,t,{room:'omega'}):original('one',w.ai);
  return result;
 }
 if(kind!=='one')return null;
 if(window.CityWardReviewedFrames?.pairedOnly)return wardPairPlayer()?.actorBounds?.(reviewedDrawWorld(w),t)||null;
 const paired=wardPairPlayer()?.actorBounds?.(w,t);if(paired)return paired;
 if(actorPlayer())return {one:actorPlayer().actorBounds('one',w,t),eddie:w.eddie?.present===false?null:actorPlayer().actorBounds('eddie',w.eddie||{},t)};
 const bounds=(q,actor)=>{
  const offset=wholeSpriteOffset(actor,t);
  return {x:Math.floor(q.x+q.localLeft+offset.x),y:Math.floor(q.y+q.top+offset.y),width:Math.ceil(q.width),height:Math.ceil(q.height)};
 };
 return {one:bounds(wardPlacement('one',s,w,t),w),eddie:bounds(wardPlacement('eddie',{resting:false},w.eddie||{},t),w.eddie||{})};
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
 if(kind==='one'){
  s.resting=w.pose==='sleep'||(typeof w.resting==='boolean'?w.resting:s.resting);
  if(typeof w.curtainClosed==='boolean')s.curtainClosed=w.curtainClosed;
  if(Array.isArray(w.effects)&&w.effects.includes('curtain'))s.curtainExtent=s.curtainClosed?10+58*smooth(finite(w.effectProgress)):68-58*smooth(finite(w.effectProgress));
 }
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,width,height);background(ctx,kind);
 if(kind==='one'){wardDaylight(ctx,w,t);wardStoryEffects(ctx,w,t,false);}
 const b=brush(ctx,[2,0,0,2,0,0]);(kind==='omega'?sewerMotion:wardMotion)(b,s,t,f);
 // Shade the room before drawing either character. PNG colours are never tinted.
 if(kind==='one'&&(s.curtainClosed||s.resting))alpha(ctx,s.resting?.035:.02,()=>{ctx.fillStyle='#738294';ctx.fillRect(0,0,width,height);});
 if(kind==='one'){
  const eddie=w.eddie&&typeof w.eddie==='object'?w.eddie:{x:535,y:400,facing:-1,pose:'idle'};
  const paired=wardPairPlayer()?.draw?.(ctx,window.CityWardReviewedFrames?.pairedOnly?reviewedDrawWorld(w):w,t)===true;
  if(!paired&&!window.CityWardReviewedFrames?.pairedOnly){
   const actors=[{kind:'eddie',world:eddie,state:{resting:false}},{kind:'one',world:w,state:s}].sort((a,b)=>finite(a.world.y,400)-finite(b.world.y,400));
   for(const actor of actors)if(actor.kind!=='eddie'||eddie.present!==false)drawWardActor(ctx,actor.kind,actor.state,t,actor.world);
  }
  // Interactive stars and collectibles stay visible in front of both enlarged characters.
  worldObjects(ctx,kind,w,t,false);wardPairEffects(ctx,w,t);wardStoryEffects(ctx,w,t);worldObjects(ctx,kind,w,t,true);
 }else{worldObjects(ctx,kind,w,t,false);drawOmegaActors(ctx,w,t);worldObjects(ctx,kind,w,t,true);}
 ctx.restore();
}
 window.CityCompanionArt={width,height,draw,load,ready,loadForWorld,readyForWorld,setAtlasSource,status:atlasStatus,poseNames,actorBounds,wardEffects,wardGestures,wardContacts,wardInteractionPoints,omegaInteractionPoints,revision:11};
})();
