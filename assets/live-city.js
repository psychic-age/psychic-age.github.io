(() => {
'use strict';
const frame=document.getElementById('live-city');
if(!frame)return;
const svg=frame.querySelector('svg.skyline'),info=document.getElementById('city-weather-info'),summary=document.getElementById('city-weather-summary'),status=document.getElementById('city-weather-source');
if(!svg||!info||!summary||!status)return;
const NS='http://www.w3.org/2000/svg';
function S(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function rect(x,y,w,h,fill,attrs={}){return S('rect',{x,y,width:w,height:h,fill,...attrs})}
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function koreanClock(date=new Date()){const p=Object.fromEntries(fmt.formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,month:+p.month,minute:+p.hour*60+(+p.minute),time:p.hour+':'+p.minute}}
function seasonFor(m){return m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'}
const seasonNames={spring:'봄',summer:'여름',autumn:'가을',winter:'겨울'};
const phaseNames={dawn:'새벽',day:'낮',dusk:'노을',night:'밤'};
const weatherNames={clear:'맑음',partly:'구름 조금',cloud:'흐림',fog:'안개',rain:'비',snow:'눈',storm:'뇌우',unavailable:'기상 정보 미수신'};
const sunriseDefault={spring:385,summer:330,autumn:405,winter:460};
const sunsetDefault={spring:1125,summer:1180,autumn:1075,winter:1020};
function parseMinute(v){const m=String(v||'').match(/T(\d{2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):null}
function sunTimes(clock,data){const season=seasonFor(clock.month);const i=data?.daily?.time?.indexOf(clock.date)??-1;return {rise:i>=0?(parseMinute(data.daily.sunrise?.[i])??sunriseDefault[season]):sunriseDefault[season],set:i>=0?(parseMinute(data.daily.sunset?.[i])??sunsetDefault[season]):sunsetDefault[season]}}
function phaseFor(minute,rise,set){if(minute>=rise-35&&minute<rise+40)return 'dawn';if(minute>=set-45&&minute<set+35)return 'dusk';return minute>=rise+40&&minute<set-45?'day':'night'}
function weatherFor(code){if(code===0)return 'clear';if(code===1||code===2)return 'partly';if(code===3)return 'cloud';if(code===45||code===48)return 'fog';if([71,73,75,77,85,86].includes(code))return 'snow';if(code>=95&&code<=99)return 'storm';if((code>=51&&code<=67)||(code>=80&&code<=82))return 'rain';return 'unavailable'}
const P={
spring:{day:['#b1cbd5','#e6dedb','#b6c8c8','#f6e9d2','#e9e3e2'],dawn:['#8eaab9','#e6c4ca','#e9d4c4','#fce5ce','#ead2d4'],dusk:['#798da9','#dca7ad','#e8c5ab','#f4c59c','#deb9be'],night:['#222f48','#3b4c65','#53677b','#e1e9dd','#6c7e90']},
summer:{day:['#8fbed5','#c6dbe0','#cbd8cf','#f8ecc7','#ecf2e6'],dawn:['#769db6','#e2c4b8','#e9d3b6','#fff1ca','#dce2dc'],dusk:['#747da6','#ce91a0','#efb87e','#ffd599','#e7b0a7'],night:['#172c46','#304762','#4b6878','#dce8e5','#586e84']},
autumn:{day:['#91b2ca','#ded5bd','#c3c6b9','#f4deb0','#e9e1cd'],dawn:['#819aaf','#d9b2a4','#e8c0a0','#f8deb8','#e7c8b5'],dusk:['#777e98','#cf8a77','#e4ae7e','#ffcf95','#dcb1a1'],night:['#252d44','#414458','#616576','#e5dfcf','#697483']},
winter:{day:['#a2b9cd','#d7dfe6','#bbcbd4','#f3f0de','#edf1f2'],dawn:['#889ab4','#d7c6ce','#d9dce3','#f9e5db','#dadce8'],dusk:['#78869f','#bc9fae','#d8b6b4','#f1c7bb','#c7c0ce'],night:['#243149','#3b4a65','#53677e','#e7edf4','#6e7f95']}
};
function rgb(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function mix(a,b,n){n=Math.max(0,Math.min(1,n));const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*n).toString(16).padStart(2,'0')).join('')}
function randomSeed(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
const nodes=[...svg.children].filter(n=>n.tagName.toLowerCase()!=='defs');
const sky=nodes[0],sun=nodes.find(n=>n.getAttribute('rx')==='27'),waterIndex=nodes.findIndex(n=>n.getAttribute('y')==='127'&&n.getAttribute('width')==='640'),water=nodes[waterIndex],dither=nodes.find(n=>n.getAttribute('fill')==='url(#dither)');
if(!sky||!sun||waterIndex<0||!dither)return;
const cloudNodes=nodes.slice(nodes.indexOf(sun)+1,waterIndex);
const cloudGroup=S('g',{'class':'city-cloud-layer'});svg.insertBefore(cloudGroup,cloudNodes[0]||water);cloudNodes.forEach(n=>cloudGroup.append(n));
const buildingNodes=nodes.slice(waterIndex+1).filter(n=>n!==dither);
const birds=buildingNodes.find(n=>n.getAttribute('stroke')==='#394b56');
const paint=buildingNodes.filter(n=>/^#[0-9a-f]{6}$/i.test(n.getAttribute('fill')||'')).map(n=>({n,base:n.getAttribute('fill'),w:+n.getAttribute('width'),h:+n.getAttribute('height'),x:+n.getAttribute('x'),y:+n.getAttribute('y')}));
const buildingShapes=paint.filter(o=>o.n.tagName.toLowerCase()==='rect'&&o.w>=6&&o.w<=34&&o.h>=10&&o.y>=110&&o.y<250);
const windowShapes=paint.filter(o=>o.n.tagName.toLowerCase()==='rect'&&o.w<=3&&o.h<=3&&o.w>0&&o.h>0&&o.y>125);
const stars=S('g',{'class':'city-stars','aria-hidden':'true'});svg.insertBefore(stars,sun);
const rnd=randomSeed(2086);
for(let i=0;i<49;i++){const x=Math.floor(rnd()*630)+5,y=Math.floor(rnd()*108)+3;stars.append(rect(x,y,i%7===0?2:1,i%7===0?2:1,i%4===0?'#d7d8ba':'#d9e5e8',{'class':i%5===0?'city-star-twinkle':''}))}
const moonShade=S('circle',{cx:508,cy:43,r:19,fill:'#243149',opacity:0});svg.insertBefore(moonShade,cloudGroup);
const cloudExtra=S('g',{'class':'city-cloud-extra'});svg.insertBefore(cloudExtra,water);
[[22,20,90],[170,48,130],[338,13,150],[490,75,130]].forEach(([x,y,w],i)=>{cloudExtra.append(rect(x,y,w,7,'#a8b2b5'),rect(x+12,y-6,w-28,6,'#a8b2b5'),rect(x+26,y-11,w-56,5,'#a8b2b5'))});
const seasonal=S('g',{'class':'city-seasonal','aria-hidden':'true'});svg.insertBefore(seasonal,dither);
const ground=S('g',{'class':'city-ground'});seasonal.append(ground);
const roofSnow=S('g',{'class':'city-roof-snow'});seasonal.append(roofSnow);
buildingShapes.slice(0,90).forEach(o=>roofSnow.append(rect(o.x,o.y,o.w,Math.min(2,o.h),'#e2e9e9')));
const foliage=S('g',{'class':'city-foliage'});seasonal.append(foliage);
const leafNodes=[];
for(let i=0;i<9;i++){const x=[16,44,81,120,172,226,278,337,390][i];const y=258+(i%3)*3;foliage.append(rect(x+3,y-8,2,11,'#6a655d'));const leaves=[rect(x+1,y-15,6,3,'#829d84'),rect(x-1,y-12,10,5,'#829d84'),rect(x+1,y-7,6,3,'#829d84')];leaves.forEach(n=>{foliage.append(n);leafNodes.push(n)})}
const lamps=S('g',{'class':'city-night-lights'});svg.insertBefore(lamps,dither);
for(let i=0;i<14;i++){const x=8+i*29,y=248+(i%3)*5;lamps.append(rect(x,y-7,1,9,'#59666e'),rect(x-1,y-8,4,2,'#e9d6a2',{'class':i%4===0?'city-lamp-twinkle':''}))}
const towerLight=rect(471,0,3,3,'#e4c2aa',{'class':'city-tower-beacon'});svg.insertBefore(towerLight,dither);
const mist=S('g',{'class':'city-mist'});svg.append(mist);
for(let i=0;i<5;i++){mist.append(rect(-40,70+i*38,740,16,'#dbe2e3',{opacity:0.22+(i%2)*0.07}),rect(20,83+i*38,640,10,'#dbe2e3',{opacity:.16}))}
const weatherLayer=S('g',{'class':'city-weather-layer','aria-hidden':'true'});svg.append(weatherLayer);
const rain=S('g',{'class':'city-rain'}),snow=S('g',{'class':'city-snow'});weatherLayer.append(rain,snow);
const pr=randomSeed(1806);
for(let i=0;i<80;i++){const x=Math.floor(pr()*670)-15,y=Math.floor(pr()*300)-15;const n=S('path',{d:'M'+x+' '+y+'l-4 13',stroke:'#e3eff3','stroke-width':1,opacity:.37+pr()*.4});n.style.animationDelay=-(pr()*1.3)+'s';n.style.animationDuration=(.7+pr()*.7)+'s';rain.append(n)}
for(let i=0;i<58;i++){const x=Math.floor(pr()*660)-10,y=Math.floor(pr()*280)-10;const n=rect(x,y,2+(i%3===0?1:0),2+(i%3===0?1:0),'#fff',{opacity:.5+pr()*.5});n.style.animationDelay=-(pr()*7)+'s';n.style.animationDuration=(3+pr()*5)+'s';snow.append(n)}

const gradient=[...svg.querySelectorAll('#sky stop')];
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let liveData=null,lastFetch=0,fetching=false,lastSignature='',infoTimer=null,drag=null;
const endpoint='https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.9780&current=weather_code,cloud_cover,temperature_2m&daily=sunrise,sunset&timezone=Asia%2FSeoul&forecast_days=2';
function apply(){
 const clock=koreanClock(),season=seasonFor(clock.month),times=sunTimes(clock,liveData),phase=phaseFor(clock.minute,times.rise,times.set);
 const current=liveData?.current;const live=!!current&&Date.now()-lastFetch<90*60*1000;const weather=live?weatherFor(Number(current.weather_code)):'unavailable';
 const cloudy=['cloud','fog','rain','snow','storm'].includes(weather);const night=phase==='night';const dim=cloudy?(weather==='storm'?.52:weather==='fog'?.48:.35):weather==='partly'?.12:0;
 const palette=P[season][phase];
 const signature=[season,phase,weather,live?current.cloud_cover:''].join('|');
 frame.dataset.season=season;frame.dataset.phase=phase;frame.dataset.weather=weather;
 const cityWeather=live?weatherNames[weather]:'기상 정보 미수신';
 const temperature=live&&Number.isFinite(current.temperature_2m)?' · '+Math.round(current.temperature_2m)+'°C':'';
 summary.textContent=clock.time+' · '+seasonNames[season]+' · '+phaseNames[phase]+' · '+cityWeather+temperature;
 status.textContent=live?'기상 데이터: Open-Meteo':'기상 연결 불가 · 시간·계절 연출';
 frame.setAttribute('aria-label','크로스 시티 풍경. '+summary.textContent+'. 클릭하면 반응하고 좌우로 드래그할 수 있습니다.');
 if(signature!==lastSignature){

  lastSignature=signature;
  gradient.forEach((g,i)=>g.setAttribute('stop-color',mix(palette[i],night?'#687783':'#9ba7ad',dim)));
  sun.setAttribute('fill',palette[3]);sun.setAttribute('opacity',String(cloudy?.22:1));sun.setAttribute('x',night?489:phase==='dawn'?115:phase==='dusk'?480:474);sun.setAttribute('y',phase==='dawn'||phase==='dusk'?73:25);
  moonShade.setAttribute('opacity',night&&!cloudy?1:0);moonShade.setAttribute('fill',palette[0]);moonShade.setAttribute('cx',529);moonShade.setAttribute('cy',43);
  stars.style.opacity=night?(cloudy?.12:1):0;
  cloudNodes.forEach(n=>n.setAttribute('fill',mix(palette[4],night?'#66768b':'#a1aaad',dim)));
  cloudGroup.style.opacity=night?.45:cloudy?.85:1;
  cloudExtra.style.opacity=weather==='partly'?.22:cloudy?.66:0;
  water.setAttribute('fill',mix(night?'#425565':season==='summer'?'#759ca8':season==='autumn'?'#8f9e9e':'#879aa8','#9ca8ac',dim*.4));
  const shade=night?.56:phase==='dusk'?.22:phase==='dawn'?.12:0;
  paint.forEach(o=>{let v=o.base;if(season==='winter')v=mix(v,'#a7b9c5',.12);else if(season==='autumn')v=mix(v,'#b69e84',.10);else if(season==='spring')v=mix(v,'#b1c4b1',.08);else v=mix(v,'#77a5aa',.06);v=mix(v,'#26364b',shade);if(cloudy)v=mix(v,'#87939b',dim*.30);o.n.setAttribute('fill',v)});
  windowShapes.forEach((o,i)=>{if(night){o.n.setAttribute('fill',i%4===0?'#e9d3a1':i%5===0?'#bcd6df':'#435569');if(i%37===0)o.n.classList.add('city-window-twinkle')}else o.n.classList.remove('city-window-twinkle')});
  roofSnow.style.opacity=season==='winter'?(weather==='snow'?1:.65):0;
  leafNodes.forEach((n,i)=>n.setAttribute('fill',season==='spring'?(i%3===0?'#d2a5b4':'#8caa90'):season==='summer'?'#638879':season==='autumn'?(i%2?'#b68a5b':'#b08c74'):'#a3acb0'));
  foliage.style.opacity=night?.55:season==='winter'?.5:.9;
  lamps.style.opacity=night?1:phase==='dusk'?.65:.08;towerLight.style.opacity=night||phase==='dusk'?1:.2;
  mist.style.opacity=weather==='fog'?.95:weather==='rain'||weather==='storm'?.26:weather==='cloud'?.13:0;
  rain.style.display=weather==='rain'||weather==='storm'?'':'none';snow.style.display=weather==='snow'?'':'none';
  if(birds){birds.style.opacity=night||cloudy?.14:.85;birds.setAttribute('stroke',night?'#9aaab5':'#394b56');birds.classList.add('city-birds')}
  styleScene(season,phase,weather);render(0);
 }
}
async function refreshWeather(){
 if(fetching)return;fetching=true;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
 try{const r=await fetch(endpoint,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('weather');const d=await r.json();if(!d.current||!Number.isFinite(d.current.weather_code))throw Error('weather');liveData=d;lastFetch=Date.now()}
 catch{if(!liveData||Date.now()-lastFetch>90*60*1000)liveData=null}
 finally{clearTimeout(timeout);fetching=false;apply()}
}
// Keep moving layers in the original 640 × 270 coordinate space.
function layer(parent,before=null){
 const g=S('g',{'aria-hidden':'true'});
 parent.insertBefore(g,before);
 return g;
}
function place(g,x,y){
 g.setAttribute('transform','translate('+Math.round(x)+' '+Math.round(y)+')');
}
const river=layer(svg,nodes[waterIndex+1]), ferry=layer(river);
ferry.append(rect(0,0,29,2,'#394b5b'),rect(3,2,23,1,'#394b5b'),rect(5,-4,18,4,'#d4dcdb'),
 rect(9,-6,6,2,'#596b77'),rect(12,-9,1,3,'#425465'),rect(-16,3,35,1,'#dae7ec'));
for(let i=0;i<4;i++)ferry.append(rect(7+4*i,-3,2,2,'#ffde99'));
const glints=Array.from({length:28},(_,i)=>{
 const n=rect(Math.floor(rnd()*640),129+i%5*4,3+i%10,1,'#e3f4f9');
 river.append(n);return n;
});

const viaduct=layer(svg,seasonal),rail=layer(viaduct),train=layer(viaduct);
for(let x=20;x<640;x+=80){
 rail.append(rect(x,232,6,38,'#334451'),rect(x+1,234,2,36,'#607382'),rect(x-4,232,14,5,'#364655'));
}
rail.append(rect(0,228,640,6,'#30404f'),rect(0,229,640,2,'#85959e'));
for(let x=0;x<640;x+=16)rail.append(rect(x,232,9,1,'#526371'));
const panes=[];
for(let i=0;i<4;i++){
 const x=i*54;
 train.append(rect(x,1,52,12,'#253747'),rect(x+2,0,48,1,'#344755'),
  rect(x+1,2,50,9,'#b9c9cd'),rect(x+1,9,50,2,'#ac5744'),rect(x+7,-1,13,1,'#61727a'));
 for(let j=0;j<8;j++){
  const a=x+3+j*6;
  const pane=rect(a,4,4,3,'#ffdc99');
  train.append(rect(a-1,3,6,5,'#304353'),pane);
  panes.push(pane);
  if(j===2||j===6)train.append(rect(a,8,4,4,'#657981'));
 }
}
train.append(rect(212,5,3,6,'#263848'),rect(213,7,3,2,'#fff7cf'),rect(0,7,2,2,'#f59179'));
const beam=S('path',{d:'M216 7h14v-1h13v-1h14v6h-14v-1h-13V9h-14Z',fill:'#fff5c2'});
train.append(beam);

// A CityNet courier with a two-frame rotor and a suspended parcel.
const drone=layer(svg,mist),rotors=layer(drone);
drone.append(rect(-13,-3,27,2,'#2c3947'),rect(-8,-7,17,12,'#202935'),
 rect(-8,-10,4,3,'#202935'),rect(5,-10,4,3,'#202935'),
 rect(-4,-3,2,3,'#f5eac3'),rect(3,-3,2,3,'#f5eac3'),rect(0,1,1,1,'#ffb790'),
 rect(-4,5,9,2,'#394558'),rect(-6,7,13,8,'#343748'),rect(-5,8,11,6,'#db9e62'),
 rect(-1,8,3,6,'#f9d9a0'));
for(const x of [-13,13]){
 drone.append(rect(x-1,-6,3,4,'#465562'));
 rotors.append(rect(x-6,-7,13,1,'#233347'));
}
const motes=layer(svg),sparks=layer(svg);
const colors={spring:['#ffe6ed','#e8a0b6'],summer:['#fff8bd','#d2ec9a'],
 autumn:['#ffc16f','#b85535'],winter:['#faffff','#b8d8ed']};
const drift=Array.from({length:32},()=> {
 const n=S('path');motes.append(n);
 return {n,x:rnd()*640,y:rnd()*270,s:8+rnd()*15};
});
const streak=S('path',{d:'M0 0h4v2H0z M4 -1h5v1H4z M9 -3h5v1H9z M14 -5h5v1h-5z M19 -7h4v1h-4z',fill:'#fff6d6'});
svg.insertBefore(streak,cloudGroup);
let time=0,front=390,paused=false,wind=0,offset=0,dx=176,dy=73,target=null;
let visible=true,raf=0,last=0;
const lit=new Map();
function styleScene(season,phase,weather){
 const dark=phase==='night'||phase==='dusk',wet=['rain','storm'].includes(weather);
 panes.forEach((n,i)=>n.setAttribute('fill',dark||wet?(i%5?'#ffe4a5':'#92afbb'):'#627f90'));
 beam.setAttribute('opacity',dark||wet?.54:0);
 rail.setAttribute('opacity',phase==='night'?1:.86);
 drift.forEach(({n},i)=>{
  n.setAttribute('fill',wet?'#d6f2ff':weather==='snow'?'#fff':colors[season][i%2]);
  n.setAttribute('d',wet?'M0 0h3v1H0z':season==='summer'||weather==='snow'?'M0 0h2v2H0z':'M0 1h2V0h2v2H2v1H0z');
 });
 for(const n of lit.keys()){lit.set(n,n.getAttribute('fill'));n.setAttribute('fill','#ffdf93')}
}
function render(dt){
 const {season,phase,weather}=frame.dataset;
 const night=phase==='night',wet=weather==='rain'||weather==='storm';
 time+=dt;
 wind*=Math.exp(-dt*1.8);offset+=wind*dt;
 if(!paused)front=(front+dt*(night?35:wet?43:61))%858;
 place(train,front-216,215);
 place(ferry,640-(time*12+260)%690,141);
 glints.forEach((n,i)=>n.setAttribute('opacity',(.28+.22*Math.sin(time*2+i*13)).toFixed(2)));
 if(target&&time>target.until)target=null;
 const tx=target?target.x:312+184*Math.sin(time*.26-.83);
 const ty=target?target.y:73+23*Math.sin(time*.47);
 dx+=(tx-dx)*Math.min(1,dt*(target?4:1.6));
 dy+=(ty-dy)*Math.min(1,dt*4);
 place(drone,dx,dy+2*Math.sin(time*4));
 rotors.setAttribute('transform','scale('+(Math.floor(time*14)%2?1:.86)+' 1)');
 const meteor=time%21;
 streak.style.display=night&&!wet&&!['fog','snow','cloud'].includes(weather)&&meteor<1.7?'':'none';
 place(streak,405-meteor*125,23+meteor*44);
 drift.forEach(({n,x,y,s},i)=>{
  const t=time*s+i;
  if(wet){
   place(n,x,228+i%3*2-Math.sin(t%3.14)*3);
   n.setAttribute('opacity',t%3.14<1.7?.82:0);
  }else{
   const firefly=season==='summer'&&weather!=='snow';
   const py=firefly?178+y*.27+8*Math.sin(time+i):(y+t)%270;
   place(n,((x+time*9+offset+13*Math.sin(t*.09))%640+640)%640,py);
   n.setAttribute('opacity',((firefly&&!night?.4:1)*(.64+.34*Math.sin(time*2+i))).toFixed(2));
  }
 });
}
function tick(now){
 raf=0;
 if(now-last>=49){
  render(Math.min(.1,(now-last)/1000));last=now;
 }
 schedule();
}
function schedule(){
 if(!raf&&visible&&!document.hidden&&!reduce.matches)raf=requestAnimationFrame(tick);
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;schedule();
}).observe(frame);
document.addEventListener('visibilitychange',schedule);
reduce.addEventListener?.('change',schedule);
function burst(x,y){
 sparks.replaceChildren();
 if(reduce.matches)return;
 const {season,weather}=frame.dataset;
 const palette=['rain','storm','snow'].includes(weather)?['#daf5ff','#ffffff']:colors[season];
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,r=18+i%4*9;
  const n=rect(x,y,4,3,palette[i%2],{'pointer-events':'none'});
  sparks.append(n);
  const anim=n.animate([{transform:'translate(0,0)'},{transform:'translate('+Math.round(Math.cos(a)*r)+'px,'+Math.round(Math.sin(a)*r+10)+'px)',opacity:0}],{duration:660,easing:'ease-out'});
  anim.onfinish=()=>n.remove();
 }
}
const label=frame.querySelector('.label');
const toggle=document.createElement('button');
toggle.className='label';toggle.type='button';
toggle.style.cssText='pointer-events:auto;cursor:pointer;font-family:inherit;min-height:26px';
toggle.textContent=label.textContent+'  +';
toggle.title='서울 날씨 · 조작법';
toggle.setAttribute('aria-controls',info.id);
toggle.setAttribute('aria-label','서울 날씨와 조작법');
label.replaceWith(toggle);
const hint=document.createElement('small');
hint.textContent='하늘 · 드론 호출  /  건물 · 점등  /  열차 · 정차·출발';
info.append(hint);
function setInfo(open){
 clearTimeout(infoTimer);
 info.hidden=!open;
 toggle.textContent=label.textContent+(open?'  −':'  +');
 toggle.setAttribute('aria-expanded',String(open));
 if(open)infoTimer=setTimeout(()=>{if(!info.matches(':focus-within'))setInfo(false)},8000);
}
setInfo(false);
toggle.addEventListener('click',()=>setInfo(info.hidden));
frame.addEventListener('keydown',e=>{if(e.key==='Escape')setInfo(false)});
function interact(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 const x=Math.round(p.x),y=Math.round(p.y);
 setInfo(false);
 if(y>=195&&y<=245&&x>=front-230&&x<=front+14){
  paused=!paused;
  if(!paused&&reduce.matches){front=front>430?320:front+80;render(0)}
  beam.style.display=paused?'none':'';
  train.setAttribute('opacity',paused?.82:1);
 }else if(y<150){
  target={x:Math.max(23,Math.min(617,x)),y:Math.max(24,Math.min(135,y)),until:time+4};
  if(reduce.matches){dx=target.x;dy=target.y;render(0)}
 }else{
  const nearest=windowShapes.reduce((a,b)=>
   (a.x-x)**2+(a.y-y)**2<(b.x-x)**2+(b.y-y)**2?a:b);
  const nearby=windowShapes.filter(o=>Math.abs(o.x-nearest.x)<24&&Math.abs(o.y-nearest.y)<28);
  const on=!nearby.some(o=>lit.has(o.n));
  for(const {n} of nearby){
   if(on){lit.set(n,n.getAttribute('fill'));n.setAttribute('fill','#ffdf93')}
   else if(lit.has(n)){n.setAttribute('fill',lit.get(n));lit.delete(n)}
  }
 }
 burst(x,y);
}


frame.addEventListener('pointerdown',e=>{if(e.isPrimary===false||info.contains(e.target)||e.target.closest('a,button')||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,px:e.clientX};frame.setPointerCapture(e.pointerId);frame.classList.remove('city-return')});
frame.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)){drag.moved=true;frame.setPointerCapture(e.pointerId);frame.classList.add('city-dragging')}if(drag.moved&&!reduce.matches){wind=Math.max(-340,Math.min(340,(e.clientX-drag.px)*14));drag.px=e.clientX;frame.style.setProperty('--city-dx',Math.max(-frame.clientWidth*.025,Math.min(frame.clientWidth*.025,dx*.09))+'px');frame.style.setProperty('--city-dy',Math.max(-frame.clientHeight*.025,Math.min(frame.clientHeight*.025,dy*.06))+'px')}});
function release(e,cancel=false){if(!drag||e.pointerId!==drag.id)return;const dragStart=drag.y,was=drag.moved;drag=null;frame.classList.remove('city-dragging');frame.classList.add('city-return');frame.style.setProperty('--city-dx','0px');frame.style.setProperty('--city-dy','0px');if(was&&frame.hasPointerCapture(e.pointerId))frame.releasePointerCapture(e.pointerId);if(!cancel&&!was&&Math.abs(e.clientY-dragStart)<10)interact(e)}
frame.addEventListener('pointerup',e=>release(e));frame.addEventListener('pointercancel',e=>release(e,true));frame.addEventListener('lostpointercapture',e=>release(e,true));
frame.addEventListener('keydown',e=>{if(e.target!==frame)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();setInfo(info.hidden)}});

apply();schedule();refreshWeather();
setInterval(apply,60000);setInterval(refreshWeather,15*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){apply();if(Date.now()-lastFetch>15*60*1000)refreshWeather()}});
})();