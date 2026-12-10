/* CITYNET narrative engine v3. Authored scenes, persistent consequences and replayable contexts. */
(function(){
'use strict';
const BASE=['health','mood','stress','learn','skill','rep','care','independence','powerSkill'];
const OK=['hunger','senses','stealth','exposure','territory','control'];
const OL={hunger:'굶주림',senses:'감각 적응',stealth:'은신',exposure:'발각 위험',territory:'영역 파악',control:'충동 제어'};
const clamp=n=>Math.max(0,Math.min(100,Number.isFinite(n)?n:0));
const txt=(v,s,c)=>typeof v==='function'?String(v(s,c)||''):String(v||'');
const A=()=>window.CityLifeAi;
const O=()=>window.CityLifeOmega;
const U=()=>window.CityLifeUnique;
function rand(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
function pick(s,a){return a.length?a[Math.floor(rand(s)*a.length)]:null;}
function hash(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(36);}
function setup(s){
 if(!s.story||s.story.revision!==3)s.story={revision:3,step:0,slot:0,day:1,cursor:0,queue:[],recent:[],visits:{},signatures:[],memories:[],fixed:{},contextCount:0,choices:0};
 const t=s.story;t.queue=t.queue||[];t.recent=t.recent||[];t.visits=t.visits||{};t.signatures=t.signatures||[];t.memories=t.memories||[];t.fixed=t.fixed||{};
 s.flags=s.flags||{};s.seen=s.seen||{};s.journal=s.journal||[];return t;
}
function apply(s,d){for(const [k,v] of Object.entries(d||{}))if(BASE.includes(k)&&Number.isFinite(v))s[k]=clamp((s[k]||0)+v);}
function snap(s){const a={};for(const k of BASE)a[k]=s[k]||0;for(const k of OK)a[k]=s.omega?.[k]||0;return a;}
function delta(s,b){const a=snap(s);return Object.fromEntries(Object.keys(a).map(k=>[k,Math.round(a[k]-b[k])]).filter(x=>x[1]));}
function append(s,title,body,scene,choice='',d={},extra={}){s.journal.push({year:s.year,age:s.age,title,body,scene,choice,delta:d,stamp:stamp(s),...extra});if(s.journal.length>1200)s.journal.splice(1,1);}
function flags(s,v){if(Array.isArray(v)){for(const f of v){if(!f.endsWith('_settled'))delete s.flags[f+'_settled'];s.flags[f]=true;}}else if(v&&typeof v==='object')Object.assign(s.flags,v);}
function eligible(s,e){return (!Number.isFinite(e.min)||s.year>=e.min)&&(!Number.isFinite(e.max)||s.year<=e.max)&&(!e.when||e.when(s));}
function stage(s,e){
 if(s.scenario!=='omega')return;
 const o=s.omega;o.phase=e.phase||o.phase;o.time=e.time||o.time;o.chapter=e.chapter||o.chapter;o.scene=e.scene||o.scene;flags(s,e.set);
 if(o.phase==='sewer'){s.year=2086;s.age=32;o.time=e.time||o.time||'2086 · 지하 생활';s.district='under';s.flags.omegaSewer=true;}
 s.name=o.phase==='human'?'줄리안 F. 스콧':'맨 이터 · 오메가';s.kind=o.phase==='human'?'human':'mutant';
 s.housing=place(s);s.org='none';s.job=null;s.money=0;s.education='none';if(!focuses(s).some(x=>x[0]===s.focus))s.focus='balanced';
 s.power=s.flags.omegaTelekinesis?['원시적 염동력','극도의 흥분 상태에서 불안정하게 발현한다.']:null;
 s.mutation=o.phase==='human'?null:'검은 비늘, 장대한 등 가시, 긴 꼬리와 변형된 골격';
}
const sewerOpen=[
 '벽돌 사이로 새어 나온 물이 꼬리 밑을 지나간다. 물길 너머의 진동은 천장 쪽에서 내려온다.',
 '배관이 멎자, 평소 물소리에 묻혀 있던 작은 움직임까지 턱 아래로 전해진다.',
 '발톱 아래의 벽면이 오래된 균열을 따라 울린다. 몸을 돌릴 공간부터 재야 한다.',
 '하수의 온도가 한쪽에서만 조금 높다. 긴 꼬리를 접고, 그 방향을 향해 고개를 낮춘다.',
 '먼 수문이 닫히는 진동이 등 가시를 타고 올라온다. 지금 열려 있는 통로가 달라졌다.',
 '가까운 낙수와 먼 발소리가 겹친다. 서둘러 움직이면 둘을 구분할 수 없게 된다.'
];
const sewerSense=[
 '소리는 곧장 돌아오지 않는다. 굽은 벽 한 번을 더 거쳐 온 잔향이다.',
 '흐린 명암 위로 사물의 모습은 떠오르지 않는다. 열과 메아리로 빈자리를 채운다.',
 '젖은 바닥이 움직임을 증폭한다. 아무리 몸을 감추어도 물결까지 사라지지는 않는다.',
 '굵은 배관의 떨림과 가느다란 생물의 움직임은 서로 다른 간격으로 몸에 닿는다.',
 '비늘에 물이 닿을 때마다 냄새가 바뀐다. 위쪽에서 새로운 유입수가 흘러들었다.',
 '가슴을 낮추면 앞쪽보다 뒤편의 진동이 더 또렷하다. 긴 몸의 방향도 판단의 일부다.'
];
const genericPlaces={
 home:['식탁 모서리에 닿은 종이가 바람에 들린다.','현관 너머의 소리가 잠깐 말을 끊는다.','누군가 의자를 끌어 가까이 앉는다.','오래 켜 둔 조명의 열이 방 안에 남아 있다.'],
 hospital:['복도 바퀴 소리가 문 앞에서 느려진다.','소독약 냄새 사이로 종이 넘기는 소리가 난다.','문틈으로 들어온 불빛이 발끝까지 닿는다.','커튼 바깥에서는 다음 순서를 부르고 있다.'],
 school:['책상 모서리에 손바닥을 붙인 채 다음 말을 기다린다.','복도 종소리가 대화 사이로 끼어든다.','접힌 공책 한 장이 두 사람 사이에 놓인다.','다른 학생들이 나간 뒤 의자 몇 개만 남는다.'],
 office:['펜 끝이 서류의 빈칸에서 멎는다.','책상 위 화면이 아직 답하지 않은 항목을 비춘다.','옆자리 사람이 의자를 당겨 앉는다.','문 밖에서는 다음 일정에 들어갈 사람을 부른다.'],
 city:['신호가 바뀌어도 발은 바로 떨어지지 않는다.','먼 방송 소리와 가까운 말소리가 겹친다.','지나가는 사람들이 잠깐 사이를 가린다.','바람에 들린 옷자락을 누르며 다음 말을 고른다.'],
 under:sewerOpen,
 memory:['기억 속 물건은 가장자리부터 닳아 있다.','말하지 않았던 대답이 이번에는 먼저 떠오른다.','그때 들었던 소리의 순서를 되짚는다.','당시에는 대수롭지 않던 한마디가 다시 걸린다.']
};
function context(s,e){
 const t=setup(s),scene=e.scene||'hospital';
 const openings=e.contexts?.length?e.contexts:s.scenario==='omega'?sewerOpen:(A()?.locations?.[scene]||genericPlaces[scene]||genericPlaces.home);
 const sounds=e.sensory?.length?e.sensory:s.scenario==='omega'?sewerSense:(A()?.atmospheres?.[scene]||['잠깐 멎었던 말소리가 다시 이어진다.']);
 const pressurePool=s.scenario==='one'?(e.pressures?.length?e.pressures:(A()?.pressures||[]).filter(p=>typeof p==='string'||eligible(s,p)&&(!p.scenes||p.scenes.includes(scene)))):[];
 const consequencePool=s.scenario==='one'?(A()?.consequences||[]).filter(p=>eligible(s,p)&&(!p.scenes||p.scenes.includes(scene))):[];
 let c,signature;
 for(let n=0;n<96;n++){
  const oi=Math.floor(rand(s)*openings.length),si=Math.floor(rand(s)*sounds.length),pi=pressurePool.length?Math.floor(rand(s)*pressurePool.length):-1;
  const recent=t.memories.slice(-8);const memory=recent.length&&rand(s)>.42?pick(s,recent):null;
  const p=pi>=0?pressurePool[pi]:null,con=consequencePool.length?pick(s,consequencePool):null;
  c={opening:txt(openings[oi],s),sensory:txt(sounds[si],s),pressure:txt(typeof p==='string'?p:p?.text,s),memory:con?txt(con.text,s):'',visit:(t.visits[e.id]?.count||0)+1,variant:n};
  signature=e.id+':'+oi+':'+si+':'+pi+':'+(con?.id||memory?.id||'none')+':'+(s.scenario==='omega'?Math.floor(s.omega.hunger/20)+'.'+Math.floor(s.omega.exposure/25):Math.floor((s.contacts?.eddie?.bond||0)/20)+'.'+Math.floor((s.stress||0)/20));
  if(!t.signatures.includes(signature))break;
 }
 c.signature=signature;return c;
}
function materialize(s,e,type='episode'){
 const override=s.scenario==='one'?A()?.legacyOverrides?.[e.id]:null;
 if(override)e={...e,...override,id:e.id};
 const t=setup(s);stage(s,e);
 const c=type==='chapter'||type==='fixed'?{opening:'',sensory:'',pressure:'',memory:'',visit:1,signature:e.id}:context(s,e);
 const body=txt(e.body,s,c),parts=type==='chapter'||type==='fixed'?[body]:[c.opening,body,c.sensory,c.pressure,c.memory];
 const options=(e.options||[]).map((o,i)=>({...o,_narrativeChoice:i})).filter(o=>!o.when||o.when(s,c)).map((o,i)=>{
  const result={};for(const [k,v] of Object.entries(o)){if(k==='when'||typeof v==='function')continue;result[k]=v;}
  result.id=o.id||e.id+'_'+i;result.text=txt(o.text,s,c);result.outcome=txt(o.outcome,s,c);result.d=typeof o.d==='function'?o.d(s,c):{...(o.d||{})};result.od=typeof o.od==='function'?o.od(s,c):{...(o.od||{})};
  result.flags=o.flags||[];result.meta=o.meta?txt(o.meta,s,c):'';
  return result;
 });
 if(options.length<2)throw Error('Playable scene requires two choices: '+e.id);
 const value={id:e.id,title:txt(e.title,s,c),body:parts.filter(Boolean).join('\n\n'),scene:e.scene||'hospital',chapter:e.chapter||'',time:e.time||stamp(s),options,token:s.id+':'+t.step+':'+e.id+':'+hash(c.signature),storyType:type,signature:c.signature};
 window.CityLifeNarrative?.enrich(s,value,c,body);
 t.visits[e.id]={at:t.step,count:(t.visits[e.id]?.count||0)+1};t.recent.push(e.id);if(t.recent.length>24)t.recent.shift();t.signatures.push(c.signature);if(t.signatures.length>4096)t.signatures.shift();t.contextCount++;
 if(type==='fixed')t.fixed[e.id]=true;
 s.pending=value;s.last={eventId:value.id,title:value.title,body:value.body,scene:value.scene,delta:{},chapter:value.chapter};return value;
}
function scheduled(s,pool){const t=setup(s);while(t.queue.length){const id=t.queue.shift(),e=pool.find(x=>x.id===id);if(e&&eligible(s,e))return e;}return null;}
function draw(s,pool){
 const t=setup(s),all=pool.filter(e=>!e.followupOnly&&eligible(s,e));
 let candidates=all.filter(e=>!t.recent.slice(-12).includes(e.id)&&(!t.visits[e.id]||t.step-t.visits[e.id].at>=(e.cooldown||12)));
 if(!candidates.length)candidates=all.filter(e=>!t.recent.slice(-4).includes(e.id));
 if(!candidates.length)candidates=all.filter(e=>e.id!==t.recent.at(-1));
 if(!candidates.length)candidates=all;
 if(!candidates.length)return null;
 const never=candidates.filter(e=>!t.visits[e.id]);if(never.length)candidates=never;
 let weights=candidates.map(e=>(e.weight||1)*(e.focus===s.focus?2:1)/(1+(t.visits[e.id]?.count||0)*.3));
 let r=rand(s)*weights.reduce((a,b)=>a+b,0);for(let i=0;i<candidates.length;i++){r-=weights[i];if(r<=0)return candidates[i];}return candidates.at(-1);
}
function setAi(s){
 if(s.year>=2052){s.flags.immortal=true;s.flags.manifested=true;s.flags.manifestedAge=20;s.kind='awakened';s.latent=null;s.power=['염동력','불로불사이며 외견은 20세에 머문다.'];s.health=Math.max(15,s.health);}
 if(s.age>=6&&!s.contacts.eddie)s.contacts.eddie={role:'eddie',name:'에드윈 (에디)',sex:'남성',joinedAge:6,bond:68,alive:true};
 if(s.contacts.eddie){s.contacts.eddie.alive=true;delete s.contacts.eddie.ended;}
 s.appearance={hair:'#f0e3cb',eyes:'#51945b',style:'side'};s.job=null;s.education='none';s.money=0;s.org=s.year>=2068?'asylum':'none';s.district=s.year>=2074?'asylum':'precapital';s.housing=place(s);
}
function nextAi(s){
 const t=setup(s),pool=A()?.episodes||[],queued=scheduled(s,pool);
 if(queued)return materialize(s,queued,'followup');
 const historical=(U()?.ai||[]).find(e=>e.year===s.year&&!t.fixed[e.id]&&s.seen[e.id]===undefined);
 if(historical)return materialize(s,historical,'fixed');
 const e=draw(s,pool);if(e)return materialize(s,e);
 const fallback=(U()?.ai||[]).filter(e=>!e.year&&s.year>=e.min&&s.year<=e.max&&(!e.when||e.when(s)));
 const backup=draw(s,fallback);if(backup)return materialize(s,backup);
 const early=[['담요 안의 세계','담요 아래에서 손을 폈다 오므린다. 복도에서 돌아온 발소리가 침대 옆에 멈춘다. 천장보다 가까운 얼굴 하나가 몸을 받쳐 든다.'],['이름을 부르는 소리','자기를 부르는 소리가 나면 고개를 돌린다. 낯선 신발 소리와 늘 찾아오는 발소리가 조금씩 달라진다. 손바닥 안의 천 끝을 놓지 않은 채 이름을 다시 듣는다.'],['침대 난간 너머','잡고 일어선 난간의 차가운 감촉이 손에 남는다. 창가까지 가려면 누군가의 팔이 필요하다. 눈앞까지 가져다준 작은 장난감보다, 그것을 가져온 사람이 나가는 문을 더 오래 본다.'],['창문의 모양','흰 종이에 창문을 그리라고 하면 네모부터 그린다. 밖의 건물보다 익숙한 것은 창틀과 커튼이다. 종이를 받으러 온 손에 색연필도 하나 쥐여 준다.'],['스스로 고른 것','침대 위에 놓인 옷 두 벌 중 하나를 가리킨다. 고른 옷을 입어도 병실은 그대로지만, 오늘 무엇을 입을지 누군가는 아이에게 먼저 물었다.'],['작은 의자를 놓을 자리','병실을 정리하던 사람이 창가의 작은 의자를 옮긴다. 아이는 조금 더 가까이 두어 달라고 한다. 침대 밖에서 함께 놀 사람이 올 때면 저만큼 떨어져 있을 필요는 없으니까.']];
 const quiet=s.age<6?early[Math.min(5,s.age)]:['병동의 짧은 기록','창밖의 빛이 침대 끝까지 옮겨 갔다. 아직 결정하지 않은 일들을 그대로 둔 채 다음 시간을 맞는다.'];
 s.pending=null;s.last={title:quiet[0],body:quiet[1],scene:'hospital',delta:{}};append(s,s.last.title,s.last.body,'hospital');return null;
}
function initAi(s,settings={}){
 const t=setup(s);s.specialRev=3;setAi(s);
 if(settings.entry==='current'){s.year=2086;s.age=54;setAi(s);s.rep=Math.max(65,s.rep);s.powerSkill=Math.max(34,s.powerSkill);t.day=1;t.slot=0;s.pending=null;}
 if(s.pending){const previous=s.pending;const historical=(U()?.ai||[]).find(e=>e.id===previous.id);if(historical){s.pending=null;materialize(s,historical,historical.year?'fixed':'episode');}else nextAi(s);}
 else if(s.age>0)nextAi(s);
 return s;
}
function initOmega(s,settings={}){
 s.specialRev=3;s.birthYear=2054;s.year=2054;s.age=0;s.name='줄리안 F. 스콧';s.sex='남성';s.surname='스콧';s.kind='human';s.appearance={hair:'#29272d',eyes:'#42434a',style:'short'};
 Object.assign(s,{health:71,mood:49,stress:36,learn:81,skill:45,care:27,independence:74,powerSkill:0,rep:0,money:0,peakMoney:0,familySupport:0,education:'none',background:'special',district:'precapital',birthDistrict:'precapital',job:null,jobLevel:0,jobYears:0,career:{},retired:false,yearIncome:0,yearCost:0,yearsWorked:0,focus:'balanced',contacts:{},former:[],flags:{},journal:[],seen:{},pending:null,ended:false,ending:null});
 s.story=null;const t=setup(s);s.omega={revision:3,phase:'human',time:'실험 이전 · 31세',chapter:'줄리안 F. 스콧',scene:'finance',hunger:12,senses:0,stealth:14,exposure:0,territory:0,control:55,patrol:0};
 if(settings.entry==='current'){
  t.cursor=O().chapters.length;s.year=2086;s.age=32;s.omega.phase='sewer';Object.assign(s.omega,{hunger:68,senses:68,stealth:72,territory:55,control:42});
  flags(s,['omegaInjected','omegaLargeBody','omegaScalesEmerging','omegaScales','omegaSpines','omegaHunger','omegaTelekinesis','omegaBlind','omegaCamouflage','omegaEscaped','omegaSewer']);
  stage(s,{phase:'sewer',time:'2086 · 지하 생활',chapter:'하수도의 맨 이터',scene:'under'});
  append(s,'이전 신원: 줄리안 F. 스콧','31세, 180cm, 71kg은 인간이던 시절의 기록이다. 도박으로 모든 것을 잃고 원형 인자 이식 실험에 지원했다. 현재의 연령과 체중, 탈출의 정확한 시점은 기록되지 않았다.','memory','',{}, {milestone:true});nextOmega(s);
 }else nextOmega(s);
 return s;
}
function nextOmega(s){
 const t=setup(s),data=O(),queued=scheduled(s,data.encounters||[]);if(queued)return materialize(s,queued,'followup');
 if(t.cursor<data.chapters.length){const e=data.chapters[t.cursor++];return materialize(s,e,'chapter');}
 s.omega.patrol++;stage(s,{phase:'sewer',time:'2086 · 지하 생활 '+s.omega.patrol+'번째 기록',chapter:'하수도의 맨 이터',scene:'under'});
 const e=draw(s,data.encounters||[]);if(e)return materialize(s,e);throw Error('Omega encounters are unavailable');
}
function routine(s){
 if(s.scenario==='one'){
  apply(s,{health:-.4,stress:.5,mood:-.2});
  const map={health:{health:2.6,stress:-2.5},bond:{mood:1.7,stress:-1},public:{rep:.8,mood:.7,stress:.6},independence:{independence:1.3,stress:.5},power:{powerSkill:1.4,health:-.3},balanced:{health:.8,stress:-.9}};
  apply(s,map[s.focus]||map.balanced);if(s.focus==='bond'&&s.contacts.eddie)s.contacts.eddie.bond=clamp(s.contacts.eddie.bond+.6);setAi(s);
 }else if(s.omega.phase!=='human'){
  const o=s.omega;o.hunger=clamp(o.hunger+(s.flags.omegaHunger?3.4:1));o.exposure=clamp(o.exposure-1.5);o.control=clamp(o.control-(o.hunger>75?1.6:.25));
  const map={health:{health:2,stress:-2},memory:{learn:1.4,mood:.3},adapt:{skill:1.6},independence:{independence:1.4,stress:-.5},balanced:{health:.4,stress:-.4}};apply(s,map[s.focus]||map.balanced);
  if(s.focus==='hunt'){o.hunger=clamp(o.hunger-5);o.exposure=clamp(o.exposure+2);}if(s.focus==='stealth'){o.stealth=clamp(o.stealth+1.5);o.exposure=clamp(o.exposure-2.5);}if(s.focus==='senses')o.senses=clamp(o.senses+1.5);s.health=Math.max(10,s.health);
 }
}
function advance(s){
 if(!s||s.ended||s.pending)return false;const t=setup(s),b=snap(s);t.step++;s.turns++;
 if(s.scenario==='one'){
  if(t.queue.length){t.beat=(t.beat||1)+1;}
  else {t.beat=1;if(s.age<7){s.age++;s.year=s.birthYear+s.age;t.slot=0;}
   else if(s.year<2086){t.slot++;if(t.slot>=4){t.slot=0;s.age++;s.year=s.birthYear+s.age;}}
   else {t.day++;if(t.day>365){t.day=1;s.age++;s.year=s.birthYear+s.age;}}}
  if(s.year>=2138){s.ended=true;s.pending=null;s.ending={cause:'가상 관찰 기록 종료 · 불로불사 상태로 생존',year:s.year,age:s.age};s.last={title:'기록 밖에서도 이어지는 삶',body:'종이 위의 연도는 바뀌었고, 스무 살의 얼굴은 그대로였다. 여기서 한 권의 기록을 닫는다. 아이의 삶과 에디와의 인연은 이 결말 뒤에서도 이어진다.',scene:'memory',delta:{}};append(s,s.last.title,s.last.body,'memory','',{}, {milestone:true});return true;}
  routine(s);nextAi(s);
 }else{routine(s);nextOmega(s);}
 s.last.delta=delta(s,b);return true;
}
function choose(s,index){
 if(!s||s.ended||!s.pending||!Number.isInteger(index)||!s.pending.options[index])return false;
 const e=s.pending,o=e.options[index],b=snap(s),t=setup(s);s.pending=null;apply(s,o.d);flags(s,o.flags);if(o.flag)s.flags[o.flag]=true;
 if(s.omega)for(const [k,v] of Object.entries(o.od||{}))if(OK.includes(k)&&Number.isFinite(v))s.omega[k]=clamp(s.omega[k]+v);
 if(o.rel){const [who,n]=o.rel,c=s.contacts[who];if(c)c.bond=clamp(c.bond+n);}
 if(o.next){const ids=Array.isArray(o.next)?o.next:[o.next];for(const id of ids)if(!t.queue.includes(id))t.queue.push(id);}
 const d=delta(s,b);s.seen[e.id]=s.age;s.turns++;t.choices++;
 const memory={id:o.id||e.id+':'+index,text:o.text,title:e.title,step:t.step,flags:Array.isArray(o.flags)?o.flags.slice():Object.keys(o.flags||{})};t.memories.push(memory);if(t.memories.length>32)t.memories.shift();
 append(s,e.title,o.outcome,e.scene,o.text,d,{eventId:e.id,branch:o.id||index,signature:e.signature,situation:e.body,milestone:e.storyType==='chapter'||e.storyType==='fixed',chapter:e.chapter});
 s.last={eventId:e.id,title:e.title,body:o.outcome,scene:e.scene,delta:d,choice:o.text,chapter:e.chapter,followup:!!o.next};
 if(s.scenario==='one')setAi(s);else{stage(s,{phase:s.omega.phase});s.health=Math.max(10,s.health);}
 return true;
}
function stamp(s){
 if(s.scenario==='omega')return s.omega?.time||'변이 이후 · 시점 미상';
 if(s.scenario==='one'&&s.story)return s.year+'년 · '+(s.year<2086?['봄','여름','가을','겨울'][s.story.slot%4]:'병동 일지 '+s.story.day+'일째')+((s.story.beat||1)>1?' · 이어지는 장면 '+s.story.beat:'');
 return s.year+'년 · '+s.age+'세';
}
function ageLabel(s){return s.scenario==='omega'?(s.omega?.phase==='human'?'인간 시절 · 31세':'현재 연령 미상'):s.age+'세'+(s.flags.immortal?' · 외견 20세':'');}
function place(s){
 if(s.scenario==='omega'){const o=s.omega||{};return o.phase==='human'?(o.scene==='casino'?'카지노':o.scene==='motel'?'외곽의 모텔':'줄리안의 인간 시절'):o.phase==='sewer'?'크로스 시티 지하 하수도':o.phase==='escape'?'연구시설 밖 · 정확한 시점 미상':'어사일럼 실험·격리시설';}
 return s.year<2052?'어사일럼 제약 · 치료 병동':s.year<2068?'발현 관찰 병동':s.year<2074?'어사일럼 연구·의료시설':'어사일럼 특수 병동';
}
function scene(s){return s.scenario==='omega'?(s.omega?.scene||'under'):'hospital';}
function status(s){return s.scenario==='omega'?(s.omega?.phase==='human'?'JULIAN F. SCOTT · 금융권 종사자':s.flags.omegaSewer?'MAN EATER · 최초의 뮤턴트':'OMEGA · 원형 인자 이식 실험체'):s.year<2050?'치료 병동의 아이':s.year<2052?'어사일럼 제약의 광고 모델':'THE ONE · 인류 최초의 사이킥';}
function metricLabels(s){return s.scenario==='omega'?{health:'신체 안정',stress:'분노·긴장',learn:'줄리안의 기억',skill:'신체 적응',independence:'자아·독립성',...OL}:{health:'신체 안정',mood:'기분',stress:'두통·긴장',learn:'자기 이해',rep:'대중의 관심',care:'유대와 공감',independence:'자율성',powerSkill:'염동력 제어'};}
function metrics(s,all=false){const labels=metricLabels(s),keys=s.scenario==='omega'?(s.omega?.phase==='human'?['health','stress','learn','independence']:all?Object.keys(labels):['hunger','control','senses','exposure','stealth','learn']):all?Object.keys(labels):['health','stress','independence','rep',...(s.year>=2052?['powerSkill']:[])];return keys.map(k=>({key:k,label:labels[k],value:OK.includes(k)?s.omega?.[k]||0:s[k]||0,bad:['stress','hunger','exposure'].includes(k)}));}
function focuses(s){
 if(s.scenario!=='omega')return null;
 if(s.omega?.phase==='human')return [['balanced','눈앞의 상황을 살핀다','상대가 내놓은 말과 조건을 듣는다.'],['memory','이전 선택을 되짚는다','잃은 것과 같은 실수를 반복할 이유를 생각한다.'],['independence','자신의 판단을 밀고 나간다','스스로 결정하고 있다는 감각을 놓지 않는다.']];
 const list=[['balanced','몸과 기억을 붙든다','이동 중의 긴장을 조금씩 가라앉힌다.'],['memory','줄리안의 기억을 되짚는다','이름과 이전의 삶을 잊지 않으려 한다.'],['hunt','먹을 것을 찾는다','허기를 줄이지만 움직인 흔적을 남길 수 있다.'],['stealth','발각을 피한다','긴 몸을 숨길 경로를 고른다.'],['senses','열과 메아리를 구분한다','보이지 않는 공간에 천천히 익숙해진다.'],['health','몸을 추스른다','움직임을 줄이고 안정을 되찾는다.']];
 return ['escape','sewer'].includes(s.omega?.phase)?list:list.filter(x=>!['hunt','stealth'].includes(x[0]));
}
function progress(s){const t=setup(s);return s.scenario==='omega'?{label:t.cursor<O().chapters.length?'줄리안에서 맨 이터까지':'2086 · 하수도의 기록',done:Math.min(t.cursor,O().chapters.length),total:O().chapters.length,detail:s.omega.chapter||''}:{label:s.year<2052?'최초 각성 이전':s.year<2086?'각성 이후의 기록':'어사일럼 병동의 나날',done:t.choices,total:null,detail:t.queue.length?'앞선 선택에서 이어질 일이 남아 있다.':'지난 행동과 관계가 다음 장면에 남는다.'};}
function summary(s){const p=progress(s);return ['[CITYNET / CHARACTER CAMPAIGN 3]',s.name+' · '+status(s),stamp(s)+' / '+ageLabel(s),'현재: '+place(s),...(s.scenario==='omega'?['인간 시절: 줄리안 F. 스콧 · 남성 · 31세 · 180cm · 71kg',(s.omega?.phase==='human'?'현재 신체: 31세 · 180cm · 71kg':!s.flags.omegaSpines?'변이 이후 프로필: 체고 1.8m · 몸길이 8m · 직립 4.5m · 체중 미상':'현재 신체: 체고 1.8m · 몸길이 8m · 직립 4.5m · 체중 미상')]:[]),...metrics(s,true).map(m=>m.label+' '+Math.round(m.value)+' / 100'),...(s.contacts.eddie?['에디와의 유대 '+Math.round(s.contacts.eddie.bond)+' / 100']:[]),'플레이한 선택: '+s.story.choices+'회',p.label,'',s.last.body,'','원본 프로필과 세계관을 바탕으로 한 가상 분기. 선택 결과와 미공개 사건의 세부 전개는 게임 각색.'].join('\n');}
function upgrade(s){
 if(!s||!['one','omega'].includes(s.scenario))return s;
 window.CityLifeNarrative?.refresh(s);
 if(s.scenario==='one'){if(s.specialRev!==3){setup(s);s.specialRev=3;setAi(s);if(s.ended){s.pending=null;s.flags.storyUpdated=true;return s;}const fixed=(U()?.ai||[]).find(e=>e.id===s.pending?.id&&e.year);if(fixed)materialize(s,fixed,'fixed');else {s.pending=null;nextAi(s);}s.flags.storyUpdated=true;}return s;}
 if(s.specialRev===3&&s.omega?.revision===3){setup(s);return s;}
 if(s.ended){setup(s);s.specialRev=3;s.omega={revision:3,phase:'sewer',time:'이전 관찰 기록 · '+s.year+'년',chapter:'종료된 기록',scene:'under',hunger:65,senses:s.skill||50,stealth:50,exposure:0,territory:50,control:50,patrol:0};s.flags.omegaSpines=true;s.flags.storyUpdated=true;s.pending=null;return s;}
 const old=JSON.parse(JSON.stringify(s));initOmega(s,{entry:old.year>=2086?'current':'beginning'});s.previousCampaign=old;s.flags.storyUpdated=true;s.flags.omegaRestarted=old.year<2086;return s;
}
function autoChoice(s){
 if(!s.pending)return 0;let best=0,score=-Infinity;
 s.pending.options.forEach((o,i)=>{let n=rand(s)*5;for(const [k,v] of Object.entries(o.d||{}))n+=v*(k==='stress'?-.3:k==='health'?.25:k==='independence'?.22:.12);for(const [k,v] of Object.entries(o.od||{}))n+=v*(k==='hunger'||k==='exposure'?-.4:.2);if(s.focus==='bond'&&o.rel?.[0]==='eddie')n+=o.rel[1];if(s.focus==='memory')n+=(o.d?.learn||0);if(s.focus==='hunt')n-=(o.od?.hunger||0);if(s.focus==='independence')n+=(o.d?.independence||0);if(n>score){score=n;best=i;}});return best;
}
function decorate(s,e){
 if(!e||e.storyDecorated||['one','omega'].includes(s.scenario))return e;const t=setup(s),pool=genericPlaces[e.scene]||genericPlaces[e.scene==='tower'?'office':'home'],opening=pick(s,pool),past=t.memories.at(-1);
 if(window.CityLifeOrdinary)e=window.CityLifeOrdinary.decorate(s,e);
 else e.body=opening+'\n\n'+e.body+(past&&rand(s)<.35?'\n\n지난번 '+past.text.replace(/[.!?。]$/,'')+' 쪽을 택했던 일이 이번 판단에도 남아 있다.':'');
 window.CityLifeNarrative?.enrich(s,e);
 e.storyDecorated=true;e.stamp=stamp(s);e.signature=e.id+':'+hash(opening+':'+(past?.id||''));e.options=e.options.map((o,i)=>({...o,id:o.id||e.id+'_'+i,meta:o.meta||'',outcome:o.outcome}));return e;
}
function recordOrdinary(s,event,o){window.CityLifeOrdinary?.afterChoice(s,event,o);const t=setup(s);t.choices++;t.memories.push({id:o.id||event.id,text:o.text,title:event.title,step:t.step++});if(t.memories.length>24)t.memories.shift();}
function stats(){const ai=A()?.episodes||[],om=O()?.chapters||[],oe=O()?.encounters||[];let combinations=0;for(const e of ai){const opens=e.contexts?.length||A()?.locations?.[e.scene]?.length||1;const sounds=e.sensory?.length||A()?.atmospheres?.[e.scene]?.length||1;const ps=e.pressures?.length||(A()?.pressures||[]).filter(p=>!p.scenes||p.scenes.includes(e.scene)).length||1;combinations+=opens*sounds*ps*(e.options?.length||0);}for(const e of oe)combinations+=sewerOpen.length*sewerSense.length*(e.options?.length||0);return {authoredScenes:ai.length+om.length+oe.length,authoredChoices:[...ai,...om,...oe].reduce((n,e)=>n+(e.options?.length||0),0),contextChoiceCombinations:combinations,aiScenes:ai.length,omegaChapters:om.length,omegaEncounters:oe.length};}
window.CityLifeStory={revision:3,initAi,initOmega,advance,choose,stamp,ageLabel,place,scene,status,metricLabels,metrics,focuses,progress,summary,upgrade,autoChoice,decorate,recordOrdinary,stats,setup};
})();
