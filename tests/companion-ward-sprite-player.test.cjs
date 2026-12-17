const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../assets/companion-ward-sprite-player.js'), 'utf8');
function definition(count = 4, src = 'assets/companions/pair.png') {
  return { src, scale: 1, frames: Array.from({ length: count }, (_, i) => ({
    x: i * 200, y: 0, w: 200, h: 240, anchorX: 100, anchorY: 230,
    ai: { x: 15, y: 15, width: 75, height: 215 },
    eddie: { x: 110, y: 0, width: 75, height: 230 }, hands: { x: 100, y: 170 }
  })) };
}
function harness(manifest, options = {}) {
  const loads = [], failures = new Set(options.failures || []);
  class Image {
    constructor() { this.width = options.width || 1600; this.height = options.height || 240; this.naturalWidth = this.width; this.naturalHeight = this.height; }
    set src(value) {
      this.url = value; loads.push(value);
      queueMicrotask(() => failures.has(value) ? this.onerror?.() : this.onload?.());
    }
  }
  const sandbox = { window: {}, Image, URL, console, document: {
    currentScript: { src: 'https://psychic-age.github.io/assets/companion-ward-sprite-player.js' },
    baseURI: 'https://psychic-age.github.io/index.html'
  }};
  if (manifest) sandbox.window.CityWardSpriteFrames = manifest;
  if (options.native) sandbox.window.CityWardNativePairFrames = options.native;
  if (options.originals) sandbox.window.CityWardOriginalFrames = {};
  if (options.stories) sandbox.window.CityWardStories = options.stories;
  vm.runInNewContext(source, sandbox);
  return { player: sandbox.window.CityWardSpritePlayer, loads, failures, sandbox };
}
function world(phase = 'hold', overrides = {}) {
  return { x: 350, y: 395, eddie: { x: 490, y: 400 }, story: { phase: 'perform' },
    contact: { type: 'hug', phase, age: 1, elapsed: .5, progress: .5 }, ...overrides };
}
function context() {
  const calls = [];
  return { calls, save() {}, restore() {}, translate(...v) { calls.push(['translate', ...v]); },
    scale(...v) { calls.push(['scale', ...v]); }, drawImage(...v) { calls.push(['image', ...v]); } };
}

test('missing authored metadata is an honest loading error and cannot draw substitute contacts', async () => {
  const { player } = harness(); const ctx = context();
  assert.equal(player.ready(), false);
  assert.equal(player.draw(ctx, world()), false);
  assert.equal(ctx.calls.length, 0);
  await assert.rejects(player.load(), /metadata/);
  assert.equal(player.status().status, 'error');
});

test('shared complete PNG sheet loads once for several distinct contact rows', async () => {
  const { player, loads } = harness({ hug: definition(), hand_hold: definition() });
  await player.load();
  assert.equal(loads.length, 1);
  assert.equal(player.ready(), true);
  assert.deepEqual(JSON.parse(JSON.stringify(player.status())), {
    status: 'ready', types: 2, frames: 8, sheets: 1, readySheets: 1, errors: []
  });
});

test('a performed contact draws one whole authored image, while approach draws none', async () => {
  const { player } = harness({ hug: definition() }); await player.load();
  const ctx = context();
  assert.equal(player.draw(ctx, world()), true);
  const images = ctx.calls.filter(c => c[0] === 'image');
  assert.equal(images.length, 1);
  assert.deepEqual(images[0].slice(2, 6), [400, 0, 200, 240]);
  const approach = context();
  assert.equal(player.draw(approach, world('reach', { story: { phase: 'approach' } })), false);
  assert.equal(approach.calls.length, 0);
});

test('phase mapping chooses individually authored frames and stays fixed when time is paused', async () => {
  const def = definition(); def.phaseMap = { hold: [1, 2] }; def.fps = 2;
  const { player } = harness({ hug: def }); await player.load();
  assert.equal(player.frameIndex('hug', { phase: 'reach' }), 0);
  assert.equal(player.frameIndex('hug', { phase: 'touch' }), 1);
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: .1 }), 1);
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: .6 }), 2);
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: .6 }), 2);
  assert.equal(player.frameIndex('hug', { phase: 'release' }), 3);
});

