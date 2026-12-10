/* CITYNET / ONE LIFE : CROSS CITY — independent browser simulation engine + UI. */
(function(){
'use strict';
const D=window.CityLifeData,U=window.CityLifeUnique,S=window.CityLifeStory;if(!D||!U||!S)return;
const ID='city-life',KEY='citynet.city-life.v1',ARCHIVE='citynet.city-life.archive.v1',VERSION=1;
const statKeys=['health','mood','stress','learn','skill','rep','care','independence','powerSkill'];
const clamp=(n,a=0,b=100)=>Math.min(b,Math.max(a,n));
const whole=n=>Math.round(n);
const money=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const getJob=id=>D.jobs.find(j=>j.id===id);
const preDistrict={id:'precapital',name:'수도 개방 이전 생활권',cost:1,quality:0,scene:'home',desc:'크로스 시티가 아직 존재하지 않는 시기의 일반 도시 생활권. 2074년에는 새 수도로 이동하는 게임 경로입니다.'};
const district=id=>id==='precapital'?preDistrict:D.districts.find(d=>d.id===id)||D.districts[0];
const route=id=>D.scenarios.find(x=>x.id===id)||D.scenarios[0];
const routeName=s=>route(s.scenario).name;
const isUnique=s=>s.scenario==='one'||s.scenario==='omega';
const isOmega=s=>s.scenario==='omega';
const ageLabel=s=>isUnique(s)&&s.specialRev===3?S.ageLabel(s):isOmega(s)?'현재 연령 미상':s.age+'세'+(s.flags?.immortal?' (외견 20세)':'');
const timeLabel=s=>isUnique(s)&&s.specialRev===3?S.stamp(s):s.year+'년 · '+ageLabel(s);
const recordLabel=(s,r)=>r.stamp||r.year+'년 · '+(isOmega(s)?'이전 기록':r.age+'세');
const uniqueScene=s=>s.specialRev===3?S.scene(s):s.scenario==='one'?'hospital':s.year<2074?'containment':'under';
const uniquePlace=s=>s.specialRev===3?S.place(s):s.scenario==='one'?(s.year<2052?'치료 병동 · 어사일럼 제약':s.year<2068?'사이킥 발현 관찰 병동':s.year<2074?'어사일럼 연구·의료시설':'어사일럼 특수 병동'):'오메가의 이전 기록';
const uniqueStatus=s=>s.specialRev===3?S.status(s):s.scenario==='one'?(s.year<2050?'불치병을 앓는 아이':s.year<2052?'어사일럼 제약의 광고 모델':'THE ONE · 인류 최초의 사이킥'):'OMEGA · 인류 최초의 뮤턴트';
const uniqueStatNames=s=>isOmega(s)?{health:'신체 안정도',mood:'정서적 여유',stress:'분노·긴장',learn:'기억·자기 인식',skill:'변이 신체 적응',care:'타자와의 연결',independence:'자아·독립성'}:{health:'신체 안정도',mood:'기분',stress:'두통·긴장',learn:'자신에 대한 이해',rep:'대중의 관심',care:'유대와 공감',independence:'자율성',powerSkill:'염동력 제어'};
const uniqueFocuses=s=>isOmega(s)?[['balanced','현재의 몸으로 살아간다','평소의 상태를 유지한다.'],['health','신체 안정','변화된 몸의 부담을 줄인다.'],['memory','기억을 간직한다','이전과 이후의 자아를 기억한다.'],['adapt','변이 신체 적응','낯선 감각과 몸에 익숙해진다.'],['independence','자신만의 거리','타인과 자신 사이의 거리를 정한다.']]:[['balanced','병동의 하루','치료와 자신만의 일상을 이어 간다.'],['health','두통과 신체 안정','휴식과 몸의 상태를 우선한다.'],['bond','에디와의 시간','오래된 인연을 돌본다.'],['public','취향과 대중의 관심','좋아하는 옷, 사진, 팬과의 관계를 생각한다.'],['independence','외출과 자율성','자신의 의견과 바람을 표현한다.'],['power','염동력 제어','발현 이후 능력과 몸의 관계를 살핀다.']];
const labelsFor=s=>isUnique(s)?s.specialRev===3?S.metricLabels(s):uniqueStatNames(s):D.statLabels;
const hairColors=[['random','무작위'],['#29272d','흑발'],['#5a3c2c','짙은 갈색'],['#8a583e','갈색'],['#c49a55','금발'],['#f0e3cb','백금발'],['#d7dce5','은발'],['#a74c40','적발'],['#653f84','보라'],['#355d9a','청색'],['#437e70','청록'],['#db8eb1','분홍'],['#eff1e9','백발']];
const eyeColors=[['random','무작위'],['#242630','흑안'],['#68462f','갈안'],['#b17b3d','호박색'],['#51945b','녹안'],['#4e7fc5','벽안'],['#858a9b','회안'],['#a44349','적안'],['#8055b1','자안'],['#d2b45c','금안'],['#48a7a3','청록안']];
const hairStyles=[['random','무작위'],['short','짧은 단정한 머리'],['bob','단발'],['long','긴 생머리'],['pony','포니테일'],['twin','트윈테일'],['side','한쪽 눈 덮은 앞머리'],['wave','웨이브'],['crop','스포츠 머리']];
const allowed=(list,v)=>list.some(x=>x[0]===v&&v!=='random')?v:null;
const actualAge=s=>isOmega(s)?30:s.scenario==='one'&&s.flags?.immortal?Math.min(s.age,20):s.age;
const jobYear=j=>j.year||(j.org==='enterprise'||j.org==='velvet'?2074:0);
function routeAppearance(s,settings){
 const a=settings.appearance||{},p=route(s.scenario),randomItem=list=>list[1+Math.floor(rand(s)*(list.length-1))][0];
 return {hair:allowed(hairColors,a.hair)||(p.id==='one'?'#f0e3cb':p.id==='omega'?'#29272d':randomItem(hairColors)),eyes:allowed(eyeColors,a.eyes)||(p.id==='one'?'#51945b':randomItem(eyeColors)),style:allowed(hairStyles,a.style)||(p.id==='one'?'twin':randomItem(hairStyles))};
}
const background=id=>D.backgrounds.find(d=>d.id===id)||D.backgrounds[0];
const kindName=k=>k==='awakened'?'각성자':k==='mutant'?'뮤턴트':'비각성자';
const eduNames={none:'미취학',school:'일반 학교',college:'고등교육 과정',vocational:'직업교육 과정',work:'학교 졸업',gap:'진로 탐색',graduate:'고등교육 수료',certified:'직업교육 수료',advanced:'전문·심화교육'};
const roleNames={guardian:'보호자',sibling:'형제·자매',friend:'친구',mentor:'멘토',colleague:'동료',partner:'연인·배우자',child:'자녀'};
const focuses=[
 ['balanced','균형 있는 생활','특별한 우선순위 없이 한 해를 보냅니다.'],
 ['health','건강과 휴식','건강 회복, 스트레스 완화. 시간과 일부 생활비가 들어갑니다.'],
 ['study','학업과 탐구','학업·지식 성장, 소폭의 피로와 비용.'],
 ['skill','전문성과 능력','실무와 능력 숙련 성장, 소폭의 피로.'],
 ['social','관계와 문화','행복·공감·관계 개선, 소액 지출.'],
 ['saving','저축과 생활 안정','불필요한 지출 절감. 여가에 제약이 생길 수 있습니다.'],
 ['career','진로와 이직','성인이라면 다음 해 채용 기회를 우선 확인합니다.']
];
function rand(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
const chance=(s,p)=>rand(s)<p;
const int=(s,a,b)=>a+Math.floor(rand(s)*(b-a+1));
const pick=(s,a)=>a[int(s,0,a.length-1)];
function weighted(s,a,fn){if(!a.length)return null;const ws=a.map(x=>Math.max(0,fn(x))),total=ws.reduce((n,v)=>n+v,0);if(total===0)return pick(s,a);let v=rand(s)*total;for(let i=0;i<a.length;i++){v-=ws[i];if(v<0)return a[i]}return a[a.length-1]}
function name(s,sex=null,surname=null){return (surname||pick(s,D.names.surnames))+' '+pick(s,(sex|| (chance(s,.5)?'여성':'남성'))==='여성'?D.names.female:D.names.male)}
function newContact(s,role){
 const base=role==='guardian'?int(s,24,42):role==='sibling'?int(s,0,8):role==='mentor'?Math.max(s.age+int(s,10,27),20):role==='child'?0:Math.max(0,s.age+int(s,-(role==='friend'&&s.age<9?1:4),role==='colleague'?10:4));
 const sex=chance(s,.5)?'여성':'남성';
 const existing=Object.values(s.contacts).map(c=>c.name);
 let n=name(s,sex,role==='guardian'||role==='child'||role==='sibling'?s.surname:null);
 for(let i=0;i<10&&existing.includes(n);i++)n=name(s,sex);
 return {role,name:n,sex,born:s.year-base,joinedAge:s.age,bond:role==='guardian'?clamp(s.familySupport+15):role==='child'?72:role==='sibling'?64:role==='partner'?60:role==='friend'?55:50,alive:true};
}
function ensureContact(s,role){if(!roleNames[role])return;if(!s.contacts[role]||!s.contacts[role].alive||s.contacts[role].ended){if(s.contacts[role])s.former.push({...s.contacts[role]});s.contacts[role]=newContact(s,role)}}
function contactText(s,role){const c=s.contacts[role];return c?c.name:roleNames[role]||'가까운 사람'}
function log(s,title,body,scene='home',choice='',delta={},extra={}){
 s.journal.push({year:s.year,age:s.age,title,body,scene,choice,delta,...extra});if(s.journal.length>400)s.journal.splice(1,1);
}
function add(s,d){
 for(const [k,v] of Object.entries(d||{})){
 if(!Number.isFinite(v))continue;
 if(k==='money')s.money=clamp(whole(s.money+v),-250000,50000000);
 else if(statKeys.includes(k))s[k]=clamp(s[k]+v);
 }
}
function snapshot(s){return Object.fromEntries([...statKeys,'money'].map(k=>[k,s[k]]))}
function diff(s,b){return Object.fromEntries([...statKeys,'money'].map(k=>[k,whole(s[k]-b[k])]).filter(([k,v])=>v!==0))}
function phase(age){return age<6?'유아기':age<13?'아동기':age<18?'청소년기':age<30?'청년기':age<60?'성인기':age<75?'중장년·은퇴기':'노년기'}
function availableJob(s,j){return !isUnique(s)&&s.age>=18&&s.age<76&&s.year>=jobYear(j)&&s.skill>=j.skill&&s.learn>=j.learn&&(!j.kind||s.kind===j.kind)&&(!j.sex||s.sex===j.sex)&&(!j.cash||s.money>=j.cash)}
function jobReason(s,j){const x=[];if(s.age<18)x.push('만 18세 이후');if(s.age>=76)x.push('게임 내 채용 연령 범위');if(s.year<jobYear(j))x.push(jobYear(j)+'년 이후 (게임 기준)');if(s.skill<j.skill)x.push('실무 '+j.skill);if(s.learn<j.learn)x.push('학업 '+j.learn);if(j.kind&&j.kind!==s.kind)x.push(kindName(j.kind));if(j.sex&&j.sex!==s.sex)x.push(j.sex+' 특수전력 조건');if(j.cash&&s.money<j.cash)x.push('자산 '+money(j.cash));return x.join(' · ')}
function wage(s){const j=getJob(s.job);return !j||s.retired?0:whole(j.pay*(1+Math.max(0,s.jobLevel-1)*.17)*(s.kind==='mutant'&&j.org==='none'?.95:1))}
function uniqueContact(s){
 if(s.scenario!=='one'||s.age<6||s.contacts.eddie)return;
 s.contacts.eddie={role:'eddie',name:'에드윈 (에디)',sex:'남성',joinedAge:6,bond:68,alive:true};
}
function uniqueStage(s){
 if(s.scenario==='one'){
  uniqueContact(s);
  if(s.year>=2052){s.kind='awakened';s.flags.immortal=true;s.flags.manifested=true;s.flags.manifestedAge=20;s.latent=null;s.power=['염동력','인류 최초의 사이킥. 불로불사이며 외견은 20세에 머문다.'];if(s.powerSkill<4)s.powerSkill=4;}
  if(s.year>=2068)s.org='asylum';
  if(s.year>=2074)s.district='asylum';
  if(s.year>=2086)s.appearance.style='side';
 }else{
  s.kind='mutant';s.flags.manifested=true;s.latent=null;s.power=null;s.mutation='검은 비늘과 가시, 뒤틀린 골격, 변형된 치아와 성대';
  s.district=s.year>=2081?'under':s.year>=2074?'outer':'precapital';s.org='none';
 }
 s.housing=uniquePlace(s);
}
function uniqueEvent(s){
 const all=s.scenario==='one'?U.ai:U.omega;
 const e=all.find(x=>x.year===s.year&&s.seen[x.id]===undefined);
 if(e)return {id:e.id,title:e.title,body:e.body,scene:e.scene,options:e.options,token:s.year+':'+e.id+':'+s.turns};
 const candidates=all.filter(x=>!x.year&&s.year>=x.min&&s.year<=x.max&&(!x.when||x.when(s))&&(s.seen[x.id]===undefined||x.repeat&&s.age-s.seen[x.id]>=x.repeat));
 if(!candidates.length)return null;
 const next=weighted(s,candidates,x=>x.weight*(s.seen[x.id]===undefined?2:1));
 return {id:next.id,title:next.title,body:next.body,scene:s.scenario==='omega'&&next.scene==='under'&&s.year<2081?uniqueScene(s):next.scene,options:next.options,token:s.year+':'+next.id+':'+s.turns};
}
function uniqueInit(s,settings){
 const ai=s.scenario==='one';
 s.specialRev=1;s.birthYear=ai?2032:2054;s.age=ai&&settings.entry==='milestone'?20:0;s.year=s.birthYear+s.age;
 s.name=ai?'아이 (Ai)':'오메가 (Omega)';s.sex=ai?'여성':'남성';s.surname='';s.kind=ai?'human':'mutant';
 s.appearance=ai?{hair:'#f0e3cb',eyes:'#51945b',style:'twin'}:{hair:'#29272d',eyes:'#a44349',style:'crop'};
 s.health=ai?57:44;s.mood=ai?70:22;s.stress=ai?32:70;s.learn=ai?20:58;s.skill=ai?0:18;s.rep=ai?0:0;s.care=ai?60:25;s.independence=ai?42:68;s.powerSkill=0;
 s.money=0;s.peakMoney=0;s.familySupport=0;s.education='none';s.background='special';s.district=s.birthDistrict='precapital';s.job=null;s.jobLevel=0;s.jobYears=0;s.career={};s.retired=false;s.yearIncome=0;s.yearCost=0;s.yearsWorked=0;s.focus='balanced';s.contacts={};s.former=[];s.flags={};s.journal=[];s.seen={};
 uniqueStage(s);
 const intro=ai?'2032년, 아이가 태어났다. 어린 시절부터 불치병과 반복되는 두통을 안고 살아간다. 어사일럼 제약과 에드윈, 그리고 최초의 각성에 이르는 삶은 무작위 시민의 경력으로 대체되지 않는다.':'2054년, 원형 인자 이식 실험 이후 최초의 남성 괴이화 개체 오메가의 기록이 열린다. 인간으로서의 과거는 기억에만 남아 있으며 출생 연도와 실제 나이는 미공개다.';
 const startAge=s.age,startYear=s.year;s.age=0;s.year=s.birthYear;log(s,ai?'아이의 탄생':'최초 괴이화 개체의 기록 시작',intro,ai?'hospital':'containment','',{}, {milestone:true});s.age=startAge;s.year=startYear;
 if(ai&&s.year===2052){
  s.rep=45;s.mood=72;s.flags.aiChildBond=true;s.flags.aiLikesStage=true;
  for(const [year,title,body] of [[2038,'소아병동에서의 인연','어린 시절 에드윈과 만났다. 서로의 정확한 첫 만남 연도는 게임의 가상 배치다.'],[2050,'어사일럼 제약 광고 모델','각성 이전 치료제와 인연을 맺고 광고 모델로 활동했다. 구체적인 시작 연도는 게임의 배치다.']]){
   s.year=year;s.age=year-2032;log(s,title,body,year===2050?'media':'hospital','',{}, {milestone:true});
  }
  s.age=startAge;s.year=startYear;
 }
 if(D.history[s.year]){const [t,b]=D.history[s.year];log(s,t,b,uniqueScene(s),'',{}, {history:true,milestone:true})}
 const first=s.scenario==='one'&&s.age===0?null:uniqueEvent(s);
 s.pending=first;s.last=first?{title:first.title,body:first.body,scene:first.scene,delta:{}}:{title:'2032 · 아이의 첫 기록',body:intro,scene:'hospital',delta:{}};
 return s;
}
function uniqueRoutine(s){
 const b=snapshot(s);uniqueStage(s);
 if(s.scenario==='one'){
  add(s,{health:s.year<2052?-1.2:-.9,stress:1.5,mood:-.6});if(s.year>=2052){add(s,{powerSkill:.7});if(chance(s,.35))add(s,{health:-4,stress:5});}
  if(s.focus==='health')add(s,{health:8,stress:-8});
  else if(s.focus==='bond'){if(s.contacts.eddie)applyRel(s,['eddie',3]);add(s,{mood:5,stress:-3});}
  else if(s.focus==='public')add(s,{mood:4,rep:s.year>=2050?4:0,stress:1});
  else if(s.focus==='independence')add(s,{independence:5,stress:1});
  else if(s.focus==='power'&&s.year>=2052)add(s,{powerSkill:5,health:-1,stress:1});
  else add(s,{mood:2,stress:-2,health:1});
  if(s.flags.immortal)s.health=Math.max(15,s.health);
 }else{
  add(s,{health:-.8,stress:1.1,skill:.8});if(chance(s,.26))add(s,{health:-3,stress:4});
  if(s.focus==='health')add(s,{health:8,stress:-7});
  else if(s.focus==='memory')add(s,{learn:5,mood:1});
  else if(s.focus==='adapt')add(s,{skill:6,health:2,stress:-2});
  else if(s.focus==='independence')add(s,{independence:5,stress:-3});
  else add(s,{health:2,stress:-2});
  s.health=Math.max(10,s.health);
 }
 return {delta:diff(s,b),notes:[]};
}
function uniqueAdvance(s){
 s.age++;s.year=s.birthYear+s.age;s.turns++;
 const routine=uniqueRoutine(s);
 if(D.history[s.year]){const [t,b]=D.history[s.year];log(s,t,b,uniqueScene(s),'',{}, {history:true,milestone:true});}
 if(s.year>=2138){
  s.ended=true;s.pending=null;s.ending={cause:s.scenario==='one'?'기록의 끝 · 불로불사 상태로 생존':'가상 관찰 기록 종료 · 이후 생사 미확정',year:s.year,age:s.age};
  const body=s.scenario==='one'?'스무 살의 얼굴은 여전히 변하지 않았다. 아이의 삶은 기록 밖에서도 계속된다.':'최초의 괴이화 이후 남겨진 기록은 여기서 멈춘다. 오메가의 실제 수명과 이후 행적은 확정하지 않는다.';
  s.last={title:'기록의 마지막 장',body,scene:'memory',delta:routine.delta};log(s,s.last.title,body,'memory','',routine.delta,{milestone:true});return true;
 }
 const e=uniqueEvent(s);s.pending=e;
 if(e){s.last={title:e.title,body:e.body,scene:e.scene,delta:routine.delta,notes:[]};}
 else{const t=s.scenario==='one'?'병동의 또 한 해':'변이 이후의 또 한 해',body=s.scenario==='one'?'치료와 병동의 일상, 익숙한 사람과의 시간이 쌓인다. 아이의 이야기는 하나의 병명으로 끝나지 않는다.':'변화한 몸과 자신만의 거리를 유지하며 한 해를 보냈다. 인간으로 되돌아가는 삶은 이 기록에 없다.';s.last={title:t,body,scene:uniqueScene(s),delta:routine.delta};log(s,t,body,s.last.scene,'',routine.delta);}
 return true;
}
function uniqueSummary(s){
 const names=uniqueStatNames(s);
 return ['[CITYNET / UNIQUE CHARACTER CAMPAIGN]',s.name+' · '+(s.scenario==='one'?'THE ONE':'OMEGA'),(s.scenario==='one'?'2032년 탄생':'2054년 변이 확인 · 실제 출생 연도 미상')+' / '+s.year+'년 · '+ageLabel(s),uniqueStatus(s),'현재: '+uniquePlace(s),...Object.entries(names).map(([k,n])=>n+' '+whole(s[k]||0)+' / 100'),...(s.contacts.eddie?['에드윈과의 유대 '+whole(s.contacts.eddie.bond)+' / 100']:[]),'주요 기억: '+badges(s).join(' / '),'',s.last.body,'※ 세계관의 고유 캐릭터를 바탕으로 한 가상 플레이. 세부 선택과 미공개 시점은 공식 확정 사항이 아니다.'].join('\n');
}
function newLife(seed,settings={}){
 const initial=(Number(seed)>>>0)||1;
 const s={v:VERSION,id:initial.toString(36),rng:initial,birthYear:2086,year:2086,age:0,sex:'',surname:'',name:'',district:'residential',birthDistrict:'residential',background:'middle',housing:'일반 아파트',familySupport:55,kind:'human',power:null,mutation:null,latent:null,health:80,mood:65,stress:10,learn:8,skill:8,rep:0,care:45,independence:20,powerSkill:0,money:0,peakMoney:0,education:'none',org:'none',job:null,jobLevel:0,jobYears:0,career:{},retired:false,focus:'balanced',flags:{},contacts:{},former:[],journal:[],seen:{},pending:null,ended:false,ending:null,gentle:settings.gentle!==false,last:{title:'',scene:'home',body:'',delta:{}},yearsWorked:0,yearIncome:0,yearCost:0,turns:0};
 const preset=route(settings.scenario);
 s.scenario=preset.id;
 if(isUnique(s)){if(isOmega(s))return S.initOmega(s,settings);return S.initAi(uniqueInit(s,{...settings,entry:settings.entry==='current'?'milestone':settings.entry}),settings);}
 s.birthYear=preset.birth??(preset.id==='history'?(settings.entry==='milestone'?2032:2052):settings.era==='random'?int(s,2074,2086):2086);s.year=s.birthYear;
 const randomSex=chance(s,.5)?'여성':'남성';s.sex=preset.sex||(['여성','남성'].includes(settings.sex)?settings.sex:randomSex);
 s.surname=pick(s,D.names.surnames);s.name=name(s,s.sex,s.surname);
 if(preset.id==='one')s.name='아이 (Ai)';if(preset.id==='omega')s.name='오메가 (Omega)';
 const customName=typeof settings.name==='string'?settings.name.trim().slice(0,32):'';if(customName)s.name=customName;
 s.appearance=routeAppearance(s,settings);
 const b=weighted(s,D.backgrounds,x=>x.weight);s.background=b.id;s.familySupport=clamp(b.support+int(s,-7,7));s.housing=b.house;
 const dis=s.birthYear<2074?preDistrict:weighted(s,D.districts,x=>x.weight*((b.id==='wealthy'||b.id==='professional')?(x.cost>1.2?2.1:.65):(b.id==='struggling'||b.id==='care')?(x.cost<1?.0+1.8:.7):1));
 s.district=s.birthDistrict=dis.id;s.money=Math.max(0,b.cash+int(s,-Math.floor(b.cash*.2),Math.floor(b.cash*.3)));s.peakMoney=s.money;
 s.health=clamp(82+b.health+dis.quality+int(s,-8,8));s.mood=clamp(55+s.familySupport*.2+int(s,-5,7));s.learn=clamp(8+b.edu+int(s,0,7));s.skill=int(s,4,11);s.care=int(s,34,58);s.independence=int(s,10,30);
 s.contacts.guardian=newContact(s,'guardian');if(chance(s,.37))s.contacts.sibling=newContact(s,'sibling');
 // Fictional gameplay rates, not official incidence or real-world probabilities. Manifestation is not chosen by player.
 const p=rand(s),aw=s.sex==='여성'?.28:.15,mut=s.sex==='여성'?.055:.21;
 if(p<aw)s.latent={kind:'awakened',age:chance(s,.82)?int(s,9,25):int(s,26,55)};
 else if(p<aw+mut)s.latent={kind:'mutant',age:chance(s,.8)?int(s,10,29):int(s,30,58)};
 if(chance(s,.07)){s.flags.earlyCare=true;s.health=clamp(s.health-14)}
 if(s.latent){const first=s.latent.kind==='mutant'?2055:s.sex==='남성'?2061:2053;s.latent.age=Math.max(s.latent.age,first-s.birthYear)}
 if(preset.id==='one'){s.latent={kind:'awakened',age:20};s.flags.earlyCare=true;s.health=Math.min(65,s.health)}
 if(preset.id==='omega')s.latent={kind:'mutant',age:25};
 if(preset.id==='angel')s.latent={kind:'awakened',age:18};
 if(preset.id==='slayer')s.latent={kind:'mutant',age:16};
 const body=s.name+'의 첫 기록이 생성되었다. '+dis.name+'에서 '+b.name+'의 아이로 태어났다. '+b.desc+(s.flags.earlyCare?' 출생 이후 정기적인 건강 관리가 필요하다.':'')+' 출생 당시 사이킥 발현 여부는 알려지지 않았다.';
 log(s,'탄생',body,'birth','',{}, {milestone:true});
 s.last={title:'탄생 · 새로운 생애 기록',body,scene:'birth',delta:{}};
 if(D.history[s.year]){const [t,h]=D.history[s.year];log(s,t,h,'city','',{}, {history:true,milestone:true})}
 if(preset.id==='history'&&settings.entry!=='milestone'){const e=historicalEvent(s);if(e){s.pending=e;s.last={title:e.title,body:e.body,scene:e.scene,delta:{}}}}
 if(settings.entry==='milestone'&&preset.id!=='ordinary'){
  const target=preset.age;
  for(let i=1;i<=target;i++){s.age=i;s.year=s.birthYear+i;relocateCapital(s);yearRoutine(s);if(D.history[s.year]){const [t,h]=D.history[s.year];log(s,t,h,'city','',{}, {history:true,milestone:true})}}
  s.education='work';s.learn=Math.max(s.learn,42);s.skill=Math.max(s.skill,38);s.health=Math.max(s.health,55);
  if(s.latent&&s.latent.age<target&&preset.id!=='one'&&preset.id!=='omega'){const age=s.age,year=s.year;s.age=s.latent.age;s.year=s.birthYear+s.age;awakening(s);s.age=age;s.year=year;s.journal.sort((a,b)=>a.year-b.year)}
  log(s,'주요 시점부터 시작','탄생 이후 '+target+'년은 배경으로 요약되었다. 지금부터 직접 선택한다.','memory','',{}, {milestone:true});
  const e=specialEvent(s)||((s.latent&&s.latent.age<=s.age)?awakening(s):null)||historicalEvent(s);
  if(e){s.pending=e;s.last={title:e.title,body:e.body,scene:e.scene,delta:{}}}
  else s.last={title:s.year+'년 · 시대의 첫 장',body:'스무 살부터 직접 살아가는 기록이 시작된다. 지나온 시기는 배경으로 정리되었다.',scene:'home',delta:{}};
 }
 if(s.pending){s.pending=S.decorate(s,s.pending);s.last.body=s.pending.body;}
 return s;
}
function jsonGet(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback}catch{return fallback}}
function jsonSet(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function save(s){return jsonSet(KEY,s)}
function validLife(s){return !!s&&s.v===VERSION&&typeof s.name==='string'&&Number.isInteger(s.age)&&s.age>=0&&s.age<=110&&Number.isInteger(s.year)&&s.year===s.birthYear+s.age&&Array.isArray(s.journal)&&s.flags&&s.contacts&&s.career&&typeof s.rng==='number'&&typeof s.money==='number'&&(!s.pending||Array.isArray(s.pending.options))}
function load(){const s=jsonGet(KEY,null);if(!validLife(s))return null;if(isUnique(s)&&s.specialRev!==3){const copy=JSON.parse(JSON.stringify(s));jsonSet('citynet.city-life.legacy-special.v3',copy);S.upgrade(s);if(!s.previousCampaign)s.previousCampaign=copy;}else if(isUnique(s))S.upgrade(s);window.CityLifeNarrative?.refresh(s);return s}
function archive(){const a=jsonGet(ARCHIVE,[]);return Array.isArray(a)?a.filter(validLife).slice(0,12):[]}
function archiveLife(s){if(!s.ended)return;const a=archive().filter(x=>x.id!==s.id);jsonSet(ARCHIVE,[s,...a].slice(0,12))}
function applyRel(s,rel){if(!rel)return;const [k,v]=rel,c=s.contacts[k];if(c&&c.alive&&!c.ended)c.bond=clamp(c.bond+v)}
function yearFocus(s){
 const a=s.age,adult=a>=18;
 switch(s.focus){
 case 'health':add(s,{health:4,stress:-5,mood:2,money:adult?-450:0});break;
 case 'study':add(s,{learn:a<6?2:5,stress:2,money:adult?-350:0});break;
 case 'skill':add(s,{skill:a<6?2:5,powerSkill:s.kind==='awakened'?3:0,stress:2});break;
 case 'social':add(s,{mood:4,care:2,stress:-2,money:adult?-450:0});for(const c of Object.values(s.contacts))if(c.alive&&!c.ended)c.bond=clamp(c.bond+2);break;
 case 'saving':if(adult)add(s,{money:1200,mood:-2});else add(s,{independence:1,mood:-1,money:50});break;
 case 'career':if(adult&&!s.retired&&a<76){add(s,{skill:3,learn:2,stress:2});s.flags.jobSearch=true}else add(s,{learn:3,skill:2});break;
 default:add(s,{mood:1,stress:-1});
 }
}
function ageRelations(s,notes){
 for(const c of Object.values(s.contacts)){
  if(!c.alive||c.ended)continue;
  const age=s.year-c.born;
  // Only natural aging and fictional non-graphic loss; gentle mode avoids early bereavement.
  const rate=age<55?0:age<70?.007:age<80?.025:age<90?.085:age<100?.22:1;
  if(age>=105||chance(s,rate*(s.gentle?.65:1))){
   c.alive=false;c.lostYear=s.year;add(s,{mood:-Math.max(4,whole(c.bond/10)),stress:4});
   if(c.role==='partner')delete s.flags.committed;
   notes.push(c.name+'('+roleNames[c.role]+')의 삶이 끝났다는 소식을 들었다. 함께한 기억은 남아 있다.');
   log(s,'남겨진 기억',c.name+'과(와) 함께했던 시간을 기억했다.','memory','',{}, {milestone:true});
  }else if(s.age>12&&c.role!=='guardian'&&chance(s,.22))c.bond=clamp(c.bond-1);
 }
}
function yearRoutine(s){
 const b=snapshot(s),a=s.age,bodyAge=actualAge(s),dis=district(s.district),notes=[];
 let income=0,cost=0;
 if(a<6){add(s,{learn:int(s,1,3),skill:int(s,1,2),care:1,health:1});income=int(s,10,80)}
 else if(a<18){s.education='school';add(s,{learn:int(s,2,5),skill:int(s,1,3),independence:2,care:1,stress:int(s,-1,2)});income=int(s,40,250)+Math.round(s.familySupport*2)}
 else{
  if(s.education==='college'||s.education==='vocational'){
   income=6000+whole(s.familySupport*100);cost=whole(9500*dis.cost)+(s.education==='college'?2600:1200);add(s,{learn:s.education==='college'?5:2,skill:s.education==='vocational'?6:2,stress:2})
  }else if(s.job&&!s.retired){
   const j=getJob(s.job);income=wage(s);cost=whole(18500*dis.cost*(s.flags.homeowner?.69:1));s.jobYears++;s.yearsWorked++;s.career[s.job]=(s.career[s.job]||0)+1;add(s,{skill:a<66?2.5:1,learn:.7,stress:j.stress/2,rep:.6});
  }else if(s.retired){
   income=10000+Math.min(12000,s.yearsWorked*330);cost=whole(14300*dis.cost*(s.flags.homeowner?.68:1));add(s,{stress:-2,mood:1});
  }else{
   income=8500+whole(s.familySupport*75)+(a<25?2000:0);cost=whole(13200*dis.cost*(s.flags.homeowner?.68:1));add(s,{stress:2,independence:1});
  }
  if(s.flags.committed&&s.contacts.partner?.alive&&!s.contacts.partner.ended)cost=whole(cost*.75);
  if(s.contacts.child?.alive&&s.year-s.contacts.child.born<18)cost+=2800;
  if(s.kind==='mutant'&&!s.flags.rehab)cost+=450;
  if(s.flags.healthPlan)cost+=500;
  if(s.job&&!s.retired)income=whole(income*.77);
  if(s.money<0)cost+=Math.min(2200,whole(Math.abs(s.money)*.035));
  add(s,{money:income-cost});
  if(s.money<0)add(s,{stress:2,mood:-1});
  if(bodyAge>42)add(s,{health:-Math.min(3.8,(bodyAge-41)*.065)});
  if(bodyAge>70)add(s,{health:-Math.min(2.5,(bodyAge-70)*.07)});
 }
 if(a<18)add(s,{money:income});
 if(s.flags.activeLife)add(s,{health:1,stress:-1});
 if(s.flags.healthPlan)add(s,{health:1.5});
 if(s.kind==='awakened')add(s,{powerSkill:.5});
 if(s.kind==='mutant'&&!s.flags.rehab)add(s,{health:-.45,stress:.4});
 if(s.stress>65)add(s,{health:-1.6,mood:-1.3});
 if(s.stress>85)add(s,{health:-2});
 if(chance(s,.35))add(s,{health:int(s,-2,2),mood:int(s,-3,3),stress:int(s,-2,2)});
 const contactAvg=Object.values(s.contacts).filter(c=>c.alive&&!c.ended).map(c=>c.bond);
 if(contactAvg.length&&contactAvg.reduce((n,v)=>n+v,0)/contactAvg.length>70)add(s,{mood:1,stress:-.5});
 yearFocus(s);ageRelations(s,notes);
 if(s.gentle&&a<18)s.health=Math.max(s.health,25);
 if(s.scenario==='one'){if(chance(s,.28))add(s,{health:-2,stress:3});if(s.flags.immortal)s.health=Math.max(s.health,25);}
 s.yearIncome=whole(income);s.yearCost=whole(cost);s.peakMoney=Math.max(s.peakMoney,s.money);
 return {delta:diff(s,b),notes};
}
function materialize(s,e){
 const options=e.options.filter(o=>!o.when||o.when(s)).map(o=>{const {when,...rest}=o;return rest});
 if(options.length<2)return null;
 let body=e.body;if(s.year<2074)body=body.replace(/크로스 시티/g,'당시의 도시').replace(/중앙역/g,'지역 철도역');
 const role=e.id.startsWith('friend_')||e.id==='peer_awakening'||e.id==='lunch_friend'?'friend':e.id.startsWith('love_')&&e.id!=='love_meet'||e.id==='family_child'?'partner':e.id.startsWith('guardian_')||e.id==='family_budget'||e.id==='teen_disagreement'?'guardian':e.id.startsWith('child_')&&['child_school','child_adult'].includes(e.id)?'child':e.id==='work_colleague'||e.id==='atlas_welfare'?'colleague':null;
 if(role&&s.contacts[role]?.alive&&!s.contacts[role].ended){const c=s.contacts[role];body+=' 이번 기억에는 '+c.name+'('+roleNames[role]+')이(가) 함께한다. '+(c.joinedAge<s.age?'알고 지낸 지 '+(s.age-c.joinedAge)+'년째다.':'')}
 return {id:e.id,title:e.title,body,scene:e.scene,options,token:s.age+':'+e.id+':'+s.turns};
}
const opt=(text,outcome,d={},extra={})=>({text,outcome,d,...extra});
function awakening(s){
 const k=s.latent.kind;
 s.kind=k;s.latent=null;s.flags.manifested=true;s.flags.manifestedAge=s.age;
 if(k==='awakened'){
  s.power=s.scenario==='one'?['염동력','최초 각성자의 원형 인자에 기인한 능력. 외견은 스무 살에 고정되며 불로불사 특성이 있다.']:pick(s,D.powers);if(s.scenario==='one')s.flags.immortal=true;s.powerSkill=int(s,3,12);add(s,{stress:8,mood:-3});
  log(s,'사이킥 발현',s.power[0]+' 계통의 현상이 확인됐다. '+s.power[1],'awakening','',{}, {milestone:true});
 }else{
  s.mutation=s.scenario==='omega'?'검은 비늘과 가시, 골격과 감각의 복합 변이':pick(s,D.mutations);add(s,{health:-12,stress:12,mood:-5});
  log(s,'괴이화의 확인',s.mutation+'가 관찰되었다. 자신의 자아는 유지되고 있으며, 앞으로 생활 적응과 의료 지원이 필요할 수 있다.','hospital','',{}, {milestone:true});
 }
 if(s.job){const j=getJob(s.job);if(j.kind&&j.kind!==s.kind){s.flags.jobSearch=true;log(s,'직무의 변화','신체·능력 조건이 달라져 기존 직무에 대한 재검토가 필요하다.','office');s.job=null;s.org='none';s.jobLevel=0;s.jobYears=0;}}
 const e=D.events.find(x=>x.id===(k==='awakened'?'awakening_follow':'mutant_follow'));
 const m=materialize(s,e);m.title=k==='awakened'?'처음 발현한 사이킥':'괴이화, 달라진 몸';m.scene=k==='awakened'?'awakening':'hospital';m.body=(k==='awakened'?s.power[0]+' · '+s.power[1]:s.mutation+'가 확인되었다. 모든 뮤턴트가 이성을 잃는 것은 아니다.')+' '+m.body;return m;
}
function careerEvent(s){
 const eligible=D.jobs.filter(j=>availableJob(s,j)&&j.id!==s.job);
 const interests=j=>{
 let v=j.skill*.2+j.learn*.15;
 if(s.flags.researchInterest&&j.org==='asylum')v+=20;
 if(s.flags.heroInterest&&j.org==='force')v+=20;
 if(s.flags.robotInterest&&j.org==='enterprise')v+=20;
 if(s.flags.careInterest&&j.org==='asylum')v+=18;
 if(s.flags.artInterest&&j.org==='velvet')v+=20;
 if(s.flags.mediaInterest&&(j.id==='force_media'||j.id==='enterprise_model'))v+=20;
 if(s.flags.businessInterest&&j.org==='enterprise')v+=12;
 return v+rand(s)*8;
 };
 const sorted=eligible.map(j=>[j,interests(j)]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
 // Keep all currently eligible professions visible: the list is grouped by eligibility, not random assignment.
 const options=sorted.map(j=>opt(j.name,j.desc+' 새로운 진로를 시작했다.',{mood:4,stress:3,rep:2},{action:'job',job:j.id,meta:D.orgs[j.org][0]+' · 가상 연봉 '+money(j.pay)}));
 if(s.job)options.push(opt('현재 직업을 계속한다','지금의 생활과 경력을 유지했다.',{skill:2,stress:-2}));
 else options.push(opt('아직 취업하지 않는다','다음 기회까지 진로를 탐색하기로 했다.',{learn:3,stress:-2}));
 if(!options.length)return null;
 if(options.length===1)options.unshift(opt('기초 직업교육을 더 받는다','기회를 넓히기 위한 공부와 실습을 했다.',{skill:8,learn:5,money:-400}));
 delete s.flags.jobSearch;s.flags.lastCareer=s.age;
 return {id:'career_board',title:s.job?'새로운 진로를 검토하다':'직업 선택의 기로',body:'현재의 학업·실무 숙련과 신체 조건에 따라 선택할 수 있는 가상 진로입니다. 실제 기관 가입이나 선점을 의미하지 않습니다. 직업 도감에서 다른 진로의 조건을 확인할 수 있습니다.',scene:'office',options,token:s.age+':career:'+s.turns};
}
function assignRouteJob(s,id){
 const j=getJob(id);s.skill=Math.max(s.skill,j.skill);s.learn=Math.max(s.learn,j.learn);s.job=j.id;s.org=j.org;s.jobLevel=1;s.jobYears=0;s.retired=false;s.education='work';s.flags.everEmployed=true;s.flags.lastCareer=s.age;delete s.flags.jobSearch;ensureContact(s,'colleague');
 log(s,'특수 시나리오 진입',j.name+'의 가상 복무·활동 기록을 시작했다.',j.scene,'',{}, {milestone:true});
}
const milestoneIds={one:{2052:'route_one_first',2068:'route_one_research'},omega:{2054:'route_omega_first'},angel:{2070:'route_angel_plan',2072:'route_angel_first'},slayer:{2075:'route_slayer_plan',2079:'route_slayer_first'},nemesis:{2086:'route_nemesis_first'}};
function specialEvent(s){
 const id=milestoneIds[s.scenario]?.[s.year];if(!id||s.seen[id]!==undefined)return null;
 if(['route_one_first','route_omega_first','route_angel_plan','route_slayer_plan'].includes(id)&&s.latent&&s.age>=s.latent.age)awakening(s);
 if(id==='route_angel_plan'){s.education='work';s.flags.specialTraining=true}
 if(id==='route_angel_first'){if(s.kind!=='awakened'){s.latent={kind:'awakened',age:s.age};awakening(s)}assignRouteJob(s,'angel')}
 if(id==='route_slayer_first'){if(s.kind!=='mutant'){s.latent={kind:'mutant',age:s.age};awakening(s)}assignRouteJob(s,'slayer')}
 if(id==='route_nemesis_first')assignRouteJob(s,'nemesis');
 return materialize(s,D.events.find(e=>e.id===id));
}
function relocateCapital(s){
 if(s.year!==2074||s.district!=='precapital')return;
 const dest=weighted(s,D.districts,x=>x.weight);s.district=dest.id;log(s,'2074 · 새 수도로의 이주','개방된 크로스 시티의 '+dest.name+'에 정착하는 가상 경로를 시작했다.','city','',{}, {milestone:true});
}
function eraAllows(s,e){
 if(s.year<2052&&(/awakening|mutant|power|psychic|research_callback|hero_callback|peer_awakening|asylum|enterprise|robot|route_omega|route_angel|route_slayer/.test(e.id)||['awakening','force','atlas','tower','velvet','under','outer'].includes(e.scene)||['child_book','city_library','city_tech','school_project'].includes(e.id)))return false;
 if(s.year<2054&&/mutant/.test(e.id))return false;
 if(s.year<2068&&e.id.startsWith('asylum_'))return false;
 if(s.year<2076&&(e.scene==='force'||e.id.startsWith('force_')||e.id==='school_hero'))return false;
 if(s.year<2074&&(['tower','velvet','under','outer','force'].includes(e.scene)||/district_|future_|city_tech|enterprise_expo|under_visit|outer_resident|robot_child_return|toy_robot|art_callback|childhood_home/.test(e.id)))return false;
 if(s.year<2082&&['enterprise_expo','enterprise_android','city_tech','toy_robot'].includes(e.id))return false;
 return !Object.values(milestoneIds).some(m=>Object.values(m).includes(e.id));
}
const historyChoices={
 2052:['설명할 수 없는 첫 발현','최초 각성의 소식이 알려지기 시작했다. 누구도 이후의 세계가 어떻게 변할지 알지 못한다.','공개된 기록을 차분히 확인한다','불확실한 현상과 확인된 사실을 구별하려 했다.','평소의 생활과 가까운 사람을 챙긴다','갑작스러운 변화 속에서도 일상을 이어갔다.','새로운 현상에 관심을 갖고 공부한다','과학과 사회의 관계에 대한 질문을 품었다.','hospital'],
 2053:['각성자가 늘어나는 해','여성 각성 사례가 늘고 동물에게도 이상 현상이 보고된다. 아직 원인과 대응이 명확하지 않다.','공개 보건 안내를 확인한다','확인 가능한 정보에 의지했다.','가족과 서로의 안부를 살핀다','낯선 시대에도 일상을 함께 유지했다.','변화에 대한 기록을 남긴다','처음 보는 사회 변화에 관심을 갖게 되었다.','home'],
 2054:['오메가라는 기록','최초 남성 괴이화 사례가 나타난다. 새로운 신체 변화를 어떻게 이해할지 사회의 질문이 깊어진다.','확인된 사실과 소문을 구분한다','새로운 현상을 함부로 단정하지 않았다.','변화된 사람의 일상에 관심을 갖는다','개체 기록 너머의 사람을 생각했다.','과학적 설명을 기다린다','아직 모르는 것이 많음을 받아들였다.','hospital'],
 2058:['광포화 대재난을 겪다','여러 지역의 피해와 봉쇄가 이어지며 평범한 일상도 바뀐다. 네 생활권에서는 공공 안전 안내가 전해진다.','공식 지원 안내와 일상을 확인한다','가족과 생활에 필요한 지원을 찾았다.','가까운 사람들의 안부를 살핀다','혼자가 아니라는 사실을 확인했다.','일상의 회복을 기다리며 기록한다','지나온 시간을 기억으로 남겼다.','home'],
 2061:['남성 안정 각성의 기록','처음 확인된 남성 자연 각성 사례로 기존의 설명이 수정된다. 발현 양상은 성별 하나로 설명할 수 없다.','새로운 설명을 공부한다','기존의 가설도 바뀔 수 있음을 배웠다.','각성한 사람들의 경험을 듣는다','변화의 의미를 사람의 입장에서 생각했다.','현재의 일상을 이어간다','뉴스와 개인의 생활을 구별했다.','school'],
 2064:['세계연방정부의 출범','기존 국가가 행정권역으로 편입되고 연방 차원의 제도가 정비된다. 새 행정 체계가 일상에 들어오기 시작한다.','공적 제도와 생활의 변화를 알아본다','새로운 사회적 환경을 이해했다.','주변 사람들과 변화에 대해 이야기한다','서로 다른 기대와 우려를 알게 되었다.','자신의 생활과 진로를 우선한다','시대의 변화 속에서 자기 방향을 생각했다.','capital'],
 2066:['아틀라스의 창설','뮤턴트 대응을 담당하는 연방 군사기관이 출범했다. 도시의 안전과 특수전력의 생활에 대한 이야기가 나오기 시작한다.','공개된 기관 역할을 살펴본다','군사 대응과 일상 생활의 차이를 이해했다.','복무하는 사람들의 생활에 관심을 갖는다','직무 뒤에 있는 사람들의 삶을 생각했다.','다른 진로를 계속 탐색한다','자신에게 맞는 방향을 찾았다.','atlas'],
 2068:['어사일럼 연구국의 출범','사이킥 연구와 의료 기능이 통합된다. 연구, 치료, 재활과 교육에 관한 새로운 직업이 주목받는다.','연구와 의료에 관심을 갖는다','새로운 전문 분야를 알아봤다.','환자의 생활과 권리에 대해 생각한다','의료와 삶의 관계를 돌아봤다.','현재의 관심 분야를 유지한다','자신의 속도로 미래를 계획했다.','hospital'],
 2072:['배틀 엔젤 최초 실전 배치','새로운 여성 특수전력의 첫 배치 소식이 전해진다. 공적 이미지와 실제 복무는 서로 다를 수 있다.','기관과 복무 조건을 알아본다','새로운 직업 분야에 관심을 갖게 되었다.','특수전력의 복지와 생활을 생각한다','기록 너머의 개인에게도 관심을 기울였다.','일반 시민으로서의 생활을 이어간다','자신의 생활을 소중히 했다.','atlas'],
 2074:['크로스 시티의 첫날','세계연방 직할 수도가 공식 개방되었다. 새 생활권으로 이동한 너는 아직 익숙하지 않은 도시를 마주한다.','새 동네의 학교와 생활시설을 알아본다','도시의 일상에 조금씩 적응했다.','새로운 이웃과 인사를 나눈다','도시에 기억할 인연이 생겼다.','앞으로의 진로와 생활을 정리한다','새 수도에서 자신의 방향을 고민했다.','city'],
 2076:['포스라는 새로운 기관','공인 히어로 협회가 창설되었다. 시민의 안전, 대중 홍보, 새로운 공인 직업이 도시 생활의 일부가 된다.','공인 활동과 지원 직무를 살펴본다','새로운 진로에 관심을 갖게 되었다.','시민의 시각에서 기관의 역할을 생각한다','공적인 신뢰의 의미를 돌아봤다.','일상적인 생활을 이어간다','도시의 변화를 자신의 속도로 받아들였다.','force'],
 2079:['슬레이어 정식 편성','남성 뮤턴트 특수전력의 정식 편성 소식이 전해진다. 새로운 신체와 복무, 개인의 삶에 대한 여러 관점이 나타난다.','특수전력의 복무와 지원 제도를 알아본다','기관의 역사와 역할을 더 이해했다.','개별 인물의 삶과 권리를 생각한다','변이와 소속만으로 사람을 판단하지 않았다.','자신의 진로와 생활을 계속한다','새로운 시대 속에서도 자신의 길을 걸었다.','atlas'],
 2080:['아크의 결성','독립 빌런 세력의 연합이 등장했다. 같은 도시에서도 여러 집단의 정체성과 관계가 달라진다.','공개된 기록과 기관의 설명을 살핀다','연합의 등장과 도시의 변화를 이해했다.','서로 다른 관점에 대해 이야기를 나눈다','사람마다 이 사건을 다르게 해석함을 알았다.','가족과 자신의 일상을 우선한다','당장의 생활을 이어갔다.','city'],
 2084:['외곽 봉쇄선의 확장','일부 생활권의 이주와 통제가 확대되었다. 도시의 변화가 사람들의 집과 직업, 관계에도 영향을 준다.','공식 이주·생활 지원 안내를 확인한다','현재 생활에 필요한 정보를 알아봤다.','이웃의 경험과 어려움에 귀 기울인다','도시의 변화가 개인에게 남긴 흔적을 보았다.','현재의 생활 기반을 점검한다','앞으로의 일상을 준비했다.','outer']
};
function historicalEvent(s){
 if(s.scenario!=='history'||!historyChoices[s.year]||s.seen['historical_'+s.year]!==undefined)return null;
 const [title,body,t1,o1,t2,o2,t3,o3,scene]=historyChoices[s.year];
 const id='historical_'+s.year;
 return {id,title:s.year+' · '+title,body:(s.age<6?'이 시기의 선택은 보호자의 반응과 생활을 나타낸다. ':'')+body,scene,token:s.age+':'+id+':'+s.turns,options:[
 opt(t1,o1,{learn:6,stress:-2},{flag:s.year===2068?'researchInterest':s.year===2076?'heroInterest':'historyInterest'}),
 opt(t2,o2,{care:6,mood:4,stress:-2},{rel:['guardian',5]}),
 opt(t3,o3,{independence:4,mood:3,learn:3},{flag:'historyInterest'})
 ]};
}
function eventFor(s){
 const special=specialEvent(s);if(special)return special;
 if(s.scenario==='history'&&s.age!==6&&s.age!==18&&!(s.latent&&s.age>=s.latent.age)){const historical=historicalEvent(s);if(historical)return historical;}
 const find=id=>D.events.find(e=>e.id===id);
 if(s.age===6){const historical=historicalEvent(s);if(historical){s.education='school';log(s,'첫 등교','일반 학교생활을 시작했다. 같은 해의 시대 사건도 일상에 영향을 주었다.','school','',{}, {milestone:true});return historical}return materialize(s,find('school_start'));}
 if(s.age===18)return materialize(s,find('school_graduation'));
 if(s.latent&&s.age>=s.latent.age)return awakening(s);
 // A rare later change is possible even after stable awakening, as a fictional gameplay event.
 if(s.scenario!=='one'&&s.scenario!=='angel'&&s.kind==='awakened'&&s.age>=20&&s.age-(s.flags.manifestedAge||0)>=5&&!s.flags.secondaryMutation&&chance(s,s.sex==='남성'?.003:.0008)){
  s.flags.secondaryMutation=true;s.latent={kind:'mutant',age:s.age};s.power=null;s.powerSkill=0;
  const m=awakening(s);m.title='안정 발현 이후의 변화';m.body='오랫동안 유지되어 온 사이킥 상태에 새로운 신체 변화가 나타났다. '+m.body;return m;
 }
 if(s.year===2085&&!s.seen.news_blackout)return materialize(s,find('news_blackout'));
 if(s.year===2086&&!s.seen.news_control)return materialize(s,find('news_control'));
 if(s.education==='college'&&s.age>=22&&s.age<=24&&!s.seen.college_graduate)return materialize(s,find('college_graduate'));
 if(s.education==='vocational'&&s.age>=20&&s.age<=23&&!s.seen.vocational)return materialize(s,find('vocational'));
 if(s.age>=19&&s.age<76&&!s.retired&&!['college','vocational'].includes(s.education)){
  const last=s.flags.lastCareer??-99;
  if(s.flags.jobSearch&&s.age-last>=2||!s.job&&s.age-last>=3&&chance(s,.72)||s.job&&s.age-last>=8&&chance(s,.15)){
   return careerEvent(s);
  }
 }
 if(s.age>=68&&s.age<=78&&s.job&&!s.retired&&s.age-(s.seen.retirement??-99)>=3&&chance(s,.48))return materialize(s,find('retirement'));
 const pool=D.events.filter(e=>eraAllows(s,e)&&s.age>=e.min&&s.age<=e.max&&(!e.when||e.when(s))&&(s.seen[e.id]===undefined||e.repeat>0&&s.age-s.seen[e.id]>=e.repeat)&&e.options.filter(o=>!o.when||o.when(s)).length>=2);
 const eligible=pool.filter(e=>!['school_start','school_graduation','news_blackout','news_control'].includes(e.id));
 let probability=s.age<6?.78:s.age<18?.85:.79;
 if(s.stress>70||s.health<55)probability+=.12;
 if(!eligible.length||!chance(s,Math.min(.97,probability)))return null;
 const e=weighted(s,eligible,x=>x.w*(x.id.startsWith(s.org+'_')&&s.org!=='none'?1.7:1)*(x.id==='health_fatigue'&&s.health<55?3:1));
 return materialize(s,e);
}
function changeDistrict(s,cheap=false,family=false){
 if(s.year<2074)return preDistrict.name;
 const curr=district(s.district),pool=D.districts.filter(x=>x.id!==curr.id&&(!cheap||x.cost<curr.cost));
 const d=pool.length?weighted(s,pool,x=>x.weight*(x.cost>1.3&&s.money<15000?.25:1)):curr;
 s.district=d.id;if(!family&&!s.flags.homeowner)s.housing=d.cost<.8?'소형 임대주택':'임대 아파트';
 return d.name;
}
function choice(s,index){
 if(!validLife(s)||s.ended||!s.pending||!Number.isInteger(index)||!s.pending.options[index])return false;
 if(isUnique(s))return s.specialRev===3?S.choose(s,index):false;
 const event=s.pending,o=event.options[index],b=snapshot(s);s.pending=null;s.seen[event.id]=s.age;s.turns++;
 add(s,o.d);
 if(o.flag)s.flags[o.flag]=true;
 if(o.education)s.education=o.education;
 if(o.housing)s.housing=o.housing;
 if(o.contact)ensureContact(s,o.contact);
 applyRel(s,o.rel);
 let extra=o.contact&&s.contacts[o.contact]?.alive?' '+roleNames[o.contact]+': '+contactText(s,o.contact)+'.':'';
 switch(o.action){
 case 'job':{const j=getJob(o.job);if(j&&availableJob(s,j)){s.job=j.id;s.org=j.org;s.jobLevel=1;s.jobYears=0;s.retired=false;s.flags.everEmployed=true;ensureContact(s,'colleague');if(j.cash)add(s,{money:-j.cash});extra=' 현재 직업: '+j.name+'.';}break;}
 case 'promote':s.jobLevel=Math.min(5,s.jobLevel+1);extra=' 경력 단계 '+s.jobLevel+'/5.';break;
 case 'resign':s.job=null;s.org='none';s.jobYears=0;s.jobLevel=0;s.retired=false;break;
 case 'retire':s.flags.lastOrg=s.org;s.flags.lastJob=s.job;s.retired=true;s.job=null;s.org='none';s.jobYears=0;s.jobLevel=0;break;
 case 'breakup':if(s.contacts.partner){s.contacts.partner.ended=true;s.contacts.partner.endedYear=s.year;s.former.push({...s.contacts.partner});delete s.contacts.partner;}delete s.flags.committed;break;
 case 'moveFamily':case 'moveAdult':case 'moveCheap':extra=' 현재 생활권: '+changeDistrict(s,o.action==='moveCheap',o.action==='moveFamily')+'.';break;
 }
 s.peakMoney=Math.max(s.peakMoney,s.money);
 S.recordOrdinary(s,event,o);
 const delta=diff(s,b),body=o.outcome+extra;log(s,event.title,body,event.scene,o.text,delta,{milestone:['school_start','school_graduation','career_board','college_graduate','vocational','awakening_follow','mutant_follow','love_commit','family_child','retirement','home_buy'].includes(event.id)});
 s.last={eventId:event.id,title:event.title,body,scene:event.scene,delta,choice:o.text};return true;
}
function endLife(s,cause){
 s.ended=true;s.pending=null;s.ending={cause,year:s.year,age:s.age};
 const links=Object.values(s.contacts).filter(c=>c.alive&&!c.ended&&c.bond>=60).sort((a,b)=>b.bond-a.bond);
 const top=Object.entries(s.career).sort((a,b)=>b[1]-a[1])[0];const career=top?getJob(top[0])?.name:null;
 const farewell=s.flags.immortal?'불로불사인 이 인물의 생명은 계속된다. 여기서는 한 편의 게임 기록만 마친다.':s.age<18?'아직 많은 계절을 만나지 못한 삶이었다.':s.age>=80?'여러 세대를 지나온 오랜 삶이었다.':'예정된 길이 아니라 수많은 선택과 우연으로 이루어진 삶이었다.';
 const body=farewell+' '+(career?career+' 분야에서 오랜 시간을 보냈다. ':'')+(links.length?'가까운 '+links.map(c=>c.name).slice(0,3).join(', ')+'와(과) 함께한 기억이 남았다. ':'')+(s.flags.memoir?'자신이 써 둔 기록이 이 삶의 일부를 전한다. ':'')+'살아온 '+s.age+'년은 점수 하나로 판단할 수 없다.';
 log(s,'마지막 기록',body,'memory','',{}, {milestone:true});
 s.last={title:s.flags.immortal?'기록을 마쳤습니다 · 삶은 계속됩니다':'삶의 기록이 끝났습니다',body,scene:'memory',delta:{}};return s;
}
function mortality(s){
 const a=s.age;if(s.flags.immortal)return a>=106?'시뮬레이션 기록 한도 도달 · 생존 중':null;if(s.scenario&&s.scenario!=='ordinary'&&s.year<=route(s.scenario).year)return null;if(a>=106)return '고령에 따른 자연스러운 생의 마감';
 if(s.gentle&&a<60)return null;
 let rate=a<20?.0008:a<40?.0016:a<55?.003:a<65?.008:a<75?.019:a<85?.045:a<95?.115:.28;
 if(s.gentle)rate*=.65;
 rate*=s.health<25?3.5:s.health<45?1.9:s.health>78?.68:1;
 if(!s.gentle&&s.health<=2)return '오랜 건강상의 어려움';
 if(chance(s,Math.min(.65,rate)))return a>=70?'고령과 건강상의 변화':'가상의 건강·생활 조건에 따른 삶의 마감';
 return null;
}
const quiet=[
 ['별일 없던 계절','특별한 사건 없이 평소의 일상을 이어 갔다. 아주 평범한 하루도 삶의 일부다.'],
 ['흘러가는 도시','같은 골목과 대중교통, 익숙한 사람들의 얼굴을 지나 한 해가 흘렀다.'],
 ['하나 더 쌓인 기억','작은 선택들이 쌓였고 도시의 계절이 다시 바뀌었다.'],
 ['다시 돌아온 생일','작년과 비슷하면서도 다른 생활 속에서 새로운 나이가 되었다.'],
 ['저녁 창문','창밖의 불빛을 바라보며 무사히 지나간 날들을 기억했다.']
];
function advance(s){
 if(!validLife(s)||s.ended||s.pending)return false;
 if(isUnique(s))return s.specialRev===3?S.advance(s):false;
 s.age++;s.year=s.birthYear+s.age;s.turns++;relocateCapital(s);
 const routine=yearRoutine(s);
 if(D.history[s.year]){const [t,b]=D.history[s.year];log(s,t,b,'city','',{}, {history:true,milestone:true})}
 const reason=mortality(s);if(reason){endLife(s,reason);return true}
 const e=S.decorate(s,eventFor(s));
 if(e){s.pending=e;s.last={title:e.title,body:e.body,scene:e.scene,delta:routine.delta,notes:routine.notes};log(s,'한 해의 생활 기록',phase(s.age)+'의 일상과 경제, 건강 및 관계에 변화가 있었다. '+routine.notes.join(' '),getJob(s.job)?.scene||district(s.district).scene,'',routine.delta,{routine:true});}
 else{const q=pick(s,quiet);const body=q[1]+(routine.notes.length?' '+routine.notes.join(' '):'');s.last={title:q[0],body,scene:getJob(s.job)?.scene||district(s.district).scene,delta:routine.delta};log(s,q[0],body,s.last.scene,'',routine.delta)}
 // Aging and money changes happen before a decision, and persist even if the tab closes.
 return true;
}
function badges(s){
 const out=[];
 if(isUnique(s)){out.push(s.scenario==='one'?(s.year>=2052?'THE ONE · 최초 각성':'아이의 어린 시절'):'OMEGA · 최초 괴이화');if(s.flags.immortal)out.push('스무 살에 멈춘 외견');if(s.flags.aiLikesStage||s.flags.aiPublicVoice)out.push('대중 앞의 아이');if(s.contacts.eddie?.bond>=80)out.push('오래된 에디와의 인연');if(s.flags.aiWalked)out.push('병실 밖의 오후');if(s.flags.omegaMemory||s.flags.memoir)out.push('잊지 않은 기억');if(s.flags.omegaSawMama)out.push('마마라는 이름');if(s.flags.omegaShelter)out.push('자신의 거처');return out}
 if(s.age>=80)out.push('오래 살아 낸 사람');if(s.scenario==='history'&&s.year>=2086)out.push('사이킥 시대의 증인');
 if(s.flags.immortal)out.push('스무 살에 멈춘 시간');
 if(s.flags.manifested)out.push(s.kind==='awakened'?'사이킥 발현':'변화된 몸으로 살아가기');
 if(s.yearsWorked>=25)out.push('25년의 경력');
 if(s.learn>=85)out.push('배움을 멈추지 않은 삶');
 if(s.skill>=85)out.push('숙련된 전문가');
 if(s.peakMoney>=100000)out.push('꾸준히 모은 자산');
 if(s.flags.homeowner)out.push('자신의 집');
 if(s.flags.parent)out.push('새로운 가족');
 if(Object.values(s.contacts).some(c=>c.bond>=85))out.push('오랜 인연');
 if(s.flags.memoir||s.flags.legacy)out.push('남겨진 기록');
 if(Object.keys(s.career).length>=3)out.push('여러 길을 걸은 삶');
 if(!out.length)out.push('단 하나뿐인 삶');
 return out;
}
function summary(s){
 if(isUnique(s)&&s.specialRev===3)return S.summary(s);
 if(isUnique(s)&&s.specialRev)return uniqueSummary(s);
 const top=Object.entries(s.career).sort((a,b)=>b[1]-a[1])[0];
 return ['[CITYNET / ONE LIFE : CROSS CITY]','#'+s.id+' · '+s.name, s.birthYear+' — '+s.year+' / '+s.age+'세'+(s.ended?(s.flags.immortal?' · 기록 종료 (생존)':' · 생애 종료'):' · 진행 중'),'시나리오: '+routeName(s),'출생: '+district(s.birthDistrict).name+' / '+background(s.background).name,'신체·발현: '+kindName(s.kind)+(s.power?' · '+s.power[0]:s.mutation?' · '+s.mutation:''),'현재 생활권: '+district(s.district).name,'학력: '+(eduNames[s.education]||s.education),'현재 직업: '+(s.retired?'은퇴':getJob(s.job)?.name||'없음'),'가장 오래 한 직업: '+(top?(getJob(top[0])?.name||top[0])+' ('+top[1]+'년)':'없음'),'자산: '+money(s.money)+' / 최고 '+money(s.peakMoney),'건강 '+whole(s.health)+' · 행복 '+whole(s.mood)+' · 학업 '+whole(s.learn)+' · 실무 '+whole(s.skill)+' · 평판 '+whole(s.rep),'기억: '+badges(s).join(' / '),'',s.last.body,'※ PSYCHIC AGE 세계관 기반 가상 시뮬레이션. 모든 개인·미래와 확률은 게임용 창작이며 공식 설정 승인과 무관.'].join('\n');
}
// Original procedural pixel art. Same life keeps its unique face; scene, aging, clothes and lighting evolve.
function pixel(s,scene){
 const native=window.CityLifeArt?.render(s,scene);if(native)return native;
 const hash=x=>{let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 let r=hash(s.id+':'+s.age+':'+scene);const rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};
 const W=240,H=126,A=[],R=(x,y,w,h,c)=>{if(w>0&&h>0)A.push('<rect x="'+Math.round(x)+'" y="'+Math.round(y)+'" width="'+Math.round(w)+'" height="'+Math.round(h)+'" fill="'+c+'"/>')},P=(d,c)=>A.push('<path d="'+d+'" fill="'+c+'"/>');
 const night=['velvet','under','memory','outer'].includes(scene)||(s.age%7===0&&scene==='city');
 const sky=night?'#19223b':'#9eb9c6',horizon=night?'#39445c':'#cfdbce',shadow='#202936',dim='#4c5d65',white='#e8ece0',orgColor=D.orgs[s.org]?.[1]||'#7c9690';
 const accent={birth:'#9ebcca',home:'#c5af86',school:'#7aab92',park:'#76ac82',hospital:'#a68acf',lab:'#80bec5',office:'#9faebf',library:'#b7a27b',cafe:'#cf9a7a',shop:'#e0b97e',industry:'#ad9f8a',city:'#80a6c4',capital:'#c1bda1',force:'#649ad9',atlas:'#80bacd',tower:'#65cbb8',velvet:'#e46bb7',under:'#829f97',outer:'#b88885',media:'#8d9fd0',station:'#a3aebf',awakening:'#b3a5e8',memory:'#d3b98e'}[scene]||'#9faebf';
 function bld(x,y,w,h,c=dim,roof=white){R(x,y,w,h,c);R(x,y,w,3,roof);R(x+w-4,y+3,4,h-3,shadow);for(let yy=y+7;yy<y+h-5;yy+=7)for(let xx=x+4;xx<x+w-6;xx+=6)R(xx,yy,3,4,rnd()<.28?shadow:night?'#e1b47d':'#7e9aa8')}
 function tree(x,y){R(x+6,y,4,18,'#655c49');R(x,y-13,15,18,'#3f705c');R(x+2,y-17,11,15,'#6e9b70');R(x+11,y-8,6,9,'#315645')}
 function skyline(){
  R(0,0,W,H,sky);R(0,38,W,44,horizon);
  if(night){for(let i=0;i<24;i++)R(rnd()*W,rnd()*38,1,1,'#b6bbd1');R(194,10,15,15,'#dddcbe');R(198,7,15,15,sky)}
  else {R(181,12,24,10,'#dbe7df');R(177,16,32,8,'#dbe7df');R(31,26,35,5,'#d8e3df')}
  for(let x=0;x<W;x+=13){let h=13+Math.floor(rnd()*26);R(x,77-h,11,h,night?'#343c55':'#859c9f')}
  for(let x=0;x<W;x+=25){let h=15+Math.floor(rnd()*35);bld(x,91-h,21,h,night?'#3e4b63':'#748a8c',accent)}
  R(0,91,W,35,shadow);R(0,92,W,3,accent);for(let x=2;x<W;x+=20)R(x,112,11,2,'#65707a');
 }
 function room(){
  R(0,0,W,92,'#59616a');R(0,0,W,5,shadow);R(0,6,W,78,'#c1c6b9');R(0,82,W,7,'#898f82');R(0,89,W,37,'#64675f');
  for(let x=0;x<W;x+=23)R(x,89,1,37,'#52584f');
  R(13,10,87,45,shadow);R(17,14,79,37,sky);R(17,35,79,16,horizon);for(let x=19;x<94;x+=13){let h=6+Math.floor(rnd()*15);R(x,50-h,10,h,dim)}R(55,14,3,37,shadow);R(17,31,79,2,shadow);
 }
 function table(x,y,w){R(x,y,w,4,'#463f3b');R(x,y-3,w,4,accent);R(x+3,y+4,4,16,'#62584d');R(x+w-7,y+4,4,16,'#62584d')}
 function monitor(x,y){R(x,y,32,21,shadow);R(x+3,y+3,26,15,'#81a8a4');A.push('<g class="cl-citizen-screen">');for(let i=0;i<4;i++)R(x+6,y+6+i*3,9+i*3,1,'#dce6cd');A.push('</g>');R(x+14,y+21,4,6,shadow);R(x+8,y+26,16,2,shadow)}
 function books(x,y,w,h){R(x,y,w,h,'#5b5147');for(let j=y+3;j<y+h-4;j+=13){for(let i=x+3;i<x+w-4;i+=5){R(i,j,4,9,[accent,'#a36d62','#73958b','#d9c58d'][Math.floor(rnd()*4)])}R(x,j+9,w,2,'#433d36')}}
 const indoor=['birth','home','school','hospital','lab','office','library','cafe','shop','media','awakening','memory'].includes(scene);
 if(indoor)room();else skyline();
 switch(scene){
 case 'birth':
 case 'hospital':
  R(116,17,110,7,accent);R(145,25,9,22,white);R(138,32,23,9,white);R(122,70,77,12,white);R(121,67,76,7,'#a5b7bb');R(127,55,25,12,'#f1eee2');R(124,81,4,14,shadow);R(193,81,4,14,shadow);monitor(174,30);R(213,29,2,50,shadow);R(208,30,12,17,white);R(211,33,6,10,accent);break;
 case 'home':
  R(119,46,104,33,'#91755e');R(121,43,100,8,accent);R(123,51,96,14,'#b59f84');R(116,72,108,7,'#66564c');R(128,79,5,10,shadow);R(207,79,5,10,shadow);table(23,77,72);R(31,69,12,6,white);R(57,70,16,5,accent);books(196,10,31,34);break;
 case 'school':
  R(118,12,108,39,'#3c625b');R(121,15,102,32,'#476d63');for(let i=0;i<6;i++){R(130,20+i*4,38+i*4,1,'#d9e6c4')}for(let x=20;x<220;x+=50)table(x,68,35);for(let x=20;x<220;x+=50)table(x,99,34);break;
 case 'lab':
  table(13,81,213);monitor(117,40);monitor(28,40);for(let x=161;x<218;x+=15){R(x,49,11,31,shadow);R(x+2,52,7,24,accent);R(x+3,55,5,14,'#d3e0d5')}R(104,15,118,14,dim);for(let x=108;x<220;x+=13)R(x,19,8,5,accent);break;
 case 'office':
 case 'media':
  table(16,82,208);monitor(123,43);monitor(175,43);monitor(29,43);R(118,12,105,16,shadow);for(let x=123;x<220;x+=12)R(x,16,8,7,accent);R(16,103,208,3,dim);break;
 case 'library':
  books(113,10,110,76);books(10,54,83,28);table(27,95,80);R(36,87,25,5,white);R(61,87,15,5,accent);break;
 case 'shop':
 case 'cafe':
  R(112,14,112,9,accent);R(115,24,106,40,dim);for(let x=119;x<220;x+=15){R(x,28,10,12,'#ded6bd');R(x+2,31,6,7,accent)}R(115,64,108,13,'#8b705c');table(13,83,70);R(45,74,9,8,white);R(53,76,4,4,white);break;
 case 'park':
  R(0,84,W,42,'#77906d');R(0,99,W,13,'#b6b59b');tree(9,78);tree(48,83);tree(204,78);tree(225,84);R(139,81,38,15,'#86afb7');R(136,93,44,3,white);R(154,75,4,15,white);table(19,96,32);break;
 case 'industry':
  bld(8,47,75,45,'#666b6b',accent);bld(96,44,80,48,'#858582',accent);R(21,24,10,29,shadow);R(29,23,16,5,accent);R(184,21,42,71,dim);R(184,20,42,4,accent);for(let y=32;y<85;y+=12)R(188,y,34,6,'#78878a');break;
 case 'force':
  bld(10,46,36,46,dim,accent);bld(182,37,48,55,dim,accent);R(66,33,109,59,'#8296b1');R(60,30,120,4,white);R(70,36,101,52,'#344969');for(let x=75;x<168;x+=17)R(x,42,11,39,accent);P('M120 10l9 7 34-9v8l-24 14h-11v13h-16V30h-11L77 16V8l34 9z',white);R(107,67,26,25,shadow);break;
 case 'atlas':
  R(6,52,228,40,'#536b78');R(6,48,228,5,accent);for(let x=14;x<225;x+=25){R(x,58,20,31,shadow);R(x+3,62,14,8,accent)}R(98,25,44,67,dim);R(93,21,54,4,accent);P('M102 32h36v20l-18 15-18-15z',white);P('M107 37h26v13l-13 12-13-12z',dim);break;
 case 'tower':
  bld(18,40,48,52,dim,accent);bld(173,41,49,51,dim,accent);R(81,20,78,72,'#39696c');R(96,7,48,85,accent);R(101,10,38,82,'#28565c');R(118,0,4,10,white);for(let y=16;y<88;y+=7)R(105,y,30,3,accent);R(76,63,88,3,white);break;
 case 'capital':
  R(46,43,148,49,'#b7bcb1');R(39,39,162,5,white);P('M120 18l61 19H59z','#ece8d4');for(let x=53;x<190;x+=22){R(x,47,10,41,'#e6e5d5');R(x+8,47,2,41,'#8e9991')}R(104,61,32,31,shadow);R(35,91,170,4,white);break;
 case 'velvet':
  bld(4,29,42,63,'#54405e',accent);bld(191,24,45,68,'#563855',accent);R(49,47,142,45,'#43334c');R(45,44,150,4,accent);R(56,54,127,17,shadow);for(let x=60;x<180;x+=17){R(x,59,11,5,'#f4b6df');R(x,77,11,14,'#885982')}P('M101 14h39v4l-15 16v8h9v4h-27v-4h9v-8l-15-16z','#ffd6ed');R(3,39,8,41,accent);R(226,34,9,43,'#78d5d0');break;
 case 'under':
  R(0,0,W,15,'#202b30');R(0,15,W,6,'#495957');R(0,21,W,64,'#3c4848');for(let x=0;x<W;x+=28){R(x,22,3,62,'#232e30');R(x+3,22,23,1,'#5e6f66')}R(12,37,62,43,'#243234');R(14,40,58,4,accent);R(83,34,75,51,'#273736');R(86,37,69,5,'#8aab91');R(174,36,58,49,'#253334');R(0,86,W,5,'#82a49d');R(0,95,W,31,'#26363d');for(let x=0;x<W;x+=21)R(x,106,11,2,'#45656a');break;
 case 'outer':
  R(0,45,W,45,'#627079');for(let x=0;x<W;x+=26){R(x,44,4,49,shadow);R(x,51,24,2,accent)}R(80,55,80,37,shadow);R(86,58,68,5,accent);R(109,63,22,29,'#485e68');break;
 case 'station':
  R(11,35,218,53,dim);R(6,31,228,5,accent);R(15,39,210,4,white);for(let x=20;x<226;x+=30)R(x,43,5,43,shadow);R(29,60,182,20,'#c2c9c2');R(29,74,182,3,accent);for(let x=38;x<204;x+=22)R(x,63,15,8,'#597b88');break;
 case 'awakening':
  for(let i=0;i<18;i++){let x=rnd()*W,y=10+rnd()*80;R(x,y,2,2,'#e4d6ff');R(x-2,y+1,6,1,'#b7a7e6');R(x+1,y-2,1,6,'#b7a7e6')}monitor(163,32);break;
 case 'containment':
  R(0,0,W,94,'#22282e');R(0,94,W,32,'#30383d');R(12,11,216,73,'#424d52');R(16,15,208,65,'#28363c');for(let x=20;x<220;x+=25){R(x,15,3,65,'#52636a');R(x+3,15,1,65,'#9aa8a3')};R(0,89,W,4,'#647179');R(29,26,40,8,'#6c807f');R(178,31,27,22,'#4d6669');R(182,35,19,4,'#b5d5bb');break;
 case 'memory':
  R(0,0,W,H,'#303844');R(0,68,W,58,'#454b51');R(23,13,194,66,'#6b7375');R(27,17,186,58,'#9da9a4');R(27,47,186,28,'#c3b99c');R(42,32,23,43,'#7a8b89');R(70,43,19,32,'#7a8b89');R(180,32,22,43,'#7a8b89');R(111,43,18,32,'#6d7f7d');R(0,96,W,1,accent);break;
 default: if(!indoor){bld(15,45,50,47,dim,accent);bld(173,38,50,54,dim,accent);}break;
 }
 // Persistent portrait made of whole pixels, including hair, clothes and stage of life.
 A.push('<g class="cl-citizen-breathe">');
 if(isOmega(s)){
  const dark='#141a20',scale='#29333b',edge='#46545a',deep='#0b1014';
  R(90,118,60,4,'#14191d');
  P('M105 66h30l5 7h13v12h-8v25h-8v9h-12v-13h-9v13h-12v-12h-8V85H84V73h16z',dark);
  P('M101 66h38v8h-8v22h-22V74h-8z',scale);R(91,80,11,22,scale);R(139,80,10,22,scale);R(108,99,11,17,scale);R(128,99,10,17,scale);
  P('M108 42h24v5h9v12h-5v12h-31V60h-6V47h9z',dark);R(108,49,24,16,scale);R(106,49,7,5,edge);R(127,49,8,5,edge);R(109,54,5,3,'#a44349');R(127,54,5,3,'#a44349');R(108,62,26,8,deep);for(let x=109;x<132;x+=5){P('M'+x+' 62h3v4z','#ddd7be');P('M'+x+' 70h3v-4z','#d1cbb5')}
  P('M102 46l-4-15 12 12 5-15 5 15 6-15 4 15 12-12-4 15z',edge);P('M89 75l-7-12 15 5 4-10 7 13z',edge);P('M134 70l7-12 4 10 15-5-7 12z',edge);P('M91 93l-10 11 11-3 3 8 6-9z',edge);P('M141 93l10 11-11-3-3 8-6-9z',edge);
  for(let y=73;y<96;y+=5)for(let x=111;x<130;x+=6){R(x+(y%2),y,3,2,edge)}R(109,44,4,3,edge);R(128,44,4,3,edge);
 }else{
 const face=hash(s.id+'face'),skins=['#e4bb99','#c89670','#9c694c','#f0d0b2','#b67f61'],hairs=['#332b2a','#574235','#23272d','#b7a77d','#654d45','#715c45','#38444b'];
 const age=actualAge(s),app=s.appearance||{},style=allowed(hairStyles,app.style)||((face>>>12)%2===0?'side':'short');
 const skin=s.scenario==='one'?'#f0d0b2':skins[face%skins.length],hair=allowed(hairColors,app.hair)||(age>66?'#a9b1b2':hairs[(face>>>4)%hairs.length]),eyes=allowed(eyeColors,app.eyes)||['#3a4b50','#4b5944','#473c36','#47677a'][(face>>>8)%4],shirt=s.scenario==='one'?'#e8e9e2':s.age<18?'#77958e':orgColor;
 const px=104,py=age<6?82:age<13?71:age<18?62:57,head=age<6?15:19,body=age<6?10:age<13?16:25;
 R(px-4,py+head+body+8,39,3,'#11192070');
 if(style==='long'||style==='wave'){R(px-1,py+5,6,head+body-2,hair);R(px+head,py+4,6,head+body-1,hair);if(style==='wave'){R(px-3,py+head+3,7,8,hair);R(px+head+2,py+head+7,7,8,hair)}}
 if(style==='pony'){R(px+head+2,py+2,6,12,hair);R(px+head+5,py+10,5,head+8,hair);R(px+head+2,py+7,6,3,'#d7cdc3')}
 if(style==='twin'){R(px-6,py+4,7,head+body-3,hair);R(px+head+3,py+4,7,head+body-3,hair);R(px-5,py+4,6,2,'#d7cdc3');R(px+head+3,py+4,6,2,'#d7cdc3')}
 if(style==='bob'){R(px,py+4,5,head+4,hair);R(px+head,py+4,5,head+4,hair)}
 R(px+3,py+(style==='crop'?3:0),head,head-(style==='crop'?3:0),hair);R(px+1,py+4,head+4,head-4,hair);
 R(px+4,py+5,head-2,head-4,skin);R(px+2,py+9,3,5,skin);R(px+head,py+9,3,5,skin);
 A.push('<g class="cl-citizen-eye">');R(px+6,py+10,2,2,eyes);R(px+head-5,py+10,2,2,eyes);A.push('</g>');R(px+Math.floor(head/2),py+14,4,1,'#9a6e63');
 if(style==='crop'){R(px+4,py+4,head-1,2,hair)}
 else if(style==='side'){R(px+4,py+2,head-1,5,hair);R(px+head-8,py+6,8,8,hair);R(px+head-4,py+13,5,4,hair)}
 else if(style==='short'){R(px+4,py+2,head-1,4,hair);R(px+2,py+3,7,5,hair)}
 else {R(px+4,py+2,head-1,4,hair);R(px+3,py+6,4,5,hair);R(px+head-1,py+6,4,head-5,hair)}
 if(age>65){R(px+5,py+14,3,1,'#a48a77');R(px+head-5,py+14,3,1,'#a48a77')}
 if(s.kind==='mutant'){R(px+2,py+8,2,7,'#94ada9');R(px+head-2,py+8,3,7,'#94ada9');R(px+5,py-3,3,6,'#647b7c');R(px+head-5,py-3,3,6,'#647b7c')}
 if(s.kind==='awakened'){R(px-5,py+3,2,2,'#ded2ff');R(px+head+6,py-1,2,2,'#ded2ff')}
 const by=py+head;R(px+8,by-1,7,4,skin);R(px+1,by+3,head+3,body,shirt);R(px+1,by+3,head+3,3,white);R(px-2,by+4,4,body-4,shirt);R(px+head+3,by+4,4,body-4,shirt);R(px+3,by+body,6,Math.min(10,H-by-body),shadow);R(px+head-4,by+body,6,Math.min(10,H-by-body),shadow);
 if(s.age>=18&&s.org!=='none')R(px+head-2,by+7,3,3,white);
 if(s.scenario==='one'){if(age>=18){R(px-3,by+8,head+9,3,'#b4b9b7');R(px+4,by+5,head-3,2,'#a3aa9f');R(px+8,py+14,7,2,'#a0776b');for(let i=0;i<3;i++)R(px+8+i*2,py+14,1,1,'#faf9eb');}if(style==='side'&&s.year>=2086){R(px-1,py+head-4,5,body-1,hair);R(px+head+1,py+head-4,5,body-1,hair)}}
 }
 A.push('</g>');
 // A minimal frame and color-key pixels, not text embedded in the art.
 R(0,0,W,2,shadow);R(0,H-2,W,2,shadow);R(0,0,2,H,shadow);R(W-2,0,2,H,shadow);
 R(5,5,28,4,shadow);R(6,6,8,2,accent);R(16,6,5,2,white);R(23,6,4,2,white);
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" class="'+(scene==='portrait'||s.presentation?.motion===false?'motion-off':'motion-on')+'" width="'+(scene==='portrait'?504:960)+'" height="'+(scene==='portrait'?552:504)+'" viewBox="'+(scene==='portrait'?'89 43 63 69':'0 0 '+W+' '+H)+'" shape-rendering="crispEdges"><style>'+(window.CityLifePresentation?.spriteCSS||'')+'</style>'+A.join('')+'</svg>');
}
const E=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
function btn(txt,fn,cls='cl-btn'){const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function link(id,t){const a=E('a','cl-btn',t);a.href='#'+id;return a}
const css=`
.cl-game{--cl-ink:#222a2c;--cl-line:#b3b8b0;--cl-paper:#f4f3ec;--cl-mute:#636b65;--cl-accent:#526f66;max-width:930px;margin:0 auto 30px;font:14px/1.7 var(--font,Galmuri11,monospace);color:var(--cl-ink);min-width:0;word-break:keep-all;overflow-wrap:anywhere}.cl-game *{box-sizing:border-box}.cl-game h2,.cl-game h3,.cl-game p{margin:0}.cl-game h2{font-size:23px;line-height:1.35;letter-spacing:-.04em}.cl-game h3{font-size:15px;line-height:1.55}.cl-game p{font-size:13px;line-height:1.8}.cl-small{font-size:11px!important;color:var(--cl-mute);line-height:1.65}.cl-mono{font-size:10px;letter-spacing:.09em;color:var(--cl-mute)}.cl-header{border-top:2px solid var(--cl-ink);border-bottom:1px solid var(--cl-ink);padding:11px 0;margin:5px 0 14px;display:grid;gap:4px}.cl-frame{border:1px solid #303736;background:var(--cl-paper);padding:13px;margin:10px 0;box-shadow:3px 3px #b6bbb3;min-width:0;display:grid;gap:9px}.cl-pixel{border:1px solid #273333;background:#25313b;margin:0;overflow:hidden;min-width:0;box-shadow:3px 3px #afb6ae}.cl-pixel img{width:100%;height:auto;display:block;aspect-ratio:40/21;image-rendering:pixelated;image-rendering:crisp-edges}.cl-pixel figcaption{background:#232c31;color:#e7e8dc;padding:6px 8px;display:flex;justify-content:space-between;gap:6px;font-size:10px;line-height:1.4;flex-wrap:wrap}.cl-top{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(210px,.85fr);gap:12px;align-items:start;margin:12px 0}.cl-id{border:1px solid #333e3a;background:#eceee6;padding:10px;display:grid;gap:7px;box-shadow:2px 2px #b7bdb4}.cl-id h2{font-size:22px}.cl-tagline{border-left:4px solid var(--cl-accent);padding-left:8px}.cl-tags{display:flex;flex-wrap:wrap;gap:5px}.cl-chip{font-size:10px;border:1px solid #9ba69c;padding:3px 6px;background:#f3f4ee;line-height:1.45}.cl-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.cl-metric{background:#f4f3ed;border:1px solid #b2bbb2;padding:6px 8px;display:grid;gap:3px;min-width:0}.cl-metric b{font-size:13px}.cl-meter{height:7px;border:1px solid #7f8a80;background:#d9ded5;overflow:hidden}.cl-meter i{display:block;height:100%;background:var(--cl-fill,#58796b)}.cl-tabbar{display:flex;gap:4px;flex-wrap:wrap;border-bottom:1px solid #606d66;padding-bottom:6px;margin:15px 0 8px}.cl-tab,.cl-btn{font:inherit;font-size:12px;text-align:center;text-decoration:none;display:inline-flex;justify-content:center;align-items:center;border:1px solid #53615a;background:#eeefe8;color:#222a2c;padding:8px 11px;cursor:pointer;box-shadow:inset 1px 1px #fff,inset -1px -1px #b4bcb2;line-height:1.4;min-height:34px;touch-action:manipulation}.cl-tab:hover,.cl-btn:hover{background:#dce4d9}.cl-btn:focus-visible,.cl-tab:focus-visible,.cl-choice:focus-visible,.cl-select:focus-visible{outline:2px dashed #24382e;outline-offset:3px}.cl-tab[aria-pressed=true],.cl-primary{background:#263934;color:#f3f7eb;border-color:#263934;box-shadow:none}.cl-primary:hover,.cl-tab[aria-pressed=true]:hover{background:#435b51}.cl-btn:disabled{opacity:.45;cursor:default}.cl-actions{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:8px 0}.cl-grow{flex:1}.cl-year{display:flex;gap:10px;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;border-bottom:1px solid var(--cl-line);padding-bottom:7px}.cl-year strong{font-size:22px;line-height:1.3}.cl-choice{width:100%;text-align:left;display:grid;grid-template-columns:25px minmax(0,1fr) 18px;align-items:center;gap:8px;background:#f9f8f1;border:1px solid #929d92;padding:11px 9px;color:#202a26;font:inherit;cursor:pointer;touch-action:manipulation;box-shadow:2px 2px #c7cdc4}.cl-choice:hover{background:#e7efe3;border-color:#556c5b}.cl-choice strong{font-size:13px;line-height:1.6}.cl-choice small{display:block;font-size:10px;color:#69736a;line-height:1.6;margin-top:3px}.cl-choices{display:grid;gap:8px}.cl-choose-mark{font-size:12px;color:#65766a}.cl-focus{display:grid;gap:4px;border-top:1px solid var(--cl-line);padding-top:8px}.cl-select{width:100%;font:inherit;font-size:12px;color:#24322b;background:#faf9f1;border:1px solid #849086;padding:8px}.cl-deltas{display:flex;flex-wrap:wrap;gap:4px}.cl-delta{border:1px solid #aeb6aa;padding:3px 6px;font-size:10px;background:#eef0e9}.cl-pos{color:#315e46}.cl-neg{color:#8b4349}.cl-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cl-record{border-top:1px solid var(--cl-line);padding:9px 0;display:grid;gap:4px}.cl-record h3{font-size:13px}.cl-record p{font-size:12px}.cl-contact{padding:10px;border:1px solid #aeb9ad;background:#f2f3eb;display:grid;gap:5px}.cl-contact b{font-size:13px}.cl-job{padding:8px 0;border-bottom:1px solid #c0c7bd;display:grid;gap:3px}.cl-job strong{font-size:13px}.cl-job span{font-size:11px;color:#657164}.cl-warning{border:1px dashed #8d9b8b;padding:9px;font-size:11px!important;background:#f1f1e8;color:#576356}.cl-options{display:grid;gap:8px}.cl-options label{font-size:12px;display:flex;gap:6px;align-items:flex-start}.cl-options input{accent-color:#466858}.cl-section-title{border-bottom:1px solid #819083;padding-bottom:4px;margin:13px 0 7px!important}.cl-statline{display:flex;justify-content:space-between;gap:6px;font-size:12px;border-bottom:1px dotted #aeb8ac;padding:5px 0}.cl-art-title{color:#ecebe0;background:#27343b;border:1px solid #283234;padding:14px;display:grid;gap:6px}.cl-art-title h2{font-size:clamp(26px,5vw,39px);letter-spacing:-.02em}.cl-art-title p{font-size:12px;color:#c3d3cb}.cl-birth-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.cl-birth-grid .cl-metric{padding:10px}.cl-birth-grid b{font-size:15px}.cl-history-note{font-size:10px!important;color:#7b6652}.cl-scroll-list{max-height:640px;overflow:auto;overscroll-behavior:contain;padding-right:5px}.cl-copy{width:100%;height:130px;border:1px solid #8b998e;background:#fcfbf4;font:12px/1.6 var(--font,monospace);padding:8px}.cl-archive-card{border-left:4px solid #687f72;padding:9px 11px;background:#e9ede4;display:grid;gap:5px;margin-bottom:8px}.cl-result-title{font-size:24px!important}.cl-death .cl-frame{background:#f1eee4}.cl-tabbar button{white-space:nowrap}.cl-price{font-size:17px!important;line-height:1.3}.cl-note{font-size:11px;color:#59665d}.cl-story{font-size:14px!important;line-height:1.95!important}.cl-checkpoint{color:#64746b;font-size:10px}
.cl-story,.cl-preline{white-space:pre-line}.cl-playback{display:grid;gap:7px;border:1px solid #87988e;background:#e8ede5;padding:10px}.cl-playback .cl-actions{margin:0}.cl-playback-status{font-size:11px;color:#42594d}.cl-chapter{border-left:3px solid #819885;padding-left:9px;display:grid;gap:3px}.cl-dossier{display:grid;gap:9px}.cl-dossier summary{cursor:pointer;font-weight:bold;font-size:13px;padding:8px 0}.cl-dossier p{white-space:pre-line}.cl-preview-omega img{aspect-ratio:214/111}.cl-choice[disabled]{opacity:.5;cursor:wait}.cl-story-note{padding:7px 9px;border-left:3px solid #728d81;background:#edf1e9;color:#486353}.cl-year:focus{outline:none}.cl-year{scroll-margin-top:12px}
.cl-route-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:3px 0}.cl-route{display:grid;gap:3px;text-align:left;min-width:0;padding:10px;border:1px solid #87938c;border-left:4px solid var(--route-color,#778879);background:#faf9f1;color:#202a26;font:inherit;cursor:pointer;touch-action:manipulation}.cl-route strong{font-size:14px;line-height:1.4}.cl-route small{font-size:10px;color:#667166}.cl-route[aria-pressed=true]{background:#273631;color:#f4f5ed;border-color:#273631;border-left-color:var(--route-color)}.cl-route[aria-pressed=true] small,.cl-route[aria-pressed=true] .cl-mono{color:#c4d1c7}.cl-route-desc{border:1px solid #aeb8ae;background:#ecefe6;padding:10px}.cl-creator{display:grid;grid-template-columns:minmax(130px,.8fr) minmax(0,1.2fr);gap:12px;align-items:start}.cl-preview{border:1px solid #59665e;background:#e4e9df;display:grid;gap:6px;padding:8px}.cl-preview img{width:100%;max-height:250px;object-fit:contain;image-rendering:pixelated;display:block;background:#35433f;aspect-ratio:63/69}.cl-custom-controls{display:grid;gap:7px}.cl-setup-field{display:grid!important;gap:4px!important;align-items:stretch!important}.cl-name{width:100%;padding:8px;border:1px solid #849086;background:#faf9f1;font:inherit;font-size:12px}.cl-route:focus-visible{outline:2px dashed #24382e;outline-offset:2px}.cl-options h3{margin-top:7px}.cl-route-grid button:last-child:nth-child(odd){grid-column:1/-1}
@media(max-width:520px){.cl-creator{grid-template-columns:1fr}.cl-preview{grid-template-columns:108px minmax(0,1fr);align-items:center}.cl-route-grid{gap:5px}.cl-route{padding:7px}.cl-route strong{font-size:12px}}
@media(max-width:680px){.cl-top{grid-template-columns:1fr;gap:10px}.cl-id{grid-template-columns:minmax(0,1fr);padding:9px}.cl-id h2{font-size:19px}.cl-game h2{font-size:20px}.cl-columns{grid-template-columns:1fr}.cl-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.cl-frame{padding:10px}.cl-btn,.cl-tab{font-size:11px;padding:8px 9px}.cl-choice{min-height:49px;padding:9px 7px}.cl-choice strong{font-size:13px}.cl-game .cl-story{font-size:13px!important}.cl-art-title h2{font-size:27px}.cl-pixel figcaption{font-size:9px}.cl-scroll-list{max-height:520px}.cl-year strong{font-size:19px}.cl-birth-grid b{font-size:13px}}@media(prefers-reduced-motion:reduce){.cl-game *{scroll-behavior:auto!important}}
`;
function style(){if(!document.getElementById('city-life-style')){const n=E('style');n.id='city-life-style';n.textContent=css+(window.CityLifePresentation?.css||'');document.head.append(n)}}
function figure(s,scene){const f=E('figure','cl-pixel'),im=E('img');im.src=pixel(s,scene);im.alt='크로스 시티 '+scene+' 장면 · '+ageLabel(s)+' 픽셀 일러스트';im.width=960;im.height=504;const motionNote=window.CityLifeArt?.describe(s,scene);if(motionNote)im.title=motionNote;const cap=E('figcaption');cap.append(E('span','','CITYNET / LIFE #'+s.id.toUpperCase()),E('span','',isUnique(s)?timeLabel(s):s.year+' A.D. · '+phase(s.age)));f.append(im,cap);window.CityLifePresentation?.decorateFigure(f,s,scene);return f}
function deltaRow(d,subject){const row=E('div','cl-deltas');const labels=subject?labelsFor(subject):D.statLabels;for(const [k,v] of Object.entries(d||{})){if(!v||subject&&isUnique(subject)&&!labels[k])continue;const good=['stress','hunger','exposure'].includes(k)?v<0:v>0;const text=(labels[k]||k)+' '+(v>0?'+':'−')+(k==='money'?money(Math.abs(v)):Math.abs(v));row.append(E('span','cl-delta '+(good?'cl-pos':'cl-neg'),text))}return row}
function meter(label,val,color){const n=E('div','cl-metric'),head=E('div','cl-statline'),b=E('div','cl-meter'),i=E('i');head.append(E('span','',label),E('b','',whole(val)+' / 100'));i.style.width=clamp(val)+'%';if(color)b.style.setProperty('--cl-fill',color);b.append(i);n.append(head,b);return n}
function field(label,value){const n=E('div','cl-metric');n.append(E('span','cl-small',label),E('b','',value));return n}
function render(container){
 style();const root=E('section','cl-game');container.append(root);let s=load(),view='welcome',tab='life',auto=s?.playback?.enabled!==false,autoChoices=s?.playback?.choose===true,timer=null,speed=s?.playback?.speed||8000,readingTime=s?.playback?.readingTime!==false,saved=true,archiveView=null;
 const lifecycle=new AbortController();if(window.__cityLifeCleanup)window.__cityLifeCleanup();window.__cityLifeCleanup=()=>{clearTimeout(timer);lifecycle.abort()};
 document.addEventListener('visibilitychange',()=>{clearTimeout(timer);timer=null;if(!document.hidden){if(auto&&view==='play'&&tab==='life'&&root.isConnected)draw(false);else schedule()}},{signal:lifecycle.signal});
 let setup={era:'current',gentle:true,scenario:'ordinary',entry:'birth',sex:'random',name:'',appearance:{hair:'random',eyes:'random',style:'random'}};
 let setupSeed=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;
 function persist(){if(s){s.playback={enabled:auto,choose:autoChoices,speed,readingTime};s.presentation=s.presentation||{motion:true};saved=save(s);if(s.ended)archiveLife(s)}}
 function stop(){if(timer!==null){clearTimeout(timer);timer=null}}
 function nav(v){stop();view=v;draw(true)}
 function start(){
  if(s&&!s.ended&&!confirm('진행 중인 삶을 새 삶으로 교체할까요? 이전에 완료한 삶의 기록은 유지됩니다.'))return;
  stop();const presentation=s?.presentation||{motion:true};s=newLife(setupSeed,setup);s.presentation=presentation;setupSeed=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;tab='life';view='play';auto=true;persist();draw(true)
 }
 function header(k,title,sub){const h=E('header','cl-header');h.append(E('span','cl-mono',k),E('h2','',title),E('p','cl-small',sub));root.append(h)}
 function welcome(){
  header('CITYNET / ORIGINAL LIFE SIMULATOR','ONE LIFE : CROSS CITY','2086 · 크로스 시티 인생 시뮬레이터');
  const sample=s||newLife(20861210,{era:'current',gentle:true});
  const title=E('div','cl-art-title');title.append(E('span','cl-mono','PSYCHIC AGE / ONE LIFE'),E('h2','','이번에는 어떤 삶인가.'),E('p','','태어날 곳도, 가족도, 몸에 나타날 변화도 고를 수 없다. 그러나 살아가며 어떤 선택을 할지는 당신의 몫이다.'));root.append(title,figure(sample,'city'));
  const counts=S.stats(),facts=E('div','cl-birth-grid');facts.append(field('고유 서사 장면',counts.authoredScenes+'개'),field('고유 서사 선택',counts.authoredChoices+'개'),field('상황·선택 조합',counts.contextChoiceCombinations.toLocaleString('ko-KR')+'가지'),field('시민 사건',D.events.length+'개 + 생애 사건'));root.append(facts);
  const box=E('div','cl-frame');box.append(E('h3','','새로운 삶의 시작'),E('p','','일반 인생은 한 해씩, 고유 인물은 사건과 장면을 따라 진행됩니다. 이전의 선택은 기억과 관계, 다음 장면에 남습니다.'));
  const settings=E('div','cl-options');
  const scenarioBox=E('div','cl-route-grid');
  function selector(label,options,value,onChange,disabled=false){
   const wrap=E('label','cl-setup-field'),caption=E('span','cl-small',label),sel=E('select','cl-select');
   for(const [v,t] of options){const o=E('option','',t);o.value=v;sel.append(o)}
   sel.value=value;sel.disabled=disabled;sel.setAttribute('aria-label',label);sel.addEventListener('change',()=>onChange(sel.value));wrap.append(caption,sel);return wrap
  }
  const selected=route(setup.scenario);
  for(const p of D.scenarios){const button=btn('',()=>{setup.scenario=p.id;setup.entry=p.id==='one'?'current':p.id==='omega'?'beginning':p.id==='ordinary'||p.id==='history'?'birth':'milestone';setup.name='';setup.sex='random';setup.appearance={hair:'random',eyes:'random',style:'random'};draw(false)},'cl-route');button.style.setProperty('--route-color',p.color);button.setAttribute('aria-pressed',String(p.id===selected.id));button.setAttribute('aria-label',p.name);button.append(E('span','cl-mono',p.en),E('strong','',p.name),E('small','',p.id==='ordinary'?'2086년 / 무작위 연도':p.year+'년 주요 시점'));scenarioBox.append(button)}
  settings.append(E('h3','','01 / 인생 시나리오'),scenarioBox,E('p','cl-route-desc',selected.desc));
  if(selected.id==='ordinary')settings.append(selector('출생 연도',[['current','2086년 출생'],['random','2074–2086년 무작위 출생']],setup.era,v=>{setup.era=v;refresh()}));
  else if(selected.id==='omega')settings.append(selector('시작 지점',[['beginning','줄리안의 인간 시절부터 · 전편'],['current','2086년 하수도의 맨 이터부터']],setup.entry,v=>{setup.entry=v;refresh()}));
  else if(selected.id==='one')settings.append(selector('시작 지점',[['current','2086년 현재 · 병동 생활'],['milestone','2052년 · 최초 각성부터'],['birth','2032년 · 어린 시절부터']],setup.entry,v=>{setup.entry=v;refresh()}));
 else settings.append(selector('시작 지점',[['birth',selected.id==='history'?'2052년 탄생부터':selected.birth+'년 탄생부터'],['milestone',selected.year+'년 · '+selected.age+'세 주요 시점부터']],setup.entry,v=>{setup.entry=v;refresh()}));
  settings.append(E('h3','',isUnique({scenario:selected.id})?'02 / 고유 캐릭터 프로필':'02 / 캐릭터 커스터마이징'));
  const creator=E('div','cl-creator'),portrait=E('div','cl-preview'),img=E('img'),info=E('p','cl-small');img.alt='선택한 캐릭터의 실시간 픽셀도트 외모 미리보기';portrait.append(img,info);
  const controls=E('div','cl-custom-controls');
  function refresh(){
   const draft=newLife(setupSeed,{...setup,entry:'birth'});
   const preview={...draft,age:20,year:isUnique(draft)?selected.year:draft.birthYear+20,kind:['one','angel'].includes(selected.id)?'awakened':['omega','slayer'].includes(selected.id)?'mutant':'human',org:['angel','slayer'].includes(selected.id)?'atlas':selected.id==='nemesis'?'nemesis':'none'};
   if(selected.id==='omega'){preview.omega={...(preview.omega||{}),phase:'sewer'};preview.flags={...preview.flags,omegaLargeBody:true,omegaScales:true,omegaSpines:true,omegaBlind:true};portrait.classList.add('cl-preview-omega')}
   img.src=pixel(preview,'portrait');if(isUnique(draft)){info.textContent=draft.scenario==='one'?'아이 · 백금발 / 녹안 / 고유 외형':'오메가 · 검은 비늘과 가시 / 변이체';return}info.textContent=draft.sex+' · '+(hairColors.find(x=>x[0]===draft.appearance.hair)?.[1]||'')+' / '+(eyeColors.find(x=>x[0]===draft.appearance.eyes)?.[1]||'')+' · 성인 외형 미리보기';
  }
  if(isUnique({scenario:selected.id})){controls.append(E('h3','',selected.id==='one'?'아이 (Ai) / THE ONE':'오메가 / OMEGA'),E('p','cl-small',selected.id==='one'?'불치병, 에드윈과의 어린 시절, 어사일럼 제약 모델, 2052년 최초 각성, 불로불사. 이름·성별·고유 외형은 고정된다.':'줄리안 F. 스콧. 인간 시절 31세·180cm·71kg. 도박으로 인한 몰락, 원형 인자 실험, 탈출과 하수도 생활을 따라간다. 현재는 몸길이 8m의 맨 이터이며 연령·체중은 미상이다.'),E('p','cl-warning','이 두 캠페인은 일반 인생과 별도입니다. 학업·취업·연봉·승진·은퇴 대신 고유 사건과 신체·관계 지표로 진행됩니다.'));}
  else {controls.append(selector('성별',[['random','무작위'],['여성','여성'],['남성','남성']],selected.sex||setup.sex,v=>{setup.sex=v;refresh()},!!selected.sex));
  if(selected.sex)controls.append(E('p','cl-small','이 시나리오는 세계관의 특수 개체·병종 조건에 따라 성별이 고정됩니다.'));
  const nameLabel=E('label','cl-setup-field'),nameInput=E('input','cl-name');nameInput.type='text';nameInput.maxLength=32;nameInput.placeholder=selected.id==='one'?'아이 (Ai)':selected.id==='omega'?'오메가 (Omega)':'비워 두면 무작위 이름';nameInput.value=setup.name;nameInput.setAttribute('aria-label','캐릭터 이름');nameInput.addEventListener('input',()=>{setup.name=nameInput.value});nameLabel.append(E('span','cl-small','이름 / 선택 사항'),nameInput);controls.append(nameLabel);
  controls.append(selector('머리색',hairColors,setup.appearance.hair,v=>{setup.appearance.hair=v;refresh()}),selector('눈색',eyeColors,setup.appearance.eyes,v=>{setup.appearance.eyes=v;refresh()}),selector('헤어스타일',hairStyles,setup.appearance.style,v=>{setup.appearance.style=v;refresh()}));
  const randomBtn=btn('외형 무작위 다시 뽑기',()=>{setupSeed=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;setup.appearance={hair:'random',eyes:'random',style:'random'};draw(false)});
  controls.append(randomBtn);}creator.append(portrait,controls);settings.append(creator,E('p','cl-small',isUnique({scenario:selected.id})?'참고 외형과 프로필을 반영한 전용 도트입니다. 실험의 경과에 따라 몸의 형태가 바뀝니다. 세부 사건과 선택 결과는 게임 각색입니다.':'성인 외형 미리보기의 색상과 헤어스타일은 실제 캐릭터에 유지됩니다. 출생부터 시작하면 나이에 따라 체격이 달라집니다. 일반 인생의 가정환경과 능력은 여전히 무작위입니다.'));
  const l=E('label'),c=E('input');c.type='checkbox';c.checked=setup.gentle;c.addEventListener('change',()=>setup.gentle=c.checked);l.append(c,E('span','','부드러운 모드 · 이른 생애 종료를 막고 고령기의 위험을 줄입니다. 특수 시나리오의 첫 주요 사건은 보호됩니다.'));if(!isUnique({scenario:selected.id}))settings.append(E('h3','','03 / 게임 설정'),l);box.append(settings);refresh();
  if(s?.flags.storyUpdated){box.append(E('p','cl-warning',s.flags.omegaRestarted?'오메가의 상세 기록을 인간 시절부터 다시 엽니다. 이전 진행 기록은 함께 보관되어 있습니다.':'장면과 관계가 이어지는 새 서사로 갱신했습니다. 이전 진행 기록은 함께 보관되어 있습니다.'));if(s.previousCampaign)box.append(copyBox(JSON.stringify(s.previousCampaign,null,2),'업데이트 이전 기록 원본 복사'));}
  if(s?.flags.restartedSpecial){box.append(E('p','cl-warning','이전 특수 루트는 일반 인생으로 잘못 구성되어 새 전용 시나리오의 시작점으로 이동했습니다. '+(s.flags.legacyPreserved?'기존 원본 기록은 브라우저에 별도 보관했습니다.':'이전 원본은 새 진행을 저장하기 전까지 기존 저장 영역에 남아 있습니다.')));const old=jsonGet('citynet.city-life.legacy-special.v2',null);if(old)box.append(copyBox(JSON.stringify(old,null,2),'이전 버전 특수 기록 원본 복사'))}
  const actions=E('div','cl-actions');if(s&&!s.ended)actions.append(btn(s.name+'의 '+ageLabel(s)+' 기록 이어하기 →',()=>{view='play';tab='life';draw(true)},'cl-btn cl-primary'));if(s&&s.ended)actions.append(btn('마지막 삶 다시 보기',()=>{view='play';tab='life';draw(true)}));actions.append(btn('선택한 삶 시작하기 →',start,s&&!s.ended?'cl-btn':'cl-btn cl-primary'),btn('지난 삶의 기록 ('+archive().length+')',()=>nav('archive')));box.append(actions);root.append(box,E('p','cl-warning','PSYCHIC AGE의 프로필과 연혁을 바탕으로 한 창작 게임입니다. 대사와 세부 사건, 선택 결과는 가상 분기이며 공식 설정이나 선점을 변경하지 않습니다. 진행 기록은 현재 브라우저에 저장됩니다.'),link('guide','← 참가 안내'))
 }
 function identity(){
  if(isUnique(s)&&s.specialRev){const n=E('div','cl-id');n.style.setProperty('--cl-accent',s.scenario==='one'?'#a186cc':'#687c81');const id=E('div','cl-tagline');id.append(E('span','cl-mono',s.scenario==='one'?'SPECIAL FILE / THE ONE':'SPECIAL FILE / MAN EATER'),E('h2','',s.name),E('p','cl-small',ageLabel(s)+' · '+uniqueStatus(s)));n.append(id);const tags=E('div','cl-tags');[uniquePlace(s),s.scenario==='one'?(s.year>=2052?'염동력 · 불로불사':'만성 질환 · 치료 중'):s.omega?.phase==='human'?'180cm · 71kg':s.flags.omegaSpines?'체고 1.8m · 몸길이 8m':'실험 경과에 따른 신체 변이'].forEach(t=>tags.append(E('span','cl-chip',t)));n.append(tags);const m=E('div','cl-metrics');for(const x of S.metrics(s))m.append(meter(x.label,x.value,x.bad?'#b87979':undefined));if(s.contacts.eddie)m.append(meter('에디와의 유대',s.contacts.eddie.bond,'#a186cc'));n.append(m);return n}
  const dis=district(s.district),n=E('div','cl-id');n.style.setProperty('--cl-accent',D.orgs[s.org][1]);
  const id=E('div','cl-tagline');id.append(E('span','cl-mono','CITIZEN FILE / '+s.id.toUpperCase()),E('h2','',s.name),E('p','cl-small',s.age+'세'+(s.flags.immortal?' (외견 20세)':'')+' · '+s.sex+' · '+kindName(s.kind)+' · '+phase(actualAge(s))));n.append(id);
  const tags=E('div','cl-tags');[routeName(s),D.orgs[s.org][0],s.retired?'은퇴':getJob(s.job)?.name||'직업 없음',dis.name,s.power?s.power[0]:s.mutation?s.mutation:'미발현'].forEach(t=>tags.append(E('span','cl-chip',t)));n.append(tags);
  const metrics=E('div','cl-metrics');metrics.append(meter('건강',s.health,'#719578'),meter('행복',s.mood,'#b79a63'),meter('스트레스',s.stress,'#b87979'),meter('실무',s.skill,'#7587a7'));const m=field('보유 자산',money(s.money));m.querySelector?.('b')?.classList.add('cl-price');metrics.append(m,field('학업·지식',whole(s.learn)+' / 100'));n.append(metrics);return n
 }
 function focusPanel(){
  const box=E('div','cl-focus'),label=E('label','cl-small',isUnique(s)?'다음 장면에서 마음에 두는 것':'다음 한 해의 생활 우선순위'),select=E('select','cl-select'),desc=E('p','cl-small');
  const available=isOmega(s)?S.focuses(s):isUnique(s)?uniqueFocuses(s).filter(x=>x[0]!=='power'||s.year>=2052):focuses;
  select.setAttribute('aria-label','생활 우선순위');for(const [id,t] of available){const o=E('option','',t);o.value=id;select.append(o)}select.value=s.focus;desc.textContent=available.find(x=>x[0]===s.focus)?.[2]||'';
  select.addEventListener('change',()=>{s.focus=select.value;desc.textContent=available.find(x=>x[0]===s.focus)?.[2]||'';persist()});label.append(select);box.append(label,desc);return box
 }
 function delay(){return window.CityLifePresentation?.readingDelay(s,speed,readingTime)||speed}
 function playbackPanel(){
  const panel=E('div','cl-playback'),buttons=E('div','cl-actions');panel.setAttribute('aria-label','자동 진행 설정');
  const toggle=btn(auto?'자동 진행 켜짐 · 일시정지':'자동 진행 꺼짐 · 재생',()=>{auto=!auto;stop();persist();draw(false)},auto?'cl-btn cl-primary':'cl-btn');toggle.setAttribute('aria-pressed',String(auto));buttons.append(toggle);
  const mode=E('select','cl-select');mode.style.width='auto';mode.setAttribute('aria-label','자동 선택 방식');for(const [v,label] of [['manual','선택은 직접 하기'],['automatic','선택까지 자동 진행']]){const o=E('option','',label);o.value=v;mode.append(o)}mode.value=autoChoices?'automatic':'manual';mode.addEventListener('change',()=>{autoChoices=mode.value==='automatic';persist();draw(false)});buttons.append(mode);
  const sp=E('select','cl-select');sp.style.width='auto';sp.setAttribute('aria-label','자동 진행 속도');for(const [v,label] of [[18000,'천천히 · 기본 18초'],[8000,'보통 · 기본 8초'],[2500,'빠르게 · 기본 2.5초']]){const o=E('option','',label);o.value=String(v);sp.append(o)}sp.value=String(speed);sp.addEventListener('change',()=>{speed=Number(sp.value);persist();draw(false)});buttons.append(sp);panel.append(buttons);
  const preferences=E('div','cl-reading-options');
  function check(label,checked,onChange){const wrap=E('label','cl-reading-option'),input=E('input');input.type='checkbox';input.checked=checked;input.setAttribute('aria-label',label);input.addEventListener('change',()=>{onChange(input.checked);persist();draw(false)});wrap.append(input,E('span','',label));preferences.append(wrap)}
  check('분량에 맞춰 읽는 시간 늘리기',readingTime,value=>{readingTime=value});
  check('도트와 장면 움직임',s.presentation?.motion!==false,value=>{s.presentation={...(s.presentation||{}),motion:value}});panel.append(preferences);
  const seconds=Math.ceil(delay()/1000),running=auto&&(!s.pending||autoChoices);
  let message=!auto?'읽는 동안 멈춥니다. 다음 장면은 직접 넘길 수 있습니다.':s.pending&&!autoChoices?'선택을 기다립니다. 선택한 결과를 보여 준 뒤 다음 장면으로 자동 이동합니다.':s.pending?'약 '+seconds+'초 뒤 현재 성향에 따라 선택합니다. 그 전에 직접 선택해도 됩니다.':'약 '+seconds+'초 뒤 다음 장면으로 이어집니다. 아래 버튼으로 바로 넘길 수도 있습니다.';
  if(running&&readingTime&&delay()>speed)message+=' 지금 장면의 분량에 맞춘 읽기 시간입니다.';
  const status=E('p','cl-playback-status',message);status.setAttribute('role','status');panel.append(status);
  if(running){const track=E('div','cl-progress-track'),fill=E('span','cl-progress-fill');track.setAttribute('aria-hidden','true');fill.style.setProperty('--cl-reading-ms',delay()+'ms');track.append(fill);panel.append(track)}
  return panel;
 }
 function tick(){
  timer=null;if(!auto||!s||s.ended||tab!=='life'||view!=='play'||!root.isConnected||document.hidden)return;
  if(typeof location!=='undefined'&&location.hash&&location.hash!=='#'+ID)return;
  if(s.pending){if(!autoChoices)return;choice(s,S.autoChoice(s));}else advance(s);
  persist();draw(false);focusYear(false);
 }
 function schedule(){if(timer!==null){clearTimeout(timer);timer=null}if(auto&&s&&!s.ended&&view==='play'&&tab==='life'&&root.isConnected&&!document.hidden&&(!s.pending||autoChoices))timer=setTimeout(tick,delay())}
 function focusYear(moveFocus=true){const target=root.querySelector?.('.cl-year');if(target){if(moveFocus){target.setAttribute('tabindex','-1');target.focus({preventScroll:true})}target.scrollIntoView({block:'start',behavior:'auto'})}}
 function manual(){stop();if(advance(s)){persist();draw(false);focusYear()}}
 function choose(i,token){if(!s.pending||s.pending.token!==token)return;stop();if(choice(s,i)){persist();draw(false);focusYear()}}
 function life(){
  const top=E('div','cl-top');top.append(figure(s,s.pending?.scene||s.last.scene||district(s.district).scene),identity());root.append(top);
  const box=E('div','cl-frame'),year=E('div','cl-year');year.append(E('strong','',timeLabel(s)),E('span','cl-mono',isUnique(s)?'CHARACTER CAMPAIGN / 장면 기록':s.year>2086?'FICTIONAL FUTURE / 가상 미래':s.year<2052?'PRE-PSYCHIC ERA / 각성 이전':'CITYNET TIMELINE / 설정 연혁'));box.append(year);
  if(isUnique(s)&&s.specialRev===3){const progress=S.progress(s),chapter=E('div','cl-chapter');chapter.append(E('span','cl-mono',progress.label+(progress.total?' · '+progress.done+'/'+progress.total:' · 선택 '+progress.done+'회')),E('p','cl-small',progress.detail));box.append(chapter)}
  if(!s.ended)box.append(playbackPanel());
  if(s.ended){ending(box);root.append(box);return}
  if(D.history[s.year]&&!isUnique(s)){const [t,b]=D.history[s.year];const note=E('div','cl-warning');note.append(E('span','cl-mono','HISTORICAL RECORD / 설정 연혁'),E('h3','',t),E('p','',b));box.append(note)}
  if(s.pending){
   const event=s.pending;box.append(E('span','cl-mono','DECISION / 삶의 갈림길'),E('h2','',event.title),E('p','cl-story',event.body));
   if(s.age<6&&!isOmega(s))box.append(E('p','cl-small','유아기의 선택은 아이의 반응 또는 보호자의 선택을 추상화한 것입니다.'));
   if(s.last.notes?.length)box.append(E('p','cl-warning',s.last.notes.join(' ')));if(Object.keys(s.last.delta||{}).length)box.append(E('p','cl-small',isUnique(s)?'장면 사이의 변화':'이번 해의 생활 변화'),deltaRow(s.last.delta,s));
   const opts=E('div','cl-choices');event.options.forEach((o,i)=>{const b=btn('',()=>choose(i,event.token),'cl-choice'),mid=E('div');mid.append(E('strong','',o.text));if(o.meta)mid.append(E('small','',o.meta));b.append(E('span','cl-choose-mark',String(i+1).padStart(2,'0')),mid,E('span','cl-choose-mark','→'));opts.append(b)});box.append(opts,E('p','cl-small','선택하는 순간 현재 삶에 반영되며 저장됩니다. 모든 선택에 정답이 있는 것은 아닙니다.'));
  }else{
   box.append(E('span','cl-mono','LIFE JOURNAL / '+(isUnique(s)?routeName(s):phase(s.age))),E('h2','',s.last.title),E('p','cl-story',s.last.body));if(s.last.choice)box.append(E('p','cl-small','선택: '+s.last.choice));box.append(deltaRow(s.last.delta,s));
   const buttons=E('div','cl-actions');buttons.append(btn(isUnique(s)?'다음 장면으로 →':'+1년 살아가기 →',manual,'cl-btn cl-primary'));box.append(buttons);if(s.last.followup)box.append(E('p','cl-small cl-story-note','이 선택에서 이어지는 일이 다음 장면에 남아 있습니다.'));

  }
  box.append(focusPanel());root.append(box);
  const recent=s.journal.slice(-3).reverse(),foot=E('div','cl-frame');foot.append(E('h3','','최근 생애 기록'));for(const rec of recent)foot.append(E('p','cl-small',recordLabel(s,rec)+' · '+rec.title+(rec.choice?' / '+rec.choice:'')));foot.append(btn('전체 생애 기록 보기 →',()=>{stop();tab='journal';draw(true)}));root.append(foot)
 }
 function ending(box){
  box.append(E('span','cl-mono','END OF RECORD / '+(isOmega(s)?'OBSERVATION':s.age+' YEARS')),E('h2','cl-result-title',isUnique(s)?'고유 인물 기록의 끝':s.flags.immortal?'계속되는 삶 · 기록의 끝':'단 한 번뿐인 삶'),E('p','cl-story',s.last.body),E('p','cl-small','기록 종료 사유: '+s.ending.cause));
  const grid=E('div','cl-birth-grid');if(isUnique(s)){grid.append(field('기록',s.birthYear+'–'+s.year+' · '+ageLabel(s)),field('신체 상태',whole(s.health)+' / 100'),field('자율성',whole(s.independence)+' / 100'));if(s.contacts.eddie)grid.append(field('에디와의 유대',whole(s.contacts.eddie.bond)+' / 100'))}else grid.append(field('생애',s.birthYear+'–'+s.year+' · '+s.age+'세'),field('최종 자산',money(s.money)),field('가장 많은 자산',money(s.peakMoney)),field('총 경력',s.yearsWorked+'년'),field('마지막 건강',whole(s.health)+' / 100'),field('마지막 행복',whole(s.mood)+' / 100'));box.append(grid);
  const tags=E('div','cl-tags');badges(s).forEach(t=>tags.append(E('span','cl-chip',t)));box.append(E('h3','','삶에 남은 것'),tags,E('p','cl-small','이 표식은 이 삶의 특징이지 더 좋은 삶과 나쁜 삶을 가르는 순위가 아닙니다.'));
  const actions=E('div','cl-actions');actions.append(btn('생애 기록 전체 보기',()=>{tab='journal';draw(true)}),btn('결과 공유·내보내기',()=>{tab='export';draw(true)}),btn('다른 삶 시작하기 →',()=>nav('welcome'),'cl-btn cl-primary'));box.append(actions)
 }
 function profile(){
  if(isUnique(s)&&s.specialRev){
   const top=E('div','cl-top');top.append(figure(s,uniqueScene(s)),identity());root.append(top);const box=E('div','cl-frame');box.append(E('h3','','고유 개체 기록'),field('식별명',s.name),field('기록 시점',timeLabel(s)),field('현재 신체·지위',uniqueStatus(s)),field('생활 공간',uniquePlace(s)));
   const sections=isOmega(s)?window.CityLifeOmegaProfile||window.CityLifeOmega?.dossier:window.CityLifeAi?.dossier;
   if(Array.isArray(sections))for(const section of sections){const part=E('section','cl-dossier');part.append(E('h3','cl-section-title',section.title));if(section.text)part.append(E('p','',section.text));const grid=E('div','cl-birth-grid');for(const entry of section.entries||[])grid.append(field(entry[0],entry[1]));if(grid.childNodes.length)part.append(grid);box.append(part)}
   else box.append(E('p','',s.scenario==='one'?'2032년 출생. 2052년 최초 각성. 불치병과 두통을 앓으며 어사일럼 제약 모델로 활동했고, 각성 이후 염동력과 불로불사 특성을 갖는다.':'줄리안 F. 스콧. 인간 시절 31세·180cm·71kg. 현재 체고 1.8m·몸길이 8m·직립 4.5m, 연령과 체중은 미상.'));
   const m=E('div','cl-metrics');for(const x of S.metrics(s,true))m.append(meter(x.label,x.value,x.bad?'#b87979':undefined));box.append(E('h3','cl-section-title','현재 플레이의 상태'),m,E('p','cl-small','프로필은 제공된 설정을 기준으로 합니다. 수치·세부 대사·선택의 결과는 게임 속 가상 분기입니다.'));root.append(box);return
  }
  const top=E('div','cl-top');top.append(figure(s,district(s.district).scene),identity());root.append(top);
  const box=E('div','cl-frame');box.append(E('h3','','출생 기록'));
  const grid=E('div','cl-birth-grid');grid.append(field('시나리오',routeName(s)),field('출생 연도',s.birthYear+'년'),field('출생지',district(s.birthDistrict).name),field('가정환경',background(s.background).name),field('현재 주거',s.housing),field('초기 가족 지원',s.familySupport+' / 100'),field('학력',eduNames[s.education]||s.education));box.append(grid,E('p','',background(s.background).desc),E('p','',district(s.district).desc));
  const status=E('div','cl-frame');status.append(E('h3','','사이킥·괴이화 기록'),E('p','',s.kind==='awakened'?s.power[0]+' — '+s.power[1]:s.kind==='mutant'?s.mutation+' — 자아가 유지되는 게임 내 뮤턴트입니다.':'현재까지 확인된 발현 없음. 이후의 변화는 알 수 없습니다.'));
  if(s.flags.immortal)status.append(E('p','cl-small','불로불사 · 실제 나이 '+s.age+'세 / 외견 20세. 생애 종료 대신 기록 한도에서 생존 상태로 마감합니다.'));
  if(s.flags.manifested)status.append(E('p','cl-small','최초 확인: '+s.flags.manifestedAge+'세 · '+(s.birthYear+s.flags.manifestedAge)+'년'));
  const m=E('div','cl-metrics');for(const k of statKeys)if(k!=='powerSkill'||s.kind==='awakened')m.append(meter(D.statLabels[k],s[k],k==='stress'?'#b87979':undefined));status.append(m,E('p','cl-small','성향 및 능력 수치는 게임 속 변화입니다. 소속 성향 검사 결과와는 연결되지 않습니다.'));root.append(box,status);
  const cash=E('div','cl-frame');cash.append(E('h3','','경제와 경력'),field('현재 자산',money(s.money)),field('최고 자산',money(s.peakMoney)),field('최근 연간 수입 · 게임 내 실수령/지원',money(s.yearIncome)),field('최근 연간 생활비',money(s.yearCost)),field('가상 연봉 · 취업 중',money(wage(s))),field('현재 경력 단계',s.job?s.jobLevel+' / 5':'—'));for(const [id,n] of Object.entries(s.career).sort((a,b)=>b[1]-a[1]))cash.append(E('p','cl-small',(getJob(id)?.name||id)+' · '+n+'년'));root.append(cash)
 }
 function contacts(){
  if(isUnique(s)&&s.specialRev){const b=E('div','cl-frame');b.append(E('h3','','고유 인물과의 관계'));if(s.scenario==='one'){if(s.contacts.eddie){const c=E('div','cl-contact');c.append(E('span','cl-mono','EDWIN / EDDIE'),E('b','','에드윈 (에디)'),E('p','',s.year>=2068?'소아병동 시절부터의 소꿉친구이자 주치의. 현재의 관계는 선택으로 달라진다.':'병동에서 만나 오랫동안 함께해 온 소꿉친구.'),meter('유대',s.contacts.eddie.bond,'#a186cc'));b.append(c)}else b.append(E('p','','아직 소아병동에서 에드윈을 만나기 전이다.'));b.append(E('h3','','어사일럼과 대중'),E('p','','치료와 연구, 광고 모델 활동 및 인류의 어머니라는 호칭으로 이어지는 관계. 대중의 관심과 자신의 자율성은 서로 다른 지표다.'))}else{b.append(E('h3','','THE ONE / 마마'),E('p','','원형 인자와 변이의 기억에 얽혀 있는 존재. 오메가는 더 원을 향한 분노를 기억하지만, 그 감정이 모든 선택의 정답이 되지는 않는다.'),E('h3','','연구기관과 세상'),E('p','','실험과 관찰 기록, 뮤턴트를 바라보는 사람들의 시선. 구체적인 관계와 이동 경로는 게임 속 가상 분기다.'))}root.append(b);return}
  const box=E('div','cl-frame');box.append(E('h3','','한 사람의 삶에 남은 인연'),E('p','cl-small','이름과 관계는 게임이 생성한 허구의 인물입니다. 관계 수치는 함께한 시간과 사건에 따라 달라집니다.'));
  const grid=E('div','cl-columns');for(const c of [...Object.values(s.contacts),...s.former]){const n=E('div','cl-contact');n.append(E('span','cl-mono',roleNames[c.role]||c.role),E('b','',c.name),E('p','cl-small',c.ended?'관계 종료 · '+c.endedYear+'년':!c.alive?'기억 속 인연 · '+c.lostYear+'년':(s.year-c.born)+'세 · '+(s.age-c.joinedAge)+'년간 알고 지냄'),meter('유대',c.bond,'#8f9f81'));grid.append(n)}box.append(grid);root.append(box)
 }
 function careers(){
  if(isUnique(s))return;
  const box=E('div','cl-frame');box.append(E('h3','','진로 도감'),E('p','cl-small','모든 진로는 게임을 위한 예시입니다. 실제 세계관의 선점과 직위, 연령·능력 조건은 기관 문서가 우선합니다. 현재 게임 능력치로 지원 가능 여부를 볼 수 있습니다.'));
  if(s.age>=18&&s.age<76&&!s.ended&&!s.retired){box.append(btn('다음 해 진로 기회 찾기',()=>{s.flags.jobSearch=true;s.focus='career';persist();draw(false)}));box.append(E('p','cl-small','진로 탐색은 다음 해 이후 가능하며 이미 진행 중인 사건은 바뀌지 않습니다.'))}
  for(const [id,[title,color]] of Object.entries(D.orgs)){const n=E('div','cl-job');n.style.borderLeft='4px solid '+color;n.style.paddingLeft='8px';n.append(E('h3','',title));if(id!=='none'&&id!=='nemesis')n.append(link(id,'기관 문서'));if(id==='nemesis')n.append(link('timeline-news-nemesis-statement','공개 성명 기록'));for(const j of D.jobs.filter(j=>j.org===id)){const item=E('div','cl-job');item.append(E('strong','',j.name+(s.job===j.id?' · 현재 직업':'')),E('span','',j.desc),E('span','',money(j.pay)+' / 년 · '+(availableJob(s,j)?'현재 지원 조건 충족':'조건: '+jobReason(s,j))));n.append(item)}box.append(n)}root.append(box)
 }
 function journal(){
  const box=E('div','cl-frame');box.append(E('h3','','생애의 전체 기록'),E('p','cl-small',s.journal.length+'개 기록 · 최신순'));
  const list=E('div','cl-scroll-list');for(const rec of s.journal.slice().reverse()){const n=E('article','cl-record');n.append(E('span','cl-mono',recordLabel(s,rec)+(rec.history?' · 공식 연혁':rec.milestone?' · 주요 기억':'')),E('h3','',rec.title),E('p','',rec.body));if(rec.situation){const original=E('details','cl-dossier');original.append(E('summary','','당시의 장면 펼치기'),E('p','',rec.situation));n.append(original)}if(rec.choice)n.append(E('p','cl-small','선택: '+rec.choice));n.append(deltaRow(rec.delta,s));list.append(n)}box.append(list);root.append(box)
 }
 function copyBox(text,label){
  const box=E('div','cl-frame'),status=E('p','cl-small'),area=E('textarea','cl-copy');area.value=text;area.readOnly=true;area.setAttribute('aria-label',label);area.hidden=true;status.setAttribute('role','status');
  box.append(btn(label,async()=>{try{if(!navigator.clipboard)throw Error('unavailable');await navigator.clipboard.writeText(text);status.textContent='복사했습니다.'}catch{area.hidden=false;area.focus();area.select();status.textContent='자동 복사 기능을 이용할 수 없습니다. 아래 내용을 직접 복사해 주세요.'}}),status,area);return box
 }
 function downloadText(text,filename){
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=E('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500)
 }
 function exports(){
  const box=E('div','cl-frame');box.append(E('h3','','나의 생애 요약'),figure(s,'memory'),E('p','cl-story cl-preline',summary(s)));root.append(box,copyBox(summary(s),'결과 요약 복사'));
  const full=summary(s)+'\n\n[생애 기록]\n'+s.journal.map(x=>recordLabel(s,x)+' / '+x.title+'\n'+(x.situation?'[당시 장면]\n'+x.situation+'\n\n':'')+x.body+(x.choice?'\n선택: '+x.choice:'')).join('\n\n');
  root.append(copyBox(full,'전체 기록 복사'),btn('전체 생애 기록 TXT 저장',()=>{try{downloadText(full,'CROSS-CITY-'+s.id+'.txt')}catch{}}),E('p','cl-small','공유 및 내보내기는 직접 선택한 경우에만 이루어집니다. 온라인 공개 게시판에 자동 업로드하지 않습니다.'))
 }
 function play(){
  header('CITYNET / LIFE RECORD','ONE LIFE : CROSS CITY','#'+s.id.toUpperCase()+' · '+(isUnique(s)?'STORY 3.1':s.gentle?'부드러운 모드':'일반 모드')+' · '+(saved?'이 브라우저에 저장됨':'저장 공간 사용 불가 · 현재 창에서 진행 중'));
  const tabs=E('nav','cl-tabbar');tabs.setAttribute('aria-label','생애 기록 메뉴');
  for(const [id,label] of (isUnique(s)?[['life','삶'],['profile','고유 개체'],['contacts','관계'],['journal','생애 기록'],['export','공유']]:[['life','삶'],['profile','신상·능력'],['contacts','인연'],['careers','진로 도감'],['journal','생애 기록'],['export','공유']])){const b=btn(label,()=>{stop();tab=id;draw(true)},'cl-tab');b.setAttribute('aria-pressed',String(tab===id));tabs.append(b)}root.append(tabs);
  if(tab==='life')life();else if(tab==='profile')profile();else if(tab==='contacts')contacts();else if(tab==='careers')careers();else if(tab==='journal')journal();else exports();
  const foot=E('div','cl-actions');foot.append(btn('← 게임 첫 화면',()=>nav('welcome')),btn('지난 삶의 기록',()=>nav('archive')),link('guide','참가 안내'));root.append(foot);
  root.append(E('p','cl-checkpoint','기록은 현재 브라우저에만 저장됩니다. 2086년 이후의 모든 미래는 가상이며 게임 결과는 공식 설정이 아닙니다.'))
 }
 function archivePage(){
  header('CITYNET / ARCHIVE','지나간 삶들','이 브라우저에 남은 최근 완료 생애 최대 12개');
  const a=archive();if(!a.length)root.append(E('div','cl-frame','아직 마친 삶이 없습니다. 첫 삶의 기록을 남겨 보세요.'));
  if(archiveView){const b=E('div','cl-frame');b.append(figure(archiveView,'memory'),E('h2','',archiveView.name+' · '+ageLabel(archiveView)),E('p','cl-story cl-preline',summary(archiveView)),copyBox(summary(archiveView),'이 삶의 요약 복사'),btn('목록으로 돌아가기',()=>{archiveView=null;draw(true)}));root.append(b);const list=E('div','cl-frame'),records=E('div','cl-scroll-list');list.append(E('h3','','지나간 삶의 전체 기록'));for(const rec of archiveView.journal.slice().reverse()){const row=E('article','cl-record');row.append(E('span','cl-mono',recordLabel(archiveView,rec)),E('h3','',rec.title),E('p','',rec.body));if(rec.choice)row.append(E('p','cl-small','선택: '+rec.choice));row.append(deltaRow(rec.delta,archiveView));records.append(row)}list.append(records);root.append(list)}
  else for(const life of a){const b=E('div','cl-archive-card');b.append(E('span','cl-mono',life.birthYear+'–'+life.year+' · #'+life.id),E('h3','',life.name+' · '+ageLabel(life)),E('p','cl-small',isUnique(life)?uniqueStatus(life)+(life.specialRev?'':' · 이전 버전 기록'):kindName(life.kind)+' / '+district(life.birthDistrict).name+' / '+money(life.money)),btn('이 삶의 기록 열기 →',()=>{archiveView=life;draw(true)}));root.append(b)}
  const actions=E('div','cl-actions');actions.append(btn('← 게임 첫 화면',()=>{archiveView=null;nav('welcome')}));if(a.length)actions.append(btn('지난 삶 기록 지우기',()=>{if(confirm('이 브라우저의 완료 생애 기록을 모두 지울까요? 진행 중인 삶은 유지됩니다.')){jsonSet(ARCHIVE,[]);archiveView=null;draw(true)}}));root.append(actions)
 }
 function draw(focus){if(timer!==null){clearTimeout(timer);timer=null}root.replaceChildren();root.setAttribute('data-motion',s?.presentation?.motion===false?'off':'on');if(view==='play'&&s)play();else if(view==='archive')archivePage();else welcome();if(focus){root.setAttribute('tabindex','-1');root.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'auto'})}schedule()}
 draw(false)
}
window.CityLife={has:id=>id===ID,render,newLife,advance,choose:choice,summary,pixel,availableJob,validLife,stats:statKeys.slice(),focuses:focuses.map(x=>x[0]),scenarios:D.scenarios.map(x=>({...x})),appearanceOptions:{hairColors,eyeColors,hairStyles},actualAge,storyStats:S.stats,storyRevision:3};
})();

