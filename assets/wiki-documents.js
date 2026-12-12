/* Wiki-style articles inside the original CITYNET document window. */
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
  const pages = () => window.WikiGuideData?.pages || [];
  const page = id => pages().find(item => item.id === id);
  const organizations = () => window.OrganizationArchive?.data || {};
  const doc = id => context.all.find(item => item.id === id);
  const summary = id => page(id)?.summary || descriptions[id] || window.WorldLoreData?.terms.find(item => item.id === id)?.lead || organizations()[id]?.type || '';

  function applyNavigation(groups) {
    const orgs = groups.find(item => item.id === 'organizations');
    if (orgs) orgs.items.push(['organization-relations', '조직 간 이해관계 및 권위·무력', 'ORGANIZATIONAL RELATIONS']);
    const guide = groups.find(item => item.id === 'guide');
    if (guide) {
      guide.items.unshift(['start', '처음 읽는 분께', 'READING GUIDE'], ['reservations', '선점 안내', 'ROLE REGISTRY'], ['combat-tier', '전투 관련 선점직 티어표', 'COMBAT POWER HIERARCHY']);
      const application = guide.items.find(item => item[0] === 'application');
      if (application) application[1] = '신청 준비 안내';
    }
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
    root.append(comparison, row('organization-relations', '조직 간 이해관계 및 권위·무력', '연방의 통치 구조, 주요 세력의 협력과 대립, 조직 무력 및 권위 비교'), related([{ id: 'reservations', title: '기관별 선점표' }, { id: 'combat-tier', title: '전투 관련 선점직 티어표' }, { id: 'classification', title: '히어로·빌런·뮤턴트의 구분' }, { id: 'creation', title: '캐릭터 제작 가이드' }]));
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
    ['기관·선점·참가 안내 문서를 위키 형식으로 정리했습니다.', '기존 문서창에 목차와 관련 문서 연결을 추가하고 본문 검색을 보충했습니다.', '일곱 기관의 설명을 보충하고 직책·정원·조건을 선점표로 모았습니다.', '조직 간 이해관계와 권위·무력 비교, 전투 관련 선점직 티어표를 추가했습니다. 기존 위험등급 유보와 운영 참고 기준을 구분합니다.', '크로스 시티 인생 시뮬레이터를 잠금 처리했습니다.', '더 원의 병실과 언더시티 하수도는 계속 잠금 상태입니다.'].forEach(text => list.append(E('li', '', text)));
    section.append(list); root.append(section, related([{ id: 'home', title: '바탕화면' }, { id: 'reservations', title: '선점 안내' }])); container.append(root);
  }

  function render(id, container) {
    if (id === 'organizations') organizationIndex(container);
    else if (page(id)) guidePage(page(id), container);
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

  function decorate(id, container) {
    if (!id || id === 'home' || id.startsWith('search=')) return;
    const headings = [...container.querySelectorAll('h2, .org-group-title')].filter(el => el.textContent.trim() && !el.closest('.wiki-related') && !el.closest('details'));
    if (headings.length < 2) return;
    const contents = E('details', 'wiki-inline-toc');
    contents.append(E('summary', '', '이 문서의 목차'));
    const list = E('div', 'wiki-inline-toc-list');
    headings.forEach(heading => {
      const text = heading.matches('.org-group-title') ? heading.querySelector('span')?.textContent || heading.textContent : heading.textContent;
      const button = E('button', '', text.replace(/\s+/g, ' ').trim());
      button.type = 'button';
      button.addEventListener('click', () => { contents.open = false; heading.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
      list.append(button);
    });
    contents.append(list);
    const firstTitle = container.querySelector('h1');
    const anchor = firstTitle?.closest('header') || firstTitle;
    anchor?.insertAdjacentElement('afterend', contents);
  }
  function configure(value) { context = { ...context, ...value }; }
  window.DocumentWiki = { applyNavigation, configure, render, showSearch, decorate, text: searchableText, pages: () => pages().map(item => item.id) };
})();
