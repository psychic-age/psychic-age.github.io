/* CITYNET affiliation orientation. Self-contained, local-only creative questionnaire. */
(function(){
'use strict';
const ID='affiliation-test', KEY='citynet.affiliation.v1';
const axes=[
 ['civic','공공성','개인·측근 우선','시민·공익 우선'],
 ['law','제도 신뢰','제도 밖의 판단','공적 절차와 책무'],
 ['fame','대중 지향','익명·비공개 활동','인지도·공적 이미지'],
 ['order','조직 규율','자율적 방식','지휘·책임의 체계'],
 ['security','위기 대응','일상·비현장 활동','고위험 대응과 안전'],
 ['inquiry','탐구 성향','경험·직관 중심','연구·증거 중심'],
 ['care','돌봄 성향','성과·거리 유지','치료·회복과 보호'],
 ['market','경제 지향','비금전적 가치','자본·기술·성과'],
 ['autonomy','독립성','소속과 조율','개인 신념과 재량'],
 ['network','관계 전략','정형화된 관계','유연한 협상·연결'],
 ['culture','향유·문화','절제·실용 중심','문화·취향·감각'],
 ['doctrine','이념 절대성','타협·다원적 가치','일관된 단일 신념']
];
// Each axis is measured by two forward and two reverse-keyed statements.
const items=[
 ['civic',1,'내가 보호해야 할 대상에는 나와 아무 관계도 없는 시민도 포함된다.'],
 ['autonomy',1,'소속의 이름보다 내가 선택한 삶의 방식이 더 중요하다.'],
 ['inquiry',1,'답이 나오지 않더라도 원인을 밝혀내는 과정 자체에 의미를 느낀다.'],
 ['fame',-1,'성과를 거두어도 내 이름이 세상에 알려지지 않는 편이 마음 편하다.'],
 ['order',1,'위기 상황에서는 분명한 책임 소재와 지휘 체계가 필요하다.'],
 ['culture',1,'좋은 음악과 공간, 취향을 나누는 경험은 삶에서 중요한 부분이다.'],
 ['law',1,'정당한 목적이 있더라도 공개적으로 책임질 수 있는 절차를 거치는 편이 좋다.'],
 ['market',-1,'가치 있는 일이라면 금전적 성과나 사업성이 부족해도 상관없다.'],
 ['care',1,'결과가 더디더라도 누군가가 다시 일상을 살아갈 수 있게 돕는 일에 보람을 느낀다.'],
 ['network',1,'서로 다른 목표를 가진 사람들과도 조건을 조율하면 좋은 협력 관계를 만들 수 있다.'],
 ['security',1,'대부분이 피하려 하는 위기 상황에서 책임을 맡는 역할에 끌린다.'],
 ['doctrine',-1,'한 가지 대의로 모든 사람의 삶과 선택을 설명할 수는 없다고 생각한다.'],
 ['fame',1,'나의 상징이나 이름이 대중에게 영향을 주는 일에 매력을 느낀다.'],
 ['civic',-1,'모르는 사람들의 이익보다 나와 가까운 사람의 이익을 먼저 고려한다.'],
 ['market',1,'좋은 아이디어라면 실제로 자원과 수익을 만들어낼 방법까지 고민한다.'],
 ['inquiry',-1,'충분히 작동하는 방법을 찾았다면 그 원리를 더 파고들 필요는 없다고 느낀다.'],
 ['network',-1,'관계나 상황에 따라 입장을 조절하는 것보다는 정해진 역할을 유지하는 편이 편하다.'],
 ['order',-1,'상하관계가 분명한 집단보다 각자가 판단하고 책임지는 집단에서 능력을 발휘한다.'],
 ['culture',-1,'화려한 공연이나 사교적인 공간보다는 조용하고 실용적인 환경을 선호한다.'],
 ['law',-1,'공식적인 인정이나 허가가 없어도 내가 중요하다고 판단한 일을 선택할 수 있다.'],
 ['security',-1,'예측하기 어려운 긴급 상황보다 안정적으로 계획을 세울 수 있는 일에 더 잘 맞는다.'],
 ['care',-1,'타인의 회복에 오래 관여하기보다는 내 전문 업무에 집중하고 싶다.'],
 ['autonomy',-1,'개인적인 재량을 일부 포기하더라도 신뢰할 수 있는 조직에 속하는 편이 좋다.'],
 ['doctrine',1,'나를 정의하는 핵심 신념은 환경이 바뀌어도 타협할 수 없다.'],
 ['market',1,'기술과 자본을 활용해 사회에 영향력을 행사하는 삶에 흥미가 있다.'],
 ['care',1,'변화된 몸이나 능력 때문에 일상에 어려움을 겪는 사람의 입장에 귀 기울이고 싶다.'],
 ['security',1,'현장의 불확실성과 부담을 감수하고 공동체의 안전을 지키는 역할이 매력적이다.'],
 ['network',1,'오래된 규칙보다 서로의 이해관계를 읽고 새로운 관계를 만드는 일이 재미있다.'],
 ['law',1,'신뢰할 수 있는 기록과 외부의 검토를 받는 것은 내 자유를 제한하더라도 필요하다.'],
 ['culture',1,'사람이 일상에서 벗어나 즐길 수 있는 공간이나 경험을 만드는 일에 흥미가 있다.'],
 ['doctrine',1,'서로 다른 이익을 절충하기보다는 하나의 분명한 대의를 따르는 삶이 더 매력적이다.'],
 ['fame',1,'공개적인 활동을 통해 타인에게 본보기나 상징이 되는 역할에 흥미가 있다.'],
 ['order',1,'개인의 기량이 뛰어나도 팀의 합의된 역할과 책임을 지키는 것이 중요하다.'],
 ['autonomy',1,'나를 이해해 주는 조직이라도 근본적인 판단을 대신하게 하고 싶지는 않다.'],
 ['civic',1,'내게 돌아오는 보상이 없더라도 시민 전체에 도움이 되는 일이라면 의미 있다고 생각한다.'],
 ['inquiry',1,'사이킥과 괴이화의 원인을 이해하는 연구 기록을 읽는 것이 흥미롭다.'],
 ['care',-1,'감정적 돌봄을 오래 제공하는 역할보다는 관찰·기획·결과 정리에 더 끌린다.'],
 ['security',-1,'비상 상황이 반복되는 조직보다는 지속적으로 연구하거나 창작할 수 있는 환경이 좋다.'],
 ['network',-1,'새로운 인맥을 계속 형성하기보다는 소수의 고정된 동료와 함께 일하는 편이 좋다.'],
 ['market',-1,'사업 규모나 경쟁력을 키우는 것보다 내가 중요하게 여기는 비경제적 목표가 우선이다.'],
 ['autonomy',-1,'조직의 목표가 납득된다면 내 방식을 조정하고 그 안에서 역할을 맡을 수 있다.'],
 ['doctrine',-1,'신념을 공유하지 않는 사람들과도 서로의 관점을 존중하며 공존하고 싶다.'],
 ['inquiry',-1,'새로운 가설을 검증하는 것보다 이미 익힌 방법을 적용해 문제를 해결하는 편이 좋다.'],
 ['civic',-1,'내가 맡은 책임은 스스로 선택한 사람과 공동체에 한정되어야 한다고 생각한다.'],
 ['order',-1,'직책이나 서열보다 자발적으로 모인 동료 사이의 합의가 더 편하다.'],
 ['culture',-1,'업무에서 분위기와 미적 감각보다 기능과 효율을 더 중시한다.'],
 ['fame',-1,'대중의 기대에 맞춰 이미지를 관리해야 하는 일은 가능하면 피하고 싶다.'],
 ['law',-1,'제도가 나의 신념과 어긋날 때 공식적 승인보다 개인의 판단을 우선하는 편이다.']
];
const profiles=[
 {id:'force',name:'포스',en:'FORCE',color:'#245BC6',title:'도시의 얼굴, 공적인 수호자',type:'국제 히어로 협회 및 언론기관',
  target:[90,90,82,65,75,48,68,45,43,65,45,35],weight:[5,5,4,2,3,1,2,1,2,2,1,2],
  desc:'시민의 안전과 공적 신뢰를 중시하며, 사회 앞에 자신의 행동을 드러내고 책임지는 역할에 어울립니다. 포스에서는 구조와 치안뿐 아니라 언론과 대외 이미지 역시 중요한 자산입니다.',
  work:'공인 히어로 활동, 구조·치안 지원, 공식 브리핑과 방송 등.',
  tension:'정의감과 기관의 공식 입장, 실제 활동과 대중이 기대하는 이미지가 서로 충돌할 수 있습니다.',
  hook:'자신이 옳다고 여긴 선택이 대중에게 비난받을 때, 캐릭터는 어떤 책임을 질까요?',
  roles:[['네임드 히어로','시민 보호와 공인 현장 활동',['civic','security']],['사이드킥','협력과 현장 지원',['care','order']],['에스코트','동행과 신변 보호',['security','order']],['언론 대변인 / 간판 앵커','공식 메시지와 대중 소통',['fame','law','network']],['아이콘 파이브','명성과 실적이 있는 대표 히어로',['fame','civic','security']]]},
 {id:'atlas',name:'아틀라스',en:'ATLAS',color:'#2A83B3',title:'책무와 규율의 최전선',type:'국제합동군 및 기계화 특수군',
  target:[76,78,30,94,94,52,50,37,24,35,18,56],weight:[3,3,2,5,5,2,1,1,4,2,1,2],
  desc:'명확한 책임, 조직적 협력과 위기 대응에 의미를 두는 성향입니다. 아틀라스는 포스의 일상 치안과 구별되는 군사기관으로, 대규모 위기와 뮤턴트 대응을 맡습니다.',
  work:'국제합동군과 특수전력의 복무, 지휘·복지·군사 지원.',
  tension:'개인의 판단과 명령이 다를 때의 책임, 특수 병종의 인간성과 제도적 요구 사이의 갈등이 주요 서사가 됩니다.',
  hook:'조직이 자신을 필요로 하는 이유와 자신이 조직을 선택한 이유가 서로 다르다면 어떻게 할까요?',
  roles:[['특수전력 복지국장','특수전력의 복무 여건과 복지 조율',['care','order','law']],['배틀 엔젤 계열','여성 특수전력이라는 설정 조건에 부합할 때 검토',['security','order']],['슬레이어 계열','괴이화된 남성 특수전력이라는 설정 조건에 부합할 때 검토',['security','order']]]},
 {id:'asylum',name:'어사일럼',en:'ASYLUM',color:'#8050B8',title:'이해하고 돌보는 사람',type:'사이킥 전문 연구기관',
  target:[72,72,28,63,35,95,90,35,55,48,27,30],weight:[2,2,1,2,2,5,5,2,1,1,1,2],
  desc:'사이킥과 변이의 원인을 탐구하거나 변화된 삶을 치료하고 돌보는 역할에 적합한 성향입니다. 어사일럼은 연구뿐 아니라 의료·격리·재활·교육까지 아우르는 기관입니다.',
  work:'사이킥 인자·괴이화 연구, 진료, 상담, 재활, 교육.',
  tension:'새로운 지식을 얻고 싶은 욕망과 환자의 의사, 보호의 목적과 자율성 사이에서 갈등할 수 있습니다.',
  hook:'연구의 성과보다 특정 환자의 삶이 더 중요해지는 순간에도 같은 선택을 할 수 있을까요?',
  roles:[['연구팀 / 변이생태팀장','과학적 원리와 변이 생태 연구',['inquiry','order']],['의료팀 / 사이킥 재활지도관','치료 및 일상 복귀 지원',['care','inquiry']],['심리상담관','적응과 정서적 회복 지원',['care','network']],['격리병동장 / 실험체 관리책임자','기록과 생활 여건 조율',['care','order','law']],['교사','지식의 전달과 학생의 성장',['inquiry','care']],['뮤즈','기관의 대중적 이미지와 홍보',['fame','network']]]},
 {id:'enterprise',name:'엔터프라이즈',en:'ENTERPRISE',color:'#159493',title:'기술과 자본의 설계자',type:'다국적 첨단산업 복합기업',
  target:[48,64,57,65,35,86,38,96,70,78,48,22],weight:[1,2,2,2,2,4,2,5,2,4,1,3],
  desc:'아이디어를 실현 가능한 기술과 사업으로 바꾸고, 자원과 협상을 통해 사회에 영향을 주는 역할에 어울립니다. 엔터프라이즈는 국가나 군이 아닌 민간 기업입니다.',
  work:'로봇·의체·정보통신 개발, 산업 경영, 계약과 기술 공급.',
  tension:'기술적 이상과 사업성, 기업의 이해관계와 개인의 신념이 일치하지 않을 수 있습니다.',
  hook:'평생 연구한 기술이 자신이 원하지 않았던 방향으로 이용된다면 무엇을 우선할까요?',
  roles:[['의체개발부','인체 기능 보완과 의체 기술 연구',['inquiry','care']],['안드로이드 개발총괄','로봇과 인공지능 개발의 조율',['inquiry','order','market']],['군수사업부','기술 공급·계약 및 사업 운영',['market','order']],['최고기술책임자','기술 전략과 연구개발 조율',['inquiry','market','order']],['전속 히어로','기업 계약과 대외 활동',['fame','market','civic']]]},
 {id:'arc',name:'아크',en:'ARK',color:'#8F2639',title:'자신의 이름으로 맺는 연합',type:'독립 빌런 및 범죄조직 연합체',
  target:[24,20,40,24,57,42,35,60,94,93,55,31],weight:[2,5,1,4,1,1,1,2,5,5,1,4],
  desc:'제도의 권위보다 개인의 목적과 선택을 중시하고, 서로 다른 이해관계를 가진 인물과 유연하게 관계를 맺는 성향입니다. 아크는 동일한 신념이나 단일 지휘 체계를 강제하는 조직이 아니라 독립 빌런들의 연합체입니다.',
  work:'독자적인 빌런 서사, 가맹 세력 간의 관계와 협력, 연합 내부의 이해관계 조율.',
  tension:'독립성을 지키려는 구성원들 사이에서 공동의 이해관계를 유지하는 일이 어려울 수 있습니다.',
  hook:'당신의 캐릭터가 연합에 남는 이유는 신뢰일까요, 필요일까요, 혹은 다른 목적일까요?',
  roles:[['네임드 빌런','독립적인 목적과 캐릭터 서사',['autonomy','network']],['사이드킥','연합 구성원과의 협력 관계',['network','care']],['스카우트','인물과 세력 간의 접점',['network','autonomy']],['블랙리스트 식스','특별 수배 이력을 전제로 하는 선점 직위',['autonomy','fame']]]},
 {id:'velvet',name:'벨벳',en:'VELVET',color:'#EC2993',title:'취향과 관계가 교차하는 밤',type:'크로스 시티 최대 환락가',
  target:[37,37,67,27,28,35,49,82,83,95,96,20],weight:[1,2,2,3,2,1,1,4,4,5,5,3],
  desc:'취향, 경험, 사람 사이의 관계와 자기 재량을 중시하는 성향입니다. 벨벳은 하나의 조직이 아니라 카지노, 클럽, 공연장, 접객시설과 각종 사업체가 모인 생활권입니다.',
  work:'공연·서비스·유흥업, 개별 업소 운영, 문화 및 상권을 중심으로 한 관계 서사.',
  tension:'사적인 관계와 고객 관계, 취향과 수익, 개별 사업체 사이의 이해가 엇갈릴 수 있습니다.',
  hook:'벨벳의 화려함을 사랑하는 사람과 그 안에서 생계를 꾸리는 사람의 시선은 어떻게 다를까요?',
  roles:[['벨벳 구성원 · 공연예술 직군','가수·DJ·아이돌 등 공연 및 문화 활동',['culture','fame']],['벨벳 구성원 · 접객 직군','바텐더·호스트 등 사람과 공간의 운영',['culture','network']],['카지노 총지배인','개별 사업체의 운영과 고객 관계',['market','network','order']],['벨벳 구성원 · 업소 운영','클럽·바 등 개별 사업 운영',['market','culture','autonomy']],['비인가 시술소장','의료·의체 관련 별도 캐릭터 설정',['inquiry','care','autonomy']]]},
 {id:'nemesis',name:'네메시스',en:'NEMESIS',color:'#C58A35',title:'타협하기 어려운 신념',type:'2086년 공개적으로 정체를 드러낸 별도 세력',
  target:[24,12,47,68,45,44,28,19,70,23,20,96],weight:[3,5,1,2,1,1,2,3,2,4,1,5],
  desc:'기존 제도에 대한 근본적 불신과, 다양한 이해관계보다 하나의 신념을 중심으로 삼는 허구적 캐릭터 서사에 가까운 결과입니다. 아크와 별개인 네메시스는 2086년 공개 성명에서 스스로 악을 표방했습니다. 이는 공개 설정을 토대로 한 잠정적 창작 분류입니다.',
  work:'공개된 세계관에서 네메시스의 이념과 인물의 내적 갈등을 중심으로 창작 방향을 검토할 수 있습니다.',
  tension:'하나의 절대적 신념을 내세우는 인물이 그 신념과 맞지 않는 개인적 애착이나 모순을 마주하는 순간에 서사가 생깁니다.',
  hook:'자신이 고수하던 믿음과 스스로 원하는 삶이 어긋난다면 어떤 쪽을 선택할까요?',
  roles:[]}
];
const axisIndex=Object.fromEntries(axes.map((a,i)=>[a[0],i]));
const labels=['전혀 아니다','아닌 편이다','중립·상황에 따라 다르다','그런 편이다','매우 그렇다'];
const PAGE=4, PAGES=Math.ceil(items.length/PAGE);
function valid(v){return Number.isInteger(v)&&v>=1&&v<=5}
function score(answers){
 if(answers.length!==items.length||!answers.every(valid))return null;
 const totals=axes.map(()=>0), counts=axes.map(()=>0);
 items.forEach(([id,sign],i)=>{const k=axisIndex[id];totals[k]+=(sign===1?answers[i]-1:5-answers[i])*25;counts[k]++});
 const values=totals.map((t,i)=>t/counts[i]);
 const ranked=profiles.map(p=>{
  const comparisons=values.map((v,i)=>({i,delta:Math.abs(v-p.target[i]),weight:p.weight[i]}));
  const sw=p.weight.reduce((a,b)=>a+b,0);
  const distance=Math.sqrt(comparisons.reduce((s,c)=>s+c.weight*c.delta*c.delta,0)/sw);
  const percent=Math.max(0,Math.min(100,Math.round(100-distance)));
  const key=comparisons.filter(c=>c.weight>=3);
  const matches=key.slice().sort((a,b)=>a.delta-b.delta||b.weight-a.weight).slice(0,3);
  const tensions=key.slice().sort((a,b)=>b.delta-a.delta||b.weight-a.weight).slice(0,2);
  const roles=p.roles.map(([name,desc,keys],i)=>({name,desc,rank:keys.reduce((s,k)=>s+values[axisIndex[k]],0)/keys.length,i})).sort((a,b)=>b.rank-a.rank||a.i-b.i);
  return {p,percent,distance,matches,tensions,roles};
 }).sort((a,b)=>b.percent-a.percent||a.distance-b.distance||a.p.id.localeCompare(b.p.id));
 return {values,ranked};
}
const E=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt!==undefined)n.textContent=txt;return n};
function el(t,c,txt,parent){const n=E(t,c,txt);if(parent)parent.append(n);return n}
function btn(txt,fn,cls='fa-btn'){const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function link(id,txt){const a=E('a','fa-link',txt);a.href='#'+id;return a}
function load(){try{const a=JSON.parse(localStorage.getItem(KEY));if(a&&Array.isArray(a.answers)&&a.answers.length===items.length){return {answers:a.answers.map(v=>valid(v)?v:null),page:Math.max(0,Math.min(PAGES-1,Number.isInteger(a.page)?a.page:0)),screen:a.screen==='result'&&a.answers.every(valid)?'result':a.screen==='quiz'?'quiz':'intro'}}}catch{}return {answers:Array(items.length).fill(null),page:0,screen:'intro'}}
function save(state){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function clear(){try{localStorage.removeItem(KEY)}catch{}}
const css=`
.fa-archive{max-width:820px;margin:0 auto 28px;padding:0 0 10px;font-family:var(--font,monospace);color:#202126;line-height:1.65;--fa-line:#b9bdb8;--fa-panel:#f6f5ef}
.fa-archive *{box-sizing:border-box}.fa-archive h2,.fa-archive h3,.fa-archive p{margin:0}.fa-archive h2{font-size:22px;line-height:1.4;letter-spacing:-.04em}.fa-archive h3{font-size:15px;line-height:1.5}.fa-archive p{font-size:13px;line-height:1.8}.fa-kicker{font-size:10px;letter-spacing:.1em;color:#646962;text-transform:uppercase}.fa-head{border-top:2px solid #202126;border-bottom:1px solid #202126;padding:12px 0;margin:8px 0 18px;display:grid;gap:5px}.fa-chipline{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.fa-chip{font-size:11px;border:1px solid #9da29d;background:#efefe9;padding:3px 7px}.fa-panel{border:1px solid #8a908b;padding:15px;background:var(--fa-panel);margin:12px 0;display:grid;gap:8px}.fa-intro-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0}.fa-mini{border:1px solid #aeb3ae;padding:9px;background:#eeeeea;display:grid;gap:4px}.fa-mini b{font-size:12px}.fa-mini span{font-size:11px;color:#656960}.fa-btn,.fa-link{font:inherit;font-size:12px;color:#202126;line-height:1.45;text-align:center;border:1px solid #555b57;background:#efefe8;padding:9px 13px;box-shadow:inset 1px 1px #fff,inset -1px -1px #a3aaa3;cursor:pointer;text-decoration:none}.fa-btn:hover,.fa-link:hover{background:#d9ddd7}.fa-btn:focus-visible,.fa-link:focus-visible{outline:2px dashed #252825;outline-offset:2px}.fa-btn:disabled{opacity:.45;cursor:default}.fa-primary{background:#222824;color:#fafaf5;box-shadow:none}.fa-primary:hover{background:#414a41}.fa-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px 0}.fa-actions .fa-spacer{flex:1}.fa-muted{font-size:11px!important;color:#646963}.fa-progress{border:1px solid #737a74;background:#d9dcd7;padding:2px;height:13px;margin:5px 0 12px}.fa-progress span{display:block;height:100%;background:repeating-linear-gradient(90deg,#3b4940 0 7px,#b6bdb5 7px 8px);transition:width .15s}.fa-progress-label{display:flex;justify-content:space-between;font-size:11px;color:#484f49;gap:6px}.fa-question{border:1px solid var(--fa-line);padding:12px;margin:10px 0;background:#f6f5f0;min-width:0}.fa-question legend{font-size:10px;color:#5f665e;padding:0 4px;letter-spacing:.05em}.fa-question p{font-size:14px;line-height:1.65;margin:0 0 12px;font-weight:600}.fa-options{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.fa-option{position:relative;min-width:0;cursor:pointer}.fa-option input{position:absolute;opacity:0;width:1px;height:1px}.fa-option span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:62px;height:100%;padding:5px 2px;border:1px solid #aeb3ad;background:#eceee8;color:#333a34;text-align:center;font-size:10px;line-height:1.45;gap:3px;word-break:keep-all}.fa-option b{font-size:13px}.fa-option input:checked+span{background:#344138;color:#fff;border-color:#26332a;box-shadow:inset 0 -3px #758978}.fa-option input:focus-visible+span{outline:2px dashed #1d251e;outline-offset:2px}.fa-option:hover span{border-color:#404a41}.fa-error{min-height:20px;color:#8a2933;font-size:12px;margin:8px 0}.fa-result{border:1px solid var(--fa-color);border-top:5px solid var(--fa-color);background:#f6f5f0;padding:16px;margin:15px 0;display:grid;gap:9px}.fa-result-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.fa-identity{min-width:0;display:grid;gap:3px}.fa-identity h2{font-size:26px;color:var(--fa-color)}.fa-score{font-size:30px;font-weight:bold;color:var(--fa-color);white-space:nowrap}.fa-score small{font-size:13px}.fa-rank{display:grid;grid-template-columns:22px minmax(85px,1fr) minmax(65px,2fr) 40px;align-items:center;gap:8px;padding:9px 5px;border-bottom:1px solid var(--fa-line);font-size:12px}.fa-rank strong{color:var(--fa-color)}.fa-bar{height:9px;background:#d9dcd6;overflow:hidden}.fa-bar i{display:block;height:100%;background:var(--fa-color,#697e6a)}.fa-heading{border-bottom:1px solid #a3a8a1;padding:12px 0 6px;margin:18px 0 8px!important}.fa-trait{margin:11px 0}.fa-trait-head{display:flex;justify-content:space-between;gap:5px;font-size:12px;margin-bottom:4px}.fa-trait small{display:flex;justify-content:space-between;gap:7px;font-size:10px;color:#656960;margin-top:3px}.fa-trait .fa-bar{height:9px}.fa-trait .fa-bar i{background:#526d58}.fa-detail-card{display:grid;gap:8px;border-left:3px solid var(--fa-color);border-bottom:1px solid var(--fa-line);padding:9px 12px;margin:8px 0;background:#edeee8}.fa-role{border-bottom:1px dotted #aeb3ad;padding:7px 0;display:grid;gap:2px}.fa-role b{font-size:13px}.fa-role span{font-size:11px;color:#59615a}.fa-fold{border:1px solid var(--fa-line);margin:10px 0;padding:9px;background:#f3f3ed}.fa-fold summary{cursor:pointer;font-size:13px;font-weight:bold;color:var(--fa-color,#363c37)}.fa-fold summary+div{margin-top:8px;display:grid;gap:8px}.fa-export{width:100%;min-height:90px;resize:vertical;background:#f9f9f4;border:1px solid #929b92;font:12px/1.6 var(--font,monospace);padding:8px}.fa-archive :focus-visible{outline-offset:3px}
@media(max-width:550px){.fa-archive h2{font-size:19px}.fa-question{padding:9px}.fa-question p{font-size:13px}.fa-option span{font-size:10px;min-height:68px;padding:5px 2px;overflow-wrap:anywhere;word-break:normal}.fa-options{gap:3px}.fa-result{padding:11px}.fa-identity h2{font-size:22px}.fa-score{font-size:25px}.fa-rank{gap:5px;grid-template-columns:18px minmax(74px,1fr) minmax(48px,1.3fr) 35px;font-size:11px}.fa-btn,.fa-link{padding:9px 10px}.fa-intro-grid{gap:5px}.fa-panel{padding:12px}}@media(prefers-reduced-motion:reduce){.fa-progress span{transition:none}}
`;
function style(){if(!document.getElementById('citynet-affiliation-style')){const n=E('style');n.id='citynet-affiliation-style';n.textContent=css;document.head.append(n)}}
function render(container){
 style();const root=E('section','fa-archive');container.append(root);let state=load();
 function set(screen,page=state.page){state.screen=screen;state.page=page;save(state);draw(true)}
 function reset(){state={answers:Array(items.length).fill(null),page:0,screen:'quiz'};clear();save(state);draw(true)}
 function header(title,sub){const h=E('header','fa-head');h.append(E('span','fa-kicker','CITYNET / CHARACTER ORIENTATION / v1.0'),E('h2','',title),E('p','fa-muted',sub));root.append(h);return h}
 function intro(){
 const h=header('소속 성향 검사','PSYCHIC AGE · 신규 캐릭터 소속 탐색 프로그램');
 const chips=E('div','fa-chipline');['48 문항','12 성향 지표','7 소속 비교','약 8–12분'].forEach(t=>chips.append(E('span','fa-chip',t)));h.append(chips);
 const p=E('div','fa-panel');p.append(E('h3','','어디에 속하고 싶습니까?'),E('p','','선과 악을 가르는 검사가 아닙니다. 같은 목표를 갖더라도 어떤 방식으로 살아가고, 무엇을 우선하며, 어떤 관계를 원하는지에 따라 어울리는 소속은 달라집니다.'),E('p','','캐릭터의 입장에서 응답해 주십시오. 아직 캐릭터가 없다면 자신이 창작하고 싶은 인물의 입장에서 답해도 좋습니다. 정답은 없으며 이상적인 답보다 실제로 선택할 답을 골라 주세요.'));root.append(p);
 const grid=E('div','fa-intro-grid');for(const profile of profiles){const n=E('div','fa-mini');n.style.borderLeft='4px solid '+profile.color;n.append(E('b','',profile.name+' / '+profile.en),E('span','',profile.type));grid.append(n)}root.append(grid);
 root.append(E('p','fa-muted','결과는 세계관 기반 창작 보조 도구이며 심리학적으로 검증된 검사가 아닙니다. 소속 승인·선점·연령·종족·능력 조건을 판정하지 않습니다. 응답은 현재 브라우저에만 저장되며 서버로 전송하지 않습니다.'));
 const actions=E('div','fa-actions');if(state.answers.some(valid))actions.append(btn('이어서 검사하기',()=>set(state.answers.every(valid)?'result':'quiz',state.page),'fa-btn fa-primary'),btn('처음부터 시작',()=>{if(confirm('기존 응답을 지우고 처음부터 시작할까요?'))reset()}));else actions.append(btn('검사 시작 →',reset,'fa-btn fa-primary'));actions.append(link('guide','← 참가 안내'));root.append(actions)
 }
 function quiz(){
 const count=state.answers.filter(valid).length;header('캐릭터 성향 분석','각 문항에서 가장 가까운 응답을 선택해 주세요.');
 const progressLabel=E('div','fa-progress-label'),countEl=E('span','',count+' / '+items.length+' 응답'),pageEl=E('span','',(state.page+1)+' / '+PAGES+' 페이지');progressLabel.append(countEl,pageEl);const progress=E('div','fa-progress'),fill=E('span');progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(items.length));progress.setAttribute('aria-label','검사 진행률');progress.append(fill);root.append(progressLabel,progress);
 const start=state.page*PAGE,end=Math.min(items.length,start+PAGE),error=E('div','fa-error');error.setAttribute('role','status');let next;
 function update(){const done=state.answers.filter(valid).length;countEl.textContent=done+' / '+items.length+' 응답';fill.style.width=(done/items.length*100)+'%';progress.setAttribute('aria-valuenow',String(done));if(next)next.disabled=!state.answers.slice(start,end).every(valid);error.textContent=''}
 for(let i=start;i<end;i++){const f=E('fieldset','fa-question'),legend=E('legend','','QUESTION '+String(i+1).padStart(2,'0'));f.append(legend,E('p','',items[i][2]));const opts=E('div','fa-options');labels.forEach((label,j)=>{const l=E('label','fa-option'),input=E('input');input.type='radio';input.name='citynet-affiliation-q'+i;input.value=String(j+1);input.checked=state.answers[i]===j+1;input.setAttribute('aria-label',label);const span=E('span');span.append(E('b','',String(j+1)),E('span','',label));l.append(input,span);input.addEventListener('change',()=>{state.answers[i]=j+1;save(state);update()});opts.append(l)});f.append(opts);root.append(f)}
 root.append(error);const a=E('div','fa-actions');a.append(btn(state.page===0?'← 검사 안내':'← 이전 문항',()=>set(state.page===0?'intro':'quiz',Math.max(0,state.page-1))),E('span','fa-spacer'));
 next=btn(state.page===PAGES-1?'결과 확인 →':'다음 문항 →',()=>{if(!state.answers.slice(start,end).every(valid)){error.textContent='이 페이지의 모든 문항에 응답해 주세요.';return}if(state.page<PAGES-1){set('quiz',state.page+1);return}const missing=state.answers.findIndex(v=>!valid(v));if(missing>=0){set('quiz',Math.floor(missing/PAGE));return}set('result')},'fa-btn fa-primary');a.append(next);root.append(a,E('p','fa-muted','응답은 자동으로 저장됩니다. 이전 문항으로 돌아가 수정할 수 있습니다.'));update()
 }
 function bar(percent,color){const b=E('div','fa-bar'),i=E('i');if(color)b.style.setProperty('--fa-color',color);i.style.width=Math.max(0,Math.min(100,percent))+'%';b.append(i);return b}
 function matchingText(c,values){const a=axes[c.i],v=values[c.i];return a[1]+' '+Math.round(v)+' / 100 · '+(v>=62.5?a[3]:v<=37.5?a[2]:'상황에 따른 균형')}
 function result(){
 const calc=score(state.answers);if(!calc){state.screen='quiz';state.page=Math.floor(Math.max(0,state.answers.findIndex(v=>!valid(v)))/PAGE);save(state);quiz();return}
 const {values,ranked}=calc,top=ranked[0],second=ranked[1],p=top.p,gap=top.percent-second.percent;
 header('소속 성향 분석 결과','AFFILIATION REPORT / 2086 · 캐릭터 창작 참고용');
 const hero=E('div','fa-result');hero.style.setProperty('--fa-color',p.color);
 const main=E('div','fa-result-top'),identity=E('div','fa-identity'),num=E('div','fa-score',String(top.percent));num.append(E('small','',' / 100'));
 identity.append(E('span','fa-kicker',gap===0?'공동 최고 점수 / '+p.en:'가장 가까운 소속 / '+p.en),E('h2','',p.name),E('h3','',p.title));main.append(identity,num);hero.append(main,bar(top.percent,p.color),E('p','',p.desc));
 const note=gap===0?'최고 점수가 같은 소속이 있습니다. 순위의 미세한 차이보다 두 소속의 서사를 함께 검토해 보세요.':gap<=4?'2위 '+second.p.name+'와 '+gap+'점 차이로 근소합니다. 복합 성향이며 어느 쪽을 선택해도 다른 갈등과 관계 서사를 만들 수 있습니다.':'2위는 '+second.p.name+'('+second.percent+'점)입니다. 두 소속의 역할과 생활 방식을 비교해 보세요.';
 hero.append(E('p','fa-muted',note));root.append(hero);
 root.append(E('h3','fa-heading','01 / 일곱 소속 적합도'));
 ranked.forEach((r,i)=>{const row=E('div','fa-rank');row.style.setProperty('--fa-color',r.p.color);row.append(E('span','',String(i+1).padStart(2,'0')),E('strong','',r.p.name),bar(r.percent,r.p.color),E('span','',r.percent+'점'));root.append(row)});
 root.append(E('p','fa-muted','각 소속의 점수는 12개 성향과 해당 소속의 창작 기준 사이의 유사도입니다. 가입 확률이나 실제 심리 특성의 백분율이 아니며, 일곱 점수의 합은 100이 되지 않습니다.'));
 root.append(E('h3','fa-heading','02 / 추천 이유와 갈등 가능성'));
 const details=E('div','fa-detail-card');details.style.setProperty('--fa-color',p.color);details.append(E('h3','','주요 일치 지표'));top.matches.forEach(c=>details.append(E('p','',matchingText(c,values)+(c.delta>=25?' · 상대적으로 가까운 항목':' · 기준과 가까움'))));
 details.append(E('h3','','캐릭터의 활동 방향'),E('p','',p.work),E('h3','','서사적 긴장'),E('p','',p.tension));
 if(top.tensions.some(c=>c.delta>=20)){details.append(E('h3','','검토해 볼 성향 차이'));top.tensions.filter(c=>c.delta>=20).forEach(c=>details.append(E('p','',axes[c.i][1]+' · 내 성향 '+Math.round(values[c.i])+' / 소속 기준 '+p.target[c.i])))}
 details.append(E('h3','','프로필을 위한 질문'),E('p','',p.hook));root.append(details);
 root.append(E('h3','fa-heading','03 / 추천 직위 및 역할'));
 if(top.roles.length){top.roles.slice(0,3).forEach(r=>{const n=E('div','fa-role');n.append(E('b','',r.name),E('span','',r.desc));root.append(n)});root.append(E('p','fa-muted','위 직위는 관심 분야를 탐색하기 위한 후보입니다. 실제 직위의 선점 가능 여부, 면접·연령·종족·능력 등 신청 조건은 기관 문서 및 운영진 안내가 우선합니다.'))}
 else root.append(E('p','fa-muted','네메시스의 정식 직위 문서가 현재 완성되지 않아 개별 직위를 단정하지 않습니다. 공개 성명과 추후 기관 안내를 참고해 주세요.'));
 const links=E('div','fa-actions');links.append(link(p.id==='nemesis'?'timeline-news-nemesis-statement':p.id,p.name+' 문서 확인 →'));root.append(links);
 root.append(E('h3','fa-heading','04 / 12가지 성향 프로필'));
 axes.forEach((axis,i)=>{const t=E('div','fa-trait'),head=E('div','fa-trait-head'),ends=E('small');head.append(E('b','',axis[1]),E('span','',Math.round(values[i])+' / 100'));ends.append(E('span','',axis[2]),E('span','',axis[3]));t.append(head,bar(values[i]),ends);root.append(t)});
 root.append(E('h3','fa-heading','05 / 다른 소속과의 비교'));
 ranked.slice(1).forEach(r=>{const d=E('details','fa-fold');d.style.setProperty('--fa-color',r.p.color);const s=E('summary','',r.p.name+' · '+r.percent+'점 / '+r.p.title),body=E('div');body.append(E('p','',r.p.desc),E('p','','활동 방향: '+r.p.work),E('p','','서사적 긴장: '+r.p.tension),E('p','fa-muted','가까운 지표: '+r.matches.map(c=>axes[c.i][1]).join(' · ')),link(r.p.id==='nemesis'?'timeline-news-nemesis-statement':r.p.id,'관련 문서 →'));d.append(s,body);root.append(d)});
 const method=E('details','fa-fold'),sm=E('summary','','채점 방식 및 한계'),md=E('div');md.append(E('p','','12가지 성향에 문항이 4개씩 배정되며, 정방향과 역방향 문항을 각각 2개 사용합니다. 5단계 응답을 0–100 척도로 환산하고, 소속별 기준값과 중요도 가중치를 적용한 거리의 제곱평균제곱근을 100에서 빼 적합도로 표시합니다.'),E('p','','소속별 기준값은 공식 설정을 해석한 창작용 모델이며 경험적으로 검증되지 않았습니다. 네메시스 기준은 공개 정보가 제한되어 잠정적입니다. 어떤 결과도 실제 사람의 도덕성, 정신건강, 위험성이나 소속 승인 여부를 평가하지 않습니다.'));method.append(sm,md);root.append(method);
 const summary=['[CITYNET / 소속 성향 분석]','추천 소속: '+p.name+' ('+p.en+') · '+top.percent+'점',p.title,'',...ranked.map((r,i)=>(i+1)+'. '+r.p.name+' '+r.percent+'점'),'','[성향]',''+axes.map((a,i)=>a[1]+' '+Math.round(values[i])).join(' / '),'','추천 직위 후보: '+(top.roles.slice(0,3).map(r=>r.name).join(' · ')||'공개 직위 설정 확인 필요'),'※ 창작 참고용. 실제 가입 요건 별도.'].join('\n');
 root.append(E('h3','fa-heading','06 / 결과 공유'));
 const a=E('div','fa-actions'),status=E('p','fa-muted');status.setAttribute('role','status');
 const field=E('textarea','fa-export');field.readOnly=true;field.value=summary;field.setAttribute('aria-label','복사용 소속 검사 결과');field.hidden=true;
 a.append(btn('결과 복사',async()=>{try{if(!navigator.clipboard)throw Error('clipboard unavailable');await navigator.clipboard.writeText(summary);status.textContent='결과가 복사되었습니다.'}catch{field.hidden=false;field.focus();field.select();status.textContent='자동 복사를 사용할 수 없습니다. 아래 텍스트를 직접 복사해 주세요.'}}),btn('응답 수정',()=>set('quiz',0)),btn('다시 검사',()=>{if(confirm('기존 응답을 지우고 다시 검사할까요?'))reset()}),link('guide','← 참가 안내'));root.append(a,status,field)
 }
 function draw(focus){root.replaceChildren();if(state.screen==='quiz')quiz();else if(state.screen==='result')result();else intro();if(focus){root.setAttribute('tabindex','-1');root.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'auto'})}}
 draw(false)
}
window.CitynetAffiliation={has:id=>id===ID,render,score,questions:items.map(x=>x.slice()),axisIds:axes.map(a=>a[0]),profileTargets:profiles.map(p=>({id:p.id,target:p.target.slice()}))};
})();
