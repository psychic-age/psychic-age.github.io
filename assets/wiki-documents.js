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

  function featureArt(kind,alt) {
  const wide=kind==="city"||kind==="lineup", w=wide?144:72, h=48;
  const p=[];
  const R=(x,y,a,b,c)=>p.push(`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${c}"/>`);
  const P=(pts,c)=>p.push(`<polygon points="${pts}" fill="${c}"/>`);
  const G=(x,y,flip,cb)=>{p.push(`<g transform="translate(${x} ${y})${flip?' scale(-1 1)':''}">`);cb();p.push("</g>")};
  const palette={city:["#79848c","#adb8bc","#ded5bc","#4d606a","#39474f"],lineup:["#9ba6a3","#c8cec1","#e9d5a6","#65736f","#394745"],"0":["#66677d","#9f9ab4","#e4c8b2","#49485d","#302e43"],"1":["#76899a","#b0c1c8","#e2cc9b","#536879","#334553"],"1.5":["#818d93","#b4c0bc","#e6d5ae","#52636a","#34434a"],"2":["#81958d","#b4c4b3","#e4d6ac","#536d64","#374d45"],"2.5":["#a28d91","#d1b8aa","#f2d8b3","#735e6a","#4d4455"],"3":["#90988e","#c8cabe","#ded1ad","#5d6b63","#3b4944"],"3.5":["#91a5a8","#c7d3ca","#e6d5ad","#617b80","#40575d"],"4":["#a0aca1","#d0d7c6","#f0d8b0","#677e72","#485b51"],"4.5":["#9696ab","#c9c3cf","#f0d4ad","#6e718b","#4d5068"],"5":["#a2a39a","#cfcec1","#e5d2a8","#737b70","#4e5850"],"6":["#9cbbb1","#d3e2d6","#edddbd","#5e827c","#3e5e59"],"7":["#b4ada1","#dfd8c7","#f5e0b7","#8a9086","#59675f"]};
  const [sky,mist,sun,far,near]=palette[kind]||palette["7"],ink="#252d33",skin="#dbb99a",light="#f0d9b5";
  R(0,0,w,h,sky);R(0,13,w,15,mist);R(0,28,w,3,far);
  // Pixel-stepped sun and horizon; deliberate horizontal light bands.
  const sx=wide?113:53;R(sx+3,3,9,15,sun);R(sx,6,15,9,sun);R(sx+1,5,13,11,sun);
  R(4,7,21,1,mist);R(13,9,17,1,mist);R(w-34,19,25,1,sky);R(3,23,12,1,sky);
  function building(x,y,bw,col,windows){
    R(x,y,bw,38-y,col);R(x+1,y-1,Math.max(2,bw-2),1,col);
    if(windows)for(let yy=y+3;yy<36;yy+=4)for(let xx=x+2;xx<x+bw-1;xx+=4){if((xx+yy)%5!==0)R(xx,yy,1,2,(xx+yy)%3===0?sun:mist);}
  }
  function skyline(){
    for(let x=0,i=0;x<w;x+=8,i++){const by=[24,19,27,22,16,23,28,20,25][i%9];building(x,by,7,far,false)}
    for(let x=0,i=0;x<w;x+=13,i++)building(x,[31,27,30,22,29,25,33,26][i%8],11,near,true);
    R(0,38,w,10,near);R(0,39,w,1,mist);
  }
  function room(){
    R(0,0,w,3,near);R(0,3,3,31,near);R(w-3,3,3,31,near);
    R(5,5,w-10,21,far);R(7,7,w-14,16,mist);R(8,8,w-16,14,sky);
    for(let x=12;x<w-12;x+=8){R(x,11,5,1,mist);R(x,14,3,1,sun);R(x,17,5,1,mist);}
    R(0,28,w,4,far);R(0,32,w,16,near);R(0,33,w,1,mist);
    R(0,44,w,1,far);
  }
  function floor(){
    R(0,37,w,11,near);R(0,39,w,1,far);R(0,46,w,1,far);
    for(let x=4;x<w;x+=16)R(x,43,9,1,far);
  }
  function person(x,y,coat,mode,flip=false){
    G(x,y,flip,()=>{
      R(0,31,17,2,"#353e42");
      // legs and boots, shoulders, neck, hands, face and hair
      R(5,21,7,2,ink);R(5,23,3,7,ink);R(10,23,3,7,ink);R(3,29,5,2,ink);R(10,29,5,2,ink);
      P("3,9 5,8 12,8 14,10 14,22 3,22",ink);
      R(4,10,9,11,coat);R(5,11,2,9,light);R(7,15,1,6,near);R(4,20,9,1,ink);
      R(2,11,2,8,coat);R(14,11,2,8,coat);R(2,19,2,3,skin);R(14,19,2,3,skin);
      R(7,7,3,3,skin);R(5,1,8,7,ink);R(6,3,6,5,skin);R(5,2,7,2,ink);R(11,5,2,1,ink);R(8,5,1,1,ink);
      if(mode==="armor"){R(3,9,4,3,far);R(11,9,4,3,far);R(6,13,6,4,far);R(7,14,4,2,sun);R(5,2,8,2,near);R(6,4,6,2,ink);R(7,4,4,1,sun);}
      if(mode==="cape"){P("4,9 2,11 0,20 -2,26 6,25 8,14",far);R(4,10,2,10,coat);R(7,12,3,2,sun);}
      if(mode==="officer"){R(5,0,8,3,ink);R(6,1,6,1,coat);R(5,3,9,1,ink);R(11,11,2,2,sun);R(4,10,3,1,sun);}
      if(mode==="medic"){R(6,13,5,1,"#7d9e93");R(8,11,1,5,"#7d9e93");R(4,19,9,2,mist);}
      if(mode==="power"){R(15,13,4,1,sun);R(17,11,1,5,sun);R(18,10,2,1,mist);R(20,15,2,1,sun);}
      if(mode==="civil"){R(4,11,9,5,coat);R(5,14,7,1,light);R(13,20,3,5,far);}
      if(mode==="mutant"){P("5,1 4,-2 7,0 11,0 14,-2 13,3",ink);R(5,4,8,4,far);R(6,5,2,1,sun);R(11,5,1,1,sun);R(3,13,3,7,far);R(13,13,3,7,far);}
    });
  }
  if(kind==="city"){
    skyline();
    // central federal tower, antenna and flank towers.
    R(63,9,17,30,near);R(67,5,9,34,near);R(70,1,3,38,ink);R(71,0,1,6,mist);
    R(63,15,5,24,far);R(75,11,3,28,far);
    for(let y=15;y<36;y+=4){R(65,y,2,1,sun);R(69,y,2,1,mist);R(76,y,2,1,mist)}
    R(0,42,w,6,ink);R(0,42,w,1,far);R(12,44,20,1,mist);R(50,44,14,1,far);R(91,44,24,1,mist);
    R(4,3,2,2,light);R(7,3,1,2,light);R(w-6,3,2,2,light);
  }else if(kind==="lineup"){
    skyline();floor();
    person(18,13,"#7c8984","civil");person(39,11,"#c8d6c4","medic");person(60,8,"#8396a2","armor");person(83,10,"#8c788c","cape");person(106,13,"#b9a991","power");
    R(0,45,w,3,ink);for(let x=8;x<w;x+=16)R(x,46,8,1,mist);
  }else if(kind==="0"){
    skyline();
    // an abstract anomaly, not a portrait or a new canonical power.
    P("34,3 40,3 40,6 45,6 45,11 49,11 49,24 45,24 45,30 40,30 40,33 34,33 34,30 29,30 29,24 25,24 25,11 29,11 29,6 34,6",sun);
    P("34,7 40,7 40,10 44,10 44,15 46,15 46,22 43,22 43,27 39,27 39,30 35,30 35,26 31,26 31,22 28,22 28,15 31,15 31,10 34,10",near);
    R(36,10,2,23,ink);R(32,15,10,2,light);R(34,24,6,2,light);
    for(const [x,y] of [[19,6],[52,9],[12,18],[58,22],[20,29],[48,35],[23,13]]){R(x,y,3,1,mist);R(x+1,y-1,1,3,mist)}
    R(0,41,w,7,ink);P("0,41 18,41 22,39 31,39 34,36 40,36 43,40 52,40 58,41 72,41 72,43 0,43",far);
  }else if(kind==="1"){
    room();R(6,25,19,12,ink);R(8,26,15,3,far);R(9,27,3,1,sun);R(48,24,17,13,ink);R(50,26,12,2,mist);person(27,9,"#7c94a6","officer");
  }else if(kind==="1.5"){
    skyline();floor();
    P("26,14 13,8 13,11 6,10 7,15 12,18 7,18 14,24 23,25",light);
    P("25,15 14,13 18,19 13,19 22,23",mist);person(20,9,"#c6ccc2","armor");person(43,10,"#667c79","mutant");
  }else if(kind==="2"){
    room();R(5,21,22,13,ink);R(7,23,18,7,far);R(9,25,9,1,mist);R(9,27,13,1,sun);R(5,34,22,3,far);person(36,10,"#8da79b","officer");
  }else if(kind==="2.5"){
    skyline();P("7,4 22,4 37,38 0,38",mist);P("57,3 67,3 72,37 41,37",mist);floor();R(24,38,24,2,sun);person(27,8,"#ba9c9f","cape");
  }else if(kind==="3"){
    skyline();floor();R(1,34,12,5,far);R(56,32,14,6,far);person(9,14,"#84968c","armor");person(28,9,"#b6bfb2","armor");person(48,14,"#82928a","armor");
  }else if(kind==="3.5"){
    skyline();floor();person(17,11,"#bdcbc7","power");person(46,12,"#89a1a0","civil",true);R(28,38,17,1,mist);
  }else if(kind==="4"){
    skyline();floor();person(27,10,"#a9c1a7","power");R(48,17,5,1,sun);R(50,14,1,7,sun);R(56,23,3,1,mist);R(57,22,1,3,mist);
  }else if(kind==="4.5"){
    room();person(26,11,"#c2b9cd","power");for(const [x,y] of [[11,9],[18,16],[49,8],[56,19],[44,26],[16,28]]){R(x,y,3,1,sun);R(x+1,y-1,1,3,sun)}R(10,36,13,1,mist);R(50,33,12,1,mist);
  }else if(kind==="5"){
    skyline();floor();person(14,10,"#9caa94","armor");person(37,10,"#89968a","armor");P("53,19 67,19 67,31 60,36 53,31",ink);R(55,21,10,10,far);R(59,24,2,5,mist);
  }else if(kind==="6"){
    room();R(7,20,20,13,ink);R(9,22,16,9,far);P("10,26 14,26 16,23 18,29 20,25 24,25 24,26 21,26 18,31 16,25 15,27 10,27",light);R(8,33,18,3,mist);person(34,10,"#e0e5d9","medic");R(57,7,2,9,sun);R(54,10,8,3,sun);
  }else{
    skyline();floor();R(0,30,9,8,far);R(3,26,2,12,near);R(61,29,11,8,far);R(66,25,2,13,near);person(15,13,"#bda889","civil");person(45,11,"#a6b3a7","civil",true);
  }
  const frame=E("div","wf-pixel");frame.setAttribute("role","img");frame.setAttribute("aria-label",alt);
  frame.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${p.join("")}</svg>`;
  return frame;
}

  function featureSection(data,index){
  const s=E("section","wiki-content-section wf-section");
  const head=E("div","wf-section-head");head.append(E("span","wf-section-num",String(index).padStart(2,"0")),E("h2","",data.title));s.append(head);
  for(const v of data.paragraphs||[])s.append(E("p","",v));
  return s;
}

  function featureOrgMark(id){
  const mark=E("span","wf-org-mark");
  if(context.icon)mark.append(context.icon(id,"file"));
  else mark.textContent=(organizations()[id]?.en||id).slice(0,1);
  return mark;
}

  function featureFederal(data){
  const box=E("div","wf-governance");
  const top=A("government",undefined,"wf-federal");top.append(E("span","wf-mini","WORLD FEDERATION"),E("strong","","세계연방정부"),E("span","wf-federal-sub","통합 행정 · 검역 · 군사 관리"));box.append(top);
  const branches=E("div","wf-branches");
  const ids=["force","atlas","asylum"];
  data.table.rows.forEach((r,i)=>{
    const branch=E("div","wf-branch");branch.style.setProperty("--accent",orgColors[ids[i]]);
    const link=A(ids[i],undefined,"wf-branch-link");link.append(featureOrgMark(ids[i]),E("strong","",r[1].split(" (")[0]));
    branch.append(E("span","wf-branch-line"),E("span","wf-mini",r[2].split(" / ")[0]),link,E("span","wf-branch-detail",r[2].split(" / ")[1]));branches.append(branch);
  });box.append(branches);return box;
}

  function featureRank(data){
  const grid=E("div","wf-rank");
  ["atlas","arc","force"].forEach((id,i)=>{
    const a=A(id,undefined,"wf-rank-cell");a.style.setProperty("--accent",orgColors[id]);a.append(E("span","wf-rank-num","0"+(i+1)),featureOrgMark(id),E("strong","",data[i][0].split(" · ")[0]),E("span","wf-mini",data[i][1]));grid.append(a);
  });return grid;
}

  function featureOrganizationCards(data,item){
  const grid=E("div","wf-org-grid"),ids=["atlas","arc","force","asylum","enterprise","nemesis","velvet"];
  data.table.rows.forEach((r,i)=>{
    const id=ids[i], card=E("article","wf-org-card");card.style.setProperty("--accent",orgColors[id]);
    const photo=E("div","wf-org-image");
    // Existing approved institution banners; no alteration to their artwork.
    const banner=typeof ORGANIZATION_BANNERS!=="undefined"?ORGANIZATION_BANNERS[id]:null;
    if(banner){const im=E("img");im.src=banner;im.alt="";im.loading="lazy";im.decoding="async";photo.append(im);}else photo.append(featureOrgMark(id));
    const body=E("div","wf-org-body");
    const head=A(id,undefined,"wf-org-card-title");head.append(featureOrgMark(id),E("span","",r[0]),E("span","wf-link-arrow","↗"));
    body.append(E("span","wf-mini",item.feature.orgTags[i]),head);
    const metrics=E("dl","wf-org-metrics");
    [["조직 무력",r[1]],["권위",r[2]]].forEach(([name,val])=>{const cell=E("div");cell.append(E("dt","",name),E("dd","",val));metrics.append(cell)});
    body.append(metrics,E("p","",r[3]));
    card.append(photo,body);grid.append(card);
  });return grid;
}

  function featureRelations(data){
  const ids={"아틀라스":"atlas","아크":"arc","포스":"force","어사일럼":"asylum","엔터프라이즈":"enterprise","네메시스":"nemesis","벨벳":"velvet"};
  const categories=["cooperate","mixed","cooperate","conflict","unknown","trade","mixed","trade","trade","mixed","conflict","unknown"];
  const legends={cooperate:"협력",mixed:"협력·갈등",conflict:"대립",trade:"거래",unknown:"세부 미확정"};
  const legend=E("div","wf-legend");for(const k of Object.keys(legends)){const l=E("span","wf-legend-item");l.append(E("i","wf-dot wf-"+k),E("span","",legends[k]));legend.append(l)}
  const box=E("div","wf-network");box.append(legend);
  const cards=E("div","wf-rel-grid");
  data.table.rows.forEach(([pair,label,desc],i)=>{
    const card=E("article","wf-rel-card wf-"+categories[i]);const nodes=E("div","wf-rel-nodes");
    const names=pair.split(" ↔ ");
    names.forEach((name,j)=>{if(j)nodes.append(E("span","wf-edge","↔"));const a=A(ids[name],undefined,"wf-node");a.style.setProperty("--accent",orgColors[ids[name]]);a.append(featureOrgMark(ids[name]),E("span","",name));nodes.append(a)});
    card.append(nodes,E("strong","wf-rel-label",label),E("p","",desc));cards.append(card);
  });box.append(cards);return box;
}

  function featureTierCards(data,item){
  const list=E("div","wf-tier-list");
  const starts={0:"규격 외 · 최상위 전력",3:"상위 · 숙련 전력",7:"일반 · 초기 각성",9:"비각성 · 비전투 인원"};
  const colors=["#62566f","#596d80","#687d83","#657a6b","#917480","#78867a","#718a8e","#819782","#827e98","#858a7d","#72958b","#98918a"];
  const labels=["인자 파동과 도시 위로 드리운 실루엣","지휘관의 실루엣과 통제실","특수 병종을 상징하는 두 전력","작전 상황을 확인하는 지휘 인원","현장에 나선 이름난 전투원","교대 임무를 수행하는 숙련 전투원","협력하는 두 명의 전투원","능력이 발현된 인물","불안정한 발현의 개념 삽화","훈련된 무장 전투원","의료 및 지원 인력","도시 광장의 시민"];
  data.table.rows.forEach(([tier,name,examples,desc],i)=>{
    if(starts[i])list.append(E("div","wf-tier-group",starts[i]));
    const card=E("article","wf-tier-card");card.style.setProperty("--accent",colors[i]);card.dataset.tier=tier;
    const num=E("div","wf-tier-number");num.append(E("span","wf-mini","TIER"),E("strong","",tier));
    const art=E("div","wf-tier-art");art.append(featureArt(tier,labels[i]));
    const copy=E("div","wf-tier-copy");copy.append(E("span","wf-mini",item.feature.tierTags[i]),E("h3","",name));
    const example=E("div","wf-tier-examples");examples.split(" · ").forEach(v=>example.append(E("span","",v)));
    copy.append(example,E("p","",desc));card.append(num,art,copy);list.append(card);
  });return list;
}

  function featureNotes(data,index){
  const s=featureSection(data,index),list=E("div","wf-notes");
  (data.items||[]).forEach((v,i)=>{
    const row=E("div","wf-note"),n=E("span","wf-note-num",String(i+1).padStart(2,"0")),copy=E("div");
    const k=v.indexOf(": ");if(k>=0&&k<24){copy.append(E("strong","",v.slice(0,k)),E("p","",v.slice(k+2)))}else copy.append(E("p","",v));
    row.append(n,copy);list.append(row);
  });s.append(list);return s;
}

  function featurePage(item,container){
  const root=E("article","wiki-guide-document wiki-feature wf-"+item.feature.kind);
  const header=label(item.title,item.en,item.summary);header.classList.add("wf-heading");
  const kicker=E("div","wf-issue");kicker.append(E("span","",item.feature.issue),E("span","","CITYNET / A.D. 2086"));header.prepend(kicker);root.append(header);
  const figure=E("figure","wf-hero");figure.append(featureArt(item.feature.kind==="relations"?"city":"lineup",item.feature.caption),E("figcaption","",item.feature.caption));root.append(figure);
  const intro=E("aside","wf-intro-note");intro.append(E("span","wf-mini",item.feature.deck),E("p","",item.feature.introNote));root.append(intro);
  const s=item.sections;
  if(item.feature.kind==="relations"){
    const gov=featureSection(s[0],1);gov.append(featureFederal(s[0]));root.append(gov);
    const ranks=featureSection(s[2],2);ranks.append(featureRank(s[1].table.rows));root.append(ranks);
    const org=featureSection(s[1],3);org.append(featureOrganizationCards(s[1],item));root.append(org);
    const rel=featureSection(s[3],4);rel.append(featureRelations(s[3]));root.append(rel);
    const comparison=featureSection(s[4],5);comparison.append(table(s[4].table.head,s[4].table.rows));root.append(comparison,featureNotes(s[5],6));
  }else{
    const purpose=featureSection(s[0],1);root.append(purpose);
    const tier=featureSection(s[1],2);tier.append(featureTierCards(s[1],item));root.append(tier,featureNotes(s[2],3),featureSection(s[3],4));
  }
  root.append(related(item.related));container.append(root);
}

  function guidePage(item, container) {
    if (item.feature?.kind === 'relations' || item.feature?.kind === 'tiers') { featurePage(item, container); return; }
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
    if (item) return [item.title, item.summary, item.feature?.introNote || '', ...item.sections.flatMap(section => [section.title, ...(section.paragraphs || []), ...(section.items || []), ...(section.table?.rows || []).flat()])].join(' ');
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
