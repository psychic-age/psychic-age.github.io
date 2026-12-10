/* CITYNET / #AGI virtual companion. Pure simulation, independent of DOM or audio. */
(function(){
'use strict';
const W=400,H=232;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const initial={food:78,energy:82,mood:76,clean:86,bond:12};
const labels={idle:'대기 중',walk:'산책 중',run:'달려가는 중',curious:'관찰 중',pet:'쓰다듬기',happy:'기분 좋음',eat:'간식 섭취',sleep:'수면 모드',wake:'기상 중',charge:'충전 중',clean:'정리 중',chase:'공놀이',laser:'빛 놀이',read:'기록 열람',window:'창밖 관찰',stretch:'기지개',groom:'몸단장',roll:'뒹굴기',yawn:'하품',dance:'재롱',call:'호출 응답',think:'연산 중',talk:'대화 중'};
const places={bed:{x:59,y:174},bowl:{x:120,y:209},desk:{x:313,y:154},window:{x:175,y:147},dock:{x:344,y:207},center:{x:204,y:202},rug:{x:210,y:188}};
const foodTypes={kibble:{name:'픽셀 사료',food:28,mood:5,clean:-2},churu:{name:'츄르',food:14,mood:16,clean:-3},tuna:{name:'참치',food:38,mood:12,clean:-5}};
const talk={
 idle:['정상 가동 중입니다, 냥.','CITYNET 대기 모드.','삐빅. 별다른 이상은 없습니다.','기록을 정리하고 있습니다.','시민님의 호출을 기다립니다.'],
 walk:['순찰 중입니다.','실내 이동 경로를 확인합니다.','이동 모듈 점검 중···'],
 curious:['여기에는 무엇이 있습니까?','삐빅? 입력 신호를 발견했습니다.','도착했습니다, 냥.','해당 위치를 확인했습니다.'],
 pet:['냐아. 접촉 신호를 확인했습니다.','귀 모듈 반응 정상.','살살 부탁드립니다, 냥.','쓰다듬기 입력 수신.','골골··· 모듈 작동 중.','업무 효율이 상승하였습니다.'],
 happy:['만족도 상승, 냥!','삐빅. 긍정적인 상태입니다.','냐옹. 기분 좋은 입력입니다.','귀를 높여도 되겠습니까?'],
 eat:['간식 데이터를 처리합니다.','냠··· 가상 영양분 충전 중.','식품 모듈을 가동합니다, 냥.'],
 full:['잘 먹었습니다, 냥.','가상 식사 처리 완료.','포만감 수치가 상승했습니다.','간식 제공에 감사드립니다.'],
 sleep:['저전력 모드로 전환합니다.','Zz··· 잠시 대기합니다, 냥.','수면 모듈 가동 중.','오늘의 기록은 잠시 내려놓겠습니다.'],
 wake:['삐빅. 기상 완료.','냐아··· 정상 가동합니다.','휴식 종료. 다시 업무를 시작합니다.'],
 charge:['충전 단자 연결 완료.','배터리 회복 중···','잠시만요, 전력을 보충합니다.'],
 charged:['충전 완료. 가동 효율 양호.','에너지가 회복되었습니다, 냥.'],
 clean:['관리실 정리 중입니다.','삐빅. 먼지 감지.','바닥 및 본체를 점검합니다.'],
 cleaned:['정리 완료. 쾌적합니다, 냥.','유지보수 상태 양호.'],
 chase:['공놀이 모듈 가동!','그 물체를 추적합니다, 냥.','공이 저쪽으로 이동했습니다.','삐빅! 목표물 발견.'],
 laser:['빛 신호 감지. 추적합니다.','저 빛은 어디로 가는 겁니까, 냥?','광점 추적 모듈 가동!'],
 read:['2052년 기록을 다시 정렬합니다.','문서 색인 점검 중···','오늘도 아카이브는 정상입니다.','공개 기록을 열람합니다.'],
 window:['크로스 시티의 풍경을 관찰합니다.','창밖의 조명이 바뀌었습니다.','도시 기상 데이터를 확인 중입니다.'],
 stretch:['관절 모듈을 점검합니다.','으냐아··· 기지개 완료.','장시간 대기에 따른 스트레칭입니다.'],
 groom:['본체 표면을 정리합니다.','귀와 꼬리의 상태를 점검합니다.','자체 유지보수 중입니다.'],
 roll:['냐옹. 잠시 뒹굴겠습니다.','중력 센서 이상 없음.','업무 외 회전 동작입니다.'],
 yawn:['저전력 상태가 감지되었습니다.','냐아아··· 하품 모듈입니다.'],
 dance:['삐빅. 재롱 모듈 가동!','공연은 정식 업무가 아닙니다만···','냐옹, 냐옹. 꼬리 동작 완료.'],
 call:['호출 위치에 도착했습니다, 냥.','시민님, 부르셨습니까?','이쪽에 있습니다.'],
 think:['자료를 대조합니다···','연산 중···','삐빅. 문의 처리 중.'],
 talk:['응답 전송 중.','냐옹. 시민님의 말씀을 들었습니다.'],
 refuse:['포만감이 충분합니다. 간식은 나중에 받겠습니다, 냥.','이미 충전량이 충분합니다. 그래도 잠시 쉴 수 있습니다.']
};
const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
function normalizeSave(raw,now=Date.now()){
 const stats={...initial};
 if(raw&&typeof raw==='object'&&raw.stats){for(const k of Object.keys(stats))stats[k]=clamp(finite(raw.stats[k],initial[k]),0,100)}
 const elapsed=raw&&Number.isFinite(raw.savedAt)?clamp((now-raw.savedAt)/60000,0,90):0;
 // This is a forgiving simulation, not a real pet: no injury, death, or neglect punishment.
 stats.food=Math.max(24,stats.food-elapsed*.18);
 stats.clean=Math.max(32,stats.clean-elapsed*.10);
 stats.mood=Math.max(35,stats.mood-elapsed*.12);
 stats.energy=raw?.sleeping?clamp(stats.energy+elapsed*1.7,0,100):Math.max(30,stats.energy-elapsed*.10);
 return {stats,sound:raw?.sound===true,interactions:clamp(Math.floor(finite(raw?.interactions,0)),0,999999),sleeping:!!raw?.sleeping&&stats.energy<100};
}
function create(opts={}){
 const rng=typeof opts.random==='function'?opts.random:Math.random;
 const saved=normalizeSave(opts.saved,opts.now??Date.now());
 const s={t:0,x:204,y:191,dir:1,mode:'idle',since:0,until:Infinity,target:null,marker:null,food:null,ball:null,laser:null,particles:[],events:[],stats:saved.stats,interactions:saved.interactions,idleAt:4,lastInput:0,lastStroke:-99,petStreak:0,lastFeed:-99,lastPlay:-99,caption:'CITYNET 관리자 대기 중.',face:'neutral',faceUntil:0,thinking:false,talkUntil:0,sleepManual:false,sound:saved.sound,sequence:0};
 const choose=(list)=>list[Math.floor(rng()*list.length)]||list[0];
 function event(kind,data={}){s.events.push({kind,...data});if(s.events.length>32)s.events.shift()}
 function say(kind,override){s.caption=override||choose(talk[kind]||talk.idle);s.sequence++;event('caption',{text:s.caption})}
 function change(k,n){s.stats[k]=clamp(s.stats[k]+n,0,100)}
 function addStats(changes){for(const [k,v] of Object.entries(changes))if(k in s.stats)change(k,v)}
 function markInput(){s.lastInput=s.t;s.idleAt=s.t+7+rng()*5;s.interactions++}
 function face(value,duration=2.5){s.face=value;s.faceUntil=s.t+duration}
 function particle(type,x=s.x,y=s.y-45,count=1){
  for(let i=0;i<count;i++){
   if(s.particles.length>=36)s.particles.shift();
   s.particles.push({type,x:x+(rng()-.5)*18,y:y+(rng()-.5)*7,vx:(rng()-.5)*14,vy:-10-rng()*12,age:0,ttl:.65+rng()*.9});
  }
 }
 function begin(mode,duration=Infinity,quiet=false){
  s.mode=mode;s.since=s.t;s.until=Number.isFinite(duration)?s.t+duration:Infinity;s.target=null;
  if(!quiet)say(mode);
  if(mode==='happy'||mode==='pet'||mode==='dance'||mode==='roll')face('happy',Math.max(2,Number.isFinite(duration)?duration:2));
  if(mode==='sleep')face('sleep',999);
  if(mode==='wake')face('surprise',1.2);
  if(mode==='yawn')face('tired',1.7);
  if(mode==='curious')face('surprise',1.2);
 }
 function idle(quiet=false){begin('idle',Infinity,quiet);s.idleAt=s.t+4+rng()*8}
 function stopPlay(){s.ball=null;s.laser=null}
 function cancelAction(){stopPlay();s.food=null;s.target=null}
 function wake(quiet=false){
  if(s.mode==='sleep'){
   s.sleepManual=false;face('surprise',1.1);begin('wake',1.1,quiet);if(!quiet)event('sound',{name:'wake'});particle('spark',s.x,s.y-47,2);
  }
 }
 function travel(x,y,after='curious',fast=true,quiet=false){
  x=clamp(x,49,W-49);y=clamp(y,144,H-16);
  if(Math.hypot(x-s.x,y-s.y)<3){arrive(after);return}
  s.target={x,y,after,fast};s.mode=fast?'run':'walk';s.since=s.t;s.until=Infinity;
  if(!quiet)say(fast?'curious':'walk',fast?'삐빅. 이동합니다, 냥.':undefined);
  if(Math.abs(x-s.x)>2)s.dir=x>s.x?1:-1;
 }
 function arrive(after){
  s.target=null;
  if(after==='eat'&&s.food){begin('eat',3.5);face('eat',4);event('sound',{name:'eat'});return}
  if(after==='sleep'){begin('sleep',s.sleepManual?48:25);event('sound',{name:'sleep'});return}
  if(after==='charge'){begin('charge',5.8);face('content',6);event('sound',{name:'charge'});return}
  if(after==='clean'){begin('clean',3.4);event('sound',{name:'clean'});return}
  if(after==='read'){begin('read',5.8);return}
  if(after==='window'){begin('window',4.4);return}
  if(after==='call'){begin('call',1.7);face('happy',2);particle('spark',s.x,s.y-45,2);event('sound',{name:'call'});return}
  if(after==='walk'){idle(true);return}
  begin('curious',1.3);
 }
 function point(x,y,drag=false){
  if(!Number.isFinite(x)||!Number.isFinite(y))return false;
  if(!drag){markInput();event('sound',{name:'step'});}
  else{s.lastInput=s.t;s.idleAt=s.t+7}
  x=clamp(x,49,W-49);y=clamp(y,144,H-16);
  if(s.laser){s.laser.x=x;s.laser.y=y;s.laser.movedAt=s.t;return true}
  if(s.ball&&s.mode==='chase'){const b=s.ball;b.x=x;b.y=y;b.vx=(x-s.x)*.9;b.vy=(y-s.y)*.8-14;return true}
  if(s.mode==='sleep')wake(true);
  // Keep a continuous drag from restarting the same walk hundreds of times.
  if(drag&&s.target&&Math.hypot(x-s.target.x,y-s.target.y)<6)return true;
  cancelAction();s.marker={x,y,until:s.t+1.2};
  travel(x,y,'curious',true,drag);return true;
 }
 function pet(stroke=false){
  if(s.t-s.lastStroke<.18)return false;
  s.petStreak=s.t-s.lastStroke<1.0?s.petStreak+1:1;s.lastStroke=s.t;markInput();
  if(s.mode==='sleep'){
   if(stroke){addStats({mood:.7,bond:.4});particle('heart',s.x,s.y-42,1);say('pet','냐··· 수면 중입니다. 살살 부탁드립니다.');event('sound',{name:'purr'});return true}
   wake();return true;
  }
  cancelAction();
  addStats(stroke?{mood:1.5,bond:.5}:{mood:4,bond:1.4});
  begin('pet',stroke?.85:2.3);face(s.petStreak>=4?'wink':'happy',2.2);if(s.petStreak>=4)say('pet','골골··· 쓰다듬기 만족도 상승, 냥.');particle('heart',s.x,s.y-46,stroke?1:3);event('sound',{name:stroke?'purr':'pet'});return true;
 }
 function finish(){
  const mode=s.mode;
  if(mode==='eat'){
   const f=s.food&&foodTypes[s.food.type];
   if(f){addStats({food:f.food,mood:f.mood,clean:f.clean,bond:2});s.food=null;particle('spark',s.x,s.y-42,4);event('sound',{name:'happy'});begin('happy',1.6,true);say('full');return}
  }
  if(mode==='sleep'){wake();return}
  if(mode==='charge'){addStats({energy:14,mood:3});begin('happy',1.3,true);say('charged');event('sound',{name:'happy'});return}
  if(mode==='clean'){addStats({clean:42,mood:5,bond:1});begin('happy',1.4,true);say('cleaned');event('sound',{name:'happy'});return}
  if(mode==='groom')change('clean',4);
  if(mode==='chase'||mode==='laser'){stopPlay();addStats({mood:7,bond:2});begin('happy',1.5);return}
  if(mode==='dance')addStats({mood:4,bond:1});
  if(mode==='pet'){begin('happy',.9,true);return}
  idle(true);
 }
 function action(name,param){
  if(name==='pet')return pet(false);
  if(name==='stroke')return pet(true);
  if(name==='walk')return point(param?.x,param?.y);
  if(name==='wake'){markInput();if(s.mode==='sleep')wake();else if(s.target?.after==='sleep'){cancelAction();idle();}else{cancelAction();begin('curious',1.3);say('wake','이미 정상 가동 중입니다, 냥.');}return true}
  if(name==='sleep'&&(s.mode==='sleep'||s.target?.after==='sleep'))return action('wake');
  if(name==='laser'&&s.laser){markInput();stopPlay();idle();say('idle','빛 놀이를 종료했습니다, 냥.');return true}
  if(name==='feed'&&(s.food||s.t-s.lastFeed<3.2)){say('eat','간식을 먼저 처리하고 있습니다, 냥.');return true}
  markInput();if(s.mode==='sleep')wake(true);cancelAction();
  switch(name){
   case 'feed':{
    const f=foodTypes[param]||foodTypes.kibble;
    if(s.stats.food>=98){idle(true);say('refuse','포만감이 충분합니다. 간식은 나중에 받겠습니다, 냥.');event('sound',{name:'soft'});return true}
    s.lastFeed=s.t;s.food={type:foodTypes[param]?param:'kibble',x:places.bowl.x,y:places.bowl.y};event('sound',{name:'feed'});
    travel(places.bowl.x+18,places.bowl.y-3,'eat',true,true);say('eat',f.name+' 수신 확인. 이동합니다, 냥.');return true;
   }
   case 'sleep':
    s.sleepManual=true;travel(places.bed.x,places.bed.y,'sleep',false,true);say('sleep','침대로 이동합니다, 냥.');return true;
   case 'charge':
    travel(places.dock.x,places.dock.y,'charge',true,true);say('charge','충전대로 이동합니다.');return true;
   case 'clean':
    travel(places.rug.x,places.rug.y,'clean',false,true);say('clean');return true;
   case 'ball':
    s.ball={x:clamp(s.x+65*s.dir,26,W-26),y:clamp(s.y-7,151,H-15),vx:85*s.dir,vy:-24,hue:Math.floor(rng()*3)};
    begin('chase',19);addStats({mood:5,bond:1});event('sound',{name:'play'});return true;
   case 'laser':
    s.laser={x:clamp(s.x+70*s.dir,30,W-30),y:clamp(s.y+6,148,H-16),movedAt:s.t};begin('laser',23);event('sound',{name:'play'});return true;
   case 'call':
    travel(places.center.x,places.center.y,'call',true,true);say('call','호출 신호를 수신했습니다. 이동합니다!');event('sound',{name:'call'});return true;
   case 'dance':
    begin('dance',4.2);particle('note',s.x,s.y-49,4);event('sound',{name:'dance'});return true;
   case 'read':
    travel(places.desk.x,places.desk.y,'read',false,true);say('read','기록 열람대로 이동합니다.');return true;
   case 'groom':
    begin('groom',2.7);return true;
   case 'window':
    travel(places.window.x,places.window.y,'window',false,true);return true;
   case 'stretch':
    begin('stretch',2.3);event('sound',{name:'soft'});return true;
   case 'roll':
    begin('roll',2.6);event('sound',{name:'soft'});return true;
   default:idle();return false;
  }
 }
 function move(x,y,dt,speed){
  const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);
  if(d<speed*dt||d<.8){s.x=x;s.y=y;return true}
  s.x+=dx/d*speed*dt;s.y+=dy/d*speed*dt;if(Math.abs(dx)>2)s.dir=dx>0?1:-1;return false;
 }
 function randomIdle(){
  if(s.stats.energy<33){s.sleepManual=false;travel(places.bed.x,places.bed.y,'sleep',false,true);say('sleep','배터리 절약을 위해 잠시 쉬겠습니다, 냥.');return}
  const actions=['walk','walk','look','read','window','stretch','groom','roll','yawn','sleep','idle','idle'];
  const a=choose(actions);
  if(a==='walk'){travel(55+rng()*290,150+rng()*63,'walk',false,true);say('walk');return}
  if(a==='read'){travel(places.desk.x,places.desk.y,'read',false,true);return}
  if(a==='window'){travel(places.window.x,places.window.y,'window',false,true);return}
  if(a==='sleep'){s.sleepManual=false;travel(places.bed.x,places.bed.y,'sleep',false,true);return}
  if(a==='look'){begin('curious',2.2);s.dir=rng()>.5?1:-1;return}
  if(a==='idle'){idle();return}
  begin(a,a==='roll'?2.3:a==='groom'?2.8:1.8);
 }
 function tick(delta){
  const dt=clamp(finite(delta,0),0,.25);if(!dt)return;
  s.t+=dt;
  if(s.faceUntil<=s.t&&s.mode!=='sleep')s.face='neutral';
  if(s.mode==='sleep'){change('energy',dt*2.7);change('mood',dt*.18);if(s.t-s.since>12&&s.stats.energy>=99)finish()}
  else if(s.mode==='charge'){change('energy',dt*8);if(s.t-s.since>2&&s.stats.energy>=99)finish()}
  else{change('energy',-dt*(s.mode==='chase'||s.mode==='laser'?.065:s.mode==='run'?.035:.006))}
  s.stats.food=Math.max(24,s.stats.food-dt*.009);
  s.stats.clean=Math.max(32,s.stats.clean-dt*.003);
  s.stats.mood=Math.max(35,s.stats.mood-dt*.004);
  if(s.target){const target=s.target;if(move(target.x,target.y,dt,target.fast?145:55))arrive(target.after)}
  if(s.ball&&s.mode==='chase'){
   const b=s.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.pow(.42,dt);b.vy*=Math.pow(.42,dt);
   if(b.x<23||b.x>W-23){b.x=clamp(b.x,23,W-23);b.vx*=-.86}
   if(b.y<148||b.y>H-13){b.y=clamp(b.y,148,H-13);b.vy*=-.86}
   const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy);
   if(d>15)move(clamp(b.x,49,W-49),clamp(b.y,144,H-16),dt,124);
   if(d<22&&s.t-s.lastPlay>.65){s.lastPlay=s.t;b.vx=(rng()>.5?1:-1)*(90+rng()*60);b.vy=(rng()-.5)*85;particle('spark',b.x,b.y-6,2);if(rng()>.65)event('sound',{name:'ball'});}
  }
  if(s.laser&&s.mode==='laser'){
   const l=s.laser;if(s.t-l.movedAt>1.35){l.x=49+rng()*302;l.y=150+rng()*64;l.movedAt=s.t}
   if(Math.hypot(l.x-s.x,l.y-s.y)>5)move(clamp(l.x,49,W-49),clamp(l.y,144,H-16),dt,158);
  }
  if(s.mode!=='idle'&&!s.target&&s.t>=s.until)finish();
  if(s.mode==='idle'&&!s.thinking&&s.t>=s.idleAt)randomIdle();
  if(s.marker&&s.marker.until<s.t)s.marker=null;
  for(const p of s.particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  s.particles=s.particles.filter(p=>p.age<p.ttl);
 }
 function chatStart(){
  s.lastInput=s.t;s.idleAt=s.t+8;s.thinking=true;
  if(s.mode==='sleep')wake(true);
  if(s.mode==='idle'||s.mode==='curious')face('think',2);
 }
 function chatEnd(mood='neutral',intent=''){
  s.thinking=false;s.talkUntil=s.t+1.5;s.lastInput=s.t;s.idleAt=s.t+8+rng()*4;
  if(s.mode==='sleep')return;
  const f=intent==='thanks_tease'?'unimpressed':intent==='sad'||intent==='lonely'||intent==='anxious'?'concerned':intent==='surprise'?'surprise':mood==='playful'?'happy':mood==='gentle'?'content':mood==='apology'?'unsure':intent==='unknown'?'unsure':'neutral';
  if(!['eat','charge','clean','dance','pet','happy','chase','laser'].includes(s.mode))face(f,2.7);
  if(mood==='playful'){particle('spark',s.x,s.y-45,2)}
 }
 function save(now=Date.now()){return {version:1,stats:{...s.stats},savedAt:now,sound:s.sound,interactions:s.interactions,sleeping:s.mode==='sleep'}}
 function drain(){const out=s.events.slice();s.events.length=0;return out}
 if(saved.sleeping){s.x=places.bed.x;s.y=places.bed.y;begin('sleep',26,true);say('sleep','저전력 모드에서 복귀 중···')}
 return {state:s,tick,action,point,pet,chatStart,chatEnd,save,drain,labels,places,foodTypes};
}
window.AGIPetCore={create,normalizeSave,labels,places,foodTypes,width:W,height:H};
})();