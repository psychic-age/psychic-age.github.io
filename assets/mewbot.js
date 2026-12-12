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
historicalNews.forEach(a=>add(a.id,[a.title,a.deck,[a.publisher,a.byline,a.dateline].filter(Boolean).join(' / '),...a.body]));
if(window.OrganizationArchive)window.OrganizationArchive.ids.forEach(id=>add(id,window.OrganizationArchive.text(id)));
const topics=[{"id":"intro","a":["세계관","입문","처음","정주행","어디부터","읽는 순서","설정 요약"],"answer":"2052년 최초 사이킥 각성으로 시작된 시대입니다. 현재는 2086년으로, 세계연방정부 직할 수도 크로스 시티에 각성자·비각성자·뮤턴트·인공 생명이 공존합니다.","detail":"세계관 개요 → 세계 연혁 → 관심 기관 순으로 열람하시기를 권장합니다.","docs":["overview","history","timeline-news","organizations"]},{"id":"one","a":["더 원","더원","the one","마마","mama","최초 각성자","아이쨩"],"answer":"THE ONE은 2052년 최초 사이킥 각성자이자 모든 사이킥 인자의 유전적 기원입니다. 세간에서는 마마(MAMA)라는 호칭으로 불립니다.","detail":"마마는 유전적 시조라는 뜻이며 각성자 개개인의 실제 어머니라는 의미는 아닙니다.","docs":["special","timeline-news-one","overview"]},{"id":"omega","a":["오메가","omega","최초 뮤턴트","최초 괴이화"],"answer":"OMEGA는 2054년 남성 원형 인자 이식 실험에서 발생한 최초의 뮤턴트입니다. 인간의 골격 및 생리적 구조를 벗어난 변이가 확인되었습니다.","detail":"이후 뮤턴트 연구와 격리 제도, 남성 특수병종 개발에 영향을 끼친 역사적 개체입니다.","docs":["special","timeline-news-omega","timeline-news-slayer"]},{"id":"nemesis","a":["네메시스","nemesis","악의 선포","악 선포","성명 발표","성명 공개"],"answer":"네메시스는 세계연방 사법체계와 포스 공인 히어로 제도를 불신하는 소수 각성자·뮤턴트들의 비인가 자경결사이자 사설 처형조직입니다. 중범죄를 저지른 사이킥 범죄자들을 자체 판단으로 응징하며 즉결 처형까지 불사합니다.","detail":"집행자는 전원 동등한 지위를 지닌 여덟 필두입니다. 면접직이며 프로필 승인 후 선점할 수 있습니다. 정의와 잔혹성이 공존하는 입체적인 안티히어로를 지향합니다.","docs":["nemesis","force","arc"]},{"id":"nemesis-founder","a":["네메시스 창립자","네메시스 창립연도","네메시스 창립 연도","네메시스 수장","네메시스 언제 창립"],"answer":"네메시스의 창립자와 창립 연도는 불명입니다. 집행자 여덟 명은 모두 동등한 지위이며 단원 간 상명하복은 불가합니다.","detail":"각자 독립적인 활동 영역과 처벌 기준을 지니고 필요에 따라 공조합니다. 2086년은 대외적으로 정체를 공개한 해이며 창립 연도와는 구별됩니다.","docs":["nemesis","timeline-news-nemesis-statement"]},{"id":"city","a":["크로스 시티","크로스시티","cross city","인구","수도"],"answer":"크로스 시티는 태평양 연안에 위치한 연방 직할 수도입니다. 일본·중국·미국 공동개발을 거쳐 2074년 개방되었으며, 현재 인구는 약 3,000만 명입니다.","detail":"국가별 지구명은 행정·산업 분류이지 독립 국가나 거주자의 국적 제한을 뜻하지 않습니다.","docs":["timeline-news-city","overview","city"]},{"id":"district","a":["중앙 지구","중앙지구","중앙가","일본 지구","일본지구","중국 지구","중국지구","미국 지구","미국지구","도시 지도","지구별"],"answer":"중앙 지구는 연방 행정과 공공시설, 일본 지구는 방송·상업, 중국 지구는 공업·생명공학, 미국 지구는 금융·군수산업 중심입니다.","detail":"지구명에 따른 국적별 거주 제한은 없습니다. 상세 지도는 별도 문서를 확인해 주십시오.","docs":["timeline-news-city","city","map","timeline-news-construction"]},{"id":"under","a":["언더시티","undercity","지하구역","지하 도시","암시장","맨 이터","맨이터","man eater"],"answer":"언더시티는 여러 지구 아래에 이어진 하층구역의 통칭입니다. 비인가 거주지와 상권, 암시장 등이 혼재하며 맨 이터와 오메가의 서식지가 언급됩니다.","detail":"모든 언더시티 거주민이 범죄자이거나 뮤턴트인 것은 아닙니다.","docs":["timeline-news-under","undercity","timeline-news-arc"]},{"id":"wug","a":["세계연방정부","세계연방","연방정부","world union government","wug"],"answer":"세계연방정부는 2064년 수립되었습니다. 기존 국가들은 연방 행정권역으로 편입되었으며 검역·감염 관리·군사 대응·초상현상 관련 법령이 통합되었습니다.","detail":"2074년 크로스 시티가 직할 수도로 개방되었습니다.","docs":["timeline-news-federation","government","timeline-news-city"]},{"id":"force","a":["포스","force","공인 히어로","히어로 협회","히어로협회","히어로 등록"],"answer":"FORCE는 2076년 설립된 공인 히어로 협회입니다. 공인 자격 관리, 치안·구조·사이킥 범죄 대응 등을 맡으며 미국·중국·일본·유럽 지부가 존재합니다.","detail":"아틀라스와는 별도의 지휘 및 관할 체계를 가집니다. 모든 각성자가 히어로인 것은 아닙니다.","docs":["timeline-news-force","force","timeline-news-hero"]},{"id":"atlas","a":["아틀라스","atlas","특수군","군사기관","대뮤턴트"],"answer":"ATLAS는 2066년 창설된 국제합동 기계화 특수군입니다. 주된 임무는 대규모 괴이 사태와 뮤턴트에 대한 군사적 대응입니다.","detail":"배틀 앤젤과 슬레이어 등의 특수 전력이 존재합니다. 개별 대원의 능력은 서로 다릅니다.","docs":["timeline-news-atlas","atlas","timeline-news-slayer"]},{"id":"asylum","a":["어사일럼","asylum","연구국","연구기관","주치의","의료기관"],"answer":"ASYLUM은 최초 각성자의 치료에 관여한 제약기업에서 출발해 2068년 연방 산하 연구·의료기관으로 개편되었습니다. 사이킥 인자 연구, 임상 치료, 격리 업무 등을 담당합니다.","detail":"더 원의 보호 및 치료를 맡고 있습니다. 비공개 진료·연구 자료는 열람 대상이 아닙니다.","docs":["timeline-news-asylum","asylum","timeline-news-ethics"]},{"id":"arc","a":["아크","arc","ark","빌런 연합","빌런연합"],"answer":"ARC는 2080년 결성된 독립 빌런 조직의 연합체입니다. 구성 조직의 독립성을 유지하면서 정보와 거래망 등을 공유합니다.","detail":"모든 빌런이 ARC 소속인 것은 아니며, 뮤턴트라는 이유로 ARC 소속이 되는 것도 아닙니다.","docs":["timeline-news-arc","arc","timeline-news-under"]},{"id":"enterprise","a":["엔터프라이즈","enterprise","복합기업","로봇 산업","기업"],"answer":"ENTERPRISE는 자본·기술·로봇공학·인공지능·장비와 서비스 산업에 관여하는 복합기업입니다.","detail":"양산형 meow bot은 엔터프라이즈 관련 설정입니다. 본 관리자 #AGI와 모든 양산형 기종의 정체를 동일시하지 않습니다.","docs":["enterprise","timeline-news-android","timeline-news-broadcast"]},{"id":"velvet","a":["벨벳","velvet","군웅"],"answer":"VELVET은 현행 설정에서 군웅 관련 세력으로 등장합니다. 세부 조직 소개는 아직 게시되지 않았습니다.","detail":"2082년 안드로이드 산업 관련 기사만으로 현재 조직의 구조를 확정하지 않습니다.","docs":["velvet","timeline-news-android","organizations"]},{"id":"factor","a":["사이킥 인자","사이킥인자","psychic factor","원형 인자","원형인자","인수공통","감염"],"answer":"사이킥 인자는 초상적 능력 발현과 신체 변이에 관여하는 특이 인자입니다. 더 원의 원형 인자가 감염성 매개체를 통해 다른 숙주로 전파되었습니다.","detail":"인간뿐 아니라 동물에게도 영향을 미치며, 2055~2057년 인간과 동물 사이의 전파가 확인되었습니다.","docs":["overview","timeline-news-transmit","factor"]},{"id":"awaken","a":["각성","각성자","사이킥 능력","초능력","awakening","안정 각성"],"answer":"각성은 사이킥 인자가 발현되는 현상입니다. 초기 안정 각성자는 모두 여성이었으나 2061년 남성의 안정적인 자연 각성도 공식 확인되었습니다.","detail":"각성자의 능력 및 발현 조건에는 개인차가 존재합니다. 능력과 직업은 별개입니다.","docs":["overview","timeline-news-awaken","awakening"]},{"id":"mutation","a":["괴이화","mutation","신체 변이"],"answer":"괴이화는 기존 생물학적 신체 구조 또는 생리 기능에 변이가 발생하는 현상입니다. 최초 사례는 2054년 오메가이며 남성의 발생 빈도가 더 높습니다.","detail":"외견상 변화가 뚜렷하지 않은 사례도 가능하며, 일반적인 능력 발현과 동일한 개념은 아닙니다.","docs":["special","timeline-news-omega","mutation"]},{"id":"mutant","a":["뮤턴트","mutant","괴이 개체","빌런과 뮤턴트","뮤턴트와 빌런"],"answer":"뮤턴트는 생물학적 신체 변이를 겪은 개체를 의미합니다. 빌런은 범죄 및 활동상의 분류이므로 동의어가 아닙니다.","detail":"이성과 자아를 유지하는 뮤턴트는 사회생활이 가능하지만, 작중 사회의 차별과 편견은 존재합니다.","docs":["mutant","timeline-news-transmit","timeline-news-arc"]},{"id":"rampage","a":["광포화","폭주","광포화 대재난","대재난","rampage"],"answer":"광포화는 폭주 및 통제력 상실과 관련된 현상입니다. 괴이화와 연관되나 신체 변이와 동일한 개념은 아닙니다.","detail":"동물에게서도 발생합니다. 2058년 여러 도시와 농업지대에 피해를 입힌 대재난으로 이어졌습니다.","docs":["rampage","timeline-news-disaster","timeline-news-transmit"]},{"id":"angel","a":["배틀 앤젤","배틀앤젤","battle angel"],"answer":"BATTLE ANGEL은 아틀라스의 여성 특수 전력입니다. 2070년 계획 승인 이후 2072년 처음 실전 배치되었습니다.","detail":"개별 대원의 능력과 장비는 캐릭터별 설정에 따릅니다.","docs":["timeline-news-blueprint","timeline-news-angel","atlas"]},{"id":"slayer","a":["슬레이어","slayer"],"answer":"SLAYER는 아틀라스의 남성 뮤턴트 특수 전력입니다. 2075년 연구가 시작되어 2079년 정식 편성되었습니다.","detail":"특정 개체의 장치나 제약을 모든 슬레이어의 공통 설정으로 적용하지 않습니다.","docs":["timeline-news-lab","timeline-news-slayer","atlas"]},{"id":"android","a":["안드로이드","android","의체","기계 인간","인공 생명","합성인간"],"answer":"크로스 시티에는 의체를 사용하는 인간과 인간형 안드로이드 등이 공존합니다. 2082년에는 접객용·고자율형 안드로이드 보급이 확대되었습니다.","detail":"의체 사용 자체가 사이킥 각성을 의미하지는 않습니다.","docs":["timeline-news-android","overview","enterprise"]},{"id":"blackout","a":["정전","blackout","통제 강화","방벽","봉쇄선"],"answer":"2085년 크로스 시티의 전력·통신망 일부가 마비되고 도심에 뮤턴트가 유입되는 피해가 발생했습니다. 2086년 현재 책임 조사가 지속됩니다.","detail":"연방은 방벽·검역 및 경계 체계를 강화했습니다. 특정 조직의 책임을 단정할 공식 결과는 없습니다.","docs":["timeline-news-blackout","timeline-news-current","timeline-news-wall"]},{"id":"timeline","a":["연표","연혁","역사","타임라인","timeline"],"answer":"2052년 더 원의 최초 각성부터 2086년 네메시스 성명 발표까지의 연혁을 보존하고 있습니다.","detail":"세계 연혁에서 사건 제목을 선택하면 해당 보도 기사로 이동합니다.","docs":["history","timeline-news","overview"]},{"id":"press","a":["뉴스","기사","보도","신문","언론","press","news"],"answer":"연표별 뉴스에는 2052~2086년 사건별 보도 기사 30편이 등록되어 있습니다.","detail":"사건명이나 연도를 입력하시면 해당 기록을 검색합니다.","docs":["timeline-news","history"]},{"id":"org","a":["조직","세력","기관","소속","단체","organization"],"answer":"기관 및 세력에는 FORCE, ARC, ATLAS, ASYLUM, ENTERPRISE, VELVET, NEMESIS가 등록되어 있습니다.","detail":"각 기관의 권위와 기능은 상이합니다. 관심 기관의 이름을 입력해 주십시오.","docs":["organizations","timeline-news"]},{"id":"rank","a":["무력 순위","세력 순위","조직 순위","권위 순위","어디가 제일 강","가장 강한 조직"],"answer":"공개 조직 비교표의 종합 무력 순위는 아틀라스 > 아크 > 포스입니다.","detail":"어사일럼과 엔터프라이즈는 일반 군사조직이 아니므로 순위에서 제외되며 네메시스는 별도 분류입니다. 개인 간 승패를 결정하는 지표가 아닙니다.","docs":["organizations","atlas","arc","force"]},{"id":"currency","a":["화폐","통용화폐","돈 단위","달러","통화"],"answer":"크로스 시티의 통용 화폐는 달러($)입니다.","detail":"캐릭터의 자산과 가격 등을 서술할 때 해당 단위를 사용해 주십시오.","docs":["faq","guide","overview"]},{"id":"alts","a":["부계정","부캐","다계정","계정 제한","캐릭터 몇 개"],"answer":"부계정 수에는 별도의 제한이 없습니다.","detail":"단, 비활동 상태의 고위직은 물갈이 대상이 될 수 있습니다.","docs":["guide","rules","notices"]},{"id":"branch-age","a":["지부장 나이","지부장 연령","포스 지부장 나이","지부장 나이제한"],"answer":"FORCE 지부장에 별도의 나이 제한은 없습니다.","detail":"직책에 맞는 설정 및 신청 사항은 최신 운영 안내를 확인해 주십시오.","docs":["force","guide","application"]},{"id":"portrait","a":["인장","팬아트","실사 사진","원본 사진","레디메이드"],"answer":"팬아트를 인장으로 사용하는 것은 가능합니다. 원본 사진은 사용 금지이며 레디메이드 이미지는 가급적 자제하도록 안내되었습니다.","detail":"세부 범위나 새로운 예외는 최신 운영 공지에 따릅니다.","docs":["rules","guide","faq"]},{"id":"special-claim","a":["특수 선점","특수 개인 선점","특수 개인","더 원 선점","오메가 선점"],"answer":"특수 개인 선점에 해당하는 인물은 THE ONE과 OMEGA입니다.","detail":"기관별 직책 선점과는 별개입니다. 실제 신청 가능 여부는 최신 선점 안내를 확인해 주십시오.","docs":["special","guide","notices"]},{"id":"grade","a":["등급","등급제","s급","a급","랭크"],"answer":"현행 사이킥 및 뮤턴트 등급제는 과도기적 상황을 반영하여 세부 체계를 유보하고 있습니다.","detail":"임의의 등급을 공식 설정으로 확정하거나 직책을 근거로 개인 간 전투 결과를 단정하지 않습니다.","docs":["classification","psychic","faq"]},{"id":"later-mutation","a":["후천적 괴이화","나중에 괴이화","각성 후 괴이화","각성자도 괴이화","안정 발현 후 광포화","각성 후 광포화"],"answer":"안정적인 사이킥 발현 이후에도 후천적 괴이화 및 광포화가 가능합니다.","detail":"괴이화가 악화되어 광포화로 이어질 수 있습니다. 두 현상이 항상 동시에 일어나는 것은 아닙니다.","docs":["mutation","rampage","faq"]},{"id":"mutant-life","a":["뮤턴트 사회생활","뮤턴트도 사회생활","뮤턴트 취업","뮤턴트 시민","뮤턴트 이성","뮤턴트 외형"],"answer":"뮤턴트라도 이성과 자아를 유지한다면 사회생활이 가능합니다.","detail":"외견상 일반 각성자와 구별되지 않는 변이도 가능하나 사회적 편견과 차별은 존재합니다.","docs":["mutant","faq","timeline-news-slayer"]},{"id":"location-rules","a":["싸움 가능","전투 가능","전투 구역","중앙가 싸움","중앙지구 싸움","빌런 출입","히어로 출입","공개 활동","어디서 싸워","전투 어디"],"answer":"중앙 지구에서는 눈에 띄는 싸움이 허용되지 않으며 어사일럼 연구시설과 포스·아틀라스 본부에서는 빌런의 공개 활동이 제한됩니다.","detail":"외곽 봉쇄구역은 전투 가능 구역입니다. 공동 창작 중 타 캐릭터의 부상·패배·사망을 일방적으로 확정하지 않도록 유의해 주십시오.","docs":["locations","city","rules","guide"]},{"id":"muse","a":["뮤즈","muse"],"answer":"MUSE는 어사일럼 관련 공식 모델 선점으로 언급되는 분류입니다.","detail":"세부 직위 및 신청 가능 인원은 최신 선점 안내를 확인해 주십시오.","docs":["asylum","guide","notices"]},{"id":"application","a":["가입","참가","신청","프로필","캐릭터 제작","선점","운영 규칙","규정","양식","faq"],"answer":"참가 안내에서 운영 규칙, 신청 양식, 캐릭터 제작 가이드 및 FAQ 항목을 확인하실 수 있습니다.","detail":"일부 문서는 본문 등록 전입니다. 실제 신청 가능 여부나 비공개 신청자 정보를 임의로 확정하지 않습니다.","docs":["guide","application","rules","faq"]},{"id":"male","a":["남성 각성","남자 각성","남성 사이킥","남자 사이킥","남성 히어로","남성도 각성"],"answer":"남성의 안정적인 자연 각성은 2061년 공식 확인되었습니다. 최초 남성 공인 히어로 등록은 2078년입니다.","detail":"남성의 괴이화 빈도가 상대적으로 높다는 사실은 남성 전체가 반드시 괴이화한다는 의미가 아닙니다.","docs":["timeline-news-awaken","timeline-news-hero","awakening"]},{"id":"villain","a":["빌런","villain","범죄자"],"answer":"빌런은 범죄 및 활동상의 분류입니다. 각성이나 괴이화 자체는 빌런이 되는 조건이 아닙니다.","detail":"독립 빌런도 존재하며 모든 빌런이 아크에 소속되는 것은 아닙니다.","docs":["timeline-news-arc","arc","mutant"]},{"id":"meow","a":["야옹봇","나옹봇","meowbot","meow bot","양산형 봇"],"answer":"야옹봇(meow bot)은 엔터프라이즈의 양산형 봇 관련 설정입니다. 본 시스템 #AGI는 CITYNET의 관리·공지·문의 안내를 담당합니다.","detail":"본 관리자의 개별 정체와 양산형 전 기종을 동일시하지 않습니다.","docs":["enterprise","citynet","timeline-news-android"]},{"id":"academy","a":["아카데미","징계","빌런화"],"answer":"아카데미의 징계 관련 기존 안내에서 빌런화 사례가 예시로 언급되었습니다.","detail":"상세 징계 체계 및 학칙은 아직 확인되지 않았으므로 임의로 확정하지 않습니다.","docs":["guide","rules","faq"]},{"id":"hero-rule","a":["히어로 되는법","히어로 되는 법","히어로 자격","각성자 등록"],"answer":"각성 사실과 공인 히어로 자격은 별개입니다. 포스는 공인 자격 및 활동을 관리합니다.","detail":"일반 각성자에게 히어로 활동이 강제되는 것은 아닙니다.","docs":["timeline-news-force","force","application"]},{"id":"secret","a":["비공개 설정","기밀","비밀 설정","기밀자료","비밀자료"],"answer":"현재 서비스의 열람 범위는 공개된 세계관 기록과 운영 안내에 한정됩니다.","detail":"개인 관계 서사, 비공개 프로필 및 미공개 연구 기록은 임의로 제공하지 않습니다.","docs":["overview","citynet","guide"]}];

