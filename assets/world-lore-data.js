/* Public world reference. Keep glossary documents in docs/world in sync. */
(() => {
  'use strict';

  window.WorldLoreData = {
    groups: [
      {
        id: 'glossary-factor',
        title: '인자와 각성',
        en: 'FACTOR & AWAKENING',
        description: '사이킥 인자의 기원, 안정적인 발현과 그 계보.',
        terms: ['factor', 'original-factor', 'awakening', 'mama', 'abilities']
      },
      {
        id: 'glossary-mutation',
        title: '괴이화와 광포화',
        en: 'MUTATION & FERALIZATION',
        description: '신체의 변이와 신경계의 이상을 구분하는 용어.',
        terms: ['mutation', 'mutant', 'rampage']
      },
      {
        id: 'glossary-roles',
        title: '히어로와 빌런',
        en: 'HERO & VILLAIN',
        description: '공인 자격과 활동, 범죄행위에 따른 사회적 분류.',
        terms: ['hero', 'villain']
      },
      {
        id: 'glossary-military',
        title: '아틀라스 특수 병종',
        en: 'ATLAS SPECIAL FORCES',
        description: '배틀 엔젤과 슬레이어의 발현 방식, 장비와 의료 관리.',
        terms: ['battle-angel', 'slayer']
      },
      {
        id: 'glossary-body',
        title: '인공 생명과 의체',
        en: 'ANDROID & CYBORG',
        description: '기계로 제작된 생명체와 의체를 이식한 인간.',
        terms: ['android', 'cyborg']
      }
    ],

    terms: [
      {
        id: 'factor',
        title: '사이킥 인자',
        en: 'PSYCHIC FACTOR',
        kind: '특수 유전 인자',
        lead: '2052년 최초 확인된 특수 유전 인자.',
        paragraphs: [
          '생물의 신체 및 신경계에 작용하여 초상 능력 또는 신체 변이를 일으킨다.',
          '감염성 매개체를 통해 인간과 동물 사이에 전파될 수 있으며, 숙주의 유전체에 정착한 이후 자손에게 유전되기도 한다.'
        ],
        note: '인자 보유자가 반드시 능력을 발현하는 것은 아니다. 감염·각성·괴이화는 서로 구분되는 현상으로 취급한다.',
        related: [
          { id: 'original-factor', title: '원형 인자' },
          { id: 'awakening', title: '사이킥' },
          { id: 'mutation', title: '괴이화' },
          { id: 'rampage', title: '광포화' }
        ],
        source: true
      },
      {
        id: 'original-factor',
        title: '원형 인자',
        en: 'ORIGINAL FACTOR',
        kind: '인자의 기원',
        lead: '더 원에게서 최초 발현된 사이킥 인자.',
        paragraphs: [
          '모든 사이킥 각성자는 해당 원형 인자와 계통을 공유한다.',
          '인공 각성 및 괴이화 연구의 핵심 자료로 취급되며, 일부 군사적 이식 기술에도 활용된다.'
        ],
        related: [
          { id: 'factor', title: '사이킥 인자' },
          { id: 'special', title: '더 원과 오메가' },
          { id: 'mama', title: '마마' },
          { id: 'battle-angel', title: '배틀 엔젤' }
        ],
        source: true
      },
      {
        id: 'awakening',
        title: '사이킥',
        en: 'PSYCHIC',
        kind: '초상 능력 · 각성자',
        lead: '사이킥 인자가 안정적으로 발현하며 나타나는 초상 능력 및 그 보유자.',
        paragraphs: [
          '초기 각성자는 모두 여성이었으나, 현재 각성 비율은 균형적이다.',
          '능력은 신체계·물질계·정신계·공간계·특수계로 구분한다.'
        ],
        related: [
          { id: 'factor', title: '사이킥 인자' },
          { id: 'abilities', title: '사이킥 능력 계열' },
          { id: 'hero', title: '히어로' }
        ],
        source: true
      },
      {
        id: 'mama',
        title: '마마',
        en: 'MAMA',
        kind: '역사적 호칭',
        lead: '인류 최초 사이킥 각성자 더 원의 애칭.',
        paragraphs: [
          '사이킥 인자의 유전적 모체라는 의미에서 비롯되었으며, 언론과 대중 사이에서 널리 사용된다.',
          '의학적·역사적 상징성을 지닌 호칭이다.'
        ],
        note: '마마라는 호칭이 모든 사이킥이나 뮤턴트에 대한 통솔권을 의미하지는 않는다.',
        related: [
          { id: 'special', title: '더 원과 오메가' },
          { id: 'original-factor', title: '원형 인자' },
          { id: 'awakening', title: '사이킥' }
        ],
        source: true
      },
      {
        id: 'abilities',
        title: '사이킥 능력 계열',
        en: 'ABILITY CATEGORIES',
        kind: '참조 문서',
        lead: '사이킥 능력은 다섯 가지 계열로 구분한다.',
        paragraphs: [
          '신체계 · 물질계 · 정신계 · 공간계 · 특수계'
        ],
        related: [
          { id: 'awakening', title: '사이킥' },
          { id: 'factor', title: '사이킥 인자' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: false
      },
      {
        id: 'mutation',
        title: '괴이화',
        en: 'MUTATION',
        kind: '신체 변이',
        lead: '사이킥 인자의 불안정한 발현으로 인해 신체 구조와 생리 기능에 발생하는 변이.',
        paragraphs: [
          '부분 변형부터 기존 형태를 알아보기 어려운 수준까지 변이의 양상은 다양하다.'
        ],
        note: '간혹 자아와 이성을 유지하는 사례가 있으나 드문 현상이다.',
        related: [
          { id: 'factor', title: '사이킥 인자' },
          { id: 'mutant', title: '뮤턴트' },
          { id: 'rampage', title: '광포화' },
          { id: 'slayer', title: '슬레이어' }
        ],
        source: true
      },
      {
        id: 'mutant',
        title: '뮤턴트',
        en: 'MUTANT',
        kind: '참조 문서',
        lead: '괴이화로 신체 구조와 생리 기능에 변이가 발생한 개체.',
        paragraphs: [
          '신체의 변이 여부에 관한 분류이며, 범죄행위를 기준으로 하는 빌런과 구분한다.',
          '괴이화 이후에도 간혹 자아와 이성을 유지하는 사례가 있으나 드물다. 아틀라스의 슬레이어는 의학적으로 뮤턴트에 해당한다.'
        ],
        note: '뮤턴트라는 이유만으로 빌런에 해당하지는 않는다.',
        related: [
          { id: 'mutation', title: '괴이화' },
          { id: 'villain', title: '빌런' },
          { id: 'slayer', title: '슬레이어' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: false
      },
      {
        id: 'rampage',
        title: '광포화',
        en: 'FERALIZATION',
        kind: '신경계 이상',
        lead: '사이킥 인자 감염으로 공격성과 흥분이 비정상적으로 증가하는 신경계 이상.',
        paragraphs: [
          '주로 동물에게서 관찰되며, 신체 변이를 동반하지 않는 사례도 존재한다.',
          '원인과 증상의 정도에 따라 회복 가능성도 달라진다.'
        ],
        related: [
          { id: 'factor', title: '사이킥 인자' },
          { id: 'mutation', title: '괴이화' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: true
      },
      {
        id: 'hero',
        title: '히어로',
        en: 'HERO',
        kind: '포스 공인 자격',
        lead: '포스 공인 자격을 취득한 사이킥 각성자.',
        paragraphs: [
          '능력을 이용한 범죄 진압과 시민 구조, 재난 대응에 참여한다.',
          '반드시 포스 소속일 필요는 없다. 정부 외 기업과 계약을 맺거나 독자적으로 활동하는 민간 히어로까지 활동 양상은 다양하다.'
        ],
        related: [
          { id: 'force', title: '포스' },
          { id: 'awakening', title: '사이킥' },
          { id: 'enterprise', title: '엔터프라이즈' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: true
      },
      {
        id: 'villain',
        title: '빌런',
        en: 'VILLAIN',
        kind: '범죄행위에 따른 분류',
        lead: '사이킥 능력이나 첨단기술 등을 이용해 범죄를 저지르거나 공공의 안전을 위협하는 자에 대한 분류.',
        paragraphs: [
          '비각성자, 사이킥 각성자, 뮤턴트, 의체인간 모두 빌런이 될 수 있다.'
        ],
        note: '빌런과 뮤턴트는 동의어가 아니다. 빌런은 범죄행위, 뮤턴트는 신체의 변이 여부에 관한 분류이므로 뮤턴트라는 이유만으로 빌런에 해당하지 않는다.',
        related: [
          { id: 'mutant', title: '뮤턴트' },
          { id: 'hero', title: '히어로' },
          { id: 'cyborg', title: '사이보그' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: true
      },
      {
        id: 'battle-angel',
        title: '배틀 엔젤',
        en: 'BATTLE ANGEL',
        kind: '아틀라스 · 여성 특수 전투원',
        lead: '원형 인자의 인공 이식으로 사이킥 능력을 발현하는 아틀라스 소속 여성 특수 전투원.',
        paragraphs: [
          '전용 전투복과 보조 병기를 운용한다. 능력 종류와 전투복 형태는 개개인마다 다르다.',
          '어사일럼의 적합성 검사 및 의료 관리를 거쳐 아틀라스에서 군사훈련과 실전 배치를 받는다.'
        ],
        note: '현재의 이식 방식은 여성에게만 적용할 수 있다.',
        related: [
          { id: 'atlas', title: '아틀라스' },
          { id: 'asylum', title: '어사일럼' },
          { id: 'original-factor', title: '원형 인자' },
          { id: 'slayer', title: '슬레이어' }
        ],
        source: true
      },
      {
        id: 'slayer',
        title: '슬레이어',
        en: 'SLAYER',
        kind: '아틀라스 · 남성 특수 전투원',
        lead: '아틀라스 소속 남성 특수 전투원. 의학적으로 뮤턴트에 해당한다.',
        paragraphs: [
          '남성의 불안정한 변이 양상을 제어하기 위해 개발된 병종인 만큼 범죄자 출신이 꽤 된다.',
          '전투 중 신체 변이를 제한적으로 전개하며, 억제장치와 전투 의체로 변이의 진행 및 복귀 과정을 관리한다.',
          '지속적인 의료검사와 신체 관리가 요구된다.'
        ],
        note: '임무 종료 후의 복귀가 항상 보장되는 것은 아니다.',
        related: [
          { id: 'atlas', title: '아틀라스' },
          { id: 'mutant', title: '뮤턴트' },
          { id: 'mutation', title: '괴이화' },
          { id: 'battle-angel', title: '배틀 엔젤' }
        ],
        source: true
      },
      {
        id: 'android',
        title: '안드로이드',
        en: 'ANDROID',
        kind: '인공 생명체',
        lead: '인공지능과 기계식 신체를 기반으로 제작된 인공 생명체.',
        paragraphs: [
          '산업용·군사용·의료용·접객용 등 다양한 기종이 존재한다.',
          '고성능 모델은 인간과 구별하기 어려운 외형과 자율성을 보유한다.'
        ],
        note: '인간과 유사한 외형과 자율성을 지닌 모델도 사이킥 인자를 발현할 수 없다.',
        related: [
          { id: 'cyborg', title: '사이보그' },
          { id: 'enterprise', title: '엔터프라이즈' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: true
      },
      {
        id: 'cyborg',
        title: '사이보그',
        en: 'CYBORG',
        kind: '의체를 이식한 인간',
        lead: '기계식 의수·의족·인공 장기 등을 신체에 이식한 인간.',
        paragraphs: [
          '의체의 개조 범위는 자유롭게 설정할 수 있으며, 사이킥 능력자와 뮤턴트도 의체 사용이 가능하다.'
        ],
        related: [
          { id: 'android', title: '안드로이드' },
          { id: 'awakening', title: '사이킥' },
          { id: 'mutant', title: '뮤턴트' },
          { id: 'classification', title: '용어 구분 한눈에' }
        ],
        source: true
      },
      {
        id: 'government',
        title: '세계연방정부',
        en: 'WORLD FEDERATION',
        kind: '통합 정부',
        lead: '2064년 수립된 통합 정부.',
        paragraphs: [
          '기존 국가들이 연방의 지역 행정권역으로 편입되었으며, 군사·방역·사이킥 관리 등 광역 정책을 공통 법령에 따라 운영한다.',
          '크로스 시티를 직할 수도로 두고 포스와 아틀라스, 어사일럼 등 주요 공공기관을 관리한다.'
        ],
        related: [
          { id: 'city-overview', title: '크로스 시티' },
          { id: 'force', title: '포스' },
          { id: 'atlas', title: '아틀라스' },
          { id: 'asylum', title: '어사일럼' }
        ],
        source: true
      },
      {
        id: 'classification',
        title: '용어 구분 한눈에',
        en: 'TERMS AT A GLANCE',
        kind: '참조 문서',
        lead: '인자의 발현, 신체 상태, 자격과 소속은 서로 다른 기준으로 구분한다.',
        paragraphs: [
          '사이킥 인자를 보유하더라도 반드시 능력이 발현되는 것은 아니다. 감염·각성·괴이화는 서로 구분되는 현상이다.',
          '광포화와 괴이화, 빌런과 뮤턴트, 안드로이드와 사이보그의 차이 및 히어로의 자격과 소속을 함께 살펴본다.'
        ],
        related: [
          { id: 'factor', title: '사이킥 인자' },
          { id: 'rampage', title: '광포화' },
          { id: 'mutation', title: '괴이화' },
          { id: 'hero', title: '히어로' }
        ],
        source: false
      }
    ],

    comparisons: [
      {
        title: '광포화와 괴이화',
        rows: [
          { term: '광포화', definition: '공격성과 흥분이 증가하는 신경계 이상. 신체 변이가 없는 사례도 존재한다.' },
          { term: '괴이화', definition: '신체 구조와 생리 기능의 변이. 자아와 이성을 유지하는 사례는 드물다.' }
        ]
      },
      {
        title: '빌런과 뮤턴트',
        rows: [
          { term: '빌런', definition: '범죄행위나 공공 안전에 대한 위협을 기준으로 하는 분류.' },
          { term: '뮤턴트', definition: '신체의 변이 여부를 기준으로 하는 분류. 변이 자체가 범죄를 의미하지는 않는다.' }
        ]
      },
      {
        title: '안드로이드와 사이보그',
        rows: [
          { term: '안드로이드', definition: '인공지능과 기계식 신체로 제작된 인공 생명체. 인간과 닮은 모델도 사이킥 인자를 발현할 수 없다.' },
          { term: '사이보그', definition: '의체를 이식한 인간. 사이킥 능력자와 뮤턴트도 의체를 사용할 수 있다.' }
        ]
      },
      {
        title: '히어로의 자격과 소속',
        rows: [
          { term: '공인 자격', definition: '히어로는 포스 공인 자격을 취득한 사이킥 각성자다.' },
          { term: '활동 소속', definition: '포스에 반드시 소속될 필요는 없으며, 기업과 계약하거나 독자적으로 활동할 수 있다.' }
        ]
      }
    ]
  };
})();
