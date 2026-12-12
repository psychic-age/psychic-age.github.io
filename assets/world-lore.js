/* World reference navigation and document views. Content: world-lore-data.js. */
(() => {
  'use strict';
  const data = window.WorldLoreData;
  if (!data) return;

  const terms = new Map(data.terms.map(term => [term.id, term]));
  const groups = new Map(data.groups.map(group => [group.id, group]));
  const membership = new Map();
  data.groups.forEach(group => group.terms.forEach(id => membership.set(id, group)));
  const E = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const link = (id, text, className) => {
    const anchor = E('a', className, text);
    anchor.href = '#' + id;
    return anchor;
  };
  const entry = id => {
    const term = terms.get(id);
    return [id, term.title, term.en];
  };

  function applyNavigation(navigation) {
    const world = navigation.find(group => group.id === 'world');
    const glossary = world && world.items.find(item => item[0] === 'psychic');
    if (!glossary) return;
    glossary[3] = [
      entry('classification'),
      ...data.groups.map(group => [group.id, group.title, group.en, group.terms.map(entry)])
    ];
  }

  function breadcrumbs(group, isTerm) {
    const nav = E('nav', 'lore-breadcrumbs');
    nav.setAttribute('aria-label', '문서 위치');
    nav.append(link('world', '세계관'));
    if (group || !isTerm) {
      nav.append(E('span', 'lore-slash', '/'), link('psychic', '용어집'));
    }
    if (group && isTerm) {
      nav.append(E('span', 'lore-slash', '/'), link(group.id, group.title));
    }
    return nav;
  }

  function header(title, en, subtitle, kind) {
    const head = E('header', 'lore-heading');
    const top = E('div', 'lore-heading-top');
    top.append(E('span', 'lore-en', en));
    if (kind) top.append(E('span', 'lore-kind', kind));
    head.append(top, E('h1', '', title));
    if (subtitle) head.append(E('p', 'lore-intro', subtitle));
    return head;
  }

  function termRow(term, withSummary) {
    const anchor = link(term.id, undefined, 'lore-term-link');
    const copy = E('span', 'lore-term-copy');
    copy.append(E('strong', '', term.title), E('span', 'lore-term-en', term.en));
    if (withSummary) copy.append(E('span', 'lore-term-summary', term.lead));
    const arrow = E('span', 'lore-arrow', '→');
    arrow.setAttribute('aria-hidden', 'true');
    anchor.append(copy, arrow);
    return anchor;
  }

  function groupCard(group, number) {
    const section = E('section', 'lore-group');
    section.dataset.loreGroup = group.id;
    const heading = E('div', 'lore-group-heading');
    const label = E('div');
    const h2 = E('h2');
    h2.append(link(group.id, group.title));
    label.append(E('span', 'lore-en', group.en), h2);
    heading.append(E('span', 'lore-number', String(number).padStart(2, '0')), label);
    section.append(heading, E('p', 'lore-group-description', group.description));
    const list = E('ul', 'lore-term-list');
    group.terms.forEach(id => {
      const row = E('li');
      row.append(termRow(terms.get(id), false));
      list.append(row);
    });
    section.append(list);
    return section;
  }

  function relatedLinks(items, title) {
    const section = E('nav', 'lore-related');
    section.setAttribute('aria-label', title || '관련 문서');
    section.append(E('h2', '', title || '함께 읽기'));
    const list = E('div', 'lore-related-links');
    items.forEach(item => list.append(link(item.id, item.title + ' →')));
    section.append(list);
    return section;
  }

  function renderFolder(id, container) {
    if (id !== 'psychic' && !groups.has(id)) return false;
    const group = groups.get(id);
    const root = E('section', 'lore-directory');
    root.dataset.loreGroup = group ? group.id : 'all';
    root.append(breadcrumbs(group, false));
    root.append(header(group ? group.title : '세계관 용어집', group ? group.en : 'PSYCHIC AGE / WORLD GLOSSARY',
      group ? group.description : '사이킥 인자부터 인공 신체까지. 서로 다른 개념을 다섯 가지 분류로 나누어 읽습니다.'));
    if (group) {
      const list = E('ul', 'lore-term-list lore-category-list');
      group.terms.forEach(termId => {
        const row = E('li');
        row.append(termRow(terms.get(termId), true));
        list.append(row);
      });
      root.append(list, relatedLinks([{ id: 'classification', title: '용어 구분 한눈에' }, { id: 'psychic', title: '전체 용어집' }]));
    } else {
      const guide = link('classification', undefined, 'lore-guide-link');
      const guideCopy = E('span');
      guideCopy.append(E('strong', '', '헷갈리는 용어, 한눈에'), E('span', '', '광포화와 괴이화 · 빌런과 뮤턴트 · 안드로이드와 사이보그'));
      const arrow = E('span', 'lore-arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      guide.append(guideCopy, arrow);
      root.append(guide);
      const grid = E('div', 'lore-group-grid');
      data.groups.forEach((item, i) => grid.append(groupCard(item, i + 1)));
      root.append(grid, relatedLinks([{ id: 'government', title: '세계연방정부' }, { id: 'special', title: '더 원과 오메가' }, { id: 'history', title: '세계 연혁' }], '세계관 더 읽기'));
    }
    container.append(root);
    return true;
  }

  function comparisonBlocks() {
    const section = E('div', 'lore-comparisons');
    data.comparisons.forEach(comparison => {
      const block = E('section', 'lore-comparison');
      block.append(E('h2', '', comparison.title));
      const list = E('dl');
      comparison.rows.forEach(row => {
        const pair = E('div');
        pair.append(E('dt', '', row.term), E('dd', '', row.definition));
        list.append(pair);
      });
      block.append(list);
      section.append(block);
    });
    return section;
  }

  function render(id, container) {
    const term = terms.get(id);
    if (!term) return false;
    const group = membership.get(id);
    const root = E('article', 'lore-document');
    root.dataset.loreGroup = group ? group.id : 'all';
    root.append(breadcrumbs(group, id !== 'classification'));
    root.append(header(term.title, term.en, null, term.kind));
    const copy = E('div', 'lore-copy');
    copy.append(E('p', 'lore-lead', term.lead));
    term.paragraphs.forEach(paragraph => copy.append(E('p', '', paragraph)));
    root.append(copy);
    if (term.facts && term.facts.length) {
      const facts = E('dl', 'lore-facts');
      term.facts.forEach(fact => {
        const row = E('div');
        row.append(E('dt', '', fact.label), E('dd', '', fact.value));
        facts.append(row);
      });
      root.append(facts);
    }
    if (term.note) {
      const note = E('aside', 'lore-note');
      note.append(E('strong', '', '기억할 구분'), E('p', '', term.note));
      root.append(note);
    }
    if (id === 'classification') root.append(comparisonBlocks());
    if (term.related && term.related.length) root.append(relatedLinks(term.related));
    const footer = E('footer', 'lore-document-footer');
    footer.append(link(group ? group.id : 'world', '← ' + (group ? group.title : '세계관')));
    if (id !== 'classification') footer.append(link('psychic', '전체 용어집'));
    root.append(footer);
    container.append(root);
    return true;
  }

  function text(id) {
    const term = terms.get(id);
    if (term) return [term.title, term.en, term.kind, term.lead, ...term.paragraphs,
      term.note || '', ...(term.facts || []).map(fact => fact.label + ' ' + fact.value),
      ...(id === 'classification' ? data.comparisons.flatMap(item => [item.title, ...item.rows.map(row => row.term + ' ' + row.definition)]) : [])];
    const group = groups.get(id);
    return group ? [group.title, group.en, group.description] : [];
  }

  window.WorldLore = {
    ids: [...terms.keys()],
    has: id => terms.has(id),
    hasFolder: id => id === 'psychic' || groups.has(id),
    applyNavigation, renderFolder, render, text
  };
})();
