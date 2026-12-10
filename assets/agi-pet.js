/* #AGI living pixel room / Canvas renderer. All artwork and sound cues are original. */
(function(){
'use strict';
const panel=document.getElementById('mewbot-agent'),stage=panel?.querySelector('.mew-stage'),canvas=document.getElementById('agi-pet-canvas'),sprite=document.getElementById('mew-sprite');
const Core=window.AGIPetCore;
if(!panel||!stage||!canvas||!sprite||!Core)return;
let ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
const W=Core.width,H=Core.height,KEY='citynet-agi-pet-v1';
const roomCache=document.createElement('canvas');roomCache.width=W;roomCache.height=H;const cacheCtx=roomCache.getContext('2d',{alpha:false});let cacheKey='',cacheTime=-99,roomVisible=true,lastEnv=0;
const $=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}}
const model=Core.create({saved:load()});const s=model.state;
const caption=$('agi-pet-caption'),liveCaption=$('agi-pet-announcement'),modeLabel=$('agi-pet-mode'),clockLabel=$('agi-pet-clock'),foodTray=$('agi-food-tray'),foodButton=panel.querySelector('[data-pet-action="food-menu"]'),sleepButton=panel.querySelector('[data-pet-action="sleep"]'),laserButton=panel.querySelector('[data-pet-action="laser"]'),soundButton=$('agi-pet-sound'),expandButton=$('agi-pet-expand'),statRows=[...panel.querySelectorAll('[data-pet-stat]')];
const tools=$('agi-pet-tools'),stats=$('agi-pet-stats'),petFooter=$('agi-pet-footer');
let raf=0,lastTime=0,lastPaint=0,lastUI=0,lastSaved=Date.now(),lastCaption='',lastMode='',lastClock='',pointer=null,expanded=false,hiddenAt=0,lastSoundAt=0;
let audio=null,master=null;
const soundNotes={
 step:[[392,.047,0,'triangle',.035]],pet:[[659,.045,0,'triangle',.065],[784,.058,.055,'triangle',.055],[988,.073,.115,'triangle',.045]],
 purr:[[110,.075,0,'triangle',.03],[147,.045,.045,'triangle',.02]],
 feed:[[523,.05,0,'square',.035],[698,.06,.07,'triangle',.06]],
 eat:[[263,.05,0,'square',.025],[330,.047,.13,'square',.022],[287,.055,.26,'triangle',.035]],
 happy:[[523,.065,0,'triangle',.055],[659,.065,.065,'triangle',.055],[880,.105,.14,'triangle',.05]],
 wake:[[262,.06,0,'triangle',.045],[440,.085,.08,'triangle',.04],[698,.09,.17,'triangle',.045]],
 sleep:[[392,.09,0,'triangle',.035],[294,.11,.11,'triangle',.035],[196,.17,.24,'triangle',.025]],
 charge:[[220,.10,0,'triangle',.04],[440,.08,.14,'triangle',.03],[660,.12,.26,'triangle',.045]],
 clean:[[660,.045,0,'square',.025],[550,.05,.07,'triangle',.04],[880,.075,.13,'triangle',.04]],
 play:[[440,.045,0,'square',.028],[587,.055,.06,'square',.026],[784,.065,.12,'triangle',.045]],
 ball:[[312,.04,0,'triangle',.037]],call:[[660,.045,0,'square',.035],[660,.045,.09,'triangle',.04],[880,.07,.18,'triangle',.04]],
 dance:[[330,.07,0,'square',.025],[495,.07,.09,'triangle',.04],[440,.07,.18,'triangle',.04],[660,.12,.27,'triangle',.04]],
 soft:[[440,.06,0,'triangle',.032]]
};
function unlock(){
 if(!s.sound)return;
 try{
  if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();master=audio.createGain();master.gain.value=.5;master.connect(audio.destination)}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(freq,dur,offset,type,vol){
 if(!audio||audio.state!=='running'||!s.sound||!master)return;
 const t=audio.currentTime+Math.max(.005,offset||0);
 try{
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type||'triangle';osc.frequency.value=freq;
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+dur+.012);
  osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }catch{}
}
function sound(name){
 if(!s.sound||document.hidden||!audio||audio.state!=='running')return;
 const now=performance.now();if((name==='purr'||name==='ball'||name==='step')&&now-lastSoundAt<120)return;
 lastSoundAt=now;
 (soundNotes[name]||soundNotes.soft).forEach(a=>tone(...a));
}
function speak(text,mood){
 if(!s.sound||!audio||audio.state!=='running'||document.hidden)return;
 const chars=String(text||'').replace(/\s/g,'').slice(0,13).split('');
 const base=mood==='gentle'?230:mood==='playful'?315:mood==='apology'?252:275;
 for(let i=0;i<Math.min(9,chars.length);i++){
  const n=chars[i].charCodeAt(0),f=base+[0,29,58,96,121,152][n%6];
  tone(f,.034,i*.072,i%3===0?'square':'triangle',mood==='gentle'?.028:.038);
 }
}
function updateSound(){
 if(!soundButton)return;
 soundButton.setAttribute('aria-pressed',String(s.sound));soundButton.textContent=s.sound?'소리 ON':'소리 OFF';
 soundButton.title=s.sound?'8비트 효과음 끄기':'8비트 효과음 켜기';
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(model.save()))}catch{}lastSaved=Date.now()}
function resetPet(){
 model.action('wake');model.action('call');const a=Core.normalizeSave(null);Object.assign(s.stats,a.stats);s.interactions=0;s.sound=false;s.food=null;s.ball=null;s.laser=null;s.particles=[];s.caption='관리실을 초기화했습니다, 냥.';if(master)master.gain.value=0;updateSound();feedback(true);
}
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
function line(x1,y1,x2,y2,c){let dx=Math.abs(x2-x1),sx=x1<x2?1:-1,dy=-Math.abs(y2-y1),sy=y1<y2?1:-1,e=dx+dy;for(;;){rect(x1,y1,1,1,c);if(x1===x2&&y1===y2)break;let e2=2*e;if(e2>=dy){e+=dy;x1+=sx}if(e2<=dx){e+=dx;y1+=sy}}}
function frame(x,y,w,h,fill,border='#59655d',inset='#fafaf3'){rect(x,y,w,h,border);rect(x+1,y+1,w-2,h-2,fill);if(inset){rect(x+1,y+1,w-2,1,inset);rect(x+1,y+1,1,h-2,inset)}}
function polygon(points,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill()}
function dither(x,y,w,h,a,b,spacing=4){rect(x,y,w,h,a);for(let j=y;j<y+h;j+=spacing)for(let i=x+((Math.floor((j-y)/spacing)%2)?Math.floor(spacing/2):0);i<x+w;i+=spacing)rect(i,j,1,1,b)}
function pixelText(t,x,y,c='#53635a',size=7){ctx.fillStyle=c;ctx.font=size+'px monospace';ctx.textBaseline='top';ctx.fillText(t,Math.round(x),Math.round(y))}
const seeds=Array.from({length:42},(_,i)=>({x:5+i*8+(i*11)%6,w:5+(i*13)%13,h:10+(i*19)%43}));
const windowsPalette={
 dawn:['#a4b9c2','#e8c5bd','#b8a4a6','#6e8390','#d9d6c6'],
 day:['#92bac9','#d9e4df','#8caaa9','#617f8d','#e0ebe5'],
 dusk:['#777e98','#e3b59e','#a08a8c','#586779','#f4d59b'],
 night:['#26364e','#4c6376','#53657b','#2b4054','#d9c28f']
};
function clock(){
 const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23',month:'2-digit'}).formatToParts(new Date());
 const p=Object.fromEntries(f.filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 const h=Number(p.hour),m=Number(p.month);
 return {label:p.hour+':'+p.minute,phase:h>=5&&h<8?'dawn':h>=8&&h<17?'day':h>=17&&h<19?'dusk':'night',season:m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'};
}
function environment(){
 const d=document.getElementById('live-city')?.dataset||{};
 const c=clock();
 return {phase:windowsPalette[d.phase]?d.phase:c.phase,season:d.season||c.season,weather:d.weather||'unavailable',label:c.label};
}
let env=environment();
function drawWindow(e,t){
 const x=18,y=20,w=227,h=94,p=windowsPalette[e.phase]||windowsPalette.day,night=e.phase==='night';
 frame(x-4,y-4,w+8,h+8,'#a4b3ad','#5e716f','#e5ede5');
 rect(x,y,w,h,p[0]);rect(x,y+38,w,h-38,p[1]);
 if(night){for(let i=0;i<28;i++)rect(x+(i*37+12)%w,y+2+(i*13)%33,1+(i%11===0?1:0),1,'#c6d1cb');rect(x+187,y+10,13,13,'#e4e9dc');rect(x+192,y+8,11,11,p[0])}
 else{
  const xx=x+(e.phase==='dawn'?24:e.phase==='dusk'?178:156),yy=y+(e.phase==='day'?9:26);
  rect(xx+3,yy,15,3,'#f3e4c8');rect(xx,yy+3,21,15,'#f3e4c8');rect(xx+3,yy+18,15,3,'#f3e4c8');
 }
 const drift=reduced.matches?0:Math.floor(t*2)%60;
 const clouds=['#d2dcd9','#c2ced1','#cbd1cb'];
 for(let i=0;i<5;i++){let xx=x+((i*54+drift)%240)-10,yy=y+12+(i*13)%34;const ww=Math.min(32,x+w-xx);if(xx>=x&&ww>4){rect(xx,yy,ww,2,clouds[i%3]);rect(xx+5,yy-2,Math.max(2,ww-12),2,clouds[i%3])}}
 rect(x,y+59,w,35,p[2]);
 for(let i=0;i<seeds.length;i++){
  const b=seeds[i],bx=x+b.x%w,bw=Math.min(b.w,x+w-bx),by=y+94-b.h;
  if(bw<2)continue;
  rect(bx,by,bw,b.h,i%2?p[3]:night?'#40556b':'#79939d');
  if(i%3===0)rect(bx+2,by-3,1,3,p[3]);
  for(let yy=by+5;yy<y+92;yy+=7)for(let xx=bx+2;xx<bx+bw-1;xx+=4){if((xx+yy+i)%5!==0)rect(xx,yy,1,2,night&&(i+yy)%3===0?p[4]:night?'#536a7e':'#adc3c8')}
 }
 const tx=x+150,base=y+94,tc=night?'#233746':'#4a6b7a';
 rect(tx-12,y+42,30,52,tc);rect(tx-8,y+28,22,14,tc);rect(tx-4,y+14,14,14,tc);rect(tx,y+3,6,11,tc);rect(tx+2,y-1,2,4,tc);
 rect(tx+3,y+16,3,78,night?'#60798a':'#98b2be');
 for(let yy=y+47;yy<base-3;yy+=5)rect(tx-2,yy,4,1,night?p[4]:'#b9ced0');
 if(['fog','rain','storm','cloud','snow'].includes(e.weather)){ctx.globalAlpha=e.weather==='fog'?.42:.19;rect(x,y,w,h,'#b8c7ce');ctx.globalAlpha=1}
 if(e.weather==='rain'||e.weather==='storm'){
  for(let i=0;i<35;i++){const xx=x+(i*43+Math.floor(t*18))%w,yy=y+(i*19+Math.floor(t*51))%h;if(xx>x+2&&yy<y+h-6)line(xx,yy,xx-2,yy+5,'#dae5e5')}
 }
 if(e.weather==='snow'){
  for(let i=0;i<30;i++)rect(x+((i*31+Math.floor(t*3))%w),y+((i*17+Math.floor(t*10))%h),1+(i%6===0?1:0),1,'#fbfcf6')
 }
 rect(x+111,y,3,h,'#718681');rect(x+112,y,1,h,'#d4dfd7');rect(x,y+48,w,2,'#718681');rect(x,y+49,w,1,'#cedbd2');rect(x-5,y+h,w+10,4,'#6f8179');rect(x-5,y+h,w+10,1,'#c9d6ca');
}
function drawPlant(x,y,e){
 const leaf=e.season==='autumn'?'#ab8961':e.season==='winter'?'#8b9c86':'#7b9a7d';
 rect(x+6,y-23,2,26,'#6f795e');
 [[1,-19,8,5],[8,-25,9,5],[-2,-12,9,5],[9,-15,10,5],[3,-30,6,5],[13,-21,4,4]].forEach(([dx,dy,w,h],i)=>{rect(x+dx,y+dy,w,h,i%3===0?'#536e59':leaf);rect(x+dx+1,y+dy+1,w-2,1,'#a5b49a')});
 rect(x+1,y,13,4,'#a29581');polygon([[x+2,y+3],[x+13,y+3],[x+11,y+14],[x+4,y+14]],'#b0a08c');rect(x+4,y+13,7,2,'#736f62');rect(x+3,y+4,2,8,'#d2c3a9')
}
function drawRoom(t,e){
 ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;
 rect(0,0,W,H,'#eaeee5');
 // Wallpaper and muted checkerboard floor.
 for(let y=0;y<129;y+=12){rect(0,y,W,1,'#dde3d8');for(let x=0;x<W;x+=12)rect(x,y,1,12,'#e2e7dc')}
 rect(0,123,W,3,'#788981');rect(0,126,W,4,'#b6c0b4');rect(0,130,W,102,'#cdd6c8');
 for(let y=130,row=0;y<H;y+=19,row++)for(let x=0,col=0;x<W;x+=40,col++){rect(x,y,40,19,(row+col)%2?'#dbe1d5':'#d1dbcd');rect(x,y,40,1,'#bbc7ba');rect(x,y,1,19,'#bbc7ba')}
 rect(0,225,W,7,'#bac8b9');rect(0,225,W,1,'#9faf9f');
 drawWindow(e,t);
 // Wall shelving and tiny archive labels.
 frame(270,23,109,39,'#c6d0c4','#65776b','#f0f3e8');rect(273,55,103,3,'#728776');
 const bookColors=['#859d96','#a2a88e','#c5bba5','#708b9e','#b19ba4','#79958b'];
 for(let i=0;i<12;i++){let xx=275+i*8,hh=15+(i*7)%15;rect(xx,54-hh,6,hh,bookColors[i%6]);rect(xx+1,55-hh,1,hh-2,'#e0e5d9');rect(xx+2,50,3,2,'#65776b')}
 frame(281,73,89,23,'#e4eae0','#829386','#f2f5ed');pixelText('CITYNET / 2086',287,78,'#617568',7);rect(290,89,70,1,'#b3c1b2');
 // Desk with a live miniature terminal and papers.
 rect(279,128,93,4,'#778a7f');rect(278,125,96,3,'#eef1e5');rect(282,132,90,4,'#9dae9f');rect(285,136,5,19,'#677e70');rect(364,136,5,19,'#677e70');
 frame(294,99,48,23,'#839a96','#4f6461','#d7e4dd');rect(297,102,42,17,'#30443e');
 for(let i=0;i<4;i++){rect(300,105+i*3,18+(i*9)%17,1,i===0?'#b4d2b3':'#88a994')}
 if(Math.floor(t*1.5)%2===0)rect(324,114,3,2,'#d6e5c9');
 rect(314,122,8,3,'#596c61');rect(307,125,23,2,'#596c61');
 rect(347,117,17,7,'#adb9ab');rect(347,117,17,1,'#f2f4e9');rect(349,119,10,1,'#829487');rect(351,121,8,1,'#829487');
 // Plant and a softly lit bed.
 drawPlant(255,116,e);rect(16,184,86,7,'#bac7b9');
 frame(17,146,86,33,'#99b2a3','#6a8476','#d1e1cf');rect(21,150,78,25,'#d4e1d0');rect(21,162,78,13,'#b4cab7');rect(24,153,23,8,'#ecf0dd');rect(24,152,23,1,'#a8baaa');rect(22,178,77,3,'#687f71');
 rect(21,181,4,5,'#596e63');rect(95,181,4,5,'#596e63');
 // Central rug, food bowl, charger and a small ball rack.
 polygon([[151,157],[257,157],[282,206],[132,206]],'#a6baac');
 polygon([[154,160],[254,160],[277,203],[137,203]],'#c4d5c4');
 polygon([[158,164],[250,164],[270,199],[144,199]],'#b9cdbb');
 for(let i=0;i<10;i++){rect(142+i*13,205,5,2,'#8ea794')}
 rect(102,212,35,5,'#aebdad');polygon([[105,204],[135,204],[131,213],[109,213]],'#6e8982');rect(105,204,30,3,'#e2eae0');rect(110,205,20,2,'#9bad9c');
 frame(328,191,47,24,'#9caf9f','#627969','#d5e2d1');rect(333,195,37,16,'#788e80');rect(338,198,28,10,'#a7bdab');
 rect(369,194,3,3,s.mode==='charge'?'#dbeab4':'#617a65');rect(344,210,12,2,'#576d60');pixelText('CHG',340,215,'#627768',6);
 frame(280,174,28,16,'#b5c6b6','#758b7a','#e9eee1');rect(282,177,24,5,'#90a696');rect(286,179,7,7,'#a88c83');rect(297,178,6,7,'#8b9ba9');rect(281,187,26,2,'#697f70');
 if(s.food){const f=s.food.type;const color=f==='tuna'?'#a47e77':f==='churu'?'#d1a68b':'#ad9167';for(let i=0;i<7;i++){const n=(i*7)%19;rect(111+n,202-(i%2)*2,3,3,color);rect(111+n,202-(i%2)*2,1,1,'#ead2a5')}}
 // Room light dims gently at night and when sleeping. The sprite remains readable.
 if(e.phase==='night'||s.mode==='sleep'){
  ctx.globalAlpha=s.mode==='sleep'?.27:.16;rect(0,0,W,H,'#435367');ctx.globalAlpha=1;
  rect(344,194,12,2,'#a7c4a1');if(s.mode==='sleep'){rect(15,119,5,8,'#e6dbab');rect(14,119,7,2,'#c7cbb0')}
 }
}
const bodyRows=[
 [[15,1],[23,1]],[[14,3],[22,3]],[[13,2],[16,1],[21,2],[24,1]],[[12,2],[16,2],[20,2],[24,1]],
 [[11,2],[15,8],[24,1]],[[9,16]],[[8,17]],[[7,18]],[[7,18]],[[7,19]],[[7,19]],[[7,19]],[[7,19]],[[7,19]],[[9,16]],[[11,13]]
];
function drawFace(face,t,blink){
 const white='#f7faf0',warm='#d1a5a1';
 rect(13,10,12,3,'#171c19');
 if(blink){rect(14,11,3,1,'#48594a');rect(21,11,3,1,'#48594a');return}
 if(face==='sleep'){rect(14,12,3,1,white);rect(21,12,3,1,white);return}
 if(face==='happy'||face==='content'){rect(14,10,1,2,white);rect(15,9,1,1,white);rect(16,10,1,2,white);rect(21,10,1,2,white);rect(22,9,1,1,white);rect(23,10,1,2,white);rect(13,12,2,1,warm);rect(23,12,2,1,warm);return}
 if(face==='surprise'){rect(14,10,3,3,white);rect(21,10,3,3,white);rect(15,11,1,1,'#343c36');rect(22,11,1,1,'#343c36');rect(19,13,1,1,white);return}
 if(face==='wink'){rect(14,11,3,1,white);rect(21,10,1,2,white);rect(22,9,1,1,white);rect(23,10,1,2,white);rect(13,12,2,1,warm);return}
 if(face==='unimpressed'){rect(14,10,3,1,white);rect(21,12,3,1,white);return}
 if(face==='concerned'){rect(14,10,2,2,white);rect(22,10,2,2,white);rect(16,11,1,1,white);rect(21,11,1,1,white);rect(19,13,2,1,'#b6c7b8');return}
 if(face==='unsure'||face==='think'){rect(14,11,3,1,white);rect(21,10,3,2,white);rect(22,11,1,1,'#202622');return}
 if(face==='tired'){rect(14,11,3,1,white);rect(21,12,3,1,white);rect(18,13,2,2,'#b9c6b7');return}
 if(face==='eat'){rect(14,11,3,1,white);rect(21,11,3,1,white);if(Math.floor(t*5)%2)rect(18,13,3,1,'#bba597');else rect(19,13,1,2,'#ead6b8');return}
 rect(14,11,3,1,white);rect(21,11,3,1,white);
 if(s.t<s.talkUntil&&Math.floor(t*7)%2)rect(19,13,2,1,'#b6c7b8');
}
function drawCat(t){
 const moving=!!s.target||s.mode==='chase'||s.mode==='laser';
 const walk=s.mode==='walk',scalePx=3;
 const frameN=Math.floor(t*(walk?7:12));
 let lift=moving&&!reduced.matches?(frameN%4===1||frameN%4===2?3:0):0;
 if(!reduced.matches&&['dance','happy','call','pet','wake'].includes(s.mode))lift+=Math.max(0,Math.round(Math.sin((t-s.since)*12)*4));
 const cx=Math.round(s.x),cy=Math.round(s.y);
 // Pixel shadow stays on the floor.
 ctx.globalAlpha=.28;rect(cx-25,cy+2,49,4,'#718777');rect(cx-20,cy,39,8,'#718777');ctx.globalAlpha=1;
 ctx.save();ctx.translate(cx,cy-lift);ctx.scale(s.dir===-1?-1:1,1);
 let scaleY=1,scaleX=1;
 if(!reduced.matches){
  if(s.mode==='sleep')scaleY=.81+(Math.sin(t*2)+1)*.025;
  if(s.mode==='stretch'){scaleX=1.15;scaleY=.78}
  if(s.mode==='pet'){scaleY=.91+(Math.sin(t*7)+1)*.035}
  if(s.mode==='roll'){ctx.rotate(Math.sin((t-s.since)*4)*.23)}
  if(s.mode==='dance')ctx.rotate(Math.sin(t*8)*.09);
  if(s.mode==='eat')scaleY=.94+(Math.sin(t*7)+1)*.025;
 }
 ctx.scale(scaleX*scalePx,scaleY*scalePx);ctx.translate(-16,-18);
 const black='#171c19',edge='#2f3d32';
 // Tail is separately animated while preserving the original loaf silhouette.
 const wag=!reduced.matches?Math.floor(t*(moving?9:s.mode==='pet'?10:3))%4:0;
 const tailY=moving?8+(wag%2):s.mode==='sleep'?12:10+(wag===1?-1:wag===3?1:0);
 rect(1,tailY,5,1,black);rect(0,tailY+1,8,2,black);rect(0,tailY+3,3,1,black);rect(5,tailY+2,4,1,black);
 // Body from the established CITYNET pixel mascot.
 bodyRows.forEach((runs,y)=>runs.forEach(([x,w])=>rect(x,y,w,1,black)));
 if(moving||['dance','stretch','wake'].includes(s.mode)){
  const f=frameN%4;const back=10+(f===1?-2:f===3?2:0),front=21+(f===1?2:f===3?-2:0);
  rect(back,15,3,3,black);rect(front,15,3,3,black);
  rect(back+(f%2?1:-1),17,4,1,black);rect(front+(f%2?-1:1),17,4,1,black);
 }else{rect(11,15,4,1,black);rect(22,15,3,1,black)}
 if(s.mode==='groom'||s.mode==='clean'){rect(20,13,4,2,edge);rect(22,12,2,1,black)}
 if(s.mode==='roll'){rect(13,14,9,1,'#26342a')}
 const blink=s.mode!=='sleep'&&!reduced.matches&&t%5.8>5.64;
 let face=s.mode==='sleep'?'sleep':s.mode==='eat'?'eat':s.thinking&&s.mode==='idle'?'think':s.stats.energy<33&&s.face==='neutral'?'tired':s.face;
 drawFace(face,t,blink);
 ctx.restore();
}
function drawEffects(t){
 if(s.marker){
  const a=clamp((s.marker.until-s.t)/1.2,0,1),r=8+(1-a)*9;ctx.globalAlpha=a*.75;ctx.strokeStyle='#5f8370';ctx.lineWidth=1;ctx.strokeRect(Math.round(s.marker.x-r),Math.round(s.marker.y-r/2),Math.round(r*2),Math.round(r));ctx.globalAlpha=1;
 }
 if(s.ball){const b=s.ball,colors=['#b68b83','#809ca9','#c3a66c'],c=colors[b.hue%3];rect(b.x-5,b.y+2,10,2,'#8da18f');rect(b.x-3,b.y-6,6,2,'#64776b');rect(b.x-5,b.y-4,10,7,'#64776b');rect(b.x-4,b.y-5,8,7,c);rect(b.x-3,b.y-4,3,2,'#eee8d5');rect(b.x-2,b.y+2,4,2,c)}
 if(s.laser){const l=s.laser;rect(l.x-5,l.y-1,11,3,'#d8c6a9');rect(l.x-2,l.y-2,5,5,'#a45f65');rect(l.x-1,l.y-1,3,3,'#fff2c8')}
 if(s.mode==='sleep'){const v=reduced.matches?0:Math.floor(t*5)%12;pixelText('z',s.x+22,s.y-43-v,'#ecf2da',8);pixelText('Z',s.x+31,s.y-51-v,'#e8edd5',12)}
 if(s.mode==='charge'){
  const x=s.x-5,y=s.y-65;frame(x-10,y,24,11,'#e4edda','#647e68',null);rect(x+14,y+3,2,5,'#647e68');rect(x-8,y+2,Math.round(20*s.stats.energy/100),7,'#82aa7e');if(Math.floor(t*3)%2)pixelText('+',x+18,y-1,'#d4e4b4',10);
 }
 if(s.mode==='read'){frame(s.x+20,s.y-57,19,14,'#f3f4e8','#66796c');for(let i=0;i<3;i++)rect(s.x+24,s.y-54+i*3,10,1,'#8eaa91')}
 if(s.mode==='clean'||s.mode==='groom'){
  for(let i=0;i<4;i++){const dx=(i*15+Math.floor(t*8))%50-25,dy=(i*9+Math.floor(t*8))%23;rect(s.x+dx,s.y-12-dy,2,2,'#f1f5e6')}
 }
 if(s.mode==='eat'){for(let i=0;i<3;i++)rect(s.x+24+i*3,s.y-5-(Math.floor(t*9+i)%6),2,2,'#c4a575')}
 if(s.thinking){frame(s.x+15,s.y-67,25,13,'#f2f5e9','#7b8d80');for(let i=0;i<3;i++)rect(s.x+20+i*6,s.y-61,2,2,i===Math.floor(t*4)%3?'#465f4c':'#a2b3a1')}
 for(const p of s.particles){
  const opacity=clamp(1-p.age/p.ttl,0,1);ctx.globalAlpha=opacity;
  if(p.type==='heart'){const x=Math.round(p.x),y=Math.round(p.y);rect(x-3,y,3,3,'#bb8588');rect(x+1,y,3,3,'#bb8588');rect(x-4,y+2,9,2,'#bb8588');rect(x-3,y+4,7,2,'#bb8588');rect(x-1,y+6,3,2,'#bb8588')}
  else if(p.type==='note')pixelText('♪',p.x,p.y,'#728b78',10);
  else{rect(p.x-1,p.y-3,2,6,'#f6edbe');rect(p.x-3,p.y-1,6,2,'#f6edbe')}
  ctx.globalAlpha=1;
 }
}
function paint(t){
 const key=[env.phase,env.season,env.weather,s.mode==='sleep',s.mode==='charge',s.food?.type||''].join('|');
 if(cacheCtx){if(key!==cacheKey||t-cacheTime>=.22){const original=ctx;ctx=cacheCtx;drawRoom(t,env);ctx=original;cacheKey=key;cacheTime=t}ctx.imageSmoothingEnabled=false;ctx.drawImage(roomCache,0,0)}else drawRoom(t,env);
 drawCat(t);drawEffects(t);
 // Transparent accessible hit target follows the pixel sprite exactly enough for touch/keyboard.
 const boxW=86,boxH=62;
 sprite.style.left=(clamp(s.x-boxW/2,0,W-boxW)/W*100)+'%';
 sprite.style.top=(clamp(s.y-boxH,0,H-boxH)/H*100)+'%';
 sprite.style.width=(boxW/W*100)+'%';sprite.style.height=(boxH/H*100)+'%';
}
const faceLabels={neutral:'평온',happy:'기쁨',content:'편안',surprise:'놀람',unsure:'의문',think:'생각 중',tired:'피곤',eat:'식사 중',sleep:'수면',wink:'윙크',unimpressed:'시큰둥',concerned:'걱정'};
function displayMode(){return s.thinking?'think':s.t<s.talkUntil&&s.mode==='idle'?'talk':s.mode}
function updateUI(force=false){
 const mode=displayMode();stage.dataset.petMode=mode;
 if(modeLabel&&lastMode!==mode){modeLabel.textContent=Core.labels[mode]||mode;lastMode=mode}
 if(caption&&(force||lastCaption!==s.caption)){caption.textContent=s.caption;lastCaption=s.caption}
 if(clockLabel&&lastClock!==env.label){clockLabel.textContent=env.label;lastClock=env.label}
 const f=s.mode==='sleep'?'sleep':s.thinking?'think':s.face;
 const faceLabel=$('agi-pet-expression');if(faceLabel)faceLabel.textContent=faceLabels[f]||'평온';
 for(const row of statRows){const val=Math.round(s.stats[row.dataset.petStat]||0),bar=row.querySelector('.agi-meter-fill'),num=row.querySelector('.agi-meter-number');if(bar)bar.style.width=val+'%';if(num)num.textContent=String(val);const meter=row.querySelector('[role="progressbar"]');if(meter)meter.setAttribute('aria-valuenow',String(val));row.dataset.level=val<35?'low':val>80?'high':'normal'}
 if(sleepButton){const asleep=s.mode==='sleep'||s.target?.after==='sleep';sleepButton.setAttribute('aria-pressed',String(asleep));sleepButton.querySelector('.agi-action-name').textContent=asleep?'깨우기':'재우기'}
 if(laserButton)laserButton.setAttribute('aria-pressed',String(!!s.laser));
 const ballBtn=panel.querySelector('[data-pet-action="ball"]');if(ballBtn)ballBtn.setAttribute('aria-pressed',String(!!s.ball));
 const count=$('agi-pet-visits');if(count)count.textContent=String(s.interactions);
 sprite.setAttribute('aria-label',s.mode==='sleep'?'잠든 #AGI 깨우기':'#AGI 쓰다듬기');
}
function consumeEvents(){for(const e of model.drain()){if(e.kind==='sound')sound(e.name)}}
function loop(now){
 raf=0;if(document.hidden)return;
 if(!lastTime)lastTime=now;
 model.tick(Math.min(.15,(now-lastTime)/1000));lastTime=now;
 if(now-lastPaint>=32){
  if((!document.body.classList.contains('reader-active')&&(roomVisible||expanded))||expanded)paint(s.t);lastPaint=now;
 }
 if(now-lastEnv>=5000){env=environment();lastEnv=now}if(now-lastUI>=240){updateUI();lastUI=now}
 consumeEvents();if(Date.now()-lastSaved>=12000)save();
 raf=requestAnimationFrame(loop);
}
function start(){if(!raf&&!document.hidden){lastTime=0;raf=requestAnimationFrame(loop)}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastTime=0}
function feedback(announce=true){consumeEvents();updateUI(true);paint(s.t);save();if(announce&&liveCaption)liveCaption.textContent=s.caption}
function perform(action,arg,announce=true){
 unlock();
 if(action==='food-menu'){
  const open=foodTray.hidden;foodTray.hidden=!open;foodButton?.setAttribute('aria-expanded',String(open));if(open)foodTray.querySelector('button')?.focus({preventScroll:true});sound('soft');return true;
 }
 if(action==='reset-pet'){if(window.confirm('현재 기기의 #AGI 돌봄 수치와 기록을 초기화할까요? 채팅 기록은 그대로 유지됩니다.'))resetPet();return true}
 if(action==='feed'){foodTray.hidden=true;foodButton?.setAttribute('aria-expanded','false')}
 if(action==='status'){const msg='포만감 '+Math.round(s.stats.food)+', 에너지 '+Math.round(s.stats.energy)+', 기분 '+Math.round(s.stats.mood)+', 청결 '+Math.round(s.stats.clean)+', 친밀도 '+Math.round(s.stats.bond)+'.';if(liveCaption)liveCaption.textContent=msg;s.caption=msg;updateUI(true);return true}
 const result=model.action(action,arg);feedback(announce);return result;
}
function coords(e){
 const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
 return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};
}
function catHit(p){return Math.abs(p.x-s.x)<45&&p.y>=s.y-63&&p.y<=s.y+9}
function hotspot(p){const x=p.x,y=p.y;if(x>=105&&x<=135&&y>=200&&y<=218)return 'food-menu';if(x>=328&&x<=376&&y>=191&&y<=216)return 'charge';if(x>=18&&x<=103&&y>=146&&y<=184)return 'sleep';if(x>=280&&x<=374&&y>=98&&y<=155)return 'read';if(x>=280&&x<=308&&y>=174&&y<=190)return 'ball';if(x>=18&&x<=245&&y>=20&&y<=114)return 'window';return null}
stage.addEventListener('pointerdown',e=>{
 if(e.button!==undefined&&e.button!==0)return;
 const p=coords(e);if(!p)return;
 unlock();
 const cat=e.target===sprite||sprite.contains(e.target)||catHit(p);
 pointer={id:e.pointerId,cat,last:p,start:p,travel:0,strokes:0,lastAt:0};
 if(cat||s.laser){try{stage.setPointerCapture(e.pointerId)}catch{};if(e.cancelable)e.preventDefault()}
 else{model.point(p.x,p.y);feedback(false)}
});
stage.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 const p=coords(e);if(!p)return;
 const d=Math.hypot(p.x-pointer.last.x,p.y-pointer.last.y);pointer.travel+=d;pointer.last=p;
 const now=performance.now();
 if(pointer.cat&&d>=1.5&&pointer.travel>=7&&now-pointer.lastAt>145){
  if(catHit(p)||pointer.travel<40){if(model.pet(true)){pointer.strokes++;pointer.lastAt=now;feedback(false)}}
 }else if(!pointer.cat&&pointer.travel>=6&&now-pointer.lastAt>90){model.point(p.x,p.y,true);pointer.lastAt=now}
});
function endPointer(e,cancel=false){
 if(!pointer||pointer.id!==e.pointerId)return;
 const p=pointer;pointer=null;try{if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)}catch{}
 if(!cancel&&p.cat&&p.strokes===0){perform('pet')}
 if(!cancel&&p.cat&&p.strokes>=5&&s.mode!=='sleep'){model.action('roll');s.caption='골골··· 기분이 좋아서 잠시 뒹굴겠습니다, 냥.';feedback(true)}
 if(!cancel&&!p.cat){const action=p.travel<8&&!s.laser&&!s.ball?hotspot(p.start):null;if(action)perform(action);else feedback(false)}
}
stage.addEventListener('pointerup',e=>endPointer(e));stage.addEventListener('pointercancel',e=>endPointer(e,true));stage.addEventListener('lostpointercapture',e=>endPointer(e,true));
sprite.addEventListener('click',e=>{if(e.detail===0){e.preventDefault();perform('pet')}});
panel.addEventListener('click',e=>{
 const btn=e.target.closest('[data-pet-action]');if(!btn||!panel.contains(btn))return;
 const action=btn.dataset.petAction,arg=btn.dataset.food;perform(action,arg);
});
soundButton?.addEventListener('click',()=>{
 s.sound=!s.sound;if(s.sound){unlock();if(master)master.gain.value=.5;setTimeout(()=>sound('happy'),90)}else if(master)master.gain.value=0;
 updateSound();save();
});
panel.addEventListener('pointerdown',()=>unlock(),{passive:true});
function setExpanded(on){
 expanded=!!on;panel.classList.toggle('agi-expanded',expanded);document.body.classList.toggle('agi-pet-expanded',expanded);
 if(expandButton){expandButton.setAttribute('aria-expanded',String(expanded));expandButton.textContent=expanded?'축소':'확대';expandButton.title=expanded?'일반 화면으로 돌아가기':'#AGI 화면 확대'}
 if(!expanded&&document.activeElement===expandButton)expandButton.focus({preventScroll:true});
 requestAnimationFrame(()=>paint(s.t));
}
expandButton?.addEventListener('click',()=>setExpanded(!expanded));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){e.preventDefault();e.stopPropagation();setExpanded(false)}},true);
window.addEventListener('hashchange',()=>{if(expanded)setExpanded(false)});
panel.addEventListener('click',e=>{if(expanded&&e.target.closest('a[href^="#"]'))setExpanded(false)});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();save();stop()}
 else{
  if(hiddenAt){const n=Core.normalizeSave(model.save(hiddenAt),Date.now());Object.assign(s.stats,n.stats);hiddenAt=0}
  env=environment();paint(s.t);updateUI(true);start();
 }
});
window.addEventListener('pagehide',()=>save());
window.addEventListener('pageshow',()=>{env=environment();paint(s.t);updateUI(true);start()});
const cnorm=q=>String(q||'').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
function chatCommand(q){
 const c=cnorm(q).replace(/^(?:야옹봇아|야옹봇|agi야|agi님|agi|아기야|관리자님)(?=.)/,'');
 if(/(?:포만감|에너지|친밀도|청결도|기분수치|상태수치|배터리잔량|펫상태|펫스탯)(?:알려줘|어때|몇이야|확인|보고|보여줘)?$/.test(c)&&!/(기관|설정|세계관)/.test(c))return {text:'삐빅. 현재 가상 관리 상태입니다.\n포만감 '+Math.round(s.stats.food)+' / 에너지 '+Math.round(s.stats.energy)+' / 기분 '+Math.round(s.stats.mood)+' / 청결 '+Math.round(s.stats.clean)+' / 친밀도 '+Math.round(s.stats.bond)+'.',docs:[],casual:true,agiMood:'neutral',agiIntent:'pet-status'};
 let action=null,arg=null,reply=null;
 if(/^(?:밥줘|밥줄게|밥먹어|밥먹자|사료줘|사료줄게|사료먹어|먹이줘|먹이줄게|간식줄게|간식먹어|간식줘)$/.test(c)){action='feed';arg='kibble'}
 else if(/^(?:츄르|츄루|참치)(?:줘|줄게|줄까|먹어|먹을래|받아|먹자|준다|먹인다)$/.test(c)){action='feed';arg=/참치/.test(c)?'tuna':'churu'}
 else if(/^(?:자|잘자|자라|자렴|재워줄게|재울게|잠자|자도돼|쉬어|수면모드|수면모드켜|재워|재우기)$/.test(c)){action='sleep';reply='저전력 모드로 전환합니다. 침대로 이동하겠습니다, 냥.'}
 else if(/^(?:일어나|일어나라|일어나봐|깨워|깨우기|기상|기상해|일어나줘)$/.test(c)){action='wake';reply='삐빅. 기상 신호 수신. 정상 가동합니다.'}
 else if(/^(?:이리와|이리오렴|여기로와|가까이와|이리와봐|따라와|와봐|호출|부르기)$/.test(c)){action='call';reply='호출 신호를 확인했습니다. 쪼르르 이동합니다, 냥.'}
 else if(/^(?:공놀이|공놀이하자|공놀이해|공던져줄게|공던진다)$/.test(c)){action='ball';reply='공놀이 모듈을 가동합니다. 공이 화면에 나타났습니다, 냥.'}
 else if(/^(?:빛놀이|빛놀이하자|레이저놀이|광점놀이|빛따라가)$/.test(c)){action='laser';reply='광점 추적 모드를 전환했습니다. 화면의 빛을 확인해 주십시오.'}
 else if(/^(?:충전해|충전해줄게|충전하자|충전|배터리충전|충전하기)$/.test(c)){action='charge';reply='충전대로 이동합니다. 전력을 보충하겠습니다.'}
 else if(/^(?:청소해|청소하자|정리해|청소|방청소|청소하기)$/.test(c)){action='clean';reply='관리실의 정리 모듈을 가동하겠습니다, 냥.'}
 else if(/^(?:춤춰|춤춰봐|춤추자|춤춰줘|재롱|재롱떨어|재롱떨어봐|애교부려|애교해)$/.test(c)){action='dance';reply='삐빅. 재롱 모듈 가동!'}
 else if(/^(?:쓰담+|쓰다듬기|쓰다듬어줄게|쓰다듬는다|토닥+|복복+|머리쓰다듬어|귀쓰다듬어|쓰다듬어도돼)$/.test(c)){action='pet';reply='냐아. 접촉 신호를 확인했습니다. 귀와 꼬리 모듈 정상.'}
 else if(/^(?:기지개켜|기지개|스트레칭해|기지개펴)$/.test(c)){action='stretch';reply='관절 모듈 점검 중. 기지개를 켜겠습니다.'}
 else if(/^(?:뒹굴어|뒹굴기|뒹굴뒹굴|굴러봐)$/.test(c)){action='roll';reply='냐옹. 업무 외 회전 동작을 수행합니다.'}
 if(!action)return null;
 // Do not toggle a second sleep instruction into waking.
 if(action==='sleep'&&(s.mode==='sleep'||s.target?.after==='sleep'))return {text:'이미 수면 모드에 있습니다, 냥. 깨우시려면 일어나라고 말씀하십시오.',docs:[],casual:true,agiMood:'gentle',agiIntent:'pet-command'};
 perform(action,arg,false);
 if(action==='feed')reply=s.food?'간식 데이터를 수신했습니다. 이것은 가상 식사 모듈입니다. 그릇으로 이동하겠습니다, 냥.':s.caption;
 return {text:reply||s.caption,docs:[],casual:true,agiMood:action==='sleep'?'gentle':'playful',agiIntent:'pet-command'};
}
window.AGIPet={
 active:true,perform,chatCommand,
 thinking(on,preserve=false){if(on){if(preserve){s.thinking=true}else model.chatStart()}else{s.thinking=false}updateUI()},
 reply(text,mood,intent){model.chatEnd(mood,intent);if(intent!=='pet-command'&&intent!=='pet-status')speak(text,mood);feedback(false)},
 resetChat(){s.thinking=false;s.talkUntil=0;updateUI()},
 inspect:()=>({mode:s.mode,stats:{...s.stats},sound:s.sound,position:{x:s.x,y:s.y},interactions:s.interactions})
};
if(typeof window.IntersectionObserver==='function'){const io=new window.IntersectionObserver(entries=>{roomVisible=entries.some(x=>x.isIntersecting);if(roomVisible)paint(s.t)},{rootMargin:'100px'});io.observe(stage)}
panel.classList.add('agi-pet-ready');canvas.hidden=false;tools.hidden=false;stats.hidden=false;petFooter.hidden=false;
soundButton.hidden=false;expandButton.hidden=false;
env=environment();updateSound();updateUI(true);paint(s.t);start();
})();
