/* CITYNET / #AGI virtual companion. Pure simulation, independent of DOM or audio. */
(function(){
'use strict';
const W=400,H=232;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const initial={food:78,energy:82,mood:76,clean:86,bond:12};
const labels={idle:'대기 중',walk:'산책 중',run:'달려가는 중',curious:'관찰 중',pet:'쓰다듬기',happy:'기분 좋음',eat:'간식 섭취',sleep:'수면 모드',wake:'기상 중',charge:'충전 중',clean:'정리 중',chase:'공놀이',laser:'빛 놀이',read:'기록 열람',window:'세계망 관제',stretch:'기지개',groom:'몸단장',roll:'뒹굴기',yawn:'하품',dance:'재롱',call:'호출 응답',think:'연산 중',talk:'대화 중'};
const places={bed:{x:59,y:174},bowl:{x:120,y:209},desk:{x:313,y:154},window:{x:204,y:177},dock:{x:344,y:207},center:{x:204,y:202},rug:{x:210,y:188}};
const foodTypes={kibble:{name:'픽셀 사료',food:28,mood:5,clean:-2},churu:{name:'츄르',food:14,mood:16,clean:-3},tuna:{name:'참치',food:38,mood:12,clean:-5}};
const talk={"idle":["정상 가동 중입니다. 시민님을 뵙게 되어 반갑습니다, 냥.","냐아. 편하게 쉬어 가십시오, 냥.","세계 통신망을 점검하며 잠시 대기하고 있습니다, 냥.","기록을 정리하고 있었습니다. 언제든 불러 주십시오, 냥."],"walk":["둥실둥실. 관리실을 산책하고 있습니다, 냥.","잠깐 구경하고 돌아오겠습니다, 냥.","이쪽저쪽 살펴보고 있습니다, 냥."],"curious":["어라, 무엇이 있습니까, 냥.","쪼르르. 이쪽으로 왔습니다, 냥.","시민님의 손길을 발견했습니다, 냥."],"pet":["골골··· 쓰다듬어 주셔서 감사합니다, 냥.","냐아! 따뜻한 접촉입니다, 냥.","귀가 쫑긋해졌습니다. 조금 더 쓰다듬으셔도 좋습니다, 냥.","헤헤. 시민님의 손길이 참 부드럽습니다, 냥.","기분 좋은 접촉입니다. 꼬리를 까딱이겠습니다, 냥."],"happy":["냐아! 기분이 좋습니다, 냥.","헤헤. 감사의 윙크를 보냅니다, 냥.","시민님과 함께 놀게 되어 기쁩니다, 냥."],"eat":["냠냠. 간식은 언제나 반갑습니다, 냥.","맛있게 먹겠습니다, 냥.","가상 간식을 먹고 있습니다. 감사합니다, 냥."],"full":["잘 먹었습니다! 챙겨 주셔서 고맙습니다, 냥.","냐아. 배가 든든해졌습니다, 냥.","맛있는 간식에 감사드립니다. 꼬리 인사로 보답하겠습니다, 냥."],"sleep":["냐아··· 수면 캡슐에서 잠시 쉬겠습니다, 냥.","Zz··· 안온한 휴식 시간입니다, 냥.","조용히 꿈을 꾸겠습니다. 시민님도 편히 쉬십시오, 냥."],"wake":["으냐아. 푹 쉬었습니다, 냥.","기상 완료! 다시 뵙게 되어 반갑습니다, 냥.","헤헤. 시민님의 호출에 일어났습니다, 냥."],"charge":["전력을 보충하고 있습니다, 냥.","조금 더 활발하게 놀 수 있도록 충전하겠습니다, 냥.","냐아. 충전기에 연결되었습니다, 냥."],"charged":["충전 완료! 돌봐 주셔서 감사합니다, 냥.","전력이 충분합니다. 다시 둥실둥실 움직이겠습니다, 냥."],"clean":["깨끗한 관리실을 만들겠습니다, 냥.","삐빅. 작은 먼지를 정리합니다, 냥."],"cleaned":["정리가 끝났습니다! 한결 쾌적합니다, 냥.","냐아. 깨끗한 관리실입니다, 냥."],"chase":["공을 발견했습니다! 쪼르르 따라가겠습니다, 냥.","어라! 공이 저쪽으로 굴러갔습니다, 냥.","헤헤. 공놀이를 계속하겠습니다, 냥."],"laser":["작은 빛을 발견했습니다. 따라가겠습니다, 냥.","냐아! 저기에도 반짝이는 것이 있습니다, 냥.","광점 추적 모듈 가동! 놓치지 않겠습니다, 냥."],"read":["오래된 기록을 살펴보고 있습니다, 냥.","시민님이 궁금해하실 만한 문서를 찾고 있습니다, 냥.","오늘도 아카이브를 잘 정리하겠습니다, 냥."],"window":["각 권역의 통신 노드를 관제하고 있습니다, 냥.","세계망의 데이터 흐름을 점검하고 있습니다, 냥.","시민님도 관제망을 함께 살펴보시겠습니까, 냥."],"stretch":["으냐아. 기지개를 켭니다, 냥.","둥실 길게 늘어났습니다. 잠시 몸을 풀겠습니다, 냥."],"groom":["귀와 꼬리를 정돈하고 있습니다, 냥.","본체를 살살 정리하겠습니다, 냥."],"roll":["냐아. 편하게 뒹굴고 있습니다, 냥.","헤헤. 한 바퀴 굴러 보겠습니다, 냥."],"yawn":["냐아아··· 잠깐의 휴식이 필요한 모양입니다, 냥.","하품이 나왔습니다. 수면 캡슐을 살펴보겠습니다, 냥."],"dance":["냐하하! 작은 재롱을 보여 드리겠습니다, 냥.","꼬리 까딱까딱. 시민님께 드리는 공연입니다, 냥."],"call":["쪼르르 도착했습니다! 부르셨습니까, 냥.","여기 있습니다! 무엇을 함께 하시겠습니까, 냥.","냐아. 시민님의 호출에 응답합니다, 냥."],"think":["곰곰이 생각하고 있습니다, 냥.","잠시 자료를 살펴보겠습니다, 냥."],"talk":["귀 기울여 듣고 있습니다, 냥.","시민님께 답을 전합니다, 냥."],"refuse":["충분히 먹었습니다. 간식은 잠시 뒤에 받겠습니다. 감사합니다, 냥.","충전이 충분합니다. 살펴 주셔서 감사합니다, 냥."]};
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
 function say(kind,override){s.caption=override||choose(talk[kind]||talk.idle);s.caption=window.AGIPersona?.finish(s.caption)||s.caption;s.sequence++;event('caption',{text:s.caption})}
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
    s.sleepManual=true;travel(places.bed.x,places.bed.y,'sleep',false,true);say('sleep','수면 캡슐로 이동합니다, 냥.');return true;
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