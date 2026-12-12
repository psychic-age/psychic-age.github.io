/* Rooms are intentionally absent from this public build. Owner release is required.
   This dialog does not authenticate, contain a valid code, or load room resources. */
(() => {
  'use strict';
  const dialog = document.getElementById('room-access-dialog');
  const form = document.getElementById('room-access-form');
  const input = document.getElementById('room-access-code');
  const title = document.getElementById('room-access-title');
  const status = document.getElementById('room-access-status');
  const buttons = [...document.querySelectorAll('[data-restricted-room]')];
  if (!dialog || !form || !input || !title || !status || typeof dialog.showModal !== 'function') return;

  const rooms = Object.freeze({ one: '더 원의 병실', omega: '언더시티 하수도' });
  let invoker = null;
  function clearInput() {
    input.value = '';
    input.removeAttribute('aria-invalid');
    status.textContent = '';
  }
  function close() {
    if (dialog.open) dialog.close();
  }
  buttons.forEach(button => {
    const room = button.dataset.restrictedRoom;
    if (!Object.prototype.hasOwnProperty.call(rooms, room)) return;
    button.addEventListener('click', () => {
      invoker = button;
      clearInput();
      title.textContent = rooms[room];
      dialog.dataset.zone = room;
      if (!dialog.open) dialog.showModal();
      input.focus({ preventScroll: true });
    });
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