test('drawn approach and release sequences advance once and hold their final frame', async () => {
  const def = definition(16);
  def.phaseMap = { reach: [0, 1, 2, 3], hold: [4, 5, 6, 7], release: [12, 13, 14, 15] };
  const { player } = harness({ balance_support: def }, { width: 3200 }); await player.load();
  for (const [progress, frame] of [[0, 0], [.3, 1], [.7, 2], [1, 3], [2, 3]]) {
    assert.equal(player.frameIndex('balance_support', { phase: 'reach', progress, age: 12 }), frame);
    assert.equal(player.frameIndex('balance_support', { phase: 'release', progress, age: 12 }), frame + 12);
  }
  assert.equal(player.frameIndex('balance_support', { phase: 'hold', age: 0 }), 4);
  assert.equal(player.frameIndex('balance_support', { phase: 'hold', age: .5 }), 5);
  assert.equal(player.frameIndex('balance_support', { phase: 'hold', age: 1.6 }), 4);
});

test('eight medical frames support preparation through bandaging without synthesized intermediate poses', async () => {
  const { player } = harness({ blood_draw: definition(8) }); await player.load();
  for (const [phase, frame] of Object.entries({ prepare: 0, support: 1, clean: 2, insert: 3, draw: 4, withdraw: 5, press: 6, wrap: 7 })) {
    assert.equal(player.frameIndex('blood_draw', { phase }), frame);
  }
});

test('paired actor bounds and contact points follow the actual full-frame rectangles, including mirroring', async () => {
  const { player } = harness({ hug: definition() }); await player.load();
  const normal = player.actorBounds(world());
  assert.equal(normal.one.x, 335); assert.equal(normal.eddie.x, 430);
  const point = player.interactionPoints(world()); assert.equal(point.hand.x, 420); assert.equal(point.hand.y, 340);
  const reversed = player.actorBounds(world('hold', { x: 490, eddie: { x: 350, y: 400 } }));
  assert.equal(reversed.one.x, 430); assert.equal(reversed.eddie.x, 335);
});

test('failed PNG sheet remains unavailable and explicit retry can recover', async () => {
  const url = 'https://psychic-age.github.io/assets/companions/pair.png';
  const { player, failures } = harness({ hug: definition() }, { failures: [url] });
  await assert.rejects(player.load(), /Could not load/);
  assert.equal(player.ready(), false);
  assert.equal(player.status('hug').status, 'error');
  assert.equal(player.draw(context(), world()), false);
  failures.clear(); await player.load();
  assert.equal(player.ready(), true); assert.equal(player.status('hug').attempt, 2);
});

test('metadata cannot silently sample outside an actual PNG sheet', async () => {
  const { player } = harness({ hug: definition() }, { width: 600 });
  await assert.rejects(player.load(), /outside/);
  assert.equal(player.ready(), false);
});

function nativeDefinition() {
  return { src: 'assets/companions/ward-native/pairs.png', sourceScale: .83, scale: 1,
    pixelGrid: 1, aiSide: 'left', mirrorWithFacing: false, ownedEffects: ['book', 'page'],
    frames: [[200, 240], [240, 220], [180, 200], [210, 230]].map(([w, h], index) => ({
      x: index * 300, y: 0, w, h, anchorX: w / 2, anchorY: h - 10,
      ai: { x: 15, y: 25, width: 75, height: h - 35 },
      eddie: { x: w - 90, y: 5, width: 75, height: h - 15 },
      aiAnchor: { x: w / 2 - 45, y: h - 10 },
      eddieAnchor: { x: w / 2 + 45, y: h - 10 },
      hands: { x: w / 2, y: h - 80 }
    })) };
}
function nativeManifest(types = { hug: nativeDefinition() }) {
  return { sourceRevision: 'ward-originals-2026-12-12', types };
}