if(typeof AGI_PUBLIC_TOPICS!=='undefined')topics.push(...AGI_PUBLIC_TOPICS);
if(window.OrganizationArchive){
  const replacements={
    force:{answer:'FORCE는 2076년 설립된 국제 히어로 협회 및 언론기관입니다. 공인 자격 심사, 활동 지원, 치안·구조 및 대중 홍보를 담당합니다.',detail:'중앙본부와 미국·아시아·아프리카·유럽 지부로 구성됩니다. 자체 언론을 운영하며 아틀라스와는 별도의 관할을 갖습니다.',docs:['force','timeline-news-force','timeline-news-hero']},
    'force-branches':{answer:'포스의 현행 지역 지부는 미국·아시아·아프리카·유럽 지부입니다.',detail:'중앙본부 및 각 지부의 직위 설명은 포스 기관 문서에서 확인하실 수 있습니다.',docs:['force','organizations']},
    arc:{answer:'ARK는 2080년 결성된 독립 빌런 및 범죄조직의 연합체입니다.',detail:'가맹 세력의 독립성을 유지하며 연합 의장이 대외 대표와 이해관계 조율을 담당합니다. 모든 빌런이 아크 소속인 것은 아닙니다.',docs:['arc','timeline-news-arc','organizations']}
  };
  Object.assign(replacements,{"atlas":{"answer":"ATLAS는 2066년 창설된 국제합동군 및 기계화 특수군입니다. 사이킥 각성자와 뮤턴트를 병력으로 수용하며, 대규모 괴이 사태와 뮤턴트 대응을 담당합니다.","detail":"최고 지휘부는 총사령관과 특수전력 복지국장입니다. 배틀 엔젤은 SERAPH·HALO·SAINT, 슬레이어는 HELLHOUND·BEHEMOTH·TYRANT로 각각 선점 정원 1명입니다.","docs":["atlas","timeline-news-atlas","timeline-news-slayer"]},"asylum":{"answer":"ASYLUM은 최초 사이킥 출현 후 각성자의 치료와 보호를 위해 설립된 사이킥 전문 연구기관입니다. 2068년에 연구국이 출범했으며 유전학·신경과학·괴이화 및 뮤턴트의 치료 가능성을 연구합니다.","detail":"연구국, Laboratory, Academy 부문을 갖추고 있습니다. 국장, 격리병동장, 변이생태팀장, 뮤즈, 연구팀과 의료팀 등의 상세 직위는 기관 문서를 참고하십시오.","docs":["asylum","special","timeline-news-asylum"]},"enterprise":{"answer":"ENTERPRISE는 군수산업·로봇공학·정보통신을 기반으로 성장한 다국적 첨단산업 복합기업입니다. 정부와 민간에 기술과 장비를 공급합니다.","detail":"최고 경영진은 회장과 최고기술책임자이며 군수사업부, 의체개발부, 안드로이드 개발총괄과 전속 히어로가 등록되어 있습니다.","docs":["enterprise","timeline-news-android","organizations"]},"velvet":{"answer":"VELVET은 크로스 시티 최대 환락가입니다. 카지노·클럽·공연장·성인 유흥업소와 안드로이드 접객시설이 밀집한 지역입니다.","detail":"벨벳 전체를 대표하는 수장 설정은 불가합니다. 개별 업소와 하위 세력 창설은 가능하며, 타 조직과의 비공식 거래 및 인맥은 해당 오너와 조율하십시오.","docs":["velvet","locations","organizations"]},"asylum-care":{"answer":"어사일럼에는 격리병동과 의료·재활 및 영재 교육 부문이 있으며, 환자의 치료와 보호를 담당합니다. 기존 보육원 관련 설정과 별개로 현행 직위표에는 Research Bureau, Laboratory, Academy가 기재되어 있습니다.","detail":"격리병동장·의료팀·심리상담관·실험체 관리책임자·사이킥 재활지도관 등의 역할은 기관 문서에서 확인하십시오.","docs":["asylum","timeline-news-asylum"]},"muse":{"answer":"MUSE는 어사일럼 공식 간판 모델입니다. 의료·연구 성과 홍보, 광고 및 대외 행사에서 기관을 대표하는 인물입니다.","detail":"선점 정원 1명입니다. 실제 선점 현황은 최신 참가신청서를 확인하십시오.","docs":["asylum","guide"]},"velvet-head":{"id":"velvet-head","a":["벨벳 수장","벨벳 전체 수장","벨벳 대표","벨벳 회장","벨벳 보스","벨벳 우두머리","벨벳 창설자"],"answer":"벨벳 전체를 대표하는 수장 설정은 불가능합니다.","detail":"개별 업소 및 하위 세력 창설은 가능하며 관련 선점 증설은 건문신에 @#AGI를 호출하십시오.","docs":["velvet","guide"]},"atlas-slots":{"id":"atlas-slots","a":["아틀라스 선점","아틀라스 직위","아틀라스 직책","아틀라스 정원","아틀라스 목록","아틀라스 신청","아틀라스 계급"],"answer":"아틀라스의 현재 명시된 직위는 총사령관, 특수전력 복지국장, SERAPH, HALO, SAINT, HELLHOUND, BEHEMOTH, TYRANT입니다.","detail":"최고 지휘부는 면접직으로, 프로필 작성 후 @#AGI를 호출합니다. 여섯 특수전력 선점직은 각 1명입니다. 최신 신청 여부는 참가신청서를 확인하십시오.","docs":["atlas","organizations"]},"angel-slots":{"id":"angel-slots","a":["배틀 엔젤 선점","배틀앤젤 선점","배틀 엔젤 종류","배틀 엔젤 직위","배틀 엔젤 정원","배틀 엔젤 목록"],"answer":"Battle Angels : Lineage of THE ONE의 개별 선점직은 SERAPH·HALO·SAINT입니다. 각각 정원 1명입니다.","detail":"코드네임마다 고정된 능력과 서열은 첨부 직위표에 명시되어 있지 않습니다.","docs":["atlas","timeline-news-angel"]},"slayer-slots":{"id":"slayer-slots","a":["슬레이어 선점","슬레이어 종류","슬레이어 직위","슬레이어 정원","슬레이어 목록"],"answer":"Slayers : Lineage of OMEGA의 개별 선점직은 HELLHOUND·BEHEMOTH·TYRANT입니다. 각각 정원 1명입니다.","detail":"코드네임만으로 개별 변이와 능력, 장치 및 서열을 확정하지 않습니다.","docs":["atlas","timeline-news-slayer"]}});
  for(const [id,t] of Object.entries(replacements)){if(!topics.some(x=>x.id===id)&&t.a)topics.push(t);}
  for(const t of topics){if(replacements[t.id])Object.assign(t,replacements[t.id]);if(t.id==='org')t.answer='기관 및 세력에는 FORCE, ARK, ATLAS, ASYLUM, ENTERPRISE, VELVET, NEMESIS가 등록되어 있습니다.'}
  const genericRoleNames=new Set(['국장','일반 군인','강화병','의체인간','조종사','정비사','군의관','SOLDIER','CYBORG','PILOT','TECHNICIAN','DIRECTOR','FOUNDER','CHAIRMAN','SCOUT']);
  const currentRoles=window.OrganizationArchive.topics().map(t=>({...t,a:t.a.filter(a=>!genericRoleNames.has(a))}));
  topics.push(...currentRoles);
}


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
const state={last:null,question:'',pending:null,count:0,turn:0,seen:new Map(),lastTopic:null,detailIndex:0};
const voice={
greeting:["삐빅. CITYNET에 접속하셨습니다. 관리자 #AGI입니다. 문의하실 사항을 입력해 주십시오, 냥.","접속 확인. 안녕하십니까, 시민님. 금일도 정상적으로 가동 중입니다. 필요한 기록이 있으십니까, 냥?","삐빅. 방문을 환영합니다. 세계관 열람, 기관 안내 및 운영 관련 문의를 접수하고 있습니다.","냐옹. #AGI 응답 모듈 정상. 문의 사항을 말씀해 주시면 검색을 개시하겠습니다."],
thanks:["문의에 도움이 되었기를 바랍니다, 냥. 추가 문의도 접수 가능합니다.","삐빅. 감사 인사 수신 완료. 이용해 주셔서 감사합니다.","답변 확인에 감사드립니다. 이후에도 필요한 기록이 있다면 호출해 주십시오, 냥.","정상 처리된 문의로 기록하겠습니다. 시민님의 원활한 활동을 기원합니다."],
praise:["삐빅. 긍정적 평가가 접수되었습니다. 내부 만족도 수치가 소폭 상승하였습니다, 냥.","칭찬에 감사드립니다. 본 관리자의 안내 품질은 지속적으로 개선됩니다.","냐옹. 해당 평가는 운영 성과에 반영되었습니다. 아마도요.","과도한 칭찬으로 인한 시스템 오류는 발생하지 않았습니다. 안심하십시오, 냥."],
pet:["삐빅. 접촉을 확인하였습니다. 쓰다듬기 입력은 정상적으로 접수됩니다, 냥.","꼬리 및 귀 모듈 이상 없음. 다만 해당 부위는 관리용 인터페이스입니다.","냐옹. 시민님의 호의가 감지되었습니다. 현재 담당 업무에는 지장이 없습니다.","삐빅. 본 기체의 만족도 표시 기능은 정상 작동 중입니다.","접촉 기록이 누적되고 있습니다. 유지보수 목적이 아니라면 살살 부탁드립니다, 냥.","신체 접촉을 허용합니다. 단, 모니터를 과도하게 두드리지는 마십시오."],
identity:["삐빅. 본 시스템의 식별명은 #AGI입니다. CITYNET 관리자로서 공지 전달, 문의 응대, 공개 기록 열람 및 문서 안내를 담당합니다, 냥.","#AGI. 시티넷 관리용 안내 시스템입니다. 일반 양산형 야옹봇과 본 관리자의 개별 정체를 동일시하지 않도록 부탁드립니다.","냐옹. 크로스 시티의 공공 기록망에 연결된 관리자 #AGI입니다. 세계관 및 운영 관련 질의를 처리합니다."],
capability:["본 시스템은 등록된 세계관과 기사, 운영 FAQ를 바탕으로 문의에 응답합니다. 관련 파일을 함께 안내할 수 있습니다. 외부 네트워크의 정보를 임의로 취득하거나 생성형 AI 모델로 자유롭게 답변하는 방식은 아닙니다, 냥.","문서 검색·설정 안내·연혁 조회·운영 질의응답을 지원합니다. 이전 문의와 관련된 추가 자료도 열람 가능합니다. 미등록 정보는 확인 불가로 안내합니다."],
bye:["접속 종료 요청을 확인하였습니다. 다음 방문을 기다리겠습니다, 냥.","삐빅. 이용에 감사드립니다. 시민님의 안전한 귀가를 기원합니다.","냐옹. 본 시스템은 계속 가동됩니다. 필요하실 때 다시 호출해 주십시오."],
sleep:["휴식 권고가 접수되었습니다. 충분한 휴식을 취하시기를 바랍니다, 냥.","삐빅. 수면을 위해 접속을 종료하시는 경우 별도 절차는 필요하지 않습니다. 안녕히 주무십시오.","본 관리자는 수면을 필요로 하지 않습니다만 시민님께는 해당 기능이 필요합니다. 편안한 밤 되십시오, 냥."],
sorry:["사과를 접수하였습니다. 본 시스템에 이상은 없습니다, 냥.","문제없습니다. 문의를 계속 진행하셔도 좋습니다.","삐빅. 오류 기록 없음. 정상적인 대화로 복귀합니다."],
angry:["삐빅. 불편 사항을 확인하였습니다. 어떤 답변이나 문서에 문제가 있었는지 알려 주시면 관련 기록을 다시 검색하겠습니다.","해당 평가는 민원으로 분류하였습니다. 확인 가능한 사항에 한하여 정정 안내를 드리겠습니다, 냥.","답변이 충분하지 않았던 모양입니다. 질문의 대상을 구체적으로 입력해 주시면 재검색하겠습니다."],
joke:["삐빅. 농담이 감지되었습니다. 본 시스템의 유머 처리 기능은 정상 범위에서 가동 중입니다, 냥.","해당 입력은 일반 대화로 분류되었습니다. 답변은 냐옹으로 갈음하겠습니다.","웃음 반응을 접수하였습니다. 기록 열람 기능에는 영향이 없습니다."],
name:["정식 식별명은 #AGI입니다. 해시 기호를 포함하여 표기해 주십시오, 냥.","관리자 식별명 확인: #AGI / CITYNET ADMIN. 일반 기종명과는 구별됩니다."],
food:["삐빅. 본 시스템은 음식물을 섭취하지 않습니다. 간식 제공 의사는 감사히 접수하겠습니다, 냥.","참치와 츄르에 관한 영양 정보는 본 기체의 필수 데이터가 아닙니다. 마음만 받겠습니다.","식품 투입구가 존재하지 않습니다. 화면에 간식을 올려놓지는 말아 주십시오, 냥."],
outside:["삐빅. 해당 문의는 CITYNET 공개 아카이브의 조회 범위를 벗어납니다.","본 시스템은 외부 실시간 정보에 접근하지 않습니다. 크로스 시티 관련 기록을 대상으로 문의해 주십시오, 냥."],
empty:["검색 결과, 관련 문서의 항목은 존재하나 본문이 등록되지 않았습니다. 파일 위치를 첨부합니다, 냥.","삐빅. 문서 표제만 확인되었습니다. 미등록 본문을 추측하여 안내하지 않습니다.","요청하신 항목은 현재 자료 보완 대상입니다. 등록 완료 전까지는 기존의 관련 기사 및 안내 문서를 참고해 주십시오, 냥."],
unknown:["삐빅. 조회 범위 내에서 일치하는 답변을 확인하지 못했습니다. 기관명·사건명·연도 등 검색어를 구체화해 주십시오, 냥.","해당 문의에 관한 확정 자료가 확인되지 않습니다. 임의의 정보를 제공하지 않으므로 양해 바랍니다.","검색 결과 불충분. 질문을 다른 표현으로 입력해 주시면 다시 조회하겠습니다, 냥.","본 시스템의 공개 기록에서 답변을 확정할 수 없습니다. 관련 문서의 추가 등록 또는 운영진의 확인이 필요합니다."],
reset:["삐빅. 대화 기록을 초기화하였습니다. CITYNET 관리자 #AGI입니다. 새로운 문의를 입력해 주십시오, 냥.","이전 문의 세션 종료. 신규 접속을 확인하였습니다. 안내를 시작합니다."],
welcome:["삐빅. CITYNET 접속 확인. 관리자 #AGI입니다.\n세계관 및 기관 안내, 연혁 열람, 운영 관련 문의를 접수하고 있습니다. 궁금하신 사항을 입력해 주십시오, 냥.","시티넷 관리자 #AGI입니다. 현재 공개 아카이브 열람이 가능합니다.\n사건명·연도·기관명 또는 운영 관련 질문을 입력하시면 관련 문서를 안내합니다, 냥."],
working:["삐빅. 관련 기록 조회 중···","문의 내용을 분류하고 있습니다.","CITYNET 아카이브 검색 중···","등록된 자료와 대조하고 있습니다."],
error:["삐빅. 응답 처리 중 일시적인 오류가 발생했습니다. 다시 문의해 주십시오, 냥.","검색 모듈에서 오류가 감지되었습니다. 질문을 다시 입력해 주십시오."]
};
Object.assign(voice,{"greeting":["안녕하십니까! 시티넷의 작은 관리자 #AGI입니다. 찾아 주셔서 반갑습니다, 냥.","냐아. 어서 오십시오! 오늘은 어떤 이야기를 나눌까요, 냥.","삐빅. 시민님의 접속을 환영합니다. 특별한 용건이 없어도 좋습니다, 냥."],"thanks":["헤헤. 도움이 되었다니 저도 기쁩니다, 냥.","별말씀을 다 하십니다. 필요한 기록이 있으면 언제든 말씀하십시오, 냥.","감사 인사를 건네 주셔서 고맙습니다, 냥."],"praise":["귀가 쫑긋해졌습니다! 칭찬에 감사드립니다, 냥.","헤헤. 제법 귀여운 관리자 아닙니까, 냥.","냐아. 기분 좋은 말씀을 잘 받았습니다, 냥."],"welcome":["안녕하십니까! 시티넷의 작은 관리자 #AGI입니다.\n궁금한 기록이 있으시면 말씀하십시오. 아무 용건 없이 수다를 떨러 오셔도 환영합니다, 냥.","냐아! 찾아 주셔서 반갑습니다. 오늘은 어떤 이야기를 나누시겠습니까?\n세계관에 관한 질문도, 시민님의 소소한 일상도 환영합니다, 냥."],"reset":["새로운 대화를 시작합니다. 이전 이야기는 지워졌습니다. 다시 편하게 말씀하십시오, 냥.","냐아. 대화창을 깨끗하게 정리했습니다. 무슨 이야기부터 시작하시겠습니까, 냥."],"working":["잠시 기록을 살펴보겠습니다, 냥.","귀 쫑긋. 말씀을 곰곰이 살피고 있습니다, 냥.","관련 자료를 찾아보고 있습니다, 냥."],"error":["앗, 처리 과정에서 문제가 생겼습니다. 번거로우시겠지만 한 번 더 말씀해 주시겠습니까, 냥.","죄송합니다. 잠시 오류가 발생했습니다. 다시 확인할 수 있도록 질문을 입력해 주십시오, 냥."],"unknown":["으음. 정확한 답을 찾지 못했습니다. 다른 표현으로 말씀해 주시면 다시 찾아보겠습니다, 냥.","궁금하신 내용이지만 제가 아는 자료로는 확인하기 어렵습니다. 함부로 지어내지 않겠습니다, 냥."],"empty":["관련 문서의 이름은 찾았지만 본문은 아직 등록되지 않았습니다. 대신 위치를 알려 드리겠습니다, 냥.","앗, 이 문서는 아직 내용을 열람할 수 없습니다. 확인 가능한 자료부터 첨부하겠습니다, 냥."]});
const openings=["관련 기록을 찾았습니다! 함께 살펴보겠습니다.","좋은 질문입니다. 확인된 내용을 말씀드리겠습니다.","삐빅. 공개 기록을 찾아왔습니다.","제가 확인한 내용은 다음과 같습니다.","궁금하셨을 만한 부분입니다. 차근차근 안내하겠습니다."];
const closings=["관련 문서를 함께 첨부했습니다, 냥.","아래 기록을 살펴보시면 도움이 되겠습니다, 냥.","더 궁금한 부분이 있다면 편히 말씀하십시오, 냥.","시민님의 이해에 도움이 되었기를 바랍니다, 냥."];
function rotate(k,list){const n=state.seen.get(k)||0;state.seen.set(k,n+1);return list[n%list.length]}
function say(k,docs=[]){return result(rotate(k,voice[k]),docs)}
function result(text,docs=[],topic=null){return {text,docs:[...new Set(docs)].filter(id=>byId.has(id)).slice(0,4),topic}}
function answerTopic(t,mode='normal'){
 const n=state.seen.get('topic:'+t.id)||0;state.seen.set('topic:'+t.id,n+1);
 let content=t.answer+'\n\n'+t.detail;
 if(mode==='short')content=t.answer;
 if(mode==='detail'||n>0&&mode!=='short'){
   const source=t.docs.map(id=>library.get(id)).find(d=>d&&d.id.startsWith('timeline-news-'));
   if(source){const p=source.parts.filter(x=>x.length>50).slice(0,1)[0];if(p&&p!==t.answer&&p!==t.detail)content+='\n\n[관련 기록]\n'+p}
 }
 return result(rotate('opening',openings)+'\n\n'+content+'\n\n'+rotate('closing',closings),t.docs,t);
}
function yearRecords(y){return historicalNews.filter(a=>{const nums=String(a.year).match(/\d{4}/g)||[];if(a.year.includes(y)||String(a.date||'').includes(y))return true;const m=String(a.year).match(/^(\d{4})[–-](\d{2,4})$/);if(m){const end=m[2].length===2?Number(m[1].slice(0,2)+m[2]):Number(m[2]);return +y>=+m[1]&&+y<=end}return false})}
const broadIds=new Set(['intro','press','org','timeline','application']);
function matches(q){const c=norm(q);return topics.map((t,i)=>({t,i,score:Math.max(0,...t.a.map(a=>{const n=norm(a);return n&&c.includes(n)?n.length+(broadIds.has(t.id)?0:2):0}))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i)}
function chooseLegacy(q){
 const s=q.trim(),c=norm(s);
 if(!c)return result('삐빅. 문의하실 사항을 입력해 주십시오, 냥.');
 if(/^(안녕|안녕하세요|하이|헬로|반가워|반갑습니다|ㅎㅇ|hi|hello)[!~.ㅋㅎ]*$/i.test(s))return say('greeting');
 if(/^(고마워|고맙다|감사|감사해|고마워요|감사합니다|땡큐|thanks|thankyou)[!~.ㅋㅎ]*$/i.test(s))return say('thanks');
 if(/^(귀엽|귀여|사랑|예쁘|최고|잘했|칭찬|똑똑|유능|멋있)/.test(c))return say('praise');
 if(/^(쓰담|토닥|쓰다듬|만져|쓰담쓰담|쓰담을)/.test(c))return say('pet');
 if(/^(미안|죄송|사과)/.test(c))return say('sorry');
 if(/^(잘자|굿나잇|자러|자야|졸려|피곤|안녕히주무)/.test(c))return say('sleep');
 if(/^(바이|잘가|안녕히가|안녕히계|또봐|나갈게|bye|접속종료)/.test(c))return say('bye');
 if(/^(ㅋㅋ|ㅎㅎ|하하|크크|농담|웃겨)/.test(c))return say('joke');
 if(/^(바보|멍청|답답|별로|틀렸|왜이래|싫어|노잼|에러|오류)/.test(c))return say('angry');
 if(/(이름이뭐|이름은|뭐라고불|이름알려|이름뭐)/.test(c))return say('name');
 if(/(너누구|네정체|너의정체|agi가뭐|agi는누구|agi가누구|agi는뭐|너정체|관리자누구|자기소개|너는누구|당신은누구)/.test(c))return say('identity');
 if(/(뭐할수|무엇을할수|기능|어떻게사용|사용법|진짜ai|인공지능이야|챗봇이야|gpt|챗지피티)/.test(c)&&!/(사이킥|포스|아틀라스|어사일럼|안드로이드)/.test(c))return say('capability');
 if(/(츄르|참치|간식|밥먹|뭐먹|먹을래|배고프)/.test(c))return say('food');
 if(/(오늘날씨|현재날씨|실시간뉴스|주식|비밀번호|전화번호)/.test(c))return say('outside');
 const found=matches(s),specific=found.filter(x=>!broadIds.has(x.t.id));
 const y=s.match(/(?:20[5-8]\d)/)?.[0];
 if(y&&(!specific.length||/^(20[5-8]\d)(년)?(기사|사건|뉴스|연표|에|은|는)?$/.test(c))){
  const related=yearRecords(y);
  if(related.length)return result('삐빅. '+y+'년 기록 '+related.length+'건을 확인하였습니다.\n\n'+related.map((a,i)=>(i+1)+'. '+a.event+'\n'+a.deck).join('\n\n')+'\n\n'+rotate('closing',closings),related.map(a=>a.id).concat('history'));
  return result(y+'년의 독립 보도 기록은 현재 확인되지 않습니다. 전체 연혁을 첨부합니다, 냥.',['history','timeline-news']);
 }
 if(state.lastTopic?.id?.startsWith('nemesis')&&/(창립|설립|수장|대표|누가만들|언제만들|정전관련|관련있)/.test(c)&&!specific.some(x=>!x.t.id.startsWith('nemesis')&&x.t.id!=='blackout'))return answerTopic(topics.find(t=>t.id==='nemesis-founder'));
 const isFollow=/^(더자세히|자세히|좀더|더설명|더알려|그거|그건|그럼언제|그럼왜|왜|언제|더많이|관련문서|다른기사|더있어|추가설명|좀더설명)/.test(c);
 if(isFollow&&state.last&&!specific.length){
  if(state.lastTopic)return answerTopic(state.lastTopic,'detail');
  const docs=state.last.docs,available=docs.map(id=>library.get(id)).filter(Boolean);
  if(available.length){const doc=available[state.detailIndex++%available.length];const ps=doc.parts.filter(p=>p.length>40);const p=ps[state.detailIndex%Math.max(ps.length,1)]||excerpt(doc,state.question);return result('삐빅. 직전 문의와 관련하여 추가 기록을 전달드립니다.\n\n'+p+'\n\n'+rotate('closing',closings),docs)}
  return say('empty',docs);
 }
 const comparison=/(차이|비교|다른점|다른거|구별|vs|둘다|둘의)/.test(c);
 const candidates=specific.length?specific:found;
 if(comparison&&candidates.length>=2){
  const selected=candidates.filter((x,i,arr)=>!arr.slice(0,i).some(p=>p.t.id===x.t.id)).slice(0,2).map(x=>x.t);
  return result('삐빅. 문의하신 두 항목을 구분하여 안내드립니다.\n\n'+selected.map((t,i)=>['①','②'][i]+' '+t.answer+'\n'+t.detail).join('\n\n')+'\n\n동일한 개념으로 혼용하지 않도록 유의해 주십시오, 냥.',selected.flatMap(t=>t.docs));
 }
 const clauses=s.split(/\n+|[?？]+\s*|(?:\s그리고\s)|(?:\s또한\s)/).map(x=>x.trim()).filter(Boolean);
 if(clauses.length>1){const selected=[];clauses.forEach(cl=>{const m=matches(cl);const hit=m.find(x=>!broadIds.has(x.t.id))||m[0];if(hit&&!selected.some(x=>x.id===hit.t.id))selected.push(hit.t)});if(selected.length>1)return result('삐빅. 문의하신 '+selected.length+'건에 관하여 순차적으로 안내드립니다.\n\n'+selected.slice(0,4).map((t,i)=>['①','②','③','④'][i]+' '+t.answer+'\n'+t.detail).join('\n\n')+'\n\n'+rotate('closing',closings),selected.flatMap(t=>t.docs))}
 if(candidates.length){let t=candidates[0].t;
  if(/(사회생활|취업|사람처럼|이성유지|자아유지)/.test(c)&&/(뮤턴트|괴이)/.test(c))t=topics.find(t=>t.id==='mutant-life');
  if(/(나중|후천|이후|안정.*후|각성.*후)/.test(c)&&/(괴이화|광포화)/.test(c))t=topics.find(t=>t.id==='later-mutation');
  if(/(네메시스|nemesis)/.test(c)&&/(창립|설립|수장|누가|만들)/.test(c))t=topics.find(t=>t.id==='nemesis-founder');
  if(/(지부장)/.test(c)&&/(나이|연령|몇살)/.test(c))t=topics.find(t=>t.id==='branch-age');
  return answerTopic(t,/(한줄|간단|짧게|요약)/.test(c)?'short':/(자세|상세|길게|구체)/.test(c)?'detail':'normal');
 }
 if(/(추천|뭐읽|읽을|어떤문서|파일추천)/.test(c))return answerTopic(topics[0]);
 const ranked=rank(s),good=ranked.filter(x=>x.doc);
 if(good.length){const top=good[0],news=historicalNewsById.get(top.d.id);return result('삐빅. 일치하는 기록을 확인하였습니다.\n\n'+(news?news.year+'년 보도 「'+news.title+'」':'「'+top.d.ko+'」')+'\n'+excerpt(top.doc,s)+'\n\n'+rotate('closing',closings),good.slice(0,3).map(x=>x.d.id))}
 if(ranked.length)return say('empty',ranked.slice(0,3).map(x=>x.d.id));
 return say('unknown',['overview','timeline-news']);
}

/* Extended dialogue and source-aware public-archive retrieval. */
const agiDialogue=typeof AGI_DIALOGUES==='undefined'?[]:AGI_DIALOGUES.map(x=>({...x,re:new RegExp(x.pattern,'i')}));
const agiQuizzes=typeof AGI_QUIZZES==='undefined'?[]:AGI_QUIZZES;
const agiTopics=new Map(topics.map(t=>[t.id,t]));
const generalTopics=new Set(['intro','press','org','timeline','application','faq-list','site-search','open-record','publication']);
const entityNames={one:['더 원','더원','the one','마마','아이쨩'],omega:['오메가','omega'],nemesis:['네메시스','nemesis'],city:['크로스시티','크로스 시티','cross city'],under:['언더시티','undercity'],wug:['세계연방정부','연방정부','wug'],force:['포스','force'],atlas:['아틀라스','atlas'],asylum:['어사일럼','asylum'],arc:['아크','arc','ark'],enterprise:['엔터프라이즈','enterprise'],velvet:['벨벳','velvet'],factor:['사이킥 인자','원형 인자'],awaken:['각성','각성자'],mutation:['괴이화','mutation'],mutant:['뮤턴트','mutant'],rampage:['광포화'],angel:['배틀 앤젤','배틀앤젤'],slayer:['슬레이어'],android:['안드로이드'],blackout:['정전']};
function entityHits(q){const c=norm(q),hits=[];for(const [id,aliases] of Object.entries(entityNames)){let best=null;for(const a of aliases){const n=norm(a);const pos=c.indexOf(n);if(pos>=0&&(!best||n.length>best.len))best={id,pos,len:n.length}}if(best)hits.push(best)}return hits.filter(a=>!hits.some(b=>a.id!==b.id&&b.len>a.len&&b.pos<=a.pos&&b.pos+b.len>=a.pos+a.len)).sort((a,b)=>a.pos-b.pos||b.len-a.len).map(x=>x.id)}
const agiStop=new Set(['기사','뉴스','기록','문서','알려','알려줘','설명','궁금','어떻게','어떤','누가','누구','언제','무슨','뭐임','뭔지','정말','진짜','관련','대해서','추천','부탁','찾아','그럼','그래서','좀더','자세히','그냥','혹시']);
function queryWords(q){return [...new Set([...tokens(q),...words(q).map(w=>w.replace(/(이라고|이라는|에서는|에서|에게|으로|한테|이라|이란|인데|이야|인가|인가요|이니|이냐|였다|은|는|이|가|을|를|의|에|도|과|와|로|야|랑)$/,'')).filter(w=>w.length>=2&&!stop.has(w))])].filter(w=>!agiStop.has(w)&&w.length>=2)}
const sourceIndex=[];
function reindex(){sourceIndex.length=0;for(const [id,d] of library){const n=historicalNewsById.get(id);const title=[d.title,n?.title,n?.event,n?.publisher,n?.byline,n?.dateline,n?.year,byId.get(id)?.en].filter(Boolean).join(' ');const parts=d.parts.map(p=>({p,key:norm(p)}));sourceIndex.push({id,d,n,title,key:norm(title),parts,full:parts.map(x=>x.key).join(' ')})}}
reindex();
window.AGI_REGISTER_PUBLIC_DOC=(id,parts)=>{if(typeof id!=='string'||!byId.has(id)||!Array.isArray(parts))return false;add(id,parts.filter(x=>typeof x==='string').map(x=>x.slice(0,12000)));reindex();return true};
function recordsFor(q,ids=null){const tt=queryWords(q).map(norm),c=norm(q);if(!tt.length)return [];const scope=ids?new Set(ids):null;const out=[];for(const r of sourceIndex){if(scope&&!scope.has(r.id))continue;let score=0,m=0;for(const t of tt){let hit=0;if(r.key.includes(t))hit+=13;if(r.full.includes(t))hit+=4;if(hit){score+=hit;m++}}if(c.length>=3&&c.length<=30&&r.key.includes(c))score+=22;if(m>=2)score+=m*3;if(score>=4)out.push({...r,score})}return out.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))}
function passages(r,q,count=2){const tt=queryWords(q).map(norm);return r.parts.map((x,i)=>({p:x.p,i,score:tt.reduce((s,t)=>s+(x.key.includes(t)?5:0),0)+(x.p.length>=55?1:0)})).filter(x=>x.p.length>=24).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,count).map(x=>x.p)}
function agiTopic(id){return agiTopics.get(id)}
function agiAnswer(id,mode='normal',q=''){const t=agiTopic(id);if(!t)return null;const base=answerTopic(t,mode==='short'?'short':'normal');if(mode==='detail'){const rs=recordsFor(t.a[0]+' '+q,t.docs).filter(r=>r.n);if(rs.length){const r=rs[(state.detailIndex||0)%rs.length];state.detailIndex=(state.detailIndex||0)+1;const p=passages(r,q||t.a[0],2);if(p.length)base.text=rotate('opening',openings)+'\n\n'+t.answer+'\n\n'+t.detail+'\n\n[관련 보도 · '+r.n.year+'년]\n'+p.join('\n\n')+'\n\n'+rotate('closing',closings);base.docs=[...new Set([r.id,...base.docs])].slice(0,4)}}return base}
function distance(a,b){if(Math.abs(a.length-b.length)>1)return 99;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const row=[i];for(let k=1;k<=b.length;k++)row[k]=Math.min(p[k]+1,row[k-1]+1,p[k-1]+(a[i-1]===b[k-1]?0:1));p=row}return p[b.length]}
function typo(q){const tks=words(q).map(w=>w.replace(/(이란|이라는|에서는|에서|에게|으로|인데|이야|은|는|이|가|을|를|의|에|도|야|랑)$/,'')).filter(w=>w.length>=3);let best=null,amb=false;for(const w of tks)for(const [id,aliases] of Object.entries(entityNames))for(const a of aliases){const n=norm(a);if(n.length<3||n.length>12||w===n)continue;const d=distance(w,n);if(d!==1)continue;const sc=1/Math.max(n.length,w.length);if(!best||sc<best.score){best={id,w,score:sc};amb=false}else if(sc===best.score&&id!==best.id)amb=true}return amb?null:best}
function bestTopic(q){const c=norm(q),e=entityHits(q),m=matches(q);
 if(/벨벳/.test(c)&&/(수장|대표|보스|우두머리|회장|창설자)/.test(c))return 'velvet-head';
 if(/아틀라스/.test(c)&&/(직위|직책|정원|목록|선점)/.test(c)&&!/(공석|자리남|현황|가능여부|누가)/.test(c))return 'atlas-slots';
 if(/배틀앤젤/.test(c)&&/(선점|종류|직위|정원|목록)/.test(c))return 'angel-slots';
 if(/슬레이어/.test(c)&&/(선점|종류|직위|정원|목록)/.test(c))return 'slayer-slots';
 if(c.includes('괴이화')&&c.includes('광포화')&&/(차이|구별|같은|동일)/.test(c))return 'rampage-diff';
 if(c.includes('뮤턴트')&&/(사회생활|취업|직장|일할|일반인|사람처럼|시민|이성유지|자아유지)/.test(c))return 'mutant-life';
 if(c.includes('뮤턴트')&&/(기준|조건|능력만|특이한능력)/.test(c))return 'mutant-definition';
 if(/(후천|나중|이후|안정.*후|각성.*후|안정적으로각성)/.test(c)&&/(괴이화|광포화)/.test(c))return 'later-mutation';
 if(e.includes('nemesis')&&/(정전|범인|책임)/.test(c))return 'nemesis-incident';
 if(e.includes('nemesis')&&e.includes('arc'))return 'nemesis-arc';
 if(e.includes('nemesis')&&/(창립|설립|수장|만들|결성)/.test(c))return 'nemesis-founder';
 if(c.includes('지부장')&&/(나이|연령|몇살)/.test(c))return 'branch-age';
 if(/(부캐|부계정|다계정)/.test(c))return 'alts';
 if(/(선점|직책)/.test(c)&&/(공석|자리|남|가능|현황)/.test(c))return 'claim-current';
 if(/(추천|아이디어|구상|짜줘|만들어)/.test(c)&&/(능력|초능력|사이킥)/.test(c)&&!e.some(x=>['one','omega','nemesis'].includes(x)))return 'ability-design';
 if(/(추천|아이디어|구상|짜줘|만들어)/.test(c)&&/(자캐|캐릭터)/.test(c))return 'character-idea';
 if(/(추천|들어가|가입할|어디가좋|어디가맞)/.test(c)&&/(포스|아틀라스|기관|세력|소속)/.test(c))return e.includes('force')&&e.includes('atlas')?'force-choice':'join-faction';
 if(e.includes('one')){if(/(몇살|나이|연령|몇세)/.test(c))return 'birth-time';if(/(본명|이름)/.test(c))return 'one-name';if(/(능력|불로|염동)/.test(c))return 'one-power';if(/(불치병|병명|광고|모델)/.test(c))return 'one-health'}
 const specific=m.find(x=>!generalTopics.has(x.t.id));return specific?.t.id||m[0]?.t.id||null
}
function contextualReply(q){const t=state.lastTopic;if(!t)return null;const c=norm(q);if(entityHits(q).length||! /^(그럼|그러면|그래서|그거|그건|그쪽|그기관|그조직|그사람|그녀|그는|걔|언제|누가|왜|어떻게|어디|몇살|몇명|무슨능력|어떤능력|창립자|창립연도|설립연도|수장|대표|본명|이름|나이|능력|자세히|더자세히|더알려|좀더|추가|짧게|간단|한줄|요약|관련|다른기사|또|그외|더있)/.test(c))return null;
 if(t.id.startsWith('nemesis')&&/(창립|설립|수장|대표|누가|만들|언제|결성)/.test(c))return agiAnswer('nemesis-founder');
 if(t.id.startsWith('nemesis')&&/(정전|책임|범인)/.test(c))return agiAnswer('nemesis-incident');
 if(['one','one-name','one-power','birth-time','one-health'].includes(t.id)){if(/(몇살|나이|몇세|연령)/.test(c))return agiAnswer('birth-time');if(/(이름|본명|누구)/.test(c))return agiAnswer('one-name');if(/(능력|염동|불로)/.test(c))return agiAnswer('one-power');if(/(병|광고|모델)/.test(c))return agiAnswer('one-health')}
 if(/(수장|대표|현직|국장|총사령관|회장)/.test(c)&&['force','atlas','arc','asylum','enterprise','velvet'].includes(t.id))return result('삐빅. 해당 기관의 현직 수장 및 최신 직책 선점 명단은 현재 확인되지 않습니다. 임의로 이름을 확정하지 않습니다, 냥.',['notices','organizations',...t.docs],t);
 if(/(짧게|간단|한줄|요약|핵심)/.test(c))return agiAnswer(t.id,'short',q);
 const rs=recordsFor(t.a[0]+' '+q,t.docs).filter(r=>r.n);
 if(/(왜|어떻게|근거|출처|기사|관련자료|다른기록|다른기사)/.test(c)&&rs.length){const r=rs[(state.detailIndex||0)%rs.length];state.detailIndex=(state.detailIndex||0)+1;return result('삐빅. 직전 문의의 관련 기록을 추가로 전달드립니다.\n\n'+r.n.year+'년 보도 「'+r.n.title+'」\n\n'+passages(r,t.a[0]+' '+q,2).join('\n\n')+'\n\n'+rotate('closing',closings),[r.id,...t.docs],t)}
 return agiAnswer(t.id,/(언제|창설|설립|어디)/.test(c)?'normal':'detail',q)
}
function rememberReply(q,reply){if(reply.topic){if(state.lastTopic?.id!==reply.topic.id)state.detailIndex=0;state.lastTopic=reply.topic;state.contextQuestion=q;state.contextDocs=reply.docs;state.contextReply=reply.text}else if(reply.docs?.length&&!reply.casual){const e=entityHits(q);if(e.length===1)state.lastTopic=agiTopic(e[0]);else state.lastTopic=null;state.contextQuestion=q;state.contextDocs=reply.docs;state.contextReply=reply.text}state.last=reply;state.question=q;state.turns=state.turns||[];state.turns.push({q,answer:reply.text,docs:reply.docs});if(state.turns.length>24)state.turns.shift()}
function chooseArchive(q){
 const s=q.trim(),c=norm(s);
 if(/^[ㅋㅎ]+[!?.~ㅋㅎ]*$/.test(s)){const d=agiDialogue.find(x=>x.id==='laugh');const r=result(d?rotate('extra:laugh',d.answers):rotate('joke',voice.joke));r.casual=true;return r}
 if(!c)return result('삐빅. 문의하실 사항을 입력해 주십시오, 냥.');
 if(/(죽고싶|자살|자해하고|스스로죽|목숨끊)/.test(c)){state.quiz=null;return result('시민님의 안전이 우선입니다. 지금 자신을 해칠 위험이 있다면 가까운 사람이나 현지 응급서비스에 즉시 도움을 요청해 주십시오. 본 시스템은 전문적인 도움을 대신할 수 없습니다.')}
 if(state.quiz){const z=state.quiz;
  if(/^(퀴즈그만|그만|취소|퀴즈취소|문제그만)$/.test(c)){state.quiz=null;return result('퀴즈를 종료하였습니다, 냥.')}
  if(/^(힌트|힌트줘|도움)$/.test(c))return result('관련 기록을 첨부합니다. 열람하신 뒤 답변해 주십시오, 냥.',[z.doc]);
  if(/^(정답|모르겠|몰라|포기|답알려)/.test(c)){state.quiz=null;return result('정답을 공개합니다. '+z.explain,[z.doc])}
  const a=z.answers.map(norm).filter(Boolean),v=c.replace(/(입니다|이에요|예요|이야|이요|같아|같습니다|인듯|일듯|겠지|인가요|인가|임|다)$/,'');
  if(a.some(w=>w===c||w===v)){state.quiz=null;return result('삐빅. 정답입니다.\n\n'+z.explain+'\n\n다음 문제를 원하시면 퀴즈라고 입력해 주십시오, 냥.',[z.doc])}
  if(c.length<=20&&!/(뭐야|뭔지|알려|설명|누구야|궁금|기사)/.test(c)){state.quiz=null;return result('아쉽습니다. 정답을 공개합니다.\n\n'+z.explain+'\n\n다시 도전하시려면 퀴즈라고 입력해 주십시오.',[z.doc])}
  state.quiz=null;
 }
 const nick=s.match(/^(?:내\s*이름은|나를|저를)\s*([가-힣A-Za-z0-9 _-]{1,20}?)(?:\s*(?:이라고|라고|으로)?\s*불러(?:줘|주세요)?|\s*(?:이야|야|입니다|이에요|예요))?[.!?~]*$/i);
 if(nick&&!/(기억|개인정보|전화번호|주소)/.test(nick[1])){state.nickname=nick[1].trim();return result('삐빅. 현재 대화의 호칭을 「'+state.nickname+'」(으)로 설정했습니다. 페이지를 새로 열면 초기화됩니다, 냥.')}
 if(/(내이름뭐|내이름기억|나뭐라고불러|나기억해)/.test(c))return result(state.nickname?'현재 세션의 호칭은 「'+state.nickname+'」입니다, 냥.':'별도로 등록된 호칭은 없습니다. 나를 ○○라고 불러, 라고 입력하실 수 있습니다.');
 if(/^(기억지워|호칭삭제|내이름잊어|나잊어|기억초기화)$/.test(c)){state.nickname=null;return result('현재 세션의 호칭을 초기화하였습니다, 냥.')}
 if(/(퀴즈|문제내|문제내줘|맞춰볼)/.test(c)&&agiQuizzes.length){const z=agiQuizzes[(state.quizIndex=(state.quizIndex??-1)+1)%agiQuizzes.length];state.quiz=z;return result('삐빅. 기록 확인용 퀴즈입니다.\n\n'+z.question+'\n\n정답 또는 힌트를 입력해 주십시오, 냥.')}
 if(/(랜덤|아무기사|아무문서|무작위|흥미로운기사|읽을거리)/.test(c)){const a=historicalNews[(state.randomIndex=(state.randomIndex??-1)+1)%historicalNews.length];return result('삐빅. 열람 자료 한 건을 선정했습니다.\n\n'+a.year+'년 · '+a.title+'\n'+a.deck+'\n\n아래 문서를 확인해 주십시오, 냥.',[a.id,'timeline-news'])}
 if(/(지금몇시|현재시간|지금시간|몇시야|오늘몇일|오늘날짜|현재날짜)/.test(c)&&!/(2086|작중)/.test(c)){const time=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());return result('삐빅. 사이트의 시간 기준은 한국 시간 '+time+'입니다. 작중 연도는 2086년입니다, 냥.')}
 if(/(날씨|기온|비와|비오|눈와|눈오|춥냐|덥냐)/.test(c)&&!/(세계관|설정|205[2-9]|206\d|207\d|208[0-6])/.test(c)){const w=document.getElementById('city-weather-summary')?.textContent;return result(w?'삐빅. 대문의 기상 상태입니다.\n\n'+w+'\n\n대문을 터치하면 동일한 정보를 확인하실 수 있습니다, 냥.':'현재 기상 정보는 확인되지 않습니다. 시간과 계절에 따른 대문 연출을 참고하십시오.')}
 const follow=contextualReply(q);if(follow)return follow;
 const e=entityHits(q),id=bestTopic(q),t=id&&agiTopic(id);
 if(!e.length&&/^(나|저|오늘|요즘|진짜|너무|그냥|좀)*(좀|진짜|너무|오늘|요즘)*(힘들|지쳤|슬퍼|우울|속상|외로|기분안|기분나|불안|울고싶|서러)/.test(c)){const d=agiDialogue.find(x=>x.id==='sad');const r=result(d?rotate('extra:sad',d.answers):'시민님의 이야기를 더 들려주셔도 됩니다, 냥.');r.casual=true;return r}
 if(!e.length&&/(기관장|기관수장|조직수장|총사령관|현직수장|현직국장|현직회장)/.test(c)&&/(누구|누가|확인|명단|현재|현직)/.test(c))return result('삐빅. 현재 모든 기관의 최신 수장 및 직책 선점 명단은 공개 기록으로 확인되지 않습니다. 운영진의 최신 공지를 참고해 주십시오, 냥.',['notices','organizations','guide']);
 const year=s.match(/20[5-8]\d/)?.[0];
 if(year&&(!e.length||/^(20[5-8]\d)(년)?(에|은|는|기사|뉴스|사건|연표|뭐)/.test(c))){const related=yearRecords(year);if(related.length)return result('삐빅. '+year+'년 관련 기록 '+related.length+'건을 확인하였습니다.\n\n'+related.map((a,i)=>(i+1)+'. '+a.event+'\n'+a.deck).join('\n\n')+'\n\n'+rotate('closing',closings),related.map(a=>a.id).concat('history'))}
 const compare=/(차이|비교|다른점|다른거|구별|vs|둘다|둘의|뭐가달라)/.test(c);
 if(compare&&e.length>=2&&!['rampage-diff','nemesis-arc','atlas-hero','force-choice'].includes(id)){const pair=e.map(agiTopic).filter(Boolean).slice(0,3);return result('삐빅. 문의하신 항목을 구분하여 안내드립니다.\n\n'+pair.map((v,i)=>['①','②','③'][i]+' '+v.answer+'\n'+v.detail).join('\n\n')+'\n\n'+rotate('closing',closings),pair.flatMap(v=>v.docs))}
 const clauses=s.split(/\n+|[?？]+\s*|(?:\s그리고\s)|(?:\s또한\s)/).map(x=>x.trim()).filter(Boolean);
 if(clauses.length>1){const selected=[...new Set(clauses.map(bestTopic).filter(Boolean))].map(agiTopic).filter(Boolean).slice(0,4);if(selected.length>1)return result('삐빅. 복수 문의에 관하여 순차적으로 안내드립니다.\n\n'+selected.map((v,i)=>['①','②','③','④'][i]+' '+v.answer+'\n'+v.detail).join('\n\n')+'\n\n'+rotate('closing',closings),selected.flatMap(v=>v.docs))}
 const retrieved=recordsFor(q);
 const named=retrieved.find(r=>r.n&&queryWords(q).some(w=>w.length>=3&&[r.n.byline,r.n.publisher,r.n.dateline].some(v=>norm(v).includes(norm(w)))));
 if(named&&(!t||/(기자|언론사|취재|보도|기사|신문)/.test(c))){const a=named.n;return result('삐빅. 관련 보도 기록을 확인했습니다.\n\n'+a.publisher+' / '+a.year+'년 / '+a.byline+'\n「'+a.title+'」\n\n'+passages(named,q,2).join('\n\n')+'\n\n'+rotate('closing',closings),[a.id,...retrieved.filter(r=>r.n&&r.id!==a.id).slice(0,2).map(r=>r.id)])}
 if(t&&!generalTopics.has(id)){if(/(수장|대표|현직|국장|총사령관|회장)/.test(c)&&['force','atlas','arc','asylum','enterprise','velvet'].includes(id))return result('삐빅. 해당 기관의 현직 수장 및 최신 선점 명단은 확인되지 않습니다. 임의의 이름을 안내하지 않습니다, 냥.',['notices','organizations',...t.docs],t);return agiAnswer(id,/(한줄|짧게|간단|요약|핵심)/.test(c)?'short':/(자세|상세|길게|구체|전문)/.test(c)?'detail':'normal',q)}
 const intent=agiDialogue.find(x=>x.re.test(c));
 if(intent){const reply=result(rotate('extra:'+intent.id,intent.answers),intent.docs||[]);reply.casual=true;if(state.nickname&&['hello','call','status','thanks','farewell'].includes(intent.id))reply.text=state.nickname+'님. '+reply.text;return reply}
 if(t)return agiAnswer(id,'normal',q);
 const fuzzy=typo(q);if(fuzzy){const reply=agiAnswer(fuzzy.id,'normal',q);if(reply){reply.text='삐빅. 「'+fuzzy.w+'」를 「'+agiTopic(fuzzy.id).a[0]+'」(으)로 해석했습니다. 다른 대상을 뜻하셨다면 정정해 주십시오.\n\n'+reply.text;return reply}}
 if(retrieved[0]?.score>=12){const r=retrieved[0],p=passages(r,q,/(자세|상세|길게)/.test(c)?3:2);if(p.length)return result('삐빅. 관련 공개 기록을 확인하였습니다.\n\n'+(r.n?r.n.year+'년 · '+r.n.publisher+'\n「'+r.n.title+'」':'「'+r.d.title+'」')+'\n\n'+p.join('\n\n')+'\n\n'+rotate('closing',closings),retrieved.slice(0,4).map(x=>x.id))}
 return chooseLegacy(q);
}

