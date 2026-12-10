(() => {
'use strict';
const mount=document.getElementById('mewbot-agent');
if(!mount)return;
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el};
const byId=new Map(all.map(d=>[d.id,d]));
const newsId=k=>'timeline-news-'+k;
const library=new Map();
function add(id,parts){if(byId.has(id))library.set(id,{id,parts:parts.filter(Boolean),title:byId.get(id).ko,route:ancestors(byId.get(id)).map(x=>x.ko).join(' / ')})}
add('overview',overviewText);
add('special',specialRecords.map(r=>r.code+' / '+r.title+' — '+r.text));
add('history',timelineEvents.map(e=>e[0]+'년 — '+e[1]+'. '+e[2].replace(/\n/g,' ')));
historicalNews.forEach(a=>add(a.id,[a.title,a.deck,...a.body]));
const topics=[
{a:['세계관','처음','입문','어디부터','정주행','읽는 순서','설정 요약','전체 설정'],answer:'2052년 최초의 사이킥 각성으로 시작된 이야기야. 2086년 현재, 세계연방정부의 수도 크로스 시티에는 각성자와 비각성자, 뮤턴트, 인공 생명이 함께 살아가고 있어. 처음이라면 세계관 개요 → 세계 연혁 → 관심 있는 기관 순으로 읽어 봐.',docs:['overview','history','timeline-news']},
{a:['더 원','더원','the one','theone','마마','mama','최초 각성자','인류 최초 사이킥','아이쨩','아이짱'],answer:'더 원(THE ONE)은 2052년에 최초로 사이킥을 각성한 여성. 모든 사이킥 인자의 유전적 기원이며, 세간에서는 마마(MAMA)라고 불러. 그녀의 각성 이후 다른 숙주에게 원형 인자가 전파되기 시작했어.',docs:['special',newsId('one'),'overview']},
{a:['오메가','omega','최초 뮤턴트','최초 괴이화'],answer:'오메가(OMEGA)는 2054년 남성에게 원형 인자를 이식하는 실험에서 발생한 최초의 뮤턴트야. 기존 인체의 골격과 생리적 구조를 벗어난 신체 변이가 나타났고, 이후 뮤턴트 연구와 격리 제도의 출발점이 됐어.',docs:['special',newsId('omega'),newsId('slayer')]},
{a:['네메시스','nemesis','악의 선포','악 선포','성명','창립자','창립 연도','창립연도'],answer:'네메시스는 2086년 첫 공개 성명에서 조직의 존재와 활동을 선언하고 스스로 악을 표방했어. 창립자와 창립 연도는 모두 불명. 지난해 정전 사태와의 관련성도 확인되지 않았어.',docs:[newsId('nemesis-statement'),'nemesis',newsId('current')]},
{a:['크로스 시티','크로스시티','cross city','cross_city','인구','수도'],answer:'크로스 시티는 태평양 연안의 세계연방정부 직할 수도야. 일본·중국·미국 공동개발로 건설되었고, 2074년에 개방됐어. 작중 현재 인구는 약 3,000만 명.',docs:[newsId('city'),'overview','city']},
{a:['중앙 지구','중앙지구','일본 지구','일본지구','중국 지구','중국지구','미국 지구','미국지구','도시 지도','도시지도','지구별'],answer:'중앙 지구에는 연방 행정 및 공공시설이 집중되어 있어. 일본 지구는 방송·상업, 중국 지구는 공업·생명공학, 미국 지구는 금융·군수산업 중심이라는 기록이 있어. 지구 이름은 국적에 따른 거주 제한을 뜻하지 않아.',docs:[newsId('city'),'city',newsId('construction')]},
{a:['언더시티','under city','undercity','지하구역','지하 도시','암시장'],answer:'언더시티는 크로스 시티의 지하구역을 가리켜. 비인가 상권과 암시장, 지상에서 밀려난 주민의 생활 공간이 뒤섞여 있어. 아크 결성 이후 거래망의 변화가 보도됐지만, 모든 거주민이 범죄자인 건 아니야.',docs:[newsId('under'),'undercity',newsId('arc')]},
{a:['세계연방정부','세계연방','연방정부','world union government','wug'],answer:'세계연방정부는 2064년에 수립됐어. 광포화 피해와 감염의 국제적 확산으로 기존 국가들은 연방의 행정권역으로 편입되었고, 검역·감염 관리·군사적 대응과 초상현상 관련 법령이 통합됐어.',docs:[newsId('federation'),'government',newsId('city')]},
{a:['포스','force','공인 히어로','히어로 협회','지부장','히어로 등록'],answer:'포스(FORCE)는 2076년 설립된 공인 히어로 협회야. 히어로의 자격과 활동을 관리하고 치안·구조·사이킥 범죄 대응을 맡아. 미국·중국·일본·유럽 권역에 지부 체계가 있으며, 아틀라스와는 별도의 조직이야.',docs:[newsId('force'),'force',newsId('hero')]},
{a:['아틀라스','atlas','특수군','군사기관','대뮤턴트'],answer:'아틀라스(ATLAS)는 2066년에 창설된 국제합동 기계화 특수군. 대규모 괴이 사태와 뮤턴트 대응이 주된 임무야. 포스가 일상 치안과 구조를 맡는 것과 달리 군사적 대응을 담당하며, 배틀 앤젤과 슬레이어 전력을 운용해.',docs:[newsId('atlas'),'atlas',newsId('slayer')]},
{a:['어사일럼','asylum','연구국','연구기관','주치의','뮤즈'],answer:'어사일럼(ASYLUM)은 최초 각성자의 치료에 관여했던 제약기업에서 출발했으며, 2068년 연방 산하 연구·의료기관으로 개편됐어. 사이킥 인자 연구와 환자 치료, 격리 관련 업무를 맡아.',docs:[newsId('asylum'),'asylum',newsId('ethics')]},
{a:['아크','arc','ark','빌런 연합','빌런연합'],answer:'아크(ARC)는 2080년 결성된 독립 빌런 조직의 연합체야. 구성 조직들이 각각의 활동을 유지하면서 암시장 정보와 거래망 등을 공유해. 모든 빌런이 아크 소속이라는 뜻은 아니야.',docs:[newsId('arc'),'arc',newsId('under')]},
{a:['엔터프라이즈','enterprise','기업','로봇 산업','로봇산업'],answer:'엔터프라이즈(ENTERPRISE)는 로봇공학·인공지능·장비·동반 서비스 등 여러 산업 분야에 관여하는 기업이야. 2070년대 히어로 산업과 2080년대 안드로이드 산업에 관한 기사에서도 등장해.',docs:[newsId('android'),'enterprise',newsId('broadcast')]},
{a:['벨벳','velvet'],answer:'벨벳(VELVET)은 크로스 시티의 세력 중 하나야. 2082년 안드로이드 산업 확대 기사에서 관련 시장의 성장 소식이 언급돼. 세력의 상세 소개 문서는 아직 등록되지 않았어.',docs:[newsId('android'),'velvet','organizations']},
{a:['사이킥 인자','사이킥인자','psychic factor','원형 인자','원형인자','감염','인수공통'],answer:'사이킥 인자는 더 원에게서 처음 확인된 특이 인자야. 감염성 매개체를 통해 다른 숙주로 전파됐고, 인간뿐 아니라 동물에게도 영향을 미쳐. 2055~2057년에 인간과 동물 사이의 전파가 확인됐어.',docs:['overview',newsId('transmit'),'factor']},
{a:['각성','각성자','사이킥 능력','사이킥능력','초능력','awakening'],answer:'각성은 사이킥 능력이 발현되는 현상이야. 초기 안정 발현자는 모두 여성이었지만 2061년에는 남성의 안정적인 자연 각성도 공식 확인됐어. 개별 능력의 발현 양상은 서로 달라.',docs:['overview',newsId('awaken'),'awakening']},
{a:['괴이화','mutation','신체 변이','신체변이'],answer:'괴이화는 인체의 골격이나 생리 기능 등 기존 생물학적 구조를 벗어나는 신체 변이야. 최초 사례는 2054년의 오메가이고, 남성에게서 발생 빈도가 더 높아. 안정적인 각성과 구별되는 현상이야.',docs:['special',newsId('omega'),'mutation']},
{a:['뮤턴트','mutant','괴이 개체','괴이개체','빌런과 뮤턴트','뮤턴트와 빌런'],answer:'뮤턴트는 기존 생물학적 범주를 벗어나는 신체 변이를 겪은 개체야. 신체가 변했다고 해서 이성이나 자아를 반드시 잃는 건 아니고, 뮤턴트라는 이유만으로 빌런이나 아크 소속이 되는 것도 아니야.',docs:[newsId('transmit'),newsId('arc'),'mutant']},
{a:['광포화','폭주','광포화 대재난','대재난','rampage'],answer:'광포화는 행동상의 폭주와 관련된 현상이야. 괴이화와 연관될 수 있지만 신체 변이와 동일한 개념은 아니야. 동물에게서도 발생하며 2058년에는 여러 도시와 농업지대에 피해를 일으킨 대재난으로 이어졌어.',docs:[newsId('disaster'),newsId('transmit'),'rampage']},
{a:['배틀 앤젤','배틀앤젤','battle angel'],answer:'배틀 앤젤은 아틀라스의 여성 특수 전력이야. 2070년 개발 계획이 승인됐고, 2072년 처음 대뮤턴트 대응 현장에 배치됐어.',docs:[newsId('blueprint'),newsId('angel'),'atlas']},
{a:['슬레이어','slayer'],answer:'슬레이어는 아틀라스의 남성 뮤턴트 특수 전력이야. 2075년 제한적 괴이화와 복귀에 관한 연구가 시작됐으며 2079년에 정식 편성됐어. 개별 대원의 상태와 능력은 서로 달라.',docs:[newsId('lab'),newsId('slayer'),'atlas']},
{a:['안드로이드','android','의체','기계 인간','인공 생명','인공생명'],answer:'크로스 시티에는 인간과 유사한 외형과 행동을 지닌 안드로이드가 존재해. 2082년에는 접객용·고자율형 기종의 보급이 크게 확대됐고, 엔터프라이즈 등 관련 기업의 산업도 성장했어.',docs:[newsId('android'),'overview','enterprise']},
{a:['정전','blackout','2085','통제 강화','통제강화','방벽','봉쇄선'],answer:'2085년 크로스 시티 정전으로 전력·통신망 일부가 마비되고 도심에 뮤턴트가 유입돼 피해가 발생했어. 2086년에도 책임 조사가 진행 중이고, 연방은 방벽·검역과 경계 체계를 강화했어.',docs:[newsId('blackout'),newsId('current'),newsId('wall')]},
{a:['연표','연혁','역사','타임라인','timeline'],answer:'2052년 최초 각성부터 2086년 네메시스 성명 발표까지의 연혁을 보존하고 있어. 세계관 폴더의 세계 연혁에서 전체 사건을 보고, 각 사건을 눌러 당시 보도 기사를 열 수 있어.',docs:['history','timeline-news','overview']},
{a:['뉴스','기사','보도','신문','언론','press','news'],answer:'연표별 뉴스에 2052~2086년의 사건별 기사가 등록되어 있어. 특정 연도나 사건 이름을 말해 주면 해당 보도도 찾아 줄게.',docs:['timeline-news','history']},
{a:['조직','세력','기관','소속','단체','faction','organization'],answer:'현재 기관 및 세력 폴더에는 포스, 아크, 아틀라스, 어사일럼, 엔터프라이즈, 벨벳, 네메시스가 등록되어 있어. 어느 조직이 궁금한지 알려 줘. 지금은 관련 뉴스에서 더 자세한 배경을 확인할 수 있어.',docs:['organizations','timeline-news']},
{a:['가입','참가','신청','프로필','캐릭터 제작','캐릭터제작','인장','선점','운영 규칙','운영규칙','부계정','규정','양식','faq','등급','화폐','달러'],answer:'관련 항목은 참가 안내와 용어집에 있지만, 상세 규칙은 아직 사이트에 등록되지 않았어. 확정된 규정을 임의로 답하지 않고 해당 문서로 안내할게.',docs:['guide','application','rules','faq','psychic']}
];
const norm=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
const words=t=>String(t||'').toLowerCase().match(/[가-힣a-z0-9]+/g)||[];
const stop=new Set(['뭐','뭐야','뭔데','뭔가요','누구','누구야','누군데','알려줘','알려주라','알려주삼','설명','설명해줘','추천','추천해줘','어떤','어디','있어','있나요','대해','대해서','자세히','자세하게','좀','더','궁금해','궁금한데','문서','내용','관련','보고','싶어','가능해','되나요','어때','무슨','거야','어떻게']);
function tokens(q){return [...new Set(words(q).map(w=>w.replace(/(이란|이라는|에서는|에게서|에서|으로|라는|하고|랑|이나|까지|부터|에게|한테|인데|이야|야|은|는|이|가|을|를|의|에|도|과|와|로)$/,'')).filter(w=>w.length>=2&&!stop.has(w)))];}
function aliasHits(q){const c=norm(q);return topics.map((t,i)=>({t,i,score:Math.max(0,...t.a.map(a=>{const n=norm(a);return n&&c.includes(n)?n.length:0}))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i)}
function rank(q){
 const tt=tokens(q), compact=norm(q);if(!tt.length&&compact.length<2)return [];
 const candidates=[];
 for(const d of all){
  if(d.id==='updates')continue;
  const doc=library.get(d.id);
  const title=d.ko+' '+d.en;
  const a=historicalNewsById.get(d.id);
  const label=norm(title+' '+(a?.event||''));
  const route=ancestors(d).map(x=>x.ko+' '+x.en).join(' ');
  const text=norm((doc?.parts||[]).join(' '));
  let score=0,matched=0;
  for(const w of tt){const n=norm(w);if(!n)continue;let s=0;if(label.includes(n))s+=11;if(text.includes(n))s+=4;if(norm(route).includes(n))s+=1;if(s){matched++;score+=s}}
  if(compact.length>=2&&label.includes(compact))score+=28;
  if(doc&&score)score+=3;
  if(matched>=2)score+=matched*2;
  if(score>3)candidates.push({d,score,doc});
 }
 return candidates.sort((a,b)=>b.score-a.score||Number(!!b.doc)-Number(!!a.doc)||a.d.n.localeCompare(b.d.n));
}
function excerpt(doc,q){const tt=tokens(q).map(norm);const ps=doc.parts.filter(p=>p.length>=20);const rated=ps.map((p,i)=>({p,i,score:tt.reduce((n,w)=>n+(norm(p).includes(w)?1:0),0)})).sort((a,b)=>b.score-a.score||a.i-b.i);return (rated[0]?.p||doc.parts[0]||'').trim()}
const state={last:null,question:'',pending:null,count:0};
function result(text,docs=[]){return {text,docs:[...new Set(docs)].filter(id=>byId.has(id)).slice(0,4)}}
function choose(q){
 const s=q.trim(),c=norm(s);
 if(!c)return result('질문을 한 문장만 입력해 줘, 냥.');
 if(/^(안녕|안녕하세요|하이|헬로|반가워|반갑습니다|ㅎㅇ|hi|hello)[!~.ㅋㅎ]*$/i.test(s))return result('안녕, 크로스 시티의 시민! 뮤봇이야. 세계관이나 기관, 연표에 대해 궁금한 게 있으면 물어 봐, 냥.');
 if(/^(고마워|고맙다|감사|감사해|고마워요|감사합니다|땡큐|thanks|thankyou)[!~.ㅋㅎ]*$/i.test(s))return result('냐앙. 도움이 됐다니 다행이야. 다른 기록도 찾아 줄까?');
 if(/^(귀엽|귀여|사랑|예쁘|최고|잘했|쓰담|토닥|칭찬)/.test(c))return result('ฅ^•ﻌ•^ฅ 뮤봇의 기분이 좋아졌습니다. 기록 검색은 언제든 불러 줘!');
 if(/(너누구|뮤봇이뭐|뮤봇은|너의정체|뭐할수|무엇을할수|어떻게사용|사용법|진짜ai|인공지능이야|챗봇이야|gpt|챗지피티)/.test(c))return result('나는 CITYNET의 문서 안내 뮤봇. 등록된 세계관 설정과 기사에서 답을 찾아 요약하고 관련 파일을 추천해. 자유롭게 새 정보를 생성하는 AI 모델은 아니고, 검색과 정리 규칙으로 동작해. 모르는 정보는 지어내지 않아.');
 if(/(오늘날씨|현재날씨|실시간뉴스|주식|비밀번호|전화번호)/.test(c))return result('뮤봇은 CITYNET에 등록된 세계관 문서만 열람할 수 있어. 외부 정보는 조회할 수 없어, 냥.');
 if(/^(더자세히|자세히|좀더|더설명|더알려|그거|그건|그럼언제|그럼왜|왜|언제|더많이|관련문서|다른기사|더있어)/.test(c)&&state.last){
   const docs=state.last.docs;const first=docs.map(id=>library.get(id)).find(Boolean);
   if(first){const p=excerpt(first,state.question);const second=first.parts.filter(x=>x!==p&&x.length>40)[0];return result('직전 질문과 관련된 기록을 조금 더 가져왔어.\n\n'+p+(second?'\n\n'+second:''),docs)}
   return result('그 항목의 상세 기록은 아직 비어 있어. 새 문서가 등록되면 여기서도 찾아볼 수 있을 거야.',docs);
 }
 const year=s.match(/(?:20[5-8]\d)/);
 const hits=aliasHits(s);
 if(year&&(!hits.length||/^(20[5-8]\d)(년)?(기사|사건|뉴스|연표|에|은|는)?$/.test(c))){
   const y=year[0];const related=historicalNews.filter(a=>a.year.includes(y)||a.date?.includes(y));
   if(related.length)return result(y+'년에는 '+related.map(a=>a.event).join(', ')+' 관련 기록이 있어. '+related[0].deck,related.map(a=>a.id).concat('history'));
 }
 const compare=/(차이|비교|다른점|다른거|구별|vs|둘다|둘의)/.test(c);
 if(compare){
  const selected=hits.filter(x=>x.score>=2&&x.t!==topics[0]&&x.t.a[0]!=='조직').slice(0,2);
  if(selected.length===2)return result(selected.map(x=>x.t.answer).join('\n\n'),selected.flatMap(x=>x.t.docs));
 }
 if(hits.length){
  const best=hits[0].t;
  const broad=best.a[0]==='세계관'||best.a[0]==='뉴스'||best.a[0]==='조직';
  if(!broad||hits.length===1)return result(best.answer,best.docs);
  const specific=hits.find(x=>!['세계관','뉴스','조직','연표'].includes(x.t.a[0]));
  if(specific)return result(specific.t.answer,specific.t.docs);
  return result(best.answer,best.docs);
 }
 if(/(추천|뭐읽|읽을|어떤문서|파일추천)/.test(c))return result('처음에는 세계관 개요를 읽고, 세계 연혁으로 시간 순서를 확인해 봐. 그다음에는 연표별 뉴스나 기관 및 세력에서 마음에 드는 기록을 골라 보면 돼.',['overview','history','timeline-news','organizations']);
 const ranked=rank(s),good=ranked.filter(x=>x.doc);
 if(good.length){
  const top=good[0];const a=historicalNewsById.get(top.d.id);
  return result('관련 기록을 찾았어, 냥. '+(a?a.year+'년 기사 「'+a.title+'」':'「'+top.d.ko+'」')+'에는 이렇게 적혀 있어.\n\n'+excerpt(top.doc,s),good.slice(0,3).map(x=>x.d.id));
 }
 if(ranked.length)return result('일치하는 문서 이름은 찾았는데, 아직 본문이 등록되지 않았어. 내용을 확인할 수 없으니 문서 위치만 알려 줄게.',ranked.slice(0,3).map(x=>x.d.id));
 return result('현재 등록된 기록에서는 그 질문의 답을 찾지 못했어, 냥. 사건명이나 연도, 기관 이름을 조금 더 구체적으로 알려 줘. 세계관 개요나 기사 목록에서도 찾아볼 수 있어.',['overview','timeline-news']);
}
const log=document.getElementById('mew-log'),form=document.getElementById('mew-form'),input=document.getElementById('mew-input'),send=document.getElementById('mew-send'),status=document.getElementById('mew-status'),sprite=document.getElementById('mew-sprite'),reset=document.getElementById('mew-reset');
function docLinks(ids){const wrap=make('div','mew-links');ids.forEach(id=>{const d=byId.get(id);if(!d)return;const a=make('a','mew-doc');a.href='#'+id;const aData=historicalNewsById.get(id);const mark=make('span','mew-doc-mark',d.category?'DIR':'TXT');const box=make('span','mew-doc-copy');box.append(make('strong','',aData?aData.year+' · '+aData.title:d.ko));let hint=d.category?'폴더 열기':library.has(id)?'문서 열기':'본문 미등록';box.append(make('small','',hint));a.append(mark,box,make('span','mew-doc-arrow','↗'));wrap.append(a)});return wrap}
function message(role,text,docs){const row=make('div','mew-message '+role);const tag=make('div','mew-message-tag',role==='bot'?'MEW BOT':'YOU');const content=make('div','mew-message-copy',text);row.append(tag,content);if(docs?.length)row.append(docLinks(docs));log.append(row);log.scrollTop=log.scrollHeight;return row}
function animate(name){sprite.classList.remove('mew-hop','mew-working');void sprite.offsetWidth;sprite.classList.add(name)}
function setBusy(v){send.disabled=v;status.textContent=v?'SEARCHING…':'ONLINE / LOCAL';if(v)animate('mew-working');else sprite.classList.remove('mew-working')}
function ask(q){q=q.trim().slice(0,300);if(!q||state.pending!==null)return;message('user',q);input.value='';const reply=choose(q);state.count++;setBusy(true);const waiting=message('bot','기록을 찾는 중…');waiting.classList.add('mew-waiting');state.pending=setTimeout(()=>{waiting.remove();state.pending=null;setBusy(false);message('bot',reply.text,reply.docs);state.last=reply;state.question=q;animate('mew-hop');},350+Math.min(420,reply.text.length*1.1))}
function welcome(){message('bot','냐아. CITYNET 기록 안내 뮤봇이야. 궁금한 설정을 입력해 봐. 관련 문서를 찾아 줄게.');}
form.addEventListener('submit',e=>{e.preventDefault();ask(input.value)});
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault()});
mount.querySelectorAll('[data-mew-question]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.mewQuestion)));
reset.addEventListener('click',()=>{if(state.pending!==null){clearTimeout(state.pending);state.pending=null}state.last=null;state.question='';state.count=0;log.replaceChildren();setBusy(false);welcome();input.focus()});
sprite.addEventListener('click',()=>{if(state.pending!==null)return;animate('mew-hop');message('bot',['냐옹. 어디가 궁금해?','삑. 꼬리 모듈 정상 작동 중!','뮤봇은 여기 있어. 기록 검색이 필요하면 불러 줘.'][state.count++%3])});
welcome();
})();