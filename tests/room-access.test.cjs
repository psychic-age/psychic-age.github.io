const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const source = fs.readFileSync(path.join(root, 'assets/room-access.js'), 'utf8');
const archiveSource = fs.readFileSync(path.join(root, 'assets/archive.js'), 'utf8');

function harness() {
  const document = { activeElement: null };
  class Element {
    constructor(id) { this.id = id; this.listeners = {}; this.attributes = {}; this.dataset = {}; this.children = []; this.value = ''; this.textContent = ''; this.disabled = true; this.isConnected = true; this.open = false; }
    addEventListener(name, listener) { (this.listeners[name] ||= []).push(listener); }
    append(...children) { this.children.push(...children); }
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
  document.createElement = tag => { const node = new Element(''); node.tagName = tag; return node; };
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

test('only the released ward has a scene panel and its own menu control', () => {
  assert.ok(html.includes('더 원의 병실'));
  assert.ok(html.includes('언더시티 하수도'));
  assert.doesNotMatch(html, /더 원 키우기|오메가 키우기/);
  assert.match(html, /id="companion-one-panel"/);
  assert.match(html, /id="companion-tab-one"[^>]*aria-controls="companion-one-panel"[^>]*data-companion-tab="one"/);
  assert.doesNotMatch(html, /id="companion-omega-(?:panel|scene)"/);
  assert.doesNotMatch(html, /data-restricted-room="one"|assets\/companion-omega/);
  assert.equal((html.match(/data-restricted-room="omega" disabled/g) || []).length, 1);
  assert.ok(html.includes('id="room-access-code"'));
  assert.ok(html.includes('type="password"'));
  assert.match(html, /assets\/room-access\.js\?v=\d[^"\s]*/);
});

test('the sewer menu opens the closed dialog while the ward is outside its authority', () => {
  const h = harness();
  for (const [button, label] of [[h.omega, '언더시티 하수도']]) {
    assert.equal(button.disabled, false);
    button.emit('click');
    assert.equal(h.nodes['room-access-dialog'].open, true);
    assert.equal(h.nodes['room-access-title'].textContent, label);
    assert.equal(h.document.activeElement, h.nodes['room-access-code']);
    h.close.emit('click');
    assert.equal(h.nodes['room-access-dialog'].open, false);
    assert.equal(h.document.activeElement, button);
  }
  assert.equal(h.window.CitynetAccess.open('one'), false);
  assert.equal(h.one.listeners.click, undefined);
  assert.equal(h.io(), 0);
});

test('all submissions stay closed to room content and are never sent or persisted', () => {
  const h = harness(); h.omega.emit('click');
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
  h.omega.emit('click'); h.nodes['room-access-code'].value = 'private attempt'; h.window.emit('pagehide');
  assert.equal(h.nodes['room-access-code'].value, '');
  h.nodes['room-access-code'].value = 'another attempt'; h.window.emit('hashchange');
  assert.equal(h.nodes['room-access-dialog'].open, false);
  assert.equal(h.nodes['room-access-code'].value, '');
  assert.equal(h.document.activeElement, h.omega);
  h.omega.emit('click');
  assert.equal(h.nodes['room-access-code'].value, '');
  assert.equal(h.nodes['room-access-status'].textContent, '');
});

test('the release publishes ward assets while keeping sewer namespaces excluded', () => {
  const assets = fs.readdirSync(path.join(root, 'assets'));
  assert.ok(assets.includes('companion-ward-reviewed-frames.js'));
  assert.ok(!assets.some(name => name.startsWith('companion-omega')));
  const companionAssets = fs.readdirSync(path.join(root, 'assets/companions'));
  assert.ok(!companionAssets.some(name => name.startsWith('omega')));
  const config = fs.readFileSync(path.join(root, '_config.yml'), 'utf8');
  for (const exclusion of ['assets/companion-omega*', 'assets/companions/omega*', 'tools/', 'tests/']) assert.ok(config.includes(exclusion));
  assert.ok(!config.includes('"assets/companion-*"'));
  assert.equal(fs.existsSync(path.join(root, '.nojekyll')), false);
});

test('life simulator routes render a locked notice without reading saves or running gameplay', () => {
  const h = harness();
  const access = h.window.CitynetAccess;
  assert.equal(access.has('city-life'), true);
  assert.equal(access.has('__proto__'), false);
  assert.equal(access.has('toString'), false);
  const container = h.document.createElement('main');
  assert.equal(access.render('city-life', container), true);
  const flatten = node => [node, ...node.children.flatMap(flatten)];
  const nodes = flatten(container);
  const text = nodes.map(node => node.textContent).join(' ');
  assert.match(text, /크로스 시티 인생 시뮬레이터/);
  assert.match(text, /잠금 처리/);
  assert.match(text, /관리자 재개 전까지/);
  assert.equal(nodes.filter(node => node.tagName === 'input' || node.tagName === 'button').length, 0);
  assert.deepEqual(nodes.filter(node => node.tagName === 'a').map(node => node.href), ['#home', '#organizations', '#guide']);
  assert.equal(access.open('city-life'), false);
  assert.equal(h.nodes['room-access-dialog'].open, false);
  assert.equal(access.render('__proto__', container), false);
  assert.equal(h.io(), 0);
});

test('published entry page does not load simulator modules and Pages excludes their files', () => {
  assert.equal(/<script\b[^>]*\bsrc=["'][^"']*assets\/city-life/i.test(html), false, 'Public entry page must not request simulator modules');
  assert.equal(/window\.CityLife(?:\?|[.&\[])/.test(html + archiveSource), false, 'Neither the entry page nor the extracted archive router may route into simulator gameplay');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1].split('?')[0]);
  assert.equal(scripts.filter(script => script === 'assets/room-access.js').length, 1);
  assert.ok(scripts.indexOf('assets/room-access.js') < scripts.indexOf('assets/archive.js'), 'Locked-document renderer must load before the initial archive route');
  // Exercise the extracted route with all unrelated renderers absent. It must
  // select the lock renderer before attempting to open any other document.
  const showFile = archiveSource.split('\n').find(line => line.startsWith('function showFile(d)'));
  assert.ok(showFile, 'Archive router must expose its document-rendering branch');
  const h = harness();
  const container = h.document.createElement('main');
  let routeStatus;
  vm.runInNewContext(showFile + '\nshowFile({id:"city-life",n:"LOCKED"});', {
    window: h.window,
    body: container,
    setStatus: value => { routeStatus = value; }
  });
  assert.equal(routeStatus, 'ACCESS / LOCKED');
  assert.equal(container.children.length, 1);
  assert.equal(container.children[0].className, 'access-locked-document');
  assert.equal(h.io(), 0);
  const config = fs.readFileSync(path.join(root, '_config.yml'), 'utf8');
  assert.ok(config.includes('assets/city-life*'));
  // Source remains versioned for the explicitly temporary pause.
  assert.equal(fs.existsSync(path.join(root, 'assets/city-life.js')), true);
});