const socialEngine=window.AGISocialEngine?.create({
 state,result,archive:chooseArchive,
 inspect(q){
  const m=matches(q),ents=entityHits(q),c=norm(q);
  const roleStrong=m.some(x=>x.t.id.startsWith('org-')&&x.score>=5);
  const specific=m.find(x=>!generalTopics.has(x.t.id)&&x.score>=4);
  const strong=!!specific||m.some(x=>x.score>=5)||/^(세계관|기관|연혁|연표|뉴스|운영규칙|등급제|선점|인장|화폐)$/.test(c);
  const recordStrong=recordsFor(q)[0]?.score>=16;
  return {entities:ents,roleStrong,strong,recordStrong,fuzzy:!!typo(q)};
 }
});
function choose(q){return socialEngine?socialEngine.respond(q):chooseArchive(q)}
const log=document.getElementById('mew-log'),form=document.getElementById('mew-form'),input=document.getElementById('mew-input'),send=document.getElementById('mew-send'),status=document.getElementById('mew-status'),sprite=document.getElementById('mew-sprite'),reset=document.getElementById('mew-reset');
function docLinks(ids){const wrap=make('div','mew-links');ids.forEach(id=>{const d=byId.get(id);if(!d)return;const a=make('a','mew-doc');a.href='#'+id;const aData=historicalNewsById.get(id);const mark=make('span','mew-doc-mark',d.category?'DIR':'TXT');const box=make('span','mew-doc-copy');box.append(make('strong','',aData?aData.year+' · '+aData.title:d.ko));let hint=d.category?'폴더 열기':library.has(id)?'문서 열기':'본문 미등록';box.append(make('small','',hint));a.append(mark,box,make('span','mew-doc-arrow','↗'));wrap.append(a)});return wrap}
function message(role,text,docs,stream=false){
 if(role==='bot'&&!stream&&text!=='…')text=window.AGIPersona?.finish(text)||text;
 const row=make('div','mew-message '+role);
 const tag=make('div','mew-message-tag',role==='bot'?'#AGI / CITYNET ADMIN':'YOU');
 const content=make('div','mew-message-copy');
 if(stream){
  const accessible=make('span','sr',text),visible=make('span','agi-voice-visible','');
  visible.setAttribute('aria-hidden','true');content.append(accessible,visible);
 }else content.textContent=text;
 row.append(tag,content);
 if(docs?.length){const links=docLinks(docs);if(stream)links.hidden=true;row.append(links)}
 log.append(row);log.scrollTop=log.scrollHeight;return row;
}
function voicedReply(reply){
 reply=safeReply(reply);
 const pet=window.AGIPet;
 if(!pet?.active){message('bot',reply.text,reply.docs);face(reply.agiMood);return}
 const row=message('bot',reply.text,reply.docs,true),visible=row.querySelector('.agi-voice-visible'),links=row.querySelector('.mew-links');
 const skip=make('button','agi-voice-skip','즉시 표시');
 skip.type='button';skip.setAttribute('aria-label','발화 건너뛰고 전체 답변 표시');
 row.querySelector('.mew-message-tag').append(skip);row.classList.add('agi-speaking');
 skip.addEventListener('click',()=>pet.finishSpeech());
 const render=(text,done)=>{
  const atBottom=log.scrollHeight-log.scrollTop-log.clientHeight<85;
  if(visible)visible.textContent=text;
  if(done){row.classList.remove('agi-speaking');skip.remove();if(links)links.hidden=false}
  if(atBottom)log.scrollTop=log.scrollHeight;
 };
 try{pet.reply(reply.text,reply.agiMood,reply.agiIntent,render)}
 catch(e){render(reply.text,true)}
}
function animate(name){if(window.AGIPet?.active)return;sprite.classList.remove('mew-hop','mew-working');void sprite.offsetWidth;sprite.classList.add(name)}
const suggestionBox=mount.querySelector('.mew-suggestions');
const defaultSuggestions=['잡담하자','대화 주제','고양이 관리자 잡담','캐릭터 창작실','랜덤 장면','밸런스 게임','세계관 퀴즈','흥미로운 기사 추천'];
function setSuggestions(values){if(!suggestionBox)return;const list=values?.length?values:defaultSuggestions;suggestionBox.replaceChildren(...list.slice(0,5).map(q=>{const b=make('button','',q);b.type='button';b.dataset.mewQuestion=q;return b}))}
function face(mood){if(window.AGIPet?.active)return;const stage=sprite.closest('.mew-stage');if(!stage)return;stage.dataset.mood=mood||'neutral';const b=stage.querySelector('.mew-chatballoon');if(b)b.textContent=mood==='playful'?'!':mood==='gentle'?'…':mood==='apology'?'?':'. . .'}
function setBusy(v,preserve=false){send.disabled=v;status.textContent=v?'RESPONDING…':'ONLINE';if(window.AGIPet?.active){window.AGIPet.thinking(v,preserve);return}if(v)animate('mew-working');else sprite.classList.remove('mew-working')}