test('source-style mode cannot load or draw old pairs when its new manifest is absent', async () => {
  for (const options of [{ originals: true }, { stories: { originalSourceRevision: 1 } }, { stories: { nativeMotionRevision: 1 } }]) {
    const { player, loads } = harness({ hug: definition() }, options);
    assert.equal(player.nativeSource(), true);
    assert.equal(player.draw(context(), world()), false);
    assert.equal(player.frameCount('hug'), 0);
    await assert.rejects(player.load(), /Source-style paired.*metadata/);
    assert.equal(loads.length, 0);
  }
});

test('new pair catalogue loads complete source sheets and never merges legacy contact types', async () => {
  const { player, loads } = harness({ hug: definition(), hand_hold: definition() }, {
    originals: true, native: nativeManifest()
  });
  await player.load();
  assert.deepEqual(loads, ['https://psychic-age.github.io/assets/companions/ward-native/pairs.png']);
  assert.equal(player.frameCount('hug'), 4);
  assert.equal(player.frameCount('hand_hold'), 0);
  assert.equal(player.status().source, 'native');
  assert.equal(player.status().sourceRevision, 'ward-originals-2026-12-12');
  const ctx = context();
  assert.equal(player.draw(ctx, world()), true);
  assert.equal(ctx.calls.filter(c => c[0] === 'image').length, 1);
  assert.equal(player.draw(context(), world('hold', { contact: { type: 'hand_hold', phase: 'hold' } })), false);
});

test('new source metadata must identify its source and fit the whole frame at one uniform scale', async () => {
  const noRevision = harness({ hug: definition() }, { native: { types: { hug: nativeDefinition() } } });
  await assert.rejects(noRevision.player.load(), /source revision/);
  const tooLarge = nativeDefinition(); tooLarge.sourceScale = 4;
  const oversized = harness(null, { native: nativeManifest({ hug: tooLarge }) });
  await assert.rejects(oversized.player.load(), /calibrated scale/);
  const invalid = nativeDefinition(); invalid.phaseMap = { release: [2, 4] };
  const badSequence = harness(null, { native: nativeManifest({ hug: invalid }) });
  await assert.rejects(badSequence.player.load(), /phase sequence/);
  const incomplete = nativeDefinition(); incomplete.frames.pop();
  const missingRelease = harness(null, { native: nativeManifest({ hug: incomplete }) });
  await assert.rejects(missingRelease.player.load(), /preparation, contact, hold and release/);
});

test('source actions reach and release once, with no unrequested hold cycling or wall-clock animation', async () => {
  const { player } = harness(null, { native: nativeManifest() }); await player.load();
  for (const [progress, reach, release] of [[0, 0, 2], [.49, 0, 2], [.5, 1, 3], [1, 1, 3], [2, 1, 3]]) {
    assert.equal(player.frameIndex('hug', { phase: 'reach', progress, age: 100 }), reach);
    assert.equal(player.frameIndex('hug', { phase: 'release', progress, age: 100 }), release);
  }
  assert.equal(player.frameIndex('hug', { phase: 'touch' }), 1);
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: 0 }), 2);
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: 900 }), 2);
  const a = context(), b = context(), paused = world('release');
  player.draw(a, paused, 1); player.draw(b, paused, 999);
  assert.deepEqual(a.calls, b.calls);
});

test('native looping requires an explicit authored hold loop and can never loop release', async () => {
  const def = nativeDefinition(); def.phaseMap = { hold: [1, 2], release: [2, 3] }; def.loopPhases = ['hold', 'release']; def.fps = 2;
  const { player } = harness(null, { native: nativeManifest({ hug: def }) }); await player.load();
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: .1 }), 1);
  assert.equal(player.frameIndex('hug', { phase: 'hold', age: .6 }), 2);
  assert.equal(player.frameIndex('hug', { phase: 'release', progress: 1, age: 999 }), 3);
});

