/* AGI creative workshop: guided, stateful, local composition. No model, network or private storage. */
(function(){
'use strict';
const D=typeof AGI_WORKSHOP_DATA==='undefined'?null:AGI_WORKSHOP_DATA;
const clean=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
const tidy=s=>String(s||'').trim().replace(/^[「『"'“]+|[」』"'”]+$/g,'').replace(/[.!?]+$/,'').trim();
const keys=['name','alias','gender','age','faction','role','ability','personality','goal','weakness','appearance','background','relation','limit','species'];
const labels={name:'이름',alias:'이명',gender:'성별',age:'나이',faction:'소속',role:'직위·직업',ability:'능력',personality:'성격',goal:'목표·욕망',weakness:'결함',appearance:'외형',background:'과거',relation:'관계',limit:'능력 한계',species:'분류'};
const fieldMap={이름:'name',본명:'name',이명:'alias',코드네임:'alias',나이:'age',연령:'age',성별:'gender',소속:'faction',기관:'faction',직위:'role',직책:'role',직업:'role',역할:'role',능력:'ability',사이킥:'ability',사이킥능력:'ability',성격:'personality',목표:'goal',욕망:'goal',동기:'goal',결함:'weakness',약점:'weakness',외형:'appearance',외모:'appearance',과거:'background',배경:'background',서사:'background',관계:'relation',한계:'limit',제약:'limit',반동:'limit',능력한계:'limit',분류:'species',종족:'species'};
const factionBy=id=>D.factions.find(f=>f.id===id);
const fieldNames=Object.keys(fieldMap).sort((a,b)=>b.length-a.length).join('|');
const fieldRegex=new RegExp('(?:^|[\\n;；,，])\\s*('+fieldNames+')\\s*[:：=]\\s*([^\\n;；]+)','g');
const directField=new RegExp('^(?:내\\s*(?:자캐|캐릭터)(?:의|는|가)?\\s*)?('+fieldNames+')(?:은|는|이|가|을|를|\\s*[:：=])\\s*(.{1,300})$','s');
function extractFaction(q){const c=clean(q);return D.factions.filter(f=>f.aliases.some(a=>c.includes(clean(a)))).sort((a,b)=>Math.max(...b.aliases.map(x=>clean(x).length))-Math.max(...a.aliases.map(x=>clean(x).length)))}
function extractPower(q){const c=clean(q);return D.abilities.find(a=>clean(a.name)===c)||D.abilities.find(a=>a.aliases.some(x=>c.includes(clean(x))))}
function extractTrait(q){const c=clean(q);return D.temperaments.find(a=>a.aliases.some(x=>c.includes(clean(x))))}
const requests=/(추천|제안|아이디어|어때|어떻|고민|골라|정해줘|만들|짜줘|구상|설계|검토|피드백|평가|도와|정리|써줘|작성|비교|좋을까|뭐가좋|무엇이좋|어떤게|바꿔줘|알려줘|주세요|해줘)/;
const official=/(?:공식|신청가능|신청조건|참가조건|선점조건|정원|공석|자리남|선점현황|현직|몇명|나이제한|연령제한|인장규정|부계정|창립자|창립연도|설립연도|운영규칙|확정설정)/;
const commands=/(?:창작실|창작상담|자캐상담|캐릭터상담|캐릭터설계|캐릭터창작|자캐창작|자캐만들|캐릭터만들|프로필작성|프로필검토|캐릭터피드백|캐릭터평가|자캐평가|자캐구상|캐릭터구상|프로필봐|설정피드백|자캐소개|캐릭터소개|내자캐|내캐릭터)/;
const broadCreate=/(?:능력|사이킥|초능력|이명|코드네임|본명|캐릭터이름|자캐이름|캐릭터외형|자캐외형|캐릭터성격|캐릭터서사|자캐서사|관계서사|관계설정|캐릭터소속|캐릭터직위|관계구인|캐릭터컨셉|캐릭터컨셉트|자캐설정)/;
function create(api={}){
 if(!D)return null;
 let state,used;
 function reset(){state={active:false,draft:{},source:{},pending:null,lastProposal:null,lastStage:null,round:0,notes:[]};used=new Map()}
 reset();
 const choose=(id,list)=>{if(!list?.length)return null;const seen=used.get(id)||new Set();let pool=list.map((v,i)=>({v,i})).filter(x=>!seen.has(x.i));if(!pool.length){seen.clear();pool=list.map((v,i)=>({v,i}))}const x=pool[Math.floor(Math.random()*pool.length)];seen.add(x.i);used.set(id,seen);return x.v};
 const sample=(id,list,n=3)=>{if(!list?.length)return [];const out=[];for(let i=0;i<Math.min(n,list.length);i++){let x=choose(id,list);if(out.includes(x))x=list.find(v=>!out.includes(v));if(x!==undefined)out.push(x)}return out};
 const output=(text,docs=[],suggestions=['프로필 요약','다음 설정','창작실 종료'],mood='playful')=>({text,docs:[...new Set(docs)],suggestions,mood});
 function set(k,v,source='user'){if(!keys.includes(k)||!v)return false;v=tidy(v).slice(0,k==='background'?500:k==='appearance'||k==='relation'?260:190);if(!v||/https?:|주민등록번호|전화번호|계좌번호|비밀번호/.test(v)||/\d{8,}/.test(v))return false;state.draft[k]=v;state.source[k]=source;return true}
 function currentFaction(){return factionBy(state.draft.faction)||null}
 const shown=(k)=>k==='faction'?(currentFaction()?.name||state.draft[k]):state.draft[k];
 function setFaction(f){return f&&set('faction',f.id)}
 const profileFields=()=>keys.filter(k=>state.draft[k]);
 function intro(){state.active=true;state.pending={kind:'direction'};
  return output('냐아! 캐릭터 창작실입니다. 시민님과 인물을 한 항목씩 만들어 보겠습니다.\n\n이미 구상한 인물이라면 프로필이나 설정을 붙여 넣으셔도 좋습니다. 소속, 능력, 성격, 욕망, 결함, 관계, 외형, 이름을 함께 설계할 수 있습니다. 선택하신 내용은 이 대화에서만 기억합니다.\n\n어떤 인물부터 만들고 싶으십니까?',['organizations','creation'],['소속 추천','능력 추천','캐릭터 컨셉','프로필 검토'])
 }
 function nextStep(){
  const draft=state.draft;const f=currentFaction();
  const sequence=[['faction','소속이나 활동 방향부터 정해 봅시다. 관심 있는 분야가 무엇입니까?',['포스','아틀라스','어사일럼','소속 추천']],['personality','이 인물의 평소 성격을 정해 봅시다. 어떤 사람으로 보였으면 좋겠습니까?',['냉정하고 이성적','다정하고 보호적','오만하고 자존심 강함','성격 추천']],['ability','능력이 있는 인물입니까, 능력 없이 활동하는 인물입니까?',['능력 추천','염동력','비각성자','능력 없음']],['goal','이 인물이 진심으로 원하는 것은 무엇입니까? 지위나 능력보다 행동의 이유가 될 목표를 정해 봅시다.',['목표 추천','명성을 얻고 싶다','자유롭게 살고 싶다','다른 설정']],['weakness','이 인물이 평소의 방식으로 해결하지 못하는 일을 하나 정하면 서사가 풍부해집니다. 어떤 결함을 부여하고 싶으십니까?',['약점 추천','성격과 반대되는 결함','다른 설정']],['name','마지막으로 이름 또는 이명을 정해 봅시다. 원하는 문화권이나 분위기가 있으십니까?',['이름 추천','이명 추천','프로필 요약']]];
  const n=sequence.find(x=>!draft[x[0]]);
  if(!n){state.pending=null;return output('좋습니다! 주요 설정이 한데 모였습니다. 이제 능력의 한계와 과거, 관계를 보완하거나 프로필 초안을 정리해 볼 수 있습니다.',f?.docs||['creation'],['프로필 요약','설정 검토','관계 추천','능력 한계'])}
  state.pending={kind:'field',field:n[0]};return output(n[1],f?.docs||[],n[2])
 }
 function profile(){const f=currentFaction(),fields=profileFields();
  if(!fields.length)return output('아직 창작실에서 확정하신 항목이 없습니다. 먼저 소속이나 성격, 능력부터 이야기해 주십시오.',['creation'],['소속 추천','능력 추천','캐릭터 컨셉']);
  const lines=fields.map(k=>'· '+labels[k]+': '+shown(k)+(state.source[k]==='proposal'?' (채택한 창작 제안)':''));
  const missing=['faction','ability','personality','goal','weakness','limit','background','relation'].filter(k=>!state.draft[k]).map(k=>labels[k]);
  return output('현재 함께 정리한 캐릭터 초안입니다.\n\n'+lines.join('\n')+(missing.length?'\n\n아직 정하지 않은 항목: '+missing.join(', ')+'.':'\n\n핵심 항목이 모두 채워졌습니다.')+'\n\n공식 승인이나 선점 확정이 아닌 현재 대화의 창작 초안입니다. 수정할 항목을 말씀하십시오.',f?.docs||['creation'],['설정 검토','관계 추천','다음 설정','창작실 종료'])
 }
 function rankFactions(q){
  const c=clean(q+' '+Object.values(state.draft).join(' '));return D.factions.map(f=>({f,score:f.tags.reduce((n,t)=>n+(c.includes(clean(t))?1:0),0)})).sort((a,b)=>b.score-a.score)
 }
 function propose(kind,items,intro,docs,render,selectedField,after){
  state.pending={kind:'proposal',type:kind};state.lastProposal={kind,items,selectedField,after};
  return output(intro+'\n\n'+items.map((x,i)=>['①','②','③','④'][i]+' '+render(x)).join('\n\n')+'\n\n마음에 드는 번호를 고르시거나 원하는 방향을 말씀하십시오.',docs,items.slice(0,3).map((_,i)=>String(i+1)+'번').concat('다른 추천'))
 }
 function factionSuggest(q){
  const hits=extractFaction(q);const ranks=rankFactions(q);let options=hits.length>=2?hits.slice(0,3):ranks[0]?.score>0?ranks.filter(x=>x.score>0).slice(0,3).map(x=>x.f):sample('faction-open',D.factions.filter(f=>f.id!=='nemesis'),3);
  if(options.length===1){const f=options[0];options=[f,...ranks.filter(x=>x.f.id!==f.id&&x.score>0).map(x=>x.f),...sample('faction-alt',D.factions.filter(x=>x.id!==f.id&&x.id!=='nemesis'),2)].filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i).slice(0,3)}
  return propose('faction',options,'시민님이 말씀하신 관심사에 맞춰 활동 방향을 비교해 보았습니다. 아직 빈자리가 있는지 확인한 것은 아니며 실제 선점은 최신 공지를 확인하셔야 합니다.',options.flatMap(f=>f.docs).slice(0,4),f=>f.name+' — '+f.summary+'.\n창작 방향: '+choose('faction-concept:'+f.id,f.concepts)+'.','faction')
 }
 function compareFactions(fs){return propose('faction',fs.slice(0,3),'두 소속은 능력의 강함보다 인물이 어떤 역할과 갈등을 갖기를 원하는지에 따라 선택하는 편이 좋습니다.',fs.flatMap(f=>f.docs).slice(0,4),f=>f.name+' — '+f.summary+'.\n추천 서사: '+choose('faction-conflict:'+f.id,f.conflict)+'.','faction')}
 function powerSuggestions(q){
  const c=clean(q);const f=currentFaction();let a=D.abilities;
  const cls=/정신계|정신능력/.test(c)?'정신':/신체계/.test(c)?'신체':/공간계/.test(c)?'공간':/물질계/.test(c)?'물질':/특수계/.test(c)?'특수':null;
  if(cls){const filter=a.filter(x=>x.class.includes(cls));if(filter.length)a=filter}
  else if(f?.id==='asylum')a=a.filter(x=>/감각|치유|기억|잔향|식물|색채|온도/.test(x.name));
  else if(f?.id==='enterprise')a=a.filter(x=>/전기|자기장|탄성|빛|온도|음향|감각/.test(x.name));
  else if(f?.id==='velvet')a=a.filter(x=>/음향|빛|색채|감각|잔향|온도/.test(x.name));
  const options=sample('powers:'+String(cls||f?.id||'all'),a,3);
  return propose('ability',options,'능력은 인물의 활동과 일상에도 영향을 주면 더욱 재미있습니다. 아래는 공식 선점이나 확정 분류가 아닌 창작 제안입니다.',['abilities','classification','creation'],p=>p.name+' · '+p.class+'\n작동: '+p.mechanic+'.\n활용: '+choose('use:'+p.name,p.uses)+'.\n제약: '+choose('limit:'+p.name,p.limits)+'.','ability')
 }
 function abilityDetail(q,abilityText){
  const p=extractPower(abilityText||q||state.draft.ability||'');const title=abilityText||state.draft.ability||p?.name||'능력';
  if(p){
   return output('「'+title+'」에 관한 창작 설계 제안입니다.\n\n작동 원리: '+p.mechanic+'.\n\n활용 장면\n· '+p.uses.join('\n· ')+'.\n\n균형을 위한 선택 가능한 제약\n· '+p.limits.join('\n· ')+'.\n\n이 중 실제로 채택하실 한계를 말씀해 주십시오. 능력의 분류와 출력은 운영진의 최신 안내를 우선합니다.',['abilities','classification','creation'],['한계 추천','다른 능력','다음 설정','프로필 요약'])
  }
  return output('「'+title+'」을 함께 설계해 봅시다. 구체적인 작동 방식은 시민님의 설정을 기준으로 하겠습니다.\n\n1. 무엇에 영향을 줄 수 있는지 정합니다. 사물, 자신의 신체, 환경 또는 합의된 다른 대상입니까?\n2. 범위·동시 처리 수·지속시간 중 두 가지 이상을 제한합니다.\n3. 능력이 실패하거나 발현되지 않는 조건을 정합니다.\n4. 능력으로 해결할 수 없는 문제를 하나 남깁니다.\n\n원하시는 작동 원리를 한 문장으로 들려주시면 그에 맞는 제약을 함께 생각해 보겠습니다.',['abilities','classification','creation'],['한계 추천','능력 추천','프로필 요약'])
 }
 function limitSuggestions(){
  const a=extractPower(state.draft.ability||'');const choices=a?a.limits:['발현 범위 또는 거리 제한','동시 대상 수와 지속시간 제한','사용 후 일정한 휴식 필요','정확한 조건을 충족해야 발현'];
  return propose('limit',sample('limit-options:'+String(a?.name||'generic'),choices,3),'능력이 너무 강하거나 약하다는 판단보다, 상대와 함께 역극할 때 선택할 수 있는 여지를 만드는 제약을 권합니다.',['abilities','classification'],x=>x,'limit')
 }
 function traitSuggest(q){
  const options=sample('traits',D.temperaments,3);
  return propose('personality',options,'성격은 장점과 결함이 같은 뿌리에서 나오면 인물이 더 자연스럽게 움직입니다.',[],p=>p.name+'\n강점: '+p.strength+'.\n결함: '+p.flaw+'.\n표현: '+p.detail+'.','personality')
 }
 function traitDetail(value){
  const t=extractTrait(value);
  return t?output('「'+value+'」라는 방향을 기록했습니다.\n\n장점으로 드러날 때: '+t.strength+'.\n그 장점이 관계에서 방해가 될 때: '+t.flaw+'.\n행동으로 표현하는 방법: '+t.detail+'.\n\n이 인물이 유독 평소와 다르게 행동하는 상대나 상황을 하나 정해 두면 좋겠습니다.',[],['약점 추천','목표 추천','관계 추천','프로필 요약']):output('「'+value+'」를 성격으로 기록했습니다. 이 성격이 이득이 되는 상황과 오히려 관계를 어렵게 하는 상황을 하나씩 만들어 보면 좋겠습니다. 어떤 모습을 가장 강조하시겠습니까?',[],['약점 추천','관계 추천','다음 설정'])
 }
 function motiveSuggest(){return propose('goal',sample('motives',D.motives,3),'인물의 행동을 이끄는 것은 단순한 직위가 아니라 지금 무엇을 이루고 싶은지입니다.',[],s=>s,'goal')}
 function flawSuggest(){const t=extractTrait(state.draft.personality||'');let options=t?[t.flaw,...sample('flaws:'+t.name,D.vulnerabilities,2)]:sample('flaws',D.vulnerabilities,3);return propose('weakness',options,'단순히 약한 부분보다, 인물이 자주 내리는 선택 때문에 문제가 생기는 결함이 서사에 유용합니다.',[],x=>x,'weakness')}
 function appearanceSuggest(){const f=currentFaction(),pool=D.appearance;let a=sample('appearance:'+String(f?.id||'all'),pool,3);return propose('appearance',a,'외형은 색, 소재, 실루엣과 사소한 사용 흔적을 함께 정하면 기억하기 쉽습니다. 아래는 자유롭게 변형할 수 있는 제안입니다.',[],x=>x[0]+' / '+x[1]+'.\n포인트: '+x[2]+'.','appearance')}
 function nameSuggest(q){
  const c=clean(q),alias=/이명|코드네임|별칭|칭호/.test(c);
  if(alias){return propose('alias',sample('aliases',D.aliases,3),'이명 후보입니다. 이미 선점된 코드네임인지 여부는 최신 공지에서 별도로 확인하셔야 합니다.',[],x=>x[0]+' — '+x[1]+'.','name')}
  const locale=/독일|german/.test(c)?'german':/프랑스|french/.test(c)?'french':/일본|japan/.test(c)?'japanese':/이탈리아|italian/.test(c)?'italian':/판타지|가상|독특/.test(c)?'other':'english';
  const [first,last]=D.names[locale];const items=[];
  for(let i=0;i<3;i++)items.push(choose('name:first:'+locale,first)+' '+choose('name:last:'+locale,last));
  return propose('name',items,'이름 후보를 골라 보았습니다. '+({english:'영어권풍',german:'독일어권풍',french:'프랑스어권풍',japanese:'일본어권풍 (이름–성 순으로 표기)',italian:'이탈리아어권풍',other:'가상 문화권풍'}[locale])+' 조합이며 실제 국적·성별·선점 가능성을 확정하지 않습니다.',[],x=>x,'name')
 }
 function roleSuggest(q){
  const f=currentFaction()||extractFaction(q)[0];
  if(!f){state.pending={kind:'field',field:'faction'};return output('직위부터 고르기 전에 활동할 기관을 정하는 편이 좋겠습니다. 어느 기관이 마음에 드십니까?',['organizations'],['포스','아틀라스','어사일럼','소속 추천'])}
  const docs=typeof window.OrganizationArchive?.text==='function'?window.OrganizationArchive.text(f.id):[];
  const roles=Array.isArray(docs)?docs.filter(t=>/ — /.test(t)&&/\//.test(t)).map(t=>t.split(' — ')[0]):[];
  if(!roles.length)return output(f.name+'의 직위는 해당 기관 문서에서 최신 안내를 확인해 주십시오.\n\n창작 방향은 '+choose('faction-concept:'+f.id,f.concepts)+'. 인물의 능력이나 성격을 바탕으로 원하는 활동을 정해 보겠습니다.',f.docs,['프로필 요약','능력 추천','관계 추천']);
  const interest=clean(q+' '+Object.values(state.draft).join(' '));
  const ranked=roles.map(x=>({x,score:x.split(/[\s/]+/).filter(v=>v.length>=2&&interest.includes(clean(v))).length})).sort((a,b)=>b.score-a.score);
  let options=ranked[0].score?ranked.slice(0,3).map(x=>x.x):sample('roles:'+f.id,roles,3);
  return propose('role',options,'공개된 '+f.name+'의 직위 목록에서 후보를 골랐습니다. 현재 공석이나 승인 여부를 확인한 것은 아닙니다. 연령·선점 조건을 반드시 해당 문서에서 확인하십시오.',f.docs,x=>x,'role')
 }
 function relationSuggest(q){
  const f=currentFaction();
  if(!f){state.pending={kind:'field',field:'faction'};state.lastProposal=null;return output('크로스 시티의 관계를 설계하려면 먼저 내 인물의 소속이나 활동 방향을 정해 주십시오. 해당 기관의 역할과 갈등을 바탕으로 관계의 쟁점을 함께 정리하겠습니다.',['organizations','creation'],['포스','아틀라스','어사일럼','소속 추천'])}
  const options=f.concepts.slice(0,3).map((concept,i)=>[f.name+' 관계 방향 '+(i+1),'인물의 방향: '+concept+'. 쟁점: '+f.conflict[i%f.conflict.length]+'.','상대의 소속·감정·행동과 관계의 결과는 함께 조율합니다.']);
  const result=propose('relation',options,'현재 활동 방향은 '+f.name+'입니다. 이 소속의 창작 방향과 갈등을 바탕으로 검토할 관계를 골라 보십시오. 상대 캐릭터의 설정이나 행동을 확정하지 않으며, 선택한 내용만 관계 항목에 기록합니다.',f.docs,x=>x[0]+'\n'+x[1]+'\n'+x[2],'relation');
  result.suggestions=options.map((_,i)=>String(i+1)+'번').concat('프로필 요약');return result
 }
 function storyPlanningGuide(){
  const f=currentFaction();state.lastProposal=null;state.pending=f?null:{kind:'field',field:'faction'};
  if(!f)return output('크로스 시티의 인물 설정부터 함께 정리하겠습니다. 먼저 소속이나 활동 방향을 알려 주십시오. 해당 기관의 역할을 확인하고, 내 인물의 목표와 상대와 조율할 관계를 이어서 설계할 수 있습니다.',['organizations','creation'],['포스','아틀라스','어사일럼','소속 추천']);
  return output('크로스 시티에서 활동하는 인물의 프로필과 관계를 이어서 정리하겠습니다.\n\n현재 활동 방향: '+f.name+' — '+f.summary+'.'+(state.draft.goal?'\n내 인물의 목표: '+state.draft.goal+'.':'\n내 인물이 지금 이루려는 목표를 정해 주십시오.')+'\n\n소속의 역할에 맞는 직위와 내 인물의 선택 기준을 정하고, 상대와 합의할 관계를 설계할 수 있습니다. 이미 구상한 과거나 관계는 「과거: …」 또는 「관계: …」 형식으로 기록해 주십시오.',f.docs,['관계 추천','직위 추천','프로필 요약','설정 검토'])
 }
 function conceptSuggest(q){
  const fs=extractFaction(q),f=fs[0]||currentFaction(),pool=f?[f]:rankFactions(q).filter(x=>x.score>0).slice(0,3).map(x=>x.f);
  const selected=pool.length?pool:sample('concept-factions',D.factions.filter(x=>x.id!=='nemesis'),3);
  const options=Array.from({length:3},(_,i)=>{
   const a=selected[i%selected.length],p=choose('concept-personality:'+a.id,D.temperaments),power=choose('concept-powers:'+a.id,D.abilities);
   return {f:a.id,concept:choose('concept-desc:'+a.id,a.concepts),trait:p.name,ability:power.name,goal:choose('concept-goal',D.motives),weakness:p.flaw,conflict:choose('concept-conflict:'+a.id,a.conflict)}
  });
  return propose('concept',options,'세 가지 캐릭터 컨셉을 조합했습니다. 공식 선점이 아닌 자유 창작용 초안입니다. 마음에 드는 방향만 골라 변형하셔도 좋습니다.',selected.flatMap(x=>x.docs).slice(0,4),x=>factionBy(x.f).name+' / '+x.concept+'.\n성격: '+x.trait+' · 능력 제안: '+x.ability+'\n욕망: '+x.goal+'.\n결함: '+x.weakness+'.\n갈등: '+x.conflict+'.',null)
 }
 function review(q){
  const d=state.draft,f=currentFaction(),p=extractPower(d.ability||''),t=extractTrait(d.personality||'');
  const parts=[],docs=f?.docs||['creation','abilities'];
  if(d.faction)parts.push('소속: '+(f?f.summary:'활동 방향을 구체화할 필요가 있습니다')+'.');
  if(d.personality)parts.push('성격: '+(t?'「'+t.name+'」의 강점은 '+t.strength+'입니다. 관계에서 '+t.flaw+'라는 문제가 생길 수 있습니다.':'「'+d.personality+'」가 행동으로 드러나는 장면을 하나 정해 보십시오.'));
  if(d.ability)parts.push('능력: '+(p?p.mechanic+'. '+(d.limit?'현재 제약: '+d.limit+'.':'제약으로 '+p.limits[0]+' 등을 고려할 수 있습니다.'):'작동 대상, 범위, 지속시간, 반동을 명시하면 다른 러너가 이해하기 쉬워집니다.'));
  const checks=[];
  const c=clean(Object.values(d).join(' '));
  if(/배틀[앤엔]젤|seraph|halo|saint/.test(c)&&/^(남성|남자|xy|male)$/.test(clean(d.gender||'')))checks.push('배틀 엔젤은 공개 기록상 여성 특수 전력입니다. 성별과 해당 병종의 신청 조건이 충돌하지 않는지 아틀라스 문서를 확인하십시오.');
  if(/슬레이어|hellhound|behemoth|tyrant/.test(c)&&/^(여성|여자|xx|female)$/.test(clean(d.gender||'')))checks.push('슬레이어는 공개 기록상 남성 뮤턴트 특수 전력입니다. 해당 병종의 신청 조건과 현재 성별 설정을 확인하십시오.');
  if(d.faction==='velvet'&&/전체수장|벨벳수장|벨벳대표|벨벳보스/.test(c))checks.push('벨벳 전체를 대표하는 수장 설정은 불가합니다. 개별 업소나 하위 세력 창설 방향을 검토하십시오.');
  if(/특수개인|theone|더원선점|오메가선점/.test(c))checks.push('특수 개인 선점은 더 원과 오메가에 관한 별도 분류입니다. 개별 캐릭터의 직위나 능력과 동일시하지 않습니다.');
  if(d.ability&&/무한|무조건|절대승|모든능력|반드시복종|완전무적/.test(clean(d.ability+' '+(d.limit||''))))checks.push('무제한·절대 결과를 전제로 한 표현은 공동 창작의 선택권을 줄일 수 있습니다. 발현 조건과 상대 오너의 합의 범위를 명확히 하십시오.');
  if(!d.goal)checks.push('인물의 현재 목표를 정하면 서사가 자연스럽게 이어집니다.');
  if(!d.weakness)checks.push('장점의 반대편에 생기는 결함을 정하면 관계 갈등을 만들기 좋습니다.');
  if(!d.limit&&d.ability&&!/없음|비각성/.test(d.ability))checks.push('능력의 범위, 지속시간, 실패 조건 또는 반동을 보완할 수 있습니다.');
  if(!d.relation)checks.push('상대와 소속·목적·선택권을 함께 조율할 관계 방향을 마련하십시오.');
  if(!parts.length&&!profileFields().length)return output('검토할 캐릭터 설정을 붙여 넣거나 말씀하십시오. 예: 소속: 포스 / 성격: 냉정 / 능력: 염동력 / 나이: 28세. 공개해도 되는 창작 정보만 입력해 주십시오.',['creation'],['캐릭터 컨셉','소속 추천','능력 추천']);
  return output('현재 초안의 설정을 살펴보았습니다. 아래는 공개 규정과 작성된 항목에 기반한 점검이며 운영진의 승인을 대신하지 않습니다.\n\n'+(parts.length?'잘 살릴 수 있는 방향\n· '+parts.join('\n· ')+'\n\n':'')+(checks.length?'함께 보완하거나 확인할 부분\n· '+checks.join('\n· '):'현재 입력된 항목에서 자동으로 발견된 큰 충돌은 없습니다. 전체 규정 준수와 실제 선점 가능 여부는 별도로 확인해야 합니다.'),[...docs,'guide'].slice(0,4),['능력 한계','약점 추천','관계 추천','프로필 요약'])
 }
 function applyProposal(index){
  const p=state.lastProposal;if(!p||index<0||index>=p.items.length)return output('제안된 번호를 다시 선택해 주십시오.',[],['1번','2번','3번','다른 추천']);
  const x=p.items[index];let text='';
  if(p.kind==='faction'){set('faction',x.id,'proposal');text='「'+x.name+'」을 소속 후보로 채택했습니다. '+x.summary+'.'}
  else if(p.kind==='ability'){set('ability',x.name,'proposal');text='「'+x.name+'」을 능력으로 기록했습니다. '+x.mechanic+'. 이제 제약을 정하면 좋겠습니다.'}
  else if(p.kind==='personality'){set('personality',x.name,'proposal');text='「'+x.name+'」을 성격으로 채택했습니다. 관계에서 '+x.flaw+'라는 면도 살릴 수 있겠습니다.'}
  else if(p.kind==='concept'){for(const [k,v] of Object.entries({faction:x.f,personality:x.trait,ability:x.ability,goal:x.goal,weakness:x.weakness,background:x.concept+' / 갈등 제안: '+x.conflict})){if(state.source[k]!=='user')set(k,v,'proposal')}text='선택하신 컨셉의 소속·성격·능력·목표·결함·배경 초안을 기록했습니다.'}
  else if(p.kind==='appearance'){set('appearance',x.join(' / '),'proposal');text='색과 소재, 실루엣 제안을 외형에 기록했습니다.'}
  else if(p.kind==='relation'){set('relation',x[0]+': '+x[1]+' '+x[2],'proposal');text='「'+x[0]+'」을 관계 설계 방향으로 기록했습니다.'}
  else if(p.kind==='alias'){set('alias',x[0],'proposal');text='이명 후보 「'+x[0]+'」을 기록했습니다. 본명은 변경하지 않았습니다.'}
  else {const v=p.kind==='role'?String(x).split(' / ')[0]:String(x);set(p.selectedField,v,'proposal');text=labels[p.selectedField]+'에 「'+v+'」을 기록했습니다.'}
  state.pending=null;state.lastProposal=null;
  const f=currentFaction();
  return output('좋습니다! '+text+'\n\n시민님이 정하신 방향을 다음 대화에서도 활용하겠습니다.',f?.docs||['creation'],p.kind==='ability'?['능력 한계','다음 설정','프로필 요약']:p.kind==='personality'?['약점 추천','목표 추천','다음 설정']:['다음 설정','프로필 요약','설정 검토','관계 추천'])
 }
 function suggestAgain(q){const k=state.lastProposal?.kind;switch(k){case'faction':return factionSuggest(q);case'ability':return powerSuggestions(q);case'limit':return limitSuggestions();case'personality':return traitSuggest(q);case'goal':return motiveSuggest();case'weakness':return flawSuggest();case'appearance':return appearanceSuggest();case'name':return nameSuggest(state.nameRequest||q);case'alias':return nameSuggest('이명 추천');case'role':return roleSuggest(q);case'relation':return relationSuggest(q);case'concept':return conceptSuggest(q);default:return nextStep()}}
 function record(q,c){
  const updates=[];const setOne=(key,value)=>{let v=tidy(value).replace(/\s*(?:입니다|이에요|예요|이야|이거야|인걸로|으로할래|로할래|으로할게|로할게)$/,'').trim();
   if(key==='faction'){const direct=factionBy(v);if(direct){if(setFaction(direct))updates.push(key);return}const fs=extractFaction(v);if(fs.length===1){if(setFaction(fs[0]))updates.push(key);return}if(fs.length>1)return}
   if(key==='age'){const a=v.match(/\d{1,3}/);if(a)v=a[0]+'세'}
   if(key==='gender'){const cv=clean(v);v=/여성|여자|female|xx/.test(cv)?'여성':/남성|남자|male|xy/.test(cv)?'남성':v}
   if(set(key,v))updates.push(key);
  };
  const prepared=q.replace(/\s*[\/／|]\s*(?=(?:이름|본명|이명|나이|연령|성별|소속|기관|직위|직책|직업|능력|사이킥|성격|목표|욕망|결함|약점|외형|외모|과거|배경|서사|관계|한계|제약|반동|분류|종족)\s*[:：=])/g,'\n');
  const lines=[...prepared.matchAll(new RegExp(fieldRegex.source,'g'))];for(const x of lines){let v=x[2].split(new RegExp('\\s+(?:'+fieldNames+')\\s*[:：=]'))[0];setOne(fieldMap[x[1]],v)}
  if(!updates.length&&!requests.test(c)&&!/[?？]/.test(q)&&!official.test(c)){
   const m=q.match(directField);
   if(m&&m[2]&&m[2].trim().length<300){setOne(fieldMap[m[1]],m[2])}
   else {
    const age=q.match(/(?:^|\s|[,，])(\d{1,3})\s*세(?:\s|[,，]|$)/);if(age)setOne('age',age[1]);
    if(/^(?:여성|여자|xx|female)(?:입니다|이야|으로|로)?$/i.test(c))setOne('gender','여성');
    if(/^(?:남성|남자|xy|male)(?:입니다|이야|으로|로)?$/i.test(c))setOne('gender','남성');
    if(/(?:여성|여자|남성|남자)\s*[,， ]?\s*\d{1,3}\s*세/.test(q))setOne('gender',q.includes('여')?'여성':'남성');
    const f=extractFaction(q),p=extractPower(q),t=extractTrait(q);
    if(f.length===1&&(f[0].aliases.some(x=>c===clean(x)||c===clean(x)+'소속'||c===clean(x)+'로할래'||c===clean(x)+'로할게')||/소속.*(?:할래|할게|이야|이야|입니다|로정했)/.test(c)))setOne('faction',f[0].id);
    if(p&&p.aliases.some(x=>c===clean(x)||c===clean(x)+'로할래'||c===clean(x)+'로할게'||c===clean(x)+'이야'))setOne('ability',p.name);
    if(t&&t.aliases.some(x=>c===clean(x)||c===clean(x)+'한성격'||c===clean(x)+'성격'||c===clean(x)+'하게'))setOne('personality',t.name);
    if(/^(?:비각성자|비각성|능력없음|능력없어|능력없는캐릭터|일반인)$/.test(c))setOne('ability','능력 없음 (비각성자 방향)');
    if(!updates.length&&state.pending?.kind==='field'&&q.length<=180&&!/(안녕|고마워|심심|잠|피곤|힘들|게임|웃겨|장난|오늘날씨|다른얘기)/.test(c)){const key=state.pending.field;if(key!=='faction')setOne(key,q)}
   }
  }
  return [...new Set(updates)]
 }
 function handle(raw){
  const q=String(raw||'').trim(),c=clean(q);
  if(!c)return null;
  const fieldInput=new RegExp('(?:^|[\\n;；,，])\\s*(?:'+fieldNames+')\\s*[:：=]').test(q)||(state.active&&directField.test(q)&&!requests.test(c)&&!/[?？]/.test(q));
  if(/^(?:창작실종료|창작그만|캐릭터상담종료|창작실닫기|상담그만|창작실나가기|창작상담그만)$/.test(c)){if(!state.active)return null;state.active=false;state.pending=null;return output('창작실을 잠시 닫겠습니다. 현재 대화에서 정리한 초안은 남아 있으므로 나중에 다시 열어 보셔도 좋습니다.',[],['잡담하자','밸런스 게임','창작실 다시 열기'])}
  if(/^(새캐릭터|새자캐|새캐릭터만들기|창작실초기화|새프로필)$/.test(c)){reset();return intro()}
  if(/^(?:창작실|캐릭터창작실|창작상담|캐릭터창작상담|창작실다시열기|창작실열기|캐릭터만들기|자캐만들기|캐릭터같이만들자)$/.test(c))return state.active||profileFields().length?(state.active=true,output('창작실을 열었습니다. 앞서 정리한 설정을 이어서 작업하겠습니다.',[],['프로필 요약','다음 설정','설정 검토','창작실 종료'])):intro();
  if(/^(?:프로필요약|캐릭터초안|프로필초안|캐릭터요약|내캐릭터설정|내자캐설정|지금까지설정|설정요약|프로필정리)$/.test(c)&& (state.active||profileFields().length)){state.active=true;return profile()}
  const sceneRequest=/^(?:다른장면|역극소재|첫장면|시작극|역극시작|랜덤장면|무작위장면|가상장면뽑기|장소만바꿔줘|갈등만바꿔줘|물건만바꿔줘)$/.test(c)||/(?:장면|역극소재|창작소재|관계소재|서사소재|로그소재|스토리아이디어|시작극|역극시작)/.test(c)&&/(?:추천|제안|아이디어|짜|구상|설계|만들|작성|써|뽑|생성|바꿔|보여|해줘|주세요)/.test(c);
  if(!fieldInput&&sceneRequest){state.active=true;state.round++;return storyPlanningGuide()}
  const explicit=fieldInput||commands.test(c)||broadCreate.test(c)&&requests.test(c)||/^(?:소속추천|세력추천|능력추천|초능력추천|사이킥능력추천|자캐추천|캐릭터추천|이명추천|코드네임추천|캐릭터컨셉|프로필검토|관계추천)$/.test(c)||/(?:소속|직위|성격|목표|약점|외형|이름|이명|관계|한계|서사|배경|컨셉)추천$/.test(c)&&state.active;
  if(!state.active&&!explicit)return null;
  if(official.test(c)&&!/(검토|피드백|프로필|자캐|캐릭터설정|상담|창작)/.test(c))return null;
  if(/^(안녕|고마워|감사|잘자|나갈게|심심해|밸런스게임|세계관퀴즈|잡담하자|기분안좋아|그냥들어줘|아무말|너뭐해|너귀여워|이리와|쓰담|츄르줄게|공놀이하자)/.test(c)&&!explicit){state.pending=null;return null}
  if(!explicit&&!state.pending&&!/^(?:[가-힣a-z0-9]+(?:으로할래|로할래|으로할게|로할게)|(?:여성|남성|여자|남자)\d{1,3}세|\d{1,3}세|남성|여성|남자|여자|xx|xy|male|female|비각성자|능력없음)$/.test(c)&&!extractFaction(q).some(f=>f.aliases.some(a=>clean(a)===c))&&!extractPower(q)?.aliases.some(a=>clean(a)===c)&&!extractTrait(q)?.aliases.some(a=>clean(a)===c)&& !/^(다음설정|설정검토|프로필요약|다른추천|1번|2번|3번|4번|소속|성격|능력|나이|성별|이름|직위|목표|약점|한계|외형|과거|관계|배경|분류)/.test(c)&&!requests.test(c))return null;
  state.active=true;state.round++;
  if(/^(다음설정|다음항목|다음단계|계속설정|설정계속)$/.test(c))return nextStep();
  if(/^(다른추천|다른후보|다른거추천|다른거|다시추천|또추천)$/.test(c)&&state.lastProposal)return suggestAgain(q);
  if(/^(?:능력한계|한계추천|제약추천|반동추천|페널티추천)$/.test(c))return limitSuggestions();
  if(/^(?:능력추천|다른능력|초능력추천|사이킥추천)$/.test(c))return powerSuggestions(q);
  if(/^(?:소속추천|기관추천|세력추천)$/.test(c))return factionSuggest(q);
  const select=c.match(/^(?:([1-4])번?|([가-힣]+번째))(?:선택|할래|으로|으로할래|로할래|좋아|좋습니다)?$/);
  if(select&&state.pending?.kind==='proposal'){const n=select[1]?Number(select[1])-1:['첫번째','두번째','세번째','네번째'].indexOf(select[2]);return applyProposal(n)}
  if(state.lastProposal?.items?.length&&state.pending?.kind==='proposal'&&!requests.test(c)){
   const idx=state.lastProposal.items.findIndex(x=>clean(typeof x==='string'?x:x.id?(factionBy(x.id)?.name||x.id):x.name?x.name:Array.isArray(x)?x[0]:'')===c);if(idx>=0)return applyProposal(idx)
  }
  const updates=record(q,c),reviewing=/(프로필검토|프로필봐|설정검토|설정피드백|프로필피드백|캐릭터피드백|캐릭터평가|자캐평가|맞는지|가능한지|세계관적합|문제있|어색한|모순|검토|피드백|평가해)/.test(c);
  if(reviewing)return review(q);
  const fs=extractFaction(q);
  if(fs.length>=2&&/(비교|차이|중|고민|어디|뭐가|어울|추천|갈까|좋을까)/.test(c))return compareFactions(fs);
  if(updates.length){
   state.pending=null;state.lastProposal=null;
   if(updates.length===1&&updates[0]==='ability'&& !/능력\s*없음|비각성/.test(state.draft.ability))return abilityDetail(q,state.draft.ability);
   if(updates.length===1&&updates[0]==='personality')return traitDetail(state.draft.personality);
   if(updates.length===1&&updates[0]==='faction'){const f=currentFaction();return output('좋습니다! 소속을 '+(f?.name||state.draft.faction)+'으로 정리했습니다. '+(f?f.summary+'.\n\n창작 갈등 후보: '+choose('faction-conflict:'+f.id,f.conflict)+'.':'')+' 다음으로 성격이나 활동 분야를 함께 정해 봅시다.',f?.docs||['organizations'],['직위 추천','성격 추천','능력 추천','프로필 요약'])}
   return output('말씀하신 설정을 현재 초안에 기록했습니다.\n\n'+updates.map(k=>'· '+labels[k]+': '+shown(k)).join('\n')+'\n\n확정하신 항목은 그대로 두고 나머지 설정을 이어 가겠습니다.',currentFaction()?.docs||['creation'],['다음 설정','설정 검토','프로필 요약','관계 추천'])
  }
  if(/(?:프로필요약|프로필정리|프로필초안|프로필써|프로필작성|설정요약|정리해줘)/.test(c)&&profileFields().length)return profile();
  if(/(?:컨셉|컨셉트|캐릭터아이디어|자캐아이디어|캐릭터추천|자캐추천|랜덤캐릭터|무작위캐릭터)/.test(c))return conceptSuggest(q);
  if(/(?:직위|직책|직업|역할)/.test(c)&&requests.test(c))return roleSuggest(q);
  if(/(?:소속|기관|세력|어디들어)/.test(c)&&requests.test(c))return factionSuggest(q);
  if(/(?:이름|이명|코드네임|별칭|본명)/.test(c)&&requests.test(c)){state.nameRequest=q;return nameSuggest(q)}
  if(/(?:한계|제약|페널티|반동|밸런스|너무강|너무사기|약하게)/.test(c)&&/(능력|사이킥|추천|정해|고민|한계|제약)/.test(c))return limitSuggestions();
  if(/(?:능력|초능력|사이킥|정신계|공간계|물질계|신체계|특수계)/.test(c)&&requests.test(c)){const power=extractPower(q);if(power&&!/(다른능력|능력추천|초능력추천|사이킥추천)/.test(c))return abilityDetail(q,power.name);return powerSuggestions(q)}
  if(/(?:성격|캐릭터성)/.test(c)&&requests.test(c))return traitSuggest(q);
  if(/(?:욕망|목표|동기)/.test(c)&&requests.test(c))return motiveSuggest();
  if(/(?:약점|결함|단점)/.test(c)&&requests.test(c))return flawSuggest();
  if(/(?:외형|외모|디자인|색감|의상|옷)/.test(c)&&requests.test(c))return appearanceSuggest();
  if(/(?:관계|관계서사|관계구인|인연|케미)/.test(c)&&requests.test(c))return relationSuggest(q);
  if(/(?:전개|서사|배경|과거|스토리)/.test(c)&&requests.test(c))return storyPlanningGuide();
  if(/^(?:능력한계|한계추천)$/.test(c))return limitSuggestions();
  if(/^(?:다른능력|능력추천)$/.test(c))return powerSuggestions(q);
  if(fs.length===1&&explicit){setFaction(fs[0]);return conceptSuggest(q)}
  if(explicit){if(profileFields().length)return nextStep();return intro()}
  if(state.pending?.kind==='direction')return factionSuggest(q);
  if(state.pending?.kind==='field')return nextStep();
  return null
 }
 function snapshot(){return {active:state.active,draft:{...state.draft},source:{...state.source},pending:state.pending?.kind,notes:state.notes.slice()}}
 return {handle,reset,snapshot}
}
window.AGIWorkshop={create,stats:D?{factions:D.factions.length,abilities:D.abilities.length,temperaments:D.temperaments.length,names:Object.values(D.names).reduce((s,v)=>s+v[0].length*v[1].length,0)}:{}};
})();

