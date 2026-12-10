/* CROSS CITY / ONE LIFE — original fictional simulation content. */
(function(){
'use strict';
const districts=[
 {id:'residential',name:'생활·주거구역',weight:32,cost:1,quality:0,scene:'home',desc:'오래된 아파트와 골목 상점, 학교가 모여 있는 일상적인 생활권.'},
 {id:'downtown',name:'크로스 시티 중심가',weight:17,cost:1.35,quality:3,scene:'city',desc:'중앙역과 전광판, 백화점과 오피스텔 사이에 수많은 사람이 오간다.'},
 {id:'industry',name:'산업·물류구역',weight:15,cost:.78,quality:-1,scene:'industry',desc:'공장과 정비소, 물류센터의 교대 근무가 동네의 시간을 정한다.'},
 {id:'asylum',name:'어사일럼 인접 생활권',weight:9,cost:1.2,quality:3,scene:'hospital',desc:'병원과 연구동을 오가는 의료진, 환자와 보호자의 생활권.'},
 {id:'enterprise',name:'엔터프라이즈 업무지구',weight:6,cost:1.7,quality:4,scene:'tower',desc:'고층 사무실과 기업 주거시설, 첨단 제품을 판매하는 쇼룸이 있다.'},
 {id:'capital',name:'수도 행정지구',weight:5,cost:1.55,quality:4,scene:'capital',desc:'공공시설과 행정기관, 정돈된 광장과 주거지가 인접한다.'},
 {id:'force',name:'포스 인접 생활권',weight:5,cost:1.25,quality:2,scene:'force',desc:'히어로 방송과 홍보시설을 오가는 사람들의 일상이 이어진다.'},
 {id:'atlas',name:'아틀라스 인접 생활권',weight:4,cost:.95,quality:1,scene:'atlas',desc:'군 시설 밖의 관사와 상점, 복무자 가족의 생활권.'},
 {id:'velvet',name:'벨벳 환락가 주변',weight:4,cost:1.1,quality:0,scene:'velvet',desc:'낮의 주거가와 밤의 공연장, 여러 직업이 공존하는 상권.'},
 {id:'under',name:'언더시티 인접 생활권',weight:2,cost:.55,quality:-3,scene:'under',desc:'지하 상가와 오래된 교통시설 근방의 열악한 주거 환경.'},
 {id:'outer',name:'외곽 봉쇄구역 인접지',weight:1,cost:.65,quality:-4,scene:'outer',desc:'봉쇄선 안쪽의 외곽 민간 생활권. 통제 구역 자체와는 구별된다.'}
];
const backgrounds=[
 {id:'struggling',name:'생계가 빠듯한 가정',weight:22,cash:200,house:'작은 임대주택',support:35,edu:-8,health:-5,desc:'보호자는 생활비를 계산하며 일한다. 새 물건보다는 물려받은 물건이 익숙하다.'},
 {id:'working',name:'노동자 가정',weight:29,cash:700,house:'임대 아파트',support:52,edu:0,health:0,desc:'교대근무와 월급날에 맞춰 생활하는 가정이다. 풍족하지 않지만 평소의 리듬이 있다.'},
 {id:'middle',name:'안정적인 중산층 가정',weight:30,cash:1500,house:'일반 아파트',support:65,edu:6,health:3,desc:'교육과 의료에 일정한 여유가 있는 가정이다. 부모의 직업은 네 일상에 영향을 준다.'},
 {id:'professional',name:'전문직 가정',weight:13,cash:4500,house:'쾌적한 아파트',support:75,edu:12,health:5,desc:'책과 업무 기록이 쌓인 집이다. 높은 기대와 넓은 선택지가 함께 주어진다.'},
 {id:'wealthy',name:'상류층 가정',weight:4,cash:18000,house:'고급 주거시설',support:85,edu:15,health:7,desc:'비싼 서비스와 사교육에 접근하기 쉽다. 가족의 기대와 체면도 생활의 일부다.'},
 {id:'care',name:'보호시설에서 자라는 삶',weight:2,cash:100,house:'아동 보호시설',support:43,edu:0,health:0,desc:'혈연 가족의 사정은 처음부터 모두 알려지지 않는다. 보호자와 함께 자라는 아이들이 일상을 이룬다.'}
];
const jobs=[
 {id:'service',name:'상점·서비스 직원',org:'none',pay:24500,skill:15,learn:0,scene:'shop',stress:2,desc:'손님을 맞고 동료와 교대하며 생활비를 번다.'},
 {id:'logistics',name:'물류·정비 직원',org:'none',pay:29500,skill:28,learn:0,scene:'industry',stress:3,desc:'산업구역의 정비와 물류 업무에 종사한다.'},
 {id:'public',name:'일반 행정·공공서비스 직원',org:'none',pay:34000,skill:20,learn:42,scene:'capital',stress:1,desc:'민원, 자료와 행정 기록을 처리한다.'},
 {id:'teacher',name:'일반 교육 종사자',org:'none',pay:37500,skill:25,learn:55,scene:'school',stress:1,desc:'학생의 일상과 성장을 돕는다.'},
 {id:'freelance',name:'독립 기술자·창작자',org:'none',pay:27000,skill:34,learn:15,scene:'home',stress:1,desc:'프로젝트 단위로 일을 맡는다. 수입이 일정하지 않다.'},
 {id:'force_support',name:'포스 지원 인력',org:'force',year:2076,pay:39000,skill:32,learn:35,scene:'force',stress:2,desc:'공인 활동의 행정·현장 지원에 참여한다.'},
 {id:'force_hero',name:'공인 히어로 활동',org:'force',year:2076,pay:54000,skill:55,learn:25,kind:'awakened',scene:'force',stress:5,desc:'가상 플레이 내 심사를 거쳐 시민 보호와 공적 활동에 참여한다.'},
 {id:'force_media',name:'포스 언론·홍보 인력',org:'force',year:2076,pay:43500,skill:36,learn:48,scene:'media',stress:3,desc:'기관 소식, 브리핑, 인터뷰를 다루는 분야다.'},
 {id:'atlas_support',name:'아틀라스 행정·복지 지원',org:'atlas',year:2066,pay:42000,skill:38,learn:40,scene:'atlas',stress:3,desc:'복무자의 생활 여건과 행정 업무를 지원한다.'},
 {id:'atlas_tech',name:'아틀라스 기술·정비 인력',org:'atlas',year:2066,pay:49000,skill:55,learn:42,scene:'atlas',stress:4,desc:'기관 시설과 장비 관리에 종사한다.'},
 {id:'angel',name:'배틀 엔젤 계열 복무',org:'atlas',year:2072,pay:61000,skill:65,learn:30,kind:'awakened',sex:'여성',scene:'atlas',stress:6,desc:'여성 특수전력에 관한 가상 게임 경로. 공식 선점·심사와 무관하다.'},
 {id:'slayer',name:'슬레이어 계열 복무',org:'atlas',year:2079,pay:61000,skill:60,learn:25,kind:'mutant',sex:'남성',scene:'atlas',stress:6,desc:'괴이화된 남성 특수전력의 가상 복무 경로. 실제 설정 승인과 무관하다.'},
 {id:'asylum_research',name:'어사일럼 연구팀',org:'asylum',year:2068,pay:55500,skill:35,learn:68,scene:'lab',stress:3,desc:'사이킥 인자와 변이 생태를 연구한다.'},
 {id:'asylum_medical',name:'어사일럼 의료·재활팀',org:'asylum',year:2068,pay:48500,skill:42,learn:58,scene:'hospital',stress:3,desc:'환자의 진료 및 재활을 지원하는 전문 분야다.'},
 {id:'asylum_care',name:'어사일럼 병동·교육 지원',org:'asylum',year:2068,pay:36500,skill:29,learn:40,scene:'hospital',stress:2,desc:'환자 생활과 교육, 기록 관리에 참여한다.'},
 {id:'enterprise_tech',name:'엔터프라이즈 기술개발부',org:'enterprise',pay:60000,skill:58,learn:58,scene:'lab',stress:4,desc:'안드로이드·의체·정보통신 분야의 기술을 개발한다.'},
 {id:'enterprise_business',name:'엔터프라이즈 사업부',org:'enterprise',pay:53000,skill:42,learn:48,scene:'tower',stress:3,desc:'제품, 서비스, 계약과 사업 운영을 다룬다.'},
 {id:'enterprise_model',name:'엔터프라이즈 홍보·전속 활동',org:'enterprise',pay:52000,skill:45,learn:30,scene:'media',stress:4,desc:'광고와 계약에 따른 대외 활동을 맡는다.'},
 {id:'velvet_stage',name:'벨벳 공연·문화 종사자',org:'velvet',pay:35000,skill:40,learn:10,scene:'velvet',stress:3,desc:'공연, 음악, 공간의 연출과 문화 활동을 한다.'},
 {id:'velvet_service',name:'벨벳 접객·업소 직원',org:'velvet',pay:33500,skill:25,learn:0,scene:'velvet',stress:3,desc:'개별 업소와 고객의 일상을 관리한다.'},
 {id:'velvet_owner',name:'벨벳 개별 업소 운영',org:'velvet',pay:57000,skill:60,learn:35,cash:22000,scene:'velvet',stress:4,desc:'자신의 업소를 운영한다. 벨벳 전체의 지배를 뜻하지 않는다.'},
 {id:'arc',name:'아크 연합 구성원',org:'arc',year:2080,pay:24000,skill:35,learn:15,scene:'under',stress:4,desc:'허구적 빌런 서사의 관계와 개인적 목적을 다룬다. 구체적인 범죄 행동을 시뮬레이션하지 않는다.'},
 {id:'nemesis',name:'네메시스 소속 인물',org:'nemesis',year:2086,pay:18000,skill:35,learn:20,scene:'city',stress:4,desc:'공개 설정에 기반한 잠정적 인물 서사. 실제 활동·직위는 정해지지 않는다.'}
];
const orgs={none:['무소속 / 시민','#87928a'],force:['FORCE / 포스','#487fcf'],atlas:['ATLAS / 아틀라스','#6ebbd9'],asylum:['ASYLUM / 어사일럼','#a186cc'],enterprise:['ENTERPRISE / 엔터프라이즈','#4eb3a9'],velvet:['VELVET / 벨벳','#e477af'],arc:['ARK / 아크','#aa5267'],nemesis:['NEMESIS / 네메시스','#e4ab60']};
const powers=[
 ['염동','물체를 움직이는 계통의 발현. 숙련과 한계는 개인별로 다르다.'],
 ['감각 확장','주변 자극을 일반적인 범위보다 예민하게 인식한다.'],
 ['신체 강화','근력이나 신체 기능에 변화가 생기는 계통.'],
 ['열 반응','온도에 대한 특이한 반응이 관찰된다.'],
 ['전기 감응','전기적 자극에 비정상적으로 반응하는 성향이다.'],
 ['공간 인지','거리나 위치에 대한 인지 방식이 달라진다.'],
 ['회복 촉진','회복 과정에 변화가 관찰된다. 불사나 완전 회복을 뜻하지 않는다.'],
 ['빛 감응','빛과 시각적 자극에 관한 특이 현상이 나타난다.'],
 ['음파 감응','진동 및 소리에 대한 특이 반응이 나타난다.'],
 ['물질 감응','특정 재질에 대한 감각이나 반응이 달라진다.'],
 ['정서 공명','주변의 정서 변화에 민감하게 반응한다. 마음을 마음대로 조종하지 않는다.'],
 ['미분류 발현','기존 분류로 설명하기 어려운 이상 현상. 구체적인 능력은 개별 설정에 따름.']
];
const mutations=['피부의 색과 질감 변화','각질·비늘 형태의 변화','눈과 빛에 대한 감각 변화','골격과 체형의 변화','체온 조절의 변화','감각 기관의 변화','신체 기능의 복합적 변화'];
const history={
 2052:['더 원 최초 각성','스무 살의 여성 아이에게 최초 사이킥 발현이 확인된다. 원형 인자의 존재가 밝혀진다.'],
 2053:['제1차 각성 파동','여성 각성 사례가 증가하고 동물의 광포화 사례가 보고된다.'],
 2054:['오메가의 등장','원형 인자 이식 실험에서 최초의 남성 괴이화 사례가 나타난다.'],
 2055:['인수공통감염 조사','인간과 동물 사이의 사이킥 인자 전파에 관한 조사가 진행된다.'],
 2056:['가축 이동 제한','광포화 사례가 확인된 축산지대의 이동과 출하가 제한된다.'],
 2057:['인수공통감염 확인','2055–57년에 인간과 동물 사이의 전파가 확인되며 검역이 확대된다.'],
 2058:['광포화 대재난','여러 도시와 농업지대에 피해가 발생하고 장기 봉쇄 및 군 투입이 이어진다.'],
 2061:['남성 자연 각성 사례','남성의 안정적인 자연 각성이 처음 공식 확인된다.'],
 2062:['각성자 등록 기준 논의','지역마다 다른 등록 기준을 통합하는 논의가 진행된다.'],
 2064:['세계연방정부 출범','기존 국가가 행정권역으로 편입되고 대응 체계가 정비된다.'],
 2066:['아틀라스 창설','연방 대뮤턴트 특수군이 출범한다.'],
 2068:['어사일럼 연구국 출범','사이킥 연구와 의료 기능이 정식 연구국을 중심으로 통합된다.'],
 2069:['인자 연구 윤리 심의','원형 인자 이식과 피험체 연구의 심의 절차가 논의된다.'],
 2070:['배틀 엔젤 개발 계획','여성 특수전력과 전용 장비 개발이 승인된다.'],
 2072:['배틀 엔젤 최초 실전 배치','여성 특수전력의 첫 현장 투입이 이루어진다.'],
 2073:['연방 신수도 이전 준비','주요 기관의 이전과 수도 기반 시설 정비가 진행된다.'],
 2074:['크로스 시티 개방','연방 직할 수도의 새 생활이 시작된다.'],
 2075:['슬레이어 연구 착수','남성 괴이화와 제어 기술에 관한 연구 소식이 전해진다.'],
 2076:['포스 창설','공인 히어로 협회가 출범한다.'],
 2077:['히어로 방송 확대','정규 방송과 광고에서 히어로를 더 자주 만나게 된다.'],
 2078:['최초 남성 공인 히어로 등록','공인 활동의 새로운 사례가 보도된다.'],
 2079:['슬레이어 정식 편성','아틀라스 특수전력 편성에 대한 소식이 전해진다.'],
 2080:['아크 결성','독립 빌런들의 연합체가 등장한다.'],
 2081:['언더시티 상권 확대','지하 생활권과 비공식 상권이 주목받는다.'],
 2082:['안드로이드 산업 확대','새로운 안드로이드 제품과 서비스가 일상에 들어온다.'],
 2083:['외곽 통행 제도 정비','도시 외곽의 통행 기준이 조정된다.'],
 2084:['외곽 봉쇄선 확장','일부 지역 주민의 이주와 통제 확대가 보도된다.'],
 2085:['크로스 시티 대규모 정전','전력·통신 장애와 도심 피해가 발생한다.'],
 2086:['정전 사태 조사와 네메시스 공개 성명','정전 책임 조사가 이어지고 네메시스가 공개적으로 존재를 드러낸다. 양자의 관련성은 확정되지 않았다.']
};
const names={
 female:['리나','유진','소피아','아이린','하나','메이','엘리','세라','나오','미라','에바','루나','소연','마야','노아','리엘','아린','테오나','유리','카밀라','비비안','나디아','리브','헤이즐','레아','은서','샤오란','아미나','제인','린'],
 male:['레온','이안','유안','노엘','유진','카이','하루','준','알렉','다니엘','에단','루카','진','리오','마일스','아담','테오','세이','하산','마르코','민준','레오','리안','웨이','오웬','에릭','세바스','라비','지오','재민'],
 surnames:['리','김','첸','박','모리','하야시','로웰','벨','모건','나카무라','한','유','장','카터','에반스','리드','정','서','아즈마','로시','알바레스','마틴','라오','진','아마리','우드','이노우에','강','나짐','밀러','슈미트','리베라']
};
const statLabels={health:'건강',mood:'행복',stress:'스트레스',learn:'학업·지식',skill:'실무·숙련',rep:'평판',care:'공감·배려',independence:'독립성',money:'자산',powerSkill:'능력 숙련'};
const O=(text,outcome,d={},extra={})=>({text,outcome,d,...extra});
const V=(id,min,max,w,scene,title,body,options,when=null,repeat=0)=>({id,min,max,w,scene,title,body,options,when,repeat});
const f=s=>s.flags;
const adult=s=>s.age>=18;
const working=s=>!!s.job&&!s.retired;
const partner=s=>!!s.contacts.partner&&s.contacts.partner.alive;
const friend=s=>!!s.contacts.friend&&s.contacts.friend.alive;
const child=s=>!!s.contacts.child&&s.contacts.child.alive;
const guardian=s=>!!s.contacts.guardian&&s.contacts.guardian.alive;
const org=id=>s=>s.org===id&&working(s);
const isSpecial=s=>s.kind!=='human';
const events=[
 // Infancy and childhood. The choice is interpreted at the character's age; infant choices belong to caregivers.
 V('first_word',1,4,8,'home','첫 번째 단어','보호자가 너를 안고 창밖을 보여 준다. 밝은 광고판과 먼 곳의 전철, 부엌에서 나는 냄새가 세상의 전부인 시절이다.',[
 O('사람의 목소리에 반응한다','보호자가 더 자주 이야기를 들려준다.',{mood:4,care:3},{rel:['guardian',5]}),O('주변의 물건에 관심을 보인다','작은 물건을 가지고 한참을 놀았다.',{learn:4,skill:2}),O('익숙한 곳에서 쉰다','낯선 자극보다 편안한 하루를 보냈다.',{health:3,stress:-3})]),
 V('child_clinic',1,5,7,'hospital','작은 진료실','정기검진을 위해 보호자와 의료시설에 간다. 창가에는 어린이를 위한 장난감이 놓여 있다.',[
 O('검진을 차분히 받는다','보호자와 의료진의 도움으로 검진을 마쳤다.',{health:5,stress:-2}),O('무서워 보호자의 손을 잡는다','낯선 공간에서 위로를 받았다.',{mood:3},{rel:['guardian',5]})]),
 V('toy_robot',2,7,8,'home','작은 안드로이드 장난감','집에 있는 오래된 장난감 로봇이 간단한 인사를 한다. 최신형은 아니지만 네게는 흥미로운 친구다.',[
 O('작동 원리를 궁금해한다','보호자와 함께 설명서를 읽었다.',{learn:5,skill:3},{flag:'robotInterest'}),O('로봇에게 이름을 붙여 준다','상상의 친구가 한 명 늘었다.',{mood:5,care:2}),O('다른 아이와 함께 놀기로 한다','놀이 시간을 나눴다.',{mood:3,care:4},{contact:'friend'})]),
 V('first_park',3,9,8,'park','동네 공원','보호자와 공원에 나왔다. 작은 분수와 나무 사이로 다른 아이들이 뛰어다닌다.',[
 O('아이들과 어울린다','새로운 친구를 사귀었다.',{mood:5,care:2},{contact:'friend',rel:['friend',5]}),O('나무와 곤충을 관찰한다','매일 보던 공원에서 새로운 것을 발견했다.',{learn:5,mood:3}),O('보호자 곁에 머문다','익숙한 사람과 오래 이야기를 나눴다.',{stress:-4},{rel:['guardian',5]})]),
 V('child_book',4,12,9,'library','책 속의 더 원','도서관에서 최초 각성에 관한 어린이용 책을 발견한다. 삽화와 연표에는 아직 이해하기 어려운 단어가 가득하다.',[
 O('책을 빌려 꼼꼼히 읽는다','사이킥의 역사에 관심을 갖기 시작했다.',{learn:7},{flag:'researchInterest'}),O('히어로 삽화를 그려 본다','자신만의 영웅을 상상했다.',{skill:4,mood:4},{flag:'heroInterest'}),O('다른 책도 둘러본다','책의 세계가 넓어졌다.',{learn:3,mood:4})]),
 V('school_start',6,6,100,'school','첫 등교','새 교실, 처음 보는 책상과 이름표. 크로스 시티에서 학교생활을 시작한다.',[
 O('먼저 인사를 건넨다','함께 급식을 먹는 친구가 생겼다.',{mood:5,care:3},{contact:'friend',rel:['friend',7]}),O('수업에 집중한다','새로운 지식을 빠르게 익혔다.',{learn:8},{flag:'studyHabit'}),O('주변을 천천히 살핀다','조금씩 학교에 익숙해졌다.',{stress:-3,independence:3})]),
 V('lunch_friend',7,14,9,'school','급식 시간','친구가 평소보다 말이 없다. 누구도 그 이유를 잘 알지 못한다.',[
 O('같이 먹자고 한다','평범한 점심이 오래 기억에 남았다.',{care:5,mood:3},{contact:'friend',rel:['friend',7]}),O('친구가 원할 때 이야기하도록 둔다','서로의 거리를 존중했다.',{care:3,independence:2}),O('혼자 책을 읽는다','조용한 시간을 보냈다.',{learn:4,stress:-3})]),
 V('school_project',8,15,10,'school','도시 모형 과제','선생님이 도시의 미래를 주제로 모형을 만들라고 한다. 무엇을 중심에 둘까?',[
 O('병원과 학교를 만든다','생활과 복지에 관심을 가졌다.',{learn:5,care:4},{flag:'researchInterest'}),O('기술과 교통을 설계한다','구조와 기술에 흥미를 느꼈다.',{skill:6,learn:3},{flag:'robotInterest'}),O('공연장과 광장을 만든다','사람이 모이는 공간을 상상했다.',{skill:4,mood:5},{flag:'artInterest'})]),
 V('school_hero',8,16,9,'media','히어로의 방송','집의 화면에서 포스 관련 방송이 나온다. 동급생들은 누구의 팬인지 서로 이야기한다.',[
 O('히어로에 대해 더 알아본다','공인 활동에 대한 관심이 커졌다.',{rep:2,learn:4},{flag:'heroInterest'}),O('영상의 편집과 보도 방식을 살핀다','미디어에도 여러 관점이 있음을 알았다.',{learn:5,skill:3},{flag:'mediaInterest'}),O('텔레비전을 끄고 친구를 만난다','자신만의 일상을 선택했다.',{mood:5},{rel:['friend',4]})],s=>s.year>=2076),
 V('school_health',7,17,6,'hospital','몸의 신호','한동안 쉽게 피곤해진다. 학교와 집에서 조금씩 일정을 조정할 필요가 있다.',[
 O('보호자에게 상태를 알린다','검진과 휴식으로 몸을 돌봤다.',{health:9,stress:-6},{rel:['guardian',4]}),O('일정을 줄여 쉬기로 한다','수업 외 활동을 잠시 쉬었다.',{health:5,mood:3,learn:-2}),O('평소대로 지내려 한다','피곤함이 한동안 이어졌다.',{health:-5,stress:6})],null,5),
 V('family_budget',7,17,7,'home','가족의 지출','보호자가 식탁에서 생활비를 계산한다. 갖고 싶던 물건을 당장 사기는 어려울 듯하다.',[
 O('다음 기회까지 기다린다','가계 사정을 이해하며 기다렸다.',{care:3,independence:2,stress:-1}),O('대신 무료 활동을 찾는다','동네 시설과 새로운 취미를 발견했다.',{learn:3,mood:4}),O('아쉬움을 솔직히 이야기한다','보호자와 자신의 마음을 나눴다.',{mood:2},{rel:['guardian',4]})],s=>s.familySupport<65,5),
 V('relocate_child',7,17,6,'home','이삿짐 상자','보호자의 직장 사정으로 다른 생활권을 검토하고 있다. 오래 다닌 학교와 친구가 마음에 걸린다.',[
 O('새 생활에 기대를 걸어 본다','새로운 동네에 적응하려 했다.',{independence:5,mood:2},{action:'moveFamily'}),O('친구와 연락을 이어 간다','거리와 상관없이 관계를 유지했다.',{care:4},{action:'moveFamily',rel:['friend',8]}),O('지금 사는 곳에 대한 마음을 표현한다','보호자가 네 이야기를 듣고 선택을 다시 고민했다.',{mood:3},{rel:['guardian',6]})],guardian),
 V('small_kindness',8,18,8,'city','길 잃은 사람','중앙역 근처에서 길을 찾지 못하는 사람이 보인다. 주변에는 안내판과 사람들이 있다.',[
 O('안내 데스크를 알려 준다','상대는 고맙다는 인사를 남겼다.',{care:5,rep:2}),O('보호자나 직원에게 도움을 청한다','함께 적절한 안내를 받게 했다.',{care:3,stress:-2}),O('자신의 일정대로 이동한다','평범한 하루로 돌아왔다.',{independence:2})],null,6),
 V('teen_art',10,19,10,'media','작은 공연','학교 축제에서 공연과 전시를 준비한다. 관객보다 준비하는 친구들의 모습이 기억에 남는다.',[
 O('무대에 선다','사람들 앞에 나서는 경험을 했다.',{skill:6,rep:5,mood:3},{flag:'artInterest'}),O('무대 뒤에서 제작을 돕는다','보이지 않는 작업에 보람을 느꼈다.',{skill:5,care:3},{flag:'artInterest'}),O('관객으로 즐긴다','친구들의 새로운 얼굴을 발견했다.',{mood:6,stress:-4})]),
 V('teen_exam',12,17,10,'school','시험과 기대','다음 평가를 앞두고 친구들의 진로 이야기가 많아진다. 보호자도 네 미래에 관심이 많다.',[
 O('계획을 세워 공부한다','학습 습관이 단단해졌다.',{learn:9,stress:5},{flag:'studyHabit'}),O('실습과 취미를 함께 챙긴다','관심 분야에 대한 경험을 쌓았다.',{skill:8,mood:3,learn:2}),O('지친 마음부터 회복한다','잠시 부담을 내려놓았다.',{health:3,stress:-10,mood:4})],null,3),
 V('teen_mentor',13,19,9,'library','기억에 남는 어른','선생님 또는 지역 시설의 직원이 네 관심사에 대해 묻는다. 잘하는 것보다 오래 좋아할 것을 생각해 보라고 한다.',[
 O('관심 분야에 대한 조언을 구한다','진로에 도움이 되는 멘토를 만났다.',{learn:7},{contact:'mentor',rel:['mentor',8]}),O('실제 경험을 쌓고 싶다고 말한다','작은 프로젝트를 소개받았다.',{skill:8},{contact:'mentor',rel:['mentor',5]}),O('고민을 혼자 정리한다','자신의 속도로 선택하고 싶어졌다.',{independence:7,stress:-3})]),
 V('teen_disagreement',12,19,8,'home','진로를 둘러싼 말다툼','가족이 기대하는 미래와 네가 바라는 미래가 다르다. 저녁 식사가 평소보다 길어진다.',[
 O('서로의 기대를 차분히 이야기한다','모든 의견이 같아지지는 않았지만 이야기를 이어 갈 수 있었다.',{care:4,stress:-4},{rel:['guardian',6]}),O('자신의 방향을 분명히 말한다','독립적으로 선택할 필요를 느꼈다.',{independence:8,stress:3},{rel:['guardian',-3]}),O('아직 결정할 때가 아니라고 한다','생각할 시간을 얻었다.',{mood:3,stress:-3})],guardian,4),
 V('school_graduation',18,18,100,'school','졸업, 그리고 첫 선택','학교를 마쳤다. 이제 공부를 더 이어갈지, 직업을 구할지, 잠시 다른 경험을 할지 선택할 때다.',[
 O('고등교육 과정에 지원한다','대학 또는 전문 교육과정을 시작했다.',{learn:8,stress:3,money:-2500},{education:'college',flag:'educationStart'}),O('직업교육과 실습을 선택한다','현장에 필요한 기술을 익히기 시작했다.',{skill:10,learn:3},{education:'vocational',flag:'educationStart'}),O('바로 일할 준비를 한다','독립과 경제 활동에 관심을 갖는다.',{independence:7,skill:5},{education:'work',flag:'jobSearch'}),O('잠시 진로를 탐색한다','직업을 정하기 전에 여러 가능성을 살핀다.',{mood:5,independence:5},{education:'gap'})]),
 // Psychic and social identity; actual manifestations are generated by the engine.
 V('awakening_follow',10,85,18,'hospital','처음 보는 검사 결과','사이킥 능력의 발현이 확인된 뒤 정기적인 상태 확인을 제안받았다. 몸의 변화는 앞으로의 선택에도 영향을 줄 것이다.',[
 O('전문 의료진의 조언을 듣는다','건강과 발현 상태를 꾸준히 확인하기로 했다.',{health:8,learn:5,powerSkill:5},{flag:'registered'}),O('학업과 생활을 계속하면서 도움을 받는다','발현이 삶의 전부가 되지 않도록 일상을 지키기로 했다.',{mood:6,stress:-5,powerSkill:3},{flag:'registered'}),O('조금 더 생각할 시간을 요청한다','자신의 새로운 상태를 이해하는 데 시간을 들였다.',{independence:5,stress:2})],s=>s.kind==='awakened'),
 V('ability_practice',12,80,10,'park','능력과 익숙해지는 시간','일상적인 활동에서 능력의 변화가 느껴진다. 전문적인 지도와 평소의 생활 사이에서 균형을 정하고 싶다.',[
 O('안전한 지도와 상담을 받는다','능력의 한계와 몸 상태를 이해했다.',{powerSkill:10,health:3,learn:4,money:-300}),O('생활을 우선하고 부담을 줄인다','능력과 별개인 일상을 지켰다.',{mood:5,stress:-6,powerSkill:3}),O('관찰 일지를 남긴다','자신의 경험을 차분히 기록했다.',{learn:6,powerSkill:5})],s=>s.kind==='awakened',4),
 V('mutant_follow',8,95,25,'hospital','달라진 몸과 일상','괴이화로 신체의 일부가 변했다. 익숙한 옷과 공간, 사람들의 반응이 이전과 다르게 느껴진다.',[
 O('재활과 생활 적응을 상담한다','새로운 신체에 맞는 생활 방식을 찾기 시작했다.',{health:10,stress:-5,skill:4},{flag:'rehab'}),O('가까운 사람에게 마음을 전한다','변화를 혼자 감당하지 않아도 된다는 것을 느꼈다.',{mood:6,care:4},{rel:['friend',7],contact:'friend'}),O('개인적인 시간을 갖는다','서둘러 결론을 내리지 않고 새로운 자신을 받아들였다.',{independence:7,stress:-3})],s=>s.kind==='mutant'),
 V('mutant_access',14,95,10,'city','익숙했던 공간','몸의 변화 때문에 평소 이용하던 시설이 이전처럼 편하지 않다. 주변 사람과 환경 모두 적응할 시간이 필요하다.',[
 O('시설의 편의 개선을 문의한다','생활에 필요한 부분을 구체적으로 전달했다.',{rep:4,care:3,stress:-2}),O('재활 상담을 통해 대안을 찾는다','자신에게 맞는 일상 환경을 찾았다.',{health:6,skill:4,money:-400}),O('친구와 다른 장소를 찾아 본다','함께 편안한 공간을 발견했다.',{mood:5},{contact:'friend',rel:['friend',6]})],s=>s.kind==='mutant',5),
 V('identity_question',13,85,9,'city','누가 정하는 이름','누군가 너를 능력이나 외형으로만 소개한다. 대화가 불편하게 느껴진다.',[
 O('자신의 이름과 하고 싶은 일을 설명한다','자신을 설명하는 새로운 말을 찾았다.',{independence:5,rep:2}),O('상대의 의도를 묻는다','서로의 오해를 이야기할 수 있었다.',{care:4,stress:-4}),O('잠시 그 자리를 벗어난다','마음이 편한 사람들과 시간을 보냈다.',{mood:3,stress:-5})],isSpecial,6),
 V('peer_awakening',9,28,8,'school','친구의 각성','함께 지내던 친구에게 사이킥 현상이 나타났다. 모두가 호기심을 보이지만 친구에게는 낯선 변화다.',[
 O('이전과 똑같이 대한다','친구는 자신의 일상이 유지되는 것을 좋아했다.',{care:6},{contact:'friend',rel:['friend',9]}),O('공개된 의료 정보를 찾아 본다','각성과 괴이화에 대해 더 알게 되었다.',{learn:6,care:2}),O('친구가 먼저 이야기할 때까지 기다린다','친구의 사생활을 존중했다.',{care:4,stress:-2})],null,0),
 V('asylum_visit',12,85,7,'hospital','어사일럼의 공개 행사','공개 설명회에서 연구와 치료, 재활 분야의 다양한 직업을 소개한다.',[
 O('연구 분야를 살핀다','새로운 학술 관심이 생겼다.',{learn:7},{flag:'researchInterest'}),O('의료·상담 분야를 알아본다','돌봄과 전문 직업의 관계를 생각했다.',{care:5,learn:3},{flag:'careInterest'}),O('전시를 가볍게 둘러본다','세계관의 역사를 조금 더 이해했다.',{learn:3,mood:3})],s=>s.year>=2068,7),
 V('enterprise_expo',13,78,8,'tower','미래 기술 박람회','엔터프라이즈가 공개 제품과 개발 프로젝트를 소개한다. 다양한 이용자들이 직접 의견을 남긴다.',[
 O('기술 자료를 살펴본다','로봇과 의체에 대한 이해가 넓어졌다.',{learn:5,skill:6},{flag:'robotInterest'}),O('사업 모델과 제품 디자인을 본다','실용성과 디자인에 관심이 생겼다.',{skill:5,rep:2},{flag:'businessInterest'}),O('이용자들의 경험을 듣는다','기술이 일상을 어떻게 바꾸는지 생각했다.',{care:4,learn:3})],null,7),
 // Education, work, careers.
 V('college_lab',19,26,12,'lab','처음 맡은 연구 과제','수업에서 작은 연구 과제를 맡게 된다. 이론과 실제 자료가 생각처럼 일치하지 않는다.',[
 O('자료를 다시 확인한다','오류를 발견하고 분석 능력을 키웠다.',{learn:10,stress:3},{flag:'researchInterest'}),O('팀원과 의견을 나눈다','서로 다른 강점을 활용하는 법을 익혔다.',{learn:5,care:4},{contact:'mentor',rel:['mentor',4]}),O('감당할 범위를 정한다','무리하지 않고 과제를 완료했다.',{learn:4,health:3,stress:-5})],s=>s.education==='college',3),
 V('college_cost',19,25,10,'library','등록금과 생활비','교육을 지속하려면 학업 외에도 생활비를 생각해야 한다. 지출 계획을 다시 세운다.',[
 O('지원금과 장학 정보를 알아본다','생활비 부담을 조금 덜었다.',{money:1800,learn:4,stress:-2}),O('시간제 일을 병행한다','경험과 소득을 얻었지만 피곤했다.',{money:2900,skill:5,stress:7,health:-3}),O('지출을 조정하고 쉰다','가장 필요한 것부터 챙겼다.',{money:400,stress:-6,mood:2})],s=>s.education==='college',3),
 V('college_graduate',22,24,30,'school','학업의 다음 장','오랜 학업을 마무리하는 시점이다. 졸업과 취업, 추가 공부가 눈앞에 놓여 있다.',[
 O('졸업 후 취업을 준비한다','학업을 마치고 구직을 시작했다.',{learn:8,skill:5},{education:'graduate',flag:'jobSearch'}),O('학술 분야를 더 깊이 공부한다','전문 분야의 지식을 더 쌓기로 했다.',{learn:12,money:-4000,stress:5},{education:'advanced',flag:'jobSearch'}),O('다른 분야의 실무를 경험한다','학업에서 얻은 경험을 실생활에 연결했다.',{skill:10,learn:5},{education:'graduate',flag:'jobSearch'})],s=>s.education==='college'),
 V('vocational',19,23,30,'industry','실습을 마치다','현장 교육이 끝나 간다. 실제 업무에서 배운 것과 앞으로 더 배울 것이 구분되기 시작한다.',[
 O('수료하고 구직한다','기술과 실무 경험을 쌓았다.',{skill:12,learn:4},{education:'certified',flag:'jobSearch'}),O('추가 교육에 참여한다','전문 분야를 넓혔다.',{skill:8,learn:9,money:-1200},{education:'certified',flag:'jobSearch'}),O('쉬면서 다음 방향을 정한다','진로의 부담을 줄였다.',{mood:5,stress:-8},{education:'certified',flag:'jobSearch'})],s=>s.education==='vocational'),
 V('adult_learning',24,70,7,'library','다시 배우는 시간','오래전 미뤄둔 학업이나 자격 공부를 다시 시작할 기회가 생겼다.',[
 O('야간·평생교육 과정에 참여한다','새로운 지식과 동료를 만났다.',{learn:9,money:-1600,stress:3},{flag:'studyHabit'}),O('짧은 실습 강좌를 듣는다','당장 활용할 수 있는 기술을 익혔다.',{skill:8,money:-800}),O('현재의 생활에 집중한다','기존 생활의 리듬을 유지했다.',{mood:3,stress:-4})],null,7),
 V('work_first',18,70,9,'office','낯선 업무','새로운 업무를 맡았다. 동료들은 빠르게 적응하는 사람처럼 보인다.',[
 O('차근차근 배우며 질문한다','실수와 시행착오를 줄였다.',{skill:8,learn:3},{contact:'colleague',rel:['colleague',5]}),O('스스로 과정을 정리한다','자신만의 작업 방식을 만들었다.',{skill:7,independence:4,stress:3}),O('무리하지 않도록 범위를 조정한다','일과 휴식의 균형을 챙겼다.',{health:4,stress:-6})],working,5),
 V('work_review',21,70,10,'office','업무 평가','이번 해의 업무 성과를 돌아보는 시점이다. 지금의 직업에 더 많은 시간을 쓸지 고민한다.',[
 O('추가 업무를 맡는다','성과와 경험을 얻었으나 피로가 쌓였다.',{money:2200,skill:7,rep:5,stress:9,health:-3}),O('지금의 업무에 충실하다','지속적인 성과를 만들었다.',{skill:4,rep:3,mood:3}),O('업무량 조정을 요청한다','생활과 건강에 더 많은 시간을 배분했다.',{health:5,stress:-10,mood:5,rep:-1})],working,4),
 V('work_colleague',20,73,9,'office','동료의 부탁','동료가 개인적인 일로 일정 조정을 부탁한다. 너 역시 이번 주는 바쁘다.',[
 O('가능한 범위에서 돕는다','서로 믿고 의지하는 관계가 되었다.',{care:5,stress:3},{contact:'colleague',rel:['colleague',8]}),O('업무 분담을 다시 논의한다','무리하지 않는 방법을 찾았다.',{skill:3,care:3,stress:-2},{contact:'colleague',rel:['colleague',4]}),O('이번에는 어렵다고 솔직히 말한다','경계를 지키면서 이유를 설명했다.',{independence:5,stress:-3})],working,4),
 V('work_overtime',20,70,8,'office','길어진 근무','업무가 밀려 퇴근 시간이 늦어질 것 같다. 내일의 일정도 이미 정해져 있다.',[
 O('필요한 일만 마무리한다','업무를 정리하고 남은 시간을 확보했다.',{skill:4,stress:-2,rep:2}),O('추가 업무까지 마친다','성과와 보상을 얻었지만 몸에 부담이 왔다.',{money:1200,rep:4,stress:9,health:-4}),O('동료와 분담을 협의한다','부담을 나누고 협력했다.',{care:4,skill:2},{rel:['colleague',5],contact:'colleague'})],working,4),
 V('work_change',23,65,9,'city','새로운 직업 제안','다른 직업 분야에 관심이 생긴다. 지금의 직업을 계속할 이유와 새로운 가능성이 모두 존재한다.',[
 O('새 채용 기회를 살핀다','다음에 가능한 채용 분야를 알아보기로 했다.',{independence:5,learn:3},{flag:'jobSearch'}),O('현재 직업에서 전문성을 키운다','일에 대한 이해가 깊어졌다.',{skill:8,rep:4}),O('휴식을 확보하고 고민한다','결정에 필요한 여유를 만들었다.',{health:4,stress:-6})],working,5),
 V('work_gap',19,67,9,'home','일이 없는 계절','아직 안정적인 수입원이 없다. 생활비와 다음 계획을 동시에 생각하게 된다.',[
 O('채용 정보를 적극적으로 살핀다','새로운 분야의 지원 기회를 찾는다.',{skill:4,stress:2},{flag:'jobSearch'}),O('생활비를 아끼고 공부한다','새로운 기술을 익힐 시간을 만들었다.',{learn:7,skill:3,money:400,stress:-3}),O('지인에게 상담을 구한다','혼자 모든 선택을 할 필요는 없었다.',{care:3,mood:5},{contact:'friend',rel:['friend',5]})],s=>!s.job&&!s.retired&&s.education!=='college'&&s.education!=='vocational',3),
 V('work_promotion',25,64,11,'office','책임이 커지는 자리','그동안 쌓은 경험으로 더 책임 있는 업무를 제안받았다. 직함보다 실제로 감당할 일이 많아진다.',[
 O('새 책임을 맡는다','급여와 업무 범위가 넓어졌다.',{rep:9,skill:7,stress:8},{action:'promote'}),O('전문 업무를 계속한다','지금의 실무를 더 깊이 익혔다.',{skill:9,rep:4,stress:-2}),O('생활의 여유를 우선한다','자신의 속도로 경력을 유지한다.',{mood:6,health:3,stress:-7})],s=>working(s)&&s.skill>=48&&s.jobLevel<5,5),
 V('work_break',24,70,8,'home','잠시 멈추고 싶은 마음','같은 일을 반복하면서 피로가 쌓였다. 앞으로의 생활을 오래 유지하려면 다른 선택이 필요할지도 모른다.',[
 O('휴가와 회복 시간을 갖는다','쉬는 동안 몸과 마음을 돌봤다.',{health:7,stress:-14,mood:6,money:-800}),O('직업 상담을 받는다','다음 선택을 알아보기로 했다.',{learn:5,stress:-6},{flag:'jobSearch'}),O('퇴직하고 잠시 쉰다','수입은 줄었지만 시간을 얻었다.',{mood:7,stress:-12,independence:8},{action:'resign'})],s=>working(s)&&s.stress>=46,4),
 // Faction-specific stories — relationships, ordinary work, fictional ethics rather than operational violence.
 V('force_public',20,78,13,'force','공개 행사','포스의 공개 행사에서 시민들이 다양한 질문을 던진다. 대중이 원하는 영웅의 모습과 실제 업무는 완전히 같지 않다.',[
 O('시민의 질문을 경청한다','현장의 기대와 어려움을 이해했다.',{care:5,rep:6,stress:3}),O('공식 자료를 정확히 설명한다','신뢰할 수 있는 정보를 전달했다.',{learn:4,rep:6,skill:3}),O('행사 후 혼자 쉴 시간을 갖는다','공적인 얼굴과 일상의 균형을 찾았다.',{mood:5,stress:-7})],org('force'),5),
 V('force_media',22,72,13,'media','기록과 실제 기억','지난 활동에 대한 방송을 준비한다. 시민의 기억과 기관의 자료 사이에 차이가 있다.',[
 O('다른 증언을 확인한다','공개 기록을 더 신중하게 다뤘다.',{learn:7,rep:5,stress:4}),O('당사자에게 의견을 묻는다','상대의 경험을 존중했다.',{care:7,rep:3}),O('확인된 내용만 전달한다','불확실한 부분은 단정하지 않았다.',{skill:5,stress:-2})],org('force'),5),
 V('force_fan',20,75,10,'city','이름을 불러 준 시민','평소의 외출 중 한 시민이 네 직업을 알아보고 말을 건넨다. 따뜻한 인사지만 개인적인 시간이기도 하다.',[
 O('짧게 인사하며 이야기를 듣는다','소소한 만남이 기억에 남았다.',{rep:5,mood:4,care:3}),O('사적인 시간임을 정중히 알린다','업무와 생활의 경계를 지켰다.',{independence:5,stress:-4}),O('다음 공식 행사 정보를 알려 준다','서로에게 편한 거리를 찾았다.',{rep:4,skill:2})],org('force'),4),
 V('force_review',23,75,12,'force','공인의 책임','팀의 활동 결과를 검토하는 자리에 앉았다. 숫자로 남는 성과와 사람들의 실제 경험이 모두 중요하다.',[
 O('시민의 경험을 함께 검토한다','결과에 대한 시야가 넓어졌다.',{care:6,rep:4}),O('기록의 정확성을 높인다','전문성을 인정받았다.',{skill:7,learn:3}),O('팀의 부담과 휴식을 논의한다','지속 가능한 일의 방식에 관심을 뒀다.',{health:4,stress:-7,care:3})],org('force'),5),
 V('atlas_welfare',20,75,14,'atlas','복무자 상담','동료가 복무 외의 일상과 앞으로의 삶을 이야기한다. 직함만으로는 알 수 없었던 면이 보인다.',[
 O('동료의 이야기를 들어 준다','신뢰가 조금 더 깊어졌다.',{care:7,mood:3},{contact:'colleague',rel:['colleague',8]}),O('공식 지원 제도를 함께 알아본다','지원과 복지의 중요성을 배웠다.',{learn:5,care:5}),O('휴식의 필요성을 함께 이야기한다','서로의 부담을 인정하게 되었다.',{stress:-7,health:4})],org('atlas'),4),
 V('atlas_review',22,76,12,'atlas','복무 평가','복무와 전문성에 대한 평가가 있다. 능력의 크기보다 꾸준한 업무 수행과 책임이 중요하게 다뤄진다.',[
 O('기존 업무의 숙련도를 높인다','오랜 연습이 성과로 돌아왔다.',{skill:9,rep:5,stress:5}),O('생활과 복무의 균형을 조정한다','몸을 돌보는 일도 책임이라는 생각을 갖게 되었다.',{health:7,stress:-8}),O('다른 분야의 교육을 알아본다','미래의 가능성을 넓혔다.',{learn:7,skill:3})],org('atlas'),5),
 V('atlas_family',20,80,11,'home','제복을 벗은 저녁','업무 밖에서 오래된 지인을 만난다. 지인은 직책이나 평가가 아닌 평소의 네 안부를 궁금해한다.',[
 O('일상적인 이야기를 나눈다','복무 밖의 자신의 모습을 다시 느꼈다.',{mood:7,stress:-5},{contact:'friend',rel:['friend',7]}),O('고민을 솔직히 이야기한다','혼자 숨기던 부담이 줄었다.',{stress:-10,care:4},{rel:['friend',5],contact:'friend'}),O('조용히 식사를 즐긴다','오래간만에 편안한 저녁이었다.',{health:3,mood:5})],org('atlas'),5),
 V('asylum_patient',20,78,15,'hospital','기록되지 않는 하루','환자가 자신의 하루를 모두 기록하는 대신 평범하게 쉬고 싶다고 말한다. 기관의 업무와 개인의 자율성을 함께 고려한다.',[
 O('당사자 의견과 필요를 함께 검토한다','환자 중심의 관점을 배웠다.',{care:8,learn:4,rep:2}),O('관련 의료진과 상의한다','기록과 일상 사이의 균형을 검토했다.',{learn:7,skill:4}),O('허용된 범위에서 휴식을 지원한다','당사자의 일상을 존중했다.',{care:6,mood:3})],org('asylum'),4),
 V('asylum_paper',23,76,13,'lab','연구 결과를 공개하다','장기간의 업무 결과를 발표하는 기회가 온다. 발견한 것뿐 아니라 아직 알지 못하는 점도 중요하다.',[
 O('한계와 불확실성을 명확히 밝힌다','신중한 전문성을 인정받았다.',{learn:9,rep:6,stress:3}),O('팀과 결과를 공동으로 정리한다','오랫동안 함께한 동료와 성과를 나눴다.',{skill:7,care:4},{contact:'colleague',rel:['colleague',6]}),O('다른 사람의 질문을 더 듣는다','새로운 연구 방향을 찾았다.',{learn:7,stress:-2})],org('asylum'),5),
 V('asylum_education',21,78,11,'school','학생이 묻는 질문','교육 행사에서 한 학생이 사이킥의 미래를 묻는다. 정답이 없는 질문에 네 경험을 돌아본다.',[
 O('확실히 아는 것과 모르는 것을 구분한다','학생에게 신중한 태도를 전했다.',{learn:6,rep:4,care:3}),O('학생의 관심을 더 들어 본다','서로 다른 가능성을 생각했다.',{care:6,mood:3}),O('다른 전문가의 자료를 소개한다','교육과 연구의 연결을 실감했다.',{skill:4,learn:5})],org('asylum'),5),
 V('enterprise_release',21,75,15,'tower','새로운 제품','오랫동안 준비한 제품 또는 서비스가 공개된다. 이용자의 첫 반응은 팀의 기대와 조금 다르다.',[
 O('이용자의 실제 경험을 반영한다','다음 개발 방향이 명확해졌다.',{learn:5,skill:7,care:3}),O('팀의 성과를 정리한다','사업적 경험이 늘었다.',{money:2600,rep:6,skill:4,stress:4}),O('제품의 한계를 다시 살핀다','전문적인 신중함이 깊어졌다.',{learn:8,stress:2})],org('enterprise'),4),
 V('enterprise_contract',24,76,13,'office','계약과 개인적 가치','새로운 협력 프로젝트를 제안받았다. 성장 가능성도 있지만 기존의 목표와 다소 어긋난다.',[
 O('조건과 책임을 검토한다','자신의 역할을 분명히 했다.',{skill:7,rep:4}),O('공동의 가치를 논의한다','기술의 목적을 다시 생각했다.',{care:5,learn:5}),O('현재 프로젝트를 우선한다','장기적인 방향을 유지했다.',{independence:5,stress:-5})],org('enterprise'),5),
 V('enterprise_android',21,78,11,'lab','인간과 기계의 일상','안드로이드 관련 서비스의 사용 후기를 검토한다. 사람마다 기술과 관계 맺는 방식은 달랐다.',[
 O('접근성과 이용 경험을 연구한다','더 다양한 관점을 이해했다.',{learn:8,care:4}),O('기능과 안정성을 검토한다','기술적인 숙련이 깊어졌다.',{skill:8,learn:3}),O('개발팀과 일상의 문제를 토론한다','동료와 새로운 질문을 발견했다.',{learn:5},{contact:'colleague',rel:['colleague',5]})],org('enterprise'),5),
 V('velvet_night',19,80,15,'velvet','마지막 손님이 떠난 뒤','네온 간판이 하나씩 꺼진다. 화려한 밤의 뒤편에서 동료들이 정리를 하고 있다.',[
 O('함께 정리하고 식사한다','동료와 일상적인 관계가 깊어졌다.',{care:5,mood:5},{contact:'colleague',rel:['colleague',7]}),O('다음 공연이나 영업을 준비한다','전문성이 한층 늘었다.',{skill:7,rep:4,stress:3}),O('집에 돌아가 충분히 쉰다','몸과 마음을 회복했다.',{health:6,stress:-9})],org('velvet'),4),
 V('velvet_art',19,78,13,'velvet','취향과 생계','어떤 프로그램을 준비할지 의견이 갈린다. 자신이 좋아하는 스타일과 대중이 찾는 스타일이 다르다.',[
 O('자신의 취향을 살린다','창작자로서의 만족이 커졌다.',{mood:7,skill:5,independence:4}),O('손님과 동료의 의견을 반영한다','상권에 대한 이해가 넓어졌다.',{skill:6,rep:5,money:1200}),O('작은 실험을 해 본다','두 방향을 조금씩 경험했다.',{learn:5,skill:5,stress:2})],org('velvet'),5),
 V('velvet_boundary',20,78,11,'velvet','직업적인 미소','단골이 평소처럼 대화를 건넨다. 친절한 업무상 관계와 사적인 친밀함 사이의 경계를 생각하게 된다.',[
 O('일과 사생활의 경계를 분명히 한다','서로에게 적절한 거리를 지켰다.',{independence:6,stress:-5}),O('서로의 의사를 존중하며 대화한다','관계를 성급히 규정하지 않았다.',{care:6,mood:3}),O('동료와 이야기를 나눈다','업무의 피로를 나눌 사람이 생겼다.',{mood:4,stress:-5},{contact:'colleague',rel:['colleague',5]})],org('velvet'),5),
 V('arc_reason',20,78,13,'under','서로 다른 이유','아크에 속한 두 인물이 자신이 연합에 남은 이유를 이야기한다. 같은 이름 아래에서도 각자의 가치관이 다르다.',[
 O('자신이 중요하게 여기는 이유를 말한다','개인의 동기가 더 분명해졌다.',{independence:7,stress:2}),O('상대의 사정을 듣는다','서로 다르다는 사실을 받아들였다.',{care:5,mood:3},{contact:'colleague',rel:['colleague',6]}),O('자신의 삶을 다시 돌아본다','소속과 개인의 관계를 고민했다.',{learn:5,stress:-3})],org('arc'),4),
 V('arc_old_friend',21,80,12,'city','예전의 이름','오래된 친구가 지금의 너를 어떻게 이해해야 할지 모르겠다고 한다. 과거의 관계는 여전히 기억에 남아 있다.',[
 O('과거와 현재의 자신을 설명한다','관계를 다시 생각하게 되었다.',{care:5,independence:3},{contact:'friend',rel:['friend',6]}),O('친구의 감정을 존중한다','모든 관계를 같은 방식으로 이어 갈 수는 없었다.',{care:6,stress:2}),O('다음에 이야기하기로 한다','서로에게 생각할 시간을 남겼다.',{stress:-5})],org('arc'),5),
 V('arc_departure',25,75,10,'home','연합 밖의 미래','현재의 소속이 자신의 삶에 어떤 의미인지 다시 묻게 된다. 다른 직업이나 생활을 선택할 가능성도 있다.',[
 O('소속과 별개인 관계를 돌아본다','개인의 삶을 다시 정의했다.',{care:4,independence:5}),O('현재의 소속을 재고한다','다른 생활 방식을 알아보기로 했다.',{independence:6,stress:-4},{action:'resign',flag:'jobSearch'}),O('일단 일상을 유지한다','지금은 큰 변화를 서두르지 않았다.',{mood:3,stress:-3})],org('arc'),6),
 V('nemesis_belief',20,80,14,'city','신념과 기억','예전에 너를 알던 사람이 지금의 정체성을 이해하기 어렵다고 말한다. 공개된 조직의 이미지와 개인적인 기억이 겹친다.',[
 O('자신의 생각을 차분히 이야기한다','스스로의 신념과 모순을 돌아봤다.',{independence:5,learn:4,stress:3}),O('상대의 이야기를 듣는다','과거의 관계가 여전히 중요하다는 점을 알았다.',{care:7},{contact:'friend',rel:['friend',5]}),O('지금의 소속을 다시 생각한다','새로운 생활의 가능성을 고려했다.',{stress:-5,independence:6},{action:'resign',flag:'jobSearch'})],org('nemesis'),5),
 V('nemesis_disagreement',20,80,11,'home','하나의 이름, 다른 생각','동일한 공개적 정체성을 내세우더라도 사람마다 살아온 삶과 사적인 동기는 다르다. 자신의 신념이 삶의 전부인지 고민하게 된다.',[
 O('자신의 모순을 기록한다','한 가지 신념으로 설명할 수 없는 경험을 적었다.',{learn:6,independence:4}),O('예전의 관계를 되돌아본다','다른 사람과 맺었던 일상적인 관계를 기억했다.',{care:5,mood:3}),O('소속 밖에서 살아갈 가능성을 살핀다','새로운 진로를 준비하기로 했다.',{independence:6,stress:-6},{action:'resign',flag:'jobSearch'})],org('nemesis'),5),
 // Adult life, relationships, money, housing, health, old age.
 V('adult_friend',18,90,10,'cafe','새로운 인연','자주 들르는 장소에서 이야기가 잘 통하는 사람을 만난다. 서로의 직업과 생활은 다르다.',[
 O('다시 만나자고 한다','일상에서 만날 친구가 생겼다.',{mood:7,care:3},{contact:'friend',rel:['friend',10]}),O('가볍게 인사를 나눈다','부담 없는 관계를 맺었다.',{mood:4,stress:-3}),O('자신의 일정을 우선한다','혼자 있는 시간도 소중했다.',{independence:4})],null,5),
 V('friend_drift',19,94,10,'cafe','오랜 친구와 멀어진 시간','예전처럼 자주 만나지 못한다. 연락을 하지 않는 동안 서로의 삶이 많이 변했다.',[
 O('먼저 안부를 전한다','다시 대화를 이어 갈 수 있었다.',{mood:5,care:4},{rel:['friend',11]}),O('상대의 상황을 존중하며 기다린다','관계에 필요한 여유를 인정했다.',{care:3,stress:-3},{rel:['friend',2]}),O('새로운 인연에도 마음을 연다','지금의 생활에 관심을 기울였다.',{mood:3,independence:4},{rel:['friend',-5]})],friend,6),
 V('friend_need',18,95,8,'home','친구의 어려움','오래된 친구가 생활의 어려움을 이야기한다. 도움이 필요한 것과 네가 감당할 수 있는 것이 모두 존재한다.',[
 O('시간을 내어 곁에 있는다','친구는 자신의 이야기를 들어 준 것을 고마워했다.',{care:6,mood:3},{rel:['friend',8]}),O('공식 지원 정보를 함께 알아본다','혼자 감당하지 않아도 되는 부분을 확인했다.',{learn:4,care:5},{rel:['friend',5]}),O('가능한 도움의 범위를 설명한다','정직한 관계의 경계를 유지했다.',{independence:4,stress:-3},{rel:['friend',2]})],friend,6),
 V('love_meet',18,75,10,'cafe','마음이 가는 사람','일상에서 자주 마주친 사람과 대화를 나누다 보니 서로 더 알아가고 싶어진다. 관계는 상대의 동의와 선택을 통해 형성된다.',[
 O('서로 원한다면 만남을 이어 간다','가까운 관계를 천천히 시작했다.',{mood:10,care:3},{contact:'partner',rel:['partner',10],flag:'relationship'}),O('친구로 지낸다','편안한 우정을 선택했다.',{mood:5,care:4},{contact:'friend',rel:['friend',5]}),O('지금은 혼자 지내고 싶다','현재의 삶과 자신의 속도를 존중했다.',{independence:6,stress:-4})],s=>!partner(s),4),
 V('love_time',20,92,11,'park','둘의 시간','서로의 업무와 생활 때문에 함께 보낼 수 있는 시간이 줄어들었다. 관계의 방향을 이야기한다.',[
 O('함께 시간을 마련한다','서로의 일상에 대해 더 깊이 알게 되었다.',{mood:7,stress:-5},{rel:['partner',10]}),O('각자의 시간을 존중한다','부담 없이 관계를 이어 가기로 했다.',{care:5,independence:3},{rel:['partner',6]}),O('지금의 관계를 재검토한다','솔직한 대화를 통해 각자의 필요를 확인했다.',{stress:2,independence:5},{rel:['partner',-4]})],partner,4),
 V('love_commit',22,75,13,'home','함께 살아갈 미래','오랜 대화 끝에 상대와 미래의 생활에 대해 이야기할 때가 왔다.',[
 O('서로 동의하여 동거·혼인 생활을 시작한다','함께 생활하는 관계가 되었다.',{mood:10,care:4,money:-2500},{flag:'committed',rel:['partner',12]}),O('현재의 관계를 계속 유지한다','서두르지 않고 관계를 이어 간다.',{mood:5,independence:3},{rel:['partner',7]}),O('서로의 방향을 존중하며 헤어진다','관계는 변했지만 함께한 시간은 남았다.',{mood:-6,stress:5,independence:6},{action:'breakup'})],s=>partner(s)&&!f(s).committed&&s.contacts.partner.bond>=58,0),
 V('love_conflict',20,95,10,'home','서로 다른 하루','함께 이야기할 때마다 일정이나 생활 방식에서 의견 차이가 생긴다. 어느 쪽의 사정도 단순하지 않다.',[
 O('상대의 입장을 듣고 합의를 시도한다','갈등을 완전히 없애지는 못해도 소통을 이어 갔다.',{care:6,stress:-5},{rel:['partner',10]}),O('각자 생각할 시간을 갖는다','감정적인 부담을 줄였다.',{stress:-7,independence:4},{rel:['partner',2]}),O('서로 동의하여 관계를 정리한다','헤어짐의 아쉬움과 새로운 일상이 시작된다.',{mood:-9,stress:5,independence:6},{action:'breakup'})],partner,6),
 V('family_child',24,52,11,'home','새로운 가족의 가능성','함께 생활하는 상대와 가족의 미래를 이야기한다. 자녀를 맞이하는 삶과 그렇지 않은 삶을 모두 진지하게 생각한다.',[
 O('합의하여 자녀를 맞이한다','돌봄이 필요한 새로운 가족과 생활을 시작했다.',{mood:9,care:7,money:-4500,stress:7},{contact:'child',rel:['child',12],flag:'parent'}),O('지금의 가족 형태를 유지한다','현재의 관계와 생활을 소중히 하기로 했다.',{mood:5,stress:-4},{flag:'familyChoice',rel:['partner',5]}),O('아직은 결정하지 않는다','서로의 선택을 존중하며 시간을 갖기로 했다.',{stress:-3},{rel:['partner',4]})],s=>partner(s)&&f(s).committed&&!child(s)&&!f(s).parent&&!f(s).familyChoice),
 V('child_school',28,78,12,'school','아이의 첫 학교생활','함께 살아가는 아이가 새로운 환경에 적응한다. 보호자로서 어떤 지원이 필요한지 고민한다.',[
 O('아이의 이야기를 충분히 듣는다','아이와 신뢰를 쌓았다.',{care:6,mood:4},{rel:['child',12]}),O('학습과 취미를 지원한다','아이가 관심 있는 활동을 경험했다.',{money:-1800,mood:3},{rel:['child',8]}),O('아이의 자율성을 존중한다','스스로 선택할 수 있는 여유를 주었다.',{care:4,independence:3},{rel:['child',6]})],s=>child(s)&&s.age-s.contacts.child.joinedAge>=6&&s.age-s.contacts.child.joinedAge<=17,5),
 V('child_adult',40,90,12,'home','아이가 자신의 생활을 꾸리다','오랫동안 함께한 자녀가 이제 스스로 선택한 일상과 관계를 만들어 간다.',[
 O('새로운 생활을 응원한다','서로의 관계가 한 단계 변했다.',{mood:6,care:5},{rel:['child',10]}),O('필요할 때 도움을 주기로 한다','자녀의 독립과 관계를 모두 존중했다.',{care:6,money:-2500},{rel:['child',7]}),O('자신의 시간을 다시 발견한다','이전과 다른 생활 리듬을 만들었다.',{mood:5,stress:-7})],s=>child(s)&&s.age-s.contacts.child.joinedAge>=18),
 V('guardian_visit',18,92,9,'home','오래된 집에 들르다','예전에 함께 살았던 보호자를 만난다. 나이 든 모습과 익숙한 생활 습관이 눈에 들어온다.',[
 O('함께 식사하고 이야기한다','오래된 기억을 나눴다.',{mood:6,care:5},{rel:['guardian',10]}),O('필요한 생활 지원을 묻는다','상대의 상황을 존중하며 도움을 생각했다.',{care:6,money:-800},{rel:['guardian',6]}),O('서로의 생활을 존중한다','짧은 인사를 나누고 돌아왔다.',{stress:-3},{rel:['guardian',3]})],guardian,6),
 V('guardian_aging',35,95,13,'hospital','보호자의 건강','오랫동안 돌봐 주었던 사람이 예전보다 자주 병원을 찾는다. 이제 서로의 역할이 달라지고 있다.',[
 O('가능한 시간에 함께한다','오래된 관계를 다시 돌보았다.',{care:8,stress:3},{rel:['guardian',10]}),O('관련 지원을 함께 알아본다','함께 이용할 수 있는 도움을 확인했다.',{learn:4,care:5,money:-1000},{rel:['guardian',5]}),O('자신도 감당할 수 있는 범위를 정한다','지속 가능한 돌봄을 고민했다.',{health:4,stress:-5,care:3})],guardian,7),
 V('housing',22,70,10,'home','주거 계약','지금 사는 곳의 계약을 갱신할 때가 왔다. 가까운 생활시설, 비용, 직장과의 거리 모두 중요하다.',[
 O('지금의 집을 유지한다','익숙한 생활권을 지켰다.',{mood:4,stress:-3,money:-500}),O('더 저렴한 주거지를 알아본다','생활비를 줄이기 위한 선택지를 살폈다.',{independence:3},{action:'moveCheap'}),O('다른 동네로 이사한다','새 생활권에서 일상을 시작했다.',{mood:4,money:-2000,stress:3},{action:'moveAdult'})],null,6),
 V('home_buy',28,68,8,'home','내 집을 마련할 기회','오랜 기간 저축해 왔다면 장기적인 거주 계획을 생각할 수 있다. 게임 내 주거 비용은 가상의 설정 수치다.',[
 O('주택 마련에 자금을 사용한다','새로운 주거 기반을 마련했다.',{money:-65000,mood:10,stress:-7},{flag:'homeowner',housing:'자가 주택',when:s=>s.money>=65000}),O('현재 임대 생활을 유지한다','유동 자금을 남겨 두었다.',{mood:3,stress:-3}),O('저축 목표를 다시 정한다','장기 생활을 위한 계획을 만들었다.',{independence:5,stress:-3})],s=>!f(s).homeowner&&s.money>=42000),
 V('housing_repairs',25,95,8,'home','오래된 집의 수리','주거시설의 일부가 고장났다. 익숙한 생활을 유지하려면 비용과 시간이 필요하다.',[
 O('정식 수리 서비스를 이용한다','생활환경이 개선되었다.',{money:-900,mood:5,health:3}),O('관리 담당자와 일정을 조율한다','필요한 수리를 합리적인 범위에서 요청했다.',{money:-350,skill:3,stress:-2}),O('우선순위를 정하고 조금씩 해결한다','생활 부담을 분산했다.',{money:-200,stress:3})],null,7),
 V('money_budget',18,98,9,'home','가계부의 숫자','한 해의 지출을 돌아본다. 소소한 즐거움과 장기적인 저축 사이에서 어떤 선택을 할까?',[
 O('생활비를 정리하고 저축한다','지출을 줄이고 비상자금을 확보했다.',{money:1600,independence:3,mood:-1}),O('필요한 취미와 휴식을 챙긴다','일상에 즐거움이 늘었다.',{money:-700,mood:7,stress:-5}),O('친구나 가족과 함께 시간을 보낸다','돈으로만 계산하기 어려운 시간을 보냈다.',{money:-450,mood:5,care:3},{rel:['friend',4]})],null,5),
 V('money_emergency',19,98,8,'home','예상하지 못한 지출','생활시설이나 일상에 필요한 물건에 추가 비용이 발생했다. 이번 해 예산을 다시 생각한다.',[
 O('비상자금에서 지출한다','필요한 비용을 처리했다.',{money:-2200,stress:2}),O('관련 지원과 대안을 알아본다','부담을 줄일 방법을 찾았다.',{money:-900,learn:3,stress:3}),O('지출을 나누어 처리한다','당장의 부담을 줄였지만 시간이 더 필요했다.',{money:-650,stress:5})],null,6),
 V('money_windfall',20,85,4,'office','뜻밖의 수입','오래전에 맡았던 일의 추가 보상 또는 정산금이 들어왔다. 크지는 않지만 생활에는 도움이 된다.',[
 O('저축으로 남긴다','앞으로 사용할 비상자금을 확보했다.',{money:4000,stress:-4}),O('필요한 교육에 사용한다','새로운 기회를 만들었다.',{money:1600,learn:7,skill:3}),O('소중한 사람과 기쁨을 나눈다','따뜻한 시간을 만들었다.',{money:2300,mood:7,care:4})],null,9),
 V('community',18,98,9,'park','동네의 작은 모임','지역 사람들이 공원과 공공시설을 더 편안하게 이용할 방법을 이야기한다.',[
 O('의견을 나눈다','지역과 연결되는 경험을 했다.',{care:5,rep:4,mood:3}),O('기록과 준비를 돕는다','작은 활동의 중요성을 알았다.',{skill:5,care:4}),O('조용히 구경한다','동네의 모습을 더 알게 되었다.',{mood:4,stress:-3})],null,6),
 V('travel',22,82,8,'station','도시의 다른 얼굴','다른 생활권을 방문할 여유가 생겼다. 평소의 장소에서 멀어지니 익숙한 도시도 새롭게 보인다.',[
 O('공원과 문화시설을 둘러본다','일상에서 새로운 즐거움을 찾았다.',{money:-400,mood:8,stress:-6}),O('친구와 함께 시간을 보낸다','같은 풍경을 다른 사람과 나눴다.',{money:-700,mood:7},{contact:'friend',rel:['friend',7]}),O('비용을 아끼고 가까운 동네를 걷는다','무리 없이 여유를 찾았다.',{mood:4,health:3})],null,6),
 V('city_library',18,99,8,'library','도서관의 조용한 오후','도시의 오래된 기록과 새로운 책을 둘러본다. 일상의 속도를 잠시 늦출 수 있는 장소다.',[
 O('사이킥 시대의 역사 기록을 읽는다','세계에 대한 이해가 깊어졌다.',{learn:7,mood:3}),O('좋아하는 분야의 책을 읽는다','자신의 관심사를 계속 돌봤다.',{learn:5,stress:-5,mood:3}),O('그저 조용한 공간에서 쉬어 간다','평온한 오후를 보냈다.',{health:3,stress:-7})],null,5),
 V('city_tech',19,90,8,'shop','생활 속 신기술','새로운 생활 보조 기술을 소개하는 상점이 있다. 실제로 필요할지, 지금 쓰는 것으로 충분할지 생각한다.',[
 O('필요한 제품을 비교해 구입한다','생활의 편의가 조금 늘었다.',{money:-1100,skill:4,mood:3}),O('공공 서비스와 기존 제품을 이용한다','지출을 아끼면서 생활을 유지했다.',{learn:4,money:400}),O('기술 자료만 살펴본다','미래의 생활에 대한 관심이 생겼다.',{learn:5})],null,6),
 V('health_check',18,100,12,'hospital','건강검진','정기검진 시기가 돌아왔다. 바쁜 생활 속에서 몸의 상태를 돌아볼 기회다.',[
 O('검진과 필요한 상담을 받는다','상태를 확인하고 생활습관을 조정했다.',{money:-550,health:10,stress:-4}),O('가벼운 생활습관 개선부터 시작한다','일상적인 운동과 휴식을 늘렸다.',{health:6,stress:-5}),O('이번에는 일정을 미룬다','다른 일은 마쳤지만 건강 관리가 늦어졌다.',{health:-3,stress:2})],null,5),
 V('health_fatigue',18,100,11,'home','몸이 보내는 신호','최근 쉽게 지치고 일상 활동에 부담을 느낀다. 생활의 속도를 바꿀 필요가 있다.',[
 O('전문적인 진료를 받는다','필요한 상담과 치료를 받았다.',{money:-900,health:11,stress:-7}),O('휴식 일정을 마련한다','일과 생활의 부담을 줄였다.',{health:7,stress:-10,mood:3}),O('아직은 평소대로 지낸다','피로가 지속되었다.',{health:-6,stress:6})],s=>s.health<72||s.stress>63,4),
 V('health_activity',18,100,9,'park','몸을 움직이는 시간','가까운 공원이나 생활시설에서 무리하지 않는 활동을 할 기회가 생겼다.',[
 O('규칙적인 산책을 시작한다','생활 리듬이 개선되었다.',{health:6,mood:5,stress:-5},{flag:'activeLife'}),O('전문가의 생활 지도를 받는다','자신에게 맞는 활동을 찾았다.',{money:-350,health:8,learn:2}),O('휴식을 충분히 취한다','오늘은 몸의 상태를 존중했다.',{health:4,stress:-5})],null,5),
 V('health_longterm',35,100,12,'hospital','지속적인 건강 관리','검진에서 장기적인 관찰이 필요한 상태가 확인됐다. 일상과 치료를 함께 조율해야 한다.',[
 O('정기 진료와 생활 조정을 한다','장기 관리 계획을 마련했다.',{money:-1700,health:12,stress:-4},{flag:'healthPlan'}),O('보호자나 친구에게 도움을 요청한다','부담을 함께 나눴다.',{health:7,mood:6,care:3},{contact:'friend',rel:['friend',7],flag:'healthPlan'}),O('가능한 부담부터 줄인다','생활 리듬을 조정했다.',{health:5,stress:-7})],s=>s.health<65,7),
 V('stress_help',18,99,10,'hospital','마음의 여유가 필요하다','요즘 즐겁던 일도 버겁게 느껴진다. 혼자서 모든 부담을 감당할 필요는 없다.',[
 O('상담과 휴식의 기회를 마련한다','지금의 어려움을 이야기하고 도움을 받았다.',{money:-400,stress:-16,health:5,mood:7}),O('신뢰하는 사람과 시간을 보낸다','부담을 나누는 경험을 했다.',{stress:-10,mood:6},{contact:'friend',rel:['friend',7]}),O('일정에서 쉬는 시간을 확보한다','무리한 일정을 줄였다.',{stress:-12,health:4})],s=>s.stress>=62,4),
 V('retirement',60,78,26,'home','다음 생활의 시작','오랜 경력의 다음 단계를 생각할 때가 왔다. 계속 일하거나 휴식과 다른 생활을 선택할 수 있다.',[
 O('퇴직하고 새로운 일상을 시작한다','정기적인 일을 마치고 은퇴 생활을 시작했다.',{stress:-12,mood:8,health:4},{action:'retire'}),O('가능한 범위에서 계속 일한다','경험을 살려 일하며 생활을 유지했다.',{skill:5,rep:3,stress:4}),O('다른 진로를 알아본다','일하는 방식을 바꾸려 한다.',{independence:4,stress:-3},{flag:'jobSearch'})],working,3),
 V('retired_hobby',60,105,13,'park','오래된 취미','예전에 좋아했지만 바빠서 하지 못한 일을 다시 시작할 시간이 생겼다.',[
 O('책과 창작에 시간을 보낸다','새로운 관심과 즐거움을 발견했다.',{learn:5,mood:9,stress:-5}),O('동네 활동에 참여한다','주변 사람들과 연결되는 생활을 만들었다.',{care:5,mood:7,rep:3}),O('규칙적으로 쉬고 산책한다','편안한 하루를 꾸렸다.',{health:7,mood:5,stress:-5})],s=>s.retired||s.age>=70,4),
 V('retired_mentor',55,103,11,'library','경험을 묻는 사람','젊은 사람이 네가 지나온 일을 궁금해한다. 오래 쌓은 경험 중 무엇을 남길지 고민한다.',[
 O('자신의 경험을 솔직히 나눈다','실패와 배움을 함께 전했다.',{rep:5,care:6,mood:4}),O('기록과 자료를 남긴다','삶의 일부를 정리했다.',{learn:4,skill:4,mood:5},{flag:'memoir'}),O('상대의 생각부터 듣는다','다른 세대와 대화하는 즐거움을 느꼈다.',{care:6,stress:-3})],null,6),
 V('old_memory',65,105,12,'home','오래된 사진','오래전에 찍은 사진을 발견한다. 지금의 모습과 달라도 당시의 기억은 생생하다.',[
 O('가까운 사람과 추억을 나눈다','함께 시간을 돌아보았다.',{mood:8,care:5},{rel:['friend',6]}),O('자신의 기록을 남긴다','지나온 삶의 선택들을 정리했다.',{mood:6,learn:4},{flag:'memoir'}),O('오늘의 일상을 더 소중히 한다','현재의 작은 즐거움을 찾았다.',{health:3,mood:6,stress:-4})],null,5),
 V('old_home',68,105,13,'home','익숙한 집의 변화','예전과 같은 생활이 조금 힘들어졌다. 집의 환경과 주변의 지원을 다시 생각해 본다.',[
 O('필요한 생활 편의를 개선한다','집을 더 편안하게 만들었다.',{money:-2000,health:7,mood:5}),O('주변 사람에게 도움을 요청한다','혼자 감당하지 않는 생활을 선택했다.',{health:5,care:4,stress:-5},{contact:'friend',rel:['friend',6]}),O('가벼운 활동과 휴식을 유지한다','자신의 속도를 존중했다.',{health:5,mood:5})],null,5),
 V('old_legacy',72,108,9,'library','무엇을 남길까','더 많은 자산이나 직함보다 어떤 기억이 남을지 생각하게 된다.',[
 O('가족과 친구에게 편지를 남긴다','말하지 못했던 마음을 전했다.',{mood:8,care:5},{flag:'legacy',rel:['friend',6]}),O('기록과 경험을 정리한다','다음 세대에 남길 자료를 만들었다.',{learn:5,rep:4,mood:5},{flag:'memoir'}),O('남은 하루를 편안하게 보낸다','오늘의 생활 자체를 소중히 했다.',{mood:7,stress:-6})],null,6),
 // Additional world / life scenes.
 V('news_blackout',1,99,90,'city','꺼진 도시의 불빛','2085년의 정전 사태가 일상에 영향을 미쳤다. 소식은 계속 바뀌고, 사람들은 서로의 안부를 확인한다.',[
 O('가족이나 가까운 사람의 안부를 확인한다','서로의 존재를 확인하며 마음을 나눴다.',{care:5,mood:2,stress:3},{rel:['guardian',5]}),O('공식 안내와 지원 정보를 확인한다','불확실한 상황에서 필요한 정보를 얻었다.',{learn:4,stress:-2}),O('안정을 되찾는 일상을 기다린다','생활의 리듬을 조금씩 회복했다.',{stress:-4,health:2})],s=>s.year===2085),
 V('news_control',1,99,80,'city','2086년, 다시 읽는 뉴스','정전 책임에 대한 조사가 이어지고 네메시스가 공개적으로 등장했다. 도시의 일상에는 서로 다른 이야기와 의견이 흐른다.',[
 O('공개된 기록을 읽어 본다','확인된 사실과 추측을 구분하려 했다.',{learn:5,stress:1}),O('가까운 사람과 이야기한다','서로의 관점을 이해하는 계기가 되었다.',{care:4,mood:3}),O('생활을 이어 가는 데 집중한다','당장의 일상을 소중히 했다.',{mood:4,stress:-4})],s=>s.year===2086),
 V('future_city_festival',7,105,8,'city','도시의 축제','가상의 미래, 중심가에서 작은 문화 행사가 열린다. 다양한 직업과 생활권의 시민이 함께 모인다.',[
 O('새로운 공연을 즐긴다','새로운 취향을 발견했다.',{mood:8,stress:-5}),O('가까운 사람과 함께 간다','함께 기억할 장면이 생겼다.',{mood:6},{contact:'friend',rel:['friend',7]}),O('행사에 참여하는 사람들을 관찰한다','도시의 다양한 생활을 이해했다.',{learn:4,care:4})],s=>s.year>2086,6),
 V('future_transit',12,100,8,'station','달라진 통근길','가상의 미래, 이용하던 교통시설의 운행 방식이 바뀌었다. 새로운 경로가 생활에 영향을 준다.',[
 O('새로운 생활 경로에 적응한다','조금 더 편한 일상에 익숙해졌다.',{skill:4,stress:-3}),O('통근 시간에 책을 읽는다','이동 시간이 배움의 시간이 되었다.',{learn:5,mood:3}),O('가까운 시설을 더 이용한다','동네의 새로운 모습을 발견했다.',{mood:4,care:2})],s=>s.year>2086,7),
 V('future_neighborhood',18,100,9,'home','생활권의 변화','가상의 미래, 익숙한 상점이 문을 닫고 새로운 시설이 생긴다. 도시는 한 사람의 기억보다 빠르게 바뀌는 듯하다.',[
 O('오래된 가게의 사람에게 인사한다','관계가 장소만으로 끝나지 않는다는 것을 느꼈다.',{care:6,mood:4}),O('새로운 공간을 둘러본다','새로운 생활 가능성을 발견했다.',{mood:5,learn:3}),O('기록을 남긴다','이전의 생활권을 기억하기로 했다.',{learn:4,mood:4},{flag:'memoir'})],s=>s.year>2086,6),
 V('future_infrastructure',18,98,7,'city','도시 기반시설에 대한 논의','가상의 미래, 거주 시설과 공공 서비스를 개선하자는 이야기가 지역에서 나오고 있다.',[
 O('생활에서 느낀 의견을 전한다','시민의 관점에서 문제를 설명했다.',{rep:4,care:4}),O('자료를 확인하고 생각한다','공공서비스에 대한 이해가 늘었다.',{learn:5}),O('일상의 작은 변화부터 시작한다','자신의 생활을 개선했다.',{mood:4,health:3})],s=>s.year>2086,7),
 V('under_visit',18,85,7,'under','지하 상가의 낮','언더시티 인접의 공개 상가에서 여러 생활을 꾸리는 사람들을 만난다. 지상과 다른 공간의 리듬이 느껴진다.',[
 O('작은 상점을 둘러본다','다른 생활권의 일상을 보았다.',{mood:4,learn:4}),O('상인과 이야기를 나눈다','서로의 생활 사정을 이해했다.',{care:5,rep:2}),O('지상의 익숙한 생활로 돌아온다','평소의 공간에서 안정을 느꼈다.',{stress:-4})],s=>s.year>=2081,7),
 V('outer_resident',18,90,7,'outer','외곽의 이웃','봉쇄구역 바깥이 아닌 인접 민간 생활권에서 이주와 통행에 관한 이야기를 듣는다.',[
 O('이웃의 경험을 듣는다','도시의 변화가 사람에게 남긴 흔적을 알았다.',{care:6,learn:3}),O('공개 행정 안내를 확인한다','생활에 필요한 정보를 얻었다.',{learn:5,stress:-2}),O('현재의 일상을 정리한다','안정적인 생활을 유지한다.',{health:3,stress:-4})],s=>s.year>=2083,8)
];

// Long-term callbacks: eligibility depends on earlier choices, relationships, work, health and place.
events.push(
 V('robot_child_return',11,25,13,'lab','낡은 장난감에서 시작된 호기심','어릴 때 가지고 놀던 로봇이 떠오른다. 이번에는 단순한 장난감이 아니라 실제 생활 보조 기술을 배울 수 있는 기회다.',[
 O('기술 관련 수업을 찾아본다','오래된 관심이 새로운 전문성으로 이어졌다.',{learn:8,skill:8},{flag:'technicalPortfolio'}),O('친구와 작은 창작 활동을 한다','즐거운 경험을 함께 만들었다.',{skill:5,mood:6},{contact:'friend',rel:['friend',6]}),O('예전 물건을 추억으로 간직한다','관심사가 변하는 것도 자연스러운 일이었다.',{mood:5,stress:-3})],s=>f(s).robotInterest),
 V('research_callback',14,36,12,'library','처음 읽었던 기록','어릴 적 사이킥의 역사를 궁금해했던 기억이 떠오른다. 자료를 이해할 수 있게 된 지금, 당시와는 다른 질문이 생긴다.',[
 O('공개된 학술 기록을 정리한다','관심이 학업의 방향으로 자리 잡았다.',{learn:10,skill:3},{flag:'researchPortfolio'}),O('환자와 연구 윤리의 관계를 공부한다','지식뿐 아니라 사람을 보는 관점이 넓어졌다.',{learn:6,care:6},{flag:'careInterest'}),O('현재의 관심 분야를 우선한다','과거에 좋아했던 것이 반드시 평생의 진로일 필요는 없었다.',{independence:5,mood:3})],s=>f(s).researchInterest),
 V('hero_callback',15,35,12,'force','그때 꿈꿨던 히어로','어린 시절 좋아했던 히어로의 공개 기록을 다시 찾아본다. 지금은 대중이 보는 모습 뒤의 책임과 생활도 조금 이해할 수 있다.',[
 O('공인 활동과 지원 직무를 알아본다','현실적인 진로를 탐색했다.',{skill:6,learn:5},{flag:'heroInterest'}),O('언론과 대중의 관계에 관심을 갖는다','보도와 이미지에 대한 관심이 구체화되었다.',{learn:7,rep:3},{flag:'mediaInterest'}),O('좋아했던 기억으로 남겨 둔다','직업과 존경하는 사람을 구별했다.',{mood:5,independence:3})],s=>f(s).heroInterest&&s.year>=2076),
 V('art_callback',16,42,13,'velvet','작은 무대에서 배운 것','예전에 경험한 학교 공연과 창작 활동이 생각난다. 좋아하는 일을 일로 삼을 수 있을지 고민한다.',[
 O('작은 창작 프로젝트를 완성한다','작업 기록과 실무 경험을 쌓았다.',{skill:10,rep:4,stress:2},{flag:'artPortfolio'}),O('공연과 문화에 관심을 계속 둔다','취향을 오래 유지하는 기쁨을 느꼈다.',{mood:8,skill:4}),O('좋아하는 일과 직업을 분리한다','부담 없는 취미로 남겨 두었다.',{stress:-7,mood:5})],s=>f(s).artInterest),
 V('mentor_callback',18,58,12,'cafe','오랜 조언자의 근황','예전에 네 관심사를 물어보았던 사람이 지금의 생활은 어떤지 궁금해한다. 그때의 말이 아직 기억에 남아 있다.',[
 O('지난 선택과 현재 고민을 이야기한다','오랜 조언자와 새로운 대화를 나눴다.',{learn:7,mood:4},{rel:['mentor',10]}),O('다른 사람을 도울 방법도 생각한다','받았던 도움을 떠올렸다.',{care:7,rep:3},{flag:'mentorLegacy'}),O('감사 인사를 남긴다','관계의 소중함을 표현했다.',{mood:6},{rel:['mentor',7]})],s=>s.contacts.mentor?.alive&&s.age-s.contacts.mentor.joinedAge>=4,7),
 V('first_friend_reunion',20,98,15,'station','오래된 이름을 다시 만나다','어린 시절을 함께 보낸 친구와 시간이 흘러 다시 만난다. 둘 다 예전과는 다른 생활을 하고 있다.',[
 O('오래전 이야기부터 나눈다','시간이 지나도 이어지는 관계를 확인했다.',{mood:9,care:3},{rel:['friend',12]}),O('지금의 삶을 서로 소개한다','과거보다 현재의 서로를 알아갔다.',{mood:6,learn:3},{rel:['friend',8]}),O('짧은 인사로 기억을 간직한다','억지로 예전의 관계를 되살리지 않았다.',{mood:4,independence:4})],s=>friend(s)&&s.contacts.friend.joinedAge<18&&s.age-s.contacts.friend.joinedAge>=8),
 V('childhood_home',23,95,10,'home','처음 살던 동네','어린 시절의 거주지를 오랜만에 찾아간다. 과거의 기억 속 장소와 현재의 풍경에는 차이가 있다.',[
 O('익숙한 장소를 걸어 본다','오래된 기억을 다시 만났다.',{mood:7,stress:-5}),O('예전의 이웃과 인사한다','과거와 현재의 생활이 연결되었다.',{care:5,mood:5},{contact:'friend',rel:['friend',4]}),O('바뀐 도시의 모습을 기록한다','한 사람의 생애와 도시의 변화를 함께 생각했다.',{learn:5,mood:4},{flag:'memoir'})],s=>s.district!==s.birthDistrict,9),
 V('sibling_adult',18,90,11,'home','서로 다른 형제의 삶','같은 집에서 자랐던 형제·자매도 이제 각자의 생활을 꾸린다. 공통의 기억이 있지만 현재의 사정은 다르다.',[
 O('함께 식사하며 근황을 나눈다','가족과 가까운 관계를 유지했다.',{mood:6,care:4},{rel:['sibling',10]}),O('서로의 선택을 존중한다','각자의 생활에 필요한 거리를 정했다.',{care:4,independence:4},{rel:['sibling',6]}),O('필요할 때 연락할 수 있도록 한다','부담 없이 관계를 이어 갔다.',{stress:-3},{rel:['sibling',3]})],s=>s.contacts.sibling?.alive,7),
 V('education_second_chance',24,62,12,'school','늦게 찾아온 배움','예전에 학업을 계속하지 못했던 이유를 떠올린다. 지금의 삶과 병행할 수 있는 교육 기회가 생겼다.',[
 O('전문 교육을 시작한다','자신의 경험을 바탕으로 공부했다.',{learn:12,skill:4,money:-1800,stress:3},{education:'advanced',flag:'returnStudy'}),O('짧은 강의부터 듣는다','일상을 유지하면서 배움을 넓혔다.',{learn:7,money:-500}),O('이미 쌓은 경험을 소중히 한다','과거의 선택을 단순한 실패로 여기지 않았다.',{mood:6,independence:3})],s=>['work','gap','certified'].includes(s.education),8),
 V('portfolio_offer',21,62,12,'office','오래 쌓아온 작업 기록','그동안의 공부와 창작, 기술 경험을 정리한 자료에 관심을 보이는 사람이 있다. 경험을 어떻게 활용할지 생각한다.',[
 O('새로운 진로에 지원한다','축적한 경험을 다음 경력으로 연결하려 했다.',{skill:7,rep:4},{flag:'jobSearch'}),O('기존 분야에서 전문성을 키운다','현재의 활동을 더 발전시켰다.',{skill:9,learn:3}),O('작업 기록을 개인적으로 보관한다','그동안의 배움 자체를 소중히 했다.',{mood:5,stress:-4})],s=>f(s).technicalPortfolio||f(s).researchPortfolio||f(s).artPortfolio,6),
 V('power_record',18,92,13,'hospital','발현 이후의 기록','각성 이후의 변화와 일상생활을 비교할 수 있을 만큼 시간이 흘렀다. 초기와 현재의 자신은 같지 않다.',[
 O('전문가와 변화를 정리한다','능력과 건강에 대한 이해를 넓혔다.',{powerSkill:9,learn:5,health:4}),O('생활을 함께한 사람과 이야기한다','능력 외의 자신도 중요하다고 느꼈다.',{mood:7,care:3},{contact:'friend',rel:['friend',6]}),O('자신의 경험을 글로 남긴다','장기간의 변화를 기록했다.',{learn:6,powerSkill:4},{flag:'memoir'})],s=>s.kind==='awakened'&&s.age-(f(s).manifestedAge||0)>=3,6),
 V('rehab_callback',18,98,14,'hospital','처음과 달라진 일상','재활이나 생활 적응을 시작한 뒤 익숙한 활동을 다시 할 수 있게 되었다. 달라진 몸이 삶의 전부는 아니다.',[
 O('자신에게 맞는 생활을 계속 꾸린다','독립적인 일상을 넓혀 갔다.',{health:7,skill:5,independence:4}),O('비슷한 경험을 가진 사람의 이야기를 듣는다','다양한 적응 방식과 생활을 알게 되었다.',{care:7,mood:5},{contact:'friend',rel:['friend',5]}),O('전문적인 지원을 계속 이용한다','장기적인 건강 관리를 유지했다.',{health:9,money:-600,stress:-4})],s=>s.kind==='mutant'&&f(s).rehab,6),
 V('mutant_career_life',18,75,12,'office','직업과 변화된 신체','일상적인 직업 생활에서 신체에 맞는 환경을 마련하는 문제를 고민한다. 능력과 외형만으로 직업이 결정되지는 않는다.',[
 O('업무 환경과 지원을 상담한다','자신에게 필요한 업무 조건을 설명했다.',{health:5,rep:4,skill:3}),O('다른 직업 분야를 살핀다','생활에 맞는 새로운 가능성을 찾았다.',{learn:5,independence:4},{flag:'jobSearch'}),O('현재의 일을 이어 간다','익숙한 분야에서 경험을 쌓았다.',{skill:6,mood:3})],s=>s.kind==='mutant'&&working(s),5),
 V('high_reputation',30,85,10,'media','이름보다 오래 남는 것','오랜 활동 때문에 여러 사람이 네 경험을 궁금해한다. 주목받는 일이 반드시 자신의 목표였던 것은 아니다.',[
 O('함께 일한 사람의 이야기도 전한다','개인의 성과를 넘어 관계와 팀을 돌아봤다.',{care:6,rep:5}),O('일과 삶의 경험을 기록한다','오랜 경력을 정리할 기회가 생겼다.',{learn:5,rep:4},{flag:'memoir'}),O('사적인 시간을 지킨다','필요한 거리와 생활의 균형을 유지했다.',{independence:6,stress:-6})],s=>s.rep>=75,6),
 V('career_anniversary',28,76,15,'office','오랫동안 이어온 일','한 직업에 오래 몸담았다는 사실을 새삼 실감한다. 처음 배웠던 일과 현재의 책임은 많이 달라졌다.',[
 O('신입에게 경험을 전한다','일의 경험이 새로운 세대로 이어졌다.',{care:6,skill:5,rep:4},{flag:'mentorLegacy'}),O('자신이 개선해 온 과정을 정리한다','전문성에 대한 자신감을 얻었다.',{learn:5,rep:7}),O('휴식과 개인 생활을 되찾는다','직업과 별개의 자신을 돌봤다.',{health:6,mood:6,stress:-7})],s=>working(s)&&s.jobYears>=10,10),
 V('career_transition',32,75,11,'home','이전 직업에서 남은 것','여러 직업을 경험하고 보니 같은 도시에서도 사람들의 생활이 얼마나 다른지 이해하게 되었다.',[
 O('예전 동료에게 안부를 전한다','경력의 변화가 모든 인연을 끊지는 않았다.',{mood:6,care:3},{rel:['colleague',6]}),O('경험을 다음 업무에 적용한다','다양한 직업에서 배운 능력이 연결되었다.',{skill:7,learn:5}),O('지금의 방향을 다시 고민한다','여러 길 중 무엇이 맞는지 돌아봤다.',{independence:5,stress:-4})],s=>Object.keys(s.career).length>=3,8),
 V('independent_project',20,88,10,'home','자신의 이름으로 하는 일','누군가의 요청이나 직함 때문이 아니라 스스로 원하는 작업을 계획한다. 시간과 비용을 어디에 사용할지 정한다.',[
 O('작은 프로젝트를 끝까지 진행한다','자발적인 성과를 만들었다.',{skill:8,learn:3,rep:3,money:-800},{flag:'personalProject'}),O('다른 창작자와 협력한다','독립적인 활동에도 관계가 필요함을 알았다.',{skill:5,care:4},{contact:'friend',rel:['friend',5]}),O('일단 충분한 휴식을 확보한다','자기만의 시간을 잃지 않으려 했다.',{mood:6,stress:-7})],s=>s.independence>=67,6),
 V('personal_project_follow',25,94,12,'library','작은 작업의 다음 장','예전에 자신의 이름으로 시작했던 프로젝트가 생각난다. 결과를 남기거나 다른 사람과 공유할 수 있다.',[
 O('기록을 정리해 공개한다','작업을 하나의 성과로 남겼다.',{rep:7,learn:5,skill:3},{flag:'memoir'}),O('소중한 사람에게만 보여 준다','공유할 관계를 스스로 선택했다.',{mood:7,care:3},{rel:['friend',5]}),O('새로운 작업을 시작한다','이전의 경험을 바탕으로 다른 방향을 탐색했다.',{skill:7,independence:4})],s=>f(s).personalProject,7),
 V('homeowner_return',35,105,13,'home','오랫동안 지켜 온 집','직접 마련한 주거 공간에도 세월의 흔적이 남았다. 집은 자산인 동시에 생활의 기억이기도 하다.',[
 O('필요한 부분을 정비한다','앞으로의 생활을 더 편안하게 만들었다.',{money:-3000,health:5,mood:6}),O('가까운 사람을 초대한다','집에 또 하나의 기억을 만들었다.',{money:-300,mood:8},{contact:'friend',rel:['friend',7]}),O('오래된 물건과 기록을 정리한다','지나온 생활을 차분히 돌아봤다.',{mood:6,stress:-5},{flag:'memoir'})],s=>f(s).homeowner,8),
 V('debt_recovery',22,98,14,'home','생활비를 다시 계산하다','쌓여 온 빚과 고정 지출을 확인한다. 갑작스러운 큰 성과보다 지속적인 생활 안정이 필요한 때다.',[
 O('필요한 공공 지원과 상담을 받는다','생활의 부담을 줄일 방법을 찾았다.',{money:2100,learn:3,stress:-6}),O('장기적인 지출을 정리한다','작은 절약을 꾸준히 이어 갔다.',{money:1700,stress:-3,independence:3}),O('현재 가능한 진로를 알아본다','생활을 재정비할 새로운 선택지를 검토했다.',{skill:5,learn:3},{flag:'jobSearch'})],s=>s.money<0,4),
 V('affluence_choice',30,102,10,'city','여유가 생긴 생활','오랜 기간 소득과 저축을 쌓아 생활에 여유가 생겼다. 축적한 자원을 어떻게 사용할지 생각한다.',[
 O('미래의 생활과 건강을 위해 남긴다','안정적인 생활 기반을 더 마련했다.',{money:1200,stress:-5}),O('가까운 사람 또는 공공 활동을 돕는다','자신의 여유를 의미 있는 곳에 사용했다.',{money:-3500,care:8,mood:6,rep:4}),O('오랫동안 꿈꾸던 경험을 한다','돈으로 얻을 수 있는 시간과 경험을 누렸다.',{money:-2500,mood:10,stress:-6})],s=>s.money>=100000,8),
 V('committed_anniversary',28,104,14,'home','오랫동안 함께 살아온 사람','함께 생활하던 사람과 몇 년이 흘렀다. 처음 시작했을 때와는 다른 방식으로 서로를 이해하게 된다.',[
 O('함께 보낸 시간을 기념한다','작은 추억과 현재의 관계를 확인했다.',{money:-350,mood:10},{rel:['partner',10]}),O('앞으로의 생활에 대해 이야기한다','서로의 장기적인 계획을 존중했다.',{care:6,stress:-4},{rel:['partner',8]}),O('평범한 하루를 함께 보낸다','특별하지 않은 시간도 귀중했다.',{mood:6,health:3},{rel:['partner',5]})],s=>partner(s)&&f(s).committed&&s.age-s.contacts.partner.joinedAge>=5,5),
 V('family_choice_return',31,85,10,'park','가족의 여러 형태','예전에 선택한 가족의 모습과 현재의 생활을 돌아본다. 주변의 기대와 자신의 바람이 같을 필요는 없다.',[
 O('지금의 생활을 소중히 한다','자신이 정한 생활의 의미를 확인했다.',{mood:7,independence:4},{rel:['partner',5]}),O('가까운 사람과 앞으로를 논의한다','생활의 방향을 함께 정리했다.',{care:6,stress:-4},{rel:['partner',6]}),O('자신의 시간과 관심사를 넓힌다','가족 외의 삶도 돌봤다.',{learn:5,mood:5})],s=>f(s).familyChoice&&partner(s),8),
 V('former_partner_memory',26,98,9,'cafe','지난 관계의 기억','이전의 관계를 떠올리게 하는 익숙한 장소를 지나간다. 함께한 시간이 끝나도 그것이 의미 없어진 것은 아니다.',[
 O('그 관계에서 배운 것을 생각한다','이전의 경험을 지금의 삶에 연결했다.',{care:5,learn:4,stress:-4}),O('현재의 일상에 집중한다','새로운 시간을 살아가기로 했다.',{mood:5,independence:4}),O('감정을 글로 정리한다','기억과 현재를 차분히 구분했다.',{mood:4,stress:-6},{flag:'memoir'})],s=>s.former.some(c=>c.role==='partner'),8),
 V('parent_child_distance',35,103,12,'home','성인이 된 자녀와의 거리','자녀가 이제 자신의 삶을 계획한다. 도움을 주는 일과 상대의 독립을 존중하는 일은 구별되어야 한다.',[
 O('필요한 때 도움이 되겠다고 전한다','관계를 유지하면서 독립을 존중했다.',{care:7,mood:4},{rel:['child',9]}),O('자신의 새로운 관심사도 찾는다','보호자로서의 삶과 개인의 삶을 함께 돌봤다.',{mood:7,independence:4}),O('서로의 생활에 대해 자주 이야기한다','관계가 일방적인 책임에서 대화로 변했다.',{care:6},{rel:['child',8]})],s=>child(s)&&s.age-s.contacts.child.joinedAge>=18,7),
 V('loss_follow',40,105,12,'memory','남아 있는 일상','세상을 떠난 사람의 물건이나 익숙한 장소가 기억을 불러온다. 상실 이후에도 삶은 조금씩 이어진다.',[
 O('그 사람과의 기억을 글로 남긴다','함께한 시간을 간직했다.',{mood:5,care:5,stress:-5},{flag:'memoir'}),O('가까운 사람과 기억을 나눈다','상실을 혼자 감당하지 않아도 된다는 것을 느꼈다.',{mood:7,stress:-6},{contact:'friend',rel:['friend',6]}),O('오늘의 생활에 집중한다','슬픔을 부정하지 않으면서 현재의 시간을 보냈다.',{health:4,mood:5})],s=>Object.values(s.contacts).some(c=>!c.alive&&s.year-c.lostYear>=1)||s.former.some(c=>!c.alive),7),
 V('retirement_return',68,105,12,'park','일이 끝난 뒤의 직업인','오랜 경력을 마쳤어도 그때 배운 경험과 생각은 남아 있다. 이제 자신이 원하는 방식으로 시간을 사용할 수 있다.',[
 O('젊은 사람에게 경험을 나눈다','경력의 일부가 다른 사람에게 이어졌다.',{care:7,rep:5,mood:5},{flag:'mentorLegacy'}),O('자신만의 일상과 취미를 즐긴다','직업 외의 자신을 새롭게 발견했다.',{mood:9,stress:-6,health:3}),O('생활에 필요한 배움을 이어 간다','나이에 맞는 관심 분야를 찾아 나갔다.',{learn:6,mood:4})],s=>s.retired&&s.yearsWorked>=10,7),
 V('memoir_finish',55,106,14,'memory','한 권의 생애 기록','오랫동안 남겨 둔 기록을 모아 보니 하나의 삶이 보인다. 잘한 선택뿐 아니라 망설였던 순간들도 그 안에 있다.',[
 O('있는 그대로 기록을 남긴다','자신의 삶을 완벽하지 않은 이야기로 간직했다.',{mood:10,learn:4,stress:-7},{flag:'legacy'}),O('소중한 사람과 기록을 나눈다','한 사람의 기억이 다른 사람과 이어졌다.',{care:7,mood:7},{rel:['friend',7],flag:'legacy'}),O('아직 채우지 않은 페이지를 남긴다','앞으로의 삶을 계속 살아가기로 했다.',{mood:6,independence:4})],s=>f(s).memoir&&!f(s).legacy),
 V('residential_market',6,105,8,'shop','시장에 가는 길','생활·주거구역의 작은 가게들이 익숙해진다. 늘 같은 자리에서 인사를 나누는 사람이 있다.',[
 O('동네 사람과 인사를 나눈다','지역 생활의 따뜻함을 느꼈다.',{mood:5,care:3}),O('새로운 음식과 물건을 구경한다','익숙한 장소에서도 흥미로운 것을 발견했다.',{mood:5,learn:2}),O('평소의 생활을 계속한다','부담 없는 하루를 보냈다.',{stress:-4})],s=>s.district==='residential',6),
 V('district_industry',13,92,9,'industry','교대 시간의 풍경','산업·물류구역의 출퇴근 시간이 겹친다. 도시를 유지하는 일에는 눈에 띄지 않는 노동이 많다.',[
 O('직업과 기술에 관한 이야기를 듣는다','실제 노동에 대한 관심이 생겼다.',{skill:5,learn:4}),O('가족이나 이웃의 사정을 듣는다','생활의 리듬을 이해했다.',{care:5,mood:3},{rel:['guardian',4]}),O('자신의 일정을 정리한다','하루의 시간을 효율적으로 사용했다.',{stress:-4})],s=>s.district==='industry',7),
 V('district_tower',14,91,9,'tower','타워 아래에서','업무지구의 거대한 건물 사이에는 회사원과 서비스 직원, 학생과 다양한 시민이 오간다.',[
 O('기술과 제품 전시를 둘러본다','산업의 새로운 관심사를 발견했다.',{learn:5,skill:4},{flag:'robotInterest'}),O('일하는 사람들의 생활을 살핀다','도시의 서로 다른 직업을 이해했다.',{care:5,learn:3}),O('평범한 휴식 시간을 갖는다','거대한 풍경 속에서도 자신의 일상을 지켰다.',{mood:5,stress:-4})],s=>s.district==='enterprise',7),
 V('district_medical',9,101,9,'hospital','연구동과 주거지 사이','어사일럼 인접 생활권에는 의료진과 환자, 가족이 함께 일상을 꾸린다. 매일 보는 풍경에도 저마다 다른 이야기가 있다.',[
 O('공개 보건 프로그램을 이용한다','생활 속 건강 관리를 배웠다.',{health:5,learn:4}),O('환자와 가족의 생활에 관심을 갖는다','변화된 몸으로 살아가는 사람들을 더 이해했다.',{care:6},{flag:'careInterest'}),O('자신의 일상을 이어 간다','평소의 생활에 집중했다.',{mood:4,stress:-3})],s=>s.district==='asylum',7),
 V('district_night',13,90,9,'velvet','낮의 환락가','밤의 화려한 간판과 달리 낮의 벨벳 주변은 출근과 정리, 생활의 시간이다. 도시의 한 구역에도 여러 얼굴이 있다.',[
 O('공연과 문화시설을 알아본다','예술과 공간에 관한 관심을 넓혔다.',{skill:5,mood:5},{flag:'artInterest'}),O('동네의 일상을 관찰한다','화려한 이미지 뒤의 노동을 이해했다.',{care:5,learn:3}),O('조용한 곳에서 시간을 보낸다','낮의 생활을 편안하게 즐겼다.',{mood:5,stress:-4})],s=>s.district==='velvet',7),
 V('district_outer',7,100,10,'outer','봉쇄선 안쪽의 생활','외곽 인접 생활권에도 학교와 상점, 집이 있다. 도심보다 불편한 조건 속에서도 사람들은 생활을 이어 간다.',[
 O('공개 생활 지원 안내를 확인한다','일상에 필요한 지원을 이해했다.',{learn:5,stress:-3}),O('이웃과 생활 경험을 나눈다','지역의 관계가 더 가까워졌다.',{care:5,mood:4},{contact:'friend',rel:['friend',5]}),O('익숙한 일과를 유지한다','평범한 생활을 꾸려 갔다.',{health:3,stress:-3})],s=>s.district==='outer'||s.district==='under',7)
);

// Scenario routes are playable alternate histories, not reservations of official characters.
const scenarios=[
 {id:'ordinary',name:'일반 인생',en:'ORDINARY LIFE',color:'#718e80',year:2086,age:0,sex:null,desc:'출생 환경과 발현 여부는 무작위. 외모를 정하거나 전부 운에 맡길 수 있다.'},
 {id:'history',name:'2052년 · 시대의 증인',en:'THE FIRST AGE',color:'#bca36d',year:2052,age:20,sex:null,desc:'최초 각성부터 광포화 대재난, 연방정부 수립과 크로스 시티 개방, 2086년까지의 연혁을 직접 경험한다. 2052년 출생 또는 당시 스무 살로 시작.'},
 {id:'one',name:'더 원의 삶',en:'THE ONE',color:'#c7d3ae',year:2052,age:20,sex:'여성',birth:2032,desc:'아이(Ai)의 고유 인생. 2032년 탄생 또는 2052년 최초 각성부터 시작한다. 불치병과 에디, 어사일럼 제약의 모델 활동, 불로불사, 마마라는 호칭과 병동 생활을 따라간다. 일반 직업·학업·재산 시스템은 없다.'},
 {id:'omega',name:'오메가의 삶',en:'OMEGA',color:'#a76c79',year:2054,age:0,sex:'남성',desc:'2054년 최초 괴이화 개체의 상태로 시작한다. 검은 비늘과 가시, 인간이었던 기억, 더 원을 향한 분노, 격리와 지하의 삶을 따라간다. 실제 출생 연도·나이는 미공개이며 인간 상태와 일반 직업은 선택할 수 없다.'},
 {id:'angel',name:'배틀 엔젤의 삶',en:'BATTLE ANGEL',color:'#82c7e2',year:2072,age:20,sex:'여성',birth:2052,desc:'원형 인자 계보의 여성 특수전력. 2070년 개발 계획과 2072년 첫 배치, 복무·정체성·복지의 이야기를 경험한다.'},
 {id:'slayer',name:'슬레이어의 삶',en:'SLAYER',color:'#75a8be',year:2079,age:20,sex:'남성',birth:2059,desc:'괴이화된 남성 특수전력의 가상 인생. 2075년 개발 연구와 2079년 정식 편성, 신체 적응과 복무 이후의 삶을 다룬다.'},
 {id:'nemesis',name:'네메시스의 삶',en:'NEMESIS',color:'#dfa44f',year:2086,age:20,sex:null,birth:2066,desc:'2086년 공개 성명을 기점으로 한 신념과 정체성, 과거 인연의 변화. 내부 직위나 공식 조직의 미공개 설정은 확정하지 않는다.'}
];
const routeEvents=[
 V('route_one_illness',6,19,16,'hospital','오래된 두통','어린 시절부터 몸을 괴롭히는 증상 때문에 병원을 자주 찾는다. 아직 누구도 그 원인을 충분히 설명할 수 없다.',[
 O('진료와 생활을 꾸준히 이어간다','불편함 속에서도 자신만의 일상을 지켰다.',{health:5,stress:-5,care:3}),O('병실에서도 좋아하는 것을 찾는다','치료 외의 삶을 소중히 했다.',{mood:8,learn:3}),O('가까운 사람에게 마음을 털어놓는다','혼자 감당하지 않을 관계를 만들었다.',{mood:4,stress:-7},{contact:'friend',rel:['friend',8]})],s=>s.scenario==='one',4),
 V('route_one_first',20,20,100,'awakening','2052 · 최초의 사이킥','스무 살, 설명할 수 없었던 질환과 두통 끝에 염동력이 발현한다. 인류 최초의 사례가 된 너의 삶에 이전과 다른 관심이 쏟아진다.',[
 O('자신의 몸을 이해할 수 있도록 의료진과 협의한다','진료와 자신의 의사를 함께 중요하게 여기기로 했다.',{learn:8,health:5,independence:4},{flag:'oneConsent'}),O('곁에 있는 사람과 평범한 시간을 보낸다','이름보다 사람으로 기억되고 싶었다.',{mood:8,care:4},{contact:'friend',rel:['friend',9]}),O('세상에 자신의 이야기를 직접 전한다','자신의 경험을 타인의 해석에만 맡기지 않았다.',{rep:10,independence:7,stress:4},{flag:'onePublic'})],s=>s.scenario==='one'),
 V('route_one_research',36,36,100,'hospital','2068 · 연구국의 출범','새로 정식 출범한 어사일럼 연구국은 원형 인자의 기원인 네 기록에 관심을 둔다. 세상의 연구 목적과 개인의 생활은 같은 것이 아니다.',[
 O('연구 참여에 대한 조건을 논의한다','자신의 의견을 표현하는 통로를 마련했다.',{independence:8,learn:5,stress:-3},{flag:'oneConsent'}),O('주치의와 개인적인 생활을 이야기한다','환자로서의 생활과 사람으로서의 삶을 구별했다.',{care:6,mood:5},{contact:'mentor',rel:['mentor',8]}),O('대중과의 관계에 관심을 갖는다','최초 각성자라는 정체성을 스스로 해석했다.',{rep:8,independence:5},{flag:'onePublic'})],s=>s.scenario==='one'),
 V('route_one_age',25,110,13,'memory','변하지 않는 얼굴','사진 속 다른 사람은 세월과 함께 달라졌지만 네 얼굴은 여전히 스무 살에 머물러 있다. 시간의 흐름을 모두 같은 방식으로 경험하지 않는다.',[
 O('오래된 인연을 찾아간다','시간과 관계의 의미를 다시 생각했다.',{mood:7,care:5},{contact:'friend',rel:['friend',9]}),O('자신의 이야기를 기록한다','변하지 않는 외모와 달라지는 마음을 남겼다.',{learn:5,mood:5},{flag:'memoir'}),O('현재의 하루에 집중한다','오랜 삶에도 오늘의 기쁨은 필요했다.',{health:4,stress:-8,mood:4})],s=>s.scenario==='one'&&s.kind==='awakened',7),
 V('route_one_mama',42,110,13,'media','마마라는 이름','최초 각성자로서 대중은 너에게 여러 상징과 의미를 붙인다. 사람들의 애정이 언제나 한 사람의 자유를 보장하는 것은 아니다.',[
 O('자신의 생각과 경계를 표현한다','대중적 이미지와 자신의 의사를 분리했다.',{independence:8,rep:4,stress:-3}),O('시민들과 평범한 대화를 나눈다','상징 너머의 인간적인 관계를 만들었다.',{care:6,mood:6,rep:4}),O('당분간 사적인 시간을 지킨다','주목보다 자신의 생활을 우선했다.',{stress:-9,health:4,mood:4})],s=>s.scenario==='one'&&s.year>=2074,5),
 V('route_omega_first',25,25,100,'hospital','2054 · 오메가','원형 인자 이식 실험 이후 이전과 다른 신체 변화가 확인된다. 세계는 이를 최초의 괴이화 사례로 기록한다. 이 분기에서는 자신의 기억과 선택을 유지한다.',[
 O('자신의 신체와 의사를 설명한다','외형과 별개로 스스로를 정의하려 했다.',{independence:9,stress:-3}),O('안전한 생활과 의료 지원을 요구한다','새로운 몸에 맞는 생활을 모색했다.',{health:10,learn:4},{flag:'rehab'}),O('이전의 삶과 관계를 기억한다','사이킥 인자 이전의 자신을 잊지 않았다.',{mood:7,care:5},{flag:'memoir'})],s=>s.scenario==='omega'),
 V('route_omega_identity',26,102,15,'memory','오메가 이전의 이름','최초의 뮤턴트라는 기록은 네 과거 전체를 설명하지 못한다. 오래전의 일상과 지금의 몸 사이에서 자신의 이름을 생각한다.',[
 O('과거의 기억을 기록한다','자신이 살아온 시간의 주도권을 놓지 않았다.',{learn:6,mood:5},{flag:'memoir'}),O('다른 사람과 일상적인 관계를 맺는다','신체의 변화로만 정의되지 않는 관계를 경험했다.',{care:7,mood:6},{contact:'friend',rel:['friend',8]}),O('자신에게 맞는 환경과 거리를 정한다','일상에서 선택권을 되찾았다.',{independence:7,stress:-6})],s=>s.scenario==='omega'&&s.kind==='mutant',6),
 V('route_omega_legacy',50,102,14,'hospital','오메가의 계보','남성 특수전력 연구의 역사에 최초 괴이화 사례가 언급된다. 자신의 몸에 대한 기록과 다른 사람의 삶을 함께 생각하게 된다.',[
 O('사람의 권리와 생활에 관한 의견을 남긴다','개체가 아닌 개인으로 대우받는 일의 의미를 표현했다.',{care:8,rep:4},{flag:'legacy'}),O('과거의 경험을 정리한다','오래된 기억을 스스로 기록했다.',{learn:7,mood:4},{flag:'memoir'}),O('개인적인 생활을 이어간다','역사적 이름과 개인의 일상을 분리했다.',{mood:6,stress:-7})],s=>s.scenario==='omega'&&s.year>=2079),
 V('route_angel_plan',18,18,100,'hospital','2070 · 배틀 엔젤 계획','여성 특수전력의 개발 계획이 승인된다. 이 가상 시나리오의 너는 해당 계보에서 복무하게 될 후보자로 생활과 교육을 시작한다.',[
 O('교육과 지원 조건을 확인한다','미래의 복무와 개인적 필요를 함께 고려했다.',{learn:8,skill:6,care:3}),O('동료 후보자와 인연을 맺는다','앞으로 함께할 사람과 신뢰를 쌓았다.',{mood:6,skill:5},{contact:'colleague',rel:['colleague',8]}),O('스스로 원하는 복무의 의미를 정리한다','개인적 목표를 분명히 했다.',{independence:8,stress:-4})],s=>s.scenario==='angel'),
 V('route_angel_first',20,20,100,'atlas','2072 · 배틀 엔젤의 첫 배치','특수전력의 첫 현장 배치 시점이다. 게임에서는 여성 특수전력의 일원으로 복무를 시작한다. 공식 개별 선점직을 차지하는 것은 아니다.',[
 O('동료와 책임을 나눈다','새로운 복무에서 함께하는 사람을 중요하게 생각했다.',{care:7,skill:6},{contact:'colleague',rel:['colleague',8]}),O('전문성과 건강을 함께 관리한다','오래 지속할 수 있는 복무를 목표로 했다.',{skill:6,health:7,stress:-4}),O('복무 외의 자신의 미래도 생각한다','직함 외의 정체성을 잃지 않기로 했다.',{independence:7,mood:5})],s=>s.scenario==='angel'),
 V('route_slayer_plan',16,16,100,'hospital','2075 · 슬레이어 연구','남성 괴이화의 제어와 복귀를 위한 연구가 시작된다. 이 분기의 너는 자신의 신체 상태와 향후 삶에 대한 선택을 고민한다.',[
 O('재활과 생활 지원에 관심을 둔다','자신에게 필요한 지원을 알아봤다.',{health:8,learn:4},{flag:'rehab'}),O('가까운 사람과 자신의 미래를 이야기한다','변화된 몸과 별개로 관계를 지켜 나갔다.',{care:6,mood:6},{contact:'friend',rel:['friend',8]}),O('전문 교육과 복무 조건을 알아본다','앞으로의 진로를 준비했다.',{learn:7,skill:7})],s=>s.scenario==='slayer'),
 V('route_slayer_first',20,20,100,'atlas','2079 · 슬레이어 정식 편성','괴이화된 남성 특수전력의 정식 편성 시점이다. 게임에서는 자아가 유지된 복무자의 가상 생활을 시작한다.',[
 O('복무와 재활의 균형을 논의한다','신체 상태에 맞는 생활과 책임을 함께 생각했다.',{health:9,stress:-5},{flag:'rehab'}),O('동료와 서로의 경험을 나눈다','개별 인물로서 서로를 알아가기 시작했다.',{care:7,mood:6},{contact:'colleague',rel:['colleague',8]}),O('자신의 역할과 미래를 기록한다','복무 외의 자기 정체성도 중요하게 여겼다.',{independence:7,learn:5},{flag:'memoir'})],s=>s.scenario==='slayer'),
 V('route_special_after',22,100,14,'atlas','코드네임 너머의 생활','특수전력이라는 이름으로 불리는 데 익숙해진다. 하지만 자신의 기억, 취향, 동료와의 관계는 직위로 환원되지 않는다.',[
 O('동료와 복무 밖의 이야기를 나눈다','직함과 별개의 신뢰를 쌓았다.',{care:7,mood:5},{contact:'colleague',rel:['colleague',8]}),O('복지와 재활에 관한 의견을 전달한다','지속 가능한 복무의 의미를 생각했다.',{health:6,stress:-7,rep:3}),O('자신의 다음 삶을 고민한다','소속 이후에도 이어질 삶을 그려 봤다.',{independence:8,learn:4})],s=>['angel','slayer'].includes(s.scenario)&&s.org==='atlas',4),
 V('route_nemesis_first',20,20,100,'city','2086 · 공개 성명','네메시스가 공개적으로 존재를 드러낸 해. 이 가상 인물은 해당 세력과 연결된 삶을 시작하며, 조직이 내세우는 정체성과 개인의 기억 사이에서 자신의 입장을 고민한다.',[
 O('자신이 이 이름과 관계를 맺은 이유를 기록한다','과거와 현재의 동기를 돌아봤다.',{learn:7,independence:6}),O('오래된 인연의 이야기를 듣는다','자신의 정체성만으로 다른 사람을 판단하지 않으려 했다.',{care:7,mood:4},{contact:'friend',rel:['friend',8]}),O('미래의 생활과 소속의 관계를 고민한다','하나의 이름이 삶의 전부인지 생각했다.',{independence:8,stress:-4})],s=>s.scenario==='nemesis'),
 V('route_nemesis_before',12,19,11,'home','아직 이름이 없던 시절','현재의 세계를 이해하는 방식이 조금씩 형성된다. 훗날의 소속이 어린 시절의 모든 선택을 결정할 필요는 없다.',[
 O('서로 다른 관점을 찾아본다','자신의 생각을 보다 복합적으로 이해했다.',{learn:7,care:3}),O('개인적인 관심과 취미를 돌본다','자신만의 생활을 만들어 갔다.',{mood:7,skill:5}),O('가까운 사람의 이야기를 듣는다','한 사람의 과거가 신념보다 복잡하다는 것을 느꼈다.',{care:7},{contact:'friend',rel:['friend',6]})],s=>s.scenario==='nemesis',4)
];
events.push(...routeEvents);
window.CityLifeData={districts,backgrounds,jobs,orgs,powers,mutations,history,names,statLabels,events,scenarios};
})();