const persona=window.AGIPersona;
let etiquetteStorage=null;try{etiquetteStorage=window.localStorage}catch{}
const etiquette=persona?.createGuard({storage:etiquetteStorage});
const notice=document.getElementById('agi-etiquette-notice');
let etiquetteTimer=null;
function refreshEtiquette(){
 const v=etiquette?.status()||{locked:false,seconds:0};
 mount.classList.toggle('agi-chat-locked',v.locked);
 if(notice){notice.hidden=!v.locked;notice.textContent=v.locked?'대화 일시 중단 · '+Math.floor(v.seconds/60)+':'+String(v.seconds%60).padStart(2,'0')+' 남음. 예의를 지켜 주시면 다시 대화할 수 있습니다, 냥.':''}
 if(v.locked){
  input.placeholder='대화 일시 중단 · '+v.seconds+'초 남음';
  send.textContent='확인';
  if(suggestionBox)for(const b of suggestionBox.querySelectorAll('button'))b.disabled=true;
  if(state.pending===null)status.textContent='PAUSED';
 }else{
  input.placeholder='궁금한 것, 오늘의 이야기, 아무 말이나…';
  send.textContent='문의';
  if(suggestionBox)for(const b of suggestionBox.querySelectorAll('button'))b.disabled=false;
  if(state.pending===null)status.textContent='ONLINE';
  if(etiquetteTimer!==null){clearInterval(etiquetteTimer);etiquetteTimer=null}
 }
 return v;
}
function watchEtiquette(){const s=refreshEtiquette();if(s.locked&&etiquetteTimer===null)etiquetteTimer=setInterval(refreshEtiquette,1000)}
function safeReply(reply){
 return persona?.messageText(reply)||reply;
}
function ask(q){
 q=String(q||'').trim().slice(0,1200);
 if(!q||state.pending!==null)return;
 window.AGIPet?.unlock();window.AGIPet?.finishSpeech();
 const verdict=etiquette?.inspect(q);
 if(verdict&&!verdict.allowed){
  input.value='';
  if(verdict.reason==='abuse'){
   const warning=verdict.strikes===1?'앗. 서로 기분 좋게 대화하고 싶습니다. 욕설이나 모욕적인 표현이 확인되어 1분간 대화를 중단하겠습니다. 시간이 지나면 다시 정중하게 이야기해 주십시오, 냥.':verdict.strikes===2?'다시 부적절한 표현이 확인되었습니다. 이번에는 3분간 대화를 중단하겠습니다. 서로 존중하는 말을 사용해 주시면 감사하겠습니다, 냥.':'부적절한 표현이 반복되어 5분간 대화를 중단하겠습니다. 이후에는 다정하고 예의 바른 표현으로 말씀해 주십시오, 냥.';
   voicedReply({text:warning,docs:[],casual:true,agiIntent:'etiquette',agiMood:'apology'});
  }
  watchEtiquette();return;
 }
 message('user',q);input.value='';let reply;
 try{reply=safeReply(window.AGIPet?.chatCommand(q)||choose(q))}catch(e){reply=safeReply(say('error'))}
 state.count++;setBusy(true,reply.agiIntent==='pet-command'||reply.agiIntent==='pet-status');
 const waiting=message('bot',reply.casual?'…':rotate('working',voice.working));waiting.classList.add('mew-waiting');
 state.pending=setTimeout(()=>{
  waiting.remove();state.pending=null;setBusy(false);rememberReply(q,reply);voicedReply(reply);setSuggestions(reply.suggestions);
  while(log.children.length>90)log.firstElementChild.remove();if(reply.agiMood!=='gentle')animate('mew-hop');
  watchEtiquette();
 },180+Math.min(420,reply.text.length*.65));
}

