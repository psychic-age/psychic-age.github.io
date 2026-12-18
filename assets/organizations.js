/* Organization documents / public role descriptions. */
(() => {
'use strict';
const data={
  "force": {
    "name": "포스",
    "en": "FORCE",
    "color": "#245BC6",
    "year": "2076",
    "type": "국제 히어로 협회 및 언론기관",
    "alt": "푸른 도심 속 은빛 날개를 단 포스 전당",
    "intro": [
      "국제 히어로 협회 및 언론기관. 사이킥 각성자의 자격을 심사하고 공인 히어로의 활동 지원, 치안 및 구조 업무, 대중 홍보를 담당한다. 중앙본부와 세계 각지의 지역 지부로 구성되며 자체 언론을 통해 기관의 소식과 히어로 활동을 보도한다.",
      "명성과 신뢰가 곧 영향력인 조직이다. 히어로는 공권력의 일원이자 대중의 관심을 받는 직업인으로, 공식 활동 실적과 사회적 평판은 물론 언론을 통해 형성되는 이미지도 중요하다. 포스는 군사기관인 아틀라스와 구별되며, 일상적인 빌런 범죄와 민간 치안은 주로 포스의 소관이다."
    ],
    "groups": [
      {
        "title": "Headquarters",
        "ko": "중앙본부 및 지역 지부",
        "roles": [
          {
            "name": "국장",
            "en": "DIRECTOR",
            "capacity": 1,
            "description": "포스의 최고 책임자. 중앙본부와 각 지역 지부의 운영을 총괄하고 기관의 대외적인 입장과 주요 정책을 결정한다. 연방정부 및 타 기관과의 협의에서 포스를 대표한다."
          },
          {
            "name": "미국 지부장",
            "en": "AMERICA BRANCH DIRECTOR",
            "capacity": 1,
            "description": "미국 권역의 포스 지부를 대표한다. 관할 지역 공인 히어로의 활동 및 구조·치안 관련 업무를 관리하고, 중앙본부와 지역 기관 사이의 협의를 담당한다."
          },
          {
            "name": "아시아 지부장",
            "en": "ASIA BRANCH DIRECTOR",
            "capacity": 1,
            "description": "아시아 권역 포스 지부의 책임자. 관할 지역 히어로의 활동을 조정하며 지역별 제도와 사회적 여건에 따른 업무를 중앙본부와 협의한다."
          },
          {
            "name": "아프리카 지부장",
            "en": "AFRICA BRANCH DIRECTOR",
            "capacity": 1,
            "description": "아프리카 권역의 포스 지부를 대표하는 직책. 지역의 히어로 활동과 구조·치안 업무를 관리하며 중앙본부 및 타 권역과의 협력을 담당한다."
          },
          {
            "name": "유럽 지부장",
            "en": "EUROPE BRANCH DIRECTOR",
            "capacity": 1,
            "description": "유럽 권역 포스 지부의 책임자. 관할 지역 공인 히어로와 관련 기관의 업무를 조율하고 포스 중앙본부의 정책을 지역의 활동 체계에 반영한다."
          },
          {
            "name": "언론 대변인",
            "en": "PRESS SPOKESPERSON",
            "capacity": 1,
            "description": "포스의 공식 입장을 외부에 전달하는 인물. 보도자료, 공식 브리핑, 언론 질의응답 등을 담당하며 기관의 활동과 관련된 공개 정보를 정리한다. 개인의 견해와 기관의 공식 발표를 구별하는 직책이다."
          },
          {
            "name": "간판 앵커",
            "en": "LEAD ANCHOR",
            "capacity": 1,
            "description": "포스 자체 언론을 대표하는 방송인. 주요 사건, 기관 발표와 히어로 관련 소식을 시민에게 전달하고 인터뷰 등을 진행한다. 대중에게 포스의 이미지를 전달하는 대표적인 언론 인물이다."
          }
        ]
      },
      {
        "title": "HERO",
        "ko": "공인 히어로 및 지원 인력",
        "roles": [
          {
            "name": "아이콘 파이브",
            "en": "ICON FIVE",
            "capacity": 5,
            "description": "포스가 선정한 다섯 명의 대표 히어로. 대중적 명성과 실적을 기준으로 선정되며, 운영 참고 티어는 1.5에 해당하나 전투력 상위 다섯 명을 뜻하지 않는다. 포스의 상징적 인물로서 대외 활동과 홍보에서 높은 주목을 받는다."
          },
          {
            "name": "네임드 히어로",
            "en": "NAMED HERO",
            "capacity": 15,
            "description": "자신의 이름과 활동 이력을 지닌 공인 히어로. 개별 사이킥 능력과 전문 분야에 따라 구조, 치안 및 시민 보호 활동에 참여한다. 아이콘 파이브와는 별도의 선점 분류다."
          },
          {
            "name": "사이드킥",
            "en": "SIDEKICK",
            "capacity": 5,
            "description": "공인 히어로의 활동을 지원하는 협력 인원. 현장 보조, 시민 안내, 구조 활동 등 자신의 능력과 전문성에 맞는 역할을 맡는다. 특정 히어로와의 관계 및 활동 방식은 개별 설정에 따라 정할 수 있다."
          },
          {
            "name": "에스코트",
            "en": "ESCORT",
            "capacity": 1,
            "description": "히어로 또는 관련 인물의 동행과 보호를 담당하는 지원 직위. 공개 행사나 공식 일정 등에서 신변 보호와 이동 지원을 맡는 형태로 설정할 수 있다. 구체적인 담당 대상은 개별 관계 설정에 따른다."
          }
        ]
      }
    ],
    "notes": [
      "아이콘 파이브는 명성과 실적으로 선정하는 포스의 대표 히어로이며 전투력 최상위 다섯 명을 뜻하지 않는다.",
      "지부장에 별도의 나이 제한은 없다. 각 직책의 실제 선점 여부는 최신 참가신청서에서 확인한다."
    ],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "timeline-news-force",
        "2076년 포스 설립"
      ],
      [
        "timeline-news-broadcast",
        "2077년 히어로 방송 산업"
      ],
      [
        "timeline-news-hero",
        "2078년 최초 남성 공인 히어로"
      ],
      [
        "hero",
        "히어로 자격과 활동"
      ],
      [
        "villain",
        "빌런의 정의"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "공인 히어로의 자격·활동과 민간 치안을 담당하는 국제 히어로 협회. 자체 언론을 함께 운영한다.",
    "sections": [
      {
        "title": "자격과 소속",
        "paragraphs": [
          "공인 히어로는 포스의 자격을 취득한 사이킥 각성자다. 자격을 가진 뒤 포스에서 활동할 수도 있고, 기업과 계약하거나 독자적으로 활동할 수도 있다. 엔터프라이즈의 전속 히어로처럼 직업상 소속과 공인 자격이 함께 존재하는 경우도 있다.",
          "포스의 기관직을 신청할 때는 현장 활동, 조직 운영, 언론 업무 가운데 인물이 맡는 일을 먼저 구분하면 직책을 이해하기 쉽다. 아이콘 파이브와 네임드 히어로, 지원 인력은 각각 별도의 선점 분류다."
        ]
      },
      {
        "title": "기관의 활동 범위",
        "paragraphs": [
          "시민 구조와 범죄 진압, 재난 대응은 히어로의 주요 활동이다. 뮤턴트 대응 군사작전을 맡는 아틀라스, 치료와 연구를 담당하는 어사일럼과 업무의 중심이 다르다.",
          "미국·아시아·아프리카·유럽 지부장은 해당 권역의 활동을 관리한다. 지부장이라는 직책이 개인의 전투력이나 특정 나이를 뜻하지는 않는다."
        ]
      }
    ]
  },
  "atlas": {
    "name": "아틀라스",
    "en": "ATLAS",
    "color": "#2A83B3",
    "year": "2066",
    "type": "국제합동군 및 기계화 특수군",
    "alt": "노을 아래 아틀라스 활주로를 지나는 전투기 편대",
    "intro": [
      "국제합동군 및 기계화 특수군. 사이킥 각성자의 군사적 활용과 뮤턴트 출현에 대응하기 위해 편성된 세계연방정부 산하 군사기관이다. 강화 외골격, 전투 의체, 무인 병기 등 첨단 군사기술을 운용하며 사이킥 각성자와 뮤턴트를 병력으로 수용한다.",
      "포스의 치안 활동과 달리 뮤턴트 대응 군사작전과 대규모 무력 충돌을 담당한다. 타고난 초능력만큼이나 장비의 성능과 숙련도가 중시된다. 2066년 창설 이후 여성 특수 병종 배틀 엔젤과 남성 특수 병종 슬레이어가 차례로 편성되었다."
    ],
    "groups": [
      {
        "title": "Supreme Command",
        "ko": "최고 지휘부",
        "note": "면접직",
        "roles": [
          {
            "name": "총사령관",
            "en": "SUPREME COMMANDER",
            "description": "아틀라스의 군사 최고 책임자. 국제합동군과 특수전력의 전반적인 운영 방향을 결정하고 세계연방정부 및 관계 기관과의 협의에서 아틀라스를 대표한다. 지휘권을 가진 직책으로, 개인의 사이킥 능력과 지위는 구별된다.",
            "capacity": 1,
            "age": "50세 이상"
          },
          {
            "name": "특수전력 복지국장",
            "en": "DIRECTOR OF SPECIAL FORCES WELFARE",
            "description": "배틀 엔젤과 슬레이어 등 특수전력의 복무 여건과 복지, 건강 및 재활 관련 행정을 총괄하는 책임자. 특수 병종 개개인의 상태가 서로 다르므로 의료기관 및 지휘부와 협의하여 지원 업무를 조정한다.",
            "capacity": 1
          }
        ]
      },
      {
        "title": "Battle Angels : Lineage of THE ONE",
        "ko": "배틀 엔젤 · 더 원의 계보",
        "description": "원형 사이킥 인자와 관련된 여성 특수 병종. 2070년 개발 계획 승인, 2072년 첫 실전 배치. SERAPH·HALO·SAINT는 각각 독립된 선점직이며 명칭에 따른 개별 능력과 전담 임무는 정해진 자료가 없는 한 일률적으로 부여하지 않는다.",
        "roles": [
          {
            "name": "세라프",
            "en": "SERAPH",
            "description": "배틀 엔젤의 세 가지 개별 선점직 가운데 하나. 더 원의 원형 인자를 바탕으로 성립한 여성 특수전력의 구성원으로서 복무 이력, 사이킥 능력, 전용 장비 및 성격을 개별 설정에 맞춰 구성한다.",
            "capacity": 1
          },
          {
            "name": "헤일로",
            "en": "HALO",
            "description": "배틀 엔젤 소속의 독립 선점직. 명칭만으로 방어계나 보조계의 능력을 강제하지 않으며, 본인의 발현 능력과 복무 배경에 따라 아틀라스 내 역할을 설정한다.",
            "capacity": 1
          },
          {
            "name": "세인트",
            "en": "SAINT",
            "description": "배틀 엔젤의 개별 선점직. 성스러운 명칭은 병종 내 식별명이며 종교적 소속이나 치유 능력을 필수로 요구하는 것은 아니다. 구체적인 전력과 인물 관계는 해당 프로필에 따른다.",
            "capacity": 1
          }
        ]
      },
      {
        "title": "Slayers : Lineage of OMEGA",
        "ko": "슬레이어 · 오메가의 계보",
        "description": "남성의 괴이화와 변이를 관리하는 특수 병종. 2075년 개발 착수, 2079년 정식 편성. 슬레이어는 의학적으로 뮤턴트에 해당하며 개체별 변이, 이성의 유지 여부, 의료적 관리 및 복무 조건에는 차이가 있다.",
        "roles": [
          {
            "name": "헬하운드",
            "en": "HELLHOUND",
            "description": "슬레이어의 독립 선점직. 괴이화된 남성 특수전력으로서의 신체 변이와 인간적 자아, 군 소속으로서의 복무를 중심으로 설정할 수 있다. 이름에 따라 특정 동물 형질이나 능력을 강제하지 않는다.",
            "capacity": 1
          },
          {
            "name": "베헤모스",
            "en": "BEHEMOTH",
            "description": "슬레이어 소속 개별 선점직. 명칭이 거대한 괴이를 연상시키더라도 신장, 체중, 신체 구조 또는 능력의 성질이 고정된 것은 아니다. 인물의 변이 양상과 현재 복무 상태는 프로필에 따른다.",
            "capacity": 1
          },
          {
            "name": "타이런트",
            "en": "TYRANT",
            "description": "슬레이어의 세 가지 개별 선점직 중 하나. 코드네임과 군사기관 내 소속을 제외한 구체적인 외형·능력·신체 변이 및 관계 설정은 해당 캐릭터의 승인된 프로필을 따른다.",
            "capacity": 1
          }
        ]
      }
    ],
    "notes": [
      "최고 지휘부는 면접직. 선점 전 프로필을 작성한 뒤 @#AGI를 호출한다.",
      "배틀 엔젤과 슬레이어의 여섯 선점직은 각각 정원 1명이다. 첨부 직위표에 별도 능력·서열·전담 임무가 명시되어 있지 않으므로 코드네임만으로 이를 확정하지 않는다."
    ],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "timeline-news-atlas",
        "2066년 아틀라스 창설"
      ],
      [
        "timeline-news-angel",
        "2072년 배틀 엔젤 실전 배치"
      ],
      [
        "timeline-news-slayer",
        "2079년 슬레이어 정식 편성"
      ],
      [
        "battle-angel",
        "배틀 엔젤"
      ],
      [
        "slayer",
        "슬레이어"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "뮤턴트 대응과 대규모 무력 충돌을 담당하는 연방 군사기관. 배틀 엔젤과 슬레이어를 운용한다.",
    "sections": [
      {
        "title": "의료 관리와 군사복무",
        "paragraphs": [
          "배틀 엔젤은 더 원의 원형 인자를 인공 이식받는 여성 특수 전투원이다. 어사일럼의 적합성 검사와 의료 관리를 거쳐 아틀라스에서 군사훈련과 실전 배치를 받으며, 능력과 전용 전투복은 개개인마다 다르다.",
          "슬레이어는 의학적으로 뮤턴트인 남성 특수 전투원이다. 전투 중 변이를 제한적으로 전개하고 억제장치와 전투 의체로 진행과 복귀를 관리한다. 지속적인 의료 관리가 필요하며 임무 종료 후의 복귀가 항상 보장되지는 않는다."
        ]
      },
      {
        "title": "직책과 병종을 읽는 기준",
        "paragraphs": [
          "최고 지휘부는 부대 운영과 복무 여건을 담당하는 직책이다. 배틀 엔젤과 슬레이어는 특수 병종이며, 각 코드네임은 정원 1명의 개별 선점직이다.",
          "인물의 임무 이력, 장비, 신체 상태와 의료 관리 방식은 해당 프로필에서 구체화할 수 있다. 코드네임만으로 전투력 서열이나 특정 능력이 고정되지는 않는다."
        ]
      }
    ],
    "relations": [
      {
        "name": "타르타로스",
        "text": "크로스 시티에서 폐기된 관리번호가 다시 발견되자 아틀라스가 오래된 수배 자료를 갱신한다."
      }
    ]
  },
  "arc": {
    "name": "아크",
    "en": "ARK",
    "color": "#8F2639",
    "year": "2080",
    "type": "빌런 및 범죄조직 연합체",
    "alt": "붉은 아크 간판과 전선이 얽힌 지하 거리",
    "intro": [
      "빌런 연합체. 개별 활동하던 빌런과 범죄조직들이 공동 이익을 위하여 결성했다. 가맹 세력마다 목적과 규모, 활동 방식이 다르며 연합 의장이 이들의 이해관계를 조율하고 대외적으로 아크를 대표한다.",
      "암시장의 거래부터 조직 간 협상, 공동 범죄와 히어로 대항까지. 아크의 결속은 필요에 따라 강해지고 느슨해지기를 반복한다. 구성원이 하나의 가치관이나 동일한 지휘체계를 공유하는 것은 아니며, 모든 빌런이 아크 소속인 것도 아니다."
    ],
    "groups": [
      {
        "title": "Chiefs",
        "ko": "연합 수뇌부",
        "note": "면접직",
        "roles": [
          {
            "name": "연합 의장",
            "en": "CHAIRMAN",
            "capacity": 1,
            "age": "50세 이상",
            "description": "아크를 대외적으로 대표하고 가맹 세력의 상충하는 이해관계를 조율하는 인물. 연합의 주요 의사결정과 타 세력과의 협의를 담당한다. 조직 간 독립성이 존재하므로 모든 구성원의 개별 행동을 일률적으로 대신 결정하는 직책은 아니다."
          },
          {
            "name": "연합 창설자",
            "en": "FOUNDER",
            "capacity": 1,
            "age": "60세 이상",
            "description": "아크 연합의 결성에 관여한 창설 인물. 연합의 기원과 형성 과정에 깊이 연결된 핵심 직책이며, 현재의 대외 대표자인 연합 의장과는 구별된다. 창설 당시의 관계 및 현재의 영향력은 개별 서사에서 다룰 수 있다."
          }
        ]
      },
      {
        "title": "VILLAIN",
        "ko": "빌런 및 연합 구성원",
        "roles": [
          {
            "name": "블랙리스트 식스",
            "en": "BLACKLIST SIX",
            "capacity": 6,
            "description": "세계연방이 특별 수배 대상으로 지정한 아크 소속 빌런 여섯 명. 연합 내부뿐 아니라 연방과 포스의 관련 기록에서도 특별히 주목받는 인물들이다. 선점 직위의 성격상 일반 빌런과는 구별되며 개별 능력과 전력은 캐릭터 설정에 따른다."
          },
          {
            "name": "네임드 빌런",
            "en": "NAMED VILLAIN",
            "capacity": 15,
            "description": "자신의 이름과 활동 이력을 가진 아크 소속 빌런. 독자적인 목적, 소속 조직 또는 개별 서사를 바탕으로 활동하며 연합 내에서 자신만의 입지를 형성한다. 블랙리스트 식스와는 별도의 선점 분류다."
          },
          {
            "name": "사이드킥",
            "en": "SIDEKICK",
            "capacity": 5,
            "description": "빌런 또는 연합 구성원과 협력 관계를 맺고 그 활동을 지원하는 인물. 관계의 성격과 전문 분야는 개별 설정에 따라 정해지며, 독립적인 캐릭터 서사를 지닐 수 있다."
          },
          {
            "name": "스카우트",
            "en": "SCOUT",
            "capacity": 1,
            "description": "아크와 새롭게 연결될 인물이나 세력에 관한 정보를 다루고, 연합과 신규 구성원 사이의 연락 및 접촉에 관여하는 직위. 구체적인 관계와 권한은 개별 설정 및 운영 안내에 따른다."
          }
        ]
      }
    ],
    "notes": [
      "연합 의장과 연합 창설자는 면접직이다. 연합 의장은 50세 이상, 연합 창설자는 60세 이상의 조건이 명시되어 있다.",
      "블랙리스트 식스는 세계연방이 특별 수배 대상으로 지정한 아크 소속 빌런 6인이다."
    ],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "timeline-news-arc",
        "2080년 아크 결성"
      ],
      [
        "timeline-news-under",
        "2081년 언더시티 상권 변화"
      ],
      [
        "villain",
        "빌런의 정의"
      ],
      [
        "mutant",
        "뮤턴트와 범죄행위의 구분"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "각자의 목적을 지닌 빌런과 범죄조직이 공동 이익을 위해 결성한 연합체.",
    "sections": [
      {
        "title": "연합과 개별 조직",
        "paragraphs": [
          "아크는 단일 조직에 모든 구성원이 일률적으로 복종하는 형태가 아니라, 독립적인 빌런과 범죄조직이 이해관계를 조율하는 연합이다. 연합 의장의 대표권과 개별 구성원의 활동 영역을 함께 살펴야 한다.",
          "블랙리스트 식스는 연방의 특별 수배를 받는 여섯 인물, 네임드 빌런은 별도 정원의 활동 분류다. 사이드킥과 스카우트는 협력·지원·접촉 업무를 중심으로 관계를 구성할 수 있다."
        ]
      },
      {
        "title": "빌런과 뮤턴트",
        "paragraphs": [
          "빌런은 범죄행위와 공공 안전에 대한 위협을 기준으로 하는 분류다. 비각성자, 사이킥 각성자, 뮤턴트, 의체인간 모두 빌런이 될 수 있다.",
          "괴이화 자체가 아크 가입이나 범죄성을 의미하지 않는다. 아크에 속하지 않은 독립 빌런도 존재한다."
        ]
      }
    ],
    "relations": [
      {
        "name": "타르타로스",
        "text": "아크와 정보를 교환하거나 작전에 공조하는 개체도, 아크를 적대하는 개체도 있다. 어느 한쪽의 선택도 다른 개체를 구속하지 않는다."
      }
    ]
  },
  "asylum": {
    "name": "어사일럼",
    "en": "ASYLUM",
    "color": "#8050B8",
    "year": "2068",
    "yearLabel": "연구국 출범",
    "type": "사이킥 전문 연구기관",
    "alt": "이중 나선이 떠 있는 어사일럼 실험실의 배양조",
    "intro": [
      "사이킥 전문 연구기관. 최초 사이킥 출현 후 각성자의 치료와 보호를 위해 설립되었다. 이후 사이킥 인자의 존재가 밝혀지며 각종 유전학과 신경과학, 괴이화 연구를 중심으로 세를 불렸다.",
      "더 원의 최초 각성과 오메가의 최초 변이 사례 기록을 보관하고 있으며, 사이킥 발현 원리와 뮤턴트의 치료 가능성을 지속적으로 연구한다. 연구국을 중심으로 환자의 치료, 격리병동 운영, 변이 생태 조사, 재활 및 영재 교육 등 여러 분야를 포괄한다."
    ],
    "groups": [
      {
        "title": "Research Bureau",
        "ko": "연구국",
        "roles": [
          {
            "name": "국장",
            "en": "DIRECTOR",
            "description": "어사일럼의 최고 책임자. 연구·의료·격리 및 교육 부문의 전반적인 운영을 총괄하고 기관의 연구 방향과 대외 협의를 담당한다. 더 원과 오메가의 역사적 기록 및 사이킥 인자 연구는 기관의 핵심 분야에 해당한다.",
            "capacity": 1,
            "age": "50세 이상"
          },
          {
            "name": "격리병동장",
            "en": "ISOLATION WARD DIRECTOR",
            "description": "격리병동의 운영을 책임지는 인물. 입원 및 격리 환자의 생활 환경과 진료·관찰 업무를 조율하고, 의료팀 및 관리 인력과의 협의를 통해 병동을 운영한다. 환자 개인의 구체적인 상태나 처치는 승인된 설정에 따른다.",
            "capacity": 1
          },
          {
            "name": "변이생태팀장",
            "en": "MUTATION ECOLOGY LEAD",
            "description": "변이 개체 및 변이 생태에 관한 연구를 총괄하는 책임자. 인간과 동물에게 나타나는 괴이화, 생태계의 변화, 장기 관찰 자료 등 관련 연구의 방향을 정하고 연구팀과 관계 기관의 자료를 조율한다.",
            "capacity": 1
          }
        ]
      },
      {
        "title": "Laboratory",
        "ko": "연구·의료 및 관리 부문",
        "roles": [
          {
            "name": "뮤즈",
            "en": "MUSE",
            "description": "어사일럼의 공식 간판 모델. 의료·연구 성과의 홍보, 광고 및 대외 행사에서 기관을 대표하는 인물이다. 전문 연구직이나 의료 면허를 요구하는 직위와는 구별되며 기관과 대중 사이의 접점을 이룬다.",
            "capacity": 1
          },
          {
            "name": "연구팀",
            "en": "RESEARCH TEAM",
            "description": "사이킥 인자, 유전학, 신경과학 및 괴이화 관련 연구에 참여하는 인원. 각자의 전공과 전문성에 따라 연구 주제, 기록 분석, 연구기관 간 협력 등의 역할을 맡는다.",
            "capacity": 2
          },
          {
            "name": "의료팀",
            "en": "MEDICAL TEAM",
            "description": "각성자와 일반 환자, 뮤턴트의 진료 및 건강 관리를 담당하는 의료 인력. 연구팀과 협력할 수 있으나 치료와 연구는 서로 구별되는 업무이며, 세부 전문 분야는 캐릭터 설정에 따른다.",
            "capacity": 1
          },
          {
            "name": "심리상담관",
            "en": "PSYCHOLOGICAL COUNSELOR",
            "description": "사이킥 발현과 괴이화, 격리생활 등으로 심리적인 부담을 겪는 환자 및 관련 인원을 지원하는 상담 전문직. 환자의 적응과 정서적 상태를 살피며 필요한 의료·재활 부문과 협의한다.",
            "capacity": 1
          },
          {
            "name": "실험체 관리책임자",
            "en": "SUBJECT CARE SUPERVISOR",
            "description": "연구 대상 개체의 상태 및 관련 기록, 생활 여건을 관리하는 책임자. 연구팀·의료팀·격리병동과 정보를 조율하고 대상 개체의 관리 업무를 감독한다. 개별 실험 내용과 대상자의 구체적인 조건은 별도 설정에 따른다.",
            "capacity": 1
          },
          {
            "name": "사이킥 재활지도관",
            "en": "PSYCHIC REHABILITATION INSTRUCTOR",
            "description": "각성 이후 변화된 신체와 능력에 적응하는 과정에서 재활과 일상 복귀를 지원하는 인물. 개인의 상태와 능력에 맞춰 의료팀 및 상담 부문과 협력하는 전문직이다.",
            "capacity": 1
          }
        ]
      },
      {
        "title": "Academy",
        "ko": "어사일럼 영재학술원",
        "roles": [
          {
            "name": "교사",
            "en": "TEACHER",
            "description": "어사일럼 영재학술원에서 선발된 학생을 교육하는 인물. 학술 분야와 사이킥 관련 이론, 학생의 개별 학습 계획 등 교육 업무를 담당한다. 담당 교과와 전문 분야는 개별 설정에 따른다.",
            "capacity": 1,
            "age": "30세 이상"
          },
          {
            "name": "특별선발생",
            "en": "SPECIAL SCHOLAR",
            "description": "어사일럼 영재학술원이 선발한 각성자 또는 뮤턴트. 희귀한 능력이나 뛰어난 학술적 재능을 인정받아 전액 장학 지원과 개별 교육을 제공받는다. 연구팀이나 의료팀의 정식 직원과는 구별되는 교육 대상이다.",
            "capacity": 2,
            "age": "18~20세"
          }
        ]
      }
    ],
    "notes": [
      "뮤즈는 어사일럼의 공식 모델로, 의료·연구 성과 홍보와 광고 및 대외 행사에 참여한다.",
      "특별선발생은 희귀 능력 또는 학술적 재능을 기준으로 선발되는 각성자·뮤턴트로서 전액 장학 지원과 개별 교육을 받는다."
    ],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "special",
        "더 원 및 오메가"
      ],
      [
        "timeline-news-asylum",
        "2068년 어사일럼 연구국 출범"
      ],
      [
        "timeline-news-ethics",
        "2069년 인자 연구 심의"
      ],
      [
        "factor",
        "사이킥 인자"
      ],
      [
        "original-factor",
        "원형 인자"
      ],
      [
        "mutation",
        "괴이화"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "사이킥 인자와 괴이화를 연구하며 치료·격리·재활·교육을 함께 담당하는 전문기관.",
    "sections": [
      {
        "title": "연구·치료·교육의 구분",
        "paragraphs": [
          "연구팀은 인자와 변이의 원리를 다루고, 의료팀은 환자의 진료와 건강 관리를 맡는다. 격리병동은 생활·진료·관찰의 운영 단위이며 상담과 재활은 환자의 적응을 돕는 분야다. 관련 업무가 맞닿아 있어도 각 직위가 맡는 책임은 구별된다.",
          "영재학술원의 교사와 특별선발생은 교육 부문에 속한다. 특별선발생은 연구원이나 의료직원이 아니라, 희귀 능력 또는 학술적 재능으로 장학 지원과 개별 교육을 받는 각성자·뮤턴트다."
        ]
      },
      {
        "title": "기관의 공개 활동",
        "paragraphs": [
          "뮤즈는 어사일럼의 공식 간판 모델로서 광고와 대외 행사, 의료·연구 성과 홍보에 참여한다. 모델이라는 직위가 의료 면허나 연구직을 겸한다는 뜻은 아니다.",
          "어사일럼은 배틀 엔젤의 적합성 검사와 의료 관리에도 관여한다. 특수 전력의 군사훈련과 실전 배치는 아틀라스가 담당한다."
        ]
      }
    ],
    "relations": [
      {
        "name": "타르타로스",
        "text": "적대. 초기 어사일럼의 실험에서 살아남아 탈출한 개체들은 어사일럼과 적대한다. 일부는 당시 실험에 관여한 연구자들을 지금도 추적한다."
      }
    ]
  },
  "enterprise": {
    "name": "엔터프라이즈",
    "en": "ENTERPRISE",
    "color": "#159493",
    "type": "다국적 첨단산업 복합기업",
    "alt": "드론이 오가는 엔터프라이즈 본사와 고가 철도",
    "intro": [
      "다국적 첨단산업 복합기업. 군수산업과 로봇공학 및 정보통신을 기반으로 성장한 초거대 기업이다. 정부와 민간을 가리지 않고 기술과 장비를 공급하며, 의체 개발에서 사이킥 관련 산업까지 광범위한 사업권을 보유한다.",
      "막대한 자본을 바탕으로 여러 조직과 사업적 관계를 맺고 있으며 도시 기반시설과 일상생활 곳곳에 그 제품이 사용된다. 국가기관이나 군사조직이 아닌 민간 기업으로서 자본과 기술을 통해 영향력을 행사한다."
    ],
    "groups": [
      {
        "title": "SUPREME EXECUTIVE",
        "ko": "최고 경영진",
        "roles": [
          {
            "name": "회장",
            "en": "CHAIRMAN",
            "description": "엔터프라이즈의 최고 경영 책임자. 그룹의 사업 방향과 투자·계약 등 주요 의사결정을 총괄하고 정부 및 민간의 주요 거래 관계에서 기업을 대표한다. 여러 사업부문이 지닌 이해관계를 조정하는 자리다.",
            "capacity": 1,
            "age": "40세 이상"
          },
          {
            "name": "최고기술책임자",
            "en": "CHIEF TECHNOLOGY OFFICER",
            "description": "엔터프라이즈의 기술 부문을 총괄하는 경영진. 군수·로봇공학·의체·정보통신 등 기업의 여러 기술 사업과 연구개발 방향을 조율하며 기술 전략과 제품 개발의 주요 의사결정에 관여한다.",
            "capacity": 1,
            "age": "30세 이상"
          }
        ]
      },
      {
        "title": "CORE DIVISIONS",
        "ko": "핵심 사업부문",
        "roles": [
          {
            "name": "군수사업부",
            "en": "DEFENSE BUSINESS DIVISION",
            "description": "군수 관련 사업과 정부·민간 기관에 대한 장비 공급, 계약 및 제품 관리 등을 담당하는 기업 부문. 아틀라스의 군사적 지휘체계와는 별개의 산업 조직으로, 기술과 자본을 통한 사업 운영에 중점을 둔다.",
            "capacity": 1
          },
          {
            "name": "의체개발부",
            "en": "CYBERNETICS DIVISION",
            "description": "인체 기능의 보완과 대체, 신경 접속 및 인공 장기 등 의체 관련 기술의 연구·개발을 담당하는 사업부문. 의료 및 민간 분야부터 산업용 기술까지 다양한 적용 분야를 다룬다.",
            "capacity": 1
          },
          {
            "name": "안드로이드 개발총괄",
            "en": "ANDROID DEVELOPMENT DIRECTOR",
            "description": "안드로이드 관련 제품의 개발과 기술적 방향을 총괄하는 인물. 인공지능, 인간형 기체와 접객용 제품 등 개발 분야를 조정하고 관련 기술 인력과 사업부문의 협의를 담당한다.",
            "capacity": 1
          },
          {
            "name": "우주 산업 총괄",
            "en": "SPACE INDUSTRY DIRECTOR",
            "description": "엔터프라이즈의 우주 산업 부문을 이끈다. 인공위성 개발과 발사, 궤도 수송 사업의 투자 우선순위를 정하고, 연구진과 발사 일정을 조율하며 정부·민간 고객과의 계약을 총괄한다.",
            "capacity": 1
          },
          {
            "name": "전속 히어로",
            "en": "CONTRACTED HERO",
            "description": "엔터프라이즈와 전속 계약을 맺고 활동하는 히어로. 기업 홍보와 공식 행사 등 계약에 따른 대외 활동을 수행할 수 있으며, 공인 히어로로서의 자격이나 제도적 지위와 기업 소속은 구별된다.",
            "capacity": 3
          }
        ]
      }
    ],
    "notes": [
      "회장은 40세 이상, 최고기술책임자는 30세 이상이다.",
      "사업부문별 직위와 전속 히어로의 실제 선점 여부는 최신 신청서를 기준으로 한다."
    ],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "timeline-news-android",
        "2082년 안드로이드 산업 확대"
      ],
      [
        "timeline-news-broadcast",
        "2077년 히어로 방송 산업"
      ],
      [
        "android",
        "안드로이드"
      ],
      [
        "cyborg",
        "사이보그"
      ],
      [
        "hero",
        "히어로 자격과 활동"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "군수·로봇공학·의체·정보통신 기술을 공급하는 다국적 민간 기업.",
    "sections": [
      {
        "title": "기술 공급과 기업 계약",
        "paragraphs": [
          "엔터프라이즈의 군수사업부는 장비를 공급하는 기업 부문이다. 군을 지휘하는 아틀라스와 달리 개발·생산·계약 등 산업 활동을 중심으로 움직인다. 의체와 안드로이드 분야도 각각의 기술과 사업을 다룬다.",
          "전속 히어로는 기업과의 계약에 따라 홍보와 공식 행사 등 대외 활동에 참여할 수 있다. 포스의 공인 자격과 엔터프라이즈 소속은 서로 다른 기준이므로 함께 설정할 수 있다."
        ]
      },
      {
        "title": "의체와 안드로이드",
        "paragraphs": [
          "의체를 이식한 인간은 사이보그다. 사이킥 각성자와 뮤턴트도 의체를 사용할 수 있다. 안드로이드는 인공지능과 기계식 신체로 제작된 인공 생명체이며, 인간과 닮은 모델도 사이킥 인자를 발현하지 않는다."
        ]
      }
    ]
  },
  "velvet": {
    "name": "벨벳",
    "en": "VELVET",
    "color": "#EC2993",
    "type": "크로스 시티 최대 환락가",
    "alt": "전구와 분홍빛 아치가 이어진 벨벳의 밤거리",
    "intro": [
      "크로스 시티 최대 환락가. 카지노와 클럽, 공연장과 성인 유흥업소, 안드로이드 접객시설이 밀집한 도시의 향락 중심지다. 고급 회원제 업소에서 지하 무허가 영업장에 이르기까지 사업 형태도 다양하다.",
      "벨벳은 단일한 지휘체계를 가진 하나의 조직이 아니다. 개별 업소와 하위 세력이 각각의 사업과 이해관계를 지니며, 지하 유통망과 관련된 거물들도 이곳을 중심으로 활동한다. 벨벳 전체를 대표하는 수장 설정은 허용되지 않는다."
    ],
    "groups": [
      {
        "title": "Leading Figures",
        "ko": "벨벳의 주요 인물",
        "roles": [
          {
            "name": "암시장 대부",
            "en": "BLACK MARKET FIGURE",
            "description": "벨벳의 지하 유통망을 대표하는 거물 중 하나. 다양한 업소 및 비공식 상권과의 관계를 중심으로 서사를 구성할 수 있다. 다른 조직과의 거래 및 인맥은 상대 오너와 조율하며 벨벳 전체에 대한 독점적 지배권을 뜻하지 않는다."
          },
          {
            "name": "지하투기장 챔피언",
            "en": "UNDERGROUND ARENA CHAMPION",
            "description": "벨벳 지하 투기장에서 명성을 얻은 대표적인 인물. 대중의 관심과 평판, 투기장과의 관계 등을 중심으로 활동한다. 챔피언이라는 명칭이 다른 캐릭터와의 전투에서 승리를 보장하거나 전체 세계관의 전투력 순위를 뜻하지 않는다."
          },
          {
            "name": "카지노 총지배인",
            "en": "CASINO GENERAL MANAGER",
            "description": "개별 카지노의 운영과 고객 응대, 직원 및 관련 사업의 전반적인 관리에 책임을 지는 인물. 벨벳의 유흥 산업에 상당한 이해관계를 가지지만 그 권한은 개별 사업체와 설정에 따른다."
          },
          {
            "name": "비인가 시술소장",
            "en": "UNLICENSED CLINIC DIRECTOR",
            "description": "정식 인가를 받지 않은 시술소를 운영하는 인물. 의체 및 의료 관련 기술, 지하 상권과 환자 및 고객과의 관계 등을 중심으로 설정할 수 있다. 구체적인 의료 시술 방식이나 타 인물과의 관계는 별도 설정에 따른다."
          }
        ]
      },
      {
        "title": "GC",
        "ko": "일반 구성원 및 개별 업소",
        "roles": [
          {
            "name": "벨벳 구성원",
            "en": "GC",
            "description": "벨벳 내에서 개별 사업체를 운영하거나 관련 산업에 종사하는 인물의 신청 분류. 클럽 오너, 카지노 운영자, 바 사장, 호스트·호스티스, 접객용 안드로이드, 가수, DJ, 아이돌, 바텐더, 카지노 딜러, 스카우트, 업소 경호원, 브로커 등 다양한 직업으로 구성할 수 있다.",
            "capacity": 20
          }
        ]
      }
    ],
    "notes": [
      "Leading Figures는 벨벳 지하 유통망의 거물들이다. 선점 증설은 건문신(건의·문의 신청)을 통해 요청한다.",
      "타 조직과의 비공식 거래 및 인맥은 해당 오너와 조율한다.",
      "벨벳 전체를 대표하는 수장 설정은 불가. 개별 업소 및 하위 세력 창설은 가능하며, 관련 선점 증설을 원할 경우 건문신에 @#AGI를 호출한다."
    ],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "locations",
        "크로스 시티 주요 장소"
      ],
      [
        "timeline-news-android",
        "2082년 안드로이드 산업 확대"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "다양한 업소와 하위 세력이 공존하는 크로스 시티의 환락가. 하나의 조직이나 단일 수장으로 묶이지 않는다.",
    "sections": [
      {
        "title": "업소와 인맥을 중심으로 활동",
        "paragraphs": [
          "벨벳 인물은 개별 업소의 운영자·종사자·고객, 또는 지하 상권과 연결된 인물로 관계를 맺을 수 있다. 같은 벨벳에 속해도 사업체와 이해관계가 다르므로 모든 인물이 하나의 지휘체계 아래 놓이지 않는다.",
          "GC는 클럽 오너, 바텐더, 딜러, 공연자, 업소 경호원, 브로커, 접객용 안드로이드 등 다양한 직업을 포괄하는 일반 구성원 분류다. 자신의 업소와 일, 타 인물과의 관계를 구체화하는 데 활용할 수 있다."
        ]
      },
      {
        "title": "주요 인물과 선점 증설",
        "paragraphs": [
          "Leading Figures는 지하 유통망과 상권의 거물들을 위한 분류다. 현재 공개 직위표에 암시장 대부·지하투기장 챔피언·카지노 총지배인·비인가 시술소장이 기재되어 있으나, 이 네 직위의 개별 정원은 명시되어 있지 않다.",
          "개별 업소와 하위 세력을 만들 수 있으며 관련 선점 증설은 건문신에서 @#AGI에게 문의한다. 타 조직과의 비공식 거래와 인맥은 상대 오너와 조율한다."
        ]
      }
    ]
  },
  "nemesis": {
    "name": "네메시스",
    "en": "NEMESIS",
    "color": "#A66F25",
    "type": "비인가 자경결사 · 사설 처형조직",
    "intro": [
      "세계연방 사법체계와 포스 공인 히어로 제도를 불신하는 소수 각성자·뮤턴트들이 결집한 정예 집단.",
      "각종 중범죄를 저지른 사이킥 범죄자들을 추적해 자체 판단 아래 응징하며, 즉결 처형까지 불사한다."
    ],
    "relations": [
      {
        "name": "포스",
        "text": "체포해야 할 범법자이자 불편한 협력자."
      },
      {
        "name": "아크",
        "text": "집요하고 잔혹한 사냥꾼."
      },
      {
        "name": "시민",
        "text": "구원자와 살인마 사이에서 평가가 극명히 갈린다."
      }
    ],
    "groups": [
      {
        "title": "EXECUTIONER",
        "ko": "집행자 · 처형자",
        "note": "면접직",
        "roles": [
          {
            "name": "집행자",
            "en": "EXECUTIONER",
            "capacity": 8,
            "description": "네메시스의 여덟 필두로 전원 동등한 지위를 지닌다. 추적·정보전·심문·침투·처형 등 활동 방식과 이능을 자유롭게 설정할 수 있다. 면접직이며 프로필 승인 후 선점 가능하다."
          }
        ]
      }
    ],
    "sections": [
      {
        "title": "위명",
        "paragraphs": [
          "집행자 전원은 아크의 블랙리스트 식스 및 포스의 아이콘 파이브와 동격, 혹은 그 이상의 위명을 지닌다."
        ]
      },
      {
        "title": "인물 지향",
        "paragraphs": [
          "정의와 잔혹성이 공존하는 입체적인 성향의 안티히어로를 지향한다. 다음과 같은 인물은 불가하다."
        ],
        "items": [
          "평면적인 선악관을 지닌 인물.",
          "지나치게 소극적이거나 겁이 많은 인물.",
          "뚜렷한 신념과 독자적인 행동력이 결여된 수동적인 인물."
        ]
      },
      {
        "title": "독립 활동과 공조",
        "paragraphs": [
          "단원 간 상명하복은 불가하다. 저마다 독립적인 활동 영역과 처벌 기준을 지니며, 필요에 따라 공조한다.",
          "불살주의자부터 처형을 원칙으로 삼는 강경파까지 성향을 자유롭게 설정할 수 있다."
        ]
      },
      {
        "title": "익명 후원자",
        "paragraphs": [
          "단원들은 각자 익명의 후원자를 통해 자금·장비·정보·은신처를 제공받는 것으로 알려져 있다. 후원자의 정체와 후원 목적은 불명이다.",
          "개별 후원자의 신원과 관계는 비밀로 남기거나 개인 서사의 맥거핀으로 활용하는 등 자유롭게 구상할 수 있다."
        ]
      },
      {
        "title": "집행자를 이해하는 기준",
        "paragraphs": [
          "네메시스의 핵심은 제도권에 대한 불신과 각자의 처벌 기준이다. 여덟 집행자는 동등한 지위에서 독립적으로 활동하며, 같은 사건을 두고도 판단과 방식이 다를 수 있다.",
          "집행자의 위명은 대외적인 명성을 설명한다. 그 명칭만으로 특정 능력, 다른 인물과의 전투 결과 또는 단원 사이의 상하관계가 정해지는 것은 아니다."
        ]
      }
    ],
    "notes": [],
    "links": [
      [
        "reservations",
        "선점 안내와 직위 비교"
      ],
      [
        "force",
        "포스 · 아이콘 파이브"
      ],
      [
        "arc",
        "아크 · 블랙리스트 식스"
      ],
      [
        "villain",
        "빌런과 뮤턴트의 구분"
      ],
      [
        "organization-relations",
        "조직 간 이해관계 및 권위·무력"
      ],
      [
        "combat-tier",
        "전투 관련 선점직 티어표"
      ]
    ],
    "summary": "제도권의 처벌을 불신하는 여덟 집행자의 비인가 자경결사. 각자의 신념과 방식으로 활동한다.",
    "alt": "황혼의 도심을 배경으로 기울어진 네메시스의 저울"
  },
  "tartarus": {
    "links": [
      [
        "asylum",
        "어사일럼"
      ],
      [
        "atlas",
        "아틀라스"
      ],
      [
        "arc",
        "아크"
      ],
      [
        "organization-relations",
        "조직 간 이해관계"
      ],
      [
        "combat-tier",
        "전투 티어표"
      ]
    ],
    "notes": [
      "타르타로스는 연방의 미회수 개체 분류에서 비롯된 비공식 집단이다. 빌런 연합과는 별개이며 선점자끼리 서로 알고 지낼 필요는 없다."
    ],
    "name": "타르타로스",
    "en": "TARTARUS",
    "color": "#000000",
    "type": "연방 미회수 개체 분류 · 1세대 사이킥 실험체",
    "intro": [
      "최초의 사이킥이 목격된 이래, 인류는 두 가지를 배웠다. 진화할 수 있다는 것. 그리고 그 진화를 기다릴 필요까지는 없다는 것.",
      "초기 어사일럼의 실험이 끝난 뒤, 죽거나 수용소로 돌아왔어야 할 실험체 일부가 행방불명되었다. 당시엔 대수롭게 여기지 않았다. 연구소 하나가 통째로 불타고, 퇴직한 연구원의 시신이 발견되고, 오래전에 폐기된 실험체 관리번호가 국제 수배 명단에 다시 등장하기 전까지는.",
      "수십 년이 흘렀다. 세계연방정부가 들어섰고, 어사일럼은 신인류의 미래를 논하는 기관이 되었다. 실험실의 낡은 장부는 기밀문서로, 도망친 실험체들은 초상 테러리스트로 이름을 바꾸었다. 세상은 그만큼 훌륭하게 발전했다.",
      "타르타로스. 심연. 가장 오래된 죄인들의 감옥.",
      "연방은 끝내 회수하지 못한 1세대 실험체들을 이 이름으로 묶었다. 정작 당사자들은 자신이 그렇게 불리는 줄도 모를 것이다. 감옥에서 빠져나온 자들에게 다시 감옥의 이름을 붙여주다니, 꽤나 심술궂은 농담이다.",
      "수장도, 본부도, 서로를 지켜야 할 의리도 없다. 누군가는 제 몸을 망가뜨린 연구자를 찾아다닌다. 어떤 이는 복수 따위 오래전에 끝냈으면서도 여전히 사람을 죽인다. 재미가 붙었다나?",
      "2086년 현재. 크로스 시티에서 오래된 관리번호들이 다시 발견되기 시작했다. 연방의 미회수 개체 기록이 다시 열리고, 아틀라스가 수배 자료를 갱신한다. 어사일럼은 침묵한다."
    ],
    "relations": [
      {
        "name": "어사일럼 · 적대",
        "text": "초기 어사일럼의 실험에서 살아남아 탈출한 개체들은 어사일럼과 적대한다. 일부는 당시 실험에 관여한 연구자들을 지금도 추적한다."
      },
      {
        "name": "아크 · 개체별 공조·적대",
        "text": "아크와 정보를 교환하거나 작전에 공조하는 개체도, 아크를 적대하는 개체도 있다. 어느 한쪽의 선택도 다른 개체를 구속하지 않는다."
      },
      {
        "name": "아틀라스 · 수배",
        "text": "크로스 시티에서 폐기된 관리번호가 다시 발견되자 아틀라스가 오래된 수배 자료를 갱신한다."
      }
    ],
    "groups": [
      {
        "title": "THE UNRECOVERED",
        "ko": "미회수 개체",
        "note": "초기 어사일럼 실험체 출신",
        "roles": [
          {
            "name": "미회수 개체",
            "en": "FIRST-GENERATION PSYCHIC SUBJECTS",
            "age": "만 50세 이상",
            "description": "각성자·뮤턴트 모두 가능. 능력의 제약과 후유증, 어사일럼과의 과거사 및 현재까지의 생존 경위를 구체적으로 작성한다."
          }
        ]
      }
    ],
    "sections": [
      {
        "title": "선점 자격 및 활동 기준",
        "items": [
          "만 50세 이상, 초기 어사일럼 실험체 출신이어야 한다.",
          "각성자와 뮤턴트 모두 선점할 수 있다.",
          "수장과 지휘체계는 없으며 선점자 간 친분은 자유다.",
          "강력한 능력에 상응하는 명확한 제약과 후유증이 필수다.",
          "독립적으로 활동하며 개별 범죄 이력과 일시적인 공조를 설정할 수 있다.",
          "어사일럼에서 겪은 일과 탈출 이후 현재까지 살아남은 경위를 구체적으로 작성한다."
        ]
      },
      {
        "title": "전투 위상과 권위",
        "paragraphs": [
          "개별 전투 위상은 네메시스 집행자와 같은 티어 1.5다. 연방이 미회수 실험체를 한데 묶은 분류로, 통합 지휘체계가 없어 조직 무력은 별도 분류하며 공적 권위는 논외로 둔다."
        ]
      }
    ],
    "summary": "초기 어사일럼에서 탈출한 1세대 실험체를 연방이 통칭하는 이름. 수장과 본부, 지휘체계가 없으며 빌런 연합에 속하지 않는다.",
    "alt": "붉은 경보등 아래 철창이 끊어진 옛 실험체 수용소"
  }
};
const E=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const css=`

.org-perspectives{margin:24px 0 29px}
.org-perspectives h2,.org-setting-section h2{font:750 20px/1.5 system-ui,-apple-system,"Malgun Gothic",sans-serif;letter-spacing:-.035em;color:#333c34;margin:0 0 13px}
.org-perspectives dl{margin:0;border-top:1px solid #d8dcd4}
.org-perspectives dl>div{display:grid;grid-template-columns:82px minmax(0,1fr);gap:17px;padding:12px 0;border-bottom:1px solid #e0e3dc}
.org-perspectives dt{font-size:13px;font-weight:700;color:var(--org)}
.org-perspectives dd{font-size:14px;line-height:1.9;margin:0;color:#535d52}
.org-setting-section{margin:27px 0 0;padding-top:21px;border-top:1px solid #dedfd9}
.org-setting-section p{font-size:15px;line-height:1.95;margin:0 0 12px}
.org-setting-section p:last-child{margin-bottom:0}
.org-setting-section ul{padding-left:21px;margin:11px 0 0}
.org-setting-section li{font-size:14px;line-height:1.9;margin:5px 0}
.org-setting-section li::marker{color:var(--org)}
@media(max-width:700px){.org-perspectives dl>div{grid-template-columns:58px minmax(0,1fr);gap:13px}.org-perspectives h2,.org-setting-section h2{font-size:18px}.org-perspectives dd,.org-setting-section p,.org-setting-section li{font-size:14px}}
.org-archive{--org:#4f5952;max-width:810px;margin:0 auto 26px;color:#282d2b;font:16px/1.95 system-ui,-apple-system,"Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
.org-archive .org-banner{margin:0 0 24px;border:1px solid #b4bab7;background:#e9ebe7;overflow:hidden;aspect-ratio:3/1}
.org-banner img{width:100%;height:100%;display:block;object-fit:cover;image-rendering:pixelated}
.org-identity{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:0 0 12px;border-bottom:2px solid var(--org);margin-bottom:17px}
.org-identity h1{font:800 clamp(29px,4.5vw,43px)/1.2 system-ui,-apple-system,"Malgun Gothic",sans-serif;color:var(--org);letter-spacing:-.045em;margin:0}
.org-identity span{font:12px/1.5 var(--font);color:#646b67;flex:none}
.org-type{font-size:14px;color:#656a67;margin-bottom:17px;font-weight:600}
.org-intro p{margin:0 0 1.15em}
.org-roles{margin-top:28px}
.org-roles h2{font:800 22px/1.45 system-ui,-apple-system,"Malgun Gothic",sans-serif;letter-spacing:-.04em;color:#2d3330;border-bottom:1px solid #babfba;padding:0 0 11px;margin:0 0 16px}
.org-group{margin:0 0 27px}
.org-group-title{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--org);margin:0 0 4px;padding:0 0 8px}
.org-group-title strong{font:17px/1.4 var(--pixel);color:var(--org)}
.org-group-title span{font-size:12px;color:#68706a}
.org-group-title small{font-size:11px;font-weight:600;margin-left:auto;color:var(--org)}
.org-group-description{font-size:14px;line-height:1.9;color:#575f5a;margin:12px 0 5px}.org-role{padding:14px 2px 15px;border-bottom:1px solid #dcded9}
.org-role-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:5px}
.org-role-name{display:flex;gap:7px;align-items:baseline;flex-wrap:wrap;min-width:0}
.org-role-name b{font-size:16px;color:#222826;letter-spacing:-.035em}
.org-role-name small{color:var(--org);font:11px/1.5 var(--font);overflow-wrap:anywhere}
.org-role-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;color:#656b65;line-height:1.4}
.org-role-meta span{border:1px solid #c5c9c3;background:#f3f4f0;padding:3px 6px}
.org-role p{font-size:14px;line-height:1.9;color:#414843;margin:0}
.org-notes{margin:22px 0 28px;padding:12px 15px;border-left:3px solid var(--org);background:#f0f2ef}
.org-notes p{font-size:13px;line-height:1.85;margin:0 0 7px}
.org-notes p:last-child{margin-bottom:0}
.org-related{margin-top:20px;border-top:1px solid #cbd0ca;padding-top:14px}
.org-related h2{font-size:16px;margin:0 0 9px}
.org-related a{display:block;padding:9px 0;border-bottom:1px solid #d8dcd6;color:var(--org);font-size:14px;line-height:1.5}
.org-related a:hover{text-decoration:underline}
.org-back{display:inline-block;margin-top:22px;font:12px/1.5 var(--font);color:#545f56}
@media(max-width:700px){.org-archive{font-size:15px;line-height:1.95}.org-archive .org-banner{margin-bottom:19px}.org-identity h1{font-size:28px}.org-identity span{font-size:10px}.org-type{font-size:12px;margin-bottom:13px}.org-role-name b{font-size:15px}.org-role-name small{font-size:10px}.org-role-head{gap:6px}.org-role p{font-size:13px}.org-roles h2{font-size:20px}.org-group-title strong{font-size:15px}.org-group-title span{font-size:11px}}
`;
function style(){if(!document.getElementById('organization-archive-style')){const el=E('style');el.id='organization-archive-style';el.textContent=css;document.head.append(el)}}
function link(id,label,cls){const a=E('a',cls,label);a.href='#'+id;return a}
function textOf(id){const d=data[id];if(!d)return [];return [d.en+' / '+d.name+' / '+d.type,...d.intro,...d.groups.flatMap(g=>[g.title+' '+g.ko+(g.note?' '+g.note:''),g.description||'',...g.roles.map(r=>r.name+' / '+r.en+(r.capacity?' 정원 '+r.capacity+'명':'')+(r.age?' '+r.age:'')+(r.free?' 자유 신청':'')+' — '+r.description)]),...(d.relations||[]).flatMap(r=>[r.name,r.text]),...(d.sections||[]).flatMap(s=>[s.title,...(s.paragraphs||[]),...(s.items||[])]),...d.notes]}
function render(id,container){
 const d=data[id];if(!d)return false;style();
 const root=E('article','org-archive');root.style.setProperty('--org',d.color);
 const banner=typeof ORGANIZATION_BANNERS!=='undefined'?ORGANIZATION_BANNERS[id]:null;if(banner){const figure=E('figure','org-banner'),im=E('img');im.alt=d.alt||d.name;im.src=banner;im.width=240;im.height=80;im.decoding='async';figure.append(im);root.append(figure);}
 if(id==='tartarus'){root.classList.add('org-tartarus');const seal=E('div','tartarus-seal');seal.innerHTML='<svg viewBox="0 0 34 34" width="68" height="68" shape-rendering="crispEdges" aria-hidden="true"><path fill="#000000" d="M3 2h19v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h2v22H3z"/><path fill="#FFFFFF" d="M4 3h18v8h8v20H4z"/><path fill="#000000" d="M23 4h1v1h1v1h1v1h1v1h1v1h1v1h-6z"/><g transform="translate(6 8) scale(.65)"><path fill="#000" fill-rule="evenodd" d="M11 1h12v2h4v3h3v4h2v11h-2v4h-3v3h-4v3h-4v2h-4v-2h-4v-3H7v-3H4v-4H2V10h2V6h3V3h4zM11 4v2H8v3H6v12h2v3h3v2h3V12H9V9h16v3h-5v14h3v-2h3v-3h2V9h-2V6h-3V4z"/><path fill="#fff" d="M16 14h2v5h-2zM16 22h2v6h-2z"/><path fill="#000" d="M8 14h3v7H8zm15 0h3v7h-3z"/></g></svg>';root.append(seal,E('p','org-type','THE UNRECOVERED · FIRST-GENERATION PSYCHIC SUBJECTS'))}
 const header=E('header','org-identity');header.append(E('h1','',d.en+' | '+d.name));if(d.year)header.append(E('span','',(d.yearLabel?d.yearLabel+' ':'EST. ')+d.year));root.append(header,E('p','org-type',d.type));
 const intro=E('section','org-intro');d.intro.forEach(p=>intro.append(E('p','',p)));root.append(intro);
 if(d.relations?.length){const section=E('section','org-perspectives'),list=E('dl');section.append(E('h2','',id==='tartarus'?'기관 및 세력과의 관계':'세력과 시민의 시선'));d.relations.forEach(r=>{const row=E('div');row.append(E('dt','',r.name),E('dd','',r.text));list.append(row)});section.append(list);root.append(section)}
 const roles=E('section','org-roles');roles.append(E('h2','',id==='tartarus'?'선점 분류':'조직 및 직위'));
 d.groups.forEach(g=>{const section=E('section','org-group'),title=E('h3','org-group-title');title.append(E('strong','',g.title),E('span','',g.ko));if(g.note)title.append(E('small','',g.note));section.append(title);if(g.description)section.append(E('p','org-group-description',g.description));
 g.roles.forEach(r=>{const item=E('article','org-role'),head=E('div','org-role-head'),name=E('div','org-role-name');name.append(E('b','',r.name),E('small','',r.en));head.append(name);
 const meta=E('div','org-role-meta');if(r.capacity)meta.append(E('span','','정원 '+r.capacity+'명'));if(r.age)meta.append(E('span','',r.age));if(r.free)meta.append(E('span','','자유 신청'));if(meta.children.length)head.append(meta);
 item.append(head,E('p','',r.description));section.append(item)});roles.append(section)});
 if(d.groups.length)root.append(roles);
 (d.sections||[]).forEach(s=>{const section=E('section','org-setting-section');section.append(E('h2','',s.title));(s.paragraphs||[]).forEach(p=>section.append(E('p','',p)));if(s.items?.length){const list=E('ul');s.items.forEach(p=>list.append(E('li','',p)));section.append(list)}root.append(section)});
 if(d.notes.length){const notes=E('aside','org-notes');d.notes.forEach(p=>notes.append(E('p','',p)));root.append(notes);}
 const related=E('section','org-related');related.append(E('h2','','관련 설정 및 연혁'));d.links.forEach(([key,title])=>related.append(link(key,title+' ↗')));root.append(related,link('organizations','← 기관 및 세력','org-back'));container.append(root);return true;
}
function topics(){const out=[];for(const [id,d] of Object.entries(data)){for(const g of d.groups)for(const r of g.roles){const special=r.name==='사이드킥';const aliases=[d.name+' '+r.name,d.en+' '+r.en,d.name+' '+r.en];if(!special)aliases.push(r.name,r.en);out.push({id:'org-'+id+'-'+out.length,a:aliases,answer:r.description,detail:[r.capacity?'선점 정원 '+r.capacity+'명.':'',r.age?'나이 조건: '+r.age+'.':'',r.free?'자유 신청 분류입니다.':'',g.note?'해당 직책은 '+g.note+'입니다.':''].filter(Boolean).join(' ')||'최신 직책 안내는 기관 문서를 확인해 주십시오.',docs:[id,'organizations']})}}
return out}
window.OrganizationArchive={data,has:id=>Object.prototype.hasOwnProperty.call(data,id),render,text:textOf,topics,ids:Object.keys(data)};
})();

