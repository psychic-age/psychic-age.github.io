/* Wiki navigation, reading surfaces and the shared reservation index. */
(() => {
  'use strict';
  const E = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const A = (id, text, cls) => {
    const el = E('a', cls, text);
    el.href = '#' + id;
    return el;
  };
  const $ = id => document.getElementById(id);
  const orgOrder = ['force', 'atlas', 'asylum', 'arc', 'enterprise', 'nemesis', 'velvet'];
  const orgColors = { force: '#245bc6', atlas: '#369ac1', asylum: '#8756af', arc: '#943e4b', enterprise: '#248e86', nemesis: '#bd8533', velvet: '#ce438d' };
  const descriptions = {
    world: '세계의 시작부터 각성과 변이, 현재의 사회까지.',
    city: '세계연방 직할 수도, 크로스 시티의 공간과 생활.',
    organizations: '일곱 기관·세력의 역할과 소속 인물을 비교합니다.',
    guide: '기본 규칙을 확인하고 캐릭터와 신청을 준비합니다.',
    tools: '문서 외에 이용할 수 있는 부가 콘텐츠입니다.',
    overview: '2052년 최초 각성에서 2086년 크로스 시티까지.',
    history: '세계관의 주요 사건을 연도순으로 읽습니다.',
    government: '세계연방정부와 기존 국가의 관계.',
    society: '각성자와 비각성자가 함께 사는 사회.',
    special: '모든 인자의 기원, 더 원과 오메가.',
    psychic: '사이킥·뮤턴트·히어로·인공 신체의 뜻을 찾습니다.',
    'city-overview': '도시의 성격과 주요 구획을 살펴봅니다.',
    map: '크로스 시티의 공간을 지도에서 탐색합니다.',
    locations: '기관 본부, 중심가, 언더시티와 외곽 봉쇄구역.',
    reservations: '기관별 직책·정원·나이 조건·면접 여부.',
    start: '처음 방문했다면 이 순서대로 읽어 보세요.',
    rules: '기존 자료에서 확인되는 공통 운영 안내.',
    application: '신청 전에 준비하고 확인할 내용.',
    creation: '세계관에 맞는 인물의 출발점을 잡습니다.',
    faq: '신청과 설정에 관해 자주 묻는 질문.',
    citynet: '도시의 뉴스와 사건, 이용자들의 이야기.',
    notices: '관리자 #AGI의 시티넷 참여 안내.',
    news: '기관 관련 보도를 한곳에서 찾습니다.',
    'timeline-news': '2052–2086년의 사건을 당시 기사로 읽습니다.',
    incidents: '범행 예고부터 공식 발표·광고·가십까지.',
    ask: '익명·실명으로 전하는 이용자 게시물.',
    'affiliation-test': '내 캐릭터와 가까운 기관을 살펴보는 참고용 검사.',
    'city-life': '관리자가 재개할 때까지 이용이 중단됩니다.',
    updates: '문서와 사이트의 정리 내역.'
  };
  let context = { all: [], news: [], overview: [], timeline: [] };
  let currentId = 'home';
  const pages = () => window.WikiGuideData?.pages || [];
  const page = id => pages().find(item => item.id === id);
  const organizations = () => window.OrganizationArchive?.data || {};
  const doc = id => context.all.find(item => item.id === id);
  const summary = id => page(id)?.summary || descriptions[id] || window.WorldLoreData?.terms.find(item => item.id === id)?.lead || organizations()[id]?.type || '';

  function applyNavigation(groups) {
    const world = groups.find(item => item.id === 'world');
    const citynet = groups.find(item => item.id === 'citynet');
    const guide = groups.find(item => item.id === 'guide');
    const press = world?.items.find(item => item[0] === 'timeline-news');
    if (world) world.items = world.items.filter(item => item[0] !== 'timeline-news');
    if (citynet && press) citynet.items.push(press);
    if (guide) {
      guide.items = guide.items.filter(item => !['affiliation-test', 'city-life'].includes(item[0]));
      guide.items.unshift(['start', '처음 읽는 분께', 'READING GUIDE'], ['reservations', '선점 안내', 'ROLE REGISTRY']);
      const application = guide.items.find(item => item[0] === 'application');
      if (application) application[1] = '신청 준비';
    }
    groups.push({ id: 'tools', n: '07', en: 'EXTRAS', ko: '부가 기능', items: [
      ['affiliation-test', '소속 성향 검사', 'AFFILIATION TEST'],
      ['city-life', '크로스 시티 인생 시뮬레이터', 'TEMPORARILY CLOSED']
    ] });
  }

  function row(id, title, description, cls) {
    const el = A(id, undefined, cls || 'wiki-doc-row');
    const copy = E('span', 'wiki-row-copy');
    copy.append(E('strong', '', title || doc(id)?.ko || id));
    if (description || summary(id)) copy.append(E('span', '', description || summary(id)));
    el.append(copy, E('span', 'wiki-row-arrow', '↗'));
    return el;
  }

  function label(title, en, lead) {
    const head = E('header', 'wiki-article-heading');
    if (en) head.append(E('p', 'wiki-eyebrow', en));
    head.append(E('h1', '', title));
    if (lead) head.append(E('p', 'wiki-lead', lead));
    return head;
  }

  function related(items) {
    const section = E('nav', 'wiki-related');
    section.setAttribute('aria-label', '관련 문서');
    section.append(E('h2', '', '함께 읽기'));
    const links = E('div', 'wiki-related-links');
    items.forEach(item => links.append(A(item.id, item.title + ' ↗')));
    section.append(links);
    return section;
  }

  function home(container) {
    const root = E('article', 'wiki-home');
    const intro = E('header', 'wiki-home-hero');
    const copy = E('div', 'wiki-home-intro');
    copy.append(E('p', 'wiki-eyebrow', 'PSYCHIC AGE / OFFICIAL WIKI'), E('h1', '', '크로스 시티에 오신 것을\n환영합니다.'), E('p', 'wiki-home-description', '2086년, 사이킥과 인간, 인공 생명이 함께 살아가는 도시.\n이 세계를 이루는 설정과 인물의 자리를 찾아보세요.'));
    const links = E('div', 'wiki-home-actions');
    links.append(A('start', '처음 읽는 분께 →', 'wiki-primary-link'), A('overview', '세계관 개요', 'wiki-text-link'));
    copy.append(links);
    const scene = E('div', 'wiki-home-scene');
    scene.setAttribute('aria-hidden', 'true');
    const original = document.querySelector('#live-city svg');
    if (original) {
      const art = original.cloneNode(true);
      const ids = new Map();
      art.querySelectorAll('[id]').forEach(el => { ids.set(el.id, 'wiki-art-' + el.id); el.id = 'wiki-art-' + el.id; });
      art.querySelectorAll('*').forEach(el => [...el.attributes].forEach(attr => {
        let value = attr.value;
        ids.forEach((replacement, id) => { value = value.replaceAll('url(#' + id + ')', 'url(#' + replacement + ')'); });
        if (value !== attr.value) el.setAttribute(attr.name, value);
      }));
      art.classList.remove('skyline');
      art.setAttribute('focusable', 'false');
      scene.append(art);
    }
    scene.append(E('span', '', 'CROSS CITY · 2086'));
    intro.append(copy, scene);
    root.append(intro);
    const heading = E('div', 'wiki-section-heading');
    heading.append(E('h2', '', '문서 둘러보기'), E('span', '', '필요한 내용부터 읽어도 괜찮습니다.'));
    root.append(heading);
    const grid = E('div', 'wiki-portals');
    [
      ['world', '01', '세계관', '세계의 시작, 각성과 변이, 도시와 사회', 'WORLD'],
      ['organizations', '02', '기관·세력', '일곱 세력의 역할과 조직 구성', 'ORGANIZATIONS'],
      ['reservations', '03', '선점 안내', '직책별 정원과 신청 조건 확인', 'ROLE REGISTRY'],
      ['guide', '04', '참가 안내', '운영 규칙부터 캐릭터·신청 준비까지', 'GUIDELINES']
    ].forEach(([id, number, title, text, en]) => {
      const card = A(id, undefined, 'wiki-portal');
      const top = E('div', 'wiki-portal-top');
      top.append(E('span', 'wiki-number', number), E('span', 'wiki-eyebrow', en), E('span', 'wiki-row-arrow', '↗'));
      card.append(top, E('strong', '', title), E('p', '', text));
      grid.append(card);
    });
    root.append(grid);
    const lower = E('div', 'wiki-home-lower');
    const quick = E('section', 'wiki-quick');
    quick.append(E('h2', '', '자주 찾는 문서'));
    [['classification', '용어 구분 한눈에'], ['history', '세계 연혁'], ['map', '크로스 시티 지도'], ['special', '더 원과 오메가']].forEach(([id, title]) => quick.append(row(id, title)));
    const note = E('section', 'wiki-home-note');
    note.append(E('p', 'wiki-eyebrow', 'CITYNET / #AGI'), E('h2', '', '도시의 소식이 도착했습니다.'), E('p', '', '사건과 소문, 기관의 발표와 이용자 게시물은 시티넷에서 확인할 수 있습니다.'), A('citynet', '시티넷 열기 →', 'wiki-text-link'));
    const pause = E('p', 'wiki-pause-note');
    pause.append(E('span', 'wiki-lock-mark', '잠금'), A('city-life', '인생 시뮬레이터는 잠시 쉬어 갑니다.'));
    note.append(pause);
    lower.append(quick, note);
    root.append(lower);
    container.append(root);
  }

  function table(head, rows, cls) {
    const wrapper = E('div', cls || 'wiki-table-scroll');
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', '표 · 가로로 스크롤할 수 있습니다');
    const result = E('table', 'wiki-table');
    const header = E('thead'), tr = E('tr');
    head.forEach(text => { const th = E('th', '', text); th.scope = 'col'; tr.append(th); });
    header.append(tr);
    const body = E('tbody');
    rows.forEach(cells => {
      const row = E('tr');
      cells.forEach(cell => { const td = E('td'); if (cell instanceof Node) td.append(cell); else td.textContent = cell; row.append(td); });
      body.append(row);
    });
    result.append(header, body);
    wrapper.append(result);
    return wrapper;
  }

  function organizationIndex(container) {
    const root = E('article', 'wiki-org-index');
    root.append(label('기관·세력', 'ORGANIZATIONS', '하는 일과 소속 구조를 먼저 비교하고, 궁금한 기관의 문서를 열어 보세요.'));
    const listing = E('div', 'wiki-org-list');
    orgOrder.forEach(id => {
      const org = organizations()[id];
      if (!org) return;
      const item = A(id, undefined, 'wiki-org-link');
      item.style.setProperty('--org-color', orgColors[id]);
      const mark = E('span', 'wiki-org-mark');
      if (context.icon) mark.append(context.icon(id, 'file'));
      const text = E('div', 'wiki-org-copy');
      const title = E('div', 'wiki-org-title');
      title.append(E('strong', '', org.name), E('span', '', org.en));
      text.append(title, E('p', '', org.type));
      const roles = org.groups.reduce((total, group) => total + group.roles.length, 0);
      item.append(mark, text, E('span', 'wiki-org-count', roles + '개 직책'), E('span', 'wiki-row-arrow', '↗'));
      listing.append(item);
    });
    root.append(listing);
    const comparison = E('section', 'wiki-content-section');
    comparison.append(E('h2', '', '어떻게 다른가요?'));
    comparison.append(table(['구분', '기관·세력', '읽을 때의 기준'], [
      ['공인 히어로·치안', A('force', '포스'), '히어로 자격, 시민 구조와 치안, 언론 활동'],
      ['군사·뮤턴트 대응', A('atlas', '아틀라스'), '군 조직과 특수 병종, 대규모 군사작전'],
      ['연구·의료·교육', A('asylum', '어사일럼'), '인자 연구와 치료, 관련 연구·교육 조직'],
      ['빌런 연합', A('arc', '아크'), '독립 조직들의 연합과 각 조직의 이해관계'],
      ['기술·산업', A('enterprise', '엔터프라이즈'), '의체·안드로이드 등 기술과 사업'],
      ['비인가 자경결사', A('nemesis', '네메시스'), '동등한 집행자 여덟 명의 독립 활동과 공조'],
      ['환락가·개별 업소', A('velvet', '벨벳'), '단일 조직이 아닌 업소·하위 세력의 집합']
    ]));
    root.append(comparison, related([{ id: 'reservations', title: '기관별 선점표' }, { id: 'classification', title: '히어로·빌런·뮤턴트의 구분' }, { id: 'creation', title: '캐릭터 제작 가이드' }]));
    container.append(root);
  }

  function reservationTable(root) {
    const section = E('section', 'wiki-content-section wiki-reservations');
    section.append(E('h2', '', '기관별 선점표'), E('p', '', '정원은 직책에 배정된 전체 인원입니다. 현재 선점자와 남은 자리는 최신 공식 참가신청서에서 확인해 주세요.'));
    const controls = E('div', 'wiki-registry-controls');
    const filterLabel = E('label', 'wiki-registry-search');
    filterLabel.append(E('span', '', '직책 찾기'));
    const input = E('input'); input.type = 'search'; input.placeholder = '기관·직책·조건 검색'; input.id = 'wiki-role-search';
    filterLabel.append(input);
    const selectLabel = E('label', 'wiki-registry-select'); selectLabel.append(E('span', '', '기관 선택'));
    const select = E('select'); select.id = 'wiki-role-org';
    const allOption = E('option', '', '모든 기관'); allOption.value = ''; select.append(allOption);
    orgOrder.forEach(id => { const option = E('option', '', organizations()[id]?.name); option.value = id; select.append(option); });
    selectLabel.append(select); controls.append(filterLabel, selectLabel);
    const status = E('p', 'wiki-registry-status'); status.setAttribute('role', 'status');
    const results = E('div', 'wiki-registry-results');
    const records = orgOrder.flatMap(id => (organizations()[id]?.groups || []).flatMap(group => group.roles.map(role => {
      const lineage = id === 'atlas' && group.title.startsWith('Battle Angels') ? '여성 특수 병종' : id === 'atlas' && group.title.startsWith('Slayers') ? '남성 특수 병종' : '';
      const condition = [role.age, group.note, lineage, id === 'nemesis' ? '프로필 승인 후 선점' : '', role.free ? '자유 신청' : ''].filter(Boolean).join(' · ') || '별도 명시 없음';
      return { id, org: organizations()[id], group, role, condition };
    })));
    const renderRows = () => {
      const words = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      const rows = records.filter(item => (!select.value || select.value === item.id) && words.every(word => [item.org.name, item.org.en, item.group.ko, item.condition, item.role.name, item.role.en, item.role.description].join(' ').toLocaleLowerCase().includes(word)));
      results.replaceChildren();
      status.textContent = '직책 ' + rows.length + '개 / 전체 ' + records.length + '개';
      if (!rows.length) { results.append(E('p', 'wiki-empty-state', '일치하는 직책이 없습니다. 다른 이름이나 기관으로 찾아보세요.')); return; }
      const cells = rows.map(({ id, org, group, role, condition }) => {
        const orgLink = A(id, org.name, 'wiki-org-inline'); orgLink.style.setProperty('--org-color', orgColors[id]);
        const roleName = E('div', 'wiki-role-name'); roleName.append(E('strong', '', role.name), E('span', '', role.en));
        const detail = E('details', 'wiki-role-detail'); detail.append(E('summary', '', '설명'), E('p', '', role.description));
        return [orgLink, roleName, role.capacity ? role.capacity + '명' : '별도 확인', condition, detail];
      });
      results.append(table(['기관', '직책', '전체 정원', '명시 조건', '직책 설명'], cells));
    };
    input.addEventListener('input', renderRows); select.addEventListener('change', renderRows);
    section.append(controls, status, results); root.append(section); renderRows();
  }

  function guidePage(item, container) {
    const root = E('article', 'wiki-guide-document');
    root.append(label(item.title, item.en, item.summary));
    if (item.id === 'reservations') reservationTable(root);
    item.sections.forEach(data => {
      const section = E('section', 'wiki-content-section');
      section.append(E('h2', '', data.title));
      (data.paragraphs || []).forEach(text => section.append(E('p', '', text)));
      if (data.items?.length) { const list = E('ul'); data.items.forEach(text => list.append(E('li', '', text))); section.append(list); }
      if (data.table) section.append(table(data.table.head, data.table.rows));
      root.append(section);
    });
    if (item.related?.length) root.append(related(item.related));
    container.append(root);
  }

  function category(id, container) {
    const root = E('article', 'wiki-directory');
    root.append(label(doc(id)?.ko || id, doc(id)?.en, descriptions[id]));
    const children = context.all.filter(item => item.parentId === id);
    const list = E('div', 'wiki-directory-list');
    children.forEach(item => {
      const itemRow = row(item.id, item.ko);
      if (item.id === 'city-life') itemRow.prepend(E('span', 'wiki-lock-mark', '잠금'));
      list.append(itemRow);
    });
    root.append(list);
    if (id === 'world') root.append(related([{ id: 'city', title: '크로스 시티' }, { id: 'organizations', title: '기관·세력' }, { id: 'start', title: '처음 읽는 분께' }]));
    if (id === 'tools') {
      root.append(E('h2', 'wiki-extra-heading', '시티넷 데스크'), E('p', '', '#AGI와 대화하고 기존 도시 화면을 둘러볼 수 있습니다.'), A('desk', '시티넷 데스크 열기 →', 'wiki-text-link'));
      const rooms = E('div', 'wiki-restricted-links');
      [['one', '더 원의 병실'], ['omega', '언더시티 하수도']].forEach(([key, title]) => {
        const button = E('button', '', title + ' · 잠금'); button.type = 'button';
        button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-controls', 'room-access-dialog');
        button.addEventListener('click', () => window.CitynetAccess?.open(key, button)); rooms.append(button);
      }); root.append(rooms);
    }
    container.append(root);
  }

  function newsIndex(container) {
    const root = E('article', 'wiki-news-index');
    root.append(label('기관별 뉴스', 'CITYNET / INSTITUTIONAL PRESS', '기존 연표 기사 중 기관·세력과 관련된 기록을 모았습니다. 현재 진행 중인 소식과 설정의 역사적 시점을 구분해 읽어 주세요.'));
    orgOrder.forEach(id => {
      const org = organizations()[id];
      const items = context.news.filter(item => item.related === id || (item.title + ' ' + item.event).includes(org?.name));
      const section = E('section', 'wiki-content-section');
      section.append(E('h2', '', org?.name || id));
      if (items.length) items.forEach(item => section.append(row(item.id, item.title, item.year + ' · ' + item.publisher)));
      else section.append(E('p', 'wiki-muted', '현재 연결된 기관 기사가 없습니다. 기관 문서에서 설정을 확인할 수 있습니다.'));
      section.append(A(id, (org?.name || id) + ' 문서 →', 'wiki-text-link')); root.append(section);
    });
    root.append(related([{ id: 'timeline-news', title: '전체 연표별 뉴스' }, { id: 'incidents', title: '사건·보도 제보' }]));
    container.append(root);
  }

  function updates(container) {
    const root = E('article', 'wiki-guide-document');
    root.append(label('변경 이력', 'ARCHIVE UPDATES', '문서와 열람 구조의 변경을 안내합니다.'));
    const section = E('section', 'wiki-content-section'); section.append(E('h2', '', '위키 문서 정리'));
    const list = E('ul');
    ['첫 화면을 세계관·기관·선점·참가 안내 중심의 문서 목차로 정리했습니다.', '상단 검색, 주제별 목차, 문서 안 목차와 관련 문서 연결을 추가했습니다.', '일곱 기관의 설명을 보충하고 직책·정원·조건을 선점표로 모았습니다.', '크로스 시티 인생 시뮬레이터를 잠금 처리했습니다.', '더 원의 병실과 언더시티 하수도는 계속 잠금 상태입니다.'].forEach(text => list.append(E('li', '', text)));
    section.append(list); root.append(section, related([{ id: 'home', title: '위키 대문' }, { id: 'reservations', title: '선점 안내' }])); container.append(root);
  }

  function render(id, container) {
    if (id === 'home') home(container);
    else if (id === 'organizations') organizationIndex(container);
    else if (page(id)) guidePage(page(id), container);
    else if (['world', 'city', 'guide', 'tools'].includes(id)) category(id, container);
    else if (id === 'news') newsIndex(container);
    else if (id === 'updates') updates(container);
    else return false;
    return true;
  }

  function searchableText(id) {
    const item = page(id);
    if (item) return [item.title, item.summary, ...item.sections.flatMap(section => [section.title, ...(section.paragraphs || []), ...(section.items || []), ...(section.table?.rows || []).flat()])].join(' ');
    const news = context.news.find(item => item.id === id);
    const extras = id === 'overview' ? context.overview.join(' ') : id === 'history' ? context.timeline.map(item => item.slice(0, 3).join(' ')).join(' ') : '';
    return [summary(id), ...(window.OrganizationArchive?.text(id) || []), ...(window.WorldLore?.text(id) || []), ...(window.CitynetNotice?.text(id) || []), ...(window.CrossCityArchive?.text?.(id) || []), news ? [news.event, news.deck, ...news.body].join(' ') : '', extras].join(' ');
  }

  function showSearch(query, container) {
    const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    const root = E('article', 'wiki-search-results');
    root.append(label('위키 검색', 'SEARCH', query ? '“' + query + '” 검색 결과' : '문서 제목, 기관명, 선점명, 본문 키워드로 찾아보세요.'));
    if (!words.length) {
      const suggestions = E('div', 'wiki-search-suggestions');
      ['슬레이어', '선점', '뮤턴트', '네메시스'].forEach(text => suggestions.append(A('search=' + encodeURIComponent(text), text)));
      root.append(suggestions); container.append(root); return;
    }
    const matches = context.all.map(item => {
      const title = (item.ko + ' ' + item.en).toLocaleLowerCase();
      const text = searchableText(item.id); const haystack = title + ' ' + text.toLocaleLowerCase();
      return { item, text, match: words.every(word => haystack.includes(word)), score: words.reduce((n, word) => n + (title.includes(word) ? 10 : 0), 0) };
    }).filter(result => result.match).sort((a, b) => b.score - a.score);
    root.append(E('p', 'wiki-search-count', matches.length + '개 문서를 찾았습니다.'));
    if (!matches.length) root.append(E('p', 'wiki-empty-state', '일치하는 문서가 없습니다. 한국어·영어 기관명이나 더 짧은 단어로 다시 검색해 보세요.'));
    matches.forEach(({ item, text }) => {
      let start = Math.max(0, text.toLocaleLowerCase().indexOf(words[0]) - 36);
      const excerpt = (start ? '…' : '') + text.slice(start, start + 140) + (text.length > start + 140 ? '…' : '');
      root.append(row(item.id, item.ko, excerpt || summary(item.id)));
    });
    container.append(root);
  }

  function closeMenu(restoreFocus) {
    const expanded = document.body.classList.contains('wiki-menu-open');
    document.body.classList.remove('wiki-menu-open');
    $('wiki-menu-toggle')?.setAttribute('aria-expanded', 'false');
    if (expanded && restoreFocus) $('wiki-menu-toggle')?.focus();
  }

  function navigation(current) {
    const nav = $('wiki-navigation');
    if (!nav) return;
    nav.replaceChildren();
    const appendLink = (target, id, text, cls) => {
      const link = A(id, text, cls || 'wiki-nav-link');
      if (current === id) link.setAttribute('aria-current', 'page');
      target.append(link); return link;
    };
    appendLink(nav, 'home', '위키 대문'); appendLink(nav, 'start', '처음 읽는 분께');
    nav.append(E('p', 'wiki-nav-label', '문서 목차'));
    const selected = doc(current);
    ['world', 'city', 'organizations', 'guide', 'citynet'].forEach(id => {
      const group = doc(id); if (!group) return;
      const details = E('details', 'wiki-nav-group'); details.open = current === id || selected?.group?.id === id;
      const title = E('summary'); title.append(E('span', '', group.ko), E('span', 'wiki-nav-chevron', '+'));
      const children = E('div', 'wiki-nav-children');
      appendLink(children, id, id === 'organizations' ? '기관 비교' : '전체 보기');
      context.all.filter(item => item.parentId === id && !['start', 'reservations'].includes(item.id)).forEach(item => {
        const link = appendLink(children, item.id, item.ko);
        if (orgColors[item.id]) { link.classList.add('wiki-nav-org'); link.style.setProperty('--org-color', orgColors[item.id]); }
      });
      details.append(title, children); nav.append(details);
      if (id === 'organizations') appendLink(nav, 'reservations', '선점 안내', 'wiki-nav-link wiki-nav-registry');
    });
    nav.append(E('div', 'wiki-nav-divider'));
    appendLink(nav, 'psychic', '용어집'); appendLink(nav, 'updates', '변경 이력'); appendLink(nav, 'tools', '부가 기능');
    const agi = A('desk', undefined, 'wiki-nav-agi');
    agi.append(E('strong', '', '#AGI'), E('span', '', '관리자와 대화하기 ↗')); nav.append(agi);
  }

  function decorate(id, container) {
    currentId = id || 'home';
    document.body.classList.toggle('wiki-desk-mode', id === 'desk');
    closeMenu(false);
    navigation(id);
    const query = id.startsWith('search=') ? (() => { try { return decodeURIComponent(id.slice(7)); } catch { return ''; } })() : '';
    if ($('wiki-query')) $('wiki-query').value = query;
    const crumbs = $('wiki-breadcrumbs'); crumbs?.replaceChildren(A('home', '위키 대문'));
    const item = doc(id);
    if (item && item.id !== item.group?.id) crumbs?.append(E('span', '', '/'), A(item.group.id, item.group.ko));
    if (item) crumbs?.append(E('span', '', '/'), E('span', '', item.ko));
    else if (id.startsWith('search=')) crumbs?.append(E('span', '', '/'), E('span', '', '검색'));
    else if (id !== 'home' && id !== 'desk') crumbs?.append(E('span', '', '/'), E('span', '', '문서를 찾을 수 없음'));
    const toc = $('wiki-toc'); toc?.replaceChildren();
    const headings = [...container.querySelectorAll('h2, .org-group-title')].filter(el => el.textContent.trim() && !el.closest('.wiki-related') && !el.closest('details'));
    if (toc && id !== 'home' && headings.length > 1) {
      toc.hidden = false; toc.append(E('p', 'wiki-toc-label', '이 문서의 내용'));
      const compact = E('details', 'wiki-inline-toc');
      compact.append(E('summary', '', '이 문서의 목차'));
      const compactList = E('div', 'wiki-inline-toc-list');
      headings.forEach((heading, i) => {
        const button = E('button', heading.matches('h2') ? '' : 'wiki-toc-sub', heading.textContent.replace(/\s+/g, ' ').trim());
        button.type = 'button'; button.addEventListener('click', () => { heading.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
        toc.append(button);
        const mobileButton = E('button', '', heading.textContent.replace(/\s+/g, ' ').trim());
        mobileButton.type = 'button';
        mobileButton.addEventListener('click', () => { compact.open = false; heading.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
        compactList.append(mobileButton);
      });
      compact.append(compactList);
      const firstTitle = container.querySelector('h1');
      const anchor = firstTitle?.closest('header') || firstTitle;
      anchor?.insertAdjacentElement('afterend', compact);
      const top = E('button', 'wiki-toc-top', '맨 위로 ↑'); top.type = 'button'; top.addEventListener('click', () => $('wiki-main-scroll').scrollTo({ top: 0, behavior: 'smooth' })); toc.append(top);
    } else if (toc) toc.hidden = true;
    $('wiki-main-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
    const mainTitle = container.querySelector('h1'); if (mainTitle) { mainTitle.tabIndex = -1; mainTitle.classList.add('wiki-page-title'); }
  }

  function configure(value) {
    context = { ...context, ...value };
    $('wiki-skip')?.addEventListener('click', () => { $('explorer-body')?.focus({ preventScroll: true }); $('wiki-main-scroll')?.scrollTo({ top: 0 }); });
    const form = $('wiki-searchform');
    form?.addEventListener('submit', event => {
      event.preventDefault();
      const hash = 'search=' + encodeURIComponent($('wiki-query').value.trim());
      if (location.hash.slice(1) === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else location.hash = hash;
    });
    $('wiki-menu-toggle')?.addEventListener('click', () => {
      const open = document.body.classList.toggle('wiki-menu-open'); $('wiki-menu-toggle').setAttribute('aria-expanded', String(open));
      if (open) $('wiki-navigation')?.querySelector('a')?.focus();
    });
    $('wiki-menu-backdrop')?.addEventListener('click', () => closeMenu(true));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && document.body.classList.contains('wiki-menu-open')) { event.preventDefault(); event.stopImmediatePropagation(); closeMenu(true); }
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !document.activeElement?.isContentEditable && !document.querySelector('dialog[open]')) { event.preventDefault(); $('wiki-query')?.focus(); }
    }, true);
  }

  window.WikiArchive = { applyNavigation, configure, render, showSearch, decorate, text: searchableText, pages: () => pages().map(item => item.id) };
})();
