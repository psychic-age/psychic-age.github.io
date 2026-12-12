'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const tool = require('../tools/index-ward-art-restoration.cjs');
const root = path.resolve(__dirname, '..');
const copy = value => JSON.parse(JSON.stringify(value));
const config = () => JSON.parse(fs.readFileSync(path.join(root, 'tools/ward-art-restoration-sources.json'), 'utf8'));
const at = (object, keys) => keys.reduce((value, key) => value[key], object);

test('the complete ward inventory has seven Ai, seven Eddie and ten paired sheets', () => {
  const { targets } = tool.baseline();
  assert.equal(targets.length, 24);
  assert.deepEqual(['one', 'eddie', 'pair'].map(actor => targets.filter(target => target.actor === actor).length), [7, 7, 10]);
  assert.equal(targets.reduce((n, target) => n + target.authoredCells, 0), 384);
  assert.equal(targets.reduce((n, target) => n + target.cells.length, 0), 384);
  assert.equal(targets.flatMap(target => target.references).filter(reference => reference.active)
    .reduce((n, reference) => n + reference.raw.frames.length, 0), 380);
});

test('every active frame selects its reviewed image and retains absolute body, hand and foot coordinates', () => {
  const data = tool.baseline(), cfg = config();
  vm.runInNewContext(tool.build(cfg, data).output, data.context);
  assert.equal(data.context.window.CityWardArtRestoration.status, 'ready');
  let frames = 0;
  for (const target of data.targets) {
    const source = cfg.sources.find(source => source.id === target.id);
    for (const reference of target.references) {
      const before = reference.raw, after = at(data.context.window, reference.path);
      assert.equal(after.src, cfg.sourceDirectory + '/' + source.replacement.file, target.id);
      assert.equal(after.sourceSha256, source.replacement.sha256, target.id);
      const beforeMotion = copy(tool.lockedClip(before)), afterMotion = copy(tool.lockedClip(after));
      delete beforeMotion.frames; delete afterMotion.frames;
      assert.deepEqual(afterMotion, beforeMotion, target.id + ' motion settings');
      assert.equal(after.frames.length, before.frames.length);
      for (let i = 0; i < before.frames.length; i++) {
        assert.deepEqual(copy(tool.absoluteRig(after.frames[i])), copy(tool.absoluteRig(before.frames[i])), target.id + '/' + before.frames[i].sourceFrame);
        assert.equal(after.frames[i].sourceCell, before.frames[i].sourceCell);
        if (reference.active) frames++;
      }
    }
  }
  assert.equal(frames, 380);
});

test('restoration does not modify any Omega source, alias, scale or player metadata', () => {
  const data = tool.baseline();
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/companion-omega-native-pair-frames.js'), 'utf8'), data.context);
  const omega = data.context.window.CityOmegaNativePairFrames, snapshot = copy(omega);
  vm.runInNewContext(tool.build(config(), data).output, data.context);
  assert.equal(data.context.window.CityOmegaNativePairFrames, omega);
  assert.deepEqual(copy(omega), snapshot);
});

test('Omega standalone Ai keeps the same rendered source and geometry across all 28 base/transition frames', async () => {
  const data = tool.baseline(), ctx = data.context;
  ctx.URL = URL;
  ctx.document = { baseURI: 'https://psychic-age.test/', currentScript: { src: '' } };
  ctx.window.CityWardStories = { originalSourceRevision: 1, nativeMotionRevision: 1 };
  ctx.Image = class {
    set src(url) {
      this.url = url;
      const bytes = fs.readFileSync(path.join(root, new URL(url).pathname));
      this.width = this.naturalWidth = bytes.readUInt32BE(16);
      this.height = this.naturalHeight = bytes.readUInt32BE(20);
      queueMicrotask(() => this.onload?.());
    }
  };
  for (const file of ['companion-actor-sprite-frames.js', 'companion-omega-native-pair-frames.js', 'companion-actor-sprite-player.js'])
    vm.runInNewContext(fs.readFileSync(path.join(root, 'assets', file), 'utf8'), ctx);
  const player = ctx.window.CityActorSpritePlayer;
  const raw = ctx.window.CityWardOriginalFrames.one;
  const states = Object.entries(raw.base.poseMap).map(([name, index]) => ({
    pose: name === 'sleep' ? 'sleep' : name.startsWith('sit') ? 'sit' : name.startsWith('walk') ? 'walk' : 'idle',
    frame: name.startsWith('walk') ? index - 4 : 0,
    gaze: { direction: name.split('_')[1] || 'forward', blink: name.endsWith('blink') }
  }));
  for (const [type, clip] of Object.entries(raw.transitions)) for (let index = 0; index < clip.frames.length; index++)
    states.push({ pose: type === 'sit_down' ? 'sit' : 'idle', transition: {
      fromPose: type === 'wake_up' ? 'sleep' : type === 'stand_up' ? 'sit' : 'idle',
      elapsed: (index + .1) / clip.frames.length, duration: 1, progress: (index + .1) / clip.frames.length
    }});
  function render(state, room = 'omega') {
    const calls = [];
    const canvas = { save() {}, restore() {}, translate() {}, scale() {},
      drawImage(image, ...args) { calls.push([image.url, ...args]); } };
    assert.equal(player.draw(canvas, 'one', { x: 400, y: 400, facing: 1, motion: null, ...state }, 0, { room }), true);
    assert.equal(calls.length, 1);
    return calls[0];
  }
  await player.load('one', { room: 'omega' });
  const before = states.map(state => render(state));
  assert.equal(before.length, 28);
  vm.runInNewContext(tool.build(config(), data).output, ctx);
  await player.load('one', { room: 'omega' });
  assert.deepEqual(states.map(state => render(state)), before);
  await player.load('one', { room: 'one' });
  assert.match(render(states[0], 'one')[0], /ward-art-restoration/);
});

test('a mismatched final source cannot leave a partially restored ward', () => {
  const data = tool.baseline(), result = tool.build(config(), data);
  const before = ['CityWardOriginalFrames', 'CityWardNativeSoloFrames', 'CityWardNativePairFrames']
    .map(name => data.context.window[name]);
  const finalEntry = result.metadata.entries.at(-1);
  at(data.context.window, finalEntry.path).frames[0].anchorX += 1;
  assert.throws(() => vm.runInNewContext(result.output, data.context), /baseline mismatch/);
  assert.deepEqual(['CityWardOriginalFrames', 'CityWardNativeSoloFrames', 'CityWardNativePairFrames']
    .map(name => data.context.window[name]), before);
  assert.equal(data.context.window.CityWardArtRestoration.status, 'error');
});

test('all source images remain immutable and geometry inspection is separate from visual approval', () => {
  const data = tool.baseline(), cfg = config();
  assert.doesNotThrow(() => tool.verify(cfg, data));
  const invalid = copy(cfg);
  invalid.sources.at(-1).qualityReview.lastRow = false;
  assert.throws(() => tool.verify(invalid, data), /visual review missing/);
});

test('the shipped manifest is exactly reproducible from the reviewed source registry', () => {
  const cfg = config(), result = tool.build(cfg, tool.baseline());
  assert.equal(fs.readFileSync(path.join(root, cfg.manifest), 'utf8'), result.output);
});
