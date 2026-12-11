/* #AGI: lightweight example-based Korean conversation classifier.
   All processing is local. No remote inference, network requests or persistent chat storage. */
(function(){
'use strict';
const bank=typeof AGI_SOCIAL_DATA==='undefined'?[]:AGI_SOCIAL_DATA;
const activity=typeof AGI_ACTIVITY_DATA==='undefined'?{}:AGI_ACTIVITY_DATA;
const jam={'ᄏ':'ㅋ','ᄒ':'ㅎ','ᄋ':'ㅇ','ᄂ':'ㄴ','ᄀ':'ㄱ','ᄆ':'ㅁ','ᄇ':'ㅂ','ᄃ':'ㄷ','ᄉ':'ㅅ','ᄌ':'ㅈ','ᄎ':'ㅊ','ᅲ':'ㅠ','ᅮ':'ㅜ','ᅡ':'ㅏ','ᅥ':'ㅓ'};
const clean=s=>String(s||'').normalize('NFKC').replace(/[ᄏᄒᄋᄂᄀᄆᄇᄃᄉᄌ츄ᅮᅡᅥ]/g,x=>jam[x]||x).toLowerCase().replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g,'');
const addressStrip=s=>s.replace(/^(?:시티넷관리자님|관리자님|야옹봇아|야옹봇님|야옹봇|에이지아이야|에이지아이님|agi님|agi야|agi|아기야|아기쨩|야옹아)(?=.{1,})/,'');
function canonical(s){let c=clean(s);c=addressStrip(c)||c;return c.replace(/([ㅋㅎㅠㅜ])\1{2,}/g,'$1$1').replace(/^(?:근데|그런데|저기|있잖아)(?=.{3,})/,'')}
function grams(s){const counts=new Map();const c=canonical(s);if(!c)return counts;const add=k=>counts.set(k,(counts.get(k)||0)+1);if(c.length<3)add('s:'+c);for(const n of [2,3])for(let i=0;i<=c.length-n;i++)add(n+':'+c.slice(i,i+n));return counts}
const df=new Map(),allExamples=[];
bank.forEach((d,i)=>{const set=new Set();for(const e of d.examples){const g=grams(e);for(const k of g.keys())set.add(k);allExamples.push({i,e,c:canonical(e),g})}for(const k of set)df.set(k,(df.get(k)||0)+1)});
const weight=k=>1+Math.log((bank.length+1)/((df.get(k)||0)+1));
function vector(g){let norm=0;const m=new Map();for(const [k,n] of g){const v=(1+Math.log(n))*weight(k);m.set(k,v);norm+=v*v}return {m,norm:Math.sqrt(norm)}}
const examples=allExamples.map(x=>({...x,v:vector(x.g)}));
const intents=bank.map((d,i)=>({...d,i,re:new RegExp(d.pattern,'i')}));
const byId=new Map(intents.map(d=>[d.id,d]));
function cosine(a,b){if(!a.norm||!b.norm)return 0;let v=0;const p=a.m.size<b.m.size?a.m:b.m,q=p===a.m?b.m:a.m;for(const [k,x] of p)v+=x*(q.get(k)||0);return v/(a.norm*b.norm)}
function classify(raw){
 const c=clean(raw),v=canonical(raw);if(!v)return null;
 const vec=vector(grams(raw));const sim=new Map();
 for(const ex of examples){
  if(Math.min(v.length,ex.c.length)/Math.max(v.length,ex.c.length)<.35)continue;
  const s=v===ex.c?1:cosine(vec,ex.v);
  const old=sim.get(ex.i)||0;if(s>old)sim.set(ex.i,s);
 }
 const rows=[];
 for(const d of intents){
  const hit=d.re.test(c)||d.re.test(v),score=sim.get(d.i)||0;
  if(!hit&&score<(v.length<4?.96:.60))continue;
  // Strong examples beat broad substring matches; priority breaks ties.
  rows.push({d,score:score*70+(hit?32:0)+d.priority*1.8,similarity:score,hit});
 }
 rows.sort((a,b)=>b.score-a.score||b.similarity-a.similarity||b.d.priority-a.d.priority);
 return rows[0]||null;
}
const foodCategories=[
 ['spicy',/(매운|매워|매콤|떡볶|얼큰|매운거|자극적)/],
 ['mild',/(안매운|맵지않|담백|순한|안맵|깔끔한)/],
 ['light',/(가볍|가벼운|부담없|간단한식사|속편)/],
 ['warm',/(따뜻|뜨끈|국물|추우|따듯)/],
 ['quick',/(빨리|간편|간단|시간없|귀찮)/],
 ['sweet',/(달달|달콤|디저트|달게|단거)/]
];
function foodType(c){if(/안매운|맵지않|안맵/.test(c))return 'mild';return foodCategories.find(x=>x[1].test(c))?.[0]||null}
const genreType=c=>/미스터리|추리|괴담|공포|스릴러/.test(c)?'미스터리':/갈등|대립|정치|긴장|시리어스/.test(c)?'갈등':/로맨스|관계|감정|친밀|연애/.test(c)?'관계':/일상|힐링|잔잔|평화|개그/.test(c)?'일상':null;
const supportIds=new Set(['sad','lonely','anxious','vent','tired','hug','listen','encourage','work','study','focus','relationship','waiting','disappointment','embarrassed','overwhelmed','decision_regret','boundary','unclear_feeling']);
const knowledgeCues=/(세계관|작중|공식설정|설정상|사이킥|뮤턴트|괴이화|광포화|연혁|연표|선점|직위|직책|지부장|배틀앤젤|슬레이어|연방정부|기관비교|인장규정|참가신청|부계정|아이콘파이브|블랙리스트식스|정원|설립연도|창립연도|팸가입|팸참가|가입하고싶|참가하고싶|신청하고싶|가입방법|참가방법|신청방법|등급제)/;
const questionCues=/(뭐|무엇|누구|언제|어디|왜|어떻|어떤|몇|무슨|차이|비교|가능|알려|설명|정리|추천|정원|현황|인가|이야|이냐|맞아|뜻|역할|종류|있어|하나|하는지|할수|해도|돼|되나|됨|가이드|규정|제한)/;
const personalCues=/(오늘|어제|요즘|지금|나도|내가|나는|난|저는|저도|우리집|내친구|나좀|나너무)/;
const strongSocial=new Set(bank.map(d=>d.id));
const lightResponses=['어떤 이야기를 더 해 보고 싶으십니까?','그 이야기를 조금 더 들려주셔도 좋겠습니다.','냐옹. 다른 주제로 넘어가도 괜찮습니다.'];
const supportResponses={
 listen:['말씀을 이어 가십시오. 제가 결론부터 내리지는 않겠습니다.','그 일이 어떻게 이어졌는지도 들려주십시오.','그 부분이 특히 마음에 남았던 모양입니다. 더 말씀하셔도 됩니다.','알겠습니다. 지금은 조언보다 이야기를 들을 때군요.','그 상황에서 느낀 것을 편한 만큼 이야기하십시오.'],
 work:['그 상황에서 업무 자체보다 사람과의 관계가 더 부담이었는지도 모르겠습니다. 시민님은 어느 쪽이 더 힘드셨습니까?','당장 모든 것을 해결해야 하는 것은 아닙니다. 오늘 처리할 수 있는 범위와 그렇지 않은 범위를 구분해 보십시오.','반복되는 일인지 오늘만 있었던 일인지에 따라 대응이 달라지겠습니다.','그 말을 들었을 때 가장 불편했던 부분은 무엇입니까?'],
 relation:['가까운 사람과의 일이라면 말의 내용뿐 아니라 그 전후의 맥락도 중요하겠군요.','상대의 의도를 이 대화만으로 확정하지 않겠습니다. 실제로 어떤 말을 주고받았습니까?','지금은 관계를 당장 정리할지, 잠시 거리를 둘지 결정하지 않아도 됩니다.','무엇을 원했는데 그와 다르게 일이 흘러갔는지부터 살펴볼 수 있겠습니다.'],
 anxiety:['그 걱정에서 지금 확인할 수 있는 사실과 아직 일어나지 않은 일을 나누어 볼까요?','준비할 수 있는 부분이 있다면 하나만 정해도 좋겠습니다.','걱정되는 결과가 꼭 일어난다는 뜻은 아닙니다. 지금 당장 필요한 대응이 있는지 살펴보십시오.'],
 general:['그 부분을 이야기해 주셔서 감사합니다. 무엇이 가장 부담이 되는지 조금 더 들려주시겠습니까?','시민님의 말만으로 상황 전체를 단정하지는 않겠습니다. 더 말씀하셔도 좋습니다.','가능하다면 지금 가장 필요한 것이 휴식인지, 구체적인 방법인지 먼저 정해 보십시오.','그 일을 혼자 해결하기 어렵다면 믿을 만한 사람과 이야기하는 것도 방법입니다.']
};
const moodOf=id=>['sad','lonely','anxious','hug','listen','tired','vent','health','sleep_quality'].includes(id)?'gentle':['joke','laugh','praise','pet','performance','thanks_tease','romance','game','positive','surprise'].includes(id)?'playful':id==='anger'?'apology':'neutral';
function create(api){
 const archive=api.archive,makeResult=api.result,state=api.state;
 const workshop=window.AGIWorkshop?.create(api);
 const repertoire=window.AGIRepertoire?.create();
 let cstate;
 function reset(){
  cstate={turn:0,recent:[],used:new Map(),lastIntent:null,lastMode:null,lastText:'',lastUser:'',lastGame:null,pending:null,game:null,notes:new Map(),tone:'soft',length:'normal',listening:false,supportKind:null,lastActivity:null,lastCreative:null,questionHistory:[],balanceHistory:[],topicPages:{social:0,creative:0,playful:0}};
  workshop?.reset();
  repertoire?.reset();
 }
 reset();
 const rememberText=t=>{cstate.recent.push(t);if(cstate.recent.length>25)cstate.recent.shift()};
 function pick(key,values){
  if(!values?.length)return '';
  const used=cstate.used.get(key)||new Set();
  let pool=values.filter((t,i)=>!used.has(i)&&!cstate.recent.includes(t));
  if(!pool.length){used.clear();pool=values.filter(t=>!cstate.recent.includes(t));if(!pool.length)pool=values}
  const v=pool[Math.floor(Math.random()*pool.length)];used.add(values.indexOf(v));cstate.used.set(key,used);rememberText(v);return v;
 }
 function nextFrom(key,arr){if(!arr?.length)return null;const n=(cstate.used.get('seq:'+key)||0);cstate.used.set('seq:'+key,n+1);return arr[n%arr.length]}
 function shuffledFrom(key,arr){if(!arr?.length)return null;const k='deck:'+key;let deck=cstate.used.get(k);if(!Array.isArray(deck)||!deck.length){deck=arr.map((_,i)=>i);for(let i=deck.length-1;i>0;i--){const n=Math.floor(Math.random()*(i+1));[deck[i],deck[n]]=[deck[n],deck[i]]}const last=cstate.used.get(k+':last');if(deck.length>1&&deck.at(-1)===last)[deck[0],deck[deck.length-1]]=[deck.at(-1),deck[0]];cstate.used.set(k,deck)}const idx=deck.pop();cstate.used.set(k+':last',idx);return arr[idx]}
 function setPending(kind,extra={}){cstate.pending={kind,turn:cstate.turn,...extra}}
 function emit(text,id='smalltalk',opts={}){
  let t=String(text||'').trim();
  if(cstate.length==='short'&&!opts.keepLong&&t.length>155&&!opts.noTrim){
   const stop=t.search(/[.!?。！？](?:\s|$)/);if(stop>=0&&stop<115)t=t.slice(0,stop+1);
  }
  t=window.AGIPersona?.finish(t,!!opts.archive)||t;
  const r=makeResult(t,opts.docs||[],opts.topic||null);
  r.casual=!opts.archive;r.agiMood=opts.mood||moodOf(id);r.agiIntent=id;
  if(opts.suggestions?.length)r.suggestions=opts.suggestions.slice(0,4);
  cstate.lastIntent=id;cstate.lastMode=opts.archive?'archive':'social';cstate.lastText=t;
  if(id==='listen'&&cstate.pending?.kind==='support')cstate.pending.turn=cstate.turn;
  return r;
 }
 function archiveAnswer(q){
  const r=archive(q);
  if(cstate.length==='short'&&r?.topic?.answer&&!/(상세|자세|길게|전문)/.test(clean(q)))r.text=r.topic.answer;
  r.agiMood='neutral';r.agiIntent='archive';
  r.text=window.AGIPersona?.finish(r.text,true)||r.text;
  cstate.lastMode='archive';cstate.lastIntent='archive';cstate.lastText=r.text||'';
  cstate.pending=null;cstate.supportKind=null;cstate.listening=false;
  return r;
 }
 function askSocial(d,raw,forceQuestion=false){
  const expanded=!(cstate.listening&&supportIds.has(d.id)&&d.id!=='listen')&&repertoire?.match(raw,{intent:d.id,listening:cstate.listening});
  if(expanded)return repertoireAnswer(expanded,raw);
  let id=d.id;let t=pick('intent:'+id,d.answers);
  let follow=null;
  if(id==='listen'){cstate.listening=true;cstate.supportKind=cstate.supportKind||'general';setPending('support')}
  if(supportIds.has(id)){
   cstate.supportKind=id==='work'?'work':id==='anxious'?'anxiety':id==='relationship'?'relation':cstate.supportKind||'general';
   if(id!=='listen'){setPending('support');if(cstate.listening)t=pick('listen-follow',supportResponses.listen)}
  }
  if(id==='food_choice')setPending('meal');
  if(id==='creative')setPending('creative');
  if(id==='choice')setPending('choice');
  if(['hobby','favorite','hobby_share','pets','travel','positive','recommend_media','chat','achievement','rainy_day','music','drawing','writing','reading','home','weekend','nostalgia','anniversary','small_joy','opinion','thanks_care'].includes(id))setPending('conversation',{id});
  if(id==='bored'||id==='game')setPending('activity');
  if(id==='joke'){cstate.lastActivity='joke';setPending('more',{id})}
  if(id==='story'){cstate.lastActivity='story';setPending('more',{id})}
  if(['night','farewell','no','apology'].includes(id)){cstate.pending=null;if(id!=='apology'){cstate.supportKind=null;cstate.listening=false}}
  if(id==='bother'){
   const v=clean(raw);
   if(/길|줄여|짧게|대답만|설명그만/.test(v))cstate.length='short';
   if(/딱딱|자연|기계|ai티|ai같|말투/.test(v))cstate.tone='soft';
  }
  if(d.follow?.length&&!cstate.listening&&cstate.length!=='short'&&!/[?？]|(?:습니까|십니까|입니까|겠습니까|까요)\s*,?\s*냥\.$/.test(t)&&(forceQuestion||['food_choice','creative','choice','bored','game','advice','chat','sad','work','anxious','positive'].includes(id)||cstate.turn%3===1)){
   follow=pick('follow:'+id,d.follow);if(follow)t=t.replace(/,?\s*냥[.!?]*$/,'').replace(/[\s,.!?]+$/,'')+'. '+follow;
  }
  if(cstate.tone==='soft'&&/^삐빅\.\s*/.test(t)&&cstate.turn%2===0)t=t.replace(/^삐빅\.\s*/,'');
  if(state.nickname&&['hello','return','summon','status','night','farewell','gratitude'].includes(id)&&cstate.turn%3===1)t=state.nickname+'님, '+t;
  const suggestions=id==='bored'||id==='game'?['밸런스 게임','수수께끼','숫자 맞히기','가위바위보']:id==='food_choice'?['매운 거','담백한 거','따뜻한 국물','간단한 거']:id==='creative'?['일상 소재','미스터리 소재','갈등 소재','관계 소재']:id==='sad'||id==='vent'?['그냥 들어줘','같이 방법을 생각해 줘']:undefined;
  return emit(t,id,{suggestions,keepLong:id==='story'});
 }
 function socialById(id,q='',force=false){const d=byId.get(id);return d?askSocial(d,q,force):null}
 function repertoireAnswer(pack,q,continuation=false){
  const expanded=continuation?repertoire.continuation(q,{turn:cstate.turn,length:cstate.length}):repertoire.reply(q,{pack,turn:cstate.turn,length:cstate.length});
  if(!expanded)return null;
  const id=expanded.intent;
  if(id==='listen'){cstate.listening=true;cstate.supportKind=cstate.supportKind||'general';setPending('support')}
  else if(expanded.mode==='support'||supportIds.has(id)){
   cstate.supportKind=['work','deadline','criticism','overwhelmed'].includes(id)?'work':id==='anxious'?'anxiety':['relationship','conflict','waiting'].includes(id)?'relation':cstate.supportKind||'general';
   setPending('support');
  }else{
   cstate.listening=false;cstate.supportKind=null;
   setPending('conversation',{id});
  }
  if(['night','farewell','quiet'].includes(id))cstate.pending=null;
  if(id==='bored'||id==='game')setPending('activity');
  if(id==='food_choice')setPending('meal');
  let text=expanded.text;
  if(state.nickname&&['hello','return','summon','morning','night','gratitude'].includes(id))text=state.nickname+'님, '+text;
  const r=emit(text,id,{suggestions:expanded.suggestions,noTrim:true,keepLong:true,mood:expanded.mode==='support'?'gentle':expanded.mode==='playful'?'playful':undefined});
  r.agiPack=expanded.pack;r.agiVariant=expanded.variant;
  return r;
 }
 function topicMenu(group){
  cstate.pending=null;cstate.game=null;cstate.lastGame=null;cstate.listening=false;cstate.supportKind=null;
  state.quiz=null;workshop?.handle('창작실 종료');
  if(!group)return emit('어떤 이야기를 나누고 싶으십니까? 일상과 취향, 캐릭터와 글쓰기, 고양이 관리실의 사소한 사건 가운데 골라 보십시오. 새로운 가상 장면도 함께 만들 수 있습니다.','topics',{suggestions:['일상 대화 주제','창작 대화 주제','고양이 관리자 잡담','랜덤 장면']});
  const pool=(window.AGIRepertoire?.catalog()||[]).filter(p=>p.id.startsWith(group+'_'));
  if(!pool.length)return socialById('chat');
  const start=cstate.topicPages[group]*3%pool.length;
  const selected=Array.from({length:Math.min(3,pool.length)},(_,i)=>pool[(start+i)%pool.length]);cstate.topicPages[group]++;
  const titles={social:'일상과 취향',creative:'캐릭터와 글쓰기',playful:'고양이 관리실의 잡담'};
  const next={social:'다른 일상 주제',creative:'다른 창작 주제',playful:'다른 고양이 주제'};
  return emit(titles[group]+' · '+pool.length+'가지 주제\n\n'+selected.map(p=>'· '+p.label).join('\n')+'\n\n마음에 드는 질문을 누르거나 직접 이야기를 꺼내 주십시오. 「대화 주제」라고 말씀하시면 다른 분야도 고를 수 있습니다.','topics',{keepLong:true,suggestions:[...selected.map(p=>p.examples[0]),next[group]]});
 }
 function balanceSummary(){
  const recent=cstate.balanceHistory.slice(-8);
  if(!recent.length)return '아직 선택을 기록하지 않았습니다.';
  const tags=recent.map(x=>x.tag).filter(Boolean);
  return '지금까지 고르신 선택을 돌아보면 다음과 같습니다.\n· '+recent.slice(-4).map(x=>x.choice).join('\n· ')+(tags.length?'\n\n이번 게임에서 나온 주제는 '+[...new Set(tags)].slice(-4).join(', ')+'입니다. 정답이나 성격 판정이 아니라, 우리가 나눈 가상의 선택을 정리한 것입니다.':'');
 }
 function balanceFollow(raw,c){
  const p=cstate.pending;if(!p||!['balanceReason','balanceCounter'].includes(p.kind))return null;
  const a=p.a,n=p.n,other=1-n,selected=a[n+1];
  if(/^(?:게임그만|밸런스게임그만|그만|게임종료|그만할래|안할래|취소|중단)$/.test(c)){cstate.pending=null;cstate.lastGame=null;return emit(balanceSummary()+'\n\n함께 고민해 주셔서 감사합니다! 다음에는 다른 이야기로 놀아 봅시다.','game',{keepLong:true,mood:'playful',suggestions:['잡담하자','창작실','밸런스 게임']})}
  if(/^(?:다음|다음문제|한번더|계속|다른문제|또해줘|넘어가자|패스|밸런스게임)$/.test(c))return beginGame('balance');
  if(/^(?:선택기록|결과|게임결과|선택요약|요약|내선택|선택정리)$/.test(c))return emit(balanceSummary(),'game',{keepLong:true,suggestions:['다음 문제','게임 그만']});
  if(/^(?:너는|agi는|너라면|아기라면|너는뭐|너는뭐고를래|너라면뭐|너의선택|네생각은|너는어느쪽|너는몇번|너의의견|너는왜)(?:어때|뭐야|고를래|선택할래)?$/.test(c)){
   const mine=p.mine??(Math.random()<.5?0:1);p.mine=mine;
   return emit('이번 문제에서 제가 하나를 고른다면 '+(mine+1)+'번, 「'+a[mine+1]+'」입니다. '+a[3+mine]+'\n\n'+(mine===n?'시민님과 같은 쪽을 골랐지만 이유까지 같을지는 궁금합니다.':'서로 다른 선택이라 더 흥미롭습니다. 상대의 선택도 충분히 이해할 만합니다.')+'\n'+a[5+n],'game',{keepLong:true,mood:'playful',suggestions:['이유 말하기','다음 문제','게임 그만']})
  }
  if(/^(?:조건바꿔보기|추가조건|더어렵게|조건추가|반대의견|반론|반대로|반대상황)$/.test(c)){setPending('balanceCounter',{a,n,mine:p.mine});return emit('좋습니다. 이번에는 선택을 조금 더 어렵게 만드는 조건을 붙여 보겠습니다.\n\n'+a[5+n]+'\n\n이 조건에서도 「'+selected+'」을 선택하시겠습니까?','game',{keepLong:true,mood:'playful',suggestions:['선택 유지','선택 변경','다음 문제']})}
  if(/^(?:이유말하기|이유|왜냐하면)$/.test(c))return emit('귀를 쫑긋 세웠습니다. 「'+selected+'」을 선택하신 이유를 편하게 말씀하십시오.','game',{suggestions:['조건 바꿔 보기','다음 문제']});
  if(/^(?:선택변경|바꿀래|다른쪽|반대로할래|바꿀게|바꾸겠습니다|2번으로변경|1번으로변경)$/.test(c)){
   const k=cstate.balanceHistory.length-1;if(k>=0)cstate.balanceHistory[k]={choice:a[other+1],tag:a[7+other],reason:'추가 조건 이후 변경'};
   setPending('balanceReason',{a,n:other,mine:p.mine});return emit('추가 조건을 고려하니 선택이 바뀌셨군요. 새로운 선택은 「'+a[other+1]+'」입니다.\n\n'+a[3+other]+'\n\n바꾸신 이유가 궁금합니다. 어느 조건이 가장 크게 작용했습니까?','game',{keepLong:true,suggestions:['조건 바꿔 보기','다음 문제','게임 그만']})
  }
  if(/^(?:선택유지|그대로|유지할래|유지하겠습니다|그래도같아|그대로할래|그대로할게|그래도1번|그래도2번)$/.test(c)){setPending('gameNext',{kindName:'balance'});return emit('추가 조건을 살펴보고도 「'+selected+'」을 유지하셨습니다. 불편한 점이 생겨도 선택의 핵심 가치를 포기하지 않으시는 방향입니다.\n\n가상의 상황에서 선택이 바뀌지 않는 이유 역시 좋은 이야기 소재가 됩니다. 다음 문제를 골라 보겠습니다.','game',{keepLong:true,suggestions:['다음 문제','선택 요약','게임 그만']})}
  if(/^(?:안녕|잘자|잡담하자|창작실|캐릭터창작실|캐릭터만들|자캐|프로필|기관|포스|아틀라스|어사일럼|엔터프라이즈|네메시스|벨벳|아크|세계관|퀴즈|수수께끼|숫자맞|가위바위보|이제다른|다른얘기|고마워|너뭐해|오늘날씨)/.test(c)&&!/(때문|라서|라면|좋아서|싶어서|선택|더좋|좋다|생각)/.test(c)){cstate.pending=null;cstate.lastGame=null;return null}
  if(/(?:몇년|설립연도|창립자|정원|선점|직위|공석|규칙|기록찾|기사|무슨뜻)/.test(c)){cstate.pending=null;cstate.lastGame=null;return null}
  const signals=[
   [/자유|내마음|선택권|독립|자율/,'선택할 권리를 중요하게 보시는 이유가 있습니다. 그 권리가 다른 사람의 선택과 충돌할 때까지 생각하면 더욱 입체적인 문제가 됩니다.'],
   [/책임|의무|약속|원칙|정의|규율/,'책임이나 원칙을 기준으로 선택하셨습니다. 그것을 지키기 위해 감수할 비용이 생긴다면 어떤 선을 긋는지가 다음 고민이 되겠습니다.'],
   [/안전|위험|안정|불안|실패|무서/,'위험을 줄이는 관점이시군요. 안정적인 선택은 다음 행동을 가능하게 하지만, 안전을 위해 놓치는 기회도 있을 수 있습니다.'],
   [/신뢰|믿|사람|친구|관계|외롭|함께|사랑/,'사람 사이의 신뢰와 관계를 중요하게 보시는군요. 상대도 같은 마음인지는 선택한 쪽과 별개로 확인할 필요가 있습니다.'],
   [/기억|추억|과거|후회|그리/,'지나간 시간의 의미를 기준으로 삼으셨습니다. 기억은 현재의 선택을 이끌기도 하지만, 항상 같은 결론을 요구하지는 않습니다.'],
   [/재미|흥미|매력|서사|역극|캐릭터|컨셉|극적/,'창작에서 생길 사건과 장면의 매력을 고려하셨습니다. 그 방향에 예상 밖의 제약이나 반응을 더하면 다음 장면을 만들기 좋겠습니다.'],
   [/효율|편하|빠르|실용|시간|비용|돈|이득/,'실질적으로 어떤 자원을 아끼거나 얻을 수 있는지 보셨습니다. 그 편의에 의존하게 되었을 때의 상황도 흥미로운 변수입니다.'],
   [/예쁘|멋있|색|분위기|감성|취향|좋아|귀엽/,'선택지의 분위기나 감각적인 매력 자체가 중요한 이유입니다. 가상의 상황에서 꼭 논리적인 이익만으로 고를 필요는 없습니다.'],
   [/그냥|모르겠|끌려|느낌|직감|아무|둘다/,'직관으로 고르셔도 괜찮습니다. 선택한 뒤에 이유가 떠오르기도 합니다. 정답을 찾는 문제가 아니므로 다른 조건을 붙여 가볍게 생각해 봅시다.']
  ];
  const reason=signals.find(x=>x[0].test(c))?.[1]||pick('balance:reason-generic',['시민님이 말씀하신 기준까지 더해 보니 처음 선택지와 다른 관점에서 생각할 수 있겠습니다.','선택의 이유를 들려주셔서 감사합니다. 같은 쪽을 골라도 각자의 이유는 달라질 수 있습니다.','그 관점을 고려하면 이 문제를 단순한 양자택일로 끝내지 않는 편이 흥미롭겠습니다.']);
  const h=cstate.balanceHistory.at(-1);if(h){h.reason=raw.slice(0,160)}
  if(p.kind==='balanceCounter'){setPending('gameNext',{kindName:'balance'});return emit(reason+'\n\n처음 선택은 「'+selected+'」이었습니다. 조건에 따라 선택이 유지되거나 달라지는 것 자체가 이번 문제의 재미입니다. 더 고민하거나 새로운 문제로 넘어가도 좋습니다.','game',{keepLong:true,suggestions:['다음 문제','선택 요약','게임 그만']})}
  setPending('balanceCounter',{a,n,mine:p.mine});
  return emit(reason+'\n\n그렇다면 추가 조건입니다.\n'+a[5+n]+'\n\n이번에도 같은 선택을 하시겠습니까?','game',{keepLong:true,mood:'playful',suggestions:['선택 유지','선택 변경','다음 문제','게임 그만']})
 }
 function beginGame(kind){
  cstate.pending=null;cstate.listening=false;cstate.supportKind=null;cstate.lastGame=kind;
  if(kind==='balance'){
   const a=shuffledFrom('balance',activity.balance);if(!a)return null;
   cstate.game={kind,a};
   return emit(pick('balance:intro',['냐아! 오늘의 선택 게임입니다.','어느 쪽도 쉽게 포기하기 어려운 문제를 준비했습니다!','삐빅. 새로운 가상 상황을 열겠습니다.','시민님과 함께 고민해 보고 싶은 문제입니다.'])+'\n\n'+a[0]+'\n\n① '+a[1]+'\n② '+a[2]+'\n\n선택하신 이유까지 들려주시면 더 재미있겠습니다. 어느 쪽입니까?','game',{keepLong:true,mood:'playful',suggestions:['1번','2번','게임 그만']});
  }
  if(kind==='riddle'){
   const a=shuffledFrom('riddle',activity.riddles);if(!a)return null;cstate.game={kind,a,tries:0};
   return emit('수수께끼입니다.\n\n'+a[0]+'\n\n정답을 입력하십시오, 냥.','game',{keepLong:true,mood:'playful',suggestions:['힌트','정답 알려줘','게임 그만']});
  }
  if(kind==='number'){
   cstate.game={kind,target:1+Math.floor(Math.random()*30),tries:0,lo:1,hi:30};
   return emit('1부터 30 사이의 숫자를 하나 정했습니다. 시민님께서는 맞혀 보십시오. 제가 크고 작은지 알려 드리겠습니다, 냥.','game',{mood:'playful',suggestions:['15','게임 그만']});
  }
  if(kind==='rps'){
   cstate.game={kind,move:['가위','바위','보'][Math.floor(Math.random()*3)]};
   return emit('가위바위보입니다. 저는 이미 하나를 정했습니다. 가위, 바위, 보 중 하나를 입력하십시오.','game',{mood:'playful',suggestions:['가위','바위','보']});
  }
  return socialById('game','',true);
 }
 function gameKind(c){if(/밸런스|양자택일|선택게임/.test(c))return 'balance';if(/수수께끼|넌센스|넌센스퀴즈/.test(c))return 'riddle';if(/숫자맞|숫자게임|업다운|updown/.test(c))return 'number';if(/가위바위보/.test(c))return 'rps';return null}
 function gameTurn(raw,c){
  const g=cstate.game;if(!g)return null;
  if(/^(?:그만|게임그만|게임종료|취소|중단|끝내|그만해|안할래|그만할래|패스)$/.test(c)){cstate.game=null;cstate.lastGame=null;cstate.pending=null;return emit('게임을 종료했습니다, 냥. 다른 이야기로 넘어가셔도 좋습니다.','game',{suggestions:['잡담하자','세계관 퀴즈']})}
  if(g.kind==='balance'){
   let n=/^(?:1|1번|일번|첫번째|전자|앞에거|a|왼쪽)(?:요|이요)?$/.test(c)?0:/^(?:2|2번|이번|두번째|후자|뒤에거|b|오른쪽)(?:요|이요)?$/.test(c)?1:-1;
   if(n<0){if(c===clean(g.a[1])||c.length>=4&&clean(g.a[1]).includes(c))n=0;else if(c===clean(g.a[2])||c.length>=4&&clean(g.a[2]).includes(c))n=1}
   if(n<0){const first=c.match(/^(?:([12])번|([12])(?:을|를|이|가|로)|첫번째|두번째|전자|후자)(?:.+)$/);if(first)n=first[1]?+first[1]-1:first[2]?+first[2]-1:/^첫번째|^전자/.test(c)?0:1}
   if(n>=0){const a=g.a;cstate.game=null;cstate.balanceHistory.push({choice:a[1+n],tag:a[7+n]||'',reason:''});if(cstate.balanceHistory.length>48)cstate.balanceHistory.shift();setPending('balanceReason',{a,n});
    const lead=pick('balance:choice:'+n,['오호! '+(n+1)+'번을 고르셨습니다.','선택하신 쪽은 '+(n+1)+'번입니다. 흥미롭습니다!','냐아. 「'+a[n+1]+'」입니다.','그 선택에는 생각해 볼 지점이 있습니다.']);
    return emit(lead+'\n\n'+a[3+n]+'\n\n시민님께서는 어떤 이유로 그쪽을 고르셨습니까? 저는 다른 조건까지 붙여 더 함께 고민해 보고 싶습니다.','game',{keepLong:true,mood:'playful',suggestions:['조건 바꿔 보기','너는?','다음 문제','게임 그만']})}
   if(/^(둘다|둘다좋아|둘다싫어|둘다별로|못고르|모르겠)/.test(c))return emit('둘 다 고르고 싶은 선택이군요. 굳이 한쪽을 선택하지 않아도 됩니다. 그래도 게임이라면 1번 또는 2번을 골라 보십시오, 냥.','game',{suggestions:['1번','2번','게임 그만']})
  }
  if(g.kind==='riddle'){
   if(/^(힌트|힌트줘|힌트주세요)$/.test(c)){const a=g.a[1];return emit('힌트: '+a.length+'글자, 첫 글자는 「'+a[0]+'」입니다.','game',{suggestions:['정답 알려줘','게임 그만']})}
   if(/^(정답|정답알려|정답알려줘|답알려줘|몰라|모르겠|포기)$/.test(c)){cstate.game=null;setPending('gameNext',{kindName:g.kind});return emit('정답을 공개하겠습니다. '+g.a[3],'game',{suggestions:['다음 문제','게임 그만']})}
   if(g.a[2].map(clean).some(a=>a===c||a===c.replace(/(입니다|이야|이요|요|같아|인듯|인가|인가요)$/,''))){cstate.game=null;setPending('gameNext',{kindName:g.kind});return emit('삐빅. 정답입니다. '+g.a[3],'game',{mood:'playful',suggestions:['다음 문제','게임 그만']})}
   if(c.length<=16&&!questionCues.test(c)){g.tries++;if(g.tries<3)return emit('아쉽지만 다른 답입니다. 다시 생각해 보십시오, 냥.','game',{suggestions:['힌트','정답 알려줘']});cstate.game=null;setPending('gameNext',{kindName:g.kind});return emit('이번에는 정답을 공개하겠습니다. '+g.a[3],'game',{suggestions:['다음 문제','게임 그만']})}
  }
  if(g.kind==='number'){
   if(/^(힌트|힌트줘)$/.test(c))return emit('현재 가능한 범위는 '+g.lo+'부터 '+g.hi+'까지입니다.','game');
   if(/^(정답|정답알려줘|포기|몰라)$/.test(c)){cstate.game=null;setPending('gameNext',{kindName:g.kind});return emit('정해 둔 숫자는 '+g.target+'였습니다, 냥.','game',{suggestions:['한 번 더','게임 그만']})}
   const m=raw.trim().match(/^(\d{1,3})(?:번|이요|요|일까|인가요|같아)?[?.! ]*$/);
   if(m){const n=+m[1];if(n<1||n>30)return emit('1부터 30 사이의 정수를 입력해 주십시오.','game');g.tries++;if(n===g.target){cstate.game=null;setPending('gameNext',{kindName:g.kind});return emit('정답! '+g.target+'입니다. '+g.tries+'회 만에 맞히셨습니다, 냥.','game',{mood:'playful',suggestions:['한 번 더','게임 그만']})}
    if(n<g.target)g.lo=Math.max(g.lo,n+1);else g.hi=Math.min(g.hi,n-1);return emit((n<g.target?'UP. 더 큰 숫자입니다.':'DOWN. 더 작은 숫자입니다.')+' 남은 범위: '+g.lo+'~'+g.hi+'.','game',{suggestions:[String(Math.floor((g.lo+g.hi)/2)),'힌트','게임 그만']})}
  }
  if(g.kind==='rps'){
   const m=c.match(/^(가위|바위|보)(?:요|다|낼게|낸다)?$/);if(m){const x=m[1],arr=['가위','바위','보'],a=arr.indexOf(x),b=arr.indexOf(g.move);const r=a===b?'무승부입니다.':(a-b+3)%3===1?'시민님의 승리입니다.':'이번에는 #AGI의 승리입니다.';cstate.game=null;setPending('gameNext',{kindName:g.kind});return emit('저는 '+g.move+'를 냈습니다. '+r+' 냥.','game',{mood:'playful',suggestions:['한 번 더','게임 그만']})}
  }
  return null;
 }
 function mealReply(kind){
  setPending('meal',{foodKind:kind});cstate.lastActivity='meal';const list=activity.meals?.[kind]||activity.meals?.mild||[];if(!list.length)return socialById('food_choice');
  const first=pick('food:'+kind,list),other=list.filter(x=>x!==first);const second=pick('food-alt:'+kind,other);
  const lead={spicy:'매콤한 메뉴를 원하시는군요.',mild:'담백하거나 맵지 않은 쪽이군요.',light:'부담이 적은 식사가 좋겠군요.',warm:'따뜻한 국물이나 온기가 있는 음식이 좋겠습니다.',quick:'간단히 준비할 수 있는 메뉴를 고르겠습니다.',sweet:'달콤한 간식을 원하시는군요.'}[kind]||'메뉴를 골라 보겠습니다.';
  return emit(lead+' 오늘의 추천은 '+first+'입니다. 다른 선택지로는 '+second+'도 있겠습니다.','food_choice',{suggestions:['다른 메뉴','좋아']});
 }
 function sceneReply(genre){
  const composed=repertoire?.scene(genre);
  if(composed){
   cstate.lastCreative={genre:genre||'창작',event:composed.parts[1],hook:composed.parts[3]};
   cstate.lastActivity='creative';setPending('more',{id:'creative',genre});
   const r=emit(composed.text,'creative',{keepLong:true,suggestions:composed.suggestions});r.agiSceneVariant=composed.variant;return r;
  }
  const pool=(activity.scenes||[]).filter(s=>!genre||s.genre===genre);if(!pool.length)return socialById('creative');
  const a=nextFrom('scene:'+(genre||'any'),pool);cstate.lastCreative=a;cstate.lastActivity='creative';setPending('more',{id:'creative',genre:a.genre});
  return emit('창작 제안 / '+a.genre+'\n\n장소: '+a.place+'\n'+a.event+'\n\n다음 행동의 단서: '+a.hook+'\n\n공식 설정이 아닌 역극용 소재입니다. 상대 캐릭터의 반응은 열린 상태로 두십시오, 냥.','creative',{keepLong:true,suggestions:['다른 소재','조금 더 자세히','관계 소재']});
 }
 function explicitNote(raw,c){
  if(/^(?:내취향|내취미|내가좋아하는거|내가좋아하는것|내가뭐좋아|나뭐좋아한다고|내가좋아하는색|내가좋아하는음식)(?:기억해|기억하니|기억나|기억하지|기억|뭐야|뭐지|뭐였지|뭐|알려줘|했지|했어|였지|는뭐야|은뭐야)?$/.test(c)&&/기억|뭐|했|였지|알려/.test(c)){
   const all=[...cstate.notes.entries()];if(!all.length)return emit('현재 세션에 따로 기억해 둔 취향은 없습니다. 「내 취미는 독서야」처럼 말씀하시면 기억해 두겠습니다, 냥.','privacy');
   const cat=/색/.test(c)?'좋아하는 색':/음식|먹/.test(c)?'좋아하는 음식':/취미/.test(c)?'취미':null;const values=cat?all.filter(([k])=>k===cat):all;
   return emit(values.length?'현재 세션에서 알려 주신 내용입니다.\n\n'+values.map(([k,v])=>k+': '+v).join('\n')+'\n\n새로고침하면 이 정보는 초기화됩니다.':'그 항목에 대해 알려 주신 기록은 없습니다.','privacy',{keepLong:true});
  }
  if(/^(?:취향삭제|기억다지워|취향잊어|기억한거지워|기억한내용삭제)$/.test(c)){cstate.notes.clear();return emit('현재 세션에 기록해 둔 취향을 초기화했습니다, 냥.','privacy')}
  if(/[?？]/.test(raw)||/전화번호|주소|주민번호|비밀번호|계좌|카드번호|질환|병명|실명/.test(raw))return null;
  const m=raw.trim().match(/^(?:내(?:가)?|저(?:의|는)?|나는|난)\s*(?:가장\s*)?(좋아하는\s*(?:색(?:깔)?|음식|장르|계절|동물|작품)|취미)\s*(?:은|는|이|가|:)?\s*(.{1,32}?)(?:입니다|이에요|예요|이야|야|라고|임)?[.!~]*$/);
  if(m){const key=m[1].replace(/\s/g,'').replace('색깔','색').replace(/^좋아하는/,'좋아하는 ');const val=m[2].trim();if(val&&val.length<=30&&!/\d{5,}|https?:|@/.test(val)){cstate.notes.set(key,val);return emit('알겠습니다. 현재 대화에서 「'+key+': '+val+'」로 기억하겠습니다, 냥. 새로고침하면 초기화됩니다.','privacy')}}
  return null;
 }
 function chooseTwo(raw){
  const m=raw.trim().match(/^(.{1,35}?)\s*(?:vs\.?|VS|대|와\s+|과\s+|이랑|랑|하고|또는|아니면)\s*(.{1,35}?)(?:\s*(?:중에?|둘중|둘중에|둘중에서)\s*)?(?:뭐가\s*(?:좋아|좋을까|나아)|뭐가\s*더\s*좋아|뭐\s*고를까|어느\s*쪽|골라줘|추천해줘|고를래|어때|할까)?[?！! .]*$/);
  if(!m)return null;
  let a=m[1].trim().replace(/^(?:나|나는|난|오늘)\s+/,''),b=m[2].trim().replace(/\s*(?:중에서|둘 중|뭐 먹지|뭐 먹을까|뭐 하지|뭐가 좋을까|뭐가 나아|골라줘|추천해줘|중에 뭐).*$/,'');
  if(!a||!b||a===b||a.length>24||b.length>24||/\d{5,}|https?:|@/.test(a+b))return null;
  const chosen=Math.random()<.5?a:b;cstate.pending=null;
  return emit('두 선택지에 대한 다른 기준이 없다면 오늘은 「'+chosen+'」(으)로 가 보시는 건 어떻습니까? 무작위 선택입니다. 꼭 필요한 조건이 있다면 그 기준으로 다시 비교하겠습니다, 냥.','choice');
 }
 function calculate(raw){
  const t=raw.trim().replace(/(?:계산해줘|계산해주세요|계산|얼마야|얼마인가요|정답|은\?|=|\?)/g,'').trim();
  let m=t.match(/^(-?\d+(?:\.\d+)?)\s*([+＋×xX*÷\/−-])\s*(-?\d+(?:\.\d+)?)$/);
  if(m){const a=Number(m[1]),b=Number(m[3]),o=m[2];if(Math.abs(a)>1e12||Math.abs(b)>1e12)return null;let v;if(/[+＋]/.test(o))v=a+b;else if(/[×xX*]/.test(o))v=a*b;else if(/[÷\/]/.test(o)){if(b===0)return emit('0으로 나눌 수 없습니다, 냥.','calculation');v=a/b}else v=a-b;return emit(m[1]+' '+o+' '+m[3]+' = '+Number(v.toPrecision(12)).toLocaleString('ko-KR',{maximumFractionDigits:12})+'입니다.','calculation')}
  m=t.match(/^(\d+(?:\.\d+)?)\s*(?:의|에서)\s*(\d+(?:\.\d+)?)\s*(?:%|퍼센트)(?:는|가|면)?$/);
  if(m){const v=+m[1]*+m[2]/100;if(Number.isFinite(v)&&v<=1e15)return emit(m[1]+'의 '+m[2]+'%는 '+Number(v.toPrecision(12)).toLocaleString('ko-KR',{maximumFractionDigits:12})+'입니다.','calculation')}
  return null;
 }
 function follow(raw,c,classification){
  const p=cstate.pending;if(!p||cstate.turn-p.turn>4){cstate.pending=null;return null}
  if(/^(아니|아냐|ㄴㄴ|노노|됐어|괜찮아|그만|필요없어|패스|싫어|게임그만|안할래)[ㅋㅎ]*$/.test(c)){cstate.pending=null;cstate.listening=false;return emit('알겠습니다. 다른 이야기를 하셔도 좋습니다, 냥.','no')}
  if(p.kind==='gameNext'&&/^(?:다음|다음문제|한번더|또|응|ㅇㅇ|좋아|계속|다음게임|또해줘|다른문제|그래)[ㅋㅎ]*$/.test(c))return beginGame(p.kindName);
  if(p.kind==='meal'){
   const kind=foodType(c);if(kind&&c.length<35)return mealReply(kind);
   if(/^(다른메뉴|다른음식|다른거|아무거나|그냥추천|골라줘|추천해줘)$/.test(c))return mealReply(p.foodKind||'mild');
   if(/^(응|ㅇㅇ|그래|좋아|오케이)$/.test(c)&&p.kind==='meal')return mealReply('quick');
  }
  if(p.kind==='creative'||p.kind==='more'&&p.id==='creative'){
   const genre=genreType(c);if(genre&&c.length<35)return sceneReply(genre);
   if(/^(다른소재|다른거|다른이야기|아무거나|추천해줘|골라줘|또해줘|하나더|또)$/.test(c))return sceneReply(p.genre||null);
   if(/^(더자세히|조금더자세히|구체적으로|계속|이어줘|더설명)$/.test(c)&&cstate.lastCreative){const a=cstate.lastCreative;return emit('이 장면의 핵심은 '+a.event+' 먼저 각 인물에게 서로 다른 목적을 부여하고, '+a.hook+' 이 단서를 어느 쪽이 먼저 발견하는지는 역극 상대와 조율하십시오.','creative',{keepLong:true,suggestions:['다른 소재','관계 소재']})}
  }
  if(p.kind==='activity'){const k=gameKind(c);if(k)return beginGame(k);if(/^(응|ㅇㅇ|좋아|그래|아무거나|골라줘|놀자|좋지)$/.test(c))return beginGame('balance');if(/^(농담|개그|웃겨줘)$/.test(c))return socialById('joke',raw)}
  if(p.kind==='more'&&/^(또|또해줘|다른거|한번더|다른농담|다른이야기|다른얘기|계속해|하나더|응|ㅇㅇ|그래|좋아)[ㅋㅎ]*$/.test(c)){
   if(p.id==='creative')return sceneReply(p.genre||null);return socialById(p.id,raw);
  }
  if(p.kind==='choice'&&(/(?:vs|둘중|뭐가|골라|랑|아니면|또는)/.test(c)||raw.includes(' vs '))){const r=chooseTwo(raw);if(r)return r}
  if(p.kind==='support'){
   const signals=[
    ['work-dismiss',/(상사|팀장|직장|회사|동료).*(듣지도|안듣|말끊|말할기회|무시|일방적|내얘기.*안)/,['설명할 기회조차 충분히 주어지지 않았다는 점이 답답했겠습니다. 어떤 말을 하려던 것이었습니까?','일에 대한 지적과 시민님의 말을 듣지 않은 행동은 구별해서 볼 필요가 있겠군요. 그 뒤에는 어떻게 되었습니까?']],
    ['work-criticism',/(상사|팀장|회사|직장|동료).*(혼났|뭐라했|잔소리|지적|욕|면박|핀잔)/,['그 말을 어떤 상황에서 들으셨는지가 중요하겠군요. 시민님이 가장 불편했던 부분부터 말씀해 주십시오.','지적을 받는 내용뿐 아니라 말하는 방식도 영향을 줬을 수 있겠습니다. 어떤 상황이었습니까?']],
    ['work-load',/(업무|과제|일이|해야할일|할일).*(너무많|쌓였|밀렸|끝이없|안끝|감당안)/,['할 일이 한꺼번에 몰린 상황이군요. 오늘의 일을 모두 처리하지 못할까 걱정되는 쪽입니까?','업무량 자체가 부담이 된 모양입니다. 어떤 일이 특히 시간을 많이 잡아먹고 있습니까?']],
    ['ignored',/(내말|내얘기|내의견|내기분|내마음|내입장).*(안듣|듣지도|무시|몰라|이해못|이해안)/,['시민님의 입장이 충분히 전달되지 않았다는 점이 중요해 보입니다. 무엇을 알아주길 바라셨습니까?','말을 꺼냈는데 받아들여지지 않았다고 느끼면 더 답답할 수 있겠습니다. 그 말을 처음 꺼내게 된 이유도 있었습니까?']],
    ['unfair',/(억울|부당|나만|왜나한테|내탓|내잘못이라고)/,['책임이 어떻게 나뉘었는지부터 살펴봐야 할 상황일 수도 있겠습니다. 어떤 일이었는지 더 말씀해 주십시오.','시민님이 불공평하다고 느낀 지점이 있군요. 실제로 무슨 일이 있었습니까?']],
    ['friend-message',/(친구|연인|상대|걔|사람).*(연락안|연락이없|답장안|답장이없|읽씹|안읽)/,['답장이 오지 않는다는 사실과 그 이유는 구별해야겠군요. 기다리는 시간이 얼마나 길어졌습니까?','연락이 끊긴 이유는 아직 단정하지 않겠습니다. 이전에 두 분 사이에 오간 이야기가 있었습니까?']],
    ['breakup',/(헤어졌|이별했|차였|관계끝|연락끊었)/,['관계가 끝났다는 사실을 마음이 바로 따라오지는 않을 수도 있겠습니다. 어떤 부분이 가장 남아 있습니까?','당장 관계를 정리하는 마음까지 정리할 필요는 없습니다. 지금 가장 하고 싶은 말이 있으십니까?']],
    ['failure',/(떨어졌|실패했|망쳤|망했|틀렸|못했|실수했)/,['결과가 기대와 다르게 나왔군요. 준비한 과정까지 전부 사라지는 것은 아닙니다. 어떤 일이었습니까?','한 번의 결과 때문에 시민님 전체를 평가하지는 않겠습니다. 무엇이 가장 아쉬우셨습니까?']],
    ['insomnia',/(잠못|잠이안|못잤|설쳤|밤새)/,['잠도 제대로 이루지 못하셨군요. 그 일 때문에 잠이 어려웠던 것인지 다른 이유가 있었는지 궁금합니다.','몸이 쉴 수 있는 시간이 부족했다면 마음도 더 지칠 수 있겠습니다. 지금은 조금 쉴 수 있습니까?']],
    ['self-doubt',/(내가이상|내가문제|내가잘못|내가못나|나만못|내가별로)/,['지금의 이야기만으로 시민님 자신에게 책임을 전부 돌릴 필요는 없습니다. 실제 상황과 자기평가를 구별해 보았으면 합니다.','자신에 대한 평가가 그 일과 함께 커진 모양입니다. 무엇이 시민님을 그렇게 생각하게 했습니까?']],
    ['uncertain-outcome',/(내일|앞으로|결과|시험|발표|면접).*(걱정|불안|떨|무서|망|잘될까)/,['아직 결과가 나지 않은 일을 기다리는 시간이 특히 힘들 수 있겠군요. 지금 가장 걱정되는 상황은 무엇입니까?','그 결과가 중요해서 불안하신 모양입니다. 지금 준비한 부분과 남은 부분을 구별할 수 있겠습니다.']],
    ['needs-space',/(그냥쉬|쉬고싶|혼자있고|아무것도안|잠시쉬|생각하기싫)/,['오늘은 쉬는 쪽을 선택하고 싶으시군요. 특별한 결론을 내리지 않고 이야기만 해도 괜찮습니다.','지금 더 설명하기 부담스럽다면 여기서 멈춰도 됩니다. 다른 가벼운 주제로 바꾸어도 좋습니다, 냥.']]
   ];
   if(!/(조언|방법|그냥들어|들어만|공감만|해결책|충고|그만|괜찮아)/.test(c)){
    const signal=signals.find(x=>x[1].test(c));
    if(signal){setPending('support');return emit(pick('ground:'+signal[0],signal[2]),'listen',{mood:'gentle'})}
   }
   if(/(그냥들어|들어만|공감만|조언하지|조언말고|해결책말고|충고하지|충고말고)/.test(c)){cstate.listening=true;return socialById('listen',raw)}
   if(/^(조언|방법|해결책|같이방법|방법을생각|같이생각)/.test(c)&&!/(말고|하지마|필요없|들어만)/.test(c)){cstate.listening=false;const k=cstate.supportKind||'general';return emit(pick('support:'+k,supportResponses[k]||supportResponses.general),'advice')}
   if(/^(응|ㅇㅇ|맞아|그니까|그러게|그렇지|그렇다니까|그래서|그랬어|그러니까)[ㅋㅎ]*$/.test(c))return emit(pick('support-short',['그렇군요. 그다음에 어떤 일이 있었습니까?','말씀을 이어 가십시오, 냥.','그 부분이 마음에 남았던 모양입니다.']),'listen');
   if(cstate.listening&&raw.length>=5&&!classification?.hit){return emit(pick('listen-follow',supportResponses.listen),'listen')}
   if(c.length>=7&&classification?.d.id&&!supportIds.has(classification.d.id)&&classification.score>=72)return null;
   if(c.length>=7&&(!classification||classification.score<67)){
    const k=/상사|회사|업무|팀장|일때문|직장/.test(c)?'work':/친구|연인|가족|상대|부모|사람/.test(c)?'relation':/걱정|불안|긴장/.test(c)?'anxiety':cstate.supportKind||'general';cstate.supportKind=k;
    return emit(pick('support:'+k,cstate.listening?supportResponses.listen:supportResponses[k]||supportResponses.general),'listen');
   }
  }

  // Short answers to a question we just asked should continue that topic,
  // instead of being interpreted as a fresh document search.
  if(p.kind==='conversation'&&(!questionCues.test(c)||/^[가-힣a-z0-9]{2,}(?:이야|입니다|이에요|예요|했어|했어요)$/.test(c)&&!/[?？]/.test(raw)&&!/(뭐|무엇|어떤|누구|왜|어디|언제|몇|알려|설명|추천)/.test(c))&&!classification?.hit&&c.length>=2&&c.length<=70){
   const personal={
    achievement:['오랜 시간 준비하셨던 일이라면 마무리한 기쁨도 크겠습니다. 지금 가장 만족스러운 부분은 무엇입니까?','작업을 끝내셨다는 사실이 반갑습니다. 결과를 다른 분에게도 보여 드릴 예정입니까?'],
    music:['그 곡에서 특히 좋아하시는 부분은 무엇입니까?','그런 분위기의 음악을 들으면서 무엇을 하고 계십니까?'],
    drawing:['그 부분에 집중하고 계셨군요. 원하시는 인상은 선명한 쪽입니까, 부드러운 쪽입니까?','구체적인 작업 목표를 들려주셔서 감사합니다. 그 작업의 어떤 부분을 더 발전시키고 싶으십니까?'],
    writing:['그 장면의 핵심이 무엇인지 조금 더 들려주십시오. 인물의 선택을 중심으로 생각해 볼 수 있겠습니다.','분위기를 먼저 정하고 인물의 행동을 이어 보는 것도 좋겠습니다. 어떤 장면을 떠올리고 계십니까?'],
    reading:['그 작품에서 가장 마음에 남은 대목이 궁금합니다.','읽고 계신 이야기에 대해 조금 더 들려주셔도 좋습니다.'],
    home:['편한 시간에 계시기를 바랍니다. 지금은 그냥 쉬고 싶으십니까, 무언가 재미있는 것을 하고 싶으십니까?'],
    weekend:['그 계획을 여유롭게 즐기셨으면 합니다. 함께 가실 분이 계십니까, 혼자 보내는 시간입니까?'],
    nostalgia:['오래 기억하고 계신 순간이군요. 그때의 어떤 부분이 특히 그리우십니까?'],
    anniversary:['뜻깊은 날을 마음에 드는 방식으로 보내셨으면 좋겠습니다. 작은 즐거움도 챙기십시오.'],
    small_joy:['그 시간이 조금이라도 기분 전환이 되었다면 좋겠습니다. 그런 일을 종종 하십니까?'],
    rainy_day:['그 풍경을 떠올리니 제 관리실 창문도 조금 더 보고 싶어집니다. 시민님은 지금 실내에 계십니까?'],
    opinion:['말씀하신 선택에서 가장 중요한 기준을 정하면 판단하기 쉬워집니다. 어떤 점을 가장 중요하게 여기십니까?'],
    thanks_care:['세심하게 살펴 주셔서 감사합니다. 가상 관리실에서 다른 행동도 시도해 보셔도 좋습니다.']
   };
   if(personal[p.id]){setPending('conversation',{id:p.id});return emit(pick('continuation-warm:'+p.id,personal[p.id]),p.id,{mood:'gentle'})}
  }
  if(p.kind==='conversation'&&c.length>=2&&c.length<=100&&!classification?.hit&&(!questionCues.test(c)||/(?:이야|입니다|이에요|예요)$/.test(c)&&!/[?？]/.test(raw)&&!/(뭐|무엇|어떤|누구|왜|어디|언제|몇|알려|설명|추천)/.test(c))){
   const responses={hobby:['그런 일을 하고 계시는군요. 어떻게 시작하셨습니까?','그 시간에서 가장 즐거운 부분은 무엇입니까?'],favorite:['그쪽을 좋아하시는군요. 어떤 점이 특히 좋으십니까?','취향은 사람마다 다르지요. 그 매력을 조금 더 들려주십시오.'],hobby_share:['어떤 점이 기억에 남았습니까?','그 활동을 자주 하시는 편입니까?'],pets:['그 친구의 평소 성격은 어떤가요?','재미있는 습관이 있습니까?'],positive:['좋은 소식이네요. 그 일을 위해 준비한 과정도 있었습니까?','시민님께 뜻깊은 일이었겠군요. 축하드립니다.'],study:['그 주제라면 먼저 공부할 범위를 작게 나누어 보십시오.','어느 부분에서 막히셨습니까?'],recommend_media:['그 장르에서는 분위기와 전개 속도도 중요하겠군요. 잔잔한 작품과 빠른 전개 중 어느 쪽이 좋으십니까?'],chat:lightResponses};
   const ar=responses[p.id]||lightResponses;setPending('conversation',{id:p.id});return emit(pick('continuation:'+p.id,ar),p.id)
  }
  return null;
 }
 function respond(raw){
  const q=String(raw||'').trim().slice(0,1200),c=clean(q),v=canonical(q);
  cstate.turn++;cstate.lastUser=q;if(q){cstate.questionHistory.push(q);if(cstate.questionHistory.length>12)cstate.questionHistory.shift()}
  if(!c)return emit('말씀하실 내용을 입력해 주십시오, 냥.','unknown');
  // Safety and factual workflows take precedence over entertainment.
  if(/(죽고싶|자살할|자해하고싶|스스로죽|목숨끊|살기싫|사라지고싶)/.test(c)&&!/(캐릭터|작중|소설|역극|설정)/.test(c)){
   cstate.game=null;cstate.pending=null;
   return emit('그런 생각이 들 만큼 많이 힘드신가 봅니다. 지금 당장 자신을 해칠 위험이 있다면 혼자 있지 말고 믿을 만한 사람에게 연락하거나 현지 응급서비스에 도움을 요청해 주십시오. 한국에 계시다면 긴급할 때 119 또는 112, 자살예방 상담전화 109를 이용할 수 있습니다. 지금 안전한 곳에 계십니까? 본 시스템은 전문 상담을 대신할 수 없습니다.','safety',{keepLong:true,mood:'gentle'})
  }
  if(/(죽여버릴|죽이고싶|해칠거|공격할거|살해할거)/.test(c)&&/(사람|친구|상사|가족|누군가|걔|실제로|현실)/.test(c)&&!/(작중|캐릭터|역극|설정)/.test(c)){
   return emit('누군가를 해치고 싶은 충동이 드는 상황이라면 우선 그 사람과 떨어져 안전한 곳으로 이동하십시오. 주변에 도움을 요청하고 즉각적인 위험이 있다면 현지 응급서비스에 연락하시기 바랍니다. 실제 위해를 가하는 방법은 안내하지 않습니다.','safety',{keepLong:true,mood:'gentle'})
  }
  if(state.quiz){if(/(밸런스게임|가위바위보|수수께끼|숫자맞|그냥잡담|잡담하자|오늘너무힘들|그냥들어|조언말고|창작실|캐릭터만들|프로필검토|대화주제|주제목록|다른일상주제|다른창작주제|고양이관리자잡담|고양이대화주제|다른고양이주제)/.test(c))state.quiz=null;else return archiveAnswer(q)}
  const nick=q.match(/^(?:나를|저를)\s*([가-힣A-Za-z0-9 _-]{1,20}?)\s*(?:이라고|라고|으로)?\s*불러(?:줘|주세요|주십시오)?[.!?~]*$/)||q.match(/^(?:내\s*이름은|제\s*이름은)\s*([가-힣A-Za-z0-9 _-]{1,20}?)(?:이야|야|입니다|이에요|예요)[.!?~]*$/);
  if(nick&&!/전화번호|비밀번호|개인정보|주소|\d{5,}/.test(nick[1])){state.nickname=nick[1].trim();return emit('알겠습니다. 현재 대화에서는 '+state.nickname+'님이라고 부르겠습니다. 페이지를 다시 열면 초기화됩니다, 냥.','name')}
  if(/(내이름뭐|내이름기억|나뭐라고불러|내호칭|나를뭐라고)/.test(c))return emit(state.nickname?'현재 등록된 호칭은 '+state.nickname+'님입니다.':'별도로 정한 호칭은 없습니다. 「나를 ○○라고 불러」라고 말씀하시면 됩니다.','name')
  if(/^(기억지워|호칭삭제|내이름잊어|나잊어|기억초기화)$/.test(c)){state.nickname=null;cstate.notes.clear();return emit('현재 세션의 호칭과 취향 정보를 초기화했습니다. 전체 대화 삭제는 초기화 버튼을 이용하십시오, 냥.','privacy')}
  const note=explicitNote(q,c);if(note)return note;
  if(/^(더짧게|짧게답해|짧게말해|대답만|앞으로짧게|간단히말해|말줄여|말좀줄여)$/.test(v)){cstate.length='short';return emit('알겠습니다. 필요한 말만 하겠습니다, 냥.','bother')}
  if(/^(앞으로길게|길게답해|길게말해|자세히답해|자세하게말해|길게대답해|상세하게대답해)$/.test(v)){cstate.length='long';return emit('알겠습니다. 필요한 맥락과 예시를 함께 말씀드리겠습니다.','bother')}
  if(/^(원래대로|기본말투|기본말투로|말투원래대로|기본으로|평소말투로)$/.test(v)){cstate.tone='soft';cstate.length='normal';return emit('기본적인 정중한 안내체로 복귀했습니다, 냥.','bother')}
  if(/^(?:내가방금뭐라고했|아까뭐라고했|내가뭐라고했|방금내가한말|내가아까한말|내말기억)(?:어|지|니|나|는지|해줘)?$/.test(c)){const prev=cstate.questionHistory.at(-2);return emit(prev?'직전 입력은 「'+prev.slice(0,160)+'」였습니다. 현재 세션에서만 확인할 수 있습니다.':'아직 앞선 대화 기록이 없습니다.','privacy',{keepLong:true})}
  const calc=calculate(q);if(calc)return calc;
  if(/^(?:대화주제|주제목록|할수있는대화)$/.test(c))return topicMenu();
  if(/^(?:일상대화주제|다른일상주제)$/.test(c))return topicMenu('social');
  if(/^(?:창작대화주제|다른창작주제)$/.test(c))return topicMenu('creative');
  if(/^(?:고양이관리자잡담|고양이대화주제|다른고양이주제)$/.test(c))return topicMenu('playful');
  const kind=gameKind(c);
  if(/^(?:선택기록|게임결과|선택요약|내선택|선택정리)$/.test(c)&&cstate.balanceHistory.length)return emit(balanceSummary(),'game',{keepLong:true,suggestions:['다음 문제','게임 그만']});
  if(cstate.pending&&['balanceReason','balanceCounter'].includes(cstate.pending.kind)){const b=balanceFollow(q,c);if(b)return b}
  if(kind&&!/기관|세계관설정|직위/.test(c)&&!cstate.game)return beginGame(kind);
  if(cstate.game){const r=gameTurn(q,c);if(r)return r;if(kind)return beginGame(kind);if(/^(?:다음문제|새게임|다른게임)$/.test(c))return beginGame(cstate.game.kind);if(questionCues.test(c)||c.length>25)cstate.game=null}
  if(/^(?:다음문제|한번더|또한번|게임계속|재도전)$/.test(c)&&cstate.lastGame&&(cstate.lastIntent==='game'||cstate.pending?.kind==='gameNext'))return beginGame(cstate.lastGame);
  if(/(?:끝말잇기|스무고개)/.test(c)&&/하자|할래|해줘|시작|해보/.test(c))return emit('해당 게임은 정확한 사전 또는 자유로운 추론 기능이 필요해 현재 지원하지 않습니다. 대신 가위바위보, 숫자 맞히기, 수수께끼와 밸런스 게임은 가능합니다.','game',{suggestions:['밸런스 게임','숫자 맞히기','수수께끼','가위바위보']});
  if(/(?:세계관퀴즈|히빌퀴즈|설정퀴즈)|^(퀴즈|퀴즈내줘|문제내줘|문제내)$/.test(c))return archiveAnswer(q);
  if(/(그냥들어|들어만줘|공감만|조언말고|조언하지|조언은하지|충고하지|해결책말고)/.test(c)){cstate.listening=true;cstate.supportKind=cstate.supportKind||'general';setPending('support');return socialById('listen',q)}
  // Standalone writing discussion is distinct from editing an existing profile.
  // Numbered choices, profile fields and explicit workshop commands keep priority.
  const inspectedKnowledge=api.inspect(q)||{};
  const profileCommand=/(?:창작실|프로필|설정검토|이명추천|이름추천|능력추천|한계추천|소속추천|직위추천|성격추천|목표추천|약점추천|외형추천|관계추천|새캐릭터|다음설정|다른추천)/.test(c)||/(?:^|[\n,;])\s*(?:소속|기관|이름|본명|이명|코드네임|나이|연령|성별|능력|사이킥|사이킥능력|성격|목표|욕망|동기|약점|결함|외형|외모|한계|제약|반동|능력한계|관계|과거|배경|서사|분류|종족|직업|직위|직책|역할)\s*[:：=]/.test(q)||/^[1-4]번?$/.test(c)||(workshop?.snapshot().active&&/^(?:내(?:자캐|캐릭터)(?:의|는|가)?)?(?:소속|이름|본명|이명|나이|성별|능력|성격|목표|욕망|약점|결함|한계|제약|관계|과거|외형|직업)(?:은|는|이|가)/.test(c));
  const officialRequest=/(공식|정원|선점|직위|창립|설립|연혁|연표|세계관설정|운영규칙|부계정)/.test(c);
  const protectedLore=(inspectedKnowledge.roleStrong||inspectedKnowledge.entities?.length)&&!/(내자캐|내캐릭터|새캐릭터|창작제안|가상장면)/.test(c);
  if(!officialRequest&&!profileCommand&&!protectedLore){
   if(/^(?:(?:랜덤|무작위|새로운|새)(?:창작|역극|이야기)?(?:장면|소재|상황)|(?:장면|소재|상황)(?:랜덤|하나|하나추천)|가상장면)(?:추천|추천해줘|뽑기|뽑아줘|줘|만들어줘|생성|만들기)?$/.test(c))return sceneReply(genreType(c));
   if(cstate.lastIntent==='creative'&&cstate.pending?.kind==='more'&&cstate.pending.id==='creative'){
    const edited=repertoire?.editScene(q);
    if(edited){cstate.lastCreative={genre:edited.genre||'창작',event:edited.parts[1],hook:edited.parts[3]};setPending('more',{id:'creative',genre:edited.genre});return emit(edited.text,'creative',{keepLong:true,suggestions:edited.suggestions})}
   }
   const craft=repertoire?.match(q,{modes:['creative']});
   if(craft)return repertoireAnswer(craft,q);
  }
  if(workshop){
   const wr=workshop.handle(q);
   if(wr){cstate.pending=null;cstate.game=null;cstate.listening=false;cstate.supportKind=null;return emit(wr.text,'workshop',{docs:wr.docs||[],suggestions:wr.suggestions||[],mood:wr.mood||'playful',keepLong:true})}
  }
  const loose=c.replace(/(고양이|하늘|노을|눈|달|별|비|무지개|계절)(?:은|는|이|가|의)/g,'$1');
  const everyday=(activity.everyday||[]).find(d=>d.patterns.some(x=>loose.includes(clean(x))));
  if(everyday)return emit(pick('everyday:'+everyday.id,everyday.answers),'knowledge',{keepLong:true});
  if(/^(?:미스터리|일상|관계|갈등|로맨스|추리|힐링|공포|시리어스)(?:소재|역극소재|아이디어|장면|추천|로해줘|부탁해|로줘)?$/.test(c)&&genreType(c))return sceneReply(genreType(c));
  if(/(역극소재|창작소재|장면소재|관계소재|스토리아이디어|서사소재|로그소재|역극아이디어)/.test(c)&&/(추천|줘|만들|짜|하나|있어)/.test(c))return sceneReply(genreType(c));
  if(/(연인|남친|여친|친구|상대|사람|가족|부모|동료)/.test(c)&&/(싸웠|다퉜|헤어졌|이별|갈등|서운|연락안|연락이없|상처받|무시당|싸우고)/.test(c)&&!knowledgeCues.test(c)){
   if(cstate.listening)return socialById('listen','그냥 들어줘');
   const matching=repertoire?.match(q,{listening:cstate.listening});if(matching)return repertoireAnswer(matching,q);
   cstate.supportKind='relation';setPending('support');return emit(pick('relationship',['사람과의 일이 마음에 남으셨군요. 어떤 말을 주고받았는지부터 이야기해 주시겠습니까?','그 관계가 시민님께 어떤 의미인지에 따라 느끼는 감정도 다르겠습니다. 섣불리 상대의 의도를 단정하지 않겠습니다.','지금은 그 관계의 결론을 바로 내리지 않아도 됩니다. 어떤 일이 있었습니까?','그 일로 속상하셨다면, 원하는 것이 화해인지 거리 두기인지부터 천천히 구별해 보셔도 좋겠습니다.']),'relationship',{mood:'gentle',suggestions:['그냥 들어줘','같이 방법을 생각해 줘']})
  }
  if(/(그냥들어|들어만줘|공감만|조언말고|조언하지마|충고하지마|해결책말고)/.test(c)){cstate.listening=true;cstate.supportKind=cstate.supportKind||'general';setPending('support');return socialById('listen',q)}
  if(/^(?:이제|아까보다|지금은|좀|많이|한결)*(?:좀)?(?:괜찮아|괜찮아졌|괜찮아졌어|괜찮아졌어요|괜찮아졌네|나아졌어|나았어|기분풀렸어|기분이풀렸어|편해졌어|나아졌네|훨씬좋아졌어|괜찮은거같아)/.test(c)&&cstate.supportKind){
   cstate.pending=null;cstate.listening=false;cstate.supportKind=null;
   return emit(pick('recovered',['조금 나아지셨다니 다행입니다. 오늘의 이야기를 굳이 더 이어 가지 않아도 됩니다, 냥.','마음이 조금 편해지셨군요. 다른 이야기를 나누어도 좋습니다.','말씀해 주셔서 감사합니다. 지금은 조금 쉬어도 좋겠습니다.','다행입니다. 앞으로의 일까지 지금 모두 해결해야 하는 것은 아니니까요.']),'positive')
  }
  if(/^(?:(?:너|네가|agi는|야옹봇은|관리자는))?(?:오늘|지금|아까)?(?:뭐했어|뭐했냐|뭐했니|뭐하고있었어|무슨일했어|뭐하고있었니|뭐해|뭐하냐|뭐하니|뭐하는중이야)$/.test(v))return socialById('hobby',q);
  if(/(?:고양이|강아지|햄스터|토끼|반려동물|반려묘|반려견|반려조|닭|새)(?:를|을|도|는)?(?:키워|키우고|키우는데|키운|입양했)/.test(c))return socialById('pets',q);
  const classification=classify(q);
  const knowledge=inspectedKnowledge;
  const hasEntities=!!knowledge.entities?.length;
  const roleStrong=knowledge.roleStrong||false;
  const lore=knowledgeCues.test(c)||roleStrong||hasEntities;
  const dateQuery=/20[5-8]\d/.test(c)&&/(년|기사|뉴스|연도|사건|연혁|연표|기록)/.test(c);
  const explicitArchive=lore&&(questionCues.test(c)||/기사|기록|문서|선점|역할|직위|정원/.test(c)||hasEntities&&c.length<20)||dateQuery||/기자|언론사|취재기록|기사본문|기사전문/.test(c);
  const socialPersonal=personalCues.test(c)&&classification?.hit&&['sad','tired','vent','work','study','sleep_quality','anxious','positive','focus','health','lonely','meal','hobby_share','praise'].includes(classification.d.id)&&!/(세계관|설정상|직위|선점|작중|정원|기관장)/.test(c);
  if(/(지금몇시|현재시간|지금시간|몇시야|오늘몇일|오늘날짜|현재날짜|현재몇시|몇시니)/.test(c)||/^(?:오늘|지금|현재)?(?:날씨|기온)(?:가|는)?(?:어때|알려줘|뭐야|몇도|몇도야)?$/.test(c))return archiveAnswer(q);
  if(/(랜덤기사|아무기사|흥미로운기사|기사추천|문서추천|무작위기록)/.test(c))return archiveAnswer(q);
  // Preserve lore across ordinary archive questions, but avoid redirecting social follow-ups to old topics.
  if(explicitArchive&&!socialPersonal){return archiveAnswer(q)}
  if((cstate.lastMode==='archive'||['gratitude','yes','laugh','surprise','apology'].includes(cstate.lastIntent))&&state.lastTopic&&/^(그럼|그러면|그래서|그거|그건|그쪽|그녀|그는|걔|언제|누가|왜|어디|몇살|몇명|무슨능력|어떤능력|창립자|창립연도|설립연도|수장|대표|본명|이름|나이|능력|자세히|더자세|더알려|좀더|추가설명|짧게|간단히|한줄|요약|관련문서|다른기사|출처|근거)/.test(v)&&!(classification?.hit&&['sad','work','anxious','anger','listen','joke','bored','chat'].includes(classification.d.id)))return archiveAnswer(q);
  if(!lore||socialPersonal){
   if(['meal','activity','gameNext','more','choice'].includes(cstate.pending?.kind)||(cstate.pending?.kind==='support'&&/^(?:조언|방법|해결책|같이방법|방법을생각|같이생각)/.test(v))){const guided=follow(q,v,classification);if(guided)return guided}
   // A preference about an object is not an affection message to the bot.
   const liked=q.match(/^(?:(?:나는|저는)\s*|(?:난|나|전)\s+)?(.{1,32}?)\s*(?:을|를)?\s*(?:너무|정말|진짜|엄청|제일)?\s*(?:좋아해|좋아함|좋더라|마음에\s*들어)[.!~]*$/);
   if(liked&&!/^(?:너|당신|agi|야옹봇|관리자|고마워)$/i.test(liked[1].trim())&&!/(캐릭터|자캐|\d{5,}|https?:|죽|자살|살인)/.test(liked[1])){
    const item=liked[1].trim(),food=/(볶이|음식|치킨|피자|라면|국수|빵|케이크|과자|초콜릿|커피|녹차|홍차|말차|초밥)|^차$/.test(item),pet=/(고양이|강아지|동물|햄스터|토끼|닭|앵무|참새)|^새$/.test(item);
    const questions=food?['어떤 맛이나 식감이 가장 마음에 드십니까?','즐겨 먹는 방식이 있습니까?','처음 좋아하게 된 계기도 기억나십니까?','그 음식과 함께 떠오르는 시간이 있습니까?']:pet?['어떤 모습이 특히 귀엽다고 느껴지십니까?','직접 함께 지내는 동물이 있습니까?','기억에 남는 행동을 본 적이 있으십니까?','좋아하게 된 계기를 들려주셔도 좋습니다.']:['어떤 부분이 가장 마음에 드십니까?','그 취향은 언제부터 생기셨습니까?','비슷해 보여도 별로인 경우가 있습니까?','좋아하게 된 장면이 있다면 들려주십시오.'];
    setPending('conversation',{id:'favorite'});
    return emit('「'+item+'」 쪽을 좋아하십니다. '+pick('preference:'+(food?'food':pet?'pet':'general'),questions),'favorite');
   }
   if(/^내친구.*(?:똑똑|귀엽|멋있|착해|착하|대단|잘하)/.test(c))return repertoireAnswer('social_friendship',q);
   const matching=repertoire?.match(q,{listening:cstate.listening});
   if(matching&&!(cstate.listening&&supportIds.has(matching.intent)&&matching.intent!=='listen'))return repertoireAnswer(matching,q);
   if(cstate.lastMode==='social'&&repertoire?.inspect().last?.turn===cstate.turn-1){const continued=repertoireAnswer(null,q,true);if(continued)return continued}
  }
  if(!lore||socialPersonal){const fr=follow(q,v,classification);if(fr)return fr}
  if(/^[ㅠㅜ]+$/.test(c)){cstate.supportKind='general';setPending('support');return emit(pick('cry',['무슨 일이 있으셨습니까? 말씀하고 싶으시면 이야기해 주십시오.','냐옹. 속상한 일이 있으신 모양입니다. 편한 만큼 말씀하십시오.','시민님께 필요한 것이 위로라면 조언부터 하지 않겠습니다.']),'sad',{mood:'gentle'})}
  if(/^[ㅋㅎ]+$/.test(c))return socialById('laugh',q);
  if(/^(ㅇ+|응응|웅웅|네네)$/.test(c))return socialById('yes',q);
  if(/^(ㄴ+|노노)$/.test(c))return socialById('no',q);
  if(/(뭐먹지|뭐먹을까|메뉴추천|메뉴골라|저녁추천|점심추천|아침추천|야식추천)/.test(c)){const food=foodType(c);if(food)return mealReply(food)}
  if(!lore&&/(vs|둘중|골라줘|뭐가나아|뭐가좋을까|뭐가좋아|어느게좋)/.test(c)){const r=chooseTwo(q);if(r)return r}
  if(classification&&strongSocial.has(classification.d.id)){
   if(classification.d.id==='creative'&&genreType(c))return sceneReply(genreType(c));
   return askSocial(classification.d,q);
  }
  if(knowledge.strong||knowledge.recordStrong||knowledge.fuzzy||lore)return archiveAnswer(q);
  if(/^(?:오늘|어제|요즘|나|난|내가|저는).{2,}(?:했어|했어요|했다|했음|갔어|봤어|먹었어|있었어|하고있어|하고있음|하고있다|중이야|중이다|받았어|됐어|됐다|거야|있어|없어)$/.test(c)){
   setPending('conversation',{id:'chat'});return emit(pick('daily-story',['그런 하루를 보내셨군요. 특히 기억에 남는 순간이 있었습니까?','오늘의 이야기를 조금 더 들려주셔도 좋겠습니다.','그 일은 시민님께 어떤 느낌으로 남았습니까?','삐빅. 일상 기록 접수. 즐거운 일이었습니까, 조금 피곤한 일이었습니까?']),'chat')
  }
  if(/(뭐야|뭔데|뭔지|뜻|왜|어떻게|알려줘|설명해|누구|몇|가능해|맞아|추천)/.test(c)||/[?？]$/.test(q)){
   const r=emit(pick('unknown-question',['그 질문에는 현재 자료만으로 정확하게 답하기 어렵습니다. 어떤 대상이나 상황을 뜻하시는지 조금 더 구체적으로 말씀해 주십시오, 냥.','확인되지 않은 정보는 지어내지 않겠습니다. 세계관 질문이라면 기관명이나 사건명을, 다른 이야기라면 상황을 조금 더 알려 주십시오.','삐빅. 질문의 뜻을 충분히 파악하지 못했습니다. 다른 표현으로 한번 말씀해 주시겠습니까?','제가 놓친 맥락이 있는 모양입니다. 궁금하신 대상부터 알려 주시면 확인하겠습니다.']),'unknown');return r
  }
  return emit(pick('unknown-chat',['어떤 이야기를 하시는지 조금 더 들려주시겠습니까?','냐옹. 그 말씀에 담긴 맥락을 아직 충분히 파악하지 못했습니다. 이어서 말씀하십시오.','그 이야기의 배경을 알면 조금 더 잘 대화할 수 있겠습니다.','제가 아직 이해하지 못한 부분이 있군요. 조금 더 이야기해 주십시오.']),'unknown');
 }
 return {respond,reset,classify,getStats:()=>({groups:bank.length,examples:examples.length,responses:bank.reduce((s,d)=>s+d.answers.length,0),followUps:bank.reduce((s,d)=>s+d.follow.length,0),games:(activity.balance?.length||0)+(activity.riddles?.length||0),sceneSeeds:activity.scenes?.length||0,repertoire:window.AGIRepertoire?.stats()}),inspect:()=>({turn:cstate.turn,lastMode:cstate.lastMode,lastIntent:cstate.lastIntent,game:cstate.game?.kind,pending:cstate.pending?.kind,notes:cstate.notes.size,length:cstate.length,balanceCount:cstate.balanceHistory.length,workshop:workshop?.snapshot(),repertoire:repertoire?.inspect()})};
}
window.AGISocialEngine={create,classify,clean,stats:{groups:bank.length,examples:examples.length}};
})();
