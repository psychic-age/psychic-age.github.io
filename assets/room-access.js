/* Restricted rooms are absent from this public build. The life simulator is paused.
   This module only renders notices. It never authenticates or loads game resources. */
(() => {
  'use strict';
  const lockedDocuments = Object.freeze({
    'city-life': Object.freeze({
      title: '크로스 시티 인생 시뮬레이터',
      message: '현재 잠금 처리되어 있습니다.',
      description: '인생 시뮬레이터는 관리자 재개 전까지 이용할 수 없습니다.'
    })
  });
  const rooms = Object.freeze({ one: '더 원의 병실', omega: '언더시티 하수도' });
  const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function render(id, container) {
    if (!owns(lockedDocuments, id) || !container) return false;
    const record = lockedDocuments[id];
    const article = element('article', 'access-locked-document');
    const title = element('h1', '', record.title);
    title.id = 'city-life-lock-title';
    article.setAttribute('aria-labelledby', title.id);
    const symbol = element('span', 'access-locked-symbol');
    symbol.setAttribute('aria-hidden', 'true');
    const status = element('p', 'access-locked-status', record.message);
    status.setAttribute('role', 'status');
    article.append(symbol, element('p', 'access-locked-kicker', 'CONTENT STATUS / LOCKED'), title, status,
      element('p', 'access-locked-description', record.description));
    const links = element('nav', 'access-locked-links');
    links.setAttribute('aria-label', '다른 문서 읽기');
    for (const [hash, label] of [['home', '위키 첫 화면'], ['organizations', '기관 및 세력'], ['guide', '참가 안내']]) {
      const link = element('a', '', label);
      link.href = '#' + hash;
      links.append(link);
    }
    article.append(links);
    container.append(article);
    return true;
  }
  // There is deliberately no unlock method, saved authorization, or valid code.
  window.CitynetAccess = Object.freeze({ has: id => owns(lockedDocuments, id), render, open });

  const dialog = document.getElementById('room-access-dialog');
  const form = document.getElementById('room-access-form');
  const input = document.getElementById('room-access-code');
  const title = document.getElementById('room-access-title');
  const status = document.getElementById('room-access-status');
  const buttons = [...document.querySelectorAll('[data-restricted-room]')];
  let invoker = null;
  if (!dialog || !form || !input || !title || !status || typeof dialog.showModal !== 'function') return;

  function clearInput() {
    input.value = '';
    input.removeAttribute('aria-invalid');
    status.textContent = '';
  }
  function close() {
    if (dialog.open) dialog.close();
  }
  function open(room, source) {
    if (!owns(rooms, room) || !dialog || !form || !input || !title || !status || typeof dialog.showModal !== 'function') return false;
    invoker = source || null;
    clearInput();
    title.textContent = rooms[room];
    dialog.dataset.zone = room;
    if (!dialog.open) dialog.showModal();
    input.focus({ preventScroll: true });
    return true;
  }
  buttons.forEach(button => {
    const room = button.dataset.restrictedRoom;
    if (!owns(rooms, room)) return;
    button.addEventListener('click', () => open(room, button));
    button.disabled = false;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    input.value = '';
    input.setAttribute('aria-invalid', 'true');
    status.textContent = '현재 구역이 폐쇄되어 인가를 처리할 수 없습니다. 관리자 해제 전까지 출입이 제한됩니다.';
    input.focus({ preventScroll: true });
  });
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    status.textContent = '';
  });
  dialog.querySelectorAll('[data-room-access-close]').forEach(button => button.addEventListener('click', close));
  dialog.addEventListener('close', () => {
    clearInput();
    if (invoker?.isConnected) invoker.focus({ preventScroll: true });
    invoker = null;
  });
  window.addEventListener('hashchange', close);
  window.addEventListener('pagehide', clearInput);
  document.getElementById('companion-tab-agi')?.addEventListener('click', () => {
    close();
    document.getElementById('mew-input')?.focus({ preventScroll: true });
  });
})();
