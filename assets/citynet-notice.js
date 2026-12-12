/* CITYNET's inline administrator notice and participation documents. */
(() => {
  'use strict';

  const notice = {
    greeting: '삐빅. 관리자 #AGI입니다. 냥.',
    intro: '크로스 시티의 사건과 소문, 각 세력의 움직임을 앨범 내 게시물로 전합니다. 도시의 생동감과 현장감을 함께 만들어 가는 참여형 콘텐츠입니다. 냥.',
    incidents: {
      id: 'incidents', number: '01', en: 'INCIDENTS', title: '사건·보도 제보',
      paragraphs: [
        '범행·테러 예고, 히어로의 활약, 공식 발표부터 광고·가십까지 제보받습니다. 냥.',
        '키워드·상세 전개·오마카세 모두 가능합니다. 뉴스·속보·발표문·광고로 제작합니다. 냥.'
      ]
    },
    ask: {
      id: 'ask', number: '02', en: 'ASK', title: '이용자 게시물',
      paragraphs: [
        '질문·토론·사건에 대한 견해·전하고 싶은 메시지를 게시할 수 있습니다. 냥.',
        '익명과 실명 모두 지원합니다. 프로필 사진과 닉네임을 넣어 이용자 게시물로 제작합니다. 냥.'
      ]
    },
    contact: '내용은 @#AGI에게, 삽입할 사진·자료는 개인 프로토콜 창구로 보내주십시오. 냥.',
    closing: '복잡한 신청 없이 가볍게 참여하십시오. 일상과 가십도 환영합니다. 작은 소문이 다음 이야기의 단서가 될 수도 있습니다. 냥.',
    signature: '삐빅. 크로스 시티의 오늘을 만들어가는 것은 바로 여러분입니다. 이상, 관리자 @#AGI였습니다. 냥.'
  };

  const documents = {
    notices: {
      lead: '삐빅. 관리자입니다. 냥.',
      paragraphs: [
        '크로스 시티 활성화와 생동감, 현장감을 높이기 위한 신규 콘텐츠 시티넷 CITYNET을 소개합니다. 냥.',
        '크로스 시티에서 벌어지는 사건과 소문, 각 세력의 움직임을 앨범 내 게시물로 구현하여 도시를 조금 더 살아 있는 공간처럼 느끼실 수 있도록 마련했습니다. 냥.',
        '현재 다음 두 가지 기능을 이용하실 수 있습니다. 냥.'
      ],
      sections: [
        {
          en: '01 INCIDENTS', title: '사건·보도 제보',
          paragraphs: [
            '빌런의 범행 및 테러 예고, 히어로의 활약, 사건·사고, 각 세력 고위직의 공식 입장 발표부터 인물 간의 가십, 기업 홍보, 출처 불명 찌라시까지. 크로스 시티에서 벌어질 법한 이야기라면 무엇이든 제보할 수 있습니다. 냥.',
            '간단한 키워드도 좋고, 구체적인 상황과 전개를 작성해 주셔도 좋습니다. 모두 @#AGI에게 맡기는 오마카세도 가능합니다. 냥.',
            '접수된 내용은 시티넷의 뉴스, 속보, 공식 발표문, 광고 등 적절한 형식의 게시물로 가공하여 제작합니다. 냥.',
            '기사에 삽입하고 싶은 사진이나 자료가 있다면 @#AGI의 개인 프로토콜 창구로 보내주십시오. 냥.'
          ]
        },
        {
          en: '02 ASK', title: '이용자 게시물',
          paragraphs: [
            '시티넷의 익명성을 벗어나 직접 의견을 발표하고 싶으십니까? 익명 게시뿐만 아니라 실명 게시도 지원합니다. 냥.',
            '@#AGI에게 게시할 내용을 전달하십시오. 프로필 사진과 닉네임을 삽입하여 실제 이용자가 작성한 게시물 형식으로 제작해 드립니다. 냥.',
            '공개적인 질문, 자유 토론, 특정 사건에 대한 견해, 누군가를 향한 메시지 등 자유롭게 활용하실 수 있습니다. 냥.'
          ]
        }
      ],
      closing: [
        '시티넷은 별도의 복잡한 신청 절차 없이 가볍게 즐기는 세계관 참여형 콘텐츠입니다. 냥.',
        '여러분이 던진 사소한 소문 하나가 다른 이야기로 이어지고, 훗날 스토리 진행의 단서가 될 수도 있습니다. 단순 재미를 위한 가십이나 일상적인 소식도 환영합니다. 냥.',
        notice.signature
      ],
      note: '',
      links: [['incidents', '사건·보도 제보'], ['ask', '이용자 게시물']]
    },
    incidents: {
      lead: '크로스 시티에서 벌어질 법한 이야기라면 무엇이든 제보할 수 있습니다. 냥.',
      paragraphs: [
        '빌런의 범행과 테러 예고, 히어로의 활약, 사건·사고, 각 세력 고위직의 공식 입장, 인물 간 가십, 기업 홍보와 출처 불명의 찌라시까지 제보받습니다. 냥.',
        '간단한 키워드만 보내거나 구체적인 상황과 전개를 지정해도 됩니다. @#AGI에게 맡기는 오마카세도 가능합니다. 냥.',
        '접수된 이야기는 뉴스·속보·공식 발표문·광고 등 내용에 알맞은 형식의 게시물로 가공하여 제작합니다. 냥.'
      ],
      note: '제보 내용은 @#AGI에게 전달하십시오. 기사에 삽입할 사진이나 자료는 @#AGI의 개인 프로토콜 창구로 보내주시면 됩니다. 냥.',
      links: [['ask', '이용자 게시물'], ['notices', '시티넷 이용 안내']]
    },
    ask: {
      lead: '익명과 실명 모두 지원하는 이용자 게시물입니다. 냥.',
      paragraphs: [
        '공개적인 질문, 자유 토론, 특정 사건에 대한 견해, 누군가를 향한 메시지 등 여러분의 목소리를 자유롭게 전할 수 있습니다. 냥.',
        '@#AGI에게 게시할 내용과 사용할 프로필 사진·닉네임을 전달하십시오. 실제 이용자가 작성한 게시물 형식으로 제작해 드립니다. 냥.'
      ],
      note: '복잡한 신청 절차 없이 가볍게 참여할 수 있습니다. 일상적인 이야기와 소소한 의견도 환영합니다. 냥.',
      links: [['incidents', '사건·보도 제보'], ['notices', '시티넷 이용 안내']]
    }
  };

  const E = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function link(id, label, className) {
    const node = E('a', className, label);
    node.href = '#' + id;
    return node;
  }

  function presenter() {
    const figure = E('div', 'citynet-presenter');
    const caption = E('div', 'citynet-presenter-bubble', notice.greeting);
    const portrait = E('div', 'citynet-presenter-portrait');
    portrait.setAttribute('role', 'img');
    portrait.setAttribute('aria-label', '안내 화면을 띄우는 검은 도트 고양이 AGI');
    const original = document.querySelector('#mew-sprite svg');
    if (original) {
      const cat = original.cloneNode(true);
      cat.setAttribute('class', 'citynet-presenter-cat');
      cat.setAttribute('aria-hidden', 'true');
      cat.removeAttribute('role');
      cat.removeAttribute('aria-label');
      cat.removeAttribute('id');
      cat.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      cat.querySelectorAll('.mew-eyelids').forEach(node => node.setAttribute('class', 'citynet-notice-eyelids'));
      portrait.append(cat);
    } else {
      portrait.append(E('span', 'citynet-presenter-fallback', '#AGI'));
    }
    const signal = E('span', 'citynet-presenter-signal');
    signal.setAttribute('aria-hidden', 'true');
    signal.append(E('i'), E('i'), E('i'));
    const name = E('div', 'citynet-presenter-name');
    name.append(E('strong', '', '#AGI'), E('span', '', 'CITYNET ADMIN'));
    figure.append(caption, portrait, signal, name);
    return figure;
  }

  function serviceCard(service) {
    const card = E('section', 'citynet-service');
    const title = E('h3', 'citynet-service-title');
    title.append(E('span', 'citynet-service-number', service.number), E('span', 'citynet-service-en', service.en));
    card.append(title, E('p', 'citynet-service-name', service.title));
    service.paragraphs.forEach(text => card.append(E('p', 'citynet-service-copy', text)));
    card.append(link(service.id, service.title + ' 안내 →', 'citynet-service-link'));
    return card;
  }

  function announcement() {
    const panel = E('details', 'citynet-notice');
    panel.open = true;
    const titlebar = E('summary', 'citynet-notice-titlebar');
    const title = E('span', 'citynet-notice-caption');
    const light = E('span', 'citynet-notice-light');
    light.setAttribute('aria-hidden', 'true');
    title.append(light, E('span', '', '#AGI / 관리자 공지'));
    const toggle = E('span', 'citynet-notice-toggle');
    toggle.setAttribute('aria-hidden', 'true');
    toggle.append(E('span', 'citynet-notice-fold', '접기 −'), E('span', 'citynet-notice-unfold', '펼치기 +'));
    titlebar.append(title, toggle);
    const stage = E('div', 'citynet-notice-stage');
    const screen = E('div', 'citynet-notice-screen');
    const screenbar = E('div', 'citynet-screen-bar');
    screenbar.append(E('span', '', 'AGI → CITYNET'), E('span', '', '안내 화면'));
    const heading = E('header', 'citynet-notice-heading');
    heading.append(E('span', 'citynet-notice-eyebrow', 'CITYNET / PARTICIPATION GUIDE'), E('h2', '', '도시의 소식, 여러분의 이야기.'), E('p', '', notice.intro));
    const services = E('div', 'citynet-services');
    services.append(serviceCard(notice.incidents), serviceCard(notice.ask));
    const contact = E('aside', 'citynet-notice-contact');
    contact.append(E('strong', '', '접수 안내'), E('p', '', notice.contact));
    const footer = E('footer', 'citynet-notice-footer');
    footer.append(E('p', 'citynet-notice-signature', notice.signature), link('notices', '공지 전문 읽기 →', 'citynet-service-link'));
    screen.append(screenbar, heading, services, contact, E('p', 'citynet-notice-closing', notice.closing), footer);
    stage.append(presenter(), screen);
    panel.append(titlebar, stage);
    return panel;
  }

  function renderFolder(container, heading, grid) {
    const root = E('section', 'citynet-folder');
    const files = E('section', 'citynet-documents');
    const label = E('header', 'citynet-documents-heading');
    label.append(E('h2', '', '시티넷 문서'), E('span', '', 'DOCUMENTS / ' + String(grid.children.length).padStart(2, '0')));
    files.append(label, grid);
    root.append(heading, announcement(), files);
    container.append(root);
  }

  function renderDocument(id, container) {
    const record = documents[id];
    if (!record) return false;
    const root = E('article', 'citynet-guide');
    root.append(E('div', 'citynet-guide-tag', '#AGI / CITYNET ADMIN'), E('p', 'citynet-guide-lead', record.lead));
    record.paragraphs.forEach(text => root.append(E('p', '', text)));
    (record.sections || []).forEach(section => {
      const block = E('section', 'citynet-guide-section');
      const heading = E('h2', 'citynet-guide-section-heading');
      heading.append(E('span', '', section.en), E('strong', '', section.title));
      block.append(heading);
      section.paragraphs.forEach(text => block.append(E('p', '', text)));
      root.append(block);
    });
    if (record.closing) {
      const closing = E('footer', 'citynet-guide-closing');
      record.closing.forEach(text => closing.append(E('p', '', text)));
      root.append(closing);
    }
    if (record.note) {
      const note = E('aside', 'citynet-guide-note');
      note.append(E('strong', '', '이용 안내'), E('p', '', record.note));
      root.append(note);
    }
    const related = E('nav', 'citynet-guide-links');
    related.setAttribute('aria-label', '관련 시티넷 문서');
    record.links.forEach(([target, label]) => related.append(link(target, label + ' →')));
    root.append(related, link('citynet', '← 시티넷으로', 'citynet-guide-back'));
    container.append(root);
    return true;
  }

  function applyNavigation(navigation) {
    const group = navigation.find(item => item.id === 'citynet');
    if (!group) return;
    group.items.forEach(item => {
      if (item[0] === 'incidents') item[1] = notice.incidents.title;
      if (item[0] === 'ask') item[1] = notice.ask.title;
    });
  }

  function text(id) {
    if (id === 'citynet') return [notice.greeting, notice.intro, notice.contact, notice.closing, notice.signature, ...notice.incidents.paragraphs, ...notice.ask.paragraphs];
    const record = documents[id];
    return record ? [record.lead, ...record.paragraphs, ...(record.sections || []).flatMap(section => [section.en, section.title, ...section.paragraphs]), ...(record.closing || []), record.note].filter(Boolean) : [];
  }

  window.CitynetNotice = {
    ids: Object.keys(documents),
    has: id => Object.prototype.hasOwnProperty.call(documents, id),
    applyNavigation, renderFolder, renderDocument, text
  };
})();
