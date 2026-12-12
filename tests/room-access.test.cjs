const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const source = fs.readFileSync(path.join(root, 'assets/room-access.js'), 'utf8');

function harness() {
  const document = { activeElement: null };
  class Element {
    constructor(id) { this.id = id; this.listeners = {}; this.attributes = {}; this.dataset = {}; this.value = ''; this.textContent = ''; this.disabled = true; this.isConnected = true; this.open = false; }
    addEventListener(name, listener) { (this.listeners[name] ||= []).push(listener); }
    emit(name) { const event = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }; (this.listeners[name] || []).forEach(listener => listener(event)); return event; }
    setAttribute(key, value) { this.attributes[key] = value; }
    removeAttribute(key) { delete this.attributes[key]; }
    focus() { document.activeElement = this; }
    showModal() { this.open = true; }
    close() { this.open = false; this.emit('close'); }
  }
  const ids = ['room-access-dialog', 'room-access-form', 'room-access-code', 'room-access-title', 'room-access-status', 'companion-tab-agi'];
  const nodes = Object.fromEntries(ids.map(id => [id, new Element(id)]));
  const one = new Element('one'), omega = new Element('omega'), close = new Element('close');
  one.dataset.restrictedRoom = 'one'; omega.dataset.restrictedRoom = 'omega';
  document.getElementById = id => nodes[id] || null;
  document.querySelectorAll = () => [one, omega];
  nodes['room-access-dialog'].querySelectorAll = () => [close];
  const window = new Element('window');
  let io = 0;
  const forbidden = () => { io++; throw new Error('Closed-area dialog must not load resources or access stored authorizations'); };
  const storage = { getItem: forbidden, setItem: forbidden, removeItem: forbidden };
  window.localStorage = storage; window.sessionStorage = storage; window.fetch = forbidden;
  vm.runInNewContext(source, { document, window, localStorage: storage, sessionStorage: storage, fetch: forbidden, XMLHttpRequest: forbidden, Image: forbidden });
  return { document, nodes, one, omega, close, window, io: () => io };
}

test('public HTML has renamed entries and no room runtime, image resources, or scene panels', () => {
  assert.ok(html.includes('더 원의 병실'));
  assert.ok(html.includes('언더시티 하수도'));
  assert.doesNotMatch(html, /더 원 키우기|오메가 키우기/);
  assert.doesNotMatch(html, /assets\/companion-|assets\/companions\//);
  assert.doesNotMatch(html, /id="companion-(?:one|omega)-(?:panel|scene)"/);
  assert.equal((html.match(/data-restricted-room="(?:one|omega)" disabled/g) || []).length, 2);
  assert.ok(html.includes('id="room-access-code"'));
  assert.ok(html.includes('type="password"'));
  assert.ok(html.includes('assets/room-access.js?v=1-sealed'));
});

test('both menu entries open only the authorization dialog and focus its input', () => {
  const h = harness();
  for (const [button, label] of [[h.one, '더 원의 병실'], [h.omega, '언더시티 하수도']]) {
    assert.equal(button.disabled, false);
    button.emit('click');
    assert.equal(h.nodes['room-access-dialog'].open, true);
    assert.equal(h.nodes['room-access-title'].textContent, label);
    assert.equal(h.document.activeElement, h.nodes['room-access-code']);
    h.close.emit('click');
    assert.equal(h.nodes['room-access-dialog'].open, false);
    assert.equal(h.document.activeElement, button);
  }
  assert.equal(h.io(), 0);
});

test('all submissions stay closed to room content and are never sent or persisted', () => {
  const h = harness(); h.one.emit('click');
  for (const code of ['', 'admin', 'true', '__proto__', '인가-한글-!@#$%^&*()', 'X!9z_'.repeat(102)]) {
    h.nodes['room-access-code'].value = code;
    const event = h.nodes['room-access-form'].emit('submit');
    assert.equal(event.defaultPrevented, true);
    assert.equal(h.nodes['room-access-dialog'].open, true);
    assert.equal(h.nodes['room-access-code'].value, '');
    assert.match(h.nodes['room-access-status'].textContent, /폐쇄.*관리자 해제/);
    assert.equal(h.io(), 0);
  }
  assert.deepEqual(Object.keys(h.window).filter(key => /unlock|auth|token|companion/i.test(key)), []);
});

test('close, route changes, and return visits cannot retain entered codes', () => {
  const h = harness();
  h.one.emit('click'); h.nodes['room-access-code'].value = 'private attempt'; h.window.emit('pagehide');
  assert.equal(h.nodes['room-access-code'].value, '');
  h.nodes['room-access-code'].value = 'another attempt'; h.window.emit('hashchange');
  assert.equal(h.nodes['room-access-dialog'].open, false);
  assert.equal(h.nodes['room-access-code'].value, '');
  assert.equal(h.document.activeElement, h.one);
  h.omega.emit('click');
  assert.equal(h.nodes['room-access-code'].value, '');
  assert.equal(h.nodes['room-access-status'].textContent, '');
});

test('public source no longer contains room asset namespaces', () => {
  const assets = fs.readdirSync(path.join(root, 'assets'));
  assert.ok(!assets.some(name => name.startsWith('companion-') || name === 'companions'));
  const config = fs.readFileSync(path.join(root, '_config.yml'), 'utf8');
  for (const exclusion of ['assets/companions/', 'assets/companion-*', 'docs/ward-*', 'tools/', 'tests/']) assert.ok(config.includes(exclusion));
  assert.equal(fs.existsSync(path.join(root, '.nojekyll')), false);
});