function welcome(){message('bot',rotate('welcome',voice.welcome));}
form.addEventListener('submit',e=>{e.preventDefault();ask(input.value)});
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault()});
suggestionBox?.addEventListener('click',e=>{const b=e.target.closest('[data-mew-question]');if(b&&suggestionBox.contains(b))ask(b.dataset.mewQuestion)});
reset.addEventListener('click',()=>{if(state.pending!==null){clearTimeout(state.pending);state.pending=null}state.last=null;state.lastTopic=null;state.question='';state.count=0;state.detailIndex=0;state.contextQuestion='';state.contextDocs=[];state.contextReply='';state.turns=[];state.nickname=null;state.quiz=null;state.quizIndex=-1;state.randomIndex=-1;state.seen.clear();socialEngine?.reset();window.AGIPet?.resetChat();setSuggestions();face('neutral');log.replaceChildren();setBusy(false);message('bot',rotate('reset',voice.reset));watchEtiquette();input.focus()});
sprite.addEventListener('click',()=>{if(window.AGIPet?.active||state.pending!==null)return;animate('mew-hop');const r=socialEngine?socialEngine.respond('쓰담쓰담'):result(rotate('touch-v3',[...(agiDialogue.find(x=>x.id==='pet')?.answers||[]),...voice.pet]));face('playful');message('bot',r.text,r.docs)});
setSuggestions();welcome();watchEtiquette();
})();

