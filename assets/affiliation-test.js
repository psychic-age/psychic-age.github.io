/* CITYNET affiliation orientation. Self-contained, local-only creative questionnaire. */
(function(){
'use strict';
const ID='affiliation-test', KEY='citynet.affiliation.v3', LEGACY='citynet.affiliation.v1';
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
 ['doctrine','이념 절대성','타협·다원적 가치','일관된 단일 신념'],
 ['institution','소속 지향','독립 활동 선호','지속적인 기관 소속 선호'],
 ['everyday','생활 지향','특수 활동·모험 중심','일상·지역 생활 중심']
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
// Original items retain their indices for migration.
items.push(
 ['institution',1,'공식적인 소속과 직책이 내 캐릭터의 정체성을 형성하는 중요한 요소였으면 한다.'],
 ['everyday',1,'평범한 직업, 생활비, 집과 이웃의 문제가 내 캐릭터에게도 중요한 이야기였으면 한다.'],
 ['institution',-1,'필요할 때 여러 세력과 관계를 맺더라도 한 기관의 구성원으로 남고 싶지는 않다.'],
 ['everyday',-1,'안정적인 일과보다는 예상하지 못한 사건과 특별한 경험이 일상인 인물을 선호한다.'],
 ['institution',1,'함께 일하는 사람들과 지속적인 역할 및 책임을 나누는 정식 조직이 매력적이다.'],
 ['everyday',1,'세계의 운명을 결정하지 않더라도 익숙한 장소와 사람들의 변화를 지켜보는 삶이 좋다.'],
 ['institution',-1,'기관의 직함이 없어도 자신의 이름과 전문성으로 충분히 활동하고 싶다.'],
 ['everyday',-1,'한 생활권에 정착하기보다 일반 시민의 생활과 다른 특수한 경험을 쌓고 싶다.'],
 ['alignLaw',1,'캐릭터는 자신에게 불리해져도 합의한 규칙과 약속을 일관되게 지키려 한다.'],
 ['alignGood',1,'캐릭터는 아무 보상을 받지 못하더라도 무고한 사람이 피해를 입지 않게 배려한다.'],
 ['alignLaw',-1,'캐릭터는 정해진 규칙보다 당장의 상황과 자신의 판단을 우선하는 편이다.'],
 ['alignGood',-1,'캐릭터는 자신의 목적을 달성하기 위해 무고한 타인의 권리를 무시하는 선택을 정당화한다.'],
 ['alignLaw',1,'캐릭터는 개인적인 호감이나 반감과 별개로 스스로 받아들인 절차를 일관되게 적용한다.'],
 ['alignGood',1,'캐릭터는 싫어하는 사람이라도 부당한 피해를 입는다면 그 사람의 권리를 존중한다.'],
 ['alignLaw',-1,'캐릭터에게 정해진 방식이나 약속은 새로운 상황에 따라 자유롭게 바뀔 수 있는 것이다.'],
 ['alignGood',-1,'캐릭터는 자신의 편이 아닌 사람에게 발생한 고통을 단지 목적을 위한 비용으로 여긴다.'],
 ['alignLaw',1,'캐릭터는 즉흥적인 판단보다 예측 가능하고 합의된 기준에 의존할 때 마음이 편하다.'],
 ['alignGood',1,'캐릭터는 자신보다 약한 사람을 이용하면 이익을 얻을 수 있더라도 그 선택을 거절한다.'],
 ['alignLaw',-1,'캐릭터는 관습과 서열, 규약을 유지하는 것 자체에는 큰 의미를 두지 않는다.'],
 ['alignGood',-1,'캐릭터는 타인이 겪을 부당한 피해보다 자신의 욕망을 충족하는 것을 의식적으로 우선한다.'],
 ['alignLaw',1,'캐릭터는 스스로 정한 행동 원칙이 타인의 눈에 보이지 않는 곳에서도 유지되기를 원한다.'],
 ['alignGood',1,'캐릭터는 자신이 초래한 피해를 외면하기보다는 책임지고 회복시키려 한다.'],
 ['alignLaw',-1,'캐릭터는 과거에 정한 원칙도 현재의 개인적 판단과 충돌하면 쉽게 바꿀 수 있다.'],
 ['alignGood',-1,'캐릭터는 상대를 독립적인 인격체로 존중하기보다 자신의 목적을 위한 수단으로 취급한다.']
);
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
const extension={force:[90,32,4,2],atlas:[96,15,5,3],asylum:[86,43,4,1],enterprise:[83,39,4,2],arc:[39,16,2,3],velvet:[40,56,3,2],nemesis:[81,12,3,3]};
for(const p of profiles){const [a,b,c,d]=extension[p.id];p.target.push(a,b);p.weight.push(c,d)}
profiles.push(
 {id:'civilian',name:'시민',en:'CIVILIAN',color:'#748957',title:'거대한 시대를 살아가는 한 사람',type:'도시 생활권의 일반 시민 · 비기관 중심',
 target:[67,66,27,48,17,43,61,43,45,47,48,27,16,94],weight:[3,2,2,1,4,1,2,1,1,1,1,2,5,6],
 desc:'크로스 시티에서 집과 직장, 관계와 일상을 꾸리는 인물입니다. 특별한 기관의 일원이 아니라도 각성과 괴이화의 시대를 직접 살아가는 시민은 세계관의 중요한 주체입니다. 비각성자뿐 아니라 일상생활을 영위하는 각성자와 뮤턴트의 이야기 역시 운영 규정에 따라 검토할 수 있습니다.',
 work:'학교·상점·공공시설·가정·회사 등 일상 생활을 중심으로 한 직업과 지역 공동체 서사.',
 tension:'도시 전체를 뒤흔드는 뉴스가 오늘의 근무, 가족의 귀가, 월세, 치료비 같은 구체적인 문제로 다가올 때 서사가 시작됩니다.',
 hook:'어느 날 평범한 하루가 깨졌다면, 가장 먼저 되찾고 싶은 일상은 무엇입니까?',
 roles:[['학생 / 교육 종사자','학교, 배움과 성장, 동네 인연',['inquiry','everyday']],['일반 직장인 / 공공서비스 종사자','일터와 시민의 구체적인 생활',['law','everyday']],['자영업자 / 상점 직원','생활 상권과 단골의 관계',['market','network']],['문화·예술 종사자','일상의 감각과 도시 문화',['culture','everyday']]]},
 {id:'unaffiliated',name:'무소속',en:'UNAFFILIATED',color:'#72798f',title:'어느 깃발 아래에도 서지 않는 사람',type:'독립 활동 · 공식 기관 비소속',
 target:[53,40,29,27,49,55,45,43,96,65,39,39,9,30],weight:[2,2,1,3,2,2,1,1,5,2,1,2,6,4],
 desc:'특정 조직에 지속적으로 귀속되지 않고 스스로 활동 범위와 관계를 정하는 인물입니다. 무소속은 악역이나 불법 활동을 뜻하지 않습니다. 합법적인 독립 전문가, 은퇴자, 자발적 봉사자, 개인적인 목적을 가진 여행자 등 여러 방향이 열려 있습니다.',
 work:'개인 프로젝트, 독립적인 전문 활동, 임시 협력, 생활권을 넘나드는 관계와 개인적 목표.',
 tension:'자유는 보호와 자원을 자동으로 제공하지 않습니다. 자신을 도와준 사람에게 책임을 느끼기 시작할 때, 혼자서 모든 일을 결정할 수 있는 삶은 흔들립니다.',
 hook:'조직의 간섭이 싫은 것인지, 소속을 잃어본 경험이 두려운 것인지, 혹은 아직 머물 곳을 만나지 못한 것인지 생각해 보세요.',
 roles:[['독립 연구자 / 기록자','개인적인 탐구와 기록',['inquiry','autonomy']],['프리랜서 기술자 / 예술가','전문 분야와 자유로운 활동',['autonomy','culture']],['독립 자원봉사자 / 보호자','개인이 선택한 관계와 돌봄',['care','autonomy']],['은퇴자 / 유랑자','과거의 소속과 현재의 자유',['autonomy','security']]]}
);
const dossier={
 force:{
 motive:'누군가가 안심하고 살아갈 수 있는 도시, 혹은 그 도시에 자신의 이름이 남는 미래를 원합니다. 두 욕망이 동시에 존재해도 모순은 아닙니다.',
 strength:'공적 책임을 언어와 행동으로 표현하는 데 강점이 있습니다. 현장형 인물이라면 시민을 대하는 태도, 언론형이라면 무엇을 어떻게 공개할 것인지가 개성이 됩니다.',
 blind:'감사받는 역할에 익숙해질수록 아무도 보지 않는 곳에서의 선택이 어려워질 수 있습니다. 여론을 신경 쓰는 행동이 시민을 위하는 행동과 언제나 같은 것은 아닙니다.',
 relation:'사이드킥과의 업무상 신뢰, 취재진과의 불편한 공생, 구조받은 시민과의 거리감, 같은 조직의 경쟁자. 공개적 관계와 사적 관계를 분리해 보세요.',
 day:'정기 브리핑, 시민 행사, 근무 교대, 활동 이후의 기록 정리. 임무가 없는 날에도 사람들이 알아보는 얼굴이라는 사실은 사라지지 않습니다.',
 scene:'포스 본부에서 자신의 활동을 보도한 영상을 보던 중, 실제로 현장에 있었던 시민이 전혀 다른 기억을 전합니다. 공식 정정과 개인적 사과 중 무엇이 먼저일까요?',
 arc:'모두에게 인정받는 영웅을 꿈꾸다가 인정받지 못하는 선택에도 책임지는 인물로 변화하거나, 반대로 명성에 대한 집착으로 사적인 관계를 잃는 서사가 가능합니다.',
 questions:['어떤 시민의 기대를 가장 부담스러워하는가?','명예와 실제 결과가 충돌하면 무엇을 지키는가?','조직 밖에서는 누구 앞에서만 약해질 수 있는가?']},
 atlas:{
 motive:'불확실한 상황에서도 공동체를 지키는 체계와 책임의 무게를 중요하게 여깁니다. 스스로 감당할 역할이 명확할 때 안정감을 얻는 인물도 잘 맞습니다.',
 strength:'인내, 책임 분담, 오랜 기간 쌓는 동료의 신뢰가 서사의 자원입니다. 능력이 특별하지 않아도 복무 태도와 인간적인 책임감으로 존재감을 만들 수 있습니다.',
 blind:'자신이나 동료를 단순히 역할로만 바라보기 쉽습니다. 일을 잘 수행하는 것과 자신의 생활을 돌보는 것 사이에 간극이 생길 수 있습니다.',
 relation:'지휘부와의 의견 차이, 같은 복무자와의 동료애, 의료진 또는 복지 부서에 대한 의존과 반발, 민간인 친구 앞에서만 드러나는 일상성을 활용해 보세요.',
 day:'훈련과 점검, 복무 일정, 재활, 식사, 휴식 시간. 특수전력도 생활하는 사람이므로 임무 사이의 사소한 습관이 중요합니다.',
 scene:'복지 상담에서 동료가 복무 외의 삶을 꿈꾼다는 사실을 처음 알게 됩니다. 자신의 경험으로 설득할지, 말없이 들어줄지에 따라 관계가 달라집니다.',
 arc:'명령과 개인의 판단을 동일하게 여기던 인물이 책임을 회피하지 않으면서도 스스로 생각하는 법을 배우거나, 그 간극에 오래 고민하는 이야기가 가능합니다.',
 questions:['명령이 없어도 지킬 원칙은 무엇인가?','복무를 계속하는 개인적인 이유는 무엇인가?','소속 밖의 자신은 어떤 사람인가?']},
 asylum:{
 motive:'이해할 수 없는 현상을 설명하거나 변화된 몸으로 살아가는 사람에게 현실적인 도움을 주고 싶어 합니다. 호기심과 보호 본능은 서로 다른 출발점일 수 있습니다.',
 strength:'관찰, 장기간의 기록, 전문성, 섬세한 관계 변화가 잘 어울립니다. 연구와 의료, 교육은 목적과 업무가 다르므로 어느 쪽에서 의미를 찾는지 구체화해 보세요.',
 blind:'해답을 얻는 욕망이 타인의 의사보다 앞설 수 있고, 보호하겠다는 명목으로 상대를 지나치게 대신 판단할 수도 있습니다. 지식과 애정이 반드시 올바른 행동을 보장하지는 않습니다.',
 relation:'연구자와 환자, 의료진과 연구팀, 교사와 학생, 모델과 대중. 같은 기관에 있더라도 서로를 바라보는 역할과 이해관계가 다릅니다.',
 day:'기록 검토, 회의, 진료 일정, 상담, 교육 자료 준비, 휴게실의 짧은 대화. 일상적인 접촉의 누적이 중요한 서사에 적합합니다.',
 scene:'오래 관찰해 온 환자가 기록되지 않는 평범한 하루를 원합니다. 연구자에게 그 요청은 데이터의 빈칸인지, 환자의 권리인지 생각하게 됩니다.',
 arc:'모든 문제를 이해할 수 있다고 믿던 인물이 이해하지 못하는 타인도 존중하는 법을 배우거나, 반대로 지식에 대한 집착으로 관계를 잃는 이야기가 가능합니다.',
 questions:['무엇을 알아내기 위해 연구하는가?','치료와 연구가 충돌할 때 어느 쪽을 선택하는가?','환자나 동료가 자신의 기대를 거부하면 어떻게 반응하는가?']},
 enterprise:{
 motive:'상상을 실제 기술과 서비스, 지속 가능한 사업으로 바꾸는 데 매력을 느낍니다. 자본은 그 자체가 목적일 수도 있고 더 큰 꿈을 실현할 수단일 수도 있습니다.',
 strength:'자원 관리와 창의적인 문제 해결, 장기 계획, 서로 다른 분야의 조율. 전면에 서지 않더라도 다른 인물의 생활에 깊이 연결되는 설정을 만들 수 있습니다.',
 blind:'성과를 수치로 평가하는 데 익숙해지면 숫자로 표현하기 어려운 신뢰나 책임을 놓칠 수 있습니다. 기술적 가능성과 사회적 정당성은 같은 문제가 아닙니다.',
 relation:'개발자와 경영진, 후원자와 전속 히어로, 기술의 이용자와 개발팀, 다른 기관과의 계약 관계. 이해관계가 있는 관계에서 진심이 어떻게 드러나는지 생각해 보세요.',
 day:'개발 회의, 시연, 제품 검토, 계약 협의, 퇴근길의 도시 인프라. 자신이 만든 기술을 시민이 사용하는 순간도 좋은 장면입니다.',
 scene:'오랫동안 만든 제품에 대한 시민의 사용 후기를 읽습니다. 기술적으로 성공했다는 평가와 자신이 기대하지 않았던 사용 경험 사이에서 다음 개발 목표를 고민합니다.',
 arc:'처음에는 성공이 모든 것을 증명한다고 믿던 인물이 자신이 만들고 싶은 미래의 모습과 현실의 사업 목표를 다시 정립하는 서사가 가능합니다.',
 questions:['성공을 돈, 영향력, 기술, 인정 중 무엇으로 측정하는가?','계약과 개인적 약속 중 더 무거운 것은 무엇인가?','개발한 기술에 대한 책임은 어디까지인가?']},
 arc:{
 motive:'자신의 목적을 다른 사람의 권위에 맡기지 않으면서도 필요한 관계를 맺고 독립적인 이야기를 이어가고 싶어 합니다. 아크 구성원의 목적과 신념은 동일하지 않습니다.',
 strength:'복합적 동기, 협상과 불화, 개인적 의리와 독립성이 얽힌 인물을 구성하기 좋습니다. 단순히 제도를 싫어한다는 설정보다 왜 연합과 관계를 맺는지가 중요합니다.',
 blind:'상대를 오로지 이해관계로 판단하면 진심이나 책임을 읽지 못할 수 있습니다. 독립성과 고립은 다르며 조직과 협력하는 순간 다른 구성원의 선택에도 영향을 받습니다.',
 relation:'같은 연합 안의 라이벌, 과거의 동료, 자신과 다른 명분을 가진 구성원, 이전부터 아는 시민 등 서로 다른 목적이 있는 관계를 활용해 보세요.',
 day:'연합 내부의 의견 차이, 오랜 관계의 변화, 개인 생활과 빌런이라는 이름 사이의 거리. 모든 순간이 범죄나 대립일 필요는 없습니다.',
 scene:'오랜 동료가 자신과 전혀 다른 이유로 연합에 남아 있음을 알게 됩니다. 같은 소속이라는 사실만으로 서로를 이해할 수 있는지 의문이 생깁니다.',
 arc:'필요 때문에 시작한 협력이 진정한 의리로 변화하거나, 공동의 목적이 사라지면서 개인의 정체성을 다시 확인하는 이야기가 가능합니다.',
 questions:['공식 제도 밖의 삶을 택한 개인적인 이유는 무엇인가?','연합과 자신의 목적이 충돌하면 무엇을 선택하는가?','어떤 관계를 거래로 환원할 수 없는가?']},
 velvet:{
 motive:'사람과 공간이 만들어내는 분위기, 문화적 경험, 개인의 취향과 생계가 함께 중요합니다. 벨벳이라는 장소가 주는 감각은 조직의 대의와 다릅니다.',
 strength:'생활과 직업을 풍부하게 그리면서 다채로운 인간관계를 형성하기 좋습니다. 무대뿐 아니라 운영, 정리, 예술 활동과 접객의 노동을 구체화할 수 있습니다.',
 blind:'친밀함과 직업적 호의를 혼동할 수 있습니다. 화려한 이미지에 가려진 생계와 피로, 고객에게 보여주는 얼굴과 개인으로서의 모습을 구분해 보세요.',
 relation:'동료, 단골, 공연자, 업주, 고객, 새벽에만 만나는 지인. 대화의 친밀함과 실제 관계의 거리가 다르게 움직일 수 있습니다.',
 day:'영업 준비, 리허설, 손님이 떠난 뒤의 정리, 새벽 식사, 낮 시간의 휴식. 환락가도 누군가에게는 일터이자 동네입니다.',
 scene:'문을 닫은 뒤 평소의 화려한 모습과 달리 조용하게 쉬는 동료를 만납니다. 상대를 직업적인 이미지가 아닌 한 사람으로 처음 인식하게 됩니다.',
 arc:'주목받는 삶을 꿈꾸던 인물이 스스로 원하는 관계를 찾거나, 접객과 공연 속에서 자신의 취향과 생계 사이의 균형을 만들어가는 이야기입니다.',
 questions:['무대 위와 사적인 공간에서 어떤 얼굴을 보이는가?','돈과 취향이 충돌하면 무엇을 고르는가?','벨벳을 떠나도 남을 관계는 무엇인가?']},
 nemesis:{
 motive:'공개된 설정을 바탕으로 기존 세계의 질서와 자신이 믿는 가치 사이의 근본적인 대립을 탐구하는 인물상입니다. 강한 신념 그 자체가 특정 정렬이나 행동을 뜻하지 않습니다.',
 strength:'자기 인식과 명분의 모순, 관계로 인해 흔들리는 신념, 과거와 현재의 변화에 초점을 두면 밀도 높은 인물을 만들 수 있습니다.',
 blind:'한 가지 신념으로 타인의 복잡한 삶을 설명하려 할 때 자신이 외면한 모순이 드러납니다. 자신의 정체성과 타인의 해석이 서로 다를 수 있습니다.',
 relation:'신념을 공유하는 사람과도 동기가 다를 수 있고, 오래된 지인과의 관계가 새 정체성과 충돌할 수 있습니다. 서로 다른 세계를 바라보는 대화가 중요합니다.',
 day:'공개 성명을 둘러싼 해석, 개인의 과거, 소속에 대한 질문, 일상에서 마주하는 시민과의 가치관 차이. 세부 내부 체계는 공식 문서 확정 전 단정하지 않습니다.',
 scene:'예전에 자신을 잘 알았던 인물이 지금의 신념을 이해하지 못한다고 말합니다. 캐릭터가 그 관계를 어떻게 받아들이는지에 집중해 보세요.',
 arc:'의심과 확신이 반복되거나 자신이 내세운 신념과 실제로 아끼는 사람 사이에서 모순을 발견하는 서사가 어울립니다.',
 questions:['현재의 신념을 품기 전에는 어떤 사람이었는가?','신념과 개인적 애착이 어긋난다면 무엇을 잃을 수 있는가?','자신을 바라보는 타인의 정의에 동의하는가?']},
 civilian:{
 motive:'안정된 생활과 관계가 특별한 대의만큼 소중하다는 생각을 가진 인물입니다. 시민이라고 해서 사건에 무관심하거나 능력이 없다는 의미는 아닙니다.',
 strength:'세계관의 변화를 가장 구체적으로 보여줄 수 있습니다. 같은 도시의 뉴스도 학생과 자영업자, 환자와 공공서비스 종사자에게 전혀 다르게 다가옵니다.',
 blind:'평범한 일상을 지키고 싶다는 욕망과 주변의 어려움에 개입하려는 마음 사이에서 선택을 해야 할 수 있습니다. 시민이라는 분류를 수동성으로만 표현할 필요는 없습니다.',
 relation:'가족, 동료, 이웃, 단골손님, 학교 친구, 통근 중 마주치는 사람. 생활 반경이 겹치는 작은 접점이 관계의 출발점이 됩니다.',
 day:'출근, 장보기, 통학, 식사, 치료 예약, 휴일 산책. 도시의 거대한 변화가 개인의 하루에 남긴 구체적인 흔적을 묘사할 수 있습니다.',
 scene:'평소 방문하던 상점이 문을 닫은 날, 그곳에서만 만나던 사람의 안부가 궁금해집니다. 거대 사건이 아닌 작은 생활의 변화부터 이야기를 시작해 보세요.',
 arc:'안정적인 생활을 지켜 나가면서 공동체와 맺는 관계가 깊어지고, 스스로 중요하다고 여기는 평범함의 정의가 달라질 수 있습니다.',
 questions:['일상이 무너졌을 때 가장 그리워할 것은 무엇인가?','거대 기관에 대해 어떤 경험을 가지고 있는가?','그저 시민으로 남기를 선택한 이유가 있는가?']},
 unaffiliated:{
 motive:'누구와 협력할지, 어디에 머물지, 어떤 목표를 선택할지 자신의 재량을 유지하고 싶어 합니다. 독립적인 삶의 방식은 선악과 별개의 선택입니다.',
 strength:'여러 생활권과 인물에 자연스럽게 닿을 수 있는 자유로움, 자신의 전문성, 소속 없이도 유지하는 개인적 신념이 강점입니다.',
 blind:'자율성을 지나치게 중시하면 도움을 요청하기 어렵고, 약속을 맺는 일이 자유를 잃는 것처럼 느껴질 수 있습니다. 독립이 반드시 외로움일 필요는 없습니다.',
 relation:'임시 동료, 다른 기관에 속한 친구, 오랜 고객, 한동안 함께 지내는 사람. 직위보다 개인적 선택을 바탕으로 관계가 형성됩니다.',
 day:'개인 업무, 이동, 프로젝트, 자신이 정한 일정, 다음에 머물 장소를 고르는 일. 아무런 사건 없이 혼자 보내는 시간도 정체성의 일부입니다.',
 scene:'어느 기관에서 장기적으로 협력하자는 제안을 받습니다. 거절하면 잃을 것과 받아들이면 바뀔 생활을 생각하며 답변을 미룹니다.',
 arc:'어디에도 속하지 않겠다는 태도가 자발적인 유대를 받아들이는 방향으로 변하거나 자기만의 독립적인 삶을 더 분명하게 정립할 수 있습니다.',
 questions:['독립을 선택한 이유는 무엇인가?','누구에게는 자신의 재량을 양보할 수 있는가?','조직에 들어가지 않고도 지킬 수 있는 약속은 무엇인가?']}
};
const alignments={
 LG:['질서 선','LAWFUL GOOD','책임 있는 보호자','정당한 규칙과 타인의 권리를 함께 중시합니다. 개인의 감정에 따라 의무를 바꾸기보다 모두가 납득할 수 있는 기준으로 사람을 보호하고자 합니다.','규칙을 지키는 것과 부당한 상황에 맞서는 일이 충돌할 때 고민이 깊어집니다. 원칙을 유지한다는 이유로 타인의 고통을 외면하지 않는지 살펴보세요.','약속과 책임을 중시합니다. 친밀한 사람의 잘못도 모른 체하기 어려운 만큼 관계에서 엄격하게 보일 수 있습니다.'],
 NG:['중립 선','NEUTRAL GOOD','타인을 향한 선택','제도나 자유 그 자체보다 사람이 부당한 피해를 입지 않는지를 우선합니다. 상황에 따라 방법을 바꿀 수 있지만 상대의 권리와 존엄을 포기하지 않으려 합니다.','누구를 먼저 도울지, 자신의 한계를 어디까지 인정할지가 어려운 선택입니다. 모든 문제를 혼자 책임지려 할 때 소진될 수 있습니다.','타인의 사정을 이해하려 하며 서로 다른 배경의 인물과 연결되기 쉽습니다. 도움을 준다는 이유로 상대의 선택을 대신하지 않도록 주의할 수 있습니다.'],
 CG:['혼돈 선','CHAOTIC GOOD','자유로운 선의','제도적 승인보다 개인의 판단과 타인의 자유를 중시합니다. 규칙이 누군가의 권리를 제한할 때 그것을 당연하게 받아들이지 않습니다.','즉각적인 선택이 다른 사람에게 부담을 줄 수 있습니다. 좋은 의도와 실제 결과의 차이를 받아들이는 과정이 중요한 서사가 됩니다.','통제받지 않으려 하지만 스스로 선택한 관계에는 성실할 수 있습니다. 애정과 자유 사이의 균형을 스스로 정하려 합니다.'],
 LN:['질서 중립','LAWFUL NEUTRAL','원칙을 지키는 사람','안정적인 기준과 책임, 약속의 지속성을 우선합니다. 도덕적 호오보다 역할과 일관성을 중시하며 상황에 따라 타인의 이익과 자신의 이익을 조정합니다.','기존 절차가 충분한 답을 주지 못하는 순간 원칙을 유지할지 수정할지 고민하게 됩니다.','맡은 역할을 꾸준히 수행하는 관계에 강점이 있습니다. 상대의 개인적 사정을 어디까지 규칙에 반영할지가 갈등이 됩니다.'],
 TN:['완전 중립','TRUE NEUTRAL','균형과 맥락을 보는 사람','정해진 원칙이나 자유 중 어느 하나를 절대적인 가치로 삼지 않습니다. 타인에 대한 배려와 자신의 필요도 상황에 따라 조정하는 편입니다.','균형을 유지하는 일과 불편한 결정을 미루는 일을 구별할 필요가 있습니다. 어느 한쪽을 선택해야 할 때 진짜 우선순위가 드러납니다.','과도한 의무나 무조건적인 거리 두기를 모두 경계합니다. 관계가 깊어지면서 평소의 균형이 흔들리는 장면이 어울립니다.'],
 CN:['혼돈 중립','CHAOTIC NEUTRAL','자기 방식의 여행자','개인의 재량과 변화 가능성을 중시합니다. 타인에게 선의를 베풀 수도 있지만 항상 같은 방식으로 행동하거나 일정한 역할에 머물기를 원하지는 않습니다.','자유를 지키는 태도가 타인에게 예측하기 어려운 관계를 만들 수 있습니다. 선택의 자유와 자신이 선택한 약속의 의미를 고민하게 됩니다.','관계를 의무보다 자발적인 선택으로 받아들입니다. 떠날 자유가 있는 인물이 스스로 머물기로 하는 장면이 의미를 가집니다.'],
 LE:['질서 악','LAWFUL EVIL','차가운 원칙주의자','일관된 규칙과 체계를 중시하지만 타인의 권리나 복지보다 자신의 목적을 우선하는 허구적 인물상입니다. 질서에 대한 충성이나 자기만의 규율이 선의를 뜻하지는 않습니다.','자신의 원칙을 유지하기 위해 타인에게 부당한 결과가 생기는 문제를 어떻게 인식하는지, 혹은 끝내 외면하는지가 핵심 갈등입니다.','약속을 중시해도 그 약속이 상대를 배려한다는 뜻은 아닙니다. 상대가 자신의 예상과 다른 선택을 할 때 관계가 흔들립니다.'],
 NE:['중립 악','NEUTRAL EVIL','목적을 우선하는 사람','규칙을 따를지 거부할지는 상황에 따라 다르지만 타인의 권리보다 자신의 목적을 앞세우는 허구적 인물상입니다. 자신의 이익과 정서적 애착이 함께 존재할 수 있습니다.','진심으로 소중한 상대가 자신이 추구하는 목표와 충돌하는 순간 자기 인식이 흔들릴 수 있습니다. 타인의 관점에서 드러나는 관계의 결과를 고려하면 서사가 깊어집니다.','친밀함과 자기중심적인 판단이 함께 존재할 수 있습니다. 상대의 자율성을 인정하는지 여부가 관계의 변화를 만듭니다.'],
 CE:['혼돈 악','CHAOTIC EVIL','스스로를 중심에 둔 사람','기존 규범과 지속적인 제한을 거부하며 타인의 권리보다 자신의 욕망과 판단을 우선하는 허구적 인물상입니다. 충동성과 숙고의 여부는 별개의 성향입니다.','자신의 선택이 남긴 결과를 외면할지 인정할지에 따라 이야기의 방향이 달라집니다. 자유와 책임의 관계가 중심적인 주제입니다.','타인의 간섭을 거부하면서도 상대가 원하는 거리와 자유를 존중하지 못할 수 있습니다. 그 불균형이 관계의 중요한 갈등이 됩니다.']
};
// A bespoke writing prompt for each faction x alignment combination.
const combinations={
 force:['공적인 규율 속에서도 약자의 권리를 우선하는 영웅','기관의 명성보다 구조받은 한 사람을 기억하는 히어로','공인의 역할과 독자적인 정의관 사이를 오가는 히어로','성과와 절차를 책임지는 공적 전문가','여론과 실제 사건을 구별하며 균형을 찾는 공인','공적 직책과 자유로운 사생활을 분리하려는 인물','정당한 직함과 실제 이기심의 간극이 큰 공인','대중의 기대와 자신의 이익 사이에 놓인 인물','히어로라는 이미지와 사적인 욕망이 충돌하는 인물'],
 atlas:['임무의 목적이 인간의 보호라는 믿음을 지닌 복무자','복무보다 동료 개개인의 삶에도 관심을 기울이는 인물','조직의 규율 속에서도 자기 양심을 포기하지 않는 복무자','임무와 역할의 일관성에 의미를 두는 전문가','명령과 사적 판단을 상황에 따라 조율하는 인물','제복과 독립적 자아 사이의 간극을 경험하는 복무자','규율을 중시하지만 목적과 인간성의 균형을 잃은 인물','복무를 개인적 목적과 연결해 생각하는 인물','엄격한 조직 환경과 제멋대로의 욕망이 충돌하는 인물'],
 asylum:['치료와 연구 윤리를 원칙으로 삼는 전문가','규정 못지않게 환자의 개별 사정을 중요하게 여기는 인물','제도 속에서도 환자의 자유를 우선하려는 전문가','기록과 절차의 정확성을 중시하는 연구·의료인','지식과 치료의 균형을 끊임없이 다시 판단하는 인물','기관의 방식과 개인적인 탐구욕이 엇갈리는 연구자','과학적 절차와 타인의 권리 사이의 간극을 보여주는 인물','개인적 성과에 대한 욕망이 환자 관계와 충돌하는 인물','자기 호기심과 타인의 자율성을 분리하지 못하는 인물'],
 enterprise:['기술의 사회적 책임과 일관된 기준을 중시하는 인물','기업 안에서도 기술을 사용하는 사람을 먼저 생각하는 인물','기업의 형식보다 새로운 가능성과 개인의 권리를 추구하는 인물','계약과 전문적 절차에 충실한 사업·기술인','성과와 가치의 균형을 상황에 맞게 찾는 인물','기업에 몸담으면서도 자유로운 개발 방식을 원하는 인물','정연한 기업 체계와 이기적 동기의 간극을 지닌 인물','사업적 성공과 사적인 욕망 사이에서 움직이는 인물','기업이라는 안정된 틀과 개인의 충동적 욕망이 맞부딪치는 인물'],
 arc:['연합 밖의 법과 별개로 자신의 일관된 윤리 원칙을 지키는 인물','연합의 이해관계 속에서도 타인의 권리를 존중하려는 인물','공식 제도를 거부하면서도 타인의 자유를 중시하는 인물','독립 연합 안에서 자신만의 약속과 규율을 유지하는 인물','서로 다른 빌런의 명분을 맥락에 따라 받아들이는 인물','개인적 재량을 중시하며 필요할 때 협력하는 인물','개인적인 규칙과 타인에 대한 이기적 태도가 공존하는 인물','연합에 대한 필요와 개인적 이익이 중심인 인물','연합의 공동 이해와 자신의 무제한적 욕망이 충돌하는 인물'],
 velvet:['관계와 생계를 책임지면서 개인적인 원칙을 지키는 인물','화려한 상권에서 일하면서 동료의 삶에도 마음을 쓰는 인물','사람이 자유롭게 표현하고 살아갈 수 있는 공간을 중시하는 인물','자신의 직업적 약속과 운영 기준을 일관되게 유지하는 인물','취향과 생계, 사적인 관계의 경계를 조절하는 인물','자유로운 문화와 개인적 경험을 추구하는 인물','정해진 거래와 사적인 이기심이 공존하는 인물','친밀함과 자신의 이익 사이에서 관계를 다시 정의하는 인물','자기 욕망과 타인의 자유 사이의 불균형이 드러나는 인물'],
 nemesis:['기존 세계에 대한 불신과 자신만의 윤리 원칙이 공존하는 예외적 해석','신념과 타인에 대한 배려의 충돌을 탐구하는 예외적 해석','급진적인 신념과 타인의 자유 사이의 모순을 탐구하는 예외적 해석','일관된 신념을 지니되 도덕적 평가에 쉽게 동의하지 않는 인물','절대적 신념과 현실적 균형 사이에서 흔들리는 인물','공통 신념과 자신의 독립적 판단을 동시에 고민하는 인물','강한 규범을 지니면서도 타인의 권리를 외면하는 인물','이념적 정체성과 사적인 욕망이 복잡하게 겹치는 인물','신념을 내세우지만 자기 욕망과 타인의 자유가 충돌하는 인물'],
 civilian:['일상적인 약속과 공동체의 권리를 중시하는 시민','직함이나 능력에 상관없이 주변 사람의 삶에 마음을 쓰는 시민','평범한 일상 속에서도 개인의 자유와 권리를 중시하는 시민','역할과 생활 규칙에 충실한 시민','안정된 일상과 개인적 선택 사이에 균형을 찾는 시민','평범한 직업을 지녔지만 생활 방식은 자유로운 시민','일상의 일관된 규칙과 자기중심적 태도가 공존하는 시민','평범한 삶의 외형과 이기적 가치관이 함께 있는 시민','정착한 생활과 타인에 대한 배려 부족 사이의 모순을 지닌 시민'],
 unaffiliated:['어느 기관에도 속하지 않으면서 스스로의 약속과 윤리를 지키는 인물','독립적인 활동을 통해 타인의 삶을 돕는 인물','독립성과 타인의 자유를 모두 중시하는 인물','공식 소속 없이 일관된 개인적 규율을 지키는 인물','독립적 생활 속에서 관계와 개인의 필요를 조율하는 인물','필요할 때만 협력하고 스스로 선택한 삶을 사는 인물','공식 소속은 없지만 자기만의 엄격한 규율과 이기심을 지닌 인물','개인적 목적과 독립을 우선하는 인물','어느 소속도 원하지 않으며 타인의 선택과 자신의 욕망이 충돌하는 인물']
};
const alignmentOrder=['LG','NG','CG','LN','TN','CN','LE','NE','CE'];
function affiliationLink(id){return id==='nemesis'?'timeline-news-nemesis-statement':id==='civilian'||id==='unaffiliated'?'city-overview':id}
function alignmentScore(answers){
 const avg=k=>{const a=items.map((q,i)=>q[0]===k?(q[1]===1?answers[i]-1:5-answers[i])*25:null).filter(v=>v!==null);return a.reduce((n,v)=>n+v,0)/a.length};
 const law=avg('alignLaw'),good=avg('alignGood');
 const l=law>=62.5?'L':law<=37.5?'C':'N',g=good>=62.5?'G':good<=37.5?'E':'N';
 const code=l==='N'&&g==='N'?'TN':l+g;
 return {code,law,good,info:alignments[code]};
}
const axisIndex=Object.fromEntries(axes.map((a,i)=>[a[0],i]));
const labels=['전혀 아니다','아닌 편이다','중립·상황에 따라 다르다','그런 편이다','매우 그렇다'];
const PAGE=1, PAGES=items.length;
function valid(v){return Number.isInteger(v)&&v>=1&&v<=5}
function score(answers){
 if(!Array.isArray(answers)||answers.length!==items.length||Array.from(answers).some(v=>!valid(v)))return null;
 const totals=axes.map(()=>0), counts=axes.map(()=>0);
 items.forEach(([id,sign],i)=>{const k=axisIndex[id];if(k===undefined)return;totals[k]+=(sign===1?answers[i]-1:5-answers[i])*25;counts[k]++});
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
 return {values,ranked,alignment:alignmentScore(answers)};
}
const E=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt!==undefined)n.textContent=txt;return n};
function el(t,c,txt,parent){const n=E(t,c,txt);if(parent)parent.append(n);return n}
function btn(txt,fn,cls='fa-btn'){const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function link(id,txt){const a=E('a','fa-link',txt);a.href='#'+id;return a}
function load(){
 try{
  const current=localStorage.getItem(KEY),old=JSON.parse(current||localStorage.getItem(LEGACY));
  if(old&&Array.isArray(old.answers)&&(old.answers.length===items.length||old.answers.length===48)){
   const answers=Array.from({length:items.length},(_,i)=>valid(old.answers[i])?old.answers[i]:null);
   const missing=answers.findIndex(v=>!valid(v)),migrated=old.answers.length!==items.length;
   const previousPage=Number.isInteger(old.page)?old.page:0;
   const cursor=old.stepVersion===1?previousPage:missing>=0?missing:previousPage*4;
   return {answers,page:Math.max(0,Math.min(PAGES-1,cursor)),screen:missing<0&&old.screen==='result'?'result':migrated?'intro':old.screen==='quiz'?'quiz':'intro',stepVersion:1};
  }
 }catch{}
 return {answers:Array(items.length).fill(null),page:0,screen:'intro',stepVersion:1}
}
function save(state){state.stepVersion=1;try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function clear(){try{localStorage.removeItem(KEY);localStorage.removeItem(LEGACY)}catch{}}
// Pixel illustrations, rendered locally without image requests. Each affiliation has a distinct composition.
function pixelScene(p,alignment){
 const palette={
 force:['#18273d','#486b9a','#8cb7ef','#eaf5ff'],
 atlas:['#142d38','#31596b','#75b6cc','#d6f8ff'],
 asylum:['#272039','#5c487c','#a888d7','#f1e9ff'],
 enterprise:['#112e33','#286e70','#5fd0b7','#d0fff2'],
 arc:['#2a1823','#693243','#b96274','#efb2a9'],
 velvet:['#28132e','#763c82','#ec70bd','#ffe0ee'],
 nemesis:['#38271b','#87552e','#e0a74d','#fff2b9'],
 civilian:['#283a36','#697f64','#b2bf8c','#fff0c5'],
 unaffiliated:['#252b3c','#535f83','#9ba8c5','#e7ecf9']
 }[p.id];
 const [sky,base,light,bright]=palette;
 const a=[],R=(x,y,w,h,c)=>a.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'),P=(d,c)=>a.push('<path d="'+d+'" fill="'+c+'"/>');
 const building=(x,y,w,h,facade,glass=light)=>{R(x,y,w,h,facade);R(x-1,y,w+2,2,glass);for(let j=y+4;j<y+h-3;j+=6)for(let i=x+3;i<x+w-2;i+=5){R(i,j,2,3,(i+j)%4?glass:sky)}R(x+w-3,y+2,3,h-2,sky)};
 const person=(x,y,c)=>{R(x+2,y,4,4,bright);R(x+1,y+4,6,7,c);R(x,y+5,1,5,c);R(x+7,y+5,1,5,c);R(x+1,y+11,2,4,sky);R(x+5,y+11,2,4,sky)};
 R(0,0,160,90,sky);R(0,28,160,42,base);R(0,54,160,36,sky);
 for(let i=0;i<22;i++)R((i*37+7)%156,3+(i*13)%27,1+(i%4===0),1,light);
 for(let i=0;i<11;i++){let x=i*15,y=34+(i*9)%15;building(x,y,11,60-y,base,sky)}
 R(0,70,160,20,'#121822');R(0,72,160,2,light);
 switch(p.id){
 case 'force':
   building(11,42,25,30,base);building(124,43,24,29,base);R(42,37,76,34,light);R(46,41,68,31,base);R(48,32,64,5,bright);R(55,27,50,5,light);
   P('M80 10l8 6 27-7v7l-18 13H88v9H72v-9H63L45 16V9l27 7z',bright);R(76,43,8,29,sky);R(37,68,86,4,bright);person(25,64,light);person(128,63,base);break;
 case 'atlas':
   R(10,40,140,31,base);R(10,38,140,4,light);for(let i=18;i<147;i+=13){R(i,45,9,24,sky);R(i+2,49,5,4,light)}
   R(64,20,32,49,light);R(68,24,24,45,base);P('M68 27h24v17l-12 12-12-12z',bright);P('M72 31h16v12l-8 8-8-8z',sky);R(78,27,4,25,light);R(59,68,42,3,bright);person(36,65,base);person(116,65,base);break;
 case 'asylum':
   R(20,29,120,43,light);R(24,33,112,39,base);R(60,13,40,59,bright);R(65,18,30,54,base);R(76,21,8,24,bright);R(68,29,24,8,bright);
   for(let i=30;i<57;i+=9)for(let j=39;j<62;j+=9)R(i,j,6,6,bright);for(let i=106;i<132;i+=9)for(let j=39;j<62;j+=9)R(i,j,6,6,bright);
   R(67,53,26,19,sky);R(69,54,10,16,light);R(81,54,10,16,light);R(12,60,5,10,base);R(8,54,13,9,light);R(144,59,5,11,base);R(140,53,13,9,light);person(108,64,bright);break;
 case 'enterprise':
   building(13,37,32,35,base);building(116,33,32,39,base);R(53,24,54,48,base);R(62,13,36,59,light);R(69,5,22,67,base);R(78,0,4,13,bright);
   for(let j=18;j<67;j+=6){R(72,j,16,2,bright);R(57,j+10,6,2,light);R(97,j+10,6,2,light)}R(66,67,28,5,bright);R(48,49,64,3,light);R(45,57,70,3,light);person(36,63,bright);break;
 case 'arc':
   building(0,33,31,39,base);building(129,29,31,43,base);R(30,41,100,31,base);P('M25 47h16v-8h11v-8h56v8h11v8h16v25H25z',sky);
   R(48,51,64,20,base);R(51,55,58,2,light);P('M80 25l22 26H58z',bright);P('M80 32l12 15H68z',sky);R(63,62,34,10,sky);R(5,76,150,2,base);person(48,64,light);person(104,64,base);break;
 case 'velvet':
   building(3,27,34,45,base,bright);building(123,22,34,50,base,bright);R(43,37,74,35,base);R(40,33,80,4,light);R(40,68,80,3,light);R(47,42,66,12,sky);
   for(let i=50;i<111;i+=8){R(i,45,5,5,bright);R(i,56,5,12,light)}
   P('M62 12h36v4L84 31v9h9v3H67v-3h9v-9L62 16z',bright);R(16,32,10,21,light);R(132,29,13,29,light);for(let i=0;i<5;i++)R(55+i*12,80,7,2,light);person(24,64,bright);person(127,64,light);break;
 case 'nemesis':
   P('M56 10h48v7h10v10h8v25h-8v10h-10v7H56v-7H46V52h-8V27h8V17h10z',light);
   P('M60 15h40v8h10v28h-10v9H60v-9H50V23h10z',sky);
   R(0,58,160,14,base);P('M76 20h8v10h10v8H84v10h-8V38H66v-8h10z',bright);R(18,58,22,13,sky);R(120,56,23,15,sky);R(0,77,160,1,light);person(76,62,base);break;
 case 'civilian':
   building(4,31,38,40,base,bright);building(46,38,34,34,base,bright);building(85,26,34,46,base,bright);building(124,43,32,29,base,bright);
   R(48,55,30,5,light);for(let i=49;i<77;i+=6)R(i,55,3,5,bright);R(49,62,10,9,sky);R(66,62,10,9,bright);
   R(10,63,13,7,light);R(115,63,5,9,base);R(109,52,17,12,light);R(132,65,21,3,bright);person(30,64,light);person(82,62,base);person(100,66,bright);break;
 default:
   building(4,28,28,44,base,light);building(131,32,25,40,base,light);R(34,48,93,18,base);R(36,46,89,3,bright);R(40,51,83,10,sky);
   for(let i=43;i<122;i+=13)R(i,53,9,6,light);R(0,66,160,3,light);R(16,75,128,2,base);R(76,31,8,14,bright);R(79,22,2,9,light);R(67,38,26,3,bright);person(76,63,bright);break;
 }
 // Staggered foreground paving, small stars, and an independent alignment symbol.
 for(let i=0;i<10;i++)R(i*17,86,8,1,base);
 const badge=alignment.code.endsWith('G')?'#e2f0b8':alignment.code.endsWith('E')?'#e8a19d':'#d2d4e1';
 R(134,3,23,20,'#131820');R(135,4,21,1,badge);R(135,21,21,1,badge);R(135,5,1,16,badge);R(155,5,1,16,badge);
 const col=alignment.code[0]==='L'?0:alignment.code[0]==='C'?2:1,row=alignment.code.endsWith('G')?0:alignment.code.endsWith('E')?2:1;
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)R(138+i*5,7+j*4,3,3,i===col&&j===row?badge:base);
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="640" height="360" shape-rendering="crispEdges">'+a.join('')+'</svg>');
}
const css=`
.fa-archive{max-width:820px;margin:0 auto 28px;padding:0 0 10px;font-family:var(--font,monospace);color:#202126;line-height:1.65;--fa-line:#b9bdb8;--fa-panel:#f6f5ef}
.fa-archive *{box-sizing:border-box}.fa-archive h2,.fa-archive h3,.fa-archive p{margin:0}.fa-archive h2{font-size:22px;line-height:1.4;letter-spacing:-.04em}.fa-archive h3{font-size:15px;line-height:1.5}.fa-archive p{font-size:13px;line-height:1.8}.fa-kicker{font-size:10px;letter-spacing:.1em;color:#646962;text-transform:uppercase}.fa-head{border-top:2px solid #202126;border-bottom:1px solid #202126;padding:12px 0;margin:8px 0 18px;display:grid;gap:5px}.fa-chipline{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.fa-chip{font-size:11px;border:1px solid #9da29d;background:#efefe9;padding:3px 7px}.fa-panel{border:1px solid #8a908b;padding:15px;background:var(--fa-panel);margin:12px 0;display:grid;gap:8px}.fa-intro-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0}.fa-mini{border:1px solid #aeb3ae;padding:9px;background:#eeeeea;display:grid;gap:4px}.fa-mini b{font-size:12px}.fa-mini span{font-size:11px;color:#656960}.fa-btn,.fa-link{font:inherit;font-size:12px;color:#202126;line-height:1.45;text-align:center;border:1px solid #555b57;background:#efefe8;padding:9px 13px;box-shadow:inset 1px 1px #fff,inset -1px -1px #a3aaa3;cursor:pointer;text-decoration:none}.fa-btn:hover,.fa-link:hover{background:#d9ddd7}.fa-btn:focus-visible,.fa-link:focus-visible{outline:2px dashed #252825;outline-offset:2px}.fa-btn:disabled{opacity:.45;cursor:default}.fa-primary{background:#222824;color:#fafaf5;box-shadow:none}.fa-primary:hover{background:#414a41}.fa-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px 0}.fa-actions .fa-spacer{flex:1}.fa-muted{font-size:11px!important;color:#646963}.fa-progress{border:1px solid #737a74;background:#d9dcd7;padding:2px;height:13px;margin:5px 0 12px}.fa-progress span{display:block;height:100%;background:repeating-linear-gradient(90deg,#3b4940 0 7px,#b6bdb5 7px 8px);transition:width .15s}.fa-progress-label{display:flex;justify-content:space-between;font-size:11px;color:#484f49;gap:6px}.fa-question{border:1px solid var(--fa-line);padding:12px;margin:10px 0;background:#f6f5f0;min-width:0}.fa-question legend{font-size:10px;color:#5f665e;padding:0 4px;letter-spacing:.05em}.fa-question p{font-size:14px;line-height:1.65;margin:0 0 12px;font-weight:600}.fa-options{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.fa-option{position:relative;min-width:0;cursor:pointer}.fa-option input{position:absolute;opacity:0;width:1px;height:1px}.fa-option span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:62px;height:100%;padding:5px 2px;border:1px solid #aeb3ad;background:#eceee8;color:#333a34;text-align:center;font-size:10px;line-height:1.45;gap:3px;word-break:keep-all}.fa-option b{font-size:13px}.fa-option input:checked+span{background:#344138;color:#fff;border-color:#26332a;box-shadow:inset 0 -3px #758978}.fa-option input:focus-visible+span{outline:2px dashed #1d251e;outline-offset:2px}.fa-option:hover span{border-color:#404a41}.fa-error{min-height:20px;color:#8a2933;font-size:12px;margin:8px 0}.fa-result{border:1px solid var(--fa-color);border-top:5px solid var(--fa-color);background:#f6f5f0;padding:16px;margin:15px 0;display:grid;gap:9px}.fa-result-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.fa-identity{min-width:0;display:grid;gap:3px}.fa-identity h2{font-size:26px;color:var(--fa-color)}.fa-score{font-size:30px;font-weight:bold;color:var(--fa-color);white-space:nowrap}.fa-score small{font-size:13px}.fa-rank{display:grid;grid-template-columns:22px minmax(85px,1fr) minmax(65px,2fr) 40px;align-items:center;gap:8px;padding:9px 5px;border-bottom:1px solid var(--fa-line);font-size:12px}.fa-rank strong{color:var(--fa-color)}.fa-bar{height:9px;background:#d9dcd6;overflow:hidden}.fa-bar i{display:block;height:100%;background:var(--fa-color,#697e6a)}.fa-heading{border-bottom:1px solid #a3a8a1;padding:12px 0 6px;margin:18px 0 8px!important}.fa-trait{margin:11px 0}.fa-trait-head{display:flex;justify-content:space-between;gap:5px;font-size:12px;margin-bottom:4px}.fa-trait small{display:flex;justify-content:space-between;gap:7px;font-size:10px;color:#656960;margin-top:3px}.fa-trait .fa-bar{height:9px}.fa-trait .fa-bar i{background:#526d58}.fa-detail-card{display:grid;gap:8px;border-left:3px solid var(--fa-color);border-bottom:1px solid var(--fa-line);padding:9px 12px;margin:8px 0;background:#edeee8}.fa-role{border-bottom:1px dotted #aeb3ad;padding:7px 0;display:grid;gap:2px}.fa-role b{font-size:13px}.fa-role span{font-size:11px;color:#59615a}.fa-fold{border:1px solid var(--fa-line);margin:10px 0;padding:9px;background:#f3f3ed}.fa-fold summary{cursor:pointer;font-size:13px;font-weight:bold;color:var(--fa-color,#363c37)}.fa-fold summary+div{margin-top:8px;display:grid;gap:8px}.fa-export{width:100%;min-height:90px;resize:vertical;background:#f9f9f4;border:1px solid #929b92;font:12px/1.6 var(--font,monospace);padding:8px}.fa-archive :focus-visible{outline-offset:3px}
@media(max-width:550px){.fa-archive h2{font-size:19px}.fa-question{padding:9px}.fa-question p{font-size:13px}.fa-option span{font-size:10px;min-height:68px;padding:5px 2px;overflow-wrap:anywhere;word-break:normal}.fa-options{gap:3px}.fa-result{padding:11px}.fa-identity h2{font-size:22px}.fa-score{font-size:25px}.fa-rank{gap:5px;grid-template-columns:18px minmax(74px,1fr) minmax(48px,1.3fr) 35px;font-size:11px}.fa-btn,.fa-link{padding:9px 10px}.fa-intro-grid{gap:5px}.fa-panel{padding:12px}}@media(prefers-reduced-motion:reduce){.fa-progress span{transition:none}}
.fa-art{margin:0 0 14px;position:relative;border:1px solid #23262a;background:#131820;overflow:hidden;box-shadow:3px 3px 0 #b7b9b4}.fa-art img{width:100%;height:auto;display:block;aspect-ratio:16/9;image-rendering:pixelated}.fa-art figcaption{display:flex;justify-content:space-between;gap:8px;background:#1b2026;color:#f0f0e8;padding:7px 9px;font-size:10px;letter-spacing:.06em}.fa-align-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:9px 0}.fa-align-cell{border:1px solid #aeb3ad;background:#f1f0e9;min-height:59px;padding:7px 3px;text-align:center;display:grid;align-content:center;gap:3px;line-height:1.45}.fa-align-cell b{font-size:12px}.fa-align-cell span{font-size:9px;color:#666}.fa-align-cell.current{border:2px solid #252a2d;background:#252a2d;color:#fff}.fa-align-cell.current span{color:#d5d6d2}.fa-dossier{display:grid;gap:14px}.fa-dossier section{border-top:1px solid #b6b8b2;padding-top:10px}.fa-dossier h4{font-size:12px;letter-spacing:.02em;margin:0 0 5px}.fa-dossier p{font-size:13px;line-height:1.85}.fa-dossier ol{padding-left:20px;margin:6px 0;display:grid;gap:8px;font-size:12px;line-height:1.7}.fa-combination{border-left:4px solid var(--fa-color,#555);padding:9px 12px;background:#efefe8;display:grid;gap:6px}.fa-combination h3{font-size:16px}.fa-score-axes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fa-score-axis{padding:10px;border:1px solid #b7b9b4;display:grid;gap:6px;background:#f6f5ef}.fa-score-axis b{font-size:12px}.fa-ends{display:flex;justify-content:space-between;gap:5px;font-size:10px;color:#61665e}.fa-other-grid{display:grid;gap:8px}.fa-other-grid .fa-art{margin:0}.fa-result .fa-art{margin-top:8px}.fa-warning{border:1px dashed #aaa;padding:8px;font-size:11px;color:#60645e}.fa-archive .fa-fold p{line-height:1.8}
@media(max-width:550px){.fa-score-axes{grid-template-columns:1fr}.fa-align-cell b{font-size:11px}.fa-align-cell span{font-size:8px}.fa-art figcaption{font-size:9px}}
.fa-archive .fa-single-question{padding:clamp(12px,3vw,22px);margin:14px 0 16px;min-width:0;background:#faf9f3;box-shadow:3px 3px 0 #c2c3bd}
.fa-archive .fa-single-question legend{font-size:12px;font-weight:bold;letter-spacing:.08em;color:#3f4844}
.fa-archive .fa-single-prompt{font-size:clamp(16px,2.7vw,20px);line-height:1.7;margin:3px 0 18px;word-break:keep-all;overflow-wrap:break-word}
.fa-single-options{display:grid;gap:7px}
.fa-answer{display:grid;grid-template-columns:29px minmax(0,1fr) 19px;gap:10px;align-items:center;width:100%;min-height:49px;padding:8px 12px;border:1px solid #a5aaa3;background:#eeefe8;color:#202126;font:inherit;font-size:14px;text-align:left;box-shadow:inset 1px 1px #fff,inset -1px -1px #c5c8bf;cursor:pointer;touch-action:manipulation}
.fa-answer-num{font-size:11px;color:#666e65;border-right:1px solid #b4b9b0;padding-right:7px}
.fa-answer-arrow{font-size:14px;text-align:right;color:#60695e}
.fa-answer[aria-pressed=true]{background:#344138;color:#fff;border-color:#26332a;box-shadow:inset 0 -3px #758978}
.fa-answer[aria-pressed=true] .fa-answer-num,.fa-answer[aria-pressed=true] .fa-answer-arrow{color:#e0e5dd}
.fa-answer:focus-visible{outline:2px dashed #232925;outline-offset:3px}
@media(hover:hover){.fa-answer:hover{border-color:#3a4840;background:#e2e7dd}.fa-answer[aria-pressed=true]:hover{background:#405246}}
@media(max-width:550px){.fa-archive .fa-single-question{padding:10px}.fa-archive .fa-single-prompt{font-size:16px;margin-bottom:13px}.fa-answer{font-size:13px;min-height:48px;gap:8px;padding:7px 9px}}
`;
function style(){if(!document.getElementById('citynet-affiliation-style')){const n=E('style');n.id='citynet-affiliation-style';n.textContent=css;document.head.append(n)}}
function render(container){
 style();const root=E('section','fa-archive');container.append(root);let state=load();
 function set(screen,page=state.page){state.screen=screen;state.page=page;save(state);draw(true)}
 function reset(){state={answers:Array(items.length).fill(null),page:0,screen:'quiz'};clear();save(state);draw(true)}
 function header(title,sub){const h=E('header','fa-head');h.append(E('span','fa-kicker','CITYNET / CHARACTER ORIENTATION / v3.1'),E('h2','',title),E('p','fa-muted',sub));root.append(h);return h}
 function intro(){
 const h=header('소속 성향 검사','PSYCHIC AGE · 신규 캐릭터 소속 탐색 프로그램');
 const chips=E('div','fa-chipline');['72 문항','14 소속 성향 지표','2 정렬 축','9 소속 × 9 정렬','약 12–18분'].forEach(t=>chips.append(E('span','fa-chip',t)));h.append(chips);
 const p=E('div','fa-panel');p.append(E('h3','','어디에 속하고 싶습니까?'),E('p','','소속과 정렬을 독립적으로 판정합니다. 포스의 질서 악, 아크의 혼돈 선, 시민의 완전 중립처럼 어느 소속에도 아홉 정렬이 가능합니다. 81가지 조합을 바탕으로 캐릭터의 관계, 일상, 직업과 갈등을 살펴봅니다.'),E('p','','캐릭터의 입장에서 응답해 주십시오. 아직 캐릭터가 없다면 자신이 창작하고 싶은 인물의 입장에서 답해도 좋습니다. 정답은 없으며 이상적인 답보다 실제로 선택할 답을 골라 주세요.'));root.append(p);
 const grid=E('div','fa-intro-grid');for(const profile of profiles){const n=E('div','fa-mini');n.style.borderLeft='4px solid '+profile.color;n.append(E('b','',profile.name+' / '+profile.en),E('span','',profile.type));grid.append(n)}root.append(grid);
 root.append(E('p','fa-muted','결과는 세계관 기반 창작 보조 도구이며 심리학적으로 검증된 검사가 아닙니다. 소속 승인·선점·연령·종족·능력 조건을 판정하지 않습니다. 응답은 현재 브라우저에만 저장되며 서버로 전송하지 않습니다.'));
 const actions=E('div','fa-actions');if(state.answers.some(valid))actions.append(btn('이어서 검사하기',()=>set(state.answers.every(valid)?'result':'quiz',state.page),'fa-btn fa-primary'),btn('처음부터 시작',()=>{if(confirm('기존 응답을 지우고 처음부터 시작할까요?'))reset()}));else actions.append(btn('검사 시작 →',reset,'fa-btn fa-primary'));actions.append(link('guide','← 참가 안내'));root.append(actions)
 }
 function quiz(){
  const i=state.page,count=state.answers.filter(valid).length;
  header('캐릭터 성향 분석','가장 가까운 답을 선택하면 다음 문항으로 자동 이동합니다.');
  const progressLabel=E('div','fa-progress-label');progressLabel.append(E('span','',count+' / '+items.length+' 응답 완료'),E('span','',Math.round(count/items.length*100)+'%'));
  const progress=E('div','fa-progress'),fill=E('span');
  progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(items.length));progress.setAttribute('aria-valuenow',String(count));progress.setAttribute('aria-label','검사 진행률');fill.style.width=(count/items.length*100)+'%';progress.append(fill);root.append(progressLabel,progress);
  const f=E('fieldset','fa-question fa-single-question'),legend=E('legend','','QUESTION '+String(i+1).padStart(2,'0')+' / '+items.length);
  const question=E('p','fa-single-prompt',items[i][2]);question.id='fa-question-'+i;
  f.append(legend,question);
  const opts=E('div','fa-single-options');opts.setAttribute('role','group');opts.setAttribute('aria-labelledby',question.id);
  function choose(value){
   if(state.screen!=='quiz'||state.page!==i)return;
   state.answers[i]=value;
   if(i<items.length-1){set('quiz',i+1);return}
   const missing=state.answers.findIndex(v=>!valid(v));
   if(missing>=0){set('quiz',missing);return}
   set('result');
  }
  labels.forEach((label,j)=>{
   const b=btn('',()=>choose(j+1),'fa-answer');
   const selected=state.answers[i]===j+1;
   b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',label+(selected?' · 기존 응답':''));
   b.append(E('span','fa-answer-num',String(j+1).padStart(2,'0')),E('span','fa-answer-label',label),E('span','fa-answer-arrow',selected?'✓':'→'));opts.append(b);
  });
  f.append(opts);root.append(f);
  const actions=E('div','fa-actions');actions.append(btn(i===0?'← 검사 안내':'← 이전 문항',()=>set(i===0?'intro':'quiz',Math.max(0,i-1))),E('span','fa-spacer'));
  if(count===items.length)actions.append(btn('결과로 돌아가기',()=>set('result'),'fa-btn fa-primary'));
  else if(i>0)actions.append(btn('나중에 계속하기',()=>set('intro',i)));
  root.append(actions,E('p','fa-muted','응답은 선택 즉시 저장됩니다. 이전 문항에서 같은 답을 다시 선택하거나 다른 답으로 수정하면 다음 문항으로 이동합니다.'));
 }
 function bar(percent,color){const b=E('div','fa-bar'),i=E('i');if(color)b.style.setProperty('--fa-color',color);i.style.width=Math.max(0,Math.min(100,percent))+'%';b.append(i);return b}
 function matchingText(c,values){const a=axes[c.i],v=values[c.i];return a[1]+' '+Math.round(v)+' / 100 · '+(v>=62.5?a[3]:v<=37.5?a[2]:'상황에 따른 균형')}
 function result(){
 const calc=score(state.answers);if(!calc){state.screen='quiz';state.page=Math.floor(Math.max(0,state.answers.findIndex(v=>!valid(v)))/PAGE);save(state);quiz();return}
 const {values,ranked,alignment}=calc,top=ranked[0],second=ranked[1],p=top.p,gap=top.percent-second.percent,a=alignment.info,dossierTop=dossier[p.id];
 const combo=combinations[p.id][alignmentOrder.indexOf(alignment.code)];
 function art(profile){const f=E('figure','fa-art'),img=E('img');img.src=pixelScene(profile,alignment);img.alt=profile.name+' 생활권을 상징하는 픽셀 일러스트';img.loading='lazy';img.width=640;img.height=360;const caption=E('figcaption');caption.append(E('span','',profile.en+' / CITYNET 2086'),E('span','',alignment.code+' · CHARACTER FILE'));f.append(img,caption);return f}
 function section(parent,title,copy){const n=E('section');n.append(E('h4','',title),E('p','',copy));parent.append(n)}
 function axisBox(title,left,right,v){const t=E('div','fa-score-axis'),ends=E('div','fa-ends');ends.append(E('span','',left),E('span','',right));t.append(E('b','',title+' · '+Math.round(v)+' / 100'),bar(v,p.color),ends);return t}
 function report(profile,rankedResult,full){const d=dossier[profile.id],box=E('div','fa-dossier');section(box,'핵심 동기',d.motive);section(box,'강점과 잠재력',d.strength);section(box,'맹점과 내적 모순',d.blind);section(box,'관계의 형성 방식',d.relation);section(box,'생활상과 주요 활동',d.day);section(box,'세계관 내 갈등',profile.tension);section(box,'시작극 제안',d.scene);section(box,'장기적인 성장과 변화',d.arc);section(box,'정렬과 결합한 해석',combinations[profile.id][alignmentOrder.indexOf(alignment.code)]+'. '+a[3]);if(full){const q=E('section'),list=E('ol');q.append(E('h4','','프로필을 구체화하는 질문'));d.questions.forEach(t=>list.append(E('li','',t)));list.append(E('li','',profile.hook));q.append(list);box.append(q);if(rankedResult.tensions.some(c=>c.delta>=20)){const n=E('section');n.append(E('h4','','소속 기준과 다른 부분'));rankedResult.tensions.filter(c=>c.delta>=20).forEach(c=>n.append(E('p','',axes[c.i][1]+' · 응답 '+Math.round(values[c.i])+' / 소속 기준 '+profile.target[c.i]+'. 이 차이가 조직 생활 또는 독립적인 활동 방식에서 어떤 갈등을 만드는지 생각해 보세요.')));box.append(n)}}return box}
 header('소속 · 정렬 성향 분석 결과','AFFILIATION REPORT / 2086 · 캐릭터 창작 참고용');
 const hero=E('div','fa-result');hero.style.setProperty('--fa-color',p.color);
 const main=E('div','fa-result-top'),identity=E('div','fa-identity'),num=E('div','fa-score',String(top.percent));num.append(E('small','',' / 100'));
 identity.append(E('span','fa-kicker',gap===0?'공동 최고 점수 / '+p.en:'가장 가까운 소속 / '+p.en),E('h2','',p.name),E('h3','',p.title));main.append(identity,num);hero.append(main,bar(top.percent,p.color),art(p),E('p','',p.desc));
 const combination=E('div','fa-combination');combination.style.setProperty('--fa-color',p.color);combination.append(E('span','fa-kicker','COMBINATION / '+p.en+' × '+a[1]),E('h3','',p.name+' · '+a[0]),E('p','',combo+'.'));
 hero.append(combination,E('p','fa-muted',gap<=4?'2위 '+second.p.name+'와 '+gap+'점 차이입니다. 복수의 소속이 어울릴 수 있으며 순위의 미세한 차이로 설정을 제한할 필요는 없습니다.':'2위는 '+second.p.name+'('+second.percent+'점)입니다. 소속 선택은 자유입니다.'));root.append(hero);
 root.append(E('h3','fa-heading','01 / 정렬 성향 · MORAL ALIGNMENT'));
 const alignPanel=E('div','fa-panel');alignPanel.append(E('span','fa-kicker',a[1]),E('h2','',a[0]),E('h3','',a[2]),E('p','',a[3]));
 const matrix=E('div','fa-align-grid');alignmentOrder.forEach(code=>{const cell=E('div','fa-align-cell'+(code===alignment.code?' current':''));cell.append(E('b','',alignments[code][0]),E('span','',code===alignment.code?'YOUR ALIGNMENT':code));matrix.append(cell)});alignPanel.append(matrix);
 const scoreAxes=E('div','fa-score-axes');scoreAxes.append(axisBox('일관된 규율','혼돈','질서',alignment.law),axisBox('타인의 권리 존중','악','선',alignment.good));alignPanel.append(scoreAxes,E('h3','','가치관에서 발생하는 갈등'),E('p','',a[4]),E('h3','','관계와 애착'),E('p','',a[5]),E('p','fa-muted','정렬은 기관의 법적 지위나 개인의 직업으로 판단하지 않습니다. 질서는 연방정부에 대한 충성이 아니라 규범의 일관성을 뜻하며, 선악은 허구 인물의 타인에 대한 태도를 기준으로 합니다.'));
 if(p.id==='nemesis')alignPanel.append(E('p','fa-warning','네메시스는 공개적으로 악을 표방하는 세력입니다. 다른 정렬 결과는 예외적인 캐릭터 해석의 가능성일 뿐, 실제 승인 여부나 공식 이념과의 양립을 보장하지 않습니다.'));
 root.append(alignPanel);
 root.append(E('h3','fa-heading','02 / 아홉 소속·생활 유형 적합도'));
 ranked.forEach((r,i)=>{const row=E('div','fa-rank');row.style.setProperty('--fa-color',r.p.color);row.append(E('span','',String(i+1).padStart(2,'0')),E('strong','',r.p.name),bar(r.percent,r.p.color),E('span','',r.percent+'점'));root.append(row)});
 root.append(E('p','fa-muted','적합도는 14개 소속 성향과 설정을 기반으로 정한 기준 사이의 유사도입니다. 합계가 100이 될 필요는 없으며 정렬 점수는 소속 채점에 사용하지 않습니다. 시민과 무소속은 서로 중첩될 수 있는 창작 방향이며, 정식 기관과 같은 의미의 조직명이 아닙니다.'));
 root.append(E('h3','fa-heading','03 / 종합 인물 분석 · CHARACTER DOSSIER'));
 const details=E('div','fa-detail-card');details.style.setProperty('--fa-color',p.color);details.append(E('h3','','주요 일치 지표'));top.matches.forEach(c=>details.append(E('p','',matchingText(c,values)+(c.delta>=25?' · 상대적으로 가까운 항목':' · 기준과 가까움'))));details.append(report(p,top,true));root.append(details);
 root.append(E('h3','fa-heading','04 / 추천 직위 및 역할'));
 if(top.roles.length){top.roles.slice(0,4).forEach(r=>{const n=E('div','fa-role');n.append(E('b','',r.name),E('span','',r.desc));root.append(n)});root.append(E('p','fa-muted','시민·무소속의 직업은 창작 예시이며 별도의 공식 선점 직위가 아닙니다. 기존 기관의 직위는 현행 운영진 안내와 선점·연령·종족·능력 조건이 우선합니다.'))}
 else root.append(E('p','fa-muted','네메시스의 세부 직위 문서는 확정된 공개 정보가 부족하여 이 검사에서 직위를 단정하지 않습니다.'));
 const links=E('div','fa-actions');links.append(link(affiliationLink(p.id),p.id==='civilian'||p.id==='unaffiliated'?'크로스 시티 도시 개요 →':p.name+' 관련 문서 →'));root.append(links);
 root.append(E('h3','fa-heading','05 / 14가지 소속 성향 프로필'));
 axes.forEach((axis,i)=>{const t=E('div','fa-trait'),head=E('div','fa-trait-head'),ends=E('small');head.append(E('b','',axis[1]),E('span','',Math.round(values[i])+' / 100'));ends.append(E('span','',axis[2]),E('span','',axis[3]));t.append(head,bar(values[i],p.color),ends);root.append(t)});
 root.append(E('h3','fa-heading','06 / 다른 소속에서의 캐릭터 해석'));
 root.append(E('p','fa-muted','각 결과를 펼쳐 같은 정렬이 다른 소속에서 어떻게 표현될 수 있는지 비교하세요.'));
 ranked.slice(1).forEach(r=>{const d=E('details','fa-fold');d.style.setProperty('--fa-color',r.p.color);const summary=E('summary','',r.p.name+' · '+r.percent+'점 / '+r.p.title),body=E('div','fa-other-grid');body.append(art(r.p),E('p','',r.p.desc),report(r.p,r,false),link(affiliationLink(r.p.id),'관련 문서 →'));d.append(summary,body);root.append(d)});
 const method=E('details','fa-fold'),sm=E('summary','','채점 방식 및 한계'),md=E('div');md.append(E('p','','56개의 소속 문항은 14개 지표에 각 4개씩 배정됩니다. 기준값과 가중치를 적용한 거리의 제곱평균제곱근을 100에서 빼 소속 적합도를 계산합니다. 별도의 16개 정렬 문항은 질서와 선의 두 축에 각 8개씩 배정되며, 소속 채점에는 들어가지 않습니다. 각 축은 37.5 이하, 중간 구간, 62.5 이상으로 나뉩니다.'),E('p','','9개 소속·생활 유형과 9가지 정렬의 81개 조합은 창작용 모델입니다. 실제 사람에 대한 심리학적·도덕적 평가가 아니며 운영진의 승인 여부를 판단하지 않습니다. 네메시스는 공개된 정보에 근거한 잠정 해석입니다.'));method.append(sm,md);root.append(method);
 const summary=['[CITYNET / AFFILIATION REPORT v3.1]','추천 소속: '+p.name+' ('+p.en+') · '+top.percent+'점','정렬: '+a[0]+' ('+a[1]+')','조합: '+combo,'질서 지수 '+Math.round(alignment.law)+' / 타인의 권리 존중 '+Math.round(alignment.good),'',...ranked.map((r,i)=>(i+1)+'. '+r.p.name+' '+r.percent+'점'),'','[14개 소속 성향]',axes.map((x,i)=>x[1]+' '+Math.round(values[i])).join(' / '),'','[추천 역할]',top.roles.slice(0,4).map(r=>r.name).join(' · ')||'공개 설정 확인 필요','','[핵심 동기]',dossierTop.motive,'[내적 갈등]',dossierTop.blind,'[관계]',dossierTop.relation,'[정렬의 갈등]',a[4],'[시작극]',dossierTop.scene,'[장기 서사]',dossierTop.arc,'[프로필 질문]',...dossierTop.questions,'※ 창작 참고용. 실제 가입 요건 별도.'].join('\n');
 root.append(E('h3','fa-heading','07 / 결과 공유'));
 const actions=E('div','fa-actions'),status=E('p','fa-muted');status.setAttribute('role','status');const field=E('textarea','fa-export');field.readOnly=true;field.value=summary;field.setAttribute('aria-label','복사용 소속 및 정렬 검사 결과');field.hidden=true;
 actions.append(btn('결과 복사',async()=>{try{if(!navigator.clipboard)throw Error('clipboard unavailable');await navigator.clipboard.writeText(summary);status.textContent='결과가 복사되었습니다.'}catch{field.hidden=false;field.focus();field.select();status.textContent='자동 복사를 사용할 수 없습니다. 아래 텍스트를 직접 복사해 주세요.'}}),btn('응답 수정',()=>set('quiz',0)),btn('다시 검사',()=>{if(confirm('기존 응답을 지우고 다시 검사할까요?'))reset()}),link('guide','← 참가 안내'));root.append(actions,status,field)
 }
 function draw(focus){root.replaceChildren();if(state.screen==='quiz')quiz();else if(state.screen==='result')result();else intro();if(focus){root.setAttribute('tabindex','-1');root.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'auto'})}}
 draw(false)
}
window.CitynetAffiliation={has:id=>id===ID,render,score,questions:items.map(x=>x.slice()),axisIds:axes.map(a=>a[0]),profileTargets:profiles.map(p=>({id:p.id,target:p.target.slice()})),alignmentKeys:alignmentOrder.slice(),pixelScene:(id,code)=>pixelScene(profiles.find(p=>p.id===id),{code})};
})();