test('source crops share one exact scale and ground anchor, including unequal frame sizes at room edges', async () => {
  const { player } = harness(null, { native: nativeManifest() }); await player.load();
  for (const x of [20, 400, 780]) {
    const positions = [];
    for (let frame = 0; frame < 4; frame++) {
      const layout = player.layout('hug', { x, y: 450, frame });
      positions.push(layout);
      assert.equal(layout.scale, .83);
      assert.equal(layout.one.y, layout.pairAnchor.y);
      assert.equal(layout.eddie.y, layout.pairAnchor.y);
      assert.ok(layout.bounds.one.x >= 0 && layout.bounds.eddie.x + layout.bounds.eddie.width <= 800);
      assert.ok(layout.pairAnchor.y <= 460);
    }
    for (const p of positions.slice(1)) {
      assert.deepEqual(p.one, positions[0].one);
      assert.deepEqual(p.eddie, positions[0].eddie);
      assert.deepEqual(p.pairAnchor, positions[0].pairAnchor);
    }
  }
  const ctx = context(); player.draw(ctx, world());
  const image = ctx.calls.find(c => c[0] === 'image');
  assert.equal(image[8], image[4] * .83);
  assert.equal(image[9], image[5] * .83);
  assert.ok(Math.abs(image[8] / image[4] - image[9] / image[5]) < 1e-12);
});

test('asymmetric source artwork stays authored unless whole-frame mirroring is explicitly permitted', async () => {
  const { player } = harness(null, { native: nativeManifest() }); await player.load();
  const reversed = world('hold', { x: 490, eddie: { x: 350, y: 400 } });
  assert.equal(player.selection(reversed).flip, 1);
  assert.ok(player.actorAnchors(reversed).one.x < player.actorAnchors(reversed).eddie.x);
  assert.equal(player.layout('hug', { aiSide: 'right' }).pairAnchor.aiSide, 'left');
  const def = nativeDefinition(); def.mirrorWithFacing = true;
  const mirrored = harness(null, { native: nativeManifest({ hug: def }) }); await mirrored.player.load();
  assert.equal(mirrored.player.selection(reversed).flip, -1);
  assert.ok(mirrored.player.actorAnchors(reversed).one.x > mirrored.player.actorAnchors(reversed).eddie.x);
  const ctx = context(); mirrored.player.draw(ctx, reversed);
  assert.deepEqual(ctx.calls.find(c => c[0] === 'scale'), ['scale', -1, 1]);
  assert.equal(ctx.calls.filter(c => c[0] === 'image').length, 1);
});

test('approach uses separate actors and an interrupted release finishes at its captured position', async () => {
  const { player } = harness(null, { native: nativeManifest() }); await player.load();
  assert.equal(player.draw(context(), world('reach', { story: { phase: 'approach' } })), false);
  assert.equal(player.draw(context(), world('hold', { moving: true })), false);
  const anchor = player.layout('hug', { x: 400, y: 400 }).pairAnchor;
  const releasing = world('release', { contact: { type: 'hug', phase: 'release', progress: .8, pairAnchor: anchor } });
  const first = context(); player.draw(first, releasing);
  const movingAway = { ...releasing, x: 90, y: 330, moving: true, eddie: { x: 710, y: 425, moving: true }, story: { phase: 'approach' } };
  const next = context();
  assert.equal(player.draw(next, movingAway), true);
  assert.deepEqual(first.calls, next.calls);
  assert.equal(player.selection(movingAway).frame, 3);
  assert.deepEqual(JSON.parse(JSON.stringify(player.ownedEffects(releasing))), ['book', 'page']);
  assert.equal(player.draw(context(), { ...movingAway, contact: null }), false);
});

test('native sheet errors never substitute an already available legacy pair', async () => {
  const url = 'https://psychic-age.github.io/assets/companions/ward-native/pairs.png';
  const { player, loads, failures } = harness({ hug: definition() }, { native: nativeManifest(), failures: [url] });
  await assert.rejects(player.load(), /Could not load/);
  assert.equal(player.draw(context(), world()), false);
  assert.deepEqual(loads, [url]);
  failures.clear(); await player.load();
  assert.equal(player.ready(), true);
  assert.deepEqual(loads, [url, url]);
});
