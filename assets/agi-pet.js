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
const savedPet=load();
const model=Core.create({saved:savedPet});const s=model.state;
// 100% is the new, louder mix. Keep mute and volume as separate preferences.
const AUDIO_GAIN=5;
let volume=typeof savedPet?.volume==='number'&&Number.isFinite(savedPet.volume)?clamp(savedPet.volume,0,150):100;
const caption=$('agi-pet-caption'),liveCaption=$('agi-pet-announcement'),modeLabel=$('agi-pet-mode'),clockLabel=$('agi-pet-clock'),foodTray=$('agi-food-tray'),foodButton=panel.querySelector('[data-pet-action="food-menu"]'),sleepButton=panel.querySelector('[data-pet-action="sleep"]'),laserButton=panel.querySelector('[data-pet-action="laser"]'),soundButton=$('agi-pet-sound'),expandButton=$('agi-pet-expand'),statRows=[...panel.querySelectorAll('[data-pet-stat]')];
const tools=$('agi-pet-tools'),careToggle=$('agi-care-toggle'),petFooter=$('agi-pet-footer');
let raf=0,lastTime=0,lastPaint=0,lastUI=0,lastSaved=Date.now(),lastCaption='',lastMode='',lastClock='',pointer=null,expanded=false,hiddenAt=0,lastSoundAt=0;
let audio=null,master=null,voiceJob=null,voiceTimer=null;
let roomActive=true;
let volumeSlider=null,volumeOutput=null,soundPreview=null;
const voiceNodes=new Set();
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
function syncVolume(immediate=false){
 if(!master||!audio)return;
 const target=s.sound?AUDIO_GAIN*volume/100:0,t=audio.currentTime;
 master.gain.cancelScheduledValues(t);
 if(immediate)master.gain.setValueAtTime(target,t);
 else master.gain.setTargetAtTime(target,t,.012);
}
function connectAudio(){
 master=audio.createGain();syncVolume(true);
 let output=master;
 if(typeof audio.createDynamicsCompressor==='function'){
  const limiter=audio.createDynamicsCompressor();
  // Preserve the added level on normal notes; only squeeze loud overlaps.
  limiter.threshold.value=-3;limiter.knee.value=3;limiter.ratio.value=12;
  limiter.attack.value=.003;limiter.release.value=.08;
  output.connect(limiter);output=limiter;
 }
 if(typeof audio.createWaveShaper==='function'){
  const ceiling=audio.createWaveShaper(),curve=new Float32Array(4097);
  // Linear below 0.75, with a smooth ceiling below full scale for transients.
  for(let i=0;i<curve.length;i++){
   const x=i*2/(curve.length-1)-1,a=Math.abs(x);
   curve[i]=Math.sign(x)*(a<=.75?a:.75+.20*Math.tanh((a-.75)/.20));
  }
  ceiling.curve=curve;ceiling.oversample='none';output.connect(ceiling);output=ceiling;
 }
 output.connect(audio.destination);
}
function unlock(){
 if(!s.sound)return;
 try{
  if(!audio||audio.state==='closed'){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();connectAudio()}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(freq,dur,offset,type,vol,voiced=false){
 if(!audio||audio.state!=='running'||!s.sound||!master)return;
 const t=audio.currentTime+Math.max(.005,offset||0);
 try{
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type||'triangle';osc.frequency.value=freq;
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+dur+.012);
  if(voiced)voiceNodes.add(osc);
  osc.onended=()=>{voiceNodes.delete(osc);osc.disconnect();gain.disconnect()};
 }catch{}
}
function sound(name,companion=false){
 if(!s.sound||document.hidden||(!roomActive&&!companion)||!audio||audio.state!=='running')return;
 const now=performance.now();if((name==='purr'||name==='ball'||name==='step')&&now-lastSoundAt<120)return;
 lastSoundAt=now;
 (soundNotes[name]||soundNotes.soft).forEach(a=>tone(...a));
}
// Original, phoneme-shaped character voice. Text advances in lockstep with each blip.
function finishSpeech(){
 if(voiceTimer!==null){clearTimeout(voiceTimer);voiceTimer=null}
 const job=voiceJob;voiceJob=null;
 for(const node of voiceNodes){try{node.stop()}catch{}}
 voiceNodes.clear();
 if(job){s.talkUntil=s.t;try{job.render?.(job.text,true)}catch{}}
 panel.classList.remove('agi-voice-active');
}
function speechPitch(ch,index,mood){
 const n=ch.codePointAt(0)||0;
 const base=mood==='gentle'?345:mood==='playful'?475:mood==='apology'?370:415;
 const contour=[0,1,-1,2,0,-2,1,0][index%8];
 if(n>=0xAC00&&n<=0xD7A3){
  const v=n-0xAC00,onset=Math.floor(v/588),vowel=Math.floor((v%588)/28),coda=v%28;
  const steps=[0,2,4,1,3,-2,2,5,-1,3,0,4,1,-3,2,0,3,5,-2,1,4];
  const f=base*Math.pow(2,(steps[vowel]+contour+(onset%3-1)*.55)/12);
  return {f,d:coda?.039:.031,tail:coda?f*.81:f*1.12};
 }
 const f=base*Math.pow(2,((n%7)-3+contour)/12);
 return {f,d:.032,tail:f*1.12};
}
function voiceGlyph(ch,index,mood){
 if(!/[\p{L}\p{N}]/u.test(ch))return;
 const a=speechPitch(ch,index,mood),vol=mood==='gentle'?.050:.072;
 tone(a.f,a.d,0,'triangle',vol,true);
 tone(a.f*1.003,.024,.004,'square',vol*.44,true);
 tone(a.tail,.018,.023,'triangle',vol*.32,true);
}
function speak(text,mood,render){
 finishSpeech();
 const full=String(text||'');
 const chars=Array.from(full);
 if(!chars.length||document.hidden||!roomActive||reduced.matches){render?.(full,true);return}
 const audible=!!s.sound&&!!audio&&audio.state==='running';
 // Short sentences get syllable-by-syllable speech; long articles use small clusters.
 const batch=Math.max(1,Math.ceil(chars.length/(audible?215:55)));
 const base=audible?(mood==='gentle'?47:mood==='playful'?34:39):18;
 const job={text:full,chars,index:0,render,mood,batch,base,audible};voiceJob=job;
 panel.classList.add('agi-voice-active');
 s.talkUntil=s.t+12;
 function step(){
  if(voiceJob!==job)return;
  if(document.hidden){finishSpeech();return}
  const from=job.index,to=Math.min(chars.length,from+batch),part=chars.slice(from,to);
  job.index=to;
  try{job.render?.(chars.slice(0,to).join(''),to===chars.length)}catch{finishSpeech();return}
  const glyph=part.find(c=>/[\p{L}\p{N}]/u.test(c));
  if(job.audible&&s.sound&&glyph)voiceGlyph(glyph,from,mood);
  const end=part[part.length-1]||'';
  const pause=/[.!?。！？\n]/.test(end)?(audible?90:26):/[,，:;·…]/.test(end)?(audible?32:8):0;
  if(to>=chars.length){
   voiceJob=null;voiceTimer=null;s.talkUntil=s.t+.1;panel.classList.remove('agi-voice-active');return;
  }
  s.talkUntil=Math.max(s.talkUntil,s.t+.2);
  voiceTimer=setTimeout(step,base+pause);
 }
 step();
}
function updateSound(){
 if(soundButton){
  soundButton.setAttribute('aria-pressed',String(s.sound));soundButton.textContent=s.sound?'소리 ON':'소리 OFF';
  soundButton.title=s.sound?'8비트 발화음과 효과음 끄기':'8비트 발화음과 효과음 켜기';
 }
 if(volumeSlider){volumeSlider.value=String(volume);volumeSlider.setAttribute('aria-valuetext',volume+'%')}
 if(volumeOutput)volumeOutput.textContent=volume+'%';
 if(soundPreview){soundPreview.disabled=!s.sound||volume===0;soundPreview.title=!s.sound?'소리 ON을 켠 뒤 시험음을 들어 보십시오':volume===0?'음량을 올린 뒤 시험음을 들어 보십시오':'현재 음량으로 8비트 효과음 듣기'}
}
function mountAudioControls(){
 if(!petFooter)return;
 const bar=document.createElement('div');bar.className='agi-volume-control';
 bar.setAttribute('role','group');bar.setAttribute('aria-label','8비트 소리 설정');
 const label=document.createElement('label');label.htmlFor='agi-pet-volume';label.textContent='음량';
 volumeSlider=document.createElement('input');volumeSlider.id='agi-pet-volume';volumeSlider.type='range';volumeSlider.min='0';volumeSlider.max='150';volumeSlider.step='5';
 volumeSlider.setAttribute('aria-label','8비트 발화음과 효과음 음량');
 volumeOutput=document.createElement('output');volumeOutput.setAttribute('for','agi-pet-volume');
 soundPreview=document.createElement('button');soundPreview.type='button';soundPreview.className='agi-pet-headbutton';soundPreview.textContent='시험음';
 bar.append(label,volumeSlider,volumeOutput,soundPreview);petFooter.after(bar);
 const style=document.createElement('style');style.textContent='.agi-volume-control{display:flex;align-items:center;gap:8px;min-width:0;padding:2px 0;color:#475e64;font:11px/1.4 system-ui,sans-serif}.agi-volume-control label{flex:none}.agi-volume-control input{min-width:50px;width:100%;height:28px;flex:1;accent-color:#587c87;cursor:pointer}.agi-volume-control output{min-width:34px;text-align:right;font-variant-numeric:tabular-nums}.agi-volume-control button{min-height:32px}.agi-volume-control button:disabled{opacity:.5;cursor:default}.agi-volume-control input:focus-visible,.agi-volume-control button:focus-visible{outline:2px solid #587c87;outline-offset:3px}';document.head.append(style);
 volumeSlider.addEventListener('input',()=>{volume=clamp(Number(volumeSlider.value)||0,0,150);unlock();syncVolume();updateSound();save()});
 volumeSlider.addEventListener('change',()=>{unlock();setTimeout(()=>sound('soft'),60)});
 soundPreview.addEventListener('click',()=>{unlock();setTimeout(()=>sound('happy'),60)});
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({...model.save(),volume}))}catch{}lastSaved=Date.now()}
function resetPet(){
 model.action('wake');model.action('call');const a=Core.normalizeSave(null);Object.assign(s.stats,a.stats);s.interactions=0;s.sound=false;volume=100;s.food=null;s.ball=null;s.laser=null;s.particles=[];s.caption='관리실을 초기화했습니다, 냥.';finishSpeech();syncVolume();updateSound();feedback(true);
}
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
function line(x1,y1,x2,y2,c){let dx=Math.abs(x2-x1),sx=x1<x2?1:-1,dy=-Math.abs(y2-y1),sy=y1<y2?1:-1,e=dx+dy;for(;;){rect(x1,y1,1,1,c);if(x1===x2&&y1===y2)break;let e2=2*e;if(e2>=dy){e+=dy;x1+=sx}if(e2<=dx){e+=dx;y1+=sy}}}
function frame(x,y,w,h,fill,border='#59655d',inset='#fafaf3'){rect(x,y,w,h,border);rect(x+1,y+1,w-2,h-2,fill);if(inset){rect(x+1,y+1,w-2,1,inset);rect(x+1,y+1,1,h-2,inset)}}
function polygon(points,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill()}
function dither(x,y,w,h,a,b,spacing=4){rect(x,y,w,h,a);for(let j=y;j<y+h;j+=spacing)for(let i=x+((Math.floor((j-y)/spacing)%2)?Math.floor(spacing/2):0);i<x+w;i+=spacing)rect(i,j,1,1,b)}
function pixelText(t,x,y,c='#53635a',size=7){ctx.fillStyle=c;ctx.font=size+'px monospace';ctx.textBaseline='top';ctx.fillText(t,Math.round(x),Math.round(y))}
// A sealed, fictional CITYNET backbone hub. All telemetry is local scene animation.
const networkRegions=[
 {id:'us',label:'AMERICA',name:'미국 권역',x:15,lon:-100,lat:39,color:'#8ec7da'},
 {id:'eu',label:'EUROPE',name:'유럽 권역',x:72,lon:14,lat:50,color:'#b5a7de'},
 {id:'cn',label:'CHINA',name:'중국 권역',x:276,lon:105,lat:34,color:'#9cc9be'},
 {id:'jp',label:'JAPAN',name:'일본 권역',x:333,lon:138,lat:36,color:'#c5b4dc'}
];
let networkFocus='global';
function clock(){
 const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
 const p=Object.fromEntries(f.filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 return {label:p.hour+':'+p.minute};
}
function environment(){return clock()}
let env=environment();
// Simplified continent silhouettes for a stylized, in-universe hologram.
const landShapes=[
 [[-166,65],[-140,72],[-108,72],[-81,61],[-58,52],[-76,44],[-81,25],[-99,17],[-113,29],[-126,48]],
 [[-84,12],[-64,12],[-35,-8],[-45,-25],[-59,-54],[-72,-39],[-79,-12]],
 [[-54,82],[-22,76],[-29,59],[-48,58],[-62,72]],
 [[-11,36],[-10,57],[7,71],[35,70],[53,58],[76,75],[119,73],[176,65],[163,48],[139,42],[129,22],[110,8],[99,20],[78,9],[67,25],[49,29],[38,42],[28,37],[14,44],[1,42]],
 [[-18,34],[12,37],[34,30],[51,11],[40,-15],[24,-35],[10,-34],[-2,-13],[-17,14]],
 [[112,-12],[141,-10],[154,-25],[145,-42],[117,-35]],
 [[130,31],[141,46],[145,43],[139,30]],[[96,5],[118,3],[131,-7],[143,-8],[126,-11],[105,-5]]
];
function landAt(lon,lat){
 for(const pts of landShapes){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[i],[c,d]=pts[j];if((b>lat)!==(d>lat)&&lon<(c-a)*(lat-b)/(d-b)+a)inside=!inside;
 }if(inside)return true}return lat<-72;
}
// Precompute map lookup and sphere geometry; the animated paint only samples pixels.
const earthMap=Array.from({length:90},(_,y)=>Array.from({length:180},(_,x)=>landAt(x*2-180,y*2-90)));
const earthPixels=[];
for(let y=-52;y<=52;y+=2)for(let x=-52;x<=52;x+=2){
 const nx=x/53,ny=-y/53,z2=1-nx*nx-ny*ny;if(z2<0)continue;
 const z=Math.sqrt(z2);earthPixels.push([x,y,Math.atan2(nx,z)*180/Math.PI,Math.asin(ny)*180/Math.PI,z]);
}
function ring(cx,cy,rx,ry,col,tilt=0){
 let prev=null;for(let i=0;i<=64;i++){const a=i*Math.PI/32,xx=Math.cos(a)*rx,yy=Math.sin(a)*ry;const p=[Math.round(cx+xx*Math.cos(tilt)-yy*Math.sin(tilt)),Math.round(cy+xx*Math.sin(tilt)+yy*Math.cos(tilt))];if(prev)line(prev[0],prev[1],p[0],p[1],col);prev=p}
}
function rack(region,t){
 const x=region.x,y=30,w=52,h=93,active=networkFocus===region.id,accent=region.color;
 polygon([[x,y],[x+5,y-5],[x+w+5,y-5],[x+w,y]],'#45556e');
 polygon([[x+w,y],[x+w+5,y-5],[x+w+5,y+h-6],[x+w,y+h]],'#0d1728');
 frame(x,y,w,h,'#202d43',active?accent:'#4a5d76','#596f87');
 rect(x+4,y+4,w-8,10,'#101c2c');pixelText(region.label,x+6,y+6,active?'#f0f4ff':accent,7);
 for(let i=0;i<8;i++){
  const yy=y+17+i*8;rect(x+4,yy,w-8,7,'#0a1322');rect(x+5,yy+1,w-10,1,'#40516a');
  for(let j=0;j<8;j++)rect(x+7+j*3,yy+3,1,2,'#344961');
  rect(x+33,yy+3,3,2,(Math.floor(t*2)+i*3)%7<3?accent:'#416278');
  rect(x+38,yy+3,2,2,(i+Math.floor(t))%5===0?'#c3ab78':'#658478');
  rect(x+42,yy+2,2,4,'#53677d');
 }
 rect(x+3,y+82,w-6,8,'#14233a');rect(x+5,y+84,18,2,'#4b6680');rect(x+5,y+84,active?18:8+Math.floor(t*2+region.x)%10,2,accent);
 pixelText(active?'SYNC':'LINK',x+29,y+83,accent,5);
 rect(x+2,y+h,3,3,'#0a1423');rect(x+w-5,y+h,3,3,'#0a1423');
 if(active){rect(x,y+1,1,h-2,accent);rect(x+w-1,y+1,1,h-2,accent)}
}
function drawNetwork(t){
 const selected=networkRegions.find(r=>r.id===networkFocus),centerLon=selected?selected.lon:24+t*4;
 const accent=selected?.color||'#95d4e0',cx=200,cy=72;
 // Projector bay, layered ring assembly and suspended data globe.
 rect(134,19,132,111,'#101a2d');rect(138,22,124,105,'#142238');
 for(let x=140;x<264;x+=8)rect(x,25,1,100,'#1e3046');
 for(let y=25;y<126;y+=8)rect(140,y,122,1,'#1e3046');

 ring(cx,cy,61,55,'#3d6079');ring(cx,cy,64,58,'#2b3f5b');
 for(const [x,y,lon,lat,z] of earthPixels){
  const worldLon=((lon+centerLon+540)%360)-180;
  const grid=Math.abs(worldLon%30)<2.5||Math.abs(lat%30)<2.3;
  const land=earthMap[clamp(Math.floor((lat+90)/2),0,89)][clamp(Math.floor((worldLon+180)/2),0,179)];
  const color=grid?(z>.5?'#65899c':'#3a6075'):land?(z>.68?'#83bdc8':z>.3?'#527f96':'#3a586f'):(z>.55?'#24435b':'#192e46');
  rect(cx+x,cy+y,2,2,color);
 }
 ring(cx,cy,54,54,'#8ab6d0');ring(cx,cy,68,17,'#6c78a3',-.28);ring(cx,cy,68,18,'#46667e',.36);
 // Regional uplink pulses travel along visible orbit paths.
 for(let i=0;i<networkRegions.length;i++){
  const r=networkRegions[i],d=(r.lon-centerLon)*Math.PI/180,lat=r.lat*Math.PI/180;
  if(Math.cos(d)>0){const px=Math.round(cx+53*Math.cos(lat)*Math.sin(d)),py=Math.round(cy-53*Math.sin(lat));
   rect(px-2,py-2,5,5,'#274158');rect(px-1,py-1,3,3,r.color);rect(px,py,1,1,'#f0f8ff');
   if(networkFocus===r.id||Math.floor(t*2+i)%5===0)ring(px,py,5,5,accent);
  }
  const a=t*.52+i*Math.PI/2,xx=Math.cos(a)*68,yy=Math.sin(a)*17;
  const px=Math.round(cx+xx*Math.cos(-.28)-yy*Math.sin(-.28)),py=Math.round(cy+xx*Math.sin(-.28)+yy*Math.cos(-.28));
  rect(px-1,py-1,3,3,r.color);rect(px,py,1,1,'#e7f3fa');
 }
 // Hologram scan and projected base (no outdoor view).
 const scan=Math.floor(t*11)%99;ctx.globalAlpha=.15;rect(148,23+scan,104,2,accent);ctx.globalAlpha=1;
 polygon([[173,126],[227,126],[240,135],[160,135]],'#243b54');rect(166,135,68,3,'#101b2b');rect(175,134,50,1,accent);
 ring(200,130,24,4,'#90a7c7');ring(200,130,16,3,accent);
 rect(145,17,110,10,'#111e31');rect(145,26,110,1,'#526f8d');pixelText('CITYNET / GLOBAL CORE',151,19,'#c5d8ea',7);
 rect(147,113,106,10,'#101b2d');pixelText(selected?selected.label+' / LINK':'GLOBAL / 04 SECTORS',151,115,accent,7);
}
function drawRoom(t,e){
 ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;
 const motion=reduced.matches?0:t;
 const cyan='#8cc7d8',pink='#b7a4d6',light='#c9d9e9';
 // Deep layered steel architecture: overhead fiber conduits, no windows.
 rect(0,0,W,H,'#152033');rect(0,0,W,14,'#101a2a');
 for(let i=0;i<9;i++){const x=i*50;polygon([[x,0],[x+7,0],[x+26,15],[x+21,15]],'#35455e')}
 rect(0,14,W,3,'#485b76');rect(0,17,W,1,'#8397b1');
 for(const y of [5,9]){rect(14,y,372,1,'#47627b');for(let j=0;j<7;j++){const px=14+(Math.floor(motion*28)+j*57)%370;rect(px,y,8,1,y===5?cyan:pink)}}
 // Receding side walls and lit structural columns.
 polygon([[0,18],[13,27],[13,125],[0,143]],'#26354c');polygon([[400,18],[387,27],[387,125],[400,143]],'#26354c');
 for(const x of [7,128,270,391]){rect(x,20,3,107,'#455b75');rect(x+1,23,1,99,'#7893b0')}
 for(const x of [39,96,300,357]){rect(x,18,3,8,'#526c86');rect(x+1,19,1,6,cyan)}
 for(const region of networkRegions)rack(region,motion);
 drawNetwork(motion);
 rect(0,126,W,6,'#344961');rect(0,127,W,1,'#6a8fa8');
 for(let i=12;i<390;i+=9)rect(i,130,5,1,'#132236');
 // Perspective floor: reflective metal, inset signal tracks and illuminated service aisle.
 rect(0,132,W,100,'#778da0');
 for(const y of [133,149,170,195,225]){rect(0,y,W,1,'#344b62');rect(0,y+1,W,1,'#a5b7c4')}
 for(let i=-4;i<=4;i++){line(200+i*36,132,200+i*87,231,'#526c83')}
 polygon([[0,133],[112,133],[24,232],[0,232]],'#344a61');polygon([[288,133],[400,133],[400,232],[376,232]],'#344a61');
 for(const [x1,x2] of [[110,24],[290,376]]){line(x1,132,x2,231,'#0d263b');line(x1+2,132,x2+2,231,cyan);for(let i=0;i<5;i++){const f=(i*.23+motion*.19)%1;rect(x1+(x2-x1)*f,132+99*f,3,3,'#d9f0f6')}}
 polygon([[147,150],[253,150],[285,214],[115,214]],'#526c82');polygon([[150,153],[250,153],[279,210],[121,210]],'#9bafbd');
 line(150,153,121,210,cyan);line(250,153,279,210,cyan);rect(150,153,100,1,'#d0e5ed');rect(126,209,148,1,'#d0e5ed');
 for(let i=0;i<7;i++)rect(153+i*14,207,8,1,i===Math.floor(motion*3)%7?light:'#6f91a8');
 ring(200,187,28,11,'#718c9f');ring(200,187,23,8,'#a6bdca');
 rect(0,225,W,7,'#1e3047');rect(0,225,W,1,'#8badc4');pixelText('CITYNET  /  #AGI',12,225,'#bacbd9',5);pixelText('BACKBONE  •  SIM',307,225,'#bacbd9',5);
 // Right command terminal: inspect the simulated archive.
 polygon([[280,134],[362,134],[374,142],[271,142]],'#8da7ba');rect(271,142,103,5,'#374d65');rect(274,143,97,1,cyan);
 rect(282,147,6,11,'#253a50');rect(356,147,6,11,'#253a50');
 frame(299,109,49,25,'#172e44','#63839e','#a5c8d7');pixelText('ARCHIVE',304,112,light,6);
 for(let i=0;i<5;i++)rect(304,122+i*2,9+(i*11)%14,1,i%2?cyan:'#6687a1');
 for(let i=0;i<5;i++){const h=2+(i*7+Math.floor(motion*2))%9;rect(328+i*3,130-h,2,h,pink)}
 // AGI's integrated rest capsule, feeder, charging dock and toy module.
 polygon([[17,174],[100,174],[108,182],[10,182]],'#26384f');
 frame(17,148,86,31,'#5b788f','#26394d','#94b1c5');rect(21,153,78,21,'#708da3');rect(24,156,72,15,'#b4cbd6');rect(22,172,76,2,cyan);
 polygon([[21,147],[26,137],[40,134],[89,134],[100,141],[103,148],[99,148],[95,142],[88,139],[41,139],[30,143],[27,148]],'#6689a4');
 ctx.globalAlpha=.38;polygon([[29,143],[41,139],[88,139],[96,145],[97,151],[27,151]],'#a4c7dc');ctx.globalAlpha=1;
 rect(42,139,44,1,'#c0d8e9');rect(19,178,83,2,'#324a62');rect(23,179,74,1,cyan);pixelText('REST / 01',43,182,'#bed2e4',5);
 rect(100,211,40,5,'#52677b');polygon([[105,200],[135,200],[139,206],[134,213],[106,213],[101,206]],'#38546d');rect(105,203,30,5,'#adc2ce');rect(108,203,24,3,'#d7e4e9');rect(108,210,23,1,cyan);
 if(s.food){const f=s.food.type,color=f==='tuna'?'#b88c94':f==='churu'?'#d7b49c':'#bd9e72';for(let i=0;i<7;i++){const n=i*7%19;rect(111+n,201-i%2*2,3,3,color);rect(111+n,201-i%2*2,1,1,'#efdcc1')}}
 polygon([[331,188],[372,188],[381,197],[381,212],[321,212],[321,197]],'#263f58');polygon([[333,191],[370,191],[377,198],[377,207],[325,207],[325,198]],'#7897ab');
 polygon([[340,194],[364,194],[372,201],[364,207],[340,207],[332,201]],s.mode==='charge'?'#a8dce3':'#536f89');rect(341,198,23,1,light);rect(341,204,23,1,cyan);rect(326,210,49,2,'#2c435a');rect(332,211,37,1,s.mode==='charge'?pink:cyan);pixelText('CHARGE',336,215,'#d5e2ed',6);
 frame(280,174,28,16,'#738fa6','#354d65','#b8ccd9');rect(283,177,22,10,'#334b63');rect(286,180,7,6,pink);rect(297,178,6,8,cyan);rect(282,187,24,1,cyan);
 if(s.mode==='sleep'){ctx.globalAlpha=.20;rect(0,0,W,H,'#131c35');ctx.globalAlpha=1;rect(23,179,74,1,'#9ac7d9')}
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
 // Canonical legless loaf silhouette. Movement is a smooth hover, not a walk cycle.
 const scalePx=3;
 let lift=moving&&!reduced.matches?3+Math.round(Math.sin(t*9)*2):0;
 if(!reduced.matches&&['dance','happy','call','pet','wake'].includes(s.mode))lift+=Math.max(0,Math.round(Math.sin((t-s.since)*11)*4));
 const cx=Math.round(s.x),cy=Math.round(s.y);
 ctx.globalAlpha=moving?.19:.25;rect(cx-27,cy+2,54,3,'#536e80');rect(cx-20,cy,40,6,'#536e80');ctx.globalAlpha=1;
 ctx.save();ctx.translate(cx,cy-lift);ctx.scale(s.dir===-1?-1:1,1);
 let scaleY=1,scaleX=1;
 if(!reduced.matches){
  if(s.mode==='sleep')scaleY=.81+(Math.sin(t*2)+1)*.025;
  if(s.mode==='stretch'){scaleX=1.15;scaleY=.78}
  if(s.mode==='pet'){scaleY=.91+(Math.sin(t*7)+1)*.035}
  if(s.mode==='roll')ctx.rotate(Math.sin((t-s.since)*4)*.23);
  if(s.mode==='dance')ctx.rotate(Math.sin(t*8)*.09);
  if(s.mode==='eat')scaleY=.94+(Math.sin(t*7)+1)*.025;
  if(s.mode==='groom'||s.mode==='clean')ctx.rotate(Math.sin(t*5)*.035);
 }
 ctx.scale(scaleX*scalePx,scaleY*scalePx);ctx.translate(-16,-16);
 const black='#171c19';
 // A restrained cool rim light keeps the canonical black silhouette readable.
 bodyRows.forEach((runs,y)=>runs.forEach(([x,w])=>{rect(x-.34,y-.34,w+.68,1.68,'#7891a3')}));
 const wag=!reduced.matches?Math.floor(t*(moving?8:s.mode==='pet'?10:3))%4:0;
 const tailY=moving?9+(wag%2):s.mode==='sleep'?11:10+(wag===1?-1:wag===3?1:0);
 rect(1,tailY,5,1,black);rect(0,tailY+1,8,2,black);rect(0,tailY+3,3,1,black);rect(5,tailY+2,4,1,black);
 bodyRows.forEach((runs,y)=>runs.forEach(([x,w])=>rect(x,y,w,1,black)));
 const blink=s.mode!=='sleep'&&!reduced.matches&&t%5.8>5.64;
 let face=s.mode==='sleep'?'sleep':s.mode==='eat'?'eat':s.thinking&&s.mode==='idle'?'think':s.stats.energy<33&&s.face==='neutral'?'tired':s.face;
 drawFace(face,t,blink);
 if(voiceJob&&s.mode!=='sleep'&&s.mode!=='eat'&&Math.floor(t*15)%3!==0){rect(19,13,1+(Math.floor(t*10)%2),1,'#b7d5d2')}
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
 const key=[networkFocus,s.mode==='sleep',s.mode==='charge',s.food?.type||''].join('|');
 if(cacheCtx){if(key!==cacheKey||t-cacheTime>=.22){const original=ctx;ctx=cacheCtx;drawRoom(t,env);ctx=original;cacheKey=key;cacheTime=t}ctx.imageSmoothingEnabled=false;ctx.drawImage(roomCache,0,0)}else drawRoom(t,env);
 drawCat(t);drawEffects(t);
 // Transparent accessible hit target follows the pixel sprite exactly enough for touch/keyboard.
 const boxW=86,boxH=62;
 sprite.style.left=(clamp(s.x-boxW/2,0,W-boxW)/W*100)+'%';
 sprite.style.top=(clamp(s.y-boxH,0,H-boxH)/H*100)+'%';
 sprite.style.width=(boxW/W*100)+'%';sprite.style.height=(boxH/H*100)+'%';
}
const faceLabels={neutral:'평온',happy:'기쁨',content:'편안',surprise:'놀람',unsure:'의문',think:'생각 중',tired:'피곤',eat:'식사 중',sleep:'수면',wink:'윙크',unimpressed:'시큰둥',concerned:'걱정'};
function displayMode(){return s.thinking?'think':voiceJob&&s.mode!=='sleep'?'talk':s.t<s.talkUntil&&s.mode==='idle'?'talk':s.mode}
function updateUI(force=false){
 const mode=displayMode();stage.dataset.petMode=mode;
 if(modeLabel&&lastMode!==mode){modeLabel.textContent=Core.labels[mode]||mode;lastMode=mode}
 if(caption&&(force||lastCaption!==s.caption)){caption.textContent=window.AGIPersona?.finish(s.caption)||s.caption;lastCaption=s.caption}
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
 raf=0;if(document.hidden||!roomActive)return;
 if(!lastTime)lastTime=now;
 model.tick(Math.min(.15,(now-lastTime)/1000));lastTime=now;
 if(now-lastPaint>=32){
  if((!document.body.classList.contains('reader-active')&&(roomVisible||expanded))||expanded)paint(s.t);lastPaint=now;
 }
 if(now-lastEnv>=5000){env=environment();lastEnv=now}if(now-lastUI>=240){updateUI();lastUI=now}
 consumeEvents();if(Date.now()-lastSaved>=12000)save();
 raf=requestAnimationFrame(loop);
}
function start(){if(!raf&&!document.hidden&&roomActive){lastTime=0;raf=requestAnimationFrame(loop)}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastTime=0}
function feedback(announce=true){consumeEvents();updateUI(true);paint(s.t);save();if(announce&&liveCaption)liveCaption.textContent=s.caption}
function setCareOpen(open){
 if(!tools)return;tools.hidden=!open;
 if(careToggle){careToggle.setAttribute('aria-expanded',String(open));careToggle.textContent=open?'돌봄 닫기 −':'돌봄 열기 +'}
 if(!open&&foodTray){foodTray.hidden=true;foodButton?.setAttribute('aria-expanded','false')}
}
function perform(action,arg,announce=true){
 unlock();
 if(action==='food-menu'){
  const open=foodTray.hidden;if(open)setCareOpen(true);foodTray.hidden=!open;foodButton?.setAttribute('aria-expanded',String(open));if(open)foodTray.querySelector('button')?.focus({preventScroll:true});sound('soft');return true;
 }
 if(action==='reset-pet'){if(window.confirm('현재 기기의 #AGI 돌봄 상태를 초기화할까요? 채팅 기록은 그대로 유지됩니다.'))resetPet();return true}
 if(action==='feed'){foodTray.hidden=true;foodButton?.setAttribute('aria-expanded','false')}
 if(action==='window'||action==='network'){ const region=networkRegions.find(r=>r.id===arg);networkFocus=region?.id||'global';model.action('window');s.caption=region?`${region.name} 서버의 가상 관제 채널을 조회합니다, 냥.`:'세계 통신망의 가상 관제 화면을 확인합니다, 냥.';sound('soft');feedback(announce);return true; }
 if(action==='status'){s.caption=s.mode==='sleep'?'저전력 수면 모드입니다, 냥.':'현재 정상 가동 중입니다, 냥.';if(liveCaption)liveCaption.textContent=s.caption;updateUI(true);return true}
 const result=model.action(action,arg);feedback(announce);return result;
}
function coords(e){
 const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;
 return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};
}
function catHit(p){return Math.abs(p.x-s.x)<45&&p.y>=s.y-63&&p.y<=s.y+9}
function hotspot(p){const x=p.x,y=p.y;if(x>=105&&x<=135&&y>=200&&y<=218)return 'food-menu';if(x>=328&&x<=376&&y>=191&&y<=216)return 'charge';if(x>=18&&x<=103&&y>=146&&y<=184)return 'sleep';if((x>=299&&x<=348&&y>=109&&y<=134)||(x>=280&&x<=374&&y>=134&&y<=158))return 'read';if(x>=280&&x<=308&&y>=174&&y<=190)return 'ball';if(x>=134&&x<=266&&y>=18&&y<=130)return 'window';if(y>=27&&y<=123){const region=networkRegions.find(r=>x>=r.x&&x<=r.x+52);if(region)return 'network:'+region.id;}return null}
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
 if(!cancel&&!p.cat){const action=p.travel<8&&!s.laser&&!s.ball?hotspot(p.start):null;if(action){const [name,arg]=action.split(':');perform(name,arg)}else feedback(false)}
}
stage.addEventListener('pointerup',e=>endPointer(e));stage.addEventListener('pointercancel',e=>endPointer(e,true));stage.addEventListener('lostpointercapture',e=>endPointer(e,true));
sprite.addEventListener('click',e=>{if(e.detail===0){e.preventDefault();perform('pet')}});
panel.addEventListener('click',e=>{
 const btn=e.target.closest('[data-pet-action]');if(!btn||!panel.contains(btn))return;
 const action=btn.dataset.petAction,arg=btn.dataset.food;perform(action,arg);
 if(action!=='food-menu'&&action!=='reset-pet'&&window.innerWidth<=820){setCareOpen(false);if(careToggle)careToggle.focus({preventScroll:true})}
});
careToggle?.addEventListener('click',()=>{setCareOpen(!!tools.hidden)});
soundButton?.addEventListener('click',()=>{
 s.sound=!s.sound;if(s.sound){unlock();syncVolume();setTimeout(()=>sound('happy'),90)}else{syncVolume();finishSpeech()}
 updateSound();save();
});
panel.addEventListener('pointerdown',()=>unlock(),{passive:true});
function setExpanded(on){
 expanded=!!on;panel.classList.toggle('agi-expanded',expanded);document.body.classList.toggle('agi-pet-expanded',expanded);
 if(expandButton){expandButton.setAttribute('aria-expanded',String(expanded));expandButton.textContent=expanded?'축소':'확대';expandButton.title=expanded?'일반 화면으로 돌아가기':'동반자 화면 확대'}
 if(!expanded&&document.activeElement===expandButton)expandButton.focus({preventScroll:true});
 requestAnimationFrame(()=>paint(s.t));
}
expandButton?.addEventListener('click',()=>setExpanded(!expanded));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){e.preventDefault();e.stopPropagation();setExpanded(false)}},true);
window.addEventListener('hashchange',()=>{finishSpeech();if(expanded)setExpanded(false)});
panel.addEventListener('click',e=>{if(expanded&&e.target.closest('a[href^="#"]'))setExpanded(false)});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){finishSpeech();hiddenAt=Date.now();save();stop()}
 else{
  if(hiddenAt){const n=Core.normalizeSave(model.save(hiddenAt),Date.now());Object.assign(s.stats,n.stats);hiddenAt=0}
  env=environment();paint(s.t);updateUI(true);start();
 }
});
window.addEventListener('pagehide',()=>{finishSpeech();save()});
window.addEventListener('pageshow',()=>{env=environment();paint(s.t);updateUI(true);start()});
const cnorm=q=>String(q||'').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
function chatCommand(q){
 const c=cnorm(q).replace(/^(?:야옹봇아|야옹봇|agi야|agi님|agi|아기야|관리자님)(?=.)/,'');
 if(/(?:포만감|에너지|친밀도|청결도|기분수치|상태수치|배터리잔량|펫상태|펫스탯)(?:알려줘|어때|몇이야|확인|보고|보여줘)?$/.test(c)&&!/(기관|설정|세계관)/.test(c))return {text:s.mode==='sleep'?'삐빅. 저전력 수면 모드입니다, 냥.':'삐빅. 현재 정상 가동 중입니다. 돌봄 수치는 별도로 표시하지 않습니다, 냥.',docs:[],casual:true,agiMood:'neutral',agiIntent:'pet-status'};
 let action=null,arg=null,reply=null;
 if(/^(?:밥줘|밥줄게|밥먹어|밥먹자|사료줘|사료줄게|사료먹어|먹이줘|먹이줄게|간식줄게|간식먹어|간식줘)$/.test(c)){action='feed';arg='kibble'}
 else if(/^(?:츄르|츄루|참치)(?:줘|줄게|줄까|먹어|먹을래|받아|먹자|준다|먹인다)$/.test(c)){action='feed';arg=/참치/.test(c)?'tuna':'churu'}
 else if(/^(?:자|잘자|자라|자렴|재워줄게|재울게|잠자|자도돼|쉬어|수면모드|수면모드켜|재워|재우기)$/.test(c)){action='sleep';reply='냐아. 수면 캡슐로 이동하겠습니다. 시민님도 편히 쉬시기를 바랍니다, 냥.'}
 else if(/^(?:일어나|일어나라|일어나봐|깨워|깨우기|기상|기상해|일어나줘)$/.test(c)){action='wake';reply='으냐아. 일어났습니다! 불러 주셔서 반갑습니다, 냥.'}
 else if(/^(?:이리와|이리오렴|여기로와|가까이와|이리와봐|따라와|와봐|호출|부르기)$/.test(c)){action='call';reply='예! 시민님께 쪼르르 이동하겠습니다, 냥.'}
 else if(/^(?:공놀이|공놀이하자|공놀이해|공던져줄게|공던진다)$/.test(c)){action='ball';reply='헤헤. 공놀이를 시작하겠습니다! 공을 함께 쫓아 봅시다, 냥.'}
 else if(/^(?:빛놀이|빛놀이하자|레이저놀이|광점놀이|빛따라가)$/.test(c)){action='laser';reply='냐아! 작은 빛이 나타났습니다. 화면을 움직여 함께 놀아 주십시오, 냥.'}
 else if(/^(?:충전해|충전해줄게|충전하자|충전|배터리충전|충전하기)$/.test(c)){action='charge';reply='충전을 챙겨 주셔서 감사합니다. 충전대로 이동하겠습니다, 냥.'}
 else if(/^(?:청소해|청소하자|정리해|청소|방청소|청소하기)$/.test(c)){action='clean';reply='헤헤. 깨끗한 관리실을 함께 만들어 봅시다, 냥.'}
 else if(/^(?:춤춰|춤춰봐|춤추자|춤춰줘|재롱|재롱떨어|재롱떨어봐|애교부려|애교해)$/.test(c)){action='dance';reply='냐하하! 작은 재롱을 보여 드리겠습니다, 냥.'}
 else if(/^(?:쓰담+|쓰다듬기|쓰다듬어줄게|쓰다듬는다|토닥+|복복+|머리쓰다듬어|귀쓰다듬어|쓰다듬어도돼)$/.test(c)){action='pet';reply='골골··· 부드러운 손길에 감사합니다. 귀가 쫑긋해졌습니다, 냥.'}
 else if(/^(?:세계망관제|서버실|서버관제|서버상태|세계통신망|세계망보기)$/.test(c)){action='window'}
 else if(/^(?:미국|유럽|중국|일본)(?:권역|서버|서버상태|서버관제)$/.test(c)){action='network';arg=c.startsWith('미국')?'us':c.startsWith('유럽')?'eu':c.startsWith('중국')?'cn':'jp'}
 else if(/^(?:기지개켜|기지개|스트레칭해|기지개펴)$/.test(c)){action='stretch';reply='으냐아. 기지개를 켜고 잠시 몸을 풀겠습니다, 냥.'}
 else if(/^(?:뒹굴어|뒹굴기|뒹굴뒹굴|굴러봐)$/.test(c)){action='roll';reply='헤헤. 기분이 좋아서 잠시 뒹굴겠습니다, 냥.'}
 if(!action)return null;
 // Do not toggle a second sleep instruction into waking.
 if(action==='sleep'&&(s.mode==='sleep'||s.target?.after==='sleep'))return {text:'이미 수면 모드에 있습니다, 냥. 깨우시려면 일어나라고 말씀하십시오.',docs:[],casual:true,agiMood:'gentle',agiIntent:'pet-command'};
 perform(action,arg,false);
 if(action==='feed')reply=s.food?'간식을 주셨습니까! 감사합니다. 그릇으로 쪼르르 이동하겠습니다, 냥.':s.caption;
 return {text:reply||s.caption,docs:[],casual:true,agiMood:action==='sleep'?'gentle':'playful',agiIntent:'pet-command'};
}
window.AGIPet={
 active:true,perform,chatCommand,
 setRoomActive(on){roomActive=!!on;if(roomActive){updateUI(true);paint(s.t);start()}else{finishSpeech();save();stop()}},
 playCompanionCue(name){unlock();setTimeout(()=>sound(name,true),40)},
 thinking(on,preserve=false){if(on){if(preserve){s.thinking=true}else model.chatStart()}else{s.thinking=false}updateUI()},
 reply(text,mood,intent,render){model.chatEnd(mood,intent);speak(text,mood,render);feedback(false)},
 unlock,finishSpeech,
 resetChat(){finishSpeech();s.thinking=false;s.talkUntil=0;updateUI()},
 inspect:()=>({mode:s.mode,stats:{...s.stats},sound:s.sound,volume,position:{x:s.x,y:s.y},interactions:s.interactions})
};
if(typeof window.IntersectionObserver==='function'){const io=new window.IntersectionObserver(entries=>{roomVisible=entries.some(x=>x.isIntersecting);if(roomVisible)paint(s.t)},{rootMargin:'100px'});io.observe(stage)}
panel.classList.add('agi-pet-ready');canvas.hidden=false;setCareOpen(false);if(careToggle)careToggle.hidden=false;petFooter.hidden=false;
soundButton.hidden=false;expandButton.hidden=false;
mountAudioControls();env=environment();updateSound();updateUI(true);paint(s.t);start();
})();

